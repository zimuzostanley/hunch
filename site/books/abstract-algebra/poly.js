// Polynomials over Z/p as lists of coefficients, constant term first and no zeros at the end. Integer polynomials share the shape.
import { inv, mod, range } from './lib.js';
export const trim = (a) => { let n = a.length; while (n && !a[n - 1]) n--; return a.slice(0, n); }, red = (a, p) => trim(a.map((x) => mod(x, p))), deg = (a) => a.length - 1;
export const add = (a, b, p) => { const c = range(Math.max(a.length, b.length), (i) => (a[i] ?? 0) + (b[i] ?? 0)); return p ? red(c, p) : trim(c); }, scale = (a, k, p) => (p ? red(a.map((x) => x * k), p) : trim(a.map((x) => x * k))), minus = (a, b, p) => add(a, scale(b, -1, p), p);
export const mul = (a, b, p) => { if (!a.length || !b.length) return []; const c = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] = p ? (c[i + j] + x * y) % p : c[i + j] + x * y; })); return p ? red(c, p) : trim(c); };
export const monic = (a, p) => scale(a, inv(a.at(-1), p), p);
/** [quotient, remainder] over the field Z/p. */
export const divide = (a, b, p) => { let r = red(a, p); const q = [], k = inv(b.at(-1), p); while (r.length >= b.length) { const s = r.length - b.length, c = (r.at(-1) * k) % p; q[s] = c; r = red(r.map((x, i) => (i >= s ? x - c * b[i - s] : x)), p); } return [trim(Array.from(q, (x) => x ?? 0)), r]; };
export const rem = (a, b, p) => divide(a, b, p)[1], gcdP = (a, b, p) => { while (b.length) [a, b] = [b, rem(a, b, p)]; return a.length ? monic(a, p) : a; };
export const at = (a, x, p) => a.reduceRight((s, c) => (p ? mod(s * x + c, p) : s * x + c), 0), powMod = (a, k, f, p) => { let x = [1], b = rem(a, f, p); for (; k > 0; k = Math.floor(k / 2)) { if (k % 2) x = rem(mul(x, b, p), f, p); b = rem(mul(b, b, p), f, p); } return x; };
export const diff = (a, p) => { const c = a.slice(1).map((x, i) => x * (i + 1)); return p ? red(c, p) : trim(c); };
/** All monic polynomials of degree d. */
export const monics = (d, p) => range(p ** d, (k) => [...range(d, (i) => Math.floor(k / p ** i) % p), 1]);
const memo = new Map();
/** The monic irreducible polynomials of degree d over Z/p. */
export const irreducibles = (d, p) => { const k = `${d},${p}`; if (!memo.has(k)) memo.set(k, monics(d, p).filter((f) => { for (let e = 1; 2 * e <= d; e++) for (const g of irreducibles(e, p)) if (!rem(f, g, p).length) return false; return true; })); return memo.get(k); };
/** [[g, k], ...]: monic irreducible factors with their powers, by degree. The leading coefficient is left out. */
export const factorP = (f, p) => { let r = monic(red(f, p), p); const out = []; for (let d = 1; deg(r) > 0; d++) { if (2 * d > deg(r)) { out.push([r, 1]); break; } for (const g of irreducibles(d, p)) { let k = 0; for (;;) { const [q, s] = divide(r, g, p); if (s.length) break; r = q; k++; } if (k) out.push([g, k]); if (2 * d > deg(r)) break; } } const seen = []; for (const [g, k] of out) { const o = seen.find(([h]) => h.join() === g.join()); if (o) o[1] += k; else seen.push([g, k]); } return seen; };
export const degrees = (f, p) => factorP(f, p).flatMap(([g, k]) => range(k, () => deg(g))).sort((a, b) => b - a);
/** All integer roots of an integer polynomial, by trying the divisors of its constant term. */
export const integerRoots = (f) => { if (!f[0]) return [0, ...integerRoots(f.slice(1))]; const n = Math.abs(f[0]); return range(2 * n + 1, (i) => i - n).filter((x) => x && n % x === 0 && at(f, x) === 0); };
