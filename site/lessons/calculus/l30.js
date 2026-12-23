// Chapter 30: the exponential whose velocity is its own position turned, and the obstacle off the real line.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

export default {
  '30.1': {
    title: 'Always at right angles to where you are',
    beats: [
      { say: 'Multiply a number by $i$ and its arrow makes a quarter turn. Do it twice and the arrow points the other way: $i^2 = -1$.' },
      { say: 'Now let a point move by a rule: its velocity is $i$ times its position. It starts at 1, so it sets off straight up.' },
      { say: 'As it moves, the arrow of its velocity turns with it. It always points sideways, never out and never in.' },
      { say: 'So the distance from 0 stays 1, and so does the speed. After time $t$ it has gone $t$ along the circle.' },
      { say: 'The rule “rate of change is $i$ times the value, starting at 1” is what $e^{it}$ means. So $e^{it}$ is this point, and $e^{i\\pi} = -1$.' },
      { say: 'Now the velocity is $a + i$ times the position. Choose $a$ and the time. What does $a$ do to the path, and what does it leave alone?' },
    ],
    controls: [slider('a', 'a', -0.4, 0.2, 0.02, -0.2, n2), slider('t', 'time t', 0, 12.5, 0.05, 6, n1)],
    draw(g, at, v) {
      const end = at(5), a = mix(0, v.a, end), t = mix(mix(mix(0.001, 1.1, at(2)), 2.4, at(3)) + (PI - 2.4) * at(4), v.t, end), R = Math.exp(a * t), x = R * Math.cos(t), y = R * Math.sin(t), k = 0.62, V = [a * x - y, a * y + x], W = Math.max(1.55, mix(1.55, Math.max(1.55, 1.25 * R), end));
      g.panel([62, 8, 276, 252], [-W * 1.1, W * 1.1, -W, W], () => {
        g.line([[-W * 1.1, 0], [W * 1.1, 0]], { c: 'soft', w: 1 }); g.line([[0, -W], [0, W]], { c: 'soft', w: 1 }); g.line(range(97, (i) => [Math.cos((PI * i) / 48), Math.sin((PI * i) / 48)]), { c: 'soft', w: 1.5, dash: true });
        const q = at(0) * (1 - at(1)); if (q > 0) { const A = at(0) * PI; g.arrow([0, 0], [1.2 * Math.cos(0.4), 1.2 * Math.sin(0.4)], { c: 'soft', w: 2, o: q }); g.arrow([0, 0], [1.2 * Math.cos(0.4 + A), 1.2 * Math.sin(0.4 + A)], { c: 'yellow', w: 3, o: q }); }
        const o = at(1), n = Math.max(2, Math.ceil(t * 12)); g.line(range(n + 1, (i) => { const s = (t * i) / n, r = Math.exp(a * s); return [r * Math.cos(s), r * Math.sin(s)]; }), { c: 'yellow', w: 4, o });
        g.arrow([0, 0], [x, y], { c: 'blue', w: 3, o }); g.arrow([x, y], [x + k * V[0], y + k * V[1]], { c: 'red', w: 3, o }); g.dot([x, y], { r: 5, c: 'yellow', o });
      });
      hud(g); g.text(`t = ${n2(t)}`, [20, 284], { align: 'left', size: 14, c: 'yellow', o: at(2) }); g.text(`distance ${n2(R)}`, [200, 284], { size: 14, c: 'blue', o: at(3) }); g.text(`(${n2(x)}, ${n2(y)})`, [384, 284], { align: 'right', size: 14, bold: true, o: at(3) });
    },
  },
};
