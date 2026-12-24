// Chapter 16. Values of X are laid out on an even grid (or ranks are), pushed through the rule, and counted.
// Line order in sorted-samples[3] is by reading; its claim is checked by integration.
import { assert, range, add, close, area, C, Phi, sameLetters, sameClaims, ordered } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const grid = (n) => range(0, n - 1).map((i) => (i + 0.5) / n);
const RULE = { pow: (x, n, m) => m * x ** n, root: (x, n, m) => m * x ** (1 / n), onem: (x, n, m) => m - m * x ** n, lin: (x, m) => m - m * x, tent: (x, m) => m * Math.abs(2 * x - 1), log: (x, m) => -m * Math.log(x), hump: (x, m) => 4 * m * x * (1 - x), sq: (x, n, m) => m * (1 - x) ** n, frac: (x, m, c) => (m * x) / (x + c) };
/** P(at least k of n uniform points lie below u). */
const below = (n, k, u) => add(range(k, n).map((j) => C(n, j) * u ** j * (1 - u) ** (n - j)));
/** Mean of the k-th smallest of n uniforms: the area over its distribution function. */
const place = (n, k) => area((u) => 1 - below(n, k, u), 0, 1, 1200);
const lC = (n, k) => { let s = 0; for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i); return s; };
const lowest = (f, a, b) => { for (let i = 0; i < 80; i++) { const m = (a + b) / 2; f(m) < 0 ? (a = m) : (b = m); } return (a + b) / 2; };

export default {
  'moved-probability': [
    (q) => { const { k, a, b, c, y, x } = q.data, pts = grid(6000).map((u) => -a + (a + b) * u), g = k === 'abs' ? (t) => Math.abs(t - c) : k === 'inv' ? (t) => 1 / t : (t) => t * t, hit = k === 'sq' ? (v) => v <= y : k === 'sq2' ? (v) => v >= x && v <= y : (v) => v > y; return is(q, pts.filter((t) => hit(g(t))).length / pts.length, 1e-3); },
    // Count how much lands in the lowest and highest of 200 equal bins of the range (for the unbounded rule, of its bulk).
    (q) => { const { want, cases } = q.data; return sameLetters(q, cases.map(([k, ...p]) => { const ys = grid(8000).map((u) => RULE[k](u, ...p)), lo = Math.min(ys[0], ys.at(-1), ys[4000]), hi = k === 'log' ? 6 * p[0] : Math.max(ys[0], ys.at(-1), ys[4000]), bin = Array(40).fill(0); ys.forEach((y) => { const i = Math.min(39, Math.max(0, Math.floor(((y - lo) / (hi - lo)) * 40))); if (y <= hi * (1 + 1e-9)) bin[i]++; }); const end = want === 'low' ? bin[0] : bin[39]; return bin.every((x, i) => i === (want === 'low' ? 0 : 39) || x < end * 0.9999) && end > 1.02 * Math.min(...bin); })); },
    (q) => { const { kind, n, m, k, L, y } = q.data, X = grid(4000).map((u) => u ** (1 / (n + 1))); if (kind === 'p') { const p = val(q); return [0.2, 0.5, 0.8].every((t) => Math.abs(X.filter((x) => x ** p <= t).length / 4000 - t ** (m + 1)) < 1e-3); } const cdf = (t) => Math.min(1, (t / L) ** (1 / k)) ** (n + 1), e = 1e-5 * y; return is(q, (cdf(y + e) - cdf(y - e)) / (2 * e), 1e-4); },
    (q) => { const { a, L, b, l, x0, c, w, version } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) return !close((1 / L) * a * L, 1) && /equals the density of/.test(bad); if (version === 1) { const f = (x) => c * Math.exp(-l * x), y = 0.3 * c, x = Math.log(c / y) / l; return f(x + 0.01) < y && f(x - 0.01) > y && /X \\le /.test(bad); } if (version === 2) { const y = 0.25 * c * w * w, e = 1e-4 * y, P = (t) => Math.sqrt(t / c) / w; return close((P(y + e) - P(y - e)) / 2 / e, 2 / (4 * w * Math.sqrt(c * y)), 1e-5) && /comes from/.test(bad); } return q.bad === -1 && close(area((y) => 1 / ((x0 - b) * y * y), 1 / x0, 1 / b, 4000), 1, 1e-4); },
  ],
  'multiplied-noise': [
    null,
    (q) => { const { n, k, m, kind } = q.data; let v = 0; for (let i = 0; i < n; i++) v += Math.log(k) ** 2; const sd = Math.sqrt(v); if (kind === 'mean') return is(q, area((t) => m * Math.exp(sd * t) * Math.exp((-t * t) / 2) / Math.sqrt(2 * Math.PI), -9, 9 + 2 * sd, 2000), 1e-5); const p = Number(q.ask.match(/probability ([\d.]+)%/)[1]) / 100, u = Phi(Math.log(q.answer / m) / sd); return Math.abs((kind === 'hi' ? 1 - u : u) - p) < 2e-4; },
  ],
  'distance-and-share': [
    // Rings of equal width, weighted by their length.
    (q) => { const { k, R, a, b, p } = q.data, w = (lo, hi) => area((t) => (2 * Math.PI * t) / (Math.PI * R * R), lo, hi, 20); return k === 'mean' ? is(q, area((t) => (t * 2 * t) / (R * R), 0, R, 40)) : k === 'med' ? Math.abs(w(0, q.answer) - p) < 1e-6 : k === 'ring' ? is(q, w(a, b)) : is(q, w(a - 5e-4, a + 5e-4) / 1e-3, 1e-6); },
    (q) => { const { dir, m, j, c, a, b } = q.data; if (dir === 'make') { const [x, y] = q.fields.map((f) => f.answer); let t = Math.atan2(y, x) / (2 * Math.PI); if (t < -1e-9) t += 1; return Math.abs(Math.exp(-(x * x + y * y) / 2) - Math.exp(-m)) < 1e-6 && Math.abs(t - j / 24) < 1e-6; } if (dir === 'tail') { const f = (x) => Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI), inside = area((x) => f(x) * area(f, -Math.sqrt(Math.max(0, c * c - x * x)), Math.sqrt(Math.max(0, c * c - x * x)), 20), -c, c, 1200); return Math.abs(1 - inside - q.answer) < 3e-4; } return Math.abs(-2 * Math.log(q.answer) - a * a - b * b) < 1e-6; },
    (q) => { const { kind, t, mean, z } = q.data, f = (x) => Math.exp(-x / mean) / mean; if (kind !== 'both') { /* The share of the first is spread evenly: count a fine grid of shares. */ const N = 5040, far = /one of the two (is|was) more/.test(q.ask); let hit = 0; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N; if (far ? Math.max(u, 1 - u) > t : Math.min(u, 1 - u) < t) hit++; } const e = 1e-4, given = (x) => f(x) * f(7 - x); assert.ok(Math.abs(given(1) - given(5)) < e * given(1)); return is(q, hit / N, 1e-3); } const over = (x) => Math.exp(-(Math.max((x * (1 - t)) / t, kind === 'both' ? z * mean - x : 0)) / mean); return Math.abs(area((x) => f(x) * over(x), 0, 45 * mean, 6000) - val(q)) < 1e-3; },
  ],
  'sorted-samples': [
    (q) => { const { n, L, k, t } = q.data; return sameClaims(q, (s) => ({ max: L * place(n, n), k: L * place(n, k), gap: L * (place(n, n) - place(n, 1)), pmax: below(n, n, t), pmin: below(n, 1, t), indep: false })[s], 1e-5); },
    (q) => { const { kind, n, m, a } = q.data, meanMax = (N) => { let s = 0; for (let x = n; x <= N; x++) s += x * Math.exp(lC(x - 1, n - 1) - lC(N, n)); return s; }; if (kind === 'mean') return is(q, meanMax(m), 1e-6); if (kind === 'est') { const N = m + 7, slope = (n + 1) / n; assert.ok(close(slope * meanMax(N) - 1, N, 1e-6)); return is(q, slope * m - 1); } return q.answer - m === a - 1; },
    (q) => { const { kind, m, a, c, p, q: s } = q.data; if (kind === 'max') { const miss = (n) => { let x = 1; for (let i = 0; i < n; i++) x *= c / 100; return x; }; return 1 - miss(q.answer) >= p / 100 - 1e-9 && 1 - miss(q.answer - 1) < p / 100; } return Math.abs(below(m, 1, kind === 'pval' ? a / 100 : s / 1000) - q.answer) < 1e-6; },
    (q) => { const { n, L } = q.data, x = L * (1 - area((u) => 1 - u ** n, 0, 1, 400)); return ordered(q, close(x, L / (n + 1), 1e-6)); },
    // The joint density of neighbouring sorted points, integrated over the start of the gap.
    (q) => { const { kind, n, L, t, g, G } = q.data; if (kind === 'far') return is(q, 10 * L * (place(n, g + G) - place(n, g)), 1e-6); if (kind === 'both') return Math.abs(q.answer - ((L - 2 * t) / L) ** n) < 1e-9; const x = t / L; return Math.abs(area((u) => n * C(n - 1, g - 1) * u ** (g - 1) * (1 - u - x) ** (n - g), 0, 1 - x, 400) - q.answer) < 1e-5; },
  ],
  'percentile-ranks': [
    (q) => { const { p, q: s, n } = q.data, U = grid(2000), share = (f) => U.filter(f).length / 2000; return sameClaims(q, (name) => ({ p: share((u) => u <= p), mean: add(U) / 2000, flip: [0.2, 0.7].every((t) => close(share((u) => 1 - u <= t), t)), pow: share((u) => u ** n <= p ** n), two: share((u) => u <= s) ** 2, other: close(share((u) => 1 - Math.exp(-(-2 * Math.log(1 - u))) <= 0.5), 0.5), back: true })[name], 1e-6); },
    (q) => { const { kind, w, D, u } = q.data, X = w.flatMap((k, i) => Array(k).fill(i + 1)), F = (x) => X.filter((y) => y <= x).length / D; if (kind === 'mean') return is(q, add(X.map(F)) / D); if (kind === 'draw') return F(q.answer) >= u && F(q.answer - 1) < u; return is(q, X.filter((x) => F(x) <= u + 1e-12).length / D); },
  ],
};
