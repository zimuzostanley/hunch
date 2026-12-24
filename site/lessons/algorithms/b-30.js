// Chapter 30: numbers and remainders.
import { clamp, comma, dp, during, lesson, link, mid, mix, now, plate, slide, step, upto, words } from './b-lib.js';

const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });
const gcd = (a, b) => (b ? gcd(b, a % b) : a), md = (a, n) => ((a % n) + n) % n;
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = (n) => String(n).split('').map((d) => SUP[d]).join('');
/** Place i of n on a dial, starting at the top and going clockwise. */
const at12 = (M, R, i, n) => { const t = (2 * Math.PI * i) / n; return [M[0] + R * Math.sin(t), M[1] - R * Math.cos(t)]; };
const dial = (g, M, R, n, o = {}) => { g.circle(M, R, { c: 'soft', w: 1.5 }); upto(n).forEach((i) => { const p = at12(M, R, i, n); g.node(o.name?.(i) ?? i, p, { c: o.c?.(i) ?? 'soft', r: o.r ?? 13, size: 13, o: o.o?.(i) ?? 1 }); }); };
const HUES = ['blue', 'pink', 'green', 'orange', 'yellow', 'red'];

/** Squares glued on in turn, right, up, left and down. */
const grown = (() => { const out = [[0, 0, 1]]; let b = [0, 0, 1, 1]; upto(6).forEach((i) => { const d = (i + 1) % 4, w = b[2] - b[0], h = b[3] - b[1], s = d % 2 ? w : h; const p = d === 0 ? [b[2], b[1]] : d === 1 ? [b[0], b[3]] : d === 2 ? [b[0] - s, b[1]] : [b[0], b[1] - s]; out.push([p[0], p[1], s]); b = [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0] + s), Math.max(b[3], p[1] + s)]; }); return { out, b }; })();
const peel = (a, b) => { const out = []; let x = 0, y = 0, w = a, h = b, k = 0; while (w > 0 && h > 0) { const wide = w >= h, s = Math.min(w, h), q = Math.floor(Math.max(w, h) / s); for (let i = 0; i < q; i++) { out.push([x, y, s, k]); if (wide) { x += s; w -= s; } else { y += s; h -= s; } } k++; } return { out, rounds: k }; };
const slow = lesson('The floor that takes longest', [
  'Which numbers make Euclid work hardest? Go backwards. Begin with the last square, and glue squares on.',
  'Each round takes away at least one square. To stay small, glue on only one each time, along the longer side.',
  'The new side is the sum of the last two: 1, 2, 3, 5, 8, 13, 21. These are the Fibonacci numbers.',
  'So a floor of 21 by 13 takes 6 rounds. No smaller floor takes so many.',
  'Each of these numbers is about 1.6 times the last. So rounds only grow with the number of digits: fewer than 5 for each digit.',
  'But do divide. Whoever only subtracts takes 1,000 steps for 1,000 and 1. Division needs one round.',
  'A floor 34 long. Choose its width. Which width needs the most rounds?',
], [slide('b', 'width', 1, 34, 13)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 4) { const { out, b } = grown, S = 17, x0 = 200 - ((b[0] + b[2]) / 2) * S, y0 = 126 - ((b[1] + b[3]) / 2) * S, seen = k === 0 ? at(0) * 2 : k === 1 ? 2 + at(1) * 2 : k === 2 ? 4 + at(2) * 3 : 7; out.forEach(([x, y, s], i) => { const o = k === 3 ? 1 - 0.85 * during(at(3) * 6.6, 6 - Math.max(1, i), 7 - Math.max(1, i)) : clamp(seen - i); if (o <= 0) return; g.rect(x0 + x * S + 1, y0 + y * S + 1, s * S - 2, s * S - 2, { c: HUES[i % 6], fill: 0.3, w: 1.5, o }); mid(g, s, x0 + (x + s / 2) * S, y0 + (y + s / 2) * S, { size: Math.min(20, 9 + s * 3), o }); }); say(g, k === 3 ? `${Math.min(6, Math.floor(at(3) * 6.6))} rounds` : ['1 and 1', '3 and 5 long', '1, 2, 3, 5, 8, 13, 21'][k], { o: k === 3 ? 1 : at(k) }); return; }
  if (k === 4) { const F = [1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144]; F.forEach((f, i) => { const o = step(at(4), i, 11), h = f * 1.45; g.rect(26 + i * 32, 240 - h, 26, h, { c: 'blue', fill: 0.4, w: 1.5, o }); mid(g, f, 39 + i * 32, 230 - h, { size: 14, o }); }); say(g, 'about 1.6 times as large each time', { o: at(4) }); return; }
  if (k === 5) { const n = Math.floor(at(5) * 1000); words(g, 'subtracting', 30, 50, { size: 16, c: 'red' }); g.rect(30, 66, 340, 28, { c: 'soft', w: 1 }); g.rect(30, 66, 340 * at(5), 28, { c: 'red', fill: 0.4, w: 1.5 }); words(g, `1,000 − 1 − 1 − 1 …: ${comma(n)} steps`, 30, 114, { size: 15 }); words(g, 'dividing', 30, 172, { size: 16, c: 'green' }); g.rect(30, 188, 4, 28, { c: 'green', fill: 0.6, w: 1.5, o: step(at(5), 0, 8) }); words(g, '1,000 = 1,000 · 1 + 0: 1 round', 30, 236, { size: 15, o: step(at(5), 0, 8) }); return; }
  const b = Math.round(v.b), { out, rounds } = peel(34, b), S = Math.min(10.6, 226 / b), x0 = 200 - 17 * S, y0 = 128 - (b / 2) * S; out.forEach(([x, y, s, c], i) => g.rect(x0 + x * S + 0.5, y0 + y * S + 0.5, Math.max(1, s * S - 1), Math.max(1, s * S - 1), { c: HUES[c % 6], fill: 0.35, w: 1, o: step(at(6), i, out.length) })); say(g, `34 by ${b}: ${rounds} ${rounds === 1 ? 'round' : 'rounds'}, last square ${gcd(34, b)}`);
});

const ACC = [['47', '1', '0'], ['13', '0', '1'], ['8', '1', '−3'], ['5', '−1', '4'], ['3', '2', '−7'], ['2', '−3', '11'], ['1', '5', '−18']];
const mixes = lesson('Forward by ten, back by six', [
  'On this line you may step 10 forward or back, and 6 forward or back. You begin at 0. Where can you get?',
  '10 and 6 are both even. So every place you reach is even, and odd numbers are out of reach.',
  'But 2 can be reached: twice 10 forward, three times 6 back. Do that again for 4, 6, 8. So all multiples of gcd(10, 6) = 2 can be reached.',
  'How do we find such steps? Keep accounts while Euclid works. Each row says how to make its number from 47s and 13s.',
  'Now $47 - 3 \\cdot 13 = 8$. Take 3 times the second row from the first, all the way across. The new row is true again.',
  'Go on in the same way. The last row says $5 \\cdot 47 - 18 \\cdot 13 = 1$. The gcd and its steps come out together.',
  'It is not the only way. 13 more of the one and 47 less of the other changes nothing.',
  'Choose two step lengths. Which places can be reached?',
], [slide('a', 'first step', 2, 20, 9), slide('b', 'second step', 2, 20, 15)], (g, at, v) => {
  const k = now(at, 8), X = (n) => 24 + n * 16;
  if (k < 3 || k === 7) {
    const G = k === 7 ? gcd(Math.round(v.a), Math.round(v.b)) : 2, y = 170; g.line([[X(0), y], [X(22), y]], { c: 'soft', w: 2 });
    upto(23).forEach((n) => { const hit = n % G === 0, o = k === 0 ? 0 : k === 1 ? step(at(1), n, 23) : k === 2 ? 1 : step(at(7), n, 23); g.dot([X(n), y], { c: hit && (k === 2 || k === 7) ? 'green' : 'soft', r: 3 + (hit && k > 1 ? 3 * o : 0) }); if (k === 1 && !hit) g.line([[X(n) - 5, y - 5], [X(n) + 5, y + 5]], { c: 'red', w: 2.5, o }); if (n % 2 === 0) mid(g, n, X(n), y + 22, { size: 12, c: hit ? 'ink' : 'soft' }); });
    if (k === 7) { say(g, `${Math.round(v.a)}x + ${Math.round(v.b)}y: every multiple of ${G}`, { c: 'green' }); return; }
    const W = [0, 10, 20, 14, 8, 2], f = k === 0 ? at(0) * 5 : k === 1 ? 5 : 5; if (k !== 1) upto(5).forEach((i) => { const t = clamp(f - i), a = X(W[i]), b = X(W[i + 1]), h = W[i + 1] > W[i] ? -100 : 58; if (t <= 0) return; const P = upto(25).map((q) => { const s = (q / 24) * t; return [mix(a, b, s), y - Math.abs(h) * 5 * s * (1 - s)]; }); g.line(P, { c: h < 0 ? 'blue' : 'pink', w: 3 }); if (t >= 1) g.dot([b, y], { c: 'yellow', r: 7 }); });
    if (k === 0) say(g, W.slice(0, 1 + Math.floor(f)).join(', then '), { o: at(0) }); if (k === 1) say(g, 'odd places: never', { c: 'red', o: at(1) }); if (k === 2) say(g, '2 · 10 − 3 · 6 = 2', { c: 'green', o: at(2) }); return;
  }
  const rows = k === 3 ? 2 : k === 4 ? 3 : 7, col = [110, 210, 310]; ['number', '47s', '13s'].forEach((s, j) => mid(g, s, col[j], 18, { c: 'soft', size: 15 }));
  if (k === 6) { const t = at(6); [['5', '−18'], ['18', '−65'], ['31', '−112']].forEach((r, i) => { const o = i ? step(t, i - 1, 2) : 1, y = 60 + i * 66; g.rect(60, y - 20, 300, 40, { c: 'green', fill: 0.15, w: 1.5, o }); ['1', ...r].forEach((s, j) => mid(g, s, col[j], y, { size: 19, o, c: j ? 'ink' : 'green' })); if (i) { mid(g, '+ 13', 244, y - 33, { c: 'blue', size: 14, o }); mid(g, '− 47', 344, y - 33, { c: 'pink', size: 14, o }); } }); say(g, '13 · 47 comes in and goes out', { o: t }); return; }
  ACC.slice(0, rows).forEach((r, i) => { const o = k === 3 ? step(at(3), i, 2) : k === 4 ? (i < 2 ? 1 : during(at(4), 0.5, 1)) : i < 3 ? 1 : step(at(5), i - 3, 4), y = 46 + i * 31, end = i === 6; g.rect(60, y - 14, 300, 28, { c: end ? 'green' : k === 4 && i === 2 ? 'yellow' : 'soft', fill: end ? 0.25 : 0.1, w: 1, o }); r.forEach((s, j) => mid(g, s, col[j], y, { size: 17, o, c: j === 0 ? 'blue' : 'ink' })); });
  if (k === 3) say(g, '47 = 1 · 47 and 13 = 1 · 13', { o: at(3) }); if (k === 4) { ['47 − 3 · 13', '1 − 3 · 0', '0 − 3 · 1'].forEach((s, j) => mid(g, s, col[j] + (j - 1) * 10, 156, { c: 'yellow', size: 15, o: step(at(4), j, 5) })); say(g, '1 · 47 − 3 · 13 = 8', { o: during(at(4), 0.6, 1) }); } if (k === 5) say(g, '235 − 234 = 1', { c: 'green', o: at(5) });
});

const clock = lesson('Dividing on a clock', [
  'Seven hours after 9 it is 4 o’clock. Only the place counts, not how often we went round.',
  'It works backwards too. 5 hours before 3 it is 10. So −2 stands at 10, and a remainder is never negative.',
  'Now walk in steps of 5. After twelve steps we have been everywhere, exactly once.',
  'So one of the steps lands on 1. It is the fifth: $5 \\cdot 5 = 25$, two turns and 1. So on this clock, dividing by 5 is possible: it means times 5.',
  'In steps of 4 we only come to 0, 4 and 8. We never reach 1. So there is no dividing by 4.',
  'And $4 \\cdot 2$ lands at 8, just like $4 \\cdot 5$. So we may not cancel the 4: 2 and 5 are different places. They only agree 3 apart.',
  'Choose the step. If it has a common factor with 12, some places are never reached, and the rest several times.',
], [slide('k', 'step', 1, 11, 9)], (g, at, v) => {
  const k = now(at, 7), M = [200, 128], R = 104, D = (o) => dial(g, M, R, 12, o);
  if (k < 2) { const a = k === 0 ? 9 : 3, s = k === 0 ? 7 : -5, t = at(k) * s; g.line(upto(41).map((i) => at12(M, 78, a + (t * i) / 40, 12)), { c: 'orange', w: 5 }); g.arrow(M, at12(M, 70, a + t, 12), { c: 'yellow', w: 4 }); D({ c: (i) => (i === a ? 'blue' : i === md(a + s, 12) && at(k) >= 1 ? 'yellow' : 'soft') }); say(g, k === 0 ? '9 + 7 = 16, that is 4' : '3 − 5 = −2, that is 10', { o: at(k) }); return; }
  if (k === 5) { D({ c: (i) => (i === 8 ? 'yellow' : i === 2 || i === 5 ? 'blue' : 'soft') }); const t = at(5); [[2, 'blue', 0], [5, 'pink', 1]].forEach(([x, c, j]) => { const f = step(t, j, 2); g.line(upto(61).map((i) => { const s = (i / 60) * f; return at12(M, 80 - j * 18 - s * x * 1.6, 4 * x * s, 12); }), { c, w: 3 }); mid(g, `4 · ${x}`, 200, 116 + j * 24, { c, o: f, size: 16 }); }); say(g, '4 · 2 and 4 · 5 are both at 8', { o: t }); return; }
  const s = k === 4 ? 4 : k === 6 ? Math.round(v.k) : 5, n = k === 3 ? 5 : 12, f = k === 3 ? 5 : at(k) * n, seen = upto(Math.floor(f) + 1).map((i) => (i * s) % 12), g0 = gcd(s, 12);
  upto(n).forEach((i) => g.line([at12(M, R - 14, i * s, 12), at12(M, R - 14, (i + 1) * s, 12)], { c: 'orange', w: 2.5, upto: clamp(f - i) })); D({ c: (i) => (k === 3 && i === 1 ? 'yellow' : seen.includes(i) ? 'blue' : 'soft') });
  if (k === 3) upto(6).slice(1).forEach((i) => { const p = at12(M, R + 21, (i * 5) % 12, 12); mid(g, i, p[0], p[1], { c: 'yellow', size: 13, o: step(at(3), i, 6) }); });
  say(g, k === 2 ? 'all twelve, once each' : k === 3 ? '5 · 5 = 25, that is 1' : `${12 / g0} ${g0 === 12 ? 'place' : 'places'}, ${g0 === 1 ? 'once each' : `${g0} times each`}`, { o: k === 6 ? 1 : at(k) });
});

const grid = lesson('A number and its address', [
  'Divide 8 by 3 and by 5: 2 and 3 are left over. So let 8 live in row 2, column 3.',
  'Now put in all numbers from 0. Each goes one row down and one column right of the last. At the edge we come back in at the other side.',
  'After 15 numbers each room has just one. For if two had the same address, 3 and 5 would both divide their difference, and so 15 would too.',
  'With addresses we can calculate. $8 + 4$: rows $2 + 1$ give 0, columns $3 + 4$ give 2. There lives 12.',
  'Which number lives in a given room? Two numbers help. 10 has the address 1, 0. And 6 has the address 0, 1.',
  'So row 2, column 3 is $2 \\cdot 10 + 3 \\cdot 6 = 38$. Take away two times 15, and it is 8.',
  'Choose other sizes. If they have a common factor, some rooms stay empty.',
], [slide('m', 'rows', 2, 6, 4), slide('n', 'columns', 2, 7, 6)], (g, at, v) => {
  const k = now(at, 7), m = k === 6 ? Math.round(v.m) : 3, n = k === 6 ? Math.round(v.n) : 5, S = k === 6 ? 36 : 52, x0 = 206 - (n * S) / 2, y0 = k === 6 ? 32 : 60, C = (i, j) => [x0 + (j + 0.5) * S, y0 + (i + 0.5) * S], N = m * n, L = (N / gcd(m, n)), f = k === 0 ? 0 : k === 1 ? at(1) * 15 : k === 6 ? at(6) * L : 15;
  upto(m).forEach((i) => mid(g, i, x0 - 16, C(i, 0)[1], { c: 'pink', size: 16 })); upto(n).forEach((j) => mid(g, j, C(0, j)[0], y0 - 14, { c: 'blue', size: 16 }));
  const hot = k === 0 ? [8] : k === 3 ? [8, 4, 12] : k === 4 ? [10, 6] : k === 5 ? [8] : [];
  upto(N).forEach((q) => { const i = Math.floor(q / n), j = q % n, p = C(i, j), who = upto(L).find((x) => x % m === i && x % n === j), o = who === undefined ? 0 : k === 0 ? (who === 8 ? at(0) : 0) : clamp(f - who), h = hot.includes(who) && (k !== 3 || step(at(3), hot.indexOf(who), 3) > 0); g.rect(p[0] - S / 2 + 1, p[1] - S / 2 + 1, S - 2, S - 2, { c: h ? 'yellow' : o > 0 ? 'green' : 'soft', fill: h ? 0.4 : o > 0 ? 0.2 : 0.05, w: 1 }); if (o > 0) mid(g, who, p[0], p[1], { size: k === 6 ? 14 : 19, o }); });
  if (k === 0) say(g, '8 = 2 · 3 + 2 = 1 · 5 + 3', { o: at(0) }); if (k === 1) { const q = Math.min(14, Math.floor(f)), p = C(q % 3, q % 5); g.rect(p[0] - S / 2 + 1, p[1] - S / 2 + 1, S - 2, S - 2, { c: 'yellow', w: 3 }); say(g, `${q}: row ${q % 3}, column ${q % 5}`); } if (k === 2) { const q = Math.min(14, Math.floor(at(2) * 14.99)), p = C(q % 3, q % 5); g.rect(p[0] - S / 2 + 1, p[1] - S / 2 + 1, S - 2, S - 2, { c: 'yellow', w: 3 }); say(g, '15 numbers, 15 rooms, none shared'); } if (k === 3) say(g, 'row 2 + 1 = 0, column 3 + 4 = 2', { o: at(3) }); if (k === 4) { say(g, '10 turns on the row, 6 the column', { o: at(4) }); } if (k === 5) { mid(g, '10 + 10 + 6 + 6 + 6'.split(' + ').slice(0, 1 + Math.floor(at(5) * 4.99)).join(' + '), 200, 238, { size: 16 }); say(g, '38 − 2 · 15 = 8', { o: during(at(5), 0.7, 1) }); } if (k === 6) say(g, L === N ? 'every room taken' : `${N - L} of ${N} rooms stay empty`, { c: L === N ? 'green' : 'red' });
});

const BITS = [['1', 1, 7], ['1', 3, 2], ['0', 6, 4], ['1', 13, 2]];
const powers = lesson('An exponent read from the left', [
  'For $a^{13}$ one could multiply by $a$ twelve times. Squaring is quicker, for it doubles the exponent: 1, 2, 4, 8.',
  '13 in binary is 1101. Uncover it digit by digit from the left: 1, 11, 110, 1101. These are 1, 3, 6 and 13.',
  'A new digit at the end doubles the number, and adds 1 if the digit is 1. With powers: square, and then multiply by $a$ if the digit is 1.',
  'So $7^{13}$ modulo 11. Start with 7. $7 \\cdot 7 = 49$ leaves 5, times 7 leaves 2. Squared 4. Squared 16, leaves 5, times 7 leaves 2.',
  'Take the remainder at every step. Then no number is ever more than twice as long as 11. Without it, $7^{13}$ has 11 digits.',
  'Each binary digit costs one or two multiplications. An exponent of 2,000 digits needs at most 4,000, and not $2^{2000}$.',
  'Choose an exponent. Which ones are the most expensive for their length?',
], [slide('b', 'exponent', 1, 127, 100)], (g, at, v) => {
  const k = now(at, 7);
  if (k === 0) { const n = Math.floor(at(0) * 12.99) + 1; words(g, 'one at a time', 30, 36, { c: 'red', size: 16 }); upto(13).forEach((i) => g.rect(30 + i * 26, 52, 22, 30, { c: 'red', fill: i < n ? 0.45 : 0.05, w: 1 })); words(g, 'squaring', 30, 132, { c: 'green', size: 16 }); const s = Math.min(3, Math.floor(at(0) * 4)); upto(8).forEach((i) => g.rect(30 + i * 26, 148, 22, 30, { c: 'green', fill: i < 2 ** s ? 0.45 : 0.05, w: 1 })); say(g, `exponents: ${n} and ${2 ** s}`); return; }
  if (k === 5) { [[4, '4 digits'], [20, '20 digits'], [2000, '2,000 digits']].forEach(([d, s], i) => { const o = step(at(5), i, 3), y = 60 + i * 66; words(g, s, 30, y, { size: 17, o }); g.arrow([150, y], [200, y], { c: 'soft', w: 2, o }); words(g, `at most ${comma(2 * d)}`, 214, y, { size: 17, c: 'green', o }); words(g, d < 2000 ? `not up to ${comma(2 ** d - 2)}` : 'the other has 603 digits', 214, y + 22, { size: 14, c: 'red', o }); }); return; }
  if (k === 4) { const real = [7, 49, 343, 117649, 13841287201, 96889010407], small = [7, 5, 2, 4, 5, 2]; ['7', '7²', '7³', '7⁶', '7¹²', '7¹³'].forEach((s, i) => { const o = step(at(4), i, 6), y = 32 + i * 37; words(g, s, 30, y, { size: 18, o }); words(g, comma(real[i]), 90, y, { size: 17, c: 'red', o }); g.arrow([240, y], [290, y], { c: 'soft', w: 2, o }); mid(g, small[i], 330, y, { size: 19, c: 'green', bold: true, o }); }); say(g, 'the remainders are enough', { c: 'green', o: at(4) }); return; }
  const b = k === 6 ? Math.round(v.b) : 13, B = b.toString(2), T = B.length, S = Math.min(80, 360 / T), x = (i) => 200 + (i - (T - 1) / 2) * S; let e = 0; const E = [...B].map((d) => (e = 2 * e + +d)), f = at(k) * T;
  [...B].forEach((d, i) => { const o = k === 1 ? 0.25 + 0.75 * clamp(f - i) : 1, y = 52; g.rect(x(i) - S * 0.42, y - 22, S * 0.84, 44, { c: d === '1' ? 'yellow' : 'soft', fill: 0.25, w: 1.5, o }); mid(g, d, x(i), y, { size: 20, o, bold: true }); const q = clamp(f - i); if (k === 1 || k === 6) mid(g, E[i], x(i), 140, { size: 20, c: 'blue', o: q }); if (k === 6 || k === 2) { mid(g, i ? 'square' : 'start', x(i), k === 2 ? 110 : 96, { size: k === 2 ? 15 : 12, c: 'green', o: q }); if (d === '1' && i) mid(g, '· a', x(i), k === 2 ? 136 : 114, { size: 15, c: 'orange', o: q }); } if (k === 2) mid(g, `a${E[i] > 1 ? sup(E[i]) : ''}`, x(i), 190, { size: 22, c: 'blue', o: q }); if (k === 3) { const [, , r] = BITS[i], W = [['7'], ['7² = 49, 5', '5 · 7 = 35, 2'], ['2² = 4'], ['4² = 16, 5', '5 · 7 = 35, 2']][i]; W.forEach((s, j) => mid(g, s, x(i), 104 + j * 26, { size: 13, c: j ? 'orange' : 'green', o: q })); g.node(r, [x(i), 192], { c: 'blue', r: 19, size: 18, o: q }); if (i) link(g, [x(i - 1), 192], [x(i), 192], { r: 21, c: 'soft', o: q }); } });
  if (k === 1) say(g, `${E[Math.max(0, Math.min(3, Math.ceil(f) - 1))]}`); if (k === 2) say(g, '3 squarings, 2 times a', { o: at(2) }); if (k === 3) say(g, '7¹³ leaves 2', { o: at(3) }); if (k === 6) { const ones = [...B].filter((d) => d === '1').length - 1; say(g, `${T - 1} squarings + ${ones} times a = ${T - 1 + ones}`); }
});

const comeBack = lesson('Why powers come back to 1', [
  'Take the numbers 1 to 6, multiply each by 3, and keep the remainder modulo 7.',
  'Each number comes out exactly once. If two were equal, 7 would divide 3 times their difference. It can’t.',
  'So the lower row is the upper one, shuffled. Both have the same product. But the lower one also has six factors 3 in it.',
  '7 doesn’t divide the common product, so we may cancel it. What is left is $3^6$, and that must be 1. This is Fermat’s little theorem.',
  'So the powers of 3 go round in a circle of 6. For $3^{100}$ we drop all full rounds: 100 leaves 4, and $3^4$ leaves 4.',
  'And modulo 15? Take the 8 numbers that share no factor with 15. They too are only shuffled. So here the exponent 8 gives 1: Euler’s theorem.',
  'Modulo 13: choose a number, and follow its powers. How long is the round? It always divides 12.',
], [slide('a', 'number', 1, 12, 5)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 4 || k === 5) { const n = k === 5 ? 15 : 7, a = k === 5 ? 2 : 3, L = upto(n).filter((i) => i && gcd(i, n) === 1), Z = L.length, X = (i) => 200 + (i - (Z - 1) / 2) * (k === 5 ? 45 : 56), t = k === 0 || k === 5 ? at(k) : 1, fade = k === 3 ? 1 - 0.75 * at(3) : 1; words(g, k === 5 ? '· 2' : '· 3', 6, 126, { c: 'orange', size: 15 });
    L.forEach((q, i) => { const j = L.indexOf((q * a) % n), f = step(t, i, Z); g.node(q, [X(i), 60], { c: 'blue', r: 17, size: 17, o: fade }); link(g, [X(i), 60], [X(j), 190], { r: 18, c: k === 1 && i === Math.min(5, Math.floor(at(1) * 6)) ? 'yellow' : 'soft', o: k > 1 && k < 4 ? 0.4 : f }); g.node((q * a) % n, [X(j), 190], { c: 'pink', r: 17, size: 17, o: f * fade }); if (k === 2 || k === 3) mid(g, '3', X(i), 222, { c: 'orange', size: 19, bold: true, o: k === 2 ? step(at(2), i, Z) : 1 }); });
    say(g, k === 0 ? `3 · ${Math.min(6, 1 + Math.floor(at(0) * 6))} leaves ${(3 * Math.min(6, 1 + Math.floor(at(0) * 6))) % 7}` : k === 1 ? 'all six, each once' : k === 2 ? 'the same product, and 3 · 3 · 3 · 3 · 3 · 3' : k === 3 ? '3⁶ = 729 = 104 · 7 + 1' : '2⁸ = 256 = 17 · 15 + 1', { o: k === 0 ? 1 : at(k) }); return; }
  const n = k === 4 ? 7 : 13, a = k === 4 ? 3 : Math.round(v.a), way = [1]; do way.push((way.at(-1) * a) % n); while (way.at(-1) !== 1); const Z = way.length - 1, M = [200, 130], R = 96;
  if (k === 4) { const e = Math.floor(at(4) * 100), f = (at(4) * 100) % 6; upto(6).forEach((i) => { const p = at12(M, R, i, 6); link(g, p, at12(M, R, i + 1, 6), { r: 20, c: 'soft' }); }); upto(6).forEach((i) => g.node(way[i], at12(M, R, i, 6), { c: i === e % 6 ? 'yellow' : 'blue', r: 18, size: 18 })); mid(g, `3${sup(e)}`, 200, 130, { size: 26, bold: true }); say(g, `leaves ${way[e % 6]}`); return; }
  upto(12).forEach((i) => g.node(i + 1, at12(M, R, i, 12), { c: way.includes(i + 1) ? 'blue' : 'soft', r: 14, size: 14 })); upto(Z).forEach((i) => { if (way[i] !== way[i + 1]) { const o = step(at(6), i, Z); link(g, at12(M, R, way[i] - 1, 12), at12(M, R, way[i + 1] - 1, 12), { r: 16, c: 'orange', o }); } }); say(g, `a round of ${Z}, and 12 = ${12 / Z} · ${Z}`);
});

const padlock = (g, x, y, open, c = 'yellow', o = 1) => { g.line(upto(25).map((i) => { const t = Math.PI * (1 - i / 24); return [x + 17 * Math.cos(t), y - 20 - 20 * Math.sin(t) - open * 12]; }), { c, w: 6, o }); g.line([[x - 17, y - 21 - open * 12], [x - 17, y - 8]], { c, w: 6, o }); g.line([[x + 17, y - 21 - open * 12], [x + 17, y - 8 - open * 12]], { c, w: 6, o }); g.rect(x - 28, y - 10, 56, 42, { c, fill: 0.5, w: 2, o }); };
const rsa = lesson('A padlock made of two primes', [
  'Anyone can snap a padlock shut. Only the owner of the key can open it. We want such a lock made of numbers.',
  'The owner takes two primes, 3 and 11. Their product 33 is made public. The number $2 \\cdot 10 = 20$ stays secret.',
  'He makes $e = 3$ public as well. For himself he finds $d = 7$, since $3 \\cdot 7 = 21$ leaves 1 modulo 20.',
  'Somebody wants to send him the number 4. She works out $4^3 = 64$, and that leaves 31 modulo 33. Only 31 travels.',
  'The owner works out $31^7$ modulo 33. That is $4^{21}$, and by Euler $4^{20}$ is 1. So 4 is back.',
  'To find $d$, one needs the 20, and for that the two primes. Multiplying primes is easy. For very long numbers nobody can quickly go back.',
  'Bare numbers are not enough: the same message always looks the same, and codes can be multiplied. So real systems add random digits.',
  'Send any number from 0 to 32. It always comes back.',
], [slide('m', 'message', 0, 32, 7)], (g, at, v) => {
  const k = now(at, 8), card = (s, x, y, c, o = 1, w = 80) => { g.rect(x - w / 2, y - 22, w, 44, { c, fill: 0.25, w: 1.5, o }); mid(g, s, x, y, { size: 19, o }); };
  if (k === 0) { const t = at(0); padlock(g, 110, 130, 1 - during(t, 0.1, 0.35), 'yellow'); padlock(g, 290, 130, during(t, 0.7, 0.95), 'yellow'); mid(g, 'anyone', 110, 196, { size: 16 }); mid(g, 'only the key', 290, 196, { size: 16 }); const x = mix(352, 300, during(t, 0.4, 0.7)); g.circle([x + 16, 142], 9, { c: 'green', w: 4 }); g.line([[x + 7, 142], [x - 12, 142]], { c: 'green', w: 4 }); return; }
  if (k === 1 || k === 2) { const t = at(k), a = k === 1; mid(g, 'secret', 100, 24, { c: 'red', size: 16 }); mid(g, 'public', 300, 24, { c: 'green', size: 16 }); g.line([[200, 14], [200, 250]], { c: 'soft', w: 1.5, dash: true }); card('3', 60, 70, 'red', a ? step(t, 0, 4) : 1, 60); card('11', 140, 70, 'red', a ? step(t, 1, 4) : 1, 60); card('n = 33', 300, 70, 'green', a ? step(t, 2, 4) : 1, 110); card('2 · 10 = 20', 100, 136, 'red', a ? step(t, 3, 4) : 1, 130); if (!a) { card('e = 3', 300, 136, 'green', step(t, 0, 3), 110); card('d = 7', 100, 204, 'red', step(t, 1, 3), 130); say(g, '3 · 7 = 21 = 20 + 1', { o: step(t, 2, 3) }); } return; }
  if (k === 5) { const n = Math.floor(at(5) * 5.99); card('3 · 11', 90, 70, 'blue', 1, 110); g.arrow([155, 58], [245, 58], { c: 'green', w: 4 }); card('33', 310, 70, 'yellow', 1, 110); mid(g, 'easy', 200, 40, { c: 'green', size: 15 }); g.arrow([245, 82], [155, 82], { c: 'red', w: 2, dash: true }); mid(g, 'hard', 200, 100, { c: 'red', size: 15 }); ['two digits: at once', '20 digits: a moment', '100 digits: hours', '250 digits: years of work', '600 digits: nobody knows how'].forEach((s, i) => words(g, s, 90, 144 + i * 26, { size: 15, c: i > 3 ? 'red' : 'ink', o: clamp(n - i) })); return; }
  if (k === 6) { const t = at(6); [['4', '31'], ['4', '31'], ['2', '8'], ['4 · 2 = 8', '31 · 8 leaves 17']].forEach(([a, b], i) => { const o = step(t, i, 4), y = 34 + i * 58; card(a, 90, y, 'blue', o, 110); g.arrow([150, y], [206, y], { c: 'soft', w: 2, o }); card(b, 290, y, i === 3 ? 'red' : 'yellow', o, 160); }); say(g, i6(t), { o: 1, c: 'red' }); return; }
  const m = k === 7 ? Math.round(v.m) : 4, c = (m * m * m) % 33, t = k === 7 ? at(7) : k === 3 ? at(3) * 0.62 : 0.62 + 0.38 * at(4), hop = (a, b) => during(t, a, b); card(m, 50, 90, 'blue', 1, 64); g.arrow([86, 90], [136, 90], { c: 'soft', w: 2, o: hop(0, 0.2) }); mid(g, `${m}³`, 111, 68, { c: 'green', size: 16, o: hop(0, 0.2) }); padlock(g, 170, 92, 1 - hop(0.1, 0.3), 'yellow'); mid(g, c, mix(170, 262, hop(0.32, 0.6)), 101, { size: 20, bold: true, o: hop(0.2, 0.3) }); if (hop(0.62, 0.7) > 0) padlock(g, 262, 92, hop(0.75, 0.9), 'yellow', hop(0.62, 0.7)); g.arrow([296, 90], [328, 90], { c: 'soft', w: 2, o: hop(0.8, 0.95) }); card(m, 362, 90, 'green', hop(0.85, 1), 58);
  words(g, `there: ${m}³ = ${comma(m ** 3)}, leaves ${c}`, 40, 178, { size: 16, o: hop(0, 0.3) }); words(g, `back: ${c}⁷ leaves ${m}`, 40, 210, { size: 16, c: 'green', o: hop(0.8, 1) });
});
const i6 = (t) => (t < 0.5 ? 'the same again: anyone sees it' : 'two codes make a third');

const chainOf = (n, a) => { let u = n - 1, s = 0; while (u % 2 === 0) { u /= 2; s++; } let x = 1; for (let i = 0; i < u; i++) x = (x * a) % n; const L = [x]; for (let i = 0; i < s; i++) L.push((L.at(-1) ** 2) % n); return { u, s, L }; };
const primes = lesson('How to catch a composite number', [
  'Is 91 prime? For very long numbers nobody can try all factors. But Fermat says: if n is prime, $2^{n-1}$ leaves 1.',
  '$2^{90}$ leaves 64 modulo 91. So 91 is not prime, and that is certain, though we have not seen a factor.',
  'The other way it’s not certain. $561 = 3 \\cdot 11 \\cdot 17$ passes with every $a$ that shares no factor with it. For 2, 10 and 16 all divide 560.',
  'So look closer. Which numbers have the square 1? Modulo a prime only 1 and −1, for the prime must divide $x - 1$ or $x + 1$.',
  'Modulo 15 there are four: 1, 4, 11 and 14. For 15 can divide $(4 - 1)(4 + 1)$ without dividing either. Such a root gives a composite away.',
  'So go to $2^{560}$ by squaring: 263, 166, 67, 1. Here 67 has the square 1, but is neither 1 nor −1. We have caught 561.',
  'For any odd composite, at least three of four choices of $a$ give it away. After 10 random choices, less than one in a million gets through.',
  'Choose an odd number and an $a$. What does the row show?',
], [slide('n', 'n', 9, 99, 65, 2), slide('a', 'a', 2, 7, 2)], (g, at, v) => {
  const k = now(at, 8), row = (L, n, y, f, bad) => L.forEach((x, i) => { const Z = L.length, S = Math.min(82, 350 / Z), r = Math.min(21, S * 0.34), X = (j) => 200 + (j - (Z - 1) / 2) * S, o = clamp(f - i); if (i) { link(g, [X(i - 1), y], [X(i), y], { r: r + 1, c: 'soft', o }); mid(g, '²', (X(i - 1) + X(i)) / 2, y - 14, { c: 'soft', size: 18, o }); } g.node(x === n - 1 ? '−1' : x, [X(i), y], { c: i === bad ? 'red' : x === 1 || x === n - 1 ? 'green' : 'blue', r, size: r < 19 ? 14 : 16, o }); });
  if (k < 2) { const L = k === 0 ? [[7, 1], [11, 1], [13, 1], [91, 64]] : [[91, 64]]; if (k === 0) L.forEach(([p, r], i) => { const o = step(at(0), i, 4), y = 40 + i * 52; words(g, `2${sup(p - 1)} modulo ${p}`, 80, y, { size: 19, o }); g.arrow([220, y], [266, y], { c: 'soft', w: 2, o }); words(g, i === 3 ? '?' : r, 284, y, { size: 20, bold: true, c: i === 3 ? 'yellow' : 'green', o }); }); else { const e = Math.floor(at(1) * 90); let x = 1; upto(e).forEach(() => { x = (x * 2) % 91; }); mid(g, `2${sup(e)}`, 200, 90, { size: 34, bold: true }); mid(g, `leaves ${x}`, 200, 150, { size: 24, c: e === 90 ? 'red' : 'blue' }); say(g, 'a prime would end at 1', { o: at(1), c: 'red' }); } return; }
  if (k === 2) { [[3, 2, 280], [11, 10, 56], [17, 16, 35]].forEach(([p, q, f], i) => { const o = step(at(2), i, 3), y = 44 + i * 62; g.node(p, [70, y], { c: 'pink', r: 19, size: 17, o }); words(g, `a${sup(q)} leaves 1`, 108, y - 10, { size: 16, o }); words(g, `560 = ${f} · ${q}`, 108, y + 13, { size: 15, c: 'soft', o }); g.arrow([232, y], [272, y], { c: 'soft', w: 2, o }); words(g, 'a⁵⁶⁰ leaves 1', 284, y, { size: 15, c: 'green', o }); }); say(g, '561 looks like a prime', { c: 'red', o: at(2) }); return; }
  if (k === 3 || k === 4) { const n = k === 3 ? 13 : 15, M = [200, 128], f = at(k) * n; upto(n).forEach((x) => { const y = (x * x) % n, r = y === 1 && x < f; dialNode(g, M, 104, x, n, r ? 'yellow' : 'soft'); }); const x = Math.min(n - 1, Math.floor(f)), y = (x * x) % n; g.arrow(at12(M, 86, x, n), at12(M, 86 - (x === y ? 30 : 0), y, n), { c: y === 1 ? 'yellow' : 'blue', w: 3 }); mid(g, `${x}² = ${x * x}`, 200, 128, { size: 17, c: 'ink' }); say(g, k === 3 ? 'modulo 13: 1 and 12' : 'modulo 15: 1, 4, 11 and 14', { o: during(at(k), 0.8, 1) }); return; }
  if (k === 5) { mid(g, '561', 60, 40, { size: 20, bold: true, c: 'pink' }); row([263, 166, 67, 1], 561, 96, at(5) * 4.5, at(5) > 0.9 ? 2 : -1); mid(g, 'a prime comes to 1 like this:', 200, 164, { size: 15, c: 'soft' }); row([upto(577).find((x) => (x * x) % 577 === 24), 24, 576, 1], 577, 206, at(5) * 4.5, -1); say(g, '67 · 67 = 4,489 = 8 · 561 + 1', { c: 'red', o: during(at(5), 0.85, 1) }); return; }
  if (k === 6) { const n = Math.floor(at(6) * 10); let s = 220; const x0 = 90, y0 = 24; g.rect(x0, y0, s, s, { c: 'soft', fill: 0.1, w: 1.5 }); upto(n).forEach(() => { s /= 2; if (s > 0.8) g.rect(x0, y0, s, s, { c: 'red', fill: 0.25, w: 1 }); }); say(g, n ? `after ${n}: 1 in ${comma(4 ** n)}` : 'all composite numbers'); return; }
  const n = Math.round(v.n), a = Math.round(v.a), { L, u } = chainOf(n, a), one = L.indexOf(1), bad = one > 0 && L[one - 1] !== n - 1 ? one - 1 : L.at(-1) !== 1 ? L.length - 1 : -1; mid(g, `n = ${n}`, 200, 40, { size: 20, bold: true }); mid(g, `first ${a}${sup(u)}, then squares`, 200, 72, { size: 15, c: 'soft' }); row(L, n, 146, at(7) * (L.length + 0.5), bad); say(g, gcd(a, n) > 1 && a < n ? `composite: ${gcd(a, n)} divides both` : bad < 0 ? 'passes this round' : L.at(-1) !== 1 ? 'composite: the end isn’t 1' : 'composite: a strange root of 1', { c: bad < 0 ? 'green' : 'red' });
});
const dialNode = (g, M, R, i, n, c) => g.node(i, at12(M, R, i, n), { c, r: 14, size: 13 });
export default { 30.1: slow, 30.2: mixes, 30.3: clock, 30.4: grid, 30.5: powers, 30.6: comeBack, 30.7: rsa, 30.8: primes };
