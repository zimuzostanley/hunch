// Chapters 1 to 6, third pass: sections that had problems but no picture of the idea.
import { C, PIX, clamp, fix, memo, mix, pool, range, total, tour } from './tools.js';

const say = (g, s, x, y, o = 1, c = 'soft', size = 13, align = 'left', bold = false) => g.text(s, [x, y], { size, c, o, align, bold });
const FLIPS = memo((seed, p) => { const u = pool(seed); let k = 0; return range(0, 1999).map((i) => { k += u[i] < p ? 1 : 0; return k / (i + 1); }); });

export default {
  '1.3': {
    title: 'List every outcome, then count',
    beats: [
      { say: 'Flip a coin twice. The first flip branches in two, and so does the second. Each path from left to right is one outcome.' },
      { say: 'There are four paths: HH, HT, TH, TT. Together they are the sample space. HT and TH are different outcomes, although both have one head.' },
      { say: 'An event is a set of outcomes. “Exactly one head” holds two of the four paths.' },
      { say: 'If all paths are equally likely, each gets $\\frac14$. The four add up to 1, and no chance is below 0.' },
      { say: 'Paths don’t overlap, so chances of events are added up from their paths: $\\frac14 + \\frac14 = \\frac12$. That is why disjoint events add. In a long run, shares of the runs add in the same way.' },
      { say: 'Now bend the coin. The paths are still four, but no longer equal. Multiply along a path, and add over the paths of the event.' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.05, max: 0.95, step: 0.05, value: 0.7 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, v.p > 0.5 ? 0.2 : 0.8) : 0.5, X = [40, 150, 260], one = [[95, 'H', p], [205, 'T', 1 - p]], two = [[60, 'HH', p * p], [115, 'HT', p * (1 - p)], [180, 'TH', p * (1 - p)], [235, 'TT', (1 - p) ** 2]], ev = at(2), pr = Math.max(at(3), end);
      one.forEach(([y, s, q], i) => { g.line([[X[0], 148], [X[1], y]], { c: 'blue', w: 1 + 5 * q, upto: clamp(at(0) * 2) }); say(g, s, X[1] - 4, y - 15, clamp(at(0) * 2 - 0.8), 'ink', 15, 'center', true); if (end > 0) say(g, fix(q, 2), 78, y + (i ? 18 : -8), end, 'yellow', 12, 'center'); });
      two.forEach(([y, s, q], i) => { const hit = i === 1 || i === 2; g.line([[X[1], one[i >> 1][0]], [X[2], y]], { c: hit && ev > 0 ? 'green' : 'blue', w: 1 + 5 * (i % 2 ? 1 - p : p), upto: clamp(at(0) * 2 - 1) }); g.rect(X[2] + 8, y - 11, 34, 22, { c: hit ? 'green' : 'soft', w: 1.5, fill: hit ? 0.1 + 0.4 * ev : 0.1, o: at(1) }); say(g, s, X[2] + 25, y, at(1), 'ink', 14, 'center', true); g.rect(X[2] + 50, y - 7, 70 * q * (end > 0 ? 1 : pr), 14, { c: hit ? 'green' : 'blue', w: 0, fill: 0.8, o: pr }); say(g, fix(q, 2), X[2] + 55 + 70 * q, y, pr, 'yellow', 13); });
      say(g, 'exactly one head', 40, 270, ev, 'green', 14, 'left', true); const s = Math.max(at(4), end); say(g, `${fix(p * (1 - p), 2)} + ${fix(p * (1 - p), 2)} = ${fix(2 * p * (1 - p), 2)}`, 170, 270, s, 'green', 15, 'left', true); say(g, 'first flip', X[1], 24, at(0), 'soft', 12, 'center'); say(g, 'second flip', X[2], 24, at(0), 'soft', 12, 'center');
    },
  },
  '1.4': {
    title: 'A belief is a price you would take',
    beats: [
      { say: 'What does “70% heads” mean? One answer: flip on and on. The share of heads wanders, then settles near 0.7. This is a property of the coin.' },
      { say: 'But “70% that this team wins on Saturday” has no long run. The match is played once.' },
      { say: 'Second answer: a price. At 70% you think £70 is fair for a ticket that pays £100 if they win. The number measures your belief.' },
      { say: 'Can you choose any prices? Say you price “win” at £70 and “no win” at £45. Somebody sells you both. You pay £115.' },
      { say: 'Exactly one ticket pays: you get £100, whatever happens. You have lost £15 for sure. Beliefs whose prices don’t add up to 1 can be turned into a sure loss.' },
      { say: 'Move the two prices. Below 100 in total, others must buy from you and you lose again. Only prices that add up to 100 are safe. So beliefs obey the same rules as frequencies.' },
    ],
    controls: [{ id: 'a', label: 'price of “win”', min: 5, max: 95, step: 5, value: 70 }, { id: 'b', label: 'price of “no win”', min: 5, max: 95, step: 5, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), one = at(1), top = 1 - Math.max(at(2), end), f = FLIPS(141, 0.7), n = Math.round(mix(3, 400, at(0)));
      if (top > 0) { g.line([[50, 200], [370, 200]], { c: 'soft', w: 1, o: top }); g.line([[50, 40], [50, 200]], { c: 'soft', w: 1, o: top }); g.line([[50, 200 - 0.7 * 150], [370, 200 - 0.7 * 150]], { c: 'yellow', w: 1.5, dash: true, o: top }); say(g, '0.7', 28, 95, top, 'yellow'); say(g, 'share of heads', 56, 32, top, 'blue', 13); say(g, `${n} flips`, 366, 214, top, 'soft', 12, 'right'); g.line(range(0, n - 1).map((i) => [50 + 0.8 * i, 200 - 150 * f[i]]), { c: 'blue', w: 2, o: top * (1 - 0.6 * one) }); }
      if (one > 0 && top > 0) { g.rect(120, 238, 160, 34, { c: 'pink', w: 2, fill: 0.15, o: one * top }); say(g, 'Saturday: once', 200, 255, one * top, 'pink', 15, 'center', true); }
      const a = end > 0 ? tour(end, v.a, 50) : 70, b = end > 0 ? tour(end, v.b, 20) : 45, t = Math.max(at(2), end), u = Math.max(at(3), end), w = Math.max(at(4), end), k = 1.7, card = (x, s, pr, c, o) => { g.rect(x, 26, 150, 62, { c, w: 2, fill: 0.12, o }); say(g, `£100 if ${s}`, x + 75, 45, o, 'ink', 14, 'center', true); say(g, `your price £${Math.round(pr)}`, x + 75, 70, o, c, 14, 'center'); };
      card(40, 'win', a, 'blue', t); card(210, 'no win', b, 'green', u); g.rect(60, 120, a * k * t, 28, { c: 'blue', w: 0, fill: 0.7, o: t }); g.rect(60 + a * k, 120, b * k * u, 28, { c: 'green', w: 0, fill: 0.7, o: u }); say(g, 'pay', 52, 134, t, 'soft', 13, 'right'); say(g, `£${Math.round(u > 0.5 ? a + b : a)}`, 60, 110, t, 'yellow', 13, 'left', true);
      g.rect(60, 168, 100 * k * w, 28, { c: 'yellow', w: 0, fill: 0.6, o: w }); say(g, 'get', 52, 182, w, 'soft', 13, 'right'); const d = Math.round(100 - a - b); g.line([[60 + 100 * k, 114], [60 + 100 * k, 204]], { c: 'yellow', w: 1.5, dash: true, o: w }); say(g, d < 0 ? `buy both: you lose £${-d}, win or no win` : d > 0 ? `sell both: you lose £${d}, win or no win` : 'no sure loss: the prices add up to 100', 200, 232, w, d ? 'red' : 'green', 15, 'center', true);
    },
  },
  '2.4': {
    title: 'Why we divide by k factorial',
    beats: [
      { say: 'Draw 3 of 5 letters, one after another. The first can be any of 5, then 4 are left, then 3. Each branch splits again, so the stages multiply.' },
      { say: 'That makes $5 \\cdot 4 \\cdot 3 = 60$ ordered lists. Here they all are.' },
      { say: 'If only the hand counts, then ABC, ACB, BAC, BCA, CAB and CBA are the same hand. Push equal hands into one column.' },
      { say: 'Every column holds 6 lists, because 3 letters can be ordered in $3! = 6$ ways. No column is taller than another.' },
      { say: 'So there are $60 \\div 6 = 10$ hands. That is $\\binom{5}{3}$: count the lists, divide by the orders of one hand.' },
      { say: 'Equal letters work alike. AAB has 6 orders if the As are marked, but swapping two equal As changes nothing: $6 \\div 2 = 3$ words.' },
      { say: 'Change how many letters are drawn. The lists grow fast, but so do the columns.' },
    ],
    controls: [{ id: 'k', label: 'letters drawn', min: 1, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), k = end > 0 ? Math.round(tour(end, v.k, v.k > 2 ? 1 : 4)) : 3, L = 'ABCDE', lists = range(0, 5 ** k - 1).map((i) => range(0, k - 1).map((j) => Math.floor(i / 5 ** (k - 1 - j)) % 5)).filter((t) => new Set(t).size === k), hand = (t) => [...t].sort().join(''), hands = [...new Set(lists.map(hand))].sort(), F = lists.length / hands.length;
      const swap = at(5) * (1 - (end > 0 ? 1 : 0)), all = (1 - swap), move = Math.max(at(2), end), cols = 12, count = {};
      if (at(1) < 1 && end === 0) { const o = 1 - at(1), X = [60, 160, 260]; range(0, 4).forEach((i) => { const y = 60 + 40 * i; g.line([[20, 140], [X[0], y]], { c: 'blue', w: 2, o, upto: clamp(at(0) * 3) }); say(g, L[i], X[0] + 8, y, o * clamp(at(0) * 3 - 0.6), 'ink', 15, 'center', true); }); range(0, 3).forEach((i) => { const y = 75 + 40 * i; g.line([[X[0] + 18, 60], [X[1], y]], { c: 'green', w: 2, o, upto: clamp(at(0) * 3 - 1) }); say(g, 'BCDE'[i], X[1] + 8, y, o * clamp(at(0) * 3 - 1.6), 'ink', 15, 'center', true); }); range(0, 2).forEach((i) => { const y = 90 + 40 * i; g.line([[X[1] + 18, 75], [X[2], y]], { c: 'yellow', w: 2, o, upto: clamp(at(0) * 3 - 2) }); say(g, 'CDE'[i], X[2] + 8, y, o * clamp(at(0) * 3 - 2.5), 'ink', 15, 'center', true); }); say(g, '5 ways', 60, 262, o * clamp(at(0) * 3), 'blue', 14, 'center', true); say(g, '4 ways', 160, 262, o * clamp(at(0) * 3 - 1), 'green', 14, 'center', true); say(g, '3 ways', 260, 262, o * clamp(at(0) * 3 - 2), 'yellow', 14, 'center', true); }
      const on = Math.max(at(1), end) * all; if (on > 0) lists.forEach((t, i) => { const h = hands.indexOf(hand(t)), row = (count[h] = (count[h] ?? -1) + 1), few = hands.length <= 5, w = few ? 72 : 37, a = [18 + (i % cols) * 31, 24 + Math.floor(i / cols) * 17], b = [(few ? 24 : 18) + h * w, 20 + row * (F > 10 ? 9.6 : 22)], p = mix(a, b, move), s = t.map((x) => L[x]).join(''); if (F > 10 && move > 0.5) g.rect(p[0], p[1], 40, 7, { c: 'blue', w: 0, fill: 0.7, o: on }); else if (lists.length < 100) g.text(s, p, { size: 11, mono: true, c: h === 0 ? 'yellow' : 'ink', align: 'left', o: on }); });
      const b = Math.max(at(3), end) * all; say(g, `each column: ${k}! = ${F}`, 24, 262, b, 'yellow', 14, 'left', true); const c = Math.max(at(4), end) * all; say(g, `${lists.length} ÷ ${F} = ${hands.length} hands`, 376, 262, c, 'green', 16, 'right', true);
      if (swap > 0) [['A₁A₂B', 'A₂A₁B', 'AAB'], ['A₁BA₂', 'A₂BA₁', 'ABA'], ['BA₁A₂', 'BA₂A₁', 'BAA']].forEach(([p, q, w], i) => { const x = 85 + 115 * i; g.rect(x - 44, 60, 88, 70, { c: 'blue', w: 1.5, fill: 0.1, o: swap }); say(g, p, x, 82, swap, 'ink', 17, 'center'); say(g, q, x, 110, swap, 'ink', 17, 'center'); g.arrow([x, 140], [x, 180], { c: 'yellow', o: swap, w: 2 }); say(g, w, x, 204, swap, 'yellow', 20, 'center', true); }); say(g, '6 marked orders, 3 words', 200, 250, swap, 'soft', 14, 'center');
    },
  },
  '2.5': {
    title: 'One grid, four ways to count draws',
    beats: [
      { say: 'Draw two balls from four. Rows are the first ball, columns the second. Every cell is a pair.' },
      { say: 'Put the first ball back, and note the order. Every cell can happen: $4 \\cdot 4 = 16$.' },
      { say: 'Keep the first ball out. Then the same ball can’t come twice, and the diagonal goes: $4 \\cdot 3 = 12$.' },
      { say: 'Forget the order too. (1, 3) and (3, 1) are one hand, so half of these cells remain: $\\binom42 = 6$.' },
      { say: 'Last case: put back, forget the order. The diagonal returns, and the halves still merge: $6 + 4 = 10$. This is stars and bars.' },
      { say: 'A warning. These 10 are not equally likely: “1 and 3” stands for two cells, “2 and 2” for only one. For chances, count cells that are equally likely.' },
      { say: 'Change the number of balls and see how the four counts grow.' },
    ],
    controls: [{ id: 'n', label: 'balls', min: 2, max: 7, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), n = end > 0 ? Math.round(tour(end, v.n, v.n > 4 ? 2 : 7)) : 4, s = Math.min(48, 200 / n), ox = 34, oy = 40, last = Math.max(at(4), end), noDiag = Math.max(at(2) - at(4), 0) * (end > 0 ? 0 : 1), half = Math.max(at(3), end), warn = at(5) * (end > 0 ? 0 : 1);
      range(0, n - 1).forEach((i) => { say(g, String(i + 1), ox - 12, oy + (i + 0.5) * s, at(0), 'soft', 13, 'center'); say(g, String(i + 1), ox + (i + 0.5) * s, oy - 12, at(0), 'soft', 13, 'center'); range(0, n - 1).forEach((j) => { const diag = i === j, low = i > j, o = clamp(at(0) * n * n - (i * n + j)) * (diag ? 1 - 0.88 * noDiag : low ? 1 - 0.88 * half : 1); g.rect(ox + j * s + 1.5, oy + i * s + 1.5, s - 3, s - 3, { c: diag ? 'yellow' : 'blue', w: 1.2, fill: warn > 0 && !diag && !low ? 0.3 + 0.5 * warn : 0.3, o }); if (warn > 0 && !low) say(g, diag ? '1' : '2', ox + (j + 0.5) * s, oy + (i + 0.5) * s, warn, 'ink', 14, 'center', true); }); });
      const rows = [[1, 'put back, order counts', `${n}² = ${n * n}`], [2, 'keep out, order counts', `${n}·${n - 1} = ${n * (n - 1)}`], [3, 'keep out, order ignored', String((n * (n - 1)) / 2)], [4, 'put back, order ignored', String((n * (n + 1)) / 2)]];
      rows.forEach(([i, t, x], k) => { const o = Math.max(at(i), end); say(g, t, 250, 54 + k * 48, o, 'soft', 12); say(g, x, 250, 72 + k * 48, o, ['blue', 'blue', 'green', 'yellow'][k], 17, 'left', true); }); say(g, 'number of equally likely cells behind each hand', 34, 268, warn, 'ink', 13);
    },
  },
  '2.6': {
    title: 'In or out: subsets as rows of switches',
    beats: [
      { say: 'Take 4 things. To choose a subset, go through them and say in or out each time. Every subset is a row of 4 switches.' },
      { say: 'Each switch has two positions, so there are $2^4 = 16$ rows.' },
      { say: 'Now sort the rows by how many switches are on. The heaps have 1, 4, 6, 4 and 1 rows: the numbers $\\binom4k$.' },
      { say: 'Same rows, counted twice. So a row of Pascal’s triangle adds up to a power of 2: $1 + 4 + 6 + 4 + 1 = 16$.' },
      { say: 'Turn every switch round. Each row with $k$ on becomes one with $4 - k$ on. The heaps swap places, so they are symmetric: $\\binom41 = \\binom43$.' },
      { say: 'Try other numbers of things. The total doubles with each one, because every old row appears twice: once with the new switch off, once with it on.' },
    ],
    controls: [{ id: 'n', label: 'things', min: 1, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, v.n > 3 ? 1 : 6)) : 4, N = 2 ** n, sort = Math.max(at(2), end), flip = end > 0 ? 0 : at(4), seen = {}, s = n > 5 ? 7 : n > 4 ? 9.5 : 13, rowH = n > 5 ? 10 : n > 4 ? 18 : 26, half = Math.ceil(N / 2), per = Math.max(8, Math.ceil(N / 4));
      range(0, N - 1).forEach((i) => { const bits = range(0, n - 1).map((j) => (i >> (n - 1 - j)) & 1), k = total(bits), at0 = (seen[k] = (seen[k] ?? -1) + 1), W = n * s + 6, a = [26 + Math.floor(i / per) * 92, 26 + (i % per) * Math.min(26, 200 / per)], cw = 372 / (n + 1), col = (q) => 16 + (q + 0.5) * cw - (n * s) / 2, b = [mix(col(k), col(n - k), flip), 210 - at0 * rowH], p = mix(a, b, sort), o = i === 0 ? 1 : clamp(Math.max(at(1), end) * N - i + 1), first = i === 0 && !(at(1) > 0) && end === 0; void W; void half; bits.forEach((x, j) => { const on = mix(x, 1 - x, flip); g.rect(p[0] + j * s, p[1], s - 2, Math.min(s - 2, rowH - 2), { c: on > 0.5 ? 'yellow' : 'blue', w: 1, fill: 0.12 + 0.75 * on, o: first ? clamp(at(0) * n - j) : o }); }); });
      const h = Math.max(at(2), end), cw = 372 / (n + 1); range(0, n).forEach((k) => { say(g, String(C(n, k)), 16 + (k + 0.5) * cw, 236, h, 'green', 16, 'center', true); say(g, `${k} on`, 16 + (k + 0.5) * cw, 256, h, 'soft', 12, 'center'); }); const t = Math.max(at(3), end); say(g, `${range(0, n).map((k) => C(n, k)).join(' + ')} = ${N}`, 200, 282, t, 'ink', 15, 'center', true);
    },
  },
  '3.4': {
    title: 'Three sizes of world, one rule book',
    beats: [
      { say: 'Two dice: a world with 36 outcomes. An event is a region of it. Here $A$ is “sum at least 9” and $B$ is “the first die is even”.' },
      { say: '“Or” joins the regions, “and” keeps their overlap, “not” takes the rest. Event language is set language.' },
      { say: 'All 36 are equally likely, so a chance is a count: $P(A) = \\frac{10}{36}$. This works only when a world is finite and fair.' },
      { say: 'Next, a world with endless outcomes in a list: the flip that brings the first head. They can’t be equally likely. The weights $\\frac12, \\frac14, \\frac18, \\dots$ shrink, and still add up to 1.' },
      { say: 'Last, a point on a line. There are too many outcomes for a list, and each single one has chance 0. Here chances belong to intervals: length takes the place of counting.' },
      { say: 'One rule book covers all three: nothing is below 0, the whole is 1, and separate pieces add, even endlessly many in a list. Move the interval’s ends.' },
    ],
    controls: [{ id: 'a', label: 'left end', min: 0, max: 0.5, step: 0.05, value: 0.2 }, { id: 'b', label: 'right end', min: 0.5, max: 1, step: 0.05, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), d = 1 - Math.max(at(3), at(4), end), s = 32, ox = 30, oy = 40, sets = at(1), cnt = at(2);
      if (d > 0) { range(1, 6).forEach((i) => range(1, 6).forEach((j) => { const A = i + j >= 9, B = i % 2 === 0, p = [ox + (i - 0.5) * s, oy + (6.5 - j) * s], o = d * clamp(at(0) * 37 - ((i - 1) * 6 + j)); g.rect(p[0] - s / 2 + 2, p[1] - s / 2 + 2, s - 4, s - 4, { c: A && B ? 'green' : A ? 'blue' : B ? 'yellow' : 'soft', w: 1, fill: A || B ? 0.45 : 0.06, o: o * (cnt > 0 && !A ? 1 - 0.7 * cnt : 1) }); })); say(g, 'first die →', ox, oy + 6 * s + 18, d, 'soft', 12); [['A or B', '22 cells', 'ink'], ['A and B', '6 cells', 'green'], ['not A', '26 cells', 'soft']].forEach(([t, x, c], i) => { const o = d * clamp(sets * 3 - i); say(g, t, 250, 62 + i * 40, o * (1 - cnt), c, 15, 'left', true); say(g, x, 320, 62 + i * 40, o * (1 - cnt), 'soft', 13); }); say(g, 'P(A) = 10/36', 250, 110, d * cnt, 'blue', 18, 'left', true); say(g, 'A', 214, 26, d, 'blue', 15, 'center', true); say(g, 'B', 78, 26, d, 'yellow', 15, 'center', true); }
      const e = Math.max(at(3) - at(4), 0) * (end > 0 ? 0 : 1); if (e > 0) { let x = 30; range(1, 9).forEach((k) => { const w = 340 / 2 ** k, o = clamp(at(3) * 9 - k + 1) * e; g.rect(x, 190, w, 40, { c: k % 2 ? 'blue' : 'green', w: 1, fill: 0.5, o }); if (k < 5) { g.rect(40 + (k - 1) * 70, 160 - 220 / 2 ** k, 40, 220 / 2 ** k, { c: k % 2 ? 'blue' : 'green', w: 0, fill: 0.7, o }); say(g, `flip ${k}: 1/${2 ** k}`, 60 + (k - 1) * 70, 172, o, 'soft', 11, 'center'); } x += w; }); say(g, 'all pieces fill exactly 1', 200, 250, e, 'ink', 14, 'center'); say(g, '… and so on, for ever', 370, 60, e, 'soft', 13, 'right'); }
      const f = Math.max(at(4), end); if (f > 0) { const a = end > 0 ? tour(end, v.a, 0.45) : 0.2, b = end > 0 ? tour(end, v.b, 0.95) : 0.6, X = (x) => 40 + 320 * x; g.line([[X(0), 140], [X(1), 140]], { c: 'soft', w: 3, o: f }); g.rect(X(a), 124, (b - a) * 320, 32, { c: 'blue', w: 0, fill: 0.6, o: f }); [0, 1].forEach((x) => say(g, String(x), X(x), 172, f, 'soft', 13, 'center')); g.dot([X(0.77), 140], { c: 'red', r: 4, o: f }); say(g, 'one point: chance 0', X(0.77), 106, f, 'red', 13, 'center'); say(g, `chance of the interval = its length = ${fix(b - a, 2)}`, 200, 210, f, 'blue', 15, 'center', true); }
    },
  },
  '4.3': {
    title: 'A tree is a square cut twice',
    beats: [
      { say: 'It rains tomorrow with chance 0.3. Draw all of tomorrow as a square and cut it: 30% rain, 70% dry.' },
      { say: 'If it rains, the bus is late with chance 0.8. So colour 80% of the rain strip. If dry, it is late with chance 0.1.' },
      { say: 'Each coloured piece is a width times a height: $0.3 \\cdot 0.8 = 0.24$. That is the multiplication rule: $P(R \\cap L) = P(R)\\,P(L \\mid R)$.' },
      { say: 'The bus is late in two separate ways. Add the pieces: $0.24 + 0.07 = 0.31$. That is the law of total probability.' },
      { say: 'So the total is an average of 0.8 and 0.1, each counted by its width. It always lies between the two.' },
      { say: 'A third stage would cut each piece again, so three factors multiply. Move the numbers and watch where the average goes.' },
    ],
    controls: [{ id: 'p', label: 'chance of rain', min: 0.05, max: 0.95, step: 0.05, value: 0.3 }, { id: 'a', label: 'late if rain', min: 0, max: 1, step: 0.05, value: 0.8 }, { id: 'b', label: 'late if dry', min: 0, max: 1, step: 0.05, value: 0.1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.8) : 0.3, a = end > 0 ? v.a : 0.8, b = end > 0 ? v.b : 0.1, S = 200, ox = 24, oy = 250, cut = at(0), up = Math.max(at(1), end), T = p * a + (1 - p) * b, lev = Math.max(at(4), end);
      g.rect(ox, oy - S, S, S, { c: 'soft', w: 1.5, fill: 0.03 }); g.rect(ox, oy - S, S * p * cut, S, { c: 'blue', w: 1, fill: 0.12 }); g.rect(ox, oy - S * a * up, S * p, S * a * up, { c: 'blue', w: 0, fill: 0.7 }); g.rect(ox + S * p, oy - S * b * up, S * (1 - p), S * b * up, { c: 'yellow', w: 0, fill: 0.7, o: up }); say(g, 'rain', ox + (S * p) / 2, 264, cut, 'blue', 13, 'center'); say(g, 'dry', ox + S * p + (S * (1 - p)) / 2, 264, cut, 'yellow', 13, 'center'); say(g, fix(p, 2), ox + (S * p) / 2, 280, cut, 'soft', 12, 'center'); say(g, fix(1 - p, 2), ox + S * p + (S * (1 - p)) / 2, 280, cut, 'soft', 12, 'center');
      g.line([[ox, oy - S * T], [ox + S, oy - S * T]], { c: 'red', w: 2.5, dash: true, o: lev });
      const o1 = Math.max(at(2), end), o2 = Math.max(at(3), end), X = 246; say(g, `late if rain: ${fix(a, 2)}`, X, 60, up, 'blue', 13); say(g, `late if dry: ${fix(b, 2)}`, X, 80, up, 'yellow', 13); say(g, `${fix(p, 2)} × ${fix(a, 2)} = ${fix(p * a, 3)}`, X, 120, o1, 'blue', 14, 'left', true); say(g, `${fix(1 - p, 2)} × ${fix(b, 2)} = ${fix((1 - p) * b, 3)}`, X, 142, o1, 'yellow', 14, 'left', true); g.line([[X, 156], [X + 130, 156]], { c: 'soft', w: 1, o: o2 }); say(g, `late: ${fix(T, 3)}`, X, 172, o2, 'red', 17, 'left', true); say(g, 'red: the average height', X, 206, lev, 'red', 12);
    },
  },
  '4.4': {
    title: 'Tied together, until you know the coin',
    beats: [
      { say: 'A bag holds two bent coins. One lands heads 90% of the time, the other 20%. You draw one, unseen, and flip it twice.' },
      { say: 'Suppose you knew it was the first coin. Then the flips are independent: heads fills 0.9 of the square across and 0.9 up, whatever the other did.' },
      { say: 'The same holds for the second coin, with 0.2. Within each square the cuts are straight. This is called conditional independence, given the coin.' },
      { say: 'But you don’t know the coin. Lay the two squares on top of each other, half and half. The cut is no longer straight.' },
      { say: 'After one head, the second is heads with chance $\\frac{0.81 + 0.04}{0.9 + 0.2} \\approx 0.77$, not 0.55. The first flip told you about the coin, and the coin tells you about the second.' },
      { say: 'Make the coins alike and the tie vanishes. Make them differ and it tightens.' },
    ],
    controls: [{ id: 'a', label: 'first coin: chance of heads', min: 0.05, max: 0.95, step: 0.05, value: 0.9 }, { id: 'b', label: 'second coin', min: 0.05, max: 0.95, step: 0.05, value: 0.2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 0.5) : 0.9, b = end > 0 ? tour(end, v.b, 0.5) : 0.2, S = 100, sq = (x, y, p, o, c) => { g.rect(x, y, S, S, { c: 'soft', w: 1.2, fill: 0.03, o }); g.rect(x, y + S * (1 - p), S * p, S * p, { c, w: 0, fill: 0.75, o }); g.rect(x, y, S * p, S * (1 - p), { c, w: 0, fill: 0.22, o }); g.rect(x + S * p, y + S * (1 - p), S * (1 - p), S * p, { c, w: 0, fill: 0.22, o }); };
      const bag = at(0), o1 = Math.max(at(1), end), o2 = Math.max(at(2), end), m = Math.max(at(3), end), r = Math.max(at(4), end); [[84, a, 'blue', 'coin 1'], [204, b, 'yellow', 'coin 2']].forEach(([x, p, c, t], i) => { g.dot([x, 34], { c, r: 14 * bag }); say(g, `${t}: ${fix(p, 2)}`, x, 60, bag, c, 13, 'center', true); void i; }); sq(34, 76, a, o1, 'blue'); sq(154, 76, b, o2, 'yellow'); say(g, 'first flip →', 34, 190, o1, 'soft', 11);
      const HH = (a * a + b * b) / 2, H = (a + b) / 2, w = 100; if (m > 0) { const x = 284; g.rect(x, 76, w, S, { c: 'soft', w: 1.2, fill: 0.03, o: m }); g.rect(x, 76 + S * (1 - HH / H), w * H, (S * HH) / H, { c: 'green', w: 0, fill: 0.75, o: m }); g.rect(x, 76, w * H, S * (1 - HH / H), { c: 'green', w: 0, fill: 0.2, o: m }); const q = (H - HH) / (1 - H); g.rect(x + w * H, 76 + S * (1 - q), w * (1 - H), S * q, { c: 'green', w: 0, fill: 0.75, o: m }); g.rect(x + w * H, 76, w * (1 - H), S * (1 - q), { c: 'green', w: 0, fill: 0.2, o: m }); say(g, 'coin unknown', x + 50, 60, m, 'green', 13, 'center', true); }
      say(g, `second is heads: ${fix(H, 2)}`, 34, 222, r, 'soft', 14); say(g, `after a first head: ${fix(HH / H, 2)}`, 34, 246, r, 'green', 16, 'left', true); say(g, Math.abs(HH / H - H) < 0.005 ? 'no tie: the coins are alike' : 'the first flip carries news about the coin', 34, 272, r, 'soft', 13);
    },
  },
  '5.3': {
    title: 'Four names for one picture',
    beats: [
      { say: 'Say 40% of your mail is spam. Before you read a mail, that is what you believe about it: the prior. In the picture it is a width.' },
      { say: 'The word “prize” is in 30% of spam and in 5% of the rest. These are likelihoods: heights, one inside each strip. They need not add up to 1.' },
      { say: 'A mail with “prize” arrives. Only the coloured areas are still possible. Their total, $0.12 + 0.03 = 0.15$, is the evidence.' },
      { say: 'The posterior is the spam share of what is left: $0.12 \\div 0.15 = 0.8$.' },
      { say: 'So Bayes’ theorem reads: posterior = likelihood × prior ÷ evidence. The evidence is the same for both sides. It only rescales, so that the shares add up to 1.' },
      { say: 'Move prior and likelihoods. Which of them can make the posterior 0 or 1?' },
    ],
    controls: [{ id: 'p', label: 'prior', min: 0, max: 1, step: 0.05, value: 0.4 }, { id: 'a', label: 'likelihood if spam', min: 0.05, max: 1, step: 0.05, value: 0.3 }, { id: 'b', label: 'likelihood if not', min: 0, max: 1, step: 0.05, value: 0.05 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.05) : 0.4, a = end > 0 ? v.a : 0.3, b = end > 0 ? v.b : 0.05, S = 180, ox = 20, oy = 216, up = Math.max(at(1), end), ev = Math.max(at(2), end), po = Math.max(at(3), end), E = p * a + (1 - p) * b, q = E > 0 ? (p * a) / E : 0;
      g.rect(ox, oy - S, S * p * at(0), S, { c: 'blue', w: 1.2, fill: 0.14, o: 1 - 0.6 * ev }); g.rect(ox + S * p, oy - S, S * (1 - p), S, { c: 'soft', w: 1.2, fill: 0.08, o: at(0) * (1 - 0.6 * ev) }); g.rect(ox, oy - S * a * up, S * p, S * a * up, { c: 'blue', w: 0, fill: 0.8 }); g.rect(ox + S * p, oy - S * b * up, S * (1 - p), S * b * up, { c: 'yellow', w: 0, fill: 0.8 }); g.arrow([ox, oy + 12], [ox + Math.max(4, S * p), oy + 12], { c: 'blue', w: 2, o: at(0) }); say(g, `prior ${fix(p, 2)}`, ox, oy + 30, at(0), 'blue', 14, 'left', true);
      const X = 222; say(g, 'likelihoods', X, 44, up, 'soft', 12); say(g, `spam ${fix(a, 2)}`, X, 62, up, 'blue', 14, 'left', true); say(g, `other ${fix(b, 2)}`, X + 88, 62, up, 'yellow', 14, 'left', true); say(g, 'evidence', X, 96, ev, 'soft', 12); say(g, `${fix(p * a, 3)} + ${fix((1 - p) * b, 3)} = ${fix(E, 3)}`, X, 114, ev, 'ink', 14, 'left', true);
      say(g, 'posterior', X, 148, po, 'soft', 12); g.rect(X, 160, 160 * q * po, 26, { c: 'blue', w: 0, fill: 0.8, o: po }); g.rect(X + 160 * q, 160, 160 * (1 - q) * po, 26, { c: 'yellow', w: 0, fill: 0.8, o: po }); say(g, E > 0 ? fix(q, 3) : 'no such mail', X, 204, po, 'blue', 18, 'left', true); g.tex('\\text{posterior} = \\frac{\\text{likelihood} \\times \\text{prior}}{\\text{evidence}}', [200, 272], { size: 15, o: Math.max(at(4), end) });
    },
  },
  '6.3': {
    title: 'An event as a switch',
    beats: [
      { say: 'Throw a die. The event $A$, “even”, can be written as a number: 1 if it happens, 0 if not. This is the indicator $\\mathbf 1_A$.' },
      { say: 'Another event, $B$: “at least 4”, with its own switch.' },
      { say: 'Multiply the switches. The product is 1 only where both are 1. So the product is the indicator of “$A$ and $B$”.' },
      { say: 'Turn a switch round with $1 - \\mathbf 1_A$: that is “not $A$”. And 1 minus the product of the turned ones is “$A$ or $B$”.' },
      { say: 'Now average a switch over all faces: three 1s out of six give $\\frac12$. The mean of an indicator is the probability of its event.' },
      { say: 'So a statement about events becomes arithmetic with 0s and 1s, and averages turn it into probabilities. Move the border of $B$.' },
    ],
    controls: [{ id: 'm', label: '$B$: at least …', min: 1, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), m = end > 0 ? Math.round(tour(end, v.m, v.m > 3 ? 1 : 6)) : 4, A = (x) => (x % 2 ? 0 : 1), B = (x) => (x >= m ? 1 : 0), X = (x) => 96 + (x - 1) * 38, rows = [[0, 'A', A, 'blue'], [1, 'B', B, 'yellow'], [2, 'A and B', (x) => A(x) * B(x), 'green'], [3, 'A or B', (x) => 1 - (1 - A(x)) * (1 - B(x)), 'pink']], avg = Math.max(at(4), end);
      range(1, 6).forEach((x) => say(g, String(x), X(x) + 16, 28, at(0), 'soft', 14, 'center')); rows.forEach(([b, t, f, c], i) => { const y = 48 + i * 56, o = Math.max(at(b), end), long = t.length > 6; say(g, t, long ? 88 : 80, y + 16, o, c, long ? 11.5 : 15, 'right', true); range(1, 6).forEach((x) => { const s = f(x); g.rect(X(x), y, 32, 32, { c, w: 1.5, fill: s ? 0.7 : 0.05, o: o * clamp((at(b) || 1) * 7 - x + 0.5) }); say(g, String(s), X(x) + 16, y + 16, o, 'ink', 15, 'center', true); }); const k = total(range(1, 6).map(f)); say(g, `mean ${k}/6`, 330, y + 16, avg, c, 14, 'left', true); });
      const n = (f) => total(range(1, 6).map(f)); say(g, `${n(A)} + ${n(B)} − ${n((x) => A(x) * B(x))} = ${n((x) => Math.max(A(x), B(x)))}: inclusion and exclusion`, 200, 282, end, 'ink', 14, 'center');
    },
  },
};
