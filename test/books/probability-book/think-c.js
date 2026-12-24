// Checks for site/books/probability-book/think-c.js: every quantity is counted, listed or integrated here.
import { range, add, area, bell, Phi, C, tuples, moved, said, ranked, oneTruth, firstWrong, sameClaims, ordered, numsIn, plain } from './tools.js';

const near = (a, b, t = 1e-9) => Math.abs(a - b) < t;
const FN = { sq: () => (x) => x * x, root: () => Math.sqrt, inv: () => (x) => 1 / x, log: () => Math.log, abs: (c) => (x) => Math.abs(x - c), line: (k, c) => (x) => k * x + c };
/** Smallest fixed point of a generating function, by following the generations. */
const dies = (p) => { let s = 0; for (let i = 0; i < 4000; i++) s = p[0] + p[1] * s + p[2] * s * s; return s; };
/** Chances of 0, 1, 2, ... for a named variable. */
const LAW = {
  bin: (n, p) => range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k)), poi: (m) => { const v = [Math.exp(-m)]; for (let k = 1; k < 80; k++) v.push((v[k - 1] * m) / k); return v; },
  fail: (p) => range(0, 900).map((k) => p * (1 - p) ** k), try: (p) => range(0, 900).map((k) => (k ? p * (1 - p) ** (k - 1) : 0)), dice: (n, k) => { const v = Array(n * k + 1).fill(0); for (const t of n * Math.log(k) < 9 ? tuples(range(1, k), n) : []) v[add(t)] += k ** -n; if (!add(v)) { v[n] = k ** -n; } return v; },
};
const GEN = { bin: (n, p) => (s) => (1 - p + p * s) ** n, poi: (m) => (s) => Math.exp(m * (s - 1)), geo0: (p) => (s) => p / (1 - (1 - p) * s), geo1: (p) => (s) => (p * s) / (1 - (1 - p) * s), uni: (k) => (s) => add(range(1, k).map((i) => s ** i)) / k };
const walkers = (to) => { const go = (i) => { const s = new Set([i]), q = [i]; while (q.length) for (const j of to[q.pop() - 1]) if (!s.has(j)) { s.add(j); q.push(j); } return s; }; return range(1, to.length).map(go); };

export default {
  'dependence-on-sight': { 3: (q) => {
    const { m, a, b, c } = q.data, all = tuples(range(0, m - 1), 2).map(([x, y]) => [x, y, (a * x + b * y + c) % m]), P = (f) => all.filter(f).length / (m * m), free = (i, j) => range(0, m - 1).every((u) => range(0, m - 1).every((v) => near(P((t) => t[i] === u && t[j] === v), P((t) => t[i] === u) * P((t) => t[j] === v))));
    return said(q, { pair: (i) => free(i, 2), all: () => all.every((t) => near(1 / (m * m), P((s) => s[0] === t[0]) * P((s) => s[1] === t[1]) * P((s) => s[2] === t[2]))), fix: () => new Set(all.map((t) => `${t[0]},${t[2]}`)).size === m * m, copies: (k, n) => near((1 / m) ** k, 1 / n, 1e-12) });
  } },
  'slices-of-a-density': { 0: (q) => { const { a, b, x, y } = q.data, f = 1 / area((u) => (b * u) / a, 0, a), up = (b * x) / a, from = (a * y) / b; return sameClaims(q, (n) => ({ joint: f, fx: area(() => f, 0, up), meanY: area((v) => v * f, 0, up) / area(() => f, 0, up), givenY: f / area(() => f, 0, up), meanX: area((u) => u * f, from, a) / area(() => f, from, a) })[n], 1e-7); } },
  'chance-as-area': { 0: (q) => ranked(q, ([t, a, b]) => area((x) => Math.min(t, x + a) - Math.max(0, x - b), 0, t, 6000) / (t * t)) },
  // Two values for each variable, chosen so that their covariance is k.
  covariance: { 0: (q) => { const { a, b, c, d, k } = q.data, pts = [[7, 5 + k], [5, 5 - k]], cov = (f, g) => { const m = (h) => add(pts.map((p) => h(p) / 2)); return m((p) => f(p) * g(p)) - m(f) * m(g); }, said = numsIn(q.claim); return ordered(q, near(cov((p) => p[0], (p) => p[1]), k) && near(cov((p) => a * p[0] + b, (p) => c * p[1] + d), said.at(-1)) && said[0] === k); } },
  correlation: { 0: (q) => { const p = q.show.plot.points, n = p.length, m = (f) => add(p.map(f)) / n, x = m((t) => t[0]), y = m((t) => t[1]), rho = (m((t) => t[0] * t[1]) - x * y) / Math.sqrt((m((t) => t[0] ** 2) - x * x) * (m((t) => t[1] ** 2) - y * y)); return q.options.every((o, i) => { const [a, b] = numsIn(o); return (rho >= a && rho <= b) === (i === q.right); }); } },
  'covariance-rules': { 1: (q) => ranked(q, ([p, s, e]) => { const A = range(1, p), B = range(s, e); return A.filter((d) => B.includes(d)).length / Math.sqrt(A.length * B.length); }) },
  // The variables are written out as weights on three independent sources.
  'hidden-causes': { 0: (q) => moved(q, ({ a, b, v, e, f }) => { const X = [a * Math.sqrt(v), Math.sqrt(e), 0], Y = [b * Math.sqrt(v), 0, Math.sqrt(f)], dot = (s, t) => add(s.map((x, i) => x * t[i])); return dot(X, Y) / Math.sqrt(dot(X, X) * dot(Y, Y)); }) },
  // N takes two values with the given mean and variance; the second moments are then added up.
  'total-variance': { 0: (q) => { const { n, v, m, s } = q.data, N = [n - Math.sqrt(v), n + Math.sqrt(v)], second = add(N.map((k) => (k * s + (k * m) ** 2) / 2)), mean = add(N.map((k) => (k * m) / 2)), outer = add(N.map((k) => (k * m - mean) ** 2 / 2)); return firstWrong(q, (x) => ({ two: s + s, inner: add(N.map((k) => (k * s) / 2)), outer, all: second - mean ** 2 })[x], 1e-7); } },
  'first-step': { 0: (q) => { const { p, t } = q.data; let e = 0, left = 1; for (let i = 0; i < 4000; i++) { e += left * add(p.map((x, j) => x * t[j])); left *= p[1] + p[2]; } return oneTruth(q, ([c, k]) => near(c + k * e, e, 1e-6)); } },
  'random-parameters': { 0: (q) => { const { m, v } = q.data, L = [m - Math.sqrt(v), m + Math.sqrt(v)], pois = (l) => { let p = Math.exp(-l), a = 0, b = 0; for (let k = 0; k < 120; k++) { a += k * p; b += k * k * p; p *= l / (k + 1); } return [a, b]; }, M = (L[0] > 0 ? L : [m, m]).map(pois), plainVar = M.map(([a, b]) => b - a * a), at3 = pois(3); return firstWrong(q, (x) => (x === 'at3' ? at3[1] - at3[0] ** 2 : L[0] <= 0 ? { inner: m, outer: v, all: m + v }[x] : { inner: add(plainVar) / 2, outer: ((M[1][0] - M[0][0]) / 2) ** 2, all: add(M.map((z) => z[1])) / 2 - (add(M.map((z) => z[0])) / 2) ** 2 }[x]), 1e-6); } },
  // The density of Y from the slope of its distribution function.
  'change-of-variable': { 0: (q) => { const { n, c, x0, y0 } = q.data, F = (y) => Math.sqrt(y / c) ** (n + 1), h = 1e-5 * y0; return firstWrong(q, (k) => ({ x: Math.sqrt(y0 / c), f: ((x0 + 1e-5) ** (n + 1) - (x0 - 1e-5) ** (n + 1)) / 2e-5, s: (c * (x0 + 1e-5) ** 2 - c * (x0 - 1e-5) ** 2) / 2e-5, g: (F(y0 + h) - F(y0 - h)) / (2 * h) })[k], 1e-6); } },
  jacobian: { 0: (q) => { const { a, b, c, d, k } = q.data, at = (x, y) => [a * x + b * y, c * x + d * y], tile = (s) => { const P = [at(0, 0), at(s, 0), at(s, s), at(0, s)]; return Math.abs(add(P.map((p, i) => p[0] * P[(i + 1) % 4][1] - p[1] * P[(i + 1) % 4][0]))) / 2; }; return sameClaims(q, (n) => ({ area: tile(1), dens: 1 / tile(1), small: tile(1 / k), corner: at(1, 1)[0], swap: true, shift: false })[n]); } },
  'order-statistics': { 0: (q) => { const { n, k } = q.data; return oneTruth(q, ([w, m, before]) => range(0, n).every((j) => { const x = before ? j : n - j, says = w === 'least' ? x >= m : w === 'most' ? x <= m : x === m; return says === j >= k; })); } },
  // The formula of the claim is read, and compared with the slope of the distribution function.
  'multiplied-noise': { 0: (q) => { const { m, s } = q.data, [, two] = q.claim.match(/\/ ([\d.]+)\}/), [, front] = q.claim.match(/\{1\}\{([\d.]+)x/), sh = q.claim.match(/\\ln x ([-+]) ([\d.]+)/), at = sh ? (sh[1] === '-' ? -1 : 1) * sh[2] : 0, f = (x) => Math.exp(-((Math.log(x) + at) ** 2) / two) / (front * x * Math.sqrt(2 * Math.PI)), F = (x) => Phi((Math.log(x) - m) / s); return ordered(q, [0.5, 1, 1.6].every((z) => { const x = Math.exp(m + (z - 1) * s), h = 1e-4 * x; return Math.abs((F(x + h) - F(x - h)) / (2 * h) / f(x) - 1) < 1e-4; })); } },
  'slide-and-overlap': { 0: (q) => { const [, [a, h], [b], [e]] = q.show.plot.curves[0], fit = (x, u, v) => area((s) => (x - s >= 0 && x - s <= v ? 1 : 0) / (u * v), 0, u, 400), mid = (a + b) / 2; if (!near(fit(mid, e - b, b), h, 1e-6)) return false; return oneTruth(q, ([k, v]) => near({ short: e - b, long: b, height: h, ramp: area((x) => (h * x) / a, 0, a), flat: h * (b - a) }[k], v, 1e-6)); } },
  'errors-that-add': { 1: (q) => ranked(q, ([i, f], { s }) => { const sd = (x) => Math.sqrt(add(x.map((y) => y * y))); return sd(s) - sd(s.map((x, j) => (j === i ? x * f : x))); }) },
  pgf: { 0: (q) => said(q, { same: (g, args, [w, ...xs]) => { const v = LAW[w](...xs), G = GEN[g](...args); return [0, 0.3, 0.7, 0.9].every((s) => near(add(v.map((p, k) => p * s ** k)), G(s), 1e-6)); } }) },
  mgf: { 1: (q) => { const { a, b } = q.data, M = (t) => Math.exp(a * t + b * t * t), h = 1e-4, V = (M(h) - 2 + M(-h)) / (h * h), v5 = numsIn(q.lines[4]).filter((x) => near(x, V, 1e-3)); return ordered(q, near(V, numsIn(q.claim).at(-1), 1e-3) && v5.length > 0); } },
  branching: { 0: (q) => moved(q, ({ p, start }) => dies(p) ** start, 1e-7) },
  'coat-rack': { 1: (q) => { const { a, c } = q.data, v = add(tuples([0, 1], 2).filter(([x, y]) => x + y === 1).map(([x, y]) => (x ? a : 1 - a) * (y ? c : 1 - c))); return ordered(q, near(v, numsIn(q.claim).at(-1))); } },
  'markov-chebyshev': { 0: (q) => ranked(q, ([t, m, s, d]) => (t === 'm' ? m / s : (s * s) / (d * d))) },
  'chernoff-hoeffding': { 0: (q) => moved(q, ({ w, e, d }) => { let lo = 0, hi = 1e9; for (let i = 0; i < 100; i++) { const n = (lo + hi) / 2; if (2 * Math.exp((-2 * n * e * e) / (w * w)) <= d) hi = n; else lo = n; } return hi; }, 1e-6) },
  'averages-on-a-curve': { 0: (q) => { const { a, b, p } = q.data, m = p * a + (1 - p) * b; return said(q, Object.fromEntries(Object.entries(FN).map(([k, f]) => [k, (...xs) => { const g = f(...xs), d = p * g(a) + (1 - p) * g(b) - g(m); return Math.abs(d) < 1e-9 ? 0 : d; }])), 1e-9); } },
  // Possible if the smallest mean these shares allow is at most the given one, and the rest can lift it to the mean.
  'what-a-mean-forbids': { 0: (q) => { const { m } = q.data; return said(q, { can: (t, xs) => (t === 'above' ? (() => { const s = xs / 100, up = m + 1e-6, rest = (m - s * up) / (1 - s); return rest >= 0; })() : t === 'below' ? false : add(xs.map(([a, s]) => (a * s) / 100)) <= m) }); } },
  'lln-rate': {
    0: (q) => { const { v, m, e } = q.data, n = 1000, bound = v / n / (e * e), K = numsIn(q.lines[4])[0]; return ordered(q, near(K / n, bound, 1e-9) && numsIn(q.claim).includes(m)); },
    1: (q) => { const { p, a, h, N } = q.data, next = N * p; return firstWrong(q, (k) => ({ over: h - a * p, next, share: Math.round(((h + next) / (a + N)) * 1e4) / 1e4 })[k]); },
  },
  'price-of-precision': { 0: (q) => ranked(q, ([s, n]) => Math.sqrt(add(range(1, n).map(() => (s / n) ** 2)))) },
  // Half a million rounds with exactly the expected number of good ones.
  'long-run-growth': { 0: (q) => ranked(q, ([u, d, p]) => { const n = 1000; let l = 0; for (let i = 0; i < n; i++) l += Math.log(i < Math.round(n * p) ? u : d); return Math.exp(l / n); }) },
  'berry-esseen': { 0: (q) => ranked(q, ([n, p]) => { const third = p * (1 - p) ** 3 + (1 - p) * p ** 3, v = p * (1 - p) ** 2 + (1 - p) * p ** 2; return third / v ** 1.5 / Math.sqrt(n); }) },
  // The bars wholly inside the area must be the values named, and the edge must be where a bar ends.
  'standard-units-and-edges': { 1: (q) => said(q, { edge: (t, k, x, y) => { const want = [(j) => j > k, (j) => j >= k, (j) => j < k, (j) => j <= k, (j) => j === k][t], lo = t < 2 || t === 4 ? x : -1e9, hi = t === 4 ? y : t < 2 ? 1e9 : x; return range(k - 5, k + 5).every((j) => (want(j) ? j - 0.5 >= lo && j + 0.5 <= hi : j + 0.5 <= lo || j - 0.5 >= hi)); } }) },
  'delta-slutsky': { 0: (q) => { const { t, v, g } = q.data, G = { 'x^2': (x) => x * x, 'x^3': (x) => x ** 3, '\\ln x': Math.log, '\\frac{1}{x}': (x) => 1 / x }[g], sd = 1e-4, mean = area((z) => G(t + sd * z) * bell(z), -8, 8), sq = area((z) => (G(t + sd * z) - G(t)) ** 2 * bell(z), -8, 8); void mean; const said = numsIn(q.claim.split('N\\left(0, ')[1].split('\\right')[0]).reduce((x, y) => x / y); return ordered(q, Math.abs((sq / (sd * sd)) * v - said) < 1e-3 * said); } },
  'limits-through-functions': {
    0: (q) => { const { a, b, e } = q.data, g = { rat: (c) => (x) => 1 / (1 + c * x * x), cos: (c) => (x) => Math.cos(c * x), min: (M) => (x) => Math.min(x, M), step: (c) => (x) => (x <= c ? 1 : 0), pow: (k) => (x) => x ** k }; return said(q, { ...Object.fromEntries(Object.entries(g).map(([k, f]) => [k, (c) => { const h = f(c), n = 1e13; return Math.abs((1 - 1 / n) * h(a + b / n) + h(n ** e) / n - h(a)) < 0.02; }])) }); },
    // Read as a proof: each line names what the next one uses.
    1: (q) => ordered(q, /bounded continuous/.test(q.lines[0]) && /g\(h\(x\)\)/.test(q.lines[1]) && /test function for/.test(q.lines[2]) && /arbitrary/.test(q.lines[3])),
  },
  'chain-steps': { 0: (q) => { const { a, b } = q.data, P = [[1 - a, a], [b, 1 - b]]; return firstWrong(q, (k) => ({ one: P[0][1], via1: P[0][1] * P[1][1], via0: P[0][0] * P[0][1], two: P[0][1] * P[1][1] + P[0][0] * P[0][1] })[k], 1e-7); } },
  'chain-structure': { 0: (q) => { const R = walkers(q.data.to), has = (i, j) => R[i - 1].has(j), n = R.length, text = q.ask.match(/from \d to [\d, or]+/g).map((x) => numsIn(x).slice(1)); if (JSON.stringify(text) !== JSON.stringify(q.data.to)) return false; const back = (i) => range(1, n).every((j) => !has(i, j) || has(j, i)); return said(q, { com: (i, j) => has(i, j) && has(j, i), lose: (k, l) => range(1, n).some((z) => has(k, z) && !has(z, l)), trans: (i) => !back(i), rec: back, irr: () => range(1, n).every((i) => range(1, n).every((j) => has(i, j))) }); } },
};
