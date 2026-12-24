// Chapter 12 again: spheres and the hyperbolic plane as surfaces in space, polygons really built, corners really glued, integrals.
import { PROOF, assert, best, ev, grab, range } from './kit.js';
import { agrees, close, matrices, mid, points } from './kitb.js';
import { add, by, d1, dot, inv, len, mul, tr, which } from './geo.js';
import { r6, sectional, shoot } from './riem.js';

const rad = Math.PI / 180, G2 = ([, y]) => [[1 / (y * y), 0], [0, 1 / (y * y)]];
/** Complex numbers as pairs. */
const cm = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], cd = (z, w) => by(1 / dot(w, w), cm(z, [w[0], -w[1]]));
/** The half-plane seen from a: a goes to the centre of the disc, angles are kept. */
const from = (a) => (z) => cd(add(z, a, -1), add(z, [a[0], -a[1]], -1)), dist = (a, b) => 2 * Math.atanh(len(from(a)(b)));
const inDisc = (a) => (z) => cd(add(z, a, -1), add([1, 0], cm([a[0], -a[1]], z), -1)), dd = (a, b) => 2 * Math.atanh(len(inDisc(a)(b)));
const angleAt = (a, b, c) => { const T = inDisc(a), u = T(b), v = T(c); return Math.acos(Math.max(-1, Math.min(1, dot(u, v) / len(u) / len(v)))); };
/** The point of the disc at the distance s from 0 in the direction x. */
const go = (s, x) => [Math.tanh(s / 2) * Math.cos(x), Math.tanh(s / 2) * Math.sin(x)];
const mapOf = (s) => { const [u, v] = grab(s, /mapsto \\frac\{([^}]*)\}\{([^}]*)\}/), at = (e) => { const b = ev(e, { z: 0 }); return [ev(e, { z: 1 }) - b, b]; }; return [at(u), at(v)]; }, act = ([[a, b], [c, d]]) => (z) => cd(add(by(a, z), [b, 0]), add(by(c, z), [d, 0]));
const written = (s) => { const q = (p, v) => ev(s.replace(/dx/g, '(P)').replace(/dy/g, '(Q)'), { x: p[0], y: p[1], P: v[0], Q: v[1] }); return (p) => [q(p, [1, 0]), q(p, [0, 1])]; };
/** Draw the polygon for a glued word: paired sides equally long, the angles round each point together 360 degrees, every angle less than 180.
 *  Start from the regular polygon of the same area and move its corners in the disc until the angles are what the gluing asks for (Newton). */
const bend = (a, b, c) => { const T = inDisc(a), u = T(b), v = T(c), x = Math.atan2(v[1] * u[0] - v[0] * u[1], dot(u, v)); return x < 0 ? x + 2 * Math.PI : x; };
const polygon = (names, at) => {
  const n = names.length, N = [...new Set(names)], P = [...new Set(at)], two = N.map((x) => [names.indexOf(x), names.lastIndexOf(x)]), a0 = (2 * Math.PI * P.length) / n, many = P.map((p) => at.filter((x) => x === p).length), R = Math.acosh(1 / (Math.tan(Math.PI / n) * Math.tan(a0 / 2)));
  let z = range(n, (i) => go(R, (2 * Math.PI * i) / n)), left = 1; const side = (q, i) => dd(q[i], q[(i + 1) % n]), angle = (q, i) => bend(q[i], q[(i + 1) % n], q[(i + n - 1) % n]);
  for (let step = 0; step <= 4; step++) for (let k = 0; k < 15; k++) {
    const l = range(n, (i) => side(z, i)), A = range(n, (i) => angle(z, i)), f = [...two.map(([i, j]) => l[i] - l[j]), ...P.map((p, j) => A.reduce((s, x, i) => s + (at[i] === p ? x : 0), 0) - a0 * many[j] - (step / 4) * (2 * Math.PI - a0 * many[j]))]; left = Math.sqrt(dot(f, f)); if (left < 1e-8) break;
    const J = []; for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) { const h = 1e-6 * (1 - dot(z[i], z[i])), q = z.map((p, j) => (j === i ? (c ? [p[0], p[1] + h] : [p[0] + h, p[1]]) : p)), row = Array(f.length).fill(0); for (const j of [i, (i + n - 1) % n]) { const e = two.findIndex((w) => w.includes(j)); row[e] += ((two[e][0] === j ? 1 : -1) * (side(q, j) - l[j])) / 1e-6; } for (const j of [(i + n - 1) % n, i, (i + 1) % n]) row[N.length + P.indexOf(at[j])] += (angle(q, j) - A[j]) / 1e-6; J.push(row); }
    const S = f.map((_, x) => f.map((__, y) => J.reduce((s, c) => s + c[x] * c[y], 0))), u = inv(S).map((r) => dot(r, f)), d = J.map((c) => dot(c, u)), top = Math.min(1, 0.5 / Math.max(...d.map(Math.abs))); z = z.map((p, i) => { const w = 1 - dot(p, p); return [p[0] - top * w * d[2 * i], p[1] - top * w * d[2 * i + 1]]; }); }
  const A = range(n, (i) => angle(z, i)), area = (n - 2) * Math.PI - A.reduce((s, x) => s + x, 0), c = by(1 / n, z.reduce((x, y) => add(x, y))), round = z.reduce((s, p, i) => { const u = add(p, c, -1), v = add(z[(i + 1) % n], c, -1); return s + Math.atan2(u[0] * v[1] - u[1] * v[0], dot(u, v)); }, 0);
  return left < 1e-6 && area > 0 && A.every((x) => x > 0 && x < Math.PI) && Math.abs(round - 2 * Math.PI) < 1e-6; };
/** Statements about completeness, settled by hand. */
const SAID = [[/^Every closed surface/, true], [/distances are at most/, true], [/are joined by a shortest geodesic, the surface/, false], [/^Any two points of a connected complete/, true], [/of its points is still/, false], [/has finite area/, false], [/area less than/, false], [/times N/, true], [/^If \$g\$ is complete, then/, true], [/\\ge/, true], [/\\le/, false], [/^In a complete connected/, false]];

const plain = (all) => Object.fromEntries(Object.entries(all).map(([k, v]) => [k, v.map((f) => (f === PROOF ? f : (q, a) => f({ ...q, ask: q.ask.replace(/−/g, '-') }, a)))]));
export default plain({
  'exponential-map': [
    (q) => { const [C, L] = grab(q.ask, /length (\d+)\. Take an arrow \$v\$ of length (\d+)/).map(Number), end = Math.acos(Math.cos((2 * Math.PI * L) / C)) * C / 2 / Math.PI; let n = 0, m = 0; for (let k = -9; k <= 9; k++) { const s = C / 2 + k * C; if (s > 0 && s < L) n++; if (Math.abs(L + k * C) <= L) m++; } return [r6(end), n, m]; },
    // Reduce the basis until it is short.
    (q) => { let [a, b] = points(q.ask); for (let i = 0; i < 60; i++) { if (len(a) > len(b)) [a, b] = [b, a]; b = add(b, a, -Math.round(dot(a, b) / dot(a, a))); } return agrees(q, Math.min(dot(a, a), dot(b, b)) / 4); },
    // The sphere, or the surface t^2 - x^2 - y^2 = R^2, in space.
    (q) => { const sph = q.ask.includes('sphere'), R = sph ? +grab(q.ask, /radius (\d+)/)[0] : Math.sqrt(+grab(q.ask, /frac\{1\}\{(\d+)\}/)[0]), L = +grab(q.ask, /length (\d+)/)[0], [a, b] = grab(q.ask, /part (\d+) along \$v\$ and the part (\d+)/).map(Number), F = (v) => { const s = len(v) / R; return sph ? [...by((R * Math.sin(s)) / len(v), v), R * Math.cos(s)] : [...by((R * Math.sinh(s)) / len(v), v), R * Math.cosh(s)]; }, D = range(3, (i) => d1((h) => F([L + h * a, h * b])[i], 0)); const v = D[0] ** 2 + D[1] ** 2 + (sph ? 1 : -1) * D[2] ** 2; close(q.answer, v, 1e-5); return q.answer; },
  ],
  'small-circles': [
    (q) => { const s = grab(q.ask, /with \$f = ([^$]*)\$/)[0], f = (r) => ev(s, { r }), k = (h) => (6 * (h - f(h))) / h ** 3, A = (h) => (2 * mid(f, 0, h, 4000) - h * h) / h ** 4, ex = (g) => (4 * g(0.05) - g(0.1)) / 3; close(q.fields[0].answer, ex(k), 2e-3); close(q.fields[1].answer, ex(A), 2e-3); return q.fields.map((x) => x.answer); },
    (q, a) => a === which(q, (row) => { const s = grab(row, /\$(.*)\$/)[0], f = (r) => ev(s, { r, e: Math.E }); return Math.abs(d1(f, 0, 1e-4) - 1) < 1e-6 && [0.02, 0.031].every((h) => Math.abs(f(h) + f(-h)) < 1e-11); }),
    (q) => { const s = grab(q.ask, /z = ([^$]*)\$/)[0], f = ([x, y]) => ev(s, { x, y }), g = (p) => { const u = [0, 1].map((i) => d1((t) => f(p.map((z, j) => (j === i ? t : z))), p[i])); return [[1 + u[0] ** 2, u[0] * u[1]], [u[0] * u[1], 1 + u[1] ** 2]]; }; return agrees(q, -sectional(g, [0, 0], [1, 0], [0, 1]) / 3, 1e-4); },
  ],
  'complete-or-not': [
    (q) => { const g = written(grab(q.ask, /metric \$([^$]*)\$/)[0].replace(/dx\^2.*/, 'dx^2')), [p] = points(q.ask), f = (x) => Math.sqrt(g([x, p[1]])[0]); return agrees(q, q.ask.includes('to the edge') ? mid(f, 0, p[0], 4000) : mid((u) => (f(p[0] / u) * p[0]) / (u * u), 0, 1, 4000), 1e-5); },
    // Lengths of the straight ways out, up to two far marks: do they still grow?
    (q, a) => a === which(q, (row) => { const g = written(grab(row, /^\$(.*?)\$/)[0]), at = (c, i) => (u) => { const v = g(c(u))[i]; return Math.sqrt(Number.isNaN(v) ? g(c(60))[i] : v); }, grows = (f) => { const L = (n) => { let s = 0; for (let k = 0; k < 400; k++) { const x = (n * (k + 0.5)) / 400, u = Math.exp(x); s += Math.min(1e9, f(u)) * u * (n / 400); } return s; }; return L(24) - L(12) > 0.5; }, near = (f) => { const L = (n) => { let s = 0; for (let k = 0; k < 400; k++) { const u = Math.exp(-(n * (k + 0.5)) / 400); s += f(u) * u * (n / 400); } return s; }; return L(24) - L(12) > 0.5; }; if (row.includes('y > 0')) return grows(at((u) => [0, u], 1)) && near(at((u) => [0, u], 1)); if (row.includes('without 0')) return grows(at((u) => [u, 0], 0)) && near(at((u) => [u, 0], 0)); const m = row.match(/\$x\^2 \+ y\^2 < (\d+)\$/); if (m) return near(at((u) => [Math.sqrt(+m[1]) - u, 0], 0)); return [1, -1].every((s) => grows(at((u) => [s * u, 0], 0)) && grows(at((u) => [0, s * u], 1))); }),
    (q, a) => a === which(q, (row) => { const hit = SAID.filter(([re]) => re.test(row)); assert.equal(hit.length, 1, row); return hit[0][1]; }),
  ],
  'hyperbolic-distances': [
    (q) => agrees(q, Math.cosh(dist(...points(q.ask)))),
    // Start along the circle and follow the geodesic equation.
    (q) => { const [p, s] = points(q.ask), [c, N] = q.fields.map((f) => f.answer); close((p[0] - c) ** 2 + p[1] ** 2, (s[0] - c) ** 2 + s[1] ** 2); const T = [p[1], c - p[0]], [z] = shoot(G2, p, by(1 / len(T) * p[1], T), 0.8, 60); return [r6(c), r6((z[0] - c) ** 2 + z[1] ** 2, 4)]; },
    (q) => { const [p, a, b] = points(q.ask), c = (a[0] + b[0]) / 2, R = (b[0] - a[0]) / 2, m = best((u) => -dist(p, [c + R * Math.cos(u), R * Math.sin(u)]), 1e-3, Math.PI - 1e-3, 400); return agrees(q, Math.sinh(-m.value), 1e-5); },
  ],
  'three-models': [
    (q) => { const s = grab(q.ask, /send \$z = ([^$]*)\$/)[0].replace(/ /g, ''), m = s.match(/^(-?\d+)\+(\d*)i$/), z = [+m[1], +(m[2] || 1)], w = q.fields.map((f) => f.answer), e = add(cm(w, add(z, [0, 1])), add(z, [0, -1]), -1); assert.ok(len(e) < 0.05); const v = cd(add(z, [0, -1]), add(z, [0, 1])); close(2 * Math.atanh(len(v)), dist([0, 1], z)); return v.map((x) => r6(x, 9)); },
    // Distance along the chord by its ends.
    (q) => { const f = [...q.ask.matchAll(/frac\{1\}\{(\d+)\}(\([^)]*\))/g)].map((m) => by(1 / +m[1], points(m[2])[0])), [a, b] = f, u = add(b, a, -1), A = dot(u, u), B = dot(a, u), C = dot(a, a) - 1, s = Math.sqrt(B * B - A * C), t0 = (-B - s) / A, t1 = (-B + s) / A, D = 0.5 * Math.abs(Math.log(((1 - t0) * t1) / (-t0 * (t1 - 1)))); return agrees(q, Math.cosh(D), 1e-6); },
    // Carry both chords to the disc model, where angles are true.
    (q) => { const L = [...q.ask.matchAll(/lines? \$([^$]*) = (\d+)\$|and \$([^$]*) = (\d+)\$/g)].map((m) => [m[1] ?? m[3], +(m[2] ?? m[4])]), n = L.map(([e, h]) => [ev(e, { x: 1, y: 0 }) / h, ev(e, { x: 0, y: 1 }) / h]), D = n[0][0] * n[1][1] - n[0][1] * n[1][0], p = [(n[1][1] - n[0][1]) / D, (n[0][0] - n[1][0]) / D], W = (k) => by(1 / (1 + Math.sqrt(1 - dot(k, k))), k), h = 1e-5 * (1 - len(p)), v = n.map(([a, b]) => { const u = by(h / Math.hypot(a, b), [-b, a]); return add(W(add(p, u)), W(add(p, u, -1)), -1); }); return agrees(q, (dot(v[0], v[1]) / len(v[0]) / len(v[1])) ** 2, 1e-4); },
  ],
  'isometry-types': [
    (q, a) => a === which(q, (row) => { const m = mapOf(row), [[A, B], [c, d]] = m, z = [(A - d) / (2 * c), 0], s = z[0] * z[0] + B / c, want = q.ask.includes('turn it') ? -1 : q.ask.includes('exactly one') ? 0 : 1; for (const e of s > 0 ? [Math.sqrt(s), -Math.sqrt(s)] : [0]) if (s >= 0) close((c * (z[0] + e) + d) * (z[0] + e), A * (z[0] + e) + B, 1e-7); return (Math.abs(s) < 1e-9 ? 0 : Math.sign(s)) === want; }),
    (q) => { const F = act(mapOf(q.ask)), [x, y2, t] = q.fields.map((f) => f.answer), z = [x, Math.sqrt(y2)], h = 1e-5, u = by(1 / (2 * h), add(F(add(z, [h, 0])), F(add(z, [-h, 0])), -1)); assert.ok(len(add(F(z), z, -1)) < 1e-6); close(Math.abs(Math.atan2(u[1], u[0])) / rad, t, 1e-5); return [x, y2, t]; },
    (q) => { const F = act(mapOf(q.ask)), [x, R, l] = q.fields.map((f) => f.answer), s = Math.sqrt(R), top = [x, s]; close(dist(top, F(top)), l, 1e-6); const w = F(top); close((w[0] - x) ** 2 + w[1] ** 2, R, 1e-6); const v = F([x + s * Math.cos(1), s * Math.sin(1)]); close((v[0] - x) ** 2 + v[1] ** 2, R, 1e-6); return [x, R, l]; },
  ],
  'triangle-numbers': [
    (q) => { const R2 = q.ask.includes('$-1$') ? 1 : +grab(q.ask, /frac\{1\}\{(\d+)\}/)[0], n = 3 + ['triangle', 'quadrilateral', 'pentagon', 'hexagon', 'heptagon'].findIndex((w) => q.ask.includes(w)), A = [...q.ask.matchAll(/(\d+)°/g)].map((m) => +m[1]), turn = A.reduce((s, x) => s + 180 - x, 0); if (q.ask.includes('last one')) { const k = ev(grab(q.ask, /area \$(.*?)\$/)[0]) / Math.PI / R2; assert.equal(A.length, n - 1); return r6(180 - (360 + 180 * k - turn)); } assert.equal(A.length, n); return agrees(q, ((turn - 360) / 180) * R2); },
    (q) => { const [a, b] = ['a', 'b'].map((s) => Math.acosh(ev(grab(q.ask, new RegExp(`cosh ${s} = ([^$]*)\\$`))[0]))), B = go(a, 0), A = go(b, Math.PI / 2), C = [0, 0]; return [r6(dd(A, B), 5), r6(90 - (angleAt(A, B, C) + angleAt(B, A, C)) / rad, 4)].map((x, i) => (close(q.fields[i].answer, x, 1e-4), q.fields[i].answer)); },
    (q) => { if (q.ask.includes('two geodesics leave')) { const g = +grab(q.ask, /of (\d+)°/)[0] * rad, [a, b] = grab(q.ask, /Go ([\d.]+) along the one and ([\d.]+)/).map(Number); close(q.answer, dd(go(a, 0), go(b, g)), 1e-6); return q.answer; } const [al, be, ga] = [...q.ask.matchAll(/= (\d+)°/g)].map((m) => +m[1] * rad), side = (x, y, z) => Math.acosh((Math.cos(x) + Math.cos(y) * Math.cos(z)) / (Math.sin(y) * Math.sin(z))), b = side(be, al, ga), c = side(ga, al, be), A = [0, 0], B = go(c, 0), C = go(b, al); close(angleAt(B, A, C), be, 1e-6); close(angleAt(C, A, B), ga, 1e-6); close(q.answer, dd(B, C), 1e-6); return q.answer; },
  ],
  'tilings-and-gluings': [
    (q) => { const g = +grab(q.ask, /genus (\d+)/)[0], p = +grab(q.ask, /with (\d+) sides/)[0], k = +grab(q.ask, /(\d+) of them/)[0], [F, E, V] = q.fields.map((f) => f.answer); assert.equal(V - E + F, 2 - 2 * g); assert.equal(p * F, 2 * E); assert.equal(k * V, 2 * E); assert.ok([F, E, V].every((x) => Number.isInteger(x) && x > 0)); return [F, E, V]; },
    // Build the polygon and measure it.
    (q) => { const [p, k] = grab(q.ask, /with (\d+) sides, (\d+) round/).map(Number), R = q.fields[1].answer, c = [0, 1, 2].map((i) => go(R, (2 * Math.PI * i) / p)); close((angleAt(c[1], c[0], c[2]) / rad) * k, 360, 1e-5); close(dd(c[0], c[1]), q.fields[0].answer, 1e-5); return q.fields.map((f) => f.answer); },
    // Glue ends of sides and count the classes.
    (q) => { const w = [...grab(q.ask, /order \$([^$]*)\$/)[0].matchAll(/(\\bar )?([a-h])/g)].map((m) => [m[2], !!m[1]]), n = w.length, up = range(n), root = (i) => (up[i] === i ? i : root(up[i])), ends = (i) => (w[i][1] ? [(i + 1) % n, i] : [i, (i + 1) % n]); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (w[i][0] === w[j][0]) { assert.notEqual(w[i][1], w[j][1]); const [a, b] = ends(i), [c, d] = ends(j); up[root(a)] = root(c); up[root(b)] = root(d); } const P = range(n, root), V = new Set(P).size; assert.ok(P.every((p) => P.filter((x) => x === p).length > 2)); assert.ok(polygon(w.map((x) => x[0]), P), 'the polygon can be drawn'); return [V, (2 - (V - n / 2 + 1)) / 2, 360 * V]; },
  ],
  'surface-lengths': [
    (q) => { if (q.ask.includes('pants')) { const g = +grab(q.ask, /genus (\d+)/)[0], b = +(q.ask.match(/has (\d+) rims?/)?.[1] ?? 0); /* genus by genus: each handle and each rim adds one pair of pants */ let P = -2, cuts = 0; for (let i = 0; i < g; i++) P += 2; for (let i = 0; i < b; i++) P++; cuts = (3 * P - b) / 2; return [P, cuts, 2 * P]; } const g = +grab(q.ask, /genus (\d+)/)[0], n = q.ask.includes('one point taken') ? 1 : +(q.ask.match(/with (\d+) points taken/)?.[1] ?? 0), m = [...q.ask.matchAll(/frac\{360°\}\{(\d+)\}/g)].map((x) => +x[1]); /* triangles with corners at all marked points: V - E + F = 2 - 2g, 3F = 2E */ const V = n + m.length + 5, F = 2 * (V - 2 + 2 * g), angles = 5 * 2 + m.reduce((s, x) => s + 2 / x, 0); return agrees(q, F - angles, 1e-9); },
    (q) => { const [A, B] = matrices(q.ask), w = grab(q.ask, /trace of \$([^$]*)\$/)[0], m = w === 'AB' ? [A, B] : w === 'AB^2' ? [A, B, B] : [A, A, B], W = m.reduce(mul), F = (z) => m.reduceRight((x, y) => act(y)(x), z), l = q.fields[1].answer; /* the least way any point is moved */ const [[a, b], [c, d]] = W; void b; const x = (a - d) / (2 * c), s = Math.sqrt((a + d) ** 2 - 4) / (2 * Math.abs(c)); close(dist([x, s], F([x, s])), l, 1e-5); assert.ok(dist([x, s * 1.3], F([x, s * 1.3])) > l); return [tr(W), l]; },
    // Walk round the hexagon: a', turn, d, turn, b'. The lines across the two ends must be c' apart.
    (q) => { const h = grab(q.ask, /lengths ([\d.]+), ([\d.]+) and ([\d.]*\d)/).map((x) => +x / 2), go2 = (s) => [[Math.cosh(s), Math.sinh(s), 0], [Math.sinh(s), Math.cosh(s), 0], [0, 0, 1]], left = [[1, 0, 0], [0, 0, -1], [0, 1, 0]], M = [go2(h[0]), left, go2(q.answer), left, go2(h[1])].reduce(mul), n = M.map((r) => r[1]), m = [0, 1, 0]; close(Math.abs(-n[0] * m[0] + n[1] * m[1] + n[2] * m[2]), Math.cosh(h[2]), 1e-5); return q.answer; },
  ],
  'hard-hyperbolic': [
    (q) => { const l = +grab(q.ask, /ell = ([\d.]+)\$/)[0], n = q.ask.includes('$\\ell$ once') ? 1 : +grab(q.ask, /(\d+) times/)[0], [w, A, L] = q.fields.map((f) => f.answer); close(Math.sinh(w) * Math.sinh(l / 2), 1, 1e-6); /* the ring lies between two rays of the half-plane, 1 < r < e^l */ const th = Math.acos(Math.tanh(w)); close(A, l * mid((x) => 1 / Math.sin(x) ** 2, th, Math.PI - th, 4000), 1e-4); close(L, 2 * n * w, 1e-6); return [w, A, L]; },
    (q) => { const [a, b] = grab(q.ask, /ends (-?\d+) and (-?\d+)/).map(Number), [c, d] = grab(q.ask, /another one (-?\d+) and (-?\d+)/).map(Number), P = (u, v, s) => [(u + v) / 2 + ((v - u) / 2) * Math.cos(s), ((v - u) / 2) * Math.sin(s)], to = (z) => { const m = best((s) => -dist(z, P(c, d, s)), 1e-3, Math.PI - 1e-3, 12); return m.value; }, m = best((s) => to(P(a, b, s)), 1e-3, Math.PI - 1e-3, 12); return agrees(q, Math.cosh(-m.value), 1e-4); },
    // The top lies above the line between the points, and distances add up along the geodesic.
    (q) => { const [p, s] = points(q.ask), H = Math.sqrt(q.kind === 'num' ? q.answer : q.fields[0].answer / q.fields[1].answer), D = (a, b) => Math.acosh(1 + dot(add(a, b, -1), add(a, b, -1)) / (2 * a[2] * b[2])), m = add([s[0], s[1]], [p[0], p[1]], -1), r = Math.sqrt(Math.max(0, H * H - p[2] ** 2)) / len(m), ok = [r, -r].some((x) => { const T = [p[0] + x * m[0], p[1] + x * m[1], H], [u, v, w] = [D(p, T), D(T, s), D(p, s)]; return Math.abs(u + v - w) < 1e-5 || Math.abs(Math.abs(u - v) - w) < 1e-5; }); assert.ok(ok); return q.kind === 'num' ? q.answer : agrees(q, H * H); },
  ],
  ...Object.fromEntries(['normal-proofs', 'shortest-proofs', 'hopf-rinow-proofs', 'model-proofs', 'isometry-proofs', 'triangle-proofs'].map((x) => [x, [PROOF, PROOF]])),
});
