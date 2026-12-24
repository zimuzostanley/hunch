// Chapter 15, worked out again: grids counted square by square, integrals by quadrature in the original coordinates, series summed.
import { PROOF, area, assert, ev, grab, math, range } from './kit.js';
import { agrees, close, lettersOf, matrices, mid, valueOf, whole } from './kitb.js';
const num = (s) => ev(s), PI = Math.PI;
/** Volume of the unit ball in n dimensions by slicing, one dimension at a time. */
const ball = (n) => { let v = 2; for (let k = 2; k <= n; k++) v *= area((a) => Math.cos(a) ** k, -PI / 2, PI / 2, 400); return v; };
/** Mean of x_1^a x_2^b over the unit sphere in R^n, from Gaussian moments: E x^a E y^b / E |x|^(a+b). */
const gauss = (k) => whole((x) => 2 * x ** k * Math.exp(-x * x / 2), 0, Infinity, 200), sphereMean = (n, a, b) => { const m0 = gauss(0), rad = (k) => whole((x) => x ** (n - 1 + k) * Math.exp(-x * x / 2), 0, Infinity, 200); return ((gauss(a) / m0) * (gauss(b) / m0)) / (rad(a + b) / rad(0)); };
const HAS = [[/finite decimal|total length below|without its rational|Cantor set made/, false], [/middle thirds|frac1n|sin\\frac|open box/, true]], INT = [[/dense set with at most|both coordinates rational|\$x\$ rational|common denominator/, false], [/x < y|sin\\frac|lowest terms|frac12/, true]];
const judge = (list) => (s) => { const m = list.filter(([re]) => re.test(s)); assert.equal(m.length, 1, s); return m[0][1]; };
const limits = (s) => { const m = [...s.matchAll(/\\int_(\{(?:[^{}]|\{[^{}]*\})*\}|.)\^(\{(?:[^{}]|\{[^{}]*\})*\}|.)/g)]; return m.map((x) => [x[1], x[2]].map((y) => y.replace(/^\{(.*)\}$/, '$1'))); };

export default {
  'grid-sums': [
    (q) => { const [n] = grab(q.ask, /frac\{1\}\{(\d+)\}/).map(Number), [m, k] = grab(q.ask, /le y \\le (\d*)x\$, \$0 \\le x \\le (\d+)/).map((x) => Number(x || 1)); let a = 0, b = 0; for (let i = 0; i < k * n; i++) for (let j = 0; j < m * k * n; j++) { if (j + 1 <= m * i) a++; if (j < m * (i + 1)) b++; } return [a / n / n, b / n / n]; },
    (q, a) => a === lettersOf(q, judge(HAS)),
    (q) => { const [L] = grab(q.ask, /numbers of \$\(0, (\d+)\)/).map(Number), [a, b] = grab(q.ask, /at most \$\\frac\{(\d+)\}\{(\d+)\^k\}/).map(Number); let s = 0; for (let k = 60; k; k--) s += a / b ** k; close(q.fields[0].answer / q.fields[1].answer, s, 1e-9); return q.fields[2].answer === L && s < L; },
  ],
  'volume-by-slices': [
    (q) => { const [h] = grab(q.ask, /ends at \$z = (\d+)/).map(Number), [A, B] = grab(q.ask, /with sides \$(.*?)\$ and \$(.*?)\$/); return agrees(q, area((z) => ev(A, { z }) * ev(B, { z }), 0, h, 200)); },
    (q) => { const [, n] = grab(q.ask, /(mathbb R\^(\d))/), e = +(/\\pi\^(\d)/.exec(q.ask)?.[1] ?? 1), k = [...q.ask.matchAll(/\\frac\{x_\d\^2\}\{(\d+)\}/g)].reduce((s, m) => s * Math.sqrt(+m[1]), 1); return agrees(q, (ball(+n) * k) / PI ** e); },
    (q) => { const n = +grab(q.ask, /mathbb R\^\{?(\d+)/)[0]; if (/shell/.test(q.ask)) { const [a, b] = grab(q.ask, /frac\{(\d+)\}\{(\d+)\}/).map(Number); return area((s) => n * s ** (n - 1), a / b, 1); } const [m] = grab(q.ask, /\$(\d*)\|x\|\^2/).map((x) => +(x || 1)), R = +grab(q.ask, /radius \$([\d.]+)/)[0]; return agrees(q, (m * area((s) => s ** (n + 1), 0, R)) / area((s) => s ** (n - 1), 0, R)); },
  ],
  'volume-proofs': [PROOF, PROOF],
  'swap-the-order': [
    (q) => { const [a, m] = grab(q.ask, /between \$y = (\d*)x\^2\$ and \$y = (\d+)x/).map((x) => +(x || 1)), y = +grab(q.ask, /for \$y = (\d+)\$/)[0], ok = (x) => a * x * x <= y + 1e-9 && y <= m * x + 1e-9; let B = 0, lo = Infinity, hi = 0; for (let i = 0; i <= 20000; i++) { const x = (i * m) / a / 20000; B = Math.max(B, m * x); if (ok(x)) { lo = Math.min(lo, x); hi = Math.max(hi, x); } } return Math.abs(B - q.fields[0].answer) < 1e-6 && Math.abs(lo - q.fields[1].answer) < 0.002 && Math.abs(hi * hi - q.fields[2].answer) < 0.05; },
    (q) => { const [a, f, p] = grab(q.ask, /\\int_0\^(\d)\\int_x\^\d (?:x(?:\^\{?(\d)\}?)?)?e\^\{\d*y\^\{?(\d)\}?\}/), c = +(grab(q.ask, /e\^\{(\d*)y/)[0] || 1), has = /\d x/.test(q.ask), e = has ? +(f ?? 1) : 0, A = c * a ** p; // compare the logarithms of both sides, scaled by e^-A
      const I = area((s) => { const y = a * s; return a * mid((x) => x ** e, 0, y, 60) * Math.exp(c * y ** p - A); }, 0.9 * (A > 50), 1, 1000); if (A > 400) return q.fields[0].answer === A && q.fields[1].answer === c * p * (e + 1); close(I, (1 - Math.exp(-A)) / q.fields[1].answer, 2e-3); return q.fields[0].answer === A; },
    (q) => { const c = ev(grab(q.ask, /frac\{(.*?)\(x\^2 - y\^2\)\}/)[0].replace(/^-$/, '-1') || '1'), [a, b] = grab(q.ask, /0 < x \\le (\d+)\$, \$0 < y \\le (\d+)/).map(Number); const F = (X, Y) => mid((s) => { const x = X * s ** 3; let t = 0; const n = 60; for (let i = 0; i < n; i++) { const lo = Math.atan(0), hi = Math.atan(Y / x), u = lo + ((hi - lo) * (i + 0.5)) / n; t += (Math.cos(2 * u) / x) * ((hi - lo) / n); } return t * 3 * X * s * s; }, 0, 1, 300); return Math.abs(c * F(a, b) - q.fields[0].answer) < 2e-3 * Math.abs(c) && Math.abs(-c * F(b, a) - q.fields[1].answer) < 2e-3 * Math.abs(c); },
    (q, a) => a === lettersOf(q, judge(INT)),
  ],
  'fubini-proof': [PROOF, PROOF],
  'change-the-variables': [
    (q) => { const [T] = matrices(q.ask), f = grab(q.ask, /iint_E \((.*?)\)\\,dx/)[0], d = T[0][0] * T[1][1] - T[0][1] * T[1][0], tri = (P) => { const [A, B, C] = P; return (Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2) * ev(f, { x: (A[0] + B[0] + C[0]) / 3, y: (A[1] + B[1] + C[1]) / 3 }); }, u = [T[0][0], T[1][0]], v = [T[0][1], T[1][1]], w = [u[0] + v[0], u[1] + v[1]]; assert.ok(d); return agrees(q, tri([[0, 0], u, w]) + tri([[0, 0], v, w])); },
    (q) => { const ring = q.ask.match(/ring \$(\d) .*?\\le (\d)\$/), [a, b] = ring ? ring.slice(1).map(Number) : [0, Math.sqrt(+grab(q.ask, /y\^2 \\le (\d+)/)[0])], ang = num(grab(q.ask, /between 0 and \$(.*?)\$/)[0]), f = grab(q.ask, /iint_E (.*?)\\,dx/)[0]; const n = 4000; let s = 0; for (let i = 0; i < n; i++) { const r = a + ((b - a) * (i + 0.5)) / n; s += ev(f, { x: r, y: 0 }) * (ang / 2) * ((r + (b - a) / 2 / n) ** 2 - (r - (b - a) / 2 / n) ** 2); } return agrees(q, s / PI, 1e-5); },
    (q) => { const [a, b, c, d] = grab(q.ask, /xy = (\d+)\$, \$xy = (\d+)\$ and the lines \$y = (\d*)x\$, \$y = (\d*)x/).map((x) => +(x || 1)), e = q.ask.match(/iint_E \\,/) ? 0 : +(q.ask.match(/\(xy\)\^(\d)/)?.[1] ?? 1), lg = Math.log(d / c); // integrate in x and y directly
      const X0 = Math.sqrt(a / d), X1 = Math.sqrt(b / c), cuts = [X0, Math.sqrt(a / c), Math.sqrt(b / d), X1].sort((u, v) => u - v); let s = 0; for (let i = 0; i < 3; i++) s += area((x) => { const lo = Math.max(a / x, c * x), hi = Math.min(b / x, d * x); return hi > lo ? (x ** e * (hi ** (e + 1) - lo ** (e + 1))) / (e + 1) : 0; }, cuts[i], cuts[i + 1], 400); return agrees(q, s / lg, 1e-5); },
    (q) => { if (/polar/.test(q.ask)) { const [c, k, k2, R] = grab(q.ask, /radius \$(\d*)r\^(\d)\$ and angle \$(\d)\\theta\$, on the disc \$E\$ of radius \$(\d)/).map((x) => +(x || 1)); assert.equal(k, k2); const f = (x, y) => { const r = Math.hypot(x, y), t = Math.atan2(y, x); return [c * r ** k * Math.cos(k * t), c * r ** k * Math.sin(k * t)]; }, J = (r) => { const h = 1e-5, x = r * 0.8, y = r * 0.6, a = f(x + h, y), b = f(x - h, y), u = f(x, y + h), v = f(x, y - h); return Math.abs((a[0] - b[0]) * (u[1] - v[1]) - (a[1] - b[1]) * (u[0] - v[0])) / 4 / h / h; }; const I = 2 * area((r) => (r ? r * J(r) : 0), 0, R, 400); close(q.fields[1].answer, I, 1e-4); return q.fields[0].answer === (c * R ** k) ** 2; }
      const [m, a, b] = grab(q.ask, /= \((\d*)x\^2, y\)\$ on \$E = \[-\d+, (\d+)\] \\times \[0, (\d+)\]/).map((x) => +(x || 1)); return [m * a * a * b, b * area((x) => Math.abs(2 * m * x), -a, a, 2000)]; },
  ],
  'change-of-variables-proofs': [PROOF, PROOF],
  'gaussian-integrals': [
    (q) => { if (q.ask.includes('e^{-(')) { const co = [...grab(q.ask, /e\^\{-\((.*?)\)\}/)[0].matchAll(/(\d*)x_\d\^2/g)].map((m) => +(m[1] || 1)); return co.reduce((s, c) => (s * PI) / (2 * whole((x) => Math.exp(-c * x * x), 0, Infinity, 200)) ** 2, 1); } const f = grab(q.ask, /e\^\{(-.*?)\}\\,dx/)[0], c = ev(grab(q.ask, /\\pi e\^\{(.*?)\}/)[0]); return agrees(q, (2 * whole((x) => Math.exp(ev(f, { x })), 0, Infinity, 200)) ** 2 / PI / Math.exp(c)); },
    (q) => { const f = grab(q.ask, /e\^\{-\((.*?)\)\}/)[0], ang = area((t) => 1 / (2 * ev(f, { x: Math.cos(t), y: Math.sin(t) })), 0, 2 * PI, 4000); return (2 * PI / ang) ** 2; },
    (q) => { const [c, p, s] = grab(q.ask, /Find \$\\int_\{-\\infty\}\^\\infty (\d*)x\^\{?(\d)\}?e\^\{-(\d*)x\^2\}/).map((x) => +(x || 1)), g = (k) => whole((x) => x ** k * Math.exp(-s * x * x), 0, Infinity, 300); return agrees(q, (c * g(p)) / g(0)); },
  ],
  'gaussian-proof': [PROOF, PROOF],
  'derivative-under-the-integral': [
    (q) => { const [[lo, hi]] = limits(q.ask), f = grab(q.ask, /\((\d*x\^2.*?)\)\\,dx/)[0], T = +grab(q.ask, /F'\((\d)\)/)[0], F = (u) => area((x) => ev(f, { x, t: u }), ev(lo, { t: u }), ev(hi, { t: u }), 4), h = 1e-4; return agrees(q, (F(T + h) - F(T - h)) / 2 / h, 1e-5); },
    (q) => { const f = grab(q.ask, /\\int_0\^1 (.*?)\\,dx/)[0], v = whole((x) => (1 - x < 1e-9 ? 0 : ev(f, { x })), 0, 1, 300); close(Math.log(q.fields[0].answer / q.fields[1].answer), v, 1e-5); return true; },
    (q) => { const [c0, k0] = grab(q.ask, /frac\{(-?\d*)t\^3\}\{x\^2\}e\^\{-(\d*)t\^2/), b = ev(grab(q.ask, /\/x\}( [+-] \d*)tx/)[0].replace(/ /g, '').replace(/^([+-])$/, '$11').replace(/^\+/, '')), c = +(c0 === '' ? 1 : c0 === '-' ? -1 : c0), k = +(k0 || 1), t = 0.01, F = whole((x) => ((c * t ** 3) / x / x) * Math.exp((-k * t * t) / x) + b * t * x, 0, 1, 1500); assert.ok(Math.abs(q.fields[0].answer / q.fields[1].answer - F / t) < 1e-2 * (1 + Math.abs(c)) ); const g = (x, u) => ((c * u ** 3) / x / x) * Math.exp((-k * u * u) / x) + b * u * x, h = 1e-7; close(q.fields[2].answer, 2 * mid((x) => (g(x, h) - g(x, -h)) / 2 / h, 0.001, 1, 2000), 1e-2); return true; },
  ],
  'under-the-integral-proofs': [PROOF, PROOF],
  'zeta-by-substitution': [
    (q) => { const s = q.ask.split('find $c$ in ')[1], [n, d] = grab(s, /\\frac\{(.*?)\}\{(.*?)\^2\}/), from = /k \\ge 0/.test(s) ? 0 : 1; let v = 0; const N = 4000; const alt = /-1/.test(n), c = alt ? +(n.match(/\\cdot (\d+)/)?.[1] ?? 1) : +n; for (let k = N; k >= from; k--) { const w = ev(d, { n: k, k }); v += ((alt && k % 2 === 0 ? -1 : 1) * c) / w / w; } if (!alt) { const e = ev(d, { n: 1, k: 1 }) - ev(d, { n: 0, k: 0 }); v += c / e / ev(d, { n: N + 0.5, k: N + 0.5 }); } return agrees(q, v / PI ** 2, 1e-6); },
    (q) => { const [c, p, d] = grab(q.ask, /frac\{(\d*)xy(?:)( ?)([+-] ?\d+)\}/.test(q.ask) ? /frac\{(\d*)xy( ?)([+-] ?\d+)\}/ : /frac\{(\d*)x\^(\d)y\^\d ?([+-] ?\d+)\}/), C = +(c || 1), e = +(p.trim() || 1), D = +d.replace(' ', ''); let v = 0; const N = 4000; for (let k = N; k >= 0; k--) v += C / (2 * k + e + 1) ** 2 + D / (2 * k + 1) ** 2; v += (C + D) / 2 / (2 * N + 2); const [a, b, x, y] = q.fields.map((f) => f.answer); close((a / b) * PI ** 2 - x / y, v, 1e-6); return b > 0 && y > 0; },
  ],
  'zeta-proof': [PROOF, PROOF],
  'multiple-integrals-hard': [
    (q) => { const f = grab(q.ask, /integral of \$(.*?)\$/)[0], c = +grab(q.ask, /\\le (\d)\$ in/)[0], L = grab(q.ask, /simplex \$(.*?) \\ge/)[0].split(', '), e = L.map((x) => +(f.match(new RegExp(`${x}(?:\\^(\\d))?`)) ? f.match(new RegExp(`${x}(?:\\^(\\d))?`))[1] ?? 1 : 0)); let g = 1, deg = -1; // integrate out one letter at a time: the integral over sum <= s is g s^(deg + 1)
      for (const a of e) { g *= area((x) => x ** a * (1 - x) ** (deg + 1), 0, 1, 1000); deg += a + 1; } return agrees(q, g * c ** (deg + 1), 1e-6); },
    (q) => { const s = grab(q.ask, /with \$(.*?) \\le (\d+)\$/), R = +s[1], p = /sqrt\[3\]/.test(s[0]) ? 3 : /sqrt/.test(s[0]) ? 2 : 1, A = s[0].split(' + ').map((x) => +(x.match(/^\d+/)?.[0] ?? 1)); let v = 1, deg = 0; for (const a of A) { v *= area((x) => 2 * p * x ** (p - 1) * (1 - x) ** deg, 0, 1, 1000) / a ** p; deg += p; } return agrees(q, v * R ** deg, 1e-5); },
    (q) => { const [f, R, n] = grab(q.ask, /value of \$(.*?)\$ over the sphere \$\|x\| = (\d)\$ in \$\\mathbb R\^(\d)/); return agrees(q, f.split(' + ').reduce((s, x) => { const c = +(x.match(/^\d+/)?.[0] ?? 1), a = +x.match(/x_1\^(\d)/)[1], b = +(x.match(/x_2\^(\d)/)?.[1] ?? 0); return s + c * R ** (a + b) * sphereMean(+n, a, b); }, 0), 1e-5); },
    (q) => { const [f] = grab(q.ask, /integral of \$(.*?)\$ is/), R = Math.sqrt(+grab(q.ask, /z\^2 \\le (\d+)/)[0]), G = [[-0.9061798459386640, 0.2369268850561891], [-0.5384693101056831, 0.4786286704993665], [0, 0.5688888888888889], [0.5384693101056831, 0.4786286704993665], [0.9061798459386640, 0.2369268850561891]]; let s = 0; // Gauss points in radius and height, equal angles: exact for these degrees
      for (const [a, wa] of G) for (const [z, wz] of G) for (let k = 0; k < 8; k++) { const r = (R * (a + 1)) / 2, t = (2 * PI * k) / 8, h = Math.sqrt(1 - z * z); s += (wa * R) / 2 * wz * ((2 * PI) / 8) * r * r * ev(f, { x: r * h * Math.cos(t), y: r * h * Math.sin(t), z: r * z }); } return agrees(q, s / PI, 1e-6); },
  ],
};
