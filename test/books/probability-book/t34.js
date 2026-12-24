// Chapter 34. Slopes are measured by small steps, best fits found by search, mixtures and forecasts by integrating or by listing cases.
import { assert, range, add, C, bell, area, ordered } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const like = (pts, w, b) => add(pts.map(([x, y]) => { const e = Math.exp(w * x + b); return Math.log(y ? e / (1 + e) : 1 / (1 + e)); }));
const root = (f, a, b) => { for (let i = 0; i < 100; i++) { const m = (a + b) / 2; if (f(m) > 0 === f(b) > 0) b = m; else a = m; } return (a + b) / 2; };

export default {
  'training-as-climbing': [
    null,
    (q) => { const { a, m, c, n } = q.data; let w = 0, b = 0; for (let i = 0; i < 60; i++) { const p = 1 / (1 + Math.exp(-b - w)), z = 1 / (1 + Math.exp(-b)), g = [a - m * p, a - m * p + c - n * z], A = m * p * (1 - p), B = n * z * (1 - z); let dw = g[0] / A - (g[1] - g[0]) / B, db = (g[1] - g[0]) / B; const s = Math.max(1, Math.abs(dw), Math.abs(db)); dw /= s; db /= s; w += dw; b += db; } assert.ok(q.ask.includes(`Of ${m} `) && q.ask.includes(`Of ${n} `)); return ok(frac(q) / Math.exp(w), 1, 1e-6); },
    null,
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/at which it is greatest/, /times as many independent points/, /really is 0/][version]?.test(t) ?? q.bad === -1; },
  ],
  'hidden-groups': [
    null,
    (q) => { const { xs, w } = q.data, [s, A, B] = q.fields.map((f) => f.answer), tens = xs.flatMap((x, i) => range(1, 10).map((k) => [x, k <= Math.round(10 * w[i])])), a = tens.filter((t) => t[1]).map((t) => t[0]), b = tens.filter((t) => !t[1]).map((t) => t[0]); return ok(s, a.length / tens.length) && ok(A, add(a) / a.length) && ok(B, add(b) / b.length); },
    (q) => { const { xs, from } = q.data; let c = from; for (let i = 0; i < 40; i++) { const g = [[], []]; xs.forEach((x) => g[Math.abs(x - c[0]) < Math.abs(x - c[1]) ? 0 : 1].push(x)); c = g.map((s) => add(s) / s.length); } return ok(q.fields[0].answer, c[0]) && ok(q.fields[1].answer, c[1]); },
    (q) => { /* run EM on a small mixture of coins and watch the likelihood */ const data = [1, 2, 8, 9, 7, 3], n = 10; let [p, u, v] = [0.4, 0.3, 0.6], last = -Infinity, up = true; for (let i = 0; i < 30; i++) { const f = (h, t) => C(n, h) * t ** h * (1 - t) ** (n - h), l = add(data.map((h) => Math.log(p * f(h, u) + (1 - p) * f(h, v)))); if (l < last - 1e-12) up = false; last = l; const w = data.map((h) => (p * f(h, u)) / (p * f(h, u) + (1 - p) * f(h, v))), W = add(w); u = add(w.map((x, k) => x * data[k])) / W / n; v = add(w.map((x, k) => (1 - x) * data[k])) / (data.length - W) / n; p = W / data.length; } return ordered(q, up); },
  ],
  'honest-probabilities': [
    null,
    (q) => { const { w, ps } = q.data; let right = 0; ps.forEach((p, i) => { const yes = w[i] * p, no = w[i] * (20 - p); right += p > 10 ? yes : no; }); return ok(frac(q), right / 400); },
    null,
    (q) => { const { a, b, c } = q.data, best = range(1, 9999).map((i) => i / 10000).filter((p) => c < b * p && c < a * (1 - p)); return ok(q.fields[0].answer, best[0], 1.1e-4) && ok(q.fields[1].answer, best.at(-1), 1.1e-4); },
    (q) => { const { a, b, k } = q.data, mom = (i) => range(0, i - 1).reduce((s, j) => (s * (a + j)) / (a + b + j), 1), m = mom(1), own = mom(2) - m * m; /* chance of h successes in k trials, p averaged out, one trial at a time */ let d = [1]; for (let i = 0; i < k; i++) { const e = Array(i + 2).fill(0); d.forEach((x, h) => { const s = (a + h) / (a + b + i); e[h + 1] += x * s; e[h] += x * (1 - s); }); d = e; } const all = add(d.map((x, h) => x * (h / k - m) ** 2)); return ok(frac(q), own / all, 1e-6); },
  ],
};
