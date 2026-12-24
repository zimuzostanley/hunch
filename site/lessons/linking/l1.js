// Chapter 1: an address nobody knows yet.
import { arrow, band, bend, box, brace, code, during, film, foot, hop, left, mix, play, range, right, slide, stack, words } from './kit.js';
const L = {}, lesson = film(L);

const X = (a) => 30 + a * 0.34;
lesson('1', 'A fixed distance and a moving target', [
  'A program calls paint, which lives in a library. The call was built as "go forward 500", and on this run that is where paint is.',
  ['Start the program again. The library is placed somewhere else; the program is not. The same 500 now lands on nothing.', 4],
  'So keep a box inside the program, at a distance that never changes, and let whoever places the library write the address of paint into it.',
  ['The call is now two fixed steps: read the box, go where it says. On the next run only the number in the box is different.', 4],
  'A second call to paint uses the same box. The box is the slot, the two steps are the stub, and nothing else is ever written.',
  'Move the library. The direct jump still lands at 650. The jump through the slot follows paint wherever it goes.',
], [slide('lib', 'library at', 500, 800, 730, 10)], (g, at, v, { hand, end }) => {
  const lib = hand ? v.lib : mix(mix(620, 790, at(1)), 700, at(3)), paint = Math.round(lib + 30), slot = hand ? 1 : at(2), direct = hand ? 1 : 1 - at(2), two = hand ? 1 : at(4);
  g.line([[30, 150], [370, 150]], { c: 'faint', w: 2 });
  band(g, '', X(100), 132, X(300) - X(100), 36, { c: 'blue' }); words(g, 'the program', X(140), 118, { ...right, c: 'blue' });
  band(g, '', X(lib), 132, X(150), 36, { c: 'green' }); words(g, 'the library', X(lib + 150), 180, { ...right, c: 'green' });
  g.dot([X(150), 150], { c: 'ink', r: 4 }); g.dot([X(paint), 150], { c: 'green', r: 5 }); code(g, `paint ${paint}`, X(paint) + 26, 118, { size: 13, c: 'green' });
  if (direct > 0) { hop(g, X(150), X(650), 132, 62, '+500', { c: paint === 650 ? 'yellow' : 'red', o: direct, upto: hand ? 1 : during(at(0), 0.2, 0.9) }); if (paint !== 650) words(g, 'lands at 650: nothing there', X(650), 206, { c: 'red', o: direct * (hand ? 1 : during(at(1), 0.7, 1)) }); }
  if (slot > 0) { box(g, String(paint), 76, 212, 64, 28, { c: 'yellow', fill: 0.3, o: slot }); words(g, 'the slot, at 250', 108, 254, { c: 'yellow', o: slot }); bend(g, [X(150), 154], [96, 210], 8, { o: slot, upto: during(slot, 0.2, 0.6) }); bend(g, [142, 226], [X(paint), 156], 30, { c: 'green', o: slot, upto: during(slot, 0.5, 1) }); }
  if (two > 0) { g.dot([X(215), 150], { c: 'ink', r: 4, o: two }); bend(g, [X(215), 154], [124, 210], -8, { o: two, upto: two }); }
  code(g, 'call', X(100) - 6, 150, { size: 12, c: 'soft', align: 'right' });
  if (hand) foot(g, paint === 650 ? 'both arrive' : `direct: 650, a miss.  slot: ${paint}, a hit`, { o: end });
});

const RO = [...'world', '\\0', ...'again', '\\0'], B0 = 0x402008;
lesson('1.1', 'A pointer, and the bytes it points at', [
  'The text between quotes is stored in the file, letter after letter, each string closed by a zero byte. This is part of .rodata.',
  'A call cannot hand over letters. It hands over one number: the address of the first one. That number is the pointer p.',
  ['The star reads the byte at that address. p + 1 is only the next address: nothing is read until a star is put in front.', 3],
  'A function such as puts starts at the address it is given and stops at the first zero. It cannot know where the string was meant to begin.',
  'Move the pointer. Watch what one star reads, and what puts would print from there.',
], [slide('k', 'p +', 0, 11, 2)], (g, at, v, { hand, end }) => {
  const k = hand ? v.k : 0, w = 29, x0 = 26, t0 = at(0), zr = RO.indexOf('\\0', k), str = RO.slice(k, zr).join('');
  RO.forEach((c, i) => { const o = during(t0, i / 16, i / 16 + 0.25), zero = c === '\\0', lit = at(3) > 0 && i >= k && i <= zr; box(g, c, x0 + i * w, 100, w - 3, 32, { c: zero ? 'red' : lit ? 'yellow' : 'blue', fill: lit ? 0.45 : 0.2, size: 14, o }); code(g, (c === '\\0' ? 0 : c.charCodeAt(0)).toString(16).padStart(2, '0'), x0 + i * w + 13, 146, { size: 12, c: 'soft', o }); });
  code(g, `0x${B0.toString(16)}`, x0, 82, { ...left, size: 12, c: 'soft', o: t0 });
  const px = x0 + k * w + 13, o1 = at(1); arrow(g, [px, 210], [px, 166], { o: o1, upto: o1 }); code(g, `p${k ? ` + ${k}` : ''} = 0x${(B0 + k).toString(16)}`, Math.min(300, Math.max(100, px)), 226, { size: 15, bold: true, c: 'yellow', o: o1 });
  const o2 = at(2); if (o2 > 0) { const c = RO[k]; code(g, `${k ? `*(p + ${k})` : '*p'} reads 0x${(c === '\\0' ? 0 : c.charCodeAt(0)).toString(16).padStart(2, '0')}`, 200, 40, { size: 15, c: 'ink', o: o2 }); }
  const o3 = at(3); if (o3 > 0) foot(g, str ? `puts prints "${str}"` : 'puts prints an empty line', { o: o3 }); if (hand) words(g, 'the pointer is only a number', 200, 62, { o: end });
});

const WHO = [['compiler', 'one .c file'], ['linker ld', 'all your .o files'], ['kernel', 'the program file'], ['loader ld.so', 'every library']];
const FACT = [['a jump inside one function', 0], ['a call into another .o file', 1], ['where a PIE program sits', 2], ['a function inside a library', 3]];
lesson('1.2', 'Four programs before main', [
  'Each tool that handles a program faces the same question: at what address is this? The compiler sees one file. A jump inside it is settled; for the rest it leaves a hole and a note.',
  'The linker sees all your object files. It chooses a definition for every name, which is resolution, and writes the addresses it now knows into the holes, which is relocation.',
  'These two run once, when you build. At every start the kernel maps the program and the loader into memory, and chooses where a position-independent program sits.',
  'Last, the loader maps the libraries. Only now does anyone know where a library function is, and the last holes are filled.',
  'Step through the four. Each one knows more than the one before, and what it cannot know it passes on as a note.',
], [slide('s', 'stage', 1, 4, 2)], (g, at, v, { hand, end }) => {
  const s = hand ? v.s - 1 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, grow = (i) => (hand ? 1 : i === 0 ? during(at(0), 0, 0.4) : at(i));
  WHO.forEach(([n, sees], i) => { const o = grow(i), x = 8 + i * 98; band(g, n, x, 30, 90, 34, { c: i < 2 ? 'blue' : 'green', fill: i === s ? 0.5 : 0.15, o, size: 13, textc: 'ink' }); words(g, sees, x + 45, 78, { size: 11, o }); if (i) arrow(g, [x - 8, 47], [x, 47], { c: 'soft', o, w: 1.5 }); });
  words(g, 'when you build', 102, 14, { c: 'blue', size: 12, o: grow(1) }); words(g, 'at every start', 298, 14, { c: 'green', size: 12, o: grow(2) });
  FACT.forEach(([f, k], i) => { const y = 122 + i * 34, known = s >= k, o = during(at(0), 0.3 + i * 0.1, 0.6 + i * 0.1); words(g, f, 24, y, { ...left, size: 14, c: known ? 'ink' : 'soft', o }); code(g, known ? 'known' : 'a note', 376, y, { ...right, size: 13, bold: known, c: known ? 'yellow' : 'red', o }); });
  foot(g, ['holes and notes', 'resolution, then relocation', 'two files mapped', 'the last holes filled'][s], { y: 272, o: hand ? end : 1 });
});

const SRC = [['void run(void) {...}', 0], ['const int max = 9;', 1], ['int limit = 100;', 2], ['int total;', 3], ['  int local = 5;', 4]], BIN = [['.text', 'r-x', 'T'], ['.rodata', 'r--', 'R'], ['.data', 'rw-', 'D'], ['.bss', 'rw-', 'B']];
const WHY = ['code: read and execute', 'a constant: read only', 'a value to store: read and write', 'zero: no bytes in the file', 'a local: on the stack, in no section'];
lesson('1.3', 'Where each line of C lands', [
  'Five lines of one C file. Once compiled, each kind of thing has its own place in the object file: a section.',
  ['Code goes to .text, which will be mapped for reading and running. Text that cannot change goes to .rodata.', 3],
  ['A global with a starting value goes to .data: the value has to be stored. A global that starts at zero goes to .bss, and the file records only its size.', 4],
  'A local variable lives on the stack while its function runs. It is in no section and has no symbol.',
  'Choose a line. nm prints T, R, D or B for the section, in lower case when the name is static.',
], [slide('n', 'line', 1, 5, 3)], (g, at, v, { hand, end }) => {
  const done = (i) => (hand ? 1 : i < 2 ? during(at(1), i * 0.45, i * 0.45 + 0.5) : i < 4 ? during(at(2), (i - 2) * 0.45, (i - 2) * 0.45 + 0.5) : 0), cur = hand ? v.n - 1 : -1;
  BIN.forEach(([n, p], i) => { const o = during(at(0), 0.3 + i * 0.1, 0.6 + i * 0.1), y = 22 + i * 56; band(g, '', 236, y, 150, 46, { c: i ? (i === 1 ? 'green' : 'yellow') : 'blue', fill: cur === i ? 0.4 : 0.12, o }); code(g, n, 244, y + 12, { ...left, size: 13, bold: true, o }); code(g, p, 378, y + 12, { ...right, size: 12, c: 'soft', o }); });
  SRC.forEach(([s, k], i) => { const t = done(i), o = during(at(0), i * 0.1, i * 0.1 + 0.3), home = [14, 44 + i * 40], to = k < 4 ? [244, 22 + k * 56 + 32] : home, p = mix(home, to, t), stay = k === 4; code(g, s.trim(), p[0], p[1], { ...left, size: t > 0.5 && !stay ? 11 : 13, c: stay && (at(3) > 0 || cur === 4) ? 'red' : cur === i ? 'yellow' : 'ink', o }); });
  if (at(3) > 0) words(g, 'on the stack', 14, 228, { ...left, c: 'red', o: at(3) });
  if (hand) foot(g, `${WHY[cur]}${cur < 4 ? `, nm says ${BIN[cur][2]}` : ''}`, { size: 13, o: end });
});

lesson('1.4', 'One copy in memory', [
  'Three programs linked statically. Each file carries its own copy of the library code it uses, on disk and again in memory.',
  'Fix a bug in the library, and every one of them must be built again to get the fix.',
  ['Shared: the library stays in its own file. Every process maps that one file, so its read-only pages are in memory once.', 4],
  'The price: a program can no longer know, when it is built, where its library functions will be when it runs. So the file must carry notes that let the loader find them.',
  'Add programs. The static total grows with every one; the shared library is counted once.',
], [slide('n', 'programs', 1, 8, 3), slide('lib', 'library, pages', 50, 400, 200, 10)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 3, lib = hand ? v.lib : 200, sh = hand ? 1 : at(2), w = Math.min(40, 300 / n - 6), bug = hand ? 0 : at(1) * (1 - at(2));
  range(n, (i) => { const x = 20 + i * (w + 6), o = hand ? 1 : during(at(0), i * 0.15, i * 0.15 + 0.4); band(g, '', x, 44, w, 30, { c: 'blue', o }); const y = mix(78, 170, sh), ww = mix(w, 0, sh); if (sh < 0.98) band(g, '', x, 78, w, 44, { c: bug > 0.5 ? 'red' : 'green', fill: 0.45, o: o * (1 - sh) }); if (sh > 0) arrow(g, [x + w / 2, 78], [mix(x + w / 2, 60 + 20 * i * (6 / n), 1), y], { c: 'green', o: sh, upto: sh, w: 1.5 }); void ww; });
  words(g, 'own code', 384, 59, { ...right, c: 'blue', size: 12 }); if (sh < 0.5) words(g, 'copy of the library', 384, 100, { ...right, c: bug > 0.5 ? 'red' : 'green', size: 12, o: 1 - sh });
  if (sh > 0) { band(g, 'one library file', 40, 172, 200, 40, { c: 'green', fill: 0.45, o: sh, textc: 'ink' }); }
  if (bug > 0.5) foot(g, `${n} rebuilds for one fix`, { c: 'red', y: 150, o: bug });
  if (at(3) > 0 && !hand) foot(g, 'but where is it? unknown until the program starts', { c: 'red', y: 240, size: 13, o: at(3) });
  if (hand || at(0) > 0.6) code(g, hand || sh > 0.5 ? `static ${n * lib} pages   shared ${lib}` : `library code in memory: ${n} × ${lib} = ${n * lib} pages`, 200, 276, { size: 13, c: 'yellow', bold: true, o: hand ? end : during(at(0), 0.6, 1) });
});
void brace; void stack;
export default L;
