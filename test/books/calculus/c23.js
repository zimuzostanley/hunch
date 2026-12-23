// Chapter 23, deeper pass. Unknown functions are replaced by polynomials that fit the data; everything else is added up numerically.
import { diff, fun, get } from './kit.js';
import { assert, firstBad, flawIs, integ, near, only, val } from './dkit.js';

const num = Number, starts = (q, w) => w.every((s, i) => q.lines[i].includes(s)), D1 = (f, x) => diff(f, x, 1e-3), W = (n) => integ((x) => Math.sin(x) ** n, 0, Math.PI / 2, 3000);
/** a + b(x-p) + ... : coefficients of a polynomial meeting linear conditions, by elimination. */
const solve = (M) => { const n = M.length; for (let i = 0; i < n; i++) { const p = M.slice(i).reduce((b, row, k) => (Math.abs(row[i]) > Math.abs(M[b][i]) ? k + i : b), i); [M[i], M[p]] = [M[p], M[i]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((row, i) => row[n] / row[i]); };
const poly = (c) => (x) => c.reduce((s, a, i) => s + a * x ** i, 0), dpoly = (c) => c.slice(1).map((a, i) => a * (i + 1));

export default {
  'move-the-derivative': [
    (q) => { const [u, k, f] = get(q.ask, /u = (.*?)\$ and \$dv = (.*?)\\,dx\$\. Then \$\\int (.*?)\\,dx =/), U = fun(u, 'x'), V1 = fun(k, 'x'), F = fun(f, 'x'); assert.ok(near(U(1.2) * V1(1.2), F(1.2), 1e-6));
      // v is an antiderivative of dv, vanishing at 0 for powers and free of constants otherwise: g/u' must have derivative dv/dx.
      return only(q, (o) => { const g = fun(o.slice(1, -1), 'x'), v = (x) => g(x) / D1(U, x); return [0.31, 0.72, 1.13].every((x) => near(D1(v, x), V1(x), 1e-3 * (1 + Math.abs(V1(x))))); }); },
    (q) => { const [a, p, b, s, J, w] = get(q.ask, /f\((-?\d+)\) = (-?\d+)\$, \$f\((-?\d+)\) = (-?\d+)\$ and .*? f\(x\)\\,dx = (-?\d+)\$\. Find \$\\int_\{.*?\}\^\{.*?\} (.*?)\\,f'/).map((x, i) => (i < 5 ? num(x) : x)), c = solve([[1, a, a * a, p], [1, b, b * b, s], [b - a, (b * b - a * a) / 2, (b ** 3 - a ** 3) / 3, J]]), L = fun(w.replace(/^\((.*)\)$/, '$1'), 'x'), d = poly(dpoly(c)); return { near: integ((x) => L(x) * d(x), a, b, 4000), tol: 1e-2 }; },
    (q) => { const [e, c] = get(q.claim, /\$(e\^\{\d*x\})(\\cos \d*x)\$/), s = c.replace('cos', 'sin'), p = num(e.match(/\d+/)?.[0] ?? 1), k = num(c.match(/\d+/)?.[0] ?? 1), n = p * p + k * k, F = (x) => (Math.exp(p * x) * (p * Math.cos(k * x) + k * Math.sin(k * x))) / n, G = (x) => (Math.exp(p * x) * (p * Math.sin(k * x) - k * Math.cos(k * x))) / n;
      const bad = firstBad(q, (l) => { if (/has no antiderivative/.test(l)) return false; const m = l.match(/: \$([^$]*?) = ([^$]*?)\$\.?$/) ?? l.match(/\$(K) = (K)\$/); assert.ok(m, l); const side = (t) => { const z = t.replace(/^.*K = (?=\\int)/, '').replaceAll(`\\int ${e}${s}\\,dx`, 'G').replace(/\\left|\\right/g, ''); return (x) => val(z, { x, K: F(x), G: G(x) }); }, [A, B] = [side(m[1]), side(m[2])]; return [0.2, 0.5].every((x) => near(D1(A, x), D1(B, x), 1e-5 * (1 + Math.abs(D1(A, x))))); });
      return flawIs(q, bad, [/never/, /wrong sign/, /only one of its terms/, /wrong sign|nothing about/][bad]); },
    (q) => { const v = [...q.ask.matchAll(/f('?)\((-?\d+)\) = (-?\d+)/g)].map((m) => [m[1], num(m[2]), num(m[3])]), [w] = get(q.ask, /\^\{-?\d+\} (.*?)\\,f''/), L = fun(w.replace(/^\((.*)\)$/, '$1'), 'x'), c = solve(v.map(([d, x, y]) => (d ? [0, 1, 2 * x, 3 * x * x, y] : [1, x, x * x, x ** 3, y]))), d2 = poly(dpoly(dpoly(c))); return { near: integ((x) => L(x) * d2(x), v[0][1], v[1][1], 6000), tol: 2e-2 }; },
    (q) => { const [f, lo, hi] = get(q.ask, /f\(x\) = (.*?)\$ is .*?\\int_\{(-?\d+)\}\^\{(-?\d+)\} g/), F = fun(f), inv = (y) => { let [a, b] = [-1, 5]; for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (F(m) < y) a = m; else b = m; } return a; }; const g = (n) => integ(inv, num(lo), num(hi), n); return { near: (4 * g(2400) - g(1200)) / 3, tol: 2e-2 }; },
  ],
  'parts-machines': [
    (q, a) => { const [p, t, x] = get(q.ask, /\\int \((.*?)\)\\(sin|cos) x\\,dx .*?\$A\((-?\d+)\)/), P = fun(p, 'x'), X = num(x), w = Math[t], F = (z) => integ((s) => P(s) * w(s), X, z, 4000), I1 = F(X + Math.PI); // two shifts by pi and pi/2 cannot separate A from B directly, so rebuild both from P and test them.
      const h = 1e-2, d = (f, z) => (f(z + h) - f(z - h)) / 2 / h, d2 = (f, z) => (f(z + h) - 2 * f(z) + f(z - h)) / h / h, d3 = (z) => (P(z + 2 * h) - 2 * P(z + h) + 2 * P(z - h) - P(z - 2 * h)) / 2 / h ** 3, A = (z) => (t === 'sin' ? d(P, z) - d3(z) : P(z) - d2(P, z)), B = (z) => (t === 'sin' ? d2(P, z) - P(z) : d(P, z) - d3(z)), G = (z) => A(z) * Math.sin(z) + B(z) * Math.cos(z); assert.ok(near(G(X + Math.PI) - G(X), I1, 0.02)); return near(a[0], A(X), 1e-2) && near(a[1], B(X), 1e-2); },
    (q, a) => { const m = q.ask.match(/\\int_\{0\}\^\{(.*?)\} (.*)\\,dx = (.*?)\$/), hi = val(m[1].replace(/\\pi/g, `(${Math.PI})`)), f = fun(m[2], 'x'), n = 20000, r = Math.sqrt(hi), v = integ((w) => f(w * w) * 2 * w, 0, r, n); return near(v, m[3] === 'K\\pi' ? a[0] * Math.PI : a[0] * Math.exp(num(m[3].match(/\{(\d+)\}/)[1])) + a[1], 1e-5 * (1 + Math.abs(v))); },
    (q) => { const [c, n, a, b, l] = get(q.claim, /\\pi\/(\d+)\}.*W_\{(\d+)\} = \\frac\{(\d+)\}\{(\d+)\}\\,W_\{(\d+)\}/).map(num); return b === n && near(W(n) / W(l), a / b, 1e-6) && c % 2 === 0 && starts(q, ['Split off one sine', 'boundary term', 'What is left is', 'Replace $\\cos^2$', 'on both sides']); },
    (q, a) => { const m = q.ask.match(/Then \$(\d*)W_\{(\d+)\}W_\{(\d+)\} =/); if (m) return near(((m[1] ? num(m[1]) : 1) * W(num(m[2])) * W(num(m[3]))) / Math.PI, a[0], 1e-7); const [k, b, c, d, e] = get(q.ask, /\\frac\{(\d*)W_\{(\d+)\}W_\{(\d+)\}\}\{W_\{(\d+)\}W_\{(\d+)\}\}/); return near(((k ? num(k) : 1) * W(num(b)) * W(num(c))) / W(num(d)) / W(num(e)), a[0], 1e-6); },
  ],
};
