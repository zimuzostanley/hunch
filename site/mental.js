// Mental maths, chapter by chapter: each skill climbs from easy to hard, and
// every method shown is one you can do in your head.
import { fmt as f, int, pick } from './easy.js';
import { endless } from './endless.js';

const n4 = (x) => String(Math.round(x * 1e4) / 1e4).replace('-', '−'), cash = (x) => `£${Number.isInteger(x) ? f(x) : x.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const r2 = (x) => Math.round(x * 100) / 100;
const q = (ask, answer, steps, more) => ({ ask, answer: r2(answer), steps, ...more });
const say = (ask, answer, steps, more) => q(ask, answer, steps, { wordy: true, ...more });

/** Fill up to the next round number, then add what's left. */
const fill = (a, b, to = 100) => { const up = to - (a % to); return [`${f(a)} needs ${f(up)} to reach ${f(a + up)}`, `Take that from ${f(b)}: ${f(b)} − ${f(up)} = ${f(b - up)}`, `${f(a + up)} + ${f(b - up)} = ${f(a + b)}`]; };
/** Hundreds, then tens, then ones, keeping one running total. */
const across = (a, b) => { let t = a; const out = []; for (const p of [1000, 100, 10, 1]) { const d = Math.floor((b % (p * 10)) / p) * p; if (d) { out.push(`${f(t)} + ${f(d)} = ${f(t + d)}`); t += d; } } return out; };
const upTo = (a, b) => { const h = b < 100 ? 10 : 100, m = Math.ceil(b / h) * h; return m === b || m > a ? [`Count up from ${f(b)} to ${f(a)}: ${f(a - b)}`] : [`Count up from ${f(b)}. To ${f(m)} is ${f(m - b)}`, `From ${f(m)} to ${f(a)} is ${f(a - m)}`, `${f(m - b)} + ${f(a - m)} = ${f(a - b)}`]; };
const grow = (p, rate, years) => { let t = p; const out = []; for (let i = 1; i <= years; i++) { const add = r2((t * rate) / 100); out.push(`Year ${i}: ${rate}% of ${cash(t)} is ${cash(add)}, making ${cash(r2(t + add))}`); t = r2(t + add); } return out; };

const CH = ['Adding and taking away', 'Multiplying and dividing', 'Fractions', 'Percentages', 'Compounding', 'Estimating'];
// [chapter, id, name, [[rating, seconds, make]], lesson]
const set = [
  [1, 'add', 'Adding past the hundred', [
    [950, 6, (r) => { const a = int(r, 26, 79), b = int(r, 14, 68); return a % 10 + b % 10 > 10 && a + b < 100 && a % 10 ? q(`${a} + ${b}`, a + b, fill(a, b, 10)) : null; }],
    [1080, 7, (r) => { const a = 10 * int(r, 15, 68), b = int(r, 32, 98), up = 100 - (a % 100); return a % 100 && b > up && b % 10 ? q(`${a} + ${b}`, a + b, fill(a, b)) : null; }],
    [1220, 8, (r) => { const a = int(r, 146, 879), b = int(r, 36, 97), up = 100 - (a % 100); return a % 10 && b > up + 3 && a % 10 + b % 10 > 10 ? q(`${a} + ${b}`, a + b, fill(a, b)) : null; }],
    [1400, 11, (r) => { const a = int(r, 256, 879), b = int(r, 146, 678); return a % 10 + b % 10 > 10 && a % 100 + b % 100 > 110 ? q(`${a} + ${b}`, a + b, across(a, b)) : null; }],
    [1620, 15, (r) => { const a = int(r, 2256, 7879), b = int(r, 1146, 4678); return a % 10 + b % 10 > 10 && a % 100 + b % 100 > 110 ? q(`${f(a)} + ${f(b)}`, a + b, across(a, b)) : null; }],
  ], 1],
  [1, 'near-add', 'Add too much, then give it back', [
    [1000, 6, (r) => { const a = int(r, 124, 689), d = int(r, 1, 3), b = 100 - d; return a % 10 > 3 ? q(`${a} + ${b}`, a + b, [`${b} is 100 less ${d}`, `${a} + 100 = ${a + 100}`, `${a + 100} − ${d} = ${a + b}`]) : null; }],
    [1200, 8, (r) => { const a = int(r, 236, 889), d = int(r, 1, 4), h = 100 * int(r, 2, 6), b = h - d; return q(`${a} + ${b}`, a + b, [`${b} is ${h} less ${d}`, `${a} + ${h} = ${f(a + h)}`, `${f(a + h)} − ${d} = ${f(a + b)}`]); }],
    [1420, 10, (r) => { const a = int(r, 2236, 7889), d = int(r, 2, 15), h = 1000 * int(r, 1, 6), b = h - d; return q(`${f(a)} + ${f(b)}`, a + b, [`${f(b)} is ${f(h)} less ${d}`, `${f(a)} + ${f(h)} = ${f(a + h)}`, `${f(a + h)} − ${d} = ${f(a + b)}`]); }],
  ], 1],
  [1, 'take', 'Take away by counting up', [
    [1000, 7, (r) => { const a = int(r, 52, 96), b = int(r, 17, 68); return a - b > 11 && a % 10 < b % 10 ? q(`${a} − ${b}`, a - b, upTo(a, b)) : null; }],
    [1150, 8, (r) => { const a = 10 * int(r, 23, 89), b = int(r, 46, 189); return b % 10 && a - b > 60 && a % 100 < b % 100 && Math.ceil(b / 100) * 100 < a ? q(`${a} − ${b}`, a - b, upTo(a, b)) : null; }],
    [1330, 10, (r) => { const a = int(r, 412, 943), b = int(r, 156, 689); return a - b > 110 && a % 100 < b % 100 && a % 10 < b % 10 ? q(`${a} − ${b}`, a - b, upTo(a, b)) : null; }],
    [1560, 14, (r) => { const a = int(r, 2012, 7843), b = int(r, 567, 1889); return a % 100 < b % 100 && a % 10 < b % 10 ? q(`${f(a)} − ${f(b)}`, a - b, upTo(a, b)) : null; }],
  ], 1],
  [1, 'change', 'Change from a note', [
    [1050, 7, (r) => { const n = pick(r, [10, 20]), c = 5 * int(r, 45, n * 20 - 25); return c % 100 ? change(n, c) : null; }],
    [1250, 9, (r) => { const n = pick(r, [20, 50]), c = int(r, 320, n * 100 - 150); return c % 10 ? change(n, c) : null; }],
    [1450, 12, (r) => { const n = pick(r, [100, 200]), c = int(r, 1320, n * 100 - 1250); return c % 10 ? change(n, c) : null; }],
  ], 1],
  [1, 'string', 'Strings that pair up', [
    [1130, 11, (r) => { const a = int(r, 21, 78), c = int(r, 12, 67); return a % 10 && c % 10 ? pairs([a, c, 100 - a], a, c) : null; }],
    [1350, 14, (r) => { const a = int(r, 21, 78), b = int(r, 21, 78); return a % 10 && b % 10 && a !== b && a + b !== 100 ? q(`${a} + ${b} + ${100 - a} + ${100 - b + 7}`, 207, [`${a} + ${100 - a} = 100`, `${b} + ${107 - b} = 107`, '100 + 107 = 207'].map((x) => x)) : null; }],
    [1580, 18, (r) => { const v = Array.from({ length: 5 }, () => int(r, 23, 89)), t = v.reduce((x, y) => x + y, 0), tens = v.reduce((x, y) => x + y - (y % 10), 0); return q(v.join(' + '), t, [`Tens first: ${v.map((x) => x - (x % 10)).join(' + ')} = ${tens}`, `Then the ones: ${v.map((x) => x % 10).join(' + ')} = ${t - tens}`, `${tens} + ${t - tens} = ${t}`]); }],
  ], 1],
  [1, 'decimals', 'Adding prices', [
    [1120, 9, (r) => { const a = int(r, 125, 895), b = int(r, 115, 695); return a % 10 && (a % 100) + (b % 100) > 100 ? price([a, b]) : null; }],
    [1380, 14, (r) => price(Array.from({ length: 3 }, () => 100 * int(r, 2, 14) - pick(r, [1, 5, 1])))],
    [1550, 18, (r) => { const v = Array.from({ length: 3 }, () => int(r, 215, 1895)); return v.every((x) => x % 10) ? price(v) : null; }],
  ]],
  [2, 'halve', 'Halve one, double the other', [
    [1120, 8, (r) => { const a = pick(r, [15, 25, 35, 45]), b = 2 * int(r, 6, 19); return halve(a, b); }],
    [1320, 11, (r) => halve(5 * (2 * int(r, 5, 13) + 1), pick(r, [12, 14, 16, 18, 22, 24]))],
    [1520, 14, (r) => halve(5 * (2 * int(r, 12, 28) + 1), 2 * int(r, 16, 34))],
    [1720, 18, (r) => halve(5 * (2 * int(r, 12, 60) + 1), 2 * int(r, 17, 49))],
  ]],
  [2, 'nearly', 'Next door to a round number', [
    [1120, 8, (r) => next(int(r, 6, 24), pick(r, [19, 21, 29, 31]))],
    [1300, 10, (r) => next(int(r, 13, 78), pick(r, [99, 101, 98]))],
    [1500, 13, (r) => next(int(r, 23, 78), pick(r, [49, 51, 199, 201, 299]))],
    [1700, 17, (r) => next(int(r, 23, 98), pick(r, [98, 102, 198, 202, 298, 299, 301, 302, 398, 399, 401, 402, 498, 499, 501]))],
  ], 2],
  [2, 'quarters', '×25, ×50 and ×125', [
    [1080, 7, (r) => { const a = 2 * int(r, 8, 199); return q(`${a} × 50`, a * 50, ['50 is half of 100', `Half of ${a} is ${a / 2}`, `${a / 2} × 100 = ${f(a * 50)}`]); }],
    [1260, 9, (r) => { const a = 4 * int(r, 6, 119); return q(`${a} × 25`, a * 25, ['25 is a quarter of 100', `${a} ÷ 4 = ${a / 4}`, `${a / 4} × 100 = ${f(a * 25)}`]); }],
    [1470, 11, (r) => { const a = 8 * int(r, 3, 118); return q(`${a} × 125`, a * 125, ['125 is an eighth of 1,000', `${a} ÷ 8 = ${a / 8}`, `${a / 8} × 1,000 = ${f(a * 125)}`]); }],
    [1640, 14, (r) => { const a = int(r, 31, 798); return a % 4 ? q(`${a} × 25`, a * 25, ['25 is a quarter of 100', `${a} ÷ 4 = ${n4(a / 4)}`, `${n4(a / 4)} × 100 = ${f(a * 25)}`]) : null; }],
  ]],
  [2, 'square', 'Square any number', [
    [1250, 10, (r) => { const n = int(r, 13, 63), m = Math.round(n / 10) * 10, d = Math.abs(n - m); return d ? square(n, m, d) : null; }],
    [1480, 13, (r) => { const n = int(r, 51, 98), m = Math.round(n / 10) * 10, d = Math.abs(n - m); return d ? square(n, m, d) : null; }],
    [1780, 18, (r) => { const n = pick(r, [int(r, 101, 119), int(r, 188, 212), int(r, 289, 311)]), m = Math.round(n / 100) * 100, d = Math.abs(n - m); return d ? square(n, m, d) : null; }],
    [2050, 30, (r) => { const n = int(r, 121, 989), m = Math.round(n / 10) * 10, d = Math.abs(n - m); return d ? square(n, m, d) : null; }],
  ], 2],
  [2, 'share', 'Dividing in easy pieces', [
    [1080, 7, (r) => { const a = 5 * int(r, 23, 198); return a % 10 ? q(`${a} ÷ 5`, a / 5, [`Dividing by 5 is doubling, then dividing by 10`, `${a} × 2 = ${a * 2}`, `${f(a * 2)} ÷ 10 = ${a / 5}`]) : null; }],
    [1280, 10, (r) => { const d = int(r, 6, 9), n = int(r, 13, 38); return n % 10 ? chunk(n * d, d) : null; }],
    [1480, 13, (r) => { const d = int(r, 6, 9), n = int(r, 43, 148); return n % 10 ? chunk(n * d, d) : null; }],
    [1720, 18, (r) => { const d = int(r, 12, 19), n = int(r, 23, 98); return n % 10 ? chunk(n * d, d) : null; }],
  ]],
  [2, 'point', 'Where the decimal point goes', [
    [1120, 8, (r) => { const a = int(r, 3, 9), b = int(r, 3, 9); return q(`0.${a} × 0.${b}`, (a * b) / 100, [`${a} × ${b} = ${a * b}`, `One place in each number, so two in the answer: ${n4((a * b) / 100)}`]); }],
    [1330, 10, (r) => { const n = int(r, 3, 19), d = int(r, 2, 9); return n % 10 ? q(`${n * d} ÷ 0.${d}`, n * 10, [`Make both ten times bigger: ${n * d * 10} ÷ ${d}`, `That’s ${n * 10}`]) : null; }],
    [1520, 13, (r) => { const a = int(r, 12, 48), b = int(r, 3, 9) * 5; return a % 10 && b % 10 ? q(`${n4(a / 10)} × ${n4(b / 10)}`, (a * b) / 100, [`${a} × ${b} = ${f(a * b)}`, `One place in each number, so two in the answer: ${n4((a * b) / 100)}`]) : null; }],
    [1720, 18, (r) => { const n = int(r, 12, 98), d = int(r, 12, 49); return n % 10 && d % 10 ? q(`${n4((n * d) / 10)} ÷ ${n4(d / 10)}`, n, [`Make both ten times bigger: ${n * d} ÷ ${d}`, `That’s ${n}, because ${n} × ${d} = ${f(n * d)}`]) : null; }],
  ]],
  [2, 'chain', 'Keep a running answer', [
    [1230, 12, (r) => { const a = int(r, 6, 19), b = int(r, 3, 9), c = int(r, 13, 58); return a * b > c + 5 ? q(`${a} × ${b} − ${c}`, a * b - c, [`${a} × ${b} = ${a * b}`, `${a * b} − ${c} = ${a * b - c}`]) : null; }],
    [1430, 16, (r) => { const a = int(r, 12, 29), b = int(r, 4, 9), d = int(r, 3, 8), x = int(r, 11, 48), c = a * b - d * x; return c > 5 && c < 90 && c % 10 ? q(`(${a} × ${b} − ${c}) ÷ ${d}`, x, [`${a} × ${b} = ${a * b}`, `${a * b} − ${c} = ${d * x}`, `${d * x} ÷ ${d} = ${x}`]) : null; }],
    [1680, 22, (r) => { const a = int(r, 13, 29), b = int(r, 6, 9), c = int(r, 12, 28), d = int(r, 6, 9); return a !== c && a % 10 && c % 10 ? q(`${a} × ${b} + ${c} × ${d}`, a * b + c * d, [`${a} × ${b} = ${a * b}`, `Hold ${a * b}. ${c} × ${d} = ${c * d}`, `${a * b} + ${c * d} = ${a * b + c * d}`]) : null; }],
  ]],
  [3, 'as-percent', 'Fractions as percentages', [
    [1050, 6, (r) => { const [a, b] = pick(r, [[1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [3, 10], [7, 10], [1, 2]]); return asPct(a, b); }],
    [1220, 8, (r) => { const b = pick(r, [8, 20, 25]), a = int(r, 1, b - 1); return a % 2 && a % 5 ? asPct(a, b) : null; }],
    [1450, 11, (r) => { const b = pick(r, [40, 16, 80]), a = int(r, 3, b - 1); return a % 2 && a % 5 ? asPct(a, b) : null; }],
    [1650, 15, (r) => { const b = int(r, 7, 48), a = int(r, 2, b - 1), one = r2(100 / b); return b % 5 && gcd(a, b) === 1 ? q(`${a}/${b} as a percentage, to within 1`, (100 * a) / b, [`1/${b} is 100 ÷ ${b}, about ${n4(one)}%`, `${a} × ${n4(one)} is about ${n4(r2(a * one))}`], { unit: '%', near: 1 }) : null; }],
  ]],
  [4, 'what-percent', 'What percentage is it?', [
    [1130, 9, (r) => whatPct(5 * int(r, 1, 19), 20 * int(r, 1, 9))],
    [1330, 12, (r) => { const p = pick(r, [15, 35, 45, 55, 65, 85, 12, 24, 36]); return whatPct(p, 100 * int(r, 2, 9) / pick(r, [1, 2])); }],
    [1560, 15, (r) => whatPct(pick(r, [37.5, 62.5, 87.5, 12.5, 17.5, 22.5]), 40 * int(r, 3, 18))],
    [1720, 20, (r) => { const p = int(r, 3, 97); return p % 5 ? whatPct(p, 50 * int(r, 3, 60)) : null; }],
  ]],
  [4, 'moved', 'How much did it move?', [
    [1200, 10, (r) => moved(20 * int(r, 2, 12), pick(r, [10, 20, 25, 50, -10, -20, -25]))],
    [1420, 13, (r) => moved(20 * int(r, 4, 24), pick(r, [15, 35, 45, -15, -35, -45, 5, -5]))],
    [1650, 16, (r) => moved(40 * int(r, 4, 24), pick(r, [12.5, 37.5, 62.5, -12.5, -37.5, 17.5, -22.5]))],
    [1820, 22, (r) => { const p = int(r, 3, 48) * pick(r, [1, -1]); return p % 5 ? moved(50 * int(r, 3, 48), p) : null; }],
  ]],
  [4, 'chained', 'Up, then down', [
    [1300, 13, (r) => chained(10 * int(r, 1, 7), -10 * int(r, 1, 6))],
    [1500, 16, (r) => chained(pick(r, [15, 20, 25, 40, 60, 80]), pick(r, [-5, -15, -20, -25, -30, -35, -40, -45]))],
    [1720, 20, (r) => { const [a, b, c] = [pick(r, [10, 20, 30, 50]), pick(r, [-10, -20, -40, -50]), pick(r, [10, 20, 40, 50])], t = (1 + a / 100) * (1 + b / 100) * (1 + c / 100); return say(`A price goes ${a}% up, then ${-b}% down, then ${c}% up. What’s the overall change, in percent?`, (t - 1) * 100, [`Multiply the steps: ${n4(1 + a / 100)} × ${n4(1 + b / 100)} × ${n4(1 + c / 100)}`, `The first two make ${n4((1 + a / 100) * (1 + b / 100))}, and all three ${n4(t)}`, `So that’s ${n4((t - 1) * 100)}%`], { unit: '%' }); }],
    [1930, 26, (r) => chained(int(r, 5, 60), -int(r, 5, 60))],
  ], 4],
  [5, 'years', 'Interest, year by year', [
    [1150, 14, (r) => years(100 * int(r, 2, 60), 10, 2)], [1330, 18, (r) => years(200 * int(r, 2, 48), 5, 2)],
    [1520, 26, (r) => years(500 * int(r, 2, 24), pick(r, [10, 20]), 3)], [1700, 28, (r) => years(1000 * int(r, 2, 9), pick(r, [3, 4, 6, 7, 8]), 2)],
    [1880, 38, (r) => years(100 * int(r, 11, 98), int(r, 2, 12), 2)],
  ], 5],
  [5, 'on-top', 'The interest on the interest', [
    [1320, 15, (r) => onTop(100 * int(r, 4, 80), 10)], [1540, 19, (r) => onTop(1000 * int(r, 2, 12), pick(r, [3, 4, 5, 6, 8]))],
    [1720, 24, (r) => onTop(100 * int(r, 11, 98), int(r, 3, 12))],
  ], 5],
  [5, 'rule72', 'The rule of 72', [
    [1130, 9, (r) => { const p = pick(r, [2, 3, 4, 6, 8, 9, 12]); return say(`Money grows ${p}% a year. Using the rule of 72, about how many years does it take to double?`, 72 / p, [`72 ÷ ${p} = ${72 / p}`, `Really it’s ${n4(Math.round((Math.log(2) / Math.log(1 + p / 100)) * 10) / 10)}, so the rule is close`], { unit: 'years' }); }],
    [1300, 11, (r) => { const t = pick(r, [6, 8, 9, 12, 18, 24, 36]); return say(`Prices doubled in ${t} years. Using the rule of 72, about what percentage a year is that?`, 72 / t, ['The rule works both ways: 72 over the years gives the rate', `72 ÷ ${t} = ${72 / t}`], { unit: '%' }); }],
    [1520, 16, (r) => { const p = pick(r, [2, 3, 4, 6, 8, 9, 12]), k = int(r, 2, 4); return say(`Money grows ${p}% a year for ${(72 / p) * k} years. Using the rule of 72, about how many times bigger does it get?`, 2 ** k, [`It doubles about every ${72 / p} years`, `${(72 / p) * k} ÷ ${72 / p} = ${k} doublings`, `2${'⁰¹²³⁴'[k]} = ${2 ** k}`], { unit: 'times' }); }],
  ], '5.2'],
  [5, 'undo-loss', 'Climbing back from a loss', [
    [1250, 11, (r) => back(pick(r, [20, 50]))], [1480, 14, (r) => back(pick(r, [60, 75, 80, 90, 37.5]))],
  ], 4],
  [5, 'more-often', 'Paid in more often', [
    [1380, 15, (r) => { const h = pick(r, [5, 10, 20, 15]); return say(`Interest of ${h}% is added every half year. How much is that over a whole year, in percent?`, ((1 + h / 100) ** 2 - 1) * 100, [`Twice ${h}% is ${2 * h}%`, `The first ${h}% earns ${h}% too: ${n4((h * h) / 100)}%`, `${2 * h} + ${n4((h * h) / 100)} = ${n4(2 * h + (h * h) / 100)}`], { unit: '%' }); }],
    [1600, 20, (r) => { const m = pick(r, [1, 2, 3]), p = 1000 * int(r, 1, 9); return say(`${cash(p)} grows ${m}% a month. What is it after 2 months, in pounds?`, p * (1 + m / 100) ** 2, [`Two lots of ${m}% on ${cash(p)}: ${cash((p * 2 * m) / 100)}`, `Plus ${m}% of the first lot: ${cash((p * m * m) / 1e4)}`, `Altogether ${cash(r2(p * (1 + m / 100) ** 2))}`]); }],
    [1740, 24, (r) => { const m = int(r, 1, 9), p = 100 * int(r, 11, 98); return say(`${cash(p)} grows ${m}% a month. What is it after 2 months, in pounds?`, p * (1 + m / 100) ** 2, [`Two lots of ${m}% on ${cash(p)}: ${cash((p * 2 * m) / 100)}`, `Plus ${m}% of the first lot: ${cash((p * m * m) / 1e4)}`, `Altogether ${cash(r2(p * (1 + m / 100) ** 2))}`]); }],
    [1820, 26, (r) => { const h = pick(r, [2, 3, 4, 5]), t = ((1 + h / 100) ** 4 - 1) * 100; return say(`Interest of ${h}% is added every quarter. What does it come to over a year, in percent? Get within 0.1.`, t, [`Four lots of ${h}% is ${4 * h}%`, `There are 6 pairs, and each pair adds ${h}% of ${h}%: 6 × ${n4((h * h) / 100)} = ${n4((6 * h * h) / 100)}`, `${4 * h} + ${n4((6 * h * h) / 100)} = ${n4(4 * h + (6 * h * h) / 100)}, and exactly ${n4(r2(t))}`], { unit: '%', near: 0.1 }); }],
  ], 5],
  [5, 'part-years', 'Part of a year', [
    [1500, 16, (r) => { const g = pick(r, [10, 20, 30, 40, 50]), t = Math.round(((1 + g / 100) ** 2 - 1) * 100); return say(`Something grew ${t}% in 2 years, at the same rate each year. What was the rate, in percent?`, g, [`Two equal steps multiply to ${n4(1 + t / 100)}`, `√${n4(1 + t / 100)} = ${n4(1 + g / 100)}, because ${n4(1 + g / 100)} × ${n4(1 + g / 100)} = ${n4(1 + t / 100)}`, `So ${g}% a year, not half of ${t}%`], { unit: '%' }); }],
    [1650, 18, (r) => { const g = pick(r, [5, 10, 20, 30]), t = ((1 + g / 100) ** 2 - 1) * 100; return say(`A fund grows ${n4(t)}% a year, compounding smoothly. How much does it grow in half a year, in percent?`, g, [`Two half years must multiply to ${n4(1 + t / 100)}`, `√${n4(1 + t / 100)} = ${n4(1 + g / 100)}`, `So ${g}%, a bit less than half of ${n4(t)}%`], { unit: '%' }); }],
    [1800, 24, (r) => { const g = pick(r, [10, 20, 30]), t = Math.round(((1 + g / 100) ** 2 - 1) * 100), k = pick(r, [1, 2]) * 2 + 1, m = k === 3 ? 3 : 5; if (m === 5 && g === 30) return null; const x = (1 + g / 100) ** m; return say(`£1,000 grows ${t}% a year, compounding smoothly. What is it after ${m / 2} years, to the nearest pound?`, Math.round(1000 * x), [`Half a year multiplies by √${n4(1 + t / 100)} = ${n4(1 + g / 100)}`, `${m / 2} years is ${m} half years: ${n4(1 + g / 100)}${'⁰¹²³⁴⁵'[m]} = ${n4(x)}`, `£1,000 × ${n4(x)} is about ${cash(Math.round(1000 * x))}`], { near: 1 }); }],
    [1950, 28, (r) => { const g = pick(r, [10, 20, 50]), t = ((1 + g / 100) ** 3 - 1) * 100; return say(`Something grew ${n4(t)}% in 3 years, at the same rate each year. How much did it grow in the first 2 years, in percent?`, ((1 + g / 100) ** 2 - 1) * 100, [`Three equal steps multiply to ${n4(1 + t / 100)}, so one step is ∛${n4(1 + t / 100)} = ${n4(1 + g / 100)}`, `Two steps: ${n4(1 + g / 100)}² = ${n4((1 + g / 100) ** 2)}`, `So ${n4(((1 + g / 100) ** 2 - 1) * 100)}%, less than two thirds of the total`], { unit: '%' }); }],
  ], '5.1'],
  [5, 'worth-now', 'What it’s worth today', [
    [1350, 13, (r) => { const p = 100 * int(r, 2, 19), g = pick(r, [10, 5, 20, 25]); return worth(p, g, 1); }],
    [1600, 19, (r) => worth(100 * int(r, 5, 60), pick(r, [10, 20]), 2)],
    [1780, 24, (r) => worth(100 * int(r, 11, 98), int(r, 2, 24), 1)],
  ], 5],
  [5, 'small-powers', 'Small growth, many times', [
    [1550, 16, (r) => small(pick(r, [1, 2]), pick(r, [5, 6, 8, 10]))], [1780, 20, (r) => small(pick(r, [1, 2, 3]), pick(r, [12, 15, 10]))],
  ], 5],
  [6, 'rough', 'Close enough', [
    [1150, 10, (r) => rough(int(r, 38, 92), int(r, 18, 62))], [1380, 13, (r) => rough(int(r, 212, 789), int(r, 23, 78))], [1600, 17, (r) => rough(int(r, 1120, 7890), int(r, 212, 789))],
  ]],
  [6, 'zeros', 'Big numbers', [
    [1200, 9, (r) => { const a = int(r, 2, 9) * 100, b = int(r, 3, 9) * 10; return say(`${a} thousand × ${b}, in millions`, (a * b) / 1000, [`${a} × ${b} = ${f(a * b)}, so that’s ${f(a * b)} thousand`, `A thousand thousands make a million: ${f((a * b) / 1000)}`], { unit: 'million' }); }],
    [1420, 12, (r) => { const a = int(r, 3, 60), b = int(r, 2, 9) * 100; return a % 10 ? say(`${a} million × ${b} thousand, in trillions`, (a * b) / 1000, [`A million thousands is a billion, so it’s ${a} × ${b} = ${f(a * b)} billion`, `A thousand billion is a trillion: ${n4((a * b) / 1000)}`], { unit: 'trillion' }) : null; }],
    [1600, 14, (r) => { const each = pick(r, [20, 25, 40, 50, 80, 200]), people = int(r, 4, 70); return (each * people) % 10 ? null : say(`A country of ${people} million people spends £${f((each * people) / 1000)} billion. How much is that per person, in pounds?`, each, [`£${f((each * people) / 1000)} billion is £${f(each * people)} million`, `The millions cancel: ${f(each * people)} ÷ ${people} = ${each}`]); }],
  ]],
  [6, 'salary', 'A year in months, weeks and hours', [
    [1250, 12, (r) => { const a = 600 * int(r, 31, 178); return say(`${cash(a)} a year is about how much a month? Within 3% is fine.`, a / 12, [`${f(a)} ÷ 12: halve it to ${f(a / 2)}`, `Then divide by 6: about ${f(Math.round(a / 12))}`], { near: a / 12 * 0.03 }); }],
    [1450, 14, (r) => { const a = 500 * int(r, 41, 198); return say(`${cash(a)} a year is about how much an hour, at 2,000 hours a year?`, a / 2000, ['Drop three zeros and halve', `${a / 1000} ÷ 2 = ${f(a / 2000)}`]); }],
    [1630, 18, (r) => { const a = 500 * int(r, 41, 298), d = a / 260; return say(`${cash(a)} a year is about how much a working day, at 260 days a year? Within 5% is fine.`, d, ['260 is a bit over 250, and dividing by 250 is ×4, then ÷1,000', `${f(a)} × 4 ÷ 1,000 = ${n4((a * 4) / 1000)}`, `Take off about 4% for the extra days: about ${f(Math.round(d))}`], { near: d * 0.05 }); }],
  ]],
  [6, 'roots', 'Square roots that aren’t whole', [
    [1350, 13, (r) => nearRoot(int(r, 4, 12), pick(r, [1, 2, 3, -1, -2]))], [1580, 16, (r) => nearRoot(int(r, 13, 31), pick(r, [3, 5, 8, -4, -7]))],
    [1760, 20, (r) => { const x = int(r, 150, 2450), n = Math.round(Math.sqrt(x)); return x === n * n ? null : nearRoot(n, x - n * n); }],
  ]],
];

function change(n, c) { const up = 100 - (c % 100), pounds = Math.ceil(c / 100); return q(`£${n} − ${cash(c / 100)}`, n - c / 100, [`${cash(c / 100)} needs ${up} pence to reach £${pounds}`, `£${pounds} to £${n} is £${n - pounds}`, `Altogether ${cash(r2(n - c / 100))}`]); }
function pairs(v, a, c) { return q(v.join(' + '), 100 + c, [`Spot the pair: ${a} + ${100 - a} = 100`, `100 + ${c} = ${100 + c}`]); }
function price(v) {
  const t = v.reduce((a, b) => a + b, 0), up = v.map((x) => Math.ceil(x / 100) * 100), over = up.reduce((a, b) => a + b, 0) - t;
  return q(v.map((x) => cash(x / 100)).join(' + '), t / 100, [`Round each one up: ${up.map((x) => cash(x / 100)).join(' + ')} = ${cash((t + over) / 100)}`, `That’s ${over} pence too much altogether`, `${cash((t + over) / 100)} − ${cash(over / 100)} = ${cash(t / 100)}`]);
}
function halve(a, b) { return q(`${a} × ${b}`, a * b, [`Double ${a} and halve ${b}: ${a * 2} × ${b / 2}`, `${a * 2} × ${b / 2} = ${f(a * b)}`]); }
function next(a, b) { const m = Math.round(b / 10) * 10, d = b - m; return a % 10 ? q(`${a} × ${b}`, a * b, [`${b} is ${m} ${d > 0 ? 'and' : 'less'} ${Math.abs(d)}`, `${a} × ${m} = ${f(a * m)}`, `${f(a * m)} ${d > 0 ? '+' : '−'} ${Math.abs(d) * a} = ${f(a * b)}`]) : null; }
function square(n, m, d) { const lo = n - d, hi = n + d; return q(`${n}²`, n * n, [`Move ${d} each way: ${lo} × ${hi} = ${f(lo * hi)}`, `Put back ${d}²: ${f(lo * hi)} + ${d * d} = ${f(n * n)}`]); }
function chunk(a, d) { const n = a / d, t = n - (n % 10); return q(`${a} ÷ ${d}`, n, [`${t} × ${d} = ${f(t * d)}`, `That leaves ${f(a)} − ${f(t * d)} = ${a - t * d}, which is ${n % 10} × ${d}`, `${t} + ${n % 10} = ${n}`]); }
function asPct(a, b) { const one = 100 / b; return q(`${a}/${b} as a percentage`, a * one, [`1/${b} is 100 ÷ ${b} = ${n4(one)}%`, ...(a > 1 ? [`${a} × ${n4(one)} = ${n4(a * one)}`] : [])], { unit: '%' }); }
function whatPct(p, of) { const part = (p * of) / 100; return Number.isInteger(part) ? say(`${f(part)} is what percentage of ${f(of)}?`, p, [`10% of ${f(of)} is ${n4(of / 10)}`, `${f(part)} ÷ ${n4(of / 10)} = ${n4(p / 10)} of those`, `So ${n4(p)}%`], { unit: '%' }) : null; }
function moved(from, p) { const to = from * (1 + p / 100), d = Math.abs(to - from); return Number.isInteger(to) ? say(`From ${f(from)} to ${f(to)}. What’s the change, in percent? A fall is negative.`, p, [`It moved by ${f(d)}`, `Compare with where it started: 10% of ${f(from)} is ${n4(from / 10)}`, `${f(d)} ÷ ${n4(from / 10)} = ${n4(Math.abs(p) / 10)}, so ${n4(Math.abs(p))}% ${p > 0 ? 'up' : 'down'}`], { unit: '%' }) : null; }
function chained(a, b) { const t = (1 + a / 100) * (1 + b / 100), x = (t - 1) * 100; return say(`A price goes ${a}% up, then ${-b}% down. What’s the overall change, in percent?`, x, [`Up ${a}% is × ${n4(1 + a / 100)}, and down ${-b}% is × ${n4(1 + b / 100)}`, `${n4(1 + a / 100)} × ${n4(1 + b / 100)} = ${n4(t)}`, Math.abs(x) < 1e-9 ? 'Exactly back where it started: 0%' : `So it’s ${n4(Math.abs(x))}% ${x > 0 ? 'up' : 'down'}. Percentages multiply, they don’t add`], { unit: '%' }); }
function years(p, rate, n) { return say(`${cash(p)} at ${rate}% a year. What is it after ${n} years, in pounds?`, p * (1 + rate / 100) ** n, grow(p, rate, n)); }
function onTop(p, rate) { const x = p * (rate / 100) ** 2; return say(`${cash(p)} at ${rate}% a year for 2 years. How much more does compound interest pay than simple interest, in pounds?`, x, [`The first year’s interest is ${cash((p * rate) / 100)} either way`, `Compound pays ${rate}% on that as well`, `${rate}% of ${cash((p * rate) / 100)} is ${cash(r2(x))}`]); }
function back(loss) { const left = 100 - loss; return say(`An investment falls ${loss}%. What rise, in percent, gets it back to where it started?`, (loss / left) * 100, [`£100 becomes £${n4(left)}`, `It has to gain £${n4(loss)}, starting from £${n4(left)}`, `${n4(loss)} ÷ ${n4(left)} = ${n4(loss / left)}, which is ${n4((loss / left) * 100)}%`], { unit: '%' }); }
function worth(p, g, n) { const later = p * (1 + g / 100) ** n; return say(`Money grows ${g}% a year. How much do you need today to have ${cash(r2(later))} in ${n === 1 ? 'a year' : `${n} years`}, in pounds?`, p, [n === 1 ? `A year multiplies by ${n4(1 + g / 100)}` : `${n} years multiply by ${n4(1 + g / 100)}² = ${n4((1 + g / 100) ** n)}`, `Undo it: ${f(later)} ÷ ${n4((1 + g / 100) ** n)} = ${f(p)}`]); }
function small(p, n) { const x = (1 + p / 100) ** n, second = ((n * (n - 1)) / 2) * (p / 100) ** 2; return say(`${n4(1 + p / 100)}${[...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}, to within 0.02`, x, [`${n} lots of ${p}% is ${n4((n * p) / 100)}`, `Interest on interest: ${n} × ${n - 1} ÷ 2 = ${(n * (n - 1)) / 2} pairs, each ${n4((p / 100) ** 2)}, adds ${n4(second)}`, `1 + ${n4((n * p) / 100)} + ${n4(second)} = ${n4(1 + (n * p) / 100 + second)}, and exactly ${n4(x)}`], { near: 0.02 }); }
function rough(a, b) { const R = (x) => { const p = 10 ** (String(x).length - 1); return Math.round((x / p) * 2) / 2 * p; }, x = R(a), y = R(b), t = a * b; return Math.abs(x * y - t) / t < 0.05 && a % 10 && b % 10 ? say(`${f(a)} × ${f(b)}, to within 10%`, t, [`Round to ${f(x)} × ${f(y)} = ${f(x * y)}`, `Exactly ${f(t)}, so that’s ${n4(Math.round((Math.abs(x * y - t) / t) * 1000) / 10)}% out`], { near: t * 0.1 }) : null; }
function nearRoot(n, d) { const x = n * n + d; return say(`√${x}, to within 0.05`, Math.sqrt(x), [`${n}² = ${n * n}, so it’s just ${d > 0 ? 'over' : 'under'} ${n}`, `Share the extra ${Math.abs(d)} over twice ${n}: ${Math.abs(d)} ÷ ${2 * n} is about ${n4(Math.round((Math.abs(d) / (2 * n)) * 100) / 100)}`, `So about ${n4(Math.round((n + d / (2 * n)) * 100) / 100)}`], { near: 0.05 }); }

// Where the older arithmetic skills sit among these.
const OLD = { 2: ['times5', 'times15', 'times9', 'times11', 'split', 'square5', 'diffsq', 'div8', 'mul2', 'mul3', 'root', 'cube', 'gcd', 'mod', 'log'], 3: ['part'], 4: ['onepct', 'buildpct', 'swappct', 'pctoff', 'half%'] };
export const mental = [...set, ...endless].map(([ch, id, name, rungs, film]) => ({ id: `mental/${id}`, name, chapter: `${ch}. ${CH[ch - 1]}`, n: ch, film, rungs: rungs.map(([a, s, make]) => [a, s, (r) => { const x = make(r); return x && { kind: 'num', ...x }; }]) }));
export const placed = Object.fromEntries(Object.entries(OLD).flatMap(([ch, ids]) => ids.map((id) => [id, { chapter: `${ch}. ${CH[ch - 1]}`, n: Number(ch) }])));
