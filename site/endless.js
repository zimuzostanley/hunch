// Mental maths where any numbers can come up: multiplying, dividing, fractions
// and percentages. Each level has hundreds to hundreds of thousands of problems.
import { fmt as f, int, pick } from './easy.js';

export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const lcm = (a, b) => (a / gcd(a, b)) * b, n4 = (x) => String(Math.round(x * 1e4) / 1e4), cash = (x) => `£${x.toLocaleString('en-GB', { minimumFractionDigits: x % 1 ? 2 : 0, maximumFractionDigits: 2 })}`, r2 = (x) => Math.round(x * 100) / 100;
const q = (ask, answer, steps, more) => ({ ask, answer: r2(answer), steps, ...more }), say = (ask, answer, steps, more) => q(ask, answer, steps, { wordy: true, ...more });
const D = (n, d) => (d === 1 ? String(n) : `\\dfrac{${n}}{${d}}`), T = (n, d) => (d === 1 ? String(n) : `\\tfrac{${n}}{${d}}`), low = (n, d) => { const g = gcd(n, d); return [n / g, d / g]; };
/** A proper fraction in lowest terms with the bottom number between lo and hi. */
const proper = (r, lo, hi) => { for (;;) { const d = int(r, lo, hi), n = int(r, 1, d - 1); if (gcd(n, d) === 1) return [n, d]; } };
/** An answer that's a fraction. It's judged by value, so 6/8 is as good as 3/4. */
const frac = (ask, n, d, steps, more) => { const [a, b] = low(n, d); return { ask: `$${ask}$`, answer: a / b, frac: [a, b], steps, ...more }; };
const tidyUp = (n, d) => { const [a, b] = low(n, d); return b === d ? [] : [`Divide both by ${gcd(n, d)}: $${T(n, d)} = ${T(a, b)}$`]; };
const parts = (b) => [1000, 100, 10, 1].map((p) => Math.floor((b % (p * 10)) / p) * p).filter(Boolean);
/** Multiply by the biggest part first, keeping one running total. */
const times = (a, b) => { const v = parts(b), out = []; let t = 0; v.forEach((p, i) => { out.push(i ? `${f(a)} × ${f(p)} = ${f(a * p)}, making ${f(t + a * p)}` : `${f(a)} × ${f(p)} = ${f(a * p)}`); t += a * p; }); return out; };
const over = (a, d) => { const n = a / d, out = []; let left = a; for (const p of parts(n)) { left -= p * d; out.push(`${f(p)} × ${f(d)} = ${f(p * d)}${left ? `, leaving ${f(left)}` : ''}`); } return [...out, `${parts(n).map(f).join(' + ')} = ${f(n)}`]; };
const mult = (lo1, hi1, lo2, hi2) => (r) => { const a = int(r, lo1, hi1), b = int(r, lo2, hi2); return a % 10 && b % 10 ? q(`${f(a)} × ${f(b)}`, a * b, a < b ? times(a, b) : times(a, b).length <= times(b, a).length ? times(a, b) : times(b, a)) : null; };
const div = (lo1, hi1, lo2, hi2) => (r) => { const d = int(r, lo1, hi1), n = int(r, lo2, hi2); return d % 10 && n % 10 ? q(`${f(n * d)} ÷ ${d}`, n, over(n * d, d)) : null; };

function sum(r, lo, hi, sign) {
  let [a, b] = proper(r, lo, hi), [c, d] = proper(r, lo, hi); if (b === d) return null; if (sign < 0 && a / b < c / d) [a, b, c, d] = [c, d, a, b];
  const m = lcm(b, d), x = (a * m) / b, y = (c * m) / d, t = x + sign * y, s = sign > 0 ? '+' : '-'; if (!t || m > 400) return null;
  return frac(`${D(a, b)} ${s} ${D(c, d)}`, t, m, [`${b} and ${d} both go into ${m}`, `$${T(a, b)} = ${T(x, m)}$ and $${T(c, d)} = ${T(y, m)}$`, `$${T(x, m)} ${s} ${T(y, m)} = ${T(t, m)}$`, ...tidyUp(t, m)]);
}
function product(r, lo, hi, flip) {
  const [a, b] = proper(r, lo, hi), [c, d] = proper(r, lo, hi), [e, g] = flip ? [d, c] : [c, d]; if (a * e === b * g) return null;
  const g1 = gcd(a, g), g2 = gcd(e, b), [A, G, E, B] = [a / g1, g / g1, e / g2, b / g2];
  return frac(`${D(a, b)} ${flip ? '\\div' : '\\times'} ${D(c, d)}`, a * e, b * g, [...(flip ? [`Dividing by $${T(c, d)}$ is multiplying by $${T(d, c)}$: $${T(a, b)} \\times ${T(d, c)}$`] : []), ...(g1 > 1 || g2 > 1 ? [`Cancel first. ${[g1 > 1 ? `${a} and ${g} share ${g1}` : '', g2 > 1 ? `${e} and ${b} share ${g2}` : ''].filter(Boolean).join(', and ')}: $${T(A, B)} \\times ${T(E, G)}$`] : []), `Tops, then bottoms: $${T(A * E, B * G)}$`]);
}
function mixed(r, lo, hi, sign) {
  let w = int(r, 2, 9), v = int(r, 1, 8), [a, b] = proper(r, lo, hi), [c, d] = proper(r, lo, hi); if (b === d) return null; if (sign < 0 && w + a / b <= v + c / d) return null;
  const m = lcm(b, d), x = (a * m) / b, y = (c * m) / d, t = (w * m + x) + sign * (v * m + y), whole = Math.floor(t / m), rest = t % m, s = sign > 0 ? '+' : '-'; if (m > 200) return null;
  const mix = (k, n, p) => (n ? `${k || ''}${T(n, p)}` : String(k));
  return frac(`${w}${D(a, b)} ${s} ${v}${D(c, d)}`, t, m, [`Whole numbers: $${w} ${s} ${v} = ${w + sign * v}$`, `Fractions: $${T(a, b)} ${s} ${T(c, d)} = ${T(x, m)} ${s} ${T(y, m)} = ${x + sign * y < 0 ? '-' : ''}${T(Math.abs(x + sign * y), m)}$`, whole && rest ? `Together: $${mix(whole, ...(rest ? low(rest, m) : [0, 1]))}$, which is $${T(...low(t, m))}$` : `Together: $${mix(whole, ...(rest ? low(rest, m) : [0, 1]))}$`]);
}
const lowest = (ask, n, d, steps, sub) => ({ kind: 'nums', ask, fields: [{ label: 'Top', answer: n }, { label: 'Bottom', answer: d }], steps, wordy: sub });
function simplify(r, lo, hi, k1, k2) { const [a, b] = proper(r, lo, hi), k = int(r, k1, k2), out = []; let x = a * k, y = b * k; for (const p of [2, 3, 5, 7, 11, 13, 17, 19, 23]) while (x % p === 0 && y % p === 0) { out.push(`Both divide by ${p}: $${T(x, y)} = ${T(x / p, y / p)}$`); x /= p; y /= p; } return lowest(`Put $${D(a * k, b * k)}$ in its lowest terms`, a, b, [...out, `Nothing else goes into both ${a} and ${b}`]); }
function biggest(r, lo, hi, close) {
  const all = []; for (let i = 0; all.length < 4 && i < 200; i++) { const [a, b] = proper(r, lo, hi), v = a / b; if (all.every((x) => Math.abs(x[2] - v) > 0.004) && (!all.length || Math.abs(all[0][2] - v) < close)) all.push([a, b, v]); }
  if (all.length < 4) return null; const right = all.reduce((m, x, i) => (x[2] > all[m][2] ? i : m), 0), [a, b, v] = all[right], [c, d] = [...all].sort((x, y) => y[2] - x[2])[1];
  return { kind: 'pick', ask: 'Which is biggest?', options: all.map((x) => `$${D(x[0], x[1])}$`), right, steps: [`The top two are $${T(a, b)}$ and $${T(c, d)}$. Multiply across: ${a} × ${d} = ${a * d}, and ${c} × ${b} = ${c * b}`, `${a * d} is bigger, so $${T(a, b)}$ wins`, `As decimals: ${all.map((x) => `$${T(x[0], x[1])}$ is ${x[2].toFixed(3)}`).join(', ')}`] };
}
function decimal(r, ds) { const d = pick(r, ds), n = int(r, 1, d - 1); if (gcd(n, d) > 1) return null; const x = n / d, places = String(n4(x)).split('.')[1].length, big = 10 ** places, top = Math.round(x * big); return lowest(`Write ${n4(x)} as a fraction in its lowest terms`, n, d, [`${places} decimal ${places > 1 ? 'places' : 'place'}: $${T(top, big)}$`, `Both divide by ${big / d}: $${T(n, d)}$`], true); }
function missing(r, lo, hi, k1, k2) { const [a, b] = proper(r, lo, hi), k = int(r, k1, k2), up = r() < 0.5; return q(up ? `$${D(a, b)} = ${D('?', b * k)}$` : `$${D(a, b)} = ${D(a * k, '?')}$`, up ? a * k : b * k, [up ? `${b} × ${k} = ${f(b * k)}, so the bottom was multiplied by ${k}` : `${a} × ${k} = ${f(a * k)}, so the top was multiplied by ${k}`, `Do the same to the ${up ? 'top' : 'bottom'}: ${up ? a : b} × ${k} = ${f((up ? a : b) * k)}`]); }
function ordered(r, lo, hi) { const [a, b] = proper(r, lo, hi), [c, d] = proper(r, lo, hi), [e, g] = proper(r, lo, hi), [x, y] = low(c * e, d * g), m = lcm(b, y); if (m > 240 || b === y) return null; const t = (a * m) / b + (x * m) / y; return frac(`${D(a, b)} + ${D(c, d)} \\times ${D(e, g)}`, t, m, [`Multiply first: $${T(c, d)} \\times ${T(e, g)} = ${T(x, y)}$`, `${b} and ${y} both go into ${m}: $${T((a * m) / b, m)} + ${T((x * m) / y, m)} = ${T(t, m)}$`, ...tidyUp(t, m)]); }

const byTens = (p, n) => { const tens = Math.floor(p / 10) * 10, ones = p - tens, out = [`10% of ${f(n)} is ${f(n / 10)}, and 1% is ${f(n / 100)}`]; if (tens) out.push(`${tens}% is ${f((tens * n) / 100)}`); if (ones) out.push(`${ones}% is ${f((ones * n) / 100)}`); if (tens && ones) out.push(`${f((tens * n) / 100)} + ${f((ones * n) / 100)} = ${f((p * n) / 100)}`); return out; };
const percent = (p, n) => (p === 10 || p === 50 ? null : q(`${p}% of ${f(n)}`, (p * n) / 100, byTens(p, n)));
const back = (p, w) => { const x = (p * w) / 100; return Number.isInteger(x) && p !== 50 ? say(`${f(x)} is ${p}% of what number?`, w, [`1% is ${f(x)} ÷ ${p} = ${f(w / 100)}`, `So 100% is ${f(w)}`]) : null; };
const change = (p, n, up) => { const c = (p * n) / 100, t = n + (up ? c : -c); return Math.abs(t * 100 - Math.round(t * 100)) > 1e-6 ? null : say(`${cash(n)} ${up ? 'plus' : 'less'} ${p}%, in pounds`, t, [`${p}% of ${cash(n)} is ${cash(r2(c))}`, `${cash(n)} ${up ? '+' : '−'} ${cash(r2(c))} = ${cash(r2(t))}`]); };

// [chapter, id, name, [[rating, seconds, make]], lesson]
export const endless = [
  [2, 'multiply', 'Any two numbers', [[1090, 8, mult(3, 9, 12, 99)], [1290, 12, mult(3, 9, 112, 989)], [1470, 18, mult(12, 98, 12, 98)], [1800, 32, mult(12, 98, 112, 989)], [2100, 60, mult(112, 989, 112, 989)]], 2],
  [2, 'divide', 'Divide anything', [[1130, 9, div(3, 9, 12, 99)], [1340, 14, div(3, 9, 112, 989)], [1580, 22, div(12, 49, 12, 98)], [1860, 36, div(12, 98, 112, 989)]]],
  [2, 'decimal-times', 'Multiplying decimals', [
    [1240, 12, (r) => { const a = int(r, 12, 98), b = int(r, 3, 9); return a % 10 ? q(`${n4(a / 10)} × ${b}`, (a * b) / 10, [...times(b, a), `One decimal place: ${n4((a * b) / 10)}`]) : null; }],
    [1560, 22, (r) => { const a = int(r, 12, 98), b = int(r, 12, 98); return a % 10 && b % 10 ? q(`${n4(a / 10)} × ${n4(b / 10)}`, (a * b) / 100, [`Leave the points out: ${a} × ${b}`, ...times(a, b), `Two decimal places: ${n4((a * b) / 100)}`]) : null; }]]],
  [3, 'simplify', 'Lowest terms', [[1000, 9, (r) => simplify(r, 3, 12, 2, 6)], [1220, 13, (r) => simplify(r, 5, 20, 3, 13)], [1480, 20, (r) => simplify(r, 9, 35, 6, 24)]]],
  [3, 'missing', 'The same fraction, bigger', [[1040, 8, (r) => missing(r, 3, 12, 2, 9)], [1270, 11, (r) => missing(r, 5, 19, 6, 19)], [1500, 16, (r) => missing(r, 11, 35, 11, 29)]]],
  [3, 'frac-add', 'Adding fractions', [[1120, 13, (r) => sum(r, 2, 6, 1)], [1330, 18, (r) => sum(r, 3, 12, 1)], [1580, 26, (r) => sum(r, 7, 24, 1)]], 3],
  [3, 'frac-take', 'Taking fractions away', [[1150, 14, (r) => sum(r, 2, 6, -1)], [1360, 19, (r) => sum(r, 3, 12, -1)], [1610, 27, (r) => sum(r, 7, 24, -1)]], 3],
  [3, 'frac-times', 'Multiplying fractions', [[1080, 11, (r) => product(r, 2, 7)], [1280, 15, (r) => product(r, 4, 15)], [1520, 22, (r) => product(r, 9, 32)]], '3.1'],
  [3, 'frac-divide', 'Dividing fractions', [[1190, 13, (r) => product(r, 2, 7, true)], [1390, 17, (r) => product(r, 4, 15, true)], [1620, 24, (r) => product(r, 9, 32, true)]], '3.1'],
  [3, 'mixed', 'Mixed numbers', [[1300, 22, (r) => mixed(r, 2, 6, 1)], [1470, 26, (r) => mixed(r, 2, 8, -1)], [1690, 34, (r) => mixed(r, 3, 15, r() < 0.5 ? 1 : -1)]], 3],
  [3, 'biggest', 'Which is biggest?', [[1100, 12, (r) => biggest(r, 2, 9, 1)], [1340, 17, (r) => biggest(r, 5, 15, 0.25)], [1600, 25, (r) => biggest(r, 9, 29, 0.09)]]],
  [3, 'from-decimal', 'Decimals as fractions', [[1090, 9, (r) => decimal(r, [4, 5, 8, 10, 20, 25])], [1350, 14, (r) => decimal(r, [16, 40, 50, 80, 125, 200])], [1580, 18, (r) => decimal(r, [250, 400, 500, 625])]]],
  [3, 'frac-order', 'Fractions in a row', [[1560, 28, (r) => ordered(r, 2, 6)], [1780, 38, (r) => ordered(r, 3, 12)]], '3.1'],
  [4, 'any-pct-of', 'Any percentage of anything', [[1100, 9, (r) => percent(5 * int(r, 1, 19), 20 * int(r, 3, 99))], [1300, 12, (r) => percent(int(r, 2, 98), 100 * int(r, 2, 98))], [1500, 17, (r) => percent(int(r, 11, 98), 10 * int(r, 12, 98))], [1760, 26, (r) => percent(int(r, 11, 98), int(r, 112, 989))]], 4],
  [4, 'whole-from', 'Find the whole', [[1230, 11, (r) => back(5 * int(r, 1, 19), 20 * int(r, 2, 60))], [1460, 16, (r) => back(int(r, 3, 97), 100 * int(r, 2, 48))], [1700, 22, (r) => back(int(r, 11, 97), 50 * int(r, 5, 99))]]],
  [4, 'plus-pct', 'Add it on or take it off', [[1150, 11, (r) => change(5 * int(r, 1, 12), 20 * int(r, 2, 60), r() < 0.5)], [1400, 16, (r) => change(int(r, 3, 48), 50 * int(r, 3, 60), r() < 0.5)], [1650, 24, (r) => change(pick(r, [2.5, 7.5, 12.5, 17.5, 22.5, 37.5]), 8 * int(r, 12, 160), r() < 0.5)]], 4],
];
