// Shared tools for the networking lessons. The stage is measured in pixels, 400 across and 300 down.
import { clamp, mix } from '../stage.js';
export const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
export const lesson = (n, title, beats, controls, draw, more = {}) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more }; };
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
export const upto = (n) => Array.from({ length: n }, (_, i) => i);
export const total = (l) => l.reduce((a, b) => a + b, 0);
export const comma = (x) => Math.round(x).toLocaleString('en-GB');
export const dp = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d);
/** The place a fraction t of the way along a line of points. */
export const along = (pts, t) => { const d = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let s = clamp(t) * total(d), i = 0; while (i < d.length - 1 && s > d[i]) s -= d[i++]; return mix(pts[i], pts[i + 1], d[i] ? s / d[i] : 0); };
/** A labelled box round a centre point. */
export const box = (g, p, w, t, s = '', { size = 12, textc = 'ink', ...o } = {}) => { g.rect(p[0] - w / 2, p[1] - t / 2, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, p, { size, c: textc, o: o.o ?? 1 }); };
/** A packet part way along a path. Nothing before it leaves or after it lands. */
export const fly = (g, pts, t, s = '', { w = 26, t: tall = 16, ...o } = {}) => { if (t > 0 && t < 1) box(g, along(pts, t), w, tall, s, { c: 'yellow', fill: 0.85, textc: 'back', w: 0, ...o }); };
/** How far a trip in beat i has got. It pauses just short of landing, so a still shows it, and is over once the next beat begins. */
export const trip = (at, i, next, stop = 0.88) => (next && at(next) > 0 ? 1 : at(i) * stop);
export const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
export const cross = (g, p, r, o) => { g.line([[p[0] - r, p[1] - r], [p[0] + r, p[1] + r]], o); g.line([[p[0] - r, p[1] + r], [p[0] + r, p[1] - r]], o); };
