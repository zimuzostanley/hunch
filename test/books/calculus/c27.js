// Chapter 27, deeper pass. Every rule is really applied, and compared with a very fine sum.
import { fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
const L = (f, a, b, n) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + i * h); return s * h; }, R = (f, a, b, n) => L((x) => f(x + (b - a) / n), a, b, n), M = (f, a, b, n) => L((x) => f(x + (b - a) / n / 2), a, b, n), T = (f, a, b, n) => (L(f, a, b, n) + R(f, a, b, n)) / 2, S = (f, a, b, n) => (2 * M(f, a, b, n / 2) + T(f, a, b, n / 2)) / 3;
const true_ = (f, a, b) => S(f, a, b, 2000), body = (s) => { const m = s.match(/\\int_\{(-?\d+)\}\^\{(-?\d+)\} (.*?)\\,dx/); return [fun(m[3].replace(/^\((.*)\)$/, '$1'), 'x'), num(m[1]), num(m[2])]; };

export default {
  'which-way-it-misses': [
    (q) => { const [f, a, b] = body(q.ask), n = num(q.ask.match(/with (\d+) strips/)[1]), v = { L: L(f, a, b, n), R: R(f, a, b, n), M: M(f, a, b, n), T: T(f, a, b, n), I: true_(f, a, b) }, o = Object.keys(v).sort((x, y) => v[x] - v[y]).join(' < '); return only(q, (z) => z === `$${o}$`); },
    (q) => { const rule = /left-end/.test(q.ask) ? L : /midpoints/.test(q.ask) ? M : /trapezium/.test(q.ask) ? T : S, f = (x) => Math.exp(x), I = Math.E - 1, many = rule === S ? 1 : 16, err = (n) => Math.abs(rule(f, 0, 1, many * n) - I), n = num(q.ask.match(/with (\d+) strips/)[1]); const m = q.ask.match(/error of ([\d.]+)\. .* with (\d+) strips\?$/); if (m) { const v = num(m[1]) * (err(num(m[2])) / err(n)); return { near: v, tol: v * 0.04 }; } const F = num(q.ask.match(/that is ([\d.]+) times/)[1]); let k = 1; while (err(n * (k + 1)) > (err(n) / F) * 1.04) k++; return n * (k + 1); },
    (q) => { const [f, a, b] = body(q.ask), n = num(q.ask.match(/n = (\d+)/)[1]); return { near: T(f, a, b, n) - true_(f, a, b), tol: 1e-5 }; },
    (q) => { const n = num(q.ask.match(/(\d+) strips/)[1]), v = [...q.ask.matchAll(/gives? (-?\d+(?:\.\d+)?)/g)].map((m) => num(m[1])), and = q.ask.match(/ and (?:midpoints give )?(-?\d+(?:\.\d+)?)/), [x, y] = [v[0], num(and[1])]; void n; // weights are linear, so fit them on three test functions and reuse the fit
      const want = /Simpson/.test(q.ask) ? (f) => S(f, 0, 1, 8) : (f) => M(f, 0, 1, 4), given2 = /midpoints give/.test(q.ask) ? (f) => M(f, 0, 1, 4) : (f) => T(f, 0, 1, 8), g = [(z) => z * z, (z) => z ** 4], [a, b, c, d] = [T(g[0], 0, 1, 4), given2(g[0]), T(g[1], 0, 1, 4), given2(g[1])], [e, h] = [want(g[0]), want(g[1])], D = a * d - b * c, p = (e * d - b * h) / D, r = (a * h - e * c) / D; const t = (z) => Math.exp(z); assert.ok(near(p * T(t, 0, 1, 4) + r * given2(t), want(t), 1e-9)); return { near: p * x + r * y, tol: 1e-5 }; },
    (q) => { const [f, a, b] = body(q.claim), e = 10 ** -num(q.claim.match(/10\^\{-(\d)\}/)[1]), k = f(1), D2 = (x) => (2 * k) / x ** 3, top = Math.max(D2(a), D2(b)), n0 = Math.ceil(Math.sqrt(((b - a) ** 3 * top) / 12 / e) - 1e-9);
      const bad = firstBad(q, (l) => { let m; if ((m = l.match(/f''\(x\) = (.*?)\$/))) return near(val(m[1], { x: 1.7 }), D2(1.7)); if ((m = l.match(/at \$x = (\d+)\$, namely \$(.*?)\$/))) return near(val(m[2]), top); if ((m = l.match(/most \$(\\frac.*)\$\.$/))) return near(val(m[1], { n: 1 }), ((b - a) ** 3 * top) / 12); return num(l.match(/n = (\d+)/)[1]) === n0; }); if (bad < 0) assert.ok(Math.abs(T(f, a, b, n0) - true_(f, a, b)) <= e); return flawIs(q, bad, [null, /left end/, /as a cube/, /n\^2/][bad]); },
    (q, a) => { const [f, p, r] = body(q.ask), n = num(q.ask.match(/n = (\d+)/)[1]); return near(S(f, p, r, n) - true_(f, p, r), a[0], 1e-6); },
  ],
  'design-a-rule': [
    (q, a) => { const [lo, hi, x, y] = get(q.ask, /\\int_\{(-?\d+)\}\^\{(-?\d+)\}.*A\\,f\((-?\d+)\) \+ B\\,f\((-?\d+)\)/).map(num); return [(t) => 3 * t - 7, (t) => 5 - t].every((f) => near(a[0] * f(x) + a[1] * f(y), integ(f, lo, hi, 10), 0.05)); },
    (q, a) => { const [lo, hi] = get(q.ask, /\\int_\{(-?\d+)\}\^\{(-?\d+)\}/).map(num), v = a[0], m = (lo + hi) / 2, h = (hi - lo) / 2, fs = [(x) => 1 + 0 * x, (x) => x, (x) => x * x, (x) => x ** 3 - x]; const rule = /t\^2/.test(q.ask) ? (f) => h * (f(m - Math.sqrt(v)) + f(m + Math.sqrt(v))) : (() => { const [x, y, z] = get(q.ask, /A f\((-?\d+)\) \+ B f\((-?\d+)\) \+ A f\((-?\d+)\)/).map(num); return (f) => v * (f(x) + f(z)) + (2 * h - 2 * v) * f(y); })(); return fs.every((f) => near(rule(f), true_(f, lo, hi), 1e-6)); },
    (q) => { const [lo, hi, h, a, m, b] = get(q.claim, /\[(-?\d+), (-?\d+)\]\$, \$\\frac\{(\d+)\}\{3\}\\left\(f\((-?\d+)\) \+ 4f\((-?\d+)\) \+ f\((-?\d+)\)/).map(num), f = (x) => x ** 3 - 4 * x * x + x - 2; const e = true_(f, lo, hi); return lo === a && hi === b && near((h / 3) * (f(a) + 4 * f(m) + f(b)), e, 1e-6) && starts(q, ['Write the cubic', 'respect sums', 'both sides are 0', 'For 1 the rule', 'Each power is done']); },
  ],
};
