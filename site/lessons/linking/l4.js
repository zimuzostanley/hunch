// Chapter 4: the static linker.
import { arrow, band, bend, box, code, during, film, foot, left, mix, play, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);

const JOBS = ['read the inputs', 'choose a definition for each name', 'decide on stubs and slots', 'merge sections, give addresses', 'fill the holes', 'write .dynamic', 'write the headers, set the entry'];
const PARTS = [['headers', 6, 'soft'], ['.text', 3, 'blue'], ['stubs', 2, 'yellow'], ['slots', 2, 'yellow'], ['.dynamic', 5, 'green'], ['.data', 3, 'blue']];
lesson('4', 'What the linker does', [
  'The linker is handed object files and the names of libraries. First it reads them: all of each object file, but from a shared library only the list of names it offers.',
  'Then it settles every name. Each use must find one definition, in an object file or in a library.',
  'A function that lives in a shared library cannot be called directly. For each one the linker plans a stub and a slot, with a note for the loader to fill the slot. These take room, so they must be counted now.',
  'Now it knows everything the program contains. It lays the pieces out, .text with .text and .data with .data, stubs and slots among them, and gives everything an address.',
  'With addresses in hand it goes through the notes and fills the holes: a call to your own function gets the distance to it, a call to a library function the distance to its stub.',
  'It writes .dynamic, the table the loader reads first: which libraries are needed, and where the notes are.',
  'Last come the headers that describe the finished file to the kernel, and the entry point: the address of _start.',
  'Step through the seven jobs. The first five each need what the one before produced. The last two need only the addresses.',
], [slide('s', 'job', 1, 7, 3)], (g, at, v, { hand, end }) => {
  const cur = hand ? v.s - 1 : Math.max(0, ...range(7, (i) => (at(i) > 0 ? i : 0))), t = hand ? 1 : at(cur);
  JOBS.forEach((j, i) => { const o = i <= cur ? 1 : 0.28; code(g, String(i + 1), 18, 34 + i * 30, { size: 13, c: i === cur ? 'yellow' : 'soft', o }); words(g, j, 34, 34 + i * 30, { ...left, size: 13, c: i === cur ? 'yellow' : 'ink', o: i === cur ? (hand ? 0.5 + 0.5 * end : 0.4 + 0.6 * t) : o }); });
  words(g, 'the output file', 322, 22, { size: 12, c: 'soft' }); let y = 36;
  PARTS.forEach(([n, from, c]) => { const o = cur > from ? 1 : cur === from ? t : 0.12; band(g, n, 272, y, 100, 30, { c, o, size: 12, mono: n[0] === '.', fill: cur === from ? 0.45 : 0.2 }); y += 36; });
  if (cur === 4) code(g, 'e8 00.. → e8 1b..', 322, 268, { size: 11, c: 'yellow', o: t });
  if (cur < 2) words(g, cur ? 'U draw  →  T draw' : 'main.o  util.o  libx.so', 322, 268, { size: 11, c: 'yellow', o: t });
});

const up = (a, al) => Math.ceil(a / al) * al;
lesson('4.1', 'End to end, with gaps', [
  'Three object files each bring a piece of .data. The linker makes one .data out of them, in the order of the command line.',
  'The first piece goes at the start. The second would follow at once, but it asks to start at a multiple of 8.',
  ['So it moves up to the next multiple of 8. The bytes skipped are padding: they belong to nobody.', 3],
  'The third piece follows by the same rule. A symbol ends up at: start of the section, plus where its piece landed, plus its place inside the piece.',
  'Change the size of the first piece and what the second asks for. Watch the gap open and close.',
], [slide('a', 'size of the first piece', 1, 8, 5), slide('al', 'b.o asks for 2 to the', 0, 3, 3)], (g, at, v, { hand, end }) => {
  const sa = hand ? v.a : 5, al = hand ? 2 ** v.al : 8, sb = 6, sc = 4, ob = up(sa, al), oc = up(ob + sb, 4), U = 15, x0 = 20, yb = 170, slideIn = (k) => (hand ? 1 : during(at(k), 0, 0.7));
  range(29, (i) => { g.line([[x0 + i * U, yb + 34], [x0 + i * U, yb + (i % 4 ? 38 : 44)]], { c: 'soft', w: 1 }); if (i % 8 === 0) code(g, String(i), x0 + i * U, yb + 56, { size: 11, c: 'soft' }); });
  const P = [['a.o', sa, 0, 'blue', slideIn(0)], ['b.o', sb, ob, 'green', hand ? 1 : at(2)], ['c.o', sc, oc, 'yellow', slideIn(3)]];
  P.forEach(([n, size, off, c, t], i) => { const naive = i === 1 ? sa : off, sx = hand ? x0 + off * U : mix(40 + i * 120, x0 + (i === 1 ? mix(naive, off, at(2)) : off) * U, i === 1 ? slideIn(1) : t), sy = hand ? yb : mix(50, yb, i === 1 ? slideIn(1) : t), o = i === 0 ? during(at(0), 0, 0.3) + (hand ? 1 : 0) : i === 1 ? (hand ? 1 : Math.max(during(at(0), 0.1, 0.4), 0)) : hand ? 1 : during(at(0), 0.2, 0.5); band(g, n, sx, sy, size * U, 30, { c, o: Math.min(1, o), size: 12, mono: true, fill: 0.35 }); });
  if (ob > sa && (hand || at(2) > 0.5)) { g.rect(x0 + sa * U, yb, (ob - sa) * U, 30, { c: 'red', fill: 0.15, w: 1, o: hand ? 1 : during(at(2), 0.5, 1) }); words(g, `${ob - sa} padding`, x0 + (sa + ob) / 2 * U, yb - 12, { size: 11, c: 'red', o: hand ? 1 : during(at(2), 0.5, 1) }); }
  if (!hand && at(1) > 0 && at(2) < 1) words(g, 'b.o: a multiple of 8, please', 200, 120, { size: 13, c: 'green', o: at(1) * (1 - at(2)) });
  if (hand) words(g, `b.o asks for a multiple of ${al}`, 200, 120, { size: 13, c: 'green', o: end });
  foot(g, `b.o at ${ob}, c.o at ${oc}, size ${oc + sc}`, { o: hand ? end : at(3), y: 262, size: 13 });
});

const scene42 = (g, obj, o, t) => {
  band(g, '', 24, 70, 96, 64, { c: 'soft', o }); words(g, 'main.o', 72, 56, { o }); code(g, 'U draw', 72, 102, { size: 13, c: 'soft', o });
  band(g, '', 152, 70, 96, 64, { c: 'blue', o, fill: obj ? 0.45 : 0.12 }); words(g, 'util.o', 200, 56, { o }); code(g, obj ? 'T draw' : '(no draw)', 200, 102, { size: 13, c: obj ? 'blue' : 'soft', o });
  band(g, '', 280, 70, 96, 64, { c: 'green', o, fill: obj ? 0.12 : 0.45 }); words(g, 'libshape.so', 328, 56, { o }); code(g, 'T draw', 328, 102, { size: 13, c: 'green', o });
  bend(g, [72, 136], [obj ? 200 : 328, 136], -(obj ? 40 : 60), { c: obj ? 'blue' : 'green', o, upto: during(t, 0.1, 0.7) });
  foot(g, obj ? 'in the program: the address is fixed now' : 'left to the loader: NEEDED libshape.so', { c: obj ? 'blue' : 'green', o: o * during(t, 0.5, 1), y: 236, size: 13 });
};
lesson('4.2', 'One table of names', [
  'The linker keeps a single table of names for the whole link. main.o uses draw and does not define it, so draw waits in the table for a definition.',
  'A definition in an object file settles it for good. The code of draw becomes part of the program, and the call is a plain distance.',
  'A shared library may also define draw. An object file\'s definition still wins, wherever the two stand on the line.',
  'With only the library defining it, the linker is satisfied that someone will. It copies nothing: it records the library as needed and leaves the lookup to the loader.',
  'Take draw out of util.o and put it back. See who the call belongs to.',
], [slide('o', 'util.o defines draw', 0, 1, 1)], (g, at, v, { on, hand, end }) => {
  if (hand) { scene42(g, v.o, 1, 0.4 + 0.6 * end); return; }
  play(on, at, [(o, t) => { scene42(g, 1, o * 0.25, 0); words(g, 'draw: wanted', 72, 160, { c: 'yellow', o: o * t }); }, (o, t) => scene42(g, 1, o, t), (o, t) => scene42(g, 1, o, 0.6 + 0.4 * t), (o, t) => scene42(g, 0, o, t)]);
});

const RUN = [[['liba.a', 'libb.a'], [['draw'], ['ink'], []], [[], ['one.o'], ['one.o', 'three.o']], true], [['libb.a', 'liba.a'], [['draw'], ['draw'], ['ink']], [[], [], ['one.o']], false]];
const scene43 = (g, k, step, o, t) => {
  const [libs, want, got, ok] = RUN[k], items = ['main.o', ...libs];
  code(g, 'gcc', 30, 40, { size: 13, c: 'soft', o }); items.forEach((it, i) => band(g, it, 60 + i * 108, 24, 98, 32, { c: i === step ? 'yellow' : 'soft', fill: i === step ? 0.4 : 0.12, o, mono: true, size: 13, textc: 'ink' }));
  g.dot([109 + step * 108, 68], { c: 'yellow', r: 4, o });
  words(g, 'liba.a holds  one.o: defines draw, needs ink', 200, 96, { size: 12, c: 'soft', o }); words(g, 'libb.a holds  three.o: defines ink', 200, 114, { size: 12, c: 'soft', o });
  words(g, 'wanted', 60, 158, { ...left, size: 13, c: 'red', o }); code(g, want[step].join(' ') || 'nothing', 150, 158, { ...left, size: 15, bold: true, c: want[step].length ? 'red' : 'green', o: o * (0.4 + 0.6 * t) });
  words(g, 'taken', 60, 192, { ...left, size: 13, c: 'blue', o }); code(g, ['main.o', ...got[step]].join(' '), 150, 192, { ...left, size: 14, c: 'blue', o: o * (0.4 + 0.6 * t) });
  if (step === 2) foot(g, ok ? 'nothing wanted: it links' : 'ink is still wanted: no definition, the link fails', { c: ok ? 'green' : 'red', o: o * t, y: 244, size: 13 });
};
/** The two flags that change the rule: a group read in rounds (0), every member taken (1). */
const flags43 = (g, whole, o, t) => {
  code(g, whole ? '--whole-archive' : '--start-group', whole ? 110 : 150, 22, { ...left, size: 12, c: 'yellow', o }); code(g, whole ? '--no-whole-archive' : '--end-group', whole ? 380 : 354, 22, { ...right, size: 12, c: 'yellow', o });
  ['main.o', 'libb.a', 'liba.a'].forEach((it, i) => band(g, it, 40 + i * 108, 36, 98, 32, { c: i ? 'yellow' : 'soft', fill: i ? 0.3 : 0.12, o, mono: true, size: 13, textc: 'ink' }));
  if (!whole) { bend(g, [306, 72], [198, 72], 26, { c: 'yellow', o: o * t, upto: t, w: 1.5 }); words(g, 'round again', 200, 118, { size: 12, c: 'yellow', o: o * t }); }
  words(g, 'wanted', 60, 158, { ...left, size: 13, c: 'red', o }); code(g, whole ? 'does not matter' : 'nothing', 150, 158, { ...left, size: 15, bold: true, c: whole ? 'soft' : 'green', o: o * (0.4 + 0.6 * t) });
  words(g, 'taken', 60, 192, { ...left, size: 13, c: 'blue', o }); code(g, whole ? 'main.o + every member' : 'main.o one.o three.o', 150, 192, { ...left, size: 14, c: 'blue', o: o * (0.4 + 0.6 * t) });
  foot(g, whole ? 'it links, and carries what nobody uses' : 'it links, whichever archive comes first', { c: 'green', o: o * t, y: 244, size: 13 });
};
lesson('4.3', 'Left to right, and never back', [
  'An archive is a bag of object files. The linker does not take the bag: it takes out only the members that define a name wanted at that moment.',
  'It reads the line once, left to right. After main.o one name is wanted: draw.',
  'At liba.a, one.o defines draw and is taken. But one.o itself needs ink, so now ink is wanted.',
  'At libb.a, three.o defines ink and is taken. Nothing is wanted any more, and the program links.',
  ['Swap the two archives. At libb.a nobody wants ink yet, so nothing is taken. Then liba.a gives one.o, which wants ink, and the line is over.', 5],
  'There is a cure that needs no thought about order. Archives put between --start-group and --end-group are read round and round, until a round takes nothing new.',
  'Another flag drops the rule altogether: of every archive between --whole-archive and --no-whole-archive all members are taken, wanted or not. Close it: gcc adds archives of its own at the end of the line.',
  'Choose the order and step along the line. A library must come after whatever uses it.',
], [slide('k', 'liba first, or libb first', 0, 1, 0), slide('s', 'position on the line', 1, 3, 3)], (g, at, v, { on, hand, end }) => {
  if (hand) { scene43(g, v.k, v.s - 1, 1, 0.4 + 0.6 * end); return; }
  play(on, at, [(o, t) => scene43(g, 0, 0, o * (0.3 + 0.2 * t), 0), (o, t) => scene43(g, 0, 0, o, t), (o, t) => scene43(g, 0, 1, o, t), (o, t) => scene43(g, 0, 2, o, t), (o, t) => scene43(g, 1, Math.min(2, Math.floor(t * 3)), o, (t * 3) % 1 || 1), (o, t) => flags43(g, 0, o, t), (o, t) => flags43(g, 1, o, t)]);
});

lesson('4.4', 'A library nobody asked for', [
  'The line names two shared libraries. main.o calls into the first and never touches the second.',
  'Each library that is kept becomes a NEEDED entry, and the loader loads every NEEDED library at every start, used or not.',
  'With --as-needed the linker records a library only if it defines a name that is wanted when the linker reaches it. The second is dropped.',
  'The same rule can bite. A library named before the file that uses it is not wanted yet, is dropped, and then the name is never found.',
  'Let main.o use the second library or not, and turn --as-needed off and on.',
], [slide('u', 'main.o calls libb too', 0, 1, 0), slide('n', '--as-needed', 0, 1, 1)], (g, at, v, { hand, end }) => {
  const uses = hand ? v.u : 0, asn = hand ? v.n : at(2) > 0 ? 1 : 0, keepB = uses || !asn, o0 = during(at(0), 0, 0.5), drop = hand ? (keepB ? 0 : 1) : at(2);
  code(g, `gcc ${asn ? '' : '-Wl,--no-as-needed '}main.o -la -lb`, 200, 30, { size: 12, o: o0 });
  band(g, 'main.o', 30, 64, 90, 40, { c: 'soft', o: o0, mono: true, size: 13 }); band(g, 'liba.so', 160, 64, 90, 40, { c: 'green', o: o0, mono: true, size: 13 }); band(g, 'libb.so', 280, 64, 90, 40, { c: 'green', o: o0 * (1 - 0.7 * drop), mono: true, size: 13 });
  arrow(g, [122, 84], [158, 84], { o: o0, upto: during(at(0), 0.4, 1) }); if (uses) bend(g, [75, 106], [325, 106], -34, { o: 1 });
  words(g, 'NEEDED', 60, 170, { ...left, size: 13, c: 'yellow', o: hand ? 1 : at(1) }); ['liba.so', 'libb.so', 'libc.so.6'].forEach((n, i) => code(g, n, 150, 170 + i * 24, { ...left, size: 14, c: i === 1 && !keepB ? 'red' : 'ink', o: (hand ? 1 : during(at(1), i * 0.2, i * 0.2 + 0.4)) * (i === 1 ? 1 - 0.8 * drop : 1) }));
  if (drop > 0.5) words(g, 'dropped', 290, 194, { size: 12, c: 'red', o: drop });
  if (!hand && at(3) > 0) foot(g, 'gcc -la main.o: draw is never found', { c: 'red', o: at(3), y: 262, size: 13, mono: true });
  if (hand) foot(g, keepB ? (uses ? 'libb is used and kept' : 'libb is loaded at every start for nothing') : 'libb is dropped', { o: end, y: 262, size: 13 });
});

lesson('4.5', 'One copy of an inline function', [
  'An inline function lives in a header. Every file that uses it compiles its own copy, because no file can count on another to do it.',
  'Each copy sits in a section group marked COMDAT, and the group carries the function\'s name.',
  'The linker keeps the first group it meets under each name and drops the others whole. One copy is left, and every caller uses it.',
  'It does not compare them. If two files hold different bodies under one name, the first on the line wins and nobody is told.',
  'Add files. Copies are compiled in each, and one survives.',
], [slide('n', 'files using it', 2, 5, 3)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 3, w = Math.min(84, 340 / n - 8), drop = hand ? 1 : at(2), grp = hand ? 1 : at(1);
  range(n, (i) => { const x = 30 + i * (w + 8), o = hand ? 1 : during(at(0), i * 0.2, i * 0.2 + 0.4); band(g, `${'abcde'[i]}.o`, x, 40, w, 34, { c: 'blue', o, mono: true, size: 12 }); band(g, 'min()', x + 6, 82, w - 12, 30, { c: 'green', fill: 0.35, o: o * (i ? 1 - 0.85 * drop : 1), mono: true, size: 12 }); if (grp > 0) g.rect(x + 2, 78, w - 4, 38, { c: 'yellow', w: 1, o: grp * (i ? 1 - 0.85 * drop : 1) }); });
  words(g, 'a group named min', 200, 136, { size: 12, c: 'yellow', o: grp });
  band(g, 'the program: one min()', 100, 184, 200, 36, { c: 'green', o: drop, size: 13 }); if (drop > 0) arrow(g, [30 + w / 2, 118], [150, 182], { c: 'green', o: drop, upto: drop });
  if (!hand && at(3) > 0) foot(g, 'different bodies? the first wins, in silence', { c: 'red', o: at(3), y: 258, size: 13 });
  if (hand) foot(g, `${n} copies compiled, 1 kept, ${n - 1} dropped`, { o: end, y: 258, size: 13 });
});

lesson('4.6', 'A list nobody keeps', [
  'Three files each want to register something: a test, a command, a start-up hook. None of them knows the others exist.',
  'Each puts its record into a section with the same made-up name, here recs. The linker lays these pieces end to end, as it does with every section.',
  'And for a section whose name could be a C name, it defines two symbols on its own: __start_recs at the first byte and __stop_recs just past the last.',
  'A loop from one to the other visits every record, in the order of the command line. The list was made by the linker.',
  'Which section goes where is written in a linker script. GNU ld has one built in, and ld --verbose prints it. It also defines symbols of its own there, such as _edata and _end: the end of .data and the end of .bss.',
  'Register more records. The two symbols move apart, and the loop needs no change.',
], [slide('n', 'records in the middle file', 1, 4, 2)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 2, cnt = [1, n, 1], tot = n + 2, w = Math.min(50, 330 / tot), x0 = 200 - (tot * w) / 2, merge = hand ? 1 : at(1), sym = hand ? 1 : at(2), walk = hand ? end : at(3); let k = 0;
  cnt.forEach((c, f) => { const fx = 50 + f * 120; words(g, `${'abc'[f]}.o`, fx + 30, 30, { size: 13, o: during(at(0), f * 0.2, f * 0.2 + 0.4) }); range(c, (j) => { const tx = x0 + k * w, sx = fx + 30 - (c * w) / 2 + j * w, o = during(at(0), f * 0.2, f * 0.2 + 0.4); box(g, `${'abc'[f]}${j + 1}`, mix(sx, tx, merge), mix(44, 150, merge), w - 4, 30, { c: ['blue', 'green', 'yellow'][f], fill: 0.35, size: 12, o }); k++; }); });
  if (sym > 0) { arrow(g, [x0, 220], [x0, 186], { o: sym, upto: sym }); code(g, '__start_recs', Math.max(60, x0), 236, { size: 12, c: 'yellow', o: sym }); arrow(g, [x0 + tot * w, 220], [x0 + tot * w, 186], { o: sym, upto: sym }); code(g, '__stop_recs', Math.min(340, x0 + tot * w), 254, { size: 12, c: 'yellow', o: sym }); }
  if (walk > 0) g.dot([x0 + Math.min(tot - 0.5, walk * tot) * w, 138], { c: 'red', r: 5, o: 1 });
  code(g, 'recs', 200, 126, { size: 12, c: 'soft', o: merge });
  if (hand) foot(g, `${tot} records between the two symbols`, { o: end, y: 284, size: 13 }); else code(g, 'ld --verbose:   _edata = .;   _end = .;', 200, 284, { size: 12, c: 'soft', o: at(4) });
});

const scene47 = (g, lto, o, t) => {
  band(g, lto ? 'calc.o: the compiler\'s own form' : 'calc.o: machine code', 24, 40, 170, 34, { c: lto ? 'yellow' : 'blue', o, size: 11 }); band(g, lto ? 'main.o: the compiler\'s own form' : 'main.o: machine code', 206, 40, 170, 34, { c: lto ? 'yellow' : 'blue', o, size: 11 });
  code(g, 'scale(x) = 3 * x + 4', 109, 92, { size: 11, c: 'soft', o }); code(g, 'main: scale(5)', 291, 92, { size: 11, c: 'soft', o });
  band(g, lto ? 'the linker hands both back to the compiler' : 'the linker joins them', 80, 124, 240, 32, { c: 'soft', o: o * during(t, 0, 0.4), size: 12 }); arrow(g, [200, 158], [200, 182], { o, upto: during(t, 0.3, 0.6) });
  code(g, lto ? 'main:  mov $19, %eax   ret' : 'main:  mov $5, %edi   jmp scale', 200, 204, { size: 14, bold: true, c: lto ? 'green' : 'ink', o: o * during(t, 0.5, 1) });
  foot(g, lto ? '3 × 5 + 4 was done at build time' : 'the call is still there', { c: lto ? 'green' : 'yellow', o: o * during(t, 0.6, 1), y: 250, size: 13 });
};
lesson('4.7', 'Optimising across files', [
  'The compiler works on one file at a time. Compiling main.c, it knows that scale exists and nothing of what scale does, so it must call it.',
  'The linker cannot help. It joins machine code and fills holes; it does not look inside a function.',
  'With -flto the object files hold not machine code but the compiler\'s own half-finished form. At link time the linker hands all of it back to the compiler.',
  'Now the compiler sees the whole program at once. It puts scale into main, does the sum, and the call is gone.',
  'Turn link-time optimisation off and on, and compare what is left of main.',
], [slide('k', '-flto', 0, 1, 1)], (g, at, v, { on, hand, end }) => {
  if (hand) { scene47(g, v.k, 1, 0.5 + 0.5 * end); return; }
  play(on, at, [(o, t) => scene47(g, 0, o, t * 0.3), (o, t) => scene47(g, 0, o, 0.3 + 0.7 * t), (o, t) => scene47(g, 1, o, t * 0.45), (o, t) => scene47(g, 1, o, 0.45 + 0.55 * t)]);
});
void box; void right;
export default L;
