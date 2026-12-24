// Drawing shared by the lessons of chapter 9: listings, stacks, registers, and one picture for each beat.
import { box, clamp, code, hh, left, raw, right } from './lib.js';
export const pace = (t, n) => Math.min(n - 1, Math.floor(clamp(t, 0, 0.999) * n));
export const le = (n, k) => Array.from({ length: k }, (_, i) => hh(Number((BigInt.asUintN(64, BigInt(n)) >> BigInt(8 * i)) & 255n)));
export const low = (n, w = 0) => `0x${raw(n, w)}`;
/** Runs the picture of each beat that can be seen, with how visible it is and how far it has moved. */
export const play = (on, at, S) => S.forEach((f, i) => { const o = on(i, i + 1); if (o > 0) f(o, at(i)); });
/** Lines of a listing: [address, text]. */
export const list = (g, R, y, { x = 14, size = 13, gap = 22, cur = -1, o = 1, t = () => 1, c = () => 'ink', w = 376, dx, hot = 'yellow', b = () => false } = {}) => { const col = dx ?? Math.max(...R.map((r) => r[0].length)) * size * 0.6 + 12; R.forEach(([a, s], i) => { const v = o * t(i), Y = y + i * gap; if (v < 0.02) return; if (i === cur) g.rect(x - 6, Y - gap / 2 + 1, w, gap - 2, { c: hot, w: 0, fill: 0.28, o: v }); if (a) code(g, a, x, Y, { ...left, size, c: 'soft', o: v }); code(g, s, x + col, Y, { ...left, size, c: c(i), bold: b(i), o: v }); }); };
/** Bytes as boxes. */
export const row = (g, s, x, y, { w = 34, h = 28, size = 15, c = () => 'blue', o = 1, t = () => 1, fill = 0.35 } = {}) => (Array.isArray(s) ? s : s.split(' ')).forEach((q, i) => box(g, q, x + i * w, y, w - 3, h, { c: c(i), fill, size, o: o * t(i) }));
/** A stack with high addresses at the top: [text, colour, how visible]. names on the left, and rsp as an arrow from the right. */
export const pile = (g, rows, x, y, { gap = 30, w = 110, o = 1, names = () => '', sp = null, sps = 'rsp', size = 14, mono = true } = {}) => { rows.forEach(([s, c, q = 1], i) => { box(g, '', x, y + i * gap, w, gap - 3, { c: 'soft', fill: 0.05, w: 1, o }); if (s) box(g, s, x, y + i * gap, w, gap - 3, { c: c ?? 'blue', fill: 0.4, size, mono, o: o * q }); const n = names(i); if (n) code(g, n, x - 8, y + i * gap + gap / 2 - 1, { ...right, size: 12, c: 'soft', o }); }); if (sp !== null) { const Y = y + sp * gap + gap / 2 - 1; g.arrow([x + w + 32, Y], [x + w + 5, Y], { c: 'yellow', o }); code(g, sps, x + w + 36, Y, { ...left, size: 14, bold: true, c: 'yellow', o }); } };
/** Registers: [name, value, colour, how visible]. */
export const regs = (g, rows, x, y, { w = 90, gap = 34, o = 1, size = 15 } = {}) => rows.forEach(([n, v, c = 'blue', q = 1], i) => { code(g, n, x - 8, y + i * gap + 13, { ...right, size: 14, c: 'soft', o: o * q }); box(g, v, x, y + i * gap, w, 27, { c, size, fill: c === 'blue' ? 0.2 : 0.45, o: o * q }); });
