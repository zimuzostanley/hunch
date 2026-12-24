// Chapter 7: why an estimated SD calls for t, how Wilson turns the question round, and why overlap is not a test.
import { PIX, range, mean, sdOf, fix, to, ruler, post, memo, normals, during, mix, tShare, tReach, through } from './kit.js';

// ---------- 7.1  Fifty samples of n Normal values: [mean in true standard errors, s / sigma].
const ROWS = 50;
const samples = memo((s, n) => range(1, ROWS).map((k) => { const x = normals(71000 + 997 * (s + 18) + 31 * k, n); return [mean(x) * Math.sqrt(n), sdOf(x)]; }));
// ---------- 7.2
const wilson = (x, n) => { const z = 1.96, p = x / n, k = 1 + (z * z) / n, c = (p + (z * z) / (2 * n)) / k, h = (z / k) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n)); return [Math.max(0, c - h), Math.min(1, c + h)]; };
const pct = (p, d = 1) => `${fix(100 * p, d)}%`;

export default {
  '7.1': {
    title: 'Small samples need a longer reach',
    beats: [
      { say: 'Five readings of something whose true mean is the green line. From them take the average, and the SD $s$ to judge the error by.' },
      { say: 'The bar reaches 1.96 estimated standard errors each way. For a known SD that would catch the truth 95% of the time.' },
      { say: 'Here are fifty samples of five, all by the same rule. Their widths differ, because $s$ comes out differently each time.', move: 3.4 },
      { say: 'Sort them by width. The misses, in red, crowd among the narrow ones: samples whose five readings happened to lie close together.', move: 3.6 },
      { say: 'So 1.96 promises too much. With five readings it really catches the truth 88% of the time, not 95%.' },
      { say: 'Stretch every bar by the same factor until the rate is 95%. That takes 2.78 in place of 1.96: this is $t^*$ for 4 degrees of freedom.', move: 3.4 },
      { say: 'Set the sample size and the reach, and draw new batches. How large must $n$ be before 1.96 is nearly honest?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 40, step: 1, value: 5 }, { id: 'c', label: 'reach', min: 1.5, max: 5, step: 0.02, value: 1.96 }, { id: 's', label: 'batch', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(6) > 0.5, n = end ? v.n : 5, c = through([1.96, 2.776, v.c], [at(5), at(6)]), S = samples(end ? v.s : 1, n), X = to(-6.5, 6.5, 16, 300), order = range(0, ROWS - 1).sort((a, b) => S[b][1] - S[a][1]), Y = (k) => 30 + k * 5, one = 1 - during(at(2), 0, 0.4);
      const rank = []; order.forEach((i, k) => { rank[i] = k; }); const lead = 7;
      g.line([[X(0), 22], [X(0), 280]], { c: 'green', w: 2 }); g.text('true mean', [X(0), 12], { size: 12, c: 'green' });
      let caught = 0;
      S.forEach(([m, s], i) => {
        const hit = Math.abs(m) <= c * s; if (hit) caught++; const mine = i === lead, y = mix(Y(i), Y(rank[i]), at(3)), y1 = mine ? mix(y, 120, one) : y, o = mine ? at(1) : during(at(2), 0.3 + i * 0.01, 0.5 + i * 0.01), w = c * s * (mine ? at(1) : 1), a = Math.max(-6.4, m - w), b = Math.min(6.4, m + w);
        g.line([[X(a), y1], [X(b), y1]], { c: hit || at(3) < 0.3 ? 'blue' : 'red', w: mix(2.6, 5, mine ? one : 0), o: o * (hit || at(3) < 0.3 ? 0.75 : 1) }); g.dot([X(m), y1], { c: 'yellow', r: mix(1.6, 5, mine ? one : 0), o });
      });
      const z = normals(71000 + 997 * 19 + 31 * (lead + 1), 5); z.forEach((q) => g.dot([X(Math.max(-6.3, Math.min(6.3, q * Math.sqrt(5)))), 146], { c: 'ink', r: 4, o: at(0) * one })); g.text('five readings', [X(-6.2), 166], { align: 'left', size: 12, c: 'soft', o: at(0) * one }); g.dot([X(S[lead][0]), 120], { c: 'yellow', r: 5, o: at(0) * one }); g.text('average', [X(-6.2), 120], { align: 'left', size: 12, c: 'yellow', o: at(0) * one * (1 - at(1)) });
      const side = 312, row = (s, y, o, col = 'soft', bold) => g.text(s, [side, y], { align: 'left', size: 12, c: col, o, bold });
      row(`n = ${n}`, 40, at(1), 'ink', true); row(`reach ${fix(c)}`, 60, at(1), 'blue'); row(`${caught} of ${ROWS}`, 100, at(3), 'ink', true); row('caught it', 116, at(3), 'ink'); row('in the long', 156, at(4)); row(`run ${fix(100 * tShare(c, n - 1), 1)}%`, 172, at(4), 'yellow', true); row('for 95%,', 212, at(5)); row(`reach ${fix(Math.min(99, tReach(0.95, n - 1)))}`, 228, at(5), 'green', true);
      row('widest first', 268, at(3));
    },
  },
  '7.2': {
    title: 'Which rates could have done this?',
    beats: [
      { say: 'A test failed 2 times in 25 runs: 8%. The usual interval takes its error from that 8%, and runs from −2.6% to 18.6%. A rate below zero?' },
      { say: 'Turn the question round. If the true rate were 20%, what shares would 25 runs show? About 20%, give or take 1.96 of its own standard errors.' },
      { say: 'Do that for every possible true rate. The bars make a band, pinched at 0 because a test that never fails shows no failures.', move: 3.6 },
      { say: 'Now lay the 8% we saw across it. Where the line is inside the band, that true rate could easily have produced our data.' },
      { say: 'So keep every rate from 2.2% to 25%. That is the Wilson interval. It reaches further up than down, and cannot leave 0 to 100%.' },
      { say: 'Suppose there had been no failures at all. The usual interval shrinks to a point at 0. The band still allows rates up to 13.3%. A rule of thumb is 3 over the number of runs, as $(1 - \\frac3n)^n$ is about 5%.', move: 3.2 },
      { say: 'Set the failures and the runs. With none failed, how many runs does it take to rule out a rate of 5%?' },
    ],
    controls: [{ id: 'x', label: 'failures', min: 0, max: 10, step: 1, value: 1 }, { id: 'n', label: 'runs', min: 10, max: 120, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const end = at(6) > 0.5, n = end ? v.n : 25, x = through([2, 0, v.x], [at(5), at(6)]), xs = x, ph = Math.min(1, xs / n), T = 0.6, X = to(0, T, 54, 384), Y = to(0, T, 236, 30), half = (p) => 1.96 * Math.sqrt((p * (1 - p)) / n), F = (y) => Math.max(28, Math.min(236, Y(y)));
      g.line([[54, 236], [384, 236]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[54, 236], [54, 30]], { c: 'soft', w: 1.5, o: at(1) }); [0, 0.2, 0.4, 0.6].forEach((t) => { g.text(pct(t, 0), [X(t), 250], { size: 12, c: 'soft', o: at(1) }); if (t) g.text(pct(t, 0), [48, Y(t)], { size: 12, c: 'soft', align: 'right', o: at(1) }); });
      g.text('true rate', [384, 266], { align: 'right', size: 12, c: 'soft', o: at(1) }); g.text('share seen', [54, 16], { size: 12, c: 'soft', o: at(1), align: 'left' });
      // the usual interval, first on its own line
      const o0 = 1 - at(1), L = to(-0.1, 0.3, 40, 370); g.line([[40, 150], [370, 150]], { c: 'soft', w: 1.5, o: o0 }); [0, 0.1, 0.2, 0.3].forEach((t) => { g.line([[L(t), 146], [L(t), 154]], { c: 'soft', w: 1, o: o0 }); g.text(pct(t, 0), [L(t), 168], { size: 12, c: 'soft', o: o0 }); });
      g.line([[L(0.08 - half(0.08) * at(0)), 126], [L(0.08 + half(0.08) * at(0)), 126]], { c: 'red', w: 5, o: o0 }); g.dot([L(0.08), 126], { c: 'yellow', r: 6, o: o0 }); g.text('−2.6%', [L(-0.026), 108], { size: 12, c: 'red', o: o0 * at(0) }); g.text('18.6%', [L(0.186), 108], { size: 12, c: 'red', o: o0 * at(0) });
      // the band
      const bars = range(0, 60).map((i) => (i / 60) * T), shown = at(2); bars.forEach((p, i) => { const o = during(shown, i / 90, i / 90 + 0.3); g.line([[X(p), F(p - half(p))], [X(p), F(p + half(p))]], { c: 'blue', w: 4, o: 0.35 * o }); });
      const p0 = 0.2; g.line([[X(p0), F(p0 - half(p0) * at(1))], [X(p0), F(p0 + half(p0) * at(1))]], { c: 'blue', w: 4, o: at(1) * (1 - 0.8 * at(3)) }); g.dot([X(p0), Y(p0)], { c: 'blue', r: 4, o: at(1) * (1 - at(3)) });
      g.line(bars.map((p) => [X(p), F(p + half(p))]), { c: 'blue', w: 2, o: shown }); g.line(bars.map((p) => [X(p), F(p - half(p))]), { c: 'blue', w: 2, o: shown });
      // what was seen
      const [lo, hi] = wilson(xs, n), y = Y(Math.min(T, ph)); g.line([[54, y], [384, y]], { c: 'yellow', w: 2, upto: at(3), dash: true }); g.text(`seen ${pct(ph)}`, [384, Math.max(40, y - 10)], { align: 'right', size: 12, c: 'yellow', o: at(3) });
      if (at(4) > 0) { const a = X(Math.min(T, lo)), b = X(Math.min(T, hi)); g.line([[a, y], [mix(a, b, at(4)), y]], { c: 'green', w: 5 }); [a, b].forEach((q) => g.line([[q, y], [q, 236]], { c: 'green', w: 1.5, dash: true, o: at(4) })); g.line([[a, 236], [b, 236]], { c: 'green', w: 5, o: at(4) }); }
      g.text(`Wilson: ${pct(lo)} to ${pct(hi)}`, [64, 40], { align: 'left', size: 13, bold: true, c: 'green', o: at(4) }); g.text(`usual: ${pct(ph - half(ph))} to ${pct(ph + half(ph))}`, [64, 58], { align: 'left', size: 12, c: 'red', o: at(4) });
      g.text(`${Math.round(xs)} of ${n} failed`, [54, 284], { align: 'left', size: 13, bold: true, o: 1 }); void post; void ruler;
    },
  },
  '7.3': {
    title: 'Overlapping bars can still differ',
    beats: [
      { say: 'Two services, 200 ms and 207 ms on average, each with standard error 2. Their 95% intervals overlap. So the difference is not real?' },
      { say: 'For the bars to come apart, the gap must exceed both half-widths laid end to end: $3.92 + 3.92 = 7.84$ ms.' },
      { say: 'But the two errors are independent. They seldom both push the wrong way at once, so they combine at a right angle, not in a line.', move: 3.4 },
      { say: 'The margin on the difference is the hypotenuse: $\\sqrt{3.92^2 + 3.92^2} = 5.54$ ms, always shorter than the two legs together.' },
      { say: 'The gap of 7 ms falls between them. The bars overlap, and the difference is significant all the same: 1.5 to 12.5 ms leaves out zero.' },
      { say: 'Set the gap and the two standard errors. When does the room for this mistake shrink to nothing?' },
    ],
    controls: [{ id: 'd', label: 'gap', min: 0, max: 14, step: 0.1, value: 6 }, { id: 'a', label: 'SE of A', min: 0.2, max: 3, step: 0.1, value: 2 }, { id: 'b', label: 'SE of B', min: 0.2, max: 3, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(5), d = mix(7, v.d, e), a = 1.96 * mix(2, v.a, e), b = 1.96 * mix(2, v.b, e), h = Math.hypot(a, b), X = to(193, 221, 24, 384), over = d < a + b, sig = d > h;
      ruler(g, X, 92, [195, 200, 205, 210, 215, 220]);
      const bar = (m, w, y, col, name, grow) => { g.line([[X(m - w * grow), y], [X(m + w * grow), y]], { c: col, w: 5 }); g.dot([X(m), y], { c: 'ink', r: 4 }); g.text(name, [X(m - w) - 12, y], { size: 13, bold: true, c: col }); };
      if (over) g.rect(X(200 + d - b), 24, Math.max(0, X(200 + a) - X(200 + d - b)), 60, { c: 'soft', w: 0, fill: 0.25, o: at(0) });
      bar(200, a, 38, 'blue', 'A', at(0)); bar(200 + d, b, 68, 'yellow', 'B', at(0)); g.text(over ? 'the bars overlap' : 'the bars are apart', [384, 14], { align: 'right', size: 12, c: 'soft', o: at(0) });
      // lengths on a common scale
      const S = 15, x0 = 24, y0 = 236, turn = (at(2) * Math.PI) / 2, A = [x0 + a * S, y0], B = [A[0] + b * S * Math.cos(turn), y0 - b * S * Math.sin(turn)];
      g.line([[x0, y0], A], { c: 'blue', w: 5, upto: at(1) }); g.line([A, B], { c: 'yellow', w: 5, upto: during(at(1), 0.4, 1) }); g.line([[x0, y0], B], { c: 'green', w: 4, upto: at(3) });
      const right = 236, note = (s, y, col, o, bold) => g.text(s, [right, y], { align: 'left', size: 12, c: col, o, bold });
      note(`end to end  ${fix(a + b)}`, 176, 'soft', at(1)); note(`hypotenuse  ${fix(h)}`, 194, 'green', at(3)); note(`the gap  ${fix(d)}`, 212, 'red', at(4), true);
      g.line([[x0, 256], [x0 + d * S, 256]], { c: 'red', w: 5, upto: at(4) }); [[h, 'green', at(4)], [a + b, 'soft', at(4)]].forEach(([w, c, o]) => g.line([[x0 + w * S, 248], [x0 + w * S, 264]], { c, w: 2.5, o }));
      g.text(`difference ${fix(d - h, 1)} to ${fix(d + h, 1)} ms: ${sig ? 'zero is outside' : 'zero is inside'}`, [24, 284], { align: 'left', size: 13, bold: true, c: sig ? 'green' : 'red', o: at(4) });
      if (at(2) > 0.95) g.line([[A[0] - 8, y0], [A[0] - 8, y0 - 8], [A[0], y0 - 8]], { c: 'soft', w: 1 });
    },
  },
};
