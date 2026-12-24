// Chapter 6: means of skewed data lose their skew while the data keep it, and why a median is precise where the data crowd.
import { PIX, range, mean, sdOf, fix, to, ruler, memo, seeded, during, mix, bell, Phi, invPhi, through } from './kit.js';

// ---------- 6.1  Request times: 20 ms plus an exponential delay of mean 30 ms. 400 sets of 64 of them.
const REPS = 400, NMAX = 64;
const waits = memo((s) => { const r = seeded(6100 + s); return range(1, REPS).map(() => { let t = 0; return range(1, NMAX).map((k) => { t += 20 - 30 * Math.log(1 - r()); return t / k; }); }); });
const logFact = memo((k) => (k < 2 ? 0 : range(2, k).reduce((a, i) => a + Math.log(i), 0)));
/** Exact density of the mean of n request times. */
const meanDensity = (n, x) => { const u = x - 20; return u <= 0 ? 0 : Math.exp((n - 1) * Math.log(u) - (u * n) / 30 + n * Math.log(n / 30) - logFact(n - 1)); };
const STEP = 4, bins = (xs) => { const c = Array(32).fill(0); xs.forEach((x) => { const i = Math.floor((x - 16) / STEP); if (i >= 0 && i < 32) c[i]++; }); return c; };
// ---------- 6.2  Normal values with SD s; 120 samples of n, kept as the share below the true median and the sample median.
const SETS = 120;
const medians = memo((n) => { const r = seeded(6200 + n); return range(1, SETS).map(() => { const u = new Float64Array(n); let low = 0; for (let i = 0; i < n; i++) { u[i] = r(); if (u[i] < 0.5) low++; } u.sort(); return [low / n, invPhi((u[Math.floor((n - 1) / 2)] + u[Math.floor(n / 2)]) / 2)]; }); });

export default {
  '6.1': {
    title: 'The data stay lopsided, their mean does not',
    beats: [
      { say: 'Request times: never under 20 ms, usually near it, now and then very long. Their mean is 50 ms and their SD is 30 ms.' },
      { say: 'Take four requests and average them. That average is one dot below.' },
      { say: 'Do it 400 times. The averages centre on 50 too, spread half as far, and still lean to the right.', move: 3.6 },
      { say: 'Average 16 at a time instead. The spread halves again, and the lean is nearly gone.', move: 3.6 },
      { say: 'Draw a Normal curve with centre 50 and SD $30/\\sqrt{16} = 7.5$. Nothing was fitted, yet it lies on the bars. This is the Central Limit Theorem: whatever the values look like, a mean of many is nearly Normal.' },
      { say: 'Look up: the requests themselves never changed. 30 ms says how far one request strays. 7.5 ms says how far an average of 16 strays.' },
      { say: 'Set how many you average, and draw new batches. From what $n$ would you trust the Normal curve? The skewness is $2/\\sqrt{n}$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 64, step: 1, value: 4 }, { id: 's', label: 'batch', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(16, 144, 24, 384), sets = waits(at(6) > 0.5 ? v.s : 1), n = at(6) > 0.5 ? v.n : at(3) > 0.5 ? 16 : 4, look = at(5) * (1 - at(6));
      // the population
      const top = 92, H = 66 / meanDensity(1, 20.001), curve = range(0, 124).map((i) => [X(20 + i), top - H * meanDensity(1, 20.001 + i)]);
      g.poly([[X(20), top], ...curve, [X(144), top]], { c: 'blue', w: 0, fill: 0.22, o: at(0) }); g.line([[X(20), top], ...curve], { c: 'blue', w: 2.5, upto: at(0) }); g.line([[24, top], [384, top]], { c: 'soft', w: 1.5 });
      g.text('single requests', [384, 20], { align: 'right', size: 13, bold: true, c: 'blue', o: at(0) }); g.text('mean 50, SD 30', [384, 38], { align: 'right', size: 12, c: 'soft', o: at(0) });
      g.line([[X(50), top + 5], [X(80), top + 5]], { c: 'blue', w: 3, o: Math.max(look, at(6)) }); g.text('30 ms', [X(65), top + 16], { size: 12, c: 'blue', o: Math.max(look, at(6)) });
      // four requests, and their average
      const r = seeded(12), four = range(1, 4).map(() => 20 - 30 * Math.log(1 - r())), one = at(1) * (1 - during(at(2), 0, 0.3)), av = mean(four);
      four.forEach((x) => g.dot([X(x), mix(top - 6, 180, during(at(1), 0.35, 1)) * 1], { c: 'yellow', r: 4, o: one * (1 - during(at(1), 0.7, 1)) })); g.dot([X(av), 236], { c: 'green', r: 5, o: during(at(1), 0.75, 1) * (1 - during(at(2), 0, 0.3)) });
      // the averages
      const base = 244, xs = sets.map((c) => (at(6) > 0.5 ? c[n - 1] : mix(c[3], c[15], at(3)))), shown = Math.round(REPS * during(at(2), 0.05, 0.9)), c = bins(xs.slice(0, shown)), se = at(6) > 0.5 ? 30 / Math.sqrt(n) : mix(15, 7.5, at(3));
      const peak = Math.max(bell(0, 0, se), n < 4 && at(6) > 0.5 ? meanDensity(n, Math.max(20.5, 50 - 30 / n)) : 0), S = 106 / Math.max(peak, 1 / (STEP * 3.2));
      c.forEach((k, i) => k && g.rect(X(16 + i * STEP) + 0.5, base - (S * k) / (REPS * STEP), X(STEP) - X(0) - 1, (S * k) / (REPS * STEP), { c: 'green', w: 0, fill: 0.55, o: at(2) }));
      ruler(g, X, base, [20, 40, 60, 80, 100, 120, 140]); g.text('ms', [392, base - 8], { size: 12, c: 'soft', align: 'right' });
      g.line(range(0, 180).map((i) => 16 + i * 0.7).map((x) => [X(x), base - S * bell(x, 50, se)]), { c: 'red', w: 2.5, upto: at(4) });
      g.text(`averages of ${n}`, [384, 142], { align: 'right', size: 13, bold: true, c: 'green', o: Math.max(during(at(1), 0.7, 1), at(2)) }); g.text(`spread ${fix(sdOf(xs), 1)} ms`, [384, 160], { align: 'right', size: 12, c: 'green', o: at(2) }); g.text(`30/√${n} = ${fix(se, 1)}`, [384, 178], { align: 'right', size: 12, c: 'red', o: at(4) }); g.text(`skewness ${fix(2 / Math.sqrt(n))}`, [384, 196], { align: 'right', size: 12, c: 'soft', o: at(6) });
      g.line([[X(50), base + 26], [X(50 + se), base + 26]], { c: 'green', w: 3, o: Math.max(look, at(6)) }); g.text(`${fix(se, 1)} ms`, [X(50 + se) + 8, base + 27], { size: 12, c: 'green', align: 'left', o: Math.max(look, at(6)) });
      g.line([[X(50), 100], [X(50), base]], { c: 'ink', w: 1, dash: true, o: 0.7 * at(2) });
    },
  },
  '6.2': {
    title: 'What pins a median down',
    beats: [
      { say: 'This curve climbs from 0 to 1: its height at $x$ is the share of the population below $x$. It passes one half at the median, $m$.' },
      { say: 'Now sample 100 values. About half should fall below $m$, but not exactly half: perhaps 46, perhaps 55.' },
      { say: 'Here are 120 samples, each a tick at its share below $m$. It is a proportion with $p = \\frac12$, so its SD is $0.5/\\sqrt{100} = 0.05$.', move: 3.4 },
      { say: 'Carry that band across to the curve and down to the axis. A wobble of 0.05 in the share becomes a wobble in the median.', move: 3.4 },
      { say: 'Here are the actual medians of the same 120 samples. They spread as the band said.' },
      { say: 'Spread the population out. The same band meets a flatter curve and lands on a much wider stretch.', move: 3.4 },
      { say: 'The slope of the curve at $m$ is the density there, $f(m)$. So the SE of the median is $\\frac{0.5}{\\sqrt{n}} \\div f(m)$.' },
      { say: 'Set the spread and the sample size. How much more data does a population twice as wide need, for the same precision?' },
    ],
    controls: [{ id: 'sd', label: 'spread', min: 4, max: 20, step: 1, value: 8 }, { id: 'n', label: '$n$', min: 25, max: 400, step: 25, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const M = 50, sd = through([6, 16, v.sd], [at(5), at(7)]), n = at(7) > 0.5 ? v.n : 100, X = to(10, 90, 64, 384), Y = to(0, 1, 236, 24), d = 0.5 / Math.sqrt(n), sets = medians(n), F = (x) => Phi((x - M) / sd), back = (p) => M + sd * invPhi(p);
      ruler(g, X, 236, [10, 30, 50, 70, 90]); g.line([[64, 236], [64, 24]], { c: 'soft', w: 1.5 }); [[0, '0'], [0.5, '½'], [1, '1']].forEach(([p, s]) => g.text(s, [54, Y(p)], { size: 13, c: 'soft' }));
      const a = back(0.5 - d), b = back(0.5 + d), across = during(at(3), 0, 0.5), down = during(at(3), 0.5, 1);
      // the band, across and down
      g.poly([[64, Y(0.5 - d)], [mix(64, X(a), across), Y(0.5 - d)], [mix(64, X(b), across), Y(0.5 + d)], [64, Y(0.5 + d)]], { c: 'yellow', w: 0, fill: 0.22, o: at(2) });
      if (down > 0) g.poly([[X(a), Y(0.5 - d)], [X(b), Y(0.5 + d)], [X(b), mix(Y(0.5 + d), 236, down)], [X(a), mix(Y(0.5 - d), 236, down)]], { c: 'green', w: 0, fill: 0.25, o: at(3) });
      g.line(range(0, 160).map((i) => 10 + i * 0.5).map((x) => [X(x), Y(F(x))]), { c: 'blue', w: 3, upto: at(0) });
      g.line([[X(M), Y(0.5)], [X(M), 236]], { c: 'ink', w: 1.2, dash: true, o: at(0) }); g.tex('m', [X(M) + 10, 226], { size: 14, o: at(0) * (1 - at(4)) });
      // shares below m, then the medians themselves
      [0.46, 0.55].forEach((p, i) => g.dot([64, Y(p)], { c: 'yellow', r: 4.5, o: during(at(1), 0.4 * i, 0.4 * i + 0.5) * (1 - at(2)) })); g.text('46 below', [74, Y(0.46) + 5], { align: 'left', size: 12, c: 'yellow', o: at(1) * (1 - at(2)) }); g.text('55 below', [74, Y(0.55) - 5], { align: 'left', size: 12, c: 'yellow', o: at(1) * (1 - at(2)) });
      const shown = Math.round(SETS * during(at(2), 0, 0.85)); sets.slice(0, shown).forEach(([p]) => g.line([[66, Y(p)], [82, Y(p)]], { c: 'yellow', w: 1, o: 0.4 }));
      sets.forEach(([, z], i) => { const x = M + sd * z; if (x > 10 && x < 90) g.line([[X(x), 222], [X(x), 235]], { c: 'green', w: 1, o: 0.5 * during(at(4), i / 240, i / 240 + 0.4) }); });
      // the slope at m
      const f = bell(0, 0, sd), w = Math.min(13, 0.32 / f); g.line([[X(M - w), Y(0.5 - w * f)], [X(M + w), Y(0.5 + w * f)]], { c: 'red', w: 2.5, o: at(6) }); g.text(`slope f(m) = ${fix(f, 3)}`, [384, 150], { align: 'right', size: 12, c: 'red', o: at(6) });
      g.text(`share wobbles by ${fix(d, 3)}`, [70, 40], { align: 'left', size: 12, c: 'yellow', o: at(2) }); g.text(`median wobbles by ${fix(d / f)}`, [70, 58], { align: 'left', size: 12, c: 'green', o: at(3) }); g.text(`SD of the 120 medians ${fix(sd * sdOf(sets.map((s) => s[1])))}`, [70, 76], { align: 'left', size: 12, c: 'soft', o: at(4) });
      g.text(`n = ${n}`, [384, 186], { align: 'right', size: 13, bold: true, o: at(1) });
      g.tex('\\text{SE} \\approx \\frac{0.5}{f(m)\\sqrt{n}}', [200, 276], { size: 15, c: 'ink', o: at(6) });
    },
  },
};
