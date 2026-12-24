// Chapter 16: the lab and the table of symptoms. The outcomes and messages are the ones the real builds gave
// (hunch-work/linking/lab/exp16.sh).
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };
const stage = (at, n, hand, end) => { const b = hand ? n : beat(at, n), t = hand ? end : at(b); return { b, t, s: (from) => (hand || b > from ? 1 : b === from ? t : 0), now: (k) => (!hand && b === k ? 0.4 + 0.6 * t : 1) }; };

const READ = ['readelf', 'objdump', 'nm'], WATCH = ['ldd', 'LD_DEBUG', 'strace', 'gdb'];
const ASKS = [['Which libraries does it name?', 'readelf'], ['In which file is each library found?', 'ldd'], ['What does the stub look like?', 'objdump'], ['Which folders does the loader try?', 'LD_DEBUG'], ['Which names does it export?', 'nm'], ['What is in the slot right now?', 'gdb']];
lesson('16', 'The tools of the lab', [
  'The lab builds one small library and one program, and then looks at them with a handful of tools. The tools fall into two groups.',
  'readelf, objdump and nm read the bytes of the file and print what they find. They never run it.',
  'ldd asks the loader to load the file and report. LD_DEBUG makes the loader tell what it does. strace shows each request to the kernel.',
  'gdb stops the running program, so you can look at one slot before a call and again after it.',
  'So for a file you do not trust, keep to the first group. The second group can start code that the file controls, even ldd.',
  'Pick a question about the program.',
], [slide('s', 'question', 0, 5, 0)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 5, hand, end), hot = hand ? ASKS[v.s][1] : '';
  note(g, 'read the file', 14, 28, 'blue', 1, 12); note(g, 'watch it load and run', 214, 28, 'green', hand ? 1 : b === 0 ? t : 1, 12);
  READ.forEach((n, i) => band(g, n, 14, 40 + i * 34, 150, 26, { c: hot === n ? 'yellow' : 'blue', size: 12, mono: true, o: hand ? 1 : s(1), fill: hot === n ? 0.45 : 0.2 }));
  WATCH.forEach((n, i) => band(g, n, 214, 40 + i * 34, 150, 26, { c: hot === n ? 'yellow' : !hand && b === 4 ? 'red' : 'green', size: 12, mono: true, o: hand ? 1 : i === 3 ? s(3) : s(2), fill: hot === n ? 0.45 : 0.2 }));
  if (!hand && b === 4) { note(g, 'safe on any file', 14, 158, 'blue', t); note(g, 'runs code from the file', 214, 190, 'red', t); }
  foot(g, hand ? ASKS[v.s][0] : '', { y: 250, size: 13, o: 0.5 + 0.5 * end });
});

const PARTS = [['-fPIC', 0, 'recompile with -fPIC'], ['-shared', 0, 'no main: it tried to make a program'], ['-L.', 1, 'cannot find -lgreet'], ['-lgreet', 1, 'no definition of greet'], ['-Wl,-rpath,DIR', 2, 'cannot open shared object file'], ['-no-pie', 3, 'runs, now as a PIE'], ['-g', 3, 'runs, without line numbers']];
const ROW = [[['gcc', 0], ['-fPIC', 0], ['-shared', 0], ['greet.c -o libgreet.so', 0]], [['gcc', 1], ['-g', 1], ['-no-pie', 1], ['main.c', 1], ['-L.', 1], ['-lgreet', 1]], [['-Wl,-rpath,DIR', 1], ['-o app', 1]]];
lesson('16.1', 'One part at a time', [
  'Two commands build the lab. Every part of them has one job. The quickest way to learn the jobs is to leave the parts out, one at a time.',
  'greet.c has a global counter. Without -fPIC its code reaches the counter in a way the linker does not allow in a shared library. Without -shared, gcc wants a main. Either way no library is made.',
  'Without -L. or -lgreet, the second command fails: the linker cannot find the library, or nothing defines the function.',
  'Without the rpath both commands succeed. The failure moves to start-up, where the loader cannot find the library.',
  'Without -no-pie or -g nothing fails. The program is laid out another way, or has no line numbers.',
  'Drop each part in turn.',
], [slide('s', 'part', 0, 6, 0)], (g, at, v, { hand, end }) => {
  const { b, t } = stage(at, 5, hand, end), gone = hand ? [PARTS[v.s][0]] : [[], ['-fPIC', '-shared'], ['-L.', '-lgreet'], ['-Wl,-rpath,DIR'], ['-no-pie', '-g']][b], fail = hand ? PARTS[v.s][1] : [3, 0, 1, 2, 3][b];
  ROW.forEach((chips, r) => { let x = r === 2 ? 46 : 14; chips.forEach(([txt]) => { const w = txt.length * 6.7 + 14, out = gone.includes(txt); band(g, txt, x, 24 + r * 32, w, 24, { c: out ? 'red' : r === 0 ? 'blue' : 'green', size: 11, mono: true, o: out ? (hand ? 0.45 : 1 - 0.55 * t) : 1, fill: out ? 0.05 : 0.2 }); x += w + 6; }); });
  ['build the library', 'build the program', 'start and run'].forEach((n, i) => { const bad = fail === i, off = fail < i, o = hand ? 1 : b === 0 ? t : 1; band(g, n, 14 + i * 126, 150, 118, 30, { c: bad ? 'red' : off ? 'soft' : 'green', size: 11, o: off ? 0.4 * o : o }); words(g, bad ? 'fails' : off ? 'not reached' : 'works', 73 + i * 126, 196, { size: 11, c: bad ? 'red' : off ? 'soft' : 'green', o: off ? 0.5 * o : o }); });
  foot(g, hand ? PARTS[v.s][2] : ['', 'no library', 'no program', 'cannot open shared object file', 'it still runs'][b], { y: 250, size: 13, c: fail === 3 ? 'green' : 'red', o: hand ? 0.5 + 0.5 * end : t });
});

const WHO = ['linker', 'kernel', 'loader', 'running'], WHEN = ['while building', 'at the start', 'before main', 'after main starts'];
const SAID = [[['a name nobody defines', 'a name defined twice', 'a library it cannot find'], 0], [['the wrong processor', 'a loader that is not there'], 1], [['a library it cannot open', 'a library of the wrong kind', 'a version that is too old'], 2], [['a function missing at its first call', 'a dlopen that fails'], 3]];
const READS = [['cannot find -lgreet', 0, 'look in the -L folders'], ['Exec format error', 1, 'readelf -h'], ['required file not found', 1, 'readelf -l'], ['cannot open shared object file', 2, 'LD_DEBUG=libs'], ['version GLIBC_2.38 not found', 2, 'readelf -V'], ['symbol lookup error', 3, 'ldd, then nm -D']];
lesson('16.2', 'Who is speaking?', [
  'An error message tells you who is speaking, and that tells you how far things got.',
  'The linker speaks while you build: a name that nobody defines, a name defined twice, a library it cannot find.',
  'The kernel refuses a file it cannot start: one for another processor, or one whose loader is not there. The shell passes the refusal on.',
  'The loader speaks before main: a library that cannot be opened, or is of the wrong kind, or is older than the program needs.',
  'It can also speak later: a function that is missing at its first call, or a dlopen that fails.',
  'Then look with a tool that shows that stage: nm for names, readelf for headers, LD_DEBUG for the loader\'s search.',
  'Read each message.',
], [slide('s', 'message', 0, 5, 0)], (g, at, v, { hand, end }) => {
  const { b, t } = stage(at, 6, hand, end), hot = hand ? READS[v.s][1] : b >= 1 && b <= 4 ? b - 1 : -1;
  WHO.forEach((n, i) => { band(g, n, 10 + i * 97, 36, 89, 34, { c: hot === i ? 'yellow' : 'blue', size: 12, o: hand ? 1 : b === 0 ? 0.3 + 0.7 * t : 1, fill: hot === i ? 0.45 : 0.2 }); words(g, WHEN[i], 54 + i * 97, 86, { size: 11, c: 'soft' }); if (i < 3) arrow(g, [99 + i * 97, 53], [107 + i * 97, 53], { c: 'soft', w: 1.5 }); });
  if (!hand && hot >= 0) SAID[hot][0].forEach((m, k) => note(g, m, 14, 130 + k * 22, 'ink', t, 12));
  if (!hand && b === 5) ['nm', 'readelf -h', 'LD_DEBUG', 'nm -D'].forEach((m, i) => words(g, m, 54 + i * 97, 112, { size: 11, c: 'green', o: t }));
  if (hand) { mono(g, READS[v.s][0], 14, 140, 'ink', 1, 12); note(g, 'first look:', 14, 176, 'soft'); mono(g, READS[v.s][2], 84, 176, 'green'); }
  const who = ['the linker', 'the kernel', 'the loader, before main', 'the loader, later on'];
  foot(g, hand ? `speaking: ${who[hot]}` : hot >= 0 ? who[hot] : '', { y: 250, size: 13, o: hand ? 0.5 + 0.5 * end : t });
});

const STEPS = ['compiler', 'linker', 'kernel', 'loader', 'first call', 'later calls'], SAY = ['a hole and a note', 'call, stub, slot', 'mapped: the program and the loader', 'mapped: libgreet.so', 'looked up once, written into the slot', 'call, stub, slot, greet'];
lesson('16.3', 'One call, start to finish', [
  'Follow one call of greet from the source file to the machine. The compiler cannot know where greet will be. It leaves a hole in the call, and a note.',
  'The linker sees that greet lives in a shared library. It aims the call at a small stub, gives the stub a slot, and passes the note on to the loader.',
  'At the start the kernel maps the program. The file names a loader, so the kernel maps that too and hands over to it.',
  'The loader finds libgreet.so and maps it. With lazy binding it leaves the slot pointing back into the stubs.',
  'The first call goes through the stub and the slot and lands in the loader. The loader looks greet up by name and writes its address into the slot.',
  'Every later call goes call, stub, slot, greet: two jumps and one load. Nobody is asked again.',
  'Walk through the stages.',
], [slide('s', 'stage', 0, 5, 0)], (g, at, v, { hand, end }) => {
  const { b, t } = stage(at, 6, hand, end), k = hand ? v.s : b, f = hand ? 1 : t, on = (from) => (k > from ? 1 : k === from ? f : 0);
  STEPS.forEach((n, i) => band(g, n, 10, 22 + i * 30, 112, 24, { c: i === k ? 'yellow' : i < k ? 'blue' : 'soft', size: 11, o: i <= k ? 1 : 0.45, fill: i === k ? 0.45 : 0.2 }));
  band(g, k === 0 ? 'call ????' : 'call greet', 150, 30, 104, 28, { c: 'blue', size: 11, mono: true });
  band(g, 'stub', 150, 96, 104, 28, { c: 'blue', size: 11, o: on(1) }); band(g, k < 5 && !(k === 4 && f > 0.8) ? 'slot' : 'slot: greet', 150, 162, 104, 28, { c: k >= 4 ? 'yellow' : 'blue', size: 11, o: on(1) });
  arrow(g, [202, 58], [202, 96], { c: 'blue', o: on(1), upto: k === 1 ? f : 1, w: 1.5 }); arrow(g, [202, 124], [202, 162], { c: 'blue', o: on(1), upto: k === 1 ? f : 1, w: 1.5 });
  band(g, 'loader', 284, 96, 104, 28, { c: 'green', size: 11, o: on(2) }); band(g, 'libgreet.so', 284, 162, 104, 28, { c: 'green', size: 11, mono: true, o: on(3) });
  if (k === 4) { arrow(g, [254, 170], [300, 124], { c: 'yellow', upto: Math.min(1, f * 2), w: 1.5 }); arrow(g, [336, 124], [336, 162], { c: 'yellow', o: f > 0.5 ? 1 : 0, upto: Math.max(0, f * 2 - 1), w: 1.5 }); }
  if (k === 5) arrow(g, [254, 180], [284, 180], { c: 'green', upto: f, w: 2 });
  foot(g, SAY[k], { y: 254, size: 13, o: hand ? 0.5 + 0.5 * end : t });
});

export default L;
