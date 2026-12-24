// Shared by the topology lessons. Everything is drawn in stage pixels, 400 x 300 with y downwards:
// a picture in the top 210 or so, and up to three written lines under it (row). Surfaces are real 3D points, projected and sorted by depth.
import { INK, clamp, during, ease, mix } from '../stage.js';
export { INK, clamp, during, ease, mix };
export const PI = Math.PI, TAU = 2 * Math.PI, RAD = PI / 180, range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), mod = (a, m) => ((a % m) + m) % m, whole = (x) => String(Math.round(x)).replace('-', '−');
export const HUES = ['blue', 'yellow', 'green', 'pink', 'red', '#b39ddb', '#f0a35e', '#4db6ac'];
export const slider = (id, label, min, max, step, value, format = whole) => ({ id, label, min, max, step, value, format }), pct = (x) => `${Math.round(x * 100)}%`, dec = (d) => (x) => x.toFixed(d).replace('-', '−');
export const hud = (g) => g.view([0, 400, 300, 0], true);
/** Written line i (0 to 2) under the picture; o is usually at(beat). rowC is centred. */
export const row = (g, i, s, o = 1, c = 'ink', size = 15) => { hud(g); if (o > 0) g.tex(s, [16, 230 + 25 * i], { align: 'left', c, o, size }); };
export const rowC = (g, i, s, o = 1, c = 'yellow', size = 16) => { hud(g); if (o > 0) g.tex(s, [200, 230 + 25 * i], { c, o, size }); };
export const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { size: 13, ...o }); }, math = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { size: 15, ...o }); };
export const lerp = (p, q, t) => p.map((x, i) => x + (q[i] - x) * t);
/** Point at an angle (degrees, anticlockwise on the screen) from a centre. */
export const pt = ([x, y], R, deg) => [x + R * Math.cos(deg * RAD), y - R * Math.sin(deg * RAD)];
export const ring = (n, R, c, start = 90) => range(n, (i) => pt(c, R, start + (360 * i) / n));
/** Fade in with beat i and out with beat j. */
export const show = (at, i, j) => at(i) * (j === undefined ? 1 : 1 - at(j));
/** Item i of n starts a little after the one before it. */
export const turn = (t, i, n, len = 0.4) => during(t, (i / Math.max(1, n)) * (1 - len), (i / Math.max(1, n)) * (1 - len) + len);
/** A point a fraction t of the way along a list of points. */
export const along = (pts, t) => { const n = (pts.length - 1) * clamp(t), k = Math.min(pts.length - 2, Math.floor(n)); return lerp(pts[k], pts[k + 1], n - k); };
/** A smooth closed curve r(angle) as points: blob([cx, cy], R, [[amplitude, frequency, phase], ...]). */
export const blob = ([x, y], R, waves = [], n = 72, sy = 1) => range(n + 1, (i) => { const a = (TAU * i) / n, r = R * (1 + waves.reduce((s, [k, f, p = 0]) => s + k * Math.cos(f * a + p), 0)); return [x + r * Math.cos(a), y - sy * r * Math.sin(a)]; });
/** A disc with a TeX name in it. */
export const node = (g, s, p, { r = 13, c = 'soft', o = 1, size = 13, fill = 0.25, tc = 'ink', w = 2 } = {}) => { hud(g); if (o <= 0) return; g.dot(p, { c: 'back', r, o }); g.dot(p, { c, r, o: o * fill }); g.dot(p, { c, r, ring: true, o, w }); if (s !== '' && s !== undefined) g.tex(String(s), p, { size, c: tc, o }); };
/** An arrow that stops short of both ends; bend curves it to its left. */
export const link = (g, a, b, { gap = 15, bend = 0, c = 'soft', o = 1, w = 2, upto = 1, head = true, dash } = {}) => { hud(g); if (o <= 0 || upto <= 0) return; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d], q = (t) => { const p = lerp(a, b, t), k = 4 * bend * t * (1 - t); return [p[0] + n[0] * k, p[1] + n[1] * k]; }, t0 = gap / d, t1 = 1 - gap / d, e = t0 + (t1 - t0) * clamp(upto), pts = range(17, (i) => q(t0 + ((e - t0) * i) / 16)); if (e - t0 < 0.02) return; g.line(pts, { c, o, w, dash }); let k = 13; while (k > 0 && Math.hypot(pts[16][0] - pts[k][0], pts[16][1] - pts[k][1]) < 14) k--; if (head) g.arrow(pts[k], pts[16], { c, o, w: Math.max(2, w) }); };
/** A line with an arrowhead part of the way along it. */
export const marked = (g, pts, { at: where = 0.55, c = 'yellow', o = 1, w = 3, heads = 1, upto = 1 } = {}) => { hud(g); if (o <= 0) return; g.line(pts, { c, o, w, upto }); for (let k = 0; k < heads; k++) { const t = where + k * 0.07; if (upto < t) continue; const p = along(pts, t - 0.02), q = along(pts, t + 0.02), d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; g.poly([[q[0] + 5 * u[0], q[1] + 5 * u[1]], [q[0] - 5 * u[0] - 6 * u[1], q[1] - 5 * u[1] + 6 * u[0]], [q[0] - 5 * u[0] + 6 * u[1], q[1] - 5 * u[1] - 6 * u[0]]], { c, fill: 1, w: 0, o }); } };
/** An interval on a line at height y; ends are 'closed' or 'open'. */
export const seg = (g, a, b, y, { c = 'blue', w = 6, o = 1, l = true, r = true, caps = true } = {}) => { if (o <= 0) return; g.line([[a, y], [b, y]], { c, w, o }); if (caps) for (const [x, shut] of [[a, l], [b, r]]) { if (!shut) g.dot([x, y], { c: 'back', r: 5, o }); g.dot([x, y], { c, r: 5, ring: !shut, o }); } };
/** Verdict in words, right or wrong shown by colour and by the word itself. */
export const verdict = (g, ok, s, x, y, o = {}) => word(g, s, x, y, { c: ok ? 'green' : 'red', size: 15, ...o });

// ---------- Space: x to the right, y up, z towards the reader.
const hex = (c) => (INK[c] ?? c).slice(1).match(/../g).map((h) => parseInt(h, 16)), tint = new Map();
/** A colour darkened (l from 0 to 1) towards the background; remembered, since a mesh asks for it hundreds of times. */
export const shade = (c, l) => { const k = Math.round(clamp(l) * 28), key = `${c}${k}`; let s = tint.get(key); if (!s) { const a = hex(c), b = [14, 17, 22]; s = `#${a.map((x, i) => Math.round(b[i] + ((x - b[i]) * k) / 28).toString(16).padStart(2, '0')).join('')}`; tint.set(key, s); } return s; };
/** A camera: turns space by yaw, then pitch (degrees), and projects with a little perspective. at is the centre on the stage, k pixels per unit. */
export const camera = (yaw = 30, pitch = 25, { at = [200, 112], k = 60, far = 9 } = {}) => { const a = yaw * RAD, b = pitch * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b); return ([x, y, z]) => { const X = ca * x + sa * z, Z = -sa * x + ca * z, Y = cb * y - sb * Z, D = sb * y + cb * Z, s = (k * far) / (far - D); return [at[0] + s * X, at[1] - s * Y, D]; }; };
const LIGHT = [-0.35, -0.65, 0.68];
/** The quads of a surface F(u, v), u and v from 0 to 1. paint(u, v) may give a colour or null (a hole); line draws the mesh. */
export const surface = (cam, F, { nu = 28, nv = 12, c = 'blue', o = 1, paint, line = 0, flat = false, lo = 0.28 } = {}) => {
  if (o <= 0) return []; const P = range(nu + 1, (i) => range(nv + 1, (j) => cam(F(i / nu, j / nv)))), out = [];
  for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const col = paint ? paint((i + 0.5) / nu, (j + 0.5) / nv) : c; if (!col) continue; const a = P[i][j], b = P[i + 1][j], d = P[i + 1][j + 1], e = P[i][j + 1], ux = d[0] - a[0], uy = d[1] - a[1], uz = 60 * (d[2] - a[2]), vx = e[0] - b[0], vy = e[1] - b[1], vz = 60 * (e[2] - b[2]); let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const n = Math.hypot(nx, ny, nz) || 1; if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; } const l = flat ? 0.75 : lo + (1 - lo) * clamp((nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / n); out.push({ z: (a[2] + b[2] + d[2] + e[2]) / 4, q: [a, b, d, e], c: shade(col, l), o, line }); }
  return out;
};
/** A curve in space as short pieces, lifted a little towards the reader so that it lies on top of a surface. */
export const curve3 = (cam, pts, { c = 'yellow', w = 3, o = 1, upto = 1, up = 0.09, hidden = 0 } = {}) => { if (o <= 0 || upto <= 0) return []; const n = (pts.length - 1) * clamp(upto), out = [], P = pts.map(cam); for (let i = 0; i < n; i++) { const a = P[i], b = i + 1 > n ? lerp(P[i], P[i + 1], n - i) : P[i + 1]; out.push({ z: (a[2] + b[2]) / 2 + up, l: [a, b], c, w, o }); if (hidden) out.push({ z: 99, l: [a, b], c, w: 1.2, o: o * hidden }); } return out; };
export const dot3 = (cam, p, { c = 'yellow', r = 6, o = 1, up = 0.15 } = {}) => { const q = cam(p); return o > 0 ? [{ z: q[2] + up, d: q, c, r, o }] : []; };
/** Draws everything from the back to the front. */
export const scene = (g, ...lists) => { hud(g); for (const x of lists.flat(3).sort((a, b) => a.z - b.z)) { if (x.q) g.poly(x.q, { c: x.c, fill: 1, w: x.o < 1 ? 0 : 0.8, o: x.o }); else if (x.l) g.line(x.l, x); else g.dot(x.d, x); if (x.line) g.line([...x.q, x.q[0]], { c: 'back', w: 0.6, o: x.line * x.o }); } };
export const torus = (R = 1.4, r = 0.6) => (u, v) => { const a = TAU * u, b = TAU * v, q = R + r * Math.cos(b); return [q * Math.sin(a), r * Math.sin(b), q * Math.cos(a)]; };
export const sphere = (r = 1.4) => (u, v) => { const a = TAU * u, b = PI * (v - 0.5); return [r * Math.cos(b) * Math.sin(a), r * Math.sin(b), r * Math.cos(b) * Math.cos(a)]; };
/** A band of width w round a circle of radius R with h half twists. */
export const band3 = (R = 1.4, w = 0.5, h = 1) => (u, v) => { const a = TAU * u, b = PI * h * u, s = w * (2 * v - 1), q = R + s * Math.sin(b); return [q * Math.sin(a), s * Math.cos(b), q * Math.cos(a)]; };
/** A polygon whose edges carry letters: w as numbers, 1 for a, -1 for a backwards. Edges run anticlockwise from the angle start; equal letters have equal colours. */
export const gon = (g, c, R, w, { o = 1, L = 'abcdefghij', start = 90 + 180 / w.length, fill = 0.07, labels = true, lw = 3.5, size = 15, upto = 1, col = (l) => HUES[(l - 1) % HUES.length] } = {}) => { const P = ring(w.length, R, c, start); if (o <= 0) return P; g.poly(P, { c: 'soft', fill, w: 0, o }); w.forEach((x, i) => { const a = P[i], b = P[(i + 1) % w.length], l = Math.abs(x), t = upto < 1 ? turn(upto, i, w.length) : 1; marked(g, x > 0 ? [a, b] : [b, a], { c: col(l), o: o * t, w: lw, at: 0.56 }); if (labels) { const m = [(a[0] + b[0]) / 2 - c[0], (a[1] + b[1]) / 2 - c[1]], d = Math.hypot(...m) || 1; math(g, L[l - 1], c[0] + m[0] * (1 + 14 / d), c[1] + m[1] * (1 + 14 / d), { c: col(l), o: o * t, size }); } }); return P; };
/** The Klein bottle as it can be drawn in space: the neck passes through the side. */
export const klein = (k = 0.105) => (u, v) => { const a = TAU * u, b = TAU * v, r = 4 * (1 - Math.cos(a) / 2), X = 6 * Math.cos(a) * (1 + Math.sin(a)), Y = 16 * Math.sin(a), s = a < PI; return [k * (X + (s ? r * Math.cos(a) * Math.cos(b) : r * Math.cos(b + PI))), k * (Y + (s ? r * Math.sin(a) * Math.cos(b) : 0)), k * r * Math.sin(b)]; };
/** Between two surfaces or point functions. */
export const morph = (F, G, t) => (t <= 0 ? F : t >= 1 ? G : (u, v) => lerp(F(u, v), G(u, v), t));
/** The unit square curling into a tube (a from 0 to 1) and the tube bending into a torus (b from 0 to 1), with lengths kept true along the way. */
export const roll = (a, b, { L = 5.4, W = 2.6 } = {}) => (u, v) => { const x = L * (u - 0.5), y = W * (v - 0.5), r = a > 1e-4 ? W / (TAU * a) : 0, th = a > 1e-4 ? y / r : 0, Y = a > 1e-4 ? r * Math.sin(th) : y, Z = a > 1e-4 ? r * Math.cos(th) - r * a : 0; if (b < 1e-4) return [x, Y, Z]; const R = L / (TAU * b), q = R + Z, t = x / R; return [q * Math.sin(t), Y, q * Math.cos(t) - R * (1 - b) - (b * R) * 0]; };

// Where a picture has to jump (a new choice, or the reader's own settings), the old one fades out and the new one in.
const SLOT = { line: 1, poly: 1, rect: 4, dot: 1, circle: 2, arrow: 2, plot: 3, area: 3, grid: 1, text: 2, tex: 2, bars: 1, cells: 2, node: 2, axes: 0 };
const faded = (g, f) => new Proxy(g, { get: (o, k) => (k in SLOT ? (...a) => { a[SLOT[k]] = { ...a[SLOT[k]], o: (a[SLOT[k]]?.o ?? 1) * f }; return o[k](...a); } : o[k]) });
/** Every lesson crossfades into its last beat, and into the beats listed in fade, unless own is true. */
export const films = (set) => Object.fromEntries(Object.entries(set).map(([n, { fade = [], own, draw, ...L }]) => { const jumps = [...fade, ...(own ? [] : [L.beats.length - 1])]; return [n, { ...L, draw(g, at, v) { const i = jumps.find((k) => at(k) > 0 && at(k) < 1); if (i === undefined) return draw(g, at, v); const t = at(i), on = t >= 0.5; return draw(faded(g, on ? 2 * t - 1 : 1 - 2 * t), (k) => (k === i ? (on ? 1 : 0) : at(k)), v); } }]; }));
