// Chapter 3: relocations.
import { arrow, band, bend, box, code, during, film, foot, hop, left, mix, play, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const h2 = (n) => n.toString(16).padStart(2, '0'), le4 = (v) => range(4, (i) => h2(Number((BigInt.asUintN(32, BigInt(v)) >> BigInt(8 * i)) & 255n)));
/** A row of byte boxes; tone(i) gives the colour. */
const row = (g, bytes, x, y, tone = () => 'blue', { w = 30, o = 1, size = 13 } = {}) => bytes.forEach((b, i) => { const c = tone(i); box(g, b, x + i * w, y, w - 3, 28, { c, fill: c === 'blue' ? 0.2 : 0.42, size, o: typeof o === 'function' ? o(i) : o }); });

lesson('3', 'The three parts of a note', [
  'The compiler left a hole in the code, and beside it a note. A note has three parts.',
  'Where: how far into the section the hole is. Here the section starts at 200, so the hole is at 205. Call that place P.',
  'What: a symbol, and the number of a recipe. The recipe tells the linker how to turn addresses into the bytes of the hole.',
  'Plus: a constant, the addend A. With S for the address the symbol ends up at, this recipe reads S + A − P: a distance.',
  'Once add has an address, the linker does the sum and writes it into the hole, low byte first. The note has done its work.',
  'Move add. The note stays the same; only the bytes in the hole change.',
], [slide('s', 'add lands at', 220, 480, 300, 4)], (g, at, v, { hand, end }) => {
  const P = 205, S = hand ? v.s : 300, val = S - 4 - P, done = hand ? 1 : at(4), lit = hand ? 3 : at(3) > 0 ? 3 : at(2) > 0 ? 1 : at(1) > 0 ? 0 : -1, fill = le4(val);
  row(g, ['55', '48', '89', 'e5', 'e8', ...(done > 0.5 ? fill : ['00', '00', '00', '00']), '5d', 'c3'], 36, 40, (i) => (i > 4 && i < 9 ? (done > 0.5 ? 'green' : 'red') : 'blue'), { o: during(at(0), 0, 0.4) });
  code(g, '200', 49, 82, { size: 12, c: 'soft', o: at(0) }); code(g, 'P = 205', 36 + 5 * 30 + 58, 82, { size: 13, c: 'yellow', o: hand ? 1 : at(1) });
  [['where', '5 bytes in'], ['what', 'add, recipe 4'], ['plus', 'A = −4']].forEach(([a, b], i) => { const x = 36 + i * 112, o = during(at(0), 0.3 + i * 0.15, 0.7 + i * 0.15); band(g, '', x, 118, 104, 50, { c: 'yellow', fill: lit === i || (lit === 3 && i === 2) ? 0.45 : 0.12, o }); words(g, a, x + 52, 132, { size: 12, c: 'yellow', o }); code(g, b, x + 52, 152, { size: 11, o }); });
  if (!hand && at(1) > 0) arrow(g, [88, 116], [36 + 5 * 30 + 4, 72], { o: at(1) * (1 - at(2)), upto: at(1) });
  const o3 = hand ? 1 : at(3); code(g, 'S + A − P', 200, 204, { size: 17, bold: true, c: 'yellow', o: o3 }); code(g, `${S} − 4 − ${P} = ${val}`, 200, 232, { size: 15, o: o3 });
  code(g, `in the hole: ${fill.join(' ')}`, 200, 264, { size: 13, c: 'green', o: hand ? end : done });
});

const word = (n) => (0x94000000 + (n & 0x3ffffff)) >>> 0;
lesson('3.1', 'A branch on Arm64', [
  'On Arm64 every instruction is one 32-bit word. In a bl, six bits say "call" and the other twenty-six are free for the distance.',
  'The distance is counted in instructions, not bytes. From the bl at P to the function at S, divide S − P by 4.',
  'That count is dropped into the low 26 bits. 0x94000000 with 16 in it is 0x94000010.',
  'Backwards the count is negative, and a negative number in 26 bits has its top bits set: −3 is 0x3fffffd.',
  'The file stores the word low byte first, so a dump shows the bytes the other way round.',
  'Move the function. Twenty-six bits of instructions reach 128 MiB either way.',
], [slide('n', 'instructions away', -24, 40, 16)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n || 1 : at(3) > 0 ? Math.round(mix(16, -3, during(at(3), 0, 0.5))) || 1 : 16, w = word(n), hx = w.toString(16).padStart(8, '0'), X = (k) => 150 + k * 5.5, o1 = hand ? 1 : at(1);
  g.line([[14, 64], [386, 64]], { c: 'faint', w: 2, o: o1 }); g.dot([X(0), 64], { c: 'ink', r: 4, o: o1 }); code(g, 'P', X(0), 84, { size: 13, c: 'soft', o: o1 }); g.dot([X(n), 64], { c: 'green', r: 5, o: o1 }); code(g, 'S', X(n), 84, { size: 13, c: 'green', o: o1 });
  if (o1 > 0) hop(g, X(0), X(n), 60, 34, `${n > 0 ? '+' : '−'}${Math.abs(n)} instructions`, { o: o1, upto: hand ? 1 : during(at(1), 0.2, 0.9) });
  band(g, '100101', 40, 130, 90, 40, { c: 'blue', mono: true, size: 14, o: during(at(0), 0, 0.5), textc: 'ink' }); band(g, hand || at(2) > 0.4 ? `0x${(n & 0x3ffffff).toString(16)}` : '', 134, 130, 226, 40, { c: 'yellow', fill: 0.15 + 0.25 * (hand ? 1 : at(2)), mono: true, size: 15, o: during(at(0), 0.3, 0.8), textc: 'ink' });
  words(g, '6 bits: bl', 85, 118, { size: 12, c: 'blue', o: at(0) }); words(g, '26 bits: the count', 247, 118, { size: 12, c: 'yellow', o: at(0) });
  code(g, `the word  0x${hx}`, 200, 204, { size: 16, bold: true, o: hand ? 1 : at(2) });
  code(g, `in the file  ${hx.match(/../g).reverse().join(' ')}`, 200, 236, { size: 15, c: 'green', o: hand ? end : at(4) });
  if (hand) foot(g, `${n * 4} bytes ${n > 0 ? 'forward' : 'back'}`, { o: end, y: 270, size: 13 });
});

const PX = (a) => 42 + (a / 4096) * 66;
lesson('3.2', 'A page and an offset', [
  'An instruction of 32 bits cannot hold an address of 64. Arm64 builds one in two instructions. Memory is marked here in pages of 4096 bytes.',
  'First adrp. It drops pc to the start of its own page: the low 12 bits are simply cleared.',
  ['Then it hops a whole number of pages. That number is what the instruction holds, so its reach is 4 GiB either way.', 4],
  'It lands at the start of the right page. The second instruction, an add, steps the last 12 bits and arrives.',
  'When the address is that of a slot to read, an ldr takes the place of the add: the load carries the same low 12 bits, divided by 8.',
  'Move the target. The page count and the low 12 bits are the two halves of the answer.',
], [slide('p', 'pages away', 1, 4, 3), slide('lo', 'low 12 bits, in decimal', 0, 4088, 2008, 8)], (g, at, v, { hand, end }) => {
  const pc = 0x6d4, n = hand ? v.p : 3, lo = hand ? v.lo : 0x7d8, t = n * 4096 + lo, snap = hand ? 1 : at(1), hopT = hand ? 1 : at(2), step = hand ? 1 : at(3), y = 110;
  g.line([[20, y], [384, y]], { c: 'faint', w: 2 }); range(6, (i) => { g.line([[PX(i * 4096), y - 8], [PX(i * 4096), y + 8]], { c: 'soft', w: 1.5 }); code(g, `0x40${i}000`, PX(i * 4096), y + 24, { size: 11, c: 'soft', o: i < 5 ? during(at(0), 0, 0.5) : 0 }); });
  g.dot([PX(pc), y], { c: 'ink', r: 4 }); code(g, 'pc', PX(pc), y - 16, { size: 13 }); g.dot([PX(t), y], { c: 'green', r: 5, o: at(0) }); code(g, 'target', PX(t), y - 16, { size: 13, c: 'green', o: during(at(0), 0.4, 1) });
  if (snap > 0) arrow(g, [PX(pc), y + 40], [PX(0) + 2, y + 40], { c: 'red', o: snap, upto: snap });
  if (hopT > 0) range(n, (i) => hop(g, PX(i * 4096), PX((i + 1) * 4096), y - 34, 22, '', { o: hopT, upto: hand ? 1 : during(at(2), i / n, (i + 1) / n) }));
  if (step > 0 && lo > 0) arrow(g, [PX(n * 4096), y + 40], [PX(t), y + 40], { c: 'green', o: step, upto: step });
  code(g, `adrp x16: ${n} pages`, 28, 200, { ...left, size: 14, c: 'yellow', o: hopT }); const ld = hand ? 0 : at(4); code(g, `add x16, x16, #0x${lo.toString(16)}`, 28, 226, { ...left, size: 14, c: 'green', o: step * (1 - ld) }); code(g, `ldr x17, [x16, #0x${lo.toString(16)}]`, 28, 226, { ...left, size: 14, c: 'green', o: ld });
  foot(g, `0x400000 + ${n} × 0x1000 + 0x${lo.toString(16)} = 0x${(0x400000 + t).toString(16)}`, { o: hand ? end : Math.max(during(at(3), 0.5, 1), 0) * (1 - 0.3 * at(4)) + 0.3 * at(4), y: 268, size: 13, mono: true });
});

const TAIL = [[0, 'call add', ['e8'], []], [1, 'movb $1, flag(%rip)', ['c6', '05'], ['01']], [2, 'movw $7, flag(%rip)', ['66', 'c7', '05'], ['07', '00']], [4, 'movl $5, flag(%rip)', ['c7', '05'], ['05', '00', '00', '00']]];
lesson('3.3', 'Why the addend is −4', [
  'On x86-64 a call is the byte e8 and four bytes of distance. The note points at those four bytes: P is where they start.',
  'But the processor does not count from P. By the time it jumps, it has read the whole instruction, and it counts from the byte after.',
  'That byte is at P + 4. So the hole must hold S − (P + 4), which is the recipe S + A − P with A = −4.',
  'Some instructions carry more bytes after the hole. The end is then further from P, and the addend grows to match: here −8.',
  'Choose how many bytes follow the hole. The addend is always minus the distance from P to the end.',
], [slide('k', 'instruction', 1, 4, 1)], (g, at, v, { hand, end }) => {
  const [after, txt, pre, post] = TAIL[hand ? v.k - 1 : at(3) > 0.3 ? 3 : 0], bytes = [...pre, '00', '00', '00', '00', ...post], x0 = 200 - bytes.length * 17, hx = x0 + pre.length * 34, ex = x0 + bytes.length * 34, o1 = hand ? 1 : at(1), o2 = hand ? 1 : at(2);
  code(g, txt, 200, 34, { size: 15, o: during(at(0), 0, 0.4) });
  row(g, bytes, x0, 62, (i) => (i >= pre.length && i < pre.length + 4 ? 'red' : 'blue'), { w: 34, o: during(at(0), 0.2, 0.7) });
  arrow(g, [hx + 2, 128], [hx + 2, 96], { o: during(at(0), 0.5, 1) }); code(g, 'P', hx + 2, 142, { size: 14, c: 'yellow', o: during(at(0), 0.5, 1) });
  arrow(g, [ex, 128], [ex, 96], { c: 'green', o: o1, upto: o1 }); code(g, `P + ${4 + after}`, ex, 142, { size: 14, c: 'green', o: o1 }); words(g, 'the processor counts from here', Math.min(ex, 290), 162, { size: 12, c: 'green', o: o1 });
  if (!hand && at(3) > 0.3) words(g, 'four more bytes after the hole', 200, 182, { size: 12, c: 'soft', o: during(at(3), 0.3, 0.9) });
  code(g, `hole = S − (P + ${4 + after})`, 200, 206, { size: 15, o: o2 }); code(g, `A = −${4 + after}`, 200, 240, { size: 20, bold: true, c: 'yellow', o: hand ? end : o2 });
});

const KEPT = [['RELATIVE', 'add the load address', 'a stored address of its own data'], ['R_X86_64_64', 'address of a symbol', 'a stored pointer to a global name'], ['GLOB_DAT', 'address of a variable', 'a variable in another file'], ['JUMP_SLOT', 'address of a function', 'a function in another file']];
lesson('3.4', 'What is left for the loader', [
  'The linker fills every hole whose answer it knows, and throws that note away. A call between two of your own files is finished for good.',
  'Three answers it cannot know: where the file will be loaded, where another file keeps a variable, where another file keeps a function.',
  'For those it leaves a new and simpler note for the loader. Four kinds carry nearly everything. R_X86_64_64 is for a pointer stored in data to a global name, which another file may supply or replace.',
  'Every one of them points into data that may be written, never into code. So the code is identical in every process, and its pages are shared.',
  'Load the library somewhere else. The RELATIVE note says only "base plus 0x2000", and the loader writes the sum.',
], [slide('b', 'load base, in pages of 0x1000', 16, 240, 80, 8)], (g, at, v, { hand, end }) => {
  const o0 = during(at(0), 0, 0.5), gone = hand ? 1 : during(at(0), 0.5, 1), o2 = hand ? 1 : at(2), base = (hand ? v.b : 80) * 0x1000;
  code(g, 'call helper', 30, 40, { ...left, size: 14, c: 'soft', o: o0 * (1 - 0.6 * gone) }); code(g, 'filled, note gone', 370, 40, { ...right, size: 13, c: 'green', o: gone });
  KEPT.forEach(([k, what, why], i) => { const y = 76 + i * 34, o1 = hand ? 1 : i === 1 ? at(2) : during(at(1), i * 0.2, i * 0.2 + 0.4); words(g, why, 30, y, { ...left, size: 13, o: o1 * (hand ? 0.6 : 1) }); code(g, k, 262, y, { ...left, size: 13, bold: true, c: 'yellow', o: o2 }); words(g, what, 262, y + 17, { ...left, size: 11, c: 'soft', o: o2 }); });
  const o3 = hand ? 1 : at(3); band(g, 'code: never written', 30, 214, 160, 30, { c: 'blue', o: o3, size: 12 }); band(g, 'data: the notes point here', 198, 214, 172, 30, { c: 'yellow', o: o3, size: 12 });
  if (hand) foot(g, `0x${base.toString(16)} + 0x2000 = 0x${(base + 0x2000).toString(16)}`, { o: end, y: 270, mono: true, size: 14 });
});

lesson('3.5', 'Code that can sit anywhere', [
  'A shared library lands at a different address in every process. Code holding a full address would be wrong in all but one of them.',
  'So the code holds distances instead. The code and its table of slots, the GOT, are one block: wherever the block lands, the distance between them is the same.',
  'What is inside the block and cannot be replaced, the code reaches by distance. All else it reaches through a slot, and only the slot is written. In a library that includes its own globals: another file may replace them.',
  'With -fPIC a library is made this way. With -fPIE a program is too, and can be loaded anywhere: a PIE. With -fno-pic variables are still read by distance, but an address passed on is a full number: the program must stay put.',
  'Move the block. The arrow from the code to its slot never changes length; only the number in the slot is new.',
], [slide('b', 'loaded at', 20, 200, 60, 4)], (g, at, v, { hand, end }) => {
  const b = hand ? v.b : mix(60, 150, during(at(1), 0.2, 0.9)) - 90 * during(at(4), 0, 1) * 0, x = 20 + b, o1 = hand ? 1 : at(1), o2 = hand ? 1 : at(2), out = 4000 + Math.round(b) * 10;
  g.line([[14, 150], [386, 150]], { c: 'faint', w: 2 });
  band(g, 'code', x, 92, 90, 44, { c: 'blue', size: 13 }); band(g, 'GOT', x + 96, 92, 60, 44, { c: 'yellow', o: Math.max(o1, 0.25), size: 13 });
  code(g, 'mov $0x404028', x + 45, 76, { size: 11, c: 'red', o: (1 - o1) * during(at(0), 0.3, 0.8) }); if (!hand && at(0) > 0 && o1 < 1) words(g, 'right at one address only', 200, 40, { c: 'red', o: during(at(0), 0.5, 1) * (1 - o1) });
  if (o1 > 0) { hop(g, x + 45, x + 126, 90, 30, 'always +81', { o: o1, upto: hand ? 1 : during(at(1), 0, 0.5) }); }
  if (o2 > 0) { box(g, String(out), x + 100, 164, 52, 24, { c: 'yellow', fill: 0.3, size: 12, o: o2 }); arrow(g, [x + 126, 138], [x + 126, 162], { o: o2, upto: o2, w: 1.5 }); bend(g, [x + 126, 190], [330, 236], 14, { c: 'green', o: o2, upto: hand ? 1 : during(at(2), 0.3, 1) }); band(g, 'another file', 290, 238, 90, 28, { c: 'green', o: o2, size: 12 }); }
  code(g, '-fPIC  a library    -fPIE  a program', 150, 252, { size: 11, c: 'soft', o: hand ? 0 : at(3) });
  if (hand) foot(g, `block at ${Math.round(b) * 10}: slot still 81 away`, { o: end, y: 24, size: 13 });
});

const FORM = [['48 8d 05', 'lea total(%rip), %rax', 'same file: straight there', 'green'], ['48 8b 05', 'mov total@GOTPCREL(%rip), %rax', 'shared library: the slot stays', 'yellow'], ['48 c7 c0', 'mov $0x404028, %rax', 'fixed addresses: the number itself', 'green']];
const relax = (g, k, o, t, said) => {
  const [bytes, txt, say0, c] = FORM[k], say = said ?? say0;
  code(g, txt, 200, 36, { size: 13, o }); row(g, [...bytes.split(' '), '..', '..', '..', '..'], 95, 54, (i) => (i === 1 ? c : 'blue'), { o });
  band(g, 'code', 40, 130, 80, 36, { c: 'blue', o, size: 12 }); band(g, 'slot', 170, 130, 60, 36, { c: 'yellow', o: o * (k === 1 ? 1 : 0.3), size: 12 }); band(g, 'total', 290, 130, 70, 36, { c: 'green', o, size: 12 });
  if (k === 1) { arrow(g, [122, 148], [168, 148], { o, upto: during(t, 0, 0.5) }); arrow(g, [232, 148], [288, 148], { c: 'green', o, upto: during(t, 0.4, 0.9) }); } else bend(g, [80, 168], [325, 168], -40, { c: 'green', o, upto: during(t, 0.1, 0.9) });
  foot(g, say, { c, o: o * during(t, 0.4, 1), y: 240 });
};
lesson('3.6', 'The linker tidies up', [
  'The compiler sees one file at a time. For a global it cannot place, it plays safe: fetch the address from a GOT slot, then use it.',
  'The linker sees every file. If total turns out to be in this same file, and nothing can replace it, the slot was a detour.',
  'So it rewrites the instruction where it stands. One byte changes, 8b to 8d: a load becomes a sum, and the arrow goes straight there.',
  'In a program linked for fixed addresses, the address of total is a plain number. There the linker goes one step further: 8b becomes c7, and the instruction carries the number itself.',
  'If total is in a shared library, or may be replaced from outside, nothing changes: only the loader will know where it is. A hidden name counts as the same file. The flag --no-relax leaves every instruction alone.',
  'Calls are tidied in the same way. A call through a slot, ff 15, becomes a direct call, e8, when the function is in the same file. The byte left over is filled with 67, which does nothing.',
  'Arm64 has a case of its own. A bl reaches 128 MiB; for anything further the linker adds a veneer, a few instructions nearby that build the address and jump.',
  'Say where total is defined, and see which instruction is left in the program.',
], [slide('k', 'same file, or shared library', 0, 1, 0)], (g, at, v, { on, hand, end }) => {
  if (hand) { relax(g, v.k, 1, 0.4 + 0.6 * end); return; }
  play(on, at, [(o, t) => relax(g, 1, o, t, 'the safe way: through a slot'), (o, t) => { relax(g, 1, o, 1, 'the safe way: through a slot'); words(g, 'a detour', 200, 112, { c: 'red', o: o * t }); }, (o, t) => relax(g, 0, o, t), (o, t) => relax(g, 2, o, t), (o, t) => relax(g, 1, o, t), (o, t) => { code(g, 'call *draw@GOTPCREL(%rip)', 200, 36, { size: 13, o }); row(g, ['ff', '15', '..', '..', '..', '..'], 95, 54, (i) => (i < 2 ? 'yellow' : 'blue'), { o: o * (1 - 0.6 * t) }); row(g, ['67', 'e8', '..', '..', '..', '..'], 95, 130, (i) => (i < 2 ? 'green' : 'blue'), { o: o * t }); code(g, 'call draw', 200, 112, { size: 13, o: o * t }); foot(g, 'a direct call: the slot is no longer read', { c: 'green', o: o * t, y: 240 }); }, (o, t) => {
    band(g, 'bl', 30, 120, 50, 34, { c: 'blue', o, mono: true }); band(g, 'veneer', 110, 120, 80, 34, { c: 'yellow', o, size: 12 }); band(g, 'far function', 280, 120, 96, 34, { c: 'green', o, size: 12 });
    arrow(g, [82, 137], [108, 137], { o, upto: during(t, 0, 0.3) }); arrow(g, [192, 137], [278, 137], { c: 'green', o, upto: during(t, 0.3, 1) }); words(g, 'more than 128 MiB', 235, 100, { size: 12, c: 'soft', o }); code(g, 'adrp x16   add x16   br x16', 150, 180, { size: 12, c: 'yellow', o: o * during(t, 0.4, 1) }); }]);
});
export default L;
