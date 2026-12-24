// Shared by the finance lessons added in the second pass.
export { clamp, during, mix } from '../stage.js';
import { mix } from '../stage.js';
export const PIX = [0, 400, 300, 0], range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i), total = (xs) => xs.reduce((a, b) => a + b, 0);
export const fix = (x, d = 0) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace(/\B(?=(\d{3})+(?!\d))/g, (m, _g, i, s) => (s.indexOf('.') >= 0 && i > s.indexOf('.') ? '' : ',')).replace('-', '−');
/** Pounds, with the minus sign in front. */
export const gbp = (x, d = 0) => `${x < 0 && Math.abs(x) >= 0.5 * 10 ** -d ? '−' : ''}£${fix(Math.abs(x), d)}`;
/** A scale from [a, b] to [p, q]. */
export const to = (a, b, p, q) => (x) => p + ((x - a) / (b - a)) * (q - p);
/** Out and back again: lets the last beat swing a control to show what it does. */
export const swing = (t) => Math.sin(Math.PI * t ** 1.5) ** 2;
/** A value that moves from a to the slider's v over the last beat. */
export const handover = (a, v, t) => mix(a, v, t);
