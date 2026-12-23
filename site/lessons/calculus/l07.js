// Chapter 7: 0/0 as a race between two graphs that cross zero at the same place.
import { mix, during, slider, n2, n3, hud } from './lib.js';

export default {
  7: {
    title: 'What zero over zero is hiding',
    beats: [
      { say: 'Here are the top and the bottom of $\\frac{x^2 - 9}{x - 3}$. Both are 0 at $x = 3$, so substitution gives $\\frac00$.' },
      { say: 'Step a distance $h$ to the side. Now both have a height, and the fraction is one height over the other.' },
      { say: 'Shrink $h$. Both heights die away, but their ratio does not: it settles.', move: 4 },
      { say: 'Zoom in on the crossing. Each graph looks straight there, so the ratio is a race between two slopes.', move: 4 },
      { say: 'The common factor $x - 3$ is what drives both to 0. Dividing it out leaves $x + 3$, a graph with nothing wrong with it.' },
      { say: 'The fraction is that line with one point missing. The limit never asks for the point: it asks where the line is heading, which is 6.' },
      { say: 'Set how steeply each one crosses zero. What do you have to do to make the ratio settle on 2, or on 0?' },
    ],
    controls: [slider('p', 'top slope', -3, 6, 0.1, 6, (x) => x.toFixed(1)), slider('q', 'bottom slope', 0.5, 3, 0.1, 1, (x) => x.toFixed(1)), slider('h', '$h$', 0.02, 1, 0.01, 0.5)],
    draw(g, at, v) {
      const end = at(6), p = mix(6, v.p, end), q = mix(1, v.q, end), z = mix(at(3), 0, Math.max(at(4), end)), R = mix(1.25, 0.16, z), h = mix(mix(mix(0.8, 0.12, at(2)), 0.1, at(3)), v.h, end), top = (t) => p * t + t * t, bot = (t) => q * t, line = at(4), k = mix(1, 0.35, line);
      const H = mix(8, 1, z), y0 = mix(-6.5, -1, z);
      g.panel([14, 12, 372, 206], [3 - R, 3 + R, y0, H + 0.5 * (1 - z) * H * 0.2], () => {
        g.line([[3 - R, 0], [3 + R, 0]], { c: 'soft', w: 1.5 }); g.plot((x) => top(x - 3), 3 - R, 3 + R, { c: 'blue', upto: at(0), o: k }); g.plot((x) => bot(x - 3), 3 - R, 3 + R, { c: 'yellow', upto: at(0), o: k });
        const on = at(1) * mix(1, 0.4, line * (1 - end)); g.line([[3 + h, 0], [3 + h, top(h)]], { c: 'blue', w: 5, o: on, upto: at(1) }); g.line([[3 + h + 0.012 * R, 0], [3 + h + 0.012 * R, bot(h)]], { c: 'yellow', w: 5, o: on, upto: at(1) });
        const ratio = (x) => (p * (x - 3) + (x - 3) ** 2) / (q * (x - 3)); g.plot((x) => (p + (x - 3)) / q, 3 - R, 3 + R, { c: 'green', w: 3, upto: line }); if (Number.isFinite(ratio(3.1))) { g.dot([3, p / q], { c: 'back', r: 5.5, o: line }); g.dot([3, p / q], { c: 'green', r: 5.5, ring: true, o: line }); }
        const w = at(5) * (1 - end); for (const s of [-1, 1]) g.dot([3 + s * mix(1.1, 0.12, at(5)), ratio(3 + s * mix(1.1, 0.12, at(5)))], { c: 'red', r: 6, o: w }); g.text('6', [3, 6], { c: 'red', size: 14, bold: true, dy: -14, o: w });
        g.dot([3, 0], { c: 'ink', r: 4.5, o: at(0) }); g.text('3', [3, 0], { c: 'soft', size: 12, dy: 14, dx: 8, o: at(0) });
      });
      hud(g); g.tex(end > 0.5 ? '\\text{top}' : 'x^2 - 9', [16, 236], { align: 'left', size: 14, c: 'blue', o: at(0) }); g.tex(end > 0.5 ? '\\text{bottom}' : 'x - 3', [82, 236], { align: 'left', size: 14, c: 'yellow', o: at(0) }); g.tex(end > 0.5 ? '\\text{ratio}' : '\\tfrac{x^2 - 9}{x - 3}', [150, 236], { align: 'left', size: 14, c: 'green', o: line });
      const o = at(1); g.tex(`h = ${n2(h)}`, [16, 268], { align: 'left', size: 14, o }); g.tex(`\\frac{${n3(top(h))}}{${n3(bot(h))}} = ${n2(top(h) / bot(h))}`, [98, 268], { align: 'left', size: 17, o });
      g.tex(`\\text{slopes: } ${n2(p)} \\div ${n2(q)} = ${n2(p / q)}`, [386, 268], { align: 'right', size: 13, c: 'soft', o: during(at(3), 0.5, 1) });
    },
  },
};
