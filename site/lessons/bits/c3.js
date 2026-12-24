// Chapter 3: negative numbers and widths.
import { D, arc, bitRow, bits, box, brace, clamp, code, during, film, group, hex, hop, left, low, minus, mix, range, raw, right, slide, step, wheel, words } from './lib.js';
const L = {}, lesson = film(L);
const sgn = (n, w) => (n >= 2 ** (w - 1) ? n - 2 ** w : n), S = (n) => minus(n), par = (n) => (n < 0 ? `(${S(n)})` : S(n));

lesson(3, 'One negative place', [
  'Four bits, weighing 8, 4, 2 and 1. Sixteen patterns, for the numbers 0 to 15.',
  'To allow negative numbers, change one thing. Let the top bit weigh −8 instead of 8.',
  'Then 1011 is −8 + 2 + 1 = −5. That is the whole definition of two’s complement.',
  ['Put the patterns in a circle. Each step clockwise adds 1, and after 1111 the count wraps round to 0000.', 4],
  ['Patterns with the top bit off keep their value. Those with it on move down by 16, so the left half turns negative.', 4],
  'Going on from −1 gives 0, as it should. The one jump is at the bottom, from 7 to −8.',
  'With more bits it is the same circle, only bigger. For 8 bits the top place weighs −128, and the jump is from 127 to −128.',
  'Turn the pointer. Watch the unsigned and the signed reading agree on the right, and differ by 16 on the left.',
], [slide('n', 'pattern', 0, 15, 11, 1, (n) => bits(n, 4))], (g, at, v, { on, end, hand }) => {
  const a = on(0, 3), neg = during(at(1), 0.2, 0.7), n = at(2) > 0 ? 11 : 0; if (a > 0) { ['8', '4', '2', '1'].forEach((w, i) => { const x = 86 + i * 60; code(g, i ? w : neg > 0.5 ? '−8' : '8', x + 25, i ? 78 : 78 - 26 * Math.sin(Math.PI * neg), { size: 20, bold: !i, c: i ? 'yellow' : neg > 0.5 ? 'red' : 'yellow', o: a * during(at(0), i / 6, i / 6 + 0.4) }); const b = n >> (3 - i) & 1 && during(at(2), 0, 0.3) > 0.5; box(g, b ? 1 : 0, x, 100, 50, 56, { size: 26, c: b ? (i ? 'blue' : 'red') : 'soft', fill: b ? 0.45 : 0.1, o: a * during(at(0), i / 6, i / 6 + 0.4) }); }); code(g, '−8 + 2 + 1 = −5', 200, 200, { size: 22, bold: true, c: 'yellow', o: a * during(at(2), 0.4, 1) }); words(g, neg > 0.5 ? 'from −8 to 7' : 'from 0 to 15', 200, 240, { size: 15, o: a * at(0) * (1 - at(2)) }); }
  const c = on(3, 6) + on(7), W = wheel(200, 150, 88, 16); if (c > 0) { const k = hand ? v.n : at(4) > 0 ? mix(16, mix(16, 25, at(5)), at(5) > 0 ? 1 : 0) - 1 * (at(5) > 0 ? 0 : 1) + (at(5) > 0 ? -1 : 0) : 15 * at(3); arc(g, W, 0, 16, 0, { c: 'faint', w: 2, o: c }); const flip = Math.max(during(at(4), 0, 0.9), end);
    range(16).forEach((i) => { const p = W(i), q = W(i, 26), r = W(i, -26), t = c * (hand ? 1 : during(at(3), i / 20, i / 20 + 0.15)); g.dot(p, { c: i > 7 && flip > (i - 7) / 9 ? 'red' : 'blue', r: 4, o: t }); code(g, bits(i, 4), q[0] + (i > 0 && i < 8 ? 6 : i > 8 ? -6 : 0), q[1], { size: 12, c: 'soft', o: t }); const f = i > 7 && flip > (i - 7) / 9; code(g, f ? S(i - 16) : i, r[0], r[1], { size: 14, bold: true, c: f ? 'red' : 'ink', o: t }); });
    const kk = ((k % 16) + 16) % 16; g.arrow([200, 150], W(k, -40), { c: 'yellow', w: 3, o: c * (at(4) > 0 && at(5) === 0 && !hand ? 0.3 : 1) }); g.line([W(7.5, 14), W(7.5, -14)], { c: 'red', w: 3, o: c * Math.max(during(at(5), 0.3, 1), end) }); if (hand) { code(g, `unsigned ${v.n}`, 14, 270, { ...left, size: 15, o: end }); code(g, `signed ${S(sgn(v.n, 4))}`, 386, 270, { ...right, size: 15, c: v.n > 7 ? 'red' : 'ink', o: end }); } void kk; }
  const e = on(6, 7), E = wheel(200, 146, 92, 256), t = at(6); if (e > 0) { arc(g, E, 0, 128, 0, { c: 'blue', w: 6, o: e }); arc(g, E, 128, 256, 0, { c: 'red', w: 6, o: e }); [[0, '0', '00'], [64, '64', '40'], [127, '127', '7F'], [129, '−128', '80'], [192, '−64', 'C0'], [255, '−1', 'FF']].forEach(([i, s, h], j) => { const q = E(i, 26), side = i === 127 ? 26 : i === 129 ? -26 : i === 255 ? -24 : i === 0 ? 10 : 0; code(g, s, q[0] + side, q[1], { size: 14, bold: true, c: i > 128 ? 'red' : 'blue', o: e * during(t, j / 9, j / 9 + 0.3) }); const r = E(i, -24); code(g, h, r[0] + side * 0.6, r[1], { size: 13, c: 'soft', o: e * during(t, j / 9, j / 9 + 0.3) }); }); g.arrow([200, 146], E(256 * during(t, 0.2, 1) * 0.97, -46), { c: 'yellow', w: 3, o: e }); }
});

lesson('3.1', 'Why turn over and add one', [
  'Take any byte x, here 0x34. We want the pattern that adds to it and gives 0. That is what −x has to do.',
  'Turn every bit over and call it $\\sim$x. In each column one of the two has a 1 and the other a 0.',
  'So x + $\\sim$x is a row of ones, with no carry anywhere. That is 255, one short of 256.',
  ['Add one more. The carry runs through every column and out at the top, and eight zeros are left.', 4],
  'So $\\sim$x + 1 added to x leaves 0. That makes it −x, and the argument used nothing special about x.',
  'A signed value is the unsigned one minus 256 when the top bit is on. A byte drops every 256, so one add works for both.',
  'Try other bytes. Two of them come back as themselves: which, and why?',
], [slide('x', 'x', 0, 255, 52, 1, (n) => hex(n, 2))], (g, at, v, { on, end, hand }) => {
  const x = hand ? v.x : 52, X = bits(x, 8), Y = bits(255 - x, 8), w = 32, x0 = 86, z = on(5, 6) * (1 - end), o = 1 - z; if (o > 0) {
    code(g, 'x', 62, 74, { size: 17, o }); bitRow(g, X, x0, 60, { w, h: 28, size: 16, o: o * during(at(0), 0, 0.5) }); code(g, S(sgn(x, 8)), 372, 74, { size: 15, c: 'blue', o });
    const t = at(1); [...X].forEach((b, i) => { const p = during(t, i / 12, i / 12 + 0.3); bitRow(g, p > 0.5 ? Y[i] : b, x0 + i * w, mix(60, 96, clamp(p * 1.0)), { w, h: 28, size: 16, c: 'green', o: o * p }); }); code(g, '~x', 62, 110, { size: 17, c: 'green', o: o * t });
    g.line([[x0, 132], [x0 + 8 * w, 132]], { c: 'soft', w: 2, o: o * at(2) }); const run = Math.max(at(3), end); range(8).forEach((i) => { const c = 7 - i, done = during(run, 0.1 + c * 0.09, 0.2 + c * 0.09) > 0.5; bitRow(g, done ? '0' : '1', x0 + i * w, 140, { w, h: 28, size: 16, c: 'yellow', o: o * during(at(2), c / 12, c / 12 + 0.3) }); if (run > 0 && run < 1) { const q = during(run, 0.1 + c * 0.09, 0.2 + c * 0.09); if (q > 0 && q < 1) code(g, '1', x0 + (i + 1 - q) * w, 184, { size: 16, c: 'red', o }); } }); code(g, run > 0.9 ? '256 → 0' : '255', 371, 154, { size: 11, c: 'yellow', o: o * at(2) }); code(g, '+ 1', 58, 196, { size: 16, c: 'red', o: o * during(run, 0, 0.2) * (hand ? 0 : 1) }); box(g, '1', x0 - w + 1, 140, w - 2, 28, { size: 16, c: 'red', fill: 0.35, o: o * during(run, 0.85, 1) }); words(g, 'falls off', 32, 176, { size: 11, c: 'red', o: o * during(run, 0.85, 1) * (1 - at(4)) * (1 - end) });
    const a = Math.max(at(4), end); code(g, '−x', 62, 226, { size: 17, bold: true, o: o * a }); bitRow(g, bits((256 - x) & 255, 8), x0, 212, { w, h: 28, size: 16, c: 'pink', o: o * a }); code(g, S(sgn((256 - x) & 255, 8)), 372, 226, { size: 15, c: 'pink', o: o * a }); code(g, `~x + 1 = ${hex((256 - x) & 255, 2)}`, 200, 264, { size: 17, bold: true, c: 'pink', o: o * a }); if (hand && (x === 0 || x === 128)) words(g, x ? 'only the top bit: −128 has no partner' : '0 is its own negative', 200, 286, { c: 'yellow', o: end }); }
  if (z > 0) { const t = at(5), rows = [['0xF6 + 0x14', '246 + 20 = 266', '−10 + 20 = 10'], ['keep a byte', '266 − 256 = 10', '10']]; words(g, 'unsigned', 190, 66, { size: 15, c: 'blue', o: z }); words(g, 'signed', 324, 66, { size: 15, c: 'red', o: z }); rows.forEach((r, j) => r.forEach((s, i) => code(g, s, [66, 190, 324][i], 110 + j * 46, { size: 12.5, c: ['soft', 'blue', 'red'][i], o: z * during(t, j * 0.35 + i * 0.1, j * 0.35 + i * 0.1 + 0.3) }))); box(g, '0x0A either way', 110, 200, 180, 44, { size: 17, c: 'green', o: z * during(t, 0.7, 1) }); }
});

lesson('3.2', 'Negating hex on sight', [
  'Negate 0x3A70 in 16 bits. The answer is whatever is missing to reach 0x10000.',
  'Begin at the right. Zeros stay zeros: there is nothing to take away.',
  'The first other digit is taken from 16. Here 16 − 7 = 9.',
  'Every digit after that is taken from F, because the carry has already been paid. F − A = 5, F − 3 = C.',
  'So −0x3A70 is 0xC590. Check: the two add up to 0x10000.',
  'Small numbers turn into a wall of Fs. −0x28 in 64 bits is fourteen Fs, and then the part that matters: D8.',
  'Choose a number and negate it in your head, right to left, before you look.',
], [slide('n', 'number', 1, 0x7fff, 0x3a70, 1, (n) => hex(n, 4))], (g, at, v, { on, end, hand }) => {
  const n = hand ? v.n : 0x3a70, d = [...raw(n, 4)].map((c) => parseInt(c, 16)), i0 = d.findLastIndex((x) => x), out = d.map((x, i) => (i > i0 ? 0 : i === i0 ? 16 - x : 15 - x)), why = d.map((x, i) => (i > i0 ? 'stays' : i === i0 ? `16−${D(x)}` : `F−${D(x)}`)), shown = [during(at(3), 0.5, 1), during(at(3), 0, 0.5), at(2), at(1)], o = 1 - on(5, 6) * (1 - end), w = 70, x0 = 60;
  if (o > 0) { d.forEach((x, i) => { const t = hand ? 1 : shown[i], c = i > i0 ? 'soft' : i === i0 ? 'yellow' : 'green'; box(g, D(x), x0 + i * w, 60, w - 8, 52, { size: 28, c: 'blue', o: o * during(at(0), i / 8, i / 8 + 0.4) }); g.arrow([x0 + i * w + 31, 116], [x0 + i * w + 31, 164], { c, w: 2.5, upto: t, o }); words(g, why[i], x0 + i * w + 34, 140, { ...left, size: 13, c, o: o * t }); box(g, D(out[i]), x0 + i * w, 168, w - 8, 52, { size: 28, c, o: o * t }); }); code(g, `${hex(n, 4)} + ${hex(65536 - n, 4)} = 0x10000`, 200, 254, { size: 17, bold: true, c: 'yellow', o: o * Math.max(at(4), end) }); words(g, 'the number', 200, 40, { o: o * at(0) }); }
  const f = on(5, 6) * (1 - end); if (f > 0) { [['8 bits', 2], ['16 bits', 4], ['32 bits', 8], ['64 bits', 16]].forEach(([s, k], i) => { const t = f * during(at(5), i / 6, i / 6 + 0.4), y = 80 + i * 44, h = `0x${'F'.repeat(k - 2)}`; words(g, s, 28, y, { ...left, size: 14, o: t }); code(g, h, 110, y, { ...left, size: 16, c: 'soft', o: t }); code(g, 'D8', 110 + h.length * 9.64, y, { ...left, size: 16, bold: true, c: 'yellow', o: t }); }); code(g, '−0x28', 200, 40, { size: 20, bold: true, o: f }); }
});

lesson('3.3', 'Reading a negative number', [
  'A byte holds 0xF0. As a signed number, is it large or small?',
  ['Look at the first digit. 0 to 7 means the top bit is off, 8 to F means it is on. So this one is negative.', 4],
  'Its size is the distance up to 0x100. From 0xF0 that is 0x10, so the value is −16.',
  'The same works at any width. 0xFFFFFFE8 is 0x18 below 0x100000000: −24.',
  'So a wall of Fs means a small negative number, and you read only its end. The Linux kernel returns errors this way: F2 at the end is −14, EFAULT.',
  'With 0x80 at the front there is no wall: 0x80 is as far down as a byte goes, −128.',
  'Slide the byte. On which side of 0x80 are the reading and the pattern the same?',
], [slide('n', 'byte', 0, 255, 0xf0, 1, (n) => hex(n, 2))], (g, at, v, { on, end, hand }) => {
  const o = on(0, 3) * (1 - end) + on(5, 6) * (1 - end) + end, n = hand ? v.n : at(5) > 0 ? 0x80 : 0xf0, X = (k) => 30 + k * 1.33, y = 130, side = Math.max(during(at(1), 0, 0.6), hand ? 1 : 0), dist = at(5) > 0 && !hand ? at(5) : hand ? 1 : at(2);
  if (o > 0) { g.line([[X(0), y], [X(256), y]], { c: 'soft', w: 2, o }); g.rect(X(0), y - 8, X(128) - X(0), 16, { c: 'blue', w: 0, fill: 0.35, o: o * side }); g.rect(X(128), y - 8, X(256) - X(128), 16, { c: 'red', w: 0, fill: 0.35, o: o * side }); [0, 64, 128, 192, 256].forEach((k) => { g.line([[X(k), y - 10], [X(k), y + 10]], { c: 'soft', w: 2, o }); code(g, hex(k, 2), X(k), y + 26, { size: 12, c: 'soft', o }); }); words(g, 'top digit 0 to 7', X(64), y + 50, { c: 'blue', o: o * side }); words(g, 'top digit 8 to F', X(192), y + 50, { c: 'red', o: o * side }); g.dot([X(n), y], { c: 'yellow', r: 7, o }); code(g, hex(n, 2), clamp(X(n), 40, 360), 40, { size: 20, bold: true, c: 'yellow', o }); g.line([[X(n), 54], [X(n), y - 10]], { c: 'yellow', w: 1.5, dash: true, o });
    if (n > 127) { const m = 256 - n; g.line([[X(n), y - 22], [mix(X(n), X(256), dist), y - 22]], { c: 'red', w: 4, o: o * dist }); code(g, `${hex(256)} − ${hex(n)} = ${hex(m)}`, 200, 214, { size: 17, o: o * dist }); code(g, `so it is −${m}`, 200, 246, { size: 20, bold: true, c: 'red', o: o * dist }); } else code(g, `it is just ${n}`, 200, 230, { size: 20, bold: true, c: 'blue', o: o * dist }); }
  const p = on(3, 5) * (1 - end); if (p > 0) { [['0xF0', '0x100', '0x10', '−16'], ['0xFFE8', '0x10000', '0x18', '−24'], ['0xFFFFFFE8', '0x100000000', '0x18', '−24'], ['0xFFFFFFF2', '0x100000000', '0xE', '−14']].forEach((r, i) => { const t = p * (i < 3 ? during(at(3), i / 5, i / 5 + 0.4) : at(4)), Y = 84 + i * 46; code(g, r[0], 24, Y, { ...left, size: 16, c: i === 3 ? 'yellow' : 'ink', o: t }); code(g, `${r[2]} below ${r[1]}`, 146, Y, { ...left, size: 12, c: 'soft', o: t }); code(g, r[3], 376, Y, { ...right, size: 16, bold: true, c: 'red', o: t }); }); words(g, 'pattern', 24, 48, { ...left, o: p }); words(g, 'value', 376, 48, { ...right, o: p }); }
});

lesson('3.4', 'Making a number wider or narrower', [
  'The 4-bit number 1011 is −8 + 2 + 1 = −5. How do you write −5 with 8 bits?',
  'Putting zeros in front makes the old −8 place an ordinary +8. The value jumps to 11. That is zero extension: movzx, uxtb.',
  ['Copy the top bit instead. One new place weighs −16, and the old −8 turns into +8. Together they are still −8.', 4],
  'Do it again and again, up to −128. The value never moves. This is sign extension: movsx, sxtb.',
  'Going narrower just keeps the low digits. If the number does not fit, what is left is another number.',
  ['One rule to know by heart: writing eax clears the top half of rax. Writing ax or al leaves the rest alone. On AArch64, writing w0 clears the top of x0.', 4],
  ['C mixes them silently. In −1 < 1u the int is turned into unsigned: the same bits, now read as 4294967295. So the answer is false.', 4],
  'Choose a nibble and widen it both ways. When do the two agree?',
], [slide('n', 'nibble', 0, 15, 11, 1, (n) => bits(n, 4)), slide('w', 'width', 4, 8, 8, 1, (w) => `${w} bits`)], (g, at, v, { on, end, hand }) => {
  const o = 1 - on(4, 7) * (1 - end), n = hand ? v.n : 11, w = 40, x0 = 40, X = (p) => x0 + (7 - p) * w; if (o > 0) {
    const wide = hand ? v.w : at(3) > 0 ? 5 + 3 * at(3) : at(2) > 0 ? 4 + at(2) : at(1) > 0 ? 4 + 4 * at(1) : 4, sign = hand || at(2) > 0, row = (y, copy, label, op) => { let sum = 0; const top = Math.floor(wide + 0.001) - 1; range(8).forEach((p) => { const inn = p < 4, vis = inn ? during(at(0), (3 - p) / 8, (3 - p) / 8 + 0.4) : clamp(wide - p), b = inn ? n >> p & 1 : copy ? n >> 3 & 1 : 0, neg = p === top && (copy || top === 3); if (vis <= 0) return; if (p <= top) sum += b * (neg ? -(2 ** p) : 2 ** p); code(g, `${neg ? '−' : ''}${2 ** p}`, X(p) + w / 2, y - 14, { size: 13, c: neg ? 'red' : 'yellow', o: op * vis }); box(g, b, X(p) + 1, y, w - 2, 40, { size: 20, c: b ? (neg ? 'red' : inn ? 'blue' : 'green') : 'faint', fill: b ? 0.4 : 0.12, textc: b ? 'ink' : 'soft', o: op * vis }); }); code(g, `${label} ${S(sum)}`, 200, y + 62, { size: 18, bold: true, c: copy ? 'green' : 'ink', o: op }); };
    if (hand) { row(56, false, 'zeros in front:', end); row(178, true, 'top bit copied:', end); } else { row(110, sign, at(1) === 0 ? 'value' : sign ? 'top bit copied:' : 'zeros in front:', o); code(g, '−16 + 8 = −8', 200, 220, { size: 18, c: 'yellow', o: o * on(2, 3) }); } }
  const t = on(4, 5) * (1 - end); if (t > 0) { const cut = at(4); [...'12C8'].forEach((c, i) => box(g, c, 90 + i * 56, 90 + (i < 2 ? 40 * cut : 0), 52, 52, { size: 26, c: i < 2 ? 'soft' : 'blue', o: t * (i < 2 ? 1 - 0.8 * cut : 1) })); code(g, '4808 as 16 bits', 200, 60, { size: 16, o: t }); code(g, '0xC8 is 200, or −56 if signed', 200, 220, { size: 17, c: 'yellow', o: t * during(cut, 0.4, 1) }); }
  const r = on(5, 6) * (1 - end); if (r > 0) [['rax', '1122334455667788', 16], ['mov eax, 5', '0000000000000005', 8], ['mov ax, 5', '1122334455660005', 4], ['mov al, 5', '1122334455667705', 2]].forEach(([s, h, k], i) => { const q = r * during(at(5), i / 5, i / 5 + 0.35), y = 60 + i * 56; code(g, s, 20, y, { ...left, size: 14, c: 'soft', o: q }); [...h].forEach((c, j) => { const written = i && j >= 16 - k, cleared = i === 1 && j < 8; code(g, c, 134 + j * 15.6, y, { size: 17, bold: written || cleared, c: written ? 'yellow' : cleared ? 'red' : 'ink', o: q }); }); if (i === 1) words(g, 'cleared', 134 + 3.5 * 15.6, y + 20, { size: 12, c: 'red', o: q }); });
  const m = on(6, 7) * (1 - end); if (m > 0) { const q = at(6); code(g, '−1 < 1u', 200, 50, { size: 22, bold: true, o: m }); [['int', '0xFFFFFFFF', '−1', 'ink', 0], ['unsigned', '0xFFFFFFFF', '4294967295', 'red', 0.35], ['unsigned', '0x00000001', '1', 'ink', 0.35]].forEach(([s, h, d, c, t0], i) => { const z = m * during(q, t0, t0 + 0.3), y = 104 + i * 44; words(g, s, 28, y, { ...left, size: 15, o: z }); code(g, h, 116, y, { ...left, size: 16, c: 'blue', o: z }); code(g, d, 372, y, { ...right, size: 17, bold: true, c, o: z }); }); code(g, '4294967295 < 1 is false: 0', 200, 250, { size: 17, bold: true, c: 'yellow', o: m * during(q, 0.7, 1) }); }
});

lesson('3.5', 'Carry and overflow are two different cuts', [
  'One circle of sixteen patterns, and one addition: 6 + 5, starting at 6 and walking 5 steps clockwise.',
  'Read as unsigned, the outer numbers, 6 + 5 = 11. Fine.',
  'Read as signed, with the inner numbers, the walk ended at −5. It crossed the cut at the bottom, between 7 and −8. That is overflow.',
  ['Now 13 + 6. This walk crosses the cut at the top, between 15 and 0. That is a carry: unsigned, 19 does not fit.', 4],
  'Signed, the same walk is −3 + 6 = 3, which is right. So one addition can carry without overflowing, or the other way round.',
  'The jumps read these flags. After cmp, jb and ja ask the unsigned question and read CF. jl and jg ask the signed one, with SF and OF.',
  'Two walks now: outer unsigned, inner signed. A negative step goes back, anticlockwise. Find a sum where both cross their cut.',
], [slide('a', 'start', 0, 15, 9, 1, (n) => `${hex(n)}`), slide('b', 'add', 0, 15, 9, 1, (n) => `${hex(n)}`)], (g, at, v, { on, end, hand }) => {
  const W = wheel(140, 150, 84, 16), second = at(3) > 0, a = hand ? v.a : second ? 13 : 6, b = hand ? v.b : second ? 6 : 5, t = hand ? 1 : second ? during(at(3), 0.2, 1) : during(at(0), 0.4, 1), o = 1;
  arc(g, W, 0, 16, 0, { c: 'faint', w: 2, o }); range(16).forEach((i) => { const p = W(i), q = W(i, 22), r = W(i, -22), s = during(at(0), 0, 0.4); g.dot(p, { c: 'soft', r: 3, o: s }); code(g, i, q[0], q[1], { size: 13, c: 'blue', o: s * (second && !hand && at(4) > 0 ? mix(1, 0.4, at(4)) : 1) }); code(g, S(sgn(i, 4)), r[0], r[1], { size: 13, c: i > 7 ? 'red' : 'green', o: s * (at(2) > 0 ? 1 : 0.5) }); });
  const cut = (k, c, vis) => g.line([W(k, 34), W(k, -36)], { c, w: 3, dash: true, o: vis }); cut(7.5, 'red', Math.max(during(at(2), 0, 0.5), end)); cut(15.5, 'blue', Math.max(during(at(3), 0, 0.4), end));
  if (hand) { if (b) arc(g, W, a, a + b * end, 7, { c: 'blue', w: 4 }); if (sgn(b, 4)) arc(g, W, a, a + sgn(b, 4) * end, -7, { c: 'red', w: 4 }); } else if (b * t > 0) arc(g, W, a, a + b * t, 0, { c: 'yellow', w: 5 }); g.dot(W(a), { c: 'ink', r: 6 }); g.dot(W(a + b * t), { c: 'yellow', r: 6 });
  const sum = a + b, sa = sgn(a, 4), sb = sgn(b, 4), st = sa + sb, cf = sum > 15, of = st > 7 || st < -8, x = 326, u = hand ? end : second ? during(at(3), 0.5, 1) : at(1), s2 = hand ? end : second ? at(4) : at(2);
  words(g, 'unsigned', x, 62, { size: 14, c: 'blue', o: u }); code(g, `${a} + ${b} = ${sum}`, x, 86, { size: 15, o: u }); code(g, cf ? 'carry' : 'no carry', x, 110, { size: 15, bold: true, c: cf ? 'blue' : 'soft', o: u }); words(g, 'signed', x, 160, { size: 14, c: 'red', o: s2 }); code(g, `${S(sa)} + ${par(sb)} = ${S(st)}`, x, 184, { size: 14, o: s2 }); code(g, of ? 'overflow' : 'no overflow', x, 208, { size: 15, bold: true, c: of ? 'red' : 'soft', o: s2 });
  const j = on(5, 6) * (1 - end); code(g, 'jb ja: CF, ZF', x, 246, { size: 13, c: 'blue', o: j }); code(g, 'jl jg: SF, OF, ZF', x - 4, 270, { size: 13, c: 'red', o: j });
});
export default L;
