import { int, pick, fmt, shuffle, sample, round, choices, P, X, big, gbp, sum, clean, range, distinct, num, nums, table, par, flawed, pickq, orderq, flawq, lettered, chainFlaw, moved } from './kit.js';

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
const old = { n: 1, title: 'The double-entry ledger', skills: [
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
      return nums(`On 1 March a company sells ${n} yearly plans at ${gbp(y)}, paid in full. During March it bills ${gbp(b)} for finished work and collects ${gbp(got)} of it, plus ${gbp(old)} owed from January. It pays ${gbp(rent)} rent for March to May. Staff earn ${gbp(w)}, of which ${gbp(owe)} is still unpaid. Find March profit and the change in cash. A loss or a fall is negative.`, [['Profit (£)', rev - cost], ['Change in cash (£)', cash]],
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
      const right = range(5, () => int(r, 1021, 9879)), at = int(r, 0, 4), swaps = (v) => range(3, (i) => { const s = String(v).split(''); [s[i], s[i + 1]] = [s[i + 1], s[i]]; return Number(s.join('')); }), posted = [...right]; posted[at] = pick(r, swaps(right[at])); const gap = right[at] - posted[at]; if (!gap || posted[at] < 1000 || !distinct(posted)) return null;
      const hits = posted.flatMap((v) => swaps(v).filter((u) => u - v === gap)); if (hits.length !== 1) return null; const pre = sum(right);
      return num(`Five debits were posted as ${posted.map(fmt).join(', ')} pounds. The credits, which are correct, total ${fmt(pre)}. The only mistake is that two neighbouring digits of one debit were swapped. What should that debit have been, in pounds?`, right[at],
        [`Debits posted: ${fmt(sum(posted))}. They are ${fmt(Math.abs(gap))} too ${gap > 0 ? 'low' : 'high'}.`, `Swapping neighbouring digits $a$ and $b$ changes a number by $9|a-b|$ times a power of ten: $${Math.abs(gap)} = 9 \\times ${Math.abs(gap) / 9}$.`, `So look for two digits in the ${Math.abs(gap) >= 900 ? 'thousands and hundreds' : Math.abs(gap) >= 90 ? 'hundreds and tens' : 'tens and units'} places that differ by ${String(Math.abs(gap) / 9)[0]}, with the ${gap > 0 ? 'smaller' : 'larger'} one first.`, `Only ${fmt(posted[at])} fits, and it should be ${fmt(right[at])}.`]);
    }],
  ] },
] };

// ---------- Second pass
const keep = (id, rating) => old.skills.find((s) => s.id === id).rungs.find((x) => x[0] === rating);
const TYPE = { Cash: 'A', 'Accounts receivable': 'A', 'Prepaid expenses': 'A', Stock: 'A', Equipment: 'A', 'Loans receivable': 'A', 'Bank deposit': 'A', 'Accounts payable': 'L', 'Wages payable': 'L', 'Deferred revenue': 'L', 'Bank loan': 'L', 'Customer deposits': 'L', 'Share capital': 'Q', 'Service revenue': 'R', 'Sales revenue': 'R', 'Rent revenue': 'R', 'Rent expense': 'X', 'Wages expense': 'X', 'Contractor expense': 'X', 'Insurance expense': 'X', 'Interest expense': 'X', 'Office expense': 'X', 'Cost of goods sold': 'X', 'Loss on equipment': 'X', Dividends: 'D' };
const KIND = { A: 'an asset', L: 'a liability', Q: 'equity', R: 'revenue', X: 'an expense', D: 'a payout to owners' };
const deb = (t) => (t === 'A' ? [1, 0, 0] : t === 'L' ? [0, -1, 0] : [0, 0, -1]);
/** What "debit a, credit b" does to [assets, liabilities, equity], per pound. */
const effect = (dr, cr) => deb(TYPE[dr]).map((v, i) => v - deb(TYPE[cr])[i]);
const entry = (a, b) => `Debit ${a}, credit ${b}`, named = (a) => `${a} (${KIND[TYPE[a]]})`;
// [what the firm does, debit, credit, which side the tempting mistake replaces, with what, why that is wrong]
const EV = [
  ['receives cash from its owners for new shares', 'Cash', 'Share capital', 'cr', 'Service revenue', 'Owners\' money was not earned from customers, so it is capital and not revenue.'],
  ['borrows from a bank', 'Cash', 'Bank loan', 'cr', 'Share capital', 'The money has to be paid back, so its source is a debt.'],
  ['repays part of the principal of its bank loan', 'Bank loan', 'Cash', 'dr', 'Interest expense', 'Repaying principal settles a debt. Only interest is an expense.'],
  ['pays interest on its bank loan', 'Interest expense', 'Cash', 'dr', 'Bank loan', 'Interest is the cost of using the money. It does not reduce what is owed.'],
  ['buys servers for cash, to use for several years', 'Equipment', 'Cash', 'dr', 'Office expense', 'The servers are not used up this month, so one asset has been swapped for another.'],
  ['buys stock from a supplier on 30-day terms', 'Stock', 'Accounts payable', 'cr', 'Cash', 'No cash has left yet. The value came from the supplier\'s credit.'],
  ['pays a supplier\'s invoice that it recorded last month', 'Accounts payable', 'Cash', 'dr', 'Cost of goods sold', 'The purchase was recorded when the goods arrived. Paying only settles the debt.'],
  ['invoices a customer for work finished today, on 30-day terms', 'Accounts receivable', 'Service revenue', 'dr', 'Cash', 'The work is done, so revenue is earned, but what the firm holds is a right to collect.'],
  ['receives payment of an invoice it sent last month', 'Cash', 'Accounts receivable', 'cr', 'Service revenue', 'The revenue was counted when the work was done. Collecting swaps one asset for another.'],
  ['is paid in advance for a year of service that starts next month', 'Cash', 'Deferred revenue', 'cr', 'Service revenue', 'Nothing has been delivered, so the firm owes the service or a refund.'],
  ['delivers one month of a service that the customer paid for in advance', 'Deferred revenue', 'Service revenue', 'dr', 'Cash', 'The cash came earlier. Now the obligation shrinks and the revenue is earned.'],
  ['pays a year of insurance in advance', 'Prepaid expenses', 'Cash', 'dr', 'Insurance expense', 'No cover has been used yet, so the firm holds a right to future cover.'],
  ['uses up one month of insurance that it paid for in advance', 'Insurance expense', 'Prepaid expenses', 'cr', 'Cash', 'The cash left earlier. Now part of the prepaid asset is used up.'],
  ['pays this month\'s rent in cash', 'Rent expense', 'Cash', 'dr', 'Prepaid expenses', 'The month is used up when it ends, so nothing lasting is left.'],
  ['receives a contractor\'s bill for work done this month, payable next month', 'Contractor expense', 'Accounts payable', 'cr', 'Cash', 'The work was used this month, so the cost belongs to this month, paid or not.'],
  ['records wages that staff earned this month and will be paid next month', 'Wages expense', 'Wages payable', 'cr', 'Cash', 'The work was done this month, so the cost belongs to this month. The cash goes later.'],
  ['pays the wages that it recorded as owing last month', 'Wages payable', 'Cash', 'dr', 'Wages expense', 'The expense was recorded when the work was done. Paying settles the debt.'],
  ['pays a dividend to its owners', 'Dividends', 'Cash', 'dr', 'Wages expense', 'A payout to owners is not a cost of running the business.'],
  ['sells a service for cash on the spot', 'Cash', 'Service revenue', 'cr', 'Deferred revenue', 'The service has been delivered, so nothing is owed to the customer.'],
  ['moves the cost of goods it has just sold out of stock', 'Cost of goods sold', 'Stock', 'cr', 'Cash', 'The cash left when the stock was bought. Now the stock itself is used up.'],
  ['refunds a customer who paid in advance for a service not yet delivered', 'Deferred revenue', 'Cash', 'dr', 'Service revenue', 'The money was never revenue. The refund cancels an obligation.'],
  ['writes off an uninsured laptop that was lost', 'Loss on equipment', 'Equipment', 'cr', 'Cash', 'No cash moves. An asset has gone and the owners bear the loss.'],
];
const says = (dr, cr) => { const w = (t, d) => (t === 'A' ? (d ? 'raises assets' : 'lowers assets') : t === 'L' ? (d ? 'lowers liabilities' : 'raises liabilities') : d ? 'lowers equity' : 'raises equity'); return `Debiting ${named(dr)} ${w(TYPE[dr], 1)}. Crediting ${named(cr)} ${w(TYPE[cr], 0)}.`; };
// [what happens, party one, its entry, party two, its entry]
const MIRROR = [
  ['A customer pays a software firm in advance for a year of service', 'the software firm', ['Cash', 'Deferred revenue'], 'the customer', ['Prepaid expenses', 'Cash']],
  ['A supplier delivers goods to a shop on 30-day terms', 'the supplier', ['Accounts receivable', 'Sales revenue'], 'the shop', ['Stock', 'Accounts payable']],
  ['A bank lends cash to a firm', 'the bank', ['Loans receivable', 'Cash'], 'the firm', ['Cash', 'Bank loan']],
  ['A shop pays a supplier\'s invoice from last month', 'the supplier', ['Cash', 'Accounts receivable'], 'the shop', ['Accounts payable', 'Cash']],
  ['A saver pays cash into an account at a bank', 'the bank', ['Cash', 'Customer deposits'], 'the saver', ['Bank deposit', 'Cash']],
  ['A firm repays part of the principal of a loan to its bank', 'the bank', ['Cash', 'Loans receivable'], 'the firm', ['Bank loan', 'Cash']],
  ['A tenant pays this month\'s rent to a landlord', 'the landlord', ['Cash', 'Rent revenue'], 'the tenant', ['Rent expense', 'Cash']],
  ['A saver takes cash out of an account at a bank', 'the bank', ['Customer deposits', 'Cash'], 'the saver', ['Cash', 'Bank deposit']],
];
const cashOf = (dr, cr) => (dr === 'Cash') - (cr === 'Cash');
/** Posts random valid events to a new firm: no asset goes negative and no liability goes into debit. */
function month(r, n) {
  const bal = {}, rows = [], post = (dr, cr, x) => { bal[dr] = (bal[dr] ?? 0) + x; bal[cr] = (bal[cr] ?? 0) - x; }, ok = () => Object.entries(bal).every(([a, v]) => (TYPE[a] === 'A' ? v >= 0 : TYPE[a] === 'L' ? v <= 0 : true));
  const first = 1000 * int(r, 20, 60); post('Cash', 'Share capital', first); rows.push([0, first]);
  for (let tries = 0; rows.length < n && tries < 200; tries++) { const i = int(r, 1, EV.length - 1), x = 100 * int(r, 2, 90), [, dr, cr] = EV[i]; if (rows.some((q) => q[0] === i)) continue; post(dr, cr, x); if (ok()) rows.push([i, x]); else post(cr, dr, x); }
  return rows.length === n ? { bal, rows } : null;
}

const more = {
  'stocks-and-flows': { name: 'Stocks, flows and their units', lesson: '1', rungs: [
    [1100, 40, (r) => {
      const S = [['cash in the bank', 'a bank balance of'], ['a loan outstanding', 'a loan of'], ['stock in the warehouse', 'stock worth'], ['unpaid customer invoices', 'receivables of'], ['the price asked for a business', 'a price of']], F = [['monthly spending', 'spending of', 'month'], ['yearly profit', 'profit of', 'year'], ['yearly interest', 'interest of', 'year'], ['monthly sales', 'sales of', 'month'], ['yearly cost of goods sold', 'cost of goods sold of', 'year']];
      const form = pick(r, ['sf', 'fs', 'ff']), k = pick(r, [2, 4, 5, 8, 10, 20, 25, 40]), b = 100 * int(r, 3, 90), a = form === 'sf' ? b * k : b / pick(r, [4, 5, 10, 20]) * 1, s = pick(r, S), f = pick(r, F), f2 = pick(r, F.filter((x) => x[2] === f[2] && x !== f)); if (!clean(a, 0)) return null;
      const v = P(a / b, 4), top = form === 'sf' ? `${s[1]} ${gbp(a)}` : `${f[1]} ${gbp(a)} a ${f[2]}`, bot = form === 'fs' ? `${s[1]} ${gbp(b)}` : `${(form === 'ff' ? f2 : f)[1]} ${gbp(b)} a ${f[2]}`; if (form === 'ff' && a >= b) return null;
      const opts = { sf: `${v} ${f[2]}s`, fs: `${P((100 * a) / b, 2)}% a ${f[2]}`, ff: `${P((100 * a) / b, 2)}%, with no unit of time` }, wrong = form === 'sf' ? [`${v} per ${f[2]}`, `${v}, a pure number`, `${gbp(a / b)}`] : form === 'fs' ? [`${P(b / a, 2)} ${f[2]}s`, `${P((100 * a) / b, 2)}%, with no unit of time`, `${gbp(a / b)} a ${f[2]}`] : [`${P((100 * a) / b, 2)}% a ${f[2]}`, `${v} ${f[2]}s`, `${gbp(a / b)}`];
      return pickq(r, `Divide ${top} by ${bot}. What is the result?`, opts[form], wrong, [form === 'sf' ? `Pounds over pounds per ${f[2]}: the pounds cancel and ${f[2]}s are left.` : form === 'fs' ? `Pounds per ${f[2]} over pounds: the pounds cancel and "per ${f[2]}" is left, a rate.` : `Both are pounds per ${f[2]}, so everything cancels: a pure fraction.`, `$${X(a)} / ${X(b)} = ${X(a / b, 4)}$, so the answer is ${opts[form]}.`, 'A stock is an amount at an instant. A flow is an amount per stretch of time. Check the units before trusting a ratio.'], { data: { form, a, b } });
    }],
    [1300, 50, (r) => {
      const C = [['Receivables', 'invoiced to customers', 'collected from customers'], ['A bank loan', 'newly borrowed', 'repaid'], ['Stock', 'bought', 'sold, at cost'], ['Deferred revenue', 'paid in advance by customers', 'earned by delivering the service'], ['Cash', 'received', 'paid out']], [what, inn, out] = pick(r, C), s0 = 100 * int(r, 5, 90), i = 100 * int(r, 5, 90), o = 100 * int(r, 5, 90), s1 = s0 + i - o, miss = pick(r, ['in', 'out', 'open']); if (s1 <= 0) return null;
      const tell = { in: `${what} stood at ${gbp(s0)} at the start of the quarter and ${gbp(s1)} at the end. ${gbp(o)} was ${out}. How much was ${inn}, in pounds?`, out: `${what} stood at ${gbp(s0)} at the start of the quarter and ${gbp(s1)} at the end. ${gbp(i)} was ${inn}. How much was ${out}, in pounds?`, open: `${what} stood at ${gbp(s1)} at the end of the quarter. During it ${gbp(i)} was ${inn} and ${gbp(o)} was ${out}. What was the balance at the start, in pounds?` }, ans = { in: i, out: o, open: s0 };
      return num(tell[miss], ans[miss], ['Closing stock = opening stock + flow in − flow out.', miss === 'in' ? `$${s1} = ${s0} + x - ${o}$, so $x = ${s1} - ${s0} + ${o} = ${i}$.` : miss === 'out' ? `$${s1} = ${s0} + ${i} - x$, so $x = ${s0} + ${i} - ${s1} = ${o}$.` : `$${s1} = x + ${i} - ${o}$, so $x = ${s1} - ${i} + ${o} = ${s0}$.`, 'Two balances and one flow always give the other flow.'], { data: { s0, s1, i, o, miss } });
    }],
    [1550, 90, (r) => {
      const c = int(r, 2, 5), m = c + int(r, 1, 3), n = m + int(r, 2, 4), a = -20 * int(r, 1, 5), b = 20 * int(r, 1, 4), b2 = 20 * int(r, 0, 5), S = 10 * int(r, 3, 30) - (a * c) / 2, low = S + (a * c) / 2, end = low + (b * (m - c)) / 2 + ((b + b2) * (n - m)) / 2; if (b === b2) return null;
      return nums(`The plot shows a firm's net cash flow in £k a month (up) against months from now (across). It runs in straight lines between the marked points. The firm has £${S}k today. Find its lowest cash balance on the way, and its cash at month ${n}, in £k.`, [['Lowest (£k)', low], [`At month ${n} (£k)`, end]],
        [`A stock changes by the area under its flow. Below the axis the area is lost.`, `Cash falls until the flow reaches zero at month ${c}: a triangle of $\\frac12 \\times ${c} \\times ${-a} = ${(-a * c) / 2}$. Lowest: $${S} - ${(-a * c) / 2} = ${low}$.`, `Then it gains $\\frac12 \\times ${m - c} \\times ${b} = ${(b * (m - c)) / 2}$ and $\\frac{${b} + ${b2}}{2} \\times ${n - m} = ${((b + b2) * (n - m)) / 2}$.`, `Cash at month ${n}: $${low} + ${(b * (m - c)) / 2} + ${((b + b2) * (n - m)) / 2} = ${end}$.`],
        { show: { plot: { x: [0, n], y: [a - 10, Math.max(b, b2) + 10], curves: [[[0, a], [c, 0], [m, b], [n, b2]]], points: [[0, a, String(a).replace('-', '−')], [c, 0, ''], [m, b, String(b)], [n, b2, String(b2)]] } }, data: { pts: [[0, a], [c, 0], [m, b], [n, b2]], S } });
    }],
  ] },
  'journal-entries': { name: 'Which account, which side', lesson: '1.1', rungs: [
    [1150, 35, (r) => {
      const [what, dr, cr, side, trap, why] = pick(r, EV), x = 50 * int(r, 4, 400), t = side === 'dr' ? [trap, cr] : [dr, trap];
      return pickq(r, `A firm ${what}. The amount is ${gbp(x)}. Which entry records it?`, entry(dr, cr), [entry(cr, dr), entry(...t), entry(t[1], t[0])], ['Ask where the value came from (credit that account) and where it landed (debit that account).', `It came from ${named(cr)} and landed in ${named(dr)}.`, `${why} So the entry is debit ${dr}, credit ${cr}, both ${gbp(x)}.`]);
    }],
    [1350, 50, (r) => {
      const [what, dr, cr, , , why] = pick(r, EV), x = 50 * int(r, 4, 400), e = effect(dr, cr).map((v) => v * x);
      return nums(`A firm ${what}. The amount is ${gbp(x)}. By how much do total assets, total liabilities and equity each change, in pounds? Give a fall as a negative number.`, [['Assets (£)', e[0]], ['Liabilities (£)', e[1]], ['Equity (£)', e[2]]], [`The entry is debit ${dr}, credit ${cr}. ${why}`, says(dr, cr), `Assets ${moved(e[0])}, liabilities ${moved(e[1])}, equity ${moved(e[2])}.`, `Check: the change in assets, ${P(e[0])}, equals ${P(e[1])} + ${e[2] < 0 ? `(${P(e[2])})` : P(e[2])}.`]);
    }],
    [1500, 50, (r) => {
      const [what, p1, e1, p2, e2] = pick(r, MIRROR), mine = r() < 0.5, [who, own, other] = mine ? [p1, e1, e2] : [p2, e2, e1], x = 50 * int(r, 4, 400);
      return pickq(r, `${what}. The amount is ${gbp(x)}. Which entry goes in the books of ${who}?`, entry(...own), [entry(...other), entry(own[1], own[0]), entry(other[1], other[0])], [`Stand inside ${who}. Value came from ${named(own[1])} and landed in ${named(own[0])}.`, `The other side records the mirror image: ${entry(...other).toLowerCase()}.`, /bank/.test(who) && /account/.test(what) ? 'To a bank, a customer\'s deposit is money it owes. That is why a bank statement calls money coming in a credit.' : 'The same event is one party\'s asset and the other\'s liability, or one\'s revenue and the other\'s expense.']);
    }],
    [1600, 120, (r) => {
      const m = month(r, 6); if (!m) return null; const { bal, rows } = m, of = (t) => Object.entries(bal).filter(([a, v]) => TYPE[a] === t && v), liab = -sum(of('L').map((x) => x[1])), profit = -sum([...of('R'), ...of('X')].map((x) => x[1])); if (!of('L').length || !of('X').length || !of('R').length) return null;
      const cashRows = rows.map(([i, x]) => cashOf(EV[i][1], EV[i][2]) * x).filter(Boolean);
      return nums('This is the whole journal of a new firm\'s first month. Find the closing balance of Cash, the total of its liabilities, and the profit for the month, in pounds. A loss is negative.', [['Cash (£)', bal.Cash], ['Liabilities (£)', liab], ['Profit (£)', profit]],
        [`Cash: debits add and credits take away: ${cashRows.map((v) => P(v)).join(', ')}. Balance ${gbp(bal.Cash)}.`, `Liabilities carry credit balances: ${of('L').map(([a, v]) => `${a} ${fmt(-v)}`).join(', ')}. Total ${gbp(liab)}.`, `Profit is revenue less expenses: ${of('R').map(([a, v]) => `${a} ${fmt(-v)}`).join(', ')}, less ${of('X').map(([a, v]) => `${a} ${fmt(v)}`).join(', ')}. That is ${gbp(profit)}.`, 'Share capital, loans, equipment and dividends move cash without touching profit.'], table(['Debit', 'Credit', '£'], rows.map(([i, x]) => [EV[i][1], EV[i][2], fmt(x)])));
    }],
    [1750, 90, (r) => {
      const a = 100 * int(r, 3, 40), b = 100 * int(r, 3, 40), c = 100 * int(r, 0, 20), W = a + b + c, who = pick(r, ['a security contractor', 'its lawyers', 'a design agency', 'its cloud provider', 'a recruiter']); if (a === b) return null;
      return nums(`On 15 April a firm sends ${gbp(W)} to ${who}. Of this, ${gbp(a)} settles the March bill, which was recorded in March. ${gbp(b)} pays for work done in April${c ? `, and ${gbp(c)} is an advance for work to be done in May` : ''}. Find April's expense from this, and the change in total liabilities and in total assets, in pounds. A fall is negative.`, [['April expense (£)', b], ['Liabilities change (£)', -a], ['Assets change (£)', -W + c]],
        [`One credit to Cash of ${gbp(W)} is split over ${c ? 'three' : 'two'} debits.`, `Debit Accounts payable ${gbp(a)}: the March cost was already an expense in March, so this only settles a debt.`, `Debit an expense ${gbp(b)} for April's work.${c ? ` Debit Prepaid expenses ${gbp(c)}: May's work is not used yet.` : ''}`, `Liabilities fall by ${gbp(a)}. Assets change by $-${W}${c ? ` + ${c}` : ''} = ${-W + c}$. Equity falls by ${gbp(b)}, and $${-W + c} = -${a} - ${b}$.`]);
    }],
  ] },
  'accounting-equation': { name: 'Following cash, debts and equity', lesson: '1', rungs: [
    [1100, 40, (r) => {
      const A = 100 * int(r, 30, 200), L = 100 * int(r, 5, A / 100 - 10), z = 100 * int(r, 2, 20), S = [[`an uninsured machine worth ${gbp(z)} is destroyed`, -1, 'Assets fall and nobody else bears the loss, so the owners do.'], [`it borrows ${gbp(z)} from a bank`, 0, 'Cash and debt rise together. Borrowing makes the owners no richer.'], [`it repays ${gbp(z)} of its debts in cash`, 0, 'Assets and liabilities fall together. Settling a debt is not a cost.'], [`it finishes a job and sends an invoice for ${gbp(z)}, not yet paid`, 1, 'A right to collect is an asset, and no debt came with it, so it belongs to the owners.'], [`a bill for ${gbp(z)} of electricity already used arrives, unpaid`, -1, 'A debt appears with no asset to show for it.'], [`it buys equipment for ${gbp(z)} in cash`, 0, 'One asset is swapped for another.']], [what, d, why] = pick(r, S); if (A - L <= z || z > L) return null;
      return num(`A firm has assets of ${gbp(A)} and liabilities of ${gbp(L)}. Then ${what}. What is its equity afterwards, in pounds?`, A - L + d * z, [`Equity is what is left for the owners: $${A} - ${L} = ${A - L}$.`, why, d ? `Equity becomes $${A - L} ${d > 0 ? '+' : '-'} ${z} = ${A - L + d * z}$.` : `Equity stays at ${gbp(A - L)}.`]);
    }],
    [1300, 50, (r) => {
      const PROPS = [['leaves equity unchanged', (e) => e[2] === 0], ['reduces equity', (e) => e[2] < 0], ['increases equity', (e) => e[2] > 0], ['leaves total assets unchanged', (e) => e[0] === 0], ['increases total liabilities', (e) => e[1] > 0], ['reduces total liabilities', (e) => e[1] < 0], ['increases total assets without increasing equity', (e) => e[0] > 0 && e[2] === 0], ['reduces total assets without reducing equity', (e) => e[0] < 0 && e[2] === 0]], [prop, test] = pick(r, PROPS), yes = EV.filter((v) => test(effect(v[1], v[2]))), no = EV.filter((v) => !test(effect(v[1], v[2]))), good = pick(r, yes), cap = (s) => `It ${s}.`;
      return lettered(r, `A firm does one of the things below. Which one ${prop}?`, ['Event'], cap(good[0]), sample(r, no, 3).map((v) => cap(v[0])), (L) => [`${L}: the entry is debit ${good[1]}, credit ${good[2]}.`, says(good[1], good[2]), good[5]], { data: { prop } });
    }],
    keep('accounting-equation', 1400),
    [1600, 70, (r) => {
      const A0 = 100 * int(r, 40, 200), L0 = 100 * int(r, 10, 35), A1 = A0 + 100 * int(r, -20, 80), L1 = L0 + 100 * int(r, -8, 40), c = 100 * int(r, 0, 30), d = 100 * int(r, 0, 20), p = A1 - L1 - (A0 - L0) - c + d; if (!p || (!c && !d)) return null;
      return num(`At the start of a year a firm had assets of ${gbp(A0)} and liabilities of ${gbp(L0)}. At the end it had assets of ${gbp(A1)} and liabilities of ${gbp(L1)}. During the year the owners ${c ? `put in ${gbp(c)} of new capital` : 'put in no new capital'} and ${d ? `took ${gbp(d)} in dividends` : 'took no dividends'}. What was the profit for the year, in pounds? A loss is negative.`, p,
        [`Equity went from $${A0} - ${L0} = ${A0 - L0}$ to $${A1} - ${L1} = ${A1 - L1}$, a change of ${P(A1 - L1 - A0 + L0)}.`, 'Equity changes for three reasons only: profit, money put in by owners, and money paid out to them.', `Profit: $${par(A1 - L1 - A0 + L0)} - ${c} + ${d} = ${p}$.`]);
    }],
    keep('accounting-equation', 1700),
    [1850, 120, (r) => {
      const ev = sample(r, EV, 4).map((v) => [...v, 100 * int(r, 2, 60)]), sig = (v) => [cashOf(v[1], v[2]), ...effect(v[1], v[2])].map((k) => k * v[6]), pairs = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]], tot = (p) => sig(ev[p[0]]).map((x, i) => x + sig(ev[p[1]])[i]), key = (p) => tot(p).join(), right = pick(r, pairs), L = 'ABCD', name = (p) => `${L[p[0]]} and ${L[p[1]]}`, t = tot(right);
      if (pairs.filter((p) => key(p) === key(right)).length > 1 || !distinct(ev.map((v) => v[6]))) return null;
      return pickq(r, `Exactly two of these four events happened. Between them, cash changed by ${P(t[0])}, total assets by ${P(t[1])}, liabilities by ${P(t[2])} and equity by ${P(t[3])} pounds. Which two?`, name(right), pairs.filter((p) => p !== right).map(name), [`Write each event as changes to cash, assets, liabilities and equity. ${ev.map((v, i) => `${L[i]}: ${sig(v).map((x) => P(x)).join(', ')}`).join('. ')}.`, `Only ${name(right)} add up to ${t.map((x) => P(x)).join(', ')}.`, 'Start with the figure that fewest events touch. Equity and liabilities usually narrow it fastest.'], { show: { table: { head: ['', 'Event', '£'], rows: ev.map((v, i) => [L[i], `It ${v[0]}.`, fmt(v[6])]) } }, data: { t } });
    }],
    [1950, 120, (r) => {
      const dAR = 100 * int(r, -10, 30), k = 100 * int(r, 0, 40), dAP = 100 * int(r, -8, 20), loan = 100 * int(r, -15, 30), p = 100 * int(r, -10, 60), c = 100 * int(r, 0, 30), d = 100 * int(r, 0, 15), dC = dAP + loan + p + c - d - dAR - k, miss = pick(r, ['cash', 'profit', 'put in', 'dividends']); if (!dAR || !dAP || !loan || !p || (miss === 'put in' && !c) || (miss === 'dividends' && !d)) return null;
      const f = [['Receivables', moved(dAR)], ['Equipment bought, none worn out or sold', gbp(k)], ['Payables', moved(dAP)], [loan > 0 ? 'New bank borrowing' : 'Bank loan repaid', gbp(Math.abs(loan))], miss !== 'profit' && [p < 0 ? 'Loss for the year' : 'Profit for the year', gbp(Math.abs(p))], miss !== 'put in' && ['Capital put in by owners', gbp(c)], miss !== 'dividends' && ['Dividends paid', gbp(d)], miss !== 'cash' && ['Cash', moved(dC)]], ans = { cash: dC, profit: p, 'put in': c, dividends: d }[miss], q = { cash: 'By how much did cash change, in pounds? A fall is negative.', profit: 'What was the profit, in pounds? A loss is negative.', 'put in': 'How much capital did the owners put in, in pounds?', dividends: 'How much was paid in dividends, in pounds?' }[miss];
      return num([`These are all the changes in a firm's balance sheet over a year, with one missing. Use only assets = liabilities + equity. ${q}`, f], ans, ['The identity holds at the start and at the end, so it holds for the changes: change in assets = change in liabilities + change in equity.', `Assets: cash ${miss === 'cash' ? '$x$' : P(dC)}, receivables ${P(dAR)}, equipment +${k}.`, `Liabilities: ${P(dAP)} and ${P(loan)}. Equity: profit ${miss === 'profit' ? '$x$' : P(p)}, capital ${miss === 'put in' ? '$x$' : `+${c}`}, dividends ${miss === 'dividends' ? '$x$' : `−${d}`}.`, `Solving, $x = ${ans}$. The cash flow statement of chapter 2 is this identity rearranged.`], { data: { dAR, k, dAP, loan, p, c, d, dC, miss } });
    }],
  ] },
  'accrual-bridges': { name: 'When cash and work fall in different months', lesson: '1.2', rungs: [
    [1200, 40, (r) => {
      const x = 100 * int(r, 3, 90), Q = [
        [[`finished a ${gbp(x)} job for a customer who will pay next month`, `shipped ${gbp(x)} of goods that the buyer will pay for in 60 days`, `completed ${gbp(x)} of consulting that has been invoiced but not paid`], 'Accounts receivable, an asset', 'The work is done first and the cash follows: the customer owes the firm.', 'Deferred revenue, a liability'],
        [[`been paid ${gbp(x)} for a service it will deliver next quarter`, `collected ${gbp(x)} for a yearly licence that starts next month`, `taken a ${gbp(x)} deposit for a project not yet begun`], 'Deferred revenue, a liability', 'The cash came first: the firm owes the service or a refund.', 'Service revenue, part of this month\'s profit'],
        [[`paid ${gbp(x)} for software it will use next year`, `paid ${gbp(x)} of rent for the coming quarter`, `paid ${gbp(x)} for an insurance policy that starts next month`], 'Prepaid expenses, an asset', 'The cash went first: the supplier owes the firm the service.', 'An expense, part of this month\'s profit'],
        [[`used ${gbp(x)} of legal advice and will pay the bill next month`, `received ${gbp(x)} of contractor work this month on 30-day terms`, `run up ${gbp(x)} of cloud costs that will be billed next month`], 'Accounts payable, a liability', 'The use came first and the cash follows: the firm owes the supplier.', 'Prepaid expenses, an asset'],
      ], i = int(r, 0, 3), [ctx, right, why, trap] = Q[i];
      return pickq(r, `At the month end a firm has ${pick(r, ctx)}. Which account holds the gap between the cash and the work, and what kind of account is it?`, right, [...new Set([trap, ...Q.filter((_, j) => j !== i).map((q) => q[1])])], [why, `So it is ${right.toLowerCase()}.`, 'Customer side: work before cash is a receivable, cash before work is deferred revenue. Supplier side: cash before use is a prepaid expense, use before cash is a payable.']);
    }],
    [1450, 80, (r) => {
      const n = pick(r, [6, 12, 12, 24]), m = pick(r, [3, 6, 12]), R = n * 50 * int(r, 1, 12), C = m * 50 * int(r, 1, 12), k = int(r, 1, Math.max(n, m) - 1), mo = pick(r, ['January', 'May', 'July', 'October']), dr = (R / n) * Math.max(0, n - k), pp = (C / m) * Math.max(0, m - k), pf = (R / n) * Math.min(k, n) - (C / m) * Math.min(k, m); if (R / n === C / m) return null;
      return nums(`On 1 ${mo} a firm collects ${gbp(R)} for a ${n}-month licence and pays ${gbp(C)} for a ${m}-month support contract, both starting that day. After ${k} full month${k > 1 ? 's' : ''}, find the balances of deferred revenue and prepaid expenses, and the profit from the two contracts so far, in pounds. A loss is negative.`, [['Deferred revenue (£)', dr], ['Prepaid expenses (£)', pp], ['Profit so far (£)', pf]],
        [`The licence earns $${R} / ${n} = ${R / n}$ a month. Still unearned: $${R / n} \\times ${Math.max(0, n - k)} = ${dr}$.`, `The contract uses up $${C} / ${m} = ${C / m}$ a month. Still unused: $${C / m} \\times ${Math.max(0, m - k)} = ${pp}$.`, `Profit so far: $${R / n} \\times ${Math.min(k, n)} - ${C / m} \\times ${Math.min(k, m)} = ${pf}$.`, `Cash moved by $${R} - ${C} = ${R - C}$ on day one, whatever the profit.`]);
    }],
    [1650, 90, (r) => {
      const a = 500 * int(r, 4, 20), b = 100 * int(r, 10, 4 * a / 500), up = r() < 0.6, M = ['June', 'July', 'August', 'September'], k = int(r, 0, 3), cash = (up && k === 0 ? 3 * a : 0) + (!up && k === 2 ? 3 * a : 0) - (k > 0 ? b : 0), acc = k < 3 ? a - b : 0; if (a === b) return null;
      return nums(`A studio does equal work for a client in June, July and August, for ${gbp(3 * a)} in all, paid in full ${up ? 'on 2 June' : 'on 31 August'}. A contractor does ${gbp(b)} of work for the studio in each of those months and is paid one month later each time. Find the studio's profit for ${M[k]} on a cash basis and on an accrual basis, in pounds. A loss is negative.`, [['Cash basis (£)', cash], ['Accrual (£)', acc]],
        [`Cash basis counts only money moving in ${M[k]}: ${up && k === 0 ? `the client's ${gbp(3 * a)}` : !up && k === 2 ? `the client's ${gbp(3 * a)}` : 'nothing from the client'}, and ${k > 0 ? `${gbp(b)} to the contractor for ${M[k - 1]}` : 'nothing to the contractor yet'}. That is ${P(cash)}.`, k < 3 ? `Accrual counts the work of ${M[k]}: revenue ${gbp(a)} earned, less ${gbp(b)} of contractor work used. That is ${P(acc)}.` : 'Accrual: no work was done or used in September, so the profit is 0.', `Over the four months both methods total $3 \\times (${a} - ${b}) = ${3 * (a - b)}$. Only the timing differs.`], { data: { a, b, up, k } });
    }],
    [1850, 120, (r) => {
      const C = 100 * int(r, 100, 400), S = 100 * int(r, 60, 300), b = range(4, () => 100 * int(r, 3, 40)), d = [100 * int(r, -15, 25), 100 * int(r, -15, 25), 100 * int(r, -10, 15), 100 * int(r, -15, 25)], e = b.map((x, i) => x + d[i]), rev = C + d[0] - d[1], exp = S - d[2] + d[3]; if (d.some((x) => !x) || e.some((x) => x < 0)) return null;
      return nums(`In a year a firm received ${gbp(C)} in cash from customers and paid ${gbp(S)} in cash to suppliers. Its four timing accounts moved as shown. Find the year's revenue and expenses on an accrual basis, in pounds.`, [['Revenue (£)', rev], ['Expenses (£)', exp]],
        [`Receivables ${moved(d[0])}: that much was ${d[0] > 0 ? 'earned but not yet collected, so add it' : 'collected for earlier work, so take it off'}.`, `Deferred revenue ${moved(d[1])}: that much cash was ${d[1] > 0 ? 'for work not yet done, so take it off' : 'earned from earlier payments, so add it'}. Revenue: $${C} ${d[0] > 0 ? '+' : '-'} ${Math.abs(d[0])} ${d[1] > 0 ? '-' : '+'} ${Math.abs(d[1])} = ${rev}$.`, `Prepaid expenses ${moved(d[2])}: ${d[2] > 0 ? 'paid but not yet used, so take it off' : 'used from earlier payments, so add it'}. Payables ${moved(d[3])}: ${d[3] > 0 ? 'used but not yet paid, so add it' : 'paid for earlier use, so take it off'}.`, `Expenses: $${S} ${d[2] > 0 ? '-' : '+'} ${Math.abs(d[2])} ${d[3] > 0 ? '+' : '-'} ${Math.abs(d[3])} = ${exp}$.`], table(['Account', 'Start (£)', 'End (£)'], ['Accounts receivable', 'Deferred revenue', 'Prepaid expenses', 'Accounts payable'].map((n, i) => [n, fmt(b[i]), fmt(e[i])])));
    }],
  ] },
};

/** One bookkeeping mistake: what the clerk did, debits minus credits afterwards, and why. */
function slip(r, kind) {
  const x = 10 * int(r, 12, 98), a = int(r, 1, 9), b = int(r, 0, 9), z = int(r, 1, 9), y = 100 * a + 10 * b + z, y2 = 100 * b + 10 * a + z, t = kind ?? int(r, 0, 9); if (t === 4 || t === 9) { if (a === b || !b) return slip(r, t); }
  return [
    [`records the debit for a ${gbp(x)} purchase but forgets the credit`, x, 'Only one side was written, so debits are ahead by the amount.'],
    [`records the credit for a ${gbp(x)} sale but forgets the debit`, -x, 'Only the credit was written, so credits are ahead by the amount.'],
    [`enters both sides of a ${gbp(x)} bill in the debit column`, 2 * x, 'Debits gain the amount twice and credits gain nothing, so the gap is double the amount.'],
    [`enters both sides of a ${gbp(x)} receipt in the credit column`, -2 * x, 'Credits gain the amount twice and debits gain nothing, so the gap is double the amount.'],
    [`posts a debit of ${gbp(y)} as ${gbp(y2)}, with the credit correct`, y2 - y, `Only one side is wrong, by $${y2} - ${y} = ${y2 - y}$, which is $9 \\times ${(y2 - y) / 9}$.`],
    [`posts a ${gbp(x)} entry twice, both sides each time`, 0, 'Both columns gain the same extra amount, so they still agree.'],
    [`leaves a ${gbp(x)} supplier bill out altogether`, 0, 'Nothing was added to either column, so they still agree.'],
    [`debits Equipment instead of Rent expense for ${gbp(x)} of rent`, 0, 'The debit is in the wrong account but in the right column, so the totals agree.'],
    [`swaps the two sides of a ${gbp(x)} entry, debiting the account that should be credited`, 0, 'Each column still gains the amount once, so the totals agree though both accounts are wrong.'],
    [`posts ${gbp(y2)} instead of ${gbp(y)} on both sides of an entry`, 0, 'Both sides carry the same wrong amount, so the totals agree.'],
  ][t];
}
// [what was done, effect on reported profit, on assets, on liabilities, per pound: reported minus true]
const MISTAKES = [
  ['A repair was recorded as Equipment', 1, 1, 0], ['A supplier\'s bill for this year\'s work was never recorded', 1, 0, -1], ['A customer\'s payment of an old invoice was recorded as new revenue', 1, 1, 0], ['A customer\'s deposit for next year\'s service was recorded as revenue', 1, 0, -1],
  ['A repayment of loan principal was recorded as an expense', -1, 0, 1], ['A sale on credit was recorded twice', 1, 1, 0], ['A year of insurance, paid on the last day of this year for next year, was recorded as an expense', -1, -1, 0], ['A dividend was recorded as wages', -1, 0, 0], ['New equipment was recorded as an expense', -1, -1, 0],
];
const WHY = ['a cost was left out of profit and sits in assets', 'a cost and the debt for it are both missing', 'revenue was counted twice and the receivable was never cleared', 'unearned cash was counted as revenue instead of as a debt', 'settling a debt was counted as a cost, and the debt is still shown', 'revenue and the receivable are both doubled', 'next year\'s cover was counted as a cost instead of as an asset', 'a payout to owners was counted as a cost, though equity is right in total', 'a lasting asset was counted as a cost'];

Object.assign(more, {
  'trial-balance': { name: 'Trial balances and their errors', lesson: '1.1', rungs: [
    keep('trial-balance', 1350),
    [1550, 50, (r) => { const [what, diff, why] = slip(r, r() < 0.25 ? int(r, 5, 9) : int(r, 0, 4)); return num(`A trial balance agreed until a clerk made one mistake: the clerk ${what}. By how much do total debits now exceed total credits, in pounds? Answer 0 if they still agree, and a negative number if credits are larger.`, diff, [why, diff ? `Debits minus credits: ${P(diff)}.` : 'The answer is 0. A trial balance is a checksum: it sees only mistakes that hit the two columns unequally.']); }],
    [1650, 80, (r) => {
      const d = [int(r, 1, 9), int(r, 0, 9), int(r, 0, 9), int(r, 0, 9)], i = int(r, 0, 2), a = d[i], b = d[i + 1], p = 10 ** (3 - i), q = p / 10, N = Number(d.join('')), e = [...d]; [e[i], e[i + 1]] = [b, a]; const N2 = Number(e.join('')); if (a === b || !e[0]) return null;
      return orderq(`Posting ${fmt(N)} as ${fmt(N2)} on one side puts a trial balance out by a multiple of 9.`, [`The true figure has $${a} \\times ${p} + ${b} \\times ${q}$ where the posted one has $${b} \\times ${p} + ${a} \\times ${q}$.`, `Every other digit agrees, so the gap is $(${a} \\times ${p} + ${b} \\times ${q}) - (${b} \\times ${p} + ${a} \\times ${q})$.`, `Collect each digit: $${a} \\times (${p} - ${q}) - ${b} \\times (${p} - ${q})$.`, `That is $(${a} - ${b}) \\times ${p - q}$.`, q === 1 ? `So the gap is $9 \\times ${par(a - b)} = ${N - N2}$.` : `Since $${p - q} = 9 \\times ${q}$, the gap is $9 \\times ${par((a - b) * q)} = ${N - N2}$.`], ['Isolate the two digits that moved, subtract, and factor.', `Swapping neighbours $a$ and $b$ always changes a number by $9(a-b)$ times a power of ten. Here that is ${P(N - N2)}.`, 'So a gap divisible by 9 sends a clerk hunting for swapped digits.'], { data: { N, N2 } });
    }],
    [1700, 60, (r) => {
      const hidden = r() < 0.5, good = slip(r, hidden ? int(r, 5, 9) : int(r, 0, 4)), bads = shuffle(r, hidden ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9]).slice(0, 3).map((t) => slip(r, t)), cap = (s) => `The clerk ${s[0]}.`;
      return lettered(r, hidden ? 'Which of these mistakes would a trial balance fail to reveal?' : 'Only one of these mistakes would make a trial balance disagree. Which?', ['Mistake'], cap(good), bads.map(cap), (L) => [`${L}. ${good[2]}`, hidden ? 'Each of the others changes one column more than the other.' : 'Each of the others changes both columns by the same amount, or neither.', 'Mistakes that keep the columns equal are found only by checking against something outside the ledger, such as a bank statement.'], { data: { hidden, diffs: [good[1], ...bads.map((b) => b[1])] } });
    }],
    keep('trial-balance', 1800),
    [2000, 150, (r) => {
      const ms = sample(r, range(MISTAKES.length, (i) => i), 3).map((i) => [i, 100 * int(r, 2, 60)]), P0 = 1000 * int(r, 20, 90), tot = (k) => sum(ms.map(([i, x]) => MISTAKES[i][k] * x)), dp = tot(1), da = tot(2), dl = tot(3); if (!dp || !distinct(ms.map((m) => m[1]))) return null;
      return nums('A firm\'s draft accounts show the profit below, and its trial balance agrees. Then these three mistakes are found. Find the true profit, the amount by which total assets were overstated, and the amount by which total liabilities were understated, in pounds. Use a negative number for the opposite direction.', [['True profit (£)', P0 - dp], ['Assets overstated (£)', da], ['Liabilities understated (£)', -dl]],
        [...ms.map(([i, x]) => `${MISTAKES[i][0]} (${fmt(x)}): ${WHY[i]}. Profit ${MISTAKES[i][1] > 0 ? 'overstated' : 'understated'} by ${fmt(x)}.`), `True profit: $${P0} ${dp > 0 ? '-' : '+'} ${Math.abs(dp)} = ${P0 - dp}$. Assets were overstated by ${P(da)} and liabilities understated by ${P(-dl)}.`, 'Every one of these keeps debits equal to credits, which is why the trial balance agreed.'], table(['Item', '£'], [['Draft profit', fmt(P0)], ...ms.map(([i, x]) => [MISTAKES[i][0], fmt(x)])]));
    }],
  ] },
  'books-argument': { name: 'Find the bad step in the books', lesson: '1.2', rungs: [
    [1650, 100, (r) => {
      const c = 1000 * int(r, 10, 40), b = 1000 * int(r, 5, 30), k = 1000 * int(r, 4, 20), R = 100 * int(r, 30, 120), g = 100 * int(r, 5, R / 100 - 5), e = 100 * int(r, 8, 30), u = 100 * int(r, 4, 25);
      const build = (bad) => { const rev = bad === 0 ? g : R, inc = bad === 1 ? rev + b : rev, c1 = bad === 2 ? e : e + u, c2 = bad === 3 ? c1 + k : c1; return [bad === 0 ? `Revenue is the ${gbp(g)} collected so far.` : `Revenue is the ${gbp(R)} invoiced for finished work, collected or not.`, bad === 1 ? `The loan also brought money in, so income is $${rev} + ${b} = ${inc}$.` : `The loan and the owners' money are not income, which stays at ${gbp(rev)}.`, bad === 2 ? `Costs: the rent of ${gbp(e)}. The contractor's bill is unpaid, so it waits.` : `Costs: rent and the contractor's work, used this month though unpaid: $${e} + ${u} = ${e + u}$.`, bad === 3 ? `The servers were bought this month, so costs rise to $${c1} + ${k} = ${c2}$.` : `The servers will last for years, so they are an asset and costs stay at ${gbp(c1)}.`, `Profit for the month: $${inc} - ${c2} = ${inc - c2}$.`]; };
      return chainFlaw(r, 'A new firm works out its first month\'s profit, on an accrual basis, from the facts in the table.', [0, 1, 2, 3], ['Revenue is counted when the work is done, not when the cash arrives.', 'Borrowed money comes with a debt of the same size, so it is not income.', 'A cost belongs to the month in which the work was used, paid or not.', 'Equipment that lasts is an asset, not a cost of the month it was bought.'], build, [], table(['Fact', '£'], [['Owners put in', fmt(c)], ['Borrowed from a bank', fmt(b)], ['Servers bought for cash', fmt(k)], ['Invoiced for finished work', fmt(R)], ['Collected from those invoices', fmt(g)], ['Rent paid for the month', fmt(e)], ['Contractor\'s bill for the month, unpaid', fmt(u)]]));
    }],
    [1900, 130, (r) => {
      const C = 100 * int(r, 100, 400), S = 100 * int(r, 60, 300), d = range(4, () => 100 * int(r, 3, 25) * pick(r, [1, 1, -1])), b = d.map((x) => 100 * int(r, 30, 60)), up = (x) => (x > 0 ? 'rose' : 'fell');
      const build = (bad) => {
        const s = (i) => (bad === i ? -1 : 1), r1 = C + s(0) * d[0], r2 = r1 - s(1) * d[1], e1 = S - s(2) * d[2], e2 = e1 + s(3) * d[3], op = (v) => `${v > 0 ? '+' : '-'} ${Math.abs(v)}`, T = [
          [['earned but not yet collected, so add it', 'collected for earlier work, so take it off'], ['money still not received, so take it off', 'extra money collected, so add it']],
          [['cash for work not yet done, so take it off', 'earned from earlier payments, so add it'], ['more was paid in advance, so add it', 'advance payments shrank, so take it off']],
          [['paid but not yet used, so take it off', 'used from earlier payments, so add it'], ['more was paid in advance, so add it', 'less was paid in advance, so take it off']],
          [['used but not yet paid, so add it', 'paid for earlier use, so take it off'], ['still not paid, so take it off', 'more old bills were paid, so add it']],
        ], say = (i) => T[i][bad === i ? 1 : 0][d[i] > 0 ? 0 : 1];
        return [`Receivables ${up(d[0])} by ${fmt(Math.abs(d[0]))}: ${say(0)}. Revenue so far $${C} ${op(s(0) * d[0])} = ${r1}$.`, `Deferred revenue ${up(d[1])} by ${fmt(Math.abs(d[1]))}: ${say(1)}. Revenue $${r1} ${op(-s(1) * d[1])} = ${r2}$.`, `Prepaid expenses ${up(d[2])} by ${fmt(Math.abs(d[2]))}: ${say(2)}. Costs so far $${S} ${op(-s(2) * d[2])} = ${e1}$.`, `Payables ${up(d[3])} by ${fmt(Math.abs(d[3]))}: ${say(3)}. Costs $${e1} ${op(s(3) * d[3])} = ${e2}$.`, `Profit: $${r2} - ${e2} = ${r2 - e2}$.`];
      };
      return chainFlaw(r, `A firm received ${gbp(C)} from customers and paid ${gbp(S)} to suppliers in a year. It turns these into accrual profit using the balances in the table.`, [0, 1, 2, 3], ['Receivables hold revenue earned without cash. A rise adds to revenue and a fall takes away.', 'Deferred revenue holds cash not yet earned. A rise takes away from revenue and a fall adds.', 'Prepaid expenses hold cash paid for things not yet used. A rise takes away from costs and a fall adds.', 'Payables hold costs used without cash. A rise adds to costs and a fall takes away.'], build, [], table(['Account', 'Start (£)', 'End (£)'], ['Accounts receivable', 'Deferred revenue', 'Prepaid expenses', 'Accounts payable'].map((n, i) => [n, fmt(b[i]), fmt(b[i] + d[i])])));
    }],
  ] },
});
export default { n: 1, title: old.title, skills: ['stocks-and-flows', 'accounting-equation', 'journal-entries', 'accrual-bridges', 'trial-balance', 'books-argument'].map((id) => ({ id, ...more[id] })) };
