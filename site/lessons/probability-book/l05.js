// Chapter 5: each positive multiplies the odds; posterior is prior times likelihood, rescaled.
import { PIX, clamp, fix, memo, pool, range, seeded, tour } from './tools.js';

const SENS = 0.99, FALSE = 0.05, BF = SENS / FALSE;
/** 100,000 simulated people, one in k ill, each tested n times: how many are positive every time, and how many of those are ill. */
const town = memo((k, n) => { const r = seeded(5151 + n); let all = 0, ill = 0; for (let i = 0; i < 100000; i++) { const sick = r() < 1 / k, p = sick ? SENS : FALSE; let ok = true; for (let t = 0; t < n && ok; t++) ok = r() < p; if (ok) { all++; if (sick) ill++; } } return { all, ill }; });
/** 3000 draws: a box at random, then one of its four coins. Gold draws counted by box. */
const draws = memo((a, b, c) => { const u = pool(5252, 6000), g = [a, b, c], gold = [0, 0, 0]; for (let t = 0; t < 3000; t++) { const box = Math.floor(u[2 * t] * 3); if (Math.floor(u[2 * t + 1] * 4) < g[box]) gold[box]++; } return gold; });

export default {
  '5.1': {
    title: 'Each positive multiplies the odds',
    beats: [
      { say: 'One person in 1000 has a condition. A test catches 99% of cases and wrongly flags 5% of everyone else. In a town of 100,000, most of the positives are false alarms.' },
      { say: 'Think in odds. Before the test they are 1 to 999. A positive is 19.8 times as likely from someone ill as from someone well, so the odds are multiplied by 19.8.' },
      { say: 'A second independent positive multiplies by 19.8 again, and a third again. On a scale of odds that multiplies, each positive is the same step to the right.' },
      { say: 'Turn odds $o$ back into a probability with $\\frac{o}{1+o}$. Equal steps along the odds scale trace an S: slow at first, then steep, then flat near certainty.' },
      { say: 'The town agrees. Of the people with three positives in a row, nearly nine in ten are ill, though after one positive it was two in a hundred.' },
      { say: 'Change how rare the condition is and how many positives arrive. A condition ten times rarer starts further left. How many more positives does that cost?' },
    ],
    controls: [{ id: 'x', label: 'rarity: one in 10 to the power', min: 1, max: 4, step: 0.5, value: 3 }, { id: 'n', label: 'positives in a row', min: 0, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = Math.round(10 ** (end > 0 ? v.x : 3)), nReal = end > 0 ? tour(end, v.n, v.n > 3 ? 0 : 6) : at(2) > 0 ? 1 + 2 * at(2) : at(1), n = Math.round(nReal), shown = end > 0 || at(4) > 0 ? n : 1, sim = town(k, shown);
      const L = (j) => Math.log10(1 / (k - 1)) + j * Math.log10(BF), X = (l) => 200 + 38 * clamp(l, -4.4, 4.4), ay = 92, P = (l) => 1 / (1 + 10 ** -l), Y = (p) => 262 - 120 * p;
      g.text(`one in ${k} is ill`, [16, 16], { align: 'left', size: 13, c: 'soft', o: at(0) });
      g.text(`positive ${shown} time${shown === 1 ? '' : 's'} running`, [16, 38], { align: 'left', size: 12, c: 'soft', o: at(0) }); g.text(String(sim.all), [168, 38], { align: 'left', size: 14, bold: true, c: 'ink', o: at(0) });
      g.text('of them ill', [236, 38], { align: 'left', size: 12, c: 'soft', o: at(0) }); g.text(`${sim.ill}`, [304, 38], { align: 'left', size: 14, bold: true, c: 'blue', o: at(0) }); g.text(sim.all ? fix(sim.ill / sim.all, 3) : 'none', [384, 38], { align: 'right', size: 14, bold: true, c: 'blue', o: at(0) * clamp(at(0) * 3 - 1.5) });
      const share = sim.all ? sim.ill / sim.all : 0, sweep = end > 0 ? 1 : at(4) > 0 ? at(4) : at(0);
      g.rect(16, 50, 368, 6, { c: 'soft', w: 0, fill: 0.25, o: at(0) }); g.rect(16, 50, 368 * share * sweep, 6, { c: 'blue', w: 0, fill: 0.9, o: at(0) });
      g.line([[X(-4.4), ay], [X(4.4), ay]], { c: 'soft', w: 1.5, o: at(1) }); [[-3, '1 to 1000'], [0, 'evens'], [3, '1000 to 1']].forEach(([l, s]) => { g.line([[X(l), ay - 4], [X(l), ay + 4]], { c: 'soft', w: 1.5, o: at(1) }); g.text(s, [X(l), ay - 16], { size: 11, c: 'soft', o: at(1) }); });
      range(0, 6).forEach((j) => { const o = at(1) * clamp(nReal - j + 1); if (j <= n + 1 && L(j) < 4.4) { g.dot([X(L(j)), ay], { c: j ? 'yellow' : 'ink', r: 5, o }); if (j && L(j - 1) > -4.4) g.arrow([X(L(j - 1)) + 6, ay + 14], [X(L(j)) - 2, ay + 14], { c: 'yellow', w: 2, o, upto: clamp(nReal - j + 1) }); } });
      g.text('× 19.8 each', [X(L(0)) + 4, ay + 30], { align: 'left', size: 12, c: 'yellow', o: at(1) });
      g.line([[X(-4.4), Y(0)], [X(4.4), Y(0)]], { c: 'soft', w: 1, o: at(3) }); g.line([[X(-4.4), Y(1)], [X(4.4), Y(1)]], { c: 'soft', w: 1, dash: true, o: at(3) }); g.text('probability 1', [X(4.4), Y(1) - 10], { align: 'right', size: 11, c: 'soft', o: at(3) });
      g.line(range(0, 88).map((i) => [X(-4.4 + i / 10), Y(P(-4.4 + i / 10))]), { c: 'pink', w: 2.5, upto: at(3), o: at(3) });
      range(0, n).forEach((j) => { if (L(j) < 4.4) { g.line([[X(L(j)), ay + 6], [X(L(j)), Y(P(L(j)))]], { c: 'yellow', w: 1, dash: true, o: at(3) * 0.6 }); g.dot([X(L(j)), Y(P(L(j)))], { c: 'yellow', r: 4.5, o: at(3) }); } });
      g.text(`exact, after ${n}`, [384, 222], { align: 'right', size: 12, c: 'yellow', o: at(3) }); g.text(fix(P(L(n)), 3), [384, 240], { align: 'right', size: 15, bold: true, c: 'yellow', o: at(3) });
    },
  },
  '5.2': {
    title: 'Prior times likelihood, then rescale',
    beats: [
      { say: 'Three boxes of four coins: all gold, half gold, no gold. You take a box at random and one coin at random from it. The coin is gold. Which box are you holding?' },
      { say: 'Not the third. Is it then an even chance between the other two? Before the draw each box had chance $\\frac13$. That is the prior.' },
      { say: 'But the boxes do not predict gold equally well. The first gives gold every time, the second only half the time. That is the likelihood of what you saw.' },
      { say: 'Multiply prior by likelihood, box by box: $\\frac13$, $\\frac16$, 0. Each is the chance of holding that box and seeing gold.' },
      { say: 'Rescale so they add to 1: $\\frac23$, $\\frac13$, 0. In 3000 simulated draws, of those that came up gold, two thirds were from the first box.' },
      { say: 'Change the gold in each box. The answer is always a box\'s share of all the gold coins. Why are coins, and not boxes, the equally likely things here?' },
    ],
    controls: [{ id: 'a', label: 'gold in box 1', min: 0, max: 4, step: 1, value: 4 }, { id: 'b', label: 'gold in box 2', min: 0, max: 4, step: 1, value: 2 }, { id: 'c', label: 'gold in box 3', min: 0, max: 4, step: 1, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), gold = end > 0 ? [Math.round(tour(end, v.a, v.a > 2 ? 0 : 4)), v.b, v.c] : [4, 2, 0], tot = gold[0] + gold[1] + gold[2], sim = draws(...gold), simTot = sim[0] + sim[1] + sim[2], base = 236, H = 96, cx = [76, 200, 324];
      cx.forEach((x, i) => {
        g.rect(x - 46, 20, 92, 34, { c: 'soft', w: 1.5, fill: 0.1, o: at(0) }); range(0, 3).forEach((j) => g.dot([x - 30 + j * 20, 37], { c: j < gold[i] ? 'yellow' : 'soft', r: 7, o: at(0) * clamp(at(0) * 6 - i - j * 0.4) }));
        const prior = 1 / 3, like = gold[i] / 4, joint = prior * like, post = tot ? gold[i] / tot : 0, bars = [[prior, 'blue', at(1)], [like, 'pink', at(2)], [joint, 'green', at(3)], [post, 'yellow', at(4)]];
        bars.forEach(([h, c, o], j) => g.rect(x - 44 + j * 22, base - H * h * o, 18, H * h * o + 1.5, { c, w: 0, fill: 0.85, o: clamp(o * 4) }));
        g.text(tot ? fix(post, 3) : '–', [x + 31, base - H * post - 10], { size: 13, bold: true, c: 'yellow', o: at(4) });
        g.text(`${sim[i]} gold`, [x, base + 34], { size: 12, c: 'soft', o: at(4) }); g.text(simTot ? fix(sim[i] / simTot, 3) : 'none', [x, base + 52], { size: 13, bold: true, c: 'ink', o: at(4) });
      });
      g.line([[20, base], [380, base]], { c: 'soft', w: 1.5, o: at(1) });
      [['prior', 'blue', 1], ['likelihood', 'pink', 2], ['both', 'green', 3], ['posterior', 'yellow', 4]].forEach(([s, c, b], j) => g.text(s, [30 + j * 92, 76], { align: 'left', size: 12, bold: true, c, o: at(b) }));
      g.text('share of the simulated gold draws', [200, base + 16], { size: 11, c: 'soft', o: at(4) });
    },
  },
};
