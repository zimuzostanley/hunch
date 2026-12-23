// Animated lessons for the signal processing book. Everything is laid out in stage pixels (400 x 300, y downwards), with plots in panels.
// Colours: blue is the signal, pink the thing it is compared with or passed through, yellow the result, green a second part, red what goes wrong.
import { seeded } from '../books/kit.js';
import { clamp, during, mix } from './stage.js';

const { PI, abs, atan2, ceil, cos, exp, floor, hypot, log2, log10, max, min, round, sin, sqrt } = Math, TAU = 2 * PI;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((s, x) => s + x, 0), mod = (a, m) => ((a % m) + m) % m;
const neat = (s) => (/^-0(\.0+)?$/.test(s) ? s.slice(1) : s), n0 = (x) => neat(x.toFixed(0)), n1 = (x) => neat(x.toFixed(1)), n2 = (x) => neat(x.toFixed(2)), minus = (s) => String(s).replace('-', '−'), big = (x) => round(x).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const hud = (g) => g.view([0, 400, 300, 0], true), pixels = { view: [0, 400, 300, 0], stretch: true };
/** Words and maths at a pixel, left-aligned unless told otherwise. */
const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { size: 13, align: 'left', c: 'soft', ...o }); };
const eq = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { size: 15, align: 'left', ...o }); };
const floorLine = (g, a, b, o = 1) => g.line([[a, 0], [b, 0]], { c: 'soft', w: 1, o: 0.6 * o });
/** Samples as sticks with a dot on top, appearing from the left as upto goes to 1. */
const stems = (g, ys, { x = (i) => i, c = 'blue', o = 1, r = 3.5, w = 2, upto = 1, each } = {}) => ys.forEach((y, i) => { const p = clamp(upto * ys.length - i), e = each?.(i) ?? {}; if (p > 0) { g.line([[x(i), 0], [x(i), y * p]], { c, w, o: 0.65 * o, ...e }); g.dot([x(i), y * p], { c, r, o, ...e }); } });
const slider = (id, label, min, max, step, value, format) => ({ id, label, min, max, step, value, ...(format ? { format } : {}) });
/** The DFT of a list at any k, as [re, im]; and a spectrum's size. */
const dft = (x, k, N = x.length) => { let a = 0, b = 0; x.forEach((v, n) => { a += v * cos((TAU * k * n) / N); b -= v * sin((TAU * k * n) / N); }); return [a, b]; }, mag = (x, k, N) => hypot(...dft(x, k, N));
const noise = (seed, n, s = 1) => { const r = seeded(seed); return range(n, () => s * sqrt(-2 * Math.log(1 - r())) * cos(TAU * r())); };

export default {
  1: {
    title: 'A wobble becomes a list of numbers', ...pixels,
    beats: [
      { say: 'Here is the voltage from a microphone. It has a value at every instant, which is far too much to store.' },
      { say: 'So look only at evenly spaced moments, and note the height at each one.' },
      { say: 'Those heights are all we keep. The curve can go. To a computer, the signal is this list.' },
      { say: 'How strong is it? Heights above and below 0 would cancel, so square each one. The total of the squares is the energy.' },
      { say: 'Share that total equally between the samples and you get the average power, the yellow level.' },
      { say: 'Take samples more often. Which changes with your choice, the energy or the average power?' },
    ],
    controls: [slider('n', 'samples', 8, 48, 1, 12)],
    draw(g, at, v) {
      const f = (t) => 0.95 * sin(TAU * t + 0.4) + 0.5 * sin(TAU * 2.6 * t + 1), end = at(5), N = end ? round(mix(12, v.n, end)) : 12, xs = range(N, (i) => ((i + 0.5) * 2) / N), ys = xs.map(f), E = sum(ys.map((y) => y * y)), sq = at(3);
      g.panel([20, 30, 360, 190], [0, 2, -1.5, 2.1], () => {
        floorLine(g, 0, 2); g.plot(f, 0, 2, { c: 'blue', upto: at(0), o: 1 - 0.85 * at(2) + 0.35 * end });
        xs.forEach((x) => g.line([[x, -1.5], [x, 1.5]], { c: 'faint', w: 1.5, o: at(1) * (1 - at(2)) }));
        ys.forEach((y, i) => g.rect(xs[i] - 0.8 / N, 0, 1.6 / N, y * y * sq, { c: 'pink', w: 0, fill: 0.55, o: sq }));
        stems(g, ys, { x: (i) => xs[i], upto: at(1) }); g.line([[0, E / N], [2, E / N]], { c: 'yellow', w: 3, upto: at(4) });
      });
      ys.slice(0, 12).forEach((y, i) => word(g, minus(n1(y)), 20 + ((i + 0.5) * 360) / 12, 238, { align: 'center', size: 12, c: 'blue', o: during(at(2), i / 16, i / 16 + 0.25) * (1 - end) }));
      word(g, `energy: sum of squares = ${n2(E)}`, 20, 264, { c: 'pink', o: during(at(3), 0.5, 1) }); word(g, `average power = ${n2(E)} ÷ ${N} = ${n2(E / N)}`, 20, 284, { c: 'yellow', o: during(at(4), 0.4, 1) });
    },
  },
  2: {
    title: 'When does a sampled wave repeat?', ...pixels,
    beats: [
      { say: 'A point goes round a wheel. Its height draws a wave, and the wave repeats after every turn.', move: 4 },
      { say: 'Now photograph it every eighth of a turn. The heights in the photos are the samples.' },
      { say: 'After 8 photos the point is back where it began, so the list of samples repeats every 8.' },
      { say: 'Turn faster: three eighths of a turn between photos. The same 8 places are visited in another order, over 3 full turns.', move: 4 },
      { say: 'Now move 1 radian each time. The wave still repeats, but no photo ever lands on an earlier one. The list never repeats.', move: 4 },
      { say: 'A sampled wave repeats only when some whole number of steps makes a whole number of turns. Try some step sizes.' },
    ],
    controls: [slider('s', 'step, in 40ths of a turn', 1, 20, 1, 10, (x) => `${x}/40`)],
    draw(g, at, v) {
      const end = at(5), s = end > 0.5 ? v.s / 40 : mix(mix(1 / 8, 3 / 8, at(3)), 1 / TAU, at(4)), many = at(4) * (1 - end), shown = round(mix(mix(8 * at(1), 25, at(2)), 40, Math.max(at(4), end))), turn = at(0) * (1 - at(1)), per = end > 0.5 ? 40 / [1, 2, 4, 5, 8, 10, 20, 40].filter((d) => v.s % d === 0).at(-1) : 8, h = (n) => sin(TAU * s * n);
      g.panel([14, 34, 130, 130], [-1.25, 1.25, -1.25, 1.25], () => { g.circle([0, 0], 1, { c: 'soft', w: 1.5 }); range(shown, (n) => g.dot([cos(TAU * s * n), h(n)], { c: many ? 'red' : 'yellow', r: many ? 3.5 : 5 })); g.arrow([0, 0], [cos(TAU * turn * 2), sin(TAU * turn * 2)], { c: 'pink', o: 1 - at(1) }); g.line([[cos(TAU * turn * 2), sin(TAU * turn * 2)], [1.25, sin(TAU * turn * 2)]], { c: 'pink', w: 1, dash: true, o: 1 - at(1) }); });
      g.panel([156, 34, 232, 130], [-0.6, 25, -1.25, 1.25], () => { floorLine(g, -0.6, 25); g.plot((x) => sin(TAU * x / 12.5 ), 0, 25, { c: 'blue', upto: at(0), o: 1 - at(1) }); g.plot((x) => h(x), 0, 25, { c: 'blue', w: 1.5, o: 0.45 * at(1), n: 300 }); stems(g, range(25, h), { c: 'blue', upto: shown / 25, r: 3, each: (n) => ((n % per === 0 && at(2) > 0.5 && !many) ? { c: 'yellow', r: 5 } : {}) }); });
      word(g, 'the wheel', 79, 20, { align: 'center' }); word(g, at(1) > 0.5 ? 'height in each photo' : 'height of the point', 272, 20, { align: 'center' });
      word(g, end > 0.5 ? `step ${v.s}/40 of a turn` : many > 0.5 ? 'step 1/(2π) = 0.159… of a turn' : at(3) > 0.5 ? 'step 3/8 of a turn' : 'step 1/8 of a turn', 20, 196, { c: 'ink', o: at(1) });
      word(g, many > 0.5 ? 'places visited: a new one every time' : `places visited: ${per}`, 20, 220, { c: many > 0.5 ? 'red' : 'yellow', o: at(2) }); word(g, `repeats after ${per} samples, or ${n0(per * s)} turn${round(per * s) === 1 ? '' : 's'}`, 20, 244, { c: 'yellow', o: at(2) * (many > 0.5 ? 0 : 1) });
      eq(g, '\\text{step} \\times N = \\text{whole number}', 20, 274, { o: during(end, 0.4, 1) });
    },
  },
  3: {
    title: 'A signal is an arrow', ...pixels,
    beats: [
      { say: 'Take a very short signal: two samples, 1 and 3.' },
      { say: 'Use the first sample as a distance across and the second as a distance up. The whole signal is now one arrow.' },
      { say: 'By Pythagoras, the arrow’s length squared is the sum of the squared samples. That is the signal’s energy.' },
      { say: 'Here is a second signal, the constant one. How much of it is inside ours? Drop a perpendicular onto its line.' },
      { say: 'The foot of the perpendicular is the closest constant signal. What is left over is at a right angle to it: they share nothing.' },
      { say: 'Multiply matching samples and add to find the amount. With a thousand samples you can’t draw the arrow, but the same sum works.' },
      { say: 'Drag the blue arrow. When is there no constant part at all? When is there nothing else?' },
    ],
    state: { p: [270, 72] }, drag: [{ at: (v) => v.p, set: (v, [x, y]) => { v.p = [clamp(x, 180, 380), clamp(y, 20, 220)].map(round); } }],
    draw(g, at, v) {
      const O = [230, 192], U = 40, px = ([a, b]) => [O[0] + U * a, O[1] - U * b], P = mix([1, 3], [(v.p[0] - O[0]) / U, (O[1] - v.p[1]) / U], at(6)), k = (P[0] + P[1]) / 2, F = [k, k], R = [P[0] - k, P[1] - k], split = at(4);
      hud(g); g.line([px([-1.4, 0]), px([4, 0])], { c: 'soft', w: 1.5, o: at(1) }); g.line([px([0, -0.8]), px([0, 4.4])], { c: 'soft', w: 1.5, o: at(1) }); g.line([px([-0.8, -0.8]), px([3.9, 3.9])], { c: 'pink', w: 1.5, o: 0.6 * at(3) });
      g.line([px([P[0], 0]), px(P)], { c: 'soft', w: 1.5, dash: true, o: at(1) * (1 - at(3)) }); g.line([px(P), px(F)], { c: 'green', w: 3, upto: during(at(3), 0.4, 1) }); g.arrow(O, px(F), { c: 'yellow', w: 4, upto: split }); g.arrow(O, px([1, 1]), { c: 'pink', w: 4, o: at(3) * (1 - 0.6 * split) }); g.arrow(O, px(P), { c: 'blue', w: 4, upto: at(1) });
      g.dot(px(P), { c: 'blue', r: 13, o: 0.35 * at(6) }); const nn = (x) => n1(x).replace('.0', ''), bars = (vals, y, c, o, s, dx = 0) => vals.forEach((h, i) => { const x = 50 + 46 * i + dx; g.line([[34, y], [112, y]], { c: 'soft', w: 1, o }); g.line([[x, y], [x, y - h * 24]], { c, w: 5, o }); g.dot([x, y - h * 24], { c, r: 5, o }); if (s) word(g, minus(nn(h)), x + 9, y - h * 24, { c, o, size: 12 }); hud(g); });
      bars(P, 110, 'blue', at(0) * 1, true); word(g, 'the signal', 24, 20, { c: 'blue', o: at(0) }); bars(F, 180, 'yellow', split, false, 0); bars(R, 180, 'green', split, false, 12); word(g, 'constant', 118, 152, { c: 'yellow', o: split }); word(g, 'leftover', 118, 170, { c: 'green', o: split });
      eq(g, `\\text{energy} = ${nn(P[0])}^2 + ${nn(P[1])}^2 = ${nn(P[0] ** 2 + P[1] ** 2)}`.replace(/(-[\d.]+)\^/g, '($1)^'), 20, 236, { c: 'blue', o: at(2) }); eq(g, `\\alpha = \\dfrac{\\langle x, b\\rangle}{\\langle b, b\\rangle} = \\dfrac{${nn(P[0])} \\times 1 ${P[1] < 0 ? '-' : '+'} ${nn(abs(P[1]))} \\times 1}{2} = ${nn(k)}`, 20, 272, { c: 'yellow', o: at(5) });
    },
  },
  4: {
    title: 'Why two sine waves make one', ...pixels,
    beats: [
      { say: 'An arrow turns at a steady rate. The height of its tip draws a sine wave.', move: 4 },
      { say: 'A second arrow turns at the same rate, with its own length and a head start. It draws a wave of its own.', move: 4 },
      { say: 'Add the two waves, height to height. The result looks like yet another sine wave. Is it exactly one?' },
      { say: 'Stand the second arrow on the tip of the first. Heights add up along the chain, so the final tip draws the sum.' },
      { say: 'Both arrows turn at the same rate, so the triangle never changes shape. It turns as one piece, and its long side is a single arrow.', move: 5 },
      { say: 'So the sum is one sine wave, and adding waves of one frequency is just adding arrows. The frozen arrow is called a phasor.' },
      { say: 'Set the second arrow. Can you make the two waves cancel completely?' },
    ],
    controls: [slider('b', 'length', 0, 2.2, 0.1, 1.5, n1), slider('p', 'head start', 0, 360, 5, 80, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), B = mix(1.5, v.b, end), ph = (mix(80, v.p, end) * PI) / 180, A = 2, t = at(0) + at(1) + at(2) * 0.5 + at(4) * 2 + 0.12 * (at(3) - end), T = TAU * t, a = [A * cos(T), A * sin(T)], b = [B * cos(T + ph), B * sin(T + ph)], from = mix([0, 0], a, at(3)), s = [a[0] + b[0], a[1] + b[1]], S = hypot(A + B * cos(ph), B * sin(ph)), sp = atan2(B * sin(ph), A + B * cos(ph));
      g.panel([8, 34, 184, 184], [-4.4, 4.4, -4.4, 4.4], () => { g.circle([0, 0], S, { c: 'yellow', w: 1, o: 0.5 * at(4) }); g.line([[-5, 0], [5, 0]], { c: 'soft', w: 1, o: 0.5 }); g.line([[0, -5], [0, 5]], { c: 'soft', w: 1, o: 0.5 }); g.poly([[0, 0], a, s], { c: 'yellow', w: 0, fill: 0.15, o: at(4) }); g.arrow([0, 0], a, { c: 'blue', w: 4 }); g.arrow(from, [from[0] + b[0], from[1] + b[1]], { c: 'green', w: 4, o: at(1) }); g.arrow([0, 0], s, { c: 'yellow', w: 4, upto: during(at(3), 0.5, 1) }); });
      const u = t % 2, tip = at(3) > 0.5 ? s : a;
      g.panel([198, 34, 192, 184], [0, 2, -4.4, 4.4], () => { floorLine(g, 0, 2); g.plot((x) => A * sin(TAU * x), 0, 2, { c: 'blue', w: 2.5, upto: at(0), o: 1 - 0.5 * at(2) }); g.plot((x) => B * sin(TAU * x + ph), 0, 2, { c: 'green', w: 2.5, upto: at(1), o: 1 - 0.5 * at(2) }); g.plot((x) => S * sin(TAU * x + sp), 0, 2, { c: 'yellow', upto: at(2) }); g.dot([u, a[1]], { c: 'blue', o: 1 - 0.5 * at(3) }); g.dot([u, b[1]], { c: 'green', o: at(1) * (1 - 0.5 * at(3)) }); g.dot([u, tip[1]], { c: 'yellow', o: at(3) }); });
      word(g, 'heights over time', 290, 24, { align: 'center' }); word(g, 'turning arrows', 95, 24, { align: 'center' });
      eq(g, `${n1(A)}\\angle 0^\\circ + ${n1(B)}\\angle ${n0((ph * 180) / PI)}^\\circ = ${n2(S)}\\angle ${S < 0.005 ? 0 : n0(mod((sp * 180) / PI, 360))}^\\circ`, 20, 244, { o: at(5) }); word(g, S < 0.005 ? 'Equal lengths, half a turn apart: silence.' : `The sum has amplitude ${n2(S)}.`, 20, 272, { c: 'yellow', o: at(5) });
    },
  },
  5: {
    title: 'Where beats come from', ...pixels,
    beats: [
      { say: 'Two notes of almost the same pitch: 10 and 12 cycles in this stretch of time.' },
      { say: 'At the start they rise and fall together. Add them and you get double the height.' },
      { say: 'But the faster one keeps gaining. Here it is half a cycle ahead, so one is up while the other is down, and they cancel.' },
      { say: 'Add them all along. The sum swells and fades as the two drift in and out of step.', move: 4 },
      { say: 'The swells come as often as the fast note laps the slow one: 12 − 10 = 2 times. That is the pulsing you hear when tuning.' },
      { say: 'Both notes are still there. The yellow outline is only the shape of their sum: $2\\cos$ of half the difference.' },
      { say: 'Bring the second note towards the first. What happens to the swells when they match?' },
    ],
    controls: [slider('f', 'second note', 8, 15, 0.25, 12, n2)],
    draw(g, at, v) {
      const f = mix(12, v.f, at(6)), a = (t) => cos(TAU * 10 * t), b = (t) => cos(TAU * f * t), D = abs(f - 10), look = mix(0, 0.25, at(2)), o = during(at(1), 0, 0.5) * (1 - at(3));
      g.panel([20, 28, 360, 50], [0, 1, -1.15, 1.15], () => { floorLine(g, 0, 1); g.plot(a, 0, 1, { c: 'blue', w: 2, upto: at(0), n: 400 }); }); g.panel([20, 92, 360, 50], [0, 1, -1.15, 1.15], () => { floorLine(g, 0, 1); g.plot(b, 0, 1, { c: 'green', w: 2, upto: at(0), n: 400 }); });
      g.panel([20, 158, 360, 100], [0, 1, -2.2, 2.2], () => { floorLine(g, 0, 1); g.plot((t) => a(t) + b(t), 0, 1, { c: 'ink', w: 2, upto: max(0.07 * at(1), at(3)), n: 500 }); for (const s of [1, -1]) g.plot((t) => s * 2 * abs(cos(PI * D * t)), 0, 1, { c: 'yellow', w: 2, upto: at(4), n: 200 }); });
      hud(g); g.rect(20 + 360 * max(0, look - 0.05), 26, 36, 118, { c: 'pink', fill: 0.12, w: 1.5, o });
      word(g, '10 cycles', 24, 18, { c: 'blue', o: at(0) }); word(g, `${n2(f).replace(/\.?0+$/, '')} cycles`, 24, 86, { c: 'green', o: at(0) }); word(g, 'their sum', 24, 150, { c: 'ink', o: at(1) }); word(g, at(2) > 0.5 ? 'opposite' : 'in step', max(100, 50 + 360 * look), 18, { c: 'pink', o });
      word(g, `swells: ${n2(D).replace(/\.?0+$/, '')}`, 380, 276, { align: 'right', c: 'yellow', o: at(4) }); eq(g, '\\cos a + \\cos b = 2\\cos\\tfrac{a-b}{2}\\cos\\tfrac{a+b}{2}', 20, 278, { o: at(5) * (1 - at(6)), size: 14 });
    },
  },
  6: {
    title: 'Building corners out of curves', ...pixels,
    beats: [
      { say: 'A square wave: flat, then a jump. Can smooth sine waves add up to that?' },
      { say: 'The best single sine wave to use is this one. It is a little taller than the square, by a factor of $4/\\pi$.' },
      { say: 'Look at what is left over. It has 3 humps for every hump of ours, so add a small sine wave 3 times as fast.' },
      { say: 'Then 5 times as fast, then 7. Each one repairs the flat parts and steepens the jump.', move: 4 },
      { say: 'The amounts needed are 1, a third, a fifth, a seventh. Only odd ones appear.' },
      { say: 'Why no 2? Against the square, its ups are cancelled exactly by its downs. The square contains none of it.' },
      { say: 'Add as many as you like. The corners get sharper, but does the little overshoot beside the jump ever go away?' },
    ],
    controls: [slider('n', 'sine waves', 1, 40, 1, 4)],
    draw(g, at, v) {
      const end = at(6), sq = (t) => (mod(t, 1) < 0.5 ? 1 : -1), n = end > 0.5 ? v.n : 0, w = [at(1), at(2), during(at(3), 0, 0.5), during(at(3), 0.5, 1)], part = (k, t) => (4 / PI / k) * sin(TAU * k * t), N = max(4, n), amt = (i) => (n ? (i < n ? 1 : 0) : w[i] ?? 0), f = (t) => sum(range(N, (i) => (amt(i) ? amt(i) * part(2 * i + 1, t) : 0))), two = at(5) * (1 - end);
      g.panel([20, 24, 360, 150], [0, 2, -1.5, 1.5], () => { floorLine(g, 0, 2); g.line([[0, 0], [0, 1], [0.5, 1], [0.5, -1], [1, -1], [1, 1], [1.5, 1], [1.5, -1], [2, -1], [2, 0]], { c: 'blue', w: 3, upto: at(0) }); if (!n) w.forEach((q, i) => i && g.plot((t) => part(2 * i + 1, t), 0, 2, { c: 'green', w: 1.5, n: 300, o: 0.8 * q * (1 - at(4)) * (i === 1 ? 1 - at(3) : 1) })); g.area((t) => sq(t) * sin(TAU * 2 * t), 0, 0.4999, { c: 'pink', o: two }); g.plot((t) => sin(TAU * 2 * t), 0, 2, { c: 'pink', w: 2, n: 300, o: two }); g.plot(f, 0, 2, { c: 'yellow', n: 700, o: 1 - 0.7 * two, upto: during(at(1), 0, 0.8) }); });
      g.panel([20, 196, 360, 64], [0, 16.5, 0, 1.35], () => { g.line([[0, 0], [16.5, 0]], { c: 'soft', w: 1, o: at(4) }); range(8, (i) => g.rect(2 * i + 0.7, 0, 0.6, (4 / PI / (2 * i + 1)) * during(at(4), i / 12, i / 12 + 0.4), { c: 'yellow', w: 0, fill: 0.85, o: n && i >= n ? 0.25 : 1 })); });
      ['1', '1/3', '1/5', '1/7', '1/9', '1/11', '1/13', '1/15'].forEach((s, i) => word(g, s, 20 + ((2 * i + 1) * 360) / 16.5, 184 + (i ? 26 : 0), { align: 'center', size: 12, c: 'yellow', o: at(4) * (i < 4 ? 1 : 0) })); range(8, (i) => word(g, 2 * i + 1, 20 + ((2 * i + 1) * 360) / 16.5, 270, { align: 'center', size: 12, o: at(4) })); word(g, 'times as fast', 380, 288, { align: 'right', size: 12, o: at(4) });
      word(g, `highest point ${n2(max(...range(400, (i) => f(i / 800))))}`, 20, 288, { c: 'ink', o: end });
    },
  },
  7: {
    title: 'Winding a signal to find its frequency', ...pixels,
    beats: [
      { say: 'A signal that goes up and down 3 times a second. How could a machine find that 3?' },
      { say: 'Wind the graph around a point, like thread. Its height becomes distance from the centre. Here it is wound at 1 turn a second.', move: 4 },
      { say: 'The yellow dot is the average position of the wound-up curve. The loops are spread evenly, so it sits at the centre.' },
      { say: 'Wind faster and the pattern changes, but the average hardly moves. Plot its distance from the centre against winding speed.', move: 5 },
      { say: 'At 3 turns a second everything lands on one side, and the average leaps out. The machine has found the frequency.', move: 4 },
      { say: 'Mix in a second tone at 5 and there are two peaks. This plot is the size of the Fourier transform.' },
      { say: 'Wind at any speed yourself. How wide is each peak, and where does the average return to the centre?' },
    ],
    controls: [slider('f', 'winding speed', 0.2, 6, 0.05, 3, n2)],
    draw(g, at, v) {
      const end = at(6), mixIn = at(5), T = 3, f = mix(mix(mix(1, 2.4, at(3)), 3, at(4)), v.f, end), s = (t) => cos(TAU * 3 * t) + 0.7 * mixIn * cos(TAU * 5 * t), wrap = at(1), M = 150, sample = range(M, (i) => s(((i + 0.5) * T) / M)), mean = (q) => { let a = 0, b = 0; sample.forEach((y, i) => { const t = TAU * q * (((i + 0.5) * T) / M); a += y * cos(t); b -= y * sin(t); }); return [a / M, b / M]; }, m = mean(f), far = max(1.2, 1 + 0.7 * mixIn) * 1.12;
      g.panel([20, 26, 360, 62], [0, T, -1.8, 1.8], () => { floorLine(g, 0, T); g.plot(s, 0, T, { c: 'blue', w: 2.5, upto: at(0), n: 300 }); });
      g.panel([20, 108, 160, 160], [-far, far, -far, far], () => { g.line([[-far, 0], [far, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -far], [0, far]], { c: 'faint', w: 1.5 }); g.line(range(901, (i) => { const t = (i * T) / 900; return [s(t) * cos(TAU * f * t), -s(t) * sin(TAU * f * t)]; }), { c: 'blue', w: 1.5, upto: wrap }); g.line([[0, 0], m], { c: 'yellow', w: 3, o: at(2) }); g.dot(m, { c: 'yellow', r: 6, o: at(2) }); });
      g.panel([204, 128, 176, 120], [0, 6, 0, 0.56], () => { g.line([[0, 0.003], [6, 0.003]], { c: 'soft', w: 1.5, o: at(3) }); const top = mixIn ? 6 : at(4) ? mix(2.4, 6, at(4)) : 2.4 * at(3); g.plot((q) => hypot(...mean(q)), 0, 6, { c: 'yellow', w: 2.5, upto: top / 6, n: 110 }); g.line([[f, 0], [f, 0.56]], { c: 'pink', w: 1.5, dash: true, o: end }); g.dot([f, hypot(...m)], { c: 'pink', r: 5, o: at(3) }); });
      range(6, (i) => word(g, i + 1, 204 + ((i + 1) * 176) / 6 - (i === 5 ? 4 : 0), 258, { align: 'center', size: 12, o: at(3) })); word(g, 'winding speed, turns a second', 292, 276, { align: 'center', size: 12, o: at(3) }); word(g, 'distance of the average', 292, 116, { align: 'center', size: 12, c: 'yellow', o: at(3) }); word(g, `the signal, over ${T} seconds`, 20, 16, { c: 'blue', o: at(0) }); word(g, `wound at ${n2(f)} turns a second`, 20, 282, { size: 12, c: 'pink', o: at(1) });
    },
  },
  8: {
    title: 'The DFT is a walk', ...pixels,
    beats: [
      { say: 'Eight samples. They hold a rhythm that goes round twice in the 8 steps. How does the DFT find it?' },
      { say: 'To test for one turn in 8 steps, take a pointer that turns an eighth each step, and stretch it by each sample.' },
      { say: 'Now walk along those arrows, end to end. We come back to where we started. The total is 0: no rhythm of 1 in here.' },
      { say: 'Test for two turns instead. Now every arrow agrees on the direction, and the walk goes a long way: 4 steps out.', move: 4 },
      { say: 'Do it for every whole number of turns, 0 to 7. Those 8 distances are the size of the DFT. The peak at 6 mirrors the one at 2.', move: 4 },
      { say: 'Suppose the rhythm goes round $2\\frac12$ times, between two tests. Then no walk closes, and every bin gets a little.' },
      { say: 'Set the rhythm and the test. Which rhythms give a clean answer?' },
    ],
    controls: [slider('f', 'rhythm in the signal', 0, 4, 0.1, 2, n1), slider('k', 'turns tested', 0, 7, 1, 2)],
    draw(g, at, v) {
      const end = at(6), f = mix(mix(2, 2.5, at(5)), v.f, end), scan = during(at(4), 0, 0.9), k = end ? v.k : at(4) > 0 && at(5) === 0 && at(4) < 1 ? floor(scan * 7.99) : mix(1, 2, at(3)), x = range(8, (n) => cos((TAU * f * n) / 8)), arm = x.map((y, n) => [y * cos((TAU * k * n) / 8), -y * sin((TAU * k * n) / 8)]), path = arm.reduce((p, q) => [...p, [p.at(-1)[0] + q[0], p.at(-1)[1] + q[1]]], [[0, 0]]), chain = at(2), hue = (n) => (n % 2 ? 'green' : 'pink');
      g.panel([16, 30, 180, 90], [-0.6, 7.6, -1.3, 1.3], () => { floorLine(g, -0.6, 7.6); g.plot((n) => cos((TAU * f * n) / 8), 0, 7, { c: 'blue', w: 1.5, o: 0.4 }); stems(g, x, { upto: at(0), r: 5 }); });
      const z = max(1, hypot(...path[8]) / 4.6), V = mix([-1.4, 1.4, -1.4, 1.4], [-3 * z, 5.2 * z, -4.1 * z, 4.1 * z], chain); g.panel([214, 24, 172, 172], V, () => { g.line([[-9, 0], [9, 0]], { c: 'faint', w: 1.5, o: at(1) }); g.line([[0, -9], [0, 9]], { c: 'faint', w: 1.5, o: at(1) }); g.circle([0, 0], 1, { c: 'faint', w: 1.5, o: at(1) }); arm.forEach((q, n) => { const a = mix([0, 0], path[n], chain), o = during(at(1), n / 10, n / 10 + 0.3); g.arrow(a, [a[0] + q[0], a[1] + q[1]], { c: hue(n), w: 3, o }); }); if (hypot(...path[8]) > 0.05) g.arrow([0, 0], path[8], { c: 'yellow', w: 4, o: 0.9 * during(at(2), 0.7, 1) }); g.dot([0, 0], { c: 'yellow', r: 5, o: during(at(2), 0.7, 1) }); });
      g.panel([16, 168, 180, 96], [-0.6, 7.6, 0, 8.6], () => { g.line([[-0.6, 0.04], [7.6, 0.04]], { c: 'soft', w: 1.5, o: at(3) }); range(8, (j) => { const o = at(4) > 0 || end ? (scan * 8 >= j ? 1 : 0.0) : 0, seen = max(o, j === 1 ? 1 : j === 2 ? at(3) : 0); g.rect(j - 0.32, 0, 0.64, mag(x, j), { c: 'yellow', w: 0, fill: 0.85, o: seen * at(3) * (round(k) === j ? 1 : 0.55) }); }); });
      range(8, (j) => word(g, j, 16 + ((j + 0.6) * 180) / 8.2, 274, { align: 'center', size: 12, c: round(k) === j ? 'yellow' : 'soft', o: at(3) })); word(g, '8 samples', 16, 18, { c: 'blue', o: at(0) }); word(g, 'length of each walk', 16, 166, { c: 'yellow', o: at(3) }); word(g, `turns tested: ${n1(k).replace('.0', '')}`, 214, 214, { c: 'ink', o: at(1) }); word(g, `the walk ends ${n2(hypot(...path[8]))} away`, 214, 236, { c: 'yellow', o: chain });
    },
  },
  9: {
    title: 'How the FFT avoids work', ...pixels,
    beats: [
      { say: 'A DFT of 16 samples asks for 16 answers, and each uses all 16 samples. That is 256 multiplications, one per little square.' },
      { say: 'Rows 3 and 11 use the same multipliers on the even samples, and exact opposites on the odd ones. So half the work is done twice.' },
      { say: 'Do the evens and the odds separately, each as a DFT of 8. Two small squares cost half as much as the big one.' },
      { say: 'Joining them takes one strip of 8 multiplications: each odd answer is turned, then added for one row and subtracted for the other.' },
      { say: 'Now do the same to each small square, and again, and again, until no squares are left. Only the strips remain.', move: 5 },
      { say: 'Four strips of 8, so 32 instead of 256. Double the samples, and the strips get twice as long, but there is only one more of them.' },
      { say: 'Make the signal longer. How does the saving grow?' },
    ],
    controls: [slider('p', 'samples', 2, 20, 1, 4, (p) => big(2 ** p))],
    draw(g, at, v) {
      const end = at(6), p = end > 0.5 ? v.p : 4, N = 2 ** p, L = at(2) + 3 * at(4), S = 176, x0 = 20, y0 = 26, lev = min(4, floor(L)), fr = lev === 4 ? 0 : L - lev, u = S / 16; hud(g);
      const blocks = (l, o) => { const n = 2 ** l, s = S / n; range(n, (i) => { g.rect(x0 + i * s, y0 + i * s, s, s, { c: l % 2 ? 'green' : 'blue', w: 1.5, fill: 0.3, o }); if (l < 4) range(16 / n - 1, (j) => { g.line([[x0 + i * s + (j + 1) * u, y0 + i * s], [x0 + i * s + (j + 1) * u, y0 + i * s + s]], { c: 'back', w: 1, o }); g.line([[x0 + i * s, y0 + i * s + (j + 1) * u], [x0 + i * s + s, y0 + i * s + (j + 1) * u]], { c: 'back', w: 1, o }); }); }); };
      const alive = 1 - during(at(4), 0.85, 1); blocks(lev, (1 - fr) * alive * during(at(0), 0, 0.8)); if (fr) blocks(lev + 1, fr * alive);
      const pair = at(1) * (1 - at(2)); for (const row of [3, 11]) range(16, (j) => { const c = cos((TAU * row * j) / 16); g.rect(x0 + j * u + 1, y0 + row * u + 1, u - 2, u - 2, { c: j % 2 ? (row > 8 ? 'red' : 'yellow') : 'yellow', w: 0, fill: 0.9, o: pair * during(at(1), j / 24, j / 24 + 0.3) }); void c; });
      word(g, 'row 3', x0 + S + 10, y0 + 3.5 * u, { c: 'yellow', o: pair }); word(g, 'row 11: odd samples reversed', x0 + S + 10, y0 + 11.5 * u, { c: 'red', o: pair, size: 12 });
      hud(g); const cols = end > 0.5 ? p : 4, cw = min(26, 156 / cols); range(cols, (i) => { const o = i === 0 ? at(3) : during(at(4), i * 0.25 - 0.1, i * 0.25 + 0.15); range(end > 0.5 ? 1 : 8, (j) => g.rect(230 + i * cw, y0 + j * 22, cw * 0.62, end > 0.5 ? 174 : 20, { c: 'pink', w: 0, fill: 0.85, o })); }); word(g, at(4) > 0.6 ? 'one strip per halving' : 'joining', 230, 14, { c: 'pink', o: at(3) });
      if (end) g.panel([20, 26, 176, 172], [0, 1, 0, 1], () => { const top = N * N, cost = (x) => (x > 1 / N ? ((x * N) / 2) * log2(x * N) / top : 0); g.line([[0, 0.004], [1, 0.004]], { c: 'soft', w: 1.5, o: end }); g.area((x) => x * x, 0, 1, { c: 'blue', o: 0.6 * end }); g.plot((x) => x * x, 0, 1, { c: 'blue', o: end }); g.area(cost, 0, 1, { c: 'pink', o: end }); g.plot(cost, 0, 1, { c: 'pink', o: end }); }); word(g, 'work, against length', 24, 14, { o: end });
      const left = lev >= 4 ? 0 : 256 / 2 ** lev, strips = at(4) ? 1 + 3 * at(4) : at(3); word(g, `squares ${big(256 * at(0) * (at(4) === 1 ? 0 : left / 256))}${at(3) ? `, strips ${n0(8 * round(strips))}` : ''}`, 20, 218, { c: 'ink', o: at(0) * (1 - end) });
      word(g, `direct: N² = ${big(N * N)}`, 20, end > 0.5 ? 222 : 242, { c: 'blue', o: at(5) }); word(g, `FFT: N/2 × log₂N = ${big(N / 2)} × ${p} = ${big((N / 2) * p)}`, 20, end > 0.5 ? 244 : 262, { c: 'pink', o: at(5) }); word(g, `${big((2 * N) / p)} times less work`, 20, end > 0.5 ? 270 : 282, { c: 'yellow', size: end > 0.5 ? 18 : 13, o: at(5) });
    },
  },
};
