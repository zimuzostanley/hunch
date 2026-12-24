// Lessons for chapters 25 to 39 added in the second pass.
import { O, RAD, V, add, amounts, ap, area, by, clamp, col, dot, during, grab, grip, hud, len, mat, mix, mm, n1, n2, note, pair, ray, rot, row, see, seeded, slider, sub, through } from './lib.js';

const I2 = [1, 0, 0, 1], plusM = (a, b, t = 1) => a.map((x, i) => x + t * b[i]);

export default {
  25.1: {
    title: 'Small steps that add up to an exponential', view: V,
    beats: [
      { say: 'The velocity here is always square to the position: $\\vec u\' =A\\vec u$ with a quarter turn for $A$. Walk straight ahead for 1.6 seconds and you fly off the circle.' },
      { say: 'Stop halfway and look again at which way to go. Better. Stop more often: 4 steps, 8 steps, 16.', move: 6 },
      { say: 'One short step of time $\\frac tn$ multiplies the position by $I + \\frac tnA$. So $n$ of them multiply it by $(I + \\frac tnA)^n$.', move: 2 },
      { say: 'With endless tiny steps you stay on the circle. That limit is the matrix $e^{At}$. Here it is the rotation through angle $t$.', move: 3 },
      { say: 'Multiply out and you get a sum of arrows: $\\vec u + tA\\vec u + \\frac{t^2}{2}A^2\\vec u + \\dots$ Each turns by a right angle, and they close in on the same point.', move: 6 },
      { say: 'Add a pull towards the centre: $A - \\frac3{10}I$. It commutes with $A$, so the flow is the same rotation, times $e^{-0.3t}$.', move: 5 },
      { say: 'Set the time and the number of steps. Why do too few steps always end up outside?' },
    ],
    controls: [slider('t', 'time', 0.5, 6, 0.1, 4, n1), slider('n', 'steps', 1, 40, 1, 12)],
    draw(g, at, v) {
      const end = at(6), Q = [0, -1, 1, 0], u = [2, 0], pull = 0.3 * at(5) * (1 - end), A = plusM(Q, I2, -pull), t = mix(mix(1.6, 5.5, at(5)), v.t, end), n = end > 0.5 ? v.n : at(3) > 0 ? 200 : Math.round(2 ** (4 * at(1))), exact = (s) => by(2 * Math.exp(-pull * s), [Math.cos(s), Math.sin(s)]);
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.circle(O, 2, { c: 'soft', w: 1.5, dash: true, o: at(0) });
      for (let i = 0; i < 16; i++) for (const R of [1, 2, 3]) { const p = ray(i * 22.5 + R * 20, R), d = by(0.2, ap(A, p)); g.arrow(p, add(p, d), { c: 'blue', w: 1.3, o: 0.4 * at(0), head: 5 }); }
      const pts = [u]; let x = u; const E = plusM(I2, A, t / n); for (let i = 0; i < n; i++) pts.push((x = ap(E, x)));
      const series = at(4) * (1 - at(5)); g.line(Array.from({ length: 81 }, (_, i) => exact((t * i) / 80)), { c: 'green', w: 3, upto: at(3), o: 0.9 });
      g.line(pts, { c: 'pink', w: 3, upto: during(at(0), 0.3, 1), o: 1 - 0.8 * series }); if (n < 60) pts.forEach((p, i) => g.dot(p, { c: 'pink', r: n > 20 ? 2.5 : 4, o: during(at(0), 0.3, 1) * (i <= n ? 1 : 0) }));
      if (series > 0) { let p = O, term = u; const cs = ['yellow', 'blue', 'red']; for (let k = 0; k < 9; k++) { const q = add(p, term), s = during(series, k / 9, (k + 1) / 9); g.arrow(p, q, { c: cs[k % 3], w: 3, upto: s, o: s > 0 ? 1 : 0 }); p = q; term = by(t / (k + 1), ap(A, term)); } }
      g.dot(exact(t), { c: 'green', r: 7, o: at(3) }); g.dot(u, { c: 'ink', r: 6, o: at(0) });
      note(g, n >= 60 ? '\\text{endless steps}' : `${n}\\text{ step${n > 1 ? 's' : ''}}`, 14, 24, 110, { c: 'pink', o: at(0) });
      note(g, at(5) > 0 && end < 0.5 ? 'e^{(A - 0.3I)t} = e^{-0.3t}e^{At}' : at(4) > 0 && end < 0.5 ? '\\textstyle\\sum\\frac{t^k}{k!}A^k\\vec u' : at(3) > 0 ? '(I + \\frac tnA)^n \\to e^{At}' : '(I + \\frac tnA)^n', 386, 26, at(5) > 0 && end < 0.5 ? 190 : at(4) > 0 && end < 0.5 ? 84 : 150, { align: 'right', c: 'green', t: 30, o: at(2) });
    },
  },
  26.1: {
    title: 'Why symmetry makes a right angle', view: V,
    beats: [
      { say: 'Two arrows, $\\vec x$ and $\\vec y$, and where a symmetric matrix sends them: the paler arrows $A\\vec x$ and $A\\vec y$.' },
      { say: 'Drop $A\\vec x$ onto the line of $\\vec y$, and $A\\vec y$ onto the line of $\\vec x$. The shadows differ. But multiply each by the length of the arrow it falls on, and the numbers agree.', move: 3 },
      { say: 'Swing $\\vec y$ around. Both numbers change, always together: $A\\vec x \\cdot \\vec y = \\vec x \\cdot A\\vec y$. That is what symmetry means.', move: 6 },
      { say: 'Now put $\\vec x$ on an eigenvector line, with stretch 2. The left number is then exactly $2(\\vec x \\cdot \\vec y)$.', move: 4 },
      { say: 'Put $\\vec y$ on the other line, with stretch 0.75. The right number is $0.75(\\vec x \\cdot \\vec y)$. They still agree, so $\\vec x \\cdot \\vec y$ has to be 0.', move: 4 },
      { say: 'Make the two corner entries different. The numbers come apart, and the eigenvector lines lose their right angle.', move: 4 },
      { say: 'Drag the arrows and change the corners. When do the numbers agree by luck, for a matrix that isn’t symmetric?' },
    ],
    controls: [slider('d', 'gap between corners', -1, 1, 0.1, 0.6, n1)], state: { x: [2, 0.4], y: [-0.4, 1.8] }, drag: [grab('x', [-2.4, 2.4, -1.8, 1.8]), grab('y', [-2.4, 2.4, -1.8, 1.8])],
    draw(g, at, v) {
      const end = at(6), d = mix(0.5 * at(5), v.d / 2, end), A = [1.75, 0.5 + d, 0.5 - d, 1], T = 1.375, disc = 0.375 ** 2 + 0.25 - d * d, w = Math.sqrt(Math.max(disc, 0)), lines = [T + w, T - w].map((l) => { const p = [0.5 + d, l - 1.75], q = [l - 1, 0.5 - d]; const z = len(p) > len(q) ? p : q; return by(1 / (len(z) || 1), z); });
      const e1 = by(2.1, ray(26.565)), e2 = by(2, ray(116.565)), y1 = ray(65 + 220 * at(2), 2), x = mix(mix([2, -0.5], e1, at(3)), v.x, end), y = mix(mix(y1, e2, at(4)), v.y, end), Ax = ap(A, x), Ay = ap(A, y), left = dot(Ax, y), right = dot(x, Ay);
      g.grid(undefined, { c: 'faint', o: 0.5 });
      if (disc > 0) lines.forEach((l) => through(g, O, l, { c: 'yellow', w: 2, dash: true, o: 0.8 * Math.max(at(3), end) }));
      const drop = at(1), fall = (p, q, c) => { const f = by(dot(p, q) / (dot(q, q) || 1), q); g.line([p, f], { c, w: 1.5, dash: true, o: 0.8 * drop }); g.line([O, f], { c, w: 7, o: 0.35 * drop }); g.dot(f, { c, r: 4, o: drop }); };
      fall(Ax, y, 'green'); fall(Ay, x, 'pink');
      g.arrow(O, Ax, { c: 'green', w: 2.5, o: 0.55, upto: during(at(0), 0.4, 1) }); g.arrow(O, Ay, { c: 'pink', w: 2.5, o: 0.55, upto: during(at(0), 0.4, 1) });
      g.arrow(O, x, { c: 'green', w: 5, upto: during(at(0), 0, 0.5) }); g.arrow(O, y, { c: 'pink', w: 5, upto: during(at(0), 0, 0.5) }); grip(g, x, end, 'green'); grip(g, y, end, 'pink');
      const agree = Math.abs(left - right) < 0.005; note(g, `A\\vec x \\cdot \\vec y = {${n2(left)}}`, 14, 24, 140, { c: 'green', o: at(1) }); note(g, `\\vec x \\cdot A\\vec y = {${n2(right)}}`, 386, 24, 140, { align: 'right', c: agree ? 'pink' : 'red', o: at(1) });
      note(g, `A = ${mat(A, n2)}`, 14, 270, 150, { t: 46, size: 14, o: at(0) });
    },
  },
  27.1: {
    title: 'Never turned by a right angle', view: V,
    beats: [
      { say: 'An arrow $\\vec x$, and the line square to it. A matrix sends $\\vec x$ to $A\\vec x$. Which side of the line does it land on?' },
      { say: 'The same side as $\\vec x$ means $\\vec x \\cdot A\\vec x > 0$. Swing $\\vec x$ all the way round. For this matrix $A\\vec x$ never crosses the line.', move: 7 },
      { say: 'That is what positive definite means: no vector is turned by $90^\\circ$ or more. So no vector is reversed, and every eigenvalue is positive.', move: 2 },
      { say: 'Now raise the two corner entries. The entries are all positive, but some directions have started to fail: the red ones.', move: 5 },
      { say: 'Here is one that fails. $(-1, 1.2)$ is sent across the line, so the form is negative there.', move: 3 },
      { say: 'It breaks when the determinant reaches 0. Then one whole line is sent to $\\vec 0$, and just beyond it $A\\vec x$ comes out the other side.', move: 5 },
      { say: 'Turn $\\vec x$ and change the corners. Which directions fail first?' },
    ],
    controls: [slider('t', 'corner entries', -2, 2, 0.05, 1.5, n2), slider('a', 'angle of x', 0, 360, 1, 120, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), D = Math.sqrt(1.4 * 0.8), t = mix(mix(mix(0.5, 1.6, at(3)), D, at(5)), v.t, end), A = [1.4, t, t, 0.8], a = mix(mix(mix(30, 390, at(1)), 487.09, at(4)), v.a, end), x = ray(a, 1.6), y = ap(A, x), q = dot(x, y), bad = q < -0.004, form = (s) => dot(ray(s), ap(A, ray(s)));
      g.grid(undefined, { c: 'faint', o: 0.5 });
      const side = ray(a + 90, 7), over = by(8 / 1.6, x); g.poly([side, by(-1, side), add(by(-1, side), over), add(side, over)], { c: 'green', w: 0, fill: 0.08, o: at(0) }); through(g, O, side, { c: 'soft', w: 1.5, dash: true, o: at(0) });
      for (let i = 0; i < 72; i++) { const ok = form(i * 5) > 0.004, p = ray(i * 5, 1.6); g.dot(p, { c: ok ? 'green' : 'red', r: ok ? 2.5 : 4.5, o: at(1) }); }
      g.arrow(O, y, { c: bad ? 'red' : 'yellow', w: 4, upto: during(at(0), 0.5, 1) }); g.arrow(O, x, { c: 'blue', w: 4, upto: during(at(0), 0, 0.5) }); if (len(y) < 0.08) g.dot(O, { c: 'yellow', r: 6, o: at(5) });
      note(g, `\\vec x \\cdot A\\vec x = {${n2(q)}}`, 14, 24, 140, { c: bad ? 'red' : 'green', o: during(at(1), 0, 0.2) }); note(g, `A = ${mat(A, n2)}`, 14, 268, 150, { t: 46, size: 14, o: at(0) }); note(g, `\\det A = {${n2(1.12 - t * t)}}`, 386, 24, 130, { align: 'right', c: 1.12 - t * t < -0.004 ? 'red' : 'soft', o: at(3) });
      note(g, '\\lambda_1, \\lambda_2 > 0', 386, 268, 110, { align: 'right', c: 'green', o: at(2) * (1 - at(3)) });
    },
  },
  28.1: {
    title: 'One map, many matrices', view: V,
    beats: [
      { say: 'A map of the plane, drawn without numbers: each white point goes to the end of its arrow. To write it down as a matrix we need a grid.' },
      { say: 'Tilt the grid. The arrows stay put, because the map hasn’t changed. The numbers in the matrix do: this is $P^{-1}AP$.', move: 5 },
      { say: 'Trace and determinant refuse to move, whatever grid you choose. They belong to the map, not to the grid.', move: 5 },
      { say: 'Lay the two grid directions along the eigenvector lines. Now the matrix has nothing off its diagonal.', move: 5 },
      { say: 'Another map, with only one eigenvector line. Lay the green direction along it. The top right corner will not go to 0, however you turn the other one.', move: 7 },
      { say: 'The best you can do is stretch the pink direction until that corner is 1. That is the Jordan form.', move: 4 },
      { say: 'Turn both directions. Which entry becomes 0 when green lies on the eigenvector line?' },
    ],
    controls: [slider('a', 'green direction', -10, 80, 1, 60, (x) => `${x}°`), slider('b', 'pink direction', 90, 180, 1, 110, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), p = ray(20), q = ray(100), S0 = [p[0], q[0], p[1], q[1]], inv = (m) => { const d = m[0] * m[3] - m[1] * m[2]; return [m[3] / d, -m[1] / d, -m[2] / d, m[0] / d]; }, A1 = mm(mm(S0, [1.5, 0, 0, 0.5]), inv(S0)), e = ray(30), f = ray(120), A2 = [1 + e[0] * f[0], e[0] * f[1], e[1] * f[0], 1 + e[1] * f[1]], swap = during(at(4), 0, 0.25), A = mix(A1, A2, swap);
      let a = mix(mix(mix(mix(0, 40, at(1)), -30, at(2)), 20, at(3)), 30, during(at(4), 0.2, 0.45)), b = mix(mix(mix(mix(90, 145, at(1)), 60, at(2)), 100, at(3)), 90, at(4)) + 45 * Math.sin(at(4) * 2 * Math.PI) * (at(4) > 0.45 ? 1 : 0); if (at(4) > 0.2 && at(4) < 1) b = Math.max(b, a + 12);
      if (end > 0) { a = v.a; b = v.b; }
      const u = ray(a), w = ray(b, mix(1, 1 / Math.cos(30 * RAD), at(5) * (1 - end))), P = [u[0], w[0], u[1], w[1]], B = mm(mm(inv(P), A), P);
      g.grid(P, { c: 'blue', o: 0.28, n: 14 });
      const line = Math.max(at(3) * (1 - swap), 0), one = Math.max(during(at(4), 0.25, 0.4), end); through(g, O, p, { c: 'yellow', w: 2, dash: true, o: 0.8 * line }); through(g, O, q, { c: 'yellow', w: 2, dash: true, o: 0.8 * line }); through(g, O, e, { c: 'yellow', w: 2, dash: true, o: 0.8 * one });
      [[2, 0.6], [0.4, 2.1], [-1.9, 1], [-1.4, -1.5], [0.8, -1.9], [2.7, -1.1]].forEach((x, i) => { const s = during(at(0), i / 8, (i + 2) / 8), y = ap(A, x); g.arrow(x, y, { c: 'ink', w: 2, o: 0.75, upto: s }); g.dot(x, { c: 'ink', r: 4, o: s }); });
      g.arrow(O, u, { c: 'green', w: 5, o: at(0) }); g.arrow(O, w, { c: 'pink', w: 5, o: at(0) });
      note(g, `\\text{in this grid: }${mat(B, n2)}`, 14, 34, 200, { t: 50, size: 14, o: at(0) }); note(g, `\\operatorname{tr} = {${n2(A[0] + A[3])}},\\quad \\det = {${n2(A[0] * A[3] - A[1] * A[2])}}`, 14, 280, 190, { c: 'yellow', o: at(2) });
    },
  },
  29.1: {
    title: 'There is always a pair that stays square', view: [-3.4, 3.4, -2.55, 2.55],
    beats: [
      { say: 'Two arrows of length 1 at right angles, green and pink. A matrix sends them to the longer pair, and the right angle is gone: their dot product isn’t 0.' },
      { say: 'Turn the pair by $90^\\circ$. Green ends where pink was, and pink ends opposite to where green was. So the dot product has the same size and the other sign.', move: 6 },
      { say: 'It changed smoothly from one sign to the other. Somewhere on the way it was 0. Go back to that place: this pair is still square after the map.', move: 5 },
      { say: 'The two images are the axes of the ellipse. Their lengths are the singular values $\\sigma_1$ and $\\sigma_2$.', move: 4 },
      { say: 'Any other unit vector is $a\\vec v_1 + b\\vec v_2$ with $a^2 + b^2 = 1$. Its image has squared length $a^2\\sigma_1^2 + b^2\\sigma_2^2$, always between the two.', move: 7 },
      { say: 'Nothing here needed eigenvectors. This shear has a single eigenvector line, and it still has its square pair.', move: 5 },
      { say: 'Turn the pair and change the shear. Can you find a matrix for which every pair stays square?' },
    ],
    controls: [slider('a', 'turn', 0, 180, 1, 70, (x) => `${x}°`), slider('k', 'shear', -2, 2, 0.1, 1.2, n1)],
    draw(g, at, v) {
      const end = at(6), shear = Math.max(at(5), end), A = mix([1.6, 1, 0.3, 1.2], [1, mix(1.2, v.k, end), 0, 1], shear), G = [A[0] ** 2 + A[2] ** 2, A[0] * A[1] + A[2] * A[3], A[1] ** 2 + A[3] ** 2], best = Math.atan2(2 * G[1], G[0] - G[2]) / 2 / RAD, a = mix(mix(mix(5, 95, at(1)), best, at(2)), v.a, end), u = ray(a), w = ray(a + 90), Au = ap(A, u), Aw = ap(A, w), d = dot(Au, Aw), square = Math.abs(d) < 0.012;
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.circle(O, 1, { c: 'soft', w: 1.5, dash: true, o: at(0) });
      g.line(Array.from({ length: 73 }, (_, i) => ap(A, ray(i * 5))), { c: 'yellow', w: 2, o: 0.75 * at(3), upto: at(3) });
      const four = at(4) * (1 - at(5)); if (four > 0) { const x = ray(best + 360 * at(4)), y = ap(A, x); g.arrow(O, x, { c: 'blue', w: 2.5, o: four }); g.arrow(O, y, { c: 'yellow', w: 4, o: four }); }
      const s = during(at(0), 0.5, 1); g.arrow(O, Au, { c: 'green', w: 4, upto: s }); g.arrow(O, Aw, { c: 'pink', w: 4, upto: s }); g.arrow(O, u, { c: 'green', w: 2.5, upto: during(at(0), 0, 0.4), o: 0.7 }); g.arrow(O, w, { c: 'pink', w: 2.5, upto: during(at(0), 0, 0.4), o: 0.7 });
      if (square) { const p = by(0.3 / len(Au), Au), q = by(0.3 / len(Aw), Aw); g.line([p, add(p, q), q], { c: 'yellow', w: 2.5, o: Math.max(at(2), end) }); }
      note(g, `A\\vec v_1\\cdot A\\vec v_2 = {${n2(d)}}`, 14, 24, 160, { c: square ? 'yellow' : 'ink', o: s }); note(g, `\\text{lengths } ${n2(len(Au))},\\ ${n2(len(Aw))}`, 386, 24, 150, { align: 'right', c: 'soft', o: at(3) }); note(g, `A = ${mat(A, n2)}`, 14, 270, 150, { t: 46, size: 14, o: at(0) });
    },
  },
  30.1: {
    title: 'Centre first, then mind the units', view: V,
    beats: [
      { say: 'A cloud of points, some way from the origin. We want the line through the origin that catches the largest total of squared shadows.' },
      { say: 'Turn the line and watch the share it catches. The winner points at the cloud. It says where the cloud is, not what shape it has.', move: 5 },
      { say: 'So move the average, the green dot, to the origin. The same line now does badly, and the best one runs along the cloud.', move: 7 },
      { say: 'Now measure the first feature in a smaller unit. Its numbers get larger, so the cloud stretches sideways.', move: 5 },
      { say: 'The best line turns towards the stretched axis. The dashed line is the old answer in the new unit. They differ, though the data is the same.', move: 5 },
      { say: 'When units differ, divide each feature by its own standard deviation. Then no choice of unit can change the answer.', move: 6 },
      { say: 'Move the cloud and change the unit. When does the best line ignore the shape of the cloud?' },
    ],
    controls: [slider('m', 'distance', 0, 1.2, 0.05, 0.6, n1), slider('u', 'unit', 0.3, 2, 0.05, 1, (x) => `×${n2(x)}`)],
    draw(g, at, v) {
      const r = seeded(11), raw = Array.from({ length: 26 }, () => { const p = 1.15 * (r() + r() + r() - 1.5) * 1.7, q = 0.52 * (r() + r() + r() - 1.5) * 1.7, t = -56 * RAD; return [p * Math.cos(t) - q * Math.sin(t), p * Math.sin(t) + q * Math.cos(t)]; }), av = (f) => raw.reduce((s, p) => s + f(p), 0) / raw.length, c = [av((p) => p[0]), av((p) => p[1])], base = raw.map((p) => [p[0] - c[0], p[1] - c[1]]), sd = [0, 1].map((j) => Math.sqrt(base.reduce((s, p) => s + p[j] ** 2, 0) / base.length));
      const end = at(6), un = mix(mix(1, 2.2, at(3)), 0.8 / sd[0], at(5)), uy = mix(1, 0.8 / sd[1], at(5)), sx = mix(un, v.u, end), sy = mix(uy, 1, end), off = mix(1 - at(2), v.m, end), m = [2.4 * off, 1.6 * off], pts = base.map((p) => [p[0] * sx + m[0], p[1] * sy + m[1]]);
      const ang = (P) => { const s = (f) => P.reduce((t, p) => t + f(p), 0); return Math.atan2(2 * s((p) => p[0] * p[1]), s((p) => p[0] ** 2 - p[1] ** 2)) / 2 / RAD; }, far = ang(base.map((p) => [p[0] + 2.4, p[1] + 1.6])), grain = ang(base), wide = ang(base.map((p) => [p[0] * 2.2, p[1]])), fair = ang(base.map((p) => [p[0] / sd[0], p[1] / sd[1]])), start = 125;
      const a = end > 0.5 ? ang(pts) : mix(mix(mix(mix(start, far, at(1)), grain, during(at(2), 0.55, 1)), wide, at(4)), fair, at(5)), d = ray(a), old = [Math.cos(grain * RAD) * 2.2, Math.sin(grain * RAD)], tot = pts.reduce((s, p) => s + dot(p, p), 0), got = pts.reduce((s, p) => s + dot(p, d) ** 2, 0), dash = at(3) * (1 - at(5));
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.line([by(-7, d), by(7, d)], { c: 'yellow', w: 2.5 }); if (dash > 0) { const k = by(1 / len(old), old); g.line([by(-6, k), by(6, k)], { c: 'pink', w: 2, dash: true, o: dash }); }
      pts.forEach((p) => { const q = by(dot(p, d), d); g.line([p, q], { c: 'red', w: 1, o: 0.55 * at(0) }); g.dot(p, { c: 'blue', r: 4 }); }); g.dot(O, { c: 'ink', r: 3.5 });
      g.dot(m, { c: 'green', r: 5.5 });
      note(g, `\\text{caught } ${Math.round((100 * got) / tot)}\\%`, 386, 24, 120, { align: 'right', c: 'yellow' }); 
    },
  },
  31.1: {
    title: 'One map, many tables', view: V, state: { b: [2, 0.5], c: [-0.5, 1.5] },
    beats: [
      { say: 'Here is one map. It drops every point straight onto the yellow line. That is the whole of it, and no numbers are needed.' },
      { say: 'To write it down we need a basis, green and pink. Their images are on the line. Counting each image in green and pink steps gives the two columns.' },
      { say: 'Now move the basis. The map goes on doing the same thing, but every entry of the table changes.', move: 5 },
      { say: 'Green goes onto the line, where the map leaves it alone: first column $(1, 0)$. Pink goes across the line, where it is sent to 0: second column $(0, 0)$.', move: 6 },
      { say: 'Two numbers never moved: the trace 1 and the determinant 0. They belong to the map. The entries belong to the grid.', move: 5 },
      { say: 'Drag green and pink. Can you make an entry as large as 5? Watch the trace while you try.' },
    ],
    drag: [grab('b'), grab('c')],
    draw(g, at, v) {
      const end = at(5), d = ray(30), pr = (p) => by(dot(p, d), d), way = (x0, x1, x2) => [0, 1].map((j) => mix(mix(mix(x0[j], x1[j], at(2)), x2[j], at(3)), x1[j] * 0.8, Math.sin(at(4) * Math.PI))), b = v && end > 0 ? [0, 1].map((j) => mix(by(1.6, d)[j], v.b[j], end)) : way([1.4, 0], [1.6, -1], by(1.6, d)), c = v && end > 0 ? [0, 1].map((j) => mix(by(1.5, ray(120))[j], v.c[j], end)) : way([0, 1.4], [1.1, 1.5], by(1.5, ray(120)));
      const D = b[0] * c[1] - b[1] * c[0], ok = Math.abs(D) > 0.12, ad = (p) => [(p[0] * c[1] - p[1] * c[0]) / D, (b[0] * p[1] - b[1] * p[0]) / D], pb = pr(b), pc = pr(c), on = at(1);
      if (ok && on > 0) for (let i = -8; i <= 8; i++) { through(g, by(i, c), b, { c: 'faint', w: 1, o: 0.7 * on }); through(g, by(i, b), c, { c: 'faint', w: 1, o: 0.7 * on }); }
      through(g, O, d, { c: 'yellow', w: 2.5 });
      const r = seeded(5), fall = at(0); for (let i = 0; i < 22; i++) { const p = [r() * 8 - 4, r() * 5.4 - 2.7], q = pr(p), t = during(fall, 0.25, 1), o = mix(1, 0.3, on); g.line([p, q], { c: 'blue', w: 1, o: 0.4 * o }); g.dot(add(p, by(t, sub(q, p))), { c: 'blue', r: 3.5, o }); }
      g.arrow(O, b, { c: 'green', w: 4, upto: on }); g.arrow(O, c, { c: 'pink', w: 4, upto: on });
      if (on > 0) { g.line([b, pb], { c: 'green', w: 1.5, dash: true, o: on }); g.line([c, pc], { c: 'pink', w: 1.5, dash: true, o: on }); g.dot(pb, { c: 'green', r: 5, o: on }); g.dot(pc, { c: 'pink', r: 5, o: on }); }
      if (end > 0) { grip(g, b, end, 'green'); grip(g, c, end, 'pink'); }
      const [p, s] = ad(pb), [q, t] = ad(pc); if (on > 0) { note(g, ok ? mat([p, q, s, t], n2) : '\\text{not a basis}', 14, 30, 140, { t: 46, size: 15, o: on }); if (ok) note(g, `\\text{trace } ${n2(p + t)}, \\text{ det } ${n2(p * t - q * s)}`, 386, 280, 150, { align: 'right', c: 'yellow', o: at(4) }); }
    },
  },
  32.1: {
    title: 'Why one side is conjugated', view: V,
    beats: [
      { say: 'A complex vector with two entries, green and pink. Each entry is an arrow with a length and an angle. How long is the whole vector?' },
      { say: 'Try squaring, as for real entries. Squaring a complex number squares its length but also doubles its angle.', move: 5 },
      { say: 'Now add the squares, one after the other. They pull in different directions, so the red total can be tiny, or 0, for a vector that isn’t 0.', move: 4 },
      { say: 'What we want is to lose the angle. The conjugate is the mirror image: same length, opposite angle.', move: 5 },
      { say: 'Multiply each entry by its conjugate. The angle is added once and taken away once, so both products land on the positive axis.', move: 6 },
      { say: 'Laid end to end they can only add up. The yellow total is the squared length, and it is 0 only if every entry is 0.', move: 4 },
      { say: 'Turn the two entries. Red is the plain sum of squares, yellow uses the conjugate. Which one never changes?' },
    ],
    controls: [slider('a', 'green', 0, 360, 1, 25, (x) => `${x}°`), slider('b', 'pink', 0, 360, 1, 130, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), r1 = 1.4, r2 = 1.2, a = mix(25, v.a, end), b = mix(112, v.b, end), pol = (r, t) => by(r, ray(t)), z = pol(r1, a), w = pol(r2, b), s1 = pol(r1 * r1, 2 * a), s2 = pol(r2 * r2, 2 * b), sqOn = at(1) * (1 - at(3)), cj = at(3), prod = at(4), sm = at(5);
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.line([[-5, 0], [5, 0]], { c: 'soft', w: 1.5 });
      g.circle(O, r1, { c: 'green', w: 1, dash: true, o: 0.35 * at(0) }); g.circle(O, r2, { c: 'pink', w: 1, dash: true, o: 0.35 * at(0) });
      if (sqOn > 0) { const t = at(1), tail = by(at(2), s1); g.arrow(O, pol(mix(r1, r1 * r1, t), a * (1 + t)), { c: 'green', w: 3, o: 0.75 * sqOn }); const q = pol(mix(r2, r2 * r2, t), b * (1 + t)); g.arrow(tail, add(tail, q), { c: 'pink', w: 3, o: 0.75 * sqOn }); }
      const red = Math.max(at(2) * (1 - at(3)), end); if (red > 0) g.arrow(O, add(s1, s2), { c: 'red', w: 4, o: red, upto: Math.max(during(at(2), 0.5, 1), end) });
      if (cj > 0) { const turnBack = (r, t, c) => { g.arrow(O, pol(mix(r, r * r, prod), mix(mix(t, -t, cj), 0, prod)), { c, w: 3, o: 0.75 * cj * (1 - sm) }); }; turnBack(r1, a, 'green'); turnBack(r2, b, 'pink'); }
      if (sm > 0) { const y = 0; g.arrow([0, y], [r1 * r1 * sm, y], { c: 'green', w: 5, o: sm }); g.arrow([r1 * r1 * sm, y], [r1 * r1 * sm + r2 * r2 * sm, y], { c: 'pink', w: 5, o: sm }); g.line([[0, -0.35], [sm * (r1 * r1 + r2 * r2), -0.35]], { c: 'yellow', w: 3, o: sm }); }
      g.arrow(O, z, { c: 'green', w: 4, upto: during(at(0), 0, 0.5) }); g.arrow(O, w, { c: 'pink', w: 4, upto: during(at(0), 0.4, 1) });
      const tot = len(add(s1, s2)); if (red > 0) note(g, `\\left|\\textstyle\\sum z_k^2\\right| = ${n2(tot)}`, 386, 26, 170, { align: 'right', c: 'red', o: red }); if (sm > 0) note(g, `\\textstyle\\sum \\bar z_kz_k = ${n2(r1 * r1 + r2 * r2)}`, 386, 276, 170, { align: 'right', c: 'yellow', o: sm });
    },
  },
  33.1: {
    title: 'Almost solving is not almost right', view: V, state: { p: [2.2, 1.2] },
    beats: [
      { say: 'Two equations are two lines, and the white dot is the solution. Someone offers the pink dot instead. How good is it?' },
      { say: 'We can’t see the white dot, or we’d be done. All we can check is how far pink misses each line. Those red gaps are the residual.' },
      { say: 'Here the gaps are tiny. Yet pink is far from the solution, because the lines are nearly parallel and pink sits in the crack.', move: 4 },
      { say: 'Slide pink along the crack. The error grows and grows, while the gaps stay small.', move: 6 },
      { say: 'Now let the lines cross squarely. The same dot misses by a lot, and small gaps would mean a small error.', move: 6 },
      { say: 'In general the relative error is at most the condition number times the relative residual. The residual alone tells you little.', move: 5 },
      { say: 'Drag pink and change the angle. Find a place with a large error and almost no gap.' },
    ],
    controls: [slider('t', 'angle', 4, 90, 1, 10, (x) => `${x}°`)], drag: [grab('p')],
    draw(g, at, v) {
      const end = at(6), mid = Math.sin(Math.PI * at(5)), t = mix(mix(mix(6, 84, at(4)), 40, mid), v.t, end), S = [-2.4, -1], d1 = ray(24 + t / 2), d2 = ray(24 - t / 2), along = ray(24), q = add(S, by(mix(2.6, 6, Math.sin(Math.PI * 0.5 * at(3))), along)), auto = add(q, by(0.12, ray(114))), p = end > 0 && v.p ? [0, 1].map((j) => mix(auto[j], v.p[j], end)) : auto;
      const foot = (d) => add(S, by(dot(sub(p, S), d), d)), f1 = foot(d1), f2 = foot(d2), g1 = len(sub(p, f1)), g2 = len(sub(p, f2)), on = at(1);
      g.grid(undefined, { c: 'faint', o: 0.5 }); through(g, S, d1, { c: 'blue', w: 2.5, o: at(0) }); through(g, S, d2, { c: 'green', w: 2.5, o: at(0) });
      if (at(2) > 0) g.line([S, p], { c: 'pink', w: 2, dash: true, o: 0.8 * at(2) });
      g.line([p, add(p, by(on, sub(f1, p)))], { c: 'red', w: 4 }); g.line([p, add(p, by(on, sub(f2, p)))], { c: 'red', w: 4 });
      g.dot(S, { c: 'ink', r: 6, o: during(at(0), 0.2, 0.6) }); g.dot(p, { c: 'pink', r: 6, o: during(at(0), 0.5, 1) }); if (end > 0) grip(g, p, end, 'pink');
      note(g, `\\text{gaps } ${n2(g1)},\\ ${n2(g2)}`, 14, 24, 130, { c: 'red', o: on }); note(g, `\\text{error } ${n2(len(sub(p, S)))}`, 386, 280, 110, { align: 'right', c: 'pink', o: at(2) });
    },
  },
  34.1: {
    title: 'What the bend is for', view: V,
    beats: [
      { say: 'Blue points and pink points at the corners of a square. Can one straight line put blue on one side and pink on the other?' },
      { say: 'Turn the line as you like: it always fails. The middle of the blue pair is also the middle of the pink pair, and it can’t be on both sides.', move: 5 },
      { say: 'So try a matrix first. This one sends $(x, y)$ to $(x + y, -x - y)$. All four land on a line, with blue at the ends and pink in the middle.', move: 5 },
      { say: 'Still no good. A matrix keeps straight lines straight and middles in the middle, so stacking ten of them would not help either.', move: 4 },
      { say: 'Now the bend, ReLU: every negative coordinate becomes 0. The line folds at the origin, and the two blue ends swing onto the axes.', move: 6 },
      { say: 'Pink is left in the corner, and one straight line does it. Matrix, bend, line: that is a small neural network.', move: 4 },
      { say: 'Let the bend fade in and move the line. How much bend is enough?' },
    ],
    controls: [slider('b', 'bend', 0, 1, 0.02, 0.3, n2), slider('c', 'line', 0, 2.5, 0.05, 1, n2)],
    draw(g, at, v) {
      const end = at(6), k = mix(at(2), 1, end), f = mix(at(4), v.b, end), corners = [[1, 1], [-1, -1], [1, -1], [-1, 1]].map((p) => by(1.4, p)), W = mix([1, 0, 0, 1], [0.9, 0.9, -0.9, -0.9], k), relu = (x) => (x < 0 ? x * (1 - f) : x), push = (p) => ap(W, p).map(relu), pts = corners.map(push), spin = 160 * at(1) * (1 - at(2)) + 175 * at(3);
      g.grid(undefined, { c: 'faint', o: 0.5 });
      const edge = (a, b) => Array.from({ length: 41 }, (_, i) => push(mix(a, b, i / 40))), [p, q, r, s] = corners; [[p, r], [r, q], [q, s], [s, p]].forEach(([a, b]) => g.line(edge(a, b), { c: 'soft', w: 2, o: 0.8 * at(0) }));
      const quest = Math.max(at(0) * (1 - at(2)), during(at(3), 0, 0.15) * (1 - at(4))); if (quest > 0) through(g, O, ray(70 + spin), { c: 'yellow', w: 2.5, o: quest });
      if (at(1) * (1 - at(2)) > 0) { const o = at(1) * (1 - at(2)); g.line([p, q], { c: 'blue', w: 1.5, dash: true, o }); g.line([r, s], { c: 'pink', w: 1.5, dash: true, o }); g.dot(O, { c: 'ink', r: 5, o }); }
      let say = () => {}; const cut = Math.max(at(5), end); if (cut > 0) { const c = mix(1, v.c, end); through(g, [c / 2, c / 2], [1, -1], { c: 'yellow', w: 3, o: cut }); if (end > 0) { const room = Math.min(pts[0][0] + pts[0][1] - c, pts[1][0] + pts[1][1] - c, c - 0.24), good = room > 0.08, near = !good && room > -0.08; say = () => note(g, good ? '\\text{separated}' : near ? '\\text{on the line}' : '\\text{not separated}', 386, 24, 130, { align: 'right', c: good ? 'green' : near ? 'yellow' : 'red', o: end }); } }
      pts.forEach((x, i) => g.dot(i === 3 ? add(x, by(k, [0.12, 0.12])) : x, { c: i < 2 ? 'blue' : 'pink', r: 7, o: during(at(0), i * 0.12, i * 0.12 + 0.4) })); say();
    },
  },
  35.1: {
    title: 'The energy of a network', view: V,
    beats: [
      { say: 'Two close groups with one link between them. Every point carries a number, drawn as a height: green above 0, pink below.' },
      { say: 'Each link adds the squared difference of its two ends. Red links cost a lot. The total is the energy $\\vec x\\cdot L\\vec x$.' },
      { say: 'If all heights are equal, the energy is 0. That is why 0 is always an eigenvalue of $L$. To learn more, we forbid it.', move: 5 },
      { say: 'New rule: the heights must add up to 0, and their squares to 6. Now some links have to pay. Let every point move towards its neighbours.', move: 7 },
      { say: 'It settles on the cheapest pattern: one group up, the other down, and the single link between them pays the most. The matrix found the bottleneck.', move: 4 },
      { say: 'Cut that link and let it settle again. Now two different levels cost nothing. A second eigenvalue 0 means two separate pieces.', move: 4 },
      { say: 'Change the strength of the middle link and run the settling. When does the pattern stop caring about the groups?' },
    ],
    controls: [slider('w', 'link', 0, 6, 0.1, 1, n1), slider('t', 'settling', 0, 1, 0.02, 1, n2)],
    draw(g, at, v) {
      const end = at(6), P = [[-3.6, -1], [-2.9, 0.9], [-1.5, -0.5], [1.5, -0.5], [2.9, 0.9], [3.6, -1]], w = mix(1 - at(5), v.w, end), E = [[0, 1, 1], [0, 2, 1], [1, 2, 1], [3, 4, 1], [3, 5, 1], [4, 5, 1], [2, 3, w]], unit = (x) => { const m = x.reduce((s, z) => s + z, 0) / 6, y = x.map((z) => z - m), n = Math.hypot(...y) || 1; return y.map((z) => (z * Math.sqrt(6)) / n); };
      const start = [1.3, -0.9, 0.6, -1.2, 1.1, -0.4], settle = (time, wt) => { let x = unit(start); const steps = Math.round(time * 90); for (let s = 0; s < steps; s++) { const d = x.map(() => 0); E.forEach(([i, j, c], k) => { const f = 0.06 * (k === 6 ? wt : c) * (x[j] - x[i]); d[i] += f; d[j] -= f; }); x = unit(x.map((z, i) => z + d[i])); } return x; };
      const a = settle(mix(at(3), v.t, end), mix(1, v.w, end)), flat = at(2) * (1 - during(at(3), 0, 0.15)), loose = at(5) * (1 - end) ? settle(1, 0) : a, x = a.map((z, i) => mix(mix(z, 0.8, flat), loose[i], at(5) * (1 - end))), cost = E.map(([i, j, c]) => c * (x[i] - x[j]) ** 2), total = cost.reduce((s, z) => s + z, 0), on = at(1);
      const top = (i) => [P[i][0], P[i][1] + x[i] * 0.75 * at(0)], split = at(4) * (1 - end); if (split > 0) g.line([[0, 2.1], [0, 2.1 - 4 * split]], { c: 'yellow', w: 2, dash: true, o: split });
      E.forEach(([i, j, c], k) => { if (c < 0.02) return; const h = clamp(cost[k] / 3, 0, 1) * on; g.line([P[i], P[j]], { c: 'soft', w: 1 + 1.2 * Math.min(c, 3), o: 0.8 }); if (h > 0) g.line([P[i], P[j]], { c: 'red', w: 2 + 7 * h, o: Math.min(1, 0.25 + h) }); });
      P.forEach((p, i) => { const c = x[i] >= 0 ? 'green' : 'pink'; g.line([p, top(i)], { c, w: 6, o: 0.85 }); g.dot(p, { c: 'ink', r: 5 }); g.dot(top(i), { c, r: 6, o: at(0) }); });
      note(g, `\\text{energy } ${n2(total)}`, 14, 24, 130, { c: 'red', o: on }); note(g, `\\text{sum of heights } ${n2(x.reduce((s, z) => s + z, 0))}`, 386, 280, 180, { align: 'right', c: 'soft', o: at(3) });
    },
  },
  36.1: {
    title: 'A marble and a wall', view: V,
    beats: [
      { say: 'A bowl seen from above. The rings join points of equal height, and the lowest point is $P$. A marble waits on the slope.' },
      { say: 'Let it go. It rolls to $P$ and stays: the ground is flat there, and nothing pulls any more.', move: 4 },
      { say: 'Now build a wall in front of $P$. The marble rolls again and hits it.', move: 4 },
      { say: 'The red pull is not straight at the wall. The green part of it runs along the wall, so the marble slides.', move: 4 },
      { say: 'It stops where nothing runs along the wall: the pull is square to it, and the ring only touches. The wall pushes back just as hard.' },
      { say: 'Move the wall towards $P$. The push gets weaker, and it is 0 at $P$. Behind $P$ the wall is not touched and does nothing.', move: 5 },
      { say: 'A wall can push but not pull. So its multiplier is never negative. Turn and move the wall. When is the push 0?' },
    ],
    controls: [slider('t', 'turn', -80, 80, 1, 30, (x) => `${x}°`), slider('c', 'distance', -1.5, 4, 0.05, 0.4, n1)],
    draw(g, at, v) {
      const end = at(6), Pt = [1.6, 0.8], S0 = [-2.2, 3.1], out = at(5) * (1 - end), n = ray(mix(30, v.t, end)), c = mix(mix(0.4, 2.7, out), v.c, end), d = dot(Pt, n) - c, F1 = d > 0 ? sub(Pt, by(d, n)) : Pt, wall = at(2);
      const s = (0.4 - dot(S0, ray(30))) / dot(sub(Pt, S0), ray(30)), hit = add(S0, by(s, sub(Pt, S0))), foot = sub(Pt, by(dot(Pt, ray(30)) - 0.4, ray(30))), go = (k) => k * k * (3 - 2 * k), mix2 = (a, b, k) => add(by(1 - k, a), by(k, b));
      const m = at(5) > 0 || end ? F1 : at(3) > 0 ? mix2(hit, foot, 0.6 * go(at(3)) + 0.4 * go(during(at(4), 0, 0.5))) : at(2) > 0 ? mix2(S0, hit, go(during(at(2), 0.45, 1))) : mix2(S0, Pt, go(at(1)));
      const u = [-n[1], n[0]], w = by(c, n), far = 12; if (wall > 0) { g.poly([add(w, by(far, u)), add(w, by(-far, u)), add(add(w, by(-far, u)), by(far, n)), add(add(w, by(far, u)), by(far, n))], { c: 'red', fill: 0.12, w: 0, o: during(wall, 0, 0.4) }); }
      for (let i = 1; i <= 7; i++) g.circle(Pt, i * 0.75, { c: 'blue', w: 1.2, o: 0.5 * during(at(0), i * 0.04, i * 0.04 + 0.1) });
      if (wall > 0) g.line([add(w, by(-far, u)), add(w, by(-far + 2 * far * during(wall, 0, 0.4), u))], { c: 'ink', w: 3 });
      const pull = by(0.75, sub(Pt, m)), on = Math.max(at(3), at(4)), along = by(dot(pull, u), u), touching = at(4) > 0 && d > 0.02;
      if (at(3) > 0 && Math.hypot(...along) > 0.08) g.arrow(m, add(m, along), { c: 'green', w: 4, o: on });
      if (Math.hypot(...pull) > 0.08) g.arrow(m, add(m, pull), { c: 'red', w: 3.5, o: on }); if (touching && Math.hypot(...pull) > 0.08) g.arrow(m, sub(m, by(0.75 * d, n)), { c: 'yellow', w: 3.5, o: at(4) });
      g.dot(Pt, { c: 'blue', r: 4 }); g.text('P', Pt, { dx: 14, dy: -8, c: 'blue' }); g.dot(m, { c: 'yellow', r: 8 });
      note(g, `\\text{push } ${n2(Math.max(0, d) * 2)}`, 14, 24, 110, { c: 'yellow', o: at(4) });
    },
  },
  37.1: {
    title: 'Two mirrors make a turn', view: V,
    beats: [
      { say: 'A flag, and a mirror: a line through the origin. Every orthogonal matrix of the plane is a mirror like this or a turn.' },
      { say: 'Reflect the flag in the first mirror. Lengths and angles stay, but left and right are swapped.', move: 3 },
      { say: 'Put a second mirror 40° further round, and reflect again.', move: 3 },
      { say: 'Left and right are back in order. So the two mirrors together are a turn, and it is by 80°: twice the angle between them.', move: 3 },
      { say: 'Turn both mirrors together. The flag in the middle moves about, but the last one doesn’t care.', move: 5 },
      { say: 'Only the angle between the mirrors counts. Open it to 90° and the two mirrors make a half turn.', move: 5 },
      { say: 'Move the mirrors. Then make both the same line. What do two equal mirrors do?' },
    ],
    controls: [slider('a', 'first', 0, 180, 1, 70, (x) => `${x}°`), slider('b', 'second', 0, 180, 1, 110, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), swing = 50 * Math.sin(Math.PI * 2 * at(4)), a = mix(70 + swing, v.a, end), b = mix(110 + swing + 50 * at(5), v.b, end), flag = [[1.5, -0.5], [3.1, -0.5], [3.1, 0.35], [2.3, 0.35], [2.3, -0.5]], F1 = flag.map((p) => p);
      const flip = (P, deg, k) => { const n = ray(deg + 90), c = 1 - Math.cos(Math.PI * k); return P.map((p) => sub(p, by(c * dot(p, n), n))); }, one = flip(F1, a, at(1)), two = flip(flip(F1, a, 1), b, during(at(2), 0.35, 1));
      const shape = (P, c, o) => { g.poly(P, { c, fill: 0.25, w: 2.5, o }); g.dot(P[0], { c, r: 5, o }); };
      through(g, O, ray(a), { c: 'pink', w: 3, o: at(0) }); if (at(2) > 0) through(g, O, ray(b), { c: 'green', w: 3, o: during(at(2), 0, 0.3) });
      shape(F1, 'blue', 1); if (at(1) > 0) shape(one, 'pink', 1 - 0.45 * at(3)); if (at(2) > 0.35) shape(two, 'green', 1);
      const t = 2 * (b - a), k = at(3); if (k > 0) g.line(Array.from({ length: 61 }, (_, i) => ray(-18.4 + (i / 60) * t * k, 1.1)), { c: 'yellow', w: 3.5 });
      g.dot(O, { c: 'ink', r: 4 });
      note(g, `\\text{between } ${Math.round(Math.abs(b - a))}°`, 14, 262, 120, { c: 'soft', o: at(3) }); note(g, `\\text{turn } ${Math.round(Math.abs(t))}°`, 14, 284, 100, { c: 'yellow', o: at(3) });
    },
  },
  38.1: {
    title: 'Collisions can’t be undone', view: V,
    beats: [
      { say: 'Three runners in $X$ follow the arrows of $f$ into $Y$. Two of them end on the same dot: a collision.', move: 3 },
      { say: 'Now $g$ takes them on into $Z$. It sees only the dot, not who stands there. So the two stay together for ever.', move: 3 },
      { say: 'So if all runners are to arrive apart, $f$ must keep them apart. Change one arrow of $f$ and run again.', move: 6 },
      { say: 'All three arrive apart. And yet $g$ has a collision: the red arrows. It does no harm, because no runner stands on the lowest dot.' },
      { say: 'Now look for gaps. $g$ never reaches the lowest dot of $Z$. So nobody can get there, whatever $f$ does.' },
      { say: 'Take the lowest dot of $Y$ away. Three runners, three dots, no collision: then no gap either. That is why square matrices are special.', move: 3 },
      { say: 'Set the arrows of $f$ yourself. When do all three arrive apart?' },
    ],
    controls: [1, 2, 3].map((k) => slider(`f${k}`, `runner ${k}`, 1, 4, 1, k, (x) => String(Math.round(x)))),
    draw(g, at, v) {
      const end = at(6), Y = [2.1, 0.7, -0.7, -2.1], X = [1.4, 0, -1.4], G = [0, 1, 2, 2], C = ['blue', 'green', 'pink'], goal = [0, 1, mix(1, 2, during(at(2), 0.15, 0.35))], pos = (y) => mix(Y[Math.floor(y)], Y[Math.ceil(y)], y - Math.floor(y)), wire = [v.f1, v.f2, v.f3].map((x, i) => (end ? Math.round(x) - 1 : goal[i]));
      const run = at(2) > 0 ? (at(2) < 0.35 ? mix(2, 0, during(at(2), 0, 0.15)) : 2 * during(at(2), 0.4, 1)) : at(1) > 0 ? 1 + at(1) : during(at(0), 0.4, 1), gone = at(5) * (1 - end), show2 = Math.max(during(at(1), 0, 0.2), 0);
      const arrow = (p, q, c, o, w) => { const d = sub(q, p), l = len(d), e = by(0.3 / l, d); g.arrow(add(p, e), sub(q, e), { c, w, o }); };
      wire.forEach((y, i) => arrow([-3.6, X[i]], [0, pos(y)], C[i], during(at(0), i * 0.1, i * 0.1 + 0.2), 2.5));
      G.forEach((z, j) => { const red = j > 1 ? at(3) * (1 - at(4)) : 0, o = show2 * (j === 3 ? 1 - gone : 1); arrow([0, Y[j]], [3.6, Y[z]], red > 0.5 ? 'red' : 'soft', o, red > 0.5 ? 3.5 : 2); });
      X.forEach((y) => g.dot([-3.6, y], { c: 'ink', r: 4 })); Y.forEach((y, j) => { g.dot([0, y], { c: 'ink', r: 4, o: j === 3 ? 1 - gone : 1 }); g.dot([3.6, y], { c: 'ink', r: 4 }); });
      if (at(4) > 0) g.circle([3.6, Y[3]], 0.38, { c: 'red', w: 3, o: at(4) * (1 - at(5)) }); if (at(3) > 0 && at(4) === 0) g.circle([0, Y[3]], 0.38, { c: 'yellow', w: 2.5, o: at(3) });
      wire.forEach((y, i) => { const j = Math.round(y), a = [-3.6, X[i]], b = [0, pos(y)], c = [3.6, Y[G[j]]], p = run <= 1 ? add(a, by(run, sub(b, a))) : add(b, by(run - 1, sub(c, b))); g.dot(add(p, [(i - 1) * 0.24, 0]), { c: C[i], r: 8 }); });
      ['X', 'Y', 'Z'].forEach((s, i) => g.text(s, [(i - 1) * 3.6, 2.95], { c: 'soft' })); const js = wire.map((y) => Math.round(y)), apart = new Set(js).size === 3, apart2 = new Set(js.map((j) => G[j])).size === 3;
      if (end) note(g, apart2 ? '\\text{all apart}' : apart ? '\\text{apart in Y, together in Z}' : '\\text{a collision in Y}', 14, 284, 220, { c: apart2 ? 'green' : 'red', o: end });
    },
  },
  39.1: {
    title: 'Where the squares are smallest', view: V,
    beats: [
      { say: 'Four numbers, drawn as heights, and one line at height $c$. Which single $c$ stands best for all four?' },
      { say: 'Build a square on every gap. Their total area $E$ is the price of this $c$.' },
      { say: 'Raise the line. The squares above it shrink, and the ones below it grow. Far gaps matter most.', move: 5 },
      { say: 'Each gap pulls the line towards its point, as hard as the gap is long. The pulls add up to the slope of $E$, up to a factor.' },
      { say: 'Let the line go. It stops where the pulls cancel: the gaps add up to 0. That height is the average.', move: 4 },
      { say: 'Move away from the average by $d$. The area grows by exactly $4d^2$, one $d^2$ for each point.', move: 5 },
      { say: 'Move the line and the first number. How low can you get the area?' },
    ],
    controls: [slider('c', 'line', -0.8, 1.4, 0.02, -0.4, n2), slider('y', 'first number', -0.8, 1.6, 0.02, 1.6, n2)],
    draw(g, at, v) {
      const end = at(6), ys = [mix(1.6, v.y, end), -1, 0.7, 0.3], mean = ys.reduce((s, y) => s + y, 0) / 4, wave = (k) => Math.sin(Math.PI * k), c = mix(mix(mix(-0.4, 1.3, wave(0.5 * at(2)) ** 2), mean, at(4)) + 0.9 * wave(at(5)) * (1 - end) + 0.45 * during(at(5), 0.6, 1) * (1 - end), v.c, end), xs = [-4.6, -2.15, 0.3, 2.75], S = 1, h = (y) => y * S - 0.2;
      const gaps = ys.map((y) => y - c), E = gaps.reduce((s, z) => s + z * z, 0), sum = gaps.reduce((s, z) => s + z, 0), on = at(1), pull = at(3);
      ys.forEach((y, k) => { const x = xs[k], w = Math.abs(gaps[k]) * S * on, col = gaps[k] > 0 ? 'green' : 'pink'; g.poly([[x, h(c)], [x + w, h(c)], [x + w, h(y)], [x, h(y)]], { c: col, fill: 0.22, w: 1.5, o: on }); g.line([[x, h(c)], [x, h(y)]], { c: 'soft', w: 2 }); });
      g.line([[-6, h(c)], [mix(-6, 6, at(0)), h(c)]], { c: 'yellow', w: 3.5 }); ys.forEach((y, k) => { if (pull > 0 && Math.abs(gaps[k]) > 0.12) g.arrow([xs[k], h(c)], [xs[k], h(c) + 0.75 * S * gaps[k]], { c: gaps[k] > 0 ? 'green' : 'pink', w: 4.5, o: pull }); g.dot([xs[k], h(y)], { c: 'blue', r: 7 }); });
      const d = c - mean; note(g, `\\text{area } E = ${n2(E)}`, 14, 20, 150, { c: 'ink', o: on }); note(g, `\\text{sum of gaps } {${n2(sum)}}`, 14, 284, 170, { c: 'soft', o: pull }); note(g, `4d^2 = ${n2(4 * d * d)}`, 386, 20, 110, { align: 'right', c: 'yellow', o: at(5) });
    },
  },
  // <<< next
};
