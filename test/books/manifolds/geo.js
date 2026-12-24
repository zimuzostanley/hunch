// Geometry by small steps, for checking Manifolds a second way: curves and surfaces read from TeX, derivatives by differences.
import { assert, ev, grab, range } from './kit.js';
export const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0), len = (a) => Math.hypot(...a), cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]), by = (s, a) => a.map((x) => s * x);
/** Splits "a, b(c, d), e" at the commas that are not inside brackets. */
export const parts = (s) => { const out = ['']; let d = 0; for (const c of s) { if ('({['.includes(c)) d++; if (')}]'.includes(c)) d--; if (c === ',' && !d) out.push(''); else out[out.length - 1] += c; } return out.map((x) => x.replace(/\\ /g, ' ').trim()); };
/** The text inside the brackets that open at the first "(" after a mark. */
export const inside = (s, mark) => { const i = s.indexOf('(', s.indexOf(mark) + mark.length); assert.ok(s.includes(mark) && i >= 0, `no "${mark}" in "${s}"`); let d = 0; for (let j = i; j < s.length; j++) { if (s[j] === '(') d++; if (s[j] === ')' && !--d) return s.slice(i + 1, j).replace(/\\right$/, ''); } throw new Error('open bracket'); };
/** One variable, whatever letter it has. */
export const fn1 = (src) => (x) => ev(src, { t: x, s: x, u: x, v: x, q: x, x });
/** The curve "name(t) = (..., ...)" in a question, whatever the name and the parameter. */
export const curveOf = (q) => { const m = q.match(/\$[^$]*?\((\w)\) = (?:\\left)?\(/); assert.ok(m, `no curve in "${q}"`); const f = parts(inside(q.slice(m.index), `(${m[1]}) =`)).map(fn1); return (x) => f.map((g) => g(x)); };
/** nth derivative of a vector function by differences, good to about 1e-6. */
export const der = (f, x, n = 1, h = n === 1 ? 1e-3 : n === 2 ? 4e-3 : 1.2e-2) => { const D = (k, y) => (k ? D5(k, y) : f(y)), D5 = (k, y) => { const a = D(k - 1, y - 2 * h), b = D(k - 1, y - h), c = D(k - 1, y + h), d = D(k - 1, y + 2 * h); return a.map((_, i) => (a[i] - 8 * b[i] + 8 * c[i] - d[i]) / (12 * h)); }; return D(n, x); };
export const d1 = (f, x, h = 1e-3) => der((y) => [f(y)], x, 1, h)[0], d2 = (f, x, h = 4e-3) => der((y) => [f(y)], x, 2, h)[0];
/** Partial derivative of a number-valued function of several variables. */
export const pd = (f, x, i, h = 1e-3) => d1((y) => f(x.map((z, j) => (j === i ? y : z))), x[i], h);
export const curveLength = (f, a, b, n = 4000) => { let s = 0, p = f(a); for (let i = 1; i <= n; i++) { const q = f(a + ((b - a) * i) / n); s += len(add(q, p, -1)); p = q; } return s; };
/** Full turns of the direction along a closed list of points. */
export const turns = (pts) => { let s = 0; const d = pts.slice(1).map((p, i) => [p[0] - pts[i][0], p[1] - pts[i][1]]).filter((v) => len(v) > 1e-9); d.forEach((v, i) => { const w = d[(i + 1) % d.length]; s += Math.atan2(v[0] * w[1] - v[1] * w[0], v[0] * w[0] + v[1] * w[1]); }); return Math.round(s / 2 / Math.PI); };
export const det = (A) => { const n = A.length, B = A.map((r) => [...r]); let d = 1; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(B[j][i]) > Math.abs(B[p][i])) p = j; if (Math.abs(B[p][i]) < 1e-12) return 0; if (p !== i) { [B[i], B[p]] = [B[p], B[i]]; d = -d; } d *= B[i][i]; for (let j = i + 1; j < n; j++) { const m = B[j][i] / B[i][i]; for (let k = i; k < n; k++) B[j][k] -= m * B[i][k]; } } return d; };
export const inv = (A) => { const n = A.length, B = A.map((r, i) => [...r, ...range(n, (j) => +(i === j))]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(B[j][i]) > Math.abs(B[p][i])) p = j; [B[i], B[p]] = [B[p], B[i]]; const d = B[i][i]; B[i] = B[i].map((x) => x / d); for (let j = 0; j < n; j++) if (j !== i) { const m = B[j][i]; if (m) B[j] = B[j].map((x, k) => x - m * B[i][k]); } } return B.map((r) => r.slice(n)); };
export const mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0))), tr = (A) => A.reduce((s, r, i) => s + r[i], 0), T = (A) => A[0].map((_, j) => A.map((r) => r[j])), eye = (n) => range(n, (i) => range(n, (j) => +(i === j)));
/** Rank with a tolerance. */
export const rank = (A, e = 1e-6) => { const B = A.map((r) => [...r]); let k = 0; for (let c = 0; c < B[0].length && k < B.length; c++) { let p = k; for (let j = k; j < B.length; j++) if (Math.abs(B[j][c]) > Math.abs(B[p][c])) p = j; if (Math.abs(B[p][c]) < e) continue; [B[k], B[p]] = [B[p], B[k]]; for (let j = k + 1; j < B.length; j++) { const m = B[j][c] / B[k][c]; for (let i = c; i < B[0].length; i++) B[j][i] -= m * B[k][i]; } k++; } return k; };
/** Jacobian of a map between R^n and R^m at x. */
export const jac = (f, x, h = 1e-3) => { const cols = x.map((_, i) => der((y) => f(x.map((z, j) => (j === i ? y : z))), x[i], 1, h)); return T(cols); };
/** "A, C" as letters. */
export const which = (q, ok) => q.show.table.rows.map((row, i) => (ok(row[1], q.data?.[i], i) ? row[0] : '')).join('') || 'none';
/** Numbers in a piece of text, true minus included. */
export const numbers = (s) => [...s.replace(/−/g, '-').matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const tex = (s, n = 0) => [...s.matchAll(/\$([^$]*)\$/g)].map((m) => m[1])[n];
export { grab };
/** The double integral over a box, by Gauss's rule on each small square. */
export const box = (f, [a, b], [c, d], n = 24) => { const g = [-Math.sqrt(0.6), 0, Math.sqrt(0.6)], w = [5 / 9, 8 / 9, 5 / 9], H = (b - a) / n, K = (d - c) / n; let s = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let p = 0; p < 3; p++) for (let q = 0; q < 3; q++) s += w[p] * w[q] * f(a + H * (i + 0.5 + g[p] / 2), c + K * (j + 0.5 + g[q] / 2)); return (s * H * K) / 4; };
