import { seeded } from '../../books/kit.js';
import { clamp, during, mix } from '../stage.js';

export const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '').replace(/^-0$/, '0'), n2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(/^-0\.00$/, '0.00');
export const O = [0, 0], RAD = Math.PI / 180, V = [-5, 5, -3.75, 3.75];
export const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], by = (k, p) => [k * p[0], k * p[1]], dot = (p, q) => p[0] * q[0] + p[1] * q[1], len = (p) => Math.hypot(p[0], p[1]), area = (p, q) => p[0] * q[1] - p[1] * q[0];
export const ap = (m, p) => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]], mm = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
export const rot = (t) => [Math.cos(t * RAD), -Math.sin(t * RAD), Math.sin(t * RAD), Math.cos(t * RAD)], ray = (t, r = 1) => [r * Math.cos(t * RAD), r * Math.sin(t * RAD)];
/** The amounts of u and w that make p. */
export const amounts = (p, u, w) => { const d = area(u, w); return Math.abs(d) < 1e-9 ? [0, 0] : [area(p, w) / d, area(u, p) / d]; };
export const pair = (p) => `(${n1(p[0])}, ${n1(p[1])})`, col = (p) => `\\begin{pmatrix}${n1(p[0])}\\\\ ${n1(p[1])}\\end{pmatrix}`, mat = (m, f = n1) => `\\begin{pmatrix}${f(m[0])} & ${f(m[1])}\\\\ ${f(m[2])} & ${f(m[3])}\\end{pmatrix}`;
/** A whole line through p in direction d. */
export const through = (g, p, d, o) => { const k = 14 / (len(d) || 1); g.line([sub(p, by(k, d)), add(p, by(k, d))], o); };
/** The line ax + by = c. */
export const row = (g, a, b, c, o) => { const s = a * a + b * b; if (s > 1e-9) through(g, [(a * c) / s, (b * c) / s], [-b, a], o); };
/** Stage pixels, y downwards, for captions. */
export const hud = (g) => g.view([0, 400, 300, 0], true);
/** A caption in stage pixels on a dark plate w by t, so that grid lines don't run through it. */
export const note = (g, s, x, y, w, { t = 24, align = 'left', ...o } = {}) => { hud(g); if ((o.o ?? 1) <= 0) return; g.rect({ left: x - 5, center: x - w / 2, right: x - w + 5 }[align], y - t / 2, w, t, { c: 'back', w: 0, fill: 0.86, o: o.o ?? 1 }); g.tex(s, [x, y], { align, ...o }); };
export const grab = (k, [a, b, c, d] = [-4.6, 4.6, -3.3, 3.3]) => ({ at: (v) => v[k], set: (v, p) => { v[k] = [clamp(p[0], a, b), clamp(p[1], c, d)].map((x) => Math.round(x * 10) / 10); } });
/** A handle on something that can be dragged, once the reader is in charge. */
export const grip = (g, p, end, c = 'yellow') => g.dot(p, { c, r: 4 + 8 * end, o: 0.45 * end });
/** A point of space seen from the side: x to the right, y going back, z up, turned by t degrees. */
export const see = ([x, y, z], t = 25, tilt = 0.38) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD), u = c * x - s * y, w = s * x + c * y; return [u, z * Math.sqrt(1 - tilt * tilt) + w * tilt]; };
export const slider = (id, label, min, max, step, value, format) => ({ id, label, min, max, step, value, ...(format ? { format } : {}) });
export { seeded, clamp, during, mix };
