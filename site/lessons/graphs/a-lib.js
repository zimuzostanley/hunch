// What the lessons of chapters 1 to 21 share: one call draws a whole graph, styled vertex by vertex and edge by edge.
import { mix } from '../stage.js';
import { arrow, beside, bend, between, curve, far, link, node, say } from './lib.js';
export * from './lib.js';
export { during, mix, clamp } from '../stage.js';

const shade = (x, o) => ({ ...x, o: (x.o ?? 1) * o });
/** P: { name: [x, y] }, E: [[a, b, weight?], ...]. edge(e, i) and vertex(v) give styles; label(e, i) a text beside the edge; bends[i] a sideways bend in pixels. */
export function web(g, P, E, { directed, edge = () => ({}), vertex = () => ({}), label, bends = {}, r = 13, o = 1, off = 11, by = {}, at = {} } = {}) {
  E.forEach((e, i) => { const s = shade(edge(e, i) ?? {}, o), a = P[e[0]], b = P[e[1]]; if (s.o <= 0) return;
    if (bends[i]) { const Q = bend(a, b, bends[i]), k = Math.min(9, Math.round(((r + 2) / far(a, b)) * 24)), mid = Q.slice(directed ? k : 0, directed ? 25 - k : 25); g.line(mid, { c: 'soft', w: 2, ...s }); if (directed && (s.upto ?? 1) > 0.98) g.arrow(mid.at(-4), mid.at(-1), { c: 'soft', w: 2, ...s, upto: 1, dash: false }); }
    else if (directed) arrow(g, a, b, { r: r + 2, ...s }); else link(g, a, b, s); });
  if (label) E.forEach((e, i) => { const t = label(e, i); if (t === null || t === undefined || t === '') return; const L = typeof t === 'object' ? t : { s: t }, a = P[e[0]], b = P[e[1]], h = by[i] ?? off; beside(g, L.s, a, b, { by: (bends[i] ?? 0) + (bends[i] < 0 ? -Math.abs(h) : h), at: at[i] ?? 0.5, c: 'soft', size: 13, ...L, o: (L.o ?? 1) * o }); });
  if (vertex) for (const v in P) { const s = shade(vertex(v) ?? {}, o); node(g, s.name ?? v, P[v], { r, ...s }); }
}
/** The value of a slider in the last beat: it runs from where the lesson had got to, to where the slider stands. */
export const roll = (from, to, t) => (t >= 1 ? to : Math.round(from + (to - from) * t));
/** Two edges closing on each other, or anything else that needs the point part of the way along. */
export const along = (P, e, t) => mix(P[e[0]], P[e[1]], t);
/** Words at the left, words at the right, of one line. */
export const left = (g, s, x, y, o = {}) => say(g, s, x, y, { align: 'left', ...o });
export const right = (g, s, x, y, o = {}) => say(g, s, x, y, { align: 'right', ...o });
/** A soft blob round some points: a capsule for two, a hull otherwise. */
export function blob(g, pts, o = {}) {
  const R = o.r ?? 22, all = pts.flatMap(([x, y]) => Array.from({ length: 16 }, (_, i) => [x + R * Math.cos((i * Math.PI) / 8), y + R * Math.sin((i * Math.PI) / 8)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const half = (L) => { const h = []; for (const p of L) { while (h.length > 1 && (h.at(-1)[0] - h.at(-2)[0]) * (p[1] - h.at(-2)[1]) - (h.at(-1)[1] - h.at(-2)[1]) * (p[0] - h.at(-2)[0]) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  g.poly([...half(all), ...half([...all].reverse())], { c: 'blue', fill: 0.14, w: 1.5, ...o });
}
/** A row of small boxes with text: items, top left corner, box width and height. */
export const row = (g, items, x, y, w, t, each = () => ({}), size = 13) => items.forEach((s, i) => { const e = each(i) ?? {}; if ((e.o ?? 1) <= 0) return; g.rect(x + i * w, y, w - 2, t, { c: 'soft', fill: 0.12, w: 1.2, ...e }); if (s !== '' && s !== null && s !== undefined) g.text(String(s), [x + i * w + (w - 2) / 2, y + t / 2], { size, c: e.textc ?? 'ink', o: e.texto ?? e.o ?? 1 }); });
export { between, curve };
