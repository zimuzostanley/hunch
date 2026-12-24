// Checks for the arguments and proofs of site/books/probability-book/wide-*.js, by name.
// FAULTS works like the table in lines.js: one entry a line, a function of the problem's numbers (d), the numbers printed in the line (n) and
// those in the claim (c) that says whether the line is true, or 1 for a line that only sets the scene or applies a rule already checked. The
// first line that comes out false must be the one the book marks; if none does, the argument must be marked as sound.
// PROOFS gives for each proof the lines that each line uses, read here and not taken from the book, and a numerical check of the claim.
import assert from 'node:assert/strict';
import { seeded } from '../../../site/books/kit.js';
import A from '../../../site/books/probability-book/wide-a.js';
import B from '../../../site/books/probability-book/wide-b.js';
import P from '../../../site/books/probability-book/wide-p.js';
import { C, Phi, add, area, bell, close, numsIn, range, texValue, tuples } from './tools.js';
import { orders } from './orders.js';

const last = (n, k = 1) => n[n.length - k], has = (n, x, tol = 1e-9) => n.some((y) => close(y, x, tol)), small = (x) => Math.abs(x) < 1e-9;
/** Whether the sum (or integral) of a positive falling function is finite: compare a block far out with the next, twice as long. */
const finite = (f) => (2 * f(2e9)) / f(1e9) < 0.999;
const LF = [0], lf = (k) => { while (LF.length <= k) LF.push(LF[LF.length - 1] + Math.log(LF.length)); return LF[k]; }, poi = (l, k) => Math.exp(-l + k * Math.log(l) - lf(k));
const step = (v, M) => v.map((_, j) => add(v.map((x, i) => x * M[i][j]))), steps = (v, M, n) => { for (let i = 0; i < n; i++) v = step(v, M); return v; };
/** The chances of 0 to n heads. */
const heads = (n, p = 0.5) => range(0, n).map((k) => Math.exp(lf(n) - lf(k) - lf(n - k) + k * Math.log(p) + (n - k) * Math.log(1 - p)));
/** The mean distance from the start of a fair walk with steps of 1. */
const away = (n) => { let w = Math.exp(lf(n) - lf(Math.floor(n / 2)) - lf(n - Math.floor(n / 2)) - n * Math.LN2), s = 0; for (let k = Math.floor(n / 2); k >= 0; k--) { s += w * Math.abs(n - 2 * k); w *= k / (n - k + 1); } return 2 * s; };
/** Paths of n fair steps from 0, counted: those that touch k, those that end at k or higher, those that touch k and end at k or lower. */
const paths = (n, k) => { let at = new Map([['0,0', 1]]); for (let i = 0; i < n; i++) { const next = new Map(); for (const [s, w] of at) { const [x, t] = s.split(',').map(Number); for (const y of [x - 1, x + 1]) { const u = `${y},${t || y === k ? 1 : 0}`; next.set(u, (next.get(u) ?? 0) + w); } } at = next; } const sum = (f) => add([...at].filter(([s]) => f(...s.split(',').map(Number))).map((x) => x[1])); return { touch: sum((x, t) => t), high: sum((x) => x >= k), low: sum((x, t) => t && x <= k), to: (h) => sum((x, t) => !t && x === h) }; };
const H = (p) => -add(p.filter((x) => x > 0).map((x) => x * Math.log2(x)));
/** The bits that the row of a joint table tells about the column. */
const info = (J) => H(J.map(add)) + H(J[0].map((_, j) => add(J.map((w) => w[j])))) - H(J.flat());
/** Mean number waiting in line with c desks, by adding up the balance of an M/M/c queue. */
const line = (l, m, c) => { let w = 1, all = 1, wait = 0; for (let k = 1; k < 6000; k++) { w *= l / (m * Math.min(k, c)); all += w; wait += Math.max(0, k - c) * w; } return wait / all; };
const eigen = (a, b, c) => { const s = Math.hypot(a - c, 2 * b); return [(a + c - s) / 2, (a + c + s) / 2]; };

export const FAULTS = {
  couples: [(d, n) => close(last(n), 2 * d.N * d.p), (d) => close(d.N * (4 * d.p - 4 * d.p ** 2), 2 * d.N * d.p * (1 - d.p)), 1], // a couple adds 0 or 2
  'far-tail': [(d, n) => has(n, d.n * d.p) && has(n, d.n * d.p * (1 - d.p)), (d, n) => close(last(n), (d.n - d.n * d.p) / Math.sqrt(d.n * d.p * (1 - d.p)), 0.01), (d) => { const z = (d.n - d.n * d.p) / Math.sqrt(d.n * d.p * (1 - d.p)); return Math.abs(d.p ** d.n / area(bell, z, z + 10) - 1) < 0.1; }, 1],
  'halving-terms': [1, (d, n) => has(n, (d.c ** 2) / 3, 1e-4), (d) => { const S = tuples([1, -1], 9).map((t) => add(t.map((s, i) => (s * d.c) / 2 ** (i + 1)))), m = (k) => add(S.map((x) => x ** k)) / S.length; return close(m(4), 3 * m(2) ** 2, 1e-3); }],
  'uniform-total': [(d, n) => close(n[0], d.L / 2) && close(area((x) => (x - d.L / 2) ** 2 / d.L, 0, d.L, 200), d.L ** 2 / 12), (d, n) => has(n, (d.n * d.L) / 2) && close(last(n), (d.n * d.L ** 2) / 12), (d, n) => close(n[0] ** 2, (d.n * d.L ** 2) / 12) && close((d.n * d.L) / 2 + last(n) * n[0], d.x), (d, n) => close(last(n), 1 - Phi(d.z), 1e-3)],
  'hidden-state': [1, 1, (d) => close(0, d.p)], // after "1, 0" the chain is in 2 and the next Y is 0; after "0, 0" it is in 3 and the next Y is 1 with chance p
  'sure-to-go-on': [(d) => d.c / (1e9 + d.c) < 1e-6, (d) => 1e6 / (1e6 + d.c) > 10 / (10 + d.c), (d) => finite((t) => -Math.log1p(-d.c / (t + d.c)))],
  'odd-ring': [(d) => { let at = new Set([0]); for (let t = 1; t <= d.n; t++) { at = new Set([...at].flatMap((x) => [(x + 1) % d.n, (x + d.n - 1) % d.n])); if (at.has(0) && t % 2) return false; } return true; }, 1, 1],
  'way-out': [(d, n) => close(last(n), (d.a / 10) * (d.b / 10)), (d, n, c) => n[0] === d.k && close(n[1] ** last(n), ((d.a * d.b) / 100) ** d.k) && (((d.a * d.b) / 100) ** d.k < 1e-5 || has(c, ((d.a * d.b) / 100) ** d.k)), 1, (d, n) => { let s = 0; let v = [1, 0, 0]; const M = [[0, d.a / 10, 1 - d.a / 10], [d.b / 10, 0, 1 - d.b / 10], [0, 0, 1]]; for (let i = 0; i < 800; i++) { s += v[0]; v = step(v, M); } return close(last(n), s, 1e-6); }],
  'way-back': [(d, n) => close(last(n), steps([1, 0], [[1 - d.a / 20, d.a / 20], [d.b / 20, 1 - d.b / 20]], 2000)[0], 1e-6), (d, n) => close(last(n), 20 / d.b), (d, n) => close(n.filter((x) => x !== 1).at(-1) ?? 1, 1 + (d.a / 20) * add(range(0, 2000).map((j) => (1 - d.b / 20) ** j)), 1e-6) || close(last(n), 1 + d.a / d.b)],
  'rows-and-columns': [1, (d) => close(step([0.5, 0.5], [[1 - d.p, d.p], [0, 1]])[0], 0.5), 1],
  'equal-for-ever': [1, () => finite(() => 1), 1],
  'mix-of-two': [(d, n) => close(n[0] + n[1], 1), (d) => { const M = [[1, 0, 0], [0, 1, 0], [0.5, 0.5, 0]], s = [d.t, 1 - d.t, 0]; return step(s, M).every((x, i) => close(x, s[i])); }, 1, 1],
  'known-count': [1, (d) => close(1 - (poi(d.l * (d.h - d.x), d.n) * Math.exp(-d.l * d.x)) / poi(d.l * d.h, d.n), 1 - Math.exp(-d.l * d.x), 5e-3), 1],
  'groups-arrive': [1, (d, n) => close(last(n), d.m * d.k), (d) => { const M = range(0, 400).map((j) => poi(d.m, j)), m = add(M.map((w, j) => w * j * d.k)); return close(add(M.map((w, j) => w * (j * d.k - m) ** 2)), d.m * d.k, 1e-6); }],
  'two-speeds': [(d, n) => close(last(n), d.a + d.b), (d) => close((poi(d.a, 1) * poi(d.b, 0)) / poi(d.a + d.b, 1), 0.5), 1],
  'next-ones': [1, (d, n) => close(last(n), area((t) => d.a * Math.exp(-(d.a + d.b) * t), 0, 40 / (d.a + d.b)), 1e-6), 1, (d, n) => close(last(n), (d.a / (d.a + d.b)) ** d.k)],
  'half-the-time': [1, () => { const u = (k) => C(2 * k, k) / 4 ** k; return close(add(range(0, 10).map((k) => (k / 10) * u(k) * u(10 - k))), 0.5); }, () => { const u = (k) => C(2 * k, k) / 4 ** k; return u(5) * u(5) > u(0) * u(10); }],
  'root-of-n': [(d, n) => close(last(n), d.k ** 2 * d.s ** 2), (d) => close(away(d.k ** 2) * d.s, d.k * d.s, 1e-3), 1],
  'down-with-drift': [1, (d, n) => { const p = d.a / d.b; return n.every((x) => close(1 - p + p * x * x, x)); }, (d, n) => { const p = d.a / d.b; let h = 0; for (let i = 0; i < 4000; i++) h = 1 - p + p * h * h; return close(last(n), h, 1e-7); }, (d, n) => close(last(n), ((d.b - d.a) / d.a) ** d.k)],
  'coming-back': [() => close(Math.exp(lf(2000) - 2 * lf(1000) - 2000 * Math.LN2), 1 / Math.sqrt(1000 * Math.PI), 1e-4), () => !finite((t) => 1 / Math.sqrt(Math.PI * t)), () => [0.3, 0.9].every((f) => close(add(range(0, 800).map((k) => f ** k)), 1 / (1 - f))), 1],
  'not-fair': [1, (d) => small(d.p * 1 + (1 - d.p) * -1), 1, (d, n) => close(last(n), d.a / (d.a + d.b))],
  'before-the-last': [(d, n) => close(last(n), d.n - 1) && close(add(range(1, 4000).map((k) => k * (1 / d.n) * (1 - 1 / d.n) ** (k - 1))), d.n, 1e-6), (d) => close(add(range(1, d.n - 1)) / (d.n - 1), add(range(1, d.n)) / d.n), 1],
  'one-sided': [1, (d) => { const M = 1e9; assert.ok(M / (M + d.k) > 0.999); return small(d.k * d.s); }, 1, 1], // it gets there before -M with a chance near 1, so T is finite, and yet S_T = ks
  'biased-ruin': [(d, n) => close(last(n), 1) && close((d.up / (d.up + 1)) * (1 / d.up) + (1 / (d.up + 1)) * d.up, 1), 1, 1, (d, n) => close(last(n), add(range(0, d.a - 1).map((i) => d.up ** -i)) / add(range(0, d.a + d.b - 1).map((i) => d.up ** -i)))],
  'last-term': [(d, n) => has(n, d.m), () => { const X = [3, 1, 4, 1, 5], S = (k) => add(X.slice(0, k)); return close(X[4], 5 * (S(5) / 5) - 4 * (S(4) / 4)); }, 1, (d, n) => small(last(n)) && small(n[0] - d.m)],
  'growing-stake': [(d, n) => close(last(n), (d.u + d.w) / 2), (d) => (d.u + d.w) / 2 > 1, (d) => (Math.log(d.u) + Math.log(d.w)) / 2 > 0],
  'one-over': [(d, n) => close(last(n.filter((x) => x !== 1)) ?? 1, (d.a + d.b) / 2), (d) => close((1 / d.a + 1 / d.b) / 2, 2 / (d.a + d.b)), 1],
  'one-coin-of-two': [(d, n) => close(last(n), (d.a + d.b) / 2), (d) => close((d.a ** 2 + d.b ** 2) / 2, ((d.a + d.b) / 2) ** 2), 1],
  'any-of-many': [(d) => add(heads(100, 0.3).filter((_, k) => Math.abs(k / 100 - 0.3) >= d.e - 1e-9)) <= 2 * Math.exp(-200 * d.e ** 2), (d, n) => close(last(n), 2 * d.n * d.e ** 2), 1, (d, n) => has(n, 2 * d.m)],
  'wrong-side': [1, (d) => 1 <= Math.exp(d.t * (d.a - 1)) / Math.exp(d.a * d.t), 1], // S always a - 1: the event is sure, but the bound is below 1
  'best-of-many': [(d, n) => close(last(n), d.h / d.n - 0.5), (d, n) => add(heads(d.n).slice(d.h)) <= Math.exp(last(n)) && close(-last(n), 2 * d.n * (d.h / d.n - 0.5) ** 2), (d) => 1 - (1 - add(heads(d.n).slice(d.h))) ** d.m <= Math.exp(-2 * d.n * (d.h / d.n - 0.5) ** 2)],
  'no-ceiling': [(d) => area((x) => Math.exp(-x / d.m) / d.m, d.k * d.m, (d.k + 30) * d.m) < 1e-9, 1, 1],
  'log-of-uniform': [1, (d) => { const y = 0.7 / d.c, N = 4000, k = range(1, N).filter((i) => -(1 / d.c) * Math.log((i - 0.5) / N) > y).length; return close(k / N, Math.exp(-0.7), 1e-3); }, 1],
  'moving-peak': [1, 1, (d) => { const f = (u) => -u - (u - d.m) ** 2 / (2 * d.v); return f(d.m) >= f(d.m - d.v); }], // log of the density of Y at e^u
  'smallest-of-all': [(d) => { const X = range(1, d.n).map((i) => (i * d.L) / (d.n + 1)), x = d.L / 2; return Math.min(...X) <= x === X.every((y) => y <= x); }, 1, 1],
  'steps-not-smooth': [1, (d) => close(range(1, d.n).filter((k) => k / d.n <= d.u + 1e-12).length / d.n, d.u), 1],
  'read-backwards': [1, (d) => { const w = (x) => bell(x) * bell(1 - d.a * x); return close(area((x) => x * w(x), -8, 8, 8000) / area(w, -8, 8, 8000), 1 / d.a, 1e-5); }, 1],
  'random-number': [1, 1, (d, n) => close(last(n), ((0 + 2 * d.n) / 2) * d.m)],
  'no-trend': [1, (d) => { const J = [1, 2].flatMap((x) => [1, -1].map((s) => [x, d.c + s * d.k * x])), E = (f) => add(J.map(f)) / 4; return close(E(([x, y]) => x * y), E(([x]) => x) * E(([, y]) => y)); }, (d) => { const J = [1, 2].flatMap((x) => [1, -1].map((s) => [x, d.c + s * d.k * x])), y = d.c + 2 * d.k, P1 = J.filter((j) => j[1] === y).length / 4; return close(J.filter((j) => j[0] === 1 && j[1] === y).length / 4, P1 / 2); }],
  'mixed-groups': [1, (d, n) => close(last(n), d.p * d.g ** 2 - (d.p * d.g) ** 2), (d, n) => { const s = Math.sqrt(d.v), X = [[d.m + d.g - s, d.p / 2], [d.m + d.g + s, d.p / 2], [d.m - s, (1 - d.p) / 2], [d.m + s, (1 - d.p) / 2]], m = add(X.map(([x, w]) => x * w)); return close(last(n), add(X.map(([x, w]) => w * (x - m) ** 2)), 1e-7); }],
  'cancelled-copy': [1, (d) => { const E = (t) => area((x) => Math.exp(t * x - x), 0, 80, 8000); return close(E(-0.5), 1 / E(0.5), 1e-3); }, 1], // in units of the mean
  'either-or': [1, (d) => [0.1, 0.2].every((t) => close(d.p * Math.exp(d.m * t + (d.v * t * t) / 2) + (1 - d.p) * Math.exp(-d.m * t + (d.v * t * t) / 2), Math.exp(d.v * t * t))), 1],
  'poisson-pair': [1, 1, (d, n) => close(last(n), d.a + d.b), (d) => range(0, 4).every((k) => close(add(range(0, k).map((j) => poi(d.a, j) * poi(d.b, k - j))), poi(d.a + d.b, k)))],
  'moving-window': [1, 1, () => range(50, 60).every((k) => !range(0, k - 1).some((i) => 0.37 >= i / k && 0.37 < (i + 1) / k))],
  'under-a-ceiling': [1, (d, n) => close(last(n), d.e), (d, n) => has(n, 2 * d.c), (d, n) => close(last(n), 2 * d.e)],
  'two-limits': [1, (d) => { const X = [Math.sqrt(d.v), -Math.sqrt(d.v)]; return close(add(X.map((x) => (x + -x) ** 2)) / 2, 2 * d.v); }, 1],
  'on-the-line': [1, (d) => { const p = paths(d.n, d.k); return p.high === p.low; }, (d, n) => close(last(n, 2), paths(d.n, d.k).touch)],
  'never-below': [(d, n) => close(last(n), C(d.n, (d.n + d.h) / 2)), 1, (d, n) => close(last(n), C(d.n, (d.n + d.h) / 2) - paths(d.n, -1).to(d.h)), (d, n) => has(n, paths(d.n, -1).to(d.h))],
  'last-tie': [1, (d) => { const W = Array.from({ length: d.a + 1 }, () => Array(d.b + 1).fill(0)); W[1][0] = 1; for (let i = 1; i <= d.a; i++) for (let j = 0; j <= d.b; j++) if (i > j && i + j > 1) W[i][j] = (i - 1 > j || i + j === 1 ? W[i - 1][j] : 0) + (j ? W[i][j - 1] : 0); return small(W[d.a][d.b] / C(d.a + d.b, d.b)); }, 1], // Blue is always ahead with probability 0
  'one-side-only': [(d) => range(-d.a, d.a).every((x) => Math.abs(x) <= d.k === x <= d.k), 1, 1],
  'both-ways': [(d, n) => close(last(n), 1 - d.a), (d, n) => close(last(n), d.a * (1 - d.b)), (d, n) => close(last(n), (1 - d.a) * d.a), (d, n) => close(last(n), steps([1, 0], [[1 - d.a, d.a], [d.b, 1 - d.b]], 2)[1])],
  'whole-length': [1, (d, n) => close(last(n), d.L - d.d), (d, n) => close(last(n), area(() => 1, d.d, d.L, 10) / area(() => 1, d.c, d.L, 10))],
  'one-over-n': [(d) => { const X = tuples([1, -1], 4).map((t) => (d.s * add(t)) / 4); return close(add(X.map((x) => x * x)) / X.length, d.s ** 2 / 4 ** 2); }, 1, 1],
  'sure-in-the-end': [(d, n) => has(n, d.p * (1 - d.p)), 1, (d) => (d.p * (1 - d.p)) / (d.n + d.more) < (d.p * (1 - d.p)) / d.n, (d) => (d.n + d.more) * d.p * (1 - d.p) < d.n * d.p * (1 - d.p)],

  'later-hours': [(d, n) => close(last(n), -d.l * d.a), (d, n) => close(last(n), -d.l * (d.a + d.b)), (d) => close(1 - Math.exp(-d.l * d.a) + Math.exp(-d.l * (d.a + d.b)), Math.exp(-d.l * (d.a + d.b)) / Math.exp(-d.l * d.a), 1e-3)],
  'two-lines': [(d, n) => has(n, 2 * d.l) && close(last(n), 2 * d.m), (d, n) => close(n[0], d.l / d.m), (d) => close(line(d.l, d.m, 1) / d.l, line(2 * d.l, d.m, 2) / (2 * d.l), 1e-4)],
  'steady-service': [(d, n) => close(n[0], d.l / d.m), (d) => { const wait = (second) => (d.l * second) / 2 / (1 - d.l / d.m); return close(wait(area((x) => x * x * d.m * Math.exp(-d.m * x), 0, 60 / d.m)), wait(1 / d.m ** 2)); }, 1],
  'count-to-time': [(d, n) => close(last(n), d.l / d.m), (d, n) => { const r = d.l / d.m; return close(last(n), add(range(1, 6000).map((k) => k * (1 - r) * r ** k)), 1e-6); }, 1, (d, n) => close(last(n), 1 / (d.m - d.l))],
  'fair-share-kept': [(d, n) => { const p = (1 - d.w) / (d.u - d.w); return close(last(n), 1) && close(p * d.u + (1 - p) * d.w, 1) && has(n, p); }, 1, (d) => { const p = (1 - d.w) / (d.u - d.w); return p * Math.log(d.u) + (1 - p) * Math.log(d.w) >= -1e-12; }],
  'squares-too': [1, (d) => close(((d.a + d.s) ** 2 + (d.a - d.s) ** 2) / 2, d.a ** 2), 1],
  'mean-one-factors': [(d, n) => close((1 / d.k) * n.find((x) => x > 1), 1), (d, n) => has(n, d.a), (d, n) => n.includes(d.k) && n.includes(d.n)],
  'two-moments': [(d, n) => n.includes(d.s) && n.includes(d.t), (d, n) => close(last(n), 4 * d.s + (d.t - d.s)), 1], // 2W(s) and the change after it are independent
  'zoomed-in': [1, 1, (d, n, c) => close(c.find((x) => x === d.c) ** 2 / d.c ** 2, 1) && n.includes(d.c ** 2), (d, n) => n.every((x) => x === d.h)],
  'same-at-each-time': [1, () => { const path = [0, 1, 2, 1], M = path.map((_, i) => Math.max(...path.slice(0, i + 1))), drop = (z) => z[3] < z[2]; return drop(M) === drop(path.map(Math.abs)); }, 1],
  'mean-one': [(d, n) => has(n, d.k ** 2 * d.t), (d) => { const m = d.k * Math.sqrt(d.t); return close(area((z) => Math.exp(m * z - (m * m) / 2 - (z * z) / 2) / Math.sqrt(2 * Math.PI), m - 10, m + 10), 1, 1e-6); }, 1, (d) => Phi((d.k * Math.sqrt(d.t)) / 2) > 0.5],
  'tied-down': [(d, n) => close(last(n), d.t ** 2 / d.T), (d, n) => { const g = d.t / d.T; return close(last(n), (1 - g) ** 2 * d.t + g ** 2 * (d.T - d.t)); }, 1], // (1-g)W(t) and g times the later change are independent
  'weighted-steps': [1, 1, 1, (d, n) => close(last(n), area((s) => (d.c * s) ** 2, 0, d.t))],
  'one-mean-each': [1, (d, n) => n.includes(d.n * d.k), (d) => { const E = tuples([1, -1], d.k).map((e) => { const m = add(e) / d.k; return (d.s * add(e.map((x) => (x - m) ** 2))) / d.k; }); return close(add(E) / E.length, d.s, 1e-3); }],
  'pulled-in': [(d, n) => close(last(n), d.c * d.th - d.th), (d, n) => close(last(n), d.c ** 2 * d.v), (d, n) => close(last(n), add([1, -1].map((s) => (d.c * (d.th + s * Math.sqrt(d.v)) - d.th) ** 2)) / 2, 1e-7), (d, n, c, q) => { const one = d.c ** 2 * d.v + ((d.c - 1) * d.th) ** 2; return n[0] === d.v && q.lines[3].includes(one < d.v ? 'more' : 'less') && q.claim.includes(one < d.v ? 'smaller' : 'larger'); }],
  'flat-everywhere': [1, (d) => { const N = 20000; return close(range(1, N).filter((i) => ((i - 0.5) / N) ** 2 <= d.u ** 2).length / N, d.u ** 2, 1e-3); }, 1],
  'shut-out': [1, (d) => { const f = (p) => (p <= d.c / 100 ? 100 / d.c : 0) * 1e300; return f(d.t / 100) > 0; }, 1],
  'prior-twice': [(d, n) => close(last(n, 2), d.a + d.k) && close(last(n), d.b + d.n - d.k), (d, n) => close(last(n, 2), d.a + d.l) && close(last(n), d.b + d.m - d.l), (d, n) => last(n, 2) === d.a + d.k + d.l && last(n) === d.b + d.n - d.k + d.m - d.l],
  'next-two': (() => { const E = (d, k) => { const f = (j) => area((p) => p ** (d.a - 1 + j) * (1 - p) ** (d.b - 1), 0, 1, 2000); return f(k) / f(0); }; return [(d, n) => close(last(n), E(d, 1), 1e-5), (d, n) => close(last(n), E(d, 2) / E(d, 1), 1e-5), (d, n) => close(last(n), E(d, 2), 1e-5), (d) => E(d, 2) > E(d, 1) ** 2]; })(),
  'tiny-but-sure': [(d, n) => close(last(n), d.s / Math.sqrt(d.n)), (d, n) => close(last(n), d.dd / (d.s / Math.sqrt(d.n))) && last(n) > 3, (d) => d.dd / d.s > 0.1],
  'not-ruled-out': [(d, n) => close(n[0], d.z * d.se) && d.z < 1.96, (d, n) => has(n, d.z * d.se - 1.96 * d.se) && has(n, d.z * d.se + 1.96 * d.se), (d) => Math.abs(d.D - d.z * d.se) < 1.96 * d.se],
  'last-step': [(d, n) => close(last(n), d.s / Math.sqrt(d.n)), (d, n) => close(last(n), (d.x - d.m) / (d.s / Math.sqrt(d.n))), (d, n) => has(n, 1 - Phi(d.z), 1e-3) && 1 - Phi(d.z) > 0.05, (d) => [d.m, d.x].filter((mean) => 1 - Phi((d.x - mean) / (d.s / Math.sqrt(d.n))) > 0.05).length === 1],
  'both-together': (() => { const N = (d) => Math.min(d.n, 9), J = (d, f) => { const M = {}; for (let x = 0; x < N(d); x++) for (let y = 0; y < N(d); y++) (M[f(x, y)] ??= Array(N(d)).fill(0))[(x + y) % N(d)] += 1 / N(d) ** 2; return info(Object.values(M)); }; return [(d) => small(J(d, (x) => x)), (d) => small(J(d, (x, y) => y)), (d) => small(J(d, (x, y) => `${x},${y}`))]; })(),
  'nothing-lost': [(d, n) => close(last(n), d.n * d.m), (d) => { const S = Array(d.n + d.m - 1).fill(0); for (let x = 0; x < d.n; x++) for (let y = 0; y < d.m; y++) S[x + y] += 1 / d.n / d.m; return close(H(S), Math.log2(d.n * d.m)); }, 1],
  'yes-or-no': [1, 1, (d, n) => close(last(n), Math.log2(d.n), 0.01), (d) => 2 ** d.k >= d.n && 2 ** (d.k - 1) < d.n],
  'less-less': [1, 1, () => { const J = (z) => [0, 1].map((x) => [0, 1].map((y) => ((x + y) % 2 === z ? 0.5 : 0))), all = [[0.25, 0.25], [0.25, 0.25]]; return (info(J(0)) + info(J(1))) / 2 <= info(all) + 1e-12; }], // Z = X + Y mod 2
  'always-no': [(d, n) => has(n, d.acc), (d) => Math.max(d.p, 100 - d.p) <= 55, 1],
  'more-is-better': [1, 1, (d) => 1 + d.m / d.n < 1 + d.k / d.n], // useless inputs: the mean square error on the same inputs with new noise is s^2(1 + inputs/n)
  'other-units': [1, 1, 1, (d, n, c) => close(last(n), d.w) && has(c, d.w * d.c) && close(last(n) * d.c, d.w * d.c)],
  'odds-not-chance': [1, (d, n) => close(last(n), d.k), (d) => { const x = Math.log(d.p / (1 - d.p)) + Math.log(d.k); return close(1 / (1 + Math.exp(-x)), d.k * d.p, 1e-4); }],
  'lopsided-steps': [1, (d) => close(1 * d.p * Math.min(1, 2), d.p * Math.min(1, 2)), (d) => close(1 * d.p * Math.min(1, 2 / 1), 2 * (1 - d.p) * Math.min(1, 1 / 2))], // heights 1 and 2
  'as-if-new': [(d, n) => close(last(n), d.s ** 2), (d, n) => close(last(n), d.s ** 2 * (d.n + 2 * add(range(1, 400).map((k) => (d.n - k) * d.rho ** k)))), 1],
  'two-heights': [(d, n) => close(n[0] + n[1], 1) && close(n[1] / n[0], d.b / d.a), (d, n) => close(n[0], d.a / (d.a + d.b)), (d, n) => close(last(n), d.a / (d.a + d.b)), (d, n, c) => close(last(c), steps([1, 0], [[0, 1], [d.a / d.b, 1 - d.a / d.b]], 3000)[1], 1e-6)],
  'from-the-start': [1, (d) => Math.abs(d.x0 - d.m) < 2, 1],
  nowhere: [1, 1, (d) => { const x = (d.a + d.b) / 2; return !(x >= d.a && x <= d.b); }],
  'none-in-the-list': [1, 1, () => small(add(range(1, 99).map(() => 0))), 1],
  'too-coarse': [1, (d) => { const all = range(1, d.n), key = (s) => s.join(), G = [[], all.filter((x) => x % 2), all.filter((x) => x % 2 === 0), all].map(key); return G.includes(key([1])); }, 1],
  'shrinking-to-a-lump': [(d) => close(d.w + ((1 - d.w) * (d.c / 1e9)) / d.L, d.w, 1e-6), (d) => small(d.w), 1],
  'tall-but-finite': [1, (d) => { const upto = (e) => area((u) => d.c * Math.exp(u / 2), Math.log(e), Math.log(d.d), 4000); return upto(1e-14) > 1.01 * upto(1e-7); }, 1],
  'powers-die-out': [(d) => d.c * 0.99 ** 1e5 < 1e-3, 1, (d) => close(area((x) => d.c * x ** 5, 0, 1), d.c / 6), (d, n) => close(last(n), d.g) && d.c / (d.n + 1) < d.g],
  'growing-heights': [(d) => d.c * 1e6 * 0.99 ** (d.k * 1e6 - 1) < 1e-3, (d) => [10, 100, 1000].every((n) => d.c * n * 0.9999999 ** (d.k * n - 1) <= 9.99 * d.c), 1],
  'sliding-away': [1, 1, (d) => finite(() => d.c)],
  'term-by-term': [1, 1, 1, (d, n) => close(last(n), Math.exp(area((x) => 1 / (1 - x), 0, d.k / d.n, 4000)), 1e-4)],
  'spike-on-the-half-line': [(d) => d.c * 1e6 * Math.exp(-d.a * 1e6 * 0.01) < 1e-3, () => finite((t) => 1 / t), 1], // in t = 1/x the ceiling c/(a e x) becomes c/(a e t)
  'whole-not-rest': [(d) => { const w = (x) => Math.exp(-(x - d.a) / d.m); return close(area((x) => x * w(x), d.a, d.a + 40 * d.m) / area(w, d.a, d.a + 40 * d.m), d.m, 1e-3); }, 1, 1],
  pythagoras: [1, 1, 1, (d, n) => close(last(n), add([1, -1].flatMap((s) => [1, -1].map((t) => { const z = d.m + s * Math.sqrt(d.w), y = z + t * Math.sqrt(d.v - d.w); return (y - z) ** 2; }))) / 4, 1e-7)],
  'more-is-closer': [1, (d) => { const m = (d.n + 1) / 2, G = (y) => (y <= d.c ? (1 + d.c) / 2 : (d.c + 1 + d.n) / 2); return range(1, d.n).every((y) => Math.abs(G(y) - m) <= Math.abs(y - m) + 1e-9); }, 1],
  'by-the-last-one': [(d, n) => close(last(n), C(d.n + 1, d.k + 1)), 1, (d, n) => last(n, 2) === d.k && last(n) === d.n, (d, n, c) => close(last(c), add(range(d.k, d.n).map((j) => C(j, d.k))))],
  'teams-without-names': [(d, n) => close(last(n), C(d.g * d.m, d.m)), 1, (d, n) => close(last(n), range(0, d.g - 1).reduce((s, i) => s * C((d.g - i) * d.m - 1, d.m - 1), 1))], // always place the first person left, with m - 1 others
  'two-eigenvalues': [1, (d) => { const A = [d.a, 0], v = [0, 1]; return v.every((x, i) => A[i] * x === d.a * x); }, 1], // A = diag(a, 0) and B = diag(0, b)
  'trace-and-determinant': [1, (d, n) => close(eigen(d.a, d.b, d.c)[0] * eigen(d.a, d.b, d.c)[1], last(n), 1e-7), (d, n) => close(last(n), add(eigen(d.a, d.b, d.c))) && eigen(d.a, d.b, d.c)[0] > 0, (d) => range(0, 60).every((i) => { const x = Math.cos(i / 9.5), y = Math.sin(i / 9.5); return d.a * x * x + 2 * d.b * x * y + d.c * y * y > 0; })],
  'level-in-two-ways': [1, (d) => d.a > 0 && d.b > 0, (d) => { const x = Math.sqrt(d.b), y = Math.sqrt(d.a); return d.a * x * x + d.b * y * y - d.c * x * y >= 0; }],
};

const half = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) > 0) hi = m; else lo = m; } return lo; };
/** The value of the right side of the last equation of a claim. */
const right = (q) => texValue(q.claim.match(/= ([^=$]+)\$[^$]*$/)[1]);
export const PROOFS = {
  'union-bound': ['- | 1 | 2 | 1 | 3 4', (d, c) => close(last(c), d.a + d.b + d.c) && 1 - (1 - d.a) * (1 - d.b) * (1 - d.c) <= last(c)],
  'endless-zeros': ['- | 1 | 1 | 2 3 | 4', (d, c) => has(c, 2 * d.c) && has(c, 3 * d.c)],
  'part-of': ['- | 1 | 2 | 1 | 4 | 3 5', (d, c) => close(last(c), d.b - d.a)],
  'any-direction': ['- | 1 | - | 3 | 2 4', (d, c) => close((d.a ** 2 * d.v + d.b ** 2 * d.v) / d.c ** 2, d.v) && has(c, d.v)],
  'squared-radius': ['- | 1 | 2 | 3 | 4', (d, c, q) => close(right(q), area((s) => (s / d.v) * Math.exp((-s * s) / 2 / d.v), Math.sqrt(d.q), Math.sqrt(d.q) + 14 * Math.sqrt(d.v)), 1e-6)],
  'cauchy-average': ['- | - | 1 2 | 3', (d) => close(Math.exp(-d.c * Math.abs(0.03 / d.n)) ** d.n, Math.exp(-d.c * 0.03))],
  'weak-law': ['- | - | 1 2 | 3 | 4 | 5', (d, c) => has(c, d.m)],
  'no-difference': ['- | 1 | - | 3 | 2 4', (d) => Math.cos(d.c * (Math.PI / d.c)) < 0],
  'poisson-tail': ['- | 1 | - | 2 3 | 4', (d) => add(range(0, 200).map((j) => poi(d.l, d.k + j))) <= Math.exp(d.k - d.l) * (d.l / d.k) ** d.k],
  'two-values': ['- | - | 1 2 | 3', (d) => [0.1, 1, 3].every((u) => Math.cosh(u) <= Math.exp((u * u) / 2)) && d.c > 0],
  'finitely-often': ['- | 1 | 2 | 3', (d, c) => has(c, d.L) && close(d.x, (2 * d.e ** 2) / d.L ** 2) && Math.exp(-d.x) < 1],
  'never-the-last': ['- | - | 1 2 | 3 | 4', (d) => !finite((t) => d.c / (t + d.c))],
  'last-over-n': ['- | 1 | - | 3 | 2 4', (d, c) => has(c, d.m)],
  'share-below': ['- | 1 | 1 | 2 3', (d, c) => has(c, d.x) && has(c, d.p)],
  'urn-share': ['- | 1 | 2 | 3 | 4', (d, c) => { let R = { [d.c]: 1 }; for (let N = d.c + d.d; N < d.c + d.d + 20; N++) { const S = {}; for (const [r, w] of Object.entries(R)) { S[r] = (S[r] ?? 0) + w * (1 - r / N); S[+r + 1] = (S[+r + 1] ?? 0) + (w * r) / N; } R = S; } return close(last(c), add(Object.entries(R).map(([r, w]) => r * w)) / (d.c + d.d + 20)); }],
  wald: ['- | - | 1 2 | 2 | 3 4', (d, c) => { let E = 0; for (let i = 0; i < 4000; i++) E = (d.n + 1) / 2 + (1 - 1 / d.n) * E; return close(last(c), E, 1e-7) && c.includes(d.j); }],
  'broke-is-broke': ['- | 1 | 2 | 1 | 3 4', (d, c) => c.includes(d.k) && c.includes(d.n) && d.n > d.k],
  'squares-add': ['- | 1 | - | 3 | 2 4', (d, c) => c.includes(d.n * d.v)],
  'nothing-more': ['- | - | 1 2 | 3', (d) => { const f = (l) => poi(l, d.s) * Math.exp(-l * (d.n - 1)) / poi(d.n * l, d.s); return Math.abs(f(0.5) / f(2) - 1) < 1e-6; }],
  'averaging-helps': ['- | 1 | - | 3 | 2 4', (d, c) => c.filter((x) => x === d.v).length === 2],
  'information-adds': ['- | 1 | 2 | 3', (d, c) => close(last(c), d.n * d.I)],
  'variance-and-bias': ['- | 1 | 2 | 3', (d, c) => close(last(c), add([1, -1].map((s) => (d.m + s * Math.sqrt(d.v) - d.th) ** 2)) / 2)],
  'largest-of-all': ['- | 1 | - | 2 3 | 4', (d, c) => has(c, 1 / area((x) => x * d.n * x ** (d.n - 1), 0, 1, 8000), 1e-6)],
  'never-enough': ['- | 1 | - | 2 3 | 4', (d, c) => has(c, add(tuples([1, -1], Math.min(d.k, 9)).map((e) => add(e.map((x) => (x - add(e) / e.length) ** 2)))) / 2 ** Math.min(d.k, 9) / (Math.min(d.k, 9) - 1) * ((d.k - 1) / d.k) * d.s)],
  'uniform-p': ['- | - | 2 | 1 3', (d, c) => c.filter((x) => close(x, d.a)).length >= 2],
  'one-test-for-all': ['- | 1 | - | 2 3 | 4', (d, c) => has(c, d.cut) && Math.abs(1 - Phi(d.cut / Math.sqrt(d.v / d.n)) - 0.05) < 0.003],
  'better-than-a-coin': ['- | 1 | 1 | 2 3', (d, c) => close(last(c), d.a)],
  'flat-is-largest': ['- | - | 1 2 | 3 | 3', (d, c) => { const w = range(1, d.n).map((i) => 1 + (i % 3)), t = add(w); return close(last(c.filter((x) => x !== d.n)), Math.log2(d.n), 1e-3) && H(w.map((x) => x / t)) < Math.log2(d.n); }],
  'knowing-helps': ['- | 1 | 2 | 1 | 3 4', (d, c) => Math.log2(d.n) >= d.h && has(c, d.h)],
  'no-shorter-code': ['- | 1 | 2 | 3 | 4', (d, c) => { const n = d.w.length, p = (t) => [1 - t, ...Array(n - 1).fill(t / (n - 1))], t = half((x) => H(p(x)) - d.h, 0, (n - 1) / n); return add(d.w.map((l) => 2 ** -l)) <= 1 && close(H(p(t)), d.h, 1e-6) && d.w.every((l) => add(d.w) * (t / (n - 1)) + l * (1 - t - t / (n - 1)) >= d.h) && close(last(c), d.h); }],
  'no-highest-point': ['- | 1 | 1 | 2 3 | 4', (d) => { const X = range(0, 4).map((i) => d.m + i), L = (s) => add(X.map((x) => Math.log((d.w / s) * Math.exp(-((x - d.m) ** 2) / 2 / s / s) + (1 - d.w) * Math.exp(-((x - d.m - 2) ** 2) / 2)))); return L(1e-9) > L(1e-3) + 10 && L(1e-60) > L(1e-9) + 100; }],
  'weighted-average': ['- | 1 | 1 | 3 | 2 4', (d) => { const X = [1, 4, 9], w = [0.2, 0.5, 0.9], g = (m) => -add(X.map((x, i) => (w[i] * (x - m) ** 2) / 2 / d.s)), m = add(X.map((x, i) => x * w[i])) / add(w); return g(m) > g(m + 0.1) && g(m) > g(m - 0.1); }],
  'shared-out': ['- | 1 | - | 3 | 2 4', (d, c) => close(last(c), add([1, -1].flatMap((s) => [1, -1].map((t) => (s * Math.sqrt(d.b) + t * Math.sqrt(d.a)) ** 2))) / 4)],
  'earlier-times-later': ['- | - | 1 2 | 3', (d, c) => close(last(c), d.c)],
  'smaller-in-size': ['- | 1 | 2 | - | 3 4', (d, c) => close(last(c), d.c)],
  'keeps-a-floor': ['- | 1 | 1 | 1 | 2 3 4', (d, c) => has(c, d.c - d.e) && d.e > 0],
  'nothing-to-learn': ['- | - | 2 | 1 3', (d, c) => c.every((x) => x === d.m)],
  'growing-risk': ['- | 1 | 2 | 3 | 4', (d, c) => close(last(c), -area((s) => 2 * d.c * s, 0, d.t))],
  'first-of-several': ['- | - | 2 | 1 3', (d, c) => close(last(c), d.a + d.b + d.c)],
  'best-line': ['- | - | 1 2 | 1 | 3 4', (d, c) => close(Math.min(...range(-4000, 4000).map((i) => { const b = d.c / d.vx + i / 1000; return d.vy - 2 * d.c * b + d.vx * b * b; })), last(c), 1e-7)],
  'smallest-by-areas': ['- | - | 1 2 | 3', (d, c) => close(last(c), area((x) => (1 - x / d.L) ** d.n, 0, d.L), 1e-6)],
  'thinned-count': ['- | 1 | 2 | 3', (d, c) => { const k = Math.round(d.m * d.p); return close(last(c), d.m * d.p) && close(add(range(0, 150).map((j) => poi(d.m, k + j) * Math.exp(lf(k + j) - lf(k) - lf(j) + k * Math.log(d.p) + j * Math.log(1 - d.p)))), poi(d.m * d.p, k), 1e-7); }],
  'who-is-first': ['- | 1 | 2 | 3', (d, c) => close(last(c), area((x) => d.a * Math.exp(-d.a * x) * Math.exp(-d.b * x), 0, 40 / (d.a + d.b)), 1e-6)],
  'sum-of-limits': ['- | 1 | 2 | - | 3 4', (d, c) => has(c, d.a + d.b) || has(c, -(d.a + d.b))],
  'shared-start': ['- | 1 | - | 1 | 2 3 4', (d, c) => last(c) === Math.min(d.s, d.t)],
  'error-unrelated': ['- | - | 1 2 | - | 3 4', (d, c) => c.includes(d.m) && c.includes(d.v)],
};

const uses = (s) => s.split('|').map((x) => (x.trim() === '-' ? [] : x.trim().split(' ').map((n) => n - 1)));
const fault = (name, q, d) => { const row = FAULTS[name]; assert.ok(row, `nobody has read the argument ${name}`); assert.equal(row.length, q.lines.length, name); assert.equal(q.bad, row.findIndex((f, i) => typeof f === 'function' && !f(d, numsIn(q.lines[i]), numsIn(q.claim), q)), `${name}: ${q.claim} ${JSON.stringify(q.lines)}`); };
const order = (name, q, d, needs) => { const row = PROOFS[name]; assert.ok(row, `nobody has read the proof ${name}`); assert.deepEqual(orders(needs).map(String), orders(uses(row[0])).map(String), `${name} allows other orders`); assert.equal(needs.length, q.lines.length, name); assert.ok(row[1](d, numsIn(q.claim), q), `${name}: ${q.claim}`); };
/** Checks a question that a level took from the wide-*.js files. */
export const wide = (q) => (q.kind === 'order' ? order(q.data.wide, q, q.data, q.needs) : fault(q.data.wide, q, q.data));
/** Every argument and proof by itself, so that none depends on being drawn. */
export const everyOne = (seed) => {
  for (const [set, look] of [[A, fault], [B, fault], [P, (n, v, d) => order(n, v, d, uses(v.uses))]]) for (const level of Object.values(set)) for (const [name, draw] of Object.entries(level)) { const r = seeded(seed + name.length); for (let i = 0; i < 15; i++) { let v; while (!(v = draw(r))); look(name, v, v.d); } }
  const named = [A, B, P].flatMap((s) => Object.values(s).flatMap(Object.keys)); assert.equal(new Set(named).size, named.length); assert.deepEqual([...Object.keys(FAULTS), ...Object.keys(PROOFS)].sort(), named.sort());
};
