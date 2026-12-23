// Chapter 18: two shrinking functions drawn as one path into the origin. The ratio is the slope of a chord, and slopes take over.
import { mix, slider, range, n2, hud } from './lib.js';

const g = (t) => t + 0.35 * t * t, f = (t) => 1.6 * t - 0.75 * t * t + 0.28 * t ** 3, G = (t) => 1 + 0.7 * t, F = (t) => 1.6 - 1.5 * t + 0.84 * t * t;
/** The place on the way in where the path runs parallel to its chord. */
const mid = (t) => { let lo = 0, hi = t; const k = f(t) / g(t), s = Math.sign(F(1e-6) / G(1e-6) - k); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (Math.sign(F(m) / G(m) - k) === s) lo = m; else hi = m; } return lo; };

export default {
  '18.1': {
    title: 'Why the slopes decide 0/0',
    beats: [
      { say: 'Two quantities $f$ and $g$ both shrink to 0. Draw $g$ across and $f$ up, and they become one moving point.' },
      { say: 'It runs into the corner, where both are 0. There $\\frac{f}{g}$ says nothing. So look at it just before.' },
      { say: 'The ratio $\\frac{f}{g}$ is height over width: the slope of the straight line from the corner to the point.' },
      { say: 'Somewhere on the way in, the path runs parallel to that line. Its slope there is $\\frac{f\'}{g\'}$. This is Cauchy\'s theorem.' },
      { say: 'Move the point in. The parallel place is caught between it and the corner, so the two slopes end up the same.' },
      { say: 'Drag the point yourself. Which number do both ratios close in on, and can you see it in the path?' },
    ],
    controls: [slider('t', 'time left', 0.02, 1.5, 0.01, 1.2, n2)],
    draw(p, at, v) {
      const end = at(5), t = Math.max(0.02, mix(mix(mix(mix(1.5, 0.02, at(1)), 1.45, at(2)), 0.3, at(4)), v.t, end)), c = mid(t), X = g(t), Y = f(t), k = Y / X, m = F(c) / G(c), on = Math.max(at(3), end);
      p.panel([20, 14, 350, 236], [-0.2, 2.9, -0.2, 1.9], () => {
        p.line([[-0.2, 0], [2.9, 0]], { c: 'soft', w: 1.5 }); p.line([[0, -0.2], [0, 1.9]], { c: 'soft', w: 1.5 });
        p.line(range(81, (i) => [g((1.5 * i) / 80), f((1.5 * i) / 80)]), { c: 'blue', w: 3, o: at(0) });
        p.line([[0, 0], [X, 0]], { c: 'soft', w: 2, dash: true, o: at(2) }); p.line([[X, 0], [X, Y]], { c: 'soft', w: 2, dash: true, o: at(2) });
        p.line([[0, 0], [X * 1.12, Y * 1.12]], { c: 'yellow', w: 2.5, o: at(2) });
        const L = 0.45; p.line([[g(c) - L, f(c) - m * L], [g(c) + L, f(c) + m * L]], { c: 'green', w: 3, o: on }); p.dot([g(c), f(c)], { c: 'green', r: 5, o: on });
        p.dot([X, Y], { c: 'yellow', r: 6.5, o: at(0) });
      });
      hud(p); p.text('g across, f up', [368, 206], { align: 'right', size: 13, c: 'soft', o: at(0) });
      p.text(`f / g = ${n2(k)}`, [24, 278], { align: 'left', size: 15, bold: true, c: 'yellow', o: at(2) }); p.text(`slope of the path there = ${n2(m)}`, [388, 278], { align: 'right', size: 15, bold: true, c: 'green', o: on });
    },
  },
};
