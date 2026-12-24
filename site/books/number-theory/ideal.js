// Ideals of quadratic rings for chapters 7 and 8. An ideal of Z[sqrt d] is a lattice [a, b, c]: whole combinations of a and b + c sqrt d.
import { factor, gcd, mod } from './lib.js';
import { egcd, kron, leg, vp } from './nt.js';
import { dK, dS } from './alg.js';
/** The lattice spanned by pairs [x, y]. */
export const lattice = (rows) => { let a = 0, b = 0, c = 0; for (let [x, y] of rows) { if (y) { const [g, u, v] = egcd(c, y), k = c / g, l = y / g; a = gcd(a, Math.abs(l * b - k * x)); [b, c] = [u * b + v * x, g]; } else a = gcd(a, Math.abs(x)); if (a) b = mod(b, a); } return [a, b, c]; };
export const ideal = (d, ...gens) => lattice(gens.flatMap(([x, y]) => [[x, y], [d * y, x]])), mulI = (d, [a, b, c], [p, q, s]) => ideal(d, [a * p, 0], [a * q, a * s], [p * b, p * c], [b * q + d * c * s, b * s + c * q]), sumI = (d, [a, b, c], [p, q, s]) => ideal(d, [a, 0], [b, c], [p, 0], [q, s]), normI = ([a, , c]) => a * c, inI = ([a, b, c], x, y) => y % c === 0 && (x - (b * y) / c) % a === 0, sameI = (A, B) => A.join() === B.join();
export const powI = (d, A, k) => { let o = [1, 0, 1]; for (let i = 0; i < k; i++) o = mulI(d, o, A); return o; };
/** (n, b + sqrt d) in TeX; a common factor is written in front. */
export const idT = (d, [a, b, c]) => { const n = a / c, t = `${b / c ? `${b / c} + ` : ''}${dS(d)}`; return `${c > 1 ? `${c} \\cdot ` : ''}${n === 1 ? '(1)' : `(${n},\\ ${t})`}`; };
/** A square root of d mod p, the smaller one, or null. */
export const rootOf = (d, p) => { for (let x = 0; 2 * x <= p; x++) if (mod(x * x - d, p) === 0) return x; return null; };
/** How p behaves in Q(sqrt d): 1 split, -1 inert, 0 ramified. */
export const kind = (d, p) => { const D = dK(d); return D % p === 0 ? 0 : p === 2 ? (mod(D, 8) === 1 ? 1 : -1) : leg(mod(D, p), p); };
/** Number of ideals of norm n, and exponents of the two primes (p, c + sqrt d), (p, c - sqrt d) in the ideal (x + y sqrt d). */
export const idealsOf = (d, n) => factor(n).reduce((s, [p, k]) => { const t = kind(d, p); return s * (t > 0 ? k + 1 : t < 0 ? (k % 2 ? 0 : 1) : 1); }, 1);
export const expo = (d, p, c, x, y) => { const m = Math.min(x ? vp(x, p) : 99, y ? vp(y, p) : 99), q = p ** m, X = x / q, Y = y / q, e = vp(X * X - d * Y * Y, p); return mod(X - c * Y, p) === 0 && e ? [m + e, m] : [m, m + e]; };
void kron;
