// Chapter 29: the same terms in another order. Aim at a target with the alternating harmonic series.
import { mix, slider, range, n2, hud } from './lib.js';

/** The first n totals when positive terms are taken up to the target and negative ones back below it. */
const aim = (t, n) => { const out = []; let s = 0, o = 1, e = 2; for (let i = 0; i < n; i++) { if (s <= t) { s += 1 / o; o += 2; } else { s -= 1 / e; e += 2; } out.push(s); } return out; };
const plain = (n) => { let s = 0; return range(n, (i) => (s += (i % 2 ? -1 : 1) / (i + 1))); };

export default {
  '29.2': {
    title: 'The same terms, another sum',
    beats: [
      { say: 'The running totals of $1 - \\frac12 + \\frac13 - \\frac14 + \\dots$ swing less and less, and settle at $\\ln 2$.' },
      { say: 'Take the positive terms alone: $1 + \\frac13 + \\frac15 + \\dots$ They climb past every height. The negative ones alone fall past every depth.' },
      { say: 'So aim at any height, say 1.5. Add positive terms until you have just passed it.' },
      { say: 'Then take one negative term, which drops you below. Then positive ones again. You never run out of either kind.' },
      { say: 'At a crossing you miss by at most the term that crossed. Up to the next crossing you only come closer. The terms tend to 0, so the totals settle on the target.' },
      { say: 'Choose the target. Every term is used exactly once. Why does this trick fail for $1 - \\frac14 + \\frac19 - \\dots$?' },
    ],
    controls: [slider('t', 'target', -0.6, 1.7, 0.05, 0.3, n2)],
    draw(g, at, v) {
      const n = 60, end = at(5), t = mix(mix(Math.LN2, 1.5, at(2)), v.t, end), m = Math.max(at(2), end), A = plain(n), odd = range(n, (i) => range(i + 1, (j) => 1 / (2 * j + 1)).reduce((a, b) => a + b, 0)), even = range(n, (i) => -range(i + 1, (j) => 1 / (2 * j + 2)).reduce((a, b) => a + b, 0)), B = aim(t, n), show = mix(8, n, Math.max(at(3) * 0.4 + at(4) * 0.6, end)), pts = (a) => a.map((y, i) => [i + 1, y]);
      g.panel([18, 16, 364, 226], [0, n + 1, -2.4, 2.8], () => {
        g.line([[0, 0], [n + 1, 0]], { c: 'soft', w: 1 }); g.line([[0, t], [n + 1, t]], { c: 'yellow', w: 2, dash: true, o: Math.max(at(0), 0.01) });
        g.line(pts(A), { c: 'blue', w: 2, upto: at(0), o: 1 - 0.75 * m });
        g.line(pts(odd), { c: 'green', w: 2.5, upto: at(1), o: 1 - 0.7 * m }); g.line(pts(even), { c: 'red', w: 2.5, upto: at(1), o: 1 - 0.7 * m });
        pts(B).forEach(([x, y], i) => { if (i < show) { const p = i ? B[i - 1] : 0; g.line([[x - 1, p], [x, y]], { c: y > p ? 'green' : 'red', w: 2.5, o: m }); g.dot([x, y], { r: 2.5, c: 'ink', o: m }); } });
      });
      hud(g); g.text(`aim ${n2(t)}`, [20, 268], { align: 'left', size: 14, c: 'yellow', o: at(0) }); g.text(`after ${Math.round(show)} terms ${n2(B[Math.round(show) - 1])}`, [382, 268], { align: 'right', size: 14, bold: true, o: m });
    },
  },
};
