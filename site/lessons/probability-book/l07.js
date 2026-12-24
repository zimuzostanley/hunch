// Chapter 7: why the geometric wait has no memory, and why drawing without replacement is tighter.
import { PIX, C, clamp, during, fix, memo, mix, pool, range, tour } from './tools.js';

/** Waits until the first success, from a pool of uniforms: 3000 seeded runs. */
const waits = memo((p) => { const u = pool(711, 3000); return Array.from(u, (x) => 1 + Math.floor(Math.log(1 - x) / Math.log(1 - p))); });
/** Marked items in n draws, with and without putting back, 1500 seeded samples of each. */
const samples = memo((N, n, K) => { const u = pool(727, 18000), put = Array(n + 1).fill(0), keep = Array(n + 1).fill(0); for (let t = 0; t < 1500; t++) { let a = 0, b = 0; for (let i = 0; i < n; i++) { const x = u[t * 12 + i]; if (x < K / N) a++; if (x < (K - b) / (N - i)) b++; } put[a]++; keep[b]++; } return [put, keep]; });

export default {
  '7.1': {
    title: 'The dice keep no ledger',
    beats: [
      { say: 'Roll a die until the first six. Each bar is the chance that the wait ends on that roll. Every bar is five sixths of the one before.' },
      { say: 'Now suppose three rolls have failed. Those three bars are impossible. What do the remaining chances look like?' },
      { say: 'What is left adds up to less than 1. To make it a distribution again, stretch every remaining bar by the same factor.' },
      { say: 'The stretched bars rise to exactly the original heights, only three places to the right.' },
      { say: 'So slide them back. The picture is the one we began with: after three failures the wait ahead is as long as ever. Nothing is overdue.' },
      { say: 'Change the chance of success and the number of failures. The blue number simulates only those runs that failed that often. When does the average further wait move?' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.1, max: 0.6, step: 0.05, value: 0.2 }, { id: 's', label: 'failures so far', min: 0, max: 8, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.4) : 1 / 6, s = end > 0 ? v.s : 3, q = 1 - p, n = 18, w = 20, base = 226, tall = 150 / Math.max(p, 1 / 6), X = (k) => 22 + (k - 1) * w, h = (k) => p * q ** (k - 1) * tall;
      const cut = end > 0 ? 1 : at(1), grow = end > 0 ? 1 : at(2), back = end > 0 ? 0 : at(4);
      g.line([[14, base], [386, base]], { c: 'soft', w: 1.5, o: at(0) });
      range(1, n).forEach((k) => {
        const seen = at(0) * clamp(at(0) * (n + 3) - k), lost = k <= s;
        if (lost) g.rect(X(k), base - h(k), w - 3, h(k), { c: cut > 0 ? 'red' : 'blue', w: 0, fill: mix(0.8, 0.18, cut), o: seen * (1 - back) });
        else { const t = h(k) * mix(1, q ** -s, grow), x = X(k) - back * s * w; g.rect(x, base - t, w - 3, t, { c: grow > 0 ? 'yellow' : 'blue', w: 0, fill: 0.8, o: seen }); }
        g.text(String(k), [X(k) + 8, base + 14], { size: 12, c: 'soft', o: seen * (lost ? 1 - back * 0.4 : 1) });
      });
      const ghost = Math.max(at(3), end); range(1, n - 1).forEach((k) => { const x = X(k) + (1 - back) * s * w; if (x < 380) g.line([[x, base], [x, base - h(k)], [x + w - 3, base - h(k)], [x + w - 3, base]], { c: 'ink', w: 1.2, dash: true, o: ghost * 0.8 }); });
      g.text('first success on this roll', [386, base + 32], { size: 12, c: 'soft', align: 'right', o: at(0) });
      g.text(`${s} failures: these are gone`, [22, 18], { size: 12, c: 'red', align: 'left', o: during(at(1), 0.3, 1) * (1 - at(4)) * (1 - end) });
      g.text(`left over: ${fix(q ** s, 3)}`, [386, 18], { size: 13, c: 'blue', align: 'right', o: during(at(1), 0.3, 1) * (1 - end) });
      g.text(`stretch by 1 / ${fix(q ** s, 3)} = ${fix(q ** -s, 2)}`, [386, 38], { size: 13, c: 'yellow', align: 'right', o: at(2) * (1 - end) });
      g.text('dashed: the bars we started from', [386, 58], { size: 12, c: 'ink', align: 'right', o: at(3) * (1 - end) });
      const all = waits(p), late = all.filter((x) => x > s), m = late.reduce((a, b) => a + b - s, 0) / (late.length || 1);
      g.text(`average further wait after ${s} failures`, [386, 20], { size: 13, align: 'right', o: end }); g.text(`exact 1/p = ${fix(1 / p, 2)}`, [386, 42], { size: 14, bold: true, c: 'yellow', align: 'right', o: end }); g.text(`${late.length} runs that got this far: ${fix(m, 2)}`, [386, 64], { size: 13, c: 'blue', align: 'right', o: end });
    },
  },
  '7.2': {
    title: 'Not putting back: same centre, tighter spread',
    beats: [
      { say: 'A box holds 12 balls, 6 of them yellow. Draw 6 and count the yellow ones. Does it matter whether each ball goes back before the next draw?' },
      { say: 'If it does go back, every draw is 6 in 12. The count is binomial, and even 0 or 6 yellow happen sometimes.' },
      { say: 'If it does not, each yellow drawn leaves fewer yellow behind. A run of yellows makes the next one less likely, so the count is pulled back to the middle.' },
      { say: 'Both have mean 3, because any single draw is still 6 in 12 when you know nothing about the others. Only the spread differs.' },
      { say: 'The variance shrinks by the factor $\\frac{N - n}{N - 1} = \\frac{12 - 6}{12 - 1}$. Emptying the box would shrink it to 0: no luck is left.' },
      { say: 'Make the box bigger, always half yellow. How large must it be before the two kinds of draw can hardly be told apart? Then draw everything.' },
    ],
    controls: [{ id: 'N', label: 'balls in the box', min: 12, max: 60, step: 2, value: 12 }, { id: 'n', label: 'balls drawn', min: 1, max: 12, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), N = end > 0 ? Math.round(tour(end, v.N, 40) / 2) * 2 : 12, n = end > 0 ? v.n : 6, K = N / 2, bin = range(0, n).map((k) => C(n, k) / 2 ** n), hyp = range(0, n).map((k) => (C(K, k) * C(N - K, n - k)) / C(N, n)), base = 250, w = Math.min(40, 330 / (n + 1)), x0 = 200 - (w * (n + 1)) / 2, tall = 105 / Math.max(...bin, ...hyp), [put, keep] = samples(N, n, K);
      const cols = Math.min(N, 30), r = 5.5; range(0, N - 1).forEach((i) => { const x = 200 + (i % cols - (Math.min(cols, N) - 1) / 2) * 12.5, y = 22 + Math.floor(i / cols) * 15; g.dot([x, y], { r, c: i % 2 ? 'yellow' : 'soft', o: at(0) * clamp(at(0) * (N + 3) - i) }); });
      g.line([[30, base], [370, base]], { c: 'soft', w: 1.5, o: Math.max(at(1), 0) });
      range(0, n).forEach((k) => {
        const x = x0 + k * w; g.rect(x + 2, base - bin[k] * tall * at(1), w * 0.42, bin[k] * tall * at(1), { c: 'blue', w: 0, fill: 0.8, o: at(1) }); g.rect(x + 2 + w * 0.44, base - hyp[k] * tall * at(2), w * 0.42, hyp[k] * tall * at(2), { c: 'pink', w: 0, fill: 0.85, o: at(2) });
        g.text(String(k), [x + w / 2, base + 15], { size: 12, c: 'soft', o: at(1) });
        if (end > 0) { g.dot([x + 2 + w * 0.21, base - (put[k] / 1500) * tall], { r: 2.5, c: 'ink', o: end }); g.dot([x + 2 + w * 0.65, base - (keep[k] / 1500) * tall], { r: 2.5, c: 'ink', o: end }); }
      });
      const c = x0 + (n / 2 + 0.5) * w; g.line([[c, base], [c, 128]], { c: 'ink', w: 1.5, dash: true, o: at(3) }); g.text(`mean ${fix(n / 2, 1)}`, [c, base + 34], { size: 12, o: at(3) });
      g.text('put back', [24, 72], { size: 13, c: 'blue', align: 'left', o: at(1) }); g.text('kept out', [24, 94], { size: 13, c: 'pink', align: 'left', o: at(2) });
      const vb = n / 4, vh = (vb * (N - n)) / (N - 1); g.text(`variance ${fix(vb, 2)}`, [90, 72], { size: 13, c: 'blue', align: 'left', o: at(3) }); g.text(`variance ${fix(vh, 2)}`, [90, 94], { size: 13, c: 'pink', align: 'left', o: at(3) });
      g.text(`factor ${N - n}/${N - 1} = ${fix((N - n) / (N - 1), 2)}`, [386, 72], { size: 13, bold: true, c: 'yellow', align: 'right', o: at(4) }); g.text('dots: 1500 samples', [386, 94], { size: 12, align: 'right', o: end });
    },
  },
};
