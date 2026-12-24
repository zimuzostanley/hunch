// Chapter 8, more lessons: from the pile to an error and an interval, two better intervals, how many resamples, coverage and tiny samples, what to resample, which method.
import { PIX, range, mean, sdOf, sorted, quant, normals, uniforms, Phi, invPhi, bell, fix, to, ruler, during, mix, memo, draws, seeded } from './kit.js';
import { tag, sheet, turn, pct, frame, curve, bars, counts, heap } from './draw.js';

// ---------- 8.3  Thirty delivery times with a tail.
const thirty = (s) => uniforms(s, 30).map((u) => Math.round(18 - 14 * Math.log(1 - 0.97 * u))), DATA = thirty(8360), SMOOTH = thirty(8310), med = (x) => quant(x, 0.5), /** The median (or for f = 1 the p90) of B resamples: each draw is counted at its rank, then the ranks are walked to the place wanted. */
  RANKED = [DATA, SMOOTH].map((d) => { const s = sorted(d); return [s, d.map((v) => s.indexOf(v))]; }), copies = memo((B, f, seed) => { const [s, at] = RANKED[f === 2 ? 1 : 0], h = 29 * (f === 1 ? 0.9 : 0.5), lo = Math.floor(h), n = new Uint8Array(30); return range(1, B).map((k) => { const r = seeded(seed + 31 * k); n.fill(0); for (let i = 0; i < 30; i++) n[at[Math.floor(r() * 30)]]++; let j = 0, c = n[0]; while (c <= lo) c += n[++j]; const a = s[j]; while (c <= lo + 1) c += n[++j]; return a + (h - lo) * (s[j] - a); }); });

// ---------- 8.4
const S15 = uniforms(8401, 15).map((u) => 8 - 16 * Math.log(1 - 0.98 * u)), M15 = mean(S15), E15 = sdOf(S15) / Math.sqrt(15), TB = range(1, 1000).map((k) => { const x = draws(8410 + 13 * k, 15, 15).map((i) => S15[i]); return [mean(x), (mean(x) - M15) / Math.max(0.4, sdOf(x) / Math.sqrt(15))]; }), TS = TB.map((p) => p[1]), MS = TB.map((p) => p[0]);

// ---------- 8.6
const cover = memo((n) => { const r = seeded(8600 + n), out = []; for (let k = 0; k < 40; k++) { const x = sorted(range(1, n).map(() => -10 * Math.log(1 - r()))); out.push([x[0], x[n - 1]]); } return out; });

// ---------- 8.7  A slow wave of day-to-day values, and what it looks like cut up.
const WAVE = (() => { const z = normals(8701, 60), out = []; let s = 0; z.forEach((e) => { s = 0.85 * s + e; out.push(s); }); const m = mean(out); return out.map((x) => x - m); })(), cut = memo((L, k) => { const r = seeded(8720 + k), out = []; while (out.length < 60) { const a = Math.floor(r() * (61 - L)); for (let i = 0; i < L && out.length < 60; i++) out.push(a + i); } return out; }), waveSE = memo((L) => sdOf(range(1, 300).map((k) => mean(cut(L, k).map((i) => WAVE[i])))));

export default {
  8.3: {
    title: 'From a pile of copies to an answer',
    beats: [
      { say: 'Thirty delivery times. Their median is the green line. Draw thirty of them with replacement, take the median, and do it again and again.', move: 3 },
      { say: 'A thousand medians. The SD of this pile is the bootstrap standard error. That is all there is to it: no formula was needed.' },
      { say: 'For a range, sort the thousand copies and cut off 25 at each end. What is left is the 95% percentile interval.' },
      { say: 'Another view: a copy strays from the estimate as the estimate strays from the truth. So a long arm to the right means the truth may be far to the left.' },
      { say: 'That flips the interval about the estimate: twice the estimate minus each end. This is the basic interval. The arms swap sides.', move: 3 },
      { say: 'If the pile is symmetric, the two agree. If they disagree, the pile is skewed, and it is worth looking for something better.' },
      { say: 'Switch to p90, the 90% point, and change the level. Does anything in the recipe change?' },
    ],
    controls: [{ id: 'f', label: 'statistic', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'p90' : 'median') }, { id: 'c', label: 'level', min: 50, max: 99, step: 1, value: 95, format: (x) => `${x}%` }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), f = e > 0.5 ? v.f : 0, lev = e > 0.5 ? v.c / 100 : 0.95, C = copies(1000, f, 8330), n = Math.max(1, Math.round(e > 0.5 ? 1000 * during(e, 0.5, 1) : mix(1, mix(40, 1000, at(1)), at(0)))), est = (f ? (x) => quant(x, 0.9) : med)(DATA), X = to(10, 90, 24, 384), H = heap(DATA), lo = quant(C, (1 - lev) / 2), hi = quant(C, (1 + lev) / 2), step = 1, hs = counts(C.slice(0, n), 10, step, 80), top = Math.max(...counts(C, 10, step, 80)), k = 96 / top * (n < 100 ? 4 : 1);
      H.forEach(([x, l]) => g.dot([X(x), 62 - 7 * l], { c: 'blue', r: 3.3 })); g.line([[24, 68], [384, 68]], { c: 'soft', w: 1 }); tag(g, 'the 30 data', 384, 22, { align: 'right' }); g.line([[X(est), 24], [X(est), 196]], { c: 'green', w: 2 }); g.text(`${f ? 'p90' : 'median'} ${fix(est, 1)}`, [X(est) + 6, 84], { size: 13, bold: true, c: 'green', align: 'left' }); hs.forEach((h, i) => { const a = 10 + i, inn = a + 0.5 >= lo && a + 0.5 <= hi; if (h) g.rect(X(a - 0.5) + 0.4, 196 - Math.min(104, h * k), X(1) - X(0) - 0.8, Math.min(104, h * k), { c: at(2) > 0.4 && !inn ? 'red' : 'yellow', w: 0, fill: 0.8 }); }); ruler(g, X, 196, [10, 30, 50, 70, 90]); tag(g, `${n} copies`, 384, 112, { align: 'right' });
      g.text(`SD of the pile ${fix(sdOf(C))}`, [384, 132], { size: 14, bold: true, c: 'pink', align: 'right', o: at(1) }); const bar = (a, b, y, c, w, o) => { g.line([[X(a), y], [X(b), y]], { c, w: 6, o }); g.dot([X(est), y], { c: 'green', r: 5, o }); g.text(`${w} ${fix(a, 1)} to ${fix(b, 1)}`, [384, y - 13], { size: 13, align: 'right', bold: true, c, o }); }; bar(lo, hi, 240, 'yellow', 'percentile', at(2)); const t = at(4); if (at(3) > 0) { const o = at(3); const a = mix(lo, 2 * est - hi, t), b = mix(hi, 2 * est - lo, t); if (t > 0.02) bar(a, b, 276, 'pink', 'basic', t); g.arrow([X(est), 254], [X(hi), 254], { c: 'ink', w: 2, o: o * (1 - t) }); const u = at(5) * (1 - e); [[lo, 2 * est - hi], [hi, 2 * est - lo]].forEach(([p, q], i) => g.line([[X(p), 240], [mix(X(p), X(q), u), mix(240, 276, u)]], { c: 'red', w: 2, dash: true, o: turn(u, i, 2) })); }
    },
  },
  8.4: {
    title: 'Two repairs for a skewed pile',
    beats: [
      { say: 'Fifteen values with a long tail. The bootstrap means are skewed too, and with so few values the percentile interval is too short on the side of the tail.' },
      { say: 'First repair. For each copy, divide its error by its own standard error. This gives a $t^*$ for each copy, like the $t$ of a real sample.' },
      { say: 'These $t^*$ show the trouble: far more room on the left than on the right. A $t$ table would have been the same both ways.' },
      { say: 'Bootstrap-t: use these cuts in place of a table. Lower end: estimate minus the upper cut times SE. Upper end: estimate minus the lower cut times SE.', move: 3 },
      { say: 'The ends cross over, so the long left arm of $t^*$ becomes a long right arm of the interval. That is towards the tail, where it belongs.' },
      { say: 'Second repair, BCa: keep the percentiles, but move the cuts. If 54% of copies fall below the estimate, the pile sits 0.10 SDs too low. Move both cuts up by twice that: 3.9% and 98.5%.' },
      { say: 'Set how many copies fall below the estimate, and watch BCa move both cuts. At 50% you get the plain percentiles back.' },
    ],
    controls: [{ id: 'p', label: 'copies below the estimate', min: 0.35, max: 0.65, step: 0.01, value: 0.6, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const b = at(5), a0 = 1 - b, X = to(5, 50, 24, 384), Z = to(-7, 4, 24, 384), lo = quant(TS, 0.025), hi = quant(TS, 0.975), pl = quant(MS, 0.025), ph = quant(MS, 0.975), h1 = counts(MS, 5, 0.75, 60), h2 = counts(TS, -6, 0.2, 50), T = Math.max(...h1), T2 = Math.max(...h2);
      if (a0 > 0.02) { bars(g, X, 92, 5, 0.75, h1.map((h) => (h / T) * 66 * at(0)), { c: 'yellow', o: a0 }); ruler(g, X, 92, [10, 20, 30, 40, 50], { o: a0 }); tag(g, 'copies of the mean', 384, 20, { align: 'right', o: a0 }); g.line([[X(M15), 22], [X(M15), 92]], { c: 'green', w: 2, o: a0 }); const o1 = at(1) * a0; bars(g, Z, 196, -6, 0.2, h2.map((h) => (h / T2) * 62 * at(1)), { c: 'pink', o: o1, each: (i) => { const x = -5.9 + 0.2 * i; return at(2) > 0.4 && (x < lo || x > hi) ? { c: 'red' } : {}; } }); ruler(g, Z, 196, [-6, -4, -2, 0, 2, 4], { o: o1 }); tag(g, 't* = error / its own SE', 24, 130, { align: 'left', o: o1 });
        const o2 = at(2) * a0; [lo, hi].forEach((c, i) => { g.line([[Z(c), 140], [Z(c), 196]], { c: 'ink', w: 2, dash: true, o: o2 }); g.text(fix(c, 1), [Z(c) + (i ? 6 : -6), 148], { size: 14, bold: true, align: i ? 'left' : 'right', o: o2 }); }); const o3 = at(3) * a0, L = M15 - hi * E15, U = M15 - lo * E15; g.line([[X(pl), 236], [X(ph), 236]], { c: 'yellow', w: 5, o: o2 }); tag(g, 'percentile', 384, 236, { align: 'right', c: 'yellow', o: o2 }); g.line([[X(mix(M15, L, o3)), 266], [X(mix(M15, U, o3)), 266]], { c: 'pink', w: 5, o: o3 }); tag(g, 'bootstrap-t', 384, 266, { align: 'right', c: 'pink', o: o3 }); [236, 266].forEach((y, i) => g.dot([X(M15), y], { c: 'green', r: 5, o: i ? o3 : o2 })); g.arrow([X(M15) + 8, 280], [X(U), 280], { c: 'green', w: 2.5, o: at(4) * a0 }); }
      if (b > 0.02) { const p = mix(0.54, v.p, at(6)), z0 = invPhi(p), c1 = Phi(2 * z0 - 1.96), c2 = Phi(2 * z0 + 1.96), W = to(-3.6, 3.6, 24, 376), Y = (y) => 190 - y * 330, q = (u) => invPhi(u); curve(g, W, Y, (x) => bell(x), -3.6, 3.6, { c: 'yellow', o: b }); ruler(g, W, 190, [-3, -2, -1, 0, 1, 2, 3], { o: b }); g.line([[W(z0), 40], [W(z0), 190]], { c: 'green', w: 2.5, o: b }); g.text(`estimate, ${pct(p)} below`, [W(z0), 28], { size: 13, bold: true, c: 'green', o: b }); [-1.96, 1.96].forEach((c) => g.line([[W(c), 130], [W(c), 190]], { c: 'soft', w: 2, dash: true, o: b })); [[c1, -1], [c2, 1]].forEach(([c, s]) => { const x = q(c); g.line([[W(x), 110], [W(x), 190]], { c: 'pink', w: 3, o: b }); g.text(pct(c, 1), [W(x), 98], { size: 15, bold: true, c: 'pink', o: b }); void s; }); g.line([[W(q(c1)), 230], [W(q(c2)), 230]], { c: 'pink', w: 6, o: b }); tag(g, 'BCa: moved cuts', 200, 250, { c: 'pink', o: b, size: 13 }); g.line([[W(-1.96), 266], [W(1.96), 266]], { c: 'soft', w: 4, o: b }); tag(g, 'plain: 2.5% and 97.5%', 200, 284, { o: b, size: 13 }); }
    },
  },
  8.5: {
    title: 'How many resamples are enough?',
    beats: [
      { say: 'Work out the bootstrap SE of a median with only 25 resamples. Then do it again with other random numbers. The answers differ a lot.' },
      { say: 'That wobble has nothing to do with your data. It comes from the resampling, and it is called Monte Carlo error.' },
      { say: 'With 100 resamples it halves, with 400 it halves again. The rule is $\\text{SE}/\\sqrt{2B}$, where $B$ is the number of resamples.', move: 3 },
      { say: 'More resamples cost only computer time. A thousand is plenty for an SE. The ends of an interval need more, as only the few copies in the tails set them.' },
      { say: 'But the blue bar stays as long as it is. It is the error from having just 30 data, and no number of resamples makes it narrower.' },
      { say: 'Choose $B$. For what would you need more data, and for what only more computing?' },
    ],
    controls: [{ id: 'b', label: 'resamples', min: 25, max: 1000, step: 25, value: 200 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(5), Y = to(0, 5, 236, 40), SE = sdOf(copies(1000, 2, 8330)), col = (B, x, o, w) => { if (o < 0.02) return; range(0, 13).forEach((k) => g.dot([x - w / 2 + (w * k) / 13, Y(sdOf(copies(1000, 2, 8330 + 77771 * (k + 1)).slice(0, B)))], { c: 'yellow', r: 4, o: turn(o, k, 14) })); const m = SE / Math.sqrt(2 * B); g.rect(x - w / 2 - 6, Y(SE + 2 * m), w + 12, Y(SE - 2 * m) - Y(SE + 2 * m), { c: 'pink', w: 1.5, fill: 0.12, o: o * at(1) }); g.text(`B = ${B}`, [x, 252], { size: 14, bold: true, o }); tag(g, `± ${fix(m)}`, x, 270, { c: 'pink', o: o * at(1), size: 13 }); };
      frame(g, 40, 384, 236, 36); tag(g, 'bootstrap SE of the median', 40, 20, { align: 'left' }); [0, 1, 2, 3, 4, 5].forEach((k) => tag(g, String(k), 32, Y(k), { align: 'right' })); g.line([[40, Y(SE)], [384, Y(SE)]], { c: 'green', w: 1.5, dash: true, o: at(1) });
      if (e < 0.98) { col(25, 86, at(0) * (1 - e), 56); col(100, 172, during(at(2), 0, 0.5) * (1 - e), 56); col(400, 258, during(at(2), 0.5, 1) * (1 - e), 56); col(1000, 336, at(3) * (1 - e), 56); } if (e > 0.02) col(v.b, 212, e, 200); const o = at(4); g.line([[384, Y(0)], [384, Y(SE)]], { c: 'blue', w: 6, o }); g.text(e > 0.5 ? 'blue: error of the median, from 30 data' : 'blue: error from the data', [230, 56], { size: 13, bold: true, c: 'blue', o });
    },
  },
  8.6: {
    title: 'Does 95% really mean 95%?',
    beats: [
      { say: 'A promise can be tested. Take a population whose median you know, draw many samples, build an interval each time, and count how many catch it.' },
      { say: 'Here the interval runs from the smallest to the largest of 5 values. It misses only if all five land on the same side of the median.', move: 3 },
      { say: 'That is five heads or five tails: $2 \\times \\frac{1}{32} = 6.25\\%$. So even the widest interval you can take covers only 93.75%.' },
      { say: 'With 5 values there is no exact 95% interval for the median. From 6 values on there is: $1 - 2 \\times \\frac{1}{64} = 96.9\\%$.' },
      { say: 'A bootstrap cannot rescue you here. It only reuses the same five values, so its interval lies inside this range, and covers less.' },
      { say: 'The share that catches the truth is called coverage. If a method called 95% reaches 88% in such a test, its intervals are too short.' },
      { say: 'Far quantiles need far more. The largest of $n$ values lies above the true p99 with chance $1 - 0.99^n$. That reaches 95% only at 299 values.', move: 3 },
      { say: 'Back to the median. Change the sample size. The count is from 40 tries and jumps about. The formula $1 - 2 \\times 0.5^n$ does not.' },
    ],
    controls: [{ id: 'n', label: 'values in a sample', min: 2, max: 10, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); if (at(6) > 0 && at(7) < 0.5) { const o = at(6), X = to(0, 500, 50, 380), Y = to(0, 1, 230, 40); ruler(g, X, 230, [0, 100, 200, 299, 400, 500], { o }); tag(g, 'number of values', 380, 262, { align: 'right', o }); [0, 0.5, 1].forEach((p) => tag(g, pct(p), 42, Y(p), { align: 'right', o })); g.line([[50, Y(0.95)], [380, Y(0.95)]], { c: 'green', w: 2, dash: true, o }); g.text('95%', [56, Y(0.95) - 12], { size: 13, bold: true, c: 'green', align: 'left', o }); g.line(range(0, 100).map((i) => [X(5 * i), Y(1 - 0.99 ** (5 * i))]), { c: 'blue', w: 3, o, upto: o }); g.line([[X(299), Y(0.95)], [X(299), 230]], { c: 'yellow', w: 2.5, dash: true, o: during(o, 0.6, 1) }); g.dot([X(299), Y(0.95)], { c: 'yellow', r: 6.5, o: during(o, 0.6, 1) }); g.text('chance that the largest is above p99', [215, 16], { size: 14, bold: true, c: 'blue', o }); return; }
      const e = at(7) > 0.5, n = e ? v.n : at(3) > 0.5 && at(4) < 0.02 ? 6 : 5, C = cover(n), M = 10 * Math.log(2), X = to(0, 40, 24, 250), go = Math.max(at(0) * 0.15, at(1)), k = e ? 40 : at(3) > 0.5 && at(4) < 0.02 ? Math.max(1, Math.round(40 * during(at(3), 0.5, 1))) : Math.max(1, Math.round(40 * go)), hit = C.slice(0, k).filter(([a, b]) => a < M && b > M).length;
      C.slice(0, k).forEach(([a, b], i) => { const ok = a < M && b > M, y = 36 + 5.4 * i; g.line([[X(a), y], [X(Math.min(b, 41)), y]], { c: ok ? 'blue' : 'red', w: ok ? 2 : 3 }); [a, Math.min(b, 41)].forEach((x) => g.dot([X(x), y], { c: ok ? 'blue' : 'red', r: 2 })); }); g.line([[X(M), 28], [X(M), 254]], { c: 'green', w: 2.5 }); tag(g, 'true median', X(M), 16, { c: 'green', size: 13 }); ruler(g, X, 258, [0, 10, 20, 30, 40]);
      g.text(`${n} values`, [324, 40], { size: 16, bold: true }); g.text(`${hit} of ${k} catch it`, [324, 64], { size: 14, c: 'blue' }); const o2 = at(2); range(0, n - 1).forEach((i) => { const p = 324 + 15 * (i - (n - 1) / 2); g.dot([p, 98], { c: 'red', r: 5.5, o: o2 }); g.dot([p, 118], { c: 'red', r: 5.5, ring: true, o: o2 }); }); tag(g, 'all above, or all below', 324, 138, { o: o2 }); g.text(`2 / ${2 ** n} = ${pct(2 * 0.5 ** n, 2)}`, [324, 160], { size: 14, bold: true, c: 'red', o: o2 }); g.text(`covers ${pct(1 - 2 * 0.5 ** n, 2)}`, [324, 186], { size: 16, bold: true, c: 1 - 2 * 0.5 ** n >= 0.95 ? 'green' : 'yellow', o: o2 });
      const o4 = at(4) * (1 - at(7)); tag(g, 'bootstrap range:', 324, 214, { o: o4 }); tag(g, 'inside this one', 324, 230, { o: o4 }); const o5 = at(5) * (1 - at(7)); g.text('95% said, 88% kept:', [324, 254], { size: 13, c: 'pink', bold: true, o: o5 }); g.text('too short', [324, 272], { size: 13, c: 'pink', bold: true, o: o5 });
    },
  },
  8.7: {
    title: 'Copy the way the data came',
    beats: [
      { say: 'Sixty days of a value that drifts: a high day is followed by another high day. We want the error of its mean.' },
      { say: 'The plain bootstrap draws single days in any order. The drift is gone, the copy is mere noise, and its means hardly vary.', move: 3 },
      { say: 'The block bootstrap draws whole blocks of days instead, say ten in a row. Inside a block the days keep their neighbours, so the copies drift like the data.', move: 3 },
      { say: 'And the error comes out larger, as it should. Days that resemble each other tell you less than the same number of separate days.' },
      { say: 'The rule: resample the units that were drawn independently. If 40 shops were picked and all their orders taken, draw shops, not orders. And keep a pair $(x, y)$ together.' },
      { say: 'Some targets break the bootstrap whatever you draw. The largest value of a copy can never pass the largest you have, so its pile is a wall.' },
      { say: 'Change the block length. What does the error do as the blocks grow past the drift?' },
    ],
    controls: [{ id: 'l', label: 'days in a block', min: 1, max: 20, step: 1, value: 5 }, { id: 'k', label: 'copy', min: 1, max: 20, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, X = to(0, 60, 24, 384), Y = to(-4.6, 4.6, 104, 24), W = to(-4.6, 4.6, 208, 128), C = ['blue', 'yellow', 'pink', 'green', 'red'], block = at(2) > 0.5, L = e ? v.l : block ? 10 : 1, k = e ? v.k : 2, I = cut(L, k), s = Math.max(at(1) < 1 ? at(1) : at(2) < 0.5 ? 1 - 2 * at(2) : 2 * at(2) - 1, e ? 1 : 0), wall = at(5) * (1 - at(6));
      g.line([[24, Y(0)], [384, Y(0)]], { c: 'faint', w: 1 }); g.line(WAVE.map((y, i) => [X(i + 0.5), Y(y)]), { c: 'soft', w: 1.5, upto: at(0) }); WAVE.forEach((y, i) => g.dot([X(i + 0.5), Y(y)], { c: C[Math.floor(i / 12)], r: 3.2, o: turn(at(0), i, 60) })); tag(g, 'the 60 days', 24, 12, { align: 'left' });
      if (wall < 0.98) { const o = 1 - wall; g.line([[24, W(0)], [384, W(0)]], { c: 'faint', w: 1, o: at(1) * o }); if (s > 0.02) { I.forEach((d, i) => { if (i && I[i - 1] + 1 === d && i % L) g.line([[X(i - 0.5), W(WAVE[I[i - 1]])], [X(i + 0.5), W(WAVE[d])]], { c: 'soft', w: 1.2, o: s * o }); g.dot([X(i + 0.5), W(WAVE[d])], { c: C[Math.floor(d / 12)], r: 3.2, o: o * turn(s, i, 60) }); }); if (L > 1) range(1, Math.ceil(60 / L) - 1).forEach((j) => g.line([[X(j * L), 126], [X(j * L), 210]], { c: 'faint', w: 1.5, o: s * o })); } tag(g, L > 1 ? `a copy from blocks of ${L} days` : 'a copy, day by day', 24, 122, { align: 'left', o: at(1) * o }); }
      const Z = to(0, 1.1, 130, 360), bar = (y, l, w, c, o) => { g.text(w, [122, y], { size: 13, align: 'right', o }); g.rect(130, y - 7, (Z(waveSE(l)) - 130) * o, 14, { c, w: 0, fill: 0.8, o }); g.text(fix(waveSE(l)), [Z(waveSE(l)) + 6, y], { size: 13, bold: true, align: 'left', o }); }; const ob = (1 - wall); tag(g, 'error of the mean', 24, 228, { align: 'left', o: at(1) * ob }); bar(246, 1, 'single days', 'red', at(1) * ob); if (at(2) > 0.02) bar(270, e ? Math.max(1, L) : 10, `blocks of ${e ? L : 10}`, 'green', at(2) * ob); { const q = at(3) * (1 - at(6)) * ob; g.line([[Z(waveSE(1)), 260], [mix(Z(waveSE(1)), Z(waveSE(10)), q), 260]], { c: 'pink', w: 3, o: q }); g.text(`${fix(waveSE(10) / waveSE(1), 1)} times as large`, [384, 270], { size: 13, bold: true, c: 'pink', align: 'right', o: q }); } if (at(4) > 0 && wall < 0.5) g.text('draw what was drawn', [384, 228], { size: 13, bold: true, c: 'yellow', align: 'right', o: at(4) * (1 - at(5)) });
      if (wall > 0.02) { const m = [63.6, 23.3, 8.4, 3, 1.1]; tag(g, 'largest value of a copy, compared with the data', 200, 124, { size: 13, o: wall }); m.forEach((p, i) => { const x = 300 - 56 * i; g.rect(x - 20, 262 - 1.75 * p * wall, 40, 1.75 * p * wall, { c: i ? 'blue' : 'red', w: 0, fill: 0.8, o: wall }); g.text(pct(p / 100), [x, 252 - 1.75 * p], { size: 13, bold: true, o: wall }); tag(g, ['largest', '2nd', '3rd', '4th', '5th'][i], x, 276, { o: wall }); }); g.line([[326, 140], [326, 262]], { c: 'red', w: 2, dash: true, o: wall }); tag(g, 'never', 356, 200, { c: 'red', o: wall, size: 13 }); }
    },
  },
  8.8: {
    title: 'Resample or shuffle? Choosing a method',
    beats: [
      { say: 'Two groups, ten values each. There are two different questions, and each has its own way of mixing the data.' },
      { say: 'How big is the difference? Resample inside each group. Group blue stays blue, yellow stays yellow, and the copies spread around the gap you saw.', move: 3 },
      { say: 'Could it be chance alone? Pretend the labels mean nothing: throw all twenty together and deal them out again. The copies spread around 0.', move: 3 },
      { say: 'The centre moves, and here the pile is wider too: dealing all twenty together mixes the gap into the spread. The first gives an interval for the size, the second a p-value.' },
      { say: 'And which interval? Is there a good formula, as for a mean of many values? Use it. For a median use order statistics, which need no assumption.' },
      { say: 'No formula, as for a ratio of two p90s: the bootstrap. Days in a row: blocks. A maximum, or a very heavy tail (lesson 8.11): neither, you need a model.' },
      { say: 'Slide the true gap. One pile follows it. Which one stays at 0, and why must it?' },
    ],
    controls: [{ id: 'd', label: 'gap between the groups', min: -10, max: 12, step: 0.5, value: -5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), d = mix(9, v.d, e), A = normals(8801, 10).map((z) => 40 + 5 * z), B0 = normals(8803, 10).map((z) => 40 + 5 * z), adj = mean(A) - mean(B0), B = B0.map((x) => x + adj + d), X = to(20, 64, 24, 384), Z = to(-18, 18, 24, 384), all = [...A, ...B];
      A.forEach((x, i) => g.dot([X(x), 36], { c: 'blue', r: 4.5, o: turn(at(0), i, 10) })); B.forEach((x, i) => g.dot([X(x), 60], { c: 'yellow', r: 4.5, o: turn(at(0), i, 10) })); g.line([[X(mean(A)), 26], [X(mean(A)), 46]], { c: 'blue', w: 3, o: at(0) }); g.line([[X(mean(B)), 50], [X(mean(B)), 70]], { c: 'yellow', w: 3, o: at(0) }); tag(g, 'the data', 24, 14, { align: 'left' });
      const boot = range(1, 200).map((k) => mean(draws(8810 + 7 * k, 10, 10).map((i) => B[i])) - mean(draws(8811 + 7 * k + 3, 10, 10).map((i) => A[i]))), shuf = range(1, 200).map((k) => { const r = seeded(9000 + 11 * k), o = range(0, 19).map((i) => [r(), i]).sort((p, q) => p[0] - q[0]).map((p) => p[1]); return mean(o.slice(0, 10).map((i) => all[i])) - mean(o.slice(10).map((i) => all[i])); });
      const list = at(4) * (1 - e), dim = 1 - list, pile = (xs, y, c, o, w, t) => { heap(xs, 0.6).forEach(([x, l], i) => { if (Math.abs(x) < 18) g.dot([Z(x), y - 3 - 2 * l], { c, r: 1.8, o: o * dim * turn(t, i, 200) }); }); ruler(g, Z, y, [-15, -10, -5, 0, 5, 10, 15], { o: o * dim }); tag(g, w, 24, y - 74, { align: 'left', c, o: o * dim, size: 13 }); };
      pile(boot, 166, 'pink', at(1), 'resampled inside the groups', at(1)); pile(shuf, 266, 'green', at(2), 'labels dealt again', at(2)); g.line([[Z(d), 110], [Z(d), 166]], { c: 'ink', w: 2, dash: true, o: at(1) * dim }); g.line([[Z(0), 212], [Z(0), 266]], { c: 'ink', w: 2, dash: true, o: at(2) * dim }); g.text('size: interval', [384, 92], { size: 14, bold: true, c: 'pink', align: 'right', o: at(3) * dim }); g.text('chance: p-value', [384, 192], { size: 14, bold: true, c: 'green', align: 'right', o: at(3) * dim });
      sheet(g, 30, 92, [190, 150], 26, [['you want', 'use'], ['mean, many values', 't interval'], ['median or p90, one group', 'order statistics'], ['anything without a formula', 'bootstrap'], ['days in a row', 'blocks'], ['maximum, heavy tail', 'a model']], { o: list, size: 14, cell: (i, j) => ({ c: !i ? 'soft' : j ? 'yellow' : 'ink', o: list * (i > 2 ? turn(at(5), i - 3, 3) : 1) }) });
    },
  },
};
