// Chapter 2: steps, ramps and sifting out of one impulse, and what happens to time inside the brackets.
import { eq, floorLine, fx, max, mix, pixels, range, slider, stems, word } from './lib.js';

const X = [2, -1, 3, 1, -2, 0, 2, 3, -1, 1];
export default {
  2.1: {
    title: 'Everything from one impulse', ...pixels,
    beats: [
      { say: 'The unit impulse is the simplest signal there is: 1 at time 0, and 0 at every other time.' },
      { say: 'Keep a running total of it. The total is 0, then 1 for ever after. That is the unit step.' },
      { say: 'Now keep a running total of a step that starts one sample later. It climbs 0, 1, 2, 3. That is the ramp.' },
      { say: 'Differences undo totals. Take each value minus the one before it, and the ramp gives back the late step.' },
      { say: 'Here is any signal at all. Each sample is an impulse, moved to its place and scaled to its height.' },
      { say: 'Multiply the signal by a single impulse. Every product is 0 except one, so the sum is the value at that place.' },
      { say: 'Move the impulse. Whatever the signal, the sum hands back one value. This is called sifting.' },
    ],
    controls: [slider('k', 'place of the impulse', 0, 9, 1, 6)],
    draw(g, at, v) {
      const a = 1 - at(4), b = at(4), ns = range(10, (i) => i - 3), n0 = -3.6, n1 = 6.6, look = mix(1, 6, at(3)), k = Math.round(mix(2, v.k, at(6)));
      const row = (y, h, top, ys, o, upto, c, each) => g.panel([84, y, 296, h], [n0, n1, -0.12 * top, top * 1.12], () => { floorLine(g, n0, n1, o); stems(g, ys, { x: (i) => ns[i], upto, c, o, each }); });
      if (a > 0) {
        row(22, 62, 1, ns.map((n) => (n === 0 ? 1 : 0)), a, at(0), 'blue'); row(100, 62, 1, ns.map((n) => (n >= 0 ? 1 : 0)), a * (at(1) ? 1 : 0), at(1), 'green'); row(178, 86, 6, ns.map((n) => Math.max(0, n)), a * (at(2) ? 1 : 0), at(2), 'yellow');
        const s = 296 / (n1 - n0), q = Math.round(look), px = (n) => 84 + (n - n0) * s, py = (h) => 178 + 86 * (1 - (h + 0.72) / 7.44), o = a * (at(3) ? 1 : 0); g.line([[px(q - 1), py(q - 1)], [px(q), py(q - 1)]], { c: 'pink', w: 2, dash: true, o }); g.line([[px(q), py(q - 1)], [px(q), py(q)]], { c: 'pink', w: 5, o }); word(g, '1', px(q) + 9, (py(q) + py(q - 1)) / 2, { c: 'pink', bold: true, o });
        word(g, 'impulse', 14, 40, { c: 'blue', o: a * at(0) }); word(g, 'step', 14, 118, { c: 'green', o: a * at(1) }); word(g, 'ramp', 14, 200, { c: 'yellow', o: a * at(2) }); [-2, 0, 2, 4, 6].forEach((n) => word(g, fx(n), px(n), 276, { align: 'center', size: 12, o: a * at(0) }));
      }
      if (b > 0) {
        const six = (y, h, lo, hi, ys, o, upto, c, each) => g.panel([84, y, 296, h], [-0.6, 9.6, lo, hi], () => { floorLine(g, -0.6, 9.6, o); stems(g, ys, { upto, c, o, each }); }), p = at(5);
        six(22, 96, -2.4, 3.4, X, 1, at(4), 'blue', (i) => (i === k && p ? { c: 'yellow', r: 6 } : {})); six(132, 44, -0.15, 1.2, range(10, (i) => (i === k ? 1 : 0)), p ? 1 : 0, p * 2, 'pink'); six(190, 76, -2.4, 3.4, X.map((x, i) => (i === k ? x : 0)), p ? 1 : 0, p, 'yellow');
        X.forEach((_, i) => word(g, i, 84 + ((i + 0.6) * 296) / 10.2, 268, { align: 'center', size: 12, c: i === k ? 'pink' : 'soft', o: p })); word(g, 'signal', 14, 60, { c: 'blue', o: b }); word(g, 'impulse', 14, 154, { c: 'pink', o: p }); word(g, 'product', 14, 220, { c: 'yellow', o: p }); word(g, `sum of the products: ${fx(X[k])}`, 232, 286, { align: 'center', c: 'yellow', o: p });
      }
    },
  },
  2.2: {
    title: 'What happens inside the brackets', ...pixels,
    beats: [
      { say: 'A signal $x(t)$ with two landmarks. The climb starts at 1, and the drop comes at 3.' },
      { say: 'Now $x(2t)$. The drop comes when the inside, $2t$, equals 3. That is at 1.5, so the signal is squeezed.' },
      { say: 'And $x(t + 2)$? The inside equals 1 when $t = -1$. Adding inside the brackets moves the signal earlier.' },
      { say: 'For $x(-t)$ the inside equals 3 at $t = -3$. The signal runs backwards.' },
      { say: 'With several changes at once, don’t guess the order. Ask where the inside equals each landmark. This is $x(-2t + 4)$.' },
      { say: 'Set $a$ and $b$ in $x(at + b)$. Work out both landmarks before you look.' },
    ],
    controls: [slider('a', 'a', 0, 3, 1, 1, (i) => ['−2', '−1', '1', '2'][i]), slider('b', 'b', -4, 4, 1, -2)],
    draw(g, at, v) {
      const stops = [[1, 0], [2, 0], [1, 2], [-1, 0], [-2, 4], [[-2, -1, 1, 2][v.a], v.b]], marks = stops.map(([a, b]) => [(1 - b) / a, (3 - b) / a]); let p = marks[0], i = 0; for (let j = 1; j < 6; j++) if (at(j) > 0) { p = mix(marks[j - 1], marks[j], at(j)); i = j; }
      const [a, b] = stops[i], shape = (y, [s, d], c, o, up = 1) => g.panel([20, y, 360, 84], [-7.5, 7.5, -0.15, 2.3], () => { floorLine(g, -7.5, 7.5, o); g.line([[s, 0], [d, 2], [d, 0]], { c, w: 3, o, upto: up }); g.dot([s, 0], { c: 'pink', r: 5, o }); g.dot([d, 2], { c: 'green', r: 5, o: up >= 1 ? o : 0 }); }), px = (t) => 20 + (t + 7.5) * 24;
      shape(30, marks[0], 'blue', 1, at(0)); eq(g, 'x(t)', 20, 22, { c: 'blue', o: at(0) }); word(g, '1', px(1), 124, { align: 'center', c: 'pink', o: at(0) }); word(g, '3', px(3), 124, { align: 'center', c: 'green', o: at(0) });
      const o = at(1), inside = `${a === 1 ? '' : a === -1 ? '-' : a}t${b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : ''}`; shape(150, p, 'yellow', o); eq(g, `x(${inside})`, 20, 135, { c: 'yellow', o });
      word(g, fx(p[0], 1), px(p[0]), 242, { align: 'center', c: 'pink', o }); word(g, fx(p[1], 1), px(p[1]), 256, { align: 'center', c: 'green', o });
      eq(g, `${inside} = 1 \\text{ at } t = ${fx(marks[i][0], 1).replace('−', '-')}`, 20, 282, { c: 'pink', size: 14, o }); eq(g, `${inside} = 3 \\text{ at } t = ${fx(marks[i][1], 1).replace('−', '-')}`, 216, 282, { c: 'green', size: 14, o });
    },
  },
  2.3: {
    title: 'An impulse in continuous time', ...pixels,
    beats: [
      { say: 'A block 1 wide and 1 tall. Its area is 1.' },
      { say: 'Make it half as wide and twice as tall. The area is still 1.' },
      { say: 'Keep going. In the end there is no width left, only an area of 1 at a single moment. That is the impulse $\\delta(t)$, drawn as an arrow.' },
      { say: 'Go back to the wide block and multiply a signal by it. Outside the block the product is 0, so only the shaded stretch counts.' },
      { say: 'The block has area 1. So the area under the product is the average of the signal over that stretch.' },
      { say: 'Now narrow the block again. The average closes in on the signal’s value at that one moment. An impulse picks out one value.' },
      { say: 'It only works if the impulse is inside the range you integrate over. End the range before it, and the answer is 0.' },
      { say: 'Move the impulse and the end of the range. Which values can you pick out?' },
    ],
    controls: [slider('c', 'place of the impulse', 0.5, 5.5, 0.25, 4, (x) => fx(x)), slider('e', 'end of the range', 1.1, 5.85, 0.25, 5.1, (x) => fx(x))],
    draw(g, at, v) {
      const end = at(7), thin = max(at(2) * (1 - at(3)), at(5)), w = mix(mix(1, 0.5, at(1)) * (1 - at(3)) + at(3), 0.2, Math.min(1, thin * 1.6)), arrow = max(0, (thin - 0.7) / 0.3), c = mix(2, v.c, end), stop = mix(mix(6, 1.4, at(6)), v.e, end), sig = at(3), f = (t) => 1.6 + 1.1 * Math.cos(2.2 * (t - 2)) + 0.3 * Math.sin(0.7 * (t - 2)), px = (t) => 20 + 60 * t, inside = c < stop;
      const n = 60, avg = range(n, (i) => f(c + w * ((i + 0.5) / n - 0.5))).reduce((s, y) => s + y, 0) / n, value = arrow > 0.5 ? f(c) : avg;
      if (sig) { g.panel([20, 34, 360, 84], [0, 6, 0, 3.1], () => { g.line([[0, 0.02], [6, 0.02]], { c: 'soft', w: 1.5, o: sig }); g.area(f, c - w / 2, c + w / 2, { c: 'yellow', o: sig * (1 - arrow) }); g.plot(f, 0, 6, { c: 'blue', upto: sig }); g.line([[c, 0], [c, f(c)]], { c: 'yellow', w: 4, o: arrow * sig }); g.dot([c, f(c)], { c: 'yellow', r: 6, o: arrow * sig }); }); }
      g.panel([20, 142, 360, 96], [0, 6, 0, 5.4], () => { g.line([[0, 0.03], [6, 0.03]], { c: 'soft', w: 1.5 }); g.rect(c - w / 2, 0, w * at(0), 1 / w, { c: 'pink', w: 2, fill: 0.3, o: 1 - arrow }); g.arrow([c, 0], [c, 4.4], { c: 'pink', w: 4, o: arrow }); });
      word(g, 'the signal', 20, 22, { c: 'blue', o: sig }); word(g, `area 1: ${fx(w)} wide, ${fx(1 / w)} tall`, 380, 134, { align: 'right', c: 'pink', o: at(0) * (1 - arrow) }); word(g, 'area 1, no width', 380, 134, { align: 'right', c: 'pink', o: arrow }); range(7, (t) => word(g, t, px(t) + (t === 0 ? 4 : t === 6 ? -4 : 0), 248, { align: 'center', size: 12, o: at(0) }));
      const o = at(6); g.line([[px(0), 262], [px(stop), 262]], { c: 'green', w: 4, o }); for (const [y0, y1] of [[34, 120], [146, 238]]) g.line([[px(stop), y0], [px(stop), y1]], { c: 'green', w: 1.5, dash: true, o }); word(g, arrow > 0.5 && (o || end) ? `integral over the green range: ${fx(inside ? value : 0)}` : arrow > 0.5 ? `the integral: ${fx(value)}, the value at ${fx(c)}` : `the integral: ${fx(value)}, the average`, 200, 284, { align: 'center', size: 15, c: inside ? 'yellow' : 'red', o: at(4) });
    },
  },
};
