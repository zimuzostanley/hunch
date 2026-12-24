// Chapter 5: which feature of a wave each line of its spectrum controls.
import { TAU, cos, floorLine, mix, pixels, slider, word } from './lib.js';

export default {
  5.1: {
    title: 'Reading a wave from its lines', ...pixels,
    beats: [
      { say: 'This wave repeats twice in one second, but it isn’t a plain cosine. There is a ripple on it.' },
      { say: 'Pull it apart. Inside are a slow wave of height 3 and one three times as fast, of height 1.' },
      { say: 'Write down each wave as a line. Its place says how fast, and its height says how much. This is the spectrum.' },
      { say: 'A line at 0 Hz is a wave that never moves. It lifts the whole signal and changes nothing else.' },
      { say: 'Fast lines carry the fine detail. Take away the 6 Hz line, and the ripple goes while the slow swing stays.' },
      { say: 'Set the three heights. Which feature of the wave does each one control?' },
    ],
    controls: [slider('c', 'height at 0 Hz', 0, 3, 0.5, 1), slider('s', 'height at 2 Hz', 0, 3, 0.5, 2), slider('f', 'height at 6 Hz', 0, 3, 0.5, 2)],
    draw(g, at, v) {
      const end = at(5), H = [mix(2 * at(3), v.c, end), mix(3, v.s, end), mix(mix(1, 0, at(4)), v.f, end)], part = [() => H[0], (t) => H[1] * cos(TAU * 2 * t), (t) => H[2] * cos(TAU * 6 * t)], x = (t) => part.reduce((a, p) => a + p(t), 0), hue = ['pink', 'blue', 'green'];
      g.panel([20, 32, 360, 104], [0, 1, -6.4, 9.4], () => { floorLine(g, 0, 1); g.plot(x, 0, 1, { c: 'yellow', n: 300, upto: at(0) }); });
      g.panel([20, 150, 360, 56], [0, 1, -3.3, 3.3], () => { floorLine(g, 0, 1, at(1)); part.forEach((p, i) => g.plot(p, 0, 1, { c: hue[i], w: 2, n: 300, upto: i ? at(1) : at(3), o: H[i] > 0.02 ? 1 : 0 })); });
      g.panel([20, 222, 360, 50], [-0.6, 8, 0, 3.5], () => { const o = at(2); g.line([[-0.6, 0.03], [8, 0.03]], { c: 'soft', w: 1.5, o }); [0, 2, 6].forEach((f, i) => { const h = H[i] * (i ? at(2) : 1); if (h > 0.02) { g.line([[f, 0], [f, h]], { c: hue[i], w: 4, o }); g.dot([f, h], { c: hue[i], r: 5, o }); } }); });
      word(g, 'the signal, over 1 s', 20, 20, { c: 'yellow', o: at(0) }); word(g, 'the waves inside it', 20, 144, { o: at(1) }); [0, 2, 4, 6].forEach((f) => word(g, f, 20 + ((f + 0.6) * 360) / 8.6, 284, { align: 'center', size: 12, o: at(2) })); word(g, 'Hz', 380, 284, { align: 'right', size: 12, o: at(2) }); word(g, 'its spectrum', 20, 216, { o: at(2) });
    },
  },
};
