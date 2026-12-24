// Chapter 2: the birthday problem is about pairs; hats returned at random; the question behind Pascal's rule.
import { C, PIX, during, fix, memo, mix, pool, range, tour } from './tools.js';

/** 2000 rooms of n people with D possible days: how many rooms have a shared day, and the days of one room that does. */
const rooms = memo((n, D) => { const u = pool(2323, 160000), seen = new Int32Array(D + 1); let hit = 0, shown = null; for (let t = 0; t < 2000; t++) { let m = false; const days = []; for (let i = 0; i < n; i++) { const d = Math.floor(u[t * 80 + i] * D); if (seen[d] === t + 1) m = true; seen[d] = t + 1; days.push(d); if (m && shown) break; } if (m) { hit++; shown ??= days; } if (t === 0 && !m) shown = null; } return { hit, days: shown ?? range(0, n - 1).map((i) => -1 - i) }; });
const differ = (n, D) => range(0, n - 1).reduce((p, i) => p * Math.max(0, 1 - i / D), 1);
/** 2000 shuffles of n hats: how many leave everyone without their own, and the first shuffle. */
const shuffles = memo((n) => { const u = pool(808, 24000); let none = 0, first = null; for (let t = 0; t < 2000; t++) { const p = range(0, n - 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(u[t * 12 + i] * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } if (p.every((x, i) => x !== i)) none++; first ??= p; } return { none, first }; });
const partial = (k) => range(0, k).reduce((s, j) => s + (-1) ** j / range(1, j).reduce((a, b) => a * b, 1), 0);
const subsetsOf = memo((n, k) => { const out = []; const go = (from, s) => { if (s.length === k) { out.push(s); return; } for (let i = from; i < n; i++) go(i + 1, [...s, i]); }; go(0, []); return out; });

export default {
  '2.1': {
    title: 'It is the pairs that collide',
    beats: [
      { say: 'Twenty-three people in a room. Would you bet that two of them share a birthday? Beside 365 days, 23 seems very few.' },
      { say: 'But a match takes a pair, and 23 people make $\\binom{23}{2} = 253$ pairs. Each pair is one small chance, 1 in 365.', move: 4 },
      { say: 'Follow the opposite event. Admit them one by one: each newcomer must miss every day already taken. All 23 manage it with chance $\\frac{365}{365} \\cdot \\frac{364}{365} \\cdots \\frac{343}{365} = 0.493$.', move: 4 },
      { say: 'So a shared birthday has chance $1 - 0.493 = 0.507$: better than even. Here is one such room, with its matching pair marked.' },
      { say: 'Fill 2000 rooms at random and count those with a match. The fraction agrees with the product.' },
      { say: 'Plotted against the number of people, the chance climbs steeply, because pairs grow like $n^2/2$. It stays close to $1 - e^{-\\text{pairs}/365}$.' },
      { say: 'Change the people and the days. Make the days four times as many: how many more people does an even chance need?' },
    ],
    controls: [{ id: 'n', label: 'people', min: 2, max: 80, step: 1, value: 23 }, { id: 'D', label: 'days', min: 50, max: 1500, step: 5, value: 365 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), n = Math.round(end > 0 ? tour(end, v.n, Math.min(80, v.n + 14)) : 23), D = end > 0 ? v.D : 365, sim = rooms(n, D), pairs = (n * (n - 1)) / 2, no = differ(n, D);
      const P = (i) => [105 + 70 * Math.cos((2 * Math.PI * i) / n - Math.PI / 2), 112 + 70 * Math.sin((2 * Math.PI * i) / n - Math.PI / 2)];
      g.text(`${D} possible days`, [16, 14], { align: 'left', size: 13, c: 'soft', o: at(0) });
      const upto = n * at(1); for (let i = 0; i < n && i < upto; i++) for (let j = i + 1; j < n; j++) g.line([P(i), P(j)], { c: 'soft', w: 0.6, o: 0.22 * during(at(1), i / n, i / n + 0.2) });
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (sim.days[i] === sim.days[j]) g.line([P(i), P(j)], { c: 'yellow', w: 2.5, o: at(3) });
      for (let i = 0; i < n; i++) g.dot(P(i), { r: n > 50 ? 2.5 : 4, c: during(at(2), (i / n) * 0.8, (i / n) * 0.8 + 0.2) > 0.5 ? 'blue' : 'ink', o: at(0) });
      g.text(sim.hit ? 'one room with a match' : 'no room had a match', [105, 196], { size: 12, c: 'yellow', o: at(3) });
      const row = (label, value, k, c, o) => { g.text(label, [312, 34 + 24 * k], { align: 'right', size: 12, c, o }); g.text(value, [318, 34 + 24 * k], { align: 'left', size: 14, bold: true, c, o }); };
      row('people', String(n), 0, 'ink', at(0)); row('pairs', String(pairs), 1, 'ink', at(1)); row('all differ', fix(no, 3), 2, 'soft', at(2)); row('a match', fix(1 - no, 3), 3, 'yellow', at(3)); row('2000 rooms', fix(sim.hit / 2000, 3), 4, 'blue', at(4)); row('1 − exp(−pairs/days)', fix(1 - Math.exp(-pairs / D), 3), 5, 'pink', at(5));
      const X = (k) => 34 + k * 4.2, Y = (p) => 276 - 62 * p, o = at(5);
      g.line([[X(0), 276], [X(80), 276]], { c: 'soft', w: 1.5, o }); g.line([[X(0), Y(0.5)], [X(80), Y(0.5)]], { c: 'soft', w: 1, dash: true, o: o * 0.7 }); g.text('1/2', [18, Y(0.5)], { size: 12, c: 'soft', o });
      [20, 40, 60, 80].forEach((k) => g.text(String(k), [X(k), 288], { size: 11, c: 'soft', o }));
      g.line(range(1, 80).map((k) => [X(k), Y(1 - differ(k, D))]), { c: 'yellow', w: 2.5, o, upto: at(5) }); g.dot([X(n), Y(1 - no)], { c: 'yellow', r: 5, o }); g.line([[X(n), 276], [X(n), Y(1 - no)]], { c: 'yellow', w: 1, o: o * 0.7 });
    },
  },
  '2.2': {
    title: 'Hats returned at random',
    beats: [
      { say: 'Six guests leave their hats, and the hats come back in a random order. How often does nobody get their own? Here guest 1 was lucky.' },
      { say: 'Count the orders where someone is matched. Each guest is matched in $\\frac16$ of all orders. Add the six: $6 \\times \\frac16 = 1$. Too much, since orders with two matches were counted twice.' },
      { say: 'A given pair is matched together in $\\frac{1}{6 \\cdot 5}$ of the orders, and there are 15 pairs. Take off $15 \\times \\frac{1}{30} = \\frac12$.' },
      { say: 'Now triples went in three times and came out three times. Put them back: $20 \\times \\frac{1}{6 \\cdot 5 \\cdot 4} = \\frac16$. Each round is $\\frac{1}{k!}$, with the sign alternating.' },
      { say: 'So the chance of no match is $1 - 1 + \\frac12 - \\frac16 + \\frac1{24} - \\dots$ The running total closes in on $e^{-1} = 0.368$ almost at once.', move: 4 },
      { say: 'That is why the number of guests hardly matters. In 2000 random returns, the share with no match sits at the same level.' },
      { say: 'Change the number of guests. Which two sizes give answers far from 0.368, and why are those two special?' },
    ],
    controls: [{ id: 'n', label: 'guests', min: 1, max: 12, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), n = Math.round(end > 0 ? tour(end, v.n, v.n > 6 ? 2 : 12) : 6), sim = shuffles(n), w = Math.min(44, 340 / n), x0 = 200 - (w * n) / 2;
      g.text('guest', [x0 - 6, 34], { align: 'right', size: 12, c: 'soft', o: at(0) * (n < 9 ? 1 : 0) }); g.text('hat', [x0 - 6, 62], { align: 'right', size: 12, c: 'soft', o: at(0) * (n < 9 ? 1 : 0) });
      range(0, n - 1).forEach((i) => { const own = sim.first[i] === i, x = x0 + i * w + w / 2; g.text(String(i + 1), [x, 34], { size: 14, o: at(0) }); g.rect(x - w * 0.36, 50, w * 0.72, 24, { c: own ? 'yellow' : 'blue', w: 1.5, fill: own ? 0.45 : 0.15, o: at(0) }); g.text(String(sim.first[i] + 1), [x, 62], { size: 14, c: own ? 'yellow' : 'blue', o: at(0) }); });
      const shownTo = end > 0 || at(4) > 0 ? mix(3, n, end > 0 ? 1 : at(4)) : at(3) > 0 ? 2 + at(3) : at(2) > 0 ? 1 + at(2) : at(1), bw = Math.min(40, 250 / (n + 1)), base = 262, H = 120, bx = (k) => 44 + k * (bw + 4);
      g.line([[30, base], [44 + (n + 1) * (bw + 4), base]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[30, base - H * Math.exp(-1)], [300, base - H * Math.exp(-1)]], { c: 'yellow', w: 1, dash: true, o: at(4) }); g.tex('e^{-1}', [16, base - H * Math.exp(-1)], { size: 13, c: 'yellow', o: at(4) });
      range(0, n).forEach((k) => { const o = at(1) * Math.min(1, Math.max(0, shownTo - k + 1)), s = partial(k); if (o <= 0) return; g.rect(bx(k), base - H * s, bw, H * s + 1.5, { c: 'red', w: 0, fill: 0.8, o }); if (k < 5 && bw > 24) g.text(['+1', '−1', '+1/2', '−1/6', '+1/24'][k], [bx(k) + bw / 2, base + 14], { size: 12, c: 'soft', o }); });
      g.text('running total of the rounds', [44, 132], { align: 'left', size: 12, c: 'red', o: at(1) });
      g.text('exact', [338, 150], { align: 'right', size: 12, c: 'yellow', o: at(4) }); g.text(fix(partial(n), 3), [344, 150], { align: 'left', size: 14, bold: true, c: 'yellow', o: at(4) });
      g.text('2000 returns', [338, 174], { align: 'right', size: 12, c: 'blue', o: at(5) }); g.text(fix(sim.none / 2000, 3), [344, 174], { align: 'left', size: 14, bold: true, c: 'blue', o: at(5) });
    },
  },
  '2.3': {
    title: 'One question that builds Pascal’s triangle',
    beats: [
      { say: 'Every way to choose 2 things out of 5: ten rows, with the chosen things filled in.' },
      { say: 'Ask each row one question: is the last thing chosen?' },
      { say: 'The rows that say yes still had to choose 1 more from the first 4. There are $\\binom41 = 4$ of them.' },
      { say: 'The rows that say no chose both from the first 4. There are $\\binom42 = 6$ of them.' },
      { say: 'Every row answers yes or no, never both, so $\\binom52 = \\binom41 + \\binom42$. That one question is why each entry of the triangle is the sum of the two above it.' },
      { say: 'Change how many things there are and how many are chosen. Where in the triangle are the two groups the same size?' },
    ],
    controls: [{ id: 'n', label: 'things', min: 2, max: 6, step: 1, value: 5 }, { id: 'k', label: 'chosen', min: 1, max: 5, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? v.n : 5, k = Math.min(n - 1, Math.round(end > 0 ? tour(end, v.k, v.k > 1 ? 1 : 2) : 2)), all = subsetsOf(n, k), yes = all.filter((s) => s.includes(n - 1)), no = all.filter((s) => !s.includes(n - 1)), sorted = [...yes, ...no];
      const gap = Math.min(15, 236 / (all.length + 1.5)), y0 = 40, place = (i, split) => y0 + i * gap + (split && i >= yes.length ? gap * 1.5 * split : 0), group = Math.max(at(2), end) + (end > 0 && end < 1 ? 0.6 * Math.sin(Math.PI * end) : 0);
      all.forEach((s, i) => { const y = mix(place(i, 0), place(sorted.indexOf(s), 1), group), isYes = s.includes(n - 1), c = at(2) > 0 && isYes ? 'blue' : at(3) > 0 && !isYes ? 'pink' : 'ink'; range(0, n - 1).forEach((j) => g.dot([30 + j * 18, y], { r: Math.min(5, gap * 0.36), c, ring: !s.includes(j), o: during(at(0), (i / all.length) * 0.6, (i / all.length) * 0.6 + 0.4) })); });
      g.rect(30 + (n - 1) * 18 - 9, y0 - gap * 0.7, 18, place(all.length - 1, group) - y0 + gap * 1.4, { c: 'yellow', fill: 0, w: 1.5, o: at(1) });
      g.text('the last thing', [30 + (n - 1) * 18 + 14, 22], { align: 'left', size: 12, c: 'yellow', o: at(1) * (1 - at(4)) });
      const tx = 150; g.text(`yes: ${yes.length}`, [tx, place((yes.length - 1) / 2, 1)], { align: 'left', size: 14, bold: true, c: 'blue', o: at(2) }); g.text(`no: ${no.length}`, [tx, place(yes.length + (no.length - 1) / 2, 1)], { align: 'left', size: 14, bold: true, c: 'pink', o: at(3) * (no.length ? 1 : 0) });
      range(0, 6).forEach((row) => range(0, row).forEach((j) => { const here = row === n && j === k, up = row === n - 1 && (j === k - 1 || j === k), c = here ? 'yellow' : up ? (j === k - 1 ? 'blue' : 'pink') : 'soft'; g.text(String(C(row, j)), [306 + (j - row / 2) * 24, 40 + row * 28], { size: here || up ? 15 : 12, bold: here || up, c, o: at(4) * (here || up ? 1 : 0.7) }); }));
      g.text(`${all.length} = ${yes.length} + ${no.length}`, [306, 250], { size: 16, bold: true, c: 'yellow', o: at(4) });
    },
  },
};
