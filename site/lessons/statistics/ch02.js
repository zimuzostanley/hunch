// Chapter 2: why the variance divides by n - 1, and Chebyshev's budget of squared distance.
import { PIX, range, total, mean, fix, to, ruler, memo, seeded, during, mix, invPhi, bell } from './kit.js';

// ---------- 2.1  Samples from a population with mean 0 and variance 1.
const RUNS = 2000;
const runs = memo((n) => { const r = seeded(900 + n), g = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), first = [], byN = [], byN1 = []; let a = 0;
  for (let t = 0; t < RUNS; t++) { const x = range(1, n).map(g), m = mean(x), ss = total(x.map((v) => (v - m) ** 2)); if (!t) first.push(...x); a += ss; byN.push(a / n / (t + 1)); byN1.push(a / (n - 1) / (t + 1)); }
  return { first, byN, byN1 }; });
// ---------- 2.2  Forty values whose shape slides from a bell to the worst case for k.
const NPT = 40, BELL = range(0, NPT - 1).map((i) => invPhi((i + 0.5) / NPT));
const worst = (k) => { const m = Math.min(NPT - 2, Math.floor(NPT / (k * k) + 1e-9)), lo = Math.floor(m / 2), hi = m - lo; return range(0, NPT - 1).map((i) => (i < lo ? -2.4 : i >= NPT - hi ? 2.4 : 0)); };
const shapeOf = (k, t) => { const w = worst(k), x = BELL.map((b, i) => mix(b, w[i], t)), m = mean(x), s = Math.sqrt(mean(x.map((v) => (v - m) ** 2))); return { x, m, s, out: x.filter((v) => Math.abs(v - m) >= k * s - 1e-9).length }; };

export default {
  '2.1': {
    title: 'Why the variance divides by n − 1',
    beats: [
      { say: 'A population with variance $\\sigma^2 = 1$. Its mean $\\mu$ is the red line. The task: estimate the variance from a small sample.' },
      { say: 'Three values are drawn. Measured from $\\mu$, their average squared distance is a fair estimate of $\\sigma^2$.' },
      { say: 'But $\\mu$ is unknown, so we measure from the sample\'s own mean. It sits in the middle of these three points, wherever they fell.', move: 3.4 },
      { say: 'The distances shrink. The sum of squares falls by exactly $n(\\bar x - \\mu)^2$, which is never negative: the sample mean hugs its own data.' },
      { say: 'Repeat for 2000 samples and keep a running average. Dividing by $n$ settles at two thirds of the truth; dividing by $n - 1$, Bessel’s correction, settles on it.', move: 4 },
      { say: 'One $\\sigma^2$ goes missing because $\\bar x$ misses $\\mu$ by $\\sigma^2/n$ on average, and all $n$ points are measured from it.' },
      { say: 'Change the sample size. Where does the divide-by-$n$ average settle, and how large must $n$ be before the two lines are hard to tell apart?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 12, step: 1, value: 3 }, { id: 'k', label: 'samples', min: 10, max: RUNS, step: 10, value: RUNS }],
    draw(g, at, v) {
      g.view(PIX, true); const live = at(6) > 0.5, n = live ? v.n : 3, R = runs(n), X = to(-3.4, 3.4, 24, 376), line = 96, x = R.first, xb = mean(x), c = at(2) * xb, fade = 1 - during(at(4), 0, 0.4) * 0.75;
      g.plot((px) => line - 62 * bell((px - 200) / (352 / 6.8)) / 0.4, 24, 376, { c: 'soft', w: 1.5, o: 0.6 * at(0) }); g.line([[24, line], [376, line]], { c: 'soft', w: 1.5 });
      g.line([[X(0), line - 70], [X(0), line + 8]], { c: 'red', w: 2, o: at(0) }); g.tex('\\mu', [X(0), line + 20], { c: 'red', size: 15, o: at(0) });
      g.line([[X(xb), line - 44], [X(xb), line + 8]], { c: 'yellow', w: 2, o: at(2) }); g.tex('\\bar x', [X(xb) + (xb < 0 ? -12 : 12), line - 52], { c: 'yellow', size: 15, o: at(2) });
      x.forEach((p, i) => { const o = during(at(1), i * 0.15, i * 0.15 + 0.5) * fade, y = line - 12 - 9 * (i % 4); g.line([[X(c), y], [X(p), y]], { c: 'blue', w: 2, o }); g.dot([X(p), line], { c: 'blue', r: 5, o: at(1) > 0 ? during(at(1), i * 0.15, i * 0.15 + 0.3) : 0 }); });
      const ssMu = total(x.map((p) => p * p)), ssBar = total(x.map((p) => (p - xb) ** 2)), ss = mix(ssMu, ssBar, at(2));
      g.text(`sum of squares ${fix(ss)}`, [24, 22], { align: 'left', size: 13, c: 'blue', o: at(1) * fade }); g.text(`${fix(ssMu)} − ${n} × ${fix(xb * xb)} = ${fix(ssBar)}`, [376, 22], { align: 'right', size: 13, o: at(3) * fade });
      // the running averages
      const top = 150, base = 268, Y = to(0, 1.4, base, top), shown = live ? v.k : Math.max(1, Math.round(RUNS * during(at(4), 0.1, 1))), K = to(0, RUNS, 44, 376), o = at(4), pts = (a) => range(0, shown - 1).filter((t) => t < 60 || t % 8 === 0 || t === shown - 1).map((t) => [K(t + 1), Y(Math.min(1.4, a[t]))]);
      g.line([[44, base], [376, base]], { c: 'soft', w: 1, o }); g.line([[44, base], [44, top]], { c: 'soft', w: 1, o });
      [[1, 'ink', '1'], [(n - 1) / n, 'soft', fix((n - 1) / n)]].forEach(([y, col, s]) => { g.line([[44, Y(y)], [376, Y(y)]], { c: col, w: 1, dash: true, o: o * 0.7 }); g.text(s, [38, Y(y)], { align: 'right', size: 11, c: col, o }); });
      if (o > 0) { g.line(pts(R.byN), { c: 'pink', w: 2, o }); g.line(pts(R.byN1), { c: 'green', w: 2, o }); }
      g.text(`÷ (n − 1): ${fix(R.byN1[shown - 1])}`, [372, top + 4], { align: 'right', size: 12, c: 'green', o }); g.text(`÷ n: ${fix(R.byN[shown - 1])}   exact ${fix((n - 1) / n)}`, [372, base - 12], { align: 'right', size: 12, c: 'pink', o });
      g.text(`n = ${n}, ${shown} samples`, [200, 142], { size: 12, c: 'soft', o }); g.tex('\\tfrac{n-1}{n}\\sigma^2', [112, Y((n - 1) / n) + 16], { size: 13, c: 'soft', o: at(5) * (1 - at(6)) });
    },
  },
  '2.2': {
    title: 'Chebyshev: far points are expensive',
    beats: [
      { say: 'Forty values, one mark each, with their mean and a band reaching 2 standard deviations either side.' },
      { say: 'The variance is a budget. The squared distances from the mean add up to exactly $n\\sigma^2$: here, forty units of $\\sigma^2$.' },
      { say: 'A value outside the band is at least $2\\sigma$ away, so it spends at least 4 units. The budget can pay for at most ten of them.' },
      { say: 'These bell-shaped values spend far less on the tails: only a couple lie outside, well under the limit of 25%.' },
      { say: 'To reach the limit, pile everything else on the mean and spend the whole budget on ten values sitting exactly at the edge.', move: 3.6 },
      { say: 'Set $k$ and bend the shape between the bell and the worst case. Can the share outside ever pass $1/k^2$?' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 1.25, max: 3, step: 0.25, value: 2 }, { id: 't', label: 'shape', min: 0, max: 1, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = mix(2, v.k, at(5)), t = mix(at(4), v.t, at(5)), S = shapeOf(k, t), X = to(-3.4, 3.4, 24, 376), line = 120, far = (p) => Math.abs(p - S.m) >= k * S.s - 1e-9;
      g.rect(X(S.m - k * S.s), line - 46, X(S.m + k * S.s) - X(S.m - k * S.s), 60, { c: 'blue', w: 1, fill: 0.14, o: at(0) }); g.line([[24, line], [376, line]], { c: 'soft', w: 1.5 });
      const seen = {}; S.x.forEach((p, i) => { const key = Math.round(X(p) / 5), lvl = (seen[key] = (seen[key] ?? 0) + 1) - 1; g.dot([X(p), line - 5 - Math.min(lvl, 9) * 4.4], { c: far(p) ? 'red' : 'ink', r: 3.2, o: during(at(0), i * 0.012, i * 0.012 + 0.4) }); });
      g.line([[X(S.m), line - 50], [X(S.m), line + 16]], { c: 'yellow', w: 2, o: at(0) }); g.text('mean', [X(S.m), line + 26], { size: 12, c: 'yellow', o: at(0) });
      g.text(`−${k}σ`, [X(S.m - k * S.s), line + 26], { size: 12, c: 'blue', o: at(0) }); g.text(`+${k}σ`, [X(S.m + k * S.s), line + 26], { size: 12, c: 'blue', o: at(0) });
      // the budget: each value's squared distance, in units of sigma squared, laid end to end
      const o = at(1), B = to(0, NPT, 24, 376), y = 206, cost = S.x.map((p) => [((p - S.m) / S.s) ** 2, far(p)]).sort((a, b) => b[1] - a[1] || b[0] - a[0]); let run = 0;
      cost.forEach(([c2, f]) => { if (c2 > 1e-6) g.rect(B(run) + 0.5, y, Math.max(0.5, B(run + c2) - B(run) - 1), 26, { c: f ? 'red' : 'blue', w: 0, fill: f ? 0.9 : 0.55, o }); run += c2; });
      g.rect(24, y, 352, 26, { c: 'soft', w: 1.5, fill: 0, o }); g.text(`budget: ${NPT} units of σ², all of it spent`, [24, y - 12], { align: 'left', size: 12, c: 'soft', o });
      const limit = NPT / (k * k), lim = at(2); for (let i = 1; i * k * k <= NPT + 1e-9; i++) g.line([[B(i * k * k), y + 26], [B(i * k * k), y + 34]], { c: 'red', w: 1.5, o: lim });
      g.text(`each value outside costs at least ${fix(k * k, k * k % 1 ? 2 : 0)} units`, [24, y + 46], { align: 'left', size: 12, c: 'red', o: lim });
      g.text(`outside: ${S.out} of ${NPT} = ${fix((100 * S.out) / NPT, 1)}%`, [376, 22], { align: 'right', size: 13, c: 'red', bold: true, o: at(3) }); g.text(`limit 1/k² = ${fix(100 / (k * k), 1)}%, at most ${Math.floor(limit + 1e-9)} values`, [376, 42], { align: 'right', size: 12, o: lim });
    },
  },
};
