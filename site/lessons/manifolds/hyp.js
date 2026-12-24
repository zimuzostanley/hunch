// Short names for drawing on flat pictures, and the hyperbolic plane: half-plane, disc, geodesic segments, tilings. For chapters 12 to 14.
import { PI, TAU, add, by, clamp, dir, dot, len, lerp, line3, range, sub, unit } from './lib.js';
export const S = Math.sin, K = Math.cos, ax = (a, b, n) => range(n, (i) => a + ((b - a) * i) / (n - 1)), step = (u) => { u = clamp(u); return u * u * (3 - 2 * u); };
export const pl = (g, pts, o) => { if ((o.o ?? 1) > 0.01 && pts.length > 1) g.line(pts, o); }, ar = (g, p, v, o) => { if ((o.o ?? 1) > 0.01 && len(v) > 1e-3) g.arrow(p, add(p, v), o); }, dt = (g, p, o) => { if ((o.o ?? 1) > 0.01) g.dot(p, o); }, tx = (g, s, p, o = {}) => { if ((o.o ?? 1) > 0.01) g.tex(s, p, { size: 16, ...o }); }, po = (g, pts, o) => { if ((o.o ?? 1) > 0.01) g.poly(pts, o); };
export const circ = (c, r, n = 48) => range(n + 1, (i) => add(c, dir((TAU * i) / n, r)));
/** Part of a curve given by points, from the share a to the share b. */
export const part = (pts, a, b = null) => { const [u, v] = b === null ? [0, a] : [a, b], n = pts.length - 1, at = (s) => { const x = clamp(s) * n, k = Math.min(n - 1, Math.floor(x)); return lerp(pts[k], pts[k + 1], x - k); }; return [at(u), ...pts.filter((_, i) => i / n > u + 1e-9 && i / n < v - 1e-9), at(v)]; };

// ---------- Complex numbers as pairs
export const cm = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], cd = (z, w) => by(1 / dot(w, w), cm(z, [w[0], -w[1]]));
/** The real matrix [[a, b], [c, d]] acting on the half-plane. */
export const act = ([[a, b], [c, d]]) => (z) => cd(add(by(a, z), [b, 0]), add(by(c, z), [d, 0]));
/** From the half-plane to the disc and back. */
export const toDisc = (z) => cd(sub(z, [0, 1]), add(z, [0, 1])), toHalf = (w) => cm([0, 1], cd(add([1, 0], w), sub([1, 0], w)));
/** The isometry of the disc that sends a to 0, and the one that sends 0 to a. */
export const pull = (a) => (z) => cd(sub(z, a), sub([1, 0], cm([a[0], -a[1]], z))), push = (a) => pull(by(-1, a));
export const discDist = (a, b) => 2 * Math.atanh(Math.min(1 - 1e-12, len(pull(a)(b)))), halfDist = (a, b) => Math.acosh(1 + dot(sub(a, b), sub(a, b)) / (2 * a[1] * b[1]));
/** The point of the disc at the distance s from 0 in the direction a. */
export const out = (s, a) => dir(a, Math.tanh(s / 2));
/** Geodesic segments with n steps of equal length. */
export const discSeg = (a, b, n = 12) => { const w = pull(a)(b), l = Math.atanh(Math.min(1 - 1e-9, len(w))), u = unit(w), f = push(a); return range(n + 1, (i) => f(by(Math.tanh((l * i) / n), u))); };
export const halfSeg = (a, b, n = 24) => { if (Math.abs(a[0] - b[0]) < 1e-6) return range(n + 1, (i) => [a[0], a[1] * (b[1] / a[1]) ** (i / n)]); const c = (dot(b, b) - dot(a, a)) / (2 * (b[0] - a[0])), r = Math.hypot(a[0] - c, a[1]), u = Math.atan2(a[1], a[0] - c), v = Math.atan2(b[1], b[0] - c); return range(n + 1, (i) => [c + r * K(u + ((v - u) * i) / n), r * S(u + ((v - u) * i) / n)]); };
/** The half circle with the ends a, b on the edge, from b to a. */
export const bow = (a, b, n = 40) => ax(0, PI, n).map((u) => [(a + b) / 2 + ((b - a) / 2) * K(u), (Math.abs(b - a) / 2) * S(u)]);
/** The regular polygon with p corners and the angle A (radians): distance of a corner from the centre. */
export const cornerAt = (p, A) => Math.acosh(1 / (Math.tan(PI / p) * Math.tan(A / 2))), angleOf = (p, R) => 2 * Math.atan(1 / (Math.tan(PI / p) * Math.cosh(R)));
const store = new Map();
/** The tiling with p corners, q round each: { edges: [[points]], cells: [[corner, ...]] } in the disc, up to n cells. */
export const tiling = (p, q, n = 90, k = 4) => { const key = `${p} ${q} ${n} ${k}`; if (store.has(key)) return store.get(key); const R = cornerAt(p, TAU / q), first = range(p, (i) => out(R, (TAU * (i + 0.5)) / p)), mid = (c) => by(1 / p, c.reduce(add)), seen = new Set(), tag = (z) => `${Math.round(z[0] * 2000)} ${Math.round(z[1] * 2000)}`, cells = [first], edges = [], had = new Set(); seen.add(tag(mid(first))); for (let i = 0; i < cells.length; i++) { const c = cells[i]; for (let j = 0; j < p; j++) { const a = c[j], b = c[(j + 1) % p], T = pull(a), B = push(a), u = unit(T(b)), e = tag(by(0.5, add(a, b))); if (!had.has(e)) { had.add(e); edges.push(discSeg(a, b, k)); } if (cells.length >= n) continue; const mirror = (z) => { const w = T(z), d = dot(w, u); return B(sub(by(2 * d, u), w)); }, m = c.map(mirror), h = tag(mid(m)); if (!seen.has(h)) { seen.add(h); cells.push(m); } } } const r = { edges, cells }; store.set(key, r); return r; };
/** The disc with its rim. */
export const rim = (g, o = 1) => { if (o > 0.01) { g.poly(circ([0, 0], 1, 72), { c: 'blue', fill: 0.06, w: 2, o }); } };
/** Points of a surface curve in space as a line. */
export const on = (g, C, f, us, o) => line3(g, C, us.map((u) => f(...u)), o);
