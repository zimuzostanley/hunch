// Chapter 1: the falling ball, from speed to distance and back.
import { during, mix, n0, n1, hud, slider } from './lib.js';

export default {
  '1.1': {
    title: 'Distance is the area under the speed graph',
    beats: [
      { say: 'A falling ball has speed $v = 9.8t$. The speed is different at every instant, so distance is not one speed times one time.' },
      { say: 'Freeze the speed over short slices of time. On each slice, distance is speed times time: a height times a width.' },
      { say: 'Thinner slices hug the line. The total distance closes in on the area of the triangle under it.', move: 4 },
      { say: 'That area is half of base times height: $\\tfrac12 \\cdot T \\cdot 9.8T = 4.9T^2$. Distance fallen is the area so far.' },
      { say: 'Slide the end time $T$ and record the area each time. The record is the distance curve $s = 4.9T^2$.', move: 4.5 },
      { say: 'How fast does the area grow? The newest slice is as tall as the speed there. So the slope below is the height above.' },
      { say: 'Set $T$ and the number of slices. Watch the staircase total against $4.9T^2$, and the slope against the speed.' },
    ],
    controls: [slider('T', '$T$', 0.5, 3, 0.01, 2), { id: 'n', label: 'slices', min: 1, max: 40, step: 1, value: 6, format: n0 }],
    draw(g, at, v) {
      const end = at(6), sweep = 2 - 1.5 * during(at(4), 0, 0.25) + 2.5 * during(at(4), 0.25, 1), T = mix(mix(sweep, 2.2, at(5)), v.T, end), n = Math.round(mix(mix(4, 40, at(2)), v.n, end)), w = T / n;
      let sum = 0; for (let k = 1; k <= n; k++) sum += 9.8 * k * w * w;
      g.panel([12, 30, 376, 126], [-0.3, 3.4, -4, 34], () => {
        g.axes({}); g.poly([[0, 0], [T, 0], [T, 9.8 * T]], { c: 'blue', w: 0, fill: 0.45, o: at(3) });
        for (let k = 1; k <= n; k++) g.rect((k - 1) * w, 0, w, 9.8 * k * w, { c: 'yellow', w: n > 24 ? 0.5 : 1, fill: 0.3, o: at(1) * (1 - 0.5 * at(3)) });
        g.plot((t) => 9.8 * t, 0, 3.3, { c: 'blue', upto: at(0) }); g.line([[T, 0], [T, 9.8 * T]], { c: 'ink', w: 2, o: at(3) });
        g.text('speed', [0.12, 29], { c: 'blue', align: 'left', size: 12, o: at(0) });
      });
      g.panel([12, 172, 376, 122], [-0.3, 3.4, -6, 50], () => {
        const show = at(4); g.axes({ o: show }); g.plot((t) => 4.9 * t * t, 0, Math.max(T, 3.2 * Math.max(at(5), end)), { c: 'green', o: show });
        const s = 9.8 * T, d = 0.55 * at(5); g.line([[T - d, 4.9 * T * T - s * d], [T + d, 4.9 * T * T + s * d]], { c: 'yellow', w: 3, o: at(5) }); g.dot([T, 4.9 * T * T], { c: 'green', o: show });
        g.text('distance', [0.15, 42], { c: 'green', align: 'left', size: 12, o: show });
      });
      hud(g);
      g.tex(`\\text{slices: } ${n1(sum)}`, [16, 16], { align: 'left', size: 15, c: 'yellow', o: at(1) });
      g.tex(`4.9T^2 = ${n1(4.9 * T * T)}`, [200, 16], { size: 15, c: 'blue', o: at(3) });
      g.tex(`\\text{slope} = v = ${n1(9.8 * T)}`, [386, 16], { align: 'right', size: 15, c: 'yellow', o: at(5) });
    },
  },
};
