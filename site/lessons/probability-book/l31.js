// Chapter 31: the cost of errors decides which number to report; then a flexible theory pays for its flexibility.
import { PIX, C, fix, memo, mix, range, tour } from './tools.js';

/** A lopsided opinion on 0 to 10, on a grid of 400 steps. */
const N = 400, dens = memo(() => { const f = range(0, N).map((i) => { const x = i / 40; return x ** 1.6 * Math.exp(-x / 1.05); }), s = f.reduce((a, b) => a + b) / 40; return f.map((y) => y / s); });
const cost = memo((k) => { const p = dens(0), ratio = k / 100; return range(0, 100).map((i) => { const a = i / 10; return p.reduce((s, y, j) => { const e = j / 40 - a; return s + (y / 40) * (e > 0 ? ratio * e : -e); }, 0); }); });
const least = (c) => c.reduce((b, y, i) => (y < c[b] ? i : b), 0);

export default {
  '31.1': {
    title: 'Which number should you report?',
    beats: [
      { say: 'This is your whole opinion about when a parcel comes, in days. Your friend wants a single number.' },
      { say: 'The likeliest moment is the top of the hill. But most of the area lies to its right.' },
      { say: 'Try each number. If a day too early hurts as much as a day too late, the lower curve is the expected cost.', move: 2.4 },
      { say: 'It is lowest where half the area lies on each side: the median.' },
      { say: 'Now suppose it is 4 times as bad to name a day that is too early. The best number moves right, until only one fifth of the area is beyond it.', move: 2.4 },
      { say: 'Set the ratio of the two costs. What does the area on the right become?' },
    ],
    controls: [{ id: 'k', label: 'too early costs', min: 0.25, max: 9, step: 0.25, value: 2, format: (x) => `×${fix(x, 2)}` }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, 6) : mix(1, 4, at(4)), p = dens(0), X = (x) => 30 + x * 35, Y = (y) => 150 - y * 420, c = cost(Math.round(k * 100)), top = Math.min(...c), V = (y) => 268 - (y / (Math.max(...c) * 0.62)) * 86, best = least(c) / 10, mode = p.indexOf(Math.max(...p)) / 40;
      const a = at(2) > 0 ? (at(3) > 0 || end > 0 ? best : mix(0, 10, at(2))) : mode, cut = Math.min(N, Math.round(a * 40)), far = p.slice(cut).reduce((s, y) => s + y, 0) / 40, pts = p.map((y, i) => [X(i / 40), Y(y)]);
      if (at(1) > 0) g.poly([[X(a), Y(0)], ...pts.slice(cut), [X(10), Y(0)]], { c: 'yellow', fill: 0.3 * at(1), w: 0 });
      g.line(pts, { c: 'blue', w: 2.8, upto: at(0) }); g.line([[30, 150], [382, 150]], { c: 'soft', w: 1.2 }); range(0, 10).filter((i) => i % 2 === 0).forEach((i) => g.text(String(i), [X(i), 163], { size: 11.5, c: 'soft' })); g.text('days', [340, 163], { size: 11.5, c: 'soft' });
      if (at(1) > 0) { g.line([[X(a), 26], [X(a), 150]], { c: 'yellow', w: 2.2, o: at(1) }); if (at(2) > 0) g.line([[X(a), 174], [X(a), 268]], { c: 'yellow', w: 2.2 }); g.text(`${fix(100 * far, 0)}% lies beyond`, [X(a) > 262 ? X(a) - 66 : X(a) + 66, 30], { size: 13, bold: true, c: 'yellow', o: at(1) }); }
      if (at(2) > 0) { g.line([[30, 268], [382, 268]], { c: 'soft', w: 1 }); const n = at(3) > 0 || end > 0 ? 100 : Math.floor(at(2) * 100); g.line(c.slice(0, n + 1).map((y, i) => [X(i / 10), V(y)]).filter((q) => q[1] > 176), { c: 'red', w: 2.4 }); g.text('expected cost', [76, 282], { size: 12.5, bold: true, c: 'red', o: at(2) }); if (at(3) > 0) { g.dot([X(best), V(top)], { c: 'red', r: 5.5, o: at(3) }); g.text(`best: ${fix(best, 1)}`, [X(best) + 40, 282], { size: 12.5, bold: true, c: 'ink', o: at(3) }); } }
    },
  },
  '31.2': {
    title: 'A theory that explains anything',
    beats: [
      { say: 'A coin is flipped 20 times. Theory F says it is fair. It bets its belief on numbers of heads near 10.' },
      { say: 'Theory U says any bias is possible, all alike. It must spread its belief over every result: $\\frac{1}{21}$ each.' },
      { say: 'You see 12 heads. A bias of 0.6 would fit better than 0.5. Yet F gave this result 2.5 times the probability that U did.' },
      { say: 'So the evidence is for F. U could have explained anything, and that is why it earns little by explaining this.' },
      { say: 'Only when the result leaves the hill does U win. With 16 heads it is ahead by 10 to 1.', move: 2 },
      { say: 'Move the number of heads. Where does the lead change?' },
    ],
    controls: [{ id: 'k', label: 'heads', min: 0, max: 20, step: 1, value: 14 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? Math.round(tour(end, v.k, 5)) : Math.round(mix(12, 16, at(4))), F = range(0, 20).map((i) => C(20, i) / 2 ** 20), U = 1 / 21, X = (i) => 34 + i * 17, Y = (y) => 218 - y * 900, seen = at(2);
      g.line([[26, 218], [390, 218]], { c: 'soft', w: 1.2 }); F.forEach((y, i) => { const o = seen > 0 && i !== k ? 0.45 : 1; const h = 900 * y * at(0); g.rect(X(i), 218 - h, 7, h, { c: 'blue', w: 0, fill: 0.9, o }); const u = 900 * U * at(1); if (at(1) > 0) g.rect(X(i) + 7.5, 218 - u, 7, u, { c: 'red', w: 0, fill: 0.9, o }); if (i % 5 === 0) g.text(String(i), [X(i) + 7, 232], { size: 11.5, c: 'soft' }); });
      g.text('F: fair', [64, 26], { size: 14, bold: true, c: 'blue' }); g.text('U: any bias', [78, 46], { size: 14, bold: true, c: 'red', o: at(1) }); g.text('number of heads', [330, 246], { size: 11.5, c: 'soft' });
      if (seen > 0) { const hi = Math.max(F[k], U); g.arrow([X(k) + 7, Y(hi) - 34], [X(k) + 7, Y(hi) - 6], { c: 'yellow', w: 3, o: seen }); const f = F[k], R = f > U ? f / U : U / f, name = f > U ? 'F' : 'U'; g.text(`${name} is ahead ${R < 1000 ? fix(R, R < 10 ? 1 : 0) : 'over 1000'} to 1`, [310, 30], { size: 15, bold: true, c: f > U ? 'blue' : 'red', o: seen }); const s = Math.max(at(3), end), w = 300 * (f / (f + U)); if (s > 0) { g.rect(50, 262, w * s, 14, { c: 'blue', w: 0, fill: 0.9 }); g.rect(50 + w * s, 262, (300 - w) * s, 14, { c: 'red', w: 0, fill: 0.9 }); g.text('belief, if you began even', [200, 288], { size: 12, c: 'ink', o: s }); } }
    },
  },
};
