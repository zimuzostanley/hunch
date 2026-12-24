// Chapter 12: more ways to link and load. Every behaviour drawn here was seen in a real run (hunch-work/linking/lab/exp12.sh).
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };
const stage = (at, n, hand, end) => { const b = hand ? n : beat(at, n), t = hand ? end : at(b); return { b, t, s: (from) => (hand || b > from ? 1 : b === from ? t : 0), now: (k) => (!hand && b === k ? 0.4 + 0.6 * t : 1) }; };

lesson('12', 'Loading a library by hand', [
  'So far every library was named in the program\'s file and loaded before main. A program can also ask for one while it runs. dlopen takes a file name and gives back a handle.',
  'The loader does its usual work on the spot: it maps the file, loads what the file needs, applies the relocations and runs the constructors.',
  'dlsym takes the handle and a name, given as a string, and returns an address. The program calls through that pointer. No stub and no slot are involved.',
  'Opened with RTLD_LOCAL, the plug-in stays private. Its names are found through the handle only. A lookup that walks the ordinary list, like dlsym with RTLD_DEFAULT, does not see it.',
  'Opened with RTLD_GLOBAL, it is added to that list, and later lookups can find its names.',
  'The plug-in can call back into the program only if the program exports its functions. A program does that when it is linked with -rdynamic.',
  'Opening the same file again adds one to a count and returns the same handle. dlclose takes one off. At zero the destructors run and the library is unmapped.',
  'Open and close the plug-in.',
], [slide('s', 'count', 0, 3, 1)], (g, at, v, { hand, end }) => {
  const { b, t, s, now } = stage(at, 7, hand, end), count = hand ? v.s : 1, global = !hand && b >= 4, there = count > 0;
  band(g, 'app', 14, 40, 110, 40, { c: 'blue', size: 13 }); band(g, there ? 'libplug.so' : 'unmapped', 276, 40, 110, 40, { c: there ? 'green' : 'soft', size: 12, mono: there, o: hand ? 0.5 + 0.5 * end : now(1) * (b === 0 ? 0.4 + 0.6 * t : 1) });
  if (there) { arrow(g, [126, 52], [274, 52], { o: 0.9, upto: !hand && b === 0 ? t : 1 }); words(g, 'handle', 200, 42, { size: 11, c: 'yellow' }); }
  if (there && (hand || b >= 2)) { arrow(g, [126, 70], [274, 70], { c: 'green', o: s(2), upto: !hand && b === 2 ? t : 1 }); words(g, 'dlsym(h, "run")', 200, 82, { size: 11, c: 'green', o: s(2) }); }
  note(g, 'the list every lookup walks', 14, 128, 'ink', hand ? 1 : s(3));
  ['app', 'libc.so.6', ...(global ? ['libplug.so'] : [])].forEach((n, i) => band(g, n, 14 + i * 118, 142, 110, 28, { c: n === 'libplug.so' ? 'green' : 'soft', size: 11, mono: true, o: hand ? 1 : n === 'libplug.so' ? (b === 4 ? t : 1) : s(3) }));
  if (!hand && b === 3) note(g, 'RTLD_LOCAL: libplug.so is not on it', 14, 190, 'yellow', t); if (!hand && b === 4) note(g, 'RTLD_GLOBAL: libplug.so is on it', 14, 190, 'green', t);
  if (!hand && b >= 5) { g.line([[330, 82], [330, 96], [70, 96]], { c: 'blue', o: s(5), w: 1.5 }); arrow(g, [70, 96], [70, 82], { c: 'blue', o: s(5), upto: b === 5 ? t : 1 }); note(g, 'calls back: needs -rdynamic', 170, 111, 'blue', s(5)); }
  foot(g, hand ? (count === 0 ? 'count 0: destructors ran, library unmapped' : count === 1 ? 'count 1: one dlclose away from unmapping' : `count ${count}: opened ${count} times, mapped once`) : b === 6 ? 'one mapping, one count' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 278, size: 12 });
  if (hand || b === 6) range(3, (i) => band(g, '', 150 + i * 36, 228, 28, 22, { c: i < count ? 'yellow' : 'soft', fill: i < count ? 0.6 : 0.1, o: hand ? 1 : t }));
});

const KIND = [['dynamic', [1, 1, 0, 1]], ['-static', [0, 0, 1, 0]], ['-static-pie', [0, 0, 1, 1]]], ASKS = ['names a loader', 'names its libraries', 'has the code of puts inside', 'can be loaded anywhere'];
lesson('12.1', 'Everything in one file', [
  'A static program carries its libraries inside. The linker copied the code of every library function it uses out of the archives and into the file.',
  'Such a file names no loader and no libraries. The kernel maps it and jumps straight to its entry point.',
  'It runs on a machine that has no libraries at all. The price: every program keeps its own copy on disk and in memory, and a fix to the library means linking each program again.',
  'A plain static file has fixed addresses. A static PIE can be loaded anywhere: it carries a small routine that applies its own relocations before anything else runs.',
  'On glibc one thing escapes. Looking up host names and user names goes through plug-ins chosen at run time, so a static program that does this still opens shared libraries.',
  'Compare the three kinds of file.',
], [slide('s', 'dynamic, static, static PIE', 0, 2, 1)], (g, at, v, { hand, end }) => {
  const { b, t, s, now } = stage(at, 5, hand, end), k = hand ? v.s : b === 3 ? 2 : 1, [name, has] = KIND[k];
  words(g, name === 'dynamic' ? 'gcc' : `gcc ${name}`, 100, 18, { size: 12, c: 'yellow' });
  if (k === 0) { band(g, 'app: main', 20, 36, 160, 44, { c: 'blue', size: 12 }); band(g, 'ld.so', 20, 110, 74, 34, { c: 'soft', size: 11, mono: true }); band(g, 'libc.so.6: puts', 100, 110, 80, 34, { c: 'green', size: 10 + 1 }); arrow(g, [60, 82], [60, 108], { c: 'soft', o: 0.8 }); arrow(g, [140, 82], [140, 108], { c: 'soft', o: 0.8 }); }
  else { g.rect(20, 36, 160, 150, { c: 'blue', fill: 0.08, w: 1.5 }); note(g, 'app', 30, 50, 'blue', 1, 12); ['main', 'puts', 'write', ...(k === 2 ? ['relocate itself'] : [])].forEach((n, i) => band(g, n, 32, 62 + i * 30, 136, 24, { c: i === 0 ? 'blue' : n === 'relocate itself' ? 'yellow' : 'green', size: 11, mono: i < 3, o: i === 0 ? 1 : n === 'relocate itself' ? (hand ? 1 : t) : now(0) })); }
  if (!hand && b === 1) { band(g, 'kernel', 20, 214, 74, 28, { c: 'soft', size: 11, o: t }); arrow(g, [96, 228], [140, 190], { o: t, upto: t }); note(g, 'straight to the entry point', 100, 240, 'yellow', t); }
  if (!hand && b === 4) note(g, 'getaddrinfo: still opens shared libraries', 20, 252, 'red', t);
  if (!hand && b === 2) range(3, (i) => band(g, 'puts', 30 + i * 54, 210, 46, 24, { c: 'green', size: 11, mono: true, o: t }));
  if (!hand && b === 2) note(g, 'three programs, three copies', 30, 250, 'soft', t);
  ASKS.forEach((a, i) => { const o = hand ? 1 : i === 3 ? s(3) : i < 2 ? s(1) : 1; note(g, a, 214, 60 + i * 44, 'ink', o); note(g, has[i] ? 'yes' : 'no', 214, 76 + i * 44, has[i] ? 'green' : 'red', o * (hand ? 0.5 + 0.5 * end : 1)); });
});

const READERS = [['gcc -no-pie', 'the address is in the instruction', 'a copy', 'yellow'], ['a PIE (gcc 13, x86-64)', 'direct, at a fixed distance', 'a copy', 'yellow'], ['-fPIC, a shared library', 'the address comes from a GOT slot', 'no copy', 'green'], ['-mno-direct-extern-access', 'the address comes from a GOT slot', 'no copy', 'green']];
const MODELS = [['local exec', 'movl %fs:a@tpoff, %eax', 'own variable: a constant in the code', 'green'], ['initial exec', 'movq a@gottpoff(%rip), %rax', 'there from the start: offset in the GOT', 'blue'], ['general dynamic', 'call __tls_get_addr@PLT', '-fPIC: a call, works after dlopen', 'yellow'], ['local dynamic', 'movl a@dtpoff(%rax), %eax', 'static: one call, then fixed offsets', 'yellow']]; // as gcc 13 -S writes them (lab/exp20.sh)
lesson('12.2', 'One variable, two homes', [
  'A library defines a variable, counter, with the value 5. It sits in the library\'s .data.',
  'A program built for fixed addresses reads counter with an instruction that has the address written into it. That address must be known when the program is linked, long before the library has a place in memory.',
  'So the linker gives counter a second home, inside the program\'s own .bss, and leaves the loader a note: a copy relocation.',
  'At start-up the loader copies the first value across: 5.',
  'And it points the library\'s own references at the program\'s copy. From now on everyone reads and writes that one. The original is never used again.',
  'The size of the room was fixed when the program was linked. If a newer library has a bigger variable, only part of it is copied, and the loader prints a warning.',
  'Who gets a copy? Any code that reads the variable directly. A PIE from gcc 13 on x86-64 does that too. Code built with -fPIC, as in a shared library, takes the address from a GOT slot and needs no copy.',
  'The flag -mno-direct-extern-access makes a program use a GOT slot as well: no copy. And a variable that the library marked protected must stay in the library, so the linker refuses to copy it.',
  'Write to counter, and see which bytes change.',
], [slide('s', 'counter', 5, 9, 7)], (g, at, v, { hand, end }) => {
  const { b, t, s, now } = stage(at, 8, hand, end), val = hand ? v.s : 5;
  if (!hand && b >= 6) { note(g, 'the code that reads counter', 16, 22, 'soft'); note(g, 'the linker makes', 300, 22, 'soft');
    READERS.forEach(([who, how, res, c], i) => { const on = b === 6 ? i > 0 && i < 3 : i === 3, o = i > (b === 6 ? 2 : 3) ? 0 : on ? 0.3 + 0.7 * t : 0.55, y = 52 + i * 44; if (!o) return; mono(g, who, 16, y, 'ink', o, 12); note(g, how, 16, y + 17, 'soft', o); band(g, res, 300, y - 8, 84, 28, { c, size: 12, o }); });
    if (b === 7) note(g, 'marked protected in the library: the link fails', 16, 236, 'red', t, 12);
    foot(g, b === 6 ? 'a direct read means a copy' : 'through the GOT: no second home', { o: t, y: 280, size: 12 }); return; }
  g.rect(10, 24, 176, 210, { c: 'blue', fill: 0.06, w: 1.5 }); note(g, 'the program', 20, 38, 'blue', 1, 12); g.rect(214, 24, 176, 210, { c: 'green', fill: 0.06, w: 1.5 }); note(g, 'the library', 224, 38, 'green', 1, 12);
  band(g, 'counter = 5', 232, 180, 140, 30, { c: 'green', size: 12, mono: true, o: hand ? 0.45 : b >= 4 ? 0.45 : now(0) }); note(g, '.data', 232, 172, 'soft', 1);
  if (hand || b >= 4) note(g, 'never used again', 240, 222, 'soft', s(4));
  mono(g, 'mov 0x404040, %eax', 24, 70, 'ink', hand ? 1 : s(1)); note(g, 'the address is in the instruction', 24, 88, 'soft', hand ? 1 : s(1), 10 + 1);
  if (hand || b >= 2) { note(g, '.bss, at 0x404040', 28, 172, 'soft', s(2)); band(g, hand || b >= 3 ? `counter = ${val}` : 'counter = ?', 28, 180, 140, 30, { c: 'yellow', size: 12, mono: true, o: hand ? 0.5 + 0.5 * end : b === 2 || b === 3 ? 0.4 + 0.6 * t : 1 }); arrow(g, [80, 96], [80, 166], { c: 'soft', o: s(2), w: 1.5 }); }
  if (!hand && b === 3) arrow(g, [230, 196], [172, 196], { o: 1, upto: t });
  if (hand || b >= 4) { band(g, 'its GOT slot', 232, 70, 140, 28, { c: 'soft', size: 11, o: s(4) }); arrow(g, [232, 98], [150, 178], { c: 'yellow', o: s(4), upto: !hand && b === 4 ? t : 1 }); }
  if (!hand && b === 5) { g.rect(28, 180, 140, 30, { c: 'red', fill: 0, w: 2, o: t }); note(g, 'room for 4 bytes, the library now has 8', 60, 252, 'red', t); }
  foot(g, hand ? `everyone sees ${val}; the bytes in the library still say 5` : b === 2 ? 'R_X86_64_COPY' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 280, size: 12 });
});

lesson('12.3', 'A variable for every thread', [
  'An ordinary global exists once. Every thread reads and writes the same bytes.',
  'Marked __thread, a variable exists once per thread. The file holds only a template with the first values, in a segment called PT_TLS.',
  'When a thread is created, it gets a fresh copy of the template. What one thread writes, the others never see.',
  'Code finds its own copy through the thread pointer, a register that holds a different address in every thread. On x86-64 the copy lies just below that address, on Arm64 just above.',
  'Code reaches its copy in one of four ways. Local exec: for the program\'s own variables the linker knows the distance from the thread pointer, and writes it into the instruction as a constant.',
  'Initial exec: the variable is in another object that is there from the start. The loader works the distance out once and stores it in a GOT slot. The code loads it from there.',
  'General dynamic: code built with -fPIC assumes nothing and asks with a call. That works even in a library opened by dlopen. Local dynamic is for static variables: one call finds the file\'s block, the rest are fixed offsets.',
  'A library built for initial exec and then opened by dlopen needs a place in the area that was laid out at the start. glibc keeps only a little spare room there. If it does not fit, dlopen fails.',
  'Let thread 2 add to its copy.',
], [slide('s', 'thread 2 adds', 0, 5, 2)], (g, at, v, { hand, end }) => {
  if (!hand && beat(at, 8) >= 4) { const b = beat(at, 8), t = at(b);
    MODELS.forEach(([name, asm, what, c], i) => { const from = [4, 5, 6, 6][i], on = b === 7 ? i === 1 : b === from, o = b < from ? 0 : on ? 0.3 + 0.7 * t : 0.55, y = 28 + i * 54; if (!o) return; band(g, name, 12, y, 128, 32, { c: b === 7 && i === 1 ? 'red' : c, size: 12, o }); mono(g, asm, 152, y + 9, 'ink', o); note(g, what, 152, y + 25, 'soft', o); });
    foot(g, ['no lookup at all', 'one load, no call', 'a call: slower, and it always works', 'initial exec after dlopen: only if the spare room is enough'][b - 4], { o: t, y: 280, size: 12 }); return; }
  const { b, t, s, now } = stage(at, 8, hand, end), add = hand ? v.s : 0, T = ['main', 'thread 1', 'thread 2'], shared = !hand && b === 0;
  T.forEach((n, i) => { const x = 22 + i * 126; band(g, n, x, 196, 104, 30, { c: 'blue', size: 12 });
    if (shared) arrow(g, [x + 52, 194], [200, 132], { c: 'soft', o: 0.4 + 0.6 * t, w: 1.5 }); else { band(g, `a = ${i === 2 ? 3 + add : 3}`, x, 118, 104, 30, { c: i === 2 && add ? 'yellow' : 'green', size: 12, mono: true, o: hand ? (i === 2 ? 0.5 + 0.5 * end : 1) : s(2) }); arrow(g, [x + 52, 194], [x + 52, 150], { c: 'yellow', o: hand ? 0.9 : s(3), upto: !hand && b === 3 ? t : 1, w: 1.5 }); } });
  if (shared) band(g, 'a = 3', 148, 100, 104, 30, { c: 'green', size: 12, mono: true, o: 0.4 + 0.6 * t });
  else { band(g, 'template in the file: a = 3', 90, 30, 220, 28, { c: 'soft', size: 11, o: hand ? 1 : now(1) }); T.forEach((_, i) => arrow(g, [200, 60], [74 + i * 126, 116], { c: 'soft', o: hand ? 0.5 : s(2), upto: !hand && b === 2 ? t : 1, w: 1 })); }
  if (hand || b >= 3) note(g, 'each arrow: that thread\'s thread pointer', 22, 244, 'yellow', s(3));
  foot(g, hand ? (add ? `thread 2 sees ${3 + add}; the others still see 3` : 'three copies, all 3') : shared ? 'one a for everybody' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 280, size: 12 });
});

const BODY = ['memcpy_plain', 'memcpy_sse2', 'memcpy_avx2'], CPU = ['an old CPU', 'a CPU with SSE2', 'a CPU with AVX2'];
lesson('12.4', 'Chosen once, at start-up', [
  'memcpy can be written in several ways, and which one is fastest depends on the CPU. The C library carries several bodies for it.',
  'The name memcpy does not stand for any of them. It stands for a small function, the resolver, whose only job is to choose.',
  'When the loader fills the slot for memcpy, it calls the resolver. The resolver looks at what the CPU can do and returns the address of one body.',
  'The loader stores that address in the slot. The choice has been made, once.',
  'Every call of memcpy then goes stub, slot, body, at full speed. The resolver is never asked again.',
  'The resolver runs very early, while relocations are still being applied. It must not call into other libraries: their slots may not be filled yet.',
  'Run the same file on another CPU.',
], [slide('s', 'CPU', 0, 2, 2)], (g, at, v, { hand, end }) => {
  const { b, t, s, now } = stage(at, 6, hand, end), k = hand ? v.s : 2, chosen = hand || b >= 3;
  BODY.forEach((n, i) => band(g, n, 262, 36 + i * 50, 126, 32, { c: chosen && i === k ? 'green' : 'soft', size: 11, mono: true, o: chosen && i === k ? (hand ? 0.5 + 0.5 * end : now(3)) : now(0) * (chosen ? 0.5 : 1) }));
  band(g, 'call memcpy', 12, 36, 100, 30, { c: 'blue', size: 11, o: 1 }); band(g, chosen ? `→ ${BODY[k].slice(7)}` : 'empty', 142, 36, 92, 30, { c: chosen ? 'green' : 'yellow', size: 11, mono: true, o: hand ? 1 : s(2) }); words(g, 'slot', 188, 26, { size: 11, o: hand ? 1 : s(2) });
  band(g, 'resolver', 142, 150, 92, 32, { c: 'yellow', size: 12, o: hand ? 0.6 : b >= 4 ? 0.35 : s(1) }); band(g, CPU[k], 12, 220, 150, 28, { c: 'soft', size: 11, o: hand ? 1 : s(2) });
  if (hand || b >= 2) { arrow(g, [120, 218], [170, 184], { c: 'soft', o: hand ? 0.6 : b >= 4 ? 0.3 : s(2), w: 1.5 }); arrow(g, [188, 148], [188, 68], { c: 'green', o: hand ? 0.8 : b >= 4 ? 0.3 : s(3), upto: !hand && b === 3 ? t : 1 }); }
  if (hand || b >= 4) { arrow(g, [114, 51], [140, 51], { o: s(4) }); arrow(g, [236, 51], [260, 52 + k * 50], { o: s(4), upto: !hand && b === 4 ? t : 1 }); }
  if (!hand && b === 5) { band(g, 'another library', 262, 220, 126, 28, { c: 'red', size: 11, o: t }); g.line([[236, 170], [300, 218]], { c: 'red', w: 2, o: t }); words(g, 'not yet', 340, 204, { size: 11, c: 'red', o: t }); }
  foot(g, hand ? `on ${CPU[k]}: ${BODY[k]}` : b === 4 ? 'two jumps and one load, as for any function' : '', { o: hand ? 0.5 + 0.5 * end : t, y: 280, size: 12 });
});

const DECL = [['add(int, int)', 'ii'], ['add(double, double)', 'dd'], ['add(const char *, long)', 'PKcl'], ['add()', 'v']];
lesson('12.5', 'A name with its types inside', [
  'C++ lets two functions share a name when their parameters differ. The linker cannot allow that: to it a name is a plain string, and each must be defined once.',
  'So the compiler writes the parameter types into the name. add(int, int) becomes _Z3addii.',
  '_Z marks a C++ name. Then comes the length of the name, 3, and the name itself.',
  'Then one letter for each parameter: i for int, twice.',
  'add(double, double) becomes _Z3adddd. Two different strings, and the linker is content.',
  'The return type is not written in. And in C none of this happens: the symbol is just add. Writing extern "C" in C++ asks for the plain name, and that is how the two languages meet.',
  'Change the parameters.',
], [slide('s', 'declaration', 1, 4, 3)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 6, hand, end), k = hand ? v.s - 1 : b >= 4 ? 1 : 0, [d, p] = DECL[k], parts = [['_Z', 'blue', 'C++'], ['3', 'yellow', 'length'], ['add', 'green', 'name'], [p, 'red', 'types']], show = hand ? 4 : b < 1 ? 0 : b === 1 ? 4 : b === 2 ? 3 : 4;
  mono(g, `int ${d};`, 40, 50, 'ink', !hand && b === 0 ? 0.4 + 0.6 * t : 1, 15); if (!hand && b === 0) mono(g, 'int add(double, double);', 40, 78, 'ink', t, 15);
  let x = 60; parts.forEach(([txt, c, lab], i) => { const wd = 13 * txt.length + 26, lit = i < show, hot = !hand && ((b === 2 && i < 3) || (b === 3 && i === 3)), o = lit ? (hot || (!hand && (b === 1 || b === 4)) || hand ? 0.4 + 0.6 * t : 1) : 0; band(g, txt, x, 130, wd, 36, { c, size: 16, mono: true, o }); if (lit && (hand || b >= 2) && (i < 3 || hand || b >= 3)) words(g, lab, x + wd / 2, 182, { size: 11, c, o: hand ? 1 : hot ? t : 1 }); x += wd + 6; });
  if (!hand && b === 5) { mono(g, 'in C:  add', 60, 222, 'ink', t, 13); mono(g, 'extern "C" int add(int, int);  →  add', 60, 246, 'soft', t); }
  foot(g, hand || b >= 1 ? `_Z3add${p}` : 'two functions, one name', { o: hand ? 0.5 + 0.5 * end : b === 0 || b === 1 || b === 4 ? t : 1, y: 282, size: 13, mono: hand || b >= 1 });
});
export default L;
