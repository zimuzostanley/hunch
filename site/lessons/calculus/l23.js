// Chapter 23: the area beside a curve and the area under it fill a rectangle, so an inverse function can be integrated without a formula for it.
import { mix, slider, range, n2, hud } from './lib.js';

const f = (x) => 0.35 * x ** 3 + 0.45 * x, F = (x) => (0.35 * x ** 4) / 4 + (0.45 * x * x) / 2, B = 2;

export default {
  '23.1': {
    title: 'Integrating an inverse without a formula',
    beats: [
      { say: 'Here is $y = 0.35x^3 + 0.45x$, up to $x = b$. Read it sideways and it is the inverse: $x$ as a function of $y$.' },
      { say: 'We want the integral of the inverse, $\\int x\\,dy$. Each thin strip lies sideways, from the axis to the curve.' },
      { say: 'Together the strips fill the area beside the curve. Solving the cubic for $x$ would be hard work.' },
      { say: 'The area under the curve is easy: $\\int y\\,dx$ is the integral of a polynomial.' },
      { say: 'Side area and lower area fit together into a rectangle, $b$ wide and $f(b)$ high. So $\\int x\\,dy = b f(b) - \\int y\\,dx$.' },
      { say: 'Move $b$. Then start both integrals at $a$ instead of 0. What must be taken away from the rectangle?' },
    ],
    controls: [slider('b', 'b', 0.6, 2, 0.01, 1.7, n2), slider('a', 'a', 0, 1.2, 0.01, 0, n2)],
    draw(g, at, v) {
      const end = at(5), b = mix(1.8, v.b, end), a = Math.min(mix(0, v.a, end), b - 0.1), n = 14, side = at(1), full = at(2), low = at(3), box = at(4), xs = range(61, (i) => a + ((b - a) * i) / 60), all = range(81, (i) => (B * i) / 80);
      g.panel([40, 20, 236, 236], [0, 2.05, 0, 3.8], () => {
        g.poly([[0, f(a)], ...xs.map((x) => [x, f(x)]), [0, f(b)]], { c: 'green', w: 0, fill: 0.5, o: full });
        range(n, (i) => { const y0 = f(a) + ((f(b) - f(a)) * i) / n, y1 = y0 + (f(b) - f(a)) / n, ym = (y0 + y1) / 2; let [p, q] = [a, b]; for (let k = 0; k < 24; k++) { const m = (p + q) / 2; if (f(m) < ym) p = m; else q = m; } const t = Math.max(0, Math.min(1, side * n - i)); g.rect(0, y0, p * t, y1 - y0, { c: 'green', w: 1, fill: 0.3, o: t * (1 - 0.8 * full) }); });
        g.poly([[a, 0], ...xs.map((x) => [x, f(x)]), [b, 0]], { c: 'blue', w: 0, fill: 0.45, o: low });
        g.poly([[0, 0], [a, 0], [a, f(a)], [0, f(a)]], { c: 'red', w: 1.5, fill: 0.25, o: end * (a > 0.02 ? 1 : 0) });
        g.poly([[0, 0], [b, 0], [b, f(b)], [0, f(b)]], { c: 'yellow', w: 2.5, o: box });
        g.line([[0, 3.8], [0, 0], [2.05, 0]], { c: 'soft', w: 1.5 }); g.line(all.map((x) => [x, f(x)]), { c: 'ink', w: 3, upto: at(0) }); g.dot([b, f(b)], { c: 'yellow', r: 5, o: at(0) });
      });
      hud(g); const E = b * f(b) - a * f(a), L = F(b) - F(a), y = (i) => 60 + 34 * i;
      g.text(`beside ${n2(E - L)}`, [388, y(0)], { align: 'right', size: 14, c: 'green', o: full }); g.text(`below ${n2(L)}`, [388, y(1)], { align: 'right', size: 14, c: 'blue', o: low }); g.text(`${a > 0.02 ? 'box − corner' : 'box'} ${n2(E)}`, [388, y(2)], { align: 'right', size: 14, bold: true, c: 'yellow', o: box });
      g.text('x', [282, 262], { size: 13, c: 'soft' }); g.text('y', [26, 26], { size: 13, c: 'soft' });
    },
  },
};
