// Chapter 30. Likelihoods are climbed numerically; errors and informations are added up over all outcomes.
import { assert, range, add, C, close, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1e-3, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** Where a log-likelihood with one top is greatest, by golden section. */
const top = (f, a, b) => { const g = (Math.sqrt(5) - 1) / 2; for (let i = 0; i < 200; i++) { const x = b - g * (b - a), y = a + g * (b - a); if (f(x) > f(y)) b = y; else a = x; } return (a + b) / 2; };
const pois = (l) => { let g = -l; const p = [Math.exp(g)]; for (let k = 1; k < l + 40 + 12 * Math.sqrt(l); k++) { g += Math.log(l / k); p.push(Math.exp(g)); } return p; };
const simpson = (f, a, b, n = 4000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };

export default {
  'best-explanation': [
    (q) => { const { n, k, a, b } = q.data, L = (p, m = 1) => p ** (k * m) * (1 - p) ** ((n - k) * m), p = top((x) => k * Math.log(x) + (n - k) * Math.log(1 - x), 1e-6, 1 - 1e-6), area = simpson((x) => L(x), 0, 1); return sameClaims(q, (x) => ({ ratio: L(a) / L(b), odds: p / (1 - p), pair: p * p, area: Math.abs(area - 1) < 1e-3, order: false, twice: Math.log(L(a, 2) / L(b, 2)) / Math.log(L(a) / L(b)) || 2 }[x]), 1e-5); },
    (q) => { const d = q.data; if (d.kind === 'cut') return is(q, top((m) => add(d.t.map((t) => -Math.log(m) - t / m)) - ((d.n - d.t.length) * d.T0) / m, 1, 1e5), 1e-4); return close(q.answer, top((l) => -d.z * l + (d.n - d.z) * Math.log(1 - Math.exp(-l)), 1e-6, 20), 1e-4); },
    (q) => { const d = q.data; if (d.kind === 'mark') { const L = (N) => { let s = 0; for (let i = 0; i < d.C; i++) s += Math.log(i < d.R ? (d.M - i) / (N - i) : (N - d.M - (i - d.R)) / (N - i)); return s; }; const N = q.answer, lo = d.M + d.C - d.R; return N >= lo && L(N) > L(N + 1) && (N === lo || L(N) > L(N - 1)); } const { a, b, n1, n2, n3 } = d; return is(q, top((t) => n1 * Math.log(a * t) + n2 * Math.log(b * t) + n3 * Math.log(1 - (a + b) * t), 1e-7, 1 / (a + b) - 1e-9), 1e-5); },
  ],
  'bias-that-pays': [
    (q) => { const { kind, m, v } = q.data, [x, y] = q.fields.map((f) => f.answer), [M, V] = [() => [x / y, x / y / y], () => { const p = range(0, x).map((k) => C(x, k) * y ** k * (1 - y) ** (x - k)), e = add(p.map((w, k) => w * k)); return [e, add(p.map((w, k) => w * (k - e) ** 2))]; }, () => [simpson((t) => t, x, y) / (y - x), simpson((t) => (t - (x + y) / 2) ** 2, x, y) / (y - x)], () => [x + y, simpson((t) => ((t - y) ** 2 * Math.exp(-t / y)) / y, 0, 50 * y)]][kind](); return close(M, m, 1e-6 * Math.max(1, m)) && close(V, v, 1e-5 * Math.max(1, v)); },
    (q) => { const { n, a, p } = q.data, w = range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k)), mse = (f) => add(w.map((x, k) => x * (f(k) - p) ** 2)); return close(q.fields[0].answer, mse((k) => k / n), 1e-7) && close(q.fields[1].answer, mse((k) => (k + a) / (n + 2 * a)), 1e-7); },
    (q) => { const { kind, n, mean, sq, target } = q.data, c = val(q); let E = null; if (kind === 1) E = (f) => simpson((x) => f(x) * n * x ** (n - 1), 0, 1); if (kind === 2) { const lg = add(range(1, n - 1).map(Math.log)); E = (f) => simpson((x) => f(x) * Math.exp((n - 1) * Math.log(x) - x - lg), 1e-9, n + 14 * Math.sqrt(n) + 20); } if (kind === 3) E = (f) => add(pois(mean).map((w, k) => w * f(k))); const err = (d) => (E ? E((x) => (d * x - target) ** 2) : d * d * sq - 2 * d * mean * target + target ** 2), h = 0.02 * c; return err(c) < err(c - h) && err(c) < err(c + h) && Math.abs(err(c - h) - err(c + h)) < 0.02 * (err(c + h) - err(c)) + 1e-9; },
    null, (q) => { const { version } = q.data, t = q.bad < 0 ? '' : q.lines[q.bad]; return [/Take roots/, /frac\{1\}\{\\bar X\}\\right\] = \\lambda/, /no longer affect the average/][version]?.test(t) ?? q.bad === -1; },
  ],
  'information-kept': [
    (q) => { const { l, n } = q.data, E = (f) => simpson((x) => f(x) * l * Math.exp(-l * x), 0, 45 / l), v = E((x) => (1 / l - x) ** 2), m = E((x) => 1 / l - x); return sameClaims(q, (x) => ({ se: 1 / Math.sqrt(n * v), info: v, half: n * 4, score: Math.abs(n * m) < 1e-4 ? 0 : m, slope: n * v, bias: n / (n - 1) > 1 }[x]), 1e-5); },
    (q) => { const { kind, x, back } = q.data, h = 1e-5, info = (f) => { const p = f(1), d = (f(1 + h) - f(1 - h)) / 2 / h; return (d * d) / p / (1 - p); }; const full = kind ? 1 : add(pois(x).map((w, k) => w * (k - x) ** 2)), part = info((s) => Math.exp(-x * s)), f = part / full; return back ? q.answer * f >= 1 - 1e-6 && (q.answer - 1) * f < 1 : close(q.answer, f, 1e-4); },
    (q) => { const { a, b, c, n, known } = q.data; const worst = Math.max(...range(-20000, 20000).map((i) => { const s = i / 1000; return 1 / (a + 2 * b * s + c * s * s); })); return is(q, known ? worst * a : worst / n, 2e-3); },
    (q) => { const { l } = q.data, n = q.data.n, p = pois(n * l), lo = add(p.map((w, k) => w * (k / n - l) ** 2)); return ordered(q, close(lo, l / n, 1e-6 * l) && q.claim.includes(`when $\\lambda = ${l}$`)); },
  ],
};
