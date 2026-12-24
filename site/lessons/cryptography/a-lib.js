// Drawing helpers for the cryptography lessons of chapters 1 to 20. Everything is drawn in stage pixels: x 0 to 400, y 0 to 300 down.
import { clamp, during, mix, INK } from '../stage.js';
import { seeded } from '../../books/kit.js';
export { clamp, during, mix, seeded };

export const range = (n, f = (i) => i) => Array.from({ length: Math.max(0, n) }, (_, i) => f(i));
/** Item i of n inside one progress t: each starts as the one before ends. */
export const seg = (t, i, n) => during(t, i / n, (i + 1) / n);
const rgb = (c) => { const h = INK[c] ?? c; return h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).map(Number); };
export const tint = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : `rgb(${mix(rgb(a), rgb(b), t).map(Math.round).join(',')})`);
export const T = (g, s, x, y, o = {}) => g.text(String(s), [x, y], { size: 13, ...o });
export const L = (g, s, x, y, o = {}) => T(g, s, x, y, { align: 'left', ...o });
export const R = (g, s, x, y, o = {}) => T(g, s, x, y, { align: 'right', ...o });
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
/** One lesson: a beat is its words, or [words, seconds of movement]. draw(g, at, v) already has pixel coordinates. */
export const film = (title, beats, controls, draw, more = {}) => ({ title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), ...(controls ? { controls } : {}), draw: (g, at, v) => { g.view([0, 400, 300, 0], true); draw(g, at, v); }, ...more });
/** A box with words in it. */
export const box = (g, s, x, y, w, h, o = {}) => { g.rect(x, y, w, h, { c: 'soft', fill: 0.14, w: 1.5, ...o }); if (s !== '') T(g, s, x + w / 2, y + h / 2, { size: o.size ?? 13, bold: o.bold, mono: o.mono, c: o.textc ?? 'ink', o: (o.o ?? 1) * (o.texto ?? 1) }); };
/** A row of cells; each(i) can colour one. */
export const row = (g, items, x, y, w, h, o = {}) => items.forEach((s, i) => box(g, s, x + i * w, y, w - (o.gap ?? 2), h, { ...o, ...(o.each?.(i) ?? {}) }));
export const link = (g, a, b, o = {}) => g.line([a, b], { c: 'soft', w: 2, ...o });
export const arrow = (g, a, b, o = {}) => g.arrow(a, b, { c: 'soft', w: 2, ...o });
/** Place i of n round a clock, starting at the top. */
export const clock = (cx, cy, r, i, n) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
/** A dot running along a path of points. */
export const runner = (g, pts, t, o = {}) => { if (t <= 0 || t >= 1) return; const x = t * (pts.length - 1), k = Math.floor(x); g.dot(mix(pts[k], pts[Math.min(k + 1, pts.length - 1)], x - k), { r: 6, c: 'ink', ...o }); };
/** A cross, so that "wrong" is never shown by colour alone; and a tick. */
export const cross = (g, x, y, o = {}) => { const s = o.s ?? 6; g.line([[x - s, y - s], [x + s, y + s]], { c: 'red', w: 3, ...o }); g.line([[x - s, y + s], [x + s, y - s]], { c: 'red', w: 3, ...o }); };
export const tickMark = (g, x, y, o = {}) => { const s = o.s ?? 6; g.line([[x - s, y], [x - s / 3, y + s * 0.8], [x + s, y - s * 0.8]], { c: 'green', w: 3, ...o }); };
/** The key symbol: a ring and a shaft. */
export const key = (g, x, y, o = {}) => { g.circle([x - 7, y], 5, { c: 'yellow', w: 2.5, ...o }); g.line([[x - 2, y], [x + 11, y], [x + 11, y + 5]], { c: 'yellow', w: 2.5, ...o }); g.line([[x + 6, y], [x + 6, y + 4]], { c: 'yellow', w: 2.5, ...o }); };

// ---------- Working out
export const md = (a, m) => ((a % m) + m) % m;
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const pw = (a, k, m) => { let r = 1 % m, b = md(a, m); for (; k > 0; k = Math.floor(k / 2)) { if (k % 2) r = (r * b) % m; b = (b * b) % m; } return r; };
export const inv = (a, m) => range(m).find((x) => (md(a, m) * x) % m === 1 % m);
export const perm = (n, seed) => { const r = seeded(seed), a = range(n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
export const hex = (v, w = 1) => v.toString(16).toUpperCase().padStart(w, '0');
export const bin = (v, w = 4) => v.toString(2).padStart(w, '0');
export const bits = (v, w) => [...bin(v, w)].map(Number);
export const ones = (v) => { let c = 0; for (; v; v &= v - 1) c++; return c; };
export const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', at = (c) => AZ.indexOf(c);
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const dp = (x, d = 2) => x.toFixed(d).replace('-', '−');
export const neg = (x) => String(x).replace('-', '−');
