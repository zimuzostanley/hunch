// Small drawings that the third set of lessons shares. All positions are pixels on the 400 by 300 stage.
import { PIX, say, tour } from './tools.js';
export * from './tools.js';

/** Sets up a stage in pixels and returns the tools bound to it. */
export function stage(g) {
  g.view(PIX, true);
  const s = {
    say: (...a) => say(g, ...a),
    /** A horizontal axis from x0 to x1 at height y, with ticks [[x, label], ...]. */
    axis(x0, x1, y, ticks = [], o = 1) { g.line([[x0, y], [x1, y]], { c: 'soft', w: 1.5, o }); ticks.forEach(([x, t]) => say(g, t, x, y + 13, o, 'soft', 12, 'center')); },
    /** An upright axis from y0 (bottom) to y1, with ticks [[y, label], ...]. */
    up(x, y0, y1, ticks = [], o = 1) { g.line([[x, y0], [x, y1]], { c: 'soft', w: 1.5, o }); ticks.forEach(([y, t]) => say(g, t, x - 7, y, o, 'soft', 12, 'right')); },
    /** An upright bar that stands on base. */
    bar(x, base, w, h, c, o = 1, fill = 0.8) { if (h > 0) g.rect(x, base - h, w, h, { c, w: 0, fill, o }); },
    box(x, y, w, h, c, o = 1, fill = 0.2, lw = 1.5) { g.rect(x, y, w, h, { c, w: lw, fill, o }); },
    line(pts, c, o = 1, w = 2.5, more = {}) { g.line(pts, { c, w, o, ...more }); },
    dash(pts, c, o = 1, w = 2, more = {}) { g.line(pts, { c, w, o, dash: true, ...more }); },
    dot(x, y, c, o = 1, r = 5, ring = false) { g.dot([x, y], { c, r, o, ring }); },
    arrow(a, b, c, upto = 1, w = 2.5) { if (upto > 0.02) g.arrow(a, b, { c, w, upto, o: Math.min(1, upto * 4) }); },
    /** A curve y = f(x), x from a to b in its own units, placed by X and Y. */
    curve(f, a, b, X, Y, c, upto = 1, w = 3, more = {}) { if (upto > 0) g.line(Array.from({ length: 121 }, (_, i) => { const x = a + ((b - a) * i) / 120; return [X(x), Y(f(x))]; }).filter((p) => Number.isFinite(p[1]) && p[1] > 4 && p[1] < 296), { c, w, upto, ...more }); },
    /** The area under y = f(x) down to the level y0. */
    under(f, a, b, X, Y, y0, c, o = 1, fill = 0.35) { if (o <= 0 || b <= a) return; const n = 60, p = Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [X(x), Math.max(4, Y(f(x)))]; }); g.poly([[X(a), y0], ...p, [X(b), y0]], { c, w: 0, fill, o }); },
    /** A table of cells. cell(i, j) returns { t, c, fill, o, ink }. */
    grid(rows, cols, x, y, w, h, cell, o = 1) { for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const e = cell(i, j); if (!e) continue; const p = o * (e.o ?? 1); g.rect(x + j * w + 1.5, y + i * h + 1.5, w - 3, h - 3, { c: e.c ?? 'soft', w: 1.2, fill: e.fill ?? 0.15, o: p }); if (e.t !== undefined && e.t !== '') say(g, String(e.t), x + (j + 0.5) * w, y + (i + 0.5) * h, p, e.ink ?? 'ink', e.size ?? 13, 'center', Boolean(e.bold)); } },
    circle(x, y, r, c, o = 1, fill = 0.2, w = 2) { g.circle([x, y], r, { c, o, fill, w }); },
    tex(t, x, y, o = 1, c = 'ink', size = 15, align = 'left') { g.tex(t, [x, y], { size, align, c, o }); },
  };
  return s;
}
/** The value of a slider in the last beat; before it, the value the story uses. */
export const knob = (end, now, to, story) => (end > 0 ? tour(end, now, to) : story);
