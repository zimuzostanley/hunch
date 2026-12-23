// Chapter 14, deeper pass. Tangent lines are built numerically and compared with the functions; promised bounds are tried on extreme functions.
import { diff, fun, get } from './kit.js';
import { assert, near, only, val } from './dkit.js';

const starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), num = Number;
export default {
  'how-wrong-is-the-line': [
    (q) => { const [t, a, x] = get(q.ask, /to \$f\(x\) = (.*?)\$ at \$x = (-?\d+)\$ .* \$f\((-?[\d.]+)\)/), f = fun(t), A = num(a), X = num(x), h = 1e-3, L = (z) => f(A) + diff(f, A, 1e-5) * (z - A), big = L(X) > f(X), up = f(A + h) + f(A - h) > 2 * f(A); assert.equal(big, !up); return only(q, (o) => /^Too large/.test(o) === big && /bends/.test(o)); },
    (q) => { if (/how small must/.test(q.ask)) { const [h, e, z] = get(q.ask, /step of ([\d.]+) .* wrong by ([\d.]+)\. .* error to be ([\d.]+)\?/).map(num); return { near: Math.sqrt(z / (e / h ** 2)), tol: 1e-3 }; } const [h, e, z] = get(q.ask, /step of ([\d.]+) .* wrong by ([\d.]+)\. .* step of ([\d.]+)\?/).map(num); return { near: (e / h ** 2) * z * z, tol: 1e-6 }; },
    (q) => { const [a, p, m, lo, hi, x] = get(q.ask, /f\((-?\d+)\) = (-?\d+)\$, .*? = (-?\d+)\$, .* between \$(-?\d+)\$ and \$(-?\d+)\$\. .* \$f\((-?[\d.]+)\)/).map(num), go = (c) => { let y = p, v = m; const n = 1000, d = (x - a) / n; for (let i = 0; i < n; i++) { y += v * d + (c * d * d) / 2; v += c * d; } return y; }; return { near: [go(lo), go(hi)], tol: 1e-6 }; },
    (q, [c, E]) => { const [t, a, x] = get(q.ask, /f\(x\) = (.*?)\$, .* \$x = (-?\d+)\$\. At \$x = (-?[\d.]+)\$/), f = fun(t), A = num(a), X = num(x), e = f(X) - f(A) - diff(f, A, 1e-3) * (X - A), h = 1e-2; return near(e, E, 3e-3) && near(((f(c + h) + f(c - h) - 2 * f(c)) / h / h / 2) * (X - A) ** 2, e, 1e-3) && (c - A) * (c - X) < 0; },
    (q) => { const [a, p, m, K, , b, v, B] = get(q.claim, /f\((-?\d+)\) = (-?\d+)\$, .*? = (-?\d+)\$ .* \\le (\d+)\$ on \$\[(-?\d+), (-?\d+)\]\$, then .* - \(?(-?\d+)\)?\| \\le ([\d.]+)\$/).map(num); return near(v, p + m * (b - a)) && [K, -K, 0].every((c) => { const f = (t) => p + m * (t - a) + (c / 2) * (t - a) ** 2; return Math.abs(f(b) - v) <= B + 1e-9; }) && near((K / 2) * (b - a) ** 2, B) && starts(q, ['Let $g(t)', 'Cauchy', 'half of an average', 'ordinary mean', 'Since $s(']); },
  ],
  'differentials-at-work': [
    (q) => { const [t, p, h] = get(q.ask, /y = (.*?)\$\. At \$x = (-?\d+)\$ take a step \$dx = (-?[\d.]+)\$/), f = fun(t), P = num(p), H = num(h); return { near: [diff(f, P) * H, f(P + H) - f(P)], tol: 1e-4 }; },
    (q, x) => { const [Q, u, T] = get(q.ask, /Q = (.*?)\$, .* within ([\d.]+)%\. .* within ([\d.]+)%/), k = 1e-6, f = (a, b) => val(Q, { k: 2, x: 3 * (1 + a), y: 5 * (1 + b) }), worst = Math.max(...[1, -1].map((s) => (f(x * k, s * u * k) / f(0, 0) - 1) / k)); return near(worst, num(T), 1e-4); },
    (q, [b, c]) => { const [t, p, z] = get(q.ask, /f\(x\) = (.*?)\$ the steps go from \$(-?\d+)\$ to \$(-?\d+)\$/), f = (x) => val(t, { x, b, c }), step = (x) => x - f(x) / diff(f, x); return near(step(num(p)), num(z), 1e-5) && near(step(num(z)), num(p), 1e-5); },
  ],
  'line-versus-line': [
    (q) => { const [a, y, x] = get(q.ask, /f\((-?\d+)\) = (-?[\d.]+)\$, .* at \$x = (-?[\d.]+)\$/).map(num); return { near: (0 - y) / (x - a), tol: 1e-6 }; },
    (q) => { const [m, a, p] = get(q.claim, /slope \$(-?\d+)\$ through \$\((-?\d+), (-?\d+)\)/).map(num), f = (x) => p + m * (x - a) + (x - a) ** 2 * Math.cos(x); return near(diff(f, a), m, 1e-6) && q.claim.endsWith(`is $${m}$.`) && starts(q, ['definition of $E$', 'Subtract', 'Divide by', 'Let $h']); },
  ],
};
