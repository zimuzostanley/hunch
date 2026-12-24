// Helpers for the lessons of chapters 13 to 22, on top of lib.js.
import { clamp, during, mix, pic, range } from './lib.js';
export * from './lib.js';
/** TeX without doubled backslashes. */
export const t = String.raw;
export const say = (text, move) => (move ? { say: text, move } : { say: text });
/** A picture area in true proportion: centre (cx, cy), half its height r. */
export const flat = (g, [cx, cy], r, draw, o = {}) => { const h = o.h ?? 194, w = o.w ?? 372, k = (r * w) / h; pic(g, [cx - k, cx + k, cy - r, cy + r], draw, { ...o, h, w }); };
export const act = ([[a, b], [c, d]], [x, y]) => [a * x + b * y, c * x + d * y];
export const dir = (a, r = 1) => [r * Math.cos(a), r * Math.sin(a)];
/** The unit circle moved by a matrix. */
export const oval = (A, r = 1, n = 72) => range(n + 1, (i) => act(A, dir((2 * Math.PI * i) / n, r)));
/** Longest and shortest stretch of a 2 x 2 matrix, with the unit vectors that have them. */
export const stretch = ([[a, b], [c, d]]) => { const t2 = Math.atan2(2 * (a * b + c * d), a * a + c * c - b * b - d * d) / 2, u = dir(t2), v = dir(t2 + Math.PI / 2), A = [[a, b], [c, d]], U = act(A, u), V = act(A, v); return { big: Math.hypot(...U), small: Math.hypot(...V), u, v, U, V }; };
export const blend = (A, B, s) => A.map((r, i) => r.map((x, j) => mix(x, B[i][j], s)));
/** A surface z = f(x, y) over [-1, 1]^2 as a wire net, seen from the side. */
export const net = (g, f, { c = 'blue', o = 1, n = 10, w = 1.2, tilt = 0.42, lift = 1, upto = 1 } = {}) => { const P = (x, y) => [x + 0.45 * y, tilt * y + lift * f(x, y)]; for (let i = 0; i <= n; i++) { const u = -1 + (2 * i) / n, p = clamp(upto * (n + 1) - i); if (p <= 0) continue; g.line(range(25, (k) => P(u, -1 + k / 12)), { c, o: o * p, w }); g.line(range(25, (k) => P(-1 + k / 12, u)), { c, o: o * p, w }); } return P; };
/** Beat k stands alone: it comes with at(k) and goes with at(k + 1). */
export const only = (at, k, last) => at(k) * (last === undefined ? 1 - at(k + 1) : 1 - at(last + 1));
/** Item i of n appears one after the other as p goes from 0 to 1. */
export const each = (p, i, n) => clamp(p * n - i);
/** A bar chart in the units of the view: heights standing on 0. */
export const bars = (g, h, x0, w, { c = 'blue', o = 1, go = 1, gap = 0.15, fill = 0.6 } = {}) => h.forEach((y, i) => { const p = each(go, i, h.length); if (p > 0 && y) g.rect(x0 + i * w, 0, w * (1 - gap), y * p, { c, w: 0, fill, o }); });
/** The graph of a step function given by [from, to, height]. */
export const steps = (g, list, { c = 'blue', w = 3, o = 1, walls = true } = {}) => list.forEach(([a, b, y], i) => { g.line([[a, y], [b, y]], { c, w, o }); if (walls && i) g.line([[a, list[i - 1][2]], [a, y]], { c, w: 1, dash: true, o: 0.6 * o }); });
/** The nth stage of the middle-thirds set (or with middle part m): a list of [left, right]. */
export const cantor = (n, m = 1 / 3) => { let L = [[0, 1]]; for (let i = 0; i < n; i++) L = L.flatMap(([a, b]) => { const h = ((b - a) * (1 - m)) / 2; return [[a, a + h], [b - h, b]]; }); return L; };
/** The nth stage of the staircase that climbs over those intervals. */
export const stair = (n) => (x) => { let y = 0, k = 0.5; for (let i = 0; i < n; i++) { if (x < 1 / 3) x *= 3; else if (x <= 2 / 3) return y + k; else { y += k; x = 3 * x - 2; } k /= 2; } return y + 2 * k * clamp(x); };
export const lerp = (p, q, s) => p.map((x, i) => mix(x, q[i], s));
export { during };
