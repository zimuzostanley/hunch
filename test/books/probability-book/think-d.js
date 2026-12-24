// Checks for site/books/probability-book/think-d.js: every quantity is counted, listed or integrated here.
import { range, add, area, bell, Phi, C, tuples, moved, said, ranked, oneTruth, firstWrong, sameClaims, ordered, numsIn, solve, assert } from './tools.js';

const near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
const pois = (m, n = 150) => { const v = [Math.exp(-m)]; for (let k = 1; k < n; k++) v.push((v[k - 1] * m) / k); return v; };
const bin = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k), mean = (v, f = (k) => k) => add(v.map((p, k) => p * f(k)));
/** Numbers of paths of n steps from a to every height, with or without a wall at 0. */
const paths = (a, b, n, wall) => { let v = new Map([[a, 1]]); for (let i = 0; i < n; i++) { const w = new Map(); for (const [h, c] of v) for (const g of [h - 1, h + 1]) if (!wall || g > 0) w.set(g, (w.get(g) ?? 0) + c); v = w; } return v.get(b) ?? 0; };
/** Chance to reach N before 0 from i. */
const ruin = (N, i, p, stay = 0) => { const n = N + 1; return solve(range(0, N).map((k) => range(0, N).map((j) => (k === 0 || k === N ? +(j === k) : (j === k ? 1 - stay : 0) - (j === k + 1 ? (1 - stay) * p : j === k - 1 ? (1 - stay) * (1 - p) : 0)))), range(1, n).map((k) => (k === n ? 1 : 0)))[i]; };

export default {
  // Hours are marked as wanted or not, and the marked length is added up.
  'poisson-process': { 0: (q) => { const { l, a, c, d } = q.data, hours = (f) => range(0, d - 1).filter(f).length * l, both = hours((h) => h < a || h >= c); return firstWrong(q, (k) => ({ mean: both, both, span: both / l, second: hours((h) => h >= c) })[k]); },
    // The chance per hour of the next event, for several pasts and times of day, and the size of a jump.
    1: (q) => said(q, { rules: (t, a, b, c) => { const now = { merge: () => a + b, thin: () => a * b, pairs: () => a, deaf: (s) => (s.since < b / 3600 ? 0 : a), rush: (s) => (s.hour > 7 && s.hour < 10 ? b : a), turn: (s) => a * (s.hour < 9 ? b : c), nth: (s) => (s.passed === b - 1 ? a : 0), clock: (s) => (s.since * 60 >= a ? 1e9 : 0) }[t], jump = t === 'pairs' ? 2 : 1, all = [0, 0.0001, 0.05, 0.5].flatMap((since) => [2, 8, 9.5].flatMap((hour) => [0, 1, 2, 3, 4, 5].map((passed) => now({ since, hour, passed })))); return jump === 1 && all.every((x) => x === all[0]); } }) },
  'count-or-wait': { 1: (q) => { const { l, t } = q.data, n = 4e6, x = (1 - (l * t) / n) ** n, c = numsIn(q.claim.split('= e^{-')[1])[0]; return ordered(q, Math.abs(Math.log(x) + c) < 1e-2 && near(l * t, c)); } },
  // The race is played arrival by arrival.
  thinning: { 0: (q) => { const { a, b, k, m } = q.data, win = (x, y) => (x === 0 ? 1 : y === 0 ? 0 : (a * win(x - 1, y) + b * win(x, y - 1)) / (a + b)), truth = win(k, m); return oneTruth(q, ([t, n, j, p]) => near(add(range(0, n).filter((i) => (t === 'least' ? i >= j : t === 'most' ? i <= j : i === j)).map((i) => bin(n, p, i))), truth, 1e-9)); } },
  'mix-and-split': { 0: (q) => { const { R, p, k, S, min } = q.data, big = pois(R, 700), kept = range(0, 260).map((j) => (R > 150 ? 0 : add(big.slice(j, j + 420).map((w, i) => w * Math.exp(Math.log(C(j + i, j)) + j * Math.log(p) + i * Math.log(1 - p)))))), m = R > 150 ? R * p : mean(kept), v = R > 150 ? R * p : mean(kept, (j) => (j - m) ** 2); assert.ok(numsIn(q.ask).includes(k)); return sameClaims(q, (n) => ({ others: R - m, total: k + R - m, var: v, gap: Math.round((60 / m) * 100 + 1e-5) / 100, quiet: ((R - m) * min) / 60, race: R / (R + S), alt: false, given: true })[n], 1e-5); } },
  reflection: { 0: (q) => { const { a, b, n } = q.data, all = paths(a, b, n, false), good = paths(a, b, n, true); return firstWrong(q, (k) => ({ all, good, bad: all - good })[k]); } },
  'gamblers-ruin': { 0: (q) => moved(q, ({ p, i, N, stay }) => ruin(N, i, p, stay), 1e-7) },
  // Mean number from the stationary shares, divided by the arrival rate.
  queues: { 0: (q) => ranked(q, ([l, m]) => { let w = 1, s = 0, t = 0; for (let k = 0; k < 9000; k++) { s += w; t += k * w; w *= l / m; } return t / s / l; }) },
  generators: { 1: (q) => { const { u, d } = q.data, G = range(0, 3).map((i) => range(0, 3).map((j) => (j === i + 1 ? u[i] : j === i - 1 ? d[j] : 0))); G.forEach((row, i) => { row[i] = -add(row); }); const A = range(0, 3).map((j) => (j === 3 ? [1, 1, 1, 1] : range(0, 3).map((i) => G[i][j]))), pi = solve(A, [0, 0, 0, 1]), end = numsIn(q.lines[4]), v = end.at(-1); return ordered(q, near(pi[0], v, 1e-9) && near(numsIn(q.claim).at(-1), v)); } },
  // Little's law, seen as people minutes in one long day.
  'who-is-inside': { 0: (q) => ranked(q, ([l, m]) => { let minutes = 0; for (let h = 0; h < 1000; h++) minutes += l * m; return minutes / 60000; }) },
  // One step ahead from many places.
  compensators: { 0: (q) => { const { p, start } = q.data; return said(q, { fair: (t, x, y) => { const M = { lin: (s, n) => s - x * n, sq: (s, n) => (s - x * n - (x ? start : 0)) ** 2 - y * n, exp: (s) => x ** s, pow: (s, n) => x ** s / y ** n }[t]; return range(-3, 3).every((s) => range(0, 4).every((n) => near((p * M(start + s + 1, n + 1) + (1 - p) * M(start + s - 1, n + 1)) / (M(start + s, n) || 1), M(start + s, n) ? 1 : 0, 1e-7))); } }); } },
  'optional-stopping': { 0: (q) => { const { s, a, b } = q.data, N = a + b, p = ruin(N, b, 0.5), steps = solve(range(0, N).map((k) => range(0, N).map((j) => (k === 0 || k === N ? +(j === k) : j === k ? 1 : Math.abs(j - k) === 1 ? -0.5 : 0))), range(0, N).map((k) => (k === 0 || k === N ? 0 : 1)))[b]; return firstWrong(q, (k) => ({ p, sq: p * (a * s) ** 2 + (1 - p) * (b * s) ** 2, steps })[k], 1e-7); } },
  // Orders of votes in which A is always ahead, counted one vote at a time; large elections on a grid of chances.
  'where-it-settles': { 3: (q) => { const { a, b } = q.data, row = Array(b + 1).fill(0); for (let i = 0; i <= a; i++) for (let j = 0; j <= b; j++) { const up = i ? row[j] : 0, left = j ? row[j - 1] : 0; row[j] = i === 0 && j === 0 ? 1 : i <= j ? 0 : (up * i + left * j) / (i + j); } return ordered(q, near(row[b], numsIn(q.claim.split('probability')[1])[0], 1e-9) && near(numsIn(q.lines[5]).at(-1), row[b], 1e-9)); } },
  // The first moment at the level has a known density; it is added up to the time asked for.
  brownian: { 1: (q) => { const { s, t, a, p } = q.data, f = (u) => (u < 1e-6 ? 0 : (a / (s * Math.sqrt(2 * Math.PI) * u ** 1.5)) * Math.exp((-a * a) / (2 * s * s * u))); return ordered(q, Math.abs(area(f, 0, t, 8000) - p) < 3e-4 && numsIn(q.claim).includes(p)); } },
  'root-of-time': { 1: (q) => ranked(q, ([s, a, b]) => Math.sqrt(s * s * b + s * s * a - 2 * s * s * Math.min(a, b))) },
  'bridge-ito': { 1: (q) => { const { x, s, t } = q.data, third = (from, u) => area((z) => (from + s * Math.sqrt(u) * z) ** 3 * bell(z), -10, 10), end = third(x, t); return firstWrong(q, (k) => ({ drift: (third(1, 1e-3) - 1) / 1e-3, add: end - x ** 3, end })[k], 1e-5); } },
  likelihood: { 0: (q) => { const { kind, xs } = q.data, log = (l) => add(xs.map((x) => (kind === 'exp' ? Math.log(l) - l * x : x * Math.log(l) - l))); let a = 1e-3, b = 40; for (let i = 0; i < 200; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (log(u) < log(v)) a = u; else b = v; } assert.ok(numsIn(q.claim).slice(0, xs.length).join() === xs.join()); return ordered(q, Math.abs(numsIn(q.claim).at(-1) - a) < 1e-5); } },
  // Information as the mean square of the slope of the log-likelihood.
  fisher: { 0: (q) => ranked(q, ([t, a, n]) => { const I = t === 'ber' ? a * (1 / a) ** 2 + (1 - a) * (1 / (1 - a)) ** 2 : t === 'poi' ? mean(pois(a), (k) => (k / a - 1) ** 2) : t === 'nor' ? area((x) => (x / a) ** 2 * bell(x, 0, a), -12 * Math.sqrt(a), 12 * Math.sqrt(a)) : area((x) => (1 / a - x) ** 2 * a * Math.exp(-a * x), 0, 50 / a); return 1 / (n * I); }) },
  // All samples of a two-valued variable with this variance.
  'bias-that-pays': { 3: (q) => { const { n, v } = q.data, u = Math.sqrt(v), all = tuples([-u, u], n), avg = add(all.map((t) => { const m = add(t) / n; return add(t.map((x) => (x - m) ** 2)); })) / all.length; return ordered(q, near(avg, numsIn(q.claim).at(-1), 1e-6) && near(avg, numsIn(q.lines[4]).at(-1), 1e-6)); } },
  conjugate: { 0: (q) => { const { a, b, n, k } = q.data, f = (x) => x ** (a - 1 + k) * (1 - x) ** (b - 1 + n - k), I = (g) => area((x) => g(x) * f(x), 0, 1, 4000), all = I(() => 1); let u = 0, v = 1; for (let i = 0; i < 200; i++) { const s = u + (v - u) / 3, t = v - (v - u) / 3; if (f(s) < f(t)) u = s; else v = t; } const m2 = area((x) => x ** (a + 2 * k) * (1 - x) ** (b - 1 + 2 * (n - k)), 0, 1, 4000) / area((x) => x ** (a - 1 + 2 * k) * (1 - x) ** (b - 1 + 2 * (n - k)), 0, 1, 4000), now = I((x) => x) / all; return sameClaims(q, (w) => ({ next: now, both: I((x) => x * x) / all, peak: u, order: false, same: a + k - 1, pull: Math.abs(m2 - k / n) < Math.abs(now - k / n) })[w], 1e-6); } },
  'updating-a-belief': { 0: (q) => ranked(q, ([k, t], { p, q: w }) => { let x = 1; for (let i = 0; i < k; i++) x *= p / w; for (let i = 0; i < t; i++) x *= (1 - p) / (1 - w); return x; }) },
  // The best report is searched for on a fine grid.
  'what-to-report': { 0: (q) => { const { xs, p } = q.data, best = (cost) => { const grid = range(0, (xs.at(-1) - xs[0]) * 100).map((i) => xs[0] + i / 100), v = grid.map((g) => add(xs.map((x, i) => p[i] * cost(g, x)))), low = Math.min(...v); return grid[v.findIndex((y) => y <= low + 1e-7)]; }; return sameClaims(q, (k) => best({ sq: (g, x) => (g - x) ** 2, abs: (g, x) => Math.abs(g - x), hit: (g, x) => (Math.abs(g - x) < 1e-9 ? 0 : 1), low: (g, x) => (x > g ? 3 * (x - g) : g - x) }[k]), 1e-4); } },
  // The z-value is found again by adding up the normal curve.
  intervals: { 1: (q) => ranked(q, ([c, n, s]) => { let a = 0, b = 6; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (2 * Phi(m) - 1 < c / 100) a = m; else b = m; } return (2 * a * s) / Math.sqrt(n); }) },
  testing: { 0: (q) => { const { side, z } = q.data, A = (u, v) => area(bell, u, v, 600), truth = side === 'larger' ? A(z, 9) : side === 'smaller' ? A(-9, z) : A(Math.abs(z), 9) + A(-9, -Math.abs(z)); return oneTruth(q, ([t, x]) => near({ right: () => A(x, 9), left: () => A(-9, x), two: () => 2 * A(x, 9), mid: () => A(-x, x), half: () => A(0, x), quarter: () => A(x, 9) / 2 }[t](), truth, 1e-6)); } },
  // The last two numbers are not settled by the data, so no value for them is right.
  'evidence-against-chance': { 1: (q) => { const { n, s, m, x } = q.data, se = Math.sqrt(add(range(1, n).map(() => (s / n) ** 2))), z = (x - m) / se; return firstWrong(q, (k) => ({ se, z, p: Math.round((1 - Phi(z)) * 1e4) / 1e4, chanceOfNull: NaN, repeat: NaN })[k], 1e-6); } },
  entropy: { 0: (q) => ranked(q, (p) => add(p.map((x) => (x / 100) * (Math.log(100 / x) / Math.log(2))))) },
  divergence: { 0: (q) => { const { a, b } = q.data, P = a.map((k) => 0.5 ** k), len = (l) => l.map((k) => -Math.log2(0.5 ** k)), avg = (l) => add(P.map((p, i) => p * l[i])); assert.ok(near(add(P), 1) && near(add(b.map((k) => 0.5 ** k)), 1)); return firstWrong(q, (k) => ({ first: len(b)[0], X: avg(len(b)), H: avg(len(a)), D: add(P.map((p, i) => p * Math.log2(p / 0.5 ** b[i]))) })[k]); } },
  'surprise-in-bits': { 0: (q) => ranked(q, ([n, k]) => add(range(1, n).map(() => Math.log(k) / Math.LN2))) },
  'price-of-a-wrong-model': { 1: (q) => { const { p, q: w } = q.data, D = add(p.map((x, i) => (x / 100) * Math.log2(x / w[i]))); return ordered(q, D > 0 && add(w) === 100 && add(p) === 100); } },
  // Probabilities read off the heights of the picture.
  'mixed-laws': { 0: (q) => { const c = q.show.plot.curves, F = (x, before) => { let y = x < 0 ? 0 : null; for (const line of before ? c : [...c].reverse()) for (let i = 1; y === null && i < line.length; i++) { const [[a, s], [b, t]] = [line[i - 1], line[i]]; if (x >= a && x <= b) y = s + ((t - s) * (x - a)) / (b - a); } return y ?? 1; }; return oneTruth(q, ([a, b, inA, inB, v]) => near(F(b, !inB) - F(a, inA), v, 1e-6)); } },
  // The chance for a very late interval, and whether any interval holds the right end.
  'sizes-and-limits': { 0: (q) => { const { w, L, a, b, c, e } = q.data, n = 1e10, lo = a + c / n, hi = b - e / n; return firstWrong(q, (k) => (k === 'end' ? +[1, 10, 1e4, n].some((m) => b - e / m >= b) : (1 - w) * ((hi - lo) / L) + (hi >= b ? w : 0)), 1e-6); } },
  // Riemann: total length of the jumps. Lebesgue: the area without signs, further and further out.
  'lebesgue-integral': { 1: (q) => said(q, {
    riemann: (t, x) => (t === 'everywhere' ? 1 : t === 'rationals' ? 0 : t === 'cantor' ? x : 0) === 0,
    lebesgue: (t, x, y) => { if (t === 'everywhere') return true; const f = t === 'sine' ? (u) => Math.abs(Math.sin(x * u)) / u : t === 'decay' ? (u) => Math.exp(-x * u) : (u) => u ** -x, from = t === 'tail' ? y : 1, piece = (k) => area(f, from * 4 ** k, from * 4 ** (k + 1), 20000); return piece(4) < 0.5 * piece(1) || piece(4) < 1e-9; },
  }) },
  'given-sigma-algebra': { 0: (q) => { const { n, c } = q.data, w = range(1, n), avg = (xs) => add(xs.map((x) => x * x)) / add(xs), lo = w.filter((x) => x <= c), hi = w.filter((x) => x > c), p = add(lo) / add(w); return sameClaims(q, (k) => ({ low: avg(lo), high: avg(hi), mean: p * avg(lo) + (1 - p) * avg(hi), prob: p, values: new Set([avg(lo), avg(hi)]).size })[k]); } },
  // Each value to come is one of two numbers with the given mean and variance.
  doob: { 0: (q) => { const { N, k, m, v, s, x } = q.data, u = Math.sqrt(v), left = N - k, law = range(0, left).map((i) => [s + left * m + (2 * i - left) * u, C(left, i) / 2 ** left]), now = add(law.map(([y, p]) => y * p)), after = (y) => s + y + (left - 1) * m; return sameClaims(q, (w) => ({ now, move: after(x) - now, next: (after(m - u) + after(m + u)) / 2, left: add(law.map(([y, p]) => p * (y - now) ** 2)), last: N * m })[w], 1e-7); } },
  'best-allowed-guess': {
    // Ann sees one coin, the other knows a second one too.
    2: (q) => { const { h, g, d } = q.data, all = tuples([-1, 1], 2).map(([s, t]) => [s * Math.sqrt(h), s * Math.sqrt(h) + t * Math.sqrt(d)]), M = (f) => add(all.map(f)) / 4; return ordered(q, near(M((x) => x[1] ** 2), g, 1e-7) && near(M((x) => (x[1] - x[0]) ** 2), numsIn(q.claim).at(-1), 1e-7) && numsIn(q.claim).includes(h) && numsIn(q.claim).includes(g)); },
    // Read as a proof; here only that the gap is a positive number and is the same in every line that uses it.
    4: (q) => ordered(q, q.data.e > 0 && [0, 3, 4].every((i) => numsIn(q.lines[i]).includes(q.data.e))),
  },
  'sum-identities': { 1: (q) => { const { a, b, k } = q.data; return ordered(q, add(range(0, k).map((j) => C(a, j) * C(b, k - j))) === numsIn(q.claim).at(-1)); } },
  'bending-sums': { 2: (q) => { const { n, c, d } = q.data, pairs = range(1, n).flatMap((i) => range(1, i).map((j) => [i, j])); return firstWrong(q, (k) => ({ ones: pairs.filter((p) => p[1] === 1).length, js: add(pairs.map((p) => p[1])), pairs: pairs.length, all: add(pairs.map((p) => c * p[1] + d)) })[k]); } },
};
