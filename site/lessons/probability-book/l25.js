// Chapter 25: one staircase read across or read up; then a changing rate made by throwing points away.
import { PIX, clamp, fix, memo, mix, range, tour, uniforms } from './tools.js';

const main = [1.1, 1.9, 4.2, 5.6, 6.1, 7.9, 9.3];
const many = memo(() => { const u = uniforms(77, 36000), out = []; for (let k = 0; k < 6000; k++) { let t = 0; for (let i = 0; i < 4; i++) t -= Math.log(1 - u[6 * k + i]); out.push(t); } return out; });
const U = uniforms(41, 1200);

export default {
  '25.1': {
    title: 'Read across, or read up',
    beats: [
      { say: 'Events fall on a time line at random. On average there is one a minute.' },
      { say: 'Count them as they come. The count climbs one step at each event.' },
      { say: 'Read across at height 4: the stairs get there at the time of the fourth event. That is waiting.' },
      { say: 'Read up at time $t$: the height is the number of events so far. That is counting.' },
      { say: 'If the stairs are still below 4 at time $t$, the fourth event comes after $t$. These two sentences describe the same thing.' },
      { say: 'Move $t$. On the left is the exact chance for the count. On the right is the share among 6,000 simulated waits. Do they part?' },
    ],
    controls: [{ id: 't', label: 'time t', min: 0.5, max: 9.5, step: 0.1, value: 3, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), t = end > 0 ? tour(end, v.t, 7) : mix(8, 4.8, at(4)), X = (x) => 40 + x * 34, base = 200, Y = (n) => base - n * 21, u = at(1), n = main.filter((x) => x <= t).length;
      g.line([[40, base], [386, base]], { c: 'soft', w: 1.3 }); range(0, 10).forEach((k) => g.text(String(k), [X(k), base + 16], { size: 11.5, c: 'soft' })); range(1, 7).forEach((k) => g.text(String(k), [26, Y(k)], { size: 11.5, c: 'soft', o: u }));
      const P = [[X(0), Y(0)]]; main.forEach((x, i) => { if (x / 10 <= u) P.push([X(x), Y(i)], [X(x), Y(i + 1)]); }); P.push([X(10 * Math.max(u, 0)), P.at(-1)[1]]); if (u > 0) g.line(P, { c: 'blue', w: 2.6 });
      main.forEach((x, i) => g.dot([X(x), base], { c: 'red', r: 5 * clamp(at(0) * 9 - i) }));
      const a = Math.max(at(2), end); g.line([[40, Y(4)], [mix(40, X(main[3]), a), Y(4)]], { c: 'green', w: 2, dash: true, o: a }); if (a > 0.9) { g.line([[X(main[3]), Y(4)], [X(main[3]), base]], { c: 'green', w: 2, dash: true }); } g.text('fourth event', [X(main[3]), 230], { size: 12.5, bold: true, c: 'green', o: a });
      const b = Math.max(at(3), end); g.line([[X(t), base], [X(t), mix(base, 34, b)]], { c: 'yellow', w: 2.2, o: b }); g.text(`t = ${fix(t, 1)}`, [X(t), 22], { size: 13, bold: true, c: 'yellow', o: b }); g.dot([X(t), Y(n)], { c: 'yellow', r: 5, o: b });
      const s = Math.max(at(4), end), M = many(); if (end === 0) { g.text(n < 4 ? `count is ${n}, below 4` : `count is ${n}, not below 4`, [120, 268], { size: 13.5, bold: true, c: 'blue', o: b }); g.text(main[3] > t ? 'fourth is after t' : 'fourth is not after t', [300, 268], { size: 13.5, bold: true, c: 'green', o: s }); } else { const wait = M.filter((x) => x > t).length / 6000, m = Math.exp(-t) * (1 + t + (t * t) / 2 + t ** 3 / 6); g.text(`count below 4: ${fix(m, 2)}`, [120, 268], { size: 13.5, bold: true, c: 'blue' }); g.text(`fourth after t: ${fix(wait, 2)}`, [300, 268], { size: 13.5, bold: true, c: 'green' }); }
    },
  },
  '25.2': {
    title: 'Make any rate by throwing points away',
    beats: [
      { say: 'The rate of arrivals changes through the day, as the curve shows. How can you simulate such a stream?' },
      { say: 'Take a steady stream at the highest rate. Lift each arrival to a random height below the ceiling.', move: 2.4 },
      { say: 'Keep the points below the curve and throw the rest away. Where the curve is high, more survive.' },
      { say: 'Drop the survivors to the line. They are independent, and crowded exactly where the rate is high.', move: 2.2 },
      { say: 'Count those between two times: on average the count is the area under the curve there.' },
      { say: 'Make the peak sharper. The ceiling rises with it: what share of the points is thrown away?' },
    ],
    controls: [{ id: 'k', label: 'peak', min: 0, max: 6, step: 0.1, value: 1.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, 5.5) : 2, f = (x) => 1 + k * Math.exp(-(((x - 0.62) / 0.13) ** 2)) + 0.35 * k * Math.exp(-(((x - 0.22) / 0.09) ** 2)), top = 1 + k, X = (x) => 24 + 352 * x, base = 214, H = 160, Y = (y) => base - (y / Math.max(top, 3)) * H;
      const xs = range(0, 176).map((i) => i / 176), n = Math.round(46 * top), pts = range(0, n - 1).map((i) => ({ x: U[2 * i], y: U[2 * i + 1] * top })), lift = Math.max(at(1), end), sort = Math.max(at(2), end), drop = end > 0 ? 0 : at(3);
      g.line([[24, base], [376, base]], { c: 'soft', w: 1.4 }); g.line(xs.map((x) => [X(x), Y(f(x))]), { c: 'yellow', w: 2.6, upto: at(0) }); g.line([[24, Y(top)], [376, Y(top)]], { c: 'soft', w: 1.4, dash: true, o: lift });
      const A = end > 0 ? 0 : at(4), lo = 0.5, hi = 0.74; if (A > 0) g.poly([[X(lo), base], ...xs.filter((x) => x >= lo && x <= hi).map((x) => [X(x), Y(f(x))]), [X(hi), base]], { c: 'yellow', w: 1, fill: 0.3 * A });
      let keep = 0, inside = 0; if (lift > 0) pts.forEach((p) => { const ok = p.y < f(p.x); keep += ok; if (ok && p.x > lo && p.x < hi) inside++; g.dot([X(p.x), mix(base, Y(p.y), ok ? lift * (1 - drop) : lift)], { c: sort > 0.4 ? (ok ? 'green' : 'red') : 'blue', r: ok ? 2.9 : 2.6, o: ok ? 0.95 : (1 - 0.6 * sort) * (1 - 0.8 * drop) }); });
      g.text('time of day', [200, 234], { size: 12, c: 'soft' }); const area = xs.reduce((s, x) => s + f(x), 0) / 177;
      g.text(`kept ${keep} of ${n}`, [104, 266], { size: 14, bold: true, c: 'green', o: sort }); if (end > 0) g.text(`thrown away: ${fix(100 * (1 - area / top), 0)}% on average`, [278, 266], { size: 13, bold: true, c: 'red' }); else g.text(`here ${inside}, area ${fix((46 * xs.filter((x) => x >= lo && x <= hi).reduce((s, x) => s + f(x), 0)) / 177, 0)}`, [292, 266], { size: 14, bold: true, c: 'yellow', o: A });
    },
  },
};

