// Lessons that go with chapters 13 and 14: compositions, pigeonholes, counting in two ways, preimages and jumps.
import { PIX, during, fix, link, mix, mod, range, show, steps, total, tour, turn } from './lib.js';

const dots = (g, x, ys, o, c = 'ink') => ys.forEach((y) => g.dot([x, y], { c, r: 7, o }));

export default {
  13.1: {
    title: 'What the round trip tells you', ...PIX,
    beats: [
      { say: 'Two maps in a row: $f$ from $X$ to $Y$, then $g$ from $Y$ to $Z$. Together they are one map from $X$ to $Z$.' },
      { say: 'Here $g \\circ f$ is injective: the two inputs finish in different places.' },
      { say: 'Could $f$ have merged them? Then $g$ would get one point and could not split it. So $f$ must be injective.' },
      { say: 'But $g$ itself does merge two points. Nobody noticed, because $f$ never visits the lower one.' },
      { say: 'Surjective works from the other end: every point of $Z$ is hit by the round trip, so it is hit by $g$. It says nothing about $f$.' },
      { say: 'Aim $f$ yourself. Injective passes back to the first map, surjective passes on to the second.' },
    ],
    controls: [{ id: 'a', label: 'first input goes to', min: 1, max: 3, step: 1, value: 1 }, { id: 'b', label: 'second input goes to', min: 1, max: 3, step: 1, value: 2 }],
    draw(g, at, v) {
      const xs = [70, 200, 330], X = [100, 180], Y = [70, 140, 210], Z = [100, 180], G = [0, 1, 1], end = at(5) > 0, merge = show(at, 2, 3), f = end ? [steps(at(5), [1, 3, 3], v.a) - 1, steps(at(5), [3, 3, 2], v.b) - 1] : [0, 1], hide = at(3), four = show(at, 4, 5);
      ['X', 'Y', 'Z'].forEach((s, i) => g.tex(s, [xs[i], 32], { size: 20, c: ['blue', 'yellow', 'green'][i] })); g.tex('f', [135, 44], { size: 17, c: 'soft', o: at(0) }); g.tex('g', [265, 44], { size: 17, c: 'soft', o: at(0) });
      f.forEach((y, i) => { const to = i === 1 && !end ? mix(Y[y], Y[0], Math.sin(Math.PI * Math.min(1, merge)) ** 2) : Y[y]; const target = i === 1 && merge > 0.02 && !end ? mix(Y[1], Y[0], during(merge, 0, 0.4) * (1 - during(merge, 0.75, 1))) : to; link(g, [xs[0], X[i]], [xs[1], target], 12, { c: i ? 'pink' : 'blue', upto: turn(at(0), i, 5) }); });
      G.forEach((z, y) => { const seen = f.includes(y), c = f[0] === y ? 'blue' : seen ? 'pink' : 'soft'; link(g, [xs[1], Y[y]], [xs[2], Z[z]], 12, { c: y === 2 && hide > 0 && !end ? 'red' : c, upto: turn(at(0), y + 2, 5), w: y === 2 && hide > 0 && !end ? 3 : 2 }); });
      dots(g, xs[0], X, 1); dots(g, xs[1], Y, 1); dots(g, xs[2], Z, 1); g.circle([xs[1], Y[2]], 14, { c: 'red', w: 2, o: show(at, 3, 4) });
      Z.forEach((y, i) => g.circle([xs[2], y], 14, { c: 'green', w: 2.5, o: turn(four, i, 2) }));
      const p = turn(show(at, 1, 2), 0, 1); [0, 1].forEach((i) => { if (p > 0 && p < 1 && !end) { const A = [xs[0], X[i]], B = [xs[1], Y[f[i]]], C = [xs[2], Z[G[f[i]]]]; g.dot(p < 0.5 ? mix(A, B, 2 * p) : mix(B, C, 2 * p - 1), { c: i ? 'pink' : 'blue', r: 5 }); } });
      const ends = f.map((y) => G[y]), inj = f[0] !== f[1], cinj = ends[0] !== ends[1], word = !end ? ['', 'g after f: injective', 'if f merged them, so would the round trip', 'g: not injective, all the same', 'every point of Z is hit by g'][[0, 1, 2, 3, 4].filter((i) => at(i) > 0).at(-1) ?? 0] : `f injective: ${inj ? 'yes' : 'no'}     round trip injective: ${cinj ? 'yes' : 'no'}`; g.text(word, [200, 262], { size: 14, c: end ? (cinj ? 'green' : 'red') : 'ink' });
      if (end) g.text(cinj ? 'both points of Z are hit, by the round trip and by g' : inj ? 'f keeps them apart, and g merges them' : 'merged by f, lost for good', [200, 284], { size: 12.5, c: 'soft' });
    },
  },
  13.2: {
    title: 'One more object than boxes', ...PIX,
    beats: [
      { say: 'Take 5 numbers, any you like. The claim: two of them differ by a multiple of 4.' },
      { say: 'Make 4 boxes, one for each remainder on division by 4.' },
      { say: 'Drop each number into the box of its remainder. Five numbers, four boxes: some box gets two.' },
      { say: 'Same box means same remainder. Subtract, and the remainder cancels: the difference is a multiple of 4.' },
      { say: 'With only 4 numbers there would be no guarantee: they could take one box each. The count is what forces the pair.' },
      { say: 'Shift all the numbers, or spread them out. The crowded box moves, but there always is one.' },
    ],
    controls: [{ id: 's', label: 'start', min: 1, max: 12, step: 1, value: 3 }, { id: 'd', label: 'gap', min: 1, max: 9, step: 1, value: 5 }],
    draw(g, at, v) {
      const end = at(5) > 0, base = end ? range(0, 4).map((i) => steps(at(5), [v.s, v.s + 1, v.s + 2, v.s + 3], v.s) + i * v.d) : [3, 8, 13, 22, 31], four = show(at, 4, 5), nums = base.map((n, i) => (i === 4 && four > 0.5 ? n : n)), drop = at(2), box = nums.map((n) => mod(n, 4)), X = (k) => 74 + 84 * k, count = [0, 0, 0, 0];
      range(0, 3).forEach((k) => { const o = turn(at(1), k, 4); g.line([[X(k) - 34, 150], [X(k) - 34, 232], [X(k) + 34, 232], [X(k) + 34, 150]], { c: 'soft', w: 2, o }); g.text(String(k), [X(k), 248], { size: 15, c: 'yellow', o }); }); g.text('remainder on division by 4', [200, 272], { size: 12.5, c: 'yellow', o: at(1) });
      const full = [0, 0, 0, 0]; box.forEach((b, i) => { if (!(i === 4 && four > 0.5)) full[b]++; }); nums.forEach((n, i) => { const k = box[i], h = count[k]++, a = [56 + 72 * i, 62], many = full[k], size = many > 3 ? 11 : 13, b = [X(k) + (many > 3 ? (h % 2 ? 14 : -14) : 0), many > 3 ? 218 - 26 * Math.floor(h / 2) : 216 - 26 * h], t = turn(drop, i, 5), p = mix(a, b, t), hot = many > 1 && at(3) > 0 && !(i === 4 && four > 0.5), o = (i === 4 ? 1 - four : 1); g.rect(p[0] - 14, p[1] - 12, 28, 24, { c: hot ? 'green' : 'blue', w: 1.5, fill: 0.2, o: turn(at(0), i, 5) * o }); g.text(String(n), p, { size, o: turn(at(0), i, 5) * o }); });
      const k = full.findIndex((c) => c > 1), pair = nums.filter((_, i) => box[i] === k && !(i === 4 && four > 0.5)).slice(0, 2); if (k >= 0 && pair.length > 1) g.text(`${pair[1]} − ${pair[0]} = ${pair[1] - pair[0]} = 4 × ${(pair[1] - pair[0]) / 4}`, [200, 118], { size: 15, c: 'green', o: at(3) * (1 - four) });
      g.text(full.every((c) => c < 2) ? 'one each: no pair' : 'still a pair here, but by luck', [200, 118], { size: 15, c: 'red', o: four }); g.text(`${full.reduce((a, b) => a + b)} numbers, 4 boxes`, [200, 26], { size: 14, c: 'soft', o: at(1) });
    },
  },
  13.3: {
    title: 'Count the same cells twice', ...PIX,
    beats: [
      { say: 'Five students and four clubs. A lit cell says: this student is in this club.' },
      { say: 'Count the lit cells row by row. Each total says how many clubs one student joined.' },
      { say: 'Now count them column by column. Each total is the size of one club.' },
      { say: 'The two grand totals agree. They have to: it is one set of cells, counted twice.' },
      { say: 'That turns a question about students into one about clubs. If each of 6 students joins 2 clubs of 3, there are $6 \\times 2 = 12$ cells, so 4 clubs.' },
      { say: 'Light any cell, or put one out. Both totals move together, whatever you do.' },
    ],
    controls: [{ id: 'k', label: 'cells lit', min: 0, max: 20, step: 1, value: 11 }],
    draw(g, at, v) {
      const s = 38, x0 = 116, y0 = 48, L0 = [[1, 0, 1, 0], [0, 1, 1, 0], [1, 1, 1, 0], [0, 0, 1, 1], [0, 1, 0, 1]], end = at(5) > 0, six = show(at, 4, 5), ord = [2, 8, 13, 0, 5, 19, 10, 6, 15, 9, 17, 4, 1, 12, 7, 18, 3, 14, 11, 16], n = Math.round(tour(at(5), v.k, 20)), L = end ? range(0, 4).map((i) => range(0, 3).map((j) => (ord.indexOf(4 * i + j) < n ? 1 : 0))) : L0, D = [[1, 1, 0, 0], [1, 0, 1, 0], [1, 0, 0, 1], [0, 1, 1, 0], [0, 1, 0, 1], [0, 0, 1, 1]], o1 = 1 - six;
      const grid = (M, o) => { if (o < 0.02) return; const h = M.length > 5 ? 33 : s; M.forEach((R, i) => R.forEach((c, j) => { const row = turn(at(1), i, M.length), col = turn(at(2), j, 4), lit = turn(at(0), 4 * i + j, 4 * M.length); g.rect(x0 + j * s + 2, y0 + i * h + 2, s - 4, h - 4, { c: c ? (col > 0.5 && !(at(3) > 0) ? 'yellow' : row > 0.5 && !(at(3) > 0) ? 'blue' : 'green') : 'soft', w: 1.2, fill: c ? 0.55 * lit : 0, o }); })); M.forEach((R, i) => { g.text(`student ${i + 1}`, [x0 - 12, y0 + (i + 0.5) * h], { size: 12.5, align: 'right', c: 'soft', o }); g.text(String(total(R)), [x0 + 4 * s + 20, y0 + (i + 0.5) * h], { size: 16, c: 'blue', o: o * turn(at(1), i, M.length) }); }); range(0, 3).forEach((j) => { g.text('ABCD'[j], [x0 + (j + 0.5) * s, y0 - 14], { size: 13, c: 'soft', o }); g.text(String(total(M.map((R) => R[j]))), [x0 + (j + 0.5) * s, y0 + M.length * h + 16], { size: 16, c: 'yellow', o: o * turn(at(2), j, 4) }); }); };
      grid(L, o1); grid(D, six); const sum = total((six > 0.5 ? D : L).map(total)), y = y0 + 6 * 33 + 38; g.text(`by rows: ${sum}`, [x0 - 6, y], { size: 14, align: 'right', c: 'blue', o: at(3) }); g.text(`by columns: ${sum}`, [x0 + 4 * s + 16, y], { size: 14, align: 'left', c: 'yellow', o: at(3) }); g.text('=', [x0 + 2 * s, y], { size: 18, c: 'green', o: at(3) });
    },
  },
  14.1: {
    title: 'A preimage can find a jump', view: [-3.2, 3.8, -1.9, 4.3], stretch: true,
    beats: [
      { say: 'An unbroken function. Later it will get a jump at $0$. How could you notice the jump by looking only at sets?' },
      { say: 'Choose an open interval $V$ of heights, and find its preimage: all the inputs whose outputs land in $V$.' },
      { say: 'For the unbroken function the preimage is an open interval. Each input in it has room on both sides.' },
      { say: 'Now give the function its jump, with the value at $0$ on the upper piece. The preimage changes: it starts at $0$ and includes it.' },
      { say: 'The input $0$ is in, but nothing just to its left is. No room on that side, so this preimage is not open.' },
      { say: 'Continuous means: the preimage of every open set is open. Slide $V$ and find which intervals catch the jump.' },
    ],
    controls: [{ id: 'c', label: 'middle of $V$', min: -1.2, max: 3.5, step: 0.1, value: 1.7, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const jump = at(3), gap = 1.4 * jump, f = (x) => 0.6 * x + (x < 0 ? 0 : gap), c = at(5) > 0 ? tour(at(5), v.c, 0) : 1.1, r = 0.7, lo = c - r, hi = c + r, wide = at(1), inv = (y, up) => (y - (up ? gap : 0)) / 0.6;
      g.rect(-3, lo, 6.4, hi - lo, { c: 'yellow', w: 0, fill: 0.14, o: wide }); g.line([[-3, 0], [3.4, 0]], { c: 'soft', w: 1.2 }); g.line([[0, -1.7], [0, 4]], { c: 'soft', w: 1.2 }); g.line([[0, lo], [0, hi]], { c: 'yellow', w: 6, o: wide }); g.tex('V', [-0.28, c], { size: 17, c: 'yellow', o: wide });
      g.line([[-2.9, f(-2.9)], [-0.001, f(-0.001)]], { c: 'blue', w: 3, upto: during(at(0), 0, 0.5) }); g.line([[0, gap], [3.3, f(3.3)]], { c: 'blue', w: 3, upto: during(at(0), 0.5, 1) }); g.dot([0, 0], { c: 'blue', r: 6, ring: true, o: jump }); g.dot([0, gap], { c: 'blue', r: 6, o: jump });
      const L = [Math.max(-2.9, inv(lo)), Math.min(0, inv(hi))], H = [Math.max(0, inv(lo, 1)), Math.min(3.3, inv(hi, 1))], left = L[0] < L[1] - 1e-6, right = H[0] < H[1] - 1e-6, both = left && right && L[1] > -1e-6 && H[0] < 1e-6, zero = gap > lo && gap < hi, isOpen = !(zero && !both), k = turn(at(1), 1, 2), y = -1.1; const col = isOpen ? 'green' : 'red';
      if (left) g.line([[L[0], y], [L[1], y]], { c: col, w: 7, upto: k, o: k }); if (right) g.line([[H[0], y], [H[1], y]], { c: col, w: 7, upto: k, o: k }); if (zero && !both) g.dot([0, y], { c: 'red', r: 7, o: k }); if (left && !both && L[1] < -1e-6) g.dot([L[1], y], { c: col, r: 5, ring: true, o: k }); if (right && H[0] > 1e-6) g.dot([H[0], y], { c: col, r: 5, ring: true, o: k });
      g.text('preimage of V', [-1.7, -1.55], { size: 12.5, c: col, o: k }); const ring = show(at, 4, 5); g.circle([0, y], 0.32 + 0.25 * (1 - ring), { c: 'red', w: 2, o: ring }); g.arrow([-1.5, -0.55], [-0.35, y + 0.12], { c: 'red', w: 2, o: ring, upto: ring }); g.text('no room here', [-2.1, -0.42], { size: 12.5, c: 'red', o: ring });
      g.text(!left && !right && !zero ? 'empty, and so open' : isOpen ? 'open' : 'not open', [2.3, -1.55], { size: 15, bold: true, c: col, o: turn(at(2), 0, 1) }); void link;
    },
  },
};
