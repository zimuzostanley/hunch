// Extra tools for checking the deeper pass: choices, plots, and arguments with a planted fault.
import { assert, fun, maths, near, parse, run, val } from './kit.js';

/** True when exactly the option marked right passes ok(option text, index), and no other does. */
export const only = (q, ok) => { const pass = q.options.map((o, i) => Boolean(ok(o, i))); assert.equal(pass.filter(Boolean).length, 1, `${pass} for ${q.options.join(' || ')} in ${q.ask}`); return pass[q.right]; };
/** The TeX inside the first pair of dollar signs of a string. */
export const inner = (s) => maths(s)[0];
/** A curve of a plot as a function, joining its points with straight pieces. */
export const curveFn = (q, i = 0) => { const pts = q.show.plot.curves[i]; return (x) => { let k = 1; while (k < pts.length - 1 && pts[k][0] < x) k++; const [p, u] = pts[k - 1], [s, w] = pts[k]; return u + ((w - u) * (x - p)) / (s - p); }; };
/** Trapezium rule on a fine grid. */
export const integ = (f, a, b, n = 20000) => { const h = (b - a) / n; let s = (f(a) + f(b)) / 2; for (let i = 1; i < n; i++) s += f(a + i * h); return s * h; };
/** Does every equation in this line (each `A = B = C` between dollar signs) hold at the sample values? envs is a list of variable settings. */
export const holds = (line, envs = [{}], tol = 1e-7) => maths(line).filter((m) => / = /.test(m) && !/\\(?:to|ne|le|ge|in|sum|int|lim)\b|[<>]/.test(m)).every((m) => { const sides = m.split(' = ').map(parse); return envs.every((e) => { const v = sides.map((t) => run(t, e)); return v.every((x) => near(x, v[0], tol)); }); });
/** The first line for which ok(line, index) is false, or -1. */
export const firstBad = (q, ok) => q.lines.findIndex((l, i) => !ok(l, i));
/** A flaw problem is right when the first failing line is the one marked, and the reason marked matches `why` (a pattern) when given. */
export const flawIs = (q, bad, why) => { assert.equal(q.bad, bad, `first bad line of ${q.claim} :: ${q.lines.join(' | ')}`); if (bad < 0) return q.right === -1; return q.right >= 0 && (!why || why.test(q.because[q.right])); };
/** Numbers written in a string, in order. */
export const numbers = (s) => [...s.matchAll(/-?\d+(?:\.\d+)?/g)].map((m) => Number(m[0]));
export const table = (q) => q.show.table;
export { assert, fun, maths, near, parse, run, val };
