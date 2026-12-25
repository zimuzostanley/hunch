// Fourth pass, part one: ideas from the boxes and applications of chapters 3 to 27 that had no lesson of their own.
import { O, RAD, V, add, ap, by, dot, during, len, mix, mm, n1, n2, note, ray, rot, seeded, slider, sub, through } from './lib.js';
import { hud } from './lib.js';
import { by3, sheet, space, words } from './kit3.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const P = [0, 400, 300, 0], list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (v) => v.reduce((a, b) => a + b, 0);
/** Solve a small system by elimination with row swaps. */
export const solve = (A, b) => { const M = A.map((w, i) => [...w, b[i]]), n = M.length; for (let c = 0; c < n; c++) { let p = c; for (let i = c; i < n; i++) if (Math.abs(M[i][c]) > Math.abs(M[p][c])) p = i; [M[c], M[p]] = [M[p], M[c]]; for (let i = 0; i < n; i++) if (i !== c) { const f = M[i][c] / M[c][c]; for (let j = c; j <= n; j++) M[i][j] -= f * M[c][j]; } } return M.map((w, i) => w[n] / w[i]); };
/** Weights of the best polynomial of degree d, with weights w on the points. */
const fit = (xs, ys, d, w = xs.map(() => 1)) => solve(list(d + 1, (i) => list(d + 1, (j) => sum(xs.map((x, k) => w[k] * x ** (i + j))) + (i === j ? 1e-10 : 0))), list(d + 1, (i) => sum(xs.map((x, k) => w[k] * ys[k] * x ** i))));
/** Between two whole degrees, a blend of the two curves. */
const blend = (xs, ys, d) => { const a = fit(xs, ys, Math.floor(d)), b = fit(xs, ys, Math.ceil(d)); return b.map((x, i) => mix(a[i] ?? 0, x, d - Math.floor(d))); };
const val = (c, x) => c.reduceRight((s, a) => s * x + a, 0);
/** Points of a round cloud, the same every time. */
export const cloud = (n, seed = 5) => { const r = seeded(seed), g = () => Math.sqrt(-2 * Math.log(1 - 0.97 * r())) * Math.cos(2 * Math.PI * r()); return list(n, () => [g(), g()]); };
const FLAG = [[0.4, 0.3], [0.4, 2.3], [1.7, 2.3], [1.7, 1.9], [0.8, 1.9], [0.8, 1.5], [1.4, 1.5], [1.4, 1.1], [0.8, 1.1], [0.8, 0.3]];
const TX = [-0.95, -0.7, -0.4, -0.05, 0.25, 0.6, 0.9], TY = [0.75, -0.1, 0.05, -0.35, 0.1, 0.3, 1.05], NX = [-0.83, -0.55, -0.22, 0.1, 0.42, 0.75], NY = [0.42, 0.02, -0.25, -0.12, 0.02, 0.62];
const WILD = [[-3.6, -1.6], [-2.6, -1.5], [-1.6, -0.6], [-0.6, -0.5], [0.4, 0.2], [1.4, 0.3], [2.4, 1.2]];
const absLine = (pts) => { let w = pts.map(() => 1), c = [0, 0]; for (let i = 0; i < 60; i++) { c = fit(pts.map((p) => p[0]), pts.map((p) => p[1]), 1, w); w = pts.map((p) => 1 / Math.max(1e-4, Math.abs(p[1] - val(c, p[0])))); } return c; };
/** Two lists of 9 numbers, centred, of length 1 and perpendicular. */
const PAIR = (() => { const r = seeded(11), a = list(9, () => r() - 0.5), b = list(9, () => r() - 0.5), c = (v) => { const m = sum(v) / 9; return v.map((x) => x - m); }, u = (v) => { const l = Math.sqrt(sum(v.map((x) => x * x))); return v.map((x) => x / l); }, x = u(c(a)), y = c(b), k = sum(x.map((t, i) => t * y[i])); return [x, u(y.map((t, i) => t - k * x[i]))]; })();

export default {
  3.2: {
    title: 'When the weights have limits', view: [-1.5, 8.5, -1.2, 6.3],
    beats: [
      { say: 'With free weights, two arrows reach the whole plane. But a lamp can’t shine with a negative strength, and it has a full power.', move: 3 },
      { say: 'So let both weights run from 0 to 1. What you reach is a parallelogram and nothing outside it.', move: 5 },
      { say: 'Its corners are the four extreme choices: none, one, the other, both. A point outside is still in the span, but its weights break the limits.', move: 4 },
      { say: 'Ask for more: weights of at least 0 that add up to 1. Then only the segment between the tips is left. With three arrows it is a triangle.', move: 5 },
      { say: 'A screen mixes red, green and blue light like this. The colours it can show form such a region, its gamut. Many real colours lie outside.', move: 4 },
      { say: 'Move the target. Which weights does it need, and are they allowed?' },
    ],
    drag: [{ at: (v) => v.p, set: (v, p) => { v.p = [Math.min(8, Math.max(-1, p[0])), Math.min(5.8, Math.max(-0.8, p[1]))].map((x) => Math.round(x * 10) / 10); } }], state: { p: [5, 4.2] },
    draw(g, at, v) {
      const u = [4, 1], w = [1.5, 3.5], k = last(at, 6), end = at(5), q = (a, b) => add(by(a, u), by(b, w)), d = u[0] * w[1] - u[1] * w[0], tri = at(3) * (1 - at(4)), T = [6.8, 2.2];
      g.grid(undefined, { c: 'faint', o: 0.6 }); const box = at(1) * (1 - 0.75 * tri); g.poly([O, by(at(1), u), q(at(1), at(1)), by(at(1), w)], { c: 'yellow', fill: 0.22, o: box, w: 1.5 });
      if (k === 1) g.dot(q(0.5 + 0.5 * Math.sin(9 * at(1)), 0.5 + 0.5 * Math.cos(7 * at(1))), { c: 'yellow', r: 6 });
      if (k === 2) { [[0, 0], [1, 0], [0, 1], [1, 1]].forEach(([a, b], i) => g.dot(q(a, b), { c: 'yellow', r: 7, o: during(at(2), i / 6, i / 6 + 0.3) })); g.dot([6.5, 1], { c: 'red', r: 7, o: during(at(2), 0.6, 1) }); g.text('needs a weight above 1', [6.3, 0.35], { c: 'red', size: 13, o: during(at(2), 0.6, 1) }); }
      if (tri > 0) { g.line([u, w], { c: 'green', w: 4, upto: during(at(3), 0, 0.4), o: tri }); g.poly([u, w, T], { c: 'green', fill: 0.35, o: tri * during(at(3), 0.5, 1) }); g.arrow(O, T, { c: 'pink', o: tri * during(at(3), 0.45, 0.8) }); }
      if (k >= 4 && end < 1) { const o = at(4) * (1 - end); g.arrow(O, T, { c: 'pink', o }); g.poly([O, u, add(u, T), add(add(u, T), w), add(T, w), w].map((x) => by(0.5, x)), { c: 'blue', fill: 0.25, o, w: 1.5 }); g.text('gamut of three lamps', [4.2, 5.6], { c: 'blue', size: 14, o }); g.text('at half power', [4.2, 5.1], { c: 'blue', size: 13, o }); }
      g.arrow(O, u, { c: 'blue', upto: at(0) }); g.arrow(O, w, { c: 'green', upto: at(0) });
      if (end > 0) { const [x, y] = v.p, a = (x * w[1] - y * w[0]) / d, b = (u[0] * y - u[1] * x) / d, ok = a >= -1e-9 && b >= -1e-9 && a <= 1 && b <= 1; g.line([O, by(a, u), v.p], { c: 'soft', dash: true, o: end }); g.dot(v.p, { c: ok ? 'yellow' : 'red', r: 8, o: end }); note(g, `\\text{weights } ${n2(a)},\\ ${n2(b)}`, 14, 24, 170, { c: ok ? 'yellow' : 'red', o: end }); words(g, ok ? 'allowed' : 'not allowed', 200, 24, { c: ok ? 'yellow' : 'red', o: end }); }
    },
  },
  5.3: {
    title: 'A turn made of three leans', view: V,
    beats: [
      { say: 'A flag. Lean it sideways: every row slides, by an amount that grows with its height.', move: 4 },
      { say: 'Now lean it upwards: every column slides. It looks more and more wrong.', move: 4 },
      { say: 'And sideways once more, by the first amount again. Suddenly the flag is itself again, only turned.', move: 4 },
      { say: 'The amounts for an angle $\\theta$ are $-\\tan\\frac\\theta2$, then $\\sin\\theta$, then $-\\tan\\frac\\theta2$. Multiply the three matrices and the turn comes out.', move: 3 },
      { say: 'No lean changes an area: each has determinant 1. In a picture, a lean only slides whole rows of dots along. So a photo can be turned without losing any dot.', move: 4 },
      { say: 'Set the angle, and how far to go through the three leans.' },
    ],
    controls: [slider('t', 'angle', -90, 120, 5, 80), slider('s', 'leans done', 0, 3, 0.05, 3)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), t = k === 5 ? mix(60, v.t, end) : 60, s = k < 3 ? sum([0, 1, 2].map(at)) : k === 5 ? mix(3, v.s, end) : k === 4 ? 3 * (1 - Math.sin(Math.PI * at(4))) : 3, a = -Math.tan((t * RAD) / 2), b = Math.sin(t * RAD), st = (i) => Math.min(1, Math.max(0, s - i)), M = mm([1, a * st(2), 0, 1], mm([1, 0, b * st(1), 1], [1, a * st(0), 0, 1]));
      g.grid(M, { n: 6, o: 0.3 }); g.axes({ step: 0, o: 0.4 }); g.poly(FLAG, { c: 'soft', fill: 0.08, w: 1.5, o: 0.7 }); g.poly(FLAG.map((p) => ap(rot(t), p)), { c: 'green', fill: 0, w: 1.5, o: 0.9 * during(at(2), 0.7, 1) }); g.poly(FLAG.map((p) => ap(M, p)), { c: 'yellow', fill: 0.4 });
      if (k >= 2) g.circle(O, 1.2, { c: 'green', from: Math.min(0, t) + 90, to: Math.max(0, t) + 90, w: 2.5, o: during(at(2), 0.7, 1) });
      note(g, `\\begin{bmatrix}1 & ${n2(a)}\\\\ 0 & 1\\end{bmatrix}\\begin{bmatrix}1 & 0\\\\ ${n2(b)} & 1\\end{bmatrix}\\begin{bmatrix}1 & ${n2(a)}\\\\ 0 & 1\\end{bmatrix}`, 200, 268, 320, { t: 44, size: 13, align: 'center', o: at(3) }); if (k === 4) words(g, 'area: always the same', 14, 24, { c: 'yellow', o: at(4) });
    },
  },
  9.4: {
    title: 'Factor and solve, never invert', view: P, stretch: true,
    beats: [
      { say: 'You want $\\vec x$ with $A\\vec x = \\vec b$. On paper that is $A^{-1}\\vec b$. So why does no careful program work out $A^{-1}$?', move: 3 },
      { say: 'Count the steps. Factoring into $LU$ takes about $\\frac{n^3}{3}$. The inverse means solving for all $n$ columns of $I$: about $n^3$ in all, three times as much.', move: 5 },
      { say: 'Does the inverse pay off with many right sides? No. Two triangular solves take $n^2$ steps, and so does multiplying by $A^{-1}$.', move: 4 },
      { say: 'Next, the zeros. This matrix has a band of three diagonals, and $L$ and $U$ keep it. The inverse is full: every zero is gone.', move: 5 },
      { say: 'Last, the digits. Each step rounds, and the long way round loses more. Factoring with row swaps answers a problem very close to yours.', move: 3 },
      { say: 'So the inverse is for formulas and proofs. For numbers: factor once, then solve for each $\\vec b$. Set the number of right sides.' },
    ],
    controls: [slider('m', 'right sides, in units of $n$', 0, 3, 0.1, 1)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), two = k === 5 ? v.m : k === 2 || k === 3 || k === 4 ? at(2) : 0; hud(g); g.tex('A\\vec x = \\vec b', [200, 26], { size: 19, o: during(at(0), 0, 0.4) });
      const bars = k < 3 || k === 5 ? 1 : 0; if (bars) { const u = k === 5 ? 68 : 75, row = (y, name, c, a, w, o) => { g.text(name, [16, y - 24], { align: 'left', size: 14, c, o }); g.rect(16, y - 10, w * u, 22, { c, w: 0, fill: 0.75, o }); g.rect(16 + w * u, y - 10, two * u, 22, { c, w: 0, fill: 0.35, o }); }; const o1 = Math.max(during(at(0), 0.4, 1), 0); row(95, 'factor, then solve', 'green', 0, mix(0.02, 1 / 3, at(1)), o1); row(165, 'invert, then multiply', 'red', 0, mix(0.02, 1, at(1)), o1); g.text(k === 0 ? '' : k === 1 ? 'work for the preparation' : 'bright: preparation, dim: the right sides', [200, 215], { size: 14, c: 'soft', o: at(1) }); if (k === 5) g.text(`${n1((1 + two) / (1 / 3 + two))} times the work`, [200, 246], { size: 16, c: 'yellow', o: end }); }
      if (k === 3 || k === 4) { const o = k === 4 ? 1 : at(3), n = 6, u = 16, tri = (x, name, keep, c, f) => { g.tex(name, [x + 48, 70], { c, o }); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) g.rect(x + j * u + 1, 86 + i * u + 1, u - 2, u - 2, { c: keep(i, j) ? c : 'soft', w: 0, fill: keep(i, j) ? f(i, j) : 0.1, o }); }; tri(14, 'A', (i, j) => Math.abs(i - j) < 2, 'blue', () => 0.8); tri(140, 'L \\text{ and } U', (i, j) => Math.abs(i - j) < 2, 'green', () => 0.8); const inv = (i, j) => ((Math.min(i, j) + 1) * (n - Math.max(i, j))) / 12; tri(280, 'A^{-1}', () => true, 'red', (i, j) => (0.15 + 0.8 * inv(i, j)) * (k === 3 ? during(at(3), 0.3, 1) : 1)); }
      if (k === 4) { g.text('error left in the answer, typical case', [200, 210], { size: 14, c: 'soft', o: at(4) }); g.rect(60, 224, 50 * at(4), 16, { c: 'green', w: 0, fill: 0.8 }); g.rect(60, 248, 210 * at(4), 16, { c: 'red', w: 0, fill: 0.8 }); g.text('solve', [116 + 0, 233], { size: 13, align: 'left', c: 'green', o: at(4) }); g.text('invert', [278, 257], { size: 13, align: 'left', c: 'red', o: at(4) }); }
    },
  },
  14.4: {
    title: 'Grow a few arrows into a basis', orbit: [-20, 40], view: [-2.6, 2.6, -1.3, 2.6],
    beats: [
      { say: 'Here is one arrow, $\\vec u = (1, 1, 0)$. It is independent, but it isn’t a basis of space. Which arrows should join it?', move: 3 },
      { say: 'Write a basis you know behind it: $\\vec u, \\vec e_1, \\vec e_2, \\vec e_3$. Together they surely span everything. There are only too many.', move: 4 },
      { say: 'Go from left to right and keep what is new. $\\vec e_1$ is not on the line of $\\vec u$: keep it. Now you have a plane.', move: 4 },
      { say: '$\\vec e_2 = \\vec u - \\vec e_1$ lies in that plane already. It adds nothing: drop it.', move: 4 },
      { say: '$\\vec e_3$ sticks out of the plane: keep it. Three arrows, a basis, and $\\vec u$ is still in it.', move: 4 },
      { say: 'This always works. Dropping only what was reachable keeps the span, and each arrow kept is new, so none depends on the others. In a table: the pivot columns of $[\\,\\vec u\\ I\\,]$.', move: 3 },
      { say: 'Lift $\\vec u$ off the floor. Which arrow is dropped now?' },
    ],
    controls: [slider('h', 'height of $\\vec u$', -0.8, 1.2, 0.1, 0.8)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), h = Math.round(mix(0, v.h, end) * 100) / 100, S = space(g, -28 + 20 * during(at(4), 0, 1), 0.38, v, { about: [0.4, 0.4, 0.4] }), u = [1.4, 1.4, 1.4 * h], e = [[1.5, 0, 0], [0, 1.5, 0], [0, 0, 1.7]], flat = Math.abs(h) < 0.01, drop = k < 6 ? 1 : flat ? 1 : 2;
      S.floor(2, 0.25); if (k >= 2) S.sheet(u, e[0], { k: 0.8 * at(2), c: 'blue', fill: 0.26 });
      S.arrow([0, 0, 0], u, { c: 'yellow', w: 4, upto: at(0) }); S.tex('\\vec u', [u[0] * 1.12, u[1] * 1.12, u[2] * 1.12 + (h < -0.05 ? -0.22 : 0.1)], { c: 'yellow', o: during(at(0), 0.6, 1) });
      e.forEach((q, i) => { const out = i === drop ? (i === 1 && k < 6 ? at(3) : k >= 6 ? 1 : 0) : 0, kept = i === 0 ? at(2) : i === 2 ? at(4) : k >= 6 ? 1 : 0, o = at(1) * (1 - 0.75 * out); S.arrow([0, 0, 0], q, { c: out > 0.5 ? 'red' : kept > 0.5 ? 'green' : 'soft', w: 3.5, upto: k === 1 ? at(1) : 1, o }); S.tex(`\\vec e_${i + 1}`, i ? by3(1.2, q) : [1.8, 0, -0.1], { c: out > 0.5 ? 'red' : kept > 0.5 ? 'green' : 'ink', o: Math.max(o, out ? 0.5 : 0), size: 15 }); }); S.done();
      const T = [[1, 1, 0, 0], [1, 0, 1, 0], [n1(h), 0, 0, 1]]; if (k >= 5) { sheet(g, T, 14, 14, { w: 30, t: 22, size: 13, o: at(5), bar: 1, each: (i, j) => ({ fill: j === 0 ? 'yellow' : j - 1 === drop ? undefined : 'green', c: j - 1 === drop ? 'red' : 'ink' }) }); }
      if (k === 6) words(g, `dropped: e${drop + 1}`, 14, 98, { c: 'red', o: end });
    },
  },
  19.5: {
    title: 'Same predictions, many answers', view: P, stretch: true,
    beats: [
      { say: 'Predict a price from a length. Least squares gives one weight, the slope of the line on the left.', move: 4 },
      { say: 'Now someone adds the same length in another unit, so the second column is twice the first. A pair of weights is a point on the right.', move: 4 },
      { say: 'Slide along the pink line: a bit more of one weight, a bit less of the other. The line on the left doesn’t move. All these answers are equally good.', move: 6 },
      { say: 'The direction of the pink line is the nullspace of $X$: here $(2, -1)$. The predictions $X\\vec w$ are unique. The weights are not.', move: 4 },
      { say: 'It happens unseen. Give red, green and blue a column of 0s and 1s each, and add a column of ones: the three add up to the fourth. Drop one of them.', move: 4 },
      { say: 'And if two columns are only nearly the same, the noise picks a point far out on the line: huge weights of opposite sign. Ridge picks one near the middle.', move: 5 },
      { say: 'Slide the weights yourself. What do the single weights mean?' },
    ],
    controls: [slider('s', 'along the line', -2, 2, 0.1, 1)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), s = k === 2 ? 1.6 * Math.sin(2 * Math.PI * at(2)) : k === 5 ? 1.9 * during(at(5), 0, 0.5) * (1 - during(at(5), 0.6, 1)) : k === 6 ? v.s * end : 0, w = [0.24 + 0.8 * s, 0.48 - 0.4 * s], pts = [[1, 1.5], [2, 2.1], [3, 4], [4, 4.6], [5, 6.2]]; hud(g);
      const LX = (x) => 24 + 28 * x, LY = (y) => 226 - 24 * y; g.line([[24, 40], [24, 226], [184, 226]], { c: 'soft', w: 1.5 }); pts.forEach((p) => g.dot([LX(p[0]), LY(p[1])], { c: 'blue', r: 5 })); const m = w[0] + 2 * w[1]; g.line([[LX(0), LY(0)], [LX(5.7), LY(5.7 * m)]], { c: 'yellow', w: 3, upto: at(0) }); g.text('length', [150, 240], { size: 13, c: 'soft' }); g.text('price', [48, 34], { size: 13, c: 'soft' });
      const o = at(1), R = (p) => [305 + 34 * p[0], 140 - 34 * p[1]]; if (k !== 4) { g.line([[215, 140], [392, 140]], { c: 'soft', w: 1.5, o }); g.line([[305, 45], [305, 232]], { c: 'soft', w: 1.5, o }); g.tex('w_1', [226, 154], { size: 13, c: 'soft', o }); g.tex('w_2', [322, 50], { size: 13, c: 'soft', o }); const o2 = at(2); g.line([R([0.24 - 2.2, 0.48 + 1.1]), R([0.24 + 2.2, 0.48 - 1.1])], { c: 'pink', w: 2.5, o: o2 }); g.dot(R(w), { c: 'yellow', r: 7, o }); g.tex(`w_1 = ${n2(w[0])}`, [262, 256], { size: 14, c: 'yellow', o }); g.tex(`w_2 = ${n2(w[1])}`, [350, 256], { size: 14, c: 'yellow', o }); if (k === 3) { g.arrow(R([0.24, 0.48]), R([0.24 + 1.6, 0.48 - 0.8]), { c: 'pink', w: 4, upto: at(3) }); g.tex('(2, -1)', [366, 118], { c: 'pink', size: 14, o: at(3) }); } }
      if (k === 4) { const q = at(4); g.text('red green blue ones', [303, 60], { size: 13, c: 'soft', o: q }); sheet(g, [[1, 0, 0, 1], [0, 1, 0, 1], [0, 0, 1, 1], [0, 1, 0, 1], [1, 0, 0, 1]], 236, 78, { w: 34, t: 26, bar: 3, o: q, each: (i, j) => ({ fill: j === 3 ? 'pink' : 'blue' }) }); } else if (o > 0) g.tex(`w_1 + 2w_2 = ${n2(m)}`, [104, 270], { size: 15, c: 'green', o });
    },
  },
  19.6: {
    title: 'A perfect fit can be a bad one', view: [-1.25, 1.25, -1.5, 1.7], stretch: true,
    beats: [
      { say: 'Seven measured points, and the best straight line. It misses a lot.', move: 4 },
      { say: 'Allow higher powers of $x$. Each new column makes the column space larger, so the error can only fall. With 7 weights it is 0: the curve hits every point.', move: 7 },
      { say: 'Here come six new points from the same source. The curve that was perfect misses them badly. It had learned the noise.', move: 5 },
      { say: 'Two errors for each degree: blue on the points used, red on the new ones. Blue only falls. Red falls and then climbs again.', move: 5 },
      { say: 'So keep some data back, and choose the model by its error there. A low error on the data you trained on proves little.', move: 4 },
      { say: 'Choose the degree. Where is the red error smallest?' },
    ],
    controls: [slider('d', 'degree', 1, 6, 1, 4)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), e = k === 0 ? 1 : k === 1 ? 1 + 5 * at(1) : k === 2 ? 6 : k === 3 ? 6 - 5 * during(at(3), 0, 0.2) + 5 * during(at(3), 0.25, 1) : k === 4 ? 6 - 4 * at(4) : mix(2, v.d, end), d = Math.round(e), c = blend(TX, TY, e), err = (q, X, Y) => sum(X.map((x, i) => (Y[i] - val(q, x)) ** 2)) / X.length, small = k >= 3;
      const paint = () => { g.line([[-1.1, 0], [1.1, 0]], { c: 'soft', w: 1.2, o: 0.6 }); g.line([[-1.1, -1.2], [-1.1, 1.5]], { c: 'soft', w: 1.2, o: 0.6 }); g.plot((x) => val(c, x), -1.03, k === 0 ? -1.03 + 2.06 * at(0) : 1.0, { c: 'yellow', w: 3 }); if (k !== 2) TX.forEach((x, i) => g.line([[x, TY[i]], [x, val(c, x)]], { c: 'blue', w: 2, o: 0.7 })); TX.forEach((x, i) => g.dot([x, TY[i]], { c: 'blue', r: 6 })); if (k >= 2) NX.forEach((x, i) => { const o = k === 2 ? during(at(2), i / 9, i / 9 + 0.3) : 1; g.line([[x, NY[i]], [x, val(c, x)]], { c: 'red', w: 2.5, o }); g.dot([x, NY[i]], { c: 'red', r: 5, o }); }); };
      if (!small) paint(); else { g.panel([0, 0, 245, 300], [-1.25, 1.25, -1.5, 1.7], paint); hud(g); const top = 60, H = 170, f = (e) => Math.min(H, e * 900); for (let i = 1; i <= 6; i++) { if (k === 3 && (at(3) < 0.25 || i > d)) continue; const q = fit(TX, TY, i), x = 252 + (i - 1) * 24; g.rect(x, top + H - f(err(q, TX, TY)), 9, f(err(q, TX, TY)), { c: 'blue', w: 0, fill: i === d ? 1 : 0.5 }); g.rect(x + 10, top + H - f(err(q, NX, NY)), 9, f(err(q, NX, NY)), { c: 'red', w: 0, fill: i === d ? 1 : 0.5 }); g.text(String(i), [x + 10, top + H + 14], { size: 13, c: i === d ? 'yellow' : 'soft' }); } g.text('degree', [322, top + H + 34], { size: 13, c: 'soft' }); g.text('error', [322, 44], { size: 13, c: 'soft' }); }
      words(g, `degree ${d}`, 60, 22, { c: 'yellow' }); if (k < 3) words(g, `error on the seven: ${err(c, TX, TY) < 0.0005 ? '0' : n2(err(c, TX, TY) * 7)}`, 160, 22, { c: 'blue' });
    },
  },
  19.7: {
    title: 'One wild point', view: V,
    beats: [
      { say: 'Eight points close to a line, and the least-squares line in yellow.', move: 4 },
      { say: 'Now one measurement goes wrong: a slipped digit. The yellow line leaves the other points and runs after it.', move: 5 },
      { say: 'Why so strongly? An error counts with its square. Being off by 10 costs as much as a hundred errors of 1.', move: 4 },
      { say: 'Add up the plain sizes $|e|$ instead of $e^2$. This line, in green, hardly notices the wild point.', move: 5 },
      { say: 'Why does everyone use squares, then? They give a right angle and one linear system. With $|e|$ there is no formula, only a search. So look at the errors before you trust a fit.', move: 4 },
      { say: 'Move the last point. Follow both lines.' },
    ],
    controls: [slider('y', 'last point', -3.4, 3.4, 0.1, 3)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), y = k === 0 ? 1.4 : k === 5 ? mix(-3, v.y, end) : mix(1.4, -3, at(1)), pts = [...WILD, [3.4, y]], c = fit(pts.map((p) => p[0]), pts.map((p) => p[1]), 1), a = absLine(pts), ln = (q, o) => g.line([[-4.6, val(q, -4.6)], [4.6, val(q, 4.6)]], o);
      g.axes({ step: 0, o: 0.35 }); ln(c, { c: 'yellow', w: 3, upto: at(0) }); if (k >= 3) ln(a, { c: 'green', w: 3, upto: at(3) });
      if (k === 2 || k === 4) pts.forEach(([x, z]) => { const q = val(c, x), e = Math.abs(z - q) * (k === 2 ? at(2) : 1); g.line([[x, z], [x, q]], { c: 'red', w: 2 }); g.rect(x, Math.min(q, z), x > 2 ? -e : e, e, { c: 'red', fill: 0.18, w: 1, o: k === 4 ? 1 - at(4) : 1 }); }); if (k === 4) pts.forEach(([x, z]) => g.line([[x, z], [x, val(a, x)]], { c: 'green', w: 2.5, o: at(4) }));
      pts.forEach((p, i) => g.dot(p, { c: i === 7 ? 'red' : 'blue', r: i === 7 ? 8 : 6 })); if (k >= 3) { note(g, '\\text{least } \\sum e^2', 14, 24, 110, { c: 'yellow', size: 14 }); note(g, '\\text{least } \\sum |e|', 14, 48, 110, { c: 'green', size: 14, o: at(3) }); }
    },
  },
  19.8: {
    title: 'Correlation is a cosine', view: P, stretch: true,
    beats: [
      { say: 'Nine people, two numbers for each, say height and weight. Do the two lists go together?', move: 3 },
      { say: 'Subtract the mean from each list, so only the ups and downs are left. The cloud moves to the centre.', move: 4 },
      { say: 'Now see each list as one arrow, with nine entries. If both are up and down for the same people, the arrows point the same way.', move: 4 },
      { say: 'So measure the angle between them. Its cosine is the correlation: $r = \\frac{\\vec x \\cdot \\vec y}{\\|\\vec x\\|\\,\\|\\vec y\\|}$, for centred lists.', move: 3 },
      { say: 'Other units, metres or feet, only change lengths, not the angle. And $r^2$ is the share of the spread that a straight line explains.', move: 4 },
      { say: 'Care: a right angle, $r = 0$, only says that no straight line helps. These points obey $y = x^2$ exactly, and yet $r = 0$.', move: 4 },
      { say: 'Turn the angle and watch the cloud. What do $0^\\circ$, $90^\\circ$ and $180^\\circ$ look like?' },
    ],
    controls: [slider('a', 'angle', 0, 180, 5, 50)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = (k === 6 ? mix(35, v.a, end) : 35) * RAD, [X, Z] = PAIR, Y = X.map((x, i) => Math.cos(a) * x + Math.sin(a) * Z[i]), sc = k === 4 ? 1 + 0.5 * Math.sin(Math.PI * at(4)) : 1, off = 1 - at(1); hud(g);
      const C = [110, 150], q = (x, y) => [C[0] + 150 * x + 30 * off, C[1] - 150 * y * sc - 40 * off]; g.line([[12, C[1]], [208, C[1]]], { c: 'soft', w: 1.2, o: at(1) }); g.line([[C[0], 50], [C[0], 250]], { c: 'soft', w: 1.2, o: at(1) }); g.line([[14, 252], [206, 252]], { c: 'soft', w: 1.2, o: off }); g.line([[14, 48], [14, 252]], { c: 'soft', w: 1.2, o: off });
      if (k === 5) { const o = at(5); list(9, (i) => (i - 4) / 7).forEach((x) => g.dot([C[0] + 150 * x, C[1] - 260 * (x * x - 0.136)], { c: 'pink', r: 6, o })); X.forEach((x, i) => g.dot(q(x, Y[i]), { c: 'yellow', r: 6, o: 1 - o })); } else X.forEach((x, i) => g.dot(q(x, Y[i]), { c: 'yellow', r: 6, o: k === 0 ? during(at(0), i / 14, i / 14 + 0.3) : 1 }));
      const t = k === 5 ? mix(35, 90, at(5)) * RAD : a, o = at(2), U = [1, 0], W = [Math.cos(t), Math.sin(t)], D = [304, 180]; g.arrow(D, [D[0] + 78 * U[0], D[1]], { c: 'blue', o, w: 4 }); g.arrow(D, [D[0] + 78 * sc * W[0], D[1] - 78 * sc * W[1]], { c: 'green', o, w: 4 }); g.tex('\\vec x', [D[0] + 72, D[1] + 18], { c: 'blue', o }); g.tex('\\vec y', [D[0] + (78 * sc + (W[0] < 0 ? 0 : 12)) * W[0], D[1] - (78 * sc + 12) * W[1] - 10], { c: 'green', o });
      if (at(3) > 0) { const n = 20; g.line(list(n + 1, (i) => [D[0] + 30 * Math.cos((t * i) / n), D[1] - 30 * Math.sin((t * i) / n)]), { c: 'pink', w: 2.5, o: at(3) }); g.tex(`r = \\cos ${Math.round(t / RAD)}^\\circ = ${n2(Math.cos(t))}`, [307, 278], { c: 'pink', o: at(3) }); }
    },
  },
  20.4: {
    title: 'Perpendicular polynomials', view: [-1.5, 1.5, -1.25, 1.25],
    beats: [
      { say: 'Curves on the interval from $-1$ to 1, with the dot product $\\int fg\\,dx$. Take $1$ and $x$: their product is $x$, and its areas cancel. Perpendicular.', move: 5 },
      { say: 'Next $x^2$. Times $1$ it is always positive, so nothing cancels: the area is $\\frac23$. It leans on $1$.', move: 4 },
      { say: 'Gram-Schmidt as ever: take away the shadow, $\\frac{2/3}{2} = \\frac13$. Now $x^2 - \\frac13$ has as much area above as below.', move: 6 },
      { say: 'The same for $x^3$: it leans on $x$, so take away $\\frac35x$. These are the Legendre polynomials, up to a factor.', move: 5 },
      { say: 'Why bother? $x^8$ and $x^{10}$ look nearly alike. As columns of a table they are almost parallel, and a fit loses its digits.', move: 4 },
      { say: 'Perpendicular curves stay clearly different, and each weight can be found alone. Good programs fit curves with these.', move: 4 },
      { say: 'Take $c$ away from $x^2$. For which $c$ is the total area 0?' },
    ],
    controls: [slider('c', '$c$', 0, 1, 0.01, 0.6)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); g.line([[-1.15, 0], [1.15, 0]], { c: 'soft', w: 1.5 }); for (const x of [-1, 1]) { g.line([[x, -1.1], [x, 1.1]], { c: 'faint', w: 1.5 }); }
      const both = (f, o = 1) => { g.area((x) => Math.max(0, f(x)), -1, 1, { c: 'green', fill: 0.4, w: 0, o }); g.area((x) => Math.min(0, f(x)), -1, 1, { c: 'red', fill: 0.4, w: 0, o }); }, L4 = (x) => (35 * x ** 4 - 30 * x * x + 3) / 8, L5 = (x) => (63 * x ** 5 - 70 * x ** 3 + 15 * x) / 8;
      if (k === 0) { g.plot(() => 1, -1, 1, { c: 'blue', upto: during(at(0), 0, 0.4) }); g.plot((x) => x, -1, 1, { c: 'yellow', upto: during(at(0), 0.2, 0.7) }); both((x) => x, during(at(0), 0.6, 1)); }
      if (k === 1) { g.plot(() => 1, -1, 1, { c: 'blue' }); both((x) => x * x, at(1)); g.plot((x) => x * x, -1, 1, { c: 'yellow', upto: at(1) }); }
      if (k === 2 || k === 6) { const c = k === 2 ? at(2) / 3 : v.c * end; both((x) => x * x - c, 1); g.plot((x) => x * x - c, -1, 1, { c: 'yellow' }); g.line([[-1, -c], [1, -c]], { c: 'soft', w: 1.5, dash: true }); note(g, `\\int (x^2 - ${n2(c)})\\,dx = ${n2(2 / 3 - 2 * c)}`, 200, 278, 230, { align: 'center', c: 'pink' }); }
      if (k === 3) { const t = 0.6 * at(3); g.plot((x) => x, -1, 1, { c: 'blue', w: 2 }); both((x) => (x ** 3 - t * x) * x, 1); g.plot((x) => x ** 3 - t * x, -1, 1, { c: 'yellow' }); note(g, '\\text{shaded: the product with } x', 200, 278, 220, { align: 'center', c: 'soft', size: 14 }); }
      if (k === 4) { g.plot((x) => x ** 8, -1, 1, { c: 'yellow', upto: at(4) }); g.plot((x) => x ** 10, -1, 1, { c: 'pink', upto: at(4) }); note(g, 'x^8', 120, 262, 40, { c: 'yellow' }); note(g, 'x^{10}', 240, 262, 44, { c: 'pink' }); }
      if (k === 5) { g.plot(L4, -1, 1, { c: 'yellow', upto: at(5) }); g.plot(L5, -1, 1, { c: 'pink', upto: at(5) }); note(g, '\\text{degree } 4', 90, 282, 80, { c: 'yellow', size: 14 }); note(g, '\\text{degree } 5', 220, 282, 80, { c: 'pink', size: 14 }); }
    },
  },
  21.4: {
    title: 'How much a curved map stretches, here', view: P, stretch: true,
    beats: [
      { say: 'A curved map: a point with distance $r$ and angle $\\theta$ on the left goes to its place in the plane on the right. Straight lines bend.', move: 4 },
      { say: 'Follow one small tile. Up close the bent piece is almost straight, so a matrix describes it: the matrix of slopes, the Jacobian.', move: 4 },
      { say: 'Move the tile outwards. On the left it stays the same. On the right it gets longer, because the circle there is longer.', move: 6 },
      { say: 'The factor is the determinant of the Jacobian, and here it is $r$. That is why the area in polar coordinates is $r\\,dr\\,d\\theta$.', move: 3 },
      { say: 'So to change variables in an integral, multiply by $|\\det J|$: how much each tiny piece has grown.', move: 5 },
      { say: 'The other way round for crowds. Spread dots evenly on the left. On the right they are thick near the centre: the density is divided by $|\\det J|$.', move: 5 },
      { say: 'Models that make new pictures bend a simple cloud into a complicated one and keep count with this factor. Move the tile. Where is its area nearly 0?' },
    ],
    controls: [slider('r', '$r$', 0.1, 2.4, 0.1, 1.9), slider('t', '$\\theta$', 5, 160, 5, 100)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), r = k < 2 ? 0.8 : k === 2 ? mix(0.8, 2.1, at(2)) : k === 6 ? mix(2.1, v.r, end) : 2.1, t = k === 6 ? mix(50, v.t, end) : 50, dr = 0.3, dt = 20, A = (R, T) => [20 + 52 * R, 235 - T], B = (R, T) => [282 + 42 * R * Math.cos(T * RAD), 200 - 42 * R * Math.sin(T * RAD)]; hud(g);
      const seg = (f, a, b) => list(21, (i) => { const s = i / 20; return f(mix(a[0], b[0], s), mix(a[1], b[1], s)); }); for (const [f, o] of [[A, 1], [B, at(0)]]) { for (let i = 0; i <= 5; i++) g.line(seg(f, [i / 2, 0], [i / 2, 180]), { c: 'blue', w: 1.2, o: 0.6 * o }); for (let i = 0; i <= 9; i++) g.line(seg(f, [0, 20 * i], [2.5, 20 * i]), { c: 'blue', w: 1.2, o: 0.6 * o }); }
      g.tex('r', [150, 250], { c: 'soft', size: 14 }); g.tex('\\theta', [12, 45], { c: 'soft', size: 14 }); g.arrow([158, 100], [172, 100], { c: 'soft', w: 2, o: at(0) });
      const tile = (f, c, o) => g.poly([...seg(f, [r, t], [r + dr, t]), ...seg(f, [r + dr, t], [r + dr, t + dt]), ...seg(f, [r + dr, t + dt], [r, t + dt]), ...seg(f, [r, t + dt], [r, t])], { c, fill: 0.6, o, w: 2 }); if (k >= 1 && k !== 4 && k !== 5) { tile(A, 'yellow', at(1)); tile(B, 'yellow', at(1)); }
      if (k === 3) { const p = B(r, t), a = B(r + 0.55, t), b = B(r, t + 36); g.arrow(p, a, { c: 'green', upto: at(3) }); g.arrow(p, b, { c: 'pink', upto: at(3) }); }
      if (k === 4) for (let i = 0; i < 5; i++) for (let j = 0; j < 9; j++) { const n = (i * 9 + j) / 45, o = during(at(4), 0.8 * n, 0.8 * n + 0.2), q = [[i / 2, j * 20], [i / 2 + 0.5, j * 20], [i / 2 + 0.5, j * 20 + 20], [i / 2, j * 20 + 20]]; for (const f of [A, B]) g.poly(q.map((x) => f(...x)), { c: 'green', fill: 0.12 + 0.11 * i, w: 0, o }); }
      if (k === 5) { const rnd = seeded(3); for (let i = 0; i < 150; i++) { const q = [2.5 * rnd(), 180 * rnd()], o = during(at(5), i / 300, i / 300 + 0.4); g.dot(A(...q), { c: 'yellow', r: 2.2, o }); g.dot(B(...q), { c: 'yellow', r: 2.2, o }); } }
      if (k >= 3) g.tex(k === 5 ? '\\text{density right} = \\text{density left} \\div r' : k === 4 ? '\\int\\!\\!\\int r\\,dr\\,d\\theta' : `|\\det J| = r ${k === 6 ? `= ${n1(r)}` : ''}`, [k === 5 ? 200 : 290, 270], { c: 'pink', o: at(3) }); if (k === 1 || k === 2) g.text('same tile on both sides', [200, 270], { size: 14, c: 'soft', o: at(1) });
    },
  },
  22.4: {
    title: 'Normals do not travel like arrows', view: V,
    beats: [
      { say: 'A roof, and the arrow $\\vec n$ that stands square on it. Graphics programs use it to work out how light falls.', move: 4 },
      { say: 'Stretch the scene sideways with $A$. The roof gets flatter, as it should.', move: 4 },
      { say: 'But $A\\vec n$, the red arrow, has been pulled sideways too. It no longer stands square on the roof. The light would be wrong.', move: 4 },
      { say: 'What must stay is $\\vec n \\cdot \\vec t = 0$ for a direction $\\vec t$ along the roof. The new direction is $A\\vec t$. Which arrow $\\vec m$ has $\\vec m \\cdot A\\vec t = 0$?', move: 3 },
      { say: '$\\vec m \\cdot A\\vec t = A^{\\mathsf T}\\vec m \\cdot \\vec t$. So we need $A^{\\mathsf T}\\vec m = \\vec n$: the normal travels with $(A^{-1})^{\\mathsf T}$, in green.', move: 4 },
      { say: 'Only the direction matters, so the division by $\\det A$ can go. What is left is the table of cofactors: no inverse needed.', move: 3 },
      { say: 'Stretch and lean. When do the red and the green arrow agree?' },
    ],
    controls: [slider('s', 'stretch', 0.5, 2.2, 0.1, 1.5), slider('h', 'lean', -0.8, 0.8, 0.1, 0.5)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), s = k === 6 ? mix(2.2, v.s, end) : mix(1, 2.2, at(1)), h = k === 6 ? v.h * end : 0, A = [s, h, 0, 1], t = [1, 1], n = [-1, 1], p = [-0.4, -0.2], q = ap(A, p), T = ap(A, t), red = ap(A, n), gr = [n[0] / s, n[1] - (h * n[0]) / s], u = (x, l = 1.8) => by(l / len(x), x);
      g.grid(A, { n: 6, o: 0.25 }); const roof = [[-1.3, -1.6], [1.3, 1], [1.7, -1.6]].map((x) => ap(A, x)); g.poly(roof, { c: 'blue', fill: 0.2, w: 1.5 }); g.line([roof[0], roof[1]], { c: 'blue', w: 5 }); const base = ap(A, [0, -0.3]), tip = (x) => add(base, u(x));
      if (k === 0) { g.arrow(base, tip(n), { c: 'yellow', upto: at(0) }); g.tex('\\vec n', add(tip(n), [-0.3, 0.15]), { c: 'yellow', o: at(0) }); } else { const o = k < 4 ? 1 : k === 6 ? 1 : 0.5; if (k >= 2 || k === 1) { g.arrow(base, tip(red), { c: k === 1 ? 'yellow' : 'red', o }); if (k >= 2) g.tex('A\\vec n', add(tip(red), [-0.45, -0.25]), { c: 'red', o: at(2) }); } }
      if (k >= 3) { g.arrow(base, add(base, u(T, 1.5)), { c: 'pink', upto: at(3), w: 3.5 }); g.tex(k === 3 || k > 3 ? 'A\\vec t' : '', add(add(base, u(T, 1.5)), [0.25, -0.35]), { c: 'pink', o: at(3) }); }
      if (k >= 4) { g.arrow(base, tip(gr), { c: 'green', upto: at(4), w: 4 }); const a = u(T, 0.3), b = u(gr, 0.3); g.line([add(base, a), add(base, add(a, b)), add(base, b)], { c: 'green', w: 1.5, o: at(4) }); g.tex('\\vec m', add(base, u(gr, 2.15)), { c: 'green', o: at(4) }); }
      if (k >= 5) note(g, `\\vec m \\text{ along } \\begin{bmatrix}1 & 0\\\\ ${n1(-h)} & ${n1(s)}\\end{bmatrix}\\vec n`, 14, 272, 175, { t: 42, size: 14, c: 'green', o: at(5) }); if (k === 2) note(g, '\\text{not a right angle}', 14, 24, 150, { c: 'red', size: 14, o: at(2) }); void q;
    },
  },
  25.5: {
    title: 'Two weights, two ways to swing', view: P, stretch: true,
    beats: [
      { say: 'Two weights and three equal springs between two walls. Pull the left one and let go. The motion below looks like a muddle.', move: 7 },
      { say: 'Each weight is pulled by its springs: $\\vec x^{\\prime\\prime} = -K\\vec x$ with $K = \\begin{bmatrix}2 & -1\\\\ -1 & 2\\end{bmatrix}$. The eigenvectors of $K$ are $(1, 1)$ and $(1, -1)$.', move: 3 },
      { say: 'Start along $(1, 1)$. Both swing together, the middle spring does nothing: a pure wave, with the slow rate $\\sqrt1$.', move: 7 },
      { say: 'Start along $(1, -1)$. They swing against each other, faster: rate $\\sqrt3$. These two are the normal modes.', move: 7 },
      { say: 'The muddle was only their sum. In the eigenvector basis the two equations separate, and each part swings on its own.', move: 6 },
      { say: 'Where is the first-order system? Put positions and speeds in one list $(\\vec x, \\vec v)$. Its matrix has the eigenvalues $\\pm i\\sqrt{\\lambda}$: pure turning.', move: 3 },
      { say: 'Choose how each weight starts, and the time. Bridges and molecules have such modes too.' },
    ],
    controls: [slider('a', 'left starts at', -1, 1, 0.1, 0.6), slider('b', 'right starts at', -1, 1, 0.1, -0.2), slider('t', 'time', 0, 14, 0.1, 14)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), T = 14, [a, b] = k === 2 ? [0.7, 0.7] : k === 3 ? [0.7, -0.7] : k === 6 ? [v.a, v.b] : [1, 0], t = [0, 2, 3, 4].includes(k) ? T * at(k) : k === 6 ? v.t * end : T, p = (a + b) / 2, q = (a - b) / 2, w = Math.sqrt(3), X = (s) => [p * Math.cos(s) + q * Math.cos(w * s), p * Math.cos(s) - q * Math.cos(w * s)], [x, y] = X(t); hud(g);
      const c = [140 + 38 * x, 260 + 38 * y], spring = (u, z) => g.line(list(23, (i) => [mix(u, z, i / 22), 62 + (i > 2 && i < 20 ? (i % 2 ? 7 : -7) : 0)]), { c: 'soft', w: 2 }); spring(20, c[0] - 14); spring(c[0] + 14, c[1] - 14); spring(c[1] + 14, 380); g.rect(12, 36, 8, 52, { c: 'soft', w: 0, fill: 0.8 }); g.rect(380, 36, 8, 52, { c: 'soft', w: 0, fill: 0.8 }); g.rect(c[0] - 14, 48, 28, 28, { c: 'yellow', fill: 0.7 }); g.rect(c[1] - 14, 48, 28, 28, { c: 'blue', fill: 0.7 }); for (const z of [140, 260]) g.line([[z, 84], [z, 92]], { c: 'soft', w: 1.5 });
      const G = (f, y0, col, o = 1, A = 26) => { const n = 150; g.line(list(n + 1, (i) => [30 + (340 * i) / n, y0 - A * f((T * i) / n)]), { c: col, w: 2.5, upto: t / T, o }); g.line([[30, y0], [370, y0]], { c: 'faint', w: 1.2, o }); };
      if (k === 4) { G((s) => p * Math.cos(s), 150, 'green'); G((s) => q * Math.cos(w * s), 195, 'pink'); G((s) => X(s)[0], 250, 'yellow'); g.text('along (1, 1)', [370, 122], { align: 'right', size: 13, c: 'green' }); g.text('along (1, −1)', [370, 172], { align: 'right', size: 13, c: 'pink' }); g.text('left weight: their sum', [370, 218], { align: 'right', size: 13, c: 'yellow' }); }
      else { G((s) => X(s)[0], 150, 'yellow', k === 1 || k === 5 ? 0.35 : 1); G((s) => X(s)[1], 220, 'blue', k === 1 || k === 5 ? 0.35 : 1); if (k === 1) { note(g, 'K(1, 1) = 1 \\cdot (1, 1)', 200, 160, 200, { align: 'center', c: 'green', o: at(1) }); note(g, 'K(1, -1) = 3 \\cdot (1, -1)', 200, 210, 210, { align: 'center', c: 'pink', o: at(1) }); } if (k === 5) note(g, '\\begin{bmatrix}\\vec x\\\\ \\vec v\\end{bmatrix}^{\\prime} = \\begin{bmatrix}0 & I\\\\ -K & 0\\end{bmatrix}\\begin{bmatrix}\\vec x\\\\ \\vec v\\end{bmatrix}', 200, 185, 230, { t: 60, align: 'center', o: at(5) }); if (k === 2 || k === 3 || k === 6) g.text('time', [360, 268], { size: 13, c: 'soft' }); }
    },
  },
  25.6: {
    title: 'Zoom in on a place at rest', view: [-1.8, 4.8, -2.5, 2.5],
    beats: [
      { say: 'A pendulum with friction. Across: its angle. Up: its speed. The arrows say where each state goes next. Nothing here is linear.', move: 4 },
      { say: 'At two places nothing moves: hanging down, and balanced upright. Which of them can last?', move: 3 },
      { say: 'Zoom in on hanging. Up close $\\sin\\theta$ is just $\\theta$, so the system is linear, with the matrix of slopes $J$. Its eigenvalues $-0.15 \\pm 0.99i$ spiral in.', move: 5 },
      { say: 'Upright, $\\sin$ falls instead of rising, and one sign in $J$ flips. The eigenvalues are $0.86$ and $-1.16$: a saddle. The smallest push grows.', move: 5 },
      { say: 'The rule: if all eigenvalues of $J$ have a negative real part, a small push dies out. If one has a positive real part, it grows.', move: 5 },
      { say: 'Exactly 0 decides nothing: there the terms that were left out matter. Drag the start, and set the friction.' },
    ],
    controls: [slider('f', 'friction', 0, 1.2, 0.05, 0.3)], drag: [{ at: (v) => v.p, set: (v, p) => { v.p = [Math.min(4.5, Math.max(-1.6, p[0])), Math.min(2.2, Math.max(-2.2, p[1]))]; } }], state: { p: [2.2, 0.8] },
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), f = k === 5 ? v.f : 0.3, F = ([x, y]) => [y, -Math.sin(x) - f * y], run = (p, T) => { const out = [p]; let q = p; for (let i = 0; i < T * 20; i++) { const a = F(q), m = add(q, by(0.025, a)); q = add(q, by(0.05, F(m))); out.push(q); if (Math.abs(q[0]) > 9) break; } return out; }, up = [Math.PI, 0];
      for (let i = -1; i <= 8; i++) for (let j = -3; j <= 3; j++) { const p = [i * 0.6 - 0.6, j * 0.7], d = F(p), l = len(d); if (l < 0.05) continue; const s = (0.38 * Math.min(1, 0.4 + l)) / l; g.arrow(p, add(p, by(s, d)), { c: 'blue', w: 1.6, o: 0.65 * during(at(0), (i + 1) / 14, (i + 1) / 14 + 0.3) }); }
      g.line([[-1.7, 0], [4.7, 0]], { c: 'soft', w: 1, o: 0.5 }); const o = at(1); g.dot(O, { c: 'green', r: 7, o }); g.dot(up, { c: 'red', r: 7, o }); if (k === 1) { g.text('hanging', [0, -0.35], { c: 'green', size: 14, o }); g.text('upright', [Math.PI, -0.35], { c: 'red', size: 14, o }); }
      if (k === 2) { g.circle(O, 1.1, { c: 'green', w: 2, o: at(2) }); g.line(run([1, 0], 14), { c: 'yellow', w: 3, upto: at(2) }); } if (k === 3) { g.circle(up, 1.1, { c: 'red', w: 2, o: at(3) }); for (const s of [-0.05, 0.05]) g.line(run([up[0] + s, 0], 4), { c: 'yellow', w: 3, upto: at(3) }); }
      if (k === 4) { g.line(run([up[0] - 0.05, 0], 26), { c: 'yellow', w: 3, upto: at(4) }); }
      if (k === 5) { g.line(run(v.p, 30), { c: 'yellow', w: 2.5, o: end }); g.dot(v.p, { c: 'yellow', r: 9, o: end }); }
      if (k === 2 || k === 3) note(g, `J = \\begin{bmatrix}0 & 1\\\\ ${k === 2 ? '-1' : '1'} & -0.3\\end{bmatrix}`, k === 2 ? 240 : 14, 262, 150, { t: 44, size: 14, c: k === 2 ? 'green' : 'red', o: at(k) }); if (k === 4) note(g, '\\text{away from the saddle, into the spiral}', 200, 278, 280, { align: 'center', size: 14, c: 'yellow', o: at(4) });
    },
  },
  25.7: {
    title: 'Chances that flow all the time', view: P, stretch: true,
    beats: [
      { say: 'A machine works or is broken. It doesn’t wait for a bell: it can fail at any moment. Say 0.2 failures an hour while it works, and 0.6 repairs an hour while it is broken.', move: 4 },
      { say: 'See the chances as water in two tanks. Water leaves each tank at a rate times what is in it: $\\vec p^{\\prime} = \\vec pQ$.', move: 4 },
      { say: 'Every row of $Q$ adds up to 0. What leaves one state enters another, so the total stays 1.', move: 3 },
      { say: 'The solution is a matrix exponential, $\\vec p(t) = \\vec p(0)e^{Qt}$. The curve bends towards a level and stays there.', move: 6 },
      { say: 'That level has $\\vec\\pi Q = \\vec 0$: as much flows in as out. Here $0.2\\pi_1 = 0.6\\pi_2$, so the machine works $\\frac34$ of the time.', move: 3 },
      { say: 'The other eigenvalue is $-(0.2 + 0.6) = -0.8$, and it sets the speed. In a tiny time $h$ this is an ordinary chain with $P = I + hQ$.', move: 4 },
      { say: 'Set both rates and the hours. What happens if you double both?' },
    ],
    controls: [slider('a', 'failures', 0.05, 1, 0.05, 0.4), slider('b', 'repairs', 0.05, 1, 0.05, 0.4), slider('t', 'hours', 0, 8, 0.1, 3)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = k === 6 ? mix(0.2, v.a, end) : 0.2, b = k === 6 ? mix(0.6, v.b, end) : 0.6, t = k === 0 ? 0 : k === 1 ? 1.2 * at(1) : k === 2 ? 1.2 : k === 3 ? 8 * at(3) : k === 6 ? mix(8, v.t, end) : 8, pi = b / (a + b), p = (s) => pi + (1 - pi) * Math.exp(-(a + b) * s), x = p(t); hud(g);
      const tank = (X, h, c, name) => { g.rect(X, 90, 64, 120, { c: 'soft', w: 2, fill: 0 }); g.rect(X, 210 - 120 * h, 64, 120 * h, { c, w: 0, fill: 0.6 }); g.text(name, [X + 32, 226], { size: 14, c }); g.text(n2(h), [X + 32, 76], { size: 14, c }); }; tank(16, x, 'green', 'works'); tank(136, 1 - x, 'red', 'broken'); const o = at(0); g.arrow([84, 120], [132, 120], { c: 'red', w: 1.5 + 8 * a * x, o }); g.text(n2(a), [108, 106], { size: 13, c: 'red', o }); g.arrow([132, 180], [84, 180], { c: 'green', w: 1.5 + 8 * b * (1 - x), o }); g.text(n2(b), [108, 198], { size: 13, c: 'green', o });
      if (k >= 1) g.tex(`Q = \\begin{bmatrix}${n2(-a)} & ${n2(a)}\\\\ ${n2(b)} & ${n2(-b)}\\end{bmatrix}`, [108, 262], { size: 14, o: at(1) }); if (k === 2) { g.tex(`${n2(-a)} + ${n2(a)} = 0`, [310, 130], { c: 'red', o: at(2) }); g.tex(`${n2(b)} - ${n2(b)} = 0`, [310, 165], { c: 'green', o: at(2) }); }
      if (k >= 3) { const X = (s) => 232 + 19 * s, Y = (y) => 210 - 120 * y; g.line([[232, 84], [232, 210], [388, 210]], { c: 'soft', w: 1.5 }); g.line([[232, Y(pi)], [386, Y(pi)]], { c: 'yellow', w: 1.5, dash: true, o: k === 3 ? 0 : 1 }); g.line(list(81, (i) => [X(i / 10), Y(p(i / 10))]), { c: 'green', w: 3, upto: k === 3 ? at(3) : k === 6 ? t / 8 : 1 }); g.dot([X(t), Y(x)], { c: 'green', r: 6 }); g.text('hours', [368, 226], { size: 13, c: 'soft' }); if (k >= 4) g.tex(`\\pi_1 = ${n2(pi)}`, [340, Y(pi) + (pi > 0.4 ? 18 : -14)], { c: 'yellow', size: 14, o: at(4) }); if (k === 5) g.tex('P = I + hQ', [310, 262], { c: 'pink', o: at(5) }); }
    },
  },
  27.4: {
    title: 'Making numbers that move together', view: V,
    beats: [
      { say: 'A computer gives you a round cloud: two random numbers that know nothing of each other. You want a tilted cloud, where one tends to rise with the other.', move: 3 },
      { say: 'Multiply every point by a matrix $L$. The cloud leans.', move: 5 },
      { say: 'And the covariance? It is the average of $\\vec x\\vec x^{\\mathsf T}$, and $L\\vec u(L\\vec u)^{\\mathsf T} = L(\\vec u\\vec u^{\\mathsf T})L^{\\mathsf T}$. So $S$ becomes $LSL^{\\mathsf T}$, and from $S = I$ you get $LL^{\\mathsf T}$.', move: 4 },
      { say: 'So for a wanted covariance $S$, find $L$ with $LL^{\\mathsf T} = S$. That is Cholesky: the square root that turns independent numbers into related ones.', move: 4 },
      { say: 'Now backwards. Red and green are equally far from the centre. But red lies where the cloud never goes: it is much stranger.', move: 4 },
      { say: 'Undo the lean with $L^{-1}$, and plain distance tells the truth. Its square is $\\vec x \\cdot S^{-1}\\vec x$, the Mahalanobis distance.', move: 6 },
      { say: 'Set the correlation. When does red stop being strange?' },
    ],
    controls: [slider('p', 'correlation', -0.95, 0.95, 0.05, 0.4)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), p = k === 6 ? mix(0.85, v.p, end) : 0.85, s = k === 0 ? 0 : k === 1 ? at(1) : k === 5 ? 1 - at(5) : 1, L = [1, 0, p, Math.sqrt(1 - p * p)], M = mix([1, 0, 0, 1], L, s), inv = ([x, y]) => [x, (y - p * x) / L[3]], tr = (q) => ap(M, inv(q)), R = [1.4, -1.4], G = [1.4, 1.4], sc = (q) => by(k === 5 ? mix(1.15, 0.7, at(5)) : k === 6 ? mix(0.7, 1.15, end) : 1.15, q);
      g.grid(M, { n: 6, o: 0.18 }); g.axes({ step: 0, o: 0.4 }); cloud(130).forEach((q, i) => g.dot(sc(ap(M, q)), { c: 'yellow', r: 3, o: 0.8 * (k === 0 ? during(at(0), i / 260, i / 260 + 0.4) : 1) })); for (const r of [1, 2]) g.line(list(61, (i) => sc(ap(M, ray(6 * i, r)))), { c: 'blue', w: 2, o: 0.8 });
      if (k >= 4) { const o = at(4), dist = (q) => Math.sqrt(dot(inv(q), inv(q))); for (const [q, c] of [[R, 'red'], [G, 'green']]) { const z = sc(tr(q)); g.line([O, z], { c, w: 2, o }); g.dot(z, { c, r: 8, o }); } if (k >= 5) { note(g, `\\text{red: } ${n1(dist(R))}`, 14, 24, 100, { c: 'red', o: at(5), size: 15 }); note(g, `\\text{green: } ${n1(dist(G))}`, 14, 48, 110, { c: 'green', o: at(5), size: 15 }); } }
      if (k === 2 || k === 3) note(g, `S = LL^{\\mathsf T} = \\begin{bmatrix}1 & ${n2(p)}\\\\ ${n2(p)} & 1\\end{bmatrix}`, 14, 262, 200, { t: 44, size: 14, c: 'blue', o: at(2) }); if (k === 1 || k === 3) note(g, `L = \\begin{bmatrix}1 & 0\\\\ ${n2(p)} & ${n2(L[3])}\\end{bmatrix}`, 230, 262, 160, { t: 44, size: 14, c: 'yellow', o: at(k) });
    },
  },
  27.5: {
    title: 'The signs that no change of variables can alter', view: V,
    beats: [
      { say: 'The form $x^2 - y^2$. Green where it is positive, red where it is negative. The lines join points of equal value.', move: 4 },
      { say: 'Describe the points by other coordinates, $\\vec x = C\\vec y$. The form becomes $\\vec y \\cdot C^{\\mathsf T}AC\\,\\vec y$, and the picture is pulled out of shape.', move: 5 },
      { say: 'The eigenvalues change. For a map they would stay, since a map changes by $C^{-1}AC$. A form changes by $C^{\\mathsf T}AC$, and that is another rule.', move: 4 },
      { say: 'But the signs stay: still one positive and one negative. A green region can be bent and squeezed, but never lost, as long as $C$ is invertible.', move: 5 },
      { say: 'In more dimensions: the form is positive on a space of dimension $p$, and at most 0 on one of dimension $n - p$. They only share $\\vec 0$. So no change of variables can make $p$ larger.', move: 3 },
      { say: 'Useful: $A = LDL^{\\mathsf T}$ is such a change. So the signs of the pivots are the signs of the eigenvalues. Elimination counts them without finding them.', move: 4 },
      { say: 'Stretch and lean the picture. The two eigenvalues move, but does one ever reach 0?' },
    ],
    controls: [slider('s', 'stretch', 0.4, 2, 0.1, 1.4), slider('h', 'lean', -1.2, 1.2, 0.1, 0.8)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), t = k === 0 ? 0 : k === 3 ? 1 + 0.8 * Math.sin(2 * Math.PI * at(3)) : k === 1 ? at(1) : 1, s = k === 6 ? mix(1.6, v.s, end) : mix(1, 1.6, Math.min(1, t)), h = k === 6 ? mix(0.7, v.h, end) : 0.7 * t, C = [s, h, 0, 1], B = [s * s, s * h, h * h - 1], inv = ([x, y]) => [(x - h * y) / s, y], tr = B[0] + B[2], de = B[0] * B[2] - B[1] * B[1], q = Math.sqrt(tr * tr - 4 * de), l = [(tr + q) / 2, (tr - q) / 2];
      const o = at(0), far = 40, wedge = (a, b, c) => g.poly([O, by(far, inv(a)), by(far, inv(b))], { c, fill: 0.16, w: 0, o }); wedge([1, 1], [1, -1], 'green'); wedge([-1, 1], [-1, -1], 'green'); wedge([1, 1], [-1, 1], 'red'); wedge([1, -1], [-1, -1], 'red'); g.axes({ step: 0, o: 0.4 });
      for (const r of [0.8, 1.7, 2.8]) for (const e of [1, -1]) { const f = (z) => [e * r * Math.cosh(z), r * Math.sinh(z)]; g.line(list(41, (i) => inv(f((i - 20) / 5.5))), { c: 'green', w: 2, o }); g.line(list(41, (i) => inv(f((i - 20) / 5.5).reverse())), { c: 'red', w: 2, o }); }
      if (k >= 1) note(g, `C^{\\mathsf T}AC = \\begin{bmatrix}${n1(B[0])} & ${n1(B[1])}\\\\ ${n1(B[1])} & ${n1(B[2])}\\end{bmatrix}`, 14, 264, 200, { t: 44, size: 14, o: at(1) }); if (k >= 2) { note(g, `\\text{eigenvalues } {${n1(l[0])}} \\text{ and } {${n1(l[1])}}`, 14, 24, 200, { size: 14, c: 'yellow', o: at(2) }); } if (k === 4) note(g, 'p + (n - p) = n', 260, 24, 130, { size: 14, c: 'green', o: at(4) }); if (k === 5) note(g, `\\text{pivots } {${n1(B[0])}},\\ {${n1(de / B[0])}}`, 250, 264, 140, { size: 14, c: 'pink', o: at(5) }); void C;
    },
  },
};
void sub; void through;
