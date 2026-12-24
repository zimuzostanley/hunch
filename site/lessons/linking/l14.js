// Chapter 14: security of the tables. Header lines, flags and the linker's warning are those of the real builds
// (hunch-work/linking/lab/exp14.sh to exp14d.sh).
import { arrow, band, film, foot, left, range, slide } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0 && s) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0 && s) g.text(s, [x, y], { ...left, size, c, o }); };
const stage = (at, n, hand, end) => { const b = hand ? n : beat(at, n), t = hand ? end : at(b); return { b, t, s: (from) => (hand || b > from ? 1 : b === from ? t : 0), now: (k) => (!hand && b === k ? 0.4 + 0.6 * t : 1) }; };

const TABLES = ['call slots', '.init_array', '.fini_array'];
lesson('14', 'Tables worth sealing', [
  'The code of a program is mapped for reading and running only. A write that goes astray cannot change an instruction.',
  'But code has to reach things whose addresses are only known when the program starts. Those addresses are kept in tables of data, and the code calls through them.',
  'The call slots are one such table. .init_array and .fini_array are two more: lists of functions to run before main, and at exit.',
  'While the loader fills these tables, their pages must be writable. If they stay writable, any stray write during the run can change where a later call goes.',
  'So a table should be sealed, made read-only, as soon as it is filled. For the tables filled at start-up that is easy.',
  'Lazy binding stands in the way. It fills each call slot at the first call, so the call slots must stay writable for the whole run.',
  'Choose when the call slots are filled.',
], [slide('s', 'binding', 1, 2, 1)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 6, hand, end), early = hand && v.s === 2;
  g.rect(10, 24, 160, 200, { c: 'blue', fill: 0.06, w: 1.5 }); note(g, 'code', 20, 38, 'blue', 1, 12); mono(g, 'r-x', 134, 38, 'blue');
  mono(g, 'mov  %rbx, %rdi', 22, 80, 'soft'); mono(g, 'call *slot', 22, 100, 'ink', hand ? 1 : 0.35 + 0.65 * s(1), 12); mono(g, 'ret', 22, 120, 'soft'); note(g, 'never written', 22, 206, 'soft', hand ? 1 : b === 0 ? t : 1);
  TABLES.forEach((n, i) => { if (!(hand || b >= 2 || (i === 0 && b >= 1))) return; const filled = hand || b >= 3, open = hand ? i === 0 && !early : b < 4 || (b === 5 && i === 0), c = !filled ? 'soft' : open ? 'yellow' : 'green', y = 44 + i * 46, o = hand ? (i === 0 ? 0.5 + 0.5 * end : 1) : (b === 1 && i === 0) || (b === 2 && i > 0) ? t : (b === 3 || b === 4 || (b === 5 && i === 0)) ? 0.4 + 0.6 * t : 1;
    band(g, n, 214, y, 124, 30, { c, size: 12, mono: true, o }); mono(g, !filled ? '' : open ? 'rw-' : 'r--', 348, y + 15, c, o, 12); });
  if (hand || b >= 1) arrow(g, [112, 100], [210, 59], { c: 'soft', o: s(1), upto: !hand && b === 1 ? t : 1, w: 1.5 });
  if (hand || b >= 2) { band(g, 'variables', 214, 190, 124, 30, { c: 'soft', size: 12, o: s(2) }); mono(g, 'rw-', 348, 205, 'soft', s(2), 12); }
  foot(g, hand ? (early ? 'filled before main: every table can be sealed' : 'filled at first calls: the slots must stay writable') : ['', 'the code calls through a table', 'tables of addresses of code', 'writable while the loader fills them', 'sealed: read-only from now on', 'lazy binding keeps the call slots writable'][b], { o: hand ? 0.5 + 0.5 * end : t, y: 272, size: 12 });
});

const SECS = ['.init_array', '.fini_array', '.dynamic', '.got'], BUILDS = [[false, false, '-z norelro -z lazy: nothing is sealed'], [false, true, '-z norelro -z now: bound early, nothing sealed'], [true, false, '-z relro -z lazy: partial RELRO'], [true, true, '-z relro -z now: full RELRO']];
lesson('14.1', 'Partial and full RELRO', [
  'The linker puts the tables that are filled at start-up side by side. A line in the program headers, GNU_RELRO, names that stretch. It is there when the program is linked with -z relro.',
  'When its work on the tables is done, the loader makes the stretch read-only. Only then does main start.',
  'With -z lazy the call slots lie just past the end of the stretch, in .got.plt. They stay writable. This is partial RELRO.',
  'With -z now the loader fills every call slot before main. The linker then keeps the slots in .got, inside the stretch. Everything is sealed: full RELRO.',
  'A later write into the stretch is stopped by the processor, and the kernel ends the program with the signal SIGSEGV. The table is unchanged.',
  'The price: with -z now every imported function is looked up before main, also those that this run never calls. Starting a program with LD_BIND_NOW=1 costs the same for one run, but seals no slots.',
  'To check a file: readelf -l shows the line GNU_RELRO, and readelf -d shows BIND_NOW. Both: full. Only GNU_RELRO: partial. BIND_NOW alone seals nothing.',
  'Choose the flags.',
], [slide('s', 'build', 1, 4, 3)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 7, hand, end), [relro, now, name] = hand ? BUILDS[v.s - 1] : [true, b >= 3, b >= 3 ? 'full RELRO' : 'partial RELRO'], sealed = hand ? relro : b >= 1, rows = [...SECS, now ? '.got: call slots' : '.got.plt: call slots', '.data'], inside = (i) => relro && (i < 4 || (i === 4 && now));
  rows.forEach((n, i) => { const c = i === 5 ? 'soft' : inside(i) && sealed ? 'green' : 'yellow', hot = !hand && ((b === 2 || b === 3) && i === 4); band(g, n, 30, 30 + i * 34, 150, 26, { c, size: 11, mono: true, o: hot ? 0.4 + 0.6 * t : !hand && b === 1 && inside(i) ? 0.4 + 0.6 * t : 1 }); mono(g, i === 5 || !(inside(i) && sealed) ? 'rw-' : 'r--', 188, 43 + i * 34, c, 1, 11); });
  if (relro) { const k = now ? 5 : 4; g.rect(22, 25, 200, k * 34 + 2, { c: 'green', fill: 0, w: 1.5, o: hand ? 0.5 + 0.5 * end : b === 0 || b === 3 ? 0.4 + 0.6 * t : 1 }); note(g, 'GNU_RELRO', 228, 34, 'green', hand ? 1 : b === 0 ? t : 1, 12); }
  if (!hand && b === 4) { arrow(g, [300, 111], [226, 111], { c: 'red', o: 1, upto: t, w: 2 }); note(g, 'a write', 306, 106, 'red', t, 12); note(g, 'SIGSEGV', 306, 122, 'red', t, 12); }
  if (!hand && b === 5) { mono(g, '-z lazy', 236, 150, 'yellow', 1, 12); note(g, 'lookups before main:', 236, 168, 'soft'); note(g, 'the variables', 236, 184, 'ink'); mono(g, '-z now', 236, 210, 'green', t, 12); note(g, 'the variables, and', 236, 228, 'ink', t); note(g, 'every imported function', 236, 244, 'ink', t); }
  if (hand || b === 6) { const o = hand ? 0.5 + 0.5 * end : t; note(g, 'readelf -l', 236, 150, 'soft', o); mono(g, relro ? 'GNU_RELRO' : 'no GNU_RELRO line', 236, 168, relro ? 'green' : 'red', o, 12); note(g, 'readelf -d', 236, 198, 'soft', o); mono(g, now ? '(FLAGS) BIND_NOW' : 'no BIND_NOW line', 236, 216, now ? 'green' : 'red', o, 12); }
  foot(g, hand || b === 2 || b === 3 || b === 6 ? name : ['the tables filled at start-up, side by side', 'sealed before main starts', '', '', 'the write is stopped, the table is unchanged', 'the price is paid at start-up'][b], { o: hand ? 0.5 + 0.5 * end : t, y: 276, size: 12 });
});

const OBJ = ['main.o', 'util.o', 'x.o'], MAPS = [['r-xp', 'code'], ['r--p', 'constants'], ['rw-p', 'variables'], ['rw-p', '[heap]'], ['rw-p', '[stack]']];
lesson('14.2', 'The stack flag and the landing marks', [
  'The Type in the ELF header says where a program may go. DYN, with the flag PIE: at a new address on every run. EXEC: always at the addresses written in the file.',
  'A page of memory should be writable or runnable, never both. This rule is called W^X. Code is r-x. Data is rw-. Then bytes that arrive as data can never be run as code.',
  'The stack is data. The line GNU_STACK in the program headers says how the kernel must map it. With the flags RW it cannot be run.',
  'The linker decides that line from the object files. Each one carries an empty section, .note.GNU-stack, which says: my code needs no runnable stack. gcc adds it to all it compiles.',
  'A hand-written assembly file often lacks the section. On x86-64 the linker then assumes old code that needs a runnable stack. It writes RWE, and warns. A note with the flag X asks for the same.',
  'One such file decides for the whole program, and the linker warns once, naming one file. The cure: one line in the assembly file. Or a link flag, -z noexecstack or -z execstack: it overrides every note, without a warning.',
  'A newer mark guards jumps. endbr64 on x86-64, and bti c on Arm64, stand where a call through a pointer may land. A processor that checks stops a jump to any other place. Linux on x86-64 does not yet check programs this way.',
  'An object file says in .note.gnu.property that its code has these marks. Here the rule is the other way round: the program gets the mark only if every object file has it.',
  'Try a careless object file.',
], [slide('s', 'the file x.o', 1, 3, 2)], (g, at, v, { hand, end }) => {
  if (!hand && at(1) <= 0) { const o = at(0); [['Type: DYN, flag PIE', ['0x5581c2a4f000', '0x562f0e6d1000', '0x55d47b380000'], 'green'], ['Type: EXEC', ['0x400000', '0x400000', '0x400000'], 'yellow']].forEach(([n, A, c], i) => { const x = 14 + i * 192; g.rect(x, 30, 180, 150, { c, fill: 0.06, w: 1.5 }); mono(g, n, x + 12, 50, c, 1, 12); note(g, 'loaded at', x + 12, 80); A.forEach((a, j) => { note(g, `run ${j + 1}`, x + 12, 104 + j * 24, 'soft', o); mono(g, a, x + 60, 104 + j * 24, 'ink', o, 12); }); }); foot(g, 'a PIE moves, an EXEC does not', { o, y: 272, size: 12 }); return; }
  const { b, t } = stage((i) => at(i + 1), 7, hand, end);
  if (!hand && b <= 1) { note(g, 'a process, as /proc/self/maps shows it', 20, 28, 'soft'); MAPS.forEach(([p, w], i) => { const hot = b === 1 && i === 4; if (hot) band(g, '', 14, 42 + i * 30, 250, 24, { c: 'yellow', fill: 0.18, o: t }); mono(g, p, 22, 54 + i * 30, i === 0 ? 'blue' : hot ? 'yellow' : 'ink', 1, 13); note(g, w, 80, 54 + i * 30, hot ? 'yellow' : 'ink', 1, 12); });
    if (b === 1) { mono(g, 'GNU_STACK', 280, 160, 'soft', t); mono(g, 'RW', 280, 178, 'green', t, 14); } foot(g, b === 0 ? 'no line has both w and x' : 'RW: the stack cannot be run', { o: t, y: 272, size: 12 }); return; }
  if (!hand && b === 5) { note(g, 'x86-64', 40, 40, 'soft', 1, 12); ['greet:', '  endbr64', '  push %rbp'].forEach((l, i) => mono(g, l, 40, 66 + i * 20, i === 1 ? 'yellow' : 'ink', i === 1 ? 0.4 + 0.6 * t : 1, 13)); note(g, 'Arm64', 230, 40, 'soft', 1, 12); ['greet:', '  bti c', '  stp x29, x30,', '      [sp, #-16]!'].forEach((l, i) => mono(g, l, 230, 66 + i * 20, i === 1 ? 'yellow' : 'ink', i === 1 ? 0.4 + 0.6 * t : 1, 13));
    foot(g, 'a call through a pointer may land only on such a mark', { o: t, y: 272, size: 12 }); return; }
  const kase = hand ? v.s : b === 3 || b === 4 ? 2 : b === 6 ? 3 : 1, showIbt = hand || b === 6, showStack = hand || b < 6, exec = kase === 2, ibt = kase !== 3, o = hand ? 0.5 + 0.5 * end : t;
  OBJ.forEach((n, i) => { const x = 14 + i * 128, bad = i === 2 && kase > 1; g.rect(x, 26, 116, 78, { c: bad ? 'red' : 'blue', fill: 0.06, w: 1.5 }); mono(g, n, x + 10, 42, bad ? 'red' : 'blue', 1, 12);
    if (showStack) note(g, i === 2 && kase === 2 ? 'no stack note' : 'stack note', x + 10, 66, i === 2 && kase === 2 ? 'red' : 'green', !hand && b === 2 ? t : 1); if (showIbt) note(g, i === 2 && kase === 3 ? 'no IBT mark' : 'IBT mark', x + 10, 86, i === 2 && kase === 3 ? 'red' : 'green', !hand && b === 6 ? t : 1);
    arrow(g, [x + 58, 106], [200, 150], { c: bad ? 'red' : 'soft', o: 0.7, w: 1.2 }); });
  g.rect(90, 152, 220, 70, { c: exec || !ibt ? 'red' : 'green', fill: 0.08, w: 1.5 }); mono(g, 'app', 102, 168, 'ink', 1, 12);
  if (showStack) mono(g, `GNU_STACK  ${exec ? 'RWE' : 'RW'}`, 102, 190, exec ? 'red' : 'green', o, 12); if (showIbt) mono(g, ibt ? 'x86 feature: IBT' : 'no IBT mark', 102, 210, ibt ? 'green' : 'red', o, 12);
  if (exec && (hand || b >= 3)) mono(g, 'ld: warning: x.o: missing .note.GNU-stack', 14, 244, 'red', hand ? end : b === 3 ? t : 1, 11);
  foot(g, hand ? ['every object file is careful', 'one file without the note: the stack can be run', 'one file without the mark: the mark is dropped'][kase - 1] : b === 2 ? 'every file has the note: RW' : b === 3 ? 'one file lacks the note: RWE' : b === 4 ? '.section .note.GNU-stack,"",@progbits' : 'the mark needs every object file', { o, y: 274, size: 12, mono: !hand && b === 4 });
});

const CARD = [['Type: DYN, PIE', 'Type: EXEC', '-pie', 'an addition per pointer'], ['GNU_RELRO', 'no GNU_RELRO', '-z relro', 'one mprotect call'], ['BIND_NOW', 'no BIND_NOW', '-z now', 'a lookup per import'], ['GNU_STACK RW', 'GNU_STACK RWE', '-z noexecstack', 'nothing']];
lesson('14.3', 'Reading a build', [
  'Four choices protect a program, and each leaves a line in its headers. First: Type DYN with the flag PIE. The kernel may load such a program at a new address on every run.',
  'Second: the line GNU_RELRO. The tables filled at start-up are sealed. Third: BIND_NOW. The call slots are filled at start-up too, so they are sealed with the rest.',
  'Fourth: GNU_STACK with the flags RW. Nothing on the stack can be run as code.',
  'Each has a price. A PIE keeps its pointers as distances, and the loader must add the load address to each one: a RELATIVE note. BIND_NOW costs a lookup for every imported function.',
  'Sealing costs one mprotect call for each object. A stack that cannot be run costs nothing at all.',
  'gcc on Ubuntu 24.04 switches all four on without being asked. Other systems choose differently. So read the headers, and write the flags out when it matters.',
  'Switch the protections on, one by one.',
], [slide('s', 'protections on', 0, 4, 2)], (g, at, v, { hand, end }) => {
  const { b, t } = stage(at, 6, hand, end), lit = (i) => (hand ? i < v.s : [b >= 0, b >= 1, b >= 1, b >= 2][i]), fresh = (i) => !hand && [b === 0, b === 1, b === 1, b === 2][i], cost = (i) => (hand ? i < v.s : [b >= 3, b >= 4, b >= 3, b >= 4][i]), costNew = (i) => !hand && [b === 3, b === 4, b === 3, b === 4][i];
  note(g, 'in the headers', 16, 24, 'soft'); note(g, 'asked for with', 136, 24, 'soft'); note(g, 'costs at start-up', 244, 24, 'soft');
  CARD.forEach(([on, off, flag, price], i) => { const y = 40 + i * 52, yes = lit(i), o = fresh(i) ? 0.3 + 0.7 * t : hand ? 0.5 + 0.5 * end : 1; if (!hand && !yes) return; band(g, '', 8, y, 384, 40, { c: yes ? 'green' : 'red', fill: 0.1, o }); mono(g, yes ? on : off, 16, y + 20, yes ? 'green' : 'red', o, 11); if (yes) mono(g, flag, 136, y + 20, 'ink', o, 11); if (yes && cost(i)) note(g, price, 244, y + 20, 'yellow', costNew(i) ? t : o); });
  foot(g, hand ? `${v.s} of 4 protections` : b === 5 ? 'Ubuntu 24.04: all four, by default' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 272, size: 12 });
});
export default L;
