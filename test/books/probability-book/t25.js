// Chapter 25. A stream is cut into many short slots, or laid out by its exponential gaps, and followed.
import { assert, range, add, C, close, texValue, sameLetters } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const area = (f, a, b, n = 4000) => { let s = 0; for (let i = 0; i < n; i++) s += f(a + ((i + 0.5) * (b - a)) / n); return (s * (b - a)) / n; };
/** Chances of 0, 1, 2, ... events when small slots each hold one with chance rate times width; the error of the slots is removed by halving them. */
const slots = (rate, a, b, K, n) => { let u = [1, ...Array(K).fill(0)]; const h = (b - a) / n; for (let i = 0; i < n; i++) { const p = rate(a + (i + 0.5) * h) * h, v = u.map((x, k) => x * (1 - p) + (k ? u[k - 1] * p : 0)); u = v; } return u; };
const law = (rate, a, b, K) => { const x = slots(rate, a, b, K, 4000), y = slots(rate, a, b, K, 8000); return y.map((v, k) => 2 * v - x[k]); };
const num = (v) => (typeof v === 'number' ? v : texValue(String(v).replace(/\$/g, '')));

export default {
  'count-or-wait': [
    (q) => { const { n, l, t, late } = q.data, p = add(law(() => l, 0, t / 60, n - 1)); return is(q, late ? p : 1 - p, 2e-5); },
    null, (q) => { const { p0, a, b, k } = q.data; let lo = 0, hi = 5; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (Math.exp(-m * a) > p0) lo = m; else hi = m; } return is(q, 1 - add(law(() => lo, 0, b, k - 1)), 2e-5); },
    (q) => { const { l, s, t, n, k } = q.data, pm = (m) => { const o = [Math.exp(-m)]; for (let i = 1; i < 260; i++) o.push((o[i - 1] * m) / i); return o; }, A = pm(l * s), B = pm(l * (t - s)); return sameLetters(q, q.data.claims.map(([name, v]) => ({
      cov: () => { let xy = 0; A.forEach((p, i) => B.forEach((w, j) => { xy += p * w * i * (i + j); })); return close(num(v), xy - l * s * l * t, 1e-5); }, more: () => close(num(v), add(B.map((p, j) => p * (n + j))), 1e-6),
      less: () => { const w = range(0, n).map((i) => A[i] * B[n - i]); return close(num(v), add(w.map((x, i) => x * i)) / add(w), 1e-6); },
      when: () => close(num(v), area((x) => add(range(0, k - 1).map((i) => C(n, i) * (x / t) ** i * (1 - x / t) ** (n - i))), 0, t), 1e-4), free: () => true, joint: () => false }[name]()))); },
    (q) => { const { l, g, a, b, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) return close(area((x) => (x * x * Math.exp(-x / g)) / g / g, 0, 60 * g), 2 * g, 1e-2) && /typical gap/.test(bad); if (version === 1) return b > a && /are independent\.$/.test(bad) && /N\(1\)/.test(bad); if (version === 2) return /so to more non-buyers/.test(bad); const t = 1.7 / l, p = add(law(() => l, 0, t, 1)); return q.bad === -1 && close(p, Math.exp(-1.7) * 2.7, 1e-5) && q.lines[3].includes(`e^{-${l}t} + ${l}t`); },
  ],
  'mix-and-split': [
    null,
    (q) => { const { l, kind, b, t } = q.data; return is(q, area((u) => l * { uni: Math.max(0, 1 - u / b), fix: u < b ? 1 : 0, exp: Math.exp(-u / b) }[kind], 0, t, 24000), 2e-3); },
    // Poisson weights on the number missed, updated by the chance of the three counts seen.
    (q) => { const { l, p, q: w, a, b, c } = q.data, found = a + b - c; let lg = 0, s = 0, m = 0; const L = []; for (let miss = 0; miss < 400; miss++) { lg = miss ? L[miss - 1] + Math.log((l * (1 - p) * (1 - w)) / miss) : 0; L.push(lg); } const top = Math.max(...L); L.forEach((x, i) => { const e = Math.exp(x - top); s += e; m += e * i; }); return is(q, found + m / s, 1e-5); },
  ],
  'uneven-rates': [
    null,
    (q) => { const { k, c, p } = q.data; return close(slots((t) => c * t ** k, 0, q.answer, 0, 200000)[0], 1 - p, 1e-3); },
    (q) => { const { n, k, a, b, T, s } = q.data, whole = area((t) => a + b * t, 0, T, 40), f = (t) => ((a + b * t) * 3) / whole, A = law(f, 0, s, n), B = law(f, s, T, n), w = range(0, n).map((i) => A[i] * B[n - i]); return is(q, w[k] / add(w), 1e-4); }, // given the count, only the shape of the rate matters, so it is scaled down
  ],
};
