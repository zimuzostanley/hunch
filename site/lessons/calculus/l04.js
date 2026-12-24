// Chapter 4: the squeeze behind sin t / t, and what choosing a branch does to arcsin(sin t).
import { mix, n2, n3, hud, slider, PI, range } from './lib.js';

export default {
  '4.1': {
    title: 'Why sin t over t heads for 1',
    beats: [
      { say: 'A point has walked an arc of length $t$ round the unit circle. Its height is $\\sin t$.' },
      { say: 'The triangle under the chord has base 1 and height $\\sin t$, so its area is $\\tfrac12 \\sin t$.' },
      { say: 'The pie slice is the fraction $\\frac{t}{2\\pi}$ of a disc of area $\\pi$: area $\\tfrac12 t$. The triangle fits inside it.' },
      { say: 'Extend the radius to the upright line through $(1, 0)$. It meets it at height $\\tan t$: a triangle of area $\\tfrac12 \\tan t$ that contains the slice.' },
      { say: 'So $\\sin t < t < \\tan t$. Divide through by $\\sin t$ and turn the fractions over: $\\cos t < \\frac{\\sin t}{t} < 1$.' },
      { say: 'Shrink the angle. The three areas close up, $\\cos t$ climbs to 1, and the ratio is trapped below 1 and above it.', move: 4 },
      { say: 'Change the angle. How small must $t$ be before the ratio is within 0.01 of 1?' },
    ],
    controls: [slider('t', '$t$', 0.05, 1, 0.01, 0.6)],
    draw(g, at, v) {
      const t = mix(mix(0.95, 0.16, at(5)), v.t, at(6)), c = Math.cos(t), s = Math.sin(t), T = Math.tan(t), arc = (a, b) => range(41, (i) => [Math.cos(a + ((b - a) * i) / 40), Math.sin(a + ((b - a) * i) / 40)]);
      g.panel([14, 40, 196, 245], [-0.1, 1.3, -0.1, 1.65], () => {
        g.line([[-0.1, 0], [1.3, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -0.1], [0, 1.65]], { c: 'soft', w: 1.5 });
        g.poly([[0, 0], [1, 0], [1, T]], { c: 'green', w: 2, fill: 0.3, o: at(3) });
        g.poly([[0, 0], ...arc(0, t)], { c: 'blue', w: 2, fill: 0.45, o: at(2) });
        g.poly([[0, 0], [1, 0], [c, s]], { c: 'pink', w: 2, fill: 0.5, o: at(1) });
        g.line(arc(0, PI / 2), { c: 'ink', w: 2 }); g.line([[0, 0], [c, s]], { c: 'ink', w: 2 }); g.line(arc(0, t), { c: 'yellow', w: 4, upto: at(0) });
        g.line([[c, 0], [c, s]], { c: 'pink', w: 3, o: at(0) }); g.dot([c, s], { c: 'ink' });
        g.text('1', [1, 0], { c: 'soft', size: 12, dy: 13 });
      });
      hud(g);
      const row = (i, tex, val, col) => { g.tex(tex, [236, 70 + 34 * i], { align: 'left', size: 15, c: col, o: at(i + 1) }); g.tex(`= ${n3(val)}`, [330, 70 + 34 * i], { align: 'left', size: 15, c: col, o: at(i + 1) }); };
      g.tex(`t = ${n2(t)}`, [236, 36], { align: 'left', size: 15, c: 'yellow', o: at(0) });
      row(0, '\\tfrac12 \\sin t', s / 2, 'pink'); row(1, '\\tfrac12 t', t / 2, 'blue'); row(2, '\\tfrac12 \\tan t', T / 2, 'green');
      g.tex('\\cos t < \\frac{\\sin t}{t} < 1', [236, 196], { align: 'left', size: 15, o: at(4) });
      g.tex(`${n3(c)} < ${n3(s / t)} < 1`, [236, 236], { align: 'left', size: 15, o: at(4) });
    },
  },
  '4.2': {
    title: 'An inverse can only report one angle',
    beats: [
      { say: 'A point walks round the unit circle. After an arc $t$ its height is $\\sin t$.' },
      { say: 'Now try to get the angle back from the height alone. Two points of the circle share every height, except at the very top and bottom.' },
      { say: 'So $\\arcsin$ needs a rule: it always answers with the one on the right half, an angle between $-\\frac{\\pi}{2}$ and $\\frac{\\pi}{2}$.' },
      { say: 'While $t$ is in that range, $\\arcsin(\\sin t)$ gives back $t$ itself: the graph climbs along $y = t$.', move: 3 },
      { say: 'Past the top the point is on the left half. $\\arcsin$ reports its mirror image, $\\pi - t$, which is now falling.', move: 3 },
      { say: 'Keep walking. The answer zigzags for ever between $-\\frac{\\pi}{2}$ and $\\frac{\\pi}{2}$ and never follows $t$ out.', move: 5 },
      { say: 'Move the point. On which stretches is the answer $t$ less a whole number of laps, and on which is it a mirror image?' },
    ],
    controls: [slider('t', '$t$', 0, 12.5, 0.01, 4)],
    draw(g, at, v) {
      const t = mix(mix(mix(mix(mix(0.7, 1.1, at(1)), 1.45, at(3)), 2.7, at(4)), 11.6, at(5)), v.t, at(6)), c = Math.cos(t), s = Math.sin(t), a = Math.asin(s), k = Math.cos(a), arc = (p, q) => range(61, (i) => [Math.cos(p + ((q - p) * i) / 60), Math.sin(p + ((q - p) * i) / 60)]);
      g.panel([8, 62, 150, 150], [-1.25, 1.25, -1.25, 1.25], () => {
        g.poly([[0, 0], ...arc(-PI / 2, PI / 2)], { c: 'green', w: 0, fill: 0.25, o: at(2) });
        g.line([[-1.25, 0], [1.25, 0]], { c: 'soft', w: 1 }); g.line([[0, -1.25], [0, 1.25]], { c: 'soft', w: 1 });
        g.line(arc(0, 2 * PI), { c: 'ink', w: 2 });
        g.line([[-1.2, s], [1.2, s]], { c: 'pink', w: 1.5, dash: true, o: at(1) });
        g.line(arc(0, a), { c: 'green', w: 4, o: at(2) });
        g.line([[0, 0], [c, s]], { c: 'yellow', w: 2 }); g.dot([-c, s], { c: 'soft', o: at(1) * (1 - at(2)) });
        g.dot([k, s], { c: 'green', r: 6, o: at(2) }); g.dot([c, s], { c: 'yellow' });
      });
      g.panel([190, 62, 200, 150], [-0.1, 12.9, -2.3, 2.3], () => {
        g.line([[0, 0], [12.9, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -2.3], [0, 2.3]], { c: 'soft', w: 1.5 });
        for (const y of [PI / 2, -PI / 2]) g.line([[0, y], [12.9, y]], { c: 'green', w: 1, dash: true, o: at(2) });
        g.line([[0, 0], [2.2, 2.2]], { c: 'soft', w: 1.5, dash: true, o: at(3) });
        for (let i = 1; i <= 4; i++) g.text(`${i === 1 ? '' : i}π`, [i * PI, -2.05], { c: 'soft', size: 12 });
        g.line(range(401, (i) => [(t * i) / 400, Math.asin(Math.sin((t * i) / 400))]), { c: 'green', w: 3, o: at(3) }); g.dot([t, a], { c: 'green', o: at(3) });
      });
      hud(g);
      g.tex('\\tfrac{\\pi}{2}', [187, 86], { size: 16, c: 'green', align: 'right', o: at(2) }); g.tex('-\\tfrac{\\pi}{2}', [187, 188], { size: 16, c: 'green', align: 'right', o: at(2) });
      g.tex(`t = ${n2(t)}`, [14, 30], { align: 'left', size: 15, c: 'yellow' }); g.tex(`\\sin t = ${n2(s)}`, [108, 30], { align: 'left', size: 15, c: 'pink', o: at(0) });
      g.tex(`\\arcsin(\\sin t) = ${n2(a)}`, [226, 30], { align: 'left', size: 15, c: 'green', o: at(2) });
      g.text('the angle reported, against t', [283, 250], { size: 12, c: 'soft', o: at(3) });
    },
  },
};
