// Chapter 31: the error of the tangent line, measured in units of half a square, is always a height of the second derivative.
import { mix, slider, range, n2, hud } from './lib.js';

const f = (x) => 0.35 + 0.25 * x + 0.12 * x ** 3 - 0.018 * x ** 4, d1 = (x) => 0.25 + 0.36 * x * x - 0.072 * x ** 3, d2 = (x) => 0.72 * x - 0.216 * x * x;

export default {
  '31.1': {
    title: 'What the error is made of',
    beats: [
      { say: 'A curve and its tangent at $a$. At distance $h$ the tangent misses by the red gap. How big is it?' },
      { say: 'Suppose the bending $f\'\'$ were the same all along, say $m$. Then at distance $z$ the slopes of curve and tangent differ by $mz$. Add that up from 0 to $h$: the gap is exactly $\\frac12mh^2$.' },
      { say: 'Really the bending changes. Below is $f\'\'$ between $a$ and $x$. It has a least and a greatest height there.' },
      { say: 'So the gap lies between $\\frac12h^2$ times the least and $\\frac12h^2$ times the greatest.' },
      { say: 'Turn that round. The gap divided by $\\frac12h^2$ is a height between them, so $f\'\'$ takes it somewhere: at $c$.' },
      { say: 'Move the centre and the point. Can the yellow line ever leave the band? As $h$ shrinks, how far along does $c$ sit?' },
    ],
    controls: [slider('a', 'centre a', 0, 1.2, 0.02, 0.3, n2), slider('h', 'distance h', 0.2, 1.4, 0.02, 1.1, n2)],
    draw(g, at, v) {
      const end = at(5), a = mix(0.2, v.a, end), h = mix(mix(1.3, 1.45, at(1)), v.h, end), x = a + h, T = (z) => f(a) + d1(a) * (z - a), gap = f(x) - T(x), q = gap / (h * h / 2), S = range(41, (i) => a + (h * i) / 40), lo = Math.min(...S.map(d2)), hi = Math.max(...S.map(d2)), c = S.reduce((p, z) => (Math.abs(d2(z) - q) < Math.abs(d2(p) - q) ? z : p), a), W = [-0.1, 2.8], sh = Math.max(at(3), end);
      g.panel([18, 8, 364, 140], [...W, 0, 2.6], () => {
        g.line([[W[0], 0.02], [W[1], 0.02]], { c: 'soft', w: 1 }); if (sh > 0) g.poly([...S.map((z) => [z, T(z) + (lo * (z - a) ** 2) / 2]), ...S.slice().reverse().map((z) => [z, T(z) + (hi * (z - a) ** 2) / 2])], { c: 'green', w: 1, fill: 0.25, o: sh });
        g.line(range(61, (i) => { const z = W[0] + ((W[1] - W[0]) * i) / 60; return [z, f(z)]; }), { c: 'blue', w: 3 }); g.line([[W[0], T(W[0])], [W[1], T(W[1])]], { c: 'ink', w: 2, upto: at(0) }); g.line([[x, T(x)], [x, f(x)]], { c: 'red', w: 5, o: at(0) }); g.dot([a, f(a)], { r: 5, c: 'ink' });
      });
      const low = Math.max(at(2), end);
      g.panel([18, 160, 364, 104], [...W, -0.12, 0.8], () => {
        if (low > 0) { g.line([[W[0], 0], [W[1], 0]], { c: 'soft', w: 1, o: low }); g.rect(a, lo, h, hi - lo, { c: 'green', w: 1, fill: 0.2, o: low }); g.line(range(61, (i) => { const z = W[0] + ((W[1] - W[0]) * i) / 60; return [z, Math.max(-0.1, d2(z))]; }), { c: 'blue', w: 2.5, o: low }); }
        if (at(4) > 0) { g.line([[a, q], [x, q]], { c: 'yellow', w: 2.5, o: at(4) }); g.line([[c, 0], [c, q]], { c: 'yellow', w: 2, dash: true, o: at(4) }); g.dot([c, q], { r: 5, c: 'yellow', o: at(4) }); }
      });
      hud(g); g.text(`gap ${gap.toFixed(3)}`, [22, 26], { align: 'left', size: 13, c: 'red', o: at(0) }); g.text(`gap ÷ ½h² = ${q.toFixed(3)}`, [22, 288], { align: 'left', size: 13, c: 'yellow', o: at(1) }); g.text(`c is ${n2((c - a) / h)} of the way`, [382, 288], { align: 'right', size: 13, bold: true, o: at(4) });
    },
  },
};
