// Tools for checking the zeta book. Nothing here is shared with the generators.
import assert from 'node:assert/strict';
export { assert };
export const R = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), add = (a) => a.reduce((x, y) => x + y, 0), G = 0.5772156649015329;
/** Removes thin spaces and braces, so that patterns stay short. */
export const bare = (s) => s.replace(/\\,|[{}\s]/g, '');
export const cap = (s, re) => { const m = bare(s).match(re); assert.ok(m, `${re} is not in: ${bare(s)}`); return m.slice(1).map((x) => (x === undefined ? undefined : /^-?[\d.]+$/.test(x) ? Number(x) : x)); };
export const ints = (s) => (bare(s).match(/\d+/g) ?? []).map(Number), has = (s, t) => bare(s).includes(bare(t));
export const prime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
/** The prime if n is a prime power, else 0, by dividing out the least factor. */
export const root = (n) => { if (n < 2) return 0; let d = 2; while (n % d) if (++d * d > n) return n; while (n % d === 0) n /= d; return n === 1 ? d : 0; };
export const lam = (n) => (root(n) ? Math.log(root(n)) : 0);
/** Running totals, extended only as far as they are asked for. */
const running = (f) => { const s = [0]; return (x) => { x = Math.floor(x); while (s.length <= x) s.push(s.at(-1) + f(s.length)); return s[Math.max(0, x)]; }; };
export const count = running((n) => (prime(n) ? 1 : 0)), chebPsi = running(lam), chebTheta = running((n) => (prime(n) ? Math.log(n) : 0));
export const mu = (n) => { let m = 1; for (let d = 2; d <= n; d++) if (n % d === 0) { n /= d; if (n % d === 0) return 0; m = -m; } return m; };
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Simpson's rule. */
export const integral = (f, a, b, n = 2000) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return (s * h) / 3; };
/** log Gamma of a + ib by Lanczos' formula, [re, im]; the reflection is used to the left of 1/2 for real numbers only. */
const LZ = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
export const lgam = (a, b = 0) => { if (a < 0.5) { const p = lgam(a + 1, b); return [p[0] - Math.log(Math.hypot(a, b)), p[1] - Math.atan2(b, a)]; } a -= 1; let x = LZ[0], y = 0; for (let k = 1; k < 9; k++) { const d = (a + k) ** 2 + b * b; x += (LZ[k] * (a + k)) / d; y -= (LZ[k] * b) / d; } const u = a + 7.5, l = Math.log(Math.hypot(u, b)), h = Math.atan2(b, u); return [0.9189385332046728 + (a + 0.5) * l - b * h - u + Math.log(Math.hypot(x, y)), (a + 0.5) * h + b * l - b + Math.atan2(y, x)]; };
/** Gamma of a real number, with its sign. */
export const gam = (x) => (x > 0 ? Math.exp(lgam(x)[0]) : gam(x + 1) / x);
/** pi^(-s/2) Gamma(s/2) zeta(s) for s = a + ib. */
export const Lam = (a, b) => { const g = lgam(a / 2, b / 2), z = zetaC(a, b), m = Math.exp(g[0] - (a / 2) * Math.log(Math.PI)), h = g[1] - (b / 2) * Math.log(Math.PI); return [m * (z[0] * Math.cos(h) - z[1] * Math.sin(h)), m * (z[0] * Math.sin(h) + z[1] * Math.cos(h))]; };
/** Exact Bernoulli numbers as [numerator, denominator] BigInts. */
const big = (a, b) => (b ? big(b, a % b) : a < 0n ? -a : a), B = [[1n, 1n]];
export const bern = (n) => { while (B.length <= n) { const m = B.length; let p = 0n, q = 1n, c = 1n; for (let k = 0; k < m; k++) { p = p * B[k][1] + c * B[k][0] * q; q *= B[k][1]; const g = big(p, q); p /= g; q /= g; c = (c * BigInt(m + 1 - k)) / BigInt(k + 1); } p = -p; q *= BigInt(m + 1); const g = big(p, q); B.push([p / g, q / g]); } return B[n]; };
/** Both fields of a fraction question, once the fraction agrees with v and is in lowest terms. */
export const agree = (q, v, e = 1e-6) => { const [x, y] = q.fields.map((f) => f.answer); if (gcd(x, y) !== 1 || y < 0 || Math.abs(x / y - v) > e * Math.max(Math.abs(v), 1e-3)) throw new Error(`${x}/${y} against ${v}: ${q.ask}`); return [x, y]; };
/** The middle binomial as a BigInt. */
export const mid = (n, k = n) => { let c = 1n; const N = n + k; for (let i = 1; i <= k; i++) c = (c * BigInt(N - k + i)) / BigInt(i); return c; };
export const expo = (n, p) => { n = BigInt(n); p = BigInt(p); let k = 0; while (n % p === 0n) { n /= p; k++; } return k; };
/** zeta(s) for real s: averaged alternating series (Euler's method), not the way the book computes it. */
export const zetaReal = (s) => { const n = 40, d = []; let c = 0, t = 1; for (let k = 0; k <= n; k++) { c += t; d.push(c); t *= (4 * (n + k) * (n - k)) / ((2 * k + 1) * (2 * k + 2)); } let z = 0; for (let k = 0; k < n; k++) z += (k % 2 ? -1 : 1) * (1 - d[k] / d[n]) * (k + 1) ** -s; return z / (1 - 2 ** (1 - s)); };
/** The same for complex s = a + ib with moderate b; returns [re, im]. */
export const zetaC = (a, b, n = 60) => { const d = []; let c = 0, t = 1; for (let k = 0; k <= n; k++) { c += t; d.push(c); t *= (4 * (n + k) * (n - k)) / ((2 * k + 1) * (2 * k + 2)); } let x = 0, y = 0; for (let k = 0; k < n; k++) { const L = Math.log(k + 1), m = (k % 2 ? -1 : 1) * (1 - d[k] / d[n]) * Math.exp(-a * L); x += m * Math.cos(b * L); y -= m * Math.sin(b * L); } const q = 2 ** (1 - a), u = 1 - q * Math.cos(b * Math.LN2), v = q * Math.sin(b * Math.LN2), e = u * u + v * v; return [(x * u + y * v) / e, (y * u - x * v) / e]; };
