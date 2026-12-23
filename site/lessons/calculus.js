import { during, mix } from './stage.js';

const f = (x) => 0.12 * x ** 3 - 0.55 * x * x + 0.9 * x + 1.1, df = (x) => 0.36 * x * x - 1.1 * x + 0.9;
const n2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace('-', '-');

export default {
  10: {
    title: 'What a slope at one point means',
    beats: [
      { say: 'This curve bends all the time. So what could it mean to ask how steep it is at one single point?' },
      { say: 'Steepness needs two points. Take a second one, a distance $h$ to the right, and join them.' },
      { say: 'The slope of that line is rise over run: how far it climbs, divided by $h$.' },
      { say: 'Now slide the second point in. The rise and the run both shrink towards nothing.', move: 4 },
      { say: 'But their ratio doesn’t shrink. It settles on one number, and the line settles on the tangent.' },
      { say: 'Look closer and you can see why. Zoom in far enough and the curve is straight.', move: 4 },
      { say: 'That settled ratio is the derivative. Move the point, and shrink $h$ yourself.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0.2, max: 4.4, step: 0.01, value: 2.6, format: n2 }, { id: 'h', label: '$h$', min: 0.01, max: 1.6, step: 0.01, value: 0.01, format: n2 }],
    draw(g, at, v) {
      const end = at(6), x = mix(2.6, v.x, end), h = mix(mix(1.6, 0.05, at(3)), v.h, end), zoom = at(5) * (1 - end);
      const k = mix(1, 0.045, zoom), cx = mix(3, x, zoom), cy = mix(2.1, f(x), zoom);
      g.view([cx - 3.6 * k, cx + 3.6 * k, cy - 2.7 * k, cy + 2.7 * k]);
      g.axes({ step: 1, o: 1 - zoom, y: [-0.6, 3.3], x: [-0.6, 6.4] });
      g.plot(f, cx - 3.8 * k, cx + 3.8 * k, { c: 'blue', w: 3.5, upto: at(0) });
      const p = [x, f(x)], q = [x + h, f(x + h)], s = (q[1] - p[1]) / h, tri = at(2) * (1 - zoom);
      const L = 4 * k, on = at(1);
      g.line([[x - L * on, p[1] - s * L * on], [x + L * on, p[1] + s * L * on]], { c: 'yellow', w: 2.5, o: on });
      if (h > 0.25) { g.line([p, [q[0], p[1]]], { c: 'green', w: 3, o: tri }); g.line([[q[0], p[1]], q], { c: 'red', w: 3, o: tri }); g.tex('h', [x + h / 2, p[1]], { c: 'green', o: tri, dy: 13 }); g.text('rise', [q[0], (p[1] + q[1]) / 2], { c: 'red', o: tri * (q[1] < 4.2 ? 1 : 0), align: 'left', dx: 8 }); }
      g.dot(q, { c: 'yellow', o: at(1), r: 5 }); g.dot(p, { c: 'ink', r: 6 });
      g.panel([0, 0, 400, 60], [0, 400, 60, 0], () => {
        g.tex(`\\frac{\\text{rise}}{h} = \\frac{${(h * s).toFixed(4)}}{${h.toFixed(4)}} = ${n2(s)}`, [16, 32], { align: 'left', size: 17, c: 'yellow', o: at(2) });
        g.tex(`f'(x) = ${n2(df(x))}`, [386, 32], { align: 'right', size: 17, o: at(4) });
      });
    },
  },
  21: {
    title: 'Why area undoes slope',
    beats: [
      { say: 'Here is a curve. Shade the area under it from 0 up to a moving wall at $x$.' },
      { say: 'As the wall moves, that area changes. So the area is a function of $x$. Plot it underneath.', move: 4.5 },
      { say: 'How fast does the area grow? Push the wall on by a sliver, $dx$.' },
      { say: 'The new piece is almost a rectangle: as wide as $dx$, as tall as the curve at the wall.' },
      { say: 'So extra area divided by $dx$ is simply the height, $f(x)$. Where the curve is tall, area piles up quickly.' },
      { say: 'In other words, the slope of the lower graph is the height of the upper one, everywhere.' },
      { say: 'Differentiating the area gives back the curve. Move the wall, and find where the area grows fastest.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0.05, max: 5.6, step: 0.01, value: 3, format: n2 }],
    draw(g, at, v) {
      const F = (x) => 1.3 + Math.sin(1.1 * x), A = (x) => 1.3 * x + (1 - Math.cos(1.1 * x)) / 1.1, end = at(6);
      const x = mix(mix(mix(1.2, 5.6, at(1)), 3, at(2)), v.x, end), dx = 0.34 * at(2) * (1 - end);
      g.panel([12, 8, 376, 146], [-0.35, 6.2, -0.35, 2.7], () => {
        g.axes({}); g.area(F, 0, x * at(0), { c: 'blue', fill: 0.35 }); g.plot(F, 0, 6, { c: 'blue' });
        g.rect(x, 0, dx, F(x), { c: 'yellow', w: 0, fill: 0.85, o: at(2) });
        g.line([[x, 0], [x, F(x)]], { c: 'yellow', w: 3, o: at(0) });
        g.tex('f(x)', [x, Math.max(0.35, F(x) / 2)], { c: 'yellow', o: Math.max(at(3) * (1 - at(6)), end), dx: x < 0.8 ? 30 : -8, align: x < 0.8 ? 'left' : 'right' }); g.tex('dx', [x + dx / 2, 0], { c: 'yellow', o: at(2) * (1 - end), dy: 9, size: 13 });
      });
      g.panel([12, 164, 376, 130], [-0.35, 6.2, -0.8, 9.6], () => {
        g.axes({ o: at(1) }); g.plot(A, 0, mix(0.01, 6, at(1)), { c: 'green', o: at(1) }); const s = F(x), w = 0.9 * at(5);
        g.line([[x - w, A(x) - s * w], [x + w, A(x) + s * w]], { c: 'yellow', w: 3, o: at(5) }); g.dot([x, A(x)], { c: 'green', o: at(1) }); g.text('area so far', [0.2, 8.4], { c: 'green', align: 'left', o: at(1) });
        g.tex(`\\text{slope} = ${n2(s)} = f(x)`, [6, 1.2], { align: 'right', c: 'yellow', o: at(5) });
      });
      g.view([0, 400, 300, 0], true); g.tex("\\frac{dA}{dx} = f(x)", [386, 262], { align: "right", o: during(at(4), 0.3, 1) * (1 - at(5)) });
    },
  },
};
