// Chapter 30, deeper pass. Series are added up, coefficients come from contour sums, and complex numbers are multiplied out.
import { fun, get, lim } from './kit.js';
import { assert, firstBad, flawIs, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), clean = (s) => s.replace(/\\left|\\right|\\,/g, '').replace(/\\cdot/g, '*');
const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], C = (s) => { const m = s.replace(/\s/g, '').match(/^([+-]?\d+)?(?:([+-]?\d*)i)?$/); const k = m[2]; return [num(m[1] ?? 0), k === undefined ? 0 : k === '' || k === '+' ? 1 : k === '-' ? -1 : num(k)]; };
/** The sum of a series given by the TeX of its term: terms are evaluated until they no longer matter. */
const total = (s, lo, env = {}, M = 80) => { let t = 0; for (let n = lo; n < M; n++) t += val(clean(s), { ...env, n }); return t; };
const term_ = (s) => { const m = s.match(/\\sum_\{n=(\d)\}\^\{\\infty\} (.*?)\$/); return [m[2], num(m[1])]; };

export default {
  'window-of-convergence': [
    (q) => { const [f, b, c, x] = get(q.ask, /c_n(.*?)\^n\$ converges at \$x = (-?\d+)\$ and diverges at \$x = (-?\d+)\$.*at \$x = (-?\d+)\$\?/), a = -fun(f)(0), D = (t) => Math.abs(num(t) - a), i = D(x) < D(b) ? 0 : D(x) > D(c) ? 2 : 3; return only(q, (o) => o === ['It converges absolutely', 'It converges, but it need not converge absolutely', 'It diverges', 'It can do either'][i]); },
    (q) => { const f = fun(get(q.claim, /series of \$(.*?)\$ in/)[0]), k = f(0) / f(1) - 1, R = 1 / Math.sqrt(k); const bad = firstBad(q, (l) => { let m; if ((m = l.match(/Take out \$(.*?)\$.*?u = (.*?)\$/))) return near(val(m[1]) / (1 - val(m[2], { x: 0.4 })), f(0.4)); if (/exactly when/.test(l)) return true; if ((m = l.match(/\|x\| < (.*?)\$/))) return near(val(m[1]), R); if (/converges there/.test(l)) return false; m = l.match(/pm ?(.*?)\$/); return near(val(m[1]), R); }); return flawIs(q, bad, [null, null, /root must be taken|turned into one for/, /have no limit/][bad]); },
    (q) => { const f = fun(get(q.ask, /\$(\\frac.*?)\$ is written/)[0]), a = -fun(get(q.ask, /powers of \$(.*?)\$/)[0])(0); if (/radius/.test(q.ask)) { let R = 1e9; for (let i = -7200; i <= 7200; i++) { const x = i / 6 / 100; if (!Number.isFinite(f(x)) || Math.abs(f(x)) > 1e9) R = Math.min(R, Math.abs(x - a)); } return { near: R, tol: 1e-3 }; } const n = num(q.ask.match(/coefficient of \$[^$]*\)\^(\d)\$/)?.[1] ?? 1), h = 0.02, F = (k) => f(a + k * h); const T = [(F(1) - F(-1)) / 2 / h - (F(2) - 2 * F(1) + 2 * F(-1) - F(-2)) / 12 / h, (-F(2) + 16 * F(1) - 30 * F(0) + 16 * F(-1) - F(-2)) / 24 / h / h, (F(2) - 2 * F(1) + 2 * F(-1) - F(-2)) / 12 / h ** 3]; return { near: T[n - 1], tol: 0.02 * Math.max(1e-4, Math.abs(T[n - 1])) }; },
    (q) => { const [l, m, a] = get(q.ask, /\\frac\{1\}\{(.*?)\((x\^2.*?)\)\}\$ .* powers of \$(.*?)\$/), c = -fun(a)(0), q1 = -fun(l)(0), g = fun(m), p = -(g(1) - g(-1)) / 4, s2 = g(0) - p * p; assert.ok(s2 > 0); return { near: Math.min(Math.abs(q1 - c), Math.hypot(p - c, Math.sqrt(s2))), tol: 1e-9 }; },
  ],
  'series-at-work': [
    (q) => { const [s, lo] = term_(q.ask), x = 0.03, v = [x, -x, x / 2].map((z) => total(s, lo, { x: z })); return only(q, (o) => { const g = fun(clean(o.slice(1, -1))); return [x, -x, x / 2].every((z, i) => near(g(z) * 1e4, v[i] * 1e4, 1e-7)); }); },
    (q) => { const f = fun(get(q.ask, /x \\to 0\} (.*?)\$/)[0]), h = 0.01, A = (f(h) + f(-h)) / 2, B = (f(h / 2) + f(-h / 2)) / 2; return { near: (4 * B - A) / 3, tol: 2e-3 }; },
    (q) => { const [s, lo] = term_(q.ask), big = /\\ln R/.test(q.ask); const v = big ? (() => { const [p] = get(s, /left\((.*?)\\right/), x = val(p), alt = /-1/.test(s); let t = 0; for (let n = 1; n < 4000; n++) t += ((alt && n % 2 === 0 ? -1 : 1) * x ** n) / n; return Math.exp(t); })() : total(s, lo, {}, 100); return { near: v, tol: 1e-6 }; },
    (q) => { const [b, x] = [...q.claim.matchAll(/c_n (\(?-?\d+\)?)\^n/g)].map((m) => Math.abs(num(m[1].replace(/[()]/g, '')))), k = q.lines[3].match(/ratio \$(.*?)\$/); return x < b && near(val(k[1]), x / b) && starts(q, ['tend to 0', 'bounded', 'Hence', 'geometric series', 'By comparison']); },
    (q) => { const [f, m] = get(q.ask, /y' = (.*?)\$ and .*of \$x\^(\d)\$/), F = fun(f.replace(/xy/, 'x*y'), 'x', { y: 1 }), a = F(0), b = F(1) - a, Y = (x) => Math.exp(a * x + (b * x * x) / 2), n = 64, R = 0.5; let s = 0; for (let i = 0; i < n; i++) { const t = (2 * Math.PI * i) / n, z = [R * Math.cos(t), R * Math.sin(t)], z2 = mul(z, z), e = [a * z[0] + (b * z2[0]) / 2, a * z[1] + (b * z2[1]) / 2]; s += Math.exp(e[0]) * Math.cos(e[1] - num(m) * t); } void Y; return { near: (num(q.ask.match(/y\(0\) = (\d+)/)[1]) * s) / n / R ** num(m), tol: 1e-6 }; },
  ],
  'complex-turns': [
    (q) => { const [z, w] = get(q.ask, /\$\((.*?)\)\((.*?)\) = A/); return mul(C(z), C(w)); },
    (q) => { const [px, py, w, dir, x, y] = get(q.ask, /point \$\((-?\d+), (-?\d+)\)\$ is given a (quarter|half) turn ?(counterclockwise|clockwise)? about the point \$\((-?\d+), (-?\d+)\)\$/), t = w === 'half' ? Math.PI : dir === 'clockwise' ? -Math.PI / 2 : Math.PI / 2, [u, v] = [num(px) - num(x), num(py) - num(y)]; return { near: [num(x) + u * Math.cos(t) - v * Math.sin(t), num(y) + u * Math.sin(t) + v * Math.cos(t)], tol: 1e-9 }; },
    (q) => { const [m, b, n] = get(q.ask, /out \$(\d*)\((.*?)\)\^\{(\d+)\}/); let z = [m ? num(m) : 1, 0]; for (let i = 0; i < num(n); i++) z = mul(z, C(b)); return z; },
    (q) => { const f = fun(get(q.ask, /time \$t\$ is \$(.*?)\$/)[0], 't'), n = 40000; let d = 0, s = 0; for (let i = 0; i < n; i++) { const t = (7 * i) / n; d = Math.max(d, Math.abs(f(t))); s = Math.max(s, Math.abs(f(t + 1e-5) - f(t - 1e-5)) / 2e-5); } return { near: [d, s], tol: 1e-4 }; },
    (q) => { const [A, T, B, n] = get(q.ask, /= (\d+)e\^.*After (\d+) full turns? .* 0 is (\d+)\. .* after (\d+) full/).map(num); return { near: A * (B / A) ** (n / T), tol: 1e-6 }; },
    (q) => { const [c, s] = get(q.ask, /theta = (.*?)\$\. Find \$\\sum_\{n=0\}\^\{\\infty\} (.*?)\\cos n/), t = Math.acos(val(c)); let v = 0; for (let n = 0; n < 200; n++) v += val(clean(s), { n }) * Math.cos(n * t); return { near: v, tol: 1e-6 }; },
  ],
};
void lim;
