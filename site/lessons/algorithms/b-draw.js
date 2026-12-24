// Pictures shared by the lessons of chapters 36 to 42: the caption line, bars, plots on a flat map, and a matrix.
import { mid, mix, upto, words } from './b-lib.js';

/** The line at the bottom that says what one sees. */
export const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });
/** A bar with its name above it and its value behind it. */
export const bar = (g, name, y, w, value, { c = 'blue', t = 20, x = 24, o = 1 } = {}) => { words(g, name, x, y - t / 2 - 11, { size: 14, c, o }); g.rect(x, y - t / 2, Math.max(1, w), t, { c, fill: 0.45, w: 1, o }); if (value !== '') words(g, value, x + w + 8, y, { size: 14, o }); };
/** A flat map from numbers to the stage: X and Y give pixels. */
export const frame = (x0, x1, y0, y1, [L, R, T, B] = [36, 380, 24, 240]) => ({ X: (x) => L + ((x - x0) / (x1 - x0)) * (R - L), Y: (y) => B - ((y - y0) / (y1 - y0)) * (B - T), x0, x1, y0, y1, L, R, T, B });
export const axes = (g, F, x = '', y = '') => { g.line([[F.L, F.B], [F.R, F.B]], { c: 'soft', w: 1.5 }); g.line([[F.L, F.T], [F.L, F.B]], { c: 'soft', w: 1.5 }); if (x) words(g, x, F.R - 4, F.B + 13, { size: 14, c: 'soft', align: 'right' }); if (y) words(g, y, F.L + 6, F.T - 4, { size: 14, c: 'soft' }); };
/** The curve of f, only where it lies within the frame. */
export const curve = (g, F, f, o = {}, n = 90) => { let run = []; const flush = () => { if (run.length > 1) g.line(run, { c: 'blue', w: 3, ...o }); run = []; }; upto(n + 1).forEach((i) => { const x = mix(F.x0, F.x1, i / n), y = f(x); if (y > F.y1 || y < F.y0) flush(); else run.push([F.X(x), F.Y(y)]); }); flush(); };
export const sq = (x) => x * x;
