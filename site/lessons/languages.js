// Moving pictures for the programming languages book. The stage is measured in pixels, 400 across and 300 down.
import { clamp, during, mix } from './stage.js';

const L = {};
/** One lesson. A beat is its words, or [words, seconds of movement]. */
const lesson = (n, title, beats, controls, draw, more = {}) => { L[n] = { title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), controls, draw, ...more }; };
const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (l) => l.reduce((a, b) => a + b, 0), minus = (n) => String(n).replace('-', '−');
/** A box from its top left corner, with a word in the middle. */
const box = (g, x, y, w, t, s = '', { size = 12, textc = 'ink', mono, ...o } = {}) => { g.rect(x, y, w, t, { fill: 0.2, w: 1.5, ...o }); if (s !== '') g.text(s, [x + w / 2, y + t / 2], { size, mono, c: textc, o: o.o ?? 1 }); };
const words = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, align: 'left', ...o });
const cross = (g, x, y, r, o) => { g.line([[x - r, y - r], [x + r, y + r]], o); g.line([[x - r, y + r], [x + r, y - r]], o); };
const yes = (x) => (x ? 'yes' : 'no');

const FIELD = { flag: ['bool', 1, 'blue'], price: ['double', 8, 'yellow'], kind: ['char', 1, 'pink'], id: ['int', 4, 'green'] }, ORDERS = (() => { const out = [], go = (a, rest) => (rest.length ? rest.forEach((x) => go([...a, x], rest.filter((y) => y !== x))) : out.push(a)); go([], Object.keys(FIELD)); return out; })();
const placed = (order) => { let o = 0; const at = {}; for (const f of order) { const w = FIELD[f][1]; o = Math.ceil(o / w) * w; at[f] = o; o += w; } return { at, size: Math.ceil(o / 8) * 8 }; };
lesson(1, 'Why the order of fields changes the size', [
  'Here is memory, eight bytes to a row. A struct lays its fields out in the order you write them.',
  'The first field, flag, needs one byte. It takes byte 0.',
  'Next is price, which needs eight. It can’t begin at byte 1, because its address must be a multiple of 8. Seven bytes are wasted.',
  'Then kind takes one byte, and id needs a multiple of 4. Three more bytes go to waste. The total is 24.',
  ['Now write the same fields with the biggest first. They slide together, and the struct shrinks to 16 bytes.', 3.6],
  'Two bytes still pad the end. In an array, the next struct follows directly, and its price must start at a multiple of 8 too.',
  'Try all 24 orders. Only two sizes ever come out. What do the small ones have in common?',
], [slide('k', 'order', 1, 24, 9)], (g, at, v) => {
  const end = at(6), A = ORDERS[0], B = ['price', 'id', 'flag', 'kind'], go = at(4), C = end ? ORDERS[v.k - 1] : go > 0.5 ? B : A, p = placed(A), q = placed(B), r = placed(C), shown = { flag: at(1), price: at(2), kind: during(at(3), 0, 0.4), id: during(at(3), 0.4, 1) };
  const X = 144, Y = 42, w = 30.5, t = 38, spot = (o) => [X + (o % 8) * w, Y + Math.floor(o / 8) * t], rows = 4, now = (f) => (end ? r.at[f] : null);
  range(rows * 8).forEach((i) => { const [x, y] = spot(i); g.rect(x, y, w - 2, t - 4, { c: 'soft', w: 1, fill: 0.04, o: during(at(0), i / 60, i / 60 + 0.45) * 0.7 }); }); range(rows).forEach((i) => g.text(i * 8, [X - 8, Y + i * t + 17], { c: 'soft', size: 12, align: 'right', o: at(0) }));
  const used = new Set(Object.keys(FIELD).filter((f) => shown[f] > 0.9 && (go === 0 || go === 1)).flatMap((f) => range(FIELD[f][1], (i) => r.at[f] + i))), last = go > 0.5 || end || at(3) > 0.9 ? r.size : Math.max(0, ...[...used].map((x) => x + 1));
  if (go === 0 || go > 0.9) range(last).forEach((i) => { if (!used.has(i)) { const [x, y] = spot(i); g.rect(x, y, w - 2, t - 4, { c: 'red', w: 1, fill: 0.25, o: go > 0 ? during(go, 0.9, 1) : during(at(2), 0.5, 1) }); } });
  C.forEach((f, i) => { const a = A.indexOf(f), b = B.indexOf(f), y = end ? i : mix(a, b, go); g.text(`${FIELD[f][0]} ${f}`, [14, Y + 17 + y * 26], { c: FIELD[f][2], size: 13, mono: true, align: 'left', o: Math.max(shown[f], 0.25 * at(0)) }); });
  Object.keys(FIELD).forEach((f) => { const [, n, c] = FIELD[f], from = spot(p.at[f]), to = spot(q.at[f]), [x, y] = end ? spot(now(f)) : mix(from, to, go), o = shown[f]; box(g, x, mix(y - 26, y, o), n * w - 2, t - 4, n > 1 ? f : '', { c, o, fill: 0.55, size: 13 }); });
  if (at(5) > 0 && !end) { words(g, 'next struct', 14, Y + 2 * t + 57, { c: 'soft', o: at(5) }); Object.keys(FIELD).forEach((f) => { const [x, y] = spot(16 + q.at[f]); box(g, x, y, FIELD[f][1] * w - 2, t - 4, FIELD[f][1] > 1 ? f : '', { c: FIELD[f][2], o: 0.6 * at(5), fill: 0.3, size: 13 }); }); range(2).forEach((i) => { const [x, y] = spot(30 + i); g.rect(x, y, w - 2, t - 4, { c: 'red', w: 1, fill: 0.15, o: 0.6 * at(5) }); }); }
  g.text(`${r.size} bytes, ${r.size - 14} of them wasted`, [260, 222], { size: 16, bold: true, c: r.size > 16 ? 'red' : 'green', o: Math.max(during(at(3), 0.8, 1) * (go > 0 && go < 1 ? 0 : 1), end) });
  g.text('drawn in the order written', [260, 248], { c: 'soft', size: 12, o: end });
});

lesson(2, 'What a move really moves', [
  'A vector is three small numbers: where its items are, how many there are, and how many would fit. The items live elsewhere.',
  ['Copy it, and a second block has to be allocated and every item copied across.', 3.6],
  'If the original is about to be thrown away, that was all for nothing. The old block is freed at once.',
  'A move copies only the three small numbers. The new vector points at the block that’s already there.',
  'Then the old vector is set to empty. Otherwise both would free the same block when they’re destroyed.',
  'Change the number of items. A copy grows with it, and a move always costs the same three numbers.',
], [slide('n', 'items', 1, 12, 8), slide('m', 'way', 0, 1, 1, 1, (x) => (x ? 'move' : 'copy'))], (g, at, v) => {
  const end = at(5), n = end ? v.n : 6, move = end ? v.m : at(3) > 0 ? 1 : 0, again = at(3), Y = [40, 170], X = 20, c = 25, copy = move ? 0 : at(1), old = move ? 1 : 1 - at(2), w = move ? again : at(1), empty = move ? at(4) : 0, x0 = 134, wCells = (y, o, col, k = n, done = 1) => range(k).forEach((i) => box(g, x0 + i * (c - 4), y, c - 6, 34, 1 + i * 2, { c: col, o: o * during(done, (i / k) * 0.8, (i / k) * 0.8 + 0.2), fill: 0.35, size: 11 }));
  const head = (name, y, o, vals, col) => { words(g, name, X, y - 14, { c: col, o, size: 14, bold: true }); ['items', 'size', 'room'].forEach((s, i) => { box(g, X, y + i * 22, 92, 20, '', { c: col, o }); g.text(s, [X + 7, y + i * 22 + 10], { size: 12, c: 'soft', align: 'left', o }); if (i) g.text(vals[i - 1], [X + 85, y + i * 22 + 10], { size: 13, align: 'right', o }); }); g.dot([X + 80, y + 10], { c: col, r: 3.5, o }); };
  const gone = move ? empty > 0.5 : false; head('v', Y[0], at(0) * mix(0.35, 1, old), gone ? [0, 0] : [n, 12], 'blue'); if (w > 0) head('w', Y[1], w, [n, move ? 12 : n], 'yellow');
  wCells(Y[0], at(0) * old, 'blue', n, at(0)); g.rect(x0, Y[0], 12 * (c - 4), 34, { c: old < 0.5 ? 'red' : 'soft', dash: true, w: 1, fill: 0.03, o: at(0) }); if (old < 1) g.text('freed', [x0 + 126, Y[0] + 17], { c: 'red', size: 14, o: during(1 - old, 0.5, 1) });
  g.arrow([X + 80, Y[0] + 10], [x0 - 3, Y[0] + 10], { c: 'blue', w: 2, o: at(0) * old * (1 - empty) });
  if (copy > 0) { wCells(Y[1], 1, 'yellow', n, copy); g.rect(x0, Y[1], n * (c - 4), 34, { c: 'soft', dash: true, w: 1, fill: 0.03, o: copy }); g.arrow([X + 80, Y[1] + 10], [x0 - 3, Y[1] + 10], { c: 'yellow', w: 2, o: copy }); range(n).forEach((i) => { const k = during(copy, (i / n) * 0.7, (i / n) * 0.7 + 0.3); if (k > 0 && k < 1) g.dot([x0 + i * (c - 4) + 9, mix(Y[0] + 34, Y[1], k)], { c: 'yellow', r: 4 }); }); }
  if (move && w > 0) g.arrow([X + 80, Y[1] + 10], mix([X + 100, Y[1] + 10], [x0 + 20, Y[0] + 38], w), { c: 'yellow', w: 2.5, o: w });
  const say = move ? 'move: 3 numbers, no new block' : `copy: a new block and ${n} item${n > 1 ? 's' : ''}`; g.text(say, [200, mix(268, 252, end)], { size: 15, bold: true, c: move ? 'green' : 'red', o: move ? again : at(1) });
  words(g, 'copy', 20, 272, { c: 'red', size: 12, o: end }); words(g, 'move', 20, 288, { c: 'green', size: 12, o: end }); g.rect(60, 267, 24 * n * end, 9, { c: 'red', w: 0, fill: 0.85, o: end }); g.rect(60, 283, 24, 9, { c: 'green', w: 0, fill: 0.9, o: end });
});

const SLOT = [3, 4, 6, 7];
lesson(3, 'How the compiler sees a borrow', [
  'This program makes a list, borrows it as r, and uses the borrow. The compiler wants to know whether it’s safe.',
  'The borrow begins on line 2. From here on, r points into v.',
  'It ends at the last use of r, on line 3. It doesn’t wait for the end of the block.',
  'On line 5 the program changes v, and for that it needs v to itself. The borrow is over, so this is accepted.',
  'Now use r once more on line 6. The borrow has to reach that far, and it covers the change. The compiler refuses.',
  'With good reason. The push may move the items to a bigger block and free the old one. Then r would point at nothing.',
  'Move the last use of r. Then let line 5 only read v: any number of readers can overlap.',
], [slide('u', 'last use of r', 0, 3, 2, 1, (x) => `line ${SLOT[x]}`), slide('k', 'what line 5 does to v', 0, 1, 1, 1, (x) => (x ? 'change' : 'read'))], (g, at, v) => {
  const end = at(6), last = end ? SLOT[v.u] : at(4) > 0 ? 6 : 3, reach = end ? last : mix(mix(2, 3, at(2)), 6, at(4)), writes = end ? v.k : 1, bad = writes && last > 5, Y = (i) => 24 + (i - 1) * 27, X = 250;
  const lines = { 1: 'let mut v = vec![1, 2];', 2: 'let r = &v;', 5: writes ? 'v.push(3);' : 'let n = v.len();' }; if (end) lines[last] = 'show(r);'; else { lines[3] = 'show(r);'; if (at(4) > 0) lines[6] = 'show(r);'; }
  range(7, (i) => i + 1).forEach((i) => { const o = during(at(0), i / 14, i / 14 + 0.5); g.text(i, [22, Y(i)], { c: 'soft', size: 12, align: 'right', o }); if (lines[i]) g.text(lines[i], [32, Y(i)], { size: 13, mono: true, align: 'left', c: i === 5 ? 'yellow' : i === last || i === 2 || i === 3 ? 'blue' : 'ink', o: i === 6 && !end ? at(4) : o }); });
  g.rect(X, Y(2) - 8, 26, (reach - 2) * 27 + 16, { c: 'blue', fill: 0.35, w: 1.5, o: at(1) }); g.text('r borrows v', [X + 13, 24], { c: 'blue', size: 12, o: at(1) });
  const o5 = at(3); g.rect(X + 48, Y(5) - 9, 26, 18, { c: 'yellow', fill: writes ? 0.8 : 0.25, w: 1.5, o: o5 }); g.text(writes ? 'v alone' : 'v shared', [X + 82, Y(5)], { c: 'yellow', size: 12, align: 'left', o: o5 }); g.line([[X - 20, Y(5)], [X + 48, Y(5)]], { c: bad ? 'red' : 'yellow', dash: true, w: 1.5, o: o5 }); if (bad) cross(g, X + 13, Y(5), 9, { c: 'red', w: 3.5, o: end || during(at(4), 0.6, 1) });
  const flip = !end && at(4) > 0 ? during(at(4), 0.6, 1) : 1; g.text(bad && flip > 0 ? 'refused: the borrow is still alive' : 'accepted', [end ? 200 : 200, 214], { size: 15, bold: true, c: bad ? 'red' : 'green', o: o5 * flip });
  const m = at(5) * (1 - during(end, 0, 0.5)); if (m > 0) { words(g, 'old block', 20, 250, { c: 'soft', size: 12, o: m }); [1, 2].forEach((x, i) => { box(g, 90 + i * 28, 238, 26, 24, x, { c: 'red', o: m * mix(1, 0.4, during(at(5), 0.5, 1)), dash: true }); }); [1, 2, 3].forEach((x, i) => box(g, 250 + i * 28, 238, 26, 24, x, { c: 'green', o: during(at(5), 0.3, 0.7) * (1 - during(end, 0, 0.5)) })); g.text('new block', [292, 276], { c: 'soft', size: 12, o: m }); g.arrow([50, 278], [100, 265], { c: 'blue', o: m, w: 2.5 }); g.text('r', [42, 280], { c: 'blue', size: 14, bold: true, o: m }); }
  g.text(end ? (writes ? 'a change needs the borrow to be over' : 'reading is allowed at any time') : '', [200, 246], { c: 'soft', size: 13, o: during(end, 0.5, 1) });
});

lesson(4, 'What a lifetime in a signature promises', [
  'Time runs to the right. The string a lives for the whole program, while b lives only inside a smaller block.',
  'The function longest(a, b) returns a reference to one of them. Which one depends on the text, so it’s only known at run time.',
  'The compiler looks at the signature alone. It says that x, y and the result all share one lifetime, called ’a.',
  'So ’a has to fit inside both strings’ lives. It’s the overlap of the two bars.',
  'Use the result after b has gone, and it’s refused. It doesn’t matter that a might have been the longer one.',
  'If the result only ever comes from x, the signature can say so. Then y’s life no longer matters, and ’a grows.',
  'Move the end of b and the moment of use. Which of the two signatures asks more of the caller?',
], [slide('b', 'end of b', 4, 9, 6, 0.1), slide('u', 'result used at', 3, 9.8, 7, 0.1), slide('x', 'result tied to', 0, 1, 0, 1, (k) => (k ? 'x only' : 'both'))], (g, at, v) => {
  const end = at(6), B = mix(6, v.b, end), U = mix(7.6, v.u, end), only = mix(at(5), v.x, end), X = (t) => 44 + t * 33, start = 3, stop = mix(B, 10, only), ok = U <= stop, bar = (y, a, b, c, name, o, up = 1) => { g.rect(X(a), y - 13, (b - a) * 33 * up, 26, { c, fill: 0.3, o }); g.text(name, [26, y], { c, size: 15, bold: true, mono: true, o }); };
  g.arrow([X(0), 182], [388, 182], { c: 'soft', w: 1.5, o: at(0) }); g.text('time', [385, 194], { c: 'soft', size: 12, align: 'right', o: at(0) });
  bar(74, 0, 10, 'blue', 'a', at(0), during(at(0), 0, 0.6)); bar(116, 1.5, B, 'pink', 'b', at(0), during(at(0), 0.4, 1));
  if (at(3) > 0) { g.rect(X(start), 52, (stop - start) * 33 * at(3), 124, { c: 'green', w: 2, dash: true, fill: 0.1, o: at(3) }); g.text('’a', [X(start) + 14, 95], { c: 'green', size: 13, bold: true, o: at(3) }); }
  g.dot([X(start), 158], { c: 'yellow', o: at(1), r: 5 }); g.text('r', [26, 158], { c: 'yellow', size: 15, bold: true, mono: true, o: at(1) }); g.line([[X(start), 158], [X(U), 158]], { c: 'yellow', w: 2, o: at(1), upto: at(4) > 0 ? at(4) : 0.12 }); const pickA = 1 - during(at(1), 0.45, 0.6) + during(at(1), 0.85, 1); g.arrow([X(start), 152], [X(start), 90], { c: 'yellow', w: 2.5, o: at(1) * pickA * (1 - at(3)) }); g.arrow([X(start) + 12, 152], [X(start) + 12, 131], { c: 'yellow', w: 2.5, o: at(1) * (1 - pickA + 0.6 * during(at(1), 0.85, 1)) * (1 - at(3)) });
  if (at(4) > 0) { g.dot([X(U), 158], { c: ok ? 'green' : 'red', r: 6, o: at(4) }); g.text('used here', [clamp(X(U), 90, 360), 206], { size: 12, c: ok ? 'green' : 'red', o: at(4) }); g.line([[X(U), 164], [X(U), 198]], { c: ok ? 'green' : 'red', w: 1.5, dash: true, o: at(4) }); }
  const sig = ["fn longest<'a>", `(x: &'a str, y: ${only > 0.5 ? '&str' : "&'a str"})`, "-> &'a str"]; g.text(sig.join(' '), [200, 26], { size: 11, mono: true, c: 'ink', o: at(2) });
  g.text(ok ? 'accepted' : 'refused: b may already be gone', [200, 238], { size: 15, bold: true, c: ok ? 'green' : 'red', o: at(4) }); g.text(only > 0.5 ? 'the result may outlive b' : 'the result must not outlive a or b', [200, 264], { size: 13, c: 'soft', o: at(4) });
});

lesson(5, 'How a type can rule out nonsense', [
  'A page can be in three situations. It’s loading, or it has data, or it has failed.',
  ['Suppose you store that as three yes-or-no fields. Each one doubles the number of values: two, four, eight.', 4],
  'But only three of the eight mean anything. What would it mean to be loading and failed at once?',
  'Every other value is a state that a bug could reach, and that some code must decide how to handle.',
  'An enum lists the situations instead. Nothing else can be written down, so there’s nothing else to handle.',
  'Fields multiply and variants add. Raise the number of situations, and watch how much nonsense the flags allow.',
], [slide('k', 'situations', 1, 6, 4)], (g, at, v) => {
  const end = at(5), k = end ? v.k : 3, names = ['loading', 'data', 'failed'], cols = 2 ** Math.ceil(k / 2), rows = 2 ** Math.floor(k / 2), W = 256, T = 128, X = 72, Y = 62, w = W / cols, t = T / rows, one = (i) => i > 0 && (i & (i - 1)) === 0;
  if (!end) names.forEach((s, i) => { const x = 40 + i * 110, o = during(at(0), i / 4, i / 4 + 0.5); g.dot([x + 6, 24], { c: 'green', r: 5, o }); words(g, s, x + 17, 24, { o, size: 14 }); }); else words(g, `${k} situation${k > 1 ? 's' : ''}, ${k} flag${k > 1 ? 's' : ''}`, 72, 32, { size: 14, o: end });
  const s = at(1) * 3, keep = 1 - 0.75 * at(4) * (1 - end);
  if (!end && s < 3) { const j = Math.floor(s), f = during(s - j, 0, 0.8), c = [1, 2, 2, 4][Math.min(3, j + 1)], r = [1, 1, 2, 2][Math.min(3, j + 1)], pc = [1, 2, 2, 4][j], pr = [1, 1, 2, 2][j], gx = c > pc ? f : 1, gy = r > pr ? f : 1; range(r).forEach((b) => range(c).forEach((a) => { const inX = c > pc && a % 2 ? 1 : 0, inY = r > pr && b % 2 ? 1 : 0; g.rect(X + (a * W) / c + (inX ? 3 * gx : 0) - (c > pc && !inX ? 0 : 0), Y + (b * T) / r + (inY ? 3 * gy : 0), W / c - 3 * gx, T / r - 3 * gy, { c: 'blue', fill: 0.25, w: 1.5, o: during(at(1), 0, 0.1) }); })); }
  else range(rows).forEach((b) => range(cols).forEach((a) => { const i = b * cols + a, good = one(i), c = at(2) || end ? (good ? 'green' : 'red') : 'blue', o = good ? 1 : keep, label = range(k).filter((q) => i & (1 << q)).map((q) => (end ? q + 1 : 'LDF'[q])).join(' '); g.rect(X + a * w, Y + b * t, w - 3, t - 3, { c, w: 1.5, fill: good ? 0.2 + 0.3 * at(2) : 0.12 + 0.2 * (end ? 1 : during(at(3), i / 12, i / 12 + 0.3)), o }); if (k < 5) g.text(label || 'none', [X + (a + 0.5) * w - 1, Y + (b + 0.5) * t], { size: 12, c: good ? 'ink' : 'soft', o }); }));
  g.text(`${2 ** k} values${at(2) || end ? `, ${2 ** k - k} of them nonsense` : ''}`, [200, 208], { size: 15, bold: true, c: at(2) || end ? 'red' : 'blue', o: during(at(1), 0.9, 1) });
  const e = at(4); words(g, 'enum', 26, 247, { size: 13, c: 'soft', o: e }); range(k).forEach((i) => { const cx = 72 + i * (end ? 42 : 64), from = [X + ((2 ** i) % cols) * w, Y + Math.floor(2 ** i / cols) * t], [x, y] = mix(from, [cx, 232], e); box(g, x, y, end ? 38 : 60, 30, end ? i + 1 : names[i], { c: 'green', o: e, fill: 0.45 }); }); g.text(`${k} value${k > 1 ? 's' : ''}, no nonsense`, [200, 283], { size: 15, bold: true, c: 'green', o: during(e, 0.6, 1) });
});

lesson(6, 'How one call can reach different code', [
  'A list holds shapes of different types, and the program asks each for its area. Which function should run?',
  'If the type is known at compile time, the call goes straight there. In a mixed list it isn’t known.',
  'So each reference in the list is two pointers wide. The first one points at the shape itself.',
  'The second points at a table for that type. There’s one table per type, however many shapes there are.',
  ['To call area, follow the second pointer, read the area slot, and jump to the address found there.', 3.6],
  'Step through the list. The calling code never changes. Only the pointers it follows do.',
], [slide('i', 'item', 1, 3, 2)], (g, at, v) => {
  const KIND = [0, 1, 0], end = at(5), i = end ? v.i - 1 : 0, type = ['Circle', 'Square'], col = ['blue', 'pink'], data = ['r = 2', 's = 3', 'r = 5'], val = ['12.57', '9', '78.54'], Y = [52, 122, 192], tY = [74, 176], hop = end ? 1 : at(4);
  words(g, 'the list', 18, 24, { c: 'soft', size: 12, o: at(0) }); g.text('tables', [226, 24], { c: 'soft', size: 12, o: at(3) }); g.text('code', [346, 24], { c: 'soft', size: 12, o: at(1) });
  range(3).forEach((k) => { const c = col[KIND[k]], split = at(2), y = Y[k], on = hop && k === i; box(g, 18, y, mix(64, 32, split), 28, split > 0.4 ? '' : 'shape', { c, o: at(0), fill: 0.2 }); if (split > 0) box(g, 50, y, 32, 28, '', { c: at(3) > 0 ? 'yellow' : c, o: split, fill: on ? 0.5 : 0.15 }); g.dot([34, y + 14], { c, r: 3.5, o: split }); g.dot([66, y + 14], { c: 'yellow', r: 3.5, o: at(3) }); g.arrow([34, y + 18], [34, y + 39], { c, w: 2, o: split }); box(g, 18, y + 40, 64, 20, data[k], { c, o: at(2), size: 12 }); if (at(3) > 0) g.arrow([66, y + 14], [180, tY[KIND[k]] + 10 + k * 5], { c: 'yellow', w: on ? 3.5 : 1.5, o: at(3) * (hop ? (on ? 1 : 0.25) : 0.8), upto: at(3) }); });
  type.forEach((s, k) => { const y = tY[k], on = hop > 0 && KIND[i] === k; g.text(s, [226, y - 10], { c: col[k], size: 13, bold: true, o: at(3) }); ['size', 'drop', 'area'].forEach((f, j) => box(g, 184, y + j * 20, 84, 19, f, { c: col[k], o: at(3), fill: on && j === 2 && hop > 0.5 ? 0.7 : 0.14, size: 12 })); const fy = y + 38, near = at(3); box(g, 306, fy - 6, 80, 32, `${s}\narea()`, { c: col[k], o: at(1), fill: on && hop > 0.8 ? 0.7 : 0.14, size: 11 }); g.arrow([268, y + 50], [304, fy + 11], { c: col[k], w: on ? 3.5 : 1.5, o: near * (hop ? (on ? 1 : 0.25) : 0.7) }); });
  if (at(1) > 0 && at(2) === 0) { g.arrow([86, 66], mix([86, 66], [302, 122], at(1)), { c: 'soft', w: 2, dash: true, o: at(1) }); g.arrow([86, 66], mix([86, 66], [302, 220], at(1)), { c: 'soft', w: 2, dash: true, o: at(1) }); g.text('?', [190, 122], { size: 26, bold: true, c: 'yellow', o: at(1) }); }
  if (hop > 0 && hop < 1) { const y = Y[i] + 14, ty = tY[KIND[i]], P = [[66, y], [180, ty + 10], [226, ty + 50], [304, ty + 49]], q = hop * 3, j = Math.min(2, Math.floor(q)); g.dot(mix(P[j], P[j + 1], q - j), { c: 'ink', r: 7 }); }
  g.text(`item ${i + 1}: ${type[KIND[i]]}, area ${val[i]}`, [290, 276], { size: 14, bold: true, c: col[KIND[i]], o: end || during(at(4), 0.8, 1) });
});

lesson(7, 'How to change something that never changes', [
  'This tree of values may never be modified. Anyone holding it can rely on that.',
  'We want the same tree with one leaf changed. Copying all seven nodes would work, but most of them don’t differ.',
  'Make just the new leaf. Its parent has to point to it, so the parent needs a new copy too. And so does the root.',
  'Everything else is reused. The new nodes simply point back into the old tree.',
  'Now there are two roots and two complete trees. The old one is untouched, and only three nodes are new.',
  'One new node per level is enough. Add levels: the tree doubles, and the cost of a change goes up by one.',
], [slide('d', 'levels', 2, 5, 4), slide('p', 'leaf changed', 0, 1, 0.7, 0.01, (x) => `${Math.round(x * 100)}%`)], (g, at, v) => {
  const end = at(5), d = end ? v.d : 3, n = 2 ** (d - 1), leaf = end ? Math.min(n - 1, Math.floor(v.p * n)) : 2, gap = 330 / n, shift = Math.min(30, gap * 0.46), r = d > 4 ? 6 : d > 3 ? 9 : 13, top = 56, dy = d > 4 ? 42 : 160 / (d - 1) * 0.95;
  const P = (l, i) => [26 + gap * 2 ** (d - 1 - l) * (i + 0.5), top + l * dy], onPath = (l, i) => leaf >> (d - 1 - l) === i, Q = (l) => { const [x, y] = P(l, leaf >> (d - 1 - l)); return [x + shift, y - (l ? 8 : 14)]; }, fresh = (l) => (end ? 1 : during(at(2), (d - 1 - l) / d, (d - l) / d));
  const all = end ? 1 : at(0), dim = end ? 0 : at(4), name = (l, i) => (d > 3 ? '' : 2 ** l + i);
  range(d).forEach((l) => range(2 ** l).forEach((i) => { if (l) g.line([P(l - 1, i >> 1), P(l, i)], { c: 'soft', w: 1.5, o: during(at(0), l / d - 0.2, l / d + 0.3) }); }));
  range(d).forEach((l) => { if (l === d - 1) return; const i = leaf >> (d - 1 - l), below = leaf >> (d - 2 - l), other = below ^ 1; g.line([Q(l), Q(l + 1)], { c: 'yellow', w: 2.5, o: fresh(l) }); g.line([Q(l), P(l + 1, other)], { c: 'yellow', w: 1.5, dash: true, o: end || during(at(3), l / d, l / d + 0.5) }); void i; });
  range(d).forEach((l) => range(2 ** l).forEach((i) => { const shared = at(3) > 0 && !onPath(l, i); g.node(name(l, i), P(l, i), { r, c: shared && !dim ? 'green' : 'blue', o: during(all, 0, 0.6), size: 12 }); if (at(1) > 0 && at(2) === 0 && !end) g.circle(P(l, i), r + 5, { c: 'red', w: 2, o: Math.sin(Math.PI * at(1)) }); }));
  if (at(1) > 0 && !end) g.circle(P(d - 1, leaf), r + 6, { c: 'yellow', w: 2.5, o: at(1) * (1 - at(2)) });
  range(d).forEach((l) => { const f = fresh(l); if (f > 0) g.node(d > 3 ? '' : l === d - 1 ? '9' : 2 ** l + (leaf >> (d - 1 - l)), Q(l), { r, c: 'yellow', o: f, size: 12 }); });
  g.text('old', [P(0, 0)[0] - r - 16, top - 4], { c: 'blue', size: 13, o: Math.max(at(4), end) }); g.text('new', [Q(0)[0] + r + 18, Q(0)[1]], { c: 'yellow', size: 13, o: Math.max(at(4), end) });
  const total = 2 ** d - 1; g.text(`${total} nodes, ${d} of them copied`, [200, 276], { size: 15, bold: true, c: 'yellow', o: Math.max(during(at(4), 0.4, 1), end) });
});

lesson(9, 'Why a type with more fields holds fewer values', [
  'Each dot is an object. Some have a name, some have an age, some have both, and some have neither.',
  'The type { name: string } is a set: every object that has a name. Any extra fields don’t matter.',
  'The type { age: number } is another set, and the two overlap.',
  'Join the types with & and you get the overlap. It asks for both fields, so fewer objects qualify.',
  'Join them with | and you get everything in either. More objects qualify, but you can’t count on either field.',
  'Assigning is allowed when one set lies inside the other. So both-fields fits where a name is wanted, and not the reverse.',
  'Drag the object around. Which of the four types accept it?',
], [], (g, at, v) => {
  const end = at(6), A = [150, 132], B = [250, 132], R = 86, inside = (p, c) => Math.hypot(p[0] - c[0], p[1] - c[1]) < R, dots = [[90, 100], [106, 168], [130, 84], [128, 134], [190, 100], [208, 150], [196, 182], [272, 86], [300, 130], [280, 178], [38, 60], [366, 210], [352, 48], [46, 224]];
  const lens = (o, col) => { const h = Math.sqrt(R * R - 2500), a = (Math.atan2(h, 50) * 180) / Math.PI, pts = []; for (let t = -a; t <= a; t += 4) pts.push([A[0] + R * Math.cos((t * Math.PI) / 180), A[1] + R * Math.sin((t * Math.PI) / 180)]); for (let t = 180 - a; t <= 180 + a; t += 4) pts.push([B[0] + R * Math.cos((t * Math.PI) / 180), B[1] + R * Math.sin((t * Math.PI) / 180)]); g.poly(pts, { c: col, w: 2.5, fill: 0.45, o }); };
  const either = at(4) * (1 - during(at(5), 0, 0.5)); g.circle(A, R, { c: 'blue', w: 2, fill: 0.16 + 0.3 * either, o: at(1), to: 360 }); g.circle(B, R, { c: 'pink', w: 2, fill: 0.16 + 0.3 * either, o: at(2) }); lens(at(3) * (1 - at(4)) + at(5) * (1 - end), 'yellow');
  g.text('{ name }', [104, 30], { c: 'blue', size: 14, mono: true, o: at(1) }); g.text('{ age }', [296, 30], { c: 'pink', size: 14, mono: true, o: at(2) });
  dots.forEach((p, i) => { const a = inside(p, A), b = inside(p, B), lit = at(3) > 0 && at(4) === 0 ? a && b : either > 0 ? a || b : at(1) > 0 && at(2) === 0 ? a : false; g.dot(p, { c: lit ? 'yellow' : 'ink', r: lit ? 5.5 : 4.5, o: during(at(0), i / 24, i / 24 + 0.4) * (end ? 0.35 : 1) }); });
  g.text('{ name } & { age }', [200, 244], { c: 'yellow', size: 14, mono: true, o: at(3) * (1 - at(4)) }); g.text('{ name } | { age }', [200, 244], { c: 'yellow', size: 14, mono: true, o: either });
  const f = at(5) * (1 - end); if (f > 0) { g.arrow([200, 118], mix([200, 118], [112, 118], f), { c: 'green', w: 4, o: f }); g.text('fits', [148, 104], { c: 'green', size: 13, bold: true, o: f }); g.text('both fields, so it has a name', [200, 244], { c: 'green', size: 14, o: f }); g.text('a name alone doesn’t promise an age', [200, 266], { c: 'red', size: 13, o: during(f, 0.5, 1) }); }
  if (end) { const a = inside(v.p, A), b = inside(v.p, B); [['name', a, 'blue'], ['age', b, 'pink'], ['name & age', a && b, 'yellow'], ['name | age', a || b, 'yellow']].forEach(([s, ok, c], i) => { const w = [62, 56, 110, 110][i], x = [16, 84, 146, 262][i]; box(g, x, 248, w, 26, s, { c: ok ? c : 'soft', mono: true, o: end * (ok ? 1 : 0.55), fill: ok ? 0.55 : 0.05, size: 12 }); }); g.text(`the object has ${a && b ? 'a name and an age' : a ? 'a name' : b ? 'an age' : 'neither field'}`, [200, 287], { size: 13, o: end }); g.dot(v.p, { c: 'yellow', r: 6, o: end }); }
}, { state: { p: [200, 132] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 14, 386), clamp(y, 14, 234)]; } }] });

lesson(10, 'Why no coroutine gets left behind', [
  'A scope starts three coroutines that run at the same time. They need 300, 700 and 500 ms.',
  'The scope’s own code finished long ago. But the scope can’t end until its last child has.',
  'Now suppose B fails after 400 ms. A had already finished.',
  'The failure goes up to the scope, and the scope cancels the children still running. C stops at its next suspension point.',
  'Then the scope itself fails, and the caller gets the error. Nothing is left running in the background.',
  'A supervisor scope lets each child fail alone. C runs to its end, and only then does the scope finish.',
  'Choose when B fails. When is everything over, with and without a supervisor?',
], [slide('f', 'B fails at, ms', 50, 700, 250, 10, (x) => (x >= 700 ? 'never' : String(x))), slide('s', 'supervisor', 0, 1, 0, 1, yes)], (g, at, v) => {
  const end = at(6), D = [300, 700, 500], names = ['A', 'B', 'C'], fails = end ? v.f < 700 : at(2) > 0, F = end ? v.f : 400, sup = end ? v.s : at(5) > 0.5, spread = end || at(3), X = (t) => 74 + t * 0.4, y = [92, 142, 192], cut = fails && !sup && spread > 0.3;
  const len = D.map((d, i) => (i === 1 && fails ? Math.min(d, F) : i !== 1 && cut ? Math.min(d, F) : d)), done = Math.max(...len), t0 = at(0);
  words(g, 'scope', 18, 44, { c: 'yellow', o: t0 }); const upto = Math.min(done, 700 * (at(1) || 0.08 * t0)); g.rect(X(0), 32, (end || at(1) ? upto : 56) * 0.4, 24, { c: 'yellow', w: 1.5, fill: 0.15, o: t0 }); box(g, X(0), 32, 34, 24, 'code', { c: 'yellow', o: t0, fill: 0.5, size: 12 });
  D.forEach((d, i) => { const c = ['blue', 'pink', 'green'][i], hurt = i === 1 && fails, stopped = i !== 1 && cut && F < d; g.text(names[i], [30, y[i]], { c, size: 15, bold: true, o: t0 }); g.rect(X(0), y[i] - 14, d * 0.4, 28, { c: 'soft', dash: true, w: 1, fill: 0.02, o: hurt || stopped ? 0.6 : 0 }); g.rect(X(0), y[i] - 14, len[i] * 0.4 * t0, 28, { c, w: 1.5, fill: 0.4, o: t0 }); g.line([[X(6), 57], [X(6), y[i] - 14]], { c: 'yellow', w: 1.5, o: t0 * 0.6 }); g.text(hurt ? 'fails' : stopped ? 'cancelled' : `${d} ms`, [X(0) + 12, y[i]], { size: 13, align: 'left', o: t0 }); });
  if (fails) { const o = end || at(2); cross(g, X(F), y[1], 8, { c: 'red', w: 3.5, o }); const up = end ? 1 : during(at(3), 0, 0.3); if (!sup) { g.arrow([X(F), y[1] - 16], mix([X(F), y[1] - 16], [X(F), 60], up), { c: 'red', w: 2.5, o: up }); if (F < 500) g.arrow([X(F) + 12, 60], mix([X(F) + 12, 60], [X(F) + 12, y[2] - 16], end ? 1 : during(at(3), 0.3, 0.7)), { c: 'red', w: 2, dash: true, o: end ? 1 : during(at(3), 0.3, 0.7) }); } }
  g.line([[X(done), 24], [X(done), 214]], { c: 'ink', w: 1.5, dash: true, o: at(1) }); g.text(`${done} ms`, [clamp(X(done), 96, 366), 226], { size: 13, bold: true, o: at(1) });
  const bad = fails && !sup; g.text(bad ? 'the scope fails with B’s error' : fails ? 'the scope ends normally' : 'every child has finished', [200, 260], { size: 15, bold: true, c: bad ? 'red' : 'green', o: Math.max(end, at(4) * (1 - at(5) * (sup ? 0 : 1)), at(1) * (1 - at(2))) });
  g.text('nothing is still running', [200, 283], { size: 13, c: 'soft', o: at(4) });
});

lesson(11, 'When two slices stop sharing', [
  'A Go slice is a small header: where the array is, how many items count (len), and how many would fit (cap).',
  'Writing b := a copies the header, and not the array. Both now look at the same four cells.',
  'b = append(b, 4) finds a free cell and uses it. The length of a is still 3, so a doesn’t notice.',
  'a = append(a, 9) finds the same free cell. It overwrites the 4, and now b ends in 9. Nothing warned us.',
  'b = append(b, 5) finds no room. It gets a new array, twice as big, and the items are copied across.',
  'From here on the two are separate. Setting b[0] to 7 changes only b.',
  'Start again. Choose the cap and the number of appends to b, and then b[0] is set to 7. When does a feel it?',
], [slide('c', 'cap of a', 3, 6, 4), slide('k', 'appends to b', 0, 4, 1)], (g, at, v) => {
  const end = at(6), w = 26, X = 74, YA = 44, YB = 176; let cells, extra = null, aLen, aCap, bLen, bCap, moved;
  if (end) { aLen = 3; aCap = bCap = v.c; bLen = 3; cells = [1, 2, 3, ...Array(v.c - 3).fill('')]; let cur = cells; for (let i = 0; i < v.k; i++) { if (bLen === bCap) { bCap *= 2; cur = [...cur, ...Array(bCap - bLen).fill('')]; } cur[bLen++] = 4 + i; } cur[0] = 7; moved = cur !== cells ? 1 : 0; if (moved) extra = cur; }
  else { moved = at(4); aLen = at(3) > 0.5 ? 4 : 3; aCap = 4; bLen = at(4) > 0.5 ? 5 : at(2) > 0.5 ? 4 : 3; bCap = at(4) > 0.5 ? 8 : 4; cells = [1, 2, 3, at(3) > 0.5 ? 9 : at(2) > 0.5 ? 4 : '']; if (moved > 0) extra = [at(5) > 0.5 ? 7 : 1, 2, 3, 9, 5, '', '', '']; }
  const oB = at(1), row = (list, y, c, o, build = 1) => list.forEach((x, i) => { const k = during(build, (i / list.length) * 0.6, (i / list.length) * 0.6 + 0.4); box(g, X + i * w, y, w - 2, 30, x, { c, o: o * k, size: 14, fill: 0.2 }); });
  const head = (s, y, len, cap, c, o) => { g.text(s, [24, y + 13], { c, size: 18, bold: true, mono: true, o }); box(g, 40, y, 26, 26, '', { c, o }); g.dot([53, y + 13], { c, r: 4, o }); box(g, 68, y, 60, 26, `len ${len}`, { c, o }); box(g, 130, y, 60, 26, `cap ${cap}`, { c, o }); };
  const yArr = 108; head('a', YA, aLen, aCap, 'blue', at(0)); head('b', YB, bLen, bCap, 'yellow', oB); row(cells, yArr, 'soft', at(0));
  g.arrow([53, YA + 17], [X + 4, yArr - 3], { c: 'blue', w: 2.5, o: at(0) }); const tip = mix([X + 4, yArr + 33], [X + 4, 226], moved); g.arrow([53, moved > 0.5 ? YB + 17 : YB + 9], tip, { c: 'yellow', w: 2.5, o: oB });
  if (extra) row(extra, 229, 'yellow', 1, end ? 1 : moved);
  g.rect(X - 2, yArr - 3, aLen * w + 2, 36, { c: 'blue', w: 2, fill: 0, o: at(0) }); if (!end) { const ring = (i, y, o) => g.rect(X + i * w - 1, y - 2, w, 34, { c: 'red', w: 3, fill: 0, o }); ring(3, yArr, Math.max(Math.sin(Math.PI * at(2)), at(3) * (1 - at(4)))); ring(0, 229, at(5)); }
  const shared = end ? !moved : 0, msg = end ? (shared ? 'a[0] is 7 as well: still one array' : 'a[0] is still 1: b has moved out') : ''; g.text(msg, [200, 280], { size: 15, bold: true, c: shared ? 'red' : 'green', o: end });
});

const asyncRun = (n, wait) => { const T = range(n, () => ({ s: 0, ready: 0 })), out = []; let now = 0, queue = range(n); while (queue.length || T.some((t) => t.s === 1)) { T.forEach((t, i) => { if (t.s === 1 && t.ready <= now) { t.s = 2; queue.push(i); } }); if (!queue.length) { now = Math.min(...T.filter((t) => t.s === 1).map((t) => t.ready)); continue; } const i = queue.shift(), t = T[i]; out.push([i, now, t.s === 2]); now += 1; if (t.s === 0) { t.s = 1; t.ready = now + wait; } else t.s = 3; } return { out, total: now }; };
lesson(12, 'How one thread keeps many requests going', [
  'A request needs 1 ms of work, then waits 6 ms for the network, then needs 1 ms more. Here are three of them.',
  'If the thread sits through every wait, they run one after another. That’s 24 ms, and the thread worked for only 6.',
  ['With async, reaching a wait hands the thread back. It starts the next request at once, so the waits overlap.', 3.6],
  'What the request needs later is kept in its future. When the reply comes, a waker puts it back in the queue.',
  'The thread runs whatever is ready. All three are done after 10 ms, on a single thread.',
  'But if request 1 computes for 5 ms without a pause, the thread is stuck in it. The others can’t even start.',
  'Change the number of requests and the wait. When does one thread become the limit?',
], [slide('n', 'requests', 1, 8, 5), slide('w', 'wait, ms', 0, 12, 6)], (g, at, v) => {
  const end = at(6), n = end ? v.n : 3, wait = end ? v.w : 6, run = asyncRun(n, wait), go = at(2), hog = at(5) * (1 - end) * 4, one = 2 + wait, all = run.total, k = 330 / Math.max(24, end ? all : 0), X = (t) => 44 + t * k, Y = (i) => 34 + i * (n > 4 ? 19 : 40), t = n > 4 ? 14 : 24;
  range(n).forEach((i) => { const f = run.out.find((x) => x[0] === i && !x[2])[1], b = run.out.find((x) => x[0] === i && x[2])[1], first = end ? f : mix(i * one, f, go) + (i ? hog : 0), second = end ? b : mix(i * one + 1 + wait, b, go) + hog, long = i === 0 ? 1 + hog : 1, o = at(0), y = Y(i); const seen = end || go || at(1) ? 1 : 0; g.text(i + 1, [26, y + t / 2], { c: 'soft', size: 13, o }); const sh = seen ? 0 : -i * one * (1 - at(1)); const a = seen ? first : i * one * at(1), z = seen ? second : a + 1 + wait; void sh; g.rect(X(a + long), y + t * 0.3, Math.max(0, (z - a - long) * k), t * 0.4, { c: 'soft', w: 0, fill: 0.35, o }); g.rect(X(a), y, long * k, t, { c: hog && i === 0 ? 'red' : 'blue', w: 0, fill: 0.9, o }); g.rect(X(z), y, k, t, { c: 'green', w: 0, fill: 0.9, o }); if (n < 5 && z - a - long > 3.4) g.text('waiting', [X((a + long + z) / 2), y + t / 2 - 16], { c: 'soft', size: 12, o: at(0) * (1 - at(1)) }); if (at(3) > 0 && !end && n < 5) g.dot([X(z), y + t / 2], { c: 'yellow', r: 6, o: at(3) * (1 - at(4)) }); });
  const y = end && n > 4 ? 200 : 178; words(g, 'thread', 44, y - 14, { c: 'soft', size: 12, o: at(1) }); const total = end ? all : mix(3 * one, all, go) + hog; g.rect(X(0), y, total * k * at(1), 18, { c: 'soft', w: 1, fill: 0.08, o: at(1) });
  range(n).forEach((i) => { const f = run.out.find((x) => x[0] === i && !x[2])[1], b = run.out.find((x) => x[0] === i && x[2])[1], first = end ? f : mix(i * one, f, go) + (i ? hog : 0), second = end ? b : mix(i * one + 1 + wait, b, go) + hog; g.rect(X(first), y, (i === 0 ? 1 + hog : 1) * k - 0.5, 18, { c: hog && i === 0 ? 'red' : 'blue', w: 0, fill: 0.9, o: at(1) }); g.rect(X(second), y, k - 0.5, 18, { c: 'green', w: 0, fill: 0.9, o: at(1) }); });
  if (at(3) > 0 && at(4) === 0) g.text('the waker runs here', [X(9), 24], { c: 'yellow', size: 12, o: at(3) });
  g.text(`${Math.round(total)} ms in all, busy for ${Math.round(2 * n + hog)}`, [200, 236], { size: 15, bold: true, c: 'yellow', o: at(1) }); g.text(`one at a time: ${n * one} ms`, [200, 262], { c: 'soft', size: 13, o: Math.max(at(4), 0) });
});

const split = (total, W) => { const s = sum(W), exact = W.map((w) => (total * w) / s), base = exact.map((x) => Math.floor(x + 1e-9)), rest = total - sum(base), order = range(W.length).sort((a, b) => ((total * W[b]) % s) - ((total * W[a]) % s) || a - b), extra = W.map((_, i) => (order.indexOf(i) < rest ? 1 : 0)); return { exact, base, extra, rest }; };
lesson(13, 'Where the last penny goes', [
  'Ten pennies are to be shared in the ratio 3 to 3 to 1. The lines show the exact shares: 4.29, 4.29 and 1.43.',
  'A penny can’t be cut. So round each share down, and hand out whole pennies: 4, 4 and 1.',
  'That’s only nine. One penny now belongs to nobody. Rounding to the nearest would lose the same one here.',
  'Look at what each person lost by rounding. The biggest loss is C’s, at 0.43 of a penny.',
  'So C gets the spare penny. The shares add up to ten again, and everyone is within a penny of the exact amount.',
  'Change the amount and the ratio. The sum always comes out right, whatever the fractions.',
], [slide('t', 'pennies', 1, 24, 17), slide('c', 'weight of C', 1, 6, 2)], (g, at, v) => {
  const end = at(5), total = end ? v.t : 10, W = [3, 3, end ? v.c : 1], { exact, base, extra, rest } = split(total, W), k = end ? 15 : 24, floor = 216, X = (i) => 62 + i * 108, gone = end || at(4);
  g.line([[34, floor], [366, floor]], { c: 'soft', w: 1.5, o: at(0) });
  W.forEach((w, i) => { const x = X(i), c = ['blue', 'pink', 'green'][i], top = floor - exact[i] * k; g.rect(x, top, 60, exact[i] * k, { c, w: 0, fill: 0.12, o: at(0) }); g.line([[x, top], [x + 60, top]], { c: 'yellow', w: 2.5, o: at(0) }); g.text(exact[i].toFixed(2), [x + 65, top], { size: 12, c: 'yellow', align: 'left', o: at(0) }); g.text(`${'ABC'[i]}, weight ${w}`, [x + 30, floor + 14], { c, size: 13, o: at(0) });
    range(base[i]).forEach((j) => { const f = end ? 1 : during(at(1), (j / 6) * 0.6, (j / 6) * 0.6 + 0.4); g.rect(x + 3, mix(-20, floor - (j + 1) * k + 1, f), 54, k - 2, { c, w: 0, fill: 0.8, o: f }); });
    const cut = exact[i] - base[i]; if (at(3) > 0 && !end) g.rect(x + 3, floor - exact[i] * k, 54, cut * k, { c: 'red', w: 0, fill: 0.75, o: at(3) * (1 - at(4)) }); if (extra[i]) { const from = [200, 60], to = [x + 30, floor - (base[i] + 0.5) * k], p = mix(from, to, gone); if (at(2) || end) g.rect(p[0] - 27, p[1] - k / 2 + 1, 54, k - 2, { c: 'yellow', w: 0, fill: 0.95, o: end || at(2) }); }
    g.text(base[i] + (gone > 0.5 ? extra[i] : 0), [x + 30, floor + 34], { size: 17, bold: true, o: end || during(at(1), 0.6, 1) }); });
  if (!end) { g.text('spare', [200, 38], { c: 'yellow', size: 13, o: at(2) * (1 - at(4)) }); }
  const s = sum(base) + (gone > 0.5 ? rest : 0); g.text(`${base.map((b, i) => b + (gone > 0.5 ? extra[i] : 0)).join(' + ')} = ${s}`, [200, 278], { size: 16, bold: true, c: s === total ? 'green' : 'red', o: end || at(2) });
});

lesson(14, 'How to press “pay” twice and pay once', [
  'Time runs down. The client asks to pay 50. The server moves the money and replies.',
  'But suppose the reply is lost. The client only sees silence. The request might just as well never have arrived.',
  'So it tries again, as it must. The server sees a perfectly good request, and pays a second time.',
  'The cure is a key. The client makes one up before its first try, and sends the same key every time.',
  'The server saves the key together with the payment. On the second try it finds the key, and sends back the saved reply.',
  'Choose what gets lost, with and without the key. In which case do you pay twice?',
], [slide('l', 'first try loses', 0, 2, 2, 1, (x) => ['nothing', 'request', 'reply'][x]), slide('k', 'key', 0, 1, 1, 1, yes)], (g, at, v) => {
  const end = at(5), lost = end ? v.l : at(1) > 0.4 ? 2 : 0, key = end ? v.k : at(3), C = 84, S = 300, retry = lost > 0, two = end ? 1 : at(2), paid1 = lost !== 1, again = retry && paid1 && key < 0.5, col = 'yellow';
  g.line([[C, 40], [C, 246]], { c: 'blue', w: 2, o: at(0) }); g.line([[S, 40], [S, 246]], { c: 'pink', w: 2, o: at(0) }); g.text('client', [C, 24], { c: 'blue', size: 14, bold: true, o: at(0) }); g.text('server', [S, 24], { c: 'pink', size: 14, bold: true, o: at(0) });
  const send = (a, b, y, t, s, die) => { if (t <= 0) return; const stop = die ? 0.55 : 1, p = mix([a, y], [b, y + 20], Math.min(t, 1) * stop); g.arrow([a, y], p, { c: die ? 'red' : 'ink', w: 2.5 }); if (die) cross(g, p[0], p[1], 7, { c: 'red', w: 3, o: during(t, 0.7, 1) }); g.text(s, [(a + b) / 2, y - 4 - (a > b ? 0 : 0)], { size: 13, c: die ? 'red' : 'ink', o: during(t, 0.2, 0.6) }); };
  const tag = key > 0.5 ? 'pay 50, key k7' : 'pay 50', t0 = end ? 1 : during(at(0), 0.1, 0.5), t1 = end ? 1 : during(at(0), 0.6, 1) * (at(1) > 0 ? 1 : 1);
  send(C, S, 52, t0, tag, lost === 1); if (paid1) { box(g, S + 10, 66, 82, 24, 'takes 50', { c: 'green', o: during(t0, 0.8, 1), fill: 0.4 }); if (key > 0) box(g, S + 10, 93, 82, 22, 'saves k7', { c: col, o: end ? key : during(at(4), 0, 0.4) * key, fill: 0.3 }); send(S, C, 104, lost === 2 && !end ? at(1) : t1, lost === 2 ? 'done' : 'done', lost === 2); }
  if (retry && two > 0) { g.text('no answer', [C - 8, 142], { size: 12, c: 'soft', align: 'right', o: two }); send(C, S, 158, end ? 1 : during(two, 0, 0.5), tag, false); const y = 172; if (again) box(g, S + 10, y, 82, 24, 'takes 50', { c: 'red', o: end || during(two, 0.5, 0.7) * (1 - during(at(3), 0, 0.5)), fill: 0.45 }); else box(g, S + 10, y, 82, 24, paid1 ? 'finds k7' : 'takes 50', { c: paid1 ? col : 'green', o: end || during(at(4), 0.5, 1), fill: 0.4 }); send(S, C, 210, end ? 1 : during(two, 0.6, 1), 'done', false); }
  const n = (paid1 ? 1 : 0) + (again && two > 0.6 ? 1 : 0) + (retry && !paid1 ? 1 : 0); g.text(`taken from the account: ${n * 50}`, [200, 274], { size: 16, bold: true, c: n > 1 ? 'red' : 'green', o: during(at(0), 0.7, 1) * (1 - during(at(3), 0, 0.4) + at(4)) });
});

const FOLD = [10, 4, 3, 2, 6, 1];
lesson(17, 'Which way does a pack fold?', [
  'A template receives a pack of numbers, however many there are. How should it combine them with a minus sign?',
  'A left fold starts at the left. It takes 4 from 10, then 3 from that, then 2. The answer is 1.',
  'A right fold starts at the other end, with 3 − 2. Then 4 − 1, and then 10 − 3. The answer is 7.',
  'The numbers never moved. Only the grouping did, and the tree leans the other way.',
  'With plus instead of minus, both trees give 19. When the grouping doesn’t matter, either fold will do.',
  'Change the length, the sign and the side. Is there a length where minus gives the same answer both ways?',
], [slide('n', 'numbers', 2, 6, 5), slide('s', 'sign', 0, 1, 0, 1, (x) => (x ? '+' : '−')), slide('d', 'fold', 0, 1, 0, 1, (x) => (x ? 'right' : 'left'))], (g, at, v) => {
  const end = at(5), n = end ? v.n : 4, plus = end ? v.s : at(4) > 0.5 ? 1 : 0, lean = end ? v.d : at(2) * (1 - Math.sin(Math.PI * at(3))) * (1 - during(at(4), 0, 0.4)), xs = FOLD.slice(0, n), w = 320 / n, X = (i) => 40 + (i + 0.5) * w, base = 214, up = 128 / (n - 1), op = (a, b) => (plus ? a + b : a - b), right = lean > 0.5;
  const LN = range(n - 1, (j) => ({ p: [(X(0) + X(j + 1)) / 2 + (X(j + 1) - X(0)) * 0.12, base - 20 - (j + 1) * up] })), RN = range(n - 1, (j) => ({ p: [(X(n - 1) + X(n - 2 - j)) / 2 - (X(n - 1) - X(n - 2 - j)) * 0.12, base - 20 - (j + 1) * up] }));
  let acc = right ? xs[n - 1] : xs[0]; const vals = range(n - 1, (j) => (acc = right ? op(xs[n - 2 - j], acc) : op(acc, xs[j + 1]))), grow = (j) => during(end || at(1), j / (n - 1), (j + 1) / (n - 1)), hide = !end && lean > 0 && lean < 1 ? Math.abs(2 * lean - 1) : 1;
  range(n - 1).forEach((j) => { const p = mix(LN[j].p, RN[j].p, lean), o = grow(j), leafL = j + 1, leafR = n - 2 - j, prevL = j ? LN[j - 1].p : [X(0), base], prevR = j ? RN[j - 1].p : [X(n - 1), base]; g.line([p, mix(prevL, prevR, lean)], { c: 'soft', w: 2, o }); g.line([p, [mix(X(leafL), X(leafR), lean), base]], { c: 'soft', w: 2, o }); });
  range(n - 1).forEach((j) => { const p = mix(LN[j].p, RN[j].p, lean), top = j === n - 2; g.node(minus(vals[j]), p, { r: 16, c: top ? 'yellow' : right ? 'pink' : 'green', o: grow(j) * Math.max(0.25, hide), size: 13 }); });
  xs.forEach((x, i) => { g.node(x, [X(i), base], { r: 17, c: 'blue', o: during(at(0), i / 8, i / 8 + 0.5), size: 15 }); if (i < n - 1) g.text(plus ? '+' : '−', [X(i) + w / 2, base], { size: 18, bold: true, o: at(0) * (1 - during(at(1), 0, 0.5)) }); });
  const s = plus ? ' + ' : ' − ', text = right ? xs.slice(0, -1).reduceRight((r, x, i) => (i === n - 2 ? `${x}${s}${r}` : `${x}${s}(${r})`), `${xs[n - 1]}`) : xs.slice(1).reduce((l, x, i) => (i ? `(${l})${s}${x}` : `${l}${s}${x}`), `${xs[0]}`);
  g.text(`${text} = ${minus(vals[n - 2])}`, [200, 258], { size: 15, bold: true, c: 'yellow', o: during(at(1), 0.8, 1) * hide }); g.text(right ? '(args - ...)'.replace('-', plus ? '+' : '-') : '(... - args)'.replace('-', plus ? '+' : '-'), [200, 283], { size: 13, mono: true, c: 'soft', o: Math.max(at(3), end) });});

lesson(20, 'Dividing without a divide instruction', [
  'Dividing by 3 and dropping the remainder makes a staircase. Each step is three numbers wide.',
  'A line of slope one third touches the corner of every step. Round it down, and you land on the staircase.',
  'Dividing is slow for a processor. Multiplying is quick, and dividing by 16 just drops 4 bits. So is a third some number over 16?',
  'Try 6 over 16. The line is a little too steep, and at 8 it reaches the next step too early.',
  'Use 32 parts instead, and 11 of them. The line is closer, and the first mistake comes much later.',
  'With 512 parts, 171 of them give the right answer for every number up to 255. So the assembly has a multiply and a shift.',
  'Choose a divisor and the number of bits dropped. How many are needed before no byte goes wrong?',
], [slide('d', 'divide by', 2, 12, 7), slide('k', 'bits dropped', 3, 12, 6)], (g, at, v) => {
  const end = at(6), d = end ? v.d : 3, k = end ? v.k : at(5) ? 9 : at(4) ? 5 : 4, m = Math.ceil(2 ** k / d), slope = m / 2 ** k, before = 1 / 3, s = end ? slope : at(5) ? mix(11 / 32, 171 / 512, at(5)) : at(4) ? mix(6 / 16, 11 / 32, at(4)) : at(3) ? mix(before, 6 / 16, at(3)) : before, N = 34, ym = Math.max(4, (N / d) * 1.12), first = range(256).find((x) => Math.floor((x * m) / 2 ** k) !== Math.floor(x / d)), line = at(1);
  g.panel([34, 18, 352, 190], [-0.5, N, -0.15, ym], () => {
    g.line([[0, 0], [N, 0]], { c: 'soft', w: 1.5 }); range(N).forEach((x) => { const y = Math.floor(x / d), o = during(at(0), x / 50, x / 50 + 0.3), got = Math.floor(x * s + 1e-9), off = got !== y && (at(3) || end); g.line([[x, y], [x + 1, y]], { c: 'blue', w: 3, o }); g.dot([x, y], { c: 'blue', r: 3.5, o }); if (off) { g.dot([x, got], { c: 'red', r: 5, o: end || at(3) }); g.line([[x, y], [x, got]], { c: 'red', w: 1.5, o: end || at(3) }); } });
    g.line([[0, 0], [N, N * s]], { c: 'yellow', w: 2.5, o: line, upto: line });
  });
  g.text('number', [386, 222], { c: 'soft', size: 12, align: 'right', o: at(0) }); g.text(`divided by ${d}, rounded down`, [40, 12], { c: 'blue', size: 12, align: 'left', o: at(0) });
  [0, 8, 16, 24, 32].forEach((x) => g.text(x, [34 + ((x + 0.5) / (N + 0.5)) * 352, 218], { c: 'soft', size: 12, o: x === 32 ? 0 : at(0) }));
  const f = Math.max(at(3), end); g.text(`x · ${m} / ${2 ** k}`, [200, 246], { size: 17, bold: true, c: 'yellow', o: f }); if (at(2) > 0 && f === 0) g.text('x · ? / 16', [200, 246], { size: 17, bold: true, c: 'yellow', o: at(2) });
  g.text(first === undefined ? 'right for every number up to 255' : `first wrong at ${first}`, [200, 274], { size: 15, bold: true, c: first === undefined ? 'green' : 'red', o: Math.max(during(at(3), 0.6, 1), end) });
});

export default L;
