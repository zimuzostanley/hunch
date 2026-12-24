// Chapter 32, third pass: level surfaces told apart by moving along them, and the bound of a limit tried on many points.
import { get, val } from './kit.js';
import { near, only } from './dkit.js';
import { seq } from './gkit.js';

export default { rungs: {
  // Second differences along the axes show where w bends: nowhere, in all three directions alike, in two, or in two with a slope in the third.
  'reading-a-map': { 1400: (q) => {
    const [t] = get(q.ask, /w = (.*?)\$/), w = (x, y, z) => val(t, { x, y, z }), P = [0.3, -0.7, 1.1], step = (i, s) => w(...P.map((v, j) => v + (j === i ? s : 0))), bend = [0, 1, 2].map((i) => Math.round((step(i, 1) + step(i, -1) - 2 * w(...P)) * 1e6) / 1e6), flat = bend.filter((b) => b === 0).length, i = bend.indexOf(0), runs = i >= 0 && Math.abs(step(i, 1) - w(...P)) > 1e-9, same = new Set(bend.filter((b) => b)).size === 1;
    return only(q, (o) => (/planes/.test(o) ? flat === 3 : /Spheres/.test(o) ? flat === 0 && same : /pipes/.test(o) ? flat === 1 && same && !runs : flat === 1 && same && runs));
  } },
  'limits-from-all-sides': { 1500: (q) => {
    const [t] = get(q.claim, /f\(x, y\) = (.*?)\$/), [b] = get(q.lines[1], /f = \\rho\\,\((.*)\)\$/), [M] = get(q.lines[2], /at most \$(\d+)\$/).map(Number), [d] = get(q.lines[3], /varepsilon\}\{(\d+)\}/).map(Number), B = b.replace(/\\cos(\^\d)?\\theta/g, 'x$1').replace(/\\sin(\^\d)?\\theta/g, 'y$1');
    let ok = d === M; for (let a = 0; a < 6.3; a += 0.21) for (const s of [1, 0.01]) { const p = { x: s * Math.cos(a), y: s * Math.sin(a) }, f = val(t, p); ok &&= near(f, s * val(B, { x: Math.cos(a), y: Math.sin(a) })) && Math.abs(f) <= M * s; }
    return ok && seq(q, [/^Give the point/, /^Every term/, /^Sines and cosines/, /^Let \$/]);
  } },
} };
