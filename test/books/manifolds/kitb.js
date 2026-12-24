// More tools for checking chapters 13 to 22: matrices and points read from TeX, differential equations, exact fractions.
import { seeded } from '../../../site/books/kit.js';
import { assert, ev, range } from './kit.js';
export const unique = seeded;
/** Every matrix written in a text, as rows of numbers. A matrix with a letter in it is left out. */
export const matrices = (s) => [...s.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/g)].map((m) => m[1].split('\\\\').map((r) => r.split('&').map((x) => { try { return ev(x.trim()); } catch { return NaN; } }))).filter((A) => A.flat().every(Number.isFinite));
/** Every point (a, b, ...) of numbers. */
export const points = (s) => [...s.replace(/\\ /g, ' ').matchAll(/\((-?[\d.]+(?:, ?-?[\d.]+)+)\)/g)].map((m) => m[1].split(',').map(Number));
export const rowsOf = (q) => q.show.table.rows;
/** The letters of the rows that pass, as the reader types them. */
export const lettersOf = (q, ok) => rowsOf(q).map((row, i) => (ok(row[1], q.data?.[i], i) ? row[0] : '')).join('') || 'none';
/** Runge-Kutta for a system. */
export const solveAll = (f, y, a, b, n = 2000) => { const h = (b - a) / n, add = (u, v, s) => u.map((x, i) => x + s * v[i]); let t = a; for (let i = 0; i < n; i++, t += h) { const k1 = f(t, y), k2 = f(t + h / 2, add(y, k1, h / 2)), k3 = f(t + h / 2, add(y, k2, h / 2)), k4 = f(t + h, add(y, k3, h)); y = y.map((x, j) => x + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j])); } return y; };
export const euler = (f, y, T, n) => { const h = T / n; for (let i = 0; i < n; i++) y += h * f(i * h, y); return y; };
/** The matrix that carries a start to the solution of x' = Ax at time t. */
export const flow = (A, t) => { const n = A.length, cols = range(n, (j) => solveAll((_, y) => A.map((r) => r.reduce((s, a, k) => s + a * y[k], 0)), range(n, (i) => +(i === j)), 0, t, 500)); return range(n, (i) => range(n, (j) => cols[j][i])); };
export const close = (a, b, e = 1e-6, what = '') => assert.ok(Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), `${what} ${a} is not ${b}`);
/** Midpoint rule on [a, b]; good for step functions and mild end points. */
export const mid = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + 0.5) * h); return s * h; };
/** Integral over (0, oo) or (0, 1) with rough ends, by the double exponential change of variable. */
export const whole = (f, a = 0, b = Infinity, n = 400) => { let s = 0; const h = 9 / n; for (let i = -n; i <= n; i++) { const t = i * h; let x, w; if (b === Infinity) { x = Math.exp(1.5 * Math.sinh(t)); w = x * 1.5 * Math.cosh(t); x += a; } else { const u = Math.tanh(1.5 * Math.sinh(t)), c = Math.cosh(1.5 * Math.sinh(t)); x = a + ((b - a) * (1 + u)) / 2; w = ((b - a) / 2) * (1.5 * Math.cosh(t)) / (c * c); if (x <= a || x >= b) continue; } const y = f(x) * w; if (Number.isFinite(y)) s += y; } return s * h; };
/** A field answer pair n/d, or the number itself, as a value. */
export const valueOf = (q) => (q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer);
/** Passes when the value agrees with the answer, whichever way it was asked for. */
export const agrees = (q, x, e = 1e-6) => { close(valueOf(q), x, e, 'answer'); if (q.kind === 'nums') { const [n, d] = q.fields.map((f) => f.answer); assert.ok(d > 0 && Number.isInteger(n) && Number.isInteger(d)); let [a, b] = [Math.abs(n), d]; while (b) [a, b] = [b, a % b]; assert.equal(a || d, n ? 1 : d); } return true; };
