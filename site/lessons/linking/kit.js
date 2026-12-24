// Drawing shared by the "Linking and loading" lessons. The stage is 400 across and 300 down, in pixels.
import { bend, box, brace, clamp, code, dump, during, film, hh, hop, left, low, mix, range, raw, right, slide, tint, words } from '../bits/lib.js';
export { bend, box, brace, clamp, code, dump, during, film, hh, hop, left, low, mix, range, raw, right, slide, tint, words };
/** A labelled band: a piece of a file or of memory. */
export const band = (g, s, x, y, w, h, { c = 'blue', o = 1, fill = 0.2, size = 13, mono = false, textc } = {}) => { if (o <= 0) return; g.rect(x, y, w, h, { c, fill, w: 1.5, o }); if (s) g.text(s, [x + w / 2, y + h / 2], { size, mono, c: textc ?? c, o }); };
/** Lines of text one under another, each with its own colour and visibility: [text, colour, o]. */
export const stack = (g, rows, x, y, { gap = 22, size = 13, mono = true, align = 'left', o = 1, bold } = {}) => rows.forEach(([s, c = 'ink', q = 1], i) => g.text(s, [x, y + i * gap], { size, mono, align, c, o: o * q, bold }));
/** A straight arrow in pixels. */
export const arrow = (g, a, b, { c = 'yellow', o = 1, upto = 1, w = 2 } = {}) => g.arrow(a, b, { c, o, upto, w });
/** A caption along the bottom. */
export const foot = (g, s, { c = 'yellow', o = 1, y = 278, size = 14, mono = false } = {}) => g.text(s, [200, y], { size, c, o, mono, bold: true });
/** The index of the step a 0..1 progress has reached, of n. */
export const pace = (t, n) => Math.min(n - 1, Math.floor(clamp(t, 0, 0.999) * n));
/** Runs the picture of each beat that can be seen: S[i](o, t). */
export const play = (on, at, S) => S.forEach((f, i) => { if (!f) return; const o = on(i, i + 1); if (o > 0) f(o, at(i)); });
