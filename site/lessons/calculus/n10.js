// Chapters 10 and 11, third pass: chords from both sides of a bad point, and rises stacked on rises.
import { mix, slider, n1, n2, hud } from './lib.js';

const SH = [(x) => 0.55 * x + 0.35 * x * x, (x) => 0.85 * Math.abs(x), (x) => Math.abs(x) ** (2 / 3), (x) => Math.sign(x) * Math.abs(x) ** (1 / 3)];
const NAMES = ['smooth', 'corner', 'cusp', 'upright'], VERDICT = ['one slope: 0.55', 'two slopes: a corner', 'steeper and steeper, two ways: a cusp', 'steeper and steeper, one way: upright'];
const F1 = (x) => 0.3 + 0.12 * x * x, G1 = (x) => 1 + 0.75 * Math.sin(x);

export default {
  '10.2': {
    title: 'Three ways to have no slope',
    beats: [
      { say: 'To find a slope, draw chords from the point to neighbours on both sides, and pull the neighbours in. Here both chords settle on one line.', move: 4 },
      { say: 'At a corner each side settles, but at its own slope. One number would have to serve both, and it cannot.', move: 4 },
      { say: 'At a cusp nothing settles. One chord climbs steeper than any number, the other falls steeper than any number.', move: 4 },
      { say: 'Here both chords stand up the same way. There is a tangent line, but it is upright, and an upright line has no slope.', move: 4 },
      { say: 'Not one of these curves has a gap. So being continuous is not enough to have a slope. The other way round it is: a slope forces the curve to join up.' },
      { say: 'Now the curve is $|x|^p$. Set the power, and pull the neighbours in. From which power on is there a slope at 0?' },
    ],
    controls: [slider('p', 'power $p$', 0.3, 2, 0.05, 0.7), slider('h', 'distance of the neighbours', 0.01, 1, 0.01, 0.6)],
    draw(g, at, v) {
      const end = at(5), stage = at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, all = at(4) * (1 - end), last = end > 0, F = last ? (x) => Math.abs(x) ** v.p : SH[stage], h = last ? mix(1, v.h, end) : 10 ** (-(stage > 1 ? 4.2 : 1.7) * at(stage)), sl = F(-h) / -h, sr = F(h) / h;
      const one = (f, box, d, o) => g.panel(box, [-1.25, 1.25, -1.1, 1.25], () => { g.line([[-1.25, 0], [1.25, 0]], { c: 'soft', w: 1.2, o }); g.line([[0, -1.1], [0, 1.25]], { c: 'soft', w: 1.2, o }); g.plot(f, -1.25, 1.25, { c: 'blue', w: 3, n: 500, o }); if (d) for (const s of [-1, 1]) { const m = f(s * d) / (s * d), L = 1.4 / Math.hypot(1, m); g.line([[0, 0], [s * L, s * L * m]], { c: s < 0 ? 'green' : 'yellow', w: 2.5, o }); g.dot([s * d, f(s * d)], { r: 5, c: s < 0 ? 'green' : 'yellow', o }); } g.dot([0, 0], { r: 5, c: 'red', o }); }, true);
      one(F, [70, 14, 260, 222], h, (1 - all));
      if (all > 0) [1, 2, 3].forEach((k, i) => { const X = 14 + 126 * i; one(SH[k], [X, 50, 120, 130], 0, all); hud(g); g.text(NAMES[k], [X + 60, 200], { size: 14, bold: true, o: all }); g.text(['two slopes', 'none', 'none, but a line'][i], [X + 60, 220], { size: 12.5, c: 'red', o: all }); });
      hud(g); const o = 1 - all, big = (s) => (Math.abs(s) > 99 ? (s < 0 ? 'below -99' : 'above 99') : n2(s));
      g.text(`left chord ${big(sl)}`, [14, 258], { align: 'left', size: 14, bold: true, c: 'green', o }); g.text(`right chord ${big(sr)}`, [386, 258], { align: 'right', size: 14, bold: true, c: 'yellow', o });
      const t = last ? (v.p > 1.001 ? 'both tend to 0: there is a slope' : v.p < 0.999 ? 'a cusp: no slope' : 'a corner: no slope') : VERDICT[stage]; g.text(t, [200, 283], { size: 13.5, c: (last ? v.p > 1.001 : stage === 0) ? 'ink' : 'red', o: o * (last ? end : Math.max(0, 2 * at(stage) - 1)) });
    },
  },
  '11.2': {
    title: 'Why slopes add',
    beats: [
      { say: 'Two graphs, $f$ in blue and $g$ in yellow. Take a small step to the right. Each graph rises by its own amount.' },
      { say: 'To draw the sum, stand the heights of $g$ on top of the graph of $f$. The yellow curve climbs onto the blue one.', move: 4 },
      { say: 'Look at the same step on the new graph. Its rise is the blue rise, and then the yellow one from there, here downwards. The run is still the same.' },
      { say: 'So rise over run adds as well: the slope of $f + g$ is $f\' + g\'$, at every step size, and so in the limit.' },
      { say: 'Double all heights of $f$. Each rise doubles, and the run does not. So a constant factor passes straight through to the slope.', move: 4 },
      { say: 'Set the factor and the place yourself. Where does the sum have the slope 0, though neither part has?' },
    ],
    controls: [slider('k', 'factor of $f$', 0, 2, 0.05, 1, n2), slider('x', 'place', 0.3, 4.2, 0.05, 2, n1)],
    draw(g, at, v) {
      const end = at(5), k = mix(mix(1, 2, at(4)), v.k, end), x = mix(mix(0.7, 3.2, Math.max(at(2) * 0.5, at(3))), v.x, end), d = 0.9, lift = at(1), f = (t) => k * F1(t), s = (t) => lift * f(t) + G1(t), df = f(x + d) - f(x), dg = G1(x + d) - G1(x);
      g.panel([14, 12, 372, 222], [0, 5.2, -0.1, at(4) > 0 || end ? mix(4.9, 7, at(4)) : 4.9], () => {
        g.line([[0, 0], [5.2, 0]], { c: 'soft', w: 1.5 }); g.plot(f, 0, 5.2, { c: 'blue', w: 3 }); g.plot(G1, 0, 5.2, { c: 'yellow', w: 2, dash: true, o: 0.5 * lift }); g.plot(s, 0, 5.2, { c: 'yellow', w: 3 });
        for (let i = 0; i <= 13; i++) { const t = i * 0.4; g.line([[t, lift * f(t)], [t, s(t)]], { c: 'yellow', w: 1.5, o: 0.45 * lift }); }
        const o = Math.max(at(0), 0.01); g.line([[x, f(x)], [x + d, f(x)]], { c: 'ink', w: 2, o }); g.line([[x + d, f(x)], [x + d, f(x + d)]], { c: 'blue', w: 6, o }); const y = s(x), b = lift * df; g.line([[x, y], [x + d, y]], { c: 'ink', w: 2, o }); const join = Math.max(at(2), end) * lift; g.line([[x + d, y], [x + d, y + b]], { c: 'blue', w: 6, o: join }); g.line([[x + d + 0.1 * join, y + b * join], [x + d + 0.1 * join, y + b * join + dg]], { c: 'yellow', w: 6, o });
        g.dot([x, f(x)], { r: 4, c: 'blue', o }); g.dot([x, y], { r: 4, c: 'yellow', o });
      }, true);
      hud(g); const o = Math.max(at(3), end), a = df / d, b = dg / d; g.text(`blue ${n2(a)}`, [20, 258], { align: 'left', size: 15, bold: true, c: 'blue', o: at(0) }); g.text('+', [118, 258], { size: 15, o }); g.text(`yellow ${n2(b)}`, [136, 258], { align: 'left', size: 15, bold: true, c: 'yellow', o: at(0) }); g.text(`sum ${n2(Number(n2(a)) + Number(n2(b)))}`, [384, 258], { align: 'right', size: 15, bold: true, c: 'green', o });
      g.text('rise over run of the step', [20, 281], { align: 'left', size: 12.5, c: 'soft', o: at(0) }); g.text(`factor of f: ${n2(k)}`, [384, 281], { align: 'right', size: 12.5, c: 'soft', o: Math.max(at(4), end) });
    },
  },
};
