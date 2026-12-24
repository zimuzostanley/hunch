// Chapters 10, 11 and 16, sixth pass: what a slope says in words, graphs with corners and gaps, the product rule with units,
// curves with letters in them, and motion that speeds up or slows down.
import { hud, mix, n0, n1, n2, range, slider } from './lib.js';

const heat = (t) => 100 - 80 * Math.exp(-t / 4), dheat = (t) => 20 * Math.exp(-t / 4);
const bump = (a, b) => (x) => a * x * Math.exp(-b * x);
const vel = (c) => (t) => 0.5 * (t - c) * (t - c - 4);

export default {
  '10.3': {
    title: 'What a slope says about the world',
    beats: [
      { say: 'A kettle is switched on. The curve gives the temperature of its water, minute by minute.' },
      { say: 'The height of the curve is a value. After 3 minutes the water has about 62 °C.' },
      { say: 'The slope there is about 9.4. It is a rise in °C divided by a run in minutes, so it is 9.4 °C per minute.', move: 4 },
      { say: 'In words: in the next minute the water gets about 9.4 °C warmer. The tangent says so. The curve bends away a little, so the true rise is 8.4 °C.', move: 4 },
      { say: 'Often there is no curve, only a table. Take the entry before and the entry after. The line through these two has nearly the slope of the tangent.', move: 4 },
      { say: 'Move the moment and the step $h$ to the two neighbours. When is the line through the neighbours a good stand-in for the tangent?' },
    ],
    controls: [slider('t', 'minutes', 2, 8, 0.1, 3, n1), slider('h', 'step h', 0.2, 2, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(5), t = mix(3, v.t, end), h = mix(1, v.h, end), y = heat(t), m = dheat(t), tab = Math.max(at(4), end);
      g.panel([40, 14, 346, 200], [0, 11, 0, 125], () => {
        g.line([[0, 0], [11, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 125]], { c: 'soft', w: 1.5 });
        g.plot(heat, 0, 11, { c: 'blue', w: 3, upto: Math.max(0.02, at(0)), o: 1 - 0.55 * at(4) * (1 - end) });
        g.line([[t, 0], [t, y * at(1)]], { c: 'green', w: 2, dash: true, o: at(1) }); g.line([[0, y], [t * at(1), y]], { c: 'green', w: 2, dash: true, o: at(1) });
        g.line([[t - 2.5 * at(2), y - 2.5 * m * at(2)], [t + 2.5 * at(2), y + 2.5 * m * at(2)]], { c: 'yellow', w: 2.5, o: at(2) });
        const s = at(3) * (1 - at(4)); if (s > 0) { g.line([[t, y], [t + 1, y]], { c: 'red', w: 3, o: s }); g.line([[t + 1, y], [t + 1, y + m * at(3)]], { c: 'red', w: 3, o: s }); }
        if (tab > 0) { range(11, (i) => i).forEach((i) => g.dot([i, heat(i)], { r: 3, c: 'blue', o: at(4) * (1 - end) })); const e = Math.max(at(4), end); g.line([[t - h, heat(t - h)], [t - h + 2 * h * e, mix(heat(t - h), heat(t + h), e)]], { c: 'pink', w: 3, o: tab }); [t - h, t + h].forEach((x) => g.dot([x, heat(x)], { r: 5, c: 'pink', o: tab })); }
        g.dot([t, y], { r: 5, c: 'green', o: at(1) });
      }, true);
      hud(g); [0, 5, 10].forEach((i) => g.text(String(i), [40 + (346 * i) / 11, 227], { size: 12, c: 'soft' })); [50, 100].forEach((i) => g.text(String(i), [34, 214 - (200 * i) / 125], { size: 12, c: 'soft', align: 'right' })); g.text('minutes', [384, 243], { align: 'right', size: 12, c: 'soft' });
      g.text(`${n1(t)} min: ${n0(y)} °C`, [20, 262], { align: 'left', size: 14, bold: true, c: 'green', o: at(1) }); g.text(`slope ${n1(m)} °C per minute`, [384, 262], { align: 'right', size: 14, bold: true, c: 'yellow', o: at(2) });
      const s = (heat(t + h) - heat(t - h)) / (2 * h); g.text(`true rise in the next minute ${n1(heat(t + 1) - y)} °C`, [384, 286], { align: 'right', size: 13, c: 'red', o: at(3) * (1 - Math.min(1, 2 * at(4))) }); g.text(`line through the neighbours ${n1(s)} °C per minute`, [384, 286], { align: 'right', size: 13, c: 'pink', o: Math.max(0, 2 * tab - 1) });
    },
  },
  '10.4': {
    title: 'Graphs with corners and gaps',
    beats: [
      { say: 'Above, the slope $f\'$. It is level on each piece: 2, then $-1$, then 1. Below, we build $f$ from it.' },
      { say: 'Where the slope is 2, $f$ climbs 2 for each step to the right. Then it falls by 1 for each step, and then it climbs again.', move: 5 },
      { say: 'Where the slope jumps, $f$ has a corner. From 2 to $-1$ it is a peak. $f$ is continuous there, but it has no slope: the two sides disagree.' },
      { say: 'Now lift the right-hand part. The curve heads for two different heights, so $f$ has no limit at this place, and it is not continuous.', move: 4 },
      { say: 'Put it back and move only the one point. Both sides still agree on where they head, so the limit is there. But the value is another one: not continuous.', move: 4 },
      { say: 'So a slope asks for the most, continuity for less, a limit for least. Set the slope on the right and the gap. When does $f$ have a slope at the dot?' },
    ],
    controls: [slider('m', 'slope on the right', -2, 2, 0.5, 1, n1), slider('d', 'gap', -1, 1, 0.25, 0, n2)],
    draw(g, at, v) {
      const end = at(5), m = mix(1, v.m, end), up = mix(at(3) * (1 - at(4)), v.d, end), off = at(4) * (1 - end) * 1.2, k = at(1), X = (x) => [40 + (346 * x) / 6, 0][0];
      const S = [[0, 2, 2], [2, 4, -1], [4, 6, m]], y = (x) => (x <= 2 ? 2 * x : x <= 4 ? 4 - (x - 2) : 2 + m * (x - 4)), go = 6 * k;
      g.panel([40, 12, 346, 84], [0, 6, -2.6, 2.6], () => { g.line([[0, 0], [6, 0]], { c: 'soft', w: 1.2 }); S.forEach(([a, b, s], i) => { const p = Math.min(1, Math.max(0, 3 * at(0) - i)); if (p > 0) g.line([[a, s], [mix(a, b, p), s]], { c: 'yellow', w: 4 }); }); if (k > 0 && k < 1) g.dot([go, go <= 2 ? 2 : go <= 4 ? -1 : m], { r: 5, c: 'red' }); }, true);
      g.panel([40, 112, 346, 134], [0, 6, -2.6, 7.4], () => {
        g.line([[0, 0], [6, 0]], { c: 'soft', w: 1.2 }); const left = Math.min(go, 4), P = [[0, 0], ...(left > 2 ? [[2, 4]] : []), [left, y(left)]]; g.line(P, { c: 'blue', w: 3 }); if (go > 4) g.line([[4, 2 + up], [go, y(go) + up]], { c: 'blue', w: 3 });
        if (k > 0 && k < 1) g.dot([go, y(go)], { r: 5, c: 'red' }); const c = at(2) * (1 - Math.min(1, 2 * at(3))); g.dot([2, 4], { r: 3 + 4 * c, c: 'green', o: c }); g.dot([4, 2], { r: 3 + 4 * c, c: 'green', o: c });
        const z = Math.max(at(3), end); if (z > 0) g.dot([4, 2 + off], { r: 6, c: 'pink', o: z }); if (off > 0.1) g.dot([4, 2], { r: 3, c: 'ink' });
      }, true);
      hud(g); g.text("slope f'", [212, 24], { size: 12, c: 'yellow' }); g.text('f', [30, 120], { align: 'right', size: 13, c: 'blue' }); range(5, (i) => i + 1).forEach((i) => g.text(String(i), [X(i), 256], { size: 12, c: 'soft' }));
      [2, 1, 0, -1].forEach((s) => g.text(String(s).replace('-', '−'), [34, 12 + (84 * (2.6 - s)) / 5.2], { align: 'right', size: 12, c: 'soft' })); [4, 2, 0].forEach((s) => g.text(String(s), [34, 112 + 13.4 * (7.4 - s)], { align: 'right', size: 12, c: 'soft' }));
      const same = Math.abs(up) < 0.01, cont = same && off < 0.01, sl = cont && Math.abs(m + 1) < 0.01, z = Math.max(at(3), end); [['limit', same], ['continuous', cont], ['slope', sl]].forEach(([w, ok], i) => g.text(`${w}: ${ok ? 'yes' : 'no'}`, [70 + 130 * i, 282], { size: 14, bold: true, c: ok ? 'green' : 'red', o: z }));
    },
  },
  '11.3': {
    title: 'A product that grows from both sides',
    beats: [
      { say: 'A farm has 40 hectares, and each gives 5 tonnes of wheat. Draw the harvest as an area: hectares along, tonnes per hectare up.' },
      { say: 'Next year there are 4 hectares more. The new strip is $4 \\times 5 = 20$ tonnes.', move: 4 },
      { say: 'Each hectare also gives 1 tonne more. That is a strip on top: $40 \\times 1 = 40$ tonnes.', move: 4 },
      { say: 'And there is a corner: the new hectares at the new yield, $4 \\times 1$ tonnes.' },
      { say: 'Now look at a short time $h$ instead of a year. Both strips shrink like $h$, but the corner shrinks like $h^2$. Per year, the strips stay and the corner fades.', move: 5 },
      { say: 'With $A$ hectares and the yield $y$: $(Ay)\' = A\'y + Ay\'$, here $20 + 40 = 60$ tonnes per year. Units check: hectares per year times tonnes per hectare.' },
      { say: 'Set how both change and the time $h$. When does the harvest stand still although both factors move?' },
    ],
    controls: [slider('a', 'hectares per year', -8, 8, 1, 4, n0), slider('y', 'tonnes per ha per year', -1, 1, 0.25, 1, n2), slider('h', 'time in years', 0.05, 1, 0.05, 0.3, n2)],
    draw(g, at, v) {
      const end = at(6), h = end ? mix(0.12, v.h, end) : mix(1, 0.12, at(4)), da = mix(4, v.a, end), dy = mix(1, v.y, end), A = 40, Y = 5, u = da * h * at(1), w = dy * h * at(2);
      g.panel([44, 14, 342, 196], [0, 50, 0, 6.6], () => {
        g.rect(0, 0, A * Math.max(0.02, at(0)), Y, { c: 'blue', w: 2, fill: 0.3 });
        if (at(1) > 0) g.rect(Math.min(A, A + u), 0, Math.abs(u), Y, { c: u < 0 ? 'red' : 'yellow', w: 1.5, fill: 0.55 });
        if (at(2) > 0) g.rect(0, Math.min(Y, Y + w), A, Math.abs(w), { c: w < 0 ? 'red' : 'green', w: 1.5, fill: 0.55 });
        if (at(3) > 0) g.rect(Math.min(A, A + u), Math.min(Y, Y + w), Math.abs(u), Math.abs(w), { c: 'pink', w: 2, fill: 0.8, o: at(3) });
        g.line([[0, 0], [50, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 6.6]], { c: 'soft', w: 1.5 });
      }, true);
      hud(g); g.text('hectares', [384, 224], { align: 'right', size: 12, c: 'soft' }); g.text('40', [318, 224], { size: 12, c: 'soft' }); g.text('5', [36, 62], { align: 'right', size: 12, c: 'soft' });
      const per = Math.max(at(4), end), q = (x) => n1(x); g.text(per > 0.5 ? 'tonnes per year' : 'tonnes', [20, 246], { align: 'left', size: 13, c: 'soft', o: at(1) }); g.text(`wider ${q(da * Y * (per > 0.5 ? 1 : h))}`, [20, 268], { align: 'left', size: 14, bold: true, c: 'yellow', o: at(1) }); g.text(`higher ${q(A * dy * (per > 0.5 ? 1 : h))}`, [130, 268], { align: 'left', size: 14, bold: true, c: 'green', o: at(2) }); g.text(`corner ${n2(da * dy * h * (per > 0.5 ? 1 : h))}`, [250, 268], { align: 'left', size: 14, bold: true, c: 'pink', o: at(3) });
      g.text(`rule: ${q(da * Y + A * dy)} tonnes per year`, [384, 290], { align: 'right', size: 14, bold: true, o: Math.max(at(5), end) }); g.text(`h = ${n2(h)}`, [20, 290], { align: 'left', size: 13, c: 'soft', o: per });
    },
  },
  '16.1': {
    title: 'What the letters in a formula do',
    beats: [
      { say: 'A drug enters the blood fast and leaves it slowly. Its amount follows $y = axe^{-bx}$. Which letter does what?' },
      { say: 'The slope is $a(1 - bx)e^{-bx}$. It is 0 at one place only, $x = \\frac1b$. That is the peak, whatever $a$ is.' },
      { say: 'Let $b$ grow. The peak moves to the left, and it gets lower: its height is $\\frac{a}{be}$.', move: 5 },
      { say: 'Let $a$ grow instead. The curve is stretched upwards, and the peak stays above the same place.', move: 5 },
      { say: 'The second derivative is 0 at $x = \\frac2b$. After twice the time to the peak the fall is fastest, and from there it eases off.' },
      { say: 'So two numbers read off a graph give the formula: the place of the peak gives $b$, and then its height gives $a$. Set $a$ and $b$ yourself.' },
    ],
    controls: [slider('a', 'a', 0.5, 6, 0.1, 3, n1), slider('b', 'b', 0.25, 2, 0.05, 0.6, n2)],
    draw(g, at, v) {
      const end = at(5), a = mix(2 + 3 * at(3), v.a, end), b = mix(0.5 + 0.7 * at(2), v.b, end), f = bump(a, b), p = 1 / b, H = a / (b * Math.E);
      g.panel([34, 14, 352, 214], [0, 9, 0, 3.4], () => {
        g.line([[0, 0], [9, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 3.4]], { c: 'soft', w: 1.5 }); g.plot(bump(2, 0.5), 0, 9, { c: 'soft', w: 1.5, o: 0.7 * Math.max(at(2), end) }); g.plot((x) => (f(x) > 4 ? NaN : f(x)), 0, 9, { c: 'blue', w: 3, n: 200, upto: Math.max(0.02, at(0)) });
        if (H < 3.4) { g.line([[p, 0], [p, H * at(1)]], { c: 'green', w: 2, dash: true, o: at(1) }); g.dot([p, H], { r: 5, c: 'green', o: at(1) }); }
        const z = Math.max(at(4), end); if (2 * p < 9) { g.line([[2 * p, 0], [2 * p, f(2 * p) * z]], { c: 'pink', w: 2, dash: true, o: z }); g.dot([2 * p, f(2 * p)], { r: 5, c: 'pink', o: z }); }
      }, true);
      hud(g); range(8, (i) => i + 1).forEach((i) => g.text(String(i), [34 + (352 * i) / 9, 240], { size: 12, c: 'soft' }));
      g.text(`a = ${n1(a)}   b = ${n2(b)}`, [20, 264], { align: 'left', size: 14, bold: true, c: 'blue', o: at(1) }); g.text(`peak at ${n2(p)}, height ${n2(H)}`, [384, 264], { align: 'right', size: 14, bold: true, c: 'green', o: at(1) }); g.text(`falls fastest at ${n2(2 * p)}`, [384, 287], { align: 'right', size: 13, c: 'pink', o: Math.max(at(4), end) });
    },
  },
  '16.2': {
    title: 'Speeding up or slowing down',
    beats: [
      { say: 'Below, a toy train on a track. Above, its velocity: positive to the right, negative to the left.' },
      { say: 'The velocity is positive and falls. The train runs to the right, more and more slowly.', move: 5 },
      { say: 'Now the velocity is negative and still falls: $-1$, then $-2$. The train runs to the left, faster and faster. The acceleration is still negative, but now it speeds the train up.', move: 5 },
      { say: 'The velocity is negative and rises towards 0. The train still runs to the left, but it slows down.', move: 5 },
      { say: 'Positive and rising: to the right, and faster.', move: 5 },
      { say: 'So look at both signs. Velocity and acceleration of the same sign: faster. Opposite signs: slower. Speed is the size of the velocity.', move: 4 },
      { say: 'Move the time, and shift the curve. In which stretches is the train slowing down?' },
    ],
    controls: [slider('t', 'time', 0, 8, 0.05, 1, n2), slider('c', 'first stop at', 0.5, 3.5, 0.25, 2, n2)],
    draw(g, at, v) {
      const end = at(6), c = mix(2, v.c, end), f = vel(c), stops = [0, 2, 4, 6, 7.4], t = end ? mix(7.4, v.t, end) : stops[0] + 2 * at(1) + 2 * at(2) + 2 * at(3) + 1.4 * at(4), F = (x) => x ** 3 / 6 - ((2 * c + 4) / 4) * x * x + (c * (c + 4) * x) / 2, y = f(t), acc = t - c - 2, slow = y * acc < 0, word = Math.abs(y) < 0.05 ? 'turning' : Math.abs(acc) < 0.02 ? 'fastest to the left' : slow ? 'slowing down' : 'speeding up', still = !/ing [du]/.test(word), n = (x) => n1(x).replace('-', '−'), col = (x) => (f(x) * (x - c - 2) < 0 ? 'red' : 'green'), paint = Math.max(at(5), end), pos = 2 + F(t) * 0.3;
      g.panel([34, 14, 352, 170], [0, 8, -2.6, 8.4], () => {
        g.line([[0, 0], [8, 0]], { c: 'soft', w: 1.5 }); g.plot(f, 0, 8, { c: 'blue', w: 3, upto: Math.max(0.02, at(0)) });
        if (paint > 0) range(80, (i) => i / 10).forEach((x) => { if (x / 8 < paint) g.line([[x, f(x)], [x + 0.1, f(x + 0.1)]], { c: col(x + 0.05), w: 5 }); });
        g.line([[t, 0], [t, y]], { c: 'yellow', w: 3, o: at(0) }); g.dot([t, y], { r: 6, c: 'yellow', o: at(0) });
      }, true);
      hud(g); range(7, (i) => i + 1).forEach((i) => g.text(String(i), [34 + 44 * i, 196], { size: 12, c: 'soft' })); g.text('velocity', [150, 24], { align: 'left', size: 12, c: 'blue' });
      const X = (p) => 30 + 340 * Math.min(1, Math.max(0, p / 8)); g.line([[20, 246], [386, 246]], { c: 'soft', w: 3 }); g.rect(X(pos) - 13, 228, 26, 15, { c: 'yellow', w: 2, fill: 0.6 }); const L = Math.max(-60, Math.min(60, y * 11)); if (Math.abs(L) > 6) g.arrow([X(pos), 220], [X(pos) + L, 220], { c: 'yellow', w: 2.5, o: at(0) });
      g.text(`velocity ${n(y)}`, [20, 280], { align: 'left', size: 14, c: 'yellow', o: at(0) }); g.text(`acceleration ${n(acc)}`, [125, 280], { align: 'left', size: 14, c: 'soft', o: at(1) }); g.text(word, [384, 280], { align: 'right', size: 14, bold: true, c: still ? 'soft' : slow ? 'red' : 'green', o: at(1) });
    },
  },
};
