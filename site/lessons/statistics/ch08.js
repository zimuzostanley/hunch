// Chapter 8: an interval for a median from coin tossing alone, and why resampling cannot see past the largest value.
import { PIX, range, total, fix, to, ruler, memo, during, mix, Phi } from './kit.js';

const choose = memo((n, k) => { let c = 1; for (let i = 1; i <= k; i++) c = (c * (n - k + i)) / i; return c; });
const pmf = memo((n, k, p) => choose(n, k) * p ** k * (1 - p) ** (n - k));
// ---------- 8.1  Two populations, each given by the value with a share p below it.
const long = (p) => -Math.log(1 - p), humps = memo((p) => { let lo = -1, hi = 6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (0.5 * Phi((m - 1) / 0.35) + 0.5 * Phi((m - 3) / 0.4) < p) lo = m; else hi = m; } return lo; });
const SHARES = [0.08, 0.17, 0.22, 0.31, 0.36, 0.44, 0.58, 0.63, 0.79, 0.92, 0.12, 0.27, 0.4, 0.53, 0.68, 0.73, 0.84, 0.88, 0.48, 0.96, 0.05, 0.34, 0.61, 0.7, 0.55], GRID = range(1, 98).map((i) => i / 100);
// ---------- 8.2  Twenty values between 0 and 10.
const SEEN = [0.7, 1.1, 1.9, 2.2, 2.8, 3.1, 3.9, 4.3, 4.6, 5.2, 5.7, 6.0, 6.4, 7.1, 7.3, 7.8, 8.4, 8.7, 9.1, 9.5], N = SEEN.length;
const upTo = (n, k, p) => total(range(0, k).map((i) => pmf(n, i, p)));
/** How often the kth largest of a resample is each of the values seen. */
const spikes = memo((k) => SEEN.map((_, m) => upTo(N, k - 1, 1 - (m + 1) / N) - (m ? upTo(N, k - 1, 1 - m / N) : 0)));
/** The true density of the kth largest of twenty, at x between 0 and 10. */
const real = (k, x) => (k * choose(N, k) * (x / 10) ** (N - k) * (1 - x / 10) ** (k - 1)) / 10;
const nth = (k) => (k === 1 ? 'largest' : `${k}${['', 'st', 'nd', 'rd'][k] ?? 'th'} largest`);

export default {
  8.1: {
    title: 'An interval from coin flips alone',
    beats: [
      { say: 'A population of some unknown shape, and ten values from it. We want its median, the green line with half of everything on each side.' },
      { say: 'Half on each side: so each value lands left or right of the line like a fair coin. Here six fell left and four fell right.' },
      { say: 'Take the whole range as the interval. It misses the median only if all ten coins agree: ten lefts, or ten rights.' },
      { say: 'Now drop the two end values. The narrower interval misses if a side has none or one. The red bars add up to 2.1%.' },
      { say: 'Bend the population into another shape. The values move, and the median too, but the coins do not care. Still 97.9%. For p90 the count is the same, only each coin falls left with chance 0.9.', move: 4 },
      { say: 'Choose how many values to take and how many to drop. With 25 values, how narrow can it be and still be right 95% of the time?' },
    ],
    controls: [{ id: 'n', label: 'values', min: 5, max: 25, step: 1, value: 20 }, { id: 'j', label: 'dropped at each end', min: 0, max: 9, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(5) > 0.5, n = end ? v.n : 10, drop = end ? Math.min(v.j, Math.floor((n - 1) / 2)) : at(3) > 0.5 ? 1 : 0, bend = at(4), Q = (p) => mix(long(p), humps(p), bend), X = to(0, 4.3, 24, 384), base = 112;
      const curve = GRID.map((p) => [X(Q(p)), base - 88 * Math.min(1, 0.02 / (Q(p + 0.01) - Q(p - 0.01)) / mix(1, 0.62, bend))]), med = X(Q(0.5));
      g.line(curve, { c: 'soft', w: 2 }); g.line([[24, base], [384, base]], { c: 'soft', w: 1.5 }); g.line([[med, 20], [med, 150]], { c: 'green', w: 2 }); g.text('true median', [med + 6, 14], { size: 12, c: 'green', align: 'left' });
      const ps = SHARES.slice(0, n).sort((a, b) => a - b), xs = ps.map((p) => X(Q(p))), k = ps.filter((p) => p < 0.5).length;
      xs.forEach((x, i) => { const y = mix(24, base, during(at(0), (i / xs.length) * 0.5, (i / xs.length) * 0.5 + 0.5)); g.dot([x, y], { c: 'ink', r: 4.5, o: at(0) * (1 - at(1)) }); g.dot([x, y], { c: ps[i] < 0.5 ? 'blue' : 'yellow', r: 4.5, o: at(1) }); });
      const a = end ? xs[drop] : mix(xs[0], xs[1], at(3)), b = end ? xs[n - 1 - drop] : mix(xs[n - 1], xs[n - 2], at(3)); g.line([[mix(med, a, at(2)), 134], [mix(med, b, at(2)), 134]], { c: 'ink', w: 5, o: at(2) });
      g.text(`${k} left`, [24, 152], { align: 'left', size: 13, bold: true, c: 'blue', o: at(1) }); g.text(`${n - k} right`, [384, 152], { align: 'right', size: 13, bold: true, c: 'yellow', o: at(1) });
      // how many of n fair coins fall left
      const floor = 250, gap = Math.min(24, 300 / (n + 1)), x0 = 200 - (gap * n) / 2, top = pmf(n, Math.floor(n / 2), 0.5), o = at(2); let miss = 0;
      range(0, n).forEach((i) => { const out = i <= drop || i >= n - drop, h = Math.max(1.5, (72 * (1 - Math.sin(Math.PI * at(5))) * pmf(n, i, 0.5)) / top); if (out) miss += pmf(n, i, 0.5); g.rect(x0 + (i - 0.5) * gap + 1, floor - h * o, gap - 2, h * o, { c: out ? 'red' : 'blue', w: 0, fill: 0.7, o }); if (n < 13 || i % 5 === 0) g.text(String(i), [x0 + i * gap, floor + 11], { size: 11, c: out ? 'red' : 'soft', o }); });
      g.text('how many fall left', [200, 166], { size: 12, c: 'soft', o }); g.text(`misses ${fix(100 * miss, 1)}%, right ${fix(100 * (1 - miss), 1)}%`, [200, 284], { size: 14, bold: true, c: 1 - miss >= 0.95 ? 'green' : 'red', o });
    },
  },
  8.2: {
    title: 'What resampling cannot see',
    beats: [
      { say: 'Twenty values spread evenly between 0 and a hidden limit of 10. The largest seen is 9.5. Use the largest to guess the limit.' },
      { say: 'Bootstrap it. A resample copies these twenty dots, so its largest value must be one of them. Mostly it is 9.5 again.' },
      { say: 'Over all resamples, 64% have 9.5 on top, and the rest fall back to the next few dots. None ever goes past 9.5.', move: 3.4 },
      { say: 'So any interval cut from these bars stops at 9.5 or before. It misses the limit every time, and more resamples will not help.' },
      { say: 'Fresh samples of twenty would behave like this: a smooth pile, rising to the limit. The bars above are no picture of it.', move: 3.4 },
      { say: 'Step back from the edge: follow the 2nd largest, the 5th, the 10th. When do the bars begin to look like the pile?' },
    ],
    controls: [{ id: 'k', label: 'which largest', min: 1, max: 10, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = at(5) > 0.5 ? v.k : 1, X = to(0, 10.4, 20, 384), row = 38, one = at(1) * (1 - at(2)), top = 158, low = 262, S = spikes(k), big = Math.max(...S), turn = 1 - Math.sin(Math.PI * at(5));
      g.line([[X(0), row], [X(10), row]], { c: 'soft', w: 1.5 }); g.line([[X(10), 22], [X(10), mix(56, low, Math.max(at(1), at(4)))]], { c: 'green', w: 2 }); g.text('limit', [X(10), 12], { size: 12, c: 'green' });
      SEEN.forEach((x, i) => g.dot([X(x), row], { c: i === N - k ? 'yellow' : 'ink', r: 4.5 })); g.text(k === 1 ? 'largest seen, 9.5' : `${nth(k)}, ${SEEN[N - k]}`, [X(SEEN[N - k]) - 8, 18], { align: 'right', size: 12, c: 'yellow', o: at(0) });
      // one resample, dropped onto the upper line
      const copy = [0, 1, 1, 3, 4, 6, 6, 6, 8, 9, 11, 12, 12, 13, 15, 16, 16, 17, 19, 19], tall = {}; copy.forEach((i) => { tall[i] = (tall[i] ?? -1) + 1; g.dot([X(SEEN[i]), mix(row, top - 7 - 10 * tall[i], at(1))], { c: i === 19 ? 'yellow' : 'blue', r: 4, o: one }); });
      g.line([[X(0), top], [X(10), top]], { c: 'soft', w: 1.5, o: at(1) }); g.text('one resample', [X(0), 74], { align: 'left', size: 12, c: 'blue', o: one });
      const pile = at(2); S.forEach((p, i) => { const h = (76 * p * turn) / big; if (p > 0.001) g.rect(X(SEEN[i]) - 5, top - h * pile, 10, h * pile, { c: 'red', w: 0, fill: 0.7, o: pile }); if (p === big) g.text(`${fix(100 * p, 0)}%`, [X(SEEN[i]) - 9, top - h + 6], { align: 'right', size: 13, bold: true, c: 'red', o: pile }); });
      g.text(`${nth(k)}, by resampling`, [X(0), 74], { align: 'left', size: 12, c: 'red', o: pile });
      let cum = 0, lo = null, hi = null; S.forEach((p, i) => { cum += p; if (lo === null && cum >= 0.025) lo = SEEN[i]; if (hi === null && cum >= 0.975) hi = SEEN[i]; });
      g.line([[X(hi), top + 10], [mix(X(hi), X(lo), at(3)), top + 10]], { c: 'red', w: 4, o: at(3) }); g.text(`95%: ${fix(lo, 1)} to ${fix(hi, 1)}`, [X(lo) - 8, top + 12], { align: 'right', size: 12, c: 'red', o: at(3) });
      // what fresh samples really give
      const xs = range(0, 200).map((i) => i / 20), ys = xs.map((x) => real(k, x)), peak = Math.max(...ys), rise = at(4) * turn; g.line(xs.map((x, i) => [X(x), low - (62 * ys[i] * rise) / peak]), { c: 'blue', w: 2.5, o: at(4) });
      xs.forEach((x, i) => { if (i % 2) g.line([[X(x), low], [X(x), low - (62 * ys[i] * rise) / peak]], { c: 'blue', w: 3, o: 0.3 * at(4) }); }); g.text(`${nth(k)}, by fresh samples`, [X(0), 200], { align: 'left', size: 12, c: 'blue', o: at(4) });
      ruler(g, X, low, [0, 2, 4, 6, 8, 10], { o: at(1) });
    },
  },
};
