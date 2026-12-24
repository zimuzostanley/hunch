// Chapter 7: the kernel and execve.
import { arrow, band, film, foot, left, mix, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const hex = (x) => `0x${x.toString(16)}`;

const FOOT7 = ['the kernel reads the first bytes', 'the path of the loader', 'the old program is gone', 'app is mapped', 'the loader is mapped', 'the new stack is written', 'control goes to the loader'];
lesson('7', 'What execve does', [
  'A shell asks the kernel to run app, with the call execve. The kernel looks at the first four bytes: an ELF file. (A script names another program in its first line. Then the kernel starts that one and hands it the script.)',
  'It reads the program headers. One of them, PT_INTERP, holds the path of another file: the loader this program wants.',
  'Only now does the kernel throw away the program that made the call. Up to here it could still refuse with an error. From here there is no way back.',
  'It maps the segments of app into the empty memory.',
  'It maps the loader as well, at a place of its own.',
  'It writes a new stack: the arguments, the environment, and some facts the loader will need.',
  'Then it jumps. Not into app: to the first instruction of the loader. The kernel knows nothing about libraries. That is the loader\'s work.',
  'Step through what the kernel does.',
], [slide('s', 'step', 1, 7, 3)], (g, at, v, { hand, end }) => {
  const k = hand ? v.s - 1 : beat(at, 7), t = hand ? end : at(k), o = (i) => (k > i ? 1 : k === i ? t : 0);
  words(g, 'files', 75, 14, { size: 12 }); words(g, 'memory', 310, 12, { size: 12 });
  g.text('execve("./app")', [75, 40], { size: 12, mono: true, c: 'yellow', o: 0.4 + 0.6 * o(0) });
  band(g, 'app', 20, 56, 110, 40, { c: 'green', mono: true, fill: k === 0 ? 0.2 + 0.2 * t : 0.2 }); g.text('7f 45 4c 46', [75, 108], { size: 11, mono: true, o: o(0) });
  g.text('PT_INTERP', [75, 130], { size: 11, mono: true, c: 'blue', o: o(1) }); arrow(g, [75, 140], [75, 166], { c: 'blue', o: o(1), upto: o(1), w: 1.5 }); band(g, 'ld.so', 20, 168, 110, 40, { c: 'blue', o: 0.3 + 0.7 * o(1), mono: true });
  g.rect(250, 24, 120, 226, { c: 'soft', fill: 0.05, w: 1, o: 0.6 }); band(g, 'the old program', 256, 60, 108, 150, { c: 'soft', o: 1 - o(2), size: 12 });
  band(g, 'app', 256, 36, 108, 44, { c: 'green', o: o(3), mono: true }); arrow(g, [132, 72], [254, 58], { c: 'green', o: k === 3 ? t : k > 3 ? 0.35 : 0, upto: o(3), w: 1.5 });
  band(g, 'ld.so', 256, 112, 108, 40, { c: 'blue', o: o(4), mono: true }); arrow(g, [132, 186], [254, 134], { c: 'blue', o: k === 4 ? t : k > 4 ? 0.35 : 0, upto: o(4), w: 1.5 });
  band(g, 'stack', 256, 196, 108, 44, { c: 'yellow', o: o(5), mono: true });
  arrow(g, [394, 132], [373, 132], { c: 'red', o: o(6), upto: o(6) }); g.text('pc', [384, 118], { size: 12, mono: true, c: 'red', o: o(6) });
  foot(g, FOOT7[k], { o: 0.4 + 0.6 * t, y: 276, size: 13 });
});

const BIAS = [0x55d0c3a41000n, 0x5626f1e7c000n, 0x55a88b2d3000n, 0x564e107f9000n, 0x55f3a96b0000n, 0x561b44c05000n], YS = [150, 70, 190, 110, 40, 170];
lesson('7.1', 'A new place on every run', [
  'In a program that can be loaded anywhere, a PIE, every address in the file counts from the start of the file. Here main is 0x1169 bytes in.',
  'At each run the kernel picks a place in memory for the whole file. Where the file starts is called the load bias. It is always a multiple of 0x1000.',
  'Every address in the running program is the bias plus the address in the file.',
  'On the next run the bias is another number. Everything in the file moves together, by the same amount.',
  'A multiple of 0x1000 ends in three zeros. So the last three hex digits of an address never change: for main, 169.',
  'A program linked with -no-pie is not moved: its main is at the same address on every run. Its stack and its libraries still land somewhere new each time.',
  'Run the PIE again and again.',
], [slide('s', 'run', 1, 6, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), run = hand ? v.s - 1 : b >= 3 ? 1 : 0, fixed = !hand && b === 5, t = hand ? end : at(b), bias = BIAS[run], seen = hand || b >= 1;
  const y = fixed ? 196 : !hand && b === 3 ? mix(YS[0], YS[1], t) : YS[run], inO = hand ? 0.4 + 0.6 * end : b === 1 ? t : 1;
  words(g, 'app, the file', 68, 22, { size: 12 }); band(g, '', 20, 36, 96, 100, { c: 'green', fill: 0.15 }); g.text('0x0', [68, 48], { size: 11, mono: true, c: 'soft' }); band(g, '', 20, 76, 96, 3, { c: 'yellow', fill: 1, o: 0.4 + 0.6 * (hand ? 1 : Math.max(at(0), 0.01)) }); g.text('main 0x1169', [68, 92], { size: 11, mono: true, c: 'yellow', o: 0.4 + 0.6 * (hand ? 1 : Math.max(at(0), 0.01)) });
  words(g, 'memory', 310, 10, { size: 12 }); g.rect(250, 20, 120, 236, { c: 'soft', fill: 0.05, w: 1, o: 0.6 });
  if (seen) { band(g, '', 256, y, 108, 50, { c: fixed ? 'blue' : 'green', o: fixed ? 1 : inO }); g.text('app', [310, y + 33], { size: 13, mono: true, c: fixed ? 'blue' : 'green', o: fixed ? 1 : inO }); band(g, '', 256, y + 9, 108, 3, { c: 'yellow', fill: 1, o: fixed ? 1 : inO }); g.text(fixed ? '0x400000' : hex(bias), [246, y + 4], { ...right, size: 11, mono: true, o: fixed ? t : inO }); }
  if (!hand && b === 1) arrow(g, [118, 86], [254, y + 22], { c: 'green', o: 1 - t * 0.6, upto: t, w: 1.5 });
  if (fixed) { band(g, 'libc', 256, mix(66, 112, t), 108, 26, { c: 'soft', size: 12, mono: true }); band(g, 'stack', 256, mix(40, 26, t), 108, 20, { c: 'soft', size: 12, mono: true }); }
  const rows = [['bias', hex(bias), seen ? inO : 0], ['+ file', '0x1169', hand ? 1 : b >= 2 ? (b === 2 ? t : 1) : 0], ['= main', hex(bias + 0x1169n), hand ? 1 : b >= 2 ? (b === 2 ? t : 1) : 0]];
  if (!fixed) rows.forEach(([n, val, o], i) => { g.text(n, [20, 176 + i * 20], { ...left, size: 12, o }); g.text(val, [196, 176 + i * 20], { ...right, size: 12, mono: true, c: i === 2 ? 'yellow' : 'ink', o }); });
  foot(g, fixed ? 'main is at 0x401156 on every run' : 'the last three digits stay: 169', { o: hand ? 0.5 + 0.5 * end : b >= 4 ? t : 0, y: 278, size: 13 });
});

const ROWS = [['argc', '3', 'how many arguments: the name and two more', 0], ['argv[0]', '→ "./app"', 'a pointer to the name it was started by', 1], ['argv[1]', '→ "one"', 'a pointer to the first argument', 1], ['argv[2]', '→ "two"', 'a pointer to the second argument', 1], ['', '0', 'a zero ends the arguments', 1], ['envp[0]', '→ "HOME=/home/u"', 'a pointer to an environment string', 2], ['envp[1]', '→ "LANG=C"', 'one pointer for each string', 2], ['', '0', 'a zero ends the environment', 2],
  ['AT_PHDR', '0x55d0c3a41040', 'where the program headers of app are', 3], ['AT_BASE', '0x7f3a1c200000', 'where the loader was mapped', 3], ['AT_ENTRY', '0x55d0c3a42080', 'the entry point of app, for later', 3], ['AT_NULL', '0', 'type 0 ends the vector', 3]];
const GROUP = [['arguments', 61, 1], ['environment', 141, 2], ['auxiliary', 204, 3], ['vector', 218, 3]];
lesson('7.2', 'What the kernel leaves on the stack', [
  'When a process starts, the kernel has already written on its stack. The stack pointer, sp, points at the first value: argc, the number of arguments.',
  'Next comes one pointer for each argument, and then a zero to mark the end.',
  'Then the pointers to the environment strings, and another zero.',
  'After that comes the auxiliary vector: pairs of a type and a value. This is how the kernel tells the loader what it has done.',
  'AT_PHDR is where the program headers of app are in memory. In the file they start at 0x40, so app begins 0x40 below that address.',
  'AT_BASE is where the loader itself was mapped. AT_ENTRY is the entry point of app: where the loader will jump when its own work is done.',
  'Step up the stack.',
], [slide('s', 'row', 1, 12, 9)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), hot = hand ? [v.s - 1] : [[0], [1, 2, 3, 4], [5, 6, 7], [8, 9, 10, 11], [8], [9, 10]][b], gmax = hand ? 3 : Math.min(3, b), t = hand ? end : at(b);
  g.text('sp', [20, 21], { size: 12, mono: true, c: 'yellow', o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)) }); arrow(g, [30, 21], [44, 21], { o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)), w: 1.5 });
  ROWS.forEach(([n, val, , grp], i) => { if (grp > gmax) return; const on = hot.includes(i), fresh = !hand && grp === b && b <= 3, o = on ? (fresh ? t : 0.5 + 0.5 * t) : 0.45, y = 12 + i * 20, pair = grp === 3;
    band(g, n, 46, y, 100, 18, { c: on ? 'yellow' : pair ? 'blue' : 'soft', o, size: 11, mono: true, fill: on ? 0.35 : 0.15 }); band(g, val, 148, y, 150, 18, { c: on ? 'yellow' : pair ? 'blue' : 'soft', o, size: 11, mono: true, fill: on ? 0.35 : 0.15 }); });
  GROUP.forEach(([s, y, grp]) => words(g, s, 350, y, { size: 11, o: grp > gmax ? 0 : hand ? 0.8 : grp === b ? t : 0.6 }));
  foot(g, hand ? ROWS[v.s - 1][2] : b === 4 ? 'AT_PHDR − 0x40 = where app starts' : 'at the end the loader jumps to AT_ENTRY', { o: hand ? 0.5 + 0.5 * end : b >= 4 ? t : 0, y: 274, size: 12 });
});

const WANT = '/lib64/ld-linux-x86-64.so.2', SYS = [['Ubuntu, with glibc', [WANT, '/lib/x86_64-linux-gnu/libc.so.6', '/bin/bash']], ['Alpine, with musl', ['/lib/ld-musl-x86_64.so.1', '/lib/libc.musl-x86_64.so.1', '/bin/sh']], ['Android', ['/system/bin/linker64', '/system/lib64/libc.so', '/system/bin/sh']]];
lesson('7.3', 'The file that was not found', [
  'A program that uses shared libraries holds one path in its segment PT_INTERP: the loader it wants. It was written there when the program was linked.',
  'At execve the kernel opens that path and maps the file. On the system the program was built for, it is there.',
  'Copy the program to a system with another C library. There the loader has another name, and the path in the program leads nowhere.',
  'execve fails with ENOENT, which means "No such file or directory". The shell reports that beside the name of the program, which plainly exists.',
  'The missing file is the loader. readelf -l shows which path a program asks for.',
  'The loader is itself a program. Started by hand, it loads the program it is given, and the path stored in that program is not used.',
  'It takes options. With --list it prints the libraries the program would load, and runs nothing. --library-path names extra directories to search, and --preload a library to load ahead of the others.',
  'The path can also be changed in the file. patchelf --set-interpreter stores a new one. It runs nothing: the next start asks the kernel for the new loader.',
  'Take the same program to three systems.',
], [slide('s', 'system', 1, 3, 2)], (g, at, v, { hand, end }) => {
  const NEWLD = '/opt/glibc/ld.so', b = hand ? 8 : beat(at, 8), patched = !hand && b === 7, sys = hand ? v.s - 1 : b >= 2 && b <= 4 ? 1 : 0, found = sys === 0, t = hand ? end : at(b), T = (s, x, y, c, o = 1, size = 11) => g.text(s, [x, y], { ...left, size, mono: true, c, o });
  band(g, '', 20, 16, 360, 52, { c: 'green', fill: 0.12 }); T('app', 34, 30, 'green', 1, 12); T('PT_INTERP', 34, 52, 'soft'); T(patched ? NEWLD : WANT, 116, 52, !hand && (b === 4 || patched) ? 'yellow' : 'ink', hand ? 1 : b === 0 ? 0.3 + 0.7 * t : b === 4 || patched ? 0.5 + 0.5 * t : 1, 12);
  g.text('files on this system', [20, 98], { ...left, size: 11, c: 'soft' }); g.text(SYS[sys][0], [380, 98], { ...right, size: 12, o: hand ? 0.4 + 0.6 * end : b === 2 ? t : 1 });
  SYS[sys][1].forEach((f, i) => T(f, 36, 120 + i * 19, i === 0 && found && !patched && (hand || b >= 1) ? 'green' : 'ink', hand ? 0.4 + 0.6 * end : b === 2 ? t : b === 0 ? 0.5 : 1, 12));
  if (found && !patched && (hand || b >= 1)) arrow(g, [200, 70], [200, 111], { c: 'green', o: hand ? end : b === 1 ? 1 : 0.5, upto: hand ? 1 : b === 1 ? t : 1, w: 1.5 });
  if (!found) T(`${WANT}: not here`, 36, 180, 'red', hand ? end : b === 2 ? t : 1);
  const msg = patched ? [['$ patchelf --set-interpreter \\', 'ink'], [`      ${NEWLD} app`, 'ink'], ['the path in the file is rewritten: nothing runs', 'soft']] : !hand && b === 6 ? [[`$ ${WANT} --list ./app`, 'ink'], ['  libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6', 'green'], ['also: --library-path DIR, --preload LIB', 'soft']] : !hand && b === 5 ? [[`$ ${WANT} ./app`, 'ink'], ['hello', 'green']] : found ? (hand || b === 1 ? [['$ ./app', 'ink'], ['hello', 'green']] : []) : hand || b >= 3 ? [['$ ./app', 'ink'], ['execve("./app") = -1 ENOENT', 'red'], ['(No such file or directory)', 'red']] : [];
  msg.forEach(([s, c], i) => T(s, 20, 208 + i * 17, c, hand ? end : b === 4 ? 1 : t));
  foot(g, hand ? (found ? 'the loader is there: app starts' : 'the loader that app asks for is not there') : 'the missing file is the loader, not app', { o: hand ? 0.5 + 0.5 * end : b === 4 ? t : 0, y: 280, size: 12 });
});
export default L;
