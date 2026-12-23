// Chapter 21: strips of a rate become steps of the total, and the steps stack from one end to the other.
import { mix, slider, range, n0, n2, hud } from './lib.js';

const F = (x) => 0.35 + 0.55 * x + 0.32 * Math.sin(1.7 * x), f = (x) => 0.55 + 0.544 * Math.cos(1.7 * x), B = 4;

export default {
  '21.1': {
    title: 'Why only the two ends matter',
    beats: [
      { say: 'Above is a rate $f$. Below is a total $F$ whose slope at every point is that rate.' },
      { say: 'Cut the interval into pieces. On each piece, $F$ goes up by some amount. Put those rises next to each other.' },
      { say: 'Each rise is a slope times a width. The slope is a height of $f$, so each rise is the area of a strip above it.' },
      { say: 'Slide the rises to one side. Each starts where the one before it stopped, so together they are just last height minus first.' },
      { say: 'Cut finer. The strips fill the area under $f$. The stack of rises has not changed at all.' },
      { say: 'Choose the number of pieces and the right-hand end. What would happen to the stack if $f$ went below the axis?' },
    ],
    controls: [slider('n', 'pieces', 1, 24, 1, 5, n0), slider('b', 'right end', 0.5, 4, 0.05, 4, n2)],
    draw(g, at, v) {
      const end = at(5), b = mix(B, v.b, end), n = Math.round(mix(4 + 12 * at(4), v.n, end)), h = b / n, col = ['yellow', 'green'], W = 5.3, stack = Math.max(at(3), end), o1 = Math.max(at(1), end), o2 = Math.max(at(2), end);
      const xs = range(97, (i) => (B * i) / 96);
      g.panel([28, 10, 356, 100], [-0.1, W, -0.08, 1.25], () => {
        range(n, (i) => { const rise = F((i + 1) * h) - F(i * h); g.rect(i * h, 0, h, rise / h, { fill: 0.45, c: col[i % 2], w: 1, o: o2 }); });
        g.line([[0, 0], [B, 0]], { c: 'soft', w: 1.5 }); g.line(xs.map((x) => [x, f(x)]), { c: 'blue', w: 3, upto: at(0) });
      });
      g.panel([28, 122, 356, 134], [-0.1, W, 0, 2.95], () => {
        g.line([[0, 0.02], [B, 0.02]], { c: 'soft', w: 1.5 }); g.line(xs.map((x) => [x, F(x)]), { c: 'red', w: 3, upto: at(0) });
        range(n, (i) => { const x = i * h, y0 = F(x), y1 = F(x + h), X = mix(x + h, 4.65, stack); g.line([[x, y0], [x + h, y0]], { c: 'soft', w: 1, dash: true, o: o1 }); g.rect(X - 0.06, y0, 0.12, y1 - y0, { c: col[i % 2], fill: 0.9, w: 0, o: o1 }); });
        g.dot([0, F(0)], { c: 'red', r: 5, o: stack }); g.dot([b, F(b)], { c: 'red', r: 5, o: stack }); g.line([[0, F(0)], [4.65, F(0)]], { c: 'soft', w: 1, dash: true, o: stack }); g.line([[b, F(b)], [4.65, F(b)]], { c: 'soft', w: 1, dash: true, o: stack });
      });
      hud(g); g.text('f', [14, 24], { size: 15, c: 'blue' }); g.text('F', [14, 140], { size: 15, c: 'red' });
      g.text(`sum of strips ${n2(F(b) - F(0))}`, [24, 280], { align: 'left', size: 14, c: 'green', o: o2 }); g.text(`last − first = ${n2(F(b) - F(0))}`, [388, 280], { align: 'right', size: 14, bold: true, c: 'yellow', o: stack });
    },
  },
};
