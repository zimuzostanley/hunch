// Chapter 33. Entropies come from full joint tables, codes from filling a tree, best models from a search.
import { assert, range, add, C, sameClaims, ordered } from './tools.js';

const ok = (a, b, tol = 1e-6) => { assert.ok(Math.abs(a - b) <= tol, `${a} against ${b}`); return true; };
const frac = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const ent = (ps) => add(ps.filter((p) => p > 0).map((p) => (p * Math.log(1 / p)) / Math.LN2));
/** Shared information of a joint table given as rows. */
const shared = (J) => { const R = J.map(add), K = J[0].map((_, j) => add(J.map((row) => row[j]))); return add(J.flatMap((row, i) => row.map((p, j) => (p > 0 ? p * Math.log2(p / R[i] / K[j]) : 0)))); };
const search = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 120; i++) { const x = b - g * (b - a), y = a + g * (b - a); if (f(x) < f(y)) b = y; else a = x; } return (a + b) / 2; };

export default {
  'surprise-in-bits': [
    null,
    (q) => { const { N, k } = q.data; let m = 0, reach = 1; while (reach < N) { reach *= k; m++; } return q.answer === m; },
    (q) => { const { ls, L } = q.data, taken = new Uint8Array(2 ** L); ls.forEach((l) => { const w = 2 ** (L - l); for (let s = 0; s < taken.length; s += w) if (!taken.slice(s, s + w).some(Boolean)) { taken.fill(1, s, s + w); return; } throw new Error('no room'); }); return q.answer === taken.filter((x) => !x).length; },
    (q) => { const { kind, s, d } = q.data, F = [(x) => Math.max(0, Math.min(1, x / s)), null, (x) => (x < 0 ? 0 : 1 - Math.exp(-x / s))][kind], u = s / 2000, step = Math.max(d, u), cells = kind === 0 ? range(0, Math.ceil(s / step)) : range(kind === 1 ? -Math.ceil((7 * s) / step) : 0, Math.ceil((kind === 1 ? 7 * s : 30 * s) / step)), cell = (i) => (kind === 1 ? (step * Math.exp(-(((i * step) / s) ** 2) / 2)) / s / Math.sqrt(2 * Math.PI) : F((i + 1) * step) - F(i * step)); return ok(q.answer, ent(cells.map(cell)) + Math.log2(step / d), 0.004); },
    (q) => { const { kind, p, n, a, b } = q.data; return ok(q.answer, ent(kind ? [p, ...Array(n - 1).fill((1 - p) / (n - 1))] : [...Array(a).fill(p / a), ...Array(b).fill((1 - p) / b)])); },
  ],
  'shared-information': [
    (q) => { const { hx, hy, h } = q.data, I = Math.round(10 * (hx + hy - h)) / 10; let n = 1; while (Math.log2(n) < hx - 1e-9) n++; return sameClaims(q, (x) => ({ cond: Math.round(10 * (hx - I)) / 10, mut: I, ind: Math.abs(I) < 1e-9, det: Math.abs(h - hx) < 1e-9, more: false, size: n }[x]), 1e-6); },
    (q) => { const { xs, ys } = q.data, ks = [...new Set(ys)]; return ok(q.answer, shared(xs.map((_, i) => ks.map((k) => (ys[i] === k ? 1 / xs.length : 0))))); },
    (q) => { const { a, s, f } = q.data, J = [[a * s, a * (1 - s)], [(1 - a) * f, (1 - a) * (1 - f)]], [h0, h1, hh] = q.fields.map((x) => x.answer), c = J[0][0] + J[1][0]; return ok(h0, ent([a, 1 - a])) && ok(h1, ent([J[0][0] / c, J[1][0] / c])) && ok(h0 - hh, shared(J)); },
    (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/share no information/, /hold more bits/, /for each value/][version]?.test(t) ?? q.bad === -1; },
  ],
  'price-of-a-wrong-model': [
    (q) => { const { A, B, y } = q.data, f = (Z) => -Math.log2(Z.reduce((s, x, i) => s * (y[i] ? x : 1 - x), 1)) / y.length; return ok(q.fields[0].answer, f(A)) && ok(q.fields[1].answer, f(B)); },
    null, (q) => { const { p, q: u, F } = q.data, mean = (n, f) => add(range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k) * f(k, n - k))); const one = mean(6, (h, t) => Math.log2((p / u) ** h * ((1 - p) / (1 - u)) ** t)) / 6; if (F) return q.answer * one >= Math.log2(F) - 1e-6 && (q.answer - 1) * one < Math.log2(F); return ok(q.answer, mean(6, (h, t) => Math.log2((2 * u) ** h * (2 * (1 - u)) ** t)) / 6); },
    (q) => { const { w, kind } = q.data, n = w.length - 1, fact = (k) => add(range(1, k).map(Math.log)), cost = (t) => -add(w.map((x, k) => (x / 20) * (kind ? k * Math.log(t) - t - fact(k) : Math.log(C(n, k)) + k * Math.log(t) + (n - k) * Math.log(1 - t)))); return ok(frac(q), search(cost, 1e-6, kind ? n + 1 : 1 - 1e-6), 1e-5); },
    (q) => { const { a, b } = q.data, m = a / b, u = m / (m + 1), g = range(0, 4000).map((k) => (1 - u) * u ** k), rivals = [[0, 1 - m / (Math.ceil(m) + 1)], [Math.ceil(m) + 1, m / (Math.ceil(m) + 1)]]; const flat = Number.isInteger(2 * m) ? range(0, 2 * m).map(() => 1 / (2 * m + 1)) : [1]; return ordered(q, Math.abs(add(g.map((p, k) => p * k)) - m) < 1e-6 && ent(g) > ent(rivals.map(([, p]) => p)) && ent(g) > ent(flat)); },
  ],
};
