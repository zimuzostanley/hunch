// Drawing helpers for the C++ lessons. The stage is measured in pixels: 400 across, 300 down.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), minus = (n) => String(n).replace('-', '−'), step = (a, b, t) => Math.round(mix(a, b, t));
/** A maker of lessons that fills L. A beat is its words, or [words, seconds of movement]. draw(g, at, v, { on, end, hand }):
 *  on(i, j) is 1 from beat i until beat j begins (or for good), end is the progress of the last beat, hand says the sliders are the reader's. */
export const film = (L) => (n, title, beats, controls, draw) => {
  L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls,
    draw(g, at, v) { const last = beats.length - 1; draw(g, at, v, { on: (i, j) => during(at(i), 0, 0.5) * (j === undefined || j > last ? 1 : 1 - during(at(j), 0, 0.35)), end: at(last), hand: at(last) > 0 });
      // From here on the picture is the reader's: a line runs round the stage.
      if (at(last) > 0) g.line([[3, 3], [397, 3], [397, 297], [3, 297], [3, 3]], { c: 'yellow', w: 2, o: 0.55, upto: at(last) }); } };
};
export const slide = (id, label, min, max, value, by = 1, format) => ({ id, label, min, max, value, step: by, ...(format ? { format } : {}) });
/** A slider that chooses from names. */
export const choice = (id, label, names, value = 0) => slide(id, label, 0, names.length - 1, value, 1, (i) => names[i]);
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 14, c: 'soft', ...o });
export const mono = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 14, mono: true, ...o });
export const left = { align: 'left' };
const WORD = /(\/\/.*|"[^"]*"|\b(?:int|char|bool|double|float|long|short|unsigned|void|auto|const|constexpr|struct|class|return|for|while|do|if|else|switch|case|break|continue|default|new|delete|static|inline|using|namespace|template|typename|explicit|noexcept|virtual|override|public|private|friend|mutable|throw|try|catch|extern|decltype|sizeof|this|nullptr|true|false|operator|size_t)\b)/;
/** Lines of C++ from (x, y) down, coloured. each(i) gives { o, hi: colour of a band behind, c, dx }. */
export const code = (g, lines, x, y, { size = 13, gap = size * 1.45, o = 1, each, w } = {}) => {
  const cw = size * 0.6; lines.forEach((l, i) => { const e = each?.(i) ?? {}, v = o * (e.o ?? 1), Y = y + i * gap; if (v <= 0.02) return; if (e.hi) g.rect(x - 6, Y - gap / 2, w ?? Math.max(...lines.map((z) => z.length)) * cw + 12, gap, { c: e.hi, w: 0, fill: 0.28 * (e.ho ?? 1), o: v });
    let col = 0; if (e.c) { mono(g, l, x, Y, { size, align: 'left', c: e.c, o: v }); return; } for (const part of l.split(WORD)) { if (part) { const lead = part.length - part.trimStart().length, t = part.trim(); if (t) mono(g, t, x + (col + lead) * cw, Y, { size, align: 'left', o: v, c: /^\/\//.test(part) ? 'soft' : /^"/.test(part) ? 'green' : WORD.test(part) ? 'blue' : 'ink' }); } col += part.length; } });
  return { Y: (i) => y + i * gap, X: (c) => x + c * cw, cw, gap };
};
/** A box with something in it. */
export const box = (g, s, x, y, w, h, { size = 15, textc = 'ink', mono: m = true, bold, ...o } = {}) => { if ((o.o ?? 1) <= 0.02) return; g.rect(x, y, w, h, { fill: 0.18, w: 1.5, c: 'soft', ...o }); if (s !== '' && s !== null && s !== undefined) g.text(String(s), [x + w / 2, y + h / 2], { size, mono: m, bold, c: textc, o: o.o ?? 1 }); };
/** A variable: its name above (or left of) a box with its value. */
export const cell = (g, name, val, x, y, { w = 54, h = 32, c = 'blue', o = 1, side, note, ...m } = {}) => { box(g, val, x, y, w, h, { c, o, ...m }); if (name) g.text(name, side ? [x - 8, y + h / 2] : [x + w / 2, y - 11], { size: 13, mono: true, c, o, align: side ? 'right' : 'center' }); if (note) words(g, note, x + w / 2, y + h + 12, { size: 12, o }); };
/** An arrow that may bend sideways by d. */
export const link = (g, a, b, { d = 0, c = 'yellow', w = 2, o = 1, upto = 1, dash } = {}) => { if (o <= 0.02 || upto <= 0) return; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[1] - a[1]) / L, (a[0] - b[0]) / L], P = (t) => [mix(a[0], b[0], t) + u[0] * d * Math.sin(Math.PI * t), mix(a[1], b[1], t) + u[1] * d * Math.sin(Math.PI * t)]; g.line(range(21, (i) => P(i / 20)), { c, w, o, upto, dash }); if (upto > 0.95) { const p = P(1), q = P(0.88), r = Math.atan2(p[1] - q[1], p[0] - q[0]); g.line([[p[0] - 8 * Math.cos(r - 0.45), p[1] - 8 * Math.sin(r - 0.45)], p, [p[0] - 8 * Math.cos(r + 0.45), p[1] - 8 * Math.sin(r + 0.45)]], { c, w, o }); } };
/** What the program has printed so far, at the bottom of the stage. */
export const output = (g, s, o = 1, { x = 20, y = 278, w = 360, label = 'prints' } = {}) => { if (o <= 0.02) return; g.rect(x, y - 13, w, 26, { c: 'faint', w: 1, fill: 0.5, o }); words(g, label, x + 8, y, { ...left, size: 12, o }); mono(g, s, x + 58, y, { ...left, c: 'green', o }); };
/** A table: rows of strings, columns at xs. each(r, c) gives { o, c, bold }. */
export const table = (g, rows, xs, y, { gap = 24, size = 13, o = 1, each } = {}) => rows.forEach((r, i) => { r.forEach((s, j) => { const e = each?.(i, j) ?? {}; g.text(s, [xs[j], y + i * gap], { size, mono: j > 0 && i > 0, c: i ? 'ink' : 'soft', align: 'left', o, ...e }); }); if (!i) g.line([[xs[0], y + gap / 2], [388, y + gap / 2]], { c: 'faint', w: 1, o }); });
/** A cross and a tick drawn, not typed. */
export const no = (g, x, y, o = 1, s = 6) => { g.line([[x - s, y - s], [x + s, y + s]], { c: 'red', w: 3, o }); g.line([[x - s, y + s], [x + s, y - s]], { c: 'red', w: 3, o }); };
export const yes = (g, x, y, o = 1, s = 6) => g.line([[x - s, y], [x - s / 3, y + s * 0.8], [x + s, y - s * 0.8]], { c: 'green', w: 3, o });
/** 1 while t passes from a to b and after, for things that come one by one: turn(t, i, n). */
export const turn = (t, i, n, wide = 0.6) => during(t, (i / n) * (1 - wide / n), Math.min(1, (i + wide) / n + 0.02));
