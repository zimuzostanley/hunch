// Number fields for chapters 6 to 8 and 11: polynomials with whole coefficients (constant term first), matrices, factors mod p, Dedekind's test.
import { factor, mod, pm, range } from './lib.js';
import { inverse } from './nt.js';
export const trim = (a) => { a = [...a]; while (a.length > 1 && !a.at(-1)) a.pop(); return a; }, mulP = (a, b) => { const o = range(a.length + b.length - 1, () => 0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return trim(o); }, addP = (a, b, k = 1) => trim(range(Math.max(a.length, b.length), (i) => (a[i] ?? 0) + k * (b[i] ?? 0) + 0)), at = (f, x) => f.reduceRight((s, c) => s * x + c, 0), der = (f) => trim(f.slice(1).map((c, i) => c * (i + 1)).concat(f.length < 2 ? [0] : []));
export const inP = (a, p) => trim(a.map((x) => mod(x, p)));
/** Quotient and remainder mod a prime, and the monic gcd mod a prime. */
export const divP = (a, b, p) => { a = inP(a, p); b = inP(b, p); const l = b.length, u = inverse(b.at(-1), p), q = [0]; while (a.length >= l && (a.length > 1 || a[0])) { const k = a.length - l, t = (a.at(-1) * u) % p; q[k] = t; a = inP(a.map((x, i) => x - (i >= k ? t * b[i - k] : 0)), p); } return [trim(Array.from(q, (x) => x ?? 0)), a]; };
export const gcdP = (a, b, p) => { a = inP(a, p); b = inP(b, p); while (b.length > 1 || b[0]) [a, b] = [b, divP(a, b, p)[1]]; const u = inverse(a.at(-1), p); return inP(a.map((x) => x * u), p); };
/** Irreducible factors of a monic polynomial mod p with their powers, smallest degree first (degree up to 6, small p). */
export const facP = (f, p) => { let r = inP(f, p); const out = []; for (let d = 1; r.length > 1; d++) { if (2 * d > r.length - 1) { out.push([r, 1]); break; } for (let n = 0; n < p ** d && r.length > 1; n++) { const g = [...range(d, (i) => Math.floor(n / p ** i) % p), 1]; let e = 0; while (r.length >= g.length) { const [q, s] = divP(r, g, p); if (s.length > 1 || s[0]) break; r = q; e++; } if (e) out.push([g, e]); } } return out; };
/** Multiplication by g(x) on Z[x]/f, rows are the images of 1, x, x^2, ... */
export const mulMat = (f, g) => { const n = f.length - 1, red = (a) => { a = [...a]; for (let i = a.length - 1; i >= n; i--) { const t = a[i]; if (t) for (let j = 0; j <= n; j++) a[i - n + j] -= t * f[j]; } return range(n, (i) => (a[i] ?? 0) + 0); }; return range(n, (i) => red([...range(i, () => 0), ...g])); };
const mm = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, x, k) => s + x * B[k][j], 0)));
/** Characteristic polynomial of a whole matrix, constant term first. */
export const charPoly = (A) => { const n = A.length, c = [1]; let M = range(n, (i) => range(n, (j) => (i === j ? 1 : 0))); for (let k = 1; k <= n; k++) { const B = mm(A, M), t = -B.reduce((s, r, i) => s + r[i], 0) / k; c.push(t + 0); M = B.map((r, i) => r.map((x, j) => x + (i === j ? t : 0))); } return c.reverse(); };
export const det = (A) => { const c = charPoly(A)[0]; return (A.length % 2 ? -c : c) + 0; };
/** Norm and trace of g(alpha), where alpha is a root of f; the discriminant of a monic f. */
export const normIn = (f, g) => det(mulMat(f, g)), traceIn = (f, g) => mulMat(f, g).reduce((s, r, i) => s + r[i], 0), disc = (f) => { const n = f.length - 1; return ((n * (n - 1)) / 2) % 2 ? -normIn(f, der(f)) : normIn(f, der(f)); };
/** Dedekind's test: { L: factors, g, h, F, com: the common factors }. p divides the index exactly if com is not empty. */
export const dedekind = (f, p) => { const L = facP(f, p), g = L.reduce((a, [q]) => inP(mulP(a, q), p), [1]), h = L.reduce((a, [q, e]) => range(e - 1).reduce((x) => inP(mulP(x, q), p), a), [1]), F = inP(addP(mulP(g, h), f, -1).map((x) => x / p), p); return { L, g, h, F, com: L.filter(([q, e]) => e > 1 && divP(F, q, p)[1].every((x) => !x)).map(([q]) => q) }; };
export const hasRoot = (f) => { const c = Math.abs(f[0]); if (!c) return true; for (let d = 1; d <= c; d++) if (c % d === 0 && (at(f, d) === 0 || at(f, -d) === 0)) return true; return false; };
/** Square part: the largest s with s^2 | n. */
export const sqPart = (n) => factor(Math.abs(n)).reduce((s, [p, k]) => s * p ** Math.floor(k / 2), 1);
/** (a + b sqrt d)/c in TeX, not reduced. */
export const surd = (a, b, d, c = 1) => { const top = `${a || ''}${b ? (a ? pm(b, `\\sqrt{${d}}`) : `${b === 1 ? '' : b === -1 ? '-' : b}\\sqrt{${d}}`) : a ? '' : '0'}`; return c === 1 ? top : `\\frac{${top}}{${c}}`; };
export const powT = (L, x = 'x') => L.map(([q, e]) => { const s = q.length === 2 && !q[0] ? x : `(${polT(q, x)})`; return e > 1 ? `${s}^{${e}}` : s; }).join('');
export const polT = (c, x = 'x') => { let s = ''; for (let i = c.length - 1; i >= 0; i--) { const k = c[i]; if (!k) continue; const v = i > 1 ? `${x}^${i > 9 ? `{${i}}` : i}` : i ? x : ''; s += s ? pm(k, v) : `${k < 0 ? '-' : ''}${v && Math.abs(k) === 1 ? '' : Math.abs(k)}${v}`; } return s || '0'; };
export const dK = (d) => (mod(d, 4) === 1 ? d : 4 * d), dS = (d) => (d === -1 ? 'i' : `\\sqrt{${d}}`);
