// Moving pictures for the databases book. The stage is measured in pixels, 400 across and 300 down.
import { clamp, during, mix } from './stage.js';
import { seeded, shuffle } from '../books/kit.js';

const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
const lesson = (n, title, beats, controls, draw) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw }; };
const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (l) => l.reduce((a, b) => a + b, 0), T = (n) => n.toLocaleString('en-GB'), minus = (n) => String(n).replace('-', '−');
/** A box from its top left corner, with a word in the middle. */
const box = (g, x, y, w, t, s = '', { size = 12, textc = 'ink', ...o } = {}) => { g.rect(x, y, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, [x + w / 2, y + t / 2], { size, c: textc, o: o.o ?? 1 }); };
const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
const yes = (x) => (x ? 'yes' : 'no');

lesson(1, 'Why a join can return more rows than either table', [
  'Four orders down the side, four customers along the top. The number on each is the customer number.',
  'A join considers every pair of rows. That’s 4 times 4, so 16 pairs.',
  'It keeps the pairs whose numbers are equal. Each lit cell is one row of the result.',
  'The number 2 is there twice on each side. Every copy meets every copy, and that block alone gives 4 rows.',
  'Order 3 and customer 4 have no lit cell. An inner join silently drops them both.',
  'A left join keeps every order. Where nothing matched, it fills the customer’s columns with NULL.',
  'Change how many rows carry the number 2. The block grows as a product, which is how a total gets counted too often.',
], [slide('a', 'orders with 2', 0, 4, 2), slide('b', 'customers with 2', 0, 4, 2)], (g, at, v) => {
  const end = at(6), a = end ? v.a : 2, b = end ? v.b : 2, left = [1, ...range(a, () => 2), 3], right = [1, ...range(b, () => 2), 4], w = 34, X = 194 - ((b + 2) * w) / 2, Y = 58, t = 28, n = left.length * right.length;
  g.text('customers', [X + (right.length * w) / 2, 12], { c: 'pink', size: 13, o: at(0) }); g.text('orders', [X - 28, 42], { c: 'blue', size: 13, o: at(0) });
  const lost = (list, k) => (list.includes(k) ? 1 : 1 - 0.65 * at(4));
  left.forEach((k, i) => box(g, X - 45, Y + i * t + 2, 34, t - 4, k, { c: 'blue', size: 14, o: during(at(0), i / 8, i / 8 + 0.5) * Math.max(lost(right, k), at(5)) }));
  right.forEach((k, j) => box(g, X + j * w + 2, Y - 34, w - 4, 24, k, { c: 'pink', size: 14, o: during(at(0), 0.4 + j / 10, 0.7 + j / 10) * lost(left, k) }));
  left.forEach((k, i) => right.forEach((m, j) => { const s = ((i * right.length + j) / n) * 0.7, on = k === m ? at(2) : 0; g.rect(X + j * w + 2, Y + i * t + 2, w - 4, t - 4, { c: 'soft', w: 1, fill: 0.08, o: during(at(1), s, s + 0.3) * (1 - 0.5 * at(2)) }); g.rect(X + j * w + 2, Y + i * t + 2, w - 4, t - 4, { c: 'yellow', w: 0, fill: 0.85, o: on }); }));
  if (a && b) { g.rect(X + w - 1, Y + t - 1, b * w + 2, a * t + 2, { c: 'ink', w: 2, fill: 0, o: at(3) }); g.text(`${a} x ${b} = ${a * b}`, [X + w * (1 + b / 2), Y + t * (a + 2) + 12], { size: 14, o: at(3) }); }
  left.forEach((k, i) => { if (!right.includes(k)) { const x = X + right.length * w + 10; box(g, x, Y + i * t + 2, 48, t - 4, 'NULL', { c: 'yellow', o: at(5), fill: 0.3 }); g.text('no match', [x, Y + (i + 0.5) * t], { c: 'soft', size: 12, align: 'left', o: at(4) * (1 - during(at(5), 0, 0.4)) }); } });
  const inner = 1 + a * b, extra = left.filter((k) => !right.includes(k)).length;
  g.text(`inner join: ${inner} rows`, [30, 262], { c: 'yellow', size: 15, bold: true, align: 'left', o: at(2) }); g.text(`left join: ${inner + extra} rows`, [370, 262], { c: 'yellow', size: 15, bold: true, align: 'right', o: at(5) });
  g.text(`${left.length} orders, ${right.length} customers`, [200, 285], { c: 'soft', size: 12, o: at(1) * (1 - during(end, 0, 0.4)) });
  g.text(`1 for customer 1, and ${a} x ${b} for customer 2`, [200, 285], { c: 'ink', size: 13, o: during(end, 0.4, 1) });
});

lesson(2, 'How a page can move its rows without telling anyone', [
  'A table is stored in pages of 8,192 bytes. A new page is a short header and a lot of free space.',
  'A row goes in at the far end. At the near end, a tiny pointer records where that row begins.',
  'More rows arrive. Pointers grow from the left, rows from the right, and the free space shrinks between them.',
  'An index never stores where a row’s bytes are. It says page 7, pointer 3, and the pointer knows the rest.',
  'Row 2 is deleted and cleaned away. That leaves a hole that’s too small for most new rows.',
  'So slide the other rows along to close it. Only their pointers change, and the index entry is still right.',
  'Below is a real page, drawn to scale. Change the size of a row, and see how many fit and what’s wasted.',
], [slide('w', 'bytes in a row', 48, 2000, 400, 8, T)], (g, at, v) => {
  const w = [58, 44, 66, 40], here = [at(1), ...range(3, (i) => during(at(2), i / 3.4, i / 3.4 + 0.4))], y = 96, t = 54, hole = at(4), shut = at(5);
  words(g, 'page 7', 20, 82, { c: 'soft', o: at(0) }); box(g, 20, y, 360, t, '', { c: 'soft', fill: 0.06, o: at(0) }); box(g, 20, y, 32, t, 'head', { c: 'soft', size: 11, fill: 0.3, o: at(0) });
  g.text('free space', [mix(216, 154, at(2)), y + t / 2], { c: 'soft', size: 12, o: at(0) * (1 - during(at(2), 0, 0.5)) });
  let x = 380;
  w.forEach((wide, i) => {
    x -= wide; const gone = i === 1, to = x + (i > 1 ? w[1] * shut : 0), p = 54 + i * 21, c = i === 2 ? 'yellow' : 'blue', o = here[i] * (gone ? 1 - hole : 1), low = y + t + 16 + (3 - i) * 9, mid = to + wide / 2;
    g.line([[p + 10, y + t], [p + 10, low], [mid, low], [mid, y + t + 3]], { c, w: 1.5, o: o * 0.9, upto: here[i] }); g.dot([mid, y + t + 3], { c, r: 3, o });
    box(g, p, y, 20, t, i + 1, { c: gone && hole > 0.5 ? 'soft' : c, o: here[i] * (gone ? 1 - 0.6 * hole : 1), fill: 0.35 });
    box(g, to, mix(y - 60, y, here[i]), wide, t, `row ${i + 1}`, { c, o, fill: 0.4 }); if (gone) { g.rect(x, y, wide, t, { c: 'red', dash: true, w: 1.5, fill: 0.06, o: hole * (1 - shut) }); g.text('hole', [x + wide / 2, y + t / 2], { c: 'red', size: 12, o: hole * (1 - during(shut, 0, 0.4)) }); }
  });
  box(g, 40, 20, 170, 28, 'index: page 7, pointer 3', { c: 'yellow', o: at(3) }); g.arrow([106, 50], [106, y - 2], { c: 'yellow', w: 2.5, upto: at(3), o: at(3) });
  const end = at(6), k = 360 / 8192, n = Math.floor(8168 / (v.w + 4)), left = 8168 - n * (v.w + 4), Y = 226;
  box(g, 20, Y, 360, 28, '', { c: 'soft', fill: 0.06, o: end }); g.rect(20, Y, (24 + 4 * n) * k, 28, { c: 'yellow', w: 0, fill: 0.9, o: end });
  for (let i = 0; i < n * end; i++) g.rect(380 - (i + 1) * v.w * k, Y, v.w * k - (v.w > 120 ? 1 : 0.4), 28, { c: 'blue', w: 0, fill: 0.7, o: end });
  g.text(`${n} rows of ${T(v.w)} bytes, with ${T(left)} bytes left over`, [200, 274], { size: 13, o: end });
});

const PAIRS = range(6).flatMap((a) => range(5).map((b) => [a + 1, b + 1]));
lesson(3, 'Why the order of columns in an index matters', [
  'Each dot is a row of a table with two columns, $a$ across and $b$ up.',
  ['An index on ($a$, $b$) lays all the rows out in one line. It sorts by $a$, and by $b$ only among rows with equal $a$.', 4],
  'So the line climbs one column of dots, then starts again at the foot of the next. Look at the teeth it makes.',
  'Ask for $a = 3$. That’s one column of dots, and one unbroken stretch of the line. The index reads just that.',
  'Now ask for $b = 3$ instead. The rows are scattered along the whole line. No short stretch holds them.',
  'With $a = 3$ and $b$ at least 3, it’s one stretch again. Fixing $a$ first makes the order of $b$ useful.',
  'Choose ranges for $a$ and $b$. Find a question with few answers that still makes the index read a lot.',
], [slide('a', '$a$ from', 1, 6, 2), slide('A', '$a$ to', 1, 6, 5), slide('b', '$b$ from', 1, 5, 3), slide('B', '$b$ to', 1, 5, 3)], (g, at, v) => {
  const end = at(6), q = end ? [Math.min(v.a, v.A), Math.max(v.a, v.A), Math.min(v.b, v.B), Math.max(v.b, v.B)] : at(5) ? [3, 3, 3, 5] : at(4) ? [1, 6, 3, 3] : [3, 3, 1, 5], ask = end || at(5) || at(4) || at(3), hit = ([a, b]) => a >= q[0] && a <= q[1] && b >= q[2] && b <= q[3];
  const P = ([a, b]) => [72 + (a - 1) * 50, 148 - (b - 1) * 25], S = (i) => 20 + i * 12, base = 262, on = PAIRS.map((p, i) => (hit(p) ? i : -1)).filter((i) => i >= 0), lo = on[0], hi = on.at(-1);
  g.line([[46, 164], [340, 164]], { c: 'soft', w: 1.5, o: at(0) }); g.line([[46, 164], [46, 34]], { c: 'soft', w: 1.5, o: at(0) }); g.tex('a', [356, 164], { c: 'soft', o: at(0) }); g.tex('b', [46, 22], { c: 'soft', o: at(0) });
  range(6).forEach((i) => g.text(i + 1, [72 + i * 50, 177], { c: 'soft', size: 12, o: at(0) })); range(5).forEach((i) => g.text(i + 1, [34, 148 - i * 25], { c: 'soft', size: 12, o: at(0) }));
  g.line(PAIRS.map(P), { c: 'soft', w: 1.5, o: at(2) * (1 - 0.6 * at(3)), upto: at(2) });
  if (ask) { const [x, y] = P([q[0], q[3]]), [X, Y] = P([q[1], q[2]]); g.rect(x - 14, y - 11, X - x + 28, Y - y + 22, { c: 'yellow', w: 2, fill: 0.1, o: ask }); g.rect(S(lo) - 1, base - 54, S(hi) - S(lo) + 12, 58, { c: 'yellow', w: 2, fill: 0.1, o: ask }); }
  PAIRS.forEach((p, i) => { const go = during(at(1), (i / 30) * 0.6, (i / 30) * 0.6 + 0.4), lit = ask && hit(p), c = lit ? 'yellow' : 'blue', from = P(p), top = [S(i) + 5, base - p[1] * 9]; g.dot(from, { c, r: 6, o: during(at(0), i / 60, i / 60 + 0.5) }); if (go > 0) { g.rect(S(i), base - p[1] * 9 * go, 10, p[1] * 9 * go, { c, w: 0, fill: lit ? 1 : 0.6, o: go }); if (go < 1) g.dot(mix(from, top, go), { c, r: 5 }); } });
  range(6).forEach((i) => g.text(i + 1, [S(i * 5) + 29, 273], { c: 'soft', size: 12, o: at(2) })); g.text('the index, in order', [20, 199], { c: 'soft', size: 12, align: 'left', o: at(1) * (1 - ask) });
  if (ask) { g.text(`reads ${hi - lo + 1}, finds ${on.length}`, [380, 14], { size: 14, bold: true, c: 'yellow', align: 'right', o: ask }); g.text('taller bar, larger b', [380, 291], { c: 'soft', size: 11, align: 'right', o: at(2) }); }
});

lesson(4, 'How a database survives a power cut', [
  'A database works on copies of its pages in memory. The disk holds the pages as they were last saved.',
  'A transaction sets A to 80. Only the copy in memory changes. A power cut now would lose it.',
  'So before it says “committed”, the database adds one short line to a log on disk: A is now 80.',
  'Two more commits. Each needs only a small write at the end of the log. The saved pages are well out of date by now.',
  'The power fails. Everything in memory is gone.',
  ['On restart, load the old pages and follow the log from the start, applying each line. The latest values come back.', 4],
  'Choose when the power fails. If a change never reached the log, nobody was told it was committed.',
], [slide('k', 'steps before the power fails', 0, 6, 3)], (g, at, v) => {
  const TX = [['A', 80], ['B', 35], ['A', 60]], OLD = { A: 50, B: 20 }, end = at(6), k = end ? v.k : null, X = { A: 120, B: 200 };
  const mem = end ? range(3, (i) => (k > 2 * i ? 1 : 0)) : [at(1), during(at(3), 0, 0.2), during(at(3), 0.5, 0.7)], log = end ? range(3, (i) => (k > 2 * i + 1 ? 1 : 0)) : [at(2), during(at(3), 0.2, 0.45), during(at(3), 0.7, 0.95)], dead = end ? 1 : at(4), redo = end ? 1 : during(at(5), 0.25, 1), back = end ? 1 : during(at(5), 0, 0.25);
  const value = (p, list) => { let x = OLD[p]; TX.forEach(([q, n], i) => { if (q === p && list[i] > 0.5) x = n; }); return x; }, page = (p, y, x, o) => { box(g, X[p], y, 62, 46, '', { c: 'blue', o, fill: 0.2 }); g.text(p, [X[p] + 12, y + 12], { c: 'soft', size: 12, o }); g.text(x, [X[p] + 34, y + 27], { size: 17, bold: true, o }); };
  const n = log.filter((x) => x > 0.5).length, done = log.map((x, i) => (x > 0.5 ? clamp(redo * n - i) : 0));
  words(g, 'memory', 20, 53, { c: 'soft', o: at(0) }); words(g, 'disk: pages', 20, 143, { c: 'soft', o: at(0) }); words(g, 'disk: log', 20, 223, { c: 'soft', o: at(2) }); g.line([[20, 98], [380, 98]], { c: 'soft', w: 1, dash: true, o: at(0) });
  g.rect(104, 20, 174, 66, { c: dead > 0.5 && back < 1 ? 'red' : 'soft', w: 1.5, fill: 0.04, o: at(0) });
  ['A', 'B'].forEach((p) => { page(p, 120, OLD[p], at(0)); if (dead < 1) page(p, 30, value(p, mem), at(0) * (1 - dead)); if (back > 0) page(p, mix(120, 30, back), value(p, done), back); });
  mem.forEach((x, i) => { if (!end && x > 0 && x < 1) g.circle([X[TX[i][0]] + 31, 53], 22 + 26 * x, { c: 'yellow', w: 2.5, o: 1 - x }); });
  if (!end) g.text('A was 50', [388, 53], { c: 'soft', size: 12, align: 'right', o: at(1) * (1 - at(2)) });
  if (dead > 0 && back < 1) g.text('nothing left', [191, 53], { c: 'red', size: 14, o: during(dead, 0.5, 1) * (1 - back) });
  TX.forEach(([p, x], i) => { const y = 206, X0 = 104 + i * 74, lit = redo > 0 && done[i] > 0 && done[i] < 1; box(g, X0, mix(60, y, log[i]), 66, 34, `${p} = ${x}`, { c: lit ? 'green' : 'yellow', o: log[i], fill: lit ? 0.7 : 0.25, size: 14 }); if (!end && log[i] > 0) g.text('committed', [X0 + 33, 250], { c: 'green', size: 12, o: during(log[i], 0.7, 1) * (1 - end) }); });
  if (!end && redo > 0 && redo < 1) g.arrow([104 + redo * 3 * 74, 262], [104 + redo * 3 * 74, 244], { c: 'green' });
  if (end) TX.forEach((_, i) => { const s = k > 2 * i + 1 ? ['committed', 'green'] : k > 2 * i ? ['lost, never\ncommitted', 'red'] : ['not started', 'soft']; g.text(s[0], [137 + i * 74, k > 2 * i && k < 2 * i + 2 ? 224 : 256], { c: s[1], size: 11, o: end }); });
  const step = end ? k : 0; g.text(end ? (step ? `the power failed after a ${step % 2 ? 'change in memory' : 'write to the log'}` : 'the power failed before anything happened') : '', [200, 286], { c: 'soft', size: 13, o: end }); g.text('after the restart', [388, 53], { c: 'soft', size: 12, align: 'right', o: back });
});

lesson(5, 'How a reader sees a world that has moved on', [
  'A row holds the value 100. Time runs to the right, and the bar lasts for as long as that version is current.',
  'An update doesn’t write over it. It ends the old version’s bar, and starts a new version beside it.',
  'A reader takes a snapshot, which is one moment in time. It sees the version whose bar its line crosses.',
  'The writers carry on. The reader’s line stays put, so it still reads 80. It waits for nobody, and nobody waits for it.',
  'A later reader crosses a different bar and gets 95. Each of them sees one consistent moment.',
  'The version holding 100 ended before the oldest snapshot. No reader can ever need it, so vacuum may remove it.',
  'Move the two snapshots over three rows. One old reader is enough to keep every later version alive.',
], [slide('r', 'first snapshot', 0.5, 9.5, 5.5, 0.1), slide('s', 'second snapshot', 0.5, 9.5, 8.6, 0.1)], (g, at, v) => {
  const end = at(6), now = 3.4 * at(0) + 2.2 * at(1) + 3.9 * at(3) + 0.5 * at(4), X = (t) => 40 + t * 33, R = end ? v.r : 5.5, S = end ? v.s : 8.6, cut = Math.min(R, S), stop = end ? 10 : now;
  const rows = [[[0.6, 4, 100], [4, 7, 80], [7, 10, 95]], [[0, 2.4, 7], [2.4, 6.3, 20], [6.3, 10, 50]], [[1.5, 4.4, 'x'], [4.4, 8, 'y']]], Y = [mix(120, 66, end), 126, 186];
  g.arrow([X(0), 236], [388, 236], { c: 'soft', w: 1.5, o: at(0) }); words(g, 'time', X(0), 250, { c: 'soft', size: 12, o: at(0) });
  if (!end) { g.line([[X(now), 44], [X(now), 236]], { c: 'soft', w: 1.5, dash: true, o: at(0) }); g.text('now', [X(now), 250], { c: 'soft', size: 12, o: at(0) * (1 - end) }); }
  rows.forEach((row, i) => { const o = i ? end : 1; row.forEach(([a, b, x]) => { const to = Math.min(b, stop) - 0.06; if (to <= a) return; const dead = b <= cut && (at(5) || end) ? at(5) : 0, seen = [[R, at(2)], [S, at(4)]].some(([s, w]) => w > 0.5 && s >= a && s < b); g.rect(X(a), Y[i] - 15, (to - a) * 33, 30, { c: dead ? 'soft' : seen ? 'yellow' : 'blue', dash: dead > 0, w: 1.5, fill: dead ? 0.02 : seen ? 0.45 : 0.18, o: o * (1 - 0.45 * dead) }); if ((to - a) * 33 > 30) g.text(x, [X(a) + 18, Y[i]], { size: 14, o: o * (1 - 0.5 * dead) }); }); if (i === 2) g.text('deleted', [X(9.4), Y[2]], { c: 'soft', size: 12, o: end }); });
  range(3).forEach((i) => g.text(`row ${i + 1}`, [6, Y[i]], { c: 'soft', size: 11, align: 'left', o: i ? end : at(0) }));
  [[R, at(2), 'reader 1'], [S, at(4), 'reader 2']].forEach(([s, o, name], i) => { g.line([[X(s), 30], [X(s), 30 + 206 * o]], { c: 'green', w: 2.5, o }); g.text(name, [clamp(X(s), 30, 370), end && Math.abs(R - S) < 1.8 ? 8 + 14 * i : 20], { c: 'green', size: 12, o }); });
  g.text('reads 80', [X(5.5), 250], { c: 'yellow', size: 13, bold: true, o: during(at(2), 0.6, 1) * during(at(3), 0, 0.3) * (1 - end) }); g.text('reads 95', [X(8.2), 250], { c: 'yellow', size: 13, bold: true, o: during(at(4), 0.6, 1) * (1 - end) });
  g.text('can be removed', [X(2.3), 152], { c: 'soft', size: 12, o: at(5) * (1 - end) }); const dead = rows.flat().filter((x) => x[1] <= cut).length; g.text(`${dead} of 8 versions can be removed`, [200, 278], { size: 14, o: end });
});

lesson(6, 'When two updates become one', [
  'An account holds 100. Transaction 1 reads the balance, works out 100 + 50 in its own code, and writes 150.',
  'Transaction 2 then does the same to take 30 away. It reads 150 and writes 120. All is well.',
  'Now start it earlier, so that it reads before transaction 1 has written. It reads 100, and writes 70.',
  'The deposit has vanished, with no error. Run one after the other, in either order, they would leave 120.',
  'Transaction 2 read the old value, so it must come first. But it also wrote last. No order fits: there’s a cycle.',
  'One cure is a lock. Reading locks the row, so transaction 2 has to wait until transaction 1 has finished.',
  'Slide transaction 2 along. Find exactly where the answer goes wrong, then turn the lock on.',
], [slide('s', 'start of transaction 2', 0, 180, 50, 2), slide('k', 'lock', 0, 1, 0, 1, yes)], (g, at, v) => {
  const end = at(6), lock = end ? v.k : at(5), s = end ? v.s : mix(180, 50, at(2)), r1 = 60, w1 = 160, own = 60 + s, r2 = mix(own, Math.max(own, 236), lock), w2 = r2 + 100, late = r2 < w1, two = at(1), sum1 = 150, seen = late ? 100 : 150, last = seen - 30;
  const op = (x, y, a, b, c, o, bad) => { box(g, x - 32, y - 20, 64, 40, '', { c: bad ? 'red' : c, o, fill: 0.3 }); g.text(a, [x, y - 8], { size: 12, o, c: 'soft' }); g.text(b, [x, y + 9], { size: 15, bold: true, o }); };
  words(g, 'transaction 1', 28, 18, { c: 'blue', o: at(0) }); words(g, 'transaction 2', 28, 88, { c: 'pink', o: two });
  g.line([[w1, 72], [w1, 171]], { c: 'blue', w: 1.5, dash: true, o: end, upto: end });
  g.line([[r1 + 32, 50], [w1 - 32, 50]], { c: 'blue', o: at(0) }); op(r1, 50, 'reads', 100, 'blue', during(at(0), 0, 0.5)); op(w1, 50, 'writes', sum1, 'blue', during(at(0), 0.5, 1));
  if (lock > 0 && r2 - own > 8) { g.line([[own, 120], [r2 - 32, 120]], { c: 'red', dash: true, o: lock }); g.text('waits', [(own + r2 - 32) / 2, 108], { c: 'red', size: 12, o: lock * (r2 - 32 - own > 40 ? 1 : 0) }); g.dot([own, 120], { c: 'pink', o: lock, r: 4 }); }
  g.line([[r2 + 32, 120], [w2 - 32, 120]], { c: 'pink', o: two }); op(r2, 120, 'reads', seen, 'pink', during(two, 0, 0.5), late); op(w2, 120, 'writes', last, 'pink', during(two, 0.5, 1), late);
  const Y = 184; g.text('stored balance', [385, 160], { c: 'soft', size: 12, align: 'right', o: at(0) }); [[28, w1, 100, at(0)], [w1, two > 0.5 ? w2 : 385, 150, during(at(0), 0.6, 1)], [w2, 385, last, during(two, 0.6, 1)]].forEach(([a, b, x, o], i) => { if (b - a < 4) return; g.rect(a, Y - 12, b - a - 2, 24, { c: i === 2 && late ? 'red' : 'green', w: 1.5, fill: 0.25, o }); if (b - a > 26) g.text(x, [(a + b) / 2, Y], { size: 14, bold: true, o }); });
  g.line([[r2, 142], [r2, Y - 13]], { c: late ? 'red' : 'green', w: 1.5, dash: true, o: at(2) });
  const cyc = at(4) * (1 - at(5)), text = end || at(5) ? Math.max(end, at(5)) : at(3) * (1 - at(4)); g.text(late ? `ends with ${last}: the deposit is lost` : `ends with ${last}: both changes count`, [200, 232], { c: late ? 'red' : 'green', size: 15, bold: true, o: text }); g.text('either one first, then the other: 120', [200, 258], { c: 'soft', size: 13, o: text });
  if (cyc > 0) { g.node('1', [140, 250], { c: 'blue', o: cyc }); g.node('2', [260, 250], { c: 'pink', o: cyc }); g.arrow([156, 244], [244, 244], { c: 'ink', w: 2, o: cyc, upto: during(cyc, 0, 0.5) }); g.arrow([244, 256], [156, 256], { c: 'red', w: 2, o: cyc, upto: during(cyc, 0.5, 1) }); g.text('1 wrote before 2 wrote', [200, 222], { size: 12, o: cyc }); g.text('2 read before 1 wrote', [200, 281], { size: 12, c: 'red', o: cyc }); }
});

const ORDER = shuffle(seeded(5), range(1200)), TOUCHED = (() => { const seen = new Set(), out = [0]; for (const r of ORDER) { seen.add(Math.floor(r / 10)); out.push(seen.size); } return out; })();
lesson(7, 'When reading everything is quicker', [
  'Each square is a page of a table: 120 pages, with 10 rows on each. A query wants some of the rows.',
  'A full scan reads every page in order. That always costs 120, however few rows are wanted.',
  'An index leads straight to the pages it needs. But each one is a jump, and a jump costs about 4 ordinary reads.',
  ['For a handful of rows the index wins easily. Watch the bill as the query asks for more. The rows lie all over the table.', 4],
  'The two lines cross at about 3% of the rows. By then the index is reading a quarter of all the pages, at 4 times the price.',
  'The planner has to guess the share before it runs. Suppose it guesses 1% and picks the index, but the truth is 10%.',
  'Change the share of rows and the cost of a jump. At what cost does the index never lose?',
], [slide('s', 'rows wanted', 0.1, 20, 6, 0.1, (x) => `${x.toFixed(1)}%`), slide('c', 'cost of a jump', 1, 8, 4, 0.5)], (g, at, v) => {
  const end = at(6), s = mix(0.3 + 5.7 * at(3) - 3.1 * at(4) + 7.1 * at(5), v.s, end), c = end ? v.c : 4, n = Math.round(s * 12), show = at(2) > 0, hit = new Set(show ? ORDER.slice(0, Math.max(1, Math.round(n * (at(3) > 0 ? 1 : at(2))))).map((r) => Math.floor(r / 10)) : []), cost = c * hit.size, scan = at(1) * (1 - at(2));
  range(120).forEach((i) => { const x = 18 + (i % 12) * 14, y = 42 + Math.floor(i / 12) * 14, swept = scan > 0 && i / 120 < at(1); g.rect(x, y, 12, 12, { c: hit.has(i) ? 'yellow' : swept ? 'green' : 'soft', w: hit.has(i) || swept ? 0 : 1, fill: hit.has(i) ? 0.95 : swept ? 0.8 * (1 - at(2)) + 0.05 : 0.08, o: during(at(0), i / 240, i / 240 + 0.5) }); });
  words(g, 'the table', 18, 26, { c: 'soft', size: 12, o: at(0) }); words(g, `full scan: 120 pages, cost 120`, 18, 206, { c: 'green', o: at(1) }); if (show) words(g, `index: ${hit.size} page${hit.size === 1 ? '' : 's'} x ${c} = ${cost}`, 18, 228, { c: 'yellow', o: at(2) });
  const o = at(2), Ym = 480; g.text('cost', [222, 26], { c: 'soft', size: 12, o, align: 'left' });
  g.panel([222, 40, 166, 146], [0, 20, 0, Ym], () => { g.line([[0.1, 0], [0.1, Ym]], { c: 'soft', w: 2, o }); g.line([[0, 3], [20, 3]], { c: 'soft', w: 2, o }); g.line([[0, 120], [20, 120]], { c: 'green', w: 2.5, o }); g.plot((x) => c * TOUCHED[Math.round(x * 12)], 0, end ? 20 : at(4) ? 20 : Math.max(0.05, s), { c: 'yellow', w: 2.5, o }); if (at(5) && !end) { g.line([[s, 120], [s, cost]], { c: 'red', w: 3, o: at(5) }); g.dot([1, c * TOUCHED[12]], { c: 'red', r: 5, o: at(5) }); } g.dot([s, cost], { c: 'ink', o, r: 5 }); });
  const cross = TOUCHED.findIndex((x) => c * x >= 120) / 12; if (!end) g.text(`${cost - 120} wasted by the bad guess`, [388, 228], { c: 'red', size: 13, align: 'right', o: during(at(5), 0.6, 1) }); if (cross > 0) { g.line([[222 + cross * 8.3, 150], [222 + cross * 8.3, 190]], { c: 'ink', w: 1.5, dash: true, o: at(4) }); g.text(`${cross.toFixed(1)}%`, [222 + cross * 8.3 + 4, 199], { size: 12, o: at(4), align: 'left' }); }
  g.text('share of rows', [388, 199], { c: 'soft', size: 12, align: 'right', o: o * (cross > 0 && cross > 7 ? 0 : 1) }); g.text(cost < 120 ? 'the index is cheaper' : cost === 120 ? 'they cost the same' : 'the full scan is cheaper', [200, 266], { size: 16, bold: true, c: cost < 120 ? 'yellow' : 'green', o: at(3) });
});

lesson(8, 'Why money is always written down twice', [
  'A wallet shows 100. But a number on its own can’t say where the money came from, or whether it’s right.',
  'So record the movement instead. One line takes 100 from the bank account, and its partner adds 100 to the wallet.',
  'Then 40 goes to a shop, and 20 more. A balance is no longer stored. It’s the sum of an account’s lines.',
  'Every pair cancels, so all the accounts together always add up to zero.',
  'Suppose a bug loses one line. Zero no longer comes out, and the mistake shows at once, before anyone complains.',
  'If the payment of 20 was wrong, don’t rub it out. Add the opposite pair. The story of what happened stays complete.',
  'Step through the transfers, and lose a line if you like. At which step does the total first give the fault away?',
], [slide('n', 'transfers', 0, 4, 3), slide('x', 'lose one line', 0, 1, 0, 1, yes)], (g, at, v) => {
  const N = ['Bank', 'Wallet', 'Shop'], TX = [[[0, -100], [1, 100]], [[1, -40], [2, 40]], [[1, -20], [2, 20]], [[1, 20], [2, -20]]], end = at(6), bug = end ? v.x : at(4) * (1 - at(5)), go = [at(1), during(at(2), 0, 0.5), during(at(2), 0.5, 1), at(5)].map((x, i) => mix(x, i < v.n ? 1 : 0, end));
  const lone = 1 - during(at(1), 0, 0.4), part = (i, j) => (i === 1 && j === 1 ? 1 - bug : 1), bal = N.map((_, a) => sum(TX.flatMap((t, i) => t.map(([b, x], j) => (a === b ? x * go[i] * part(i, j) : 0))))), zero = 142, k = 0.95, col = ['pink', 'blue', 'green'], X = (a) => 24 + a * 68;
  if (!end && lone > 0) { g.rect(X(1), zero - 100 * k, 52, 100 * k, { c: 'blue', w: 0, fill: 0.7, o: at(0) * lone }); g.text('100', [X(1) + 26, zero - 108], { size: 14, bold: true, o: at(0) * lone }); g.text('Wallet', [X(1) + 26, 264], { c: 'soft', size: 12, o: at(0) * lone }); }
  g.line([[16, zero], [220, zero]], { c: 'soft', w: 1.5, o: at(0) });
  N.forEach((name, a) => { const o = during(at(1), 0.3, 0.7), b = bal[a], y = b >= 0 ? zero - b * k : zero; g.rect(X(a), y, 52, Math.abs(b) * k, { c: col[a], w: 0, fill: 0.75, o }); g.text(name, [X(a) + 26, 264], { c: col[a], size: 12, o }); g.text(minus(Math.round(b)), [X(a) + 26, b >= 0 ? y - 12 : zero + Math.abs(b) * k + 12], { size: 14, bold: true, o }); });
  words(g, 'the ledger', 246, 22, { c: 'soft', size: 12, o: at(1) });
  TX.forEach((t, i) => { const y = 44 + i * 50; if (go[i] > 0) g.rect(242, y - 12, 142, 40, { c: 'soft', w: 1, fill: 0.06, o: go[i] }); t.forEach(([a, x], j) => { const o = go[i] * (0.15 + 0.85 * part(i, j)); g.text(N[a], [250, y + j * 17], { c: col[a], size: 13, align: 'left', o }); g.text(x > 0 ? `+${x}` : minus(x), [376, y + j * 17], { size: 13, align: 'right', o }); if (i === 1 && j === 1) g.line([[248, y + 17], [378, y + 17]], { c: 'red', o: go[1] * bug }); }); });
  const all = Math.round(sum(bal)); g.text(`everything added up: ${minus(all)}`, [200, 287], { size: 15, bold: true, c: all ? 'red' : 'yellow', o: at(3) });
});

export default L;
