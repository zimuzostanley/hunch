// Chapter 13: other processors, other C libraries. musl's behaviour and the RELR words were seen in real runs (hunch-work/linking/lab/exp13.sh);
// the RISC-V stub is the one in the RISC-V ELF psABI, the namespaces are Android's as its linker documentation describes them.
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };
const stage = (at, n, hand, end) => { const b = hand ? n : beat(at, n), t = hand ? end : at(b); return { b, t, s: (from) => (hand || b > from ? 1 : b === from ? t : 0), now: (k) => (!hand && b === k ? 0.4 + 0.6 * t : 1) }; };
const hex = (n) => `0x${n.toString(16)}`;

lesson('13', 'Three steps on every machine', [
  'A stub does three things: get near the slot, read the slot, jump to what it read. x86-64 can jump through memory, so one instruction there does all of it.',
  'Arm64 cannot. It works out the slot\'s page with adrp, loads the slot into a register with ldr, and jumps to the register with br.',
  'RISC-V has the same three steps under other names: auipc, ld and jalr. Its relocation is called R_RISCV_JUMP_SLOT, and the loader fills the slot just as before.',
  'auipc adds a multiple of 0x1000 to its own address. ld then adds a small signed number, from −2048 to 2047, and loads from there.',
  'So when the slot lies in the upper half of a 0x1000 stretch, the linker steps one multiple further and comes back with a negative number.',
  'Move the slot along and watch the pair of numbers.',
], [slide('s', 'slot', 0, 15, 4)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 5, hand, end), low = hand ? v.s * 256 + 8 : b >= 4 ? 3400 : 1000, far = low >= 2048, hi = far ? 3 : 2, lo = far ? low - 4096 : low;
  ['get near', 'read the slot', 'jump'].forEach((h, i) => words(g, h, 147 + i * 96, 22, { size: 11, c: 'soft' }));
  const rows = [['x86-64', ['', 'jmp *slot(%rip)', '']], ['Arm64', ['adrp', 'ldr', 'br']], ['RISC-V', ['auipc', 'ld', 'jalr']]];
  rows.forEach(([name, cells], r) => { const o = hand ? 1 : s(r), y = 34 + r * 34; note(g, name, 14, y + 14, r === 2 ? 'yellow' : 'ink', o, 12);
    if (r === 0) band(g, cells[1], 198, y, 184, 26, { c: 'blue', size: 12, mono: true, o }); else cells.forEach((c, i) => band(g, c, 102 + i * 96, y, 88, 26, { c: r === 2 ? 'yellow' : 'green', size: 12, mono: true, o })); });
  const o = hand ? 1 : s(3); if (o <= 0) return; const X = (k) => 40 + (k / 4096) * 320, sx = X(low), bx = far ? X(4096) : X(0);
  g.line([[40, 200], [360, 200]], { c: 'soft', o, w: 1.5 }); [0, 2048, 4096].forEach((k) => g.line([[X(k), 194], [X(k), 206]], { c: 'soft', o, w: 1.5 }));
  note(g, 'stub + 0x2000', 14, 224, far ? 'soft' : 'yellow', o); g.text('stub + 0x3000', [386, 224], { size: 11, align: 'right', c: far ? 'yellow' : 'soft', o }); words(g, 'half way', 200, 224, { size: 11, c: 'soft', o });
  band(g, 'slot', sx - 20, 150, 40, 22, { c: 'green', size: 11, o }); g.line([[sx, 172], [sx, 200]], { c: 'green', o, w: 1.5 });
  arrow(g, [bx, 188], [sx + (far ? 6 : -6), 188], { c: 'yellow', o: (hand ? 1 : b === 3 ? t : s(4)) * (Math.abs(sx - bx) > 12 ? 1 : 0), upto: hand ? 1 : b === 4 ? t : 1 });
  foot(g, `auipc t3, ${hex(hi)}   ld t3, ${lo}(t3)`, { y: 262, size: 13, mono: true, o: hand ? 0.5 + 0.5 * end : b === 3 ? t : s(4) });
});

lesson('13.1', 'Another C library: musl', [
  'glibc is one C library among several. musl is a small one, and Alpine Linux is built on it. A program built there names musl\'s loader, not glibc\'s.',
  'In musl the loader and the C library are one file. On Alpine the library\'s name is only a link to the loader.',
  'musl has no lazy binding. Every name is looked up before main. A missing function stops the program at once, not at its first call.',
  'musl keeps no cache of libraries. It tries LD_LIBRARY_PATH, then the RPATH or RUNPATH of the file that asks, then /lib, /usr/local/lib and /usr/lib.',
  'dlclose does nothing there. A library once loaded stays until the process ends, and its destructors run at exit.',
  'A dynamic program built for one system does not start on the other: the loader it names is not there. A static program carries all it needs.',
  'Take each kind of program to the other system.',
], [slide('s', 'program', 0, 3, 0)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 6, hand, end);
  words(g, 'glibc', 159, 22, { size: 13, c: 'blue' }); words(g, 'musl', 315, 22, { size: 13, c: 'green' });
  const R = [['loader', 'ld-linux-x86-64.so.2', 'ld-musl-x86_64.so.1'], ['C library', 'libc.so.6', 'the same file'], ['binding', 'lazy, or at start', 'always at start'], ['search', 'uses a cache', 'no cache'], ['dlclose', 'unmaps at zero', 'does nothing']];
  R.forEach(([k, a, c], i) => { const o = hand ? 1 : s(i), y = 34 + i * 34; note(g, k, 10, y + 14, 'ink', o); band(g, a, 84, y, 150, 26, { c: 'blue', size: 11, mono: i < 2, o }); band(g, c, 240, y, 150, 26, { c: 'green', size: 11, mono: i === 0, o }); });
  const C = [['a dynamic glibc program on Alpine', 'does not start: no ld-linux', 'red'], ['a static glibc program on Alpine', 'runs', 'green'], ['a dynamic musl program on Ubuntu', 'does not start: no ld-musl', 'red'], ['a static musl program on Ubuntu', 'runs', 'green']][hand ? v.s : 0];
  const o = hand ? 0.5 + 0.5 * end : s(5); words(g, C[0], 200, 232, { size: 12, c: 'ink', o }); foot(g, C[1], { y: 262, c: C[2], o });
});

lesson('13.2', 'Namespaces: fences between libraries', [
  'Android has its own loader, /system/bin/linker64. It binds every name at start-up, and since Android 7 it sorts the libraries of a process into namespaces.',
  'A namespace is a list of folders it may load from. The namespace of an app holds the app\'s own library folder.',
  'Two namespaces can be joined by a link. A link lets through only the names on its list. From an app to the system, that list is the public libraries.',
  'A request for liblog.so: not in the app\'s folder, but on the link\'s list. It is loaded from the system.',
  'A request for libcutils.so stops at the link: the name is not on its list. So dlopen reports it as not found, though the system has the file. Asked for by its full path, it is refused as not accessible for the namespace.',
  'Each namespace can load its own file under one name. Here the process holds two libraries called libpng.so, each with its own variables.',
  'Ask for each library in turn.',
], [slide('s', 'request', 0, 3, 0)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 6, hand, end), ask = hand ? v.s : b === 3 ? 1 : b === 4 ? 2 : -1;
  g.rect(10, 24, 156, 176, { c: 'blue', fill: 0.06, w: 1.5 }); note(g, 'namespace of the app', 18, 40, 'blue'); g.rect(234, 24, 156, 176, { c: 'green', fill: 0.06, w: 1.5, o: 0.4 + 0.6 * (hand ? 1 : b === 0 ? t : 1) }); note(g, 'namespace of the system', 242, 40, 'green');
  const lib = (name, x, y, c, o, hot) => band(g, name, x, y, 132, 24, { c: hot ? 'yellow' : c, size: 11, mono: true, o, fill: hot ? 0.4 : 0.2 });
  lib('libgame.so', 22, 56, 'blue', hand ? 1 : s(1), ask === 0); lib('libpng.so', 22, 160, 'blue', hand ? 1 : s(5), false);
  lib('liblog.so', 246, 56, 'green', hand ? 1 : s(1), ask === 1); lib('libcutils.so', 246, 90, 'green', hand ? 1 : s(1), false); lib('libpng.so', 246, 160, 'green', hand ? 1 : s(5), false);
  const lo = hand ? 1 : s(2); arrow(g, [166, 124], [234, 124], { c: ask === 2 ? 'red' : ask === 1 ? 'green' : 'yellow', o: lo, upto: !hand && b === 2 ? t : 1 }); words(g, 'link', 200, 102, { size: 11, c: 'yellow', o: lo });
  words(g, 'the link lets through: libc.so, libm.so, liblog.so', 200, 220, { size: 11, c: 'soft', o: lo });
  if (ask === 2) { g.line([[190, 112], [210, 136]], { c: 'red', w: 2, o: hand ? 1 : t }); g.line([[210, 112], [190, 136]], { c: 'red', w: 2, o: hand ? 1 : t }); }
  const F = { 0: ['libgame.so: found in the app\'s own folder', 'green'], 1: ['liblog.so: through the link, from the system', 'green'], 2: ['libcutils.so: not on the list, so not found', 'red'], 3: ['libnope.so: library not found', 'red'] }[ask] ?? (b === 5 ? ['one name, two files, two libraries', 'yellow'] : ['', 'yellow']);
  foot(g, F[0], { y: 262, size: 12, c: F[1], o: hand ? 0.5 + 0.5 * end : t });
});

lesson('13.3', 'The same relocations in less room', [
  'A library full of pointers needs one RELATIVE relocation for each: add the load address to this word. In the usual form, RELA, each one takes 24 bytes of the file.',
  'The entries say nearly the same thing. Only the address differs, and the addresses lie close together.',
  'A newer form, RELR, writes the first address in full, as one 8-byte word.',
  'The next word is a bitmap. Bit 0 marks it as a bitmap. Each further bit stands for one of the next 63 words of memory, and a 1 means: this one is a pointer too.',
  'Four relocations took 96 bytes and now take 16. The loader does the same additions as before. There is just less file to read.',
  'An older idea, prelinking, stored the finished addresses in the files. That needs every library at a fixed address, so it cannot be had together with random load addresses.',
  'Choose how many pointers stand in a row.',
], [slide('s', 'pointers', 1, 64, 4)], (g, at, v, { hand, end }) => {
  const { b, t, s, now } = stage(at, 6, hand, end), PTR = [0, 1, 2, 5];
  note(g, 'memory', 14, 22, 'ink'); range(6, (i) => band(g, PTR.includes(i) ? 'pointer' : 'number', 14, 30 + i * 24, 84, 20, { c: PTR.includes(i) ? 'green' : 'soft', size: 11, o: PTR.includes(i) ? 1 : 0.6 }));
  range(6, (i) => mono(g, hex(0x3000 + 8 * i).slice(4), 102, 44 + i * 24, 'soft', 0.8));
  note(g, 'RELA', 136, 22, 'blue', now(0)); PTR.forEach((p, i) => band(g, `RELATIVE ${hex(0x3000 + 8 * p)}`, 136, 30 + i * 24, 118, 20, { c: 'blue', size: 11, mono: true, o: hand ? 0.5 : (b === 0 ? 0.3 + 0.7 * t : b >= 2 ? 0.5 : 1) }));
  if (!hand && b === 1) PTR.forEach((p, i) => g.rect(201, 32 + i * 24, 50, 16, { c: 'yellow', fill: 0, w: 1.5, o: t }));
  note(g, '4 × 24 = 96 bytes', 136, 138, 'blue', hand ? 0.6 : s(0));
  const r2 = hand ? 1 : s(2), r3 = hand ? 1 : s(3); note(g, 'RELR', 272, 22, 'yellow', r2); band(g, '0x3000', 272, 30, 114, 20, { c: 'yellow', size: 11, mono: true, o: r2 }); band(g, '0x27', 272, 54, 114, 20, { c: 'yellow', size: 11, mono: true, o: r3 });
  mono(g, '0x27 = 10 0111', 272, 92, 'yellow', r3); note(g, 'bits 5, 2, 1: pointers', 272, 108, 'soft', r3); note(g, 'bit 0: the mark', 272, 124, 'soft', r3); note(g, '2 × 8 = 16 bytes', 272, 138, 'yellow', hand ? 1 : s(4));
  if (!hand && b === 5) note(g, 'prelinking: fixed addresses, so no random ones', 14, 200, 'red', t, 12);
  if (hand) { const n = v.s, a = 24 * n, r = 8 * (1 + Math.ceil((n - 1) / 63)), W = (x) => Math.max(3, (x / 1536) * 300);
    note(g, 'RELA', 14, 208, 'blue'); g.rect(60, 198, W(a), 14, { c: 'blue', fill: 0.5, w: 1 }); note(g, 'RELR', 14, 232, 'yellow'); g.rect(60, 222, W(r), 14, { c: 'yellow', fill: 0.5, w: 1 });
    foot(g, `${n} in a row: ${a} bytes, or ${r}`, { y: 266, size: 13, o: 0.5 + 0.5 * end }); }
});

export default L;
