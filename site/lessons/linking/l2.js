// Chapter 2: object files and symbols.
import { arrow, band, bend, box, code, during, film, foot, left, play, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);

const CALLS = ['add', 'show', 'save', 'stop'];
lesson('2', 'Holes and notes', [
  'One C file calls add, which is written in another file. The compiler turns this file into machine code on its own, without seeing the other.',
  'A call is the byte e8 and then four bytes: how far away the function is. The compiler cannot know, so it writes four zeros. That is a hole.',
  'Beside the code it leaves a note: at byte 5 of .text, write the distance to add. Such a note is a relocation.',
  'And in its list of names, add stands without an address. The letter U marks a name this file uses and someone else must define.',
  'Add calls. Every call to another file is one more hole, one more note. The name is listed once however often it is used.',
], [slide('n', 'calls', 1, 4, 2)], (g, at, v, { hand, end }) => {
  const n = hand ? v.n : 1, bytes = ['55', '48', '89', 'e5'], hole = [], show = hand ? 1 : during(at(0), 0.3, 0.9), red = hand ? 1 : at(1), note = hand ? 1 : at(2), sy = hand ? 1 : at(3);
  for (let i = 0; i < n; i++) { bytes.push('e8'); for (let k = 0; k < 4; k++) { hole.push(bytes.length); bytes.push('00'); } } bytes.push('5d', 'c3');
  code(g, `void run(void) { ${CALLS.slice(0, n).map((c) => `${c}();`).join(' ')} }`, 200, 26, { size: n > 3 ? 11 : 13, o: during(at(0), 0, 0.4) });
  words(g, '.text', 18, 58, { ...left, c: 'blue', o: show });
  bytes.forEach((b, i) => { const x = 18 + (i % 13) * 28, y = 70 + Math.floor(i / 13) * 34, h = hole.includes(i); box(g, b, x, y, 25, 26, { c: h && red > 0 ? 'red' : 'blue', fill: h ? 0.15 + 0.35 * red : 0.2, size: 12, o: show }); });
  words(g, 'notes', 18, 160, { ...left, c: 'yellow', o: note }); words(g, 'names', 262, 160, { ...left, c: 'green', o: sy });
  CALLS.slice(0, n).forEach((c, i) => { code(g, `at byte ${String(5 + 5 * i).padStart(2)}: distance to ${c}`, 18, 182 + i * 20, { ...left, size: 12, c: 'yellow', o: note }); code(g, `U ${c}`, 262, 182 + i * 20, { ...left, size: 12, c: 'green', o: sy }); });
  if (!hand && note > 0) arrow(g, [150, 172], [18 + 6 * 28, 100], { o: note * (1 - at(3)), upto: note });
  if (hand) foot(g, `${n} ${n === 1 ? 'hole' : 'holes'}, ${n} ${n === 1 ? 'note' : 'notes'}`, { o: end, y: 284 });
});

const REC = ['2c', '00', '00', '00', '12', '00', '0c', '00', '59', '11', '00', '00', '00', '00', '00', '00', '2a', '00', '00', '00', '00', '00', '00', '00'];
const FIELD = [[0, 4, 'st_name = 0x2c', 'where the name starts in the string table'], [4, 5, 'st_info = 0x12', '1 is GLOBAL, 2 is FUNC'], [5, 6, 'st_other = 0', 'ordinary visibility'], [6, 8, 'st_shndx = 12', 'defined in section 12, here .text'], [8, 16, 'st_value = 0x1159', 'its address'], [16, 24, 'st_size = 42', 'its length in bytes']];
lesson('2.1', 'A symbol is 24 bytes', [
  'A symbol table is a row of records, 24 bytes each. This is the record of one function.',
  'The first four bytes are not the name. They are a number: how far into a separate table of strings the name begins.',
  'One byte carries two facts. Its high digit is the binding, its low digit the type. 0x12 reads: global, function.',
  'Two bytes name the section the symbol sits in. A zero here would mean: not defined in this file.',
  ['Then the address and the size, eight bytes each, lowest byte first.', 3],
  'Step through the fields. Twenty-four bytes say everything the linker knows about a name.',
], [slide('f', 'field', 1, 6, 1)], (g, at, v, { hand, end }) => {
  const cur = hand ? [v.f - 1] : at(4) > 0 ? [4, 5] : at(3) > 0 ? [3] : at(2) > 0 ? [1] : at(1) > 0 ? [0] : [], t = hand ? 1 : Math.max(at(1) * (1 - at(2)), 0);
  REC.forEach((b, i) => { const lit = cur.some((k) => i >= FIELD[k][0] && i < FIELD[k][1]); box(g, b, 46 + (i % 8) * 39, 28 + Math.floor(i / 8) * 40, 35, 30, { c: lit ? 'yellow' : 'blue', fill: lit ? 0.45 : 0.2, size: 14, o: during(at(0), i / 40, i / 40 + 0.4) }); });
  const prog = [4, 3, 2, 1].map((i) => at(i)).find((x) => x > 0) ?? 0;
  cur.forEach((k, j) => { const o = hand ? end : during(prog, 0, 0.6); code(g, FIELD[k][2], 200, 172 + j * 44, { size: 15, bold: true, c: 'yellow', o }); words(g, FIELD[k][3], 200, 192 + j * 44, { size: 13, o }); });
  if (cur[0] === 0) { const o = hand ? 1 : t; code(g, '… \\0 m a i n \\0', 188, 250, { ...right, size: 13, c: 'soft', o }); code(g, 'g r e e t \\0 …', 196, 250, { ...left, size: 13, c: 'green', bold: true, o }); code(g, 'byte 0x2c of .strtab', 200, 272, { size: 12, c: 'yellow', o }); arrow(g, [200, 206], [200, 238], { o, upto: hand ? 1 : during(at(1), 0.2, 0.9) }); }
});

const KIND = [['uses f', 'U f', 'soft'], ['weak f', 'W f', 'green'], ['defines f', 'T f', 'blue']];
const verdict = (a, b) => (a === 2 && b === 2 ? [-1, 'two strong definitions: the link fails'] : a === 2 ? [0, 'the strong one wins'] : b === 2 ? [1, 'the strong one wins, wherever it stands'] : a === 1 ? [0, b === 1 ? 'only weak ones: the first on the line' : 'a weak one is enough'] : b === 1 ? [1, 'a weak one is enough'] : [-1, 'nobody defines f: the link fails']);
const scene = (g, a, b, o, t) => {
  const [win, say] = verdict(a, b), X = [22, 150, 278];
  band(g, '', X[0], 70, 100, 70, { c: 'soft', o }); words(g, 'main.o', X[0] + 50, 56, { o }); code(g, 'f();', X[0] + 50, 96, { size: 14, o }); code(g, 'U f', X[0] + 50, 122, { size: 13, c: 'soft', o });
  [a, b].forEach((k, i) => { const x = X[i + 1], lit = win === i; band(g, '', x, 70, 100, 70, { c: KIND[k][2], fill: lit ? 0.45 : 0.15, o }); words(g, `${'ab'[i]}.o`, x + 50, 56, { o }); words(g, KIND[k][0], x + 50, 96, { size: 14, c: 'ink', o }); code(g, KIND[k][1], x + 50, 122, { size: 13, c: KIND[k][2], o }); });
  if (win >= 0) bend(g, [X[0] + 50, 142], [X[win + 1] + 50, 142], -(50 + 20 * win), { o, upto: during(t, 0.2, 0.8) });
  foot(g, say, { c: win < 0 ? 'red' : 'yellow', o: o * during(t, 0.5, 1), y: 240 }); code(g, 'gcc main.o a.o b.o', 200, 22, { size: 13, c: 'soft', o });
};
/** Two more cases: a weak use that nobody answers (0), and two COMMON wishes merged (1). */
const extra = (g, common, o, t) => {
  const X = [22, 150, 278], B = common ? [['main.o', 'n = 1;', 'U n', 'soft'], ['a.o', 'int n;', 'C n, 4 bytes', 'yellow'], ['b.o', 'long n;', 'C n, 8 bytes', 'yellow']] : [['main.o', 'if (f) f();', 'w f', 'yellow'], ['a.o', 'no f at all', '', 'soft'], ['b.o', 'no f at all', '', 'soft']];
  B.forEach(([file, text, sym, c], i) => { band(g, '', X[i], 70, 100, 70, { c, fill: common && i === 2 ? 0.15 + 0.3 * t : 0.15, o }); words(g, file, X[i] + 50, 56, { o }); code(g, text, X[i] + 50, 96, { size: 13, o }); code(g, sym, X[i] + 50, 122, { size: 12, c, o }); });
  if (common) bend(g, [X[1] + 50, 142], [X[2] + 50, 142], -40, { o, upto: during(t, 0.2, 0.8) });
  foot(g, common ? 'merged: one n, 8 bytes' : 'nobody defines f: it links, and f is 0', { c: 'yellow', o: o * during(t, 0.4, 1), y: 240 }); code(g, common ? 'gcc -fcommon main.o a.o b.o' : 'gcc main.o a.o b.o', 200, 22, { size: 13, c: 'soft', o });
};
lesson('2.2', 'Which definition wins', [
  'main.o calls f and does not define it. The linker looks through every file on the line for a definition, and here finds one.',
  'Two files define f. The linker will not choose between them: it stops with "multiple definition".',
  'A definition can be marked weak: a stand-in, for use when nothing better comes. A strong one replaces it without a word, in either order.',
  'With only weak definitions, the first one on the command line is used.',
  'And when no file defines f at all, the hole in main.o cannot be filled. The link fails.',
  'Unless the use itself is marked weak: then it links, and the address of f is 0, so the program tests it first. A weak use takes no member out of an archive, and does not make --as-needed keep a library.',
  'One more kind, from old C. With gcc -fcommon, a global without a starting value is COMMON: only a wish for room. Wishes for one name are merged, and the largest wins. Since gcc 10 this is off, and two such lines clash.',
  'Set what a.o and b.o say about f, and see what the linker does.',
], [slide('a', 'a.o: uses, weak, strong', 0, 2, 1), slide('b', 'b.o: uses, weak, strong', 0, 2, 2)], (g, at, v, { on, hand, end }) => {
  if (hand) { scene(g, v.a, v.b, 1, 0.5 + end / 2); return; }
  play(on, at, [...[[2, 0], [2, 2], [1, 2], [1, 1], [0, 0]].map(([a, b]) => (o, t) => scene(g, a, b, o, t)), (o, t) => extra(g, 0, o, t), (o, t) => extra(g, 1, o, t)]);
});

const NAMES = [['area', 'T', 1], ['scale', 'T', 1], ['helper', 't', 0], ['count', 'b', 0], ['printf', 'U', 2], ['malloc', 'U', 2]];
const FILE = ['a shared library', 'a program', 'a program, -rdynamic'];
lesson('2.3', 'Two tables of names', [
  '.symtab lists every name in the file, private ones too. The linker and the debugger read it.',
  'The loader needs far less: only names that cross between files. What this library takes from others, and what it offers them, is copied into .dynsym.',
  'strip throws .symtab away. The file runs exactly as before, because the loader never read it. nm now finds nothing; nm -D still works.',
  'A program offers almost nothing. Its .dynsym holds what it takes, and of its own names only those that a library on the link line asks for. The flag -rdynamic makes it offer them all.',
  'Change the kind of file, and strip it. Watch which names are left for the loader.',
], [slide('k', 'library, program, -rdynamic', 0, 2, 0), slide('s', 'stripped', 0, 1, 0)], (g, at, v, { hand, end }) => {
  const kind = hand ? v.k : at(3) > 0 ? 1 : 0, strip = hand ? v.s : at(2) * (1 - at(3)), cross = hand ? 1 : at(1), exp = hand ? (kind === 1 ? 0 : 1) : 1 - at(3);
  band(g, '', 24, 44, 150, 180, { c: 'blue', o: 1 - 0.85 * strip, fill: 0.12 }); code(g, '.symtab', 99, 30, { size: 14, bold: true, c: 'blue', o: 1 - 0.7 * strip });
  band(g, '', 226, 44, 150, 180, { c: 'green', fill: 0.12, o: cross }); code(g, '.dynsym', 301, 30, { size: 14, bold: true, c: 'green', o: cross });
  NAMES.forEach(([n, l, k], i) => { const y = 66 + i * 28, o = during(at(0), i * 0.1, i * 0.1 + 0.4); code(g, `${l} ${n}`, 40, y, { ...left, size: 14, c: k ? 'ink' : 'soft', o: o * (1 - strip) }); if (k) code(g, `${l} ${n}`, hand ? 242 : 40 + 202 * during(at(1), 0.1 + i * 0.1, 0.5 + i * 0.1), y, { ...left, size: 14, c: k === 2 ? 'yellow' : 'green', o: cross * (k === 1 ? exp : 1) }); });
  if (strip > 0.5) words(g, 'stripped', 99, 134, { c: 'red', o: strip });
  foot(g, hand ? `${FILE[kind]}${strip ? ', stripped' : ''}` : kind ? 'a program: takes, offers nothing' : '', { o: hand ? end : at(3), y: 258 });
});
export default L;
