// Chapter 5: bytes in memory.
import { bend, bitRow, bits, box, brace, chr, clamp, code, dump, during, film, hh, hop, left, low, minus, mix, range, raw, right, slide, tint, txt, words } from './lib.js';
const L = {}, lesson = film(L), le = (b) => b.reduceRight((a, x) => a * 256 + x, 0);

lesson(5, 'Memory is numbered bytes', [
  'Memory is one long row of boxes. Each holds one byte, and each has a number of its own: its address.',
  'A uint32_t needs four bytes, so it takes four boxes in a row.',
  'Its address is the lowest of the four, 0x1004. The others are 1, 2 and 3 further on.',
  'So its last byte is at 0x1007, and the next value can start at 0x1008.',
  ['Nothing in memory says what the bytes mean. These four are a number, or four letters, or a colour. The code that reads them decides.', 4],
  'Processors fetch memory in cache lines of 64 bytes. Zoom out: every line starts at a multiple of 0x40.',
  'Move a value and change its size. When does it lie across two lines?',
], [slide('a', 'address', 0x1000, 0x1070, 0x103c, 1, (n) => low(n)), slide('n', 'size', 1, 32, 8, 1, (n) => `${n} byte${n > 1 ? 's' : ''}`)], (g, at, v, { on, end, hand }) => {
  const o = 1 - on(5), B = [0x2a, 0, 0, 7, 0x68, 0x65, 0x6c, 0x6c, 0x90, 0x1f, 0x00, 0x00], w = 30, x0 = 20;
  if (o > 0) { B.forEach((b, i) => { const t = o * during(at(0), i / 16, i / 16 + 0.25), h = i > 3 && i < 8 ? at(1) : 0; box(g, hh(b), x0 + i * w, 90, w - 3, 36, { size: 15, c: h > 0.5 ? 'blue' : 'soft', fill: 0.15 + 0.3 * h, o: t }); code(g, raw(0x1000 + i), x0 + i * w + w / 2 - 1, 142 + (i % 2) * 15, { size: 11, c: i === 4 && at(2) > 0.5 ? 'yellow' : 'soft', bold: i === 4 && at(2) > 0.5, o: t }); });
    brace(g, x0 + 4 * w, x0 + 8 * w - 3, 82, 'one value, 4 bytes', { up: true, c: 'blue', o: o * at(1) * (1 - at(4)) }); [0, 1, 2, 3].forEach((i) => code(g, `+${i}`, x0 + (4 + i) * w + w / 2 - 1, 180, { size: 14, c: 'yellow', o: o * during(at(2), i / 6, i / 6 + 0.4) * (1 - at(4)) })); const e = o * at(3) * (1 - at(4)); g.line([[x0 + 8 * w - 1.5, 70], [x0 + 8 * w - 1.5, 200]], { c: 'red', w: 2, dash: true, o: e }); code(g, '0x1004 + 4 = 0x1008', 200, 226, { size: 17, bold: true, c: 'red', o: e });
    const m = o * at(4), t = at(4); [['as a uint32_t', '1819043176', 0], ['as characters', 'hell', 0.25]].forEach(([a, b, d], i) => { const q = o * during(t, d, d + 0.3); words(g, a, 90, 196 + i * 28, { ...left, size: 14, o: q }); code(g, b, 230, 196 + i * 28, { ...left, size: 16, c: 'yellow', o: q }); }); words(g, 'as a colour', 90, 252, { ...left, size: 14, o: o * during(t, 0.5, 0.8) }); g.rect(230, 243, 60, 20, { c: 'rgb(104,101,108)', fill: 1, w: 0, o: o * during(t, 0.5, 0.8) }); brace(g, x0 + 4 * w, x0 + 8 * w - 3, 82, '', { up: true, c: 'yellow', o: m }); }
  const z = on(5); if (z > 0) { const a = hand ? v.a : 0x103c, n = hand ? v.n : 8, t = at(5), X = (k) => 24 + ((k - 0x1000) % 64) * 5.5, Y = (k) => 70 + (Math.floor((k - 0x1000) / 64)) * 60; range(3).forEach((r) => { const q = z * during(t, r / 5, r / 5 + 0.4); g.rect(24, Y(0x1000 + r * 64), 64 * 5.5, 30, { c: 'soft', w: 1.5, fill: 0.1, o: q }); range(7).forEach((i) => g.line([[24 + (i + 1) * 44, Y(0x1000 + r * 64)], [24 + (i + 1) * 44, Y(0x1000 + r * 64) + 30]], { c: 'faint', w: 1, o: q })); code(g, low(0x1000 + r * 64), 24, Y(0x1000 + r * 64) - 11, { ...left, size: 13, c: 'soft', o: q }); });
    const lines = new Set(); range(n).forEach((i) => { const k = a + i; if (k >= 0x10c0) return; lines.add((k - 0x1000) >> 6); g.rect(X(k), Y(k), 5, 30, { c: 'yellow', w: 0, fill: 0.85, o: z * during(hand ? end : t, hand ? i / 40 : 0.6 + i / 40, 0.2 + (hand ? i / 40 : 0.6 + i / 40)) }); }); words(g, `${n} byte${n > 1 ? 's' : ''} at ${low(a)}: ${lines.size === 1 ? 'one line' : 'two lines'}`, 200, 262, { size: 17, c: lines.size > 1 ? 'red' : 'green', o: z * during(t, 0.8, 1) }); }
});

lesson('5.1', 'The bytes turn round, the digits do not', [
  'The number 0x12345678 takes four bytes. Cut it into pairs of digits: `12`, `34`, `56`, `78`.',
  'The `12` is the big end: it is worth the most. The `78` is the little end.',
  'Big endian puts the big end at the lowest address. Memory then reads like the number. Network protocols do this.',
  ['Little endian puts the little end first, as x86-64 does, and AArch64 in every phone. Memory holds `78 56 34 12`.', 4],
  'The pairs change places, but no pair is ever turned round inside. `87 65 43 21` is the usual mistake.',
  'Why do it? The lowest byte is always at offset 0. A small number reads the same through 1, 2, 4 or 8 bytes.',
  ['A string is already a row of single bytes, so nothing turns. Only a number wider than one byte is affected.', 4],
  'Choose a number and a width, and say the bytes in memory order before you look.',
], [slide('n', 'number', 0, 0xffffff, 0x51f90, 1, (n) => raw(n)), slide('k', 'bytes', 1, 4, 4)], (g, at, v, { on, end, hand }) => {
  const P = ['12', '34', '56', '78'], C = ['red', 'yellow', 'green', 'blue'], w = 62, x0 = 76, o = 1 - on(5);
  if (o > 0) { const cut = at(0), swap = at(3), X = (i) => x0 + i * w + (i - 1.5) * 4 * cut; words(g, 'the number', 200, 34, { o }); P.forEach((p, i) => box(g, p, X(i), 48, w - 4, 44, { size: 24, c: C[i], o })); words(g, 'big end', X(0) + 28, 106, { c: 'red', o: o * during(at(1), 0, 0.4) }); words(g, 'little end', X(3) + 28, 106, { c: 'blue', o: o * during(at(1), 0.4, 0.8) });
    const b = at(2); P.forEach((p, i) => { const to = mix(i, 3 - i, swap), q = during(b, i / 8, i / 8 + 0.6); box(g, p, X(i) + (X(3 - i) - X(i)) * swap, mix(48, 180, q) - 34 * Math.sin(Math.PI * swap) * (i < 2 ? 1 : 0.3), w - 4, 44, { size: 24, c: C[i], o: o * during(b, 0, 0.1) }); void to; }); [0, 1, 2, 3].forEach((i) => code(g, `+${i}`, X(i) + 29, 236, { size: 14, c: 'soft', o: o * during(b, 0.5, 1) })); words(g, swap > 0.5 ? 'memory, little endian' : 'memory, big endian', 200, 152, { size: 14, o: o * during(b, 0.5, 1) * (swap > 0 && swap < 1 ? 0 : 1) });
    const m = o * at(4); code(g, '87 65 43 21', 200, 270, { size: 17, c: 'red', o: m }); g.line([[136, 270], [136 + 128 * during(at(4), 0.4, 1), 270]], { c: 'red', w: 3, o: m }); }
  const s = on(5, 6); if (s > 0) { const t = at(5); words(g, 'the number 42 at 0x1000', 200, 40, { size: 15, o: s }); range(8).forEach((i) => box(g, i ? '00' : '2a', 40 + i * 40, 60, 36, 36, { size: 16, c: i ? 'soft' : 'blue', o: s })); [1, 2, 4, 8].forEach((k, j) => { const q = s * during(t, j / 5, j / 5 + 0.35), y = 122 + j * 34; g.line([[40, y], [40 + k * 40 - 4, y]], { c: 'yellow', w: 4, o: q }); code(g, `0x${'0'.repeat(2 * k - 2)}2a`, 372, y + 15, { ...right, size: 14, o: q }); words(g, `${k} byte${k > 1 ? 's' : ''}: 42`, 40, y + 15, { ...left, o: q }); }); }
  const z = on(6, 7) * (1 - end); if (z > 0) { const t = at(6); code(g, '"boot"', 100, 60, { size: 20, bold: true, o: z }); txt('boot').forEach((c, i) => { const x = 170 + i * 48; box(g, hh(c), x, 90, 44, 40, { size: 18, c: 'green', o: z * during(t, i / 10, i / 10 + 0.3) }); code(g, chr(c), x + 22, 60, { size: 18, c: 'green', o: z }); }); code(g, '0x0050', 100, 190, { size: 20, bold: true, o: z }); ['00', '50'].forEach((p, i) => box(g, p, mix(170 + i * 48, 170 + (1 - i) * 48, during(t, 0.5, 0.95)), 170 - 26 * Math.sin(Math.PI * during(t, 0.5, 0.95)) * (i ? 1 : -1), 44, 40, { size: 18, c: 'blue', o: z })); words(g, 'text: as it stands', 290, 148, { c: 'green', o: z * during(t, 0.3, 0.5) }); words(g, 'uint16_t 80: turned', 290, 232, { c: 'blue', o: z * during(t, 0.8, 1) }); }
  if (hand) { const k = v.k, n = v.n % 256 ** k, h = hh(n, 2 * k).match(/../g); words(g, `${low(n, 2 * k)} as ${k} byte${k > 1 ? 's' : ''}`, 200, 40, { size: 17, o: end }); h.forEach((p, i) => { const x = 200 - k * 30 + i * 60; box(g, p, x, 66, 56, 42, { size: 22, c: C[i + 4 - k], o: end }); box(g, h[k - 1 - i], x, 176, 56, 42, { size: 22, c: C[3 - i], o: end }); g.line([[x + 28, 112], [200 - k * 30 + (k - 1 - i) * 60 + 28, 172]], { c: C[i + 4 - k], w: 2, o: 0.6 * end }); code(g, `+${i}`, x + 28, 234, { size: 13, c: 'soft', o: end }); }); words(g, 'memory, little endian', 200, 262, { size: 14, o: end }); }
});

const FILE = [...txt('PACK'), 2, 0, 0x90, 0x1f, 0, 0, 0x2c, 1, 0, 0, ...txt('Hi'), 0x0a, ...txt('boot.im')];
lesson('5.2', 'Reading an xxd dump', [
  'A small file of 24 bytes, as `xxd -c 8` prints it: 8 bytes to a row.',
  'On the left is the offset of the first byte of the row, in hex. Each row here is 8 further on.',
  'In the middle are the bytes in file order. The pairs are only there to help the eye.',
  'On the right are the same bytes as characters. What cannot be printed is a dot, such as the `0a` that ends a line.',
  ['Which byte is at 0x0b? Row 08, then along it: 8, 9, a, b.', 4],
  'A uint32_t at 0x0a is the four bytes from there: `2c 01 00 00`. Little endian, so 0x12c, which is 300.',
  ['Left alone, xxd puts 16 bytes in a row. Then an offset splits by itself: 0x1b is row 10, place b.', 4],
  'Slide the offset and the width. Find the row, then the place, then turn the bytes round.',
], [slide('i', 'offset', 0, 23, 6, 1, (n) => low(n, 2)), slide('k', 'bytes', 0, 2, 1, 1, (k) => `${2 ** k}`)], (g, at, v, { on, end, hand }) => {
  const o = 1 - on(6, 7) * (1 - end), k = hand ? 2 ** v.k : 4, i0 = hand ? v.i : 10, step = at(4) * 4, find = (i) => { if (hand) return i >= i0 && i < i0 + k ? 'yellow' : null; if (at(5) > 0) return i >= 10 && i < 10 + 4 * at(5) ? 'yellow' : null; if (at(4) > 0) return i === 8 + Math.min(3, Math.floor(step)) ? 'yellow' : null; return null; };
  if (o > 0) { const d = dump(g, FILE, 32, 84, { size: 14, gap: 34, hi: find, o, row: (r) => during(at(0), r / 4, r / 4 + 0.4), labels: at(1) > 0.4 && at(2) === 0 ? 'yellow' : 'soft', texts: 1 }), f = o * (1 - on(4)); g.line([[32, 176], [32 + 8 * d.cw, 176]], { c: 'yellow', w: 3, o: f * at(1), upto: at(1) }); words(g, 'offset', 66, 192, { c: 'yellow', o: f * at(1) }); g.line([[116, 176], [116 + 20 * d.cw, 176]], { c: 'ink', w: 3, o: f * at(2), upto: at(2) }); words(g, 'bytes, as in the file', 200, 192, { c: 'ink', o: f * at(2) }); g.line([[d.end, 176], [d.end + 8 * d.cw, 176]], { c: 'green', w: 3, o: f * at(3), upto: at(3) }); words(g, 'the same, as text', d.end + 22, 212, { c: 'green', o: f * at(3) });
    if (at(4) > 0 && !hand) { const n = Math.min(3, Math.floor(step)); if (at(5) === 0) { [8, 9, 10, 11].forEach((x, j) => code(g, x.toString(16), d.X(x), d.Y(8) - 17, { size: 13, c: 'yellow', o: o * (j <= n ? 1 : 0) })); } code(g, `0x08 + ${n} = ${low(8 + n, 2)}`, 200, 216, { size: 17, c: 'yellow', o: o * at(4) * (1 - at(5)) }); code(g, '2c 01 00 00  →  0x0000012c = 300', 200, 216, { size: 16, c: 'yellow', o: o * at(5) }); }
    if (hand) { const s = FILE.slice(i0, i0 + k); code(g, `row ${hh(i0 & ~7, 2)}, place ${i0 & 7}`, 200, 200, { size: 16, o: end }); code(g, s.length < k ? 'runs off the end of the file' : `${s.map((x) => hh(x)).join(' ')}  →  ${low(le(s))} = ${le(s)}`, 200, 234, { size: 16, bold: true, c: s.length < k ? 'red' : 'yellow', o: end }); } }
  const z = on(6, 7) * (1 - end); if (z > 0) { const t = at(6), X = (j) => 92 + j * 17 + (j >> 1) * 3; range(16).forEach((j) => code(g, j.toString(16), X(j) + 8, 70, { size: 12, c: j === 11 && t > 0.6 ? 'yellow' : 'soft', bold: j === 11 && t > 0.6, o: z })); [0, 1, 2].forEach((r) => { code(g, `${hh(r * 16)}:`, 80, 100 + r * 32, { ...right, size: 14, c: r === 1 && t > 0.35 ? 'yellow' : 'soft', o: z }); range(16).forEach((j) => g.rect(X(j), 88 + r * 32, 16, 24, { c: r === 1 && j === 11 && t > 0.6 ? 'yellow' : 'soft', w: 1, fill: r === 1 && j === 11 && t > 0.6 ? 0.8 : 0.12, o: z * during(t, 0, 0.3) })); }); code(g, '0x1b', 90, 230, { size: 26, bold: true, o: z }); words(g, 'row 10, place b: the 12th byte', 270, 230, { size: 15, c: 'yellow', o: z * during(t, 0.6, 1) }); }
});

lesson('5.3', 'One file, five ways to print it', [
  'Eight bytes at the start of a program. With groups of one, `xxd -g 1` shows them in file order.',
  '`hexdump` takes two at a time and prints each pair as a little-endian number. So every pair comes out turned: 457f.',
  '`xxd -e` and `od -t x4` do it in fours. The first number is 464c457f.',
  'In gdb `x/gx` takes all eight as one number. The byte with the lowest address is now at the far right.',
  'The file never changed. A number is printed big end first, as people write it, and the big end is at the higher address.',
  'To get the file back, turn each group round inside, and leave the groups where they are.',
  'Choose the group, pick one byte, and follow it.',
], [slide('s', 'group', 0, 3, 1, 1, (s) => `${2 ** s}`), slide('i', 'offset', 0, 7, 2)], (g, at, v, { on, end, hand }) => {
  const B = [0x7f, 0x45, 0x4c, 0x46, 2, 1, 1, 0], pos = (i, s) => { const k = 2 ** s; return k * Math.floor(i / k) + (k - 1 - (i % k)); }, stages = [[0, 1], [1, at(1)], [2, at(2)], [3, at(3)], [2, during(at(5), 0, 0.3)], [0, during(at(5), 0.5, 1)]], gx = (p, s) => 32 + p * 38 + Math.floor(p / 2 ** s) * 6;
  const X = (i) => { if (hand) return gx(pos(i, v.s), v.s); let x = gx(pos(i, 0), 0); for (const [s, t] of stages.slice(1)) x = mix(x, gx(pos(i, s), s), t); return x; }, moving = hand ? 0 : Math.max(...stages.slice(1).map(([, t]) => Math.sin(Math.PI * t)));
  B.forEach((b, i) => { const me = hand ? i === v.i : i === 0; const t = during(at(0), i / 12, i / 12 + 0.3); code(g, `+${i}`, 32 + i * 44 + 16, 58, { size: 13, c: me ? 'yellow' : 'soft', o: t }); box(g, hh(b), 32 + i * 44, 70, 32, 32, { size: 16, c: me ? 'yellow' : 'soft', o: t }); g.line([[32 + i * 44 + 16, 106], [X(i) + 17, 164]], { c: me ? 'yellow' : 'faint', w: me ? 2.5 : 1.2, o: t }); box(g, hh(b), X(i), 168, 34, 36, { size: 18, c: me ? 'yellow' : i % 2 ? 'blue' : 'green', fill: 0.3, o: t }); }); void moving;
  words(g, 'in the file', 200, 34, { size: 14, o: at(0) }); const names = ['xxd -g 1', 'hexdump, od -t x2', 'xxd -e, od -t x4', 'gdb x/gx'], now = hand ? v.s : at(5) > 0.5 ? 0 : at(5) > 0 ? 2 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0; code(g, names[now], 200, 236, { size: 17, bold: true, c: 'blue', o: at(0) });
  words(g, 'big end first in every group', 200, 266, { size: 14, c: 'yellow', o: on(4, 5) }); if (at(4) > 0 && at(5) === 0) g.arrow([350, 216], [350 - 300 * at(4), 216], { c: 'yellow', w: 2, o: on(4, 5) }); if (hand) words(g, `byte ${v.i} is ${pos(v.i, v.s) === v.i ? 'in its own place' : `printed in place ${pos(v.i, v.s)}`}`, 200, 266, { size: 14, c: 'yellow', o: end });
});

lesson('5.4', 'The ASCII table is made of hex', [
  'ASCII fits in a small table. The first hex digit gives the row, and the second gives the column.',
  'Row 3 has the digits, each in the column with its own number. So 7 is 0x37.',
  'Capitals start in row 4, column 1. A is letter 1, so 0x41. K is letter 11, so 0x4b. P is letter 16, so 0x50.',
  ['Small letters are two rows straight below: k is 0x6b. Two rows are 0x20, a single bit. That bit is the case.', 4],
  'So bytes between `61` and `7a` in a dump are probably words. `20` is the space.',
  ['And a register that holds 0x6c6c6568 holds text. Lowest byte first: `68 65 6c 6c`.', 5],
  'Slide the code and switch the 0x20 bit. Which characters change into something you would not guess?',
], [slide('c', 'code', 0x40, 0x5f, 0x4b, 1, (n) => low(n)), slide('b', 'bit 0x20', 0, 1, 0, 1, (b) => (b ? 'on' : 'off'))], (g, at, v, { on, end, hand }) => {
  const cw = 21, x0 = 44, y0 = 58, rh = 28, P = (c) => [x0 + (c & 15) * cw + cw / 2, y0 + ((c >> 4) - 2) * rh + rh / 2], lit = new Map(), t3 = at(3), word = txt('hell');
  if (at(1) > 0 && at(2) === 0) lit.set(0x37, 'yellow'); if (at(2) > 0 && at(3) === 0) { lit.set(0x41, 'blue'); if (at(2) > 0.4) lit.set(0x4b, 'yellow'); if (at(2) > 0.7) lit.set(0x50, 'green'); } if (at(3) > 0 && at(4) === 0) { lit.set(0x4b, 'yellow'); if (t3 > 0.6) lit.set(0x6b, 'yellow'); } const row = (r) => (at(1) > 0 && at(2) === 0 ? r === 3 : at(4) > 0 && at(5) === 0 && !hand ? r > 5 : false);
  if (hand) lit.set(v.c | (v.b ? 0x20 : 0), 'yellow'); if (at(5) > 0 && !hand) word.forEach((c, i) => { if (at(5) > i * 0.22) lit.set(c, 'yellow'); });
  range(16).forEach((j) => code(g, j.toString(16), x0 + j * cw + cw / 2, 44, { size: 13, c: 'soft', o: during(at(0), 0.3, 0.8) })); range(6).forEach((r) => { code(g, r + 2, 30, y0 + r * rh + rh / 2, { size: 13, c: row(r + 2) ? 'yellow' : 'soft', o: during(at(0), 0, 0.4) }); if (row(r + 2)) g.rect(x0, y0 + r * rh, 16 * cw, rh, { c: 'yellow', w: 0, fill: 0.14, o: Math.max(at(1) < 1 ? at(1) : 1, 0.01) * (at(4) > 0 ? at(4) : 1) }); });
  range(94, (i) => i + 0x21).forEach((c) => { const [x, y] = P(c), l = lit.get(c), i = c - 0x21, a = during(at(0), 0.1 + i / 130, 0.25 + i / 130); if (l) g.rect(x - cw / 2 + 1, y - rh / 2 + 1, cw - 2, rh - 2, { c: l, w: 1.5, fill: 0.35 }); code(g, String.fromCharCode(c), x, y, { size: 15, bold: Boolean(l), c: l ? 'ink' : /[A-Z]/.test(String.fromCharCode(c)) ? 'blue' : /[a-z]/.test(String.fromCharCode(c)) ? 'green' : /\d/.test(String.fromCharCode(c)) ? 'yellow' : 'soft', o: a }); }); const sp = P(0x20); words(g, 'sp', sp[0], sp[1], { size: 11, o: at(0) });
  if (t3 > 0 && at(4) === 0) g.arrow([P(0x4b)[0], P(0x4b)[1] + 12], [P(0x6b)[0], P(0x6b)[1] - 12], { c: 'yellow', w: 3, upto: t3 });
  const say = (s, o, c = 'yellow') => code(g, s, 200, 256, { size: 17, bold: true, c, o }); say('7 = 0x37', on(1, 2) * during(at(1), 0.3, 1)); say('A 0x41   K 0x4b   P 0x50', on(2, 3) * during(at(2), 0.3, 1)); say('0x4b + 0x20 = 0x6b', on(3, 4) * during(t3, 0.4, 1)); say('0x20 is a space', on(4, 5) * at(4)); if (at(5) > 0 && !hand) { const n = Math.min(4, Math.floor(at(5) * 5)); say(`0x6c6c6568  →  ${'hell'.slice(0, n).padEnd(4, '·')}`, on(5, 6)); } if (hand) { const c = v.c | (v.b ? 0x20 : 0); say(`${low(c)}  ${bits(c, 8)}  ${c === 0x7f ? 'delete' : c === 0x20 ? 'space' : chr(c)}`, end); }
});

const CH = [['A', 0x41], ['~', 0x7e], ['é', 0xe9], ['ß', 0xdf], ['Ω', 0x3a9], ['ж', 0x436], ['€', 0x20ac], ['→', 0x2192], ['中', 0x4e2d], ['𝄞', 0x1d11e], ['😀', 0x1f600]], HEAD = ['0', '110', '1110', '11110'];
const utf = (c) => [...new TextEncoder().encode(String.fromCodePoint(c))];
const pieces = (c) => { const b = utf(c), n = b.length; return b.map((x, i) => { const h = i ? '10' : HEAD[n - 1]; return [h, bits(x, 8).slice(h.length)]; }); };
lesson('5.5', 'UTF-8: bits with labels on', [
  'The euro sign is character number 0x20ac. That is 16 bits, too many for one byte.',
  'Cut the bits from the right into sixes. Three pieces: 0010, then 000010, then 101100.',
  ['Each piece becomes a byte with a label in front. 1110 says three bytes start here. 10 says this one continues.', 4],
  'So the bytes are `e2 82 ac`. Any program can tell a first byte from a later one, wherever it lands.',
  'Shorter and longer forms work the same way. The number of ones before the first 0 is the number of bytes. ASCII keeps its single byte.',
  'To decode, drop the labels and join the rest: 0010 0000 1010 1100 is 0x20ac again.',
  'Step through some characters. When does a byte get added?',
], [slide('i', 'character', 0, 10, 5, 1, (i) => CH[i][1].toString(16))], (g, at, v, { on, end, hand }) => {
  const o = 1 - on(4, 5) * (1 - end), c = hand ? CH[v.i][1] : 0x20ac, ps = pieces(c), n = ps.length, cw = n > 3 ? 10.4 : 12.6, lab = hand ? 1 : at(5) > 0 ? 1 - at(5) : at(2), cut = hand ? 1 : at(5) > 0 ? 1 - during(at(5), 0.5, 1) : at(1), cols = ['red', 'yellow', 'green', 'blue'];
  if (o > 0) { code(g, `U+${c.toString(16).toUpperCase().padStart(4, '0')}`, 200, 40, { size: 20, bold: true, o }); const total = ps.reduce((s, p) => s + p[1].length, 0), W8 = 8 * cw + 12; let k = 0; ps.forEach(([h, d], i) => { const bx = 200 - (n * W8) / 2 + i * W8, y = 120; if (lab > 0) g.rect(bx + 1, y - 20, W8 - 4, 40, { c: cols[i], w: 1.5, fill: 0.12, o: o * lab }); [...h].forEach((b, j) => code(g, b, bx + 5 + (j + 0.5) * cw, y - 12 * (1 - lab), { size: 16, bold: true, c: cols[i], o: o * lab })); [...d].forEach((b, j) => { const flat = 200 - (total * cw) / 2 + (k + 0.5) * cw, split = bx + 5 + (h.length + j + 0.5) * cw; k++; code(g, b, mix(flat, split, cut), y, { size: 16, c: cut > 0.5 ? cols[i] : 'ink', o: o * during(at(0), 0.3, 0.8) }); }); const by = hand ? end : at(5) > 0 ? 1 - at(5) : at(3); code(g, hh(utf(c)[i]), bx + W8 / 2, 178, { size: 24, bold: true, c: cols[i], o: o * during(by, i / 6, i / 6 + 0.5) }); });
    words(g, 'label', 200 - (n * W8) / 2 + 24, 88, { c: 'red', o: o * on(2, 3) * during(at(2), 0.5, 1) }); code(g, '0010 0000 1010 1100', 200, 178, { size: 17, bold: true, c: 'yellow', o: o * on(5, 6) * (1 - end) * during(at(5), 0.6, 1) }); if (hand) words(g, `${n} byte${n > 1 ? 's' : ''}, ${total} bits of character`, 200, 230, { size: 16, c: 'yellow', o: end }); else words(g, '16 bits', 200, 160, { o: on(0, 1) * during(at(0), 0.6, 1) }); }
  const z = on(4, 5) * (1 - end); if (z > 0) [['0xxxxxxx', '7', 'up to 7f'], ['110xxxxx 10xxxxxx', '11', 'up to 7ff'], ['1110xxxx 10xxxxxx 10xxxxxx', '16', 'up to ffff'], ['11110xxx 10xxxxxx 10xxxxxx 10xxxxxx', '21', 'up to 10ffff']].forEach(([s, b, u], i) => { const q = z * during(at(4), i / 5, i / 5 + 0.35), y = 60 + i * 54; code(g, s, 24, y, { ...left, size: 14.5, bold: true, c: cols[i], o: q }); words(g, `${b} bits, ${u}`, 24, y + 20, { ...left, o: q }); });
});

const ELF = '7f454c46020101000000000000000000 0300b70001000000fc01000000000000 40000000000000004003010000000000'.replace(/ /g, '').match(/../g).map((x) => parseInt(x, 16));
const PARTS = [[0, 4, 'red', 'magic: an ELF file'], [4, 5, 'yellow', 'class 2: 64-bit'], [5, 6, 'green', 'order 1: little endian'], [0x10, 0x12, 'blue', 'type 3: can load anywhere'], [0x12, 0x14, 'pink', 'machine 0xb7: AArch64'], [0x18, 0x20, 'yellow', 'entry point 0x1fc'], [0x20, 0x28, 'green', 'program headers at 0x40'], [0x28, 0x30, 'blue', 'section headers at 0x10340']];
lesson('5.6', 'The first bytes say what a file is', [
  'A file usually opens with fixed bytes that name its format, its magic number. This one is `7f` and then ELF: a Linux or Android program.',
  'The next bytes say how to read the rest. Byte 4 is 2, so 64-bit. Byte 5 is 1, so little endian.',
  'At 0x10 is the type. `03 00` is 3: a program or library that can load at any address.',
  'At 0x12 is the machine. `b7 00` is 0xb7, AArch64. On a PC it would be `3e 00`, x86-64.',
  'At 0x18 are eight bytes for the entry point, where running starts: `fc 01 00 00` and zeros, so 0x1fc.',
  ['Some other openings worth knowing. The text column alone gives most of them away.', 5],
  'Step through the fields. The class came first because it says how wide the later ones are.',
], [slide('f', 'field', 0, 7, 5, 1, (f) => low(PARTS[f][0]))], (g, at, v, { on, end, hand }) => {
  const o = 1 - on(5, 6) * (1 - end), now = hand ? [PARTS[v.f]] : at(4) > 0 ? [PARTS[5]] : at(3) > 0 ? [PARTS[4]] : at(2) > 0 ? [PARTS[3]] : at(1) > 0 ? (at(1) > 0.5 ? [PARTS[1], PARTS[2]] : [PARTS[1]]) : at(0) > 0.6 ? [PARTS[0]] : [];
  if (o > 0) { dump(g, ELF, 32, 50, { size: 14, gap: 27, hi: tint(now), o, row: (r) => during(at(0), r / 9, r / 9 + 0.3) }); const n = hand ? end : Math.max(at(4) || 0, at(3) && !at(4) ? at(3) : 0, at(2) && !at(3) ? at(2) : 0, at(1) && !at(2) ? at(1) : 0, at(0) && !at(1) ? during(at(0), 0.6, 1) : 0); now.forEach((p, i) => code(g, p[3], 200, 230 + i * 28, { size: 17, bold: true, c: p[2], o: o * during(n, i / 2, i / 2 + 0.5) })); }
  const z = on(5, 6) * (1 - end); if (z > 0) [['8950 4e47 0d0a 1a0a', '.PNG....', 'PNG image'], ['504b 0304', 'PK..', 'ZIP, jar, apk'], ['1f8b 08', '...', 'gzip'], ['cafe babe', '....', 'Java class'], ['6465 780a 3033 3500', 'dex.035.', 'Android dex'], ['2550 4446 2d', '%PDF-', 'PDF'], ['ffd8 ff', '...', 'JPEG image']].forEach(([h, t, s], i) => { const q = z * during(at(5), i / 9, i / 9 + 0.25), y = 40 + i * 34; code(g, h, 22, y, { ...left, size: 13.5, o: q }); code(g, t, 196, y, { ...left, size: 13.5, c: 'green', o: q }); words(g, s, 286, y, { ...left, size: 14, c: 'yellow', o: q }); });
});

const fl = new DataView(new ArrayBuffer(4)), asBits = (x) => { fl.setFloat32(0, x); return fl.getUint32(0); }, asF = (n) => { fl.setUint32(0, n); return fl.getFloat32(0); };
lesson('5.7', 'A float is three numbers in a coat', [
  'Take 6.5. In binary it is 110.1: four, two and a half.',
  'Move the point until one 1 is in front: 1.101, times 2 to the 2. Every number but 0 can be written this way.',
  'The exponent is stored with 127 added, so negative ones fit too. 2 is stored as 129, which is 1000 0001.',
  'The 1 in front is always there, so it is not stored. Only 101 goes in, and zeros fill the other places.',
  'Sign, exponent, fraction: 0x40d00000. The first three digits hold the sign and the exponent.',
  'Know 0x3f800000 by sight: field 127, so times 1, with no fraction. It is 1.0. An exponent of all ones marks infinity.',
  ['Between one power of two and the next there are always $2^{23}$ steps. So the gaps double each time, and large floats are coarse.', 4],
  'Change the fields. One step of the exponent doubles the value, whatever the fraction is.',
], [slide('e', 'exponent field', 120, 136, 129), slide('f', 'first fraction bits', 0, 15, 10, 1, (f) => bits(f, 4)), slide('s', 'sign', 0, 1, 0)], (g, at, v, { on, end, hand }) => {
  const a = on(0, 2); if (a > 0) { const t = at(1), s = '110.1', cw = 26, x0 = 130, dot = mix(3, 1, t); [...'1101'].forEach((c, i) => { const slot = i + (i >= dot - 0.001 ? 0.5 : 0); code(g, c, x0 + slot * cw + (i >= 1 && i < 3 ? 0.0 : 0), 110, { size: 32, bold: true, c: i === 0 && t > 0.5 ? 'yellow' : 'ink', o: a }); }); g.dot([x0 + (dot - 0.25) * cw, 120], { c: 'red', r: 4, o: a }); code(g, '6.5', 60, 110, { size: 24, c: 'blue', o: a }); ['4', '2', '1', '½'].forEach((c, i) => code(g, c, x0 + (i + (i > 2 ? 0.5 : 0)) * cw, 74, { size: 14, c: 'soft', o: a * during(at(0), i / 6, i / 6 + 0.4) * (1 - t) })); code(g, '× 2', 270, 110, { size: 24, c: 'green', o: a * during(t, 0.4, 1) }); code(g, '2', 300, 96, { size: 16, c: 'green', o: a * during(t, 0.4, 1) }); words(g, 'the point moves two places', 200, 170, { size: 15, c: 'red', o: a * t }); void s; }
  const b = on(2, 6) * (1 - end) + end; if (b > 0) { const one = at(5) > 0 && !hand, e = hand ? v.e : one ? 127 : 129, f = hand ? v.f << 19 : one ? 0 : 0x500000, s = hand ? v.s : 0, n = ((s << 31) | (e << 23) | f) >>> 0, B = bits(n, 32), cw = 10.6, X = (i) => 24 + i * cw + (i > 0 ? 6 : 0) + (i > 8 ? 6 : 0), col = (i) => (i === 0 ? 'red' : i < 9 ? 'green' : 'yellow'), seen = (i) => (hand || one ? 1 : i === 0 ? during(at(4), 0, 0.3) : i < 9 ? during(at(2), 0.4, 0.9) : during(at(3), 0.3, 0.8));
    [...B].forEach((c, i) => { g.rect(X(i), 90, cw - 1, 26, { c: col(i), w: 1, fill: c === '1' ? 0.55 : 0.12, o: b * Math.max(0.35, seen(i)) }); if (seen(i) > 0.5) code(g, c, X(i) + cw / 2 - 0.5, 103, { size: 11, c: 'ink', o: b }); }); [['sign', 0, 1, 'red', 4], ['exponent + 127', 1, 9, 'green', 2], ['fraction', 9, 32, 'yellow', 3]].forEach(([w, i, j, c, k]) => { brace(g, X(i), X(j - 1) + cw - 1, 122, '', { c, o: b * (hand || one ? 1 : on(k)) }); words(g, w, (X(i) + X(j - 1) + cw) / 2 + (i === 0 ? 6 : i === 1 ? 14 : 0), 142, { size: 12.5, c, o: b * (hand || one ? 1 : on(k)) }); });
    const val = asF(n); code(g, '2 + 127 = 129', 200, 60, { size: 17, c: 'green', o: b * on(2, 3) }); code(g, '1.101  →  101', 200, 60, { size: 17, c: 'yellow', o: b * on(3, 4) }); const h = low(n, 8); code(g, h, 200, 186, { size: 26, bold: true, c: 'ink', o: b * (hand || one ? 1 : at(4)) }); if (one) { code(g, '1.0 × 1 = 1.0', 200, 60, { size: 17, c: 'yellow', o: b * during(at(5), 0.3, 0.6) }); code(g, '0x7f800000 is infinity', 200, 226, { size: 16, c: 'red', o: b * during(at(5), 0.6, 1) }); } if (hand) { code(g, `${s ? '−' : ''}${1 + f / 2 ** 23} × 2`, 190, 40, { size: 16, c: 'yellow', o: end }); code(g, minus(e - 127), 190 + (`${s ? '−' : ''}${1 + f / 2 ** 23} × 2`.length * 4.8) + 14, 30, { size: 13, c: 'green', o: end }); code(g, `= ${minus(val)}`, 200, 232, { size: 22, bold: true, c: 'blue', o: end }); } }
  const z = on(6, 7) * (1 - end); if (z > 0) { const X = (x) => 24 + (x - 1) * 23.4, t = at(6); g.line([[X(1), 140], [X(16), 140]], { c: 'soft', w: 2, o: z }); [1, 2, 4, 8].forEach((p, j) => { const q = z * during(t, j / 5, j / 5 + 0.3); range(8).forEach((i) => g.line([[X(p + (p * i) / 8), 128], [X(p + (p * i) / 8), 152]], { c: ['blue', 'green', 'yellow', 'red'][j], w: 2, o: q })); code(g, p, X(p), 170, { size: 14, o: q }); words(g, `gap ${['1/8', '1/4', '1/2', '1'][j]}`, X(p * 1.5) + (j === 0 ? 4 : 0), 106 - (j % 2) * 18, { size: 12.5, c: ['blue', 'green', 'yellow', 'red'][j], o: q }); }); code(g, '16', X(16), 170, { size: 14, o: z }); words(g, 'drawn with 8 steps instead of $2^{23}$'.replace('$2^{23}$', '8388608'), 200, 214, { size: 14, o: z * during(t, 0.6, 1) }); }
  void asBits; void clamp;
});
void bend; void bitRow; void hop;
export default L;
