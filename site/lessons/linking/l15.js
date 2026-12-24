// Chapter 15: debug information and unwinding. The tables drawn here have the shape readelf and gdb showed for a real program
// (hunch-work/linking/verify/c15.mjs).
import { arrow, band, film, foot, left, range, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, mono: true, c, o }); };
const note = (g, s, x, y, c = 'soft', o = 1, size = 11) => { if (o > 0) g.text(s, [x, y], { ...left, size, c, o }); };
const stage = (at, n, hand, end) => { const b = hand ? n : beat(at, n), t = hand ? end : at(b); return { b, t, s: (from) => (hand || b > from ? 1 : b === from ? t : 0), now: (k) => (!hand && b === k ? 0.4 + 0.6 * t : 1) }; };
const hex = (n) => `0x${n.toString(16)}`;

const ROWS = [[0x401126, 4, 'int v = a + 1;'], [0x40112d, 5, 'v = v * 2;'], [0x401138, 6, 'r = leaf(v);'], [0x401141, 7, 'r += 3;'], [0x40114c, 8, 'return r;']], END = 0x401152;
lesson('15', 'Which line was that?', [
  'A crash report gives an address. You want a file and a line. A program built with -g carries a table that links the two.',
  'Each row says: from this address on, the code belongs to this line. A row holds until the next row begins.',
  'To look an address up, find the last row that is not above it.',
  'A return address is the instruction after a call. Looked up as it is, it may land on the line after the call. So tools look up the address minus one.',
  'The table is kept in a section called .debug_line, which is never loaded. It costs room in the file, and nothing while the program runs.',
  'Slide the address through the function.',
], [slide('s', 'address', 0, 43, 12)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 5, hand, end), addr = hand ? 0x401126 + v.s : b === 2 ? Math.round(0x401126 + t * 12) : b >= 3 ? (b === 3 && t < 0.5 ? 0x401141 : 0x401140) : 0, row = ROWS.findLastIndex(([a]) => a <= addr);
  const Y = (a) => { const i = ROWS.findLastIndex(([x]) => x <= a), next = ROWS[i + 1]?.[0] ?? END; return 40 + i * 34 + ((a - ROWS[i][0]) / (next - ROWS[i][0])) * 12; };
  note(g, 'address', 112, 28, 'soft'); note(g, 'line', 198, 28, 'soft', hand ? 1 : s(0));
  ROWS.forEach(([a, l, src], i) => { const hot = addr > 0 && i === row, o = hand ? 1 : b === 0 ? t : 1; band(g, hex(a), 108, 40 + i * 34, 84, 24, { c: hot ? 'yellow' : 'blue', size: 11, mono: true, o }); band(g, String(l), 196, 40 + i * 34, 30, 24, { c: hot ? 'yellow' : 'blue', size: 11, mono: true, o }); mono(g, src, 240, 56 + i * 34, hot ? 'yellow' : 'soft', o); });
  if (!hand && b === 1) range(4, (i) => arrow(g, [100, 46 + i * 34], [100, 70 + i * 34], { c: 'soft', o: t, upto: t, w: 1.5 }));
  if (addr > 0) { const y = Y(addr); band(g, hex(addr).slice(4), 14, y - 2, 50, 20, { c: 'yellow', size: 11, mono: true, fill: 0.4 }); arrow(g, [66, y + 8], [104, y + 8], { c: 'yellow', w: 1.5 }); }
  if (!hand && b === 3) note(g, t < 0.5 ? 'the return address' : 'the return address − 1', 14, 232, 'yellow');
  if (!hand && b === 4) note(g, '.debug_line: in the file, not in memory', 14, 232, 'green', t);
  foot(g, addr > 0 ? `${hex(addr)}: line ${ROWS[row][1]}` : '', { y: 266, size: 13, mono: true, o: hand ? 0.5 + 0.5 * end : 1 });
});

lesson('15.1', 'A tree that describes the program', [
  'Other debug sections describe the program itself. The main one, .debug_info, is a tree of entries. At its top is one entry for each source file.',
  'Under it comes an entry for each function, with the address where its code starts and its length.',
  'Under a function come its variables. Each has a name, a type, and a location: here, a number of bytes from the base of the function\'s frame.',
  'A type is an entry too. An array points to the type of its elements, a typedef to what it stands for, and so on down to a base type with a size.',
  'Asked for grid, a debugger follows the chain: 12 elements of 4 bytes are 48 bytes, starting 64 bytes below the frame base.',
  'Change the number of elements.',
], [slide('s', 'elements', 1, 24, 12)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 5, hand, end), n = hand ? v.s : 12;
  band(g, 'source file: dbg.c', 14, 20, 170, 24, { c: 'soft', size: 11, o: hand ? 1 : b === 0 ? 0.4 + 0.6 * t : 1 });
  band(g, 'function leaf: 0x401126, 0x53 bytes', 34, 50, 250, 24, { c: 'blue', size: 11, o: s(1) }); band(g, 'function mid: 0x401179, 0x26 bytes', 34, 140, 250, 24, { c: 'blue', size: 11, o: s(1) });
  band(g, 'variable v1: int, frame base − 20', 54, 80, 250, 24, { c: 'green', size: 11, o: s(2) }); band(g, 'variable grid: frame base − 64', 54, 110, 250, 24, { c: b >= 4 ? 'yellow' : 'green', size: 11, o: s(2) });
  const c = s(3); band(g, `array of ${n}`, 14, 188, 108, 26, { c: 'yellow', size: 11, o: c }); band(g, 'typedef cell_t', 146, 188, 108, 26, { c: 'yellow', size: 11, o: c }); band(g, 'int: 4 bytes', 278, 188, 108, 26, { c: 'yellow', size: 11, o: c });
  arrow(g, [122, 201], [146, 201], { o: c, upto: !hand && b === 3 ? t : 1, w: 1.5 }); arrow(g, [254, 201], [278, 201], { o: c, upto: !hand && b === 3 ? t : 1, w: 1.5 }); note(g, 'the type of grid', 14, 180, 'soft', c);
  foot(g, `grid: ${n} × 4 = ${4 * n} bytes`, { y: 258, size: 13, o: hand ? 0.5 + 0.5 * end : b === 4 ? t : 0 });
});

lesson('15.2', 'Debug information in its own file', [
  'The debug sections are often several times the size of the code. A program that is shipped usually leaves them behind.',
  'One command copies them into a second file, and strip removes them from the program. The program runs exactly as before.',
  'Later the two must be matched again. The linker stamps every build with a build ID, worked out from the file\'s contents. Both halves carry it.',
  'A debugger reads the ID from the program, or from a core dump, and looks under a fixed path: the first byte is a directory, the rest is the file name.',
  'A debug file from another build has another ID and is not used. Its lines would point at the wrong code.',
  'Try each debug file.',
], [slide('s', 'debug file', 0, 2, 0)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 5, hand, end), which = hand ? v.s : b === 4 ? 1 : 0, split = hand ? 1 : b === 0 ? 0 : b === 1 ? t : 1, dx = 212 * split;
  band(g, 'code and data', 14, 40, 110, 40, { c: 'blue', size: 11 }); note(g, 'app', 14, 32, 'blue');
  if (which < 2) { band(g, '.debug sections', 124 + dx * 0.48, 40, 160, 40, { c: which === 1 ? 'red' : 'green', size: 11 }); note(g, split > 0.9 ? (which === 1 ? 'app.debug, from another build' : 'app.debug') : '', 226, 32, which === 1 ? 'red' : 'green'); }
  const ido = hand ? 1 : s(2); mono(g, 'ID 4f2a91c0', 14, 100, 'yellow', ido); if (which < 2) mono(g, which === 1 ? 'ID 77b30e5d' : 'ID 4f2a91c0', 226, 100, which === 1 ? 'red' : 'yellow', ido);
  const po = hand ? 1 : s(3); note(g, 'the debugger looks for', 14, 150, 'soft', po); mono(g, '/usr/lib/debug/.build-id/4f/2a91c0.debug', 14, 170, 'ink', po);
  if (po > 0) { g.rect(177, 158, 17, 18, { c: 'yellow', fill: 0, w: 1.5, o: po }); note(g, 'first byte', 172, 196, 'yellow', po); }
  const F = [['IDs match: names and lines are back', 'green'], ['another ID: the file is not used', 'red'], ['no file: only addresses', 'red']][which];
  foot(g, hand || b === 4 ? F[0] : b === 3 ? 'found by the ID alone' : '', { y: 258, size: 13, c: hand || b === 4 ? F[1] : 'yellow', o: hand ? 0.5 + 0.5 * end : t });
});

const SLOT = ['return to main', 'saved rbp', 'a local', 'return to mid', 'saved rbp', 'a local', 'a local'];
lesson('15.3', 'Walking the stack', [
  'A backtrace needs, for every function still running, the address it will return to. Those addresses are on the stack, mixed with everything else.',
  'One way to find them: each function saves its caller\'s frame pointer and sets its own. Every saved pointer leads to the next, and a return address lies just above each.',
  'A tool follows that list. It is quick, but it costs a register, and optimised code often does without it.',
  'The other way is a table. For every address in the code it gives a rule for one fixed point, the CFA: the place the stack pointer stood at before the call.',
  'The return address is at a fixed distance from the CFA: on x86-64, 8 bytes below it. As the function pushes and pops, the rule changes and the CFA stays.',
  'This table is in a section called .eh_frame, and it is loaded. C++ exceptions use it while the program runs, even in a stripped program.',
  'Step through the first instructions of the function.',
], [slide('s', 'step', 0, 3, 0)], (g, at, v, { hand, end }) => {
  const { b, t, s } = stage(at, 6, hand, end), step = hand ? v.s : b === 4 ? Math.min(3, Math.floor(t * 4)) : 0, cfi = hand || b >= 3, Y = (i) => 22 + i * 26;
  const sp = [3, 4, 4, 6][step], RULE = ['rsp+8', 'rsp+16', 'rbp+16', 'rbp+16'], INS = ['at the first instruction', 'after push rbp', 'after mov rbp, rsp', 'after sub rsp, 16'];
  SLOT.forEach((name, i) => { const ret = i === 0 || i === 3, o = cfi && i > sp ? 0.25 : 1; band(g, name, 14, Y(i), 130, 22, { c: ret ? (b >= 1 || hand ? 'yellow' : 'soft') : i === 1 || i === 4 ? 'blue' : 'soft', size: 11, o }); });
  if (!hand && (b === 1 || b === 2)) { arrow(g, [166, Y(4) + 11], [166, Y(1) + 11], { c: 'blue', upto: b === 1 ? t : 1, w: 1.5 }); g.line([[146, Y(4) + 11], [166, Y(4) + 11]], { c: 'blue', w: 1.5 }); g.line([[146, Y(1) + 11], [166, Y(1) + 11]], { c: 'blue', w: 1.5 }); note(g, 'rbp', 176, Y(4) + 15, 'blue'); note(g, 'the caller\'s frame', 176, Y(1) + 15, 'blue', b === 1 ? t : 1); }
  if (cfi) { const o = hand ? 1 : s(3); g.line([[8, Y(3) - 2], [196, Y(3) - 2]], { c: 'green', w: 2, o }); note(g, 'CFA', 200, Y(3) + 2, 'green', o, 12); arrow(g, [176, Y(sp) + 11], [148, Y(sp) + 11], { c: 'yellow', o, w: 1.5 }); note(g, step >= 2 && sp === 4 ? 'rsp, rbp' : 'rsp', 180, Y(sp) + 15, 'yellow', o);
    if (step === 3) { arrow(g, [176, Y(4) + 11], [148, Y(4) + 11], { c: 'blue', o, w: 1.5 }); note(g, 'rbp', 180, Y(4) + 15, 'blue', o); }
    note(g, INS[step], 250, 60, 'soft', o); note(g, 'rule for the CFA', 250, 84, 'soft', o); mono(g, RULE[step], 250, 104, 'green', o, 14); note(g, 'return address', 250, 136, 'soft', hand ? 1 : s(4)); mono(g, 'CFA − 8', 250, 156, 'yellow', hand ? 1 : s(4), 14); }
  foot(g, !hand && b === 5 ? '.eh_frame: loaded, and kept by strip' : hand ? `CFA = ${RULE[step]}` : '', { y: 262, size: 13, c: 'green', o: hand ? 0.5 + 0.5 * end : t });
});

export default L;
