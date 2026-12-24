// Pieces of pictures used by chapters 7 to 12, for story.js.
import { story } from './story.js';
/** Lessons of one chapter. beats and sliders are kept as well, so that a test can compile the code they show. */
export const tell = () => { const L = {}, beats = {}, sliders = {}, put = story(L); return { L, beats, sliders, lesson: (n, title, b, c) => { beats[n] = b; sliders[n] = c; put(n, title, b, c); } }; };
/** A row of cells: xs values, at (x, y); col(i, v) colours them; room adds empty ones. */
export const cells = (xs, y = 90, { x = 40, w = 40, h = 34, col = () => 'blue', id = 'e', room = 0 } = {}) => Object.fromEntries([...xs.map((v, i) => [`${id}${i}`, ['', v, x + i * w, y, col(i, v), w - 4, h]]), ...Array.from({ length: room }, (_, i) => [`${id}${xs.length + i}`, ['', '', x + (xs.length + i) * w, y, 'soft', w - 4, h]])]);
export const join = (...p) => p.reduce((A, B) => ({ ...A, ...B, b: { ...A.b, ...B.b }, m: { ...A.m, ...B.m }, a: { ...A.a, ...B.a }, w: { ...A.w, ...B.w } }), {});
