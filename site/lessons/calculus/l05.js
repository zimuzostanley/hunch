// Chapter 5: two honest tables that contradict each other, and what zooming in shows.
import { mix, hud, slider, PI, range } from './lib.js';

const show = (X) => (X >= 0.995 ? '1' : X >= 0.01 ? X.toFixed(2) : X.toFixed(3));
export default {
  '5.1': {
    title: 'Two tables that cannot both be right',
    beats: [
      { say: 'This is $\\sin\\frac{\\pi}{x}$ for $x$ between 0 and 1. Where is it heading as $x$ shrinks to 0?' },
      { say: 'Tabulate it at $x = 1, \\frac12, \\frac13, \\frac14, \\ldots$ Every entry is exactly 0. This table says the limit is 0.' },
      { say: 'Tabulate it at $x = \\frac25, \\frac29, \\frac{2}{13}, \\ldots$ instead. Every entry is exactly 1. This table says the limit is 1.' },
      { say: 'Both tables are correct. Zoom in on 0 by a factor of ten to see how: the wave has not calmed down at all.', move: 4 },
      { say: 'Zoom again. However thin the strip of inputs, the outputs still fill everything from $-1$ to $1$. They close in on no single height: there is no limit.', move: 4 },
      { say: 'Compare $x\\sin\\frac{\\pi}{x}$. It wiggles just as often, but its swings are trapped between $x$ and $-x$, so this one does settle, on 0.', move: 3 },
      { say: 'Zoom in on either curve. Which keeps its full swing at every scale, and which flattens out?' },
    ],
    controls: [slider('z', 'zoom', 0, 2.5, 0.01, 1, (z) => `×${Math.round(10 ** z)}`), slider('k', 'trapped', 0, 1, 1, 0, (k) => (k ? 'yes' : 'no'))],
    draw(g, at, v) {
      const end = at(6), z = mix(mix(mix(at(3), 2, at(4)), 0, at(5)), v.z, end), X = 10 ** -z, k = mix(at(5), v.k, end), f = (x) => Math.sin(PI / x) * mix(1, x, k), t0 = PI / X, n = 3600, far = 110 * PI;
      g.panel([14, 46, 372, 196], [-0.04 * X, 1.04 * X, -1.55, 1.55], () => {
        g.line([[0, 0], [1.04 * X, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -1.55], [0, 1.55]], { c: 'soft', w: 1.5 });
        for (const y of [1, -1]) { g.line([[0, y], [1.04 * X, y]], { c: 'faint', w: 1, dash: true }); g.text(String(y), [0, y], { c: 'soft', size: 11, dx: -9 }); }
        const edge = PI / (t0 + far); g.poly([[0, mix(1, 0, k)], [edge, mix(1, edge, k)], [edge, -mix(1, edge, k)], [0, -mix(1, 0, k)]], { c: 'blue', w: 0, fill: 0.55, o: at(0) });
        g.line(range(n + 1, (i) => { const x = PI / (t0 + (far * (n - i)) / n); return [x, f(x)]; }), { c: 'blue', w: 2, upto: at(0) });
        g.line([[0, 0], [X, X]], { c: 'yellow', w: 1.5, dash: true, o: at(5) * k }); g.line([[0, 0], [X, -X]], { c: 'yellow', w: 1.5, dash: true, o: at(5) * k });
        const a = Math.ceil(1 / X - 1e-9); for (let m = a; m < a + 9; m++) g.dot([1 / m, f(1 / m)], { c: 'red', r: 4.5, o: at(1) });
        const b = Math.ceil((2 / X - 1) / 4 - 1e-9); for (let m = Math.max(b, 1); m < Math.max(b, 1) + 8; m++) g.dot([2 / (4 * m + 1), f(2 / (4 * m + 1))], { c: 'green', r: 4.5, o: at(2) });
        g.text('0', [0, 0], { c: 'soft', size: 11, dx: -9, dy: 12 }); g.line([[X, -1.55], [X, 0]], { c: 'faint', w: 1, dash: true }); g.text(show(X), [X, -1.45], { c: 'soft', size: 12, dx: -5, align: 'right' });
      });
      hud(g);
      g.text('first table: all 0', [16, 26], { align: 'left', size: 13, c: 'red', o: at(1) }); g.text('second table: all 1', [150, 26], { align: 'left', size: 13, c: 'green', o: at(2) * (1 - 0.999 * k) });
      g.text(`strip: 0 < x < ${show(X)}`, [16, 270], { align: 'left', size: 13, c: 'ink', o: at(3) }); g.text(`outputs swing between ${k > 0.5 ? `−${show(X)} and ${show(X)}` : '−1 and 1'}`, [384, 270], { align: 'right', size: 13, c: 'blue', o: at(3) });
    },
  },
};
