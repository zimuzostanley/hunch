// Checks for chapter 26, fifth pass. A skin is measured by itself: the curve is cut into thousands of short straight pieces,
// and each of them sweeps out a band of a cone, whose area is known from school. No derivative is taken.
import { fun, get, maths, near, val } from './kit.js';
import { assert, only } from './dkit.js';
import { seq } from './gkit.js';

const { PI, hypot } = Math;
/** The skin swept out by the points (x, y), t from a to b, at the distance far(x, y) from the axis. */
const skin = (at, a, b, far = (x, y) => y, n = 6000) => { let s = 0, p = at(a); for (let i = 1; i <= n; i++) { const q = at(a + ((b - a) * i) / n); s += PI * (far(...p) + far(...q)) * hypot(q[0] - p[0], q[1] - p[1]); p = q; } return s; };
const graph = (f) => (x) => [x, f(x)];
const cosh = (x) => (Math.exp(x) + Math.exp(-x)) / 2;

export default { new: { 'bands-of-skin': [
  (q) => { const f = fun(get(q.ask, /curve \$y = (.*?)\$/)[0]), h = 1e-4; return only(q, (o) => { const F = fun(maths(o)[0].replace(/\\,dx$/, '')); return [0.4, 0.9].every((x) => near(F(x), skin(graph(f), x, x + h, undefined, 4) / h, 3e-3)); }); },
  (q) => { const [a, b, c, d] = get(q.ask, /from \$\((-?\d+), (\d+)\)\$ to \$\((-?\d+), (\d+)\)\$/).map(Number); return { near: skin((t) => [a + t * (c - a), b + t * (d - b)], 0, 1, undefined, 50) / PI, tol: 1e-9 }; },
  (q) => { const [b, a, S] = get(q.ask, /moves (\d+) cm away from the axis for every (\d+) cm along it\. .*? (\d+) cm²/).map(Number), true_ = skin(graph((x) => (b / a) * x), 0, 1), flat = PI * (b / a), found = /and finds/.test(q.ask); return { near: found ? (S * true_) / flat : (S * flat) / true_, tol: 1e-6 }; },
  (q) => { const [H, R] = get(q.ask, /is (\d+) cm long and its end has the radius ([\d.]+) cm/).map(Number), n = 4000, y = (x) => (R / H) * x; let v = 0, s = 0; for (let i = 0; i < n; i++) { const m = y(((i + 0.5) * H) / n); v += (PI * m * m * H) / n; s += (2 * PI * m * H) / n; } const V = v / ((PI * R * R * H) / 3), S = s / skin(graph(y), 0, H);
    return only(q, (o) => { const k = o.includes('$') ? val(maths(o)[0]) : 1, both = /^Both/.test(o), [x, z] = both ? [k, k] : /^The volume to the cone's/.test(o) ? [1, k] : [k, 1]; return near(V, x, 1e-3) && near(S, z, 1e-3); }); },
  (q) => { const [f, b, s] = get(q.ask, /curve \$y = (.*?)\$ from \$x = 0\$ to \$x = (\d+)\$.* weighs (\d+) gram/); return { near: (Number(s) * skin(graph(fun(f)), 0, Number(b))) / PI, tol: 1e-5 }; },
  (q) => { const [f, b, s] = get(q.ask, /curve \$y = (.*?)\$, from \$x = 0\$ to \$x = (\d+)\$, about the \$y\$-axis.* coat of (\d+) gram/); return { near: (Number(s) * skin(graph(fun(f)), 0, Number(b), (x) => x)) / PI, tol: 1e-5 }; },
  (q) => { const [f, a, b, I] = get(q.claim, /curve \$y = (.*?)\$ from \$x = (\d+)\$ to \$x = (\d+)\$ .* area \$(\\int.*?)\$/), F = fun(I.replace(/^\\int_\{\d+\}\^\{\d+\} /, '').replace(/\\,dx$/, '')), A = Number(a), n = 4000, w = (Number(b) - A) / n; let s = 0; for (let i = 0; i < n; i++) s += F(A + (i + 0.5) * w) * w; assert.ok(I.startsWith(`\\int_{${a}}^{${b}}`)); return near(s, skin(graph(fun(f)), A, Number(b)), 1e-5) && seq(q, [/^Mark points/, /^Spun round/, /^The Mean Value/, /^On a short step/, /^Added up/]); },
  (q, [A, B]) => { const [s, R, side] = get(q.ask, /radius (\d+) cm has its centre (\d+) cm .* half that is (farther|nearer)/), S = Number(s), D = Number(R), out = side === 'farther', go = (t) => [S * Math.sin(t), D + S * Math.cos(t)]; const area = out ? skin(go, -PI / 2, PI / 2) : skin(go, PI / 2, (3 * PI) / 2); return Number.isInteger(A) && Number.isInteger(B) && near(A * PI * PI + B * PI, area, 1e-6); },
  (q) => { const a = Number(get(q.ask, /y = (\d+)\\cosh/)[0]), y = (x) => a * cosh(x / a), L = 0.7 * a, n = 6000; let v = 0; for (let i = 0; i < n; i++) v += (PI * y(((i + 0.5) * L) / n) ** 2 * L) / n; const k = skin(graph(y), 0, L) / v, m = q.ask.match(/volume \$(\d+)\\pi/); return { near: m ? Number(m[1]) * k : Number(get(q.ask, /skin has the area \$(\d+)\\pi/)[0]) / k, tol: 1e-5 }; },
] } };
