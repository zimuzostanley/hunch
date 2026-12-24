// Chapter 8: averages add even when the parts depend on each other, a mean is an area cut two ways, and a game with no average.
import { PIX, clamp, during, fix, memo, mix, pool, range, total, tour } from './tools.js';

/** Random orders of n hats, from a seeded pool. */
const orders = memo((n, count) => { const u = pool(808), out = []; let k = 0; for (let t = 0; t < count; t++) { const a = range(0, n - 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(u[k++ % u.length] * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } out.push(a); } return out; });
const PMF = [0.1, 0.3, 0.2, 0.4];
/** Prizes of the doubling game, 4096 plays. */
const prizes = memo((seed) => Array.from(pool(seed, 4096), (x) => 2 ** Math.ceil(-Math.log2(1 - x) || 1)));

export default {
  '8.1': {
    title: 'Averages add, even when the parts depend',
    beats: [
      { say: 'Five guests get their hats back in random order. Each row is one possible return, and a yellow square marks a guest with their own hat.' },
      { say: 'How many squares should a row have on average? The rows are complicated: with four right, the fifth is forced. Counting along rows means knowing the whole distribution.' },
      { say: 'Count down the columns instead. Guest 1 is equally likely to get any of the 5 hats, so about one fifth of the first column is yellow. The same goes for every column.' },
      { say: 'Both ways count the same squares. So the average row has $\\frac15 + \\frac15 + \\frac15 + \\frac15 + \\frac15 = 1$. The dependence along the rows was never used.' },
      { say: 'That is linearity of expectation: the mean of a sum is the sum of the means, however tangled the parts.' },
      { say: 'Change the number of guests. Each column gets paler while more columns are added. What happens to the average row?' },
    ],
    controls: [{ id: 'n', label: 'guests', min: 2, max: 16, step: 1, value: 5 }, { id: 'm', label: 'rows used', min: 24, max: 600, step: 24, value: 240 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 12)) : 5, m = end > 0 ? v.m : 24, rows = orders(n, m), show = 24, w = Math.min(34, 230 / n), h = 8.2, x0 = 24, y0 = 26, hits = range(0, n - 1).map((i) => rows.filter((a) => a[i] === i).length);
      rows.slice(0, show).forEach((a, j) => { const o = at(0) * clamp(at(0) * (show + 6) - j); a.forEach((x, i) => g.rect(x0 + i * w, y0 + j * h, w - 2, h - 1.6, { c: x === i ? 'yellow' : 'soft', w: 0, fill: x === i ? 0.9 : 0.16, o })); });
      range(0, n - 1).forEach((i) => g.text(String(i + 1), [x0 + i * w + w / 2 - 1, 14], { size: 11, c: 'soft', o: at(0) }));
      const side = x0 + n * w + 8; rows.slice(0, show).forEach((a, j) => { const c = a.filter((x, i) => x === i).length; range(0, c - 1).forEach((k) => g.dot([side + 6 + k * 9, y0 + j * h + 3.5], { r: 3, c: 'blue', o: during(at(1), 0, 1) * clamp(at(1) * 30 - j) * (1 - 0.6 * at(2)) })); });
      const base = 276; g.line([[x0, base], [x0 + n * w, base]], { c: 'soft', w: 1.2, o: at(2) });
      hits.forEach((c, i) => { const t = (c / m) * 90 * at(2); g.rect(x0 + i * w + 2, base - Math.min(48, t), w - 6, Math.min(48, t), { c: 'pink', w: 0, fill: 0.85, o: at(2) }); });
      g.text('share of each column', [side + 6, 268], { size: 12, c: 'pink', align: 'left', o: at(2) });
      const avg = total(hits) / m; g.text('matches in each row', [side + 34, 20], { size: 12, c: 'blue', align: 'left', o: at(1) * (1 - at(2)) });
      g.text(`${n} columns`, [386, 60], { size: 13, align: 'right', o: at(3) }); g.text(`each 1/${n}`, [386, 82], { size: 13, align: 'right', o: at(3) }); g.text('mean 1', [386, 108], { size: 17, bold: true, c: 'yellow', align: 'right', o: at(3) }); g.text(`${m} rows: ${fix(avg, 2)}`, [386, 132], { size: 13, c: 'blue', align: 'right', o: at(3) });
      g.tex('E[X + Y] = E[X] + E[Y]', [390, 172], { size: 12, align: 'right', c: 'yellow', o: at(4) * (1 - end) * (n < 8 ? 1 : 0) });
    },
  },
  '8.2': {
    title: 'A mean is an area, cut two ways',
    beats: [
      { say: '$X$ is 1, 2, 3 or 4, with probabilities 0.1, 0.3, 0.2 and 0.4. Make each value a column: as tall as the value, as wide as its probability.' },
      { say: 'A column of height $k$ and width $P(X = k)$ has area $k\\,P(X = k)$. So the whole staircase has area $E[X]$.' },
      { say: 'Now cut the same shape the other way, into layers of height 1. How long is each layer?' },
      { say: 'Layer 2 runs across every column of height 2 or more, so its length is $P(X \\ge 2)$.' },
      { say: 'The area is the same, so $E[X] = P(X \\ge 1) + P(X \\ge 2) + P(X \\ge 3) + \\cdots$ Often the tails are much easier to know than the separate probabilities.' },
      { say: 'Reshape the staircase. What must you do to make the second layer as long as the first? What do the layers of a constant look like?' },
    ],
    controls: [{ id: 'a', label: 'weight of 1', min: 0, max: 10, step: 1, value: 1 }, { id: 'b', label: 'weight of 2', min: 0, max: 10, step: 1, value: 3 }, { id: 'd', label: 'weight of 4', min: 1, max: 10, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), raw = end > 0 ? [v.a, v.b, 2, Math.round(tour(end, v.d, v.d > 5 ? 1 : 9))] : PMF.map((x) => x * 10), s = total(raw), p = raw.map((x) => x / s), X = (t) => 60 + 220 * t, Y = (k) => 262 - 52 * k, tail = range(1, 4).map((k) => total(p.slice(k - 1))), cols = ['blue', 'green', 'pink', 'yellow'], layer = end > 0 ? 1 : at(2), gap = during(at(2), 0.2, 1) * (1 - at(4)) + 0;
      g.line([[X(0), Y(0)], [X(1), Y(0)]], { c: 'soft', w: 1.5, o: at(0) }); range(0, 4).forEach((k) => g.text(String(k), [48, Y(k)], { size: 12, c: 'soft', o: at(0) }));
      let left = 0; p.forEach((w, i) => { const a = left; left += w; range(1, i + 1).forEach((k) => { const c = layer > 0.5 ? cols[k - 1] : 'blue', lift = gap * 5 * (k - 1); g.rect(X(a), Y(k) - lift, Math.max(0, 220 * w * Math.min(1, at(0) * 1.2)), 52, { c, w: 0, fill: 0.72, o: at(0) * clamp(at(0) * 6 - i) }); }); if (w > 0.001) { g.line([[X(a + w), Y(0)], [X(a + w), Y(i + 1)]], { c: 'ink', w: 1.5, o: at(0) * (1 - 0.75 * layer) }); if (w > 0.07) { g.text(fix(w, 2), [X(a + w / 2), 276], { size: 12, c: 'soft', o: at(0) }); g.text(String(i + 1), [X(a + w / 2), Y(i + 1) - 10 - gap * 15], { size: 13, bold: true, o: at(0) * (1 - 0.7 * at(3)) }); } } });
      tail.forEach((t, i) => g.text(`P(X ≥ ${i + 1}) = ${fix(t, 2)}`, [386, Y(i + 0.5) - gap * 5 * i], { size: 12, c: cols[i], align: 'right', o: during(at(3), i / 5, (i + 2) / 5) }));
      const m = total(p.map((w, i) => w * (i + 1))); g.text(`area = ${fix(m, 2)}`, [386, 20], { size: 15, bold: true, c: 'yellow', align: 'right', o: during(at(1), 0.4, 1) });
      g.text(p.map((w, i) => `${i + 1}×${fix(w, 2)}`).join(' + '), [14, 16], { size: 12, c: 'blue', align: 'left', o: during(at(1), 0, 0.6) }); g.text(tail.map((t) => fix(t, 2)).join(' + '), [14, 36], { size: 12, c: 'ink', align: 'left', o: at(4) });
    },
  },
  '8.3': {
    title: 'A game whose average never settles',
    beats: [
      { say: 'Flip a coin until the first head. If it takes $n$ flips, you win £$2^n$: half the time £2, a quarter of the time £4, and so on. What is a fair price?' },
      { say: 'Multiply each prize by its chance: $\\frac12 \\cdot 2$, $\\frac14 \\cdot 4$, $\\frac18 \\cdot 8$. Every outcome is worth exactly £1, and there is no last one. The mean is infinite.' },
      { say: 'Now play it 4096 times and follow the average so far. It creeps down for a while, then one huge prize throws it up. It never settles.' },
      { say: 'Suppose no prize can exceed £$2^{10}$. The first ten outcomes are worth £1 each, and everything beyond adds one more pound. The mean is £11.' },
      { say: 'With the cap, the average does settle near that number. The infinity was made of prizes that nobody could pay.' },
      { say: 'Raise the cap: each doubling of the bank is worth one more pound. Replay with other luck. How far can 4096 plays be trusted when the cap is high?' },
    ],
    controls: [{ id: 'N', label: 'cap 2 to the power', min: 1, max: 20, step: 1, value: 10 }, { id: 's', label: 'luck', min: 1, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), N = end > 0 ? Math.round(tour(end, v.N, 3)) : 10, seed = 830 + (end > 0 ? v.s : 4), all = prizes(seed), flat = end > 0 ? 1 : at(3), graph = end > 0 ? 1 : at(2), rise = 1 - at(2);
      range(1, 9).forEach((k) => { const x = 24 + (k - 1) * 40, o = at(0) * clamp(at(0) * 11 - k) * (1 - at(2)), t = 110 * 0.55 ** (k - 1); g.rect(x, 210 - t, 26, t, { c: 'blue', w: 0, fill: 0.75, o }); g.text(`£${2 ** k}`, [x + 13, 226], { size: 12, c: 'soft', o }); g.text(`1/${2 ** k}`, [x + 13, 200 - t], { size: 11, c: 'blue', o }); const on = clamp(at(1) * 11 - k) * (1 - at(2)); g.rect(x, 252 - 14, 26, 14, { c: 'yellow', w: 0, fill: 0.9, o: on }); g.text('£1', [x + 13, 266], { size: 12, c: 'yellow', o: on }); });
      g.text('chance of each prize', [24, 20], { size: 12, c: 'blue', align: 'left', o: at(0) * rise }); g.text('chance times prize, for ever', [386, 284], { size: 12, c: 'yellow', align: 'right', o: at(1) * rise });
      const X = (i) => 40 + (Math.log2(i) / 12) * 336, top = Math.max(16, N + 6), Y = (a) => 262 - (Math.min(a, top) / top) * 220; const path = (cap) => { let s = 0; const pts = []; all.forEach((x, i) => { s += Math.min(x, cap); const k = i + 1; if (k < 64 || k % 32 === 0) pts.push([X(k), Y(s / k)]); }); return [pts, s / all.length]; };
      if (graph > 0) {
        const [free, fm] = path(Infinity), [held, hm] = path(2 ** N); g.line([[40, 262], [384, 262]], { c: 'soft', w: 1.5, o: graph }); [1, 16, 256, 4096].forEach((k) => g.text(String(k), [Math.min(X(k), 370), 276], { size: 12, c: 'soft', o: graph })); [0, 5, 10, 15, 20, 25].filter((a) => a <= top).forEach((a) => { g.text(`${a}`, [26, Y(a)], { size: 12, c: 'soft', o: graph }); });
        g.line(free, { c: 'red', w: 2, upto: end > 0 ? 1 : at(2), o: graph * (1 - 0.55 * flat) }); g.text(`no cap: £${fix(fm, 1)} so far`, [386, 16], { size: 13, c: 'red', align: 'right', o: during(graph, 0.6, 1) });
        g.line([[40, Y(N + 1)], [384, Y(N + 1)]], { c: 'yellow', w: 2, dash: true, o: flat }); g.text(`cap £${2 ** N}: mean £${N + 1}`, [48, 16], { size: 13, bold: true, c: 'yellow', align: 'left', o: flat });
        g.line(held, { c: 'blue', w: 2.5, upto: end > 0 ? 1 : at(4), o: Math.max(at(4), end) }); g.text(`capped play: £${fix(hm, 1)}`, [48, 34], { size: 13, c: 'blue', align: 'left', o: Math.max(at(4), end) }); g.text('plays', [386, 290], { size: 12, c: 'soft', align: 'right', o: graph });
      }
    },
  },
};
