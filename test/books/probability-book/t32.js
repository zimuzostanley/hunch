// Chapter 32. Bells are integrated, splits and rejection regions are listed one by one, errors are counted from trees.
import { range, add, close, bell, Phi, subsets, sameClaims, ordered, assert } from './tools.js';

const simpson = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
const ok = (a, b, tol) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const every = (xs) => range(0, xs.length).flatMap((k) => subsets(xs, k));
/** Chance that a wins and b loses in every way they can fall: the share of false among those that passed. */
const passes = (f, al, pw, times) => [f * pw ** times, (1 - f) * al ** times];

export default {
  'what-coverage-promises': [
    (q) => { const { n, j, q: u, c } = q.data; if (n) { let d = [1]; for (let i = 0; i < n; i++) d = range(0, d.length).map((k) => ((d[k] ?? 0) + (d[k - 1] ?? 0)) / 2); return ok(q.answer, add(d.filter((_, k) => k >= j && n - k >= j)), 1e-6); } const miss = (m) => { let p = 1; for (let i = 0; i < m; i++) p *= u; return 1 - p; }; return miss(q.answer) >= c - 1e-12 && miss(q.answer - 1) < c - 1e-12; },
    (q) => { const { x, t } = q.data, n = x.length; let pairs = 0; for (let i = 0; i < n; i++) for (let k = 0; k < i; k++) pairs += (x[i] - x[k]) ** 2; const se = Math.sqrt(pairs / n / (n - 1) / n), [lo, hi] = q.fields.map((f) => f.answer), nu = n - 1, d = (y) => (1 + (y * y) / nu) ** (-(nu + 1) / 2), all = 2 * simpson((w) => d(w / (1 - w)) / (1 - w) ** 2, 0, 1 - 1e-7, 20000); return ok((lo + hi) / 2, add(x) / n, 1e-6) && ok((hi - lo) / 2 / se, t, 1e-6) && ok((2 * simpson(d, 0, t)) / all, 0.95, 1e-3); },
    (q) => { const { e, m, off } = q.data; return ok(q.answer, simpson((y) => bell((y - off) / e) / e, -m, m), 3e-4); },
    (q) => { const { h1, h2, n, n2 } = q.data; if (h1) { const [g, s] = q.fields.map((f) => f.answer), se = Math.sqrt((h1 / 1.96) ** 2 + (h2 / 1.96) ** 2); return ok(g / se, 1.96, 1e-6) && ok(s, h1 + h2, 1e-9); } const s1 = 1 / Math.sqrt(n), s2 = 1 / Math.sqrt(n2); return ok(q.answer, simpson((y) => (bell(y / s1) / s1) * (Phi((y + 1.96 * s1) / s2) - Phi((y - 1.96 * s1) / s2)), -7 * s1, 7 * s1), 0.003); },
  ],
  'evidence-against-chance': [
    (q) => { const { c, h } = q.data, se = h / 1.96; return sameClaims(q, (x) => ({ prob: false, each: false, null: 2 * (1 - Phi(c / se)) < 0.05, ninety: Math.round(20 * 1.645 * se) / 10, far: Math.round((10 * c) / se) / 10, four: (2 * 1.96 * se) / Math.sqrt(4) }[x]), 1e-5); },
    null, (q) => { const { A, B } = q.data, all = [...A, ...B].sort((x, y) => x - y), rank = (s) => add(s.map((x) => all.indexOf(x))), sets = subsets(all, A.length); return close(q.fields[0].answer / q.fields[1].answer, sets.filter((s) => rank(s) >= rank(A)).length / sets.length, 1e-9); },
    (q) => { const { f, al, pw, kind } = q.data, [t, w] = passes(f, al, pw, 1), [tt, ww] = passes(f, al, pw, 2); return ok(q.answer, [w / (t + w), (tt + ww) / (t + w), ww / (tt + ww)][kind], 1e-6); },
    (q) => { const { version, s, a, b } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 1 && !(a / s > 1.96 && b / s < 1.96 && (a - b) / s / Math.SQRT2 < 1.96)) return false; return [/now has probability/, /they differ significantly/, /raises a false alarm/][version]?.test(t) ?? q.bad === -1; },
  ],
  'built-to-detect': [
    null,
    (q) => { const { kind, al, m, c, g, pw } = q.data, any = (a, n) => { let p = 0; for (let i = 0; i < n; i++) p += (1 - p) * a; return p; }; return [() => ok(q.answer, any(al, m), 1e-6), () => any(al, q.answer) > c && any(al, q.answer - 1) <= c + 1e-12, () => ok(any(q.answer / 100, m), al, 1e-6), () => ok(q.fields[0].answer, g * pw, 1e-9) && ok(q.fields[1].answer, m * al, 1e-9)][kind](); },
    (q) => { const { p0, p1, al } = q.data, on = (p, s) => add(s.map((i) => p[i])); return add(p0) === 100 && add(p1) === 100 && q.answer === Math.max(...every(range(0, p0.length - 1)).filter((s) => on(p0, s) <= al).map((s) => on(p1, s))); },
    (q) => { const { k } = q.data, p0 = [30, 25, 20, 15, 6, 3, 1], p1 = [2, 4, 8, 16, 20, 24, 26], on = (p, s) => add(s.map((i) => p[i])), all = range(0, 6), R = all.filter((i) => p1[i] >= k * p0[i]); return ordered(q, every(all).every((s) => on(p0, s) > on(p0, R) || on(p1, s) <= on(p1, R))); },
  ],
};
