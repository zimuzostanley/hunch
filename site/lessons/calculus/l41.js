// Chapter 41: lowering a ceiling onto a set, and halving an interval down to one number.
import { mix, slider, range, n0, n2, hud } from './lib.js';

export default {
  '41.1': {
    title: 'How low can the ceiling come?',
    beats: [
      { say: 'Each dot is a number of the set $2 - \\frac1n$. The line above is a ceiling: no dot is higher.', move: 4 },
      { say: 'Lower it as far as you can. At 2 it stops, and no dot touches it.', move: 4 },
      { say: 'Go lower by any amount, however small, and dots stick out. So 2 is the lowest ceiling: the supremum.', move: 4 },
      { say: 'Halve the amount. You must go further to the right, but there is always a dot above.', move: 4 },
      { say: 'Now put in one dot that is higher. How low can the ceiling come, and what is different this time?' },
    ],
    controls: [slider('c', 'ceiling', 1, 3, 0.01, 1.86, n2), slider('d', 'extra dot at', 1, 2.8, 0.05, 2.4, n2)],
    draw(g, at, v) {
      const end = at(4), c = mix(mix(mix(mix(2.8, 2, at(1)), 1.8, at(2)), 1.9, at(3)), v.c, end), n = 24, S = range(n, (i) => [i + 1, 2 - 1 / (i + 1)]);
      g.panel([40, 14, 348, 236], [0, n + 1, 0.8, 3.05], () => {
        for (const y of [1, 2, 3]) g.line([[0, y], [n + 1, y]], { c: 'soft', w: 1, o: 0.4 }); g.rect(0, c, n + 1, 3.05 - c, { c: 'yellow', w: 0, fill: 0.13 }); g.line([[0, c], [n + 1, c]], { c: 'yellow', w: 3.5 });
        S.forEach(([x, y], i) => { const o = Math.min(1, Math.max(0, at(0) * n - i)); g.dot([x, y], { r: 5.5, c: y > c + 1e-9 ? 'red' : 'blue', o }); }); if (end > 0) g.dot([4, v.d], { r: 7.5, c: v.d > c + 1e-9 ? 'red' : 'green', o: end });
      }, true);
      hud(g); for (const y of [1, 2, 3]) g.text(String(y), [30, 14 + (236 * (3.05 - y)) / 2.25], { size: 13, c: 'soft' }); const out = S.filter((s) => s[1] > c + 1e-9).length, first = S.find((s) => s[1] > c + 1e-9), far = c < 2 && !first ? Math.floor(1 / (2 - c)) + 1 : 0, ex = end > 0.5 && v.d > c + 1e-9;
      g.text(`ceiling ${n2(c)}`, [40, 282], { align: 'left', size: 14, bold: true, c: 'yellow' }); g.text(!out && !far && !ex ? 'no dot is higher' : first ? `from n = ${first[0]} on they stick out` : far ? `from n = ${far} on they stick out` : 'the extra dot sticks out', [388, 282], { align: 'right', size: 14, c: !out && !far && !ex ? 'blue' : 'red', o: at(0) });
    },
  },
  '41.2': {
    title: 'Halving down to one number',
    beats: [
      { say: 'Somewhere between 1 and 2 is a number with the square 2. Green ends have a square below 2, red ends above.', move: 3 },
      { say: 'Try the middle. $1.5^2$ is too much, so the number is in the left half. Keep that and stretch it out.', move: 3 },
      { say: 'Do the same again and again. Each row is one half of the row above.', move: 6 },
      { say: 'The green ends only move right and the red ends only move left. They close on one place.', move: 4 },
      { say: 'All these ends are fractions, and none of them is the number. That there is one at all is what completeness says.', move: 3 },
      { say: 'Choose another square. For which ones does an end land exactly on the number?' },
    ],
    controls: [slider('q', 'the square', 1.05, 3.95, 0.05, 2.25, n2), slider('n', 'halvings', 1, 7, 1, 5, n0)],
    draw(g, at, v) {
      const end = at(5), Q = end > 0 ? v.q : 2, m = end > 0 ? Math.round(v.n) : 7, R = Math.sqrt(Q), I = [[1, 2]]; let hit = -1; for (let i = 0; i < 7; i++) { const [a, b] = I[i], c = (a + b) / 2; if (hit < 0 && Math.abs(c * c - Q) < 1e-9) hit = i + 1; I.push(c * c < Q - 1e-9 ? [c, b] : [a, c]); }
      const shown = end > 0 ? m : at(2) > 0 ? 1 + 6 * at(2) : at(1), H = 32, y = (i) => -i * H, X = (i, x) => 40 + (320 * (x - I[i][0])) / (I[i][1] - I[i][0]);
      g.panel([0, 12, 400, 256], [0, 400, -240, 16], () => {
        const late = []; for (let i = 0; i <= 7; i++) { const o = i === 0 ? 1 : Math.max(0, Math.min(1, shown - i + 1)); if (o <= 0) continue; const Y = i ? mix(y(i - 1), y(i), o) : 0; let [a, b] = [40, 360];
          if (i) { const p = X(i - 1, I[i][0]), q = X(i - 1, I[i][1]); a = mix(p, 40, o); b = mix(q, 360, o); g.line([[p, y(i - 1)], [a, Y]], { c: 'soft', w: 1, dash: true, o: 0.7 }); g.line([[q, y(i - 1)], [b, Y]], { c: 'soft', w: 1, dash: true, o: 0.7 }); g.line([[p, y(i - 1)], [q, y(i - 1)]], { c: 'blue', w: 6, o: 0.75 * o }); }
          g.line([[a, Y], [b, Y]], { c: 'ink', w: 2, o }); g.dot([a, Y], { r: 6, c: 'green', o }); g.dot([b, Y], { r: 6, c: 'red', o }); const t = (R - I[i][0]) / (I[i][1] - I[i][0]), see = Math.max(at(3), end); if (see > 0) late.push([[mix(a, b, t), Y], see * o]); if (i === 0) g.line([[200, -7], [200, 7]], { c: 'soft', w: 2, o: at(0) });
        }
        const gap = at(4) * (1 - end); for (const [p, o] of late) { g.dot(p, { r: 5 + 4 * gap, c: 'yellow', o }); if (gap > 0) g.dot(p, { r: 6.5 * gap, c: 'back', o: gap }); }
      }, true);
      const k = Math.min(7, Math.max(0, Math.round(shown))), F = (x) => { let d = 2 ** k, p = Math.round(x * d); while (p % 2 === 0 && d > 1) { p /= 2; d /= 2; } return d === 1 ? `${p}` : `${p}/${d}`; }; hud(g);
      g.text(F(I[k][0]), [40, 288], { size: 15, bold: true, c: 'green' }); g.text(F(I[k][1]), [360, 288], { size: 15, bold: true, c: 'red' }); g.text(end > 0.5 ? (hit > 0 && hit <= m ? `met exactly at halving ${hit}` : `not met in ${m} halving${m === 1 ? '' : 's'}`) : at(4) > 0 ? 'never the number itself' : `row ${k}`, [200, 288], { size: 14, c: 'yellow', o: Math.max(at(1), end) });
    },
  },
};
