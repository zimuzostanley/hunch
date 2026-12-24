// Chapter 6: the dynamic section.
import { arrow, band, bend, code, during, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));

const TAGS = [['NEEDED', '0x1', 'a library to load: its name is at 0x1 in the names'], ['NEEDED', '0x2a', 'another library: its name is at 0x2a'], ['STRTAB', '0x4a0', 'where the names are'], ['SYMTAB', '0x3e0', 'where the symbols are'], ['RELA', '0x620', 'where the relocations are'], ['RELASZ', '192', '192 bytes / 24 = 8 relocations'], ['INIT_ARRAY', '0x3db8', 'functions to run before main'], ['NULL', '0', 'the end of the table']];
const GOAL = { 2: ['.dynstr', 0], 3: ['.dynsym', 1], 4: ['.rela.dyn', 2], 6: ['.init_array', 3] };
lesson('6', 'The loader\'s table of contents', [
  'A program that uses shared libraries carries a table for the loader, called .dynamic. A line in the kernel\'s table, DYNAMIC, says where it is.',
  'Each entry is two numbers: a tag that says what kind of fact this is, and a value.',
  'Some values are addresses. They tell the loader where the names are, where the symbols are, where the relocations are.',
  'Some are sizes in bytes. The loader divides by the size of one entry to learn how many there are.',
  'An entry tagged NEEDED asks for a library. Its value is the place of the library\'s name among the names.',
  'The table ends at the first entry whose tag is 0, called NULL.',
  'Step through the entries.',
], [slide('s', 'entry', 1, 8, 3)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), hot = hand ? [v.s - 1] : [[], range(8), [2, 3, 4, 6], [5], [0, 1], [7]][b], t = hand ? end : at(b), y = (i) => 30 + i * 27;
  words(g, '.dynamic', 108, 16, { size: 12, c: 'ink', o: hand ? 0 : (0.5 + 0.5 * at(0)) * (1 - at(1)) }); words(g, 'tag', 70, 16, { size: 11, o: hand ? 1 : at(1) }); words(g, 'value', 160, 16, { size: 11, o: hand ? 1 : at(1) });
  TAGS.forEach(([n, val], i) => { const on = hot.includes(i), o = hand ? (on ? 1 : 0.5) : on ? 0.5 + 0.5 * t : 0.3 + 0.3 * at(0); band(g, n, 20, y(i), 100, 24, { c: on ? 'yellow' : 'soft', o, size: 11, mono: true, fill: on ? 0.35 : 0.15 }); band(g, val, 122, y(i), 78, 24, { c: on ? 'yellow' : 'soft', o, size: 11, mono: true, fill: on ? 0.35 : 0.15 }); });
  Object.entries(GOAL).forEach(([i, [n, k]]) => { const on = hot.includes(Number(i)), o = hand ? (on ? 1 : 0.35) : Math.max(0, at(2)) * (b === 2 ? 1 : 0.45); band(g, n, 286, 40 + k * 52, 94, 30, { c: 'blue', o, size: 11, mono: true }); arrow(g, [202, y(Number(i)) + 12], [284, 55 + k * 52], { c: 'blue', o: o * 0.8, upto: hand ? 1 : at(2), w: 1.5 }); });
  if (hot.includes(0)) bend(g, [202, y(0) + 6], [300, 38], -16, { o: hand ? (v.s <= 2 ? 0.9 : 0) : at(4), upto: hand ? 1 : at(4), w: 1.5 });
  foot(g, hand ? TAGS[v.s - 1][2] : b === 3 ? '192 bytes / 24 = 8 relocations' : b === 4 ? 'the name itself is in .dynstr' : 'the first tag 0 ends the table', { o: hand ? 0.5 + 0.5 * end : b >= 3 ? at(b) : 0, y: 272, size: 12 });
});

const NODE = { app: [200, 34], 'libui.so': [110, 110], 'libnet.so': [290, 110], 'libzip.so': [64, 190], 'liblog.so': [200, 190] }, EDGE = [['app', 'libui.so'], ['app', 'libnet.so'], ['libui.so', 'libzip.so'], ['libui.so', 'liblog.so'], ['libnet.so', 'liblog.so']], ORDER = ['libui.so', 'libnet.so', 'libzip.so', 'liblog.so'];
lesson('6.1', 'Who asks for whom', [
  'The table of app asks for two libraries. That is all its DT_NEEDED entries say, and all that readelf -d app shows.',
  'The loader maps the first one and reads its table. That library asks for two more.',
  'The loader does not go deeper yet. It finishes app\'s own list first: the second library is next.',
  'Then come the lists of the libraries, in the order they were found. A library that is already mapped is not mapped a second time.',
  'If a file cannot be opened, the loader stops and names that file. It does not say who asked for it.',
  'Step through the order in which the libraries are mapped.',
], [slide('s', 'libraries mapped', 0, 4, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), done = hand ? v.s : [0, 1, 2, 4, 3][b], t = hand ? end : at(b), lost = !hand && b === 4, seen = (n) => n === 'app' || ORDER.indexOf(n) < done, known = (n) => n === 'app' || EDGE.some(([a, c]) => c === n && seen(a));
  EDGE.forEach(([a, c]) => { const [x1, y1] = NODE[a], [x2, y2] = NODE[c]; arrow(g, [x1 + (x2 - x1) * 0.18, y1 + 16], [x2 - (x2 - x1) * 0.1, y2 - 16], { c: 'soft', o: seen(a) ? 0.8 : 0.15, w: 1.5, upto: a === 'app' && !hand ? Math.max(at(0), 0.01) : 1 }); });
  Object.entries(NODE).forEach(([n, [x, y]]) => { const i = ORDER.indexOf(n), last = i === done - 1, miss = lost && n === 'liblog.so', o = seen(n) ? (last ? 0.5 + 0.5 * t : 1) : known(n) ? 0.55 : 0.2;
    band(g, n, x - 50, y - 15, 100, 30, { c: miss ? 'red' : n === 'app' ? 'yellow' : seen(n) ? 'green' : 'soft', o: miss ? 0.5 + 0.5 * at(4) : o, size: 12, mono: true, fill: seen(n) ? 0.35 : 0.12 }); if (i >= 0 && seen(n)) code(g, String(i + 1), x + 60, y - 12, { size: 13, c: 'green', o: last ? t : 1 }); });
  words(g, 'mapped, in order:', 20, 238, { ...left, size: 12 }); code(g, ['app', ...ORDER.slice(0, done)].join('  '), 20, 258, { ...left, size: 11, c: 'green', o: 0.6 + 0.4 * t });
  if (lost) code(g, 'cannot open liblog.so', 200, 282, { size: 12, c: 'red', o: at(4) });
  if (b === 3 && !hand) words(g, 'asked for twice, mapped once', 300, 220, { size: 11, c: 'yellow', o: during(at(3), 0.4, 1) });
});

lesson('6.2', 'Three names for one library', [
  'The real file carries its full version in its name: libfoo.so.2.4.1. Inside, the library states what it wants to be called: its soname, libfoo.so.2.',
  'On the command line, -lfoo makes the linker look for libfoo.so. That is only a link, and it leads to the file.',
  'The linker does not record the name it looked for. It copies the soname from inside the library into the program\'s DT_NEEDED.',
  'When the program starts, the loader opens libfoo.so.2: another link. A release that repairs something replaces the file and turns the link, and old programs pick it up.',
  'A release that would break old programs takes a new soname, libfoo.so.3. Both can be installed, and every program finds the one it was built for.',
  'Install newer releases of version 2. The program\'s entry never changes.',
], [slide('m', 'release 2.x.0 installed', 4, 9, 4)], (g, at, v, { hand, end }) => {
  const m = hand ? v.m : 4, real = `libfoo.so.2.${m}.${hand && m > 4 ? 0 : 1}`, o1 = hand ? 1 : at(1), o2 = hand ? 1 : at(2), o3 = hand ? 1 : at(3);
  band(g, '', 212, 168, 170, 56, { c: 'blue', o: 0.4 + 0.6 * (hand ? end : at(0)), fill: 0.25 }); code(g, real, 297, 184, { size: 12, c: 'blue' }); code(g, 'SONAME libfoo.so.2', 297, 206, { size: 11, c: 'yellow', o: 0.4 + 0.6 * Math.max(at(0) * (1 - at(1)), o2 * (hand ? 1 : 1 - at(3))) });
  band(g, 'libfoo.so', 212, 30, 170, 30, { c: 'soft', o: o1, size: 12, mono: true }); words(g, 'a link, for the linker', 297, 72, { size: 11, o: o1 });
  band(g, 'libfoo.so.2', 212, 98, 170, 30, { c: 'yellow', o: o3, size: 12, mono: true }); words(g, 'a link, for the loader', 297, 140, { size: 11, o: o3 });
  bend(g, [384, 45], [384, 190], 13, { c: 'soft', o: o1 * (1 - 0.6 * o3), upto: o1, w: 1.5 }); arrow(g, [240, 129], [240, 166], { c: 'yellow', o: o3, upto: o3, w: 1.5 });
  code(g, 'gcc main.o -lfoo', 100, 45, { size: 12, c: 'ink', o: o1 }); arrow(g, [176, 45], [210, 45], { c: 'soft', o: o1, upto: o1, w: 1.5 });
  band(g, '', 16, 92, 160, 44, { c: 'green', o: o2, fill: 0.2 }); words(g, 'app', 96, 104, { size: 12, c: 'green', o: o2 }); code(g, 'NEEDED libfoo.so.2', 96, 123, { size: 11, c: 'yellow', o: o2 });
  bend(g, [226, 206], [150, 138], -24, { o: hand ? 0 : at(2) * (1 - at(3)), upto: at(2), w: 1.5 }); arrow(g, [178, 113], [210, 113], { c: 'yellow', o: o3, upto: o3, w: 1.5 });
  const o4 = hand ? 0 : at(4); band(g, 'libfoo.so.3 → libfoo.so.3.0.0', 100, 246, 282, 28, { c: 'green', o: o4, size: 11, mono: true }); words(g, 'side by side', 52, 260, { size: 11, o: o4 });
  if (hand) foot(g, `app still asks for libfoo.so.2 and gets 2.${m}`, { o: 0.5 + 0.5 * end, y: 262, size: 12 });
});

const GLIBC = ['2.5', '2.12', '2.14', '2.17', '2.31', '2.39'];
lesson('6.3', 'One name, two bodies', [
  'In 2011 glibc changed memcpy. Some old programs only worked with the old one. The soname could not change: every program on the system asks for libc.so.6.',
  'So the library keeps both bodies under the one name, each with a version label.',
  'A program built before the change recorded the label it was linked with. The loader gives it the old body, today and always.',
  'The label with two at signs is the default. A program linked today gets that body, and records that label.',
  'Before it runs anything, the loader checks that every label a program recorded exists in the library it found. On an older glibc the label is missing, and the program is refused.',
  'Try the program that was linked today on machines with other releases of glibc.',
], [slide('g', 'glibc on this machine (1 oldest)', 1, 6, 2)], (g, at, v, { hand, end }) => {
  const o1 = hand ? 1 : at(1), o2 = hand ? 0.4 : at(2), o3 = hand ? 1 : at(3), rel = GLIBC[hand ? v.g - 1 : 1], has = hand ? v.g >= 3 : true, chk = hand ? 1 : at(4), fail = hand ? !has : true;
  band(g, '', 214, 30, 172, 150, { c: 'soft', o: 0.5 + 0.5 * at(0), fill: 0.1 }); code(g, 'libc.so.6', 300, 46, { size: 12, c: 'ink', o: 0.5 + 0.5 * at(0) });
  band(g, 'memcpy@GLIBC_2.2.5', 224, 64, 152, 32, { c: 'blue', o: 0.3 + 0.7 * o1, size: 11, mono: true, fill: 0.3 }); band(g, 'memcpy@@GLIBC_2.14', 224, 124, 152, 32, { c: 'green', o: (hand ? (has ? 1 : 0.12) : 1 - 0.88 * at(4)) * o1, size: 11, mono: true, fill: 0.3 });
  band(g, 'linked in 2008', 16, 64, 130, 32, { c: 'blue', o: o2, size: 12 }); arrow(g, [148, 80], [222, 80], { c: 'blue', o: o2, upto: hand ? 1 : at(2), w: 1.5 });
  band(g, 'linked today', 16, 124, 130, 32, { c: 'green', o: o3, size: 12 }); arrow(g, [148, 140], [222, 140], { c: fail && chk > 0.5 ? 'red' : 'green', o: o3 * (hand && !has ? 0.4 : 1), upto: hand ? 1 : at(3), w: 1.5 });
  words(g, `this machine has glibc ${rel}`, 200, 212, { size: 13, c: 'ink', o: chk }); if (!hand) words(g, 'older than 2.14: no such label here', 200, 234, { size: 12, c: 'red', o: chk });
  foot(g, fail ? 'version `GLIBC_2.14\' not found' : 'the label of memcpy is there', { c: fail ? 'red' : 'green', o: hand ? 0.5 + 0.5 * end : chk, y: 264, size: 13 });
});
export default L;
