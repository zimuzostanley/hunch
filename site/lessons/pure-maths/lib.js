// Shared by the later lessons of the pure mathematics book.
import { clamp, during, mix } from '../stage.js';
export { clamp, during, mix };
/** Stage pixels, y downwards. */
export const PIX = { view: [0, 400, 300, 0], stretch: true };
export const HUES = ['blue', 'yellow', 'green', 'pink', 'red'];
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);
export const total = (xs) => xs.reduce((a, b) => a + b, 0);
export const mod = (a, n) => ((a % n) + n) % n;
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const rad = (d) => (d * Math.PI) / 180;
export const fix = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace('-', '−');
export const int = (n) => String(n).replace('-', '−');
/** Item i of n starts a little after the one before it. */
export const turn = (t, i, n, len = 0.4) => during(t, (i / Math.max(1, n)) * (1 - len), (i / Math.max(1, n)) * (1 - len) + len);
/** In a last beat, take a slider's value to another one and back, so it ends where the slider is. */
export const tour = (t, v, to) => (t > 0 && t < 1 ? mix(v, to, Math.sin(Math.PI * t)) : v);
/** In a last beat, step a whole-number slider through a few values and end where the slider is. */
export const steps = (t, list, v) => (t > 0 && t < 1 ? list[Math.min(list.length - 1, Math.floor(t * list.length))] : v);
/** An arrow that stops short of the two things it joins. */
export const link = (g, a, b, gap, o = {}) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d > 2 * gap + 2) g.arrow(mix(a, b, gap / d), mix(a, b, 1 - gap / d), { w: 2, ...o }); };
export const verdict = (g, ok, words, p, o = {}) => g.text(`${words}: ${ok ? 'yes' : 'no'}`, p, { c: ok ? 'green' : 'red', size: 14, ...o });
/** A labelled box with a word in it, centred at p (pixels). */
export const box = (g, s, p, { w = 90, t = 28, size = 13, c = 'soft', textc = 'ink', o = 1, fill = 0.12, tex = false } = {}) => { g.rect(p[0] - w / 2, p[1] - t / 2, w, t, { c, w: 1.5, fill, o }); if (s) (tex ? g.tex(s, p, { size, c: textc, o }) : g.text(s, p, { size, c: textc, o })); };
/** A patch of the background, w by t pixels, that keeps lines from running through a label. Same p, dx and dy as the label. */
export const plate = (g, p, w, t, { dx = 0, dy = 0, o = 1 } = {}) => { const kx = g.X(1) - g.X(0), ky = g.Y(0) - g.Y(1); g.rect(p[0] + (dx - w / 2) / kx, p[1] - (dy + t / 2) / ky, w / kx, t / ky, { c: 'back', w: 0, fill: 0.92, o }); };
/** Fade in with beat i and out with beat j. */
export const show = (at, i, j) => at(i) * (j === undefined ? 1 : 1 - at(j));
export const polar = (c, r, deg) => [c[0] + r * Math.cos(rad(deg)), c[1] - r * Math.sin(rad(deg))];
