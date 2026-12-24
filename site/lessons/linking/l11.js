// Chapter 11: the life of a process. The orders shown are those of real runs with glibc 2.39 (hunch-work/linking/lab/exp11c.sh).
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };

const STAGE = [['kernel: maps app and the loader', 'soft'], ['loader: maps libraries, fills addresses', 'blue'], ['constructors run', 'yellow'], ['main runs', 'green'], ['exit: handlers, destructors', 'yellow'], ['kernel: frees memory, closes files', 'soft']];
const FACT = [['libraries mapped', 1], ['tables sealed', 1], ['constructors done', 2], ['main has returned', 3], ['output written out', 4]];
lesson('11', 'Six stages of a run', [
  'A shell starts ./app. The kernel maps the program and its loader into a new address space, builds the stack, and steps aside.',
  'The loader maps the libraries, fills in the addresses, and seals the tables that can be sealed. No code of the program or of its libraries has run yet.',
  'Then the constructors run: functions that the libraries, and the program, asked to have called before main.',
  'Only now does main run. Start-up code from the C library calls it and hands it argc and argv.',
  'When main returns, exit calls the functions registered with atexit, runs the destructors, and writes out what stdio still holds in its buffers.',
  'Last, the process asks the kernel to end it. The kernel frees its memory, closes its files, and keeps the exit status for the parent.',
  'Move through the run, and watch what is true at each stage.',
], [slide('s', 'stage', 1, 6, 3)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), cur = hand ? v.s - 1 : b, t = hand ? end : at(b);
  STAGE.forEach(([s, c], i) => band(g, s, 10, 12 + i * 42, 232, 34, { c: i === cur ? c : i < cur ? c : 'soft', size: 11, fill: i === cur ? 0.3 : 0.12, o: i === cur ? 0.4 + 0.6 * t : i < cur ? 0.6 : 0.25 }));
  arrow(g, [248, 12 + cur * 42 + 17], [262, 12 + cur * 42 + 17], { o: 0.4 + 0.6 * t });
  FACT.forEach(([s, after], i) => { const yes = cur > after; note(g, s, 272, 60 + i * 38, yes ? 'green' : 'soft', yes ? 1 : 0.6); note(g, yes ? 'yes' : 'not yet', 272, 76 + i * 38, yes ? 'green' : 'soft', yes ? (cur === after + 1 ? 0.4 + 0.6 * t : 1) : 0.6); });
  note(g, 'at this stage:', 272, 28, 'ink', 1);
});

const NODE = { app: [200, 34], 'liba.so': [104, 100], 'libb.so': [296, 100], 'libcore.so': [200, 166] }, EDGE = [['app', 'liba.so'], ['app', 'libb.so'], ['liba.so', 'libcore.so'], ['libb.so', 'libcore.so']], INIT = ['libcore.so', 'libb.so', 'liba.so', 'app'];
lesson('11.1', 'Who is constructed first', [
  'A constructor is a function to be called before main. Every object lists its own in a table of addresses called .init_array. Here an arrow means: asks for.',
  'A library must be ready before anyone who uses it. So the loader cannot begin with the program.',
  'It walks its load list from the end. libcore.so was mapped last and asks for nothing: its constructors run first.',
  'Next is libb.so. All it asks for has run already, so its turn is now. If something it asks for had not run yet, that would go first.',
  'Then liba.so, and last of all the program. By then every library is ready for it.',
  'Inside one object, the order is that of its array: constructors declared with a number first, lowest number first, then the rest in the order of the files on the link line.',
  'When the program ends, the destructors run in exactly the opposite order: the program first, libcore.so last.',
  'Step through the constructors.',
], [slide('s', 'constructed', 0, 4, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 7 : beat(at, 7), t = hand ? end : at(b), done = hand ? v.s : b < 2 ? 0 : b === 2 ? 1 : b === 3 ? 2 : 4, back = !hand && b === 6;
  EDGE.forEach(([a, c]) => arrow(g, [NODE[a][0] + (NODE[c][0] - NODE[a][0]) * 0.25, NODE[a][1] + 16], [NODE[c][0] - (NODE[c][0] - NODE[a][0]) * 0.25, NODE[c][1] - 16], { c: 'soft', o: 0.7, w: 1.5 }));
  Object.entries(NODE).forEach(([n, [x, y]]) => { const k = INIT.indexOf(n), on = k < done, fresh = !hand && ((b === 2 && k === 0) || (b === 3 && k === 1) || (b === 4 && k >= 2)); band(g, n, x - 52, y - 15, 104, 30, { c: on ? (back ? 'red' : 'green') : 'blue', size: 12, mono: true, o: fresh ? 0.4 + 0.6 * t : !hand && b === 0 ? 0.4 + 0.6 * t : 1 });
    if (on) words(g, String(back ? 4 - k : k + 1), x + 64, y, { size: 14, c: back ? 'red' : 'green', o: fresh || back ? t : hand && k === done - 1 ? 0.4 + 0.6 * end : 1 }); });
  note(g, 'load list: app, liba.so, libb.so, libcore.so', 14, 206, 'soft', hand || b >= 2 ? 1 : b === 1 ? t : 0);
  if (!hand && b === 5) { note(g, 'inside one object:', 14, 236, 'ink', t); ['(101)', '(102)', 'no number', 'no number'].forEach((s, i) => band(g, s, 124 + i * 68, 224, 62, 24, { c: i < 2 ? 'yellow' : 'soft', size: 11, o: t })); }
  foot(g, back ? 'destructors: 1, 2, 3, 4' : hand ? (done ? `constructed: ${INIT.slice(0, done).join(', ')}` : 'nothing constructed yet') : b === 1 ? 'not the program first' : '', { c: back ? 'red' : 'yellow', o: hand ? 0.5 + 0.5 * end : t, y: 280, size: 11 });
});

const OUT = ['atexit handlers, last one first', 'destructors of the program', 'destructors of the libraries', 'stdio buffers written out', '_exit: the kernel takes over'];
lesson('11.2', 'The way out', [
  'main returns. That is the same as calling exit with the value main returned.',
  'exit keeps a list. Every call of atexit put a function on top of it, and exit takes them from the top: the last one registered runs first.',
  'In C++, an object that has just been built puts its destructor on the same list. So handlers and destructors come out mixed, in the reverse of how they went in.',
  'Then the destructors of the libraries run, in the reverse of the constructor order, and stdio writes out what is still in its buffers.',
  'Only then comes _exit, the real system call. The kernel takes the process apart.',
  '_exit, abort or a deadly signal skip all of that: no handler, no destructor, and what was in a buffer is lost. quick_exit is nearly as short: it runs only the handlers registered with at_quick_exit.',
  'How much is lost depends on where the output goes. A terminal gets every finished line at once. A file gets nothing until the buffer is written out.',
  'Choose how the program ends.',
], [slide('s', 'return 0, _exit 1', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const b = hand ? 7 : beat(at, 7), t = hand ? end : at(b), skip = hand ? v.s === 1 : b >= 5, reach = hand ? 4 : b === 0 ? -1 : b === 1 ? 0 : b === 2 ? 1 : b === 3 ? 3 : 4;
  band(g, skip ? '_exit(0), abort(), a signal' : 'main returns: exit', 10, 10, 200, 28, { c: skip ? 'red' : 'green', size: 11, o: !hand && (b === 0 || b === 5) ? 0.4 + 0.6 * t : 1 });
  OUT.forEach((s, i) => { const last = i === 4, on = skip ? last : i <= reach, fresh = !hand && !skip && ((b === 1 && i === 0) || (b === 2 && i === 1) || (b === 3 && (i === 2 || i === 3)) || (b === 4 && last)); band(g, s, 10, 54 + i * 36, 200, 28, { c: on ? (last ? 'soft' : 'yellow') : 'soft', size: 11, o: on ? (fresh || (skip && !hand && b === 5) ? 0.4 + 0.6 * t : 1) : 0.25 }); if (skip && !last) g.line([[18, 68 + i * 36], [202, 68 + i * 36]], { c: 'red', w: 1.5, o: hand ? 0.9 : b === 5 ? t : 0.9 }); });
  if (skip) arrow(g, [222, 24], [222, 212], { c: 'red', o: 0.9, upto: hand ? 1 : b === 5 ? t : 1 }); else if (reach >= 0) arrow(g, [222, 24], [222, 60 + reach * 36], { o: 0.9, upto: 1 });
  const stack = !hand && b === 1 ? [['h1', 'yellow'], ['h2', 'yellow']] : [['destroy journal', 'blue'], ['h1', 'yellow'], ['destroy cache', 'blue'], ['h2', 'yellow']];
  if (!skip && (hand || b >= 1)) { note(g, 'the list', 292, 40, 'ink', 1); stack.forEach(([s, c], i) => band(g, s, 262, 170 - i * 30, 110, 24, { c, size: 11, mono: true, o: !hand && ((b === 1) || (b === 2 && c === 'blue')) ? 0.4 + 0.6 * t : 0.9 })); note(g, 'taken from the top', 268, 206, 'soft', 1); }
  if (hand ? skip : b >= 6) { mono(g, 'printf("one\\n"); printf("two"); _exit(0);', 14, 240, 'ink', hand ? 1 : t); note(g, 'on a terminal: one', 236, 60, 'yellow', hand ? 1 : t); note(g, 'in a file: nothing', 236, 80, 'red', hand ? 1 : t); }
  foot(g, skip ? 'nothing on the list runs' : 'the whole list runs, then the kernel', { c: skip ? 'red' : 'green', o: hand ? 0.5 + 0.5 * end : 0, y: 282, size: 12 });
});
void words;
export default L;
