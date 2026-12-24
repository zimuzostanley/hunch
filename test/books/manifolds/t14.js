// Chapter 14 again: arrows carried step by step, turns counted on fine circles, integrals by sums, surfaces by counting corners.
import { PROOF, assert, ev, grab, range } from './kit.js';
import { agrees, close, matrices, mid, points, solveAll } from './kitb.js';
import { d1, d2, dot, inv, mul, pd, which } from './geo.js';
import { surface } from './maps.js';

const rad = Math.PI / 180, W = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'], word = (s) => { const n = W.indexOf(s); assert.ok(n >= 0, s); return n; }, sum = (v) => v.reduce((s, x) => s + x, 0), fields = (q) => q.fields.map((f) => f.answer);
const degs = (s) => [...s.matchAll(/(-?[\d.]+)°/g)].map((m) => +m[1]), genus = (q) => +grab(q.ask, /genus (\d+)/)[0], inMath = (s) => [...s.matchAll(/\$([^$]*)\$/g)].map((m) => m[1]);
/** How often f turns on the circle of radius R about c. */
const turns = (f, c = [0, 0], R = 1, n = 4000) => { let s = 0, p = null; for (let i = 0; i <= n; i++) { const x = (2 * Math.PI * i) / n, q = f([c[0] + R * Math.cos(x), c[1] + R * Math.sin(x)]); if (p) s += Math.atan2(p[0] * q[1] - p[1] * q[0], dot(p, q)); p = q; } const k = s / 2 / Math.PI; assert.ok(Math.abs(k - Math.round(k)) < 1e-6, `${k} turns`); return Math.round(k) || 0; };
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l]; }, one = ([x, y]) => { const n = x * x + y * y; return [x / n, -y / n]; }, cpow = (z, n) => { let p = [1, 0]; const b = n < 0 ? one(z) : z; for (let i = 0; i < Math.abs(n); i++) p = unit(cm(p, unit(b))); return p; };
/** A product of powers of z - a and its conjugates, read from TeX. Only the direction of the value is kept. */
const product = (s) => { const fs = []; let i = 0; const src = s.replace(/\\bar z/g, 'q').replace(/ /g, ''); while (i < src.length) { let body; if (src[i] === '(') { let k = 1, j = i + 1; while (k) { if (src[j] === '(') k++; if (src[j] === ')') k--; j++; } body = src.slice(i + 1, j - 1); i = j; } else { assert.ok('zq'.includes(src[i]), src.slice(i)); body = src[i++]; } let m = 1; const e = src.slice(i).match(/^\^\{?(\d+)\}?/); if (e) { m = +e[1]; i += e[0].length; } const at = (z, qq, I) => ev(body.replace(/i/g, 'I'), { z, q: qq, I }), c = [at(0, 0, 0), at(0, 0, 1) - at(0, 0, 0)]; fs.push([c, m, body.includes('q')]); } return ([x, y]) => fs.reduce((p, [c, m, bar]) => cm(p, cpow([x + c[0], (bar ? -y : y) + c[1]], m)), [1, 0]); };
const expm = (A, s) => { let T = [[1, 0], [0, 1]], S = [[1, 0], [0, 1]]; for (let k = 1; k < 24; k++) { T = mul(T, A).map((r) => r.map((x) => (x * s) / k)); S = S.map((r, i) => r.map((x, j) => x + T[i][j])); } return S; };
const SAID = [[/K \\ge \\frac/, true], [/has points with \$K < 0\$/, true], [/^Every metric on the torus/, false], [/^A dent/, false], [/torus with \$K \\ge 0\$/, true], [/times the total curvature/, false], [/^If \$K = -1\$/, true], [/there is a point with \$K > 0\$/, true], [/have the same area/, false], [/it is a torus/, true], [/there is a metric with \$K > 0\$/, false], [/has no point with/, false], [/^Each metric on a closed/, true], [/angle sum greater/, false]];
const TENSOR = [[/^the difference \$\\nabla/, true], [/^the matrix/, false], [/^the curvature/, true], [/^\$\d+\(\\nabla/, true], [/^\$\d*\\nabla\$ for/, false], [/^\$\\nabla_X\\nabla_Y - /, false], [/^the bracket/, false], [/^the torsion/, true], [/^the symbols/, false], [/^\$\\Gamma/, true], [/^\$d\\omega/, true], [/^\$\\omega \\wedge/, false]];
const said = (list) => (q, a) => a === which(q, (row) => { const hit = list.filter(([re]) => re.test(row)); assert.equal(hit.length, 1, row); return hit[0][1]; });
const field = (P, Q) => ([x, y]) => [ev(P, { x, y }), ev(Q, { x, y })];
const EULER = (s) => { const m = s.match(/^E_\{(-?\d+)\}(\^\{\\otimes (\d+)\})? \\otimes E_\{(-?\d+)\}(\^\*)?$/); assert.ok(m, s); return +m[1] * (+m[3] || 1) + (m[5] ? -1 : 1) * m[4]; };
const HODGE = (s) => { let m; if ((m = s.match(/^S\^\{(\d+)\}$/))) return range(+m[1] + 1, (i) => +(i === 0 || i === +m[1])); if ((m = s.match(/CP\}\^\{(\d+)\}$/))) return range(2 * m[1] + 1, (i) => +(i % 2 === 0)); m = s.match(/^M_\{(\d+)\}$/); return [1, 2 * m[1], 1]; };

const plain = (all) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.map((f) => (f === PROOF ? f : (q, a) => f({ ...q, ask: q.ask.replace(/−/g, '-') }, a)))]));
export default plain({
  'corners-and-areas': [
    // The angle sum against that of a flat polygon.
    (q) => { const K = ev(grab(q.ask, /K = ([^$]*)\$/)[0]), A = degs(q.ask).map((x) => 180 - x), n = word(grab(q.ask, /a disc has (\w+) geodesic/)[0]); assert.equal(A.length, n); return agrees(q, (sum(A) - 180 * (n - 2)) / 180 / K); },
    (q) => { const n = word(grab(q.ask, /rim with (\w+) smooth/)[0]), D = degs(q.ask), [K, T] = D, A = D.slice(2); assert.equal(A.length, n - 1); return 180 * (n - 2) + K + T - sum(A); },
    (q) => { const s = grab(q.ask, /with \$f = ([^$]*)\$/)[0], [a, b] = grab(q.ask, /\$(\d+) \\le r \\le (\d+)\$/).map(Number), m = +grab(q.ask, /theta \\le (\d+)\$/)[0], f = (r) => ev(s, { r }); const v = -m * mid((r) => d2(f, r), a, b, 400), k = d1((r) => Math.log(f(r)), b); close(v, q.fields[0].answer, 1e-4); close(k, q.fields[1].answer, 1e-5); return fields(q); },
  ],
  'angle-sums': [
    // The whole triangle first, then the piece.
    (q) => { const [b, c, x, y, k] = degs(q.ask), [e, m] = fields(q), all = b + c + x + y - 180; assert.equal(all, k + m); return [180 + k - b - x, m]; },
    // Add up the turns at the corners.
    (q, a) => a === which(q, (row) => { const A = degs(row), n = row.includes('no corners') ? 0 : word(grab(row, /, (\w+) corner/)[0]), k = 360 - sum(A.map((x) => 180 - x)); assert.equal(A.length, n); return row.includes('K > 0') ? k > 0 : k < 0; }),
  ],
  'caps-and-cones': [
    // Carry an arrow round the circle in space, always projected to the tangent plane.
    (q) => { const R = +grab(q.ask, /radius (\d+)/)[0], h = +grab(q.ask, /z = (-?\d+)\$/)[0], p = Math.sqrt(R * R - h * h), N = (t) => [(p * Math.cos(t)) / R, (p * Math.sin(t)) / R, h / R], dN = (t) => [(-p * Math.sin(t)) / R, (p * Math.cos(t)) / R, 0], east = [0, 1, 0], north = [-h / R, 0, p / R], v = solveAll((t, V) => N(t).map((x) => -dot(V, dN(t)) * x), east, 0, 2 * Math.PI, 3000), a = Math.atan2(dot(v, north), dot(v, east)) / rad, [k, D] = fields(q); assert.ok(Math.abs((((D - a) % 360) + 540) % 360 - 180) < 1e-4, `${a} ${D}`); close(k, dot([-1 / p, 0, 0], north), 1e-6); close(D, (mid((x) => (2 * Math.PI * R) / R ** 2, h, R, 10) / Math.PI) * 180, 1e-6); return [k, D]; },
    (q) => { const s = grab(q.ask, /z = ([^$]*)\$/)[0], R = Math.sqrt(+grab(q.ask, /\\le (\d+)\$/)[0]), z = (r) => ev(s, { x: r, y: 0 }); return agrees(q, 2 * mid((r) => (d1(z, r) * d2(z, r)) / (1 + d1(z, r) ** 2) ** 1.5, 0, R, 600), 1e-5); },
    // Unroll the cone: the start of the loop, turned by the angle of the sector, is its end.
    (q) => { const [A] = degs(q.ask), p = +grab(q.ask, /distance (\d+),/)[0], [ang, L] = fields(q), a = A * rad, P = [p, L / 2], S = [p, -L / 2], T = [S[0] * Math.cos(a) - S[1] * Math.sin(a), S[0] * Math.sin(a) + S[1] * Math.cos(a)]; close(T[0], P[0]); close(T[1], P[1]); const back = [0, -1], out = [-Math.sin(a), Math.cos(a)]; close(Math.acos(dot(back, out)) / rad, ang); return [ang, L]; },
  ],
  'total-curvature-of-surfaces': [
    // Close every rim by a disc: seen from the disc the rim turns the other way.
    (q) => { const g = genus(q), T = inMath(grab(q.ask, /ds\$ is (.*?)\. The integral/)[0].replace(/(^|, )0(?=,|$)/g, '$1$$0$$')).map((s) => ev(s) / Math.PI), b = word(grab(q.ask, /and (\w+) rim circle/)[0]); assert.equal(T.length, b); return agrees(q, 4 - 4 * g - sum(T.map((x) => 2 + x))); },
    // As if the polygons were flat: all defects in half turns.
    (q) => { const [F, p] = grab(q.ask, /glued from (\d+) polygons with (\d+) sides/).map(Number), n = +grab(q.ask, /surface (\d+) polygon corners/)[0], k = 2 * ((F * p) / n) - F * (p - 2); return [1 - k / 4, k]; },
    (q) => { const g = genus(q), pos = ev(grab(q.ask, /\$K > 0\$ is \$([^$]*)\$/)[0]) / Math.PI, a = +grab(q.ask, /K > 0\$ at (\d+)/)[0]; return [r9(4 - 4 * g - pos), a + g - 1]; },
  ],
  'signs-and-shapes': [
    said(SAID),
    (q) => { const g = genus(q), e = word(grab(q.ask, /without (\w+) point/)[0]), A = inMath(grab(q.ask, /(?:sector with the angle|sectors with the angles) (.*?)\. Find/)[0]).map((s) => ev(s) / Math.PI), c = +(q.ask.match(/Near (\d+) of them/)?.[1] ?? 0); assert.equal(e, A.length + c); return agrees(q, 4 - 4 * g - 2 * e - sum(A)); },
  ],
  'corner-defects': [
    (q) => { const g = genus(q), [n, a, m, b] = grab(q.ask, /At (\w+) of its corners the angles add up to (\d+)°, at (\w+) to (\d+)°/); const V = word(n) + word(m) + 1; return 360 * V - 360 * (2 - 2 * g) - word(n) * a - word(m) * b; },
    // Glue the surface together from its polygons and count.
    (q) => { const g = genus(q), L = grab(q.ask, /meet: with ([\d, ]*) sides/)[0].split(', ').map(Number), p = +grab(q.ask, /how many polygons with (\d+)/)[0], S = surface(L, g); assert.ok(S, `no surface of genus ${g} with ${L}`); return [S.V, S.F.filter((x) => x === p).length]; },
    (q) => { const p = +grab(q.ask, /regular polygon with (\d+) sides gets/)[0], H = grab(q.ask, /over (?:a regular polygon|regular polygons) with ([\d, ]*) sides\. The/)[0].split(', ').map(Number), k = +(q.ask.match(/a tunnel with (\d+) sides/)?.[1] ?? H[0]), inner = (n) => ((n - 2) * 180) / n, D = [...range(2 * p, () => 360 - 180 - inner(p)), ...H.flatMap((n) => range(2 * n, () => 360 - 180 - (360 - inner(n))))]; return [D.length, r9(180 - (360 - inner(k))), Math.round(sum(D))]; },
  ],
  'index-of-a-zero': [
    (q) => { const [P, Q] = grab(q.ask, /The field \$\((.*), \\ (.*)\)\$ in the plane/); return turns(field(P, Q)); },
    (q) => { const [P, Q] = grab(q.ask, /P = ([^$]*)\$ and \$Q = ([^$]*)\$/); return turns(field(P, Q)); },
    // At infinity: the same field in the coordinate w = 1/z.
    (q) => { const F = product(grab(q.ask, /F\(z\) = ([^$]*)\$/)[0]), R = Math.sqrt(+grab(q.ask, /\|z\|\^2 = (\d+)/)[0]); return [turns(F, [0, 0], R, 6000), turns((w) => cm([-1, 0], cm(cpow(w, 2), F(one(w)))), [0, 0], 0.02, 1500)]; },
  ],
  'lists-of-indices': [
    (q) => { const chi = 2 - 2 * genus(q); if (q.ask.includes('tangent field')) { const L = grab(q.ask, /indices ([-\d, ]*)\. What/)[0].split(', ').map(Number); assert.equal(L.length + 1, word(grab(q.ask, /has (\w+) zeros/)[0])); return chi - sum(L); } const [a, b, w] = [/(\d+) ends? of/, /(\d+) triple/, /and (\d+) whorl/].map((re) => +grab(q.ask, re)[0]); return (2 * chi - a + b - 2 * w) / 2; },
    (q, a) => { const chi = 2 - 2 * genus(q); return a === which(q, (row) => sum(row.replace(/[$\\ ]/g, '').split(',').map(Number)) === chi); },
    (q) => { const b = q.ask.includes('rim circle') ? word(grab(q.ask, /with (\w+) rim circle/)[0]) : 0, chi = 2 - 2 * genus(q) - b, a = word(grab(q.ask, /are (\w+) max/)[0]), c = word(grab(q.ask, /(\w+) minim/)[0]), k = q.ask.includes('three ways go up') ? word(grab(q.ask, /(\w+) saddles? from/)[0]) : 0; return a + c - 2 * k - chi; },
  ],
  'change-of-frame': [
    (q) => { const [P, Q] = grab(q.ask, /e_1\\rangle = \((.*?)\)\\,dx \+ \((.*?)\)\\,dy/), f = grab(q.ask, /phi = ([^$]*)\$/)[0], p = points(q.ask).at(-1), A = ([x, y]) => ev(P, { x, y }), B = ([x, y]) => ev(Q, { x, y }), F = ([x, y]) => ev(f, { x, y }), a = (x) => A(x) - pd(F, x, 0), b = (x) => B(x) - pd(F, x, 1); return [a(p), b(p), pd(b, p, 0) - pd(a, p, 1)].map((x) => Math.round(x * 1e4) / 1e4); },
    // Carry a frame round four small squares at 0.
    (q) => { const [A0, B0] = [...q.ask.matchAll(/begin\{pmatrix\}(.*?)\\end/g)].map((m) => m[1].split('\\\\').map((r) => r.split('&').map((s) => (x) => ev(s.trim(), { x })))), num = (M, x) => M.map((r) => r.map((f) => f(x))), A = num(A0, 0), B = num(B0, 0), at = (x) => num(B0, x), new2 = grab(q.ask, /e_1' = ([^$]*)\$, \$e_2' = ([^$]*)\$/).map((s) => [[1, 0], [0, 1]].map(([x, y]) => ev(s.replace(/e_1/g, 'x').replace(/e_2/g, 'y'), { x, y }))), g = [0, 1].map((i) => new2.map((v) => v[i])), e = 4e-3, S = [[0, 0], [0, 0]]; for (const a of [e, -e]) for (const b of [e, -e]) { const H = mul(expm(B, b), mul(expm(A, a), mul(expm(at(a), -b), expm(A, -a)))); H.forEach((r, i) => r.forEach((v, j) => { S[i][j] -= (v - +(i === j)) / (4 * a * b); })); } const N = mul(mul(inv(g), S), g), [j] = grab(q.ask, /Find \$S_\{1(\d)\}/).map((x) => x - 1), v = [N[0][j], N[1][j]]; v.forEach((x) => assert.ok(Math.abs(x - Math.round(x)) < 0.2, `${x}`)); return v.map((x) => Math.round(x) || 0); },
    said(TENSOR),
  ],
  'round-a-loop': [
    (q) => { const [P, Q] = grab(q.ask, /e_1\\rangle = \((.*?)\)\\,dx \+ \((.*?)\)\\,dy/), [a, b] = grab(q.ask, /x \\le (\d+)\$, \$0 \\le y \\le (\d+)\$/).map(Number), p = (x, y) => ev(P, { x, y }), k = (x, y) => ev(Q, { x, y }), v = mid((x) => p(x, 0) - p(x, b), 0, a, 1000) + mid((y) => k(a, y) - k(0, y), 0, b, 1000); close(v, q.answer, 1e-4); return q.answer; },
    (q) => { const c = ev(grab(q.ask, /d\\omega_\{12\} = ([^$]*)dA\$/)[0].replace('\\,', '').replace(/^-?$/, (x) => `${x}1`)), z = ev(grab(q.ask, /once round \$z = ([^$]*)\$/)[0]), th = Math.acos(z), v = (mid((x) => c * Math.sin(x) * 2 * Math.PI, 0, th, 4000) / rad) % 360, all = mid((x) => c * Math.sin(x), 0, Math.PI, 4000), [n, a] = fields(q); close(all, n, 1e-5); assert.ok(Math.abs((((v - a) % 360) + 540) % 360 - 180) < 1e-2 && a >= 0 && a < 360); return [n, a]; },
  ],
  'euler-numbers': [
    // The section of E_n without zeros over C has all its turns at infinity; f winds it as often as it takes a value.
    (q) => { const e = EULER(grab(q.ask, /Let \$E = ([^$]*)\$/)[0]), s = grab(q.ask, /map \$f\(z\) = ([^$]*)\$/)[0], D = (x) => Math.max(...[...x.matchAll(/z(?:\^\{?(\d+)\}?)?/g)].map((m) => +(m[1] ?? 1)), 0), m = s.match(/^\\frac\{(.*)\}\{(z.*)\}$/); return e * (m ? Math.max(D(m[1]), D(m[2])) : D(s)); },
    (q) => { const n = +grab(q.ask, /For \$n = (-?\d+)\$/)[0], F = product(grab(q.ask, /section is \$\\xi = ([^$]*)\$/)[0]); return [turns(F, [0, 0], 60, 2000), turns((w) => cm(cpow(w, n), F(one(w))), [0, 0], 0.02, 2000)]; },
    (q) => { const s = grab(q.ask, /12\} = (\\frac.*?)\\,dx/)[0], L = grab(q.ask, /indices ([-\d, ]*)\. What/)[0].split(', ').map(Number), f = (r) => r * ev(s, { x: r, y: 0 }), n = mid(f, 0, 1, 4000) + mid((u) => f(1 / u) / (u * u), 0, 1, 4000); close(n, Math.round(n), 1e-4); return [Math.round(n), Math.round(n) - sum(L)]; },
  ],
  'hard-gauss-bonnet': [
    // Two copies of the piece glued along the geodesics are a closed surface.
    (q) => { const g = +grab(q.ask, /surface of genus (\d+)/)[0], k = -1 / ev(grab(q.ask, /curvature \$([^$]*)\$/)[0]), h = +grab(q.ask, /piece has genus (\d+)/)[0], b = word(grab(q.ask, /\$ (\w+) simple closed/)[0]), G = 2 * h + b - 1, a = (4 * (G - 1) * k) / 2; return [a, 4 * (g - 1) * k - a].map(Math.round); },
    // Betti numbers of products; a joint adds up all but the two ends.
    (q) => { const n = word(grab(q.ask, /Take (\w+) copies/)[0]), F = grab(q.ask, /copies of \$X = ([^$]*)\$/)[0].split(' \\times ').map(HODGE), P = F.reduce((A, B) => { const C = Array(A.length + B.length - 1).fill(0); A.forEach((x, i) => B.forEach((y, j) => { C[i + j] += x * y; })); return C; }), Y = P.map((x, i) => (i === 0 || i === P.length - 1 ? 1 : n * x)), chi = Y.reduce((s, x, i) => s + (i % 2 ? -x : x), 0), L = grab(q.ask, /indices ([-\d, ]*)\. Find/)[0].split(', ').map(Number); assert.ok(P.every((x, i) => x === P[P.length - 1 - i])); return [chi, chi - sum(L)]; },
    (q) => { const g = genus(q), K = ev(grab(q.ask, /curvature \$([^$]*)\$/)[0]), A = degs(q.ask).slice(0, -1); assert.equal(A.length, word(grab(q.ask, /except at (\w+) tips/)[0])); return agrees(q, (4 - 4 * g - 2 * A.length + sum(A) / 180) / K); },
  ],
  ...Object.fromEntries(['local-proofs', 'global-proofs', 'field-proofs', 'connection-proofs', 'euler-proofs', 'hard-proofs'].map((x) => [x, [PROOF, PROOF]])),
});
function r9(x) { return Math.round(x * 1e9) / 1e9 || 0; }
