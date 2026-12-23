// Shared helpers for the books. r is always the random source: never call Math.random.
export { fmt, int, pick, until } from '../easy.js';
import { fmt, int, pick } from '../easy.js';
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => Math.abs(a * b) / gcd(a, b);
export const choose = (n, k) => { if (k < 0 || k > n) return 0; let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };
export const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
export const mod = (a, m) => ((a % m) + m) % m;
export const nonzero = (r, lo, hi) => { let x; do x = int(r, lo, hi); while (!x); return x; };
export const sample = (r, list, k) => shuffle(r, list).slice(0, k);
export function shuffle(r, list) { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Round to d places, without -0. */
export const round = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d || 0;

// ---------- TeX. Anything between dollar signs is typeset: `Find $\\int x\\,dx$`.
/** A reduced fraction: frac(6, -4) is -\frac{3}{2}; whole numbers stay whole. */
export const frac = (a, b = 1) => { const g = gcd(a, b) || 1, n = Math.abs(a) / g, d = Math.abs(b) / g, s = a * b < 0 ? '-' : ''; return d === 1 ? `${s}${n}` : `${s}\\frac{${n}}{${d}}`; };
/** A polynomial from its coefficients, highest power first: poly([3, 0, -1]) is 3x^2 - 1. */
export const poly = (c, x = 'x') => c.map((a, i) => { const p = c.length - 1 - i; if (!a) return ''; const n = Math.abs(a), t = p ? `${n === 1 ? '' : n}${x}${p > 1 ? `^{${p}}` : ''}` : `${n}`; return `${a < 0 ? '-' : '+'}${t}`; }).join('').replace(/^\+/, '') || '0';
export const texMatrix = (rows) => `\\begin{pmatrix}${rows.map((r) => r.join(' & ')).join(' \\\\ ')}\\end{pmatrix}`;
export const texVec = (v) => texMatrix(v.map((x) => [x]));

// ---------- Choices. The right one, and wrong ones that come from real mistakes.
/** Returns {options, right}, or null when there aren't `need` different wrong ones (then return null from make). */
export function choices(r, right, wrongs, need = 3) {
  const w = [...new Set(wrongs.map(String))].filter((x) => x !== String(right)); if (w.length < need) return null;
  const options = shuffle(r, [String(right), ...sample(r, w, Math.min(3, w.length))]); return { options, right: options.indexOf(String(right)) };
}
/** How random() is seeded in tests, and how to replay a problem. */
export const seeded = (seed) => { let x = (seed * 48271 + 11) % 2147483647 || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
