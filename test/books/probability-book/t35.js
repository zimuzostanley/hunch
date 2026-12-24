// Chapter 35. Variances are recomputed from covariances or integrals, acceptance chances from the balance of flows.
import { assert, add, area, bell } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);

export default {
  'spending-draws': [
    null,
    (q) => { const { w, s1, s2, N } = q.data, v = (n) => (w * s1) ** 2 / n + ((1 - w) * s2) ** 2 / (N - n), n = q.fields[0].answer; return v(n) <= v(n * 1.001) && v(n) <= v(n * 0.999) && ok(q.fields[1].answer, Math.sqrt(v(n)), 1e-6); },
    (q) => { const { f, g, q: u, i } = q.data, m = add(f.map((x, j) => (x / 20) * g[j])); if (!u) { const Q = frac(q); return ok(((f[i] / 20) * g[i]) / Q, m, 1e-6); } const v = (p, h) => add(p.map((x, a) => add(p.map((y, b) => ((x / 20) * (y / 20) * (h[a] - h[b]) ** 2) / 2)))); return ok(q.fields[0].answer, v(f, g), 1e-6) && ok(q.fields[1].answer, v(u, g.map((x, j) => (x * f[j]) / u[j])), 1e-6); },
    null,
  ],
  'walks-that-sample': [
    null,
    (q) => { const { c, x0, k, e } = q.data; let m = x0, n = 0; if (k) { for (let i = 0; i < k; i++) { const y = c * m; m = c * y; } return ok(q.answer, m); } while (m >= e) { m = c * (c * m); n++; } return q.answer === n; },
    (q) => { const { a, n, N } = q.data, of = (k) => { let s = 0; for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) s += a ** Math.abs(i - j); return s / k; }; if (n) return ok(q.answer, of(n)); return ok(q.answer / N, 2 * of(1600) - of(800), 1e-3); },
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/leave them out/, /long run has been reached/, /can reach every possible pair/][version]?.test(t) ?? q.bad === -1; },
  ],
};
