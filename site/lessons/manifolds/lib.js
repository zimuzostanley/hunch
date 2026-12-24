// Shared by the Manifolds lessons, on top of base.js: a camera for space, spheres, surfaces and arrows on them.
// Space is x, y across and z up. Everything in 3D is drawn in stage pixels (400 x 300, y down) after hud(g).
import { INK } from '../stage.js';
import { PI, clamp, during, ease, hud, m1, m2, math, mix, n0, n1, n2, n3, pic, range, row, rowC, rowR, slider, word } from './base.js';
export { INK, PI, clamp, during, ease, hud, m1, m2, math, mix, n0, n1, n2, n3, pic, range, row, rowC, rowR, slider, word };
export const t = String.raw, TAU = 2 * PI, RAD = PI / 180, whole = (x) => String(Math.round(x)).replace('-', '−'), deg = (x) => `${Math.round(x)}°`;
export const say = (text, move) => (move ? { say: text, move } : { say: text });
export const lerp = (p, q, s) => p.map((x, i) => x + (q[i] - x) * s), add = (p, q) => p.map((x, i) => x + q[i]), sub = (p, q) => p.map((x, i) => x - q[i]), by = (s, p) => p.map((x) => s * x), dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), len = (p) => Math.hypot(...p), unit = (p) => by(1 / (len(p) || 1), p), cross = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d];
export const dir = (a, r = 1) => [r * Math.cos(a), r * Math.sin(a)];
/** Beat k stands alone: it comes with at(k) and goes with at(k + 1), or with at(last + 1). */
export const only = (at, k, last = k) => at(k) * (1 - at(last + 1));
/** Item i of n appears one after the other as p goes from 0 to 1. */
export const each = (p, i, n) => clamp(p * n - i);
/** A flat picture in true proportion: centre (cx, cy), half its height r. */
export const flat = (g, [cx, cy], r, draw, o = {}) => { const h = o.h ?? 194, w = o.w ?? 372, k = (r * w) / h; pic(g, [cx - k, cx + k, cy - r, cy + r], draw, { ...o, h, w }); };

// ---------- Space
const hex = (c) => (INK[c] ?? c).slice(1).match(/../g).map((h) => parseInt(h, 16)), tint = new Map();
/** A colour darkened (l from 0 to 1) towards the background. */
export const shade = (c, l) => { const k = Math.round(clamp(l) * 24), key = `${c}${k}`; let s = tint.get(key); if (!s) { const a = hex(c), b = [14, 17, 22]; s = `#${a.map((x, i) => Math.round(b[i] + ((x - b[i]) * k) / 24).toString(16).padStart(2, '0')).join('')}`; tint.set(key, s); } return s; };
/** A camera turned by yaw and raised by pitch (degrees). It gives [x, y on the stage, nearness]. */
export const cam = (yaw = 30, pitch = 22, { at = [200, 110], k = 80 } = {}) => { const ca = Math.cos(yaw * RAD), sa = Math.sin(yaw * RAD), cb = Math.cos(pitch * RAD), sb = Math.sin(pitch * RAD), C = ([x, y, z = 0]) => { const X = x * ca - y * sa, Y = x * sa + y * ca; return [at[0] + k * X, at[1] - k * (z * cb + Y * sb), z * sb - Y * cb]; }; C.k = k; C.at = at; C.eye = [-sa * cb, -ca * cb, sb]; return C; };
/** A curve in space. With ball: true the part behind a sphere about the origin is drawn faint. */
export const line3 = (g, C, pts, { ball, back = 0.22, upto = 1, ...o } = {}) => { hud(g); if ((o.o ?? 1) <= 0 || upto <= 0) return; let q = pts; if (upto < 1) { const n = (pts.length - 1) * upto, k = Math.floor(n); q = pts.slice(0, k + 1); if (k < pts.length - 1) q.push(lerp(pts[k], pts[k + 1], n - k)); } const s = q.map(C); if (!ball) { g.line(s, o); return; } let run = [s[0]], was = s[0][2] >= 0; const flush = () => { if (run.length > 1) g.line(run, { ...o, o: (o.o ?? 1) * (was ? 1 : back) }); }; for (let i = 1; i < s.length; i++) { const now = s[i][2] >= 0; run.push(s[i]); if (now !== was) { flush(); run = [s[i]]; was = now; } } flush(); };
export const arrow3 = (g, C, a, v, { upto = 1, ...o } = {}) => { hud(g); if (upto > 0) g.arrow(C(a), C(add(a, by(upto, v))), o); };
export const dot3 = (g, C, p, o = {}) => { hud(g); g.dot(C(p), o); };
export const tex3 = (g, C, s, p, o = {}) => { hud(g); g.tex(s, C(p), { size: 15, ...o }); };
/** Longitude a and colatitude b (radians) on a sphere. */
export const ball = (a, b, r = 1) => [r * Math.sin(b) * Math.cos(a), r * Math.sin(b) * Math.sin(a), r * Math.cos(b)];
/** The globe: rim, meridians and parallels. */
export const globe = (g, C, { r = 1, c = 'soft', o = 1, m = 6, p = 5, w = 1, fill = 0.07 } = {}) => { hud(g); if (o <= 0) return; g.dot(C.at, { c: 'blue', r: r * C.k, o: o * fill }); g.dot(C.at, { c, r: r * C.k, ring: true, w: 1.5, o: o * 0.9 }); for (let i = 0; i < m; i++) line3(g, C, range(37, (k) => ball((PI * i) / m, (k * PI) / 18, r)), { ball: true, c, w, o: o * 0.5, back: 0.3 }); for (let i = 1; i <= p; i++) line3(g, C, range(37, (k) => ball((k * PI) / 18, (PI * i) / (p + 1), r)), { ball: true, c, w, o: o * 0.5, back: 0.3 }); };
/** Points of the shortest great-circle arc from p to q on the unit sphere. */
export const arc = (p, q, n = 24) => { const a = Math.acos(clamp(dot(p, q), -1, 1)), s = Math.sin(a) || 1; return range(n + 1, (i) => add(by(Math.sin(a * (1 - i / n)) / s, p), by(Math.sin((a * i) / n) / s, q))); };
/** v turned about the unit axis k by an angle. */
export const spin = (v, k, a) => add(add(by(Math.cos(a), v), by(Math.sin(a), cross(k, v))), by(dot(k, v) * (1 - Math.cos(a)), k));
/** A wire net over a surface f(u, v). */
export const wire = (g, C, f, [a, b], [c, d], { n = 12, m = 12, k = 24, ...o } = {}) => { hud(g); if ((o.o ?? 1) <= 0) return; const op = { c: 'blue', w: 1, ...o }; for (let i = 0; i <= n; i++) { const u = a + ((b - a) * i) / n; g.line(range(k + 1, (j) => C(f(u, c + ((d - c) * j) / k))), op); } for (let j = 0; j <= m; j++) { const v = c + ((d - c) * j) / m; g.line(range(k + 1, (i) => C(f(a + ((b - a) * i) / k, v))), op); } };
/** A shaded surface: tiles sorted from far to near. col may be a function of (u, v). */
export const skin = (g, C, f, [a, b], [c, d], { n = 18, m = 10, c: col = 'blue', o = 1, line = 0.35, fill = 0.9, light = [-0.4, -0.6, 0.7] } = {}) => { hud(g); if (o <= 0) return; const P = range(n + 1, (i) => range(m + 1, (j) => f(a + ((b - a) * i) / n, c + ((d - c) * j) / m))), S = P.map((x) => x.map(C)), L = unit(light), T = []; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = [S[i][j], S[i + 1][j], S[i + 1][j + 1], S[i][j + 1]], N = unit(cross(sub(P[i + 1][j + 1], P[i][j]), sub(P[i][j + 1], P[i + 1][j]))); T.push([q[0][2] + q[1][2] + q[2][2] + q[3][2], q, 0.3 + 0.6 * Math.abs(dot(N, L)), typeof col === 'function' ? col(a + ((b - a) * (i + 0.5)) / n, c + ((d - c) * (j + 0.5)) / m) : col]); } T.sort((x, y) => x[0] - y[0]); for (const [, q, l, hue] of T) g.poly(q, { c: shade(hue, l), w: line ? 0.6 : 0, fill, o }); };
/** Doughnut and other standard surfaces. */
export const torus = (R = 1, r = 0.42) => (u, v) => [(R + r * Math.cos(v)) * Math.cos(u), (R + r * Math.cos(v)) * Math.sin(u), r * Math.sin(v)];
/** Runge-Kutta: the points of a path with x' = f(x), n steps of h. */
export const path = (f, x, h, n) => { const out = [x], ax = (u, v, s) => u.map((y, i) => y + s * v[i]); for (let i = 0; i < n; i++) { const a = f(x), b = f(ax(x, a, h / 2)), c = f(ax(x, b, h / 2)), d = f(ax(x, c, h)); x = x.map((y, j) => y + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); out.push(x); } return out; };
/** A field of arrows on a flat picture. */
export const field = (g, f, xs, ys, { s = 0.3, max = 1e9, ...o } = {}) => { for (const x of xs) for (const y of ys) { const v = f([x, y]), l = len(v), k = l > max ? (max * s) / l : s; if (l * k > 1e-3) g.arrow([x, y], [x + k * v[0], y + k * v[1]], { c: 'blue', w: 1.6, ...o }); } };
/** A number written with a true minus. */
export const neat = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
