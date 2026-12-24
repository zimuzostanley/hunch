// Chapter 4: main memory comes alive.
import { box, bx, cap, clamp, code, during, film, left, list, low, mark, mix, range, slide, words } from './lib.js';
const L = {}, lesson = film(L);

lesson(4, 'Banks, rows and refresh', [
  'DRAM keeps each bit as a little charge. It is arranged in rows and columns, and several such squares, called banks, work side by side.',
  'The charge leaks away. So the controller has to read each row and write it back, many times a second, for ever.',
  'To read, it first opens a row: the whole row is copied to the edge of its bank.',
  'The next read in that row is quick, because it is already open.',
  'A read in another row has to wait. The old row is closed, and the new one opened.',
  'But another bank keeps a row of its own open. Choose the reads and count the openings.',
], [slide('b', 'read 3 in bank', 0, 1, 0), slide('r', 'read 3 in row', 0, 5, 4)], (g, at, v, { hand }) => {
  const X = [30, 220], o = during(at(0), 0, 0.7), R = (b, r, c, f, q = 1) => g.rect(X[b], 40 + r * 24, 150, 21, { c, w: 0, fill: f, o: q });
  range(2).forEach((b) => { words(g, `bank ${b}`, X[b] + 75, 24, { o }); range(6).forEach((r) => { const s = !hand && at(1) > 0 && at(2) <= 0 ? clamp(1 - 0.7 * at(1) + (at(1) * 7 > r + 1 ? 0.7 * at(1) : 0)) : 1; range(8).forEach((c) => g.dot([X[b] + 12 + c * 18, 50 + r * 24], { c: (r * 3 + c * 5 + b) % 3 ? 'yellow' : 'faint', r: 4, o: o * s })); }); g.rect(X[b], 194, 150, 22, { c: 'soft', w: 1.5, fill: 0.08, o }); });
  words(g, 'open row', 200, 232, { size: 12, o }); if (!hand && at(1) > 0 && at(2) <= 0) range(2).forEach((b) => R(b, clamp(Math.floor(at(1) * 6), 0, 5), 'green', 0.35));
  const reads = hand ? [[0, 2, 1], [0, 2, 5], [v.b, v.r, 3]] : [[0, 2, 1], [0, 2, 5], [0, 4, 3]], k = hand ? 3 : at(4) > 0 ? 3 : at(3) > 0 ? 2 : at(2) > 0 ? 1 : 0; const open = [-1, -1]; let n = 0; reads.slice(0, k).forEach(([b, r]) => { if (open[b] !== r) { n++; open[b] = r; } });
  const T = hand ? 1 : at(k + 1); range(2).forEach((b) => { if (open[b] < 0) return; R(b, open[b], 'blue', 0.3); const y = k && reads[k - 1][0] === b && !(k === 2 && !hand) ? mix(40 + open[b] * 24, 195, T) : 195; g.rect(X[b], y, 150, 20, { c: 'blue', w: 2, fill: 0.35 }); }); if (k) { const [b, , c] = reads[k - 1]; g.dot([X[b] + 12 + c * 18, 205], { c: 'green', r: 6, o: during(T, 0.5, 1) }); }
  if (k) cap(g, hand ? `3 reads, ${n} openings` : ['', 'row 2 is opened', 'row 2 is open already', 'close row 2, open row 4'][k], 1, 'yellow', 262, 16);
});

const W = [[3, 12], [6, 15], [1, 11]];
lesson('4.1', 'The safe instant to read a bit', [
  'Bits come along a wire one after another, very fast. The receiver has to look while the bit is steady, not while it changes.',
  'It doesn\'t know when that is. So at every start it tries: known bits are sent, and each setting is tested.',
  'For one wire, settings 3 to 12 read everything right. That is its window.',
  'Every wire is a little different, and here all three share one setting. Only 6 to 11 suits them all.',
  'Take the middle, not the edge. When the phone gets warm the windows move, and the middle has room on both sides.',
  'Let the windows drift, and choose a setting that survives.',
], [slide('s', 'setting', 0, 17, 9), slide('d', 'drift', -4, 4, 0)], (g, at, v, { hand }) => {
  const X = (i) => 78 + i * 17, d = hand ? v.d : at(4) > 0 ? Math.round(2e6 * Math.sin(at(4) * Math.PI)) / 1e6 : 0;
  if (!hand && at(1) <= 0) { const p = range(41).map((i) => { const t = i / 5, k = Math.floor(t), a = [0, 1, 0, 0, 1, 1, 0, 1, 0][k], b = [0, 1, 0, 0, 1, 1, 0, 1, 0][k + 1] ?? 0, f = clamp((t - k - 0.7) / 0.3); return [40 + i * 8, 170 - 80 * mix(a, b, f)]; }); g.line(p, { c: 'blue', w: 3, upto: at(0) }); range(8).forEach((i) => { const x = 40 + (i + 0.35) * 40; g.line([[x, 76], [x, 184]], { c: 'green', w: 1.5, dash: true, o: during(at(0), i / 9, i / 9 + 0.2) }); }); cap(g, 'look where the line is flat', at(0), 'green', 220); return; }
  range(18).forEach((i) => code(g, String(i % 10), X(i), 50, { size: 12, o: hand ? 1 : at(1) })); words(g, 'setting', 60, 50, { align: 'right', size: 13, o: hand ? 1 : at(1) });
  W.forEach(([a, b], w) => { const o = w ? (hand ? 1 : at(3)) : 1; words(g, `wire ${w}`, 60, 88 + w * 38, { align: 'right', o }); range(18).forEach((i) => { const ok = i >= a + d && i <= b + d, t = w || hand || at(2) > 0 ? 1 : during(at(1), i / 20, i / 20 + 0.1); g.rect(X(i) - 7, 76 + w * 38, 14, 24, { c: ok ? 'green' : 'red', w: 0, fill: ok ? 0.7 : 0.25, o: o * t }); }); });
  if (!hand && at(2) > 0 && at(3) <= 0) { g.line([[X(3) - 8, 106], [X(3) - 8, 114], [X(3) - 8 + (X(12) - X(3) + 16) * at(2), 114]], { c: 'yellow', w: 2 }); words(g, 'its window', X(7.5), 130, { c: 'yellow', o: at(2) }); }
  if (at(3) > 0 && !hand) { g.rect(X(6) - 9, 70, (X(11) - X(6) + 18) * at(3), 112, { c: 'yellow', w: 2, fill: 0.08 }); words(g, 'all three: 6 to 11', X(8.5), 200, { c: 'yellow', o: at(3) }); } if (hand || at(4) > 0) { const s = hand ? v.s : 8.5, m = Math.min(...W.map(([a, b]) => Math.min(s - a - d, b + d - s))); g.line([[X(s), 62], [X(s), 188]], { c: 'ink', w: 3 }); if (hand) cap(g, m < 0 ? 'at least one wire reads wrong bits' : `all right, with room for ${Math.round(m)} more`, 1, m < 0 ? 'red' : 'green', 226, 17); }
});

lesson('4.2', 'Moving a loader into main memory', [
  'DRAM works. A loader that has run in SRAM can now copy itself there, where there is room.',
  'Its first byte goes from 0x100000 to 0x80000000. Everything else moves by the same distance.',
  'A branch in the code says "0x400 bytes further on". That is still true after the move.',
  'But a stored address says "0x100800", in full. After the copy it still points to the old place, in SRAM.',
  'So the loader goes through a list of such places and adds the distance to each.',
  'Choose where it goes, and compare the two kinds.',
], [slide('b', 'higher by', 0, 7, 3, 1, (i) => `${i * 16} MiB`), slide('f', 'corrected', 0, 1, 0, 1, (i) => ['no', 'yes'][i])], (g, at, v, { hand }) => {
  const nw = hand ? 0x80000000 + v.b * 0x1000000 : 0x80000000, o = during(at(0), 0, 0.5), t = hand ? 1 : during(at(0), 0.4, 1), draw = (x, q, base, c) => { g.rect(x, 50, 130, 180, { c, w: 2, fill: 0.12, o: q }); bx(g, 'branch: +0x400', x + 8, 66, 114, 28, 'green', q, 13); bx(g, 'routine', x + 8, 128, 114, 26, 'green', q, 13); bx(g, 'table', x + 8, 192, 114, 28, 'yellow', q, 13); code(g, low(base), x + 65, 38, { size: 13, o: q * (at(1) > 0 ? 1 : 0.4) }); };
  words(g, 'SRAM', 95, 18, { o }); words(g, 'DRAM', 305, 18, { o }); draw(30, o, 0x100000, 'soft'); draw(mix(30, 240, t), t, nw, 'blue');
  if (!hand && at(1) > 0 && at(2) <= 0) g.arrow([162, 120], [238, 120], { c: 'yellow', upto: at(1) }); const b = hand ? 1 : at(2); if (b > 0) { g.arrow([380, 82], [380, 140], { c: 'green', w: 2, upto: b }); g.arrow([20, 82], [20, 140], { c: 'green', w: 2, upto: b }); }
  const s = hand ? 1 : at(3); if (s > 0) { const fix = hand ? v.f : at(4), p = low(Math.round(fix > 0.5 ? nw + 0x800 : 0x100800)); box(g, p, 248, 162, 114, 26, { size: 13, c: fix > 0.5 ? 'green' : 'red', o: s }); if (fix > 0.5) g.arrow([372, 176], [366, 204], { c: 'green', w: 2 }); else g.arrow([246, 175], [mix(246, 162, s), mix(175, 206, s)], { c: 'red', w: 2 }); if (at(4) > 0 && !hand) code(g, `0x100800 + 0x7ff00000 = 0x80000800`, 200, 256, { size: 14, c: 'yellow', o: at(4) }); else words(g, fix > 0.5 ? 'the pointer leads into the copy' : 'the pointer still leads to the old table', 200, 256, { c: fix > 0.5 ? 'green' : 'red', size: 15, o: s }); }
});

const ST = ['controller answered', 'link up', '32 blocks read', 'image accepted', 'next program entered', 'memory trained', 'loader copied'];
lesson('4.3', 'The last thing the board proved', [
  'A board prints a line after each step. Then it goes silent. What do you know?',
  'The last line was printed when its step had finished. So that step worked, and all that it needed.',
  'The step after it is where to look first. It began, or never began: you can\'t tell yet.',
  'Read each line narrowly. "32 blocks read" does not say they were the right blocks. "Trained" does not say with how much room.',
  'And the printing can fail by itself. Two starts that differ in one thing tell you more than one long guess.',
  'Move the point of silence, and see what is known.',
], [slide('k', 'last line', 1, 7, 3)], (g, at, v, { hand }) => {
  const k = hand ? v.k : 5; ST.forEach((s, i) => { const o = i < k ? during(at(0), i / 7, i / 7 + 0.3) : 0, y = 34 + i * 30; code(g, `[${String([4, 9, 21, 26, 28, 61, 74][i]).padStart(3)}] ${s}`, 24, y, { ...left, size: 15, o }); if (i < k && (hand || at(1) > 0)) mark(g, true, 300, y, hand ? 1 : during(at(1), (k - i) / 8, (k - i) / 8 + 0.3)); if (i === k && (hand || at(2) > 0)) { const q = hand ? 1 : at(2); g.rect(16, y - 13, 360, 26, { c: 'red', w: 1.5, fill: 0.15, o: q }); words(g, `look here first: ${s}?`, 28, y, { ...left, c: 'red', o: q }); } });
  if (!hand && at(3) > 0 && at(4) <= 0) { g.rect(73, 82, 136 * at(3), 24, { c: 'yellow', w: 2, fill: 0.12 }); words(g, 'the right ones?', 352, 94, { size: 12, c: 'yellow', align: 'center', o: at(3) }); } if (!hand && at(4) > 0) { words(g, 'cold start: silent here', 110, 256, { c: 'red', o: at(4) }); words(g, 'warm start: goes on', 290, 256, { c: 'green', o: during(at(4), 0.4, 1) }); } if (hand) cap(g, k === 7 ? 'all steps done: look after the copy' : `${k} steps proved`, 1, 'green', 262, 16);
});
export default L;
