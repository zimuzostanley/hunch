// Chapter 21: bars under a smooth curve and the half step at their edge; then the lopsidedness of a sum draining away.
import { PIX, C, Phi, bell, clamp, fix, mix, range, tour } from './tools.js';

const lg = (a) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5]; let y = a, t = a + 5.5, s = 1.000000000190015; t -= (a + 0.5) * Math.log(t); c.forEach((v) => { s += v / ++y; }); return -t + Math.log((2.5066282746310005 * s) / a); };
/** Density of the standardised sum of n exponentials. */
const summed = (n) => (z) => { const x = n + z * Math.sqrt(n); return x <= 0 ? 0 : Math.sqrt(n) * Math.exp((n - 1) * Math.log(x) - x - lg(n)); };

export default {
  '21.1': {
    title: 'The half step at the edge of a bar',
    beats: [
      { say: 'Heads in 16 tosses of a fair coin. Each bar is one wide and sits over its whole number, so its area is its chance.' },
      { say: 'Lay the bell with the same mean 8 and standard deviation 2 on top. Its area matches the bars well.' },
      { say: 'How likely are 6 heads or fewer? The red bars add to 0.2272.' },
      { say: 'Cut the bell at 6 and you slice the last bar in half. The area to the left is only 0.1587.' },
      { say: 'The bar for 6 reaches to 6.5. Move the cut there and the area is 0.2266: almost exact, for half a step.' },
      { say: 'Move the cut. Which position is best for “at most 6”, and which would serve “fewer than 6”?' },
    ],
    controls: [{ id: 'c', label: 'cut', min: 2, max: 12, step: 0.1, value: 5.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), W = 23, X = (x) => 200 + (x - 8) * W, base = 216, H = 800, p = (k) => C(16, k) / 65536, cut = end > 0 ? tour(end, v.c, 6.5) : at(4) > 0 ? mix(6, 6.5, at(4)) : 6, last = end > 0 ? Math.round(cut - 0.5) : 6, red = Math.max(at(2), end);
      range(1, 15).forEach((k) => { const o = clamp(at(0) * 18 - k); g.rect(X(k) - W / 2, base - p(k) * H, W, p(k) * H, { c: k <= last && red > 0 ? 'red' : 'blue', w: 1.2, fill: k <= last ? 0.3 + 0.25 * red : 0.3, o }); g.text(String(k), [X(k), base + 14], { size: 11.5, c: k <= last && red > 0 ? 'red' : 'soft', o }); });
      const f = (x) => bell(x, 8, 2), xs = range(0, 140).map((i) => 1 + i / 10); g.line(xs.map((x) => [X(x), base - f(x) * H]), { c: 'yellow', w: 2.4, o: at(1), upto: at(1) });
      const c = Math.max(at(3), end); if (c > 0) { const L = xs.filter((x) => x < cut).concat(cut); g.poly([[X(1), base], ...L.map((x) => [X(x), base - f(x) * H]), [X(cut), base]], { c: 'yellow', w: 0, fill: 0.35, o: c }); g.line([[X(cut), base + 4], [X(cut), 40]], { c: 'ink', w: 1.8, dash: true, o: c }); g.text(`cut at ${fix(cut, 1)}`, [X(cut), 28], { size: 13, bold: true, c: 'ink', o: c }); }
      const s = range(0, last).reduce((t, k) => t + p(k), 0); g.text(`bars up to ${last}: ${fix(s, 4)}`, [110, 270], { size: 14, bold: true, c: 'red', o: red }); g.text(`bell: ${fix(Phi((cut - 8) / 2), 4)}`, [300, 270], { size: 14, bold: true, c: 'yellow', o: c });
    },
  },
  '21.2': {
    title: 'The lopsidedness drains away',
    beats: [
      { say: 'A waiting time: most are short, a few are very long. Shifted and scaled to mean 0 and spread 1, it can’t go below -1.' },
      { say: 'Add three waits and standardise again. The wall on the left moves out, and the peak slides towards the middle.', move: 2.4 },
      { say: 'Thirty waits. The curve is hard to tell from the bell. Only the mean and the spread were kept fixed.', move: 2.6 },
      { say: 'Measure the lopsidedness, the skewness: 2 for one wait, $\\frac{2}{\\sqrt n}$ for $n$ of them. It fades, but slowly.' },
      { say: 'Look at the tail beyond 2. The bell says 2.3%. For a few waits the truth is about twice that.' },
      { say: 'Slide $n$. How many waits until the tail beyond 2 is down to 2.8%?' },
    ],
    controls: [{ id: 'n', label: 'waits', min: 1, max: 150, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = Math.max(1, end > 0 ? Math.round(tour(end, v.n, 120)) : at(4) > 0 ? mix(30, 4, clamp(at(4) * 1.5)) : 1 + 2 * at(1) + 27 * at(2)), f = summed(n), X = (z) => 150 + z * 47, base = 206, H = 190, zs = range(0, 280).map((i) => -3 + (i * 8) / 280), Y = (y) => base - Math.min(1, y) * H;
      g.line([[8, base], [390, base]], { c: 'soft', w: 1.2 }); range(-3, 5).forEach((k) => g.text(String(k), [X(k), base + 14], { size: 11.5, c: 'soft' }));
      g.line(zs.map((z) => [X(z), Y(bell(z, 0, 1))]), { c: 'yellow', w: 2, dash: true, o: 0.9 }); g.text('bell', [X(-1.9), Y(0.13)], { size: 12.5, c: 'yellow' });
      const L = zs.map((z) => [X(z), Y(f(z))]); g.line(L, { c: 'blue', w: 2.6, o: at(0), upto: at(0) }); const t = Math.max(at(4), end); if (t > 0) { const T = zs.filter((z) => z >= 2); g.poly([[X(2), base], ...T.map((z) => [X(z), Y(f(z))]), [X(5), base]], { c: 'red', w: 0, fill: 0.7, o: t }); }
      let tail = 0; for (let i = 0; i < 700; i++) tail += (f(2 + (i + 0.5) / 100)) / 100; g.text(`${Math.round(n)} ${Math.round(n) === 1 ? 'wait' : 'waits'}`, [330, 40], { size: 16, bold: true, c: 'blue' });
      const s = Math.max(at(3), end); g.text(`skewness ${fix(2 / Math.sqrt(n), 2)}`, [104, 262], { size: 14, bold: true, c: 'ink', o: s }); g.rect(40, 276, 128, 7, { c: 'soft', w: 0.8, fill: 0, o: s }); g.rect(40, 276, 64 * (2 / Math.sqrt(n)), 7, { c: 'ink', w: 0, fill: 0.8, o: s }); g.text(`beyond 2: ${fix(100 * tail, 1)}%`, [298, 262], { size: 14, bold: true, c: 'red', o: t }); g.text('bell: 2.3%', [298, 281], { size: 12.5, c: 'yellow', o: t });
    },
  },
};
