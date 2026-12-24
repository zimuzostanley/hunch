// Chapter 6, more lessons: every sample listed, the running average, the error of a share, a sample that is most of the group, one recipe for every statistic.
import { PIX, range, mean, sdOf, quant, normals, uniforms, fix, to, ruler, during, mix, clamp, memo, draws, seeded } from './kit.js';
import { tag, sheet, turn, pct, frame, heap, curve, bars, counts } from './draw.js';

// ---------- 6.3
const FOUR = [2, 4, 6, 8], PAIRS = FOUR.flatMap((a, i) => FOUR.map((b, j) => [a, b, i, j]));

// ---------- 6.4
const COINS = range(1, 8).map((s) => uniforms(6400 + s, 1000).map((u) => (u < 0.5 ? 1 : 0))), running = (xs) => { let s = 0; return xs.map((x, i) => (s += x) / (i + 1)); }, RC = COINS.map(running), WILD = range(1, 8).map((s) => uniforms(6450 + s, 1000)), heavy = memo((h, k) => running(WILD[k].map((u) => 0.5 + (0.1 * Math.sign(u - 0.5) * ((1 - Math.abs(2 * u - 1)) ** -h - 1)) / h))), STEPS = range(0, 90).map((i) => Math.max(1, Math.round(1000 ** (i / 90))) - 1);

// ---------- 6.6
const GROUP = normals(6601, 60).map((z) => 50 + 10 * z), GM = mean(GROUP), GS = Math.sqrt(mean(GROUP.map((x) => (x - GM) ** 2))), noBack = memo((n) => range(1, 120).map((k) => { const r = seeded(6620 + 131 * k + n), xs = [...GROUP]; let s = 0; for (let i = 0; i < n; i++) s += xs.splice(Math.floor(r() * xs.length), 1)[0]; return s / n; }));

// ---------- 6.7
const SKEW = uniforms(6701, 4000).map((u) => 4 - 9 * Math.log(1 - 0.995 * u)), KINDS = [['mean', mean], ['median', (x) => quant(x, 0.5)], ['p90', (x) => quant(x, 0.9)], ['SD', sdOf]], pile = memo((w, n) => { const f = KINDS[w][1]; return range(1, 300).map((k) => f(draws(6720 + 17 * k + n, 4000, n).map((i) => SKEW[i]))); }), REAL = KINDS.map(([, f]) => f(SKEW));

export default {
  6.3: {
    title: 'All sixteen samples, one by one',
    beats: [
      { say: 'A tiny population: four numbers, 2, 4, 6 and 8. Its mean is 5 and its SD, dividing by 4, is $\\sqrt 5 = 2.24$.' },
      { say: 'Draw one, put it back, draw another. There are $4 \\times 4 = 16$ equally likely samples of two. Here is the mean of each.' },
      { say: 'Stack the sixteen means. This is the whole sampling distribution, not a simulation: every possible sample is in it.', move: 3.6 },
      { say: 'Its centre is 5, the population mean. A single sample may be off, but on average the sample mean is exactly right. It is unbiased.' },
      { say: 'It is heaped in the middle, though the population was flat: there are four ways to get 5, and only one way to get 2.' },
      { say: 'Its SD is $1.58 = 2.24/\\sqrt 2$. That is the standard error, found by counting and not from a formula.' },
      { say: 'Change the largest number. Do centre and spread still follow the same two rules?' },
    ],
    controls: [{ id: 'd', label: 'largest number', min: 8, max: 16, step: 1, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), d = mix(8, v.d, e), F = [2, 4, 6, d], P = PAIRS.map(([, , i, j]) => [F[i], F[j], (F[i] + F[j]) / 2]), M = P.map((p) => p[2]), mu = mean(F), s = Math.sqrt(mean(F.map((x) => (x - mu) ** 2))), hs = heap(M.map((m) => Math.round(m * 2) / 2), 0.5), X = to(1, 17, 186, 388), f = (x) => fix(x, x % 1 ? 1 : 0);
      F.forEach((x, i) => { g.node(f(x), [40 + 40 * i, 30], { r: 14, c: 'blue', o: turn(at(0), i, 4), size: 14 }); }); g.text(`mean ${fix(mu, 1)}, SD ${fix(s)}`, [196, 30], { size: 15, bold: true, align: 'left', o: at(0) });
      const gx = (j) => 52 + 30 * j, gy = (i) => 104 + 30 * i; F.forEach((x, i) => { tag(g, f(x), 22, gy(i), { size: 14, c: 'blue', o: at(1) }); tag(g, f(x), gx(i), 76, { size: 14, c: 'blue', o: at(1) }); }); tag(g, 'second', 97, 58, { o: at(1) }); tag(g, 'first', 22, 78, { o: at(1) });
      ruler(g, X, 236, [2, 5, 8, 11, 14].filter((x) => x < 9 || e > 0.3), { o: at(2) }); tag(g, 'mean of the two', 388, 266, { align: 'right', o: at(2) });
      M.forEach((m, k) => { const [, , i, j] = PAIRS[k], t = turn(at(2), k, 16), p = [gx(j), gy(i)], o = turn(at(1), k, 16); g.rect(p[0] - 13, p[1] - 12, 26, 24, { c: 'faint', w: 1, fill: 0, o }); g.text(f(m), p, { size: 13, o }); g.dot([mix(p[0], X(hs[k][0]), t), mix(p[1], 226 - 14 * hs[k][1], t)], { c: Math.abs(m - 5) < 0.01 && at(4) > 0.3 && !e ? 'pink' : 'yellow', r: 6, o: during(t, 0, 0.2) }); });
      g.line([[X(mu), 240], [X(mu), 130]], { c: 'green', w: 2.5, o: at(3) }); g.text(`centre ${fix(mean(M), 1)}`, [X(mu), 118], { size: 14, bold: true, c: 'green', o: at(3) }); const se = Math.sqrt(mean(M.map((m) => (m - mu) ** 2))); g.text(`SD of the means ${fix(se)}`, [290, 72], { size: 14, bold: true, c: 'pink', o: at(5) }); g.text(`${fix(s)} / √2 = ${fix(s / Math.SQRT2)}`, [290, 94], { size: 14, c: 'pink', o: at(5) });
      PAIRS.forEach(([a, b, i, j]) => { if (a + b === 10) g.rect(gx(j) - 13, gy(i) - 12, 26, 24, { c: 'pink', w: 2.5, fill: 0, o: at(4) * (1 - e) }); });
    },
  },
  6.4: {
    title: 'The running average settles, usually',
    beats: [
      { say: 'Toss a coin and keep the share of heads so far. After one toss it is 0 or 1. Then it swings, and the swings get smaller.', move: 4 },
      { say: 'Seven more people do the same. Each has their own path, and all are drawn to the same line, $\\frac12$. That is the law of large numbers.', move: 4 },
      { say: 'The funnel is $\\pm 2$ standard errors, $\\pm 1/\\sqrt n$ here. It closes slowly: a hundred times the tosses for a tenth of the width.' },
      { say: 'Nothing pays back early luck. Ten heads too many stay ten too many. They only matter less, divided by a larger number.' },
      { say: 'An estimate that closes in on the truth like this is called consistent. The law needs a population that has a mean.' },
      { say: 'Here is one that has none: now and then a value turns up so large that the average jumps, however many went before.', move: 4 },
      { say: 'Set how heavy the tails are. Below 1 the population still has a mean, and the paths settle, if slowly. From 1 on there is none, and more data does not help.' },
    ],
    controls: [{ id: 'h', label: 'how heavy the tails', min: 0.2, max: 1.4, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), w = at(5), end = e > 0.5 ? v.h : 1.1, X = (n) => to(0, 3, 44, 384)(Math.log10(n)), Y = to(0, 1, 250, 26), n1 = w > 0 && !e ? during(w, 0.1, 1) : 1; frame(g, 44, 384, 250, 26); tag(g, w > 0 ? 'average so far' : 'share of heads so far', 44, 12, { align: 'left' }); [1, 10, 100, 1000].forEach((n) => { g.line([[X(n), 250], [X(n), 254]], { c: 'soft', w: 1 }); tag(g, String(n), X(n), 264); }); tag(g, 'number so far, each step ten times more', 384, 282, { align: 'right' }); [0, 0.5, 1].forEach((p) => tag(g, String(p), 38, Y(p), { align: 'right' }));
      g.line([[44, Y(0.5)], [384, Y(0.5)]], { c: 'green', w: 2, o: 1 - 0.6 * w * (1 - e) }); const fo = at(2) * (1 - w); g.poly([...range(0, 60).map((i) => 10 ** (i / 20)).map((n) => [X(n), Y(Math.min(1, 0.5 + 1 / Math.sqrt(n)))]), ...range(0, 60).reverse().map((i) => 10 ** (i / 20)).map((n) => [X(n), Y(Math.max(0, 0.5 - 1 / Math.sqrt(n)))])], { c: 'green', w: 1.5, fill: 0.14, o: fo });
      const C = ['yellow', 'blue', 'pink', 'red', 'blue', 'pink', 'red', 'blue']; range(0, 7).forEach((k) => { const o = k ? turn(at(1), k - 1, 7, 0.5) : 1, up = w > 0 ? n1 : k ? o : at(0), pts = STEPS.slice(0, Math.max(2, Math.ceil(up * STEPS.length))).map((i) => [X(i + 1), Y(clamp(w > 0 ? heavy(end, k)[i] : RC[k][i], 0, 1))]); if (o > 0.02) g.line(pts, { c: C[k], w: k ? 1.4 : 2.5, o: k ? 0.8 * o : 1 }); });
      const o3 = at(3) * (1 - at(4)); [[40, 30], [200, 110], [1000, 510]].forEach(([n, hd], i) => { const o = turn(o3, i, 3); g.text(`${hd} of ${n}: ${pct(hd / n)}`, [214, 44 + 17 * i], { size: 13, bold: true, align: 'left', o }); }); g.text('consistent', [300, 60], { size: 16, bold: true, c: 'green', o: at(4) * (1 - w) }); g.text('no mean to settle on', [384, 12], { size: 14, align: 'right', bold: true, c: 'red', o: w * (1 - e) });
    },
  },
  6.5: {
    title: 'How far off is a share?',
    beats: [
      { say: 'Ask 100 people, and count each yes as 1, each no as 0. Then the share of yes is just the mean of the ones and noughts.' },
      { say: 'So the usual rule applies: SD over $\\sqrt n$. All we need is the SD of ones and noughts.' },
      { say: 'If a share $p$ are ones, that SD is $\\sqrt{p(1-p)}$. If everyone agrees it is 0. It is largest, 0.5, at half and half.' },
      { say: 'So the standard error of a share is $\\sqrt{p(1-p)/n}$. With $p = 0.3$ and $n = 100$ it is $0.458/10 = 0.046$, or 4.6 points.' },
      { say: 'But $p$ is what we don’t know. So we put in $\\hat p$, the share we saw. The result is an estimated standard error.' },
      { say: 'It works well, because the hill is flat on top. If $\\hat p$ is 0.35 and not 0.30, the SD moves only from 0.458 to 0.477.' },
      { say: 'Move $p$ and $n$. The bell needs at least 10 yeses and 10 noes to be a good likeness of the steps.' },
    ],
    controls: [{ id: 'p', label: 'share of yes', min: 0.02, max: 0.98, step: 0.02, value: 0.5, format: (x) => pct(x) }, { id: 'n', label: 'people asked', min: 10, max: 200, step: 10, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(mix(0.3, 0.35, at(5) * (1 - e)), v.p, e), n = Math.round(mix(100, v.n, e)), sd = Math.sqrt(p * (1 - p)), se = sd / Math.sqrt(n), yes = Math.round(100 * p);
      range(0, 99).forEach((i) => { const on = i < yes; g.rect(16 + 11 * (i % 10), 34 + 11 * Math.floor(i / 10), 9, 9, { c: on ? 'yellow' : 'blue', w: 0, fill: on ? 0.95 : 0.35, o: turn(at(0), i, 100) }); }); tag(g, `${yes} ones, ${100 - yes} noughts`, 70, 158, { o: at(0) }); g.text(`mean ${fix(p)}`, [70, 20], { size: 14, bold: true, c: 'yellow', o: at(0) });
      const X = to(0, 1, 166, 376), Y = to(0, 0.5, 140, 40), o2 = at(2); frame(g, 166, 376, 140, 34, 'share p', '', o2); tag(g, 'SD of ones and noughts', 166, 18, { align: 'left', o: o2 }); g.line(range(0, 80).map((i) => i / 80).map((x) => [X(x), Y(Math.sqrt(x * (1 - x)))]), { c: 'pink', w: 2.5, o: o2, upto: o2 }); g.line([[X(p), 140], [X(p), Y(sd)]], { c: 'yellow', w: 1.5, dash: true, o: o2 }); g.dot([X(p), Y(sd)], { c: 'yellow', r: 6, o: o2 }); g.text(fix(sd, 3), [X(p) + (p > 0.6 ? -8 : 8), Y(sd) + 22], { size: 14, bold: true, c: 'yellow', align: p > 0.6 ? 'right' : 'left', o: o2 }); g.text('error = SD / √n', [270, 88], { size: 18, bold: true, c: 'pink', o: at(1) * (1 - o2) });
      const o3 = at(3); if (o3 > 0.01) { const lo = Math.max(0, Math.floor(n * p - 4.2 * Math.sqrt(n) * sd - 1)), hi = Math.min(n, Math.ceil(n * p + 4.2 * Math.sqrt(n) * sd + 1)), Z = to(0, 1, 30, 376); let q = n * Math.log(1 - p); const pr = []; for (let k = 0; k <= n; k++) { pr.push(Math.exp(q)); q += Math.log(((n - k) / (k + 1)) * (p / (1 - p))); } const top = Math.max(...pr), H = 62; for (let k = lo; k <= hi; k++) { const h = (H * pr[k]) / top; if (h > 0.3) g.rect(Z((k - 0.5) / n), 260 - h * o3, Math.max(0.8, Z(1 / n) - Z(0) - 0.5), h * o3, { c: 'blue', w: 0, fill: 0.75, o: o3 }); }
        curve(g, Z, (y) => 260 - y, (x) => H * Math.exp(-((x - p) ** 2) / (2 * se * se)) * (1 / (se * n * Math.sqrt(2 * Math.PI)) / top), Math.max(0, p - 4 * se), Math.min(1, p + 4 * se), { c: 'yellow', w: 2, o: o3 }); ruler(g, Z, 260, [0, 0.25, 0.5, 0.75, 1]); g.text(`standard error ${fix(100 * se, 1)} points`, [200, 184], { size: 14, bold: true, c: 'green', o: o3 }); if (e > 0.5) { const ok = n * p >= 9.99 && n * (1 - p) >= 9.99; tag(g, `${Math.round(n * p)} yes, ${n - Math.round(n * p)} no: bell ${ok ? 'fits' : 'does not fit'}`, 200, 290, { c: ok ? 'green' : 'red', o: e }); } g.text('p̂ in place of p', [330, 206], { size: 13, c: 'yellow', o: at(4) * (1 - e) }); }
    },
  },
  6.6: {
    title: 'When the sample is a good part of the group',
    beats: [
      { say: 'A school year of 60 pupils. We measure some of them and want the mean of all 60. The rule SD over $\\sqrt n$ says how far off we are.' },
      { say: 'Measure 6. Repeat it 120 times, and the means spread out as the rule says.' },
      { say: 'Now measure 45 of the 60. The rule still leaves an error. But only 15 pupils are unknown, so the mean can hardly be off.', move: 3 },
      { say: 'The finite population correction: multiply by $\\sqrt{\\frac{N-n}{N-1}}$. The top counts those not measured. Here it is $\\sqrt{15/59} = 0.50$, so the error is halved.' },
      { say: 'Measure everyone, and the factor is 0. Nothing is left to be wrong about.' },
      { say: 'For a poll of 1,000 out of 50 million the factor is 0.99999. That is why a poll need not grow with the country.' },
      { say: 'Move the number measured. From about 5% of the group on, the correction starts to be worth making.' },
    ],
    controls: [{ id: 'n', label: 'pupils measured', min: 2, max: 60, step: 1, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0.5 ? v.n : Math.round(mix(mix(6, 45, at(2)), 60, at(4))), se = GS / Math.sqrt(n), fc = Math.sqrt((60 - n) / 59), M = at(1) > 0 ? noBack(n) : [];
      range(0, 59).forEach((i) => g.dot([24 + 13 * (i % 10), 34 + 15 * Math.floor(i / 10)], { c: i < n && at(1) > 0.1 ? 'yellow' : 'blue', r: 4.5, o: turn(at(0), i, 60) * (i < n || at(1) < 0.1 ? 1 : 0.5) })); tag(g, `${n} of 60 measured`, 82, 128, { o: at(1), size: 13 });
      const X = to(35, 65, 24, 376), H = heap(M, 0.5); ruler(g, X, 250, [35, 40, 45, 50, 55, 60, 65]); tag(g, 'mean of those measured', 376, 280, { align: 'right' }); H.forEach(([x, l], i) => g.dot([X(clamp(x, 35, 65)), 244 - Math.min(4.6, 92 / Math.max(...H.map((q) => q[1]), 1)) * l], { c: 'yellow', r: 2.4, o: turn(at(1), i, 120) })); g.line([[X(GM), 140], [X(GM), 250]], { c: 'green', w: 2, o: at(0) }); tag(g, 'mean of all 60', X(GM) + 6, 144, { c: 'green', align: 'left', o: at(0) });
      const U = to(0, 60, 206, 376), W = to(0, 8, 118, 30); const o3 = at(3); frame(g, 206, 376, 118, 30, 'measured', '', at(1)); tag(g, 'error', 206, 18, { align: 'left', o: at(1) }); curve(g, U, W, (k) => Math.min(8, GS / Math.sqrt(k)), 1.6, 60, { c: 'soft', w: 2, o: at(1) }); if (o3 > 0) g.line(range(0, 100).map((i) => 1.6 + (58.4 * i) / 100).map((k) => [U(k), W(Math.min(8, (GS / Math.sqrt(k)) * Math.sqrt((60 - k) / 59)))]), { c: 'pink', w: 2.5, o: o3, upto: o3 }); g.dot([U(n), W(Math.min(8, se))], { c: 'soft', r: 5, o: at(1) }); g.dot([U(n), W(Math.min(8, se * fc))], { c: 'pink', r: 5, o: o3 });
      g.text(`rule ${fix(se)}`, [300, 48], { size: 13, c: 'soft', align: 'left', o: at(1) }); g.text(`× ${fix(fc)} = ${fix(se * fc)}`, [300, 66], { size: 13, bold: true, c: 'pink', align: 'left', o: o3 }); const o5 = at(5) * (1 - e); g.text('poll: × 0.99999', [92, 178], { size: 15, bold: true, c: 'green', o: o5 }); g.rect(24, 192, 130, 9, { c: 'blue', w: 0, fill: 0.7, o: o5 }); g.rect(24, 192, 1, 9, { c: 'yellow', w: 0, fill: 1, o: o5 }); tag(g, 'country, and the poll in it', 92, 214, { o: o5 });
    },
  },
  6.7: {
    title: 'Every statistic has a standard error',
    beats: [
      { say: 'Waiting times of 4,000 calls: most short, some very long. The green line is their mean. But the mean is not the only thing you may want.' },
      { say: 'Take a sample of 50 calls and work out its mean. Do it 300 times. The heap of answers has an SD, and that is the standard error.', move: 3 },
      { say: 'Now work out the median each time instead. Another heap, another SD. Same recipe: sample, compute, look at the spread.' },
      { say: 'The 90% point, p90: a far wider heap. Few calls lie out there, so one or two of them decide it.' },
      { say: 'For the mean there is a formula, SD over $\\sqrt n$. For shares and differences too. For a median or a ratio of percentiles there is no simple one.' },
      { say: 'But the meaning never changes: the standard error is the SD of the estimate over repeated samples. Chapter 8 gets it from one sample.' },
      { say: 'Choose a statistic and a sample size. To halve its error, how many times the calls do you need?' },
    ],
    controls: [{ id: 'w', label: 'statistic', min: 1, max: 4, step: 1, value: 2, format: (k) => KINDS[k - 1][0] }, { id: 'n', label: 'calls in a sample', min: 25, max: 200, step: 25, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, w = e ? v.w - 1 : at(3) > 0.02 ? 2 : at(2) > 0.02 ? 1 : 0, n = e ? v.n : 50, T = e ? 1 : w === 2 ? at(3) : w === 1 ? at(2) : at(1), X = to(0, 50, 24, 384), M = pile(w, n), C = ['blue', 'yellow', 'pink', 'green'][w]; bars(g, X, 104, 0, 1, counts(SKEW, 0, 1, 50).map((c) => (c / 420) * 84 * at(0)), { c: 'soft', fill: 0.5 }); ruler(g, X, 104, [0, 10, 20, 30, 40, 50]); tag(g, 'one call, minutes', 384, 26, { align: 'right' }); g.line([[X(REAL[w]), 24], [X(REAL[w]), 256]], { c: 'green', w: 2, dash: true, o: at(0) });
      const hs = counts(M, 0, 0.5, 100); ruler(g, X, 256, [0, 10, 20, 30, 40, 50], { o: at(1) }); bars(g, X, 256, 0, 0.5, hs.map((c) => Math.min(96, c * 1.05) * T), { c: C, o: at(1) }); g.text(`${KINDS[w][0]} of ${n} calls`, [384, 146], { size: 15, bold: true, c: C, align: 'right', o: at(1) }); g.text(`SD of the heap ${fix(sdOf(M))}`, [384, 168], { size: 14, align: 'right', o: at(1) * T }); const o4 = Math.max(at(4) * (1 - at(5)), 0); sheet(g, 226, 184, [80, 78], 18, [['mean', 'SD / √n'], ['share', '√(p(1−p)/n)'], ['median', 'no simple one']], { rule: false, size: 12, o: o4, cell: (i, j) => ({ c: j ? 'yellow' : 'soft', o: turn(o4, i, 3) }) }); g.text('one meaning for all', [306, 200], { size: 14, bold: true, c: 'green', o: at(5) * (1 - at(6)) });
    },
  },
};
