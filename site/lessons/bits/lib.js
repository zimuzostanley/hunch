// Drawing helpers for the "Binary, hex and memory" lessons. The stage is measured in pixels: 400 across, 300 down.
import { clamp, during, ease, mix, inkOn } from '../stage.js';
import { mark } from '../../books/bits/mark.js';
export { clamp, during, ease, mix };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i));
export const raw = (n, w = 0) => BigInt(n).toString(16).padStart(w, '0'), low = (n, w = 0) => `0x${raw(n, w)}`, hex = (n, w = 0) => `0x${raw(n, w).toUpperCase()}`, D = (n) => Number(n).toString(16).toUpperCase();
export const bits = (n, w) => BigInt(n).toString(2).padStart(w, '0'), minus = (n) => String(n).replace('-', '−'), group = (s, k = 4) => { const o = []; for (let i = s.length; i > 0; i -= k) o.unshift(s.slice(Math.max(0, i - k), i)); return o.join(' '); };
/** A maker of lessons that fills L. A beat is its words, or [words, seconds of movement]. The last beat hands over the sliders. */
export const film = (L) => (n, title, beats, controls, draw) => {
  L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: mark(b[0]), move: b[1] } : { say: mark(b) })), controls,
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
export const box = (g, s, x, y, w, h, { size = 15, mono = true, bold, dy = 0, ...o } = {}) => { const textc = o.textc ?? inkOn(o.c ?? 'soft', o.fill ?? 0.18); if ((o.o ?? 1) <= 0) return; g.rect(x, y, w, h, { fill: 0.18, w: 1.5, c: 'soft', ...o }); if (s !== '' && s !== null && s !== undefined) g.text(s, [x + w / 2, y + h / 2], { size, mono, bold, c: textc, dy, o: o.o ?? 1 }); };
/** Bits as a row of cells, ones lit. each(i) may move, recolour or fade one of them. */
export const bitRow = (g, s, x, y, { w = 22, h = 24, c = 'blue', size = 14, each, o = 1 } = {}) => [...s].forEach((b, i) => { if (b === ' ') return; const e = { c, x: x + i * w, y, o, b, ...(each?.(i, b) ?? {}) }; box(g, e.b, e.x + 1, e.y, w - 2, h, { c: e.b === '1' ? e.c : 'faint', textc: e.b === '1' ? 'ink' : 'soft', fill: e.b === '1' ? 0.4 : 0.12, size, o: e.o }); });
/** A curly line under or over a span, with a word. */
export const brace = (g, x1, x2, y, s, { up, c = 'yellow', o = 1, size = 13, mono, dy = 13 } = {}) => { const d = up ? -6 : 6; g.line([[x1, y], [x1, y + d], [x2, y + d], [x2, y]], { c, w: 1.5, o }); if (s !== '') g.text(s, [(x1 + x2) / 2, y + d], { c, size, mono, o, dy: up ? -dy : dy }); };
/** An arc that hops from x1 to x2 above y. */
export const hop = (g, x1, x2, y, h, s, { c = 'yellow', upto = 1, o = 1, size = 13, mono = true, dy = -11 } = {}) => { const n = 24, pts = range(n + 1, (i) => [mix(x1, x2, i / n), y - h * Math.sin((Math.PI * i) / n)]); g.line(pts, { c, w: 2, o, upto }); if (upto > 0.97) { const s2 = Math.sign(x2 - x1), k = Math.min(1, Math.abs(x2 - x1) / 14); g.line([[x2 - 5 * k * s2, y - 7 * k], [x2, y], [x2 - 8 * k * s2, y - 1]], { c, w: 2, o }); } if (s) g.text(s, [(x1 + x2) / 2, y - h], { c, size, mono, dy, o: o * during(upto, 0.5, 1) }); };
export const hh = (n, k = 2) => Number(n).toString(16).padStart(k, '0'), chr = (x) => (x > 31 && x < 127 ? String.fromCharCode(x) : '.'), txt = (s) => [...s].map((c) => c.charCodeAt(0));
/** Colours for some bytes: tint([[4, 8, 'red']]) gives (i) => 'red' for 4 to 7. */
export const tint = (spans, rest) => (i) => { for (const [a, b, c] of spans) if (i >= a && i < b) return c; return rest; };
/** Rows of xxd -c 8 as text at size px, each byte coloured by hi(i), with a background where hi gives a colour. Returns where byte i is. */
export const dump = (g, bytes, x, y, { size = 14, at = 0, w = 8, gap = 26, hi = () => null, o = 1, row = () => 1, texts = 1, labels = 'soft', g1 } = {}) => {
  const cw = size * 0.6, X = (i) => x + cw * (w + 2 + 2 * (i % 8) + (g1 ? i % 8 : (i % 8) >> 1) + 1), Y = (i) => y + gap * Math.floor(i / 8), end = x + cw * (w + 2 + 16 + (g1 ? 8 : 4) + 1);
  for (let i = 0; i < bytes.length; i++) { const v = o * row(i >> 3); if (v <= 0.02) { i |= 7; continue; } if (i % 8 === 0) g.text(`${hh(at + i, w)}:`, [x, Y(i)], { size, mono: true, align: 'left', c: labels, o: v }); const c = hi(i); if (c) g.rect(X(i) - cw, Y(i) - size * 0.62, 2 * cw, size * 1.24, { c, w: 0, fill: 0.35, o: v }); g.text(hh(bytes[i]), [X(i), Y(i)], { size, mono: true, c: c ?? 'ink', bold: Boolean(c), o: v }); }
  for (let j = 0; j < bytes.length; j += 8) { const v = o * row(j >> 3) * texts; if (v > 0.02) g.text(bytes.slice(j, j + 8).map(chr).join(''), [end, Y(j)], { size, mono: true, align: 'left', c: 'green', o: v }); }
  return { X, Y, cw, end };
};
/** An arrow that bends: from a point to a point, bulging sideways by d. */
export const bend = (g, a, b, d, { c = 'yellow', w = 2, o = 1, upto = 1 } = {}) => { const n = 20, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[1] - a[1]) / L, (a[0] - b[0]) / L], P = (t) => [mix(a[0], b[0], t) + u[0] * d * Math.sin(Math.PI * t), mix(a[1], b[1], t) + u[1] * d * Math.sin(Math.PI * t)]; if (o <= 0 || upto <= 0) return; g.line(range(n + 1, (i) => P(i / n)), { c, w, o, upto }); if (upto > 0.95) { const p = P(1), q = P(0.9), r = Math.atan2(p[1] - q[1], p[0] - q[0]); g.line([[p[0] - 8 * Math.cos(r - 0.45), p[1] - 8 * Math.sin(r - 0.45)], p, [p[0] - 8 * Math.cos(r + 0.45), p[1] - 8 * Math.sin(r + 0.45)]], { c, w, o }); } };
/** The number circle: 2^w patterns clockwise from the top. */
export const wheel = (cx, cy, r, n) => (k, d = 0) => { const a = (2 * Math.PI * k) / n; return [cx + (r + d) * Math.sin(a), cy - (r + d) * Math.cos(a)]; };
export const arc = (g, at, k1, k2, d, o = {}) => { const n = Math.max(2, Math.ceil(Math.abs(k2 - k1) * 6)); g.line(range(n + 1, (i) => at(mix(k1, k2, i / n), d)), { w: 4, ...o }); };
/** Counts from a to b as a whole number while t runs. */
export const step = (a, b, t) => Math.round(mix(a, b, t));
