// Chapter 9. Most answers are rebuilt on an explicit small distribution or data set with the stated mean and variance, so that
// no formula for variances is used. jensen-gap[2] (order): the inequality is tried on several distributions; line order by reading.
import { assert, range, add, close, sameLetters, sameClaims, ordered, firstWrong } from './tools.js';

const val = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
const is = (q, x, tol = 1e-8) => { assert.ok(close(val(q), x, tol), `${q.ask}: ${val(q)} against ${x}`); return true; };
/** A distribution as [value, probability] pairs. */
const E = (d, f = (x) => x) => add(d.map(([x, p]) => f(x) * p)), V = (d) => { const m = E(d); return E(d, (x) => (x - m) ** 2); };
const central = (d, k) => { const m = E(d); return E(d, (x) => (x - m) ** k); };
const plus = (c, d) => { const by = new Map(); c.forEach(([x, p]) => d.forEach(([y, u]) => { const s = Math.round((x + y) * 1e8) / 1e8; by.set(s, (by.get(s) ?? 0) + p * u); })); return [...by]; };
const two = (m, s) => [[m - s, 0.5], [m + s, 0.5]], shift = (d, a, b) => d.map(([x, p]) => [a * x + b, p]);
/** Two points with mean 0, variance 1 and the given skewness; a mixture with 0 then sets the kurtosis. */
const shaped = (sk, ku) => { for (let i = 1; i < 2; i++) { const w = ku - sk * sk, u = (sk + Math.sqrt(sk * sk + 4 * w)) / 2, l = (sk - Math.sqrt(sk * sk + 4 * w)) / 2; const pu = 1 / (u * (u - l)), pl = 1 / (-l * (u - l)); return [[u, pu], [l, pl], [0, 1 - pu - pl]]; } };
const G = { sq: (x) => x * x, inv: (x) => 1 / x, root: Math.sqrt, log: Math.log, exp: (x) => Math.exp(x), cube: (x) => x ** 3, xlogx: (x) => x * Math.log(x) };

export default {
  'spread-rules': [
    (q) => { const { m, s, a, b, c, k } = q.data, X = two(m, s), Y = [[m - 2 * s, 1 / 8], [m, 3 / 4], [m + 2 * s, 1 / 8]]; for (const D of [X, Y]) { let S = [[0, 1]]; for (let i = 0; i < k * k; i++) S = plus(S, D); sameClaims(q, (n) => ({ varlin: V(shift(D, a, b)), sdlin: Math.sqrt(V(shift(D, a, b))), second: E(D, (x) => x * x), same: V(shift(D, 2, 0)), copy: V(plus(D, shift(D, -1, 0))), off: E(D, (x) => (x - m - c) ** 2), avg: Math.sqrt(V(shift(S, 1 / (k * k), 0))) })[n], 1e-7); } return true; },
    // Possible exactly when some two-point distribution inside the allowed range has these moments.
    (q) => sameLetters(q, q.data.cases.map(([m, e2, a, b]) => { if (m === 'two') return range(-1000, 1000).some((c) => Math.abs(Math.sqrt(Math.max(0, e2 * e2 + a * a + (2 * e2 * a * c) / 1000)) - b) < 0.011); if (m === 'size') return range(1, 1000).some((w) => Math.abs(e2 * Math.sqrt(w / 1000) - a) < 0.02); if (m === 'tail') return a * b <= e2 + 1e-9; const v = e2 - m * m; if (v < 0) return false; if (a === null) return true; for (let i = 0; i <= 4000; i++) { const x = a + ((m - a) * i) / 4000; if (x === m) continue; const y = m + v / (m - x); if (y <= b + 1e-9) return true; } return v === 0; })),
  ],
  'standard-units': [
    null,
    null,
  ],
  'spread-of-sums': [
    // X and Y are built from two independent signs so that they have the stated variances and covariance.
    (q) => { const { a, b, vx, vy, c, v, back } = q.data, sx = Math.sqrt(vx), k = c / sx, rest = Math.sqrt(vy - k * k), pts = [-1, 1].flatMap((u) => [-1, 1].map((w) => [a * sx * u + b * (k * u + rest * w), 0.25])); assert.ok(close(V(pts), v, 1e-8)); return q.answer === (back ? c : v); },
    (q) => { const { n, s2, cov } = q.data, M = range(1, n).map((i) => range(1, n).map((j) => (i === j ? s2 : cov))), total = add(M.map(add)), off = add(M.map((row, i) => row.filter((_, j) => j !== i).length)); return firstWrong(q, (x) => ({ pairs: off, total, avg: total / n / n })[x]); },
    (q) => { const { V1, V2, want } = q.data, f = (w) => w * w * V1 + (1 - w) ** 2 * V2; let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } return is(q, want === 'w' ? lo : f(lo), 1e-6); },
  ],
  'root-n': [
    (q) => { const d = q.data; if (d.kind === 'more') return close((d.a * d.k * Math.sqrt(d.n0)) / Math.sqrt(q.answer), d.a) || assert.fail(q.ask); let n = 1; while (d.s / Math.sqrt(n) > d.t + 1e-12) n++; return n; },
    null,
  ],
  'chebyshev-sharp': [
    // The bound is the one a three-point distribution on the nearer edge attains, and no variable placed there can beat it.
    (q) => { const { m, s, lo, hi } = q.data, d = Math.min(m - lo, hi - m), p = (s / d) ** 2, D = [[m - d, p / 2], [m, 1 - p], [m + d, p / 2]]; assert.ok(close(V(D), s * s, 1e-8)); return is(q, E(D, (x) => (Math.abs(x - m) < d - 1e-9 ? 1 : 0))); },
    (q) => { const { m, s, k, ask } = q.data; if (ask === 'mass') { const p = val(q), D = [[m - k * s, p / 2], [m, 1 - p], [m + k * s, p / 2]]; return close(V(D), s * s) || assert.fail(q.ask); } const top = val(q), p = 1 / k ** 2, D = [[2 * m - top, p / 2], [m, 1 - p], [top, p / 2]]; return close(V(D), s * s) || assert.fail(q.ask); },
    // Sound: true for every distribution tried. Halved bound: broken by the one-sided two-point law. The marked line is then checked by its content.
    (q) => { const { m, s, k } = q.data, text = q.lines[q.bad] ?? '', b = q.claim.match(/\\le (?:\\frac\{(\d+)\}\{(\d+)\}|(\d+))\$/), B = b[3] ? Number(b[3]) : b[1] / b[2], p = 1 / (1 + k * k), worst = [[m + k * s, p], [m - s / k, 1 - p]]; assert.ok(close(E(worst), m, 1e-9) && close(V(worst), s * s, 1e-9)); const holds = p <= B + 1e-12, says = q.lines.join(' '); if (q.bad < 0) return holds && close(B, 1 / k ** 2); if (q.bad === 3) return !holds && /Half of that/.test(text); if (q.bad === 2) return !holds && close(B, 1 / (k * s) ** 2) && s > 1; return q.bad === 0 && /\$D = X - /.test(text) && close(B, 1 / k) && says.includes('average size'); },
  ],
  'skew-and-tails': [
    (q) => { const { p, lo, hi } = q.data; return is(q, central([[hi, p], [lo, 1 - p]], 3)); },
    (q) => { const { sk, ku, a, b, n } = q.data, D = shaped(sk, ku); assert.ok(close(V(D), 1) && D.every((x) => x[1] > -1e-9) && Math.abs(E(D)) < 1e-9); const S = (d) => central(d, 3) / V(d) ** 1.5, K = (d) => central(d, 4) / V(d) ** 2; let T = [[0, 1]]; for (let i = 0; i < Math.min(n, 9); i++) T = plus(T, D); const m = Math.min(n, 9); return sameClaims(q, (x) => ({ skneg: S(shift(D, a, b)), kuneg: K(shift(D, a, b)), sksum: (S(T) * Math.sqrt(m)) / Math.sqrt(n), kusum: ((K(T) - 3) * m) / n, peak: false, floor: true })[x], 1e-6); },
    (q) => { const d = q.data, K = (D) => central(D, 4) / V(D) ** 2; if (d.kind === 'three') { const p = d.back ? 1 - val(q) : d.p, D = [[d.c - d.d, p / 2], [d.c, 1 - p], [d.c + d.d, p / 2]]; return close(K(D), d.back ? d.k : val(q), 1e-7) || assert.fail(q.ask); } const nodes = (s) => [[-Math.sqrt(3) * s, 1 / 6], [0, 2 / 3], [Math.sqrt(3) * s, 1 / 6]]; return is(q, K([...nodes(d.k * d.s).map(([x, w]) => [x, w * d.p]), ...nodes(d.s).map(([x, w]) => [x, w * (1 - d.p)])]), 1e-7); },
  ],
  'jensen-gap': [
    (q) => { const { a, b, items } = q.data, D = [[a, 0.5], [b, 0.5]]; return sameLetters(q, items.map(([id, sign, c, d]) => { const f = (t) => (id === 'line' ? c : c * G[id](t)) + d * t, x = f(E(D)), y = E(D, f); return close(x, y) ? false : sign === '<' ? x < y : x > y; })); },
    (q) => { const { x, y, p, D } = q.data; return is(q, p * (D / x) + (1 - p) * (D / y) - D / (p * x + (1 - p) * y)); },
    (q) => { const { m, s2, c, kind, g } = q.data, f = { 'x^4': (x) => c * x ** 4, 'x^3': (x) => c * x ** 3, '1/x': (x) => (c * m * m) / x, 'x^2': (x) => c * x * x }[kind]; const tries = range(1, 9).map((i) => { const l = m * (1 - i / 10), p = (m - l) ** 2 / (s2 + (m - l) ** 2); return [[l, 1 - p], [m + s2 / (m - l), p]]; }); return ordered(q, close(f(m), g) && tries.every((D) => close(E(D), m, 1e-8) && close(V(D), s2, 1e-7) && E(D, f) > g)); },
  ],
};
