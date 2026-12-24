// Drawing helpers for the deep learning lessons. The stage is measured in pixels: 400 across, 300 down.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((x, y) => x + y, 0), rnd = (x, d = 2) => Math.round(x * 10 ** d) / 10 ** d || 0;
/** A number as the stage shows it: a true minus sign, d places. */
export const F = (x, d = 2) => { const s = rnd(x, d).toFixed(d).replace('-', '−'); return s; }, N = (x, d = 2) => String(rnd(x, d)).replace('-', '−'), K = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
export const softmax = (o) => { const m = Math.max(...o), e = o.map((x) => Math.exp(x - m)), z = sum(e); return e.map((x) => x / z); }, sigmoid = (x) => 1 / (1 + Math.exp(-x)), relu = (x) => Math.max(0, x);
/** Repeatable noise for pictures. */
export const noise = (seed) => { let x = (seed * 48271 + 11) % 2147483647 || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647; }, gauss = (u) => Math.sqrt(-2 * Math.log(u() + 1e-9)) * Math.cos(2 * Math.PI * u());
/** A maker of lessons that fills L. The last beat hands over the sliders. */
export const film = (L) => (n, title, beats, controls, draw) => {
  L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls,
    draw(g, at, now) { const last = beats.length - 1, t = at(last), k = controls[0]; let v = now;
      /** While the last words are read, the first slider goes out and comes back, to show what it does. */
      if (t > 0 && t < 1) { const from = now[k.id], to = k.max - from > from - k.min ? mix(from, k.max, 0.7) : mix(from, k.min, 0.7), x = mix(from, to, Math.sin(Math.PI * t)); v = { ...now, [k.id]: rnd(k.min + Math.round((x - k.min) / k.step) * k.step, 6) }; }
      draw(g, at, v, {
      /** 1 from beat i until beat j begins (or for good). */
      on: (i, j) => during(at(i), 0, 0.5) * (j === undefined || j > last ? 1 : 1 - during(at(j), 0, 0.35)), end: at(last), hand: at(last) > 0,
    }); } };
};
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, c: 'soft', ...o }), code = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 14, mono: true, ...o }), tex = (g, s, x, y, o = {}) => g.tex(s, [x, y], o);
export const left = { align: 'left' }, right = { align: 'right' };
export const box = (g, s, x, y, w, h, { size = 14, textc = 'ink', mono = true, bold, dy = 0, ...o } = {}) => { if ((o.o ?? 1) <= 0) return; g.rect(x, y, w, h, { fill: 0.18, w: 1.5, c: 'soft', ...o }); if (s !== '' && s !== null && s !== undefined) g.text(s, [x + w / 2, y + h / 2], { size, mono, bold, c: textc, dy, o: o.o ?? 1 }); };
/** A matrix of numbers, blue for positive and red for negative, darker for larger. each(i, j) may change a cell. */
export const cells = (g, M, x, y, { w = 30, h = w, size = 13, d = 2, max, each, o = 1, show = true, fmt = (v) => N(v, d) } = {}) => { const top = max ?? Math.max(1e-9, ...M.flat().map((v) => Math.abs(v))); M.forEach((row, i) => row.forEach((v, j) => { const e = { c: v < 0 ? 'red' : 'blue', v, o, ...(each?.(i, j, v) ?? {}) }; box(g, show ? (typeof e.v === 'number' ? fmt(e.v) : e.v) : '', x + j * w + 1, y + i * h + 1, w - 2, h - 2, { c: e.c, fill: e.fill ?? 0.08 + 0.5 * Math.min(1, Math.abs(v) / top), size, o: e.o, bold: e.bold, textc: e.textc }); })); };
/** Upright bars with a value above and a name below. */
export const bars = (g, vals, x, y, { w = 40, gap = 10, scale = 100, c = 'blue', d = 2, names, o = 1, each, value = true } = {}) => vals.forEach((v, i) => { const e = { c, o, ...(each?.(i, v) ?? {}) }, X = x + i * (w + gap), H = v * scale; if (Math.abs(H) > 0.3) g.rect(X, v < 0 ? y : y - H, w, Math.abs(H), { c: e.c, w: 0, fill: 0.75, o: e.o }); if (value) words(g, F(v, d), X + w / 2, v < 0 ? y - H + 10 : y - H - 10, { c: 'ink', o: e.o, size: 12 }); if (names) words(g, names[i], X + w / 2, v < 0 ? y - 10 : y + 12, { o: e.o, size: 12 }); });
/** Axes in a rectangle, with a drawing in its own units. Names stand outside the frame. */
export const chart = (g, [x, y, w, h], view, draw, { o = 1, xname, yname, zero = true } = {}) => { if (o <= 0) return; g.panel([x, y, w, h], view, (p) => { if (zero && view[2] < 0 && view[3] > 0) p.line([[view[0], 0], [view[1], 0]], { c: 'soft', w: 1, o: o * 0.7 }); draw(p); }); g.line([[x, y], [x, y + h], [x + w, y + h]], { c: 'soft', w: 1.5, o }); if (xname) words(g, xname, x + w / 2, y + h + 13, { size: 12, o }); if (yname) words(g, yname, x + 4, y - 9, { size: 12, o, ...left }); };
/** Where the nodes of a layered network stand: at(layer, i). */
export const layout = (sizes, [x, y, w, h], gap = 44) => (l, i) => [sizes.length < 2 ? x + w / 2 : x + (w * l) / (sizes.length - 1), y + h / 2 + (i - (sizes[l] - 1) / 2) * Math.min(gap, h / Math.max(1, sizes[l] - 0.4))];
/** A layered network. edge(l, i, j) and node(l, i) may give options; name(l, i) the words in a node. */
export const net = (g, sizes, frame, { o = 1, r = 12, edge, node, name, upto = 1, gap } = {}) => { const at = layout(sizes, frame, gap), L = sizes.length - 1; for (let l = 0; l < L; l++) for (let i = 0; i < sizes[l]; i++) for (let j = 0; j < sizes[l + 1]; j++) g.line([at(l, i), at(l + 1, j)], { c: 'faint', w: 1.5, o, upto: during(upto, l / (L + 1), (l + 1) / (L + 1)), ...(edge?.(l, i, j) ?? {}) }); sizes.forEach((n, l) => range(n).forEach((i) => { const q = during(upto, l / (L + 1), (l + 0.7) / (L + 1)); g.node(name?.(l, i) ?? '', at(l, i), { r, c: ['blue', 'green', 'yellow', 'pink'][l === L ? 2 : Math.min(l, 1)], o: o * q, size: 11, ...(node?.(l, i) ?? {}) }); })); return at; };
/** A curly line under or over a span, with a word. */
export const brace = (g, x1, x2, y, s, { up, c = 'yellow', o = 1, size = 13, dy = 13 } = {}) => { const d = up ? -6 : 6; g.line([[x1, y], [x1, y + d], [x2, y + d], [x2, y]], { c, w: 1.5, o }); if (s) g.text(s, [(x1 + x2) / 2, y + d], { c, size, o, dy: up ? -dy : dy }); };
/** An arrow that bends sideways by d. */
export const bend = (g, a, b, d, { c = 'yellow', w = 2, o = 1, upto = 1 } = {}) => { const n = 20, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(b[1] - a[1]) / L, (a[0] - b[0]) / L], P = (t) => [mix(a[0], b[0], t) + u[0] * d * Math.sin(Math.PI * t), mix(a[1], b[1], t) + u[1] * d * Math.sin(Math.PI * t)]; if (o <= 0 || upto <= 0) return; g.line(range(n + 1, (i) => P(i / n)), { c, w, o, upto }); if (upto > 0.95) { const p = P(1), q = P(0.9), r = Math.atan2(p[1] - q[1], p[0] - q[0]); g.line([[p[0] - 8 * Math.cos(r - 0.45), p[1] - 8 * Math.sin(r - 0.45)], p, [p[0] - 8 * Math.cos(r + 0.45), p[1] - 8 * Math.sin(r + 0.45)]], { c, w, o }); } };
/** A picture as squares: values from 0 to 1. */
export const image = (g, M, x, y, s, { o = 1, c = 'ink', each } = {}) => M.forEach((row, i) => row.forEach((v, j) => { const e = { c, o, v, ...(each?.(i, j) ?? {}) }; g.rect(x + j * s, y + i * s, s, s, { c: 'faint', w: 1, fill: 0.15, o: e.o }); if (Math.abs(e.v) > 0.01) g.rect(x + j * s + 0.5, y + i * s + 0.5, s - 1, s - 1, { c: e.v < 0 ? 'red' : e.c, w: 0, fill: Math.min(1, Math.abs(e.v)) * 0.85, o: e.o }); }));
/** Counts from a to b as a whole number while t runs. */
export const step = (a, b, t) => Math.round(mix(a, b, t));
