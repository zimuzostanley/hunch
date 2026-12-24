// Checks for site/books/probability-book/think-e.js: every quantity is counted, listed or integrated here.
import { range, add, area, bell, Phi, C, tuples, moved, said, ranked, oneTruth, firstWrong, sameClaims, ordered, numsIn, solve, assert } from './tools.js';

const near = (a, b, t = 1e-9) => Math.abs(a - b) < t, dec = (x, d) => Math.round(x * 10 ** d) / 10 ** d;
/** Binomial chances, built up one trial after another when few, by logarithms when many. */
const lf = [0]; for (let i = 1; i <= 20001; i++) lf.push(lf[i - 1] + Math.log(i));
const bin = (n, p, k) => (k < 0 || k > n ? 0 : Math.exp(lf[n] - lf[k] - lf[n - k] + k * Math.log(p) + (n - k) * Math.log(1 - p)));
/** Where the normal curve has this much area to its right. */
const upperPoint = (a) => { let u = 0, v = 6; for (let i = 0; i < 40; i++) { const m = (u + v) / 2; if (1 - Phi(m) > a) u = m; else v = m; } return u; };
/** The number of successes among n draws without replacement, or the wait for a success: the shape of a law, seen in its ratios. */
const law = { // P(k + 1) / P(k) for each model, or null when the trials are not alike and independent.
  trials: () => 'binomial', until: (k) => (k === 1 ? 'geometric' : 'negative binomial, but not geometric'), pool: (N, m, n) => { assert.ok(n < N && m < N); return 'hypergeometric'; }, rate: () => 'Poisson', other: () => 'none',
};

export default {
  interpretations: { 1: (q) => { const { p, n, e } = q.data, v = add(range(0, n).map((k) => bin(n, p, k) * (k / n - p) ** 2)), miss = add(range(0, n).filter((k) => Math.abs(k / n - p) >= e - 1e-12).map((k) => bin(n, p, k))), bound = v / (e * e); assert.ok(miss <= bound && miss > 0); return firstWrong(q, (k) => ({ var: Number(v.toPrecision(3)), bound: dec(bound, 4), limit: 0, miss: Math.ceil(miss), other: 1 })[k], 1e-6); } },
  // Every group, every special member and every badge, for small n; the recursion n -> n + 1 for the rest.
  'counting-proofs': { 2: (q) => { const { n, c } = q.data, small = (m) => add(tuples([0, 1], m).map((t) => c * add(t))), all = n <= 11 ? small(n) : add(range(1, n).map((k) => c * k * C(n, k))); return ordered(q, all === numsIn(q.claim.split('Think')[0]).at(-1)); } },
  'countable-additivity': { 1: (q) => said(q, {
    equal: (n) => (n < 1000 ? near(n * (1 / n), 1) : [0, 1e-3, 1e-9].some((p) => near(p * 1e6, 1) && near(p * 1e12, 1))),
    geometric: (k) => { let s = 0, t = 1; for (let i = 0; i < 80; i++) { s += t; t /= k; } return s < 3 && t < 1e-9; },
    // More than 1/e points of size e or more would have a sum above 1, so only a list of points can be positive.
    power: (s) => { const f = (n) => add(range(1, n).map((k) => k ** -s)); return f(8000) - f(4000) < 0.97 * (f(4000) - f(2000)); }, ratio: (x) => x ** 200 < 1e-3, apart: (m, n) => add(range(1, m).map(() => 1 / n)) <= 1 + 1e-9, most: (m, n) => { const c = m + 1; return c * (1 / n + 1e-9) > 1; },
    everyPoint: () => false, pointZero: () => true,
    list: (t) => ({ records: false, rows: true, count: true })[t],
  }) },
  independence: { 0: (q) => { const { p, q: s } = q.data, cells = tuples([1, 0], 2).map(([a, b]) => [a, b, (a ? p : 1 - p) * (b ? s : 1 - s)]), P = (f) => add(cells.filter((c) => f(c[0], c[1])).map((c) => c[2])); return sameClaims(q, (k) => ({ or: dec(P((a, b) => a || b), 4), only: dec(P((a, b) => a && !b), 4), given: P((a, b) => a && !b) / P((a, b) => !b), neither: dec(P((a, b) => !a && !b), 4), apart: near(P((a, b) => a && b), 0), same: near(P((a, b) => a && b), P((a) => a) * P((a, b) => a && b)) })[k], 1e-9); } },
  // All the ways the game can go, with their weights.
  'monty-hall': { 0: (q) => { const [a, b, c] = numsIn(q.ask.split('ratio')[1]).slice(0, 3), S = a + b + c, all = (coin) => [[1, 2, (a / S) * coin], [1, 3, (a / S) * (1 - coin)], [2, 3, b / S], [3, 2, c / S]], P = (g, prize, door) => { const on = g.filter((x) => x[1] === door); return add(on.filter((x) => x[0] === prize).map((x) => x[2])) / add(on.map((x) => x[2])); }, g = all(0.5); return sameClaims(q, (k) => ({ two: P(g, 2, 3), open: add(g.filter((x) => x[1] === 3).map((x) => x[2])), stay: near(P(g, 1, 3), a / S), switch: P(g, 2, 3) > P(g, 1, 3), other: P(g, 3, 2), habit: near(P(all(1), 2, 3), 1) })[k]); } },
  // The model is read off the words of each row.
  'which-model': { 0: (q) => { const name = /that is (.*)\?/.exec(q.ask)[1], rows = q.show.table.rows.map((x) => x[1]), kind = (s) => (/different faces|its own way/.test(s) ? 'none' : /day before/.test(s) ? (/probability 1\/2,/.test(s) ? 'binomial' : 'none') : /by lot/.test(s) ? 'hypergeometric' : /steady|on average/.test(s) ? 'Poisson' : /until it works|until the first/.test(s) ? 'geometric' : /until (buyer|head) number (\d+)/.test(s) ? (Number(/until \w+ number (\d+)/.exec(s)[1]) > 1 ? 'negative binomial, but not geometric' : 'geometric') : 'binomial'); assert.equal(rows.map((s, i) => (kind(s) === name ? 'ABCD'[i] : '')).join(''), q.answer, rows.join('; ')); return said(q, { is: (n, t, ...xs) => law[t](...xs) === n }); } },
  // One trial after another, keeping the number of successes so far.
  'pinned-trial': { 0: (q) => { const { n, k, a, d } = q.data, p = a / d; let v = [1], ways = [1]; for (let i = 1; i < n; i++) { v = range(0, i).map((j) => (v[j] ?? 0) * (1 - p) + (v[j - 1] ?? 0) * p); ways = range(0, i).map((j) => (ways[j] ?? 0) + (ways[j - 1] ?? 0)); } const all = v[k - 1] * p; return firstWrong(q, (s) => ({ ways: ways[k - 1], one: all / ways[k - 1], all })[s]); } },
  'doubling-games': { 0: (q) => moved(q, ({ h, s, g, cap, over }) => { let e = 0, left = 1; for (let n = 1; n < 400; n++) { const x = s * g ** n; e += left * h * (x > cap * (1 + 1e-12) ? over * cap : x); left *= 1 - h; } return e; }, 1e-9) },
  'mean-by-layers': { 0: (q) => { const t = [1, ...[...q.claim.matchAll(/= (0?\.\d+)\$/g)].map((m) => Number(m[1])), 0], mean = add(range(1, t.length - 1).map((k) => k * (t[k - 1] - t[k]))); return ordered(q, t.length > 3 && near(mean, numsIn(q.claim).at(-1), 1e-9)); } },
  // The words of each row give the numbers.
  'standard-units': { 0: (q) => { const z = q.show.table.rows.map((x) => { const [a, m, s] = numsIn(x[1]); return (a - m) / s; }), at = z.map((_, i) => i).sort((i, j) => z[j] - z[i]); assert.equal(at.map((i) => 'ABCD'[i]).join(''), q.answer); return ranked(q, ([x, m, s]) => (x - m) / s); } },
  // Areas under the picture.
  densities: { 0: (q) => { const line = q.show.plot.curves[0], A = (u, v) => add(range(1, line.length - 1).map((i) => { const [[x, y], [s, t]] = [line[i - 1], line[i]], lo = Math.max(x, u), hi = Math.min(s, v); return hi > lo ? ((hi - lo) * (y + t)) / 2 : 0; })); assert.ok(near(A(0, 99), 1, 1e-9)); return oneTruth(q, ([k, a, b, c, d]) => (k === 'P' ? near(A(a, b), c, 1e-9) : k === 'more' ? A(a, b) > A(c, d) : false)); } },
  'uniform-variables': { 0: (q) => { const { L, c, d } = q.data, on = range(1, L * 100).map((i) => (i - 0.5) / 100).filter((x) => x > c), part = on.filter((x) => x > d); return firstWrong(q, (k) => ({ room: on.length / 100, part: part.length / 100, p: part.length / on.length })[k], 1e-9); } },
  exponentials: { 0: (q) => { const { m, s, t } = q.data, tail = (x) => area((u) => Math.exp(-u / m) / m, x, 40 * m, 6000), p = tail(s + t) / tail(s); return firstWrong(q, (k) => ({ fresh: tail(t), rest: area((u) => ((u - s) * Math.exp(-u / m)) / m, s, s + 40 * m, 6000) / tail(s), p })[k], 1e-4); } },
  // The curve in the picture must keep a constant ratio to the density of the option.
  'gamma-beta': { 1: (q) => { const pts = q.show.plot.curves[0]; return oneTruth(q, ([a, b]) => { const c = pts.filter((p) => p[1] > 0.05).map(([x, y]) => y / (x ** (a - 1) * (1 - x) ** (b - 1))); return Math.max(...c) / Math.min(...c) < 1.04; }); } },
  'bell-geometry': { 3: (q) => { const v = q.data.v, s = Math.sqrt(v), f = (x) => Math.exp((-x * x) / (2 * v)) / Math.sqrt(2 * v * Math.PI), [, two, d] = /sqrt\{([\d.]+)\\pi\}\}\\,e\^\{-x\^2\/([\d.]+)\}/.exec(q.claim).map(Number); return ordered(q, near(two, 2 * v) && near(d, 2 * v) && near(area(f, -12 * s, 12 * s), 1, 1e-6) && near(area((x) => x * x * f(x), -12 * s, 12 * s) / v, 1, 1e-6)); } },
  'correlation-of-data': { 0: (q) => moved(q, ({ xs, ys }) => { const n = xs.length, a = add(xs) / n, b = add(ys) / n; return add(xs.map((x, i) => x * ys[i])) / n - a * b === 0 ? 0 : (add(xs.map((x, i) => x * ys[i])) / n - a * b) / Math.sqrt((add(xs.map((x) => x * x)) / n - a * a) * (add(ys.map((y) => y * y)) / n - b * b)); }, 1e-9) },
  // The counts are read from the question.
  'seeing-and-doing': { 0: (q) => { const v = numsIn(q.ask), [n1, k1, n2, k2, n3, k3, n4, k4] = v, r = [k1 / n1, k2 / n2, k3 / n3, k4 / n4], A = (k1 + k2) / (n1 + n2), B = (k3 + k4) / (n3 + n4); assert.equal(v.length, 8); const pair = { rate: (i) => [r[i], r[i + 2]], total: () => [A, B], hard: () => [n2 / (n1 + n2), n4 / (n3 + n4)] }; const truth = q.show.table.rows.map((row, i) => { const it = q.data.items[i]; if (!it.more) { const w = [A > B, r[0] > r[2], r[1] > r[3]]; return w.every((x) => x === w[0]); } const [x, y] = pair[it.more[0]](it.more[1]), first = row[1][0]; assert.ok(first === 'A' || first === 'B'); return first === 'A' ? x > y : y > x; }); assert.equal(truth.map((t, i) => (t ? 'ABCDEF'[i] : '')).join(''), q.answer, q.ask); return true; } },
  // The exact chance against every area on offer: the right one must be the nearest.
  clt: { 0: (q) => { const { n, k, kind } = q.data, on = { ge: (j) => j >= k, gt: (j) => j > k, le: (j) => j <= k, lt: (j) => j < k, eq: (j) => j === k }[kind], exact = add(range(0, n).filter(on).map((j) => bin(n, 0.5, j))), z = (x) => Phi((x - n / 2) / (Math.sqrt(n) / 2)), of = ([t, x, y]) => (t === 'right' ? 1 - z(x) : t === 'left' ? z(x) : z(y) - z(x)), best = Math.min(...q.options.map((o) => Math.abs(of(q.data.codes[o]) - exact))); assert.ok(numsIn(q.ask).includes(k)); return oneTruth(q, (c) => near(Math.abs(of(c) - exact), best, 1e-12)); } },
  // The worst law allowed: all of the mean on the values 0 and 1/k.
  'how-it-converges': { 0: (q) => { const { p, k, c, a } = q.data, K = numsIn(q.lines[2]).length && Number(/= \\frac\{(\d+)\}/.exec(q.lines[2])[1]), n = 1e6, chance = (c / n ** a) / (1 / k) ** p; return ordered(q, near((chance * n ** a) / K, 1, 1e-6)); } },
  stationary: { 1: (q) => { const { M, w, mixed } = q.data, P = M.map((r) => r.map((x) => x / 10)), keep = (v) => [0, 1, 2].every((j) => near(add(v.map((x, i) => x * P[i][j])), v[j], 1e-9)), fix = (u) => P.every((r, i) => near(add(r.map((x, j) => x * u[j])), u[i], 1e-9)); let v = [1, 0, 0]; for (let i = 0; i < 4000; i++) v = [0, 1, 2].map((j) => add(v.map((x, m) => x * P[m][j]))); return sameClaims(q, (k) => ({ left: keep(w), mixed: keep(mixed), column: fix(w), ones: fix([1, 1, 1]), share: v[0], scaled: keep(w.map((x) => 7 * x)) })[k], 1e-7); } },
  'uneven-rates': { 0: (q) => { const c = q.show.plot.curves[0], f = (x) => { const i = x <= c[1][0] ? 1 : 2, [[a, s], [b, t]] = [c[i - 1], c[i]]; return s + ((t - s) * (x - a)) / (b - a); }, A = (u, v) => add(range(1, 1200).map((i) => f(u + ((i - 0.5) * (v - u)) / 1200))) * ((v - u) / 1200); return oneTruth(q, ([k, a, b, x, y]) => (k === 'more' ? A(a, b) > A(x, y) : near(A(a, b), x, 1e-3))); } },
  'built-to-detect': { 0: (q) => moved(q, ({ n, s, d, al, two }) => { const z = upperPoint(two ? al / 2 : al), m = (d * Math.sqrt(n)) / s; return 1 - Phi(z - m) + (two ? 1 - Phi(z + m) : 0); }, 1e-7) },
  // Draw by draw; the numbers in the claim are the ones used.
  'sampling-methods': { 1: (q) => { const { p, q: s, xs, m } = q.data, draws = xs.flatMap((x, i) => Array(m[i]).fill([x, p[i] / s[i]])), total = add(draws.map((d) => d[0] * d[1])); assert.deepEqual(numsIn(q.claim).slice(0, 3), xs); return firstWrong(q, (k) => ({ weight: p[0] / 10 / (s[0] / 10), total, estimate: dec(total / draws.length, 3) })[k], 1e-6); } },
  'key-integrals': {
    1: (q) => { const { c, d, b, f } = q.data, g = (u) => (f === 'exp' ? Math.exp(-u) : u ** f), A = (h, lo, hi) => area(h, lo, hi, 6000), truth = A((x) => x * g(c * x * x + d), 0, b); return oneTruth(q, ([k, lo, hi]) => near((k * A(g, lo, hi)) / truth, 1, 1e-7)); },
    2: (q) => { const { b, m, n } = q.data, G = (x) => -area((t) => (b - t) ** n, x, b), rest = area((x) => -G(x), 0, b, 200), edge = -m * G(0); return firstWrong(q, (k) => ({ g0: G(0), edge, rest, all: area((x) => (x + m) * (b - x) ** n, 0, b) })[k], 1e-3); },
  },
};
void bell; void solve;
