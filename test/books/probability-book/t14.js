// Chapter 14. Most checks build a small finite world with the stated variances and covariances and average over its outcomes.
import { assert, range, add, close, sameLetters, sameClaims, tuples } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-7) => { assert.ok(Math.abs(val(q) - x) <= tol * Math.max(1, Math.abs(x)), `${q.ask}: ${val(q)} against ${x}`); return true; };
const two = (q, a, b, tol = 1e-3) => { assert.ok(Math.abs(q.fields[0].answer - a) < tol && Math.abs(q.fields[1].answer - b) < tol, `${q.ask}: ${a}, ${b}`); return true; };
const mean = (a) => add(a) / a.length, cov = (a, b) => { const p = mean(a), q = mean(b); return mean(a.map((x, i) => (x - p) * (b[i] - q))); }, corr = (a, b) => cov(a, b) / Math.sqrt(cov(a, a) * cov(b, b));
const mixOf = (cs, vs) => vs[0].map((_, i) => add(cs.map((c, j) => c * vs[j][i])));
/** n independent fair signs, each listed over all 2^n outcomes. */
const signs = (n) => range(0, n - 1).map((j) => range(0, 2 ** n - 1).map((i) => ((i >> j) & 1 ? 1 : -1)));
/** Two lists with these variances and this covariance. */
const pair = (X, Y, c) => { const [u, v] = signs(2); return [mixOf([Math.sqrt(X)], [u]), mixOf([c / Math.sqrt(X), Math.sqrt(Math.max(0, Y - (c * c) / X))], [u, v])]; };
const lowest = (f, a, b) => { for (let i = 0; i < 200; i++) { const p = a + (b - a) / 3, q = b - (b - a) / 3; f(p) < f(q) ? (b = q) : (a = p); } return (a + b) / 2; };
const chol = (M) => { const L = M.map((x) => x.map(() => 0)); M.forEach((row, i) => { for (let j = 0; j <= i; j++) { const s = M[i][j] - add(range(0, j - 1).map((k) => L[i][k] * L[j][k])); L[i][j] = i === j ? Math.sqrt(s) : s / L[j][j]; } }); return L; };
const even = (list) => list.map(([x, y]) => [x, y, 1 / list.length]), ring = range(0, 359).map((i) => ((i + 0.5) * Math.PI) / 180), dice = (k) => tuples(range(1, k), 2);
const CASES = {
  sq: (x0, a, m = null, b = 0) => even((m === null ? [-2, -1, 0, 1, 2].map((x) => [x * x0, (x * x0) ** 2 + a]) : [0, 1, 2, 3, 4].map((i) => [x0 + i * a, (x0 + i * a - m) ** 2 + b]))), cube: (a, b) => even([-1, 0, 1].map((x) => [x * a, (x * a) ** 3 + b])), abs: (a, c, k) => even(range(0, 100).map((i) => -a + ((a + c) * i) / 100).map((x) => [x, k * Math.abs(x)])), circle: (a) => even(ring.map((t) => [a * Math.cos(t), a * Math.sin(t)])),
  sumdiff: (k, j) => even(range(1, k).flatMap((x) => range(1, j).map((y) => [x + y, x - y]))), indep: (k) => even(dice(k)), part: (k) => even(dice(k).map(([x, y]) => [x, x + y])), heads: (n) => even(tuples([0, 1], n).map((t) => [add(t), n - add(t)])), sign: (a) => even([[a, a], [a, -a], [-a, a], [-a, -a]]), size: (a, p) => [-2, -1, 1, 2].flatMap((x) => [[a * x, a * x, p / 4], [a * x, -a * x, (1 - p) / 4]]),
};
const splits = (list) => { const key = (x) => x.toFixed(6), m = (i) => { const o = {}; list.forEach((t) => { const k = key(t[i]); o[k] = (o[k] ?? 0) + t[2]; }); return o; }, X = m(0), Y = m(1), J = {}; list.forEach((t) => { const k = `${key(t[0])},${key(t[1])}`; J[k] = (J[k] ?? 0) + t[2]; }); return Object.keys(X).every((x) => Object.keys(Y).every((y) => Math.abs((J[`${x},${y}`] ?? 0) - X[x] * Y[y]) < 1e-9)); };

export default {
  'covariance-rules': [
    (q) => { const { X, Y, c, a, b, d } = q.data, [x, y] = pair(X, Y, c), S = mixOf([1, 1], [x, y]), D = mixOf([1, -1], [x, y]); return sameClaims(q, (s) => ({ lin: cov(x.map((t) => a * t + d), y.map((t) => b * t)), sum: cov(S, S), diff: cov(D, D), with: cov(x, S), cross: cov(S, D), corr: corr(x, y) })[s], 1e-7); },
    // Write each total as a list of coefficients on independent terms.
    null,
    (q) => { const { X, Y, c, kind } = q.data, [x, y] = pair(X, Y, c), left = (t) => mixOf([1, -t], [x, y]); if (kind === 'c') return Math.abs(cov(left(val(q)), y)) < 1e-7; const v = (t) => cov(left(t), left(t)); return is(q, v(lowest(v, -40, 40))); },
    (q) => {
      const { kind, n, v, k, p, q: s } = q.data; if (kind === 'multi') { const lf = [0]; for (let i = 1; i <= n; i++) lf.push(lf[i - 1] + Math.log(i)); let e = 0, a = 0, b = 0; for (let i = 0; i <= n; i++) for (let j = 0; i + j <= n; j++) { const w = Math.exp(lf[n] - lf[i] - lf[j] - lf[n - i - j] + i * Math.log(p) + j * Math.log(s) + (n - i - j) * Math.log(1 - p - s)); e += w * i * j; a += w * i; b += w * j; } return is(q, e - a * b, 1e-6); }
      const raw = range(1, n).map((i) => i * i), sc = Math.sqrt(v / cov(raw, raw)), t = raw.map((x) => (x - mean(raw)) * sc), c = add(t.map((x, i) => add(t.map((y, j) => (i === j ? 0 : x * y))))) / (n * (n - 1)); if (kind === 'hand') return is(q, c);
      // Total of k drawn from t: average of (sum)^2 over subsets, by dynamic programming on (count, sum, sum of squares).
      const N = Array(k + 1).fill(0), A = Array(k + 1).fill(0), B = Array(k + 1).fill(0); N[0] = 1; t.forEach((x) => { for (let j = k; j >= 1; j--) { B[j] += B[j - 1] + 2 * x * A[j - 1] + x * x * N[j - 1]; A[j] += A[j - 1] + x * N[j - 1]; N[j] += N[j - 1]; } }); return is(q, B[k] / N[k] - (A[k] / N[k]) ** 2, 1e-6);
    },
  ],
  'limits-of-correlation': [
    (q) => { const { rho, a, b, c, d, k } = q.data, [x, y] = pair(1, 1, rho), f = (u, m, e) => u.map((t) => m * t + e), wide = f(y, 2, 0); return sameClaims(q, (s) => ({ ab: () => corr(f(x, a, b), f(y, c, d)), swap: () => corr(y, x), units: () => close(corr(f(x, k, 0), y), k * rho), cov: () => close(cov(f(x, k, 0), y), k * cov(x, y)), line: () => close(cov(x, wide) / cov(x, x), rho), share: () => close(corr(f(x, 1, Math.abs(b) + 1), f(y, 1, Math.abs(b) + 1)), rho), self: () => corr(x, f(x, a, b)) })[s](), 1e-7); },
    (q) => { const { kind, A, B, S2 } = q.data, sd = (rho) => { const [x, y] = pair(A * A, B * B, rho * A * B), s = mixOf([1, 1], [x, y]); return Math.sqrt(cov(s, s)); }; if (kind === 'hit') { assert.ok(close(sd(val(q)), S2, 1e-7)); return true; } const all = range(-20, 20).map((i) => sd(i / 20)); return two(q, Math.min(...all), Math.max(...all), 1e-6); },
    // The matrix of the three correlations must have no negative determinant: it is 0 at both ends, positive between, negative outside.
    (q) => { const { a, b } = q.data, [lo, hi] = q.fields.map((f) => f.answer), det = (c) => 1 + 2 * a * b * c - a * a - b * b - c * c; return Math.abs(det(lo)) < 1e-6 && Math.abs(det(hi)) < 1e-6 && det((lo + hi) / 2) > 0 && det(lo - 0.01) < 0 && det(hi + 0.01) < 0; },
    (q) => { const { kind, n, v, R, k, d } = q.data, tot = (m, w, rho) => add(range(1, m).map((i) => add(range(1, m).map((j) => (i === j ? w : w * rho))))); if (kind === 'max') return tot(q.answer, 1, -k / d) >= -1e-9 && tot(q.answer + 1, 1, -k / d) < 0; if (kind === 'mean') return is(q, tot(n, v, R) / n ** 2); return Math.abs(tot(n, v, val(q))) < 1e-6 && tot(n, v, val(q) - 0.001) < 0; },
  ],
  'zero-but-dependent': [
    (q) => sameLetters(q, q.data.cases.map(([k, ...p]) => { const L = CASES[k](...p), E = (f) => add(L.map((t) => t[2] * f(t[0], t[1]))); return Math.abs(E((x, y) => x * y) - E((x) => x) * E((x, y) => y)) < 1e-6 && !splits(L); })),
    (q) => Math.abs(cov(q.data.xs, q.data.xs.map((x) => (x - val(q)) ** 2))) < 1e-6,
    (q) => { const { version, p, q: s, a, b } = q.data, bad = q.bad < 0 ? '' : q.lines[q.bad]; if (version === 0) { const t = p * s, cells = [t, p - t, s - t, 1 - p - s + t]; return q.bad === -1 && close(cells[1], p * (1 - s)) && close(cells[2], (1 - p) * s) && close(cells[3], (1 - p) * (1 - s)); } if (version === 1) return p * s > 0 && /covariance is 0, so .* = 0\$/.test(bad); if (version === 2) return !splits(CASES.sq(a, b)) && /tells us anything/.test(bad); const c = ring.map((t) => Math.SQRT2 * Math.cos(t)), e = ring.map((t) => Math.SQRT2 * Math.sin(t)); return Math.abs(cov(c, e)) < 1e-9 && Math.abs(mean(c.map((x, i) => (x * e[i]) ** 2)) - 1) > 0.1 && /E\[X\^2\]E\[Y\^2\]/.test(bad); },
  ],
  'covariance-matrix': [
    (q) => { const { M, a, kind, j } = q.data, z = signs(3), xs = chol(M).map((row) => mixOf(row, z)), s = mixOf(a, xs); return is(q, kind === 'var' ? cov(s, s) : cov(s, xs[j - 1])); },
    (q) => sameLetters(q, q.data.Ms.map((M) => { const n = M.length, minor = (S) => (S.length === 1 ? M[S[0]][S[0]] : S.length === 2 ? M[S[0]][S[0]] * M[S[1]][S[1]] - M[S[0]][S[1]] * M[S[1]][S[0]] : M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0])); return M.every((row, i) => row.every((x, k) => x === M[k][i])) && range(1, 2 ** n - 1).every((b) => minor(range(0, n - 1).filter((i) => (b >> i) & 1)) >= 0); })),
    (q) => { const { s, t, k, kind } = q.data, [x, y] = pair(s * s, t * t, (k * s * t) / 10), v = (w) => { const m = mixOf([w, 1 - w], [x, y]); return cov(m, m); }, w = lowest(v, -5, 5); return kind === 'w' ? is(q, w, 1e-5) : is(q, v(w), 1e-6); },
    (q) => { const { a, b, c, kind } = q.data, vs = range(0, 20000).map((i) => { const t = (i * Math.PI) / 20000, u = Math.cos(t), v = Math.sin(t); return a * u * u + 2 * c * u * v + b * v * v; }), lo = Math.min(...vs), hi = Math.max(...vs); return kind === 'both' ? two(q, lo, hi) : is(q, hi / (a + b), 1e-5); },
  ],
  'hidden-causes': [
    null,
    (q) => { const { n, w, mx, my, kind } = q.data, xs = [], ys = []; range(0, n - 1).forEach((g) => [1, -1].forEach((u) => [2, -2].forEach((v) => { xs.push(mx[g] + u); ys.push(my[g] + w * u + v); }))); return is(q, kind === 'tot' ? cov(xs, ys) : w); },
  ],
  'correlation-of-data': [
    null,
    (q) => {
      const { n, s, rho, k } = q.data, i0 = range(1, n), c = (v) => { const m = mean(v); return v.map((x) => x - m); }, u = c(i0), raw = c(i0.map((x) => x * x)), g = cov(raw, u) / cov(u, u), v = raw.map((x, i) => x - g * u[i]), unit = (w) => { const d = Math.sqrt((cov(w, w) * n) / (n - 1)); return w.map((x) => x / d); }, U = unit(u), W = unit(v), x = U.map((t) => (t * s) / rho), y = U.map((t, i) => rho * t + Math.sqrt(1 - rho * rho) * W[i]);
      const sc = (a, b) => (cov(a, b) * a.length) / (a.length - 1); assert.ok(close(sc(x, y), s, 1e-7) && close(corr(x, y), rho, 1e-7)); return sameClaims(q, (t) => ({ divn: cov(x, y), rn: corr(x, y), centre: sc([...x, 0], [...y, 0]), centrer: corr([...x, 0], [...y, 0]), twice: sc([...x, ...x], [...y, ...y]), scale: sc(x.map((a) => -k * a), y), scaler: corr(x.map((a) => -k * a), y), far: corr([...x, 1e6], [...y, -1e6]) > 0 })[t], 1e-6);
    },
  ],
};
