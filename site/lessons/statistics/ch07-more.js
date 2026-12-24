// Chapter 7, more lessons: planning a margin, one-sided bounds, three kinds of error bar, two groups, an interval for a correlation.
import { PIX, range, mean, sdOf, normals, bell, tReach, fix, to, ruler, mix, memo } from './kit.js';
import { tag, sheet, turn, frame, curve, wash, corr } from './draw.js';

const BARS = memo((n, k) => { const z = normals(7600 + k, 200).slice(0, n); return z.map((x) => 50 + 10 * Math.max(-2.6, Math.min(2.6, x))); });
const rPile = memo((R, n) => { const a = normals(7810, 300 * n), b = normals(7811, 300 * n); return range(0, 299).map((k) => { const x = a.slice(k * n, k * n + n), y = x.map((v, i) => R * v + Math.sqrt(1 - R * R) * b[k * n + i]); return corr(x, y); }); });

export default {
  7.4: {
    title: 'How many do you need?',
    beats: [
      { say: 'You want the mean delivery time to within 2 minutes, at 95%. The margin of error is $z \\times SD/\\sqrt n$. An earlier pilot study gave an SD of 14.' },
      { say: 'The margin falls as $n$ grows, fast at first and then hardly at all. Find where it meets the line at 2 minutes.' },
      { say: 'Solve for $n$: $n = \\left(\\frac{1.96 \\times 14}{2}\\right)^2 = 188.2$. Always round up, as 188 would just miss. So 189 orders.' },
      { say: 'Want it twice as fine, within 1 minute? The margin sits under a square, so you need four times as many, not twice.' },
      { say: 'For a share, use $\\sqrt{p(1-p)}$ as the SD. If you know nothing, take 0.5, the worst case. Then 3 points need 1,068 people.' },
      { say: 'A margin of 3 points is for one share. The lead of A over B is $\\hat p_A - \\hat p_B$: when one gains the other loses, so its margin is nearly twice as wide.' },
      { say: 'Set the margin you want and the SD you expect. If the pilot’s SD was too low, what happens to your margin?' },
    ],
    controls: [{ id: 'm', label: 'margin wanted', min: 1, max: 6, step: 0.25, value: 3 }, { id: 's', label: 'SD', min: 5, max: 25, step: 1, value: 14 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), poll = at(4) * (1 - e), m = mix(mix(2, 1, at(3)), v.m, e), s = mix(14, v.s, e), need = (1.96 * s / m) ** 2, X = to(0, 800, 46, 384), Y = to(0, 10, 220, 30), o = 1 - poll;
      if (o > 0.02) { frame(g, 46, 384, 220, 30, '', '', o * at(0)); tag(g, 'margin, minutes', 46, 16, { align: 'left', o }); [0, 200, 400, 600, 800].forEach((k) => tag(g, String(k), X(k), 234, { o })); tag(g, 'number of orders', 384, 252, { align: 'right', o }); [2, 4, 6, 8].forEach((k) => tag(g, String(k), 38, Y(k), { align: 'right', o })); g.line(range(1, 160).map((i) => 5 * i).filter((n) => 1.96 * s / Math.sqrt(n) < 10).map((n) => [X(n), Y(1.96 * s / Math.sqrt(n))]), { c: 'blue', w: 3, o, upto: at(0) });
        g.line([[46, Y(m)], [mix(46, 384, at(1)), Y(m)]], { c: 'yellow', w: 2, dash: true, o: o * at(1) }); g.text(`±${fix(m, m % 1 ? 2 : 0)}`, [366, Y(m) - 11], { size: 14, bold: true, c: 'yellow', o: o * at(1) }); if (need < 800) { g.dot([X(need), Y(m)], { c: 'pink', r: 7, o: o * at(1) }); g.line([[X(need), Y(m)], [X(need), 220]], { c: 'pink', w: 2, dash: true, o: o * at(2) }); } g.text(`${Math.ceil(need - 1e-9)} orders`, [240, 60], { size: 20, bold: true, c: 'pink', o: o * at(2) }); g.text(`(1.96 × ${fix(s, 0)} / ${fix(m, m % 1 ? 2 : 0)})² = ${fix(need, 1)}`, [240, 86], { size: 14, o: o * at(2) }); g.text('half the margin, four times the orders', [215, 278], { size: 14, c: 'green', bold: true, o: o * at(3) * (1 - e) }); }
      if (poll > 0.02) { const Z = to(35, 65, 40, 370); g.text('(1.96 × 0.5 / 0.03)² = 1,067.1', [200, 40], { size: 16, bold: true, o: poll }); [[0, 51, 3, 'A', 'blue'], [1, 46, 3, 'B', 'red']].forEach(([i, c, w, l, col]) => { const y = 90 + 34 * i; g.line([[Z(c - w * poll), y], [Z(c + w * poll), y]], { c: col, w: 6, o: poll }); g.dot([Z(c), y], { c: 'ink', r: 5, o: poll }); g.text(`${l} ${c}%`, [Z(c + w) + 12, y], { size: 14, bold: true, c: col, align: 'left', o: poll }); }); ruler(g, Z, 152, [35, 40, 45, 50, 55, 60, 65], { o: poll, unit: '%' });
        const q = at(5) * (1 - e), L = to(-5, 15, 40, 370); ruler(g, L, 252, [-5, 0, 5, 10, 15], { o: q }); g.line([[L(5 - 5.9 * q), 224], [L(5 + 5.9 * q), 224]], { c: 'pink', w: 6, o: q }); g.dot([L(5), 224], { c: 'ink', r: 5, o: q }); g.line([[L(0), 206], [L(0), 252]], { c: 'green', w: 2, dash: true, o: q }); g.text('the lead: 5 points, ±5.9', [230, 194], { size: 15, bold: true, c: 'pink', o: q }); }
    },
  },
  7.5: {
    title: 'When only one direction matters',
    beats: [
      { say: 'A ferry promises an average delay of less than 55 minutes. Your sample gives 50, with standard error 2. Only too long would be a problem.' },
      { say: 'The usual 95% interval spends its 5% of misses on both sides, 2.5% each. So it reaches 1.96 standard errors: 46.1 to 53.9.' },
      { say: 'But nobody minds if the truth is lower. So move all 5% to the side that matters. The reach becomes 1.645.', move: 3 },
      { say: 'Now you say: with 95% confidence the mean is below $50 + 1.645 \\times 2 = 53.3$. That is an upper confidence bound. Below, it is open.' },
      { say: 'For a promise like “at least so much”, use a lower bound: the estimate minus 1.645 standard errors. With small samples use $t$ in place of 1.645.' },
      { say: 'Choose the side before you see the data. If you choose it afterwards, you have used up 5% on each side: 10% misses, not 5%.' },
      { say: 'Move the estimate. Where does the upper bound say yes to the promise, while the two-sided interval still says no?' },
    ],
    controls: [{ id: 'm', label: 'mean of the sample', min: 48, max: 56, step: 0.1, value: 51.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), m = mix(50, v.m, e), t = at(2), X = to(42, 60, 30, 372), H = 190, Y = (y) => H - y * 560, f = (x) => bell(x, m, 2), low = at(4) * (1 - at(5)), z = mix(1.96, 1.645, t);
      curve(g, X, Y, f, 42, 60, { c: 'blue', o: at(0), w: 2.5 }); g.line([[30, H], [372, H]], { c: 'soft', w: 1.5 }); [42, 46, 50, 54, 58].forEach((k) => tag(g, String(k), X(k), H + 14)); tag(g, 'mean delay, minutes', 372, H + 30, { align: 'right' }); g.line([[X(55), 30], [X(55), H]], { c: 'green', w: 2, o: at(0) }); tag(g, 'promise 55', X(55) + 6, 34, { align: 'left', c: 'green', o: at(0) });
      const up = (1 - low); wash(g, X, Y, f, m + z * 2, 60, { c: 'red', o: at(1) * up }); wash(g, X, Y, f, 42, m - 1.96 * 2, { c: 'red', o: at(1) * (1 - t) }); wash(g, X, Y, f, 42, m - 1.645 * 2, { c: 'red', o: low }); g.text(t > 0.5 ? '5%' : '2.5%', [X(Math.min(58.6, m + 7)), H - 26], { size: 13, bold: true, c: 'red', o: at(1) * up }); g.text(t > 0.5 ? '5%' : '2.5%', [X(m - 6), H - 40], { size: 13, bold: true, c: 'red', o: Math.max(at(1) * (1 - t), low) });
      const two = at(1) * (1 - t) + e, y1 = 232, y2 = 260; g.line([[X(m - 3.92), y1], [X(m + 3.92), y1]], { c: m + 3.92 < 55 ? 'yellow' : 'red', w: 5, o: Math.min(1, two) }); tag(g, `two-sided, up to ${fix(m + 3.92, 1)}`, 30, y1 + 14, { align: 'left', o: Math.min(1, two) }); if (t > 0.02) { g.line([[low > 0.5 ? X(m - 3.29) : 30, y2], [low > 0.5 ? 372 : X(m + 3.29), y2]], { c: m + 3.29 < 55 || low > 0.5 ? 'pink' : 'red', w: 5, o: t }); tag(g, low > 0.5 ? `above ${fix(m - 3.29, 1)}` : `one-sided: below ${fix(m + 3.29, 1)}`, 30, y2 + 14, { align: 'left', o: t }); }
      if (at(3) > 0 && low < 0.5 && e < 0.5) g.arrow([X(m), y2 - 12], [mix(X(m), 34, at(3)), y2 - 12], { c: 'pink', w: 2, o: at(3) * (1 - at(4)) });
      g.text('5% + 5% = 10%', [110, 60], { size: 17, bold: true, c: 'red', o: at(5) * (1 - e) }); wash(g, X, Y, f, 42, m - 1.645 * 2, { c: 'red', o: at(5) * (1 - e) });
    },
  },
  7.6: {
    title: 'What does the ± mean?',
    beats: [
      { say: 'Twenty-five values with mean about 50 and SD about 10. A figure in a report shows a dot with bars. But which bars?' },
      { say: 'One SD each way. This describes the values: about two thirds of them lie inside. It says how much single cases differ.' },
      { say: 'One standard error each way, SD over 5. This describes the mean: how far it might be off. It holds the true mean only about 68% of the time.' },
      { say: 'A 95% interval, about two standard errors each way. This is the one meant to catch the true mean.' },
      { say: 'Take more data. The SD bars stay as they are, as people don’t become more alike. The other two shrink with $\\sqrt n$.', move: 4 },
      { say: 'So a report that gives $\\pm$ and not what it is tells you nothing. SD to show how cases vary, an interval to show how sure you are.' },
      { say: 'Change the number of values. When do the bars for the SD and for the interval come out equally long?' },
    ],
    controls: [{ id: 'n', label: 'number of values', min: 4, max: 200, step: 1, value: 60 }, { id: 'k', label: 'sample', min: 1, max: 12, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = Math.round(mix(mix(25, 150, at(4)), v.n, e)), xs = BARS(n, e > 0.5 ? v.k : 1), m = mean(xs), s = sdOf(xs), se = s / Math.sqrt(n), T = tReach(0.95, n - 1), X = to(20, 80, 104, 384); ruler(g, X, 262, [20, 30, 40, 50, 60, 70, 80]);
      xs.forEach((x, i) => g.dot([X(x), 40 + 34 * (((i * 7919) % 97) / 97)], { c: 'blue', r: n > 90 ? 2.4 : 3.5, o: 0.8 * turn(at(0), i, n) })); tag(g, `${n} values`, 16, 58, { align: 'left', size: 13 }); g.line([[X(50), 98], [X(50), 256]], { c: 'green', w: 1.5, dash: true, o: at(0) }); tag(g, 'true mean', X(50), 90, { c: 'green', o: at(0) });
      [['SD', s, 'yellow', 'how cases vary'], ['SE', se, 'pink', 'SD / √n'], ['95% interval', T * se, 'green', 'how sure you are']].forEach(([w, r, c, d], i) => { const y = 116 + 46 * i, o = at(i + 1); g.line([[X(m - r * o), y], [X(m + r * o), y]], { c, w: 4, o }); [-1, 1].forEach((k) => g.line([[X(m + k * r * o), y - 8], [X(m + k * r * o), y + 8]], { c, w: 3, o })); g.dot([X(m), y], { c: 'ink', r: 5, o }); g.text(w, [16, y - 8], { size: 14, bold: true, c, align: 'left', o }); tag(g, `±${fix(r, 1)}`, 16, y + 10, { align: 'left', o, size: 13 }); const z = i !== 1 ? at(5) * (1 - e) : 0; tag(g, d, 376, y - 16, { align: 'right', c, o: z }); });
    },
  },
  7.7: {
    title: 'An interval for a difference',
    beats: [
      { say: 'Two groups: 20 patients on A, with SD 13, and 16 on B, with SD 28. A took 9 days longer on average. How sure is that 9?' },
      { say: 'Each mean has its own error: $13/\\sqrt{20} = 2.9$ and $28/\\sqrt{16} = 7.0$. They wobble on their own, so neither can cancel the other.' },
      { say: 'Independent errors add as squares, like the sides of a right angle: $\\sqrt{2.9^2 + 7.0^2} = 7.6$. The larger one decides.' },
      { say: 'The reach comes from $t$. Welch’s method finds the degrees of freedom by a formula. A safe short cut is the smaller $n$ minus 1: 15.' },
      { say: 'So $9 \\pm 2.13 \\times 7.6$, from $-7$ to 25. Zero is inside, so the data do not settle which is longer.' },
      { say: 'Shares work alike: $\\sqrt{\\hat p_1(1-\\hat p_1)/n_1 + \\hat p_2(1-\\hat p_2)/n_2}$, with 1.96. But if the same people are measured twice, use the differences instead.' },
      { say: 'You can add ten patients to only one group. Try both sliders. Which group pays off more?' },
    ],
    controls: [{ id: 'a', label: 'patients on A', min: 5, max: 80, step: 1, value: 20 }, { id: 'b', label: 'patients on B', min: 5, max: 80, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), na = Math.round(mix(20, v.a, e)), nb = Math.round(mix(16, v.b, e)), a = 13 / Math.sqrt(na), b = 28 / Math.sqrt(nb), c = Math.hypot(a, b), df = Math.min(na, nb) - 1, T = tReach(0.95, df);
      sheet(g, 14, 10, [38, 48, 48, 62], 22, [['', 'n', 'SD', 'error'], ['A', na, 13, fix(a, 1)], ['B', nb, 28, fix(b, 1)]], { o: at(0), cell: (i, j) => ({ o: j === 3 ? at(1) : at(0), c: !i ? 'soft' : j === 3 ? (i === 1 ? 'yellow' : 'pink') : 'ink' }) });
      const k = 9, x0 = 250, y0 = 150, o = at(1), ob = at(2); g.line([[x0, y0], [x0 + a * k * o, y0]], { c: 'yellow', w: 5, o }); g.line([[mix(x0 + 30, x0 + a * k, ob), y0], [mix(x0 + 30, x0 + a * k, ob), y0 - b * k * o]], { c: 'pink', w: 5, o }); tag(g, fix(a, 1), x0 + (a * k) / 2, y0 + 14, { c: 'yellow', o, size: 14 }); tag(g, fix(b, 1), mix(x0 + 30, x0 + a * k, ob) + 18, y0 - (b * k) / 2, { c: 'pink', o, size: 14 }); g.line([[x0, y0], [x0 + a * k, y0 - b * k]], { c: 'green', w: 5, o: ob, upto: ob }); g.text(fix(c, 1), [x0 + (a * k) / 2 - 20, y0 - (b * k) / 2 - 8], { size: 16, bold: true, c: 'green', align: 'right', o: ob });
      const o3 = at(3); g.text(`${df} degrees of freedom`, [110, 106], { size: 14, o: o3 }); g.text(`reach t = ${fix(T)}`, [110, 128], { size: 15, bold: true, c: 'blue', o: o3 }); const o4 = at(4), X = to(-30, 50, 24, 376), y = 218; ruler(g, X, 250, [-30, -20, -10, 0, 10, 20, 30, 40, 50], { o: at(0) }); g.line([[X(0), 206], [X(0), 250]], { c: 'soft', w: 2, dash: true }); g.line([[X(9 - T * c * o4), y], [X(9 + T * c * o4), y]], { c: 9 - T * c > 0 ? 'green' : 'blue', w: 6, o: o4 }); g.dot([X(9), y], { c: 'yellow', r: 7, o: at(0) }); g.text(`${fix(9 - T * c, 1)} to ${fix(9 + T * c, 1)}`, [X(9), 196], { size: 15, bold: true, o: o4 }); tag(g, 'A minus B, days', 376, 282, { align: 'right' });
      const o5 = at(5) * (1 - e); g.text('same people twice:', [110, 154], { size: 13, bold: true, c: 'pink', o: o5 }); g.text('one list of differences', [110, 172], { size: 13, c: 'pink', o: o5 });
    },
  },
  7.8: {
    title: 'An interval for a correlation',
    beats: [
      { say: 'Thirty pairs give $r = 0.8$. How far may the true correlation be from that? Watch what other samples of thirty would give.' },
      { say: 'Here are 300 samples from a population with 0.8. The heap is lopsided, because $r$ can’t pass 1. It is squeezed on the right.', move: 3 },
      { say: 'So “$r$ plus or minus something” would be wrong. We need a scale without a wall, where the heap is a bell.' },
      { say: 'Fisher’s: $z = \\tanh^{-1} r$. Near 0 it changes little, near 1 it stretches more and more. The heap becomes a bell with SD $\\frac{1}{\\sqrt{n-3}}$.', move: 3 },
      { say: 'Build the interval there: $1.10 \\pm \\frac{1.96}{\\sqrt{27}}$, that is 0.72 to 1.48. Then bring both ends back with $\\tanh$.' },
      { say: 'Back on the scale of $r$: 0.62 to 0.90. The long arm points to 0 and the short one to 1, just as the heap did.' },
      { say: 'Move $r$ and $n$. Around 0 the arms are equal. How many pairs does it take to keep 0 outside when $r$ is 0.3?' },
    ],
    controls: [{ id: 'r', label: 'r', min: -0.9, max: 0.9, step: 0.05, value: 0.3 }, { id: 'n', label: 'pairs', min: 6, max: 120, step: 1, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), r = mix(0.8, v.r, e), n = Math.round(mix(30, v.n, e)), z = Math.atanh(r), h = 1.96 / Math.sqrt(n - 3), X = to(-1, 1, 30, 372), Z = to(-2.2, 2.2, 30, 372), y1 = 118, y2 = 236, P = rPile(0.8, 30), o = at(1) * (1 - e);
      ruler(g, X, y1, [-1, -0.5, 0, 0.5, 1]); tag(g, 'r', 384, y1); g.line([[X(1), y1 - 80], [X(1), y1]], { c: 'red', w: 2, dash: true, o: at(1) }); if (at(3) > 0) { ruler(g, Z, y2, [-2, -1, 0, 1, 2], { o: at(3) }); tag(g, 'z', 384, y2, { o: at(3) }); range(-9, 9).map((k) => k / 10).forEach((q) => g.line([[X(q), y1 + 24], [Z(Math.atanh(q)), y2 - 4]], { c: 'faint', w: 1, o: 0.8 * at(3) * (e > 0 ? 1 : 0.7) })); }
      const cell = new Map(), t = at(3); P.forEach((q, i) => { const k = Math.round(q * 60) / 60, l = cell.get(k) ?? 0; cell.set(k, l + 1); if (o > 0.02) g.dot([X(k), y1 - 5 - 2.6 * l], { c: 'blue', r: 1.9, o: o * turn(at(1), i, 300) }); }); const c2 = new Map(); if (t > 0 && o > 0.02) P.forEach((q) => { const k = Math.round(Math.atanh(q) * 26) / 26, l = c2.get(k) ?? 0; c2.set(k, l + 1); g.dot([Z(k), y2 - 5 - 2.6 * l], { c: 'pink', r: 1.9, o: o * t }); });
      g.dot([X(r), y1], { c: 'yellow', r: 6, o: at(0) }); g.text(`r = ${fix(r)}, ${n} pairs`, [30, 22], { size: 15, bold: true, c: 'yellow', align: 'left', o: at(0) }); g.text('wall at 1', [X(1), y1 + 36], { size: 13, c: 'red', align: 'right', o: Math.max(at(2) - at(3), 0) });
      const q = at(4), b = at(5); g.line([[Z(z - h * q), y2 + 26], [Z(z + h * q), y2 + 26]], { c: 'pink', w: 5, o: q }); g.dot([Z(z), y2 + 26], { c: 'ink', r: 4.5, o: q }); g.text(`${fix(z - h)} to ${fix(z + h)}`, [Z(z), y2 + 46], { size: 14, bold: true, c: 'pink', o: q }); const lo = Math.tanh(z - h), hi = Math.tanh(z + h); [[lo, z - h], [hi, z + h]].forEach(([p, u]) => g.line([[Z(u), y2], [mix(Z(u), X(p), b), mix(y2, y1, b)]], { c: 'green', w: 1.5, dash: true, o: b })); g.line([[X(lo), y1 - (e > 0.5 ? 16 : 0)], [X(hi), y1 - (e > 0.5 ? 16 : 0)]], { c: 'green', w: 6, o: b }); g.text(`${fix(lo)} to ${fix(hi)}`, [30, 46], { size: 15, bold: true, c: 'green', align: 'left', o: b });
    },
  },
};
