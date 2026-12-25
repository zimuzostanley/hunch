// Chapter 2: surfaces in space.
import { PI, RAD, TAU, add, arc, arrow3, ball, by, cam, clamp, cross, dir, dot, dot3, during, each, flat, globe, hud, len, lerp, line3, m1, mix, n0, n1, n2, only, range, row, rowR, skin, slider, sub, t, tex3, torus, unit, wire, word } from './lib.js';

const sph = (r = 1) => (u, v) => ball(u, v, r), poly3 = (g, C, pts, o) => { hud(g); if ((o.o ?? 1) > 0) g.poly(pts.map(C), o); };
/** A plane piece through p spanned by a and b. */
const tile = (g, C, p, a, b, o) => poly3(g, C, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => add(p, add(by(x, a), by(y, b)))), { c: 'yellow', fill: 0.18, w: 1.5, ...o });
/** Moebius band, and its normal along the middle. */
const band = (k, w = 0.42) => (a, v) => { const h = (k * a) / 2, q = 1 + w * v * Math.cos(h); return [q * Math.cos(a), q * Math.sin(a), w * v * Math.sin(h)]; }, up = (k, a) => { const h = (k * a) / 2; return cross([-Math.sin(a), Math.cos(a), 0], [Math.cos(h) * Math.cos(a), Math.cos(h) * Math.sin(a), Math.sin(h)]); };
/** From helicoid (0) to catenoid (1): every member has the same E, F, G. */
const bend = (s) => (u, v) => { const a = (s * PI) / 2, c = Math.cos(a), d = Math.sin(a); return [c * Math.sinh(v) * Math.sin(u) + d * Math.cosh(v) * Math.cos(u), -c * Math.sinh(v) * Math.cos(u) + d * Math.cosh(v) * Math.sin(u), u * c + v * d]; };
const hill = (x, y) => 0.75 * Math.exp(-(x * x + y * y) / 0.9) + 0.12 * x, hx = (x, y) => (-2 * x / 0.9) * 0.75 * Math.exp(-(x * x + y * y) / 0.9) + 0.12, hy = (x, y) => (-2 * y / 0.9) * 0.75 * Math.exp(-(x * x + y * y) / 0.9);
/** Land outlines, rough, longitude and latitude in degrees. */
const LAND = [[[-17, 15], [-10, 30], [10, 37], [32, 31], [43, 12], [51, 12], [40, -5], [35, -22], [27, -34], [18, -34], [12, -17], [9, 3], [-8, 5]], [[-80, 9], [-60, 10], [-35, -6], [-40, -22], [-58, -38], [-68, -54], [-74, -45], [-70, -18], [-81, -5]], [[-125, 48], [-97, 27], [-82, 27], [-65, 45], [-60, 55], [-80, 62], [-95, 70], [-140, 70], [-160, 62]], [[-45, 60], [-22, 70], [-20, 81], [-55, 81], [-60, 75]], [[115, -22], [130, -12], [142, -12], [153, -27], [147, -38], [132, -32], [116, -34]]];
const lands = LAND.map((p) => p.flatMap((a, i) => range(6, (k) => lerp(a, p[(i + 1) % p.length], k / 6))).map(([a, b]) => [a * RAD, b * RAD])), closed = (p) => [...p, p[0]];

export default {
  '2': { title: 'A surface is described by patches', beats: [
    { say: t`Take a flat sheet with coordinates $u$ and $v$. A map $\sigma$ sends each of its points to a point of space.`, move: 4 },
    { say: t`The grid lines go along. A step in $u$ on the sheet becomes the arrow $\sigma_u$ on the surface, a step in $v$ becomes $\sigma_v$.` },
    { say: t`If the two arrows are not parallel, small squares become small parallelograms. That is $\sigma_u \times \sigma_v \ne 0$.` },
    { say: t`Here is a bad place. At the pole all of one edge is squeezed into one point, and $\sigma_u = 0$.`, move: 4 },
    { say: t`$\sigma$ must also be one to one with a continuous inverse. Such a map is a regular patch.` },
    { say: 'One patch can not cover a whole sphere. A second one covers what the first left out. A surface is a set covered by patches.' },
    { say: 'Move the point on the sheet. Where do the two arrows lose their angle?' },
  ], controls: [slider('u', t`$u$`, 0.2, 6, 0.05, 1.4, n2), slider('v', t`$v$`, 0.05, 3.1, 0.05, 1.2, n2)],
  draw(g, at, v) {
    const end = at(6), C = cam(24, 24, { at: [285, 108], k: 72 }), roll = mix(1, 1, 1) * during(at(0), 0.2, 1), S = sph(), flatS = (u, w) => [(u - 3) * 0.5, -0.4, 0.9 - 0.6 * w], F = (u, w) => lerp(flatS(u, w), S(u, w), roll);
    const pole = only(at, 3), p = end ? [v.u, v.v] : at(3) > 0 ? [1.9, mix(1.2, 0.02, only(at, 3))] : [1.9, 1.2], box = ([a, b]) => [18 + (a / TAU) * 130, 60 + (b / PI) * 90];
    hud(g); for (let i = 0; i <= 8; i++) g.line([box([(i * TAU) / 8, 0]), box([(i * TAU) / 8, PI])], { c: 'blue', w: 1.2 }); for (let i = 0; i <= 6; i++) g.line([box([0, (i * PI) / 6]), box([TAU, (i * PI) / 6])], { c: 'blue', w: 1.2 });
    wire(g, C, F, [0.12, TAU - 0.12], [0.06, PI - 0.06], { n: 14, m: 8, k: 20, c: 'blue', o: 0.55 }); if (roll > 0.95) globe(g, C, { m: 0, p: 0 });
    const q = box(p), P = F(...p), su = by(0.55, sub(F(p[0] + 0.5, p[1]), F(p[0] - 0.5, p[1]))), sv = by(0.55, sub(F(p[0], p[1] + 0.4), F(p[0], p[1] - 0.4))), o = at(1);
    if (o > 0) { g.arrow(q, [q[0] + 24, q[1]], { c: 'yellow', w: 3, o }); g.arrow(q, [q[0], q[1] + 24], { c: 'green', w: 3, o }); g.dot(q, { c: 'ink', r: 4, o }); arrow3(g, C, P, su, { c: 'yellow', w: 3.5, o }); arrow3(g, C, P, sv, { c: 'green', w: 3.5, o }); dot3(g, C, P, { c: 'ink', r: 4.5, o }); }
    tile(g, C, add(P, by(0.5, add(su, sv))), by(0.5, su), by(0.5, sv), { o: at(2) }); if (pole > 0) g.line([box([0, 0]), box([TAU, 0])], { c: 'red', w: 4, o: pole }); dot3(g, C, [0, 0, 1], { c: 'red', r: 7, ring: true, o: pole });
    word(g, 'sheet', 83, 172, { c: 'soft' }); line3(g, C, range(20, (i) => S(0, 0.05 + (i * 3.04) / 19)), { c: 'red', w: 4, ball: true, o: at(5) * (1 - end) }); line3(g, C, range(24, (i) => S(PI / 2 + (i / 23) * PI, PI / 2)), { c: 'green', w: 3, o: 0 });
    row(g, 0, t`\sigma : (u, v) \mapsto (x, y, z)`, only(at, 0)); row(g, 0, t`\sigma_u,\ \sigma_v`, only(at, 1), 'yellow'); row(g, 0, t`\sigma_u \times \sigma_v \ne 0`, at(2) * (1 - at(3)) + only(at, 4), 'yellow'); row(g, 0, t`\sigma_u = 0 \text{ at the pole}`, pole, 'red'); row(g, 1, t`\sigma^{-1} \text{ continuous}`, only(at, 4), 'green'); row(g, 0, t`\text{red line: missed by the first patch}`, only(at, 5), 'red'); row(g, 0, t`|\sigma_u \times \sigma_v| = \sin v = ${n2(Math.sin(p[1]))}`, end, Math.sin(p[1]) < 0.12 ? 'red' : 'yellow');
  } },
  '2.1': { title: 'When an equation gives a surface', beats: [
    { say: t`Take $f = x^2 + y^2 - z^2$. The points where $f$ has a fixed value $c$ form a set in space. Watch $c$ fall.`, move: 5 },
    { say: t`For $c = 0$ two halves meet in a point. Near that point the set is no smooth sheet.` },
    { say: t`The gradient $\nabla f = (2x, 2y, -2z)$ is 0 at just that point. This is the warning sign.` },
    { say: t`Elsewhere some partial derivative is not 0, say $f_z(p) \ne 0$. Along the vertical line through $p$ the value of $f$ then really changes.` },
    { say: t`So over each $(x, y)$ near $p$ there is just one height with $f = c$. The implicit function theorem says that this height $h(x, y)$ is smooth.` },
    { say: t`The set is a graph near $p$, and a graph is always regular: $\sigma_u \times \sigma_v = (-h_u, -h_v, 1)$.` },
    { say: t`But a gradient of 0 is only a warning. $z^2 = 0$ has gradient 0 at all its points, and it is a plane.` },
    { say: t`Choose $c$. For which one is the set not a surface?` },
  ], controls: [slider('c', t`$c$`, -0.6, 0.6, 0.02, 0.3, n2)],
  draw(g, at, v) {
    const end = at(7), c = mix(mix(mix(0.5, -0.4, at(0)), 0, at(1)), v.c, end) + 0.35 * at(3) * (1 - end), C = cam(25, 16, { at: [200, 108], k: 64 }), plane = only(at, 6), o = 1 - plane, H = 1.15;
    if (o > 0) for (const s of [-1, 1]) { const lo = c < 0 ? Math.sqrt(-c) : 0, f = (a, z) => { const h = lo + (H - lo) * z, r = Math.sqrt(Math.max(0, c + h * h)); return [r * Math.cos(a), r * Math.sin(a), s * h]; }; wire(g, C, f, [0, TAU], [0, 1], { n: 18, m: 6, k: 24, c: 'blue', o: o * 0.75 }); }
    const crit = Math.max(only(at, 1, 2), end * (Math.abs(c) < 0.015 ? 1 : 0)); dot3(g, C, [0, 0, 0], { c: 'red', r: 8, ring: true, o: crit });
    const n = only(at, 2); if (n > 0) for (const a of [0.4, 2.2, 4.2, 5.4]) for (const h of [0.8, -0.8]) { const p = [Math.abs(h) * Math.cos(a), Math.abs(h) * Math.sin(a), h]; arrow3(g, C, p, by(0.3, [p[0], p[1], -p[2]]), { c: 'yellow', w: 2.5, o: n }); }
    const w = at(3) * o * (1 - end), a0 = -0.9, r0 = 0.95, z0 = Math.sqrt(Math.max(0.01, r0 * r0 - c)), p = [r0 * Math.cos(a0), r0 * Math.sin(a0), z0]; if (w > 0) { line3(g, C, [add(p, [0, 0, -0.45]), add(p, [0, 0, 0.42])], { c: 'yellow', w: 2.5, o: w }); dot3(g, C, p, { c: 'yellow', r: 5, o: w }); const h = at(4) * w, G = (x, y) => [p[0] + x, p[1] + y, Math.sqrt(Math.max(0, (p[0] + x) ** 2 + (p[1] + y) ** 2 - c))]; if (h > 0) skin(g, C, G, [-0.26, 0.26], [-0.26, 0.26], { n: 6, m: 6, c: 'green', o: h * 0.9 }); if (at(5) > 0) arrow3(g, C, p, by(0.5, unit([-p[0] / z0, -p[1] / z0, 1])), { c: 'pink', w: 3.5, o: at(5) * w }); }
    tile(g, C, [0, 0, 0], [1.2, 0, 0], [0, 1.2, 0], { c: 'blue', o: plane });
    row(g, 0, plane ? t`z^2 = 0` : t`x^2 + y^2 - z^2 = ${n2(c)}`, 1, crit > 0.5 ? 'red' : 'blue'); row(g, 1, t`\nabla f(0, 0, 0) = 0`, only(at, 2), 'red'); row(g, 1, t`f_z(p) \ne 0`, only(at, 3), 'yellow'); row(g, 1, t`z = h(x, y) \text{ near } p`, only(at, 4), 'green'); row(g, 1, t`(-h_u, -h_v, 1) \ne 0`, only(at, 5), 'pink'); row(g, 1, t`\nabla f = 0 \text{ everywhere on it}`, plane, 'yellow'); word(g, c > 0.01 ? 'one piece' : c < -0.01 ? 'two pieces' : 'a double cone', 384, 253, { align: 'right', c: 'soft', o: Math.max(end, 1 - at(2)) });
  } },
  '2.2': { title: 'All velocities at a point fill a plane', beats: [
    { say: t`Walk through the point $p$ along a path in the surface. The velocity at $p$ is an arrow that touches the surface.`, move: 4 },
    { say: 'Take other paths through the same point, in every direction and with every speed.', move: 4 },
    { say: t`In a patch such a path is $\sigma(u(t), v(t))$. The chain rule gives the velocity $u'\sigma_u + v'\sigma_v$.` },
    { say: t`So all velocities lie in the plane spanned by $\sigma_u$ and $\sigma_v$. And each combination $a\sigma_u + b\sigma_v$ occurs: walk along $(u_0 + at, v_0 + bt)$.` },
    { say: 'Another patch has other coordinate arrows. The velocities know nothing of patches, so the plane is the same. It is the tangent plane.' },
    { say: t`The unit normal is $N = \frac{\sigma_u \times \sigma_v}{|\sigma_u \times \sigma_v|}$, perpendicular to all of them.` },
    { say: 'Move the point. Where is the tangent plane horizontal?' },
  ], controls: [slider('x', t`$x$`, -0.9, 0.9, 0.02, 0.4, n2), slider('y', t`$y$`, -0.9, 0.9, 0.02, -0.3, n2)],
  draw(g, at, v) {
    const end = at(6), C = cam(-28, 26, { at: [200, 142], k: 98 }), p2 = end ? [v.x, v.y] : [0.45, -0.35], S = (x, y) => [x, y, hill(x, y)], p = S(...p2), a = [1, 0, hx(...p2)], b = [0, 1, hy(...p2)], N = unit(cross(a, b));
    skin(g, C, S, [-1.25, 1.25], [-1.25, 1.25], { n: 14, m: 14, fill: 0.55, c: 'blue', o: 0.9 });
    const way = (th, c, o, up = 1) => { const f = (s) => S(p2[0] + s * Math.cos(th) - 0.35 * s * s * Math.sin(th), p2[1] + s * Math.sin(th) + 0.35 * s * s * Math.cos(th)); line3(g, C, range(25, (i) => f(-0.55 + (i * 1.1) / 24)), { c, w: 2.5, o, upto: up }); }, vel = (th, r = 0.6) => add(by(r * Math.cos(th), a), by(r * Math.sin(th), b));
    const o1 = 1 - end; if (o1 > 0) { way(0.5, 'ink', o1 * (1 - at(2) * 0.7), during(at(0), 0, 0.7)); arrow3(g, C, p, vel(0.5), { c: 'yellow', w: 3.5, o: o1 * during(at(0), 0.6, 1) }); for (let i = 1; i < 8; i++) { const w = each(at(1), i - 1, 7) * o1, th = 0.5 + (i * TAU) / 8; if (w > 0) { way(th, 'ink', w * (1 - at(2)) * 0.6); arrow3(g, C, p, vel(th, 0.45 + 0.2 * (i % 3)), { c: 'yellow', w: 2.5, o: w * (1 - 0.75 * at(2)) }); } } }
    tile(g, C, p, by(0.62, unit(a)), by(0.62, unit(b)), { o: Math.max(at(3), end) }); const two = Math.max(at(2) * (1 - at(4)), 0); arrow3(g, C, p, by(0.6, a), { c: 'green', w: 3.5, o: two }); arrow3(g, C, p, by(0.6, b), { c: 'pink', w: 3.5, o: two }); const alt = only(at, 4); arrow3(g, C, p, vel(0.7, 0.62), { c: 'red', w: 3.5, o: alt }); arrow3(g, C, p, vel(2.0, 0.5), { c: 'red', w: 3.5, o: alt });
    arrow3(g, C, p, by(0.6, N), { c: 'ink', w: 3.5, o: Math.max(at(5), end) }); if (at(5) > 0) tex3(g, C, 'N', add(p, by(0.74, N)), { o: at(5) }); dot3(g, C, p, { c: 'ink', r: 4.5 });
    const flatNow = Math.hypot(a[2], b[2]); row(g, 0, t`\text{velocity} = u'\sigma_u + v'\sigma_v`, only(at, 2, 3), 'yellow'); row(g, 1, t`T_pS = \text{span}(\sigma_u, \sigma_v)`, only(at, 3, 4), 'yellow'); row(g, 0, t`\text{new patch, new arrows, same plane}`, alt, 'red'); row(g, 0, t`N \perp \sigma_u,\ N \perp \sigma_v`, only(at, 5)); row(g, 0, t`N = (${N.map((x) => n2(x)).join(',\\ ')})`, end, flatNow < 0.06 ? 'green' : 'ink'); row(g, 1, t`\text{slope of the plane: } ${n2(flatNow)}`, end, flatNow < 0.06 ? 'green' : 'yellow');
  } },
  '2.3': { title: 'A normal that comes back upside down', beats: [
    { say: 'At every point of a surface there are two unit normals. Pick one on this band, and carry it along so that it never jumps.', move: 6 },
    { say: 'On a plain ring it comes back as it left. A continuous choice exists, and the surface is called orientable.' },
    { say: 'Now give the strip half a twist before its ends are joined. Carry the normal again.', move: 6 },
    { say: t`One lap, the same point, and the arrow points the other way. In formulas $n(2\pi) = -n(0)$, since the angle $\frac\theta2$ gains half a turn.` },
    { say: t`Could a cleverer choice $N$ work? $N = \pm n$, and the sign can not jump, so it stays the same all the way round.` },
    { say: t`Then $N$ would be both $n(0)$ and $-n(0)$ at one point. So this Möbius band has no continuous normal: it has only one side.` },
    { say: 'Choose the number of half twists, and carry the arrow round. When does it come back unchanged?' },
  ], controls: [slider('k', 'half twists', 0, 4, 1, 1, n0), slider('s', 'way round', 0, 1, 0.01, 1, n2)],
  draw(g, at, v) {
    const end = at(6), k = end > 0.5 ? v.k : at(2) > 0 ? during(at(2), 0, 0.25) : 0, C = cam(20, 32, { at: [200, 112], k: 104 }), f = band(k), s = end > 0.5 ? v.s : at(3) > 0 ? 1 : at(2) > 0 ? during(at(2), 0.3, 1) : at(1) > 0 ? 1 : at(0), th = s * TAU;
    skin(g, C, f, [0, TAU], [-1, 1], { n: 44, m: 3, c: 'blue', fill: 0.75, line: 1 });
    for (let i = 0; i <= 16 * s; i++) { const a = (i * TAU) / 16; arrow3(g, C, f(a, 0), by(0.34, up(k, a)), { c: 'yellow', w: 1.6, o: 0.45 }); }
    arrow3(g, C, f(0, 0), by(0.42, up(k, 0)), { c: 'green', w: 3.5 }); arrow3(g, C, f(th, 0), by(0.42, up(k, th)), { c: s > 0.995 && Math.round(k) % 2 ? 'red' : 'yellow', w: 4 }); dot3(g, C, f(th, 0), { c: 'ink', r: 4.5 });
    row(g, 0, t`n(2\pi) = n(0)`, only(at, 1), 'green'); row(g, 0, t`n(2\pi) = -n(0)`, at(3) * (1 - at(4)), 'red'); row(g, 0, t`N = \pm n,\ \text{one sign all the way}`, only(at, 4, 5), 'yellow'); row(g, 1, t`N = n(0) \text{ and } N = -n(0)`, only(at, 5), 'red'); row(g, 0, t`\text{angle turned: } ${Math.round(k * 180 * s)}^\circ`, end, 'yellow'); word(g, s > 0.995 ? (Math.round(k) % 2 ? 'comes back reversed' : 'comes back unchanged') : '', 384, 253, { align: 'right', c: Math.round(k) % 2 ? 'red' : 'green', o: end });
  } },
  '2.4': { title: 'Three numbers that measure everything', beats: [
    { say: t`Someone lives in the surface and can only use the coordinates $u, v$. How do they find a real length?` },
    { say: t`A small step $(du, dv)$ is the arrow $du\,\sigma_u + dv\,\sigma_v$. Its length squared is a dot product, so multiply out.` },
    { say: t`Three numbers appear: $E = \sigma_u \cdot \sigma_u$, $F = \sigma_u \cdot \sigma_v$, $G = \sigma_v \cdot \sigma_v$. Together they are the first fundamental form.` },
    { say: t`Lengths of curves: add up $\sqrt{E\,u'^2 + 2F\,u'v' + G\,v'^2}$. Angles come from the same three numbers.` },
    { say: t`Area: the parallelogram has area $|\sigma_u||\sigma_v|\sin\alpha$. Its square is $EG(1 - \cos^2\alpha) = EG - F^2$.` },
    { say: t`So the area of a region is $\iint \sqrt{EG - F^2}\,du\,dv$. In another patch the Jacobian of the change makes up for the new grid, and the area is the same.`, move: 4 },
    { say: t`Pull the arrows. The area is 0 when they are parallel, and largest when $F = 0$.` },
  ], controls: [slider('a', 'angle', 10, 170, 1, 60, (x) => `${Math.round(x)}°`), slider('b', 'length', 0.4, 1.4, 0.02, 1, n2)],
  draw(g, at, v) {
    const end = at(6), al = mix(58, v.a, end) * RAD, l = mix(1, v.b, end), a = [1.3, 0], b = dir(al, l), F = dot(a, b), E = dot(a, a), G = dot(b, b), big = 1 - at(5) * (1 - end), C = cam(-28, 28, { at: [200, 140], k: 92 }), S = (x, y) => [x, y, hill(x, y)];
    const sw = Math.max(1 - during(at(1), 0, 0.5), at(5)) * (1 - end); if (sw > 0) { skin(g, C, S, [-1.25, 1.25], [-1.25, 1.25], { n: 14, m: 14, fill: 0.6, o: sw, c: at(5) > 0 ? (x, y) => ((x + 1.25) / 2.5 + (y + 1.25) / 2.5 < 2 * at(5) ? 'yellow' : 'blue') : 'blue' }); const w = 1 - at(1); if (w > 0) { line3(g, C, range(30, (i) => { const s = -1 + i / 14.5; return S(s, 0.6 * Math.sin(2 * s)); }), { c: 'yellow', w: 3.5, o: w, upto: at(0) }); } }
    const q = Math.max(during(at(1), 0.4, 1) * big, end); if (q > 0) flat(g, [0.75, 0.42], Math.max(0.98, (1 - b[0]) / 1.9, b[1] - 0.17), () => { const st = [0.85, 0.7]; g.poly([[0, 0], a, add(a, b), b], { c: 'yellow', fill: 0.22 * Math.max(at(4), end), w: 1, o: q }); g.arrow([0, 0], a, { c: 'green', w: 4, o: q }); g.arrow([0, 0], b, { c: 'pink', w: 4, o: q }); const s = only(at, 1, 3) * q; if (s > 0) { const p = add(by(st[0], a), by(st[1], b)); g.line([by(st[0], a), p], { c: 'soft', dash: true, w: 1.5, o: s }); g.arrow([0, 0], p, { c: 'yellow', w: 4, o: s }); } g.dot([0, 0], { c: 'ink', r: 4.5, o: q }); g.tex(t`\sigma_u`, [1.42, -0.1], { size: 17, c: 'green', o: q }); g.tex(t`\sigma_v`, add(b, by(0.17, unit(b))), { size: 17, c: 'pink', o: q }); g.line(range(20, (i) => dir((al * i) / 19, 0.2)), { c: 'soft', w: 2, o: q * Math.max(at(4), end) }); });
    row(g, 0, t`|du\,\sigma_u + dv\,\sigma_v|^2`, only(at, 1), 'yellow'); row(g, 0, t`E\,du^2 + 2F\,du\,dv + G\,dv^2`, only(at, 2, 3), 'yellow'); row(g, 1, t`E = ${n2(E)}, \quad F = ${n2(F)}, \quad G = ${n2(G)}`, at(2) * (1 - at(5)) + end); row(g, 2, t`\text{length} = \int \sqrt{E u'^2 + 2F u'v' + G v'^2}\,dt`, only(at, 3), 'green'); row(g, 0, t`\text{area}^2 = EG\sin^2\alpha = EG - F^2`, only(at, 4), 'yellow'); row(g, 0, t`\text{area} = \iint \sqrt{EG - F^2}\,du\,dv`, only(at, 5), 'yellow'); row(g, 0, t`\sqrt{EG - F^2} = ${n2(Math.sqrt(Math.max(0, E * G - F * F)))}`, end, 'yellow');
  } },
  '2.5': { title: 'Unrolling without stretching', beats: [
    { say: 'Roll up a sheet of paper. The paper does not stretch, so every line drawn on it keeps its length.', move: 5 },
    { say: t`For the cylinder $(\cos u, \sin u, v)$ we get $E = 1$, $F = 0$, $G = 1$, the same as for the flat sheet.` },
    { say: t`Equal $E, F, G$ means equal speeds for matching curves, so equal lengths. Such a map is an isometry.` },
    { say: t`Conversely, equal lengths for all curves force equal $E, F, G$: try steps along $u$, along $v$, and along the diagonal, which shows $F$.` },
    { say: 'So a shortest path is easy: draw a straight line on the sheet, and roll up.', move: 4 },
    { say: 'A cone unrolls too, into a sector of a disc. The slant length becomes the radius of the sector.', move: 5 },
    { say: 'Roll and unroll the cone. The yellow rim and the green edges keep their lengths all the way.' },
  ], controls: [slider('s', 'rolled', 0, 1, 0.01, 0.5, n2)],
  draw(g, at, v) {
    const end = at(6), cone = at(5), C = cam(18, 20, { at: [200, 112], k: 62 }), W = PI, r = mix(at(0), 1, Math.max(at(1), 0));
    if (cone < 1) { const o = 1 - cone, f = (u, z) => { const k = Math.max(1e-3, r), a = u * k; return [Math.sin(a) / k, -(1 - Math.cos(a)) / k * -1 - 0 + (r > 0 ? -1 * 0 : 0), z]; }, back = (u, z) => { const p = f(u, z); return [p[0], p[1] - r, p[2]]; }; wire(g, C, back, [-W, W], [-1.1, 1.1], { n: 16, m: 6, k: 40, c: 'blue', o: o * 0.8 }); const word1 = Math.max(1 - at(1), only(at, 4)); line3(g, C, range(40, (i) => back(-W * 0.8 + (W * 1.6 * i) / 39, -0.9 + (1.8 * i) / 39)), { c: 'yellow', w: 3.5, o: o * (at(4) > 0 ? 1 : word1), upto: at(4) > 0 ? at(4) : 1 }); const s = only(at, 3) * o; if (s > 0) { const p = [0.2, -0.3], k = 0.7; [[1, 0, 'green'], [0, 1, 'pink'], [1, 1, 'yellow']].forEach(([a, b, c], i) => line3(g, C, range(12, (j) => back(p[0] + (k * a * j) / 11, p[1] + (k * b * j) / 11)), { c, w: 4, o: s * each(at(3), i, 3) })); } }
    if (cone > 0) { const R = 2.3, sl = 0.42, roll = mix(1 - during(cone, 0.35, 1), v.s, end), sn = mix(1, sl, roll), th = sl / sn, tip = [0, 0, mix(0.2, 0.95, roll)], f = (u, l) => { const a = u * th, h = Math.sqrt(1 - sn * sn); return [tip[0] + l * sn * Math.sin(a), tip[1] - l * sn * Math.cos(a), tip[2] - l * h]; }, D = cam(18, mix(75, 22, roll), { at: [200, mix(40, 100, roll)], k: 70 }), o = during(cone, 0, 0.3); wire(g, D, f, [-PI, PI], [0.02, R], { n: 14, m: 5, k: 40, c: 'blue', o: o * 0.8 }); line3(g, D, range(40, (i) => f(-PI + (TAU * i) / 39, R)), { c: 'yellow', w: 3.5, o }); line3(g, D, [f(-PI, 0), f(-PI, R)], { c: 'green', w: 3.5, o }); line3(g, D, [f(PI, 0), f(PI, R)], { c: 'green', w: 3.5, o }); }
    row(g, 0, t`E = 1, \quad F = 0, \quad G = 1`, at(1) * (1 - at(4))); row(g, 1, t`\text{same } E, F, G \iff \text{same lengths}`, only(at, 2, 3), 'yellow'); row(g, 0, t`\text{straight on the sheet} \to \text{shortest}`, only(at, 4), 'yellow'); row(g, 0, t`\text{rim} = 2\pi \cdot \text{radius} = \text{angle} \cdot \text{slant}`, at(5), 'yellow'); row(g, 1, t`\text{angle of the sector: } ${Math.round(360 * 0.42)}^\circ`, at(5), 'green');
  } },
  '2.6': { title: 'Equal lengths, different shapes', beats: [
    { say: t`This is the helicoid, a spiral ramp. Watch it bend into a catenoid, the curve $x = \cosh z$ turned about an axis.`, move: 7 },
    { say: t`Compute. For the catenoid $E = G = \cosh^2 v$ and $F = 0$: the circle has radius $\cosh v$, and $1 + \sinh^2 v = \cosh^2 v$.` },
    { say: t`For the ramp $E = w^2 + 1$, $G = 1$. Measure the ramp by $s$ with $w = \sinh s$: both become $\cosh^2 s$.` },
    { say: 'The same three functions, so no line on the surface changed its length. Yet the ramp contains straight lines and the catenoid has none.' },
    { say: 'Now Archimedes. Push each point of the sphere straight out from the axis, on to the cylinder round it.', move: 5 },
    { say: t`Near a pole circles stretch by $\frac{1}{\sqrt{1 - z^2}}$, and slopes shrink by exactly that factor. Then $EG - F^2 = 1$ for both. A map that keeps all areas is called area-preserving.` },
    { say: t`So areas agree, while lengths do not. The sphere has the area of the cylinder, $4\pi R^2$, and a band of height $h$ has area $2\pi Rh$ wherever it is.` },
    { say: 'Slide the band. Its area does not change.' },
  ], controls: [slider('z', 'height', -0.75, 0.75, 0.01, 0.3, n2)],
  draw(g, at, v) {
    const end = at(7), arch = at(4);
    if (arch < 1) { const C = cam(20, 26, { at: [200, 110], k: 34 }), s = Math.max(during(at(0), 0.15, 1), 0) * (1 - 0 * at(3)), S = bend(at(3) > 0 ? 0.5 + 0.5 * Math.cos(at(3) * TAU) : s), f = (u, w) => { const p = S(u, w); return p; }; skin(g, C, f, [-PI, PI], [-1.5, 1.5], { n: 30, m: 10, c: (u, w) => (Math.abs(w) < 0.31 ? 'yellow' : 'blue'), o: 1 - arch }); }
    if (arch > 0) { const C = cam(20, 14, { at: [200, 108], k: 80 }), z = end ? v.z : 0.55, m = during(arch, 0.3, 1), F = (o) => (a, h) => { const r = mix(Math.sqrt(Math.max(0, 1 - h * h)), 1, o); return [r * Math.cos(a), r * Math.sin(a), h]; }, bandAt = Math.max(at(5), end); globe(g, C, { o: arch, p: 7 }); wire(g, C, F(1), [0, TAU], [-1, 1], { n: 12, m: 2, k: 30, c: 'soft', o: arch * 0.6 }); if (bandAt < 1 || 1) { const h = at(5) > 0 ? 0.12 : 0.12, lo = z - h, hi = z + h; for (const q of [0, at(4) >= 1 ? 1 : m]) skin(g, C, F(q), [PI * 0.62, PI * 1.62 + PI * 0], [lo, hi], { n: 16, m: 2, c: q ? 'pink' : 'yellow', o: arch * 0.95, line: 0 }); for (let i = 0; i < 5; i++) { const a = PI * (0.75 + i * 0.18); arrow3(g, C, F(0)(a, z), sub(F(1)(a, z), F(0)(a, z)), { c: 'ink', w: 1.8, o: arch, upto: m }); } } }
    row(g, 0, t`\text{catenoid: } E = G = \cosh^2 v,\ F = 0`, at(1) * (1 - at(4)), 'yellow'); row(g, 1, t`\text{ramp: } E = w^2 + 1,\ G = 1`, at(2) * (1 - at(4)), 'green'); row(g, 2, t`w = \sinh s:\ E = G = \cosh^2 s`, at(2) * (1 - at(4)), 'green'); row(g, 0, t`E = 1 - z^2, \quad G = \frac{1}{1 - z^2}`, only(at, 5), 'yellow'); row(g, 2, t`EG - F^2 = 1`, only(at, 5), 'green'); row(g, 0, t`\text{area of a band} = 2\pi R h`, at(6), 'yellow'); const z = v.z; row(g, 1, t`\text{lengths round: } \times\,${n2(1 / Math.sqrt(1 - z * z))}, \quad \text{up: } \times\,${n2(Math.sqrt(1 - z * z))}`, end, 'pink');
  } },
  '2.7': { title: 'Every map of the world gives something up', beats: [
    { say: t`Longitude and latitude used as plain coordinates. Near the poles everything is too wide: a circle at latitude $\varphi$ is stretched by $\frac{1}{\cos\varphi}$.`, move: 4 },
    { say: t`Mercator's idea: stretch upwards by the same factor $\frac{1}{\cos\varphi}$. Then small shapes are right, only too large. All angles are kept: such a map is called conformal.`, move: 4 },
    { say: 'A ship that keeps one compass course cuts all meridians at one angle. Here that is a straight line.', move: 4 },
    { say: t`On the globe it winds round the pole for ever. Still its length is finite: if it makes the angle $\beta$ with the meridians, a climb of $R\,d\varphi$ costs $\frac{R\,d\varphi}{\cos\beta}$.`, move: 4 },
    { say: t`Archimedes gives another map: use the height $\sin\varphi$. Areas are right and shapes are squashed.`, move: 4 },
    { say: t`Light from the north pole through the globe on to a plane is stereographic projection. It is conformal too: $E = G = \frac{4}{(1 + u^2 + v^2)^2}$, $F = 0$.`, move: 4 },
    { say: 'Can one map keep all lengths? The next chapter shows that none can. Compare the two circles, which are equal on the globe.' },
  ], controls: [slider('p', 'latitude', 0, 70, 1, 50, (x) => `${Math.round(x)}°`), slider('m', 'map', 0, 1, 0.01, 0, n2)],
  draw(g, at, v) {
    const end = at(6), y0 = (b) => b, y1 = (b) => Math.log(Math.tan(PI / 4 + b / 2)), y2 = (b) => Math.sin(b) * 1.35, eq = at(4), Y = (b) => (end ? mix(y1(b), y2(b), v.m) : mix(mix(y0(b), y1(b), at(1)), y2(b), eq)), ste = only(at, 5), on3 = only(at, 3), map = Math.max(0, 1 - ste - on3);
    if (map > 0) { const P = ([a, b]) => [200 + a * 54, 109 - clamp(Y(b), -1.78, 1.78) * 54]; hud(g); for (let i = -6; i <= 6; i++) g.line([P([(i * PI) / 6, -1.4]), P([(i * PI) / 6, 1.4])], { c: 'soft', w: 1, o: map * 0.5 }); for (let i = -5; i <= 5; i++) g.line([P([-PI, (i * 15 * RAD)]), P([PI, i * 15 * RAD])], { c: 'soft', w: 1, o: map * 0.5 }); lands.forEach((L) => g.poly(L.map(P), { c: 'blue', fill: 0.4, w: 1.5, o: map })); const ring = (a0, b0, c) => { const r = 0.16, z = ball(a0, PI / 2 - b0), e = [-Math.sin(a0), Math.cos(a0), 0], n = cross(z, e); g.poly(range(28, (i) => { const q = add(by(Math.cos(r), z), by(Math.sin(r), add(by(Math.cos((i * TAU) / 28), e), by(Math.sin((i * TAU) / 28), n)))); return P([Math.atan2(q[1], q[0]), Math.asin(clamp(q[2], -1, 1))]); }), { c, fill: 0.35, w: 2, o: map }); }; ring(-0.45, 0, 'green'); ring(-0.45, mix(55 * during(at(0), 0.2, 1), v.p, end) * RAD, 'red'); const sh = only(at, 2); if (sh > 0) { const k = 1.35, p = [-2.4, -0.7]; g.line(range(30, (i) => { const s = (i / 29) * 1.9, yy = y1(p[1]) + s, b = 2 * Math.atan(Math.exp(yy)) - PI / 2; return P([p[0] + k * s, b]); }), { c: 'yellow', w: 4, o: sh, upto: at(2) }); } }
    if (on3 > 0) { const C = cam(-60, 42, { at: [200, 109], k: 88 }); globe(g, C, { o: on3, m: 6 }); lands.forEach((L) => line3(g, C, closed(L).map(([a, b]) => ball(a, PI / 2 - b)), { c: 'blue', w: 2, o: on3, ball: true })); line3(g, C, range(220, (i) => { const b = -0.7 + (i / 219) * 2.255; return ball(-2.4 + 1.35 * (y1(b) - y1(-0.7)), PI / 2 - b); }), { c: 'yellow', w: 3.5, ball: true, o: on3, upto: at(3) }); }
    if (ste > 0) { const C = cam(20, 20, { at: [200, 92], k: 62 }); tile(g, C, [0, 0, 0], [2.5, 0, 0], [0, 1.9, 0], { c: 'soft', fill: 0.1, o: ste }); globe(g, C, { o: ste }); const n = [0, 0, 1], a0 = -2.1; const r = 0.3, z = ball(a0, 2.0), e = [-Math.sin(a0), Math.cos(a0), 0], k = cross(z, e), pts = range(29, (i) => add(by(Math.cos(r), z), by(Math.sin(r), add(by(Math.cos((i * TAU) / 28), e), by(Math.sin((i * TAU) / 28), k))))), z2 = ball(a0, 1.05), k2 = cross(z2, e), up2 = range(29, (i) => add(by(Math.cos(r), z2), by(Math.sin(r), add(by(Math.cos((i * TAU) / 28), e), by(Math.sin((i * TAU) / 28), k2))))), st = ([x, y, w]) => [x / (1 - w), y / (1 - w), 0]; for (const [q, c] of [[pts, 'green'], [up2, 'red']]) { for (let i = 0; i < 28; i += 7) line3(g, C, [n, st(q[i]), q[i]], { c, w: 1, o: ste * 0.6, upto: at(5) }); poly3(g, C, q, { c, fill: 0.4, w: 2, o: ste }); poly3(g, C, q.map(st), { c, fill: 0.4, w: 2, o: ste * during(at(5), 0.5, 1) }); } dot3(g, C, n, { c: 'ink', r: 4.5, o: ste }); }
    row(g, 0, t`x = \text{longitude}, \quad y = \varphi`, 1 - at(1), 'soft'); row(g, 0, t`dy = \frac{d\varphi}{\cos\varphi}: \text{ angles kept}`, only(at, 1), 'yellow'); row(g, 0, t`\text{one course} = \text{one straight line}`, only(at, 2), 'yellow'); row(g, 0, t`\text{length} = \frac{R\,\Delta\varphi}{\cos\beta}`, on3, 'yellow'); row(g, 0, t`y = \sin\varphi: \text{ areas kept}`, only(at, 4), 'yellow'); row(g, 0, t`E = G = \frac{4}{(1 + u^2 + v^2)^2}, \quad F = 0`, ste, 'yellow'); const c = Math.cos(v.p * RAD); row(g, 0, t`\text{wide} \times ${n2(1 / c)}, \quad \text{high} \times ${n2(mix(1 / c, 1.35 * c, v.m))}`, end, 'red'); word(g, v.m < 0.01 ? 'Mercator: right shape' : v.m > 0.99 ? 'equal areas' : 'in between', 384, 278, { align: 'right', c: 'soft', o: end });
  } },
  '2.8': { title: 'Two patches always fit smoothly', beats: [
    { say: t`Two patches $\sigma$ and $\tau$ cover the same piece of surface. Going from one sheet to the other is $\tau^{-1} \circ \sigma$. Is it smooth?`, move: 4 },
    { say: t`$\tau^{-1}$ lives only on a thin surface in space. There is no open set of space round it, so what would its derivative be?` },
    { say: t`Give the patch some thickness: $\phi(u, v, w) = \tau(u, v) + (0, 0, w)$. A slab goes to a slab.`, move: 4 },
    { say: t`Where the surface is not vertical, $\phi$ has a nonzero Jacobian determinant. The inverse function theorem makes $\phi^{-1}$ smooth in a piece of space.` },
    { say: t`On the surface $w = 0$, so there $\phi^{-1}$ gives $(\tau^{-1}, 0)$. So $\tau^{-1} \circ \sigma$ is $\phi^{-1} \circ \sigma$ without its last 0: smooth.` },
    { say: 'This is why calculus on a surface does not depend on the patch. It is also the rule that the abstract manifolds of chapter 4 will start from.' },
    { say: 'Move the point on the left sheet, and watch it on the right one.' },
  ], controls: [slider('u', t`$u$`, -0.9, 0.9, 0.02, 0.4, n2), slider('v', t`$v$`, -0.9, 0.9, 0.02, 0.3, n2)],
  draw(g, at, v) {
    const end = at(6), C = cam(-28, 26, { at: [200, 84], k: 58 }), S = (x, y, w = 0) => [x, y, hill(x, y) + w], th = at(2) * (1 - at(5)), p = end ? [v.u, v.v] : [mix(-0.7, 0.45, during(at(0), 0.2, 1)), mix(-0.3, 0.35, during(at(0), 0.2, 1))];
    if (th > 0) { for (const s of [-1, 1]) wire(g, C, (x, y) => S(x, y, s * 0.35 * th), [-0.7, 0.7], [-0.7, 0.7], { n: 6, m: 6, k: 12, c: 'green', o: 0.7 * th }); for (const a of [-0.7, 0.7]) for (const b of [-0.7, 0.7]) line3(g, C, [S(a, b, -0.35 * th), S(a, b, 0.35 * th)], { c: 'green', w: 2, o: th }); }
    skin(g, C, S, [-1.2, 1.2], [-1.2, 1.2], { n: 12, m: 12, fill: 0.55, o: 0.85 }); dot3(g, C, S(...p), { c: 'yellow', r: 5 });
    const L = ([x, y]) => [62 + x * 38, 158 - y * 38], q0 = (x, y) => [0.8 * x - 0.5 * y + 0.18 * y * y, 0.5 * x + 0.75 * y - 0.15 * x * x], R = ([x, y]) => { const q = q0(x, y); return [338 + q[0] * 38, 158 - q[1] * 38]; }; hud(g);
    for (let i = -4; i <= 4; i++) { const s = (i / 4) * 0.95; g.line([L([s, -0.95]), L([s, 0.95])], { c: 'pink', w: 1 }); g.line([L([-0.95, s]), L([0.95, s])], { c: 'pink', w: 1 }); g.line(range(14, (j) => R([s, -0.95 + (1.9 * j) / 13])), { c: 'pink', w: 1, o: 0.8 }); g.line(range(14, (j) => R([-0.95 + (1.9 * j) / 13, s])), { c: 'pink', w: 1, o: 0.8 }); g.line([[338 + s * 42, 118], [338 + s * 42, 198]], { c: 'green', w: 1, o: 0.35 }); g.line([[298, 158 - s * 42], [378, 158 - s * 42]], { c: 'green', w: 1, o: 0.35 }); }
    g.dot(L(p), { c: 'yellow', r: 5 }); g.dot(R(p), { c: 'yellow', r: 5 }); g.arrow([92, 108], [140, 84], { c: 'ink', w: 2 }); g.tex(t`\sigma`, [108, 84], { size: 17 }); g.arrow([310, 108], [262, 84], { c: 'ink', w: 2 }); g.tex(t`\tau`, [294, 84], { size: 17 }); g.arrow([112, 176], [288, 176], { c: 'yellow', w: 2.5, o: 0.9 }); g.tex(t`\tau^{-1} \circ \sigma`, [200, 194], { size: 16, c: 'yellow' });
    row(g, 0, t`\text{derivative of } \tau^{-1}\ ?`, only(at, 1), 'red'); row(g, 0, t`\phi(u, v, w) = \tau(u, v) + (0, 0, w)`, only(at, 2, 4), 'green'); row(g, 1, t`\det D\phi = x_u y_v - x_v y_u \ne 0`, only(at, 3, 4), 'yellow'); row(g, 2, t`\phi^{-1} \circ \sigma = (\tau^{-1} \circ \sigma,\ 0)`, only(at, 4), 'yellow'); row(g, 0, t`\text{changes of parameters are smooth}`, only(at, 5), 'yellow'); const q = q0(...p); row(g, 0, t`(${n2(p[0])},\ ${n2(p[1])}) \to (${n2(q[0])},\ ${n2(q[1])})`, end, 'yellow');
  } },
};
void len; void m1; void n1; void only; void rowR; void torus; void clamp; void arc;
