// Chapter 12: why predictions are less extreme than what they start from, why far-out points steer a line, and how well a line and a new case are known.
import { PIX, range, total, mean, fix, to, ruler, normals, during, mix, through, bell } from './kit.js';

const fit = (ps, w = ps.map(() => 1)) => { const W = total(w), mx = total(ps.map((p, i) => w[i] * p[0])) / W, my = total(ps.map((p, i) => w[i] * p[1])) / W, S = total(ps.map((p, i) => w[i] * (p[0] - mx) ** 2)), b = total(ps.map((p, i) => w[i] * (p[0] - mx) * (p[1] - my))) / S; return { b, mx, my, S, at: (x) => my + b * (x - mx) }; };
// ---------- 12.1  Runners: a first score and a luck unrelated to it, both with mean 0 and SD 1 exactly.
const N1 = 260, unit = (xs) => { const m = mean(xs), s = Math.sqrt(mean(xs.map((x) => (x - m) ** 2))); return xs.map((x) => (x - m) / s); };
const FIRST = unit(normals(1213, N1)), RAW = unit(normals(907, N1)), tie = mean(FIRST.map((x, i) => x * RAW[i])), LUCK = unit(RAW.map((e, i) => e - tie * FIRST[i]));
// ---------- 12.2
const EIGHT = [[1, 2.6], [2, 2.7], [3, 4], [4, 4], [5, 5.3], [6, 5.3], [7, 6.5], [8, 6.6]];
// ---------- 12.3  True line 2 + 1.2x, noise 0.8, six file sizes; 24 samples of noise.
const NOISE = range(0, 23).map((k) => normals(12300 + 17 * k, 6).map((z) => 0.8 * z)), truth = (x) => 2 + 1.2 * x;

// ---------- 12.4  Errors with mean 0, SD 1 and no link to x, so that the fitted line is the true one.
const N4 = 26, AT4 = range(1, N4).map((i) => (7 * (i - 0.5)) / N4), XC4 = unit(AT4), Z4 = (() => { const z = unit(normals(12404, N4)), t = mean(z.map((e, i) => e * XC4[i])); return unit(z.map((e, i) => e - t * XC4[i])); })(), VX4 = mean(AT4.map((x) => (x - 3.5) ** 2));

export default {
  12.1: {
    title: 'Second time round, less extreme',
    beats: [
      { say: 'Many runners, two races. Across is the first race, up is the second, both counted in SDs from the average.' },
      { say: 'If luck played no part, everyone would sit on the dashed line: as far from average the second time as the first.' },
      { say: 'Pick out those who were about 2 SDs above average in the first race. How did they do in the second?' },
      { say: 'Their average is close to 1, not 2. Part of a great first race was luck, and luck does not carry over. This is regression to the mean.' },
      { say: 'Do the same with every strip. The averages fall about a flatter line, whose slope is the correlation: here 0.5.', move: 3.6 },
      { say: 'Nobody got worse with time. Start from those 2 SDs up in the second race, and it was their first race that was nearer average. So judge a cure for the worst cases against others just as bad, left alone.' },
      { say: 'Change the correlation. When do the two lines meet, and what happens to them at 0?' },
    ],
    controls: [{ id: 'r', label: 'correlation', min: 0, max: 1, step: 0.05, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = 41, X = (x) => 158 + k * x, Y = (y) => 150 - k * y, r = mix(0.5, v.r, at(6)), q = Math.sqrt(1 - r * r), ys = FIRST.map((x, i) => r * x + q * LUCK[i]), strip = at(2) * (1 - at(4)), flat = at(5) * (1 - at(6));
      g.line([[X(-3.3), Y(0)], [X(3.3), Y(0)]], { c: 'faint', w: 1.5 }); g.line([[X(0), Y(-3.3)], [X(0), Y(3.3)]], { c: 'faint', w: 1.5 });
      [-2, 2].forEach((m) => { g.text(fix(m, 0), [X(m), Y(0) + 11], { size: 11, c: 'soft' }); g.text(fix(m, 0), [X(0) - 11, Y(m)], { size: 11, c: 'soft' }); });
      g.rect(X(1.6), Y(3.3), 0.8 * k, 6.6 * k, { c: 'yellow', w: 0, fill: 0.16, o: strip }); g.rect(X(-3.3), Y(2.4), 6.6 * k, 0.8 * k, { c: 'green', w: 0, fill: 0.16, o: flat });
      FIRST.forEach((x, i) => { if (Math.abs(x) > 3.3 || Math.abs(ys[i]) > 3.3) return; const inX = x > 1.6 && x < 2.4, inY = ys[i] > 1.6 && ys[i] < 2.4, y = Y(ys[i]); g.dot([X(x), y], { c: inX && strip > 0.3 ? 'yellow' : inY && flat > 0.3 ? 'green' : 'blue', r: 2.4, o: during(at(0), (i / N1) * 0.6, (i / N1) * 0.6 + 0.4) * ((strip > 0.3 && !inX) || (flat > 0.3 && !inY) ? 0.4 : 0.8) }); });
      g.line([[X(-3), Y(-3)], [X(3), Y(3)]], { c: 'soft', w: 2, dash: true, upto: at(1) });
      const bins = range(-3, 3).map((m) => m * 0.8), avg = (from, val, m, h) => { const s = from.map((x, i) => [x, val[i]]).filter(([x]) => Math.abs(x - m) < h); return s.length > 3 ? mean(s.map((p) => p[1])) : null; };
      const two = avg(FIRST, ys, 2, 0.4); if (two !== null) { g.dot([X(2), Y(two)], { c: 'red', r: 6, o: at(3) * (1 - at(4)) }); }
      bins.forEach((m, i) => { const a = avg(FIRST, ys, m, 0.4); if (a !== null) g.dot([X(m), Y(a)], { c: 'red', r: 5, o: during(at(4), i / 10, i / 10 + 0.3) * (1 - at(5)) }); });
      g.line([[X(-3), Y(-3 * r)], [X(3), Y(3 * r)]], { c: 'red', w: 3, upto: during(at(4), 0.4, 1) }); const back = avg(ys, FIRST, 2, 0.4); if (back !== null) g.dot([X(back), Y(2)], { c: 'green', r: 6, o: flat });
      g.line([[X(-3.2 * r), Y(-3.2)], [X(3.2 * r), Y(3.2)]], { c: 'green', w: 3, upto: during(at(5), 0.4, 1) });
      const T = (s, y, c, o, bold) => g.text(s, [302, y], { align: 'left', size: 12, c, o, bold }); T('dashed: the', 40, 'soft', at(1)); T('same twice', 55, 'soft', at(1)); T('2 up at first,', 92, 'yellow', strip); T(`then ${fix(two ?? 0, 1)} on`, 107, 'red', at(3) * (1 - at(4)), true); T('average', 122, 'red', at(3) * (1 - at(4)), true);
      T('second race', 92, 'red', at(4)); T('from the first', 107, 'red', at(4)); T(`slope ${fix(r)}`, 122, 'red', at(4), true); T('first race', 160, 'green', at(5)); T('from the second', 175, 'green', at(5)); T('2 up in one:', 214, 'soft', at(5)); T(`${fix(2 * r, 1)} in other`, 229, 'ink', at(5), true);
    },
  },
  12.2: {
    title: 'Far-out points have a long lever',
    beats: [
      { say: 'Eight points and their least squares line. Watch what a ninth point can do to it.' },
      { say: 'Put it high above the middle. The line is lifted a little, but its tilt hardly changes.' },
      { say: 'Move it far to the right, onto the trend. It now has leverage, a long lever, yet the line barely stirs.', move: 3.2 },
      { say: 'Now let it drop. The line goes after it, and one point overrules the other eight. That is influence.', move: 3.6 },
      { say: 'The bars show how strongly each point pulls on the line beneath it. The pull grows with the square of the distance from the average $x$.' },
      { say: 'Move the ninth point yourself. Where can it sit, very high or low, and still leave the slope alone?' },
    ],
    controls: [{ id: 'x', label: 'across', min: 0, max: 14, step: 0.1, value: 11 }, { id: 'y', label: 'up', min: 0, max: 11, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 14.4, 30, 388), Y = to(0, 11.5, 214, 12), trend = fit(EIGHT), steps = [at(2), at(3), at(5)], px = through([4.5, 13, 13, v.x], steps), py = through([9.6, trend.at(13), 2.4, v.y], steps), pts = [...EIGHT, [px, py]], w = [...EIGHT.map(() => 1), Math.max(1e-6, at(1))], f = fit(pts, w), clip = (y) => Math.max(8, Math.min(222, Y(y)));
      g.line([[30, 214], [388, 214]], { c: 'soft', w: 1.5 }); g.line([[X(0.2), Y(trend.at(0.2))], [X(14), Y(trend.at(14))]], { c: 'soft', w: 2, dash: true, o: at(1) }); g.line([[X(0.2), clip(f.at(0.2))], [X(14), clip(f.at(14))]], { c: 'blue', w: 3, upto: at(0) });
      EIGHT.forEach((p, i) => g.dot([X(p[0]), Y(p[1])], { c: 'ink', r: 5, o: during(at(0), i * 0.05, i * 0.05 + 0.3) })); g.line([[X(px), clip(f.at(px))], [X(px), Y(py)]], { c: 'red', w: 1.5, o: at(1) * 0.8 }); g.dot([X(px), mix(-10, Y(py), at(1))], { c: 'red', r: 6.5, o: at(1) });
      g.dot([X(f.mx), clip(f.my)], { c: 'green', r: 4.5, o: at(1) }); g.text(`slope ${fix(f.b)}`, [36, 20], { align: 'left', size: 14, bold: true, c: 'blue', o: at(0) }); g.text(`without it ${fix(trend.b)}`, [36, 38], { align: 'left', size: 12, c: 'soft', o: at(1) });
      const o = at(4), h = (x) => 1 / total(w) + (x - f.mx) ** 2 / f.S; pts.forEach((p, i) => { const s = 48 * h(p[0]) * o; g.rect(X(p[0]) - 6, 274 - s, 12, s, { c: i === 8 ? 'red' : 'ink', w: 0, fill: i === 8 ? 0.85 : 0.45, o }); }); g.line([[30, 274], [388, 274]], { c: 'soft', w: 1, o }); g.text('pull on its own spot: 0 to 1', [30, 289], { align: 'left', size: 12, c: 'soft', o }); g.text(`ninth point ${fix(h(px))}`, [388, 289], { align: 'right', size: 12, c: 'red', o, bold: true });
    },
  },
  12.3: {
    title: 'Two kinds of not knowing',
    beats: [
      { say: 'Six uploads: file size across, time up. The blue line is fitted to them. The grey one is the truth, which we never see.' },
      { say: 'Upload six more files of the same sizes and the line comes out differently. Here are two dozen tries.', move: 3.6 },
      { say: 'All of them pass near the middle and fan out at the ends. At each size, the band holds 95% of such lines.' },
      { say: 'A single new upload is another matter. It brings its own luck, so the band for it, the prediction interval, is far wider. Lesson 12.13 writes both bands down.' },
      { say: 'Take a hundred times as many uploads. The inner band closes onto the true line. The outer one stays.', move: 3.6 },
      { say: 'Choose the number of uploads, and how widely the sizes are spread. What does each do to the two bands?' },
    ],
    controls: [{ id: 'm', label: 'uploads', min: 6, max: 120, step: 6, value: 12 }, { id: 'w', label: 'spread of sizes', min: 0.2, max: 1, step: 0.05, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 7, 44, 388), Y = to(-1, 13, 262, 10), e = at(5), w = mix(1, v.w, e), m = through([1, 100, v.m / 6], [at(4), at(5)]), size = (i) => 3.5 + (i - 2.5) * w, S = 17.5 * w * w * m, half = (x, own) => 1.96 * 0.8 * Math.sqrt(own + 1 / (6 * m) + (x - 3.5) ** 2 / S), xs = range(0, 28).map((i) => i / 4), C = (y) => Math.max(8, Math.min(262, Y(y)));
      ruler(g, X, 262, [0, 1, 2, 3, 4, 5, 6, 7]); g.text('size, MB', [388, 289], { align: 'right', size: 12, c: 'soft' }); g.text('seconds', [40, 12], { align: 'left', size: 12, c: 'soft' });
      const band = (own, c, o) => { if (o <= 0) return; xs.slice(0, -1).forEach((x) => { for (const u of [x + 0.0625, x + 0.1875]) { const hi = C(truth(u) + half(u, own) * o), lo = C(truth(u) - half(u, own) * o); g.rect(X(u - 0.0625), hi, X(0.125) - X(0), lo - hi, { c, w: 0, fill: 0.2 }); } }); [-1, 1].forEach((s) => g.line(xs.map((x) => [X(x), C(truth(x) + s * half(x, own) * o)]), { c, w: 2, o })); };
      band(1, 'yellow', at(3)); band(0, 'blue', at(2));
      NOISE.forEach((n, k) => { const f = fit(range(0, 5).map((i) => [size(i), truth(size(i)) + n[i]])), o = (k ? during(at(1), k / 40, k / 40 + 0.3) * (1 - 0.6 * at(2)) * (1 - at(4)) * 0.7 : at(0) * (1 - at(4))); g.line([[X(0), C(f.at(0))], [X(7), C(f.at(7))]], { c: 'blue', w: k ? 1.2 : 2.5, o }); });
      g.line([[X(0), Y(truth(0))], [X(7), Y(truth(7))]], { c: 'soft', w: 2.5, dash: true }); range(0, 5).forEach((i) => g.dot([X(size(i)), Y(truth(size(i)) + NOISE[0][i])], { c: 'ink', r: 5, o: during(at(0), i * 0.06, i * 0.06 + 0.4) * (1 - at(4)) })); if (e > 0) range(0, 5).forEach((i) => g.line([[X(size(i)), 254], [X(size(i)), 262]], { c: 'ink', w: 3, o: e }));
      const T = (s, y, c, o, bold) => g.text(s, [384, y], { align: 'right', size: 12, c, o, bold }); T('for a 5 MB file, 95%:', 202, 'soft', at(2)); T(`the average ± ${fix(half(5, 0))}`, 219, 'blue', at(2), true); T(`one upload ± ${fix(half(5, 1))}`, 236, 'yellow', at(3), true);
    },
  },
  12.4: {
    title: 'A line, and errors around it',
    beats: [
      { say: 'File size across, upload time up. The line gives the average time at each size: $\\beta_0 + \\beta_1x$.' },
      { say: 'Single uploads miss that average. The error $\\varepsilon$ is how far each one lands above or below the line.' },
      { say: 'At every size the errors follow the same bell curve. Its SD is $\\sigma$: about two thirds land within $\\sigma$ of the line.' },
      { say: 'Now ignore size, and guess the average time for every upload. The bar shows the average squared miss.' },
      { say: 'Guess from the line instead. The misses are smaller, and so is their bar.' },
      { say: '$R^2$ is the share of the first bar that the line removes. In SD units the line has slope $r$, so its heights have variance $r^2$. That is why $R^2 = r^2$.' },
      { say: 'Change $\\sigma$, then the slope. Can $R^2$ be close to 0 although the line is exactly right?' },
    ],
    controls: [{ id: 's', label: 'error SD, $\\sigma$', min: 0.2, max: 2, step: 0.1, value: 1.8 }, { id: 'b', label: 'slope', min: 0, max: 1.5, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(1.2, v.s, e), b = mix(1.2, v.b, e), X = to(0, 7, 34, 282), Y = to(-2.6, 14.6, 262, 12), f = (x) => 6 + b * (x - 3.5), ys = AT4.map((x, i) => f(x) + s * Z4[i] * at(1)), flat = at(3) * (1 - at(4)), own = at(4) * (1 - 0.5 * e), first = at(1) * (1 - at(2));
      g.line([[34, 262], [282, 262]], { c: 'soft', w: 1.5 }); g.line([[34, 12], [34, 262]], { c: 'soft', w: 1.5 }); g.text('size', [282, 277], { align: 'right', size: 12, c: 'soft' }); g.text('time', [40, 14], { align: 'left', size: 12, c: 'soft' });
      const band = at(2) * (1 - at(3)); if (band > 0) range(0, 111).forEach((i) => { const x = i / 16, m = x + 1 / 32; g.rect(X(x), Y(f(m) + s * at(2)), X(1 / 16) - X(0), Y(0) - Y(2 * s * at(2)), { c: 'green', w: 0, fill: 0.16 * band }); });
      [1, 3.5, 6].forEach((x) => g.line(range(-24, 24).map((k) => k / 8).map((z) => [X(x) + 30 * (bell(z) / bell(0)) * at(2), Y(f(x) + s * z)]), { c: 'green', w: 2.5, o: band }));
      ys.forEach((y, i) => { const px = X(AT4[i]); g.line([[px, Y(y)], [px, Y(6)]], { c: 'yellow', w: 2, o: flat * 0.8 }); g.line([[px, Y(y)], [px, Y(f(AT4[i]))]], { c: 'red', w: 2, o: Math.max(first, own) * 0.8 }); });
      g.line([[X(0), Y(6)], [X(7), Y(6)]], { c: 'yellow', w: 2.5, dash: true, upto: at(3) }); g.line([[X(0), Y(f(0))], [X(7), Y(f(7))]], { c: 'blue', w: 3, upto: at(0), o: 1 - 0.75 * flat }); ys.forEach((y, i) => g.dot([X(AT4[i]), Y(y)], { c: 'ink', r: 4, o: during(at(1), 0, 0.2) }));
      const all = b * b * VX4 + s * s, H = 15.5, bar = (x, h, c, o) => g.rect(x, 240 - h, 34, h, { c, w: 0, fill: 0.8, o }); bar(306, H * all * at(3), 'yellow', at(3)); bar(352, H * s * s * at(4), 'red', at(4)); g.rect(352, 240 - H * all, 34, H * (all - s * s), { c: 'green', w: 1.5, fill: 0.2, o: at(5) });
      g.line([[298, 240], [394, 240]], { c: 'soft', w: 1, o: at(3) }); g.text('mean', [323, 253], { size: 12, c: 'yellow', o: at(3) }); g.text('line', [369, 253], { size: 12, c: 'red', o: at(4) }); g.text('squared miss', [394, 14], { align: 'right', size: 12, c: 'soft', o: at(3) }); g.text(`R² = ${fix(1 - (s * s) / all)}`, [394, 281], { align: 'right', size: 15, bold: true, c: 'green', o: at(5) }); g.text(`σ = ${fix(s, 1)}`, [40, 32], { align: 'left', size: 14, bold: true, c: 'green', o: at(2) });
    },
  },
};
