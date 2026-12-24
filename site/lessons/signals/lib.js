// Shared tools for the deeper signal processing lessons. Everything is laid out in stage pixels (400 x 300, y downwards), with plots in panels.
// Colours: blue is the signal, pink the thing it is compared with, yellow the result, green a second part, red what goes wrong.
import { clamp, during, mix } from '../stage.js';
export { clamp, during, mix };
export const { PI, abs, atan2, cos, exp, floor, hypot, max, min, round, sin, sqrt } = Math, TAU = 2 * PI, RAD = PI / 180;
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((s, x) => s + x, 0), dot = (a, b) => sum(a.map((x, i) => x * b[i])), mod = (a, m) => ((a % m) + m) % m;
/** A number for the screen: at most d decimals, no float noise, a true minus sign. */
export const fx = (x, d = 2) => String(round(x * 10 ** d) / 10 ** d + 0).replace('-', '−');
export const pixels = { view: [0, 400, 300, 0], stretch: true };
export const hud = (g) => g.view([0, 400, 300, 0], true);
/** Words and maths at a pixel, left-aligned unless told otherwise. Not for use inside a panel. */
export const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { size: 13, align: 'left', c: 'soft', ...o }); };
export const eq = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { size: 15, align: 'left', ...o }); };
export const floorLine = (g, a, b, o = 1) => g.line([[a, 0], [b, 0]], { c: 'soft', w: 1, o: 0.6 * o });
/** Samples as sticks with a dot on top, appearing from the left as upto goes to 1. */
export const stems = (g, ys, { x = (i) => i, c = 'blue', o = 1, r = 3.5, w = 2, upto = 1, each } = {}) => ys.forEach((y, i) => { const p = clamp(upto * ys.length - i), e = each?.(i) ?? {}; if (p > 0) { g.line([[x(i), 0], [x(i), y * p]], { c, w, o: 0.65 * o, ...e }); g.dot([x(i), y * p], { c, r, o, ...e }); } });
export const slider = (id, label, min, max, step, value, format) => ({ id, label, min, max, step, value, ...(format ? { format } : {}) });
/** The area between f and zero, green above and red below. */
export const signed = (g, f, a, b, o = 1) => { g.area((t) => max(0, f(t)), a, b, { c: 'green', o }); g.area((t) => min(0, f(t)), a, b, { c: 'red', o }); };
export const integral = (f, a, b, n = 400) => (sum(range(n, (i) => f(a + ((i + 0.5) * (b - a)) / n))) * (b - a)) / n;
export const sinc = (u) => (abs(u) < 1e-9 ? 1 : sin(PI * u) / (PI * u));
