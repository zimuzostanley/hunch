// Extra tools for the third pass: tables of numbers that animate, and pictures in space.
import { by, hud, see } from './lib.js';

const say = (x) => (typeof x === 'string' ? x.replace(/^-(?=\d)/, '−') : (Math.abs(x - Math.round(x)) < 0.005 ? String(Math.round(x) + 0) : x.toFixed(Math.abs(x) >= 100 ? 0 : 1)).replace('-', '−'));
/** A table of numbers in stage pixels, with brackets. each(i, j) gives { c, o, fill } for a cell; bar draws a line before that column. Returns the centre of a cell. */
export const sheet = (g, A, x, y, { w = 34, t = 26, size = 15, each, o = 1, bar, c = 'ink' } = {}) => {
  hud(g); const m = A.length, n = A[0].length, W = n * w, H = m * t; if (o > 0) {
    A.forEach((row, i) => row.forEach((v, j) => { const e = each?.(i, j) ?? {}, q = o * (e.o ?? 1); if (e.fill) g.rect(x + j * w + 2, y + i * t + 2, w - 4, t - 4, { c: e.fill, w: 0, fill: e.deep ?? 0.32, o: q }); if (v !== '' && v !== null) g.text(say(v), [x + j * w + w / 2, y + i * t + t / 2], { size, c: e.c ?? c, o: q }); }));
    for (const [p, d] of [[x - 3, 6], [x + W + 3, -6]]) g.line([[p + d, y], [p, y], [p, y + H], [p + d, y + H]], { c: 'soft', w: 1.5, o }); if (bar !== undefined) g.line([[x + bar * w, y + 3], [x + bar * w, y + H - 3]], { c: 'soft', w: 1.2, o });
  } return (i, j) => [x + j * w + w / 2, y + i * t + t / 2]; };
/** Row operation: row i minus k times row j, done a fraction s of the way. */
export const lower = (A, i, j, k, s = 1) => A.map((row, a) => (a === i ? row.map((x, b) => x - s * k * A[j][b]) : row));
export const mulM = (A, B) => A.map((row) => B[0].map((_, j) => row.reduce((s, x, k) => s + x * B[k][j], 0)));
export const flip = (A) => A[0].map((_, j) => A.map((row) => row[j]));
export const add3 = (p, q) => p.map((x, i) => x + q[i]), by3 = (k, p) => p.map((x) => k * x), dot3 = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0), cross3 = ([a, b, c], [d, e, f]) => [b * f - c * e, c * d - a * f, a * e - b * d], unit3 = (p) => by3(1 / (Math.hypot(...p) || 1), p);
/** Space seen from the side. Everything takes points [x, y, z]; T turns the view, tilt looks from higher up. */
export const space = (g, T = 25, tilt = 0.38) => { const S = (p) => see(p, T, tilt); return {
  at: S, line: (ps, o) => g.line(ps.map(S), o), arrow: (p, q, o) => g.arrow(S(p), S(q), o), dot: (p, o) => g.dot(S(p), o), poly: (ps, o) => g.poly(ps.map(S), o), tex: (s, p, o) => g.tex(s, S(p), o), text: (s, p, o) => g.text(s, S(p), o),
  /** A piece of the plane through p along u and v, with a few lines on it. */
  sheet(u, v, { p = [0, 0, 0], k = 1, n = 2, c = 'blue', o = 1, fill = 0.14, w = 1, lines = 0.35 } = {}) { if (o <= 0) return; const q = (a, b) => S(p.map((x, i) => x + a * u[i] + b * v[i])); g.poly([q(-k, -k), q(k, -k), q(k, k), q(-k, k)], { c, fill, o, w }); for (let i = -n + 1; i < n; i++) { g.line([q((i * k) / n, -k), q((i * k) / n, k)], { c, o: lines * o, w: 1 }); g.line([q(-k, (i * k) / n), q(k, (i * k) / n)], { c, o: lines * o, w: 1 }); } },
  /** The box on three edges from p. */
  box(a, b, c, { p = [0, 0, 0], c: col = 'yellow', o = 1, fill = 0.12, w = 1.5 } = {}) { if (o <= 0) return; const q = (i, j, k) => S(p.map((x, t) => x + i * a[t] + j * b[t] + k * c[t])); for (const f of [[[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], [[0, 0, 0], [0, 1, 0], [0, 1, 1], [0, 0, 1]], [[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]]]) g.poly(f.map((z) => q(...z)), { c: col, fill, o, w }); },
  /** The floor: a faint square grid at height 0. */
  floor(k = 2, o = 0.3) { for (let i = -k; i <= k; i++) { g.line([S([i, -k, 0]), S([i, k, 0])], { c: 'soft', w: 1, o }); g.line([S([-k, i, 0]), S([k, i, 0])], { c: 'soft', w: 1, o }); } } }; };
export const words = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { size: 14, align: 'left', ...o }); };
/** Visible while beat i runs up to the start of beat j, faded over the first part of j. */
export const during2 = (at, i, j) => at(i) * (1 - Math.min(1, 3 * at(j)));
export { by, say };
