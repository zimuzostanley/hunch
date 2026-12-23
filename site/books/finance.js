import { int, pick, fmt, shuffle, sample, round, choices } from './kit.js';

// ---------- Local helpers
const P = (x, d = 4) => String(round(x, d)).replace('-', '−'); // plain text
const X = (x, d = 4) => String(round(x, d)); // inside TeX
const big = (x) => X(x, 2).replace(/^(-?\d+)/, (n) => n.replace(/\B(?=(\d{3})+$)/g, '{,}')); // inside TeX, with commas
const gbp = (x) => (x < 0 ? '−£' : '£') + fmt(Math.abs(x)).replace('−', '');
const sum = (a) => a.reduce((s, x) => s + x, 0);
const clean = (x, d = 2) => Math.abs(x * 10 ** d - Math.round(x * 10 ** d)) < 1e-6;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const distinct = (a) => new Set(a).size === a.length;
/** A question may be [words, rows]: the rows become a table of facts. */
const facts = (ask) => (Array.isArray(ask) ? { ask: ask[0], ...table(['Item', 'Value'], ask[1].filter(Boolean)) } : { ask });
const num = (ask, answer, steps, more = {}) => ({ kind: 'num', ...facts(ask), answer: round(answer, 6), steps, ...more, ...(more.near ? { near: round(more.near, 5) } : {}) });
const nums = (ask, fields, steps, more = {}) => ({ kind: 'nums', ...facts(ask), fields: fields.map(([label, answer, near]) => ({ label, answer: round(answer, 6), ...(near ? { near: round(near, 5) } : {}) })), steps, ...more });
const table = (head, rows) => ({ show: { table: { head, rows } } });
const par = (x) => (x < 0 ? `(${X(x)})` : X(x));

function flawed(r, ask, claim, parts, spare) {
  const can = parts.map((p, i) => (p[1] ? i : -1)).filter((i) => i >= 0), bad = r() < 0.2 ? -1 : pick(r, can);
  const lines = parts.map((p, i) => (i === bad ? p[1] : p[0])), whys = [...new Set([...can.map((i) => parts[i][2]), ...spare])];
  const because = bad < 0 ? sample(r, whys, 3) : shuffle(r, [parts[bad][2], ...sample(r, whys.filter((w) => w !== parts[bad][2]), 2)]);
  return { kind: 'flaw', ask, claim, lines, bad, because, right: bad < 0 ? -1 : because.indexOf(parts[bad][2]), steps: bad < 0 ? ['Each line follows from the ones before it, and the arithmetic checks.', 'No line fails.'] : [`Line ${bad + 1} is the first to fail. ${parts[bad][2]}`, `It should read: ${parts[bad][0]}`] };
}

// ---------- 1. The double-entry ledger
// [text, change in cash, other assets, liabilities, equity] for an amount x
const EVENTS = [
  ['Owners put in cash', 1, 0, 0, 1], ['Bank lends cash', 1, 0, 1, 0], ['Machine bought for cash', -1, 1, 0, 0], ['Stock bought on credit', 0, 1, 1, 0], ['Service sold for cash', 1, 0, 0, 1], ['Service sold on credit', 0, 1, 0, 1],
  ['Rent for the month paid', -1, 0, 0, -1], ['Wages paid', -1, 0, 0, -1], ['Cash received for work not yet done', 1, 0, 1, 0], ["Next year's insurance paid", -1, 1, 0, 0], ['Supplier paid for an old bill', -1, 0, -1, 0], ['Customer pays an old invoice', 1, -1, 0, 0], ['Power bill received, not paid', 0, 0, 1, -1],
];
const ENTRIES = [
  ['pays a supplier\'s old invoice', 'Accounts payable', 'Cash', ['Purchases expense']], ['receives cash for a year of service it has not yet given', 'Cash', 'Deferred revenue', ['Service revenue']], ['bills a customer for work done, to be paid next month', 'Accounts receivable', 'Service revenue', ['Deferred revenue', 'Cash']],
  ['pays a year of insurance in advance', 'Prepaid insurance', 'Cash', ['Insurance expense']], ['receives cash from a customer it billed last month', 'Cash', 'Accounts receivable', ['Service revenue']], ['records wages earned by staff but not yet paid', 'Wages expense', 'Wages payable', ['Cash']],
  ['borrows from a bank', 'Cash', 'Loan payable', ['Interest income', 'Share capital']], ['buys a van with cash, to use for years', 'Vehicles', 'Cash', ['Motor expense']], ['delivers a month of service that was paid for in advance', 'Deferred revenue', 'Service revenue', ['Cash']], ['uses up one month of prepaid insurance', 'Insurance expense', 'Prepaid insurance', ['Cash']],
];
const ch1 = { n: 1, title: 'The double-entry ledger', skills: [
  { id: 'journal-entries', name: 'Which account, which side', rungs: [
    [1150, 35, (r) => {
      const [what, dr, cr, wrong] = pick(r, ENTRIES), x = 50 * int(r, 4, 400), e = (a, b) => `Debit ${a}, credit ${b}`, alt = wrong[0];
      const bad = [e(cr, dr), dr === 'Cash' || cr !== 'Cash' && r() < 0.5 ? e(dr, alt) : e(alt, cr), e(alt, dr), e(cr, alt), ...(wrong[1] ? [e(dr, wrong[1])] : [])].filter((q) => { const [a, b] = q.replace('Debit ', '').split(', credit '); return a !== b; });
      return { kind: 'pick', ask: `A company ${what}. The amount is ${gbp(x)}. Which entry records it?`, ...choices(r, e(dr, cr), bad), steps: ['Assets and expenses rise with a debit. Liabilities, equity and revenue rise with a credit.', `Here the debit side is ${dr.toLowerCase()} and the credit side is ${cr.toLowerCase()}, both ${gbp(x)}.`] };
    }],
  ] },
  { id: 'accounting-equation', name: 'Following cash, debts and equity', rungs: [
    [1400, 90, (r) => {
      const ev = [EVENTS[0], ...sample(r, EVENTS.slice(1), 5)], amt = ev.map((_, i) => (i ? 100 * int(r, 2, 40) : 1000 * int(r, 10, 30))), open = [100 * int(r, 40, 90), 100 * int(r, 45, 80), 100 * int(r, 45, 80)], tot = (k) => sum(ev.map((e, i) => e[k] * amt[i]));
      const cash = open[0] + tot(1), liab = open[2] + tot(3), eq = open[0] + open[1] - open[2] + tot(4), shown = ev.map((e, i) => [e[0], fmt(amt[i])]);
      return nums(`A firm opens with cash of ${gbp(open[0])}, other assets of ${gbp(open[1])} and liabilities of ${gbp(open[2])}. The events below follow. Find closing cash, total liabilities and equity. Use accrual accounting.`, [['Cash (£)', cash], ['Liabilities (£)', liab], ['Equity (£)', eq]],
        [`Opening equity: $${big(open[0])} + ${big(open[1])} - ${big(open[2])} = ${big(open[0] + open[1] - open[2])}$.`, `Cash changes: ${ev.map((e, i) => e[1] * amt[i]).filter(Boolean).map((v) => P(v)).join(', ')}. Closing cash ${gbp(cash)}.`, `Liability changes: ${ev.map((e, i) => e[3] * amt[i]).filter(Boolean).map((v) => P(v)).join(', ') || 'none'}. Closing ${gbp(liab)}.`, `Equity changes only with owners' money, revenue and expense: ${ev.map((e, i) => e[4] * amt[i]).filter(Boolean).map((v) => P(v)).join(', ')}. Closing ${gbp(eq)}.`, `Check: assets are ${gbp(cash + open[1] + tot(2))}, equal to liabilities plus equity.`], table(['Event', 'Amount (£)'], shown));
    }],
    [1700, 120, (r) => {
      const n = int(r, 5, 60), y = 12 * int(r, 5, 40), b = 100 * int(r, 10, 90), got = 100 * int(r, 2, b / 100 - 1), rent = 300 * int(r, 3, 15), w = 100 * int(r, 10, 80), owe = 100 * int(r, 1, w / 100 - 1), old = 100 * int(r, 2, 20);
      const rev = (n * y) / 12 + b, cost = rent / 3 + w, cash = n * y + got + old - rent - (w - owe); if (Math.abs(rev - cost) < 300) return null;
      return nums(`On 1 March a company sells ${n} yearly plans at ${gbp(y)}, paid in full. During March it bills ${gbp(b)} for finished work and collects ${gbp(got)} of it, plus ${gbp(old)} owed from January. It pays ${gbp(rent)} rent for March to May. Staff earn ${gbp(w)}, of which ${gbp(owe)} is still unpaid. Find March profit and the change in cash.`, [['Profit (£)', rev - cost], ['Change in cash (£)', cash]],
        [`Revenue is what was earned in March: $${n} \\times ${y} / 12 + ${b} = ${rev}$.`, `Costs of March: $${rent} / 3 + ${w} = ${cost}$, paid or not.`, `Profit: $${rev} - ${cost} = ${rev - cost}$.`, `Cash: $${n * y} + ${got} + ${old} - ${rent} - ${w - owe} = ${cash}$. The plans and the rent hit cash in full at once.`]);
    }],
  ] },
  { id: 'trial-balance', name: 'Trial balances and their errors', rungs: [
    [1350, 70, (r) => {
      const D = ['Trade receivables', 'Equipment', 'Prepaid rent', 'Stock', 'Wages expense', 'Rent expense', 'Interest expense'], C = ['Trade payables', 'Bank loan', 'Deferred revenue', 'Share capital', 'Sales revenue', 'Wages payable', 'Tax payable'], d = sample(r, D, 4).map((n) => [n, 100 * int(r, 3, 60), 1]), c = sample(r, C, 4).map((n) => [n, 100 * int(r, 10, 90), -1]), cash = sum(c.map((x) => x[1])) - sum(d.map((x) => x[1])); if (cash < 500) return null;
      return num('These are all the accounts in a ledger except cash. Every account has its normal kind of balance. What must the cash balance be, in pounds?', cash,
        ['Assets and expenses are debits. Liabilities, capital and revenue are credits.', `Debits listed: ${d.map((x) => fmt(x[1])).join(' + ')} = ${fmt(sum(d.map((x) => x[1])))}.`, `Credits listed: ${c.map((x) => fmt(x[1])).join(' + ')} = ${fmt(sum(c.map((x) => x[1])))}.`, `The sides must agree, so cash is a debit of ${gbp(cash)}.`], table(['Account', 'Balance (£)'], shuffle(r, [...d, ...c]).map((x) => [x[0], fmt(x[1])])));
    }],
    [1800, 130, (r) => {
      const right = range(5, () => int(r, 1021, 9879)), at = int(r, 0, 4), swaps = (v) => range(3, (i) => { const s = String(v).split(''); [s[i], s[i + 1]] = [s[i + 1], s[i]]; return s[0] === '0' ? v : Number(s.join('')); }), posted = [...right]; posted[at] = pick(r, swaps(right[at])); const gap = right[at] - posted[at]; if (!gap || !distinct(posted)) return null;
      const hits = posted.flatMap((v) => swaps(v).filter((u) => u - v === gap)); if (hits.length !== 1) return null; const pre = sum(right);
      return num(`Five debits were posted as ${posted.map(fmt).join(', ')} pounds. The credits, which are correct, total ${fmt(pre)}. The only mistake is that two neighbouring digits of one debit were swapped. What should that debit have been, in pounds?`, right[at],
        [`Debits posted: ${fmt(sum(posted))}. They are ${fmt(Math.abs(gap))} too ${gap > 0 ? 'low' : 'high'}.`, `Swapping neighbouring digits $a$ and $b$ changes a number by $9|a-b|$ times a power of ten: $${Math.abs(gap)} = 9 \\times ${Math.abs(gap) / 9}$.`, `So look for two digits in the ${Math.abs(gap) >= 900 ? 'thousands and hundreds' : Math.abs(gap) >= 90 ? 'hundreds and tens' : 'tens and units'} places that differ by ${String(Math.abs(gap) / 9)[0]}, with the ${gap > 0 ? 'smaller' : 'larger'} one first.`, `Only ${fmt(posted[at])} fits, and it should be ${fmt(right[at])}.`]);
    }],
  ] },
] };

// ---------- 2. The three statements
const ch2 = { n: 2, title: 'The three financial statements', skills: [
  { id: 'cash-from-profit', name: 'From profit to cash', rungs: [
    [1500, 90, (r) => {
      const ni = 10 * int(r, 5, 60), da = 10 * int(r, 1, 20), ar = 10 * int(r, -8, 15), inv = 10 * int(r, -8, 15), ap = 10 * int(r, -8, 12), def = 10 * int(r, -5, 10), capex = 10 * int(r, 1, 40), debt = 10 * int(r, -15, 25), open = 10 * int(r, 10, 90); if (!ar || !inv || !ap || !def || !debt) return null;
      const ocf = ni + da - ar - inv + ap + def, end = ocf - capex + debt + open; if (end < 0) return null; const mv = (n, v) => [n, `${v < 0 ? 'down' : 'up'} ${Math.abs(v)}`];
      return nums(`A company makes net income of ${gbp(ni)}k and starts the year with ${gbp(open)}k of cash. The rest of the year is below, in thousands of pounds. Find operating cash flow and closing cash, in thousands.`, [['Operating cash flow', ocf], ['Closing cash', end]],
        [`Add back depreciation, which used no cash: $${ni} + ${da} = ${ni + da}$.`, `More receivables or stock absorbs cash. More payables or deferred revenue supplies it.`, `$${ni + da} ${ar > 0 ? '-' : '+'} ${Math.abs(ar)} ${inv > 0 ? '-' : '+'} ${Math.abs(inv)} ${ap > 0 ? '+' : '-'} ${Math.abs(ap)} ${def > 0 ? '+' : '-'} ${Math.abs(def)} = ${ocf}$.`, `Closing cash: $${open} + ${par(ocf)} - ${capex} ${debt > 0 ? '+' : '-'} ${Math.abs(debt)} = ${end}$.`],
        table(['Item', '£ thousand'], [['Depreciation', da], mv('Receivables', ar), mv('Stock', inv), mv('Payables', ap), mv('Deferred revenue', def), ['Equipment bought', capex], [debt > 0 ? 'New borrowing' : 'Debt repaid', Math.abs(debt)]]));
    }],
    [1900, 150, (r) => {
      const n = int(r, 2, 8), S = 60 * int(r, 1, 40), t = pick(r, [0.2, 0.25, 0.3, 0.19]), dep = S / n, d = S - dep, ni = d * (1 - t); if (!clean(dep, 0) || !clean(ni, 1)) return null; const what = pick(r, ['software', 'a platform', 'tooling', 'a data system', 'product development']);
      return nums([`On day one a profitable firm pays for ${what}. It can expense it all this year, or capitalise it and write it off in equal yearly parts from this year. Tax follows the accounts and is paid at once. How much higher are net income, operating cash flow and closing cash this year if it capitalises? Answer in £k, negative if lower.`, [['Price paid', `${gbp(S)}k`], ['Written off over', `${n} years`], ['Tax rate', `${P(100 * t)}%`]]], [['Net income', ni], ['Operating cash flow', S - t * d], ['Closing cash', -t * d]],
        [`This year's cost falls from ${fmt(S)} to $${big(S)} / ${n} = ${big(dep)}$, so pre-tax profit is ${fmt(d)} higher.`, `Extra tax: $${t} \\times ${big(d)} = ${big(t * d)}$. Net income is $${big(ni)}$ higher.`, `The ${fmt(S)} moves out of operating cash flow into investing: operating is $${big(S)} - ${big(t * d)} = ${big(S - t * d)}$ higher.`, `Investing is ${fmt(S)} lower, so cash is ${fmt(t * d)} lower. Better profit, better operating cash flow, less money.`]);
    }],
  ] },
  { id: 'working-capital', name: 'The cash conversion cycle', rungs: [
    [1450, 75, (r) => {
      const s = pick(r, [2, 3, 4, 5, 6, 8, 10]), c = pick(r, [1, 1.5, 2, 3, 4, 5]), a = int(r, 10, 75), b = int(r, 10, 90), p = int(r, 10, 80); if (c >= s) return null; const what = pick(r, ['A grocer', 'A toy maker', 'A wholesaler', 'A printer', 'A furniture shop', 'A brewer']);
      return num(`${what} has annual sales of ${gbp(365 * s)}k and cost of goods sold of ${gbp(365 * c)}k. It holds ${gbp(c * b)}k of stock, is owed ${gbp(s * a)}k by customers and owes suppliers ${gbp(c * p)}k. How long is its cash conversion cycle, in days? Use 365 days, with stock and payables measured against cost.`, b + a - p,
        [`Per day: sales ${gbp(s)}k, cost ${gbp(c)}k.`, `Stock: $${X(c * b)} / ${c} = ${b}$ days. Receivables: $${s * a} / ${s} = ${a}$ days. Payables: $${X(c * p)} / ${c} = ${p}$ days.`, `$${b} + ${a} - ${p} = ${b + a - p}$ days.`]);
    }],
    [1950, 140, (r) => {
      const S = 100 * int(r, 5, 80), m = int(r, 3, 15), w = int(r, m + 6, 45), C = 10 * int(r, 0, 30), g = (100 * ((m * S) / 100 + C)) / (((w - m) * S) / 100); if (!clean(g, 1) || g > 150 || g < 5) return null; const what = pick(r, ['distributor', 'manufacturer', 'exporter', 'retailer', 'supplier']);
      return num(`A ${what} has sales of ${gbp(S)}k this year. Its working capital, not counting cash, always equals ${w}% of the year's sales, and net profit is ${m}% of the year's sales. It has ${C ? `${gbp(C)}k of cash and` : 'no cash and'} no way to borrow, and there are no other cash flows. What is the fastest its sales can grow next year? Answer in percent to 1 decimal place.`, g,
        [`With growth $g$, next year's profit is $${m / 100} \\times ${S}(1+g)$ and working capital must rise by $${w / 100} \\times ${S}g$.`, `Cash runs out when $${X((m * S) / 100)}(1+g)${C ? ` + ${C}` : ''} = ${X((w * S) / 100)}g$.`, `$g = ${X((m * S) / 100 + C)} / ${X(((w - m) * S) / 100)} = ${X(g / 100)}$, that is ${P(g)}%. Any faster and a profitable company runs out of money.`], { near: 0.06, unit: '%' });
    }],
  ] },
] };

// ---------- 3. Time value and multiples
const ch3 = { n: 3, title: 'Time value, DCF and multiples', skills: [
  { id: 'npv-irr', name: 'Present value and internal rates', rungs: [
    [1350, 75, (r) => {
      const rate = pick(r, [5, 6, 8, 10, 12, 15, 20, 25, 30]), n = pick(r, [2, 3, 3]), f = range(n, () => 10 * int(r, -8, 60)), c = 10 * int(r, 20, 130), q = 1 + rate / 100, v = -c + sum(f.map((x, i) => x / q ** (i + 1))); if (f.some((x) => !x) || Math.abs(v) < 3 || Math.abs(v) > 0.6 * c || f.filter((x) => x < 0).length > 1) return null;
      return num(`A project costs ${gbp(c)}k today and then gives the cash flows below, in thousands of pounds. What is its net present value at ${rate}% a year, in thousands, to 1 decimal place?`, round(v, 1),
        [`Divide the flow of year $t$ by $${q}^t$.`, `Present values: ${f.map((x, i) => `$${x} / ${X(q ** (i + 1))} = ${X(x / q ** (i + 1), 2)}$`).join(', ')}.`, `$${f.map((x, i) => par(round(x / q ** (i + 1), 2))).join(' + ')} - ${c} = ${X(v, 1)}$.`], { near: 0.25, ...table(['Year', 'Cash flow'], f.map((x, i) => [i + 1, P(x)])) });
    }],
    [1900, 140, (r) => {
      const a = 5 * int(r, 0, 10), b = a + 5 * int(r, 1, 14), k = pick(r, [1, 2, 4, 5, 10]) * 100, A = k, B = (k * (200 + a + b)) / 100, C = (k * (100 + a) * (100 + b)) / 10000; if (!clean(C, 1) || b > 95) return null; const what = pick(r, ['A mine', 'A quarry', 'A wind farm', 'A landfill site', 'An oil well', 'A film set']);
      return nums(`${what} costs ${gbp(A)}k now, returns ${gbp(B)}k after one year, and costs ${gbp(C)}k to clean up after two years. Two discount rates make its net present value zero. Find both, in percent a year, the smaller first.`, [['Smaller rate (%)', a, 0.1], ['Larger rate (%)', b, 0.1]],
        [`Put $x = 1 + r$. Then $-${A}x^2 + ${B}x - ${X(C)} = 0$.`, `Divide by ${A}: $x^2 - ${X(B / A)}x + ${X(C / A)} = 0$.`, `Roots: $x = \\dfrac{${X(B / A)} \\pm \\sqrt{${X((B / A) ** 2 - (4 * C) / A, 6)}}}{2}$, so $x = ${X(1 + a / 100)}$ or $${X(1 + b / 100)}$.`, `The rates are ${a}% and ${b}%. The value is positive only between them, so "accept if the rate of return beats the cost of capital" gives no clear answer here.`]);
    }],
  ] },
  { id: 'growth-and-value', name: 'Growing cash flows', rungs: [
    [1650, 130, (r) => {
      const R = pick(r, [8, 10, 12, 15, 20]), g = pick(r, [1, 2, 3, 4, 5]), f1 = 10 * int(r, 4, 40), f2 = f1 + 10 * int(r, 1, 15), debt = 10 * int(r, -20, 60), sh = 10 * int(r, 2, 40), tv = (f2 * (100 + g)) / (R - g), q = 1 + R / 100, ev = f1 / q + (f2 + tv) / q ** 2, p = (ev - debt) / sh; if (R - g < 5 || !debt || p < 1) return null;
      return num(`Free cash flow will be ${gbp(f1)}m in one year and ${gbp(f2)}m in two, then grow ${g}% a year for ever. The discount rate is ${R}%. The company has net ${debt > 0 ? `debt of ${gbp(debt)}m` : `cash of ${gbp(-debt)}m`} and ${sh}m shares. What is one share worth, in pounds to 2 decimal places?`, round(p, 2),
        [`Value at year 2 of everything after it: $${f2} \\times ${1 + g / 100} / (${R / 100} - ${g / 100}) = ${X(tv, 2)}$.`, `Today: $${f1}/${q} + (${f2} + ${X(tv, 2)})/${q}^2 = ${X(ev, 2)}$.`, `Equity: $${X(ev, 2)} ${debt > 0 ? '-' : '+'} ${Math.abs(debt)} = ${X(ev - debt, 2)}$.`, `Per share: $${X(ev - debt, 2)} / ${sh} = ${X(p, 2)}$.`], { near: Math.max(0.02, p * 0.004) });
    }],
    [1850, 110, (r) => {
      const W = pick(r, [8, 9, 10, 12]), roc = pick(r, [5, 6, 8, 10, 12, 15, 16, 20, 25, 30, 40]), g1 = int(r, 0, 3), g2 = g1 + int(r, 2, 4), N = 10 * int(r, 2, 60), v = (g) => (N * (1 - g / roc)) / ((W - g) / 100); if (g2 > W - 2 || g2 >= roc) return null;
      return nums(`A company will earn ${gbp(N)}m after tax next year. To grow at rate $g$ for ever it must reinvest a share $g/k$ of its profit, where $k = ${roc}$% is the return on new capital. The discount rate is ${W}%. What is the company worth if it grows at ${g1}%, and at ${g2}%? Answer in £m to 1 decimal place.`, [[`Growth ${g1}% (£m)`, round(v(g1), 1), Math.max(0.15, v(g1) * 0.002)], [`Growth ${g2}% (£m)`, round(v(g2), 1), Math.max(0.15, v(g2) * 0.002)]],
        [`Value is next year's free cash flow over $r - g$: $\\dfrac{${N}(1 - g/k)}{r - g}$.`, `At ${g1}%: $${N} \\times ${X(1 - g1 / roc)} / ${(W - g1) / 100} = ${X(v(g1), 1)}$.`, `At ${g2}%: $${N} \\times ${X(1 - g2 / roc)} / ${(W - g2) / 100} = ${X(v(g2), 1)}$.`, roc > W ? 'New capital earns more than it costs, so growth adds value.' : roc < W ? 'New capital earns less than it costs, so faster growth destroys value.' : 'New capital earns exactly what it costs, so growth is worth nothing.']);
    }],
    [2100, 170, (r) => {
      const W = pick(r, [8, 9, 10, 12, 15]), roc = pick(r, [15, 16, 20, 24, 25, 30, 40, 50]), g = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5, 6]), N = 6 * int(r, 1, 60), V = (N * (1 - g / roc)) / ((W - g) / 100); if (g > W - 3 || roc <= W || !clean(V, 1)) return null;
      return num(`A company is priced at ${gbp(V)}m, with no debt. It will earn ${gbp(N)}m after tax next year. Growing at rate $g$ for ever uses up a share $g/k$ of profit, where the return on new capital is $k = ${roc}$%. Investors require ${W}% a year. What growth rate does the price assume? Answer in percent to 2 decimal places.`, g,
        [`$${X(V)} = \\dfrac{${N}(1 - g/${roc / 100})}{${W / 100} - g}$.`, `Multiply out: $${X((V * W) / 100)} - ${X(V)}g = ${N} - ${X((100 * N) / roc)}g$.`, `$g = \\dfrac{${X((V * W) / 100)} - ${N}}{${X(V)} - ${X((100 * N) / roc)}} = ${X(g / 100)}$, that is ${P(g)}%.`, 'Leaving out the reinvestment gives too low a growth rate.'], { near: 0.03, unit: '%' });
    }],
  ] },
  { id: 'multiples', name: 'Enterprise value and earnings multiples', rungs: [
    [1500, 90, (r) => {
      const p = pick(r, [2, 2.5, 4, 5, 6, 8, 10, 12, 15]), sh = 10 * int(r, 2, 30), D = 10 * int(r, 1, 60), C = 10 * int(r, 1, 30), eb = 10 * int(r, 4, 50), da = 10 * int(r, 1, 10), i = int(r, 1, 30), t = pick(r, [20, 25, 30]), ni = ((eb - da - i) * (100 - t)) / 100, ev = p * sh + D - C; if (ni < 15 || ev / eb < 3 || ev / eb > 25 || (p * sh) / ni > 50) return null;
      return nums(`A company has ${sh}m shares at ${gbp(p)}, debt of ${gbp(D)}m and cash of ${gbp(C)}m. Its EBITDA is ${gbp(eb)}m, depreciation and amortisation ${gbp(da)}m, interest ${gbp(i)}m and the tax rate ${t}%. Find EV/EBITDA and the price to earnings ratio, to 2 decimal places.`, [['EV/EBITDA', round(ev / eb, 2), 0.02], ['P/E', round((p * sh) / ni, 2), 0.03]],
        [`Enterprise value: $${X(p * sh)} + ${D} - ${C} = ${X(ev)}$. $${X(ev)} / ${eb} = ${X(ev / eb, 2)}$.`, `Net income: $(${eb} - ${da} - ${i}) \\times ${X(1 - t / 100)} = ${X(ni)}$.`, `P/E is equity over what belongs to equity: $${X(p * sh)} / ${X(ni)} = ${X((p * sh) / ni, 2)}$.`]);
    }],
    [1900, 140, (r) => {
      const sh = 10 * int(r, 4, 40), p = pick(r, [4, 5, 8, 10, 12.5, 16, 20, 25]), pe = pick(r, [8, 10, 12, 15, 20, 25, 30, 40]), E = (sh * p) / pe, f = pick(r, [0.1, 0.2, 0.25, 0.3, 0.4, 0.5]), B = f * sh * p, i = pick(r, [4, 5, 6, 8, 10]), t = pick(r, [20, 25]), cost = (B * i * (100 - t)) / 10000, e2 = (E - cost) / (sh * (1 - f)); if (E - cost < 0.3 * E || !clean(E, 1) || !clean(B, 0) || !clean(sh * (1 - f), 1) || Math.abs(1 / pe - (i * (100 - t)) / 10000) < 0.003) return null;
      return nums(`A company with no debt has ${sh}m shares at ${gbp(p)} and net income of ${gbp(E)}m. It borrows ${gbp(B)}m at ${i}% and buys back shares at the current price. Interest saves tax at ${t}%. The share price does not move. Find the new earnings per share in pounds, to 3 decimal places, and the new P/E, to 1 decimal place.`, [['Earnings per share (£)', round(e2, 3), Math.max(0.0015, e2 * 0.003)], ['P/E', round(p / e2, 1), Math.max(0.1, (p / e2) * 0.004)]],
        [`Shares bought: $${X(B)} / ${p} = ${X(f * sh)}$m, leaving $${X(sh * (1 - f))}$m.`, `After-tax interest: $${X(B)} \\times ${i / 100} \\times ${1 - t / 100} = ${X(cost)}$. New net income $${X(E - cost)}$.`, `Earnings per share: $${X(E - cost)} / ${X(sh * (1 - f))} = ${X(e2, 3)}$, against $${X(E / sh, 3)}$ before.`, `P/E: $${p} / ${X(e2, 3)} = ${X(p / e2, 1)}$, against ${pe}. The earnings yield was ${P(100 / pe, 2)}% and the debt costs ${P((i * (100 - t)) / 100, 2)}% after tax, ${1 / pe > (i * (100 - t)) / 10000 ? 'so earnings per share rise' : 'so earnings per share fall'}.`]);
    }],
  ] },
  { id: 'valuation-argument', name: 'Find the bad step in a valuation', rungs: [
    [1700, 130, (r) => {
      const f = 10 * int(r, 3, 30), R = pick(r, [9, 10, 12]), g = pick(r, [2, 3, 4]), D = 10 * int(r, 5, 40), C = 10 * int(r, 1, 20), S = 10 * int(r, 5, 40), o = 5 * int(r, 1, 8), V = (f * (100 + g)) / (R - g), eq = V - D + C; if (!clean(V, 1) || eq < 50 || D === C) return null;
      return flawed(r, `Which line is the first that fails? The company has just produced free cash flow of ${gbp(f)}m, before any payment to lenders. All amounts are in £ millions.`, `Cost of capital ${R}%, growth ${g}% for ever, debt ${D}, cash ${C}, ${S}m shares and ${o}m options that will certainly be exercised for almost nothing.`, [
        [`Next year's free cash flow is $${f} \\times ${1 + g / 100} = ${X(f * (1 + g / 100), 2)}$.`, `Next year's free cash flow is $${f}$.`, 'The flow just received must grow for a year before it is used.'],
        [`Value of the business: $${X(f * (1 + g / 100), 2)} / (${R / 100} - ${g / 100}) = ${X(V, 1)}$.`, `Value of the business: $${X(f * (1 + g / 100), 2)} / ${R / 100} = ${X((f * (100 + g)) / R, 1)}$.`, 'A growing stream is divided by the rate minus the growth.'],
        [`This belongs to lenders and shareholders together. The debt of ${D} comes off.`, `This is already the value of the shares, since interest has been allowed for.`, 'Cash flow before payments to lenders values the whole business.'],
        [`The cash of ${C} is added: equity is $${X(V, 1)} - ${D} + ${C} = ${X(eq, 1)}$.`, `The cash of ${C} is taken off too: equity is $${X(V, 1)} - ${D} - ${C} = ${X(V - D - C, 1)}$.`, 'Spare cash belongs to the shareholders on top of the business.'],
        [`Per share: $${X(eq, 1)} / (${S} + ${o}) = ${X(eq / (S + o), 2)}$ pounds.`, `Per share: $${X(eq, 1)} / ${S} = ${X(eq / S, 2)}$ pounds.`, 'The options will take a share of the equity, so they must be counted.'],
      ], []);
    }],
  ] },
] };

// ---------- 4. Reading filings
const ch4 = { n: 4, title: 'Reading releases and filings', skills: [
  { id: 'retention-and-payback', name: 'Retention, payback and burn', rungs: [
    [1450, 80, (r) => {
      const S = 100 * int(r, 10, 90), ex = 10 * int(r, 5, 60), ct = 10 * int(r, 1, 15), ch = 10 * int(r, 3, 40), nw = 10 * int(r, 10, 90), burn = 10 * int(r, 10, 150), net = ex + nw - ct - ch; if (net < 100 || ch + ct > 0.4 * S) return null; const g = (100 * (S - ct - ch)) / S, n = (100 * (S + ex - ct - ch)) / S;
      return nums(`A software company starts the year with recurring revenue of ${gbp(S)}k. Over the year existing customers add ${gbp(ex)}k, cut ${gbp(ct)}k and cancel ${gbp(ch)}k. New customers bring ${gbp(nw)}k. It burns ${gbp(burn)}k of cash. Find gross and net revenue retention in percent, and the burn multiple (cash burned per £1 of net new recurring revenue). Give 2 decimal places.`, [['Gross retention (%)', round(g, 2), 0.06], ['Net retention (%)', round(n, 2), 0.06], ['Burn multiple', round(burn / net, 2), 0.012]],
        [`Gross counts only losses: $(${S} - ${ct} - ${ch}) / ${S}$ is ${P(g, 2)}%.`, `Net adds expansion but not new customers: $(${S} + ${ex} - ${ct} - ${ch}) / ${S}$ is ${P(n, 2)}%.`, `Net new revenue: $${ex} + ${nw} - ${ct} - ${ch} = ${net}$. Burn multiple: $${burn} / ${net} = ${X(burn / net, 2)}$.`]);
    }],
    [1650, 100, (r) => {
      const fee = 5 * int(r, 4, 60), gm = pick(r, [40, 50, 60, 70, 75, 80, 90]), m = (fee * gm) / 100, k = int(r, 5, 24), cac = m * k, c = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]), ltv = m / (c / 100) / cac, goal = pick(r, [3, 4, 5]); if (!clean(cac, 0) || Math.abs(ltv - goal) < 0.3) return null; const need = (100 * m) / (goal * cac);
      return nums([`The average customer stays for 1/churn months. Find the payback time in months, ignoring churn. Then find the ratio of lifetime margin to acquisition cost, and the monthly churn in percent that would make that ratio ${goal}. Give 2 decimal places.`, [['Cost to win a customer', gbp(cac)], ['Monthly fee', gbp(fee)], ['Gross margin', `${gm}%`], ['Monthly churn', `${P(c)}%`]]], [['Payback (months)', k], ['Ratio', round(ltv, 2), 0.02], [`Churn for ratio ${goal} (%)`, round(need, 2), 0.02]],
        [`Margin per month: $${fee} \\times ${gm / 100} = ${X(m)}$. Payback: $${cac} / ${X(m)} = ${k}$ months.`, `Lifetime margin: $${X(m)} / ${c / 100} = ${X(m / (c / 100), 2)}$. Ratio: $${X(ltv, 2)}$.`, `The ratio is $1/(\\text{churn} \\times ${k})$, so churn must be $1/(${goal} \\times ${k})$, or ${P(need, 2)}% a month.`]);
    }],
  ] },
  { id: 'quality-of-earnings', name: 'Margins behind the headline', rungs: [
    [1500, 90, (r) => {
      const R0 = 10 * int(r, 10, 90), g = pick(r, [10, 20, 25, 30, 40, 50, 60]), R = R0 * (1 + g / 100), ocf = Math.round(R * (0.12 + 0.25 * r())), cx = Math.round(R * (0.02 + 0.08 * r())), sbc = Math.round(R * (0.05 + 0.25 * r())); if (!clean(R, 0)) return null; const f = (100 * (ocf - cx)) / R, h = (100 * (ocf - cx - sbc)) / R;
      return nums(`Revenue rose from ${gbp(R0)}m to ${gbp(R)}m. Operating cash flow was ${gbp(ocf)}m and capital spending ${gbp(cx)}m. Staff were also paid ${gbp(sbc)}m in shares, which is added back in operating cash flow. Find the Rule of 40 score (growth plus free cash flow margin, in points), and the same score with the share pay treated as a cost. Give 1 decimal place.`, [['Headline score', round(g + f, 1), 0.12], ['After share pay', round(g + h, 1), 0.12]],
        [`Growth: $${X(R)} / ${R0} - 1$, or ${g}%.`, `Free cash flow margin: $(${ocf} - ${cx}) / ${X(R)}$, or ${P(f, 1)}%. Score ${P(g + f, 1)}.`, `With share pay: $(${ocf} - ${cx} - ${sbc}) / ${X(R)}$, or ${P(h, 1)}%. Score ${P(g + h, 1)}.`]);
    }],
    [1700, 110, (r) => {
      const v = 5 * int(r, 4, 16), F = 5 * int(r, 6, 80), a = 10 * int(r, 5, 60), b = a + 10 * int(r, 2, 40), pa = (v * a) / 100 - F, pb = (v * b) / 100 - F, goal = pick(r, [10, 15, 20, 25, 30]); if (!clean(pa, 0) || !clean(pb, 0) || pa > 0.12 * a || goal >= v - 5) return null; const be = (100 * F) / v, at = (100 * F) / (v - goal); if (!clean(be, 1)) return null;      return nums([`A company's fixed costs, and its margin on each extra pound of sales, do not change. Find that margin in percent, the revenue in £m at which operating profit is zero, and the revenue in £m that gives an operating margin of ${goal}%. Give 1 decimal place.`, [['Revenue last year', `${gbp(a)}m`], ['Operating profit last year', `${gbp(pa)}m`], ['Revenue this year', `${gbp(b)}m`], ['Operating profit this year', `${gbp(pb)}m`]]], [['Incremental margin (%)', v], ['Break-even (£m)', be, 0.11], [`For ${goal}% margin (£m)`, round(at, 1), Math.max(0.11, at * 0.002)]],
        [`Extra profit over extra revenue: $(${pb} - ${par(pa)}) / (${b} - ${a}) = ${v / 100}$.`, `Fixed costs: $${v / 100} \\times ${a} - ${par(pa)} = ${F}$.`, `Break-even: $${F} / ${v / 100} = ${X(be, 1)}$.`, `For a ${goal}% margin: $${v / 100}R - ${F} = ${goal / 100}R$, so $R = ${F} / ${X((v - goal) / 100)} = ${X(at, 1)}$.`]);
    }],
  ] },
  { id: 'buying-a-business', name: 'From owner profit to the cheque', rungs: [
    [1500, 80, (r) => {
      const pr = 10 * int(r, 8, 50), own = 5 * int(r, 8, 30), car = int(r, 2, 15), once = int(r, 3, 40), da = int(r, 5, 40), mg = 5 * int(r, 6, 24), mult = pick(r, [3, 3.5, 4, 4.5, 5, 6]), win = r() < 0.4, e = pr + own + car + (win ? -once : once) + da - mg; if (e < 40) return null;
      return nums(`A family firm reports a pre-tax profit of ${gbp(pr)}k. This is after ${gbp(own)}k of owner's pay, ${gbp(car)}k for the owner's car and ${gbp(da)}k of depreciation, and ${win ? `includes a one-off grant of ${gbp(once)}k` : `after a one-off legal bill of ${gbp(once)}k`}. A hired manager would cost ${gbp(mg)}k. The firm has no debt. Find its normal EBITDA, and its value at ${mult} times that. Answer in £ thousand.`, [['EBITDA', e], ['Value', e * mult]],
        [`Add back what belongs to this owner or this year: $${pr} + ${own} + ${car} + ${da} ${win ? '-' : '+'} ${once} = ${e + mg}$.`, `Someone must run the firm, so take off the manager: $${e + mg} - ${mg} = ${e}$.`, `$${mult} \\times ${e} = ${X(e * mult)}$.`]);
    }],
    [1750, 110, (r) => {
      const e = 10 * int(r, 10, 90), m = pick(r, [4, 4.5, 5, 5.5, 6, 7, 8]), D = 10 * int(r, 3, 60), C = 10 * int(r, 1, 30), def = 10 * int(r, 0, 12), peg = 10 * int(r, 5, 40), act = peg + 10 * int(r, -8, 8), hold = pick(r, [5, 10, 15, 20]); if (act === peg || act <= 0) return null; const price = e * m - D + C - def + (act - peg), now = (price * (100 - hold)) / 100; if (price < 200 || !clean(now, 1)) return null;
      return nums([`A buyer offers ${m} times EBITDA for a firm, free of cash and debt and with a normal level of working capital. ${hold}% of the final price is held back for a year. Find the price of the shares and the cash paid at closing, in £ thousand.`, [['EBITDA', `${gbp(e)}k`], ['Debt at closing', `${gbp(D)}k`], ['Cash at closing', `${gbp(C)}k`], def && ['Deferred revenue, agreed as debt', `${gbp(def)}k`], ['Normal working capital', `${gbp(peg)}k`], ['Working capital at closing', `${gbp(act)}k`]]], [['Price of the shares', price], ['Paid at closing', now]],
        [`Headline: $${m} \\times ${e} = ${X(e * m)}$.`, `Take off debt${def ? ' and debt-like items' : ''}, add cash: $${X(e * m)} - ${D}${def ? ` - ${def}` : ''} + ${C} = ${X(e * m - D + C - def)}$.`, `Working capital is ${fmt(Math.abs(act - peg))} ${act > peg ? 'above' : 'below'} normal, so ${act > peg ? 'add' : 'take off'} that: $${X(price)}$.`, `At closing: $${X(1 - hold / 100)} \\times ${X(price)} = ${X(now)}$.`]);
    }],
  ] },
] };

// ---------- 5. Cap tables, SAFEs and priced rounds
const ch5 = { n: 5, title: 'Cap tables, SAFEs and priced rounds', skills: [
  { id: 'runway', name: 'Runway and default alive', rungs: [
    [1450, 75, (r) => {
      const g = pick(r, [5, 6, 8, 10, 12, 15, 20]), R = int(r, 10, 80), C = int(r, R + 8, 6 * R), t = Math.log(C / R) / Math.log(1 + g / 100), n = Math.ceil(t); if (n < 3 || n > 30 || n - t < 0.05 || n - t > 0.95) return null;
      return num(`A company takes in ${gbp(R)}k a month and spends ${gbp(C)}k. Revenue grows ${g}% a month and spending is flat. After how many whole months does revenue first cover spending? Use $\\ln ${X(C / R, 3)} = ${X(Math.log(C / R), 3)}$ and $\\ln ${1 + g / 100} = ${X(Math.log(1 + g / 100), 4)}$.`, n,
        [`Need $${R} \\times ${1 + g / 100}^t \\ge ${C}$, so $${1 + g / 100}^t \\ge ${X(C / R, 3)}$.`, `$t \\ge ${X(Math.log(C / R), 3)} / ${X(Math.log(1 + g / 100), 4)} = ${X(t, 2)}$.`, `The first whole month is ${n}.`]);
    }],
    [1700, 100, (r) => {
      const k = int(r, 2, 15), gap = k * int(r, 4, 24) + int(r, 0, k - 1), R = int(r, 5, 90), C = R + gap, n = Math.ceil(gap / k), burn = range(n, (i) => gap - k * i).filter((x) => x > 0), B = sum(burn), cash = Math.round(B * (0.4 + 0.8 * r())); let left = cash, t = 0; while (t < burn.length && left >= burn[t]) left -= burn[t++]; if (cash === B) return null;
      return nums(`A company spends ${gbp(C)}k every month. It takes in ${gbp(R)}k this month, and ${gbp(k)}k more each month after that. It starts this month with ${gbp(cash)}k in the bank. Counting this month as the first, how many months in a row lose money? And what is the total loss over them, in £ thousand?`, [['Losing months', burn.length], ['Total loss', B]],
        [`This month loses $${C} - ${R} = ${gap}$, and each later loss is ${k} smaller.`, `Losses run ${burn.slice(0, 3).join(', ')}${burn.length > 3 ? `, ..., ${burn.at(-1)}` : ''}: ${burn.length} months.`, `Arithmetic series: $${burn.length} \\times (${gap} + ${burn.at(-1)}) / 2 = ${B}$.`, cash > B ? `With ${gbp(cash)}k in the bank it gets through without raising.` : `With ${gbp(cash)}k it runs out first. It must raise at least ${gbp(B - cash)}k or cut costs.`]);
    }],
  ] },
  { id: 'safes', name: 'SAFEs into a priced round', rungs: [
    [1550, 90, (r) => {
      const c1 = pick(r, [4, 5, 6, 8, 10]), i1 = 50 * int(r, 2, 16), c2 = pick(r, [8, 10, 12, 15, 16, 20]), i2 = 50 * int(r, 2, 30), w1 = i1 / c1 / 10, w2 = i2 / c2 / 10, I = int(r, 1, 8), pre = int(r, 10, 40), n = I / (pre + I), fo = 100 - w1 - w2; if (c2 <= c1 || pre <= c2 || w1 + w2 > 35 || !clean(n, 2)) return null;
      return nums([`Founders own a whole company, which then sells two post-money SAFEs and later raises a priced round. Both SAFEs convert at their caps, inside the pre-money valuation. There is no option pool. Find the final percentages of the founders and of the first SAFE, to 2 decimal places.`, [['First SAFE', `${gbp(i1)}k at a ${gbp(c1)}m cap`], ['Second SAFE', `${gbp(i2)}k at a ${gbp(c2)}m cap`], ['Round', `${gbp(I)}m at ${gbp(pre)}m pre-money`]]], [['Founders (%)', round(fo * (1 - n), 2), 0.03], ['First SAFE (%)', round(w1 * (1 - n), 2), 0.02]],
        [`A post-money SAFE owns investment over cap just before the round: ${P(w1, 2)}% and ${P(w2, 2)}%.`, `Founders just before the round: $100 - ${X(w1, 2)} - ${X(w2, 2)} = ${X(fo, 2)}$%. The SAFEs dilute the founders, not each other.`, `New money buys $${I} / ${pre + I} = ${X(n)}$ of the company, so everyone keeps $${X(1 - n)}$ of their stake.`, `Founders: ${P(fo * (1 - n), 2)}%. First SAFE: ${P(w1 * (1 - n), 2)}%.`]);
    }],
    [2050, 180, (r) => {
      const F = pick(r, [6, 8, 9, 10]), cap = pick(r, [5, 8, 10, 12, 16, 20]), w = pick(r, [5, 6, 8, 10, 12, 15, 20]), inv = (cap * w) / 100, I = int(r, 2, 10), pre = int(r, 12, 50), post = pre + I, n = (100 * I) / post, th = pick(r, [5, 8, 10, 12, 15]), before = F / (1 - w / 100), tot = before / (1 - n / 100 - th / 100), price = post / tot, fo = (100 * F) / tot; if (!clean(n, 1) || !clean(inv * 1000, 0) || pre / 1.0 <= cap || 1 - n / 100 - th / 100 < 0.45) return null;
      return nums([`A company with one post-money SAFE raises a priced round. The SAFE converts at its cap, before a new option pool is added. The pool is counted in the pre-money valuation. Find the founders' final percentage and the price per share in pounds. Give 2 decimal places.`, [['Founders', `${F}m shares`], ['SAFE', `${gbp(inv * 1000)}k at a ${gbp(cap)}m cap`], ['Round', `${gbp(I)}m at ${gbp(pre)}m pre-money`], ['New pool', `${th}% of all shares after the round`]]], [['Founders (%)', round(fo, 2), 0.05], ['Price (£)', round(price, 2), 0.012]],
        [`Before the round the SAFE owns $${X(inv)} / ${cap} = ${w / 100}$, so shares are $${F} / ${X(1 - w / 100)} = ${X(before)}$m.`, `The investor gets $${I} / ${post} = ${X(n / 100)}$ and the pool ${th / 100}, so the old shares are $${X(1 - n / 100 - th / 100)}$ of the total.`, `Total: $${X(before)} / ${X(1 - n / 100 - th / 100)} = ${X(tot)}$m.`, `Founders: $${F} / ${X(tot)}$, or ${P(fo, 2)}%.`, `Price: $${post} / ${X(tot)} = ${X(price, 2)}$. The SAFE and the founders carry the pool; the investor does not.`]);
    }],
  ] },
  { id: 'caps-discounts-pools', name: 'Caps, discounts and option pools', rungs: [
    [1500, 80, (r) => {
      const S = pick(r, [4, 5, 8, 10]), cap = int(r, 3, 20), pre = int(r, 5, 40), d = pick(r, [10, 15, 20, 25]), I = 50 * int(r, 2, 20), pc = cap / S, pr = pre / S, pd = (pr * (100 - d)) / 100, q = Math.min(pc, pd), sh = I / q; if (Math.abs(pc - pd) < 0.05 || !clean(q, 3) || pc > pr * 1.4) return null;
      return nums([`A convertible note has a cap and a discount, and converts at whichever price is lower. The cap price and the round price are both worked out over the shares already outstanding. Find the conversion price in pounds, and the shares received in thousands, to 1 decimal place.`, [['Note', `${gbp(I)}k`], ['Cap', `${gbp(cap)}m`], ['Discount', `${d}%`], ['Shares outstanding', `${S}m`], ['Pre-money of the round', `${gbp(pre)}m`]]], [['Conversion price (£)', q, 0.002], ['Shares (thousand)', round(sh, 1), Math.max(0.2, sh * 0.002)]],
        [`Cap price: $${cap} / ${S} = ${X(pc)}$.`, `Round price $${pre} / ${S} = ${X(pr)}$, less ${d}%: $${X(pd)}$.`, `The lower is $${X(q)}$, from the ${pc < pd ? 'cap' : 'discount'}.`, `Shares: $${I} / ${X(q)} = ${X(sh, 1)}$ thousand, worth ${gbp(round(sh * pr, 1))}k at the round price.`]);
    }],
    [1800, 120, (r) => {
      const IA = int(r, 2, 10), VA = int(r, 10, 50), th = pick(r, [10, 12, 15, 20]), IB = int(r, 2, 10), S = pick(r, [5, 8, 10, 20]), eff = VA - (th * (VA + IA)) / 100, VB = Math.round(eff + int(r, -3, 5)); if (VB >= VA || VB < 5 || !clean(eff, 2) || Math.abs(eff - VB) < 0.1) return null;
      return nums(`The holders of ${S}m shares have two offers. Offer A: ${gbp(IA)}m at ${gbp(VA)}m pre-money, where that valuation must include a new pool of ${th}% of the company after the round. Offer B: ${gbp(IB)}m at ${gbp(VB)}m pre-money, with no pool. Find the price per share under each, in pounds to 3 decimal places.`, [['Offer A (£)', round(eff / S, 3), 0.003], ['Offer B (£)', VB / S, 0.002]],
        [`A is worth ${gbp(VA + IA)}m after the money. The pool is ${th}% of that: ${gbp((th * (VA + IA)) / 100)}m.`, `It sits inside the ${gbp(VA)}m, so the existing shares are worth only $${VA} - ${X((th * (VA + IA)) / 100)} = ${X(eff)}$m: $${X(eff)} / ${S} = ${X(eff / S, 3)}$ each.`, `B: $${VB} / ${S} = ${X(VB / S, 3)}$ each.`, `${eff > VB ? 'A still pays more per share, but by far less than the headline suggests.' : 'B pays more per share, although its headline is lower.'}`]);
    }],
  ] },
] };

// ---------- 6. Preferences, vesting and founder contracts
const ch6 = { n: 6, title: 'Preferences, vesting and founder contracts', skills: [
  { id: 'preference-waterfall', name: 'Who gets what at the exit', rungs: [
    [1450, 75, (r) => {
      const L = int(r, 2, 20), a = pick(r, [10, 15, 20, 25, 30, 40]), m = pick(r, [1, 1, 1, 1.5, 2]), D = int(r, 0, 6), E = int(r, 3, 120), net = E - D, pref = Math.min(net, m * L), conv = (a * net) / 100; if (net <= 0 || Math.abs(pref - conv) < 0.3) return null; const inv = Math.max(pref, conv);
      return nums(`An investor put in ${gbp(L)}m for ${a}% of a company, with a ${m}x non-participating preference. The rest is common stock. The company is sold for ${gbp(E)}m${D ? ` and first repays a ${gbp(D)}m bank loan` : ', with no debt'}. The investor picks the better option. Find the payouts to the investor and to common, in £ millions.`, [['Investor (£m)', inv, 0.006], ['Common (£m)', net - inv, 0.006]],
        [`Left for shareholders: ${gbp(net)}m.`, `Keep the preference: ${net < m * L ? 'all that is left' : `$${m} \\times ${L}$`}, ${gbp(pref)}m.`, `Convert to common: ${a}% of ${gbp(net)}m is ${gbp(conv)}m.`, `The investor takes ${gbp(inv)}m by ${conv > pref ? 'converting' : 'keeping the preference'}. Common gets ${gbp(net - inv)}m.`]);
    }],
    [2150, 200, (r) => {
      const a = pick(r, [10, 15, 20, 25]), b = pick(r, [10, 15, 20, 25, 30]), LA = int(r, 1, 10), LB = int(r, 4, 30), E = int(r, 8, 160), senior = r() < 0.6; if (LB / b <= LA / a) return null;
      const pay = (ca, cb) => { let left = E, A = 0, B = 0; if (senior) { if (!cb) { B = Math.min(left, LB); left -= B; } if (!ca) { A = Math.min(left, LA); left -= A; } } else { const w = (ca ? 0 : LA) + (cb ? 0 : LB), p = Math.min(left, w); if (!ca) A = (p * LA) / w; if (!cb) B = (p * LB) / w; left -= p; } const s = 100 - (ca ? 0 : a) - (cb ? 0 : b); if (ca) A = (left * a) / s; if (cb) B = (left * b) / s; return [A, B, E - A - B]; };
      const nash = [[0, 0], [1, 0], [0, 1], [1, 1]].filter(([p, q]) => pay(p, q)[0] > pay(1 - p, q)[0] + 0.05 && pay(p, q)[1] > pay(p, 1 - q)[1] + 0.05); if (nash.length !== 1) return null; const [ca, cb] = nash[0], x = pay(ca, cb); if (!ca && !cb && r() < 0.8) return null; if (ca && cb && r() < 0.6) return null; const w = (c) => (c ? 'converts' : 'keeps its preference'), other = pay(1 - ca, cb), oth2 = pay(ca, 1 - cb);
      return nums(`Series A put in ${gbp(LA)}m and would own ${a}% if all converted. Series B put in ${gbp(LB)}m and would own ${b}%. Common has the rest. Both have a 1x non-participating preference, and ${senior ? 'B is paid before A' : 'they rank equally'}. The company is sold for ${gbp(E)}m. Each series does what is best for it. Find the payouts in £ millions, to 2 decimal places.`, [['Series A (£m)', round(x[0], 2), 0.03], ['Series B (£m)', round(x[1], 2), 0.03], ['Common (£m)', round(x[2], 2), 0.03]],
        [`A converts when a full share is worth more than its preference per point: $${LA}/${a} = ${X(LA / a)}$ for A, $${LB}/${b} = ${X(LB / b)}$ for B. A is the first to convert as the price rises.`, `Here A ${w(ca)} and B ${w(cb)}: ${gbp(round(x[0], 2))}m and ${gbp(round(x[1], 2))}m.`, `Check A: the other choice would give it ${gbp(round(other[0], 2))}m. Check B: the other choice would give it ${gbp(round(oth2[1], 2))}m.`, `${!cb && ca ? `With B out first, ${gbp(E - LB)}m is shared by A's ${a} points and common's ${100 - a - b}: A gets $${a}/${100 - b}$ of it.` : 'Common takes what is left.'}`, `Common: $${E} - ${X(x[0], 2)} - ${X(x[1], 2)} = ${X(x[2], 2)}$.`]);
    }],
  ] },
  { id: 'participation', name: 'Participating preferred and caps', rungs: [
    [1650, 100, (r) => {
      const L = int(r, 2, 20), a = pick(r, [10, 20, 25, 30, 40]), c = pick(r, [2, 2, 3]), E = int(r, 5, 200), part = Math.min(E, L) + (a / 100) * Math.max(0, E - L), capd = Math.min(part, c * L), conv = (a * E) / 100, inv = Math.max(capd, conv); if (E < L * 1.2) return null; const how = conv > capd ? 'convert' : part > c * L ? 'cap' : 'part'; if (how === 'part' && r() < 0.5) return null;
      return nums(`An investor put in ${gbp(L)}m for ${a}% with a 1x participating preference capped at ${c}x. It takes its ${gbp(L)}m first, then ${a}% of the rest, up to ${gbp(c * L)}m in total. Or it can convert to common and have no cap. The company is sold for ${gbp(E)}m with no debt. Find the payouts to the investor and to common, in £ millions.`, [['Investor (£m)', inv, 0.006], ['Common (£m)', E - inv, 0.006]],
        [`Participating: $${L} + ${a / 100} \\times ${E - L} = ${X(part)}$.`, `The cap is $${c} \\times ${L} = ${c * L}$, so that route gives $${X(capd)}$.`, `Converting: $${a / 100} \\times ${E} = ${X(conv)}$.`, `The better one is $${X(inv)}$. Common gets $${E} - ${X(inv)} = ${X(E - inv)}$.`]);
    }],
    [1950, 150, (r) => {
      const L = int(r, 1, 40), a = pick(r, [10, 12.5, 16, 20, 25, 40, 50]), m = pick(r, [1, 1.25, 1.5, 2]), c = m + pick(r, [0.5, 1, 1.5, 2]), e1 = m * L + ((c - m) * L) / (a / 100), e2 = (c * L) / (a / 100); if (!clean(e1, 1)) return null;
      return nums(`An investor put in ${gbp(L)}m for ${P(a)}%. It takes ${m}x its money first, then shares the rest with common in proportion, until it has ${P(c)}x in total. It may instead convert to common. Over a range of sale prices its payout does not change. Where does that range start and end, in £ millions? There is no debt.`, [['Start (£m)', e1, 0.02], ['End (£m)', e2, 0.02]],
        [`Before the cap the payout is $${X(m * L)} + ${a / 100}(E - ${X(m * L)})$.`, `It reaches the cap $${X(c * L)}$ at $E = ${X(m * L)} + ${X((c - m) * L)} / ${a / 100} = ${X(e1)}$.`, `Converting pays $${a / 100}E$, which passes $${X(c * L)}$ at $E = ${X(c * L)} / ${a / 100} = ${X(e2)}$.`, 'In between, every extra pound goes to common, so the investor has no reason to hold out for a better price.']);
    }],
  ] },
  { id: 'anti-dilution', name: 'Down rounds and anti-dilution', rungs: [
    [1700, 110, (r) => {
      const N = pick(r, [6, 8, 9, 10, 12, 16, 18, 20]), p1 = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]), p2 = p1 * pick(r, [0.25, 0.4, 0.5, 0.6, 0.75, 0.8]), q = int(r, 1, 8), I = q * p2, cp = (p1 * (N + I / p1)) / (N + q), pref = int(r, 1, 6) * p1; if (!clean(cp, 3) || !clean(p2, 2)) return null; const s0 = pref / p1;
      return nums([`A company sells shares below the price its last investor paid. The weighted average rule multiplies the old price by $\\dfrac{A + B}{A + C}$, where $A$ is all shares before, $B$ is the new money over the old price and $C$ is the new shares. Find the new conversion price in pounds under this rule, and under a full ratchet.`, [['Old price', gbp(p1)], ['All shares before, as converted', `${N}m`], ["Investor's preferred shares", `${P(s0)}m`], ['New shares sold', `${q}m at ${gbp(p2)}`]]], [['Weighted average (£)', cp, 0.006], ['Full ratchet (£)', p2, 0.001]],
        [`$A = ${N}$, $B = ${X(I)} / ${p1} = ${X(I / p1)}$, $C = ${q}$, all in millions.`, `$${p1} \\times (${N} + ${X(I / p1)}) / (${N} + ${q}) = ${X(cp)}$.`, `A full ratchet ignores how few shares were sold and drops the price to $${X(p2)}$.`, `The investor's ${P(s0)}m shares would convert into $${X(pref / cp, 3)}$m or $${X(pref / p2, 3)}$m.`]);
    }],
    [2000, 170, (r) => {
      const inv = int(r, 1, 6), com = int(r, 4, 14), p1 = pick(r, [2, 2.5, 3, 4, 5]), p2 = p1 * pick(r, [0.4, 0.5, 0.6, 0.75, 0.8]), q = int(r, 1, 6), N = inv + com, cp = (p1 * (N + (q * p2) / p1)) / (N + q), s = [inv, (inv * p1) / cp, (inv * p1) / p2], own = s.map((x) => (100 * com) / (com + x + q)); if (!clean(p2, 2)) return null;
      return nums([`After a down round, each preferred share converts into old price / new conversion price common shares. Find the founders' final percentage, to 1 decimal place, under a weighted average rule and under a full ratchet. The weighted average factor is $\\frac{A + B}{A + C}$: $A$ old shares, $B$ new money over old price, $C$ new shares.`, [['Founders, common', `${com}m`], ['Investor, preferred', `${inv}m bought at ${gbp(p1)}`], ['Down round', `${q}m new shares at ${gbp(p2)}`]]], [['Weighted average (%)', round(own[1], 1), 0.15], ['Full ratchet (%)', round(own[2], 1), 0.15]],
        [`Weighted average: conversion price $${X(cp)}$, so the preferred becomes $${inv} \\times ${p1} / ${X(cp)} = ${X(s[1])}$m shares.`, `Founders: $${com} / (${com} + ${X(s[1])} + ${q})$, or ${P(own[1], 1)}%.`, `Full ratchet: conversion price $${X(p2)}$, giving $${X(s[2])}$m shares.`, `Founders: $${com} / (${com} + ${X(s[2])} + ${q})$, or ${P(own[2], 1)}%. With no protection it would be ${P(own[0], 1)}%.`]);
    }],
  ] },
  { id: 'vesting-and-offers', name: 'Vesting and comparing offers', rungs: [
    [1350, 60, (r) => {
      const G = 4800 * int(r, 5, 200), mo = int(r, 4, 47), acc = pick(r, [0, 0, 6, 12]), n = mo < 12 ? 0 : mo, v = Math.min(48, n + acc), T = pick(r, [8, 10, 12, 16, 20]) * 1e6, who = pick(r, ['An engineer', 'A founder', 'A designer', 'A sales lead', 'An adviser']); if ((mo < 12 && r() < 0.6) || (n + acc >= 48 && r() < 0.75)) return null;
      return num(`${who} is granted ${fmt(G)} shares, vesting monthly over 4 years with a one-year cliff.${acc ? ` If the company is sold, ${acc} more months vest at once.` : ''} The person leaves ${mo} full months after the start${acc ? ', on the day the company is sold' : ''}. How many shares are vested?`, (G * v) / 48,
        [mo < 12 ? `The cliff is at 12 months, so ${mo} months of service vest nothing.` : `Past the cliff, each full month vests $${big(G)} / 48 = ${big(G / 48)}$ shares.`, acc ? `Months vested: ${n} from service plus ${acc} from the sale${n + acc > 48 ? ', limited to 48' : ''}, ${v} in all.` : `Months vested: ${n}.`, `$${big(G / 48)} \\times ${v} = ${big((G * v) / 48)}$.`]);
    }],
    [1750, 120, (r) => {
      const s1 = 5 * int(r, 16, 36), s2 = 5 * int(r, 8, 22), y = pick(r, [3, 4, 5]), p = pick(r, [5, 8, 10, 12, 15, 20, 25]), E = 10 * int(r, 5, 60), dil = pick(r, [20, 25, 30, 40, 50]), gap = (s1 - s2) * y, need = (100 * gap) / ((p / 100) * E * 1000 * (1 - dil / 100)), what = pick(r, ['engineer', 'designer', 'analyst', 'product manager', 'chemist']); if (s1 - s2 < 15 || need > 6 || need < 0.1) return null;
      return num([`One job for ${what}s is at a large firm. The other is at a start-up and adds a stake, which is worth nothing unless the start-up is sold after ${y} years. Ignoring tax and interest, what stake today makes the two equal on average over ${y} years? Answer in percent to 2 decimal places.`, [['Pay at the large firm', `${gbp(s1)}k a year`], ['Pay at the start-up', `${gbp(s2)}k a year`], ['Chance of a sale', `${p}%`], ['Sale price', `${gbp(E)}m`], ['Dilution before the sale', `${dil}%`]]], round(need, 2),
        [`Salary given up: $(${s1} - ${s2}) \\times ${y} = ${gap}$ thousand.`, `A 1% stake is worth on average $${p / 100} \\times ${E * 10} \\times ${X(1 - dil / 100)} = ${X((p / 100) * E * 10 * (1 - dil / 100))}$ thousand.`, `$${gap} / ${X((p / 100) * E * 10 * (1 - dil / 100))} = ${X(need, 2)}$%. An average ignores risk, so a careful person would want more.`], { near: Math.max(0.011, need * 0.006), unit: '%' });
    }],
  ] },
] };

// ---------- 7. Mobile money
const PLACES = ['Goma', 'Kisangani', 'Accra', 'Lusaka', 'Kampala', 'Dakar', 'Mwanza', 'Blantyre'];
const ch7 = { n: 7, title: 'Mobile money', skills: [
  { id: 'ticket-economics', name: 'What one transfer earns', rungs: [
    [1450, 80, (r) => {
      const M = 5 * int(r, 2, 100), f = pick(r, [100, 120, 150, 180, 200, 250, 300]), flat = pick(r, [0, 0.1, 0.2, 0.25, 0.5]), pb = pick(r, [30, 40, 50, 60, 80, 100]), pf = pick(r, [0.05, 0.1, 0.15, 0.2, 0.3]), risk = pick(r, [5, 10, 15, 20]), inc = flat + (M * f) / 10000, cost = pf + (M * (pb + risk)) / 10000, net = inc - cost; if (Math.abs(net) < 0.05 || !clean(net, 4)) return null;
      return nums(`A wallet charges ${P(f / 100)}%${flat ? ` plus ${gbp(flat)}` : ''} on a transfer of ${gbp(M)}. The payout partner takes ${P(pb / 100)}% plus ${gbp(pf)}, and fraud losses run at ${risk} basis points of the amount. Find the net margin in pounds, to 3 decimal places, and in basis points of the amount, to 1 decimal place.`, [['Margin (£)', round(net, 3), 0.0015], ['Margin (bps)', round((10000 * net) / M, 1), 0.2]],
        [`One basis point is 0.01%. Income: $${M} \\times ${f / 10000}${flat ? ` + ${flat}` : ''} = ${X(inc)}$.`, `Costs: $${M} \\times ${(pb + risk) / 10000} + ${pf} = ${X(cost)}$.`, `Margin: $${X(inc)} - ${X(cost)} = ${X(net)}$ pounds.`, `In basis points: $${X(net)} / ${M} \\times 10{,}000 = ${X((10000 * net) / M, 1)}$.`]);
    }],
    [1700, 110, (r) => {
      const f = pick(r, [100, 120, 150, 180, 200, 250]), vc = pick(r, [40, 50, 60, 80, 90]), pf = pick(r, [0.1, 0.15, 0.2, 0.25, 0.3]), M = 5 * int(r, 6, 60), k = int(r, 1, 4), A = pick(r, [1, 1.5, 2, 2.5, 3, 4, 5]), cost = (M * vc) / 10000 + pf, m = (M * f) / 10000 - cost, hole = A + k * cost, n = Math.ceil(hole / m - 1e-9); if (m < 0.08 || n > 60 || Math.abs(hole / m - Math.round(hole / m)) < 0.04) return null;
      return num(`A transfer service spends ${gbp(A)} to win each customer and gives the first ${k > 1 ? `${k} transfers` : 'transfer'} free. After that it charges ${P(f / 100)}%. Every transfer, free or not, costs it ${P(vc / 100)}% plus ${gbp(pf)}. A customer always sends ${gbp(M)}. How many transfers in all, counting free ones, must the customer make before the service is no longer out of pocket?`, n + k,
        [`Cost of one transfer: $${M} \\times ${vc / 10000} + ${pf} = ${X(cost)}$.`, `Hole after the free part: $${A} + ${k} \\times ${X(cost)} = ${X(hole)}$.`, `Each paid transfer earns $${X((M * f) / 10000)} - ${X(cost)} = ${X(m)}$.`, `$${X(hole)} / ${X(m)} = ${X(hole / m, 2)}$, so ${n} paid transfers. With the free ${k > 1 ? 'ones' : 'one'}, ${n + k}.`]);
    }],
  ] },
  { id: 'agent-float', name: 'Cash and float at an agent', rungs: [
    [1300, 60, (r) => {
      const c0 = 50 * int(r, 8, 40), f0 = 50 * int(r, 8, 40), ev = range(4, () => [r() < 0.5 ? 'Cash in' : 'Cash out', 10 * int(r, 3, 40)]), q = pick(r, [0.5, 1, 1.5, 2]); let c = c0, f = f0; for (const [t, x] of ev) { const s = t === 'Cash in' ? 1 : -1; c += s * x; f -= s * x; if (c < 0 || f < 0) return null; } const vol = sum(ev.map((e) => e[1])), com = (q * vol) / 100; if (new Set(ev.map((e) => e[0])).size < 2 || c === c0) return null;
      return nums(`A mobile money agent in ${pick(r, PLACES)} opens with ${gbp(c0)} of cash and ${gbp(f0)} of electronic float. In a cash-in the customer hands over cash and receives e-money. In a cash-out it is the reverse. The agent earns ${q}% of every amount, added to the float. Find closing cash and float.`, [['Cash (£)', c], ['Float (£)', f + com]],
        [`A cash-in raises the agent's cash and lowers its float by the same amount. A cash-out does the opposite.`, `Net effect on cash: ${ev.map(([t, x]) => P(t === 'Cash in' ? x : -x)).join(', ')}. Closing cash ${gbp(c)}.`, `Float before commission: ${gbp(f)}. Cash plus float never changes in a transaction.`, `Commission: $${q / 100} \\times ${vol} = ${X(com)}$, so the float is ${gbp(f + com)}.`], table(['Type', 'Amount (£)'], ev));
    }],
    [1650, 110, (r) => {
      const c0 = 50 * int(r, 3, 12), f0 = 50 * int(r, 3, 12), ev = range(7, () => [r() < 0.5 ? 'Cash in' : 'Cash out', 10 * int(r, 5, 35)]); let c = c0, f = f0, no = 0; const log = []; for (const [t, x] of ev) { const need = t === 'Cash in' ? f : c; if (x > need) { no++; log.push('refused'); continue; } const s = t === 'Cash in' ? 1 : -1; c += s * x; f -= s * x; log.push(`${c}/${f}`); } if (no < 1 || no > 4) return null;
      return nums(`An agent in ${pick(r, PLACES)} opens with ${gbp(c0)} of cash and ${gbp(f0)} of float. Requests arrive in the order below. A request is refused in full if the agent lacks the cash (for a cash-out) or the float (for a cash-in). How many are refused, and how much cash is left at the end?`, [['Refused', no], ['Cash at end (£)', c]],
        [`Cash-in: cash up, float down. Cash-out: cash down, float up. The sum stays ${gbp(c0 + f0)}.`, `Cash/float after each request: ${log.join(', ')}.`, `${no} refused, ${gbp(c)} of cash left.`], table(['Request', 'Amount (£)'], ev));
    }],
  ] },
  { id: 'safeguarding', name: 'Customer money and the trust account', rungs: [
    [1550, 90, (r) => {
      const T = 100 * int(r, 50, 400), dep = 100 * int(r, 10, 90), wd = 100 * int(r, 5, 80), fee = 5 * int(r, 10, 90), p2p = 100 * int(r, 5, 90), dbl = r() < 0.6 ? 10 * int(r, 5, 60) : 0, own = T + dep - wd - fee, bank = T + dep - wd - dbl, mv = bank - own; if (Math.abs(mv) < 20) return null;
      return nums([`A wallet firm keeps customer money in a trust account, and must hold exactly what it owes customers. The two match at the start of the day. After the events below, what is owed to customers, and how much must be moved out of the trust account (negative if money must go in)?`, [['Opening balance', gbp(T)], ['Customers pay in', gbp(dep)], ['Customers withdraw', gbp(wd)], ['Sent between customers', gbp(p2p)], ['Fees charged to wallets', gbp(fee)], dbl && ['Withdrawals paid twice, not recovered', gbp(dbl)]]], [['Owed to customers (£)', own], ['To move out (£)', mv]],
        [`Owed: $${T} + ${dep} - ${wd} - ${fee} = ${own}$. Transfers between customers change nothing in total.`, `In the bank: $${T} + ${dep} - ${wd}${dbl ? ` - ${dbl}` : ''} = ${bank}$. The fees are still there${dbl ? ', but the second payment has gone' : ''}.`, `$${bank} - ${own} = ${mv}$. ${mv > 0 ? 'This is the firm\'s own money and must be swept out.' : 'The firm must top the account up from its own money.'}`]);
    }],
    [1700, 110, (r) => {
      const B = 10 * int(r, 20, 90), kinds = ['settled', 'settled', 'failed', 'pending', 'unknown'], tx = range(5, (i) => [i + 1, 10 * int(r, 2, 18), pick(r, kinds)]), fee = pick(r, [1, 2, 2.5]); if (new Set(tx.map((t) => t[2])).size < 3) return null; const hold = (t) => t[1] + fee, posted = B - sum(tx.filter((t) => t[2] === 'settled').map(hold)), av = posted - sum(tx.filter((t) => t[2] === 'pending' || t[2] === 'unknown').map(hold)); if (av < 0 || av === posted) return null;
      return nums(`A wallet holds ${gbp(B)}. Each of the transfers below costs ${gbp(fee)} on top. A transfer first reserves its amount and fee. If it settles, that money leaves. If it fails, the reserve is released. If it is pending, or timed out with an unknown result, the reserve stays. Find the ledger balance (settled transfers only) and the available balance.`, [['Ledger (£)', posted], ['Available (£)', av]],
        [`Settled: ${tx.filter((t) => t[2] === 'settled').map((t) => P(hold(t))).join(', ') || 'none'}. Ledger balance ${gbp(posted)}.`, `Still reserved: ${tx.filter((t) => ['pending', 'unknown'].includes(t[2])).map((t) => P(hold(t))).join(', ')}.`, `Available: ${gbp(av)}. Releasing an unknown transfer too early risks paying it twice.`], table(['Transfer', 'Amount (£)', 'State'], tx));
    }],
  ] },
] };

// ---------- 8. FX corridors
const CUR = [['USD', 1.2, 1.4, 4], ['EUR', 1.1, 1.2, 4]], FAR = [['KES', 120, 135, 2], ['NGN', 1400, 1650, 1], ['GHS', 11, 16, 3], ['UGX', 3500, 3800, 0], ['ZMW', 22, 28, 2], ['CDF', 2300, 2900, 0]];
const ch8 = { n: 8, title: 'Foreign exchange corridors', skills: [
  { id: 'cross-rates', name: 'Crossing two quotes', rungs: [
    [1450, 80, (r) => {
      const u = round(1.2 + 0.02 * int(r, 0, 10), 2), [k, lo, hi, d] = pick(r, FAR), x = round(lo + (hi - lo) * r(), Math.max(0, d - 1)), du = pick(r, [0.01, 0.02]), dx = round(Math.max(10 ** -d, x * pick(r, [0.01, 0.02, 0.03])), Math.max(0, d - 1)) || 1, back = r() < 0.5, M = back ? 1000 * int(r, 2, 90) * (lo > 1000 ? 10 : 1) : 50 * int(r, 2, 40), out = back ? M / (x + dx) / (u + du) : M * u * x; if (back && out < 20) return null;
      return num(`A bank quotes GBP/USD ${u.toFixed(2)} / ${(u + du).toFixed(2)} and USD/${k} ${fmt(x)} / ${fmt(x + dx)}. The first currency is the one being priced. The bank buys it at the lower number and sells it at the higher. How much ${back ? `GBP does a customer get for ${fmt(M)} ${k}` : `${k} does a customer get for ${fmt(M)} GBP`}, going through dollars? Round to ${back ? '2 decimal places' : 'the nearest whole number'}.`, round(out, back ? 2 : 0),
        back ? [`The customer buys dollars from the bank at the higher number: $${big(M)} / ${X(x + dx)} = ${X(M / (x + dx), 3)}$ USD.`, `Then buys pounds, again at the higher number: $${X(M / (x + dx), 3)} / ${X(u + du)} = ${X(out, 2)}$ GBP.`, 'The customer is on the worse side of the spread both times.'] : [`The customer sells pounds to the bank at the lower number: $${M} \\times ${u} = ${X(M * u)}$ USD.`, `Then sells the dollars at the lower number: $${X(M * u)} \\times ${X(x)} = ${big(round(out, 0))}$ ${k}.`, 'The customer is on the worse side of the spread both times.'], { near: Math.max(0.011, Math.abs(out) * 0.0005) });
    }],
    [1800, 120, (r) => {
      const u = round(1.2 + 0.01 * int(r, 0, 20), 2), [k, lo, hi, d] = pick(r, FAR), x = round(lo + (hi - lo) * r(), Math.max(0, d - 1)), fee = pick(r, [0.5, 1, 1.5, 2, 2.5, 3]), M = 50 * int(r, 2, 20), bps = int(r, 60, 400), rate = round(u * x * (1 - bps / 10000), Math.min(d, 2)), got = (M - fee) * rate, fair = M * u * x, cost = (10000 * (fair - got)) / fair; if (fee >= M / 20) return null;
      return nums(`The mid-market rates are GBP/USD ${u} and USD/${k} ${fmt(x)}. A provider takes a ${gbp(fee)} fee out of ${gbp(M)} and converts the rest at ${fmt(rate)} ${k} per pound. Find how much below the mid-market cross rate its rate is, and the total cost to the customer including the fee. Give both in basis points, to the nearest whole number.`, [['Rate margin (bps)', round((10000 * (u * x - rate)) / (u * x), 0), 1.5], ['Total cost (bps)', round(cost, 0), 2]],
        [`Mid-market cross rate: $${u} \\times ${X(x)} = ${X(u * x)}$ ${k} per pound.`, `Rate margin: $1 - ${X(rate)} / ${X(u * x)} = ${X(1 - rate / (u * x), 5)}$.`, `The customer gets $${X(M - fee)} \\times ${X(rate)} = ${X(got, 1)}$ against a fair $${X(fair, 1)}$.`, `Total cost: $1 - ${X(got, 1)} / ${X(fair, 1)} = ${X(cost / 10000, 5)}$, about ${P(cost, 0)} basis points.`]);
    }],
  ] },
  { id: 'fee-against-spread', name: 'Fee against spread', rungs: [
    [1450, 75, (r) => {
      const M = 50 * int(r, 1, 30), f = pick(r, [0, 0.99, 1.5, 2, 2.99, 3.5, 4, 5]), s = pick(r, [50, 75, 100, 150, 200, 250, 300]), f2 = pick(r, [0, 0.5, 1, 2, 3, 6, 8]), s2 = pick(r, [20, 30, 40, 60, 80, 120]), k = (F, S) => M - (M - F) * (1 - S / 10000); if (f === f2 || Math.abs(k(f, s) - k(f2, s2)) < 0.2) return null;
      return nums(`A sender has ${gbp(M)} to send. Provider A takes a ${f ? `${gbp(f)} fee` : 'zero fee'} and converts the rest at a rate ${P(s / 100)}% below mid-market. Provider B takes ${f2 ? gbp(f2) : 'no fee'} and converts at ${P(s2 / 100)}% below. What does each really cost the sender, in pounds at the mid-market rate? Give 2 decimal places.`, [['A costs (£)', round(k(f, s), 2), 0.015], ['B costs (£)', round(k(f2, s2), 2), 0.015]],
        [`The rate margin applies only to what is converted.`, `A: $${f} + ${s / 10000} \\times ${X(M - f)} = ${X(k(f, s), 2)}$.`, `B: $${f2} + ${s2 / 10000} \\times ${X(M - f2)} = ${X(k(f2, s2), 2)}$.`, `${k(f, s) < k(f2, s2) ? 'A' : 'B'} is cheaper for this amount.`]);
    }],
    [1750, 110, (r) => {
      const fa = pick(r, [0, 0.5, 0.99, 1, 1.5]), sa = 5 * int(r, 16, 70), fb = pick(r, [2, 2.5, 3, 3.99, 4, 5, 6, 8, 10]), sb = 5 * int(r, 2, 14), M = (fb * (1 - sb / 10000) - fa * (1 - sa / 10000)) / ((sa - sb) / 10000); if (sa - sb < 30 || M < 40 || M > 3000) return null;
      return num(`Provider A takes ${fa ? `a ${gbp(fa)} fee` : 'no fee'} and converts what is left at ${P(sa / 100)}% below the mid-market rate. Provider B takes a ${gbp(fb)} fee and converts what is left at ${P(sb / 100)}% below. For what amount, in pounds, does the recipient get the same from both? Give 2 decimal places.`, round(M, 2),
        [`Set the amounts equal: $(M - ${fa}) \\times ${X(1 - sa / 10000)} = (M - ${fb}) \\times ${X(1 - sb / 10000)}$.`, `$${X((sa - sb) / 10000)}M = ${X(fb * (1 - sb / 10000), 5)} - ${X(fa * (1 - sa / 10000), 5)} = ${X(fb * (1 - sb / 10000) - fa * (1 - sa / 10000), 5)}$.`, `$M = ${X(M, 2)}$. Below this A is better, above it B.`], { near: Math.max(0.05, M * 0.002) });
    }],
  ] },
  { id: 'corridor-inventory', name: 'Pre-funding and currency held', rungs: [
    [1550, 80, (r) => {
      const D = 5 * int(r, 4, 60), sd = 2 * int(r, 1, 20), h = pick(r, [4, 9, 16, 25, 1, 2.25]), z = pick(r, [1.5, 2, 2.5, 3]), i = pick(r, [6, 8, 10, 12, 15, 20]), B = D * h + z * sd * Math.sqrt(h), k = pick(r, PLACES);
      return nums(`Payouts in ${k} average ${gbp(D)}k a day, with a daily SD of ${gbp(sd)}k, and days are independent. New money takes ${P(h)} day${h === 1 ? '' : 's'} to arrive. Hold enough for average demand in that time plus ${z} standard deviations. Find the balance needed in £ thousand, and its yearly cost in £ thousand if the money costs ${i}% a year.`, [['Balance (£k)', B, 0.06], ['Yearly cost (£k)', (B * i) / 100, 0.02]],
        [`Average demand: $${D} \\times ${h} = ${X(D * h)}$.`, `Variances add over days, so the SD grows with the square root: $${sd} \\times \\sqrt{${h}} = ${X(sd * Math.sqrt(h))}$.`, `Balance: $${X(D * h)} + ${z} \\times ${X(sd * Math.sqrt(h))} = ${X(B)}$.`, `Cost: $${i / 100} \\times ${X(B)} = ${X((B * i) / 100)}$ a year.`]);
    }],
    [1850, 130, (r) => {
      const a = 10 * int(r, 2, 20), b = 10 * int(r, 2, 20), ra = int(r, 120, 180), rb = ra + pick(r, [-1, 1]) * int(r, 2, 25), s = 10 * int(r, 1, (a + b) / 10 - 1), rs = Math.min(ra, rb) - int(r, 1, 12), rm = Math.min(ra, rb) - int(r, -10, 25), units = a * ra + b * rb, paid = s * rs, left = units - paid, avg = units / (a + b), real = s - paid / avg, un = left / rm - left / avg; if (left < 0.15 * units || !clean(avg, 2) || Math.abs(un) < 0.15) return null;
      return nums([`A payout firm buys shillings twice, then uses some to pay out customers' transfers. Cost the shillings at the average rate paid. Find the profit on the payouts, and the gain or loss (negative) on the shillings left at today's market rate. Answer in £ thousand to 2 decimal places.`, [['First purchase', `${gbp(a)}k at ${ra} per £`], ['Second purchase', `${gbp(b)}k at ${rb} per £`], ['Taken from customers', `${gbp(s)}k, paid out at ${rs} per £`], ['Market rate today', `${rm} per £`]]], [['Profit on payouts', round(real, 2), 0.03], ['Gain on the rest', round(un, 2), 0.03]],
        [`Shillings bought: $${a} \\times ${ra} + ${b} \\times ${rb} = ${units}$ thousand for ${gbp(a + b)}k, an average of $${X(avg)}$ per pound.`, `Paid out: $${s} \\times ${rs} = ${paid}$ thousand, which cost $${paid} / ${X(avg)} = ${X(paid / avg, 2)}$. Profit $${X(real, 2)}$.`, `Left: $${left}$ thousand. Cost $${X(left / avg, 2)}$, worth now $${left} / ${rm} = ${X(left / rm, 2)}$.`, `${un < 0 ? 'Loss' : 'Gain'}: $${X(Math.abs(un), 2)}$ thousand. More shillings per pound means each shilling held is worth less.`]);
    }],
  ] },
] };

// ---------- 9. USDT and BTC settlement
const ch9 = { n: 9, title: 'USDT and Bitcoin settlement', skills: [
  { id: 'settlement-stack', name: 'Costs along a stablecoin route', rungs: [
    [1500, 90, (r) => {
      const V = 100 * int(r, 2, 50), rev = 10 * int(r, 12, 30), card = 10 * int(r, 0, 9), on = 5 * int(r, 2, 12), off = 5 * int(r, 2, 16), gas = pick(r, [0.5, 1, 1.2, 1.5, 2, 3]), n = pick(r, [1, 2, 5, 10, 20]), bps = rev - card - on - off, net = (V * bps) / 10000 - gas / n; if (Math.abs(bps) < 10 || Math.abs(net) < 0.1) return null;
      return nums(`A firm earns ${rev} basis points on a ${gbp(V)} transfer. Collecting the money costs ${card} bps, buying USDT ${on} bps and selling it for local currency ${off} bps. Each blockchain transaction costs ${gbp(gas)} and carries ${n === 1 ? 'one transfer' : `${n} transfers of this size`}. Find the net profit in pounds on one transfer, to 2 decimal places, and in basis points, to 1 decimal place.`, [['Profit (£)', round(net, 2), 0.011], ['Profit (bps)', round((10000 * net) / V, 1), 0.3]],
        [`Percentage part: $${rev} - ${card} - ${on} - ${off} = ${bps}$ bps, or $${X((V * bps) / 10000)}$ pounds.`, `Network fee per transfer: $${gas} / ${n} = ${X(gas / n)}$.`, `Profit: $${X((V * bps) / 10000)} - ${X(gas / n)} = ${X(net, 3)}$ pounds.`, `$${X(net, 3)} / ${V} \\times 10{,}000 = ${X((10000 * net) / V, 1)}$ bps.`]);
    }],
    [1800, 120, (r) => {
      const V = 100 * int(r, 2, 30), u = round(1.2 + 0.01 * int(r, 0, 20), 2), a = 5 * int(r, 2, 14), gas = pick(r, [1, 2, 3, 5]), ng = 10 * int(r, 140, 165), b = 5 * int(r, 2, 20), dir = Math.round((u * ng * (1 - int(r, 100, 400) / 10000)) / 5) * 5, usdt = V * u * (1 - a / 10000) - gas, got = usdt * ng * (1 - b / 10000), eff = got / V, gain = (10000 * (eff - dir)) / dir;
      return nums([`${gbp(V)} can go to Lagos through USDT or through a bank. Find the naira per pound that the USDT route delivers, to the nearest whole number, and its advantage over the bank in basis points (negative if worse).`, [['Pounds to USDT', `${u} less ${P(a / 100)}%`], ['Network fee', `${gas} USDT`], ['USDT to naira', `${fmt(ng)} less ${P(b / 100)}%`], ['Bank, all in', `${fmt(dir)} naira per £`]]], [['Naira per pound', round(eff, 0), 1.1], ['Advantage (bps)', round(gain, 0), 7]],
        [`USDT bought: $${V} \\times ${u} \\times ${X(1 - a / 10000)} = ${X(usdt + gas, 2)}$. After the network fee: $${X(usdt, 2)}$.`, `Sold: $${X(usdt, 2)} \\times ${ng} \\times ${X(1 - b / 10000)} = ${big(round(got, 0))}$ naira.`, `Per pound: $${big(round(got, 0))} / ${V} = ${X(eff, 1)}$.`, `Against the bank: $${X(eff, 1)} / ${dir} - 1 = ${X(gain / 10000, 4)}$, about ${P(gain, 0)} bps.`]);
    }],
  ] },
  { id: 'rolling-reserves', name: 'Rolling reserves and money in transit', rungs: [
    [1500, 90, (r) => {
      const n = 6, pc = pick(r, [5, 8, 10, 15, 20]), h = pick(r, [2, 3]), v = range(n, () => 10 * int(r, 4, 60)), end = sum(v.slice(n - h)), out = v[n - h - 1];
      return nums(`A card processor keeps back ${pc}% of each month's sales and pays it out exactly ${h} months later: the part kept in month 1 is paid at the end of month ${h + 1}. Sales are below, in £ thousand. After the payment at the end of month ${n}, how much is still kept back? And how much of the reserve was paid out in month ${n}? Answer in £ thousand.`, [['Kept back', (pc * end) / 100], ['Paid in the last month', (pc * out) / 100]],
        [`At the end of month ${n} the parts kept in months ${range(h, (i) => n - h + 1 + i).join(', ')} are still held.`, `$${pc / 100} \\times (${v.slice(n - h).join(' + ')}) = ${X((pc * end) / 100)}$.`, `Month ${n} pays out what was kept in month ${n - h}: $${pc / 100} \\times ${out} = ${X((pc * out) / 100)}$.`], table(['Month', 'Sales (£k)'], v.map((x, i) => [i + 1, x])));
    }],
    [1750, 110, (r) => {
      const v = int(r, 2, 40), pc = pick(r, [5, 8, 10, 15]), d = pick(r, [60, 90, 120, 180]), s = int(r, 1, 5), i = pick(r, [8, 10, 12, 15, 18, 20]), res = (v * pc * d) / 100, tr = v * s * (1 - pc / 100), W = res + tr, cost = (W * i) / 100, bps = (10000 * cost) / (v * 365);
      return nums([`A card processor holds back part of each day's sales as a reserve and pays the rest a little later. The firm pays its own customers out at once, so it must finance both. Once this is steady, how much is tied up, in £ thousand, and what does it cost in basis points of sales? Use 365 days. Give 1 decimal place.`, [['Card sales', `${gbp(v)}k a day`], ['Reserve', `${pc}% for ${d} days`], ['The rest arrives after', `${s} day${s > 1 ? 's' : ''}`], ['Cost of money', `${i}% a year`]]], [['Tied up (£k)', round(W, 1), 0.11], ['Cost (bps)', round(bps, 1), 0.2]],
        [`Reserve: ${d} days of $${pc / 100} \\times ${v}$ is $${X(res)}$.`, `On its way: ${s} day${s > 1 ? 's' : ''} of $${X(1 - pc / 100)} \\times ${v}$ is $${X(tr)}$. Together $${X(W)}$.`, `Yearly cost: $${i / 100} \\times ${X(W)} = ${X(cost, 3)}$. Yearly sales: $365 \\times ${v} = ${365 * v}$.`, `$${X(cost, 3)} / ${365 * v} \\times 10{,}000 = ${X(bps, 1)}$ bps. Volume cancels, so growth does not lower it.`]);
    }],
  ] },
  { id: 'losses-against-margin', name: 'Losses against a thin margin', rungs: [
    [1450, 60, (r) => {
      const V = 50 * int(r, 2, 40), m = 5 * int(r, 4, 50), fee = 5 * int(r, 0, 6), gain = (V * m) / 10000, loss = V + fee, n = Math.ceil(loss / gain - 1e-9); if (Math.abs(loss / gain - Math.round(loss / gain)) < 0.03 && !clean(loss / gain, 0)) return null; const what = pick(r, ['gift cards', 'airtime', 'stablecoins', 'remittances', 'game credits']);
      return num(`A firm sells ${what} by card at a net margin of ${m} basis points. Every sale is ${gbp(V)}. When a card holder reverses a payment, the firm loses the whole ${gbp(V)}${fee ? ` and pays a ${gbp(fee)} penalty` : ''}. How many good sales does it take to pay for one reversal?`, n,
        [`Margin on one sale: $${V} \\times ${m / 10000} = ${X(gain)}$ pounds.`, `Loss on a reversal: ${gbp(loss)}.`, `$${loss} / ${X(gain)} = ${X(loss / gain, 2)}$${clean(loss / gain, 0) ? '' : `, so ${fmt(n)}`}. A thin margin makes each loss very expensive.`]);
    }],
    [1700, 100, (r) => {
      const m = 10 * int(r, 6, 40), V = 50 * int(r, 2, 40), fee = 5 * int(r, 0, 5), g = (V * m) / 10000, q = g / (g + V + fee), rate = pick(r, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8]), at = (1 - rate / 100) * g - (rate / 100) * (V + fee);
      return nums([`A firm sells USDT by card. A share $q$ of sales turns out to be fraud. Each of those earns nothing and loses the whole sale${fee ? ' and a penalty' : ''}. Find the $q$ at which the firm makes no profit, in percent. Then find the average profit per sale in pounds when $q$ is ${rate}%. Give 2 decimal places.`, [['Size of each sale', gbp(V)], ['Margin on a good sale', gbp(g)], fee && ['Penalty for each fraud', gbp(fee)]]], [['Break-even q (%)', round(100 * q, 2), 0.011], ['Profit per sale (£)', round(at, 2), 0.011]],
        [`Average per sale: $(1-q) \\times ${X(g)} - q \\times ${V + fee}$.`, `Zero when $q = ${X(g)} / (${X(g)} + ${V + fee}) = ${X(q, 5)}$, or ${P(100 * q, 2)}%.`, `At ${rate}%: $${X(1 - rate / 100)} \\times ${X(g)} - ${rate / 100} \\times ${V + fee} = ${X(at, 2)}$.`]);
    }],
  ] },
  { id: 'bitcoin-exposure', name: 'Holding Bitcoin between two legs', rungs: [
    [1600, 90, (r) => {
      const V = 1000 * int(r, 2, 60), m = 10 * int(r, 5, 30), vol = pick(r, [40, 48, 50, 60, 64, 72, 80]), h = pick(r, [1, 2, 4, 6, 12, 24]), sd = vol * Math.sqrt(h / 8760), out = pick(r, [1, 1.5, 2, 3]), net = V * (m / 10000 - (out * sd) / 100); if (Math.abs(net) < 5) return null;
      return nums([`A firm pays a transfer out at once and holds the same value in Bitcoin until it can sell. Volatility scales with the square root of time, with 8,760 hours in a year. Find the SD of the price move over the holding time, in percent to 2 decimal places, and the firm's profit in pounds if the price falls by ${out} SD.`, [['Transfer', gbp(V)], ['Margin', `${m} basis points`], ['Bitcoin held for', `${h} hour${h > 1 ? 's' : ''}`], ['Yearly volatility', `${vol}%`]]], [['SD of the move (%)', round(sd, 2), 0.011], ['Profit (£)', round(net, 2), Math.max(1, (V * out) / 9000)]],
        [`$${vol} \\times \\sqrt{${h}/8760} = ${X(sd, 3)}$%.`, `Margin: $${V} \\times ${m / 10000} = ${X((V * m) / 10000)}$ pounds.`, `Loss on the coins: $${V} \\times ${out} \\times ${X(sd / 100, 5)} = ${X((V * out * sd) / 100, 2)}$.`, `Profit: $${X(net, 2)}$. ${net < 0 ? 'One bad move wipes out the margin.' : 'The margin survives this move.'}`]);
    }],
  ] },
] };

// ---------- 10. Reconciliation
const clock = (m) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const ch10 = { n: 10, title: 'Reconciliation', skills: [
  { id: 'bank-bridge', name: 'From the ledger to the bank', rungs: [
    [1500, 80, (r) => {
      const L = 10 * int(r, 200, 3000), out = 10 * int(r, 5, 90), inn = 10 * int(r, 5, 90), fee = int(r, 5, 60), k = pick(r, [0, 0, 1, 1, 1]) * pick(r, [-1, 1]) * int(r, 3, 95) * pick(r, [1, 1, 10]), B = L + out - inn - fee + k; if (r() < 0.4 && !k) return null;
      return nums([`A firm compares its own ledger with the bank statement. What should the statement show, given the known differences, and how much is unexplained (statement minus expected)?`, [['Bank balance in the ledger', gbp(L)], ['Payouts in the ledger, not yet paid by the bank', gbp(out)], ['Deposits in the ledger, not yet at the bank', gbp(inn)], ['Bank charge missing from the ledger', gbp(fee)], ['Bank statement', gbp(B)]]], [['Expected (£)', L + out - inn - fee], ['Unexplained (£)', k]],
        [`Payouts still to leave make the bank higher than the ledger. Deposits still to arrive make it lower.`, `$${L} + ${out} - ${inn} - ${fee} = ${L + out - inn - fee}$.`, `$${B} - ${L + out - inn - fee} = ${k}$. ${k ? 'This part needs an investigation, not a plug.' : 'Everything is explained.'}`]);
    }],
    [1650, 120, (r) => {
      const n = 6, a = range(n, () => 5 * int(r, 10, 180)), late = int(r, 0, 1), kinds = shuffle(r, ['ok', 'ok', 'late', late ? 'late' : 'missing', 'diff', pick(r, ['missing', 'extra', 'twice'])]), t = range(n, (i) => (kinds[i] === 'late' ? int(r, 22 * 60 + 1, 23 * 60 + 58) : int(r, 6 * 60, 21 * 60 + 50))), shift = pick(r, [-1, 1]) * 5 * int(r, 1, 9), bank = a.map((x, i) => ({ ok: x, late: 0, missing: 0, diff: x + shift, extra: x, twice: 2 * x })[kinds[i]]), led = a.map((x, i) => (kinds[i] === 'extra' ? 0 : x)); if (!distinct(t) || a.some((x) => x + shift <= 0)) return null;
      const order = range(n, (i) => i).sort((p, q) => t[p] - t[q]), timing = sum(range(n, (i) => (kinds[i] === 'late' ? a[i] : 0))), brk = sum(bank) - sum(led) + timing, count = kinds.filter((k) => !['ok', 'late'].includes(k)).length;
      return nums(`Deposits for one day are shown from the ledger and from the bank, matched by time. The bank books anything after 22:00 on the next day. Those gaps are only timing. Every other mismatch is a break. Find the total of the timing gaps, the number of breaks, and the breaks' net effect (bank minus ledger), in pounds.`, [['Timing (£)', timing], ['Breaks', count], ['Net effect (£)', brk]],
        [`Timing: ${order.filter((i) => kinds[i] === 'late').map((i) => `${clock(t[i])} for ${gbp(a[i])}`).join(', ')}.`, `Breaks: ${order.filter((i) => !['ok', 'late'].includes(kinds[i])).map((i) => `${clock(t[i])}, bank ${fmt(bank[i])} against ledger ${fmt(led[i])}`).join('; ')}.`, `Net effect: $${order.filter((i) => !['ok', 'late'].includes(kinds[i])).map((i) => par(bank[i] - led[i])).join(' + ')} = ${brk}$. A net total can hide breaks that cancel, so count them too.`], table(['Time', 'Ledger (£)', 'Bank (£)'], order.map((i) => [clock(t[i]), led[i] ? fmt(led[i]) : 'none', bank[i] ? fmt(bank[i]) : 'none'])));
    }],
  ] },
  { id: 'correcting-entries', name: 'Putting a ledger right', rungs: [
    [1600, 90, (r) => {
      const B = 10 * int(r, 60, 400), w = int(r, 12, 89), good = Number(String(w).split('').reverse().join('')) * 10, badv = w * 10, dbl = 10 * int(r, 2, 40), side = 5 * int(r, 1, 30), use = shuffle(r, ['swap', 'dbl', 'side']).slice(0, pick(r, [2, 3])); if (good === badv || good < 100) return null; const fix = { swap: good - badv, dbl, side: -2 * side }, end = B + sum(use.map((u) => fix[u])); if (end < 0) return null;
      const txt = { swap: `a deposit of ${gbp(good)} was posted as ${gbp(badv)}`, dbl: `one withdrawal of ${gbp(dbl)} was posted twice`, side: `a ${gbp(side)} fee was added to the wallet instead of taken` };
      const why = { swap: `The deposit was posted ${good > badv ? 'too small, so add' : 'too large, so take off'} ${fmt(Math.abs(good - badv))}.`, dbl: `Put back one withdrawal: add ${fmt(dbl)}.`, side: `The fee went the wrong way. Undo it and post it properly: take off $2 \\times ${side} = ${2 * side}$.` };
      return num(`A customer's wallet shows ${gbp(B)}. A check finds that ${use.map((u) => txt[u]).join(', and ')}. Old entries are never edited, so new ones are added. What should the wallet show after the corrections, in pounds?`, end, [...use.map((u) => why[u]), `$${B} ${use.map((u) => `${fix[u] < 0 ? '-' : '+'} ${Math.abs(fix[u])}`).join(' ')} = ${end}$.`]);
    }],
  ] },
  { id: 'prefund-clock', name: 'When the balance runs out', rungs: [
    [1450, 80, (r) => {
      const q = pick(r, [2, 3, 4, 5, 6, 8, 10, 12, 15]), lead = pick(r, [2, 3, 4, 6, 8]), floor = q * int(r, 0, 3), H = int(r, 6, 20), start = 60 * int(r, 0, 8), half = pick(r, [0, 0.5]), B = floor + q * (H + half), at = start + 60 * (H + half - lead); if (H <= lead || at >= 1440 || !clean(B, 1)) return null;
      return { kind: 'text', ask: `At ${clock(start)} a payout balance in ${pick(r, PLACES)} is ${gbp(B)}k. Payouts use ${gbp(q)}k an hour, all day. ${floor ? `It must never fall below ${gbp(floor)}k.` : 'It must never run out.'} A top-up takes ${lead} hours to arrive. What is the latest time the top-up can be ordered, on the same day?`, answer: clock(at), hint: 'like 14:30', steps: [`Money above the limit: $${X(B)} - ${floor} = ${X(B - floor)}$ thousand, which lasts $${X(B - floor)} / ${q} = ${X(H + half)}$ hours.`, `It must arrive by then, so order $${X(H + half)} - ${lead} = ${X(H + half - lead)}$ hours after ${clock(start)}.`, `That is ${clock(at)}.`] };
    }],
    [1750, 120, (r) => {
      const a = pick(r, [2, 3, 4, 5, 6]), b = a * pick(r, [2, 3, 4]), c = pick(r, [1, 2, 3, 4, 5]), t1 = int(r, 10, 13), t2 = t1 + int(r, 4, 7), s = int(r, 6, 9), lead = int(r, 1, 6), into = 0.5 * int(r, 1, 10), end = r() < 0.5 ? t1 + into : t2 + into; if (end >= 24 || (end > t2) !== (end - into === t2)) return null; const use = (x) => a * Math.min(x, t1 - s) + b * Math.max(0, Math.min(x, t2 - s) - (t1 - s)) + c * Math.max(0, x - (t2 - s)), B = use(end - s), at = 60 * (end - lead); if (at < 60 * s || !clean(B, 1)) return null;
      return { kind: 'text', ask: `At ${clock(60 * s)} a payout wallet holds ${gbp(B)}k. Payouts run at ${gbp(a)}k an hour until ${clock(60 * t1)}, ${gbp(b)}k an hour from then until ${clock(60 * t2)}, and ${gbp(c)}k an hour after that until midnight. A top-up takes ${lead} hour${lead > 1 ? 's' : ''} to arrive. What is the latest time to order it so that no payout fails?`, answer: clock(at), hint: 'like 14:30', steps: [`Until ${clock(60 * t1)}: $${t1 - s} \\times ${a} = ${a * (t1 - s)}$ thousand, leaving $${X(B - a * (t1 - s))}$.`, end > t2 ? `Until ${clock(60 * t2)}: $${t2 - t1} \\times ${b} = ${b * (t2 - t1)}$, leaving $${X(B - a * (t1 - s) - b * (t2 - t1))}$. At ${c} an hour that lasts ${P(end - t2)} hours.` : `At ${b} an hour that lasts $${X(B - a * (t1 - s))} / ${b} = ${X(end - t1)}$ hours.`, `The wallet is empty at ${clock(60 * end)}.`, `Order ${lead} hour${lead > 1 ? 's' : ''} earlier, at ${clock(at)}. The average rate over the day would give the wrong time.`] };
    }],
  ] },
] };

// ---------- 11. UK personal finance. Every rate used is stated in the question.
const PA = 12570, B1 = 50270, B2 = 125140;
const taxOn = (y) => { const pa = Math.max(0, PA - Math.max(0, y - 100000) / 2), t = Math.max(0, y - pa); return 0.2 * Math.min(t, 37700) + 0.4 * Math.max(0, Math.min(t, B2) - 37700) + 0.45 * Math.max(0, t - B2); };
const niOn = (y) => 0.08 * Math.max(0, Math.min(y, B1) - PA) + 0.02 * Math.max(0, y - B1);
const RATES = table(['Rule', 'Amount'], [['Tax-free allowance', '£12,570'], ['Next £37,700', '20%'], ['Taxable, £37,700 to £125,140', '40%'], ['Taxable above £125,140', '45%'], ['Income over £100,000', 'allowance falls £1 per £2'], ['NI, pay £12,570 to £50,270', '8%'], ['NI, pay above £50,270', '2%']]);
const ch11 = { n: 11, title: 'UK personal finance and tax', skills: [
  { id: 'income-tax-and-ni', name: 'Income tax and National Insurance', rungs: [
    [1500, 100, (r) => {
      const y = 50 * int(r, 400, 1990), t = taxOn(y), n = niOn(y), tx = y - PA;
      return nums(`Someone's only income is a salary of ${gbp(y)} a year. Use the rates below for the whole year. Find the income tax and the employee's National Insurance (NI), in pounds.`, [['Income tax (£)', t, 1], ['National Insurance (£)', n, 1]],
        [`Taxable: $${big(y)} - 12{,}570 = ${big(tx)}$.`, tx > 37700 ? `Tax: $0.2 \\times 37{,}700 + 0.4 \\times ${big(tx - 37700)} = ${big(round(t, 2))}$.` : `Tax: $0.2 \\times ${big(tx)} = ${big(round(t, 2))}$.`, y > B1 ? `NI: $0.08 \\times 37{,}700 + 0.02 \\times ${big(y - B1)} = ${big(round(n, 2))}$.` : `NI: $0.08 \\times ${big(y - PA)} = ${big(round(n, 2))}$.`, 'Only the pay inside a band is charged at that band\'s rate.'], RATES);
    }],
    [1850, 150, (r) => {
      const a = 500 * int(r, 70, 250), d = 500 * int(r, 4, 60), b = a + d, k = d - (taxOn(b) - taxOn(a)) - (niOn(b) - niOn(a)); if (![B1, 100000, B2].some((x) => a < x - 400 && b > x + 400)) return null; const pa = (y) => Math.max(0, PA - Math.max(0, y - 100000) / 2);
      return nums(`A salary goes up from ${gbp(a)} to ${gbp(b)}. Use the rates below for the whole year. How much of the ${gbp(d)} is kept after income tax and National Insurance (NI), in pounds? And what is the average rate lost on the rise, in percent to 1 decimal place?`, [['Kept (£)', k, 1], ['Rate lost (%)', round((100 * (d - k)) / d, 1), 0.11]],
        [`Tax before: taxable $${big(a - pa(a))}$, tax $${big(round(taxOn(a), 2))}$. After: allowance $${big(pa(b))}$, taxable $${big(b - pa(b))}$, tax $${big(round(taxOn(b), 2))}$.`, `NI rises by $${big(round(niOn(b) - niOn(a), 2))}$.`, `Lost: $${big(round(taxOn(b) - taxOn(a), 2))} + ${big(round(niOn(b) - niOn(a), 2))} = ${big(round(d - k, 2))}$. Kept: ${gbp(k)}.`, `Rate lost: ${P((100 * (d - k)) / d, 1)}%.${b > 100000 && a < B2 ? ' Between £100,000 and £125,140 each extra £1 also uncovers 50p of allowance, so 62p goes.' : ''}`], RATES);
    }],
  ] },
  { id: 'pension-contributions', name: 'Salary sacrifice and allowances', rungs: [
    [1700, 130, (r) => {
      const y = 500 * int(r, 90, 260), x = 500 * int(r, 4, 50), cost = x - (taxOn(y) - taxOn(y - x)) - (niOn(y) - niOn(y - x)); if (y - x < 30000 || y < 55000) return null; const crosses = [B1, 100000, B2].filter((v) => y > v && y - x < v).length; if (crosses > 1 || (!crosses && r() < 0.8)) return null;
      return nums(`Someone on ${gbp(y)} gives up ${gbp(x)} of salary, which goes into a pension instead. Tax and National Insurance (NI) then apply only to the lower salary. Use these yearly rates. By how much does take-home pay fall, in pounds? And how many pounds enter the pension per £1 of take-home lost, to 2 decimal places?`, [['Take-home falls by (£)', cost, 1], ['Pension per £1', round(x / cost, 2), 0.012]],
        [`New salary: ${gbp(y - x)}.`, `Tax falls from $${big(round(taxOn(y), 2))}$ to $${big(round(taxOn(y - x), 2))}$, a saving of $${big(round(taxOn(y) - taxOn(y - x), 2))}$.`, `NI falls by $${big(round(niOn(y) - niOn(y - x), 2))}$.`, `Take-home falls by $${big(x)} - ${big(round(x - cost, 2))} = ${big(round(cost, 2))}$.`, `$${big(x)} / ${big(round(cost, 2))} = ${X(x / cost, 2)}$. The pension will be taxed later, when it is taken out.`], RATES);
    }],
    [1900, 160, (r) => {
      const Y = 1000 * int(r, 240, 375), aa = Math.max(10000, 60000 - Math.max(0, Y - 260000) / 2), u = range(3, () => 1000 * int(r, 0, 30)), C = 1000 * int(r, 15, 120), over = Math.max(0, C - aa); if (!over) return null; let need = over; const left = u.map((x) => { const t = Math.min(x, need); need -= t; return x - t; }); if (over === 0 || (need === 0 && r() < 0.4) || need > 40000) return null;
      return nums([`A pension allowance falls by £1 for every £2 of income above a limit, down to a minimum. This year's allowance is used first, then any left over from the last three years, oldest first. How much is paid in beyond all of these, and how much of last year's unused allowance is left, in pounds?`, [['Full allowance', '£60,000'], ['Falls above', '£260,000'], ['Minimum', '£10,000'], ['Income', gbp(Y)], ['Paid in this year', gbp(C)], ['Unused 3 years ago', gbp(u[0])], ['Unused 2 years ago', gbp(u[1])], ['Unused last year', gbp(u[2])]]], [['Over the limit (£)', need], ["Last year's left (£)", left[2]]],
        [Y > 260000 ? `This year: $60{,}000 - (${big(Y)} - 260{,}000)/2$ gives ${gbp(aa)}${aa === 10000 ? ', the lowest allowed' : ''}.` : 'Income is below £260,000, so this year\'s allowance is the full £60,000.', `Paid beyond it: $${big(C)} - ${big(aa)} = ${big(over)}$.`, `Use the old allowances in order: ${u.map((x, i) => gbp(x - left[i])).join(', ')}.`, `Over the limit: ${gbp(need)}. Left from last year: ${gbp(left[2])}.`]);
    }],
  ] },
  { id: 'savings-and-gilts', name: 'Returns after tax', rungs: [
    [1600, 90, (r) => {
      const c = pick(r, [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2]), p = round(94 + 0.05 * int(r, 0, 90), 2), t = pick(r, [20, 40, 45]), net = (100 + c * (1 - t / 100) - p) / p, eq = net / (1 - t / 100); if (net < 0.01) return null;
      return nums(`A gilt costs ${gbp(p)} and pays one coupon of ${gbp(c)} together with ${gbp(100)} in exactly one year. The coupon is taxed at ${t}% and the rise in price is free of tax. Interest on savings is taxed in full at ${t}%. Find the gilt's return after tax, and the savings rate before tax that would match it, in percent to 2 decimal places.`, [['Gilt after tax (%)', round(100 * net, 2), 0.02], ['Matching savings rate (%)', round(100 * eq, 2), 0.03]],
        [`Coupon after tax: $${c} \\times ${1 - t / 100} = ${X(c * (1 - t / 100))}$.`, `Return: $(100 + ${X(c * (1 - t / 100))} - ${p}) / ${p} = ${X(net, 5)}$, or ${P(100 * net, 2)}%.`, `Savings keep only ${100 - t}% of the interest, so they must pay $${X(100 * net, 3)} / ${1 - t / 100} = ${X(100 * eq, 2)}$%.`]);
    }],
    [1750, 110, (r) => {
      const tin = pick(r, [20, 28, 40, 42, 45, 47, 62]), free = 25, tout = pick(r, [20, 40, 45]), g = pick(r, [1.2, 1.5, 1.8, 2, 2.5, 3, 4]), N = 100 * int(r, 5, 120), isa = N * g, pen = (N / (1 - tin / 100)) * g * (1 - ((1 - free / 100) * tout) / 100); if (Math.abs(isa - pen) < 20) return null;
      return nums(`${gbp(N)} of take-home pay can go into an ISA, or can be given up as salary that would have been taxed at ${tin}% in all and paid into a pension before tax. Either way the investments grow to ${g} times their size. The ISA is tax free. From the pension, ${free}% is tax free and the rest is taxed at ${tout}%. Find what each gives in the end, in pounds.`, [['ISA (£)', isa, 1], ['Pension (£)', round(pen, 2), Math.max(1.5, pen * 0.0005)]],
        [`ISA: $${big(N)} \\times ${g} = ${big(isa)}$.`, `Into the pension: $${big(N)} / ${X(1 - tin / 100)} = ${big(round(N / (1 - tin / 100), 2))}$.`, `Tax on the way out: $0.75 \\times ${tout}$% $= ${X(0.75 * tout)}$% of the pot.`, `$${big(round(N / (1 - tin / 100), 2))} \\times ${g} \\times ${X(1 - (0.75 * tout) / 100)} = ${big(round(pen, 2))}$. Growth multiplies both alike, so it does not decide which is better.`]);
    }],
  ] },
  { id: 'share-pooling', name: 'Capital gains with a share pool', rungs: [
    [1600, 110, (r) => {
      const n1 = 50 * int(r, 2, 20), n2 = 50 * int(r, 2, 20), p1 = int(r, 2, 30), p2 = int(r, 2, 40), s = 50 * int(r, 1, (n1 + n2) / 50 - 1), p3 = Math.max(p1, p2) + int(r, 1, 25), avg = (n1 * p1 + n2 * p2) / (n1 + n2), gain = s * (p3 - avg), ex = 1000 * pick(r, [1, 2, 3]), t = pick(r, [10, 18, 20, 24]); if (p1 === p2 || !clean(avg, 2) || gain < ex + 100) return null;
      return nums(`Someone buys ${fmt(n1)} shares at ${gbp(p1)}, later ${fmt(n2)} more of the same at ${gbp(p2)}, and a year after that sells ${fmt(s)} at ${gbp(p3)}. For tax, all the shares form one pool at their average cost. The first ${gbp(ex)} of gains in a year is free and the rest is taxed at ${t}%. Find the gain and the tax, in pounds.`, [['Gain (£)', gain, 0.6], ['Tax (£)', ((gain - ex) * t) / 100, 0.6]],
        [`Pool: $${fmt(n1 + n2).replace(/,/g, '{,}')}$ shares for $${n1} \\times ${p1} + ${n2} \\times ${p2} = ${big(n1 * p1 + n2 * p2)}$, or $${X(avg)}$ each.`, `Gain: $${s} \\times (${p3} - ${X(avg)}) = ${big(gain)}$.`, `Tax: $${t / 100} \\times (${big(gain)} - ${big(ex)}) = ${big(round(((gain - ex) * t) / 100, 2))}$.`]);
    }],
    [1850, 140, (r) => {
      const n1 = 100 * int(r, 2, 20), n2 = 100 * int(r, 2, 20), p1 = int(r, 2, 20), p2 = int(r, 2, 30), p3 = Math.max(p1, p2) + int(r, 1, 20), avg = (n1 * p1 + n2 * p2) / (n1 + n2), ex = 1000 * pick(r, [1, 2, 3, 6]), room = 1000 * pick(r, [5, 10, 15, 20]), byGain = Math.floor(ex / (p3 - avg) + 1e-9), byRoom = Math.floor(room / p3 + 1e-9), n = Math.min(byGain, byRoom, n1 + n2); if (p1 === p2 || !clean(avg, 2) || byGain === byRoom || n === n1 + n2 || (byGain > byRoom && r() < 0.5) || clean(ex / (p3 - avg), 0)) return null;
      return nums([`An owner sells shares and buys the same number back at the same price inside an ISA. The shares are costed at their average. The gain must stay within the tax-free amount and the purchase within the ISA's room. What is the largest whole number of shares to sell, and the gain on them in pounds, to 2 decimal places?`, [['Bought first', `${fmt(n1)} at ${gbp(p1)}`], ['Bought later', `${fmt(n2)} at ${gbp(p2)}`], ['Price now', gbp(p3)], ['Tax-free gain', gbp(ex)], ['Room in the ISA', gbp(room)]]], [['Shares', n], ['Gain (£)', round(n * (p3 - avg), 2), 0.3]],
        [`Average cost: $${big(n1 * p1 + n2 * p2)} / ${n1 + n2} = ${X(avg)}$, so each sale gains $${X(p3 - avg)}$.`, `Tax-free gain allows $${ex} / ${X(p3 - avg)} = ${X(ex / (p3 - avg), 2)}$, so ${byGain}.`, `ISA room allows $${room} / ${p3} = ${X(room / p3, 2)}$, so ${byRoom}.`, `The smaller is ${n}, with a gain of $${n} \\times ${X(p3 - avg)} = ${X(n * (p3 - avg), 2)}$.`]);
    }],
  ] },
] };

/** Prices read £2.50 rather than £2.5, and "an £8m cap" rather than "a £8m cap". */
const tidy = (v) => (typeof v === 'string' ? v.replace(/£([\d,]+\.\d)(?![\dkm])/g, '£$10').replace(/\b([Aa]) (?=£(?:8|1[18](?!\d)))/g, '$1n ') : Array.isArray(v) ? v.map(tidy) : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, tidy(x)])) : v);
const chapters = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11];
for (const c of chapters) for (const s of c.skills) s.rungs = s.rungs.map(([rating, seconds, make]) => [rating, seconds, (r) => tidy(make(r))]);

export default { id: 'finance', name: 'Finance', chapters };
