// Chapter 31. Opinions are carried on a fine grid of values, multiplied by the likelihood and divided by the total.
import { assert, range, add, C, close, sameClaims } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1e-3, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
/** Mean of g(p) when the density of p goes like f. */
const under = (f, g) => simpson((p) => f(p) * g(p), 0, 1) / simpson(f, 0, 1);

export default {
  'updating-a-belief': [
    null,
    (q) => { const { N, a, b, c } = q.data; let p = 1 / N, n = 0; while (p <= c) { p = p / (p + (1 - p) * (a / b)); n++; } return q.answer === n; },
    (q) => { const { a, b, n, k } = q.data, s = val(q), m = a / (a + b), f = (p) => p ** (m * s - 1 + k) * (1 - p) ** ((1 - m) * s - 1 + n - k); if (k === 0 && m * s < 2) return s === a + b; if (k === n && (1 - m) * s < 2) return s === a + b; return close(under(f, (p) => p), (a + k) / (a + b + n), 1e-4); },
  ],
  'worth-of-a-prior': [
    (q) => { const { a, b, n, k } = q.data, f = (p) => p ** (a - 1) * (1 - p) ** (b - 1) * p ** k * (1 - p) ** (n - k), m = under(f, (p) => p), g = range(1, 9999).map((i) => i / 10000), top = g.reduce((x, y) => (f(y) > f(x) ? y : x)); const peak = q.data.claims.find(([x]) => x === 'peak'), old = a / (a + b); return sameClaims(q, (x) => ({ next: m, peak: peak && Math.abs(peak[1] - top) < 1e-4 ? peak[1] : top, weight: Math.abs(k / n - old) < 1e-9 ? n / (n + a + b) : (m - old) / (k / n - old), order: false, stop: false, zero: false, two: under(f, (p) => p * p) }[x]), 1e-6); },
    (q) => { const { t, g, w, d } = q.data, n = q.answer, good = (m) => { const pr = 1 / t / t, dt = m / g / g; return w ? dt / (dt + pr) >= w - 1e-12 : 1 / Math.sqrt(pr + dt) <= d + 1e-12; }; return good(n) && !good(n - 1); },
    (q) => { const { n, k, m, kind } = q.data, F = C(n, k) / 2 ** n, U = simpson((p) => C(n, k) * p ** k * (1 - p) ** (n - k), 0, 1); return is(q, kind ? (m * F) / (m * F + U) : F / U, 1e-5); },
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/results to it again/, /for each single value/, /with the likeliest value/][version]?.test(t) ?? q.bad === -1; },
  ],
  'what-to-report': [
    null,
    (q) => { const { n, c, u } = q.data, above = (m, x) => simpson((p) => (1 - p) ** m, x, 1, 20000) / simpson((p) => (1 - p) ** m, 0, 1, 20000); if (n) return close(above(n, q.answer / 100), 1 - c, 1e-5); const m = q.answer; return above(m, u) <= (1 - c) * (1 + 1e-6) && above(m - 1, u) > (1 - c) * (1 - 1e-6); },
    (q) => { const { v, p, a, b } = q.data, cost = (y) => add(v.map((x, i) => (p[i] / 100) * (x > y ? a * (x - y) : b * (y - x)))), all = range(v[0], v.at(-1)).map(cost), lo = Math.min(...all); return close(cost(q.fields[0].answer), lo, 1e-9) && close(q.fields[1].answer, lo, 1e-9) && all.filter((x) => Math.abs(x - lo) < 1e-9).length === 1; },
  ],
};
