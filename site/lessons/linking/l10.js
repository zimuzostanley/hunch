// Chapter 10: the PLT and the GOT. Addresses and instructions are those GNU ld 2.42 wrote for the lab programs
// (hunch-work/linking/lab/exp10.sh for x86-64, exp10a.sh for Arm64).
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };
const hx = (n) => `0x${n.toString(16)}`;

const FN4 = ['draw', 'load', 'save', 'quit'], PLT = 0x4002c0, GP = 0x41ffe8;
lesson('10', 'A stub and a slot', [
  'main calls draw, which lives in a shared library. When the program was linked, nobody knew where that library would be in memory. So the call cannot aim at draw itself.',
  'It aims at a stub instead: a few instructions that the linker added to the program, in a section called .plt. The stub is part of the program, so the call can always reach it.',
  'The stub reads 8 bytes from a slot. The slot is in .got.plt, a table of addresses in the program\'s data, and this slot belongs to draw alone.',
  'Then the stub jumps to whatever address the slot holds. Once the address of draw has been written there, every call lands in draw.',
  'Each imported function gets a stub and a slot, in the same order. On Arm64 a stub is 16 bytes and comes after a 32-byte entry called PLT0. A slot is 8 bytes and comes after three reserved entries.',
  'Choose a function, and see where its stub and its slot are.',
], [slide('s', 'function number', 1, 4, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), t = hand ? end : at(b), k = hand ? v.s - 1 : 0, f = FN4[k], s = (from) => (hand || b > from ? 1 : b === from ? t : 0), y = (i) => 74 + i * 30, yk = y(k) + 11;
  words(g, 'main', 60, 82, { size: 12, c: 'blue' }); band(g, `bl ${f}@plt`, 10, 96, 100, 36, { c: 'blue', size: 11, mono: true, o: !hand && b === 0 ? 0.4 + 0.6 * t : 1 });
  if (!hand && b === 0) { arrow(g, [112, 114], [250, 114], { o: 0.3 + 0.5 * t, upto: t }); words(g, 'where is draw?', 318, 114, { size: 12, c: 'yellow', o: t }); }
  words(g, '.plt', 200, 18, { size: 12, o: s(1) }); words(g, '.got.plt', 320, 18, { size: 12, o: s(2) });
  band(g, 'PLT0', 148, 30, 104, 32, { c: 'soft', size: 11, o: s(4) }); band(g, '3 reserved', 280, 30, 80, 32, { c: 'soft', size: 11, o: s(4) });
  FN4.forEach((n, i) => { const me = i === k; band(g, `stub: ${n}`, 148, y(i), 104, 22, { c: me ? 'yellow' : 'soft', size: 11, o: me ? s(1) : 0.7 * s(4) }); band(g, `slot: ${n}`, 280, y(i), 80, 22, { c: me ? 'green' : 'soft', size: 11, o: me ? s(2) : 0.7 * s(4) }); });
  arrow(g, [112, 114], [146, yk], { o: s(1), upto: !hand && b === 1 ? t : 1 }); arrow(g, [254, yk], [278, yk], { c: 'soft', o: s(2), upto: !hand && b === 2 ? t : 1 });
  band(g, `${f}, in libgfx.so`, 252, 232, 138, 30, { c: 'green', size: 11, o: s(3) }); arrow(g, [364, yk], [380, 230], { c: 'green', o: s(3), upto: !hand && b === 3 ? t : 1 });
  words(g, '16 bytes each', 200, 204, { size: 11, c: 'soft', o: s(4) }); words(g, '8 bytes each', 320, 204, { size: 11, c: 'soft', o: s(4) });
  foot(g, `stub ${hx(PLT + 32 + 16 * k)}, slot ${hx(GP + 24 + 8 * k)}`, { o: hand ? 0.5 + 0.5 * end : s(4), y: 282, size: 12, mono: true });
});

lesson('10.1', 'The first call', [
  'A program bound lazily starts with no real address in any slot. Every slot holds the address of PLT0, the first entry of .plt.',
  'main calls draw for the first time. The stub reads its slot and jumps where it says: to PLT0.',
  'PLT0 saves two registers and jumps to the resolver, a routine inside the loader. The loader left the address of that routine in the third reserved entry of .got.plt.',
  'The resolver works out which slot the call came through, looks up the name draw in the libraries, and writes the address it finds into the slot.',
  'Then it jumps on to draw. draw runs and returns straight to main, which never notices the detour.',
  'The second call: the slot now holds the address of draw. Stub, slot, draw. The resolver is never asked about draw again.',
  'Call draw again and again.',
], [slide('s', 'call number', 1, 3, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), t = hand ? end : at(b), short = hand ? v.s > 1 : b === 5, s = (from) => (hand || b > from ? 1 : b === from ? t : 0), long = (from) => (short ? 0 : s(from)), filled = hand || b >= 3, dim = short ? 0.35 : 1;
  band(g, 'main', 14, 44, 84, 30, { c: !hand && b === 4 ? 'green' : 'blue', size: 12, o: !hand && b === 4 ? 0.5 + 0.5 * t : 1 }); band(g, 'stub', 150, 44, 96, 30, { c: 'yellow', size: 12 });
  words(g, 'slot of draw', 341, 30, { size: 11 }); band(g, filled ? 'draw' : 'PLT0', 296, 44, 90, 30, { c: filled ? 'green' : 'soft', size: 12, mono: true, o: !hand && (b === 0 || b === 3) ? 0.4 + 0.6 * t : 1 });
  band(g, 'PLT0', 150, 124, 96, 30, { c: 'soft', size: 12, o: dim }); band(g, 'resolver, in ld.so', 30, 204, 170, 34, { c: 'blue', size: 12, o: dim * (hand ? 1 : Math.max(0.35, s(2))) }); band(g, 'draw, in libgfx.so', 268, 204, 122, 34, { c: 'green', size: 11 });
  const run = (from) => ({ upto: !hand && b === from ? t : 1 });
  arrow(g, [100, 59], [148, 59], { o: hand ? 1 : s(1), ...run(short ? 5 : 1) }); arrow(g, [248, 52], [294, 52], { c: 'soft', o: hand ? 1 : s(1), ...run(short ? 5 : 1) });
  arrow(g, [198, 76], [198, 122], { o: long(1), ...run(1) }); arrow(g, [170, 156], [130, 202], { o: long(2), ...run(2) });
  arrow(g, [202, 210], [328, 78], { c: 'green', o: long(3), ...run(3) }); words(g, 'writes', 300, 146, { size: 11, c: 'green', o: long(3) });
  arrow(g, [202, 228], [266, 228], { o: long(4), ...run(4) }); words(g, 'ret goes back to main', 328, 252, { size: 11, o: short ? 1 : s(4) });
  if (short) arrow(g, [236, 76], [300, 202], { o: 1, upto: hand ? 1 : t });
  foot(g, hand ? (v.s === 1 ? 'call 1: the long way, 1 lookup' : `call ${v.s}: straight through, still 1 lookup in all`) : b === 5 ? 'no resolver this time' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 282, size: 12 });
});

const RELA = [2, 4, 5], SYMS = [['level', 1], ['load', 7], ['count', 12], ['quit', 18], ['draw', 23]];
lesson('10.2', 'From a slot to a name', [
  'The resolver is told one thing: which slot the call came through. From that it has to arrive at a name it can look up.',
  'The slots and the entries of the table .rela.plt are in the same order. Slot 2 belongs to entry 2, counting from 0.',
  'The entry holds a number called info. Its high half is a symbol number: here 5. Its low half says what kind of entry this is: 402, a jump slot on Arm64.',
  'Symbol 5 of the dynamic symbol table does not hold a name either. It holds an offset, st_name, into .dynstr, the table of all the names: here 23.',
  'At offset 23 of .dynstr the letters up to the next zero byte spell draw. That is the name the resolver looks up.',
  'Follow another slot to its name.',
], [slide('s', 'slot', 0, 2, 0)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), t = hand ? end : at(b), sel = hand ? v.s : 2, sym = RELA[sel], [name, off] = SYMS[sym - 1], s = (from) => (hand || b > from ? 1 : b === from ? t : 0), ye = 56 + sel * 28, ys = 56 + (sym - 1) * 28;
  words(g, '.rela.plt', 78, 22, { size: 12, o: Math.max(0.4, s(1)) }); words(g, '.dynsym', 218, 22, { size: 12, o: Math.max(0.4, s(3)) }); words(g, '.dynstr', 336, 22, { size: 12, o: Math.max(0.4, s(4)) });
  RELA.forEach((n, i) => { const yy = 56 + i * 28, me = i === sel, o = me ? Math.max(0.5, s(1)) : 0.5; mono(g, `${i}:`, 14, yy, me && s(1) ? 'yellow' : 'soft', o); mono(g, `0000000${n}`, 38, yy, me && s(2) ? 'yellow' : 'ink', o); mono(g, '00000402', 94, yy, 'soft', o); });
  note(g, 'symbol', 40, 140, 'yellow', s(2)); note(g, 'kind', 100, 140, 'soft', s(2));
  SYMS.forEach(([n, at0], i) => { const yy = 56 + i * 28, me = i === sym - 1; mono(g, `${i + 1}: st_name ${at0}`, 176, yy, me && s(3) ? 'yellow' : 'soft', me ? Math.max(0.5, s(3)) : 0.5); mono(g, String(at0).padStart(2, ' '), 306, yy, me && s(4) ? 'green' : 'soft', me ? Math.max(0.5, s(4)) : 0.5); mono(g, n, 330, yy, me && s(4) ? 'green' : 'soft', me ? Math.max(0.5, s(4)) : 0.5); });
  band(g, `the call came through slot ${sel}`, 4, 214, 196, 28, { c: 'yellow', size: 11, o: hand ? 1 : b === 0 ? 0.4 + 0.6 * t : 1 });
  arrow(g, [7, 212], [7, ye + 4], { o: s(1), upto: !hand && b === 1 ? t : 1 });
  arrow(g, [150, ye], [172, ys], { o: s(3), upto: !hand && b === 3 ? t : 1 }); arrow(g, [272, ys], [300, ys], { c: 'green', o: s(4), upto: !hand && b === 4 ? t : 1 });
  foot(g, `slot ${sel} → entry ${sel} → symbol ${sym} → offset ${off} → ${name}`, { o: hand ? 0.5 + 0.5 * end : s(4), y: 276, size: 12 });
});

const SEC = [['401070', 'endbr64'], ['401074', 'jmp *0x2f86(%rip)']], LAZY = [['401030', 'endbr64'], ['401034', 'push $0'], ['401039', 'jmp 401020']], P0 = [['401020', 'push 0x2fca(%rip)'], ['401026', 'jmp *0x2fcc(%rip)']];
lesson('10.3', 'The same call on x86-64', [
  'x86-64 tells the same story with other instructions. The stub that code calls is, after a marker called endbr64, a single jump: go where the slot says.',
  'The jump finds the slot by distance: the address of the next instruction plus the number in the jump. 0x40107a + 0x2f86 = 0x404000.',
  'Before the first call the slot points back into the program, at a second stub: the lazy stub of this function. It exists only for the first call.',
  'The lazy stub pushes a number, 0 for the first function, and jumps to PLT0. The number says which entry of .rela.plt belongs to this call.',
  'PLT0 pushes the second reserved entry of .got.plt and jumps through the third, to the resolver. From here on everything is as on Arm64.',
  'Two other shapes exist. Older programs keep both stubs in one entry. And code built with -fno-plt has no stub: the call instruction reads the slot itself.',
  'Look at the slot before and after the first call.',
], [slide('s', 'calls made', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), t = hand ? end : at(b), after = hand && v.s === 1, s = (from) => (hand || b > from ? 1 : b === from ? t : 0), long = (from) => (after ? 0 : s(from)), dim = after ? 0.35 : 1, run = (from) => ({ upto: !hand && b === from ? t : 1 });
  const block = (title, rows, y0, o, hot) => { note(g, title, 22, y0, 'soft', o); rows.forEach(([a, x], i) => { mono(g, a, 22, y0 + 18 + i * 18, 'soft', o); mono(g, x, 72, y0 + 18 + i * 18, hot === i ? 'yellow' : 'ink', o); }); };
  block('the stub that code calls, in .plt.sec', SEC, 16, !hand && b === 0 ? 0.4 + 0.6 * t : 1, 1); block('lazy stub, in .plt', LAZY, 78, dim * Math.max(0.3, s(2)), !hand && b === 3 ? 1 : -1); block('PLT0, in .plt', P0, 162, dim * Math.max(0.3, s(4)), -1);
  words(g, 'slot 0x404000', 348, 46, { size: 11, o: s(1) }); band(g, after ? 'draw' : '0x401030', 306, 60, 84, 30, { c: after ? 'green' : 'yellow', size: 12, mono: true, o: hand ? 1 : b < 1 ? 0 : b === 1 ? t : b === 2 ? 0.5 + 0.5 * t : 1 });
  arrow(g, [196, 52], [304, 70], { c: 'soft', o: s(1), ...run(1) }); arrow(g, [304, 86], [150, 104], { o: long(2), ...run(2) });
  arrow(g, [12, 136], [12, 174], { o: long(3), ...run(3) }); band(g, 'resolver', 316, 170, 74, 28, { c: 'blue', size: 11, o: dim * s(4) }); arrow(g, [204, 198], [314, 186], { o: long(4), ...run(4) });
  band(g, 'draw', 306, 244, 84, 30, { c: 'green', size: 12, o: hand ? 1 : s(4) }); arrow(g, [353, 200], [353, 242], { o: long(4), ...run(4) }); arrow(g, [376, 168], [376, 92], { c: 'green', o: long(4), ...run(4) });
  if (after) arrow(g, [309, 92], [309, 242], { c: 'green', o: 1, upto: end });
  if (!hand && b === 5) { mono(g, 'older entry: jmp *slot; push n; jmp PLT0', 14, 240, 'ink', t); mono(g, '-fno-plt:    call *slot(%rip), no stub', 14, 262, 'ink', t); }
  foot(g, after ? 'after: one jump, straight to draw' : 'before: the slot leads to the lazy stub', { o: hand ? 0.5 + 0.5 * end : 0, y: 286, size: 12 });
});

const LAZY_AT = [150, 172, 205, 240, 262, 300, 335, 362];
lesson('10.4', 'Lazy or now', [
  'Binding lazily makes a program start fast. One that imports 20 functions and calls 8 of them pays for 8 lookups, each at the moment it is first needed.',
  'It has a price. The slots must stay writable for the whole run, and a slot that can be written can be aimed somewhere else by an attacker.',
  'And a function that is missing is noticed late. The program runs happily until it first calls it, and dies there.',
  'Link with -z now, and the loader looks up every function before main starts. The start is slower. A missing function stops the program at once, before any harm.',
  'After that nothing needs to write the slots, so the loader seals them with the rest of the read-only range. This is called full RELRO.',
  'readelf -d shows the choice as BIND_NOW and NOW. Setting LD_BIND_NOW=1 asks for the same for one run of any program.',
  'Switch between lazy and now.',
], [slide('s', 'lazy 0, now 1', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), t = hand ? end : at(b), now = hand ? v.s === 1 : b >= 3, s = (from) => (hand || b > from ? 1 : b === from ? t : 0), fresh = !hand && (b === 0 || b === 3) ? t : 1;
  band(g, 'start-up', 24, 30, 100, 24, { c: 'soft', size: 11 }); band(g, 'main runs', 128, 30, 256, 24, { c: 'blue', size: 11 });
  if (now) range(20, (i) => g.rect(27 + i * 4.8, 64, 3, 20, { c: 'yellow', fill: 0.9, w: 1, o: i / 20 <= fresh ? 1 : 0 })); else LAZY_AT.forEach((x, i) => g.rect(x, 64, 3, 20, { c: 'yellow', fill: 0.9, w: 1, o: i / 8 <= fresh ? 1 : 0 }));
  words(g, 'each mark is one lookup', now ? 256 : 76, 74, { size: 11 });
  const sealed = now && (hand || b >= 4); band(g, sealed ? 'slots: sealed, read-only while main runs' : now ? 'slots: all filled before main' : 'slots: writable during the whole run', 50, 164, 300, 30, { c: sealed ? 'green' : now ? 'yellow' : 'red', size: 11, o: hand ? 1 : now ? (b === 3 || b === 4 ? 0.4 + 0.6 * t : 1) : s(1) });
  if (now) band(g, 'a missing function stops it here', 24, 112, 200, 24, { c: 'red', size: 11, o: hand ? 1 : b === 3 ? t : 1 }); else band(g, 'a missing function: dies here', 204, 112, 180, 24, { c: 'red', size: 11, o: s(2) });
  if (now) arrow(g, [72, 110], [72, 88], { c: 'red', o: hand ? 0.8 : b === 3 ? t : 0.8, w: 1.5 }); else arrow(g, [301, 110], [301, 88], { c: 'red', o: 0.8 * s(2), w: 1.5 });
  mono(g, '(FLAGS) BIND_NOW   (FLAGS_1) Flags: NOW', 68, 228, 'ink', hand ? (now ? 1 : 0) : s(5));
  foot(g, now ? '20 lookups, all before main' : '8 lookups, each when first needed', { o: hand ? 0.5 + 0.5 * end : b === 0 || b === 3 ? t : 1, y: 280, size: 12 });
});

const BASES = [0x5580010000, 0x55a2f40000, 0x55c7700000], LIBS = [0x7f9c200000, 0x7f81e50000, 0x7fb30a0000];
lesson('10.5', 'One call, from start to finish', [
  'A program that can be loaded anywhere is put at one address, its library at another. Every address in the call is one of those two numbers plus an offset from a file.',
  'The bl in main counts instructions from itself to the stub. Both move together, so the count is right wherever the program lands. The stub is at the load address plus its offset.',
  'The stub reaches its slot by distance too. The slot is at the load address plus its offset.',
  'In the file the slot holds the offset of PLT0. The loader adds the load address, so when main starts the slot holds the real address of PLT0.',
  'After the first call the slot holds the address of draw: where the library was loaded, plus the offset of draw that nm -D shows for the library.',
  'Load the program and the library somewhere else.',
], [slide('s', 'run', 1, 3, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), t = hand ? end : at(b), w = hand ? v.s - 1 : 0, B = BASES[w], LB = LIBS[w], s = (from) => (hand || b > from ? 1 : b === from ? t : 0);
  band(g, `program at ${hx(B)}`, 12, 22, 184, 30, { c: 'blue', size: 11, mono: true, o: hand ? 0.5 + 0.5 * end : b === 0 ? 0.4 + 0.6 * t : 1 }); band(g, `libgfx.so at ${hx(LB)}`, 204, 22, 184, 30, { c: 'green', size: 11, mono: true, o: hand ? 0.5 + 0.5 * end : b === 0 ? 0.4 + 0.6 * t : 1 });
  [['the stub of draw', B, 0x6f0, 'blue'], ['the slot of draw', B, 0x20008, 'blue'], ['the slot holds, when main starts: PLT0', B, 0x6c0, 'blue'], ['the slot holds, after the first call: draw', LB, 0x1a40, 'green']].forEach(([label, base, off, c], i) => { const o = s(i + 1), yy = 82 + i * 46;
    note(g, label, 16, yy, 'soft', o); mono(g, hx(base), 16, yy + 18, c, o); mono(g, `+ ${hx(off)}`, 110, yy + 18, 'ink', o); mono(g, `= ${hx(base + off)}`, 190, yy + 18, 'yellow', o); });
  foot(g, 'the offsets stay, the two load addresses change', { o: hand ? 0.5 + 0.5 * end : 0, y: 282, size: 12 });
});
export default L;
