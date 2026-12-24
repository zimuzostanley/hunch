// Chapter 12, more lessons: what residuals show, a line by hand, a slope in words, curves made straight, the error of a slope.
import { PIX, range, mean, normals, uniforms, fix, to, during, mix, clamp, through, tReach } from './kit.js';
import { tag, sheet, turn, frame, curve, fit } from './draw.js';

const RX = range(0, 44).map((i) => 0.4 + (9.2 * i) / 44), RZ = normals(12501, 45), FOUR = [[1, 3], [2, 4], [4, 8], [5, 9]];
const LX = uniforms(12801, 40).map((u) => 10 ** (0.1 + 1.85 * u)), LZ = normals(12802, 40), SZ = normals(12901, 9 * 40);

export default {
  12.5: {
    title: 'Look at what the line leaves over',
    beats: [
      { say: 'A line through a cloud. The interesting part is what it leaves over: for each point, its height above or below the line. These are the residuals.' },
      { say: 'Lay the line flat and plot only the residuals. If all is well there is nothing to see: an even band around 0, with no shape.', move: 3 },
      { say: 'Suppose the truth bends. In the cloud it hardly shows. In the residuals it is a clear arch: low, high, low. A line was the wrong shape.', move: 3 },
      { say: 'Suppose the scatter grows with $x$ (heteroscedastic data). The residuals open like a funnel. The line is still fine, but its standard errors are not.', move: 3 },
      { say: 'Four things to check, LINE for short: Linear average, Independent errors, Normal errors, Equal spread. The first, third and fourth can be seen.' },
      { say: 'Independence can’t be seen here. If the points come from 4 people, or day after day, ask how they were collected.' },
      { say: 'Bend the truth or let the noise grow. How small a bend can you still find in the lower picture but not in the upper?' },
    ],
    controls: [{ id: 'b', label: 'bend', min: -1, max: 1, step: 0.05, value: 0.4 }, { id: 'f', label: 'noise grows', min: 0, max: 1, step: 0.05, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), b = through([0, 0.9, 0, 0, v.b], [at(2), at(3), at(4), e]), f = through([0, 0, 1, 0, v.f], [at(2), at(3), at(4), e]), ys = RX.map((x, i) => 3 + 1.6 * x - b * 0.16 * (x - 5) ** 2 + b * 1.2 + RZ[i] * mix(1, 0.15 + 0.28 * x, f)), [p, q] = fit(RX, ys), res = ys.map((y, i) => y - p - q * RX[i]), X = to(0, 10, 40, 380), Y = to(0, 23, 142, 14), R = to(-5, 5, 280, 176), t = at(1);
      frame(g, 40, 380, 142, 14, '', ''); tag(g, 'y', 30, 20); g.line([[X(0), Y(p)], [X(10), Y(p + 10 * q)]], { c: 'yellow', w: 2.5, o: at(0) }); RX.forEach((x, i) => { g.line([[X(x), Y(ys[i])], [X(x), Y(p + q * x)]], { c: 'pink', w: 1.5, o: turn(at(0), i, 45) * (1 - 0.4 * t) }); g.dot([X(x), Y(ys[i])], { c: 'blue', r: 3.2 }); });
      if (t > 0) { g.line([[40, R(0)], [380, R(0)]], { c: 'yellow', w: 2, o: t }); g.line([[40, 176], [40, 280]], { c: 'soft', w: 1.5, o: t }); tag(g, 'residuals', 46, 166, { align: 'left', c: 'pink', o: t }); tag(g, 'x', 380, 292, { o: t }); RX.forEach((x, i) => { const y = mix(Y(ys[i]), R(clamp(res[i], -5, 5)), during(t, 0, 0.9)); g.line([[X(x), y], [X(x), mix(Y(p + q * x), R(0), during(t, 0, 0.9))]], { c: 'pink', w: 1.2, o: 0.5 * t }); g.dot([X(x), y], { c: 'pink', r: 3.4, o: t }); }); }
      const w = (s, o, c) => g.text(s, [380, 160], { size: 14, bold: true, c, align: 'right', o }); w('no shape: fine', t * (1 - at(2)), 'green'); w('an arch: not a line', at(2) * (1 - at(3)), 'red'); w('a funnel: spread not equal', at(3) * (1 - at(4)), 'red'); w('Linear  Independent  Normal  Equal', at(4) * (1 - at(5)), 'green'); const o5 = at(5) * (1 - e); if (o5 > 0) RX.forEach((x, i) => g.dot([X(x), R(clamp(res[i], -5, 5))], { c: ['blue', 'yellow', 'green', 'red'][(i * 7) % 4], r: 4.2, o: o5 * turn(at(5), i, 45) })); w('whose points are they?', o5, 'yellow');
    },
  },
  12.6: {
    title: 'A least squares line by hand',
    beats: [
      { say: 'Four points: (1, 3), (2, 4), (4, 8) and (5, 9). The best line can be worked out on paper in five short steps.' },
      { say: 'First the means: $\\bar x = 3$ and $\\bar y = 6$. The line always goes through this point, so only its slope is missing.' },
      { say: 'Measure every point from there. In $x$ they lie at −2, −1, 1, 2. In $y$ at −3, −2, 2, 3.' },
      { say: 'Multiply each pair and add: $S_{xy} = 6 + 2 + 2 + 6 = 16$. These are the areas of the boxes. Square the $x$ parts and add: $S_{xx} = 10$.', move: 3 },
      { say: 'The slope is $b_1 = \\frac{16}{10} = 1.6$. Then $b_0 = 6 - 1.6 \\times 3 = 1.2$. So $\\hat y = 1.2 + 1.6x$.' },
      { say: 'How good is it? What is left over: 0.2, −0.4, 0.4, −0.2, with squares adding to 0.4. All of $y$ had 26. So $R^2 = 1 - \\frac{0.4}{26} = 0.985$.' },
      { say: 'Move the last point up and down. Its box changes, and with it the slope. By how much per step?' },
    ],
    controls: [{ id: 'y', label: 'height of the last point', min: 1, max: 12, step: 0.5, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), P = FOUR.map(([x, y], i) => [x, i === 3 ? mix(y, v.y, e) : y]), xs = P.map((p) => p[0]), ys = P.map((p) => p[1]), mx = mean(xs), my = mean(ys), sxy = P.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0), [b0, b1] = fit(xs, ys), X = to(0, 6, 34, 214), Y = to(0, 12.5, 262, 16); frame(g, 34, 214, 262, 14); [1, 2, 3, 4, 5].forEach((k) => tag(g, String(k), X(k), 276)); [3, 6, 9, 12].forEach((k) => tag(g, String(k), 26, Y(k), { align: 'right' }));
      g.line([[X(mx), 16], [X(mx), 262]], { c: 'green', w: 1.5, dash: true, o: at(1) }); g.line([[34, Y(my)], [214, Y(my)]], { c: 'green', w: 1.5, dash: true, o: at(1) }); P.forEach(([x, y], i) => { const o = turn(at(3), i, 4) * (1 - 0.6 * at(4) + 0.4 * e), pos = (x - mx) * (y - my) >= 0; g.rect(Math.min(X(mx), X(x)), Math.min(Y(my), Y(y)), Math.abs(X(x) - X(mx)), Math.abs(Y(y) - Y(my)), { c: pos ? 'yellow' : 'red', w: 1.5, fill: 0.22, o }); }); g.line([[X(0.2), Y(b0 + 0.2 * b1)], [X(5.9), Y(b0 + 5.9 * b1)]], { c: 'pink', w: 3, o: at(4), upto: at(4) }); P.forEach(([x, y], i) => { g.line([[X(x), Y(y)], [X(x), Y(b0 + b1 * x)]], { c: 'red', w: 3, o: at(5) }); g.dot([X(x), Y(y)], { c: 'blue', r: 6, o: turn(at(0), i, 4) }); }); g.dot([X(mx), Y(my)], { c: 'green', r: 5, o: at(1) });
      const f = (x) => fix(x, Math.abs(x % 1) > 0.01 ? 1 : 0); sheet(g, 222, 10, [26, 36, 38, 38, 38], 24, [['x', 'y', 'dx', 'dy', 'dx·dy'], ...P.map(([x, y]) => [f(x), f(y), f(x - mx), f(y - my), f((x - mx) * (y - my))])], { size: 13, cell: (i, j) => ({ c: !i ? 'soft' : j === 4 ? 'yellow' : j > 1 ? 'green' : 'ink', o: j < 2 ? turn(at(0), i, 5) : j < 4 ? at(2) : turn(at(3), i, 5) }) }); const L = (y, s, c, o) => g.text(s, [226, y], { size: 14, bold: true, c, align: 'left', o }); L(152, `means ${f(mx)} and ${fix(my, my % 1 ? 2 : 0)}`, 'green', at(1)); L(174, `Sxy = ${f(sxy)},  Sxx = 10`, 'yellow', at(3)); L(196, `slope ${fix(b1, 2)}`, 'pink', at(4)); L(218, `ŷ = ${fix(b0, 1)} ${b1 < 0 ? '−' : '+'} ${fix(Math.abs(b1), 2)}x`, 'pink', at(4)); const sse = P.reduce((s, [x, y]) => s + (y - b0 - b1 * x) ** 2, 0), sst = P.reduce((s, [, y]) => s + (y - my) ** 2, 0); g.text(`R² = 1 − ${fix(sse, 1)}/${fix(sst, sst % 1 ? 1 : 0)} = ${fix(1 - sse / sst, 3)}`, [226, 244], { size: 12.5, bold: true, c: 'red', align: 'left', o: at(5) });
    },
  },
  12.7: {
    title: 'What a slope says, and where it stops',
    beats: [
      { say: 'Two hundred flats, from 20 to 80 m². The line is $\\hat y = 300 + 12x$, with rent in pounds. How do you read out the 12?' },
      { say: 'Flats that are 1 m² larger cost £12 more on average. It compares different flats. It does not say that building on 1 m² brings you £12.' },
      { say: 'The 300 would be the rent of a flat of 0 m². There is none. The intercept only holds the line at the right height.' },
      { say: 'Change the unit, and only the number changes: per 10 m² it is £120. $R^2$ and the $t$ of the slope stay as they were.' },
      { say: 'What about 200 m²? The line says £2,700. But no flat near that size was ever seen. This is extrapolation. The formula does not know this, and gives you no warning.', move: 3 },
      { say: 'The rent may level off out there, or shoot up. All these curves fit the data alike. An interval around the line doesn’t cover that risk.' },
      { say: 'Move the size you ask about. At which point do you leave what the data can tell you?' },
    ],
    controls: [{ id: 'x', label: 'floor area, m²', min: 0, max: 220, step: 5, value: 120 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), out = at(4), X = to(0, 220, 44, 384), Y = to(0, 3200, 256, 24), x0 = through([50, 0, 50, 200, v.x], [at(2), at(3), out, e]), z = normals(12701, 200), u = uniforms(12702, 200), seen = x0 >= 20 && x0 <= 80; g.rect(X(20), 24, X(80) - X(20), 232, { c: 'green', w: 0, fill: 0.1, o: Math.max(out, at(2) * 0.6) }); frame(g, 44, 384, 256, 24); [0, 1000, 2000, 3000].forEach((k) => tag(g, k ? `£${k / 1000}k` : '0', 38, Y(k), { align: 'right' })); [0, 50, 100, 150, 200].forEach((k) => tag(g, String(k), X(k), 270)); tag(g, 'floor area, m²', 384, 286, { align: 'right' });
      u.forEach((q, i) => { const x = 20 + 60 * q; g.dot([X(x), Y(300 + 12 * x + 110 * z[i])], { c: 'blue', r: 2.6, o: 0.8 * turn(at(0), i, 200) }); }); g.line([[X(20), Y(540)], [X(80), Y(1260)]], { c: 'yellow', w: 3, o: at(0) }); g.line([[X(0), Y(300)], [X(20), Y(540)]], { c: 'yellow', w: 2.5, dash: true, o: at(2) }); g.line([[X(80), Y(1260)], [X(mix(80, 220, out)), Y(300 + 12 * mix(80, 220, out))]], { c: 'yellow', w: 2.5, dash: true, o: out }); const w = at(5); [(x) => 1260 + 1000 * (1 - Math.exp(-(x - 80) / 82)) * 0.8, (x) => 1260 + 12 * (x - 80) + 0.05 * (x - 80) ** 2].forEach((f) => curve(g, X, (y) => Math.max(24, Y(y)), f, 80, mix(80, f(200) > 3200 ? 190 : 220, w), { c: 'red', w: 2, o: w }));
      const o1 = at(1) * (1 - at(2)), big = at(3) * (1 - out), st = Math.max(o1, big); g.line([[X(50), Y(900)], [X(60), Y(900)], [X(60), Y(1020)]], { c: 'pink', w: 3, o: st }); g.text(big > 0.5 ? '10 m² more: £120 more' : '1 m² more: £12 more', [X(88), Y(860)], { size: 14, bold: true, c: 'pink', align: 'left', o: st }); g.text('300 at 0 m²: no such flat', [X(84), Y(300)], { size: 13, bold: true, c: 'pink', align: 'left', o: at(2) * (1 - at(3)) }); const q = Math.max(at(2) * (1 - at(3)), out); g.dot([X(x0), Y(300 + 12 * x0)], { c: seen ? 'green' : 'red', r: 7, o: q }); const pound = Math.round(300 + 12 * x0).toLocaleString('en-GB'); g.text(`£${pound}${seen ? '' : ', unchecked'}`, [380, 214], { size: 15, bold: true, c: seen ? 'green' : 'red', align: 'right', o: out }); tag(g, 'data', X(50), 34, { c: 'green', o: out });
    },
  },
  12.8: {
    title: 'Logs straighten curves',
    beats: [
      { say: 'Rent against floor area for many buildings, from tiny to vast. Most points crowd into one corner, and the trend bends.' },
      { say: 'Suppose the rule is a power: $y = 4x^{0.7}$. Take logs of both sides: $\\log y = \\log 4 + 0.7\\log x$. That is a straight line in $\\log x$ and $\\log y$.' },
      { say: 'So stretch both axes to log scales, on which each step multiplies by ten. The crowd spreads out, and the curve becomes a line.', move: 4 },
      { say: 'In this log-log line the slope is the power, 0.7, also called the elasticity: 1% more $x$ goes with 0.7% more $y$. Ten times $x$ gives $10^{0.7} = 5$ times $y$.' },
      { say: 'If only $\\log y$ is straight against plain $x$, then $y$ grows by a fixed factor with each step. If only $\\log x$, each factor of ten adds a fixed amount.' },
      { say: 'The noise changes too: what was “times or divided by” becomes “plus or minus”. Coming back, the line gives the median of $y$, not its mean.' },
      { say: 'Choose the power, and how far the axes are stretched. What does a power of 1 look like, and one above 1?' },
    ],
    controls: [{ id: 'p', label: 'power', min: 0.2, max: 1.5, step: 0.1, value: 1.2 }, { id: 's', label: 'axes: plain to log', min: 0, max: 1, step: 0.05, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(0.7, v.p, e), s = mix(at(2), v.s, e), f = (x) => 4 * x ** p, top = Math.max(150, f(100) * 1.35), ln = (x, hi) => mix(x / hi, Math.log10(x) / Math.log10(hi), s), X = (x) => 48 + 330 * ln(Math.max(x, 1), 100), Y = (y) => 252 - 216 * ln(Math.max(y, 1), top); frame(g, 48, 380, 252, 28); (s > 0.5 ? [1, 3, 10, 30, 100] : [20, 40, 60, 80, 100]).forEach((k) => tag(g, String(k), X(k), 266)); (s > 0.5 ? [1, 10, 100, 1000] : [50, 100, 500, 1000]).filter((k) => k <= top).forEach((k) => tag(g, String(k), 42, Y(k), { align: 'right' })); tag(g, 'floor area', 380, 284, { align: 'right' }); tag(g, 'rent', 48, 16, { align: 'left' }); tag(g, s > 0.5 ? 'log axes' : 'plain axes', 380, 16, { align: 'right', c: 'yellow', size: 13 });
      LX.forEach((x, i) => { const y = f(x) * 10 ** (0.09 * LZ[i]); if (y < top) { g.line([[X(x), Y(y)], [X(x), Y(f(x))]], { c: 'red', w: 1.5, o: at(5) * (1 - e) }); g.dot([X(x), Y(y)], { c: 'blue', r: 3.6, o: turn(at(0), i, 40) }); } }); g.line(range(0, 80).map((i) => 10 ** (i / 40)).map((x) => [X(x), Y(f(x))]), { c: 'yellow', w: 2.5, o: at(1), upto: at(1) });
      const o3 = Math.max(at(3) * (1 - at(4)), 0); g.line([[X(4), Y(f(4))], [X(40), Y(f(4))], [X(40), Y(f(40))]], { c: 'pink', w: 3, o: o3 }); g.text('× 10', [(X(4) + X(40)) / 2, Y(f(4)) + 14], { size: 14, bold: true, c: 'pink', o: o3 }); g.text('× 5', [X(40) + 20, (Y(f(4)) + Y(f(40))) / 2], { size: 14, bold: true, c: 'pink', o: o3 }); const o4 = at(4) * (1 - at(5)); [['both logs', 'y = a xᵇ'], ['only log y', 'y = a bˣ'], ['only log x', 'y = a + b log x']].forEach(([w, q], i) => { const o = turn(o4, i, 3); g.text(w, [200, 186 + 20 * i], { size: 13, align: 'left', o, c: 'soft' }); g.text(q, [280, 186 + 20 * i], { size: 14, bold: true, c: 'green', align: 'left', o }); }); g.text('line = median of y', [374, 236], { size: 13, bold: true, c: 'red', align: 'right', o: at(5) * (1 - e) }); g.text(`slope ${fix(p, 1)}`, [70, 40], { size: 15, bold: true, c: 'yellow', align: 'left', o: s > 0.9 ? Math.max(at(3), e) : 0 });
    },
  },
  12.9: {
    title: 'How sure is the slope?',
    beats: [
      { say: 'Nine points scattered about a true line, in green. The fitted line, in yellow, is a little off. A new sample would give another one.', move: 3 },
      { say: 'Here are the lines from forty samples. They swing about the middle. The SD of their slopes is the standard error of the slope.', move: 3 },
      { say: 'It depends on two things: the noise $\\sigma$, and how far apart the $x$ lie: $\\text{SE} = \\frac{\\sigma}{\\sqrt{S_{xx}}}$, where $S_{xx}$ adds up the squared distances from $\\bar x$.' },
      { say: 'Push the $x$ together, and the lines swing wildly. Spread them out, and they hold still, like a plank on two distant posts.', move: 3.4 },
      { say: 'We don’t know $\\sigma$, so take the residual standard error: $s = \\sqrt{\\frac{\\text{SSE}}{n-2}}$. The line bends to the data with two numbers, so two degrees of freedom are gone.' },
      { say: 'Then $t = \\frac{b_1}{\\text{SE}}$ asks whether the slope could be 0, and $b_1 \\pm t \\times \\text{SE}$ gives its interval, with $n - 2$ degrees of freedom.' },
      { say: 'Set the noise and the spread of $x$. Which way is it cheaper to halve the error of a slope?' },
    ],
    controls: [{ id: 's', label: 'noise', min: 0.5, max: 4, step: 0.25, value: 2 }, { id: 'w', label: 'spread of x', min: 0.2, max: 1, step: 0.05, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const t7 = (this.t7 ??= tReach(0.95, 7)), e = at(6), s = mix(2, v.s, e), w = through([0.8, 0.22, 1, v.w], [during(at(3), 0, 0.5), during(at(3), 0.5, 1), e]), xs = range(0, 8).map((i) => 5 + (i - 4) * 1.15 * w), sxx = xs.reduce((a, x) => a + (x - 5) ** 2, 0), S = range(0, 39).map((k) => fit(xs, xs.map((x, i) => 3 + 1.2 * x + s * SZ[9 * k + i]))), X = to(0, 10, 34, 270), Y = to(-3, 21, 262, 20), j = Math.min(4, Math.floor(at(0) * 4.99)), k = at(1) > 0 ? 0 : j; frame(g, 34, 270, 262, 20, 'x', '');
      const L = ([a, b], o) => g.line([[X(0), Y(clamp(a, -3, 21))], [X(10), Y(clamp(a + 10 * b, -3, 21))]], o); S.forEach((q, i) => L(q, { c: 'yellow', w: 1.2, o: 0.45 * turn(at(1), i, 40) })); L([3, 1.2], { c: 'green', w: 3 }); L(S[k], { c: 'yellow', w: 3, o: at(0) }); xs.forEach((x, i) => { const y = 3 + 1.2 * x + s * SZ[9 * k + i], [a, b] = S[k]; g.line([[X(x), Y(y)], [X(x), Y(a + b * x)]], { c: 'red', w: 2, o: at(4) }); g.dot([X(x), Y(y)], { c: 'blue', r: 5 }); g.line([[X(x), 258], [X(x), 266]], { c: 'pink', w: 3, o: at(2) }); });
      const se = s / Math.sqrt(sxx), T = (y, a, c, o, z = 14) => g.text(a, [280, y], { size: z, bold: true, c, align: 'left', o }); T(40, `noise σ = ${fix(s, 1)}`, 'blue', at(2)); T(62, `Sxx = ${fix(sxx, 1)}`, 'pink', at(2)); T(88, `SE = ${fix(se)}`, 'yellow', at(2), 17); const sse = xs.reduce((a, x, i) => a + (3 + 1.2 * x + s * SZ[9 * k + i] - S[k][0] - S[k][1] * x) ** 2, 0), sh = Math.sqrt(sse / 7), seh = sh / Math.sqrt(sxx); T(126, 'from this sample:', 'soft', at(4), 12); T(146, `s = ${fix(sh)}`, 'red', at(4)); T(168, `slope ${fix(S[k][1])}`, 'yellow', at(5)); T(190, `t = ${fix(S[k][1] / seh, 1)}`, 'yellow', at(5)); T(212, `${fix(S[k][1] - t7 * seh)} to ${fix(S[k][1] + t7 * seh)}`, 'green', at(5)); T(232, '7 degrees of freedom', 'soft', at(4), 11);
    },
  },
};
