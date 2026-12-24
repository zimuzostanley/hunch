// Drawing helpers for lessons 21 to 41. Lessons are drawn in stage pixels: x to the right, y down.
import { clamp, during, mix } from '../stage.js';
export { clamp, during, mix };
export { seeded } from '../../books/kit.js';
export const px = (g) => g.view([0, 400, 300, 0], true);
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const md = (a, m) => ((a % m) + m) % m;
export const pw = (a, k, m) => { let r = 1 % m; for (let i = 0; i < k; i++) r = (r * a) % m; return r; };
export const inv = (a, m) => { for (let x = 1; x < m; x++) if (md(a * x, m) === 1) return x; return 0; };
export const T = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
export const L = (g, s, x, y, o = {}) => T(g, s, x, y, { align: 'left', ...o });
/** Place i of n round a clock, starting at the top. */
export const clock = (cx, cy, r, i, n) => [cx + r * Math.sin((2 * Math.PI * i) / n), cy - r * Math.cos((2 * Math.PI * i) / n)];
export const hex = (v, w = 1) => v.toString(16).toUpperCase().padStart(w, '0');
/** Item i of n fading in one after another within a beat. */
export const step = (t, i, n, len = 0.5) => during(t, (i * (1 - len)) / Math.max(1, n - 1), (i * (1 - len)) / Math.max(1, n - 1) + len);
/** A box with words in it, centred on (x, y). */
export const box = (g, s, x, y, w, h, { c = 'soft', o = 1, fill = 0.14, size = 13, tc = 'ink', ...k } = {}) => { g.rect(x - w / 2, y - h / 2, w, h, { c, o, fill, w: 1.8 }); if (s !== '') T(g, s, x, y, { size, o, c: tc, ...k }); };
/** Someone in a protocol: a name and a line running down. */
export const lane = (g, s, x, y0, y1, { c = 'soft', o = 1 } = {}) => { T(g, s, x, y0 - 14, { c: c === 'soft' ? 'ink' : c, bold: true, o }); g.line([[x, y0], [x, y1]], { c: 'faint', w: 2, o }); };
/** A message from x1 to x2 at height y, with its words above the arrow. */
export const msg = (g, s, x1, x2, y, t, { c = 'blue', o = 1, size = 13, dash = false, dy = -10 } = {}) => { const d = x2 > x1 ? 4 : -4; g.arrow([x1 + d, y], [x2 - d, y], { c, w: 2.2, upto: during(t, 0, 0.8), o, dash }); T(g, s, (x1 + x2) / 2, y + dy, { c, size, o: during(t, 0.2, 0.7) * o }); };
/** A padlock: open runs from 0 to 1. */
export const lock = (g, x, y, open, c, o = 1) => { const k = open > 0.5 ? 1 : 0; g.line([[x - 6, y - 4 * k], [x - 6, y - 6 - 6 * open], ...range(7, (i) => [x - 6 * Math.cos((i * Math.PI) / 6), y - 6 - 6 * open - 6 * Math.sin((i * Math.PI) / 6)]), [x + 6, y - (k ? 8 : 0)]], { c, w: 2.5, o }); g.rect(x - 10, y, 20, 15, { c, fill: 0.35, w: 2, o }); };
/** A cross and a tick, so that right and wrong are never colour alone. */
export const cross = (g, x, y, o = 1, s = 6, c = 'red') => { g.line([[x - s, y - s], [x + s, y + s]], { c, w: 3, o }); g.line([[x - s, y + s], [x + s, y - s]], { c, w: 3, o }); };
export const check = (g, x, y, o = 1, s = 6, c = 'green') => g.line([[x - s, y], [x - s * 0.2, y + s * 0.8], [x + s * 1.1, y - s]], { c, w: 3, o });
export const mark = (g, ok, x, y, o = 1, s = 6) => (ok ? check : cross)(g, x, y, o, s);
/** A thin frame that draws itself when the picture is handed over. Call it in stage pixels, whatever the view. */
export const live = (g, t) => { if (t > 0) g.panel([0, 0, 400, 300], [0, 400, 300, 0], () => g.line([[3, 3], [397, 3], [397, 297], [3, 297], [3, 3]], { c: 'soft', w: 1.5, o: 0.7, upto: t })); };
/** Points of y^2 = x^3 + ax + b mod p, and adding them. null is the point at infinity. */
export const pts = (a, b, p) => { const o = []; for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (md(y * y - x ** 3 - a * x - b, p) === 0) o.push([x, y]); return o; };
export const add = (P, Q, a, p) => { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && md(P[1] + Q[1], p) === 0) return null; const m = P[0] === Q[0] ? (3 * P[0] ** 2 + a) * inv(md(2 * P[1], p), p) : md(Q[1] - P[1], p) * inv(md(Q[0] - P[0], p), p), x = md(m * m - P[0] - Q[0], p); return [x, md(m * (P[0] - x) - P[1], p)]; };
export const times = (k, P, a, p) => { let R = null; for (let i = 0; i < k; i++) R = add(R, P, a, p); return R; };
