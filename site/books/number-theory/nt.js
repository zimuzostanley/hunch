// Arithmetic that the number theory chapters share. Numbers stay small enough for ordinary arithmetic unless BigInt is named.
import { factor, gcd, isPrime, mod, range } from './lib.js';
export const P = range(2000).filter(isPrime), odd = P.slice(1);
export const mm = (a, b, m) => (m < 94906265 ? (mod(a, m) * mod(b, m)) % m : Number((BigInt(mod(a, m)) * BigInt(mod(b, m))) % BigInt(m)));
export const pow = (a, k, m) => { let x = 1 % m, b = mod(a, m); while (k > 0) { if (k % 2) x = mm(x, b, m); b = mm(b, b, m); k = Math.floor(k / 2); } return x; };
export const vp = (n, p) => { let k = 0; n = Math.abs(n); while (n && n % p === 0) { n /= p; k++; } return k; }, vfact = (n, p) => { let s = 0; for (let q = p; q <= n; q *= p) s += Math.floor(n / q); return s; };
/** [g, x, y] with ax + by = g. */
export const egcd = (a, b) => { let [r, s, x, y, u, v] = [a, b, 1, 0, 0, 1]; while (s) { const q = Math.floor(r / s); [r, s, x, y, u, v] = [s, r - q * s, u, v, x - q * u, y - q * v]; } return r < 0 ? [-r, -x, -y] : [r, x, y]; };
export const inverse = (a, m) => { const [g, x] = egcd(mod(a, m), m); return g === 1 ? mod(x, m) : null; };
export const facs = (n) => factor(n).map(([p, k]) => (k > 1 ? `${p}^{${k}}` : `${p}`)).join(' \\cdot ') || '1', eqf = (n) => (isPrime(n) ? `$${n}$ is prime` : `$${n} = ${facs(n)}$`), many = (n, s, t = `${s}s`) => `$${n}$ ${n === 1 ? s : t}`, some = (a, k) => `${a.slice(0, k).map((x) => `$${x}$`).join(', ')}${a.length > k ? ', and so on' : ''}`, order =(a, m) => { if (gcd(a, m) > 1) return null; let k = 1, x = mod(a, m); while (x !== 1 % m) { x = mm(x, a, m); k++; } return k; };
export const leg = (a, p) => { const t = pow(a, (p - 1) / 2, p); return t === p - 1 ? -1 : t; };
export const jac = (a, n) => { a = mod(a, n); let s = 1; while (a) { while (a % 2 === 0) { a /= 2; if (n % 8 === 3 || n % 8 === 5) s = -s; } [a, n] = [n, a]; if (a % 4 === 3 && n % 4 === 3) s = -s; a %= n; } return n === 1 ? s : 0; };
export const lamb = (n) => factor(n).reduce((l, [p, k]) => { const x = p === 2 ? (k < 3 ? 2 ** (k - 1) : 2 ** (k - 2)) : p ** (k - 1) * (p - 1); return (l * x) / gcd(l, x); }, 1);
export const proot = (p) => { const q = factor(p - 1).map(([x]) => x); for (let g = 1; g < p; g++) if (q.every((x) => pow(g, (p - 1) / x, p) !== 1 || p === 2)) return g; return 1; };
export const sqf = (n) => factor(Math.abs(n)).every(([, k]) => k === 1), isSq = (n) => n >= 0 && Number.isInteger(Math.sqrt(n));
export const sols = (f, m) => range(m).filter((x) => mod(f(x), m) === 0);
/** Continued fraction of sqrt(d): [a0, period]. */
export const cfSqrt = (d) => { const a0 = Math.floor(Math.sqrt(d)); if (a0 * a0 === d) return [a0, []]; let m = 0, q = 1, a = a0; const per = []; do { m = a * q - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q); per.push(a); } while (a !== 2 * a0); return [a0, per]; };
export const cfRat = (a, b) => { const o = []; while (b) { const q = Math.floor(a / b); o.push(q); [a, b] = [b, a - q * b]; } return o; };
/** Convergents [p, q] of a list of partial quotients. */
export const conv = (a) => { let [p0, q0, p, q] = [1, 0, a[0], 1]; const o = [[p, q]]; for (const x of a.slice(1)) { [p0, q0, p, q] = [p, q, x * p + p0, x * q + q0]; o.push([p, q]); } return o; };
/** Smallest x, y > 0 with x^2 - d y^2 = n (n = 1 or -1), or null. */
export const pell = (d, n = 1) => { const [a0, per] = cfSqrt(d); if (!per.length) return null; const L = per.length; if (n === -1 && L % 2 === 0) return null; const k = n === -1 ? L : L % 2 ? 2 * L : L; return conv([a0, ...range(k - 1, (i) => per[i % L])]).at(-1); };
/** Reduced positive definite forms of discriminant D < 0; primitive ones only unless all. */
export const reducedForms = (D, all) => { const o = []; for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) { if ((b * b - D) % (4 * a)) continue; const c = (b * b - D) / (4 * a); if (c < a || (a === c && b < 0) || (!all && gcd(gcd(a, b), c) > 1)) continue; o.push([a, b, c]); } return o; };
/** Reduces a form, returning [form, matrix [p, q, r, s]] with (x, y) -> (px + qy, rx + sy). */
export const reduceForm = ([a, b, c]) => { let M = [1, 0, 0, 1]; for (;;) { const k = Math.floor((a - b) / (2 * a)); if (k) { c = a * k * k + b * k + c; b += 2 * a * k; M = [M[0], M[0] * k + M[1], M[2], M[2] * k + M[3]]; } if (a > c || (a === c && b < 0)) { [a, b, c] = [c, -b, a]; M = [M[1], -M[0], M[3], -M[2]]; } else return [[a, b, c].map((x) => x + 0), M.map((x) => x + 0)]; } };
export const formT = ([a, b, c], x = 'x', y = 'y') => { const t = (k, s) => (!k ? '' : `${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${s}`); return (t(a, `${x}^2`) + t(b, `${x}${y}`) + t(c, `${y}^2`)).replace(/^ \+ /, '').replace(/^ - /, '-') || '0'; };
/** Number of divisors. */
export const divs2 = (n) => factor(n).reduce((s, [, k]) => s * (k + 1), 1);
/** Value of a form, and the form in new axes x = pX + qY, y = rX + sY. */
export const fval = ([a, b, c], x, y) => a * x * x + b * x * y + c * y * y, moveForm = (f, [p, q, r, s]) => [fval(f, p, r), 2 * f[0] * p * q + f[1] * (p * s + q * r) + 2 * f[2] * r * s, fval(f, q, s)], discF = ([a, b, c]) => b * b - 4 * a * c;
/** The reduced form of the product of two primitive forms of one discriminant D < 0. */
export const composeForms = (f, g) => { const D = discF(f), a = f[0]; for (let x = 1; ; x++) for (let y = 0; y <= x; y++) { if (gcd(x, y) !== 1) continue; const n = fval(g, x, y); if (gcd(n, a) !== 1) continue; let q = 0, s = 1; if (y) { const [, u, v] = egcd(x, y); s = u; q = -v; } const B = moveForm(g, [x, q, y, s])[1]; for (let t = f[1]; t < f[1] + 2 * a * n; t += 2 * a) if (mod(t - B, 2 * n) === 0) return reduceForm([a * n, t, (t * t - D) / (4 * a * n)])[0]; } };
export const mainForm = (D) => (mod(D, 4) ? [1, 1, (1 - D) / 4] : [1, 0, -D / 4]), formOrder = (f) => { const e = mainForm(discF(f)).join(); let k = 1, x = f; while (x.join() !== e) { x = composeForms(x, f); k++; } return k; };
/** Kronecker symbol (D/t) for a discriminant D. */
export const kron = (D, t) => factor(t).reduce((s, [p, k]) => s * (p === 2 ? (D % 2 === 0 ? 0 : mod(D, 8) === 1 ? 1 : -1) : D % p === 0 ? 0 : leg(D, p)) ** k, 1);
/** Indefinite forms: the right neighbour of a reduced form, and the cycle of the main form. */
export const nextForm = ([, b, c], D) => { const m = 2 * Math.abs(c); let t = Math.floor(Math.sqrt(D)); while (mod(t + b, m)) t--; return [c, t, (t * t - D) / (4 * c)]; };
export const mainCycle = (D) => { let b = Math.floor(Math.sqrt(D)); if (mod(b - D, 2)) b--; const f = [1, b, (b * b - D) / 4], o = [f]; for (let g = nextForm(f, D); g.join() !== f.join(); g = nextForm(g, D)) o.push(g); return o; };
/** a + b sqrt(d) or a + b i in TeX. */
export const qt = (a, b, d) => { const s = d === -1 ? 'i' : `\\sqrt{${d}}`; if (!b) return `${a}`; const t = `${Math.abs(b) === 1 ? '' : Math.abs(b)}${s}`; return a ? `${a} ${b < 0 ? '-' : '+'} ${t}` : `${b < 0 ? '-' : ''}${t}`; };
