// Chapter 9, more lessons: one side or two, pooled or Welch, what a p-value is not, how many users, when to trust a t-test.
import { PIX, range, mean, sdOf, normals, uniforms, seeded, bell, Phi, tReach, fix, to, ruler, during, mix, clamp, through, memo } from './kit.js';
import { tag, turn, pct, curve, wash } from './draw.js';

const FLAT = uniforms(9501, 1000), fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');
// Share of false alarms of a one-sample t-test on n values with a long tail, from 1,500 samples.
const alarms = memo((n) => { const r = seeded(9700 + n), T = tReach(0.95, n - 1); let c = 0; for (let k = 0; k < 1500; k++) { let s = 0, q = 0; for (let i = 0; i < n; i++) { const x = -Math.log(1 - r()); s += x; q += x * x; } if (Math.abs(((s / n - 1) * Math.sqrt(n)) / Math.sqrt((q - (s * s) / n) / (n - 1))) > T) c++; } return c / 1500; });
const meansOf = memo((n) => { const r = seeded(9750 + n); return range(0, 399).map(() => { let s = 0; for (let i = 0; i < n; i++) s -= Math.log(1 - r()); return s / n; }); });

export default {
  9.3: {
    title: 'State the claim, then count one side or two',
    beats: [
      { say: 'For years, latency has averaged 67 ms with SD 6. After a change, 36 requests average 68.8. Did the change do something?' },
      { say: 'Write down the dull claim first, the null hypothesis. $H_0$: the mean is still 67. Then its rival. $H_1$: it is not 67. Both speak about $\\mu$, never about the 68.8.' },
      { say: 'If $H_0$ holds, means of 36 pile up around 67 with standard error $6/\\sqrt{36} = 1$. Ours is $z = \\frac{68.8 - 67}{1} = 1.8$ away.' },
      { say: 'How often would luck go that far? Either way counts, up or down, so shade both tails: $2 \\times 3.6\\% = 7.2\\%$. That is the two-sided p-value.' },
      { say: 'If beforehand only a rise was of interest, shade the right tail alone: 3.6%. But a fall, however large, then counts for nothing.' },
      { say: 'Pick the side before looking. To look first and then choose the side that fits doubles your false alarms, and hides it.' },
      { say: 'Move the result. When does the one-sided test shout while the two-sided one keeps quiet?' },
    ],
    controls: [{ id: 'm', label: 'mean of the 36', min: 64, max: 70, step: 0.1, value: 68.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), m = mix(68.8, v.m, e), z = m - 67, X = to(63.2, 70.8, 24, 376), H = 178, Y = (y) => H - 300 * y, f = (x) => bell(x, 67, 1), o1 = at(1), one = at(4) * (1 - at(5)), two = Math.max(at(3) * (1 - at(4)), at(5)), a = Math.abs(z);
      ruler(g, X, H, [64, 65, 66, 67, 68, 69, 70]); tag(g, 'mean of 36 requests, ms', 376, H + 30, { align: 'right' }); curve(g, X, Y, f, 63.2, 70.8, { c: 'blue', o: at(2) }); wash(g, X, Y, f, 67 + a, 70.8, { c: 'red', o: Math.max(two, z > 0 ? one : 0) }); wash(g, X, Y, f, 63.2, 67 - a, { c: 'red', o: Math.max(two, z < 0 ? 0 : 0) });
      g.line([[X(67), 58], [X(67), H]], { c: 'soft', w: 2, dash: true, o: o1 }); g.text('H₀: μ = 67', [24, 20], { size: 16, bold: true, align: 'left', o: o1 }); g.text(one > 0.5 ? 'H₁: μ > 67' : 'H₁: μ ≠ 67', [24, 42], { size: 16, bold: true, c: 'yellow', align: 'left', o: o1 }); g.dot([X(m), H], { c: 'yellow', r: 7, o: at(0) }); g.text(fix(m, 1), [X(m), H - 14], { size: 14, bold: true, c: 'yellow', o: at(0) * (1 - at(2)) }); g.line([[X(67), 52], [X(m), 52]], { c: 'yellow', w: 2.5, o: at(2) }); g.text(`z = ${fix(z, 1)}`, [376, 20], { size: 16, bold: true, c: 'yellow', align: 'right', o: at(2) });
      const p2 = 2 * (1 - Phi(a)), p1 = 1 - Phi(z), row = (y, s, p, o) => { g.text(s, [40, y], { size: 15, align: 'left', o }); g.text(pct(p, 1), [276, y], { size: 16, bold: true, align: 'right', o }); g.text(p < 0.05 ? 'below 5%' : 'not', [292, y], { size: 14, align: 'left', bold: true, c: p < 0.05 ? 'red' : 'soft', o }); }; row(232, 'two-sided', p2, at(3)); row(256, 'one-sided, for a rise', p1, at(4)); g.text('looked first, then chose: 5% + 5%', [40, 282], { size: 13, c: 'red', bold: true, align: 'left', o: at(5) * (1 - e) });
    },
  },
  9.4: {
    title: 'Pooled or Welch?',
    beats: [
      { say: 'Two groups: 8 values with SD 9, and 48 values with SD 3. In truth their means are equal. How wide should the gap between them swing?' },
      { say: 'Welch lets each group keep its own spread: $\\sqrt{\\frac{9^2}{8} + \\frac{3^2}{48}} = 3.2$. That is how much the gap really varies.' },
      { say: 'The pooled test assumes one common SD, and averages the two. The large calm group has the most say, so the SD it settles on is 4.3.' },
      { say: 'With that SD it expects an error of only 1.6. Gaps that are perfectly normal look enormous to it: 32% false alarms instead of 5%.', move: 3 },
      { say: 'Turn it round, the large group being the wild one, and the pooled test goes blind: it hardly ever shouts, even when it should.' },
      { say: 'With equal sizes the two errors agree. And Welch costs almost nothing when the SDs are equal. So use Welch by default.' },
      { say: 'Try it. For Welch’s degrees of freedom, look at the group whose error is larger: its $n$ minus 1 is what counts most.' },
    ],
    controls: [{ id: 'n', label: 'size of group 1', min: 4, max: 60, step: 1, value: 20 }, { id: 's', label: 'SD of group 1', min: 1, max: 12, step: 0.5, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), eq = at(5) * (1 - e), n1 = Math.round(mix(mix(8, 48, eq), v.n, e)), s1 = through([9, 3, 9, v.s], [at(4), at(5), e]), s2 = through([3, 9, 3, 3], [at(4), at(5), e]), n2 = 48, w = Math.sqrt(s1 ** 2 / n1 + s2 ** 2 / n2), sp = Math.sqrt(((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2)), p = sp * Math.sqrt(1 / n1 + 1 / n2), X = to(-12, 12, 24, 376), Y = (y) => 212 - y * 250;
      const d1 = normals(9401, 60), d2 = normals(9402, 48), dots = (d, n, s, y, c) => d.slice(0, n).forEach((z, i) => g.dot([to(-30, 30, 40, 270)(clamp(s * z, -29, 29)), y + 5 * (((i * 37) % 11) / 5 - 1)], { c, r: 2.6, o: turn(at(0), i, n) })); dots(d1, n1, s1, 24, 'blue'); dots(d2, n2, s2, 50, 'yellow'); g.text(`${n1} values, SD ${fix(s1, 1)}`, [288, 24], { size: 12, c: 'blue', align: 'left' }); g.text(`${n2} values, SD ${fix(s2, 1)}`, [288, 50], { size: 12, c: 'yellow', align: 'left' });
      ruler(g, X, 212, [-10, -5, 0, 5, 10]); tag(g, 'gap between the two means, if nothing is going on', 200, 242); curve(g, X, Y, (x) => Math.min(0.5, bell(x, 0, w)), -12, 12, { c: 'green', o: at(1) }); curve(g, X, Y, (x) => Math.min(0.5, bell(x, 0, p)), -12, 12, { c: 'pink', o: at(2), dash: true }); g.text(`true error ${fix(w, 1)}`, [24, 86], { size: 14, bold: true, c: 'green', align: 'left', o: at(1) }); g.text(`pooled error ${fix(p, 1)}`, [24, 106], { size: 14, bold: true, c: 'pink', align: 'left', o: at(2) });
      const c = 1.96 * p; wash(g, X, Y, (x) => bell(x, 0, w), Math.min(12, c), 12, { c: 'red', o: at(3) }); wash(g, X, Y, (x) => bell(x, 0, w), -12, Math.max(-12, -c), { c: 'red', o: at(3) }); [-c, c].forEach((x) => { if (Math.abs(x) < 12) g.line([[X(x), 120], [X(x), 212]], { c: 'pink', w: 2, dash: true, o: at(3) }); }); const fa = 2 * (1 - Phi(c / w)); g.text(`pooled: ${fa < 0.001 ? 'under 0.1%' : pct(fa, fa < 0.095 ? 1 : 0)} false alarms`, [376, 96], { size: 14, bold: true, c: Math.abs(fa - 0.05) < 0.015 ? 'green' : 'red', align: 'right', o: at(3) });
      const a = s1 ** 2 / n1, b = s2 ** 2 / n2; g.text(`Welch: ${fix((a + b) ** 2 / (a * a / (n1 - 1) + b * b / (n2 - 1)), 1)} degrees of freedom`, [200, 272], { size: 14, bold: true, c: 'green', o: at(5) });
    },
  },
  9.5: {
    title: 'What a p-value does not say',
    beats: [
      { say: 'A study reports $p = 0.04$. It means: if nothing were going on, a result this far out would turn up 4 times in 100. No more than that.' },
      { say: 'It is not the chance that nothing is going on. That also depends on how many of the ideas you test are true.' },
      { say: 'Say 100 ideas are tested and 10 are good. Of the 90 duds, 5% come up: about 5. Of the 10 good ones, perhaps 8.', move: 3 },
      { say: 'So 5 of the 13 findings are false, more than a third, though each had $p$ below 0.05. The p-value alone could not tell you.' },
      { say: 'When nothing is going on, every p-value is equally likely: as many between 0.90 and 0.95 as below 0.05.' },
      { say: 'And with $p = 0.05$ exactly? If the true effect is just what you saw, the next study passes the line only half the time.' },
      { say: 'A large $p$ does not prove “no effect” either. Slide the size of the true effect, and see how often a repeat succeeds.' },
    ],
    controls: [{ id: 'd', label: 'true effect, in standard errors', min: 0, max: 4, step: 0.05, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const A = at(0) * (1 - at(1)), B = at(1) * (1 - at(4)), C = at(4) * (1 - at(5)), D = at(5); const X = to(-3.6, 5.6, 24, 376), Y = (y) => 220 - 380 * y;
      if (A > 0.02) { curve(g, X, Y, (x) => bell(x), -3.6, 5.6, { c: 'blue', o: A }); wash(g, X, Y, (x) => bell(x), 2.05, 5.6, { c: 'red', o: A }); wash(g, X, Y, (x) => bell(x), -3.6, -2.05, { c: 'red', o: A }); ruler(g, X, 220, [-3, -2, -1, 0, 1, 2, 3, 4, 5], { o: A }); g.text('if nothing is going on', [X(0), 48], { size: 15, bold: true, c: 'blue', o: A }); g.text('this far out: 4%', [300, 150], { size: 15, bold: true, c: 'red', o: A }); }
      if (B > 0.02) { const t = at(2), u = at(3); range(0, 99).forEach((i) => { const good = i < 10, hit = good ? i < 8 : i >= 95, p0 = [40 + 14 * (i % 10), 70 + 14 * Math.floor(i / 10)], j = good ? i : i - 87, p1 = [258 + 22 * (j % 5), 84 + 22 * Math.floor(j / 5)], k = hit ? during(t, 0.3, 1) : 0; g.dot([mix(p0[0], p1[0], k), mix(p0[1], p1[1], k)], { c: good ? 'green' : hit && u > 0.5 ? 'red' : 'soft', r: 5, o: B * turn(at(1), i, 100) * (t > 0.5 && !hit ? 0.35 : 1) }); }); tag(g, '100 ideas, 10 of them good', 103, 48, { o: B, size: 13 }); tag(g, 'p below 0.05', 302, 60, { o: B * t, size: 13 }); g.text('8 true, 5 false', [302, 168], { size: 15, bold: true, o: B * t }); g.text('5 / 13: more than a third false', [276, 200], { size: 14, bold: true, c: 'red', o: B * u }); }
      if (C > 0.02) { const Z = to(0, 1, 40, 376), n = Array(20).fill(0); FLAT.forEach((p) => n[Math.floor(p * 20)]++); n.forEach((c, i) => g.rect(Z(i / 20) + 1, 220 - 2.2 * c * C, 15, 2.2 * c * C, { c: i ? 'blue' : 'red', w: 0, fill: 0.75, o: C })); ruler(g, Z, 220, [0, 0.25, 0.5, 0.75, 1], { o: C }); g.text('1,000 studies of nothing', [208, 44], { size: 15, bold: true, o: C }); tag(g, 'p-value', 376, 252, { align: 'right', o: C }); g.text('5%', [Z(0.025), 84], { size: 14, bold: true, c: 'red', o: C }); }
      if (D > 0.02) { const d = mix(1.96, v.d, at(6)), pw = 1 - Phi(1.96 - d); curve(g, X, Y, (x) => bell(x, d), -3.6, 5.6, { c: 'green', o: D }); wash(g, X, Y, (x) => bell(x, d), 1.96, 5.6, { c: 'green', o: D }); ruler(g, X, 220, [-3, -2, -1, 0, 1, 2, 3, 4, 5], { o: D }); g.line([[X(1.96), 40], [X(1.96), 220]], { c: 'yellow', w: 2.5, o: D }); tag(g, 'the line, 1.96', X(1.96) - 6, 34, { c: 'yellow', o: D, align: 'right' }); g.text(`repeat succeeds: ${pct(pw)}`, [376, 14], { size: 15, bold: true, c: 'green', align: 'right', o: D }); g.text(`stays silent: ${pct(1 - pw)}`, [24, 14], { size: 14, align: 'left', o: D }); tag(g, 'result of the next study, in standard errors', 376, 252, { align: 'right', o: D }); }
    },
  },
  9.6: {
    title: 'How many users per version?',
    beats: [
      { say: '4% of visitors buy. You want to find a rise to 5%, if there is one. The two rates are close together, so the bells must be narrow.' },
      { say: 'To catch it 80% of the time, the true rise must lie 2.8 standard errors out: 1.96 to reach the line, and 0.84 beyond it.' },
      { say: 'The standard error is $\\sqrt{\\frac{0.04 \\times 0.96 + 0.05 \\times 0.95}{n}}$. Set the rise, 0.01, equal to 2.8 of these and solve for $n$.' },
      { say: '$n = \\frac{7.85 \\times 0.0859}{0.01^2}$, that is about 6,740 on each version. The rise sits below, squared, and that is what makes it so many.' },
      { say: 'Half the rise, four times the people. To find 4.5% in place of 5% takes over 25,000 each.' },
      { say: 'So decide first what rise is worth having. Then work out $n$, and wait for it. A test too small mostly comes back empty.' },
      { say: 'Set the present rate and the rise. What does wanting 90% and not 80% power cost you?' },
    ],
    controls: [{ id: 'p', label: 'rate now', min: 0.02, max: 0.4, step: 0.01, value: 0.1, format: (x) => pct(x) }, { id: 'd', label: 'rise to find', min: 0.004, max: 0.04, step: 0.001, value: 0.015, format: (x) => `${fix(100 * x, 1)} pts` }, { id: 'w', label: 'power', min: 0.5, max: 0.95, step: 0.05, value: 0.8, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(0.04, v.p, e), d = mix(mix(0.01, 0.005, at(4)), v.d, e), w = mix(0.8, v.w, e), zb = w >= 0.945 ? 1.645 : w >= 0.895 ? 1.282 : range(0, 40).map((i) => i * 0.05).find((z) => Phi(z) >= w - 0.0005), k = 1.96 + (Math.abs(w - 0.8) < 0.01 ? 0.842 : zb), va = p * (1 - p) + (p + d) * (1 - p - d), n = (k * k * va) / (d * d), go = Math.max(at(1), 0), u = mix(1.2, k, go), X = to(-3.4, 6.4, 24, 376), Y = (y) => 142 - 240 * y;
      curve(g, X, Y, (x) => bell(x), -3.4, 6.4, { c: 'soft', o: at(0) }); wash(g, X, Y, (x) => bell(x, u), 1.96, 6.4, { c: 'green', o: at(1) }); curve(g, X, Y, (x) => bell(x, u), -3.4, 6.4, { c: 'green', o: at(0) }); g.line([[24, 142], [376, 142]], { c: 'soft', w: 1.5 }); g.line([[X(1.96), 40], [X(1.96), 142]], { c: 'yellow', w: 2, o: at(1) }); tag(g, 'no rise', X(0) - 24, 36, { o: at(0) }); tag(g, `true rise ${fix(100 * d, 1)} points`, X(u) + 40, 36, { c: 'green', o: at(0) }); g.text(pct(w), [X(u) + 6, 110], { size: 15, bold: true, o: at(1) });
      g.arrow([X(0), 158], [X(u), 158], { c: 'pink', w: 2.5, o: at(1) }); g.text(`${fix(k, 1)} standard errors`, [X(u / 2), 174], { size: 13, bold: true, c: 'pink', o: at(1) }); const N = to(0, 0.04, 60, 376), top = 60000, L = to(0, top, 268, 190), o3 = at(3); g.line([[60, 190], [60, 268], [376, 268]], { c: 'soft', w: 1.5, o: o3 }); const pts = range(12, 160).map((i) => i / 4000).map((x) => [x, (k * k * (p * (1 - p) + (p + x) * (1 - p - x))) / (x * x)]).filter((q) => q[1] <= top); g.line(pts.map(([x, y]) => [N(x), L(y)]), { c: 'blue', w: 2.5, o: o3 }); [0.01, 0.02, 0.03, 0.04].forEach((x) => tag(g, `${100 * x}`, N(x), 281, { o: o3 })); tag(g, 'rise, points', 100, 281, { o: o3 }); if (n < top) g.dot([N(d), L(n)], { c: 'yellow', r: 6, o: o3 }); g.text(`about ${fmt(10 * Math.round(n / 10))} on each version`, [376, 206], { size: 16, bold: true, c: 'yellow', align: 'right', o: o3 });
      g.text(`error = √(${fix(va, 4)} / n)`, [200, 214], { size: 15, bold: true, c: 'pink', o: at(2) * (1 - o3) }); const o5 = at(5) * (1 - e); g.text('rise worth having, then n, then wait', [376, 232], { size: 13, c: 'green', align: 'right', bold: true, o: o5 });
    },
  },
  9.7: {
    title: 'When can a t-test be trusted?',
    beats: [
      { say: 'Must the values be Normal? These are not: many small ones and a long tail. The t-test asks something else.' },
      { say: 'It looks at the mean. So what must be near a bell is the pile of means. With 5 values each, the pile still leans.' },
      { say: 'With 40 values each it is close to a bell. The larger the sample, the less the shape of the single values matters.', move: 3 },
      { say: 'Run the test on many samples in which nothing is wrong. It should shout 5% of the time. With 5 values it does so 11 or 12% of the time, with 40 only 6 or 7%.' },
      { say: 'What size does not cure is dependence. Ten readings from one person are not ten people. Counted as ten, the error comes out far too small.' },
      { say: 'If all ten are the same, the test shouts over half the time. Average them to one number per person first, then test those.' },
      { say: 'Try the sizes, and how many copies of each value are counted. Which of the two does the damage?' },
    ],
    controls: [{ id: 'n', label: 'independent values', min: 5, max: 80, step: 5, value: 20 }, { id: 'c', label: 'times each is counted', min: 1, max: 10, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, n = e ? v.n : at(2) > 0.5 ? 40 : 5, c = e ? v.c : at(5) > 0.02 ? 10 : 1, T = e || at(2) < 0.02 ? 1 : at(2) > 0.5 ? during(at(2), 0.5, 1) : 1 - during(at(2), 0, 0.5), M = meansOf(n), X = to(0, 3.4, 24, 250), hs = range(0, 33).map((i) => M.filter((m) => Math.floor(m * 10) === i).length), top = Math.max(...hs), cx = 324;
      curve(g, X, (y) => 100 - 74 * y, (x) => Math.exp(-x), 0, 3.4, { c: 'blue', o: at(0) }); g.line([[24, 100], [250, 100]], { c: 'soft', w: 1.5 }); tag(g, 'single values', 250, 30, { align: 'right', c: 'blue' }); ruler(g, X, 230, [0, 1, 2, 3], { o: at(1) }); hs.forEach((h, i) => { const y = ((h / top) * 92) * at(1) * T; if (y > 0.3) g.rect(X(i / 10) + 0.5, 230 - y, X(0.1) - X(0) - 1, y, { c: 'yellow', w: 0, fill: 0.8, o: at(1) }); }); tag(g, `means of ${n}`, 250, 142, { align: 'right', c: 'yellow', o: at(1), size: 13 }); const s = 1 / Math.sqrt(n); curve(g, X, (y) => 230 - 92 * y * T, (x) => Math.exp(-((x - 1) ** 2) / (2 * s * s)), 0, 3.4, { c: 'ink', w: 1.5, dash: true, o: at(2) });
      const a = alarms(n), f = c > 1 ? mix(a, 2 * (1 - Phi(1.96 / Math.sqrt(c))), e ? 1 : at(5)) : a, o = at(3), H = to(0, 0.7, 230, 50); g.rect(cx - 24, H(f), 48, 230 - H(f), { c: Math.abs(f - 0.05) < 0.03 ? 'green' : 'red', w: 0, fill: 0.8, o }); g.line([[cx - 44, H(0.05)], [cx + 44, H(0.05)]], { c: 'green', w: 2, dash: true, o }); g.text(pct(f), [cx, H(f) - 14], { size: 17, bold: true, o }); tag(g, 'false alarms', cx, 248, { o, size: 13 }); tag(g, '5% promised', cx, 264, { c: 'green', o });
      const o4 = at(4) * (1 - at(6)), k = Math.max(o4, e ? 1 : 0); range(0, 4).forEach((i) => range(0, c > 1 || !e ? (e ? c - 1 : 9) : 0).forEach((j) => g.dot([40 + 13 * j + 0 * i, 256 + 8 * i], { c: ['blue', 'yellow', 'pink', 'green', 'red'][i], r: 3, o: k * (j ? turn(e ? 1 : at(4), j, 10) : 1) }))); tag(g, e ? `each counted ${c} times` : '5 people, 10 each', 40 + 13 * (e ? c : 10) + 4, 272, { align: 'left', o: k });
    },
  },
};
