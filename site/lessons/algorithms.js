// Moving pictures for the algorithms book, one idea per chapter. The stage is
// measured in pixels, 400 across and 300 down, except where a panel says so.
import { clamp, during, ease, mix } from './stage.js';
import { seeded, shuffle } from '../books/kit.js';

const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
const lesson = (n, title, beats, controls, draw, more = {}) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more }; };
const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
const upto = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i);
const total = (l) => l.reduce((a, b) => a + b, 0);
const comma = (x) => Math.round(x).toLocaleString('en-GB');
const dp = (x, d = 1) => String(Math.round(x * 10 ** d) / 10 ** d);
const lg = Math.log2;
/** Item i of n within one progress t: each starts as the one before ends. */
const step = (t, i, n) => during(t, i / n, (i + 1) / n);
const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
const mid = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
/** A labelled box round a centre point. */
const box = (g, p, w, t, s = '', { size = 13, textc = 'ink', ...o } = {}) => { g.rect(p[0] - w / 2, p[1] - t / 2, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, p, { size, c: textc, o: o.o ?? 1 }); };
/** An arrow between two discs of radius r, touching neither. */
const link = (g, a, b, { r = 14, ...o } = {}) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [((b[0] - a[0]) * r) / d, ((b[1] - a[1]) * r) / d]; g.arrow([a[0] + u[0], a[1] + u[1]], [b[0] - u[0], b[1] - u[1]], { w: 2, ...o }); };
/** Where each of n items is after s swaps of neighbouring or distant slots: [from, to, how far]. */
const swapped = (n, swaps, s) => { const at = upto(n), k = Math.min(swaps.length, Math.floor(s)); for (let i = 0; i < k; i++) { const [a, b] = swaps[i]; [at[a], at[b]] = [at[b], at[a]]; } const out = []; at.forEach((item, slot) => { out[item] = [slot, slot, 0]; }); if (k < swaps.length) { const [a, b] = swaps[k], f = ease(s - k); out[at[a]] = [a, b, f]; out[at[b]] = [b, a, f]; } return out; };

lesson(1, 'Why halving is so quick', [
  'Sixteen numbers lie face down, in increasing order. You’re looking for 61. How many must you turn over?',
  'Turn over one in the middle. It says 38, and that also tells you about cards you never touched.',
  'Everything to its left is smaller than 38. One look has ruled out half the row.',
  ['Do the same to what’s left. 55 is too small, 70 is too big, and only one card remains.', 4],
  'Count the cards still possible after each look. Halving makes the pile collapse.',
  'Turning cards over from the left rules out only one each time. That line falls far more slowly.',
  'Doubling the row costs halving just one more look. Choose a size and compare the two.',
], [slide('k', 'doublings', 4, 30, 10)], (g, at, v) => {
  const A = [3, 7, 12, 15, 19, 24, 29, 38, 44, 47, 52, 55, 61, 70, 78, 90], end = at(6), looks = [[7, 0, 15], [11, 8, 15], [13, 12, 15], [12, 12, 12]], open = [during(at(1), 0, 0.6), step(at(3), 0, 5), step(at(3), 2, 5), step(at(3), 4, 5)], out = [at(2), step(at(3), 1, 5), step(at(3), 3, 5), 0], o = 1 - end, down = 90 * (1 - during(at(4), 0, 0.4));
  A.forEach((a, i) => { const k = looks.findIndex((l) => l[0] === i), seen = k < 0 ? 0 : open[k], gone = Math.max(...out.map((t, j) => (i <= looks[j][0] && j !== 2 && i >= looks[j][1]) || (j === 2 && i >= 13) ? t : 0)), y = 34 + down + 12 * gone; g.rect(16 + i * 23, y, 20, 30, { c: a === 61 && seen > 0.5 ? 'green' : 'yellow', w: 1.5, fill: seen > 0.5 ? 0.1 : 0.45, o: at(0) * (1 - 0.8 * gone) * o }); if (seen > 0.5) g.text(a, [26 + i * 23, y + 15], { size: 12, o: (seen - 0.5) * 2 * (1 - 0.55 * gone) * o }); });
  words(g, 'looking for 61', 16, 16 + down, { c: 'soft', o: at(0) * o });
  const k = Math.round(v.k), n = end > 0 ? 2 ** k : 16, left = end > 0 ? upto(k + 2).map((i) => Math.floor(2 ** (k - i))) : [16, 8, 4, 1, 0], wide = end > 0 ? k + 2 : 16, X = (i) => 46 + (i * 330) / wide, Y = (m) => 262 - (m * 150) / n, show = at(4);
  g.line([[46, 104], [46, 262], [380, 262]], { c: 'soft', w: 1.5, o: show }); words(g, 'cards still possible', 96, 112, { c: 'soft', size: 12, o: show * (1 - at(5)) }); g.text('looks', [380, 278], { c: 'soft', size: 12, align: 'right', o: show });
  g.line(left.map((m, i) => [X(i), Y(m)]), { c: 'yellow', w: 3, upto: show }); left.forEach((m, i) => g.dot([X(i), Y(m)], { c: 'yellow', r: 4, o: during(show, i / left.length, (i + 0.4) / left.length) }));
  if (end === 0) left.slice(0, 4).forEach((m, i) => words(g, String(m), X(i) + 7, Y(m) - 7, { c: 'yellow', size: 12, o: during(show, i / 5, (i + 1) / 5) }));
  g.line([[X(0), Y(n)], [X(wide), Y(Math.max(0, n - wide))]], { c: 'red', w: 3, upto: at(5), dash: true }); g.text('one at a time', [380, end > 0 && k > 6 ? 98 : 176], { c: 'red', size: 13, align: 'right', o: at(5) }); g.text('halving', [X(end > 0 ? 2 : 4) + 14, end > 0 ? 200 : 244], { c: 'yellow', size: 13, align: 'left', o: at(5) });
  words(g, `${comma(n)} cards`, 16, 18, { size: 15, bold: true, o: end }); words(g, `halving: at most ${k + 1} looks`, 16, 42, { c: 'yellow', size: 15, o: end }); words(g, `one at a time: up to ${comma(n)}`, 16, 66, { c: 'red', size: 15, o: end });
});

lesson(2, 'What insertion sort is really counting', [
  'Six bars, to be put in order of height. Keep a sorted part on the left. At first it is just one bar.',
  ['Take the next bar and slide it left past every taller one. The left part is sorted again, and one bar longer.', 3],
  ['Repeat. What was true before each step is true after it, so when the bars run out the whole row is sorted.', 5],
  'What did that cost? Go back to the start, and join every pair that stands in the wrong order.',
  ['Now run it again. Sliding past one bar mends exactly one wrong pair, and disturbs no other.', 5],
  'So the cost is the number of wrong pairs: none for a sorted row, all of them for a reversed one. Slide between the two.',
], [slide('m', 'wrong pairs', 0, 15, 9)], (g, at, v) => {
  const vals = [5, 2, 6, 1, 4, 3], sweep = (a) => { const b = [...a], out = [], ends = []; for (let j = 1; j < b.length; j++) { for (let i = j; i > 0 && b[i - 1] > b[i]; i--) { [b[i - 1], b[i]] = [b[i], b[i - 1]]; out.push([i - 1, i]); } ends.push(out.length); } return [out, ends]; };
  const [sw, ends] = sweep(vals), end = at(5), again = at(4), X = (s) => 70 + s * 52, base = 254, top = (h) => base - h * 20;
  let items = vals, pos, s = 0, done = 1;
  if (end > 0) { const rev = [6, 5, 4, 3, 2, 1], [all] = sweep(rev); items = rev; pos = swapped(6, all, 15 - v.m * end); }
  else { const first = at(1) * ends[1] + at(2) * (9 - ends[1]), back = at(3); s = again > 0 ? again * 9 : back > 0 ? 9 * (1 - during(back, 0, 0.4)) : first; pos = swapped(6, sw, s); done = again > 0 ? 6 : back > 0 ? 0 : at(2) > 0 ? 3 + ends.slice(2).filter((e) => s >= e - 0.01).length : at(1) > 0.99 ? 3 : 1 + (at(1) > 0.6 ? 1 : 0); }
  const at_ = pos.map(([a, b, t]) => mix(a, b, t)), wrong = [];
  items.forEach((h, i) => items.forEach((k, j) => { if (at_[i] < at_[j] && h > k) wrong.push([at_[i], at_[j]]); }));
  items.forEach((h, i) => { const moving = pos[i][2] > 0 && pos[i][1] < pos[i][0], sortedPart = end === 0 && at(3) === 0 && at_[i] < done - 0.5; g.rect(X(at_[i]) - 19, top(h), 38, h * 20, { c: moving ? 'yellow' : sortedPart ? 'green' : 'blue', w: 0, fill: 0.85, o: at(0) }); mid(g, h, X(at_[i]), base - 11, { c: 'back', bold: true, size: 14, o: at(0) }); });
  const arcs = Math.max(during(at(3), 0.4, 1), end); wrong.forEach(([a, b], i) => { const h = 16 + (b - a) * 15; g.line(upto(21).map((k) => { const t = k / 20; return [mix(X(a), X(b), t), 126 - 4 * h * t * (1 - t)]; }), { c: 'red', w: 1.8, upto: end > 0 || again > 0 ? 1 : step(arcs, i, wrong.length), o: arcs > 0 ? 0.9 : 0 }); });
  g.line([[X(0) - 22, base + 6], [X(0) - 22 + 52 * Math.max(0, done) - 8, base + 6]], { c: 'green', w: 3, o: at(0) * (1 - at(3)) }); words(g, 'sorted so far', X(0) - 22, base + 22, { c: 'green', o: at(0) * (1 - at(3)) });
  g.text(again > 0 && end === 0 ? `slides ${Math.round(s)}, wrong pairs left ${9 - Math.round(s)}` : `wrong pairs: ${wrong.length}`, [200, 278], { c: 'red', size: 15, bold: true, o: arcs });
});

lesson(3, 'Why constants stop mattering', [
  'One program takes $20n$ steps, the other takes $n^2$. On inputs of up to ten items, the second is well ahead.',
  ['Now allow bigger inputs. Widen the window, and keep both curves in view.', 4],
  'They cross at $n = 20$. After that, $n^2$ is behind for good.',
  ['Widen it again. The line that looked so steep is now almost flat on the floor.', 4],
  'Put the $n^2$ program on a machine 5 times as fast. Its curve drops, and the crossing moves out to 100.',
  'So a constant can move the crossing but never remove it. Choose the constants, then widen the window until the picture settles.',
], [slide('c', 'steps per item', 1, 60, 20), slide('s', 'speed-up', 1, 10, 5), slide('N', 'window', 10, 1000, 150, 10)], (g, at, v) => {
  const end = at(5), c = end ? mix(20, v.c, end) : 20, s = end ? mix(5, v.s, end) : mix(1, 5, at(4)), N = mix(mix(mix(10, 40, at(1)), 200, at(3)), v.N, end), top = Math.max(c * N, (N * N) / s) * 1.06, cross = c * s;
  g.panel([46, 26, 340, 232], [0, N, 0, 1], () => { g.line([[0, 1], [0, 0], [N, 0]], { c: 'soft', w: 2 }); g.plot((n) => (c * n) / top, 0, N, { c: 'blue', upto: at(0), w: 3 }); g.plot((n) => (n * n) / s / top, 0, N, { c: 'red', upto: at(0), w: 3 }); if (cross < N) { g.line([[cross, 0], [cross, (c * cross) / top]], { c: 'yellow', dash: true, w: 1.5, o: at(2) }); g.dot([cross, (c * cross) / top], { c: 'yellow', o: at(2) }); } });
  const X = (n) => 46 + (340 * n) / N;
  for (const f of [0.5, 1]) mid(g, String(Math.round(N * f)), X(N * f), 272, { c: 'soft', size: 12, align: f === 1 ? 'right' : 'center' });
  mid(g, 'input size n', 216, 288, { c: 'soft', size: 12 }); words(g, 'steps', 14, 14, { c: 'soft', size: 12 });
  words(g, `${Math.round(c)}n`, 60, 40, { c: 'blue', size: 16, bold: true, o: at(0) }); words(g, s > 1.01 ? `n² ÷ ${dp(s)}` : 'n²', 110, 40, { c: 'red', size: 16, bold: true, o: at(0) });
  words(g, cross < N ? `they cross at n = ${Math.round(cross)}` : `they cross at n = ${Math.round(cross)}, outside`, 60, 62, { c: 'yellow', o: Math.max(at(2) * (1 - at(4)) * (Math.abs(cross - 20) < 0.5 ? 1 : 0), during(at(4), 0.8, 1)) });
});

lesson(4, 'Where n log n comes from', [
  'Merge sort splits 16 items in two, sorts each half, and merges them. The final merge handles all 16 items once.',
  'Each half was sorted the same way. Its merge handles 8 items, and there are two of them: 16 again.',
  ['Further down the pieces get smaller, but there are more of them. Every level has the same width.', 4],
  'How many levels? Only as many as the times 16 can be halved before reaching 1. That’s 4.',
  'So the work is a rectangle, $n$ wide and $\\lg n$ tall. That’s all $n \\lg n$ means here.',
  'The balance is delicate. If each piece made $a$ pieces of half its size, instead of 2, which level would do the most work?',
], [slide('a', 'pieces $a$', 1, 4, 3)], (g, at, v) => {
  const end = at(5), a = end ? v.a : 2, rows = 4, grow = [at(0), at(1), during(at(2), 0, 0.5), during(at(2), 0.5, 1)], rel = upto(rows).map((i) => (a / 2) ** i), most = Math.max(...rel), W = 300, sum = total(rel) * 16;
  upto(rows).forEach((i) => { const w = (W * mix(1, rel[i] / (end ? most : 1), end)), n = Math.round(a ** i), y = 34 + i * 44, x = 52 + (W - w) / 2, pw = w / n; for (let k = 0; k < n; k++) { const t = grow[i], from = 52 + (W * Math.floor(k / a)) / a ** Math.max(0, i - 1), px = i && t < 1 ? mix(from, x + k * pw, t) : x + k * pw; g.rect(px + 0.5, mix(y - (i ? 44 : 0), y, t), Math.max(0.5, pw - (pw > 4 ? 2 : 0.5)), 30, { c: 'blue', w: 0, fill: 0.8, o: t }); if (pw > 17) mid(g, 16 / 2 ** i, px + pw / 2, mix(y - (i ? 44 : 0), y, t) + 15, { size: 13, bold: true, c: 'back', o: during(t, 0.6, 1) }); } mid(g, dp(rel[i] * 16), 374, y + 15, { c: 'yellow', size: 14, bold: true, o: during(grow[i], 0.5, 1) }); });
  mid(g, 'level', 26, 16, { c: 'soft', size: 12, o: at(3) }); upto(rows).forEach((i) => mid(g, i + 1, 26, 49 + i * 44, { c: 'green', size: 15, bold: true, o: step(at(3), i, rows) })); mid(g, 'work', 374, 16, { c: 'yellow', size: 12, o: at(0) });
  const r = at(4) * (1 - end); g.rect(52, 30, 300, 172 * at(4), { c: 'yellow', fill: 0.06, w: 2.5, o: r }); mid(g, `16 wide, 4 tall: 16 × lg 16 = 64 steps`, 200, 226, { c: 'yellow', size: 15, o: r });
  mid(g, `each level does ${dp(a / 2)} times the work of the one above`, 200, 224, { size: 14, o: end }); mid(g, `total ${dp(sum)}: ${a < 2 ? 'the top level does the most' : a > 2 ? 'the bottom level does the most' : 'shared equally by all levels'}`, 200, 248, { c: 'yellow', size: 14, bold: true, o: end });
  mid(g, a === 1 ? 'grows like n' : a === 2 ? 'grows like n lg n' : a === 4 ? 'grows like n²' : `grows like n to the power lg 3 ≈ ${dp(lg(3), 2)}`, 200, 272, { c: 'green', size: 14, o: end });
});

lesson(5, 'How often does the best so far change?', [
  'Forty candidates turn up in random order. Each dot is one of them, and higher is better.',
  ['You hire anyone who beats everybody so far, and pay each time. The line is the best so far.', 4],
  'It climbs only a few times. To see why, look at the first five people, and nobody else.',
  'Each of the five is equally likely to be the best of them. So the fifth is hired with chance one in five.',
  'The same goes for every place: candidate $i$ is hired with chance $1/i$. The chances fade quickly.',
  'Add up the chances and you have the average number of hires. It grows like a logarithm. Shuffle, and lengthen the queue.',
], [slide('n', 'candidates', 5, 100, 40), slide('s', 'shuffle', 1, 40, 4)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 40, r = seeded((end ? v.s : 4) * 101 + 3), q = shuffle(r, upto(n)), X = (i) => 24 + ((i + 0.5) * 356) / n, Y = (h) => 150 - (h * 126) / n, best = [], path = []; let top = -1, H = 0;
  q.forEach((h, i) => { if (h > top) { if (top >= 0) path.push([X(i), Y(top)]); top = h; best.push(i); path.push([X(i), Y(h)]); } }); path.push([X(n - 0.5), Y(top)]); for (let i = 1; i <= n; i++) H += 1 / i;
  const see = at(1), at5 = at(2) * (1 - at(4));
  g.rect(X(-0.5), 16, X(4.5) - X(-0.5), 142, { c: 'green', w: 1.5, fill: 0.12, o: at5 });
  g.line(path, { c: 'yellow', w: 2, upto: see }); q.forEach((h, i) => { const hired = best.includes(i), on = i < n * at(0) ? 1 : 0; g.dot([X(i), Y(h)], { c: hired && see * n > i ? 'yellow' : 'soft', r: hired && see * n > i ? 5 : n > 60 ? 2.4 : 3.2, o: on * (i < 5 ? 1 : 1 - 0.7 * at5) }); });
  mid(g, 'the best of these five is equally likely', 220, 184, { c: 'green', o: at5 }); mid(g, 'to be in any of the five places', 220, 202, { c: 'green', o: at5 });
  const slot = during(at(3), 0, 0.8) * (1 - at(4)); if (slot > 0) { upto(5).forEach((i) => { const on = Math.min(4, Math.floor(slot * 5)) === i; g.rect(150 + i * 28, 222, 24, 24, { c: i === 4 ? 'yellow' : 'soft', w: 1.5, fill: on ? 0.8 : 0.15, o: 1 - at(4) }); mid(g, i + 1, 162 + i * 28, 234, { size: 12, c: on ? 'back' : 'ink', o: 1 - at(4) }); }); mid(g, 'chance 1/5', 220, 264, { c: 'yellow', o: 1 - at(4) }); }
  const bar = at(4); g.line([[24, 262], [380, 262]], { c: 'soft', w: 1.5, o: bar }); upto(n).forEach((i) => g.rect(X(i) - 160 / n, 262 - (72 * bar) / (i + 1), 320 / n, (72 * bar) / (i + 1), { c: 'blue', w: 0, fill: 0.9, o: bar })); words(g, '1, 1/2, 1/3, 1/4, ...', 84, 206, { c: 'blue', o: bar * (1 - end) }); mid(g, 'chance of being hired, by place in the queue', 202, 280, { c: 'soft', size: 12, o: bar });
  words(g, `hired this time: ${best.length}`, 170, 186, { c: 'yellow', size: 14, o: end }); words(g, `average over all orders: ${dp(H, 2)}`, 170, 208, { c: 'blue', size: 14, o: end });
});

lesson(6, 'Why a heap can be built in linear time', [
  'In a heap, no child is larger than its parent. Here are fifteen numbers with no order at all. How much work to fix them?',
  'Start at the bottom. The eight leaves have no children, so they’re already fine. More than half of the numbers need no work.',
  ['One row up, let each number sink below larger children. It can fall one step at most. Four numbers, four steps.', 3.4],
  ['Next row: two numbers, two steps each at most. Then the root alone can fall three.', 4.4],
  'Stack up the longest possible falls. Many numbers fall a little, and only a few fall far: 11 steps for 15 numbers.',
  'Working from the top down would be the opposite. The crowded bottom row would each climb the whole way: 34 steps.',
  'Now grow the tree. Bottom up stays under one step per number, however large it gets. Top down doesn’t.',
], [slide('h', 'levels', 2, 20, 4)], (g, at, v) => {
  const A = [4, 9, 12, 3, 15, 7, 1, 10, 6, 2, 8, 14, 5, 11, 13], b = [...A], sw = [], marks = [0]; for (const row of [[6, 5, 4, 3], [2, 1], [0]]) { for (let i of row) for (;;) { const c = [2 * i + 1, 2 * i + 2].filter((k) => k < 15 && b[k] > b[i]); if (!c.length) break; const k = c.reduce((x, y) => (b[y] > b[x] ? y : x)); [b[i], b[k]] = [b[k], b[i]]; sw.push([i, k]); i = k; } marks.push(sw.length); }
  const end = at(6), o = 1 - end, s = mix(0, marks[1], at(2)) + mix(0, marks[3] - marks[1], at(3)), pos = swapped(15, sw, s), row = (i) => Math.floor(lg(i + 1)), P = (i) => { const d = row(i), k = i + 1 - 2 ** d; return [200 + ((k + 0.5) / 2 ** d - 0.5) * 368, 24 + d * 44]; };
  upto(14).forEach((i) => g.line([P(i + 1), P(i >> 1)], { c: 'faint', w: 2, o: at(0) * o }));
  const fine = [during(at(3), 0.8, 1), during(at(3), 0.4, 0.6), at(2) > 0.95 ? 1 : 0, at(1)]; A.forEach((x, i) => { const [a, c, t] = pos[i], p = mix(P(a), P(c), t), ok = fine[row(t > 0.5 ? c : a)]; g.node(String(x), p, { c: t > 0 && t < 1 ? 'yellow' : ok > 0.5 ? 'green' : 'soft', o: at(0) * o, r: 13 }); });
  const up = [[8, 0], [4, 1], [2, 2], [1, 3]], stack = at(4) * o, rowsShown = [at(1), at(2), during(at(3), 0, 0.5), during(at(3), 0.5, 1)];
  const lines = (list, y, c, t) => { let k = 0; list.forEach(([n, f]) => { for (let i = 0; i < n * f; i++) g.rect(150 + (k + i) * 6.6, y, 5.6, 14, { c, w: 0, fill: 0.9, o: during(t, (k + i) / 38, (k + i + 4) / 38) * o }); k += n * f; }); };
  words(g, 'falling, bottom up: 11', 10, 222, { c: 'green', size: 12, o: stack }); lines(up, 215, 'green', at(4)); words(g, 'climbing, top down: 34', 10, 252, { c: 'red', size: 12, o: at(5) * o }); lines([[8, 3], [4, 2], [2, 1]], 245, 'red', at(5));
  if (at(4) < 1) up.forEach(([n, f], i) => i < 4 && mid(g, `${n} × ${f}`, 50 + i * 100, 214, { c: 'green', size: 14, o: rowsShown[i] * (1 - during(at(4), 0, 0.3)) })); if (at(4) < 1) mid(g, 'numbers × furthest fall', 200, 240, { c: 'soft', size: 12, o: at(1) * (1 - during(at(4), 0, 0.3)) });
  if (end > 0) { const h = v.h, N = 2 ** h - 1; let down = 0, climb = 0; upto(h).forEach((d) => { down += 2 ** d * (h - 1 - d); climb += 2 ** d * d; }); words(g, `${comma(N)} numbers`, 24, 30, { size: 17, bold: true, o: end }); const line = (y, s, c, t) => { words(g, s, 24, y, { c, size: 14, o: end }); g.rect(24, y + 14, (352 * t) / 19, 22, { c, w: 0, fill: 0.85, o: end }); words(g, `${t < 1 ? Math.floor(t * 1000) / 1000 : dp(t, 3)} steps each`, 24, y + 52, { c, size: 14, bold: true, o: end }); }; line(74, `bottom up: at most ${comma(down)} steps`, 'green', down / N); line(168, `top down: at most ${comma(climb)} steps`, 'red', climb / N); }
});

lesson(7, 'How often do two keys meet?', [
  'Here are twelve keys in sorted order. Quicksort picks one at random as the pivot, and compares every other key with it.',
  'Smaller keys go to one side, larger keys to the other. From now on, the two sides never meet.',
  'Will 3 and 9 ever be compared? Go back to the start and follow just those two.',
  'If the pivot is 11, both go to the same side. Nothing has been decided, and they stay together.',
  'If the pivot is 6, it lands between them. They’re separated for good, without having met.',
  'So it all depends on which of the keys 3 to 9 is picked first. Two of the seven, 3 and 9 themselves, make them meet: 2 in 7.',
  'Neighbours always meet. Distant keys rarely do. Choose two keys, and see how the chance falls away from the diagonal.',
], [slide('i', 'first key', 1, 11, 3), slide('j', 'second key', 2, 12, 9)], (g, at, v) => {
  const end = at(6), a = end ? Math.min(v.i, v.j - 1) : 3, b = end ? Math.max(v.j, a + 1) : 9, back = at(2), X = (k) => 24 + (k - 0.5) * 29.3, first = at(0) * (1 - during(back, 0, 0.4)), split = at(1) * (1 - during(back, 0, 0.4)), hi = at(3) * (1 - during(at(4), 0, 0.3)), lo = at(4) * (1 - during(at(5), 0, 0.3)), n = b - a + 1, low = 80 * (1 - during(at(5), 0, 0.4));
  upto(12).forEach((i) => { const k = i + 1, pair = back > 0 && (k === a || k === b), piv = (first > 0.4 && k === 7) || (hi > 0.4 && k === 11) || (lo > 0.4 && k === 6), dx = split * (k < 7 ? -4 : k > 7 ? 4 : 0) + lo * (k < 6 ? -4 : k > 6 ? 4 : 0) + hi * (k < 11 ? -4 : k > 11 ? 4 : 0), dy = 26 * Math.max(split * (k !== 7 ? 1 : 0), hi * (k !== 11 ? 1 : 0), lo * (k !== 6 ? 1 : 0)); g.node(k, [X(k) + dx, 40 + dy + low], { r: 12, c: piv ? 'yellow' : pair ? 'green' : at(5) > 0 && k > a && k < b ? 'red' : 'blue', o: during(at(0), i / 24, i / 24 + 0.3) }); });
  mid(g, 'pivot 7', X(7), 18 + low, { c: 'yellow', o: first }); mid(g, 'pivot 11: still together', X(9), 18 + low, { c: 'yellow', o: hi }); mid(g, 'pivot 6: parted', X(6), 18 + low, { c: 'yellow', o: lo });
  if (split > 0) { g.rect(X(1) - 20, 48 + low, X(6) - X(1) + 32, 36, { c: 'soft', w: 1.5, fill: 0.05, o: split }); g.rect(X(8) - 12, 48 + low, X(12) - X(8) + 30, 36, { c: 'soft', w: 1.5, fill: 0.05, o: split }); }
  const br = at(5); g.line([[X(a), 62], [X(a), 70], [mix(X(a), X(b), br), 70], [mix(X(a), X(b), br), 62]], { c: 'ink', w: 1.5, o: br });
  const S = 14, x0 = 24, y0 = 100, o = Math.max(0, during(br, 0.3, 1)); for (let i = 1; i <= 12; i++) for (let j = i + 1; j <= 12; j++) g.rect(x0 + (j - 1) * S, y0 + (i - 1) * S, S - 1.5, S - 1.5, { c: i === a && j === b ? 'yellow' : 'blue', w: i === a && j === b ? 2 : 0, fill: 0.08 + 0.92 / ((j - i + 1) / 2), o: during(end > 0 ? 1 : br, 0.2 + (j - i) / 20, 0.5 + (j - i) / 20) });
  mid(g, 'one square for each pair, brighter for a better chance', 200, 288, { c: 'soft', size: 12, o });
  g.tex(`\\frac{2}{${n}} = ${dp(2 / n, 3)}`, [300, 142], { size: 22, c: 'yellow', o }); mid(g, `chance that ${a} and ${b} meet`, 296, 106, { size: 13, o });
  const sum = 2 * 13 * total(upto(12).map((i) => 1 / (i + 1))) - 48; mid(g, `all pairs together: ${dp(sum)}`, 300, 192, { size: 13, c: 'blue', o: end }); mid(g, 'comparisons on average', 300, 210, { size: 13, c: 'blue', o: end }); mid(g, 'out of 66 pairs', 300, 228, { size: 13, c: 'blue', o: end });
});

lesson(8, 'Why no sort by comparing can beat n log n', [
  'Four cards, a, b, c and d, can lie in 24 orders. One of these is the truth, but you don’t know which.',
  'Ask one question: does a come before b? The answer is yes, and it rules out half the orders at a stroke.',
  'Ask about c and d, then about a and c. Each answer again removes half of what was left.',
  ['Three orders can’t be halved exactly. Two questions finish the job: five in all.', 3.4],
  'Whatever you ask, the unlucky answer leaves at least half. So $h$ questions tell apart $2^h$ orders at most. For 24, four questions are too few.',
  'With $n$ cards there are $n!$ orders, and the number of halvings needed is $\\lg(n!)$. Watch how closely it follows $n \\lg n$.',
], [slide('n', 'cards', 2, 24, 10)], (g, at, v) => {
  const perms = (s) => (s.length < 2 ? [s] : [...s].flatMap((c) => perms(s.replace(c, '')).map((p) => c + p))), all = perms('abcd'), asks = [['a', 'b'], ['c', 'd'], ['a', 'c'], ['b', 'd'], ['c', 'b']], when = [at(1), during(at(2), 0, 0.5), during(at(2), 0.5, 1), during(at(3), 0, 0.5), during(at(3), 0.5, 1)], end = at(5), o = 1 - end;
  const cut = all.map((p) => asks.findIndex(([x, y]) => p.indexOf(x) > p.indexOf(y))), left = asks.map((_, i) => cut.filter((c) => c < 0 || c > i).length);
  all.forEach((p, i) => { const x = 22 + (i % 6) * 60, y = 18 + Math.floor(i / 6) * 34, gone = cut[i] < 0 ? 0 : when[cut[i]], won = cut[i] < 0 ? when[4] : 0; box(g, [x + 28, y + 14 + 6 * gone], 52, 27, p, { c: won > 0.5 ? 'green' : 'blue', size: 15, fill: 0.2 + 0.4 * won, o: during(at(0), i / 40, i / 40 + 0.4) * (1 - 0.88 * gone) * o }); });
  asks.forEach(([x, y], i) => { const X = 67 + i * 66; mid(g, `${x} < ${y}?`, X, 178, { c: 'yellow', size: 14, o: when[i] * o }); });
  const counts = [24, ...left]; counts.forEach((c, i) => { const t = i ? when[i - 1] : at(0); mid(g, c, 34 + i * 66, 204, { size: 15, bold: true, o: t * o }); if (i < 5) g.arrow([48 + i * 66, 204], [87 + i * 66, 204], { c: 'soft', w: 1.8, o: when[i] * o }); }); words(g, 'orders still possible', 24, 228, { c: 'soft', size: 12, o: at(0) * o });
  if (at(4) > 0 && o > 0) { words(g, 'orders that h questions can tell apart', 24, 254, { c: 'green', size: 12, o: at(4) * o }); upto(6).forEach((i) => mid(g, 2 ** i, 34 + i * 66, 276, { c: 2 ** i < 24 ? 'red' : 'green', size: 15, bold: true, o: step(at(4), i, 6) * o })); }
  if (end > 0) { const n = v.n, f = (m) => { let s = 0; for (let k = 2; k <= m; k++) s += lg(k); return s; }, top = 24 * lg(24), xs = upto(24).map((i) => i + 1); g.panel([46, 60, 334, 200], [1, 24, 0, top], () => { g.line([[1, top], [1, 0], [24, 0]], { c: 'soft', w: 2, o: end }); g.line(xs.map((m) => [m, m * lg(m)]), { c: 'soft', w: 2, dash: true, upto: end }); g.line(xs.map((m) => [m, f(m)]), { c: 'yellow', w: 3, upto: end }); g.dot([n, f(n)], { c: 'yellow', o: end }); }); words(g, `${n} cards need at least ${Math.ceil(f(n) - 1e-9)} questions`, 20, 20, { c: 'yellow', size: 15, bold: true, o: end }); words(g, `n lg n = ${dp(n * lg(n))}`, 20, 44, { c: 'soft', size: 14, o: end }); g.text('n lg n', [300, 104], { c: 'soft', size: 13, align: 'right', o: end }); g.text('lg(n!)', [364, 168], { c: 'yellow', size: 13, o: end }); g.text('number of cards', [380, 278], { c: 'soft', size: 12, align: 'right', o: end }); }
});

lesson(9, 'A pivot that can’t be too bad', [
  'To find the median quickly, we need a pivot that throws away a good share every time. A random one might be the smallest of all.',
  'Put the numbers in columns of five, and sort each column. That’s cheap: the columns are tiny.',
  'Now look only at the middle row, the median of each column.',
  ['Slide whole columns until those medians are in order. The middle one, $x$, will be the pivot.', 4],
  'Everything above and to the left is smaller than some median, and that median is no larger than $x$. So all of it is smaller.',
  'In the same way, everything below and to the right is larger. Whichever side we don’t need, a whole block goes.',
  'The two calls left over must add up to less than the whole. Compare group sizes: columns of 3 just fail. Reshuffle too.',
], [slide('q', 'column size', 3, 11, 5, 2), slide('s', 'shuffle', 1, 30, 2)], (g, at, v) => {
  const end = at(6), r = seeded((end ? v.s : 2) * 77 + 5), q = shuffle(r, upto(99).map((i) => i + 1)).slice(0, 35), cols = upto(7).map((c) => q.slice(c * 5, c * 5 + 5)), srt = cols.map((c) => [...c].sort((a, b) => a - b)), rank = srt.map((c) => srt.filter((d) => d[2] < c[2]).length), x = srt[rank.indexOf(3)][2], W = 46, T = 30, X0 = 40, Y0 = 16 + 44 * (1 - during(end, 0, 0.5));
  const sort = at(1), order = at(3), small = at(4), large = at(5);
  cols.forEach((c, i) => c.forEach((val) => { const j0 = c.indexOf(val), j1 = srt[i].indexOf(val), X = X0 + mix(i, rank[i], order) * W, Y = Y0 + mix(j0, j1, sort) * T, less = rank[i] <= 3 && j1 <= 2 && val !== x, more = rank[i] >= 3 && j1 >= 2 && val !== x, med = j1 === 2; const c1 = val === x && order > 0.9 ? 'yellow' : less && small > 0.3 ? 'blue' : more && large > 0.3 ? 'red' : med && at(2) > 0.3 ? 'green' : 'soft'; const lit = val === x && order > 0.9 ? 0.75 : less ? 0.12 + 0.55 * small : more ? 0.12 + 0.55 * large : 0.12; g.rect(X + 2, Y + 2, W - 4, T - 4, { c: c1, fill: Math.max(lit, med ? 0.3 * at(2) : 0), w: 1.5, o: at(0) }); mid(g, val, X + W / 2, Y + T / 2, { size: 14, bold: val === x && order > 0.9, c: val === x && order > 0.9 ? 'back' : 'ink', o: at(0) }); }));
  words(g, 'smaller than x: 11 for certain', 40, Y0 + 168, { c: 'blue', o: small * (1 - end) }); g.text('larger: 11', [362, Y0 + 168], { c: 'red', size: 13, align: 'right', o: large * (1 - end) });
  if (at(2) > 0 && at(3) === 0) g.text('medians', [200, Y0 + 168], { c: 'green', size: 13, o: at(2) });
  if (end > 0) { const p = v.q, a = 1 / p, keep = 1 - (p + 1) / 2 / (2 * p), S = 250; g.rect(40, 214, S * a * end, 24, { c: 'green', w: 0, fill: 0.85, o: end }); g.rect(40 + S * a, 214, S * keep * end, 24, { c: 'blue', w: 0, fill: 0.85, o: end }); g.line([[40 + S, 206], [40 + S, 246]], { c: 'ink', w: 2, o: end }); words(g, 'all n', 46 + S, 226, { size: 13, o: end }); words(g, `find x: ${dp(a, 3)}`, 40, 260, { c: 'green', o: end }); words(g, `then at most ${dp(keep, 3)}`, 150, 260, { c: 'blue', o: end }); words(g, a + keep < 0.9999 ? `together ${dp(a + keep, 3)} of n, so the work shrinks` : 'together all of n, so the work never shrinks', 40, 282, { c: a + keep < 0.9999 ? 'yellow' : 'red', size: 14, bold: true, o: end }); words(g, p === 5 ? 'columns of 5:' : `columns of ${p} (the picture has 5):`, 40, 196, { size: 14, o: end }); }
});

/** Forty slots filled by linear probing. Returns the slots, and where each key was sent and landed. */
const probing = (keys, seed, m = 40) => { const r = seeded(seed), T = Array(m).fill(false), went = []; for (let k = 0; k < keys; k++) { const h = Math.floor(r() * m); let s = h, n = 1; while (T[s]) { s = (s + 1) % m; n++; } T[s] = true; went.push([h, s, n]); } return { T, went }; };
const walk = (T) => { const m = T.length; return total(T.map((_, h) => { let n = 1, s = h; while (T[s]) { s = (s + 1) % m; n++; } return n; })) / m; };
const crowding = upto(39).map((k) => total(upto(60).map((s) => walk(probing(k, s + 1).T))) / 60);

lesson(11, 'Why a full hash table crawls', [
  'A key is sent to one of forty slots, seemingly at random. If the slot is taken, it walks right to the first gap.',
  ['Drop in fourteen keys. Most of them find their slot empty and stop at once.', 3.6],
  'But taken slots join up into runs. A key sent anywhere in a run must walk to its end.',
  'And it then settles there, making the run longer. A long run is a bigger target, so long runs grow fastest.',
  'So the average walk doesn’t rise in step with the keys. It stays short for a long time, then shoots up.',
  'That’s why a table is enlarged well before it is full. Add keys yourself, and watch the walk as the last gaps close.',
], [slide('k', 'keys', 0, 38, 20), slide('s', 'draw', 1, 20, 1)], (g, at, v) => {
  const end = at(5), K = end ? v.k : at(3) > 0 ? 15 : 14, { T, went } = probing(K, end && v.s > 1 ? v.s : 474), low = 74 * (1 - during(at(4), 0, 0.4)), X = (i) => 20 + (i % 10) * 36, Y = (i) => 34 + low + Math.floor(i / 10) * 30, slots = upto(40);
  const full = probing(14, 474).T, runs = []; slots.forEach((i) => { if (full[i] && !full[(i + 39) % 40]) { let n = 0; while (full[(i + n) % 40]) n++; runs.push([i, n]); } }); const [R, len] = runs.sort((a, b) => b[1] - a[1])[0], inRun = (i) => (i - R + 40) % 40 < len, there = (i) => { const k = went.findIndex((w) => w[1] === i); return T[i] && (end > 0 || (k === 14 ? at(3) > 0 : at(1) * 14 > k)); };
  slots.forEach((i) => { const run = (end ? 0 : at(2)) * (inRun(i) ? 1 : 0); g.rect(X(i), Y(i), 33, 25, { c: run > 0.4 ? 'red' : 'soft', w: run > 0.4 ? 2 : 1.2, fill: 0.08, o: at(0) }); mid(g, i, X(i) + 16, Y(i) + 13, { size: 12, c: 'soft', o: there(i) ? 0 : at(0) }); });
  went.forEach(([h, s, n], k) => { const t = end > 0 ? 1 : k === 14 ? during(at(3), 0, 0.8) : step(at(1), k, 14); if (t <= 0) return; const w = Math.min(n - 1, Math.floor(t * n)), p = end > 0 ? s : (h + w) % 40, late = k === 14 && end === 0; g.rect(X(p) + 3, Y(p) + 3, 27, 19, { c: late || (n > 1 && end > 0) ? 'yellow' : 'blue', w: 0, fill: 0.9, o: 1 }); });
  if (end === 0) { const o = at(2) * (1 - during(at(4), 0, 0.3)), n = at(3) > 0.8 ? len + 1 : len; words(g, `chance of being sent into this run: ${n} in 40`, 20, Y(39) + 44, { c: 'red', o }); words(g, 'chance for a run of one: 1 in 40', 20, Y(39) + 64, { c: 'blue', o }); }
  const show = at(4); g.panel([44, 178, 340, 96], [0, 38, 0, 16], () => { g.line([[0, 16], [0, 0], [38, 0]], { c: 'soft', w: 2, o: show }); g.line(crowding.map((y, k) => [k, y]), { c: 'yellow', w: 3, upto: show, o: show }); if (end > 0) g.dot([K, Math.min(16, walk(T))], { c: 'ink', r: 6, o: end }); });
  words(g, 'average slots looked at', 52, 174, { c: 'yellow', size: 12, o: show }); g.text('keys in the table', [384, 286], { c: 'soft', size: 12, align: 'right', o: show });
  if (end > 0) { words(g, `${K} of 40 taken`, 20, 16, { size: 13, o: end }); g.text(`next walk: ${dp(walk(T), 1)} slots on average`, [380, 16], { size: 13, c: 'yellow', align: 'right', o: end }); words(g, 'curve: average table', 58, 200, { c: 'yellow', size: 12, o: end }); g.dot([64, 218], { c: 'ink', r: 5, o: end }); words(g, 'this table', 74, 218, { size: 12, o: end }); } if (at(4) > 0 && end === 0) words(g, 'averaged over many random tables', 20, 16, { c: 'soft', size: 12, o: at(4) });
});

/** Depths of keys 1 to n in the search tree grown by inserting them in this order. */
const depths = (order) => { const d = {}, root = order[0], kids = {}; d[root] = 0; const par = {}; order.slice(1).forEach((k) => { let x = root; for (;;) { const c = (kids[x] ??= [null, null]), s = k < x ? 0 : 1; if (c[s] === null) { c[s] = k; par[k] = x; d[k] = d[x] + 1; return; } x = c[s]; } }); return { d, par }; };

lesson(12, 'The order of arrival shapes the tree', [
  'A search tree holds the keys 1 to 15. Read from left to right, they’re always in order. Only the depths can differ.',
  'The first key to arrive becomes the root. It splits the line: smaller keys must go left, larger keys right.',
  ['Each later key falls until it finds a gap. When the keys come in a well mixed order, the tree stays shallow.', 4.5],
  ['Now send the same keys in increasing order. Each is larger than everything before, so each goes one step deeper.', 4],
  'Same keys, same rules. But finding a key means walking down to it, and that now takes 7 steps on average instead of about 2.',
  'A random order rarely does this. The first key usually lands somewhere in the middle, and the same holds on each side.',
  'Start from increasing order and swap keys at random. How few swaps does it take to rescue the tree?',
], [slide('m', 'swaps', 0, 30, 4), slide('s', 'which swaps', 1, 20, 2)], (g, at, v) => {
  const good = [8, 4, 12, 2, 10, 6, 14, 5, 1, 13, 9, 3, 15, 7, 11], line = upto(15).map((i) => i + 1), end = at(6), A = depths(good), B = depths(line), r = seeded(v.s * 31 + 7), q = [...line]; for (let i = 0; i < v.m; i++) { const a = Math.floor(r() * 15), b = Math.floor(r() * 15); [q[a], q[b]] = [q[b], q[a]]; }
  const mixed = [6, 11, 3, 13, 1, 8, 4, 15, 9, 12, 2, 7, 5, 14, 10], M = depths(mixed), Q = depths(q), stage = end > 0 ? 3 : at(5) > 0 ? 2 : at(3) > 0 ? 1 : 0, from = [A, A, B, M][stage], to = [A, B, M, Q][stage], t = [1, at(3), at(5), end][stage], X = (k) => 24 + (k - 1) * 25, H = (T) => (k) => 28 + T.d[k] * Math.min(44, 226 / Math.max(...line.map((q) => T.d[q])));
  const P = (k) => [X(k), mix(H(from)(k), H(to)(k), t)], tree = t > 0.5 ? to : from, came = (k) => { const i = good.indexOf(k); return i === 0 ? during(at(1), 0, 0.5) : step(at(2), i - 1, 14); }, floor = 244;
  line.forEach((k) => { const p = tree.par[k]; if (p) g.line([P(p), P(k)], { c: 'soft', w: 2, o: came(k) * Math.abs(2 * t - 1) }); });
  line.forEach((k) => { const c = came(k), p = P(k); g.node(k, [p[0], mix(floor + 24, p[1], c)], { r: 11, size: 12, c: tree.d[k] === 0 && c > 0.9 ? 'yellow' : c > 0 ? 'blue' : 'soft', o: at(0) }); });
  if (at(4) > 0 && at(5) === 0) { const k = 1 + 14 * during(at(4), 0, 0.85), a = Math.floor(k), p = mix(P(a), P(Math.min(15, a + 1)), k - a); g.dot(p, { c: 'ink', r: 15, ring: true }); words(g, `looking for 15: step ${Math.round(k - 1)}`, 210, 40, { size: 14, o: 1 }); }
  const cut = during(at(1), 0.4, 1) * (1 - at(2)); g.line([[X(8), 48], [X(8), 246]], { c: 'yellow', w: 1.5, dash: true, o: cut }); mid(g, 'smaller', X(4), 150, { c: 'soft', o: cut }); mid(g, 'larger', X(12), 150, { c: 'soft', o: cut });
  const avg = (T) => total(line.map((k) => T.d[k])) / 15, ht = (T) => Math.max(...line.map((k) => T.d[k])), show = Math.max(during(at(2), 0.9, 1)); words(g, `steps down to a key: ${dp(avg(tree), 1)} on average, ${ht(tree)} at worst`, 24, 284, { c: 'yellow', size: 14, bold: true, o: show * (stage < 3 && t < 0.98 && t > 0.02 ? 0.3 : 1) });
});

lesson(13, 'One turn that keeps the order', [
  'This part of a search tree leans to the right. $x$ and $y$ are keys. The triangles are whole subtrees hanging below them.',
  'Read it from left to right: A, $x$, B, $y$, C. Whatever we do, that order has to survive.',
  ['Take hold of the edge from $x$ to $y$, and turn it. $y$ goes up, and $x$ goes down.', 3.4],
  'B lies between $x$ and $y$, so there’s just one place for it. It changes hands and becomes $x$’s right subtree.',
  'Nothing moved sideways. C came up a level, A went down a level, and only a few links changed.',
  'Red-black trees use this turn. Two reds in a row are forbidden, so here $y$ and the top of C raise the alarm.',
  'Turn, and swap the colours of $x$ and $y$. Every way down still passes one black node, and no red has a red child.',
  'Turn it back and forth, and change the heights. When does turning make the whole thing shorter?',
], [slide('t', 'turn', 0, 1, 0, 0.01, (t) => `${Math.round(t * 100)}%`), slide('a', 'height of A', 1, 4, 2), slide('c', 'height of C', 1, 4, 4)], (g, at, v) => {
  const end = at(7), col = at(5), turned = at(2) * (1 - during(col, 0, 0.5)), t = end > 0 ? mix(1, v.t, during(end, 0, 1)) : Math.max(turned, at(6)), hA = end > 0 ? mix(2, v.a, end) : 2, hB = 2, hC = end > 0 ? mix(4, v.c, end) : 4, U = 36, X = [60, 130, 200, 270, 340], Y = (d) => 42 + d * U;
  const x = [X[1], Y(t)], y = [X[3], Y(1 - t)], own = at(6) > 0 ? during(t, 0.35, 0.65) : at(3) * (1 - during(col, 0, 0.5)), dA = 1 + t, dB = 2, dC = 2 - t, tri = (cx, d, h, s, c) => { const top = Y(d) - 12; g.poly([[cx, top], [cx + 30, top + h * U], [cx - 30, top + h * U]], { c, fill: 0.3, w: 2, o: at(0) }); mid(g, s, cx, top + h * U - 13, { size: 15, bold: true, o: at(0) }); return top + h * U; };
  g.line([x, y], { c: 'yellow', w: 3.5, o: at(0) }); g.line([x, [X[0], Y(dA) - 12]], { c: 'soft', w: 2.5, o: at(0) }); g.line([y, [X[4], Y(dC) - 12]], { c: 'soft', w: 2.5, o: at(0) }); g.line([mix(y, x, own), [X[2], Y(dB) - 12]], { c: 'green', w: 3, o: at(0) });
  const lows = [tri(X[0], dA, hA, 'A', 'blue'), tri(X[2], dB, hB, 'B', 'green'), tri(X[4], dC, hC, 'C', 'blue')];
  const recolour = during(at(6), 0.6, 1), xRed = end > 0 ? t > 0.5 : recolour > 0.5, yRed = end > 0 ? t <= 0.5 : recolour <= 0.5, paint = (p, name, red) => { g.dot(p, { c: 'back', r: 16 }); if (col > 0.4) { g.dot(p, { c: red ? 'red' : 'back', r: 15 }); g.dot(p, { c: red ? 'red' : 'ink', r: 15, ring: true }); mid(g, name, ...p, { size: 15, bold: true, c: red ? 'back' : 'ink' }); mid(g, red ? 'red' : 'black', p[0], p[1] - 25, { size: 12, c: red ? 'red' : 'ink', o: during(col, 0.5, 1) }); } else g.node(name, p, { r: 15, c: 'yellow', size: 15, o: at(0) }); };
  paint(x, 'x', xRed); paint(y, 'y', yRed); if (col > 0) { const p = [X[4], Y(dC) - 12]; g.dot(p, { c: 'red', r: 7, o: col }); mid(g, 'red', p[0] + 24, p[1] - 4, { size: 12, c: 'red', o: col }); }
  const o = during(at(1), 0, 1) * (1 - during(at(5), 0, 0.3)); ['A', 'x', 'B', 'y', 'C'].forEach((s, i) => { g.line([[X[i], 262], [X[i], 268]], { c: 'soft', o: step(at(1), i, 5) * o }); mid(g, s, X[i], 278, { size: 14, bold: true, c: i % 2 ? 'yellow' : i === 2 ? 'green' : 'blue', o: step(at(1), i, 5) * (o > 0 ? o : 0) }); }); g.line([[40, 262], [360, 262]], { c: 'soft', w: 1.5, upto: at(1), o });
  const moved = at(4) * (1 - during(at(5), 0, 0.3)); g.arrow([X[4] + 44, 124], [X[4] + 44, 84], { c: 'yellow', w: 2.5, upto: at(4), o: moved }); g.arrow([X[0] - 44, 64], [X[0] - 44, 104], { c: 'yellow', w: 2.5, upto: at(4), o: moved }); mid(g, 'A sinks', 44, 48, { c: 'yellow', o: moved }); mid(g, 'C rises', 356, 26, { c: 'yellow', o: moved });
  const extra = at(2) * (1 - at(3)); mid(g, 'three links below y: one too many', 262, 14, { c: 'red', o: during(extra, 0.8, 1) });
  if (end > 0) { const low = Math.max(...lows); g.line([[20, low], [384, low]], { c: 'pink', w: 1.5, dash: true, o: end }); mid(g, `height ${dp((low - 30) / U, 1)}`, 200, low + 15, { c: 'pink', size: 15, bold: true, o: end }); }
});

lesson(14, 'Finding the tenth smallest in a few steps', [
  'Which key here is the tenth smallest? Read from left to right, the tree is in order. But counting along it takes ten steps.',
  'Give every node one more number: how many keys are in its own subtree, itself included.',
  'Start at the top. Its left side holds 7 keys, so the top key is eighth. The tenth lies to the right, as the second one there.',
  'On that side, the left part holds 3, so this key is fourth. We want the second: go left, and it’s still the second.',
  'Here the left part holds one key, so this key is the second. That’s the one, and we looked at only three nodes.',
  'The extra numbers are cheap to keep. A new key adds one along a single path, and touches nothing else.',
  'Each step throws away a whole side without looking inside it. Choose a rank and follow the arithmetic.',
], [slide('i', 'rank', 1, 15, 13)], (g, at, v) => {
  const keys = [3, 8, 12, 17, 21, 26, 30, 34, 41, 47, 52, 58, 63, 70, 76], end = at(6), want = end ? v.i : 10, X = (r) => 24 + (r - 1) * 25, lev = (r) => 3 - Math.log2(r & -r), Y = (r) => 40 + lev(r) * 58, path = [], calc = []; let lo = 1, hi = 15, i = want; for (;;) { const m = (lo + hi) / 2, left = m - lo; path.push([m, lo, hi]); if (i === left + 1) { calc.push(`${left} on the left: found`); break; } if (i <= left) { calc.push(`${left} on the left: go left for number ${i}`); hi = m - 1; } else { calc.push(`${left} on the left: go right for number ${i - left - 1}`); i -= left + 1; lo = m + 1; } }
  const got = end > 0 ? end * path.length : at(2) + at(3) + at(4), live = (r) => { let o = 1; path.forEach(([, a, b], k) => { if (k && (r < a || r > b)) o = Math.min(o, 1 - 0.78 * clamp(got - k + 0.4)); }); return o; };
  const grow = at(5) * (1 - during(end, 0, 0.3)), route = [8, 12, 10, 11]; upto(15).forEach((k) => { const r = k + 1, l = lev(r); if (l) { const s = 2 ** (3 - l), p = (r / s) % 4 === 1 ? r + s : r - s; g.line([[X(r), Y(r)], [X(p), Y(p)]], { c: 'soft', w: 2, o: at(0) * live(r) }); } });
  upto(15).forEach((k) => { const r = k + 1, onPath = path.findIndex((p) => p[0] === r), lit = onPath >= 0 && got > onPath + 0.3, last = onPath === path.length - 1 && got > onPath + 0.7, sz = 2 ** (4 - lev(r)) - 1; g.dot([X(r), Y(r)], { c: 'back', r: 13 }); g.node(keys[k], [X(r), Y(r)], { r: 13, size: 12, c: last ? 'green' : lit ? 'yellow' : 'blue', o: at(0) * Math.max(live(r), grow) }); const up = route.indexOf(r), more = up >= 0 && grow > (up + 0.5) / 4.2; const top = r === 8;g.text(more ? sz + 1 : sz, [X(r) + (top ? 24 : r === 11 ? -9 * grow : 0), Y(r) + (top ? -8 : 23)], { size: 13, bold: true, c: more ? 'red' : 'pink', o: during(at(1), k / 20, k / 20 + 0.25) * Math.max(live(r), grow, 0.36) }); });
  const c = at(0) * (1 - at(1)); if (c > 0) upto(10).forEach((k) => mid(g, k + 1, X(k + 1), Y(k + 1) + 23, { size: 12, c: 'soft', o: step(at(0), k, 10) * (1 - during(at(1), 0, 0.2)) }));
  if (grow > 0) { const drop = during(grow, 0, 0.8), way = [[X(8), 14], [X(8), Y(8)], [X(12), Y(12)], [X(10), Y(10)], [X(11), Y(11)], [X(11) + 13, Y(11) + 46]], q = drop * 5, a = Math.min(4, Math.floor(q)); g.line([[X(11) + 4, Y(11) + 12], [X(11) + 10, Y(11) + 35]], { c: 'soft', w: 2, o: during(grow, 0.8, 1) }); const [px, py] = mix(way[a], way[a + 1], q - a); g.node(55, [px, py], { r: 11, size: 12, c: 'red', o: grow }); }
  if (grow < 0.5) calc.forEach((s, k) => words(g, s, 24, 262 + (k -Math.max(0, Math.min(calc.length, Math.ceil(got)) - 2)) * 20, { size: 14, c: k === calc.length - 1 ? 'green' : 'yellow', o: clamp(got - k) * (k >= Math.ceil(got) - 2 ? 1 : 0) * (1 - 2 * grow) }));
  words(g, 'sizes of subtrees', 24, 16, { c: 'pink', size: 12, o: at(1) }); if (end > 0) g.text(`wanted: number ${want}`, [380, 16], { size: 14, align: 'right', o: end });
});

const lcsTable = (X, Y) => { const c = upto(X.length + 1).map(() => Array(Y.length + 1).fill(0)); for (let i = 1; i <= X.length; i++) for (let j = 1; j <= Y.length; j++) c[i][j] = X[i - 1] === Y[j - 1] ? c[i - 1][j - 1] + 1 : Math.max(c[i - 1][j], c[i][j - 1]); return c; };
const lcsPath = (X, Y, c, i = X.length, j = Y.length) => { const out = [[i, j]]; while (i && j) { if (X[i - 1] === Y[j - 1]) { i--; j--; } else if (c[i - 1][j] >= c[i][j - 1]) i--; else j--; out.push([i, j]); } return out; };

lesson(15, 'Answer each small question once', [
  'BDA is hidden in both words, in order but with gaps. Is anything longer? Trying every selection is hopeless.',
  'Look only at the two last letters. If they differ, at least one is useless. Drop either, and keep the better result.',
  ['Each choice leads to two more, so the number of routes explodes. But they keep landing on the same few squares.', 4],
  ['So give each pair of beginnings one square, and fill in the small ones first. Every square needs only its neighbours.', 5],
  'Matching letters add one to the square diagonally before. Otherwise, copy the larger of the squares above and to the left.',
  ['Walk back from the corner. Each diagonal step on a match gives a letter: BCBA.', 4],
  'Seven by six squares, instead of thousands of selections. Move to any square and see where its number came from.',
], [slide('i', 'letters of ABCBDAB', 1, 7, 4), slide('j', 'letters of BDCABA', 1, 6, 5)], (g, at, v) => {
  const A = 'ABCBDAB', B = 'BDCABA', c = lcsTable(A, B), S = 28, x0 = 60, y0 = 50, P = (i, j) => [x0 + j * S, y0 + i * S], mid2 = (i, j) => [x0 + (j + 0.5) * S, y0 + (i + 0.5) * S], end = at(6);
  [...A].forEach((s, i) => mid(g, s, x0 - 14, y0 + (i + 1.5) * S, { size: 16, bold: true, c: 'blue', o: at(0) })); [...B].forEach((s, j) => mid(g, s, x0 + (j + 1.5) * S, y0 - 14, { size: 16, bold: true, c: 'green', o: at(0) }));
  const hid = 1 - during(at(1), 0, 0.3); [1, 4, 5].forEach((i, k) => g.dot([x0 - 14, y0 + (i + 1.5) * S], { c: 'yellow', r: 12, ring: true, o: step(at(0), k, 3) * hid })); [0, 1, 3].forEach((j, k) => g.dot([x0 + (j + 1.5) * S, y0 - 14], { c: 'yellow', r: 12, ring: true, o: step(at(0), k, 3) * hid })); words(g, 'B D A', 272, 120, { size: 20, bold: true, c: 'yellow', o: at(0) * hid }); words(g, 'is in both', 272, 146, { c: 'soft', o: at(0) * hid });
  const routes = upto(8).map(() => Array(7).fill(0)); routes[7][6] = 1; for (let i = 7; i > 0; i--) for (let j = 6; j > 0; j--) { if (A[i - 1] === B[j - 1]) routes[i - 1][j - 1] += routes[i][j]; else { routes[i - 1][j] += routes[i][j]; routes[i][j - 1] += routes[i][j]; } }
  const cells = []; for (let i = 0; i <= 7; i++) for (let j = 0; j <= 6; j++) cells.push([i, j]); const back = lcsPath(A, B, c), fill = at(3), rt = at(2) * (1 - during(at(3), 0, 0.15));
  cells.forEach(([i, j]) => { const k = i && j ? (i - 1) * 6 + j : 0, on = step(fill, k, 43), pth = back.findIndex((q) => q[0] === i && q[1] === j), lit = pth >= 0 && at(5) * back.length > pth && end < 0.5, hit = i && j && A[i - 1] === B[j - 1]; const far = 13 - i - j, seen = routes[i][j] && rt * 14 > far; g.rect(...P(i, j), S - 2, S - 2, { c: lit ? 'yellow' : hit && at(4) > 0.3 ? 'pink' : 'soft', w: 1.2, fill: lit ? 0.45 : hit && at(4) > 0.3 ? 0.35 : 0.08, o: Math.max(at(1), at(0) * 0.35) }); if (seen && rt > 0.3) mid(g, routes[i][j], ...mid2(i, j), { size: 12, c: 'red', o: rt }); if (on > 0) mid(g, c[i][j], ...mid2(i, j), { size: 14, bold: lit, o: on }); });
  const one = at(1) * (1 - at(2)); g.rect(...P(7, 6), S - 2, S - 2, { c: 'yellow', w: 2.5, fill: 0.3, o: one }); link(g, mid2(7, 6), mid2(6, 6), { r: 1, w: 2.5, c: 'yellow', upto: at(1), o: one }); link(g, mid2(7, 6), mid2(7, 5), { r: 1, w: 2.5, c: 'yellow', upto: at(1), o: one });
  const R = 272; words(g, 'B and A differ:', R, 200, { c: 'yellow', o: one }); words(g, 'drop the B,', R, 220, { o: one }); words(g, 'or drop the A', R, 240, { o: one }); words(g, 'how many routes', R, 120, { c: 'red', o: rt > 0 ? rt : 0 }); words(g, 'reach each square', R, 138, { c: 'red', o: rt > 0 ? rt : 0 });
  const rule = at(4) * (1 - at(5)); words(g, 'letters match:', R, 90, { c: 'pink', o: rule }); words(g, 'diagonal + 1', R, 110, { o: rule }); words(g, 'otherwise:', R, 150, { c: 'soft', o: rule }); words(g, 'larger of', R, 170, { o: rule }); words(g, 'above and left', R, 190, { o: rule });
  const say = at(5) * (1 - end), got = back.slice(0, -1).filter(([i, j]) => i && j && A[i - 1] === B[j - 1]).map(([i, j]) => [A[i - 1], back.findIndex((q) => q[0] === i && q[1] === j)]).reverse(); words(g, 'found, last first:', R, 120, { c: 'yellow', o: say }); got.forEach(([s, k], i) => words(g, s, R + i * 22, 146, { size: 20, bold: true, c: 'yellow', o: clamp(at(5) * back.length - k) * (1 - end) }));
  if (end > 0) { const i = v.i, j = v.j, hit = A[i - 1] === B[j - 1], up = c[i - 1][j] >= c[i][j - 1], from = hit ? [i - 1, j - 1] : up ? [i - 1, j] : [i, j - 1], s = lcsPath(A, B, c, i, j).filter(([a, b]) => a && b && A[a - 1] === B[b - 1]).map(([a]) => A[a - 1]).reverse().join(''); g.rect(...P(i, j), S - 2, S - 2, { c: 'yellow', w: 3, fill: 0.2, o: end }); g.rect(...P(...from), S - 2, S - 2, { c: 'ink', w: 2, fill: 0, o: end }); words(g, `${A.slice(0, i)}`, R, 84, { size: 15, c: 'blue', o: end }); words(g, `${B.slice(0, j)}`, R, 106, { size: 15, c: 'green', o: end }); words(g, `${c[i][j]} in common`, R, 140, { size: 15, bold: true, o: end }); words(g, s || 'nothing', R, 162, { size: 15, c: 'yellow', o: end }); words(g, hit ? `${A[i - 1]} = ${B[j - 1]}:` : `${A[i - 1]} is not ${B[j - 1]}:`, R, 200, { c: 'pink', o: end }); words(g, hit ? 'diagonal + 1' : up ? 'copied from above' : 'copied from the left', R, 218, { size: 12, o: end }); }
});

lesson(16, 'Why taking the first to finish is safe', [
  'One room, and nine requests to use it. Each bar shows when somebody wants it. How do you fit in as many as possible?',
  'A simple rule: take the request that finishes first, drop whatever clashes with it, and repeat. But is that the best you can do?',
  'Imagine someone else has a best possible plan, in blue. Compare its first booking with ours.',
  'Ours finishes no later, because nothing finishes earlier. So put ours in its place: whatever came next still fits.',
  'The swapped plan has just as many bookings, so it’s still a best plan. And now it agrees with ours one step further.',
  ['Do the same to the next booking, and the next. Their plan turns into ours without ever getting smaller.', 4],
  'So the simple rule was best all along. Try other rules on other days. Which of them ever falls short?',
], [slide('u', 'go by', 0, 2, 1, 1, (u) => ['end', 'length', 'start'][u]), slide('s', 'day', 1, 12, 1)], (g, at, v) => {
  const base = [[0, 6], [1, 4], [2, 9], [3, 5], [5, 7], [6, 8], [8, 11], [9, 12], [12, 14]], end = at(6), r = seeded([528, 10, 4650, 173, 191, 1067, 2583, 17, 5123, 18, 4465, 3193][v.s - 1]), made = upto(9).map(() => { const a = Math.floor(r() * 13); return [a, Math.min(14, a + 1 + Math.floor(r() * 6))]; }).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
  const J = end > 0.5 ? made : base, X = (t) => 20 + t * 25.7, Y = (i) => 16 + i * 25, chosen = (key) => { const got = []; [...J.keys()].sort((a, b) => key(J[a]) - key(J[b]) || J[a][1] - J[b][1]).forEach((i) => { if (got.every((k) => J[k][1] <= J[i][0] || J[i][1] <= J[k][0])) got.push(i); }); return got; };
  const ours = end > 0.5 ? chosen((j) => j[1]) : [1, 4, 6, 8], rule = end > 0.5 ? chosen([(j) => j[1], (j) => j[1] - j[0], (j) => j[0]][v.u]) : ours, theirs0 = [3, 5, 7, 8], sw = [at(3), during(at(5), 0, 0.5), during(at(5), 0.5, 1), 0], fade = Math.abs(2 * end - 1);
  const own = at(1) * (1 - during(at(2), 0, 0.3) * 0); J.forEach(([a, b], i) => { const k = rule.indexOf(i), clash = end > 0.5 ? k < 0 : i !== 1 && !ours.includes(i), t = k < 0 ? 0 : end > 0.5 ? 1 : k >= 0 ? step(at(1), k, 4) : 0; g.rect(X(a) + 1, Y(i), X(b) - X(a) - 2, 19, { c: t > 0.3 ? 'yellow' : 'soft', w: 1.5, fill: t > 0.3 ? 0.6 : 0.12, o: at(0) * fade * (clash ? 1 - 0.5 * own : 1) }); });
  const see = at(2) * (1 - during(end, 0, 0.4)); if (see > 0) theirs0.forEach((i, k) => { const [a, b] = base[i], [c, d] = base[ours[k]], t = sw[k], x = mix(a, c, t), z = mix(b, d, t), y = 248 - 12 * Math.sin(Math.PI * t); g.rect(X(x) + 1, y, X(z) - X(x) - 2, 19, { c: t > 0.99 || k === 3 ? 'yellow' : 'blue', w: 1.5, fill: 0.6, o: see * step(at(2), k, 4) }); });
  if (see > 0) words(g, 'their plan', 20, 282, { c: 'blue', size: 12, o: see }); const look = at(2) * (1 - at(3)); g.line([[X(4), 41], [X(4), 270]], { c: 'yellow', w: 1.5, dash: true, o: look }); g.line([[X(5), 91], [X(5), 270]], { c: 'blue', w: 1.5, dash: true, o: look }); if (at(4) > 0 && see > 0) g.text(`agrees with ours: ${1 + Math.round(sw[1] + sw[2]) + (sw[2] > 0.99 ? 1 : 0)} of 4`, [380, 282], { size: 12, align: 'right', c: 'yellow', o: at(4) * see });
  if (end > 0.5) { words(g, `this rule fits ${rule.length}`, 20, 272, { c: 'yellow', size: 15, bold: true, o: fade }); g.text(`the most possible is ${ours.length}`, [380, 272], { size: 15, align: 'right', c: rule.length < ours.length ? 'red' : 'green', o: fade }); }
});

lesson(17, 'Paying early for the expensive step', [
  'A table doubles whenever it’s full, and everything must then be copied. Each bar is the cost of one insertion.',
  'Most cost 1. A few cost far more, and those keep getting worse. Is this a slow data structure?',
  'Try a fixed price instead: charge 3 for every insertion, whether it’s cheap or not.',
  ['A cheap insertion uses 1 and puts 2 in the bank. The savings climb steadily between doublings.', 4],
  'When the table is full, the bank holds just enough to pay for the copying. It drops almost to nothing, but is never overdrawn.',
  'So $n$ insertions never cost more than $3n$ in total. The spikes are real, but they’re rare enough to be paid in advance.',
  'Choose how much the table grows each time. Growing less wastes less space. What does it do to the average cost?',
], [slide('f', 'growth', 1.1, 4, 2, 0.1, (f) => `× ${f.toFixed(1)}`), slide('n', 'insertions', 8, 130, 65)], (g, at, v) => {
  const end = at(6), f = end ? v.f : 2, n = end ? v.n : 33, cost = [], bank = []; let cap = 1, size = 0, sav = 0, sum = 0; for (let i = 0; i < n; i++) { let c = 1; if (size === cap) { c += size; cap = Math.max(cap + 1, Math.floor(cap * f + 1e-9)); } size++; cost.push(c); sum += c; sav += 3 - c; bank.push(sav); }
  const W = 350 / n, X = (i) => 34 + i * W, top = Math.max(...cost), low = 80 * (1 - during(at(3), 0, 0.3)), F = 136 + low, Y = (c) => F - (c * 108) / top, seen = at(0);
  g.line([[34, F + 1], [384, F + 1]],{ c: 'soft', w: 1.5, o: at(0) }); cost.forEach((c, i) => { const t = during(seen, i / n * 0.8, i / n * 0.8 + 0.2), big = c > 1; g.rect(X(i) + W * 0.12, mix(F, Y(c), t), W * 0.76, F - mix(F, Y(c), t), { c: big && at(1) > 0.3 ? 'red' : 'blue', w: 0, fill: 0.9, o: at(0) }); if (big && c > 8 && end === 0) mid(g, c, X(i) + W / 2, Y(c) - 9, { size: 12, c: 'red', o: at(1) }); });
  words(g, 'cost of each insertion', 34, 14 + low, { c: 'soft', size: 12, o: at(0) });
  const p = at(2) * (1 - end); g.line([[34, Y(3)], [34 + 350 * at(2), Y(3)]], { c: 'yellow', w: 2.5, o: p }); words(g, 'charge 3', 44, Y(3) - 13, { c: 'yellow', size: 13, o: p * (1 - 0) });
  if (end < 1) { const o = 1 - end, B = (s) => 268 - s * 2.5, t = during(at(3), 0.3, 1); g.line([[34, 268], [384, 268]], { c: 'soft', w: 1.5, o: at(3) * o }); const pts = [[34, B(0)]]; let was = 0; bank.forEach((b, i) => { const rise = was + 2 - (cost[i] > 1 ? 0 : 0); if (cost[i] > 1) { pts.push([X(i) + W / 2, B(was)]); } pts.push([X(i + 1) - W / 2 + (cost[i] > 1 ? 0.01 : 0), B(b)]); was = b; if (rise < 0) pts.pop(); }); g.line(pts, { c: 'green', w: 3, upto: t, o }); words(g, 'savings', 34, 164, { c: 'green', size: 13, o: at(3) * o }); [16, 32].forEach((i) => { const y = B(bank[i]); g.line([[X(i) + W / 2, Y(cost[i]) + 6], [X(i) + W / 2, y - 4]], { c: 'red', w: 1.5, dash: true, upto: at(4), o: at(4) * (1 - at(5)) * o }); g.dot([X(i) + W / 2, y], { c: 'red', r: 5, o: at(4) * o }); }); if (at(5) > 0) { mid(g, `33 insertions: cost ${sum}, charged 99`, 200, 288, { size: 14, c: 'yellow', o: at(5) * o }); g.rect(110, 164 - 8, 270 * at(5), 12, { c: 'yellow', w: 1, fill: 0.15, o: at(5) * o }); g.rect(110, 164 - 8, (270 * at(5) * sum) / 99, 12, { c: 'red', w: 0, fill: 0.8, o: at(5) * o }); } }
  if (end > 0) { const avg = sum / n, S = 26; words(g, `average cost ${dp(avg, 2)} each`, 34, 178, { c: 'yellow', size: 16, bold: true, o: end }); g.rect(34, 192, Math.min(350, avg * S), 18, { c: 'yellow', w: 0, fill: 0.85, o: end }); words(g, `copies made: ${sum - n}`, 34, 232, { c: 'red', size: 14, o: end }); words(g, `room now: ${cap}, of which ${cap - size} empty`, 34, 254, { c: 'blue', size: 14, o: end }); g.rect(34, 268, 350, 12, { c: 'blue', w: 1, fill: 0.1, o: end }); g.rect(34, 268, (350 * size) / cap, 12, { c: 'blue', w: 0, fill: 0.85, o: end }); }
});

/** A B-tree after each insertion: keys placed in pixels. t = 2, at most 3 keys a node, splitting on the way down. */
const bTree = (keys) => { let root = { k: [], c: [] }; const split = (p, i) => { const y = p.c[i], z = { k: y.k.splice(2), c: y.c.splice(2) }; p.k.splice(i, 0, y.k.pop()); p.c.splice(i + 1, 0, z); }; keys.forEach((v) => { if (root.k.length === 3) { root = { k: [], c: [root] }; split(root, 0); } let x = root; while (x.c.length) { let i = x.k.filter((q) => q < v).length; if (x.c[i].k.length === 3) { split(x, i); if (v > x.k[i]) i++; } x = x.c[i]; } x.k.push(v); x.k.sort((a, b) => a - b); }); return root; };
const bPlace = (root, K = 21, gap = 9) => { let deep = 0, x = 0; const at = {}, boxes = [], go = (n, d) => { deep = Math.max(deep, d); const w = n.k.length * K; let mid0; if (!n.c.length) { mid0 = x + w / 2; x += w + gap; } else { const m = n.c.map((c) => go(c, d + 1)); mid0 = (m[0] + m.at(-1)) / 2; n.kids = m; } n.k.forEach((k, i) => { at[k] = [mid0 - w / 2 + (i + 0.5) * K, d]; }); boxes.push([mid0, w, d, n.kids ?? []]); return mid0; }; go(root, 0); const off = 200 - (x - gap) / 2; Object.values(at).forEach((p) => { p[0] += off; }); boxes.forEach((b) => { b[0] += off; b[3] = b[3].map((m) => m + off); }); return { at, boxes, deep }; };

lesson(18, 'A tree that grows from the top', [
  'In this tree one node may hold up to three keys. The first three simply sit side by side, in order.',
  'A fourth key won’t fit. So the full node splits, and its middle key moves up to stand above the two halves.',
  ['Later keys go down to the bottom row. When a node there is full, it splits too, and hands a key up to its parent.', 5],
  'In time the top node fills as well. It splits in the same way, and a new top appears above it.',
  'That’s the only way the tree gets taller. Every bottom node sinks by one at the same moment, so all of them stay equally deep.',
  'With a thousand keys to a node, three levels hold about a billion. Add keys here, and watch for the moments when it grows.',
], [slide('k', 'keys', 1, 20, 15), slide('o', 'order', 1, 12, 1)], (g, at, v) => {
  const base = [20, 40, 60, 30, 70, 80, 50, 90, 10, 55, 95, 25, 65, 75, 35, 85, 45, 15, 5, 58], end = at(5), order = end > 0.5 && v.o > 1 ? shuffle(seeded(v.o * 19), base) : base, grow = [5]; let steps; // the insertion at which the root first splits again
  for (let k = 5; k <= 20; k++) if (bPlace(bTree(base.slice(0, k))).deep === 2) { grow[0] = k; break; }
  steps = end > 0.5 ? v.k : end > 0 ? grow[0] + 2 : at(4) > 0 ? grow[0] + 2 * at(4) : at(3) > 0 ? grow[0] - 1 + at(3) : at(2) > 0 ? 4 + (grow[0] - 5) * at(2) : at(1) > 0 ? 3 + at(1) : 3 * at(0);
  const lo = Math.floor(steps + 1e-9), t = clamp((steps - lo) / 1), A = bPlace(bTree(order.slice(0, Math.max(1, lo)))), B = bPlace(bTree(order.slice(0, Math.min(20, lo + 1)))), e = ease(t), Ytop = 60, DY = 72, hA = A.deep, hB = B.deep, lift = (d, h) => Ytop + d * DY + (2 - h) * 26;
  const drawTree = (T, o) => T.boxes.forEach(([m, w, d, kids]) => { kids.forEach((q, i) => g.line([[m - w / 2 + i * (w / (kids.length - 1)), lift(d, T.deep) + 13], [q, lift(d + 1, T.deep) - 13]], { c: 'soft', w: 1.8, o })); g.rect(m - w / 2 - 2, lift(d, T.deep) - 13, w + 4, 26, { c: w > 60 ? 'red' : 'blue', w: 1.8, fill: 0.14, o }); });
  if (lo >= 1) drawTree(A, t > 0 ? 1 - during(t, 0, 0.5) : 1); if (t > 0) drawTree(B, during(t, 0.5, 1));
  const place = (T, k) => [T.at[k][0], lift(T.at[k][1], T.deep)]; order.slice(0, lo + (t > 0 ? 1 : 0)).forEach((k, i) => { const now = i === lo || (lo === 0); const p = now ? mix([200, 16], place(B, k), e) : mix(place(A, k), place(B, k), t > 0 ? e : 0); mid(g, k, p[0], p[1], { size: 13, bold: true, c: now ? 'yellow' : 'ink', o: now ? Math.min(1, t * 6) : 1 }); });
  const T = t > 0.5 ? B : A; if (at(4) > 0) { const d = T.deep, o = at(4); g.line([[16, lift(d, d) + 22], [384, lift(d, d) + 22]], { c: 'green', w: 2, upto: at(4), o }); g.text('every bottom node is here', [200, lift(d, d) + 38], { size: 13, c: 'green', o }); }
  if (end > 0.5) { words(g, `${v.k} key${v.k > 1 ? 's' : ''}, ${T.deep + 1} level${T.deep ? 's' : ''}`, 16, 18, { size: 15, bold: true, o: 2 * end - 1 }); }
  if (end === 0) g.text('red: full', [384, 18], { size: 12, align: 'right', c: 'red', o: at(0) });
});

/** Places for the nodes of a tree given as a parent list: leaves evenly spaced in the order `rank`, parents over their children. */
const tidy = (par, rank, x0, x1) => { const n = par.length, kids = upto(n).map((i) => upto(n).filter((j) => j !== i && par[j] === i).sort((a, b) => rank[a] - rank[b])), root = par.findIndex((p, i) => p === i), xs = [], ds = []; let leaf = 0; const go = (i, d) => { ds[i] = d; if (!kids[i].length) { xs[i] = leaf++; return xs[i]; } const c = kids[i].map((k) => go(k, d + 1)); xs[i] = (c[0] + c.at(-1)) / 2; return xs[i]; }; go(root, 0); return upto(n).map((i) => [leaf < 2 ? (x0 + x1) / 2 : x0 + (xs[i] * (x1 - x0)) / (leaf - 1), ds[i]]); };

lesson(19, 'Tidy up as you go', [
  'Which group does 11 belong to? In each group, every member points to a parent, and the one at the top names the group.',
  ['So follow the pointers up from 11. That takes six steps.', 4],
  ['Ask again, and it’s six steps again. Yet on the first walk we met everyone on this path, and learnt who is at the top.', 4],
  ['So before leaving, point each of them straight at the top. The long path unfolds into a fan.', 4],
  'Now 11 is one step away. And 4, 6, 8 and 10 were never asked about, but they moved up as well.',
  'One long walk pays for many short ones. Ask for random members, and compare the total with a tree nobody tidies.',
], [slide('k', 'questions', 0, 20, 6), slide('s', 'which ones', 1, 20, 3)], (g, at, v) => {
  const par = [0, 0, 0, 1, 1, 3, 3, 5, 5, 7, 7, 9, 2, 2], n = 14, end = at(5), rank = [0, 1, 20, 2, 9, 3, 8, 4, 7, 5, 6, 5, 21, 22], up = (p, i) => { const out = [i]; while (p[i] !== i) { i = p[i]; out.push(i); } return out; }, squeeze = (p, i) => { const way = up(p, i), q = [...p]; way.forEach((j) => { q[j] = way.at(-1); }); return q; };
  const flat = squeeze(par, 11), r = seeded(v.s * 41 + 2); let live = par, sum = 0, plain = 0, last = -1; for (let k = 0; k < v.k; k++) { last = Math.floor(r() * n); sum += up(live, last).length - 1; plain += up(par, last).length - 1; live = squeeze(live, last); }
  const A = tidy(par, rank, 22, 378), B = tidy(flat, rank, 22, 378), C = tidy(live, rank, 22, 378), t = at(3), now = end > 0 ? live : t > 0.5 ? flat : par, H = (T, i) => 26 + T[i][1] * Math.min(64, (end > 0 ? 180 : 216) / Math.max(...T.map((q) => q[1]))), P = (i) => { const [a, b, f] = end > 0 ? [B, C, end] : [A, B, t]; return [mix(a[i][0], b[i][0], f), mix(H(a, i), H(b, i), f)]; };
  const way = up(par, 11), clear = end > 0 ? Math.abs(2 * end - 1) : Math.abs(2 * t - 1); upto(n).forEach((i) => { if (now[i] !== i) link(g, P(i), P(now[i]), { r: 13, c: way.includes(i) && end === 0 && (at(1) > 0) ? 'yellow' : 'soft', w: 2, o: at(0) * clear }); });
  upto(n).forEach((i) => g.node(i, P(i), { r: 12, size: 12, c: i === 0 ? 'green' : (end > 0 ? i === last : i === 11) ? 'yellow' : 'blue', o: during(at(0), i / 28, i / 28 + 0.5) }));
  const trip = end > 0 ? 0 : at(4) > 0 ? at(4) : at(2) > 0 ? at(2) : at(1), route = at(4) > 0 ? [11, 0] : way; if (trip > 0 && (t === 0 || at(4) > 0) && end === 0) { const q = during(trip, 0, 0.9) * (route.length - 1), a = Math.min(route.length - 2, Math.floor(q)); g.dot(mix(P(route[a]), P(route[a + 1]), q - a), { c: 'ink', r: 16, ring: true }); }
  const steps = at(4) > 0 ? 12 + Math.round(at(4)) : Math.round(6 * during(at(1), 0, 0.9)) + Math.round(6 * during(at(2), 0, 0.9)); if (end === 0) words(g, `steps so far: ${steps}`, 250, 268, { size: 15, bold: true, c: 'yellow', o: at(1) }); words(g, 'top', 226, 26, { c: 'green', size: 12, o: at(0) * (end > 0 ? 0 : 1 - at(3)) });
  if (end > 0) { words(g, `tidying: ${sum} steps in all`, 22, 236, { c: 'green', size: 14, o: end }); g.rect(200, 228, sum * 2.2, 16, { c: 'green', w: 0, fill: 0.9, o: end }); words(g, `never tidying: ${plain} steps`, 22, 264, { c: 'red', size: 14, o: end }); g.rect(200, 256, plain * 2.2, 16, { c: 'red', w: 0, fill: 0.9, o: end }); }
});

/** The full tree with d children at the top. `gone`: outside even the thinnest tree the marking rule allows. */
const heapTree = (d) => { const all = [], make = (k, depth, gone, group) => { const me = { k, depth, gone, group, kids: [] }; all.push(me); for (let j = k - 1; j >= 0; j--) { const kid = make(j, depth + 1, gone || (depth > 0 && j === k - 1), depth === 0 && j === d - 1 ? 'last' : group); kid.up = me; me.kids.push(kid); } return me; }, root = make(d, 0, false, 'rest'); let leaf = 0; const put = (n) => { n.x = n.kids.length ? (() => { const c = n.kids.map(put); return (c[0] + c.at(-1)) / 2; })() : leaf++; return n.x; }; put(root); return { all, leaves: leaf }; };

lesson(20, 'The thinnest tree the rule allows', [
  ['These heaps join trees in pairs: two of equal size become one, with one hung below the other. So 4 children mean 16 nodes.', 3],
  'To lower a value fast, its node is simply cut out, with all that hangs below it. But cut too often, and a tree with many children could be tiny.',
  'So there is a rule. Lose one child, and you’re marked. Lose a second, and you’re cut out as well.',
  ['How thin can a tree get now? Below the top, let every node lose its biggest child. Then no more can go.', 3.4],
  'Look at what’s left. The biggest branch has 3 nodes. The rest has 5, and is just the thinnest tree with one child fewer.',
  'So each size is the sum of the two before it: Fibonacci’s numbers. They still grow fast, so no tree can have many children.',
  'Add children to the top, and compare the thinnest tree with the full one.',
], [slide('d', 'children', 1, 6, 3)], (g, at, v) => {
  const end = at(6), d = end ? v.d : 4, { all, leaves } = heapTree(d), W = Math.min(46, 356 / Math.max(1, leaves - 1)), X = (n) => 200 + (n.x - (leaves - 1) / 2) * W, Y = (n) => 26 + n.depth * Math.min(42, 200 / d), join = end ? 1 : at(0), R = Math.min(11, W * 0.44), thin = end ? 1 : at(3), cutNode = all.find((n) => n.depth === 2 && n.gone), boss = cutNode?.up, under = (n) => n && (n === cutNode || under(n.up));
  const P = (n) => { const last = n.group === 'last'; return [X(n) - (last ? 0 : 0), Y(n) - (last ? 42 * (1 - join) : 0)]; }, seen = (n) => (n.gone ? Math.max(0.16, 1 - Math.max(thin, end ? 0 : under(n) ? at(1) : 0)) : 1), tint = (n) => (at(4) > 0.4 ? (n.group === 'last' ? 'pink' : 'blue') : 'blue');
  all.forEach((n) => { if (n.up) { const own = n.depth === 1 && n.group === 'last' ? during(join, 0.7, 1) : 1; g.line([P(n), P(n.up)], { c: 'soft', w: 1.8, o: own * seen(n) }); } });
  all.forEach((n) => { const p = P(n); g.dot(p, { c: 'back', r: R }); g.dot(p, { c: tint(n), r: R, o: seen(n) }); if (n.gone && seen(n) < 0.5 && R > 6) g.line([[p[0] - 4, p[1] - 4], [p[0] + 4, p[1] + 4]], { c: 'soft', w: 1.5, o: 0.6 }); });
  if (boss && !end) { const o = at(2) * (1 - at(3)), p = P(boss); g.dot(p, { c: 'yellow', r: 16, ring: true, o }); g.text('marked', [p[0] - 20, p[1]], { size: 13, align: 'right', c: 'yellow', o }); }
  if (!end) { mid(g, at(3) > 0.5 ? '8 nodes left of 16' : at(1) > 0.5 ? '12 nodes left of 16' : '16 nodes', 200, 222, { size: 15, bold: true, o: during(join, 0.8, 1) * Math.abs(2 * at(3) - 1) * Math.abs(2 * at(1) - 1) }); const o = at(4); mid(g, '8 = 5 + 3', 200, 246, { size: 15, c: 'yellow', o }); mid(g, 'pink: the biggest branch', 200, 268, { size: 12, c: 'pink', o: o * (1 - at(5)) }); }
  const F = [1, 2, 3, 5, 8, 13, 21], f = Math.max(at(5), end); F.forEach((s, i) => { const x = 56 + i * 48; mid(g, s, x, 282, { size: end && i === d ? 18 : 15, bold: true, c: end && i === d ? 'yellow' : 'green', o: step(f, i, 7) }); }); if (end) { mid(g, `thinnest ${F[d]}, full ${2 ** d}`, 200, 252, { size: 16, bold: true, c: 'yellow', o: end }); }
});

lesson(21, 'Skipping whole blocks at once', [
  'Sixteen numbers, 0 to 15, of which seven are stored. Which stored number comes next after 7? You may have to cross a long gap.',
  'Cut the row into four blocks of four. Now a number has two parts: which block, and which place inside it.',
  'Above, keep a short summary: one mark for every block that isn’t empty. And let each block remember its largest number.',
  'Search after 7. Its block’s largest is 7 itself, so nothing more is there. We know that without looking inside.',
  'So search the summary instead, for the next block with anything in it. Its smallest number, 14, is the answer.',
  'Either way there’s just one real search, on a row of 4 instead of 16. And that short row can be cut up in the same way.',
  ['Each cut halves the length of the numbers. From 16 binary digits to 1 takes four cuts, though there are 65,536 places.', 4],
  'Choose where to start and what is stored. Does the search stay inside the block, or go through the summary?',
], [slide('x', 'after', 0, 15, 5), slide('s', 'stored set', 1, 20, 1)], (g, at, v) => {
  const end = at(7), r = seeded(v.s * 17 + 3), S = end && v.s > 1 ? upto(16).filter(() => r() < 0.36) : [2, 3, 4, 5, 7, 14, 15], x = end ? v.x : 7, b = x >> 2, inB = (k) => S.filter((y) => y >> 2 === k), inside = inB(b).some((y) => y > x), nextB = [0, 1, 2, 3].find((k) => k > b && inB(k).length), ans = inside ? inB(b).find((y) => y > x) : nextB === undefined ? null : inB(nextB)[0];
  const digits = at(6) * (1 - during(end, 0, 0.4)), o = (1 - during(at(6), 0, 0.3)) + during(end, 0.4, 1), cut = at(1), X = (i) => 17 + i * 21 + (i >> 2) * 10 * cut + 15 * (1 - cut), yy = 150, cx = (k) => X(k * 4) + 41;
  upto(16).forEach((i) => { const on = S.includes(i), skip = end ? !inside && (i >> 2 === b || (nextB === undefined || i >> 2 !== nextB)) : at(3) > 0.5 && i >> 2 === 1 && at(4) < 0.5; const isX = i === x, isA = i === ans && (end ? 1 : at(4)) > 0.6; g.rect(X(i), yy, 19, 30, { c: isA ? 'green' : isX ? 'yellow' : on ? 'blue' : 'soft', w: isA || isX ? 2.5 : 1.4, fill: on ? (isA ? 0.8 : 0.55) : 0.05, o: at(0) * o * (skip ? 0.6 : 1) }); mid(g, i, X(i) + 9.5, yy + 15, { size: 12, bold: on, c: on ? 'ink' : 'soft', o: at(0) * o }); });
  const scan = at(0) * (1 - at(1)); g.arrow([X(7) + 10, yy - 8], [mix(X(7) + 12, X(14) + 10, scan), yy - 8], { c: 'yellow', w: 2, o: scan }); const sm = at(2) * o;
  upto(4).forEach((k) => { const has = inB(k).length > 0, hot = k === (end ? (inside ? -1 : nextB) : at(4) > 0.4 ? nextB : -1); g.rect(cx(k) - 16, 62, 32, 28, { c: hot ? 'green' : has ? 'blue' : 'soft', w: hot ? 2.5 : 1.5, fill: has ? 0.5 : 0.05, o: sm }); mid(g, has ? 'yes' : 'no', cx(k), 76, { size: 12, c: has ? 'ink' : 'soft', o: sm }); g.line([[cx(k), 92], [cx(k), yy - 4]], { c: 'faint', w: 1.5, o: sm }); const big = inB(k).at(-1), mark = (end && k === b) || (!end && at(3) > 0.3 && k === b); mid(g, big === undefined ? 'empty' : `largest ${big}`, cx(k), yy + 46, { size: 12, c: mark ? 'yellow' : 'soft', bold: mark, o: sm }); });
  words(g, 'summary', 17, 24, { size: 12, c: 'soft', o: sm }); const via = (end ? (inside || nextB === undefined ? 0 : 1) : at(4)) * o; if (via > 0 && nextB !== undefined) { g.line([[cx(b), 60], [cx(b), 46], [cx(nextB), 46]], { c: 'green', w: 2.5, upto: during(via, 0, 0.5), o: via }); g.arrow([cx(nextB), 45], [cx(nextB), 61], { c: 'green', w: 2.5, o: during(via, 0.4, 0.6) }); link(g, [cx(nextB), 90], [X(ans) + 9, yy], { r: 2, c: 'green', w: 2.5, upto: during(via, 0.5, 1), o: via }); }
  const tag = at(5) * (1 - at(6)); mid(g, 'search 4 in the summary, or 4 in one block', 200, 232, { c: 'green', size: 14, o: tag }); mid(g, 'never both', 200, 254, { c: 'green', size: 14, bold: true, o: tag });
  if (digits > 0) [16, 8, 4, 2, 1].forEach((n, i) => { const t = step(at(6), i, 5) * digits; upto(n).forEach((k) => g.rect(24 + k * 14, 30 + i * 48, 11, 22, { c: 'yellow', w: 0, fill: 0.8, o: t })); words(g, `${comma(2 ** n)} places`, 268, 41 + i * 48, { size: 14, o: t }); });
  if (end) { mid(g, ans === null ? 'nothing is stored after it' : inside ? `${ans}, found inside the same block` : `${ans}, found through the summary`, 200, 236, { size: 16, bold: true, c: ans === null ? 'red' : 'green', o: during(end, 0.4, 1) }); }
});

/** Distances from the start square, and the walls, of a maze 14 across and 9 down. */
const maze = (s) => { const W = 14, H = 9, r = seeded(s * 23 + 5), wall = upto(W * H).map((i) => { const x = i % W, y = Math.floor(i / W); return s === 1 ? (x === 4 && y > 0 && y < 7) || (x === 8 && y > 2) || (y === 2 && x > 8 && x < 12) : r() < 0.3; }), d = Array(W * H).fill(-1), S = 4 * W + 1; wall[S] = false; d[S] = 0; const q = [S], near = (i) => [i - W, i + W, i % W ? i - 1 : -1, i % W < W - 1 ? i + 1 : -1].filter((j) => j >= 0 && j < W * H && !wall[j]); for (const i of q) near(i).forEach((j) => { if (d[j] < 0) { d[j] = d[i] + 1; q.push(j); } }); return { W, H, S, wall, d, near }; };

lesson(22, 'A wave finds the shortest way', [
  'Find the shortest way from S to G, one square at a time and round the walls. Trying routes never proves that one is shortest.',
  ['So start a wave at S. Every open neighbour is marked 1. Their unmarked neighbours are marked 2, and so on.', 3],
  ['Let it spread. Each square is marked once, by the first wave to touch it.', 5],
  'Why is each mark right? The square before G on a shortest way is one step nearer, so its mark came one wave earlier.',
  ['That also gives the route. From G, keep stepping to a square marked one less, until you reach S.', 4],
  ['Each square waits in line once and checks its four sides once. So the work is no more than looking the maze over.', 4],
  'Drag G, or change the maze. The marks are already there, so every shortest way from S is known at once.',
], [slide('m', 'maze', 1, 20, 1)], (g, at, v) => {
  const end = at(6), M = maze(end ? v.m : 1), C = 26, X = (i) => 18 + (i % M.W) * C, Y = (i) => 12 + Math.floor(i / M.W) * C, mid0 = (i) => [X(i) + C / 2, Y(i) + C / 2], gx = clamp(Math.floor((v.p[0] - 18) / C), 0, 13), gy = clamp(Math.floor((v.p[1] - 12) / C), 0, 8), G = end ? gy * M.W + gx : 4 * M.W + 12, far = Math.max(...M.d), again = at(5) * (1 - end), wave = end ? far : again > 0 ? again * far : 3 * at(1) + (far - 3) * at(2);
  let done = 0; M.d.forEach((d, i) => { if (d >= 0 && d <= wave + 1e-9) done++; }); M.wall.forEach((w, i) => { const d = M.d[i], on = d >= 0 && d <= wave + 1e-9 && (at(1) > 0 || i === M.S), edge = on && d > wave - 1 && wave < far && at(1) > 0; g.rect(X(i), Y(i), C - 2, C - 2, { c: w ? 'soft' : edge ? 'yellow' : on ? 'blue' : 'soft', w: w ? 0 : 1, fill: w ? 0.75 : edge ? 0.5 : on ? 0.28 : 0.04, o: at(0) }); });
  const reach = M.d[G] >= 0 && !M.wall[G], path = [G]; if (reach) while (M.d[path.at(-1)] > 0) { const i = path.at(-1); path.push(M.near(i).find((j) => M.d[j] === M.d[i] - 1)); }
  const show = end || at(4) * (1 - during(at(5), 0, 0.2)); if (reach && show > 0) g.line(path.map(mid0), { c: 'green', w: 17, upto: show, o: 0.75 }); M.d.forEach((d, i) => { if (d >= 0 && d <= wave + 1e-9 && at(1) > 0 && i !== M.S && i !== G) mid(g, d, ...mid0(i), { size: 12 }); }); const hint = at(3) * (1 - at(4)); if (hint > 0) { g.rect(X(path[1]), Y(path[1]), C - 2, C - 2, { c: 'green', w: 3, fill: 0.2, o: hint }); link(g, mid0(path[1]), mid0(G), { r: 2, c: 'green', w: 3, upto: at(3), o: hint }); }
  for (const [i, s, c] of [[M.S, 'S', 'pink'], [G, 'G', 'yellow']]) { g.dot(mid0(i), { c, r: 11, o: at(0) }); mid(g, s, ...mid0(i), { size: 14, bold: true, c: 'back', o: at(0) }); }
  const say = end ? (reach ? `shortest way: ${M.d[G]} steps` : M.wall[G] ? 'G is on a wall' : 'no way to reach G') : again > 0 ? `squares marked: ${done}, sides checked: ${4 * done}` : at(4) > 0 ? `${M.d[G]} steps, and no way is shorter` : at(1) > 0 ? `wave ${Math.floor(wave + 1e-9)}` : ''; if (say) mid(g, say, 200, 270, { size: 15, bold: true, c: end && !reach ? 'red' : 'yellow', o: 1 });
}, { state: { p: [343, 129] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 20, 380), clamp(y, 14, 244)]; } }] });

const TOWNS = { A: [45, 74], B: [150, 34], C: [262, 48], D: [354, 92], E: [58, 186], F: [160, 142], G: [262, 166], H: [354, 208] }, ROADS = ['AB', 'AE', 'BF', 'EF', 'BC', 'CF', 'FG', 'CG', 'CD', 'DG', 'GH', 'DH'], PRICE = [4, 9, 6, 3, 8, 7, 5, 10, 2, 12, 1, 11];

lesson(23, 'Why the cheapest link is safe to take', [
  'Eight towns, and what each possible road would cost. Which roads should be built, so that all are joined for the least money?',
  'Split the towns into two sides, any way you like. At least one road must cross over. The cheapest that does costs 5.',
  'Suppose a plan avoids that road. Here’s one such plan. It joins everything, and costs 33.',
  'Add the 5 to it. Now there are two ways across, so there’s a loop, and the loop crosses back by another road: the 7.',
  'Take the 7 away. All towns are still joined, and the cost falls to 31. So no best plan leaves out the cheapest crossing.',
  ['So it’s always safe to take the cheapest road between two separate pieces. Kruskal’s algorithm does only that.', 5],
  'Go through the roads by price. One whose ends are already joined is skipped. Try other prices too.',
], [slide('k', 'roads tried', 0, 12, 8), slide('s', 'prices', 1, 20, 1)], (g, at, v) => {
  const end = at(6), cost = end && v.s > 1 ? shuffle(seeded(v.s * 29), PRICE) : PRICE, order = upto(12).sort((a, b) => cost[a] - cost[b]), K = end ? mix(12, v.k, end) : at(5) * 12, piece = Object.fromEntries(Object.keys(TOWNS).map((k) => [k, k])), state = {}; let sum = 0; order.forEach((e, i) => { if (i >= Math.floor(K + 1e-9)) return; const [a, b] = ROADS[e]; if (piece[a] === piece[b]) state[e] = 'skip'; else { state[e] = 'take'; sum += cost[e]; const old = piece[a]; for (const k in piece) if (piece[k] === old) piece[k] = piece[b]; } });
  const rival = ['GH', 'CD', 'EF', 'AB', 'BF', 'CF', 'CG'], run = Math.max(at(5), end), plan = at(2) * (1 - during(at(5), 0, 0.2)), side = at(1) * (1 - during(at(5), 0, 0.2));
  ROADS.forEach((r, e) => { const [a, b] = [TOWNS[r[0]], TOWNS[r[1]]], cross = 'ABEF'.includes(r[0]) !== 'ABEF'.includes(r[1]); let c = 'soft', w = 2, o = 0.75; if (run > 0) { if (state[e] === 'take') [c, w, o] = ['green', 5, 1]; else if (state[e] === 'skip') o = 0.25; } else { if (plan > 0.3) { if (rival.includes(r)) [c, w, o] = ['blue', 5, r === 'CF' ? 1 - 0.8 * at(4) : 1]; else o = 0.3; } if (r === 'FG' && at(1) > 0) [c, w, o] = [at(3) > 0.3 ? 'green' : 'yellow', at(3) > 0.3 ? 5 : 3.5, 1]; if (cross && side > 0.4 && plan < 0.3 && r !== 'FG') c = 'yellow'; }
    g.line([a, b], { c, w, o: o * at(0) }); if (r === 'CF' && plan > 0.3 && at(3) > 0) { const m = mix(a, b, 0.5); g.dot(m, { c: 'red', r: 15, ring: true, o: at(3) * plan }); } const m = mix(a, b, 0.5); g.dot(m, { c: 'back', r: 10, o: at(0) }); mid(g, cost[e], ...m, { size: 14, bold: w > 3, c: c === 'soft' ? 'ink' : c, o: at(0) * (run > 0 && state[e] === 'skip' ? 0.4 : r === 'CF' && at(4) > 0.5 && run === 0 ? 0.5 : 1) }); });
  g.line([[184, 14], [184, 14 + 206 * at(1)]], { c: 'pink', w: 2, dash: true, o: side }); const swirl = at(3) * (1 - at(4)); if (swirl > 0) g.line([TOWNS.F, TOWNS.G, TOWNS.C, TOWNS.F], { c: 'red', w: 1.8, dash: true, upto: at(3), o: swirl });
  Object.entries(TOWNS).forEach(([k, p]) => g.node(k, p, { r: 14, size: 14, c: side > 0.4 && run === 0 && 'ABEF'.includes(k) ? 'pink' : 'blue', o: at(0) }));
  const text = run > 0 ? `roads tried ${Math.floor(K + 1e-9)}, built ${Object.values(state).filter((s) => s === 'take').length}, cost ${sum}` : at(4) > 0.5 ? 'cost 31' : at(3) > 0.5 ? 'cost 38, with one road too many' : at(2) > 0 ? 'this plan costs 33' : at(1) > 0 ? 'roads across: 8, 7 and 5' : ''; if (text) mid(g, text, 200, 260, { size: 16, bold: true, c: run > 0 ? 'green' : 'yellow', o: at(1) });
});

const PIPES = [['s', 'a', 4], ['s', 'b', 2], ['b', 'a', 1], ['a', 'c', 5], ['b', 'd', 8], ['c', 'd', 1], ['c', 't', 6], ['d', 't', 3]], SPOTS = { s: [36, 134], a: [136, 48], b: [136, 220], c: [262, 48], d: [262, 220], t: [364, 134] };
/** First arrival times from s, and the pipe each came by. */
const flood = (pipes) => { const d = { s: 0 }, by = {}; for (let i = 0; i < 9; i++) pipes.forEach(([u, w, l], e) => { if (d[u] !== undefined && (d[w] === undefined || d[u] + l < d[w])) { d[w] = d[u] + l; by[w] = e; } }); return { d, by }; };

lesson(24, 'Shortest paths by letting water run', [
  'What is the shortest way from s to t? The numbers are lengths. Notice that the direct pipe from s to a isn’t the best way to a.',
  ['Pour water in at s. It runs down every pipe at one speed, one unit of length each second. After 2 seconds it reaches b.', 3],
  ['After 3 seconds it reaches a, by way of b. Nothing shorter leads there, or its water would have come in earlier.', 3],
  ['The water in the direct pipe arrives a second later. It finds a already wet, and changes nothing.', 3],
  ['The first time each place gets wet is its distance from s. For t, it’s 12.', 4],
  'Dijkstra’s algorithm is this flood without the waiting. It jumps to the next arrival, always the nearest place still dry.',
  'That’s why lengths may not be negative: water would have to arrive before it left. Run the clock, and change the first pipe.',
], [slide('T', 'seconds', 0, 18, 5, 0.1, (t) => dp(t)), slide('w', 's to b', 1, 9, 2)], (g, at, v) => {
  const end = at(6), pipes = PIPES.map((p, i) => (i === 1 && end ? [p[0], p[1], v.w] : p)), { d, by } = flood(pipes), jump = at(5), order = Object.keys(d).sort((a, b) => d[a] - d[b]), leap = Math.min(5, Math.floor(jump * 6)), T = end ? mix(12, v.T, end) : jump > 0 ? d[order[leap]] : at(4) > 0 ? mix(4, 12, at(4)) : at(3) > 0 ? mix(3, 4, at(3)) : at(2) > 0 ? mix(2, 3, at(2)) : 2 * at(1), run = at(1) > 0;
  const best = []; for (let x = 't'; by[x] !== undefined; x = pipes[by[x]][0]) best.push(by[x]);
  pipes.forEach(([u, w, l], e) => { const a = SPOTS[u], b = SPOTS[w], wet = run ? clamp((T - d[u]) / l) : 0, L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = mix(a, b, 16 / L), q = mix(a, b, 1 - 16 / L), late = by[w] !== e && wet >= 1; g.line([p, q], { c: 'faint', w: 11, o: at(0) }); if (wet > 0) g.line([p, q], { c: late ? 'red' : 'blue', w: 9, upto: wet, o: late ? 0.6 : 0.95 }); if (best.includes(e) && T >= d.t && run && (at(4) >= 1 || end)) g.line([p, q], { c: 'yellow', w: 3 }); g.arrow(mix(a, b, 0.8), q, { c: 'soft', w: 1.5, o: at(0) * (wet > 0.8 ? 0 : 1) }); const m = mix(a, b, 0.5), n = [(-(b[1] - a[1]) / L) * 16, ((b[0] - a[0]) / L) * 16], up = n[1] > 0 ? -1 : 1; mid(g, l, m[0] + n[0] * up, m[1] + n[1] * up, { size: 15, bold: true, o: at(0) }); });
  Object.entries(SPOTS).forEach(([k, p]) => { const wet = run && T >= d[k] - 1e-6; g.dot(p, { c: 'back', r: 15 }); g.node(k, p, { r: 15, size: 15, c: wet ? 'blue' : 'soft', o: at(0) }); if (wet && k !== 's') mid(g, `${dp(d[k])} s`, p[0], p[1] + (p[1] < 100 ? -26 : 27), { size: 14, bold: true, c: 'yellow' }); });
  if (run) words(g, `${dp(T)} seconds`, 14, 278, { size: 15, bold: true, c: 'blue' }); if (jump > 0 && !end) g.text(`next arrivals: ${order.slice(1).map((k) => `${k} ${d[k]}`).join(', ')}`, [386, 278], { size: 13, align: 'right', c: 'yellow', o: jump }); if (end) g.text(`shortest way to t: ${dp(d.t)}`, [386, 278], { size: 14, align: 'right', c: 'yellow', o: end });
  const lateNote = at(3) * (1 - during(at(4), 0, 0.2)); mid(g, 'too late', 48, 50, { size: 13, c: 'red', o: during(lateNote, 0.6, 1) });
});

const WAYS = [[1, 2, 3], [1, 3, 9], [1, 5, 12], [2, 3, 2], [2, 4, 8], [3, 4, 1], [4, 5, 2], [5, 1, 4]];
/** Shortest distances with stopovers among the first k towns, for every k, and which stopover was used last. */
const stopovers = () => { const D = upto(6).map((i) => upto(6).map((j) => (i === j ? 0 : Infinity))), mids = upto(6).map(() => Array(6).fill(0)); WAYS.forEach(([a, b, w]) => { D[a][b] = w; }); const all = [D.map((r) => [...r])], how = [mids.map((r) => [...r])]; for (let k = 1; k <= 5; k++) { for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; mids[i][j] = k; } all.push(D.map((r) => [...r])); how.push(mids.map((r) => [...r])); } return { all, how }; };

lesson(25, 'One more place to stop over', [
  'Five towns, with one-way roads. The table gives the length of the road from each town to each other one, where there is one.',
  'Now allow one stopover, but only in town 1. From 5 you can drive to 1 and on to 2: 4 + 3 = 7. The table fills a little.',
  'Allow town 2 as well. The best way from 1 to 3 either avoids 2, and we have that, or it goes to 2 and then on from 2.',
  'We have both of those parts too. So take the smaller of 9 and 3 + 2. One look at row and column 2 settles every pair.',
  ['Then allow 3, 4 and 5 in turn. The way from 1 to 5 falls from 12 to 8, by using three stopovers.', 4],
  'After the last town nothing is forbidden, so the table is right for every pair. Pick two towns, and let the stopovers in one by one.',
], [slide('k', 'stopovers up to', 0, 5, 3), slide('i', 'from', 1, 5, 1), slide('j', 'to', 1, 5, 5)], (g, at, v) => {
  const { all, how } = stopovers(), end = at(5), kf = end ? mix(5, v.k, end) : at(4) > 0 ? 2 + 3 * at(4) : at(3) > 0.5 ? 2 : at(1), k = Math.floor(kf + 0.02), D = all[k], hot = !end && at(4) === 0 && at(2) > 0 ? 2 : k, pair = end ? [v.i, v.j] : at(4) > 0 ? [1, 5] : at(2) > 0 ? [1, 3] : [5, 2];
  const P = (i) => { const t = -Math.PI / 2 + ((i - 1) * 2 * Math.PI) / 5; return [104 + 78 * Math.cos(t), 122 + 78 * Math.sin(t)]; }, S = 32, x0 = 226, y0 = 52, cell = (i, j) => [x0 + (j - 1) * S, y0 + (i - 1) * S], route = (i, j) => { const m = how[k][i][j]; return m ? [...route(i, m), ...route(m, j).slice(1)] : [i, j]; }, know = pair[0] !== pair[1] && D[pair[0]][pair[1]] < Infinity, way = know ? route(...pair) : [], glow = end || Math.max(at(1), 0);
  WAYS.forEach(([a, b, w]) => { const p = way.findIndex((x, i) => x === a && way[i + 1] === b) >= 0 && glow > 0, nudge = a === 1 && b === 5 ? -5 : a === 5 ? 5 : 0, A = [P(a)[0] + nudge * 0.6, P(a)[1] + nudge * 0.8], B = [P(b)[0] + nudge * 0.6, P(b)[1] + nudge * 0.8]; link(g, A, B, { r: 14, c: p ? 'yellow' : 'soft', w: p ? 3.5 : 1.8, o: at(0) * (p ? 1 : 0.8) }); const m = mix(A, B, a === 1 && b === 5 ? 0.5 : 0.42), c = [104, 122], d = Math.hypot(m[0] - c[0], m[1] - c[1]) || 1, push = d > 50 ? 14 : 0; const q = [m[0] + ((m[0] - c[0]) / d) * push, m[1] + ((m[1] - c[1]) / d) * push]; if (a === 1 && b === 5) { q[0] = m[0] - 16; q[1] = m[1] - 8; } if (a === 5) { q[0] = mix(A, B, 0.4)[0] + 13; q[1] = mix(A, B, 0.4)[1] + 11; } if (!push && !(a === 5) && !(a === 1 && b === 5)) g.dot(q, { c: 'back', r: 9 }); mid(g, w, ...q, { size: 14, bold: true, c: p ? 'yellow' : 'ink', o: at(0) }); });
  upto(5).forEach((n) => { const i = n + 1, free = i <= k; g.node(i, P(i), { r: 14, size: 15, c: free ? 'green' : 'blue', o: at(0) }); });
  upto(5).forEach((n) => { const i = n + 1; mid(g, i, x0 - 14, y0 + (n + 0.5) * S, { size: 14, bold: true, c: 'soft', o: at(0) }); mid(g, i, x0 + (n + 0.5) * S, y0 - 14, { size: 14, bold: true, c: 'soft', o: at(0) }); }); words(g, 'from', x0 - 34, y0 - 34, { size: 12, c: 'soft', o: at(0) }); mid(g, 'to', x0 + 2.5 * S, y0 - 34, { size: 12, c: 'soft', o: at(0) });
  for (let i = 1; i <= 5; i++) for (let j = 1; j <= 5; j++) { const [x, y] = cell(i, j), was = k ? all[k - 1][i][j] : D[i][j], cross = hot > 0 && (i === hot || j === hot) && (at(2) > 0 || at(1) > 0.3), me = i === pair[0] && j === pair[1] && glow > 0, better = D[i][j] < was; g.rect(x + 1, y + 1, S - 3, S - 3, { c: me ? 'yellow' : cross ? 'green' : 'soft', w: me ? 3 : 1.3, fill: better ? 0.45 : cross ? 0.2 : 0.05, o: at(0) }); mid(g, D[i][j] === Infinity ? '–' : D[i][j], x + S / 2 - 0.5, y + S / 2, { size: 14, bold: better || me, c: better ? 'ink' : D[i][j] === Infinity ? 'soft' : 'ink', o: at(0) }); }
  const o = at(2) * (1 - at(4)); if (o > 0) { const [a, b] = [cell(1, 2), cell(2, 3)]; g.rect(a[0] + 1, a[1] + 1, S - 3, S - 3, { c: 'pink', w: 3, fill: 0, o }); g.rect(b[0] + 1, b[1] + 1, S - 3, S - 3, { c: 'pink', w: 3, fill: 0, o }); mid(g, at(3) > 0 ? '1 to 3: the smaller of 9 and 3 + 2, so 5' : '1 to 3: now 9. Through 2: 3 + 2', 200, 268, { size: 15, c: 'pink', bold: true, o }); }
  const text = end || at(4) > 0 ? (pair[0] === pair[1] ? 'the same town: 0' : know ? `${pair[0]} to ${pair[1]}: ${D[pair[0]][pair[1]]}, by ${way.join(' → ')}` : `${pair[0]} to ${pair[1]}: no way yet`) : ''; if (text) mid(g, text, 200, 268, { size: 15, bold: true, c: 'yellow', o: Math.max(end, at(4)) }); mid(g, k ? `green: stopovers allowed in 1${k > 1 ? ` to ${k}` : ''}` : 'no stopovers', 200, 240, { size: 13, c: k ? 'green' : 'soft', o: at(0) });
});

/** Greatest flow by shortest augmenting paths, and the places still reachable at the end. */
const maxFlow = (pipes) => { const f = pipes.map(() => 0); let total0 = 0; for (;;) { const by = { s: null }, q = ['s']; for (const x of q) pipes.forEach(([a, b, c], e) => { if (a === x && !(b in by) && f[e] < c) { by[b] = [e, 1, a]; q.push(b); } if (b === x && !(a in by) && f[e] > 0) { by[a] = [e, -1, b]; q.push(a); } }); if (!('t' in by)) return { f, total: total0, side: q }; let room = Infinity; for (let x = 't'; by[x]; x = by[x][2]) room = Math.min(room, by[x][1] > 0 ? pipes[by[x][0]][2] - f[by[x][0]] : f[by[x][0]]); for (let x = 't'; by[x]; x = by[x][2]) f[by[x][0]] += by[x][1] * room; total0 += room; } };

lesson(26, 'What stops the flow', [
  'How much can run from s to t? A pipe’s width shows the most it can carry.',
  ['Send 3 by the middle: s, a, b, t. Then 1 more along the top. That’s 4 in all, and every direct route is now blocked.', 4],
  'Yet s could still send 3 to b. The trouble is that b’s way out is full, with water that came through the middle.',
  ['So turn 2 of the middle water back. It leaves a by the top pipe instead, and makes room at b for 2 from s.', 4],
  'That gives 6. Is there more? Look at the pipes that lead into t. Both are full, so no plan at all can beat 6.',
  'Any line that parts s from t limits the flow in this way. When a flow equals such a limit, both are the best possible.',
  'Change the pipes. The marked ones are the narrowest crossing, and the best flow always fills them exactly.',
], [slide('p', 's to b', 0, 8, 3), slide('q', 'a to b', 0, 8, 3), slide('r', 'b to t', 0, 8, 3)], (g, at, v) => {
  const end = at(6), caps = end ? [4, v.p, v.q, 3, v.r] : [4, 3, 3, 3, 3], S = { s: [42, 134], a: [200, 46], b: [200, 222], t: [358, 134] }, E = [['s', 'a'], ['s', 'b'], ['a', 'b'], ['a', 't'], ['b', 't']], pipes = E.map((e, i) => [...e, caps[i]]), done = maxFlow(pipes), p1 = 3 * during(at(1), 0, 0.6), p2 = during(at(1), 0.7, 1), back = 2 * at(3);
  const before = [p1 + p2, back, p1 - back, p2 + back, p1], f = end ? done.f.map((x, i) => mix(before[i], x, end)) : before, total1 = f[3] + f[4], cutOn = Math.max(at(4), end), side = end ? done.side : ['s', 'a', 'b'];
  pipes.forEach(([u, w, c], e) => { const a = S[u], b = S[w], L = Math.hypot(b[0] - a[0], b[1] - a[1]), p = mix(a, b, 17 / L), q = mix(a, b, 1 - 17 / L), full = f[e] >= c - 0.01, cut = cutOn > 0.4 && side.includes(u) && !side.includes(w), K = 4.4; if (c > 0) { g.line([p, q], { c: 'faint', w: c * K + 3, o: at(0) }); if (f[e] > 0.01) g.line([p, q], { c: full ? 'red' : 'blue', w: f[e] * K, o: 0.95 }); } const m = mix(a, b, 0.5), n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], away = e === 2 ? [40, 0] : [n[0] * 34 * (e % 3 === 0 ? -1 : 1), n[1] * 34 * (e % 3 === 0 ? -1 : 1)]; if (cut) g.line([[m[0] - n[0] * 19, m[1] - n[1] * 19], [m[0] + n[0] * 19, m[1] + n[1] * 19]], { c: 'yellow', w: 4, o: cutOn }); mid(g, `${dp(f[e])} of ${c}`, m[0] + away[0], m[1] + away[1], { size: 14, bold: full, c: full ? 'red' : 'ink', o: at(0) }); });
  const turn = at(3) * (1 - at(4)); if (turn > 0) { g.arrow([184, 176], [184, 92], { c: 'yellow', w: 3, upto: at(3), o: turn }); } const stuck = at(2) * (1 - at(3)); if (stuck > 0) link(g, S.s, S.b, { r: 24, c: 'yellow', w: 3, upto: at(2), o: stuck });
  Object.entries(S).forEach(([k, p]) => { g.dot(p, { c: 'back', r: 18 }); g.node(k, p, { r: 17, size: 17, c: cutOn > 0.4 && side.includes(k) ? 'yellow' : 'soft', o: at(0) }); });
  if (at(1) > 0) mid(g, `reaching t: ${dp(total1)}`, 100, 280, { size: 16, bold: true, c: 'blue', o: at(1) }); const lim = pipes.filter(([u, w]) => side.includes(u) && !side.includes(w)).map((x) => x[2]); if (cutOn > 0) mid(g, `crossing: ${lim.join(' + ') || 0}${lim.length > 1 ? ` = ${total(lim)}` : ''}`, 290, 280, { size: 14, c: 'yellow', o: cutOn }); const other = at(5) * (1 - end); if (other > 0) { g.line([[74, 40], [74, 40 + 190 * at(5)]], { c: 'pink', w: 2, dash: true, o: other }); mid(g, '4 + 3 = 7', 74, 246, { size: 14, c: 'pink', o: other }); }
});

lesson(27, 'Seven multiplications instead of eight', [
  'Multiplying is slow, adding is quick. To find 23 × 14 by hand, you multiply four pairs of digits: one for each rectangle.',
  'But the two rectangles for the tens are only ever needed as a sum. Can you find that sum without working out each one?',
  'Slide the sides together. A single product, (2 + 3) × (1 + 4) = 25, is the area of all four at once.',
  'Take away the two corner pieces, 2 and 12, which you need anyway. What’s left, 11, is the sum. Three products did the work of four.',
  'Strassen found such a trick for square tables of numbers. Cut into quarters, they seem to need 8 products of blocks. He used 7.',
  ['One in eight sounds small. But each block is multiplied the same way, so the saving repeats inside every piece.', 4],
  'Go deeper, and see how much of the work is left. Each level doubles the size of the table.',
], [slide('d', 'levels', 0, 30, 10)], (g, at, v) => {
  const end = at(6), area = 1 - during(at(4), 0, 0.4), shut = at(2), U = 36, gap = 40 * (1 - shut), x0 = 46, y0 = 38, w = [2 * U, 3 * U], h = [1 * U, 4 * U];
  if (area > 0) { [[0, 0, '2 × 1', 'blue', 2], [1, 0, '3 × 1', 'yellow', 3], [0, 1, '2 × 4', 'yellow', 8], [1, 1, '3 × 4', 'blue', 12]].forEach(([i, j, s, c, n], k) => { const x = x0 + (i ? w[0] + gap : 0), y = y0 + (j ? h[0] + gap * 0.6 : 0), off = c === 'blue' ? at(3) : 0; g.rect(x, y, w[i] - 2, h[j] - 2, { c: at(1) > 0.3 || c === 'blue' ? c : 'blue', w: 1.6, fill: 0.45 * (1 - 0.85 * off), o: step(at(0), k, 4) * area }); mid(g, `${s} = ${n}`, x + w[i] / 2, y + h[j] / 2, { size: 14, bold: true, o: step(at(0), k, 4) * area * (1 - 0.6 * off) }); });
    const o = at(0) * area; mid(g, '2', x0 + U, y0 - 14, { size: 15, c: 'soft', o }); mid(g, '3', x0 + w[0] + gap + 1.5 * U, y0 - 14, { size: 15, c: 'soft', o }); mid(g, '1', x0 - 16, y0 + U / 2, { size: 15, c: 'soft', o }); mid(g, '4', x0 - 16, y0 + h[0] + gap * 0.6 + 2 * U, { size: 15, c: 'soft', o });
    const X = 326; mid(g, '20 + 3', X, 60, { size: 14, c: 'soft', o: at(0) * area * (1 - shut) }); mid(g, 'times', X, 80, { size: 12, c: 'soft', o: at(0) * area * (1 - shut) }); mid(g, '10 + 4', X, 100, { size: 14, c: 'soft', o: at(0) * area * (1 - shut) }); mid(g, 'tens: 3 + 8', X + 6, 150, { size: 15, bold: true, c: 'yellow', o: at(1) * area * (1 - shut) }); mid(g, '5 × 5 = 25', X, 80, { size: 16, bold: true, o: shut * area }); mid(g, '25 − 2 − 12 = 11', X, 120, { size: 15, bold: true, c: 'yellow', o: at(3) * area }); mid(g, '200 + 110 + 12', X, 156, { size: 14, c: 'soft', o: at(3) * area }); mid(g, '= 322', X, 178, { size: 15, bold: true, o: at(3) * area }); }
  const deep = end ? Math.min(3, v.d) : 1 + 2 * at(5), show = during(at(4), 0.4, 1), draw = (x, y, W, H, lev, o) => { if (o <= 0) return; if (lev === 0) { g.rect(x, y, W, H, { c: 'blue', w: 0, fill: 0.85, o }); return; } const wide = W >= H, m = wide ? 4 : 2, n = wide ? 2 : 4, a = W / m, b = H / n, e = 0.03 * Math.min(a, b) + 0.15; upto(8).forEach((k) => { if (k !== 5) draw(x + (k % m) * a + e, y + Math.floor(k / m) * b + e, a - 2 * e, b - 2 * e, lev - 1, o); else if (lev === Math.ceil(deep) && !end) g.rect(x + (k % m) * a + e, y + Math.floor(k / m) * b + e, a - 2 * e, b - 2 * e, { c: 'red', w: 1.5, fill: 0.15, o: o * 0.7 }); }); };
  if (show > 0) { const lo = Math.floor(deep + 1e-9), t = deep - lo; draw(40, 26, 320, 170, lo, show * (1 - t)); if (t > 0) draw(40, 26, 320, 170, lo + 1, show * t); const d = end ? v.d : Math.round(deep), left = (7 / 8) ** (end ? mix(3, d, end) : d); mid(g, end ? `${d} level${d === 1 ? '' : 's'}: table ${comma(2 ** d)} wide` : d === 1 ? '7 blocks of 8' : `after ${d} levels: ${comma(7 ** d)} of ${comma(8 ** d)} products`, 200, 222, { size: 15, bold: true, o: show }); g.rect(40, 240, 320, 14, { c: 'soft', w: 1, fill: 0.1, o: show }); g.rect(40, 240, 320 * left, 14, { c: 'yellow', w: 0, fill: 0.9, o: show }); mid(g, `${dp(left * 100)}% of the work is left`, 200, 274, { size: 15, c: 'yellow', o: show }); if (end && v.d > 3) mid(g, 'picture stops at 3 levels', 200, 12, { size: 12, c: 'soft', o: end }); }
});

lesson(28, 'The best corner', [
  ['A bakery plans x trays of bread and y trays of cake. Each limit, such as flour or oven time, rules out one side of a line.', 3],
  'What’s left is every plan that is possible. A tray of bread earns 3 and one of cake earns 5. Which of all these points earns most?',
  'All plans that earn 15 lie on one line. So do those that earn 20, on a parallel line further out.',
  'So push the line outwards for as long as it still touches the shape. The last thing it touches is a corner: 34.',
  ['The simplex method needs no moving line. It walks from corner to corner, always to a neighbour that earns more.', 4],
  'When neither neighbour is better, it stops. The shape has no dents, so if both sides fall away from here, everything does.',
  'Change what the trays earn. The best corner stays put for a while, and then jumps. What happens in between?',
], [slide('p', 'bread earns', 0, 9, 3), slide('q', 'cake earns', 0, 9, 5)], (g, at, v) => {
  const U = 34, P = ([x, y]) => [44 + x * U, 254 - y * U], poly = [[0, 0], [6, 0], [6, 2], [3, 5], [0, 5]], end = at(6), p = end ? mix(3, v.p, end) : 3, q = end ? mix(5, v.q, end) : 5, worth = ([x, y]) => p * x + q * y, best = Math.max(...poly.map(worth)), tops = poly.filter((c) => Math.abs(worth(c) - best) < 0.02);
  const lim = [step(at(0), 0, 3), step(at(0), 1, 3), step(at(0), 2, 3)]; g.arrow(P([0, 0]), P([8.6, 0]), { c: 'soft', w: 1.8 }); g.arrow(P([0, 0]), P([0, 7]), { c: 'soft', w: 1.8 }); words(g, 'bread', 344, 268, { size: 13, c: 'soft' }); words(g, 'cake', 12, 22, { size: 13, c: 'soft' }); [2, 4, 6].forEach((n) => { mid(g, n, ...P([n, -0.45]), { size: 12, c: 'soft' }); mid(g, n, ...P([-0.45, n]), { size: 12, c: 'soft' }); });
  g.line([P([6, 0]), P([6, 6.2])], { c: 'blue', w: 2, upto: lim[0], o: 0.8 }); g.line([P([0, 5]), P([8, 5])], { c: 'blue', w: 2, upto: lim[1], o: 0.8 }); g.line([P([1.4, 6.6]), P([8, 0])], { c: 'blue', w: 2, upto: lim[2], o: 0.8 }); g.poly(poly.map(P), { c: 'blue', fill: 0.3, w: 0, o: at(1) });
  const level = end ? best : at(3) > 0 ? mix(20, 34, at(3)) : mix(15, 20, during(at(2), 0.5, 1)), iso = (e, o, upto1 = 1) => { if (p + q < 0.05) return; const pts = []; const add = (x, y) => { if (x >= -0.01 && x <= 8.61 && y >= -0.01 && y <= 7.01) pts.push([x, y]); }; if (q > 0.01) { add(0, e / q); add(8.6, (e - p * 8.6) / q); } if (p > 0.01) { add(e / p, 0); add((e - q * 7) / p, 7); } pts.sort((a, b) => a[0] - b[0] || b[1] - a[1]); if (pts.length > 1) g.line([P(pts[0]), P(pts.at(-1))], { c: 'yellow', w: 3, o, upto: upto1 }); };
  if (at(2) > 0) { iso(level, 1, during(at(2), 0, 0.4)); if (!end && at(3) === 0) iso(15, 0.4 * during(at(2), 0.5, 1)); }
  const val = (c, o, s) => { const [x, y] = P(c); mid(g, dp(worth(c)), x + (c[0] === 0 ? 20 : c[0] === 3 ? 6 : 20), y + (c[1] === 0 ? -14 : -16), { size: 14, bold: true, c: s ?? 'ink', o }); }, corners = Math.max(at(4), 0); if (corners > 0) poly.forEach((c) => { const top = tops.includes(c); g.dot(P(c), { c: top ? 'green' : 'ink', r: top ? 7 : 4, o: corners }); val(c, corners, top ? 'green' : 'ink'); });
  const walk0 = at(4) * (1 - at(5)); if (walk0 > 0) { const t = at(4) * 2, way = [[0, 0], [0, 5], [3, 5]], a = Math.min(1, Math.floor(t)); g.line(way.slice(0, a + 1).concat([mix(way[a], way[a + 1], t - a)]).map(P), { c: 'pink', w: 4, o: walk0 }); g.dot(P(mix(way[a], way[a + 1], t - a)), { c: 'pink', r: 11, ring: true, o: walk0 }); }
  const fall = at(5) * (1 - end); if (fall > 0) { link(g, P([3, 5]), P([0.8, 5]), { r: 10, c: 'red', w: 3.5, upto: at(5), o: fall }); link(g, P([3, 5]), P([5.4, 2.6]), { r: 10, c: 'red', w: 3.5, upto: at(5), o: fall }); mid(g, 'less', ...P([1.6, 4.55]), { c: 'red', o: fall }); mid(g, 'less', ...P([3.6, 3.4]), { c: 'red', o: fall }); }
  if (at(2) > 0 && !end) g.text(`earning ${Math.round(level)}`, [384, 60], { size: 16, bold: true, c: 'yellow', align: 'right', o: during(at(2), 0, 0.3) }); if (end) { g.text(`best: ${dp(best)}`, [384, 40], { size: 16, bold: true, c: 'yellow', align: 'right', o: end }); g.text(p + q < 0.05 ? 'every plan' : tops.length > 1 ? 'a whole edge' : `bread ${tops[0]?.[0]}, cake ${tops[0]?.[1]}`, [384, 62], { size: 13, align: 'right', o: end }); }
});

lesson(29, 'Points that pair up again and again', [
  'To multiply long polynomials, we first need their values at many points. Eight coefficients at eight points: 64 small steps.',
  'Choose the points in pairs, $z$ and $-z$. Here each filled dot has its partner, a ring, straight across the circle.',
  'Split the polynomial into even and odd powers. Then both halves depend only on $z^2$, and that’s the same for $z$ and $-z$.',
  ['Squaring a point on this circle doubles its angle. Watch: every ring lands on its own partner. Eight points become four.', 4],
  ['Those four are evenly spaced again, so they pair up too. Square once more: two points. And again: one.', 4],
  'So there are three rounds of halving, with eight small steps in each. That makes 24 steps in place of 64.',
  'Take more points, and square them until one is left. Points on a straight line would pair up only once.',
], [slide('k', 'points', 1, 6, 4, 1, (k) => String(2 ** k)), slide('s', 'squarings', 0, 6, 0)], (g, at, v) => {
  const end = at(6), k = end ? v.k : 3, n = 2 ** k, s = end ? Math.min(v.s, k) : at(4) > 0 ? 1 + 2 * at(4) : at(3), whole = Math.floor(s + 1e-9), part = ease(s - whole), C = [118, 138], R = 88, turn = (j) => ((2 * Math.PI * j) / n) * 2 ** whole * (1 + part), Q = (a) => [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)], left = Math.max(1, n / 2 ** whole), hues = ['blue', 'yellow', 'green', 'pink'];
  g.circle(C, R, { c: 'faint', w: 2, o: at(0) }); g.line([[C[0] - R - 12, C[1]], [C[0] + R + 12, C[1]]], { c: 'faint', w: 1.2, o: at(0) }); g.line([[C[0], C[1] - R - 12], [C[0], C[1] + R + 12]], { c: 'faint', w: 1.2, o: at(0) });
  const fresh = end ? 1 : at(1), tie = end ? 0 : at(1) * (1 - at(3)); if (tie > 0) upto(n / 2).forEach((j) => g.line([Q(turn(j)), Q(turn(j + n / 2))], { c: hues[j % 4], w: 1.5, dash: true, upto: at(1), o: tie }));
  // Each point is drawn once for every start that lands there; partners of this round are a dot and a ring.
  upto(left).forEach((j) => { const p = Q(turn(j)), half = j >= left / 2 && left > 1, hue = left > 8 ? 'blue' : hues[(left > 1 ? j % (left / 2) : 0) % 4], big = left > 32 ? 4 : left > 16 ? 5 : 7; if (half && fresh > 0.5) g.dot(p, { c: hue, r: big + 4, ring: true, o: at(0) }); else g.dot(p, { c: fresh > 0.5 ? hue : 'blue', r: big, o: step(at(0), j, left) }); });
  const X = 238, grid = at(0) * (1 - during(at(1), 0, 0.4)); if (grid > 0) { upto(64).forEach((i) => g.rect(X + 8 + (i % 8) * 16, 62 + Math.floor(i / 8) * 16, 13, 13, { c: 'red', w: 0, fill: 0.75, o: step(at(0), Math.floor(i / 8), 8) * grid })); mid(g, '64 steps', X + 72, 210, { size: 15, c: 'red', o: grid }); }
  const f = at(2) * (1 - during(at(5), 0, 0.3)) * (1 - end); if (f > 0) { g.tex('p(z) = E(z^2) + z\\,O(z^2)', [308, 78], { size: 13, c: 'ink', o: f }); g.tex('p(-z) = E(z^2) - z\\,O(z^2)', [308, 106], { size: 13, c: 'ink', o: f * during(at(2), 0.4, 1) }); }
  if (!end && at(3) > 0) mid(g, `points left: ${left}`, 314, 160, { size: 17, bold: true, c: 'yellow', o: during(at(3), 0, 0.3) * (1 - during(at(5), 0, 0.3)) });
  const lev = at(5) * (1 - end); if (lev > 0) { [[1, 8], [2, 4], [4, 2]].forEach(([m, w], i) => { const t = step(at(5), i, 3); upto(m).forEach((b) => upto(w).forEach((c) => g.rect(X + 4 + b * (w * 16 + 0) + c * 16 + b * 3, 66 + i * 42, 13, 26, { c: 'green', w: 0, fill: 0.85, o: t * (1 - end) }))); }); mid(g, '3 rounds of 8: 24 steps', 314, 206, { size: 14, c: 'green', o: lev }); }
  if (end) { mid(g, `points left: ${left}`, 314, 70, { size: 17, bold: true, c: 'yellow', o: end }); mid(g, `one by one: ${comma(n * n)}`, 314, 124, { size: 14, c: 'red', o: end }); mid(g, `by halving: ${n} × ${k} = ${comma(n * k)}`, 314, 150, { size: 14, c: 'green', o: end }); g.rect(244, 172, 140, 12, { c: 'red', w: 0, fill: 0.8, o: end }); g.rect(244, 190, (140 * k) / n, 12, { c: 'green', w: 0, fill: 0.9, o: end }); }
  mid(g, whole && part === 0 ? `after ${whole} squaring${whole > 1 ? 's' : ''}` : 'points on the unit circle', C[0], 262, { size: 13, c: 'soft', o: at(0) });
});

/** Euclid's squares cut from an a by b floor: [x, y, side, round], and each round's sides. */
const squares = (a, b) => { const out = [], rounds = []; let x = 0, y = 0, w = a, h = b, r = 0; while (w > 0 && h > 0) { rounds.push([Math.max(w, h), Math.min(w, h)]); if (w >= h) { while (w >= h) { out.push([x, y, h, r]); x += h; w -= h; } } else while (h >= w) { out.push([x, y, w, r]); y += w; h -= w; } r++; } return { out, rounds, tile: out.at(-1)[2] }; };

lesson(30, 'The largest tile that fits a floor', [
  'A floor is 48 by 18. What is the largest square tile that covers it exactly, with no cutting?',
  'Lay down two squares as large as will go, 18 by 18. A strip 12 wide is left over.',
  'A tile that fits 48 and 18 also fits 48 − 18 − 18 = 12. And one that fits 18 and 12 fits 48 as well. So the strip has the same tiles.',
  ['We can forget the big squares and solve the strip in the same way: one square of 12, then two of 6. Nothing is left.', 4],
  'The last square is the answer, and it tiles everything: 6 goes into 48 eight times, and into 18 three times.',
  'It’s quick, too. Two rounds always cut the longer side to less than half, so even huge numbers need few rounds.',
  'Choose your own floor. Which sizes take the most rounds? Compare 55 by 34 with 54 by 18.',
], [slide('a', 'long side', 1, 60, 55), slide('b', 'short side', 1, 60, 34)], (g, at, v) => {
  const end = at(6), a = end ? v.a : 48, b = end ? v.b : 18, { out, rounds, tile } = squares(a, b), U = Math.min(320 / a, (end ? 200 : 135) / b), x0 = 200 - (a * U) / 2, y0 = 40, hues = ['blue', 'green', 'pink', 'red'], show = (r) => (end ? clamp(end * (rounds.length + 1) - r) : r === 0 ? at(1) : at(3) > 0 ? step(at(3), r - 1, 2) : 0), slowly = at(5) * (1 - end);
  g.rect(x0, y0, a * U, b * U, { c: 'ink', w: 2.5, fill: 0.06, o: at(0) }); mid(g, a, 200, 24, { size: 15, bold: true, o: at(0) }); mid(g, b, x0 - 14, y0 + (b * U) / 2, { size: 15, bold: true, o: at(0) });
  const fade = at(2) * (1 - during(at(4), 0, 0.3)); out.forEach(([x, y, s, r], i) => { const same = out.filter((q) => q[3] === r), t = step(show(r), same.indexOf(out[i]), same.length); if (t <= 0) return; const S = s * U * mix(0.5, 1, t), c = s === tile && (end || at(3) >= 1) ? 'yellow' : hues[r % 4]; g.rect(x0 + x * U + 1, y0 + y * U + 1, S - 2, S - 2, { c, w: 1.5, fill: 0.45, o: t * (r === 0 && !end ? 1 - 0.65 * fade : 1) }); if (s * U > 22) mid(g, s, x0 + (x + s / 2) * U, y0 + (y + s / 2) * U, { size: 14, bold: true, o: t * (1 - during(at(4), 0, 0.3) * (end ? 0 : 1)) * (r === 0 && !end ? 1 - 0.65 * fade : 1) }); });
  if (!end) { const strip = Math.max(at(1), 0) * (1 - during(at(3), 0, 0.3)); g.rect(x0 + 36 * U, y0, 12 * U, 18 * U, { c: 'yellow', w: 3, fill: 0.05, o: strip }); mid(g, '12 by 18', x0 + 42 * U, y0 + 9 * U, { size: 14, c: 'yellow', o: strip }); }
  const tiles = end ? 0 : at(4); if (tiles > 0) { upto(24).forEach((i) => { const x = i % 8, y = Math.floor(i / 8); g.rect(x0 + x * 6 * U + 1, y0 + y * 6 * U + 1, 6 * U - 2, 6 * U - 2, { c: 'yellow', w: 2, fill: 0.25, o: during(tiles, i / 36, i / 36 + 0.3) }); }); }
  const why = at(2) * (1 - at(3)); mid(g, 'fits 48 and 18: then it fits 12', 200, 208, { size: 15, c: 'yellow', o: why }); mid(g, 'fits 18 and 12: then it fits 48', 200, 234, { size: 15, c: 'yellow', o: during(at(2), 0.5, 1) * (1 - at(3)) }); mid(g, 'tile: 6', 200, 212, { size: 17, bold: true, c: 'yellow', o: at(4) * (1 - at(5)) });
  if (slowly > 0) [48, 18, 12, 6].forEach((n, i) => { const t = step(at(5), i, 4); g.rect(70, 196 + i * 22, n * 5.4 * t, 15, { c: i % 2 ? 'soft' : 'blue', w: 0, fill: 0.85, o: slowly }); g.text(n, [60, 204 + i * 22], { size: 14, bold: true, align: 'right', o: t * slowly }); });
  if (end) { mid(g, `largest tile: ${tile}`, 116, 270, { size: 17, bold: true, c: 'yellow', o: end }); mid(g, `${rounds.length} round${rounds.length > 1 ? 's' : ''}, ${out.length} square${out.length > 1 ? 's' : ''}`, 290, 270, { size: 14, c: 'soft', o: end }); }
});

const border = (s) => { for (let k = s.length - 1; k > 0; k--) if (s.slice(0, k) === s.slice(-k)) return k; return 0; };

lesson(31, 'Never look at the same letter twice', [
  'We’re looking for ababaca in a longer text. The first five letters agree, but the sixth doesn’t. Must we slide by one and start again?',
  'Those five letters of text aren’t a mystery. They matched, so they’re the first five letters of the pattern itself.',
  'So we can test a slide on the pattern alone. By one place? Then a sits under b, so it fails without looking at the text.',
  'By two places? Then aba sits under aba, and it fits. It’s the longest start of ababa that is also an end of it.',
  ['So slide by two, keep those three, and go on from the very letter where we stopped. The text is never read twice.', 4],
  'All this can be worked out in advance: for each number of matched letters, how many of them survive the slide.',
  'Choose a pattern and how much of it matched. How far may it slide, and when must it start again from nothing?',
], [slide('w', 'pattern', 1, 5, 1), slide('k', 'letters matched', 1, 7, 6)], (g, at, v) => {
  const end = at(6), text = 'abababacab', W = ['ababaca', 'aabaaab', 'abcabcd', 'aaaaaab', 'abacaba'][end ? v.w - 1 : 0], k = end ? Math.min(v.k, 7) : 5, S = 34, x0 = 32, yT = 60, yP = 104, keep = border(W.slice(0, k)), T = end ? W.slice(0, k) : text, cell = (s, x, y, c, o, fill = 0.2) => { g.rect(x + 1, y, S - 3, 32, { c, w: 1.6, fill, o }); mid(g, s, x + S / 2 - 0.5, y + 16, { size: 17, bold: true, o }); };
  const slip = end ? (k - keep) * end : at(4) > 0 ? 2 : at(3) > 0 ? mix(1, 2, during(at(3), 0, 0.5)) : during(at(2), 0, 0.5), read = at(4) > 0 ? 5 + 4 * at(4) : 5, small = at(5) * (1 - end), known = at(1) * (1 - at(4));
  words(g, end ? 'text just matched' : 'text', x0, yT - 16, { size: 12, c: 'soft', o: at(0) }); [...T].forEach((s, i) => { const seen = end || i < read, hot = !end && i === 5 && at(4) === 0; cell(s, x0 + i * S, yT, hot ? 'red' : seen ? 'blue' : 'soft', at(0) * (seen || hot || known === 0 ? 1 : 1 - 0.7 * known), seen ? 0.3 : 0.08); });
  [...W].forEach((s, i) => { const on = i + slip, under = T[Math.round(on)], whole = Math.abs(slip - Math.round(slip)) < 0.01, inKnown = Math.round(on) < (end ? k : 5), good = whole && under === s && inKnown, bad = whole && under !== undefined && under !== s && inKnown; let c = 'soft'; if (end) c = i < keep && end > 0.98 ? 'green' : 'soft'; else if (at(4) > 0) c = on < read - 0.01 ? 'green' : 'soft'; else if (at(2) === 0) c = i < 5 ? 'green' : i === 5 ? 'red' : 'soft'; else c = good ? 'green' : bad ? 'red' : 'soft'; if (at(0) > 0) cell(s, x0 + on * S, yP + 6, c, during(at(0), i / 14, i / 14 + 0.5) * (end && x0 + on * S > 396 - S ? 0 : 1), c === 'soft' ? 0.08 : 0.35); });
  words(g, 'pattern', x0, yP + 54, { size: 12, c: 'soft', o: at(0) }); if (known > 0) g.line([[x0, yT + 38], [x0 + 5 * S - 3, yT + 38]], { c: 'yellow', w: 3, upto: at(1), o: known });
  const say = end ? '' : at(4) > 0.98 ? 'found' : at(3) > 0.6 ? 'slide by 2: fits, 3 letters kept' : at(3) > 0 ? '' : at(2) > 0.5 ? 'slide by 1: clashes' : at(1) > 0.3 ? 'known without looking: ababa' : ''; mid(g, say, 200, 184, { size: 15, bold: true, c: at(2) > 0.5 && at(3) === 0 ? 'red' : at(3) > 0 ? 'green' : 'yellow', o: small > 0 ? 1 - at(5) : 1 });
  const tab = Math.max(small, end); if (tab > 0) { words(g, 'matched', 20, 226, { size: 12, c: 'soft', o: tab }); words(g, 'kept', 20, 258, { size: 12, c: 'green', o: tab }); upto(7).forEach((i) => { const t = end ? 1 : step(at(5), i, 7), hot = end && i + 1 === k; mid(g, i + 1, 98 + i * 40, 226, { size: 15, c: hot ? 'yellow' : 'soft', bold: hot, o: t }); mid(g, border(W.slice(0, i + 1)), 98 + i * 40, 258, { size: 17, bold: true, c: hot ? 'yellow' : 'green', o: t }); }); }
  if (end) mid(g, `${k} matched, ${keep} kept: slide by ${k - keep}`, 200, 188, { size: 15, bold: true, c: 'yellow', o: end });
});

const crossing = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
/** Graham's scan in screen pixels (y down): the order of visits and every push and pop. */
const scan = (pts) => { const lo = pts.reduce((m, p, i) => (p[1] > pts[m][1] || (p[1] === pts[m][1] && p[0] < pts[m][0]) ? i : m), 0), ang = (i) => Math.atan2(pts[lo][1] - pts[i][1], pts[i][0] - pts[lo][0]), far = (i) => Math.hypot(pts[i][0] - pts[lo][0], pts[i][1] - pts[lo][1]), order = upto(pts.length).filter((i) => i !== lo).sort((a, b) => ang(a) - ang(b) || far(a) - far(b)), st = [lo], log = [{ st: [lo], now: lo }]; order.forEach((i) => { while (st.length > 1 && crossing(pts[st.at(-2)], pts[st.at(-1)], pts[i]) >= 0) { const out = st.pop(); log.push({ st: [...st], now: i, out, from: st.at(-1) }); } st.push(i); log.push({ st: [...st], now: i }); }); return { lo, order, log, hull: st }; };

lesson(32, 'Stretching a band round the points', [
  'Eleven nails in a board. Snap a rubber band round them all. Which nails does it touch, and how could a program tell?',
  'Start at the lowest nail, which the band must touch. Sweep a ray round from there, and number the others as it meets them.',
  ['Visit them in that order. As long as the path bends left at each nail, keep it.', 3],
  'A right turn makes a dent. The nail at the dent lies inside a triangle of three others, so the band can’t touch it. Drop it.',
  ['Carry on in this way, stepping back for each right turn. At the end no dents are left, and that’s the band.', 5],
  'Each nail is added once, and dropped at most once. After the sorting, the walk takes no more than two steps a nail.',
  'Drag the ringed nail about. When does the band let go of a nail, and when does it catch one?',
], [slide('s', 'nails', 1, 20, 1)], (g, at, v) => {
  const end = at(6), r = seeded((end ? v.s : 1) * 61 + 8), base = end && v.s > 1 ? upto(10).map(() => [40 + r() * 320, 34 + r() * 200]) : [[206, 246], [330, 206], [262, 178], [352, 118], [290, 92], [236, 128], [250, 34], [176, 86], [92, 52], [118, 146]], pts = [...base, end ? v.p : [58, 178]], { lo, order, log, hull } = scan(pts), firstOut = log.findIndex((e) => e.out !== undefined), t2 = at(2) * (firstOut - 1), t4 = at(4) * (log.length - 1 - firstOut), step0 = end ? log.length - 1 : at(4) > 0 ? firstOut + Math.floor(t4 + 1e-9) : at(3) > 0.6 ? firstOut : at(2) > 0 ? Math.floor(t2 + 1e-9) : 0, e = log[step0], closing = end || during(at(4), 0.95, 1);
  if (at(1) > 0 && !end) { const a = at(1) * Math.PI, ray = 1 - during(at(2), 0, 0.2); if (at(1) < 1) g.line([pts[lo], [pts[lo][0] + 210 * Math.cos(a), pts[lo][1] - 210 * Math.sin(a)]], { c: 'yellow', w: 2, o: ray }); order.forEach((i) => g.line([pts[lo], pts[i]], { c: 'faint', w: 1.2, o: Math.atan2(pts[lo][1] - pts[i][1], pts[i][0] - pts[lo][0]) < a ? ray : 0 })); }
  if (at(2) > 0 || end) { const path = e.st.map((i) => pts[i]); if (closing > 0) g.poly(hull.map((i) => pts[i]), { c: 'green', fill: 0.15, w: 0, o: closing }); g.line(closing > 0.5 ? [...path, pts[lo]] : path, { c: 'green', w: 3.5 }); if (e.out !== undefined && !end) { g.line([pts[e.from], pts[e.now]], { c: 'yellow', w: 2, dash: true }); } }
  const dent = at(3) * (1 - during(at(4), 0, 0.1)); if (dent > 0) { const d = log[firstOut], P = pts[d.out]; g.poly([pts[lo], pts[d.from], pts[d.now]], { c: 'red', fill: 0.2, w: 1.5, o: dent }); g.dot(P, { c: 'red', r: 14, ring: true, o: dent }); if (at(3) <= 0.6) g.line([P, pts[d.now]], { c: 'red', w: 3, upto: during(at(3), 0, 0.4) }); }
  pts.forEach((p, i) => { const on = (at(2) > 0 || end) && e.st.includes(i), n = order.indexOf(i), gone = (at(2) > 0 || end) && !on && log.slice(0, step0 + 1).some((x) => x.out === i); g.dot(p, { c: on ? 'green' : gone ? 'red' : i === lo && at(1) > 0 ? 'yellow' : 'blue', r: 6, o: during(at(0), i / 22, i / 22 + 0.4) }); if (n >= 0 && !end) { const out = hull.includes(i), cx = p[0] - 208, cy = p[1] - 138, cl = Math.hypot(cx, cy) || 1, off = out ? [(17 * cx) / cl, (17 * cy) / cl] : [-15, -6], met = at(1) > 0 && Math.atan2(pts[lo][1] - p[1], p[0] - pts[lo][0]) < at(1) * Math.PI + 0.001; mid(g, n + 1, p[0] + off[0], p[1] + off[1], { size: 13, c: 'soft', o: met ? 1 : 0 }); } });
  const band = at(0) * (1 - at(1)); if (band > 0) g.line([...hull, hull[0]].map((i) => mix([200, 140], pts[i], mix(1.35, 1, during(at(0), 0.4, 1)))), { c: 'pink', w: 2.5, o: during(at(0), 0.2, 0.5) * (1 - during(at(1), 0, 0.3)) });
  const adds = log.filter((x) => x.out === undefined).length, drops = log.length - adds; if (at(5) > 0 && !end) { g.rect(24, 270, adds * 13 * during(at(5), 0, 0.5), 14, { c: 'green', w: 0, fill: 0.85 }); g.rect(26 + adds * 13, 270, drops * 13 * during(at(5), 0.5, 1), 14, { c: 'red', w: 0, fill: 0.85 }); words(g, `${adds} added, ${drops} dropped`, 252, 277, { size: 13, o: at(5) }); } if (end) mid(g, `${hull.length} nails touch the band, ${11 - hull.length} don’t`, 200, 278, { size: 15, bold: true, c: 'green', o: end });
}, { state: { p: [58, 178] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 16, 384), clamp(y, 16, 256)]; } }] });

const CLAUSES = [[['x', 1], ['y', 1], ['z', 0]], [['x', 0], ['y', 1], ['z', 1]], [['x', 0], ['y', 0], ['z', 1]]];

lesson(33, 'One hard puzzle inside another', [
  'Make x, y and z true or false, so that every bracket contains something true. With many brackets, no quick method is known.',
  'Turn it into a picture. Draw one dot for each entry, with a group of three for each bracket.',
  'Join two dots if they’re in different groups and can both be true. Only pairs such as x and not x stay apart.',
  'Now look for three dots that are all joined to each other. They must come from three different groups, and no two of them clash.',
  'So make those entries true, and every bracket is satisfied. It works backwards too: a solution always gives such a triangle.',
  'Whoever could quickly find large groups of mutual friends could solve every such puzzle. That’s how hardness is passed on.',
  'Choose the values yourself. A triangle of true dots appears exactly when all three brackets are satisfied.',
], [slide('x', '$x$', 0, 1, 1, 1, (b) => (b ? 'true' : 'false')), slide('y', '$y$', 0, 1, 0, 1, (b) => (b ? 'true' : 'false')), slide('z', '$z$', 0, 1, 0, 1, (b) => (b ? 'true' : 'false'))], (g, at, v) => {
  const end = at(6), set = end ? { x: v.x, y: v.y, z: v.z } : { x: 0, y: 1, z: 1 }, home = [[[70, 214], [48, 160], [80, 106]], [[148, 66], [200, 52], [252, 66]], [[320, 106], [352, 160], [330, 214]]], row = (i, j) => [200 + (j - 1) * 62, 62 + i * 58], move = end ? 1 : at(1), pick = [1, 1, 2], truth = (i, j) => CLAUSES[i][j][1] === set[CLAUSES[i][j][0]];
  const P = (i, j) => mix(row(i, j), home[i][j], move), clash = (a, b) => a[0] === b[0] && a[1] !== b[1], chosen = (i) => (end ? [0, 1, 2].find((j) => truth(i, j)) : pick[i]), found = end ? [0, 1, 2].every((i) => chosen(i) !== undefined) : true;
  for (let i = 0; i < 3; i++) for (let k = i + 1; k < 3; k++) for (let j = 0; j < 3; j++) for (let m = 0; m < 3; m++) { const no = clash(CLAUSES[i][j], CLAUSES[k][m]), both = end && truth(i, j) && truth(k, m); if (no) { g.line([P(i, j), P(k, m)], { c: 'red', w: 1.5, dash: true, o: during(at(2), 0.6, 1) * (1 - at(3)) * 0.8 }); continue; } g.line([P(i, j), P(k, m)], { c: both ? 'green' : 'soft', w: both ? 2 : 1.4, upto: during(at(2), 0, 0.7), o: at(2) * (end ? (both ? 0.8 : 0.18) : 1 - 0.7 * at(3)) }); }
  const tri = end ? (found ? end : 0) : at(3); if (tri > 0 && found) g.line([P(0, chosen(0)), P(1, chosen(1)), P(2, chosen(2)), P(0, chosen(0))], { c: 'yellow', w: 5, upto: end ? 1 : tri });
  CLAUSES.forEach((cl, i) => { ['(', ')'].forEach((s, j) => g.text(s, [row(i, 1)[0] + (j ? 94 : -94), row(i, 1)[1] - 1], { size: 28, c: 'soft', o: at(0) * (1 - during(move, 0, 0.3)) }));
    cl.forEach((e, j) => { const p = P(i, j), hot = !end && at(3) > 0.3 && pick[i] === j, tr = end ? truth(i, j) : at(4) > 0.4 && truth(i, j), R = 20; g.dot(p, { c: 'back', r: R }); g.dot(p, { c: tr ? 'green' : hot ? 'yellow' : 'soft', r: R, ring: !(tr || hot), o: at(0) }); mid(g, e[1] ? e[0] : `not ${e[0]}`, ...p, { size: e[1] ? 16 : 13, bold: true, c: tr || hot ? 'back' : 'ink', o: at(0) }); }); });
  if (!end && at(0) > 0 && move < 1) { mid(g, 'three brackets, each needing something true', 200, 236, { size: 14, c: 'soft', o: at(0) * (1 - during(move, 0, 0.3)) }); }
  mid(g, 'red: can’t both be true', 200, 270, { size: 14, c: 'red', o: during(at(2), 0.6, 1) * (1 - at(3)) }); const good = CLAUSES.filter((c, i) => c.some((_, j) => truth(i, j))).length; if (end) mid(g, good === 3 ? 'all three satisfied' : `only ${good} of 3 satisfied, so no triangle`, 200, 270, { size: 16, bold: true, c: good === 3 ? 'green' : 'red', o: end }); else mid(g, 'x false, y true, z true', 200, 270, { size: 16, bold: true, c: 'green', o: at(4) * (1 - at(5)) }); if (!end) mid(g, 'solve the picture, and you solve the logic', 200, 270, { size: 15, bold: true, c: 'yellow', o: during(at(5), 0.3, 1) });
  const pass = at(5) * (1 - end); if (pass > 0) g.dot(mix(P(0, 1), P(2, 2), at(5)), { c: 'yellow', r: 26, ring: true, o: pass * (1 - during(at(5), 0.8, 1)) });
});

const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), tour = (p, o) => total(o.map((x, i) => dist(p[x], p[o[(i + 1) % o.length]])));
/** Prim's tree from town 0, the walk round it, the shortened round, and the best round by dynamic programming. */
const rounds = (p) => { const n = p.length, inT = [0], par = [0], len = []; while (inT.length < n) { let b = null; inT.forEach((i) => upto(n).forEach((j) => { if (!inT.includes(j) && (!b || dist(p[i], p[j]) < b[0])) b = [dist(p[i], p[j]), i, j]; })); inT.push(b[2]); par[b[2]] = b[1]; len.push(b[0]); } const kids = upto(n).map((i) => upto(n).filter((j) => j && par[j] === i)), walkRound = [], once = [], go = (i) => { walkRound.push(i); once.push(i); kids[i].forEach((k) => { go(k); walkRound.push(i); }); }; go(0);
  const N = 1 << n, D = Array.from({ length: N }, () => Array(n).fill(Infinity)), B = Array.from({ length: N }, () => Array(n).fill(-1)); D[1][0] = 0; for (let m = 1; m < N; m += 2) for (let i = 0; i < n; i++) if (D[m][i] < Infinity) for (let j = 1; j < n; j++) if (!(m & (1 << j))) { const q = m | (1 << j), c = D[m][i] + dist(p[i], p[j]); if (c < D[q][j]) { D[q][j] = c; B[q][j] = i; } } let e = 1; for (let j = 1; j < n; j++) if (D[N - 1][j] + dist(p[j], p[0]) < D[N - 1][e] + dist(p[e], p[0])) e = j; const best = []; for (let m = N - 1, i = e; i >= 0;) { best.push(i); const q = B[m][i]; m ^= 1 << i; i = q; } return { par, tree: total(len), walkRound, once, best: best.reverse() }; };

lesson(34, 'Good enough, with a guarantee', [
  'A van must go round eight towns and end where it began, at H. The shortest round is hard to find. Can we find one that’s provably not too long?',
  'Start with something easy: the shortest tree that joins all the towns.',
  'Take the best round, whatever it is, and remove one leg. It still joins every town. So the best round is longer than the tree.',
  ['Now drive right round the tree. Each branch is used twice, so this costs exactly two trees.', 4],
  'Skip any town already visited, and go straight to the next new one. A straight line is never longer than a detour.',
  'So our round costs at most two trees, and that’s less than twice the best round. We never needed to know the best.',
  'Try other maps. The guarantee is a factor of 2, but how far off is the round really?',
], [slide('s', 'map', 1, 30, 1)], (g, at, v) => {
  const end = at(6), r = seeded((end ? v.s : 1) * 37 + 11), p = []; for (let k = 0; p.length < 8 && k < 500; k++) { const q = [34 + r() * 332, 28 + r() * 164]; if (p.every((x) => dist(x, q) > 52)) p.push(q); } while (p.length < 8) p.push([34 + r() * 332, 28 + r() * 164]);
  const { par, tree, walkRound, once, best } = rounds(p), mine = tour(p, once), opt = tour(p, best), loop = (o) => [...o, o[0]].map((i) => p[i]), T = end ? 0.35 : at(1) * (1 - 0.55 * at(3)) * (1 - 0.3 * at(4));
  upto(8).forEach((i) => { if (i) g.line([p[par[i]], p[i]], { c: 'blue', w: 5, upto: end ? 1 : step(at(1), i - 1, 7), o: T }); });
  const ghost = at(2) * (1 - at(3)); if (ghost > 0) { const L = loop(best); g.line(L.slice(0, -1), { c: 'pink', w: 2.5, upto: during(at(2), 0, 0.6), o: ghost }); g.line(L.slice(-2), { c: 'pink', w: 2.5, dash: true, o: ghost * during(at(2), 0.5, 0.6) * (1 - 0.7 * during(at(2), 0.7, 1)) }); }
  if (at(3) > 0 && at(4) < 1 && !end) { const W = []; walkRound.forEach((a, i) => { const b = walkRound[(i + 1) % walkRound.length]; if (a === b) return; const d = dist(p[a], p[b]), n = [(-(p[b][1] - p[a][1]) / d) * 6, ((p[b][0] - p[a][0]) / d) * 6]; W.push([p[a][0] + n[0], p[a][1] + n[1]], [p[b][0] + n[0], p[b][1] + n[1]]); }); g.line([...W, W[0]], { c: 'yellow', w: 2.5, upto: at(3), o: 1 - at(4) }); }
  const mineOn = end || at(4); if (mineOn > 0) g.line(loop(once), { c: 'yellow', w: 3, upto: end ? 1 : at(4) }); if (end) g.line(loop(best), { c: 'pink', w: 2, dash: true, o: end });
  p.forEach((q, i) => { g.dot(q, { c: 'back', r: 12 }); g.node(i ? i : 'H', q, { r: 11, size: 13, c: i ? 'soft' : 'green', o: during(at(0), i / 16, i / 16 + 0.5) }); });
  const S = 300 / (2 * tree), bar = (y, L, c, s, o) => { if (o <= 0) return; g.rect(76, y, L * S, 12, { c, w: 0, fill: 0.85, o }); g.text(s, [68, y + 6], { size: 12, align: 'right', c, o }); }; const f = Math.max(0.0001, 1); bar(214, tree * at(1), 'blue', 'tree', at(1) * f); if (at(3) > 0) g.rect(77 + tree * S, 214, tree * S * at(3) - 1, 12, { c: 'blue', w: 0, fill: 0.45, o: at(3) }); bar(236, mine * mineOn, 'yellow', 'ours', mineOn); const known = end || (at(2) > 0 ? at(2) : 0); bar(258, opt * known, 'pink', 'best', known);
  if (end) mid(g, `ours is ${dp(mine / opt, 2)} times the best`, 200, 284, { size: 14, bold: true, o: end }); else mid(g, 'tree < best, and ours ≤ 2 trees, so ours < 2 × best', 200, 284, { size: 13, bold: true, o: at(5) });
});

/** Fifteen additions, as a knockout or as one running total: what each waits for, and where it is drawn. */
const additions = (chain) => { const t = []; if (chain) upto(15).forEach((i) => t.push({ wait: i ? [i - 1] : [], p: [30 + i * 24.2, 26 + i * 10] })); else { let row = upto(8).map((i) => { t.push({ wait: [], p: [38 + i * 46, 30] }); return i; }), y = 30; while (row.length > 1) { y += 46; row = upto(row.length / 2).map((i) => { const w = [row[2 * i], row[2 * i + 1]]; t.push({ wait: w, p: [(t[w[0]].p[0] + t[w[1]].p[0]) / 2, y] }); return t.length - 1; }); } } return t; };
/** Greedy: at every step each worker takes a ready task, if there is one. Gives the tasks done at each step. */
const greedy = (t, P) => { const done = t.map(() => 0), out = []; while (done.some((d) => !d)) { const s = out.length + 1, ready = upto(t.length).filter((i) => !done[i] && t[i].wait.every((w) => done[w])).slice(0, P); ready.forEach((i) => { done[i] = s; }); out.push(ready); } return { done, out }; };

lesson(35, 'What more workers can’t speed up', [
  ['Sixteen numbers are to be added in pairs, as in a knockout. That’s 15 additions, so one worker needs 15 steps.', 4],
  ['Two workers share them, and finish in 8 steps.', 3],
  ['Eight workers need 4 steps. A ninth would be no use: down any path, four additions wait for each other in turn.', 3],
  'So there are two limits. With $P$ workers the time is at least $15/P$, and it’s never less than 4, the longest chain.',
  ['Now let nobody rest while something is ready. Then a step is either full, or it clears everything ready and shortens the chain.', 4],
  'So there are at most $15/P$ full steps and 4 others. Being greedy is never far from the best.',
  'Add workers one by one. Then try a single running total: the same 15 additions, but each one waits for the last.',
], [slide('P', 'workers', 1, 10, 4), slide('c', 'order', 0, 1, 0, 1, (c) => (c ? 'row' : 'pairs'))], (g, at, v) => {
  const end = at(6), chain = end > 0.5 && v.c === 1, t = additions(chain), P = end > 0.5 ? v.P : at(4) > 0 ? 3 : at(2) > 0 ? 8 : at(1) > 0 ? 2 : 1, { done, out } = greedy(t, P), run = end > 0.5 ? 2 * end - 1 : at(4) > 0 ? at(4) : at(2) > 0 ? at(2) : at(1) > 0 ? at(1) : at(0), now = run * out.length, long = chain ? 15 : 4;
  t.forEach((a) => a.wait.forEach((w) => g.line([t[w].p, a.p], { c: 'faint', w: 2 }))); const path = at(2) * (1 - during(at(4), 0, 0.2)) * (1 - end); if (path > 0) g.line([14, 13, 11, 7].map((i) => t[i].p).reverse(), { c: 'red', w: 4, upto: during(at(2), 0.5, 1), o: path });
  t.forEach((a, i) => { const f = clamp(now - done[i] + 1), did = f > 0.5; g.dot(a.p, { c: 'back', r: 12 }); g.dot(a.p, { c: did ? 'blue' : 'soft', r: chain ? 11 : 12, ring: !did }); mid(g, did ? done[i] : '+', ...a.p, { size: 13, bold: true, c: did ? 'back' : 'soft' }); });
  const rows = P, H = Math.min(14, 74 / rows), W = 22, x0 = 58, y0 = 200; out.forEach((ts, s) => upto(rows).forEach((w) => { const on = w < ts.length, f = clamp(now - s), full = ts.length === P; g.rect(x0 + s * W, y0 + w * H, W - 2, H - 2, { c: on ? (at(4) > 0 && end < 0.5 ? (full ? 'blue' : 'yellow') : 'blue') : 'soft', w: on ? 0 : 0.8, fill: on ? 0.9 : 0.05, o: f }); }));
  words(g, 'steps', 14, y0 + 6, { size: 12, c: 'soft' }); const say = end > 0.5 ? `${P} worker${P > 1 ? 's' : ''}: ${out.length} steps` : at(5) > 0 ? '3 workers: 6 steps, at most 15/3 + 4 = 9' : at(4) > 0 ? '3 workers. Blue: full steps. Yellow: the rest' : at(3) > 0 ? 'at least 15 ÷ P, and at least 4' : `${P} worker${P > 1 ? 's' : ''}: ${Math.min(out.length, Math.floor(now + 1e-6))} steps`; mid(g, say, 220, 286, { size: 14, bold: true, c: 'yellow', o: end > 0 && end <= 0.5 ? 0 : 1 });
  const lim = at(3) * (1 - at(4)); if (lim > 0) { g.rect(x0 + 100, 206, (232 * 15) / 15 * lim, 12, { c: 'blue', w: 0, fill: 0.8, o: lim }); g.text('15 for P = 1', [x0 + 104, 226], { size: 12, align: 'left', c: 'blue', o: lim }); g.rect(x0 + 100, 240, ((232 * 4) / 15) * lim, 12, { c: 'red', w: 0, fill: 0.8, o: lim }); g.text('4, whatever P is', [x0 + 104, 260], { size: 12, align: 'left', c: 'red', o: lim }); }
  const most = at(5) * (1 - end); if (most > 0) { upto(9).forEach((i) => g.rect(236 + i * 16, 202, 14, 16, { c: i < 5 ? 'blue' : 'yellow', w: 1.5, fill: 0.15, o: step(at(5), i, 9) * (1 - end) })); mid(g, '5 full + 4 others, at most', 308, 230, { size: 12, c: 'soft', o: most }); }
  if (end > 0.5) mid(g, `limits: ${dp(15 / P)} and ${long}`, 320, 196 - (chain ? 156 : 0), { size: 13, c: 'soft', o: 2 * end - 1 });
});

const CLOUD = (() => { const r = seeded(77), out = []; [[88, 70], [300, 66], [206, 178]].forEach(([x, y]) => { for (let i = 0; i < 10; i++) { const a = r() * 2 * Math.PI, d = 52 * Math.sqrt(r()); out.push([x + 1.25 * d * Math.cos(a), y + 0.72 * d * Math.sin(a)]); } }); return out; })();
/** k-means from three starting centres: after each half-step the centres, the grouping and the total squared distance. */
const lloyd = (start) => { let c = start.map((p) => [...p]), own = null; const log = [], near = (p) => c.reduce((m, q, i) => (dist(p, q) < dist(p, c[m]) - 1e-9 ? i : m), 0), cost = () => total(CLOUD.map((p, i) => dist(p, c[own[i]]) ** 2)); for (let s = 0; s < 12; s++) { own = CLOUD.map(near); log.push({ c: c.map((p) => [...p]), own, cost: cost() }); c = c.map((q, i) => { const mine = CLOUD.filter((_, j) => own[j] === i); return mine.length ? [total(mine.map((p) => p[0])) / mine.length, total(mine.map((p) => p[1])) / mine.length] : q; }); log.push({ c: c.map((p) => [...p]), own, cost: cost() }); } return log; };

lesson(36, 'Two moves that only ever help', [
  'Thirty points, and nobody has said which belong together. Can they be sorted into three groups by themselves?',
  'Guess three centres, and join every point to its nearest one. The squares of these lengths add up to a total, and we want it small.',
  'Now move each centre to the average of its own points. For a fixed group, no other spot gives a smaller total.',
  'After that, some points are nearer to another centre. Let them change over. That lowers the total again.',
  ['Repeat both moves. Neither can ever raise the total, and there are only so many ways to group the points. So it must stop.', 5],
  'It stops, but not always at the best grouping. Run it from this start, and it gets stuck. Then drag the rings to a start that ends lower.',
], [slide('k', 'moves', 0, 14, 0)], (g, at, v) => {
  const end = at(5), log = lloyd(end ? [v.a, v.b, v.c] : [[150, 30], [204, 60], [258, 120]]), h = end ? v.k : at(4) > 0 ? 2 + 8 * at(4) : at(3) > 0 ? 1 + at(3) : at(2), lo = Math.floor(h + 1e-9), f = ease(h - lo), A = log[lo], B = log[Math.min(log.length - 1, lo + 1)], hues = ['blue', 'yellow', 'pink'], C = upto(3).map((i) => mix(A.c[i], B.c[i], f)), own = f > 0.5 ? B.own : A.own, tied = end || at(1);
  if (tied > 0) CLOUD.forEach((p, i) => g.line([C[own[i]], p], { c: hues[own[i]], w: 1.3, upto: tied, o: 0.7 })); CLOUD.forEach((p, i) => g.dot(p, { c: tied > 0.6 ? hues[own[i]] : 'soft', r: 4.5, o: during(at(0), i / 40, i / 40 + 0.25) }));
  if (tied > 0) C.forEach((p, i) => { g.dot(p, { c: 'back', r: 11 }); g.rect(p[0] - 8, p[1] - 8, 16, 16, { c: hues[i], w: 2.5, fill: 0.35, o: Math.min(1, tied * 2) }); });
  const top = Math.max(...log.map((x) => x.cost)), N = end ? v.k : Math.round(h); if (tied > 0) { upto(end ? 15 : 11).forEach((i) => { if (i <= N + 1e-9) { const y = (48 * log[i].cost) / top; g.rect(124 + i * 17, 288 - y, 13, y, { c: i % 2 ? 'green' : 'soft', w: 0, fill: 0.9, o: tied }); } }); words(g, 'total', 16, 262, { size: 13, c: 'soft', o: tied }); words(g, comma(mix(A.cost, B.cost, f)), 16, 280, { size: 15, bold: true, o: tied }); }
}, { state: { a: [60, 90], b: [120, 50], c: [250, 120] }, drag: ['a', 'b', 'c'].map((k) => ({ at: (v) => v[k], set: (v, [x, y]) => { v[k] = [clamp(x, 16, 384), clamp(y, 16, 222)]; } })) });

lesson(37, 'Catching a sum between two areas', [
  'How big is $1 + 1/2 + 1/3 + \\dots + 1/n$? Draw each term as a bar one unit wide. The sum is then an area.',
  'The curve $1/x$ passes through the top left corner of every bar. The area below it, $\\ln(n + 1)$, is less than the sum.',
  'Push all the bars one place to the left. Now, apart from the first, they fit under the curve. So the sum is at most $1 + \\ln n$.',
  ['How far is $\\ln(n + 1)$ below the sum? Go back, and look at the pieces that stick out. Slide them all into the first column.', 4],
  'They sit on top of each other without overlapping, and they can’t fill the column. So the gap always stays below 1.',
  'Take more terms. The sum keeps growing, but the filled part of the column settles at about 0.577.',
], [slide('n', 'terms', 2, 60, 24)], (g, at, v) => {
  const end = at(5), n = end ? v.n : 8, W = 352 / (n + 1), H = 196, X = (x) => 24 + x * W, Y = (y) => 246 - y * H, shift = at(2) * (1 - during(at(3), 0, 0.25)), out = end ? 1 : during(at(3), 0.3, 1), S = total(upto(n).map((i) => 1 / (i + 1))), curve = (a, b, m) => upto(m + 1).map((i) => { const x = a * (b / a) ** (i / m); return [X(x), Y(1 / x)]; }), loose = Math.max(during(at(3), 0.1, 0.35), end);
  upto(n).forEach((i) => { const k = i + 1, t = step(at(0), i, n), h = (H / k) * t; g.rect(X(k - shift) + 0.5, 246 - h, Math.max(1, W - 1.5), h, { c: 'blue', w: n < 14 ? 1.5 : 0, fill: 0.4, o: t * (1 - 0.35 * loose) }); if (n < 12) mid(g, k === 1 ? '1' : `1/${k}`, X(k + 0.5 - shift), 258, { size: 12, c: 'soft', o: t }); });
  g.line([[X(0), 247], [X(n + 1), 247]], { c: 'soft', w: 1.8 }); const dent = Math.max(at(1) * (1 - at(2)) * 0.18, 0); if (dent > 0) g.poly([[X(1), 246], ...curve(1, n + 1, 60), [X(n + 1), 246]], { c: 'yellow', fill: dent, w: 0, o: 1 });
  if (loose > 0) { g.rect(X(0), Y(1), W, H, { c: 'soft', w: 1.5, fill: 0.03, o: loose }); upto(n).forEach((i) => { const k = i + 1, dx = -k * (end ? 1 : step(out, i, n)), pts = [[X(k + dx), Y(1 / k)], [X(k + 1 + dx), Y(1 / k)], ...upto(9).map((q) => { const x = k + 1 - q / 8; return [X(x + dx), Y(1 / x)]; })]; g.poly(pts, { c: 'red', fill: 0.75, w: 0, o: loose }); }); }
  g.line(curve(1, n + 1, 80), { c: 'yellow', w: 3, upto: at(1) }); const L = 150, line = (s, y, c, o) => words(g, s, L, y, { size: 15, c, bold: true, o }); const note = 1 - at(5); if (!end) { line(`sum of 8 terms = ${dp(S, 3)}`, 24, 'blue', at(0)); line(`ln 9 = ${dp(Math.log(9), 3)}`, 48, 'yellow', at(1) * (1 - during(at(2), 0, 0.3)) * note); line(`1 + ln 8 = ${dp(1 + Math.log(8), 3)}`, 48, 'yellow', during(at(2), 0.5, 1) * (1 - during(at(3), 0, 0.2))); line(`red pieces = sum − ln 9 = ${dp(S - Math.log(9), 3)}`, 72, 'red', at(4)); }
  if (at(4) > 0 && !end) g.rect(X(0), Y(1), W, H, { c: 'red', w: 1 + 2 * at(4), fill: 0, o: at(4) }); if (end) { line(`sum of ${n} terms = ${dp(S, 3)}`, 24, 'blue', end); line(`ln ${n + 1} = ${dp(Math.log(n + 1), 3)}`, 48, 'yellow', end); line(`red pieces = ${dp(S - Math.log(n + 1), 3)}`, 72, 'red', end); mid(g, `1 to ${n}`, 200, 262, { size: 12, c: 'soft', o: n < 12 ? 0 : end }); }
});

const choose = (n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return Math.round(c); };
/** The r-th way, counted from 0, to place k letters D among n letters. */
const lettersOf = (n, k, r) => { let s = ''; for (let i = n; i > 0; i--) { const first = choose(i - 1, k); if (k === 0 || (i > k && r < first)) s += 'R'; else { if (i > k) r -= first; s += 'D'; k--; } } return s; };

lesson(38, 'Counting routes without listing them', [
  'Walk from the top left corner to the bottom right, going only right or down. How many different routes are there?',
  'Write at each corner the number of routes that lead to it. Along the top and left edges there’s just one: straight on.',
  'You can enter any other corner only from the left or from above. So its number is the sum of those two: here 1 + 1.',
  ['Fill in the rest in the same way. The last corner says 35, and we never listed a single route.', 4],
  ['Now count again. A route is a word of 7 letters, with 3 D’s for down. Each choice of 3 places out of 7 gives one route.', 5],
  'So the number of ways to choose 3 things from 7 is 35 as well. The grid holds all such numbers: it’s Pascal’s triangle on its side.',
  'Change the size, and go through the routes. The word and the path always move together.',
], [slide('a', 'across', 1, 6, 5), slide('b', 'down', 1, 4, 3), slide('r', 'route', 0, 100, 40, 1, (r) => `${r}%`)], (g, at, v) => {
  const end = at(6), a = end ? v.a : 4, b = end ? v.b : 3, n = a + b, all = choose(n, b), S = 50, x0 = 200 - (a * S) / 2, y0 = 34, P = (i, j) => [x0 + i * S, y0 + j * S], num = (i, j) => (end ? 1 : i === 0 || j === 0 ? step(at(1), i + j, 5) : i === 1 && j === 1 ? at(2) : step(at(3), i + j - 3 + (j - 1) / b, 6));
  for (let j = 0; j <= b; j++) g.line([P(0, j), P(a, j)], { c: 'faint', w: 2 }); for (let i = 0; i <= a; i++) g.line([P(i, 0), P(i, b)], { c: 'faint', w: 2 });
  const spin = at(4) > 0 && !end ? Math.min(all - 1, Math.floor(at(4) * 9.99) * 3 + 4) : 12, w = lettersOf(n, b, end ? Math.round((v.r / 100) * (all - 1)) : spin), path = [[0, 0]]; [...w].forEach((c) => { const [i, j] = path.at(-1); path.push(c === 'R' ? [i + 1, j] : [i, j + 1]); }); const on = end || Math.max(at(0) * (1 - during(at(1), 0, 0.4)), at(4)); g.line(path.map((q) => P(...q)), { c: 'green', w: 6, upto: end || at(4) > 0 ? 1 : at(0), o: on });
  for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const o = num(i, j), p = P(i, j), last = i === a && j === b; if (o > 0) { g.dot(p, { c: 'back', r: 14, o }); mid(g, choose(i + j, i), ...p, { size: 16, bold: true, c: last ? 'yellow' : 'ink', o }); } else g.dot(p, { c: 'soft', r: 4, o: 1 }); }
  const two = at(2) * (1 - during(at(3), 0, 0.3)); if (two > 0) { link(g, P(0, 1), P(1, 1), { r: 15, c: 'yellow', w: 3, upto: at(2), o: two }); link(g, P(1, 0), P(1, 1), { r: 15, c: 'yellow', w: 3, upto: at(2), o: two }); }
  const letters = end || at(4); if (letters > 0) [...w].forEach((c, i) => { const x = 200 + (i - (n - 1) / 2) * 30; g.rect(x - 13, 244, 26, 28, { c: c === 'D' ? 'pink' : 'blue', w: 1.6, fill: c === 'D' ? 0.5 : 0.15, o: letters }); mid(g, c, x, 258, { size: 16, bold: true, o: letters }); });
  if (end) mid(g, `${b} D${b > 1 ? '’s' : ''} among ${n} letters: ${all} routes`, 200, 286, { size: 14, bold: true, c: 'yellow', o: end }); else if (at(5) > 0) { g.tex('\\binom{7}{3} = \\frac{7 \\cdot 6 \\cdot 5}{3 \\cdot 2 \\cdot 1} = 35', [200, 218], { size: 17, c: 'yellow', o: at(5) }); }
});

import a from './algorithms/a-index.js';
import b from './algorithms/b-index.js';
Object.assign(L, a, b);

export default L;
