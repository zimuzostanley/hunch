// Chapter 1: from source to a running program.
import { box, choice, code, during, film, left, link, mix, mono, no, output, range, slide, turn, words, yes } from './lib.js';
import { stream } from '../../books/cpp/input.js';
const L = {}, lesson = film(L);

lesson(1, 'What the compiler sees, and what the linker sees', [
  'Two source files. `main.cc` calls a function `load`, and `disk.cc` holds its body.',
  'The compiler takes one file at a time. In `main.cc` it only needs to know the shape of `load`. The declaration tells it.',
  'So it writes the call with a hole in it: "address of load, to be filled in". The object file carries a list of its holes.',
  '`disk.cc` becomes an object file too. Its list says: load is here.',
  'The linker lays both side by side and fills each hole with the address of the one definition of that name.',
  ['No definition: the hole stays open, and the linker says that it finds no definition of load. Two definitions: which one? "multiple definition". Both appear only at this last step.', 4],
  'A, B and C are three broken versions of the files. Say who will complain before you look.',
], [choice('k', 'files', ['good', 'A', 'B', 'C'])], (g, at, v, { on, hand }) => {
  const k = hand ? v.k : at(5) > 0 ? (at(5) < 0.5 ? 2 : 3) : 0, o1 = on(0, 2) * (hand ? 0 : 1), s = 12;
  const A = k === 1 ? ['int main() {', '  return load(3);', '}'] : ['int load(int);', 'int main() {', '  return load(3);', '}'], B = k === 2 ? ['int save(int n)', '{ return n + 1; }'] : ['int load(int n)', '{ return n + 1; }'];
  const obj = hand ? 1 : at(2), t2 = hand ? 1 : at(3), lk = hand ? 1 : at(4), bad = k === 1;
  words(g, 'main.cc', 90, 18, { c: 'blue' }); words(g, 'disk.cc', 300, 18, { c: 'green' });
  box(g, '', 10, 30, 170, 82, { c: 'blue', o: during(at(0), 0, 0.5) }); code(g, A, 20, 46, { size: s, o: during(at(0), 0.2, 0.7), each: (i) => ({ hi: k !== 1 && i === 0 && !hand && at(1) > 0 && at(2) === 0 ? 'yellow' : null, ho: at(1) }) });
  box(g, '', 215, 30, 170, 82, { c: 'green', o: during(at(0), 0.3, 0.8) }); code(g, B, 225, 46, { size: s, o: during(at(0), 0.5, 1) }); if (k === 3) mono(g, 'and once more below', 225, 98, { ...left, size: 11, c: 'red' });
  if (bad) { no(g, 95, 160, 1, 12); words(g, 'the compiler stops here:', 200, 200); words(g, 'it has never heard of load', 200, 222, { c: 'red' }); return; }
  if (obj > 0) { g.arrow([95, 116], [95, 146], { c: 'soft', w: 2, upto: during(obj, 0, 0.4) }); const o = during(obj, 0.3, 0.8); box(g, '', 10, 150, 170, 70, { c: 'blue', o }); mono(g, 'main.o', 24, 164, { ...left, size: 11, c: 'soft', o }); mono(g, 'call', 24, 192, { ...left, size: 13, o }); g.rect(66, 180, 104, 24, { c: 'yellow', w: 2, fill: 0.08, o }); if (lk < 0.6 || k === 2) mono(g, '? load', 118, 192, { c: 'yellow', o }); }
  if (t2 > 0) { g.arrow([300, 116], [300, 146], { c: 'soft', w: 2, upto: during(t2, 0, 0.4) }); const o = during(t2, 0.3, 0.8); box(g, '', 215, 150, 170, 70, { c: 'green', o }); mono(g, 'disk.o', 229, 164, { ...left, size: 11, c: 'soft', o }); mono(g, k === 2 ? 'save at 0x40' : 'load at 0x40', 300, k === 3 ? 183 : 192, { c: k === 2 ? 'ink' : 'green', o }); if (k === 3) mono(g, 'load at 0x90', 300, 203, { c: 'red', o }); }
  if (lk > 0 && k !== 2) { link(g, [235, k === 3 ? 183 : 192], [172, 190], { c: 'yellow', upto: during(lk, 0, 0.6), d: 6 }); if (lk >= 0.6) mono(g, k === 3 ? 'which?' : '0x40', 118, 192, { c: k === 3 ? 'red' : 'green', bold: true, o: during(lk, 0.6, 0.9) }); }
  const msg = [['one program', 'green'], [], ['no definition of load found', 'red'], ['multiple definition of load', 'red']][k], o = hand ? 1 : at(5) > 0 ? 1 : during(lk, 0.7, 1); if (o > 0) { mono(g, k ? `ld: ${msg[0]}` : msg[0], 200, 256, { c: msg[1], size: 15, o }); words(g, k ? 'every file compiled, the program did not link' : 'every hole is filled', 200, 280, { size: 13, o }); }
  if (!hand && at(1) > 0 && at(2) === 0) words(g, 'enough to write the call', 95, 134, { size: 13, c: 'yellow', o: o1 * during(at(1), 0.4, 1) });
});

const TXT = '42kg 7\n', X = (i) => 74 + i * 42, SEE = ['4', '2', 'k', 'g', '␣', '7', '\\n'];
lesson('1.1', 'A stream takes what fits and leaves the rest', [
  'The input is a row of characters, with a mark at the next one to be read. `␣` is a space, `\\n` a line end.',
  '`cin >> n` for an `int` first skips white space, then takes digits. It stops at `k`, and `k` stays where it is.',
  'Now `cin >> c` for a `char`. It takes the `k`, exactly one character.',
  ['`cin >> m` for another `int`: the mark is at `g`. That cannot start a number, so the read fails. m becomes 0, and the stream is marked as failed.', 4],
  'From now on every read returns at once and changes nothing. The 7 is still there, but nobody gets to it.',
  'A stream used as a condition says whether the last read worked. So `while (cin >> n)` ends exactly at the first failure.',
  'Set how many reads are made, and what the second one asks for.',
], [slide('n', 'reads', 0, 4, 2), choice('t', 'second variable', ['char', 'string', 'int'])], (g, at, v, { hand }) => {
  const types = ['int', hand ? ['char', 'string', 'int'][v.t] : 'char', 'int', 'int'], names = ['n', hand ? ['c', 's', 'k'][v.t] : 'c', 'm', 'z'], done = hand ? v.n : at(4) > 0 ? 3 + at(4) : at(3) > 0 ? 2 + at(3) : at(2) > 0 ? 1 + at(2) : at(1), s = stream(TXT), pos = [0], got = [], st = [true];
  for (let i = 0; i < 4; i++) { got.push(s.read(types[i], '−1')); pos.push(s.at()); st.push(s.ok()); }
  const k = Math.floor(done), f = done - k, p = mix(pos[Math.min(k, 4)], pos[Math.min(k + 1, 4)], during(f, 0.2, 0.8));
  [...SEE].forEach((c, i) => box(g, c, X(i) - 18, 60, 36, 40, { size: 17, c: i < p - 0.4 ? 'faint' : 'blue', textc: i < p - 0.4 ? 'soft' : 'ink', o: during(at(0), i / 12, i / 12 + 0.4) }));
  const good = st[Math.min(4, Math.ceil(done - 0.3))]; g.arrow([X(p) - 20, 136], [X(p) - 20, 106], { c: good ? 'yellow' : 'red', o: during(at(0), 0.6, 1) }); words(g, 'next', X(p) - 20, 148, { size: 12, c: good ? 'yellow' : 'red', o: during(at(0), 0.6, 1) });
  for (let i = 0; i < 4; i++) { const o = i < done - 0.05 ? during(Math.min(1, done - i), 0.3, 0.9) : 0.0; if (o > 0) { const x = 36 + i * 90; mono(g, `>> ${names[i]}`, x + 36, 180, { size: 13, o, c: st[i + 1] ? 'ink' : 'red' }); box(g, got[i] === '−1' ? '?' : got[i], x, 194, 72, 32, { c: st[i + 1] ? 'green' : 'red', o }); words(g, st[i + 1] ? types[i] : got[i] === 0 ? 'fails, 0' : 'untouched', x + 36, 240, { size: 12, o, c: st[i + 1] ? 'soft' : 'red' }); } }
  const state = hand || at(3) > 0.6 || at(5) > 0 ? 1 : 0; if (state) { const okay = st[Math.min(4, k)]; mono(g, `if (cin)  →  ${okay && !(at(3) > 0.6 && !hand) ? 'true' : 'false'}`, 200, 274, { c: okay && !(at(3) > 0.6 && !hand) ? 'green' : 'red', o: hand ? 1 : during(Math.max(at(5), during(at(3), 0.6, 1) * 0.8), 0, 1) }); }
  const w = hand ? 0 : at(5); words(g, hand ? 'the text again, read afresh' : 'cin', 200, 24, { o: at(0) * (1 - during(w, 0, 0.4)) }); mono(g, 'while (cin >> n)', 200, 24, { size: 17, c: 'yellow', o: during(w, 0.4, 1) });
});

const F = ['bool grows(int n) {', '  return n + 1 > n;', '}'], G2 = ['int get(int *p) {', '  int v = *p;', '  if (p == nullptr)', '    return -1;', '  return v;', '}'], H = ['bool grows(unsigned n) {', '  return n + 1 > n;', '}'];
lesson('1.2', 'UB: what the compiler may do without a rule', [
  'Is n + 1 always greater than n? The largest `int` is 2147483647. One more does not fit.',
  'The standard does not say what happens then. It leaves the behaviour open on purpose: no rule covers a program that does this. The name for it is UB, short for: behaviour that the standard does not define.',
  'So the compiler may reason: in every run that has a meaning, n + 1 did fit. Then n + 1 > n is true. It drops the addition and the test.',
  'The same with pointers. Line 2 reads through p. A run with p equal to `nullptr` has no meaning from there on.',
  ['So in every run with a meaning, p is not `nullptr` at line 3. The test can never succeed, and it is deleted. Your check came one line too late.', 4],
  'With `unsigned` the standard does have a rule: wrap round at $2^{32}$. Now the test can fail, and it must stay.',
  'Three functions. Choose one and look at what is left of it.',
], [choice('k', 'function', ['1', '2', '3'], 1), slide('o', 'optimised', 0, 1, 1, 1, (i) => (i ? 'yes' : 'no'))], (g, at, v, { on, hand }) => {
  const k = hand ? v.k : at(5) > 0 ? 2 : at(3) > 0 ? 1 : 0, src = [F, G2, H][k], cut = hand ? v.o : k === 0 ? during(at(2), 0.3, 1) : k === 1 ? during(at(4), 0.3, 1) : 0, o = hand ? 1 : k === 0 ? during(at(0), 0, 0.5) : k === 1 ? during(at(3), 0, 0.5) : during(at(5), 0, 0.5), y = 44;
  const c = code(g, src, 60, y, { size: 15, gap: 25, o, each: (i) => (k === 1 && cut > 0 && (i === 2 || i === 3) ? { o: 1 - 0.75 * cut } : k === 1 && i === 1 ? { hi: 'yellow', ho: hand ? 0 : at(3) } : {}) });
  if (k === 1 && cut > 0) { g.line([[70, c.Y(2)], [250, c.Y(2)]], { c: 'red', w: 2, upto: cut }); g.line([[80, c.Y(3)], [180, c.Y(3)]], { c: 'red', w: 2, upto: cut }); }
  if (k === 0 && cut > 0) { g.line([[c.X(9), c.Y(1)], [c.X(18), c.Y(1)]], { c: 'red', w: 2, upto: cut }); mono(g, 'true', c.X(23), c.Y(1), { size: 15, c: 'green', bold: true, o: cut }); }
  const yb = 215; words(g, 'what is left', 60, yb - 24, { ...left, o: k === 2 ? o : cut }); const out = [['mov eax, 1', 'ret'], ['mov eax, [rdi]', 'ret'], ['cmp edi, -1', 'setne al', 'ret']][k]; if (k === 2 && !(hand && !v.o)) out.forEach((s, i) => mono(g, s, 60, yb + i * 22, { ...left, c: 'green', o: during(o, 0.4, 1) })); else if (k !== 2) out.forEach((s, i) => mono(g, s, 60, yb + i * 22, { ...left, c: 'green', o: cut }));
  if (!hand && k === 0) { words(g, '2147483647 + 1', 260, yb - 24, { c: 'yellow', o: on(0, 2) }); words(g, 'no rule for this', 260, yb + 4, { c: 'red', o: on(1, 2) }); }
  if (k === 2) words(g, 'only for the largest n is it false', 200, 284, { size: 13, o: during(o, 0.6, 1) }); if (k === 1 && !hand) words(g, 'p was used here', 300, c.Y(1), { size: 13, c: 'yellow', o: on(3, 5) }); if (hand && !v.o && k !== 2) words(g, 'nothing removed yet', 200, 230);
});
export default L;
