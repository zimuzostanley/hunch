// Chapter 19, worked out again: maximal functions and shadow sets by scanning, densities by counting points, masses by adding up.
import { PROOF, area, assert, best, ev, grab, range } from './kit.js';
import { agrees, close, lettersOf, mid, points, valueOf } from './kitb.js';
import { judge } from './t17.js';
const near = (q, v, e = 1e-3) => { assert.equal(q.fields.length, v.length); q.fields.forEach((f, i) => close(f.answer, v[i], e, f.label)); return true; };
const line = (V) => (x) => { const i = Math.max(0, V.findIndex(([a], j) => j && x <= a) - 1), [a, y] = V[i], [b, z] = V[i + 1]; return y + ((z - y) * (x - a)) / (b - a); };
/** Length of the shadow set, by walking from right to left on a fine grid. */
const shade = (f, a, b, n = 60000) => { const h = (b - a) / n; let top = -Infinity, s = 0; for (let i = n; i >= 0; i--) { const y = f(a + i * h); if (y < top - 1e-9) s += h; else top = Math.max(top, y); } return s; };
const sine = (F) => { const m = F.match(/x(?:\^\{?(\d+)\}?)?\\sin\(x\^\{?-(\d+)\}?\)/); return [+(m[1] ?? 1), +m[2]]; };
/** Points spread evenly over the ball |x| < r in n dimensions, from a fixed quasi-random walk. */
const share = (n, ok, r, N = 20000) => { let hit = 0, all = 0; const g = [Math.SQRT2, Math.sqrt(3), Math.sqrt(5), Math.sqrt(7), Math.sqrt(11), Math.sqrt(13)]; for (let k = 1; k <= N; k++) { const x = range(n, (i) => 2 * ((k * g[i]) % 1) - 1); if (x.reduce((s, y) => s + y * y, 0) > 1) continue; all++; if (ok(x.map((y) => y * r))) hit++; } return hit / all; };
import { more19 } from './thardb.js';

export default {
  ...more19,
  'choose-disjoint-balls': [
    (q) => { let S = points(q.ask); const all = S; let tot = 0; while (S.length) { const [a, b] = S.reduce((m, x) => (x[1] - x[0] > m[1] - m[0] ? x : m)); tot += b - a; S = S.filter(([c, d]) => Math.min(b, d) <= Math.max(a, c)); } return [tot, range(400).filter((i) => all.some(([a, b]) => i / 10 + 0.05 > a && i / 10 + 0.05 < b)).length / 10]; },
    (q, a) => { const D = q.show.table.rows.map((r) => [...grab(r[1], /\((-?\d+), (-?\d+)\)\$, radius \$(\d+)/).map(Number), r[0]]); let S = D; const out = []; while (S.length) { const m = S.reduce((p, d) => (d[2] > p[2] ? d : p)); out.push(m[3]); S = S.filter((d) => d !== m && Math.hypot(d[0] - m[0], d[1] - m[1]) >= d[2] + m[2]); } return a === out.sort().join(''); },
  ],
  'covering-lemma-proof': [PROOF, PROOF],
  'maximal-function': [
    (q) => { const S = [...q.ask.matchAll(/(\d*)(?: \\cdot )?1_\{\[(\d+), (\d+)\]\}/g)].map((m) => [+(m[1] || 1), +m[2], +m[3]]), x = +grab(q.ask, /Mf\((-?\d+)\)/)[0], avg = (r) => S.reduce((s, [h, a, b]) => s + h * Math.max(0, Math.min(b, x + r) - Math.max(a, x - r)), 0) / (2 * r); return agrees(q, best(avg, 1e-6, 40, 8000).value, 1e-6); },
    (q) => { const [h, a, b] = grab(q.ask, /f = (\d*)(?: \\cdot )?1_\{\[(-?\d+), (-?\d+)\]\}/).map((s) => +(s || 1)), T = ev(grab(q.ask, /\\\{Mf > (.*?)\\\}/)[0]), avg = (x, r) => (h * Math.max(0, Math.min(b, x + r) - Math.max(a, x - r))) / (2 * r), M = (x) => Math.max(...[1e-7, Math.abs(x - a), Math.abs(x - b)].filter((r) => r > 0).map((r) => avg(x, r))), far = (h * (b - a)) / T + 5; let s = 0; const N = 40000, w = (b - a + 2 * far) / N; for (let i = 0; i < N; i++) if (M(a - far + (i + 0.5) * w) > T) s += w; return near(q, [s, (3 * h * (b - a)) / T], 5e-3); },
  ],
  'maximal-function-proofs': [PROOF, PROOF],
  'averages-and-density': [
    (q) => { const [l, x0, r] = grab(q.ask, /f\(x\) = (.*?)\$ for \$x < (-?\d+)\$, .*? and \$f\(x\) = (.*?)\$ for/), [p, z] = grab(q.ask, /- (\d*)r, -?\d+ \+ (\d*)r\)\$\.$/).map((s) => +(s || 1)), c = +x0, h = 1e-5, avg = (u, v) => (area((x) => ev(l, { x }), c - u * h, c, 10) + area((x) => ev(r, { x }), c, c + v * h, 10)) / ((u + v) * h); const [s, n, d] = q.fields.map((f) => f.answer); close(s, avg(1, 1), 1e-3); close(n / d, avg(p, z), 1e-3); return true; },
    (q) => { const s = q.ask, v = valueOf(q); let m; if ((m = s.match(/consists of \$(\d)\$ .*?angle \$(\d+)\^/))) return agrees(q, (m[1] * m[2]) / 360); if (/cos/.test(s)) { const c = ev(grab(s, /\\cos\\alpha > (.*?)\$/)[0]), k = +(grab(s, /\|x\| < (\d*)x_2/)[0] || 1), w = share(3, (x) => { const R = Math.hypot(...x); return x[0] / R > c && R >= k * x[1] ** 2; }, 1e-3); return Math.abs(w - v) < 0.01; } if ((m = s.match(/mathbb R\^(\d)/))) { const C = [...s.matchAll(/x_(\d) > (\d*)\|x\|\^2/g)].map((c) => [c[1] - 1, +(c[2] || 1)]); return Math.abs(share(+m[1], (x) => { const R = x.reduce((a, y) => a + y * y, 0); return C.every(([i, k]) => x[i] > k * R); }, 1e-5) - v) < 0.02; } const [low, high] = grab(s, /and \$(.*?) < y < (.*?)\$/); return Math.abs(share(2, ([x, y]) => x > 0 && y > ev(low, { x }) && y < ev(high, { x }), 1e-5) - v) < 0.01; },
    (q) => { const [c0, z] = grab(q.ask, /\\left\((.*?) \\cdot (\d+)\^\{-k\}/), c = ev(c0), Q = +z, m = (r) => range(40).reduce((s, k) => { const b = Q ** -k; return s + Math.max(0, Math.min(r, b) - c * b); }, 0) / r, V = range(4001, (i) => m(Q ** -(3 + i / 4000))); V.push(m(c * Q ** -3)); return near(q, [Math.max(...V), Math.min(...V)], 1e-3); },
  ],
  'lebesgue-density-proofs': [PROOF, PROOF],
  'shadow-sets': [
    (q) => { const V = points(q.ask.split(' by ')[0]); return Math.abs(valueOf(q) - shade(line(V), 0, V.at(-1)[0])) < 2e-3; },
    (q) => { const V = points(q.ask.split(' by ')[0]), c = +(grab(q.ask, /F\(x\) - (\d*)x/)[0] || 1), f = line(V); return near(q, [shade((x) => f(x) - c * x, 0, V.at(-1)[0]), (V.at(-1)[1] - V[0][1]) / c], 2e-3); },
  ],
  'rising-sun-proofs': [PROOF, PROOF],
  'monotone-differentiable-proofs': [PROOF, PROOF],
  'missing-climb': [
    (q) => { const L = +grab(q.ask, /On \$\[0, (\d+)\]/)[0], g = grab(q.ask, /sum of \$(.*?)\$/)[0], c = q.ask.match(/of \$(\d*)C/), J = [...grab(q.ask, /jumps up by (.*?) at/)[0].matchAll(/\d+/g)].map(Number), s = mid((x) => (ev(g, { x: x + 1e-5 }) - ev(g, { x: x - 1e-5 })) / 2e-5, 0, L, 2000); return near(q, [s, ev(g, { x: L }) + J.reduce((a, b) => a + b, 0) + (c ? +(c[1] || 1) : 0)], 1e-4); },
    (q) => { const L = +grab(q.ask, /On \$\[0, (\d+)\]/)[0], [g, sg, c] = grab(q.ask, /F\(x\) = (.*?\^2) ([+-]) (\d*)(?: \\cdot )?C/), [a, b] = grab(q.ask, /by \$(-?\d+)\$ and by \$(-?\d+)\$/).map(Number), C = (sg === '-' ? -1 : 1) * +(c || 1), f = (x) => ev(g, { x }), v = range(6000).reduce((s, i) => s + Math.abs(f((L * (i + 1)) / 6000) - f((L * i) / 6000)), 0); return near(q, [v, v + Math.abs(a) + Math.abs(b) + Math.abs(C), f(L) - f(0) + a + b + C], 1e-4); },
  ],
  'derivative-integral-proofs': [PROOF, PROOF],
  'absolute-continuity': [
    (q, a) => { const [p, b] = sine(q.ask), F = (x) => x ** p * Math.sin(x ** -b), at = (n) => ((n + 0.5) * Math.PI) ** (-1 / b), V = (N) => range(N).reduce((s, n) => s + Math.abs(F(at(n + 1)) - F(at(n + 2))), 0), v1 = V(1000), v2 = V(8000), v3 = V(64000), bv = v3 - v2 < 0.97 * (v2 - v1) + 1e-12, lip = (n) => { const x = (n * Math.PI) ** (-1 / b); return Math.abs(p * x ** (p - 1) * Math.sin(x ** -b) - b * x ** (p - b - 1) * Math.cos(x ** -b)); }, L = lip(1e8) < 2 * lip(1e4) + 1, D = Math.abs(F(at(1e12)) / at(1e12)) < 0.05; return a === lettersOf(q, (s) => ({ continuous: true, 'of bounded variation': bv, 'absolutely continuous': bv, Lipschitz: L, 'differentiable at 0': D, 'continuously differentiable on $[0, 1]$': D && lip(1e13) < 0.5 * lip(1e4) })[s]); },
    (q, a) => a === lettersOf(q, judge([/^\$\d*(?: \\cdot )?\\sqrt/, /^\$\|\\sin/, /^\$x\^2\\sin\\frac\{\d+\}\{x\}\$/, /int_0/, /distance/, /ln x/], [/^\$\d*(?: \\cdot )?C\(x\)\$/, /for \$x </, /^\$x \+ /, /^\$x\\sin/, /\{x\^2\}\$/, /C\(x\)\^2/])),
    (q) => { const m = q.ask.match(/F\(x\) = (.*?)\$ on/); if (m) { const e = ev(grab(q.ask, /varepsilon = (.*?)\$/)[0]); return agrees({ ...q }, (() => { let lo = 0, hi = 1; for (let i = 0; i < 60; i++) { const z = (lo + hi) / 2; if (ev(m[1], { x: z }) <= e) lo = z; else hi = z; } return lo; })(), 1e-6); } const P = [...q.ask.matchAll(/\$(-?\d+)\$ on \$\[(\d+), (\d+)\]/g)].map((x) => [Math.abs(x[1]), x[3] - x[2]]), E = +grab(q.ask, /\\le (\d+)\$ for/)[0], most = (d) => { let s = 0; for (const [k, w] of [...P].sort((x, y) => y[0] - x[0])) { const u = Math.min(d, w); s += k * u; d -= u; } return s; }; const v = valueOf(q); close(most(v), E, 1e-9); return most(v * 1.0001) > E; },
  ],
  'absolute-continuity-proofs': [PROOF, PROOF],
  'variation-as-integral': [
    (q) => { const [a, lo, g, hi] = grab(q.ask, /F\(x\) = (\d+) \+ \\int_\{(-?\d+)\}\^x (.*?)\\,ds\$ on \$\[-?\d+, (-?\d+)\]/), f = (s) => ev(g, { s }), N = (hi - lo) * 400; return near(q, [+a + area(f, +lo, +hi), area((s) => Math.abs(f(s)), +lo, +hi, N)], 1e-5); },
    (q) => { const s = q.ask; if (/irrational/.test(s)) { const [u, g] = [grab(s, /int_0\^\{(.*?)\}f/)[0], grab(s, /f\(s\) = (\\frac\{\d+\}\{s\})/)[0]], x = +grab(s, /H'\((\d)\)/)[0], h = 1e-4; return agrees(q, area((z) => ev(g, { s: z }), ev(u, { x: x - h }), ev(u, { x: x + h }), 20) / (2 * h), 1e-5); } const [c, d, n, m] = grab(s, /f = (\d+)\$ on.*?f = (\d+)\$ out.*?\\frac\{(\d+)\}\{(\d+)\}/).map(Number); return agrees(q, range(m).reduce((t, i) => t + (i < n ? c : d), 0) / m); },
  ],
  'fundamental-theorem-proofs': [PROOF, PROOF],
  'signed-measures': [
    (q) => { const L = +grab(q.ask, /On \$\[0, (\d+)\]/)[0], g = grab(q.ask, /the density \$(.*?)\$/)[0], A = grab(q.ask, /masses \$(-?\d+)\$ at \$0\$ and \$(-?\d+)\$/).map(Number), f = (x) => ev(g, { x }), part = (s) => area((x) => Math.max(0, s * f(x)), 0, L, L * 200) + A.reduce((t, a) => t + Math.max(0, s * a), 0); return near(q, [part(1), part(-1), part(1) + part(-1)], 1e-4); },
    (q) => { const P = [...q.ask.matchAll(/\$(-?\d+)\$ up to \$(\d+)\$/g)].map((m) => [+m[1], +m[2]]), M = P.map(([d, x], i) => d * (x - (i ? P[i - 1][1] : 0))), [lo, hi] = grab(q.ask, /-(\d+) \\le f \\le (\d+)/).map(Number); let up = -Infinity, dn = Infinity, w = -Infinity; for (let k = 0; k < 2 ** M.length; k++) { const s = M.reduce((t, m, i) => t + ((k >> i) & 1 ? m : 0), 0), z = M.reduce((t, m, i) => t + ((k >> i) & 1 ? hi : -lo) * m, 0); up = Math.max(up, s); dn = Math.min(dn, s); w = Math.max(w, z); } return [up, dn, w]; },
  ],
  'signed-measure-proofs': [PROOF, PROOF],
  'densities-of-measures': [
    (q) => { const L = +grab(q.ask, /on \$\[0, (\d+)\]\$ has/)[0], [g] = grab(q.ask, /\[0, x\]\) = (.*?) \+ (?:\d+(?: \\cdot )?)?C\(/), c = grab(q.ask, /\+ (\d*)(?: \\cdot )?C\(/)[0], J = grab(q.ask, /jumps by \$(\d+)\$ at \$0\$ and by \$(\d+)\$/).map(Number); return [ev(g, { x: L }), J[0] + J[1], +(c || 1)]; },
    (q) => { const [m, a, n, b] = grab(q.ask, /\\mu\$ have density \$(.*?)\$ and a point mass \$(\d+)\$.*?\\nu\$ have density \$(.*?)\$ and a point mass \$(\d+)\$/), x = +grab(q.ask, /at \$x = (\d+)\$, where/)[0]; const h = 1e-6, mass = (g) => area((z) => ev(g, { x: z }), x - h, x + h, 4); return near(q, [mass(n) / mass(m), b / a], 1e-5); },
    (q, a) => a === lettersOf(q, judge([/\\mu\$ with density/, /sqrt x/, /length on \$\[0, \\frac.*?\\mu\$ length$/, /plus the same/, /plus \$\d+\$ times/, /image of length under \$x/], [/number of points/, /Cantor measure, \$\\mu\$ length$/, /\\mu\$ length on/, /point mass.*?\\mu\$ length$/, /under the Cantor/])),
  ],
  'radon-nikodym-proofs': [PROOF, PROOF],
  'differentiation-hard': [
    (q) => { const m = +(grab(q.ask, /x\^\{(\d*)a\}/)[0] || 1), b = ev(grab(q.ask, /with \$b = (.*?)\$/)[0]), root = (ok) => { let lo = 0, hi = 60; for (let i = 0; i < 60; i++) { const a = (lo + hi) / 2; if (ok(a)) hi = a; else lo = a; } return hi; }, X = (n) => -Math.log(n * Math.PI) / b, grow = (f) => (f(1e12) - f(1e8)) / Math.log(1e4); return near(q, [root((a) => grow((n) => m * a * X(n) - X(n)) < 0), root((a) => grow((n) => m * a * X(n)) < -1), root((a) => grow((n) => m * a * X(n) - X(n) + Math.log(n)) <= 0)], 1e-4); },
    (q) => { const [p, H, z] = grab(q.ask, /slope \$(\d+)\$ from 0 to \$(\d+)\$, and then falls with slope \$-(\d+)\$/).map(Number), g = grab(q.ask, /with density \$(.*?)\$/)[0], y = +grab(q.ask, /y = (\d+)/)[0], phi = (x) => (x < H / p ? p * x : H - z * (x - H / p)), h = 0.01, end = H / p + H / z, inv = (v) => [v / p, end - v / z], mass = (f) => { const [a, b] = [inv(y - h), inv(y + h)]; return area(f, a[0], b[0], 4) + area(f, b[1], a[1], 4); }; close(phi(inv(y)[1]), y, 1e-9); return agrees(q, mass((x) => ev(g, { x })) / mass(() => 1), 1e-7); },
    (q) => { const [L, M, a, b] = grab(q.ask, /A \\subset \[0, (\d+)\]\$ and \$B \\subset \[0, (\d+)\]\$.*?m\(A\) = (\d+)\$ and \$m\(B\) = (\d+)/).map(Number), sure = (s) => Math.min(L, s) - Math.max(0, s - M) > L - a + M - b, S = range((L + M) * 10 + 1, (i) => i / 10).filter((s) => sure(s)); return near(q, [S[0] - 0.1, S.at(-1) + 0.1], 1e-6); },
  ],
  'differentiation-hard-proofs': [PROOF, PROOF],
};
