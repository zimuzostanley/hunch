// Lessons for chapters 1 to 10 added or rewritten in the second pass.
import { O, RAD, V, add, amounts, ap, area, by, clamp, col, dot, during, grab, grip, hud, len, mat, mix, mm, n1, n2, note, pair, ray, rot, row, slider, sub, through } from './lib.js';

const unit = (p) => by(1 / (len(p) || 1), p), ang = (p) => Math.atan2(p[1], p[0]) / RAD;

export default {
  '1.1': {
    title: 'Straight, evenly spaced, origin fixed', view: V,
    beats: [
      { say: 'A map of the plane moves every point. Watch what this one does to a square grid.' },
      { say: 'The lines are still straight, parallel and evenly spaced, and the origin has not moved. That is what linear means.' },
      { say: 'So sums survive. The parallelogram on $T(u)$ and $T(v)$ has its far corner, the ring, exactly at $T(u + v)$, the dot.' },
      { say: 'Add a constant to every output. The grid is still straight, but the origin has moved, and the dot has left the ring.' },
      { say: 'Bend the map instead. The origin stays put, yet the lines curve, and the dot misses the ring again.' },
      { say: 'Set the shift and the bend, and drag $u$. The gap closes for every $u$ only when both are zero.' },
    ],
    state: { u: [1.5, 0.5] }, controls: [slider('s', 'shift', 0, 1.5, 0.05, 0, n2), slider('b', 'bend', 0, 0.3, 0.01, 0.12, n2)], drag: [grab('u', [-2.5, 2.5, -2, 2])],
    draw(g, at, v) {
      const end = at(5), M = mix([1, 0, 0, 1], [1.2, 0.6, -0.4, 1.1], at(0)), s = mix(at(3) * (1 - at(4)), v.s, end), b = mix(0.12 * at(4), v.b, end), u = mix([1.5, 0.5], v.u, end), w = [0.5, 1.5];
      const f = (p) => add(ap(M, [p[0] + b * p[1] * p[1], p[1]]), [s, 0.6 * s]);
      for (let i = -7; i <= 7; i++) { const a = [], c = []; for (let k = -28; k <= 28; k++) { a.push(f([i, k / 4])); c.push(f([k / 4, i])); } g.line(a, { c: 'blue', w: 1, o: i ? 0.35 : 0.75 }); g.line(c, { c: 'blue', w: 1, o: i ? 0.35 : 0.75 }); }
      const Tu = f(u), Tw = f(w), Ts = f(add(u, w)), sum = add(Tu, Tw), gap = len(sub(Ts, sum)), C = gap > 0.03 ? 'red' : 'yellow';
      g.dot(O, { c: 'soft', ring: true, r: 8, o: at(1) }); g.dot(f(O), { c: 'ink', r: 2 + 3 * at(1), o: at(1) });
      g.poly([O, Tu, sum, Tw], { c: 'yellow', fill: 0.1, w: 1.5, o: at(2) }); g.arrow(O, Tu, { c: 'green', w: 4, upto: at(2) }); g.arrow(O, Tw, { c: 'pink', w: 4, upto: at(2) });
      g.line([sum, Ts], { c: 'red', w: 2, dash: true, o: at(2) }); g.dot(sum, { c: 'yellow', ring: true, r: 9, o: at(2) }); g.dot(Ts, { c: C, r: 5, o: at(2) });
      g.tex('T(u)', Tu, { c: 'green', dx: 24, dy: 12, o: at(2) }); g.tex('T(v)', Tw, { c: 'pink', dx: -26, dy: -6, o: at(2) });
      g.arrow(O, u, { c: 'soft', w: 2, o: 0.9 * end }); g.tex('u', u, { c: 'soft', dx: 12, dy: 12, o: end });
      note(g, `\\text{gap between dot and ring: } ${n2(gap)}`, 14, 278, 230, { o: at(2), c: C });
    },
  },
  2: {
    title: 'Sums, differences and the shortest path', view: [-1, 6, -1, 4.25],
    beats: [
      { say: 'Two displacements from one point, $u$ in green and $w$ in pink. Their entries are measurements along the axes.' },
      { say: 'Carry out $u$, then $w$. One displacement has the same effect: $u + w$. Its entries are the sums of theirs.' },
      { say: 'The other diagonal runs from the tip of $w$ to the tip of $u$. It is $u - w$: what must be added to $w$ to make $u$.' },
      { say: 'Lengths do not add the way entries do. Going by $u$ and then $w$ is a detour, so $\\|u + w\\| \\le \\|u\\| + \\|w\\|$.' },
      { say: 'Turn $w$ towards $u$ and the detour shrinks. The two lengths agree only when both arrows point the same way.', move: 4 },
      { say: 'Drag the tips. Make the bars equal, then make $u + w$ as short as you can. How short can it be?' },
    ],
    state: { u: [3, 1], w: [1, 2] }, drag: [grab('u', [-0.8, 4, -0.8, 2.8]), grab('w', [-0.8, 4, -0.8, 2.8])],
    draw(g, at, v) {
      const end = at(5), u = mix([3, 1], v.u, end), w = mix(ray(mix(ang([1, 2]), ang([3, 1]), at(4)), len([1, 2])), v.w, end), s = add(u, w), lu = len(u), lw = len(w), ls = len(s), k = 0.82;
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ o: 0.6 });
      g.poly([O, u, s, w], { c: 'yellow', w: 0, fill: 0.1, o: at(1) });
      g.arrow(O, s, { c: 'yellow', w: 6, upto: during(at(1), 0.5, 1) }); g.arrow(O, u, { c: 'green', w: 3, upto: at(0) }); g.arrow(O, w, { c: 'pink', w: 3, upto: at(0), o: 1 - 0.45 * at(1) }); g.arrow(u, s, { c: 'pink', w: 3, upto: during(at(1), 0, 0.5) });
      g.arrow(w, u, { c: 'blue', w: 3, upto: at(2) }); g.tex('u - w', mix(w, u, 0.2), { c: 'blue', dx: 30, dy: -8, o: at(2) * (1 - at(3)) });
      const bar = at(3); g.line([[0, 4], [k * lu * bar, 4]], { c: 'green', w: 6, o: bar }); g.line([[k * lu, 4], [k * (lu + lw * bar), 4]], { c: 'pink', w: 6, o: bar }); g.line([[0, 3.74], [k * ls * bar, 3.74]], { c: 'yellow', w: 6, o: bar });
      g.view([-1, 6, -1, 4.25]); grip(g, u, end, 'green'); grip(g, w, end, 'pink');
      note(g, `\\|u + w\\| = ${n2(ls)} \\le \\|u\\| + \\|w\\| = ${n2(lu + lw)}`, 14, 56, 262, { o: at(3), c: lu + lw - ls < 0.02 ? 'yellow' : 'ink' });
      note(g, `${col(u)} + ${col(w)} = ${col(s)}`, 386, 268, 178, { t: 48, o: at(1), align: 'right' });
    },
  },
  4: {
    title: 'What a dot product measures', view: V,
    beats: [
      { say: 'Two arrows. How much does one go along with the other?' },
      { say: 'Drop a perpendicular from the tip of the pink arrow onto the green line. It marks off a shadow.' },
      { say: 'Shadow length times green length: call that number the dot product. It is 0 at a right angle and negative when the shadow points backwards.', move: 4 },
      { say: 'Cast the shadow the other way, green onto pink. A different shadow and a different length, but the same product.' },
      { say: 'Shadows also add. Split pink into its across part and its up part: the two small shadows make up the whole one.' },
      { say: 'By the swap, across part times its shadow is $w_1$ times the shadow of green on the $x$-axis, which is $u_1$. The up part gives $w_2 u_2$.' },
      { say: 'So $u \\cdot w = u_1 w_1 + u_2 w_2$, with no angle needed. Drag the arrows and find a pair where it is 0.' },
    ],
    state: { u: [3, 1], w: [1, 2.5] }, drag: [grab('u'), grab('w')],
    draw(g, at, v) {
      const end = at(6), turn = 100 * Math.sin(Math.PI * during(at(2), 0.25, 1)), u = mix([3, 1], v.u, end), w = mix(ap(rot(turn), [1, 2.5]), v.w, end), D = dot(u, w), uu = dot(u, u) || 1, foot = by(D / uu, u), other = by(D / (dot(w, w) || 1), w), swap = at(3) * (1 - at(4)), C = D < -0.04 ? 'red' : 'yellow';
      const split = at(4) * (1 - end), axis = at(5) * (1 - end), f1 = by((w[0] * u[0]) / uu, u), p1 = [w[0], 0];
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 * axis }); through(g, O, u, { c: 'green', w: 1.5, o: 0.4 * at(1) * (1 - swap) }); through(g, O, w, { c: 'pink', w: 1.5, o: 0.4 * swap });
      g.line([w, foot], { c: 'soft', w: 2, dash: true, o: at(1) * (1 - swap) * (1 - split), upto: at(1) }); g.line([u, other], { c: 'soft', w: 2, dash: true, o: swap });
      g.arrow(O, u, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, w, { c: 'pink', w: 4, upto: at(0), o: 1 - 0.5 * split }); g.line([O, foot], { c: C, w: 8, o: 0.85 * during(at(1), 0.5, 1) * (1 - swap) * (1 - 0.6 * split) }); g.line([O, other], { c: C, w: 8, o: 0.85 * swap });
      g.arrow(O, p1, { c: 'pink', w: 3, upto: split, o: split }); g.arrow(p1, w, { c: 'pink', w: 3, upto: during(split, 0.3, 1), o: split });
      g.line([p1, f1], { c: 'soft', w: 1.5, dash: true, o: split }); g.line([w, foot], { c: 'soft', w: 1.5, dash: true, o: split }); g.line([O, f1], { c: 'blue', w: 5, o: split }); g.line([f1, foot], { c: 'pink', w: 5, o: split });
      g.line([u, [u[0], 0]], { c: 'soft', w: 1.5, dash: true, o: axis }); g.line([O, [u[0], 0]], { c: 'green', w: 6, o: 0.8 * axis }); g.tex('u_1', [u[0] / 2, 0], { c: 'green', dy: 16, o: axis }); g.tex('w_1', [w[0] / 2, 0], { c: 'pink', dy: 16, o: axis });
      grip(g, u, end, 'green'); grip(g, w, end, 'pink'); const L = swap > 0.5 ? len(other) : len(foot), B = swap > 0.5 ? len(w) : len(u);
      note(g, `\\text{shadow} \\times \\text{length} = ${D < 0 ? '-' : ''}${n2(L)} \\times ${n2(B)} = ${n1(D)}`, 14, 24, 292, { o: at(2) * (1 - split) * (1 - end), c: C });
      note(g, `${col(u)} \\cdot ${col(w)} = ${n1(u[0])} \\times ${w[0] < 0 ? `(${n1(w[0])})` : n1(w[0])} + ${n1(u[1])} \\times ${w[1] < 0 ? `(${n1(w[1])})` : n1(w[1])} = ${n1(D)}`, 14, 266, 316, { t: 48, o: Math.max(at(5), end), c: C });
    },
  },
  6: {
    title: 'Three cases, in rows and in columns', view: V,
    beats: [
      { say: 'Two equations, drawn two ways. On the left each row is a line. On the right the columns are two arrows, and the right-hand sides are a target.' },
      { say: 'The lines cross once. On the right, the same $x$ and $y$ are the amounts of each arrow that reach the target.' },
      { say: 'Change one coefficient so that the red line tilts towards the blue one. On the right, the green arrow swings towards the pink.', move: 4 },
      { say: 'At the same tilt the lines are parallel, and the arrows lie along one line. The target is off it: no solution.' },
      { say: 'Now change only the right-hand side. The red line slides and the target moves, until the target lands on the line of the arrows.', move: 4 },
      { say: 'The rows are now one line. Every point of it is a solution, and the arrows reach the target in infinitely many ways. Never exactly two.' },
      { say: 'Set the coefficient and the right-hand side. Find all three cases, and check that the two pictures always agree.' },
    ],
    controls: [slider('c', 'coefficient', -1, 1.5, 0.1, -1, n1), slider('h', 'right side', -1, 2.6, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(6), c = mix(mix(mix(-1, 0.4, at(2)), 0.5, at(3)), v.c, end), h = mix(mix(2, 1, at(4)), v.h, end), dt = 0.5 - c, sing = Math.abs(dt) < 0.004, on = sing && Math.abs(h - 1) < 0.004, x = sing ? 0 : (1 - h) / dt, y = 1 - 0.5 * x, W = [-3.2, 3.2, -3.2, 3.2], a1 = [0.5, c], a2 = [1, 1], b = [1, h], show = at(1);
      g.panel([8, 32, 188, 196], W, (p) => { p.grid(undefined, { c: 'faint', o: 0.6, n: 4 }); p.axes({ o: 0.6 }); p.line([[-4, 3], [4, -1]], { c: 'blue', w: on ? 7 : 3, upto: at(0) }); p.line([[-4, h + 4 * c], [4, h - 4 * c]], { c: 'red', w: 3, upto: at(0) }); if (!sing) p.dot([x, y], { c: 'yellow', r: 6, o: show }); if (on) for (let i = -3; i <= 3; i++) p.dot([i, 1 - 0.5 * i], { c: 'yellow', r: 4, o: Math.max(during(at(5), (i + 3) / 8, (i + 4) / 8), end) }); });
      g.panel([204, 32, 188, 196], W, (p) => { p.grid(undefined, { c: 'faint', o: 0.6, n: 4 }); p.axes({ o: 0.6 }); through(p, O, a2, { c: 'soft', w: 1.5, dash: true, o: sing ? 1 : 0 }); p.arrow(O, a1, { c: 'green', w: 2.5, o: 0.6, upto: at(0) }); p.arrow(O, a2, { c: 'pink', w: 2.5, o: 0.6, upto: at(0) }); if (!sing && Math.abs(x) < 7) { p.arrow(O, by(x, a1), { c: 'green', w: 4, o: show }); p.arrow(by(x, a1), b, { c: 'pink', w: 4, o: show }); } p.dot(b, { c: sing && !on ? 'red' : 'yellow', ring: true, r: 8, o: at(0) }); });
      hud(g); g.text('rows', [102, 18], { c: 'soft', size: 13 }); g.text('columns and target', [298, 18], { c: 'soft', size: 13 });
      note(g, '0.5x + y = 1', 14, 248, 150, { c: 'blue', o: at(0) }); note(g, `${n1(c) === '1' ? '' : n1(c) === '-1' ? '-' : n1(c)}x + y = ${n1(h)}`, 14, 274, 150, { c: 'red', o: at(0) });
      note(g, on ? '\\text{infinitely many solutions}' : sing ? '\\text{no solution}' : `x = ${n1(x)},\\ y = ${n1(y)}`, 386, 261, 206, { align: 'right', c: sing && !on ? 'red' : 'yellow', o: show });
    },
  },
  6.1: {
    title: 'Two solutions bring a whole line', view: V,
    beats: [
      { say: 'One equation, $x + 2y = 4$, and two of its solutions, $p$ and $q$.' },
      { say: 'Subtract them. The difference $d = q - p$ gives $4 - 4 = 0$ on the right: it solves $x + 2y = 0$, the line through the origin.' },
      { say: 'So adding any multiple of $d$ to $p$ leaves the right-hand side alone. $p + td$ is a solution for every $t$.', move: 4 },
      { say: 'That is why a linear system never has exactly two solutions. Two of them bring the whole line through them.' },
      { say: 'And every solution set is the zero-right-hand-side line, shifted by one solution. Change the 4 and the line moves without turning.', move: 4 },
      { say: 'Set the right-hand side and $t$. The readout is the left side at the moving point: it never leaves the value you chose.' },
    ],
    controls: [slider('b', 'right side', -4, 4.5, 0.5, 4, n1), slider('t', '$t$', -2, 3, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(5), b = mix(mix(4, 4 - 6 * Math.sin(Math.PI * at(4)), 1), v.b, end), n = [1, 2], d = [2, -1], p = add(by(b / 5, n), by(-0.9, d)), q = add(p, d), t = mix(2 * Math.sin(2 * Math.PI * at(2)) * (1 - at(3)) + 0.5 * at(3), v.t, end), m = add(p, by(t, d));
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.6 });
      through(g, p, d, { c: 'blue', w: 3, o: at(0) }); through(g, O, d, { c: 'soft', w: 2, dash: true, o: at(1) });
      g.arrow(O, d, { c: 'pink', w: 3, o: at(1), upto: at(1) }); g.arrow(p, q, { c: 'pink', w: 4, upto: at(1) });
      g.dot(p, { c: 'green', r: 6, o: at(0) }); g.dot(q, { c: 'green', r: 6, o: at(0) }); g.tex('p', p, { c: 'green', dx: -14, dy: 14, o: at(0) }); g.tex('q', q, { c: 'green', dx: 8, dy: -14, o: at(0) }); g.tex('d', by(0.5, d), { c: 'pink', dx: -6, dy: 16, o: at(1) });
      g.dot(m, { c: 'yellow', r: 7, o: at(2) });
      note(g, `x + 2y = ${n1(b)}`, 386, 24, 104, { align: 'right', c: 'blue', o: at(0) }); note(g, `\\text{at } p ${t < -0.04 ? '-' : '+'} ${n1(Math.abs(t))}d:\\quad x + 2y = ${n1(m[0] + 2 * m[1])}`, 14, 276, 236, { c: 'yellow', o: at(2) });
    },
  },
  9.1: {
    title: 'What the multiplier remembers', view: [-1.5, 5.5, -1.5, 3.75],
    beats: [
      { say: 'The two rows of a matrix, drawn as arrows: $r_1$ and $r_2$.' },
      { say: 'Elimination slides the tip of $r_2$ parallel to $r_1$ until its first entry is 0. It lands on the vertical axis. Call what is left $u_2$.' },
      { say: 'The slide was $\\ell$ times $r_1$, where $\\ell$ is the multiplier: the first entry of $r_2$ divided by the pivot.' },
      { say: 'Read it backwards: $r_2 = \\ell\\,r_1 + u_2$. That sentence is the second row of $A = LU$. $U$ keeps the rows left over, and $L$ keeps the recipe.' },
      { say: 'So $L$ holds $+\\ell$, the amount to add back. The matrix that did the subtracting holds $-\\ell$, and $L$ is its inverse.' },
      { say: 'Drag the rows. When is the multiplier 0? What happens to it as $r_1$ swings towards the vertical axis and the pivot shrinks?' },
    ],
    state: { a: [2, 1], b: [3, 3] }, drag: [grab('a', [0.2, 5, -1, 3.2]), grab('b', [-1, 5, -1, 3.2])],
    draw(g, at, v) {
      const end = at(5), a = mix([2, 1], v.a, end), b = mix([3, 3], v.b, end), l = b[0] / a[0], u = sub(b, by(l, a)), s = at(1), tip = sub(b, by(l * s, a));
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ o: 0.7 });
      g.arrow(O, a, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(0), o: 1 - 0.55 * s }); g.line([b, tip], { c: 'green', w: 3, dash: true, o: s }); g.arrow(O, tip, { c: 'yellow', w: 4, o: s });
      g.tex('r_1', a, { c: 'green', dx: 16, dy: 8, o: at(0) }); g.tex('r_2', b, { c: 'pink', dx: 16, dy: -8, o: at(0) }); g.tex('u_2', u, { c: 'yellow', dx: -18, dy: -4, o: during(s, 0.8, 1) });
      g.arrow(O, by(l, a), { c: 'green', w: 2, o: 0.7 * at(3) }); g.arrow(by(l, a), b, { c: 'yellow', w: 2, o: 0.7 * at(3) });
      note(g, `\\ell = \\frac{${n1(b[0])}}{${n1(a[0])}} = ${n2(l)}`, 386, 30, 120, { t: 40, align: 'right', o: at(2), c: 'green' });
      note(g, `\\begin{pmatrix}${n1(a[0])} & ${n1(a[1])}\\\\ ${n1(b[0])} & ${n1(b[1])}\\end{pmatrix} = \\begin{pmatrix}1 & 0\\\\ ${n2(l)} & 1\\end{pmatrix}\\begin{pmatrix}${n1(a[0])} & ${n1(a[1])}\\\\ 0 & ${n2(u[1])}\\end{pmatrix}`, 386, 268, 300, { t: 48, align: 'right', o: at(4) });
      g.view([-1.5, 5.5, -1.5, 3.75]); grip(g, a, end, 'green'); grip(g, b, end, 'pink');
    },
  },
  10.1: {
    title: 'What $A^{\\mathsf T}A$ knows about the columns', view: V,
    beats: [
      { say: 'The columns of $A$ are two arrows, $a_1$ and $a_2$. The ellipse is where $A$ sends the unit circle.' },
      { say: 'Multiply $A^{\\mathsf T}A$. Each row of $A^{\\mathsf T}$ is a column of $A$, so every entry is a dot product of two columns.' },
      { say: 'The diagonal holds the squared lengths. The corner entries are both $a_1 \\cdot a_2$, which is why $A^{\\mathsf T}A$ is always symmetric.' },
      { say: 'Turn $a_2$ until the columns are perpendicular. The corner entries vanish.', move: 4 },
      { say: 'Shrink both to length 1 and $A^{\\mathsf T}A = I$. Then $\\|A\\vec x\\|^2 = \\vec x^{\\mathsf T}A^{\\mathsf T}A\\vec x = \\|\\vec x\\|^2$: the ellipse is the circle again.', move: 4 },
      { say: 'Drag the columns. Can you make the ellipse a circle of radius 2? What must $A^{\\mathsf T}A$ be then?' },
    ],
    state: { a: [2, 0.5], b: [1, 1.5] }, drag: [grab('a', [-3.4, 3.4, -1.6, 2.4]), grab('b', [-3.4, 3.4, -1.6, 2.4])],
    draw(g, at, v) {
      const end = at(5), a0 = [2, 0.5], perp = ray(ang(a0) + 90, len([1, 1.5])), a = mix(mix(a0, unit(a0), at(4)), v.a, end), b = mix(mix(mix([1, 1.5], perp, at(3)), unit(perp), at(4)), v.b, end), G = [dot(a, a), dot(a, b), dot(b, b)], C = Math.abs(G[1]) < 0.03 ? 'yellow' : 'ink';
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.circle(O, 1, { c: 'soft', w: 1.5, dash: true, o: at(0) });
      g.line(Array.from({ length: 73 }, (_, i) => add(by(Math.cos(i * 5 * RAD), a), by(Math.sin(i * 5 * RAD), b))), { c: 'blue', w: 3, upto: at(0) });
      g.arrow(O, a, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(0) }); g.tex('a_1', a, { c: 'green', dx: 16, dy: 10, o: at(0) * (1 - end) }); g.tex('a_2', b, { c: 'pink', dx: -14, dy: -12, o: at(0) * (1 - end) });
      note(g, `A^{\\mathsf T}A = \\begin{pmatrix}${n2(G[0])} & ${n2(G[1])}\\\\ ${n2(G[1])} & ${n2(G[2])}\\end{pmatrix}`, 14, 268, 190, { t: 48, o: at(1), c: C });
      note(g, 'a_1 \\cdot a_1 \\quad a_1 \\cdot a_2 \\quad a_2 \\cdot a_2', 386, 268, 180, { align: 'right', o: at(2) * (1 - at(3)), c: 'soft' });
      g.view(V); grip(g, a, end, 'green'); grip(g, b, end, 'pink');
    },
  },
  4.1: {
    title: 'A shadow is never longer than its arrow', view: V,
    beats: [
      { say: 'The dot product is the length of $u$ times the shadow of $v$ on it. How large can that be?' },
      { say: 'The shadow is one leg of a right-angled triangle, and $v$ is the hypotenuse. A leg is never longer than the hypotenuse.' },
      { say: 'Multiply by $\\|u\\|$. That is the Cauchy-Schwarz inequality: $|u \\cdot v| \\le \\|u\\|\\|v\\|$. The lower bar can never pass the upper one.' },
      { say: 'Turn $v$. The bars meet only when the triangle is squashed flat, with $v$ along the line of $u$.', move: 5 },
      { say: 'One consequence. $\\|u + v\\|^2 = \\|u\\|^2 + 2u \\cdot v + \\|v\\|^2$, and replacing $u \\cdot v$ by its largest value gives $(\\|u\\| + \\|v\\|)^2$.' },
      { say: 'Drag the arrows. When is $|u \\cdot v|$ exactly half of $\\|u\\|\\|v\\|$? What angle is that?' },
    ],
    state: { u: [3, 0.5], v: [1.5, 2] }, drag: [grab('u', [-4.4, 4.4, -1.8, 2.2]), grab('v', [-4.4, 4.4, -1.8, 2.2])],
    draw(g, at, s) {
      const end = at(5), u = mix([3, 0.5], s.u, end), v0 = [1.5, 2], sweep = at(3) * (1 - 0.75 * at(4)) * (1 - end), v = mix(ap(rot(-(ang(v0) - ang([3, 0.5])) * sweep), v0), s.v, end), D = dot(u, v), foot = by(D / (dot(u, u) || 1), u), top = len(u) * len(v), k = 7.6 / 14;
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, u, { c: 'green', w: 1.5, o: 0.4 * at(0) });
      g.poly([O, foot, v], { c: 'yellow', fill: 0.14, w: 0, o: at(1) }); g.line([v, foot], { c: 'soft', w: 2, dash: true, o: at(0) });
      g.arrow(O, u, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, v, { c: 'pink', w: 4, upto: at(0) }); g.line([O, foot], { c: 'yellow', w: 8, o: 0.85 * at(0) });
      g.tex('u', u, { c: 'green', dx: 14, dy: 10, o: at(0) * (1 - end) }); g.tex('v', v, { c: 'pink', dx: 12, dy: -12, o: at(0) * (1 - end) });
      const bars = at(2); hud(g); g.rect(14, 252, 372, 40, { c: 'back', w: 0, fill: 0.9, o: bars }); g.line([[100, 262], [100 + k * 20 * Math.min(top, 14) * bars, 262]], { c: 'pink', w: 7, o: bars }); g.line([[100, 280], [100 + k * 20 * Math.min(Math.abs(D), 14) * bars, 280]], { c: 'yellow', w: 7, o: bars });
      g.tex('\\|u\\|\\|v\\|', [58, 262], { size: 13, c: 'pink', o: bars }); g.tex('|u \\cdot v|', [58, 280], { size: 13, c: 'yellow', o: bars });
      note(g, `\\|u + v\\| = ${n2(len(add(u, v)))} \\le \\|u\\| + \\|v\\| = ${n2(len(u) + len(v))}`, 14, 24, 262, { o: at(4) });
      note(g, `\\frac{|u \\cdot v|}{\\|u\\|\\|v\\|} = ${n2(Math.abs(D) / (top || 1))}`, 386, 271, 104, { t: 38, o: end, align: 'right', c: 'yellow' });
      g.view(V); grip(g, u, end, 'green'); grip(g, v, end, 'pink');
    },
  },
};
