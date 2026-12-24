// Chapter 12. Normal areas come from integrating the density here, not from the book's table. Order rungs: bell-geometry[2] and
// round-hill[2] have their claims checked numerically; the line order is by reading.
import { assert, range, add, close, area, bell, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const off = (q, x, tol) => Math.abs(val(q) - x) <= tol || assert.fail(`${q.ask}: ${val(q)} against ${x}`);
/** Area above z, by integrating outward from z so that small tails keep their digits. */
const above = (z) => (z < 0 ? 1 - above(-z) : area((x) => bell(x), z, z + 12, 1200));
const cut = (p) => { let lo = -6, hi = 6; for (let i = 0; i < 45; i++) { const m = (lo + hi) / 2; if (1 - above(m) < p) lo = m; else hi = m; } return lo; };
const memo = new Map(), Z = (p) => { const k = Math.round(p * 1e6); if (!memo.has(k)) memo.set(k, cut(p)); return memo.get(k); };
const mom = (f, lo, hi) => { const w = area(f, lo, hi, 3000), m = area((x) => x * f(x), lo, hi, 3000) / w; return [w, m, area((x) => (x - m) ** 2 * f(x), lo, hi, 3000) / w]; };

export default {
  'bell-geometry': [
    (q) => { const { m, s, k } = q.data, f = (x) => bell(x, m, s * s), bend = (x) => f(x + 1e-3 * s) + f(x - 1e-3 * s) - 2 * f(x); assert.ok(bend(m + 0.98 * s) < 0 && bend(m + 1.02 * s) > 0); const inside = (a, b) => area(f, a, b, 400); return sameClaims(q, (n) => ({ mean: m, var: mom(f, m - 12 * s, m + 12 * s)[2], peak: Math.round(f(m) * 1e4) / 1e4, mid: Math.round(100 * inside(m - s, m + s)), wide: [1, 2, 3].map((j) => j * s).find((a) => Math.round(100 * inside(m - a, m + a)) === 95), fall: Math.round((f(m + k * s) / f(m)) * 1e4) / 1e4, half: false })[n], 1e-6); },
    (q) => { const { a, b, ask } = q.data, top = b / (2 * a), w = 12 / Math.sqrt(a), [, m, v] = mom((x) => Math.exp(-a * (x - top) ** 2 + 0), top - w, top + w), f = (x) => -a * x * x + b * x; assert.ok(close(f(top + 1) - f(top), -a, 1e-9) && close(f(top - 2) - f(top), -4 * a, 1e-9)); return ask === 'peak' ? close(q.answer, m, 1e-6) : close(q.fields[0].answer, m, 1e-6) && close(q.fields[1].answer, v, 1e-6); },
    (q) => { const { a, c } = q.data, w = 9 / Math.sqrt(a), R = q.claim.match(/\\sqrt\{(.*)\}\$$/)[1], n = R.match(/\\frac\{(\d*)\\pi\}\{(\d+)\}/), x = n ? (Number(n[1] || 1) * Math.PI) / Number(n[2]) : Number(R.replace('\\pi', '') || 1) * Math.PI; return ordered(q, close(area((t) => c * Math.exp(-a * t * t), -w, w), c * Math.sqrt(x), 1e-6)); }, null,
  ],
  'normal-cut-offs': [
    null,
    (q) => { const { k, mid, d, s } = q.data, z = Z(0.5 + mid / 200); return k === 'sd' ? off(q, d / z, (0.0006 * d) / z) : off(q, z * s, 0.0006 * s); },
    (q) => { const { m1, M2, s1, s2, what } = q.data; let lo = m1, hi = M2; for (let i = 0; i < 40; i++) { const c = (lo + hi) / 2; if (above((c - m1) / s1) > above((M2 - c) / s2)) lo = c; else hi = c; } return what ? off(q, lo, 1e-6) : off(q, above((lo - m1) / s1), 1e-4); },
  ],
  'sums-of-bells': [
    // Moments by integrating over the plane with a coarse product rule, which is exact enough for bells.
    (q) => { const { m1, m2, v1, v2, a, b } = q.data, G = range(-24, 24).map((i) => i / 4), w = G.map((z) => bell(z) / 4), E = (f) => add(G.flatMap((z, i) => G.map((y, j) => w[i] * w[j] * f(m1 + z * Math.sqrt(v1), m2 + y * Math.sqrt(v2))))), V = (f) => { const m = E(f); return E((x, y) => (f(x, y) - m) ** 2); }; return sameClaims(q, (n) => ({ lin: () => V((x) => a * x + b), diff: () => V((x, y) => x - y), mean: () => E((x, y) => x - y), avg: () => V((x, y) => (x + y) / 2), dbl: () => V((x) => x + x), sd: () => close(Math.sqrt(V((x, y) => x + y)), Math.sqrt(v1) + Math.sqrt(v2), 1e-6), mix: () => m1 === m2 && v1 === v2, half: () => 0.5 })[n](), 1e-6); },
    (q) => { const { s, d, mid } = q.data, miss = (n) => 2 * above((d * Math.sqrt(n)) / s), n = q.answer; return miss(n) <= 1 - mid / 100 + 1e-5 && miss(n - 1) > 1 - mid / 100 - 1e-5; },
    (q) => { const { m, s, p, L } = q.data, ok = (n) => 1 - above((L - n * m) / (s * Math.sqrt(n))) >= p, n = q.answer; return ok(n) && !ok(n + 1); },
  ],
  'thin-tails': [
    (q) => { const { back, k, s, m, x, y } = q.data; if (back) return close(bell(0) / bell(q.answer / s), k, 1e-6); const p = (c) => area((t) => bell(t, m, s * s), c - s * 1e-4, c + s * 1e-4, 4); return close(q.answer, p(x) / p(y), 1e-5); },
    null,
    // Exact tail in logarithms: the area of e^(-(x^2 - z^2)/2) beyond z.
    (q) => { const { z } = q.data, rest = area((t) => Math.exp(-z * t - (t * t) / 2), 0, 40 / z, 2000); return off(q, (z * z) / 2 / Math.LN10 - Math.log10(rest / Math.sqrt(2 * Math.PI)), 0.04); },
  ],
  'round-hill': [
    // Integrate one normal area inside another: strips across the disc.
    (q) => { const { k, s, R, t } = q.data, disc = (c) => area((x) => bell(x) * (1 - 2 * above(Math.sqrt(Math.max(0, c * c - x * x)))), -c, c, 60); return k === 'r' ? Math.abs(disc(q.answer / s) - t) < 3e-3 : off(q, k === 'in' ? disc(R / s) : 1 - disc(R / s), 3e-3); },
    (q) => { const { a, b, v1, v2, c } = q.data, d = val(q), sx = Math.sqrt(v1), sy = Math.sqrt(v2); return Math.abs(add([-1, 1].flatMap((x) => [-1, 1].map((y) => ((c * x * sx + d * y * sy) * (a * x * sx + b * y * sy)) / 4)))) < 1e-8; },
    (q) => { const { c, k } = q.data, g = (x) => k ** (-(x * x) / (c * c)), rot = [0.3, 0.9, 1.4].map((t) => g(1.7 * c * Math.cos(t)) * g(1.7 * c * Math.sin(t))); return ordered(q, close(g(c), 1 / k) && close(rot[0], rot[1]) && close(rot[1], rot[2])); },
  ],
};
