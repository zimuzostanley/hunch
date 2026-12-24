// Chapter 29. Normal chances are integrated, barriers are checked on lattice walks or through the time of the first touch.
import { assert, range, add, close, solve, sameClaims } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const nd = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
const above = (z) => (z > 9 ? 0 : z < -9 ? 1 : simpson(nd, z, 10, 600));
const E = (f) => simpson((z) => f(z) * nd(z), -14, 14, 4000);
/** Chance of touching a before time t and then ending below b, added up over the time of the first touch. */
const touched = (a, t, b = Infinity) => simpson((u) => { const x = u * u, s = t * x; if (u === 0) return 0; const f = (a / Math.sqrt(2 * Math.PI * s ** 3)) * Math.exp((-a * a) / (2 * s)); return f * 2 * u * t * (b === Infinity ? 1 : t - s < 1e-12 ? 0 : 1 - above((b - a) / Math.sqrt(t - s))); }, 0, 1, 400);

export default {
  'root-of-time': [
    (q) => { const { k, h, s, t, w, f } = q.data, cov = (x, y) => k * k * Math.min(x, y), sd = (x) => Math.sqrt(cov(x, x)); return sameClaims(q, (x) => ({ sd: sd(h * h), longer: sd(f * f) / sd(1), corr: cov(s, t) / sd(s) / sd(t), guess: (cov(s, t) / cov(s, s)) * w, slope: (sd(1 / f / f) * f * f) / sd(1), flip: false }[x])); },
    null,
    (q) => { const { h, k, w } = q.data; return close(q.answer, 1 - above(w / k / h), 0.0002); },
    (q) => { const { n, t, k } = q.data, v = (k * k * t) / n, m1 = E(Math.abs), m4 = E((z) => z ** 4); return close(q.fields[0].answer, n * v, 1e-6 * n * v) && close(q.fields[1].answer, Math.sqrt(n * v * v * (m4 - 1)), 1e-3 * k * k * t) && close(q.fields[2].answer, n * Math.sqrt(v) * m1, 2e-3 * n * Math.sqrt(v)); },
    (q) => { const { d, D, t } = q.data; const p = (x, u) => Math.exp(-((x - d) ** 2) / 2 / u) + Math.exp(-((x + d) ** 2) / 2 / u), dip = (u) => p(0.02 * d, u) > p(0, u); return close(val(q) * (Math.abs(val(q) - D) < 1e-6 && val(q) !== t ? t : D), (d * d) / 2, 1e-4 * d * d) && dip(2 * D * t * 0.98) && !dip(2 * D * t * 1.02); },
  ],
  'touching-a-level': [
    (q) => { const { a, t, k } = q.data, end = above(a / Math.sqrt(t)); if (end < 1e-6) return sameClaims(q, (x) => ({ touch: 2, fell: 1, given: 0.5, either: false, scale: k * k * t, sure: true, mean: false }[x])); const hit = touched(a, t), fell = touched(a, t, a); return sameClaims(q, (x) => ({ touch: hit / end, fell: fell / end, given: end / hit, either: false, scale: (k * a) ** 2 / (a * a / t), sure: above(1e-6) * 2 > 0.999, mean: false }[x]), 0.01); },
    (q) => { const { a, b, k } = q.data, n = a + b, A = range(1, n - 1).map((i) => range(1, n - 1).map((j) => (i === j ? 1 : Math.abs(i - j) === 1 ? -0.5 : 0))), up = solve(A, range(1, n - 1).map((i) => (i === n - 1 ? 0.5 : 0)))[b - 1], T = solve(A, Array(n - 1).fill(1 / k / k))[b - 1]; return close(q.fields[0].answer, up, 1e-6) && close(q.fields[1].answer, T, 1e-6 * Math.max(1, T)); },
    (q) => { const { h, k, a, b } = q.data; return close(q.answer, touched(a / k, h * h, b / k), 0.001); },
    (q) => { const { m, s, a, e } = q.data, eps = (m * 1e-4) / s / s, x = ((1 - eps) / (1 + eps)) ** (a / 1e-4); return close(x, e, 1e-3) && (close(q.answer, x, 1e-3) || close(q.answer, a, 1e-6)); },
  ],
  'the-extra-term': [
    (q) => { const { w } = q.data; let a = 0, b = 0; for (let i = 1; i < w.length; i++) { a += w[i - 1] * (w[i] - w[i - 1]); b += w[i] * (w[i] - w[i - 1]); } return q.fields[0].answer === a && q.fields[1].answer === b && a + b === w.at(-1) ** 2; },
    (q) => { const { k, t, j } = q.data, X = (f) => E((z) => f(k * Math.sqrt(t) * z)), x0 = 0.7, from = (f) => E((z) => f(x0 + k * z)); const cube = (from((x) => x ** 3) - x0 ** 3) / x0, c = from((x) => Math.exp(x - x0)); return sameClaims(q, (x) => ({ square: X((y) => y * y) / t, exp: Math.log(c), four: X((y) => y ** 4), cube, held: simpson((s) => (j * s * k) ** 2, 0, t), chain: false }[x]), 1e-5); },
    (q) => { const { mu, s, h } = q.data, m = mu / 100, v = s / 100, T = h * h, n = 4000, drift = Math.log(1 + (m * T) / n) * n - (v * v * T) / 2; return close(q.answer, above(-drift / v / h), 0.001); },
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/chain rule/, /as likely as ending above/, /expected value \$e\^0/][version]?.test(t) ?? q.bad === -1; },
  ],
};
