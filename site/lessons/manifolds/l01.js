// Chapter 1: curves.
import { PI, TAU, add, arrow3, ball, by, cam, clamp, cross, dir, dot, dot3, during, each, flat, globe, hud, len, lerp, line3, m1, math, mix, n0, n1, n2, only, path, pic, range, row, rowC, rowR, slider, sub, t, tex3, unit, word } from './lib.js';

const O = [0, 0], along = (f, a, b, n = 120) => range(n + 1, (i) => f(a + ((b - a) * i) / n));
const ell = (a, b) => (x) => [a * Math.cos(x), b * Math.sin(x)];
/** Centre and radius of curvature of the ellipse. */
const hug = (a, b, x) => { const v = [-a * Math.sin(x), b * Math.cos(x)], l = len(v), R = l ** 3 / (a * b), p = [a * Math.cos(x), b * Math.sin(x)]; return { p, v, R, c: [p[0] - (v[1] / l) * R, p[1] + (v[0] / l) * R] }; };
/** Walk with a steering function; points with their angle. */
const steer = (k, L, n = 200, s0 = 0, start = [0, 0, 0]) => { const out = [start]; let [x, y, a] = start; const h = L / n; for (let i = 0; i < n; i++) { const m = a + (h / 2) * k(s0 + (i + 0.25) * h); x += h * Math.cos(m); y += h * Math.sin(m); a += h * k(s0 + (i + 0.5) * h); out.push([x, y, a]); } return out; };
const helix = (a, b) => (s) => { const c = Math.hypot(a, b), x = s / c; return { p: [a * Math.cos(x), a * Math.sin(x), b * x], T: by(1 / c, [-a * Math.sin(x), a * Math.cos(x), b]), N: [-Math.cos(x), -Math.sin(x), 0], B: by(1 / c, [b * Math.sin(x), -b * Math.cos(x), a]) }; };
const knot = (x) => [(2 + Math.cos(3 * x)) * Math.cos(2 * x), (2 + Math.cos(3 * x)) * Math.sin(2 * x), 1.1 * Math.sin(3 * x)];

export default {
  '1': { title: 'A smooth motion with a sharp corner', beats: [
    { say: t`A point moves along $(t^2, t^3)$. Both coordinates are smooth functions of time, yet the path has a sharp corner.`, move: 4 },
    { say: t`Watch the velocity $(2t, 3t^2)$. It shrinks to 0 exactly at the corner, and then grows again in a new direction.`, move: 4 },
    { say: 'That is how a smooth motion makes a corner: the point stops, and a point at rest may leave in any direction.' },
    { say: t`So demand that the velocity is never 0. Such a curve is called regular, and near each time it has a tangent line.` },
    { say: 'A wheel rolls along a road. A pen on the rim stops for a moment each time it touches the road: a cusp.', move: 4 },
    { say: 'With the pen nearer to the centre the velocity never vanishes, and the cusp opens into a smooth dip.' },
    { say: 'Move the pen in and out. On which side of the rim does the path get loops?' },
  ], controls: [slider('d', 'pen', 0.2, 1.8, 0.05, 1.4), slider('x', 'roll', 0, 4, 0.02, 2.6, n1)],
  draw(g, at, v) {
    const end = at(6), one = 1 - at(4), f = (x) => [x * x, x ** 3], x = mix(-1.1, 0.95, at(1) > 0 ? at(1) : at(0));
    if (one > 0) flat(g, [0.7, 0], 1.45, () => { g.axes({ o: 0.3 * one }); g.line(along(f, -1.1, at(1) > 0 ? 0.95 : x), { c: 'blue', w: 3, o: one }); const s = at(3) > 0 ? mix(0.95, 0.7, at(3)) : x, p = f(s), w = [2 * s, 3 * s * s]; g.arrow(p, add(p, by(0.19, w)), { c: 'yellow', w: 3.5, o: one }); g.dot(p, { c: 'ink', r: 5, o: one }); g.dot(O, { c: 'red', r: 8, ring: true, o: one * at(2) }); g.line([add(p, by(-0.5, w)), add(p, by(0.6, w))], { c: 'soft', dash: true, w: 1.5, o: one * at(3) }); });
    row(g, 0, t`|\gamma'(t)| = |t|\sqrt{4 + 9t^2} = ${n2(Math.abs(x) * Math.sqrt(4 + 9 * x * x))}`, at(1) * (1 - at(3)), 'yellow'); row(g, 1, t`\gamma'(0) = (0, 0)`, only(at, 2), 'red'); row(g, 0, t`\text{regular: } \gamma'(t) \ne 0 \text{ for every } t`, only(at, 3), 'yellow');
    const w = at(4); if (w > 0) { const d = mix(mix(1, 0.55, at(5)), v.d, end), r = mix(mix(9.5, 9.5, at(5)) * (at(5) > 0 ? 1 : w), v.x * PI, end), c = (a) => [a - d * Math.sin(a), 1 - d * Math.cos(a)]; pic(g, [-0.8, 13.3, -1.1, 6.4], () => { g.line([[-2, 0], [14, 0]], { c: 'soft', w: 1.5, o: w }); g.line(along(c, 0, r, 260), { c: 'blue', w: 3, o: w }); g.circle([r, 1], 1, { c: 'soft', w: 1.5, o: w }); g.line([[r, 1], c(r)], { c: 'soft', w: 1.5, o: w }); g.dot(c(r), { c: 'yellow', r: 5, o: w }); const u = [1 - d * Math.cos(r), d * Math.sin(r)]; g.arrow(c(r), add(c(r), by(1.1, u)), { c: 'yellow', w: 3, o: w }); }); row(g, 0, t`\text{smallest speed} = |1 - ${n2(d)}| = ${n2(Math.abs(1 - d))}`, w, Math.abs(1 - d) < 0.01 ? 'red' : 'yellow'); word(g, d > 1.01 ? 'loops' : d < 0.99 ? 'no stop' : 'cusps', 384, 253, { align: 'right', c: 'soft', o: end }); }
  } },
  '1.1': { title: 'What the length of a curve is', beats: [
    { say: 'How long is a bent curve? Only straight pieces can be measured directly, so put points on it and join them.' },
    { say: 'Each side is a shortcut. The polygon is shorter than the curve, whatever the points are.' },
    { say: 'Add more points. By the triangle inequality the length can only grow.', move: 4 },
    { say: t`The length of the curve is the least upper bound of all these polygons.` },
    { say: t`A side is $\left|\int \gamma'\,dt\right|$. That is at most $\int |\gamma'|\,dt$: arrows added up end to end reach less far than their lengths added.` },
    { say: t`If $\gamma'$ is continuous, a short piece has nearly one velocity. Then both sides nearly agree, so the supremum is $\int_a^b |\gamma'|\,dt$.` },
    { say: t`Now walk the curve so that the length is the clock. The velocity has length 1 everywhere: unit speed.`, move: 4 },
    { say: 'Choose the number of sides. How fast does the gap to the true length close?' },
  ], controls: [slider('n', 'sides', 1, 40, 1, 6, n0)],
  draw(g, at, v) {
    const end = at(7), f = (x) => [x, 1.1 * Math.sin(1.7 * x) + 0.3 * x], L = 9.02, N = Math.round(mix(mix(3, 14, at(2)), v.n, end)), pts = range(N + 1, (i) => f((6 * i) / N)), P = pts.slice(1).reduce((s, p, i) => s + len(sub(p, pts[i])), 0), fine = along(f, 0, 6, 200), full = fine.slice(1).reduce((s, p, i) => s + len(sub(p, fine[i])), 0), show = 1 - at(6);
    pic(g, [-0.3, 6.4, -1.4, 3.2], () => {
      g.line(fine, { c: 'blue', w: 3, upto: at(0) > 0 ? 1 : 0, o: 1 }); const po = Math.max(end, during(at(0), 0.3, 1) * show) * (1 - at(4) * show * 0.75); g.line(pts, { c: 'yellow', w: 2.5, upto: during(at(0), 0.4, 1), o: po }); pts.forEach((p) => g.dot(p, { c: 'yellow', r: 3.5, o: po }));
      const gap = only(at, 1); if (gap > 0) pts.slice(1).forEach((p, i) => { const a = (6 * i) / N, b = (6 * (i + 1)) / N; if (each(at(1), i, N) > 0) g.poly(along(f, a, b, 20), { c: 'red', w: 0, fill: 0.5, o: gap * each(at(1), i, N) }); });
      const z = at(4) * show; if (z > 0) { const a = 1.2, b = 3, m = 5; g.line(along(f, a, b), { c: 'pink', w: 5, o: z }); g.arrow(f(a), f(b), { c: 'yellow', w: 3.5, o: z }); let q = [3.9, 2.2]; range(m).forEach((i) => { const s = by(0.9, sub(f(a + ((b - a) * (i + 1)) / m), f(a + ((b - a) * i) / m))); g.arrow(q, add(q, s), { c: 'pink', w: 2.5, o: z * (1 - at(5)) }); q = add(q, s); }); if (at(5) > 0) { const c = 2.05, h = 0.16; g.line(along(f, c - h, c + h), { c: 'red', w: 6, o: only(at, 5) }); g.circle(f(c), 0.33, { c: 'red', w: 1.5, o: only(at, 5) }); } }
      const w = only(at, 6); if (at(6) > 0 && !end) { let s = 0, k = 0; const goal = full * 0.9 * during(at(6), 0, 1); while (k < 199 && s < goal) { s += len(sub(fine[k + 1], fine[k])); k++; } const p = fine[k], q = sub(fine[Math.min(200, k + 1)], fine[Math.max(0, k - 1)]); let r = 0, next = 0; fine.forEach((z2, i) => { if (i) r += len(sub(z2, fine[i - 1])); if (r >= next) { g.dot(z2, { c: 'green', r: 3, o: w }); next += full / 12; } }); g.arrow(p, add(p, by(0.9, unit(q))), { c: 'green', w: 4, o: w }); g.dot(p, { c: 'ink', r: 5, o: w }); }
    });
    row(g, 0, t`\text{polygon: } ${n2(P)}`, during(at(0), 0.5, 1) * (1 - at(4)) + end, 'yellow'); rowR(g, 0, t`\text{curve: } ${n2(full)}`, at(3) * (1 - at(4)) + end, 'blue'); row(g, 1, t`\text{length} = \sup\ \text{of the polygons}`, only(at, 3)); row(g, 0, t`\left|\int \gamma'\,dt\right| \le \int |\gamma'|\,dt`, at(4) * show, 'pink'); row(g, 1, t`\text{length} = \int_a^b |\gamma'(t)|\,dt`, at(5) * show, 'yellow'); row(g, 0, t`s(t) = \int_a^t |\gamma'|, \qquad |\gamma'(s)| = 1`, only(at, 6), 'green'); row(g, 1, t`\text{gap: } ${(full - P).toFixed(4)}`, end);
    void L;
  } },
  '1.2': { title: 'Curvature is turning per length', beats: [
    { say: 'Drive along this curve with a steady speed. The heading turns, quickly in some places and slowly in others.', move: 4 },
    { say: t`Carry the unit tangent to one fixed point. Its angle is $\theta$. Curvature is how fast $\theta$ changes per unit of length.`, move: 4 },
    { say: t`On a circle of radius $R$ the angle gains $2\pi$ over the length $2\pi R$. So the curvature is $\frac1R$.` },
    { say: t`Now drive with any speed $v$. The acceleration $\gamma''$ has a part along the road and a part across it.` },
    { say: t`The part along the road is only the pedal. The part across is $v\theta'$, and $\theta' = \kappa v$.` },
    { say: t`$\det(\gamma', \gamma'')$ is the area of this parallelogram. It ignores the part along the road: it is $v \cdot \kappa v^2$.` },
    { say: t`Divide by $v^3$ and the speed has gone. This works for every parameter: $\kappa = \frac{x'y'' - y'x''}{v^3}$.` },
    { say: 'Change the speed and the pedal. The parallelogram changes and the curvature does not.' },
  ], controls: [slider('v', '$v$', 0.6, 1.6, 0.05, 0.9), slider('a', 'pedal', -1, 1, 0.1, -0.4, m1)],
  draw(g, at, v) {
    const end = at(7), k = (s) => 1.1 * Math.sin(1.1 * s) + 0.35, W = steer(k, 9, 200), q = at(1) > 0 ? at(1) : at(0), i = Math.round(q * 200), p = W[i], a = p[2], first = 1 - at(2);
    const bx = W.map((z) => z[0]), byy = W.map((z) => z[1]); if (first > 0) { flat(g, [(Math.min(...bx) + Math.max(...bx)) / 2, (Math.min(...byy) + Math.max(...byy)) / 2], 2.1, () => { g.line(W, { c: 'blue', w: 3, o: first }); g.arrow(p, add(p, dir(a, 1)), { c: 'yellow', w: 4, o: first }); g.dot(p, { c: 'ink', r: 5, o: first }); }, { w: 240 }); flat(g, O, 1.5, () => { const o = first * at(1); g.circle(O, 1, { c: 'soft', w: 1.5, o }); g.arrow(O, dir(a), { c: 'yellow', w: 4, o }); g.circle(O, 0.35, { c: 'pink', w: 2, from: 0, to: (a * 180) / PI, o }); g.tex('\\theta', [0.6, -0.25], { c: 'pink', o }); }, { x: 262, w: 124, h: 130 }); }
    const c2 = only(at, 2); if (c2 > 0) flat(g, O, 1.7, () => { const u = at(2) * TAU * 0.8; g.circle(O, 1.3, { c: 'blue', w: 3, o: c2 }); g.arrow(dir(u, 1.3), add(dir(u, 1.3), dir(u + PI / 2, 0.8)), { c: 'yellow', w: 4, o: c2 }); g.line([O, dir(u, 1.3)], { c: 'soft', w: 1.5, o: c2 }); g.tex('R', [0.62 * Math.cos(u) - 0.2 * Math.sin(u), 0.62 * Math.sin(u) + 0.2 * Math.cos(u)], { c: 'soft', o: c2 }); });
    const o = at(3); if (o > 0) { const V = mix(1.2, v.v, end), A = mix(0.5, v.a, end), K = 0.62, T = dir(0.35), N = dir(0.35 + PI / 2), P0 = [-1.1, -0.75], vel = by(V, T), acc = add(by(A, T), by(K * V * V, N)); flat(g, [0, 0], 1.6, () => { const cc = add(P0, by(1 / K, N)); g.circle(cc, 1 / K, { c: 'blue', w: 3, o, from: 210, to: 380 }); g.poly([P0, add(P0, vel), add(P0, add(vel, acc)), add(P0, acc)], { c: 'pink', w: 1.5, fill: 0.2, o: at(5) }); g.arrow(P0, add(P0, by(A, T)), { c: 'soft', w: 3, o: at(4) * o }); g.arrow(P0, add(P0, by(K * V * V, N)), { c: 'green', w: 4, o: at(4) }); g.line([add(P0, by(A, T)), add(P0, acc)], { c: 'soft', dash: true, w: 1.2, o: at(4) }); g.arrow(P0, add(P0, vel), { c: 'yellow', w: 4, o }); g.arrow(P0, add(P0, acc), { c: 'red', w: 3, o }); g.dot(P0, { c: 'ink', r: 5, o }); g.tex("\\gamma'", add(P0, vel), { c: 'yellow', dx: 14, dy: 6, o }); g.tex("\\gamma''", add(P0, acc), { c: 'red', dy: -12, dx: 6, o }); });
      row(g, 1, t`\det(\gamma', \gamma'') = ${n2(K * V ** 3)}`, at(5), 'pink'); rowR(g, 1, t`v^3 = ${n2(V ** 3)}`, at(6), 'yellow'); row(g, 2, t`\kappa = ${n2(K)}`, at(6), 'blue'); row(g, 0, t`\gamma'' = v'\,T + \kappa v^2\,N`, at(4)); rowR(g, 0, t`v = ${n2(V)}`, o, 'yellow'); }
    row(g, 0, t`\kappa = \frac{d\theta}{ds}`, at(1) * first, 'pink'); rowR(g, 0, t`\kappa = ${m1(k((i / 200) * 9))}`, at(1) * first, 'pink'); row(g, 0, t`\kappa = \frac{2\pi}{2\pi R} = \frac1R`, c2, 'yellow');
  } },
  '1.3': { title: 'The circle that hugs the curve', beats: [
    { say: 'At a point of a curve, take the circle that touches it there and turns at the same rate. Its radius is $\\rho = \\frac1\\kappa$.' },
    { say: 'Move the point. Where the curve bends sharply the circle is small, where it is flat the circle is large.', move: 5 },
    { say: 'Follow the centre of the circle. It draws a second curve, the evolute.', move: 5 },
    { say: t`The centre is $e = \gamma + \rho N$. Differentiate: the parts along $T$ cancel, because $\rho\kappa = 1$. What is left is $e' = \rho' N$.` },
    { say: 'So the centre moves straight along the radius, and exactly as fast as the radius changes. Where the radius is greatest or least, it turns back: a cusp.' },
    { say: 'That makes the evolute a spool: a thread unwound from it, held tight, draws the curve.', move: 4 },
    { say: 'Move the point and change the shape. When does the evolute shrink to a single point?' },
  ], controls: [slider('x', 'point', 0, 360, 2, 50, (x) => `${n0(x)}°`), slider('b', 'height', 0.6, 1.5, 0.05, 0.95)],
  draw(g, at, v) {
    const end = at(6), a = 1.5, b = mix(0.95, v.b, end), x = mix(0.9 + (at(2) > 0 ? TAU * at(2) : 2.2 * at(1)) + 0.75 * at(3), (v.x * PI) / 180, end), h = hug(a, b, x), E = (y) => hug(a, b, y).c, spool = only(at, 5);
    flat(g, O, 2.05, () => {
      g.line(along(ell(a, b), 0, TAU), { c: 'blue', w: 3 }); g.line(along(E, 0.9, at(2) >= 1 ? 0.9 + TAU : x, 200), { c: 'pink', w: 2.5, o: at(2) }); if (!spool) { g.circle(h.c, h.R, { c: 'yellow', w: 2, o: at(0) }); g.line([h.p, h.c], { c: 'yellow', w: 1.5, dash: true, o: at(0) }); g.dot(h.c, { c: 'yellow', r: 4.5, o: at(0) }); g.dot(h.p, { c: 'ink', r: 5 }); if (at(3) > 0) { const u = unit(sub(h.c, h.p)); g.arrow(h.c, add(h.c, by(0.55, u)), { c: 'red', w: 3.5, o: only(at, 3, 4) }); } }
      if (at(4) > 0) range(4).forEach((i) => g.dot(E((i * PI) / 2), { c: 'red', r: 7, ring: true, o: only(at, 4) }));
      if (spool > 0) { const y = 0.02 + (PI / 2 - 0.04) * during(at(5), 0, 1), s = hug(a, b, y); g.line(along(E, y, PI / 2), { c: 'green', w: 4, o: spool }); g.line([s.p, s.c], { c: 'green', w: 3, o: spool }); g.dot(s.p, { c: 'ink', r: 6, o: spool }); }
    });
    row(g, 0, t`\rho = \tfrac{1}{\kappa} = ${n2(h.R)}`, at(0) * (1 - at(3)) + end, 'yellow'); row(g, 0, t`e' = T + \rho' N - \rho\kappa T = \rho' N`, at(3) * (1 - end), 'pink'); row(g, 1, t`|e'| = |\rho'|`, at(4) * (1 - end), 'red'); row(g, 1, t`\text{thread} + \text{rest of the spool} = \text{constant}`, 0);
  } },
  '1.4': { title: 'The steering decides the curve', beats: [
    { say: t`Here is a curvature $\kappa(s)$ over the length $s$, and nothing else. Can the curve be found from it?` },
    { say: t`Add up the turning first. The area under $\kappa$ up to $s$ is the angle $\theta(s)$ of the heading.`, move: 4 },
    { say: t`Then drive with that heading: $\gamma(s) = \int_0^s (\cos\theta, \sin\theta)$. The curve comes out, with exactly this curvature.`, move: 5 },
    { say: t`Only two things were free: where to start and which way to face. Any other solution is this one, turned and shifted.` },
    { say: t`Constant curvature gives a circle. Steadily growing curvature gives a spiral, each lap tighter.`, move: 4 },
    { say: 'On such an arc the circles of curvature never cross. The centre moves less than the radius shrinks, so each lies inside the last.', move: 4 },
    { say: t`Build your own: $\kappa(s) = a + b\cos s$. For which $a$ does the curve close after three waves?` },
  ], controls: [slider('a', '$a$', -1, 1, 1 / 6, 1 / 3, n2), slider('b', '$b$', 0, 3, 0.1, 1.6, n1)],
  draw(g, at, v) {
    const end = at(6), k1 = (s) => 1.1 * Math.sin(1.1 * s) + 0.35, spiral = at(4) * (1 - end), k = end ? (s) => v.a + v.b * Math.cos(s) : spiral > 0.5 ? (s) => 0.35 + 0.34 * s : k1, Ls = end ? 6 * PI : 9, W = steer(k, Ls, end ? 480 : 220), n = W.length - 1, go = end ? 1 : spiral > 0.5 ? during(at(4), 0.5, 1) : at(2), up = end ? 1 : at(1), top = end ? Math.max(1, Math.abs(v.a) + v.b) * 1.1 : 3.6 * (spiral > 0.5 ? 1 : 0.45);
    pic(g, [0, Ls, spiral > 0.5 ? 0 : -top, top], () => { g.axes({ o: 0.4 }); g.area(k, 0, Ls * (at(1) ? up : 0) || 1e-6, { c: 'pink', fill: 0.35, o: at(1) }); g.plot(k, 0, Ls, { c: 'pink', w: 2.5, upto: at(0) }); }, { w: 170, h: 100, y: 40 });
    word(g, 'curvature', 99, 26, { c: 'pink', align: 'center' });
    const m = Math.floor(n * go), xs = W.map((p) => p[0]), ys = W.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2, R = Math.max((Math.max(...xs) - Math.min(...xs)) / 1.95, (Math.max(...ys) - Math.min(...ys)) / 1.85, 1) * 1.12;
    flat(g, [cx, cy], R, () => { if (go <= 0) return; const kn = at(5) * (1 - end); if (kn > 0) range(9).forEach((i) => { const j = 20 + i * 24, p = W[j], r = 1 / k((j / n) * Ls); if (each(kn, i, 9) > 0) g.circle([p[0] - Math.sin(p[2]) * r, p[1] + Math.cos(p[2]) * r], r, { c: 'yellow', w: 1.2, o: 0.7 * each(kn, i, 9) }); }); g.line(W.slice(0, m + 1), { c: 'blue', w: 3 }); const p = W[m]; g.arrow(p, add(p, dir(p[2], 0.28 * R)), { c: 'yellow', w: 3.5, o: kn ? 0 : 1 }); g.dot(W[0], { c: 'green', r: 5 }); const oth = only(at, 3); if (oth > 0) { const q = 0.9 * oth; g.line(W.map((z) => [cx + (z[0] - cx) * Math.cos(q) - (z[1] - cy) * Math.sin(q) + 0.12 * R * oth, cy + (z[0] - cx) * Math.sin(q) + (z[1] - cy) * Math.cos(q)]), { c: 'green', w: 2, dash: true, o: oth }); } }, { x: 196, w: 190 });
    row(g, 0, t`\theta(s) = \int_0^s \kappa(u)\,du`, at(1) * (1 - at(4)), 'pink'); row(g, 1, t`\gamma(s) = \int_0^s (\cos\theta, \sin\theta)\,du`, at(2) * (1 - at(4)), 'blue'); row(g, 2, t`\phi' = \theta' \ \Rightarrow\ \phi = \theta + c`, only(at, 3), 'green'); row(g, 0, t`\text{distance of centres} < \rho(s) - \rho(u)`, only(at, 5), 'yellow'); row(g, 0, t`\text{turning in one wave: } 2\pi \cdot ${m1(v.a * 1)}${Math.abs(v.a % 1) > 0.01 ? '\\ldots' : ''}`, 0); const turn = (W[n][2] / TAU); row(g, 0, t`\text{turns after three waves: } ${n2(turn).replace('-0.00', '0.00')}`, end, 'yellow'); row(g, 1, len(sub(W[n].slice(0, 2), W[0].slice(0, 2))) < 0.05 && Math.abs(turn - Math.round(turn)) < 0.02 ? t`\text{closed smoothly}` : t`\text{not closed}`, end);
  } },
  '1.5': { title: 'Circles of curvature do not cross', beats: [
    { say: 'You would expect the circles of curvature at two nearby points to cross each other. Look at two of them on a spiral.' },
    { say: t`The centres lie on the evolute. As $e' = \rho'N$, the path between them has length exactly $\rho_1 - \rho_2$.` },
    { say: t`That path is bent, because the normal $N$ turns. So the straight distance $d$ between the centres is less than $\rho_1 - \rho_2$.` },
    { say: t`Take any point of the small circle. It is at most $d + \rho_2$ from the large centre, and that is less than $\rho_1$: inside.` },
    { say: 'So all the circles of the arc are nested, like the rings of an onion, and through each point there is just one of them.', move: 4 },
    { say: t`This needs $\kappa$ to be monotone. Across the end of an ellipse the curvature rises and falls again, and the circles do cross.`, move: 4 },
    { say: 'Move the two points on the spiral. How close can you bring the inner circle to the outer one?' },
  ], controls: [slider('p', 'first', 0.5, 3, 0.05, 1), slider('q', 'second', 3.1, 6, 0.05, 4)],
  draw(g, at, v) {
    const end = at(6), k = (s) => 0.55 + 0.32 * s, W = steer(k, 6.4, 256), cen = (s) => { const p = W[Math.min(256, Math.round((s / 6.4) * 256))], r = 1 / k(s); return { p, r, c: [p[0] - Math.sin(p[2]) * r, p[1] + Math.cos(p[2]) * r] }; }, A = cen(mix(1, v.p, end)), B = cen(mix(4, v.q, end)), sA = mix(1, v.p, end), sB = mix(4, v.q, end), d = len(sub(A.c, B.c)), el = only(at, 5), o = 1 - el;
    if (o > 0) flat(g, [0.45, 1.1], 1.66, () => {
      g.line(W, { c: 'blue', w: 3, o }); const many = only(at, 4); if (many > 0) range(12).forEach((i) => { const c = cen(0.3 + i * 0.5); g.circle(c.c, c.r, { c: 'yellow', w: 1.3, o: many * each(at(4), i, 12) }); });
      const two = o * at(0) * (1 - many * 0.6); g.circle(A.c, A.r, { c: 'yellow', w: 2.2, o: two }); g.circle(B.c, B.r, { c: 'green', w: 2.2, o: two }); g.line(range(40, (i) => cen(sA + ((sB - sA) * i) / 39).c), { c: 'pink', w: 3.5, o: o * at(1) }); g.line([A.c, B.c], { c: 'red', w: 2, o: o * at(2) }); g.dot(A.c, { c: 'yellow', r: 4, o: o * at(0) }); g.dot(B.c, { c: 'green', r: 4, o: o * at(0) });
      if (only(at, 3) > 0) { const q = add(B.c, dir(5.1 + 2 * at(3), B.r)); g.line([A.c, B.c, q], { c: 'ink', w: 2, o: only(at, 3) }); g.dot(q, { c: 'ink', r: 5, o: only(at, 3) }); }
    });
    if (el > 0) flat(g, [0.9, 0], 1.25, () => { g.line(along(ell(1.6, 0.9), -1.8, 1.8), { c: 'blue', w: 3, o: el }); const x = 0.55 * during(at(5), 0.2, 1); [x, -x].forEach((y, i) => { const h = hug(1.6, 0.9, y); g.circle(h.c, h.R, { c: i ? 'green' : 'yellow', w: 2.2, o: el }); g.dot(h.p, { c: 'ink', r: 4, o: el }); }); });
    row(g, 0, t`\rho_1 - \rho_2 = ${(A.r - B.r).toFixed(3)}`, at(1) * o * (1 - only(at, 4)), 'pink'); rowR(g, 0, t`d = ${d.toFixed(3)}`, at(2) * o * (1 - only(at, 4)), 'red'); row(g, 1, t`d + \rho_2 < \rho_1`, at(3) * o * (1 - only(at, 4)), 'yellow'); row(g, 0, t`\kappa' \text{ changes sign: circles cross}`, el, 'red');
  } },
  '1.6': { title: 'A frame that travels with the curve', beats: [
    { say: t`In space, start with the unit tangent $T$. It turns while the point moves along at unit speed.` },
    { say: t`$T$ keeps length 1, so it can only change sideways. The direction it turns to is $N$, and the rate is the curvature: $T' = \kappa N$.` },
    { say: t`The third arrow is $B = T \times N$. The three are perpendicular unit vectors: a frame that travels along.` },
    { say: t`Watch it go. The plane of $T$ and $N$ hugs the curve, and that plane tilts.`, move: 5 },
    { say: t`$B$ is the normal of that plane. It can only change towards $N$. The rate, with a minus sign, is the torsion: $B' = -\tau N$.` },
    { say: t`$N$ must stay perpendicular to both. So $N' = -\kappa T + \tau B$: whatever $T$ gains towards $N$, $N$ loses towards $T$.` },
    { say: t`If $\kappa = 0$ there is no direction $N$, and no torsion. Torsion is defined only where the curve bends.` },
    { say: 'Change the radius and the rise of the helix. Which one kills the torsion, which one the curvature?' },
  ], controls: [slider('a', 'radius', 0.1, 1, 0.05, 0.7), slider('b', 'rise', -0.5, 0.5, 0.05, 0.25, m1)],
  draw(g, at, v) {
    const end = at(7), a = mix(0.7, v.a, end), b = mix(0.25, v.b, end), H = helix(a, b), c = Math.hypot(a, b), S = 4 * PI * c, C = cam(28, 24, { at: [200, 146], k: 62 }), zed = b * 2 * PI, s = S * mix(mix(0.3, 0.8, at(3)), 0.6, end), f = H(s), low = (p) => [p[0], p[1], p[2] - zed];
    hud(g); line3(g, C, range(161, (i) => low(H((S * i) / 160).p)), { c: 'blue', w: 3, o: 1, upto: Math.max(at(0), 0.02) }); const P = low(f.p), Q = 0.62;
    if (at(3) > 0) { const q = [add(P, add(by(Q, f.T), by(Q, f.N))), add(P, sub(by(Q, f.N), by(Q, f.T))), sub(P, add(by(Q, f.T), by(Q, f.N))), add(P, sub(by(Q, f.T), by(Q, f.N)))].map(C); hud(g); g.poly(q, { c: 'soft', w: 1, fill: 0.22, o: at(3) }); }
    arrow3(g, C, P, by(0.75, f.T), { c: 'yellow', w: 4, upto: at(0) }); arrow3(g, C, P, by(0.75, f.N), { c: 'green', w: 4, upto: at(1) }); arrow3(g, C, P, by(0.75, f.B), { c: 'pink', w: 4, upto: at(2) }); dot3(g, C, P, { c: 'ink', r: 4 });
    tex3(g, C, 'T', add(P, by(0.92, f.T)), { c: 'yellow', o: at(0) }); tex3(g, C, 'N', add(P, by(0.92, f.N)), { c: 'green', o: at(1) }); tex3(g, C, 'B', add(P, by(0.92, f.B)), { c: 'pink', o: at(2) });
    const k = a / c / c, tau = b / c / c; row(g, 0, t`T' = \kappa N`, at(1) * (1 - end), 'yellow'); row(g, 1, t`N' = -\kappa T + \tau B`, at(5) * (1 - end), 'green'); row(g, 2, t`B' = -\tau N`, at(4) * (1 - end), 'pink'); rowR(g, 0, t`\kappa = \tfrac{a}{a^2 + b^2} = ${n2(k)}`, end, 'yellow'); rowR(g, 1, t`\tau = \tfrac{b}{a^2 + b^2} = ${n2(tau).replace('-0.00', '0.00')}`, end, 'pink'); rowR(g, 0, t`\kappa > 0`, only(at, 6), 'red');
  } },
  '1.7': { title: 'No torsion means one plane', beats: [
    { say: t`This curve lies in a tilted plane. Its $B$ is the normal of that plane, and it never moves: $\tau = 0$.`, move: 4 },
    { say: t`Now turn it round. Suppose only $\tau = 0$. Then $B' = -\tau N = 0$, so $B$ is one fixed vector.` },
    { say: t`Measure the height of the curve in the direction $B$. Its rate of change is $T \cdot B$, and that is 0.` },
    { say: 'So the height never changes. The curve can not leave the plane it started in.' },
    { say: t`Let a little torsion in and the plane tilts as you go. The curve climbs out of its first plane.`, move: 4 },
    { say: 'Set the torsion. Watch the last point leave the plane, first on one side and then on the other.' },
  ], controls: [slider('q', t`$\tau$`, -0.36, 0.36, 0.02, 0.2)],
  draw(g, at, v) {
    const end = at(5), tau = mix(0.27 * at(4), v.q, end), n = 90, h = 5.2 / n, kap = (s) => 0.9 + 0.35 * Math.sin(2 * s); let F = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], p = [-0.35, -0.75, 0]; const pts = [p], Fs = [F]; for (let i = 0; i < n; i++) { const [T, N, B] = F, k = kap((i + 0.5) * h), T2 = unit(add(T, by(h * k, N))), N2 = add(N, add(by(-h * k, T), by(h * tau, B))), B3 = unit(cross(T2, N2)); F = [T2, cross(B3, T2), B3]; p = add(p, by(h, unit(add(T, T2)))); pts.push(p); Fs.push(F); }
    const C = cam(20, 30, { at: [200, 150], k: 58 }), i = Math.round(n * mix(mix(0.15, 0.8, at(0)), 1, at(4))), z = p[2]; hud(g); g.poly([[-1.6, -1.2, 0], [1.6, -1.2, 0], [1.6, 1.4, 0], [-1.6, 1.4, 0]].map(C), { c: 'soft', w: 1, fill: 0.16 }); line3(g, C, pts, { c: 'blue', w: 3.5 }); range(pts.length).forEach((j) => { if (j % 6 === 0 && Math.abs(pts[j][2]) > 0.02) line3(g, C, [pts[j], [pts[j][0], pts[j][1], 0]], { c: 'red', w: 1.2 }); });
    const P = pts[i], [T, N, B] = Fs[i]; arrow3(g, C, P, by(0.6, T), { c: 'yellow', w: 3.5 }); arrow3(g, C, P, by(0.6, N), { c: 'green', w: 3.5 }); arrow3(g, C, P, by(0.6, B), { c: 'pink', w: 4 }); [10, 30, 50, 70].forEach((j, m) => { if (at(1) > 0 && !at(4)) arrow3(g, C, pts[j], by(0.6, Fs[j][2]), { c: 'pink', w: 2, o: 0.7 * each(at(1), m, 4) }); }); dot3(g, C, P, { c: 'ink', r: 4 }); tex3(g, C, 'B', add(P, by(0.78, B)), { c: 'pink' });
    row(g, 0, t`\tau = 0 \ \Rightarrow\ B' = 0`, at(1) * (1 - at(4)), 'pink'); row(g, 1, t`(\gamma \cdot B)' = T \cdot B = 0`, at(2) * (1 - at(4)), 'yellow'); row(g, 2, t`\gamma \cdot B = \text{constant}: \text{ a plane}`, at(3) * (1 - at(4)), 'blue'); row(g, 0, t`\tau = ${n2(tau).replace('-0.00', '0.00')}`, at(4), 'pink'); rowR(g, 0, t`\text{height of the end: } ${n2(z).replace('-0.00', '0.00')}`, at(4), 'red');
  } },
  '1.8': { title: 'Two functions fix a space curve', beats: [
    { say: t`Give someone only $\kappa(s)$ and $\tau(s)$. They start with a frame at a point and nothing else.` },
    { say: t`The three equations say how the frame must move in the next instant. Written as one: $X' = AX$, with $X$ the frame as a matrix.` },
    { say: t`A linear equation has exactly one solution for each start, on the whole length. The frame rolls on.`, move: 5 },
    { say: t`$A$ is antisymmetric, so $(X^TX)' = X^T(A^T + A)X = 0$. The frame stays perpendicular, and of length 1, for ever.` },
    { say: t`Integrate $T$ and the curve is drawn. A different start gives the same curve, moved as a rigid body.`, move: 4 },
    { say: t`Constant $\kappa$ and $\tau$ therefore give a helix: a helix can have any such pair, and there is only one curve for each.` },
    { say: t`Set both numbers. Can you make a straight stretch, a circle, a left-handed screw?` },
  ], controls: [slider('k', t`$\kappa$`, 0.05, 2, 0.05, 0.8), slider('q', t`$\tau$`, -1, 1, 0.05, -0.5)],
  draw(g, at, v) {
    const end = at(6), k0 = mix(1.2, v.k, end), t0 = mix(0.4, v.q, end), flatK = at(5) > 0 || end, ks = (s) => (flatK ? k0 : 1.1 + 0.7 * Math.sin(1.3 * s)), ts = (s) => (flatK ? t0 : 0.7 * Math.cos(0.9 * s)), n = 130, h = 8.5 / n; let F = [[1, 0, 0], [0, 1, 0], [0, 0, 1]], p = [0, 0, 0]; const pts = [p], Fs = [F]; for (let i = 0; i < n; i++) { const [T, N, B] = F, s = (i + 0.5) * h, T2 = unit(add(T, by(h * ks(s), N))), N2 = add(N, add(by(-h * ks(s), T), by(h * ts(s), B))), B3 = unit(cross(T2, N2)); F = [T2, cross(B3, T2), B3]; p = add(p, by(h, unit(add(T, T2)))); pts.push(p); Fs.push(F); }
    const mid = by(1 / pts.length, pts.reduce(add)), R = Math.max(...pts.map((q) => len(sub(q, mid)))), sc = 82 / Math.max(1.1, R), C = cam(25, 28, { at: [mix(200, 130, only(at, 4)), 112], k: sc }), go = at(2) > 0 ? at(2) : 0.02, i = Math.round(n * go), W = (q) => sub(q, mid);
    line3(g, C, pts.slice(0, Math.max(2, i + 1)).map(W), { c: 'blue', w: 3, o: Math.max(at(4), 0.35 * at(2)) }); const P = W(pts[i]), S = 0.62 * Math.max(1.1, R) / 1.3; Fs[i].forEach((V, j) => arrow3(g, C, P, by(S, V), { c: ['yellow', 'green', 'pink'][j], w: 4, upto: at(0) })); if (at(3) > 0) range(5).forEach((j) => Fs[Math.round((n * j) / 5)].forEach((V, m) => arrow3(g, C, W(pts[Math.round((n * j) / 5)]), by(S * 0.6, V), { c: ['yellow', 'green', 'pink'][m], w: 2, o: 0.7 * only(at, 3) }))); dot3(g, C, P, { c: 'ink', r: 4 });
    const two = only(at, 4); if (two > 0) { const C2 = cam(115, 50, { at: [290, 112], k: sc }); line3(g, C2, pts.map(W), { c: 'green', w: 3, o: two }); }
    row(g, 0, t`\begin{pmatrix} T \\ N \\ B \end{pmatrix}' = \begin{pmatrix} 0 & \kappa & 0 \\ -\kappa & 0 & \tau \\ 0 & -\tau & 0 \end{pmatrix}\begin{pmatrix} T \\ N \\ B \end{pmatrix}`, 0); math(g, t`X' = AX, \quad A = \begin{pmatrix} 0 & \kappa & 0 \\ -\kappa & 0 & \tau \\ 0 & -\tau & 0 \end{pmatrix}`, 16, 252, { o: at(1) * (1 - at(5)) }); math(g, t`A^T = -A`, 384, 252, { align: 'right', c: 'yellow', o: at(3) * (1 - at(5)) }); row(g, 0, t`\text{radius} = \tfrac{\kappa}{\kappa^2 + \tau^2} = ${n2(k0 / (k0 * k0 + t0 * t0))}`, at(5), 'yellow'); row(g, 1, t`\text{rise per radian} = \tfrac{\tau}{\kappa^2 + \tau^2} = ${n2(t0 / (k0 * k0 + t0 * t0)).replace('-0.00', '0.00')}`, at(5), 'pink');
  } },
  '1.9': { title: 'A curve without crossings turns once', beats: [
    { say: 'Run round this closed curve and carry the tangent to a circle. It swings back and forth, but over the lap it goes round exactly once.', move: 6 },
    { say: 'With a crossing it can be otherwise: on a figure eight the turning cancels to 0. So why must it be once here?', move: 4 },
    { say: t`Look at chords instead of tangents: the direction from $\gamma(s)$ to $\gamma(t)$. As $t$ comes down to $s$, the chord becomes the tangent.`, move: 4 },
    { say: t`All pairs $s \le t$ fill a triangle. No crossing means every pair off the corner $(0, L)$ gives a true direction, so the angle is continuous on it.` },
    { say: 'The tangents live on the diagonal. Push that path to the two other sides: the ends stay fixed, so the total turning can not change.', move: 4 },
    { say: 'Start at the lowest point. On the first side the chord runs from there to every point: always upwards, so it turns just half a turn.', move: 4 },
    { say: t`On the second side it is the same chord reversed: another half turn. Together $2\pi$, once round.`, move: 4 },
    { say: t`Change the shape, even to one with loops. The count is the rotation index, and only crossings let it differ from 1.` },
  ], controls: [slider('a', 'loop', 0, 1.6, 0.05, 0.3), slider('n', 'wiggles', 2, 5, 1, 3, n0)],
  draw(g, at, v) {
    const end = at(7), blob = (x) => { const r = 1 + 0.24 * Math.cos(3 * x + 0.8) + 0.12 * Math.sin(2 * x), y = x - 1.72; return [r * Math.cos(y), r * Math.sin(y)]; }, eight = (x) => [1.25 * Math.sin(x), 0.75 * Math.sin(2 * x)], loopy = (x) => { const a = v.a; return [(Math.cos(x) + (a * Math.cos(v.n * x)) / 1) / (1 + a) * 1.35, (Math.sin(x) + a * Math.sin(v.n * x)) / (1 + a) * 1.35]; }, e8 = only(at, 1), f = end ? loopy : e8 > 0.5 ? eight : blob, N = 200, pts = along(f, 0, TAU, N), low = pts.reduce((m, p, i) => (p[1] < pts[m][1] ? i : m), 0), P = f === blob ? range(N + 1, (i) => pts[(low + i) % N]) : pts, tan = (i) => unit(sub(P[(i + 1) % N], P[(i + N - 1) % N]));
    const go = end ? 1 : e8 > 0.5 ? during(at(1), 0.5, 1) : at(0), i = Math.round(N * go), chord = at(2) > 0 && !end; let s = Math.round(N * 0.15), u = Math.round(N * mix(0.6, 0.17, at(2))); if (at(3) > 0) [s, u] = [Math.round(N * 0.3), Math.round(N * 0.72)]; if (at(4) > 0) [s, u] = [Math.round(N * 0.5 * (1 - at(4))), Math.round(N * (0.5 + 0.5 * at(4)))]; if (at(5) > 0) [s, u] = [0, Math.round(N * at(5))]; if (at(6) > 0) [s, u] = [Math.round(N * at(6)), N];
    flat(g, O, 1.55, () => { g.line(P, { c: 'blue', w: 3 }); if (!chord) { g.arrow(P[i], add(P[i], by(0.62, tan(i))), { c: 'yellow', w: 4 }); g.dot(P[i], { c: 'ink', r: 5 }); } else { const near = Math.abs(u - s) < 2, w = near ? tan(s) : s === 0 && u === N ? by(-1, tan(0)) : unit(sub(P[u], P[s])); g.line([P[s], P[u]], { c: 'green', w: 2 }); g.arrow(P[s], add(P[s], by(0.6, w)), { c: 'yellow', w: 4 }); g.dot(P[s], { c: 'ink', r: 5 }); g.dot(P[u], { c: 'pink', r: 5 }); if (at(5) > 0) g.line([[-1.5, P[0][1]], [1.5, P[0][1]]], { c: 'soft', dash: true, w: 1.2 }); } }, { w: 210 });
    const near = Math.abs(u - s) < 2, d = !chord ? tan(i) : near ? tan(s) : s === 0 && u === N ? by(-1, tan(0)) : s === N ? tan(0) : unit(sub(P[u], P[s])); let turn = 0; if (!chord) for (let j = 1; j <= i; j++) { const a = tan(j - 1), b = tan(j); turn += Math.atan2(a[0] * b[1] - a[1] * b[0], dot(a, b)); }
    flat(g, O, 1.35, () => { g.circle(O, 1, { c: 'soft', w: 1.5 }); g.arrow(O, d, { c: 'yellow', w: 4 }); }, { x: 250, w: 130, h: 96, y: 8 });
    if (chord) pic(g, [-0.12, 1.2, -0.14, 1.16], () => { const o = at(3); g.poly([[0, 0], [0, 1], [1, 1]], { c: 'soft', w: 1.5, fill: 0.15, o }); const q = at(4) * 0.5; g.line([[0, 0], [0.5 - q, 0.5 + q], [1, 1]], { c: 'yellow', w: 3, o }); g.dot([s / N, u / N], { c: 'pink', r: 5, o }); g.tex('s', [1.1, 0.0], { size: 13, c: 'soft', o }); g.tex('t', [-0.06, 1.08], { size: 13, c: 'soft', o }); }, { x: 262, w: 108, h: 96, y: 108 });
    row(g, 0, t`\text{turned: } ${n2(turn / TAU).replace('-0.00', '0.00')} \text{ of a full turn}`, chord ? 0 : 1, 'yellow'); row(g, 0, t`\text{diagonal} = \text{left side} + \text{top side}`, only(at, 4, 6), 'yellow'); row(g, 1, t`= \pi`, at(5) * (1 - end)); math(g, t`+\ \pi = 2\pi`, 52, 253, { o: at(6) * (1 - end) });
  } },
  '1.10': { title: 'Why the circle holds the most', beats: [
    { say: t`A loop of string of fixed length $L$. Which shape holds the most area?`, move: 4 },
    { say: t`Run round it at constant speed and write the motion as a sum of turning arrows: $z(t) = \sum c_n e^{int}$.` },
    { say: t`One arrow turning once draws a circle. An arrow turning $n$ times as fast adds ripples. Two arrows are drawn here. A curve run at constant speed needs more of them.`, move: 5 },
    { say: t`Differentiating multiplies the $n$th arrow by $n$. So the length counts it $n^2$ times: $L^2 = 4\pi^2\sum n^2|c_n|^2$.` },
    { say: t`The area counts it only $n$ times: $A = \pi\sum n|c_n|^2$. This is Green's theorem.` },
    { say: t`Subtract: $L^2 - 4\pi A = 4\pi^2\sum (n^2 - n)|c_n|^2$. No term is negative, so $L^2 \ge 4\pi A$.` },
    { say: t`It is 0 only when nothing but $n = 0$ and $n = 1$ is left: a circle.` },
    { say: 'Add ripples while the length stays fixed. Every ripple costs area, a fast one more.' },
  ], controls: [slider('r', 'ripple', 0, 0.14, 0.005, 0.12), slider('n', '$n$', 2, 7, 1, 4, n0)],
  draw(g, at, v) {
    const end = at(7), r = mix(mix(0.19 * Math.sin(PI * 1.5 * at(0)) ** 2, 0.18, at(1)) * (1 - 0.999 * at(6)), v.r, end), n = end ? v.n : 5, z = (x) => [Math.cos(x) + r * Math.cos(n * x), Math.sin(x) + r * Math.sin(n * x)], P = along(z, 0, TAU, 240), L = P.slice(1).reduce((s, p, i) => s + len(sub(p, P[i])), 0), A = PI * (1 + n * r * r), sc = TAU / L, x = TAU * (0.12 + 0.8 * at(2)), wave = at(1) * (1 - at(3));
    flat(g, O, 1.4, () => { const Q = P.map((p) => by(sc, p)); g.poly(Q, { c: 'blue', w: 3, fill: 0.16, o: 1 - 0.55 * wave }); if (wave > 0) { g.line(along(z, 0, x, 200).map((p) => by(sc, p)), { c: 'blue', w: 3.5, o: wave }); const a = by(sc, dir(x)); g.circle(O, sc, { c: 'soft', w: 1, dash: true, o: wave }); g.arrow(O, a, { c: 'yellow', w: 4, o: wave }); g.arrow(a, by(sc, z(x)), { c: 'pink', w: 3.5, o: wave }); } g.circle(O, 1, { c: 'green', w: 1.5, dash: true, o: end }); }, { w: at(3) > 0 ? mix(372, 200, at(3)) : 372 });
    const o = at(3); if (o > 0) { [[1, 1], [n, r * r]].forEach(([k, c], i) => { const y = 60 + i * 72; math(g, `n = ${k}`, 232, y - 22, { c: i ? 'pink' : 'yellow', o, size: 14 }); hud(g); const w = Math.max(3, i ? c * 420 : 14); g.rect(232, y - 8, Math.min(150, i ? w * 0.34 * k * k / 5 : 14 * 1.5), 10, { c: 'red', w: 0, fill: 0.9, o }); g.rect(232, y + 8, Math.min(150, i ? w * 0.34 * k / 5 : 14 * 1.5), 10, { c: 'green', w: 0, fill: 0.9, o: at(4) }); }); word(g, 'red: share in length', 232, 176, { c: 'red', size: 12, o }); word(g, 'green: share in area', 232, 194, { c: 'green', size: 12, o: at(4) }); }
    row(g, 0, t`L^2 = 4\pi^2\sum n^2|c_n|^2`, at(3) * (1 - at(5)), 'red'); row(g, 1, t`A = \pi\sum n|c_n|^2`, at(4) * (1 - at(5)), 'green'); row(g, 0, t`L^2 - 4\pi A = 4\pi^2\sum n(n - 1)|c_n|^2 \ge 0`, at(5) * (1 - end), 'yellow'); row(g, 0, t`\text{share of the circle's area: } ${n1(100 * (A * sc * sc) / PI)}\%`, Math.max(at(0) * (1 - at(1)), end), 'yellow');
  } },
  '1.11': { title: 'Convex curves and their four vertices', beats: [
    { say: 'On this closed curve the curvature is positive all the way: a steady left turn. Must it be convex?', move: 4 },
    { say: 'No. This one turns left all the way too, twice round, and crosses itself. So simple has to be used.', move: 3 },
    { say: 'Suppose a simple one leaves its tangent line on both sides. Then it has a highest and a lowest point as well: three parallel tangents.' },
    { say: t`Two of them point the same way. The total turning is only $2\pi$, so on one arc between them nothing turns: a straight piece, at one height. Contradiction.` },
    { say: 'Now follow the curvature round an oval. It has high and low points, called vertices. An ellipse has four.', move: 5 },
    { say: t`Could there be just two, $p$ and $q$? Then $\kappa$ rises on one side of the line $pq$ and falls on the other, so $\oint \kappa' y\,ds \ne 0$.` },
    { say: t`But $\kappa y' = -x''$, so by parts that integral is $\oint x''\,ds$, the change of $x'$ round a closed curve: 0. So there are at least four.` },
    { say: 'Shape the oval. Count the dots. Can you ever get fewer than four?' },
  ], controls: [slider('b', 'flatness', -0.25, 0.25, 0.01, 0.1), slider('c', 'egg', -0.09, 0.09, 0.005, 0.04, (x) => x.toFixed(3))],
  draw(g, at, v) {
    const end = at(7), h0 = [mix(0.18, v.b, end), mix(0.015, v.c, end)], x0 = 2.156, count = range(360).filter((i) => { const [a, b, c] = [i - 1, i, i + 1].map((j) => 1 - 3 * h0[0] * Math.cos((2 * j * PI) / 180) - 8 * h0[1] * Math.cos((3 * j * PI) / 180 + 0.5)); return (b - a) * (c - b) <= 0 && b !== a; }).length, H = (x) => 1 + h0[0] * Math.cos(2 * x) + h0[1] * Math.cos(3 * x + 0.5), H1 = (x) => -2 * h0[0] * Math.sin(2 * x) - 3 * h0[1] * Math.sin(3 * x + 0.5), rho = (x) => 1 - 3 * h0[0] * Math.cos(2 * x) - 8 * h0[1] * Math.cos(3 * x + 0.5), oval = (x) => [H(x) * Math.cos(x) - H1(x) * Math.sin(x), H(x) * Math.sin(x) + H1(x) * Math.cos(x)], lim = (x) => { const r = 0.5 + 0.95 * Math.cos(x); return [r * Math.cos(x) - 0.5, r * Math.sin(x)]; }, bean = (x) => { const r = 1 + 0.42 * Math.sin(2 * x + 0.4); return [1.25 * r * Math.cos(x), 0.9 * r * Math.sin(x)]; };
    const A = 1 - at(1), B = only(at, 1), Cc = only(at, 2, 3), D = at(4); const run = (f, u, o) => { const p = f(u), q = f(u + 0.01), d = unit(sub(q, p)); g.arrow(p, add(p, by(0.5, d)), { c: 'yellow', w: 3.5, o }); g.dot(p, { c: 'ink', r: 5, o }); };
    flat(g, O, 1.55, () => {
      if (A > 0) { g.line(along(oval, 0, TAU), { c: 'blue', w: 3, o: A }); run(oval, TAU * at(0), A); } if (B > 0) { g.line(along(lim, 0, TAU), { c: 'blue', w: 3, o: B }); run(lim, TAU * at(1), B); }
      if (Cc > 0) { const P = along(bean, 0, TAU, 240), u = unit(sub(bean(x0 - 0.01), bean(x0 + 0.01))), hh = (p) => -p[0] * u[1] + p[1] * u[0]; let top = P[0], bot = P[0]; for (const p of P) { if (hh(p) > hh(top)) top = p; if (hh(p) < hh(bot)) bot = p; } const mid = bean(x0); g.line(P, { c: 'blue', w: 3, o: Cc }); [top, bot, mid].forEach((p, i) => { g.line([sub(p, by(1.5, u)), add(p, by(1.5, u))], { c: i === 2 ? 'yellow' : 'soft', w: 1.8, o: Cc * each(at(2), i, 3) }); g.dot(p, { c: i === 2 ? 'yellow' : 'pink', r: 5, o: Cc }); }); const near = (p) => P.reduce((m, q, i) => (len(sub(q, p)) < len(sub(P[m], p)) ? i : m), 0); if (at(3) > 0) [top, bot, mid].forEach((p) => { const i = near(p), d = unit(sub(P[(i + 1) % 240], P[(i + 239) % 240])); g.arrow(p, add(p, by(0.55, d)), { c: 'red', w: 3.5, o: Cc * at(3) }); }); }
      if (D > 0) { g.line(along(oval, 0, TAU), { c: 'blue', w: 3, o: D }); const vs = []; for (let i = 0; i < 360; i++) { const [a, b, c] = [i - 1, i, i + 1].map((j) => rho((j * PI) / 180)); if ((b - a) * (c - b) <= 0 && b !== a) vs.push((i * PI) / 180); } vs.forEach((x, i) => g.dot(oval(x), { c: rho(x) < rho(x + 0.1) ? 'red' : 'green', r: 6, o: D * (i < 2 ? 1 : 1 - only(at, 5, 6)) })); if (!at(5)) run(oval, TAU * at(4), D); const pq = only(at, 5, 6); if (pq > 0) { const p = oval(vs[0]), q = oval(vs[1]); g.line([p, q], { c: 'yellow', w: 2, o: pq }); g.tex('p', p, { dx: 14, c: 'yellow', o: pq }); g.tex('q', q, { dx: -14, c: 'yellow', o: pq }); } }
    });
    row(g, 0, t`\text{vertices: } ${count}`, D * (1 - at(5)) + end, 'yellow');
    row(g, 0, t`\kappa > 0`, A * at(0), 'yellow'); row(g, 0, t`\kappa > 0, \text{ rotation index } 2`, B, 'red'); row(g, 0, t`\text{three heights, two directions}`, Cc, 'yellow'); row(g, 0, t`\text{only two vertices} \Rightarrow \oint \kappa' y\,ds \ne 0`, only(at, 5, 6), 'red'); row(g, 1, t`\oint \kappa' y\,ds = -\oint \kappa y'\,ds = \oint x''\,ds = 0`, only(at, 6), 'green');
  } },
  '1.12': { title: 'Tracks side by side, and constant width', beats: [
    { say: t`An athletics track. The runner in the lane at distance $d$ outside runs further. By how much?`, move: 4 },
    { say: 'On a straight nothing is gained. On a bend the outer lane is longer by the angle turned times $d$.' },
    { say: t`In one lap the angle turned is $2\pi$, whatever the shape. So the extra length is always $2\pi d$.` },
    { say: t`The strip between them is swept with speed equal to the length, so its area is $Ld + \pi d^2$.` },
    { say: 'Now a closed curve that is not a circle, between two parallel lines that touch it. Turn the lines round it.', move: 6 },
    { say: t`Their distance never changes. Opposite tangents turn about the same axis: $\rho(\theta) + \rho(\theta + \pi)$ is always the width $w$.` },
    { say: t`Add that over half a turn: the length is $\pi w$, the same as for a circle of that width. The area is smaller.` },
    { say: 'Bulge the shape and turn the lines.' },
  ], controls: [slider('b', 'bulge', 0, 0.12, 0.005, 0.09, (x) => x.toFixed(3)), slider('a', 'angle', 0, 360, 2, 40, (x) => `${n0(x)}°`)],
  draw(g, at, v) {
    const end = at(7), tr = 1 - at(4), d = 0.32 * at(0); if (tr > 0) flat(g, O, 1.45, () => { const base = (r) => range(121, (i) => { const a = (TAU * i) / 120, x = Math.abs(((a + PI / 2) % TAU + TAU) % TAU) < PI ? 0.85 : -0.85, w = 1 + 0.12 * Math.cos(a); return [x * 1 + r * Math.cos(a) * w, r * Math.sin(a)]; }); const s = 0.72; if (at(3) > 0) g.poly(base(s + d), { c: 'green', w: 0, fill: 0.35 * at(3), o: tr }); g.poly(base(s), { c: 'blue', w: 3, fill: at(3) > 0 ? 1 * 0.0 : 0, o: tr }); g.line(base(s + d), { c: 'yellow', w: 3, o: tr * at(0) }); if (at(1) > 0) { const c = [0.85, 0]; g.poly([c, ...range(11, (i) => add(c, [1.12 * (s + d) * Math.cos(-0.6 + i * 0.12), (s + d) * Math.sin(-0.6 + i * 0.12)]))], { c: 'pink', w: 1.5, fill: 0.2, o: tr * at(1) }); g.line([[-0.4, s], [-0.4, s + d]], { c: 'pink', w: 2, o: tr * at(1) }); g.line([[0.4, s], [0.4, s + d]], { c: 'pink', w: 2, o: tr * at(1) }); } });
    const o = at(4); if (o > 0) { const b = mix(0.09, v.b, end), th = end ? (v.a * PI) / 180 : TAU * at(4) * 0.75 + 0.6, h = (x) => 1 + b * Math.cos(3 * x), f = (x) => [h(x) * Math.cos(x) + 3 * b * Math.sin(3 * x) * Math.sin(x), h(x) * Math.sin(x) - 3 * b * Math.sin(3 * x) * Math.cos(x)]; flat(g, O, 1.76, () => { g.poly(along(f, 0, TAU, 160), { c: 'blue', w: 3, fill: 0.15, o }); const u = dir(th), w = dir(th + PI / 2, 2.2); [h(th), -h(th + PI)].forEach((k) => g.line([add(by(k, u), w), sub(by(k, u), w)], { c: 'yellow', w: 2.5, o })); [f(th), f(th + PI)].forEach((p) => g.dot(p, { c: 'pink', r: 5, o })); const s = by(1.25, dir(th + PI / 2)); g.arrow(add(s, O), add(s, by(h(th), u)), { c: 'soft', w: 1.8, o }); g.arrow(add(s, O), add(s, by(-h(th + PI), u)), { c: 'soft', w: 1.8, o }); g.line([f(th), f(th + PI)], { c: 'pink', w: 1.8, dash: true, o: at(5) * o }); }); row(g, 0, t`\text{width: } ${n2(h(th) + h(th + PI))}`, o, 'yellow'); row(g, 1, t`L = \int_0^{\pi} (\rho(\theta) + \rho(\theta + \pi))\,d\theta = \pi w`, at(6) * (1 - end), 'blue'); row(g, 1, t`\text{length: } ${n2(TAU)}`, end, 'blue'); rowR(g, 1, t`\text{area: } ${n2(PI - 4 * PI * b * b)}`, end, 'green'); rowR(g, 0, t`\text{circle: } ${n2(PI)}`, end); }
    row(g, 0, t`\text{extra on a bend: } \text{angle} \cdot d`, at(1) * (1 - at(2)), 'pink'); row(g, 0, t`L_d = L + 2\pi d`, at(2) * tr, 'yellow'); row(g, 1, t`\text{strip} = \int_0^d (L + 2\pi u)\,du = Ld + \pi d^2`, at(3) * tr, 'green');
  } },
  '1.13': { title: 'How much a closed curve must bend', beats: [
    { say: t`Carry the unit tangent of a closed space curve to a sphere. It draws a closed path there, with speed $\kappa$.`, move: 5 },
    { say: t`So the total curvature $\int \kappa\,ds$ is the length of that path.` },
    { say: t`If the path were shorter than $2\pi$, like the red one, it would fit in one open half of the sphere: on one side of some great circle, drawn in pink.`, move: 3 },
    { say: t`Then the curve would always be rising in the direction $u$, and could never come back. So $\int \kappa\,ds \ge 2\pi$.` },
    { say: t`Heights say more. The path crosses the great circle with pole $u$ each time the height along $u$ has a maximum or a minimum.` },
    { say: t`Averaged over all directions $u$, the number of crossings gives the length back: $\int \kappa = \pi \cdot (\text{average count})$.` },
    { say: 'If some direction has just one maximum and one minimum, every level cuts the curve twice. Join the pairs: a disc fills it. No knot.', move: 4 },
    { say: t`So a knot has at least 4 in almost every direction, and $\int \kappa \ge 4\pi$. Turn the direction and count.` },
  ], controls: [slider('a', 'direction', 0, 180, 3, 40, (x) => `${n0(x)}°`), slider('b', 'tilt', 0, 180, 3, 60, (x) => `${n0(x)}°`)],
  draw(g, at, v) {
    const end = at(7), kn = Math.max(at(4) * (1 - at(6)), end), ring = (x) => [1.5 * Math.cos(x), 1.2 * Math.sin(x), 0.45 * Math.sin(2 * x + 0.5)], f = kn > 0.5 ? knot : ring, sc = kn > 0.5 ? 0.42 : 0.8, N = 180, P = along(f, 0, TAU, N).map((p) => by(sc, p)), T = range(N + 1, (i) => unit(sub(P[(i + 1) % N], P[(i + N - 1) % N]))), C = cam(20, 28, { at: [108, 110], k: 66 }), S = cam(20, 28, { at: [300, 110], k: 74 }), i = Math.round(N * at(0));
    const disc = only(at, 6); if (disc > 0) range(29).forEach((j) => { const lv = -1.15 + j * 0.082, x = clamp(lv / 1.2, -1, 1), a = Math.asin(x), p = by(sc, ring(a)), q = by(sc, ring(PI - a)); line3(g, C, [p, q], { c: 'green', w: 2, o: disc * each(at(6), j, 29) }); });
    line3(g, C, P, { c: 'blue', w: 3 }); globe(g, S, { o: 0.7 }); line3(g, S, T.slice(0, Math.max(2, i + 1)), { c: 'yellow', w: 3, ball: true, back: 0.35, o: 1 - 0.8 * only(at, 2, 3) }); if (!at(4)) { arrow3(g, C, P[i % N], by(0.55, T[i % N]), { c: 'yellow', w: 4 }); arrow3(g, S, [0, 0, 0], T[i % N], { c: 'yellow', w: 2.5 }); }
    const half = only(at, 2, 3), u = end ? ball((v.a * PI) / 180, (v.b * PI) / 180) : half > 0 ? unit([0.4, -0.5, 0.9]) : disc > 0 ? [0, 1, 0] : ball(0.9 + 1.2 * at(5), 1.1), dirO = Math.max(half, only(at, 4, 5), disc, end); if (dirO > 0) { const e1 = unit(cross(u, [0.3, 0.2, 1])), e2 = cross(u, e1), ringU = range(61, (j) => add(by(Math.cos((TAU * j) / 60), e1), by(Math.sin((TAU * j) / 60), e2))); line3(g, S, ringU, { c: 'pink', w: 2.5, ball: true, o: dirO }); arrow3(g, S, [0, 0, 0], by(1.18, u), { c: 'pink', w: 3, o: dirO }); arrow3(g, C, [0, 0, 0], by(0.9, u), { c: 'pink', w: 3, o: dirO }); let n = 0; range(N).forEach((j) => { if (dot(T[j], u) >= 0 !== dot(T[j + 1], u) >= 0) { n++; if (!half) { dot3(g, C, P[j], { c: 'red', r: 5, o: dirO }); dot3(g, S, T[j], { c: 'red', r: 4, o: dirO * (S(T[j])[2] > 0 ? 1 : 0.4) }); } } }); row(g, 0, t`\text{maxima and minima along } u: ${n}`, dirO * (1 - half), 'red'); if (half > 0) { const cap = range(41, (j) => { const q = add(add(by(0.75, u), by(0.45 * Math.cos((TAU * j) / 40), e1)), by(0.35 * Math.sin((TAU * j) / 40), e2)); return unit(q); }); line3(g, S, cap, { c: 'red', w: 3, ball: true, o: half, upto: at(2) }); } }
    word(g, 'curve', 108, 200, { c: 'soft', align: 'center', size: 12 }); word(g, 'tangents', 300, 200, { c: 'soft', align: 'center', size: 12 }); row(g, 0, t`\int \kappa\,ds = \text{length of the path}`, at(1) * (1 - at(2)), 'yellow'); row(g, 0, t`T \cdot u > 0 \ \Rightarrow\ \int T \cdot u\,ds > 0`, half, 'red'); row(g, 1, t`\text{closed: } \int T \cdot u\,ds = 0`, only(at, 3), 'yellow'); row(g, 1, t`\int \kappa\,ds = \tfrac14\int_{S^2} n(u)\,dA`, only(at, 5), 'yellow'); row(g, 1, t`\text{knot: } n(u) \ge 4 \text{ almost always} \Rightarrow \int \kappa \ge 4\pi`, end, 'yellow');
  } },
};
void mix; void rowC; void math; void path;
