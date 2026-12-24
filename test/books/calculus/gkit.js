// A few more tools for the third pass.
import { assert } from './kit.js';

/** Do the lines match these patterns, one each and in this order, with no pattern fitting an earlier or later line too well to tell them apart? */
export const seq = (q, R) => { assert.equal(q.lines.length, R.length, 'number of lines'); R.forEach((x, i) => assert.match(q.lines[i], x)); return true; };
/** How often a drawn line of points crosses x = t (i = 0) or y = t (i = 1). */
export const cut = (pts, t, i) => { let n = 0; for (let k = 1; k < pts.length; k++) if ((pts[k - 1][i] - t) * (pts[k][i] - t) < 0) n++; return n; };
/** The value of a function of degrees. */
export const deg = { sin: (d) => Math.sin((d * Math.PI) / 180), cos: (d) => Math.cos((d * Math.PI) / 180) };
/** Splits "(P,\ Q,\ R)" at the commas between the components. */
export const comps = (s) => s.replace(/^\(|\)$/g, '').split(',\\ ');
/** Partial derivatives of functions given as (x, y, z) => number. */
export const pd = (f, i, p, h = 1e-3) => { const go = (k) => f(...p.map((v, j) => (j === i ? v + k * h : v))); return (8 * (go(1) - go(-1)) - (go(2) - go(-2))) / (12 * h); };
export const range = (n, f) => Array.from({ length: n }, (_, i) => f(i));
