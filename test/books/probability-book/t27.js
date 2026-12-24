// Chapter 27. Chains are solved from their rates, by linear equations or by adding up weights.
import { assert, range, add, close, solve, sameClaims } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-6) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** Long-run shares from a table of rates (diagonal ignored). */
const still = (R) => { const n = R.length, A = range(0, n - 1).map((j) => (j === n - 1 ? Array(n).fill(1) : range(0, n - 1).map((i) => (i === j ? -add(R[j].map((x, k) => (k === j ? 0 : x))) : R[i][j])))); return solve(A, [...Array(n - 1).fill(0), 1]); };
/** Long-run shares of a birth and death chain with rates up(n), down(n). */
const line = (up, down) => { const w = [1]; for (let n = 0; n < 60000 && w[n] > 1e-14 * (1 + n); n++) w.push((w[n] * up(n)) / down(n + 1)); const s = add(w); return w.map((x) => x / s); };
const mean = (w) => add(w.map((x, n) => n * x));

export default {
  'rates-and-stays': [
    (q) => { const { R, i, j, k } = q.data, t = add(R[i]), pi = still(R), pi2 = still(R.map((x) => x.map((y) => 2 * y))); return sameClaims(q, (x) => ({ stay: 1 / t, age: 1 / t, jump: R[i][j] / t, diag: -add(R[j]), scale: pi2[k] / pi[k], back: (R[i][j] / t) * (R[j][i] / add(R[j])) }[x])); },
    (q) => { const { n, k, m, i } = q.data; return is(q, still([[0, k / n / m[0], (n - k) / n / m[0]], [1 / m[1], 0, 0], [1 / m[2], 0, 0]])[i]); },
    (q) => { const { a, b, t, up } = q.data; let p = up ? 1 : 0; const f = (x) => b * (1 - x) - a * x, h = t / 4000; for (let i = 0; i < 4000; i++) { const u = f(p), v = f(p + (h * u) / 2), w = f(p + (h * v) / 2), z = f(p + h * w); p += (h * (u + 2 * v + 2 * w + z)) / 6; } return is(q, p, 1e-6); },
    (q) => { const { n, k, a, b } = q.data, A = range(0, k - 1).map((i) => range(0, k - 1).map((j) => (i === j ? (n - i) * a + (i ? b : 0) : j === i + 1 ? -(n - i) * a : j === i - 1 ? -b : 0))); return is(q, solve(A, Array(k).fill(1))[0], 1e-5); },
  ],
  'near-full-load': [
    (q) => { const { l, m } = q.data, w = line(() => l, () => m), w2 = line(() => 2 * l, () => 2 * m), W = add(w.map((x, n) => (x * (n + 1)) / m)), W2 = add(w2.map((x, n) => (x * (n + 1)) / (2 * m))); return sameClaims(q, (x) => ({ L: mean(w), W, free: w[0], both: mean(w2) / mean(w), time: W2 / W, two: 1 - w[0] - w[1] }[x]), 1e-5 * (1 + l)); },
    (q) => { const { l, m, k, twist, byL } = q.data, L = (a, b) => mean(line(() => a, () => b)), W = (a, b) => L(a, b) / a; return twist ? close(W(q.answer ?? val(q), m), W(l, m) / k, 1e-5) : close(byL ? L(l, val(q)) : W(l, val(q)), (byL ? L(l, m) : W(l, m)) / k, 1e-4); },
    (q) => { const { l, m, kind } = q.data, w = line(() => l, (n) => Math.min(n, 2) * m), W = mean(w) / l; if (kind === 0) return is(q, mean(line(() => l / 2, () => m)) / (l / 2) / W, 1e-5); return is(q, kind === 1 ? 1 - w[0] - w[1] : 60 * W, 1e-5); },
    (q) => { const { f, l, m1, m2, kind } = q.data, [a, b] = solve([[1, -f], [-1, 1]], [l, 0]), u = a / m1, v = b / m2, P = (x, y) => (x < 0 || y < 0 ? 0 : u ** x * v ** y); range(0, 3).forEach((x) => range(0, 3).forEach((y) => assert.ok(close(P(x, y) * (l + (x ? m1 : 0) + (y ? m2 : 0)), l * P(x - 1, y) + m1 * P(x + 1, y - 1) + m2 * (1 - f) * P(x, y + 1) + m2 * f * P(x - 1, y + 1), 1e-9 * 100)))); return is(q, kind ? (1 - u) * (1 - v) : (mean(line(() => a, () => m1)) + mean(line(() => b, () => m2))) / l, 1e-5); },
    (q) => { const { l, m, version } = q.data, w = line(() => l, () => m); if (version === 0) return /quiet ones/.test(q.lines[q.bad]) && close(1 - w[0], l / m, 1e-6); if (version === 1) return /adds up to 1/.test(q.lines[q.bad]); if (version === 2) return /made of services/.test(q.lines[q.bad]); return q.bad === -1 && close(mean(w) - (1 - w[0]), (l * l) / (m * (m - l)), 1e-3); },
  ],
  'who-is-inside': [
    null,
    (q) => { const { v, T0 } = q.data, c = range(0, T0 - 1).map((h) => v.filter(([a, b]) => a <= h && h < b).length); return close(q.fields[0].answer, add(c) / T0, 0.0006) && q.fields[1].answer === Math.max(...c); },
    (q) => { const { c, u, s, q: line0 } = q.data, W = val(q), rate = (c * u) / 100 / s; return close(rate * W, line0 + (c * u) / 100, 1e-6 * 100); },
    (q) => { const { n, s, u, z } = q.data, W = val(q), done = u / 100 / s; return close(done * (z + W), n, 1e-6 * 10) && W >= s; },
  ],
};
