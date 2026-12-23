// Chapter 17: the nearest point of a curve, found by blowing up a circle, and why the radius meets the curve at right angles.
import { mix, slider, range, n2, hud } from './lib.js';

const f = (x) => x * x, D = (x, c) => Math.hypot(x, x * x - c), best = (c) => (c > 0.5 ? Math.sqrt(c - 0.5) : 0);

export default {
  '17.1': {
    title: 'Why the nearest point is at a right angle',
    beats: [
      { say: 'Which point of the curve $y = x^2$ is nearest to the yellow point at height 2?' },
      { say: 'Blow up a circle round the yellow point. While it misses the curve, nothing on the curve is that close.' },
      { say: 'It stops at the first touch. That radius is the least distance, and there are two nearest points, not one.' },
      { say: 'At the touch, circle and curve share a tangent. A radius meets its circle at a right angle, so it meets the curve at one too.' },
      { say: 'Slide to the bottom of the curve. The angle is right there as well, but this point is farther away. A level point can be the wrong answer.' },
      { say: 'Move the yellow point and the point on the curve. How low must the yellow point be before the bottom becomes the nearest?' },
    ],
    controls: [slider('c', 'height of the point', 0.1, 2.6, 0.01, 1.5, n2), slider('x', 'point on the curve', -1.6, 1.6, 0.01, 0.6, n2)],
    draw(g, at, v) {
      const end = at(5), c = mix(2, v.c, end), b = best(2), x = mix(mix(b, 0, at(4)), v.x, end), r0 = D(b, 2), rad = mix(mix(0, r0 * 0.82, at(1)), r0, at(2)), R = mix(mix(rad, D(x, c), at(4)), D(x, c), end), y = f(x), m = 2 * x, right = Math.abs(x + (y - c) * m) < 0.03, near = D(x, c) <= D(best(c), c) + 2e-3;
      g.panel([30, 12, 340, 244], [-2.1, 2.1, -0.35, 2.68], () => {
        g.line([[-2.1, 0], [2.1, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.35], [0, 2.68]], { c: 'soft', w: 1.5 });
        g.line(range(97, (i) => [-1.63 + (3.26 * i) / 96, f(-1.63 + (3.26 * i) / 96)]), { c: 'blue', w: 3, o: at(0) });
        g.line(range(97, (i) => [R * Math.cos((i * Math.PI) / 48), c + R * Math.sin((i * Math.PI) / 48)]), { c: near || at(4) < 0.5 ? 'green' : 'red', w: 2, o: at(1) });
        g.line([[0, c], [x, y]], { c: 'yellow', w: 2.5, o: at(2) }); const L = 0.7 / Math.hypot(1, m); g.line([[x - L, y - m * L], [x + L, y + m * L]], { c: 'violet', w: 2.5, o: at(3) });
        const u = Math.hypot(x, y - c) || 1, e = [-x / u, (c - y) / u], t = [1 / Math.hypot(1, m), m / Math.hypot(1, m)], s = 0.13; g.line([[x + e[0] * s, y + e[1] * s], [x + (e[0] + t[0]) * s, y + (e[1] + t[1]) * s], [x + t[0] * s, y + t[1] * s]], { c: 'text', w: 1.5, o: right ? at(3) : 0 });
        g.dot([-b, f(b)], { c: 'green', r: 5, o: at(2) * (1 - at(4)) }); g.dot([x, y], { c: 'green', r: 6, o: at(2) }); g.dot([0, c], { c: 'yellow', r: 6, o: at(0) });
      }, true);
      hud(g); g.text(`circle radius ${n2(R)}`, [16, 278], { align: 'left', size: 14, c: 'green', o: at(1) }); g.text(near ? 'nearest' : right ? 'right angle, but not nearest' : 'not nearest', [388, 278], { align: 'right', size: 14, bold: true, c: near ? 'green' : 'red', o: at(3) });
    },
  },
};
