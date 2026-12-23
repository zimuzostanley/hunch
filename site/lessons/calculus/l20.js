// Chapter 20: the average height of a curve is where the water settles, and the curve must cross that level.
import { mix, slider, range, n2, hud } from './lib.js';

const f = (x) => 1.55 + 0.95 * Math.sin(1.25 * x - 0.6) + 0.12 * x, B = 6, N = 240, AV = range(N, (i) => f((B * (i + 0.5)) / N)).reduce((a, b) => a + b, 0) / N;
const over = (c) => range(N, (i) => Math.max(0, f((B * (i + 0.5)) / N) - c)).reduce((a, b) => a + b, 0) * (B / N), under = (c) => over(c) - (AV - c) * B;

export default {
  '20.1': {
    title: 'The average height of a curve',
    beats: [
      { say: 'What is the average height of this curve? There are infinitely many heights, so you cannot add them and divide.' },
      { say: 'Think of the area below as water between two walls. Pull out the curve and let it settle.' },
      { say: 'The water keeps its area and becomes a rectangle. Its height is the average: area divided by width.' },
      { say: 'So what sticks out above the level fills exactly what is missing below it.' },
      { say: 'Part of the curve is above the level and part is below. An unbroken curve has to cross it, so somewhere the height equals the average.' },
      { say: 'Set a level by hand until the two areas match. Could it still work if the curve were allowed to jump?' },
    ],
    controls: [slider('c', 'level', 0.6, 2.9, 0.01, 1.2, n2)],
    draw(g, at, v) {
      const end = at(5), c = mix(AV, v.c, end), s = at(1), top = (x) => mix(f(x), AV, s), xs = range(121, (i) => (B * i) / 120), lv = Math.max(at(2), end), diff = Math.max(at(3), end), curve = Math.max(1 - 0.65 * Math.min(1, s), at(3));
      g.panel([24, 14, 352, 232], [-0.2, 6.2, -0.15, 3.5], () => {
        g.poly([[0, 0], ...xs.map((x) => [x, top(x)]), [B, 0]], { c: 'blue', w: 0, fill: 0.3, o: at(0) * (1 - 0.75 * diff) });
        const hi = xs.map((x) => [x, Math.max(c, f(x))]), lo = xs.map((x) => [x, Math.min(c, f(x))]); g.poly([[0, c], ...hi, [B, c]], { c: 'green', w: 0, fill: 0.55, o: diff }); g.poly([[0, c], ...lo, [B, c]], { c: 'red', w: 0, fill: 0.5, o: diff });
        g.line(xs.map((x) => [x, f(x)]), { c: 'blue', w: 3, o: curve, upto: at(0) }); g.line([[0, 3.4], [0, 0], [B, 0], [B, 3.4]], { c: 'soft', w: 2 }); g.line([[0, c], [B, c]], { c: 'yellow', w: 2.5, o: lv });
        xs.slice(1).forEach((x, i) => { if ((f(x) - c) * (f(xs[i]) - c) <= 0) g.dot([x, c], { c: 'yellow', r: 6, o: Math.max(at(4), 0) }); });
      });
      hud(g); g.text(`level ${n2(c)}`, [24, 276], { align: 'left', size: 14, bold: true, c: 'yellow', o: lv }); const E = over(c), U = under(c), ok = Math.abs(E - U) < 0.04;
      g.text(`above ${n2(E)}`, [212, 276], { align: 'center', size: 14, c: 'green', o: diff }); g.text(`missing below ${n2(U)}`, [384, 276], { align: 'right', size: 14, c: ok ? 'green' : 'red', o: diff });
    },
  },
};
