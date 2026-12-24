// Drawing helpers for the "Binary, hex and memory" lessons. The stage is measured in pixels: 400 across, 300 down.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const raw = (n, w = 0) => BigInt(n).toString(16).padStart(w, '0'), low = (n, w = 0) => `0x${raw(n, w)}`, hex = (n, w = 0) => `0x${raw(n, w).toUpperCase()}`, D = (n) => Number(n).toString(16).toUpperCase();
export const bits = (n, w) => BigInt(n).toString(2).padStart(w, '0'), minus = (n) => String(n).replace('-', '−'), group = (s, k = 4) => { const o = []; for (let i = s.length; i > 0; i -= k) o.unshift(s.slice(Math.max(0, i - k), i)); return o.join(' '); };
/** A maker of lessons that fills L. A beat is its words, or [words, seconds of movement]. The last beat hands over the sliders. */
export const film = (L) => (n, title, beats, controls, draw) => {
  L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls,
    draw(g, at, v) { const last = beats.length - 1; draw(g, at, v, {
      /** 1 from beat i until beat j begins (or for good). */
      on: (i, j) => during(at(i), 0, 0.5) * (j === undefined || j > last ? 1 : 1 - during(at(j), 0, 0.35)), end: at(last), hand: at(last) > 0,
    }); } };
};
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
/** Words in the reading face, and digits in the typewriter face. */
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, c: 'soft', ...o });
export const code = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 15, mono: true, ...o });
export const left = { align: 'left' }, right = { align: 'right' };
/** One box with something in it. */
export const box = (g, s, x, y, w, h, { size = 15, textc = 'ink', mono = true, bold, dy = 0, ...o } = {}) => { if ((o.o ?? 1) <= 0) return; g.rect(x, y, w, h, { fill: 0.18, w: 1.5, c: 'soft', ...o }); if (s !== '' && s !== null && s !== undefined) g.text(s, [x + w / 2, y + h / 2], { size, mono, bold, c: textc, dy, o: o.o ?? 1 }); };
/** Bits as a row of cells, ones lit. each(i) may move, recolour or fade one of them. */
export const bitRow = (g, s, x, y, { w = 22, h = 24, c = 'blue', size = 14, each, o = 1 } = {}) => [...s].forEach((b, i) => { if (b === ' ') return; const e = { c, x: x + i * w, y, o, b, ...(each?.(i, b) ?? {}) }; box(g, e.b, e.x + 1, e.y, w - 2, h, { c: e.b === '1' ? e.c : 'faint', textc: e.b === '1' ? 'ink' : 'soft', fill: e.b === '1' ? 0.4 : 0.12, size, o: e.o }); });
/** A curly line under or over a span, with a word. */
export const brace = (g, x1, x2, y, s, { up, c = 'yellow', o = 1, size = 13, mono, dy = 13 } = {}) => { const d = up ? -6 : 6; g.line([[x1, y], [x1, y + d], [x2, y + d], [x2, y]], { c, w: 1.5, o }); if (s !== '') g.text(s, [(x1 + x2) / 2, y + d], { c, size, mono, o, dy: up ? -dy : dy }); };
/** An arc that hops from x1 to x2 above y. */
export const hop = (g, x1, x2, y, h, s, { c = 'yellow', upto = 1, o = 1, size = 13, mono = true, dy = -11 } = {}) => { const n = 24, pts = range(n + 1, (i) => [mix(x1, x2, i / n), y - h * Math.sin((Math.PI * i) / n)]); g.line(pts, { c, w: 2, o, upto }); if (upto > 0.97) { const s2 = Math.sign(x2 - x1), k = Math.min(1, Math.abs(x2 - x1) / 14); g.line([[x2 - 5 * k * s2, y - 7 * k], [x2, y], [x2 - 8 * k * s2, y - 1]], { c, w: 2, o }); } if (s) g.text(s, [(x1 + x2) / 2, y - h], { c, size, mono, dy, o: o * during(upto, 0.5, 1) }); };
/** The number circle: 2^w patterns clockwise from the top. */
export const wheel = (cx, cy, r, n) => (k, d = 0) => { const a = (2 * Math.PI * k) / n; return [cx + (r + d) * Math.sin(a), cy - (r + d) * Math.cos(a)]; };
export const arc = (g, at, k1, k2, d, o = {}) => { const n = Math.max(2, Math.ceil(Math.abs(k2 - k1) * 6)); g.line(range(n + 1, (i) => at(mix(k1, k2, i / n), d)), { w: 4, ...o }); };
/** Counts from a to b as a whole number while t runs. */
export const step = (a, b, t) => Math.round(mix(a, b, t));
