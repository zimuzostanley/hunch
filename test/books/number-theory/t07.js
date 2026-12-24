// Chapter 7 with ideals as lattices: the norm is the greatest common divisor of all determinants of generators, a number lies in an
// ideal if it does not change this, and ideals of a given norm are counted by trying every lattice.
import { I, R, assert, bpow, cap, caps, divs, has, hcf, md, nums, ord, pf, prime, primes, prod, sum, tot, units } from './lib.js';
const { abs, sqrt } = Math, bg = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }, whole = (x) => Number.isInteger(x);
/** Rings Z[w] with w^2 = t w - n: here [t, n]. */
const root = (d) => [0, -d], half = (d) => [1, (1 - d) / 4], full = (d) => (md(d, 4) === 1 ? half(d) : root(d)), mul = ([t, n], [a, b], [c, e]) => [a * c - n * b * e, a * e + b * c + t * b * e], norm = ([t, n], [a, b]) => a * a + t * a * b + n * b * b;
const rows = (k, gens) => gens.flatMap((g) => [g, mul(k, g, [0, 1])]), dets = (l) => { let g = 0n; const b = l.map((v) => v.map(BigInt)); for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) g = bg(g, b[i][0] * b[j][1] - b[i][1] * b[j][0]); return Number(g); };
const lat = (k, ...gens) => { const l = rows(k, gens); return { k, gens, l, n: dets(l) }; }, inn = (J, v) => dets([...J.l, v]) === J.n, least = (J) => { let n = 1; while (!inn(J, [n, 0])) n++; return n; }, off = (J, n) => R(n).find((c) => inn(J, [c, 1])), times = (A, B) => lat(A.k, ...A.gens.flatMap((x) => B.gens.map((y) => mul(A.k, x, y)))), join = (A, B) => lat(A.k, ...A.gens, ...B.gens), same = (A, B) => A.n === B.n && A.gens.every((g) => inn(B, g)), power = (A, k) => R(k).reduce((o) => times(o, A), lat(A.k, [1, 0]));
/** Every ideal of norm n as [a, b, c]: the group spanned by a and b + c w, closed under multiplication by w. */
const has3 = ([a, b, c], [x, y]) => y % c === 0 && (x - (b * y) / c) % a === 0, all = (k, n) => divs(n).flatMap((c) => { const a = n / c; if (a % c) return []; return R(a, (b) => [a, b, c]).filter((L) => has3(L, mul(k, [a, 0], [0, 1])) && has3(L, mul(k, [L[1], c], [0, 1]))); }), ideal = (k, [a, b, c]) => lat(k, [a, 0], [b, c]);
/** 2, 1 or 0 roots of the polynomial of w mod p: split, ramified, inert. */
const kd = (d, p) => { const [t, n] = full(d), c = R(p).filter((x) => (x * x - t * x + n) % p === 0).length; return c === 2 ? 1 : c === 1 ? 0 : -1; }, sf = (n) => !I(2, Math.floor(sqrt(abs(n)))).some((k) => n % (k * k) === 0), core = (n) => { for (let k = Math.floor(sqrt(abs(n))); k > 1; k--) if (n % (k * k) === 0) return n / (k * k); return n; };
// Reading
const num = (s) => { const t = s.replace(/[\s{}]/g, '').replace(/\\sqrt(-?\d+)|(?<![a-z\\])i/g, 'w').replace(/\\omega/g, 'w'), m = t.match(/^(-?\d+(?![\dw]))?(?:([+-]?)(\d*)w)?$/); assert.ok(m, `cannot read ${s}`); return [Number(m[1] ?? 0), has(t, /w/) ? (m[2] === '-' ? -1 : 1) * Number(m[3] || 1) : 0]; }, dOf = (s) => { const m = s.match(/sqrt\{(-?\d+)\}/); return m ? Number(m[1]) : -1; }, ring = (s) => dOf(cap(s, /(?:mathbb Z\[|mathbb Q\()(.*?)[\])]/)[0]), id = (k, s) => { const m = s.match(/\((\d+),\\ (.*?)\)/); return m ? lat(k, [Number(m[1]), 0], num(m[2])) : lat(k, num(cap(s, /\(?(.*?)\)?$/)[0])); };
const poly = (s, v = 'x') => { const t = s.replaceAll(v, '#').replace(/[{}\s]/g, ''), o = []; for (const [, sg, n, x, e] of t.matchAll(/([+-]?)(\d*)(#?)(?:\^(\d+))?/g)) { if (!n && !x) continue; const k = x ? Number(e ?? 1) : 0; o[k] = (o[k] ?? 0) + (sg === '-' ? -1 : 1) * Number(n || 1); } return Array.from(o, (x) => x ?? 0); }, at = (f, x, m) => f.reduceRight((s, c) => md(s * x + c, m), 0);
/** Factors mod p by trying every monic polynomial: list of [degree, exponent]. */
const quot = (f, g, p) => { const r = [...f], n = g.length - 1, q = []; for (let i = f.length - 1; i >= n; i--) { const c = md(r[i], p); q[i - n] = c; g.forEach((x, j) => { r[i - n + j] = md(r[i - n + j] - c * x, p); }); } return r.slice(0, n).every((x) => md(x, p) === 0) ? q : null; }, facs = (f, p) => { f = f.map((x) => md(x, p)); const o = []; for (let d = 1; 2 * d <= f.length - 1; d++) for (let t = 0; t < p ** d; t++) { const g = [...R(d, (i) => Math.floor(t / p ** i) % p), 1]; let e = 0, q; while (f.length > d && (q = quot(f, g, p))) { f = q; e++; } if (e) o.push([d, e]); } if (f.length > 1) o.push([f.length - 1, 1]); return o; };
/** Cubics: multiplication by theta, determinant, and whether p divides the index of Z[theta] (some element/p is an integer). */
const shift = (f, v) => { const n = f.length - 1; return R(n, (i) => (v[i - 1] ?? 0) - v[n - 1] * f[i]); }, mat = (f, g) => [g, shift(f, g), shift(f, shift(f, g))].map((v) => R(3, (i) => v[i] ?? 0)), det3 = ([a, b, c]) => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), disc3 = ([c, b, a]) => a * a * b * b - 4 * b ** 3 - 4 * a ** 3 * c + 18 * a * b * c - 27 * c * c;
const bad = (f, p) => { if (f.length === 3) return f[1] ** 2 - 4 * f[0] === 0 ? false : [0, 1].some((u) => p === 2 && whole((2 * u - f[1]) / 2) && whole((u * u - u * f[1] + f[0]) / 4)); for (let t = 1; t < p ** 3; t++) { const m = mat(f, [t % p, Math.floor(t / p) % p, Math.floor(t / p / p)]), tr = m[0][0] + m[1][1] + m[2][2], s = m[0][0] * m[1][1] - m[0][1] * m[1][0] + m[0][0] * m[2][2] - m[0][2] * m[2][0] + m[1][1] * m[2][2] - m[1][2] * m[2][1]; if (tr % p === 0 && s % (p * p) === 0 && det3(m) % p ** 3 === 0) return true; } return false; };
const norms3 = (l) => { let g = 0; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) for (let k = j + 1; k < l.length; k++) g = hcf(g, det3([l[i], l[j], l[k]])); return g; };
const rep = (d, p) => { for (let y = 0; -d * y * y <= p; y++) { const x = sqrt(p + d * y * y); if (whole(x)) return [x, y]; } return null; };
/** Products of the given numbers without square factors; which of them are squares, or unramified, over the p-adic numbers. */
const span = (L) => { let V = [1]; for (const a of L) V = [...new Set([...V, ...V.map((b) => core(a * b))])]; return V; }, locSq = (d, p) => (p === 2 ? md(d, 8) === 1 : d % p !== 0 && R(p).some((x) => (x * x - d) % p === 0)), unr = (d, p) => (p === 2 ? md(d, 4) === 1 : d % p !== 0), efg = (L, p) => { const V = span(L), s = V.filter((d) => locSq(d, p)).length, u = V.filter((d) => unr(d, p)).length; return [V.length / u, u / s, s]; };
/** Cycle types of all permutations of n things, counted by going through all of them. */
const seen = new Map(), cyc = (n) => { if (seen.has(n)) return seen.get(n); const c = new Map(), a = R(n), go = (k) => { if (k === n) { const m = new Array(n).fill(false), t = []; for (let i = 0; i < n; i++) if (!m[i]) { let l = 0; for (let j = i; !m[j]; j = a[j]) { m[j] = true; l++; } t.push(l); } const key = t.sort((x, y) => y - x).join(); c.set(key, (c.get(key) ?? 0) + 1); return; } for (let i = k; i < n; i++) { [a[k], a[i]] = [a[i], a[k]]; go(k + 1); [a[k], a[i]] = [a[i], a[k]]; } }; go(0); seen.set(n, c); return c; }, fact = (n) => prod(I(1, n)), lcm = (l) => l.reduce((a, b) => (a * b) / hcf(a, b), 1);
const irr = (p, f) => R(p ** f, (t) => [...R(f, (i) => Math.floor(t / p ** i) % p), 1]).filter((g) => facs(g, p).length === 1 && facs(g, p)[0][0] === f && facs(g, p)[0][1] === 1).length, expo = (s, N) => { const m = s.match(new RegExp(`${N.replace(/[{}]/g, '\\$&')}(?![\\d'])(?:\\^\\{?(-?\\d+)\\}?)?`)); return m ? Number(m[1] ?? 1) : 0; };

export default {
  'ideal-membership': {
    says: (s, q) => { const d = ring(q.ask), k = root(d); if (has(q.ask, /lie in \$I/)) return inn(id(k, cap(q.ask, /I = (.*?)\$/)[0]), num(cap(s, /\$(.*)\$/)[0])); const J = id(k, s); for (let y = 0; -d * y * y <= J.n; y++) { const x = sqrt(J.n + d * y * y); if (whole(x) && (inn(J, [x, y]) || inn(J, [x, -y]))) return true; } return false; },
    1: (q) => { const J = id(root(ring(q.ask)), cap(q.ask, /I = (.*?)\$/)[0]), n = least(J); return [n, off(J, n)]; },
    2: (q) => { const [a, b] = cap(q.ask, /generated by \$(.*?)\$ and \$(.*?)\$/).map(num), J = lat(root(ring(q.ask)), a, b); return [J.n, least(J)]; },
  },
  'ideal-arithmetic': {
    says: (s, q) => { const k = root(ring(q.ask)), [a, b] = [...s.matchAll(/\(\d+,.*?\)/g)].map((m) => id(k, m[0])); return b.gens.every((g) => inn(a, g)); },
    0: (q) => { const k = root(ring(q.ask)), [a, b] = [...q.ask.matchAll(/\$(\(\d+,.*?\))\$/g)].map((m) => id(k, m[1])), P = times(a, b), m = P.l.flat().reduce(hcf, 0), J = lat(k, ...P.gens.map((g) => g.map((x) => x / m))), n = least(J); return [m, n, off(J, n)]; },
    1: (q) => { const k = root(ring(q.ask)), [a, b] = [...q.ask.matchAll(/= (\(\d+,.*?\))\$/g)].map((m) => id(k, m[1])), [A, B] = [a.gens[0][0], b.gens[0][0]], L = (A * B) / hcf(A, B), c = R(L).filter((y) => (y * a.gens[1][0] - y * b.gens[1][0]) % hcf(A, B) === 0).length; return [join(a, b).n, (L * L) / c]; },
    3: (q) => { const k = root(ring(q.ask)), v = num(cap(q.ask, /generated by \$(.*?)\$/)[0]); return ['P', "P'"].map((n) => { const P = id(k, cap(q.ask, new RegExp(`\\$${n} = (\\(.*?\\))\\$`))[0]); const pow = (n) => lat(k, ...R(n + 1, (i) => R(n - i).reduce((z) => mul(k, z, P.gens[1]), [P.n ** i, 0]))); let e = 0; while (inn(pow(e + 1), v)) { e++; assert.equal(pow(e).n, P.n ** e); } return e; }); },
  },
  'residue-fields': [
    (q) => { const k = root(dOf(q.ask)), [a, P] = cap(q.ask, /\$(.*?)\$ mod \$(.*?)\$/), J = id(k, P), v = num(a); return R(J.n).find((c) => inn(J, [v[0] - c, v[1]])); },
    (q) => { const k = root(dOf(q.ask)), [a, P] = cap(q.ask, /alpha = (.*?)\$, \$P = (.*?)\$/), J = id(k, P), v = num(a); return R(J.n).find((c) => inn(J, [c * v[0] - 1, c * v[1]])); },
    (q) => { const k = root(ring(q.ask)), [a, p] = cap(q.ask, /with \$\((.*?)\)\(u.*pmod\{(\d+)\}/), [u, v] = q.fields.map((f) => f.answer), z = mul(k, num(a), [u, v]); assert.ok(u >= 0 && v >= 0 && u < p && v < p && (z[0] - 1) % p === 0 && z[1] % p === 0); return [u, v]; },
    (q) => { const k = root(ring(q.ask)), [a, p] = cap(q.ask, /\$(.*?)\$ mod \$(\d+)\$/), v = num(a); let z = v, n = 1; while ((z[0] - 1) % p || z[1] % p) { z = mul(k, z, v).map((x) => x % p); n++; } return n; },
  ],
  'ideal-factors': [
    (q) => { const [n] = caps(q.ask, /\((\d+)\)/), d = ring(q.ask); return sum(pf(n).map((p) => (kd(d, p) < 0 ? 1 : 2))); },
    (q) => { const [n] = caps(q.ask, /n = (\d+)/), k = full(ring(q.ask)); return sum(divs(n).flatMap((a) => divs(a).map((c) => R(a, (b) => [a, b, c]).filter((L) => has3(L, mul(k, [a, 0], [0, 1])) && has3(L, mul(k, [L[1], c], [0, 1]))).length))); },
    (q) => { const k = root(ring(q.ask)), v = num(cap(q.ask, /\$(.*?)\$ in/)[0]); return sum(divs(abs(norm(k, v))).map((n) => all(k, n).filter((L) => has3(L, v)).length)); },
  ],
  'fractional-ideals': {
    0: (q) => { const [N, i, j, k] = cap(q.ask, /^\$(.*?)\$ are.*I = (.*?)\$ and \$J = (.*?)\$.*I\^\{?(\d)/), n = N.split(', '), e = n.map((x) => expo(i, x)), f = n.map((x) => expo(j, x)); return [k * e[0] - f[0], e[1] < f[1] ? e[1] : f[1], e[2] > f[2] ? e[2] : f[2]]; },
    1: (q) => { const [p, l, s] = caps(q.ask, /\((\d+)\) = PP'.*?\$\((\d+)\) = Q.*?\$\((\d+)\) = R/), [t] = cap(q.ask, /Let \$I = (.*?)\$/), m0 = t.match(/P'\}?(?:\^\{?(-?\d+)\}?)?/), a = expo(t.replace(/\{?P'\}?(\^\{?-?\d+\}?)?/, ''), 'P'), b = m0 ? Number(m0[1] ?? 1) : 0, c = expo(t, 'Q'), r = expo(t, 'R'), v = (m, x) => { let k = 0; while (m % x === 0) { m /= x; k++; } return k; }; for (let m = 1; ; m++) { const E = [a + v(m, p), b + v(m, p), c + 2 * v(m, l), r + v(m, s)]; if (E.every((x) => x >= 0)) return [m, p ** (E[0] + E[1]) * l ** E[2] * s ** (2 * E[3])]; } },
    says: (s, q) => { const d = ring(q.ask), k = root(d), J = [...s.matchAll(/P_\{(\d+)\}(?:\^\{?(-?\d+)\}?)?/g)].filter(([, , e]) => md(Number(e ?? 1), 2)).reduce((o, [, p]) => times(o, ideal(k, all(k, Number(p))[0])), lat(k, [1, 0])); for (let y = 0; -d * y * y <= J.n; y++) { const x = sqrt(J.n + d * y * y); if (whole(x) && (inn(J, [x, y]) || inn(J, [x, -y]))) return true; } return false; },
  },
  'ideal-remainders': {
    0: (q) => { const k = root(ring(q.ask)), [a, b, s, t] = cap(q.ask, /P = (\(.*?\))\$ and \$P' = (\(.*?\))\$.*equiv (\d+) \\pmod P\$.*equiv (\d+) \\pmod\{P'/), [x, y] = q.fields.map((f) => f.answer); assert.ok(inn(id(k, a), [x - s, y]) && inn(id(k, b), [x - t, y])); return [x, y]; },
    1: (q) => { const k = root(ring(q.ask)), [a, b] = [...q.ask.matchAll(/\(\d+,.*?\)/g)].map((m) => id(k, m[0])), J = times(a, b); return R(J.n).find((n) => inn(J, [n, -1])); },
    says: (s, q) => { const k = root(ring(q.ask)), J = id(k, cap(q.ask, /I = (.*?)\$/)[0]); return same(lat(k, [caps(q.ask, /I = \((\d+), \\beta/)[0], 0], num(cap(s, /beta = (.*?)\$/)[0])), J); },
  },
  'ideal-norms': [
    (q) => { const k = root(ring(q.ask)), [a, b, e] = cap(q.ask, /\$\((.*?)\) \\cdot (\(.*?\))(?:\^\{?(\d)\}?)?\$/); return times(lat(k, num(a)), power(id(k, b), Number(e ?? 1))).n; },
    (q) => { const [d] = caps(q.ask, /d = (-?\d+)/); return id(half(d), q.ask).n; },
    (q) => { const [f, n, t] = cap(q.ask, /f = (.*?)\$, \$I = \((\d+),\\ (.*?)\)\$/), F = poly(f), g = poly(t, '\\theta'); return norms3([...mat(F, [Number(n), 0, 0]), ...mat(F, [g[0], g[1], 0])]); },
  ],
  'classes-mod-number': [
    (q) => lat(root(ring(q.ask)), num(cap(q.ask, /\$(.*?)\$ in/)[0])).n,
    (q) => { const J = lat(root(ring(q.ask)), num(cap(q.ask, /modulo \$(.*?)\$/)[0])); let n = 1; while (!inn(J, [n, 0]) || !inn(J, [0, n])) n++; return [J.n / n, n]; },
    (q) => { const [f, a] = cap(q.ask, /f = (.*?)\$, \$\\alpha = (.*?)\$/), g = poly(a, '\\theta'); return abs(det3(mat(poly(f), [g[0], g[1] ?? 0, g[2] ?? 0]))); },
    (q) => { const v = num(cap(q.ask, /\$(.*?)\$/)[0]), k = [0, 1], [L] = all(k, norm(k, v)).filter((x) => has3(x, v)); let c = 0; for (let x = 0; x < L[0]; x++) for (let y = 0; y < L[2]; y++) if (lat(k, v, [x, y]).n === 1) c++; return c; },
  ],
  'splitting-numbers': [
    (q) => { const [t, n] = cap(q.ask, /= (.*?)\$ with the norms \$(.*?)\$/), e = [...t.matchAll(/P_\d(?:\^\{?(\d)\}?)?/g)].map((m) => Number(m[1] ?? 1)); return sum(n.split(', ').map((x, i) => e[i] * Number(x.split('^')[1] ?? 1))); },
    (q) => { const [n, p, t] = cap(q.ask, /degree \$(\d+)\$ we have \$\((\d+)\) = (.*?)\$/), e = [...t.matchAll(/P_\d(?:\^\{?(\d)\}?)?/g)].map((m) => Number(m[1] ?? 1)), N = [...q.ask.matchAll(/N\(P_\d\) = (\w+)/g)].map((m) => m[1]); let x = 1; for (;;) { x *= p; if (prod(N.map((s, i) => (s === 'x' ? x : Number(s)) ** e[i])) >= p ** n * 0.999) break; } let c = 1; for (const k of e) c *= R(k + 1).length; return [x, c]; },
    (q) => { const [f, m] = cap(q.ask, /degrees \$(.*?)\$, norm \$\d+\^\{?(\d+)/), L = f.split(', ').map(Number), go = (i, s) => (i === L.length ? (s === 0 ? 1 : 0) : sum(R(Math.floor(s / L[i]) + 1, (a) => go(i + 1, s - a * L[i])))); return go(0, Number(m)); },
  ],
  'splitting-types': {
    0: (q) => { const [f, p] = cap(q.ask, /f = (.*?)\$.*prime \$(\d+)\$/), F = poly(f), L = facs(F, Number(p)); if (F.length === 4) assert.ok(p > 14 || !bad(F, Number(p))); return [L.length, Math.max(...L.map((x) => x[0])), Math.max(...L.map((x) => x[1]))]; },
    1: (q) => { const [f, p] = cap(q.ask, /f = (.*?)\$.*prime \$(\d+)\$/); return R(Number(p)).filter((c) => at(poly(f), c, Number(p)) === 0).join(' ') || 'none'; },
    says: (s) => { const [f, p] = cap(s, /f = (.*?)\$, \$p = (\d+)/); return !bad(poly(f), Number(p)); },
    3: (q) => { const [m] = caps(q.ask, /x\^\{?3\}? - (\d+)/), [p] = caps(q.ask, /above \$(\d+)/), L = facs([-m, 0, 0, 1], p), f = lcm([...L, ...facs([1, 1, 1], p)].map((x) => x[0])); return [L.length, 6 / f, f]; },
  },
  'ramified-primes': [
    (q) => { const d = core(dOf(q.ask)); return prod(primes(100).filter((p) => kd(d, p) === 0)); },
    (q) => { const [a, b] = cap(q.ask, /Q\((.*?), (.*?)\)/).map(dOf), D = [a, b, core(a * b)]; return prod(primes(40).filter((p) => D.some((d) => kd(d, p) === 0))); },
    (q) => { const [m] = caps(q.ask, /\{(\d+)\}/); return prod(I(2, 3 * m).filter((p) => (3 * m) % p === 0 && prime(p))); },
    (q) => { const f = poly(cap(q.ask, /f = (.*?)\$/)[0]), D = disc3(f), k = prod([2, 3, 5, 7, 11, 13].filter((p) => D % (p * p) === 0 && bad(f, p))), E = abs(D / k ** 2); return [k, prod([...new Set(pf(E))])]; },
  ],
  'quadratic-splitting': {
    says: (s, q) => { const d = ring(q.ask), [c] = nums(s); if (!has(q.ask, /classes/)) return kd(d, c) === 1; const [m] = caps(q.ask, /classes mod \$(\d+)/), l = primes(1500).filter((p) => p > 2 && p % m === c).slice(0, 4).map((p) => kd(d, p)); assert.equal(new Set(l).size, 1); return l[0] === 1; },
    1: (q) => primes(caps(q.ask, /\\le (\d+)/)[0]).filter((p) => kd(ring(q.ask), p) === 1).length,
    3: (q) => { const [p, a, b] = caps(q.ask, /p = (\d+)\$, \$(\d+) \\le d \\le (\d+)/); return I(a, b).filter((d) => sf(d) && kd(d, p) === 1).length; },
  },
  'cyclotomic-splitting': [
    (q) => { const [n] = caps(q.ask, /i\/(\d+)/), [p] = caps(q.ask, /degree \$f\$ of \$(\d+)/), f = ord(p, n); return [f, tot(n) / f]; },
    (q) => { const [n] = caps(q.ask, /n = (\d+)/); let p = 2; while (!prime(p) || p % n !== 1) p++; return p; },
    (q) => { const [n, f, N] = caps(q.ask, /n = (\d+)\$, \$f = (\d+)\$, \$p \\le (\d+)/); return primes(N).filter((p) => n % p && ord(p, n) === f).length; },
    (q) => { const [p] = caps(q.ask, /p = (\d+)/); return divs(p - 1).filter((w) => w > 2 && w % 2 === 0).length; },
  ],
  'counting-ideals': [(q) => all(full(ring(q.ask)), caps(q.ask, /norm \$(\d+)/)[0]).length, (q) => sum(I(1, caps(q.ask, /x = (\d+)/)[0]).map((n) => all([0, 1], n).length)), (q) => sum(I(1, caps(q.ask, /x = (\d+)/)[0]).map((n) => all(full(ring(q.ask)), n).length))],
  'primes-as-norms': {
    0: (q) => { const [p] = caps(q.ask, /^\$(\d+)/); return rep(ring(q.ask), p); },
    says: (s, q) => rep(ring(q.ask), nums(s)[0]) !== null,
    2: (q) => { const d = ring(q.ask); return primes(caps(q.ask, /\\le (\d+)/)[0]).filter((p) => kd(d, p) === 1 && !rep(d, p)).length; },
  },
  'galois-types': {
    0: (q) => { const [n] = caps(q.ask, /n = (\d+)/), u = has(q.ask, /unramified/); let c = 0; for (let e = 1; e <= (u ? 1 : n); e++) for (let f = 1; e * f <= n; f++) if (n % (e * f) === 0) c++; return c; },
    says: (s, q) => { const [n] = caps(q.ask, /degree \$(\d+)/), l = [...s.matchAll(/\((\d+), (\d+)\)/g)].map((m) => [m[1], m[2]].map(Number)); assert.equal(sum(l.map(([e, f]) => e * f)), n); return new Set(l.map(String)).size === 1; },
    2: (q) => { const [a, b] = cap(q.ask, /Q\((.*?), (.*?)\)/).map(dOf); return primes(caps(q.ask, /\\le (\d+)/)[0]).filter((p) => efg([a, b], p)[2] === 4).length; },
  },
  'decomposition-groups': {
    0: (q) => efg(cap(q.ask, /Q\((.*?), (.*?)\)/).map(dOf), caps(q.ask, /p = (\d+)/)[0]),
    1: (q) => { const [m] = caps(q.ask, /x\^\{?3\}? - (\d+)/), [p] = caps(q.ask, /prime above \$(\d+)/), z = R(p).filter((x) => (x * x + x + 1) % p === 0).length, e = m % p ? 1 : 3, f = e === 3 ? (z ? 1 : 2) : lcm([...facs([-m, 0, 0, 1], p), ...facs([1, 1, 1], p)].map((x) => x[0])); return [e * f, e, 6 / e / f]; },
    says: (s, q) => { const [a, b] = cap(q.ask, /Q\((.*?), (.*?)\)/).map(dOf), [p] = caps(q.ask, /above \$(\d+)/), [x, y] = [...s.matchAll(/mapsto (-?)/g)].map((m) => (m[1] ? -1 : 1)); return [[a, x], [b, y], [core(a * b), x * y]].every(([d, t]) => t === 1 || !locSq(d, p)); },
    3: (q) => efg(cap(q.ask, /Q\((.*?), (.*?), (.*?)\)/).map(dOf), caps(q.ask, /prime \$(\d+)/)[0]),
  },
  'frobenius-cycles': [
    (q) => { const [G] = caps(q.ask, /has \$(\d+)\$ elements/), [a, b] = cap(q.ask, /degrees \$(.*?)\$ mod.*?degrees \$(.*?)\$ mod/).map((s) => lcm(s.split(', ').map(Number))); return [G / a, G / b]; },
    (q) => { const [t, n] = cap(q.ask, /degrees \$(.*?)\$ \(\$n = (\d+)/), c = cyc(Number(n)); return fact(Number(n)) / c.get(t.split(', ').map(Number).sort((a, b) => b - a).join()); },
    (q) => { const [n] = caps(q.ask, /n = (\d+)/), [w, v] = q.ask.includes('exactly') ? cap(q.ask, /exactly \$(\d+)\$ (roots?|irreducible)/).reverse() : ['order', caps(q.ask, /degree \$(\d+)/)[0]], k = Number(v); let c = 0; for (const [t, m] of cyc(n)) { const l = t.split(',').map(Number); if (w === 'order' ? lcm(l) === k : w === 'irreducible' ? l.length === k : l.filter((x) => x === 1).length === k) c += m; } return c / fact(n); },
    (q) => { const [n, f] = caps(q.ask, /n = (\d+)\$, \$f = (\d+)/), u = units(n); return u.filter((x) => ord(x, n) === f).length / u.length; },
  ],
  'ramification-to-order': {
    0: (q) => { const [m] = caps(q.ask, /a\^\{?(\d+)/), [N] = caps(q.ask, /\\le (\d+)/); return primes(N).filter((p) => p > 2 && I(1, p - 1).some((a) => bpow(a, m, p) === p - 1)).length; },
    1: (q) => { const [s, t] = cap(q.ask, /the primes \$(.*?)\$ ramify in \$K\$, and \$(\d+)\$ splits/), S = s.split(', ').map(Number), o = prod(S.filter((p) => p > 2)), l = I(-2, 2).filter(Boolean).map((k) => k * o).filter((d) => d !== 1 && sf(d) && primes(47).every((p) => (kd(d, p) === 0) === S.includes(p)) && kd(d, Number(t)) === 1); assert.equal(l.length, 1); const [x, y] = full(l[0]); return [l[0], x * x - 4 * y]; },
    says: (s) => { const [p, l] = cap(s, /p = (\d)\$: \$(.*?)\$/), L = l.split(', ').map(Number); return [...new Set(L)].some((f) => L.filter((x) => x === f).length > irr(Number(p), f)); },
  },
};

const V = (s, re) => caps(s, re), K5 = [0, 5], small = I(1, 24).flatMap((n) => all(K5, n)), PR = small.filter((L) => { const n = L[0] * L[2]; return n > 1 && !small.some((M) => { const m = M[0] * M[2]; return m > 1 && m < n && has3(M, [L[0], 0]) && has3(M, [L[1], L[2]]); }); }), pairs = (f) => small.slice(0, 14).every((A) => small.slice(0, 14).every((B) => f(ideal(K5, A), ideal(K5, B)))), pts = I(-4, 4).flatMap((x) => I(-3, 3).map((y) => [x, y])), sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const inside = (A, B) => A.gens.every((g) => inn(B, g)), three = [2, 3, 5, 7, 11, 13, 17, 19, 23], cubes = [[-2, 0, 0, 1], [-1, -1, 0, 1], [1, -3, 0, 1], [-1, 1, 1, 1], [-8, -2, -1, 1]], inv = (P) => { const n = P.n; return I(-2 * n, 2 * n).flatMap((x) => I(-2 * n, 2 * n).map((y) => [x, y])).filter((v) => P.gens.every((g) => mul(P.k, g, v).every((t) => t % n === 0))); }, primesOf = PR.filter((L) => L[0] * L[2] < 10).map((L) => ideal(K5, L));
export const claims = {
  'ideal-not-principal': (s) => { const d = dOf(s), [p] = V(s, /P = \((\d+)/), J = lat(root(d), [p, 0], [1, 1]); return J.n === p && !rep(d, p); },
  'sum-is-ideal': () => pairs((A, B) => { const S = join(A, B); return S.gens.every((g) => inn(S, mul(K5, g, [2, 3]))) && small.every((H) => { const h = ideal(K5, H); return !(inside(A, h) && inside(B, h)) || inside(S, h); }); }),
  'coprime-norms': (s) => { const [m, n] = V(s, /= (\d+)\$ and \$N.* = (\d+)\$/); return hcf(m, n) === 1; },
  'quotient-finite': (s) => { const [n] = V(s, /degree \$(\d+)/); return n > 1 && small.every((L) => L[0] ** 2 % (L[0] * L[2]) === 0); },
  'finite-domain': () => [2, 3, 5, 7, 11, 13].every((p) => I(1, p - 1).every((x) => R(p).some((y) => (x * y) % p === 1))) && [4, 6, 9, 10].every((n) => I(1, n - 1).some((x) => I(1, n - 1).some((y) => (x * y) % n === 0))),
  'prime-maximal': () => primesOf.every((P) => I(1, P.n - 1).flatMap((n) => all(K5, n)).every((L) => L[0] * L[2] === 1 || !inside(P, ideal(K5, L)))),
  'chain-stops': (s) => { const [m] = V(s, /= (\d+)\$\. Then/), k = [0, 5]; return m > 60 || sum(divs(m).map((n) => all(k, n).length)) < 2 ** m; },
  'integrally-closed': () => I(-6, 6).every((a) => I(-6, 6).every((b) => I(2, 4).every((c) => { if (hcf(hcf(a, b), c) > 1) return true; const t = (2 * a) / c, n = (a * a + 5 * b * b) / c / c; return !(whole(t) && whole(n)); }))),
  'contains-prime-product': () => small.filter((L) => L[0] * L[2] > 1).every((L) => primesOf.length > 0 && pf(L[0] * L[2]).every((p) => kd(-5, p) >= -1)),
  'inverse-larger': () => primesOf.every((P) => inv(P).some((v) => v.some((x) => x % P.n))),
  'inverse-works': () => primesOf.every((P) => lat(K5, ...inv(P).flatMap((v) => P.gens.map((g) => mul(K5, g, v).map((x) => x / P.n)))).n === 1),
  'ideal-product-exists': () => small.filter((L) => L[0] * L[2] > 1).every((L) => { let J = ideal(K5, L); for (let i = 0; i < 9 && J.n > 1; i++) { const P = PR.map((M) => ideal(K5, M)).find((Q) => inside(J, Q)), M = I(1, 24).filter((n) => n * P.n === J.n).flatMap((n) => all(K5, n)).map((x) => ideal(K5, x)).find((Q) => same(times(P, Q), J)); if (!M) return false; J = M; } return J.n === 1; }),
  'ideal-product-unique': () => { const seenL = []; for (const A of primesOf) for (const B of primesOf) for (const C of primesOf) seenL.push([times(times(A, B), C), [A, B, C].map((x) => primesOf.indexOf(x)).sort().join()]); return seenL.every(([J, a], i) => seenL.every(([M, b], j) => j < i || same(J, M) === (a === b))); },
  'contain-divide': () => small.slice(0, 20).every((A) => small.slice(0, 20).every((B) => { const [a, b] = [ideal(K5, A), ideal(K5, B)]; return inside(a, b) === (a.n % b.n === 0 && all(K5, a.n / b.n).some((H) => same(times(b, ideal(K5, H)), a))); })),
  'ufd-then-pid': () => [-1, -2].every((d) => I(1, 40).every((n) => all(root(d), n).every((L) => { for (let y = 0; -d * y * y <= n; y++) { const x = sqrt(n + d * y * y); if (whole(x) && (has3(L, [x, y]) || has3(L, [x, -y]))) return true; } return false; }))),
  'pid-then-prime': () => { const k = [0, 1], el = pts.filter((v) => norm(k, v) > 1), dv = (c, v) => { const w = mul(k, v, [c[0], -c[1]]), n = norm(k, c); return w.every((x) => x % n === 0); }, ir = el.filter((v) => !el.some((c) => norm(k, c) < norm(k, v) && dv(c, v))); return ir.every((c) => el.every((a) => el.every((b) => !dv(c, mul(k, a, b)) || dv(c, a) || dv(c, b)))); },
  'ideal-inverse-group': () => small.slice(0, 20).every((L) => { const A = ideal(K5, L), B = lat(K5, ...A.gens.map(([x, y]) => [x, -y])); return same(times(A, B), lat(K5, [A.n, 0])); }),
  'crt-ideals': () => pairs((A, B) => join(A, B).n > 1 || [[1, 0], [2, 1], [0, 3]].every((b) => [[0, 1], [3, 0]].every((c) => I(0, A.n * B.n - 1).some((x) => I(0, A.n * B.n - 1).some((y) => inn(A, sub([x, y], b)) && inn(B, sub([x, y], c))))) || A.n * B.n > 14)),
  'two-generators': () => small.slice(0, 16).every((L) => { const J = ideal(K5, L); return pts.filter((v) => v.some(Boolean) && inn(J, v)).slice(0, 6).every((a) => I(-12, 12).some((x) => I(-6, 6).some((y) => inn(J, [x, y]) && lat(K5, a, [x, y]).n === J.n))); }),
  'ideal-coprime-power': (s) => { const [k] = V(s, /= .*\^\{(\d+)\}\$/); return k > 1 && small.slice(0, 12).every((A) => small.slice(0, 12).every((B) => { const [a, b] = [ideal(K5, A), ideal(K5, B)], sqr = (J) => { const r = sqrt(J.n); return whole(r) && all(K5, r).some((H) => same(power(ideal(K5, H), 2), J)); }; return join(a, b).n > 1 || !sqr(times(a, b)) || sqr(a); })); },
  'avoid-primes': () => small.slice(0, 14).every((A) => small.slice(0, 14).every((B) => { const [a, b] = [ideal(K5, A), ideal(K5, B)]; return pts.concat(pts.map(([x, y]) => [x + 9, y])).some((v) => { if (!v.some(Boolean) || !inn(a, v)) return false; const J = lat(K5, v); return join(J, times(a, b)).n === a.n; }); })),
  'few-primes-principal':() => primesOf.every((P) => pts.some((v) => inn(P, v) && v.some(Boolean) && !inn(times(P, P), v))),
  'norm-coprime': (s) => { const [m, n, k] = V(s, /= (\d+)\$ and \$N.*? = (\d+)\$\. Then .* = (\d+)\$/); return m * n === k && hcf(m, n) === 1 && pairs((A, B) => times(A, B).n === A.n * B.n); },
  'norm-power': (s) => { const [q, k, a, b] = V(s, /= (\d+)\$\. Then \$N\(.*?\^\{?(\d+)\}?\) = (\d+)\^\{?(\d+)/); return q === a && k === b && primesOf.every((P) => power(P, 3).n === P.n ** 3); },
  'norm-principal': () => cubes.every((f) => [[1, 1, 0], [2, 0, 1], [3, -1, 1]].every((g) => norms3(mat(f, g)) === abs(det3(mat(f, g))))) && pts.every((v) => !v.some(Boolean) || lat(K5, v).n === norm(K5, v)),
  'prime-norm': (s) => prime(V(s, /= (\d+)\$, then/)[0]) && small.every((L) => !prime(L[0] * L[2]) || PR.includes(L)),
  'one-prime-below': () => PR.every((L) => primes(30).filter((p) => has3(L, [p, 0])).length === 1),
  'sum-ef': (s) => { const [n] = V(s, /degree \$(\d+)/); return n > 1 && cubes.slice(0, 4).every((f) => three.every((p) => sum(facs(f, p).map(([a, e]) => a * e)) === 3)); },
  'exponent-from-layers': (s) => { const [n] = V(s, /degree \$(\d+)/), [e] = V(s, /\^\{?(\d+)\}?\$\.$/); return n === e; },
  'dedekind-kummer': () => { const k = root(-5); return three.every((p) => { const l = R(p).filter((x) => (x * x + 5) % p === 0), J = l.length ? times(lat(k, [p, 0], [-l[0], 1]), lat(k, [p, 0], [-l.at(-1), 1])) : lat(k, [p, 0]); return same(J, lat(k, [p, 0])); }); },
  'two-inert': (s) => { const d = dOf(s); return sf(d) && kd(d, 2) === -1 && md(d, 2) === 1; },
  'eisenstein-ramifies': (s) => { const [n, b, c, p] = V(s, /x\^\{?(\d+)\}? \+ (\d+)x \+ (\d+)\$.*Then \$\((\d+)\)/); return prime(p) && b % p === 0 && c % p === 0 && c % (p * p) !== 0 && (n !== 3 || p > 11 || !bad([c, b, 0, 1], p)); },
  'ramified-divides': () => I(-40, 40).filter((d) => d && d !== 1 && sf(d)).every((d) => { const [t, n] = full(d); return three.every((p) => (kd(d, p) === 0) === ((t * t - 4 * n) % p === 0)); }),
  'unramified-not': () => cubes.slice(0, 4).every((f) => three.every((p) => facs(f, p).some((x) => x[1] > 1) === (disc3(f) % p === 0))),
  'ramified-square': (s) => { const d = dOf(s), [p] = V(s, /P = \((\d+)/), k = root(d); return same(power(lat(k, [p, 0], [0, 1]), 2), lat(k, [p, 0])); },
  'odd-prime-splits': (s) => { const d = dOf(s), k = root(d), [p, a] = V(s, /P = \((\d+), (\d+) \+/), A = lat(k, [p, 0], [a, 1]), B = lat(k, [p, 0], [a, -1]); return same(times(A, B), lat(k, [p, 0])) && !same(A, B); },
  'odd-prime-inert': (s) => kd(dOf(s), V(s, /^\$\((\d+)\)/)[0]) === -1,
  'two-splits': (s) => kd(dOf(s), 2) === 1 && sf(dOf(s)),
  'cyclotomic-degree': (s) => { const [n, p] = V(s, /i\/(\d+)\}\$ and let \$P\$ be a prime above \$(\d+)\$/), [q, f] = cap(s, /N\(P\) = (\d+)(?:\^\{?(\d+)\}?)?\$/).map((x) => Number(x ?? 1)); return p === q && ord(p, n) === f; },
  'cyclotomic-count': (s) => { const [n, g, p] = V(s, /i\/(\d+)\}\$.*exactly \$(\d+)\$ primes above \$(\d+)/); return g * ord(p, n) === tot(n); },
  'fermat-divisors': (s) => { const [m] = [Number(s.match(/divides \$\w+\^\{?(\d+)/)?.[1] ?? 1)], [k] = V(s, /pmod\{(\d+)\}/); return k === 2 * m && primes(150).filter((p) => p > 2).every((p) => p % k === 1 % k || !I(1, p - 1).some((a) => bpow(a, m, p) === p - 1)); },
  'third-reciprocity': (s) => { const [p, q] = V(s, /primes \$(\d+)\$ and \$(\d+)/), [t] = V(s, /with \$(-?\d+)/), sq = (a, m) => R(m).some((x) => (x * x - a) % m === 0); return abs(t) === q && md(t, 4) === 1 && sq(t, p) === sq(p, q); },
  'squares-fix-root': (s) => { const [q] = V(s, /i\/(\d+)/); if (q > 80) return prime(q); const sq = new Set(I(1, q - 1).map((x) => (x * x) % q)), g = (a) => [0, 1].map((j) => sum(R(q, (x) => [Math.cos, Math.sin][j]((2 * Math.PI * ((a * x * x) % q)) / q)))); const [x, y] = g(1); return I(1, q - 1).every((a) => { const [u, v] = g(a), e = sq.has(a) ? 1 : -1; return abs(u - e * x) < 1e-6 && abs(v - e * y) < 1e-6; }); },
  'even-number-of-primes': (s) => { const [p, d, q] = V(s, /^\$(\d+)\$ splits in .*?sqrt\{(-?\d+)\}.*i\/(\d+)/); return (kd(d, p) === 1) === (((q - 1) / ord(p, q)) % 2 === 0); },
  'norm-iff-principal': () => primes(120).filter((p) => kd(-5, p) >= 0).every((p) => all(K5, p).every((L) => { const v = rep(-5, p); return !v || has3(L, v) || has3(L, [v[0], -v[1]]); })),
  'form-mod-twenty': (s) => rep(-5, V(s, /as \$(\d+)\$ is/)[0]) !== null && primes(2000).filter((p) => p > 5 && rep(-5, p)).every((p) => [1, 9].includes(p % 20)),
  'ideals-of-prime-power': (s) => { const [k, p, m] = V(s, /exactly \$(\d+)\$ ideals have the norm \$(\d+)\^\{?(\d+)/); return prime(p) && k === m + 1 && I(1, 4).every((j) => all(K5, 3 ** j).length === j + 1); },
  transitive: () => primes(60).every((p) => { const l = all(K5, p); return l.length < 2 || same(ideal(K5, l[0]), lat(K5, ...ideal(K5, l[1]).gens.map(([x, y]) => [x, -y]))); }),
  'same-e-f': () => three.every((p) => { const l = facs([1, -3, 0, 1], p); return p === 3 ? l.length === 1 : l.every(([f, e]) => f === l[0][0] && e === 1); }),
  'prime-degree': (s) => { const [l] = V(s, /degree \$(\d+)/); return prime(l) && divs(l).length === 2; },
  'decomposition-order': (s) => { const [n] = V(s, /degree \$(\d+)/); return n > 1 && [[-1, 5], [2, 3], [-3, 7]].every((L) => three.every((p) => { const [e, f, g] = efg(L, p); return e * f * g === 4 && [[1, 1], [1, -1], [-1, 1], [-1, -1]].filter(([x, y]) => [[L[0], x], [L[1], y], [core(L[0] * L[1]), x * y]].every(([d, t]) => t === 1 || !locSq(d, p))).length === e * f; })); },
  'frobenius-unique': (s) => { const [q, p, f] = V(s, /unramified \$(\d+)\$ in.*?\$N\(.*?\) = (\d+)\^\{?(\d+)/); return q === p && prime(p) && new Set(I(1, f).map((i) => i % f)).size === f && I(1, f - 1).every((i) => p ** i !== p ** f); },
  'frobenius-conjugate': (s) => { const [p] = V(s, /\^\{?(\d+)\}? \\pmod/), [q] = V(s, /above \$(\d+)/); return p === q; },
  'cycles-are-factors': (s) => { const [n] = V(s, /degree \$(\d+)/); return n > 2 && [5, 7, 11, 13, 31].every((p) => { const L = facs([-2, 0, 0, 1], p).map((x) => x[0]).sort().join(); return L === (p % 3 === 2 ? '1,2' : bpow(2, (p - 1) / 3, p) === 1 ? '1,1,1' : '3'); }); },
  'no-power-basis-split': (s) => { const [n, p] = V(s, /degree \$(\d+)\$, and let \$(\d+)\$/); return prime(p) && n > p; },
  'drawn-ramification': (s) => { const S = cap(s, /primes \$(.*?)\$/)[0].split(', ').map(Number), m = prod(S), d = [m, -m].find((x) => md(x, 4) === 1); return S.every(prime) && primes(60).every((p) => (kd(d, p) === 0) === S.includes(p)); },
};
