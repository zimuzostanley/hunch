// Chapter 19, deeper pass. Every claim about a start or a rule is tested by running it.
import { diff, fun, get } from './kit.js';
import { assert, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s));
const slope = (f, x) => { const h = 1e-5 * (Math.abs(x) + 0.1); return (f(x + h) - f(x - h)) / 2 / h; }, step = (f) => (x) => x - f(x) / slope(f, x);
/** The functions of the second rung, with real odd roots and moduli, from their TeX. */
const real = (t) => { let m; if ((m = t.match(/^(-?\d*)(\(x[-+]\d+\)|x)\^\{1\/(\d)\}$/))) { const u = fun(m[2]), k = m[1] === '' ? 1 : m[1] === '-' ? -1 : num(m[1]); return (x) => k * Math.sign(u(x)) * Math.abs(u(x)) ** (1 / num(m[3])); } if ((m = t.match(/^(-?\d*)\\sqrt\{\|(.*?)\|\}$/))) { const u = fun(m[2]), k = m[1] === '' ? 1 : m[1] === '-' ? -1 : num(m[1]); return (x) => k * Math.sqrt(Math.abs(u(x))); } if ((m = t.match(/^(-?\d*)\\frac\{(.*?)\}\{\\sqrt\{\|(.*?)\|\}\}$/))) { const u = fun(m[2]), k = m[1] === '' ? 1 : m[1] === '-' ? -1 : num(m[1]); return (x) => k * u(x) / Math.sqrt(Math.abs(u(x))); } return fun(t); };

export default {
  'newton-fate': [
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$ from \$x_0 = (.*?)\$/), f = fun(t), x0 = num(a), n = step(f), x1 = n(x0); let x = x0; for (let i = 0; i < 60; i++) x = n(x); if (/e\^\{-x\}/.test(t)) { let a = -20, b = 60; while (f(a) * f(b) > 0) b -= 1; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } x = (a + b) / 2; } assert.ok(Math.abs(f(x)) < 1e-6); return only(q, (o) => (Math.abs(x1 - x) < 1e-6 ? /^Exactly/ :(x1 - x) * (x0 - x) < 0 ? /other side/ : Math.abs(x1 - x) < Math.abs(x0 - x) ? /^Between/ : /^Farther/).test(o)); },
    (q) => { const [t, a] = get(q.ask, /f\(x\) = (.*?)\$, starting from \$x_0 = (.*?)\$/), f = real(t), n = step(f), v = [num(a)]; if (Math.abs(slope(f, v[0])) < 1e-6) return only(q, (o) => /tangent is level/.test(o)); for (let i = 0; i < 40; i++) v.push(n(v[i])); if (Math.abs(v[4] - v[2]) < 1e-3 && Math.abs(v[4] - v[3]) > 0.5) return only(q, (o) => /two numbers/.test(o)); if (Math.abs(v[8] - v[7]) > Math.abs(v[3] - v[2]) + 1) return only(q, (o) => /farther and farther/.test(o)); const d = v.slice(1).map((x, i) => Math.abs(x - v[i])); return only(q, (o) => (d[9] < 1e-7 ? /square/ : /same factor/).test(o)); },
    (q, a0) => { if (/fewest/.test(q.ask)) { const [k, a, T] = get(q.ask, /\\approx ([\d.]+)\\,e_n\^2\$.*e_0 = 10\^\{-(\d+)\}\$\. .* below \$10\^\{-(\d+)\}\$/).map(num); let L = -a, n = 0; while (L >= -T) { L = 2 * L + Math.log10(k); n++; } return n; } void a0; const [k, a, n] = get(q.ask, /\\approx ([\d.]+)\\,e_n\^2\$.* = 10\^\{-(\d+)\}\$, then \$e_\{(\d+)\}/).map(num); let L = -a; for (let i = 0; i < n; i++) L = 2 * L + Math.log10(k); return { near: -L, tol: 1e-9 }; },
    (q, a) => { const d = num(a), [t, h] = get(q.ask, /f\(x\) = (.*?)\$ leads to the root \$x = (-?\d+)\$/), f = fun(t), n = step(f), H = num(h), run = (x) => { for (let i = 0; i < 200; i++) x = n(x); return x; }; return near(n(H + d) - H, -d, 1e-4) && [0.2, 0.7, 0.97].every((c) => [1, -1].every((s) => Math.abs(run(H + s * c * d) - H) < 1e-6)) && Math.abs(n(H + 1.03 * d) - H) > 1.03 * d; },
  ],
  'feeding-back': [
    (q) => { const [p, t] = get(q.ask, /\$x = (-?\d+)\$ is a fixed point of \$g\(x\) = (.*?)\$/), g = fun(t), P = num(p); assert.ok(near(g(P), P)); const e = [1e-4]; for (let i = 0; i < 6; i++) e.push(g(P + e[i]) - P); const flip = e[1] * e[0] < 0, inn = Math.abs(e[6]) < Math.abs(e[0]); return only(q, (o) => o.startsWith(inn ? 'It closes in' : 'It moves away') && /side to side/.test(o) === flip); },
    (q) => { const t = get(q.ask, /x_\{n\+1\} = (.*?)\$ is/)[0].replace(/x_n/g, 'x'), g = fun(t); let x = null; for (const s of [0.05, 0.3, 1, 3]) { let y = s; for (let i = 0; i < 400; i++) y = g(y); if (Number.isFinite(y) && y > 0) x = y; } return { near: x, tol: 1e-6 }; },
    (q) => { const [p, t] = get(q.ask, /\$x = (-?\d+)\$ is a root of \$f\(x\) = (.*?)\$/), f = fun(t); assert.ok(Math.abs(f(num(p))) < 1e-9); return { near: 1 / diff(f, num(p)), tol: 1e-4 }; },
    (q) => { const [r, M, m, K] = get(q.claim, /^\$f\((-?\d+)\) = 0\$, .* \\le (\d+)\$ and .* \\ge (\d+)\$\. .* \\le (.*?)\\,\|/); assert.ok(near(val(K), num(M) / 2 / num(m))); assert.ok(q.claim.includes(`x_{n+1}${num(r) ? (num(r) > 0 ? ` - ${r}` : ` + ${-r}`) : ''}|`)); return starts(q, ['The tangent at', 'The left side is 0', 'first two terms', 'So $x_{n+1}', 'The size of']); },
  ],
};
