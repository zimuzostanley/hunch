// Third pass: the level top, one limit only, rates over two paths, and sums from below and above.
import { fun, get } from './kit.js';
import { near } from './dkit.js';
import { seq } from './gkit.js';

const num = Number;
/** The value of a short TeX number: 7, -3 or \frac{7}{2}. */
const val = (t) => { const m = t.match(/^\\frac\{(-?\d+)\}\{(\d+)\}$/); return m ? m[1] / m[2] : num(t); };
export default [{ rungs: {
  // Try the claims of the lines on a real function with such an extreme.
  'why-the-tests-work': { 1400: (q) => {
    const [w, c] = get(q.claim, /local (maximum|minimum) at \$(-?\d+)\$/), s = w === 'maximum' ? -1 : 1, d = (h) => s * h * h, holds = (rel, x) => (rel === '\\le' ? x <= 0 : x >= 0);
    const [r0] = get(q.lines[0], /(\\le|\\ge) 0\$/), [r1, m1] = get(q.lines[1], /(\\le|\\ge) 0\$.*is (at most|at least) 0/), [r2, m2] = get(q.lines[2], /(\\le|\\ge) 0\$.*is (at most|at least) 0/);
    return q.lines.slice(0, 4).every((l) => l.includes(c)) && [0.1, 0.01].every((h) => holds(r0, d(h)) && holds(r0, d(-h)) && holds(r1, d(h) / h) && holds(r2, d(-h) / -h)) && (r1 === '\\le') === (m1 === 'at most') && (r2 === '\\le') === (m2 === 'at most') && seq(q, [/^Close to/, /^Take \$h > 0/, /^Now take/, /^There is a slope/, /^A number/]);
  } },
  'limit-game': { 1650: (q) => { const [A, B] = get(q.claim, /both \$(-?\d+)\$ and \$(-?\d+)\$/).map(num), [e] = get(q.lines[0], /varepsilon = (.*?)\$/), [g] = get(q.lines[3], /varepsilon = (\d+)\$$|varepsilon = (\d+)\$\./).filter(Boolean).map(num); return near(2 * val(e), B - A) && g === B - A && seq(q, [/^Suppose/, /^Past some/, /^Choose one/, /^For this/, /^But/]); } },
  // Move along a straight line over a bent surface with these slopes, and measure the rate.
  'rates-add-over-paths': { 1600: (q) => { const [a, b, p, k, u, v, R] = get(q.claim, /At \$\((-?\d+), (-?\d+)\)\$.*f_x = (-?\d+)\$ and \$f_y = (-?\d+)\$.*velocity \$\((-?\d+), (-?\d+)\)\$.*rate \$(-?\d+)\$/).map(num), f = (x, y) => p * (x - a) + k * (y - b) + 2 * (x - a) * (y - b) - (x - a) ** 2, h = 1e-3; return near((f(a + u * h, b + v * h) - f(a - u * h, b - v * h)) / (2 * h), R, 1e-6) && seq(q, [/^In a short time/, /^Over this step/, /^Divide by/, /^In this last/, /^What is left/]); } },
  // Look at many points of each piece.
  'what-sup-promises': { 1550: (q) => { const [a, d, b, c, t] = get(q.ask, /Cut \$\[(-?\d+), (-?\d+)\]\$ at \$(-?\d+)\$ and \$(-?\d+)\$.*f\(x\) = (.*?)\$/), f = fun(t), P = [a, b, c, d].map(num); let lo = 0, hi = 0; for (let i = 0; i < 3; i++) { const w = P[i + 1] - P[i], v = Array.from({ length: w * 50 + 1 }, (_, j) => f(P[i] + j / 50)); lo += w * Math.min(...v); hi += w * Math.max(...v); } return [lo, hi]; } },
} }];
