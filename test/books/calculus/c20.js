// Chapter 20, deeper pass. Sums are added up strip by strip and integrals by fine sums.
import { fun, get } from './kit.js';
import { assert, curveFn, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
const rie = (f, a, b, n, at) => { const h = (b - a) / n; let s = 0; for (let i = 0; i < n; i++) s += f(a + (i + at) * h); return s * h; };

export default {
  'sums-that-trap': [
    (q) => { const [a, b, t, n] = get(q.ask, /\\int_\{(\d+)\}\^\{(\d+)\} (.*?)\\,dx\$\. With (\d+)/), f = fun(t), [A, B, N] = [num(a), num(b), num(n)], v = { L: rie(f, A, B, N, 0), R: rie(f, A, B, N, 1), M: rie(f, A, B, N, 0.5), I: integ(f, A, B, 40000) }; return only(q, (o) => { const k = o.match(/[LRMI]/g).map((c) => v[c]); return k.every((x, i) => !i || x > k[i - 1]); }); },
    (q, n) => { const [a, b, t, e] = get(q.ask, /\\int_\{(\d+)\}\^\{(\d+)\} (.*?)\\,dx\$.* at most \$(.*?)\$/), f = fun(t), g = (m) => Math.abs(rie(f, num(a), num(b), m, 0) - rie(f, num(a), num(b), m, 1)); return n < 30000 ? g(n) <= num(e) * (1 + 1e-9) && (n === 1 || g(n - 1) > num(e)) : near((Math.abs(f(num(b)) - f(num(a))) * (num(b) - num(a))) / num(e), n, 1e-3); },
    (q) => { const [p, z, a, b] = get(q.ask, /= (-?\d+)\$ when \$x\$ is rational and \$f\(x\) = (-?\d+)\$ .*?\[(-?\d+), (-?\d+)\]/).map(num), n = 7, s = (f) => Array.from({ length: n }, () => f).reduce((t, h) => t + (h * (b - a)) / n, 0); return { near: [s(Math.min(p, z)), s(Math.max(p, z))], tol: 1e-9 }; },
    (q) => { const [w, a, b, p, z] = get(q.claim, /^\$f\$ is (\w+) on \$\[(-?\d+), (-?\d+)\]\$, with \$f\(-?\d+\) = (-?\d+)\$ and \$f\(-?\d+\) = (-?\d+)\$/), [A, B, P, Q] = [a, b, p, z].map(num), f = (x) => P + (Q - P) * ((x - A) / (B - A)) ** 3, n = 9, d = Math.abs(rie(f, A, B, n, 0) - rie(f, A, B, n, 1)); assert.equal(Q > P, w === 'increasing'); const c = num(get(q.lines[3], /\\frac\{(\d+)\}\{n\}/)[0]); return near(d, c / n) && q.lines[1].includes(Q > P ? '$L_n$ and $R_n$' : '$R_n$ and $L_n$') && starts(q, ['Let $L_n', 'Since $f$', 'telescopes', 'tends to 0', 'So the two outer']); },
  ],
  'without-computing': [
    (q) => { const [a, b, t] = get(q.ask, /\\int_\{(-?\d+)\}\^\{(-?\d+)\} (.*?)\\,dx/), v = integ(fun(t), num(a), num(b), 2000); return only(q, (o) => (Math.abs(v) < 1e-6 ? /^Zero/ : v > 0 ? /^Pos/ : /^Neg/).test(o)); },
    (q) => { const m = q.ask.match(/is \$(-?\d+)\$ on \$\[(-?\d+), (-?\d+)\]\$ and \$(-?[\d.]+)\$ on \$\[(-?\d+), (-?\d+)\]\$/).slice(1).map(num), [p, a, b, s, c, d] = m; return c === a ? { near: (s * (d - a) - p * (b - a)) / (d - b), tol: 1e-6 } : { near: (p * (b - a) + s * (d - c)) / (d - a), tol: 1e-6 }; },
    (q) => { const [t, b] = get(q.claim, /y = (.*?)\$ and .* to \$x = (\d+)\$/), f = fun(t), B = num(b), J = (u, v, g = f) => integ(g, u, v, 4000), all = J(0, B, (x) => Math.abs(f(x)));
      const bad = firstBad(q, (l) => { if (/an integral is the area/.test(l)) return false; let m = l.match(/0 at \$x = (\d+)\$/); if (m) return near(f(num(m[1])), 0); if ((m = l.match(/total area is \$(.*?)\$\.$/))) { const s = m[1].split(' = '); return near(val(s.at(-1)), all, 1e-4) && near(val(s[0]), all, 1e-4); } if ((m = l.match(/\\int_\{(\d+)\}\^\{(\d+)\} f\\,dx = (.*?)\$/))) return near(J(num(m[1]), num(m[2])), val(m[3]), 1e-4); return true; }); return flawIs(q, bad, bad < 0 ? null : bad === 1 ? /takes away what lies below/ : /they are added/); },
    (q, x) => { const [L, lo, hi, av, t] = get(q.ask, /^For (\d+) hours .* between \$(\d+)\$ and \$(\d+)\$ .* is \$(\d+)\$ m\/s\. .* above \$(\d+)\$/).map(num); const top = (h) => h * hi + (L - h) * t; return top(x) >= av * L - 1e-6 && top(x * 0.99) < av * L && lo * L < av * L; },
  ],
  'running-total': [
    (q) => { const [a, p] = get(q.ask, /\\int_\{(\d)\}\^\{x\}.* near \$x = ([\d.]+)\$/).map(num), f = curveFn(q), A = (x) => (x >= a ? integ(f, a, x, 4000) : -integ(f, x, a, 4000)), h = 0.2, d = A(p + h) - A(p - h), c = A(p + h) + A(p - h) - 2 * A(p); return only(q, (o) => o.includes(d > 0 ? 'rising' : 'falling') && o.includes(c > 0 ? 'upwards' : 'downwards')); },
    (q) => { const [V, r, o, T] = get(q.ask, /holds \$([\d.]+)\$ litres\. Water flows in at \$(.*?)\$ .* steady \$(\d+)\$\. .* after \$(\d+)\$/), at = (x) => num(V) + integ((t) => val(r, { t }) - num(o), 0, x, 200); let m = 1e9; for (let x = 0; x <= 20; x += 0.5) m = Math.min(m, at(x)); return { near: [m, at(num(T))], tol: 1e-6 }; },
    (q) => { const [lo, hi, t] = get(q.ask, /Find \$\\int_\{(\d+)\}\^\{(\d+)\} \((.*?)\)\\,dt/), rows = q.show.table.rows, F = Object.fromEntries(rows), s = (m) => F[m + 1] - F[m], [a, b] = [num(lo), num(hi)]; let sum = 0; for (let m = b; m < a; m++) sum += val(t.replace('f(t)', 'y').replace('-y', '-1y'), { y: s(m) }); return { near: -sum, tol: 1e-9 }; },
  ],
};
