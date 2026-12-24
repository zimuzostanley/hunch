// Chapter 7: spectral lines crowding into a curve, and why a short look blurs a frequency.
import { TAU, abs, cos, eq, exp, floor, floorLine, fx, hypot, mix, pixels, range, sin, sinc, slider, sum, word } from './lib.js';

export default {
  7.1: {
    title: 'How lines crowd into a curve', ...pixels,
    beats: [
      { say: 'A pulse 1 ms long that comes back every 4 ms. It repeats, so its spectrum is separate lines, 250 Hz apart.' },
      { say: 'Let it come back every 8 ms instead. The lines are 125 Hz apart, so there are twice as many, and each is half as tall.' },
      { say: 'Multiply each height by the period, to make up for that. The tips now lie on a curve that doesn’t depend on the period.' },
      { say: 'Wait longer and longer between pulses. The lines close up along the same curve.', move: 5 },
      { say: 'A pulse that never comes back has no lines left, only the curve. That is its Fourier transform.' },
      { say: 'Set the period and the width. Which one moves the curve, and which only moves the lines?' },
    ],
    controls: [slider('T', 'period, ms', 3, 30, 1, 10), slider('w', 'pulse width, ms', 0.5, 2, 0.1, 1.5, (x) => fx(x, 1))],
    draw(g, at, v) {
      const end = at(5), T = end ? v.T : mix(mix(4, 8, at(1)), 30, at(3)), w = mix(1, v.w, end), alone = at(4) * (1 - end), k = mix(4, T, end || at(2)), curve = (f) => w * abs(sinc(w * f)), on = floor(18 / T) + 1;
      g.panel([20, 34, 360, 70], [-18, 18, -0.08, 1.25], () => { floorLine(g, -18, 18); range(2 * on + 1, (i) => i - on).forEach((i) => { const c = i * T; g.line([[c - w / 2, 0], [c - w / 2, 1], [c + w / 2, 1], [c + w / 2, 0]], { c: 'blue', w: 2.5, o: i ? 1 - alone : 1, upto: at(0) }); }); });
      g.panel([14, 140, 372, 122], [-0.05, 3.05, -0.11, 2.1], () => { g.line([[0, 0.01], [3, 0.01]], { c: 'soft', w: 1.5 }); range(floor(3 * T) + 1, (i) => { const f = i / T, h = (curve(f) / T) * k * at(0); g.line([[f, 0], [f, h]], { c: 'yellow', w: 2.5, o: 1 - 0.95 * alone }); g.dot([f, h], { c: 'yellow', r: T > 14 ? 2 : 3.5, o: 1 - alone }); }); g.plot(curve, 0, 3, { c: 'pink', w: 2, n: 240, upto: at(2), o: 1 }); if (alone) g.area(curve, 0, 3, { c: 'pink', o: alone }); });
      word(g, 'in time', 20, 20, { c: 'blue', o: at(0) }); word(g, alone > 0.5 ? 'one pulse, never repeated' : `every ${fx(T, 0)} ms`, 380, 20, { align: 'right', c: 'blue', o: at(0) }); word(g, at(2) ? 'line height × period' : 'its spectrum', 20, 126, { c: at(2) ? 'pink' : 'yellow', o: at(0) }); word(g, `lines ${fx(1000 / T, 0)} Hz apart`, 380, 126, { align: 'right', c: 'yellow', o: at(0) * (1 - alone) });
      [0, 1000, 2000].forEach((f) => word(g, f, 20 + (f * 360) / 3000 + (f ? 0 : 4), 270, { align: 'center', size: 12, o: at(0) })); word(g, '3000 Hz', 380, 270, { align: 'right', size: 12, o: at(0) });
    },
  },
  7.2: {
    title: 'A short look blurs a frequency', ...pixels,
    beats: [
      { say: 'A 1000 Hz tone, but we only hear it through a gate 8 ms long. How sharply can its frequency be known?' },
      { say: 'Its spectrum isn’t a thin line. It is a peak, and it reaches 0 at 125 Hz either side.' },
      { say: 'Why 125? Compare it with a test wave of 1125 Hz. In 8 ms the test gains one whole cycle, so agreement and disagreement balance.' },
      { say: 'Shorten the gate to 4 ms. Gaining a whole cycle now takes 250 Hz, so the peak is twice as wide.' },
      { say: 'Fade the gate’s edges and the side ripples vanish, but the peak stays wide. Nothing can be narrow in both time and frequency.' },
      { say: 'Set the length of the gate and its edges. How long must it be to make the peak 200 Hz wide, from zero to zero?' },
    ],
    controls: [slider('d', 'gate, ms', 1, 16, 0.5, 4), slider('e', 'edges', 0, 1, 1, 0, (x) => (x ? 'faded' : 'hard'))],
    draw(g, at, v) {
      const end = at(5), D = mix(mix(8, 4, at(3)), v.d, end), soft = mix(at(4), v.e, end), env = (t) => (abs(t) > D / 2 ? 0 : mix(1, exp(-((t / (D * 0.19)) ** 2) / 2), soft)), ts = range(80, (i) => ((i + 0.5) / 80 - 0.5) * D), es = ts.map(env), area = sum(es), size = (f) => hypot(sum(es.map((e, i) => e * cos(TAU * (f - 1) * ts[i]))), sum(es.map((e, i) => e * sin(TAU * (f - 1) * ts[i])))) / area, tst = at(2) * (1 - at(3)), zero = 1 / D;
      g.panel([20, 34, 360, 90], [-8.5, 8.5, -1.25, 1.25], () => { floorLine(g, -8.5, 8.5); g.plot((t) => env(t) * cos(TAU * t), -8.5, 8.5, { c: 'blue', w: 2.5, n: 500, upto: at(0) }); g.plot((t) => (abs(t) <= D / 2 ? cos(TAU * 1.125 * t) : NaN), -8.5, 8.5, { c: 'pink', w: 1.5, n: 500, upto: tst > 0.01 ? at(2) : 0, o: 1 - at(3) }); for (const s of [1, -1]) g.line([[(s * D) / 2, -1.25], [(s * D) / 2, 1.25]], { c: 'soft', w: 1.5, dash: true, o: at(0) }); });
      g.panel([20, 158, 360, 105], [0, 2, -0.06, 1.12], () => { g.line([[0, 0.01], [2, 0.01]], { c: 'soft', w: 1.5 }); g.plot(size, 0, 2, { c: 'yellow', n: 200, upto: at(1) }); if (soft < 0.5) for (const s of [1, -1]) if (zero < 1) g.dot([1 + s * zero, 0.02], { c: 'pink', r: 5, o: at(1) }); });
      word(g, `the tone, seen for ${fx(D, 1)} ms`, 20, 20, { c: 'blue', o: at(0) }); word(g, 'test wave, 1125 Hz', 380, 20, { align: 'right', c: 'pink', o: tst }); word(g, 'its spectrum', 20, 144, { c: 'yellow', o: at(1) }); word(g, soft < 0.5 ? `zeros ${fx(1000 / D, 0)} Hz either side` : 'no hard edges, almost no ripples', 380, 144, { align: 'right', c: 'pink', o: at(1) });
      [0, 500, 1000, 1500].forEach((f) => word(g, f, 20 + (f * 360) / 2000 + (f ? 0 : 4), 272, { align: 'center', size: 12, o: at(1) })); word(g, '2000 Hz', 380, 272, { align: 'right', size: 12, o: at(1) });
    },
  },
  7.3: {
    title: 'Pulses and the shapes of their spectra', ...pixels,
    beats: [
      { say: 'A pulse with hard edges, 1 s long. Below it is the size of its spectrum. It ripples, and at some frequencies it touches 0.' },
      { say: 'Make the pulse twice as long. The zeros move twice as close together, and the peak is half as wide.' },
      { say: 'Now make it as short as can be, an impulse. The spectrum is level: every frequency is there in equal amount.' },
      { say: 'This one jumps up and dies away as $e^{-2t}$. The jump leaves a long tail. No second edge cancels the first, so the size never reaches 0.' },
      { say: 'At $\\omega = 2$, the number in the exponent, the size is 0.71 of its peak. Decay faster, as $e^{-4t}$, and that point moves out to 4.' },
      { say: 'A Gaussian pulse is a smooth bell, with no edges and no corners. Its spectrum has no ripples at all: it is a Gaussian too.' },
      { say: 'Move the pulse later in time. The sizes don’t change. A delay only turns the angle of each frequency.' },
      { say: 'Choose a shape and squeeze it in time. What does its spectrum do?' },
    ],
    controls: [slider('s', 'shape', 0, 2, 1, 0, (x) => ['hard', 'decay', 'bell'][x]), slider('w', 'squeeze', 0.5, 4, 0.5, 1, (x) => `${fx(x, 1)}×`)],
    draw(g, at, v) {
      const end = at(7), tau = mix(mix(1, 2, at(1)), 0.02, at(2)), a = mix(2, 4, at(4)), sg = 0.3, move = 1.4 * at(6), k = v.w, W = 20, hard = (T) => (w) => abs(sinc((T * w) / TAU)), decay = (b) => (w) => 1 / hypot(1, w / b), bell = (s) => (w) => exp(-((s * w) ** 2) / 2), own = [hard(1 / k), decay(2 * k), bell(sg / k)][v.s];
      const size = (w) => mix(mix(mix(hard(tau)(w), decay(a)(w), at(3)), bell(sg)(w), at(5)), own(w), end), o0 = 1 - at(3), o1 = at(3) * (1 - at(5)), o2 = at(5) * (1 - end), box = (T, o, up = 1) => g.line([[-3, 0], [-T / 2, 0], [-T / 2, 1], [T / 2, 1], [T / 2, 0], [4, 0]], { c: 'blue', w: 3, o, upto: up }), fall = (b, o) => g.line([[-3, 0], [0, 0], ...range(121, (i) => [i / 30, exp((-b * i) / 30)])], { c: 'blue', w: 3, o }), hump = (s, m, o) => g.plot((t) => exp(-(((t - m) / s) ** 2) / 2), -3, 4, { c: 'blue', n: 300, o });
      g.panel([20, 34, 360, 84], [-3, 4, -0.06, 1.25], () => { g.line([[-3, 0], [4, 0]], { c: 'soft', w: 1, o: 0.6 }); const spike = at(2) > 0.8 ? 1 : 0; box(tau, o0 * (1 - spike), at(0)); g.arrow([0, 0], [0, 1.15], { c: 'blue', w: 4, o: o0 * spike }); fall(a, o1); hump(sg, move, o2); if (end) { if (v.s === 0) box(1 / k, end); else if (v.s === 1) fall(2 * k, end); else hump(sg / k, 0, end); } });
      g.panel([14, 154, 372, 96], [-W / 60, W + W / 60, -0.07, 1.12], () => { g.line([[0, 0], [W, 0]], { c: 'soft', w: 1.5 }); g.area(size, 0, W, { c: 'yellow', o: 0.7 * at(0) }); g.plot(size, 0, W, { c: 'yellow', n: 400, upto: at(0) }); const T = end ? 1 / k : tau, shown = end ? (v.s === 0 ? 1 : 0) : 1 - at(2); range(6, (i) => (TAU * (i + 1)) / T).filter((w) => w < W).forEach((w) => g.dot([w, 0], { c: 'pink', r: 5, o: shown * at(0) })); const corner = end ? 2 * k : a; g.line([[corner, 0], [corner, size(corner)]], { c: 'pink', w: 2, dash: true, o: end ? (v.s === 1 ? 1 : 0) : at(4) * (1 - at(5)) }); g.dot([corner, size(corner)], { c: 'pink', r: 6, o: end ? (v.s === 1 ? 1 : 0) : at(4) * (1 - at(5)) }); });
      const what = end ? ['hard edges', 'jump and decay', 'Gaussian'][v.s] : at(6) ? 'Gaussian, moved later' : at(5) ? 'Gaussian' : at(3) ? 'jump and decay' : at(2) > 0.8 ? 'impulse' : `pulse, ${fx(tau, 1)} s long`; word(g, 'in time', 20, 20, { c: 'blue', o: at(0) }); word(g, what, 380, 20, { align: 'right', c: 'blue', o: at(0) }); word(g, 'size of the spectrum ÷ its peak', 20, 140, { c: 'yellow', o: at(0) });
      word(g, end ? ['pink: zeros', '0.71 of the peak', 'no zeros'][v.s] : at(5) ? 'no zeros, no ripples' : at(4) ? '0.71 of the peak' : at(3) ? 'a long tail, no zeros' : at(2) ? 'level' : 'pink: zeros', 380, 140, { align: 'right', c: 'pink', o: at(0) }); [0, 5, 10, 15].forEach((w) => word(g, w, 20 + 18 * w, 262, { align: 'center', size: 12, o: at(0) })); word(g, 'ω = 20 rad/s', 380, 262, { align: 'right', size: 12, o: at(0) });
    },
  },
  7.4: {
    title: 'The least two spreads can multiply to', ...pixels,
    beats: [
      { say: 'A smooth pulse, squared, so the curve shows where its energy lies. Its spread $\\Delta t$ is the standard deviation, a typical distance from the middle: 4 ms.' },
      { say: 'Do the same with its spectrum. The energy there has a spread too, $\\Delta\\omega$. Here it is 125 rad/s.' },
      { say: 'Squeeze the pulse to half its spread. The spread in frequency doubles.' },
      { say: 'Multiply the two, with time in seconds. Before, 0.004 × 125 = 0.5. Now, 0.002 × 250 = 0.5. The squeeze changes nothing.' },
      { say: 'That pulse was a Gaussian. A triangular pulse with the same spread in time spreads further in frequency. Its product is 0.55.' },
      { say: 'No shape gets below a half: $\\Delta t\\,\\Delta\\omega \\ge \\tfrac12$. This is the uncertainty rule, and only a Gaussian reaches the limit.' },
      { say: 'So if $\\Delta t$ is 5 ms, then $\\Delta\\omega$ is at least 0.5 ÷ 0.005 = 100 rad/s.' },
      { say: 'Choose a shape and a spread in time. Can both spreads be small at once?' },
    ],
    controls: [slider('d', 'spread in time, ms', 1, 8, 0.5, 3, (x) => fx(x, 1)), slider('s', 'triangle', 0, 1, 1, 0, (x) => (x ? 'on' : 'off'))],
    draw(g, at, v) {
      const end = at(7), dt = mix(mix(mix(4, 2, at(2)), 5, at(6)), v.d, end), tri = mix(at(4) * (1 - at(5)), v.s, end), h = dt * Math.sqrt(10), product = mix(0.5, Math.sqrt(0.3), tri), dw = (1000 * product) / dt, inTime = (t) => mix(exp(-((t / dt) ** 2) / 2), abs(t) < h ? (1 - abs(t) / h) ** 2 : 0, tri), inFreq = (w) => mix(exp(-(((w * dt) / 500) ** 2) / 2), sinc((w * h) / 1000 / TAU) ** 4, tri), T = 20, W = 1000;
      const draw = (y, R, f, s, c, o) => g.panel([20, y, 360, 84], [-R, R, -0.02, 1.12], () => { g.line([[-R, 0], [R, 0]], { c: 'soft', w: 1.5 }); g.area(f, -R, R, { c, o: 0.6 * o }); g.plot(f, -R, R, { c, n: 300, upto: o }); g.line([[-s, 0], [-s, 1.12]], { c: 'pink', w: 1.5, dash: true, o }); g.line([[s, 0], [s, 1.12]], { c: 'pink', w: 1.5, dash: true, o }); g.line([[0, 0.25], [s, 0.25]], { c: 'pink', w: 4, upto: o, o }); });
      draw(34, T, inTime, dt, 'blue', at(0)); if (at(1)) draw(166, W, inFreq, dw, 'yellow', at(1)); word(g, 'energy in time', 20, 20, { c: 'blue', o: at(0) }); eq(g, `\\Delta t = ${fx(dt, 1)} \\text{ ms}`, 380, 20, { align: 'right', c: 'pink', o: at(0) }); word(g, 'energy in frequency', 20, 152, { c: 'yellow', o: at(1) }); eq(g, `\\Delta\\omega = ${fx(dw, 0)} \\text{ rad/s}`, 380, 152, { align: 'right', c: 'pink', o: at(1) });
      word(g, '−20 ms', 20, 126, { size: 11, o: at(0) }); word(g, '20 ms', 380, 126, { size: 11, align: 'right', o: at(0) }); word(g, '−1000 rad/s', 20, 258, { size: 11, o: at(1) }); word(g, '1000 rad/s', 380, 258, { size: 11, align: 'right', o: at(1) }); word(g, `${tri > 0.5 ? 'triangle' : 'Gaussian'}: ${fx(dt / 1000, 4)} × ${fx(dw, 0)} = ${fx(product)}`, 200, 282, { align: 'center', size: 15, c: 'ink', o: at(3) });
    },
  },
};
