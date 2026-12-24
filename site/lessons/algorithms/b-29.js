// Chapter 29: polynomials and the fast Fourier transform.
import { clamp, comma, dp, during, lesson, lg, link, mid, mix, now, plate, slide, step, total, upto, words } from './b-lib.js';

const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });
const unit = (t) => [Math.cos(2 * Math.PI * t), Math.sin(2 * Math.PI * t)];
/** The point at t turns on a circle with middle M and radius R, going anticlockwise. */
const on = (M, R, t) => [M[0] + R * unit(t)[0], M[1] - R * unit(t)[1]];
const SUB = '₀₁₂₃₄₅₆₇₈₉', sub = (n) => String(n).split('').map((d) => SUB[d]).join(''), SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = (n) => String(n).split('').map((d) => SUP[d]).join('');

const twoForms = lesson('A list of numbers, or a few points', [
  'A polynomial such as $5 - 4x + x^2$ is fixed by its coefficients 5, −4 and 1. They tell us where the whole curve runs.',
  'But three points will do as well. Only one curve of this kind passes through all three. So the values say just as much.',
  'Two points are too few: many curves fit. With $n$ coefficients we need $n$ points.',
  'Why bother? Multiplying is easy with values. Where one curve is at 5 and the other at 4, the product is at 20.',
  'The product has a higher degree, so it needs more points: degree 2 and degree 1 make degree 3, and that takes 4 points.',
  'So: find values, multiply point by point, go back to coefficients. The middle is quick. The FFT makes both ends quick.',
  'Move the third point. The curve follows, and there is never any choice.',
], [slide('h', 'third point', 0, 7, 3, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { const B = [[88, 60, '5, −4, 1', 'blue'], [312, 60, '20, −21, 8, −1', 'green'], [88, 190, '5, 2, 1, 2', 'blue'], [312, 190, '20, 6, 2, 2', 'green']]; B.forEach(([x, y, s, c], i) => { const o = [1, step(at(5), 2, 3), step(at(5), 0, 3), step(at(5), 1, 3)][i]; g.rect(x - 74, y - 22, 148, 44, { c, fill: 0.18, w: 1.5, o }); mid(g, s, x, y, { size: 16, o }); }); link(g, [88, 84], [88, 166], { r: 2, c: 'yellow', o: step(at(5), 0, 3) }); link(g, [162, 190], [238, 190], { r: 2, c: 'yellow', o: step(at(5), 1, 3) }); link(g, [312, 166], [312, 84], { r: 2, c: 'yellow', o: step(at(5), 2, 3) }); words(g, 'values', 100, 125, { c: 'yellow' }); mid(g, '× 4, 3, 2, 1', 200, 226, { c: 'pink' }); words(g, 'and back', 322, 125, { c: 'yellow', o: step(at(5), 2, 3) }); mid(g, 'coefficients above, values below', 200, 262, { c: 'soft' }); return; }
  const big = k === 3 || k === 4, X = (x) => 60 + x * 72, Y = (y) => (big ? 226 - y * 9 : 232 - y * 28), curve = (f, a, b, o) => g.line(upto(61).map((i) => { const x = mix(a, b, i / 60); return [X(x), Y(f(x))]; }).filter((p) => p[1] > 6 && p[1] < 252), o), A = (x) => 5 - 4 * x + x * x, B = (x) => 4 - x, h = k === 6 ? mix(5, v.h, at(6)) : 5;
  g.arrow([40, Y(0)], [388, Y(0)], { c: 'soft', w: 1.5 }); g.arrow([60, 250], [60, 12], { c: 'soft', w: 1.5 }); upto(5).slice(1).forEach((x) => mid(g, x, X(x), Y(0) + 13, { c: 'soft', size: 12 }));
  if (k === 0) { curve(A, 0, mix(0.1, 4.2, at(0)), { c: 'blue', w: 3 }); say(g, 'coefficients 5, −4, 1'); }
  if (k === 1 || k === 6) { const q = (x) => { const a2 = (h - 5 + 8) / 8, b1 = (1 - 5 - 4 * a2) / 2; return 5 + b1 * x + a2 * x * x; }; curve(q, 0, 4.2, { c: 'blue', w: 3, o: k === 1 ? during(at(1), 0.5, 1) : 1 }); [[0, 5], [2, 1], [4, h]].forEach((p, i) => g.dot([X(p[0]), Y(p[1])], { c: 'yellow', r: 7, o: k === 1 ? step(at(1), i, 6) : 1 })); say(g, `values 5, 1, ${dp(h)} at 0, 2, 4`); }
  if (k === 2) { const a = mix(-0.6, 2.4, 0.5 - 0.5 * Math.cos(at(2) * Math.PI * 2)); [-0.4, 0.2, 0.9, 1.6].forEach((c) => curve((x) => 5 + ((-4 - 4 * c) / 2) * x + c * x * x, 0, 4.2, { c: 'soft', w: 1.5, o: 0.5 })); curve((x) => 5 + ((-4 - 4 * a) / 2) * x + a * x * x, 0, 4.2, { c: 'blue', w: 3 }); [[0, 5], [2, 1]].forEach((p) => g.dot([X(p[0]), Y(p[1])], { c: 'yellow', r: 7 })); say(g, 'two points leave a choice'); }
  if (big) { curve(A, 0, 4.2, { c: 'blue', w: 3 }); curve(B, 0, 4.2, { c: 'pink', w: 3 }); const pts = [0, 1, 2, 3], C = (x) => A(x) * B(x); if (k === 4) curve(C, 0, 4.2, { c: 'green', w: 3, upto: at(4) }); pts.forEach((x, i) => { const o = k === 3 ? (i ? 0 : at(3)) : 1; if (o <= 0) return; g.line([[X(x), Y(0)], [X(x), Y(C(x))]], { c: 'soft', w: 1, dash: true, o }); g.dot([X(x), Y(A(x))], { c: 'blue', r: 5, o }); g.dot([X(x), Y(B(x))], { c: 'pink', r: 5, o }); g.dot([X(x), Y(C(x))], { c: 'green', r: 7, o }); }); say(g, k === 3 ? 'at 0: 5 · 4 = 20' : '20, 2 · 3 = 6, 1 · 2 = 2, 2 · 1 = 2', { c: 'green', o: at(k) }); }
});

const turning = lesson('Multiplying is turning', [
  'Points in the plane can be multiplied as well. Times $i$ is a quarter turn: 1 goes to $i$.',
  'Once more, and we are at −1. So $i \\cdot i = -1$. Two more quarter turns, and we are back at 1.',
  'In the same way for any points on the circle of radius 1: multiplying them adds their angles. Nothing gets longer.',
  'The point at angle $\\theta$ is written $e^{i\\theta}$. Whoever always moves at right angles to his own arrow goes round in a circle.',
  'Take $n$ equal steps for one full turn. The first point is $\\omega_n$, and after $k$ steps we stand at $\\omega_n^k$. Each of them to the power $n$ is 1.',
  'Half a turn is a factor of −1. So opposite points differ only in sign, and they have the same square.',
  'Choose the number of steps in a turn, and a jump. Which jumps visit every point?',
], [slide('n', 'steps a turn', 3, 16, 8), slide('k', 'jump', 1, 8, 3)], (g, at, v) => {
  const k = now(at, 7), M = [200, 132], R = 92, arrow = (t, o) => g.arrow(M, on(M, R, t), { w: 4, ...o }), name = (s, t, o) => { const p = on(M, R + 20, t); mid(g, s, p[0], p[1], { size: 16, ...o }); };
  g.circle(M, R, { c: 'soft', w: 1.5 });
  if (k < 2) { const t = k === 0 ? 0.25 * at(0) : 0.25 + 0.75 * at(1); ['1', 'i', '−1', '−i'].forEach((s, j) => name(s, j / 4, { c: t >= j / 4 - 0.01 ? 'yellow' : 'soft' })); arrow(t, { c: 'yellow' }); g.circle(M, 34, { c: 'yellow', w: 3, from: 0, to: 0, o: 0 }); g.line(upto(41).map((i) => on(M, 40, (t * i) / 40)), { c: 'orange', w: 3 }); say(g, k === 0 ? 'times i: a quarter turn' : `${dp(t * 4, 0)} quarter turns`); }
  if (k === 2) { const a = 30 / 360, b = 65 / 360; arrow(a, { c: 'blue' }); arrow(b, { c: 'pink' }); arrow(mix(a, a + b, at(2)), { c: 'yellow' }); g.line(upto(31).map((i) => on(M, 46, (a * i) / 30)), { c: 'blue', w: 3 }); g.line(upto(31).map((i) => on(M, 62, a + (b * at(2) * i) / 30)), { c: 'pink', w: 3 }); say(g, `${dp(a * 360, 0)}° + ${dp(b * 360, 0)}° = ${dp((a + b) * 360, 0)}°`); }
  if (k === 3) { const t = at(3) * 0.8, p = on(M, R, t), q = on([0, 0], 52, t + 0.25); arrow(t, { c: 'blue' }); g.arrow(p, [p[0] + q[0], p[1] + q[1]], { c: 'pink', w: 4 }); say(g, 'pink: where it is going', { c: 'pink' }); }
  if (k === 4 || k === 5) { const n = 8; upto(n).forEach((j) => { const o = k === 4 ? step(at(4), j, n) : 1; g.dot(on(M, R, j / n), { c: k === 5 && (j === 1 || j === 5) ? 'yellow' : 'blue', r: 7, o }); const p = on(M, R + 22, j / n); mid(g, j ? `ω${j > 1 ? sup(j) : ''}` : '1', p[0], p[1], { size: 15, o, c: k === 5 && (j === 1 || j === 5) ? 'yellow' : 'ink' }); }); if (k === 5) { g.line([on(M, R, 1 / 8), on(M, R, 5 / 8)], { c: 'yellow', w: 3, upto: during(at(5), 0, 0.5) }); g.dot(on(M, R, 0.25), { c: 'pink', r: 9, o: during(at(5), 0.5, 1) }); say(g, 'both squares: ω²', { c: 'pink', o: during(at(5), 0.5, 1) }); } else say(g, 'eight steps for one turn', { o: at(4) }); }
  if (k === 6) { const n = Math.round(v.n), j = Math.round(v.k), way = [0]; do way.push((way.at(-1) + j) % n); while (way.at(-1)); const T = at(6) * (way.length - 1); way.slice(1).forEach((q, i) => g.line([on(M, R, way[i] / n), on(M, R, q / n)], { c: 'yellow', w: 2.5, upto: clamp(T - i) })); upto(n).forEach((q) => g.dot(on(M, R, q / n), { c: way.includes(q) ? 'yellow' : 'soft', r: 6 })); say(g, `${way.length - 1} of ${n} points`); }
});

const cancel = lesson('Arrows that add up to nothing', [
  'Eight arrows of length 1, spread evenly. Lay them end to end. We come back to where we began: the sum is 0.',
  'Why? Turn the whole star by one step. The same arrows as before, only in other places. So the sum is the same.',
  'But the sum must have turned as well. Only 0 stays put when it is turned. So the sum is 0.',
  'Take two steps at a time. Then only four of the points are hit, each twice. They are evenly spread too, and cancel.',
  'One case is different: jumps of 8 steps, or 16. Then every arrow is 1, and the eight of them add up to 8.',
  'So this sum answers a question: is the jump a whole number of turns? Then it is $n$. If not, it is 0. The way back will rest on this.',
  'Twelve arrows, end to end. Choose the jump, and watch when the path closes.',
], [slide('j', 'jump', 0, 13, 5)], (g, at, v) => {
  const k = now(at, 7), n = k === 6 ? 12 : 8, jump = k < 3 || k === 5 ? 1 : k === 3 ? 2 : k === 4 ? 8 : Math.round(v.j), M = [96, 126], R = 70;
  if (k === 5) { ['1', '2', '7', '8', '9', '16'].forEach((s, i) => { const o = step(at(5), i, 6), z = Number(s) % 8 === 0; words(g, `jump ${s}`, 90, 30 + i * 36, { size: 16, o }); g.arrow([170, 30 + i * 36], [220, 30 + i * 36], { c: 'soft', w: 2, o }); words(g, z ? 'sum 8' : 'sum 0', 240, 30 + i * 36, { size: 16, bold: z, c: z ? 'green' : 'soft', o }); }); say(g, 'n for whole turns, else 0', { o: at(5) }); return; }
  const spin = k === 1 ? at(1) / n : 0; g.circle(M, R, { c: 'soft', w: 1 }); upto(n).forEach((j) => g.arrow(M, on(M, R, (j * jump) / n + spin), { c: j === 0 ? 'yellow' : 'blue', w: j === 0 ? 4 : 2.5 }));
  const unitLen = jump % n === 0 ? 14 : 116 * Math.abs(Math.sin((Math.PI * jump) / n)), tt = k === 0 || k === 3 || k === 4 || k === 6 ? at(k) * n : n; let p = jump % n === 0 ? [214, 126] : [0, 0]; const pts = [p]; upto(n).forEach((j) => { const u = unit((j * jump) / n + spin); p = [p[0] + u[0] * unitLen, p[1] - u[1] * unitLen]; pts.push(p); });
  if (jump % n) { const c = [total(pts.slice(0, n).map((q) => q[0])) / n, total(pts.slice(0, n).map((q) => q[1])) / n]; pts.forEach((q, i) => { pts[i] = [q[0] - c[0] + 296, q[1] - c[1] + 126]; }); }
  if (k !== 2) upto(n).forEach((j) => { const f = clamp(tt - j); if (f > 0) g.arrow(pts[j], [mix(pts[j][0], pts[j + 1][0], f), mix(pts[j][1], pts[j + 1][1], f)], { c: j === 0 ? 'yellow' : 'blue', w: 2.5 }); }); else { const a = at(2); g.arrow([296, 126], on([296, 126], 60 * (1 - during(a, 0.6, 1)) + 0.01, 0.1), { c: 'pink', w: 4, o: 1 - during(a, 0.8, 1) }); g.arrow([296, 126], on([296, 126], 60 * (1 - during(a, 0.6, 1)) + 0.01, 0.1 + 0.125 * during(a, 0, 0.5)), { c: 'orange', w: 4, o: 1 - during(a, 0.8, 1) }); g.dot([296, 126], { c: 'yellow', r: 7 }); }
  if (k !== 2 && jump % n) g.dot(pts[0], { c: 'yellow', r: 6 }); say(g, k === 1 ? 'the same arrows, the same sum' : k === 2 ? 'turned and yet the same: 0' : jump % n === 0 ? `sum ${n}` : 'sum 0', { o: at(k) });
});

const wing = lesson('One product, two results', [
  'We need a polynomial’s values at eight points on the circle. Sort its coefficients: even places in $E$, odd places in $O$.',
  'Then $A(x) = E(x^2) + x \\cdot O(x^2)$. And opposite points $x$ and $-x$ have the same square. So $E$ and $O$ are needed only once for both.',
  'Work out $T = x \\cdot O$ once. Then $E + T$ is the value at $x$, and $E - T$ the value at $-x$. Two results for one product.',
  'Try it with 1, 2, 3, 4. Even: 1 and 3. Odd: 2 and 4. For two numbers $a$, $b$ the values are $a + b$ and $a - b$.',
  'Then join them. At 1 and −1: $4 \\pm 6$. At $i$ and $-i$: $-2 \\pm i \\cdot (-2)$. Four values, and the only factors were 1 and $i$.',
  'Is it always right? One coefficient is its own value. And if both halves are right, so are the joined values. That is all of it.',
  'Turn $x$ round the circle. Sum and difference always lie on opposite sides of $E$.',
], [slide('t', 'angle', 0, 180, 40, 5, (x) => `${dp(x, 0)}°`)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 2) { upto(8).forEach((i) => { const t = k === 0 ? at(0) : 1, odd = i % 2, x = mix(60 + i * 40, (odd ? 236 : 46) + ((i - odd) / 2) * 40, t), y = mix(40, 116, t); g.rect(x - 18, y - 16, 36, 32, { c: odd ? 'pink' : 'blue', fill: 0.3, w: 1.5 }); mid(g, `a${sub(i)}`, x, y, { size: 16 }); }); mid(g, 'E: even places', 106, 156, { c: 'blue', size: 15, o: k === 0 ? at(0) : 1 }); mid(g, 'O: odd places', 296, 156, { c: 'pink', size: 15, o: k === 0 ? at(0) : 1 }); if (k === 1) { mid(g, 'A(x) = E(x²) + x · O(x²)', 200, 206, { size: 18, o: step(at(1), 0, 2) }); mid(g, 'A(−x) = E(x²) − x · O(x²)', 200, 240, { size: 18, c: 'yellow', o: step(at(1), 1, 2) }); } return; }
  if (k === 2 || k === 5) { const o = k === 2 ? (i) => step(at(2), i, 4) : () => 1; g.node('E', [80, 70], { c: 'blue', r: 20, size: 16 }); g.node('O', [80, 200], { c: 'pink', r: 20, size: 16 }); g.node('· x', [170, 200], { c: 'orange', r: 18, size: 14, o: o(0) }); link(g, [80, 200], [170, 200], { r: 21, c: 'pink', o: o(0) }); link(g, [80, 70], [310, 70], { r: 22, c: 'blue', o: o(1) }); link(g, [170, 200], [310, 70], { r: 22, c: 'green', o: o(1), w: 3 }); link(g, [80, 70], [310, 200], { r: 22, c: 'blue', o: o(2) }); link(g, [170, 200], [310, 200], { r: 22, c: 'red', o: o(2), w: 3 }); g.node('+', [310, 70], { c: 'green', r: 18, size: 18, o: o(1) }); g.node('−', [310, 200], { c: 'red', r: 18, size: 18, o: o(2) }); mid(g, 'E + T', 362, 70, { size: 17, c: 'green', o: o(1) }); mid(g, 'E − T', 362, 200, { size: 17, c: 'red', o: o(2) }); if (k === 2) say(g, 'one product, used twice', { o: at(2) }); else say(g, 'halves right, so the whole is right', { c: 'green', o: at(5) }); return; }
  if (k === 3 || k === 4) { const rows = [[['1', '2', '3', '4'], 40], [['1', '3', '2', '4'], 96], [['4', '−2', '6', '−2'], 152], [['10', '−2 − 2i', '−2', '−2 + 2i'], 222]]; rows.forEach(([r, y], i) => { const o = k === 3 ? (i < 3 ? step(at(3), i, 3) : 0) : i < 3 ? 1 : at(4); r.forEach((s, j) => { const x = 52 + j * 99; g.rect(x - 42, y - 18, 84, 36, { c: i === 3 ? 'yellow' : i === 0 ? 'soft' : j < 2 ? 'blue' : 'pink', fill: 0.22, w: 1.5, o }); mid(g, s, x, y, { size: 16, o }); }); }); if (k === 4) { [[0, 0], [2, 0], [0, 2], [2, 2]].forEach(([a, b]) => link(g, [52 + a * 99, 172], [52 + b * 99, 202], { r: 0, c: 'green', o: at(4) })); [[1, 1], [3, 1], [1, 3], [3, 3]].forEach(([a, b]) => link(g, [52 + a * 99, 172], [52 + b * 99, 202], { r: 0, c: 'orange', o: at(4) })); ['1', 'i', '−1', '−i'].forEach((s, j) => mid(g, `at ${s}`, 52 + j * 99, 254, { c: 'yellow', o: at(4) })); } return; }
  const S = 34, Q = (z) => [200 + z[0] * S, 130 - z[1] * S], E = [1, 0.8], O = [1.7, 0.9], a = (mix(0, v.t, at(6)) * Math.PI) / 180, T = [O[0] * Math.cos(a) - O[1] * Math.sin(a), O[0] * Math.sin(a) + O[1] * Math.cos(a)], P = [E[0] + T[0], E[1] + T[1]], N = [E[0] - T[0], E[1] - T[1]]; g.line([[50, 130], [350, 130]], { c: 'soft', w: 1 }); g.line([[200, 10], [200, 250]], { c: 'soft', w: 1 }); g.arrow(Q([0, 0]), Q(E), { c: 'blue', w: 4 }); g.arrow(Q(E), Q(P), { c: 'green', w: 4 }); g.arrow(Q(E), Q(N), { c: 'red', w: 4 }); g.dot(Q(P), { c: 'green', r: 6 }); g.dot(Q(N), { c: 'red', r: 6 }); say(g, 'blue: E, green: + x · O, red: − x · O', { size: 15 });
});

const BR = [0, 4, 2, 6, 1, 5, 3, 7], bin3 = (n) => n.toString(2).padStart(3, '0');
const passes = lesson('Three passes for eight numbers', [
  'Eight coefficients are split into even and odd places, then each half again, until each stands alone.',
  'In the bottom row the order is 0, 4, 2, 6, 1, 5, 3, 7. Write the numbers in binary and read them backwards: 000, 001, 010, 011 …',
  'So put them into this order at once. Then no splitting is needed, only joining. First join neighbours.',
  'Then join places at distance 2, and then at distance 4. After three passes we are finished.',
  'Each pass joins 4 pairs, with one product each: $3 \\cdot 4 = 12$ products. Straight from the definition there would be 64.',
  'The two results go where the two inputs were. So no new lists are needed, and memory is read in order.',
  'For $n$ numbers there are $\\lg n$ passes. How much does that save?',
], [slide('k', 'lg n', 3, 20, 10)], (g, at, v) => {
  const k = now(at, 7), X = (i) => 34 + i * 47.5;
  if (k === 6) { const e = Math.round(mix(3, v.k, at(6))), n = 2 ** e, a = n * n, b = (n / 2) * e; words(g, `n = ${comma(n)}`, 40, 34, { size: 17, bold: true }); [['by the definition', a, 'red'], ['by passes', b, 'green']].forEach(([s, x, c], i) => { words(g, `${s}: ${comma(x)}`, 40, 84 + i * 76, { c, size: 16 }); g.rect(40, 98 + i * 76, Math.max(2, (lg(x) / 40) * 320), 26, { c, fill: 0.5, w: 1.5 }); }); words(g, 'lengths on a logarithmic scale', 40, 222, { size: 14, c: 'soft' }); say(g, `${comma(a / b)} times as many`); return; }
  if (k < 2) { const L = [[0, 1, 2, 3, 4, 5, 6, 7], [0, 2, 4, 6, 1, 3, 5, 7], BR, BR]; upto(8).forEach((n) => { const s = k === 0 ? at(0) * 2 : 2, a = Math.min(1, Math.floor(s)), f = clamp((s - a) * 1.4), i = mix(L[a].indexOf(n), L[a + 1].indexOf(n), f), y = 40 + (a + f) * 62; L.slice(0, a + 1).forEach((row, q) => { if (q < 3) g.node(n, [X(row.indexOf(n)), 40 + q * 62], { c: n % 2 ? 'pink' : 'blue', r: 13, size: 13, o: 0.35 }); }); g.node(n, [X(i), y], { c: n % 2 ? 'pink' : 'blue', r: 16, size: 15 }); if (k === 1) { const o = step(at(1), BR.indexOf(n), 8); mid(g, bin3(n), X(BR.indexOf(n)), 198, { size: 14, o }); mid(g, bin3(BR.indexOf(n)), X(BR.indexOf(n)), 232, { size: 14, c: 'yellow', o }); } }); if (k === 1) say(g, 'white read backwards gives yellow: 0, 1, 2 …', { size: 15, o: at(1) }); return; }
  const y = [40, 100, 160, 220], done = k === 2 ? at(2) : k === 3 ? 1 + 2 * at(3) : 3; upto(3).forEach((p) => { const d = 2 ** p, f = clamp(done - p); if (f > 0) upto(8).forEach((i) => { const j = i ^ d; g.line([[X(i), y[p] + 14], [X(i), y[p + 1] - 14]], { c: 'blue', w: 2, upto: f }); g.line([[X(i), y[p] + 14], [X(j), y[p + 1] - 14]], { c: i & d ? 'green' : 'orange', w: 2, upto: f }); }); });
  upto(4).forEach((p) => upto(8).forEach((i) => { const o = clamp(done - p + 1); g.node(p === 0 ? `${BR[i]}` : p === 3 ? `y${sub(i)}` : '', [X(i), y[p]], { c: p === 3 ? 'yellow' : p === 0 ? (BR[i] % 2 ? 'pink' : 'blue') : 'soft', r: 14, size: 14, o }); })); if (k === 5) { const f = at(5) * 3, q = Math.min(2, Math.floor(f)); [1, 1 + 2 ** q].forEach((i) => g.rect(X(i) - 19, y[0] - 19, 38, 218, { c: 'yellow', fill: 0.08, w: 2 })); say(g, `pass ${q + 1}: places 1 and ${1 + 2 ** q}, results in the same places`, { size: 15 }); } if (k === 4) say(g, '3 passes · 4 products = 12', { o: at(4) }); if (k === 2) say(g, 'distance 1', { o: at(2) }); if (k === 3) say(g, done < 2 ? 'distance 2' : 'distance 4');
});

const back = lesson('Turn back, and one stays', [
  'Now we know the values at eight points and want the coefficients. Look for one of them, say $a_3$.',
  'In the values, the term $a_3x^3$ is an arrow that turns by three steps from point to point.',
  'So turn each value back: $y_1$ by 3 steps, $y_2$ by 6, and so on. Now the arrows of $a_3$ all point the same way. Their sum is $8 a_3$.',
  'And the other terms? $a_5$ turned by five steps, and still turns by two. These arrows go evenly round and cancel.',
  'So add up the values, each turned back, and divide by 8. Only $a_3$ is left. It is the same machine, running the other way.',
  'If you forget to turn back and run it forwards twice, the list comes out in reverse: $a_0, a_7, a_6, \\dots, a_1$.',
  'Ask for one coefficient, and look at the arrows of a term. When do they add up?',
], [slide('j', 'ask for a', 0, 7, 3), slide('m', 'term a', 0, 7, 5)], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { const a = ['a₀', 'a₁', 'a₂', 'a₃', 'a₄', 'a₅', 'a₆', 'a₇'], X = (i) => 40 + i * 46; a.forEach((s, i) => { g.rect(X(i) - 20, 50, 40, 34, { c: 'blue', fill: 0.25, w: 1.5 }); mid(g, s, X(i), 67, { size: 16 }); const j = (8 - i) % 8, t = at(5), x = mix(X(i), X(j), t); g.rect(x - 20, 160, 40, 34, { c: 'yellow', fill: 0.25, w: 1.5 }); mid(g, s, x, 177, { size: 16, o: t > 0.2 && t < 0.8 ? 0.3 : 1 }); }); say(g, 'place 0 stays, the rest is reversed', { o: at(5) }); return; }
  const j = k === 6 ? Math.round(v.j) : 3, m = k === 6 ? Math.round(v.m) : k === 3 || k === 4 ? 5 : 3, undone = k < 2 ? 0 : k === 2 ? at(2) : k === 3 ? at(3) : 1, rate = m - j * undone, X = (i) => 38 + i * 46, row = (y, mm, rr, c, o = 1) => upto(8).forEach((i) => { const M = [X(i), y]; g.circle(M, 19, { c: 'soft', w: 1, o }); g.arrow(M, on(M, 18, (i * rr) / 8), { c, w: 3.5, o: o * (k === 1 ? step(at(1), i, 8) : 1) }); });
  upto(8).forEach((i) => mid(g, `y${sub(i)}`, X(i), 20, { c: 'soft', size: 14, o: k === 0 ? step(at(0), i, 8) : 1 }));
  if (k === 0) { upto(8).forEach((i) => g.rect(X(i) - 19, 40, 38, 34, { c: 'blue', fill: 0.25, w: 1.5, o: step(at(0), i, 8) })); say(g, 'a₃ = ?', { o: at(0) }); return; }
  if (k === 4) { row(60, 3, 0, 'green'); words(g, 'a₃', 6, 34, { c: 'green', size: 13 }); row(116, 5, 2, 'blue'); words(g, 'a₅', 6, 90, { c: 'blue', size: 13 }); mid(g, '8 a₃', 130, 190, { size: 22, bold: true, c: 'green', o: at(4) }); mid(g, '+ 0', 220, 190, { size: 22, bold: true, c: 'blue', o: at(4) }); say(g, 'divide by 8: a₃', { o: at(4) }); return; }
  row(60, m, rate, m === j ? 'green' : 'blue'); const L = 30; let p = [0, 0]; const pts = [p]; upto(8).forEach((i) => { const u = unit((i * rate) / 8); p = [p[0] + u[0] * L, p[1] - u[1] * L]; pts.push(p); }); const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], Z = pts.map((q) => [q[0] - c[0] + 200, q[1] - c[1] + 172]); if (k > 1) upto(8).forEach((i) => g.arrow(Z[i], Z[i + 1], { c: m === j ? 'green' : 'blue', w: 3, o: k === 6 ? step(at(6), i, 8) : 1 })); if (k > 1) g.dot(Z[0], { c: 'yellow', r: 6 });
  say(g, k === 1 ? 'the arrows of a₃: three steps each time' : k === 2 ? 'turned back, laid end to end' : k === 3 ? 'the arrows of a₅ go round: sum 0' : m === j ? `the term a${sub(m)} adds up: 8` : `the term a${sub(m)} cancels`, { o: k === 6 ? 1 : at(k), c: k === 6 ? (m === j ? 'green' : 'blue') : 'yellow' });
});

const counts = lesson('What a product of lists counts', [
  'Two dice. Write each as $x + x^2 + \\dots + x^6$ and multiply. Each square of this table is one pair of throws.',
  'When powers are multiplied, the exponents add. So all pairs with the sum 7 land on $x^7$. Its coefficient counts them: 6.',
  'So a product of polynomials counts, for all sums at once, how many pairs make that sum. That is called convolution.',
  'Long multiplication is the same. $23 \\cdot 41$: the digits give 3, 14, 8. Carry the 1, and it says 943.',
  'Take care with the length. With 8 points $x^8$ is 1 at each of them. So the coefficient of $x^8$ is added to that of 1.',
  'So fill both lists with zeros first, until the whole product has room. Then nothing comes round.',
  'A product with places 0 to 9. Change the length. Which places are spoiled?',
], [slide('m', 'length', 5, 12, 8)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 3) { const S = 32, x0 = 60, y0 = 38, sum = k === 0 ? 0 : k === 1 ? 7 : 2 + Math.floor(at(2) * 10.99); upto(6).forEach((i) => { mid(g, i + 1, x0 + (i + 0.5) * S, y0 - 14, { c: 'pink', size: 15 }); mid(g, i + 1, x0 - 14, y0 + (i + 0.5) * S, { c: 'blue', size: 15 }); }); upto(36).forEach((q) => { const i = Math.floor(q / 6), j = q % 6, s = i + j + 2, hot = s === sum; g.rect(x0 + j * S + 1, y0 + i * S + 1, S - 2, S - 2, { c: hot ? 'yellow' : 'soft', fill: hot ? 0.5 * (k === 1 ? at(1) : 1) : 0.08, w: 1, o: k === 0 ? step(at(0), i + j, 11) : 1 }); mid(g, s, x0 + (j + 0.5) * S, y0 + (i + 0.5) * S, { size: 14, c: hot ? 'ink' : 'soft', o: k === 0 ? step(at(0), i + j, 11) : 1 }); }); if (sum) { const w = 6 - Math.abs(sum - 7); mid(g, `x${sup(sum)}`, 320, 100, { size: 24, c: 'yellow' }); mid(g, `${w} ${w === 1 ? 'pair' : 'pairs'}`, 320, 140, { size: 18, o: k === 1 ? at(1) : 1 }); } return; }
  if (k === 3) { [['3 + 2x', 'times', '1 + 4x'], ['3', '14', '8'], ['3', '4', '9']].forEach((r, i) => { const o = step(at(3), i, 3), y = 52 + i * 78; r.forEach((s, j) => { const x = 300 - j * 100; if (i === 0) { mid(g, ['3 + 2x', '·', '1 + 4x'][2 - j] ?? s, x, y, { size: 19, c: ['blue', 'soft', 'pink'][2 - j], o }); return; } g.rect(x - 32, y - 22, 64, 44, { c: i === 1 ? 'orange' : 'green', fill: 0.22, w: 1.5, o }); mid(g, s, x, y, { size: 19, o }); }); }); mid(g, 'tens: 14, so write 4 and carry 1', 200, 169, { c: 'soft', size: 13, o: step(at(3), 2, 3) }); say(g, '23 · 41 = 943', { c: 'green', o: during(at(3), 0.7, 1) }); return; }
  const n = 10, m = k === 6 ? Math.round(v.m) : k === 5 ? 12 : 8, X = (i) => 34 + i * 30, t = k === 4 ? at(4) : k === 6 ? at(6) : 0; words(g, 'places of the product', 20, 24, { c: 'soft', size: 14 }); words(g, `room for ${m}`, 20, 118, { c: 'soft', size: 14 });
  upto(m).forEach((i) => { const hit = i + m < n; g.rect(X(i) - 14, 136, 28, 58, { c: hit ? 'red' : i < n ? 'green' : 'soft', fill: hit ? 0.35 * Math.max(t, 0.1) : 0.12, w: 1.5, o: k === 5 ? step(at(5), i, m) : 1 }); mid(g, i, X(i), 208, { c: 'soft', size: 13, o: k === 5 ? step(at(5), i, m) : 1 }); });
  upto(n).forEach((i) => { const j = i % m, over = i >= m, f = k === 5 ? at(5) : t, y = mix(54, over ? 179 : 151, f), x = mix(X(i), X(j), f); g.node(i, [x, y], { c: over ? 'red' : 'blue', r: over ? 11 : 12, size: 12 }); });
  say(g, m >= n ? 'all right' : `${n - m} ${n - m === 1 ? 'place' : 'places'} spoiled`, { c: m >= n ? 'green' : 'red', o: k === 6 ? 1 : at(k) });
});
export default { 29.1: twoForms, 29.2: turning, 29.3: cancel, 29.4: wing, 29.5: passes, 29.6: back, 29.7: counts };
