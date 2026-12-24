// What the lessons of chapters 43 and 44 share.
import { during, mid, words } from './b-lib.js';
export { bar, say } from './b-draw.js';
export * from './b-lib.js';

/** How many of n steps are done at t. All of them a little before the end. */
export const done = (t, n) => Math.min(n, Math.floor(t * (n + 0.6)));
/** A row of cells. look(i) gives { c, fill, o, s, size, tc }. */
export const cells = (g, A, x, y, w, h, look = () => ({})) => A.forEach((v, i) => { const k = { c: 'soft', fill: 0.1, o: 1, s: v, size: 16, tc: 'ink', ...look(i, v) }; if (k.o <= 0) return; g.rect(x + i * w, y, w - 3, h, { c: k.c, fill: k.fill, w: 1.4, o: k.o }); if (k.s !== '') mid(g, String(k.s).replace('-', '−'), x + i * w + (w - 3) / 2, y + h / 2, { size: k.size, c: k.tc, o: k.o }); });
/** A finger from below, with a name. */
export const finger = (g, x, y, name, c = 'yellow', o = 1) => { g.arrow([x, y + 26], [x, y + 3], { c, w: 3, o }); if (name) mid(g, name, x, y + 37, { size: 14, c, o }); };
/** Lines of text, one below the other. */
export const lines = (g, L, x, y, gap = 24, look = () => ({}), size = 16) => L.forEach((s, i) => { const k = { c: 'ink', o: 1, ...look(i) }; if (k.o > 0) words(g, s, x, y + i * gap, { size, c: k.c, o: k.o }); });
/** A curly line below or above a stretch. */
export const brace = (g, a, b, y, s, { c = 'yellow', o = 1, up = false, size = 15 } = {}) => { const d = up ? -6 : 6; g.line([[a, y], [a, y + d], [b, y + d], [b, y]], { c, w: 2, o }); if (s !== '') mid(g, s, (a + b) / 2, y + d * 3, { size, c, o }); };
export const fade = (t, a, b) => during(t, a, b);
export const twos = (n, w) => n.toString(2).padStart(w, '0');
