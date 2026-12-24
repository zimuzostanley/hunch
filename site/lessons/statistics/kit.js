// Shared by the parts of the statistics lessons.
import { mix } from '../stage.js';
import { seeded } from '../../books/kit.js';
export { clamp, during, mix, ease } from '../stage.js';
export { seeded };

export const PIX = [0, 400, 300, 0];
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export const total = (xs) => xs.reduce((a, b) => a + b, 0), mean = (xs) => total(xs) / xs.length;
export const sdOf = (xs) => { const m = mean(xs); return Math.sqrt(total(xs.map((x) => (x - m) ** 2)) / (xs.length - 1)); };
export const sorted = (xs) => [...xs].sort((a, b) => a - b);
export const quant = (xs, p) => { const s = sorted(xs), h = (s.length - 1) * p, k = Math.min(s.length - 2, Math.floor(h)); return s.length < 2 ? s[0] : s[k] + (h - k) * (s[k + 1] - s[k]); };
const T2 = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d);
/** A number with d decimals and a true minus sign. */
export const fix = (x, d = 2) => T2(x, d).replace('-', '−');
/** A scale from [a, b] to [p, q]. */
export const to = (a, b, p, q) => (x) => p + ((x - a) / (b - a)) * (q - p);
export const normals = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r())); };
export const uniforms = (seed, n) => { const r = seeded(seed); return range(1, n).map(() => r()); };
export const bell = (x, m = 0, s = 1) => Math.exp(-((x - m) ** 2) / (2 * s * s)) / (s * Math.sqrt(2 * Math.PI));
export const Phi = (z) => { if (z < 0) return 1 - Phi(-z); let s = 0; const n = 160, h = z / n; for (let i = 0; i < n; i++) s += bell((i + 0.5) * h); return 0.5 + s * h; };
/** The z with area p to its left. */
/** Acklam's fraction, then two Newton steps against Phi. Lessons ask for hundreds of these in every frame. */
export const invPhi = (p) => {
  if (p <= 0 || p >= 1) return p <= 0 ? -8 : 8;
  const A = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], B = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572, 1], C = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], D = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416, 1], poly = (c, x) => c.reduce((s, k) => s * x + k, 0);
  const tail = (t) => { const q = Math.sqrt(-2 * Math.log(t)); return poly(C, q) / poly(D, q); }, q = p - 0.5;
  let x = p < 0.02425 ? tail(p) : p > 0.97575 ? -tail(1 - p) : (q * poly(A, q * q)) / poly(B, q * q);
  for (let i = 0; i < 2; i++) x -= (Phi(x) - p) / bell(x);
  return clampZ(x);
};
const clampZ = (x) => Math.min(8, Math.max(-8, x));
/** The share of a t distribution within c of zero, by adding up its density on a stretched axis. */
export const tShare = (c, df) => { const f = (a) => Math.cos(a) ** (df - 1), H = Math.PI / 2, top = Math.atan(c / Math.sqrt(df)), area = (b) => { let s = 0; for (let i = 0; i < 200; i++) s += f(((i + 0.5) / 200) * b); return (s * b) / 200; }; return area(top) / area(H); };
/** How far a t interval at this level (0 to 1) must reach. */
export const tReach = (level, df) => { let lo = 0, hi = 800; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (tShare(m, df) < level) lo = m; else hi = m; } return lo; };
/** Goes through a list of states: steps[i] is how far the move from state i to i + 1 has got. */
export const through = (states, steps) => steps.reduce((s, t, i) => mix(s, states[i + 1], t), states[0]);
/** Out and back again. */
export const swing = (t) => Math.sin(Math.PI * t ** 1.5) ** 2;
/** A number line with marks. */
export const ruler = (g, X, y, marks, { o = 1, unit = '', c = 'soft' } = {}) => { g.line([[X(marks[0]), y], [X(marks.at(-1)), y]], { c, w: 1.5, o }); marks.forEach((m) => { g.line([[X(m), y - 3], [X(m), y + 3]], { c, w: 1, o }); g.text(`${m}${unit}`.replace('-', '−'), [X(m), y + 14], { size: 12, c, o }); }); };
/** An upright scale with marks, to the left of x. */
export const post = (g, Y, x, marks, { o = 1, c = 'soft', f = String } = {}) => { g.line([[x, Y(marks[0])], [x, Y(marks.at(-1))]], { c, w: 1.5, o }); marks.forEach((m) => { g.line([[x - 3, Y(m)], [x + 3, Y(m)]], { c, w: 1, o }); g.text(f(m).replace('-', '−'), [x - 7, Y(m)], { size: 11, c, o, align: 'right' }); }); };
/** Remembers the answer for each key, so a slider can redraw without recomputing. */
export const memo = (f) => { const seen = new Map(); return (...a) => { const k = a.join(); if (!seen.has(k)) seen.set(k, f(...a)); return seen.get(k); }; };
/** Draws from 0 .. n-1 with replacement. */
export const draws = (seed, n, k = n) => { const r = seeded(seed); return range(1, k).map(() => Math.floor(r() * n)); };
export const shuffled = (seed, n) => { const r = seeded(seed), xs = range(0, n - 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [xs[i], xs[j]] = [xs[j], xs[i]]; } return xs; };
