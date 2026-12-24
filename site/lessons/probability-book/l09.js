// Chapter 9: spreads add like the sides of a right triangle, averaging removes only private noise, and the Jensen gap.
import { PIX, bins, clamp, during, fix, memo, mix, normals, range, total, tour } from './tools.js';

const PAIR = memo(() => [normals(91, 1500), normals(92, 1500)]);
const RUNS = memo(() => range(1, 12).map((k) => ({ own: normals(930 + k, 400), shared: normals(960 + k, 1)[0] })));
const spread = (xs) => { const m = total(xs) / xs.length; return Math.sqrt(total(xs.map((x) => (x - m) ** 2)) / xs.length); };

export default {
  '9.1': {
    title: 'Spreads add at a right angle',
    beats: [
      { say: 'Two sources of noise. $X$ has standard deviation 3, drawn as a bar of length 3. $Y$ has standard deviation 4. How spread out is $X + Y$?' },
      { say: 'Not 7. Here are 1500 simulated sums: their standard deviation is close to 5. When $X$ happens to be high, $Y$ is just as likely to be low, so they often partly cancel.' },
      { say: 'What does add up is the variance. Put a square on each bar: areas 9 and 16.' },
      { say: 'Together they make 25, the square on a side of length 5. Independent spreads combine like the two short sides of a right triangle.' },
      { say: 'If $Y$ tends to move with $X$, the corner opens out and the long side grows, up to $3 + 4$. If it moves against $X$, the corner closes, down to $4 - 3$.' },
      { say: 'Slide the correlation. When is the sum less spread out than $Y$ alone? How would you hedge $X$ completely?' },
    ],
    controls: [{ id: 'c', label: 'correlation', min: -1, max: 1, step: 0.05, value: 0 }, { id: 't', label: 'spread of $Y$', min: 1, max: 5, step: 0.5, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), rho = end > 0 ? tour(end, v.c, v.c > 0 ? -0.8 : 0.8) : 0.75 * during(at(4), 0, 0.45) - 1.45 * during(at(4), 0.5, 1) + 0 * at(4), sy = end > 0 ? v.t : 4, u = 20, th = Math.acos(clamp(rho, -1, 1)), O = [120, 176], P = [O[0] + 3 * u, O[1]], tri = end > 0 ? 1 : at(3), sq = at(2) * (1 - at(4)) * (1 - end);
      const R = [P[0] + sy * u * Math.cos(th), P[1] - sy * u * Math.sin(th)], y0 = mix([190, 60], P, tri), y1 = mix([190 + sy * u, 60], R, tri), x0 = mix([40, 60], O, tri), x1 = mix([40 + 3 * u, 60], P, tri), s = Math.sqrt(9 + sy * sy + 6 * sy * rho);
      if (sq > 0) { const box = (a, b, c, o) => { const d = [b[0] - a[0], b[1] - a[1]], n = [d[1], -d[0]], w = c === 'yellow' ? -1 : 1; g.poly([a, b, [b[0] - w * n[0], b[1] - w * n[1]], [a[0] - w * n[0], a[1] - w * n[1]]], { c, fill: 0.22, w: 1.2, o }); }; box(x0, x1, 'blue', sq); box(y0, y1, 'pink', sq); box(O, R, 'yellow', sq * tri); g.text('9', [(x0[0] + x1[0]) / 2, (x0[1] + x1[1]) / 2 + 30], { size: 14, c: 'blue', bold: true, o: sq }); g.text('16', mix([230, 100], [P[0] + 40, P[1] - 40], tri), { size: 14, c: 'pink', bold: true, o: sq }); g.text('25', [(O[0] + R[0]) / 2 - 30, (O[1] + R[1]) / 2 - 24], { size: 14, c: 'yellow', bold: true, o: sq * tri }); }
      g.line([x0, x1], { c: 'blue', w: 5, o: at(0) }); g.line([y0, y1], { c: 'pink', w: 5, o: at(0) });
      g.text('X: 3', [70, 44], { size: 13, c: 'blue', o: at(0) * (1 - tri) }); g.text(`Y: ${fix(sy, 0)}`, [230, 44], { size: 13, c: 'pink', o: at(0) * (1 - tri) });
      g.line([O, R], { c: 'yellow', w: 5, o: tri }); const [a, b] = PAIR(), sums = a.map((x, i) => 3 * x + sy * (rho * x + Math.sqrt(Math.max(0, 1 - rho * rho)) * b[i])), h = bins(sums, -18, 18, 36), show = Math.max(at(1) * (1 - at(2)), at(4), end);
      h.forEach((c, i) => c && g.rect(20 + i * 10, 286 - Math.min(74, c * 0.42 * show), 9, Math.min(74, c * 0.42 * show), { c: 'blue', w: 0, fill: 0.55, o: show })); g.line([[20, 286], [380, 286]], { c: 'soft', w: 1.2, o: show });
      g.text(`1500 sums: ${fix(spread(sums), 2)}`, [386, 206], { size: 13, c: 'blue', align: 'right', o: show }); g.text(`SD of the sum: ${fix(s, 2)}`, [386, 20], { size: 15, bold: true, c: 'yellow', align: 'right', o: tri }); g.text(`correlation ${fix(rho, 2)}`, [386, 42], { size: 13, align: 'right', o: Math.max(at(4), end) });
      g.text(`X: 3`, [14, 20], { size: 13, c: 'blue', align: 'left', o: Math.max(at(4), end) }); g.text(`Y: ${fix(sy, 1)}`, [14, 40], { size: 13, c: 'pink', align: 'left', o: Math.max(at(4), end) });
    },
  },
  '9.2': {
    title: 'Averaging removes only the private noise',
    beats: [
      { say: 'Measure something whose true value is the middle line, again and again, and keep a running average. Early on it swings about; later it calms down.' },
      { say: 'Repeat the whole experiment twelve times. The averages start scattered and draw together.' },
      { say: 'How fast? The variance of a sum of $n$ independent errors is $n\\sigma^2$, and dividing by $n$ divides it by $n^2$. So the spread of the average is $\\sigma / \\sqrt n$: the yellow funnel.' },
      { say: 'From 1 to 4 readings the funnel halves. The next halving takes 16, then 64. Each further halving costs four times as much.' },
      { say: 'Now let every reading in one experiment share a hidden error, as with a badly set scale. Each average still settles, but on its own wrong value.' },
      { say: 'Slide the shared error. The funnel no longer closes. Which part of the error can more data remove?' },
    ],
    controls: [{ id: 'c', label: 'shared error', min: 0, max: 1, step: 0.05, value: 0.4 }, { id: 's', label: 'private error', min: 0.2, max: 1.5, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), sh = end > 0 ? tour(end, v.c, v.c > 0.5 ? 0 : 0.9) : 0.5 * at(4), s = end > 0 ? v.s : 1, X = (n) => 34 + (Math.log2(n) / Math.log2(400)) * 340, Y = (e) => 154 - clamp(e, -2.4, 2.4) * 50, marks = [1, 4, 16, 64, 256], ns = [...range(1, 20), ...range(1, 38).map((k) => 20 + k * 10)];
      g.line([[34, 154], [380, 154]], { c: 'soft', w: 1.5 }); g.text('true value', [380, 166], { size: 12, c: 'soft', align: 'right', o: 1 - at(2) }); marks.forEach((n) => g.text(String(n), [X(n), 284], { size: 12, c: 'soft', o: at(0) })); g.text('readings averaged', [386, 270], { size: 12, c: 'soft', align: 'right', o: at(0) });
      RUNS().forEach(({ own, shared }, k) => { const o = k ? at(1) : at(0); if (!o) return; let sum = 0; const acc = own.map((x) => (sum += x)); g.line(ns.map((n) => [X(n), Y(sh * shared + (s * acc[n - 1]) / n)]), { c: 'blue', w: k ? 1.4 : 2.4, o: k ? 0.65 * o : 1, upto: k ? at(1) : at(0) }); });
      [1, -1].forEach((d) => g.line(ns.map((n) => [X(n), Y(d * 2 * Math.sqrt(sh * sh + (s * s) / n))]), { c: 'yellow', w: 2.5, upto: end > 0 ? 1 : at(2), o: at(2) })); g.text('two standard deviations each way', [386, 20], { size: 12, c: 'yellow', align: 'right', o: during(at(2), 0.5, 1) });
      if (at(3) > 0 && end === 0) [1, 4, 16, 64].forEach((n, i) => { const o = during(at(3), i / 5, (i + 2) / 5) * (1 - at(4)); g.line([[X(n), Y(2 / Math.sqrt(n))], [X(n), Y(-2 / Math.sqrt(n))]], { c: 'pink', w: 3, o }); g.text(`${['σ', 'σ/2', 'σ/4', 'σ/8'][i]}`, [X(n) + 5, Y(2 / Math.sqrt(n)) - 12], { size: 13, bold: true, c: 'pink', align: 'left', o }); });
      if (sh > 0) [1, -1].forEach((d) => g.line([[34, Y(d * 2 * sh)], [380, Y(d * 2 * sh)]], { c: 'red', w: 1.5, dash: true, o: Math.max(at(4), end) })); g.text(`shared ${fix(sh, 2)}: never averaged away`, [386, 40], { size: 13, c: 'red', align: 'right', o: Math.max(at(4), end) });
      g.text(`after 400: ${fix(Math.sqrt(sh * sh + (s * s) / 400), 2)}`, [386, 60], { size: 13, bold: true, align: 'right', o: end });
    },
  },
  '9.3': {
    title: 'The gap between two averages',
    beats: [
      { say: '$X$ is 0 or 3, each half the time. Something you care about depends on it through a curve: here the square, $X^2$.' },
      { say: 'Average first, then square: the mean of $X$ is 1.5, and the curve there has height 2.25.' },
      { say: 'Square first, then average: the heights are 0 and 9, and their average is 4.5. It sits on the chord joining the two points.' },
      { say: 'A curve that bends upward runs below its chords, so the average height is always the larger. For the square, the gap is exactly the variance.' },
      { say: 'If the curve bends downward, the chord is below and the order flips. If it is straight, there is no gap at all.' },
      { say: 'Slide the weight, the spread and the bend. What must you do to close the gap without straightening the curve?' },
    ],
    controls: [{ id: 'p', label: 'chance of the upper value', min: 0, max: 1, step: 0.05, value: 0.5 }, { id: 'w', label: 'distance apart', min: 0, max: 4, step: 0.25, value: 3 }, { id: 'b', label: 'bend', min: -1, max: 1, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.9) : 0.5, w = end > 0 ? v.w : 3, bend = end > 0 ? v.b : 1 - 2 * Math.sin((Math.PI / 2) * during(at(4), 0, 1)), a = end > 0 ? 1.75 - w / 2 : 0, b = a + w, f = (x) => (bend >= 0 ? 0 : 0) + bend * x * x + (1 - bend) * 2.2 * x, X = (x) => 60 + x * 66, Y = (y) => 256 - y * 20, m = (1 - p) * a + p * b, fm = f(m), avg = (1 - p) * f(a) + p * f(b), hi = 3.9;
      const curve = range(0, 80).map((i) => -0.3 + (i / 80) * (hi + 0.3)).map((x) => [X(x), Y(f(x))]).filter((q) => q[1] > 6 && q[1] < 296);
      g.line([[30, Y(0)], [340, Y(0)]], { c: 'soft', w: 1.5 }); range(0, 4).forEach((k) => g.text(String(k), [X(k), Y(0) + 26], { size: 12, c: 'soft', o: at(0) }));
      g.line(curve, { c: 'blue', w: 3, upto: at(0) }); [[a, 1 - p], [b, p]].forEach(([x, q]) => { g.line([[X(x), Y(0)], [X(x), Y(f(x))]], { c: 'soft', w: 1.2, dash: true, o: at(0) }); g.dot([X(x), Y(f(x))], { c: 'ink', r: 4 + 5 * Math.sqrt(q), o: during(at(0), 0.4, 1) }); });
      g.line([[X(m), Y(0)], [X(m), Y(fm)]], { c: 'green', w: 2, o: at(1) }); g.dot([X(m), Y(fm)], { c: 'green', r: 6, o: at(1) });
      g.line([[X(a), Y(f(a))], [X(b), Y(f(b))]], { c: 'yellow', w: 2, upto: at(2), o: at(2) }); g.dot([X(m), Y(avg)], { c: 'yellow', r: 6, o: during(at(2), 0.5, 1) });
      g.line([[X(m), Y(fm)], [X(m), Y(avg)]], { c: 'red', w: 4, o: at(3) });
      g.text(`curve at the mean: ${fix(fm, 2)}`, [20, 20], { size: 13, c: 'green', align: 'left', o: at(1) }); g.text(`average height: ${fix(avg, 2)}`, [20, 40], { size: 13, c: 'yellow', align: 'left', o: at(2) }); g.text(`gap: ${fix(avg - fm, 2)}`, [20, 60], { size: 14, bold: true, c: 'red', align: 'left', o: at(3) }); g.text(`variance: ${fix(p * (1 - p) * w * w, 2)}`, [20, 80], { size: 13, align: 'left', o: at(3) });
    },
  },
};
