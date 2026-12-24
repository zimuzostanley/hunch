// Drawing helpers for the statistics lessons. All of them work in stage pixels: call g.view(PIX, true) first.
import { range, total, during } from './kit.js';

export const pct = (p, d = 0) => `${(100 * p).toFixed(d)}%`.replace('-', '−');
/** Small words beside a picture. */
export const tag = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 12, c: 'soft', ...o });
/** A bold word in the picture. */
export const word = (g, s, x, y, c = 'ink', o = 1, e = {}) => { if (o > 0.01) g.text(String(s).replace(/-(?=\d)/g, '−'), [x, y], { size: 14, bold: true, c, o, ...e }); };
/** The graph of f from a to b on the scales X and Y. */
export const curve = (g, X, Y, f, a, b, o = {}) => { if (b > a) g.line(range(0, 140).map((i) => a + ((b - a) * i) / 140).map((x) => [X(x), Y(f(x))]), { w: 2.5, ...o }); };
/** The area between f and the base line, from a to b. */
export const wash = (g, X, Y, f, a, b, o = {}) => { if (b <= a || (o.o ?? 1) < 0.02) return; const n = Math.max(2, Math.ceil(Math.abs(X(b) - X(a)) / 2)); g.poly([[X(a), Y(0)], ...range(0, n).map((i) => a + ((b - a) * i) / n).map((x) => [X(x), Y(f(x))]), [X(b), Y(0)]], { w: 0, fill: 0.45, ...o }); };
/** How many values fall in each of n bins of the given width, starting at lo. */
export const counts = (xs, lo, step, n) => { const c = Array(n).fill(0); xs.forEach((x) => { const i = Math.floor((x - lo) / step + 1e-9); if (i >= 0 && i < n) c[i]++; }); return c; };
/** Bars standing on the line y. */
export const bars = (g, X, y, lo, step, hs, o = {}) => hs.forEach((h, i) => { if (h > 0.2) g.rect(X(lo + i * step) + 0.7, y - h, X(lo + step) - X(lo) - 1.4, h, { c: 'blue', w: 0, fill: 0.75, ...o, ...(o.each?.(i) ?? {}) }); });
/** The place of each value in a pile: [x, level], where values in one bin stand on each other. */
export const heap = (xs, step = 1) => { const n = new Map(); return xs.map((x) => { const k = Math.round(x / step); n.set(k, (n.get(k) ?? 0) + 1); return [k * step, n.get(k) - 1]; }); };
/** A table of words: rows of cells, with cell(i, j) giving colour and opacity. */
export const sheet = (g, x, y, w, t, rows, { size = 13, o = 1, cell, rule = true } = {}) => { const W = Array.isArray(w) ? w : rows[0].map(() => w), at = W.map((_, j) => x + total(W.slice(0, j)) + W[j] / 2); if (rule) g.line([[x, y + t], [x + total(W), y + t]], { c: 'soft', w: 1, o }); rows.forEach((r, i) => r.forEach((s, j) => { if (s !== '' && s !== null) { const e = cell?.(i, j) ?? {}; g.text(String(s).replace('-', '−'), [at[j], y + t * (i + 0.5)], { size, c: i ? 'ink' : 'soft', ...e, o: o * (e.o ?? 1) }); } })); };
/** Item i of n appears in its turn while t goes from 0 to 1. */
export const turn = (t, i, n, soft = 0.3) => during(t, (i / n) * (1 - soft), (i / n) * (1 - soft) + soft);
/** Axes in the corner of a plot: along the bottom from x0 to x1, up the left from y0 to y1. */
export const frame = (g, x0, x1, y0, y1, xl = '', yl = '', o = 1) => { g.line([[x0, y1], [x0, y0], [x1, y0]], { c: 'soft', w: 1.5, o }); if (xl) tag(g, xl, x1, y0 + 14, { align: 'right', o }); if (yl) tag(g, yl, x0 + 6, y1 + 4, { align: 'left', o }); };
/** Least squares: [intercept, slope]. */
export const fit = (xs, ys) => { const n = xs.length, mx = total(xs) / n, my = total(ys) / n, b = total(xs.map((x, i) => (x - mx) * (ys[i] - my))) / total(xs.map((x) => (x - mx) ** 2)); return [my - b * mx, b]; };
export const corr = (xs, ys) => { const n = xs.length, mx = total(xs) / n, my = total(ys) / n, S = (f) => total(xs.map((x, i) => f(x - mx, ys[i] - my))); return S((a, b) => a * b) / Math.sqrt(S((a) => a * a) * S((_, b) => b * b)); };
