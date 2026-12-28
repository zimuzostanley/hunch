// Tools for the lessons of chapters 22 to 42. The stage is measured in pixels, 400 across and 300 down.
import { clamp, during, ease, mix, inkOn } from '../stage.js';
import { seeded, shuffle } from '../../books/kit.js';
export { clamp, during, ease, mix, seeded, shuffle };

/** One lesson as [key, lesson]. A beat is its words, or [words, seconds of movement]. */
export const lesson = (title, beats, controls, draw, more = {}) => ({ title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more });
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
export const upto = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
export const total = (l) => l.reduce((a, b) => a + b, 0);
export const comma = (x) => Math.round(x).toLocaleString('en-GB');
export const dp = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d).replace('-', '−');
export const lg = Math.log2;
/** Item i of n within one progress t: each starts as the one before ends. */
export const step = (t, i, n) => during(t, i / n, (i + 1) / n);
/** The last beat that has begun. */
export const now = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 14, align: 'left', ...o });
export const mid = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 14, ...o });
/** A labelled box round a centre point. */
export const box = (g, p, w, t, s = '', { size = 14, textc, ...o } = {}) => { textc ??= inkOn(o.c, o.fill); g.rect(p[0] - w / 2, p[1] - t / 2, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, p, { size, c: textc, o: o.o ?? 1 }); };
/** A line or an arrow between two discs of radius r, touching neither. */
const ends = (a, b, r) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [((b[0] - a[0]) * r) / d, ((b[1] - a[1]) * r) / d]; return [[a[0] + u[0], a[1] + u[1]], [b[0] - u[0], b[1] - u[1]]]; };
export const link = (g, a, b, { r = 15, ...o } = {}) => g.arrow(...ends(a, b, r), { w: 2, ...o });
export const wire = (g, a, b, { r = 14, ...o } = {}) => g.line(ends(a, b, r), { w: 2, ...o });
/** A name on a dark plate, so that lines don't run through it. */
export const plate = (g, s, x, y, { size = 14, w = String(s).length * size * 0.56 + 8, ...o } = {}) => { if ((o.o ?? 1) <= 0) return; g.rect(x - w / 2, y - size * 0.7, w, size * 1.4, { c: 'back', w: 0, fill: 0.94 * (o.o ?? 1) }); g.text(s, [x, y], { size, ...o }); };
/**
 * A graph. at gives each name its place, edges are [a, b, label]. edge(i, e) and node(name) return { c, o, w, dash, upto } and
 * { c, o, tag }; a tag is written beside the disc.
 */
export function net(g, at, edges, { directed, edge, node, r = 14, size = 13, o = 1, bend = 0.5 } = {}) {
  edges.forEach((e, i) => { const x = { c: 'soft', ...(edge?.(i, e) ?? {}) }, q = o * (x.o ?? 1), [a, b] = [at[e[0]], at[e[1]]]; if (q <= 0) return; (directed ? link : wire)(g, a, b, { r: r + 1, ...x, o: q });
    if (e[2] !== undefined && x.label !== '') { const t = x.at ?? bend; plate(g, x.label ?? String(e[2]).replace('-', '−'), mix(a[0], b[0], t), mix(a[1], b[1], t), { size, c: x.textc ?? (x.c === 'soft' ? 'ink' : x.c), o: q }); } });
  for (const [k, p] of Object.entries(at)) { const x = { c: 'soft', ...(node?.(k) ?? {}) }, q = o * (x.o ?? 1); g.node(x.name ?? k, p, { r, size, ...x, o: q }); if (x.tag !== undefined && x.tag !== '') { const [dx, dy] = x.off ?? [0, -(r + 10)]; plate(g, x.tag, p[0] + dx, p[1] + dy, { size: 13, c: x.tagc ?? x.c, o: q }); } }
}
