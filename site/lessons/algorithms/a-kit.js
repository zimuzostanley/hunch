// What the lessons of chapters 1 to 21 share. The stage is measured in pixels, 400 across and 300 down.
import { clamp, during, ease, mix } from '../stage.js';
export { clamp, during, ease, mix } from '../stage.js';
export { seeded, shuffle } from '../../books/kit.js';

/** One lesson. A beat is its words, or [words, seconds of movement]. The last beat, where the hands take over, fades in; `fade` lists the beats that do. */
export const film = (title, beats, controls, draw, more = {}) => ({ title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, ...more, draw(g, at, v) { draw(g, at, v); for (const i of more.fade ?? [beats.length - 1]) { const t = during(at(i), 0, 0.6), later = i + 1 < beats.length && at(i + 1) > 0; if (at(i) > 0 && t < 1 && !later) g.rect(0, 0, 400, 300, { c: 'back', fill: 1, w: 0, o: 1 - t }); } } });
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
export const upto = (n) => Array.from({ length: Math.max(0, Math.floor(n)) }, (_, i) => i);
export const total = (l) => l.reduce((a, b) => a + b, 0);
export const comma = (x) => Math.round(x).toLocaleString('en-GB');
export const dp = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('-', '−');
export const pow = (b, e) => b + [...String(e)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');
export const lg = Math.log2;
/** Item i of n within one progress t: each starts as the one before ends. */
export const step = (t, i, n) => during(t, i / n, (i + 1) / n);
/** How many of n stages have been reached at progress t, from 0 to n. */
export const stage = (t, n) => Math.min(n, Math.floor(t * n + 1e-6));
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
export const mid = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
export const right = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'right', ...o });
/** Fades out over the first part of a later beat. */
export const gone = (t, till = 0.3) => 1 - during(t, 0, till);
/** A labelled box round a centre point. */
export const box = (g, x, y, w, t, s = '', { size = 13, textc = 'ink', ...o } = {}) => { g.rect(x - w / 2, y - t / 2, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, [x, y], { size, c: textc, o: o.o ?? 1 }); };
/** A row of cells with their top left corner at x, y. look(i) gives each cell's colour, fill and so on. */
export const row = (g, vals, x, y, { w = 34, t = 30, size = 14, o = 1, c = 'blue', look, gap = 3 } = {}) => vals.forEach((v, i) => { const e = { c, o, fill: 0.18, w: 1.5, ...(look?.(i) ?? {}) }; if (e.o <= 0) return; const { dx = 0, dy = 0, textc = 'ink', ...pen } = e; g.rect(x + i * w + gap / 2 + dx, y + dy, w - gap, t, pen); if (v !== '' && v !== null && v !== undefined) g.text(v, [x + i * w + w / 2 + dx, y + t / 2 + dy], { size, c: textc, o: e.o, bold: e.bold }); });
/** Pseudocode, with the line `on` lit up. */
export const code = (g, lines, x, y, { size = 12, on = -1, o = 1, gap = 17, c = 'soft' } = {}) => lines.forEach((l, i) => { const lit = Array.isArray(on) ? on.includes(i) : on === i; if (lit) g.rect(x - 5, y + i * gap - gap / 2, Math.max(...lines.map((q) => q.length)) * size * 0.6 + 10, gap, { c: 'yellow', w: 0, fill: 0.22, o }); g.text(l, [x, y + i * gap], { size, mono: true, align: 'left', c: lit ? 'yellow' : c, o }); });
/** An arrow between two discs of radius r, touching neither. */
export const link = (g, a, b, { r = 14, ...o } = {}) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [((b[0] - a[0]) * r) / d, ((b[1] - a[1]) * r) / d]; g.arrow([a[0] + u[0], a[1] + u[1]], [b[0] - u[0], b[1] - u[1]], { w: 2, ...o }); };
/** A small triangle pointing down (or up) at x, y, with a name. */
export const mark = (g, x, y, name = '', { up = false, c = 'yellow', o = 1, size = 13 } = {}) => { const s = up ? 1 : -1; g.poly([[x, y], [x - 5, y + 9 * s], [x + 5, y + 9 * s]], { c, fill: 1, w: 0, o }); if (name) g.text(name, [x, y + 19 * s], { size, c, o, bold: true }); };
/** A curved line from a to b, bowed by h pixels (negative bows upwards). */
export const bow = (g, a, b, h, o = {}) => g.line(upto(25).map((i) => { const t = i / 24; return [mix(a[0], b[0], t), mix(a[1], b[1], t) + 4 * h * t * (1 - t)]; }), o);

// ---------- Trees as { k, l, r }.
export const put = (t, k) => { if (!t) return { k, l: null, r: null }; const c = { ...t }; if (k < t.k) c.l = put(t.l, k); else c.r = put(t.r, k); return c; };
export const grow = (keys) => keys.reduce(put, null);
export const size = (t) => (t ? 1 + size(t.l) + size(t.r) : 0);
export const height = (t) => (t ? 1 + Math.max(height(t.l), height(t.r)) : -1);
/** Places every node by its rank in order, so the drawing is also the sorted list. Returns { key: [x, y] }. */
export const placed = (t, { x = 200, y = 40, w = 340, dy = 46 } = {}) => { const n = size(t), at = {}; let i = 0; const go = (q, d) => { if (!q) return; go(q.l, d + 1); at[q.k] = [n > 1 ? x - w / 2 + (w * i++) / (n - 1) : x, y + d * dy]; go(q.r, d + 1); }; go(t, 0); return at; };
/** Draws a tree from positions. look(k) gives a node's colour, opacity and name. */
export const tree = (g, t, at, { r = 13, look, o = 1, edge = 'soft' } = {}) => { const all = []; const go = (q, p) => { if (!q) return; all.push([q, p]); go(q.l, q); go(q.r, q); }; go(t, null); for (const [q, p] of all) if (p) { const e = look?.(q.k) ?? {}; g.line([at[p.k], at[q.k]], { c: e.edge ?? edge, w: e.edge ? 3 : 1.8, o: o * Math.min(e.o ?? 1, look?.(p.k)?.o ?? 1) }); } for (const [q] of all) { const e = { c: 'blue', fill: true, ...(look?.(q.k) ?? {}) }; g.node(e.name ?? q.k, at[q.k], { r, size: 12, ...e, o: o * (e.o ?? 1) }); } };
/** A complete binary tree of n slots, 1-based: where slot i sits. */
export const slot = (i, { x = 200, y = 40, w = 360, dy = 46 } = {}) => { const d = Math.floor(lg(i) + 1e-9), k = i - 2 ** d; return [x - w / 2 + (w * (k + 0.5)) / 2 ** d, y + d * dy]; };

// ---------- Plots.
/** A plot area: X and Y turn values into pixels, xm and ym are the largest values shown. */
export const frame = (x, y, w, h, xm, ym) => ({ x, y, w, h, xm, ym, X: (v) => x + (w * v) / xm, Y: (v) => y + h - (h * v) / ym });
export const axes = (g, F, xs = 'n', ys = '', { o = 1, xt = [], yt = [], xn = (v) => comma(v), yn = (v) => comma(v) } = {}) => { g.line([[F.x, F.y - 6], [F.x, F.y + F.h], [F.x + F.w + 6, F.y + F.h]], { c: 'soft', w: 1.5, o }); words(g, xs, Math.min(F.x + F.w + 11, 398 - xs.length * 7), F.y + F.h, { size: 12, c: 'soft', o }); if (ys) words(g, ys, F.x + 6, F.y - 6, { size: 12, c: 'soft', o }); xt.forEach((v) => { g.line([[F.X(v), F.y + F.h], [F.X(v), F.y + F.h + 4]], { c: 'soft', w: 1.5, o }); mid(g, xn(v), F.X(v), F.y + F.h + 14, { size: 12, c: 'soft', o }); }); yt.forEach((v) => { g.line([[F.x - 4, F.Y(v)], [F.x, F.Y(v)]], { c: 'soft', w: 1.5, o }); right(g, yn(v), F.x - 7, F.Y(v), { size: 12, c: 'soft', o }); }); };
/** The graph of f over the plot, cut off cleanly where it leaves the area. */
export const curve = (g, F, f, { from = 0, to = F.xm, n = 160, upto: u = 1, ...o } = {}) => { let run = []; const flush = () => { if (run.length > 1) g.line(run, { w: 3, ...o }); run = []; }, end = from + (to - from) * u; let last = null; if (u <= 0) return; for (let i = 0; i <= n; i++) { const x = from + ((end - from) * i) / n, y = f(x), ok = y >= 0 && y <= F.ym; if (ok) { if (!run.length && last && Number.isFinite(last[1])) { const lim = last[1] > F.ym ? F.ym : 0, s = (lim - last[1]) / (y - last[1]); run.push([F.X(mix(last[0], x, s)), F.Y(lim)]); } run.push([F.X(x), F.Y(y)]); } else if (run.length) { const lim = y > F.ym ? F.ym : 0; if (Number.isFinite(y) && last) { const s = (lim - last[1]) / (y - last[1]); run.push([F.X(mix(last[0], x, s)), F.Y(lim)]); } flush(); } last = [x, y]; } flush(); };
