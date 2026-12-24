// Chapter 1: area as share, and the sample as a rough copy of the population.
import { PIX, range, total, mean, fix, to, through, ruler, post, memo, seeded, during } from './kit.js';

// ---------- 1.1  The book's 200 latencies in its unequal bins.
const EDGES = [0, 20, 30, 40, 50, 60, 80, 120], COUNTS = [10, 38, 64, 37, 24, 24, 3], N = 200;
const LAT = (() => { const r = seeded(77); return COUNTS.flatMap((k, i) => range(0, k - 1).map((j) => EDGES[i] + ((j + 0.15 + 0.7 * r()) * (EDGES[i + 1] - EDGES[i])) / k)); })();
const DENS = COUNTS.map((k, i) => k / (N * (EDGES[i + 1] - EDGES[i])));
// ---------- 1.2  A population with a long right tail, and samples from it.
const TH = 12, pop = (x) => (x * x * Math.exp(-x / TH)) / (2 * TH ** 3), NS = [20, 50, 100, 200, 500, 1000, 2000, 5000], BW = 10, NB = 12;
const cdf = (x) => 1 - Math.exp(-x / TH) * (1 + x / TH + (x * x) / (2 * TH * TH)), SHARE = range(0, NB - 1).map((i) => cdf((i + 1) * BW) - cdf(i * BW));
const sampleBars = memo((n, seed) => { const r = seeded(seed * 131 + n), h = Array(NB).fill(0); for (let i = 0; i < n; i++) { const x = -TH * Math.log((1 - r()) * (1 - r()) * (1 - r())); if (x < NB * BW) h[Math.floor(x / BW)] += 1 / (n * BW); } return h; });
const PEAK = pop(2 * TH) / 100, miss = (h) => mean(h.map((x, i) => Math.abs(x - SHARE[i] / BW))) / PEAK, theory = (n) => mean(SHARE.map((p) => Math.sqrt((2 / Math.PI) * p * (1 - p) / n) / BW)) / PEAK;

export default {
  '1.1': {
    title: 'On a density scale, area is the share',
    beats: [
      { say: 'Two hundred latencies, sorted into bins of unequal width. Each bar is as tall as its count.' },
      { say: 'The bins from 50 to 60 and from 60 to 80 both hold 24 requests. But the second spreads its 24 over twice the width, and the eye reads the larger area as more data.' },
      { say: 'Divide each count by $n$ times the width of its bin. Bars over wide bins drop; the 60 to 80 bar halves.', move: 3.6 },
      { say: 'Now height times width gives back the share: $0.006 \\times 20 = 0.12$, which is 24 out of 200.' },
      { say: 'Every bar\'s area is its share of the data, so the areas add to 1, whatever the bins.' },
      { say: 'So the share between any two values is the area between them. Move $a$ and $b$ and compare the area with a direct count. Where do they disagree, and why only there?' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 0, max: 110, step: 5, value: 30 }, { id: 'b', label: '$b$', min: 10, max: 120, step: 5, value: 45 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 120, 44, 384), base = 252, d = at(2), hi = at(1) * (1 - at(3) * 0.6);
      const h = COUNTS.map((k, i) => 2.7 * k * (1 - d) + 5400 * DENS[i] * d);
      COUNTS.forEach((k, i) => { const o = during(at(0), i * 0.1, i * 0.1 + 0.4), hot = (i === 4 || i === 5) ? hi : 0; g.rect(X(EDGES[i]) + 1, base - h[i], X(EDGES[i + 1]) - X(EDGES[i]) - 2, h[i], { c: 'blue', w: 0, fill: 0.8, o }); g.rect(X(EDGES[i]) + 1, base - h[i], X(EDGES[i + 1]) - X(EDGES[i]) - 2, h[i], { c: 'yellow', w: 0, fill: 0.9, o: hot }); });
      ruler(g, X, base, [0, 20, 30, 40, 50, 60, 80, 120]); g.text('ms', [392, base + 30], { size: 12, c: 'soft', align: 'right' });
      post(g, (y) => base - 2.7 * y, 40, [0, 20, 40, 60], { o: 1 - d }); post(g, (y) => base - 5400 * y, 40, [0, 0.01, 0.02, 0.03], { o: d, f: (m) => (m ? String(m) : '0') });
      g.text('height = count', [200, 22], { size: 14, o: at(0) * (1 - d) }); g.tex('\\text{height} = \\dfrac{\\text{count}}{n \\times \\text{width}}', [200, 28], { size: 15, o: d * (1 - at(5)) });
      g.text('24', [X(55), base - 65 - 10], { size: 13, c: 'yellow', bold: true, o: at(1) * (1 - d) }); g.text('24', [X(70), base - 65 - 10], { size: 13, c: 'yellow', bold: true, o: at(1) * (1 - d) });
      g.tex('0.006 \\times 20 = 0.12', [X(92), base - 78], { size: 15, c: 'yellow', o: at(3) * (1 - at(4)) }); g.line([[X(72), base - 36], [X(84), base - 68]], { c: 'yellow', w: 1.5, o: at(3) * (1 - at(4)) });
      const areas = COUNTS.map((k) => k / N), sum = at(4) * (1 - at(5));
      areas.forEach((a, i) => g.text(String(a), [X((EDGES[i] + EDGES[i + 1]) / 2), base - 5400 * DENS[i] - 9], { size: 11, o: during(sum, i * 0.08, i * 0.08 + 0.4) }));
      g.tex('0.05 + 0.19 + \\dots + 0.015 = 1', [288, 60], { size: 14, o: sum });
      const lo = Math.min(v.a, v.b), up = Math.max(v.a, v.b), live = at(5); let area = 0;
      COUNTS.forEach((k, i) => { const p = Math.max(lo, EDGES[i]), q = Math.min(up, EDGES[i + 1]); if (q > p) { area += DENS[i] * (q - p); g.rect(X(p), base - 5400 * DENS[i], X(q) - X(p), 5400 * DENS[i], { c: 'yellow', w: 0, fill: 0.9, o: live }); } });
      const inside = LAT.filter((x) => x >= lo && x < up).length;
      g.text(`area from ${lo} to ${up}: ${fix(area, 3)}`, [388, 24], { size: 13, align: 'right', c: 'yellow', o: live }); g.text(`counted: ${inside} of 200 = ${fix(inside / N, 3)}`, [388, 44], { size: 13, align: 'right', o: live });
    },
  },
  '1.2': {
    title: 'A sample is a rough copy of the population',
    beats: [
      { say: 'The latencies a service could produce: one fixed curve, with a hard floor at zero and a long tail to the right. We never get to see it.' },
      { say: 'Fifty requests drawn from it, as a density histogram. The whole curve has a true mean: a parameter. These fifty have a mean of their own, a statistic, which estimates it.' },
      { say: 'A different fifty from the same curve. The lumps have moved, so they were luck, not structure. The statistic has moved too. The parameter hasn’t.', move: 3.2 },
      { say: 'Five hundred requests. Each bar holds more values, and its height settles.', move: 3.2 },
      { say: 'Five thousand. The bars hug the curve: each bar\'s area is a share of the sample, and shares settle on probabilities.', move: 3.2 },
      { say: 'The average miss between bar and curve fell by about $\\sqrt{10}$ each time the sample grew tenfold. Precision is bought with the square root of $n$.' },
      { say: 'Choose the sample size, then draw sample after sample. How large must $n$ be before the tail beyond 80 ms looks the same every time?' },
    ],
    controls: [{ id: 'k', label: '$n$', min: 0, max: 7, step: 1, value: 3, format: (k) => String(NS[k]) }, { id: 's', label: 'sample', min: 1, max: 30, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(0, 120, 36, 386), base = 254, Y = (d) => base - Math.min(6.5 * 1000 * d, 214), zero = Array(NB).fill(0);
      const h = through([zero, sampleBars(50, 1), sampleBars(50, 2), sampleBars(500, 3), sampleBars(5000, 4), sampleBars(NS[v.k], v.s + 10)], [at(1), at(2), at(3), at(4), at(6)]);
      h.forEach((d, i) => g.rect(X(i * BW) + 1, Y(d), X(BW) - X(0) - 2, base - Y(d), { c: 'blue', w: 0, fill: 0.8 }));
      g.plot((px) => Y(pop(((px - 36) * 120) / 350)), 36, 386, { c: 'red', w: 2.5, upto: at(0) }); g.text('population', [X(64), 150], { size: 13, c: 'red', align: 'left', o: at(0) }); g.line([[X(62), 156], [X(50), Y(pop(50)) - 4]], { c: 'red', w: 1, o: at(0) });
      ruler(g, X, base, [0, 20, 40, 60, 80, 100, 120]); g.text('ms', [394, base + 28], { size: 12, c: 'soft', align: 'right' });
      const n = at(6) > 0.5 ? NS[v.k] : at(4) > 0.5 ? 5000 : at(3) > 0.5 ? 500 : 50, cur = at(6) > 0.5 ? sampleBars(NS[v.k], v.s + 10) : at(4) > 0.5 ? sampleBars(5000, 4) : at(3) > 0.5 ? sampleBars(500, 3) : at(2) > 0.5 ? sampleBars(50, 2) : sampleBars(50, 1);
      g.text(`n = ${n}`, [386, 22], { size: 15, align: 'right', bold: true, c: 'blue', o: at(1) });
      const law = at(5) * (1 - at(6));
      [[50, 2], [500, 3], [5000, 4]].forEach(([m, s], i) => g.text(`n = ${m}: average miss ${fix(miss(sampleBars(m, s)), 1)}% of the peak`, [386, 46 + 18 * i], { size: 12, align: 'right', o: during(law, i * 0.2, i * 0.2 + 0.4) }));
      g.text(`average miss ${fix(miss(cur), 1)}% of the peak`, [386, 44], { size: 12, align: 'right', o: at(6) }); g.text(`expected at this n: ${fix(theory(n), 1)}%`, [386, 62], { size: 12, align: 'right', c: 'soft', o: at(6) });
    },
  },
};
