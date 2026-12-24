// Chapter 1 again: speeds, lengths and curvatures by small steps, curves rebuilt by adding up their turning.
import { PROOF, area, assert, best, ev, grab, nums, range } from './kit.js';
import { agrees, close, points, rowsOf, solveAll } from './kitb.js';
import { add, cross, curveLength, curveOf, der, dot, fn1, inside, len, parts, turns, which } from './geo.js';
const speed = (f) => (x) => len(der(f, x)), kap2 = (f, x) => { const [a, b] = [der(f, x), der(f, x, 2)]; return (a[0] * b[1] - a[1] * b[0]) / len(a) ** 3; };
/** Smallest speed: a scan, then a finer look round the best place. */
const slowest = (f, lo = -7, hi = 7, n = 700) => { let m = [Infinity, 0]; for (let i = 0; i <= n; i++) { const x = lo + ((hi - lo) * i) / n, v = speed(f)(x); if (v < m[0]) m = [v, x]; } for (let h = (hi - lo) / n; h > 1e-9; h /= 2) for (const x of [m[1] - h, m[1] + h]) { const v = speed(f)(x); if (v < m[0]) m = [v, x]; } return m; };
const vecs = (s) => [...s.matchAll(/\((-?\d+(?:, ?-?\d+)+)\)/g)].map((m) => m[1].split(',').map(Number));
/** Walk a plane curve from its curvature. */
const walk = (k, L, n = 2000) => solveAll((s, [x, y, a]) => [Math.cos(a), Math.sin(a), k(s)], [0, 0, 0], 0, L, n);
const frac = (s) => ev(s), expo = (s) => { const F = [...s.matchAll(/(-|\+)? ?(\d*)e\^\{(-?\d*)it\}/g)].map((m) => [(m[1] === '-' ? -1 : 1) * Number(m[2] || 1), m[3] === '' ? 1 : m[3] === '-' ? -1 : Number(m[3])]); return (x) => [0, 1].map((j) => F.reduce((a, [c, n]) => a + c * (j ? Math.sin(n * x) : Math.cos(n * x)), 0)); };
const lap = (f, n = 1000) => turns(range(n + 1, (i) => f((2 * Math.PI * i) / n)));

export default {
  'regular-or-cusp': [
    (q) => { const f = curveOf(q.ask), m = slowest(f, -16, 16, 900); assert.ok(m[0] < 1e-6); return Math.round(m[1] * 1e4) / 1e4; },
    (q, a) => a === which(q, (s, d) => slowest((x) => [fn1(d.x)(x), fn1(d.y)(x)], -3.3, 3.2, 400)[0] > 1e-3),
    (q) => { const [a, R] = nums(q.ask), out = q.ask.includes('outside'), c = out ? R + a : R - a, k = c / a, f = (x) => [c * Math.cos(x) - (out ? 1 : -1) * a * Math.cos(k * x), c * Math.sin(x) - a * Math.sin(k * x)]; let laps = 1; while (len(add(f(0), f(2 * Math.PI * laps), -1)) > 1e-6) laps++; let n = 0, was = Infinity, prev = Infinity; const N = 400 * laps * Math.max(1, Math.ceil(k)); for (let i = 0; i <= N + 1; i++) { const x = (2 * Math.PI * laps * i) / N, v = Math.hypot(-c * Math.sin(x) + (out ? 1 : -1) * c * Math.sin(k * x), c * Math.cos(x) - c * Math.cos(k * x)); if (prev < was && prev <= v && prev < 0.05 * c) n++; was = prev; prev = v; } return n - 1; },
    (q) => { const b = q.fields[0].answer, src = q.ask.replace(/([^\\a-z])b\\/g, `$1${b}\\`), f = curveOf(src); let n = 0; const N = 2520, v = range(N, (i) => speed(f)((2 * Math.PI * i) / N)), top = Math.max(...v); for (let i = 0; i < N; i++) if (v[i] < 0.02 * top && v[i] <= v[(i + 1) % N] && v[i] < v[(i + N - 1) % N]) n++; return [b, n]; },
  ],
  'arc-lengths': [
    (q) => { const [, b] = [...q.ask.matchAll(/= (\d+)\$/g)].map((m) => +m[1]); return Math.round(1e4 * area(speed(curveOf(q.ask)), 0, b, 200)) / 1e4; },
    (q) => { if (q.ask.includes('wheel')) { const [a] = nums(q.ask); return Math.round(area(speed((x) => [a * x - a * Math.sin(x), a - a * Math.cos(x)]), 0, 2 * Math.PI, 2000) * 1e3) / 1e3; } if (q.ask.includes('closed curve')) { const f = parts(inside(q.ask, 'curve')).map(fn1); return Math.round(4 * area(speed((x) => f.map((g) => g(x))), 0, Math.PI / 2, 400) * 1e3) / 1e3; } const b = +grab(q.ask, /= (\d+)\$\.$/)[0]; return Math.round(area(speed(curveOf(q.ask)), 1e-9, b, 800) * 1e3) / 1e3; },
    (q) => { if (q.ask.includes('infinity')) { const D = +grab(q.ask, /factor (\d+)/)[0], a = +grab(q.ask, /e\^\{-(\d+)/)[0], b = +grab(q.ask, /cos (\d+)/)[0]; return Math.round(1e4 * D * area(speed((x) => [Math.exp(-a * x) * Math.cos(b * x), Math.exp(-a * x) * Math.sin(b * x)].map((y) => y)), 0, 30 / a, 6000)) / 1e4; } const f = curveOf(q.ask); if (q.fields) { const L = +grab(q.ask, /length (\d+)/)[0], [h, k] = q.fields.map((x) => x.answer); close(area(speed(f), 0, k, 100), L, 1e-6); return [f(k)[2], k]; } const s = +grab(q.ask, /= (\d+)\$\?/)[0]; close(area(speed(f), 0, q.answer, 200), s, 1e-6); return q.answer; },
    (q) => { if (q.ask.includes('graph')) { const [, N, , H] = nums(q.ask), f = (x) => { const n = 400, y = (x / N) * n, i = Math.floor(y), z = y - i; return [x, (H / n) * (i + Math.max(0, (z - 0.99) * 100))]; }; const L = curveLength(f, 0, N, 40000); assert.ok(L > 0.98 * (N + H) && L <= N + H + 1e-6); return N + H; } const [n, R] = nums(q.ask); return curveLength((x) => [R * Math.cos(x), R * Math.sin(x)], 0, 2 * Math.PI, 20000) - curveLength((x) => [R * Math.cos(x), R * Math.sin(x)], 0, 2 * Math.PI, n); },
  ],
  'length-proofs': [PROOF, PROOF],
  'plane-curvature': [
    (q) => { const [v, w] = vecs(q.ask); return kap2((x) => [v[0] * x + (w[0] * x * x) / 2, v[1] * x + (w[1] * x * x) / 2], 0); },
    (q) => { if (q.ask.includes('ellipse')) { const [A, B] = [...q.ask.matchAll(/\}\{(\d+)\}/g)].map((m) => Math.sqrt(+m[1])), p = points(q.ask).at(-1), x = p[0] ? 0 : Math.PI / 2; return agrees(q, kap2((s) => [A * Math.cos(s), B * Math.sin(s)], x), 1e-5); } const m = ev(grab(q.ask, /slope \$(.*?)\$/)[0]), [f2] = grab(q.ask, /derivative ([−\d]+)/).map((x) => +x.replace('−', '-')); return kap2((x) => [x, m * x + (f2 * x * x) / 2], 0); },
    (q) => { if (q.ask.includes('car')) { const [v, a] = [grab(q.ask, /speed is (\d+)/), grab(q.ask, /rate ([−\d]+)/)].map((x) => +x[0].replace('−', '-')), [m, R] = grab(q.ask, /sqrt\{(\d+)\} \/ (\d+)/).map(Number); return v * v / Math.sqrt(m / R / R - a * a); } const k = ev(grab(q.ask, /curvature \$(.*?)\$/)[0]), [c, sg, m] = grab(q.ask, /= (\d+)\\,.*?\((-?)(\d+)/), g = (x) => [Math.sin(k * x) / k, (1 - Math.cos(k * x)) / k], s = +(sg + m); return agrees(q, kap2((x) => g(s * x * 0.05).map((y) => +c * y), 0), 1e-5); },
    (q) => { if (q.ask.includes('parabola')) { const a = +(grab(q.ask, /y = (\d*)x/)[0] || 1), M = +grab(q.ask, /\{(\d+)\}\$ of/)[0], k = (x) => (2 * a) / (1 + (2 * a * x) ** 2) ** 1.5; let lo = 0, hi = 100; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (k(m) > (2 * a) / M) lo = m; else hi = m; } return agrees(q, a * lo * lo, 1e-6); } const [c, k] = grab(q.ask, /y = (\d*)e\^\{(\d*)x\}/).map((x) => +(x || 1)); return best((x) => { const w = c * k * Math.exp(k * x); return (k * w) / (1 + w * w) ** 1.5; }, -Math.log(c * k) / k - 3 / k, -Math.log(c * k) / k + 3 / k).value; },
  ],
  'circle-of-curvature': [
    (q) => { const [p, v, w] = vecs(q.ask), f = (x) => p.map((y, i) => y + v[i] * x + (w[i] * x * x) / 2), k = kap2(f, 0), d = der(f, 0), l = len(d); return [p[0] - d[1] / l / k, p[1] + d[0] / l / k].map((x) => Math.round(x * 1e3) / 1e3); },
    (q) => { const [e, x0] = [grab(q.ask, /y = (.*?)\$/)[0], +grab(q.ask, /x = (-?\d+)\$\.$/)[0]], y = (x) => ev(e, { x }), h = 1e-4, line = (x) => { const m = (y(x + 1e-3) - y(x - 1e-3)) / 2e-3; return [-1 / m, y(x) + x / m]; }, [m1, c1] = line(x0 - h), [m2, c2] = line(x0 + h), X = (c2 - c1) / (m1 - m2); const c = [X, m1 * X + c1]; c.forEach((z, i) => close(z, q.fields[i].answer, 1e-3)); return q.fields.map((f) => f.answer); },
    (q) => { if (q.ask.includes('ellipse')) { const [a, b] = [...q.ask.matchAll(/\}\{(\d+)\}/g)].map((m) => Math.sqrt(+m[1])), B = b || 1, f = (x) => [a * Math.cos(x), B * Math.sin(x)], c = (x) => { const v = [-a * Math.sin(x), B * Math.cos(x)], k = (a * B) / len(v) ** 3, l = len(v); return [f(x)[0] - v[1] / l / k, f(x)[1] + v[0] / l / k]; }; return agrees(q, curveLength(c, 0, Math.PI / 2, 40000), 1e-5); } const [k1, k2] = [...q.ask.matchAll(/\$(\\frac\{\d+\}\{\d+\}|\d+)\$/g)].map((m) => frac(m[1])), k = (s) => k1 + (k2 - k1) * s, pos = [[0, 0, 0]], n = 4000, ends = []; let p = [0, 0, 0]; for (let i = 0; i <= n; i++) { const s = i / n; ends.push([p[0] - Math.sin(p[2]) / k(s), p[1] + Math.cos(p[2]) / k(s)]); const m = p[2] + k(s + 0.5 / n) / 2 / n; p = [p[0] + Math.cos(m) / n, p[1] + Math.sin(m) / n, p[2] + k(s + 0.5 / n) / n]; } return agrees(q, ends.slice(1).reduce((s, e, i) => s + len(add(e, ends[i], -1)), 0), 1e-4); },
    (q, a) => a === which(q, (s) => { const [p, c] = vecs(s), [R, e] = [...s.matchAll(/radius (\d+)/g)].map((m) => +m[1]); return !range(360, (i) => len([c[0] + e * Math.cos(i * Math.PI / 180) - p[0], c[1] + e * Math.sin(i * Math.PI / 180) - p[1]])).every((d) => d < R) || len(add(p, c, -1)) + e >= R; }),
  ],
  'curve-from-curvature': [
    (q) => { const k = fn1(grab(q.ask, /= (.*?)\$ for/)[0]), L = +grab(q.ask, /le (\d+)\$/)[0]; return walk(k, L, 400)[2]; },
    (q) => { let p = [0, 0, 0]; for (const [, k, L] of q.ask.matchAll(/\$([^$]*)\$ for a length \$([^$]*)\$/g)) { const K = ev(k); p = solveAll((s, [x, y, a]) => [Math.cos(a), Math.sin(a), K], p, 0, ev(L), 400); } return p.slice(0, 2).map((x) => Math.round(x * 1e5) / 1e5); },
    (q) => { const k = fn1(grab(q.ask, /kappa\(\w\) = (.*?)\$/)[0]); if (q.fields) { const L = +grab(q.ask, /At \$\w = (\d+)\$/)[0], [, y, a] = walk(k, L, 6000); return [Math.round(y * 1e5) / 1e5, Math.tan(a)]; } const s0 = 1, p = solveAll((s, [x, y, a]) => [Math.cos(a), Math.sin(a), k(s)], [0, 0, 0], s0, 3 * s0, 4000), e = (z, s) => [z[0] - Math.sin(z[2]) / k(s), z[1] + Math.cos(z[2]) / k(s)], mid = solveAll((s, [x, y, a]) => [Math.cos(a), Math.sin(a), k(s)], [0, 0, 0], s0, 2 * s0, 4000), [A, B, C] = [e([0, 0, 0], s0), e(mid, 2 * s0), e(p, 3 * s0)], ab = len(add(B, A, -1)), bc = len(add(C, B, -1)), ca = len(add(A, C, -1)), S = Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])) / 2, R = (ab * bc * ca) / 4 / S; close(R, q.answer, 2e-3); return q.answer; },
    (q) => { const k = fn1(grab(q.ask, /= (.*?)\$, which/)[0]), T = ev(grab(q.ask, /period \$(.*?)\$/)[0]); let p = [0, 0, 0]; for (let i = 1; i < 40; i++) { p = solveAll((s, [x, y, a]) => [Math.cos(a), Math.sin(a), k(s)], p, 0, T, 300); const w = p[2] / 2 / Math.PI; if (Math.hypot(p[0], p[1]) < 1e-3 && Math.abs(w - Math.round(w)) < 1e-4) return [i, Math.round(w)]; } return [NaN, NaN]; },
  ],
  'plane-curve-proofs': [PROOF, PROOF],
  'curvature-and-torsion': [
    (q) => { const [v, w, u] = vecs(q.ask), c = cross(v, w); return agrees(q, dot(c, u) / dot(c, c)); },
    (q) => { const f = curveOf(q.ask), [a, b, c] = [der(f, 0), der(f, 0, 2), der(f, 0, 3)], x = cross(a, b), K = len(x) / len(a) ** 3, T = dot(x, c) / dot(x, x); if (q.ask.includes('torsion of $')) return [K, T].map((y) => Math.round(y * 1e5) / 1e5); return agrees(q, q.ask.includes('curvature of the helix') ? K : T, 1e-4); },
    (q) => { const [k, T] = [...q.ask.matchAll(/constant \w+ \$(.*?)\$/g)].map((m) => ev(m[1])), [a, b] = q.fields.map((f) => f.answer), f = (x) => [a * Math.cos(x), a * Math.sin(x), b * x], [p, r, s] = [der(f, 0, 1, 1e-2), der(f, 0, 2, 1e-2), der(f, 0, 3, 2e-2)], x = cross(p, r); close(len(x) / len(p) ** 3, k, 1e-4); close(dot(x, s) / dot(x, x), T, 1e-3); return [a, b]; },
    (q) => { const [a, b] = [...q.ask.matchAll(/times (\d+)/g)].map((m) => +m[1]), k = () => 1, y = solveAll((s, v) => { const [T, N, B] = [v.slice(0, 3), v.slice(3, 6), v.slice(6)]; return [...N.map((x) => (a / b) * x), ...T.map((x, i) => (-a / b) * x + B[i]), ...N.map((x) => -x)]; }, [1, 0, 0, 0, 1, 0, 0, 0, 1], 0, 2, 400), h = Math.hypot(a, b), A0 = [b / h, 0, a / h]; close(dot(A0, y.slice(0, 3)), b / h, 1e-6); return b / h; },
  ],
  'planar-spherical': [
    (q, a) => { const f = curveOf(q.ask), P = range(9, (i) => f(-1.3 + 0.7 * i)), fit = (rows, w) => { const best = solve(rows, w); return Math.max(...rows.map((r, i) => Math.abs(dot(r, best) - w[i]))) < 1e-6 * (1 + Math.max(...w.map(Math.abs))); }; const v = P.slice(1).map((p) => add(p, P[0], -1)), flat = v.every((x) => v.every((y) => v.every((z) => Math.abs(dot(cross(x, y), z)) < 1e-6 * (1 + len(x) * len(y) * len(z))))), round = !/[^a-z]t[,\\]|[^s] ?t\^/.test('') && fit(P.map((p) => [...p, 1]), P.map((p) => dot(p, p))); return a === (flat && round ? 'both' : flat ? 'in a plane, not on a sphere' : round ? 'on a sphere, not in a plane' : 'neither'); },
    (q) => { const rho = +grab(q.ask, /is (\d+), /)[0], d = +grab(q.ask, /rate ([−\d]+)/)[0].replace('−', '-'), T = ev(grab(q.ask, /tau = (-?\\frac\{1\}\{\d+\}|-?1)/)[0]); return Math.hypot(rho, d / T); },
  ],
  'frenet-proofs': [PROOF, PROOF],
  'rotation-index': [
    (q) => Math.abs(turns(q.show.plot.curves[0])),
    (q) => lap(curveOf(q.ask)),
    (q, a) => a === which(q, (s) => { const [f, g] = s.split(' and ').map(expo); return lap(f) === lap(g); }),
  ],
  'isoperimetric-numbers': [
    (q) => { if (q.ask.includes('\\pi$.')) { const c = +grab(q.ask, /\$([\d.]+)\\pi/)[0]; return q.ask.includes('has length') ? (c / 2) ** 2 : 2 * Math.sqrt(c); } const x = nums(q.ask)[0]; return q.ask.includes('has length') ? Math.PI * (x / 2 / Math.PI) ** 2 : 2 * Math.PI * Math.sqrt(x / Math.PI); },
    (q) => { const L = +(grab(q.ask, /length \$([\d.]*)\\pi/)[0] || 1) * Math.PI, w = q.ask.includes('shore') ? Math.PI : q.ask.includes('right angle') ? Math.PI / 2 : (+grab(q.ask, /at \$(\d+)/)[0] * Math.PI) / 180, R = L / w; return (w * R * R) / 2 / Math.PI; },
    (q) => { const f = expo(grab(q.ask, /z\(t\) = (.*?)\$/)[0]); return [area((x) => { const [p, d] = [f(x), der(f, x)]; return (p[0] * d[1] - p[1] * d[0]) / 2; }, 0, 2 * Math.PI, 400) / Math.PI, area((x) => dot(der(f, x), der(f, x)), 0, 2 * Math.PI, 400) / 2 / Math.PI].map((x) => Math.round(x * 1e4) / 1e4); },
    (q, a) => { if (q.kind === 'text') return a === which(q, (s) => { const [L, A] = nums(s); return Math.PI * (L / 2 / Math.PI) ** 2 >= A; }); const n = nums(q.ask)[0], P = range(n, (i) => [Math.cos((2 * Math.PI * i) / n), Math.sin((2 * Math.PI * i) / n)]), L = P.reduce((s, p, i) => s + len(add(P[(i + 1) % n], p, -1)), 0), A = P.reduce((s, p, i) => { const w = P[(i + 1) % n]; return s + (p[0] * w[1] - p[1] * w[0]) / 2; }, 0); return (100 * A) / (L * L / 4 / Math.PI); },
  ],
  'total-curvature': [
    (q) => nums(q.ask.replace(/\^\\circ/g, '')).reduce((s, x) => s + 180 - x, 0),
    (q) => { const x = nums(q.ask.replace('has', '')); return 2 * (x[0] * x[1] + x[2] * x[3] + x[4] * x[5]) / 100; },
    (q, a) => a === which(q, (s) => (s.includes('some direction') ? s.includes('1 maximum') : s.includes('total') && nums(s)[0] <= 4)),
    (q) => { if (q.ask.includes('torus')) { const [p, k] = nums(q.ask), e = 1e-4 / k / k, f = (x) => [(1 + e * Math.cos((k * x) / p)) * Math.cos(x), (1 + e * Math.cos((k * x) / p)) * Math.sin(x), e * Math.sin((k * x) / p)]; const n = 200, h = (2 * Math.PI * p) / n; let s = 0; for (let i = 0; i < n; i++) { const [v, w] = [der(f, i * h), der(f, i * h, 2)]; s += (len(cross(v, w)) / len(v) ** 2) * h; } return Math.round(s / Math.PI); } const [p, , c] = nums(q.ask); return 2 * c - 2 * p; },
  ],
  'closed-curve-proofs': [PROOF, PROOF], 'vertex-and-knot-proofs': [PROOF, PROOF],
  'width-and-parallels': [
    (q) => { const [L, A, d] = nums(q.ask); const n = 1000; let s = 0; for (let i = 0; i < n; i++) s += ((i + 0.5) / n) * d * (d / n); return [A + L * d, Math.round(2 * s * 1e6) / 1e6]; },
    (q) => { const h = fn1(grab(q.ask, /h\(\\theta\) = (.*?)\$/)[0].replace(/\\theta/g, 't')); return [h(0.7) + h(0.7 + Math.PI), area((x) => h(x) ** 2 - der((y) => [h(y)], x)[0] ** 2, 0, 2 * Math.PI, 400) / 2 / Math.PI].map((x) => Math.round(x * 1e4) / 1e4); },
    (q) => { const k = [...q.ask.matchAll(/kappa = (\d+)\$, \$\\tau = (.*?)\$/g)].map((m) => [+m[1], ev(m[2])]), D = k[0][0] * k[1][1] - k[1][0] * k[0][1]; return [(k[1][1] - k[0][1]) / D, (k[0][0] - k[1][0]) / D]; },
  ],
};
/** Least squares by the normal equations, enough to test whether an exact fit exists. */
function solve(R, w) { const n = R[0].length, A = range(n, (i) => range(n, (j) => R.reduce((s, r) => s + r[i] * r[j], 0) + (i === j ? 1e-12 : 0))), b = range(n, (i) => R.reduce((s, r, k) => s + r[i] * w[k], 0)); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j; [A[i], A[p]] = [A[p], A[i]]; [b[i], b[p]] = [b[p], b[i]]; for (let j = i + 1; j < n; j++) { const m = A[j][i] / A[i][i]; for (let k = i; k < n; k++) A[j][k] -= m * A[i][k]; b[j] -= m * b[i]; } } const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) x[i] = (b[i] - range(n, (j) => (j > i ? A[i][j] * x[j] : 0)).reduce((s, y) => s + y, 0)) / A[i][i]; return x; }
