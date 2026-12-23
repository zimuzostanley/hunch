// Chapter 21, deeper pass. Integrals are added up numerically, and an antiderivative is tested by its slope and for jumps.
import { diff, fun, get } from './kit.js';
import { assert, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));

export default {
  'trusting-ftc': [
    (q) => { let m; if ((m = q.ask.match(/F\((-?\d+)\) = (-?\d+)\$, \$F\((-?\d+)\) = (-?\d+)\$ and \$G\(-?\d+\) = (-?\d+)/))) return num(m[5]) + num(m[4]) - num(m[2]); if ((m = q.ask.match(/F\((-?\d+)\) = (-?\d+)\$ and \$\\int_\{(-?\d+)\}\^\{(-?\d+)\} F'\(x\)\\,dx = (-?\d+)/))) { assert.equal(m[1], m[4]); return num(m[2]) - num(m[5]); } m = q.ask.match(/F\((-?\d+)\) = (-?\d+)\$ and \$\\int_\{(-?\d+)\}\^\{(-?\d+)\} \(f\(x\) ([+-]) (\d+)\)\\,dx = (-?\d+)/); assert.equal(m[1], m[3]); return num(m[2]) + num(m[7]) - num(m[5] + m[6]) * (num(m[4]) - num(m[3])); },
    (q) => { const [a, b, f, F] = get(q.ask, /\\int_\{(-?\d+)\}\^\{(-?\d+)\} (.*?)\\,dx\$ as .*?F\(x\) = (.*?)\$/), abs = (s) => { const m = s.match(/^(\d*)\\ln\|(.*?)\|$/); if (!m) return fun(s); const u = fun(m[2]); return (x) => (m[1] === '' ? 1 : num(m[1])) * Math.log(Math.abs(u(x))); }, g = fun(f), G = abs(F), [A, B] = [num(a), num(b)], pts = Array.from({ length: 19 }, (_, i) => A + ((B - A) * (i + 0.37)) / 19); let i; if (!pts.filter((x) => Math.abs(x - Math.round(x)) > 0.05).every((x, _, all) => Math.abs(diff(G, x) - g(x)) <= 2e-3 * Math.max(...all.map((z) => Math.abs(g(z)))))) i = 1; else { let blow = false, jump = false; for (let x = A; x <= B; x++) { if (!(Math.abs(g(x + 1e-7)) < 50 * Math.abs(g(x + 1e-3)) + 1) || !(Math.abs(g(x - 1e-7)) < 50 * Math.abs(g(x - 1e-3)) + 1)) blow = true; else if (x > A && x < B && Math.abs(G(x + 1e-7) - G(x - 1e-7)) > 0.1 + 1e-5 * Math.abs(G(x + 1e-7))) jump = true; } i = blow ? 2 : jump ? 3 : 0; }
      return only(q, (o) => [/^Yes/, /not the integrand/, /blows up/, /jumps/][i].test(o)); },
    (q) => { const [c, t, v] = get(q.ask, /\\int_\{(-?\d+)\}\^\{x\} f\(t\)\\,dt = (.*?)\$ for every .* \$f\((-?\d+)\)\$/), T = (x, d) => val(t, { x, d }), d = -T(num(c), 0); return { near: [d, diff((x) => T(x, d), num(v))], tol: 1e-5 }; },
    (q, y) => { const [t, b, inn, x0] = get(q.ask, /f\(x\) = (.*?)\\int_\{0\}\^\{(\d+)\} (.*?)\\,dt\$ for every \$x\$\. Find \$f\((\d+)\)/), w = inn.startsWith('t') ? (x) => x : () => 1, B = num(b), f = (J) => (x) => val(`${t}J`, { x, J }), I = (J) => { const g = f(J), n = 40, h = B / n; let s = 0; for (let i = 0; i <= n; i++) s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * w(i * h) * g(i * h); return (s * h) / 3; }; const I0 = I(0), J = I0 / (1 - (I(1) - I0)); assert.ok(near(I(J), J, 1e-6)); return { near: f(J)(num(x0)), tol: Math.abs(y) * 1e-6 + 1e-6 }; },
  ],
  'ftc-proofs': [
    (q) => { const [a, t] = get(q.ask, /\\int_\{(-?\d+)\}\^\{x\} (.*?)\\,dt/), g = (x) => val(t, { t: x }); let at = null; for (let x = -9; x <= 12; x++) if (Math.abs(g(x)) < 1e-9 && g(x - 0.1) > 0 && g(x + 0.1) < 0) at = x; return { near: [at, at === num(a) ? 0 : integ(g, num(a), at, 6000)], tol: 1e-3 }; },
    (q) => { const [a, x, v, y] = get(q.claim, /\\int_\{(-?\d+)\}\^\{x\}.* \$f\((-?\d+)\) = (-?\d+)\$\. .* \\to (-?\d+)\$ as/); return num(x) > num(a) && v === y && starts(q, ['The total up to', 'least value $m$', 'two rectangles', 'Divide by $h', 'squeezed']); },
    (q) => { const [a, b, p, s, a2, b2, d] = get(q.claim, /\[(-?\d+), (-?\d+)\]\$, .*F\(-?\d+\) = (-?\d+)\$ and \$F\(-?\d+\) = (-?\d+)\$\. .*_\{(-?\d+)\}\^\{(-?\d+)\} f\(x\)\\,dx = (-?\d+)/); return a === a2 && b === b2 && num(s) - num(p) === num(d) && starts(q, ['Cut $[', 'Mean Value Theorem', "Since $F' = f", 'So $\\sum', 'Let the pieces shrink']); },
  ],
};
