// Chapter 10: magnify a graph at one point. Smooth curves straighten; corners and scaled wiggles never do.
import { mix, during, slider, range, n2, hud } from './lib.js';

const SMOOTH = (x) => 0.6 * x + 0.9 * x * x - 0.5 * x ** 3, CORNER = (x) => 0.9 * Math.abs(x) + 0.3 * x, WILD = (x) => (x ? x * Math.sin(5 / x) : 0), CALM = (x) => (x ? 0.4 * x + x * x * Math.sin(5 / x) : 0), NAMES = ['smooth', 'corner', 'swing A', 'swing B'];
export default {
  '10.1': {
    title: 'What you see when you zoom in on a point',
    beats: [
      { say: 'A curve and a point on it. Its slope changes from place to place, so what could its slope at this one point be?' },
      { say: 'Magnify around the point, the same amount both ways. The bend fades and a straight line is left. Its slope is the derivative.', move: 5 },
      { say: 'Do the same at a corner. However far you zoom, it is still a corner. No line appears, so there is no derivative.', move: 5 },
      { say: 'This one swings for ever, trapped between two lines. Zooming keeps the trap the same shape, so the swings never flatten.', move: 5 },
      { say: 'Trap the swings between two parabolas instead. Now zooming squashes the trap flat, and a line appears after all.', move: 5 },
      { say: 'So a curve may wiggle and still have a derivative. What counts is that from close enough, the graph is a line. Choose a shape and zoom.' },
    ],
    controls: [slider('s', 'shape', 1, 4, 1, 1, (s) => NAMES[Math.round(s) - 1]), slider('z', 'zoom', 0, 2.4, 0.01, 0, (z) => `×${Math.round(10 ** z)}`)],
    draw(g, at, v) {
      const end = at(5), stage = at(4) > 0 ? 3 : at(3) > 0 ? 2 : at(2) > 0 ? 1 : 0, shape = end > 0.5 ? Math.round(v.s) - 1 : stage, F = [SMOOTH, CORNER, WILD, CALM][shape], beat = [at(1), at(2), at(3), at(4)][stage], z = end > 0.5 ? v.z + 3 * (1 - end) : end > 0 ? 2.2 * (1 - 2 * end) : stage ? 2.2 * during(beat, 0.2, 1) : 2.2 * beat, X = 10 ** -z, show = stage ? during(beat, 0, 0.18) : 1, o = (end > 0.5 ? 1 : show) * at(0);
      g.panel([14, 14, 372, 236], [-1.55 * X, 1.55 * X, -X, X], () => {
        const step = 0.5 * X; for (let i = -3; i <= 3; i++) { g.line([[i * step, -X], [i * step, X]], { c: 'faint', w: 1 }); if (Math.abs(i) < 2) g.line([[-1.55 * X, i * step], [1.55 * X, i * step]], { c: 'faint', w: 1 }); }
        if (shape === 2) for (const s of [1, -1]) g.line([[-1.55 * X, -1.55 * X * s], [1.55 * X, 1.55 * X * s]], { c: 'yellow', w: 1.5, dash: true, o });
        if (shape === 3) for (const s of [1, -1]) g.plot((x) => 0.4 * x + s * x * x, -1.55 * X, 1.55 * X, { c: 'yellow', w: 1.5, dash: true, o });
        if (shape < 2) g.plot(F, -1.55 * X, 1.55 * X, { c: 'blue', w: 3, upto: at(0), o, n: 240 });
        else for (const s of [-1, 1]) { const far = 5 / X + 260, near = 5 / (1.55 * X), n = 1500; const core = 5 / far; g.poly([[0, 0], [s * core, shape === 2 ? core : 0.4 * s * core + core * core], [s * core, shape === 2 ? -core : 0.4 * s * core - core * core]], { c: 'blue', w: 0, fill: 1, o }); if (shape === 3) g.line([[0, 0], [s * core, 0.4 * s * core]], { c: 'blue', w: 2, o }); g.line(range(n + 1, (i) => { const x = (s * 5) / (near + ((far - near) * i) / n); return [x, F(x)]; }), { c: 'blue', w: 2, o }); }
        g.dot([0, 0], { c: 'red', r: 5, o: at(0) });
      });
      hud(g); const settled = [0.6, null, null, 0.4][shape]; g.text(`zoom ×${Math.round(10 ** z)}`, [16, 274], { align: 'left', size: 13, c: 'soft', o: at(0) });
      const say = settled === null ? (shape === 1 ? 'still a corner: no slope' : 'still swinging: no slope') : z > 1 ? `a line of slope ${n2(settled)}` : 'still bent'; g.text(say, [386, 274], { align: 'right', size: 14, bold: true, c: settled === null ? 'red' : z > 1 ? 'green' : 'soft', o: Math.max(at(1), end) });
    },
  },
};
