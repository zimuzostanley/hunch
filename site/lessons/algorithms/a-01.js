// Chapters 1 and 2: what an algorithm is, invariants, Euclid, growth, insertion sort, merging.
import { bow, clamp, code, comma, dp, during, film, gone, lg, mark, mid, mix, right, row, slide, stage, step, total, upto, words } from './a-kit.js';

const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const MAXCODE = ['best = A[1]', 'for i = 2 to n:', '    if A[i] > best:', '        best = A[i]', 'return best'];
const BINCODE = ['while lo <= hi:', '    mid = floor((lo + hi) / 2)'];

export default {
  1.1: film('A promise the loop keeps', [
    'This loop looks for the largest number. One test run gives 11, which is right. That says nothing about any other array.',
    ['So make a promise instead: at the top of each pass, best is the largest of the green part, everything before $i$.', 3],
    'It’s true at the start. The green part is one number, and best is that number.',
    ['One pass keeps it true. The yellow number joins the green part, and best becomes the larger of the two. This works whatever the numbers are.', 5],
    'The loop stops when $i$ has gone past the end. The promise still holds, and now the green part is the whole array.',
    'Start, step, stop. The first two are a proof by induction. The third is why this promise was worth keeping.',
    'Move $i$ and change the first number. Can you ever catch the promise broken?',
  ], [slide('i', '$i$', 2, 8, 4), slide('a', '$A[1]$', 1, 12, 4)], (g, at, v) => {
    const end = at(6), A = [end ? v.a : 4, 9, 3, 11, 7, 2, 8], n = 7, i = end ? v.i : at(4) > 0 ? 8 : at(3) > 0 ? 2 + stage(at(3), 4) : 2, x0 = 24, w = 44, best = Math.max(...A.slice(0, i - 1)), p = Math.max(at(1), end);
    code(g, MAXCODE, 26, 26, { on: end || at(4) >= 1 ? -1 : at(4) > 0 ? 4 : at(3) > 0 ? 2 : at(2) > 0 ? 0 : -1, o: 0.4 + 0.6 * at(0) });
    row(g, A, x0, 142, { w, t: 40, size: 17, look: (k) => ({ c: k < i - 1 && p > 0 ? 'green' : k === i - 1 && p > 0 ? 'yellow' : 'soft', fill: k < i - 1 ? 0.1 + 0.3 * p : 0.15 }) });
    A.forEach((_, k) => mid(g, k + 1, x0 + w * k + w / 2, 202, { c: 'soft', size: 12 }));
    if (p > 0) { mark(g, x0 + w * (i - 1) + w / 2, 212, i <= n ? 'i' : 'i = 8', { up: true, o: p }); g.rect(x0, 134, w * (i - 1), 56, { c: 'green', w: 2, fill: 0, o: p }); }
    words(g, `best = ${p > 0 ? best : 11}`, 262, 26, { size: 17, bold: true, c: 'green', o: Math.max(at(1), at(0) * 0.6) });
    words(g, end || at(4) > 0 ? (i > n ? 'largest of all 7' : `largest of A[1..${i - 1}]`) : at(3) > 0 ? `largest of A[1..${i - 1}]` : 'largest of A[1..1]', 262, 50, { c: 'green', o: Math.max(at(2), end) });
    const s = at(5) * (1 - end); ['start', 'step', 'stop'].forEach((t, k) => mid(g, t, 90 + k * 110, 264, { size: 17, bold: true, c: k < 2 ? 'blue' : 'pink', o: s * during(at(5), k / 4, k / 4 + 0.3) })); if (s > 0) { g.line([[56, 278], [236, 278]], { c: 'blue', w: 2, upto: at(5), o: s }); mid(g, 'induction', 146, 290, { size: 12, c: 'blue', o: s }); }
    if (end) mid(g, i > n ? 'The green part is everything: best is the answer.' : `Still to be read: ${n - i + 1}.`, 200, 262, { size: 15, o: end });
    else if (at(0) > 0 && at(1) === 0) mid(g, 'one test: 1 array out of infinitely many', 200, 240, { c: 'red', o: at(0) });
  }),
  1.2: film('Two rods and a common measure', [
    'Two rods, 30 and 21 units long. Which is the longest stick that measures both exactly?',
    ['Any stick that fits both also fits what is left when you lay the short rod along the long one. Here that is 9.', 3],
    'And back again: whatever fits 9 and 21 fits 30. So the two pairs have exactly the same common measures.',
    ['Repeat with 21 and 9. Two 9s fit, and 3 is left. Now 9 and 3: three 3s fit, and nothing is left. The stick is 3.', 6],
    'It must stop: the remainder is a whole number, and it’s smaller every time. That is the first known proof that an algorithm ends.',
    'It stops soon. A remainder is less than half of the number it came from, so every second step halves the numbers at least.',
    'Subtracting one rod at a time gives the same answer, but may take far longer. Compare the two counts.',
  ], [slide('a', 'long rod', 2, 200, 199), slide('b', 'short rod', 1, 100, 34)], (g, at, v) => {
    const end = at(6);
    if (!end) {
      const S = 11, x0 = 34, Y = [34, 100, 166, 232], pairs = [[30, 21], [21, 9], [9, 3]];
      pairs.forEach(([a, b], k) => { const o = k === 0 ? at(0) : k === 1 ? Math.max(at(2), 0) : during(at(3), 0.35, 0.55), cut = k === 0 ? at(1) : k === 1 ? during(at(3), 0, 0.35) : during(at(3), 0.55, 1), y = Y[k], q = Math.floor(a / b), rem = a % b; if (o <= 0) return;
        g.rect(x0, y, a * S * o, 20, { c: 'blue', w: 1.5, fill: 0.35 }); words(g, a, x0 + a * S + 8, y + 10, { c: 'blue', size: 14, bold: true, o });
        const base = k === 0 ? at(0) : 1; for (let j = 0; j < q; j++) { const t = j === 0 ? 1 : step(cut, j, q); g.rect(x0 + j * b * S, y + 24, b * S * base, 16, { c: 'yellow', w: 1.5, fill: 0.35, o: o * t }); } if (cut === 0) words(g, b, x0 + b * S + 8, y + 32, { c: 'yellow', size: 14, bold: true, o });
        if (rem) { g.rect(x0 + q * b * S, y + 24, rem * S, 16, { c: 'red', w: 2, fill: 0.5, o: o * cut }); words(g, rem, x0 + a * S + 8, y + 32, { c: 'red', size: 14, bold: true, o: o * cut }); } else words(g, 'nothing left', x0 + a * S + 40, y + 32, { c: 'green', o: o * cut }); });
      const f = at(3); if (f > 0) { const t = during(f, 0.8, 1); for (let j = 0; j < 10; j++) g.rect(x0 + j * 3 * S, 34, 3 * S, 20, { c: 'green', w: 1.5, fill: 0.1, o: t }); mid(g, 'gcd(30, 21) = 3', 310, 164, { c: 'green', size: 17, bold: true, o: t }); }
      const d = at(4); if (d > 0) ['30', '21', '9', '3', '0'].forEach((s, k) => mid(g, s, 60 + k * 70, 256, { size: 18, bold: true, c: k > 1 ? 'red' : 'ink', o: step(d, k, 5) })); if (d > 0) upto(4).forEach((k) => mid(g, '>', 95 + k * 70, 256, { c: 'soft', o: step(d, k + 1, 5) }));
      const h = at(5); if (h > 0) { bow(g, [60, 268], [200, 268], 12, { c: 'pink', w: 2, upto: h }); bow(g, [130, 244], [270, 244], -12, { c: 'pink', w: 2, upto: h }); mid(g, '÷ 2 or more', 130, 290, { c: 'pink', size: 12, o: h }); }
      return;
    }
    let a = v.a, b = Math.min(v.b, v.a), subs = 0; const rows = []; while (b) { rows.push([a, b, Math.floor(a / b), a % b]); subs += Math.floor(a / b); [a, b] = [b, a % b]; }
    mid(g, `gcd(${v.a}, ${Math.min(v.b, v.a)}) = ${a}`, 200, 22, { size: 18, bold: true, c: 'green' }); const top = Math.max(v.a, 1);
    rows.slice(0, 11).forEach(([p, q, , r], k) => { const y = 46 + k * 17; g.rect(60, y, (300 * p) / top, 12, { c: 'blue', w: 0, fill: 0.7 }); g.rect(60, y + 6, (300 * q) / top, 6, { c: 'yellow', w: 0, fill: 1 }); void r; right(g, p, 54, y + 7, { size: 12, c: 'soft' }); });
    mid(g, `with remainders: ${rows.length} step${rows.length > 1 ? 's' : ''}`, 110, 262, { c: 'yellow', size: 15, bold: true }); mid(g, `one rod at a time: ${subs}`, 300, 262, { c: 'red', size: 15, bold: true }); mid(g, 'Try 200 and 1, then 144 and 89.', 200, 286, { c: 'soft', size: 12 });
  }),
  1.3: film('What the shape of growth buys', [
    'A machine does a billion steps a second. Four programs solve the same problem, and take $\\lg n$, $n$, $n^2$ and $2^n$ steps.',
    'With 10 items, all four finish before you can blink.',
    ['With 60 items, three still do. The program with $2^n$ steps needs 36 years.', 3],
    ['With a million items, $n^2$ takes 17 minutes, $n$ takes a millisecond, and $\\lg n$ only 20 steps. Nothing will ever finish $2^n$.', 4],
    'Now buy a machine a thousand times as fast. What does one more minute of waiting buy?',
    ['The $n$ program handles inputs 1000 times bigger. The $n^2$ program, 32 times. The $2^n$ program handles 10 more items.', 4],
    'Move the size and the speed. Each step of the slider multiplies by ten.',
  ], [slide('n', 'size $n$', 1, 7, 3, 1, (x) => `10^${x}`.replace(/\^(\d)/, (_, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])), slide('s', 'machine', 6, 15, 9, 1, (x) => `10${[...String(x)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d]).join('')}/s`)], (g, at, v) => {
    const end = at(6), buy = at(4) * (1 - end), n10 = end ? v.n : at(3) > 0 ? 6 : at(2) > 0 ? lg(60) / lg(10) : 1, was = at(3) > 0 ? lg(60) / lg(10) : at(2) > 0 ? 1 : 1, t = end ? 1 : at(3) > 0 ? at(3) : at(2) > 0 ? at(2) : at(1), sp = end ? v.s : 9, L = mix(was, n10, t), n = 10 ** L;
    const names = ['\\lg n', 'n', 'n^2', '2^n'], cols = ['green', 'blue', 'yellow', 'red'], e = [lg(Math.max(1.0001, L * lg(10))) / lg(10), L, 2 * L, n / lg(10)], X = (z) => 60 + (310 * clamp(z + 9, 0, 28)) / 28;
    if (buy <= 0 || end) {
      const ticks = [[-9, '1 ns'], [-3, '1 ms'], [0, '1 s'], [3.556, '1 hour'], [9.5, '100 years']]; ticks.forEach(([z, s], k) => { g.line([[X(z), 44], [X(z), 232]], { c: 'faint', w: 1.5, o: at(0) }); mid(g, s, X(z), 246 + (k % 2) * 14, { c: 'soft', size: 12, o: at(0) }); });
      const show = Math.max(at(1), end); names.forEach((s, k) => { const y = 66 + k * 46; g.tex(s, [30, y], { c: cols[k], size: 17, o: at(0) }); const z = e[k] - sp; g.rect(60, y - 11, Math.max(2, (X(z) - 60) * show), 22, { c: cols[k], w: 0, fill: 0.8, o: show > 0 ? 1 : 0 }); if (z > 19) { g.poly([[384, y], [370, y - 10], [370, y + 10]], { c: 'red', fill: 1, w: 0, o: show }); } });
      words(g, `n = ${n < 1000 ? Math.round(n) : comma(n)}`, 60, 22, { size: 17, bold: true, o: Math.max(at(1), end) }); if (end) right(g, `${comma(10 ** (sp - 6))} million steps a second`, 384, 22, { c: 'soft', size: 13 }); mid(g, 'time taken', 200, 284, { c: 'soft', size: 12, o: at(0) });
      return;
    }
    const w = at(5), max = [['n', 1000, 'blue', '1000 times'], ['n^2', 31.6, 'yellow', '32 times'], ['2^n', 1.2, 'red', '10 more items']]; mid(g, 'The largest input you can finish in one minute', 200, 28, { size: 15, o: buy }); mid(g, 'old machine', 90, 60, { c: 'soft', o: buy }); mid(g, '1000 times as fast', 260, 60, { c: 'soft', o: during(at(4), 0.4, 1) });
    max.forEach(([s, f, c, say], k) => { const y = 100 + k * 58; g.tex(s, [30, y], { c, size: 17, o: buy }); g.rect(62, y - 13, 26, 26, { c, w: 0, fill: 0.8, o: buy }); g.rect(130, y - 13, mix(26, k === 0 ? 236 : k === 1 ? 60 : 29, w), 26, { c, w: 0, fill: 0.8, o: during(at(4), 0.4, 1) }); if (k === 0) words(g, '→', 372, y, { c, size: 16, bold: true, o: w }); mid(g, say, k === 0 ? 248 : 270, k === 0 ? y : y, { size: 14, bold: true, c: k === 0 ? 'back' : c, o: during(w, 0.6, 1) }); }); mid(g, 'bars not to scale for n', 200, 286, { c: 'soft', size: 12, o: w });
  }),
  1.4: film('Right on every row', [
    'A problem is an endless table: every input on the left, its right answer beside it. One row is an instance.',
    ['This program should return the second largest number. Run it on a row: it says 7, and 7 is right.', 3],
    ['Three more rows, three more ticks. It’s tempting to stop testing here.', 4],
    'Then comes a row where the largest number stands last. The program lost the old best when the new one arrived. One bad row makes it incorrect.',
    'Another way to fail: on some row it never stops. A program that gives no answer is wrong too.',
    'So correct means two things on every row: it halts, and the answer is right. No number of tests can show that. An argument can.',
    'Test the faulty program on more and more random rows of five numbers. How often does it get away with it?',
  ], [slide('k', 'rows tested', 1, 20, 3), slide('n', 'numbers in a row', 3, 12, 5)], (g, at, v) => {
    const end = at(6), rows = [[[3, 9, 7, 1], 7], [[5, 2, 8, 6], 6], [[9, 4, 1, 8], 8], [[2, 6, 5, 3], 5], [[4, 7, 2, 9], 7]], run = (a) => { let b = a[0], s = 0; for (const x of a.slice(1)) { if (x > b) b = x; else if (x > s) s = x; } return s; }, y = (k) => 62 + k * 34;
    if (!end) {
      mid(g, 'input', 90, 32, { c: 'soft' }); mid(g, 'right answer', 208, 32, { c: 'soft' }); mid(g, 'program says', 312, 32, { c: 'soft', o: at(1) });
      rows.forEach(([a, r], k) => { const o = k < 1 ? at(0) : step(at(0), k, 6); row(g, a, 34, y(k), { w: 28, t: 24, size: 13, o, look: (i) => ({ c: k === 4 && at(3) > 0 && i === 3 ? 'red' : 'blue' }) }); mid(g, r, 208, y(k) + 12, { size: 16, bold: true, o }); const s = k === 0 ? at(1) : k < 4 ? step(at(2), k - 1, 3) : at(3), out = run(a); if (s > 0) { mid(g, out, 312, y(k) + 12, { size: 16, bold: true, c: out === r ? 'green' : 'red', o: s }); mid(g, out === r ? '✓' : '✗', 350, y(k) + 12, { size: 16, c: out === r ? 'green' : 'red', o: s }); } });
      upto(3).forEach((i) => g.dot([90, 240 + i * 8], { r: 2, c: 'soft', o: at(0) })); const f = at(4); if (f > 0) { const a = f * 1080; g.circle([312, 248], 14, { c: 'red', w: 3, from: -a, to: -a + 270, o: f }); mid(g, 'never stops', 312, 278, { c: 'red', o: f }); }
      const h = at(5); mid(g, 'halts', 178, 248, { size: 17, bold: true, c: 'yellow', o: h }); mid(g, 'and is right', 178, 270, { size: 15, bold: true, c: 'yellow', o: during(h, 0.4, 1) }); return;
    }
    // The program is wrong when the maximum comes after the second largest: the best number then passes it by, unless it was never best. Exactly: second largest before the largest.
    const n = v.n, fine = 0.5, p = fine ** v.k; void n; row(g, upto(n).map((i) => (i === n - 3 ? '2nd' : i === n - 1 ? '1st' : '')), 200 - n * 15, 50, { w: 30, t: 28, size: 12, look: (i) => ({ c: i === n - 3 || i === n - 1 ? 'red' : 'soft' }) }); mid(g, 'Wrong when the 2nd largest comes first: half of all rows.', 200, 26, { size: 13 });
    g.line([[50, 100], [50, 240], [370, 240]], { c: 'soft', w: 1.5 }); upto(20).forEach((k) => g.rect(54 + k * 15.5, 240 - 260 * fine ** (k + 1), 12, 260 * fine ** (k + 1), { c: k + 1 === v.k ? 'yellow' : 'blue', w: 0, fill: k + 1 === v.k ? 1 : 0.5 })); mid(g, 'rows tested', 210, 256, { c: 'soft', size: 12 }); mid(g, `chance that all ${v.k} come out right: ${p >= 0.001 ? `${dp(p * 100, 1)}%` : `1 in ${comma(1 / p)}`}`, 200, 282, { size: 15, bold: true, c: 'yellow' });
  }),
  1.5: film('Pay once, or pay every time', [
    'You’ll search the same 1000 names many times. Reading them one by one costs up to 1000 looks per search.',
    'So the total climbs steeply, search after search.',
    'Sorting first costs 60,000 steps before you’ve found anything. That line starts high up.',
    ['But then each search takes 10 looks instead of 1000. The line is almost flat.', 3],
    'They cross at about 61 searches. For one search, sorting is a waste. For ten thousand, it’s the only sensible choice.',
    'Change the size and the price of sorting. The crossing is the price divided by what each search saves.',
  ], [slide('e', 'names', 6, 16, 10, 1, (e) => comma(2 ** e)), slide('c', 'sorting costs $n \\lg n$ times', 1, 12, 6)], (g, at, v) => {
    const end = at(5), n = end ? 2 ** v.e : 1000, L = end ? v.e : 10, c = end ? v.c : 6, set = c * n * L, cross = set / (n - L), K = end ? cross * 2.2 : 140, top = n * K, X = (k) => 60 + (320 * k) / K, Y = (s) => 246 - (206 * s) / top;
    g.line([[60, 34], [60, 246], [384, 246]], { c: 'soft', w: 1.5 }); words(g, 'total steps', 12, 18, { c: 'soft', size: 12 }); mid(g, 'number of searches', 222, 276, { c: 'soft', size: 12 }); upto(5).slice(1).forEach((i) => mid(g, comma((K * i) / 4), X((K * i) / 4), 260, { c: 'soft', size: 12, o: at(0) }));
    const k1 = during(at(0), 0.2, 1) * 3; if (at(1) === 0) upto(3).forEach((i) => g.rect(X(i * 8) + 1, 246 - 206 * (n * 8 * (i + 1)) / top * clamp(k1 - i), 16, 206 * (n * 8 * (i + 1)) / top * clamp(k1 - i), { c: 'red', w: 0, fill: 0.6 }));
    g.line([[X(0), Y(0)], [X(K), Y(n * K)]], { c: 'red', w: 3, upto: at(1) }); mid(g, 'one by one', X(K * 0.8) - 44, Y(n * K * 0.8) - 6, { c: 'red', align: 'right', o: at(1) }); g.line([[X(0), Y(0)], [X(0), Y(set)]], { c: 'green', w: 6, upto: at(2) }); words(g, `sort: ${comma(set)}`, X(0) + 8, Y(set) - 14, { c: 'green', bold: true, o: at(2) * (end ? 1 : 1) });
    g.line([[X(0), Y(set)], [X(K), Y(set + L * K)]], { c: 'green', w: 3, upto: at(3) }); right(g, 'sort, then halve', 384, Y(set + L * K) + 16, { c: 'green', o: at(3) }); const s = at(4); g.line([[X(cross), Y(n * cross)], [X(cross), 246]], { c: 'yellow', w: 1.5, dash: true, o: s }); g.dot([X(cross), Y(n * cross)], { c: 'yellow', o: s }); words(g, `${Math.ceil(cross)} searches`, X(cross) + 10, 214, { c: 'yellow', bold: true, size: 14, o: s });
  }),
  1.6: film('Adding up 1 to n, and what’s missing', [
    'What is 1 + 2 + 3 + ... + 8? Draw each number as a column of blocks. They make a staircase.',
    ['Make a second copy and turn it over. It fits on top, and the two form a rectangle.', 3],
    'The rectangle is 8 wide and 9 high, so the staircase is half of $8 \\times 9$, which is 36. In general, $\\frac{n(n+1)}{2}$.',
    ['Now a use for it. Someone hands you these numbers in any order, with one missing. Which one?', 3],
    'Add up what you have: 31. The full sum is 36. The gap is the missing number, 5.',
    'One pass, one running total, no sorting. Knowing a formula replaced a search.',
    'Choose how many numbers there are and which one is taken away. The total always gives it back.',
  ], [slide('n', '$n$', 2, 14, 10), slide('m', 'missing', 1, 14, 7)], (g, at, v) => {
    const end = at(6), n = end ? v.n : 8, m = end ? Math.min(v.m, n) : 5, S = Math.min(22, 200 / (n + 1)), x0 = 200 - (n * S) / 2 - 40, base = 226, take = Math.max(at(3), end), two = at(1) * gone(at(3));
    upto(n).forEach((i) => { const h = (i + 1) * S, out = take > 0 && i + 1 === m; g.rect(x0 + i * S + 0.5, base - h * step(at(0), i, n), S - 1, h * step(at(0), i, n), { c: out ? 'red' : 'blue', w: 1, fill: out ? 0.7 * (1 - take) + 0.05 : 0.65 }); if (S > 13) mid(g, i + 1, x0 + i * S + S / 2, base + 12, { size: 12, c: out ? 'red' : 'soft', o: at(0) }); });
    if (two > 0) upto(n).forEach((i) => { const h = (n - i) * S, dx = mix(150, 0, at(1)), dy = mix(-30, 0, at(1)); g.rect(x0 + i * S + 0.5 + dx, base - (i + 1) * S - h + dy, S - 1, h, { c: 'yellow', w: 1, fill: 0.5, o: two }); });
    const r = at(2) * gone(at(3)); g.rect(x0, base - (n + 1) * S, n * S, (n + 1) * S, { c: 'ink', w: 2.5, fill: 0, o: r }); mid(g, '8 wide', x0 + 88, 264, { size: 14, o: r }); right(g, '9 high', x0 - 8, 130, { size: 14, o: r }); g.tex('\\tfrac{8 \\cdot 9}{2} = 36', [340, 120], { size: 18, c: 'yellow', o: r });
    const all = (n * (n + 1)) / 2, t = Math.max(at(4), end); if (take > 0) { words(g, `full: ${all}`, 296, 90, { size: 16, c: 'ink', o: take }); words(g, `have: ${all - m}`, 296, 116, { size: 16, c: 'blue', o: t }); words(g, `gap: ${m}`, 296, 146, { size: 18, bold: true, c: 'red', o: during(t, 0.4, 1) }); }
    mid(g, 'one pass, n − 1 additions', 200, 270, { c: 'green', size: 15, o: at(5) * (1 - end) }); if (end) mid(g, `${n} × ${n + 1} ÷ 2 − ${all - m} = ${m}`, 200, 270, { size: 16, bold: true, c: 'yellow' });
  }),

  2.1: film('The gap that walks to the left', [
    'The left part is sorted. Lift out the next number, 3, and keep it as the key. It leaves a gap.',
    ['Is the number to the left of the gap larger than the key? Then it moves into the gap, and the gap moves left.', 4],
    'Stop at the first number that is not larger. The key drops into the gap.',
    'Freeze the picture halfway. Everything to the right of the gap is larger than the key, everything to the left is as it was, and nothing is lost. That is the promise of the inner loop.',
    ['Now two 4s, a red one that came first and a yellow one. The test is “larger”, so equal numbers don’t move, and red stays in front.', 4],
    ['With “larger or equal” the yellow 4 slides past the red one. The numbers are still sorted, but the order of equals is lost.', 4],
    'Choose the key and see where the gap stops, with either test.',
  ], [slide('k', 'key', 1, 9, 4), slide('t', 'test', 0, 1, 0, 1, (t) => (t ? '≥ key' : '> key'))], (g, at, v) => {
    const end = at(6), eq = at(4) > 0 || end; let L, key, f, loose = false;
    if (end) { L = [2, 4, 4, 6, 8]; key = v.k; f = 1; loose = v.t === 1; } else if (at(5) > 0) { L = [1, 2, 4, 6, 8]; key = 4; f = at(5); loose = true; } else if (at(4) > 0) { L = [1, 2, 4, 6, 8]; key = 4; f = at(4); } else { L = [1, 2, 4, 6, 8]; key = 3; f = at(3) > 0 ? 0.5 : at(1); }
    const n = L.length, moves = L.filter((x) => (loose ? x >= key : x > key)).length, lift = eq ? during(f, 0, 0.15) : at(0), run = eq ? during(f, 0.15, 0.8) : f, drop = end ? 1 : eq ? during(f, 0.8, 1) : at(3) > 0 ? 0 : at(2), w = 50, x0 = 200 - (w * (n + 1)) / 2, y = 128, s = moves * (at(3) > 0 && !eq ? 2 / 3 : run), gap = n - s;
    code(g, [`while i > 0 and A[i] ${loose ? '>=' : '>'} key:`, '    A[i + 1] = A[i]', '    i = i - 1', 'A[i + 1] = key'], 34, 24, { on: drop > 0 ? 3 : at(1) > 0 ? [0, 1, 2] : -1 });
    upto(n + 1).forEach((i) => g.rect(x0 + i * w + 2, y, w - 4, 42, { c: 'faint', w: 1.5, fill: 0.1 }));
    L.forEach((x, i) => { const k = n - 1 - i, t = clamp(s - k), froze = at(3) > 0 && !eq; row(g, [x], x0 + i * w + w * t, y, { w, t: 42, size: 18, look: () => ({ c: eq && x === 4 && key === 4 ? 'red' : froze ? (t > 0.5 ? 'pink' : 'green') : t > 0 ? 'pink' : 'green', fill: 0.35 }) }); });
    const kx = x0 + mix(n, gap, 1) * w; row(g, [key], kx, y + mix(0, 62, lift) * (1 - drop), { w, t: 42, size: 18, look: () => ({ c: 'yellow', fill: 0.45, bold: true }) }); words(g, 'key', kx + w + 4, y + 83, { c: 'yellow', o: lift * (1 - drop) });
    const z = at(3) * gone(at(4)); if (z > 0) { const gx = x0 + gap * w; g.line([[x0 + 4, y - 8], [gx - 4, y - 8]], { c: 'green', w: 3, o: z }); g.line([[gx + w + 4, y - 8], [x0 + (n + 1) * w - 4, y - 8]], { c: 'pink', w: 3, o: z }); mid(g, 'as before', (x0 + gx) / 2, y - 20, { c: 'green', o: z }); mid(g, 'all larger than key', (gx + w + x0 + (n + 1) * w) / 2, y - 20, { c: 'pink', o: z }); }
    if (eq) mid(g, end ? `${moves} move${moves === 1 ? '' : 's'}${key === 4 ? (loose ? ': the new 4 went in front of its equals' : ': the new 4 stays behind its equals') : ''}` : loose ? 'equal, so it moves: the order of the 4s is swapped' : 'equal, so it stays: the sort is stable', 200, 250, { size: 15, c: loose ? 'red' : 'green', o: end || drop });
  }),
  2.2: film('Where the squares come from', [
    'Count the tests of the inner loop, one column per key. In a sorted array each key is tested once and stays. The columns are flat.',
    ['In a reversed array, the $j$-th key passes all $j - 1$ before it, and column $j$ is $j$ high. The columns make a triangle.', 3],
    'The triangle has half the area of the square: about $\\frac{1}{2} n^2$ tests.',
    'In a random array a key passes about half of those before it. The triangle is half as steep, and still a triangle.',
    'So the average is no rescue. Twice as many keys means a triangle twice as wide and twice as high: four times the work.',
    'Choose the number of keys and how disordered they are. When does the square law show itself?',
  ], [slide('n', 'keys', 4, 60, 24), slide('d', 'disorder', 0, 1, 0.5, 0.05, (d) => `${Math.round(d * 100)}%`)], (g, at, v) => {
    const end = at(5), n = end ? v.n : at(4) > 0 ? mix(12, 24, at(4)) : 12, N = Math.round(n), d = end ? v.d : at(3) > 0 ? mix(1, 0.5, at(3)) : at(1), unit = end ? 220 / Math.max(24, N) : at(4) > 0 ? 9.2 : mix(18, 9.2, at(4)), x0 = 60, base = 262, h = (j) => (1 + d * (j - 1)) * unit, w = unit;
    upto(N - 1).forEach((k) => { const j = k + 2, t = Math.min(1, step(at(0), k, N - 1) * 1.0001); g.rect(x0 + (j - 1) * w + 0.5, base - h(j) * t, Math.max(1, w - 1.5), h(j) * t, { c: d > 0.75 ? 'red' : d > 0.2 ? 'yellow' : 'green', w: 0, fill: 0.8, o: t > 0 ? 1 : 0 }); });
    const sq = at(2) * gone(at(3)); g.rect(x0, base - N * w, N * w, N * w, { c: 'ink', w: 2, fill: 0, o: sq }); mid(g, 'n by n', x0 + (N * w) / 2, 34, { o: sq }); g.line([[x0, base], [x0 + N * w + 6, base]], { c: 'soft', w: 1.5 }); mid(g, 'key j = 2, 3, ...', x0 + (N * w) / 2, 280, { c: 'soft', size: 12 });
    const T = total(upto(N - 1).map((k) => 1 + d * (k + 1))); words(g, `${N} keys`, 296, 60, { size: 15, o: at(0) }); words(g, `${comma(T)} tests`, 296, 84, { size: 17, bold: true, c: 'yellow', o: at(0) }); if (end || at(2) > 0) words(g, `n² = ${N * N}`, 296, 110, { c: 'soft', size: 14, o: Math.max(at(2), end) }); words(g, d < 0.05 ? 'sorted' : d > 0.95 ? 'reversed' : end ? '' : 'random', 296, 36, { size: 15, c: d > 0.75 ? 'red' : d > 0.2 ? 'yellow' : 'green', bold: true, o: at(0) });
  }),
  2.3: film('Two fingers', [
    'Two lists, each already sorted. The smallest number of all must be at the front of one of them.',
    ['Compare the two fronts, move the smaller one out, and step that finger on. Then again.', 5],
    'Why is each choice safe? The smaller front is no larger than anything behind it, and no larger than the other front, so nothing left is smaller.',
    ['The right list is empty. What’s left on the left is sorted and larger than everything out, so copy it across without looking.', 3],
    'Each comparison sent out one number. So merging $n$ numbers takes at most $n - 1$ comparisons.',
    'Try six ways the two lists can interleave. When does merging need the fewest comparisons, and when the most?',
  ], [slide('s', 'pattern', 0, 5, 2, 1, (s) => `${s + 1} of 6`)], (g, at, v) => {
    const sets = [['LLLLRRRR'], ['RRLLLLRR'], ['LRRLLLRR'], ['LRLLRLRR'], ['LRLRLRLR'], ['RRRRLLLL']], end = at(5), pat = end ? sets[v.s][0] : 'RLRLLL', n = pat.length, nums = upto(n).map((i) => i + 1), Lx = nums.filter((_, i) => pat[i] === 'L'), Rx = nums.filter((_, i) => pat[i] === 'R'), lastL = pat.lastIndexOf('L'), lastR = pat.lastIndexOf('R'), cmp = Math.min(lastL, lastR) + 1;
    const k = end ? n : at(3) > 0 ? cmp + at(3) * (n - cmp) : at(1) * cmp, w = 40, out0 = 200 - (n * w) / 2;
    const draw = (list, x, y, c) => list.forEach((q, i) => { const t = clamp(k - (q - 1)); row(g, [q], mix(x + i * w, out0 + (q - 1) * w, t), mix(y, 176, t), { w, t: 36, size: 17, look: () => ({ c, fill: 0.35, o: at(0) }) }); if (t > 0) g.rect(x + i * w + 2, y, w - 4, 36, { c: 'faint', w: 1.5, fill: 0.05 }); });
    draw(Lx, 24, 60, 'blue'); draw(Rx, 384 - Rx.length * w, 60, 'yellow'); const done = Math.floor(k + 0.001), li = Lx.filter((q) => q <= done).length, ri = Rx.filter((q) => q <= done).length;
    if (!end) { if (li < Lx.length) mark(g, 24 + li * w + w / 2, 52, '', { c: 'blue', o: at(0) }); if (ri < Rx.length) mark(g, 384 - Rx.length * w + ri * w + w / 2, 52, '', { c: 'yellow', o: at(0) }); if (li < Lx.length && ri < Rx.length) { const s = at(2); mid(g, 'nothing left is smaller', 200, 126, { c: 'green', o: s }); } }
    if (!end && at(2) > 0 && at(3) === 0) g.rect(20 + li * w, 56, (Lx.length - li) * w + 8, 44, { c: 'green', w: 2.5, fill: 0, o: at(2) });
    mid(g, `comparisons: ${end ? cmp : Math.min(cmp, Math.ceil(k - 0.02))}`, 200, 246, { size: 17, bold: true, c: 'pink', o: Math.max(at(1), end) }); mid(g, end ? `${n - cmp} copied free, once ${lastL < lastR ? 'blue' : 'yellow'} ran out` : 'copied without comparing: 3', 200, 272, { size: 14, c: 'soft', o: end || at(3) }); if (at(4) > 0 && !end) mid(g, 'n numbers out, at most n − 1 comparisons', 200, 22, { size: 14, c: 'pink', o: at(4) });
  }),
  2.4: film('One at a time, or split in half', [
    'Two ways to build a sorted list of 16. The first adds one number at a time, and the work makes a triangle.',
    ['The second splits the list in half, sorts each half the same way, and merges. The work makes a strip: 16 per level, 4 levels.', 4],
    'For 16 numbers the triangle holds only twice as much. But double the list, and the triangle grows four times, while the strip gains one level.',
    ['With a million numbers, the triangle holds 25,000 times as much as the strip. No faster computer mends that.', 3],
    'Merging has its price: a larger constant, and a second array to merge into. On short lists the plain method wins.',
    'So real libraries do both: split down to short pieces, then insert. Set the price of a merge step and find the crossing.',
  ], [slide('c', 'price of a merge step', 1, 16, 6), slide('N', 'window', 40, 400, 160, 10)], (g, at, v) => {
    const plot = Math.max(at(4), 0), end = at(5);
    if (plot === 0) {
      const big = at(2), S = mix(8, 4, big), n = big > 0.5 ? 32 : 16, lv = n === 32 ? 5 : 4, b = 210, a = gone(at(3)); upto(n).forEach((j) => { const h = (j + 1) * S; g.rect(26 + j * S, b - h * step(at(0), j, n), S - 0.8, h * step(at(0), j, n), { c: 'red', w: 0, fill: 0.75, o: a }); }); mid(g, 'one at a time', 90, 232, { c: 'red', o: at(0) * a }); mid(g, `${(n * n) / 2} steps`, 90, 252, { c: 'red', bold: true, size: 15, o: at(0) * a });
      upto(lv).forEach((l) => { const parts = 2 ** l, t = step(at(1), l, lv), W = 150; upto(parts).forEach((p) => g.rect(222 + (p * W) / parts, 70 + l * 26, W / parts - 1.5, 22, { c: 'blue', w: 0, fill: 0.75, o: t * a })); }); mid(g, 'split and merge', 297, 232, { c: 'blue', o: at(1) * a }); mid(g, `${n * lv} steps`, 297, 252, { c: 'blue', bold: true, size: 15, o: at(1) * a }); mid(g, `n = ${n}`, 200, 24, { size: 16, bold: true, o: at(0) * a });
      const m = at(3); if (m > 0) { g.rect(60, 60, 200 * m, 200 * m, { c: 'red', w: 0, fill: 0.7, o: m }); g.rect(320, 260 - 1.3, 1.3, 1.3, { c: 'blue', w: 0, fill: 1, o: m }); g.circle([320.6, 259.4], 12, { c: 'blue', w: 1.5, o: m }); mid(g, 'n = 1,000,000', 200, 24, { size: 16, bold: true, o: m }); mid(g, 'triangle', 160, 160, { c: 'back', bold: true, size: 16, o: m }); mid(g, 'strip', 320, 232, { c: 'blue', o: m }); mid(g, 'areas drawn to the same scale', 200, 284, { c: 'soft', size: 12, o: m }); } return;
    }
    const c = end ? v.c : 6, N = end ? v.N : 160, f = (n) => (n * n) / 2, h = (n) => c * n * lg(Math.max(1, n)), top = Math.max(f(N), h(N)) * 1.05; let x = 2; while (x < 5000 && f(x) <= h(x)) x++; const X = (n) => 50 + (330 * n) / N, Y = (s) => 250 - (220 * s) / top;
    g.panel([50, 26, 334, 226], [0, N, 0, top], () => { g.line(upto(81).map((i) => [(N * i) / 80, h((N * i) / 80)]), { c: 'blue', w: 3, upto: plot }); }); g.line(upto(81).map((i) => [X((N * i) / 80), Y(f((N * i) / 80))]), { c: 'red', w: 3, upto: plot });
    g.line([[50, 26], [50, 250], [384, 250]], { c: 'soft', w: 1.5 }); if (x < N) { g.line([[X(x), Y(f(x))], [X(x), 250]], { c: 'yellow', w: 1.5, dash: true, o: plot }); g.dot([X(x), Y(f(x))], { c: 'yellow', o: plot }); } mid(g, x < N ? `below ${x} keys, one at a time is cheaper` : `they cross at ${x} keys, outside`, 210, 274, { c: 'yellow', size: 15, o: plot }); words(g, 'one at a time', 62, 40, { c: 'red', bold: true, o: plot }); words(g, `split: ${c} n lg n`, 62, 60, { c: 'blue', bold: true, o: plot });
  }),
};
void BINCODE; void gcd;
