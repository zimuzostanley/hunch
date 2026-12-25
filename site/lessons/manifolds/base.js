// Shared by the real analysis lessons. The usual layout: a picture on top (pic), and up to three written lines under it (row).
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export const PI = Math.PI, range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
const fix = (d) => (x) => (Math.round(x * 10 ** d) / 10 ** d).toFixed(d).replace(/^-(0\.?0*)$/, '$1');
export const n0 = fix(0), n1 = fix(1), n2 = fix(2), n3 = fix(3), n4 = fix(4), n5 = fix(5);
/** The same with a true minus sign, for canvas text. */
export const m2 = (x) => n2(x).replace('-', '−'), m1 = (x) => n1(x).replace('-', '−');
export const slider = (id, label, min, max, step, value, format = n2) => ({ id, label, min, max, step, value, format });
/** Stage pixels, y downwards. */
export const hud = (g) => g.view([0, 400, 300, 0], true);
/** Written line i (0 to 2) under the picture. o is its opacity, usually at(beat). */
/** One line that replaces another waits until the other has gone, so two never print over each other. */
const late = (o) => 2 * o - 1;
export const row = (g, i, s, o = 1, c = 'ink', size = 15) => { hud(g); if (late(o) > 0) g.tex(s, [16, 228 + 25 * i], { align: 'left', c, o: late(o), size }); };
export const rowR = (g, i, s, o = 1, c = 'ink', size = 15) => { hud(g); if (late(o) > 0) g.tex(s, [384, 228 + 25 * i], { align: 'right', c, o: late(o), size }); };
/** A line in the middle, for a result. */
export const rowC = (g, i, s, o = 1, c = 'yellow', size = 17) => { hud(g); if (late(o) > 0) g.tex(s, [200, 228 + 25 * i], { c, o: late(o), size }); };
/** Plain words at a stage position. */
export const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { align: 'left', size: 13, ...o }); };
export const math = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { align: 'left', size: 15, ...o }); };
/** The picture area, stretched to its own units. h can be made taller when there are fewer lines below. */
export const pic = (g, view, draw, { h = 194, y = 12, x = 14, w = 372 } = {}) => g.panel([x, y, w, h], view, draw, true);
/** A number line with marks: ticks are [value, label]. */
export const numline = (g, a, b, y, ticks = [], { o = 1, c = 'soft', size = 12, dy = 14, w = 2 } = {}) => { g.line([[a, y], [b, y]], { c, w, o }); for (const [t, s, col] of ticks) { g.line([[g.X(t) * 0 + t, y], [t, y]], { c, o }); g.dot([t, y], { c: col ?? c, r: 3, o }); if (s !== undefined) g.tex(String(s), [t, y], { c: col ?? c, dy, size, o }); } };
/** Terms of a sequence as dots; go (0..1) lets them appear from the left. */
export const dots = (g, f, n, go = 1, { from = 1, c = 'blue', r = 4, o = 1, each } = {}) => { for (let i = 0; i < n; i++) { const k = from + i, y = f(k), p = clamp(go * n - i); if (p > 0 && Number.isFinite(y)) g.dot([k, y], { c, r, o: o * p, ...(each?.(k, y) ?? {}) }); } };
/** A horizontal band of half-width e about L. */
export const band = (g, L, e, x0, x1, { c = 'yellow', o = 1 } = {}) => { if (o <= 0) return; g.rect(x0, L - e, x1 - x0, 2 * e, { c, w: 0, fill: 0.16, o }); for (const s of [-1, 1]) g.line([[x0, L + s * e], [x1, L + s * e]], { c, w: 1.2, dash: true, o }); };
/** An interval lying at height y, thick, with end caps. open leaves the caps hollow. */
export const seg = (g, a, b, y, { c = 'blue', w = 6, o = 1, open = false, caps = true } = {}) => { if (o <= 0) return; g.line([[a, y], [b, y]], { c, w, o }); if (caps) for (const x of [a, b]) { if (open) g.dot([x, y], { c: 'back', r: 4.5, o }); g.dot([x, y], { c, r: 4.5, ring: open, o }); } };
