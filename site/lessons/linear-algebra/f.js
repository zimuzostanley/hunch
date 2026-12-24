// Lessons for chapters 11 to 20 added in the third pass.
import { O, V, add, amounts, area, by, clamp, dot, during, grab, grip, hud, len, mix, n1, n2, note, ray, slider, sub, through } from './lib.js';
import { add3, by3, cross3, dot3, during2, lower, sheet, space, unit3, words } from './kit3.js';

const Z = [0, 0, 0], deg = (x) => `${x}°`, sg = (x, f = n1) => `${x < 0 ? '-' : '+'} ${f(Math.abs(x))}`;
const PTS = [[-2, 0.4], [-1, 1.5], [0, 1.2], [1, 2.9], [2, 3]], sum = (a) => a.reduce((s, x) => s + x, 0);

export default {
  11.2: {
    title: 'What earns the name vector space', view: [-0.3, 6.5, -2.55, 2.55],
    beats: [
      { say: 'Two functions, $f$ in green and $g$ in pink. Add them the only sensible way: at every point, add the two heights.', move: 5 },
      { say: 'Scale one: every height is multiplied by the same number. Here is $-f$, the mirror image of $f$.', move: 4 },
      { say: 'Add $f$ and $-f$ and you get the flat function 0. It is the zero vector here: adding it changes nothing.', move: 4 },
      { say: 'Order and grouping don’t matter, there is a zero, everything has a negative, and scaling spreads over sums. Heights are numbers, so each rule holds at every point.' },
      { say: 'That is all “vector space” means: two operations that obey those rules. Arrows do. So do lists, matrices, polynomials and functions.', move: 5 },
      { say: 'The rules can fail. Let a new sum add 1 extra. Then doubling before or after gives different curves: 1 extra or 2.', move: 4 },
      { say: 'Set the amounts and the extra. Which value of the extra makes the two dashed curves agree?' },
    ],
    controls: [slider('a', 'amount of f', -2, 2, 0.1, 1, n1), slider('b', 'amount of g', -2, 2, 0.1, -0.5, n1), slider('c', 'extra', -1, 1, 0.1, 0.5, n1)],
    draw(g, at, v) {
      const end = at(6), f = (x) => 1.1 * Math.sin(x) + 0.2, h = (x) => 0.7 * Math.cos(2 * x) - 0.15, A = end > 0 ? mix(1, v.a, end) : 1, B = end > 0 ? mix(1, v.b, end) : 1, neg = at(1) * (1 - at(3)), zero = during2(at, 2, 3), odd = at(5), c = mix(at(5) * 0.6, v.c, end);
      g.axes({ step: 0, o: 0.6, x: [0, 6.4], y: [-2.5, 2.5] }); g.plot((x) => A * f(x), 0, 6.3, { c: 'green', w: 2.5, upto: during(at(0), 0, 0.3) }); g.plot((x) => B * h(x), 0, 6.3, { c: 'pink', w: 2.5, upto: during(at(0), 0.15, 0.45), o: 1 - 0.85 * neg });
      const s = during(at(0), 0.4, 1), show = (1 - neg) * (1 - odd); for (let i = 1; i < 16; i++) { const x = i * 0.4; if (x < 6.3 * s) { g.line([[x, A * f(x)], [x, A * f(x) + B * h(x)]], { c: 'pink', w: 1.5, o: 0.55 * show }); } } g.plot((x) => A * f(x) + B * h(x), 0, 6.3, { c: 'yellow', w: 3.5, upto: s, o: 1 - 0.9 * Math.max(neg, odd) });
      g.plot((x) => mix(1, -1, during(at(1), 0, 1)) * f(x), 0, 6.3, { c: 'blue', w: 2.5, o: neg }); if (zero > 0) { for (let i = 1; i < 16; i++) g.line([[i * 0.4, f(i * 0.4)], [i * 0.4, 0]], { c: 'blue', w: 1.5, o: 0.6 * zero }); g.line([[0, 0], [6.3, 0]], { c: 'yellow', w: 4, upto: at(2), o: zero }); }
      const both = (x) => 2 * 0.5 * (A * f(x) + B * h(x)); if (odd > 0) { g.plot((x) => both(x) + 2 * 0.5 * c * 2, 0, 6.3, { c: 'red', w: 2.5, dash: true, o: odd }); g.plot((x) => both(x) + c, 0, 6.3, { c: 'yellow', w: 2.5, dash: true, o: odd }); }
      note(g, at(5) > 0 ? '2(f \\oplus g)' : at(2) > 0 && at(3) < 0.3 ? 'f + (-f) = 0' : at(1) > 0 && at(3) < 0.3 ? '-f' : 'f + g', 386, 22, 120, { align: 'right', c: at(5) > 0 ? 'red' : at(1) > 0 && at(2) === 0 ? 'blue' : 'yellow', o: s }); note(g, '2f \\oplus 2g', 386, 46, 80, { align: 'right', c: 'yellow', o: odd });
      const rules = ['any order', 'any grouping', 'a zero', 'negatives', 'scaling spreads'], ro = during2(at, 3, 5); rules.forEach((t, i) => words(g, t, [22, 92, 176, 224, 292][i], 284, { size: 12, c: 'ink', o: ro * during(at(3), i / 7, (i + 2) / 7) }));
      const kin = during2(at, 4, 5); if (kin > 0) { hud(g); g.tex('(3, 1, -2)', [60, 24], { o: kin * during(at(4), 0, 0.4), size: 15 }); g.tex('\\begin{pmatrix}1 & 0\\\\ 2 & 5\\end{pmatrix}', [150, 28], { o: kin * during(at(4), 0.2, 0.7), size: 13 }); g.tex('4 - x + x^2', [240, 24], { o: kin * during(at(4), 0.5, 1), size: 15 }); }
    },
  },
  11.3: {
    title: 'Every subspace of space', view: [-2.6, 2.6, -1.75, 2.15],
    beats: [
      { say: 'Build a subspace of three-dimensional space from the inside. The smallest one is a single point, the origin.' },
      { say: 'Suppose it holds one more vector. Then it must hold every multiple too: at least a whole line through the origin.', move: 4 },
      { say: 'Suppose it holds a vector off that line. All mixes of the two must be there: at least a plane through the origin.', move: 4 },
      { say: 'And if it holds a vector off that plane? Then nothing is out of reach: it is all of space.', move: 4 },
      { say: 'There was no other choice on the way. So the list is complete: $\\vec 0$ alone, lines and planes through $\\vec 0$, and the whole space.' },
      { say: 'A plane that misses the origin isn’t on the list. Add two of its vectors and the sum lands twice as high.', move: 4 },
      { say: 'Move the plane up and down. Where is the sum back in the plane?' },
    ],
    controls: [slider('h', 'height', -1, 0.9, 0.05, 0.6, n2), slider('t', 'view', 0, 90, 1, 30, deg)],
    draw(g, at, v) {
      const end = at(6), T = mix(25 + 15 * at(2) + 25 * at(4), v.t, end), G = space(g, T, 0.42), a = [1.3, 0.1, 0], b = [0.1, 1.3, 0], c = [0.3, 0.3, 1.2], miss = Math.max(at(5), end), full = at(3) * (1 - miss), h = mix(0.75 * at(5), v.h, end);
      G.dot(Z, { r: 5 + 5 * (1 - at(1)), c: at(1) < 1 ? 'yellow' : 'ink', o: at(0) });
      if (full > 0) for (const k of [-0.9, 0.9]) G.sheet(a, b, { p: by3(k * full, c), c: 'yellow', o: 0.5 * full, fill: 0.08, lines: 0.2 });
      G.sheet(a, b, { k: Math.max(at(2), 0.001), c: 'yellow', o: at(2) * (1 - 0.6 * miss), p: Z }); G.line([by3(-1.7, a), by3(1.7, a)], { c: 'green', w: 3, o: at(1) * (1 - miss) });
      const live = 1 - miss; G.arrow(Z, a, { c: 'green', w: 5, upto: at(1), o: live }); G.arrow(Z, b, { c: 'pink', w: 5, upto: at(2), o: live }); G.arrow(Z, c, { c: 'blue', w: 5, upto: at(3), o: live });
      if (miss > 0) { const p = [0.9, -0.3, h], q = [-0.2, 0.8, h], s = add3(p, q), on = Math.abs(h) < 0.01; G.sheet(a, b, { p: [0, 0, h], c: 'pink', o: miss }); G.arrow(Z, p, { c: 'green', w: 4, o: miss }); G.arrow(Z, q, { c: 'blue', w: 4, o: miss }); G.line([p, s], { c: 'blue', dash: true, w: 1.5, o: miss }); G.line([q, s], { c: 'green', dash: true, w: 1.5, o: miss }); G.dot(s, { c: on ? 'yellow' : 'red', r: 7, o: miss }); words(g, on ? 'the sum is in the plane' : 'the sum is outside', 386, 22, { align: 'right', c: on ? 'yellow' : 'red', o: miss }); }
      ['point', 'line', 'plane', 'space'].forEach((t, i) => { const o = at(i), now = at(4) > 0 || i === [3, 2, 1, 0].find((k) => at(k) > 0); hud(g); g.rect(14 + 60 * i, 270, 54, 22, { c: now ? 'yellow' : 'soft', w: 1.5, fill: now ? 0.25 : 0.05, o: o * (1 - end) }); g.text(t, [41 + 60 * i, 281], { size: 13, o: o * (1 - end) }); });
    },
  },
  11.4: {
    title: 'What the rules force', view: V,
    beats: [
      { say: 'Nobody wrote down that $0\\vec v = \\vec 0$, or that $(-1)\\vec v = -\\vec v$. They follow from the rules. Call the first one $\\vec z = 0\\vec v$ and find out what it is.' },
      { say: 'One rule says $(a + b)\\vec v = a\\vec v + b\\vec v$. With $a = b = 0$ it reads $\\vec z = \\vec z + \\vec z$.', move: 4 },
      { say: 'So $\\vec z$ equals its own double. Take $\\vec z$ away from both sides and $\\vec 0 = \\vec z$ is left. No other vector can do it.', move: 4 },
      { say: 'Now walk along $\\vec v$ and then along $(-1)\\vec v$. By the same rule that is $(1 - 1)\\vec v = 0\\vec v$.', move: 4 },
      { say: 'We know what that is: $\\vec 0$. So $(-1)\\vec v$ is the vector that cancels $\\vec v$, which is what $-\\vec v$ means.' },
      { say: 'Neither proof mentions arrows, so both hold for functions, matrices and every other vector space at once.' },
      { say: 'Set $c$ and drag $\\vec v$. The walk $\\vec v + c\\vec v$ comes home for one value only.' },
    ],
    controls: [slider('c', '$c$', -2, 2, 0.1, -0.4, n1)], state: { u: [2.6, 1.6] }, drag: [grab('u', [-3.2, 3.2, -2.6, 2.6])],
    draw(g, at, v) {
      const end = at(6), first = 1 - Math.min(1, 3 * at(3)), z = by(1 - at(2), [1.7, 0.9]), u = v.u, c = mix(-1, v.c, end), s = at(3), off = by(0.14 / (len(u) || 1), [-u[1], u[0]]), w = add(u, by(c, u));
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.arrow(O, z, { c: 'green', w: 5, upto: at(0), o: first }); g.arrow([0, -2], add([0, -2], z), { c: 'pink', w: 5, upto: during(at(1), 0, 0.5), o: at(1) > 0 ? first : 0 }); g.arrow(add([0, -2], z), add([0, -2], by(mix(1, 2, during(at(1), 0.5, 1)), z)), { c: 'pink', w: 5, o: at(1) > 0.5 ? first : 0 }); if (at(2) > 0.95) { g.dot(O, { c: 'green', r: 7, o: first }); g.dot([0, -2], { c: 'pink', r: 7, o: first }); }
      g.tex('\\vec z', [z[0] / 2, z[1] / 2], { c: 'green', dy: -18, o: at(0) * first }); g.tex('\\vec z + \\vec z', [z[0], z[1] - 2], { c: 'pink', dy: 26, dx: 10, o: at(1) * first });
      if (s > 0) { g.arrow(O, u, { c: 'green', w: 5, upto: during(s, 0, 0.5) }); if (s > 0.5) g.arrow(add(u, off), add(add(u, off), by(during(s, 0.5, 1) * c, u)), { c: 'pink', w: 5 }); g.dot(w, { c: 'yellow', r: 8, o: during(s, 0.9, 1) }); g.tex('\\vec v', u, { c: 'green', dx: 14, dy: -10, o: during(s, 0.3, 0.6) }); }
      note(g, '(0 + 0)\\vec v = 0\\vec v + 0\\vec v', 14, 24, 190, { o: at(1) * first }); note(g, `\\vec v + (${n1(c)})\\vec v = (${n1(1 + c)})\\vec v`, 14, 24, 210, { o: s }); note(g, Math.abs(1 + c) < 0.01 ? '= \\vec 0' : '\\ne \\vec 0', 250, 24, 60, { c: Math.abs(1 + c) < 0.01 ? 'yellow' : 'red', o: at(4) });
      const kin = at(5) * (1 - end); note(g, '-f, \\quad -\\begin{pmatrix}1 & 2\\\\ 3 & 4\\end{pmatrix}, \\quad -(1 + x^2)', 14, 270, 230, { t: 44, size: 14, c: 'soft', o: kin });
    },
  },
  12.2: {
    title: 'Why the special solutions are enough', view: [-2.7, 2.7, -1.85, 2.2],
    beats: [
      { say: 'One equation, $2x_1 + x_2 - x_3 = 0$. The unknowns $x_2$ and $x_3$ are free: they are the floor here. The height is $x_1$, and it is forced.' },
      { say: 'So the nullspace is a sheet over the floor: one point above every choice of the free unknowns.', move: 4 },
      { say: 'Set $x_2 = 1$, $x_3 = 0$ and solve for the height. That is the first special solution. The other way round gives the second.', move: 5 },
      { say: 'Take any point $\\vec x$ of the sheet, with free entries $a$ and $b$. Walk $a$ of the first and $b$ of the second.', move: 5 },
      { say: 'You arrive above the same place on the floor, and the height there is forced. So you have arrived at $\\vec x$ itself.' },
      { say: 'Nothing in the nullspace is missed: one special solution for each free unknown is a basis. Its dimension is $n - r$.' },
      { say: 'Choose the two free entries. The walk always ends on the sheet. Why can there be only one walk?' },
    ],
    controls: [slider('a', '$x_2$', -1.3, 1.3, 0.1, -0.9, n1), slider('b', '$x_3$', -1.3, 1.3, 0.1, 0.8, n1)],
    draw(g, at, v) {
      const end = at(6), G = space(g, 28, 0.5), k = 1.15, up = (a, b) => [a * k, b * k, 0.62 * (b - a)], a = mix(1, v.a, end), b = mix(1.2, v.b, end), x = up(a, b);
      for (let i = -2; i <= 2; i++) { const q = i * 0.7; G.line([[q * k, -1.4 * k, 0], [q * k, 1.4 * k, 0]], { c: 'soft', w: 1, o: 0.35 * at(0) }); G.line([[-1.4 * k, q * k, 0], [1.4 * k, q * k, 0]], { c: 'soft', w: 1, o: 0.35 * at(0) }); }
      const s = at(1); if (s > 0) { const q = (i, j) => { const p = up(i, j); return [p[0], p[1], p[2] * s]; }; G.poly([q(-1.4, -1.4), q(1.4, -1.4), q(1.4, 1.4), q(-1.4, 1.4)], { c: 'yellow', fill: 0.15, w: 1.5, o: s }); }
      G.arrow(Z, [k, 0, 0], { c: 'green', w: 2, o: at(0) }); G.arrow(Z, [0, k, 0], { c: 'pink', w: 2, o: at(0) }); G.tex('x_2', [k * 1.25, 0, 0], { c: 'green', dy: 12, size: 15, o: at(0) }); G.tex('x_3', [0, k * 1.3, 0], { c: 'pink', dy: 0, dx: -8, size: 15, o: at(0) });
      const s1 = up(1, 0), s2 = up(0, 1); G.line([[k, 0, 0], s1], { c: 'green', dash: true, w: 1.5, o: at(2) }); G.line([[0, k, 0], s2], { c: 'pink', dash: true, w: 1.5, o: during(at(2), 0.5, 1) }); G.arrow(Z, s1, { c: 'green', w: 5, upto: during(at(2), 0, 0.5) }); G.arrow(Z, s2, { c: 'pink', w: 5, upto: during(at(2), 0.5, 1) });
      const w = at(3), m = by3(a, s1); if (w > 0) { G.dot(x, { c: 'blue', r: 8, o: w }); G.line([[x[0], x[1], 0], x], { c: 'blue', w: 1.5, dash: true, o: w }); G.dot([x[0], x[1], 0], { c: 'blue', r: 4, o: w }); G.arrow(Z, m, { c: 'green', w: 3, upto: during(w, 0, 0.5), o: 0.9 }); if (w > 0.5) G.arrow(m, add3(m, by3(b * during(w, 0.5, 1), s2)), { c: 'pink', w: 3, o: 0.9 }); }
      note(g, `\\vec x = ${n1(a)}\\,\\vec s_1 ${sg(b)}\\,\\vec s_2`, 14, 22, 160, { c: 'blue', o: at(4) }); note(g, 'n - r = 3 - 1 = 2', 386, 22, 140, { align: 'right', c: 'yellow', o: at(5) }); note(g, '\\vec s_1 = (-\\tfrac12, 1, 0),\\ \\vec s_2 = (\\tfrac12, 0, 1)', 14, 280, 230, { size: 15, o: at(2) });
    },
  },
  13.2: {
    title: 'The complete solution, step by step', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Solve two equations in three unknowns. Step 1: write down the numbers, right-hand side included.' },
      { say: 'Step 2: eliminate, downwards and then upwards, until each pivot is alone in its column.', move: 5 },
      { say: 'Step 3: look before you solve. No row says $0 = c$, so there are solutions. Columns $x$ and $z$ have pivots, so $y$ is free.', move: 3 },
      { say: 'Step 4: set the free unknown to 0 and read off one solution. That is $\\vec p = (3, 0, 1)$.' },
      { say: 'Step 5: forget the right-hand side and set $y = 1$. The rows give $x = -2$ and $z = 0$. That is $\\vec s = (-2, 1, 0)$, in the nullspace.', move: 4 },
      { say: 'Put them together: $\\vec x = \\vec p + y\\vec s$. The number of free unknowns is the number of special solutions, and the check takes a few seconds.' },
      { say: 'Choose $y$. Both original equations go on giving 4 and 9.' },
    ],
    controls: [slider('y', '$y$', -4, 4, 0.5, 1.5, n1)],
    draw(g, at, v) {
      const end = at(6), s = at(1), A0 = [[1, 2, 1, 4], [2, 4, 3, 9]], A = lower(lower(A0, 1, 0, 2, during(s, 0, 0.45)), 0, 1, 1, during(s, 0.55, 1)), X = 40, Y = 60, W = 56, T = 42, y = mix(1, v.y, end), hom = at(4) * (1 - at(5));
      sheet(g, A.map((w) => w.map((x, j) => (j === 3 && hom > 0.5 ? 0 : x))), X, Y, { w: W, t: T, size: 20, bar: 3, o: at(0), each: (i, j) => ({ c: at(2) > 0 && ((i === 0 && j === 0) || (i === 1 && j === 2)) ? 'yellow' : j === 3 && hom > 0 ? 'soft' : 'ink', fill: at(2) > 0 && j === 1 ? 'green' : null, deep: 0.2 }) });
      hud(g); ['x', 'y', 'z'].forEach((q, j) => g.tex(q, [X + W * (j + 0.5), 42], { c: j === 1 && at(2) > 0 ? 'green' : 'soft', o: at(0) })); words(g, during(s, 0.55, 1) > 0 ? 'row 1 minus row 2' : 'row 2 minus 2 times row 1', X, 164, { c: 'pink', o: during2(at, 1, 2) }); words(g, 'y is free', X, 164, { c: 'green', o: during2(at, 2, 3) });
      g.tex('\\vec p = (3, 0, 1)', [X, 178], { align: 'left', c: 'blue', o: at(3), size: 17 }); g.tex('\\vec s = (-2, 1, 0)', [X, 206], { align: 'left', c: 'green', o: at(4), size: 17 });
      const p = [3 - 2 * y, y, 1]; g.tex(`\\vec x = \\begin{pmatrix}3\\\\ 0\\\\ 1\\end{pmatrix} + y\\begin{pmatrix}-2\\\\ 1\\\\ 0\\end{pmatrix}`, [300, 192], { o: at(5), c: 'yellow' }); g.tex(`x + 2y + z = {${n1(p[0] + 2 * p[1] + p[2])}}`, [X, 244], { align: 'left', o: at(5) }); g.tex(`2x + 4y + 3z = {${n1(2 * p[0] + 4 * p[1] + 3 * p[2])}}`, [X, 270], { align: 'left', o: at(5) }); g.tex(`(${p.map(n1).join(', ')})`, [300, 256], { c: 'ink', o: at(5) });
    },
  },
  14.2: {
    title: 'Why two bases never differ in size', view: V,
    beats: [
      { say: 'Green and pink, $\\vec v_1$ and $\\vec v_2$, are a basis of the plane. Somebody claims a second basis with three arrows. Can that be?' },
      { say: 'Each of their arrows is some mix of green and pink. Write the amounts as the columns of a table.', move: 4 },
      { say: 'The table has three columns but only two rows. So at most two pivots, and at least one column without a pivot.' },
      { say: 'So some mix of the columns, not all amounts 0, gives $\\vec 0$. The same mix of the three arrows is then $\\vec 0$ as well: they close a loop.', move: 5 },
      { say: 'Three arrows here are always dependent, so they were no basis. In general: where $n$ vectors form a basis, $m$ vectors can only be independent if $m \\le n$.' },
      { say: 'Swap the roles and neither basis can be the larger one. So all bases of a space have the same size. That size is its dimension.' },
      { say: 'Turn the three arrows. The loop never fails to close. When does one side of it vanish?' },
    ],
    controls: [slider('a', 'first', 0, 360, 1, 20, deg), slider('b', 'second', 0, 360, 1, 110, deg)],
    draw(g, at, v) {
      const end = at(6), v1 = [1, 0.25], v2 = [-0.2, 0.9], w = [ray(mix(35, v.a, end), 1.9), ray(mix(130, v.b, end), 1.6), [1.6, -1.1]], tab = w.map((p) => amounts(p, v1, v2)), k0 = [area(w[1], w[2]), area(w[2], w[0]), area(w[0], w[1])], K = by(1, [0, 0]) && Math.max(...k0.map(Math.abs)) || 1, k = k0.map((x) => x / K), loop = Math.max(at(3), end), cs = ['yellow', 'blue', 'red'], pan = [0, 0, 262, 300], S = [0.4, 0.2];
      g.panel(pan, [-3.2, 3.2, -3.66, 3.66], () => { g.grid([v1[0], v2[0], v1[1], v2[1]], { c: 'faint', o: 0.9, n: 9 }); g.arrow(O, v1, { c: 'green', w: 5, upto: at(0), o: 1 - 0.6 * loop }); g.arrow(O, v2, { c: 'pink', w: 5, upto: at(0), o: 1 - 0.6 * loop });
        w.forEach((p, i) => g.arrow(O, p, { c: cs[i], w: 4, upto: at(0), o: 1 - 0.75 * loop })); let p = sub(O, by(0.3, S)); w.forEach((q, i) => { const e = add(p, by(k[i], q)); if (loop > i / 3) g.arrow(p, mix(p, e, during(loop, i / 3, (i + 1) / 3)), { c: cs[i], w: 4.5 }); p = e; }); }, false);
      sheet(g, [0, 1].map((i) => tab.map((c) => c[i])), 274, 70, { w: 38, t: 32, size: 14, o: at(1), each: (_, j) => ({ c: cs[j], o: during(at(1), j / 4, (j + 2) / 4) }) }); words(g, 'amount of green', 274, 52, { size: 12, c: 'green', o: at(1) }); words(g, 'amount of pink', 274, 146, { size: 12, c: 'pink', o: at(1) });
      words(g, '3 columns', 274, 182, { size: 13, o: at(2) }); words(g, 'at most 2 pivots', 274, 202, { size: 13, o: at(2) }); note(g, `(${k.map(n1).join(', ')})`, 274, 236, 112, { size: 14, c: 'yellow', o: loop }); words(g, 'closes the loop', 274, 258, { size: 13, o: loop }); note(g, 'm \\le n,\\ n \\le m', 14, 24, 120, { c: 'yellow', o: at(5) * (1 - end) }); note(g, 'm \\le n', 386, 24, 64, { align: 'right', c: 'yellow', o: at(4) * (1 - at(5)) });
    },
  },
  14.3: {
    title: 'A basis whose members are curves', view: [-2.6, 4.2, -1.6, 3.5],
    beats: [
      { say: 'The polynomials of degree at most 2 form a vector space. Here is one of its members: $p(x) = 1.5 - x + \\frac12x^2$.' },
      { say: 'It is built from three curves: $1$, $x$ and $x^2$. The amounts 1.5, $-1$ and 0.5 are its coordinates.', move: 5 },
      { say: 'Could a mix of the three be the zero function without all amounts being 0? No: a quadratic that isn’t 0 has at most two zeros, not all of them.' },
      { say: 'So $1, x, x^2$ are independent and reach everything of degree 2 or less. A basis, and the dimension is 3.' },
      { say: 'Shifted powers do as well: $1$, $x - 1$ and $(x - 1)^2$. The same curve now has the address $(1, 0, 0.5)$.', move: 4 },
      { say: 'The curve didn’t change, only its description. And one of the new coordinates is 0: a good basis fits the question.' },
      { say: 'Set the three amounts of $1$, $x$ and $x^2$. Can you make a curve that meets the axis three times?' },
    ],
    controls: [slider('a', 'of 1', -1, 3, 0.1, 1, n1), slider('b', 'of x', -2, 2, 0.1, 0.8, n1), slider('c', 'of x²', -1, 1, 0.1, -0.4, n1)],
    draw(g, at, v) {
      const end = at(6), A = mix(1.5, v.a, end), B = mix(-1, v.b, end), C = mix(0.5, v.c, end), p = (x) => A + B * x + C * x * x, s = at(4) * (1 - end), t = at(1), f = [(x) => A * during(t, 0, 0.3), (x) => A * during(t, 0, 0.3) + B * x * during(t, 0.3, 0.6), (x) => A * during(t, 0, 0.3) + B * x * during(t, 0.3, 0.6) + C * x * x * during(t, 0.6, 1)], h = 1;
      g.axes({ step: 1, o: 0.7, x: [-2.5, 4.1], y: [-1.5, 3.4] }); const cut = (F) => (x) => { const y = F(x); return y > 3.45 || y < -1.55 ? NaN : y; };
      g.plot(cut((x) => 1), -2.5, 4.1, { c: 'green', w: 1.8, o: 0.55 * t }); g.plot(cut((x) => x - s * h), -2.5, 4.1, { c: 'pink', w: 1.8, o: 0.55 * during(t, 0.3, 0.6) }); g.plot(cut((x) => (x - s * h) ** 2), -2.5, 4.1, { c: 'blue', w: 1.8, o: 0.55 * during(t, 0.6, 1) }); g.plot(cut(p), -2.5, 4.1, { c: 'yellow', w: 4, upto: at(0), o: t > 0 && t < 1 ? 0.35 : 1 }); if (t > 0 && t < 1) g.plot(cut(f[2]), -2.5, 4.1, { c: 'ink', w: 3 });
      const new1 = p(1), d1 = B + 2 * C; const ro = at(2) * (1 - Math.min(1, 3 * at(3))); if (ro > 0) { const q = (x) => 0.6 * (x + 1) * (x - 2.2); g.plot(cut(q), -2.5, 4.1, { c: 'red', w: 2.5, o: ro }); g.dot([-1, 0], { c: 'red', r: 6, o: ro }); g.dot([2.2, 0], { c: 'red', r: 6, o: ro }); }
      if (at(5) > 0 && end < 1) g.dot([1, new1], { c: 'ink', r: 6, o: at(5) * (1 - end) });
      note(g, s > 0.5 ? `p = ${n1(new1)} \\cdot 1 ${sg(d1)}\\,(x - 1) ${sg(C)}\\,(x - 1)^2` : `p = ${n1(A)} \\cdot 1 ${sg(B)}\\,x ${sg(C)}\\,x^2`, 386, 270, s > 0.5 ? 276 : end > 0 ? 218 : 196, { align: 'right', c: 'yellow', o: t }); note(g, '\\dim = 3', 14, 270, 74, { o: at(3) });
    },
  },
  15.2: {
    title: 'Four bases from one elimination', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Put $A$ beside $I$ and reduce. The right half records the row operations: call it $E$, so that $EA = R$ at every moment.' },
      { say: 'Clear down, clear up. Two pivots, one row of zeros. That single table now holds a basis of all four subspaces.', move: 6 },
      { say: 'Column space: the pivots sit in columns 1 and 3, so take columns 1 and 3 of the original $A$, not of $R$.', move: 3 },
      { say: 'Row space: the non-zero rows of $R$. Row operations only mix rows, so $A$ and $R$ have the same row space.', move: 3 },
      { say: 'Nullspace: column 2 is free. Set it to 1 and solve $R\\vec x = \\vec 0$: that gives $(-2, 1, 0)$.', move: 3 },
      { say: 'Left nullspace: the zero row of $R$ is a row of $E$ times $A$. That row, $(-1, -1, 1)$, is a mix of the rows of $A$ that gives 0.', move: 3 },
      { say: 'Step through the four. The sizes are $r$, $r$, $n - r$ and $m - r$: here 2, 2, 1 and 1.' },
    ],
    controls: [slider('k', 'which space', 1, 4, 1, 1)],
    draw(g, at, v) {
      const end = at(6), A = [[1, 2, 1], [2, 4, 3], [3, 6, 4]], M0 = A.map((w, i) => [...w, ...[0, 1, 2].map((j) => +(i === j))]), s = at(1), M = lower(lower(lower(lower(M0, 1, 0, 2, during(s, 0, 0.25)), 2, 0, 3, during(s, 0.25, 0.5)), 2, 1, 1, during(s, 0.5, 0.75)), 0, 1, 1, during(s, 0.75, 1)), k = end > 0.5 ? v.k : [2, 3, 4, 5].filter((i) => at(i) > 0).length, o = end > 0 ? Math.abs(2 * end - 1) : k ? at(k + 1) : 0;
      sheet(g, M, 34, 46, { w: 48, t: 34, size: 17, bar: 3, o: at(0), each: (i, j) => ({ fill: k === 2 && i < 2 && j < 3 ? 'pink' : k === 3 && j === 1 ? 'green' : k === 4 && i === 2 ? 'red' : null, c: s >= 1 && ((i === 0 && j === 0) || (i === 1 && j === 2)) ? 'yellow' : 'ink', deep: 0.3 * o }) });
      hud(g); g.tex(s >= 1 ? 'R' : 'A', [106, 28], { c: 'soft', o: at(0) }); g.tex(s >= 1 ? 'E' : s > 0 ? '' : 'I', [250, 28], { c: 'soft', o: at(0) });
      sheet(g, A, 34, 178, { w: 34, t: 30, size: 16, o: during(s, 0.6, 1), each: (_, j) => ({ fill: k === 1 && j !== 1 ? 'blue' : null, deep: 0.35 * o }) }); g.tex('A', [85, 284], { c: 'soft', o: during(s, 0.6, 1) });
      const T = [['column space', '(1, 2, 3),\\ (1, 3, 4)', 'blue', 'r = 2'], ['row space', '(1, 2, 0),\\ (0, 0, 1)', 'pink', 'r = 2'], ['nullspace', '(-2, 1, 0)', 'green', 'n - r = 1'], ['left nullspace', '(-1, -1, 1)', 'red', 'm - r = 1']][k - 1]; if (T) { g.text(T[0], [170, 190], { align: 'left', size: 17, c: T[2], o }); g.tex(T[1], [170, 220], { align: 'left', size: 18, o }); g.tex(T[3], [170, 250], { align: 'left', c: 'soft', o }); }
    },
  },
  16.2: {
    title: 'Why rows and columns agree on the rank', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Go through the columns of $A$ and keep only those that bring something new. Here two are kept: the column rank is 2.', move: 4 },
      { say: 'Every column of $A$ is a mix of the two that were kept. Write the amounts in a second table, $F$, one column for each column of $A$.', move: 4 },
      { say: 'So $A = CF$: the kept columns times their amounts. A table with 12 entries has become a short product, 2 wide.' },
      { say: 'Now read the same product by rows. Row 2 of $A$ is 2 of the first row of $F$ plus 1 of the second.', move: 4 },
      { say: 'Every row of $A$ is a mix of the two rows of $F$. So at most two rows are independent: row rank $\\le$ column rank.', move: 4 },
      { say: 'Nothing was special about $A$. Do the same with $A^{\\mathsf T}$ and you get the opposite inequality. So the two ranks are equal.' },
      { say: 'Step through the rows. The amounts are the rows of $C$. Which row of $A$ is the sum of the two rows of $F$?' },
    ],
    controls: [slider('i', 'row', 1, 3, 1, 1)],
    draw(g, at, v) {
      const end = at(6), A = [[1, 0, 2, 1], [2, 1, 5, 3], [1, 1, 3, 2]], C = [[1, 0], [2, 1], [1, 1]], F = [[1, 0, 2, 1], [0, 1, 1, 1]], W = 30, T = 32, rows = at(3) > 0, i = end > 0.5 ? v.i - 1 : at(4) > 0 && at(4) < 1 ? Math.min(2, Math.floor(at(4) * 2.99)) : at(4) >= 1 ? 2 : 1, ro = Math.max(at(3), 0), dp = 0.28 * (end > 0 ? Math.abs(2 * end - 1) : 1);
      sheet(g, A, 24, 70, { w: W, t: T, size: 17, o: at(0), each: (a, j) => ({ c: rows ? 'ink' : j === 0 ? 'green' : j === 1 ? 'pink' : 'soft', fill: rows ? (a === i ? 'yellow' : null) : j < 2 && at(0) > (j + 1) / 3 ? (j ? 'pink' : 'green') : null, deep: dp }) });
      hud(g); g.tex('A', [84, 50], { c: 'soft', o: at(0) }); g.tex('=', [160, 118], { o: at(1) }); g.tex('C', [208, 50], { c: 'soft', o: at(1) }); g.tex('F', [316, 50], { c: 'soft', o: at(1) });
      sheet(g, C, 178, 70, { w: W, t: T, size: 17, o: at(1), each: (a, j) => ({ c: j ? 'pink' : 'green', fill: rows && a === i ? 'yellow' : null, deep: dp }) }); sheet(g, F, 256, 86, { w: W, t: T, size: 17, o: at(1), each: (a, j) => ({ c: a ? 'pink' : 'green', o: during(at(1), 0.15 * j, 0.15 * j + 0.5) }) });
      g.tex('(2, 5, 3) = 2\\,(1, 2, 1) + 1\\,(0, 1, 1)', [200, 214], { o: at(1) * (1 - ro) }); g.tex(`(${A[i].join(', ')}) = ${C[i][0]}\\,(${F[0].join(', ')}) + ${C[i][1]}\\,(${F[1].join(', ')})`, [200, 214], { size: 15, c: 'yellow', o: ro }); g.tex('3 \\times 4 = (3 \\times 2)(2 \\times 4)', [200, 254], { c: 'soft', o: at(2) * (1 - Math.min(1, 3 * at(4))) }); g.tex('\\text{row rank} \\le \\text{column rank}', [200, 250], { o: at(4) * (1 - Math.min(1, 3 * at(5))) }); g.tex('\\text{row rank} = \\text{column rank} = 2', [200, 250], { c: 'yellow', o: at(5) });
    },
  },
  17.2: {
    title: 'The nullspace is square to the rows', view: [-2.6, 2.6, -1.85, 2.05],
    beats: [
      { say: 'Write out $A\\vec x = \\vec 0$ row by row: $\\vec r_1 \\cdot \\vec x = 0$ and $\\vec r_2 \\cdot \\vec x = 0$. Each entry of $A\\vec x$ is a dot product with a row.' },
      { say: 'The first condition says $\\vec x$ is square to $\\vec r_1$. In space that leaves a whole plane.', move: 4 },
      { say: 'The second leaves another plane. The nullspace is where the two meet: here a line.', move: 4 },
      { say: 'Square to both rows means square to every mix of them, because $(a\\vec r_1 + b\\vec r_2) \\cdot \\vec x = a \\cdot 0 + b \\cdot 0$. The mixes are the row space.', move: 5 },
      { say: 'So the nullspace is exactly what is perpendicular to the row space, its orthogonal complement. Here $2 + 1 = 3$ dimensions, and that is no accident.' },
      { say: 'Any vector of space splits into a part in the plane and a part on the line, in one way. That is why the dimensions must add up.', move: 4 },
      { say: 'Turn the second row towards the first, and turn the view. What happens to the two spaces when the rows line up?' },
    ],
    controls: [slider('a', 'angle between rows', 0, 120, 1, 60, deg), slider('t', 'view', 0, 90, 1, 30, deg)],
    draw(g, at, v) {
      const end = at(6), ang = (mix(70, v.a, end) * Math.PI) / 180, T = mix(28, v.t, end), G = space(g, T, 0.36), r1 = [1.25, 0, 0], r2 = [1.15 * Math.cos(ang), 1.15 * Math.sin(ang), 0], flat = Math.sin(ang) < 0.02, u2 = unit3([-r2[1], r2[0], 0]), pl = 1 - Math.min(1, 2 * at(3));
      G.sheet([0, 1.3, 0], [0, 0, 1.3], { c: 'green', o: at(1) * pl, fill: 0.12 }); G.sheet(by3(1.3, u2), [0, 0, 1.3], { c: 'pink', o: at(2) * pl, fill: 0.12 });
      const o3 = Math.max(at(3), end); if (flat) { G.line([[-1.5, 0, 0], [1.5, 0, 0]], { c: 'yellow', w: 3, o: o3 }); G.sheet([0, 1.3, 0], [0, 0, 1.3], { c: 'blue', o: o3, fill: 0.2 }); } else { G.sheet([1.4, 0, 0], [0, 1.4, 0], { c: 'yellow', o: o3, fill: 0.16 }); G.line([[0, 0, -1.4], [0, 0, 1.4]], { c: 'blue', w: 4, upto: Math.max(at(2), o3), o: at(2) }); }
      G.arrow(Z, r1, { c: 'green', w: 5, upto: at(0) }); G.arrow(Z, r2, { c: 'pink', w: 5, upto: at(0) }); if (o3 > 0 && !flat) { const q = 0.17; G.line([[q, 0, 0], [q, 0, q], [0, 0, q]], { c: 'ink', w: 1.5, o: o3 }); }
      const s = at(5) * (1 - end); if (s > 0) { const x = [1.2, -0.6, 1.05]; G.arrow(Z, x, { c: 'ink', w: 4, o: s }); G.arrow(Z, [x[0], x[1], 0], { c: 'yellow', w: 4, upto: during(s, 0.3, 0.7) }); G.line([[x[0], x[1], 0], x], { c: 'blue', w: 2.5, dash: true, o: during(s, 0.6, 1) }); G.line([[0, 0, x[2]], x], { c: 'soft', w: 1.5, dash: true, o: during(s, 0.6, 1) }); }
      words(g, flat ? 'row space: a line' : 'row space: a plane', 14, 22, { c: 'yellow', o: o3 }); words(g, flat ? 'nullspace: a plane' : 'nullspace: a line', 386, 22, { align: 'right', c: 'blue', o: at(2) }); note(g, flat ? '1 + 2 = 3' : '2 + 1 = 3', 14, 280, 90, { o: at(4) });
    },
  },
  18.2: {
    title: 'Straight down onto a plane', view: [-2.6, 2.6, -1.45, 2.45],
    beats: [
      { say: 'Two columns, $\\vec a_1$ and $\\vec a_2$, span a plane in space. The target $\\vec b$ hovers above it. Which point of the plane is nearest?' },
      { say: 'The one straight below: $\\vec p$. The error $\\vec e = \\vec b - \\vec p$ stands square on the plane, so it is square to both columns.', move: 4 },
      { say: 'Write $\\vec p = x_1\\vec a_1 + x_2\\vec a_2 = A\\hat x$. The two right angles are $\\vec a_1 \\cdot (\\vec b - A\\hat x) = 0$ and $\\vec a_2 \\cdot (\\vec b - A\\hat x) = 0$.', move: 4 },
      { say: 'Stack them: $A^{\\mathsf T}(\\vec b - A\\hat x) = \\vec 0$, or $A^{\\mathsf T}A\\hat x = A^{\\mathsf T}\\vec b$. Three equations with no solution became two that have one.' },
      { say: 'Why nearest? From any other point $\\vec q$ of the plane, the line to $\\vec b$ is the long side of a right-angled triangle.', move: 4 },
      { say: 'Can the two equations fail? If $A^{\\mathsf T}A\\vec x = \\vec 0$ then $\\|A\\vec x\\|^2 = \\vec x^{\\mathsf T}A^{\\mathsf T}A\\vec x = 0$, so $A\\vec x = \\vec 0$. With independent columns that means $\\vec x = \\vec 0$.' },
      { say: 'Turn $\\vec a_2$ onto $\\vec a_1$ and the plane shrinks to a line. A nearest point still exists, but many pairs of weights reach it.', move: 5 },
      { say: 'Choose the weights. Make the error as short as you can, and check that both dot products are 0 there.' },
    ],
    controls: [slider('x', '$x_1$', -1, 2, 0.05, 0.3, n2), slider('y', '$x_2$', -1, 2, 0.05, 1.2, n2), slider('t', 'view', 0, 90, 1, 30, deg)],
    draw(g, at, v) {
      const end = at(7), bad = at(6) * (1 - end), G = space(g, mix(25, v.t, end), 0.4), a1 = [1.25, 0, 0], full = [0.3, 1.2, 0], a2 = mix(full, [0.8, 0, 0], bad), b = [1.05, 0.9, 1.45], best = [1.05, mix(0.9, 0, bad), 0], x2 = bad > 0 ? 0.75 * (1 - bad) : 0.75, w0 = [(1.05 - 0.3 * 0.75) / 1.25, 0.75], w = mix(w0, [v.x, v.y], end), p = end > 0 ? add3(by3(w[0], a1), by3(w[1], full)) : best, e = add3(b, by3(-1, p)), far = [-0.7, -0.4, 0];
      if (bad < 0.98) G.sheet([1.7, 0, 0], [0, 1.55 * (1 - bad), 0], { c: 'yellow', o: at(0), p: [0.15, 0.15 * (1 - bad), 0], fill: 0.14, n: 3 }); else G.line([[-1.6, 0, 0], [1.9, 0, 0]], { c: 'yellow', w: 3 });
      G.arrow(Z, a1, { c: 'green', w: 5, upto: at(0) }); G.arrow(Z, a2, { c: 'pink', w: 5, upto: at(0) }); G.arrow(Z, b, { c: 'blue', w: 4, upto: at(0) }); G.tex('\\vec b', b, { c: 'blue', dx: -16, dy: -4, o: at(0) });
      const s = at(1); G.line([b, p], { c: 'red', w: 3.5, upto: s, o: s }); G.dot(p, { c: 'yellow', r: 7, o: during(s, 0.7, 1) }); if (end < 0.5 && bad === 0) { const q = 0.18; G.line([add3(p, [-q, 0, 0]), add3(p, [-q, 0, q]), add3(p, [0, 0, q])], { c: 'ink', w: 1.5, o: s }); G.line([add3(p, [0, -q, 0]), add3(p, [0, -q, q]), add3(p, [0, 0, q])], { c: 'ink', w: 1.5, o: s }); }
      const m = at(2), mid = by3(w[0], a1); if (m > 0 && bad < 0.05) { G.arrow(Z, mid, { c: 'green', w: 2.5, upto: during(m, 0, 0.5), o: 0.9 }); if (m > 0.5) G.arrow(mid, add3(mid, by3(w[1] * during(m, 0.5, 1), full)), { c: 'pink', w: 2.5, o: 0.9 }); }
      const f = during2(at, 4, 5); G.dot(far, { c: 'ink', r: 5, o: f }); G.line([far, b], { c: 'ink', w: 2, upto: at(4), o: f }); G.line([far, p], { c: 'soft', w: 2, dash: true, o: f }); G.tex('\\vec q', far, { dx: -12, dy: 8, o: f });
      note(g, 'A^{\\mathsf T}A\\hat x = A^{\\mathsf T}\\vec b', 14, 24, 130, { c: 'yellow', o: at(3) }); const d1 = dot3(a1, e), d2 = dot3(end > 0 ? full : a2, e), z0 = (x) => n2(Math.abs(x) < 0.005 ? 0 : x); note(g, `\\vec a_1 \\cdot \\vec e = {${z0(d1)}}`, 386, 24, 120, { align: 'right', c: 'green', o: m }); note(g, `\\vec a_2 \\cdot \\vec e = {${z0(d2)}}`, 386, 48, 120, { align: 'right', c: 'pink', o: m }); note(g, `\\|\\vec e\\| = ${n2(Math.hypot(...e))}`, 386, 280, 100, { align: 'right', c: 'red', o: end });
      note(g, '\\|A\\vec x\\|^2 = \\vec x^{\\mathsf T}(A^{\\mathsf T}A\\vec x) = 0', 14, 280, 210, { o: during2(at, 5, 6) });
    },
  },
  19.2: {
    title: 'How much does the line explain?', view: [-2.9, 4.9, -1.1, 4.75],
    beats: [
      { say: 'Before fitting anything, the best single guess for these values is their mean. The squares show how wrong it is: the total variation.', move: 4 },
      { say: 'Now let the least-squares line do the guessing. The squares on the misses are much smaller.', move: 4 },
      { say: 'Compare the areas. Whatever fraction is left is unexplained, and the rest is $R^2 = 1 - \\frac{\\text{left over}}{\\text{total}}$.', move: 3 },
      { say: 'It lies between 0 and 1 because of a right angle. The misses are perpendicular to what the line adds, so by Pythagoras the squares add up.' },
      { say: 'A line that is no better than the mean has $R^2 = 0$. A line through every point has $R^2 = 1$.', move: 5 },
      { say: 'It is not a proof that a line is right. These points lie on a curve: $R^2$ is high, but the misses go down, up, down. Always look at them.', move: 4 },
      { say: 'Turn the line about the middle point. Any slope but the best one explains less. Can $R^2$ go below 0?' },
    ],
    controls: [slider('d', 'slope', -0.6, 1.6, 0.02, 0.3, n2)],
    draw(g, at, v) {
      const end = at(6), cv = at(5) * (1 - end), pts = PTS.map(([x, y], i) => [x, mix(y, 0.35 + 0.17 * (x + 2) ** 2 + 0.1, cv)]), m = sum(pts.map((p) => p[1])) / 5, bst = sum(pts.map((p) => p[0] * (p[1] - m))) / 10, wig = at(4) * (1 - at(5)), d = mix(bst * at(1) * (1 - Math.sin(Math.PI * wig)), v.d, end), f = (x) => m + d * x, SST = sum(pts.map((p) => (p[1] - m) ** 2)), SSE = sum(pts.map((p) => (p[1] - f(p[0])) ** 2));
      g.axes({ step: 1, o: 0.6, x: [-2.8, 2.7], y: [-0.6, 4.6] }); g.line([[-2.7, m], [2.6, m]], { c: 'soft', w: 2, dash: true, o: at(0) }); g.plot(f, -2.7, 2.6, { c: 'yellow', w: 3.5, o: at(1) });
      pts.forEach(([x, y]) => { const sq = (h, c, o) => { const s = y - h, w = x > 1.5 ? -Math.abs(s) : Math.abs(s); if (Math.abs(s) > 0.01) g.poly([[x, y], [x + w, y], [x + w, h], [x, h]], { c, fill: 0.25, w: 1.2, o }); }; sq(m, 'blue', at(0) * (1 - at(1)) * 0.9); sq(f(x), 'red', at(1)); g.dot([x, y], { c: 'ink', r: 6 }); });
      const k = 0.42, X = 3.5, o = at(2); g.rect(X, 0, 0.5, SST * k, { c: 'blue', fill: 0.5, w: 0, o }); g.rect(X + 0.6, 0, 0.5, Math.min(SSE * k, 4.2), { c: 'red', fill: 0.6, w: 0, o }); g.text('total', [X + 0.25, 0], { dy: 12, size: 12, c: 'blue', o }); g.text('left', [X + 0.9, 0], { dy: 12, size: 12, c: 'red', o });
      note(g, `R^2 = {${n2(1 - SSE / SST)}}`, 386, 22, 100, { align: 'right', c: 'yellow', o }); note(g, '\\text{total} = \\text{explained} + \\text{left}', 14, 22, 210, { size: 15, o: during2(at, 3, 4) });
    },
  },
  19.3: {
    title: 'Fitting a curve is still linear', view: [-2.9, 2.9, -1.2, 3.15],
    beats: [
      { say: 'Five measurements that clearly bend. The best straight line misses in a pattern.' },
      { say: 'So allow $y = c + dt + et^2$. The table gets a third column: next to the 1s and the $t$s stand the squares.', move: 4 },
      { say: 'Each column is a shape: a flat line, a slope, a bowl. Fitting asks how much of each to take.', move: 5 },
      { say: 'The curve is not straight, but the unknowns $c$, $d$, $e$ appear only as weights of columns. So nothing changes: $A^{\\mathsf T}A\\hat x = A^{\\mathsf T}\\vec y$.' },
      { say: 'The errors of the best parabola are perpendicular to all three columns: they add to 0, also when weighted by $t$ and by $t^2$.', move: 4 },
      { say: 'Any fixed shapes would do, such as $\\sin t$. But $y = e^{bt}$ would not: there the unknown is inside the shape.' },
      { say: 'Find the best parabola by hand. The three sums have to reach 0 together.' },
    ],
    controls: [slider('c', '$c$', -1, 2, 0.05, 1, n2), slider('d', '$d$', -1, 1, 0.05, 0, n2), slider('e', '$e$', -0.5, 1, 0.05, 0.2, n2)],
    draw(g, at, v) {
      const end = at(6), P = [[-2, 2.45], [-1, 0.75], [0, -0.1], [1, 0.9], [2, 2.4]].map(([x, y]) => [x, y]), y = P.map((p) => p[1]), S = (f) => sum(P.map(([t, q]) => f(t) * q)), s0 = S(() => 1), s1 = S((t) => t), s2 = S((t) => t * t), e0 = (s2 - 2 * s0) / 14, c0 = (s0 - 10 * e0) / 5, d0 = s1 / 10, par = at(3) > 0 ? 1 : at(2), c = mix(mix(s0 / 5, c0, par), v.c, end), d = mix(d0, v.d, end), e = mix(e0 * par, v.e, end), f = (t) => c + d * t + e * t * t, r = P.map(([t, q]) => q - f(t));
      g.axes({ step: 1, o: 0.6, x: [-2.7, 2.7], y: [-0.9, 1.1] }); const shp = during2(at, 2, 3); g.plot(() => c0, -2.5, 2.5, { c: 'green', w: 2, o: shp }); g.plot((t) => d0 * t, -2.5, 2.5, { c: 'pink', w: 2, o: shp * during(at(2), 0.25, 0.6) }); g.plot((t) => e0 * t * t, -2.1, 2.1, { c: 'blue', w: 2, o: shp * during(at(2), 0.5, 1) });
      g.plot((t) => (f(t) > 3.1 || f(t) < -1.1 ? NaN : f(t)), -2.6, 2.6, { c: 'yellow', w: 3.5, o: at(0) }); P.forEach(([t, q]) => { g.line([[t, q], [t, f(t)]], { c: 'red', w: 3, o: at(0) }); g.dot([t, q], { c: 'ink', r: 6 }); });
      const tb = during2(at, 1, 2); if (tb > 0) sheet(g, P.map(([t]) => [1, t, t * t]), 150, 18, { w: 34, t: 22, size: 13, o: tb, each: (_, j) => ({ c: ['green', 'pink', 'blue'][j], o: j === 2 ? during(at(1), 0.4, 1) : 1 }) });
      const q = Math.max(at(4), end), z = (x) => n2(Math.abs(x) < 0.005 ? 0 : x); [['\\textstyle\\sum e', () => 1, 'green'], ['\\textstyle\\sum te', (t) => t, 'pink'], ['\\textstyle\\sum t^2e', (t) => t * t, 'blue']].forEach(([s, h, col], i) => note(g, `${s} = {${z(sum(P.map(([t], j) => h(t) * r[j])))}}`, 200, 24 + 24 * i, 126, { align: 'center', c: col, size: 15, o: q * (1 - (end > 0 ? 0 : at(5))) }));
      const nl = at(5) * (1 - end); note(g, 'c + d\\sin t:\\ \\text{linear}', 200, 26, 150, { align: 'center', c: 'green', size: 15, o: nl }); note(g, 'ce^{bt}:\\ \\text{not linear in } b', 200, 52, 170, { align: 'center', c: 'red', size: 15, o: nl });
    },
  },
  19.4: {
    title: 'The same equations from calculus', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Another road to the best line. Each pair $(c, d)$ is a line, so it is one point of this map. The rings show its total squared error $E$.', move: 4 },
      { say: 'Move only $c$. The error runs through a parabola, and its slope is 0 where $\\sum(y_i - c - dt_i) = 0$: the errors add to 0.', move: 5 },
      { say: 'Move only $d$. Now the slope is 0 where $\\sum t_i(y_i - c - dt_i) = 0$: the errors weighted by $t$ add to 0.', move: 5 },
      { say: 'At the bottom both slopes are 0. Those two conditions say that the error is perpendicular to the column of 1s and to the column of $t$s.' },
      { say: 'So calculus and geometry give the same normal equations. Squares are what makes this work: slopes of squares are linear, so the equations are too.', move: 5 },
      { say: 'If all measurements were taken at the same $t$, the columns would be parallel. The bowl would be a trough with a whole line of bottoms.', move: 5 },
      { say: 'Move the point on the map and watch the line on the right. Where do both sums vanish?' },
    ],
    controls: [slider('c', '$c$', 0, 3.6, 0.05, 1, n2), slider('d', '$d$', -0.6, 2, 0.05, 1.4, n2)],
    draw(g, at, v) {
      const end = at(6), tr = at(5) * (1 - end), pts = PTS.map(([t, y]) => [mix(t, 1, tr), y]), n = 5, st = sum(pts.map((p) => p[0])), stt = sum(pts.map((p) => p[0] ** 2)), sy = sum(pts.map((p) => p[1])), sty = sum(pts.map((p) => p[0] * p[1])), D = n * stt - st * st, c1 = 1.8, d1 = 0.66, cB = 1.8, dB = tr > 0 ? mix(0.66, 0, tr) : 0.66, bc = tr > 0 ? sy / n - (st / n) * dB : cB;
      const tour = Math.sin(2 * Math.PI * at(4)), pc = mix(mix(3.2, bc, at(1)) + 0.8 * tour, v.c, end), pd = mix(mix(1.5, dB, at(2)) + 0.8 * tour * Math.cos(Math.PI * at(4)), v.d, end), map = [14, 30, 220, 240], vw = [-0.2, 3.8, -0.8, 2.1], M = [n, st, st, stt], tr0 = (M[0] + M[3]) / 2, df = Math.hypot((M[0] - M[3]) / 2, M[1]), l1 = tr0 + df, l2 = Math.max(tr0 - df, 0.02), th = 0.5 * Math.atan2(2 * M[1], M[0] - M[3]), ax = [Math.cos(th), Math.sin(th)], ay = [-ax[1], ax[0]];
      g.panel(map, vw, () => { g.rect(-0.2, -0.8, 4, 2.9, { c: 'faint', w: 1.5, fill: 0.15 }); for (const h of [0.6, 2, 4.5, 8, 13, 19]) g.line(Array.from({ length: 73 }, (_, i) => { const a = (i * Math.PI) / 36, u = Math.sqrt(h / l1) * Math.cos(a), w = Math.sqrt(h / l2) * Math.sin(a); return [bc + u * ax[0] + w * ay[0], dB + u * ax[1] + w * ay[1]]; }), { c: 'blue', w: 1.5, o: 0.7 * at(0) }); g.dot([bc, dB], { c: 'soft', r: 3, o: at(0) });
        g.line([[-0.2, pd], [3.8, pd]], { c: 'green', w: 1.5, dash: true, o: during2(at, 1, 2) }); g.line([[pc, -0.8], [pc, 2.1]], { c: 'pink', w: 1.5, dash: true, o: during2(at, 2, 3) }); if (tr > 0) g.line([[bc - 5 * ay[0], dB - 5 * ay[1]], [bc + 5 * ay[0], dB + 5 * ay[1]]], { c: 'red', w: 2.5, o: tr }); g.dot([pc, pd], { c: 'yellow', r: 8, o: at(0) }); }, true);
      g.panel([246, 30, 142, 150], [-2.6, 2.6, -1, 4.6], () => { g.axes({ step: 0, o: 0.6 }); g.line([[-2.6, pc - 2.6 * pd], [2.6, pc + 2.6 * pd]], { c: 'yellow', w: 3, o: at(0) }); pts.forEach(([t, y]) => { g.line([[t, y], [t, pc + pd * t]], { c: 'red', w: 2, o: at(0) }); g.dot([t, y], { c: 'ink', r: 4 }); }); }, true);
      hud(g); g.tex('c', [226, 282], { c: 'soft' }); g.tex('d', [22, 18], { c: 'soft' }); const e = pts.map(([t, y]) => y - pc - pd * t), z = (x) => n2(Math.abs(x) < 0.005 ? 0 : x); note(g, `E = ${n2(sum(e.map((x) => x * x)))}`, 250, 200, 110, { size: 15, c: 'blue', o: at(0) }); note(g, `\\textstyle\\sum e_i = {${z(sum(e))}}`, 250, 228, 130, { size: 15, c: 'green', o: at(1) }); note(g, `\\textstyle\\sum t_ie_i = {${z(sum(e.map((x, i) => x * pts[i][0])))}}`, 250, 256, 130, { size: 15, c: 'pink', o: at(2) }); void [sty, D, c1, d1, clamp];
    },
  },
  20.2: {
    title: 'Three arrows made square', view: [-2.5, 2.6, -1.35, 2.45],
    beats: [
      { say: 'Three independent arrows in space, leaning on one another. We want a perpendicular set that reaches the same things in the same order.' },
      { say: 'Keep the first direction. From the second, take away its shadow on the first. What is left is square to it.', move: 5 },
      { say: 'The third has two shadows, one on each of the finished directions. Together they are its shadow on the plane.', move: 4 },
      { say: 'Take both away. What is left stands straight up from the plane, square to everything before it.', move: 4 },
      { say: 'Scale all three to length 1. These are $\\vec q_1, \\vec q_2, \\vec q_3$, the columns of $Q$.', move: 4 },
      { say: 'Now go back: $\\vec a_1$ needs only $\\vec q_1$, $\\vec a_2$ needs two, $\\vec a_3$ all three. That is why $R$ is upper triangular in $A = QR$.', move: 3 },
      { say: 'Tilt the third arrow and turn the view. When does the last step have nothing left to scale?' },
    ],
    controls: [slider('z', 'height of a₃', 0, 1.6, 0.05, 0.9, n2), slider('t', 'view', 0, 90, 1, 30, deg)],
    draw(g, at, v) {
      const end = at(6), G = space(g, mix(50, v.t, end), 0.36), a1 = [1.6, 0, 0], a2 = [0.75, 1.3, 0], a3 = [0.7, 0.8, mix(1.5, v.z, end)], z = a3[2], v2 = [0, 1.3, 0], v3 = [0, 0, z], done = at(4) > 0, u = at(4), b2 = mix(a2, v2, during(at(1), 0.4, 1)), b3 = mix(a3, v3, at(3));
      G.sheet([1.5, 0, 0], [0, 1.4, 0], { p: [0.2, 0.2, 0], c: 'yellow', o: at(1), fill: 0.1 }); const gh = Math.max(at(1), 0.0); G.arrow(Z, a2, { c: 'pink', w: 2, o: 0.45 * gh }); G.arrow(Z, a3, { c: 'blue', w: 2, o: 0.45 * Math.max(at(3), 0) });
      G.line([a2, [a2[0], 0, 0]], { c: 'pink', dash: true, w: 1.5, o: during2(at, 1, 2) }); G.line([Z, [a2[0], 0, 0]], { c: 'pink', w: 7, o: 0.4 * during2(at, 1, 2) }); const s = during2(at, 2, 4); G.line([a3, [a3[0], a3[1], 0]], { c: 'blue', dash: true, w: 1.5, o: s }); G.arrow(Z, [a3[0], 0, 0], { c: 'blue', w: 4, upto: during(at(2), 0.3, 0.6), o: 0.7 * s }); G.arrow([a3[0], 0, 0], [a3[0], a3[1], 0], { c: 'blue', w: 4, upto: during(at(2), 0.6, 1), o: 0.7 * s });
      const f = (p, q) => (done ? mix(p, q, u) : p); G.arrow(Z, f(a1, [1, 0, 0]), { c: 'green', w: 5, upto: at(0) }); G.arrow(Z, f(b2, [0, 1, 0]), { c: 'pink', w: 5, upto: at(0) }); if (z > 0.02) G.arrow(Z, f(b3, [0, 0, 1]), { c: 'blue', w: 5, upto: at(0) });
      const R = [[1.6, 0.75, 0.7], [0, 1.3, 0.8], [0, 0, z]], o = at(5); if (o > 0) { sheet(g, R.map((w) => w.map((x) => n2(x).replace(/0$/, '').replace(/\.0$/, ''))), 288, 14, { w: 34, t: 24, size: 13, o, each: (i, j) => ({ c: ['green', 'pink', 'blue'][j], o: i > j ? 0.35 : 1 }) }); note(g, 'R =', 278, 50, 40, { align: 'right', o }); }
      words(g, 'nothing left: the arrows are dependent', 14, 284, { c: 'red', o: end * (z < 0.02 ? 1 : 0) });
    },
  },
  20.3: {
    title: 'Least squares once the axes are square', view: V,
    beats: [
      { say: 'Look straight down on the plane of the columns $\\vec a_1$ and $\\vec a_2$. The dot is $\\vec p$, the nearest point to $\\vec b$. We want the weights that reach it.' },
      { say: 'With slanted columns each shadow contains some of the other. That is why the normal equations are tangled together.', move: 4 },
      { say: 'Use the square pair $\\vec q_1, \\vec q_2$ from Gram-Schmidt instead. The shadows of $\\vec b$ on them, $Q^{\\mathsf T}\\vec b$, are the coordinates of $\\vec p$.', move: 4 },
      { say: 'The columns are written in the same pair: that is $R$. So we need $R\\hat x = Q^{\\mathsf T}\\vec b$, and $R$ is triangular.' },
      { say: 'Only $\\vec a_2$ has any $\\vec q_2$ in it. So the second shadow alone fixes $x_2$.', move: 4 },
      { say: 'Then $\\vec a_1$ makes up what is missing along $\\vec q_1$, and that is $x_1$. Back substitution, with no $A^{\\mathsf T}A$ to form.', move: 4 },
      { say: 'Drag $\\vec p$ and the second column. When do small changes of $\\vec p$ change the weights a lot?' },
    ],
    state: { p: [3, 2], b: [1.2, 1] }, drag: [grab('p', [-3.8, 3.8, -2.6, 2.6]), grab('b', [-2, 2.6, 0.3, 2])],
    draw(g, at, v) {
      const end = at(6), a1 = [1.6, 0], a2 = v.b, p = v.p, x2 = p[1] / a2[1], x1 = (p[0] - x2 * a2[0]) / 1.6, sq = Math.max(at(2), 0);
      g.grid(undefined, { c: 'faint', o: 0.5 }); const sh = during2(at, 1, 2), u2 = by(dot(p, a2) / dot(a2, a2), a2); g.line([p, [p[0], 0]], { c: 'green', w: 1.5, dash: true, o: sh }); g.line([p, u2], { c: 'pink', w: 1.5, dash: true, o: sh }); g.line([O, [p[0], 0]], { c: 'green', w: 7, o: 0.4 * sh }); g.line([O, u2], { c: 'pink', w: 7, o: 0.4 * sh });
      g.line([p, [p[0], 0]], { c: 'soft', dash: true, w: 1.5, o: sq }); g.line([p, [0, p[1]]], { c: 'soft', dash: true, w: 1.5, o: sq }); g.line([O, [p[0], 0]], { c: 'blue', w: 7, o: 0.45 * sq }); g.line([O, [0, p[1]]], { c: 'blue', w: 7, o: 0.45 * sq });
      const m = by(x2, a2), s4 = at(4), s5 = at(5); g.arrow(O, m, { c: 'pink', w: 3, upto: s4 }); g.line([m, [0, m[1]]], { c: 'soft', w: 1, dash: true, o: s4 }); if (s5 > 0) g.arrow(m, mix(m, p, s5), { c: 'green', w: 3 });
      g.arrow(O, a1, { c: 'green', w: 5, upto: at(0) }); g.arrow(O, a2, { c: 'pink', w: 5, upto: at(0) }); g.arrow(O, [1, 0], { c: 'ink', w: 3, o: sq }); g.arrow(O, [0, 1], { c: 'ink', w: 3, o: sq }); g.dot(p, { c: 'yellow', r: 8, o: at(0) }); grip(g, a2, end, 'pink');
      const f = (x) => String(Math.round(x * 10) / 10); note(g, `\\begin{pmatrix}1.6 & ${f(a2[0])}\\\\ 0 & ${f(a2[1])}\\end{pmatrix}\\hat x = \\begin{pmatrix}${f(p[0])}\\\\ ${f(p[1])}\\end{pmatrix}`, 14, 268, 190, { t: 46, size: 15, o: at(3) }); note(g, `x_2 = {${n2(x2)}}`, 386, 280, 100, { align: 'right', c: 'pink', o: s4 }); note(g, `x_1 = {${n2(x1)}}`, 386, 254, 100, { align: 'right', c: 'green', o: s5 }); note(g, 'Q^{\\mathsf T}\\vec b', 14, 24, 60, { c: 'blue', o: sq });
    },
  },
};
void [cross3, through];
