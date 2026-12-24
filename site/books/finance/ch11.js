import { int, pick, fmt, shuffle, sample, round, choices, P, X, big, gbp, sum, clean, range, distinct, num, nums, table, par, flawed, PLACES, clock } from './kit.js';

const PA = 12570, B1 = 50270, B2 = 125140;
const taxOn = (y) => { const pa = Math.max(0, PA - Math.max(0, y - 100000) / 2), t = Math.max(0, y - pa); return 0.2 * Math.min(t, 37700) + 0.4 * Math.max(0, Math.min(t, B2) - 37700) + 0.45 * Math.max(0, t - B2); };
const niOn = (y) => 0.08 * Math.max(0, Math.min(y, B1) - PA) + 0.02 * Math.max(0, y - B1);
const RATES = table(['Rule', 'Amount'], [['Tax-free allowance', '£12,570'], ['Next £37,700', '20%'], ['Taxable, £37,700 to £125,140', '40%'], ['Taxable above £125,140', '45%'], ['Income over £100,000', 'allowance falls £1 per £2'], ['NI, pay £12,570 to £50,270', '8%'], ['NI, pay above £50,270', '2%']]);
export default { n: 11, title: 'UK personal finance and tax', skills: [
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
