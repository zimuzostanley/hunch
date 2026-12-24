// Drawing helpers for the "How a machine boots" lessons. The stage is measured in pixels: 400 across, 300 down.
import { box, code, during, mix, range, words } from '../bits/lib.js';
export { bend, bitRow, box, brace, clamp, code, dump, during, hop, left, low, mix, range, raw, right, slide, step, tint, words } from '../bits/lib.js';
/** A maker of lessons that fills L. A beat is its words, or [words, seconds of movement]. The last beat hands over the sliders. */
export const film = (L) => (n, title, beats, controls, draw) => {
  L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls,
    draw(g, at, v) { const last = beats.length - 1; g.line([[2, 298], [2, 2], [398, 2], [398, 298], [2, 298]], { c: 'yellow', w: 1.5, o: 0.6, upto: at(last) }); draw(g, at, v, { on: (i, j) => during(at(i), 0, 0.5) * (j === undefined || j > last ? 1 : 1 - during(at(j), 0, 0.35)), end: at(last), hand: at(last) > 0 }); } };
};
/** The line under the picture. */
export const cap = (g, s, o = 1, c = 'soft', y = 284, size = 14) => words(g, s, 200, y, { size, c, o });
/** Rows of text in columns; row 0 is the head. ws are the columns' left edges. */
export const tab = (g, rows, ws, y, { h = 24, size = 13, o = 1, upto = 1, hi = () => null, mono = true } = {}) => rows.forEach((r, i) => { const t = o * during(upto, i / (rows.length + 2), (i + 2) / (rows.length + 2)); if (t <= 0.02) return; const c = i && hi(i); if (c) g.rect(ws[0] - 6, y + i * h - h / 2 + 1, 400 - ws[0] - 6, h - 2, { c, w: 0, fill: 0.28, o: t }); r.forEach((s, j) => g.text(String(s), [ws[j], y + i * h], { size: i ? size : 12, mono: i ? mono : false, align: 'left', c: i ? c || 'ink' : 'soft', o: t })); });
/** A name and its stretches of time [from, to, words, colour], drawn up to time T. X turns time into pixels. */
export const lane = (g, name, y, segs, X, T = 1e9, { h = 26, o = 1, size = 12 } = {}) => { if (o <= 0) return; g.text(name, [X(0) - 8, y + h / 2], { size: 13, align: 'right', c: 'soft', o }); for (const [a, b, s, c] of segs) { const e = Math.min(b, T); if (e <= a) continue; g.rect(X(a), y, X(e) - X(a), h, { c: c ?? 'blue', w: 1.5, fill: 0.3, o }); if (s && e >= b) g.text(s, [(X(a) + X(b)) / 2, y + h / 2], { size, o }); } };
/** A line down through the lanes at time T. */
export const now = (g, x, y1, y2, o = 1, c = 'yellow') => g.line([[x, y1], [x, y2]], { c, w: 2, o });
/** The core: a small bright square that sits in whatever it is running. */
export const core = (g, x, y, o = 1, s = 'core') => { g.rect(x - 21, y - 10, 42, 20, { c: 'yellow', w: 2, fill: 0.55, o }); g.text(s, [x, y], { size: 12, bold: true, c: 'ink', o }); };
/** Four floors for the levels, EL3 at the top; returns where each one is. */
export const floors = (g, { x = 70, w = 310, y = 40, h = 50, o = 1, names = ['app', 'kernel', 'hypervisor', 'monitor'], from = 0 } = {}) => { const Y = (l) => y + (3 - l) * h; range(4 - from, (i) => i + from).forEach((l) => { g.rect(x, Y(l), w, h - 6, { c: ['blue', 'green', 'pink', 'red'][l], w: 1, fill: 0.13, o }); g.text(`EL${l}`, [x - 10, Y(l) + h / 2 - 3], { size: 14, mono: true, align: 'right', c: 'soft', o }); if (names[l]) g.text(names[l], [x + 8, Y(l) + h / 2 - 3], { size: 13, align: 'left', c: 'soft', o }); }); return (l) => Y(l) + h / 2 - 3; };
/** Goes through points as t runs from 0 to 1. */
export const way = (pts, t) => { const n = (pts.length - 1) * Math.max(0, Math.min(1, t)), k = Math.min(pts.length - 2, Math.floor(n)); return [mix(pts[k][0], pts[k + 1][0], n - k), mix(pts[k][1], pts[k + 1][1], n - k)]; };
/** Lines of code with one of them marked. */
export const list = (g, ls, x, y, { h = 20, size = 13, o = 1, pc = -1, upto = 1 } = {}) => ls.forEach((s, i) => { const t = o * during(upto, i / (ls.length + 1), (i + 1.5) / (ls.length + 1)); if (i === Math.round(pc)) g.rect(x - 6, y + pc * h - h / 2 + 1, s.length * size * 0.6 + 12, h - 2, { c: 'yellow', w: 0, fill: 0.3, o: t }); code(g, s, x, y + i * h, { size, align: 'left', o: t }); });
/** A yes or no at the end of a row. */
export const mark = (g, ok, x, y, o = 1) => (ok ? g.line([[x - 6, y], [x - 1, y + 5], [x + 7, y - 6]], { c: 'green', w: 3, o }) : (g.line([[x - 5, y - 5], [x + 5, y + 5]], { c: 'red', w: 3, o }), g.line([[x - 5, y + 5], [x + 5, y - 5]], { c: 'red', w: 3, o })));
export const bx = (g, s, x, y, w, h, c, o = 1, size = 13) => box(g, s, x, y, w, h, { c, o, size, mono: false });
