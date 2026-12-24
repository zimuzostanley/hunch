// Chapter 21. Normal approximations are compared with exact binomial sums where the question allows it.
import { assert, range, add, close, sameLetters, Phi } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const bin = (n, p) => { const o = []; let l = n * Math.log(1 - p); for (let k = 0; k <= n; k++) { o.push(Math.exp(l)); l += Math.log(((n - k) / (k + 1)) * (p / (1 - p)) || 1e-300); } return o; };
const moments = (L) => { const m = add(L.map(([x, p]) => x * p)), c = (k) => add(L.map(([x, p]) => p * (x - m) ** k)); return { m, v: c(2), t: c(3) }; };
const law = ({ f, p, l }) => (f === 'exp' ? range(0, 39999).map((i) => [(i + 0.5) / 1000, Math.exp(-(i + 0.5) / 1000) / 1000]) : f === 'bern' ? [[0, 1 - p], [1, p]] : (() => { let w = Math.exp(-l); return range(0, 80).map((k) => { const x = [k, w]; w *= l / (k + 1); return x; }); })());
const area = (f, a, b, n) => { let s = 0; for (let i = 0; i < n; i++) s += f(a + ((i + 0.5) * (b - a)) / n); return (s * (b - a)) / n; };
/** Is the integral of f over (1, infinity) finite? Compare two far stretches on a log scale. */
const finite = (f) => { const g = (a, b) => area((s) => f(Math.exp(s)) * Math.exp(s), a, b, 400), x = g(100, 200), y = g(200, 300); return y < 0.9 * x || x < 1e-9; };

export default {
  'standard-units-and-edges': [
    (q) => { const { n, m, s, k, x } = q.data, two = [m - s, m + s], v = add(two.map((y) => (y - m) ** 2 / 2)), sdS = Math.sqrt(add(range(1, n).map(() => v))); return sameLetters(q, q.data.claims.map(([name, w]) => ({ div: () => close(w, sdS), at: () => close(w, (x - n * m) / sdS), avg: () => close(w, m + sdS / n, 1e-4), four: () => typeof w === 'number' && close(w, Math.sqrt(k * n * v) / sdS), shape: () => true, indep: () => close((n * n * v) / sdS ** 2, 1) })[name]())); },
    // The whole numbers wanted are picked out one by one. The edge must have them all on its right side and every other one on the wrong side.
    null,
    (q) => { const { n, p, a, b } = q.data, B = bin(n, p), ex = add(B.slice(a, b + 1)); return Math.abs(ex - q.answer) < 0.02; },
  ],
  'planning-with-the-bell': [
    (q) => { const { nA, nB, a, b } = q.data, v = (p, n) => add([[0, 1 - p], [1, p]].map(([x, w]) => w * (x - p) ** 2)) / n; return is(q, (b - a) / Math.sqrt(v(a, nA) + v(b, nB)), 1e-6); },
    (q) => { const { m, s, z, L } = q.data; let n = 0; while (m * (n + 1) + z * s * Math.sqrt(n + 1) <= L) n++; return q.answer === n; },
    (q) => { const { t, n, ask } = q.data, M = moments(law(q.data)), g = (N) => (N * M.t) / (N * M.v) ** 1.5; if (ask === 'skew') return is(q, g(n), 1e-3); let N = 1; while (Math.abs(g(N)) > t * (1 + 1e-4)) N++; return Math.abs(N - q.answer) <= 1 + 3e-4 * N; },
  ],
  'when-bells-appear': [
    // The mean of X^2 is the integral of 2xP(|X| > x).
    (q) => sameLetters(q, q.data.it.map((x) => finite((t) => 2 * t * { tail: () => t ** -x.a, u: () => t ** (-1 / x.c), bern: () => 0, exp: () => t ** (-x.L / x.g), log: () => Math.exp(-(Math.log(t) ** 2) / 2 / x.L), cauchy: () => (2 / Math.PI) * Math.atan(1 / t), poi: () => (t > 50 ? 0 : 1) }[x.k]()))),
    (q) => { const { n, k, m, s, N, a, l, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) { const B = bin(n, 0.5); return add(B.slice(n / 2 - k, n / 2 + k + 1)) < 0.5 && /number of heads is very probably/.test(bad); } if (version === 1) return N > 1 && Math.abs(2 * Phi(1.96 / Math.sqrt(N)) - 1 - 0.95) > 0.3 && /incomes themselves/.test(bad) && m > 0 && s > 0; if (version === 2) return finite((t) => t ** -a) && !finite((t) => 2 * t * t ** -a) && /as the mean exists/.test(bad); let w = 0, sum = 0; const M = Math.max(400, 20 * l); for (let j = 0; j <= M; j++) { w = Math.exp(-M + j * Math.log(M) - (w0[j] ??= j ? w0[j - 1] + Math.log(j) : 0)); sum += w; } return q.bad === -1 && Math.abs(sum - 0.5) < 0.03; },
  ],
};
const w0 = [];
