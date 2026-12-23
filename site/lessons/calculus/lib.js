// Shared by the calculus lessons: number formats, captions in stage pixels, a model curve, an ODE path and a 3D view.
import { clamp, during, mix } from '../stage.js';
export { clamp, during, mix };

export const f = (x) => 0.12 * x ** 3 - 0.55 * x * x + 0.9 * x + 1.1, df = (x) => 0.36 * x * x - 1.1 * x + 0.9;
export const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/^-0\.0$/, '0.0'), n2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(/^-0\.00$/, '0.00'), n3 = (x) => (Math.round(x * 1000) / 1000).toFixed(3).replace(/^-0\.000$/, '0.000'), n0 = (x) => String(Math.round(x));
export const PI = Math.PI, RAD = PI / 180, range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const slider = (id, label, min, max, step, value, format = n2) => ({ id, label, min, max, step, value, format });
/** Stage pixels, y downwards, for captions. */
export const hud = (g) => g.view([0, 400, 300, 0], true);
export const math = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { align: 'left', ...o }); };
export const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { align: 'left', ...o }); };
/** Four-step path of a differential equation, as a list of points [t, ...y]. */
export const path = (F, y, h, n) => { const out = [[0, ...y]], go = (k, c) => y.map((v, i) => v + c * k[i]); for (let i = 0; i < n; i++) { const t = i * h, a = F(t, y), b = F(t + h / 2, go(a, h / 2)), c = F(t + h / 2, go(b, h / 2)), d = F(t + h, go(c, h)); y = y.map((v, j) => v + (h / 6) * (a[j] + 2 * b[j] + 2 * c[j] + d[j])); out.push([t + h, ...y]); } return out; };
/** A point of space seen from the side: x to the right, y going back, z up, turned by t degrees. */
export const see = ([x, y, z], t = 25, tilt = 0.4) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD); return [c * x - s * y, z * Math.sqrt(1 - tilt * tilt) + (s * x + c * y) * tilt]; };
