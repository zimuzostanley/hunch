// Animated lessons for the signal processing book. Everything is laid out in stage pixels (400 x 300, y downwards), with plots in panels.
// Colours: blue is the signal, pink the thing it is compared with or passed through, yellow the result, green a second part, red what goes wrong.
import { seeded } from '../books/kit.js';
import { clamp, during, mix } from './stage.js';
import l1 from './signals/l1.js'; import l2 from './signals/l2.js'; import l3 from './signals/l3.js'; import l4 from './signals/l4.js'; import l5 from './signals/l5.js'; import l6 from './signals/l6.js'; import l7 from './signals/l7.js'; import l8 from './signals/l8.js'; import l9 from './signals/l9.js';

const { PI, abs, atan2, ceil, cos, exp, floor, hypot, log2, log10, max, min, round, sin, sqrt } = Math, TAU = 2 * PI;
const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (a) => a.reduce((s, x) => s + x, 0), mod = (a, m) => ((a % m) + m) % m;
const neat = (s) => (/^-0(\.0+)?$/.test(s) ? s.slice(1) : s), n0 = (x) => neat(x.toFixed(0)), n1 = (x) => neat(x.toFixed(1)), n2 = (x) => neat(x.toFixed(2)), minus = (s) => String(s).replace('-', '−'), big = (x) => round(x).toString().replace(/\B(?=(\d{3})+$)/g, ',');
const hud = (g) => g.view([0, 400, 300, 0], true), pixels = { view: [0, 400, 300, 0], stretch: true };
const tan30 = Math.tan(PI / 6);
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
      hud(g); const cols = end > 0.5 ? p : 4, cw = min(26, 156 / cols); range(cols, (i) => { const o = end ? 1 : i === 0 ? at(3) : during(at(4), i * 0.25 - 0.1, i * 0.25 + 0.15); range(end > 0.5 ? 1 : 8, (j) => g.rect(230 + i * cw, y0 + j * 22, cw * 0.62, end > 0.5 ? 174 : 20, { c: 'pink', w: 0, fill: 0.85, o })); }); word(g, at(4) > 0.6 ? 'one strip per halving' : 'joining', 230, 14, { c: 'pink', o: at(3) });
      if (end) g.panel([20, 26, 176, 172], [0, 1, 0, 1], () => { const top = N * N, cost = (x) => (x > 1 / N ? ((x * N) / 2) * log2(x * N) / top : 0); g.line([[0, 0.004], [1, 0.004]], { c: 'soft', w: 1.5, o: end }); g.area((x) => x * x, 0, 1, { c: 'blue', o: 0.6 * end }); g.plot((x) => x * x, 0, 1, { c: 'blue', o: end }); g.area(cost, 0, 1, { c: 'pink', o: end }); g.plot(cost, 0, 1, { c: 'pink', o: end }); }); word(g, 'work, against length', 24, 14, { o: end });
      const left = lev >= 4 ? 0 : 256 / 2 ** lev, strips = at(4) ? 1 + 3 * at(4) : at(3); word(g, `squares ${big(256 * at(0) * (at(4) === 1 ? 0 : left / 256))}${at(3) ? `, strips ${n0(8 * round(strips))}` : ''}`, 20, 218, { c: 'ink', o: at(0) * (1 - end) });
      word(g, `direct: N² = ${big(N * N)}`, 20, end > 0.5 ? 222 : 242, { c: 'blue', o: at(5) }); word(g, `FFT: N/2 × log₂N = ${big(N / 2)} × ${p} = ${big((N / 2) * p)}`, 20, end > 0.5 ? 244 : 262, { c: 'pink', o: at(5) }); word(g, `${big((2 * N) / p)} times less work`, 20, end > 0.5 ? 270 : 282, { c: 'yellow', size: end > 0.5 ? 18 : 13, o: at(5) });
    },
  },
  10: {
    title: 'Which notes, or when?', ...pixels,
    beats: [
      { say: 'A melody of two notes: a low one, then a higher one.' },
      { say: 'Take the spectrum of the whole recording. Both notes show up, but nothing says which came first.' },
      { say: 'So look through a short window instead, and slide it along. Each position gives one column of brightness.', move: 5 },
      { say: 'This picture is a spectrogram: time runs across, pitch runs up. Now the jump is visible.' },
      { say: 'Widen the window. The two pitches become sharp thin lines, but near the jump both appear at once: the moment is blurred.', move: 5 },
      { say: 'A window lasting $T$ seconds can’t separate pitches closer than about $1/T$. Sharper in one direction is always blunter in the other.' },
      { say: 'Choose the window. Is there a length that makes both the pitch and the moment sharp?' },
    ],
    controls: [slider('w', 'window', 8, 72, 2, 16)],
    draw(g, at, v) {
      const end = at(6), M = 144, W = round(mix(mix(16, 60, at(4)), v.w, end)), x = range(M, (n) => sin(TAU * (n < 72 ? 0.11 : 0.24) * n)), cols = 36, rows = 24, scan = at(2), here = at(2) < 1 ? scan : mix(1, 0.5, at(3)), part = (c, q) => { let a = 0, b = 0; for (let k = -W / 2; k < W / 2; k++) { const y = (x[floor(c + k)] ?? 0) * (0.5 + 0.5 * cos((TAU * k) / W)); a += y * cos(TAU * q * k); b += y * sin(TAU * q * k); } return (4 * hypot(a, b)) / W; };
      g.panel([44, 24, 340, 60], [0, M, -1.3, 1.3], () => { floorLine(g, 0, M); g.plot((n) => sin(TAU * (n < 72 ? 0.11 : 0.24) * n), 0, M, { c: 'blue', w: 1.8, upto: at(0), n: 700 }); g.line([[72, -1.3], [72, 1.3]], { c: 'green', w: 1.5, dash: true, o: at(3) }); g.rect(here * M - W / 2, -1.3, W, 2.6, { c: 'pink', fill: 0.2, w: 1.5, o: at(2) }); });
      hud(g); if (at(2)) range(cols, (i) => { if (i / cols > scan) return; range(rows, (j) => { const p = part(((i + 0.5) * M) / cols, ((j + 0.5) * 0.36) / rows); if (p > 0.05) g.rect(44 + (i * 340) / cols, 256 - ((j + 1) * 150) / rows, 340 / cols + 0.4, 150 / rows + 0.4, { c: 'yellow', w: 0, fill: min(1, p) }); }); }); g.rect(44, 106, 340, 150, { c: 'soft', w: 1, fill: 0.02, o: at(1) });
      const all = at(1) * (1 - during(at(2), 0, 0.2)); g.panel([44, 106, 340, 150], [0, 1.1, 0, 0.36], () => g.line(range(181, (i) => { const q = (i * 0.36) / 180; let a = 0, b = 0; x.forEach((y, n) => { a += y * cos(TAU * q * n); b += y * sin(TAU * q * n); }); return [(hypot(a, b) / 40) * at(1), q]; }), { c: 'yellow', w: 2.5, o: all }));
      const s = at(5); g.panel([44, 106, 340, 150], [0, M, 0, 0.36], () => { g.rect(108 - W / 2, 0.11 - 1 / W, W, 2 / W, { c: 'green', w: 2, fill: 0.15, o: s }); g.line([[72, 0], [72, 0.36]], { c: 'green', w: 1.5, dash: true, o: at(3) * (1 - s) }); });
      word(g, 'pitch', 24, 114, { align: 'center', size: 12, o: at(1) }); word(g, 'high', 24, 134, { align: 'center', size: 12, o: at(1) }); word(g, 'low', 24, 246, { align: 'center', size: 12, o: at(1) }); word(g, 'time', 214, 268, { align: 'center', size: 12, o: at(2) }); word(g, 'low note', 129, 14, { align: 'center', c: 'blue', o: at(0) }); word(g, 'high note', 299, 14, { align: 'center', c: 'blue', o: during(at(0), 0.4, 1) });
      word(g, `window ${W} samples`, 44, 286, { c: 'pink', o: at(2) }); word(g, 'green: blur in time × pitch', 384, 286, { align: 'right', size: 12, c: 'green', o: s });
    },
  },
  11: {
    title: 'A delay is a twist', ...pixels,
    beats: [
      { say: 'This bump is built from four waves, going round 1, 2, 3 and 4 times.' },
      { say: 'Each wave has a dial. Its arrow’s length is the wave’s size, and its angle is where the wave starts.' },
      { say: 'Slide the whole bump later. No length changes, but every arrow turns.', move: 5 },
      { say: 'They don’t turn equally. The same delay is an eighth of a turn for the slow wave, but four eighths for the wave four times as fast.' },
      { say: 'So a delay multiplies each frequency $f$ by a turn proportional to $f$. That is the factor $e^{-j2\\pi f t_0}$.' },
      { say: 'Add the delayed copy to the original: an echo. On each dial two arrows add, and where they are opposite the wave vanishes.' },
      { say: 'Move the echo. Each wave is only ever scaled and turned, never mixed with the others.' },
    ],
    controls: [slider('d', 'delay', 0, 1, 0.01, 0.25, n2)],
    draw(g, at, v) {
      const end = at(6), d = mix(0.125 * at(2), v.d, end), A = [1, 0.8, 0.6, 0.4], echo = at(5), f = (t) => sum(A.map((a, i) => a * cos(TAU * (i + 1) * (t - 0.3)))), turn = (k) => -TAU * k * d, st = (k) => -TAU * k * 0.3;
      g.panel([20, 22, 360, 108], [0, 1, echo ? mix(-2, -3, echo) : -2, echo ? mix(3.1, 5.6, echo) : 3.1], () => { floorLine(g, 0, 1); A.forEach((a, i) => g.plot((t) => a * cos(TAU * (i + 1) * (t - 0.3)), 0, 1, { c: 'soft', w: 1.2, o: 0.6 * at(0) * (1 - at(1)) })); g.plot(f, 0, 1, { c: 'blue', o: 1 - 0.5 * at(2), upto: at(0) }); g.plot((t) => f(t - d), 0, 1, { c: 'pink', o: at(2) * (1 - 0.4 * echo) }); g.plot((t) => f(t) + f(t - d), 0, 1, { c: 'yellow', upto: echo }); });
      A.forEach((size0, i) => { const a = mix(size0, 1, echo), k = i + 1, cx = 62 + i * 92, cy = 186, R = 38, p = (len, t) => [len * cos(t), len * sin(t)]; g.panel([cx - R - 4, cy - R - 4, 2 * R + 8, 2 * R + 8], echo ? mix([-1.15, 1.15, -1.15, 1.15], [-2.1, 2.1, -2.1, 2.1], echo) : [-1.15, 1.15, -1.15, 1.15], () => { const one = p(a, st(k)), two = p(a, st(k) + turn(k)), r = mix(1.05, 2, echo); g.circle([0, 0], r, { c: 'faint', w: 2, o: at(1) }); g.arrow([0, 0], one, { c: 'blue', w: 3, upto: at(1), o: at(2) ? 0.7 : 1 }); if (d && !echo) g.circle([0, 0], 0.35, { from: (st(k) * 180) / PI + (turn(k) * 180) / PI, to: (st(k) * 180) / PI, c: 'yellow', w: 2.5, o: at(3) * (1 - echo) }); const from = mix([0, 0], one, echo); g.arrow(from, [from[0] + two[0], from[1] + two[1]], { c: 'pink', w: 3, o: at(2) }); const s = [one[0] + two[0], one[1] + two[1]]; if (hypot(...s) > 0.03) g.arrow([0, 0], s, { c: 'yellow', w: 4, upto: echo }); g.dot([0, 0], { c: hypot(...s) <= 0.03 ? 'red' : 'yellow', r: 5, o: echo }); });
        word(g, k === 1 ? 'once' : `${k} times`, cx, 240, { align: 'center', o: at(1) }); word(g, echo > 0.5 ? `× ${n2(2 * abs(cos(PI * k * d)))}` : `${n0(360 * k * d)}°`, cx, 260, { align: 'center', c: 'yellow', o: at(3) }); });
      eq(g, '\\text{turn} = 360^\\circ \\times f \\times \\text{delay}', 200, 284, { align: 'center', o: at(4) * (1 - echo) }); word(g, 'size of each wave, after ÷ before', 200, 284, { align: 'center', size: 12, c: 'yellow', o: during(echo, 0.5, 1) });
    },
  },
  12: {
    title: 'One knock tells you everything', ...pixels,
    beats: [
      { say: 'Knock on a drum once. It rings and dies away. That ring is called the impulse response.' },
      { say: 'Knock twice as hard and the same shape comes out twice as tall.' },
      { say: 'Knock later and the same shape comes out later. A system that does both of these is linear and time-invariant.' },
      { say: 'Now send in any signal. It is only a row of knocks, one per sample.' },
      { say: 'Each knock sets off its own copy of the ring, scaled by that knock and starting at its moment.', move: 5 },
      { say: 'Stack the copies and add. That is the output, and one knock was enough to predict it.' },
      { say: 'Change how long the ring lasts, and how hard the third knock is.' },
    ],
    controls: [slider('r', 'ring kept each step', 0, 0.9, 0.05, 0.75, n2), slider('x', 'third knock', 0, 3, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(6), many = at(3), r = mix(0.6, v.r, end), hues = ['blue', 'green', 'pink', 'yellow', 'red'], pos = [0, 2, 4, 5, 8], full = [2, 1, mix(1.5, v.x, end), 2.5, 1], N = 14, place = 5 * at(2) * (1 - many), one = mix(1, 2, at(1)), knocks = many ? pos.map((p, i) => [p, i ? full[i] * during(many, i / 6, i / 6 + 0.3) : mix(one, 2, many), hues[i]]) : [[place, one, 'blue']], ring = many ? pos.map((_, i) => (i ? during(at(4), i / 6, i / 6 + 0.35) : 1)) : [1];
      g.panel([20, 34, 360, 80], [-0.7, N - 0.3, 0, 3.3], () => { g.line([[-0.7, 0.02], [N, 0.02]], { c: 'soft', w: 1.5 }); knocks.forEach(([p, a, c]) => { g.line([[p, 0], [p, a * at(0)]], { c, w: 4 }); g.dot([p, a * at(0)], { c, r: 5, o: a > 0.02 ? 1 : 0 }); }); });
      const top = 5.6, base = range(N, () => 0), out = during(at(0), 0.3, 1);
      g.panel([20, 146, 360, 120], [-0.7, N - 0.3, 0, top], () => { g.line([[-0.7, 0.03], [N, 0.03]], { c: 'soft', w: 1.5 }); knocks.forEach(([p, a, c], i) => range(N, (m) => { const n = m + (many ? 0 : p % 1), h = a * r ** (n - p) * ring[i]; if (n < p - 1e-6 || !(h > 0.004)) return; const y = many ? base[m] : 0; g.rect(n - 0.36, y, 0.72, h * (many ? 1 : clamp(out * N - (n - p))), { c, w: 0, fill: 0.8, o: 1 - 0.45 * at(5) }); if (many) base[m] += h; })); if (many) g.line(base.map((y, n) => [n, y]), { c: 'ink', w: 2.5, upto: at(5) }); if (many) base.forEach((y, n) => g.dot([n, y], { c: 'ink', r: 4, o: during(at(5), n / 20, n / 20 + 0.2) })); });
      word(g, 'in', 20, 22, { o: 1 }); word(g, 'out', 20, 134, { o: out }); word(g, many > 0.5 ? '' : `${n1(one)} times the ring`, 380, 134, { align: 'right', o: at(1) }); eq(g, 'y[n] = \\sum_k x[k]\\,h[n-k]', 200, 282, { align: 'center', o: at(5) });
    },
  },
  13: {
    title: 'Convolution: flip, slide, overlap', ...pixels,
    beats: [
      { say: 'A signal, blue. And a system’s ring, pink: strongest at once, then fading over 2 seconds.' },
      { say: 'What is the output at this moment? An input from long ago has faded a lot. A recent one has hardly faded.' },
      { say: 'So lay the ring over the past, backwards: its strong end at now, its weak end 2 seconds ago. That is why it is flipped.' },
      { say: 'Multiply the two, and the area under the product is the output now. Mark it below.' },
      { say: 'As time moves on, the flipped ring slides along. The shaded area at each moment draws the output.', move: 7 },
      { say: 'While the ring climbs onto the blue block, the output charges up. Once the block has passed, it drains away.' },
      { say: 'Slide it yourself. Where is the output largest, and why there?' },
    ],
    controls: [slider('t', 'now', 0, 6, 0.05, 3.5, n2)],
    draw(g, at, v) {
      const end = at(6), x = (t) => (t > 1 && t < 3 ? 1 : t >= 3 && t < 4 ? 0.5 : 0), h = (t) => (t >= 0 && t < 2 ? 1 - t / 2 : 0), rise = (s) => (s <= 0 ? 0 : s >= 2 ? 1 : s - (s * s) / 4), y = (t) => rise(t - 1) - 0.5 * rise(t - 3) - 0.5 * rise(t - 4), now = mix(at(4) ? (at(4) < 1 ? 6 * during(at(4), 0.1, 1) : mix(6, 2, at(5))) : 2.6, v.t, end), start = at(4) > 0 && at(4) < 0.1 ? mix(2.6, 0, at(4) * 10) : now, T = start, flip = at(2);
      g.panel([20, 24, 360, 130], [0, 6.2, 0, 1.25], () => { g.area(x, 0, 6.2, { c: 'blue', fill: 0.22, o: at(0) }); g.line([[0, 0], [1, 0], [1, 1], [3, 1], [3, 0.5], [4, 0.5], [4, 0], [6.2, 0]], { c: 'blue', w: 3, upto: at(0) });
        const shape = flip ? [[T, 0], [T, 1], [T - 2 * mix(-1, 1, flip), 0]] : [[4.1, 0], [4.1, 1], [6.1, 0]], s0 = flip ? shape : mix(shape, [[T, 0], [T, 1], [T + 2, 0]], during(at(1), 0.4, 1)); g.poly(s0, { c: 'pink', w: 2.5, fill: 0.12, o: during(at(0), 0.5, 1) }); for (const [a, b, k] of [[1, 3, 1], [3, 4, 0.5]]) { const p = max(a, T - 2), q = min(b, T); if (q > p) g.poly([[p, 0], [p, k * h(T - p)], [q, k * h(T - q)], [q, 0]], { c: 'yellow', w: 0, fill: 0.75, o: at(3) }); } g.line([[T, 0], [T, 1.25]], { c: 'ink', w: 1.5, dash: true, o: at(1) }); });
      g.panel([20, 176, 360, 88], [0, 6.2, 0, 1.12], () => { g.line([[0, 0.006], [6.2, 0.006]], { c: 'soft', w: 1.5, o: at(3) }); g.plot(y, 0, 6.2, { c: 'yellow', upto: at(4) < 1 ? T / 6.2 * (at(4) > 0.1 ? 1 : 0) : 1 }); g.line([[T, 0], [T, y(T)]], { c: 'yellow', w: 2, dash: true, o: at(3) }); g.dot([T, y(T)], { c: 'yellow', r: 6, o: at(3) }); });
      word(g, 'now', 20 + (T * 360) / 6.2, 14, { align: 'center', c: 'ink', o: at(1) * (T > 0.3 && T < 5.9 ? 1 : 0) }); word(g, 'output', 20, 168, { c: 'yellow', o: at(3) }); word(g, `shaded area = ${n2(y(T))}`, 380, 168, { align: 'right', c: 'yellow', o: at(3) }); word(g, 'charging', 66, 226, { c: 'soft', align: 'center', o: at(5) }); word(g, 'draining', 340, 226, { c: 'soft', align: 'center', o: at(5) }); eq(g, 'y(t) = \\int x(\\tau)\\,h(t-\\tau)\\,d\\tau', 200, 282, { align: 'center', o: at(5) });
    },
  },
  14: {
    title: 'What averaging does to a tone', ...pixels,
    beats: [
      { say: 'A simple system: each output is the average of the last 5 samples. Feed it a slow tone.' },
      { say: 'Five neighbours on a slow tone are nearly equal, so their average is nearly the same height. The tone gets through.' },
      { say: 'Speed the tone up. The five now include ups and downs, which cancel. Same pitch out, but quieter.', move: 4 },
      { say: 'Do this for every speed, and plot how much gets through. This curve is the frequency response.', move: 6 },
      { say: 'Here nothing gets through at all. Exactly one cycle fits in the 5 samples, so every up is matched by a down.' },
      { say: 'Mix two tones, and each is treated separately. The slow one passes, and the one with a 5-sample cycle disappears.' },
      { say: 'Pick a speed and a length for the average. Where are the zeros?' },
    ],
    controls: [slider('f', 'cycles per sample', 0.01, 0.5, 0.01, 0.1, n2), slider('m', 'samples averaged', 2, 10, 1, 5)],
    draw(g, at, v) {
      const end = at(6), M = end > 0.5 ? v.m : 5, scan = at(3) ? (at(3) < 0.08 ? mix(0.12, 0.04, at(3) / 0.08) : mix(0.5 * at(3), 0.2, at(4))) : mix(0.03, 0.12, at(2)), f = end > 0.5 ? v.f : scan, both = at(5) * (1 - end), H = (q) => (abs(sin(PI * q)) < 1e-9 ? 1 : sin(PI * q * M) / (M * sin(PI * q))), x = (n) => (1 - 0.5 * both) * cos(TAU * f * (n - 20)) + 0.5 * both * cos(TAU * 0.03 * (n - 20)), N = 41, y = (n) => sum(range(M, (k) => x(n - k))) / M, here = 22;
      g.panel([20, 26, 360, 74], [-0.5, N - 0.5, -1.25, 1.25], () => { floorLine(g, -0.5, N); g.rect(here - M + 0.5, -1.25, M, 2.5, { c: 'pink', fill: 0.22, w: 1.5, o: during(at(0), 0.6, 1) }); g.plot(x, -0.5, N - 0.5, { c: 'blue', w: 1.2, o: 0.4, n: 300 }); stems(g, range(N, x), { upto: at(0), r: 2.8, w: 1.5 }); });
      g.panel([20, 118, 360, 74], [-0.5, N - 0.5, -1.25, 1.25], () => { floorLine(g, -0.5, N, at(1)); stems(g, range(N, y), { c: 'yellow', upto: at(1), r: 2.8, w: 1.5 }); g.dot([here, y(here)], { c: 'pink', r: 5, o: at(1) }); });
      g.panel([60, 212, 300, 62], [0, 0.5, 0, 1.06], () => { g.line([[0, 0.012], [0.5, 0.012]], { c: 'soft', w: 1.5, o: at(3) }); g.plot((q) => abs(H(q)), 0, 0.5, { c: 'pink', upto: at(3), n: 240 }); g.line([[f, 0], [f, abs(H(f))]], { c: 'yellow', w: 2, dash: true, o: at(3) }); g.dot([f, abs(H(f))], { c: 'yellow', r: 6, o: at(3) }); g.dot([0.03, abs(H(0.03))], { c: 'yellow', r: 6, o: both }); });
      word(g, 'in', 20, 16, { c: 'blue', o: at(0) }); word(g, 'out', 20, 110, { c: 'yellow', o: at(1) }); word(g, `${n0(100 * abs(H(f)))}% gets through`, 380, 110, { align: 'right', c: 'yellow', o: at(1) * (1 - both) }); word(g, '100%', 54, 216, { align: 'right', size: 12, o: at(3) }); word(g, '0', 60, 284, { align: 'center', size: 12, o: at(3) }); word(g, '0.5', 360, 284, { align: 'center', size: 12, o: at(3) }); word(g, 'cycles per sample', 210, 284, { align: 'center', size: 12, o: at(3) });
    },
  },
  15: {
    title: 'Walking past poles and zeros', ...pixels,
    beats: [
      { say: 'Every frequency is a place on this circle. Slow is at the right, fastest is at the left. Walk round it.', move: 4 },
      { say: "Rings are zeros, a mirrored pair. The gain at each frequency is your distance to one, times your distance to the other. Step on one and nothing gets through.", move: 5 },
      { say: "Poles, the crosses, do the opposite: divide by your distance to each. Pass close by one and the gain shoots up.", move: 5 },
      { say: 'Push the pole closer to the circle. The peak grows taller and narrower: a purer ringing tone.', move: 4 },
      { say: 'In time, each knock now rings at the pole’s angle, and shrinks each step by its distance from the middle.' },
      { say: 'Outside the circle that number is above 1, so the ringing grows for ever. The filter is unstable.' },
      { say: 'Place the pole yourself. Its mirror image below keeps the output real.' },
    ],
    controls: [slider('r', 'distance out', 0, 1.1, 0.01, 0.9, n2), slider('a', 'angle', 0, 180, 5, 60, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), pole = at(2), r = mix(mix(mix(0.75, 0.93, at(3)), 1.05, at(5)), v.r, end), th = (mix(60, v.a, end) * PI) / 180, z0 = at(1) * (1 - during(pole, 0, 0.2)), walk = at(3) ? mix(1, 1 / 3, during(at(3), 0, 0.5)) : at(2) ? at(2) : at(1) ? 1 - at(1) : at(0), w = PI * walk, me = [cos(w), sin(w)], P = [r * cos(th), r * sin(th)], Q = [P[0], -P[1]], Z = [cos(2 * PI / 3), sin(2 * PI / 3)], ds = (p, q) => hypot(p[0] - q[0], p[1] - q[1]), gz = (q) => { const m = [cos(q), sin(q)]; return ds(m, Z) * ds(m, [Z[0], -Z[1]]); }, gp = (q) => { const m = [cos(q), sin(q)]; return 1 / max(1e-3, ds(m, P) * ds(m, Q)); }, top = pole > 0.5 ? (at(3) || end ? 10 : 4) : 4;
      g.panel([14, 24, 172, 172], [-1.32, 1.32, -1.32, 1.32], () => { g.line([[-1.3, 0], [1.3, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -1.3], [0, 1.3]], { c: 'faint', w: 1.5 }); g.circle([0, 0], 1, { c: r > 1.001 && pole > 0.5 ? 'red' : 'soft', w: 2 });
        for (const q of [Z, [Z[0], -Z[1]]]) { g.dot(q, { c: 'green', r: 7, ring: true, o: z0 }); g.line([me, q], { c: 'green', w: 2, dash: true, o: z0 }); } for (const q of [P, Q]) { g.line([[q[0] - 0.06, q[1] - 0.06], [q[0] + 0.06, q[1] + 0.06]], { c: 'pink', w: 3.5, o: pole }); g.line([[q[0] - 0.06, q[1] + 0.06], [q[0] + 0.06, q[1] - 0.06]], { c: 'pink', w: 3.5, o: pole }); g.line([me, q], { c: 'pink', w: 2, dash: true, o: pole }); } g.dot(me, { c: 'yellow', r: 5 }); });
      const curve = pole > 0.5 ? gp : gz; g.panel([204, 40, 182, 140], [0, PI, 0, top], () => { g.line([[0, top * 0.006], [PI, top * 0.006]], { c: 'soft', w: 1.5 }); if (at(1)) { const ok = r > 1.001 && pole > 0.5 ? 0 : 1; if (pole && pole < 1) g.plot(gp, 0, w, { c: 'yellow', n: 300 }); else g.plot(curve, pole ? 0 : w, PI, { c: 'yellow', n: 300, o: ok }); g.dot([w, min(top, (pole ? gp : gz)(w))], { c: 'yellow', r: 5, o: ok }); } g.line([[w, 0], [w, top]], { c: 'yellow', w: 1, dash: true, o: 0.6 }); });
      const ring = range(40, (n) => (n < 0 ? 0 : (abs(sin(th)) < 1e-6 ? (n + 1) * (cos(th) > 0 ? 1 : (-1) ** n) * r ** n : (r ** n * sin((n + 1) * th)) / sin(th)))), big1 = max(1.2, ...ring.map(abs)); g.panel([20, 216, 366, 62], [-0.5, 39.5, -big1 * 1.08, big1 * 1.08], () => { floorLine(g, -0.5, 39.5, at(4)); stems(g, ring, { c: r > 1.001 ? 'red' : 'blue', upto: at(4), r: 2.8, w: 1.5 }); });
      word(g, 'slow', 204, 192, { size: 12 }); word(g, 'fast', 386, 192, { align: 'right', size: 12 }); word(g, r > 1.001 && pole > 0.5 ? 'no steady gain to plot' : 'gain at each frequency', 295, 26, { align: 'center', c: r > 1.001 && pole > 0.5 ? 'red' : 'yellow', o: at(1) }); word(g, `pole ${n2(r)} from the middle${r > 1.001 ? ': unstable' : ''}`, 20, 206, { c: r > 1.001 ? 'red' : 'pink', o: pole }); word(g, 'response to one knock', 20, 288, { size: 12, o: at(4) });
    },
  },
  16: {
    title: 'The price of a finite filter', ...pixels,
    beats: [
      { say: 'The ideal low-pass keeps everything below the cutoff and nothing above it. A perfect cliff.' },
      { say: 'Its impulse response is this curve, and it goes on for ever in both directions. No machine can use all of it.' },
      { say: 'So cut it off, keeping 21 taps. The cliff becomes a slope, with ripples on both sides.', move: 4 },
      { say: 'Keep more taps and the slope steepens. But the first ripple beside the edge stays just as tall.', move: 5 },
      { say: 'The ripples come from cutting off suddenly. Fade the taps out gently with a window instead.' },
      { say: 'The ripples all but vanish, and the slope is a little wider. That trade is the heart of filter design.' },
      { say: 'Choose the number of taps, and how gently they fade. How steep can you go with no visible ripple?' },
    ],
    controls: [slider('n', 'taps', 11, 81, 2, 61), slider('w', 'fade', 0, 1, 0.05, 1, (x) => `${n0(100 * x)}%`)],
    draw(g, at, v) {
      const end = at(6), N = 2 * round(mix(mix(10, 20, at(3)), (v.n - 1) / 2, end)) + 1, M = (N - 1) / 2, fade = mix(at(4), v.w, end), fc = 0.15, cut = at(2), sinc = (k) => (abs(k) < 1e-9 ? 2 * fc : sin(TAU * fc * k) / (PI * k)), win = (k) => (abs(k) > M ? 1 - cut : mix(1, 0.54 + 0.46 * cos((PI * k) / M), fade)), taps = range(M + 1, (k) => sinc(k) * win(k)), H = (f) => taps[0] + 2 * sum(taps.slice(1).map((h, i) => h * cos(TAU * f * (i + 1)))), edge = max(...range(120, (i) => H((i * fc) / 120)));
      g.panel([20, 30, 360, 96], [-41, 41, -0.09, 0.33], () => { floorLine(g, -41, 41, at(1)); g.plot((k) => 0.3 * win(k), -41, 41, { c: 'green', w: 1.5, dash: true, o: 0.8 * at(2) * max(at(4), end), n: 300 }); g.plot(sinc, -41, 41, { c: 'blue', w: 1.5, o: 0.5 * at(1), n: 400, upto: at(1) }); range(81, (i) => { const k = i - 40, h = sinc(k) * win(k); if (abs(k) <= M || cut < 1) { g.line([[k, 0], [k, h]], { c: 'blue', w: 2, o: at(1) }); g.dot([k, h], { c: 'blue', r: 2.6, o: at(1) * (abs(k) > M ? 1 - cut : 1) }); } }); });
      g.panel([20, 156, 360, 104], [0, 0.5, -0.14, 1.2], () => { g.line([[0, 0], [0.5, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 1], [fc, 1], [fc, 0], [0.5, 0]], { c: 'pink', w: 2.5, upto: at(0), o: 1 - 0.4 * at(2) }); const bare = (f) => sinc(0) + 2 * sum(range(M, (k) => sinc(k + 1) * cos(TAU * f * (k + 1)))); if (at(5) && at(6) < 1) g.plot(bare, 0, 0.5, { c: 'red', w: 1.5, n: 200, upto: at(5), o: 0.8 * (1 - at(6)) }); g.plot(H, 0, 0.5, { c: 'yellow', n: 260, upto: at(2) }); }); word(g, 'red: without the fade', 380, 190, { align: 'right', size: 12, c: 'red', o: at(5) * (1 - at(6)) });
      word(g, 'the taps', 20, 18, { c: 'blue', o: at(1) }); word(g, `${N} taps kept`, 380, 18, { align: 'right', o: at(2) }); word(g, 'how much gets through', 20, 144, { c: at(2) > 0.5 ? 'yellow' : 'pink' }); word(g, 'low', 20, 274, { size: 12 }); word(g, 'cutoff', 20 + 360 * 0.3, 274, { align: 'center', size: 12, c: 'pink', o: at(0) }); word(g, 'high frequencies', 380, 274, { align: 'right', size: 12 }); word(g, `highest ripple ${n1(100 * max(0, edge - 1))}% too high`, 380, 144, { align: 'right', c: 'red', o: at(2) });
    },
  },
  17: {
    title: 'Two ways to smooth', ...pixels,
    beats: [
      { say: 'A sensor reading: some jitter, a genuine jump, and one false spike where a wire was knocked.' },
      { say: 'Smooth it by averaging 5 neighbours. The jitter shrinks, but the spike is spread over 5 outputs and the jump becomes a ramp.', move: 5 },
      { say: 'Now do something else with the same 5 values. Sort them, and take the middle one: the median.' },
      { say: 'At the spike, the wild value goes to the end of the queue. How wild it is makes no difference.' },
      { say: 'Slide along the whole reading. The spike is gone, and the jump is still a jump.', move: 6 },
      { say: 'The price is that a median isn’t linear. It has no frequency response, and it also deletes real events that are short.' },
      { say: 'Change the window and the spike. How wide must a real event be to survive the median?' },
    ],
    controls: [slider('m', 'window', 3, 11, 2, 7), slider('s', 'spike height', 0, 4, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(6), M = end > 0.5 ? v.m : 5, half = (M - 1) / 2, N = 36, jit = noise(5, N, 0.09), spike = mix(3, v.s, end), x = range(N, (n) => (n < 22 ? 0.6 : 1.9) + jit[n] + (n === 10 ? spike : 0)), nb = (n) => range(M, (k) => x[clamp(n - half + k, 0, N - 1)]), mean = (n) => sum(nb(n)) / M, med = (n) => [...nb(n)].sort((a, b) => a - b)[half], where = end > 0.5 ? 10 : at(4) ? (at(4) < 1 ? floor(at(4) * (N - 1)) : 10) : at(2) ? 10 : at(1) < 1 ? floor(at(1) * (N - 1)) : 10, px = (n) => 20 + ((n + 0.5) * 360) / N, sort = during(at(2), 0.3, 1);
      g.panel([20, 24, 360, 140], [-0.5, N - 0.5, -0.1, 4.7], () => { g.line([[-0.5, 0], [N, 0]], { c: 'soft', w: 1, o: 0.6 }); g.rect(where - half - 0.5, -0.1, M, 4.8, { c: 'pink', fill: 0.18, w: 1.5, o: at(1) }); x.forEach((y, n) => g.dot([n, y], { c: n === 10 ? 'red' : 'blue', r: 4, o: during(at(0), n / 45, n / 45 + 0.2) })); g.line(range(N, (n) => [n, mean(n)]), { c: 'green', w: 2.5, upto: at(1), o: 1 - 0.55 * at(4) }); g.line(range(N, (n) => [n, med(n)]), { c: 'yellow', w: 3, upto: at(4) }); });
      const raw = nb(where), order = raw.map((_, i) => i).sort((a, b) => raw[a] - raw[b] || a - b), cell = min(56, 300 / M), left = 200 - (M * cell) / 2; hud(g); raw.forEach((y, i) => { const to = order.indexOf(i), X = left + mix(i, to, sort) * cell, mid = to === half && sort > 0.9; g.rect(X + 2, 206, cell - 4, 30, { c: mid ? 'yellow' : where - half + i === 10 ? 'red' : 'blue', w: mid ? 3 : 1.5, fill: 0.18, o: at(2) }); });
      if (sort === 0 || sort === 1) raw.forEach((y, i) => { const X = left + (sort ? order.indexOf(i) : i) * cell; word(g, n1(y), X + cell / 2, 221, { align: 'center', size: cell < 32 ? 11 : 13, c: 'ink', o: at(2) }); });
      word(g, 'the window, sorted', 200, 195, { align: 'center', o: at(2) }); word(g, `average ${n2(mean(where))}`, left, 256, { c: 'green', o: at(3) }); word(g, `median ${n2(med(where))}`, 400 - left, 256, { align: 'right', c: 'yellow', o: at(3) }); word(g, 'average of neighbours', 24, 175, { size: 12, c: 'green', o: at(1) }); word(g, 'median of neighbours', 376, 175, { size: 12, align: 'right', c: 'yellow', o: at(4) }); word(g, `An event must last ${half + 1} of the ${M} samples to survive.`, 200, 282, { align: 'center', o: at(5) });
    },
  },
  18: {
    title: 'Two waves, one set of dots', ...pixels,
    beats: [
      { say: 'A wave of 1 cycle per second, measured 10 times a second. The dots follow it well.' },
      { say: 'Raise the wave’s frequency, and keep measuring 10 times a second. Watch the dots, not the line.', move: 7 },
      { say: 'The wave now makes 9 cycles a second, yet its dots lie on the old 1 cycle wave. The readings are identical.' },
      { say: 'Plot the frequency the dots seem to show against the true one. It climbs to 5, then folds back down.', move: 5 },
      { say: 'Two true frequencies share each reading, and no later processing can tell them apart. This is aliasing.' },
      { say: 'So anything above half the sampling rate must be removed before measuring. That half is the Nyquist frequency.' },
      { say: 'Set the wave and the sampling rate. When does a fast wave look as if it stands still?' },
    ],
    controls: [slider('f', 'true frequency', 0.5, 20, 0.5, 12, n1), slider('s', 'samples a second', 4, 20, 1, 10)],
    draw(g, at, v) {
      const end = at(6), s = mix(10, v.s, end), f = mix(at(3) && at(3) < 1 ? 20 * at(3) : mix(mix(1, 9, at(1)), 9, at(3)), v.f, end), fold = (x) => abs(x - s * round(x / s)), a = fold(f), dots = range(floor(s * 1.5) + 1, (n) => [n / s, cos((TAU * f * n) / s)]), box = [40, 178, 340, 86];
      g.panel([20, 28, 360, 110], [-0.02, 1.52, -1.2, 1.2], () => { floorLine(g, 0, 1.5); g.plot((t) => cos(TAU * f * t), 0, 1.5, { c: 'blue', w: 2, n: 700, upto: at(0), o: 1 - 0.45 * at(2) }); g.plot((t) => cos(TAU * a * t), 0, 1.5, { c: 'pink', w: 3, n: 300, upto: at(2) }); dots.forEach((p, i) => g.dot(p, { c: 'yellow', r: 5, o: during(at(0), i / 20, i / 20 + 0.25) })); });
      const o = at(3); g.panel(box, [0, 20, 0, 10.6], () => { g.line([[0, 0.06], [20, 0.06]], { c: 'soft', w: 1.5, o }); g.line([[0.03, 0], [0.03, 10.6]], { c: 'soft', w: 1.5, o }); g.rect(s / 2, 0, 20, 10.6, { c: 'red', w: 0, fill: 0.16, o: at(5) }); g.plot(fold, 0, 20, { c: 'pink', n: 500, upto: o }); [f, s - f].filter((x, i) => i === 0 || (x > 0 && x < 20)).forEach((x, i) => { g.line([[x, 0], [x, a]], { c: 'blue', w: 2, dash: true, o: i ? at(4) : o }); g.dot([x, a], { c: 'yellow', r: 5, o: i ? at(4) : o }); }); if (at(4)) g.line([[0, a], [f, a]], { c: 'yellow', w: 1.5, dash: true, o: at(4) }); });
      word(g, `true ${n1(f)} per second`, 20, 16, { c: 'blue' }); word(g, `dots show ${n1(a)}`, 380, 16, { align: 'right', c: 'pink', o: at(2) }); word(g, 'what the dots seem to show', 40, 166, { size: 12, c: 'pink', o }); word(g, '0', 40, 276, { align: 'center', size: 12, o }); word(g, '20', 380, 276, { align: 'center', size: 12, o }); word(g, 'true frequency', 210, 288, { align: 'center', size: 12, o }); word(g, `half the rate: ${n1(s / 2)}`, 380, 166, { align: 'right', size: 12, c: 'red', o: at(5) });
    },
  },
  19: {
    title: 'What each bit buys', ...pixels,
    beats: [
      { say: 'A smooth voltage, about to be turned into numbers.' },
      { say: 'With 3 bits there are only 8 possible numbers, so only 8 heights can be recorded.' },
      { say: 'Every reading snaps to the nearest one. The smooth curve becomes a staircase.', move: 4 },
      { say: 'Here is the damage: the staircase minus the truth. It never exceeds half a step.' },
      { say: 'Add one bit. The number of heights doubles, the step halves, and the error halves with it.', move: 4 },
      { say: 'Half the error is about 6 dB less noise. So each extra bit buys roughly 6 dB, and beyond 2 bits these bars climb in even steps.', move: 4 },
      { say: 'Keep the bits and make the signal quieter. What happens to the ratio of signal to noise?' },
    ],
    controls: [slider('b', 'bits', 1, 8, 1, 4), slider('a', 'loudness', 0.05, 1, 0.05, 0.6, (x) => `${n0(100 * x)}%`)],
    draw(g, at, v) {
      const end = at(6), b = end > 0.5 ? v.b : at(4) > 0 ? 4 : 3, fresh = end ? 1 : at(4) > 0 ? at(4) : 1, amp = mix(1, v.a, end), x = (t) => 0.97 * amp * (0.75 * sin(TAU * t) + 0.25 * sin(TAU * 2.7 * t + 0.6)), step = (k) => 2 / 2 ** k, q = (y, k) => (clamp(floor(y / step(k)), -(2 ** (k - 1)), 2 ** (k - 1) - 1) + 0.5) * step(k), snr = (k) => { let S = 0, E = 0; for (let i = 0; i < 400; i++) { const y = x((i + 0.5) / 400); S += y * y; E += (y - q(y, k)) ** 2; } return 10 * log10(S / E); };
      g.panel([20, 26, 360, 128], [0, 1, -1.04, 1.04], () => { const L = 2 ** b; if (L <= 64) range(L, (i) => g.line([[0, (i + 0.5) * step(b) - 1], [1, (i + 0.5) * step(b) - 1]], { c: 'soft', w: 1, o: (L > 16 ? 0.25 : 0.5) * during(at(1), i / L / 2, i / L / 2 + 0.5) * fresh })); if (fresh < 1) range(8, (i) => g.line([[0, (i + 0.5) / 4 - 1], [1, (i + 0.5) / 4 - 1]], { c: 'soft', w: 1, o: 0.5 * (1 - fresh) })); g.plot(x, 0, 1, { c: 'blue', w: 2.5, upto: at(0), n: 300 }); if (fresh < 1) g.plot((t) => q(x(t), 3), 0, 1, { c: 'yellow', w: 2.5, n: 900, o: 1 - fresh }); g.plot((t) => q(x(t), b), 0, 1, { c: 'yellow', w: 2.5, upto: at(2), n: 900, o: fresh }); });
      g.panel([20, 172, 360, 46], [0, 1, -0.135, 0.135], () => { floorLine(g, 0, 1, at(3)); if (fresh < 1) g.plot((t) => q(x(t), 3) - x(t), 0, 1, { c: 'red', w: 1.5, n: 900, o: 1 - fresh }); g.plot((t) => q(x(t), b) - x(t), 0, 1, { c: 'red', w: 1.5, upto: at(3), n: 900, o: fresh }); });
      const o = at(5); hud(g); range(8, (i) => { const r = max(0, snr(i + 1)), h = (r / 52) * 46 * during(o, i / 14, i / 14 + 0.45), on = i + 1 === b; g.rect(26 + i * 28, 278 - h, 20, h, { c: on ? 'yellow' : 'soft', w: 0, fill: on ? 0.9 : 0.55, o }); word(g, i + 1, 36 + i * 28, 288, { align: 'center', size: 12, c: on ? 'yellow' : 'soft', o }); });
      word(g, `${b} bits, ${2 ** b} heights`.replace(/^1 bits/, '1 bit'), 20, 14, { o: at(1) }); word(g, 'error', 20, 164, { size: 12, c: 'red', o: at(3) }); word(g, 'signal over noise', 264, 246, { c: 'soft', o }); word(g, `${n1(snr(b))} dB`, 264, 268, { c: 'yellow', size: 18, o });
    },
  },
  20: {
    title: 'Averaging away the noise', ...pixels,
    beats: [
      { say: 'Somewhere in this recording there is a small bump. The noise hides it.' },
      { say: 'Repeat the experiment. The bump, green, comes back in the same place each time, but the noise is new.', move: 4 },
      { say: 'Average the recordings point by point. The bump survives, and the noise, up here and down there, cancels itself.', move: 7 },
      { say: 'How fast does it fall? Measure the noise left after 1, 2, 3 recordings and so on.', move: 5 },
      { say: 'Random parts add up slowly: $M$ of them make a total only $\\sqrt{M}$ times as big. Divide by $M$ and $1/\\sqrt{M}$ is left.' },
      { say: 'So half the noise takes 4 recordings, and a quarter of it takes 16. Each halving costs four times the work.' },
      { say: 'Choose how many recordings to average. Where does it stop being worth the wait?' },
    ],
    controls: [slider('m', 'recordings', 1, 64, 1, 30)],
    draw(g, at, v) {
      const end = at(6), P = 90, bump = (i) => 1.4 * exp(-(((i - 55) / 7) ** 2)), stream = noise(23, P * 64, 1), rec = (k) => stream.slice(k * P, k * P + P), M = max(1, round(mix(mix(1, 16, at(2)), v.m, end))), all = range(max(M, 1), rec), avg = range(P, (i) => sum(all.map((r) => r[i])) / M), which = at(2) ? M - 1 : min(3, floor(at(1) * 3.99)), last = all[which] ?? rec(which), rms = (a) => sqrt(sum(a.map((y) => y * y)) / a.length), left = rms(avg);
      g.panel([20, 26, 360, 82], [0, P - 1, -2.8, 3.8], () => { g.line(last.map((e, i) => [i, e + bump(i)]), { c: 'blue', w: 1.6, upto: at(0) }); g.plot(bump, 0, P - 1, { c: 'green', w: 2.5, o: at(1) }); });
      g.panel([20, 130, 360, 74], [0, P - 1, -2.2, 3.4], () => { floorLine(g, 0, P - 1, at(2)); g.plot(bump, 0, P - 1, { c: 'green', w: 2, dash: true, o: at(2) }); g.line(avg.map((e, i) => [i, e + bump(i)]), { c: 'yellow', w: 2.2, o: during(at(2), 0, 0.15) }); });
      const o = at(3); g.panel([48, 216, 332, 56], [0, 65, 0, 1.25], () => { g.line([[0, 0.01], [65, 0.01]], { c: 'soft', w: 1.5, o }); if (o) { const acc = range(P, () => 0); range(24, (k) => { rec(k).forEach((e, i) => { acc[i] += e; }); g.dot([k + 1, rms(acc) / (k + 1)], { c: 'yellow', r: 3, o: during(o, k / 28, k / 28 + 0.1) * (1 - 0.4 * end) }); }); } g.plot((m) => 1 / sqrt(m), 1, 64, { c: 'pink', w: 2, upto: at(4) }); [[1, 1], [4, 0.5], [16, 0.25], [64, 0.125]].forEach(([m, y], i) => g.line([[m, 0], [m, y]], { c: 'pink', w: 2, o: during(at(5), i / 5, i / 5 + 0.3) })); g.dot([M, left], { c: 'ink', r: 5, o: end }); });
      word(g, at(2) ? 'the latest recording' : `recording ${which + 1}`, 20, 14, { c: 'blue' }); word(g, `average of ${M}`, 20, 120, { c: 'yellow', o: at(2) }); word(g, `noise left ${n2(left)}`, 380, 120, { align: 'right', c: 'yellow', o: at(2) }); word(g, '1', 40, 227, { align: 'right', size: 12, o }); word(g, '0', 40, 270, { align: 'right', size: 12, o }); word(g, 'recordings averaged', 170, 286, { align: 'center', size: 12, o: o * (1 - at(5)) }); [1, 4, 16, 64].forEach((m, i) => word(g, m, 48 + (m * 332) / 65, 284, { align: 'center', size: 12, c: 'pink', o: during(at(5), i / 5, i / 5 + 0.3) }));
    },
  },
  21: {
    title: 'A longer recording is no smoother', ...pixels,
    beats: [
      { say: 'Hiss, with a faint tone buried in it. Can its spectrum find the tone?' },
      { say: 'This is the spectrum of the first quarter. It is all spikes. Any of them could be the tone, or none.' },
      { say: 'So use four times as much. The spikes get finer, not smaller: every new sample brings new frequencies to measure.', move: 5 },
      { say: 'Instead, cut the recording into 8 pieces and take a spectrum of each. Every one is ragged in its own way.', move: 4 },
      { say: 'Average the 8. Accidental spikes disagree and flatten out. The tone is in every piece, so it stays.' },
      { say: 'The price is width. A piece one eighth as long separates frequencies eight times less finely, so the peak is broad.' },
      { say: 'Choose the number of pieces. Too few is ragged, and too many is blurred.' },
    ],
    controls: [slider('p', 'pieces', 0, 5, 1, 2, (x) => String(2 ** x))],
    draw(g, at, v) {
      const end = at(6), N = 256, hiss = noise(17, N, 1), f0 = 0.219, x = hiss.map((e, n) => e + 0.75 * cos(TAU * f0 * n + 1)), M = end > 0 ? 2 ** v.p : at(3) ? 8 : 1, L = M > 1 || end > 0 ? N / M : at(3) ? N : 16 * round(mix(4, 16, at(2))), db = (p) => 10 * log10(max(p, 1e-4)), power = (s) => range(L / 2 + 1, (k) => mag(s, k) ** 2 / L), each = range(M, (m) => power(x.slice(m * L, m * L + L))), avg = each[0].map((_, k) => sum(each.map((e) => e[k])) / M), cuts = max(at(3), end);
      g.panel([20, 26, 360, 70], [0, N, -4, 4], () => { floorLine(g, 0, N); const len = at(1) < 1 && !at(2) ? 64 : M > 1 ? N : L; g.line(x.map((y, n) => [n, y]), { c: 'blue', w: 1.3, upto: at(0) }); g.rect(0.6, -3.9, len - 1.2, 7.8, { c: 'pink', w: 1.5, fill: 0.12, o: at(1) }); range(M - 1, (m) => g.line([[(m + 1) * L, -4], [(m + 1) * L, 4]], { c: 'pink', w: 1.5, o: during(cuts, m / M / 2, m / M / 2 + 0.4) })); });
      g.panel([44, 124, 336, 130], [0, 0.5, -16, 20], () => { [0, 10].forEach((d) => g.line([[0, d], [0.5, d]], { c: 'faint', w: 1, o: at(1) })); g.line([[0, -15.9], [0.5, -15.9]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[f0, -16], [f0, 20]], { c: 'green', w: 1.5, dash: true, o: at(4) }); if (M > 1) each.forEach((e, m) => g.line(e.map((p, k) => [k / L, db(p)]), { c: 'blue', w: 1, o: (0.75 - 0.5 * max(at(4), end)) * during(cuts, m / M / 1.5, m / M / 1.5 + 0.3) })); g.line(avg.map((p, k) => [k / L, db(p)]), { c: 'yellow', w: M > 1 ? 3 : 1.8, upto: end ? end : M > 1 ? at(4) : at(1), o: 1 }); g.line([[f0 - 1 / L, 14], [f0 + 1 / L, 14]], { c: 'red', w: 4, o: at(5) }); });
      word(g, 'the recording', 20, 14, { c: 'blue' }); word(g, M > 1 ? `${M} pieces of ${L}` : `${L} samples used`, 380, 14, { align: 'right', c: 'pink', o: at(1) }); [0, 10].forEach((d) => word(g, d, 38, 124 + ((20 - d) * 130) / 36, { align: 'right', size: 12, o: at(1) })); word(g, 'dB', 38, 112, { align: 'right', size: 12, o: at(1) }); word(g, 'low', 44, 268, { size: 12, o: at(1) }); word(g, 'high frequency', 380, 268, { align: 'right', size: 12, o: at(1) }); word(g, 'the tone', 44 + 336 * 2 * f0, 268, { align: 'center', size: 12, c: 'green', o: at(4) }); word(g, 'red: finest detail', 380, 112, { align: 'right', size: 12, c: 'red', o: at(5) });
    },
  },
  22: {
    title: 'Throwing samples away safely', ...pixels,
    beats: [
      { say: 'Samples taken 48,000 times a second, and below, the spectrum. Sampling makes it repeat around every multiple of 48 kHz.' },
      { say: 'Throw away every second sample. The rate is now 24 kHz, so the repeats move in to every multiple of 24.', move: 5 },
      { say: 'Now they overlap. Content above 12 kHz lands on top of content below it, and the two can’t be separated again.' },
      { say: 'The fix has to come first. Before dropping anything, filter out everything above the new half rate, 12 kHz.', move: 4 },
      { say: 'Now the repeats sit side by side, and everything below 12 kHz is exactly as it was. Filtering, then dropping, is called decimation.' },
      { say: 'Keep fewer samples, and choose where to filter. What is the highest safe filter for each?' },
    ],
    controls: [slider('d', 'keep one in', 1, 6, 1, 3), slider('c', 'filter at', 2, 24, 1, 12, (x) => `${x} kHz`)],
    draw(g, at, v) {
      const end = at(5), D = mix(mix(1, 2, at(1)), v.d, end), whole = end > 0.5 ? v.d : at(1) > 0.5 ? 2 : 1, cut = mix(mix(24, 12, at(3)), v.c, end), gap = 48 / D, S = (f) => (abs(f) <= cut ? max(0, 1 - abs(f) / 22) : 0), reach = min(22, cut), over = reach > gap / 2 + 0.01, sig = (n) => (cut > 2.37 ? 0.6 : 0) * sin(0.31 * n) + (cut > 6.34 ? 0.4 : 0) * sin(0.83 * n + 1), kMax = ceil(75 / gap);
      g.panel([20, 26, 360, 74], [-0.7, 36.7, -1.15, 1.15], () => { floorLine(g, -0.7, 36.7); range(37, (n) => { const keep = n % whole === 0, o = keep ? 1 : 1 - 0.85 * (end > 0.5 ? 1 : at(1)); g.line([[n, 0], [n, sig(n) * at(0)]], { c: 'blue', w: 2, o: 0.6 * o }); g.dot([n, sig(n) * at(0)], { c: 'blue', r: 3.5, o }); }); });
      g.panel([20, 142, 360, 100], [-27, 53, 0, 1.25], () => { const show = during(at(0), 0.4, 1); g.line([[-27, 0.008], [53, 0.008]], { c: 'soft', w: 1.5 }); for (let k = -kMax; k <= kMax; k++) { const c0 = k * gap, pts = [[c0 - reach, 0], [c0 - reach, S(reach)], [c0, 1], [c0 + reach, S(reach)], [c0 + reach, 0]]; g.poly(pts, { c: k ? 'pink' : 'yellow', w: 2, fill: 0.2, o: show }); if (over) { const a = c0 + gap - reach, b = c0 + reach, p = range(21, (i) => { const f = a + ((b - a) * i) / 20; return [f, min(S(f - c0), S(f - c0 - gap))]; }); g.poly([[a, 0], ...p, [b, 0]], { c: 'red', w: 0, fill: 0.7, o: max(at(2) * (1 - at(3)), end) }); } } g.line([[gap / 2, 0], [gap / 2, 1.25]], { c: 'ink', w: 1.5, dash: true, o: at(1) }); if (at(4)) g.plot((f) => 1.12, -reach, reach, { c: 'green', w: 3, upto: at(4), o: over ? 0 : 1 }); });
      const px = (f) => 20 + ((f + 27) * 360) / 80; word(g, 'samples', 20, 14, { c: 'blue' }); word(g, `${n1(48 / whole).replace('.0', '')} kHz`, 380, 14, { align: 'right', c: 'blue' }); word(g, 'spectrum', 20, 116, { c: 'yellow' }); word(g, 'repeats in pink', 380, 116, { align: 'right', c: 'pink' }); word(g, '0', px(0), 254, { align: 'center', size: 12 }); word(g, '48', px(48), 254, { align: 'center', size: 12 }); word(g, 'kHz', 20, 254, { size: 12 }); if (px(gap / 2) > px(0) + 18) word(g, n1(gap / 2).replace('.0', ''), px(gap / 2), 254, { align: 'center', size: 12, c: 'ink', o: at(1) }); if (gap < 40 && gap > 10) word(g, n1(gap).replace('.0', ''), px(gap), 254, { align: 'center', size: 12, c: 'pink', o: at(1) });
      word(g, over ? 'Overlap: false tones are mixed in.' : 'No overlap: what is left is safe.', 200, 280, { align: 'center', c: over ? 'red' : 'green', o: max(at(2), end) });
    },
  },
  23: {
    title: 'Moving a signal along the dial', ...pixels,
    beats: [
      { say: 'A slow message. An aerial for frequencies this low would have to be kilometres long.' },
      { say: 'Multiply it by a fast carrier wave. The message becomes the outline of the wiggles.', move: 4 },
      { say: 'In the spectrum, the message is a small hump around zero.' },
      { say: 'Multiplying by the carrier moves it: one half-size copy goes up to the carrier frequency, and one goes to minus it.', move: 5 },
      { say: 'The receiver multiplies by the carrier again. Each copy splits once more, and two halves meet back at zero.', move: 5 },
      { say: 'Filter away the far copies and the message returns. But this needs the receiver’s carrier in step with the sender’s.' },
      { say: 'Shift the receiver’s carrier and the message fades. A second one a quarter cycle on, Q, catches exactly what I loses.' },
    ],
    controls: [slider('p', 'receiver shift', 0, 180, 5, 30, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), ph = (mix(0, v.p, end) * PI) / 180, m = (t) => 0.62 + 0.38 * sin(TAU * t * 1.5) * cos(TAU * t * 0.5), F = 24, on = at(1), hump = (f, c0, a) => a * max(0, 1 - ((f - c0) / 0.22) ** 2), px = (f) => 200 + f * 72;
      g.panel([20, 26, 360, 84], [0, 2, -1.1, 1.1], () => { floorLine(g, 0, 2); g.plot((t) => m(t) * mix(1, cos(TAU * F * t), on), 0, 2, { c: 'blue', w: 1.6, n: 900, o: on ? 1 : 0 }); g.plot(m, 0, 2, { c: 'yellow', w: 2.5, upto: at(0), o: 1 }); g.plot((t) => -m(t), 0, 2, { c: 'yellow', w: 1.5, dash: true, o: 0.6 * on }); });
      const mv = at(3), back = at(4), lp = at(5); g.panel([20, 132, 360, 66], [-2.5, 2.5, 0, 1.15], () => { const o = at(2); g.line([[-2.5, 0.012], [2.5, 0.012]], { c: 'soft', w: 1.5, o }); const parts = back ? [[-1 - back, 0.25, 1], [-1 + back, 0.25, 0], [1 - back, 0.25, 0], [1 + back, 0.25, 1]] : [[-mv, 0.5, 0], [mv, 0.5, 0]]; const both = (f) => sum(parts.map(([c0, a, far]) => hump(f, c0, a * (far ? 1 - lp : 1) * (back && !far ? mix(1, abs(cos(ph)), end) : 1)))); g.area(both, -2.5, 2.5, { c: 'blue', fill: 0.35, o }); g.plot(both, -2.5, 2.5, { c: 'blue', w: 2.5, n: 500, o }); g.poly([[-0.45, 0], [-0.45, 0.8], [0.45, 0.8], [0.45, 0]], { c: 'green', fill: 0.1, w: 1.5, o: lp }); });
      const I = cos(ph), Q = sin(ph); g.panel([20, 232, 360, 58], [0, 2, -1.05, 1.05], () => { floorLine(g, 0, 2, lp); g.plot(m, 0, 2, { c: 'yellow', w: 1.2, dash: true, o: lp }); g.plot((t) => I * m(t), 0, 2, { c: 'pink', upto: lp }); g.plot((t) => Q * m(t), 0, 2, { c: 'green', o: end }); });
      word(g, on < 0.5 ? 'message' : 'sent signal', 20, 14, { c: on < 0.5 ? 'yellow' : 'blue' }); word(g, '0', px(0), 206, { align: 'center', size: 12, o: at(2) }); word(g, 'carrier', px(1), 206, { align: 'center', size: 12, o: at(2) }); word(g, '−carrier', px(-1), 206, { align: 'center', size: 12, o: at(2) }); word(g, 'spectrum', 20, 122, { o: at(2) }); word(g, end > 0.5 ? `I × ${minus(n2(I))}` : 'received', 20, 222, { c: 'pink', size: 12, o: lp }); word(g, `Q × ${minus(n2(Q))}`, 380, 222, { align: 'right', size: 12, c: 'green', o: end });
    },
  },
  24: {
    title: 'Averages and details', ...pixels,
    beats: [
      { say: 'Eight samples, drawn as steps.' },
      { say: 'Replace each pair by its average. That is a blurrier version with half as many numbers.' },
      { say: 'What was lost? One number per pair: how far the first sample sat above the average. The second sat just as far below.' },
      { say: 'With averages and details together, nothing is lost: 4 and 4 numbers instead of 8.' },
      { say: 'Do it again to the averages, and again. The blocks get wider, and one overall average is left.', move: 5 },
      { say: 'Many details are small where the signal is flat. Set the small ones to zero, rebuild, and the picture hardly changes.', move: 4 },
      { say: 'Raise the threshold. How few numbers can you keep before the shape goes?' },
    ],
    controls: [slider('t', 'drop details below', 0, 4, 0.25, 1.5, n2)],
    draw(g, at, v) {
      const end = at(6), x = [7, 6.5, 6, 6.5, 1, 2, 9, 4], pair = (a, s) => range(a.length / 2, (i) => (a[2 * i] + s * a[2 * i + 1]) / 2), a1 = pair(x, 1), d1 = pair(x, -1), a2 = pair(a1, 1), d2 = pair(a1, -1), a3 = pair(a2, 1), d3 = pair(a2, -1), thr = end > 0.5 ? v.t : at(5) > 0.5 ? 0.6 : 0, cutd = (d, h = thr) => d.map((y) => (abs(y) < h ? 0 : y)), up = (a, d) => a.flatMap((y, i) => [y + d[i], y - d[i]]), back = up(up(up(a3, cutd(d3)), cutd(d2)), cutd(d1)), steps = (a) => a.flatMap((y, i) => [[(i * 8) / a.length, y], [((i + 1) * 8) / a.length, y]]), cut = (at(5) > 0) || end;
      const lev = at(4); g.panel([20, 26, 360, 112], [0, 8, 0, 11], () => { g.line([[0, 0.05], [8, 0.05]], { c: 'soft', w: 1.5 }); g.line(steps(x), { c: 'blue', w: 3, upto: at(0), o: 1 - 0.4 * at(1) }); x.forEach((_, i) => { const y = a1[i >> 1]; g.line([[i + 0.5, y], [i + 0.5, y + (i % 2 ? -1 : 1) * d1[i >> 1] * at(2)]], { c: 'green', w: 4, o: at(2) * (1 - lev) }); }); const fine = steps(a1), mid = steps(a1.map((_, i) => a2[i >> 1])), one = steps(a1.map(() => a3[0])); const now = lev < 0.5 ? fine.map((p, i) => mix(p, mid[i], during(lev, 0, 0.5))) : mid.map((p, i) => mix(p, one[i], during(lev, 0.5, 1))); if (at(1) && !cut) g.line(at(1) < 1 ? steps(x.map((y, i) => mix(y, a1[i >> 1], at(1)))) : now, { c: 'yellow', w: 3 }); if (cut) g.line(steps(end ? up(up(up(a3, cutd(d3, 0.6)), cutd(d2, 0.6)), cutd(d1, 0.6)).map((y, i) => mix(y, up(up(up(a3, cutd(d3, v.t)), cutd(d2, v.t)), cutd(d1, v.t))[i], end)) : back), { c: 'yellow', w: 3, upto: end ? 1 : at(5) }); });
      const rowY = [160, 196, 232], cell = (y, i, n, s, c, o, dead) => { const w = 180 / n; hud(g); g.rect((c === 'green' ? 206 : 16) + i * w + 1.5, y, w - 3, 26, { c: dead ? 'soft' : c, w: 1.5, fill: dead ? 0.04 : 0.18, o }); word(g, dead ? '0' : minus(s), (c === 'green' ? 206 : 16) + (i + 0.5) * w, y + 13, { align: 'center', size: 12, c: dead ? 'soft' : 'ink', o }); }, f = (y) => n2(y).replace(/\.?0+$/, '') || '0';
      [[a1, d1], [a2, d2], [a3, d3]].forEach(([a, d], r) => { const o = r ? during(lev, (r - 1) / 2, r / 2) : 1; a.forEach((y, i) => cell(rowY[r], i, a.length, f(y), 'yellow', (r ? o : at(1)) * (r < 2 ? 1 - 0.55 * during(lev, r / 2, (r + 1) / 2) : 1))); d.forEach((y, i) => cell(rowY[r], i, d.length, f(y), 'green', r ? o : at(2), cut && abs(y) < thr)); });
      const kept = 1 + [...d1, ...d2, ...d3].filter((y) => abs(y) >= thr && y).length, err = max(...x.map((y, i) => abs(y - back[i]))); word(g, 'averages', 20, 150, { c: 'yellow', size: 12, o: at(1) }); word(g, 'details', 380, 150, { align: 'right', c: 'green', size: 12, o: at(2) }); word(g, 'average + detail, average − detail', 200, 14, { align: 'center', c: 'green', o: at(3) * (1 - lev) }); word(g, `${kept} of 8 numbers kept, worst error ${f(err)}`, 200, 280, { align: 'center', c: 'yellow', size: 14, o: at(5) });
    },
  },
  25: {
    title: 'How loud is it right now?', ...pixels,
    beats: [
      { say: 'A tone that swells and fades. You can see its loudness, but which number holds it?' },
      { say: 'Not the signal’s height. At this instant the height is zero, although the sound is loud.' },
      { say: 'Build a partner: the same signal with every wave in it delayed by a quarter cycle. When one is zero, the other is at its peak.' },
      { say: 'Plot the two together, signal across and partner up. They become one arrow, turning as time passes.', move: 5 },
      { say: 'The arrow’s length changes smoothly, with none of the wiggling. That length is the envelope: loudness, moment by moment.', move: 4 },
      { say: 'Its turning speed is the pitch at that moment. The partner comes from the Hilbert transform.', move: 4 },
      { say: 'Move through time. The height jumps about, while the length barely changes from one wiggle to the next.' },
    ],
    controls: [slider('t', 'time', 0, 1, 0.005, 0.62, n2), slider('f', 'cycles', 6, 16, 1, 9)],
    draw(g, at, v) {
      const end = at(6), F = mix(9, v.f, end), A = (t) => 0.6 + 0.38 * cos(TAU * (t - 0.4)), t0 = 3.25 / 9, T = mix(at(3) && at(3) < 1 ? mix(t0, 0.75, at(3)) : at(3) ? mix(mix(0.75, 0.15, at(4)), 0.5, at(5)) : t0, v.t, end), re = (t) => A(t) * cos(TAU * F * t), im = (t) => A(t) * sin(TAU * F * t), p = [re(T), im(T)], o = during(at(3), 0, 0.2);
      g.panel([20, 26, 360, 104], [0, 1, -1.08, 1.08], () => { floorLine(g, 0, 1); g.plot(re, 0, 1, { c: 'blue', w: 2.5, n: 500, upto: at(0) }); g.plot(im, 0, 1, { c: 'green', w: 2, n: 500, upto: at(2), o: 0.8 }); g.plot(A, 0, 1, { c: 'yellow', upto: at(4) }); g.plot((t) => -A(t), 0, 1, { c: 'yellow', w: 1.2, dash: true, o: 0.7 * at(5) }); g.line([[T, -1.08], [T, 1.08]], { c: 'ink', w: 1.2, dash: true, o: at(1) }); g.dot([T, re(T)], { c: 'blue', r: 5, o: at(1) }); g.dot([T, im(T)], { c: 'green', r: 5, o: at(2) }); g.dot([T, A(T)], { c: 'yellow', r: 5, o: at(4) }); });
      g.panel([30, 142, 146, 146], [-1.08, 1.08, -1.08, 1.08], () => { g.line([[-1.08, 0], [1.08, 0]], { c: 'faint', w: 1.5, o }); g.line([[0, -1.08], [0, 1.08]], { c: 'faint', w: 1.5, o }); g.line(range(90, (i) => { const t = T - (0.22 * (89 - i)) / 89; return [re(t), im(t)]; }), { c: 'soft', w: 1.5, o: 0.7 * o }); g.line([[0, 0], [p[0], 0]], { c: 'blue', w: 3, o }); g.line([[p[0], 0], p], { c: 'green', w: 3, o }); g.circle([0, 0], 0.24, { from: 0, to: (mod(TAU * F * T, TAU) * 180) / PI, c: 'pink', w: 2.5, o: at(5) }); g.arrow([0, 0], p, { c: 'yellow', w: 4, o }); });
      word(g, 'signal', 20, 14, { c: 'blue' }); word(g, 'partner', 72, 14, { c: 'green', o: at(2) }); word(g, `height ${minus(n2(re(T)))}`, 206, 160, { c: 'blue', o: at(1) }); word(g, `partner ${minus(n2(im(T)))}`, 206, 184, { c: 'green', o: at(2) }); word(g, `length ${n2(hypot(...p))}`, 206, 212, { c: 'yellow', size: 17, o: at(4) }); word(g, `turning ${n0(F)} times a second`, 206, 240, { c: 'pink', o: at(5) }); eq(g, '\\text{length} = \\sqrt{x^2 + \\hat{x}^2}', 206, 268, { o: at(5) });
    },
  },
  27: {
    title: 'Brightness as a balance point', ...pixels,
    beats: [
      { say: 'A mellow sound: one deep note with its overtones. Each bar is how strong one frequency is.' },
      { say: 'Bright and dull are words. To get a number, set the bars on a beam and prop it somewhere. Here it tips.' },
      { say: 'Slide the prop until the beam is level. That balance point is the spectral centroid.', move: 5 },
      { say: 'Now play the same note more brightly. The bars stay where they are, but weight moves up, and the balance point follows.', move: 5 },
      { say: 'To compute it, weight each frequency by its bar’s height, add up, and divide by the total height.' },
      { say: 'One number can’t say everything. This hollow sound is quite different, yet it balances at the same place.', move: 4 },
      { say: 'Set the brightness and add some hiss. Which moves the balance point more?' },
    ],
    controls: [slider('b', 'brightness', 0.3, 0.95, 0.01, 0.6, n2), slider('h', 'hiss', 0, 0.3, 0.01, 0.05, n2)],
    draw(g, at, v) {
      const end = at(6), K = 16, F = 200, tone = (r, h = 0) => range(K, (i) => r ** i + h), cen = (a) => sum(a.map((y, i) => y * F * (i + 1))) / sum(a), bright = tone(0.82), want = cen(bright), low = range(K, (i) => (i < 2 ? 1 : 0)), high = range(K, (i) => (i > 11 && i < 14 ? 1 : 0)), share = (want - cen(high)) / (cen(low) - cen(high)), hollow = low.map((y, i) => (y * share + high[i] * (1 - share)) * 1.25), a = mix(mix(mix(tone(0.55), bright, at(3)), hollow, at(5)), tone(v.b, v.h), end), c = cen(a), prop = at(2) ? mix(1500, c, at(2)) : 1500, lean = clamp((c - prop) / 1100, -1, 1) * at(1) * 0.12, px = (f) => 30 + (f * 340) / 3400, y0 = 186, P = [px(prop), y0], rot = ([x, y]) => [P[0] + (x - P[0]) * cos(lean) - (y - P[1]) * sin(lean), P[1] + (x - P[0]) * sin(lean) + (y - P[1]) * cos(lean)];
      hud(g); g.line([rot([px(60), y0]), rot([px(3340), y0])], { c: 'soft', w: 4 }); a.forEach((y, i) => { const x = px(F * (i + 1)), h = 120 * y * during(at(0), i / 30, i / 30 + 0.4), w = 8; if (h > 0.4) g.poly([[x - w, y0 - 2], [x + w, y0 - 2], [x + w, y0 - 2 - h], [x - w, y0 - 2 - h]].map(rot), { c: 'blue', w: 0, fill: 0.85 }); }); g.poly([[P[0], P[1] + 3], [P[0] - 13, P[1] + 28], [P[0] + 13, P[1] + 28]], { c: 'yellow', w: 2, fill: 0.5, o: at(1) });
      word(g, '200 Hz', px(200), 232, { align: 'center', size: 12, o: prop > 700 ? 1 : 0 }); word(g, '3,200 Hz', px(3200), 232, { align: 'center', size: 12 }); word(g, at(2) < 1 ? '' : `${big(c)} Hz`, P[0], 232, { align: 'center', c: 'yellow', o: at(2) }); word(g, 'same balance point, different sound', 200, 18, { align: 'center', c: 'yellow', o: at(5) * (1 - end) });
      eq(g, `\\text{centroid} = \\frac{\\sum f_k A_k}{\\sum A_k} = ${n0(c)}\\text{ Hz}`, 200, 268, { align: 'center', o: at(4) });
    },
  },
  28: {
    title: 'How one echo shapes every pitch', ...pixels,
    beats: [
      { say: 'A 1000 Hz tone, blue, and an echo of it 1 millisecond later, pink. That is exactly one cycle, so they line up and add.' },
      { say: 'Halve the pitch. One millisecond is now half a cycle, so the echo is upside down and cancels the tone.', move: 4 },
      { say: 'Sweep through every pitch with the echo fixed. It is loud, silent, loud, silent, all the way up.', move: 7 },
      { say: 'This is a comb filter. The teeth are 1000 Hz apart, because that is one more whole cycle in each millisecond.' },
      { say: 'Shorten the echo and the teeth spread out. Fewer cycles fit into less time.', move: 4 },
      { say: 'Let the delay drift slowly back and forth and the gaps sweep through the sound. That is the whoosh of a flanger.', move: 6 },
      { say: 'Set the delay and the strength of the echo. Which one moves the gaps, and which one fills them in?' },
    ],
    controls: [slider('d', 'delay in ms', 0.3, 3, 0.1, 1.4, n1), slider('s', 'echo strength', 0, 1, 0.05, 0.8, n2)],
    draw(g, at, v) {
      const end = at(6), d = mix(mix(1, 0.5, at(4)) * (1 + 0.45 * sin(TAU * at(5))), v.d, end), s = mix(1, v.s, end), f = at(2) && at(2) < 1 ? 4 * at(2) : at(2) ? mix(4, 1.5, at(3)) : mix(1, 0.5, at(1)), gain = (q) => hypot(1 + s * cos(TAU * q * d), s * sin(TAU * q * d)), wave = (t) => sin(TAU * f * t), tEnd = 4;
      g.panel([20, 26, 360, 54], [0, tEnd, -1.15, 1.15], () => { floorLine(g, 0, tEnd); g.plot(wave, 0, tEnd, { c: 'blue', w: 2.5, n: 400, upto: at(0) }); g.plot((t) => s * wave(t - d), 0, tEnd, { c: 'pink', w: 2.5, n: 400, upto: at(0), o: 0.9 }); });
      g.panel([20, 98, 360, 62], [0, tEnd, -2.15, 2.15], () => { floorLine(g, 0, tEnd); g.plot((t) => wave(t) + s * wave(t - d), 0, tEnd, { c: 'yellow', w: 2.5, n: 400, upto: during(at(0), 0.4, 1) }); });
      const o = at(2); g.panel([44, 190, 336, 74], [0, 4, 0, 2.15], () => { g.line([[0, 0.02], [4, 0.02]], { c: 'soft', w: 1.5, o }); g.plot(gain, 0, 4, { c: 'yellow', upto: o, n: 400 }); g.dot([f, gain(f)], { c: 'ink', r: 5, o }); if (at(3)) range(12, (k) => { const q = (k + 0.5) / d; if (q < 4) g.line([[q, 0], [q, 2.15]], { c: 'red', w: 1.5, dash: true, o: at(3) }); }); });
      word(g, `tone ${big(f * 1000)} Hz`, 20, 14, { c: 'blue' }); word(g, `echo after ${n2(d)} ms`, 380, 14, { align: 'right', c: 'pink' }); word(g, 'together', 20, 90, { c: 'yellow', size: 12, o: at(0) }); word(g, `${n2(gain(f))} times as strong`, 380, 90, { align: 'right', size: 12, c: 'yellow', o: at(0) }); word(g, '2', 36, 195, { align: 'right', size: 12, o }); word(g, '0', 36, 263, { align: 'right', size: 12, o }); word(g, '4,000 Hz', 380, 277, { align: 'right', size: 12, o }); word(g, 'strength at each pitch', 44, 176, { size: 12, c: 'yellow', o }); word(g, `first gap ${big(500 / d)} Hz`, 380, 176, { align: 'right', size: 12, c: 'red', o: at(3) }); word(g, `gaps every ${big(1000 / d)} Hz`, 44, 277, { size: 12, c: 'red', o: at(3) });
    },
  },
  29: {
    title: 'Why no piano is perfectly in tune', ...pixels,
    beats: [
      { say: 'Wrap pitch round a circle, so that one full turn is an octave: a doubling of frequency.' },
      { say: 'The purest interval after the octave is the fifth, a ratio of 3 to 2. On the circle it is a little over half a turn.' },
      { say: 'Stack fifth upon fifth. Each new note falls in a new place.', move: 8 },
      { say: 'After 12 fifths and 7 turns we are nearly home, but not quite. The gap is about a quarter of a half step.' },
      { say: 'It can never close: a power of 3 is odd and a power of 2 is even, so $(3/2)^{12}$ can’t equal $2^7$. It is 1.4% too high.' },
      { say: 'So make every fifth narrower by a fiftieth of a half step. Nobody minds, and the circle closes. This is equal temperament.', move: 5 },
      { say: 'Change the size of the fifth and the number of steps. Can you close the circle with something other than 12?' },
    ],
    controls: [slider('c', 'fifth, in cents', 685, 720, 0.1, 702, n1), slider('n', 'fifths stacked', 1, 31, 1, 12)],
    draw(g, at, v) {
      const end = at(6), pure = 1200 * log2(1.5), size = mix(mix(pure, 700, at(5)), v.c, end), n = mix(at(1) + 11 * at(2), v.n, end), whole = floor(n + 1e-6), pos = (k, r = 1) => { const a = PI / 2 - (TAU * k * size) / 1200; return [r * cos(a), r * sin(a)]; }, miss = mod(whole * size + 600, 1200) - 600, near = whole >= 5 ? 1 : 0;
      g.panel([14, 18, 264, 264], [-1.2, 1.2, -1.2, 1.2], () => { g.circle([0, 0], 1, { c: 'soft', w: 2, to: 360 * at(0) }); range(12, (i) => { const a = PI / 2 - (TAU * i) / 12; g.line([[0.95 * cos(a), 0.95 * sin(a)], [1.05 * cos(a), 1.05 * sin(a)]], { c: 'soft', w: 1.5, o: at(5) * (1 - 0.6 * end) }); }); const pts = range(whole + 1, (k) => pos(k)); pts.slice(1).forEach((p, k) => g.line([pts[k], p], { c: 'blue', w: 1.5, o: k === whole - 1 ? 0.9 : 0.4 })); if (n > whole + 1e-6) g.line([pts[whole], mix(pts[whole], pos(whole + 1), n - whole)], { c: 'blue', w: 2.5 }); pts.forEach((p, k) => g.dot(p, { c: k ? 'blue' : 'yellow', r: k ? 5 : 8, o: k ? 1 : at(0) })); if (whole > 0) g.dot(pts[whole], { c: 'pink', r: 6, o: 1 }); if (abs(miss) > 0.5) g.circle([0, 0], 1.12, { c: 'red', w: 5, from: 90 - (miss * 360) / 1200, to: 90, o: max(at(3), end) * near }); });
      word(g, 'start', 290, 40, { c: 'yellow' }); word(g, `${whole} fifth${whole === 1 ? '' : 's'}`, 290, 74, { c: 'pink', o: at(1) }); word(g, `${n2((whole * size) / 1200)} turns`, 290, 98, { o: at(1) }); word(g, 'one fifth', 290, 136, { c: 'blue', o: at(1) }); word(g, `${n1(size)} cents`, 290, 158, { c: 'blue', o: at(1) }); word(g, 'gap', 290, 196, { c: 'red', o: max(at(3), end) }); word(g, `${minus(n1(miss))} cents`, 290, 218, { c: abs(miss) < 2 ? 'green' : 'red', o: max(at(3), end) }); word(g, '100 cents =', 290, 254, { size: 12, o: at(1) * (1 - at(4) + at(5)) }); word(g, 'a half step', 290, 270, { size: 12, o: at(1) * (1 - at(4) + at(5)) }); eq(g, '1.5^{12} \\approx 129.7', 290, 252, { size: 14, o: at(4) * (1 - at(5)) }); eq(g, '2^7 = 128', 290, 276, { size: 14, o: at(4) * (1 - at(5)) });
    },
  },
  30: {
    title: 'Why striped shirts shimmer', ...pixels,
    beats: [
      { say: 'A striped shirt, as it really is.' },
      { say: 'A camera has a grid of pixels. Each one records the brightness at its own spot, and nothing in between.', move: 4 },
      { say: 'Step back, and the stripes crowd together. While each one still covers several pixels, the photo is right.' },
      { say: 'Go further. Once a stripe is nearly as narrow as a pixel, the photo shows broad bands that aren’t on the shirt.', move: 6 },
      { say: 'It is aliasing, in space instead of time: 0.9 stripes per pixel and 0.1 stripes per pixel give the same readings.' },
      { say: 'The cure is the same too. Blur before sampling, so that stripes too fine for the grid become plain grey.', move: 4 },
      { say: 'Change the spacing and the angle. A small turn can swing the false bands right round.' },
    ],
    controls: [slider('f', 'stripes per pixel', 0.05, 1.2, 0.01, 0.95, n2), slider('a', 'angle', 0, 45, 1, 6, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), N = 22, f = mix(mix(mix(0.09, 0.22, at(2)), 0.9, at(3)), v.f, end), a = (mix(0, v.a, end) * PI) / 180, fx = f * cos(a), fy = f * sin(a), sinc = (x) => (abs(x) < 1e-6 ? 1 : sin(PI * x) / (PI * x)), blur = mix(1, abs(sinc(fx) * sinc(fy)) ** 1.5, at(5) * (1 - end)), seen = hypot(fx - round(fx), fy - round(fy));
      const stripes = (o, dots) => { const L = 40; g.rect(-1, -1, N + 2, N + 2, { c: 'faint', w: 0, fill: 0.3, o }); for (let k = -ceil(f * 32); k <= ceil(f * 32); k++) { const d = k / f, p = [d * cos(a), d * sin(a)]; g.line([[p[0] + L * sin(a), p[1] - L * cos(a)], [p[0] - L * sin(a), p[1] + L * cos(a)]], { c: 'blue', w: (0.5 / f) * (170 / N), o }); } if (dots) range(N * N, (i) => g.dot([(i % N) + 0.5, floor(i / N) + 0.5], { c: 'yellow', r: 1.3, o: dots })); };
      g.panel([18, 40, 170, 170], [0, N, 0, N], () => stripes(at(0), at(1))); g.panel([212, 40, 170, 170], [0, N, 0, N], () => { range(N * N, (i) => { const x = i % N, y = floor(i / N), show = clamp(at(1) * (N + 6) - y); const b = 0.5 + 0.5 * blur * cos(TAU * (fx * (x + 0.5) + fy * (y + 0.5))); g.rect(x, y, 1.03, 1.03, { c: 'blue', w: 0, fill: 0.06 + 0.9 * b, o: show }); }); });
      word(g, 'the shirt', 103, 26, { align: 'center' }); word(g, 'the photo', 297, 26, { align: 'center', o: at(1) }); word(g, `true: ${n2(f)} stripes per pixel`, 103, 230, { align: 'center', c: 'blue', o: at(1) }); word(g, `photo shows: ${n2(seen)}`, 297, 230, { align: 'center', c: abs(seen - f) < 0.005 ? 'green' : 'red', o: at(2) * (1 - at(5) + end) }); word(g, 'grey: nothing false', 297, 230, { align: 'center', c: 'green', o: at(5) * (1 - end) * (at(5) > 0.6 ? 1 : 0) }); word(g, 'Anything above 0.5 across or up comes out false.', 200, 266, { align: 'center', o: at(4) });
    },
  },
  31: {
    title: 'A picture made of stripes', ...pixels,
    beats: [
      { say: 'Stripes on the left. On the right, the same thing as a point: how many cycles across, and how many up.' },
      { say: 'Finer stripes put the point further from the centre.', move: 4 },
      { say: 'Turn the stripes and the point turns with them. Every point has a twin opposite, which looks the same.', move: 4 },
      { say: 'Add a second set of stripes, and there is a second pair of points. Adding pictures adds their maps.' },
      { say: 'Any picture is a sum like this. Here are two boxes. Most of the strength sits near the centre, in the broad, slow stripes.' },
      { say: 'Keep only the points near the centre. The broad shapes survive, but the edges go soft: a blur.', move: 5 },
      { say: 'Choose how much of the centre to keep, or keep only the outside. What do the fine stripes hold?' },
    ],
    controls: [slider('k', 'keep out to', 0, 12, 1, 4), slider('m', 'keep the outside', 0, 1, 1, 1, (x) => (x ? 'yes' : 'no'))],
    draw(g, at, v) {
      const end = at(6), N = 25, h = 12, r = mix(2, 5, at(1)), th = (mix(0, 55, at(2)) * PI) / 180, p1 = [r * cos(th), r * sin(th)], p2 = [-1, 3], pic = at(4), box = (a, b) => range(N, (n) => (n >= a && n <= b ? 1 : 0)), parts = [[box(3, 13), box(9, 20), 0.9], [box(15, 21), box(4, 12), 0.6]], K = end ? (at(6) < 1 ? round(mix(3, v.k, end)) : v.k) : at(5) ? round(mix(12, 3, at(5))) : 12, outer = v.m * end, inside = outer < 0.5, co = (b) => range(h + 1, (k) => dft(b, k)), smooth = (b, c) => range(N, (n) => { let s = c[0][0]; for (let k = 1; k <= min(K, h); k++) s += 2 * (c[k][0] * cos((TAU * k * n) / N) - c[k][1] * sin((TAU * k * n) / N)); return s / N; });
      const cs = parts.map(([a, b]) => [co(a), co(b)]), low = parts.map(([a, b], i) => [smooth(a, cs[i][0]), smooth(b, cs[i][1])]), value = (x, y) => { const X = x - h, Y = y - h, s = 0.5 + 0.25 * (1 + (1 - at(3))) * cos((TAU * (p1[0] * X + p1[1] * Y)) / N) + 0.25 * at(3) * cos((TAU * (p2[0] * X + p2[1] * Y)) / N); if (!pic) return s; const lo = sum(low.map(([a, b], i) => a[x] * b[y] * parts[i][2])), full = sum(parts.map(([a, b, w]) => a[x] * b[y] * w)); return mix(s, mix(lo, 0.12 + 1.1 * abs(full - lo), outer), pic); };
      g.panel([18, 40, 175, 175], [0, N, 0, N], () => range(N * N, (i) => { const x = i % N, y = floor(i / N); g.rect(x, y, 1.04, 1.04, { c: 'blue', w: 0, fill: clamp(0.04 + 0.92 * value(x, y)), o: at(0) }); }));
      const c = (k, j) => { const g0 = (z, q) => (q >= 0 ? z[q] : [z[-q][0], -z[-q][1]]); let a = 0, b = 0; parts.forEach(([, , w], i) => { const [p, q] = g0(cs[i][0], k), [s, t] = g0(cs[i][1], j); a += w * (p * s - q * t); b += w * (p * t + q * s); }); return hypot(a, b); };
      g.panel([207, 40, 175, 175], [-12.5, 12.5, -12.5, 12.5], () => { g.rect(-12.4, -12.4, 24.8, 24.8, { c: 'soft', w: 1, fill: 0.02 }); g.line([[-12.5, 0], [12.5, 0]], { c: 'faint', w: 1.2 }); g.line([[0, -12.5], [0, 12.5]], { c: 'faint', w: 1.2 }); const o = at(0) * (1 - pic); for (const s of [1, -1]) { g.dot([s * p1[0], s * p1[1]], { c: 'yellow', r: 7, o: o * (s > 0 ? 1 : max(0.35, at(2))) }); g.dot([s * p2[0], s * p2[1]], { c: 'pink', r: 7, o: o * at(3) }); } if (pic) range(N * N, (i) => { const k = (i % N) - h, j = floor(i / N) - h, m = Math.log(1 + c(k, j)) / Math.log(1 + c(0, 0)), into = max(abs(k), abs(j)) <= K; if (m > 0.04) g.rect(k - 0.5, j - 0.5, 1.03, 1.03, { c: 'yellow', w: 0, fill: m, o: pic * mix(0.13, 1, into ? 1 - outer : outer) }); }); const b = K + 0.5; g.poly([[-b, -b], [b, -b], [b, b], [-b, b]], { c: 'pink', w: 2, fill: 0, o: at(5) }); });
      word(g, 'the picture', 105, 26, { align: 'center' }); word(g, 'its map', 294, 26, { align: 'center', c: 'yellow' }); word(g, 'cycles across', 294, 230, { align: 'center', size: 12 }); word(g, `${n1(abs(p1[0]))} cycles across, ${n1(abs(p1[1]))} up`, 105, 230, { align: 'center', size: 12, o: 1 - pic }); word(g, inside ? `kept: up to ${K} cycles` : `kept: more than ${K} cycles`, 200, 264, { align: 'center', c: 'pink', o: at(5) });
    },
  },
  32: {
    title: 'Finding edges with nine numbers', ...pixels,
    beats: [
      { say: 'To a computer, a picture is a grid of numbers. This one is a bright shape, 9, on a dark ground, 1.' },
      { say: 'Lay a small grid over it, three by three: minus one on the left, zero in the middle, plus one on the right.' },
      { say: 'Multiply each pair and add up. On flat ground, the pluses and minuses cancel, and the answer is 0.' },
      { say: 'Slide it onto the side of the shape. Now the right column sees 9s and the left column sees 1s, and the answer is large.' },
      { say: 'Do this at every position. The flat parts vanish, and only the upright sides light up.', move: 8 },
      { say: 'The sign says which way: green where it gets brighter to the right, red where it gets darker.' },
      { say: 'Move the grid, or turn it on its side. Which edges can each version see?' },
    ],
    controls: [slider('x', 'across', 1, 7, 1, 5), slider('y', 'down', 1, 7, 1, 3), slider('t', 'turned', 0, 1, 1, 1, (x) => (x ? 'yes' : 'no'))],
    draw(g, at, v) {
      const end = at(6), S = 19, shape = (x, y) => (x >= 3 && x <= 6 && y >= 2 && y <= 6 ? 9 : 1), turned = end > 0.5 && v.t, ker = (i, j) => (turned ? j : i), out = (x, y) => { let s = 0; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) s += ker(i, j) * shape(x + i, y + j); return s; }, sweep = at(4), step = floor(sweep * 48.999), pos = end ? mix([7, 7], [v.x, v.y], end) : sweep ? [1 + (step % 7), 1 + floor(step / 7)] : at(3) ? mix([1, 1], [3, 4], at(3)) : [1, 1], [px, py] = pos.map(round), x0 = 18, y0 = 36, x1 = 212;
      hud(g); range(81, (i) => { const x = i % 9, y = floor(i / 9), b = shape(x, y); g.rect(x0 + x * S, y0 + y * S, S - 1, S - 1, { c: 'blue', w: 0, fill: b > 1 ? 0.75 : 0.14, o: during(at(0), i / 160, i / 160 + 0.5) }); if (!(at(1) && abs(x - px) <= 1 && abs(y - py) <= 1)) word(g, b, x0 + (x + 0.5) * S - 0.5, y0 + (y + 0.5) * S, { align: 'center', size: 11, c: 'ink', o: 0.75 * at(0) }); });
      g.rect(x0 + (pos[0] - 1) * S, y0 + (pos[1] - 1) * S, 3 * S - 1, 3 * S - 1, { c: 'yellow', w: 2.5, fill: 0.12, o: at(1) }); range(9, (k) => { const i = (k % 3) - 1, j = floor(k / 3) - 1, w = ker(i, j); word(g, w > 0 ? '+1' : w < 0 ? '−1' : '0', x0 + (pos[0] + i + 0.5) * S - 0.5, y0 + (pos[1] + j + 0.5) * S, { align: 'center', size: 11, bold: true, c: 'yellow', o: at(1) }); });
      range(81, (i) => { const x = i % 9, y = floor(i / 9), inn = x > 0 && x < 8 && y > 0 && y < 8; hud(g); g.rect(x1 + x * S, y0 + y * S, S - 1, S - 1, { c: 'soft', w: 0, fill: 0.1, o: at(2) }); if (!inn) return; const k = (y - 1) * 7 + x - 1, r = out(x, y), here = x === px && y === py, seen = end ? 1 : sweep ? (k <= step ? 1 : 0) : here ? at(2) : 0; const c = at(5) > 0.5 || end ? (r > 0 ? 'green' : 'red') : 'ink'; g.rect(x1 + x * S, y0 + y * S, S - 1, S - 1, { c, w: 0, fill: (0.9 * abs(r)) / 24, o: seen * (at(5) && at(5) < 1 ? abs(2 * at(5) - 1) : 1) }); if (here) g.rect(x1 + x * S, y0 + y * S, S - 1, S - 1, { c: 'yellow', w: 2.5, fill: 0.02, o: at(2) }); });
      const lo = [], hi = []; for (let k = -1; k <= 1; k++) { lo.push(turned ? shape(px + k, py - 1) : shape(px - 1, py + k)); hi.push(turned ? shape(px + k, py + 1) : shape(px + 1, py + k)); } word(g, 'picture', x0, 22, { c: 'blue' }); word(g, 'answers', x1, 22, { o: at(2) }); word(g, `(${hi.join(' + ')}) − (${lo.join(' + ')}) = ${minus(out(px, py))}`, 200, 232, { align: 'center', size: 15, c: 'yellow', o: at(2) }); word(g, turned ? 'green: brighter below' : 'green: brighter to the right', x0, 264, { c: 'green', size: 12, o: at(5) }); word(g, turned ? 'red: darker below' : 'red: darker to the right', x1, 264, { c: 'red', size: 12, o: at(5) });
    },
  },
  33: {
    title: 'How a photo is made small', ...pixels,
    beats: [
      { say: 'Eight neighbouring pixels from a photo of a sky. Bar height is brightness.' },
      { say: 'Here are eight standard patterns, from flat to fast. Any eight pixels are some mixture of these.' },
      { say: 'Add them in one at a time, each in the right amount. After eight, the match is exact.', move: 7 },
      { say: 'Look at the amounts, ignoring the sign. In a smooth patch the first few do nearly all the work.' },
      { say: 'So throw the small ones away, and store only three numbers. The rebuilt pixels are hard to tell from the originals.', move: 4 },
      { say: 'The trick depends on smoothness. Across a rough patch, the work is spread out, and dropping any of it shows.', move: 4 },
      { say: 'Choose how many to keep and how rough the patch is. When does the error become large?' },
    ],
    controls: [slider('k', 'amounts kept', 1, 8, 1, 4), slider('r', 'roughness', 0, 1, 0.05, 0.4, n2)],
    draw(g, at, v) {
      const end = at(6), rough = end ? mix(1, v.r, end) : at(5), x = range(8, (n) => mix([52, 55, 61, 66, 70, 74, 75, 74][n], [70, 28, 84, 40, 22, 90, 48, 66][n], rough)), basis = (k, n) => (k ? 0.5 : sqrt(1 / 8)) * cos((PI * (2 * n + 1) * k) / 16), X = range(8, (k) => sum(x.map((y, n) => y * basis(k, n)))), rank = range(8).sort((a, b) => abs(X[b]) - abs(X[a])), keep = end > 0.5 ? v.k : 3, dropped = end ? 1 : at(4), wt = range(8, (k) => (dropped ? (rank.indexOf(k) < keep ? 1 : 1 - dropped) : at(2) < 1 ? clamp(at(2) * 8 - k) : 1)), y = range(8, (n) => sum(X.map((c, k) => c * wt[k] * basis(k, n)))), err = max(...x.map((q, n) => abs(q - y[n])));
      g.panel([20, 30, 360, 96], [0, 8, 0, 100], () => { g.line([[0, 0.6], [8, 0.6]], { c: 'soft', w: 1.5 }); g.bars(x.map((q, i) => q * during(at(0), i / 14, i / 14 + 0.45)), { c: 'blue', gap: 0.16, fill: 0.5 }); y.forEach((q, n) => g.line([[n + 0.06, q], [n + 0.94, q]], { c: 'yellow', w: 4, o: min(1, at(2) * 6) })); });
      range(8, (k) => { const o = during(at(1), k / 12, k / 12 + 0.4), dead = wt[k] < 0.5 && at(2) === 1, w = 38; g.panel([20 + k * 45.6, 146, w, 40], [-0.5, 7.5, -0.56, 0.56], () => { g.line([[-0.5, 0], [7.5, 0]], { c: 'soft', w: 1, o: 0.6 * o }); range(8, (n) => g.rect(n - 0.4, 0, 0.8, basis(k, n), { c: dead ? 'soft' : 'pink', w: 0, fill: 0.85, o: o * (dead ? 0.35 : 1) })); }); });
      const s = at(3); hud(g); range(8, (k) => { const hgt = max(1, (Math.log(1 + abs(X[k])) / Math.log(220)) * 48) * during(s, k / 14, k / 14 + 0.4), dead = wt[k] < 0.5, cx = 39 + k * 45.6; g.rect(cx - 13, 256 - hgt, 26, hgt, { c: dead ? 'soft' : 'pink', w: 0, fill: dead ? 0.35 : 0.85, o: s }); word(g, n0(abs(X[k])), cx, 268, { align: 'center', size: 12, c: dead ? 'soft' : 'ink', o: s }); });
      word(g, 'pixels', 20, 18, { c: 'blue' }); word(g, 'rebuilt', 72, 18, { c: 'yellow', o: min(1, at(2) * 6) }); word(g, `worst error ${n0(err)}`, 380, 18, { align: 'right', c: 'yellow', o: at(4) }); word(g, 'amount of each (bars on a squeezed scale)', 20, 287, { size: 12, c: 'pink', o: s });
    },
  },
  34: {
    title: 'What an accelerometer feels', ...pixels,
    beats: [
      { say: 'Inside an accelerometer is, in effect, a ball held on springs in a box.' },
      { say: 'At rest on a table, the ball sags, and the springs push it back up. That push is what is reported: 1 g, upwards.' },
      { say: 'Drop the box. Ball and box fall together, the springs relax, and the reading is zero, though it is accelerating.', move: 4 },
      { say: 'Push the box to the right. The ball lags to the left, and a sideways push joins the upward one.' },
      { say: 'Now hold it still but tilted. The 1 g upwards is shared between the box’s two directions, and the shares reveal the tilt.' },
      { say: 'A level box pushed sideways gives the same shares. Only the total differs: 1.15 g instead of 1. This is why tilt goes wrong in motion.' },
      { say: 'Set the tilt and the push. Can you make a tilted box claim to be level?' },
    ],
    controls: [slider('t', 'tilt', -45, 45, 1, 20, (x) => `${minus(x)}°`), slider('a', 'push, in g', -1, 1, 0.05, 0.2, (x) => minus(n2(x)))],
    draw(g, at, v) {
      const end = at(6), fall = at(2) * (1 - at(3)), tilt = (mix(30 * at(4) * (1 - at(5)), v.t, end) * PI) / 180, push = mix(mix(0.8 * at(3) * (1 - at(4)), tan30, at(5)), v.a, end), up = at(1) * (1 - fall), F = [push, up], ex = [cos(tilt), sin(tilt)], ey = [-sin(tilt), cos(tilt)], fx = F[0] * ex[0] + F[1] * ex[1], fy = F[0] * ey[0] + F[1] * ey[1], total = hypot(...F);
      g.panel([10, 20, 230, 262], [-1.9, 1.9, -2.3, 2.03], () => { const cy = at(2) ? mix(0, -1.05 * during(at(2), 0.15, 1), 1 - at(3)) : 0, C = [0, cy], pt = (x, y) => [C[0] + x * ex[0] + y * ey[0], C[1] + x * ex[1] + y * ey[1]], ball = [-0.42 * fx, -0.42 * fy], b = 0.95; g.line([[-1.9, -1.62], [1.9, -1.62]], { c: 'soft', w: 2, o: at(1) * (1 - at(2)) }); if (!fall && at(1) && !at(2)) g.rect(-0.3, -1.62, 0.6, 0.62, { c: 'soft', w: 1.5, fill: 0.1, o: at(1) });
        g.poly([pt(-b, -b), pt(b, -b), pt(b, b), pt(-b, b)], { c: 'blue', w: 3, fill: 0.06, o: at(0) }); for (const [x, y] of [[-b, 0], [b, 0], [0, -b], [0, b]]) { const zig = range(13, (i) => { const t = i / 12, w = i && i < 12 ? (i % 2 ? 0.07 : -0.07) : 0, L = hypot(ball[0] - x, ball[1] - y), n = [-(ball[1] - y) / L, (ball[0] - x) / L]; return pt(mix(x, ball[0], t) + w * n[0], mix(y, ball[1], t) + w * n[1]); }); g.line(zig, { c: 'soft', w: 1.5, o: at(0) }); }
        g.dot(pt(...ball), { c: 'pink', r: 11, o: at(0) }); const T = pt(...ball); g.arrow(T, [T[0] + 1.25 * F[0], T[1] + 1.25 * F[1]], { c: 'yellow', w: 4, upto: 1, o: at(1) }); if (abs(push) > 0.02) g.arrow([push > 0 ? -1.85 : 1.85, -1.95], [(push > 0 ? -1.85 : 1.85) + 1.5 * push, -1.95], { c: 'green', w: 4 }); });
      const o = at(1), bar = (y, val, c, name) => { word(g, name, 258, y, { c, o }); hud(g); g.line([[318, y + 20], [318, y + 34]], { c: 'soft', w: 1.5, o }); g.rect(min(318, 318 + 42 * val), y + 21, abs(42 * val), 12, { c, w: 0, fill: 0.85, o }); word(g, `${minus(n2(val))} g`, 384, y, { align: 'right', c, o }); };
      bar(60, fx, 'blue', 'across'); bar(116, fy, 'blue', 'up'); bar(172, total, 'yellow', 'total'); const guess = (atan2(fx, fy) * 180) / PI; word(g, 'tilt it implies', 258, 232, { o: at(4) }); word(g, total < 0.05 ? 'none' : `${minus(n0(guess))}°`, 258, 254, { size: 18, c: abs(guess - (tilt * 180) / PI) < 1 ? 'green' : 'red', o: at(4) }); word(g, 'push', push > 0 ? 14 : 236, 277, { align: push > 0 ? 'left' : 'right', size: 12, c: 'green', o: abs(push) > 0.05 ? 1 : 0 });
    },
  },
  35: {
    title: 'Turning an ellipse back into a circle', ...pixels,
    beats: [
      { say: 'Turn a compass sensor once round. Ideally its two readings trace a circle about zero, and the angle is your heading.' },
      { say: 'But a magnet on the circuit board turns with the sensor. It adds the same amount every time, so the circle moves.', move: 4 },
      { say: 'Nearby steel bends the field, more in one direction than another. The circle becomes a tilted ellipse.', move: 4 },
      { say: 'Reading the angle straight from zero is now wrong. At this heading the raw arrow is well away from the true one.' },
      { say: 'The repair runs backwards. First subtract the centre of the ellipse.', move: 4 },
      { say: 'Then squash the long axis until it matches the short one. The circle is back, and so is the heading.', move: 4 },
      { say: 'Set the magnet, the steel and the heading. Which causes the worse error?' },
    ],
    controls: [slider('o', 'magnet', 0, 1.2, 0.05, 0.6, n2), slider('s', 'steel', 1, 1.8, 0.05, 1.3, n2), slider('h', 'heading', 0, 360, 5, 200, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), size = mix(0.7 * at(1), v.o, end), k0 = mix(1 + 0.5 * at(2), v.s, end), B = [size * 0.85, size * 0.53], tl = 0.6, hd = (mix(130, v.h, end) * PI) / 180, soft = (p, k) => { const u = p[0] * cos(tl) + p[1] * sin(tl), w = -p[0] * sin(tl) + p[1] * cos(tl), a = u * k; return [a * cos(tl) - w * sin(tl), a * sin(tl) + w * cos(tl)]; }, raw = (t) => { const q = soft([cos(t), sin(t)], k0); return [q[0] + B[0], q[1] + B[1]]; }, fixd = (t) => { const q = soft([cos(t), sin(t)], mix(k0, 1, at(5) * (1 - end) + end)), c = mix(1, 0, at(4) * (1 - end) + end); return [q[0] + B[0] * c, q[1] + B[1] * c]; }, ang = (p) => atan2(p[1], p[0]), err = (p, t) => mod(((ang(p) - t) * 180) / PI + 180, 360) - 180, worst = max(...range(120, (i) => abs(err(raw((i * TAU) / 120), (i * TAU) / 120)))), jig = noise(8, 72, 0.02);
      const now = at(4) ? fixd : raw, R = now(hd), T = [cos(hd), sin(hd)];
      g.panel([10, 14, 272, 272], [-1.8, 2.8, -1.9, 2.7], () => { g.line([[-1.8, 0], [2.8, 0]], { c: 'faint', w: 1.5 }); g.line([[0, -1.9], [0, 2.7]], { c: 'faint', w: 1.5 }); g.circle([0, 0], 1, { c: 'green', w: 1.5, o: 0.7 * at(1) }); if (at(4)) range(72, (i) => { const p = raw((i * TAU) / 36 / 2); g.dot([p[0] + jig[i], p[1] + jig[(i * 7) % 72]], { c: 'red', r: 2, o: 0.45 }); }); range(72, (i) => { const p = now((i * TAU) / 72); g.dot([p[0] + jig[i], p[1] + jig[(i * 7) % 72]], { c: 'blue', r: 3, o: clamp(at(0) * 72 - i) }); }); const c = at(4) ? mix(B, [0, 0], at(4) * (1 - end) + end) : B; g.dot(c, { c: 'pink', r: 5, o: at(1) }); g.arrow([0, 0], T, { c: 'green', w: 3, o: at(3) }); g.arrow([0, 0], end ? raw(hd) : R, { c: 'red', w: 3, o: at(3) * (abs(err(R, hd)) < 0.5 && !end ? 0 : 1) }); });
      word(g, 'true heading', 292, 40, { c: 'green', o: at(3), size: 12 }); word(g, `${n0((hd * 180) / PI)}°`, 292, 60, { c: 'green', o: at(3), size: 16 }); word(g, end ? 'raw reading' : at(4) ? 'repaired' : 'raw reading', 292, 96, { c: 'red', o: at(3), size: 12 }); const shown = end ? raw(hd) : R; word(g, `${n0(mod((ang(shown) * 180) / PI, 360))}°`, 292, 116, { c: abs(err(shown, hd)) < 0.6 ? 'green' : 'red', o: at(3), size: 16 }); word(g, 'worst raw error', 292, 152, { size: 12, o: at(3) }); word(g, `${n0(worst)}°`, 292, 172, { size: 16, c: 'red', o: at(3) }); word(g, 'pink: centre', 292, 214, { size: 12, c: 'pink', o: at(1) }); word(g, 'red dots: raw', 292, 236, { size: 12, c: 'red', o: at(4) }); word(g, 'blue: repaired', 292, 258, { size: 12, c: 'blue', o: at(4) });
    },
  },
  36: {
    title: 'Two bad sensors, one good answer', ...pixels,
    beats: [
      { say: 'The true tilt of a wrist over 20 seconds. We have two sensors, and neither is good enough.' },
      { say: 'The accelerometer is right on average, but every shake throws it off. It is noisy now, trustworthy later.' },
      { say: 'The gyro measures turning speed. Adding that up gives a smooth angle, but a tiny constant error piles up, and it drifts.', move: 4 },
      { say: 'So trust the gyro for quick changes, and let the accelerometer pull it back gently: 98% of one, 2% of the other, every step.' },
      { say: 'The blend is smooth like the gyro and doesn’t drift. This is a complementary filter.', move: 5 },
      { say: 'Trust the accelerometer too much, at 50%, and the shaking comes back. Trust it at 0% and the drift does.', move: 4 },
      { say: 'Set the share given to the gyro, and how badly it drifts. Where is the error smallest?' },
    ],
    controls: [slider('a', 'gyro share', 0.5, 1, 0.005, 0.95, (x) => `${n1(100 * x)}%`), slider('b', 'gyro error, ° per s', 0, 4, 0.1, 1.2, n1)],
    draw(g, at, v) {
      const end = at(6), n = 400, dt = 0.05, bias = mix(0.8, v.b, end), al = end ? mix(0.5, v.a, end) : at(5) ? mix(0.98, 0.5, at(5)) : 0.98, truth = (t) => 30 * sin(0.55 * t) * (0.6 + 0.4 * cos(0.23 * t)) + 8 * sin(1.7 * t), th = range(n + 1, (i) => truth(i * dt)), na = noise(3, n + 1, 8), ng = noise(4, n + 1, 0.6), acc = th.map((y, i) => y + na[i]), rate = th.map((y, i) => (i ? (y - th[i - 1]) / dt : 0) + bias + ng[i]), gyro = [th[0]], fuse = [th[0]]; for (let i = 1; i <= n; i++) { gyro.push(gyro[i - 1] + rate[i] * dt); fuse.push(al * (fuse[i - 1] + rate[i] * dt) + (1 - al) * acc[i]); }
      const pts = (a) => a.map((y, i) => [i * dt, y]), rms = (a) => sqrt(sum(a.map((y, i) => (y - th[i]) ** 2)) / (n + 1)), dim = 1 - 0.65 * at(4);
      g.panel([20, 30, 360, 178], [0, 20, -52, 82], () => { floorLine(g, 0, 20); g.line(pts(acc), { c: 'blue', w: 1.2, upto: at(1), o: 0.75 * dim }); g.line(pts(gyro), { c: 'pink', w: 2.5, upto: at(2), o: dim }); g.line(pts(th), { c: 'green', w: 2.5, upto: at(0), o: 1 }); g.line(pts(fuse), { c: 'yellow', w: 2.5, upto: at(4) }); });
      word(g, 'true tilt', 20, 16, { c: 'green' }); word(g, 'accelerometer', 88, 16, { c: 'blue', o: at(1) }); word(g, 'gyro added up', 196, 16, { c: 'pink', o: at(2) }); word(g, 'blend', 380, 16, { align: 'right', c: 'yellow', o: at(4) }); eq(g, `\\theta \\leftarrow ${n2(al)}\\,(\\theta + \\text{turn}) + ${n2(1 - al)}\\,\\theta_{\\text{acc}}`, 200, 232, { align: 'center', o: at(3) }); word(g, `typical error: accelerometer ${n1(rms(acc))}°, gyro ${n1(rms(gyro))}°`, 200, 260, { align: 'center', size: 12, o: at(4) }); word(g, `blend ${n1(rms(fuse))}°`, 200, 281, { align: 'center', c: 'yellow', size: 15, o: at(4) });
    },
  },
  37: {
    title: 'What a muscle sounds like', ...pixels,
    beats: [
      { say: 'A nerve commands a bundle of muscle fibres. Each command produces the same small electrical wiggle at the skin.' },
      { say: 'Other bundles have their own wiggles and their own timing. No two keep in step.' },
      { say: 'An electrode can’t tell them apart. It hears only the sum.', move: 4 },
      { say: 'Grip harder and more bundles join in. The sum now looks like noise, but its size carries the message.', move: 5 },
      { say: 'Measure that size: square it, average over a short window, and take the root. This is the RMS envelope.' },
      { say: 'Because the wiggles partly cancel, four times as many bundles gives only about twice the size.', move: 4 },
      { say: 'Change the number of bundles and the window. Which one makes the envelope steadier?' },
    ],
    controls: [slider('n', 'bundles', 1, 60, 1, 24), slider('w', 'window', 5, 80, 5, 50)],
    draw(g, at, v) {
      const end = at(6), L = 300, most = 60, r = seeded(41), units = range(most, () => { const gap = 28 + 34 * r(), a = 0.7 + 0.6 * r(), w = 2 + 1.6 * r(), s = r() < 0.5 ? -1 : 1, hits = []; let t = r() * gap; while (t < L) { hits.push(t); t += gap * (0.8 + 0.4 * r()); } return { a: a * s, w, hits }; }), sig = (u) => { const y = range(L, () => 0); for (const t of u.hits) for (let i = max(0, ceil(t - 4 * u.w)); i < min(L, t + 4 * u.w); i++) { const q = (i - t) / u.w; y[i] += u.a * 1.6 * q * exp(-0.5 * q * q); } return y; }, M = max(1, round(mix(mix(3, 32, at(3)), v.n, end))), W = end > 0.5 ? v.w : 30, tot = range(L, () => 0), sizes = [0]; range(most, (k) => { const y = sig(units[k]); if (k < 3 || true) y.forEach((q, i) => { if (k < M) tot[i] += q; }); });
      if (at(5)) { const acc = range(L, () => 0); units.forEach((u) => { sig(u).forEach((q, i) => { acc[i] += q; }); sizes.push(sqrt(sum(acc.map((q) => q * q)) / L)); }); }
      const env = (i) => { let s = 0, c = 0; for (let j = max(0, i - (W >> 1)); j < min(L, i + (W >> 1) + 1); j++) { s += tot[j] ** 2; c++; } return sqrt(s / c); }, lift = at(5), solo = 1 - during(at(3), 0, 0.5), cols = ['blue', 'pink', 'green'];
      if (solo) range(3, (k) => g.panel([20, 28 + k * 36, 360, 34], [0, L, -1.35, 1.35], () => { const o = solo * (k ? 1 : 1); if (k ? at(1) : at(0)) floorLine(g, 0, L, 0.6 * solo); g.line(sig(units[k]).map((y, i) => [i, y]), { c: cols[k], w: 2, upto: k ? during(at(1), (k - 1) / 3, (k + 1) / 3) : at(0), o }); }));
      const top = mix(142, 28, at(3)), hgt = mix(90, 150, at(3)) - 28 * lift; g.panel([20, top, 360, hgt], [0, L, -11, 11], () => { const z = mix(3.2, 1, at(3)); floorLine(g, 0, L, at(2)); g.line(tot.map((y, i) => [i, y * z]), { c: 'yellow', w: 1.8, upto: at(2), o: 1 - 0.35 * at(4) }); if (at(4)) { g.line(range(L / 3, (i) => [i * 3, env(i * 3)]), { c: 'red', w: 3.5, upto: at(4) }); g.line(range(L / 3, (i) => [i * 3, -env(i * 3)]), { c: 'red', w: 1.2, dash: true, upto: at(4) }); } });
      if (lift) g.panel([48, 182, 332, 78], [0, 61, 0, 3.7], () => { g.line([[0, 0.05], [61, 0.05]], { c: 'soft', w: 1.5, o: lift }); const k0 = sizes[16] / 4; g.plot((m) => k0 * sqrt(m), 0, 60, { c: 'pink', w: 2, o: lift, upto: lift }); sizes.slice(1).forEach((s, i) => g.dot([i + 1, s], { c: 'red', r: 2.6, o: during(lift, i / 90, i / 90 + 0.2) })); g.dot([M, sizes[M]], { c: 'ink', r: 6, o: end }); });
      word(g, at(3) > 0.5 ? `the sum of ${M} bundles` : 'three bundles', 20, 16, { c: at(3) > 0.5 ? 'yellow' : 'soft', o: at(3) > 0.5 ? 1 : at(1) }); word(g, 'the sum', 20, 142, { c: 'yellow', o: at(2) * (at(3) > 0 ? 0 : 1) }); word(g, 'RMS envelope', 380, 16, { align: 'right', c: 'red', o: at(4) }); word(g, 'size', 42, 192, { align: 'right', size: 12, c: 'red', o: lift }); word(g, 'number of bundles', 214, 274, { align: 'center', size: 12, o: lift }); word(g, 'pink: a square-root curve', 380, 288, { align: 'right', size: 12, c: 'pink', o: lift }); word(g, '60', 374, 274, { align: 'center', size: 12, o: lift });
    },
  },
  38: {
    title: 'Same gesture, different speed', ...pixels,
    beats: [
      { say: 'A stored gesture, blue, and one just made, pink. The same movement, but the second started slowly.' },
      { say: 'Compare them moment by moment and they look different: the bumps don’t line up.' },
      { say: 'Instead, compare every moment of one with every moment of the other. Dark squares are good matches.', move: 4 },
      { say: 'Moment by moment is the straight diagonal. It crosses a lot of bright, badly matched squares.' },
      { say: 'Find the cheapest route from corner to corner, never stepping back in time. It bends to follow the dark valley.', move: 6 },
      { say: 'Read the matches off the route: slow parts of one are paired with quick parts of the other. This is dynamic time warping.' },
      { say: 'Change the timing, then the shape. Which one does warping forgive?' },
    ],
    controls: [slider('w', 'change of timing', 0, 1, 0.05, 0.7, n2), slider('s', 'change of shape', 0, 1, 0.05, 0.2, n2)],
    draw(g, at, v) {
      const end = at(6), N = 26, w = mix(0.85, v.w, end), sh = mix(0, v.s, end), base = (t) => 0.95 * exp(-(((t - 0.28) / 0.1) ** 2)) - 0.75 * exp(-(((t - 0.52) / 0.09) ** 2)) + 0.5 * exp(-(((t - 0.76) / 0.08) ** 2)), warp = (t) => mix(t, t ** 2.1, w), A = range(N, (i) => base(i / (N - 1))), B = range(N, (i) => { const t = warp(i / (N - 1)); return mix(base(t), 0.8 * exp(-(((t - 0.5) / 0.16) ** 2)), sh); }), d = (i, j) => abs(A[i] - B[j]), D = range(N, () => range(N, () => Infinity));
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) D[i][j] = d(i, j) + (i || j ? min(i ? D[i - 1][j] : Infinity, j ? D[i][j - 1] : Infinity, i && j ? D[i - 1][j - 1] : Infinity) : 0);
      const path = [[N - 1, N - 1]]; while (path[0][0] || path[0][1]) { const [i, j] = path[0], opts = [[i - 1, j - 1], [i - 1, j], [i, j - 1]].filter(([a, b]) => a >= 0 && b >= 0).sort((p, q) => D[p[0]][p[1]] - D[q[0]][q[1]]); path.unshift(opts[0]); } const straight = sum(A.map((_, i) => d(i, i))), link = max(at(5), end);
      g.panel([14, 34, 178, 190], [-0.5, N - 0.5, -2.6, 2.6], () => { const up = 1.35, a = A.map((y, i) => [i, y + up]), b = B.map((y, i) => [i, y - up]); if (at(1) && link < 1) A.forEach((_, i) => g.line([a[i], b[i]], { c: 'red', w: 1, o: min(1, 0.25 + d(i, i)) * during(at(1), i / 40, i / 40 + 0.3) * (1 - link) * (1 - 0.6 * at(4)) })); path.forEach(([i, j], k) => g.line([a[i], b[j]], { c: 'yellow', w: 1, o: 0.7 * during(link, k / 80, k / 80 + 0.3) })); g.line(a, { c: 'blue', upto: at(0) }); g.line(b, { c: 'pink', upto: during(at(0), 0.3, 1) }); });
      const o = at(2); g.panel([214, 38, 170, 170], [0, N, 0, N], () => { range(N * N, (k) => { const i = k % N, j = floor(k / N); g.rect(i, j, 1.03, 1.03, { c: 'ink', w: 0, fill: min(0.8, 0.62 * d(i, j)), o: during(o, (i + j) / 90, (i + j) / 90 + 0.4) }); }); g.rect(0.05, 0.05, N - 0.1, N - 0.1, { c: 'soft', w: 1.5, fill: 0, o }); g.line([[0.5, 0.5], [N - 0.5, N - 0.5]], { c: 'red', w: 2.5, dash: true, upto: at(3) }); g.line(path.map(([i, j]) => [i + 0.5, j + 0.5]), { c: 'yellow', w: 3.5, upto: at(4) }); });
      word(g, 'stored', 14, 22, { c: 'blue' }); word(g, 'new', 14, 238, { c: 'pink' }); word(g, 'stored, in time', 299, 222, { align: 'center', size: 12, c: 'blue', o }); word(g, 'new, in time, upwards', 299, 24, { align: 'center', size: 12, c: 'pink', o }); word(g, `straight ${n1(straight)}`, 214, 248, { c: 'red', o: at(3) }); word(g, `warped ${n1(D[N - 1][N - 1])}`, 384, 248, { align: 'right', c: 'yellow', o: at(4) }); word(g, 'total mismatch along each route', 299, 270, { align: 'center', size: 12, o: at(3) });
    },
  },
  39: {
    title: 'Teaching a machine to tell two signals apart', ...pixels,
    beats: [
      { say: 'Each dot is one recording, placed by two measurements. Blue is a pinch, and pink is a fist.' },
      { say: 'The simplest classifier is a line. On one side it says pinch, on the other fist. This first guess is poor.' },
      { say: 'It isn’t only yes or no. The further a dot is from the line, the surer it is, and this curve turns distance into a probability.' },
      { say: 'Training turns and shifts the line a little at a time, each step making the true labels more probable.', move: 7 },
      { say: 'Now some new recordings, drawn as rings. The score that counts is on these, which the line has never seen.' },
      { say: 'Saying fist only when 90% sure moves the line. Fewer pinches are called fists, but more fists are missed.', move: 4 },
      { say: 'Set how sure it must be, and how hard it was trained. Which mistake would matter more in your device?' },
    ],
    controls: [slider('p', 'sure enough at', 0.05, 0.95, 0.05, 0.3, (x) => `${n0(100 * x)}%`), slider('k', 'training steps', 0, 120, 5, 60)],
    draw(g, at, v) {
      const end = at(6), nx = noise(12, 160, 1), make = (from, n) => range(n, (i) => { const y = i % 2, k = from + 2 * i; return { y, x: [(y ? 0.75 : -0.75) + 0.62 * nx[k], (y ? 0.6 : -0.55) + 0.62 * nx[k + 1]] }; }), train = make(0, 40), fresh = make(80, 40), steps = end ? round(mix(120, v.k, end)) : round(120 * at(3)), sig = (z) => 1 / (1 + exp(-z)); let w = [-0.9, 1.3], b = 0.7; range(steps, () => { let gx = 0, gy = 0, gb = 0; train.forEach(({ x, y }) => { const e = sig(w[0] * x[0] + w[1] * x[1] + b) - y; gx += e * x[0]; gy += e * x[1]; gb += e; }); w = [w[0] - (0.25 * gx) / 10, w[1] - (0.25 * gy) / 10]; b -= (0.25 * gb) / 10; });
      const thr = mix(mix(0.5, 0.9, at(5)), v.p, end), cut = Math.log(thr / (1 - thr)), z = (x) => w[0] * x[0] + w[1] * x[1] + b, len = hypot(...w), nrm = [w[0] / len, w[1] / len], P0 = [((cut - b) / len) * nrm[0], ((cut - b) / len) * nrm[1]], dir = [-nrm[1], nrm[0]], seen = at(4) > 0.5 || end ? fresh : train, wrongF = seen.filter((d) => !d.y && z(d.x) > cut).length, miss = seen.filter((d) => d.y && z(d.x) <= cut).length;
      g.panel([14, 26, 214, 214], [-2.5, 2.5, -2.5, 2.5], () => { g.rect(-2.49, -2.49, 4.98, 4.98, { c: 'soft', w: 1.5, fill: 0.02 }); const a = [P0[0] + 8 * dir[0], P0[1] + 8 * dir[1]], c = [P0[0] - 8 * dir[0], P0[1] - 8 * dir[1]]; g.poly([a, c, [c[0] + 9 * nrm[0], c[1] + 9 * nrm[1]], [a[0] + 9 * nrm[0], a[1] + 9 * nrm[1]]], { c: 'pink', w: 0, fill: 0.12, o: at(1) }); g.line([a, c], { c: 'yellow', w: 3, o: at(1) }); train.forEach((d, i) => g.dot(d.x, { c: d.y ? 'pink' : 'blue', r: 4, o: during(at(0), i / 60, i / 60 + 0.25) * (1 - 0.8 * at(4)) })); fresh.forEach((d, i) => g.dot(d.x, { c: d.y ? 'pink' : 'blue', r: 4.5, ring: true, w: 2, o: during(at(4), i / 60, i / 60 + 0.25) })); seen.forEach((d) => { if (z(d.x) > cut !== Boolean(d.y)) g.line([[d.x[0] - 0.13, d.x[1] - 0.13], [d.x[0] + 0.13, d.x[1] + 0.13]], { c: 'red', w: 2.5, o: at(1) }); }); });
      const o = at(2); g.panel([250, 50, 134, 96], [-6, 6, -0.04, 1.04], () => { g.line([[-6, 0], [6, 0]], { c: 'soft', w: 1.5, o }); g.plot(sig, -6, 6, { c: 'yellow', upto: o }); g.line([[cut, 0], [cut, thr]], { c: 'yellow', w: 1.5, dash: true, o }); g.line([[-6, thr], [cut, thr]], { c: 'yellow', w: 1.5, dash: true, o }); seen.forEach((d) => g.dot([clamp(z(d.x), -5.9, 5.9), sig(z(d.x))], { c: d.y ? 'pink' : 'blue', r: 3, o: 0.8 * o })); });
      word(g, 'pinch', 14, 14, { c: 'blue' }); word(g, 'fist', 60, 14, { c: 'pink' }); word(g, at(4) > 0.5 || end ? 'new recordings' : 'training set', 228, 14, { align: 'right', size: 12 }); word(g, 'how sure it is a fist', 317, 36, { align: 'center', size: 12, o }); word(g, 'pinch side', 250, 158, { size: 12, o }); word(g, 'fist side', 384, 158, { align: 'right', size: 12, o }); word(g, `says fist above ${n0(100 * thr)}%`, 250, 184, { c: 'yellow', size: 12, o }); word(g, `right: ${40 - wrongF - miss} of 40`, 250, 208, { c: 'ink', o: at(1) }); word(g, `false fists: ${wrongF}`, 250, 230, { c: 'red', o: max(at(4), end) }); word(g, `missed fists: ${miss}`, 250, 250, { c: 'red', o: max(at(4), end) }); word(g, 'a red slash marks each mistake', 14, 256, { size: 12, c: 'red', o: at(1) }); word(g, `${steps} training steps`, 14, 278, { size: 12, o: at(3) });
    },
  },
  40: {
    title: 'When small numbers run out', ...pixels,
    beats: [
      { say: 'With 4 bits a chip can hold only sixteen whole numbers, from −8 to 7. Picture them round a clock.' },
      { say: 'Adding is walking clockwise. From 5, two steps on is 7, as it should be.', move: 4 },
      { say: 'From 5, four steps on should be 9. There is no 9. The walk runs past 7 and lands on −7.', move: 4 },
      { say: 'In a signal this is brutal. Turn this wave up a little too far, and its peaks jump to the opposite extreme.', move: 5 },
      { say: 'The remedy is to stop at the end instead: anything past 7 becomes 7. This is saturating arithmetic.' },
      { say: 'The peaks are flattened, which is still an error, but a small one beside a full-scale jump.' },
      { say: 'Set the volume and the number of steps. How much room must you leave at the top?' },
    ],
    controls: [slider('v', 'volume', 0.4, 2, 0.05, 1.3, n2), slider('s', 'steps from 5', 0, 10, 1, 6)],
    draw(g, at, v) {
      const end = at(6), go = end ? mix(4, v.s, end) : at(2) ? mix(2, 4, at(2)) : 2 * at(1), wrap = (y) => mod(y + 8, 16) - 8, sat = (y) => clamp(y, -8, 7), pos = (k, r = 1) => { const a = PI / 2 - (TAU * k) / 16; return [r * cos(a), r * sin(a)]; }, vol = mix(mix(0.85, 1.25, during(at(3), 0.35, 1)), v.v, end), wave = (t) => 7 * vol * (0.8 * sin(TAU * 2 * t) + 0.2 * sin(TAU * 5 * t)), want = round(5 + go), got = wrap(want), T = 60;
      g.panel([10, 26, 186, 186], [-1.42, 1.42, -1.42, 1.42], () => { g.circle([0, 0], 1, { c: 'soft', w: 2, to: 360 * at(0) }); const mid = pos(7.5, 0.9), out = pos(7.5, 1.12); g.line([mid, out], { c: 'red', w: 3, o: at(2) }); range(16, (i) => { const k = i - 8, hot = k === got && (at(1) || end); g.dot(pos(k), { c: hot ? (got === want ? 'yellow' : 'red') : 'blue', r: hot ? 7 : 4, o: during(at(0), i / 24, i / 24 + 0.3) }); g.text(minus(k), pos(k, 1.24), { size: 12, c: hot ? 'ink' : 'soft', o: during(at(0), i / 24, i / 24 + 0.3) }); }); if (go > 0.02) { const n = 40; g.line(range(n + 1, (i) => pos(5 + (go * i) / n, 0.8)), { c: 'yellow', w: 3 }); const e = pos(5 + go, 0.8), f = pos(5 + go - 0.35, 0.8); g.arrow([f[0], f[1]], e, { c: 'yellow', w: 3 }); } });
      word(g, `5 + ${n0(go)} = ${minus(want)}`, 103, 232, { align: 'center', size: 16, c: 'ink', o: at(1) }); word(g, `the chip says ${minus(got)}`, 103, 254, { align: 'center', c: got === want ? 'green' : 'red', o: at(1) }); word(g, `stopping at the end: ${minus(sat(want))}`, 103, 276, { align: 'center', size: 12, c: 'green', o: at(4) });
      const o = at(3), plotIn = (y, f, c, upto) => g.panel([210, y, 176, 92], [0, 1, -11, 11], () => { g.rect(0, -8, 1, 15, { c: 'soft', w: 1, fill: 0.05, o }); g.plot(wave, 0, 1, { c: 'blue', w: 1.5, dash: true, o: 0.8 * o, n: 200 }); g.line(range(T, (i) => f(round(wave(i / (T - 1))))).flatMap((q, i) => [[i / T, q], [(i + 1) / T, q]]), { c, w: 2.2, upto }); }); if (o) plotIn(32, wrap, 'red', during(o, 0, 0.4)); if (at(4)) plotIn(160, sat, 'green', at(4)); g.panel([210, 160, 176, 92], [0, 1, -11, 11], () => { if (at(5)) g.area((t) => max(7, wave(t)), 0, 1, { c: 'yellow', base: 7, fill: 0.8, o: at(5) }); if (at(5)) g.area((t) => min(-8, wave(t)), 0, 1, { c: 'yellow', base: -8, fill: 0.8, o: at(5) }); });
      word(g, 'wrapping round', 210, 20, { c: 'red', o }); word(g, `volume ${n2(vol)}`, 386, 20, { align: 'right', c: 'blue', o }); word(g, 'stopping at the end', 210, 146, { c: 'green', o: at(4) }); word(g, 'yellow: what is lost', 386, 266, { align: 'right', size: 12, c: 'yellow', o: at(5) });
    },
  },
  ...l1, ...l2, ...l3, ...l4, ...l5, ...l6, ...l7, ...l8, ...l9,
};
