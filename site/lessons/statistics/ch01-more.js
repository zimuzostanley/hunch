// Chapter 1, more lessons: kinds of column, the three jobs, bars and shares, stems and dots, four questions, batches of flips, one wild value.
import { PIX, range, total, mean, sdOf, sorted, quant, normals, uniforms, bell, fix, to, ruler, post, during, mix, clamp, through, memo } from './kit.js';
import { tag, bars, heap, sheet, turn, pct } from './draw.js';

// ---------- 1.3  Five columns, five kinds.
const FLIGHTS = [['airline', 'service', 'bags', 'delay, min', 'gate'], ['Kestrel', 'good', '1', '12.4', '6'], ['Orbis', 'poor', '0', '47.1', '12'], ['Kestrel', 'fair', '2', '3.8', '6'], ['Nordair', 'good', '1', '18.9', '24'], ['Orbis', 'good', '3', '0.6', '12']];
const KINDS = [['names', 'nominal', 'yes', 'no', 'no'], ['ordered names', 'ordinal', 'yes', 'yes', 'no'], ['counted', 'discrete', 'yes', 'yes', 'yes'], ['measured', 'continuous', 'yes', 'yes', 'yes'], ['names in digits', 'nominal', 'yes', 'no', 'no']];

// ---------- 1.4
const BULBS = normals(1402, 200).map((z) => 8 + 1.8 * z);

// ---------- 1.5
const WAYS = [['Bike', 5], ['Bus', 8], ['Train', 4], ['Walk', 3]], ANSWERS = [1, 0, 2, 1, 1, 3, 0, 1, 2, 0, 1, 3, 1, 0, 2, 1, 1, 0, 3, 2];

// ---------- 1.6
const WAITS = [23, 31, 18, 27, 35, 23, 42, 14, 29, 23, 36];

// ---------- 1.7  A hump with a different width on each side, and a second hump that can grow out of it.
const shapeOf = (t, two) => { const L = 9 * (1 + Math.max(0, -t)), R = 9 * (1 + Math.max(0, t)), m = 45 - 15 * t, h = (x, c) => Math.exp(-(((x - c) / (x < c ? L : R)) ** 2) / 2), k = 1 - 0.45 * two; return range(0, 19).map((i) => { const x = 5 * i + 2.5; return h(((x - m + 16 * two) / k) + m, m) + two * 0.8 * h(((x - m - 20 * two) / k) + m, m); }).map((y, _, a) => y / total(a)); };
const cutAt = (hs, p) => { let s = 0; for (let i = 0; i < hs.length; i++) { if (s + hs[i] >= p) return 5 * i + (5 * (p - s)) / hs[i]; s += hs[i]; } return 100; };

// ---------- 1.8
const FLIPS = uniforms(1808, 10000), choose = (n, k) => (k ? (choose(n, k - 1) * (n - k + 1)) / k : 1);
const batches = memo((p, n) => { const c = Array(11).fill(0); for (let b = 0; b < n; b++) { let h = 0; for (let j = 0; j < 10; j++) if (FLIPS[10 * b + j] < p) h++; c[h]++; } return c; });

// ---------- 1.9
const TIMES = [14, 16, 17, 19, 20, 21, 22, 24, 25, 27];

export default {
  1.3: {
    title: 'Rows are units, columns are variables',
    beats: [
      { say: 'Each row is one flight. That is the unit. Each column asks the same thing of every flight. That is a variable.' },
      { say: 'Airline is only a name. You can count how often each one comes up, but the names have no order. It is a categorical variable, of the nominal kind.' },
      { say: 'Service has an order, from poor to good, but nobody can say how large the step between them is. It is ordinal.' },
      { say: 'Bags are counted, so this is a numerical variable. Its values are 0, 1, 2 and nothing between: it is discrete.' },
      { say: 'A delay is measured. Between any two values another is possible. It is continuous.' },
      { say: 'Take care with the last one. Gate 12 is not twice gate 6. It is a name that happens to be written in digits.' },
      { say: 'Choose a column. An average needs equal steps between the values. For which columns would it mean something?' },
    ],
    controls: [{ id: 'k', label: 'column', min: 1, max: 5, step: 1, value: 3, format: (k) => FLIGHTS[0][k - 1] }],
    draw(g, at, v) {
      g.view(PIX, true); const w = range(0, 4).map((j) => mix(at(j + 1) * (1 - (j < 4 ? at(j + 2) : 0)), v.k === j + 1 ? 1 : 0, at(6))), any = at(1);
      w.forEach((o, j) => g.rect(16 + 74 * j, 16, 72, 156, { c: 'blue', w: 0, fill: 0.28, o }));
      sheet(g, 16, 18, 74, 25, FLIGHTS, { o: at(0), cell: (i, j) => ({ o: turn(at(0), i, 6) * (1 - 0.55 * any * (1 - w[j])), c: i ? 'ink' : 'soft' }) });
      const show = (s, o) => { if (o < 0.02) return; const K = KINDS[s]; g.text(`${K[0]}: ${K[1]}`, [200, 200], { size: 16, bold: true, c: 'yellow', o }); [['count them?', K[2]], ['put them in order?', K[3]], ['average them?', K[4]]].forEach(([q, a], i) => { g.text(q, [70 + 130 * i, 236], { size: 12, c: 'soft', o }); g.text(a, [70 + 130 * i, 260], { size: 16, bold: true, c: a === 'yes' ? 'green' : 'red', o }); }); };
      const top = w.indexOf(Math.max(...w)); show(top, clamp(2 * w[top] - 1));
    },
  },
  1.4: {
    title: 'Describe, infer, predict',
    beats: [
      { say: 'Twelve light bulbs were left on until they failed. Each dot is one lifetime, in thousands of hours.' },
      { say: 'Describe: what is the average of these twelve? That is arithmetic. The answer is exact, and it is about these bulbs only.' },
      { say: 'Infer: what is the average of the whole batch they came from? Nobody measured that, so the honest answer is a range. This one is made to be right 95% of the time.' },
      { say: 'Predict: how long will the next bulb last? One bulb can be a good or a bad one, so its 95% range is much wider.' },
      { say: 'Test sixty instead of twelve. The range for the average shrinks. The range for one bulb hardly changes.', move: 3.2 },
      { say: 'Set how many are tested. One range can be made as narrow as you like. What sets the width of the other?' },
    ],
    controls: [{ id: 'n', label: 'bulbs tested', min: 5, max: 200, step: 1, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true); const n = Math.round(through([12, 60, v.n], [at(4), at(5)])), xs = BULBS.slice(0, n), m = mean(xs), s = sdOf(xs), X = to(0, 16, 30, 380), a = (2 * s) / Math.sqrt(n), b = 2 * s * Math.sqrt(1 + 1 / n), H = heap(xs, 0.4), up = Math.min(9, 70 / Math.max(...H.map((h) => h[1] + 1)));
      ruler(g, X, 100, range(0, 8).map((i) => 2 * i)); H.forEach(([x, k], i) => g.dot([X(x), 95 - up * k], { c: 'blue', r: Math.min(4, up / 2 + 0.6), o: i < 12 ? turn(at(0), i, 12) : 1 })); tag(g, 'thousand hours', 380, 128, { align: 'right' });
      g.line([[X(m), 100], [X(m), 24]], { c: 'yellow', w: 2.5, o: at(1) }); g.text(`describe: ${fix(m, 1)}`, [X(m), 14], { size: 13, bold: true, c: 'yellow', o: at(1) });
      const bar = (y, h, c, t, o) => { g.line([[X(Math.max(0, m - h * o)), y], [X(Math.min(16, m + h * o)), y]], { c, w: 9, o: o * 0.85 }); g.dot([X(m), y], { c: 'ink', r: 3, o }); g.text(t, [30, y - 20], { size: 13, bold: true, c, align: 'left', o }); };
      bar(178, a, 'green', `infer the average of the batch: ${fix(m - a, 1)} to ${fix(m + a, 1)}`, at(2)); bar(242, b, 'pink', `predict one new bulb: ${fix(m - b, 1)} to ${fix(m + b, 1)}`, at(3)); tag(g, `${n} bulbs`, 30, 24, { align: 'left', o: at(0) });
    },
  },
  1.5: {
    title: 'From a list to shares and bars',
    beats: [
      { say: 'Twenty people said how they get to work. As a list, it tells you very little.' },
      { say: 'Count each answer. This is a frequency table, and the counts add up to 20.' },
      { say: 'Divide each count by 20 to get its share, the relative frequency. Shares add up to 1, so a small office can be compared with a large one.' },
      { say: 'Draw each count as a bar, from zero up. Twice as many people makes a bar twice as tall: bus 8, train 4.' },
      { say: 'Names have no order of their own, so you may sort the bars by height. With bins along a number line you may not.', move: 3 },
      { say: 'Now start the axis at 2. No count has changed, but bus is drawn three times as tall as train, not twice.', move: 3 },
      { say: 'Choose where the axis starts. The higher it starts, the more a small difference is made to look like a large one.' },
    ],
    controls: [{ id: 'c', label: 'axis starts at', min: 0, max: 2.8, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const gone = at(1), cut = through([0, 2, v.c], [at(5), at(6)]);
      ANSWERS.forEach((k, i) => g.text(WAYS[k][0], [40 + 80 * (i % 5), 90 + 34 * Math.floor(i / 5)], { size: 14, o: turn(at(0), i, 20) * (1 - gone) }));
      sheet(g, 10, 40, [58, 56, 56], 30, [['', 'count', at(2) > 0.02 ? 'share' : ''], ...WAYS.map(([w, n]) => [w, n, at(2) > 0.02 ? fix(n / 20) : '']), ['total', 20, at(2) > 0.02 ? '1.00' : '']], { o: gone, cell: (i, j) => ({ o: (j === 2 ? at(2) : 1) * turn(gone, i, 6), c: i === 5 || !i ? 'soft' : j === 2 ? 'green' : 'ink' }) });
      const Y = (n) => 246 - ((n - cut) / (8.6 - cut)) * 196, place = [1, 0, 2, 3], o = at(3);
      if (o > 0) { g.line([[212, 246], [392, 246]], { c: 'soft', w: 1.5, o }); g.line([[212, 246], [212, 40]], { c: 'soft', w: 1.5, o }); [0, 2, 4, 6, 8].forEach((m) => (m >= cut + 0.4 || cut < 0.05) && g.text(String(m), [204, Y(m)], { size: 12, c: 'soft', align: 'right', o })); if (cut > 0.05) tag(g, fix(cut, 1), 204, 258, { align: 'right', c: 'red', o });
        WAYS.forEach(([w, n], i) => { const x = 220 + 43 * mix(i, place[i], at(4)); g.rect(x, Y(n) + (246 - Y(n)) * (1 - o), 34, (246 - Y(n)) * o, { c: w === 'Bus' || w === 'Train' ? 'yellow' : 'blue', w: 0, fill: 0.75, o }); g.text(w, [x + 17, 260], { size: 12, o }); });
        const q = at(5); g.text(`drawn ratio, bus to train: ${fix((8 - cut) / (4 - cut), 1)}`, [300, 18], { size: 12, bold: true, c: cut > 0.05 ? 'red' : 'green', o: q }); tag(g, 'true ratio: 2', 300, 284, { o: q }); }
    },
  },
  1.6: {
    title: 'Pictures that keep every value',
    beats: [
      { say: 'Twelve waiting times, in minutes, as they came in.' },
      { say: 'Write the tens digits in a column. They are the stems.' },
      { say: 'Now put each units digit beside its own ten. That is its leaf: 23 becomes a 3 on row 2.', move: 4 },
      { say: 'Sort the leaves on each row. The rows show the shape, like a histogram on its side, and you can still read off every value.' },
      { say: 'The values are now in order, so the median is easy. With twelve of them it lies halfway between the 6th and the 7th.' },
      { say: 'A dot plot does the same on a number line. One dot for each value, and equal values stand on each other.', move: 3.4 },
      { say: 'Change the last value. Watch its leaf and its dot. When does the median move?' },
    ],
    controls: [{ id: 'x', label: 'last value', min: 10, max: 49, step: 1, value: 45 }],
    draw(g, at, v) {
      g.view(PIX, true); const last = Math.round(mix(26, v.x, at(6))), xs = [...WAITS, last], s = sorted(xs), med = (s[5] + s[6]) / 2, fly = at(2), row = (x) => Math.floor(x / 10);
      xs.forEach((x, i) => g.text(String(x), [36 + 30 * i, 22], { size: 15, c: i === 11 ? 'yellow' : 'ink', o: turn(at(0), i, 12) * (1 - 0.4 * at(2)) }));
      const y = (r) => 58 + 26 * (r - 1), o1 = at(1); g.line([[64, 46], [64, 148]], { c: 'soft', w: 1.5, o: o1 }); [1, 2, 3, 4].forEach((r) => g.text(String(r), [48, y(r)], { size: 17, bold: true, c: 'blue', o: o1 }));
      xs.forEach((x, i) => { const t = turn(fly, i, 12, 0.4); if (!t) return; const mates = xs.map((q, j) => [q, j]).filter(([q]) => row(q) === row(x)), raw = mates.findIndex(([, j]) => j === i), rank = mates.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]).findIndex(([, j]) => j === i), place = mix(raw, rank, at(3)), order = xs.map((q, j) => [q, j]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).findIndex(([, j]) => j === i), mid = order === 5 || order === 6;
        const p = mix([40 + 30 * i, 22], [82 + 18 * place, y(row(x))], t); if (mid) g.rect(p[0] - 8, p[1] - 11, 16, 22, { c: 'green', w: 0, fill: 0.5, o: at(4) }); g.text(String(x % 10), p, { size: 17, c: i === 11 ? 'yellow' : 'ink', o: t }); });
      g.text(`median ${fix(med, 1)}`, [388, 58], { size: 15, bold: true, c: 'green', align: 'right', o: at(4) }); tag(g, '2 | 3 means 23', 388, 136, { align: 'right', o: at(2) });
      const X = to(10, 50, 30, 380), d = at(5); if (d > 0) { ruler(g, X, 262, [10, 20, 30, 40, 50], { o: d }); heap(xs).forEach(([x, k], i) => g.dot([X(x), mix(170, 255 - 12 * k, turn(d, i, 12, 0.5))], { c: i === 11 ? 'yellow' : 'blue', r: 5, o: turn(d, i, 12) })); g.line([[X(med), 262], [X(med), 190]], { c: 'green', w: 2, dash: true, o: d }); }
    },
  },
  1.7: {
    title: 'Four questions for every histogram',
    beats: [
      { say: 'Two hundred waiting times. Whatever the data, ask the same four questions, in the same order.' },
      { say: 'Shape: how many peaks, and is there a tail? One peak, and the long tail is on the right. It is skewed right.' },
      { say: 'Centre: where is the middle? Half of the values lie on each side of this line.' },
      { say: 'Spread: how far apart are they? The middle half of the values fills this band.' },
      { say: 'Anything unusual? One wait lies far from all the others. Find out why before you go on.' },
      { say: 'The name of a skew says where the tail is, not the peak. Turn it round and it is skewed left, like marks in an easy exam. No tail: symmetric. All bars level: uniform.', move: 3.4 },
      { say: 'Move the tail, and split the peak in two. With two peaks (bimodal), does the centre still describe a typical value?' },
    ],
    controls: [{ id: 't', label: 'tail', min: -1, max: 1, step: 0.05, value: 0, format: (t) => (Math.abs(t) < 0.03 ? 'none' : t > 0 ? 'right' : 'left') }, { id: 'two', label: 'second peak', min: 0, max: 1, step: 0.05, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const t = through([1, -1, v.t], [at(5), at(6)]), two = v.two * at(6), hs = shapeOf(t, two), X = to(0, 100, 24, 380), [q1, md, q3] = [0.25, 0.5, 0.75].map((p) => cutAt(hs, p)), odd = at(4) * (1 - at(5));
      g.rect(X(q1), 70, X(q3) - X(q1), 140, { c: 'pink', w: 0, fill: 0.22, o: at(3) });
      ruler(g, X, 210, [0, 20, 40, 60, 80, 100]); bars(g, X, 210, 0, 5, hs.map((h, i) => (h / 0.24) * 130 * turn(at(0), i, 20)), { c: 'blue' }); tag(g, 'minutes', 380, 238, { align: 'right' });
      g.line([[X(md), 210], [X(md), 66]], { c: 'green', w: 2.5, o: at(2) }); if (odd > 0) { g.dot([X(97), 203], { c: 'red', r: 4, o: odd }); g.dot([X(97), 203], { c: 'red', r: 10, ring: true, o: odd }); }
      const peaks = two > 0.45 ? 'two peaks' : 'one peak', tail = Math.abs(t) < 0.15 ? 'even sides' : t > 0 ? 'tail right' : 'tail left';
      [[two > 0.45 ? `shape: ${peaks}` : `shape: ${peaks}, ${tail}`, 'blue', 1], [`centre: ${fix(md, 0)}`, 'green', 2], [`spread: ${fix(q1, 0)} to ${fix(q3, 0)}`, 'pink', 3], [odd > 0.5 || at(4) === 0 ? 'unusual: one at 97' : 'unusual: nothing', 'red', 4]].forEach(([s, c, i], k) => g.text(s, [k % 2 ? 244 : 24, k < 2 ? 18 : 42], { size: 14, bold: true, c, align: 'left', o: at(i) }));
      tag(g, 'the middle half', X((q1 + q3) / 2), 254, { c: 'pink', o: at(3) });
    },
  },
  1.8: {
    title: 'Ten flips become one number',
    beats: [
      { say: 'Flip a fair coin ten times and count the heads. Here there are 7. Ten flips have become one number.' },
      { say: 'Do it again with ten more. The unit is now a batch, not a flip, and the variable is its number of heads.' },
      { say: 'That number is discrete: 0, 1, 2 and so on up to 10. So each value gets a bar of its own, with nothing between.' },
      { say: 'Two hundred batches. Counts near 5 are common. Counts like 1 or 9 are rare.', move: 4 },
      { say: 'The yellow marks are what chance predicts, such as $\\binom{10}{5}/2^{10} = 24.6\\%$ for 5 heads. The bars land near them, not on them.' },
      { say: 'Change the coin and the number of batches. As batches are added, how close do the bars come to the marks?' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.1, max: 0.9, step: 0.05, value: 0.3 }, { id: 'n', label: 'batches', min: 10, max: 1000, step: 10, value: 600 }],
    draw(g, at, v) {
      g.view(PIX, true); const p = Math.round(20 * mix(0.5, v.p, at(5))) / 20, n = Math.max(2, Math.round(mix(through([2, 200], [at(3)]), v.n, at(5)))), c = batches(p, n), X = to(-0.5, 10.5, 40, 384), Y = to(0, 0.52, 252, 88), show = 0.52;
      [0, 1].forEach((b) => { const o = at(b); let h = 0; range(0, 9).forEach((j) => { const up = FLIPS[10 * b + j] < p, k = turn(o, j, 10); if (up) h++; const q = [58 + 26 * j, 22 + 30 * b]; g.dot(q, { c: up ? 'yellow' : 'faint', r: 10, o: k }); g.text(up ? 'H' : 'T', q, { size: 12, c: up ? 'back' : 'ink', o: k }); }); g.text(`${h} heads`, [386, 22 + 30 * b], { size: 14, bold: true, c: 'yellow', align: 'right', o: during(o, 0.8, 1) }); });
      const o = at(2); post(g, Y, 40, [0, 0.1, 0.2, 0.3, 0.4, 0.5], { o, f: (x) => pct(x) }); range(0, 10).forEach((k) => { g.text(String(k), [X(k), 264], { size: 12, c: 'soft', o }); const f = Math.min(show, c[k] / n) * o; if (f > 0) g.rect(X(k) - 11, Y(f), 22, 252 - Y(f), { c: 'blue', w: 0, fill: 0.75, o }); const e = choose(10, k) * p ** k * (1 - p) ** (10 - k); g.line([[X(k) - 13, Y(e)], [X(k) + 13, Y(e)]], { c: 'yellow', w: 3, o: at(4) }); });
      g.line([[40, 252], [384, 252]], { c: 'soft', w: 1.5, o }); tag(g, 'heads in a batch', 384, 284, { align: 'right', o }); tag(g, `share of ${n} batches`, 46, 80, { align: 'left', o });
    },
  },
  1.9: {
    title: 'One value far from the rest',
    beats: [
      { say: 'Ten response times near 20 ms, and one at 95. What should you do with it? That depends on what it is.' },
      { say: 'It drags the mean from 20.5 up to 27.3. The median moves from 20.5 to 21.' },
      { say: 'If it is a mistake, such as 9.5 typed as 95, correct it. If you cannot, leave it out and say so.' },
      { say: 'If it is real, keep it. The slowest request may be the most important one. Give your figures with it and without it.' },
      { say: 'If the request was cut off at 95, its true time is longer, and unknown. The median is still right. The mean is not.', move: 3 },
      { say: 'Move the value. Which of the two summaries follows it, and which one stops caring?' },
    ],
    controls: [{ id: 'x', label: 'the odd value, ms', min: 0, max: 100, step: 1, value: 60 }],
    draw(g, at, v) {
      g.view(PIX, true); const x = mix(95, v.x, at(5)), xs = [...TIMES, x], m = mean(xs), md = quant(xs, 0.5), X = to(0, 104, 24, 384), y = 128, off = at(2) * (1 - at(3)), more = at(4) * (1 - at(5));
      ruler(g, X, y, [0, 20, 40, 60, 80, 100]); tag(g, 'ms', 384, y + 30, { align: 'right' }); heap(TIMES).forEach(([a, k], i) => g.dot([X(a), y - 8 - 11 * k], { c: 'blue', r: 5, o: turn(at(0), i, 10) }));
      g.dot([X(x), y - 8], { c: 'red', r: 6, o: during(at(0), 0.7, 1) * (1 - 0.75 * off) }); if (off > 0) { const d = 9; g.line([[X(x) - d, y - 8 - d], [X(x) + d, y - 8 + d]], { c: 'red', w: 2, o: off }); g.line([[X(x) - d, y - 8 + d], [X(x) + d, y - 8 - d]], { c: 'red', w: 2, o: off }); }
      if (more > 0) { g.arrow([X(x) + 6, y - 8], [398, y - 8], { c: 'red', w: 2.5, upto: more }); tag(g, 'at least 95', X(x), y - 28, { c: 'red', align: 'right', o: more }); }
      const o = at(1), mm = mix(mean(TIMES), m, o * (1 - off)), dd = mix(quant(TIMES, 0.5), md, o * (1 - off)); g.line([[X(mm), y], [X(mm), 58]], { c: 'yellow', w: 2.5, o }); g.text('mean', [X(mm) + 5, 56], { size: 12, c: 'yellow', align: 'left', o }); g.line([[X(dd), y], [X(dd), 34]], { c: 'green', w: 2.5, o }); g.text('median', [X(dd) - 5, 36], { size: 12, c: 'green', align: 'right', o });
      sheet(g, 60, 178, [120, 80, 80], 28, [['', 'mean', 'median'], ['with it', more > 0.5 ? 'unknown' : fix(m, 1), fix(md, 1)], ['without it', fix(mean(TIMES), 1), fix(quant(TIMES, 0.5), 1)]], { size: 14, o, cell: (i, j) => ({ c: !i || !j ? 'soft' : j === 1 ? 'yellow' : 'green' }) });
    },
  },
};
