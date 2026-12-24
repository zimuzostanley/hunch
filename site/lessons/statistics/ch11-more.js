// Chapter 11, more lessons: Cohen's d, ratios of risks and odds, important or merely significant, forking paths, reading a claim.
import { PIX, range, normals, bell, Phi, fix, to, ruler, during, mix, through, uniforms } from './kit.js';
import { tag, turn, pct, frame, curve, wash } from './draw.js';

const PV = uniforms(11701, 24).map((u, i) => (i === 13 ? 0.031 : i === 20 ? 0.044 : 0.06 + 0.92 * u)), CASES = [['sig., large', 4.2, 1.3], ['sig., tiny', 0.5, 0.2], ['not sig., small', 0.2, 0.35], ['not sig., open', 2, 1.9]];
const ASK = [['Compared with what?', 'no control group', '“Users of the app sleep better.” Than whom?'], ['How were they chosen?', 'who is missing', '“Those who kept it up for 25 weeks did better.”'], ['How large, how sure?', 'size and interval', '“A significant rise.” Of how much?'], ['How many were tried?', 'forking paths', '“In people over 60 it worked.” After 21 groups?'], ['What else could cause it?', 'cause or link', '“Firms with a gym earn more.”']];

export default {
  11.4: {
    title: 'How far apart, in units of spread',
    beats: [
      { say: 'Two teaching methods. The new one adds 5 points on average. Is 5 points a lot? That depends on how much pupils differ anyway.' },
      { say: 'If single pupils vary with an SD of 10, the two bells largely overlap. If the SD were 2, they would hardly touch.', move: 3.4 },
      { say: 'So divide the gap by the SD of single values: $d = \\frac{5}{10} = 0.5$. This effect size is Cohen’s $d$. It has no unit, so studies on other scales can be compared.' },
      { say: 'If the two SDs differ, pool them: $\\sqrt{\\frac{s_1^2 + s_2^2}{2}}$ for groups of equal size. Never use the standard error, or $d$ would grow with $n$.' },
      { say: 'What does 0.5 look like? Pick one pupil from each group. The one with the new method is better 64% of the time, and 50% would be nothing.' },
      { say: 'People call 0.2 small, 0.5 medium and 0.8 large. Take that with care: a small effect on heart attacks can matter more than a large one on typing.' },
      { say: 'Slide $d$. How large must it be before a random pair comes out the right way nine times in ten?' },
    ],
    controls: [{ id: 'd', label: 'Cohen’s d', min: 0, max: 3, step: 0.05, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = through([10, 2, 10], [during(at(1), 0.1, 0.5), during(at(1), 0.65, 1)]), gap = mix(5, 10 * v.d, e), d = gap / s, X = to(20, 110, 24, 376), H = 200, Y = (y) => H - y * 3600 * Math.min(1, s / 10), a = 50, b = 50 + gap;
      curve(g, X, Y, (x) => bell(x, a, s), 20, 110, { c: 'blue', o: at(0) }); curve(g, X, Y, (x) => bell(x, b, s), 20, 110, { c: 'yellow', o: at(0) }); wash(g, X, Y, (x) => Math.min(bell(x, a, s), bell(x, b, s)), 20, 110, { c: 'green', fill: 0.35, o: at(1) }); ruler(g, X, H, [20, 40, 60, 80, 100]); tag(g, 'score of one pupil', 376, H + 30, { align: 'right' }); g.line([[X(a), 30], [X(b), 30]], { c: 'pink', w: 4, o: at(0) }); g.text(`gap ${fix(gap, 1)}`, [X(b) + 8, 30], { size: 14, bold: true, c: 'pink', align: 'left', o: at(0) }); g.line([[X(a - s), 48], [X(a), 48]], { c: 'blue', w: 4, o: at(1) }); g.text(`SD ${fix(s, 0)}`, [X(a - s) - 8, 48], { size: 14, bold: true, c: 'blue', align: 'right', o: at(1) });
      g.text(`d = ${fix(d)}`, [376, 274], { size: 18, bold: true, c: 'yellow', align: 'right', o: at(2) }); g.text('SD of single values, not SD / √n', [376, 86], { size: 12, c: 'red', align: 'right', o: at(3) * (1 - at(4)) }); const w = Phi(d / Math.SQRT2); g.text(`better in ${pct(w)} of pairs`, [136, 274], { size: 14, bold: true, c: 'green', align: 'left', o: at(4) }); range(0, 24).forEach((i) => { const o = at(4) * turn(Math.max(at(4), e), i, 25), z1 = normals(11401, 25)[i], z2 = normals(11402, 25)[i], up = z2 * 10 + gap > z1 * 10; g.dot([40 + 13 * i, 250], { c: up ? 'green' : 'red', r: 4.5, o }); }); tag(g, '25 random pairs', 40, 274, { align: 'left', o: at(4) });
      const o5 = Math.max(at(5) * (1 - e), 0); [[0.2, 'small'], [0.5, 'medium'], [0.8, 'large']].forEach(([q, t], i) => g.text(`${q} ${t}`, [376, 50 + 18 * i], { size: 13, bold: q === 0.5, c: q === 0.5 ? 'yellow' : 'soft', align: 'right', o: turn(o5, i, 3) }));
    },
  },
  11.5: {
    title: 'Points, times as many, odds',
    beats: [
      { say: 'Two hundred people. Of 100 without a treatment 20 fall ill, of 100 with it 10. How do you put the size of that in words?' },
      { say: 'Difference: 20% minus 10% is 10 percentage points. Treat 100 people and 10 fewer fall ill. This says what you gain.' },
      { say: 'Risk ratio: $\\frac{10\\%}{20\\%} = 0.5$. The risk is halved. This says how strong it is, but not out of how many.' },
      { say: 'Say “50% less”, and people may hear 50 points. Always say per cent of what, and give the two rates.' },
      { say: 'Odds are ill against well: 20 to 80 is 0.25, 10 to 90 is 0.11. The odds ratio is $\\frac{0.11}{0.25} = 0.44$. It is not the risk ratio.' },
      { say: 'When the illness is rare the two are nearly equal: 2 to 98 is almost 2 in 100. When it is common they part widely. Why some studies need the odds is in lesson 11.10.' },
      { say: 'Set both rates. Find two places where the risk is halved but the difference is not alike.' },
    ],
    controls: [{ id: 'a', label: 'ill without treatment', min: 0.02, max: 0.9, step: 0.01, value: 0.6, format: (x) => pct(x) }, { id: 'b', label: 'ill with treatment', min: 0.01, max: 0.9, step: 0.01, value: 0.3, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), r = at(5) * (1 - e), a = Math.round(100 * mix(mix(0.2, 0.02, r), v.a, e)), b = Math.round(100 * mix(mix(0.1, 0.01, r), v.b, e)), pop = (x0, k, w, o) => { range(0, 99).forEach((i) => g.dot([x0 + 14 * (i % 10), 40 + 12 * Math.floor(i / 10)], { c: i < k ? 'red' : 'blue', r: 4.3, o: (i < k ? 1 : 0.4) * turn(o, i, 100) })); tag(g, `${w}: ${k} of 100`, x0 + 63, 20, { o, size: 13 }); }; pop(38, a, 'without', at(0)); pop(236, b, 'with', at(0));
      g.rect(38 - 8, 40 - 8 + 12 * Math.floor(b / 10), 142, 12 * Math.max(1, Math.ceil(a / 10) - Math.floor(b / 10)) + 3, { c: 'pink', w: 2, fill: 0, o: at(1) * (1 - at(2)) }); const row = (i, w, s, c, o) => { const y = 188 + 28 * i; g.text(w, [40, y], { size: 15, align: 'left', o }); g.text(s, [360, y], { size: 16, bold: true, c, align: 'right', o }); }, odds = (k) => k / (100 - k); row(0, 'difference', `${fix(b - a, 0)} points`, 'pink', at(1)); row(1, 'risk ratio', `${b} / ${a} = ${fix(b / a)}`, 'yellow', at(2)); row(2, 'odds ratio', `${fix(odds(b))} / ${fix(odds(a))} = ${fix(odds(b) / odds(a))}`, 'green', at(4)); g.text(`“${pct(Math.abs(b / a - 1))} ${b < a ? 'less' : 'more'}” means from ${a}% to ${b}%`, [200, 276], { size: 14, bold: true, c: 'red', o: Math.max(at(3) * (1 - at(4)), e) });
    },
  },
  11.6: {
    title: 'Significant is not the same as important',
    beats: [
      { say: 'Four studies of a new page. For each: the estimate, and its 95% interval. The line at 0 means no change at all.' },
      { say: 'Significant only means that the interval keeps clear of 0. The first two are. So $p$ is small for both.' },
      { say: 'Now add a second question, that of practical significance: what change would be worth the trouble? Say 1.5%. Shade everything smaller, on both sides.' },
      { say: 'The first lies beyond the grey zone: real, and worth having. The second is real too, but too small to bother with. A huge sample found it.' },
      { say: 'The third is inside the zone and touches 0: nothing important here, and that is an answer. The fourth reaches from nothing to a lot: we don’t know yet.' },
      { say: 'The p-values of the last two both say “not significant”. Only the intervals show that one is settled and the other is open.' },
      { say: 'Take the fourth and give it more people. The interval shrinks. Which of the other three can it turn into?' },
    ],
    controls: [{ id: 'm', label: 'estimate', min: -1, max: 5, step: 0.1, value: 2 }, { id: 'n', label: 'times as many people', min: 1, max: 100, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), X = to(-4, 8, 120, 376), o2 = at(2); g.rect(X(-1.5), 30, X(1.5) - X(-1.5), 206, { c: 'soft', w: 0, fill: 0.22, o: o2 }); tag(g, 'too small to matter', X(0), 20, { o: o2 }); g.line([[X(0), 30], [X(0), 236]], { c: 'ink', w: 2, dash: true, o: at(0) }); ruler(g, X, 236, [-4, -2, 0, 2, 4, 6, 8], { unit: '%' }); tag(g, 'change', 376, 266, { align: 'right' });
      CASES.forEach(([, m0, s0], i) => { const four = i === 3, m = four ? mix(m0, v.m, e) : m0, s = four ? s0 / Math.sqrt(mix(1, v.n, e)) : s0, y = 56 + 44 * i, lo = m - 1.96 * s, hi = m + 1.96 * s, sig = lo > 0 || hi < 0, big = lo > 1.5 || hi < -1.5, inn = lo > -1.5 && hi < 1.5, o = turn(at(0), i, 4) * (four ? 1 : 1 - 0.6 * e), lab = [Math.max(at(3)), at(3), at(4), at(4)][i], c = at(1) > 0.4 && sig ? 'yellow' : 'blue'; g.line([[X(lo), y], [X(hi), y]], { c, w: 6, o }); g.dot([X(m), y], { c: 'ink', r: 5, o }); g.text(sig ? 'significant' : 'not sig.', [14, y - 8], { size: 13, bold: true, c: sig ? 'yellow' : 'soft', align: 'left', o: o * at(1) }); g.text(big ? 'worth having' : inn ? 'too small' : sig ? 'real, size open' : 'open', [14, y + 9], { size: 13, c: big ? 'green' : inn ? 'pink' : 'red', align: 'left', bold: true, o: o * lab }); });
      const o5 = at(5) * (1 - e); [2, 3].forEach((i) => g.rect(6, 56 + 44 * i - 20, 380, 40, { c: 'pink', w: 2, fill: 0, o: turn(o5, i - 2, 2) }));
    },
  },
  11.7: {
    title: 'The garden of forking paths',
    beats: [
      { say: 'One set of data, and nothing in it. An analyst starts at the left. First choice: keep the outliers, or drop them?' },
      { say: 'Next: which measure, clicks, sales or time? Then: everyone, or only one of four groups? Every choice sounds sensible.', move: 3 },
      { say: '$2 \\times 3 \\times 4 = 24$ analyses, each with its own p-value. If one is below 0.05, that is the one that gets written up.' },
      { say: 'With 24 separate tries, the chance of at least one false alarm is $1 - 0.95^{24} = 71\\%$. Here the tries share data, so it is less, but far above 5%.' },
      { say: 'No cheating is needed. Choosing the path after seeing the data is enough, even if only one path was ever walked. On purpose, it is p-hacking.' },
      { say: 'The cure is to pre-register: write the path down beforehand, and call all others exploring. A result found by exploring needs fresh data.' },
      { say: 'Set the number of choices. How few are enough to make a false alarm more likely than not?' },
    ],
    controls: [{ id: 'k', label: 'analyses to choose from', min: 1, max: 100, step: 1, value: 14 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = 1 - e;
      if (s > 0.02) { const root = [20, 142], L1 = [0, 1].map((i) => [92, 78 + 128 * i]), L2 = range(0, 5).map((i) => [178, 36 + 42.4 * i]), L3 = range(0, 23).map((i) => [272, 22 + 10.5 * i]), a1 = at(0), t = at(1), reg = at(5), keep = 14; L1.forEach((p) => g.line([root, p], { c: 'soft', w: 2, o: a1 * s * (1 - 0.7 * reg), upto: a1 })); L2.forEach((p, i) => g.line([L1[Math.floor(i / 3)], p], { c: 'soft', w: 1.5, o: s * t * (1 - 0.7 * reg), upto: during(t, 0, 0.5) })); L3.forEach((p, i) => g.line([L2[Math.floor(i / 4)], p], { c: 'soft', w: 1, o: s * t * (1 - 0.7 * reg), upto: during(t, 0.5, 1) })); if (reg > 0) g.line([root, L1[1], L2[3], L3[keep]], { c: 'green', w: 3, o: s * reg, upto: reg });
        g.dot(root, { c: 'yellow', r: 7, o: s }); L1.forEach((p) => g.dot(p, { c: 'blue', r: 6, o: s * a1 })); L2.forEach((p) => g.dot(p, { c: 'blue', r: 5, o: s * during(t, 0.3, 0.6) })); L3.forEach((p, i) => { const hit = PV[i] < 0.05, o = s * turn(at(2), i, 24); g.dot(p, { c: at(2) > 0.02 && hit ? 'red' : 'blue', r: hit && at(2) > 0.02 ? 5 : 3, o: s * during(t, 0.8, 1) }); if (hit) g.text(`p = ${fix(PV[i], 3)}`, [288, p[1]], { size: 14, bold: true, c: 'red', align: 'left', o }); }); tag(g, 'outliers', 58, 284, { o: s * a1 }); tag(g, 'measure', 140, 284, { o: s * t }); tag(g, 'group', 230, 284, { o: s * t }); g.text('24 paths', [336, 40], { size: 16, bold: true, o: s * at(2) }); g.text('any alarm:', [340, 256], { size: 13, bold: true, c: 'red', o: s * at(3) }); g.text('up to 71%', [340, 272], { size: 13, bold: true, c: 'red', o: s * at(3) }); g.text('chosen after', [336, 80], { size: 13, c: 'yellow', bold: true, o: s * at(4) * (1 - reg) }); g.text('looking', [336, 96], { size: 13, c: 'yellow', bold: true, o: s * at(4) * (1 - reg) }); g.text('one path,', [340, 186], { size: 13, bold: true, c: 'green', o: s * reg }); g.text('chosen first', [340, 202], { size: 13, bold: true, c: 'green', o: s * reg }); }
      if (e > 0.02) { const X = to(1, 100, 50, 376), Y = to(0, 1, 240, 40), f = (k) => 1 - 0.95 ** k; frame(g, 50, 376, 240, 34, 'analyses', '', e); tag(g, 'chance of at least one false alarm', 50, 20, { align: 'left', o: e }); [0, 0.5, 1].forEach((p) => tag(g, pct(p), 44, Y(p), { align: 'right', o: e })); g.line([[50, Y(0.5)], [376, Y(0.5)]], { c: 'soft', w: 1.5, dash: true, o: e }); curve(g, X, Y, f, 1, 100, { c: 'red', o: e }); g.dot([X(v.k), Y(f(v.k))], { c: 'yellow', r: 7, o: e }); g.text(pct(f(v.k)), [X(v.k) + 12, Y(f(v.k)) + 16], { size: 17, bold: true, c: 'yellow', align: 'left', o: e }); }
    },
  },
  11.8: {
    title: 'Five questions for any claim',
    beats: [
      { say: 'You read a claim with a number in it. Before believing or doubting it, ask five short questions. Each of them catches one common fault.' },
      { say: 'Compared with what? “Users of the app sleep better.” Without others over the same time, you can’t tell the app from everything else.' },
      { say: 'How did these cases get here? “Those who kept it up for 25 weeks did better.” Those who gave up are not in the figure.' },
      { say: 'How large is it, and how sure? “A significant rise” may be a tenth of a point. Ask for the size, the interval and the base rate.' },
      { say: 'How many things were tried? A rise “in people over 60” is worth little if twenty other groups were looked at first.' },
      { say: 'What else could cause it? “Firms with a gym earn more”: perhaps money buys gyms. Assigning firms by a coin would settle it.' },
      { say: 'Go through them again. For the last news story you read, which question would have hurt it most?' },
    ],
    controls: [{ id: 'k', label: 'question', min: 1, max: 5, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, k = e ? v.k : range(1, 5).filter((i) => at(i) > 0.02).length, T = e ? during(at(6), 0.5, 1) : k ? at(k) : 0; ASK.forEach(([q, w], i) => { const on = k === i + 1, o = turn(at(0), i, 5); g.node(String(i + 1), [26, 26 + 26 * i], { r: 10, c: on ? 'yellow' : 'soft', o, size: 13 }); g.text(q, [46, 26 + 26 * i], { size: 14, bold: on, c: on ? 'yellow' : 'ink', align: 'left', o: o * (k && !on ? 0.55 : 1) }); g.text(w, [384, 26 + 26 * i], { size: 13, c: on ? 'green' : 'soft', align: 'right', o: on ? T : 0 }); });
      if (k) { g.text(ASK[k - 1][2], [200, 166], { size: 13, c: 'pink', bold: true, o: T }); const y = 236;
        if (k === 1) { g.rect(120, 262 - 70 * T, 50, 70 * T, { c: 'blue', w: 0, fill: 0.8 }); g.rect(230, 192, 50, 70, { c: 'soft', w: 2, dash: true, fill: 0, o: T }); g.text('?', [255, 228], { size: 26, bold: true, c: 'red', o: T }); tag(g, 'users', 145, 276, { o: T }); tag(g, 'the others', 255, 276, { o: T }); }
        if (k === 2) range(0, 49).forEach((i) => { const out = i % 5 !== 0; g.dot([92 + 9 * (i % 25), 210 + 26 * Math.floor(i / 25)], { c: out ? 'soft' : 'green', r: 4, o: out ? 1 - 0.8 * T : 1 }); });
        if (k === 2) tag(g, 'started: 50. Still there: 10', 200, 268, { o: T });
        if (k === 3) { const X = to(-1, 5, 60, 340); ruler(g, X, 256, [-1, 0, 1, 2, 3, 4, 5], { o: T, unit: '%' }); g.line([[X(0.1), 210], [X(0.1 + 0.3 * T), 210]], { c: 'red', w: 6, o: T }); g.line([[X(3), y], [X(3 + 1.4 * T), y]], { c: 'green', w: 6, o: T }); tag(g, 'both “significant”', 200, 188, { o: T }); g.line([[X(0), 200], [X(0), 256]], { c: 'ink', w: 1.5, dash: true, o: T }); }
        if (k === 4) { range(0, 20).forEach((i) => g.rect(46 + 15 * i, 256 - (12 + 40 * Math.abs(normals(11801, 21)[i]) * 0.5) * T, 11, (12 + 40 * Math.abs(normals(11801, 21)[i]) * 0.5) * T, { c: i === 16 ? 'red' : 'blue', w: 0, fill: 0.8 })); tag(g, '21 groups, one of them reported', 200, 274, { o: T }); }
        if (k === 5) { g.node('gym', [110, 224], { r: 22, c: 'blue', size: 14, o: T }); g.node('money', [290, 224], { r: 26, c: 'yellow', size: 13, o: T }); g.arrow([136, 214], [260, 214], { c: 'soft', w: 2.5, o: T, upto: T }); g.arrow([260, 236], [136, 236], { c: 'red', w: 3, o: T, upto: T }); } }
    },
  },
};
