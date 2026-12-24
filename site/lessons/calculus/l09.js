// Chapter 9: an exponential against a power, first on the ordinary scale and then on a logarithmic one, where it is a line against a slow curve.
import { mix, during, slider, hud } from './lib.js';

const p10 = (y) => (Math.abs(y) < 3 ? Math.round(10 ** y).toLocaleString('en-GB') : `10^{${Math.round(y)}}`);
/** The last x at which a^x catches x^p, or null when it is always ahead. */
const cross = (p, a) => { const f = (x) => p * Math.log(x) - x * Math.log(a), top = p / Math.log(a); if (top <= 1 || f(top) <= 0) return null; let lo = top, hi = top * 2 + 10; while (f(hi) > 0) hi *= 2; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (f(m) > 0) lo = m; else hi = m; } return lo; };
export default {
  '9.1': {
    title: 'Why an exponential always wins in the end',
    beats: [
      { say: 'A race between $x^{10}$ and $2^x$. At $x = 10$ the power is ten million times ahead. Does it stay ahead?' },
      { say: 'Mark the heights 1, 1000, a million and so on at equal steps instead. Each step up is now a multiplication.' },
      { say: 'On this ruler $2^x$ is a straight line: every unit of $x$ multiplies it by 2, for ever.' },
      { say: 'And $x^{10}$ is a curve whose slope sinks towards 0. From 10 to 20 it grows a thousandfold, but from 50 to 60 only about sixfold.' },
      { say: 'The line keeps its slope. Once the curve is flatter than half of that, the gap closes at a steady rate at least. So the line must catch it, here near $x = 59$, and then there is no contest.', move: 4 },
      { say: 'Give the power any exponent and the exponential any base above 1. Can you find a pair where the line never catches up?' },
    ],
    controls: [slider('p', 'power', 1, 40, 1, 10, (x) => String(Math.round(x))), slider('a', 'base', 1.05, 4, 0.01, 2)],
    draw(g, at, v) {
      const end = at(5), p = mix(10, v.p, end), a = mix(2, v.a, end), c = cross(p, a), wide = end > 0 ? mix(80, Math.max(20, (c ?? 10) * 1.35), end) : mix(20, 80, during(at(3), 0, 0.6)), X = at(3) > 0 || end ? wide : 20, L10 = Math.log(10), P = (x) => (p * Math.log(x)) / L10, Q = (x) => (x * Math.log(a)) / L10, top = Math.max(P(X), Q(X)) * 1.08, log = at(1), s = mix(1, 0, log);
      // The vertical scale slides from ordinary to logarithmic by blending the two heights as fractions of the picture.
      const cap = Math.max(P(X), Q(X)), h = (y) => mix(0.92 * 10 ** (y - cap), y / top, log);
      g.panel([44, 14, 342, 224], [0, X, -0.02, 1.02], () => {
        g.line([[0, 0], [X, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 1]], { c: 'soft', w: 1.5 });
        const every = 3 * Math.ceil(top / 15); for (let y = every; y < top; y += every) g.line([[0, h(y)], [X, h(y)]], { c: 'faint', w: 1, o: log });
        g.plot((x) => h(P(Math.max(1, x))), 1, X, { c: 'yellow', w: 3, upto: at(0) }); g.plot((x) => h(Q(x)), 0.0001, X, { c: 'blue', w: mix(3, 4, at(2)), upto: at(0) });
        if (at(3) > 0 && end < 0.5) for (const [u, w] of [[10, 20], [50, 60]]) if (w < X) { g.line([[u, h(P(u))], [w, h(P(u))], [w, h(P(w))]], { c: 'red', w: 2.5, o: at(3) }); }
        if (at(2) > 0 && at(3) < 1) for (let x = 4; x < 20; x += 4) g.line([[x, h(Q(x))], [x + 4, h(Q(x))], [x + 4, h(Q(x + 4))]], { c: 'soft', w: 1.5, o: at(2) * (1 - at(3)) });
        const on = Math.max(at(4), end); if (c && c < X) { g.line([[c, 0], [c, h(P(c))]], { c: 'green', w: 2, dash: true, o: on }); g.dot([c, h(P(c))], { c: 'green', r: 6, o: on }); }
      });
      hud(g); const Y = (y) => 14 + 224 * (1.02 - h(y)) / 1.04, every = 3 * Math.ceil(top / 15); for (let y = every; y < top * 0.97; y += every) g.tex(p10(y), [40, Y(y)], { align: 'right', size: 11, c: 'soft', o: log });
      for (const t of [0.25, 0.5, 0.75, 1]) g.text(String(Math.round(X * t)), [44 + 342 * t - (t === 1 ? 8 : 0), 249], { size: 11, c: 'soft' });
      const pw = Math.round(p), b = Number(a.toFixed(2)); g.tex(`x^{${pw}}`, [14, 274], { align: 'left', size: 17, c: 'yellow', o: at(0) }); g.tex(`${b}^x`, [56, 274], { align: 'left', size: 17, c: 'blue', o: at(0) });
      g.text(c ? `the exponential takes over at x = ${c < 100 ? c.toFixed(1) : Math.round(c)}` : 'the exponential is always ahead', [386, 274], { align: 'right', size: 13, c: 'green', o: Math.max(at(4), end) });
      g.text('equal steps now multiply', [386, 274], { align: 'right', size: 13, c: 'soft', o: log * (1 - at(4)) * (1 - s) });
    },
  },
};
