// Chapter 8: the dynamic loader.
import { arrow, band, film, foot, left, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => g.text(s, [x, y], { ...left, size, mono: true, c, o });

const SEVEN = [['1  relocate itself', 'its own slots get its own base'], ['2  find app\'s .dynamic', 'AT_PHDR, then PT_DYNAMIC'], ['3  map the libraries', 'level by level'], ['4  apply the relocations', 'every slot gets its address'], ['5  seal RELRO', 'mprotect: read-only'], ['6  run the initialisers', 'a library before its users'], ['7  jump to AT_ENTRY', '_start of app, then main']];
lesson('8', 'Seven steps before main', [
  'The kernel has jumped into the loader. The loader is a shared object too, and nobody has relocated it. So its first job is to do that itself, with code that needs no slot.',
  'Now it can work like any program. It reads the auxiliary vector, finds the program headers of app, and through them the .dynamic table of app.',
  'It maps every library that is asked for.',
  'It applies the relocations: every slot in every object gets its final address.',
  'The tables are now final. The loader makes the ranges marked RELRO read-only.',
  'It runs the initialisers: code that asked to run before main. A library goes before the ones that use it.',
  'Last, it jumps to the entry point of app, which the kernel left in the auxiliary vector as AT_ENTRY.',
  'Step through the seven.',
], [slide('s', 'step', 1, 7, 4)], (g, at, v, { hand, end }) => {
  const k = hand ? v.s - 1 : beat(at, 7), t = hand ? end : at(k);
  SEVEN.forEach(([s, note], i) => { const y = 12 + i * 36, on = i === k, o = i < k ? 0.6 : on ? 0.35 + 0.65 * t : 0.22; band(g, '', 16, y, 196, 28, { c: on ? 'yellow' : i < k ? 'green' : 'soft', o, fill: on ? 0.35 : 0.15 }); g.text(s, [26, y + 14], { ...left, size: 12, mono: true, c: on ? 'yellow' : i < k ? 'green' : 'soft', o }); if (on) words(g, note, 222, y + 14, { ...left, size: 11, o: t }); });
  foot(g, k === 6 ? 'only now does the program run' : 'the program has not run yet', { o: 0.4 + 0.6 * t, y: 280, size: 12, c: k === 6 ? 'green' : 'soft' });
});

const NODE = { app: [106, 44], 'libui.so': [56, 116], 'libnet.so': [156, 116], 'libzip.so': [106, 188] }, EDGE = [['app', 'libui.so'], ['app', 'libnet.so'], ['libui.so', 'libzip.so'], ['libnet.so', 'libzip.so']];
lesson('8.1', 'One list, in one order', [
  'The loader keeps one list of everything it maps. The program is first on it.',
  'Then come the libraries the program asks for, in the order of its own list.',
  'Then what those ask for, level by level. A library that two others ask for is mapped once, and listed once.',
  'A library named in the variable LD_PRELOAD is put right after the program, ahead of all the others.',
  'The order matters later. Each name is looked up by walking this list from the top, and the first object that defines it wins.',
  'Switch the preload on and off.',
], [slide('s', 'preload', 0, 1, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), pre = hand ? v.s === 1 : b >= 3, t = hand ? end : at(b), depth = hand ? 3 : Math.min(b, 2), list = ['app', ...(pre ? ['libtrace.so'] : []), ...(depth >= 1 ? ['libui.so', 'libnet.so'] : []), ...(depth >= 2 ? ['libzip.so'] : [])];
  EDGE.forEach(([a, c]) => { const [x1, y1] = NODE[a], [x2, y2] = NODE[c]; arrow(g, [x1 + (x2 - x1) * 0.25, y1 + 15], [x2 - (x2 - x1) * 0.25, y2 - 15], { c: 'soft', o: 0.7, w: 1.5 }); });
  Object.entries(NODE).forEach(([n, [x, y]]) => { const inList = list.includes(n); band(g, n, x - 46, y - 14, 92, 28, { c: n === 'app' ? 'yellow' : inList ? 'green' : 'soft', o: inList ? 1 : 0.4, size: 11, mono: true }); });
  if (pre) g.text('LD_PRELOAD=libtrace.so', [106, 244], { size: 11, mono: true, c: 'blue', o: hand ? 0.4 + 0.6 * end : b === 3 ? t : 1 });
  words(g, 'the list', 312, 16, { size: 12 });
  list.forEach((n, i) => { const fresh = !hand && ((b === 0 && i === 0) || (b === 1 && i >= 1) || (b === 2 && n === 'libzip.so') || (b === 3 && n === 'libtrace.so')), y = 32 + i * 34; band(g, n, 256, y, 112, 26, { c: n === 'app' ? 'yellow' : n === 'libtrace.so' ? 'blue' : 'green', o: fresh ? t : hand && n === 'libtrace.so' ? 0.4 + 0.6 * end : 1, size: 11, mono: true }); g.text(String(i + 1), [244, y + 13], { size: 11, mono: true, c: 'soft' }); });
  if (hand || b === 4) { arrow(g, [384, 34], [384, 32 + list.length * 34 - 10], { o: hand ? 0.7 : t, upto: hand ? 1 : t, w: 1.5 }); foot(g, 'names are looked up from the top down', { o: hand ? 0.5 + 0.5 * end : t, y: 280, size: 12 }); }
});

const PLACES = [['DT_RPATH', 'only if the file has no RUNPATH'], ['LD_LIBRARY_PATH', 'not for a setuid program'], ['DT_RUNPATH', 'only for the file it is in'], ['/etc/ld.so.cache', 'a table from name to path'], ['/lib, /usr/lib', 'the default directories']];
lesson('8.2', 'Where the loader looks', [
  'app asks for libzip.so. The name has no slash in it, so the loader must search. It tries a fixed list of places and takes the first file that opens.',
  'First DT_RPATH, an old tag in the file that asks. It also serves the libraries which that file loads. A file that has the newer tag, DT_RUNPATH, uses no RPATH at all.',
  'Next the directories in the variable LD_LIBRARY_PATH. A setuid program ignores it: whoever starts such a program must not choose its code.',
  'Next DT_RUNPATH. It comes after the variable, so a user can override it. And it serves only the file it is written in, not the libraries that file loads.',
  'Next the cache: a ready table from names to paths, which the tool ldconfig builds.',
  'Last the default directories. If nothing opened anywhere, the loader stops and names the file it could not find.',
  'Put the only copy of the library in each place in turn. At 6 there is no copy anywhere.',
], [slide('s', 'the copy is in place', 1, 6, 3)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), cur = hand ? v.s - 1 : b - 1, t = hand ? end : at(b), nowhere = hand && v.s === 6;
  g.text('libzip.so ?', [200, 14], { size: 12, mono: true, c: 'yellow', o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)) });
  PLACES.forEach(([n, note], i) => { const y = 30 + i * 46, on = i === cur, past = i < cur || nowhere, c = hand ? (on ? 'green' : past ? 'red' : 'soft') : on ? 'yellow' : 'soft', o = on ? 0.4 + 0.6 * t : past ? 0.55 : 0.3;
    band(g, n, 24, y, 176, 34, { c, o, size: 12, mono: true, fill: on ? 0.35 : 0.15 }); words(g, hand ? (on ? 'found here' : past ? 'not here' : '') : note, 212, y + 17, { ...left, size: 11, c: hand && on ? 'green' : 'ink', o: hand ? (on ? end : 0.7) : on ? t : past ? 0.5 : 0 }); g.text(String(i + 1), [12, y + 17], { size: 11, mono: true, c: 'soft' }); });
  foot(g, nowhere ? 'cannot open shared object file' : hand ? `${cur} place${cur === 1 ? '' : 's'} tried in vain first` : 'the first file that opens is taken', { c: nowhere ? 'red' : 'yellow', o: hand ? 0.5 + 0.5 * end : 0.4 + 0.6 * t, y: 276, size: 12 });
});

const DBG = [['$ LD_DEBUG=libs ./app', 'the loader reports, and app starts as usual'], ['find library=libzip.so [0]; searching', 'the name app asked for'], [' search path=/opt/a  (RUNPATH from file ./app)', 'directories, and where they came from'], ['  trying file=/opt/a/libzip.so', 'one attempt to open a file: it failed'], [' search cache=/etc/ld.so.cache', 'next, the cache'], ['  trying file=/usr/lib/libzip.so', 'the last attempt is the one that worked'], ['calling init: /usr/lib/libzip.so', 'the initialisers of the library run'], ['transferring control: ./app', 'the jump into the program']];
const WORDS = [['libs', 'where each library was looked for'], ['bindings', 'which library each symbol came from'], ['files', 'who asked for each library, where it went'], ['reloc', 'the order in which objects are relocated'], ['scopes', 'the list of objects a lookup walks'], ['versions', 'the versions each object requires'], ['statistics', 'how many relocations, how much time']];
lesson('8.3', 'The loader, in its own words', [
  'Set the variable LD_DEBUG and the loader reports what it does, while the program starts as usual. The word libs asks about the search for libraries.',
  'For each library there is a line "find library", with the name that was asked for.',
  'A "search path" line names directories, and in brackets says where they came from: here, the RUNPATH of app.',
  'Each "trying file" is one attempt to open a file. This one failed, so the search goes on.',
  'The cache knew the name. The last "trying file" of a search is the one that worked.',
  'Later lines show the initialisers running, and then the jump into the program.',
  'libs is one word of several. bindings shows which library each symbol was taken from. files shows which file asked for each library, and where it was mapped.',
  'reloc shows the order in which the objects are relocated, scopes the list of objects each lookup walks, versions the versions each object requires, statistics the counts and the time. LD_DEBUG=help lists them all.',
  'Step through the lines.',
], [slide('s', 'line', 1, 8, 4)], (g, at, v, { hand, end }) => {
  const b = hand ? 8 : beat(at, 8), t = hand ? end : at(b);
  if (!hand && b >= 6) { mono(g, '$ LD_DEBUG=word ./app', 14, 30, 'soft', 1, 12); WORDS.forEach(([w, what], i) => { const on = b === 6 ? i < 3 : i >= 3, o = on ? 0.3 + 0.7 * t : b === 7 ? 0.55 : 0; if (on) band(g, '', 8, 47 + i * 30, 384, 24, { c: 'yellow', fill: 0.18, o: t }); mono(g, w, 14, 59 + i * 30, on ? 'yellow' : 'ink', o, 12); if (o > 0) g.text(what, [110, 59 + i * 30], { ...left, size: 11, c: 'ink', o }); }); foot(g, 'LD_DEBUG=help lists every word', { o: b === 7 ? t : 0, y: 276, size: 12 }); return; }
  const hot = hand ? [v.s - 1] : [[0], [1], [2], [3], [4, 5], [6, 7]][b], shown = hand ? 7 : Math.max(...hot);
  DBG.forEach(([s], i) => { if (i > shown) return; const on = hot.includes(i); if (on) band(g, '', 8, 22 + i * 28, 384, 22, { c: 'yellow', fill: 0.18, o: hand ? 0.5 + 0.5 * end : t }); mono(g, s, 14, 33 + i * 28, i === 0 ? 'soft' : on ? 'yellow' : 'ink', on ? (hand ? 1 : 0.3 + 0.7 * t) : 0.55, 12); });
  foot(g, hand ? DBG[v.s - 1][1] : DBG[hot[hot.length - 1]][1], { o: hand ? 0.5 + 0.5 * end : t, y: 272, size: 12 });
});

const SLOT = [['RELATIVE', '0x4010', '0x555555558010', 'bias + 0x4010: no name is looked up'], ['GLOB_DAT', '0', '0x7ffff7fa5020', 'the address of total, found in libzip.so'], ['JUMP_SLOT', '0x1036', '0x555555555036', 'bias + 0x1036: still inside app']];
lesson('8.4', 'Filling in the addresses', [
  'When everything is mapped, the loader walks the relocation notes of each object: the C library first, then each library before its users, the program last. Each note names a slot, and says what kind of fix it needs.',
  'RELATIVE: the slot holds an address inside the same object, counted from the start of its file. The loader adds the load bias. No name is looked up.',
  'GLOB_DAT: the slot must hold the address of a named thing. The loader looks the name up in its list of objects, and stores what it finds.',
  'JUMP_SLOT is for calling a function. With lazy binding the loader only adds the bias: the slot keeps pointing into app, at code that will look the name up at the first call.',
  'With binding "now", asked for by -z now or by LD_BIND_NOW=1, every JUMP_SLOT is looked up at start-up as well. Starting takes longer, and no call has to wait.',
  'Switch between lazy and now.',
], [slide('s', 'now', 0, 1, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), now = hand ? v.s === 1 : b === 4, t = hand ? end : at(b), hot = hand ? 2 : b === 0 ? -1 : Math.min(b - 1, 2);
  mono(g, 'app is loaded at 0x555555554000', 20, 16, 'soft', 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)));
  ['type of note', 'slot, in the file', 'after start-up'].forEach((s, i) => g.text(s, [[20, 124, 252][i], 44], { ...left, size: 11, c: 'soft' }));
  SLOT.forEach(([type, file, after, why], i) => { const y = 74 + i * 62, on = i === hot, seen = hand || i <= hot, o = on ? 1 : 0.6, val = i === 2 && now ? '0x7ffff7fa2139' : after, note = i === 2 && now ? 'the address of render, found in libzip.so' : why;
    band(g, '', 12, y - 16, 376, 50, { c: on ? 'yellow' : 'soft', fill: 0.1, o: on ? 0.5 + 0.5 * t : 0.4 }); mono(g, type, 20, y, on ? 'yellow' : 'ink', o, 12); mono(g, file, 124, y, 'ink', o, 12);
    if (seen) { arrow(g, [196, y], [244, y], { c: i === 2 && now ? 'green' : 'yellow', o: on ? t : 0.5, upto: on ? t : 1, w: 1.5 }); mono(g, val, 252, y, i === 1 || (i === 2 && now) ? 'green' : 'yellow', on ? t : 0.7, 12); words(g, note, 20, y + 20, { ...left, size: 11, o: on ? t : 0.55 }); } });
  foot(g, now ? 'now: one more lookup at start-up' : 'lazy: the lookup waits for the first call', { o: hand ? 0.5 + 0.5 * end : b >= 3 ? t : 0, y: 276, size: 12 });
});

const SECS = ['.init_array', '.fini_array', '.dynamic', '.got', '.got.plt', '.data', '.bss'];
lesson('8.5', 'Sealing the tables', [
  'The loader has just written into several tables of each object: the GOT, and others. To let it do that, their pages had to be writable.',
  'After start-up most of these tables never change again. A table of addresses that stays writable is a gift to an attacker: change one entry and a call goes somewhere else.',
  'So the linker puts those tables together at the start of the writable segment, and a line GNU_RELRO in the program headers names the range.',
  'When the relocations of an object are done, the loader calls mprotect on that object\'s range. From then on it is read-only.',
  'With lazy binding, .got.plt has to stay writable, because its slots are filled at the first call. This is called partial RELRO.',
  'With -z now nothing is left to fill later. The linker makes no separate .got.plt, and every GOT slot is inside the range: full RELRO.',
  'Compare three ways to link.',
], [slide('s', 'build', 1, 3, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), build = hand ? ['none', 'partial', 'full'][v.s - 1] : b === 5 ? 'full' : 'partial', t = hand ? end : at(b), sealedNow = hand ? build !== 'none' : b >= 3, ranged = hand ? build !== 'none' : b >= 2;
  const list = SECS.filter((s) => build !== 'full' || s !== '.got.plt');
  words(g, { none: '-z norelro', partial: '-z relro, lazy binding', full: '-z relro -z now' }[build], 200, 14, { size: 12, o: hand ? 0.5 + 0.5 * end : b === 5 ? t : 0.7 });
  list.forEach((s, i) => { const y = 32 + i * 32, inRange = i < 4, ro = inRange && sealedNow, hotPlt = s === '.got.plt' && !hand && b === 4, c = ro ? 'blue' : 'yellow', o = !hand && b === 0 ? 0.3 + 0.7 * t : !hand && b === 1 && inRange ? 0.5 + 0.5 * t : hotPlt ? 0.4 + 0.6 * t : 1;
    band(g, s, 120, y, 150, 26, { c, o, size: 12, mono: true, fill: ro ? 0.15 : 0.3 }); g.text(ro ? 'r--' : 'rw-', [300, y + 13], { size: 12, mono: true, c, o: !hand && b === 3 && inRange ? t : hand ? 0.4 + 0.6 * end : 1 }); });
  if (ranged) { g.rect(112, 28, 166, 4 * 32 + 2, { c: 'blue', fill: 0, w: 1.5, o: hand ? 1 : b === 2 ? t : 1 }); g.text('GNU_RELRO', [58, 92], { size: 11, mono: true, c: 'blue', o: hand ? 1 : b === 2 ? t : 1 }); }
  foot(g, { none: 'every table stays writable', partial: 'partial RELRO: .got.plt stays writable', full: 'full RELRO: every GOT slot is sealed' }[build], { o: hand ? 0.5 + 0.5 * end : b >= 4 ? t : 0, y: 278, size: 12 });
});

const MAPS = [['555555555000', 'r-xp', '00001000', 'app', 'the code of app', 0], ['555555558000', 'rw-p', '00003000', 'app', 'the variables of app', 0], ['555555559000', 'rw-p', '00000000', '[heap]', 'the heap: memory for malloc', 1], ['7ffff7fa1000', 'r--p', '00000000', 'libzip.so', 'offset 0: here the library starts', 2], ['7ffff7fa2000', 'r-xp', '00001000', 'libzip.so', 'the code of the library', 2], ['7ffff7fa5000', 'rw-p', '00003000', 'libzip.so', 'its variables that start with a value', 2], ['7ffff7fa6000', 'rw-p', '00000000', '', 'no file: its variables that start as zero', 3], ['7ffffffdd000', 'rw-p', '00000000', '[stack]', 'the stack', 4]];
lesson('8.6', 'The finished address space', [
  'Start-up is over. The file /proc/self/maps lists every piece of the address space of a process, one line each: where it starts, its permissions, an offset, and the file behind it.',
  'The program is at the low end. Its file appears more than once, each time with other permissions: r-x for code, rw- for variables.',
  'Next is the heap, where malloc gets its memory. The kernel gives the line a name of its own, [heap].',
  'Far higher are the libraries, each with the same pattern as the program. The line with offset 0 is where the file of the library starts: its load bias.',
  'A writable line with no name, right after a library, is memory that came from no file. It holds the variables of the library that start as zero.',
  'At the top is the stack.',
  'Step through the lines.',
], [slide('s', 'line', 1, 8, 4)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), grp = hand ? -1 : b - 1, t = hand ? end : at(b);
  ['from', 'perms', 'offset', 'file'].forEach((s, i) => g.text(s, [[14, 122, 172, 250][i], 16], { ...left, size: 11, c: 'soft', o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)) }));
  MAPS.forEach(([from, p, off, f, , gr], i) => { const y = 42 + i * 26, on = hand ? i === v.s - 1 : gr === grp, o = on ? (hand ? 1 : 0.3 + 0.7 * t) : hand || b === 0 ? 0.55 : gr < grp ? 0.55 : 0.25; if (on) band(g, '', 8, y - 12, 332, 24, { c: 'yellow', fill: 0.18, o: hand ? 0.5 + 0.5 * end : t });
    [[from, 14], [p, 122], [off, 172], [f, 250]].forEach(([s, x]) => mono(g, s, x, y, on ? 'yellow' : 'ink', o, 12)); });
  g.rect(358, 30, 24, 208, { c: 'soft', fill: 0.05, w: 1, o: 0.6 }); [[32, 22, 0], [56, 14, 1], [150, 40, 2], [190, 10, 3], [216, 20, 4]].forEach(([y, h, gr]) => { const on = hand ? MAPS[v.s - 1][5] === gr : gr === grp; band(g, '', 360, y, 20, h, { c: on ? 'yellow' : gr === 0 ? 'green' : gr >= 2 && gr <= 3 ? 'blue' : 'soft', fill: 0.5, o: on ? 1 : 0.6 }); });
  g.text('low', [370, 20], { size: 11, c: 'soft' }); g.text('high', [370, 250], { size: 11, c: 'soft' });
  foot(g, hand ? MAPS[v.s - 1][4] : b === 3 ? 'offset 0: the load bias of the library' : b === 4 ? 'no file behind it: the .bss' : '', { o: hand ? 0.5 + 0.5 * end : b >= 3 && b <= 4 ? t : 0, y: 276, size: 12 });
});
void right;
export default L;
