// Chapter 27: the midpoint rectangle is the trapezium under a tangent, so chord and tangent trap the area, and a blend cancels their errors.
import { mix, slider, range, n3, hud } from './lib.js';

const f = (x) => 0.35 + 0.42 * x * x - 0.02 * x ** 3, d = (x) => 0.84 * x - 0.06 * x * x, F = (x) => 0.35 * x + 0.14 * x ** 3 - 0.005 * x ** 4, B = 2.4;

export default {
  '27.1': {
    title: 'Chord above, tangent below',
    beats: [
      { say: 'One strip of a curve that bends upwards. The straight chord lies above it, so the trapezium is too big.' },
      { say: 'Now a rectangle as high as the curve at the midpoint. Is it too big or too small? It is hard to see.' },
      { say: 'Turn its top about the middle point. What it gains on one side it loses on the other, so the area stays the same.' },
      { say: 'Turned as far as the tangent, the top lies below the curve everywhere. So the midpoint rectangle is too small.' },
      { say: 'The true area is caught between the two. The tangent misses by about half as much as the chord.' },
      { say: 'So take two parts of midpoint and one of trapezium. Move the strip and its width, and compare the errors. That blend is Simpson’s rule.' },
    ],
    controls: [slider('m', 'middle', 0.8, 1.6, 0.01, 1.2, (x) => x.toFixed(2)), slider('h', 'width', 0.3, 1.6, 0.01, 1.4, (x) => x.toFixed(2))],
    draw(g, at, v) {
      const end = at(5), m = mix(1.2, v.m, end), h = mix(1.5, v.h, end), a = m - h / 2, b = m + h / 2, xs = range(41, (i) => a + (h * i) / 40), turn = Math.max(at(2) * 0.6 + at(3) * 0.4, end), s = d(m) * turn, top = (x) => f(m) + s * (x - m), I = F(b) - F(a), T = (h * (f(a) + f(b))) / 2, M = h * f(m), fan = Math.max(at(4), end);
      g.panel([20, 14, 250, 250], [0, B, 0, 2.7], () => {
        g.line([[0, 0], [B, 0]], { c: 'soft', w: 1.5 });
        g.poly([[a, 0], [a, f(a)], [b, f(b)], [b, 0]], { c: 'red', w: 1, fill: 0.18 + 0.2 * (1 - at(1)), o: at(0) * (1 - 0.7 * Math.max(0, at(1) - at(4))) });
        g.poly([[a, 0], [a, top(a)], [b, top(b)], [b, 0]], { c: 'green', w: 1.5, fill: 0.35, o: at(1) });
        g.poly([[a, f(a)], ...xs.map((x) => [x, f(x)]), [b, f(b)]], { c: 'red', w: 0, fill: 0.6, o: fan }); g.poly([...xs.map((x) => [x, f(x)]), [b, top(b)], [a, top(a)]], { c: 'yellow', w: 0, fill: 0.6, o: fan });
        g.line(range(61, (i) => [(B * i) / 60, f((B * i) / 60)]), { c: 'blue', w: 3 }); g.line([[a, f(a)], [b, f(b)]], { c: 'red', w: 2.5, o: at(0) }); g.line([[a, top(a)], [b, top(b)]], { c: 'green', w: 3, o: at(1) }); g.dot([m, f(m)], { c: 'green', r: 5, o: at(1) });
      });
      hud(g); const X = 392, t = (s2, y, c, o, bold) => g.text(s2, [X, y], { align: 'right', size: 13, c, o, bold }), sg = (x) => (Math.abs(x) < 0.0005 ? '0.000' : `${x > 0 ? '+' : '−'}${n3(Math.abs(x))}`);
      t(`chord ${sg(T - I)}`, 60, 'red', Math.max(at(0) * 0.999, 0), false); t(`middle ${sg(M - I)}`, 90, 'green', at(3)); t(`blend ${sg((2 * M + T) / 3 - I)}`, 130, 'yellow', at(5), true); t('error', 34, 'soft', at(0));
    },
  },
};
