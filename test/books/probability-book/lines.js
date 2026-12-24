// Arguments with a fault, read line by line. For each version there is one entry a line: a function that works out from the numbers of the
// problem (d) and those in the line itself (n) whether the line is true, or 1 for a line that only sets the scene or applies a rule already
// checked. The first line that comes out false must be the one the book marks, and if none does the argument must be marked as sound.
import assert from 'node:assert/strict';
import { C, Phi, add, area, bell, close, numsIn, range } from './tools.js';

const read = (versions) => (q) => {
  const row = versions[q.data.version ?? q.data.fault + 1]; assert.equal(row?.length, q.lines.length, `${q.claim} ${JSON.stringify(q.lines)}`);
  assert.equal(q.bad, row.findIndex((f) => typeof f === 'function' && !f(q.data, numsIn(q.lines[row.indexOf(f)]), numsIn(q.claim))), `${q.claim} ${JSON.stringify(q.lines)}`); return true;
};
/** Whether the sum (or integral) of a positive falling function is finite: compare a block far out with the next, twice as long. */
const finite = (f) => (2 * f(2e9)) / f(1e9) < 0.999;
const last = (n, k = 1) => n[n.length - k];
const poi = (l, k) => Math.exp(-l + k * Math.log(l) - add(range(1, k).map(Math.log)));
const step = (v, P) => v.map((_, j) => add(v.map((x, i) => x * P[i][j])));
const steps = (v, P, n) => { let u = v; for (let i = 0; i < n; i++) u = step(u, P); return u; };
const info = (J) => { const a = J.map(add), b = J[0].map((_, j) => add(J.map((w) => w[j]))); return add(J.flatMap((w, i) => w.map((x, j) => (x > 0 ? x * Math.log2(x / a[i] / b[j]) : 0)))); };
/** The least upper bound of P(X >= m + ks) over all laws with mean m and standard deviation s, and of P(|X - m| >= ks). */
const oneSide = (k) => 1 / (1 + k * k), twoSides = (k) => 1 / (k * k);
/** The chance that a coin tossed n times shows between lo and hi heads. */
const heads = (n, lo, hi) => { const lc = (k) => add(range(1, k).map((i) => Math.log((n - k + i) / i))); return add(range(lo, hi).map((k) => Math.exp(lc(k) - n * Math.log(2)))); };
const small = (x) => Math.abs(x) < 1e-9;

export const LINES = {
  'chebyshev-sharp#2': read([
    [(d, n) => n.includes(d.s ** 2), (d, n) => n.includes(d.m + d.k * d.s) && n.includes((d.k * d.s) ** 2), (d, n) => twoSides(d.k) <= last(n) + 1e-9, (d, n) => oneSide(d.k) <= last(n) + 1e-9],
    [(d, n) => n.includes(d.s ** 2), (d, n) => n.includes(d.m - d.k * d.s) && n.includes(d.m + d.k * d.s), (d, n) => twoSides(d.k) <= last(n) + 1e-9, (d, n) => oneSide(d.k) <= last(n) + 1e-9],
    [(d, n) => n.includes(d.s ** 2), (d, n) => n.includes((d.k * d.s) ** 2), (d, n) => twoSides(d.k) <= last(n) + 1e-9, 1],
    [(d) => -d.s / d.k >= 0, 1, 1, 1], // the law at m + ks and m - s/k has the right mean and spread, and there X - m is below 0
  ]),
  'dependence-on-sight#2': read([
    [(d, n) => close(last(n), d.c * d.x0), (d) => d.x0 < d.b, (d) => d.x0 * d.c < d.b * d.c, 1],
    [1, (d) => { const x = d.b / 2, y = 1.5 * d.c * x; return y < d.c * x === x ** d.n * y ** d.m > 0; }, 1, 1],
    [(d, n) => close(n[0], (d.c * d.b * d.b) / 2) && close(last(n), 2 / (d.c * d.b * d.b)), 1, (d) => close(d.b - (d.c * d.b) / 2 / d.c, d.b), 1],
    [1, 1, (d, n) => close(last(n), d.c * d.x0), 1],
  ]),
  'zero-but-dependent#2': read([
    [1, (d, n) => n.includes(d.a * d.b), (d, n) => close(last(n), d.p * d.q), (d) => { const t = d.p * d.q; return close(d.p - t, d.p * (1 - d.q)) && close(1 - d.p - d.q + t, (1 - d.p) * (1 - d.q)); }],
    [1, 1, (d) => small(d.p * d.q), 1],
    [(d) => small(area((x) => x ** 3, -d.a, d.a, 200) / d.a ** 4), (d) => { const x = area((t) => (t > d.a / 2 && d.b * t * t < (d.b * d.a * d.a) / 4 ? 1 : 0), -d.a, d.a, 400) / 2 / d.a; return close(x, 0.25 * 0.5, 0.01); }, 1],
    [1, 1, (d) => { const T = range(0, 11).map((i) => (Math.PI * (i + 0.5)) / 6), X = T.map((t) => Math.sqrt(2 * d.a) * Math.cos(t)), Y = T.map((t) => Math.sqrt(2 * d.b) * Math.sin(t)); assert.ok(Math.abs(add(X.map((x, i) => x * Y[i]))) < 1e-9 && close(add(X.map((x) => x * x)) / 12, d.a)); return close(add(X.map((x, i) => (x * Y[i]) ** 2)) / 12, d.a * d.b); }, 1],
  ]),
  'known-and-unknown#2': read([
    [1, (d, n) => n.includes(d.a), (d, n) => close(last(n), d.a * d.v), 1],
    [(d, n) => close(last(n), d.a * d.mu + d.b), (d) => { const X = [d.mu / 2, 1.5 * d.mu]; return close(add(X.map((x) => (d.a * x + d.b) / x)) / 2, (d.a * d.mu + d.b) / d.mu); }, 1],
    [1, (d, n) => close(last(n), d.L ** 2 / 3), (d) => { const e2 = area((x) => (d.k * d.k * x * x) / 3 / d.L, 0, d.L, 200), e1 = area((x) => (d.k * x) / 2 / d.L, 0, d.L, 200); return close(e2 - e1 * e1, (d.k ** 2 * d.L ** 2) / 36, 1e-3); }, 1],
    [1, (d, n) => close(last(n), n[0] / 2), (d, n) => { const s = n[0], half = s / 2; return close(((half - 1) * (half + 1) * 2 + half * half) / 3, half * half); }, 1],
  ]),
  'moved-probability#3': read([
    [(d, n) => close(n[0], d.b) && close(n[1], d.a * d.L + d.b), 1, (d) => close((1 / d.L) * d.a * d.L, 1), 1],
    [1, (d) => { const x = 0.5 / d.l, y = d.c * Math.exp(-d.l * x); return d.c * Math.exp(-d.l * (x / 2)) <= y; }, 1, 1],
    [(d, n) => close(last(n), 1 / (2 * d.w)), 1, (d) => { const y = 0.25 * d.c * d.w ** 2, e = 1e-5 * y, P = (t) => Math.sqrt(t / d.c) / d.w; return close(((P(y + e) - P(y - e)) / 2 / e) * 2 * d.w * 2 * Math.sqrt(d.c * y), 1, 1e-4); }, 1],
    [1, (d, n) => n.includes(d.x0) && close(last(n), d.x0 - d.b), (d) => { const F = (y) => (d.x0 - 1 / y) / (d.x0 - d.b), y = 2 / (d.b + d.x0), e = 1e-5 * y; return close((F(y + e) - F(y - e)) / 2 / e, 1 / ((d.x0 - d.b) * y * y), 1e-4); }, (d, n) => close(n[0], 1 / d.x0) && close(n[1], 1 / d.b)],
  ]),
  'slide-and-overlap#2': read([
    [(d, n) => close(last(n), d.a + d.b), (d) => { const ways = (s) => Math.min(d.a, s) - Math.max(0, s - d.b); return close(ways(0.1 * d.a), ways((d.a + d.b) / 2)); }, 1],
    [1, 1, (d) => ((d.l * d.m) / (d.m - d.l)) * (Math.exp(d.l) - Math.exp(d.m)) >= 0, 1],
    [1, (d) => { const p = d.p, t = d.q, r = (p + t) / 2; return close(p * t, r * r); }, (d, n) => close(n[0], d.p + d.q)],
    [1, (d, n) => n.includes(d.a) && n.includes(d.b), (d) => [d.a, (d.a + d.b) / 2, d.b].every((s) => s - d.b <= 0 && s >= d.a), (d, n) => close(last(n), 1 / d.b)],
  ]),
  'fingerprints#3': read([
    [1, 1, (d) => { const term = (k) => d.m * k + (d.v / 2) * k * k + k * Math.log(1e-3) - add(range(1, k).map(Math.log)); return term(4000) < 0; }, 1],
    [1, (d) => { const t = (0.2 * d.l) / (d.c + 1); return close(d.l / (d.l - (d.c + 1) * t), (d.l / (d.l - t)) * (d.l / (d.l - d.c * t)), 1e-4); }, 1],
    [1, 1, (d, n) => Math.abs(Math.abs(n[0]) - (d.c * d.n) / d.n) < 1e-3, 1],
    [1, 1, 1, (d, n) => n.includes(d.a * d.m + d.b) && n.includes(d.a ** 2 * d.w)],
  ]),
  'best-exponential-bound#4': read([
    [() => range(0, 100).every((k) => (k / 100) * (1 - k / 100) <= 0.25), 1, (d) => finite((t) => 1 / (4 * t * d.e ** 2)), 1],
    [1, (d) => d.s ** 2 / (d.s ** 2 + d.k ** 2) <= 0, 1, 1], // the law at k and -s^2/k has mean 0 and standard deviation s, and k has a positive chance
    [1, (d) => d.e < 1, (d) => close(d.e * (1 - d.e), (d.e * (1 - d.e)) / d.n), 1], // independent numbers would have an average with n times less variance
    [1, (d) => Math.exp((-2 * d.e ** 2) / d.w ** 2) < 1, 1],
  ]),
  'close-for-good#4': read([
    [(d, n) => n.includes(d.v), (d) => d.v / (1e15 * d.e ** 2) < 1e-3, (d) => finite((t) => d.v / (t * d.e ** 2)), 1],
    [1, 1, (d) => Math.sqrt(1e8 * d.p * (1 - d.p)) < 1],
    [1, () => finite((t) => 1 - (2 / Math.PI) * Math.atan(t)), 1],
    [1, 1, 1, () => range(1, 100).every((k) => 1 / (k + 1) < 1 / k)],
  ]),
  'when-bells-appear#1': read([
    [1, 1, (d) => heads(d.n, d.n / 2 - d.k, d.n / 2 + d.k) > 0.5],
    [1, (d) => close(d.s, d.s / Math.sqrt(d.N)), 1],
    [1, (d) => finite((t) => t ** -d.a), (d) => finite((t) => 2 * t * t ** -d.a)],
    [1, (d) => d.l > 0, 1, (d) => { const M = Math.max(400, 20 * d.l); let w = -M, s = 0; for (let j = 0; j <= M; j++) { s += Math.exp(w); w += Math.log(M / (j + 1)); } return close(s, 0.5, 0.02); }],
  ]),
  'how-it-converges#4': read([
    [(d, n) => d.c / 1e9 < 1e-6 && n.includes(0), 1, (d) => small(d.k * d.c)],
    [1, 1, (d) => 2 * (1 - Phi(d.e / 2 / d.s)) < 1e-3],
    [(d) => d.c / (1e9 + d.c) < 1e-6, (d) => finite((t) => d.c / (t + d.c)), 1],
    [1, (d) => close(Math.sqrt(d.v / 7 ** (2 * d.a)), Math.sqrt(d.v) / 7 ** d.a), (d) => Math.sqrt(d.v / 1e6 ** (2 * d.a)) < 0.01],
  ]),
  'visits-and-returns#3': read([
    [1, (d) => { const P = [[1 - d.a / 10, d.a / 10], [d.b / 10, 1 - d.b / 10]]; return close(steps([1, 0], P, 2)[0], steps([0, 1], P, 2)[0], 1e-9); }, 1],
    [1, 1, (d) => steps([1, 0, 0], [[0, 1, 0], [1 - d.c, 0, d.c], [0, 0, 1]], 9000)[2] < 0.5],
    [1, (d) => d.M % d.L === 0, 1],
    [1, 1, 1, (d, n) => close(last(n) === d.f ? 1 / (1 - d.f) : last(n), add(range(0, 3000).map((k) => d.f ** k)), 1e-6)],
  ]),
  'settling-or-not#2': read([
    [1, (d) => close(0.5 / d.n + 0.5 / d.n, 1 / d.n), (d) => d.n % 2 === 1], // on an even ring the start can only be reached after an even number of steps
    [1, (d) => close(d.p / d.m, 0), 1],
    [1, 1, (d) => { const P = [[d.a, 1 - d.a, 0], [0, 1, 0], [0, 0, 1]]; return close(steps([0, 1, 0], P, 50)[2], steps([0, 0, 1], P, 50)[2]); }],
    [1, (d) => range(1, 5 * d.c).every((k) => Math.abs(Math.floor((k + 0.5) / d.c) - k / d.c) <= 1), (d, n) => close(last(n), 1 / d.c)],
  ]),
  'count-or-wait#4': read([
    [1, 1, (d) => close(area((x) => (x * x * Math.exp(-x / d.g)) / d.g / d.g, 0, 60 * d.g, 4000), d.g, 0.01)],
    [1, (d) => close(poi(d.l, d.b - d.a) / poi(2 * d.l, d.b), 1, 1e-6), 1],
    [(d) => d.seen > d.x * d.p, 1, (d) => { const J = range(0, 400).map((j) => poi(d.x, d.seen + j) * Math.exp(add(range(1, j).map((i) => Math.log((d.seen + i) / i))) + d.seen * Math.log(d.p) + j * Math.log(1 - d.p))); return add(J.map((w, j) => w * j)) / add(J) > d.x * (1 - d.p) * 1.001; }],
    [1, 1, (d, n) => n.includes(d.l), (d, n) => n.includes(d.l) || n.includes(-d.l)],
  ]),
  'coming-home#2': read([
    [1, 1, () => { const left = (n) => Math.exp(add(range(1, n).map((i) => Math.log((2 * i - 1) / 2 / i)))); return (2 * left(20000)) / left(10000) < 1; }],
    [1, (d) => close((10 * d.m) / (10 * d.m + d.k), 1), 1],
    [1, 1, () => !finite((t) => (Math.PI * t) ** -1.5)],
    [(d, n) => n.some((x) => close(x, 2 * d.p - 1)), (d) => d.p - 0.5 > 0, 1],
  ]),
  'near-full-load#4': read([
    [(d, n) => close(last(n), d.l / d.m), 1, (d) => { const r = d.l / d.m; return add(range(1, 4000).map((k) => (1 - r) * r ** k)) > r + 1e-6; }],
    [1, () => finite(() => 1), 1],
    [(d, n) => close(last(n), 1 / d.k), (d) => close(1 / (d.k * d.m - d.l), 1 / (d.m - d.l) / d.k), 1],
    [(d, n) => close(n[0], d.l / (d.m - d.l)), (d, n) => close(n[0], d.l / d.m), (d, n) => close(last(n), d.l / (d.m - d.l) - d.l / d.m)],
  ]),
  'beat-a-fair-game#3': read([
    [1, 1, (d) => small(add(range(1, 60).map((j) => 2 ** -j * d.s * (2 ** (j - 1) - (2 ** (j - 1) - 1)))))],
    [1, 1, (d) => small(add(range(0, 60).map((j) => 2 ** -(j + 1) * j * d.s)))],
    [1, 1, (d, n, claim) => { const [R, B] = claim, t = R / (R + B); return small(t * ((R + 1) / (R + B + 1) - t) ** 2 + (1 - t) * (R / (R + B + 1) - t) ** 2); }],
    [1, 1, (d, n) => close(n.find((x) => x < 1), d.a / d.b)],
    [1, (d, n) => close(last(n), d.a), 1],
  ]),
  // v1 follows a walk of 100 steps up to 10, where the chance of touching comes out near twice that of ending there or beyond.
  'the-extra-term#3': read([
    [(d) => small(area((x) => x * x * bell(x / Math.sqrt(d.t)) / Math.sqrt(d.t), -40, 40, 8000)), 1, 1], // with no extra term W(t)^2 would have mean 0
    [1, () => { const E = {}; let W = { 0: 1 }, hit = 0; for (let i = 0; i < 100; i++) { const V = {}; for (const [x, p] of Object.entries(W)) for (const y of [+x - 1, +x + 1]) V[y] = (V[y] ?? 0) + p / 2; W = V; } for (const [x, p] of Object.entries(W)) E[x] = p; let U = { 0: 1 }; for (let i = 0; i < 100; i++) { const V = {}; for (const [x, p] of Object.entries(U)) for (const y of [+x - 1, +x + 1]) { if (y === 10) hit += p / 2; else V[y] = (V[y] ?? 0) + p / 2; } U = V; } const end = add(Object.keys(E).map((x) => (+x >= 10 ? E[x] : 0))); return hit / end < 1.2; }, 1],
    [1, (d) => d.k > 0, (d) => close((d.k * d.k * d.t) / 2, 0)],
    [(d, n) => close(last(n), d.k ** 2 * d.t), (d, n) => close(last(n), 2 * d.k ** 4 * d.t ** 2), 1],
  ]),
  'bias-that-pays#4': read([
    [(d, n) => close(n.find((x) => x > 2), d.n), 1, (d) => { let g = 1 / Math.sqrt(Math.PI); for (let i = 1; i < d.n; i++) g = i / 2 / g; return close(g * Math.sqrt(2 / d.n), 1, 1e-6); }],
    [1, 1, (d) => close(d.n / (d.n - 1), 1)],
    [1, 1, (d) => { const N = 1e6; return close(d.th * (1 - 1 / N) + (d.th + N) / N, d.th, 1e-4 / d.th); }],
    [1, 1, () => (8 / 9) ** 1000 < 1e-9],
    [(d, n) => close(1 / last(n), area((x) => (x - 0.5) ** 2, 0, 1), 1e-6), (d, n) => close(last(n), 12 * d.n), 1],
  ]),
  'worth-of-a-prior#3': read([
    [(d, n) => close(last(n, 2), d.a + d.k) && close(last(n), d.b + d.n - d.k), 1, (d, n) => close(last(n, 2), d.a + d.k) && close(last(n), d.b + d.n - d.k)],
    [1, 1, (d) => close(0, d.c / 100)], // at p = 0 every run has no successes, and an interval cut off on both sides never holds 0
    [(d, n) => close(last(n), d.k / d.n), (d) => close((d.k + 1) / (d.n + 2), d.k / d.n), 1],
    [1, 1, (d) => [0.2, 0.7].every((p) => close(range(1, d.n).reduce((x, i) => x * (i <= d.k ? p : 1 - p), 1), p ** d.k * (1 - p) ** (d.n - d.k)))],
  ]),
  'evidence-against-chance#4': read([
    [(d, n) => n.includes(d.p), 1, (d) => [0.5, 0.95].every((prior) => close((prior * d.p) / (prior * d.p + (1 - prior) * 0.8), d.p, 1e-3))],
    [(d) => d.a / d.s > 1.96, (d) => d.b / d.s < 1.96, (d) => (d.a - d.b) / d.s / Math.SQRT2 > 1.96],
    [1, 1, (d) => { assert.ok(d.k >= 2); const c = 1.96, both = area((z) => bell(z) * (Phi(c * Math.SQRT2 - z) - Phi(-c * Math.SQRT2 - z)), -c, c, 60); return close(1 - both, 0.05, 0.01); }],
    [(d, n) => n.includes(d.s), (d, n) => n.some((x) => close(x, 1.96 * d.s)), (d, n) => n.includes(95)],
    [(d, n) => n.some((x) => close(x, 1.96 * d.s)), 1, 1],
  ]),
  'shared-information#3': read([
    [(d) => small(add(range(-d.m, d.m).map((x) => x * Math.abs(x)))), 1, (d) => { const N = 2 * d.m + 1; return small(add(range(0, d.m).map((y) => ((y ? 2 : 1) / N) * Math.log2(N / (y ? 2 : 1))))); }],
    [1, 1, (d) => { const J = [[(1 - d.e) / 2, d.e / 2], [d.e / 2, (1 - d.e) / 2]], best = Math.max(...[[0, 1], [1, 0], [0, 0], [1, 1]].map((f) => info(J.map((w) => [0, 1].map((z) => add(w.filter((_, y) => f[y] === z))))))); return best > info(J) + 1e-12; }],
    [1, () => { const h = (p) => -p * Math.log2(p) - (1 - p) * Math.log2(1 - p); return h(0.5) <= h(0.1); }, 1], // a message can move 10% to 50%
    [1, 1, (d, n) => Math.log2(d.n) >= 0 && n.some((x) => x === d.n || x === 2)],
  ]),
  'training-as-climbing#3': read([
    [1, () => { const L = (w) => -2 * Math.log1p(Math.exp(-w)); return !range(0, 4).every((k) => L(2 ** (k + 1)) > L(2 ** k)); }, 1], // points on the right sides: a larger w is always better
    [1, 1, (d, n) => close(1 / d.n / (1 / (d.n * n[0])), 1)], // a copy moves with its original, so the variance of an average stays 1/n
    [(d, n) => close(last(n), 0) || n.includes(0), 1, (d) => (1 - 0.5 / d.n) ** d.n < 0.05], // a word in one message of 2n would be missed most of the time
    [1, () => { const X = [-1, 0.5, 2], Y = [0, 1, 1], L = (b) => add(X.map((x, i) => -Math.log1p(Math.exp((Y[i] ? -1 : 1) * (0.7 * x + b))))), e = 1e-5; return close((L(0.3 + e) - L(0.3 - e)) / 2 / e, add(X.map((x, i) => Y[i] - 1 / (1 + Math.exp(-0.7 * x - 0.3)))), 1e-6); }, 1],
  ]),
  'walks-that-sample#3': read([
    [1, 1, () => { const all = [2 / 3, 1 / 3], P = [[0.5, 0.5], [1, 0]]; assert.ok(close(step(all, P)[0], all[0])); const moves = all.map((x, i) => x * P[i][1 - i]); return close(moves[1] / add(moves), all[0]); }],
    [1, 1, (d) => close(d.a, (d.a + d.b) / 2)],
    [1, (d) => { const seen = new Set([`${d.a},${d.a}`]); let [x, y] = [d.a, d.a]; for (let i = 0; i < 20; i++) { x = y; y = x; seen.add(`${x},${y}`); } return seen.has(`${d.b},${d.b}`); }, 1],
    [1, 1, (d) => close((d.a * 3) / (d.a * 5), 3 / 5)],
  ]),
  'what-you-can-tell#3': read([
    [1, 1, 1, (d) => d.L > 0 && d.L < Infinity],
    [1, 1, (d) => small(d.b - d.a), 1],
    [1, 1, () => 1e9 - 5 < 1], // the part of each half-line below a billion is already long
    [1, 1, (d) => { const all = range(1, Math.max(d.a, d.b) + 2), key = (s) => s.join(), made = (x) => [[], [x], all.filter((y) => y !== x), all].map(key); return [...made(d.a), ...made(d.b)].includes(key([d.a, d.b].sort((x, y) => x - y))); }],
    [1, (d) => add(range(1, 60).map((k) => 0.01 * 2 ** -k)) >= d.b - d.a, 1], // intervals of total length 0.01 hold all the rationals
  ]),
  'where-area-escapes#3': read([
    [1, (d, n) => n.includes(d.c), 1, (d) => 1e9 > d.c],
    [1, 1, (d) => small((d.c * 1e6) / (d.d * 1e6))],
    [(d) => d.c / 1e9 < 1e-3, (d) => range(1, 50).every((n) => d.c / n <= d.c), (d) => small((d.c / 1e6) * d.d * 1e6)],
    [(d) => small(d.c - d.c), (d) => small(d.c), 1], // the sum leaves c on the first strip alone, and that has area c
    [() => close(add(range(1, 60).map((k) => 2 * 2 ** -(k + 1))), 1), (d, n) => n.includes(0), (d) => finite(() => d.c / 2)],
    [1, 1, () => add(range(1, 60).map((k) => 1e-9 * 2 ** -k)) > 1e-6], // the rationals fit in as little length as you like, so the integral is 0
  ]),
  'conditions-with-care#3': read([
    [1, 1, (d, n) => n.some((x) => close(x, 1 / d.e)), 1],
    [1, (d) => close(d.v / (d.v + d.w), 0.5), 1],
    [1, (d) => { const Y = [d.m + 1, d.m - 1], Z = [d.m - 1, d.m + 1]; assert.ok(add(Y) === add(Z)); return Y[0] === Z[0]; }, 1],
    [1, (d) => { const pairs = [0, d.m].flatMap((x) => [0, d.m].map((y) => [x, y])).filter(([x, y]) => x + y === d.m), E = (f) => add(pairs.map(f)) / pairs.length; return close(E(([x, y]) => x * y), E(([x]) => x) * E(([, y]) => y)); }, 1],
    [1, (d) => { const G = (y) => { const same = range(1, d.n).filter((x) => x % 2 === y % 2); return add(same) / same.length; }, H = range(1, d.c); return close(add(H.map(G)), add(H)); }, 1],
    [1, 1, (d) => { const paths = [1, -1].flatMap((a) => [1, -1].map((b) => [d.m + a, d.m + a + b, a + b ? d.m + a + b : d.m + a])), E = (w) => add(w.map((x) => x[2])) / w.length, now = paths.filter((x) => x[1] === d.m); assert.equal(E(now), d.m); return E(now.filter((x) => x[0] === d.m + 1)) === d.m; }],
  ]),
  'count-it-twice#3': read([
    [1, 1, 1, (d) => { const n = Math.min(d.n, 20); return close(add(range(0, n).map((k) => C(n, k) ** 2)), C(2 * n, n)); }],
    [(d, n) => n.includes(d.w), (d, n) => n.includes(d.w + d.h - 1), (d) => d.w * C(d.w + d.h - 1, d.s - 1) === C(d.w + d.h, d.s) - (d.s > d.h ? 0 : C(d.h, d.s))],
    [1, () => { const N = 5000, lf = add(range(1, N).map(Math.log)), lg = N * Math.log(N) - N; assert.ok(Math.abs(lf / lg - 1) < 0.001); return Math.exp(lf - lg) < 1.1; }, 1],
    [1, (d) => { const at = (i, j) => (i === j ? d.c : j === i + 1 ? -d.c : 0); return small(add(range(1, 9).map((j) => add(range(1, 30).map((i) => at(i, j)))))); }, 1],
    [1, (d) => range(d.a, d.n).length === range(0, d.n).length, 1],
  ]),
  'limit-swap#0': read([
    [1, (d) => Math.cos(3 ** d.k / 1e6) > 0.999, (d, n) => n.includes(d.b) || d.b === 1, 1, (d, n) => close(last(n), d.b / d.a)],
    [1, (d) => range(1, 9).every((n) => Math.cos((((Math.PI * n) ** (1 / d.k)) ** d.k) / n) > 0.9), 1, 1, 1], // however large n is, some x makes the cosine -1
    [1, 1, (d) => finite(() => d.b), 1, 1],
    [1, 1, () => Math.cos((2 * Math.PI) / 2) >= Math.cos(2 * Math.PI), 1, 1], // x with x^k = 2 pi, at n = 1 and n = 2
    [1, 1, 1, () => small(area((x) => (x < 1 ? 1 : 0), 0, 1, 10) - 0), 1], // n on (0, 1/n) tends to 0 at each x > 0 and has area 1 for every n
  ]),
  'matrices-at-work#4': read([
    [(d, n) => n.includes(d.a), 1, 1, (d, n) => close(last(n), d.c)],
    [1, (d) => d.a * d.b ** 2 - 2 * d.b * d.a * d.b + d.c * d.a ** 2 >= 0, 1],
    [(d) => d.p < 1, (d) => 3 - 6 * d.p >= 0, 1],
    [1, (d, n, claim) => { const odd = claim[2], f = (x) => Math.sign(x) ** odd; return f(-1) === f(1); }, 1],
    [1, () => finite((x) => 1 / x), 1],
  ]),
};
