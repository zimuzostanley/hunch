// Chapter 1: learning from data, and tensors.
import { F, N, bars, box, cells, chart, code, during, film, left, mix, range, slide, step, sum, words } from './lib.js';
const L = {}, add = film(L); export default L;

const X = [1, 2, 3, 4], Y = [1.3, 1.8, 3.5, 3.7], NEW = [[1.5, 1.4], [3.6, 3.7]], loss = (w) => sum(X.map((x, i) => (w * x - Y[i]) ** 2)), BEST = sum(X.map((x, i) => x * Y[i])) / sum(X.map((x) => x * x));
add(1, 'A model you can fit by hand', [
  'Four examples: an input x across, a target y upwards. We want a rule that gives y from x.',
  'Try the simplest rule, $\\hat y = wx$. It has one knob: turning w turns the line about the corner.',
  'Each red gap is an error. Square them and add: that single number, the loss, says how bad this w is.',
  'Turn the knob and mark the loss for each w. The marks trace a bowl, and training is the walk to its lowest point.',
  'The true test is on examples that were not used. The yellow ones are new: the gaps there tell how well the rule carries over.',
  'Move w yourself. Find the lowest loss, then look at the two new points.',
], [slide('w', '$w$', 0.2, 1.8, 0.6, 0.02)], (g, at, v, { hand }) => {
  const w = hand ? v.w : at(4) ? mix(1.8, BEST, at(4)) : at(3) ? mix(0.3, 1.8, at(3)) : mix(0.05, 0.6, at(1)) + 0 * at(2), W = !hand && at(3) && at(3) < 0.02 ? 0.3 : w;
  chart(g, [30, 40, 190, 215], [0, 5, 0, 5], (p) => {
    p.plot((x) => W * x, 0, 5, { c: 'blue', o: at(1) });
    X.forEach((x, i) => { p.line([[x, Y[i]], [x, W * x]], { c: 'red', w: 3, o: at(2) }); p.dot([x, Y[i]], { c: 'ink', o: during(at(0), i / 5, (i + 1.5) / 5) }); });
    NEW.forEach(([x, y]) => { p.line([[x, y], [x, W * x]], { c: 'yellow', w: 2, dash: true, o: at(4) }); p.dot([x, y], { c: 'yellow', o: at(4) }); });
  }, { xname: 'x', yname: 'y' });
  chart(g, [262, 100, 118, 155], [0.2, 1.8, 0, 30], (p) => { if (at(3)) { p.plot(loss, 0.2, at(4) || hand ? 1.8 : Math.max(0.21, W), { c: 'red', w: 2 }); p.dot([W, loss(W)], { c: 'red', r: 6 }); } }, { o: at(3), xname: 'w', yname: 'loss' });
  words(g, `w = ${F(W)}`, 262, 30, { c: 'blue', o: at(1), ...left }); words(g, `loss = ${F(loss(W))}`, 262, 52, { c: 'red', o: at(2), ...left });
  words(g, `on new ones ${F(sum(NEW.map(([x, y]) => (W * x - y) ** 2)))}`, 262, 74, { c: 'yellow', o: at(4), ...left });
});

const KIND = [['price', ['210', '340', '180', '260'], 'regression: the target is a quantity', 'loss: how far off, squared'], ['type', ['flat', 'house', 'flat', 'house'], 'classification: the target is one of a few names', 'loss: cross-entropy'], ['?', ['', '', '', ''], 'clustering: no target, only groups that lie close', 'loss: distance to the middle of the group'], ['action', ['wait', 'bid', 'wait', 'bid'], 'reinforcement: act, then see only a reward', 'aim: the largest sum of rewards']];
add('1.1', 'What is asked decides the problem', [
  'Four houses, two numbers each. The inputs stay the same through this whole lesson. Only the last column changes.',
  'If the last column is a price, being 5 too high is better than being 50 too high. That is regression.',
  'If it is a name from a short list, no name is nearer than another. That is classification.',
  'With no last column there is nothing to be right about. We can still look for groups: unsupervised learning.',
  'If the machine must act, nobody shows the right action. It gets a reward afterwards, and its actions change what it sees next.',
  'Slide through the four. The inputs never change; the target and the feedback name the problem.',
], [slide('k', 'question', 1, 4, 1)], (g, at, v, { hand }) => {
  const k = hand ? v.k - 1 : at(4) > 0.4 ? 3 : at(3) > 0.4 ? 2 : at(2) > 0.4 ? 1 : 0, now = hand ? 1 : k === 0 ? at(1) : Math.abs(at(k + 1) - 0.4) / 0.6, rows = [['70', '12'], ['140', '30'], ['55', '3'], ['120', '41']];
  ['size', 'age'].forEach((s, j) => words(g, s, 80 + j * 80, 38, { o: at(0) })); rows.forEach((w, i) => w.forEach((x, j) => box(g, x, 45 + j * 80, 52 + i * 38, 70, 32, { c: k === 2 && now > 0.3 ? (i % 2 ? 'green' : 'pink') : 'blue', o: during(at(0), i / 6, (i + 2) / 6) })));
  const [name, col, what, how] = KIND[k]; words(g, name, 292, 38, { c: 'yellow', o: now }); col.forEach((x, i) => box(g, x, 245, 52 + i * 38, 95, 32, { c: k === 2 ? 'faint' : 'yellow', o: now }));
  if (k === 2) rows.forEach((_, i) => g.dot([292, 68 + i * 38], { c: i % 2 ? 'green' : 'pink', r: 9, o: now }));
  words(g, what, 200, 232, { c: 'ink', o: now, size: 14 }); words(g, how, 200, 260, { o: now });
});

const FOLD = [[1, 12], [2, 6], [3, 4], [4, 3], [6, 2], [12, 1]], place = ([m, n], k, w = 30, h = 20) => { const i = Math.floor(k / n), j = k % n; return [200 + (j - n / 2) * w, 140 + (i - m / 2) * h]; };
const fold = (g, a, b, t, o = 1) => range(12, (k) => { const p = mix(place(a, k), place(b, k), t); box(g, String(k), p[0] + 1, p[1] + 1, 28, 18, { size: 12, c: ['blue', 'green', 'pink'][Math.floor(k / 4)], o }); });
add('1.2', 'One row of numbers, many shapes', [
  'Twelve numbers in a row. As a tensor this has one axis of length 12: shape (12,).',
  'Fold the row after every fourth number. Nothing was moved in memory; there are now two axes: shape (3, 4).',
  'Fold after every sixth instead: (2, 6). Any shape will do whose lengths multiply to 12.',
  'Written as reshape(-1, 6), the length for −1 is worked out: 12 / 6 = 2.',
  'Turning rows into columns is something else. The transpose of (3, 4) is also (4, 3), but the numbers come in another order.',
  'Slide through the shapes. Read along the rows each time: always 0, 1, 2 and so on.',
], [slide('s', 'shape', 0, 5, 2, 1, (i) => `(${FOLD[i].join(', ')})`)], (g, at, v, { hand }) => {
  const S = FOLD; let name = '(12,)';
  if (hand) { fold(g, S[v.s], S[v.s], 0); name = `(${S[v.s].join(', ')})`; }
  else if (at(4)) { const t = at(4); range(12, (k) => { const i = Math.floor(k / 4), j = k % 4, p = mix(place([2, 6], k), [110 + 30 * i, 100 + 20 * j], t); box(g, String(k), p[0] + 1, p[1] + 1, 28, 18, { size: 12, c: ['blue', 'green', 'pink'][i] }); const q = place([4, 3], k); box(g, String(k), q[0] + 71, q[1] + 1, 28, 18, { size: 12, c: ['blue', 'green', 'pink'][i], o: during(t, 0.5, 1) }); }); words(g, 'transpose of (3, 4)', 145, 200, { o: t }); words(g, 'reshape to (4, 3)', 275, 200, { o: during(t, 0.5, 1) }); name = ''; }
  else { const t = at(2) || at(1), from = at(2) ? S[2] : S[0], to = at(2) ? S[1] : S[2]; fold(g, from, to, t, during(at(0), 0, 1)); name = at(2) > 0.6 ? '(2, 6)' : at(1) > 0.6 ? '(3, 4)' : at(1) > 0.1 ? '' : '(12,)'; }
  code(g, name, 200, 45, { c: 'yellow', size: 18 }); code(g, 'x.reshape(-1, 6)', 200, 240, { o: at(4) > 0 ? 0 : at(3), c: 'ink' }); words(g, `${step(0, 12, at(3))} numbers, 6 to a row`, 200, 266, { o: at(4) > 0 ? 0 : at(3) });
});

add('1.3', 'Broadcasting', [
  'A column of shape (3, 1) and a row of shape (1, 4). What could their sum be?',
  'Where one of them has length 1, it is copied along that axis. The column spreads to the right.',
  'The row is copied downwards. Now both are (3, 4), and entries add in pairs.',
  'The rule: line the shapes up from the right. Each pair must be equal, or one of them must be 1.',
  'A trap: (3,) counts as (1, 3). Taking it from a (3, 1) column gives nine numbers, not three, and no error.',
  'Change the lengths. Every entry of the column meets every entry of the row.',
], [slide('m', 'rows', 1, 4, 3), slide('n', 'columns', 1, 5, 4)], (g, at, v, { hand }) => {
  const m = hand ? v.m : 3, n = hand ? v.n : at(4) > 0.3 ? 3 : 4, a = range(m, (i) => 10 * (i + 1)), b = range(n, (j) => j + 1), w = 36, x0 = 150, y0 = 90, t = at(1), u = at(2);
  a.forEach((x, i) => { box(g, String(x), 40, y0 + i * w, w - 3, w - 3, { c: 'blue', o: at(0) }); range(n, (j) => box(g, u > 0.6 ? String(x + b[j]) : String(x), mix(40, x0 + j * w, t), mix(y0 + i * w, y0 + i * w, t), w - 3, w - 3, { c: u > 0.6 ? 'green' : 'blue', o: t > 0 ? 1 : 0 })); });
  b.forEach((x, j) => { box(g, String(x), x0 + j * w, 40, w - 3, w - 3, { c: 'yellow', o: at(0) }); range(m, (i) => box(g, '', x0 + j * w, mix(40, y0 + i * w, u), w - 3, w - 3, { c: 'yellow', o: u < 1 && u > 0 ? 0.8 : 0 })); });
  code(g, `(${m}, 1) + (1, ${n})`, 200, 255, { o: at(0) }); code(g, `= (${m}, ${n})`, 340, 255, { c: 'green', o: hand ? 1 : at(3) }); words(g, 'a trap: nothing warns you', 90, 278, { c: 'red', o: hand ? 0 : at(4) });
  words(g, `${m * n} sums`, 360, 60, { c: 'green', o: during(u, 0.6, 1) });
});

const G = [[2, 1, 0, 3], [1, 4, 2, 1], [0, 2, 5, 1]];
add('1.4', 'Summing along an axis', [
  'A table of shape (3, 4). Axis 0 runs down the rows, axis 1 runs across the columns.',
  'Sum along axis 0: press the table flat from above. The three rows fall into one, and axis 0 is gone.',
  'What is left has shape (4,): one total for each column.',
  'Sum along axis 1: press from the side. One total for each row is left, shape (3,).',
  'With keepdims the pressed axis stays, with length 1: shape (3, 1). Then each row can be divided by its own total.',
  'Choose the axis and press. The axis you name is the one that disappears.',
], [slide('a', 'axis', 0, 1, 0), slide('t', 'press', 0, 1, 0.5, 0.05)], (g, at, v, { hand }) => {
  const axis = hand ? v.a : at(3) > 0 ? 1 : 0, t = hand ? v.t : axis ? at(3) : at(1), w = 42, x0 = 90, y0 = 50, done = t > 0.95, tot = axis ? G.map(sum) : G[0].map((_, j) => sum(G.map((r) => r[j])));
  G.forEach((r, i) => r.forEach((x, j) => { const o = (done ? 0 : 1) * during(at(0), (i + j) / 10, (i + j + 4) / 10); box(g, String(x), axis ? mix(x0 + j * w, x0 + 4 * w + 20, t) : x0 + j * w, axis ? y0 + i * w : mix(y0 + i * w, y0 + 3 * w + 14, t), w - 3, w - 3, { c: 'blue', o: t > 0.5 ? o * 0.6 : o }); }));
  if (done) tot.forEach((s, k) => { box(g, String(s), axis ? x0 + 4 * w + 20 : x0 + k * w, axis ? y0 + k * w : y0 + 3 * w + 14, w - 3, w - 3, { c: 'green' }); });
  if (!hand && at(4)) G.forEach((r, i) => r.forEach((x, j) => code(g, `${x}/${tot[i]}`, x0 + j * w + 20, y0 + i * w + 20, { size: 12, c: 'ink', o: at(4) })));
  words(g, 'axis 1', x0 + 2 * w, 32, { c: axis ? 'yellow' : 'soft', o: at(0) }); words(g, 'axis 0', 52, y0 + 1.5 * w, { c: axis ? 'soft' : 'yellow', o: at(0) });
  code(g, `A.sum(axis=${axis}${!hand && at(4) > 0.5 ? ', keepdims=True' : ''})`, 200, 250, { o: hand ? 1 : at(1) }); code(g, axis ? (!hand && at(4) > 0.5 ? '(3, 1)' : '(3,)') : '(4,)', 200, 276, { c: 'green', o: hand ? 1 : axis ? at(3) : at(2) });
});

add('1.5', 'Strides: a grid that is really a row', [
  'We draw a (3, 4) tensor as a grid. Memory has no grid: the twelve numbers lie in one long row.',
  'A step to the right in the grid is one step in memory. A step down is four. These are the strides, (4, 1).',
  'So element (2, 1) lies at 2 x 4 + 1 x 1 = 9. No search, one sum.',
  'To transpose, nothing is moved. Swap the strides to (1, 4) and the same row is read as a (4, 3) grid.',
  'Such a result is a view: change it and the original changes too. A clone gets a row of its own.',
  'Choose an element and find its place in the row.',
], [slide('i', 'row', 0, 2, 1), slide('j', 'column', 0, 3, 2)], (g, at, v, { hand }) => {
  const T = hand ? 0 : at(3), i = hand ? v.i : step(0, 2, at(2) || at(1)), j = hand ? v.j : at(2) ? step(3, 1, at(2)) : step(0, 3, at(1)), k = 4 * i + j, hot = !hand && (T || at(1) === 0) ? -1 : k, up = !hand && at(4) > 0.4;
  range(12, (q) => { const r = Math.floor(q / 4), c = q % 4, p = mix([115 + c * 44, 40 + r * 36], [135 + r * 44, 25 + c * 36], T), v9 = up && q === 9 ? '77' : String(q * 10), e = { c: q === hot ? 'yellow' : up && q === 9 ? 'red' : ['blue', 'green', 'pink'][r], size: 13, fill: q === hot ? 0.5 : 0.18 };
    box(g, v9, p[0], p[1], 41, 33, { ...e, o: during(at(0), 0, 0.5) }); box(g, v9, 20 + q * 30, 215, 28, 28, { ...e, size: 12, o: during(at(0), q / 24, q / 24 + 0.5) }); if (q === hot) g.line([[p[0] + 20, p[1] + 33], [34 + q * 30, 214]], { c: 'yellow', w: 1.5 }); });
  words(g, 'memory', 20, 258, { ...left, o: at(0) }); words(g, 'strides', 345, 70, { o: at(1) }); code(g, T > 0.5 ? '(1, 4)' : '(4, 1)', 345, 92, { o: at(1) });
  code(g, `${i} x 4 + ${j} x 1 = ${k}`, 225, 276, { c: 'yellow', o: hand ? 1 : T ? 0 : at(2) }); words(g, 'one write, seen through both', 225, 276, { c: 'red', o: hand ? 0 : at(4) });
});

const ROOF = ['tin', 'tile', '', 'tin'], AREA = [70, 90, null, 110];
add('1.6', 'From a messy table to numbers', [
  'A small table as it comes: an area is missing, and the roof is given in words. A model takes only numbers.',
  'The missing area gets the mean of the known ones, 90. That says as little as possible about the house.',
  'Then the column is centred and scaled, using the mean and the spread of the training rows only.',
  'Numbering the roofs 1, 2, 3 would claim that one is more than another. Instead each value gets a column of its own.',
  'A missing word is a value too: it gets its own column. One text column has become three.',
  'Give the roof column more kinds, and watch the table widen.',
], [slide('k', 'kinds of roof', 2, 5, 3)], (g, at, v, { hand }) => {
  const m = 90, s = Math.sqrt((400 + 0 + 400) / 3), y = (i) => 70 + i * 40; words(g, 'area', 60, 50, { o: at(0) });
  AREA.forEach((a, i) => { const z = at(2) > 0.5, val = a === null ? (at(1) > 0.4 ? (z ? 0 : m) : '') : z ? F((a - m) / s, 2) : a; box(g, val === '' ? '?' : String(val), 30, y(i), 60, 32, { c: a === null ? 'yellow' : 'blue', o: during(at(0), i / 6, (i + 2) / 6) }); });
  g.arrow([18, 86], [18, 86 + 80 * at(1)], { c: 'yellow', w: 2, o: hand || at(2) ? 0 : 1 });
  const kinds = hand ? v.k : 2, t = at(3), names = hand ? ['tin', 'tile', 'slate', 'reed', 'glass'].slice(0, kinds).concat('none') : ['tin', 'tile', 'none'], w = Math.min(60, 270 / names.length);
  words(g, 'roof', 150, 50, { o: at(0) * (1 - t) }); ROOF.forEach((r, i) => { const mine = r === '' ? names.length - 1 : names.indexOf(r) < 0 ? names.length - 1 : names.indexOf(r);
    box(g, r || '?', 120, y(i), 60, 32, { c: r ? 'green' : 'yellow', o: at(0) * (1 - t) }); names.forEach((n, j) => box(g, j === mine ? '1' : '0', mix(120, 115 + j * w, t), y(i), w - 4, 32, { c: j === mine ? 'green' : 'faint', o: t * (j === names.length - 1 && !hand ? 0.25 + 0.75 * at(4) : 1) })); });
  names.forEach((n, j) => words(g, n, 115 + j * w + w / 2 - 2, 50, { c: 'green', size: 12, o: during(t, 0.5, 1) * (j === names.length - 1 && !hand ? 0.36 + 0.64 * at(4) : 1) }));
  words(g, `${1 + names.length} numbers for each house`, 200, 262, { c: 'ink', o: hand ? 1 : at(4) }); words(g, 'mean 90, spread 16.3', 60, 240, { o: at(2) * (hand ? 1 : 1), size: 12, dx: 15 });
});
void bars; void cells; void N;
