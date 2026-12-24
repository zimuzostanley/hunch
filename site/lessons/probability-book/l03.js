// Chapter 3: a limit of events; why adding chances overshoots; what an event algebra cannot tell apart.
import { C, PIX, clamp, fix, memo, pool, range, tour } from './tools.js';

/** 2000 runs of flips with chance p of heads: how many are still all tails after k flips, k = 0..60. */
const survivors = memo((p) => { const u = pool(77, 2000), left = Array(61).fill(0); for (const x of u) { const t = Math.floor(Math.log(x || 1e-12) / Math.log(1 - p)) + 1; for (let k = 0; k <= 60 && k < t; k++) left[k]++; } return left; });
/** 2000 days of n jobs that each fail with chance p: the number of failures on each day. */
const days = memo((n, p) => { const u = pool(303, 2000), pmf = range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k)), count = new Int32Array(2000); let some = 0; u.forEach((x, d) => { let k = 0, c = pmf[0]; while (x > c && k < n) c += pmf[++k]; count[d] = k; if (k) some++; }); return { count, some }; });
const heads = (s) => s.split('H').length - 1;
const ASKED = [['the first flip is H', (s) => s[0] === 'H'], ['the second flip is T', (s) => s[1] === 'T'], ['the first two flips agree', (s) => s[0] === s[1]], ['exactly two heads', (s) => heads(s) === 2], ['all three flips agree', (s) => s[0] === s[1] && s[1] === s[2]]];
const OUT = range(0, 7).map((i) => [4, 2, 1].map((b) => (i & b ? 'T' : 'H')).join(''));

export default {
  '3.1': {
    title: 'An event that is a limit',
    beats: [
      { say: 'Flip a fair coin until the first head. Each row is one run. Every run here stops, but must it? Could the tails go on for ever?' },
      { say: 'Ask something smaller first. Let $B_n$ be the event that the first $n$ flips are all tails. Its chance is $(\\frac12)^n$: one bar for each $n$.' },
      { say: 'To be all tails for $n + 1$ flips you must be all tails for $n$. So each event sits inside the one before: $B_1 \\supseteq B_2 \\supseteq B_3 \\dots$' },
      { say: 'What is in all of them at once? Only the runs that never show a head. Continuity of probability says the chance of that is the limit of the bars: 0.' },
      { say: 'Zero, yet not impossible: tails for ever is a real outcome, in every $B_n$. In 2000 runs, the share still all tails after $n$ flips follows the bars down.' },
      { say: 'Make heads rarer and look further along. The bars fall more slowly but still die. How many flips until fewer than 1 run in 100 survives?' },
    ],
    controls: [{ id: 'p', label: 'chance of heads %', min: 5, max: 90, step: 5, value: 50 }, { id: 'n', label: 'flips', min: 2, max: 40, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? v.p / 100 : 0.5, q = 1 - p, N = end > 0 ? Math.round(tour(end, v.n, v.n > 20 ? 6 : 34)) : 10, left = survivors(p), u = pool(77, 2000);
      const time = (x) => Math.floor(Math.log(x || 1e-12) / Math.log(q)) + 1;
      [3, 1, 6, 2, 4].forEach((want, row) => { const t = time(u.find((x) => time(x) === want) ?? u[row]); range(1, Math.min(t, 14)).forEach((i) => { const head = i === t, o = clamp(at(0) * 16 - i - row); g.rect(18 + (i - 1) * 26, 14 + row * 22, 22, 18, { c: head ? 'yellow' : 'soft', w: 1, fill: head ? 0.5 : 0.12, o }); g.text(head ? 'H' : 'T', [29 + (i - 1) * 26, 23 + row * 22], { size: 12, c: head ? 'yellow' : 'soft', o }); }); });
      const base = 268, H = 100, bw = Math.min(24, 330 / N), bx = (k) => 36 + (k - 1) * bw;
      g.line([[30, base], [376, base]], { c: 'soft', w: 1.5, o: at(1) });
      g.text('chance that the first n flips are all tails', [36, 140], { align: 'left', size: 12, c: 'red', o: at(1) });
      range(1, N).forEach((k) => { const o = at(1) * clamp(at(1) * (N + 2) - k); g.rect(bx(k) + 1, base - H * q ** k, bw - 2, H * q ** k + 1, { c: 'red', w: 0, fill: 0.8, o }); if (bw > 20 || k % 5 === 0) g.text(String(k), [bx(k) + bw / 2, base + 12], { size: 11, c: 'soft', o }); });
      const walk = 1 + Math.floor(clamp(at(2), 0, 0.999) * Math.min(N - 1, 5)), fade = at(2) * (1 - at(3));
      g.rect(bx(walk), base - H * q ** walk - 4, bw, H * q ** walk + 4, { c: 'yellow', w: 2, fill: 0, o: fade }); g.rect(bx(walk + 1) + 3, base - H * q ** (walk + 1) - 1, bw - 6, H * q ** (walk + 1) + 1, { c: 'ink', w: 1.5, fill: 0, o: fade });
      g.arrow([36, base + 26], [370, base + 26], { c: 'yellow', w: 2, upto: at(3), o: at(3) }); g.text('limit: 0', [372, base - 12], { align: 'right', size: 13, bold: true, c: 'yellow', o: at(3) });
      range(1, N).forEach((k) => g.dot([bx(k) + bw / 2, base - (H * left[k]) / 2000], { c: 'blue', r: 3.5, o: clamp(at(4) * (N + 2) - k) }));
      g.text(`after ${N} flips`, [372, 158], { align: 'right', size: 12, c: 'soft', o: at(4) });
      g.text('exact', [330, 178], { align: 'right', size: 12, c: 'red', o: at(4) }); g.text(fix(q ** N, 4), [336, 178], { align: 'left', size: 13, bold: true, c: 'red', o: at(4) });
      g.text('of 2000 runs', [330, 196], { align: 'right', size: 12, c: 'blue', o: at(4) }); g.text(String(left[N]), [336, 196], { align: 'left', size: 13, bold: true, c: 'blue', o: at(4) });
    },
  },
  '3.2': {
    title: 'Adding chances counts some days twice',
    beats: [
      { say: 'A server runs 20 jobs a day. Each fails on 1 day in 50. Here are 120 days: a red day had a failed job. How often is a day red or worse?' },
      { say: 'Add the chances: $20 \\times 0.02 = 0.4$. But that sum counts a day once for every job that failed on it. The ringed days had two failures and went in twice.' },
      { say: 'So the sum can only be too big, never too small. That is the union bound. It asks nothing about how the jobs depend on each other.' },
      { say: 'Take each pair of jobs off once, $\\binom{20}{2} \\times 0.02^2$, and you fall below the truth: days with three failures are now undercounted. The truth is trapped.' },
      { say: 'For independent jobs the truth is $1 - 0.98^{n}$. While the sum is small, the three lines agree, because doubled days are rare.' },
      { say: 'Move the number of jobs and the failure rate. Where does the sum pass 1 and stop saying anything? How wide is the trap when the sum is 0.1?' },
    ],
    controls: [{ id: 'n', label: 'jobs', min: 1, max: 100, step: 1, value: 20 }, { id: 'p', label: 'failures per 1000', min: 2, max: 50, step: 1, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, v.n > 60 ? 15 : v.n + 35)) : 20, p = end > 0 ? v.p / 1000 : 0.02, sim = days(n, p);
      range(0, 119).forEach((d) => { const k = sim.count[d], x = 20 + (d % 40) * 9, y = 14 + Math.floor(d / 40) * 10, o = clamp(at(0) * 130 - d); g.rect(x, y, 7.5, 8, { c: k > 1 ? 'yellow' : k ? 'red' : 'soft', w: 0, fill: k ? 0.9 : 0.25, o }); if (k > 1 && sim.some < 900) g.dot([x + 3.75, y + 4], { c: 'ink', r: 6.5, ring: true, w: 1.5, o: at(1) }); });
      const X = (m) => 44 + m * 3.3, Y = (y) => 278 - 150 * y, cut = (y) => clamp(y, 0, 1.2), sum = (m) => m * p, low = (m) => m * p - C(m, 2) * p * p, real = (m) => 1 - (1 - p) ** m, curve = (f) => { const pts = []; for (let m = 0; m <= 100; m += 0.5) { const y = f(m); if (y > 1.2 || y < 0) break; pts.push([X(m), Y(y)]); } return pts; };
      g.line([[X(0), Y(0)], [X(100), Y(0)]], { c: 'soft', w: 1.5, o: at(2) }); g.line([[X(0), Y(0)], [X(0), Y(1.2)]], { c: 'soft', w: 1.5, o: at(2) }); g.line([[X(0), Y(1)], [X(100), Y(1)]], { c: 'soft', w: 1, dash: true, o: at(2) });
      g.text('1', [X(0) - 10, Y(1)], { size: 12, c: 'soft', o: at(2) }); g.text('jobs', [X(100), Y(0) + 13], { size: 12, c: 'soft', align: 'right', o: at(2) }); [25, 50, 75].forEach((m) => g.text(String(m), [X(m), Y(0) + 13], { size: 11, c: 'soft', o: at(2) }));
      g.line(curve(sum), { c: 'yellow', w: 2.5, upto: at(2), o: at(2) }); g.line(curve(low), { c: 'green', w: 2.5, upto: at(3), o: at(3) }); g.line(curve(real), { c: 'blue', w: 2.5, upto: at(4), o: at(4) });
      g.line([[X(n), Y(0)], [X(n), Y(1.2)]], { c: 'ink', w: 1, o: at(2) * 0.7 }); g.dot([X(n), Y(cut(sum(n)))], { c: 'yellow', r: 4, o: at(2) }); g.dot([X(n), Y(cut(low(n)))], { c: 'green', r: 4, o: at(3) }); g.dot([X(n), Y(cut(real(n)))], { c: 'blue', r: 4, o: at(4) });
      const cell = (label, value, x, c, o) => { g.text(label, [x, 56], { align: 'left', size: 12, c, o }); g.text(value, [x, 74], { align: 'left', size: 14, bold: true, c, o }); };
      cell('sum', fix(sum(n), 3), 20, 'yellow', at(1)); cell('sum − pairs', fix(low(n), 3), 96, 'green', at(3)); cell('truth', fix(real(n), 3), 204, 'blue', at(4)); cell('2000 days', fix(sim.some / 2000, 3), 290, 'ink', at(4));
    },
  },
  '3.3': {
    title: 'What you cannot tell apart, you cannot ask about',
    beats: [
      { say: 'Three flips, eight outcomes. Which sets of outcomes should count as events, with a probability of their own? It depends on what can be observed.' },
      { say: 'Suppose only the first flip is seen. Then the outcomes fall into two blocks. Inside a block, nothing you know tells one outcome from another.' },
      { say: 'The questions you can answer are the unions of blocks: nothing, first is H, first is T, everything. Four events, closed under "not" and "or".' },
      { say: 'Is "exactly two heads" one of them? It takes part of each block and leaves the rest, so no. From what you see, it is not yet a yes-or-no fact.' },
      { say: 'See the second flip and each block splits: four blocks, and $2^4 = 16$ unions. The collection of events grows as information arrives.' },
      { say: 'Slide the flips seen, and step through five questions. Which become events before all three flips are in, and what do those have in common?' },
    ],
    controls: [{ id: 'k', label: 'flips seen', min: 0, max: 3, step: 1, value: 2 }, { id: 'j', label: 'question', min: 1, max: 5, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, v.k === 3 ? 0 : 3) : at(4) > 0 ? 1 + at(4) : at(1), K = Math.round(k), j = end > 0 ? v.j : 4, w = 40, [asked, holds] = ASKED[j - 1];
      const level = (i) => (i % 4 === 0 ? 1 : i % 2 === 0 ? 2 : 3), gap = (i) => 8 * clamp(k - level(i) + 1), xs = []; let x = 0; range(0, 7).forEach((i) => { if (i) x += gap(i); xs.push(x); x += w; }); const x0 = 200 - x / 2;
      range(0, 7).forEach((i) => { const inE = holds(OUT[i]), o = at(0) * clamp(at(0) * 10 - i); g.rect(x0 + xs[i] + 2, 96, w - 4, 34, { c: inE && at(3) > 0 ? 'yellow' : 'soft', w: 1.5, fill: inE ? 0.12 + 0.4 * at(3) : 0.12, o }); range(0, 2).forEach((c) => g.text(OUT[i][c], [x0 + xs[i] + 10 + c * 10, 113], { size: 13, mono: true, c: c < K ? 'blue' : inE && at(3) > 0 ? 'ink' : 'soft', bold: c < K, o })); });
      const size = 8 >> K, blocks = range(0, (1 << K) - 1).map((b) => range(b * size, b * size + size - 1)), split = blocks.filter((b) => { const m = b.filter((i) => holds(OUT[i])).length; return m > 0 && m < b.length; }).length;
      blocks.forEach((b) => g.rect(x0 + xs[b[0]] - 2, 90, xs[b.at(-1)] - xs[b[0]] + w + 4, 46, { c: 'blue', w: 2, fill: 0.05, o: at(1) }));
      g.text(`flips seen: ${K}`, [20, 30], { align: 'left', size: 14, bold: true, c: 'blue', o: at(1) }); g.text(`blocks: ${1 << K}`, [150, 30], { align: 'left', size: 14, c: 'blue', o: at(1) }); g.text(`events: ${2 ** (1 << K)}`, [262, 30], { align: 'left', size: 14, bold: true, c: 'ink', o: at(2) });
      g.text('one outcome per box; a blue frame is a block', [20, 62], { align: 'left', size: 12, c: 'soft', o: at(1) });
      const four = at(2) * (1 - at(4)) * (end > 0 ? 0 : 1); ['nothing', 'first flip is H', 'first flip is T', 'everything'].forEach((s, i) => g.text(s, [40 + (i % 2) * 180, 226 + Math.floor(i / 2) * 22], { align: 'left', size: 13, c: 'ink', o: four * clamp(at(2) * 5 - i) }));
      g.text(`“${asked}”`, [20, 170], { align: 'left', size: 14, c: 'yellow', o: at(3) });
      g.text(split ? `cuts through ${split} block${split > 1 ? 's' : ''}: not an event` : 'a union of blocks: an event', [20, 192], { align: 'left', size: 14, bold: true, c: split ? 'red' : 'green', o: at(3) });
    },
  },
};
