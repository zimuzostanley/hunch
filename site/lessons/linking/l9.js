// Chapter 9: finding a symbol. The numbers of 9.2 to 9.4 are real GNU hashes (hunch-work/linking/tools/hashdemo.mjs).
import { arrow, band, bend, film, foot, left, range, right, slide, words } from './kit.js';
const L = {}, lesson = film(L);
const beat = (at, n) => Math.max(0, ...range(n, (i) => (at(i) > 0 ? i : 0)));
const mono = (g, s, x, y, c = 'ink', o = 1, size = 12) => g.text(s, [x, y], { ...left, size, mono: true, c, o });

lesson('9', 'The first one in the list wins', [
  'Code in libui.so calls malloc. The call does not say whose malloc. The loader has to find one.',
  'It walks its list of objects from the top, in the order they were mapped, and asks each one: do you define malloc?',
  'The first that says yes is taken, and the walk stops. Here that is the C library.',
  'Now preload a library that has a malloc of its own. It stands near the top of the list, so the walk reaches it first.',
  'Every object gets that malloc now: the program, every library, whoever calls malloc by name. One definition serves them all. This is called interposition.',
  'Switch the preload on and off.',
], [slide('s', 'preload', 0, 1, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), pre = hand ? v.s === 1 : b >= 3, t = hand ? end : at(b), rows = [['app', false], ...(pre ? [['libtrace.so', true]] : []), ['libui.so', false], ['libc.so.6', true]], hit = rows.findIndex((x) => x[1]), walk = hand ? hit : b === 0 ? -1 : b === 1 ? Math.min(hit, Math.floor(t * (hit + 0.99))) : hit, done = hand || b >= 2;
  words(g, 'the list', 196, 16, { size: 12 }); words(g, 'defines malloc?', 318, 16, { size: 11 });
  rows.forEach(([n, def], i) => { const y = 34 + i * 48, win = done && i === hit, asked = i <= walk, o = !hand && b === 3 && n === 'libtrace.so' ? t : 1; band(g, n, 136, y, 120, 32, { c: win ? 'green' : n === 'libtrace.so' ? 'blue' : n === 'libui.so' ? 'yellow' : 'soft', o, size: 12, mono: true, fill: win ? 0.4 : 0.18 });
    words(g, def ? 'yes' : 'no', 318, y + 16, { size: 12, c: def ? (win ? 'green' : 'soft') : 'soft', o: asked ? (i === walk && !done ? 0.4 + 0.6 * t : 1) : def && done && i > hit ? 0.35 : 0 }); if (def && done && i > hit) words(g, 'never asked', 318, y + 32, { size: 11, c: 'soft', o: 0.7 }); });
  const uy = 34 + rows.findIndex((x) => x[0] === 'libui.so') * 48 + 16; g.text('calls malloc', [66, uy - 9], { size: 11, c: 'yellow', o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)) }); arrow(g, [20, uy + 4], [132, uy + 4], { o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)), w: 1.5 });
  if (walk >= 0) arrow(g, [272, 40], [272, 34 + walk * 48 + 26], { c: done ? 'green' : 'yellow', o: 0.9, w: 1.5 });
  foot(g, pre ? 'everyone now gets the malloc of libtrace.so' : 'the malloc of libc.so.6 is taken', { c: pre ? 'blue' : 'green', o: hand ? 0.5 + 0.5 * end : b >= 2 ? (b === 2 || b === 4 ? t : 1) : 0, y: 276, size: 12 });
});

const FN = ['render', 'parse', 'cache', 'hash'], HIDE_AT = { parse: 1, cache: 2, hash: 3 };
lesson('9.1', 'What a library shows the world', [
  'Unless told otherwise, every function of a shared library that is not static is exported: listed in its dynamic symbol table, for anyone to call, and for anyone to replace.',
  'Because someone might replace it, even the library\'s own call to such a function goes the long way round, through a slot.',
  'Mark a function hidden, and it leaves that table. The other source files of the library still see it. The outside does not.',
  'A call to a hidden function is settled when the library is linked: a direct call, and nobody can step in between. A protected function gets the same and stays exported. With -Bsymbolic that holds for a whole library.',
  'Building with -fvisibility=hidden hides everything. Then only what is marked default is exported: the interface, chosen on purpose.',
  'Hide more and more of the library.',
], [slide('s', 'hidden functions', 0, 3, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 5 : beat(at, 5), h = hand ? v.s : b < 2 ? 0 : b < 4 ? 1 : 3, t = hand ? end : at(b), hidden = (n) => (HIDE_AT[n] ?? 9) <= h, shown = FN.filter((n) => !hidden(n));
  g.rect(24, 26, 236, 212, { c: 'soft', fill: 0.05, w: 1.5, o: 0.7 }); words(g, 'libkit.so', 142, 14, { size: 12 }); words(g, 'nm -D', 330, 14, { size: 12 });
  FN.forEach((n, i) => { const y = 42 + i * 48, hid = hidden(n), fresh = !hand && ((b === 2 && n === 'parse') || (b === 4 && HIDE_AT[n] > 1)); band(g, n, 44, y, 120, 30, { c: hid ? 'soft' : 'green', o: !hand && b === 0 ? 0.4 + 0.6 * t : 1, size: 12, mono: true, fill: hid ? 0.1 : 0.3 }); if (hid) words(g, 'hidden', 204, y + 15, { size: 11, c: 'soft', o: fresh ? t : hand ? 0.4 + 0.6 * end : 1 }); });
  shown.forEach((n, i) => mono(g, n, 304, 44 + i * 24, 'green', !hand && b === 0 ? t : 1));
  if (hand || b >= 1) { if (hidden('parse')) arrow(g, [104, 73], [104, 89], { o: hand ? 0.9 : b === 3 ? t : 1, upto: hand ? 1 : b === 3 ? t : 1 }); else { band(g, 'slot', 190, 72, 48, 20, { c: 'yellow', size: 11, mono: true, o: hand ? 1 : b === 1 ? t : 1 }); arrow(g, [166, 60], [200, 70], { o: hand ? 0.9 : b === 1 ? t : 1, upto: hand ? 1 : b === 1 ? t : 1, w: 1.5 }); bend(g, [200, 94], [166, 106], -6, { o: hand ? 0.9 : b === 1 ? t : 1, upto: hand ? 1 : b === 1 ? t : 1, w: 1.5 }); } }
  foot(g, `${shown.length} name${shown.length === 1 ? '' : 's'} exported${!hand && b === 0 ? '' : hidden('parse') ? ', render calls parse directly' : ', render calls parse through a slot'}`, { o: hand ? 0.5 + 0.5 * end : 0.4 + 0.6 * t, y: 276, size: 12 });
});

const SIN = [['', '', '5381'], ['s', '115', '177688'], ['i', '105', '5863809'], ['n', '110', '193505807']];
lesson('9.2', 'A number for every name', [
  'To find one name among thousands, the loader does not compare letters down a long list. First it turns the name into a number, called its hash. Take the name sin.',
  'It starts with the number 5381.',
  'For the first letter, s: multiply by 33 and add the code of the letter, 115.',
  'The same for i, code 105.',
  'And for n, code 110. The hash of sin is 193505807.',
  'The number is kept to 32 bits. For a longer name it grows past that, and whatever goes beyond is dropped.',
  'The hash chooses a bucket: divide by the number of buckets and take the remainder. Only that one bucket is searched.',
  'Step through the letters.',
], [slide('s', 'letters done', 0, 3, 2)], (g, at, v, { hand, end }) => {
  const b = hand ? 7 : beat(at, 7), done = hand ? v.s : Math.max(0, Math.min(3, b - 1)), t = hand ? end : at(b);
  'sin'.split('').forEach((ch, i) => band(g, ch, 150 + i * 36, 14, 30, 30, { c: i < done ? 'green' : i === done && (hand || b >= 2) ? 'yellow' : 'soft', size: 16, mono: true, o: !hand && b === 0 ? 0.4 + 0.6 * t : 1 }));
  SIN.forEach(([ch, codeOf, val], i) => { if (i > done || (!hand && b < 1)) return; const y = 76 + i * 34, fresh = !hand && i === done && b >= 1 && b <= 4, o = fresh ? t : hand && i === done ? 0.4 + 0.6 * end : i === done ? 1 : 0.6; if (i) mono(g, `${SIN[i - 1][2]} × 33 + ${codeOf}`, 40, y, 'ink', o); else mono(g, 'start', 40, y, 'soft', o); mono(g, `= ${val}`, 250, y, i === done ? 'yellow' : 'ink', o); if (i) mono(g, ch, 20, y, 'green', o); });
  if (!hand && b >= 5) { words(g, 'kept to 32 bits: 8 hex digits', 200, 216, { size: 12, o: b === 5 ? t : 0.7 }); }
  if (!hand && b >= 6) { range(3, (i) => band(g, String(i), 148 + i * 40, 234, 32, 24, { c: i === 2 ? 'yellow' : 'soft', size: 12, mono: true, o: i === 2 ? 0.4 + 0.6 * t : 0.7 })); }
  foot(g, hand ? (done === 3 ? 'the hash of sin: 193505807' : `after ${done} letter${done === 1 ? '' : 's'}: ${SIN[done][2]}`) : b >= 6 ? '193505807 mod 3 = 2: bucket 2' : '', { o: hand ? 0.5 + 0.5 * end : b >= 6 ? t : 0, y: 280, size: 12 });
});

const SYM = [[1, 'puts', '', 'an import'], [2, 'emit', '7c964f74', ''], [3, 'parse', '1020dd81', 'last'], [4, 'render', '192ccfe4', ''], [5, 'trim', '7c9e9e61', 'last'], [6, 'scan', '7c9dd12b', 'last'], [7, 'flush', '0f71fd67', 'last']], FIRST = [2, 4, 6, 7];
const LOOK = [['trim', '7c9e9e61', 1, [4, 5], 5], ['draw', '7c95d753', 3, [7], 0], ['scan', '7c9dd12b', 2, [6], 6]];
lesson('9.3', 'Bucket, chain, stop', [
  'The hash table of a library has buckets. A bucket holds one number: the index of the symbol at which its run of symbols begins.',
  'The loader looks for trim. The hash of trim is 0x7c9e9e61, and that number mod 4 is 1. Bucket 1 begins at symbol 4.',
  'Beside each symbol the table keeps a chain word: the hash of that symbol, with the lowest bit used as a flag. The loader compares numbers, not names. The word of symbol 4 does not match.',
  'The flag of symbol 4 is 0, which means the bucket goes on. The word of symbol 5 matches. Only now are the letters compared: it is trim.',
  'Now draw, which this library does not define. Its hash mod 4 is 3, and bucket 3 begins at symbol 7. That word does not match, and its flag is 1: the bucket ends. Not here, after one read.',
  'puts is in the symbol table too, but the library only uses it. Such imports stand before the first hashed symbol, and no bucket ever leads to them.',
  'Look up three names.',
], [slide('s', 'name', 1, 3, 1)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), which = hand ? v.s - 1 : b === 4 ? 1 : 0, [name, hash, bucket, path, found] = LOOK[which], t = hand ? end : at(b), reach = hand ? path.length : b <= 1 ? 0 : b === 2 ? 1 : path.length, active = hand || (b >= 1 && b <= 4);
  words(g, 'bucket', 60, 18, { size: 11 }); words(g, 'begins at', 60, 40, { size: 11 });
  FIRST.forEach((f, i) => { const on = active && i === bucket; g.text(String(i), [130 + i * 44, 18], { size: 11, mono: true, c: on ? 'yellow' : 'soft' }); band(g, String(f), 112 + i * 44, 28, 36, 24, { c: on ? 'yellow' : 'soft', size: 12, mono: true, o: on ? 0.4 + 0.6 * (b === 1 || b === 4 || hand ? t : 1) : !hand && b === 0 ? 0.4 + 0.6 * t : 0.8 }); });
  if (active) { mono(g, name, 306, 22, 'yellow', 1, 13); mono(g, `0x${hash}`, 306, 40, 'yellow', 0.9, 11); }
  SYM.forEach(([i, n, w, flag], k) => { const y = 78 + k * 25, step = path.indexOf(i), on = active && step >= 0 && step < reach, cur = on && step === reach - 1, hit = on && i === found, imp = i === 1 && !hand && b === 5; if (on || imp) band(g, '', 22, y - 11, 356, 22, { c: imp ? 'blue' : hit ? 'green' : 'yellow', fill: 0.16, o: cur || imp ? 0.4 + 0.6 * t : 0.6 });
    mono(g, String(i), 32, y, 'soft'); mono(g, n, 62, y, hit ? 'green' : imp ? 'blue' : 'ink'); const cw = hand || b > 2 ? 1 : b === 2 ? t : 0; mono(g, w ? `0x${w}` : '', 150, y, on ? (hit ? 'green' : 'yellow') : 'ink', w ? cw : 0); words(g, flag === 'last' ? 'flag 1: bucket ends' : flag, 252, y, { ...left, size: 11, c: flag === 'last' ? 'ink' : 'soft', o: !flag ? 0 : flag === 'last' ? cw * (on && !hit ? 1 : 0.55) : hand || b >= 5 ? 0.55 : 0 }); });
  foot(g, !active ? (b === 5 ? 'imports are never found here' : '') : reach < path.length || (b === 1 && !hand) ? (b === 1 ? `bucket ${bucket} begins at symbol ${FIRST[bucket]}` : 'no match: go on') : found ? `found at symbol ${found}, after ${path.length} chain word${path.length === 1 ? '' : 's'}` : `not here, after ${path.length} chain word`, { c: active && reach === path.length && !found && !(b === 1 && !hand) ? 'red' : 'yellow', o: hand ? 0.5 + 0.5 * end : b >= 1 ? t : 0, y: 276, size: 12 });
});

const PAIR = (i) => (i === 0 ? [37, 63] : i === 1 ? [0, 54] : [(i * 37 + 11) % 64, (i * 53 + 29) % 64]);
const lit = (k) => { const s = new Set(); for (let i = 0; i < k; i++) PAIR(i).forEach((x) => s.add(x)); return s; };
lesson('9.4', 'Two lamps for every name', [
  'A program may load dozens of libraries, and each name it needs is in only one of them. So most lookups in a library end with "not here". A filter makes that answer cheap.',
  'The filter is a strip of bits. Every name the library defines switches on two of them, chosen by its hash. For render they are bits 37 and 63.',
  'parse switches on two more: 0 and 54.',
  'A lookup tests the two bits of the name it wants. For draw they are 19 and 29. One of them is dark, so draw is surely not in this library. The loader has read one word of memory, and moves on.',
  'If both bits are on, the name may be here, and the loader goes on to the bucket. It can still be a false alarm: bits 0 and 63 are both on, each because of a different name.',
  'Every exported name switches on up to two more bits. The fuller the strip, the more false alarms. One more reason to export only what is needed.',
  'Export more and more names.',
], [slide('s', 'names exported', 2, 30, 8)], (g, at, v, { hand, end }) => {
  const b = hand ? 6 : beat(at, 6), k = hand ? v.s : b < 1 ? 0 : b < 2 ? 1 : b < 5 ? 2 : 2 + Math.round(12 * at(5)), S = lit(k), t = hand ? end : at(b), x = (i) => 8 + i * 6, query = !hand && b === 3 ? [19, 29] : !hand && b === 4 ? [0, 63] : null;
  words(g, 'the filter: 64 bits', 200, 36, { size: 12, o: 0.5 + 0.5 * (hand ? 1 : Math.max(at(0), 0.01)) });
  range(64, (i) => { const on = S.has(i), fresh = !hand && ((b === 1 && PAIR(0).includes(i)) || (b === 2 && PAIR(1).includes(i))); g.rect(x(i), 78, 5, 34, { c: on ? 'yellow' : 'soft', fill: on ? (fresh ? 0.3 + 0.7 * t : 0.9) : 0.12, w: 0.5, o: 1 }); });
  [0, 16, 32, 48, 63].forEach((i) => g.text(String(i), [x(i) + 2, 66], { size: 11, mono: true, c: 'soft' }));
  if (!hand && b >= 1 && b <= 2) { const [p, q2] = PAIR(b - 1); mono(g, b === 1 ? 'render' : 'parse', 170, 160, 'yellow', t, 13); [p, q2].forEach((i) => arrow(g, [200, 150], [x(i) + 2, 116], { o: t, upto: t, w: 1.5 })); }
  if (query) { query.forEach((i) => { const on = S.has(i); arrow(g, [x(i) + 2, 150], [x(i) + 2, 116], { c: on ? 'green' : 'red', o: t, upto: t }); g.text(on ? 'on' : 'dark', [Math.min(376, Math.max(24, x(i) + 2)), 164], { size: 11, c: on ? 'green' : 'red', o: t }); }); mono(g, b === 3 ? 'looking for draw' : 'looking for another name', 130, 196, 'ink', t, 12); }
  const pct = Math.round((100 * S.size * S.size) / 4096);
  foot(g, hand || b === 5 ? `${k} names, ${S.size} of 64 bits on: about ${pct} false alarms in 100` : b === 3 ? 'one bit dark: surely not here' : b === 4 ? 'both on: perhaps here, go and look' : '', { c: b === 3 && !hand ? 'red' : 'yellow', o: hand ? 0.5 + 0.5 * end : b >= 3 ? (b === 5 ? 1 : t) : 0, y: 250, size: 12 });
});
void right;
export default L;
