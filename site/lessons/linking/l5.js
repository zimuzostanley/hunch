// Chapter 5: the ELF file.
import { arrow, band, bend, code, during, film, foot, left, mix, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);
/** The beat that is showing, of n. */
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const hx = (n) => `0x${n.toString(16)}`;

const FIELDS = [['7f 45 4c 46', 'the magic number: 0x7f, E, L, F'], ['02 01 … 3e 00', '64-bit, low byte first, kind, x86-64'], ['entry  0x1040', 'the first instruction to run'], ['phoff  0x40', 'where the program headers start'], ['shoff  0x3a10', 'where the section headers start'], ['phnum, shnum', 'how many entries each table has']];
lesson('5', 'The first 64 bytes', [
  'Every ELF file starts with a header of 64 bytes. Its first four are always the same: 0x7f, then the letters E, L, F.',
  'Next it says what follows: 64-bit or 32-bit, which byte order, which processor, and whether this is an object file, a program or a library.',
  'Then one address: the entry point, where the first instruction to run sits.',
  'Then two offsets into the file. The first leads to the program header table, which the kernel reads. It comes straight after the header, at 0x40.',
  'The second leads to the section header table, which the linker and other tools read. It usually comes last in the file.',
  'Beside each offset is a count. A program header is 56 bytes, 0x38, so the table ends at its offset plus count times 0x38.',
  'Change the number of program headers and see where their table ends.',
], [slide('n', 'program headers', 2, 14, 13)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 13, cur = hand ? 6 : beat(at, 6), y0 = 26;
  words(g, 'the file', 62, 13, { size: 12 });
  band(g, 'header', 22, y0, 80, 26, { c: 'yellow', o: 0.35 + 0.65 * at(0), size: 12, fill: 0.35 });
  band(g, n > 3 ? 'program hdrs' : '', 22, y0 + 26, 80, 5 * n, { c: 'green', o: hand ? 1 : at(3), size: 11, fill: 0.3 });
  band(g, 'sections', 22, y0 + 96, 80, 108, { c: 'soft', o: 0.55, size: 12 });
  band(g, 'section hdrs', 22, 230, 80, 44, { c: 'blue', o: hand ? 1 : at(4), size: 11, fill: 0.3 });
  FIELDS.forEach(([a, b], i) => { const o = hand ? 1 : i < cur ? 0.7 : i === cur ? at(i) : 0; code(g, a, 138, 34 + i * 38, { ...left, size: 13, c: i === cur ? 'yellow' : 'ink', o }); words(g, b, 138, 50 + i * 38, { ...left, size: 11, o }); });
  bend(g, [134, 148], [104, y0 + 34], 14, { c: 'green', o: hand ? 0.8 : at(3), upto: hand ? 1 : at(3) });
  bend(g, [134, 186], [104, 250], -18, { c: 'blue', o: hand ? 0.8 : at(4), upto: hand ? 1 : at(4) });
  foot(g, `0x40 + ${n} × 0x38 = ${hx(64 + 56 * n)}`, { o: hand ? 0.5 + 0.5 * end : at(5), y: 284, size: 13, mono: true });
});

const CHAIN = [['kernel, loader', 'jump to the entry point', 'soft'], ['_start', 'from crt1.o: finds argc, argv', 'yellow'], ['__libc_start_main', 'prepares the C library', 'blue'], ['constructors', 'listed in .init_array', 'blue'], ['main', 'your code, at last', 'green'], ['exit', 'atexit functions, then the end', 'blue']];
lesson('5.1', 'Before main, and after', [
  'The entry point in the header is not main. It is _start: a few instructions that gcc adds to every program, from a file called crt1.o.',
  '_start finds argc and argv, which the kernel left on the stack, and calls __libc_start_main in the C library.',
  'That function gets the library ready and runs the constructors: code that asked to run before main.',
  'Only then does it call main.',
  'When main returns, the value it returned is passed to exit. That runs what was registered with atexit and asks the kernel to end the process.',
  'Leave the start files out and main becomes the first code to run. Nobody called it, so when it returns there is nowhere to go: the program crashes.',
  'Step along the chain.',
], [slide('s', 'step', 1, 6, 2)], (g, at, v, { hand, end }) => {
  const b = beat(at, 6), lost = hand ? 0 : at(5), cur = hand ? v.s - 1 : Math.min(5, b + 1), t = hand ? end : b < 5 ? at(b) : 1;
  CHAIN.forEach(([n, note, c], i) => { const y = 14 + i * 44, o = (i < cur ? 0.75 : i === cur ? 0.35 + 0.65 * t : 0.25) * (i === 4 || !lost ? 1 : 1 - 0.8 * lost);
    band(g, n, 30, y, 160, 30, { c, o, size: 13, mono: i > 0, fill: i === cur ? 0.4 : 0.18 }); words(g, note, 202, y + 15, { ...left, size: 11, o: Math.min(1, o + 0.1) });
    if (i < 5) arrow(g, [110, y + 31], [110, y + 43], { c: 'soft', o: (i < cur ? 0.8 : 0.2) * (1 - lost), w: 1.5 }); });
  if (lost > 0) { bend(g, [30, 205], [40, 276], 16, { c: 'red', o: lost, upto: lost }); words(g, 'returns to nobody', 110, 286, { size: 13, c: 'red', o: lost, bold: true }); }
});

lesson('5.2', 'Offset in the file, address in memory', [
  'The section header table has one line per section: its name, its offset in the file, and its size.',
  'A section that the running program needs has an address as well: the place where its bytes will be in memory.',
  'Offset and address need not be equal. Here .data sits 0x1000 further on in memory than in the file. Inside a section nothing shifts: a byte keeps its distance from the start.',
  'So to turn one into the other, find the section, take the distance from its start, and add it to the other start.',
  'A section with address 0 is never loaded. The full symbol table is one: it is there for tools.',
  'Move the byte through .data. Its offset and its address change together.',
], [slide('d', 'distance into .data', 0, 56, 24, 8)], (g, at, v, { hand, end }) => {
  const d = hand ? v.d : 24, yd = 4 + (d / 64) * 44, o1 = hand ? 1 : at(1), o2 = hand ? 1 : at(2);
  words(g, 'the file', 123, 16, { size: 12 }); words(g, 'memory', 277, 16, { size: 12, o: 0.3 + 0.7 * o1 });
  [['.text', 34, 60, 'blue', '0x1040'], ['.data', 104, 52, 'green', '0x3010'], ['.symtab', 166, 50, 'soft', '0x3080']].forEach(([n, y, h, c, off], i) => { band(g, n, 78, y, 90, h, { c, o: 0.4 + 0.6 * at(0), size: 12, mono: true, fill: i === 2 ? 0.1 + 0.3 * at(4) : 0.25 }); code(g, off, 72, y + 8, { ...right, size: 11, c: 'soft', o: at(0) }); });
  [['.text', 34, 60, 'blue', '0x1040'], ['.data', 134, 52, 'green', '0x4010']].forEach(([n, y, h, c, a]) => { band(g, n, 232, y, 90, h, { c, o: o1, size: 12, mono: true, fill: 0.25 }); code(g, a, 328, y + 8, { ...left, size: 11, c: 'soft', o: o1 }); });
  arrow(g, [170, 64], [230, 64], { c: 'blue', o: 0.7 * o1, upto: o1, w: 1.5 }); arrow(g, [170, 130], [230, 160], { c: 'green', o: 0.7 * o1, upto: o1, w: 1.5 });
  [[78, 104], [150, 104], [232, 134], [304, 134]].forEach(([x, y]) => g.line([[x, y + yd], [x + 18, y + yd]], { c: 'yellow', w: 3, o: o2 }));
  words(g, 'address 0: not loaded', 277, 208, { size: 12, c: 'soft', o: hand ? 0.8 : at(4) });
  code(g, `0x3010 + ${hx(d)} = ${hx(0x3010 + d)}`, 123, 240, { size: 12, c: 'yellow', o: hand ? 1 : at(3) }); code(g, `0x4010 + ${hx(d)} = ${hx(0x4010 + d)}`, 277, 262, { size: 12, c: 'yellow', o: hand ? 0.5 + 0.5 * end : at(3) });
});

lesson('5.3', 'Room without bytes', [
  'A global that starts with a value has to be stored in the file. It lives in .data, and when the program starts those bytes are mapped into memory.',
  'A global that starts at zero needs no stored bytes. The file only records how much room it wants. That section is .bss, and its type is NOBITS.',
  'So the line for this segment carries two sizes. FileSiz: the bytes to take from the file. MemSiz: the room in memory. The loader fills the difference with zeros.',
  'Now give one element of a zero array a value. The whole array must be stored: it moves to .data, and the file grows by its full size.',
  'Change the size of the array, and whether it is all zero.',
], [slide('n', 'array size, in KiB', 1, 8, 4), slide('z', 'elements that are not zero', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 4, nz = hand ? v.z : at(3), U = 16, hd = 30 + nz * n * U, hb = 14 + (1 - nz) * n * U, y0 = 44, fs = 0x10 + (nz >= 0.5 ? n * 0x400 : 0), ms = 0x18 + n * 0x400, o1 = hand ? 1 : at(1), o2 = hand ? 1 : at(2);
  words(g, 'in the file', 105, 22, { size: 12 }); words(g, 'in memory', 295, 22, { size: 12 });
  band(g, '.data', 55, y0, 100, hd, { c: 'blue', o: 0.4 + 0.6 * at(0), size: 12, mono: true, fill: 0.3 }); band(g, '.data', 245, y0, 100, hd, { c: 'blue', o: 0.4 + 0.6 * at(0), size: 12, mono: true, fill: 0.3 });
  arrow(g, [158, y0 + 15], [242, y0 + 15], { c: 'blue', o: 0.4 + 0.5 * at(0), upto: hand ? 1 : at(0), w: 1.5 });
  band(g, hb > 26 ? '.bss: zeros' : '', 245, y0 + hd, 100, hb, { c: 'green', o: o1, size: 12, mono: true, fill: 0.3 }); if (hb <= 26) code(g, '.bss', 352, y0 + hd + hb / 2, { ...left, size: 11, c: 'green', o: o1 });
  words(g, '.bss: a size, no bytes', 105, y0 + hd + 14, { size: 11, c: 'green', o: o1 });
  code(g, `FileSiz ${hx(fs)}`, 105, 250, { size: 13, c: 'blue', o: o2 }); code(g, `MemSiz ${hx(ms)}`, 295, 250, { size: 13, c: 'green', o: o2 });
  foot(g, nz >= 0.5 ? 'the array is stored in the file' : 'the array costs the file nothing', { o: hand ? 0.5 + 0.5 * end : Math.max(at(3), 0), y: 280, size: 13 });
});

const SECS = ['.interp', '.dynsym', '.rela.plt', '.plt', '.text', '.rodata', '.eh_frame', '.dynamic', '.got', '.data', '.bss'];
const HEADS = [['LOAD  R', 0, 2, 'soft', 'read-only tables'], ['LOAD  R E', 3, 4, 'blue', 'code'], ['LOAD  R', 5, 6, 'soft', 'constants'], ['LOAD  RW', 7, 10, 'green', 'data'], ['INTERP', 0, 0, 'yellow', 'the path of the loader'], ['DYNAMIC', 7, 7, 'yellow', 'the table the loader reads'], ['GNU_RELRO', 7, 8, 'yellow', 'a range to lock later']];
lesson('5.4', 'The kernel\'s table', [
  'The same file has a second table, for the kernel. The kernel does not care about sections. Its table lists segments: stretches of the file to put into memory.',
  'A LOAD line says: take these bytes of the file, put them at this address, with these rights. R is read, W is write, E is execute.',
  'The linker has sorted the sections by the rights they need, so four LOAD lines cover them all: tables, code, constants, data.',
  'The other lines map nothing. They point into what the LOAD lines brought in: at the loader\'s path, at its table, at a range to lock.',
  'What no line covers is never in memory. The full symbol table sits at the end of the file, outside every segment.',
  'Step through the lines of the table and see what each one covers.',
], [slide('s', 'line', 1, 7, 2)], (g, at, v, { hand, end }) => {
  const cur = hand ? v.s - 1 : -1, y = (i) => 14 + i * 20, lit = (i) => (hand ? i >= HEADS[cur][1] && i <= HEADS[cur][2] : false);
  SECS.forEach((s, i) => band(g, s, 24, y(i), 96, 18, { c: lit(i) ? 'yellow' : 'soft', o: hand ? (lit(i) ? 1 : 0.45) : 0.45 + 0.35 * at(0), size: 11, mono: true, fill: lit(i) ? 0.4 : 0.15 }));
  band(g, '.symtab', 24, y(11) + 4, 96, 18, { c: 'red', o: hand ? 0.5 : 0.35 + 0.65 * at(4), size: 11, mono: true, fill: 0.15 }); words(g, 'in no segment', 170, y(11) + 13, { size: 11, c: 'red', o: hand ? 0.6 : at(4) });
  HEADS.forEach(([n, a, b, c], i) => { const load = i < 4, o = hand ? (i === cur ? 0.5 + 0.5 * end : 0.3) : load ? (i === 1 ? Math.max(at(0) * 0.5, at(1)) : at(0) * 0.5 + 0.5 * during(at(2), i / 5, i / 5 + 0.3)) : at(3);
    band(g, n, load ? 126 : i === 6 ? 298 : 216, y(a), load ? 84 : i === 6 ? 84 : 76, (b - a + 1) * 20 - 2, { c, o, size: 11, mono: true, fill: load ? 0.3 : 0.2 }); });
  foot(g, hand ? `${HEADS[cur][0].replace('  ', ' ')}: ${HEADS[cur][4]}` : 'these bytes, at this address, with these rights', { o: hand ? 1 : at(1) * (1 - at(2)), y: 283, size: 12 });
});

const RIGHTS = [['.dynsym', 'r--', 'soft', 'looked up, never changed'], ['.text', 'r-x', 'blue', 'run, never changed'], ['.rodata', 'r--', 'soft', 'constants'], ['.dynamic', 'lock', 'yellow', 'the loader writes it'], ['.got', 'lock', 'yellow', 'the loader writes it'], ['.data', 'rw-', 'green', 'yours to change'], ['.bss', 'rw-', 'green', 'yours to change']];
lesson('5.5', 'Who may do what', [
  'A section gets the rights of the segment it lies in. .text is in the segment marked R E: it can be run, and nothing can change it.',
  'The lookup tables and the constants are read-only. A write to them stops the program on the spot.',
  '.data and .bss are in the RW segment: written freely, never run. No segment is both writable and executable, so bytes that someone sneaks in cannot be run.',
  'The front of the RW segment is special. .dynamic and .got hold addresses that only the loader can work out, so it has to write them.',
  'When the loader has finished, it asks the kernel to lock that part. The line GNU_RELRO marks the range. From then on it is read-only.',
  'Pick a section, and say whether the loader has finished.',
], [slide('s', 'section', 1, 7, 4), slide('f', 'loader finished', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), locked = hand ? v.f : at(4), hot = hand ? [v.s - 1] : [[1], [0, 2], [5, 6], [3, 4], [3, 4]][b], t = hand ? end : at(b);
  RIGHTS.forEach(([n, r, c, note], i) => { const y = 20 + i * 33, on = hot.includes(i), o = on ? 0.45 + 0.55 * t : 0.4;
    band(g, n, 28, y, 120, 28, { c, o, size: 12, mono: true, fill: on ? 0.4 : 0.18 });
    if (r === 'lock') { code(g, 'rw-', 178, y + 14, { size: 14, c: 'green', o: o * (1 - locked) }); code(g, 'r--', 178, y + 14, { size: 14, c: 'soft', o: o * locked }); } else code(g, r, 178, y + 14, { size: 14, c: r === 'r-x' ? 'blue' : r === 'rw-' ? 'green' : 'soft', o });
    words(g, r === 'lock' && locked > 0.5 ? 'locked' : note, 214, y + 14, { ...left, size: 11, o: on ? t : 0.3 }); });
  g.rect(22, 114, 182, 68, { c: 'yellow', fill: 0, w: 1.5, o: hand ? 0.35 + 0.5 * locked : at(4) }); code(g, 'GNU_RELRO', 392, 149, { ...right, size: 12, c: 'yellow', o: hand ? 0.35 + 0.5 * locked : at(4) });
  if (!hand && b === 2) words(g, 'never w and x together', 290, 268, { size: 12, c: 'green', o: at(2) * (1 - at(3)) });
});

const PX = (a) => 20 + ((a - 0x3000) / 0x1000) * 90;
lesson('5.6', 'Whole pages only', [
  'Memory is handed out in pages of 4096 bytes: 0x1000. A segment rarely starts or ends on a page boundary. This one starts at 0x3e00.',
  'A mapping must start on a boundary, so the loader rounds the start down, to 0x3000. The file offset goes down by the same 0xe00, and the bytes in front come along.',
  'It rounds the end of the file part up, to 0x5000. The linker has made a byte\'s offset and its address agree in their last three hex digits. That is why both could go down together.',
  'After the last byte of the file part, the page holds whatever came next in the file. That is where .bss begins, so the loader wipes it to zero.',
  'If .bss runs past the page, the loader asks for fresh pages that belong to no file. Those are zero from the start.',
  'Change the two sizes. Watch the mapping, the wiped part and the fresh pages.',
], [slide('f', 'FileSiz, in units of 0x100', 1, 20, 5), slide('b', '.bss, in units of 0x100', 0, 24, 21)], (g, at, v, { hand, end }) => {
  const va = 0x3e00, fend = va + (hand ? v.f : 5) * 0x100, mend = fend + (hand ? v.b : 21) * 0x100, fpage = Math.ceil(fend / 0x1000) * 0x1000, mpage = Math.max(fpage, Math.ceil(mend / 0x1000) * 0x1000), H = hand ? 1 : 0;
  range(5, (i) => { const x = PX(0x3000 + i * 0x1000); [[50, 84], [122, 162], [200, 236]].forEach(([a, b]) => g.line([[x, a], [x, b]], { c: 'soft', w: 1, o: 0.3 + 0.4 * Math.max(H, at(0)) })); code(g, hx(0x3000 + i * 0x1000), Math.min(Math.max(x, 42), 358), 40, { size: 11, c: 'soft' }); });
  words(g, 'the segment', 64, 74, { size: 12, o: 0.5 + 0.5 * Math.max(H, at(0)) });
  band(g, PX(fend) - PX(va) > 44 ? 'file' : '', PX(va), 88, PX(fend) - PX(va), 30, { c: 'blue', o: 0.4 + 0.6 * Math.max(H, at(0)), size: 12, fill: 0.35 });
  band(g, PX(mend) - PX(fend) > 44 ? '.bss' : '', PX(fend), 88, PX(mend) - PX(fend), 30, { c: 'green', o: 0.4 + 0.6 * Math.max(H, at(0)), size: 12, mono: true, fill: 0.25 });
  words(g, 'the mapping', 64, 152, { size: 12, o: Math.max(H, at(1)) });
  const a = hand ? 0x3000 : mix(va, 0x3000, at(1)), e = hand ? fpage : mix(fend, fpage, at(2));
  band(g, '', PX(a), 166, PX(e) - PX(a), 30, { c: 'blue', o: Math.max(H, at(1)), size: 12, fill: 0.2 }); const kept = mend > fend && Math.max(H, at(3)) > 0 ? PX(fend) : PX(e); if (kept - PX(a) > 84) words(g, 'from the file', (PX(a) + kept) / 2, 181, { size: 12, c: 'blue', o: Math.max(H, at(1)) });
  if (mend > fend) { g.rect(PX(fend), 166, PX(fpage) - PX(fend), 30, { c: 'red', fill: 0.35, w: 1.5, o: Math.max(H, at(3)) }); if (PX(fpage) - PX(fend) > 34) words(g, 'wiped', (PX(fend) + PX(fpage)) / 2, 181, { size: 11, c: 'red', o: Math.max(H, at(3)) }); }
  if (mpage > fpage) band(g, 'fresh', PX(fpage), 166, PX(mpage) - PX(fpage), 30, { c: 'green', o: Math.max(H, at(4)), size: 12, fill: 0.3 });
  code(g, `mmap ${hx(fpage - 0x3000)}`, 70, 262, { size: 12, c: 'blue', o: Math.max(H, at(2)) }); code(g, `wiped ${hx(mend > fend ? fpage - fend : 0)}`, 200, 262, { size: 12, c: 'red', o: hand ? 0.5 + 0.5 * end : at(3) }); code(g, `fresh ${hx(Math.max(0, mend - fpage))}`, 326, 262, { size: 12, c: 'green', o: Math.max(H, at(4)) });
});

lesson('5.7', 'What strip takes away', [
  'When the linker has written a file, it hashes the result and stores the hash in a note: the build ID. The note is in the part that gets loaded, so even a crash dump carries it.',
  'Behind the loaded part come things that only tools read: the full symbol table, and with -g the debug information, often the largest part of all.',
  'strip --strip-debug removes the debug sections. The names of functions stay, so a backtrace still reads well.',
  'Plain strip removes the full symbol table too. The program runs as before: the loader uses the small table .dynsym, which is in the loaded part.',
  'The build ID has not changed. Keep the debug information in a second file, and a debugger finds the right one by its ID.',
  'Choose how much to strip.',
], [slide('s', 'nothing, --strip-debug, strip', 0, 2, 1)], (g, at, v, { hand, end }) => {
  const dbg = hand ? (v.s >= 1 ? 0 : 1) : Math.min(at(1), 1 - at(2)), sym = hand ? (v.s >= 2 ? 0 : 1) : Math.min(at(1), 1 - at(3)), size = 14 + (sym > 0.5 ? 3 : 0) + (dbg > 0.5 ? 22 : 0), pair = hand ? 0 : at(4);
  words(g, 'app', 40, 58, { size: 13, c: 'ink' });
  band(g, 'loaded part', 20, 72, 130, 40, { c: 'blue', size: 12, fill: 0.25 }); band(g, 'ID', 26, 78, 26, 28, { c: 'yellow', o: 0.5 + 0.5 * (hand ? end : Math.max(at(0) * (1 - at(1)), pair)), size: 11, fill: 0.5 });
  band(g, '.symtab', 152, 72, 62, 40, { c: 'green', o: sym, size: 11, mono: true, fill: 0.25 }); band(g, '.debug_…', 216, 72, 164, 40, { c: 'soft', o: dbg, size: 12, mono: true, fill: 0.2 });
  code(g, `${size} KiB`, 340, 58, { size: 13, c: 'yellow', o: hand ? 1 : Math.max(at(1), 0.01) });
  code(g, 'BuildID 3f9a1c07…', 62, 132, { ...left, size: 12, c: 'yellow', o: hand ? 0.8 : Math.max(at(0), 0) });
  words(g, 'app.debug', 62, 172, { ...left, size: 13, c: 'ink', o: pair }); band(g, 'ID', 26, 192, 26, 28, { c: 'yellow', o: pair, size: 11, fill: 0.5 }); band(g, '.symtab', 58, 186, 62, 40, { c: 'green', o: pair, size: 11, mono: true, fill: 0.25 }); band(g, '.debug_…', 122, 186, 164, 40, { c: 'soft', o: pair, size: 12, mono: true, fill: 0.2 });
  arrow(g, [39, 110], [39, 188], { o: pair, upto: pair }); foot(g, 'same ID: they belong together', { o: pair, y: 262, size: 13 });
  if (hand) foot(g, ['nothing removed', 'a backtrace still has names', 'runs the same; names are gone'][v.s], { o: 0.5 + 0.5 * end, y: 262, size: 13 });
});
export default L;
