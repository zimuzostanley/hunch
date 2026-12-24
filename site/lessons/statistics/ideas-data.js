// Lessons on ideas that chapters 1 to 5 of the book mention in passing: rules for bins, the shortcut for a variance,
// degrees of freedom, Huber's loss, quantile functions, logs and zeros, bent QQ plots, smooth curves at an edge,
// tables that should not be split, counting everybody who was assigned, and systems that feed on their own data.
import { PIX, range, mean, total, fix, to, ruler, normals, uniforms, quant, bell, mix, clamp, through, invPhi, Phi } from './kit.js';
import { tag, word, curve, wash, counts, bars, heap, sheet, turn, frame, pct } from './draw.js';

const L = { align: 'left' }, R = { align: 'right' };
// ---------- 1.10  Two hundred request times, and as many more as needed
const TIMES = normals(1101, 1600).map((z) => clamp(Math.exp(3.62 + 0.4 * z), 13, 110)), T200 = TIMES.slice(0, 200), REACH = Math.max(...T200) - Math.min(...T200), IQR = quant(T200, 0.75) - quant(T200, 0.25), FD = (n) => (2 * IQR) / Math.cbrt(n), STURGES = (n) => 1 + Math.log2(n);
// ---------- 2.10
const LAT = [20, 22, 25, 28, 35], keep = (x, d) => (x ? Number(x.toPrecision(d)) : 0), big = (x) => Math.round(x).toLocaleString('en-GB');
// ---------- 2.12  Huber's answer: where the capped pulls cancel
const pull = (d, k) => clamp(d, -k, k), huber = (xs, k) => { let lo = Math.min(...xs), hi = Math.max(...xs); for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (total(xs.map((x) => pull(x - m, k))) > 0) lo = m; else hi = m; } return (lo + hi) / 2; }, cost = (d, k) => (Math.abs(d) <= k ? d * d / 2 : k * (Math.abs(d) - k / 2));
// ---------- 3.11
const DRAWS = uniforms(3111, 90);
// ---------- 3.13  One family for all shapes: g bends it to a side, h stretches or squeezes the tails
const shape = (z0, g, h) => { const t = clamp(-h / 0.17, 0, 1), z = t ? (1 - t) * z0 + t * 1.732 * (2 * Phi(z0) - 1) : z0; return (Math.abs(g) < 1e-3 ? z : (Math.exp(g * z) - 1) / g) * Math.exp((Math.max(0, h) * z * z) / 2); }, ZS = range(1, 25).map((i) => invPhi((i - 0.5) / 25));
// ---------- 3.14
const WAITS = [0.4, 0.5, 0.7, 0.8, 1, 1.3, 1.7, 2.2, 2.9, 3.8, 5.2, 7.4];

export default {
  '1.10': {
    title: 'How wide should a bin be?',
    beats: [
      { say: `Two hundred request times in bins ${fix(REACH / 4, 0)} ms wide. Each bar holds many values, so its height is trustworthy. But everything inside a bar is blurred.` },
      { say: `Now bins of ${fix(REACH / 60, 1)} ms. Nothing is blurred, but a bar holds three or four values on average, and its height is mostly luck.` },
      { say: `Sturges’ rule: take $1 + \\log_2 n$ bins, so twice the data means one more bin. For 200 that is ${fix(STURGES(200), 1)} bins, about ${fix(REACH / STURGES(200), 0)} ms wide.` },
      { say: `Freedman and Diaconis look at the spread: width $= 2 \\times \\text{IQR} / \\sqrt[3]{n}$. Here $2 \\times ${fix(IQR, 1)} / 5.85 = ${fix(FD(200), 1)}$ ms. A single wild value can’t stretch it.` },
      { say: `With more data each bar fills up, so the bars may be narrower. Eight times the data halves the width, as $\\sqrt[3]{8} = 2$: ${fix(FD(1600), 1)} ms for 1,600 values.` },
      { say: 'Both rules only give a place to start. Try a few widths around it. What is still there at each of them belongs to the data.' },
      { say: 'Set the number of values and the width. At which width do bumps appear that a neighbouring width doesn’t show?' },
    ],
    controls: [{ id: 'w', label: 'width of a bin, ms', min: 2, max: 30, step: 1, value: 8 }, { id: 'n', label: 'values', min: 50, max: 1600, step: 50, value: 200 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0.5 ? v.n : at(4) > 0.5 ? 1600 : 200, W = [REACH / 4, REACH / 60, REACH / STURGES(200), FD(200), FD(1600)], w = Math.max(1.4, mix(through(W, [at(1), at(2), at(3), at(4)]), v.w, e)), X = to(10, 115, 24, 384), k = Math.ceil(105 / w), c = counts(TIMES.slice(0, n), 10, w, k), top = Math.max(...c);
      ruler(g, X, 250, [20, 40, 60, 80, 100]); tag(g, 'ms', 384, 282, R); bars(g, X, 250, 10, w, c.map((x) => (x / top) * 178 * at(0)), { c: 'blue', each: (i) => ({ o: X(10 + i * w) < 388 ? 1 : 0 }) });
      word(g, `${n.toLocaleString('en-GB')} values`, 384, 22, 'ink', at(0), R); word(g, `width ${fix(w, 1)} ms`, 384, 44, 'yellow', at(0), R);
      const s = at(2) * (1 - at(3)), f = at(3) * (1 - at(5)); word(g, `1 + log₂ 200 = ${fix(STURGES(200), 1)}`, 384, 72, 'green', s, R); word(g, '2 × IQR / ∛n', 384, 72, 'green', f, R); word(g, `rule: ${fix(FD(n), 1)} ms`, 384, 72, 'green', at(5), R);
      const y = 262, a = quant(T200, 0.25), b = quant(T200, 0.75); g.line([[X(a), y - 8], [X(b), y - 8]], { c: 'green', w: 5, o: at(3) * (1 - at(4)) }); word(g, `IQR ${fix(IQR, 1)}`, X((a + b) / 2), 290, 'green', at(3) * (1 - at(4)), { size: 13 });
    },
  },
  '2.10': {
    title: 'A shortcut that breaks on a computer',
    beats: [
      { say: 'Five latencies: 20, 22, 25, 28 and 35 ms, with mean 26. The squared distances from it are 36, 16, 1, 4 and 81. They add up to 138.' },
      { say: 'On paper there is a shorter way. Square the values themselves and add: 3,518. Take away $n\\bar x^2 = 5 \\times 26^2 = 3380$. What is left is 138 again.' },
      { say: 'Why? $(x - \\bar x)^2 = x^2 - 2x\\bar x + \\bar x^2$. Added over all five, the last two parts come to $-2n\\bar x^2 + n\\bar x^2 = -n\\bar x^2$.' },
      { say: 'Now add 1,000 to every value. The distances stay as they were, so the answer is still 138. But both big numbers are now over five million.' },
      { say: 'A computer keeps a fixed number of digits. With five of them, the two are 5,263,500 and 5,263,400. Their difference is 100. The 138 is lost.' },
      { say: 'So when values are large and lie close together, never take this shortcut in code. First subtract the mean, then square. Good libraries do.' },
      { say: 'Set the shift and the digits. When does a sample that clearly varies come out with no variance at all?' },
    ],
    controls: [{ id: 's', label: 'added to every value', min: 1, max: 6, step: 1, value: 4, format: (x) => (10 ** x).toLocaleString('en-GB') }, { id: 'd', label: 'digits kept', min: 4, max: 12, step: 1, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), sh = e > 0.5 ? 10 ** v.s : at(3) > 0.5 ? 1000 : 0, d = e > 0.5 ? v.d : at(4) > 0.5 ? 5 : 15, A = keep(total(LAT.map((x) => (x + sh) ** 2)), d), B = keep(5 * (26 + sh) ** 2, d), X = to(18, 37, 30, 376), y = 78;
      g.line([[30, y], [376, y]], { c: 'soft', w: 1.5 }); LAT.forEach((x, i) => { g.dot([X(x), y], { c: 'blue', r: 6, o: turn(at(0), i, 5) }); tag(g, big(x + sh), X(x), y + 18, { o: i === 1 && sh > 5000 ? 0 : turn(at(0), i, 5) }); word(g, (x - 26) ** 2, X(x), y - 20, 'yellow', turn(at(0), i, 5), { size: 13 }); }); g.line([[X(26), y - 40], [X(26), y + 6]], { c: 'green', w: 2 }); tag(g, 'mean', X(26), y - 48, { c: 'green' }); word(g, 'squares: 138', 376, 14, 'yellow', at(0), R);
      const o = at(1); tag(g, 'sum of x²', 30, 136, { ...L, o }); word(g, big(A), 262, 136, 'blue', o, { ...R, size: 17 }); tag(g, 'n × mean²', 30, 164, { ...L, o }); word(g, `− ${big(B)}`, 262, 164, 'pink', o, { ...R, size: 17 }); g.line([[120, 180], [266, 180]], { c: 'soft', w: 1.5, o }); const left = A - B, good = Math.abs(left - 138) < 0.5; tag(g, 'left over', 30, 198, { ...L, o }); word(g, big(left), 262, 198, good ? 'green' : 'red', o, { ...R, size: 19 }); word(g, good ? 'right' : 'wrong', 280, 198, good ? 'green' : 'red', o, L);
      word(g, 'x² − 2x·mean + mean²', 200, 240, 'ink', at(2) * (1 - at(3)), { size: 15 }); word(g, '−2n·mean² + n·mean² = −n·mean²', 200, 264, 'pink', at(2) * (1 - at(3))); word(g, `${d} digits kept`, 200, 236, 'red', at(4) * (1 - at(5)) + e); word(g, 'first subtract the mean:  36 + 16 + 1 + 4 + 81 = 138', 200, 270, 'green', at(5), { size: 13 });
    },
  },
  2.11: {
    title: 'The last deviation is not free',
    beats: [
      { say: 'Three values. Two of them lie $-4$ and $+1$ from their mean. Where is the third? Deviations always add up to 0, so it can only be at $+3$.' },
      { say: 'So of $n$ deviations just $n - 1$ are free, and the last is forced. That number is called the degrees of freedom, and it is what we divide by.' },
      { say: 'Each number you first estimate from the data uses up one. The mean costs one. A fitted line has two, a slope and an intercept, and leaves $n - 2$.' },
      { say: 'Dividing by $n - 1$ makes $s^2$ right on average. Is $s$ right too? Say two samples give $s^2 = 1$ and 9. Their average is 5, and its root is 2.24.' },
      { say: 'But the two $s$ are 1 and 3, with average 2. The root curve bends down, so the average of roots always lies below the root of the average.' },
      { say: 'So $s$ runs a little low, even though $s^2$ does not. For Normal data: 20% low with 2 values, 6% with 5, 3% with 10. After that nobody minds.' },
      { say: 'Set the two values of $s^2$. When is the loss large, and when is there none?' },
    ],
    controls: [{ id: 'a', label: 'first s²', min: 0, max: 16, step: 0.5, value: 1 }, { id: 'b', label: 'second s²', min: 0, max: 16, step: 0.5, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), X = to(-5, 5, 40, 360), o = 1 - at(3), step = [[0, -4, 'red'], [-4, -3, 'yellow'], [-3, 0, 'green']];
      if (o > 0.02) { ruler(g, X, 130, [-4, -2, 0, 2, 4], { o }); step.forEach(([a, b, c], i) => { const t = turn(at(0), i, 3), y = 50 + 24 * i; if (t > 0.05) g.arrow([X(a), y], [X(mix(a, b, t)), y], { c, w: 4, o: o * t }); word(g, ['−4', '+1', '+3, forced'][i], i ? X(b) + (i === 1 ? 12 : 8) : X((a + b) / 2), i ? y : y - 13, c, o * t, { size: 13, align: i ? 'left' : 'center' }); }); g.line([[X(0), 40], [X(0), 134]], { c: 'soft', w: 1, dash: true, o });
        ['free', 'free', 'forced'].forEach((s, i) => { const t = turn(at(1), i, 3) * (1 - at(2)) * o; g.rect(70 + 90 * i, 180, 80, 44, { c: i < 2 ? 'blue' : 'green', w: 2, fill: 0.2, o: t }); word(g, s, 110 + 90 * i, 202, i < 2 ? 'blue' : 'green', t); }); word(g, 'n − 1 = 2 degrees of freedom', 200, 250, 'ink', at(1) * (1 - at(2)) * o);
        sheet(g, 60, 164, [150, 130], 28, [['first estimated', 'freedom left'], ['the mean', 'n − 1'], ['a line: 2 numbers', 'n − 2']], { size: 14, o: at(2) * o }); }
      const p = at(3); if (p > 0.02) { const a = e > 0.5 ? v.a : 1, b = e > 0.5 ? v.b : 9, m = (a + b) / 2, r = (Math.sqrt(a) + Math.sqrt(b)) / 2, x = to(0, 16.5, 44, 372), y = to(0, 4.2, 250, 40), q = at(4); frame(g, 44, 380, 250, 34, 's²', 's', p); curve(g, x, y, Math.sqrt, 0, 16.5, { c: 'blue', o: p }); [a, b].forEach((k) => { g.dot([x(k), y(Math.sqrt(k))], { c: 'yellow', r: 6, o: p }); tag(g, fix(k, k % 1 ? 1 : 0), x(k), 264, { c: 'yellow', o: p }); });
        g.line([[x(m), 250], [x(m), y(Math.sqrt(m))]], { c: 'green', w: 2, dash: true, o: p }); g.dot([x(m), y(Math.sqrt(m))], { c: 'green', r: 6, o: p }); g.line([[x(a), y(Math.sqrt(a))], [x(b), y(Math.sqrt(b))]], { c: 'yellow', w: 2, o: q }); g.dot([x(m), y(r)], { c: 'red', r: 6, o: q }); word(g, `root of the average: ${fix(Math.sqrt(m))}`, 76, 50, 'green', p, L); word(g, `average of the roots: ${fix(r)}`, 76, 72, 'red', q, L);
        [['n = 2', 0.798], ['n = 5', 0.94], ['n = 10', 0.973]].forEach(([s, h], i) => { const t = turn(at(5), i, 3) * (1 - e); word(g, `${s}: s is ${pct(1 - h)} low`, 62 + 122 * i, 288, 'pink', t, { size: 12 }); }); }
    },
  },
  2.12: {
    title: 'Huber: a square with straight arms',
    beats: [
      { say: 'Five reply times: 1, 2, 3, 4 and 20 ms. Least squares answers 6, the mean. Least absolute error answers 3, the median. Is there something between?' },
      { say: 'Look at the cost of one miss. The square grows ever steeper, so the 20 shouts all others down. The V has the same slope at every distance.' },
      { say: 'Huber’s loss joins them: a square for misses up to $k$, straight lines beyond. Here $k = 3$. The two parts meet without a corner.' },
      { say: 'The slope of the loss is the pull on the answer. A near value pulls in proportion to its distance. A far one pulls with 3, and never more.' },
      { say: 'The answer rests where the pulls cancel: at 3.25. Then $-2.25 - 1.25 - 0.25 + 0.75 + 3 = 0$. The wild 20 counts, but only as much as a 6.25 would.' },
      { say: 'A small $k$ behaves like the median, a large one like the mean. It suits data that are mostly well behaved, with a few wild labels among them.' },
      { say: 'Set $k$ and move the slow reply. From where on does moving it further make no difference?' },
    ],
    controls: [{ id: 'k', label: 'k', min: 0.25, max: 16, step: 0.25, value: 3 }, { id: 'x', label: 'slow reply, ms', min: 4, max: 28, step: 0.5, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = mix(3 + 9 * Math.sin(Math.PI * at(5)), v.k, e), xs = [1, 2, 3, 4, mix(20, v.x, e)], h = huber(xs, k), X = to(0, 29, 24, 384), y = 196, u = to(-8, 8, 40, 200), w = to(0, 18, 142, 16);
      const P = (f, c, o, dash) => { const ps = range(0, 120).map((i) => -8 + i / 7.5).filter((d) => f(d) <= 18).map((d) => [u(d), w(f(d))]); g.line(ps, { c, w: dash ? 2 : 3.5, dash, o }); }; const o = at(1); g.line([[30, 142], [210, 142]], { c: 'soft', w: 1.5, o }); tag(g, 'size of the miss', 120, 156, { o }); P((d) => d * d / 2, 'blue', o, true); P((d) => Math.abs(d) * 1, 'pink', o * (1 - at(2) * 0.4), true); P((d) => cost(d, k), 'yellow', at(2)); [-k, k].forEach((d) => { if (cost(d, k) < 18 && Math.abs(d) < 8) g.dot([u(d), w(cost(d, k))], { c: 'yellow', r: 4.5, o: at(2) }); });
      word(g, 'square', 230, 30, 'blue', o, L); word(g, 'absolute', 230, 52, 'pink', o, L); word(g, `Huber, k = ${fix(k, k % 1 ? 2 : 0)}`, 230, 74, 'yellow', at(2), L); word(g, `mean ${fix(mean(xs))}`, 384, 104, 'blue', at(0), R); word(g, `median ${fix(quant(xs, 0.5))}`, 384, 124, 'pink', at(0), R); word(g, `Huber ${fix(h)}`, 384, 144, 'yellow', at(4), R);
      g.line([[24, y], [384, y]], { c: 'soft', w: 1.5 }); [0, 5, 10, 15, 20, 25].forEach((m) => tag(g, String(m), X(m), 280)); xs.forEach((x, i) => { g.dot([X(x), y], { c: i === 4 ? 'red' : 'ink', r: 6, o: turn(at(0), i, 5) }); const p = pull(x - h, k), t = turn(at(3), i, 5), yy = y + 16 + 11 * i; if (Math.abs(p) > 0.12 && t > 0.05) g.arrow([X(h), yy], [X(h + p * t), yy], { c: p > 0 ? 'green' : 'red', w: 3, o: t }); if (Math.abs(p) > 0.12) tag(g, (p > 0 ? '+' : '') + fix(p), p > 0 ? X(h + p) + 8 : X(h + p) - 8, yy, { size: 11, align: p > 0 ? 'left' : 'right', o: t * (X(h + p) > 60 || p > 0 ? 1 : 0) }); });
      [[mean(xs), 'blue', at(0)], [quant(xs, 0.5), 'pink', at(0)], [h, 'yellow', at(4)]].forEach(([m, c, q]) => g.line([[X(m), y - 16], [X(m), y + 6]], { c, w: 3, o: q }));
    },
  },
  3.11: {
    title: 'From a share back to a value',
    beats: [
      { say: 'Waiting times with a mean of 20 ms. The curve $F(x) = 1 - e^{-x/20}$ takes a value and gives a share: 63% of the waits are 20 ms or less.' },
      { say: 'Now read it backwards. Take a share, say one half, go across to the curve and down: 13.9 ms. This is the quantile function, $Q(p)$.' },
      { say: 'As a formula: solve $1 - e^{-x/20} = p$ for $x$. That gives $Q(p) = -20\\ln(1 - p)$. For $p = 0.99$ it is $20\\ln 100 = 92$ ms.' },
      { say: 'Each further nine costs the same: p90 is 46 ms, p99 is 92, p99.9 is 138. The tail goes on, 46 ms at a time.' },
      { say: 'There is a second use. Let a computer pick shares at random, evenly from 0 to 1. Send each across to the curve and down.', move: 3 },
      { say: 'The landings are waiting times with just this distribution, since a share $F(x)$ of the lines lands below $x$. It is called inverse-transform sampling.' },
      { say: 'Set the share and the mean. By how much does p99.9 lie beyond the median?' },
    ],
    controls: [{ id: 'p', label: 'share p', min: 0.01, max: 0.99, step: 0.01, value: 0.75 }, { id: 'm', label: 'mean, ms', min: 8, max: 32, step: 1, value: 25 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), m = e > 0.5 ? v.m : 20, F = (x) => 1 - Math.exp(-x / m), Q = (p) => -m * Math.log(1 - p), X = to(0, 150, 46, 384), Y = to(0, 1, 226, 26); frame(g, 46, 390, 226, 20, 'ms', '', 1); [0, 0.5, 1].forEach((q) => tag(g, fix(q, 1), 38, Y(q), R)); [50, 100].forEach((q) => tag(g, String(q), X(q), 240)); curve(g, X, Y, F, 0, 150, { c: 'blue' });
      const up = (x, o) => { g.arrow([X(x), 226], [X(x), Y(F(x)) + 3], { c: 'green', w: 2.5, o }); g.arrow([X(x), Y(F(x))], [50, Y(F(x))], { c: 'green', w: 2.5, o }); }, dn = (p, o, c = 'yellow') => { const x = Q(p); g.arrow([46, Y(p)], [X(x) - 3, Y(p)], { c, w: 2.5, o }); g.arrow([X(x), Y(p)], [X(x), 222], { c, w: 2.5, o }); };
      const a = at(0) * (1 - at(1)); up(20, a); word(g, '63% take 20 ms or less', 384, 150, 'green', a, R); const p = e > 0.5 ? v.p : mix(0.5, 0.99, at(2)), b = at(1) * (1 - at(3)) + e; dn(p, b); const tx = X(Q(p)) > 228 ? X(Q(p)) - 10 : 384; word(g, `Q(${fix(p)}) = ${fix(Q(p), 1)} ms`, tx, 150, 'yellow', b, R); word(g, 'Q(p) = −20 ln(1 − p)', tx, 176, 'yellow', at(2) * (1 - at(3)), R);
      const c = at(3) * (1 - at(4)); [0.9, 0.99, 0.999].forEach((q, i) => { const o = c * turn(at(3), i, 3); g.line([[X(Q(q)), Y(q)], [X(Q(q)), 226]], { c: 'pink', w: 2, dash: true, o }); word(g, ['p90', 'p99', 'p99.9'][i], X(Q(q)), 258, 'pink', o, { size: 13 }); if (i) word(g, '+46', X(Q(q) - 23), 276, 'pink', o, { size: 13 }); });
      const d = at(4) * (1 - e); if (d > 0.02) heap(DRAWS.map(Q).map((x) => Math.min(x, 148)), 5).forEach(([x, k], i) => { const t = turn(at(4), i, 90, 0.12), q = DRAWS[i]; if (t > 0 && t < 1) dn(q, d * 0.6); g.dot([46, Y(q)], { c: 'yellow', r: 1.8, o: d * t }); g.dot([X(x), 288 - 3.2 * k], { c: 'yellow', r: 2.4, o: d * t }); }); word(g, 'steep curve: many land here', 384, 130, 'yellow', at(5) * (1 - e), R);
    },
  },
  3.12: {
    title: 'A log axis has no place for zero',
    beats: [
      { say: 'Orders of eight customers: 0, 0, 1, 3, 9, 40, 90 and 300. On a plain axis nearly all of them sit in one heap on the left.' },
      { say: 'A log axis gives every factor of ten the same room, and the heap opens up. But two customers are missing. Where is 0?' },
      { say: 'Nowhere. Each step to the left divides by ten: 1, 0.1, 0.01. You never reach 0. So logs exist for positive numbers only. A loss of £5 has none either.' },
      { say: 'Leaving the zeros out changes the question. You then describe those who bought, not all customers. If you do it, give the share of zeros as well.' },
      { say: 'The usual patch is $\\log(x + 1)$. Zero goes to 0, and 300 hardly moves. For counts, where 1 is the smallest step, that works well.' },
      { say: 'But for a measured amount, 1 is an arbitrary choice. Take 0, 0.002, 0.02 and 0.2 seconds: plus 1, they all fall on one spot. In milliseconds they would not.' },
      { say: 'Here you see $\\log(x + c)$ for the orders. Change $c$. What does it do to the gaps between small values, and what to those between large ones?' },
    ],
    controls: [{ id: 'c', label: 'added amount c', min: -3, max: 2, step: 0.25, value: 1, format: (x) => fix(10 ** x, x < 0 ? 3 : 1) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), xs = [0, 0, 1, 3, 9, 40, 90, 300], X = to(0, 300, 44, 376), G = to(-3, 2.6, 44, 376), lg = Math.log10, c = 10 ** (v.c * e), small = [0, 0.002, 0.02, 0.2];
      tag(g, 'plain axis', 24, 16, L); ruler(g, X, 74, [0, 100, 200, 300]); let z = 0; xs.forEach((x, i) => g.dot([X(x), 62 - (x === 0 ? 12 * z++ : 0)], { c: x ? 'blue' : 'red', r: 5.5, o: turn(at(0), i, 8) }));
      const o = at(1); tag(g, 'log axis', 24, 110, { ...L, o }); g.line([[24, 168], [384, 168]], { c: 'soft', w: 1.5, o }); [-3, -2, -1, 0, 1, 2].forEach((k) => { tag(g, String(10 ** k), G(k), 184, { o }); g.line([[G(k), 165], [G(k), 171]], { c: 'soft', w: 1, o }); }); xs.filter((x) => x).forEach((x, i) => g.dot([G(lg(x)), 156], { c: 'blue', r: 5.5, o: turn(o, i, 6) }));
      const q = at(2) * (1 - at(4)); [0, 1, 2].forEach((k) => g.arrow([G(-k) - 4, 142], [G(-k - 1) + 4, 142], { c: 'red', w: 2, o: q * turn(at(2), k, 3) })); word(g, '÷ 10', G(-1.5), 126, 'red', q, { size: 13 }); word(g, '0 is never reached', 38, 206, 'red', q, L); word(g, '2 of 8 bought nothing', 376, 126, 'pink', at(3) * (1 - at(4)), R);
      const p = at(4); word(g, e > 0.5 ? `log(x + ${fix(c, c < 1 ? 3 : 1)})` : 'log(x + 1)', 24, 212, 'green', p, L); const H = to(Math.min(lg(c), 0) - 0.1, 2.75, 44, 376); g.line([[24, 262], [384, 262]], { c: 'soft', w: 1.5, o: p }); const pos = at(5) * (1 - e) > 0.5 ? small : xs; let n = 0; pos.forEach((x) => { const px = H(lg(x + c)); g.dot([px, 250 - (x === 0 ? 11 * n++ : 0)], { c: x ? 'green' : 'red', r: 5, o: p }); }); if (at(5) * (1 - e) > 0.5) word(g, 'four different amounts, one spot', 384, 232, 'red', at(5), R); else [0, 3, 40, 300].forEach((x) => { const px = H(lg(x + c)); if (x !== 3 || H(lg(3 + c)) - H(lg(c)) > 24) tag(g, String(x), px, 278, { o: p * (x === 40 && px < H(lg(3 + c)) + 24 ? 0 : 1) }); });
    },
  },
  3.13: {
    title: 'Four ways a QQ plot can bend',
    beats: [
      { say: 'Up: your sorted values. Across: where a Normal sample would have them. On the line, the shape matches. When it doesn’t, look at the two ends.' },
      { say: 'Heavy tails: the lowest values are too low and the highest too high. The left end hangs below the line and the right end rises above it.' },
      { say: 'Light tails are the reverse: the values stop early, as when all of a range is equally likely (a uniform shape). The left end lies above the line, the right end below.' },
      { say: 'A tail to the right: the top values are far too high, and the lowest are not low enough. Both ends lie above. The curve is a bowl.' },
      { say: 'A tail to the left turns that round. Both ends lie below the line, and the curve is an arch.' },
      { say: 'If one point is off and the others keep to the line, that is not a shape, only an odd value. And in small samples the ends wobble by luck.' },
      { say: 'Set the lean and the tails. Can the two together keep one end of the plot on the line?' },
    ],
    controls: [{ id: 'g', label: 'lean', min: -0.8, max: 0.8, step: 0.1, value: 0.4 }, { id: 'h', label: 'tails', min: -0.18, max: 0.24, step: 0.02, value: 0.1, format: (x) => (x < -0.005 ? 'light' : x > 0.005 ? 'heavy' : 'normal') }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), S = [[0, 0], [0, 0.22], [0, -0.17], [0.7, 0], [-0.7, 0], [0, 0], [v.g, v.h]], s = through(S, [1, 2, 3, 4, 5, 6].map(at)), X = to(-2.6, 2.6, 30, 226), Y = to(-4.4, 4.4, 266, 26), odd = at(5) * (1 - e), f = (z) => shape(z, s[0], s[1]);
      frame(g, 26, 230, 270, 22, 'expected of a Normal', 'yours'); g.line([[X(-2.6), Y(-2.6)], [X(2.6), Y(2.6)]], { c: 'soft', w: 2, dash: true }); ZS.forEach((z, i) => { const y = clamp(f(z) + (i === 24 ? 2 * odd : 0), -4.4, 4.4), off = y - z; g.dot([X(z), Y(y)], { c: Math.abs(off) < 0.25 ? 'blue' : off > 0 ? 'yellow' : 'pink', r: 5, o: turn(at(0), i, 25) }); });
      const x = to(-5, 5, 246, 390), pts = range(0, 160).map((i) => -3.4 + (6.8 * i) / 160).map((z) => { const d = (f(z + 0.01) - f(z - 0.01)) / 0.02; return [f(z), d > 0.02 ? bell(z) / d : 0]; }).filter(([a, b]) => Math.abs(a) < 5 && b < 1.2 && b > 0); g.line([[246, 200], [390, 200]], { c: 'soft', w: 1.5 }); if (pts.length > 2) g.poly([[x(pts[0][0]), 200], ...pts.map(([a, b]) => [x(a), 200 - 120 * Math.min(1.2, b)]), [x(pts.at(-1)[0]), 200]], { c: 'blue', w: 2, fill: 0.3 }); g.dot([x(4.1), 196], { c: 'yellow', r: 4, o: odd }); tag(g, 'the shape itself', 318, 216);
      const N = ['same shape', 'heavy tails', 'light tails', 'tail to the right', 'tail to the left', 'one odd value']; N.forEach((w, i) => word(g, w, 318, 30, i ? 'yellow' : 'blue', at(i) * (1 - at(i + 1)), { size: 15 }));
    },
  },
  3.14: {
    title: 'A smooth curve does not know where 0 is',
    beats: [
      { say: 'Twelve waiting times, many close to 0 and none below. Put a small bump on each and add the bumps up. That is the smooth curve of lesson 3.2.' },
      { say: 'But a bump on 0.4 minutes reaches to both sides. Part of the curve lies below 0, where no wait can be. Here that part is red.' },
      { say: 'What spills over is missing inside. So near the edge the curve is also too low, and it seems as if very short waits were rare.' },
      { say: 'A remedy: draw the bumps on a log axis and carry the curve back. There 0 is infinitely far away, so nothing can spill past it.' },
      { say: 'Or keep the plain curve and don’t trust it near a limit. The same happens at an upper end, such as 100% in an exam.' },
      { say: 'Set the width of the bumps, and move all waits away from 0. When does the red part vanish?' },
    ],
    controls: [{ id: 'h', label: 'width of a bump', min: 0.2, max: 2, step: 0.1, value: 1 }, { id: 's', label: 'shift, minutes', min: 0, max: 3, step: 0.25, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(5), h = mix(0.8, v.h, e), s = v.s * e, xs = WAITS.map((x) => x + s), X = to(-3, 11, 24, 384), Y = to(0, 0.52, 230, 30), f = (x) => mean(xs.map((a) => bell(x, a, h))), lo = -3, area = total(range(0, 299).map((i) => f(-6 + (i + 0.5) * 0.02))) * 0.02, lg = (x) => (x < 0.02 ? 0 : mean(xs.map((a) => bell(Math.log(x), Math.log(a), 0.6))) / x);
      ruler(g, X, 230, [-2, 0, 2, 4, 6, 8, 10]); tag(g, 'minutes', 384, 262, R); g.line([[X(0), 30], [X(0), 230]], { c: 'soft', w: 1.5, dash: true }); xs.forEach((x, i) => { g.dot([X(x), 224], { c: 'yellow', r: 5, o: turn(at(0), i, 12) }); if (e < 0.5) curve(g, X, Y, (t) => bell(t, x, h) / 12, Math.max(-3, x - 3 * h), Math.min(11, x + 3 * h), { c: 'soft', w: 1, o: 0.6 * turn(at(0), i, 12) * (1 - at(3)) }); });
      curve(g, X, Y, f, lo, 11, { c: 'blue', w: 3, o: at(0) }); wash(g, X, Y, f, lo, 0, { c: 'red', o: at(1) }); word(g, `${pct(area)} below 0`, X(-0.3), 24, 'red', at(1), R); word(g, 'too low here', X(1.2), 56, 'pink', at(2) * (1 - at(3)), L); g.arrow([X(1.5), 68], [X(0.35), Y(f(0.3)) - 6], { c: 'pink', w: 2, o: at(2) * (1 - at(3)) });
      const q = at(3) * (1 - e); curve(g, X, Y, (x) => Math.min(0.54, lg(x)), 0.02, 11, { c: 'green', w: 3, o: q }); word(g, 'bumps on a log axis', 384, 96, 'green', q, R); word(g, 'plain bumps', 384, 118, 'blue', q, R); word(g, 'near a limit: read with care', 384, 150, 'yellow', at(4) * (1 - e), R);
    },
  },
  '4.10': {
    title: 'When a table should not be split',
    beats: [
      { say: 'A drug lowers blood pressure. A coin gave it to 300 of 600 patients. With it 10% had a stroke, without it 16%. The drug works.' },
      { say: 'Someone splits both groups by blood pressure after a month. Among the high ones 20% had a stroke, with or without the drug. Among the low ones 5%, both times.' },
      { say: 'So the drug does nothing? No. Look at the widths. It moved people from high to low. That was its work, and the split hides just that.' },
      { say: 'Compare age in lesson 4. Age was there before the exercise and pushed both exercise and cholesterol. Such a thing must be held fixed.' },
      { say: 'So ask when it was settled. Before the treatment, and linked with both: split. Afterwards, and moved by the treatment: leave the table whole.' },
      { say: 'The numbers can’t tell you which case you have. Both can give the same table. You need to know how the data came about.' },
      { say: 'Set how many the drug brings down to low pressure. Which rates change, and which never do?' },
    ],
    controls: [{ id: 'm', label: 'low pressure, with the drug', min: 0.27, max: 0.95, step: 0.02, value: 0.45, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), lowD = mix(200 / 300, v.m, e), low = [lowD, 80 / 300], X = to(0, 1, 104, 312), rate = (l) => 0.05 * l + 0.2 * (1 - l), before = at(3) * (1 - at(4)); [0, 1].forEach((i) => { const y = 64 + 66 * i, o = turn(at(0), i, 2), q = at(1); word(g, i ? 'without' : 'drug', 96, y + 20, i ? 'soft' : 'green', o, R); g.rect(X(0), y, X(1) - X(0), 40, { c: 'soft', w: 1.5, o }); g.rect(X(0), y, X(1 - low[i]) - X(0), 40, { c: 'red', w: 0, fill: 0.55, o: q }); g.rect(X(1 - low[i]), y, X(1) - X(1 - low[i]), 40, { c: 'blue', w: 0, fill: 0.55, o: q }); word(g, '20%', X((1 - low[i]) / 2), y + 20, 'ink', q * (low[i] < 0.86 ? 1 : 0), { size: 13 }); word(g, '5%', X(1 - low[i] / 2), y + 20, 'ink', q, { size: 13 }); word(g, pct(rate(low[i]), e > 0.5 ? 1 : 0), 350, y + 20, 'yellow', o, { size: 17 }); });
      tag(g, 'strokes', 350, 46, { c: 'yellow', o: at(0) }); word(g, 'high pressure', 108, 46, 'red', at(1), { ...L, size: 13 }); word(g, 'low pressure', 312, 46, 'blue', at(1), { ...R, size: 13 }); g.arrow([X(1 - low[1]), 118], [X(1 - lowD) + 2, 118], { c: 'yellow', w: 3, o: at(2) * (1 - e) });
      const node = (s, x, y, c, o) => { g.rect(x - 46, y - 14, 92, 28, { c, w: 2, fill: 0.15, o }); word(g, s, x, y, c, o, { size: 13 }); }; const o1 = Math.max(at(2) * (1 - at(3)), at(4)), y1 = 212; if (before > 0.02) { node('exercise', 90, 262, 'green', before); node('cholesterol', 310, 262, 'yellow', before); node('age', 200, 204, 'pink', before); g.arrow([160, 216], [116, 246], { c: 'pink', w: 2.5, o: before }); g.arrow([240, 216], [284, 246], { c: 'pink', w: 2.5, o: before }); g.arrow([140, 262], [260, 262], { c: 'soft', w: 2.5, o: before }); }
      node('drug', 70, y1, 'green', o1); node('pressure', 200, y1, 'blue', o1); node('stroke', 330, y1, 'yellow', o1); g.arrow([118, y1], [152, y1], { c: 'ink', w: 2.5, o: o1 }); g.arrow([248, y1], [282, y1], { c: 'ink', w: 2.5, o: o1 }); word(g, 'before: split      after: leave whole', 200, 252, 'pink', at(4) * (1 - at(5))); word(g, 'same table, two stories', 200, 252, 'pink', at(5) * (1 - e)); word(g, 'split rates stay, whole rates move', 200, 252, 'pink', e);
    },
  },
  5.11: {
    title: 'Once assigned, always counted',
    beats: [
      { say: 'A coin sends half of the visitors to page A and half to page B. B has a new button, but far down. In truth the button does nothing.' },
      { say: 'On both pages 40% scroll that far. They are keen, and 12% of them buy. Of the rest only 2% buy. So each page sells to 6%.' },
      { say: 'An analyst says: only those who saw the button count. So she takes the scrollers of B, with 12%, and compares them with all of A, with 6%. “Sales doubled.”' },
      { say: 'Nothing was doubled. The coin made pages A and B alike. It did not make keen scrollers and all visitors alike. She undid the coin.' },
      { say: 'So compare everybody who was assigned, whether they saw the button or not: 6% against 6%. This is called intention-to-treat.' },
      { say: 'It has a price. If the button adds 5 points for those who see it, the whole page gains only $0.4 \\times 5 = 2$ points. But that is what launching it would bring.' },
      { say: 'Set the effect on those who see it, and how many do. When does the tempting comparison come close to the truth?' },
    ],
    controls: [{ id: 'd', label: 'true effect, points', min: 0, max: 10, step: 0.5, value: 3 }, { id: 's', label: 'share who see it', min: 0.1, max: 1, step: 0.05, value: 0.6, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(0.4, v.s, e), d = mix(5 * at(5), v.d, e) / 100, H = 170, y0 = 244; ['A', 'B'].forEach((w, i) => { const x = 40 + 130 * i, o = turn(at(0), i, 2), keen = 0.12 + (i ? d : 0), all = s * keen + (1 - s) * 0.02, q = at(1), only = i && at(2) * (1 - at(4)); word(g, `page ${w}`, x + 45, 22, i ? 'yellow' : 'blue', o, { size: 16 }); g.rect(x, y0 - H, 90, H, { c: 'soft', w: 1.5, o }); g.rect(x, y0 - H, 90, H * s, { c: i ? 'yellow' : 'blue', w: 0, fill: 0.45, o: q }); g.rect(x, y0 - H + H * s, 90, H * (1 - s), { c: i ? 'yellow' : 'blue', w: 0, fill: 0.15, o: q * (only ? 0.3 : 1) }); word(g, `${fix(keen * 100, keen * 1000 % 10 ? 1 : 0)}%`, x + 45, y0 - H + (H * s) / 2, 'ink', q, { size: 15 }); if (s < 0.9) word(g, '2%', x + 45, y0 - (H * (1 - s)) / 2, 'ink', q * (only ? 0.4 : 1), { size: 15 }); word(g, `all ${fix(all * 100, 1)}%`, x + 45, y0 + 18, i ? 'yellow' : 'blue', q); }); g.rect(166, y0 - H - 4, 98, H * s + 8, { c: 'red', w: 3, fill: 0, o: at(2) * (1 - at(4)) + e * 0.6 }); g.rect(36, y0 - H - 4, 98, H + 8, { c: 'red', w: 3, fill: 0, o: at(2) * (1 - at(4)) + e * 0.6 }); const keenB = 0.12 + d, aA = s * 0.12 + (1 - s) * 0.02, aB = s * keenB + (1 - s) * 0.02; word(g, 'saw it − all A', 336, 84, 'red', at(2), { size: 13 }); word(g, `+${fix((keenB - aA) * 100, 1)} points`, 336, 104, 'red', at(2), { size: 15 }); word(g, 'all B − all A', 336, 164, 'green', at(4), { size: 13 }); word(g, `+${fix((aB - aA) * 100, 1)} points`, 336, 184, 'green', at(4), { size: 15 }); word(g, 'not alike', 336, 124, 'red', at(3) * (1 - at(4)), { size: 13 }); word(g, 'true effect of', 336, 226, 'pink', at(5), { size: 13 }); word(g, 'seeing it:', 336, 243, 'pink', at(5), { size: 13 }); word(g, `+${fix(d * 100, 1)}`, 336, 262, 'pink', at(5), { size: 15 });
    },
  },
  5.12: {
    title: 'Systems that feed on their own data',
    beats: [
      { say: 'A shop has six products, all liked equally well. Its page has room for three. Only what is shown can be clicked.' },
      { say: 'After a week the log is read: three products were clicked, three were not. So the program learns that the first three are popular.' },
      { say: 'It shows them again, and they are clicked again. Every round the log agrees with the program, because the program wrote the log.' },
      { say: 'This is a feedback loop. The missing clicks don’t say that nobody likes the others. Nobody saw them.' },
      { say: 'The cure: fill some places at random, and count clicks per showing, not clicks. Now all six come out alike.' },
      { say: 'A second trap. Five users spend 4, 4, 10, 12 and 20 minutes: 10 on average. The two light users leave, and “minutes per active user” rises to 14.' },
      { say: 'Nobody stayed longer. The filter “active” changed who is counted. Keep the list of people from the start, and count everyone on it.' },
      { say: 'Set how many places are filled at random and for how many weeks. How little chance is enough to find out?' },
    ],
    controls: [{ id: 'r', label: 'places filled at random', min: 0, max: 1, step: 0.05, value: 0.1, format: (x) => pct(x) }, { id: 'w', label: 'weeks', min: 1, max: 20, step: 1, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), two = at(5) * (1 - e), one = 1 - two, r = e > 0.5 ? v.r : 0.5 * at(4), w = e > 0.5 ? v.w : 1 * at(1) + 5 * at(2) + 0 * at(4), C = ['blue', 'yellow', 'pink', 'green', 'red', 'soft'], show = (i) => (i < 3 ? 1 - r : 0) + r / 2;
      if (one > 0.02) { range(0, 5).forEach((i) => { const x = 40 + 56 * i, shown = w * show(i) * 1000, clicks = shown * 0.1, h = Math.min(120, (clicks / Math.max(600, w * 110)) * 120), o = one * turn(at(0), i, 6); g.rect(x, 40, 40, 30, { c: C[i], w: 2, fill: show(i) > 0.02 ? 0.5 : 0.05, o }); word(g, 'ABCDEF'[i], x + 20, 55, 'ink', o); g.rect(x, 230 - h, 40, h, { c: C[i], w: 0, fill: 0.8, o: one * at(1) }); word(g, Math.round(clicks), x + 20, 222 - h, 'ink', one * at(1), { size: 13 }); word(g, shown > 20 ? '10%' : '?', x + 20, 264, shown > 20 ? 'green' : 'red', one * at(3), { size: 13 }); }); g.line([[30, 230], [370, 230]], { c: 'soft', w: 1.5, o: one * at(0) }); tag(g, 'on the page', 40, 26, { ...L, o: one * at(0) }); tag(g, 'clicks so far', 40, 88, { ...L, o: one * at(1) }); tag(g, `week ${Math.max(1, Math.round(w))}`, 370, 88, { ...R, o: one * at(1) }); tag(g, 'clicks per showing', 200, 284, { o: one * at(3) }); }
      if (two > 0.02) { const M = [4, 4, 10, 12, 20]; M.forEach((m, i) => { const go = i < 2 ? at(5) : 0, x = 56 + 62 * i; g.rect(x, 200 - 7 * m, 40, 7 * m, { c: i < 2 ? 'red' : 'blue', w: 0, fill: go > 0.5 ? 0.18 : 0.75, o: two }); word(g, m, x + 20, 212, 'ink', two); if (i < 2) word(g, 'left', x + 20, 230, 'red', two); }); g.line([[40, 200 - 98], [360, 200 - 98]], { c: 'yellow', w: 2, dash: true, o: two }); word(g, 'active only: 42 / 3 = 14', 40, 22, 'yellow', two, L); g.line([[40, 130], [360, 130]], { c: 'green', w: 2, dash: true, o: at(6) * two }); word(g, 'all five, as before: 50 / 5 = 10', 40, 46, 'green', at(6) * two, L); tag(g, 'minutes', 40, 262, { ...L, o: two }); }
    },
  },
};
