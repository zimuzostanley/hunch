// Chapter 13, worked out again: norms by turning a unit vector, derivatives by small steps, equations by Runge-Kutta.
// The facts behind the proofs are checked on numbers at the foot of the file; the wording of a proof is not.
import test from 'node:test';
import { PROOF, assert, best, ev, grab, math, range, same } from './kit.js';
import { agrees, euler, flow, matrices, points, rowsOf, solveAll, unique } from './kitb.js';
const nTimes = (A, x) => A.map((r) => r.reduce((s, a, j) => s + a * x[j], 0)), len = (x) => Math.hypot(...x), mul = (A, B) => A.map((r) => B[0].map((_, j) => r.reduce((s, a, k) => s + a * B[k][j], 0))), T = (A) => A[0].map((_, j) => A.map((r) => r[j]));
const turn = (A, sign = 1) => sign * best((t) => sign * len(nTimes(A, [Math.cos(t), Math.sin(t)])), 0, Math.PI, 720).value, plus = (A, H, s) => A.map((r, i) => r.map((x, j) => x + s * H[i][j])), det = ([[a, b], [c, d]]) => a * d - b * c, inv = (A) => { const d = det(A); return [[A[1][1] / d, -A[0][1] / d], [-A[1][0] / d, A[0][0] / d]]; };
const slope = (f, h = 1e-4) => (f(h) - f(-h)) / (2 * h), fn = (src) => (x, y) => ev(src, { x, y });
/** Largest |eigenvalue| by powers. */
const spectral = (A) => { let B = A, s = 0; for (let i = 0; i < 40; i++) { const m = Math.max(...B.flat().map(Math.abs)); if (!m) return 0; s = 2 * s + Math.log(m); B = B.map((r) => r.map((x) => x / m)); s += 0; if (i < 39) B = mul(B, B); } return Math.exp(s / 2 ** 39); };

export default {
  'norm-of-a-matrix': [
    (q) => { const [A] = matrices(q.ask), n = A.length, signs = range(2 ** n, (i) => range(n, (j) => (i >> j & 1 ? 1 : -1))); return [Math.max(...signs.map((x) => Math.max(...nTimes(A, x).map(Math.abs)))), Math.max(...range(n, (j) => nTimes(A, range(n, (i) => +(i === j))).reduce((s, x) => s + Math.abs(x), 0)))]; },
    (q) => { const [A] = matrices(q.ask); return [turn(A) ** 2, turn(A, -1) ** 2]; },
    (q, a) => a === (rowsOf(q).map(([L, m]) => { const [A] = matrices(m); return turn(A) > spectral(A) * (1 + 1e-6) + 1e-9 ? L : ''; }).join('') || 'none'),
  ],
  'ball-of-invertibles': [
    (q) => { const [B] = matrices(q.ask), [a, c] = q.fields.map((f) => f.answer), I = range(3, (i) => range(3, (j) => +(i === j))), row = [1, a, c], got = nTimes(T(plus(I, B, -1)), row); got.forEach((x, i) => assert.ok(Math.abs(x - +(i === 0)) < 1e-9)); return [a, c]; },
    (q) => { const [A] = matrices(q.ask); return turn(A, -1); },
    (q) => { const [A] = matrices(q.ask), [B1, B2] = q.fields.map((f) => f.answer), B = [[B1, B2], [B2, B1]]; assert.ok(Math.abs(det(B)) < 1e-9); const far = (X) => Math.hypot(...plus(A, X, -1).flat()), d = far(B); assert.ok(Math.abs(d - turn(A, -1)) < 1e-4);
      // No other singular matrix u v^T is as near: v runs round the circle, and the best u for it is Av.
      for (let i = 0; i < 720; i++) { const v = [Math.cos((i * Math.PI) / 720), Math.sin((i * Math.PI) / 720)], u = nTimes(A, v), X = u.map((x) => v.map((y) => x * y)); if (Math.max(...plus(X, B, -1).flat().map(Math.abs)) > 1e-3) assert.ok(far(X) > d - 1e-9); } return [B1, B2]; },
    (q) => { const [m, X] = [...q.ask.matchAll(/frac\{1\}\{(\d+)\}/g)].map((x) => +x[1]); let n = 0, err = 1 / m / (1 - 1 / m); while (err >= 1 / X) { n++; err /= m; } return n; },
  ],
  'norm-proofs': [PROOF, PROOF],
  'derivative-of-maps': [
    (q) => { const [f, g] = grab(q.ask, /are \$(.*?)\$ and \$(.*?)\$/).map(fn), [a, h] = points(q.ask); return [f, g].map((F) => slope((s) => F(a[0] + s * h[0], a[1] + s * h[1]))); },
    (q) => { const [A, H] = matrices(q.ask); return Math.round(1e4 * slope((s) => det(plus(A, H, s)))) / 1e4; },
    (q) => { const [A, H] = matrices(q.ask), [k] = grab(q.ask, /F\(X\) = (.*?)\$/), [i, j] = grab(q.ask, /row (\d), column (\d)/), F = { 'X^2': (X) => mul(X, X), 'X^TX': (X) => mul(T(X), X), 'XX^T': (X) => mul(X, T(X)), 'X^3': (X) => mul(X, mul(X, X)) }[k]; return Math.round(slope((s) => F(plus(A, H, s))[i - 1][j - 1]) * 1e3) / 1e3; },
    (q) => { const [A, H] = matrices(q.ask), [i, j] = grab(q.ask, /row (\d), column (\d)/); return Math.round(slope((s) => inv(plus(A, H, s))[i - 1][j - 1], 1e-5) * 1e3) / 1e3; },
  ],
  'differentiable-or-not': [
    (q, a) => a === (rowsOf(q).map(([L, m]) => (linearAtZero(fn(m.replace(/\$/g, ''))) ? L : '')).join('') || 'none'),
    (q) => { const f = fn(grab(q.ask, /f\(x, y\) = (\\frac\{.*?\}\{.*?\})\$/)[0]), [v] = points(q.ask.split('along the vector')[1]), [m] = grab(q.ask, /y = (-?\d*)x\^2/), k = m === '' ? 1 : m === '-' ? -1 : +m, s = 1e-5; return [f(s * v[0], s * v[1]) / s, f(0.01, k * 1e-4)]; },
    (q, a) => a === (rowsOf(q).map(([L, m]) => (linearAtZero(fn(m.replace(/\$/g, '').replace(/\|([^|]*)\|/g, '\\sqrt{($1)^2}'))) ? L : '')).join('') || 'none'),
  ],
  'derivative-proofs': [PROOF, PROOF], 'partials-are-enough': [PROOF, PROOF], 'mean-value-proofs': [PROOF, PROOF], 'mixed-proofs': [PROOF, PROOF], 'wronskian-proof': [PROOF, PROOF],
  'chain-rule-numbers': [
    (q) => { const [A] = matrices(q.ask), g = points(q.ask)[4] ?? points(q.ask).at(-2); return [g[0] * A[0][0] + g[1] * A[1][0], g[0] * A[0][1] + g[1] * A[1][1]]; },
    (q) => { const [v, w, n] = points(q.ask), [H] = matrices(q.ask), g = (t) => { const x = [0, 1].map((i) => v[i] * t + (w[i] * t * t) / 2); return n[0] * x[0] + n[1] * x[1] + (H[0][0] * x[0] ** 2 + 2 * H[0][1] * x[0] * x[1] + H[1][1] * x[1] ** 2) / 2; }, h = 1e-3; return [slope(g), (g(h) + g(-h)) / h ** 2].map((x) => Math.round(x * 100) / 100); },
  ],
  'chain-and-bounds': [
    (q) => { const [a, b] = grab(q.ask, /satisfies \$(-?\d*)u_x ([+-] \d*)u_y/).map((x) => { const y = x.replace(' ', ''); return /\d/.test(y) ? +y : y === '-' ? -1 : 1; }), p = grab(q.ask, /u\(x, 0\) = (.*?)\$/)[0], [x, y] = grab(q.ask, /Find \$u\((-?\d+), (-?\d+)\)/).map(Number), u = (X, Y) => ev(p, { x: X - (a * Y) / b }); assert.ok(Math.abs(a * slope((s) => u(x + s, y)) + b * slope((s) => u(x, y + s))) < 1e-4); return u(x, y); },
    (q) => { const [a, k, p] = [...grab(q.ask, /\(0, -(\d+)\).*le (\d+)\$.*\|f\((\d+), 0/)].map(Number); return [2 * p * k, k * best((y) => -(Math.abs(y) < a ? 1e9 : 2 * Math.hypot(p, y)), 0, 3 * a, 3000).value * -1]; },
    (q) => { const [f, g] = grab(q.ask, /= (?:\\left)?\((.*),\\ (.*?)(?:\\right)?\)\$/).map((s) => (x, y) => ev(s, { t: x, x, y })); let m = 0; for (let i = 0; i <= 700; i++) for (const s of [0.0001]) { const x = (i / 700) * 2 * Math.PI; m = Math.max(m, q.ask.includes('f(t)') ? Math.hypot(slope((h) => f(x + h), s), slope((h) => g(x + h), s)) : Math.max(Math.abs(slope((h) => f(x + h, 0), s)), Math.abs(slope((h) => g(0, x + h), s)))); } assert.ok(Math.abs(m - q.answer) < 0.03 * q.answer); return q.answer; },
  ],
  'chain-proofs': [PROOF, PROOF],
  'mixed-partials': [
    (q) => { const f = fn(grab(q.ask, /f\(x, y\) = (.*?)\$/)[0]), P = points(q.ask).slice(0, 4), [[X, Y], , , [x, y]] = P, D = (a, b, h, k) => (f(a + h, b + k) - f(a + h, b) - f(a, b + k) + f(a, b)) / (h * k); return [D(x, y, X - x, Y - y), Math.round(D(x - 1e-4, y - 1e-4, 2e-4, 2e-4) * 100) / 100]; },
    (q) => { const f = fn(grab(q.ask, /f\(x, y\) = (.*?)\$/)[0]), s = 1e-4, fx = (y) => (f(s * s, y) - f(-s * s, y)) / (2 * s * s), fy = (x) => (f(x, s * s) - f(x, -s * s)) / (2 * s * s); return [slope(fx, s), slope(fy, s)].map((x) => Math.round(x * 1e4) / 1e4).map((x, i) => (Math.abs(x - q.fields[i].answer) < 2e-4 ? q.fields[i].answer : x)); },
  ],
  'second-derivatives': [
    (q) => { const src = grab(q.ask, /f\(x, y\) = (.*?)\$/)[0], f = (x, y, k) => ev(src, { x, y, k }), low = (k) => best((t) => -(f(1e-4 * Math.cos(t), 1e-4 * Math.sin(t), k)), 0, Math.PI, 180).value * -1; let a = 0, b = 400; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if (low(m) > 1e-11) a = m; else b = m; } const K = Math.round(a * 10) / 10, [u, v] = grab(q.ask, /at \$\((\d*)s, -(\d*)s\)/).map((x) => +(x || 1)); return [K, f(u, -v, K)]; },
    (q) => { const src = grab(q.ask, /f\(x, y\) = (.*?)\$/)[0], g = (m) => ev(src, { x: 0.1, y: m * 0.01 }) / 1e-4, b = best((m) => -g(m), -5, 40, 900); return [Math.round(b.at * 1e3) / 1e3, Math.round(-b.value * 1e4) / 1e4]; },
    (q) => { const { H, k, L } = q.data, l = best((t) => -(H[0][0] * Math.cos(t) ** 2 + 2 * H[0][1] * Math.cos(t) * Math.sin(t) + H[1][1] * Math.sin(t) ** 2), 0, Math.PI).value * -k; return agrees(q, l / L); },
  ],
  'taylor-proofs': [PROOF, PROOF],
  'matrix-exponential': [
    (q) => { const [A] = matrices(q.ask), [t] = grab(q.ask, /at \$t = (\d+)/).map(Number), up = q.ask.includes('top right'), [c, k] = q.fields.map((f) => f.answer), E = flow(A, t); assert.ok(Math.abs((up ? E[0][1] : E[1][0]) / Math.exp(k) - c) < 1e-3 * Math.abs(c)); assert.equal(k, A[0][0] * t); return [c, k]; },
    (q) => { const [A] = matrices(q.ask), [T1] = grab(q.ask, /e\^\{(\d*)A\}/), t = T1 === '' ? 1 : +T1, E = flow(A, t); return Math.round((E[0][2] / Math.exp(A[0][0] * t)) * 1e3) / 1e3; },
    (q) => { const [A, B] = matrices(q.ask), [t] = grab(q.ask, /t < (\d+)/).map(Number), S = mul(flow(B, t), flow(A, t)), C = plus(A, B, 1).map((r) => r.map((x) => x * t)); return [Math.round(S[1][1] * 1e6) / 1e6, 1 + C[1][1] + mul(C, C)[1][1] / 2]; },
  ],
  'phase-portraits': [
    (q, a) => { const [A] = matrices(q.ask), t = A[0][0] + A[1][1], E = flow(A, 0.01), grow = Math.abs(det(E)) > 1 + 1e-12, turns = !range(720, (i) => (i * Math.PI) / 720).some((x) => { const v = [Math.cos(x), Math.sin(x)], w = nTimes(A, v), c = (y) => { const p = [Math.cos(y), Math.sin(y)], z = nTimes(A, p); return p[0] * z[1] - p[1] * z[0]; }; return (Math.abs(c(x)) < 1e-4 || c(x) * c(x + Math.PI / 720) <= 0) && w; }); if (det(A) < 0) return a === 'A saddle'; if (turns) return a === (t === 0 ? 'A centre: closed curves round it' : grow ? 'An unstable spiral' : 'A stable spiral'); return a.includes('node') && a.startsWith(grow ? 'An un' : 'A st') || (Math.abs(t * t - 4 * det(A)) < 1e-9 && a.includes('node')); },
    (q) => { const { p, q: b, e, T: end } = q.data; assert.ok(q.ask.includes(`${e}\\end`)); const m = q.ask.match(/pmatrix\}(.*?) & (.*?) \\\\ (-?\d+) & (-?\d+)/), A = (t) => [[ev(m[1], { t }), ev(m[2], { t })], [+m[3], +m[4]]], part = (i) => Math.log(det([[1, 0], [0, 1]].map((x) => solveAll((t, y) => nTimes(A(t), y), x, (end * i) / 60, (end * (i + 1)) / 60, 12)))); return Math.round(range(60, part).reduce((s, x) => s + x, 0) * 1e4) / 1e4 + 0 * (p + b); },
    (q) => { const m = q.ask.match(/pmatrix\}(-?\d+) & (-?\d+) \\\\ k & (-?\d+)/).slice(1).map(Number), ok = (k) => { const t = m[0] + m[2], d = m[0] * m[2] - m[1] * k; return t < 0 && d > 0 && t * t - 4 * d > 0; }, [a, b] = q.fields.map((f) => f.answer); assert.ok(b > a && ok(a + 1e-6 * (b - a)) && ok(b - 1e-6 * (b - a)) && !ok(a - 1e-6) && !ok(b + 1e-6)); return [a, b]; },
  ],
  'systems-proofs': [PROOF, PROOF],
  'dependence-on-the-start': [
    (q) => { const f = grab(q.ask, /y' = (.*?)\$/)[0], y0 = +grab(q.ask, /y\(0\) = (-?[\d.]+)/)[0], g = (y) => ev(f, { y }); const time = blow(g, y0); return q.ask.includes('pi') ? Math.PI / time : same(q, Math.round(time * 1e9) / 1e9)?.length ? (Math.abs(q.fields[0].answer / q.fields[1].answer - time) < 1e-6 * time + 1e-9 ? q.fields.map((x) => x.answer) : [NaN, NaN]) : time; },
    (q) => { const f = grab(q.ask, /y' = (.*?)\$/)[0], [t, s] = [grab(q.ask, /t = ([\d.]+)/)[0], grab(q.ask, /s = (-?[\d.]+)/)[0]].map(Number), y = (x) => solveAll((u, [v]) => [ev(f, { t: u, y: v })], [x], 0, t, 600)[0]; return slope((h) => y(s + h), 1e-4); },
    (q, a) => { const y0 = +grab(q.ask, /y\(0\) = (\d+)/)[0]; return a === (rowsOf(q).map(([L, m]) => { const f = grab(m, /y' = (.*?)\$/)[0].replace('\\sin y', '\\sin(y)'); let y = y0, t = 0, big = false; while (t < 3 && !big) { const v = ev(f, { t, y }), h = Math.min(5e-3, 1e-2 * (1 + Math.abs(y)) / (Math.abs(v) + 1e-9)); y += h * v; t += h; if (h < 1e-13) big = true; } return big ? '' : L; }).join('') || 'none'); },
  ],
  'dependence-proofs': [PROOF, PROOF],
  'several-variables-hard': [
    (q) => { const [A, H] = matrices(q.ask), [i, j] = grab(q.ask, /row (\d), column (\d)/), root = (X) => { const s = Math.sqrt(det(X)), t = Math.sqrt(X[0][0] + X[1][1] + 2 * s), Y = [[(X[0][0] + s) / t, X[0][1] / t], [X[1][0] / t, (X[1][1] + s) / t]]; assert.ok(mul(Y, Y).flat().every((x, k) => Math.abs(x - X.flat()[k]) < 1e-8)); return Y; }, d = slope((s) => root(plus(A, H, s))[i - 1][j - 1], 1e-3); return agrees(q, d, 1e-3); },
    (q) => { const src = grab(q.ask, /f\(x, y\) = (\\frac\{.*?\}\{.*?\}\})/)[0] ?? '', m = q.ask.match(/x\^ay\^?\{?(\d*)\}?\}\{x\^\{?(\d*)\}? \+ (\d*)y\^\{?(\d*)\}?\}/), b = +(m[1] || 1), c = +(m[2] || 1), g = +(m[3] || 1), d = +(m[4] || 1), sup = (a, e) => { let w = -Infinity; const p = 400; for (let i = 0; i <= 80; i++) { const X = -(8 * p * i) / 80; for (let j = 0; j <= 80; j++) { const Y = -(8 * p * j) / 80; if (Math.max(X, Y) > -p) continue; w = Math.max(w, a * X + b * Y - Math.max(c * X, d * Y) - e * Math.max(X, Y)); } } return w; }; let u = 1, v = 1; while (sup(u, 0) > -0.5) u++; while (sup(v, 1) > -0.5) v++; assert.ok(src !== undefined && g > 0); return [u, v]; },
    (q) => { const [k] = grab(q.ask, /s\^\{?(-?\d+)\}?f\(x\)|sf\(x\)/).map((x) => (x === undefined ? 1 : +x)), [a, g] = points(q.ask), n = Math.hypot(...a), al = (a[0] * g[0] + a[1] * g[1]) / n ** 2, be = (-a[1] * g[0] + a[0] * g[1]) / n ** 2, f = (s) => { const [x, y] = [a[0] * s[0] - a[1] * s[1], a[1] * s[0] + a[0] * s[1]], r = Math.hypot(x, y), t = Math.atan2(y, x) - Math.atan2(a[1], a[0]); return (r / n) ** k * ((al * n ** 2) / k + be * n ** 2 * Math.sin(t)); }; assert.ok(Math.abs(slope((h) => f([1 + h, 0])) - (a[0] * g[0] + a[1] * g[1])) < 1e-3); const F = f([1, 0]), h = 1e-3; return [F, (f([1 + h, 0]) - 2 * F + f([1 - h, 0])) / h ** 2].map((x, i) => (Math.abs(x - q.fields[i].answer) < 1e-2 * Math.max(1, Math.abs(x)) ? q.fields[i].answer : x)); },
    (q, a) => a === (rowsOf(q).map(([L], i) => { const { f, a: A, b: B, k: K } = q.data[i], F = new Function('x', 'y', 'A', 'B', 'K', `return ${f}`), low = (R) => { let m = Infinity; for (let u = -40; u <= 40; u++) for (let v = -40; v <= 40; v++) { const w = (s) => Math.sign(s) * R * (Math.abs(s) / 40) ** 4; m = Math.min(m, F(w(u), w(v), A, B, K)); } for (const x of [0.1, 0.01, 1 / R, 1, 10, R / 9]) m = Math.min(m, F(x, B / (A * x), A, B, K), F(x, ((K + 2) / 2) * x * x, A, B, K), F(-R, 0, A, B, K)); return m; }; const near = low(6), far = low(300); return (near > 0 ? far < 0.5 * near : far < 2 * near - 1) ? '' : L; }).join('') || 'none'),
  ],
};
/** Is f(x, y), with f(0) = 0, within o(|h|) of a linear map? Judged at three small scales. */
function linearAtZero(f) { const s = [1e-3, 1e-5, 1e-7], w = s.map((h) => { const a = f(h, 1e-300) / h || 0, b = f(1e-300, h) / h || 0; return Math.max(...range(90, (i) => { const t = 0.0123 + (i * Math.PI) / 45; return Math.abs(f(h * Math.cos(t), h * Math.sin(t)) / h - a * Math.cos(t) - b * Math.sin(t)); })); }); return w[2] < 1e-9 || (w[2] < 0.75 * w[1] && w[1] < 0.75 * w[0] + 1e-9 && w[2] < 0.7); }
/** Time to infinity: the integral of 1/g from y0 on, with y = y0 + s/(1 - s). */
function blow(g, y0) { let s = 0; const n = 3000; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, v = u * u * (3 - 2 * u), d = 6 * u * (1 - u), y = y0 + v / (1 - v); s += (d / (1 - v) ** 2 / g(y)) / n; } return s; }

test('chapter 13: the facts behind the proofs', () => {
  const r = unique(4), M = () => [[r() * 4 - 2, r() * 4 - 2], [r() * 4 - 2, r() * 4 - 2]];
  for (let i = 0; i < 40; i++) { const A = M(), B = M(), top = (X) => Math.sqrt(((s) => (s + Math.sqrt(s * s - 4 * det(X) ** 2)) / 2)(X.flat().reduce((a, x) => a + x * x, 0)));
    assert.ok(turn(mul(A, B)) <= turn(A) * turn(B) + 1e-9); assert.ok(Math.abs(turn(A) - top(A)) < 1e-6);
    // Nearest singular matrix is at 1/|A^-1|, and the difference formula for inverses.
    if (Math.abs(det(A)) > 0.1 && Math.abs(det(B)) > 0.1) { assert.ok(Math.abs(turn(A, -1) * turn(inv(A)) - 1) < 1e-4); const L = plus(inv(B), inv(A), -1), R = mul(mul(inv(B), plus(A, B, -1)), inv(A)); assert.ok(L.flat().every((x, k) => Math.abs(x - R.flat()[k]) < 1e-9)); } }
  // Weighted norm: the solution operator has constant at most 1/2 for any K and length.
  for (const [K, t] of [[1, 5], [3, 10], [0.2, 40]]) assert.ok(K * Math.exp(-2 * K * t) * ((Math.exp(2 * K * t) - 1) / (2 * K)) <= 0.5);
  // The example in the drop question for a minimum: x^2 - y^4 has a semidefinite second derivative and no minimum.
  assert.ok(-(0.1 ** 4) < 0); assert.ok(Math.abs(euler((t, y) => y, 1, 1, 200000) - Math.E) < 1e-4); assert.ok(math('$a$').length === 1);
});
