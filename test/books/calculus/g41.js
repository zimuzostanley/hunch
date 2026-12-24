// Chapter 41, third pass: the shape of each proof, and the numbers in it.
import { get } from './kit.js';
import { near } from './dkit.js';
import { seq } from './gkit.js';

const num = Number;
export default { rungs: {
  'closing-in': {
    1550: (q) => { const up = /\brises\b/.test(q.claim), all = q.lines.join(' '); return up === /never above/.test(q.claim) && up === /least upper bound/.test(all) && up === /L - \\varepsilon/.test(all) && !(up ? /greatest lower|falls|L \+/ : /least upper|rises|L -/).test(all) && seq(q, [/^The set/, /^Take any/, /^So at least/, /^The sequence/, /^So \$\|a_n/]); },
    1850: (q) => { const [a, b] = get(q.claim, /\[(-?\d+), (-?\d+)\]/).map(num), [m] = get(q.lines[0], /middle, \$(-?[\d.]+)\$/).map(num), [w] = get(q.lines[1], /\\frac\{(\d+)\}\{2\^k\}/).map(num); return near(m - a, b - m) && w === b - a && seq(q, [/^Cut the interval/, /^Cut that half/, /^These intervals/, /^Take any band/, /^This interval/]); },
  },
  'without-completeness': { 1950: (q) => { const I = get(q.claim, /(\[-?\d+, -?\d+\])/)[0]; return q.lines[1].includes(I) && seq(q, [/^Suppose first/, /^By Bolzano/, /^By completeness/, /^As \$M/, /^Along this part/]); } },
  'archimedes-nesting': { 1450: (q) => { const [p, B] = get(q.claim, /multiple of ([\d.]+) is larger than (\d+)/).map(num), [n] = get(q.steps[2], /\$n = (\d+)\$/).map(num); return n * p > B + 1e-9 && (n - 1) * p <= B + 1e-9 && seq(q, [/^Suppose not/, /^By completeness/, /^The number/, /^Add/, /^But that/]); } },
} };
