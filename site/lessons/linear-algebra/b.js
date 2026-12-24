// Lessons for chapters 11 to 20 added in the second pass.
import { O, RAD, V, add, ap, area, by, clamp, dot, during, grab, grip, hud, len, mat, mix, n1, n2, note, pair, ray, seeded, slider, sub, through } from './lib.js';

const CLOUD = (() => { const r = seeded(11), out = []; while (out.length < 28) { const p = [r() * 3.2 - 1.6, r() * 3.2 - 1.6]; if (len(p) < 1.6) out.push(p); } return out; })();

const W = [-3.2, 3.2, -3.2, 3.2], L = [8, 32, 188, 196], R = [204, 32, 188, 196];
const heads = (g, a, b) => { hud(g); g.text(a, [102, 18], { c: 'soft', size: 13 }); g.text(b, [298, 18], { c: 'soft', size: 13 }); };
const ground = (p) => { p.grid(undefined, { c: 'faint', o: 0.6, n: 4 }); p.axes({ o: 0.6 }); };
const numberLine = (p, x, c, o) => { p.line([[-3.2, 0], [3.2, 0]], { c: 'soft', w: 2, o }); for (let i = -3; i <= 3; i++) p.line([[i, -0.12], [i, 0.12]], { c: 'soft', w: 1.5, o }); p.dot([x, 0], { c, r: 6, o }); };

export default {
  11.1: {
    title: 'Two lines are not a space, but their sums are', view: V,
    beats: [
      { say: 'Two lines through the origin. Each one is a subspace: add or scale its arrows and you stay on it.' },
      { say: 'Now take both lines together, the union, and pick one arrow from each.' },
      { say: 'Add them. The sum lands on neither line. The union is not closed under addition, so it is not a subspace.' },
      { say: 'Slide the two arrows along their lines. The sums go everywhere in between.', move: 5 },
      { say: 'The smallest subspace that holds both lines is the set of all those sums. Here that is the whole plane.' },
      { say: 'Set the two amounts. Which settings put the sum back on one of the lines? Only those where one arrow is zero.' },
    ],
    controls: [slider('s', 'along green', -1.5, 1.5, 0.1, 1, n1), slider('t', 'along pink', -1.5, 1.5, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(5), u = [2, 0.6], w = [0.5, 1.5], s = mix(1 - 1.9 * Math.sin(Math.PI * at(3)) ** 2, v.s, end), t = mix(Math.cos(2 * Math.PI * at(3)), v.t, end), a = by(s, u), b = by(t, w), sum = add(a, b), onLine = Math.abs(s) < 0.04 || Math.abs(t) < 0.04;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 });
      for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) g.dot(add(by(i * 0.45, u), by(j * 0.45, w)), { c: 'yellow', r: 2.5, o: 0.55 * Math.max(during(at(3), (Math.abs(i) + Math.abs(j)) / 10, (Math.abs(i) + Math.abs(j) + 2) / 10), at(4)) });
      through(g, O, u, { c: 'green', w: 2.5, o: 0.75 * at(0) }); through(g, O, w, { c: 'pink', w: 2.5, o: 0.75 * at(0) });
      g.arrow(O, a, { c: 'green', w: 4, upto: at(1) }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(1) });
      g.line([a, sum], { c: 'pink', w: 2, dash: true, o: at(2) }); g.line([b, sum], { c: 'green', w: 2, dash: true, o: at(2) }); g.dot(sum, { c: onLine ? 'yellow' : 'red', r: 7, o: at(2) });
      note(g, onLine ? '\\text{the sum is on a line}' : '\\text{the sum is on neither line}', 14, 24, 216, { c: onLine ? 'yellow' : 'red', o: at(2) });
      note(g, '\\text{all sums: the whole plane}', 386, 276, 216, { align: 'right', c: 'yellow', o: at(4) * (1 - end) });
    },
  },
  12.1: {
    title: 'Row operations keep the nullspace, not the column space', view: V,
    beats: [
      { say: 'On the left, the inputs that $A$ sends to zero: a line, the nullspace. On the right, the two columns of $A$ and the line they span.' },
      { say: 'Do one step of elimination: subtract a multiple of row 1 from row 2.', move: 4 },
      { say: 'On the left nothing moved. Row 2 was a multiple of $x + 2y$ and still is, so the same inputs give zero.' },
      { say: 'On the right both columns moved: each lost a multiple of its top entry from its bottom entry. Their line turned with them.', move: 4 },
      { say: 'So read the nullspace from the reduced matrix, but take the column space from the original columns. Reducing only tells you which columns to take.' },
      { say: 'Choose the multiple yourself. The line on the right turns, and the one on the left never does. What does stay the same on the right?' },
    ],
    controls: [slider('t', 'multiple of row 1', 0, 2.5, 0.1, 0, n1)],
    draw(g, at, v) {
      const end = at(5), t = mix(mix(0, 1, at(1)) + at(3), v.t, end), c1 = [1, 2 - t], c2 = [2, 4 - 2 * t], hot = Math.sin(Math.PI * at(2)) * (1 - end);
      g.panel(L, W, (p) => { ground(p); through(p, O, [-2, 1], { c: 'blue', w: 3 + 4 * hot, o: at(0) }); p.dot([-2, 1], { c: 'blue', r: 5, o: at(0) }); p.dot([2, -1], { c: 'blue', r: 5, o: at(0) }); });
      g.panel(R, W, (p) => { ground(p); through(p, O, [1, 2], { c: 'soft', w: 2, dash: true, o: at(4) }); through(p, O, c1, { c: 'yellow', w: 2, o: 0.8 * at(0) }); p.arrow(O, by(0.7, c2), { c: 'pink', w: 4, upto: at(0) }); p.arrow(O, by(0.7, c1), { c: 'green', w: 4, upto: at(0) }); });
      heads(g, 'inputs sent to zero', 'columns and their span');
      note(g, `A = \\begin{pmatrix}1 & 2\\\\ ${n1(2 - t)} & ${n1(4 - 2 * t)}\\end{pmatrix}`, 14, 264, 150, { t: 48, o: at(0) });
      note(g, `\\text{row 2} = ${n1(2 - t)}\\,(x + 2y)`, 386, 252, 190, { align: 'right', c: 'blue', o: at(2) }); note(g, `\\text{columns along } ${pair(c1)}`, 386, 280, 190, { align: 'right', c: 'yellow', o: at(3) });
    },
  },
  14.1: {
    title: 'Three arrows in a plane always close a loop', view: V,
    beats: [
      { say: 'Three arrows in the plane, no two of them parallel. Are they independent?' },
      { say: 'They cannot be. Walk some amount of green, starting from the origin.' },
      { say: 'Then some amount of pink.' },
      { say: 'A suitable amount of blue brings you home. A closed loop is a combination equal to $\\vec 0$ whose amounts are not all zero: the arrows are dependent.' },
      { say: 'It can always be closed. Getting home is two equations, across and up, in three unknown amounts. Elimination must leave one of them free.' },
      { say: 'Drag the arrows. The loop changes shape and never fails to close. What happens to the amounts when two arrows line up?' },
    ],
    state: { a: [2.4, 0.6], b: [0.6, 2], c: [-1.8, 1.2] }, drag: [grab('a'), grab('b'), grab('c')],
    draw(g, at, v) {
      const end = at(5), { a, b, c } = v, raw = [area(b, c), area(c, a), area(a, b)], big = Math.max(...raw.map(Math.abs), 1e-6), k = raw.map((x) => (1.15 * x) / big), p1 = by(k[0], a), p2 = add(p1, by(k[1], b));
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 });
      g.arrow(O, a, { c: 'green', w: 2.5, o: 0.55, upto: at(0) }); g.arrow(O, b, { c: 'pink', w: 2.5, o: 0.55, upto: at(0) }); g.arrow(O, c, { c: 'blue', w: 2.5, o: 0.55, upto: at(0) });
      g.arrow(O, p1, { c: 'green', w: 4.5, upto: at(1) }); g.arrow(p1, p2, { c: 'pink', w: 4.5, upto: at(2) }); g.arrow(p2, O, { c: 'blue', w: 4.5, upto: at(3) });
      note(g, `${n2(k[0])}\\,\\vec a ${k[1] < 0 ? '-' : '+'} ${n2(Math.abs(k[1]))}\\,\\vec b ${k[2] < 0 ? '-' : '+'} ${n2(Math.abs(k[2]))}\\,\\vec c = \\vec 0`, 14, 24, 250, { o: at(3), c: 'yellow' });
      note(g, `\\begin{pmatrix}${n1(a[0])} & ${n1(b[0])} & ${n1(c[0])}\\\\ ${n1(a[1])} & ${n1(b[1])} & ${n1(c[1])}\\end{pmatrix}:\\ \\text{2 rows, 3 columns, 1 free}`, 14, 270, 330, { t: 48, o: at(4) });
      g.view(V); grip(g, a, end, 'green'); grip(g, b, end, 'pink'); grip(g, c, end, 'blue');
    },
  },
  15.1: {
    title: 'One perpendicular test for what can be reached', view: V,
    beats: [
      { say: 'A matrix whose two columns lie along one line. Every output $A\\vec x$ is a combination of them, so it lies on that line too: the column space.' },
      { say: 'At right angles to it is the left nullspace: the vectors $\\vec y$ perpendicular to every column, $A^{\\mathsf T}\\vec y = \\vec 0$.' },
      { say: 'Take a target $\\vec b$. It can be reached only if it is on the column line. Is there a test that needs no solving?' },
      { say: 'There is: $\\vec y \\cdot \\vec b$. For a reachable target it is $\\vec y^{\\mathsf T}A\\vec x = (A^{\\mathsf T}\\vec y)^{\\mathsf T}\\vec x = 0$. Slide the target onto the line and watch.', move: 4 },
      { say: 'Off the line, $\\vec b$ splits into a part on the line and a part along $\\vec y$. The part along $\\vec y$ is what no input can produce.', move: 3 },
      { say: 'Drag the target. The readout is zero exactly when $A\\vec x = \\vec b$ can be solved.' },
    ],
    state: { b: [1.4, 2.4] }, drag: [grab('b')],
    draw(g, at, v) {
      const end = at(5), u = [2, 1], y = [-1, 2], on = by(1.3, u), b = mix(mix(mix([1.4, 2.4], on, at(3)), [1.4, 2.4], at(4)), v.b, end), t = dot(b, u) / 5, p = by(t, u), yb = dot(y, b), ok = Math.abs(yb) < 0.08;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 });
      through(g, O, u, { c: 'blue', w: 3, o: 0.85 * at(0) }); g.arrow(O, [3, 1.5], { c: 'green', w: 3, upto: at(0) }); g.arrow(O, [1, 0.5], { c: 'green', w: 5, upto: at(0) });
      through(g, O, y, { c: 'pink', w: 2, dash: true, o: at(1) }); g.arrow(O, y, { c: 'pink', w: 4, upto: at(1) }); g.tex('\\vec y', y, { c: 'pink', dx: -16, dy: -4, o: at(1) });
      g.line([p, b], { c: 'red', w: 3, o: at(4) }); g.line([O, p], { c: 'yellow', w: 3, o: at(4) }); g.dot(p, { c: 'yellow', r: 4, o: at(4) });
      g.dot(b, { c: ok ? 'yellow' : 'red', r: 7, o: at(2) }); g.tex('\\vec b', b, { c: ok ? 'yellow' : 'red', dx: 14, dy: -12, o: at(2) * (1 - end) });
      note(g, 'A = \\begin{pmatrix}1 & 3\\\\ 0.5 & 1.5\\end{pmatrix}', 14, 270, 150, { t: 48, o: at(0) });
      note(g, `\\vec y \\cdot \\vec b = ${n2(yb)}${ok ? '\\quad \\text{reachable}' : ''}`, 386, 276, 200, { align: 'right', c: ok ? 'yellow' : 'red', o: at(3) });
      g.view(V); grip(g, b, end, 'yellow');
    },
  },
  16.1: {
    title: 'What a product cannot rebuild', view: V,
    beats: [
      { say: 'A cloud of points and two matrices. $B$ has rank 1: it flattens the plane onto a line. $A$ has rank 2: it turns and stretches, and loses nothing.' },
      { say: 'Apply $B$ first. The cloud collapses, and points that differed along one direction now coincide.', move: 4 },
      { say: 'Then apply $A$. It moves the line, but cannot spread the points out again. $AB$ has rank 1.', move: 4 },
      { say: 'Start again, with $A$ first. The cloud keeps both its dimensions.', move: 4 },
      { say: 'Then $B$ flattens it all the same: every output of $BA$ is an output of $B$. $BA$ has rank 1 too.', move: 4 },
      { say: 'A product never has more rank than its thinnest factor. Open up $B$ with the slider, and the product fills out again.' },
    ],
    controls: [slider('e', 'second direction of B', 0, 1, 0.05, 0, n2)],
    draw(g, at, v) {
      const end = at(5), A = [0.6, -1, 1, 0.5], B0 = [0.8, 0.4, 0.4, 0.2], e = v.e * end, Be = [B0[0] + 0.3 * e, B0[1] - 0.6 * e, B0[2] - 0.6 * e, B0[3] + 1.2 * e], second = at(3) > 0, fade = second ? during(at(3), 0, 0.25) : 0, go = during(at(3), 0.3, 1);
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 });
      CLOUD.forEach((p, i) => {
        const first = mix(mix(p, ap(B0, p), at(1)), ap(A, ap(B0, p)), at(2)), later = mix(mix(p, ap(A, p), go), ap(B0, ap(A, p)), at(4)), q = mix(second ? later : first, ap(A, ap(Be, p)), end);
        g.dot(q, { c: ['green', 'pink', 'blue', 'yellow'][i % 4], r: 4, o: at(0) * (second && go === 0 ? 1 - fade + fade * (fade >= 1 ? 1 : 0) : 1) });
      });
      note(g, end > 0 ? `AB:\\ \\text{rank } ${v.e < 0.03 ? 1 : 2}` : second ? (at(4) > 0 ? 'BA:\\ \\text{rank 1}' : 'A \\text{ first}') : at(2) > 0 ? 'AB:\\ \\text{rank 1}' : at(1) > 0 ? 'B \\text{ first}' : '\\text{the cloud}', 14, 24, 130, { c: 'yellow', o: at(0) });
      note(g, `B = ${mat(Be, n2)}`, 386, 268, 180, { t: 48, align: 'right', o: at(0) });
    },
  },
  17.1: {
    title: 'What an orthogonal matrix keeps', view: V,
    beats: [
      { say: 'Two arrows, with their lengths and their dot product. A matrix $Q$ is about to move them both.' },
      { say: 'Let $Q$ be a rotation. The arrows turn together, and all three numbers stay exactly as they were.', move: 4 },
      { say: 'The reason is one line: $Q\\vec x \\cdot Q\\vec y = \\vec x^{\\mathsf T}Q^{\\mathsf T}Q\\vec y$, and $Q^{\\mathsf T}Q = I$. Its entries are the dot products of the columns of $Q$: 1 on the diagonal, 0 off it.' },
      { say: 'Now stretch the second column of $Q$. The columns are still perpendicular, but $Q^{\\mathsf T}Q$ is no longer $I$, and the numbers drift.', move: 4 },
      { say: 'So an orthogonal matrix needs orthonormal columns: perpendicular, and each of length 1. Then it moves space rigidly.', move: 3 },
      { say: 'Set the angle and the length of the second column. Which of the three numbers survive when the length is not 1?' },
    ],
    controls: [slider('t', 'angle', -180, 180, 5, 100, (x) => `${n1(x)}°`), slider('s', 'length of column 2', 0.4, 1.8, 0.1, 1.4, n1)],
    draw(g, at, v) {
      const end = at(5), t = mix(50 * at(1), v.t, end), s = mix(1 + 0.6 * at(3) * (1 - at(4)), v.s, end), q1 = ray(t), q2 = ray(t + 90, s), Q = [q1[0], q2[0], q1[1], q2[1]], x = [2.2, 0.5], y = [0.6, 1.7], X = ap(Q, x), Y = ap(Q, y), ok = Math.abs(s - 1) < 0.03;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 });
      g.arrow(O, x, { c: 'green', w: 2, o: 0.4 * at(1) }); g.arrow(O, y, { c: 'pink', w: 2, o: 0.4 * at(1) });
      g.arrow(O, X, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, Y, { c: 'pink', w: 4, upto: at(0) });
      note(g, `\\|Q\\vec x\\| = ${n2(len(X))} \\quad \\|Q\\vec y\\| = ${n2(len(Y))} \\quad Q\\vec x \\cdot Q\\vec y = ${n2(dot(X, Y))}`, 14, 24, 372, { c: ok ? 'yellow' : 'red', o: at(0) });
      note(g, `Q^{\\mathsf T}Q = \\begin{pmatrix}1 & 0\\\\ 0 & ${n2(s * s)}\\end{pmatrix}`, 386, 268, 170, { t: 48, align: 'right', o: at(2), c: ok ? 'ink' : 'red' });
      note(g, `\\text{before: } ${n2(len(x))},\\ ${n2(len(y))},\\ ${n2(dot(x, y))}`, 14, 276, 190, { c: 'soft', o: at(1) });
    },
  },
  18.1: {
    title: 'A projection that is not perpendicular', view: V,
    beats: [
      { say: 'A point $\\vec b$ and a line. Slide $\\vec b$ onto the line along a fixed direction. Every point of the plane can be slid the same way: a matrix $P$.' },
      { say: 'Slide the result again and nothing happens, because it is already on the line. So $P^2 = P$.' },
      { say: 'But this is not the nearest point of the line. The error is longer than the perpendicular drop, shown dashed.' },
      { say: 'Turn the sliding direction until it meets the line at a right angle. Now the error is as short as it can be.', move: 4 },
      { say: 'Only then is $P$ symmetric. $P^2 = P$ says "a projection". $P^{\\mathsf T} = P$ says "a perpendicular one", and that is the one that finds closest points.' },
      { say: 'Set the sliding direction and drag $\\vec b$. Watch the two off-diagonal entries of $P$: when do they agree?' },
    ],
    controls: [slider('f', 'sliding direction', 20, 160, 5, 50, (x) => `${n1(x)}°`)], state: { b: [0.6, 2.4] }, drag: [grab('b')],
    draw(g, at, v) {
      const end = at(5), u = ray(20), f = mix(mix(50, 90, at(3)), v.f, end), d = ray(20 + f), nrm = [-d[1], d[0]], b = mix([0.6, 2.4], v.b, end), k = dot(nrm, b) / dot(nrm, u), p = by(k, u), best = by(dot(b, u), u), P = [u[0] * nrm[0], u[0] * nrm[1], u[1] * nrm[0], u[1] * nrm[1]].map((x) => x / dot(nrm, u)), sym = Math.abs(P[1] - P[2]) < 0.012;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 }); through(g, O, u, { c: 'blue', w: 3, o: at(0) });
      g.line([b, best], { c: 'soft', w: 2, dash: true, o: at(2) }); g.line([b, p], { c: sym ? 'yellow' : 'red', w: 3.5, upto: at(0) }); g.dot(p, { c: 'yellow', r: 6, o: during(at(0), 0.7, 1) });
      g.circle(p, 0.28, { c: 'yellow', w: 2, o: Math.sin(Math.PI * at(1)) * (1 - end) }); g.dot(b, { c: 'green', r: 6, o: at(0) }); g.tex('\\vec b', b, { c: 'green', dx: 14, dy: -10, o: at(0) * (1 - end) });
      note(g, `\\text{error } ${n2(len(sub(b, p)))} \\qquad \\text{shortest } ${n2(len(sub(b, best)))}`, 14, 24, 250, { c: sym ? 'yellow' : 'red', o: at(2) });
      note(g, `P = ${mat(P, n2)}`, 386, 268, 190, { t: 48, align: 'right', o: at(4), c: sym ? 'yellow' : 'ink' });
      g.view(V); grip(g, b, end, 'green');
    },
  },
  19.1: {
    title: 'Why the best constant is the mean', view: [-1, 5, -0.75, 3.75],
    beats: [
      { say: 'Two measurements of one quantity came out as 1 and 3. Plot them as a single point $\\vec b = (1, 3)$: one axis for each measurement.' },
      { say: 'Proposing one value $c$ for both means the point $c(1, 1)$. Those points make up the diagonal, the column space of the single column $(1, 1)$.' },
      { say: 'The sum of squared errors, $(1 - c)^2 + (3 - c)^2$, is the squared distance from $\\vec b$ to that point. Slide $c$ and it shrinks, then grows.', move: 5 },
      { say: 'It is smallest where the error is perpendicular to the diagonal: $(1, 1) \\cdot \\vec e = 0$. The two errors cancel.' },
      { say: 'That equation reads $2c = 1 + 3$. The best constant is the mean. Every least-squares fit is this picture with more columns: project, and the errors balance.' },
      { say: 'Drag $\\vec b$ and set $c$. Find the best $c$ by eye, then check that the two errors add up to zero.' },
    ],
    controls: [slider('c', 'the constant c', 0, 4, 0.05, 2, n2)], state: { b: [1, 3] }, drag: [grab('b', [-0.5, 4.6, -0.4, 3.5])],
    draw(g, at, v) {
      const end = at(5), b = mix([1, 3], v.b, end), c = mix(mix(0.6 + 2.6 * Math.sin(Math.PI * at(2) * 0.5) - 1.2 * at(3) * 1, 2, at(3)), v.c, end), p = [c, c], e = sub(b, p), best = Math.abs(e[0] + e[1]) < 0.06;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.6 }); through(g, O, [1, 1], { c: 'blue', w: 3, o: at(1) });
      g.line([p, b], { c: best ? 'yellow' : 'red', w: 3.5, o: at(2) }); g.dot(p, { c: 'blue', r: 6, o: at(1) }); g.dot(b, { c: 'green', r: 7, o: at(0) });
      g.tex('\\vec b', b, { c: 'green', dx: -18, dy: 4, o: at(0) * (1 - end) }); g.tex('c(1, 1)', p, { c: 'blue', dx: 34, dy: 14, o: at(1) * (1 - end) });
      note(g, `c = ${n2(c)} \\qquad \\text{errors } {${n2(e[0])}},\\ {${n2(e[1])}}`, 14, 24, 240, { c: best ? 'yellow' : 'ink', o: at(2) });
      const eq = at(4) * (1 - end); note(g, '2c = 1 + 3', 14, 246, 90, { c: 'yellow', o: eq }); g.view([-1, 5, -0.75, 3.75]); g.line([[1, 0], [1, 3]], { c: 'pink', w: 2, dash: true, o: eq }); g.dot([1, 0], { c: 'pink', o: eq }); g.dot([3, 0], { c: 'pink', o: eq }); g.arrow([1, 0], mix([1, 0], [2, 0], during(at(4), 0.4, 1)), { c: 'pink', o: eq }); g.arrow([3, 0], mix([3, 0], [2, 0], during(at(4), 0.4, 1)), { c: 'pink', o: eq });
      note(g, `\\text{sum of squares } ${n2(dot(e, e))}`, 386, 276, 180, { align: 'right', c: best ? 'yellow' : 'red', o: at(2) });
      g.view([-1, 5, -0.75, 3.75]); grip(g, b, end, 'green');
    },
  },
  13.1: {
    title: 'Too few equations, or too many', view: V,
    beats: [
      { say: 'A wide matrix, $\\begin{pmatrix}1 & 2\\end{pmatrix}$: one equation, two unknowns. It takes a point of the plane to the single number $x + 2y$.' },
      { say: 'Every target $b$ is reached, because the rank, 1, equals the number of rows. And each is reached by a whole line of inputs: two columns, one pivot, one free.', move: 4 },
      { say: 'Now a tall matrix, the single column $(2, 1)$: two equations, one unknown. It takes a number $x$ to the point $x(2, 1)$.', move: 3 },
      { say: 'The outputs fill only a line of the plane. A target off that line is never reached: there are more rows than the rank.' },
      { say: 'A target on the line is reached exactly once. The rank equals the number of columns, so nothing is free.' },
      { say: 'Rank against rows decides whether solutions exist. Rank against columns decides whether they are unique.' },
      { say: 'Move the target around the output plane. When does a solution exist, and how many are there then?' },
    ],
    controls: [slider('x', 'target across', -2.5, 2.5, 0.1, 1, n1), slider('y', 'target up', -2.5, 2.5, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(6), tall = at(2) > 0, th = 360 * at(0), p0 = [1.2 * Math.cos(th * RAD), 0.9 * Math.sin(th * RAD) + 0.4], b = 2 - 2.6 * Math.sin(Math.PI * at(1)), wide = 1, a = [2, 1], T = mix(mix([1, 2], [2.4, 1.2], at(4)), [v.x, v.y], end), on = Math.abs(area(T, a)) < 0.08, x = mix(mix(-1, 1.2, at(2)), dot(T, a) / 5, Math.max(at(4), end));
      if (!tall) {
        g.panel(L, W, (p) => { ground(p); p.line([[-4, (b + 4) / 2], [4, (b - 4) / 2]], { c: 'blue', w: 3, o: at(1) }); p.dot(at(1) > 0 ? [b - 2 * 0.6, 0.6] : p0, { c: 'yellow', r: 6, o: at(0) * wide }); });
        g.panel(R, W, (p) => { numberLine(p, at(1) > 0 ? b : dot(p0, [1, 2]), 'yellow', at(0)); });
        heads(g, 'inputs: a plane', 'outputs: a number line');
        note(g, at(1) > 0 ? `x + 2y = ${n1(b)}:\\ \\text{a line of solutions}` : `x + 2y = ${n1(dot(p0, [1, 2]))}`, 14, 264, 260, { c: at(1) > 0 ? 'blue' : 'yellow', o: at(0) });
        return;
      }
      g.panel(L, W, (p) => { numberLine(p, x, on || at(3) === 0 ? 'yellow' : 'soft', 1); });
      g.panel(R, W, (p) => { ground(p); through(p, O, a, { c: 'blue', w: 2.5, o: 0.85 }); p.arrow(O, by(x, a), { c: 'yellow', w: 4 }); p.dot(T, { c: on ? 'yellow' : 'red', ring: true, r: 8, o: at(3) }); });
      heads(g, 'inputs: a number line', 'outputs: a plane');
      note(g, at(3) > 0 ? (on ? `x = ${n2(dot(T, a) / 5)}:\\ \\text{exactly one solution}` : '\\text{no solution}') : `x = ${n1(x)}`, 14, 250, 230, { c: at(3) > 0 && !on ? 'red' : 'yellow' });
      note(g, '\\text{exist: rank = rows} \\qquad \\text{unique: rank = columns}', 14, 280, 372, { o: at(5) * (1 - end), c: 'soft' });
    },
  },
  20.1: {
    title: 'Same arithmetic, different order', view: V,
    beats: [
      { say: 'Three long arrows, almost parallel, seen head-on, so only their tips show. They differ by a tiny amount, magnified here. The cross marks the line of sight.' },
      { say: 'Gram-Schmidt first removes the direction of $a_1$ from the others. What is left of $a_2$ and $a_3$ is their offset from tip 1.' },
      { say: 'Then it removes from the blue offset its shadow on the pink one. What remains, in yellow, is perpendicular to pink.', move: 4 },
      { say: 'The classical recipe measures that shadow with the original $a_3$, not with what is left of it. In exact arithmetic the number is the same.' },
      { say: 'A computer rounds. The part of $a_3$ along $a_1$ no longer cancels, and the shadow gets measured from the cross instead of from tip 1. The remainder leans.', move: 4 },
      { say: 'The modified recipe subtracts first and measures afterwards. The same operations in another order, and the right angle survives.' },
      { say: 'Drag the tips. Both angles should be 90°. Where must tip 1 sit for the classical recipe to be safe?' },
    ],
    state: { a: [-2, -0.8], b: [1.2, -1.6], c: [0.2, 1.8] }, drag: [grab('a', [-3.6, 3.6, -2, 2.2]), grab('b', [-3.6, 3.6, -2, 2.2]), grab('c', [-3.6, 3.6, -2, 2.2])],
    draw(g, at, v) {
      const end = at(6), a = mix([-2, -0.8], v.a, end), b = mix([1.2, -1.6], v.b, end), c = mix([0.2, 1.8], v.c, end), w = sub(b, a), z = sub(c, a), ww = Math.max(dot(w, w), 1e-6), good = dot(w, z) / ww, bad = dot(w, c) / ww, rg = sub(z, by(good, w)), rb = sub(z, by(bad, w)), ang = (p) => (len(p) * len(w) < 1e-3 ? 90 : Math.acos(clamp(dot(p, w) / len(p) / len(w), -1, 1)) / RAD), k = at(2), leaning = at(4);
      g.line([[-0.16, 0], [0.16, 0]], { c: 'soft' }); g.line([[0, -0.16], [0, 0.16]], { c: 'soft' });
      through(g, a, w, { c: 'faint', w: 1.5, o: k });
      g.line([c, add(a, by(good, w))], { c: 'soft', w: 1.5, dash: true, o: k * (1 - 0.5 * at(4)) });
      g.arrow(a, b, { c: 'pink', w: 4, upto: at(1) }); g.arrow(a, c, { c: 'blue', w: 3, upto: at(1), o: 1 - 0.55 * k });
      g.arrow(a, add(a, rg), { c: 'yellow', w: 4, upto: k, o: Math.max(1 - 0.6 * leaning, at(5)) }); g.arrow(a, add(a, mix(rg, rb, leaning)), { c: 'red', w: 4, o: leaning * (1 - 0.6 * at(5) * (1 - end)) });
      g.arrow(O, c, { c: 'blue', w: 2, o: at(3) * 0.7 * (1 - end) }); g.line([O, by(bad, w)], { c: 'red', w: 3, o: leaning * (1 - at(5)) }); g.line([c, by(bad, w)], { c: 'red', w: 1.5, dash: true, o: leaning * (1 - at(5)) });
      [[a, 'green', '1', -14], [b, 'pink', '2', 14], [c, 'blue', '3', 14]].forEach(([p, col, s, dx]) => { g.dot(p, { c: col, r: 6, o: at(0) }); g.text(s, p, { c: col, dx, dy: -10, o: at(0) }); });
      grip(g, a, end, 'green'); grip(g, b, end, 'pink'); grip(g, c, end, 'blue');
      note(g, `\\text{modified } ${n1(ang(rg))}^\\circ`, 14, 278, 130, { c: 'yellow', o: at(5) }); note(g, `\\text{classical } ${n1(ang(mix(rg, rb, leaning)))}^\\circ`, 386, 278, 130, { align: 'right', c: 'red', o: leaning });
    },
  },
};
