// Chapter 25: a spike turned on its side is a tail, which is why the two power tests are opposite.
import { mix, slider, range, n2, hud } from './lib.js';

const M = 4.6;

export default {
  '25.1': {
    title: 'A spike is a tail on its side',
    beats: [
      { say: 'Here is $y = \\frac{1}{\\sqrt x}$ on $0 < x \\le 1$. It climbs without limit at 0. Is the area of this spike finite?' },
      { say: 'Cut off the square below height 1. What is left is the part that goes up for ever.' },
      { say: 'Turn the picture over along the diagonal, so that $x$ and $y$ change places. Areas stay the same.' },
      { say: 'The spike is now a tail. From $y = \\frac{1}{\\sqrt x}$ we get $x = \\frac{1}{y^2}$, so it is the tail of $\\frac{1}{x^2}$.' },
      { say: 'That tail has area 1. So the spike has area 1 as well, and with its square it makes 2.' },
      { say: 'Choose the power $p$ of the spike. Its tail has power $\\frac1p$. Which $p$ makes the tail fall too slowly? What is special about $p = 1$?' },
    ],
    controls: [slider('p', 'power p', 0.25, 2, 0.05, 0.75, n2)],
    draw(g, at, v) {
      const end = at(5), p = mix(0.5, v.p, end), t = at(2), xs = range(161, (i) => 0.004 + (0.996 * (i / 160) ** 2)), f = (x) => x ** -p;
      // Points (x, y) are carried across the diagonal by a turn in space: the distance from the line y = x is scaled from 1 to -1.
      const c = Math.cos(Math.PI * t), T = ([x, y]) => { const m = (x + y) / 2, d = ((x - y) / 2) * c; return [m + d, m - d]; }, up = xs.map((x) => [x, Math.min(f(x), 12)]), o1 = at(1), fin = p < 0.999;
      g.panel([28, 14, 262, 262], [0, M, 0, M], () => {
        g.line([[0, M], [0, 0], [M, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [M, M]], { c: 'soft', w: 1, dash: true, o: Math.min(1, at(2) * 3) * (1 - at(4)) });
        g.poly([[0, 1], [0, 12], ...up, [1, 1]].map(T), { c: 'green', w: 0, fill: 0.5 }); g.poly([[0, 0], [0, 1], [1, 1], [1, 0]].map(T), { c: 'blue', w: 1.5 * o1, fill: 0.4 });
        g.line(up.map(T), { c: t > 0.5 ? 'yellow' : 'red', w: 3, upto: at(0) });
      });
      hud(g); const s = p.toFixed(2).replace(/0$/, ''), q = (1 / p).toFixed(2).replace(/\.?0+$/, ''); g.text(`spike: power ${s}`, [394, 60], { align: 'right', size: 12, c: 'red' }); g.text(`tail: power ${q}`, [394, 86], { align: 'right', size: 12, c: 'yellow', o: at(3) });
      g.text('square 1', [394, 124], { align: 'right', size: 13, c: 'blue', o: o1 }); g.text(fin ? `rest ${n2(p / (1 - p))}` : 'rest: no limit', [394, 150], { align: 'right', size: 13, c: 'green', o: at(4) }); g.text(fin ? `total ${n2(1 / (1 - p))}` : '', [394, 180], { align: 'right', size: 14, bold: true, o: at(4) });
    },
  },
};
