// Elliptic curves for chapter 12: y^2 = x^3 + ax^2 + bx + c is written [a, b, c], a point [x, y] or null for the point at infinity.
import { factor, gcd, mod, pol, range } from './lib.js';
import { leg, pow } from './nt.js';
const big = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
/** Fractions are [n, d] of BigInt in lowest terms with d > 0. */
export const fq = (n, d = 1) => { n = BigInt(n); d = BigInt(d); const g = big(n, d) || 1n; return d < 0n ? [-n / g, -d / g] : [n / g, d / g]; };
const add = (x, y) => fq(x[0] * y[1] + y[0] * x[1], x[1] * y[1]), neg = (x) => [-x[0], x[1]], mul = (x, y) => fq(x[0] * y[0], x[1] * y[1]), div = (x, y) => fq(x[0] * y[1], x[1] * y[0]), same = (x, y) => x[0] === y[0] && x[1] === y[1];
export const frT = ([n, d]) => (d === 1n ? `${n}` : `${n < 0n ? '-' : ''}\\frac{${n < 0n ? -n : n}}{${d}}`), ptT = (P) => (P ? `(${frT(P[0])}, ${frT(P[1])})` : 'O'), at = (x, y) => [fq(x), fq(y)];
/** Slope of the chord or tangent, or null when it is vertical. */
export const slopeQ = ([a, b], P, Q) => { const [x1, y1] = P, [x2, y2] = Q; if (!same(x1, x2)) return div(add(y2, neg(y1)), add(x2, neg(x1))); if (!same(y1, y2) || y1[0] === 0n) return null; return div(add(add(mul(fq(3), mul(x1, x1)), mul(fq(2 * a), x1)), fq(b)), mul(fq(2), y1)); };
export const addQ = (c, P, Q) => { if (!P) return Q; if (!Q) return P; const m = slopeQ(c, P, Q); if (!m) return null; const x = add(add(mul(m, m), fq(-c[0])), add(neg(P[0]), neg(Q[0]))); return [x, add(mul(m, add(P[0], neg(x))), neg(P[1]))]; };
export const mulQ = (c, k, P) => { let R = null; for (let i = 0; i < k; i++) R = addQ(c, R, P); return R; };
/** Order of a rational point, or 0 when it is infinite (Mazur: at most 12). */
export const orderQ = (c, P) => { let R = P; for (let k = 1; k <= 12; k++) { if (!R) return k; R = addQ(c, R, P); if (R && (R[0][1] > 1n || R[1][1] > 1n)) return 0; } return 0; };
export const addP = (p, [a, b], P, Q) => { if (!P) return Q; if (!Q) return P; const [x1, y1] = P, [x2, y2] = Q; if (x1 === x2 && mod(y1 + y2, p) === 0) return null; const m = x1 === x2 ? mod(mod(3 * x1 * x1 + 2 * a * x1 + b, p) * pow(2 * y1, p - 2, p), p) : mod(mod(y2 - y1, p) * pow(x2 - x1, p - 2, p), p), x = mod(m * m - a - x1 - x2, p); return [x, mod(m * (x1 - x) - y1, p)]; };
export const orderP = (p, c, P) => { let R = P, k = 1; while (R) { R = addP(p, c, R, P); k++; } return k; };
export const val = ([a, b, c], x) => ((x + a) * x + b) * x + c, disc = ([a, b, c]) => a * a * b * b - 4 * b ** 3 - 4 * a ** 3 * c - 27 * c * c + 18 * a * b * c, W = (c) => `y^2 = ${pol([c[2], c[1], c[0], 1])}`;
/** Points mod an odd prime, the one at infinity included. */
export const count = (p, c) => p + 1 + range(p).reduce((s, x) => s + leg(mod(val(c.map((t) => mod(t, p)), x), p), p), 0), pointsP = (p, c) => range(p).flatMap((x) => range(p).filter((y) => mod(y * y - val(c, x), p) === 0).map((y) => [x, y]));
/** All integral points whose y is 0 or has y^2 dividing the discriminant, and which come back to O: the torsion points except O. */
export const torsion = (c) => {
  const D = Math.abs(disc(c)); let ys = [1]; for (const [p, k] of factor(D)) ys = ys.flatMap((y) => range(Math.floor(k / 2) + 1, (i) => y * p ** i)); const out = [];
  for (const y of [0, ...ys]) { const g = [c[0], c[1], c[2] - y * y]; for (const x of roots(g)) for (const s of y ? [y, -y] : [0]) if (orderQ(c, at(x, s))) out.push([x, s]); } return out;
};
/** Whole-number roots of a monic cubic. */
export const roots = (g) => { const R = 1 + Math.max(...g.map(Math.abs)), f = (x) => val(g, x), s = g[0] * g[0] - 3 * g[1], cut = s > 0 ? [-R, (-g[0] - Math.sqrt(s)) / 3, (-g[0] + Math.sqrt(s)) / 3, R] : [-R, R], o = new Set(); for (let i = 1; i < cut.length; i++) { let [l, h] = [cut[i - 1], cut[i]]; const up = f(l) <= f(h); for (let k = 0; k < 70; k++) { const m = (l + h) / 2; if (f(m) < 0 === up) l = m; else h = m; } for (const x of [Math.round(l) - 1, Math.round(l), Math.round(l) + 1]) if (f(x) === 0) o.add(x + 0); } return [...o].sort((x, y) => x - y); };
/** A curve with a rational point of order n, from Tate's form y^2 + (1 - v)xy - uy = x^3 - ux^2 with P = (0, 0). */
export const tate = (u, v) => { const a1 = 1 - v, b2 = a1 * a1 - 4 * u, b4 = -a1 * u, b6 = u * u; let c = [b2, 8 * b4, 16 * b6], y = -4 * u; for (const k of [2, 3, 5]) while (c[0] % (k * k) === 0 && c[1] % k ** 4 === 0 && c[2] % k ** 6 === 0 && y % k ** 3 === 0) { c = [c[0] / (k * k), c[1] / k ** 4, c[2] / k ** 6]; y /= k ** 3; } return [c.map((t) => t + 0), [0, y]]; };
/** The same curve with x moved by s. */
export const shift = ([a, b, c], s) => [a - 3 * s, 3 * s * s - 2 * a * s + b, -(s ** 3) + a * s * s - b * s + c];
export const sqfree = (n) => factor(Math.abs(n)).reduce((s, [p, k]) => (k % 2 ? s * p : s), Math.sign(n));
/** Values d (squarefree, with sign) taken by x modulo squares on y^2 = x(x^2 + ax + b); null when a small search and the local tests leave one undecided. */
export const image = (a, b) => {
  const rad = factor(Math.abs(b)).map((f) => f[0]); let ds = [1, -1]; for (const p of rad) ds = ds.flatMap((d) => [d, d * p]); const out = [sqfree(b), 1];
  for (const d of ds) { if (out.includes(d) || b % d) continue; const t = quartic(d, a, b / d); if (t === null) return null; if (t) out.push(d); } return [...new Set(out)];
};
/** Does N^2 = d M^4 + a M^2 e^2 + g e^4 have coprime whole M, e with a square value? [M, e] if small, false if a remainder or the sign forbids it, null if undecided. */
export const quartic = (d, a, g) => {
  for (let e = 1; e < 8; e++) for (let M = 1; M < 8; M++) { if (gcd(M, e) > 1) continue; const v = d * M ** 4 + a * M * M * e * e + g * e ** 4; if (v >= 0 && Number.isInteger(Math.sqrt(v))) return [M, e]; }
  return blocked(d, a, g) ? false : null;
};
/** Why there is no solution: 'sign' or a modulus. */
export const blocked = (d, a, g) => { if (d < 0 && g < 0 && (a <= 0 || a * a < 4 * d * g)) return 'sign'; for (const m of [3, 4, 5, 7, 8, 9, 11, 13, 16, 17, 19, 23, 25, 29, 31]) { const p = factor(m)[0][0], S = new Set(range(m).map((x) => (x * x) % m)); if (!range(m).some((M) => range(m).some((e) => (M % p || e % p) && S.has(mod(d * M ** 4 + a * M * M * e * e + g * e ** 4, m))))) return m; } return null; };
export const negatives = (a, b) => b < 0 || (a > 0 && a * a > 4 * b);

/** Curves y^2 + a1 xy + a3 y = x^3 + a2 x^2 + a4 x + a6 with a cusp form that is a product of four eta functions. */
export const EIGHT = [{ N: 11, w: [0, -1, 1, -10, -20], d: [1, 1, 11, 11] }, { N: 14, w: [1, 0, 1, 4, -6], d: [1, 2, 7, 14] }, { N: 15, w: [1, 1, 1, -10, -10], d: [1, 3, 5, 15] }, { N: 20, w: [0, 1, 0, 4, 4], d: [2, 2, 10, 10] }, { N: 24, w: [0, -1, 0, -4, 4], d: [2, 4, 6, 12] }, { N: 27, w: [0, 0, 1, 0, -7], d: [3, 3, 9, 9] }, { N: 32, w: [0, 0, 0, 4, 0], d: [4, 4, 8, 8] }, { N: 36, w: [0, 0, 0, 0, 1], d: [6, 6, 6, 6] }];
const mono = (l) => { let s = ''; for (const [k, t] of l) if (k) s += s ? ` ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 && t ? '' : Math.abs(k)}${t}` : `${k < 0 ? '-' : ''}${Math.abs(k) === 1 && t ? '' : Math.abs(k)}${t}`; return s; };
export const wT = ([a1, a2, a3, a4, a6]) => `${mono([[1, 'y^2'], [a1, 'xy'], [a3, 'y']])} = ${mono([[1, 'x^3'], [a2, 'x^2'], [a4, 'x'], [a6, '']])}`;
export const etaT = (d) => `q\\prod_{n \\ge 1}${[...new Set(d)].map((k) => { const m = d.filter((x) => x === k).length; return `(1 - q^{${k === 1 ? '' : k}n})${m > 1 ? `^${m}` : ''}`; }).join('')}`.replace(/\{n\}/g, 'n');
const memo = {};
/** Coefficients b_0, ..., b_400 of q times the product. */
export const etaC = (d) => (memo[d] ??= (() => { const L = 401, a = Array(L).fill(0); a[1] = 1; for (const k of d) for (let n = k; n < L; n += k) for (let i = L - 1; i >= n; i--) a[i] -= a[i - n]; return a; })());
