// Chapter 37. Staircases and escaping areas are integrated on grids; ceilings are measured scale by scale.
import { assert, range, add, area, ordered } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const letters = (flags) => flags.map((t, i) => (t ? 'ABCDE'[i] : '')).join('');

/** Each family as [support for n, height]. */
const PART = [(c, d) => [(n) => [0, 1 / d / n], (n) => c * n], (c, d) => [(n) => [0, d * n], (n) => c / n], (c, d) => [(n) => [n, n + d], () => c], (c, d) => [() => [0, d], (n) => c * (1 + 1 / n)], (c, d) => [(n) => [0, d - 1 / n], () => c], (c, d) => [(n) => [0, 40 / d / n], (n, x) => c * n * Math.exp(-d * n * x)], (c) => [() => [0, 1], (n, x) => c * x ** n]];

export default {
  'integrals-from-levels': [
    (q) => { const { a, b, m, cap } = q.data, cells = m * a * b; return ok(frac(q), add(range(0, cells - 1).map((i) => { const x = ((i + 0.5) * b) / cells; return (Math.min(cap, Math.floor(a * x * m) / m) * b) / cells; })), 1e-7); },
    (q) => {
      const { d, e, a, b, w, right } = q.data, sum = (g, h, s, K) => add(range(1, K).map((k) => s * (h - 1) * (g / h) ** k)), grows = (g, h) => sum(g, h, 1, 400) > 1.5 * sum(g, h, 1, 200), p = grows(a, d), n = grows(b, e), shown = q.options[q.right];
      if (shown !== right) return false; if (p && n) return /no mean/.test(right); if (p) return right === 'It is $\\infty$.'; if (n) return right === 'It is $-\\infty$.';
      const t = right.match(/\$(-?)(?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/), v = (t[1] ? -1 : 1) * (t[4] ? Number(t[4]) : t[2] / t[3]); return ok(v, sum(a, d, w, 400) - sum(b, e, 1 - w, 400), 1e-6);
    },
    (q) => { const { kind, r, g, c, a, m, b } = q.data; if (kind === 0) return ok(frac(q), add(range(1, 3000).map((n) => (r ** n - r ** (n + 1)) * add(range(1, Math.min(n, 60)).map((k) => c * g ** k)) * (n <= 60 ? 1 : 0))) + (r ** 61) * add(range(1, 60).map((k) => c * g ** k)) + add(range(61, 3000).map((k) => c * Math.exp(k * Math.log(g * r)))), 1e-4 * frac(q)); if (kind === 1) return ok(frac(q), area((x) => (x >= 1 ? c * m : (c * (1 - x ** (a * m))) / (1 - x ** a)), 0, 1, 2000), 1e-6 * frac(q)); const P = (k) => (k <= c ? 1 : b / g / (k - c) / (k - c + 1)), K = 20000; return P(c + 1) <= 1 && ok(frac(q), add(range(1, K).map((k) => k * (P(k) - P(k + 1)))) + K * P(K + 1), 1e-3); },
    (q) => { const { v, G, kind } = q.data; return ordered(q, !kind || (G > Math.abs(v) && q.lines.some((l) => l.includes(`$${G + v} \\le ${G} + `)) && q.lines.some((l) => l.includes(`$${G - v} \\le ${G} - `)))); },
  ],
  'where-area-escapes': [
    (q) => { const { i, j, c, d, e, f } = q.data, two = [PART[i](c, d), PART[j](e, f)], at = (n) => add(two.map(([s, h]) => { const [lo, hi] = s(n); return area((x) => h(n, x), lo, hi, 4000); })), n = 1e9, lim = area((x) => add(two.map(([s, h]) => { const [lo, hi] = s(n); return x > lo && x < hi ? h(n, x) : 0; })), 1e-4, 10.0001, 20000); return ok(q.fields[0].answer, at(3000), 0.03) && ok(q.fields[1].answer, lim, 0.03); },
    (q) => { const { dom, items } = q.data; return q.answer === letters(items.map(([t, p, q2]) => {
      const h = (n) => [n ** p, n ** -p, n ** -p][t], w = (n) => [n ** -q2, n ** q2, q2][t]; if (!dom) return h(1e6) * w(1e6) < 1e-3;
      /* the lowest ceiling, cut where the support ends at n = 2^j; sliding blocks fill [n, 2n] at every n */
      const piece = (k) => { const n = 2 ** k; return t === 2 ? n * h(n) : h(n) * Math.abs(w(n) - w(2 * n)); }, sum = (K) => add(range(0, K).map(piece)); return sum(80) < 1.2 * sum(40); })); },
    (q) => { const { kind, uni, L, l, t } = q.data, g = [(x, s) => Math.max(x - s, 0), (x, s) => Math.abs(x - s), Math.min, Math.max, (x, s) => Math.max(x - s, 0) ** 2][kind], end = uni ? L : 60 / l, f = uni ? () => 1 / L : (x) => l * Math.exp(-l * x), h = (s) => area((x) => g(x, s) * f(x), 0, s, 2000) + area((x) => g(x, s) * f(x), s, end, 6000), z = 1e-3; return ok(q.answer, (h(t + z) - h(t - z)) / 2 / z, 1e-3 + Math.abs(q.answer) * 1e-3); },
    (q) => { const { version, c, d } = q.data; if (version === 1 && Math.abs((c * 7) / (d * 7) - c / d) > 1e-9) return false; return q.bad === [-1, 2, 2, 1, 2, 2][version] && (q.bad < 0 || [null, /so the means tend to 0/, /is a ceiling/, /endless sum is the sum/, /sum of zeros/, /no Lebesgue integral either/][version].test(q.lines[q.bad])); },
  ],
};
