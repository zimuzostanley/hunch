// Chapter 4, more lessons: shares by row, Anscombe's four pictures, ranks, reasons for a correlation, averages of groups, what r ignores, the line in SD units.
import { PIX, range, total, mean, sdOf, normals, fix, to, ruler, post, during, mix, clamp, through, memo } from './kit.js';
import { tag, frame, sheet, turn, pct, fit, corr, curve } from './draw.js';

// ---------- 4.3
const TICKETS = [['chat', 140, 40, 20], ['email', 90, 150, 60], ['phone', 40, 30, 30]], SUMS = [1, 2, 3].map((j) => total(TICKETS.map((r) => r[j]))), COLS = ['green', 'yellow', 'red'], WHEN = ['same day', '1 to 3 days', 'longer'];

// ---------- 4.4  Francis Anscombe's data.
const X3 = [10, 8, 13, 9, 11, 14, 6, 4, 12, 7, 5], FOUR = [[X3, [8.04, 6.95, 7.58, 8.81, 8.33, 9.96, 7.24, 4.26, 10.84, 4.82, 5.68]], [X3, [9.14, 8.14, 8.74, 8.77, 9.26, 8.1, 6.13, 3.1, 9.13, 7.26, 4.74]], [X3, [7.46, 6.77, 12.74, 7.11, 7.81, 8.84, 6.08, 5.39, 8.15, 6.42, 5.73]], [[8, 8, 8, 8, 8, 8, 8, 19, 8, 8, 8], [6.58, 5.76, 7.71, 8.84, 8.47, 7.04, 5.25, 12.5, 5.56, 7.91, 6.89]]];

// ---------- 4.5
const GROW = [4, 7, 9, 14, 22, 37, 60, 100], ranks = (xs) => xs.map((x) => xs.filter((y) => y < x).length + (xs.filter((y) => y === x).length + 1) / 2);

// ---------- 4.6
const CLOUD = (() => { const a = normals(4601, 40), b = normals(4602, 40); return a.map((x, i) => [x, 0.65 * x + 0.76 * b[i]]); })();
const STORIES = [['X causes Y', 'yes'], ['Y causes X', 'no'], ['Z causes both', 'no'], ['the choice of cases', 'no'], ['chance', 'no']];

// ---------- 4.7
const E1 = normals(4701, 100), E2 = normals(4712, 100), town = (slope, sd) => range(0, 99).map((i) => { const k = Math.floor(i / 20), x = E1[i] * 1.1; return [k, 2 + 1.5 * k + x, 3 + 1.1 * k + slope * x + sd * E2[i]]; });

// ---------- 4.8
const C8 = (() => { const a = normals(4801, 30), b = normals(4802, 30); return a.map((x, i) => [clamp(x, -2.2, 2.2), clamp(0.8 * x + 0.6 * b[i], -2.4, 2.4)]); })();

// ---------- 4.9
const Z1 = normals(4901, 260), Z2 = normals(4902, 260);

export default {
  4.3: {
    title: 'Compare rows by their shares',
    beats: [
      { say: 'Six hundred support tickets. Each row is a way of getting in touch, each column how long the answer took. This is a contingency table.' },
      { say: 'Raw counts mislead, because three times as many people wrote an email as phoned. So divide each row by its own total. That gives its conditional shares.', move: 3 },
      { say: 'Now give each row a bar of the same length, cut in proportion. This is a segmented bar chart: 70% of chats end on the same day, but 30% of emails.' },
      { say: 'The last bar is everyone together: the marginal shares. If the way of getting in touch made no difference, all the bars would be cut where this one is.' },
      { say: 'Then 45% of the 200 chats, 90 of them, would end on the same day. In fact 140 did. That surplus is what the association means.' },
      { say: 'Mind which way round. Of the chats, 70% end on the same day. Of the same-day tickets, $\\frac{140}{270} = 52\\%$ were chats.' },
      { say: 'Fade the association out and back in. At nothing, what do all the bars have in common?' },
    ],
    controls: [{ id: 'k', label: 'association', min: 0, max: 1, step: 0.02, value: 0.4, format: (k) => pct(k) }],
    draw(g, at, v) {
      g.view(PIX, true); const k = mix(1, v.k, at(6)), all = SUMS.map((s) => s / 600), rows = TICKETS.map(([w, ...c]) => { const n = total(c); return [w, n, c.map((x, j) => n * mix(all[j], x / n, k))]; }), sh = at(1), f = (x, n) => (sh > 0.5 ? pct(x / n) : fix(x, 0));
      sheet(g, 14, 10, [72, 76, 84, 72, 68], 24, [['', ...WHEN, 'all'], ...rows.map(([w, n, c]) => [w, ...c.map((x) => f(x, n)), sh > 0.5 ? '100%' : n]), ['everyone', ...SUMS.map((s) => f(s, 600)), sh > 0.5 ? '100%' : 600]], { o: at(0), cell: (i, j) => ({ o: turn(at(0), i, 5) * (sh > 0 && sh < 1 ? Math.abs(2 * sh - 1) : 1), c: !i && j > 0 && j < 4 ? COLS[j - 1] : i === 4 || !i || !j || j === 4 ? 'soft' : 'ink' }) });
      const names = [], X = to(0, 1, 78, 380), bar = (y, c, n, o, w) => { let s = 0; c.forEach((x, j) => { g.rect(X(s), y, (X(x / n) - X(0)) * o, 24, { c: COLS[j], w: 1, fill: 0.55, o }); s += x / n; }); names.push(() => { let q = 0; c.forEach((x) => { if (x / n > 0.08) g.text(pct(x / n), [X(q + x / n / 2), y + 12], { size: 12, bold: true, o: during(o, 0.7, 1) }); q += x / n; }); }); g.text(w, [70, y + 12], { size: 13, align: 'right', o }); };
      rows.forEach(([w, n, c], i) => bar(146 + 32 * i, c, n, turn(at(2), i, 3), w)); bar(250, SUMS, 600, at(3), 'everyone'); [all[0], all[0] + all[1]].forEach((a) => g.line([[X(a), 142], [X(a), 276]], { c: 'ink', w: 1.5, dash: true, o: 0.6 * at(3) })); names.forEach((f2) => f2());
      const o4 = at(4) * (1 - at(5)); g.rect(X(0.45), 144, X(0.7) - X(0.45), 28, { c: 'pink', w: 3, fill: 0, o: o4 }); g.text('50 more than expected', [X(0.575), 290], { size: 13, bold: true, c: 'pink', o: o4 }); const o5 = at(5) * (1 - at(6)); g.rect(88, 35, 72, 98, { c: 'pink', w: 2.5, fill: 0, o: o5 }); g.text('140 of the 270 in this column', [X(0.5), 290], { size: 13, bold: true, c: 'pink', o: o5 });
    },
  },
  4.4: {
    title: 'One summary, four pictures',
    beats: [
      { say: 'Eleven points were summed up like this: both means, both SDs, the correlation and the best line. What do the points look like?' },
      { say: 'Perhaps like this: a cloud leaning upwards. The line and $r = 0.82$ describe it well.' },
      { say: 'Or like this. The same means, SDs, correlation and line, to two decimals. But the points lie on a curve, and a line is the wrong tool.' },
      { say: 'Or this. Ten points lie exactly on a line, and one wild value tilts the fit and pulls $r$ down from 1 to 0.82.' },
      { say: 'Or this. Ten points have the same $x$, and one lone point makes the whole correlation. Without it there would be none.' },
      { say: 'The numbers cannot tell these four apart. A plot can, in a second. So always draw the points before trusting $r$.' },
      { say: 'Take the third picture, and move its wild point. How far must it move before $r$ is 1?' },
    ],
    controls: [{ id: 'y', label: 'wild point', min: 4, max: 13.5, step: 0.1, value: 11 }],
    draw(g, at, v) {
      g.view(PIX, true); const big = at(6), y0 = mix(12.74, v.y, big), D = FOUR.map(([xs, ys], k) => [xs, k === 2 ? ys.map((y, i) => (i === 2 ? y0 : y)) : ys]), [xs, ys] = D[2], r = corr(xs, ys), [a, b] = fit(xs, ys);
      const s = big > 0.5 ? [fix(mean(xs), 1), fix(mean(ys), 1), fix(sdOf(xs), 2), fix(sdOf(ys), 2), fix(r, 2), `${fix(a, 1)} + ${fix(b, 2)}x`] : ['9.0', '7.5', '3.32', '2.03', '0.82', '3.0 + 0.50x']; sheet(g, 14, 8, [58, 58, 52, 52, 52, 100], 24, [['mean x', 'mean y', 'SD x', 'SD y', 'r', 'line'], s], { size: 13, o: at(0), cell: (i, j) => ({ c: i ? (j === 4 ? 'yellow' : 'ink') : 'soft', o: turn(at(0), j, 6) }) });
      const pan = (k, o, box) => { if (o < 0.02) return; const [px, py] = D[k], X = to(3, 20, box[0], box[0] + box[2]), Y = to(2, 14, box[1] + box[3], box[1]), [p, q] = fit(px, py); g.line([[X(3), Y(14)], [X(3), Y(2)], [X(20), Y(2)]], { c: 'soft', w: 1, o }); g.line([[X(3), Y(p + 3 * q)], [X(20), Y(p + 20 * q)]], { c: 'yellow', w: 2, o, upto: o }); px.forEach((x, i) => g.dot([X(x), Y(py[i])], { c: (k === 2 && i === 2) || (k === 3 && i === 7) ? 'red' : 'blue', r: 4, o: turn(o, i, 11) })); };
      const boxes = [[24, 74, 164, 92], [212, 74, 164, 92], [24, 190, 164, 92], [212, 190, 164, 92]]; range(0, 3).forEach((k) => pan(k, at(k + 1) * (1 - big), boxes[k])); pan(2, big, [40, 80, 320, 196]); const o5 = at(5) * (1 - big); boxes.forEach((b2, k) => g.rect(b2[0] - 6, b2[1] - 6, b2[2] + 12, b2[3] + 12, { c: 'pink', w: 1.5, fill: 0, o: turn(o5, k, 4) }));
    },
  },
  4.5: {
    title: 'Ranks: only the order counts',
    beats: [
      { say: 'Eight pairs of values. Whenever $x$ goes up, $y$ goes up. Yet $r$ is only 0.90, because the points do not lie on a line.' },
      { say: 'Suppose we only care whether one rises with the other. Then replace each $y$ by its rank: 1 for the smallest, 8 for the largest.', move: 3.6 },
      { say: 'The ranks lie on a line. Correlate the ranks instead of the values, and you have Spearman’s correlation: here exactly 1.' },
      { say: 'It also shrugs off wild values. Push the last $y$ up to 300: $r$ falls, but its rank is still 8, so Spearman’s stays at 1.', move: 3 },
      { say: 'It is no cure for every shape. If $y$ falls and then rises, the ranks do the same, and both correlations come out near 0.', move: 3.4 },
      { say: 'Move the last point. Pearson’s $r$ follows how far it goes. What does Spearman’s follow?' },
    ],
    controls: [{ id: 'y', label: 'last y', min: 0, max: 300, step: 1, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const U = [66, 36, 16, 4, 5, 17, 38, 64], u = at(4) * (1 - at(5)), xs = range(1, 8), last = through([100, 300, 300, v.y], [at(3), at(4), at(5)]), base = GROW.map((y, i) => (i === 7 ? last : y)), ys = base.map((y, i) => mix(y, U[i], u)), rk = ranks(ys.map((y) => Math.round(y * 100))), R = ranks(base.map((y) => Math.round(y * 100))), top = Math.max(105, ...ys) * 1.02;
      const X = to(0, 9, 34, 196), Y = to(0, top, 232, 50), Z = to(0, 9, 226, 388), W = to(0, 9, 232, 50), t = at(1);
      frame(g, 34, 196, 232, 44, 'x', 'y'); xs.forEach((x, i) => g.dot([X(x), Y(ys[i])], { c: i === 7 ? 'pink' : 'blue', r: 5, o: turn(at(0), i, 8) })); g.text(`r = ${fix(corr(xs, ys))}`, [115, 270], { size: 17, bold: true, c: 'blue', o: at(0) }); tag(g, 'values', 115, 22, { o: at(0) });
      const o = during(t, 0, 0.3); frame(g, 226, 388, 232, 44, 'rank of x', '', o); tag(g, 'ranks', 307, 22, { o }); xs.forEach((x, i) => { const m = turn(t, i, 8), rr = u > 0 && u < 1 ? mix(R[i], ranks(U)[i], u) : rk[i]; g.dot([mix(X(x), Z(x), m), mix(Y(ys[i]), W(rr), m)], { c: i === 7 ? 'pink' : 'green', r: 5, o: m }); g.text(String(Math.round(rr)), [Z(x), W(rr) - 13], { size: 12, c: 'soft', o: m }); });
      g.text(`Spearman ${fix(corr(xs, u > 0.5 ? ranks(U) : rk))}`, [307, 270], { size: 17, bold: true, c: 'green', o: at(2) });
    },
  },
  4.6: {
    title: 'Five reasons for one correlation',
    beats: [
      { say: 'Two things, X and Y, rise together. The cloud says so, but not why. Here are five reasons that would all give this same cloud.' },
      { say: 'X causes Y. More payload makes a request slower. If this is the reason, pushing X up moves Y.' },
      { say: 'Y causes X: reverse causation. More police are sent where there is more crime. Pushing X does nothing for Y, at least not in this way.' },
      { say: 'A third thing causes both. On hot days people buy ice cream and people swim, and some drown. This is confounding, and the heat is the confounder. Banning ice cream saves nobody.' },
      { say: 'The way cases were picked. A list of films keeps only those everyone loved and those everyone hated. On it, critics and audiences seem to agree far more than they do.' },
      { say: 'Chance. Compare a thousand pairs of things, and a few will move together for no reason at all.' },
      { say: 'An experiment settles it: you set X yourself, by a coin. That cuts every arrow into X. If Y still follows, X is the cause.' },
      { say: 'Go through the reasons again. For each one, what would you see if you pushed X yourself?' },
    ],
    controls: [{ id: 'k', label: 'reason', min: 1, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(-2.8, 2.8, 24, 156), Y = to(-2.8, 2.8, 196, 60); frame(g, 24, 156, 200, 56, 'X', 'Y'); CLOUD.forEach(([x, y], i) => g.dot([X(clamp(x, -2.7, 2.7)), Y(clamp(y, -2.7, 2.7))], { c: 'blue', r: 3.2, o: turn(at(0), i, 40) }));
      const w = range(1, 5).map((k) => Math.max(at(k) * (1 - at(k + 1)), v.k === k ? at(7) : 0)), ex = at(6) * (1 - at(7)), A = [220, 176], B = [360, 176], C = [290, 84], any = Math.max(...w, ex), arr = (p, q, c, o) => { if (o < 0.02) return; const d = Math.hypot(q[0] - p[0], q[1] - p[1]), t = 22 / d; g.arrow(mix(p, q, t), mix(p, q, 1 - t), { c, w: 3, o, upto: o }); };
      arr(A, B, 'green', w[0]); arr(B, A, 'red', w[1]); arr(C, A, 'red', w[2]); arr(C, B, 'red', w[2]); arr(A, C, 'red', w[3]); arr(B, C, 'red', w[3]); g.node('X', A, { r: 17, c: 'yellow', o: at(1), size: 16 }); g.node('Y', B, { r: 17, c: 'blue', o: at(1), size: 16 }); g.node('Z', C, { r: 17, c: 'pink', o: w[2], size: 16 }); g.node('in', C, { r: 17, c: 'pink', o: Math.max(w[3], 0), size: 14 });
      w.forEach((o, i) => { g.text(STORIES[i][0], [290, 36], { size: 16, bold: true, c: 'yellow', o }); g.text('push X: does Y move?', [258, 236], { size: 13, c: 'soft', o }); g.text(STORIES[i][1], [352, 236], { size: 16, bold: true, c: i ? 'red' : 'green', o }); }); if (w[4] > 0.02) g.text('no arrow at all', [290, 130], { size: 13, c: 'soft', o: w[4] });
      if (ex > 0) { g.text('you set X by a coin', [290, 36], { size: 16, bold: true, c: 'yellow', o: ex }); g.node('coin', [220, 96], { r: 19, c: 'green', o: ex, size: 13 }); arr([220, 96], A, 'green', ex); g.arrow([238, 176], [340, 176], { c: 'soft', w: 3, o: ex * 0.7 }); g.text('?', [290, 162], { size: 18, bold: true, o: ex }); g.text('nothing else can reach X now', [290, 236], { size: 13, c: 'green', o: ex }); }
      if (any < 0.02) tag(g, 'why?', 290, 130, { size: 22, o: at(0) });
    },
  },
  4.7: {
    title: 'Averages are tidier than people',
    beats: [
      { say: 'Five towns, one dot each: average income across, average spending on books up. The correlation is nearly perfect.' },
      { say: 'But each dot stands for 20 people. Here they are, in the colour of their town. They are all over the place.', move: 3.6 },
      { say: 'For the hundred people $r$ is lower. Averaging twenty of them cancels the differences between people, and that scatter is what holds $r$ down.' },
      { say: 'It can even turn round. Here, inside each town, richer people spend less on books, while richer towns spend more.', move: 3.4 },
      { say: 'So a fact about towns is not a fact about people. Reading one as the other is the ecological fallacy.' },
      { say: 'Set the trend inside the towns and how much people differ. How much of it do the five averages show?' },
    ],
    controls: [{ id: 'b', label: 'trend inside a town', min: -1.2, max: 1.2, step: 0.1, value: 0 }, { id: 's', label: 'how much people differ', min: 0.2, max: 2, step: 0.1, value: 1.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const b = through([0.1, -1, v.b], [at(3), at(5)]), s = through([1.3, 0.7, v.s], [at(3), at(5)]), P = town(b, s), M = range(0, 4).map((k) => { const q = P.filter((p) => p[0] === k); return [mean(q.map((p) => p[1])), mean(q.map((p) => p[2]))]; }), X = to(-1, 12, 40, 384), Y = to(-1.5, 11.5, 240, 40), C = ['blue', 'yellow', 'pink', 'green', 'red'];
      frame(g, 40, 384, 240, 40, 'income', 'spending on books'); if (at(1) > 0) P.forEach(([k, x, y], i) => { const t = turn(at(1), i % 20, 20), q = [mix(M[k][0], x, t), mix(M[k][1], y, t)]; g.dot([X(clamp(q[0], -0.8, 11.8)), Y(clamp(q[1], -1.3, 11.3))], { c: C[k], r: 3, o: 0.75 * t }); });
      const o3 = at(3); M.forEach(([x, y], k) => g.line([[X(x - 1.6), Y(clamp(y - 1.6 * b, -1.4, 11.4))], [X(x + 1.6), Y(clamp(y + 1.6 * b, -1.4, 11.4))]], { c: C[k], w: 3, o: o3 }));
      const [a, q] = fit(M.map((m) => m[0]), M.map((m) => m[1])); g.line([[X(0.5), Y(a + 0.5 * q)], [X(9.5), Y(a + 9.5 * q)]], { c: 'ink', w: 2, dash: true, o: at(0) }); M.forEach(([x, y], k) => { g.dot([X(x), Y(y)], { c: C[k], r: 9, o: turn(at(0), k, 5) }); g.dot([X(x), Y(y)], { c: 'back', r: 9, ring: true, o: turn(at(0), k, 5) }); });
      g.text(`five towns: r = ${fix(corr(M.map((m) => m[0]), M.map((m) => m[1])))}`, [40, 18], { size: 15, bold: true, align: 'left', o: at(0) }); g.text(`people: r = ${fix(corr(P.map((p) => p[1]), P.map((p) => p[2])))}`, [384, 18], { size: 15, bold: true, c: 'yellow', align: 'right', o: at(2) }); g.text('about towns, not about people', [212, 280], { size: 14, bold: true, c: 'red', o: at(4) * (1 - at(5)) });
    },
  },
  4.8: {
    title: 'What r does not notice',
    beats: [
      { say: 'Thirty days: temperature across, water use up, with $r = 0.77$. What can we do to these data without changing $r$?' },
      { say: 'Change the units, from °C to °F. Only the labels on the axis change. The picture, and $r$, stay as they were.' },
      { say: 'Swap the two axes. The cloud is mirrored, and $r$ is the same: it has no idea which variable comes first.', move: 3 },
      { say: 'Turn one axis upside down. Now the cloud falls, and $r$ changes its sign, but not its size.', move: 3 },
      { say: 'Here $y$ is fixed exactly by $x$: $y = x^2$. On the left it falls, on the right it rises. The two halves cancel, and $r = 0$.' },
      { say: 'So $r = 0$ means no straight-line trend. It does not mean no connection.' },
      { say: 'Slide the window along the curve. With only the right half in view, how close to 1 does $r$ come?' },
    ],
    controls: [{ id: 'c', label: 'window centre', min: -2, max: 2, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const A = 1 - at(4), B = at(4), sw = at(2) * (1 - at(3)), fl = 1 - 2 * at(3), X = to(-2.6, 2.6, 60, 260), Y = to(-2.6, 2.6, 236, 36), f = at(1) > 0.5 && at(2) < 0.5;
      if (A > 0.02) { frame(g, 60, 260, 236, 36, '', '', A); const u = [0, 10, 20, 30]; u.forEach((c) => { const p = X((c - 15) / 7.5); g.text(String(f ? c * 1.8 + 32 : c), [p, 250], { size: 12, c: f ? 'yellow' : 'soft', o: A * (1 - sw) }); }); tag(g, f ? 'temperature, °F' : 'temperature, °C', 260, 268, { align: 'right', c: f ? 'yellow' : 'soft', o: A * (1 - sw) }); tag(g, 'water use', 66, 40, { align: 'left', o: A * (1 - sw) }); tag(g, 'water use', 260, 268, { align: 'right', c: 'yellow', o: A * sw }); tag(g, 'temperature', 66, 40, { align: 'left', c: 'yellow', o: A * sw });
        C8.forEach(([x, y], i) => { const q = mix([x, y * fl], [y, x], sw); g.dot([X(q[0]), Y(q[1])], { c: 'blue', r: 4.5, o: A * turn(at(0), i, 30) }); }); const lit = at(1) * (1 - at(2)); g.rect(56, 242, 212 * lit, 16, { c: 'yellow', w: 1.5, fill: 0.12, o: lit }); const r = corr(C8.map((p) => p[0]), C8.map((p) => p[1])); g.text(`r = ${fix(r * (fl < 0 ? -1 : 1))}`, [330, 120], { size: 22, bold: true, c: fl < 0 ? 'red' : 'green', o: A * at(0) }); }
      if (B > 0.02) { const c = v.c * at(6), xs = range(0, 16).map((i) => c - 1.5 + (3 * i) / 16), ys = xs.map((x) => x * x), P = to(-3.6, 3.6, 24, 290), Q = to(-0.5, 12.8, 246, 30), r = corr(xs, ys), m = mean(ys); g.line([[24, Q(0)], [290, Q(0)]], { c: 'soft', w: 1.5, o: B }); curve(g, P, Q, (x) => x * x, -3.5, 3.5, { c: 'soft', w: 1.5, o: 0.6 * B }); g.line([[P(c), Q(0)], [P(c), 40]], { c: 'yellow', w: 1.5, dash: true, o: B }); g.line([[P(c - 1.6), Q(m)], [P(c + 1.6), Q(m)]], { c: 'yellow', w: 1.5, dash: true, o: B });
        xs.forEach((x, i) => { const good = (x - c) * (ys[i] - m) > 0, big = Math.abs((x - c) * (ys[i] - m)) > 1e-9; g.dot([P(x), Q(ys[i])], { c: big ? (good ? 'green' : 'red') : 'blue', r: 4.5, o: turn(B, i, 17) }); }); g.text(`r = ${fix(r)}`, [342, 120], { size: 20, bold: true, c: Math.abs(r) < 0.05 ? 'yellow' : r > 0 ? 'green' : 'red', o: B }); tag(g, 'green lifts r, red lowers it', 24, 274, { align: 'left', o: B }); g.text('a rule, no line', [342, 156], { size: 12, c: 'pink', o: at(5) }); }
    },
  },
  4.9: {
    title: 'In SD units, the slope of the line is r',
    beats: [
      { say: 'Two marks for 260 students: midterm across, final up. Both are counted in SDs from their own mean. Here $r = 0.6$.' },
      { say: 'Take those who were 2 SDs above average in the midterm. Will they be 2 SDs above in the final too? The dashed line says so.' },
      { say: 'Look at them. Most lie below the dashed line. Their average in the final is only about $0.6 \\times 2 = 1.2$ SDs above.' },
      { say: 'Do that for every strip. The averages climb along a line of slope $r$. That is the regression line, and it is flatter than the dashed one.', move: 4 },
      { say: 'Back to marks. If the SDs are 4 and 10, one mark more in the midterm goes with $0.6 \\times \\frac{10}{4} = 1.5$ more in the final.' },
      { say: 'The line goes through the point of means, and it is only good where there are data. Beyond the cloud nobody has checked it.' },
      { say: 'Change $r$. What is the best guess for everyone when $r = 0$, and when $r = 1$?' },
    ],
    controls: [{ id: 'r', label: 'r', min: -1, max: 1, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true); const r = mix(0.6, v.r, at(6)), X = to(-3.4, 3.4, 44, 340), Y = to(-3.4, 3.4, 250, 24), P = Z1.map((x, i) => [x, r * x + Math.sqrt(Math.max(0, 1 - r * r)) * Z2[i]]).filter(([x, y]) => Math.abs(x) < 3.3 && Math.abs(y) < 3.3), u = at(4) * (1 - at(5));
      g.line([[44, Y(0)], [340, Y(0)]], { c: 'faint', w: 1.5 }); g.line([[X(0), 24], [X(0), 250]], { c: 'faint', w: 1.5 }); range(-3, 3).forEach((k) => { g.text(String(k).replace('-', '−'), [X(k), 262], { size: 12, c: 'soft', o: 1 - u }); g.text(String(60 + 4 * k), [X(k), 262], { size: 12, c: 'yellow', o: u }); g.text(String(k).replace('-', '−'), [32, Y(k)], { size: 12, c: 'soft', o: 1 - u }); g.text(String(50 + 10 * k), [30, Y(k)], { size: 12, c: 'yellow', o: u }); }); tag(g, u > 0.5 ? 'midterm, marks' : 'midterm, SDs', 340, 280, { align: 'right' }); tag(g, u > 0.5 ? 'final, marks' : 'final, SDs', 48, 14, { align: 'left' });
      const s = at(2) * (1 - at(3)), near = (x, c) => Math.abs(x - c) < 0.4; g.rect(X(1.6), 24, X(2.4) - X(1.6), 226, { c: 'pink', w: 0, fill: 0.2, o: at(1) * (1 - at(3)) }); P.forEach(([x, y], i) => g.dot([X(x), Y(y)], { c: near(x, 2) && s > 0.3 ? 'pink' : 'blue', r: 2.8, o: 0.7 * turn(at(0), i, P.length) }));
      g.line([[X(-3), Y(-3)], [X(3), Y(3)]], { c: 'soft', w: 2, dash: true, o: at(1) }); g.dot([X(2), Y(2 * r)], { c: 'yellow', r: 7, o: s }); g.text('1.2', [X(2) + 14, Y(2 * r)], { size: 14, bold: true, c: 'yellow', align: 'left', o: s });
      range(-2, 2).forEach((c, i) => { const q = P.filter(([x]) => near(x, c)); if (q.length) g.dot([X(c), Y(mean(q.map((p) => p[1])))], { c: 'yellow', r: 6, o: turn(at(3), i, 5) * (1 - 0.6 * at(4)) }); }); g.line([[X(-2.6), Y(-2.6 * r)], [X(2.6), Y(2.6 * r)]], { c: 'green', w: 3, o: at(3), upto: at(3) }); g.text(`slope ${fix(r)}`, [392, Y(2.6 * r)], { size: 14, bold: true, c: 'green', align: 'right', o: at(3) * (1 - at(4)) + at(6) });
      const e = at(5) * (1 - at(6)); g.dot([X(0), Y(0)], { c: 'red', r: 6, o: e }); g.line([[X(2.6), Y(2.6 * r)], [X(3.4), Y(3.4 * r)]], { c: 'red', w: 3, dash: true, o: e }); g.text('unchecked', [392, Y(3.4 * r) - 12], { size: 12, c: 'red', align: 'right', o: e });
      if (u > 0.02) { g.line([[X(0), Y(0)], [X(1), Y(0)], [X(1), Y(r)]], { c: 'yellow', w: 2.5, o: u }); g.text('4 across, 6 up', [X(1) + 8, Y(0.25)], { size: 12, c: 'yellow', align: 'left', o: u }); }
    },
  },
};
