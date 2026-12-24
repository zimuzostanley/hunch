// Chapter 16: choosing a test by asking about the design, one question at a time, on one set of dots.
import { PIX, range, to, normals, during, mix } from './kit.js';

const N = 9, Z = normals(1607, N), W = normals(1611, N), V = normals(1613, N);
/** Three groups of nine heights, as z-scores; the second is tied to the first, unit by unit. */
const LOW = Z.map((z) => 0.9 * z - 0.4), HIGH = LOW.map((z, i) => z + 0.75 + 0.18 * W[i]), LAST = V.map((z) => 0.9 * z + 0.2), SETS = [LOW, HIGH, LAST];
const place = range(0, N - 1).map((i) => (i * 5 + 2) % N);
const far = (z) => Math.exp(1.15 * z) - 1.4; // the same order, with a long tail
const NAMES = (k, linked, tail) => (k === 1 ? ['One-sample t-test', 'Wilcoxon signed-rank'] : k === 2 ? (linked ? ['Paired t-test', 'Wilcoxon signed-rank'] : ['Welch t-test', 'Mann-Whitney']) : ['One-way ANOVA', 'Kruskal-Wallis'])[tail > 0.5 ? 1 : 0];

export default {
  16.1: {
    title: 'Which test? Ask about the design',
    beats: [
      { say: 'Nine measurements and a claimed mean, the dashed line. One group of numbers against one claim: the one-sample t-test.' },
      { say: 'Now a second group, nine other units. Two unrelated groups of numbers: compare their means with the Welch t-test.' },
      { say: 'But suppose they are the same nine units, measured twice. Join each pair. Every line rises, though the two clouds overlap.', move: 3 },
      { say: 'So keep only the nine rises, and ask whether they average zero. That is the paired t-test, and here it sees far more.', move: 3 },
      { say: 'What if a few values are huge? They drag the mean about. Swap values for their ranks: the Wilcoxon test for pairs.', move: 3 },
      { say: 'With a third group, one test for all the means comes first: analysis of variance. For ranks, it is Kruskal-Wallis.', move: 3 },
      { say: 'If the outcome is only yes or no, there are no heights left. Count, and compare shares: a two-proportion or chi-square test.', move: 3 },
      { say: 'Set the design. With two groups of numbers, how many different tests can your other answers lead to? Lesson 10.18 says what each compares.' },
    ],
    controls: [{ id: 'k', label: 'groups', min: 1, max: 3, step: 1, value: 2 }, { id: 'l', label: 'same units twice', min: 0, max: 1, step: 1, value: 0 }, { id: 't', label: 'huge values', min: 0, max: 1, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), fin = e > 0.5, k = fin ? v.k : at(5) > 0.5 && at(6) < 0.5 ? 3 : at(1) > 0.5 ? 2 : 1, link = fin ? (v.k === 2 ? v.l : 0) : at(2) * (1 - at(5)), tail = fin ? v.t : at(4) * (1 - at(5)), yes = at(6) * (1 - e), rises = fin ? 0 : at(3) * (1 - at(4));
      const X = (j) => [92, 200, 308][j], base = 214, H = (z) => mix(to(-2.4, 2.6, base, 74)(z), to(-1.6, 6.3, base, 74)(far(z)), tail), alpha = [1, fin ? (k > 1 ? e : 1 - e) : at(1), fin ? (k > 2 ? e : 0) : at(5) * (1 - at(6))];
      g.line([[40, base + 8], [360, base + 8]], { c: 'soft', w: 1.5, o: 1 - yes });
      const claim = fin ? (k === 1 ? 1 : 0) : 1 - at(1); g.line([[40, H(0.1)], [360, H(0.1)]], { c: 'yellow', w: 2, dash: true, o: claim * at(0) }); g.text('claimed mean', [360, H(0.1) - 10], { align: 'right', size: 12, c: 'yellow', o: claim * at(0) });
      SETS.forEach((S, j) => S.forEach((z, i) => {
        const x = X(j) + (link > 0.02 ? mix((place[i] - 4) * 5.5, 0, link) : (place[i] - 4) * 5.5), win = z > 0.15, y0 = H(z), col = j === 0 ? 'blue' : j === 1 ? 'green' : 'pink', grow = during(j === 0 ? at(0) : 1, i * 0.05, i * 0.05 + 0.5);
        const mates = S.filter((u, h) => (u > 0.15) === win && h < i).length, yy = [X(j) - 28 + (mates % 5) * 14, (win ? 128 : 208) - Math.floor(mates / 5) * 14], shift = 1 - 0.75 * rises;
        g.dot([mix(x, yy[0], yes), mix(y0, yy[1], yes)], { c: yes > 0.5 ? (win ? 'green' : 'red') : col, r: 4.5, o: alpha[j] * grow * shift });
        if (j === 1 && link > 0.02) g.line([[X(0), H(LOW[i])], [X(1), H(z)]], { c: 'ink', w: 1.5, o: 0.55 * link * shift, upto: link });
        // the rises alone, stood on one line
        if (j === 1 && rises > 0.02) { const L = (z - LOW[i]) * 34, xx = 268 + i * 12, y1 = base + 8; g.line([[mix(X(1), xx, rises), mix(H(LOW[i]), y1, rises)], [mix(X(1), xx, rises), mix(H(z), y1 - L, rises)]], { c: 'yellow', w: 4, o: rises }); }
      }));
      g.text('nine rises, from zero', [316, base + 24], { size: 12, c: 'yellow', o: rises });
      g.text('yes', [30, 121], { size: 13, bold: true, c: 'green', o: yes }); g.text('no', [30, 201], { size: 13, bold: true, c: 'red', o: yes });
      const lab = link > 0.5 ? ['before', 'after', ''] : ['group 1', 'group 2', 'group 3']; range(0, 2).forEach((j) => g.text(lab[j], [X(j), base + 24], { size: 12, c: 'soft', o: alpha[j] * at(0) }));
      const name = yes > 0.5 ? 'Two-proportion or chi-square test' : NAMES(k, link > 0.5, tail); g.text(name, [200, 26], { size: 17, bold: true, c: 'ink', o: at(0) * (yes > 0 && yes < 1 ? Math.abs(2 * yes - 1) : 1) });
      const said = [`${k} group${k > 1 ? 's' : ''}`, k === 2 ? (link > 0.5 ? 'linked' : 'not linked') : '', yes > 0.5 ? '' : tail > 0.5 ? 'huge values' : 'tame values', yes > 0.5 ? 'yes or no' : 'numbers'].filter(Boolean).join(', '); g.text(said, [200, 48], { size: 12, c: 'soft', o: at(0) });
      if (fin && v.l && k !== 2) g.text('links are used here only with two groups', [200, 276], { size: 12, c: 'soft', o: e });
    },
  },
};
