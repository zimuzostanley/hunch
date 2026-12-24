// Chapters 1 to 6: ideas that questions asked for and no lesson showed.
import { C, clamp, fix, knob, mix, pct, pool, range, stage, total } from './draw.js';

const shares = (seed, p, n) => { const u = pool(seed); let h = 0; return range(1, n).map((i) => ((h += u[i] < p ? 1 : 0) / i)); };

export default {
  '1.5': {
    title: 'A drawing pin is not a coin',
    beats: [
      { say: 'A drawing pin lands point up or point down. Two results. So does each have chance $\\frac12$?' },
      { say: 'Throw it 400 times: the share of “up” settles near 0.62. Two results aren’t equally likely just because there are two. A coin has a symmetry that says so, a pin has none.' },
      { say: 'Then is the chance simply the place where the share settles? As a definition that runs in a circle. The share may stray, it is only very unlikely to. And “unlikely” is itself a chance.' },
      { say: 'Some questions have no throws at all. Is the millionth digit of $\\pi$ a 7? That is fixed already. Your $\\frac{1}{10}$ describes what you know, not the digit.' },
      { say: 'Look it up, and your chance jumps to 0 or to 1. The digit stayed as it was. Your knowledge changed.' },
      { say: 'Move the true chance and the number of throws. How long before you would trust the share?' },
    ],
    controls: [{ id: 'p', label: 'chance of up', min: 0.1, max: 0.9, step: 0.02, value: 0.62 }, { id: 'n', label: 'throws', min: 10, max: 400, step: 10, value: 400 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.4, 0.62), n = end > 0 ? Math.round(v.n) : 400, pi = Math.max(at(3), 0) * (1 - end), run = 1 - pi, Y = (y) => 220 - y * 180, X = (i) => 50 + (i / 400) * 330, sh = shares(151, p, 400), first = (1 - at(1)) * (1 - end);
      if (first > 0) { [['up', 130], ['down', 270]].forEach(([t, x], i) => { s.bar(x - 30, 220, 60, 90 * at(0), i ? 'pink' : 'blue', first); s.say(t, x, 234, first, 'soft', 14, 'center'); s.say('½ ?', x, 116, first * at(0), 'yellow', 20, 'center', true); }); }
      const o = run * Math.max(at(1), end); s.axis(50, 380, 220, [[X(100), '100'], [X(200), '200'], [X(300), '300'], [X(400), '400']], o); s.up(50, 220, 40, [[Y(0), '0'], [Y(0.5), '0.5'], [Y(1), '1']], o); s.say('throws', 380, 250, o, 'soft', 12, 'right'); s.dash([[50, Y(p)], [380, Y(p)]], 'yellow', o); s.line(sh.slice(0, n).map((y, i) => [X(i + 1), Y(y)]), 'blue', o, 2.4, { upto: end > 0 ? 1 : at(1) }); s.say(`share ${fix(sh[n - 1], 3)}`, 376, 24, o, 'blue', 15, 'right', true);
      const c = at(2) * run * (1 - end); s.box(X(200), Y(p) - 14, 165, 28, 'red', c, 0.18); s.say('likely to stay in here. “Likely”?', 376, 276, c, 'red', 13, 'right');
      if (pi > 0) { '3.14159…'.split('').forEach((d, i) => s.say(d, 60 + i * 16, 70, pi, 'soft', 20, 'center')); s.box(230, 48, 44, 44, 'yellow', pi, 0.2); s.say('?', 252, 71, pi * (1 - at(4)), 'yellow', 24, 'center', true); s.say('digit number 1 000 000', 252, 108, pi, 'soft', 12, 'center'); s.say('your chance that it is a 7', 40, 150, pi, 'ink', 14); const k = at(4); [[0, 'not a 7'], [1, 'a 7']].forEach(([to, t], i) => { const y = 176 + i * 44, w = mix(0.1, to, k) * 200; s.box(40, y, 200, 22, 'soft', pi * Math.max(k, i ? 0 : 1), 0.08); s.bar(40, y + 22, Math.max(w, 1), 22, i ? 'green' : 'blue', pi * Math.max(k, i ? 0 : 1)); s.say(k > 0.5 ? `looked up, ${t}: ${to}` : i ? '' : '1 in 10', 250, y + 11, pi * (k > 0.5 ? k : 1 - k), 'ink', 13); }); }
    },
  },
  '2.7': {
    title: 'The hockey stick',
    beats: [
      { say: 'Pascal’s triangle. Add up a slanted line of it: $1 + 3 + 6 + 10$.' },
      { say: 'The sum is standing round the corner: 20. The line and the corner look like a hockey stick. Why does this always work?' },
      { say: 'Each number is the sum of the two above it. So $20 = 10 + 10$. Split the right-hand 10 again: $6 + 4$. And the 4: $3 + 1$. That is the slanted line.' },
      { say: 'Or count. Choose 3 of 6 people in a queue, and sort the choices by the last one chosen. If that is number 5, the other two come from the 4 before him: $\\binom42 = 6$.' },
      { say: 'The last one is number 3, 4, 5 or 6. So there are $1 + 3 + 6 + 10$ choices, and every choice of three is met once: $\\binom63 = 20$.' },
      { say: 'Move the stick and its length. The corner keeps up.' },
    ],
    controls: [{ id: 'r', label: 'which line', min: 0, max: 3, step: 1, value: 2 }, { id: 'n', label: 'numbers added', min: 2, max: 5, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), r = end > 0 ? v.r : 2, m = end > 0 ? Math.min(v.n, 7 - r) : 4, q = at(3) * (1 - end), tri = 1 - q, P = (n, k) => [200 + (k - n / 2) * 42, 26 + n * 31], last = r + m - 1, sum = C(last + 1, r + 1);
      range(0, 7).forEach((n) => range(0, n).forEach((k) => { const on = k === r && n >= r && n <= last, corner = n === last + 1 && k === r + 1, [x, y] = P(n, k), lit = on ? Math.max(clamp(at(0) * 6 - (n - r) - 1), end) : corner ? Math.max(at(1), end) : 0; s.box(x - 18, y - 13, 36, 26, lit > 0 ? (corner ? 'yellow' : 'green') : 'soft', tri, 0.08 + 0.5 * lit, 1); s.say(String(C(n, k)), x, y, tri, 'ink', 14, 'center', lit > 0.5); }));
      const sp = at(2) * (1 - at(3)) * (1 - end); [[5, 3], [4, 3], [3, 3]].forEach(([a, b], i) => { const [x, y] = P(a, b), t = clamp(sp * 4 - i); s.box(x - 18, y - 13, 36, 26, 'pink', t, 0.45, 2); }); ['20 = 10 + 10', '10 = 6 + 4', '4 = 3 + 1'].forEach((t, i) => s.say(t, 392, 26 + i * 20, clamp(sp * 4 - i), 'pink', 13, 'right'));
      s.say(`${range(r, last).map((n) => C(n, r)).join(' + ')} = ${at(1) > 0.4 || end > 0 ? sum : '?'}`, 200, 284, tri * Math.max(at(0), end), 'yellow', 17, 'center', true);
      if (q > 0) { const L = [[3, 1, 2], [4, 1, 3], [5, 2, 4], [6, 2, 5]]; L.forEach(([z, a, b], i) => { const o = q * (i === 2 ? 1 : at(4)), y = 40 + i * 56; range(1, 6).forEach((k) => { s.circle(60 + k * 34, y, 13, k === z ? 'yellow' : k < z ? 'green' : 'soft', o, k === z ? 0.7 : k === a || k === b ? 0.6 : k < z ? 0.14 : 0.04, 1.5); s.say(String(k), 60 + k * 34, y, o, 'ink', 13, 'center'); }); s.say(`last: ${z}`, 20, y, o, 'soft', 13); s.say(`${C(z - 1, 2)} way${z === 3 ? '' : 's'}`, 296, y, o, 'green', 15, 'left', true); }); s.say('together 20', 296, 264, q * at(4), 'yellow', 16, 'left', true); }
    },
  },
  '2.8': {
    title: 'At least one in every box',
    beats: [
      { say: 'Seven sweets for three children. Lay them in a row and put in 2 bars: left of the first bar goes to Ann, between them to Ben, the rest to Cy.' },
      { say: 'If a child may get nothing, the bars can stand anywhere, even side by side. 7 stars and 2 bars fill 9 places: $\\binom92 = 36$ ways.' },
      { say: 'Now nobody may go without. Then the bars must stand in different gaps between sweets, never at an end. There are 6 gaps: $\\binom62 = 15$ ways.' },
      { say: 'Or hand out first: one sweet to each. The 4 that are left may go anywhere: $\\binom{4 + 2}{2} = 15$ again.' },
      { say: 'Hand out first, then share freely: this works for any minimum, also when it differs from child to child.' },
      { say: 'Move the sweets and the minimum. When is there exactly one way?' },
    ],
    controls: [{ id: 'n', label: 'sweets', min: 6, max: 12, step: 1, value: 7 }, { id: 'm', label: 'at least', min: 0, max: 2, step: 1, value: 1 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? v.n : 7, m = end > 0 ? v.m : at(3) > 0 ? 1 : 0, left = n - 3 * m, W = 340 / (n + 2), gap = at(2) * (1 - at(3)) * (1 - end), give = Math.max(at(3), end), free = 1 - give;
      const bars = at(1) > 0 && at(2) === 0 ? [[2, 6], [0, 5], [3, 4], [2, 6]][Math.min(3, Math.floor(at(1) * 4))] : [2, 6];
      if (free > 0) range(0, 8).forEach((i) => { const x = 40 + (i + 0.5) * (340 / 9), bar = bars.includes(i), o = free * clamp(at(0) * 10 - i); if (bar) s.line([[x, 70], [x, 120]], 'yellow', o, 5); else s.circle(x, 95, 12, i < bars[0] ? 'blue' : i < bars[1] ? 'green' : 'pink', o, 0.7); });
      s.say('Ann', 78, 142, free * (1 - at(1)) * at(0), 'blue', 14, 'center'); s.say('Ben', 210, 142, free * (1 - at(1)) * at(0), 'green', 14, 'center'); s.say('Cy', 340, 142, free * (1 - at(1)) * at(0), 'pink', 14, 'center');
      s.say('9 places, 2 for the bars: 36 ways', 200, 190, at(1) * (1 - at(2)) * free, 'yellow', 16, 'center', true);
      if (gap > 0) { range(0, 6).forEach((i) => s.circle(56 + i * 48, 210, 12, 'soft', gap, 0.6)); range(0, 5).forEach((i) => { const on = i === 1 || i === 4; s.line([[80 + i * 48, 192], [80 + i * 48, 228]], on ? 'yellow' : 'soft', gap * clamp(gap * 7 - i), on ? 5 : 1.5, { dash: !on }); }); s.say('6 gaps, 2 of them used: 15 ways', 200, 260, gap, 'yellow', 16, 'center', true); }
      if (give > 0) { ['Ann', 'Ben', 'Cy'].forEach((w, i) => { const x = 84 + i * 116; s.box(x - 44, 40, 88, 62, ['blue', 'green', 'pink'][i], give, 0.12); s.say(w, x, 116, give, ['blue', 'green', 'pink'][i], 14, 'center'); const mine = at(4) > 0.3 && !end ? [2, 0, 1][i] : m; range(1, mine).forEach((k) => s.circle(x + (k - (mine + 1) / 2) * 28, 72, 12, ['blue', 'green', 'pink'][i], give * clamp(give * 5 - i), 0.75)); }); range(1, Math.max(left, 0)).forEach((k) => s.circle(200 + (k - (left + 1) / 2) * 27, 168, 11, 'soft', give, 0.6)); s.say(left < 0 ? 'not enough sweets' : `${left} left, shared freely`, 200, 196, give, 'soft', 14, 'center'); g.tex(left < 0 ? '0 \\text{ ways}' : `\\binom{${left} + 2}{2} = ${C(left + 2, 2)}`, [200, 240], { size: 20, c: 'yellow', o: end > 0 ? 1 : give * (1 - at(4)) }); }
      const df = at(4) * (1 - end); s.say('at least 2, 0 and 1: hand out 3, share 4', 200, 226, df, 'ink', 14, 'center'); s.say('15 ways again', 200, 252, df, 'yellow', 16, 'center', true);
    },
  },
  '3.5': {
    title: 'Three rules, and what they force',
    beats: [
      { say: 'Three rules: no chance is below 0, the whole world has 1, and separate pieces add, even an endless list of them.' },
      { say: 'Use the last one on nothing at all: ∅, ∅, ∅, … are separate, and together they are still ∅. So $P(\\varnothing) = P(\\varnothing) + P(\\varnothing) + \\cdots$. Only 0 can do that.' },
      { say: 'So any list may end in empties. Then “endless lists add” contains “two pieces add”: $P(A \\cup B) = P(A) + P(B) + 0 + 0 + \\cdots$' },
      { say: '$A$ and “not $A$” are two such pieces, and they fill the world. So $P(\\text{not } A) = 1 - P(A)$.' },
      { say: 'And $P(\\text{not } A)$ isn’t below 0. So $P(A)$ is never above 1. Nobody had to demand it: the three rules force it.' },
      { say: 'Move $A$. What the rules leave free is one number between 0 and 1.' },
    ],
    controls: [{ id: 'a', label: '$P(A)$', min: 0, max: 1, step: 0.05, value: 0.35 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = knob(end, v.a, 0.8, 0.35), X = (p) => 40 + p * 320, comp = Math.max(at(3), end);
      s.box(40, 40, 320, 40, 'soft', at(0), 0.05); s.say('the world: 1', 200, 26, at(0), 'soft', 13, 'center'); const parts = [0.3, 0.25, 0.15, 0.1, 0.08, 0.05, 0.04, 0.03]; let x = 0; const one = (1 - at(1)); parts.forEach((p, i) => { s.box(X(x) + 1, 42, p * 320 - 2, 36, ['blue', 'green', 'pink', 'yellow'][i % 4], one * clamp(at(0) * 9 - i), 0.5, 0); x += p; });
      const em = at(1) * (1 - comp); range(0, 7).forEach((i) => { const o = em * clamp(at(1) * 9 - i); s.say('∅', 70 + i * 34, 120, o, 'red', 20, 'center'); s.say(i < 7 ? '+' : '', 87 + i * 34, 120, o, 'soft', 14, 'center'); }); s.say('…', 344, 120, em, 'soft', 16, 'center'); s.say('all together: ∅, and its chance is 0', 200, 150, em * (1 - at(2)), 'red', 15, 'center', true);
      const two = at(2) * (1 - comp); s.box(X(0), 42, 0.35 * 320, 36, 'blue', two, 0.55, 0); s.box(X(0.35), 42, 0.25 * 320, 36, 'green', two, 0.55, 0); s.say('A', X(0.175), 60, two, 'ink', 16, 'center', true); s.say('B', X(0.475), 60, two, 'ink', 16, 'center', true); s.say('A, B, ∅, ∅, ∅, … is an endless list too', 200, 178, two, 'ink', 14, 'center'); s.say('0.35 + 0.25 + 0 + 0 + … = 0.60', 200, 206, two, 'yellow', 16, 'center', true);
      if (comp > 0) { s.box(X(0), 42, a * 320, 36, 'blue', comp, 0.6, 0); s.box(X(a), 42, (1 - a) * 320, 36, 'yellow', comp, 0.4, 0); s.say('A', X(a / 2), 98, comp * (a > 0.03 ? 1 : 0), 'blue', 16, 'center', true); s.say('not A', X((1 + a) / 2), 98, comp * (a < 0.94 ? 1 : 0), 'yellow', 15, 'center', true); s.say(`P(A) = ${fix(a)}`, 60, 150, comp, 'blue', 16, 'left', true); s.say(`P(not A) = 1 − ${fix(a)} = ${fix(1 - a)}`, 60, 178, comp, 'yellow', 16, 'left', true); }
      const cap = Math.max(at(4), end); s.arrow([X(1), 236], [X(0), 236], 'soft', cap, 1.5); s.axis(40, 360, 236, [[X(0), '0'], [X(1), '1']], cap); s.dot(X(a), 236, 'blue', cap, 7); s.say('P(not A) ≥ 0 stops P(A) at 1', 200, 274, cap, 'ink', 14, 'center');
    },
  },
  '3.6': {
    title: 'The part is never likelier than the whole',
    beats: [
      { say: 'Linda read philosophy and marched for rights. Which is likelier: that she works in a bank, or that she works in a bank and is an activist? Most people pick the second.' },
      { say: 'Draw everyone who works in a bank as a disc. Those who are also activists are a part of that disc.' },
      { say: 'The whole disc $B$ is the part $A$ and the ring around it, two separate pieces: $P(B) = P(A) + P(B \\text{ without } A)$.' },
      { say: 'The ring can’t be below 0. So $P(A) \\le P(B)$: a part is never likelier than the whole. Each detail makes a story sound better, and can only make it less likely.' },
      { say: 'If the two only overlap, take off the common part: $P(B \\text{ without } A) = P(B) - P(A \\cap B)$. That is the difference rule.' },
      { say: 'Move the share of activists among the bank clerks. Even at 100% the detail gains nothing.' },
    ],
    controls: [{ id: 'q', label: 'activists among clerks', min: 0, max: 1, step: 0.05, value: 0.4, format: (x) => pct(x, 0) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), q = knob(end, v.q, 1, 0.4), lap = at(4) * (1 - end), R = 84, r = R * Math.sqrt(q), o = 1 - lap, B = 0.05;
      s.box(20, 20, 220, 220, 'soft', at(0), 0.04); s.say('all people like Linda', 24, 254, at(0), 'soft', 12); ['works in a bank', 'works in a bank', 'and is an activist'].forEach((t, i) => s.say(t, 256, [70, 126, 144][i], at(0) * (1 - at(2)) * (1 - end), i ? 'pink' : 'blue', 14, 'left', true)); s.say('or', 256, 98, at(0) * (1 - at(2)) * (1 - end), 'soft', 14);
      const d = Math.max(at(1), end); s.circle(130, 130, R * Math.min(1, d * 1.5), 'blue', d * o, 0.25 + 0.3 * at(2)); if (r > 1) s.circle(130, 130, r * Math.min(1, d * 1.2), 'pink', d * o, 0.55); s.say('B', 130 + R * 0.7 + 8, 130 - R * 0.7 - 8, d * o, 'blue', 16, 'center', true); s.say('A', 130, 130, d * o * (q > 0.05 ? 1 : 0), 'ink', 16, 'center', true);
      const m = Math.max(at(2), end) * o, base = 196, H = 1500; s.bar(270, base, 34, B * H * m, 'blue', m); s.bar(330, base, 34, B * q * H * m, 'pink', m); s.bar(330, base - B * q * H * m, 34, B * (1 - q) * H * m, 'blue', m * 0.45); s.say('P(B)', 287, base + 14, m, 'blue', 13, 'center'); s.say('A + ring', 347, base + 14, m, 'pink', 13, 'center'); const t = Math.max(at(3), end) * o; s.say(`${fix(100 * B * q, 1)}% ≤ ${fix(100 * B, 1)}%`, 314, 246, t, 'yellow', 17, 'center', true);
      if (lap > 0) { s.circle(105, 130, 62, 'pink', lap, 0.35); s.circle(165, 130, 62, 'blue', lap, 0.35); s.say('A', 78, 130, lap, 'ink', 16, 'center', true); s.say('both', 135, 130, lap, 'ink', 13, 'center'); s.say('B', 196, 118, lap, 'ink', 16, 'center', true); s.say('without A', 198, 138, lap, 'ink', 11.5, 'center'); s.say('B:', 256, 90, lap, 'blue', 14); s.say('0.12', 386, 90, lap, 'blue', 14, 'right'); s.say('both:', 256, 114, lap, 'ink', 14); s.say('0.03', 386, 114, lap, 'ink', 14, 'right'); s.say('B without A:', 256, 144, lap, 'yellow', 14, 'left', true); s.say('0.09', 386, 144, lap, 'yellow', 14, 'right', true); }
    },
  },
  '3.7': {
    title: 'Twenty tests, one false alarm',
    beats: [
      { say: 'A test at level 5%: where there is nothing to find, it still cries wolf once in 20 times.' },
      { say: 'Now run 20 such tests in one study. If they are independent, at least one cries wolf with chance $1 - 0.95^{20} = 64\\%$.' },
      { say: 'And if they aren’t independent? Lay the events side by side. Overlaps only save room, so $P(\\text{any}) \\le$ the sum of all. That is the union bound.' },
      { say: 'Use it backwards: share out the error. Test each one at $\\frac{0.05}{20} = 0.0025$, and the sum is 0.05, whatever the tests have to do with one another. This is Bonferroni’s rule.' },
      { say: 'It has a price. A single $p$ of 0.01 no longer counts among 20 tests: it had 20 chances to look good.' },
      { say: 'Move the number of tests. Red: each at 5%. Green: each at 5% divided by their number.' },
    ],
    controls: [{ id: 'm', label: 'tests', min: 1, max: 60, step: 1, value: 20 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), m = end > 0 ? Math.round(v.m) : 20, grid = (1 - at(2)) * (1 - end), X = (k) => 50 + k * 5.4, Y = (p) => 226 - p * 180;
      if (grid > 0) range(0, 19).forEach((i) => { const x = 60 + (i % 5) * 46, y = 50 + Math.floor(i / 5) * 46, hit = i === 7; s.box(x, y, 38, 38, hit ? 'red' : 'soft', grid * clamp(at(0) * 22 - i), hit ? 0.7 : 0.12); s.say(hit ? 'wolf' : 'quiet', x + 19, y + 19, grid * clamp(at(0) * 22 - i), 'ink', 12, 'center'); }); s.say('one test, run 20 times', 200, 254, at(0) * (1 - at(1)) * grid, 'soft', 14, 'center'); s.say('all quiet: 0.95²⁰ = 36%', 200, 254, at(1) * grid, 'green', 15, 'center'); s.say('at least one wolf: 64%', 200, 278, at(1) * grid, 'red', 16, 'center', true);
      const u = at(2) * (1 - at(3)) * (1 - end); if (u > 0) { [[0, 62], [44, 50], [80, 66], [130, 54]].forEach(([x, w], i) => s.box(60 + x, 60, w, 34, ['blue', 'green', 'pink', 'yellow'][i], u, 0.45)); s.say('the events, overlapping', 60, 44, u, 'soft', 13); let x = 0; [62, 50, 66, 54].forEach((w, i) => { s.box(60 + x * u, 150, w, 34, ['blue', 'green', 'pink', 'yellow'][i], u, 0.45); x += w; }); s.say('the same, laid end to end', 60, 134, u, 'soft', 13); s.line([[60, 104], [244, 104]], 'ink', u, 2); s.line([[60, 194], [292, 194]], 'ink', u, 2); s.say('any of them ≤ the sum', 60, 232, u, 'yellow', 17, 'left', true); }
      const b = at(3) * (1 - end); if (b > 0) { range(0, 19).forEach((i) => s.box(50 + i * 15, 60, 13, 40, 'green', b * clamp(b * 22 - i), 0.5)); s.say('20 slices of 0.0025', 50, 44, b, 'green', 14); s.line([[50, 110], [348, 110]], 'ink', b, 2); s.say('together at most 0.05', 200, 130, b, 'yellow', 16, 'center', true); const c = at(4); s.axis(50, 350, 216, [[50, '0'], [65, ''], [110, '0.01'], [350, '0.05']], c); s.box(50, 200, 15, 16, 'green', c, 0.7, 0); s.dot(110, 208, 'red', c, 6); s.say('p = 0.01', 118, 192, c, 'red', 13); s.say('must be in here', 56, 250, c, 'green', 13); s.arrow([62, 242], [58, 222], 'green', c, 1.5); }
      if (end > 0) { s.axis(50, 380, 226, [[X(20), '20'], [X(40), '40'], [X(60), '60']], end); s.up(50, 226, 40, [[Y(0.05), '5%'], [Y(0.5), '50%'], [Y(1), '100%']], end); s.say('tests', 380, 256, end, 'soft', 12, 'right'); s.curve((k) => 1 - 0.95 ** k, 1, 60, X, Y, 'red', end); s.curve((k) => 1 - (1 - 0.05 / k) ** k, 1, 60, X, Y, 'green', end); s.dot(X(m), Y(1 - 0.95 ** m), 'red', end, 6); s.dot(X(m), Y(1 - (1 - 0.05 / m) ** m), 'green', end, 6); s.say(`each at 5%: ${pct(1 - 0.95 ** m, 0)}`, 60, 24, end, 'red', 14, 'left', true); s.say(`each at ${fix(5 / m, 2)}%: ${pct(1 - (1 - 0.05 / m) ** m, 1)}`, 60, 274, end, 'green', 14, 'left', true); }
    },
  },
  '4.5': {
    title: 'Each pair is free, the three are not',
    beats: [
      { say: 'Toss two fair coins: four results, each with chance $\\frac14$. $A$ is “the first shows heads”, $B$ is “the second shows heads”.' },
      { say: 'And $C$ is “both show the same”. Each of the three has two cells out of four: chance $\\frac12$.' },
      { say: 'Take any two of them. They share one cell: $\\frac14 = \\frac12 \\cdot \\frac12$. So each pair is independent. $A$ alone tells you nothing about $C$.' },
      { say: 'But know $A$ and $B$ together, and $C$ is certain. All three share a cell of $\\frac14$, and independence would need $\\frac12 \\cdot \\frac12 \\cdot \\frac12 = \\frac18$.' },
      { say: 'So “independent” for many events asks more than for pairs: the product rule must hold for every group of them, pairs, triples and so on.' },
      { say: 'Tilt the coins. Now does $A$ still say nothing about $C$?' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.1, max: 0.9, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.8, 0.5), S = 180, x0 = 30, y0 = 44, w = [p * S, (1 - p) * S], pr = Math.max(at(2), 0), show3 = Math.max(at(3), end), which = at(2) > 0 && at(3) === 0 ? Math.min(2, Math.floor(at(2) * 3)) : -1;
      ['H', 'T'].forEach((a, i) => ['H', 'T'].forEach((b, j) => { const x = x0 + (i ? w[0] : 0), y = y0 + (j ? w[0] : 0), inC = i === j, all = i === 0 && j === 0, pairCell = which >= 0 && all; s.box(x + 1.5, y + 1.5, w[i] - 3, w[j] - 3, all && (show3 > 0 || pairCell) ? 'yellow' : inC && at(1) > 0 ? 'pink' : 'soft', at(0), all && (show3 > 0 || pairCell) ? 0.55 : inC ? 0.08 + 0.3 * at(1) : 0.08); s.say(a + b, x + w[i] / 2, y + w[j] / 2, at(0), 'ink', 14, 'center'); }));
      s.line([[x0, y0 - 8], [x0 + w[0], y0 - 8]], 'blue', at(0), 5); s.say('A', x0 + w[0] / 2, y0 - 24, at(0), 'blue', 15, 'center', true); s.line([[x0 - 8, y0], [x0 - 8, y0 + w[0]]], 'green', at(0), 5); s.say('B', x0 - 20, y0 + w[0] / 2, at(0), 'green', 15, 'center', true); s.say('C: the pink cells', x0, y0 + S + 18, at(1), 'pink', 14);
      const f = 1 - end, c = p * p + (1 - p) * (1 - p); ['A and B', 'A and C', 'B and C'].forEach((t, i) => s.say(`${t}: ¼ = ½ · ½`, 232, 70 + i * 26, pr * f * clamp(at(2) * 3.4 - i), which === i ? 'yellow' : 'ink', 14)); s.say('all three: ¼', 232, 164, at(3) * f, 'yellow', 15, 'left', true); s.say('not ½ · ½ · ½ = ⅛', 232, 186, at(3) * f, 'red', 14); s.say('pairs and triples', 232, 226, at(4) * f, 'ink', 14); s.say('all have to pass', 232, 246, at(4) * f, 'ink', 14);
      if (end > 0) { s.say(`P(C) = ${fix(c)}`, 232, 90, end, 'pink', 16, 'left', true); s.say(`P(C given A) = ${fix(p)}`, 232, 120, end, 'blue', 15, 'left', true); s.say(Math.abs(c - p) < 0.004 ? 'A says nothing' : 'A says something', 232, 156, end, Math.abs(c - p) < 0.004 ? 'green' : 'red', 15, 'left', true); }
    },
  },
  '4.6': {
    title: 'One cause explains the other away',
    beats: [
      { say: 'An alarm goes off if there is a burglar or if the earth shakes. The two have nothing to do with each other, and each has chance 0.1.' },
      { say: 'The alarm rings. Only the coloured part of the square is left, 0.19 of it. The burglar has 0.10 of that: his chance has jumped from 0.1 to 0.53.' },
      { say: 'Then the radio reports an earthquake. Keep only its strip. In there the burglar has one tenth again: back to 0.1.' },
      { say: 'The alarm needed a cause, and now it has one. The earthquake explains the alarm away. Given the alarm, two independent causes have become rivals.' },
      { say: 'So conditioning can make a link as well as break one. A common cause links its effects until you know it. A common effect links its causes once you know it.' },
      { say: 'Move both chances and follow the burglar: before the alarm, after it, and after the news.' },
    ],
    controls: [{ id: 'b', label: 'burglar', min: 0.05, max: 0.5, step: 0.05, value: 0.1 }, { id: 'e', label: 'earthquake', min: 0.05, max: 0.5, step: 0.05, value: 0.1 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), b = knob(end, v.b, 0.4, 0.1), e = end > 0 ? v.e : 0.1, S = 200, x0 = 24, y0 = 40, w = b * S, h = e * S, al = Math.max(at(1), end), nw = at(2) * (1 - at(3)) * (1 - end), post = b / (b + e - b * e);
      s.box(x0, y0, S, S, 'soft', at(0), 0.05 * (1 - al)); s.box(x0, y0, w, S, 'blue', at(0), 0.5 * (1 - 0.85 * nw)); s.box(x0 + w, y0 + S - h, S - w, h, 'yellow', at(0), 0.45); s.box(x0, y0 + S - h, w, h, 'green', Math.max(at(1), 0.01), 0.7); s.say('burglar', x0, y0 - 14, at(0), 'blue', 14, 'left', true); s.say('earthquake', x0 + S, y0 + S + 16, at(0), 'yellow', 14, 'right', true); s.say('no alarm', x0 + (S + w) / 2, y0 + (S - h) / 2, at(0), 'soft', 13, 'center');
      const rows = [['at first', b, at(0)], ['alarm', post, al], ['and earthquake', b, Math.max(at(2), end)]]; rows.forEach(([t, q, o], i) => { const y = 64 + i * 60; s.say(t, 246, y - 14, o, 'soft', 13); s.box(246, y, 130, 18, 'soft', o, 0.06); s.bar(246, y + 18, Math.max(1, 130 * q * o), 18, 'blue', o); s.say(fix(q), 246 + 130 * q + (q > 0.7 ? -6 : 6), y + 9, o, 'ink', 14, q > 0.7 ? 'right' : 'left', true); }); s.say('chance of a burglar', 246, 22, at(0), 'blue', 13);
      s.say('rivals now', 246, 244, at(3) * (1 - at(4)) * (1 - end), 'red', 14, 'left', true); const c = at(4) * (1 - end); [[262, 'cause', 1], [340, 'effect', -1]].forEach(([x, t, d]) => { s.dot(x, 250 - d * 10, 'yellow', c, 6); [-14, 14].forEach((k) => { s.dot(x + k, 250 + d * 14, 'soft', c, 5); if (d > 0) s.arrow([x + k * 0.2, 250 - d * 6], [x + k * 0.8, 250 + d * 8], 'soft', c, 1.5); else s.arrow([x + k * 0.8, 250 + d * 10], [x + k * 0.25, 250 - d * 6 - 0], 'soft', c, 1.5); }); s.say(`common ${t}`, x, 282, c, 'ink', 11.5, 'center'); });
    },
  },
  '4.7': {
    title: 'Two children, and how you came to know',
    beats: [
      { say: 'Families with two children: older and younger, each a boy or a girl. Four kinds of family, equally many of each.' },
      { say: '“The older one is a boy.” That leaves two kinds, and one of them has two boys: $\\frac12$.' },
      { say: '“At least one is a boy.” Now three kinds are left: $\\frac13$. The sentence says less about each child, but about the family it keeps the two mixed kinds.' },
      { say: 'But suppose you meet one of the children, by chance, and it is a boy. In a mixed family you would have met the girl half of the time. So mixed families count half: $\\frac{1}{1 + \\frac12 + \\frac12} = \\frac12$.' },
      { say: 'Same words, “there is a boy”, two answers. Ask how the news reached you, and what else you might have heard.' },
      { say: 'Move the chance that a mixed family shows you its boy. At 100% you are back at $\\frac13$.' },
    ],
    controls: [{ id: 'q', label: 'mixed family shows the boy', min: 0, max: 1, step: 0.05, value: 0.5, format: (x) => pct(x, 0) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), older = at(1) * (1 - at(2)), any = at(2) * (1 - at(3)) * (1 - end), meet = Math.max(at(3), end), q = knob(end, v.q, 1, 0.5), W = 96;
      ['B', 'G'].forEach((a, i) => ['B', 'G'].forEach((b, j) => { const x = 40 + i * W, y = 50 + j * W, out = older * (i ? 1 : 0) + any * (i && j ? 1 : 0) + meet * (i && j ? 1 : 0), part = i !== j ? mix(1, q, meet) : 1, o = at(0) * (1 - 0.85 * clamp(out)); s.box(x + 2, y + 2, W - 4, W - 4, 'soft', o, 0.05); s.box(x + 2, y + 2 + (W - 4) * (1 - part), W - 4, (W - 4) * part, i === 0 && j === 0 ? 'green' : 'blue', o * Math.max(older, any, meet, 0.4), i === 0 && j === 0 ? 0.6 : 0.4, 0); s.say(a, x + 32, y + W / 2, o, 'ink', 20, 'center', true); s.say(b, x + 64, y + W / 2, o, 'ink', 20, 'center', true); })); s.say('older boy', 88, 36, at(0), 'soft', 12, 'center'); s.say('older girl', 184, 36, at(0), 'soft', 12, 'center'); s.say('B boy, G girl. The older one first.', 40, 258, at(0), 'soft', 12);
      s.say('the older is a boy', 250, 70, at(1) * (1 - end), 'ink', 13); s.say('1 of 2', 250, 92, at(1) * (1 - end), 'yellow', 18, 'left', true); s.say('at least one boy', 250, 124, at(2) * (1 - end), 'ink', 13); s.say('1 of 3', 250, 146, at(2) * (1 - end), 'yellow', 18, 'left', true); s.say('you met a boy', 250, 178, at(3) * (1 - end), 'ink', 13); s.say('1 of 1 + ½ + ½', 250, 200, at(3) * (1 - end), 'yellow', 17, 'left', true); s.say('same words, other news', 200, 284, at(4) * (1 - end), 'pink', 15, 'center', true);
      if (end > 0) { s.say('two boys:', 250, 100, end, 'ink', 14); s.say(fix(1 / (1 + 2 * q), 3), 250, 130, end, 'yellow', 26, 'left', true); s.say(`1 ÷ (1 + 2 · ${fix(q)})`, 250, 160, end, 'soft', 14); }
    },
  },
  '4.8': {
    title: 'A smaller world with the same rules',
    beats: [
      { say: 'Two dice. You learn that the sum is at least 9. Ten cells are left, and everything else is gone.' },
      { say: 'The ten are the whole world now. Divide every chance by $\\frac{10}{36}$, and the new ones add up to 1 again.' },
      { say: 'So all the rules hold inside. Separate pieces still add, and $P(\\text{not } A \\mid B) = 1 - P(A \\mid B)$.' },
      { say: 'Only the front may change, never the back. $P(A \\mid B)$ and $P(A \\mid \\text{not } B)$ live in two different worlds, and they needn’t add up to 1.' },
      { say: 'And you can cut again: first $B$, then $C$, “the second die shows 4 or more”. The world left is $B \\cap C$, in whatever order the news came.' },
      { say: 'Move the border of the sum. $A$ is “the first die shows 6”.' },
    ],
    controls: [{ id: 'k', label: 'sum at least', min: 2, max: 12, step: 1, value: 9 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? v.k : 9, S = 32, x0 = 28, y0 = 40, cut = at(0), two = at(4) * (1 - end), cells = range(1, 6).flatMap((i) => range(1, 6).map((j) => [i, j])), B = cells.filter(([i, j]) => i + j >= k), A = B.filter(([i]) => i === 6), out = cells.filter(([i, j]) => i + j < k), A2 = out.filter(([i]) => i === 6);
      cells.forEach(([i, j]) => { const inB = i + j >= k, isA = i === 6, keep = inB && (two === 0 || j >= 4), other = at(3) * (1 - at(4)) * (1 - end); s.box(x0 + (i - 1) * S + 1.5, y0 + (6 - j) * S + 1.5, S - 3, S - 3, isA ? 'yellow' : inB ? 'blue' : 'soft', keep ? 1 : inB ? 1 - 0.75 * two : 1 - 0.8 * cut * (1 - other), isA ? 0.5 : inB ? 0.4 : 0.12); }); s.say('first die →', x0, y0 + 6 * S + 16, 1, 'soft', 12); s.say(`sum at least ${k}`, x0, 24, cut, 'blue', 14, 'left', true);
      const X = 244, n = B.length; s.say(`${n} cell${n === 1 ? '' : 's'}, each`, X, 60, Math.max(at(1), end) * (1 - two), 'ink', 14); g.tex(`\\frac{1/36}{${n}/36} = \\frac{1}{${n}}`, [X, 90], { size: 17, align: 'left', c: 'blue', o: Math.max(at(1), end) * (1 - two) }); s.say(`P(A | B) = ${A.length}/${n}`, X, 130, Math.max(at(2), end) * (1 - two), 'yellow', 15, 'left', true); s.say(`P(not A | B) = ${n - A.length}/${n}`, X, 154, Math.max(at(2), end) * (1 - two), 'blue', 14); if (out.length) s.say(`P(A | not B) = ${A2.length}/${out.length}`, X, 190, Math.max(at(3), end) * (1 - two), 'red', 14); s.say(out.length ? 'another world' : '', X, 210, Math.max(at(3), end) * (1 - two), 'soft', 12);
      s.say('and the second', X, 90, two, 'ink', 14); s.say('die shows 4 or more:', X, 110, two, 'ink', 14); s.say(`${B.filter(([, j]) => j >= 4).length} cells left`, X, 140, two, 'yellow', 17, 'left', true); s.say('in either order', X, 166, two, 'soft', 13);
    },
  },
  '5.4': {
    title: 'What the test says, and what the court hears',
    beats: [
      { say: '1000 people, 20 of them ill. A good test finds 90% of the ill: that share is its sensitivity. Here 18 of 20.' },
      { say: 'It clears 95% of the healthy: that share is its specificity. Of 980 healthy people it still flags 49.' },
      { say: 'Both numbers look along one group. The patient asks the other way: I was flagged, am I ill? $\\frac{18}{18 + 49} = 27\\%$.' },
      { say: 'In court the same slip has a name. “Only 1 innocent person in 10 000 would match” is $P(\\text{match} \\mid \\text{innocent})$. The jury hears $P(\\text{innocent} \\mid \\text{match})$: the prosecutor’s fallacy.' },
      { say: 'In a city of a million, 100 innocent people match as well. With no other evidence, the accused is one among 101.' },
      { say: 'Move how common the illness is, and the specificity. Which one rescues the test?' },
    ],
    controls: [{ id: 'd', label: 'ill in 1000', min: 5, max: 400, step: 5, value: 20 }, { id: 's', label: 'specificity', min: 0.8, max: 1, step: 0.01, value: 0.95, format: (x) => pct(x, 0) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), d = Math.round(knob(end, v.d, 200, 20)), sp = end > 0 ? v.s : 0.95, tp = 0.9 * d, fp = (1 - sp) * (1000 - d), court = at(3) * (1 - end), o = 1 - court, wi = Math.max(8, (d / 1000) * 220), X = 36, H = 190, Y = 44;
      s.box(X, Y, wi, H, 'red', at(0) * o, 0.12); s.box(X, Y, wi, H * 0.9 * at(0), 'red', at(0) * o, 0.65, 0); s.box(X + wi, Y, 220 - wi, H, 'blue', at(0) * o, 0.08); s.box(X + wi, Y, 220 - wi, H * (1 - sp) * Math.max(at(1), end), 'yellow', Math.max(at(1), end) * o, 0.7, 0); s.say('ill', X + wi / 2, Y - 14, at(0) * o, 'red', 13, 'center'); s.say('healthy', X + (220 + wi) / 2, Y - 14, at(0) * o, 'blue', 13, 'center');
      s.say(`flagged, ill: ${fix(tp, 0)}`, 268, 70, at(0) * o, 'red', 13); s.say('sensitivity 90%', 268, 90, at(0) * o * (1 - end), 'soft', 12); s.say(`and healthy: ${fix(fp, 0)}`, 268, 124, Math.max(at(1), end) * o, 'yellow', 13); s.say(`specificity ${pct(sp, 0)}`, 268, 144, Math.max(at(1), end) * o * (1 - end), 'soft', 12); s.say('flagged: ill?', 268, 184, Math.max(at(2), end) * o, 'ink', 14); s.say(pct(tp / (tp + fp), 0), 268, 212, Math.max(at(2), end) * o, 'green', 24, 'left', true);
      const two = court * (1 - at(4)); s.box(40, 124, 320, 30, 'blue', two, 0.15); s.box(40, 124, 5, 30, 'yellow', two, 0.9, 0); s.say('all the innocent: a sliver matches', 40, 168, two, 'blue', 13); s.box(40, 200, 320, 30, 'yellow', two, 0.35); s.say('all who match: how many are innocent?', 40, 244, two, 'yellow', 13);
      if (court > 0) { s.say('match, given innocent', 40, 50, court, 'blue', 15, 'left', true); s.say('1 in 10 000', 360, 50, court, 'blue', 15, 'right', true); s.say('innocent, given match', 40, 80, court, 'red', 15, 'left', true); s.say(at(4) > 0.5 ? '100 in 101' : 'not the same thing', 360, 80, court, 'red', 15, 'right', true); range(0, 100).forEach((i) => s.dot(50 + (i % 20) * 16, 124 + Math.floor(i / 20) * 22, i === 47 ? 'red' : 'yellow', at(4) * court * clamp(at(4) * 104 - i), 4.5)); s.say('everyone in the city who matches; one did it', 200, 256, at(4) * court, 'soft', 13, 'center'); }
    },
  },
  '5.5': {
    title: 'A prior of 0 never moves',
    beats: [
      { say: 'Three beliefs about a claim: 50%, 1%, and 0%. Each piece of evidence is ten times as likely if the claim is true.' },
      { say: 'In odds: 1 to 1, 1 to 99, and 0 to 1. Every piece multiplies the odds by 10. After three pieces the doubter is at 10 to 1, or 91%.' },
      { say: 'But 0 times 1000 is 0. Whoever starts at certainty can’t learn. So keep 0 and 1 for logic, and leave a little room: Cromwell’s rule.' },
      { say: 'Multiplying has no order. First the strong evidence and then the weak, or the other way round: the end is the same.' },
      { say: 'Counting shares runs into the same wall: 0 of 3 seen doesn’t mean “never”. Laplace adds one of each kind before dividing: $\\frac{0 + 1}{3 + 2} = \\frac15$.' },
      { say: 'Move the first belief and the number of pieces.' },
    ],
    controls: [{ id: 'p', label: 'first belief', min: 0, max: 0.5, step: 0.01, value: 0.01, format: (x) => pct(x, 0) }, { id: 'n', label: 'pieces of evidence', min: 0, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p0 = end > 0 ? v.p : 0.01, n = end > 0 ? v.n : 3, X = (k) => 60 + k * 48, Y = (p) => 210 - p * 160, post = (p, k) => (p === 0 ? 0 : (p * 10 ** k) / (p * 10 ** k + 1 - p)), ch = (1 - at(3)) * (1 - end) + end, up = Math.max(at(1), end);
      s.axis(60, 350, 210, range(0, 6).map((k) => [X(k), String(k)]), ch); s.up(60, 210, 44, [[Y(0), '0%'], [Y(0.5), '50%'], [Y(1), '100%']], ch); s.say('pieces of evidence', 350, 240, ch, 'soft', 12, 'right'); [[0.5, 'blue'], [p0, 'green'], [0, 'red']].forEach(([p, c]) => { s.dot(X(0), Y(p), c, ch * at(0), 6); s.line(range(0, n).map((k) => [X(k), Y(post(p, k))]), c, ch, 3, { upto: up }); range(1, n).forEach((k) => s.dot(X(k), Y(post(p, k)), c, ch * clamp(up * (n + 1) - k), 4.5)); }); s.say(`after ${n}: ${post(p0, n) > 0.999 ? 'over 99.9%' : pct(post(p0, n), 1)}`, 380, 24, ch * up, 'green', 15, 'right', true); s.say('0 stays 0', X(6) + 40, 196, ch * Math.max(at(2), end), 'red', 14, 'right', true);
      const m = at(3) * (1 - end) * (1 - at(4)); [['× 50', '× 2', 60], ['× 2', '× 50', 150]].forEach(([a, b, y], i) => { s.say('1 : 99', 40, y, m, 'soft', 15); s.arrow([96, y], [156, y], 'yellow', m, 2.5); s.say(a, 126, y - 14, m, 'yellow', 13, 'center'); s.say(i ? '2 : 99' : '50 : 99', 164, y, m, 'soft', 15); s.arrow([226, y], [286, y], 'yellow', clamp(m * 2 - 1), 2.5); s.say(b, 256, y - 14, m, 'yellow', 13, 'center'); s.say('100 : 99', 296, y, clamp(m * 2 - 1), 'green', 16, 'left', true); }); s.say('the same end', 200, 210, m, 'ink', 15, 'center');
      const l = at(4) * (1 - end); range(0, 4).forEach((i) => { const add = i > 2, x = 90 + i * 52; s.circle(x, 100, 18, i === 3 ? 'green' : 'red', l * (add ? clamp(l * 3 - 1) : 1), add ? 0.2 : 0.6); }); s.say('seen: 3 without', 116, 136, l, 'red', 13, 'center'); s.say('added: one with, one without', 272, 136, l, 'soft', 13, 'center'); s.say('0 of 3 becomes 1 of 5', 200, 190, l, 'yellow', 18, 'center', true);
    },
  },
  '6.5': {
    title: 'What makes a curve a distribution function?',
    beats: [
      { say: 'Walk along the axis and collect: $F(x) = P(X \\le x)$ is all the chance met so far. What must every such curve do?' },
      { say: 'Going right you can only collect more. So $F$ never falls. A dip would be an interval with a chance below 0.' },
      { say: 'Far left nothing is collected yet: 0. Far right, everything: 1. A curve that levels off at 0.9 has lost a tenth of the world.' },
      { say: 'At a jump the point itself counts, because of “$\\le$”. So the full dot is at the top. The height of the jump is $P(X = x)$.' },
      { say: 'And that is all. Any curve that never falls, runs from 0 to 1 and has its full dots on top belongs to some random variable.' },
      { say: 'Bend this one. Which settings break a rule?' },
    ],
    controls: [{ id: 'd', label: 'dip', min: -0.4, max: 0.4, step: 0.05, value: 0 }, { id: 'h', label: 'final height', min: 0.7, max: 1.2, step: 0.05, value: 1 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), bad1 = at(1) * (1 - at(2)) * (1 - end), bad2 = at(2) * (1 - at(3)) * (1 - end), d = end > 0 ? -v.d : 0, h = end > 0 ? v.h : 1, X = (x) => 40 + x * 33, Y = (y) => 236 - y * 170, F = (x, dip, top) => (x < 1 ? 0 : x < 4 ? ((x - 1) / 3) * 0.35 : x < 6 ? 0.6 + ((x - 4) / 2) * dip : x < 9 ? 0.6 + dip + ((x - 6) / 3) * (top - 0.6 - dip) : top), lo = (dip, top, c, o, dash) => { if (o <= 0) return; s.line(range(0, 40).map((i) => [X(i / 10), Y(F(i / 10 - 1e-9, dip, top))]), c, o, 3, { upto: clamp(at(0) * 2), dash }); s.line(range(40, 100).map((i) => [X(i / 10), Y(F(i / 10, dip, top))]), c, o, 3, { upto: clamp(at(0) * 2 - 1), dash }); };
      s.axis(40, 380, 236, [], 1); s.up(40, 236, 40, [[Y(0), '0'], [Y(1), '1']], 1); s.dash([[40, Y(1)], [380, Y(1)]], 'soft', 0.6, 1); s.say('x', 384, 250, 1, 'soft', 13, 'right'); lo(d, h, end > 0 && (d < 0 || Math.abs(h - 1) > 0.001 || h < 0.6 + d) ? 'red' : 'blue', 1); lo(-0.25, 1, 'red', bad1, true); lo(0, 0.9, 'red', bad2, true); s.say('a dip: not allowed', X(5.4), Y(0.2), bad1, 'red', 14, 'center', true); s.say('a tenth is missing', X(8.2), Y(0.45), bad2, 'red', 14, 'center', true);
      const j = Math.max(at(3), end); s.dot(X(4), Y(0.35), 'blue', j, 5, true); s.dot(X(4), Y(0.6), 'blue', j, 6); s.dash([[X(4), Y(0.35)], [X(4), Y(0.6)]], 'yellow', j, 2); s.say('P(X = 4) = 0.25', X(4) - 12, Y(0.52), j, 'yellow', 13, 'right');
      const ok = at(4) * (1 - end); ['never falls', 'from 0 to 1', 'full dot on top'].forEach((t, i) => s.say(`✓ ${t}`, 40 + i * 108, 272, ok * clamp(ok * 4 - i), 'green', 14)); if (end > 0) { const w = d < 0 ? 'it falls' : h < 0.6 + d ? 'it falls' : h < 0.999 ? 'chance is missing' : h > 1.001 ? 'more than 1' : 'a true distribution function'; s.say(w, 200, 274, end, w[0] === 'a' ? 'green' : 'red', 16, 'center', true); }
    },
  },
};
void total;
