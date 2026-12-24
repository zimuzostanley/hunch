// Chapter 1: channels as a moving point, and the two separate cuts that make a signal digital.
import { RAD, TAU, abs, cos, floorLine, fx, max, min, mix, pixels, range, sin, slider, stems, word } from './lib.js';

export default {
  1.1: {
    title: 'A signal as a moving point', ...pixels,
    beats: [
      { say: 'A sensor on the wrist reports two numbers at every moment. One is across, the other is up. Each stream of numbers is a channel.' },
      { say: 'Stop at one moment, and read both channels there.' },
      { say: 'Use the first as a distance across and the second as a distance up. One moment has become one point.' },
      { say: 'Let time run. The point moves and leaves a track. A hand going round in a circle draws a loop.', move: 4 },
      { say: 'Circle twice as fast. Both curves change, but the loop stays the same. The track doesn’t show time.', move: 4 },
      { say: 'What it shows is how the two channels are related. Set the lag and speed of channel 2. When does the loop close up into a line?' },
    ],
    controls: [slider('p', 'lag of channel 2', 0, 180, 15, 60, (x) => `${x}°`), slider('m', 'speed of channel 2', 1, 3, 1, 1, (x) => `${x}×`)],
    draw(g, at, v) {
      const end = at(5), sp = mix(1, 2, at(4) * (1 - end)), lag = mix(90, v.p, end) * RAD, m = end > 0 ? v.m : 1, x1 = (t) => cos(TAU * sp * t), x2 = (t) => cos(TAU * m * sp * t - lag), now = end ? 0.15 : at(4) ? at(4) : 0.15 * at(1) + 0.85 * at(3), gone = end || at(4) ? 1 : now;
      const chan = (y, f, c) => g.panel([14, y, 184, 90], [-0.04, 1.04, -1.25, 1.25], () => { floorLine(g, 0, 1); g.plot(f, 0, 1, { c, upto: at(0) }); g.line([[now, -1.25], [now, 1.25]], { c: 'soft', w: 1.5, dash: true, o: at(1) }); g.dot([now, f(now)], { c, r: 6, o: at(1) }); });
      chan(36, x1, 'blue'); chan(168, x2, 'green');
      g.panel([220, 60, 164, 164], [-1.3, 1.3, -1.3, 1.3], () => {
        g.line([[-1.3, 0], [1.3, 0]], { c: 'faint', w: 1.5, o: at(2) }); g.line([[0, -1.3], [0, 1.3]], { c: 'faint', w: 1.5, o: at(2) });
        if (at(3)) g.line(range(161, (i) => { const t = 0.15 * (gone < 1 ? 1 : 0) + ((gone - (gone < 1 ? 0.15 : 0)) * i) / 160; return [x1(t), x2(t)]; }), { c: 'yellow', w: 3 });
        const p = [x1(now), x2(now)]; g.line([[p[0], 0], p], { c: 'green', w: 2, dash: true, upto: at(2) }); g.line([[0, p[1]], p], { c: 'blue', w: 2, dash: true, upto: at(2) }); g.dot(p, { c: 'yellow', r: 7, o: at(2) });
      });
      word(g, 'channel 1', 20, 24, { c: 'blue', o: at(0) }); word(g, 'channel 2', 20, 156, { c: 'green', o: at(0) }); word(g, 'time', 190, 268, { align: 'right', o: at(0) });
      word(g, 'channel 2, up', 302, 46, { align: 'center', c: 'green', o: at(2) }); word(g, 'channel 1, across', 302, 240, { align: 'center', c: 'blue', o: at(2) });
    },
  },
  1.2: {
    title: 'The two cuts that make a signal digital', ...pixels,
    beats: [
      { say: 'A voltage from a sensor. It has a value at every instant, and that value can be any number.' },
      { say: 'The first cut is sampling. Keep only evenly spaced moments. Time is now a list, but each height is still exact.' },
      { say: 'The second cut is rounding. A 3-bit converter has $2^3 = 8$ levels to choose from.' },
      { say: 'Every height moves to the nearest level. The red gaps are the errors, never more than half a step.' },
      { say: 'After both cuts the signal is digital: a list of level numbers.' },
      { say: 'Change one cut at a time. Do more samples make the rounding errors any smaller?' },
    ],
    controls: [slider('n', 'samples', 6, 40, 1, 12), slider('b', 'bits', 1, 6, 1, 3)],
    draw(g, at, v) {
      const end = at(5), N = end ? v.n : 12, L = 2 ** (end ? v.b : 3), step = 2 / L, f = (t) => 0.62 * sin(TAU * t + 0.5) + 0.33 * sin(TAU * 2.3 * t + 2), ts = range(N, (i) => (i + 0.5) / N), lev = (y) => max(0, min(L - 1, Math.floor((y + 1) / step))), snap = (k) => -1 + (k + 0.5) * step, move = at(3), ys = ts.map((t) => f(t)), qs = ys.map((y) => snap(lev(y)));
      g.panel([20, 34, 360, 190], [0, 1, -1.05, 1.05], () => {
        range(L, (k) => g.line([[0, snap(k)], [1, snap(k)]], { c: 'pink', w: 1, o: 0.5 * at(2), upto: at(2) })); g.plot(f, 0, 1, { c: 'blue', upto: at(0), o: 1 - 0.65 * at(1) });
        ys.forEach((y, i) => g.line([[ts[i], y], [ts[i], mix(y, qs[i], move)]], { c: 'red', w: 4, o: move })); stems(g, ys.map((y, i) => mix(y, qs[i], move)), { x: (i) => ts[i], upto: at(1), c: 'yellow', r: N > 24 ? 3 : 5, w: 1.5 });
      });
      word(g, 'the voltage', 20, 20, { c: 'blue', o: at(0) }); word(g, `${N} samples`, 200, 20, { align: 'center', c: 'yellow', o: at(1) }); word(g, `${L} levels`, 380, 20, { align: 'right', c: 'pink', o: at(2) });
      if (!end) qs.forEach((_, i) => word(g, lev(ys[i]), 20 + 360 * ts[i], 244, { align: 'center', c: 'yellow', o: at(4) > i / 14 ? 1 : 0 })); word(g, 'the list the computer keeps', 200, 266, { align: 'center', o: at(4) * (1 - end) });
      word(g, `largest error ${fx(max(...ys.map((y, i) => abs(y - qs[i]))), 3)}`, 20, 252, { c: 'red', o: end }); word(g, `half a step is ${fx(step / 2, 3)}`, 20, 274, { o: end });
    },
  },
  1.3: {
    title: 'Energy, and the power of a wave', ...pixels,
    beats: [
      { say: 'A pulse 2 s long. Square it at every moment. The area under the square is its energy, here 4.' },
      { say: 'Play it twice as fast. The heights are the same, but each one lasts half as long. The energy halves, to 2.' },
      { say: 'Now make it twice as tall. Its square is four times as tall, so the energy goes from 2 to 8.' },
      { say: 'This wave never stops, so its energy has no end. Ask for the average of its square instead. That is its average power.' },
      { say: 'The wave has amplitude 2, so its square swings evenly between 0 and 4.' },
      { say: 'Cut off the tops at 2 and they fill the gaps exactly. So the average is 2: half of the amplitude squared.' },
      { say: 'Set the amplitude and the frequency. Which of them changes the average power?' },
    ],
    controls: [slider('a', 'amplitude', 1, 3, 0.5, 3, (x) => fx(x, 1)), slider('f', 'frequency, Hz', 1, 4, 1, 2)],
    draw(g, at, v) {
      const end = at(6), b = 1 - at(3), w = at(3), fast = mix(1, 2, at(1)), tall = mix(2, 4, at(2)), burst = (t) => (t * fast > 0 && t * fast < 2 ? tall * sin((TAU * t * fast) / 4) : 0), A = mix(2, v.a, end), f = end ? v.f : 1, wave = (t) => A * cos(TAU * f * t), mean = (A * A) / 2, fill = end ? 0 : at(5);
      g.panel([20, 34, 360, 90], [0, 4, -4.4, 4.4], () => { floorLine(g, 0, 4); g.plot(burst, 0, 4, { c: 'blue', n: 320, upto: at(0), o: b }); g.plot(wave, 0, 4, { c: 'blue', n: 320, upto: w, o: w }); });
      if (b > 0) g.panel([20, 152, 360, 104], [0, 4, -0.2, 17], () => { floorLine(g, 0, 4, b); g.area((t) => burst(t) ** 2, 0, 2 / fast, { c: 'yellow', o: b * at(0) }); g.plot((t) => burst(t) ** 2, 0, 4, { c: 'yellow', w: 2, n: 320, upto: at(0), o: b }); });
      if (w > 0) g.panel([20, 152, 360, 104], [0, 4, -0.1, end ? 9.6 : 4.6], () => {
        const o = at(4), sq = (t) => wave(t) ** 2; floorLine(g, 0, 4, w); for (let i = 0; i <= 4 * f; i++) range(2, (j) => { const p = (i + j / 2) / f, q = 1 / (8 * f), lo = max(0, p - q), hi = p + q, gap = p + 2 * q; g.area(sq, lo, hi, { c: 'yellow', o, base: 0 }); g.area(sq, hi, gap + q, { c: 'yellow', o, base: 0 }); g.area(sq, lo, hi, { c: 'red', o: at(5) * (1 - end) * (1 - 0.7 * fill), base: mean }); g.area((t) => mix(mean, sq(t), fill), hi, gap + q, { c: 'red', o: at(5) * (1 - end), base: mean }); });
        g.plot(sq, 0, 4, { c: 'yellow', w: 2, n: 480, upto: o }); g.line([[0, mean], [4, mean]], { c: 'ink', w: 2, dash: true, o: at(5) });
      });
      word(g, 'the signal', 20, 20, { c: 'blue', o: at(0) }); word(g, 'its square', 20, 140, { c: 'yellow', o: max(b * at(0), at(4)) }); word(g, '4 s', 380, 268, { align: 'right', size: 12, o: at(0) }); word(g, `energy ${fx((tall * tall) / fast, 1)}`, 380, 140, { align: 'right', size: 15, c: 'yellow', o: b * at(0) });
      word(g, `amplitude ${fx(A, 1)}`, 380, 20, { align: 'right', c: 'blue', o: w }); word(g, `average power ${fx(mean)}`, 380, 140, { align: 'right', size: 15, c: 'ink', o: at(5) }); word(g, 'and on, for ever', 200, 140, { align: 'center', o: w * (1 - at(4)) });
    },
  },
};
