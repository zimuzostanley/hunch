import { int, pick, fmt, shuffle, sample, round, choices, P, X, big, gbp, sum, clean, range, distinct, num, nums, table, par, flawed, pickq, orderq, flawq, lettered, chainFlaw, moved, signed, pct, PLACES, clock } from './kit.js';

const old = { n: 3, title: 'Time value, DCF and multiples', skills: [
  { id: 'npv-irr', name: 'Present value and internal rates', rungs: [
    [1350, 75, (r) => {
      const rate = pick(r, [5, 6, 8, 10, 12, 15, 20, 25, 30]), n = pick(r, [2, 3, 3]), f = range(n, () => 10 * int(r, -8, 60)), c = 10 * int(r, 20, 130), q = 1 + rate / 100, v = -c + sum(f.map((x, i) => x / q ** (i + 1))); if (f.some((x) => !x) || Math.abs(v) < 3 || Math.abs(v) > 0.6 * c || f.filter((x) => x < 0).length > 1) return null;
      return num(`A project costs ${gbp(c)}k today and then gives the cash flows below, in thousands of pounds. What is its net present value at ${rate}% a year, in thousands, to 1 decimal place? It is negative if the project loses value.`, round(v, 1),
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

// ---------- Second pass
const keep = (id, rating) => old.skills.find((s) => s.id === id).rungs.find((x) => x[0] === rating);
const m = (x) => `${gbp(x)}m`, k = (x) => `${gbp(x)}k`, yrs = (n) => `${n} year${n === 1 ? '' : 's'}`, ABCD = 'ABCD';
// [what the firm does, change in the value of the shares, change in enterprise value, why]: each as a multiple of the amount
const MOVES = [
  ['uses {x} of its cash to repay debt', 0, 0, 'Debt and cash fall together. The business is the same, and the owners are no richer or poorer.'],
  ['borrows {x} and pays it all out as a special dividend', -1, 0, 'The business is the same. The shares now stand behind {x} more debt, having paid that much out.'],
  ['sells new shares for {x} and keeps the money in the bank', 1, 0, 'There are more shares, backed by {x} more cash. The business is the same.'],
  ['uses {x} of its cash to buy back shares', -1, 0, 'The shares that remain have {x} less cash behind them. The business is untouched.'],
  ['borrows {x} and keeps the money in the bank', 0, 0, 'Debt and cash rise together and cancel, both in the enterprise value and for the owners.'],
  ['wins a contract that makes its operations worth {x} more', 1, 1, 'The business itself is worth more, and all of the gain belongs to the shareholders.'],
  ['sells new shares for {x} and uses the money to repay debt', 1, 0, 'Shareholders have put in {x}, and there is {x} less debt ahead of them. The business is the same.'],
];
const more = {
  'present-value': { name: 'Money now and money later', lesson: '3.4', rungs: [
    [1100, 50, (r) => {
      const A = 100 * int(r, 2, 60), C = 100 * int(r, 2, 60), rate = pick(r, [4, 5, 6, 8, 10, 12]), n = int(r, 2, 6), q = 1 + rate / 100; if (A === C) return null;
      return nums(`Money can earn ${rate}% a year. What will ${gbp(A)} put away today have grown to in ${n} years? And what is ${gbp(C)}, to be paid in ${n} years, worth today? Answer to the nearest pound.`, [['Grown to (£)', round(A * q ** n, 0), 1], ['Worth today (£)', round(C / q ** n, 0), 1]],
        [`Each year multiplies a balance by $${q}$. After ${n} years: $${A} \\times ${q}^{${n}} = ${X(A * q ** n, 2)}$.`, `Coming back divides by the same factor: $${C} / ${q}^{${n}} = ${X(C / q ** n, 2)}$.`, 'Multiplying carries money forward in time and dividing carries it back. Amounts at different dates cannot be added until one of the two has been done.']);
    }],
    [1250, 60, (r) => {
      const rate = pick(r, [5, 6, 8, 10, 12, 15]), q = 1 + rate / 100, base = 100 * int(r, 5, 40), ys = sample(r, [0, 1, 2, 3, 4, 5, 6], 4).sort((a, b) => a - b), O = ys.map((y) => { const amt = 10 * Math.round((base * q ** y * (1 + int(r, -12, 12) / 100)) / 10); return { y, amt, pv: amt / q ** y }; }), s = [...O].sort((a, b) => b.pv - a.pv);
      if (s[0].pv < 1.015 * s[1].pv || !distinct(O.map((o) => o.amt)) || (s[0].amt === Math.max(...O.map((o) => o.amt)) && r() < 0.6)) return null;
      const row = (o) => [gbp(o.amt), o.y ? `in ${yrs(o.y)}` : 'today'];
      return lettered(r, `Money can earn ${rate}% a year. Which of these four certain payments is worth the most today?`, ['Amount', 'Paid'], row(s[0]), s.slice(1).map(row), (L, rows) => [`Bring each one back to today by dividing by $${q}$ once for every year of waiting.`, rows.map((x, i) => `${ABCD[i]}: ${gbp(round(O.find((o) => gbp(o.amt) === x[0]).pv, 0))}`).join(', ') + '.', `${L} is worth the most today. A larger sum can be worth less once the wait is paid for.`]);
    }],
    [1300, 80, (r) => {
      const rate = pick(r, [5, 6, 8, 10, 12]), q = 1 + rate / 100, p = range(3, () => 10 * int(r, 5, 30)), pv = p[0] + p[1] / q + p[2] / q ** 2, A = 5 * Math.round((pv * (1 + int(r, -4, 4) / 100)) / 5); if (Math.abs(A - pv) < 1) return null;
      return nums(`A supplier offers two ways to pay, in £k. A: ${A} today. B: ${p[0]} today, ${p[1]} in one year and ${p[2]} in two years. Your money can earn ${rate}% a year. Find the present value of B, and how much dearer A is than B in today's money (negative if A is cheaper), to 1 decimal place.`, [['Present value of B (£k)', round(pv, 1), 0.15], ['A minus B (£k)', round(A - pv, 1), 0.15]],
        [`B in today's money: $${p[0]} + ${p[1]}/${q} + ${p[2]}/${q}^2 = ${p[0]} + ${X(p[1] / q, 2)} + ${X(p[2] / q ** 2, 2)} = ${X(pv, 2)}$.`, `A is paid today, so it is already in today's money: $${A} - ${X(pv, 2)} = ${X(A - pv, 1)}$.`, `${A > pv ? 'B' : 'A'} costs less. B's payments add up to ${sum(p)}, but the later ones weigh less than they look.`]);
    }],
    [1400, 45, (r) => {
      const rate = pick(r, [2, 3, 4, 6, 8, 9, 12]), q = 1 + rate / 100, d = pick(r, [1, 2, 3]), A = 100 * int(r, 1, 90), what = pick(r, ['A savings balance', 'A debt left unpaid', 'A fund', 'An unpaid tax bill']), t = (d * 72) / rate, simple = Math.round(((2 ** d - 1) * 100) / rate);
      return pickq(r, `${what} of ${gbp(A)} grows by ${rate}% a year, compounded yearly. Without a calculator, about how long until it reaches ${gbp(2 ** d * A)}?`, `About ${yrs(t)}`, [`About ${yrs(simple)}`, `About ${yrs(Math.round(t / 2))}`, `About ${yrs(2 * t)}`, `About ${yrs(Math.round(1.5 * t))}`],
        [`At $p$% a year, money doubles in about $72/p$ years: here $72/${rate} = ${72 / rate}$.`, d > 1 ? `${gbp(2 ** d * A)} is ${d} doublings of ${gbp(A)}, so about $${d} \\times ${72 / rate} = ${t}$ years.` : 'One doubling is all that is asked for.', `Check: $${q}^{${t}} = ${X(q ** t, 2)}$. Adding ${rate}% of the first balance each year, with no interest on the interest, would take ${simple} years, which is too long.`]);
    }],
    [1500, 70, (r) => {
      const base = int(r, 40, 120) / 10, n = int(r, 2, 10), O = [[1, 'once a year'], [4, 'every quarter'], [12, 'every month'], [0, 'continuously']].map(([mm, name]) => { const rate = round(base + int(r, -3, 3) / 10, 1); return { rate, name, eff: 100 * ((mm ? (1 + rate / 100 / mm) ** mm : Math.exp(rate / 100)) - 1) }; }), s = [...O].sort((a, b) => b.eff - a.eff);
      if (s[0].eff - s[1].eff < 0.04 || (s[0].rate === Math.max(...O.map((o) => o.rate)) && r() < 0.7)) return null; const row = (o) => [`${P(o.rate, 1)}%`, o.name];
      return lettered(r, `Four accounts quote these yearly rates. Which holds the most after ${yrs(n)}?`, ['Quoted rate', 'Interest is added'], row(s[0]), s.slice(1).map(row), (L, rows) => ['Turn each into what £1 gains in a year. Added $m$ times a year at rate $r$, £1 becomes $(1 + r/m)^m$. Added continuously, it becomes $e^r$.', rows.map((x, i) => `${ABCD[i]}: ${P(O.find((o) => o.name === x[1]).eff, 3)}%`).join(', ') + ' a year in effect.', `${L} grows fastest, so it is ahead after any number of years. A lower quoted rate can win when interest is added more often.`]);
    }],
    [1650, 80, (r) => {
      const imp = pick(r, [4, 5, 6, 8, 10, 12, 15, 20]), n = pick(r, [2, 2, 3, 4]), A = 100 * int(r, 5, 80), B = round(A * (1 + imp / 100) ** n, 0), simple = round(((B / A - 1) * 100) / n, 1), kk = pick(r, [imp - 3, imp - 2, imp - 1, imp + 1, imp + 2, imp + 3, Math.floor(simple), Math.ceil(simple)].filter((x) => x > 0 && x !== imp && x !== simple)), now = imp > kk, opt = (a, x) => `${a ? 'Pay now' : 'Pay later'}: waiting costs ${P(x, 1)}% a year`; if (simple - imp < 0.5) return null;
      return pickq(r, `A supplier will take ${gbp(A)} today or ${gbp(B)} in ${n} years. Your spare cash earns ${kk}% a year. Which is right?`, opt(now, imp), [opt(!now, imp), opt(now, simple), opt(!now, simple)],
        [`Waiting ${n} years turns ${fmt(A)} into ${fmt(B)}: a factor of $${B}/${A} = ${X(B / A, 4)}$.`, `Per year that is $${X(B / A, 4)}^{1/${n}} = ${X((B / A) ** (1 / n), 3)}$, so the delay costs ${imp}% a year, compounded. Dividing the whole rise by ${n} gives ${P(simple, 1)}%, which ignores the compounding.`, now ? `Your cash earns only ${kk}%, less than the delay costs. Pay now.` : `Your cash earns ${kk}%, more than the delay costs. Keep the cash working and pay later.`]);
    }],
  ] },
  'npv-irr': { name: 'Present value and internal rates', lesson: '3.1', rungs: [
    [1200, 60, (r) => {
      const rate = pick(r, [6, 8, 10, 12, 15]), q = 1 + rate / 100, n = pick(r, [3, 3, 4]), s = 10 * int(r, 2, 30), af = sum(range(n, (i) => 1 / q ** (i + 1))), c = 10 * Math.round((s * af * (1 + int(r, -8, 8) / 100)) / 10), v = s * af - c, what = pick(r, ['build servers', 'a packing machine', 'solar panels', 'a delivery van', 'insulation']); if (n * s <= c || Math.abs(v) < 2) return null;
      return nums(`A firm can spend ${k(c)} today on ${what} that will save ${k(s)} at the end of each of the next ${n} years. Money costs it ${rate}% a year. Find the total saved less the cost with no discounting, and the net present value (negative if it loses value), in £k to 1 decimal place.`, [['Undiscounted (£k)', n * s - c], ['Net present value (£k)', round(v, 1), 0.15]],
        [`With no discounting: $${n} \\times ${s} - ${c} = ${n * s - c}$.`, `In today's money the savings are $${range(n, (i) => `${s}/${q}${i ? `^${i + 1}` : ''}`).join(' + ')} = ${X(s * af, 2)}$.`, `Net present value: $${X(s * af, 2)} - ${c} = ${X(v, 1)}$.`, v > 0 ? 'It is still worth doing, but by much less than the raw total suggests.' : 'The raw total says yes and the discounted value says no. The discounted value is the one that counts.']);
    }],
    keep('npv-irr', 1350),
    [1450, 80, (r) => {
      const kc = pick(r, [8, 10, 12, 15]), q = 1 + kc / 100, mk = (c, up) => ({ c, up, back: (c * (100 + up)) / 100, npv: (c * (100 + up)) / 100 / q - c });
      const O = [mk(int(r, 1, 9), 5 * int(r, 8, 18)), mk(100 * int(r, 1, 9), kc + int(r, 6, 20)), mk(100 * int(r, 2, 9), kc - int(r, 1, 6)), mk(10 * int(r, 2, 9), kc + int(r, 3, 30))], s = [...O].sort((a, b) => b.npv - a.npv);
      if (s[0].npv < 1.1 * s[1].npv || s[0] === O[0] || O.some((o, i) => i && o.up >= O[0].up) || !O.every((o) => clean(o.back, 1)) || !distinct(O.map((o) => o.c))) return null; const row = (o) => [k(o.c), k(o.back)];
      return lettered(r, `You can take only one of these one-year projects, and your money would otherwise earn ${kc}% a year. Which leaves you richest?`, ['Costs today', 'Returns in a year'], row(s[0]), s.slice(1).map(row), (L, rows) => [`Value each in today's money: what comes back, divided by $${q}$, less the cost.`, rows.map((x, i) => { const o = O.find((y) => k(y.c) === x[0]); return `${ABCD[i]}: returns ${o.up}%, adds ${gbp(round(o.npv, 1))}k`; }).join('. ') + '.', `${L} adds the most wealth. The highest percentage return belongs to a tiny project, and a percentage cannot be spent.`]);
    }],
    [1500, 50, (r) => {
      const invest = r() < 0.5, r1 = pick(r, [4, 5, 6, 8, 10]), r2 = r1 + pick(r, [-3, -2, 2, 3, 4]), f = [10 * int(r, 10, 90), 10 * int(r, 2, 40), 10 * int(r, 2, 40), 10 * int(r, 2, 40)].map((x, i) => ((i === 0) === invest ? -x : x)), npv = (p) => sum(f.map((x, i) => x / (1 + p / 100) ** i)), v = round(npv(r1), 1), up = invest ? r2 < r1 : r2 > r1; if (Math.abs(v) < 1) return null;
      return pickq(r, `${invest ? 'A project costs money today and pays back later' : 'A contract pays an advance today and has costs later'}. The cash flows are in £k. At ${r1}% a year its net present value is ${P(v, 1)}. The rate ${r2 > r1 ? 'rises' : 'falls'} to ${r2}%. What happens to the net present value?`, up ? 'It rises' : 'It falls', [up ? 'It falls' : 'It rises', 'It stays the same', 'It depends on the size of the flows'],
        ['Only the later flows are divided by the rate. The flow today is not.', `A ${r2 > r1 ? 'higher' : 'lower'} rate makes every later flow count for ${r2 > r1 ? 'less' : 'more'}. Here the later flows are all ${invest ? 'money coming in' : 'money going out'}, so the total ${up ? 'rises' : 'falls'}.`, `Check: at ${r2}% it is ${P(npv(r2), 1)}, against ${P(v, 1)}.`, invest ? 'Paying first and collecting later is hurt by high rates.' : 'Collecting first and paying later is a kind of borrowing, so it is helped by high rates.'], table(['Year', 'Cash flow'], f.map((x, i) => [i || 'Today', P(x)])));
    }],
    [1600, 120, (r) => {
      const rate = pick(r, [5, 8, 10, 12, 20, 25]), q = 1 + rate / 100, s = range(3, () => 10 * int(r, 3, 40)), pvOk = sum(s.map((x, i) => x / q ** (i + 1))), c = 10 * Math.round((pvOk * (1 + int(r, -9, 9) / 100)) / 10), vOk = pvOk - c, tot = sum(s); if (Math.abs(vOk) < 2 || tot <= c) return null;
      const can = [1, 4, ...(vOk < 0 ? [5] : [])], why = { 1: 'Each further year of waiting divides by the rate factor once more.', 4: 'Money paid today is already in today\'s pounds.', 5: 'The decision rests on the discounted value, not on the raw total.' };
      return chainFlaw(r, `A machine costs ${c} today and saves ${s[0]}, ${s[1]} and ${s[2]} at the end of years 1, 2 and 3. Money costs ${rate}% a year. Should the firm buy it? Amounts are in £k.`, can, why, (bad) => {
        const a = round(s[0] / q, 1), b = round(bad === 1 ? s[1] / q : s[1] / q ** 2, 1), d = round(s[2] / q ** 3, 1), S = round(a + b + d, 1), v = round(S - (bad === 4 ? c / q : c), 1);
        return [`Year 1: $${s[0]} / ${q} = ${X(a)}$.`, bad === 1 ? `Year 2: $${s[1]} / ${q} = ${X(b)}$.` : `Year 2: $${s[1]} / ${q}^2 = ${X(b)}$.`, `Year 3: $${s[2]} / ${q}^3 = ${X(d)}$.`, `Together the savings are worth $${X(a)} + ${X(b)} + ${X(d)} = ${X(S)}$ today.`, bad === 4 ? `Less the cost, brought back a year: $${X(S)} - ${c}/${q} = ${X(v)}$.` : `Less the cost, which is paid today: $${X(S)} - ${c} = ${X(v)}$.`, bad === 5 ? `The savings add up to ${tot}, more than the cost of ${c}, so buy it.` : v > 0 ? 'That is positive, so buying it adds wealth.' : 'That is negative, so buying it destroys wealth.'];
      }, ['Savings in different years must be added up before they are discounted.', 'A positive value means the machine should not be bought.']);
    }],
    [1700, 100, (r) => {
      const irr = pick(r, [5, 10, 15, 20, 25, 30]), n = pick(r, [3, 4, 5]), s = 5 * int(r, 4, 90), af = (p) => sum(range(n, (i) => 1 / (1 + p / 100) ** (i + 1))), c = Math.round(s * af(irr)), xmax = { 5: 10, 10: 20, 15: 25, 20: 40, 25: 50, 30: 50 }[irr], v = (p) => s * af(p) - c, v0 = n * s - c; if (v(irr - 0.3) < 0 || v(irr + 0.3) > 0) return null;
      return nums(`The curve shows a project's net present value in £k (up) against the discount rate in percent (across). The project costs ${k(c)} today and then pays the same amount at the end of each of the next ${n} years. Find its internal rate of return, to the nearest percent, and the yearly payment in £k.`, [['Internal rate of return (%)', irr, 1], ['Yearly payment (£k)', s]],
        [`The internal rate of return is the rate at which the value is zero. The curve crosses zero at ${irr}%.`, `At a rate of 0% nothing is discounted, so the value there is the plain total: $${n} \\times \\text{payment} - ${c} = ${v0}$.`, `Payment: $(${v0} + ${c}) / ${n} = ${s}$.`, `Check: ${n} payments of ${s} discounted at ${irr}% come to ${X(s * af(irr), 1)}, the cost to the nearest thousand.`],
        { show: { plot: { x: [0, xmax], y: [Math.floor(v(xmax) / 10) * 10 - 10, Math.ceil(v0 / 10) * 10 + 10], curves: [range(41, (i) => [(i * xmax) / 40, round(v((i * xmax) / 40), 3)])], points: [[0, v0, String(v0)]] } } });
    }],
    [1800, 70, (r) => {
      const a = 5 * int(r, 1, 6), b = a + 5 * int(r, 2, 10), kk = pick(r, [a - 3, a - 2, a + 2, Math.round((a + b) / 2), b - 2, b + 3, b + 5].filter((x) => x > 0)), u = pick(r, [1, 2, 4, 5, 10]) * 100, A = u, B = (u * (200 + a + b)) / 100, C = (u * (100 + a) * (100 + b)) / 10000, inside = kk > a && kk < b, what = pick(r, ['A mine', 'A quarry', 'A wind farm', 'A landfill site', 'An oil well', 'A film set']); if (!clean(C, 1) || b > 70) return null;
      const opt = (yes, where) => `${yes ? 'Yes' : 'No'}: its value is ${yes ? 'positive' : 'negative'} ${where === 'in' ? `between ${a}% and ${b}%` : `outside ${a}% to ${b}%`}`;
      return pickq(r, `${what} costs ${k(A)} now, returns ${k(B)} after one year, and costs ${k(C)} to clean up after two. Its net present value is zero at ${a}% and at ${b}%. Money costs ${kk}% a year. Without discounting anything, decide: does it add wealth?`, opt(inside, inside ? 'in' : 'out'), [opt(!inside, inside ? 'in' : 'out'), opt(true, inside ? 'out' : 'in'), opt(false, inside ? 'out' : 'in')].filter((x) => x !== opt(inside, inside ? 'in' : 'out')),
        [`At a rate of 0% the value is just the total: $-${A} + ${X(B)} - ${X(C)} = ${X(B - A - C)}$, which is negative.`, `The value can change sign only where it is zero, at ${a}% and ${b}%. So it is negative below ${a}%, positive between the two, and negative again above ${b}%.`, `${kk}% lies ${inside ? 'between' : 'outside'} them, so the project ${inside ? 'adds' : 'destroys'} wealth.`, 'With two rates of return, asking whether "the return" beats the cost of money has no meaning. The sign of the value still does.']);
    }],
    keep('npv-irr', 1900),
  ] },
  'growth-and-value': { name: 'Growing cash flows', lesson: '3', rungs: [
    [1150, 45, (r) => {
      const ni = 10 * int(r, 5, 60), D = 10 * int(r, 1, 12), cap = 10 * int(r, 1, 20), wc = 5 * int(r, 1, 12), f = ni + D - cap - wc, what = pick(r, ['A bakery', 'A print shop', 'A brewery', 'A garage', 'A dairy']); if (D === cap || f <= 0) return null;
      return num([`${what}'s year, in £k. How much cash could the owner take out without shrinking the business (its free cash flow)?`, [['Net income', ni], ['Depreciation charged in reaching it', D], ['Spent on new equipment', cap], ['Extra stock bought and still held', wc]]], f, [`Depreciation was taken off profit, but no cash left for it: $${ni} + ${D} = ${ni + D}$.`, `Equipment and stock took real cash that profit does not show: $${ni + D} - ${cap} - ${wc} = ${f}$.`, 'Free cash flow is the operating cash flow less what is spent on equipment. It is the figure a valuation discounts, not net income.']);
    }],
    [1250, 50, (r) => {
      const R = pick(r, [4, 5, 6, 8, 10]), g = pick(r, [1, 2, 3]), C = 10 * int(r, 2, 60), who = pick(r, ['An endowment', 'A scholarship fund', 'A village trust', 'A prize fund']); if (g >= R - 1 || !clean((100 * C) / R, 0) || !clean((100 * C) / (R - g), 0)) return null;
      return nums(`${who} earns ${R}% a year on its money. How much must it hold to pay out ${k(C)} at the end of every year for ever? And how much if each payment must be ${g}% larger than the one before, starting from ${k(C)}? Answer in £k.`, [['Level payments (£k)', (100 * C) / R], ['Growing payments (£k)', (100 * C) / (R - g)]],
        [`Level: the interest alone must cover the payment. $${X(R / 100)} \\times V = ${C}$, so $V = ${C} / ${X(R / 100)} = ${X((100 * C) / R)}$.`, `Growing: the fund itself must grow ${g}% a year, so only $${R}\\% - ${g}\\% = ${R - g}\\%$ of it can be paid out. $V = ${C} / ${X((R - g) / 100)} = ${X((100 * C) / (R - g))}$.`, `Check the growing one: it earns $${X((C * R) / (R - g), 2)}$, pays out ${C}, and keeps $${X((C * g) / (R - g), 2)}$, which is ${g}% of itself.`]);
    }],
    [1450, 60, (r) => {
      const R = pick(r, [8, 9, 10, 12]), g = pick(r, [2, 3, 4, 5]), f = 10 * int(r, 2, 60), V = (f * (100 + g)) / (R - g); if (!clean(V, 1)) return null;
      return num(`A firm has just paid out this year's free cash flow of ${m(f)}. The cash flow grows ${g}% a year for ever, and investors require ${R}%. What is the firm worth now, in £m?`, V, [`The first payment still to come is next year's: $${f} \\times ${X(1 + g / 100)} = ${X(f * (1 + g / 100), 2)}$.`, `A stream that starts at $C$ next year and grows at rate $g$ is worth $C / (r - g)$: $${X(f * (1 + g / 100), 2)} / ${X((R - g) / 100)} = ${X(V, 1)}$.`, `Putting ${f} on top would value a stream that starts a year earlier than this one does.`], { near: 0.06 });
    }],
    [1500, 45, (r) => {
      const fits = r() < 0.5, R = fits ? pick(r, [8, 9, 10, 12]) : pick(r, [6, 7, 8, 9]), g = fits ? pick(r, [2, 3, 4]) : R + pick(r, [2, 3, 4, 5, 6]), f = 10 * int(r, 2, 90), V = (100 * f) / Math.abs(R - g), what = pick(r, ['an AI startup', 'a cloud firm', 'a payments firm', 'a games studio']), flat = (100 * f) / R, no = 'None: the formula does not apply'; if (!clean(V, 1)) return null;
      return pickq(r, `Next year ${what} will have ${m(f)} of free cash flow. A spreadsheet assumes it then grows ${g}% a year for ever, discounts it at $r = ${R}\\%$, and applies $C/(r - g)$. What value for the firm can be read from it?`, fits ? m(round(V, 1)) : no, [fits ? no : m(round(V, 1)), m(round(flat, 1)), m(round((V * (100 + g)) / 100, 1))],
        fits ? [`Each term of the stream is $(1+g)/(1+r) = ${X(1 + g / 100)}/${X(1 + R / 100)}$ of the one before. That is less than 1, so the sum settles.`, `$${f} / (${X(R / 100)} - ${X(g / 100)}) = ${X(V, 1)}$.`, `Here $C$ is already next year's cash flow, so it is not grown again. Without growth it would be $${f} / ${X(R / 100)} = ${X(flat, 1)}$.`]
          : [`The formula adds up a stream whose terms change by a factor $(1+g)/(1+r)$ each year. Here that is $${X(1 + g / 100)}/${X(1 + R / 100)}$, more than 1, so the terms grow and the sum has no limit.`, `The spreadsheet prints $${f} / (${X(R / 100)} - ${X(g / 100)}) = ${X(-V, 1)}$. That is not a valuation, and neither is ${X(V, 1)} with the sign dropped.`, 'No firm outgrows the whole economy for ever. Fast growth has to be forecast year by year, and a modest rate used only for the years after it has cooled.']);
    }],
    [1600, 90, (r) => {
      const R = pick(r, [8, 9, 10, 12]), g = pick(r, [2, 2.5, 3, 4]), T = pick(r, [4, 5]), F = 10 * int(r, 4, 40), S = 5 * Math.round((F * T * pick(r, [0.5, 0.55, 0.6, 0.65, 0.7])) / 5), q = 1 + R / 100, tv = (F * (100 + g)) / (R - g), pv = tv / q ** T, share = (100 * pv) / (pv + S);
      return nums(`An analyst forecasts ${T} years of free cash flow, worth ${m(S)} today in total. The cash flow of year ${T} is ${m(F)}, and after that she assumes growth of ${g}% a year for ever. The discount rate is ${R}%. What is everything after year ${T} worth today, in £m to 1 decimal place, and what percentage of her whole valuation is that?`, [['After year ' + T + ', today (£m)', round(pv, 1), Math.max(0.15, pv * 0.001)], ['Share of the total (%)', round(share, 1), 0.3]],
        [`Standing at year ${T}, the later years are worth $${F} \\times ${X(1 + g / 100)} / (${X(R / 100)} - ${X(g / 100)}) = ${X(tv, 2)}$.`, `That sum sits ${T} years away, so bring it back: $${X(tv, 2)} / ${q}^{${T}} = ${X(pv, 1)}$.`, `Share: $${X(pv, 1)} / (${X(pv, 1)} + ${S}) = ${X(share, 1)}\\%$.`, `${share > 50 ? 'Most' : 'A large part'} of the valuation rests on years nobody has forecast, and so on the one growth rate chosen for them.`]);
    }],
    keep('growth-and-value', 1650),
    [1750, 60, (r) => {
      const R = pick(r, [7, 8, 9, 10, 12]), g = pick(r, [2, 3, 4, 5]), gap = R - g, p = pick(r, [5, 10, 15, 20, 25, 30]), f = 10 * int(r, 2, 60), fall = 100 / (gap + 1); if (gap < 2 || Math.abs(fall - p) < 1.5) return null;
      const A = `The discount rate rises to ${R + 1}%`, B = `Growth slips to ${g - 1}%`, C = `Next year's cash flow comes in ${p}% lower`, both = 'The rate rise and the growth slip, equally', right = p > fall ? C : both;
      return pickq(r, `A firm is valued as next year's free cash flow of ${m(f)} over $r - g$, with $r = ${R}\\%$ and $g = ${g}\\%$. Which single piece of news would cut its value the most?`, right, [A, B, C, both].filter((x) => x !== right),
        [`Value: $${f} / ${X(gap / 100)} = ${X((100 * f) / gap, 1)}$. Only the gap $r - g = ${gap}$ points matters, not the two rates separately.`, `Either rate change widens the gap to ${gap + 1} points. The value becomes $${f} / ${X((gap + 1) / 100)} = ${X((100 * f) / (gap + 1), 1)}$, a fall of $1/${gap + 1} = ${X(fall, 1)}\\%$.`, `A ${p}% drop in the cash flow cuts the value by exactly ${p}%.`, p > fall ? 'Here the lost cash flow does more damage. The gap is wide enough that one point either way matters less.' : `One point on either rate does more damage than losing ${p}% of the cash flow. The narrower the gap, the more the valuation hangs on it.`]);
    }],
    [1800, 120, (r) => {
      const R = pick(r, [6, 8, 10, 12, 15]), g = pick(r, [1, 2, 3, 4, 5]), C = 10 * int(r, 2, 60), q = X(1 + R / 100), G = X(1 + g / 100); if (R - g < 3) return null;
      return orderq(`Put the lines in order to find what ${m(C)} next year, growing ${g}% a year for ever, is worth today at ${R}% a year.`, [
        `$V = \\dfrac{${C}}{${q}} + \\dfrac{${C} \\times ${G}}{${q}^2} + \\dfrac{${C} \\times ${G}^2}{${q}^3} + \\dots$`,
        `Multiply every term by $\\dfrac{${G}}{${q}}$: each term turns into the next one along.`,
        `So $\\dfrac{${G}}{${q}}V$ is the same sum without its first term.`,
        `Subtract: $V - \\dfrac{${G}}{${q}}V = \\dfrac{${C}}{${q}}$.`,
        `Multiply both sides by $${q}$: $(${q} - ${G})V = ${C}$.`,
        `$V = \\dfrac{${C}}{${X((R - g) / 100)}} = ${X((100 * C) / (R - g), 1)}$.`],
      ['Start by writing the sum out. Each term is the one before it times a fixed ratio.', 'Multiplying by that ratio shifts the whole sum along by one term, so subtracting leaves only the first term.', 'What is left is $V = C/(r - g)$: next year\'s cash flow over the gap between the two rates.']);
    }],
    keep('growth-and-value', 1850),
    [1950, 150, (r) => {
      const R = pick(r, [8, 9, 10, 12]), kk = pick(r, [6, 8, 10, 12, 15, 20, 25, 30]), g = pick(r, [2, 3, 4, 5]), N = 10 * int(r, 2, 60), p = pick(r, [10, 15, 20, 25]), k2 = kk - pick(r, [2, 3, 5]), v = (n, rr, gg, kx) => (n * (1 - gg / kx)) / ((rr - gg) / 100), V = v(N, R, g, kk); if (g >= kk - 1 || g >= k2 || R - g < 3) return null;
      const ch = [[`Next year's profit is ${p}% lower`, v(N * (1 - p / 100), R, g, kk)], [`Investors require ${R + 1}%, not ${R}%`, v(N, R + 1, g, kk)], [`Growth is ${g - 1}%, not ${g}%`, v(N, R, g - 1, kk)], [`New capital returns ${k2}%, not ${kk}%`, v(N, R, g, k2)]].map(([t, x]) => ({ t, fall: 100 * (1 - x / V) })), s = [...ch].sort((a, b) => b.fall - a.fall); if (s[0].fall - s[1].fall < 2) return null;
      return lettered(r, `A firm will earn ${m(N)} next year and grow ${g}% a year for ever. Growth uses up a share $g/k$ of profit, where $k = ${kk}\\%$ is the return on new capital. Investors require $r = ${R}\\%$, so it is worth $\\dfrac{${N}(1 - g/k)}{r - g}$. Which single change cuts that value the most?`, ['Change'], s[0].t, s.slice(1).map((x) => x.t),
        (L, rows) => [`Now: $${N} \\times ${X(1 - g / kk, 3)} / ${X((R - g) / 100)} = ${X(V, 1)}$.`, rows.map((t, i) => { const f = ch.find((c) => c.t === t).fall; return `${ABCD[i]}: ${Math.abs(f) < 0.05 ? 'no change' : f > 0 ? `down ${P(f, 1)}%` : `up ${P(-f, 1)}%`}`; }).join(', ') + '.', `Lower growth ${kk > R ? 'hurts, because new capital earns more than it costs' : kk < R ? 'helps here, because new capital earns less than it costs' : 'changes nothing here, because new capital earns exactly what it costs'}.`, s[0] === ch[1] ? `The gap $r - g$ is only ${R - g} points wide, so one point on the required return outweighs everything else.` : s[0] === ch[0] ? `Profit scales the value one for one. Here the gap $r - g$ is ${R - g} points wide, wide enough that a point on either rate matters less.` : s[0] === ch[3] ? `Growth of ${g}% already uses up $${g}/${kk}$ of profit. A lower return on new capital makes the same growth cost far more of the payout.` : 'Much of this firm\'s value comes from its growth, because its new capital earns far more than it costs.']);
    }],
    keep('growth-and-value', 2100),
  ] },
  'ev-bridge': { name: 'The business and the shares', lesson: '3.2', rungs: [
    [1150, 40, (r) => {
      const house = r() < 0.4, E = 10 * int(r, 5, 90), D = 10 * int(r, 2, 90), C = 5 * int(r, 1, 30); if (C >= E || E === D) return null;
      return num(house ? `A buyer pays the seller ${k(E)} for a rental house, takes over its mortgage of ${k(D)}, and finds ${k(C)} in cash in a safe that comes with it. What did the house itself cost, in £k?` : `A buyer pays ${m(E)} for all the shares of a firm, becomes responsible for its ${m(D)} of debt, and finds ${m(C)} of spare cash in its bank account. What did the business itself cost, in £m?`, E + D - C,
        [`The seller's cheque is only part of the price. The ${house ? 'mortgage' : 'debt'} still has to be paid by the new owner: $${E} + ${D} = ${E + D}$.`, `The cash found inside comes straight back: $${E + D} - ${C} = ${E + D - C}$.`, house ? 'Calling this a house that cost only the cheque to the seller would ignore who is still owed for most of it.' : 'This is the enterprise value: the price of the business itself, however it happens to be funded.']);
    }],
    [1300, 50, (r) => {
      const D = 10 * int(r, 1, 40), E = 10 * int(r, 5, 90), kd = pick(r, [3, 4, 5, 6]), ke = pick(r, [8, 9, 10, 12, 15]), w = (D * kd + E * ke) / (D + E); if (!clean(w, 2)) return null;
      return num(`A firm is funded by ${m(D)} of debt, which costs it ${kd}% a year after tax, and by shares worth ${m(E)}, whose holders require ${ke}%. What single rate should it use to discount cash flows that belong to both groups? Answer in percent.`, w,
        [`Debt is $${D} / ${D + E} = ${X(D / (D + E), 4)}$ of the funding and shares are the other $${X(E / (D + E), 4)}$.`, `Weight each cost by its share: $${X(D / (D + E), 4)} \\times ${kd} + ${X(E / (D + E), 4)} \\times ${ke} = ${X(w, 2)}$.`, 'This blend is the weighted average cost of capital. It is the right rate for cash flows measured before interest, because those have to satisfy lenders and shareholders alike.'], { unit: '%', near: 0.006 });
    }],
    [1350, 60, (r) => {
      const most = r() < 0.5, O = range(4, () => { const M = 10 * int(r, 5, 90), D = 10 * int(r, 0, 60), C = 10 * int(r, 0, 30); return { M, D, C, ev: M + D - C }; }), by = (f) => [...O].sort((a, b) => (most ? f(b) - f(a) : f(a) - f(b)))[0], best = by((o) => o.ev), cap = by((o) => o.M);
      if (!distinct(O.map((o) => o.ev)) || !distinct(O.map((o) => o.M)) || (cap === best && r() < 0.85)) return null; const row = (o) => [o.M, o.D, o.C];
      return lettered(r, `Amounts are in £m. Which firm's operating business would cost the ${most ? 'most' : 'least'} to buy outright?`, ['Market value of shares', 'Debt', 'Cash'], row(best), O.filter((o) => o !== best).map(row), (L, rows) => ['Buying a business means paying for the shares and taking on the debt, while the cash inside comes back to the buyer.', rows.map((x, i) => `${ABCD[i]}: $${x[0]} + ${x[1]} - ${x[2]} = ${x[0] + x[1] - x[2]}$`).join(', ') + '.', `${L} is the ${most ? 'dearest' : 'cheapest'} business.${cap === best ? '' : ' Ranking by the value of the shares alone picks a different firm.'}`]);
    }],
    [1450, 60, (r) => {
      const EV = 10 * int(r, 20, 200), D = 10 * int(r, 1, 60), Pf = 10 * int(r, 0, 10), C = 10 * int(r, 1, 40), S = 10 * int(r, 2, 40), p = (EV - D - Pf + C) / S; if (p < 0.5 || !clean(p, 2)) return null;
      return num(`A valuation of a firm's operations, from its cash flows before interest, comes to ${m(EV)}. The firm owes ${m(D)}${Pf ? `, has ${m(Pf)} of preferred shares that rank ahead of ordinary ones,` : ''} and holds ${m(C)} of spare cash. There are ${S}m ordinary shares. What is one worth, in pounds?`, p,
        [`The business belongs first to those who are owed money. Take them off: $${EV} - ${D}${Pf ? ` - ${Pf}` : ''} = ${EV - D - Pf}$.`, `The spare cash is not part of the operations and belongs to the shareholders too: $${EV - D - Pf} + ${C} = ${EV - D - Pf + C}$.`, `Per share: $${EV - D - Pf + C} / ${S} = ${X(p, 2)}$.`, 'This is the enterprise value sum run backwards, from the business to the shares.'], { near: 0.006 });
    }],
    [1500, 45, (r) => {
      const C = 10 * int(r, 5, 60), M = 10 * int(r, 3, 70), D = r() < 0.5 ? 0 : 10 * int(r, 1, 15), ev = M + D - C, what = pick(r, ['A drug developer', 'A games studio', 'A retailer', 'A satellite firm']); if (!ev || (ev > 0 && r() < 0.4)) return null;
      return pickq(r, `${what} has ${D ? `${m(D)} of debt` : 'no debt'} and ${m(C)} of spare cash in the bank. All of its shares together trade for ${m(M)}. What value is the market putting on its operations?`, m(ev), [m(-ev), m(M + C - D), m(M), m(M + D + C)],
        [`Whoever buys every share pays ${M}${D ? `, takes on debt of ${D},` : ''} and gets ${C} of cash.`, `Enterprise value: $${M} + ${D} - ${C} = ${ev}$.`, ev < 0 ? 'The shares have a positive price, yet the business that comes with the cash is priced below zero. Investors expect it to use up part of that cash.' : 'The cash explains only part of the price. The rest is what investors pay for the business itself.']);
    }],
    [1650, 80, (r) => {
      const M = 10 * int(r, 20, 90), D = 10 * int(r, 8, 40), C = 10 * int(r, 8, 30), x = 10 * int(r, 1, 7), [what, a, b, why] = pick(r, MOVES), put = (s) => s.replaceAll('{x}', m(x)), M2 = M + a * x, i = MOVES.findIndex((v) => v[0] === what), D2 = D + [-1, 1, 0, 0, 1, 0, -1][i] * x, C2 = C + [-1, 0, 1, -1, 1, 0, 0][i] * x;
      return nums(`A firm's shares are worth ${m(M)} in total. It has ${m(D)} of debt and ${m(C)} of cash. It ${put(what)}. If the shares are fairly priced before and after, find the change in the total value of the shares and the change in enterprise value, in £m. A fall is negative.`, [['Change in value of shares (£m)', a * x], ['Change in enterprise value (£m)', b * x]],
        [put(why), `Before: $${M} + ${D} - ${C} = ${M + D - C}$. After: $${M2} + ${D2} - ${C2} = ${M2 + D2 - C2}$.`, b ? 'Enterprise value moves only when the business itself changes.' : 'Enterprise value measures the business. Moving money between lenders, owners and the bank account does not change it.']);
    }],
  ] },
  multiples: { name: 'Enterprise value and earnings multiples', lesson: '3.3', rungs: [
    [1250, 45, (r) => {
      const e1 = int(r, 4, 120) / 20, pe = pick(r, [8, 10, 12, 12.5, 15, 16, 20, 25, 40]), p = round(e1 * pe, 4), e0 = round(e1 / pick(r, [1.2, 1.25, 1.5, 1.6, 2, 2.5]), 4); if (!clean(p, 2) || !clean(e0, 2) || !clean(p / e0, 2)) return null;
      return nums(`A share costs ${gbp(p)}. The firm earned ${gbp(e0)} a share over the last four quarters and is expected to earn ${gbp(e1)} over the next four. Find the trailing P/E, the forward P/E, and the forward earnings yield in percent, to 2 decimal places.`, [['Trailing P/E', round(p / e0, 2)], ['Forward P/E', pe], ['Earnings yield (%)', round(100 / pe, 2), 0.006]],
        [`Trailing: the price over what was earned, $${X(p)} / ${X(e0)} = ${X(p / e0, 2)}$.`, `Forward: the price over what is expected, $${X(p)} / ${e1} = ${pe}$.`, `The yield is the forward ratio turned upside down: $${e1} / ${X(p)} = ${X(100 / pe, 2)}\\%$. It can be set beside a bond yield, though earnings are far less certain than a bond's interest.`]);
    }],
    [1350, 60, (r) => {
      const avg = pick(r, [0.5, 1, 1.5, 2, 3]), shape = pick(r, [[0.4, 0.8, 1, 1.2, 1.6], [0.2, 0.6, 1, 1.4, 1.8], [0.5, 0.75, 1, 1.25, 1.5]]), e = [shape[2], shape[0], shape[1], shape[3], shape[4]].map((s) => round(s * avg, 3)), mult = pick(r, [4, 5, 6, 8]), p = round(e[4] * mult, 2), y0 = int(r, 2011, 2021), what = pick(r, ['A steel maker', 'A shipping line', 'A memory-chip maker', 'A fertiliser maker']); if (!clean(p / avg, 1) || !e.every((x) => clean(x, 2))) return null;
      return nums(`${what}'s earnings per share over one full cycle of its industry. The share costs ${gbp(p)} at the end of ${y0 + 4}. Find its P/E on the latest year, and on the average of the five years.`, [['P/E on the latest year', mult], ['P/E on the average', p / avg]],
        [`Latest year: $${X(p)} / ${X(e[4])} = ${mult}$.`, `Average: $(${e.map((x) => X(x)).join(' + ')}) / 5 = ${avg}$, so $${X(p)} / ${avg} = ${X(p / avg, 1)}$.`, `The latest year is the top of the cycle. A share can look cheap at ${mult} times peak earnings and be dear against what the firm earns in an ordinary year.`], table(['Year', 'Earnings per share'], e.map((x, i) => [String(y0 + i), gbp(x)])));
    }],
    [1400, 80, (r) => {
      const R = pick(r, [8, 10, 12]), roic = pick(r, [5, 6, 8, 10, 12, 15, 20, 25, 30]), b = pick(r, [20, 25, 30, 40, 50, 60]), E = int(r, 2, 80) / 4, g = (b * roic) / 100, f = (E * (100 - b)) / 100, p = round(f / ((R - g) / 100), 2); if (g > R - 2 || !clean(g, 1) || !clean((100 - b) / (R - g), 2)) return null;
      return nums(`A debt-free firm will earn ${gbp(E)} a share next year. It reinvests ${b}% of profit, at a return of ${roic}% on the new capital, and pays out the rest. Investors require ${R}%. Find its growth rate in percent, the share price in pounds, and the forward P/E.`, [['Growth (%)', g], ['Share price (£)', p, 0.006], ['Forward P/E', (100 - b) / (R - g), 0.006]],
        [`Reinvesting ${b}% of profit at ${roic}% adds $${X(b / 100)} \\times ${roic}\\% = ${X(g)}\\%$ to profit each year.`, `Paid out next year: $${E} \\times ${X(1 - b / 100)} = ${X(f)}$ a share.`, `Price: $${X(f)} / (${X(R / 100)} - ${X(g / 100)}) = ${X(p, 2)}$. P/E: $${X(p, 2)} / ${E} = ${X((100 - b) / (R - g), 2)}$.`, roic > R ? `With no growth the P/E would be $1/${X(R / 100)} = ${X(100 / R, 2)}$. Growth has raised it, because new capital earns more than investors require.` : roic < R ? `With no growth the P/E would be $1/${X(R / 100)} = ${X(100 / R, 2)}$. Growth has lowered it, because new capital earns less than investors require.` : `That is exactly $1/${X(R / 100)}$, the P/E of a firm that does not grow at all. Growth at a return equal to the required one is worth nothing.`]);
    }],
    [1450, 60, (r) => {
      const R = pick(r, [8, 9, 10, 12]), low = R - pick(r, [2, 3, 4]), highs = sample(r, [R, R + 2, R + 4, R + 6, R + 10, R + 15, R + 20], 3), bs = sample(r, [20, 25, 30, 40, 50, 60], 4), row = (kx, i) => [`${kx}%`, `${bs[i]}%`];
      return lettered(r, `Four firms earn the same profit, and investors require ${R}% from each. Which one would be worth more if it stopped reinvesting and paid all of its profit out?`, ['Return on new capital', 'Share of profit reinvested'], row(low, 0), highs.map((kx, i) => row(kx, i + 1)), (L) => [`A pound kept back earns the firm's return on new capital. A pound paid out can earn ${R}% elsewhere.`, `Only ${L} earns less than ${R}% on what it keeps back. Each pound it reinvests is worth $${low}/${R} = ${X(low / R, 2)}$ pounds to its owners.`, highs.includes(R) ? `The firm earning exactly ${R}% is worth the same either way.` : 'The other three earn more than investors require, so their reinvestment adds value.', 'Growth is worth having only when new capital earns more than investors require. How much is reinvested does not change which side of that line a firm is on.']);
    }],
    keep('multiples', 1500),
    [1550, 70, (r) => {
      const O = range(4, () => { const x = pick(r, [1, 1.5, 2, 3, 4, 5, 6, 8, 10, 12, 15, 20]), mg = pick(r, [2, 4, 5, 8, 10, 15, 20, 25, 30, 40]); return { x, mg, mult: (100 * x) / mg }; }), s = [...O].sort((a, b) => a.mult - b.mult); if (s[1].mult < 1.1 * s[0].mult || !distinct(O.map((o) => o.x)) || (s[0].x === Math.min(...O.map((o) => o.x)) && r() < 0.8)) return null;
      const row = (o) => [`${o.x}×`, `${o.mg}%`];
      return lettered(r, 'Four young firms make no profit yet, so each is priced as a multiple of its revenue. The second column is the share of revenue each should turn into cash once mature. Which is cheapest for the cash it should one day produce?', ['EV / Revenue', 'Mature cash margin'], row(s[0]), s.slice(1).map(row), (L, rows) => ['Divide the revenue multiple by the margin to get the price as a multiple of mature cash flow.', rows.map((x, i) => { const o = O.find((y) => `${y.x}×` === x[0]); return `${ABCD[i]}: $${o.x} / ${X(o.mg / 100)} = ${X(o.mult, 1)}$`; }).join(', ') + '.', `${L} is cheapest. A low multiple of revenue says little until the margin is known.`]);
    }],
    [1700, 100, (r) => {
      const eb = 10 * int(r, 2, 30), M = eb * pick(r, [1.5, 2, 2.5, 3, 4]), D = 10 * int(r, 5, 120), C = 10 * int(r, 1, 8), peer = pick(r, [6, 7, 8, 9, 10, 12]), ev = M + D - C, fair = peer * eb - D + C; if (!clean(ev / eb, 2) || fair <= 0 || Math.abs(fair - M) < 10) return null;
      return nums(`A screen shows a firm at only ${X(M / eb)}× "price to EBITDA": its shares are worth ${m(M)} against EBITDA of ${m(eb)}. It also has ${m(D)} of debt and ${m(C)} of cash. Similar businesses sell for ${peer}× EV/EBITDA. Find its true EV/EBITDA, and what all its shares would be worth if the business were priced like its peers, in £m.`, [['EV/EBITDA', ev / eb, 0.006], ['Shares at peer pricing (£m)', fair]],
        [`EBITDA is earned before interest, so it belongs to lenders and shareholders together. Set it against the value of both: $${M} + ${D} - ${C} = ${ev}$.`, `$${ev} / ${eb} = ${X(ev / eb, 2)}$, not ${X(M / eb)}.`, `At ${peer}× the business is worth $${peer} \\times ${eb} = ${peer * eb}$. Shares: $${peer * eb} - ${D} + ${C} = ${fair}$.`, fair < M ? `The shares looked cheap and are dear: they trade at ${M}, above the ${fair} that peer pricing gives.` : `The shares are cheap, but because the business trades at ${X(ev / eb, 2)}× against ${peer}×, not because of the ${X(M / eb)}× on the screen.`]);
    }],
    [1800, 110, (r) => {
      const t = pick(r, [20, 25]), dear = r() < 0.5, ebit = 10 * int(r, 2, 40), mult = pick(r, dear ? [16, 20, 25] : [6, 8, 10, 12.5]), niU = (ebit * (100 - t)) / 100, EV = niU * mult, i = pick(r, dear ? [8, 9, 10] : [4, 5, 6]), D = EV * pick(r, [0.2, 0.25, 0.4, 0.5]), cost = (i * (100 - t)) / 100, niL = niU - (D * cost) / 100, peL = (EV - D) / niL; if (!clean(EV, 0) || !clean(D, 0) || niL <= 0.2 * niU || Math.abs(peL - mult) < 0.3) return null;
      const lower = peL < mult, opt = (lo, same) => `Beta has the ${lo ? 'lower' : 'higher'} P/E, ${same ? `and its business is no ${lo ? 'cheaper' : 'dearer'}` : `so its business is ${lo ? 'cheaper' : 'dearer'}`}`;
      return pickq(r, `Alpha and Beta own identical businesses. Each business is worth ${m(EV)} and makes ${m(ebit)} before interest and tax, taxed at ${t}%. Alpha has no debt. Beta owes ${m(D)} at ${i}% interest. Neither holds spare cash and both are fairly priced. Which is true?`, opt(lower, true), [opt(!lower, true), opt(lower, false), opt(!lower, false)],
        [`Alpha: net income $${ebit} \\times ${X(1 - t / 100)} = ${X(niU)}$, shares worth ${X(EV)}, P/E ${mult}.`, `Beta: net income $(${ebit} - ${X((D * i) / 100)}) \\times ${X(1 - t / 100)} = ${X(niL, 2)}$. Its shares are worth $${X(EV)} - ${X(D)} = ${X(EV - D)}$, so its P/E is ${X(peL, 1)}.`, `Alpha's earnings yield is ${X(100 / mult, 2)}%. Beta's debt costs ${X(cost, 2)}% after tax, ${lower ? 'less' : 'more'} than that, so replacing shares with debt ${lower ? 'lowers' : 'raises'} the P/E.`, 'The businesses are identical, so neither is cheaper. P/E moves with borrowing. Enterprise value over an operating profit does not.']);
    }],
    keep('multiples', 1900),
  ] },
  'valuation-argument': { name: 'Find the bad step in a valuation', lesson: '3.3', rungs: [
    [1700, 130, (r) => {
      const f = 10 * int(r, 3, 30), R = pick(r, [9, 10, 12]), g = pick(r, [2, 3, 4]), D = 10 * int(r, 5, 40), C = 10 * int(r, 1, 20), S = 10 * int(r, 5, 40), o = 5 * int(r, 1, 8), Vok = (f * (100 + g)) / (R - g); if (!clean(Vok, 1) || Vok - D - C < 50 || (100 * f) / R - D + C < 20 || D === C) return null;
      const why = ['The flow just received must grow for a year before it is used.', 'A growing stream is divided by the rate minus the growth.', 'Cash flow before payments to lenders values the whole business, not the shares alone.', 'Spare cash belongs to the shareholders on top of the business.', 'The options will take a share of the equity, so they must be counted.'];
      return chainFlaw(r, `A company has just produced free cash flow of ${f}, before any payment to lenders. It will grow ${g}% a year for ever and the cost of capital is ${R}%. It has debt of ${D}, cash of ${C}, ${S}m shares, and ${o}m options that will certainly be exercised for almost nothing. What is a share worth? Amounts are in £m.`, [0, 1, 2, 3, 4], why, (bad) => {
        const f1 = bad === 0 ? f : f * (1 + g / 100), V = round(bad === 1 ? (100 * f1) / R : (100 * f1) / (R - g), 1), net = bad === 2 ? V : round(V - D, 1), eq = round(bad === 3 ? net - C : net + C, 1);
        return [bad === 0 ? `Next year's free cash flow is ${f}.` : `Next year's free cash flow is $${f} \\times ${X(1 + g / 100)} = ${X(f1, 2)}$.`,
          bad === 1 ? `Value of the business: $${X(f1, 2)} / ${X(R / 100)} = ${X(V)}$.` : `Value of the business: $${X(f1, 2)} / (${X(R / 100)} - ${X(g / 100)}) = ${X(V)}$.`,
          bad === 2 ? `The cash flow is the company's own, so ${X(V)} is the value of its shares. No debt comes off.` : `This belongs to lenders and shareholders together, so the debt comes off: $${X(V)} - ${D} = ${X(net)}$.`,
          bad === 3 ? `The cash is not part of the business, so it comes off too: $${X(net)} - ${C} = ${X(eq)}$.` : `The spare cash belongs to the shareholders as well: $${X(net)} + ${C} = ${X(eq)}$.`,
          bad === 4 ? `Per share: $${X(eq)} / ${S} = ${X(eq / S, 2)}$ pounds.` : `Per share: $${X(eq)} / (${S} + ${o}) = ${X(eq / (S + o), 2)}$ pounds.`];
      });
    }],
    [1950, 150, (r) => {
      const R = pick(r, [8, 10, 12]), kk = pick(r, [4, 5, 6, 8, 15, 20, 25, 30]), b = pick(r, [20, 25, 40, 50]), E = 10 * int(r, 2, 40), g = (b * kk) / 100; if (g > R - 3 || !clean(g, 1)) return null;
      const can = [1, 2, ...(kk < R ? [5] : [])], why = { 1: 'Profit that is reinvested cannot also be paid out.', 2: 'Next year\'s cash flow goes on top as it stands. Only a flow already received needs growing first.', 5: 'Growth adds value only when new capital earns more than investors require.' };
      return chainFlaw(r, `A debt-free firm will earn ${E} next year. It reinvests ${b}% of profit at a return of ${kk}% and pays out the rest. Investors require ${R}%. Is its growth worth having? Amounts are in £m.`, can, why, (bad) => {
        const F = bad === 1 ? E : (E * (100 - b)) / 100, V = round(((bad === 2 ? F * (1 + g / 100) : F) * 100) / (R - g), 1), V0 = round((100 * E) / R, 1);
        return [`Growth: $${X(b / 100)} \\times ${kk}\\% = ${X(g)}\\%$ a year.`,
          bad === 1 ? `Free cash flow next year is the profit, ${E}.` : `Free cash flow next year is what is not reinvested: $${E} \\times ${X(1 - b / 100)} = ${X(F, 2)}$.`,
          bad === 2 ? `Value: $${X(F, 2)} \\times ${X(1 + g / 100)} / (${X(R / 100)} - ${X(g / 100)}) = ${X(V)}$.` : `Value: $${X(F, 2)} / (${X(R / 100)} - ${X(g / 100)}) = ${X(V)}$.`,
          `That is $${X(V)} / ${E} = ${X(V / E, 1)}$ times next year's profit.`,
          `With no reinvestment it would pay out all ${E} and be worth $${E} / ${X(R / 100)} = ${X(V0)}$.`,
          bad === 5 ? `Profit grows ${X(g)}% a year instead of standing still, so the growth is worth having.` : V > V0 ? `${X(V)} is more than ${X(V0)}, so the growth is worth having.` : V < V0 ? `${X(V)} is less than ${X(V0)}, so the firm would be worth more without its growth.` : 'The two are equal, so the growth adds nothing.'];
      }, ['The return on new capital must be taken off the required return.', 'A firm that reinvests pays out more, not less.'], { clash: [[1, 5]] });
    }],
  ] },
};
export default { n: old.n, title: old.title, skills: ['present-value', 'npv-irr', 'growth-and-value', 'ev-bridge', 'multiples', 'valuation-argument'].map((id) => ({ id, ...more[id] })) };
