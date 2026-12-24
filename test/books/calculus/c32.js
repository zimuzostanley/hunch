// Chapter 32, deeper pass. Functions of two variables are evaluated on small steps and along many paths.
import { get } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const num = Number, F2 = (t) => (x, y) => val(t, { x, y }), pair = (s) => s.match(/\((-?[\d.]+), (-?[\d.]+)\)/).slice(1).map(num);
const dx = (f, x, y, h = 1e-4) => (f(x + h, y) - f(x - h, y)) / 2 / h, dy = (f, x, y, h = 1e-4) => (f(x, y + h) - f(x, y - h)) / 2 / h;
/** Largest and smallest value on paths x = s cos w, y = s sin w and on y = c x^2, close to the origin. */
const spread = (f, s = 1e-4) => { const v = []; for (let i = 0; i < 48; i++) { const w = (i * Math.PI) / 24 + 0.01; v.push(f(s * Math.cos(w), s * Math.sin(w))); } for (const c of [-3, -1, -0.3, 0.3, 1, 3]) v.push(f(s, c * s * s)); return [Math.min(...v), Math.max(...v)]; };

export default {
  'reading-a-map': [
    (q) => { const f = F2(get(q.ask, /= (.*?)\$\. The/)[0]), [p, r] = pair(q.ask.match(/through \$(.*?)\$/)[1]), w = f(p, r); let [a, b] = [0, 200]; for (let i = 0; i < 80; i++) { const m = (a + b) / 2; if (f(m, 0) < w) a = m; else b = m; } return { near: a, tol: 1e-7 }; },
    (q) => { const [c, t] = get(q.ask, /f\(x, y\) = (-?\d+)\$ look like for \$f\(x, y\) = (.*?)\$/), f = F2(t), g = (x, y) => f(x, y) - num(c), M = 60, on = (h) => { let [a, b] = [0, 0]; for (let i = 0; i < 4000; i++) { const u = (i / 4000) * M; if (g(u, 0) * g(u + 0.015, 0) <= 0 && u) a = 1; if (g(0, u) * g(0, u + 0.015) <= 0 && u) b = 1; } return [a, b]; }, [X, Y] = on(), z = g(0, 0) === 0, saddle = (g(1, 0) - g(0, 0)) * (g(0, 1) - g(0, 0)) < 0; const w = z ? (saddle ? /cross/ : /single point/) : X && Y ? /ellipse/ : X ? /left/ : Y ? /above/ : /Nothing/; return only(q, (o) => w.test(o)); },
    (q) => { const v = [...q.ask.matchAll(/f\((-?[\d.]+), (-?[\d.]+)\) = (-?[\d.]+)\$/g)].map((m) => m.slice(1).map(num)), [o, e, n, d] = v, h = e[0] - o[0], k = n[1] - o[1], sx = (e[2] - o[2]) / h, tx = (d[2] - n[2]) / h; return { near: [(n[2] - o[2]) / k, (tx - sx) / k], tol: 1e-5 }; },
    (q) => { const f = F2(get(q.ask, /= (.*?)\$\. You/)[0]), [a, b] = pair(q.ask.match(/at \$(.*?)\$/)[1]), d = num(q.ask.match(/grows by ([\d.]+)\./)[1]), e = 1e-5; let x = 0; for (let i = 0; i < 6; i++) x -= (f(a + x, b + e) - f(a, b)) / dx(f, a + x, b + e, 1e-5); return { near: (x / e) * d, tol: 1e-3 }; },
  ],
  'limits-from-all-sides': [
    (q) => { const f = F2(get(q.ask, /to \$(.*)\$ as \$\(x/)[0]), [lo, hi] = spread(f, 1e-5); return only(q, (o) => { if (/no limit/.test(o)) return hi - lo > 0.012; const m = o.match(/tends to \$?(.*?)\$?$/); return hi - lo < 0.012 + 0 && Math.abs(val(m[1]) - lo) < 0.011; }); },
    (q) => { const s = get(q.claim, /f = (.*?)\$ as/)[0], f = F2(s), [lo, hi] = spread(f, 1e-5), has = hi - lo < 1e-2; const bad = firstBad(q, (l) => { let m; if ((m = l.match(/The fraction becomes \$(.*?)\$/))) { const [w, r] = [0.8, 0.3]; const base = (x, y) => f(x, y) - (has ? f(1e-9, 1e-9) : 0); return near(val(m[1], { r, '\\theta': w, theta: w }), base(r * Math.cos(w), r * Math.sin(w)), 1e-6); } if ((m = l.match(/Along \$y = mx\$, \$f = (.*?)\$/))) return near(val(m[1], { x: 0.3, m: 0.7 }), f(0.3, 0.21)); if ((m = l.match(/Along \$y = x\^2\$, \$f = (.*?)(?: = (.*?))?\$/))) { if (/tends to 0/.test(l)) return Math.abs(f(1e-3, 1e-6)) < 1e-3; return near(val(m[1], { x: 0.2 }), f(0.2, 0.04)) && near(val(m[2]), f(0.2, 0.04)); } if (/straight line\.$/.test(l)) return true; if (/no limit/.test(l)) return !has; if (/depends on the direction/.test(l)) return !has; if (/(\\to|limit is) /.test(l)) return has; return true; }); return flawIs(q, bad, /shrinks it to nothing|three factors|may bend|constant is left/); },
    // Along x = e^{-u}, y = e^{-w} the logarithm of the fraction is worked out without powers that vanish. It must fall on every path, or not.
    (q, a) => { const [b, p, k, n, c] = get(q.ask, /^\$\\frac\{\|x\|\^a \|y\|(?:\^(\d+))?\}\{\(?x\^\{?(\d+)\}? \+ (\d*)y\^\{?(\d+)\}?(?:\)\^(\d+))?\}\$ tends/).map((v) => Number(v || 1)), log = (al, u, w) => { const s = -p * u, t = Math.log(k) - n * w, m = Math.max(s, t); return -al * u - b * w - c * (m + Math.log(Math.exp(s - m) + Math.exp(t - m))); }, top = (al) => { let m = -Infinity; for (let i = 1; i < 2000; i++) { const f = i / 2000, [u, w] = [f, 1 - f]; m = Math.max(m, (log(al, 2e6 * u, 2e6 * w) - log(al, 1e6 * u, 1e6 * w)) / 1e6); } return m; }; return top(a[0] + 0.15) < 0 && top(a[0] - 0.15) > 0; },
  ],
  'slopes-and-planes': [
    (q, a) => { const [u, v] = get(q.ask, /f_x = (.*?)\$ and \$f_y = (.*?)\$/), P = F2(u), Q = (x, y) => val(v, { x, y, K: a[0] }); return [[1.1, 0.7], [0.6, 1.3]].every(([x, y]) => near(dy(P, x, y), dx(Q, x, y), 1e-5)); },
    (q) => { const f = F2(get(q.ask, /z = (.*?)\$ at/)[0]), [a, b] = pair(q.ask.match(/above \$(.*?)\$/)[1]); return { near: f(a, b) - a * dx(f, a, b) - b * dy(f, a, b), tol: 1e-5 }; },
    (q) => { const g = F2(get(q.ask, /= (.*?)\$ and/)[0]), [p, r] = pair(q.ask.match(/towards \$(.*?)\$/)[1]), h = 1e-3, L = Math.hypot(p, r), s = (x, y) => (g(h * x, h * y) - g(-h * x, -h * y)) / 2 / h; return { near: [s(1, 0), s(0, 1), s(p / L, r / L)], tol: 1e-4 }; },
    (q) => { const g = F2(get(q.ask, /= (.*?)\$ and/)[0]), h = 1e-5, k = 1e-2, fx = (y) => (g(h, y) - g(-h, y)) / 2 / h, fy = (x) => (g(x, h) - g(x, -h)) / 2 / h; return { near: [(fx(k) - fx(-k)) / 2 / k, (fy(k) - fy(-k)) / 2 / k], tol: 1e-3 }; },
  ],
};
void assert;
