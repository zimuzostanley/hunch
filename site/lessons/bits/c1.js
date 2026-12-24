// Chapter 1: counting in other bases.
import { D, bitRow, bits, box, brace, clamp, code, during, film, group, hex, hop, left, low, minus, mix, range, right, slide, step, words } from './lib.js';
const L = {}, lesson = film(L);
const digitsOf = (n, b) => [...n.toString(b)].map((c) => parseInt(c, b));

lesson(1, 'What a row of digits is worth', [
  'Take 407. The digits are only digits. What makes the 4 worth four hundred is the place it stands in.',
  'The places are powers of the base. Change the base from 10 to 16 and the same digits stand on bigger places.',
  'Base 16 needs sixteen digits. After 9 come A, B, C, D, E, F: ten to fifteen, each written with one mark.',
  ['Now count up from 0x9FE. When every place on the right is full, they all fall back to 0 and carry one left.', 4],
  'Going down is the same film backwards: 0xA00 − 1 is 0x9FF. A 0 borrows, and becomes the largest digit.',
  'Why 16? Because it is 2 × 2 × 2 × 2, so one hex digit is exactly four bits. An octal digit is exactly three.',
  'A prefix names the base: 0b, 0o or 0x. In C a bare leading 0 also means octal, so 010 is eight.',
  'If nobody names the base, try some. The digits 132 are worth 42 in base 5: 25 + 15 + 2. Base 4 gives less, and base 6 already more.',
  'Set the number and the base. Watch the digits change while the amount does not.',
], [slide('n', 'number', 1, 1023, 407), slide('b', 'base', 2, 16, 10)], (g, at, v, { on, end, hand }) => {
  const show = (n, b, y, o, morph = 1) => { const d = digitsOf(n, b), k = d.length, w = Math.min(64, 340 / k), x0 = 200 - (w * k) / 2; let x = 30; const scale = 340 / Math.max(n, 1);
    d.forEach((c, i) => { const p = b ** (k - 1 - i), X = x0 + i * w; words(g, `${p}`, X + w / 2, y - 14, { o, c: 'yellow', size: k > 7 ? 11 : 13 }); box(g, D(c), X + 2, y, w - 4, 38, { size: 20, c: 'blue', o }); const t = c * p * scale * morph; if (t > 0) { g.rect(x, y + 66, t, 22, { c: i % 2 ? 'blue' : 'green', w: 0, fill: 0.65, o }); if (t > 62) code(g, `${c} × ${p}`, x + t / 2, y + 77, { size: 12, o }); } x += t; });
    code(g, `${d.map(D).join('')} in base ${b} is ${n}`, 200, y + 112, { size: 14, c: 'ink', o }); };
  show(407, 10, 70, on(0, 1) * (1 - end), at(0)); show(0x407, 16, 70, on(1, 2) * (1 - end), at(1));
  const a = on(2, 3); range(16).forEach((i) => { const t = during(at(2), i / 24, i / 24 + 0.3), x = 24 + (i % 8) * 45, y = i < 8 ? 80 : 160; box(g, D(i), x, y, 38, 34, { size: 18, c: i > 9 ? 'yellow' : 'blue', o: a * t }); words(g, `${i}`, x + 19, y + 47, { o: a * t }); });
  // An odometer: each wheel turns only while the ones to its right pass from F to 0.
  const roll = Math.max(on(3, 5) * (1 - end), 0), t = at(4) > 0 ? 2 - at(4) : at(3) * 2, n = 0x9fe + t, wheelAt = (p) => { const whole = Math.floor(n / p), low = n - whole * p; return whole + (low > p - 1 ? low - (p - 1) : 0); };
  [256, 16, 1].forEach((p, i) => { const q = wheelAt(p), f = Math.floor(q), part = q - f, x = 110 + i * 62; g.panel([x, 80, 54, 60], [0, 54, 60, 0], (k) => { k.rect(0, 0, 54, 60, { c: 'blue', w: 2, fill: 0.15, o: roll }); [0, 1].forEach((j) => (j && part < 0.01) || k.text(D((f + j) % 16), [27, 30 + (j - part) * 56], { size: 30, mono: true, o: roll })); }); });
  code(g, `${Math.round(n)} in decimal`, 200, 170, { size: 14, c: 'soft', o: roll }); words(g, at(4) > 0 ? 'going down: borrow, and 0 becomes F' : 'going up: F becomes 0, carry 1', 200, 200, { c: 'yellow', o: roll });
  const s = on(5, 6) * (1 - end); box(g, 'B', 70, 70, 60, 44, { size: 24, o: s, c: 'blue' }); box(g, '7', 270, 70, 60, 44, { size: 24, o: s, c: 'green' }); const open = during(at(5), 0.3, 1); bitRow(g, '1011', 100 - 44 * open, 150, { w: 22 * open + 0.1, o: s * open }); bitRow(g, '111', 300 - 33 * open, 150, { w: 22 * open + 0.1, c: 'green', o: s * open }); words(g, 'one hex digit, four bits', 100, 195, { o: s * open }); words(g, 'one octal digit, three bits', 300, 195, { o: s * open });
  const f = on(6, 7) * (1 - at(7)); [['0b1010', 'binary', 10], ['0o12', 'octal', 10], ['0xA', 'hex', 10], ['012', 'octal, in C', 10], ['12', 'decimal', 12]].forEach(([a1, b1, c1], i) => { const q = f * during(at(6), i / 8, i / 8 + 0.4), y = 60 + i * 38; code(g, a1, 60, y, { ...left, size: 18, c: 'yellow', o: q }); words(g, b1, 170, y, { ...left, size: 15, o: q }); code(g, `is ${c1}`, 300, y, { ...left, size: 16, o: q }); });
  const u = on(7, 8) * (1 - end); words(g, 'the digits 132 in', 60, 46, { ...left, size: 15, o: u }); [4, 5, 6].forEach((b1, i) => { const q = u * during(at(7), i / 5, i / 5 + 0.5), y = 78 + i * 66, parts = [b1 * b1, 3 * b1, 2], all = parts[0] + parts[1] + 2; let x = 84; words(g, `base ${b1}`, 74, y + 16, { ...right, size: 15, o: q }); parts.forEach((p, j) => { const wide = p * 4.4 * during(at(7), i / 5, i / 5 + 0.5); g.rect(x, y, wide, 32, { c: ['blue', 'green', 'pink'][j], w: 0, fill: 0.6, o: q }); if (j < 2) code(g, p, x + wide / 2, y + 16, { size: 13, o: q }); x += wide; }); code(g, all, x + 10, y + 16, { ...left, size: 17, bold: true, c: all === 42 ? 'yellow' : 'soft', o: q }); }); g.line([[84 + 42 * 4.4, 62], [84 + 42 * 4.4, 254]], { c: 'yellow', dash: true, w: 2, o: u * during(at(7), 0, 0.3) }); code(g, '42', 84 + 42 * 4.4, 268, { size: 16, c: 'yellow', o: u });
  if (hand) show(v.n, v.b, 70, end);
});

lesson('1.1', 'The sixteen nibbles', [
  'Four switches side by side, worth 8, 4, 2 and 1. Each is worth twice the one on its right.',
  'Turn on the 8 and the 2. That is ten, so this pattern is the digit A.',
  'There are sixteen patterns, one for each hex digit. The aim is to know them by sight, not to add them up.',
  'Start with the easy ones: 0 is all off, F all on, and 8, 4, 2, 1 are one switch each.',
  'A is 1010 and 5 is 0101. Each is the other turned over, and together they make F.',
  'C is the top two, 12. One less than 8 is 7, three ones. E is F with the last switch off.',
  'The odd digits are their even neighbours with the last switch on: B from A, D from C, 9 from 8.',
  'Read from the other end, a pattern gives its mirror: 1 and 8, 2 and 4, 3 and C, 5 and A, 7 and E, B and D. The rest read the same both ways.',
  'Set two digits and read the byte. Look away from the digits, and try to name them from the bits.',
], [slide('a', 'first digit', 0, 15, 11, 1, D), slide('b', 'second digit', 0, 15, 5, 1, D)], (g, at, v, { on, end, hand }) => {
  const a = on(0, 2) * (1 - end), n = at(1) > 0 ? 10 : 0; [8, 4, 2, 1].forEach((p, i) => { const lit = p & n ? during(at(1), 0.1 + i * 0.12, 0.4 + i * 0.12) : 0, x = 90 + i * 58, t = during(at(0), i / 6, i / 6 + 0.4) * a; box(g, lit > 0.5 ? '1' : '0', x, 90, 48, 60, { size: 26, c: lit > 0.5 ? 'blue' : 'soft', fill: 0.12 + 0.4 * lit, o: t }); code(g, p, x + 24, 72, { c: 'yellow', size: 18, o: t }); });
  code(g, '8 + 2 = 10, which is A', 200, 190, { size: 17, o: a * during(at(1), 0.6, 1) });
  const mir = on(7, 8) * (1 - end); [['1', '8'], ['2', '4'], ['3', 'C'], ['5', 'A'], ['7', 'E'], ['B', 'D']].forEach(([p, q], i) => { const x = i % 2 ? 214 : 24, y = 50 + (i >> 1) * 72, t = during(at(7), i / 12, i / 12 + 0.5), s = bits(parseInt(p, 16), 4); code(g, p, x + 4, y + 16, { size: 22, bold: true, o: mir }); [...s].forEach((b, j) => bitRow(g, b, x + 18 + mix(j, 3 - j, t) * 26, y - 12 * Math.sin(Math.PI * t) * (j < 2 ? 1 : -1), { w: 26, h: 32, size: 15, o: mir })); code(g, q, x + 136, y + 16, { size: 22, bold: true, c: 'yellow', o: mir * during(t, 0.6, 1) }); }); words(g, '0, 6, 9 and F are their own mirrors', 200, 268, { size: 15, c: 'soft', o: mir * during(at(7), 0.6, 1) });
  const grid = on(2, 7) * (1 - end), hot = [[3, [0, 15, 8, 4, 2, 1]], [4, [10, 5]], [5, [12, 7, 14]], [6, [11, 13, 9, 3, 5, 7, 15]]].filter(([i]) => at(i) > 0).at(-1);
  range(16).forEach((i) => { const x = 22 + (i % 4) * 92, y = 36 + (i >> 2) * 58, t = during(at(2), i / 24, i / 24 + 0.3), is = hot && hot[1].includes(i), o = grid * t * (hot ? (is ? 1 : mix(1, 0.32, at(hot[0]))) : 1); code(g, D(i), x + 6, y + 14, { size: 22, bold: true, c: is ? 'yellow' : 'ink', o }); bitRow(g, bits(i, 4), x + 20, y, { w: 15, h: 28, size: 12, o }); });
  if (hand) [v.a, v.b].forEach((d, k) => { const x = 32 + k * 176; bitRow(g, bits(d, 4), x, 90, { w: 40, h: 50, size: 24, c: k ? 'green' : 'blue', o: end }); [8, 4, 2, 1].forEach((p, i) => code(g, p, x + 20 + i * 40, 74, { c: 'yellow', size: 14, o: end })); code(g, D(d), x + 80, 175, { size: 34, bold: true, o: end }); code(g, `${[8, 4, 2, 1].filter((p) => p & d).join('+') || 0} = ${d}`, x + 80, 214, { size: 15, c: 'soft', o: end }); });
  if (hand) code(g, `the byte ${hex(v.a * 16 + v.b, 2)}`, 200, 256, { size: 17, c: 'yellow', o: end });
});

const TEN = '1011011101';
lesson('1.2', 'Bits fall into groups of four', [
  'Ten bits. As one number they are slow to read and easy to miscopy.',
  ['Cut them into fours, starting from the right. The last bit is the ones place whatever the length, so that end is fixed.', 4],
  'The group on the left is short. Put zeros in front of it, which changes nothing.',
  'Now each group is one hex digit, read by sight: 2, D, D.',
  ['Start cutting from the left instead, and every bit lands in the wrong place. B, 7 and a scrap: a different number.', 4],
  'Back from hex to binary, each digit opens into its own four bits. Neighbours never touch each other.',
  'Set the number and how many bits it is written with. Only the group on the left ever needs padding.',
], [slide('n', 'number', 0, 65535, 23501, 1, (n) => hex(n)), slide('w', 'written with', 16, 24, 16, 1, (w) => `${w} bits`)], (g, at, v, { on, end, hand }) => {
  const o = 1 - end, w = 24, wrong = at(4) * (1 - during(at(5), 0, 0.4)), cut = at(1), x0 = 94;
  // From the right: groups end at bit 10. From the left: groups start at bit 1.
  const X = (i) => { const fromRight = -14 * Math.floor((9 - i) / 4) + 14, fromLeft = 14 * Math.floor(i / 4) - 14; return x0 + i * w + cut * mix(fromRight, fromLeft, wrong); };
  const lift = 90; [...TEN].forEach((b, i) => { const k = Math.floor((9 - i) / 4), col = wrong > 0.5 ? ['red', 'red', 'red'][Math.floor(i / 4)] : ['green', 'yellow', 'blue'][k]; bitRow(g, b, X(i), lift, { w, h: 34, size: 18, c: cut > 0.5 ? col : 'blue', o: o * during(at(0), i / 16, i / 16 + 0.35) }); });
  const pad = at(2) * (1 - during(at(4), 0, 0.3)) + during(at(5), 0.4, 0.8); [0, 1].forEach((i) => bitRow(g, '0', X(0) - (2 - i) * w, mix(40, lift, clamp(pad)), { w, h: 34, size: 18, o: o * clamp(pad) }));
  const good = Math.max(on(3, 4), during(at(5), 0.4, 0.8)) * o, bad = on(4, 5) * o * during(at(4), 0.5, 1);
  [['2', -2, 2, 'blue'], ['D', 2, 6, 'yellow'], ['D', 6, 10, 'green']].forEach(([d, a, b, c]) => { const x1 = a < 0 ? X(0) - 2 * w : X(a), x2 = X(b - 1) + w; brace(g, x1 + 3, x2 - 3, lift + 40, '', { c, o: good }); code(g, d, (x1 + x2) / 2, 190, { size: 34, bold: true, c, o: good }); });
  [['B', 0, 4], ['7', 4, 8], ['1', 8, 10]].forEach(([d, a, b]) => { brace(g, X(a) + 3, X(b - 1) + w - 3, lift + 40, '', { c: 'red', o: bad }); code(g, d, (X(a) + X(b - 1) + w) / 2, 180, { size: 30, bold: true, c: 'red', o: bad }); });
  code(g, `${TEN} is 733, or 0x2DD`, 200, 240, { size: 15, o: good }); code(g, '0xB71 is 2929, not 733', 200, 230, { size: 15, c: 'red', o: bad });
  if (hand) { const s = bits(v.n, v.w), k = Math.ceil(v.w / 4), p = s.padStart(k * 4, '0'), W = Math.min(20, 360 / (k * 4 + k * 0.5)), gw = W * 4.5, x = 200 - (gw * k - W * 0.5) / 2; range(k).forEach((j) => { const q = p.slice(4 * j, 4 * j + 4), c = ['blue', 'yellow', 'green'][(k - j) % 3], skip = k * 4 - v.w; bitRow(g, q, x + j * gw, 100, { w: W, h: 28, size: 11, c, o: end, each: (i) => (4 * j + i < skip ? { o: end * 0.4 } : null) }); code(g, D(parseInt(q, 2)), x + j * gw + 2 * W, 156, { size: 28, bold: true, c, o: end }); }); code(g, `${v.n} in decimal`, 200, 210, { size: 14, c: 'soft', o: end }); words(g, v.w % 4 ? `the first ${4 - (v.w % 4)} zeros are padding` : 'no padding needed', 200, 70, { o: end }); }
});

lesson('1.3', 'Octal: the same bits, other fences', [
  'Twelve bits, fenced off in fours: the hex number 0xB5C.',
  ['Leave the bits alone and move only the fences. Now they stand every three bits.', 4],
  'Each group of three is an octal digit, 0 to 7: 5, 5, 3, 4.',
  'So hex turns into octal through the bits. Going through decimal would be a long multiplication and a long division.',
  'Both start from the right. With 8 bits, the octal group on the left has only two, which is why a byte ends at 377.',
  'Change the number, and watch the same bits read both ways.',
], [slide('n', 'number', 0, 4095, 0xb5c, 1, (n) => hex(n))], (g, at, v, { on, end, hand }) => {
  const n = hand ? v.n : 0xb5c, s = bits(n, 12), w = 28, x0 = 32, small = on(4, 5) * (1 - end), y = 128, oct = Math.max(during(at(1), 0.2, 1), end), read = Math.max(at(2), end);
  bitRow(g, s, x0, y, { w, h: 36, size: 19, o: during(at(0), 0, 0.5), each: (i) => (i < 4 && small > 0 ? { o: 1 - 0.85 * small } : null) });
  const fence = (i, up, c, o) => g.line([[x0 + i * w, y + (up ? -10 : 36)], [x0 + i * w, y + (up ? 6 : 52)]], { c, w: 3, o });
  [0, 4, 8, 12].forEach((i) => fence(i, true, 'blue', during(at(0), 0.4, 1)));
  range(3).forEach((j) => { const hide = small > 0 && j === 0 ? 1 - small : 1; code(g, D(parseInt(s.slice(4 * j, 4 * j + 4), 2)), x0 + (4 * j + 2) * w, 84, { size: 30, bold: true, c: 'blue', o: during(at(0), 0.4, 1) * hide }); });
  [0, 3, 6, 9, 12].forEach((i, j) => fence(mix([0, 4, 4, 8, 12][j], i, oct), false, 'yellow', oct > 0 ? 1 : 0));
  range(4).forEach((j) => { let q = s.slice(3 * j, 3 * j + 3), hide = 1; if (small > 0.5 && j < 2) { hide = j ? 1 : 1 - small; if (j === 1) q = `0${q.slice(1)}`; } code(g, parseInt(q, 2), x0 + (3 * j + 1.5) * w, 208, { size: 30, bold: true, c: 'yellow', o: read * hide }); });
  const say = small > 0.5 ? n & 255 : n; code(g, `${hex(say)} in hex`, 100, 40, { size: 15, c: 'blue', o: at(0) }); code(g, `${say.toString(8)} in octal`, 300, 40, { size: 15, c: 'yellow', o: read });
  const long = on(3, 4) * (1 - end); g.line([[60, 262], [60 + 280 * at(3), 262]], { c: 'red', w: 2, dash: true, o: long }); words(g, `through decimal: ${n}, then divide by 8 four times`, 200, 246, { c: 'red', o: long });
  words(g, 'eight bits: 01 011 100', 200, 252, { c: 'yellow', o: small });
});

const RW = 'rwxrwxrwx';
lesson('1.4', 'Permissions are nine switches', [
  'A file’s mode is nine switches: read, write and execute, for the owner, for the group, and for everyone else.',
  'Turn on what you want to allow. The owner may read, write and run. The others may read and run.',
  'Three switches make one octal digit, and that is why modes are written in octal: 755.',
  'Read is worth 4, write 2, execute 1. So 644 says that the owner writes and everyone reads.',
  'Three more switches stand in front. The first, worth 4, is setuid: the program runs with its owner’s identity.',
  ['ls has no room for a tenth letter, so it draws an s where the owner’s x stands. Mode 4755 is rwsr-xr-x.', 4],
  'The umask names bits to take away from every new file. Asked for 666 with a umask of 022, the file gets 644.',
  'chmod can also name a single change. u+w gives the owner w, and g-x takes x from the group. All the other switches stay as they were.',
  'Set the four digits. 2 is setgid, the same for the group, and 1 is the sticky bit. With x off underneath, ls draws a capital.',
], [slide('s', 'special', 0, 7, 4), slide('u', 'owner', 0, 7, 7), slide('q', 'group', 0, 7, 5), slide('w', 'others', 0, 7, 5)], (g, at, v, { on, end, hand }) => {
  const um = on(6, 7) * (1 - end), sym = on(7, 8) * (1 - end), m = hand ? [v.s, v.u, v.q, v.w] : at(7) > 0 ? [0, at(7) > 0.35 ? 7 : 5, at(7) > 0.75 ? 4 : 5, 5] : at(6) > 0 ? [0, 6, 4, 4] : at(4) > 0 ? [4, 7, 5, 5] : at(3) > 0 ? [0, 6, 4, 4] : at(1) > 0 ? [0, 7, 5, 5] : [0, 0, 0, 0], front = Math.max(at(4) * (1 - at(6)), end), shift = 46 * front, w = 30, X = (i) => 48 + shift + i * w + Math.floor(i / 3) * 12, y = 100, chg = at(4) > 0 ? at(4) : at(3) > 0 ? at(3) : at(1);
  range(9).forEach((i) => { const b = m[1 + Math.floor(i / 3)] >> (2 - (i % 3)) & 1, t = during(chg, i / 12, i / 12 + 0.25), lit = b && t > 0.5, o = during(at(0), i / 14, i / 14 + 0.35); code(g, RW[i], X(i) + w / 2, y - 14, { c: 'soft', size: 14, o }); box(g, lit ? '1' : '0', X(i) + 1, y, w - 2, 36, { size: 18, c: lit ? 'blue' : 'faint', fill: lit ? 0.4 : 0.12, textc: lit ? 'ink' : 'soft', o }); });
  ['owner', 'group', 'others'].forEach((s, j) => words(g, s, X(3 * j + 1) + w / 2, 58, { o: at(0) }));
  range(3).forEach((j) => { const o = Math.max(at(2), end); brace(g, X(3 * j) + 3, X(3 * j + 2) + w - 3, y + 42, '', { o }); code(g, m[j + 1], X(3 * j + 1) + w / 2, 172, { size: 28, bold: true, c: 'yellow', o }); });
  code(g, 'chmod u+w', 110, 236, { size: 18, c: 'green', o: sym * during(at(7), 0.1, 0.35) }); code(g, 'chmod g-x', 290, 236, { size: 18, c: 'red', o: sym * during(at(7), 0.5, 0.75) }); words(g, 'from 555 to 755, then to 745', 200, 268, { size: 15, o: sym * during(at(7), 0.75, 1) });
  words(g, '4 + 2', X(1) + w / 2, 200, { size: 13, o: on(3, 4) * (1 - end), c: 'soft' });
  ['4', '2', '1'].forEach((s, i) => { const lit = m[0] >> (2 - i) & 1; box(g, lit ? '1' : '0', 22 + i * 21, y, 19, 36, { size: 15, c: lit ? 'red' : 'faint', fill: lit ? 0.4 : 0.12, o: front }); }); if (front) { code(g, m[0], 52, 172, { size: 28, bold: true, c: 'red', o: front }); words(g, 'special', 52, 58, { o: front }); }
  const s = [...range(9).map((i) => (m[1 + Math.floor(i / 3)] >> (2 - (i % 3)) & 1 ? RW[i] : '-'))]; [[2, 4, 's', 'S'], [5, 2, 's', 'S'], [8, 1, 't', 'T']].forEach(([i, b, on1, off]) => { if (m[0] & b) s[i] = s[i] === 'x' ? on1 : off; });
  code(g, `chmod ${m.join('')}`, 200, 212, { size: 14, c: 'soft', o: end }); ['asked for', '666', 'umask', '022', 'the file gets', '644'].forEach((t, k) => (k % 2 ? code(g, t, 90 + (k >> 1) * 110, 252, { size: 20, bold: true, c: ['ink', 'red', 'yellow'][k >> 1], o: um * during(at(6), (k >> 1) / 5, (k >> 1) / 5 + 0.4) }) : words(g, t, 90 + (k >> 1) * 110, 228, { o: um }))); [4, 7].forEach((k) => g.line([[X(k) + 4, y + 32], [X(k) + w - 4, y + 4]], { c: 'red', w: 3, o: um * during(at(6), 0.3, 0.7) }));
  const ls = Math.max(at(5) * (1 - at(6)), end); s.forEach((c, i) => { const special = 'sStT'.includes(c); code(g, c, 104 + i * 24, 244, { size: 24, bold: special, c: special ? 'red' : 'ink', o: ls * during(at(5), i / 14, i / 14 + 0.35) }); }); words(g, 'what ls shows', 200, 272, { o: ls });
});

const MARK = { 10: '1 Ki', 16: '64 Ki', 20: '1 Mi', 30: '1 Gi', 32: '4 Gi', 40: '1 Ti' };
lesson('1.5', 'A power of two is one bit, walking', [
  'A power of two has a single 1. Doubling moves it one place to the left.',
  ['Under one hex digit it goes 1, 2, 4, 8. Then it steps under the next digit and starts again at 1.', 5],
  'So in hex a power of two is always 1, 2, 4 or 8 followed by zeros. Every four steps add one zero.',
  'For $2^{18}$: 18 is four 4s and 2 over. Four zeros, and 2 over means a 4 in front: 0x40000.',
  'Every ten steps multiply by 1024, a little over a thousand. That gives Ki at 10, Mi at 20 and Gi at 30.',
  'And sums of powers are just several bits: 0x40100 is $2^{18} + 2^8$.',
  'Take the smaller away instead and the gap fills with ones: $2^{18} - 2^8$ is 0x3FF00, ten ones and then eight zeros.',
  'Dividing powers subtracts the exponents. 1 GiB holds $2^{30-12} = 2^{18}$ pages of 4 KiB. And as 18 is 10 and 8, that is 256 Ki of them.',
  'Move the exponent and guess the digit before looking. Then add a second bit.',
], [slide('a', 'exponent', 0, 47, 18), slide('b', 'second bit', 0, 47, 8)], (g, at, v, { on, end, hand }) => {
  const run = on(6, 7) * (1 - end), dv = on(7, 8) * (1 - end), walk = at(1) > 0 ? mix(3, 13, at(1)) : 3 * at(0), a = hand ? v.a : at(3) > 0 ? 18 : at(2) > 0 ? mix(13, 15, at(2)) : walk, far = hand || at(4) > 0, cols = 20, w = 18, X = (i) => 200 + (cols / 2 - 1 - i) * w, k = Math.round(a);
  const first = 1 - Math.max(at(4) * (1 - at(5)), at(6), end);
  if (run > 0) { const n = 2 ** 18 - 2 ** 8, s = bits(n, 20), W2 = 17, y = 100; [...s].forEach((b, i) => { const p = 19 - i, t = during(at(6), (p - 8) / 14, (p - 8) / 14 + 0.25), one = p >= 8 && p < 18 && t > 0.5; bitRow(g, one || (p === 18 && at(6) < 0.8) ? '1' : '0', 30 + i * W2, y, { w: W2, h: 30, size: 13, c: p === 18 ? 'red' : 'blue', o: run }); }); [...'3FF00'].forEach((d, i) => code(g, d, 30 + (4 * i + 2) * W2, 154, { size: 26, bold: true, c: d === '0' ? 'soft' : 'yellow', o: run * during(at(6), 0.8, 1) })); g.tex('2^{18} - 2^8', [200, 60], { size: 24, o: run }); words(g, 'from 0x40000 down by 0x100', 200, 204, { size: 15, o: run }); }
  if (dv > 0) { const t = at(7); g.tex('2^{30} \\div 2^{12} = 2^{18}', [200, 50], { size: 24, o: dv }); range(18).forEach((i) => g.rect(30 + i * 19, 90, 18, 34, { c: 'blue', w: 0, fill: 0.6, o: dv * during(t, i / 30, i / 30 + 0.2) })); g.rect(24, 84, 352, 46, { c: 'soft', w: 2, fill: 0, o: dv }); words(g, '1 GiB, page after page', 200, 148, { size: 14, o: dv }); [['2^{10}', '1024', 'Ki'], ['2^{8}', '256', 'of them']].forEach(([p, n, u], i) => { const q = dv * during(t, 0.4 + i * 0.2, 0.7 + i * 0.2), x = 120 + i * 160; g.tex(p, [x, 190], { size: 22, c: 'yellow', o: q }); code(g, `${n}`, x, 220, { size: 18, o: q }); words(g, u, x, 244, { size: 15, o: q }); }); g.tex('\\times', [200, 190], { size: 20, o: dv * during(t, 0.5, 0.8) }); }
  if (first > 0) { range(cols).forEach((i) => (Math.abs(i - a) < 0.5 || (at(5) > 0.6 && i === 8)) || box(g, '0', X(i) + 1, 90, w - 2, 28, { c: 'faint', textc: 'soft', size: 13, fill: 0.1, o: first })); box(g, '1', X(a) + 1, 90, w - 2, 28, { c: 'blue', fill: 0.75, size: 14, o: first }); if (at(5) > 0) box(g, '1', X(8) + 1, mix(50, 90, at(5)), w - 2, 28, { c: 'green', fill: 0.75, size: 14, o: at(5) * first });
    range(5).forEach((d) => { const x = X(4 * d + 3), n = k >= 4 * d && k < 4 * d + 4 ? 1 << k % 4 : at(5) > 0.5 && d === 2 ? 1 : 0; brace(g, x + 2, x + 4 * w - 2, 124, '', { c: 'soft', o: first }); code(g, k < 4 * d && !n ? '·' : n, x + 2 * w, 156, { size: 26, bold: true, c: n ? 'yellow' : 'soft', o: first }); });
    g.tex(at(5) > 0.5 ? '2^{18} + 2^8' : `2^{${k}}`, [200, 50], { size: 24, o: first }); }
  const why = on(3, 4) * (1 - end); code(g, '18 = 4 + 4 + 4 + 4 + 2', 200, 205, { size: 16, o: why }); words(g, 'four zeros, and two doublings of 1', 200, 232, { c: 'yellow', o: why });
  words(g, 'one zero for every 4', 200, 210, { c: 'yellow', size: 15, o: on(2, 3) * (1 - end) });
  const ladder = on(4, 5) * (1 - end); Object.entries(MARK).forEach(([e, s], i) => { const y = 54 + i * 38, t = during(at(4), i / 9, i / 9 + 0.35) * ladder; g.tex(`2^{${e}}`, [70, y], { size: 18, o: t }); code(g, hex(1n << BigInt(e)), 120, y, { ...left, size: 15, c: 'yellow', o: t }); code(g, s, 340, y, { size: 16, c: 'green', o: t }); });
  if (hand) { const n = (1n << BigInt(v.a)) | (1n << BigInt(v.b)), d = hex(n).slice(2), cw = Math.min(28, 350 / d.length), x0 = 200 - (cw * d.length) / 2; g.tex(v.a === v.b ? `2^{${v.a}}` : `2^{${v.a}} + 2^{${v.b}}`, [200, 50], { size: 24, o: end }); [...d].forEach((c, i) => { const p = d.length - 1 - i, isA = v.a >> 2 === p, isB = v.b >> 2 === p; box(g, c, x0 + i * cw, 84, cw - 2, 40, { size: 20, c: isA ? 'blue' : isB ? 'green' : 'faint', fill: isA || isB ? 0.4 : 0.1, textc: c === '0' ? 'soft' : 'ink', o: end }); });
    code(g, `${v.a} = 4 × ${v.a >> 2} + ${v.a % 4}`, 200, 160, { size: 16, c: 'blue', o: end }); words(g, `${v.a >> 2} zeros after it, and ${v.a % 4} doublings make it ${1 << v.a % 4}`, 200, 186, { o: end }); const u = ['', 'Ki', 'Mi', 'Gi', 'Ti'][Math.floor(v.a / 10)]; code(g, `${2 ** (v.a % 10)}${u ? ` ${u}` : ''}`, 200, 226, { size: 17, c: 'green', o: end }); }
});

lesson('1.6', 'Hex to decimal: rows of sixteen', [
  'The byte 0xB7. The first digit counts rows of sixteen, and the second counts what is left over.',
  'Eleven rows of sixteen are 176. Seven more make 183.',
  'Often it is quicker to walk from a number you know. Learn a few landmarks: 0x64 is 100, 0x80 is 128, 0x100 is 256.',
  'So 0xF3 is 13 short of 0x100, and 256 − 13 is 243. No multiplying.',
  'Further out: 0x3E8 is 1000, 0x400 is 1024, 0x1000 is 4096. Then 0x3F0 is just 8 more than 1000.',
  'A few more to keep: 0xC8 is 200, 0x200 is 512, 0x800 is 2048 and 0x2000 is 8192. The last three are 256, 1024 and 4096 doubled.',
  'For anything else, go left to right: times 16, add the next digit. For 0x2B7: 2, then 43, then 695.',
  'Choose a byte. Which is quicker, the rows or the nearest landmark?',
], [slide('n', 'byte', 0, 255, 0xb7, 1, (n) => hex(n, 2))], (g, at, v, { on, end, hand }) => {
  const a = on(0, 2) * (1 - end); if (a > 0) { const shown = Math.round(183 * during(at(0), 0, 0.9)); range(shown).forEach((i) => g.rect(40 + (i % 16) * 14, 44 + Math.floor(i / 16) * 16, 12, 13, { w: 0, c: i < 176 ? 'blue' : 'yellow', fill: 0.75, o: a })); code(g, '0xB7', 330, 60, { size: 24, bold: true, o: a }); words(g, 'B rows of 16', 330, 110, { c: 'blue', o: a }); words(g, 'and 7', 330, 222, { c: 'yellow', o: a }); const t = at(1); code(g, '176', 330, 134, { size: 18, c: 'blue', o: a * t }); code(g, '+ 7', 330, 244, { size: 18, c: 'yellow', o: a * t }); code(g, '11 × 16 + 7 = 183', 150, 266, { size: 17, o: a * t }); }
  const line = (o, lo, hi, marks, y) => { const X = (n) => 30 + ((n - lo) / (hi - lo)) * 340; g.line([[30, y], [370, y]], { c: 'soft', w: 2, o }); marks.forEach(([n, dy = 0], i) => { g.line([[X(n), y - 6], [X(n), y + 6]], { c: 'green', w: 2, o }); code(g, hex(n), X(n), y + 20, { size: 13, c: 'green', o }); code(g, n, X(n), y + 40, { size: 13, o }); }); return X; };
  const m = on(2, 4) * (1 - end), X = line(m * during(at(2), 0, 0.6), 0, 270, [[0], [100], [128], [255.99999]].map(([n]) => [Math.round(n)]), 130); const q = on(3, 4) * (1 - end); g.dot([X(243), 130], { c: 'yellow', r: 6, o: q }); hop(g, X(256), X(243), 124, 48, '−13', { upto: at(3), o: q }); code(g, '0xF3 = 256 − 13 = 243', 200, 210, { size: 17, c: 'yellow', o: q });
  const f = on(4, 5) * (1 - end), Y = line(f, 960, 1040, [[1000], [1024]], 130); g.dot([Y(1008), 130], { c: 'yellow', r: 6, o: f }); hop(g, Y(1000), Y(1008), 124, 40, '+8', { upto: at(4), o: f }); code(g, '0x3F0 = 1000 + 8 = 1008', 200, 210, { size: 17, c: 'yellow', o: f });
  const lm = on(5, 6) * (1 - end); [['0x64', 100], ['0x80', 128], ['0xC8', 200], ['0x100', 256], ['0x200', 512], ['0x3E8', 1000], ['0x400', 1024], ['0x800', 2048], ['0x1000', 4096], ['0x2000', 8192]].forEach(([a1, b1], i) => { const nu = [2, 4, 7, 9].includes(i), q = lm * (nu ? during(at(5), 0.3 + i / 18, 0.5 + i / 18) : during(at(5), 0, 0.3)), x = i < 5 ? 50 : 230, y = 56 + (i % 5) * 44; code(g, a1, x, y, { ...left, size: 17, c: nu ? 'yellow' : 'green', o: q }); code(g, b1, x + 80, y, { ...left, size: 17, bold: nu, o: q }); });
  const h = on(6, 7) * (1 - end); ['2', 'B', '7'].forEach((d, i) => { const t = h * during(at(6), i / 4, i / 4 + 0.35), y = 70 + i * 56; box(g, d, 50, y - 18, 40, 36, { size: 20, o: t, c: 'blue' }); code(g, ['start with 2', '2 × 16 + 11 = 43', '43 × 16 + 7 = 695'][i], 120, y, { ...left, size: 17, c: i === 2 ? 'yellow' : 'ink', o: t }); });
  if (hand) { const n = v.n; range(n).forEach((i) => g.rect(24 + (i % 16) * 11, 30 + Math.floor(i / 16) * 13, 9.5, 11, { w: 0, c: i < (n >> 4) * 16 ? 'blue' : 'yellow', fill: 0.75, o: end })); const near = [[0, '0x00'], [100, '0x64'], [128, '0x80'], [256, '0x100']].sort((p, r) => Math.abs(p[0] - n) - Math.abs(r[0] - n))[0], d = n - near[0]; code(g, hex(n, 2), 300, 50, { size: 26, bold: true, o: end }); words(g, 'rows', 300, 92, { o: end }); code(g, `${n >> 4} × 16 + ${n & 15}`, 300, 114, { size: 15, o: end }); words(g, 'nearest landmark', 300, 152, { o: end }); code(g, d ? `${near[0]} ${d < 0 ? '−' : '+'} ${Math.abs(d)}` : `${near[1]} itself`, 300, 174, { size: 15, c: 'green', o: end }); code(g, n, 300, 222, { size: 26, bold: true, c: 'yellow', o: end }); }
});

lesson('1.7', 'Decimal to hex: fold and keep the rest', [
  'The number 183, as a long strip of squares.',
  ['Fold it into rows of sixteen. Eleven rows fill up, and seven squares are left.', 4],
  'Those are the digits. The quotient, 11, is B, and the remainder is 7: 0xB7.',
  'For a bigger number, fold again. 1000 is 62 rows and 8 over. The 62 rows are 3 blocks and 14 over: 3, E, 8.',
  'The first remainder is the last digit, so read them upwards.',
  'Or peel off what you know. 700 is 512 + 188, and 188 is 11 × 16 + 12. So it is 0x200 + 0xBC, which is 0x2BC.',
  'Halving works the same way for binary. Odd numbers leave a 1, even ones a 0. Read those upwards too.',
  'Choose a number and fold it. Near 256, 512 or 1024 it is quicker to count back from the landmark.',
], [slide('n', 'number', 1, 1100, 1000)], (g, at, v, { on, end, hand }) => {
  const a = on(0, 3) * (1 - end), t = at(1); if (a > 0) range(183).forEach((i) => { const s = during(at(0), i / 260, i / 260 + 0.3), flat = [20 + (i % 61) * 5.9, 40 + Math.floor(i / 61) * 14], fold = [30 + (i % 16) * 14, 40 + Math.floor(i / 16) * 16], p = mix(flat, fold, during(t, (i / 183) * 0.5, (i / 183) * 0.5 + 0.5)), w = mix(4.6, 12, t); g.rect(p[0], p[1], w, mix(11, 13, t), { w: 0, c: t > 0.8 && i >= 176 ? 'yellow' : 'blue', fill: 0.75, o: a * s }); });
  const r = a * at(2); code(g, '183', 326, 60, { size: 20, o: a * at(1) }); code(g, '11 rows', 326, 120, { size: 16, c: 'blue', o: a * at(1) }); code(g, '7 left', 326, 222, { size: 16, c: 'yellow', o: a * at(1) }); code(g, 'B', 326, 146, { size: 26, bold: true, c: 'blue', o: r }); code(g, '7', 326, 248, { size: 26, bold: true, c: 'yellow', o: r }); code(g, '183 = 0xB7', 140, 262, { size: 17, o: r });
  const divide = (n, b, o, tt, y0, gap, arrow) => { let x = n, i = 0; const rows = []; while (x) { rows.push([x, Math.floor(x / b), x % b]); x = Math.floor(x / b); } rows.forEach(([p, q, m]) => { const s = o * during(tt, i / (rows.length + 1), i / (rows.length + 1) + 0.35), y = y0 + i * gap; code(g, `${p}`, 110, y, { ...right, size: 15, o: s }); code(g, `= ${b} × ${q}`, 122, y, { ...left, size: 15, c: 'soft', o: s }); code(g, `+ ${m}`, 236, y, { ...left, size: 15, o: s }); if (b > 10 || m >= 0) code(g, D(m), 306, y, { size: 18, bold: true, c: 'yellow', o: s }); i++; }); const o2 = o * arrow, y1 = y0 + (rows.length - 1) * gap; if (o2 > 0) g.arrow([340, y1 + 8], [340, y0 - 10], { c: 'green', w: 3, upto: arrow, o }); return y1; };
  const d = on(3, 5) * (1 - end); divide(1000, 16, d, at(3), 80, 46, at(4)); code(g, '1000 = 0x3E8', 200, 236, { size: 18, c: 'yellow', o: d * at(4) });
  const pl = on(5, 6) * (1 - end), pt = at(5); if (pl > 0) { [[0, 512, 'blue', '512'], [512, 176, 'green', '176'], [688, 12, 'yellow', '']].forEach(([s, n, c, l], i) => { const q = pl * during(pt, i / 4, i / 4 + 0.3), gap = i * 6; g.rect(22 + s * 0.48 + gap, 70, n * 0.48, 36, { c, w: 1.5, fill: 0.45, o: q }); code(g, l, 22 + (s + n / 2) * 0.48 + gap, 88, { size: 15, o: q }); }); code(g, '12', 368, 58, { size: 14, c: 'yellow', o: pl * during(pt, 0.5, 0.8) }); [['0x200', 145, 'blue'], ['0xB0', 312, 'green'], ['0xC', 374, 'yellow']].forEach(([s, x, c], i) => code(g, s, Math.min(x, 366), 128 + (i === 2 ? 22 : 0), { size: 15, c, o: pl * during(pt, i / 4 + 0.1, i / 4 + 0.4) })); code(g, '700 = 0x2BC', 200, 200, { size: 20, bold: true, c: 'yellow', o: pl * during(pt, 0.75, 1) }); }
  const b = on(6, 7) * (1 - end); divide(22, 2, b, at(6), 50, 36, during(at(6), 0.6, 1)); code(g, '22 = 0b10110', 200, 250, { size: 18, c: 'yellow', o: b * during(at(6), 0.6, 1) });
  if (hand) { divide(v.n, 16, end, 1, 60, 42, 1); code(g, `${v.n} = ${hex(v.n)}`, 200, 200, { size: 20, bold: true, c: 'yellow', o: end }); const l = [16, 100, 128, 256, 512, 1000, 1024].sort((p, q) => Math.abs(p - v.n) - Math.abs(q - v.n))[0], e = v.n - l; words(g, e ? `${Math.abs(e)} ${e < 0 ? 'below' : 'above'} ${l}, so ${hex(l)} ${e < 0 ? '−' : '+'} ${hex(Math.abs(e))}` : `${l} is a landmark: ${hex(l)}`, 200, 240, { size: 15, c: 'green', o: end }); }
});

lesson('1.8', 'Ranges: posts, bytes and pages', [
  'Eight bytes of memory. Each has an address, and the first is 0x1000.',
  'Where does the block end? One answer is the first address after it: start + size, 0x1008.',
  'The other answer is the last byte inside it: start + size − 1, 0x1007. Mixing the two up is an off-by-one error.',
  'Linux writes ranges in /proc/pid/maps with the first kind, so size is simply end − start. /proc/iomem prints the last byte instead.',
  'Zoom out. Memory comes in pages of 0x1000 bytes, so page addresses end in three zeros.',
  ['A buffer of one page’s size can still touch two pages, when it does not start on a boundary.', 4],
  'Move the buffer and change its size. When does one more byte cost one more page?',
], [slide('s', 'start', 0x1000, 0x2fff, 0x1a00, 0x40, (n) => low(n)), slide('n', 'size', 0x40, 0x3000, 0x1000, 0x40, (n) => low(n))], (g, at, v, { on, end, hand }) => {
  const a = on(0, 4) * (1 - end), w = 38, x0 = 30; range(9).forEach((i) => { const t = during(at(0), i / 12, i / 12 + 0.3); if (i < 8) box(g, '', x0 + i * w, 110, w - 2, 40, { c: 'blue', fill: 0.35, o: a * t }); code(g, (0x1000 + i).toString(16), x0 + i * w + w / 2 - 1, 166, { size: 11, c: i === 8 ? 'yellow' : i === 7 && at(2) > 0 ? 'green' : 'soft', o: a * (i < 8 ? t : at(1)) }); });
  g.line([[x0 + 8 * w, 100], [x0 + 8 * w, 156]], { c: 'yellow', w: 3, o: a * at(1) }); words(g, 'start + size', x0 + 8 * w + 24, 84, { c: 'yellow', o: a * at(1) }); hop(g, x0, x0 + 8 * w, 108, 60, '8 bytes', { upto: at(1), o: a * (1 - 0.4 * at(2)) });
  brace(g, x0 + 7 * w, x0 + 8 * w - 3, 178, 'start + size − 1', { c: 'green', o: a * at(2) }); const mp = on(3, 4) * (1 - end); code(g, '00401000-00402000 r-xp', 200, 240, { size: 18, o: mp }); code(g, '0x402000 − 0x401000 = 0x1000', 200, 268, { size: 14, c: 'yellow', o: mp * during(at(3), 0.4, 1) });
  const p = Math.max(on(4, 6), end), S = hand ? v.s : mix(0x1000, 0x1a00, at(5)), N = hand ? v.n : 0x1000, X = (n) => 24 + ((n - 0x1000) / 0x5000) * 352, first = S >> 12, last = (S + N - 1) >> 12, buf = Math.max(at(5), end);
  range(5).forEach((i) => { const k = i + 1, hit = buf > 0 && k >= first && k <= last; box(g, '', X(k * 4096), 120, 352 / 5 - 3, 50, { c: hit ? 'yellow' : 'soft', fill: hit ? 0.3 : 0.1, o: p * during(at(4), i / 8, i / 8 + 0.4) }); code(g, low(k * 4096), X(k * 4096) + 33, 188, { size: 12, c: 'soft', o: p }); });
  g.rect(X(S), 86, (N / 0x5000) * 352, 18, { c: 'green', w: 1.5, fill: 0.6, o: p * during(buf, 0, 0.3) }); [S, S + N].forEach((q) => g.line([[X(q), 86], [X(q), 172]], { c: 'green', w: 1.5, dash: true, o: p * buf }));
  code(g, `${low(Math.round(S))} to ${low(Math.round(S) + N - 1)}`, 200, 60, { size: 14, c: 'green', o: p * buf }); code(g, `${last - first + 1} page${last === first ? '' : 's'} touched`, 200, 236, { size: 18, bold: true, c: 'yellow', o: p * buf }); words(g, `size alone: ${Math.ceil(N / 4096)}`, 200, 262, { o: p * buf });
});
export default L;
