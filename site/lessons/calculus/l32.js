// Chapter 32: a function that agrees along every straight way in and still has no limit, and the four corners behind equal mixed derivatives.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

const g0 = (x, y) => (x || y ? (x * x * y) / (x ** 4 + y * y) : 0);

export default {
  '32.1': {
    title: 'Straight in, and still wrong',
    beats: [
      { say: 'Here is the plane from above, coloured by $f = \\frac{x^2y}{x^4+y^2}$. Yellow is high, blue is low. What does $f$ do as we go to the middle?' },
      { say: 'Walk in along a straight line. The value falls to 0.' },
      { say: 'Turn the line. Whatever its direction, the value still falls to 0. So is the limit 0?' },
      { say: 'Now walk in along the parabola $y = x^2$. The value is $\\frac12$, and it stays $\\frac12$ to the end.' },
      { say: 'Every line leaves the bright ridge sooner or later. The parabola never does. There is no single value near the middle, so no limit.' },
      { say: 'Choose another parabola $y = cx^2$ and see its value. Which values can you find as close to the middle as you like?' },
    ],
    controls: [slider('c', 'c', -4, 4, 0.1, 2, n1), slider('d', 'distance', 0.05, 1.3, 0.05, 0.6, n2)],
    draw(g, at, v) {
      const end = at(5), par = Math.max(at(3), end), c = mix(1, v.c, end), W = 1.45, w = 0.5 + 1.9 * at(2), n = 29, st = (2 * W) / n;
      const trip = mix(1.3, 0.12, at(1)), back = mix(trip, mix(1.25, 0.12, at(4)), at(3)), d = mix(back, v.d, end), line = [d * Math.cos(w), d * Math.sin(w)], px = (() => { let [a, b] = [0, 1.4]; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (Math.hypot(m, c * m * m) < d) a = m; else b = m; } return a; })(), cur = [px, c * px * px], P = par > 0.5 ? cur : line, val = g0(...P);
      g.panel([14, 14, 268, 268], [-W, W, -W, W], () => {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -W + (i + 0.5) * st, y = -W + (j + 0.5) * st, z = g0(x, y); if (Math.abs(z) > 0.03) g.rect(x - st / 2, y - st / 2, st, st, { c: z > 0 ? 'yellow' : 'blue', w: 0, fill: 1.5 * Math.abs(z) * at(0) }); }
        g.line([[-W, 0], [W, 0]], { c: 'soft', w: 1 }); g.line([[0, -W], [0, W]], { c: 'soft', w: 1 });
        g.line([[-1.35 * Math.cos(w), -1.35 * Math.sin(w)], [1.35 * Math.cos(w), 1.35 * Math.sin(w)]], { c: 'ink', w: 2.5, o: at(1) * (1 - 0.7 * par) });
        g.line(range(81, (i) => { const x = -1.4 + (2.8 * i) / 80; return [x, c * x * x]; }).filter((p) => Math.abs(p[1]) < W), { c: 'red', w: 3, o: par });
        g.dot([0, 0], { r: 4, c: 'ink' }); g.dot(P, { r: 7, c: par > 0.5 ? 'red' : 'green', o: at(1) });
      });
      hud(g); const X = 296; g.text('value', [X, 60], { align: 'left', size: 14, c: 'soft', o: at(1) }); g.text(n2(val), [X, 84], { align: 'left', size: 20, bold: true, o: at(1) }); g.rect(X, 180 - Math.max(0, 140 * val), 34, Math.abs(140 * val), { c: val > 0 ? 'yellow' : 'blue', w: 0, fill: 0.9, o: at(1) }); g.line([[X - 4, 180], [X + 44, 180]], { c: 'soft', w: 1.5, o: at(1) }); g.text(`distance ${n2(d)}`, [X, 268], { align: 'left', size: 12, c: 'soft', o: at(1) });
    },
  },
  '32.2': {
    title: 'Four corners, two ways round',
    beats: [
      { say: 'Four points of a surface, over the corners of a small rectangle. The numbers are their heights.' },
      { say: 'Walk east along the bottom, then along the top. Each walk has a climb.' },
      { say: 'The two climbs differ, so the east slope changes as you go north. Divided by both sides of the rectangle, this difference is about $f_{xy}$.' },
      { say: 'Now walk north, up the left side and up the right side. These climbs differ too.' },
      { say: 'It is the same number. Both ways it is the two green corners minus the two red ones.' },
      { say: 'Divide it by the area $hk$ and shrink the rectangle. What does it settle at, and where did we need the surface to be smooth?' },
    ],
    controls: [slider('h', 'h', 0.1, 1.2, 0.02, 0.7, n2), slider('k', 'k', 0.1, 1.2, 0.02, 1, n2)],
    draw(g, at, v) {
      const end = at(5), f = (x, y) => 1 + 0.6 * x + 0.3 * y + 0.8 * x * y + 0.35 * x * x * y - 0.2 * Math.sin(2 * y) * x, a = 0.4, b = 0.4, h = mix(mix(0.9, 1.1, at(0)), v.h, end), k = mix(1.1, v.k, end), C = [[a, b], [a + h, b], [a, b + k], [a + h, b + k]], Z = C.map((p) => f(...p)), D = Z[3] - Z[2] - Z[1] + Z[0], ew = Math.max(at(1) * (1 - at(3)), 0), ns = Math.max(at(3) * (1 - end), 0), mark = Math.max(at(4), end);
      const w = 230 * (h / 1.2), t = 165 * (k / 1.2), X0 = 60, Y0 = 214, P = [[X0, Y0], [X0 + w, Y0], [X0, Y0 - t], [X0 + w, Y0 - t]];
      hud(g); g.poly([P[0], P[1], P[3], P[2]], { c: 'blue', w: 2, fill: 0.12 });
      const go = (i, j, s, o, c) => { if (o > 0) g.arrow([P[i][0], P[i][1]], [P[i][0] + (P[j][0] - P[i][0]) * Math.min(1, s), P[i][1] + (P[j][1] - P[i][1]) * Math.min(1, s)], { c, w: 4, o }); };
      go(0, 1, at(1), ew, 'yellow'); go(2, 3, at(1), ew, 'yellow'); go(0, 2, at(3), ns, 'yellow'); go(1, 3, at(3), ns, 'yellow');
      Z.forEach((z, i) => { g.dot(P[i], { r: 7 + 3 * at(4) * (1 - end), c: mark > 0.5 ? (i === 0 || i === 3 ? 'green' : 'red') : 'ink' }); g.text(n2(z), [P[i][0] + (i % 2 ? 14 : -14), P[i][1] + (i < 2 ? 20 : -16)], { size: 13, bold: true, align: i % 2 ? 'left' : 'right', c: mark > 0.5 ? (i === 0 || i === 3 ? 'green' : 'red') : 'ink' }); });
      const say = (s, y, o, c = 'soft', bold = false) => g.text(s, [386, y], { align: 'right', size: 13, c, o, bold });
      say(`top climb ${n2(Z[3] - Z[2])}`, 14, ew, 'yellow'); say(`bottom climb ${n2(Z[1] - Z[0])}`, 282, ew, 'yellow'); say(`right ${n2(Z[3] - Z[1])}`, 32, ns, 'yellow'); say(`left ${n2(Z[2] - Z[0])}`, 282, ns, 'yellow');
      g.text(`difference ${n2(D)}`, [16, 282], { align: 'left', size: 14, bold: true, o: at(2) }); g.text(`÷ hk = ${n2(D / h / k)}`, [386, 282], { align: 'right', size: 14, bold: true, c: 'green', o: end }); void PI;
    },
  },
};
