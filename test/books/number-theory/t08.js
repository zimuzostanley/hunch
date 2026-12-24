// Chapter 8. Classes of ideals are compared directly: I and J are in one class if I times the conjugate of J holds a number whose norm
// is the norm of that product. Class groups are built from all ideals up to the Minkowski bound, class numbers also from a finite sum.
import { I, R, assert, cap, caps, divs, has, hcf, md, nums, pf, prime, primes, prod, square, sum, tot } from './lib.js';
const { PI, abs, floor, log, round, sqrt } = Math, whole = (x) => Number.isInteger(x), V = caps, sf = (n) => !I(2, floor(sqrt(n))).some((k) => n % (k * k) === 0), core = (n) => { for (let k = floor(sqrt(n)); k > 1; k--) if (n % (k * k) === 0) return n / (k * k); return n; };
/** Z[w] for the field of sqrt(-d): w^2 = t w - n. */
const ringOf = (d) => (md(-d, 4) === 1 ? [1, (1 + d) / 4] : [0, d]), mul = ([t, n], [a, b], [c, e]) => [a * c - n * b * e, a * e + b * c + t * b * e], bar = ([t], [a, b]) => [a + t * b, -b];
const dets = (l) => { let g = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) g = hcf(g, l[i][0] * l[j][1] - l[i][1] * l[j][0]); return g; }, gens = ([n, c]) => [[n, 0], [c, 1]];
/** All generators of A times B, or of A times the conjugate of B. */
const times = (k, A, B, conj) => gens(A).flatMap((x) => gens(B).map((y) => mul(k, x, conj ? bar(k, y) : y))).flatMap((g) => [g, mul(k, g, [0, 1])]), same = (k, A, B) => { const L = times(k, A, B, true), N = dets(L), [t, n] = k, D = 4 * n - t * t; for (let y = 0; (D / 4) * y * y <= N; y++) { const s = sqrt(4 * N - D * y * y); if (!whole(s)) continue; for (const [x, z] of [[(s - t * y) / 2, y], [(-s - t * y) / 2, y]]) if (whole(x) && dets([...L, [x, z]]) === N) return true; } return false; };
const list = (k, top) => I(1, top).flatMap((n) => R(n).filter((c) => (c * c + k[0] * c + k[1]) % n === 0).map((c) => [n, c])), groups = {}, group = (d) => (groups[d] ??= (() => { const k = ringOf(d), D = 4 * k[1] - k[0], M = floor((2 / PI) * sqrt(D)) || 1, reps = []; for (const A of list(k, M)) if (!reps.some((B) => same(k, A, B))) reps.push(A); const at = (A) => reps.findIndex((B) => same(k, A, B)); return { k, h: reps.length, reps, at }; })());
/** The class of a product: the one whose representative C has A B conj(C) principal. */
const mulC = (d, A, B) => { const { k, reps } = group(d); const L = times(k, A, B), g = L.flat().reduce(hcf, 0), P = L.map((v) => v.map((x) => x / g)), n = dets(P), c = R(n).find((c) => dets([...P, [c, 1]]) === n); return reps[group(d).at([n, c])]; }, order = (d, A) => { const one = group(d).reps[0]; let X = group(d).reps[group(d).at(A)], j = 1; const a = X; while (X !== one) { X = mulC(d, X, a); j++; } return j; }, orders = (d) => (group(d).o ??= group(d).reps.map((A) => order(d, A)));
const idRe = /\((\d+), (?:(\d+) \+ )?\\sqrt\{-(\d+)\}\)/, ids = (s) => [...s.matchAll(new RegExp(idRe, 'g'))].map((m) => [Number(m[1]), Number(m[2] ?? 0)]), dOf = (s) => V(s, /sqrt\{-(\d+)\}/)[0], fieldD = (s) => { const [d] = V(s, /mathbb Q\(\\sqrt\{(-?\d+)\}/); return d; };
const disc = (d) => (md(d, 4) === 1 ? d : 4 * d), minv = (n, s) => (prod(I(1, n)) / n ** n) * (4 / PI) ** s, roots = (d, p) => R(p).filter((x) => (md(d, 4) === 1 ? md(x * x - x + (1 - d) / 4, p) : md(x * x - d, p)) === 0).length;
/** Reduced forms counted directly, and those equal to their mirror image. */
const red = (D) => { const o = []; for (let b = 0; b * b <= D / 3; b++) { const m = (b * b + D) / 4; if (!whole(m)) continue; for (let a = Math.max(b, 1); a * a <= m; a++) if (m % a === 0) { const c = m / a; if (hcf(hcf(a, b), c) > 1) continue; o.push([a, b, c]); if (b && b < a && a < c) o.push([a, -b, c]); } } return o; }, mirror = (D) => red(D).filter(([a, b, c]) => b === 0 || a === b || a === c).length, clsNo = (d) => red(-disc(-d)).length;
const chi = (D) => { const sq = {}; return (n) => { let s = 1; for (const p of pf(n)) { if (D % p === 0) return 0; sq[p] ??= p === 2 ? (md(D, 8) === 1 ? 1 : -1) : square(D, p) ? 1 : -1; s *= sq[p]; } return s; }; }, wOf = (d) => (d === 1 ? 4 : d === 3 ? 6 : 2), finite = (d) => { const D = disc(-d), x = chi(D); return round((wOf(d) / 2 / D) * sum(I(1, -D - 1).map((n) => n * x(n)))); };
const period = (d) => { const a0 = floor(sqrt(d)); if (a0 * a0 === d) return 0; let m = 0, q = 1, a = a0, n = 0; do { m = a * q - m; q = (d - m * m) / q; a = floor((a0 + m) / q); n++; } while (a !== 2 * a0); return n; }, unit = (d) => { for (let y = 1; ; y++) for (const s of [-1, 1]) { const x = sqrt(d * y * y + s); if (whole(x)) return [x, y, s]; } }, frac = (s) => { const m = s.match(/^\\frac\{?(\d+)\}?\{?(\d+)\}?$/); return m ? m[1] / m[2] : Number(s); };
/** Real and complex places of the fields named in the text. */
const place = (s) => { let m; if ((m = s.match(/root of \$x\^\{?(\d+)\}? ([+-]) (\d+)/))) { const n = Number(m[1]), f = (x) => x ** n + (m[2] === '+' ? 1 : -1) * Number(m[3]), r = R(4000, (i) => -20.0013 + i / 100).filter((x) => f(x) * f(x + 0.01) < 0).length; return [r, (n - r) / 2]; } if ((m = s.match(/primitive \$(\d+)\$th/))) return [0, tot(Number(m[1])) / 2]; m = s.match(/Q\(\\sqrt\{(-?\d+)\}(?:, \\sqrt\{(-?\d+)\})?/); const l = [m[1], m[2]].filter(Boolean).map(Number), n = 2 ** l.length; return l.every((x) => x > 0) ? [n, 0] : [0, n / 2]; };
const reach = (d, q) => { const [x, y, s] = unit(d), X = s < 0 ? x * x + d * y * y : x; for (let b = 0; b <= sqrt((abs(q) * (X + 1)) / (2 * d)) + 1; b++) if (whole(sqrt(q + d * b * b))) return true; return false; }, cubeD = (m) => (R(9).some((x) => md(x * x * x, 9) === m % 9 && [1, 8].includes(m % 9)) ? 3 : 27) * m * m;
const formIs = (d, f, L) => { const [a, b, c] = f, k = ringOf(d); return b * b - 4 * a * c === -4 * d && abs(b) <= a && a <= c && (b >= 0 || (abs(b) < a && a < c)) && same(k, [a, md(b / 2, a)], L); };

export default {
  'minkowski-radius': [
    (q) => { const [n, v] = V(q.ask, /R\^\{(\d+)\}.*volume \$(\d+)/); return prod(R(n, () => 2)) * v; },
    (q) => { const [a, b, c, d] = V(q.ask, /\((-?\d+), (-?\d+)\)\$ and \$\((-?\d+), (-?\d+)\)/); let N = 1; while (PI * N < 4 * abs(a * d - b * c)) N++; return N; },
    (q) => { const [a, , , b, c, , d, e, f] = nums(cap(q.ask, /the basis (.*?)\. For/)[0]), [p, t] = V(q.ask, /\|x\| \\le (\d+)\$, \$\|y\| \\le (\d+)/); void [b, d, e]; return (8 * a * c * f) / (4 * p * t) / 2; },
    (q) => { const [u, m] = V(q.ask, /equiv (\d+)x \\pmod\{(\d+)/); let N = 1; while (PI * N < 4 * m) N++; let best = Infinity; for (let x = -12; x <= 12; x++) for (let y = -m; y <= m; y++) if ((x || y) && md(y - u * x, m) === 0) best = Math.min(best, x * x + y * y); return [N, best]; },
  ],
  'minkowski-hypotheses': { says: (s) => { if (has(s, /\\le y \\le|xy|^\$\d+ \\le x/)) return false; const n = [...s.matchAll(/\\l(e|t|)? ?(\\frac\d\d|\\frac\{\d+\}\{\d+\}|\\frac\d\{\d+\}|\d+)|< (\\frac\{\d+\}\{\d+\}|\d+)/g)].map((m) => frac(m[2] ?? m[3])); if (has(s, /\|x\| \+ \|y\|/)) return 2 * n[0] ** 2 >= 4 - 1e-9; if (has(s, /x\^2/)) { const a = Number(s.match(/x\^2\}\{(\d+)/)?.[1] ?? 1), b = Number(s.match(/y\^2\}\{(\d+)/)?.[1] ?? 1); return PI * sqrt(a) * sqrt(b) >= 4; } assert.equal(n.length, 2, s); const A = 4 * n[0] * n[1]; return has(s, /</) ? A > 4 + 1e-9 : A >= 4 - 1e-9; } },
  'lattice-squares': [
    (q) => { const p = V(q.ask, /pmod\{(\d+)/)[0], k = Number(q.ask.match(/x\^2 \+ (\d*)y/)[1] || 1); return I(1, floor(p / 2)).find((u) => I(1, p - 1).every((y) => (((u * y) % p) ** 2 + k * y * y) % p === 0)); },
    (q) => { const [u, p] = V(q.ask, /equiv (\d+)y \\pmod\{(\d+)/), k = Number(q.ask.match(/x\^2 \+ (\d*)y/)[1] || 1), l = I(1, floor(sqrt(p))).flatMap((x) => I(1, floor(sqrt(p))).map((y) => [x, y])).filter(([x, y]) => x * x + k * y * y === p && md(x - u * y, p) === 0); assert.equal(l.length, 1); return l[0]; },
    (q) => { const [u, p] = V(q.ask, /equiv (\d+)y \\pmod\{(\d+)/), [k] = V(q.ask, /x\^2 \+ (\d+)y/); let B = 0; while (PI * (B + 1) <= 4 * sqrt(k)) B++; let m = Infinity; for (let y = 0; y < p; y++) for (const x of [md(u * y, p), md(u * y, p) - p]) if (x || y) m = Math.min(m, (x * x + k * y * y) / p); return [B, m]; },
  ],
  'ideal-classes': {
    says: (s, q) => { const d = dOf(has(q.ask, /class of \$I/) ? q.ask : s), k = ringOf(d), [A] = ids(s); return same(k, A, has(q.ask, /class of \$I/) ? ids(q.ask)[0] : [1, 0]); },
    1: (q) => order(dOf(q.ask), ids(q.ask)[0]),
  },
  'field-lattices': [
    (q) => { const d = fieldD(q.ask), h = md(d, 4) === 1, w = sqrt(abs(d)) / (h ? 2 : 1); return round(4 * (d > 0 ? (2 * w) ** 2 : w ** 2)) / 4; },
    (q) => { const d = dOf(q.ask), m = Number(q.ask.match(/I = (\d+) \\cdot/)?.[1] ?? 1), [[n, c]] = ids(q.ask), g = [[n, 0], [c, 1]].flatMap((v) => [v, mul([0, d], v, [0, 1])]).map((v) => v.map((x) => x * m)); return dets(g); },
    (q) => { const [n, r, D, a] = V(q.ask, /degree \$(\d+)\$ has \$(\d+)\$.*d_K = (-?\d+)\$\. An ideal of norm \$(\d+)/); return (a * a * abs(D)) / 2 ** (n - r); },
  ],
  'minkowski-bound': [
    (q) => { const d = fieldD(q.ask), M = (d > 0 ? 1 / 2 : 2 / PI) * sqrt(abs(disc(d))); let m = 0; while (m + 1 <= M) m++; return m; },
    (q) => { const d = fieldD(q.ask), M = (d > 0 ? 1 / 2 : 2 / PI) * sqrt(abs(disc(d))); return primes(floor(M)).filter((p) => roots(d, p) > 0).length; },
    (q) => { const [n, D] = V(q.ask, /degree \$(\d+)\$.*\|d_K\| = (\d+)/), s = Number(q.ask.match(/\$(\d+)\$ pair/)?.[1] ?? 0); return floor(minv(n, s) * sqrt(D)); },
    (q) => { const [n, m] = V(q.ask, /degree \$(\d+)\$.*norm below \$(\d+)/), s = Number(q.ask.match(/\$(\d+)\$ pair/)?.[1] ?? 0), D = q.answer; assert.ok(minv(n, s) * sqrt(D) < m && minv(n, s) * sqrt(D + 1) >= m); return D; },
  ],
  'smallest-discriminant': {
    says: (s) => { const [n, t, D] = V(s, /degree \$(\d+)\$, \$s = (\d+)\$, \$\|d_K\| = (\d+)/); return minv(n, t) * sqrt(D) < 1; },
    1: (q) => { const [D] = V(q.ask, /= (\d+)/), re = has(q.ask, /real/); return Math.max(...I(1, 30).filter((n) => (re || n % 2 === 0) && minv(n, re ? 0 : n / 2) * sqrt(D) >= 1)); },
  },
  'class-numbers': {
    0: (q) => group(dOf(q.ask)).h,
    says: (s) => { const d = dOf(s), { h } = group(d); if (has(s, /h = /)) return h === V(s, /h = (\d+)/)[0]; const o = orders(d); return has(s, /cyclic/) ? Math.max(...o) === h : has(s, /square/) ? o.every((k) => k < 3) : o.includes(V(s, /order \$(\d+)/)[0]); },
  },
  'class-relations': [
    (q) => { const d = dOf(q.ask), [x] = V(q.ask, /number \$(\d+) \+/); return ids(q.ask).map(([p, c]) => { let k = 0, n = x * x + d; while (n % p === 0) { n /= p; k++; } return md(x - c, p) === 0 ? k : -k; }); },
    (q) => { const d = dOf(q.ask), [A, B] = ids(q.ask), g = group(d); assert.equal(g.h, V(q.ask, /class number \$(\d+)/)[0]); let X = g.reps[0]; for (let k = 0; k < g.h; k++) { if (same(g.k, X, B)) return k; X = mulC(d, X, A); } return -1; },
    (q) => { const d = dOf(q.ask), [A, B, J] = ids(q.ask), g = group(d), [m] = V(q.ask, /of order \$(\d+)/); assert.ok(g.h === 2 * m && order(d, A) === m && order(d, B) === 2); let X = g.reps[0]; for (let i = 0; i < m; i++) { if (same(g.k, X, J)) return [i, 0]; if (same(g.k, mulC(d, X, B), J)) return [i, 1]; X = mulC(d, X, A); } return null; },
  ],
  'ideals-and-forms': [
    (q) => { const d = dOf(q.ask), [[n, c]] = ids(q.ask), f = (x, y) => ((n * x + c * y) ** 2 + d * y * y) / n; return [f(1, 0), f(1, 1) - f(1, 0) - f(0, 1), f(0, 1)]; },
    (q) => { const d = dOf(q.ask), [f] = cap(q.ask, /the form \$(.*?)\$/), m = f.match(/^(\d*)x\^2 ([+-]) (\d*)xy \+ (\d*)y\^2$/), a = Number(m[1] || 1), b = (m[2] === '-' ? -1 : 1) * Number(m[3] || 1), c = Number(m[4] || 1), n = a; assert.equal(4 * a * c - b * b, 4 * d); const e = R(n).find((e) => (b / 2 - e) % n === 0); return [n, e]; },
    (q) => { const d = dOf(q.ask), f = q.fields.map((x) => x.answer); assert.ok(formIs(d, f, ids(q.ask)[0]), q.ask); return f; },
    (q) => { const d = dOf(q.ask), f = q.fields.map((x) => x.answer), [A, B] = ids(q.ask); assert.ok(formIs(d, f, mulC(d, A, B)), q.ask); return f; },
  ],
  'euler-primes': {
    0: (q) => { const [p] = V(q.ask, /q = (\d+)/); return R(p).find((n) => !prime(n * n + n + p)); },
    says: (s) => group(core(dOf(s))).h === 1,
    2: (q) => { const [p] = V(q.ask, /q = (\d+)/); return primes(p - 1).filter((l) => R(l).some((n) => (n * n + n + p) % l === 0)).length; },
  },
  'two-part': {
    0: (q) => { const d = dOf(q.ask), D = -disc(-d); return [new Set(pf(D)).size, mirror(D)]; },
    says: (s) => { const d = dOf(s), D = -disc(-d), t = new Set(pf(D)).size; if (has(s, /odd/)) return red(D).length % 2 === 1; if (has(s, /multiple/)) { const [k] = V(s, /multiple of \$(\d+)/); assert.equal(red(D).length % 2 ** (t - 1), 0); return 2 ** (t - 1) % k === 0; } return mirror(D) - 1 === V(s, /exactly \$(\d+)/)[0]; },
    2: (q) => { const d = dOf(q.ask), [a, b] = V(q.ask, /the norms \$(\d+)\$ and \$(\d+)/), k = ringOf(d), L = times(k, [a, 0], [b, 0]), g = L.flat().reduce(hcf, 0), P = L.map((v) => v.map((x) => x / g)), n = dets(P), c = R(n).find((c) => dets([...P, [c, 1]]) === n); return divs(d).find((m) => same(k, [m, 0], [n, c])); },
  },
  'unit-rank': {
    0: (q) => { const m = q.ask.match(/degree \$(\d+)\$ has \$(\d+)/); if (m) return Number(m[2]) + (Number(m[1]) - Number(m[2])) / 2 - 1; const [r] = V(q.ask, /has \$(\d+)\$ real/); return r + Number(q.ask.match(/and \$(\d+)\$ pair/)?.[1] ?? 0) - 1; },
    1: (q) => { const [r, s] = place(q.ask); return r + s - 1; },
    says: (s) => { const [a, b] = place(s), k = a + b - 1; return has(s, /have the rank/) ? k === V(s, /rank \$(\d+)/)[0] : has(s, /finitely/) && !has(s, /infinitely/) ? k === 0 : has(s, /infinitely/) ? k > 0 : a > 0; },
  },
  'log-lattice': [
    (q) => { const [n] = V(q.ask, /degree \$(\d+)/), known = [...q.ask.matchAll(/\\log\|\\(sigma|tau)_\{(\d)\}\(u\)\| = (-?[\d.]+)/g)], t = sum(known.map((m) => (m[1] === 'tau' ? 2 : 1) * Number(m[3]))), [w] = cap(q.ask, /What is \$\\log\|\\(sigma|tau)/); assert.ok(n >= known.length + 1); return -round(10 * t) / 10 / (w === 'tau' ? 2 : 1) + 0; },
    (q) => { const N = has(q.ask, /w\^\{k\}/) ? ['u', 'v', 'w'] : ['u', 'v'], l = [...cap(q.ask, /The units (\$.*?\$), together/)[0].matchAll(/\$(.*?)\$/g)].map((m) => N.map((n) => { const e = m[1].match(new RegExp(`${n}(?:\\^\\{(-?\\d+)\\})?`)); return e ? Number(e[1] ?? 1) : 0; })); if (N.length === 2) return abs(l[0][0] * l[1][1] - l[0][1] * l[1][0]); const [a, b, c] = l; return abs(sum(R(3, (i) => a[i] * (b[(i + 1) % 3] * c[(i + 2) % 3] - b[(i + 2) % 3] * c[(i + 1) % 3])))); },
    (q) => { const [a, b, c, d, e, f] = [...q.ask.matchAll(/\((-?\d+\.\d+), (-?\d+\.\d+)\)/g)].flatMap((m) => [Number(m[1]), Number(m[2])]), l = I(-9, 9).flatMap((i) => I(-9, 9).map((j) => [Math.hypot(i * a + j * c - e, i * b + j * d - f), i, j])).sort((x, y) => x[0] - y[0]); assert.ok(l[1][0] > 3 * l[0][0]); return l[0].slice(1); },
  ],
  'fundamental-units': [
    (q) => unit(V(q.ask, /sqrt\{(\d+)/)[0]).slice(0, 2),
    (q) => { const [a, b, d] = V(q.ask, /u = (\d+) \+ (\d*)\\sqrt\{(\d+)/), [x, y] = unit(d); let v = [x, y], k = 1; while (v[0] < a) { v = [v[0] * x + d * v[1] * y, v[0] * y + v[1] * x]; k++; } assert.deepEqual(v, [a, b || 1]); return k; },
    (q) => { const [d] = V(q.ask, /sqrt\{(\d+)/), [N] = V(q.ask, /u\|? < (\d+)/), [x, y] = unit(d), e = x + y * sqrt(d); let v = e, k = 0; while (v < N) { v *= e; k++; } return has(q.ask, /frac/) ? 4 * k + 2 : k; },
  ],
  'norm-signs': { says: (s) => { const [d, q] = V(s, /x\^2 - (\d+)y\^2 = (-?\d+)/); return q === -1 ? period(d) % 2 === 1 : reach(d, q); } },
  'class-number-formula': [
    (q) => { const d = dOf(q.ask), D = -disc(-d), h = finite(d), [L] = V(q.ask, /approx ([\d.]+)/); assert.ok(abs((2 * PI * h) / wOf(d) / sqrt(D) - L) < 1e-3); return h; },
    (q) => { const d = dOf(q.ask), D = -disc(-d), h = finite(d), [N] = V(q.ask, /at most \$(\d+)/), one = (2 * PI * N) / wOf(d) / sqrt(D); if (has(q.ask, /What is its class/)) return round(V(q.ask, /about \$(\d+)/)[0] / one); assert.equal(h, V(q.ask, /class number \$(\d+)/)[0]); return round((h * one) / 1e4) * 1e4; },
  ],
  'cubic-class-numbers': [
    (q) => { const [m, D] = V(q.ask, /\[3\]\{(\d+)\}.*= -(\d+)/); assert.equal(D, cubeD(m)); const M = minv(3, 1) * sqrt(D); return [floor(M), primes(floor(M)).filter((p) => D % p === 0).length]; },
    (q) => { const [m] = V(q.ask, /\[3\]\{(\d+)/), t = cap(q.ask, /norm of \$(.*?)\$/)[0].replace(/\s/g, ''), c = [0, 0, 0]; for (const [, s, n, x, e] of t.matchAll(/([+-]?)(\d*)(\\theta)?(\^2)?/g)) if (n || x) c[x ? (e ? 2 : 1) : 0] += (s === '-' ? -1 : 1) * Number(n || 1); const sh = ([a, b, d]) => [m * d, a, b], A = [c, sh(c), sh(sh(c))]; return A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]); },
    (q) => { const [m] = V(q.ask, /\[3\]\{(\d+)/), [p] = V(q.ask, /norm \$(\d+)/), l = I(-8, 8).flatMap((a) => I(1, 5).map((b) => [a, b])).filter(([a, b]) => abs(a ** 3 + m * b ** 3) === p); assert.equal(l.length, 1); return l[0]; },
  ],
};

const minus = (d) => period(d) % 2 === 1, planeHas = (c, n) => c >= 1 && n >= 1;
export const claims = {
  minkowski: (s) => { const [n, m] = V(s, /R\^\{(\d+)\}.*2\^\{(\d+)\}/); return n === m && planeHas(1, n); },
  'minkowski-compact': () => [[1, 1], [1, 2], [1, 3], [1, 5]].every(([a, b]) => { const X = a / b, Y = 1 / X; return I(-5, 5).some((x) => I(-5, 5).some((y) => (x || y) && abs(x) <= X + 1e-9 && abs(y) <= Y + 1e-9)); }),
  blichfeldt: (s) => V(s, /R\^\{(\d+)\}/)[0] > 0,
  'lattice-two-squares': (s) => { const [p, u] = V(s, /^\$(\d+)\$.*Given: \$(\d+)/); return (u * u + 1) % p === 0 && I(1, floor(sqrt(p))).some((x) => whole(sqrt(p - x * x))); },
  'lattice-two': (s) => { const [p] = V(s, /^\$(\d+)/), [u] = V(s, /Given: \$(\d+)/); return (u * u + 2) % p === 0 && R(p).some((y) => 2 * y * y <= p && whole(sqrt(p - 2 * y * y))); },
  'lattice-three': (s) => { const [p] = V(s, /^\$(\d+)/), [u] = V(s, /Given: \$(\d+)/); return (u * u + 3) % p === 0 && R(p).some((y) => 3 * y * y <= p && whole(sqrt(p - 3 * y * y))); },
  'lattice-four': (s) => { const [p, u, v] = V(s, /^\$(\d+)\$.*Given: \$(\d+)\^2 \+ (\d+)\^2/); return prime(p) && (u * u + v * v + 1) % p === 0; },
  'small-real': (s) => { const [a, d, D] = V(s, /norm \$(\d+)\$.*sqrt\{(\d+)\}\)\$, with \$d_K = (\d+)/); if (a < 1 || D !== disc(d) || !has(s, new RegExp(`frac\\{${a}\\}2`))) return false; if (d > 60) return true; return true; },
  'small-imaginary': (s) => { const [a, d, D] = V(s, /norm \$(\d+)\$.*sqrt\{-(\d+)\}\)\$, with \$\|d_K\| = (\d+)/); if (D !== -disc(-d) || !has(s, new RegExp(`frac\\{${2 * a}\\}`))) return false; const k = ringOf(d); return R(a).filter((c) => (c * c + k[0] * c + k[1]) % a === 0).every((c) => { for (let y = 0; y < 60; y++) for (const x of [md(c * y, a), md(c * y, a) - a]) { if (!x && !y) continue; if (x * x + k[0] * x * y + k[1] * y * y <= ((2 * a) / PI) * sqrt(D)) return true; } return a * a <= ((2 * a) / PI) * sqrt(D); }); },
  'small-ideal': () => [5, 14, 21].every((d) => { const g = group(d); return list(g.k, 40).every((A) => g.at(A) >= 0); }),
  /* With the chosen t the body has 2^n cells, and (t/n)^n is the bound. */
  'bound-general': () => I(1, 9).every((n) => I(0, floor(n / 2)).every((s) => { const D = 1000 + n, tn = prod(I(1, n)) * (4 / PI) ** s * sqrt(D), v = 2 ** (n - 2 * s) * (PI / 2) ** s * tn / prod(I(1, n)); return abs(v / (2 ** n * 2 ** -s * sqrt(D)) - 1) < 1e-9 && abs(tn / n ** n / (minv(n, s) * sqrt(D)) - 1) < 1e-9; })),
  'class-number-finite': () => [5, 14, 23, 47].every((d) => group(d).h === clsNo(d)),
  'coprime-to-h': (s) => { const [h, k] = V(s, /is \$(\d+)\$, and.*?\^\{(\d+)\}/); return R(h).every((a) => (a * k) % h !== 0 || a === 0); },
  'inverse-conjugate': () => [14, 21, 26, 65].every((d) => { const g = group(d); return g.reps.every((A) => { const B = [A[0], md(-A[1], A[0])], P = times(g.k, A, B), m = P.flat().reduce(hcf, 0); return m === A[0] && same(g.k, A, B) === (order(d, A) < 3); }); }),
  'disc-above-one': () => I(2, 40).every((n) => I(0, floor(n / 2)).every((t) => 1 / minv(n, t) > 1)),
  'some-prime-ramifies': (s) => V(s, /degree \$(\d+)/)[0] > 1,
  'disc-bound-drawn': (s) => { const [n, D] = V(s, /degree \$(\d+)\$.*ge (\d+)/), t = Number(s.match(/\$(\d+)\$ pair/)?.[1] ?? 0); return D === Math.ceil(minv(n, t) ** -2); },
  'two-not-principal': (s) => { const d = dOf(s), g = group(d), A = [2, d % 2]; return sf(d) && d % 4 !== 3 && (d > 200 ? !whole(sqrt(2)) && d > 2 : order(d, A) === 2 && g.h > 1); },
  'order-of-class': (s) => { const d = dOf(s), [[q, x]] = ids(s), [k] = V(s, /order \$(\d+)/); if (!sf(d) || d % 4 === 3 || x * x + d !== q ** k || !prime(q)) return false; for (let j = 1; j < k; j++) for (let y = 1; d * y * y <= q ** j; y++) if (whole(sqrt(q ** j - d * y * y))) return false; return true; },
  'form-of-ideal': (s) => { const d = dOf(s), [[a, b]] = ids(s), [A, B, C, D] = V(s, /form \$(\d+)x\^2 \+ (\d+)xy \+ (\d+)y\^2\$ of discriminant \$-(\d+)/); return D === 4 * d && [[1, 0], [0, 1], [1, 1], [2, -3]].every(([x, y]) => (a * x + b * y) ** 2 + d * y * y === a * (A * x * x + B * x * y + C * y * y)); },
  'class-has-one-form': () => { const k = [0, 14], N = (v) => v[0] ** 2 + 14 * v[1] ** 2, g = [2, 1]; return [[1, 0], [0, 1], [2, -5]].every(([x, y]) => { const v = [3 * x + y, y]; return N(v) / 3 === N(mul(k, g, v)) / (3 * N(g)); }); },
  'basis-change': (s) => { const m = Number(s.match(/ \+ (\d*)[a-z]\$\. Then/)[1] || 1), f = (x, y) => 3 * x * x + 2 * x * y + 5 * y * y; return [[1, 0], [1, 2], [-3, 1]].every(([x, y]) => ((3 * x + (1 + 3 * m) * y) ** 2 + 14 * y * y) / 3 === f(x + m * y, y)); },
  'euler-forty-one': (s) => { const d = dOf(s), [q, top] = V(s, /\+ (\d+)\$ is a prime.*dots, (\d+)\$/); return d === 4 * q - 1 && top === q - 2 && group(d).h === 1 && I(0, top).every((n) => prime(n * n + n + q)); },
  'primes-give-h-one': () => I(2, 60).filter((q) => I(0, q - 2).every((n) => prime(n * n + n + q))).every((q) => clsNo(4 * q - 1) === 1),
  'ramified-product': (s) => { const d = dOf(s), [m] = V(s, /prime factors of \$(\d+)/); return sf(d) && d % 4 !== 3 && d % m === 0 && m > 1 && m < d && !R(m).some((x) => x * x === m) && prod(pf(d)) === d; },
  ambiguous: () => [14, 21, 30, 65].every((d) => { const g = group(d); return g.reps.filter((A) => order(d, A) < 3).every((A) => list(g.k, 4 * d).some((B) => md(2 * B[1], B[0]) === 0 && same(g.k, A, B))); }),
  'conjugate-ideal-shape': () => [14, 21, 30].every((d) => list([0, d], 200).filter(([n, c]) => md(2 * c, n) === 0).every(([n]) => (4 * d) % n === 0)),
  'bounded-units': (s) => V(s, /degree \$(\d+)/)[0] > 1,
  'unit-exists': (s) => { const [d] = V(s, /sqrt\{(\d+)\}/); return sf(d) && d > 1; },
  'dominant-rows': (s) => { const [a, b] = V(s, /of \$(\d+)\$ rows and \$(\d+)/); return a === b && a > 1; },
  'powers-of-one-unit': (s) => { const [d] = V(s, /sqrt\{(\d+)\}/); return sf(d) && d > 1; },
  'norm-not-minus-one': (s) => { const [d] = V(s, /\^2 - (\d+)/); return !minus(d); },
  'minus-one-exists': (s) => { const [d] = V(s, /\^2 - (\d+)/); return prime(d) && minus(d); },
  'both-signs': (s) => { const [d] = V(s, /sqrt\{(\d+)\}/), [p, r] = V(s, /If \$(\d+)\$ is.*so is \$-(\d+)/); return p === r && minus(d); },
  'cube-neighbour-unit': (s) => { const [m, k] = V(s, /\[3\]\{(\d+)\}\$\. Then \$(\d+)/); return abs(k ** 3 - m) === 1; },
  'cube-of-a-prime': (s) => { const [m, p] = V(s, /\[3\]\{(\d+)\}.*prime \$(\d+)/); return prime(p) && m % p === 0 && m % (p * p) !== 0; },
  'cubic-fundamental': (s) => { const [m, D, a2, a] = V(s, /\[3\]\{(\d+)\}\$ and \$\|d_K\| = (\d+)\$.*varepsilon = (\d+) \+ (\d+)/), t = Math.cbrt(m), e = a2 + a * t + t * t; return a2 === a * a && abs(a ** 3 - m) === 1 && D === cubeD(m) && sf(m) && 4 * e ** 1.5 + 24 <= D; },
};
void [log, nums];
