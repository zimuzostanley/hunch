// Chapter 19: a rule fed with its own output, drawn as a staircase between a curve and the diagonal.
import { mix, slider, n2, hud, range } from './lib.js';

const P = 1, g = (x, m, c) => P + m * (x - P) + c * (x - P) ** 2;

export default {
  '19.1': {
    title: 'Feeding a rule its own output',
    beats: [
      { say: 'A rule turns $x$ into $g(x)$: go across to $x$, then up to the curve. Now feed the answer back in as the next $x$.' },
      { say: 'The diagonal does the feeding back. Go across to it, and your height has become your new $x$.' },
      { say: 'Up to the curve, across to the diagonal, again and again. Here the steps close in on the crossing, where output equals input. Such a picture is called a cobweb diagram.' },
      { say: 'Tilt the curve so that it falls there. The same steps now wind round the crossing, but they still close in.' },
      { say: 'Make it steeper than 1 and they wind outwards. Same crossing, same start, opposite fate.' },
      { say: 'Lay the curve flat at the crossing and the steps arrive almost at once. Newton\'s method builds a rule with exactly this slope: 0.' },
      { say: 'Set the slope yourself. Where is the border between closing in and running away, and what happens right on it?' },
    ],
    controls: [slider('m', 'slope at the crossing', -1.6, 1.6, 0.01, 0.4, n2), slider('s', 'start', 0.05, 1.95, 0.01, 0.2, n2)],
    draw(p, at, v) {
      const end = at(6), m = mix(mix(mix(mix(0.7, -0.75, at(3)), -1.15, at(4)), 0, at(5)), v.m, end), c = mix(mix(0, 0.35, at(5)), 0, end), s = mix(mix(0.15, 0.62, at(3)), v.s, end), x0 = mix(s, 0.1, at(5) * (1 - end));
      const pts = [[x0, 0]]; let x = x0; for (let i = 0; i < 14; i++) { const y = g(x, m, c); pts.push([x, y], [y, y]); x = y; if (Math.abs(x) > 6) break; }
      const show = at(6) > 0 ? 29 : at(0) + at(1) + at(2) * 27, k = Math.min(pts.length - 1, Math.floor(show)), part = pts.slice(0, k + 1); if (k < pts.length - 1) { const t = show - k; part.push([mix(pts[k][0], pts[k + 1][0], t), mix(pts[k][1], pts[k + 1][1], t)]); }
      p.panel([82, 10, 246, 246], [-0.1, 2.1, -0.1, 2.1], () => {
        p.line([[-0.1, 0], [2.1, 0]], { c: 'soft', w: 1.5 }); p.line([[0, -0.1], [0, 2.1]], { c: 'soft', w: 1.5 });
        p.line([[-0.1, -0.1], [2.1, 2.1]], { c: 'soft', w: 2, dash: true, o: Math.max(0.35, at(1)) });
        p.line(range(61, (i) => { const u = -0.1 + (2.2 * i) / 60; return [u, g(u, m, c)]; }), { c: 'blue', w: 3 });
        p.line(part, { c: 'yellow', w: 2.2 }); p.dot([P, P], { c: 'green', r: 6, o: at(2) }); p.dot(part[part.length - 1], { c: 'yellow', r: 5 }); p.dot([x0, 0], { c: 'red', r: 5 });
      }, true);
      hud(p); const a = Math.abs(m), word = Math.abs(a - 1) < 0.006 ? 'neither' : a < 1 ? 'closes in' : 'runs away';
      p.text(`slope at the crossing ${n2(m)}`, [16, 280], { align: 'left', size: 14, c: 'blue', o: at(2) }); p.text(word, [388, 280], { align: 'right', size: 15, bold: true, c: word === 'closes in' ? 'green' : 'red', o: at(2) }); p.text('output', [44, 24], { size: 13, c: 'soft' }); p.text('input', [360, 246], { size: 13, c: 'soft' });
    },
  },
};
