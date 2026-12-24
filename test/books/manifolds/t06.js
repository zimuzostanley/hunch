// Chapter 6 again: brackets from difference quotients, flows by Runge-Kutta, sheets by moving vectors along flows.
import { PROOF, area, ev, grab, range } from './kit.js';
import { agrees, matrices, points, solveAll, whole } from './kitb.js';
import { add, by, cross, d1, dot, inv, jac, mul, numbers, parts, rank, which } from './geo.js';

const ascii = (s) => s.replace(/−/g, '-'), rnd = (x, d = 4) => Math.round(x * 10 ** d) / 10 ** d || 0, num1 = (s) => ev(ascii(s));
/** A field from its TeX: the partial signs become letters, and the component i has that letter 1 and the others 0. */
const fieldOf = (s, n = 2) => { const src = s.replace(/\\partial_(\w)/g, (_, c) => `(${'PQR'['xyz'.indexOf(c)]})`).replace('\\frac{d}{dx}', '(P)'); return (p) => range(n, (i) => ev(src, { x: p[0], y: p[1] ?? 0, z: p[2] ?? 0, P: +(i === 0), Q: +(i === 1), R: +(i === 2) })); };
const lie = (X, Y) => (p) => { const A = jac(X, p), B = jac(Y, p), x = X(p), y = Y(p); return p.map((_, i) => dot(B[i], x) - dot(A[i], y)); };
const run = (X, p, T, n = 400) => (T ? solveAll((_, y) => X(y), p, 0, T, n) : p);
const pairOf = (row) => [...row.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
const named = (ask, k) => grab(ask, new RegExp(`\\$?${k} = ([^$=]*?)\\$`))[0];
const near = [[0, 0, 0], [0.21, -0.13, 0.3], [-0.17, 0.11, -0.2], [0.4, 0.33, 0.1], [-0.3, -0.27, 0.52]];
/** All ways to carry X and Y back to p along flows of X and Y. Their span is the tangent space of what can be reached. */
const reach = (X, Y, p) => { const out = [X(p), Y(p)], T = [[0.7, 0.6], [-0.9, 0.5]]; for (const [a, b] of T) for (const [U, V] of [[X, Y], [Y, X]]) { const f = (q) => run(V, run(U, q, a, 10), b, 10), J = inv(jac(f, p)), q = f(p); for (const W of [X, Y]) out.push(mul(J, W(q).map((w) => [w])).map((r) => r[0])); } return rank(out, 1e-4); };
const Q = (a, b) => [a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3], a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2], a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1], a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]];
const many = (s, n) => { const src = s.replace(/\\partial_(\d)/g, (_, c) => `(${'ABCDEFGH'[c - 1]})`).replace(/x_(\d)/g, (_, c) => `(${'abcdghkl'[c - 1]})`); return (p) => range(n, (i) => ev(src, { ...Object.fromEntries(range(n, (j) => ['abcdghkl'[j], p[j]])), ...Object.fromEntries(range(n, (j) => ['ABCDEFGH'[j], +(i === j)])) })); };

export default {
  brackets: [
    (q) => lie(fieldOf(named(q.ask, 'X')), fieldOf(named(q.ask, 'Y')))(points(q.ask).at(-1)).map((x) => rnd(x)),
    (q) => { const [A, B] = matrices(q.ask), k = grab(q.ask, /let \$(-?\d*)\[X/)[0], c = k === '' ? 1 : k === '-' ? -1 : +k, L = lie(...[A, B].map((D) => (p) => D.map((r) => dot(r, p)))), [u, v] = [L([1, 0]), L([0, 1])]; return [u[0], v[0], u[1], v[1]].map((x) => rnd(c * x)); },
    (q, a) => { const p = points(q.ask)[0]; return a === which(q, (row) => { const [X, Y] = pairOf(row).map((s) => fieldOf(s)); return rank([X(p), Y(p)], 1e-6) === 2 && near.every((d) => lie(X, Y)([p[0] + d[0], p[1] + d[1]]).every((x) => Math.abs(x) < 1e-4)); }); },
    (q) => { const [X, Y, Z] = ['X', 'Y', 'Z'].map((k) => fieldOf(named(q.ask, k), 1)), f = (x) => lie(X, lie(Y, Z))([x])[0]; return [rnd(f(1), 2), Math.round(Math.log(f(1.2) / f(1)) / Math.log(1.2))]; },
  ],
  'related-fields': [
    (q) => { const X = fieldOf(named(q.ask, 'X')), p = points(q.ask).at(-1), v = X(p), s = 1e-3, at = (h) => add(p, v, h), r = (h) => Math.hypot(...at(h)), w = (h) => { const z = at(h); return Math.atan2(p[0] * z[1] - p[1] * z[0], dot(p, z)); }; return [d1(r, 0, s), d1(w, 0, s)].map((x) => rnd(x, 7)); },
    (q) => { const F = grab(q.ask, /F\(x, y\) = (.*?)\$/)[0], X = fieldOf(grab(q.ask, /The field \$(.*?)\$/)[0]), f = (p) => ev(F, { x: p[0], y: p[1] }), p = [1.1, 0.9]; return rnd(d1((h) => f(add(p, X(p), h)), 0) / f(p), 5); },
    (q, a) => { const F = grab(q.ask, /F\(x, y\) = (.*?)\$/)[0], circle = F.includes('^'), f = (p) => ev(F, { x: p[0], y: p[1] }); return a === which(q, (row) => { const X = fieldOf(pairOf(row)[0]), g = (p) => d1((h) => f(add(p, X(p), h)), 0); return [0.7, 1.9].every((c) => { const v = [0.3, 0.8, 1.4, 2.3].map((s) => g(circle ? [Math.sqrt(c) * Math.cos(s), Math.sqrt(c) * Math.sin(s)] : [s, c / s])); return Math.max(...v) - Math.min(...v) < 1e-5; }); }); },
  ],
  flows: [
    (q) => { if (q.kind === 'num') { const [F, x, T] = grab(q.ask, /field \$(.*?)\$ carries the point (\S+) for the time \$(.*?)\$/); return run(fieldOf(F, 1), [num1(x)], num1(T), 1000)[0]; } const [F, T] = grab(q.ask, /field \$(.*?)\$ from \$.*?\$ for the time (\d+)/); return run(fieldOf(F), points(q.ask)[0], +T).map((x) => rnd(x)); },
    (q) => { const [F, x] = grab(q.ask, /x' = (.*?)\$ with \$x\(0\) = (-?\d+)/), a = +x, f = (y) => 1 / ev(F, { x: y }); return q.kind === 'nums' ? agrees(q, whole(f, a), 1e-6) : a >= 0 ? whole(f, a) : area(f, a, 1, 4000) + whole(f, 1); },
    (q) => { const [X, Y, T] = grab(q.ask, /x' = (.*?)\$, \$y' = (.*?)\$ from .*? for the time \$(.*?)\$/), f = (p) => [X, Y].map((s) => ev(s, { x: p[0], y: p[1] })); return run(f, points(q.ask)[0], num1(T), 1200); },
    (q, a) => a === which(q, (row) => { if (row.includes('torus')) return true; const s = pairOf(row)[0], F = fieldOf(s), wild = (i, j) => { const g = (x) => { const p = [1, 1]; p[j] = x; return Math.abs(F(p)[i] / x); }; return Math.max(g(40), g(41.3), g(-40)) / Math.max(1, g(4), g(5.2), g(-4)) > 5; }; if (row.includes('interval')) { const m = +row.match(/\(0, (\d)\)/)[1]; return [0, m].every((x) => Math.abs(F([x])[0]) < 1e-9); } if (row.includes('without 0')) return [[1, 0], [0.3, 0.7]].every((p) => Math.abs(dot(F(p), p)) < 1e-9); return !(wild(0, 0) || (row.includes('plane') && wild(1, 1))); }),
    (q, a) => { const [X, Y] = grab(q.ask, /x' = (.*?)\$, \$y' = (.*?)\$ rests/), p = points(q.ask)[0], f = (v) => [X, Y].map((s) => ev(s, { x: v[0], y: v[1] })), J = jac(f, p), t = J[0][0] + J[1][1], d = J[0][0] * J[1][1] - J[0][1] * J[1][0], s = t * t / 4 - d, big = s > 0 ? [t / 2 + Math.sqrt(s), t / 2 - Math.sqrt(s)] : [t / 2, t / 2]; return Math.abs(f(p)[0]) + Math.abs(f(p)[1]) < 1e-9 && a === (big.every((x) => Math.abs(x) < 1e-6) ? 'all solutions go round it on closed curves' : big.every((x) => x < 0) ? 'all solutions run into it' : big.every((x) => x > 0) ? 'all solutions run away from it' : 'some run in and some run away'); },
  ],
  straightening: [
    (q) => { const [A, B] = fieldOf(grab(q.ask, /curve of \$(.*?)\$/)[0])([1, 1]), k = grab(q.ask, /Find \$(\d*)p \+ q/)[0]; for (let s = 2; ; s++) for (let p = 1; p < s; p++) if (Math.abs(p * A + (s - p) * B) < 1e-9) return p * (k === '' ? 1 : +k) + s - p; },
    (q) => { const F = fieldOf(grab(q.ask, /field \$(.*?)\$ carries/)[0]), p = points(q.ask).at(-1), i = q.ask.includes('$(0, u)$') ? 0 : 1, T = p[i] / F(p)[i]; return [T, run(F, p, -T, 1500)[1 - i]]; },
  ],
  'lie-derivatives': [
    // Linear models with the given values at p = 0.
    (q) => { const [f, x] = grab(q.ask, /f = (-?\d+)\$, \$Xf = (-?\d+)\$/).map(Number), [y, b] = points(q.ask), X = () => [1, 0], Y = (p) => y.map((c, i) => c + b[i] * p[0]), g = (p) => f + x * p[0]; return lie(X, (p) => by(g(p), Y(p)))([0, 0]).map((v) => rnd(v)); },
    (q) => { const X = fieldOf(named(q.ask, 'X')), Y = fieldOf(named(q.ask, 'Y')), T = num1(grab(q.ask, /k\\left\((.*?)\\right\)/)[0]), p = [1.1, 0.9], f = (v) => run(X, v, T, 60), y = Y(p), i = y[0] ? 0 : 1, back = mul(inv(jac(f, p)), Y(f(p)).map((c) => [c])); return [back[i][0] / y[i], rnd(lie(X, Y)(p)[i] / y[i])]; },
  ],
  'gap-and-commuting': [
    (q) => { const X = fieldOf(named(q.ask, 'X')), Y = fieldOf(named(q.ask, 'Y')), T = num1(grab(q.ask, /for the time \$(.*?)\$/)[0]), p = points(q.ask)[0]; let z = p; for (const [W, s] of [[X, 1], [Y, 1], [X, -1], [Y, -1]]) z = run(W, z, s * T, 60); return [rnd(z[1], 8), rnd(lie(X, Y)(p)[1])]; },
    (q) => { const p = points(q.ask).at(-1), b = points(q.ask).at(-2), m = q.ask.match(/mapsto \((.*?)\)\$, a flow/), f = m ? (v) => parts(m[1]).map((s) => ev(s, { x: v[0], y: v[1] })) : ([x, y]) => [-y, x], g = (v) => add(v, b); return add(f(g(p)), g(f(p)), -1); },
    (q) => { const a = +grab(q.ask, /drives (\d+) forwards/)[0], d = (+grab(q.ask, /left by (\d+)/)[0] * Math.PI) / 180, D = +grab(q.ask, /at least (\d+)/)[0]; let x = 0, y = 0, h = 0, n = 0; while (Math.abs(y) < D - 1e-9) { x += a * Math.cos(h); y += a * Math.sin(h); h += d; x -= a * Math.cos(h); y -= a * Math.sin(h); h -= d; n++; } return [n, x]; },
  ],
  'plane-fields': [
    (q) => { const N = parts(grab(q.ask, /N = \((.*?)\)\$ are given/)[0]), p = points(q.ask).at(-1), f = (v) => N.map((s) => ev(s, { x: v[0], y: v[1], z: v[2] })), J = jac(f, p), c = [J[2][1] - J[1][2], J[0][2] - J[2][0], J[1][0] - J[0][1]]; return [c[2], dot(f(p), c)].map((x) => rnd(x)); },
    (q, a) => a === which(q, (row) => { const s = row.match(/dz = (.*)\$/)[1].replace('dx', '(P)').replace('dy', '(Q)'), f = (P, R) => (p) => ev(s, { x: p[0], y: p[1], z: p[2], P, Q: R }), A = (p) => [1, 0, f(1, 0)(p)], B = (p) => [0, 1, f(0, 1)(p)]; return near.every((d) => Math.abs(lie(A, B)(add([0.8, 0.6, 1.1], d))[2]) < 1e-4); }),
    (q) => { const [f, g, u0] = grab(q.ask, /u_x = (.*?)\$, \$u_y = (.*?)\$ and \$u\(0, 0\) = (-?\d+)/), P = (x, y) => ev(f, { x, y }), R = (x, y, k) => ev(g, { x, y, k }), at = (k) => d1((y) => P(0.7, y), 0.4) - d1((x) => R(x, 0.4, k), 0.7), k = rnd(at(0) / (at(0) - at(1))), [a, b] = points(q.ask).at(-1); return [k, rnd(+u0 + area((x) => P(x, 0), 0, a, 40) + area((y) => R(a, y, k), 0, b, 40))]; },
  ],
  'reachable-points': [
    (q) => { const k = grab(q.ask, /dz = (-?\d*)y/)[0], P = [...points(q.ask)], c = k === '' ? 1 : k === '-' ? -1 : +k; let z = 0; for (let i = 1; i < P.length; i++) z += c * area((s) => (P[i - 1][1] + s * (P[i][1] - P[i - 1][1])) * (P[i][0] - P[i - 1][0]), 0, 1, 2); return z; },
    (q, a) => a === which(q, (row) => reach(...pairOf(row).map((s) => fieldOf(s, 3)), [0, 0, 0]) === 3),
    (q) => { const [xs, ys] = grab(q.ask, /X = (.*?)\$(?: and|,) \$Y = (.*?)\$/), N = Math.max(...[...(xs + ys).matchAll(/partial_(\d)/g)].map((m) => +m[1])), X = many(xs, N), Y = many(ys, N);
      if (q.ask.includes('trailers')) { let k = 1; const p = range(N, (i) => 0.3 * i); let D = Y; while (Math.abs(D(p)[N - 1]) < 1e-6) { k++; const A = D; D = (v) => { const h = 0.5, a = X(v), w = A(v); const s = [X(add(v, w, h)), X(add(v, w, -h)), A(add(v, a, h)), A(add(v, a, -h))]; return v.map((_, j) => (s[0][j] - s[1][j] - s[2][j] + s[3][j]) / (2 * h)); }; } return [rnd(D(p)[N - 1]), k]; }
      // Derivatives of the coefficients along x_1, read from their exponents.
      const at = (x0) => { const e = [...ys.matchAll(/x_1(?:\^(\d))?\\partial/g)].map((m) => +(m[1] ?? 1)), rows = [e.map((m) => x0 ** m)]; for (let m = 1; ; m++) { rows.push(e.map((n) => (n < m ? 0 : range(m).reduce((s, i) => s * (n - i), 1) * (x0 ? 1 : n === m ? 1 : 0)))); const top = rows.slice(1).map((r) => { const s = Math.max(...r.map(Math.abs), 1); return r.map((x) => x / s); }); if (rank(top, 1e-9) === e.length) return m + 1; } }; return [at(0), at(1)]; },
  ],
  'hard-fields': [
    (q) => { const [L, R, f] = grab(q.ask, /Solve \$(.*?) = (.*?)\$ with \$u\(x, 0\) = (.*?)\$/), s = L.replace('u_x', '(P)').replace('u_y', '(Q)'), A = (p) => [ev(s, { x: p[0], P: 1, Q: 0 }), ev(s, { x: p[0], P: 0, Q: 1 })], p = points(q.ask).at(-1), T = p[1] / A(p)[1], z = run(A, p, -T, 1500); return solveAll((_, [u]) => [ev(R, { u })], [ev(f, { x: z[0] })], 0, T, 1500)[0]; },
    (q) => { const [a, b] = grab(q.ask, /Write \$\[(.*?),\\ (.*?)\]\$/).map((s) => range(3, (i) => ev(s.replace(/X_(\d)/g, (_, c) => `(${'ABC'[c - 1]})`), { A: +(i === 0), B: +(i === 1), C: +(i === 2) }))), F = (v) => (p) => Q(p, [0, ...v]), p = [0.5, -0.5, 0.5, 0.5], w = lie(F(a), F(b))(p); return range(3, (i) => rnd(dot(w, F(range(3, (j) => +(i === j)))(p)))); },
    (q) => { if (q.ask.includes('torus')) { const v = fieldOf(grab(q.ask, /curves of \$(.*?)\$ are/)[0])([0, 0]); for (let k = 1; ; k++) { const T = k / v[0]; if (Math.abs(T * v[1] - Math.round(T * v[1])) < 1e-7) return agrees(q, T); } } const v = ascii(grab(q.ask, /field \$(.*?)\$ of/)[0]).replace(/\\partial_(\w)/g, (_, c) => `(${c === 'u' ? 'P' : 'Q'})`), V = [ev(v, { P: 1, Q: 0 }), ev(v, { P: 0, Q: 1 })], T = +grab(q.ask, /for the time (\d)/)[0], start = parts(grab(q.ask, /from \$\\left\((.*?)\\right\)\$/)[0]).map((s) => ev(s)), up = (w) => { const k = dot(w, w) + 1; return [(2 * w[0]) / k, (2 * w[1]) / k, (k - 2) / k]; }, down = ([x, y, z]) => [x / (1 - z), y / (1 - z)]; return run((p) => { const w = down(p); return range(3, (i) => d1((h) => up(add(w, V, h))[i], 0)); }, start, T, 600); },
  ],
  'bracket-proofs': [PROOF, PROOF],
  'flow-proofs': [PROOF, PROOF],
  'straightening-proofs': [PROOF, PROOF],
  'lie-derivative-proofs': [PROOF, PROOF],
  'frobenius-proofs': [PROOF, PROOF],
  'characteristic-proofs': [PROOF, PROOF],
};
void cross; void numbers;
