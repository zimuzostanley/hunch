// Checks for chapters 10 and 11, sixth pass. Everything is read back from the words, tables and pictures of the question.
import { get, near } from './kit.js';
import { assert, curveFn, numbers, only } from './dkit.js';

const N = (s, re) => get(s, re).map(Number);
/** The unit names and quantities that stand in "X(a) is the ... in U ...". */
const WORDS = { C: ['pounds', 'kg'], H: ['cm', 'day'], T: ['°C', 'metre'], B: ['percent', 'hour'], N: ['tickets', 'pound'], S: ['cm', 'hour'], W: ['pounds', 'worker'], V: ['m³', 'cm'] };
const facts = (q) => { const f = get(q.ask, /^\$([A-Z])\([a-z]\)\$/)[0], pair = q.ask.match(/\$[A-Z]\((\d+)\) = (\d+)\$/), slope = q.ask.match(/\$[A-Z]'\((\d+)\) = (-?\d+)\$/); return { f, a: Number(slope?.[1] ?? pair?.[1]), b: Number(pair?.[2]), k: Number(slope?.[2]) }; };
/** Slopes of f just left and right of x, from a function without gaps. */
const sides = (f, x, h = 1e-4) => [(f(x) - f(x - h)) / h, (f(x + h) - f(x)) / h];

export default [{ new: {
  'derivative-in-words': [
    (q) => { const { a, b, k } = facts(q); return only(q, (o) => { const [p, y, d] = numbers(o); return p === a && y === b && d === Math.abs(k) && /From there/.test(o) && o.includes(k > 0 ? 'rises' : 'falls'); }); },
    (q) => { const f = get(q.ask, /^\$([A-Z])/)[0], [out, inp] = WORDS[f], per = (o) => o.split(' per ').length - 1, inv = /The inverse/.test(q.ask), twice = /''/.test(q.ask), one = (w) => w.replace(/s$/, ''); return only(q, (o) => per(o) === (twice ? 2 : 1) && one(o.split(' per ')[0]) === one(inv ? inp : out) && one(o.split(' per ')[1].replace(',', '')) === one(inv ? out : inp)); },
    (q) => { const t = N(q.ask, /after (\d+) [a-z]+,/)[0], R = q.show.table.rows, i = R.findIndex((x) => x[0] === t); assert.ok(R.every((x, k) => !k || (x[1] - R[k - 1][1]) * (R[1][1] - R[0][1]) > 0)); return { near: (R[i + 1][1] - R[i - 1][1]) / (R[i + 1][0] - R[i - 1][0]), tol: 1e-9 }; },
    (q, [h]) => { const { b, k } = facts(q), goal = N(q.ask, /to become ([\d.]+) /)[0]; return h > 0 && near(b + k * h, goal, 1e-9); },
    // Try it out on two functions with this slope at a, one bending gently and one strongly.
    (q) => { const f = get(q.ask, /^\$([A-Z])/)[0], [a, k] = N(q.ask, /'\((\d+)\) = (-?\d+)\$/), up = /is increasing all/.test(q.ask) ? 1 : -1, F = (c) => (x) => k * (x - a) + up * c * (x - a) ** 2; return only(q, (o) => { const m = o.match(/\((\d+)\) - [A-Z]\((\d+)\)\s*(.*)\$/); if (!m || /opposite/.test(o)) { const d = m && [0.01, 90].map((c) => F(c)(Number(m[1])) - F(c)(Number(m[2]))); return Boolean(d) && d.every((x) => x * k < 0); } const [p, s, t] = [Number(m[1]), Number(m[2]), m[3]]; assert.ok(o.includes(`${f}(`)); return [0.01, 1, 50].every((c) => { const d = F(c)(p) - F(c)(s); return t[0] === '>' ? d > k : t[0] === '<' ? d < k : false; }); }); },
    (q) => { const { a, b, k } = facts(q), p = N(q.ask, /by (\d+)%/)[0]; return { near: (100 * k * ((a * p) / 100)) / b, tol: 0.006 }; },
  ],
  'corners-and-gaps': [
    (q) => { const y0 = N(q.ask, /f\(0\) = (-?\d+)/)[0], b = N(q.ask, /Find \$f\((\d+)\)/)[0]; let s = y0; for (const c of q.show.plot.curves) { const l = Math.min(c[1][0], b) - Math.min(c[0][0], b); s += l * c[0][1]; } return { near: s, tol: 1e-9 }; },
    (q, [c, t]) => { const C = q.show.plot.curves; let n = 0, m = 0; for (let i = 1; i < C.length; i++) { const [p, s] = [C[i - 1][0][1], C[i][0][1]]; if (p !== s) n++; if (p > 0 && s < 0) m++; } return c === n && t === m; },
    (q) => { const f = curveFn(q), P = q.show.plot.points, [a, b] = P.map((p) => p[0]), d = (x) => (f(x + 0.12) - f(x - 0.12)) / 0.24, v = { A: d(a), B: d(b), C: (P[1][1] - P[0][1]) / (b - a), D: 0 }; assert.ok(q.ask.includes(`x = ${a}$ and $x = ${b}$`)); return q.answer === Object.keys(v).sort((x, y) => v[x] - v[y]).join(''); },
    (q, a) => { const { curves, points } = q.show.plot, all = curves.flatMap((c) => c.slice(1).map((p, i) => [c[i], p])), slope = ([[x, y], [u, w]]) => (w - y) / (u - x); let L = 0, C = 0, S = 0;
      for (const [x, y] of points) { const l = all.find((s) => s[1][0] === x), m = all.find((s) => s[0][0] === x); if (l[1][1] === m[0][1]) { L++; if (y === l[1][1]) { C++; if (slope(l) === slope(m)) S++; } } } return a[0] === L && a[1] === C && a[2] === S; },
  ],
} }, { new: {
  'rules-with-units': [
    (q) => { const s = q.ask; let m; if (/balloon/.test(s)) { m = get(s, /by (-?[\d.]+) °C per metre .* (rises|sinks) at (\d+) m/); return { near: Number(m[0]) * Number(m[2]) * (m[1] === 'rises' ? 1 : -1), tol: 1e-9 }; } if (/car/.test(s)) { m = N(s, /c'\(s\) = ([\d.]+)\$.* at (\d+) km\/h/); return { near: m[0] * m[1], tol: 1e-9 }; } if (/pool/.test(s)) { m = N(s, /at (\d+) litres a minute.* takes (\d+) litres/); return { near: m[0] / m[1], tol: 1e-9 }; } m = get(s, /by (\d+) °C for each step .* ([\d.]+) minutes (faster|slower)/); return { near: Number(m[0]) * Number(m[1]) * (m[2] === 'slower' ? 1 : -1), tol: 1e-9 }; },
    // Let a very short time pass and compare the two totals.
    (q) => { const [A, s1, d1, y, s2, d2] = get(q.ask, /(?:has|sells) (\d+) .*?(grows|shrinks) by ([\d.]+) .*?(?:yields|uses|earns it|holds) ([\d.]+) .*?(grows|shrinks) by ([\d.]+)/), g = (s, d) => (s === 'grows' ? 1 : -1) * Number(d), t = 1e-6; return { near: ((Number(A) + g(s1, d1) * t) * (Number(y) + g(s2, d2) * t) - Number(A) * Number(y)) / t, tol: 1e-4 }; },
    (q) => { const h = 1e-4; if (q.kind === 'pick') { const [v, E, k] = N(q.ask, /At (\d+) km\/h, \$g = ([\d.]+)\$ and \$g' = (-?[\d.]+)\$/), d = (E + k * h) / (v + h) - E / v; return only(q, (o) => o === (Math.abs(d / h) < 1e-7 ? 'It does not change' : d > 0 ? 'It goes up' : 'It goes down')); } const [v, c, d] = N(q.ask, /At (\d+) km\/h, \$f = ([\d.]+)\$ and \$f' = (-?[\d.]+)\$/); return { near: ((v + h) * (c + d * h) - v * c) / h, tol: 6e-5 }; },
    (q) => { const [p, s] = [curveFn(q, 0), curveFn(q, 1)], x = N(q.ask, /h'\(([\d.]+)\)/)[0], h = /p\(q\(x\)\)/.test(q.ask) ? (t) => p(s(t)) : (t) => p(t) * s(t); const [l, m] = sides(h, x); assert.ok(near(l, m, 1e-2)); for (let i = 0; i < 6; i++) assert.notEqual(p(i), s(i), 'the graphs meet, and p and q cannot be told apart'); return { near: (l + m) / 2, tol: 1e-3 }; },
    (q) => { const s = curveFn(q), [m1, c, m2] = N(q.ask, /slope \$(-?\d+)\$ to the left of (\d+) and the slope \$(-?\d+)\$/), p = (y) => (y < c ? m1 : m2) * (y - c), n = N(q.ask, /between 0 and (\d+)/)[0]; let k = 0; for (let i = 1; i < 20 * n; i++) { const [l, r] = sides((x) => p(s(x)), i / 20); if (Math.abs(l - r) > 0.5) k++; } return { near: k, tol: 1e-9 }; },
  ],
} }];
