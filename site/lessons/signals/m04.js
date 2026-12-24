// Chapter 4: reading a sinusoid, a cosine as two arrows, and why a system gives one number for each frequency.
import { PI, RAD, TAU, abs, cos, eq, floorLine, fx, hypot, mix, pixels, range, sin, slider, word } from './lib.js';

export default {
  4.1: {
    title: 'Three numbers pin down a wave', ...pixels,
    beats: [
      { say: 'A wave swings evenly about its centre line. How far it reaches from the centre is its amplitude, here 2.' },
      { say: 'The time for one full cycle is the period, here 0.5 s. So there are 2 cycles in a second: the frequency is 2 Hz.' },
      { say: 'Inside a cosine, angles are in radians, and one cycle is $2\\pi$ of them. So 2 Hz is written $\\cos(4\\pi t)$.' },
      { say: 'This cosine starts at its top. Slide it a quarter of a cycle later: the top now comes after the start, and the phase is −90°.' },
      { say: 'Slide it a quarter of a cycle early instead. The top has already gone by when we start, and the phase is +90°.' },
      { say: 'Set all three. Can you make the wave start at the centre, heading up?' },
    ],
    controls: [slider('a', 'amplitude', 0.5, 2.5, 0.5, 1.5), slider('f', 'frequency, Hz', 1, 5, 1, 2), slider('p', 'phase', -180, 180, 15, 45, (x) => `${fx(x)}°`)],
    draw(g, at, v) {
      const end = at(5), A = mix(2, v.a, end), f = end ? v.f : 2, ph = mix(mix(mix(0, -90, at(3)), 90, at(4)), v.p, end), x = (t) => A * cos(TAU * f * t + ph * RAD), run = at(2) * (1 - at(3)), top = (-ph / 360) / f;
      g.panel([33, 40, 354, 180], [-0.02, 1.02, -3, 3], () => {
        floorLine(g, 0, 1); g.plot(x, 0, 1, { c: 'blue', n: 300, upto: at(0) });
        g.arrow([0.5, 0], [0.5, 2], { c: 'yellow', w: 3, upto: at(0), o: 1 - at(2) }); g.line([[0, 2.5], [0.5, 2.5]], { c: 'pink', w: 3, upto: at(1), o: 1 - at(3) }); range(2, (i) => g.line([[i / 2, 2.2], [i / 2, 2.8]], { c: 'pink', w: 2, o: at(1) * (1 - at(3)) }));
        g.dot([0.5 * at(2), x(0.5 * at(2))], { c: 'yellow', r: 7, o: run > 0.01 ? 1 - at(3) : 0 }); if (top >= -1e-9 && top <= 1) g.dot([top, A], { c: 'pink', r: 6, o: at(3) }); g.dot([0, x(0)], { c: 'yellow', r: 6, o: at(3) });
      });
      word(g, '0', 28, 130, { align: 'right', o: at(0) }); word(g, 'time, s', 380, 240, { align: 'right', o: at(0) }); word(g, '0.5', 210, 240, { align: 'center', o: at(0) }); word(g, '0', 40, 240, { align: 'center', o: at(0) }); word(g, 'amplitude 2', 210, 144, { align: 'center', c: 'yellow', o: at(0) * (1 - at(1)) }); word(g, 'one cycle, 0.5 s', 125, 28, { align: 'center', c: 'pink', o: at(1) * (1 - at(3)) });
      word(g, `angle so far: ${fx(4 * 0.5 * at(2))}π`, 380, 28, { align: 'right', c: 'yellow', o: at(2) * (1 - at(3)) }); word(g, 'pink: a top', 380, 28, { align: 'right', c: 'pink', o: top >= -1e-9 && top <= 1 ? at(3) : 0 });
      const sg = ph < 0 ? '-' : '+'; eq(g, `x(t) = ${fx(A, 1)}\\cos(${2 * f}\\pi t ${at(3) ? `${sg} ${fx(abs(ph), 0)}^\\circ` : ''})`, 200, 272, { align: 'center', size: 17, o: at(2) });
    },
  },
  4.2: {
    title: 'A cosine is two arrows', ...pixels,
    beats: [
      { say: 'An arrow of length 1, at angle $\\theta$. Its tip is the complex number $e^{j\\theta}$.' },
      { say: 'Its distance across is $\\cos\\theta$ and its distance up is $\\sin\\theta$. That is Euler’s formula.' },
      { say: 'Add a twin that turns the other way. Lay it on the tip of the first. Its down cancels the other’s up.' },
      { say: 'Let them turn. The sum never leaves the straight line across. It is $2\\cos\\theta$, a real number.', move: 5 },
      { say: 'So a cosine of amplitude 1 is two arrows of length a half. The twin turns backwards: that is all a negative frequency is.' },
      { say: 'Give the twin a different length, and let them turn. When is the sum no longer real?' },
    ],
    controls: [slider('b', 'length of the twin', 0, 1, 0.05, 0.6), slider('q', 'angle', 0, 360, 5, 50, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(5), th = (end ? mix(400, v.q, end) : 40 * at(0) + 360 * at(3)) * RAD, half = mix(1, 0.5, at(4)), a = mix(half, 1, end), b = mix(half, v.b, end), p = [a * cos(th), a * sin(th)], q = [b * cos(th), -b * sin(th)], s = [p[0] + q[0], p[1] + q[1]];
      g.panel([14, 34, 230, 210], [-2.3, 2.3, -2.1, 2.1], () => {
        g.line([[-2.3, 0], [2.3, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -2.1], [0, 2.1]], { c: 'faint', w: 1.5 }); g.circle([0, 0], a, { c: 'faint', w: 1.5 });
        const only = at(1) * (1 - at(2)); g.line([[0, 0], [p[0], 0]], { c: 'yellow', w: 4, o: only }); g.line([[p[0], 0], p], { c: 'pink', w: 4, o: only });
        if (end) g.line(range(91, (i) => [(a + b) * cos((TAU * i) / 90), (a - b) * sin((TAU * i) / 90)]), { c: 'yellow', w: 1.5, o: 0.6 * end }); else g.line([[-(a + b), 0], [a + b, 0]], { c: 'yellow', w: 1.5, o: 0.6 * at(3) });
        g.arrow([0, 0], p, { c: 'blue', w: 4 }); g.arrow(p, s, { c: 'green', w: 4, upto: at(2) }); g.arrow([0, 0], s, { c: 'yellow', w: 4, o: at(2) > 0.9 ? 1 : 0 }); g.dot(s, { c: 'yellow', r: 6, o: at(2) > 0.9 ? 1 : 0 });
      });
      const o1 = at(1) * (1 - at(2)); word(g, 'across: cos θ', 262, 90, { c: 'yellow', o: o1 }); word(g, 'up: sin θ', 262, 114, { c: 'pink', o: o1 }); eq(g, 'e^{j\\theta} = \\cos\\theta + j\\sin\\theta', 20, 270, { o: at(1) * (1 - at(3)) }); eq(g, at(4) ? '\\tfrac12 e^{j\\theta} + \\tfrac12 e^{-j\\theta} = \\cos\\theta' : 'e^{j\\theta} + e^{-j\\theta} = 2\\cos\\theta', 20, 270, { o: at(3) * (1 - end) });
      const o = at(4); g.panel([258, 92, 130, 100], [-1.6, 1.6, 0, 1.15], () => { g.line([[-1.6, 0.01], [1.6, 0.01]], { c: 'soft', w: 1.5, o }); g.line([[1, 0], [1, a]], { c: 'blue', w: 6, o }); g.line([[-1, 0], [-1, b]], { c: 'green', w: 6, o }); });
      word(g, 'length', 323, 76, { align: 'center', o }); word(g, '+f', 364, 206, { align: 'center', c: 'blue', o }); word(g, '−f', 282, 206, { align: 'center', c: 'green', o }); word(g, '0', 323, 206, { align: 'center', o });
      word(g, `up part of the sum: ${fx(s[1])}`, 20, 270, { c: abs(a - b) < 1e-9 ? 'green' : 'red', o: end }); word(g, abs(a - b) < 1e-9 ? 'a matched pair: always real' : b < 0.02 ? 'one arrow alone: the tip draws a circle' : 'not matched: the tip draws an ellipse', 20, 288, { size: 12, o: end });
    },
  },
  4.3: {
    title: 'One number for each frequency', ...pixels,
    beats: [
      { say: 'A system that adds an echo. Its output is the input plus the same thing, 1 ms late.' },
      { say: 'Feed in one frequency. What comes out has the same frequency. Only its size and its timing are different.' },
      { say: 'In arrows, the echo is a copy of the input arrow, held back by the angle it turns in 1 ms. The output is their sum.' },
      { say: 'As time runs, all three arrows turn together. So the output is always the input times one fixed number.', move: 5 },
      { say: 'At a higher frequency, 1 ms is more of a cycle. The echo falls further behind, and the sum is shorter.' },
      { say: 'At 500 Hz the echo is half a cycle late. The two cancel, and nothing comes out.' },
      { say: 'Sweep the frequency. The curve is the frequency response. Which frequencies does this echo remove?' },
    ],
    controls: [slider('f', 'frequency, Hz', 0, 2000, 20, 700)],
    draw(g, at, v) {
      const end = at(6), u = mix(mix(mix(0.15, 0.33, at(4)), 0.5, at(5)), v.f / 1000, end), spin = TAU * at(3), x = (t) => cos(TAU * u * t + spin), e = (t) => cos(TAU * u * (t - 1) + spin), y = (t) => x(t) + e(t), gain = 2 * abs(cos(PI * u)), base = 60 * RAD + spin, P = [cos(base), sin(base)], Q = [cos(base - TAU * u), sin(base - TAU * u)], S = [P[0] + Q[0], P[1] + Q[1]];
      g.panel([20, 34, 226, 120], [0, 10, -2.2, 2.2], () => { floorLine(g, 0, 10); g.plot(x, 0, 10, { c: 'blue', w: 2, n: 400, upto: at(0) }); g.plot(e, 0, 10, { c: 'green', w: 2, n: 400, upto: at(0) }); g.plot(y, 0, 10, { c: 'yellow', w: 3, n: 400, upto: at(1) }); });
      g.panel([262, 34, 124, 124], [-2.15, 2.15, -2.15, 2.15], () => { const o = at(2); g.circle([0, 0], 1, { c: 'faint', w: 1.5, o }); g.arrow([0, 0], P, { c: 'blue', w: 3.5, o }); g.arrow(P, S, { c: 'green', w: 3.5, upto: o }); g.arrow([0, 0], S, { c: 'yellow', w: 4, o: o > 0.9 && hypot(...S) > 0.03 ? 1 : 0 }); });
      word(g, 'input', 20, 22, { c: 'blue', o: at(0) }); word(g, 'echo', 70, 22, { c: 'green', o: at(0) }); word(g, 'output', 118, 22, { c: 'yellow', o: at(1) }); word(g, '10 ms', 246, 164, { align: 'right', size: 12, o: at(0) });
      const o = at(4); g.panel([36, 190, 352, 78], [-8 / 168, 2 + 8 / 168, -0.2, 2.277], () => { g.line([[0, 0], [2, 0]], { c: 'soft', w: 1.5, o }); g.plot((q) => 2 * abs(cos(PI * q)), 0, 2, { c: 'yellow', w: 2.5, n: 200, upto: end ? 1 : u / 2, o }); g.dot([u, gain], { c: 'pink', r: 6, o }); });
      word(g, 'gain', 44, 184, { c: 'yellow', o }); word(g, '2', 36, 198, { align: 'right', size: 12, o }); word(g, '0', 36, 264, { align: 'right', size: 12, o }); [500, 1000, 1500].forEach((q) => word(g, q, 44 + (336 * q) / 2000, 278, { align: 'center', size: 12, o })); word(g, 'Hz', 380, 278, { align: 'right', size: 12, o }); word(g, `${fx(1000 * u, 0)} Hz: the output is ${fx(gain)} times as large`, 380, 184, { align: 'right', c: 'pink', o });
    },
  },
};
