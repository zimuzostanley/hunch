// Chapter 3: numbers wrapped round a wheel, equations with several answers, fast powers, and a cipher that is a straight line.
import { AZ, L, R, T, box, clock, cross, during, film, gcd, md, mix, range, runner, seg, slide, tickMark, tint } from './a-lib.js';

const wrap = film('Wrapping the number line round a wheel', [
  'Bend the number line into a spiral that goes once round for every 12 steps.',
  ['Now 2, 14 and 26 lie on one spoke. They differ by whole turns, so this wheel cannot tell them apart. That is $14 \\equiv 2 \\pmod{12}$.', 3],
  'Add 17 to 14 and you land on 31. Add 5 to 2 and you land on 7. Same spoke again, because whole turns stay whole turns.',
  'Multiplying works too. $14 \\times 17 = 238$ is far up the spiral, and $2 \\times 5 = 10$ is near the middle, on the same spoke.',
  'So reduce whenever you like: before, during or after. A 600-digit calculation never needs numbers bigger than the wheel squared.',
  'Dividing is where it breaks. $6 \\times 4$ and $6 \\times 2$ share a spoke, yet 4 and 2 do not. A 6 can’t simply be cancelled.',
  'Choose two numbers and a wheel. The product and the product of the remainders always meet on one spoke.',
], [slide('a', '$a$', 1, 40, 14), slide('b', '$b$', 1, 40, 17), slide('n', 'wheel', 5, 16, 12)], (g, at, v) => {
  const end = at(6) > 0, n = end ? v.n : 12, C = [140, 154], bend = at(0), S = (x) => { const r = 24 + 62 * (x / 36), p = clock(...C, r, x, n), q = [18 + x * 6.8, 154]; return mix(q, p, bend); }, top = 40;
  const spoke = (k, c, o) => { const p = clock(...C, 111, k, n); g.line([mix(C, p, 0.1), p], { c, w: 2, dash: true, o }); };
  const late = at(3) * (1 - at(5)), wide = end ? 1 : late; g.line(range(361, (i) => S(i / 360 * top)), { c: 'soft', w: 1.6, o: 1 - 0.55 * wide });
  range(n, (k) => T(g, k, ...clock(...C, 121, k, n), { size: 12, c: 'soft', o: at(0) }));
  const mark = (x, c, o) => { const p = S(x), u = clock(0, 0, 14, x + n / 4, n); g.dot(p, { c, r: 5, o }); if (o > 0.05) T(g, x, p[0] + u[0], p[1] + u[1], { c, size: 12, o, bold: true }); };
  const o1 = at(1) * (1 - at(2)); spoke(2, 'yellow', at(1) * (1 - at(5)) * 0.9); [2, 14, 26].forEach((x, i) => mark(x, 'yellow', during(at(1), i * 0.25, i * 0.25 + 0.4) * (1 - during(at(2), 0, 0.3)) || 0));
  // adding
  const o2 = at(2) * (1 - at(3)); mark(14, 'yellow', o2); mark(2, 'yellow', o2); spoke(7, 'green', during(at(2), 0.6, 1) * (1 - at(3)));
  if (o2 > 0) { const t = during(at(2), 0.15, 0.7); g.line(range(41, (i) => S(14 + 17 * i / 40)), { c: 'blue', w: 3, upto: t, o: o2 }); g.line(range(41, (i) => S(2 + 5 * i / 40)), { c: 'blue', w: 3, upto: t, o: o2 }); mark(31, 'green', o2 * during(at(2), 0.7, 1)); mark(7, 'green', o2 * during(at(2), 0.7, 1)); }
  // multiplying: the big product is drawn as its remainder on the rim
  const a = end ? v.a : 14, b = end ? v.b : 17, ra = a % n, rb = b % n, P = a * b, Q = ra * rb, k = P % n, o3 = end ? at(6) : late; spoke(k, 'green', o3); const A = clock(...C, 104, k, n), B = clock(...C, 52, k, n); g.dot(A, { c: 'pink', r: 6, o: o3 }); g.dot(B, { c: 'blue', r: 6, o: o3 });
  const x0 = 288, line = (s, y, o, c = 'ink', z = 15) => T(g, s, x0 + 48, y, { c, o, size: z });
  line('14 = 12 + 2', 90, o1, 'yellow'); line('26 = 24 + 2', 114, o1, 'yellow');
  line('14 + 17 = 31', 90, o2, 'pink'); line('2 + 5 = 7', 114, o2, 'blue'); line('31 = 24 + 7', 146, o2, 'green');
  line(`${a} × ${b} = ${P}`, 76, o3, 'pink'); line(`${ra} × ${rb} = ${Q}`, 104, o3, 'blue'); line(`${P} = ${Math.floor(P / n)} × ${n} + ${k}`, 140, o3, 'green', 13); line(`${Q} = ${Math.floor(Q / n)} × ${n} + ${k}`, 162, o3, 'green', 13);
  if (at(4) > 0 && !end) { const o = at(4) * (1 - at(5)); line('reduce first,', 206, o, 'yellow'); line('or reduce last:', 226, o, 'yellow'); line('same spoke', 246, o, 'yellow'); }
  const o5 = at(5) * (1 - at(6)); if (o5 > 0) { spoke(0, 'red', o5); [[4, 'yellow'], [2, 'yellow'], [24, 'red'], [12, 'red']].forEach(([x, c]) => mark(x, c, o5)); line('6 × 4 = 24', 90, o5, 'red'); line('6 × 2 = 12', 114, o5, 'red'); line('both on spoke 0', 142, o5, 'red', 13); line('but 4 ≠ 2', 174, o5, 'yellow'); }
});

const solve = film('An equation with none, one or many answers', [
  'Solve $5x \\equiv 3 \\pmod{12}$. Take steps of 5 round a wheel of 12 and wait to land on 3.',
  ['Steps of 5 visit every number once, so there is exactly one moment when you stand on 3: after 3 steps.', 4],
  ['Now $8x \\equiv 4$. Steps of 8 only ever touch 0, 4 and 8. The target is one of them, so you do land on it.', 3.5],
  ['And you land on it again every 3 steps. In 12 steps that is four times: $x = 2, 5, 8, 11$.', 4],
  'Ask for 6 instead and nothing comes. The landings are the multiples of 4, the common factor of 8 and 12, and 6 is not one.',
  'So the common factor $d$ decides everything: if it divides the target there are $d$ answers, evenly spaced, and otherwise none.',
  'Try any step, target and wheel, and predict the number of answers before you look.',
], [slide('a', 'step $a$', 1, 17, 6), slide('b', 'target $b$', 0, 17, 3), slide('n', 'wheel', 6, 18, 15)], (g, at, v) => {
  const end = at(6) > 0, n = end ? v.n : 12, a = end ? md(v.a, n) || n : at(2) > 0 ? 8 : 5, b = end ? v.b % n : at(4) > 0 ? 6 : at(2) > 0 ? 4 : 3, d = gcd(a, n), loop = n / d, C = [138, 146], r = 104;
  const steps = end ? n * at(6) : at(4) > 0 ? 12 : at(2) > 0 ? 3 * at(2) + 9 * at(3) : 1.0001 * during(at(0), 0.5, 1) + 11 * at(1), P = (i) => clock(...C, r, md(i, n), n), k = Math.floor(steps + 1e-6);
  g.circle(C, r, { c: 'faint', w: 2 }); const path = range(Math.min(k, n) + 1, (i) => P(i * a)); if (steps % 1 > 0.001 && k < n) path.push(mix(P(k * a), P((k + 1) * a), steps % 1)); if (path.length > 1) g.line(path, { c: 'blue', w: 2, o: 0.6 });
  const seen = new Set(range(k + 1, (i) => md(i * a, n))), hits = range(Math.min(k + 1, n)).filter((x) => md(x * a, n) === b), all = range(n).filter((x) => md(x * a, n) === b);
  range(n, (i) => g.node(i, P(i), { r: 11, size: 12, c: i === b ? (seen.has(b) ? 'green' : 'yellow') : seen.has(i) ? 'blue' : 'soft', fill: seen.has(i) || i === b, o: at(0) })); const t = P(b); g.circle(t, 16, { c: seen.has(b) ? 'green' : 'yellow', w: 2.5, o: at(0) }); if (k < n) { const rest = steps % 1 < 0.01; g.dot(path[path.length - 1], { c: 'ink', r: rest ? 13 : 5, ring: rest, o: at(0) }); }
  L(g, `steps of ${a}`, 270, 50, { c: 'blue', size: 16, bold: true, o: at(0) }); L(g, `target ${b}`, 270, 74, { c: 'yellow', size: 16, bold: true, o: at(0) }); L(g, `${Math.min(k, n)} step${k === 1 ? '' : 's'} taken`, 270, 98, { c: 'soft', o: at(0) });
  L(g, hits.length ? `on target after\n${hits.length > 6 ? `${hits.slice(0, 5).join(', ')} ...` : hits.join(', ')}` : k >= n ? 'never on target' : '', 270, 136, { c: hits.length ? 'green' : 'red', o: at(0), size: 14 });
  const o5 = end ? at(6) : at(5); L(g, `common factor ${d}`, 270, 186, { o: Math.max(o5, at(4)) }); L(g, `${d} ${b % d ? 'does not divide' : 'divides'} ${b}`, 270, 206, { c: b % d ? 'red' : 'green', o: Math.max(o5, at(4)) }); L(g, `answers: ${all.length}`, 270, 236, { size: 17, bold: true, o: o5 }); if (all.length > 1) L(g, `spaced ${loop} apart`, 270, 256, { c: 'soft', o: o5 });
});

const fast = film('Reaching a huge power in a few steps', [
  'To find $a^{13}$, multiplying by $a$ again and again takes 12 multiplications. For a 600-digit exponent you would never finish.',
  'There is a second move. Squaring $a^3$ gives $a^6$: one multiplication, and the exponent doubles.',
  'So watch the exponent in binary. Doubling a number writes a 0 on its end. Multiplying by $a$ adds 1, which turns that 0 into a 1.',
  ['13 is 1101. Read it from the left. Start with 1, then for each new digit double, and add 1 if the digit is 1.', 5],
  'Five moves instead of twelve. The number of squarings is the number of binary digits after the first, and that grows very slowly.',
  'One thing leaks. A 1 costs an extra multiplication, so someone timing each step can read the digits of a secret exponent.',
  'Set the exponent. See how the moves follow its binary digits, and which exponents are cheapest for their size.',
], [slide('k', 'exponent', 2, 255, 200)], (g, at, v) => {
  const end = at(6) > 0, K = end ? v.k : 13, B = K.toString(2), m = B.length, slow = 1 - during(at(1), 0, 0.4);
  if (slow > 0) range(12, (i) => { const o = seg(at(0), i, 12) * slow, x = 30 + i * 28; g.arrow([x, 120], [x + 26, 120], { c: 'soft', w: 2, o }); T(g, i + 2, x + 27, 138, { size: 12, c: 'soft', o }); }); g.tex('a^{13}', [200, 80], { size: 24, o: at(0) * slow });
  const dbl = at(1) * (1 - at(3)); if (dbl > 0 && !end) { g.tex('a^3', [90, 70], { size: 24, o: dbl, c: 'blue' }); g.arrow([120, 70], [mix(120, 250, during(at(1), 0.3, 1)), 70], { c: 'blue', w: 3, o: dbl }); T(g, 'square', 185, 56, { c: 'blue', o: dbl }); g.tex('a^6', [280, 70], { size: 24, o: dbl * during(at(1), 0.6, 1), c: 'blue' });
    const o = at(2) * (1 - at(3)); [['3', '11', 'soft'], ['6', '110', 'blue'], ['7', '111', 'yellow']].forEach(([d, bi, c], i) => { const q = during(at(2), i * 0.3, i * 0.3 + 0.35) * o; T(g, d, 120, 140 + i * 34, { size: 18, c, o: q }); T(g, bi, 200, 140 + i * 34, { size: 18, mono: true, c, o: q }); T(g, ['', 'doubled: a 0 on the end', 'one more: the 0 becomes 1'][i], 300, 140 + i * 34, { size: 12, c, o: q }); }); }
  const o = at(3), run = 1 + (m - 1) * (end ? at(6) : at(3)), w = Math.min(46, 344 / m), x0 = 200 - (w * m) / 2, held = parseInt(B.slice(0, Math.max(1, Math.floor(run + 1e-6))), 2);
  if (o > 0) { T(g, `${K} in binary`, 200, 34, { c: 'soft', o }); [...B].forEach((c, i) => { const on = run >= i + 1 - 1e-6; box(g, c, x0 + i * w, 48, w - 3, 34, { c: on ? (c === '1' ? 'yellow' : 'blue') : 'soft', fill: on ? 0.3 : 0.08, o, size: 18 });
      if (i && on) { T(g, 'square', x0 + (i + 0.5) * w - 1, 100, { size: Math.min(12, w * 0.3 + 1) < 11 ? 11 : 12, c: 'blue', o: o * (m > 7 ? 0 : 1) }); if (m > 7) T(g, 'sq', x0 + (i + 0.5) * w - 1, 100, { size: 12, c: 'blue', o }); if (c === '1') T(g, '× a', x0 + (i + 0.5) * w - 1, 118, { size: 12, c: 'yellow', o }); T(g, parseInt(B.slice(0, i + 1), 2), x0 + (i + 0.5) * w - 1, 142, { size: 14, o, bold: true }); } if (!i) T(g, '1', x0 + 0.5 * w - 1, 142, { size: 14, o, bold: true }); });
    L(g, 'exponent so far', 20, 164, { size: 12, c: 'soft', o }); g.tex(`a^{${held}}`, [200, 178], { size: 24, o }); }
  const sq = m - 1, mu = [...B].filter((c) => c === '1').length - 1, o4 = end ? 1 : at(4) * (1 - 0.6 * at(5)); L(g, `${sq} squarings + ${mu} multiplication${mu === 1 ? '' : 's'} = ${sq + mu} moves`, 24, 214, { size: 14, c: 'green', bold: true, o: o4 }); L(g, `one at a time: ${K - 1}`, 24, 234, { c: 'soft', o: o4 });
  const o5 = end ? 1 : at(5); L(g, 'what a stopwatch sees', 24, 256, { size: 12, c: 'red', o: o5 }); let x = 24; const unit = Math.min(26, 350 / (sq + mu * 1.6 + 0.001)); [...B].slice(1).forEach((c, i) => { const len = unit * (c === '1' ? 2.4 : 1) * (m > 6 ? 0.75 : 1); g.rect(x, 266, len - 3, 14, { c: c === '1' ? 'yellow' : 'blue', fill: 0.6, w: 0, o: o5 * (end ? 1 : seg(at(5), i, sq)) }); x += len; });
});

const affine = film('A cipher that is a straight line', [
  'Number the letters 0 to 25 and encrypt with $y = 5x + 8$, wrapped at 26. Each column holds one dot: where that letter goes.',
  'Every row holds one dot as well, because 5 shares no factor with 26. So each ciphertext letter has one way back.',
  ['With $a = 13$ the dots fall on two rows only. Thirteen letters share each, and nobody can decrypt.', 3.5],
  'There are 12 usable values of $a$ and 26 of $b$: 312 keys. But the shape is the real weakness. It is a line.',
  'A line is fixed by two points. Suppose Eve guesses that E goes to C and T goes to Z, from the commonest letters.',
  'Subtracting removes $b$ and leaves $15a \\equiv 23$. She multiplies by the inverse of 15, and one step more gives $b$. The whole table is hers.',
  'Move $a$ and $b$. Find the values of $a$ that make rows collide, and what they have in common.',
], [slide('a', '$a$', 1, 25, 7), slide('b', '$b$', 0, 25, 3)], (g, at, v) => {
  const end = at(6) > 0, u = 9.6, x0 = 30, y0 = 268, blend = at(2) * (1 - during(at(3), 0, 0.5)), a = end ? v.a : 5, b = end ? v.b : 8, P = (x, y) => [x0 + (x + 0.5) * u, y0 - (y + 0.5) * u];
  g.rect(x0, y0 - 26 * u, 26 * u, 26 * u, { c: 'soft', fill: 0.05, w: 1.5 }); range(6, (i) => { const k = i * 5; T(g, AZ[k], P(k, 0)[0], y0 + 11, { size: 11, c: 'soft' }); T(g, AZ[k], x0 - 10, P(0, k)[1], { size: 11, c: 'soft' }); });
  T(g, 'message letter', x0 + 13 * u, 291, { size: 12, c: 'soft' });
  const A = end ? a : blend > 0.5 ? 13 : 5, rows = new Set(range(26, (x) => md(A * x + b, 26))), good = gcd(A, 26) === 1, known = end ? 0 : at(4);
  range(26, (x) => { const p = P(x, md(a * x + b, 26)), q = P(x, md(13 * x + b, 26)), on = during(at(end ? 6 : 0), x / 26 * 0.7, x / 26 * 0.7 + 0.3), isK = x === 4 || x === 19; g.dot(end ? p : mix(p, q, blend), { r: 3.6, c: !good ? 'red' : isK && known > 0.5 ? 'yellow' : 'blue', o: on * (isK || end ? 1 : 1 - 0.7 * known * (1 - at(5))) }); });
  if (at(1) > 0 && !end) range(26, (y) => { const o = seg(at(1), y, 26) * (1 - at(2)); g.line([[x0, P(0, y)[1]], [x0 + 26 * u, P(0, y)[1]]], { c: 'green', w: 1, o: 0.5 * o }); });
  if (known > 0) [4, 19].forEach((x) => { const p = P(x, md(5 * x + 8, 26)); g.line([[p[0], y0], p, [x0, p[1]]], { c: 'yellow', w: 1.5, dash: true, o: known }); g.circle(p, 7, { c: 'yellow', w: 2, o: known }); });
  const X = 292; g.tex(`y = ${A === 1 ? '' : A}x + ${b}`, [X, 46], { align: 'left', size: 15, c: good ? 'blue' : 'red' }); L(g, `${rows.size} of 26 rows`, X, 74, { size: 12, c: good ? 'green' : 'red', o: Math.max(at(1), 0) }); if (good) tickMark(g, X + 40, 96, { o: at(1) }); else cross(g, X + 40, 96, { o: at(1) }); if (end) L(g, `shares ${gcd(a, 26)} with 26`, X, 122, { size: 12, c: 'soft' });
  const o3 = at(3) * (1 - at(4)); L(g, '12 × 26 = 312', X, 130, { size: 14, o: o3 }); L(g, 'keys', X, 148, { size: 14, o: o3 });
  L(g, 'E → C', X, 130, { c: 'yellow', o: known, size: 14 }); L(g, 'T → Z', X, 150, { c: 'yellow', o: known, size: 14 }); const o5 = at(5) * (end ? 0 : 1); g.tex('4a + b \\equiv 2', [X, 178], { align: 'left', size: 13, o: o5 }); g.tex('19a + b \\equiv 25', [X, 198], { align: 'left', size: 13, o: o5 }); g.tex('15a \\equiv 23', [X, 222], { align: 'left', size: 13, c: 'pink', o: during(o5, 0.3, 0.6) }); g.tex('a \\equiv 7 \\cdot 23 \\equiv 5', [X, 244], { align: 'left', size: 13, c: 'green', o: during(o5, 0.6, 1) }); g.tex('b \\equiv 2 - 20 \\equiv 8', [X, 264], { align: 'left', size: 13, c: 'green', o: during(o5, 0.7, 1) });
});

export default { '3.1': wrap, '3.2': solve, '3.3': fast, '3.4': affine };
