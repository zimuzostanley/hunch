// Chapter 12, first part. Curves are read from the words, points are added with fractions of BigInt or found by trying all pairs mod p.
import { I, R, assert, cap, caps, fn, hcf, md, nums, pf, prime, primes } from './lib.js';
const { abs, sqrt, floor } = Math, B = BigInt;
/** [a, b, c] of the cubic x^3 + ax^2 + bx + c written in a text. */
export const curve = (s) => { const f = fn(cap(s, /y\^2 = ([^$,]*?)\$/)[0], 'x'), c = f(0), p = f(1), m = f(-1), g = [(p + m) / 2 - c, (p - m) / 2 - 1, c]; assert.equal(f(2), 8 + 4 * g[0] + 2 * g[1] + c); return g; };
export const disc = ([a, b, c]) => a * a * b * b - 4 * b ** 3 - 4 * a ** 3 * c - 27 * c * c + 18 * a * b * c, val = ([a, b, c], x) => x ** 3 + a * x * x + b * x + c;
const g0 = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }, q = (n, d = 1n) => { const g = g0(n, d) * (d < 0n ? -1n : 1n); return [n / g, d / g]; }, ad = (x, y) => q(x[0] * y[1] + x[1] * y[0], x[1] * y[1]), ng = (x) => [-x[0], x[1]], mu = (x, y) => q(x[0] * y[0], x[1] * y[1]), dv = (x, y) => q(x[0] * y[1], x[1] * y[0]), eq = (x, y) => x[0] === y[0] && x[1] === y[1], w = (n) => [B(n), 1n];
export const F = (s) => { const m = s.replace(/\\left|\\right/g, '').match(/^(-?)\\frac\{(-?\d+)\}\{(\d+)\}$/); return m ? q((m[1] ? -1n : 1n) * B(m[2]), B(m[3])) : w(s); };
/** Chord and tangent through the line y = mx + n, with the third root from the product or the sum of the roots. */
export const add = ([a, b, c], P, Q) => { if (!P) return Q; if (!Q) return P; if (eq(P[0], Q[0]) && eq(P[1], ng(Q[1]))) return null; const m = eq(P[0], Q[0]) ? dv(ad(ad(mu(w(3), mu(P[0], P[0])), mu(w(2 * a), P[0])), w(b)), mu(w(2), P[1])) : dv(ad(P[1], ng(Q[1])), ad(P[0], ng(Q[0]))), n = ad(P[1], ng(mu(m, P[0]))), x = ad(ad(mu(m, m), w(-a)), ng(ad(P[0], Q[0]))), y = ad(mu(m, x), n); void c; return [x, ng(y)]; };
export const pt = (x, y) => [w(x), w(y)], on = (C, P) => eq(mu(P[1], P[1]), ad(ad(mu(P[0], mu(P[0], P[0])), mu(w(C[0]), mu(P[0], P[0]))), ad(mu(w(C[1]), P[0]), w(C[2])))), times = (C, k, P) => { let r = null; for (let i = 0; i < k; i++) r = add(C, r, P); return r; };
export const ordQ = (C, P) => { let r = P; for (let k = 1; k <= 12; k++) { if (!r) return k; r = add(C, r, P); } return 0; }, num = (x) => Number(x[0]) / Number(x[1]);
/** Points mod p, by trying all pairs; adding them. */
export const all = (C, p) => R(p).flatMap((x) => R(p).filter((y) => md(y * y - val(C, x), p) === 0).map((y) => [x, y])), iv = (a, p) => R(p).find((x) => md(a * x, p) === 1);
export const adP = (C, p, P, Q) => { if (!P) return Q; if (!Q) return P; if (P[0] === Q[0] && md(P[1] + Q[1], p) === 0) return null; const m = P[0] === Q[0] ? md((3 * P[0] ** 2 + 2 * C[0] * P[0] + C[1]) * iv(2 * P[1], p), p) : md((P[1] - Q[1]) * iv(P[0] - Q[0], p), p), n = md(P[1] - m * P[0], p), x = md(m * m - C[0] - P[0] - Q[0], p); return [x, md(-(m * x + n), p)]; }, ordP = (C, p, P) => { let r = P, k = 1; while (r) { r = adP(C, p, r, P); k++; } return k; };
/** All whole points up to a bound that have finite order. */
export const tors = (C) => { const D = abs(disc(C)), o = []; for (let y = 0; y * y <= D; y++) if (!y || D % (y * y) === 0) { const f = (x) => val(C, x) - y * y, T = 2 + abs(C[0]) + sqrt(abs(C[1])) * 2 + 2 * Math.cbrt(abs(C[2]) + y * y); for (let x = -Math.ceil(T); x <= T; x++) if (f(x) === 0 && ordQ(C, pt(x, y))) o.push([x, y], ...(y ? [[x, -y]] : [])); } return o; };
const zero = (l) => l.map((x) => x + 0), pts = (s) => [...s.matchAll(/\((-?\d+), (-?\d+)\)/g)].map((m) => [Number(m[1]), Number(m[2])]);
const repeated = (C) => disc(C) === 0;

const factored = (s) => { const f = fn(s.replace(/ x$/, 'x').replace(/\) x/, ')x'), 'x'), c = f(0), p = f(1), m = f(-1); return [(p + m) / 2 - c, (p - m) / 2 - 1, c]; };
export default {
  'curve-shape': {
    0: (z) => { const C = curve(z.ask), D = 4 * C[1] ** 3 + 27 * C[2] ** 2; let n = 0, last = val(C, -100); for (let x = -100; x <= 100; x += 1 / 64) { const t = val(C, x); if (t === 0) { n++; last = 0; } else { if (last * t < 0) n++; last = t; } } return [D, D < 0 ? (assert.ok(n >= 1), 3) : (assert.equal(n, 1), 1)]; },
    says: (s) => { const C = curve(s); assert.equal(repeated(C), I(-60, 60).some((x) => val(C, x) === 0 && 3 * x * x + 2 * C[0] * x + C[1] === 0)); return repeated(C); },
    2: (z) => { const C = curve(z.ask); return primes(1000).filter((p) => p > 3 && R(p).some((x) => md(val(C, x), p) === 0 && md(3 * x * x + C[1], p) === 0)).join(' '); } },
  'point-addition': {
    0: (z) => { const C = curve(z.ask), [P, Q] = pts(z.ask); assert.ok(on(C, pt(...P)) && on(C, pt(...Q))); return add(C, pt(...P), pt(...Q)).map(num); },
    all: (z) => { const C = curve(z.ask), [P, Q] = pts(z.ask).map((t) => pt(...t)), n = cap(z.ask, /coordinate of \$([^$]*)\$/)[0], X = n === '2P' ? times(C, 2, P) : n === '3P' ? times(C, 3, P) : n === '2P + Q' ? add(C, add(C, P, Q), P) : n === '2P - Q' ? add(C, P, add(C, P, [Q[0], ng(Q[1])])) : n === 'P - Q' ? add(C, P, [Q[0], ng(Q[1])]) : assert.fail(n); assert.ok(on(C, X)); return X[0].map(Number); } },
  'addition-mod-p': [
    (z) => { const [p] = caps(z.ask, /mod \$(\d+)\$/), C = curve(z.ask), l = pts(z.ask); return adP(C, p, l[0], l[1] ?? l[0]); },
    (z) => { const [p] = caps(z.ask, /Mod \$(\d+)\$/), C = curve(z.ask), [n, k] = caps(z.ask, /order \$(\d+)\$.*What is \$(\d+)P\$/), P = pts(z.show.table.rows[0][1])[0]; assert.equal(ordP(C, p, P), n); let r = null, Q = P; for (let e = k; e; e = floor(e / 2)) { if (e % 2) r = adP(C, p, r, Q); Q = adP(C, p, Q, Q); } return r; },
    (z) => { const [p] = caps(z.ask, /mod \$(\d+)\$/); return ordP(curve(z.ask), p, pts(z.ask)[0]); }],
  'singular-cubics': [
    (z) => { const [f, p] = cap(z.ask, /y\^2 = (.*?)\$, \$p = (\d+)\$/), C = factored(f), l = all(C, +p); return l.filter(([x, y]) => y !== 0 || md(3 * x * x + 2 * C[0] * x + C[1], +p) !== 0).length + 1; },
    (z) => { const [P, Q] = pts(z.ask).slice(-2).map((t) => pt(...t)); return add([0, 0, 0], P, Q)[0].map(Number); },
    (z) => { const [p, k] = caps(z.ask, /mod \$(\d+)\$ on \$y\^2 = x\^2\(x \+ (\d+)\)/), P = pts(z.ask)[0], C = [k, 0, 0]; return ordP(C, p, P); }],
  'small-orders': {
    0: (z) => { const C = curve(z.ask); return I(-200, 200).filter((x) => val(C, x) === 0).join(' ') || 'none'; },
    1: (z) => { const C = curve(z.ask), P = pts(z.ask)[0]; assert.ok(on(C, pt(...P))); return ordQ(C, pt(...P)); },
    says: (s, z) => { const [u, v] = caps(s, /u = (-?\d+)\$, \$v = (-?\d+)\$/), [n] = caps(z.ask, /the order \$(\d)\$/), C = [(1 - v) ** 2 - 4 * u, -8 * (1 - v) * u, 16 * u * u]; assert.ok(disc(C)); return ordQ(C, pt(0, -4 * u)) === n; } },
  'nagell-lutz': {
    0: (z) => { const C = curve(z.ask), D = abs(4 * C[1] ** 3 + 27 * C[2] ** 2); return I(1, floor(sqrt(D))).filter((y) => D % (y * y) === 0).join(' '); },
    1: (z) => { const C = curve(z.ask), D = abs(4 * C[1] ** 3 + 27 * C[2] ** 2); let n = 0; for (let x = -400; x <= 4000; x++) { const t = val(C, x), y = Math.round(sqrt(t)); if (t >= 0 && y * y === t && (!y || D % t === 0)) n++; } return [n, tors(C).length + 1]; },
    says: (s) => { const C = curve(s), P = pts(s)[0]; assert.ok(on(C, pt(...P))); return ordQ(C, pt(...P)) === 0; } },
  'torsion-by-primes': [
    (z) => { const C = curve(z.ask), [p, r] = caps(z.ask, /mod \$(\d+)\$ and mod \$(\d+)\$/), l = [p, r].map((t) => (assert.ok(disc(C) % t), all(C, t).length + 1)); return [...l, hcf(...l)]; },
    (z) => { const C = curve(z.ask); let d = 0; for (const [p, n] of z.show.table.rows.map((l) => l.map((t) => nums(t)[0]))) { assert.equal(all(C, p).length + 1, n); d = hcf(d, n); } return [d, tors(C).length + 1]; }],
};

const drop = (z, f) => { if (z.data.mode === 'drop') z.options.forEach((o, i) => assert.equal(Boolean(f(o)), i === z.right, `${z.ask}: ${o}`)); return true; };
const SMALLC = []; for (let a = -9; a <= 9; a++) for (let b = -9; b <= 9; b++) if (disc([0, a, b])) { const l = []; for (let x = -6; x <= 20; x++) { const t = val([0, a, b], x), y = Math.round(sqrt(max0(t))); if (t >= 0 && y * y === t) l.push([x, y], ...(y ? [[x, -y]] : [])); } if (l.length > 1) SMALLC.push([[0, a, b], l.map((t) => pt(...t))]); }
function max0(t) { return t < 0 ? 0 : t; }
const same = (P, Q) => (!P || !Q ? P === Q : eq(P[0], Q[0]) && eq(P[1], Q[1])), vq = (x, p) => { let k = 0; if (!x[0]) return 99; let [n, d] = x; while (n % p === 0n) { n /= p; k++; } while (d % p === 0n) { d /= p; k--; } return k; };
/** A point (x, y) after "it is", "x =" and so on, with fractions. */
const point = (s) => { const m = s.replace(/\\left|\\right/g, '').match(/\((-?(?:\\frac\{\d+\}\{\d+\}|\d+)), (-?(?:\\frac\{\d+\}\{\d+\}|\d+))\)/); return m && [F(m[1]), F(m[2])]; }, last = (s) => { const l = [...s.replace(/\\left|\\right/g, '').matchAll(/\((-?(?:\\frac\{\d+\}\{\d+\}|\d+)), (-?(?:\\frac\{\d+\}\{\d+\}|\d+))\)/g)]; return l.map((m) => [F(m[1]), F(m[2])]); };
const example = (s) => { const l = [...s.matchAll(/y\^2 = (x\^3[^$]*)\$/g)].map((m) => m[1]).filter((t) => /\d$|\dx$|[-+] x$|\^3$/.test(t) && !/[ab]/.test(t)); return curve(`y^2 = ${l.at(-1)}$`); };
export const claims = {
  'third-point': (s, z) => { const C = example(s), [P, Q, T] = last(s).slice(-3); assert.ok(on(C, P) && on(C, Q) && on(C, T) && same(add(C, P, Q), [T[0], ng(T[1])])); return drop(z, (o) => { const [A, D] = last(o); assert.ok(on(curve(o), A) && on(curve(o), D)); return eq(A[0], D[0]); }); },
  'line-means-zero': (s) => { const C = example(s), l = last(s).slice(-3); return l.every((P) => on(C, P)) && add(C, add(C, l[0], l[1]), l[2]) === null; },
  associative: (s) => { const C = example(s), [P, Q, T, X] = last(s).slice(-4); return [P, Q, T].every((t) => on(C, t)) && same(add(C, add(C, P, Q), T), X) && same(add(C, P, add(C, Q, T)), X); },
  'discriminant-zero': (s, z) => { const C = example(s), [D] = caps(s, /number is \$(-?\d+)\$/); return D === 4 * C[1] ** 3 + 27 * C[2] ** 2 && drop(z, (o) => repeated(curve(o))); },
  'cusp-adds': (s) => { const [P, Q, T] = last(s).slice(-3); return same(add([0, 0, 0], P, Q), T); },
  'node-multiplies': (s) => { const [k] = caps(s, /x\^2\(x \+ (\d+)\)/), c = sqrt(k), [u, v] = caps(s, /such as \$u = (-?\d+)\$ and \$u = (-?\d+)\$/), at = (t) => { const x = q(B(4 * k * t), B((t - 1) ** 2)); return [x, mu(x, q(B(c * (t + 1)), B(t - 1)))]; }, C = [k, 0, 0]; assert.ok(on(C, at(u)) && on(C, at(v))); return same(add(C, at(u), at(v)), at(u * v)); },
  'order-three': (s) => { const C = example(s), P = last(s).at(-1); return on(C, P) && ordQ(C, P) === 3 && SMALLC.every(([E, l]) => l.every((X) => { if (!X[1][0]) return true; const x = Number(X[0][0]); return (ordQ(E, X) === 3) === (3 * x ** 4 + 6 * E[1] * x * x + 12 * E[2] * x - E[1] ** 2 === 0); })); },
  denominators: (s) => { const C = example(s), P = last(s).at(-1); assert.ok(on(C, P)); return pf(Number(P[0][1])).every((p) => { const k = -vq(P[0], B(p)); return k % 2 === 0 && vq(P[1], B(p)) === -1.5 * k; }); },
  'near-zero-adds': () => SMALLC.filter((_, i) => i % 9 === 0).every(([C, l]) => l.slice(0, 2).every((P) => [2n, 3n, 5n].every((p) => { const M = I(2, 9).map((k) => times(C, k, P)).filter((X) => X && vq(X[0], p) < 0); return M.every((X, i) => M.slice(i + 1).every((Y) => { const S = add(C, X, Y); if (!S || eq(X[0], Y[0])) return true; const k = Math.min(-vq(X[0], p), -vq(Y[0], p)) / 2, t = (Z) => dv(Z[0], Z[1]); return vq(ad(t(S), ng(ad(t(X), t(Y)))), p) >= 5 * k; })); }))),
  'torsion-is-whole': (s) => { const C = example(s), x = F(cap(s, /with \$x = (.*?)\$ has infinite/)[0]); assert.ok(x[1] > 1n); const f = ad(ad(mu(x, mu(x, x)), mu(w(C[1]), x)), w(C[2])), r = f.map((t) => B(Math.round(sqrt(Number(t))))); assert.ok(r[0] * r[0] === f[0] && r[1] * r[1] === f[1]); return !ordQ(C, [x, r]); },
  'square-divides': (s) => { const C = example(s.replace(/: \$.*$/, '$').replace(/\$\$$/, '$')), P = last(s).at(-1), [y2, D] = caps(s, /(\d+) \\mid (\d+)\$/); return on(C, P) && D === abs(4 * C[1] ** 3 + 27 * C[2] ** 2) && D % y2 === 0 && B(y2) === P[1][0] ** 2n && SMALLC.every(([E, l]) => l.every((X) => { const T = add(E, X, X); return !X[1][0] || !T || T[0][1] > 1n || disc(E) % Number(X[1][0]) ** 2 === 0; })); },
  'reduction-injective': (s) => { const C = example(s), [p, n] = caps(s, /p = (\d+)\$ this is \$(\d+)\$/); return prime(p) && disc(C) % p !== 0 && all(C, p).length + 1 === n && n % (tors(C).length + 1) === 0; },
};
void zero; void point;
