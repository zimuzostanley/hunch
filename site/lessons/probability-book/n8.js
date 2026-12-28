// Chapters 32 to 36: ideas that questions asked for and no lesson showed.
import { C, Phi, bell, clamp, fix, knob, memo, mix, normals, pct, pool, range, stage, total } from './draw.js';

const log2 = Math.log2, sum = total;

export default {
  '32.5': {
    title: 'How much data does the question need?',
    beats: [
      { say: 'You want to notice an effect of size $\\delta$, with spread $\\sigma$. Two bells for the average: one if there is none, one if there is. Each has width $\\frac{\\sigma}{\\sqrt n}$.' },
      { say: 'Say “effect” beyond $1.96$ widths: 5% false alarms. To find a true effect in 80% of cases, its bell must sit $0.84$ widths beyond the cutoff.' },
      { say: 'So $\\delta = (1.96 + 0.84)\\frac{\\sigma}{\\sqrt n}$. Solve: $n = \\left(\\frac{2.8\\,\\sigma}{\\delta}\\right)^2$. Half the effect needs 4 times the data.' },
      { say: 'Turned round: with enough data any trifle becomes “significant”. Significant says “not zero”, not “large”. So always give the size too, with its interval.' },
      { say: 'And many questions need a stricter cutoff. With 20 tests of nothing at 5% each, one false alarm is to be expected. Bonferroni tests each at $\\frac{0.05}{20}$.' },
      { say: 'Move the effect (in units of $\\sigma$) and $n$.' },
    ],
    controls: [{ id: 'd', label: 'effect $\\delta/\\sigma$', min: 0.1, max: 1, step: 0.1, value: 0.5, format: (x) => fix(x, 1) }, { id: 'n', label: '$n$', min: 5, max: 200, step: 5, value: 30 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), many = at(4) * (1 - end), o = 1 - many, d = end > 0 ? v.d : at(3) > 0 ? mix(0.5, 0.1, at(3)) : 0.5, n = end > 0 ? knob(end, v.n, 200, 30) : at(3) > 0 ? mix(32, 800, at(3)) : mix(12, 32, at(1)), w = 1 / Math.sqrt(n), X = (x) => 130 + x * 230, h = Math.min(120, 20 * Math.sqrt(n)), Y = (y) => 170 - y * h * 2.4, c = 1.96 * w, pw = 1 - Phi((c - d) / w);
      if (o > 0) { s.axis(20, 390, 170, [[X(0), '0'], [X(d), at(3) > 0 || end > 0 ? fix(d, 1) : 'δ']], o); s.curve((x) => bell(x / w), Math.max(-0.45, -4 * w), Math.min(1.12, 4 * w), X, Y, 'blue', 1, 3, { o }); s.under((x) => bell((x - d) / w), Math.max(c, d - 4 * w), Math.min(1.12, d + 4 * w), X, Y, 170, 'green', o * Math.max(at(1), end), 0.4); s.curve((x) => bell((x - d) / w), Math.max(-0.45, d - 4 * w), Math.min(1.12, d + 4 * w), X, Y, 'green', at(0), 3, { o }); s.dash([[X(c), 170], [X(c), 40]], 'red', o * Math.max(at(1), end), 2); s.say('no effect', X(0) - 26, 26, o, 'blue', 14, 'center'); s.say('effect', 384, 26, o * at(0), 'green', 14, 'right'); s.say(`found in ${Math.round(100 * pw)}%`, 384, 214, o * Math.max(at(1), end), 'green', 16, 'right', true); s.say(`n = ${Math.round(n)}`, 24, 214, o, 'ink', 16, 'left', true); s.say('0.5σ: n = (2.8/0.5)² = 32', 24, 246, o * at(2) * (1 - at(3)) * (1 - end), 'yellow', 15); s.say(`for 80% you need ${Math.ceil((2.8 / d) ** 2 - 1e-9)}`, 24, 246, o * end, 'yellow', 15); s.say('a tiny effect, and yet significant', 24, 246, o * at(3) * (1 - end), 'red', 15); }
      if (many > 0) { const u = pool(325, 400), P = range(0, 19).map((i) => u[i + 40]); P.forEach((p, i) => { const x = 40 + (i % 10) * 33, y = 40 + Math.floor(i / 10) * 60; s.box(x, y, 28, 40, p < 0.05 ? 'red' : 'soft', many * clamp(at(4) * 22 - i), p < 0.05 ? 0.4 : 0.08); s.say(fix(p), x + 14, y + 20, many * clamp(at(4) * 22 - i), 'ink', 11, 'center'); }); s.say('20 tests, nothing there, p-values', 40, 22, many, 'soft', 13); s.say('some false alarm: 1 − 0.95²⁰ = 64%', 40, 186, many, 'red', 16, 'left', true); s.say('each at 0.05/20 = 0.0025: at most 5% in all', 40, 216, many, 'green', 15); }
    },
  },
  '32.6': {
    title: 'Which results should speak against?',
    beats: [
      { say: 'Two simple hypotheses, each with chances for the results 1 to 6. You may put results of total chance 0.10 under $H_0$ into the “reject” pile. Which ones?' },
      { say: 'You want as much chance as possible under $H_1$. Think of shopping: the price is the chance under $H_0$, the gain the chance under $H_1$.' },
      { say: 'So take the best value for money first: the largest ratio $\\frac{P_1(x)}{P_0(x)}$. That’s the likelihood ratio.' },
      { say: 'Fill the pile in this order until the budget is spent. Any other pile swaps good value for worse. So no test of this size has more power: the Neyman–Pearson lemma.' },
      { say: 'For two bells with means 0 and 1 the ratio is $e^{x - 1/2}$: it grows with $x$. So the best test is simply “large $x$”, for each mean above 0 the same.' },
      { say: 'Move the budget.' },
    ],
    controls: [{ id: 'b', label: 'budget under $H_0$', min: 0.05, max: 0.6, step: 0.05, value: 0.1, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), P0 = [0.05, 0.3, 0.05, 0.25, 0.15, 0.2], P1 = [0.2, 0.15, 0.05, 0.25, 0.3, 0.05], ord = [0, 4, 2, 3, 1, 5], bl = at(4) * (1 - end), o = 1 - bl, bud = end > 0 ? knob(end, v.b, 0.6, 0.1) : 0.1, pos = (i) => mix(i, ord.indexOf(i), Math.max(at(2), end)), take = Math.max(at(3), end); let left = bud, pow = 0; const inn = P0.map(() => 0); ord.forEach((i) => { const f = clamp(left / P0[i]); inn[i] = f; left -= f * P0[i]; pow += f * P1[i]; });
      if (o > 0) { P0.forEach((p, i) => { const x = 40 + pos(i) * 56, B = 180; if (inn[i] > 0.01) s.box(x - 6, B - 130, 50 * inn[i], 152, 'yellow', o * take, 0.22, 1); s.bar(x, B, 16, p * 320, 'blue', o); s.bar(x + 19, B, 16, P1[i] * 320, 'pink', o * at(0)); s.say(String(i + 1), x + 17, B + 13, o, 'soft', 14, 'center'); s.say(fix(P1[i] / p, P1[i] / p % 1 ? 2 : 0), x + 17, B + 34, o * Math.max(at(1), end), 'green', 15, 'center', true); }); s.say('blue: under H₀', 40, 22, o, 'blue', 13); s.say('pink: under H₁', 384, 22, o * at(0), 'pink', 13, 'right'); s.say('ratio', 34, 214, o * Math.max(at(1), end), 'green', 12, 'right'); s.say(`budget ${fix(bud)}, power ${fix(pow, 3)}`, 40, 262, o * take, 'yellow', 17, 'left', true); }
      if (bl > 0) { const X = (x) => 130 + x * 50, B = 150; s.axis(30, 380, B, [[X(0), '0'], [X(1), '1']], bl); s.curve((x) => bell(x), -2, 4.8, X, (y) => B - y * 250, 'blue', bl, 3); s.curve((x) => bell(x - 1), -2, 4.8, X, (y) => B - y * 250, 'pink', bl, 3); s.curve((x) => Math.exp(x - 0.5), -2, 2.4, X, (y) => 270 - y * 14, 'green', bl, 3); s.axis(30, 380, 270, [], bl); s.say('ratio', X(2.4) + 8, 190, bl, 'green', 14); s.under((x) => bell(x), 1.645, 4.8, X, (y) => B - y * 250, B, 'yellow', bl, 0.7); s.dash([[X(1.645), 270], [X(1.645), 40]], 'yellow', bl, 1.5); s.say('reject', X(1.75), 50, bl, 'yellow', 14); }
    },
  },
  '32.7': {
    title: 'Pairs, two groups, two shares',
    beats: [
      { say: 'Eight people, blood pressure before and after a cure. The two clouds overlap a lot. Is there an effect?' },
      { say: 'The people differ widely, but that isn’t the question. Join the two values of each person: almost every line falls.' },
      { say: 'So test only the 8 differences against 0: $t = \\frac{\\bar d}{s_d/\\sqrt n}$ with $n - 1 = 7$ degrees of freedom. That’s the paired test.' },
      { say: 'If they were 16 different people there’d be no pairs. Then the noise of both groups counts: $t = \\frac{\\bar x - \\bar y}{\\sqrt{s_x^2/n + s_y^2/m}}$. The same gap becomes small.' },
      { say: 'For two shares, say 40 of 100 against 26 of 100: if both are equal, use the joint share 0.33 for the noise. $z = \\frac{0.14}{\\sqrt{0.33 \\cdot 0.67 \\cdot \\left(\\frac{1}{100} + \\frac{1}{100}\\right)}} = 2.1$.' },
      { say: 'Move the difference between people. Only the unpaired test suffers.' },
    ],
    controls: [{ id: 'w', label: 'people differ by', min: 0, max: 20, step: 2, value: 12 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), wi = end > 0 ? knob(end, v.w, 0, 12) : 12, z = [-1.3, 0.9, -0.4, 1.5, 0.2, -0.8, 1.1, -1.2], e = [-9, -4, -7, -6, 1, -8, -3, -4], A = z.map((x) => 140 + wi * x), B = A.map((x, i) => x + e[i]), Y = (y) => 112 - (y - 140) * 2.7, m = (a) => sum(a) / a.length, vr = (a) => sum(a.map((x) => (x - m(a)) ** 2)) / (a.length - 1), tp = m(e) / Math.sqrt(vr(e) / 8), tu = (m(B) - m(A)) / Math.sqrt(vr(A) / 8 + vr(B) / 8), sh = at(4) * (1 - end), o = 1 - sh;
      if (o > 0) { A.forEach((a, i) => { s.line([[90, Y(a)], [200, Y(B[i])]], B[i] < a ? 'green' : 'red', o * Math.max(at(1), end) * (at(3) > 0 && !end ? 0.25 : 1), 2); s.dot(90, Y(a), 'blue', o, 5); s.dot(200, Y(B[i]), 'pink', o * at(0), 5); }); s.say('before', 90, 222, o, 'blue', 14, 'center'); s.say('after', 200, 222, o * at(0), 'pink', 14, 'center'); const q = Math.max(at(2), end); s.line([[300, 30], [300, 206]], 'soft', o * q, 1); s.line([[285, 60], [380, 60]], 'soft', o * q, 1.5); s.say('0', 278, 60, o * q, 'soft', 13, 'right'); e.forEach((d, i) => s.dot(320 + (i % 4) * 14, 60 - d * 11, 'green', o * q, 5)); s.say('differences', 334, 222, o * q, 'green', 14, 'center'); s.say(`paired: t = ${fix(tp, 1)}`, 40, 256, o * q, 'green', 16, 'left', true); s.say(`two groups: t = ${fix(tu, 1)}`, 380, 256, o * Math.max(at(3), end), 'red', 16, 'right', true); s.say('beyond ±2.4 counts (7 degrees)', 40, 280, o * q, 'soft', 13); }
      if (sh > 0) { [[0.4, 60, 'blue', '40 of 100'], [0.26, 120, 'pink', '26 of 100']].forEach(([p, y, c, t]) => { s.box(40, y - 16, 300, 32, c, sh, 0.06, 1); s.bar(40, y + 16, 300 * p * at(4), 32, c, sh); s.say(t, 334, y, sh, 'ink', 14, 'right'); }); s.dash([[40 + 300 * 0.33, 34], [40 + 300 * 0.33, 150]], 'yellow', sh, 2); s.say('joint 0.33', 40 + 99, 164, sh, 'yellow', 14, 'center'); s.say('gap 0.14, noise 0.067', 40, 204, sh, 'ink', 15); s.say('z = 2.1: just beyond 1.96', 40, 234, sh, 'green', 17, 'left', true); }
    },
  },
  '33.5': {
    title: 'Why surprise must be a logarithm',
    beats: [
      { say: 'How surprised should you be by an outcome of chance $p$? Write $s(p)$, and ask only for what’s natural.' },
      { say: 'First: rarer means more surprising, and a sure thing surprises not at all. So $s$ falls, down to $s(1) = 0$.' },
      { say: 'Second: two independent outcomes together. Their chances multiply, $p \\cdot q$, but their surprises should add up.' },
      { say: 'So $s(pq) = s(p) + s(q)$. Halve the chance and the surprise goes up by the same amount, wherever you are.' },
      { say: 'Turning products into sums, without jumps: only logarithms do that. So $s(p) = -\\log p$. With base 2, a fair coin toss counts 1 bit.' },
      { say: 'Move the two chances. The lengths add up.' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.1, max: 1, step: 0.05, value: 0.5, format: (x) => fix(x) }, { id: 'q', label: '$q$', min: 0.1, max: 1, step: 0.05, value: 0.25, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = end > 0 ? knob(end, v.p, 0.2, 0.5) : 0.5, q = end > 0 ? v.q : 0.25, X = (x) => 44 + x * 160, Y = (y) => 196 - y * 30, o = Math.max(at(1), end), S = (x) => -log2(x); s.axis(44, 210, 196, [[X(0), '0'], [X(0.5), '½'], [X(1), '1']]); s.up(44, 196, 20, [1, 2, 3, 4, 5].map((k) => [Y(k), String(k)]), o); s.say('chance', 210, 224, 1, 'soft', 13, 'right'); s.curve(S, 0.018, 1, X, Y, 'blue', o, 3); s.dot(X(1), Y(0), 'yellow', o, 6);
      s.box(240, 40, 130, 130, 'soft', Math.max(at(0) * (1 - at(1)), at(2), end), 0.04, 1); const two = Math.max(at(2), end); if (at(0) > 0 && at(1) < 1 && !end) { s.bar(240, 170, 130 * mix(1, 0.125, at(0)), 130, 'yellow', 1 - at(1), 0.5); s.say('chance p', 305, 188, 1 - at(1), 'yellow', 14, 'center'); } s.bar(240, 170, 130 * p, 130, 'green', two, 0.3); s.bar(240, 170, 130 * p, 130 * q, 'pink', two, 0.6); s.say(`p = ${fix(p)}`, 305, 28, two, 'green', 13, 'center'); s.say(`q = ${fix(q)}`, 305, 188, two, 'pink', 13, 'center');
      const h = at(3) * (1 - at(4)) * (1 - end); [1, 0.5, 0.25, 0.125].forEach((x, i) => { s.dot(X(x), Y(i), 'yellow', h, 5); if (i) s.arrow([X(x) + 8, Y(i - 1)], [X(x) + 8, Y(i) + 3], 'yellow', h, 2.5); }); const b = Math.max(at(3), end), u = 340 / Math.max(6.7, S(p) + S(q) + 0.5); s.bar(40, 256, S(p) * u, 20, 'green', b); s.bar(40 + S(p) * u, 256, S(q) * u, 20, 'pink', b); s.say(`${fix(S(p), 1)} + ${fix(S(q), 1)} = ${fix(S(p) + S(q), 1)} bits`, 40, 276, Math.max(at(4), end), 'ink', 15, 'left', true);
    },
  },
  '33.6': {
    title: 'The widest law for a given mean',
    beats: [
      { say: 'Without any rule, the uniform law has the largest entropy. Now one thing is known: the mean. A die averages 4.5. What to believe about the faces?' },
      { say: 'Many laws have this mean. Take the one with the largest entropy: it adds nothing you don’t know.' },
      { say: 'Its shape: each face gets the same factor more than the one before, $p_k = c\\,r^k$. Here $r = 1.45$.' },
      { say: 'Why? Compare with any other law $q$ of the same mean. $\\log p_k$ is a straight line in $k$, so its average is the same under $q$. Then Gibbs’ inequality gives $H(q) \\le H(p)$.' },
      { say: 'The same proof for numbers above 0 with a given mean yields the exponential law, for a given variance the normal law.' },
      { say: 'Move the mean.' },
    ],
    controls: [{ id: 'm', label: 'mean', min: 1.5, max: 5.5, step: 0.5, value: 4.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), m = end > 0 ? knob(end, v.m, 2, 4.5) : mix(3.5, 4.5, at(2)), law = MAXENT(Math.round(m * 100) / 100), Q = [0.05, 0.05, 0.25, 0.1, 0.05, 0.5], show = at(1) > 0 && at(2) === 0 && !end ? Q.map((q) => mix(1 / 6, q, at(1))) : at(0) < 1 || at(1) === 0 ? Array(6).fill(1 / 6) : law.p, cont = at(4) * (1 - end), o = 1 - cont, H = (p) => -sum(p.map((x) => (x > 0 ? x * log2(x) : 0))), X = (k) => 50 + k * 56, B = 210;
      if (o > 0) { s.axis(40, 384, B, range(1, 6).map((k) => [X(k - 1) + 20, String(k)]), o); show.forEach((p, k) => { s.bar(X(k), B, 40, p * 200 * at(0), at(1) > 0 && at(2) === 0 && !end ? 'pink' : 'blue', o); s.say(fix(p), X(k) + 20, B - p * 200 - 10, o * at(0), 'ink', 13, 'center'); }); const mean = sum(show.map((p, k) => p * (k + 1))); s.arrow([X(mean - 1) + 20, 258], [X(mean - 1) + 20, 232], 'yellow', at(0) * o, 3); s.say(`mean ${fix(mean, 1)}`, X(mean - 1) + 30, 254, o * at(0), 'yellow', 14); s.say(`entropy ${fix(H(show))} bits`, 40, 26, o * at(0), 'green', 17, 'left', true); s.say(`each × ${fix(law.r)}`, 40, 52, o * Math.max(at(2), end), 'blue', 15); if (at(3) > 0 && !end) { s.line(law.p.map((p, k) => [X(k) + 20, B - (log2(p) + 5.4) * 34]), 'pink', at(3) * o, 2.5); s.say('log p: a straight line', 384, 52, at(3) * o * (1 - end), 'pink', 14, 'right'); } }
      if (cont > 0) { s.axis(40, 190, B, [], cont); s.axis(220, 384, B, [], cont); s.curve((x) => Math.exp(-x), 0, 4.5, (x) => 44 + x * 32, (y) => B - y * 130, 'blue', cont, 3); s.curve((x) => bell(x), -3, 3, (x) => 302 + x * 26, (y) => B - y * 300, 'green', cont, 3); s.say('mean given', 116, B + 22, cont, 'blue', 14, 'center'); s.say('variance given', 302, B + 22, cont, 'green', 14, 'center'); }
    },
  },
  '33.7': {
    title: 'Room for code words',
    beats: [
      { say: 'Give each letter a word of 0s and 1s, so that no word is the beginning of another. Then one can read a message without gaps. What lengths are possible?' },
      { say: 'Draw all words as a tree. If you use the word 0, everything below it is gone: half of the tree. A word of length $\\ell$ takes the share $2^{-\\ell}$.' },
      { say: 'The shares don’t overlap, so together they are at most 1: $\\sum 2^{-\\ell_i} \\le 1$. That is Kraft’s inequality. And if it holds, such a code exists.' },
      { say: 'The best code by Huffman: join the two rarest letters into one, again and again. Chances 0.4, 0.3, 0.2, 0.1: first 0.2 and 0.1.' },
      { say: 'Then 0.3 and 0.3, then 0.6 and 0.4. Lengths 1, 2, 3, 3. Mean length 1.9, entropy 1.85. It can never be less than the entropy, nor more than 1 bit above.' },
      { say: 'Move the chance of $A$, the rest shared as before.' },
    ],
    controls: [{ id: 'a', label: 'chance of $A$', min: 0.2, max: 0.9, step: 0.05, value: 0.4, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), kr = 1 - Math.max(at(3), end), hu = Math.max(at(3), end);
      if (kr > 0) { const W = 340, box = (d, k, t, c, o, f) => { const w = W / 2 ** d; s.box(30 + k * w + 1, 30 + (d - 1) * 44, w - 2, 38, c, o, f, 1.2); s.say(t, 30 + (k + 0.5) * w, 49 + (d - 1) * 44, o, 'ink', d > 3 ? 11 : 14, 'center'); }; range(1, 3).forEach((d) => range(0, 2 ** d - 1).forEach((k) => { const word = k.toString(2).padStart(d, '0'), use = ['0', '10', '110', '111'].includes(word), under = ['0', '10'].some((u) => word.startsWith(u) && word !== u); box(d, k, word, use ? 'yellow' : 'soft', kr * at(0) * (under ? 1 - 0.75 * at(1) : 1), use ? 0.15 + 0.35 * at(1) : 0.05); })); const L = [['½', 0.5, 'blue'], ['¼', 0.25, 'green'], ['⅛', 0.125, 'pink'], ['⅛', 0.125, 'red']]; let x = 30; L.forEach(([t, p, c]) => { s.bar(x, 214, W * p - 2, 30, c, kr * at(1)); s.say(t, x + (W * p) / 2, 199, kr * at(1), 'ink', 15, 'center'); x += W * p; }); s.say('½ + ¼ + ⅛ + ⅛ = 1: full', 200, 246, kr * at(2), 'yellow', 16, 'center', true); }
      if (hu > 0) { const a = end > 0 ? knob(end, v.a, 0.9, 0.4) : 0.4, P = [a, (1 - a) / 2, (1 - a) / 3, (1 - a) / 6], T = HUFF(P.map((x) => Math.round(x * 1e4) / 1e4).join(' ')), Y = (d) => 40 + d * 48, show = (nd) => (end > 0 ? 1 : nd.step === 1 ? at(3) : at(4)); let leaf = 0; const lay = (nd) => { nd.x = nd.kids ? sum(nd.kids.map(lay)) / 2 : 60 + 90 * leaf++; return nd.x; }; lay(T.root); const go = (nd, d) => { const x = nd.x; if (nd.kids) { const o = show(nd) * hu; nd.kids.forEach((k, i) => { const x2 = k.x; s.line([[x, Y(d)], [x2, Y(d + 1)]], 'soft', o, 2); s.say(String(i), (x + x2) / 2 + (i ? 9 : -9), Y(d + 0.42), o, 'pink', 14, 'center'); go(k, d + 1); }); s.circle(x, Y(d), 17, 'blue', o, 0.9); s.say(fix(nd.p), x, Y(d), o, 'back', 12, 'center', true); } else { s.circle(x, Y(d), 17, 'yellow', hu, 0.9); s.say(nd.t, x, Y(d), hu, 'back', 15, 'center', true); s.say(fix(nd.p), x, Y(d) + 25, hu, 'ink', 12, 'center'); } }; go(T.root, 0); const H = -sum(P.map((p) => p * log2(p))), q = Math.max(at(4), end); s.say(`lengths ${T.len.join(', ')}`, 24, 252, q, 'ink', 14); s.say(`mean ${fix(sum(P.map((p, i) => p * T.len[i])))}`, 24, 278, q, 'yellow', 16, 'left', true); s.say(`entropy ${fix(H)}`, 160, 278, q, 'green', 16, 'left', true); }
    },
  },
  '33.8': {
    title: 'First one, then the other',
    beats: [
      { say: 'Weather and mood: a table of joint chances. How much do you learn when you hear both at once?' },
      { say: 'Cut it into two messages. First the weather: $H(X) = 1$ bit. Then the mood, for someone who already knows the weather.' },
      { say: 'In sun: $\\frac34$ good, $\\frac14$ bad, 0.81 bits. In rain: half and half, 1 bit. On average $H(Y \\mid X) = 0.91$.' },
      { say: 'Surprises add up, since $-\\log(p \\cdot q) = -\\log p - \\log q$. So on average too: $H(X, Y) = H(X) + H(Y \\mid X)$. That’s the chain rule.' },
      { say: 'You may start with the mood just as well: the total stays 1.91. And for many variables the same: $H(X_1) + H(X_2 \\mid X_1) + H(X_3 \\mid X_1, X_2) + \\cdots$' },
      { say: 'Move the chance of a good mood in sun.' },
    ],
    controls: [{ id: 'g', label: 'good, given sun', min: 0, max: 1, step: 0.05, value: 0.75, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? knob(end, v.g, 1, 0.75) : 0.75, h = (p) => (p <= 0 || p >= 1 ? 0 : -p * log2(p) - (1 - p) * log2(1 - p)), T = [[a / 2, (1 - a) / 2], [0.25, 0.25]], hy = (h(a) + 1) / 2, py = (a + 0.5) / 2, HY = h(py), tot = 1 + hy, other = at(4) * (1 - end), sp = Math.max(at(1), end);
      ['sun', 'rain'].forEach((t, i) => { const y = 44 + i * (52 + 14 * sp); s.say(t, 80, y + 24, 1, i ? 'blue' : 'yellow', 15, 'right'); let x = 90; T[i].forEach((p, j) => { const w = 2 * p * 180; if (w > 1) s.box(x, y, w - 2, 46, j ? 'pink' : 'green', at(0), 0.4); s.say(w > 26 ? fix(p, 3).replace(/0+$/, '') : '', x + w / 2, y + 23, at(0), 'ink', 13, 'center'); x += w; }); s.say(`${fix(i ? 1 : h(a))} bits`, 284, y + 24, Math.max(at(2), end), 'ink', 14); }); s.say('good', 92, 28, 1, 'green', 13); s.say('bad', 268, 28, 1, 'pink', 13, 'right');
      const u = 160, o = Math.max(at(1), end); s.bar(40, 224, u, 26, 'yellow', o); s.say('H(X) = 1', 40 + u / 2, 211, o, 'back', 14, 'center'); s.bar(42 + u, 224, u * hy * Math.max(at(2), end), 26, 'green', Math.max(at(2), end)); s.say(hy > 0.55 ? `H(Y | X) = ${fix(hy)}` : fix(hy), 42 + u + (u * hy) / 2, 211, Math.max(at(2), end), 'back', 14, 'center'); s.say(`together ${fix(tot)} bits`, 384, 184, Math.max(at(3), end), 'green', 16, 'right', true); s.bar(40, 264, u * HY, 26, 'pink', other); s.say(`H(Y) = ${fix(HY)}`, 40 + (u * HY) / 2, 251, other, 'back', 14, 'center'); s.bar(42 + u * HY, 264, u * (tot - HY), 26, 'blue', other); s.say(`H(X | Y) = ${fix(tot - HY)}`, 42 + u * HY + (u * (tot - HY)) / 2, 251, other, 'back', 14, 'center');
    },
  },
  '33.9': {
    title: 'Best fit means least surprise',
    beats: [
      { say: 'Ten tosses: 7 heads, 3 tails. Which model $q$ for heads fits best? By likelihood: the one with the largest $q^7(1 - q)^3$.' },
      { say: 'Take the logarithm, divide by 10, turn the sign: $-0.7\\log q - 0.3\\log(1 - q)$. Now the best $q$ is the one with the smallest value.' },
      { say: 'But that is a cross-entropy: the average surprise when the data come with shares 0.7 and 0.3, and you believe $q$.' },
      { say: 'So “largest likelihood” and “smallest cross-entropy” are the same aim. And cross-entropy is $H(\\text{data}) + D(\\text{data} \\,\\|\\, q)$: the first part no model can change.' },
      { say: 'What’s left is the divergence, 0 only if $q$ matches the data. That is why networks which put out chances are trained on cross-entropy: it is maximum likelihood.' },
      { say: 'Move $q$ and split the cost.' },
    ],
    controls: [{ id: 'q', label: '$q$', min: 0.1, max: 0.95, step: 0.05, value: 0.4, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), q = end > 0 ? knob(end, v.q, 0.95, 0.4) : mix(0.4, 0.7, at(4)), X = (x) => 40 + x * 200, ce = (x) => -0.7 * log2(x) - 0.3 * log2(1 - x), H = ce(0.7), L = (x) => (x ** 7 * (1 - x) ** 3) / (0.7 ** 7 * 0.3 ** 3), t = Math.max(at(1), end); 'HHTHHHTHTH'.split('').forEach((c, i) => { s.circle(48 + i * 34, 24, 12, c === 'H' ? 'yellow' : 'blue', 1, 0.35); s.say(c, 48 + i * 34, 24, 1, 'ink', 13, 'center'); }); s.axis(40, 244, 210, [[X(0), '0'], [X(0.7), '0.7'], [X(1), '1']]); s.curve(L, 0, 1, X, (y) => 210 - y * 70, 'green', at(0), 3); s.say('likelihood', X(0.42), 176, at(0), 'green', 13, 'right'); s.curve(ce, 0.08, 0.985, X, (y) => 180 - (y - H) * 42 - 60, 'red', t, 3); s.say('average surprise', X(0.3), 62, t, 'red', 13); s.dash([[X(0.7), 210], [X(0.7), 76]], 'soft', t, 1.5);
      const o = Math.max(at(2), end), B = 210, k = 62; s.dot(X(q), 120 - (ce(q) - H) * 42, 'yellow', o * (ce(q) - H < 2.2 ? 1 : 0), 6); s.bar(300, B, 44, Math.min(ce(q), 2.5) * k, 'red', o * (1 - Math.max(at(3), end)), 0.6); const p = Math.max(at(3), end); s.bar(300, B, 44, H * k, 'blue', p); s.bar(300, B - H * k, 44, Math.min(ce(q) - H, 1.6) * k, 'red', p); s.say('H', 322, B - 26, p, 'ink', 15, 'center'); s.say('D', 356, B - H * k - 8, p, 'red', 15); s.say(`q = ${fix(q)}: cost ${fix(ce(q))}`, 40, 256, o, 'yellow', 16, 'left', true); s.say(`= ${fix(H)} + ${fix(ce(q) - H)}`, 220, 256, p, 'ink', 16);
    },
  },
  '34.5': {
    title: 'One missing word must not decide',
    beats: [
      { say: 'A spam filter multiplies chances of words. In 10 spam mails “meeting” never came up. So its chance in spam is $\\frac{0}{10} = 0$?' },
      { say: 'Then one “meeting” makes the whole product 0, however loudly the other words cry spam. Zero is a veto.' },
      { say: 'But “never in 10” doesn’t mean “never”. So pretend you’d seen each case once more: $\\frac{0 + 1}{10 + 2} = \\frac{1}{12}$. That’s Laplace’s smoothing.' },
      { say: 'It is no trick: it’s the posterior mean with a flat prior. The 2 counts the possible cases, word there or not there. With $k$ cases add $k$ below.' },
      { say: 'With much data the extra counts hardly matter: $\\frac{300 + 1}{1000 + 2}$. With little they save you from being too sure.' },
      { say: 'Move the number of mails with “meeting” and the extra count $\\alpha$.' },
    ],
    controls: [{ id: 'k', label: 'seen in 10', min: 0, max: 10, step: 1, value: 0 }, { id: 'a', label: 'extra count $\\alpha$', min: 0, max: 3, step: 0.5, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? Math.round(knob(end, v.k, 6, 0)) : 0, a = end > 0 ? v.a : at(2), est = (k + a) / (10 + 2 * a), W = [['free', 0.8, 0.1], ['prize', 0.6, 0.05], ['click', 0.7, 0.2], ['meeting', est, 0.4]], big = at(4) * (1 - end); range(0, 9).forEach((i) => { const f = i < k; s.box(30 + i * 24, 24, 20, 26, f ? 'red' : 'soft', 1, f ? 0.6 : 0.08); }); [0, 1].forEach((i) => s.box(30 + (10 + i) * 24 + 8, 24, 20, 26, i ? 'soft' : 'red', Math.max(at(2), end) * clamp(a), i ? 0.2 : 0.6)); s.say('10 spam mails', 30, 64, 1, 'soft', 13); s.say(`α = ${fix(a, 1)} of each`, 278, 64, Math.max(at(2), end), 'yellow', 13); s.say(`${fix(est, 3)}`, 374, 38, at(0), est > 0 ? 'green' : 'red', 17, 'right', true);
      W.forEach(([w, p, q], i) => { const y = 92 + i * 27, last = i === 3; s.say(w, 100, y + 5, 1, last ? 'yellow' : 'ink', 14, 'right'); s.bar(110, y + 9, 100 * p, 8, 'red', 1); s.bar(230, y + 9, 100 * q, 8, 'blue', 1); }); s.say('in spam', 110, 202, 1, 'red', 13); s.say('in good mail', 230, 202, 1, 'blue', 13); const o = Math.max(at(1), end), ps = W.reduce((t, w) => t * w[1], 1), pg = W.reduce((t, w) => t * w[2], 1), sh = ps / (ps + pg); s.bar(30, 244, 340 * sh, 20, 'red', o); s.bar(30 + 340 * sh, 244, 340 * (1 - sh), 20, 'blue', o); s.say(`spam ${pct(sh)}`, 36, 262, o, 'red', 15, 'left', true); s.say(ps === 0 ? 'one zero kills all' : 'all words count', 370, 262, o, ps ? 'green' : 'yellow', 14, 'right'); s.say('301/1002 = 0.300, without: 0.300', 200, 286, big, 'pink', 14, 'center'); s.say('posterior mean: (0 + 1)/(10 + 2)', 200, 286, at(3) * (1 - at(4)) * (1 - end), 'green', 14, 'center');
    },
  },
  '34.6': {
    title: 'Learn the crowds, or learn the border',
    beats: [
      { say: 'Two kinds of points, and a new one to be sorted. There are two quite different ways to learn from examples.' },
      { say: 'The first learns how each kind looks: $P(x \\mid \\text{kind})$, a cloud for each. Then Bayes turns it into $P(\\text{kind} \\mid x)$. Such a model is called generative: it could make up new points.' },
      { say: 'The second asks only for the border: $P(\\text{kind} \\mid x)$ directly, say by logistic regression. It’s called discriminative.' },
      { say: 'With two equally wide bells both give the same kind of answer: a straight line. The first gets there with fewer examples, if the clouds really are bells.' },
      { say: 'If they aren’t, the first builds on a wrong picture. A few far points drag its cloud, and with it the border. The second looks only at the border and gets better with much data.' },
      { say: 'Move the odd group away. Which border follows?' },
    ],
    controls: [{ id: 'd', label: 'odd group', min: 0, max: 5, step: 0.5, value: 3, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), d = end > 0 ? knob(end, v.d, 5, 3) : 3 * at(4), za = normals(346, 80), X = (x) => 130 + x * 34, Y = (y) => 130 - y * 34, A = range(0, 19).map((i) => [-1.5 + 0.55 * za[i], 0.9 * za[i + 20]]), B = range(0, 19).map((i) => [1.1 + 0.5 * za[i + 40] + (i < 6 ? d : 0), 0.9 * za[i + 60]]), mean = (P, k) => sum(P.map((p) => p[k])) / P.length, ma = mean(A, 0), mb = mean(B, 0), v1 = (P, m) => sum(P.map((p) => (p[0] - m) ** 2)) / P.length, vv = (v1(A, ma) + v1(B, mb)) / 2, mid = (ma + mb) / 2, disc = (Math.max(...A.map((p) => p[0])) + Math.min(...B.map((p) => p[0]))) / 2, gen = Math.max(at(1), end), di = Math.max(at(2), end);
      A.forEach(([x, y]) => s.dot(X(x), Y(y), 'blue', at(0), 4)); B.forEach(([x, y]) => s.dot(X(x), Y(y), 'pink', at(0), 4)); s.dot(X(-0.2), Y(1.6), 'yellow', at(0) * (1 - at(1)) * (1 - end), 7, true); s.say('?', X(-0.2) + 12, Y(1.6), at(0) * (1 - at(1)) * (1 - end), 'yellow', 16); const sd = Math.sqrt(vv); [[ma, 'blue'], [mb, 'pink']].forEach(([m, c]) => { [1, 2].forEach((k) => g.line(range(0, 40).map((i) => { const a = (i / 40) * 2 * Math.PI; return [X(m + k * sd * Math.cos(a)), Y(k * 0.9 * Math.sin(a))]; }).filter((p) => p[0] > 6 && p[0] < 394), { c, w: 1.5, o: gen * 0.8 })); }); s.dash([[X(mid), 20], [X(mid), 236]], 'yellow', gen, 3); s.line([[X(disc), 20], [X(disc), 236]], 'green', di, 3); const bad = B.filter((p) => p[0] < mid).length + A.filter((p) => p[0] > mid).length; s.say('clouds, then border', 24, 262, gen, 'yellow', 15); s.say('border only', 384, 262, di, 'green', 15, 'right'); s.say(`wrong on ${bad} of 40`, 24, 284, Math.max(at(3), end), 'yellow', 13); s.say(`wrong on ${B.filter((p) => p[0] < disc).length + A.filter((p) => p[0] > disc).length} of 40`, 384, 284, Math.max(at(3), end), 'green', 13, 'right');
    },
  },
  '34.7': {
    title: 'Hard and soft sorting',
    beats: [
      { say: 'Points without labels, and you want two groups. The simplest way, $k$-means: put down two centres anywhere.' },
      { say: 'Step 1: give each point to the nearest centre. Hard, all or nothing.' },
      { say: 'Step 2: move each centre to the average of its points. Repeat both. Each step makes the sum of squared distances smaller, so it comes to rest.' },
      { say: 'The EM algorithm does the same, but softly: a point in the middle counts 60% for one group and 40% for the other. The centres are weighted averages.' },
      { say: 'EM also learns widths and sizes of the groups. If all widths shrink to 0, the soft shares become 0 or 1: then EM is $k$-means. And both can get stuck, so try several starts.' },
      { say: 'Move the number of rounds.' },
    ],
    controls: [{ id: 'k', label: 'rounds', min: 0, max: 8, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), K = KM(), soft = at(3) > 0 && !end, step = end > 0 ? Math.round(knob(end, v.k, 0, 3)) : at(4) > 0 || at(3) > 0 ? 8 : at(2) > 0 ? Math.min(3, Math.floor(at(2) * 4)) : 0, C0 = K.cs[step], X = (x) => 200 + x * 44, Y = (y) => 130 - y * 44, hard = Math.max(at(1), end); K.P.forEach((p, i) => { const d = C0.map((c) => Math.hypot(p[0] - c[0], p[1] - c[1])), w = 1 / (1 + Math.exp((d[0] ** 2 - d[1] ** 2) / (2 * mix(1, 0.12, at(4))))), a = mix(d[0] < d[1] ? 1 : 0, w, soft ? at(3) : 0), near = C0[a > 0.5 ? 0 : 1]; s.line([[X(p[0]), Y(p[1])], [X(near[0]), Y(near[1])]], a > 0.5 ? 'blue' : 'pink', hard * (soft ? 0 : 0.35), 1); if (hard) { s.dot(X(p[0]), Y(p[1]), 'blue', hard * a, 5); s.dot(X(p[0]), Y(p[1]), 'pink', hard * (1 - a), 5); } s.dot(X(p[0]), Y(p[1]), 'soft', (1 - hard) * clamp(at(0) * 40 - i), 5); }); C0.forEach((c, j) => { s.circle(X(c[0]), Y(c[1]), 11, j ? 'pink' : 'blue', at(0), 0.6, 3); s.say(j ? 'B' : 'A', X(c[0]), Y(c[1]), at(0), 'ink', 13, 'center', true); }); s.say(soft ? (at(4) > 0.5 ? 'widths near 0: each share is 0 or 1' : 'colours mix: shares, not choices') : `sum of squares ${fix(K.cost[step], 0)}`, 24, 276, hard, soft ? 'yellow' : 'green', 15, 'left', true); s.say(`round ${step}`, 384, 276, hard * (soft ? 0 : 1), 'ink', 14, 'right');
    },
  },
  '34.8': {
    title: 'Why an EM step never goes down',
    beats: [
      { say: 'The likelihood of a mixture is a hilly curve in $\\theta$, awkward to climb: inside the logarithm stands a sum over hidden labels.' },
      { say: 'EM builds a simpler curve below it. Pick weights $w$ for the labels: by Jensen, $\\log\\sum_z w_z\\frac{p(x, z)}{w_z} \\ge \\sum_z w_z\\log\\frac{p(x, z)}{w_z}$.' },
      { say: 'E-step: choose $w$ as the posterior of the labels at your present $\\theta$. Then the fraction is constant, and there the lower curve touches the hill.' },
      { say: 'M-step: go to the top of the lower curve. That’s easy, since the logarithm now stands before each single term.' },
      { say: 'The hill lies above the lower curve everywhere. So at the new place it’s at least as high as before. Each round goes up, or stays, but it may end on a side peak.' },
      { say: 'Move the start and see where 6 rounds lead.' },
    ],
    controls: [{ id: 't', label: 'start', min: 0.5, max: 9.5, step: 0.5, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), f = (x) => 1.2 * Math.exp(-((x - 3.6) ** 2) / 2.2) + 2.1 * Math.exp(-((x - 7.6) ** 2) / 2.4) + 0.25, df = (x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4, X = (x) => 30 + x * 35, Y = (y) => 236 - y * 84, a = 0.9, low = (t) => (x) => f(t) + df(t) * (x - t) - a * (x - t) ** 2, top = (t) => t + df(t) / (2 * a), t0 = 2, t1 = top(t0); s.axis(30, 384, 236, []); s.say('θ', 384, 250, 1, 'soft', 15, 'right'); s.curve(f, 0, 10, X, Y, 'blue', at(0), 3); s.say('likelihood', 384, 40, at(0), 'blue', 14, 'right');
      const one = (t, o, m, last) => { s.curve((x) => { const y = low(t)(x); return y > 0 ? y : NaN; }, 0, 10, X, Y, 'yellow', o, 2); s.dot(X(t), Y(f(t)), 'green', o, 6); const n = top(t); s.dot(X(n), Y(low(t)(n)), 'yellow', m, 5); s.line([[X(n), Y(low(t)(n))], [X(n), Y(f(n))]], 'green', last, 3); s.dot(X(n), Y(f(n)), 'green', last, 6); }; if (!end) { const o = Math.max(at(1), 0); one(at(2) > 0 ? t0 : t0, o, at(3), at(4)); s.say('lower curve', 162, 222, o, 'yellow', 14); s.say('touches', X(t0) - 8, Y(f(t0)) - 14, at(2), 'green', 14, 'right'); s.say('the new place is higher', 200, 276, at(4), 'green', 15, 'center', true); } else { let t = v.t; range(0, 5).forEach((k) => { const n = top(t), o = clamp(end * 7 - k); s.curve((x) => { const y = low(t)(x); return y > 0 ? y : NaN; }, 0, 10, X, Y, 'yellow', o, 1.2, { o: 0.5 }); s.dot(X(t), Y(f(t)), 'green', o, 5); t = n; }); s.dot(X(t), Y(f(t)), 'red', clamp(end * 7 - 6), 7); s.say(t < 5.5 ? 'stuck on the side peak' : 'on the highest peak', 200, 276, clamp(end * 7 - 6), t < 5.5 ? 'red' : 'green', 15, 'center', true); }
    },
  },
  '34.9': {
    title: 'Where to draw the line',
    beats: [
      { say: 'A model says: 30% chance that this scan shows a disease. Send the patient on for a test? The chance alone doesn’t tell.' },
      { say: 'It depends on what the two mistakes cost. A missed disease costs 90, a needless test costs 10.' },
      { say: 'Not testing costs on average $90p$. Testing costs $10(1 - p)$. Two straight lines in $p$: choose the lower one.' },
      { say: 'They cross where $90p = 10(1 - p)$, so at $p = \\frac{10}{10 + 90} = 0.1$. That is the threshold: act when $p > \\frac{\\text{cost of false alarm}}{\\text{both costs together}}$.' },
      { say: 'So 50% is right only when both mistakes cost the same. And it needs honest chances: if “30%” doesn’t happen 30% of the time, calibrate first.' },
      { say: 'Move the two costs.' },
    ],
    controls: [{ id: 'm', label: 'a miss costs', min: 10, max: 100, step: 10, value: 90 }, { id: 'f', label: 'a false alarm costs', min: 10, max: 100, step: 10, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), m = end > 0 ? v.m : at(4) > 0 ? mix(90, 50, at(4)) : 90, f = end > 0 ? knob(end, v.f, 100, 10) : at(4) > 0 ? mix(10, 50, at(4)) : 10, X = (p) => 50 + p * 320, Y = (c) => 210 - c * 1.6, c = f / (f + m), ln = Math.max(at(2), end), th = Math.max(at(3), end); s.axis(50, 384, 210, [[X(0), '0'], [X(0.5), '0.5'], [X(1), '1']]); s.say('chance of disease', 384, 240, 1, 'soft', 13, 'right'); s.say('30%', X(0.3), 192, at(0) * (1 - ln) * (1 - end), 'yellow', 15, 'center'); const b = at(1) * (1 - at(2)) * (1 - end); s.bar(230, 180, 36, 90 * 1.4 * b, 'red', b); s.bar(310, 180, 36, 10 * 1.4 * b, 'blue', b); s.say('missed 90', 248, 196, b, 'red', 13, 'center'); s.say('needless 10', 328, 196, b, 'blue', 13, 'center'); s.line([[X(0), Y(0)], [X(1), Y(m)]], 'red', ln, 3); s.line([[X(0), Y(f)], [X(1), Y(0)]], 'blue', ln, 3); s.say('don’t test', X(0.72), Y(m * 0.72) - 16, ln, 'red', 14, 'right'); s.say('test', X(0.94), Y(f * 0.06) - 14, ln, 'blue', 14, 'center'); s.line([[X(0), 210], [X(c), 210]], 'red', th, 6); s.line([[X(c), 210], [X(1), 210]], 'blue', th, 6); s.dot(X(0.3), 210, 'yellow', at(0) * (1 - end), 7); s.dash([[X(c), 210], [X(c), 30]], 'green', th, 2); s.say(`threshold ${fix(f, 0)}/(${fix(f, 0)} + ${fix(m, 0)}) = ${fix(c)}`, 50, 272, th, 'green', 17, 'left', true);
    },
  },
  '35.5': {
    title: 'Don’t leave to chance what you know',
    beats: [
      { say: 'Estimate an average height. In a town half are children, half adults. A sample of 20 at random may by luck hold 12 children, or even 14. That alone spoils the result.' },
      { say: 'So don’t leave it to chance: draw exactly 10 children and 10 adults. This is stratified sampling.' },
      { say: 'The variance splits in two: spread within the groups plus spread between their means. The second part is simply gone.' },
      { say: 'With draws $n_i \\propto w_i$, in proportion to the size, it’s never worse than plain sampling. Best is $n_i \\propto w_i\\sigma_i$: more where the values scatter more.' },
      { say: 'In simulations: instead of 20 uniform numbers, take one from each of 20 equal strips. For smooth functions that gains enormously.' },
      { say: 'Move the gap between the groups.' },
    ],
    controls: [{ id: 'g', label: 'gap', min: 0, max: 6, step: 0.5, value: 4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), gap = end > 0 ? knob(end, v.g, 0, 4) : 4, strip = at(4) * (1 - end), o = 1 - strip, u = pool(355, 20000), z = normals(356, 4000), X = (x) => 200 + x * 34, st = Math.max(at(1), end);
      if (o > 0) { s.curve((x) => bell(x + gap / 2) , -gap / 2 - 3, -gap / 2 + 3, X, (y) => 70 - y * 110, 'blue', at(0), 2.5, { o }); s.curve((x) => bell(x - gap / 2), gap / 2 - 3, gap / 2 + 3, X, (y) => 70 - y * 110, 'pink', at(0), 2.5, { o }); s.axis(30, 384, 70, [], o); [[0, 112, 'random', 'yellow'], [1, 156, '10 and 10', 'green']].forEach(([k, y, t, c]) => { const q = o * (k ? st : at(0)); s.say(t, 30, y - 16, q, c, 13); s.line([[30, y], [384, y]], 'soft', q, 1); let left = 0; const xs = range(0, 19).map((i) => { const a = k ? i % 2 === 0 : u[i + 26] < 0.5; left += a ? 1 : 0; return [(a ? -gap / 2 : gap / 2) + z[i + 200 * k], a]; }); xs.forEach(([x, a]) => s.dot(clamp(X(x), 20, 390), y, a ? 'blue' : 'pink', q, 3.5)); s.arrow([X(sum(xs.map((x) => x[0])) / 20), y + 20], [X(sum(xs.map((x) => x[0])) / 20), y + 5], c, q, 3); s.say(`${left} and ${20 - left}`, 384, y - 16, q, 'ink', 13, 'right'); }); const d = Math.max(at(2), end), wi = 1, be = (gap * gap) / 4, k = 300 / 10; s.bar(30, 224, wi * k, 20, 'green', d); s.bar(30 + wi * k, 224, be * k, 20, 'red', d); s.say(`within 1 + between ${fix(be, 1)}`, 30, 196, d, 'ink', 14); s.say(`variance: 1 instead of ${fix(1 + be, 1)}, over 20`, 30, 246, d, 'green', 15, 'left', true); s.say('best: draws in proportion to size × spread', 30, 276, at(3) * (1 - end), 'yellow', 14); }
      if (strip > 0) { const f = (x) => 0.2 + 0.7 * Math.sin(x * 2.6), Xs = (x) => 40 + x * 330; [[60, 'random', 'yellow', 0], [170, 'one from each strip', 'green', 1]].forEach(([y, t, c, k]) => { s.say(t, 40, y - 44, strip, c, 14); s.curve(f, 0, 1, Xs, (q) => y + 50 - q * 80, 'blue', strip, 2); range(0, 19).forEach((i) => { const x = k ? (i + u[i + 300]) / 20 : u[i + 330]; if (k) s.line([[Xs(i / 20), y + 50], [Xs(i / 20), y - 20]], 'soft', strip, 0.6); s.line([[Xs(x), y + 50], [Xs(x), y + 50 - f(x) * 80]], c, strip, 2); }); }); s.say('error like 1/(n√n) instead of 1/√n', 200, 270, strip, 'green', 15, 'center'); }
    },
  },
  '35.6': {
    title: 'When the weights run wild',
    beats: [
      { say: 'Importance sampling: draw from $q$ instead of $p$, and multiply each value by the weight $\\frac{p(x)}{q(x)}$. The mean stays right. But how much does it scatter?' },
      { say: 'If $q$ is narrower than $p$, then far out $q$ is tiny and $p$ isn’t. There the weights explode.' },
      { say: 'The spread needs $E_q[w^2] = \\int\\frac{p^2}{q}$. With $p$ a standard normal and $q$ of width $s$, the integrand goes like $e^{-x^2 + x^2/(2s^2)}$.' },
      { say: 'For $s^2 \\le \\frac12$ that doesn’t fall: the variance is infinite. The estimate looks calm for long, and then one draw throws everything over.' },
      { say: 'So choose $q$ with tails at least as heavy as those of $p$. A warning sign: a single weight that makes up most of the sum.' },
      { say: 'Move the width of $q$.' },
    ],
    controls: [{ id: 's', label: 'width of $q$', min: 0.4, max: 2.5, step: 0.1, value: 0.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), w = end > 0 ? knob(end, v.s, 1.5, 0.6) : at(4) > 0 ? mix(0.6, 1.5, at(4)) : 0.6, X = (x) => 200 + x * 44, Y = (y) => 100 - y * 100, W = (x) => w * Math.exp(-0.5 * x * x + (0.5 * x * x) / (w * w)), z = normals(357, 1500), run = Math.max(at(3), end); s.axis(24, 384, 100, [-3, -2, -1, 0, 1, 2, 3].map((k) => [X(k), String(k).replace('-', '−')])); s.curve(bell, -4, 4, X, Y, 'blue', 1, 3); s.curve((x) => bell(x / w) / w, -4, 4, X, Y, 'pink', at(0), 3); s.say('p', X(-1.7), 72, 1, 'blue', 16, 'right'); s.say('q', X(0.5) + 10, Math.max(16, Y(bell(0.5 / w) / w) - 12), at(0), 'pink', 16); const o = Math.max(at(1), end) * (1 - 0 * run); if (run === 0) { s.axis(24, 384, 230, [], o); s.curve((x) => (W(x) < 7.5 ? W(x) : NaN), -3, 3, X, (y) => 230 - y * 12, 'yellow', o, 3); s.say('weight p/q', 30, 160, o, 'yellow', 14); s.say('p²/q', X(1.1), 214, at(2), 'red', 14); s.curve((x) => (bell(x) * W(x) < 1.4 ? bell(x) * W(x) : NaN), -3.2, 3.2, X, (y) => 230 - y * 60, 'red', at(2), 2.5); }
      if (run > 0) { let t = 0, big = 0; const pts = [], n = 1500; for (let i = 0; i < n; i++) { const y = W(z[i] * w); t += y; big = Math.max(big, y); if (i > 4 && i % 6 === 0) pts.push([40 + (i / n) * 330, clamp(210 - (t / (i + 1) - 1) * 90, 136, 262)]); } s.axis(40, 384, 210, [], run); s.say('1', 34, 210, run, 'soft', 13, 'right'); s.line(pts, w * w <= 0.5 ? 'red' : 'green', run, 2, { upto: end > 0 ? 1 : at(4) > 0 ? 1 : at(3) }); s.say(w * w <= 0.5 ? 'variance infinite' : `variance factor ${fix(w * w / Math.sqrt(2 * w * w - 1))}`, 40, 282, run, w * w <= 0.5 ? 'red' : 'green', 15, 'left', true); s.say(`largest weight ${fix(big, 1)}`, 384, 282, run, 'yellow', 14, 'right'); s.say('average weight so far', 384, 138, run, 'soft', 13, 'right'); }
    },
  },
  '35.7': {
    title: 'Throw darts, keep those under the curve',
    beats: [
      { say: 'You want draws from a density $f$, but can only make uniform numbers. Throw darts evenly over a box that covers the curve.' },
      { say: 'Keep those below the curve, reject the rest. How high a dart sits no longer matters: read off only its $x$.' },
      { say: 'Where the curve is twice as high, twice as many darts are kept. So the kept $x$ have density $f$. This is rejection sampling.' },
      { say: 'The share you keep is area under the curve over area of the box. For a density under a box of width $b$ and height $M$: $\\frac{1}{bM}$. A tight box saves work.' },
      { say: 'Instead of a box any $M \\cdot q(x)$ above $f$ will do: draw $x$ from $q$, keep it with chance $\\frac{f(x)}{M\\,q(x)}$. On average it takes $M$ tries for one draw.' },
      { say: 'Move the number of darts and the height of the box.' },
    ],
    controls: [{ id: 'n', label: 'darts', min: 50, max: 1500, step: 50, value: 400 }, { id: 'M', label: 'box height', min: 2, max: 4, step: 0.2, value: 2.2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), M = end > 0 ? v.M : 2.2, n = end > 0 ? Math.round(knob(end, v.n, 1500, 400)) : 400, f = (x) => 12 * x * x * (1 - x) + 0 * x, top = 12 * (4 / 27), u = pool(358, 3200), X = (x) => 40 + x * 330, H = 150 / 4, Y = (y) => 170 - y * (end > 0 ? H : 68), q = at(4) * (1 - end), Mq = (x) => 0.35 + 2.4 * x; s.axis(40, 380, 170, [[X(0), '0'], [X(0.5), '0.5'], [X(1), '1']]); if (q > 0) s.curve(Mq, 0, 1, X, Y, 'soft', q, 2.5); s.box(X(0), Y(M), 330, 170 - Y(M), 'soft', 1 - q, 0.03, 1.5); s.curve(f, 0, 1, X, Y, 'green', 1, 3); const bins = Array(22).fill(0); let kept = 0, thrown = 0; const rej = Math.max(at(1), end); for (let i = 0; i < n; i++) { const x = u[2 * i], y = u[2 * i + 1] * M, ok = y < f(x); if (q > 0 && y > Mq(x)) continue; thrown++; if (ok) { kept++; bins[Math.floor(x * 22)]++; } if (i < 700) s.dot(X(x), Y(y), rej > 0 ? (ok ? 'green' : 'red') : 'blue', clamp(at(0) * n - i) * (ok ? 0.85 : 1 - 0.7 * rej), 2); } void top;
      const b = Math.max(at(2), end), mx = Math.max(...bins); bins.forEach((c, i) => s.bar(X(i / 22) + 1, 264, 13, (c / mx) * 64 * b, 'green', b)); s.say('kept x values', 40, 206, b, 'green', 13); s.say(`kept ${kept} of ${thrown}: ${pct(kept / thrown)}`, 40, 284, Math.max(at(3), end), 'yellow', 15, 'left', true); s.say(`1/M = ${fix(1 / M)}`, 380, 284, Math.max(at(3) * (1 - q), end), 'ink', 14, 'right');
    },
  },
  '35.8': {
    title: 'How many draws is a chain worth?',
    beats: [
      { say: 'A Markov chain sampler gives 1000 values. But neighbours resemble each other: it moves in small steps. Is that worth 1000 independent draws?' },
      { say: 'Measure how alike values are that lie $k$ steps apart: the autocorrelation $\\rho_k$. For a slow chain it falls off slowly.' },
      { say: 'The variance of the average is $\\frac{\\sigma^2}{n}(1 + 2\\rho_1 + 2\\rho_2 + \\cdots)$: every pair adds its covariance.' },
      { say: 'So the chain is worth $\\frac{n}{1 + 2\\sum\\rho_k}$ independent draws: the effective sample size. If $\\rho_k = 0.9^k$, the sum is 9, the factor 19: of 1000 draws 53 are left.' },
      { say: 'Steps too small: it creeps. Too large: almost all are rejected, it stands still. In between lies the best. Keeping only each tenth value doesn’t gain anything.' },
      { say: 'Move $\\rho$.' },
    ],
    controls: [{ id: 'r', label: '$\\rho$', min: 0, max: 0.98, step: 0.02, value: 0.9, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), r = end > 0 ? knob(end, v.r, 0, 0.9) : 0.9, z = normals(359, 400), X = (i) => 30 + i * 1.18, Y = (y) => 74 - y * 18; let x = z[0]; const pts = [[X(0), Y(x)]]; for (let i = 1; i < 300; i++) { x = r * x + Math.sqrt(1 - r * r) * z[i]; pts.push([X(i), Y(x)]); } s.axis(30, 384, Y(0), []); s.line(pts, 'blue', 1, 1.8, { upto: end > 0 ? 1 : at(0) }); const o = Math.max(at(1), end), B = 226; s.axis(30, 384, B, [[36, '0'], [36 + 10 * 13, '10'], [36 + 20 * 13, '20']], o); range(0, 26).forEach((k) => s.bar(31 + k * 13, B, 10, 76 * r ** k, k ? 'pink' : 'soft', o * clamp(o * 28 - k))); s.say('likeness k steps apart', 384, 146, o, 'pink', 13, 'right'); const f = (1 + r) / (1 - r), c = Math.max(at(2), end); s.say(`factor 1 + 2 · ${fix(r / (1 - r), 1)} = ${fix(f, 1)}`, 384, 170, c, 'pink', 14, 'right'); const e = Math.max(at(3), end); s.bar(30, 272, 340, 14, 'soft', e, 0.35); s.bar(30, 272, 340 / f, 14, 'green', e); s.say(`1000 draws are worth ${Math.round(1000 / f)}`, 30, 286, e, 'green', 14, 'left', true); if (at(4) > 0 && !end) { s.say('creeps', 60, 22, at(4), 'red', 13); s.arrow([110, 22], [270, 22], 'yellow', at(4), 2); s.say('stands still', 280, 22, at(4), 'red', 13); }
    },
  },
  '36.5': {
    title: 'A list of questions you may ask',
    beats: [
      { say: 'Four worlds: a, b, c, d. You learn only whether it is a or b, or else c or d. Which events can you then decide?' },
      { say: '“a or b”, “c or d”, “something” and “nothing”. But not “a”: you can’t tell a from b.' },
      { say: 'Such a list has three rules. The whole is on it. With each event also its opposite: if you can decide $A$, you can decide “not $A$”.' },
      { say: 'And with countably many events also their union. If each is decided, then so is “at least one”. A list with these rules is a $\\sigma$-algebra. Intersections follow by opposites.' },
      { say: 'On the line start with all intervals and add what the rules demand. That is the Borel sets. A single point: $\\{x\\} = \\bigcap_n \\left(x - \\frac1n, x\\right]$. All fractions: countably many points.' },
      { say: 'Move the blocks: how many events can be decided? Always $2^{\\text{blocks}}$.' },
    ],
    controls: [{ id: 'k', label: 'blocks', min: 1, max: 4, step: 1, value: 2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? Math.round(knob(end, v.k, 4, 2)) : 2, bl = { 1: [[0, 1, 2, 3]], 2: [[0, 1], [2, 3]], 3: [[0, 1], [2], [3]], 4: [[0], [1], [2], [3]] }[k], bor = at(4) * (1 - end), o = 1 - bor, col = ['blue', 'pink', 'green', 'yellow'];
      if (o > 0) { bl.forEach((b, j) => { s.box(60 + b[0] * 74, 22, b.length * 74 - 10, 56, col[j], o * Math.max(at(0), 0.05), 0.2, 2); }); 'abcd'.split('').forEach((t, i) => s.say(t, 92 + i * 74, 50, o, 'ink', 18, 'center', true)); const L = range(0, 2 ** k - 1).map((m) => bl.filter((_, j) => m & (1 << j)).flat()); const show = Math.max(at(1), end); L.forEach((e, i) => { const x = 40 + (i % 4) * 84, y = 104 + Math.floor(i / 4) * 34, hot = at(2) > 0 && at(3) === 0 && !end && (i === 1 || i === 2); s.box(x, y, 76, 28, hot ? 'yellow' : 'soft', o * clamp(show * (L.length + 1) - i), hot ? 0.4 : 0.1); s.say(e.length ? e.map((q) => 'abcd'[q]).join(' ') : '∅', x + 38, y + 14, o * clamp(show * (L.length + 1) - i), 'ink', 14, 'center'); }); s.say('a alone: can’t be decided', 40, 176, at(1) * (1 - at(2)) * (1 - end), 'red', 14); s.say('yellow: opposites', 40, 176, at(2) * (1 - at(3)) * (1 - end), 'yellow', 14); s.say('ab together with cd: the whole', 40, 176, at(3) * o * (1 - end), 'green', 14); s.say(`${2 ** k} events`, 200, 270, end, 'green', 17, 'center', true); }
      if (bor > 0) { const X = (x) => 40 + x * 320, p = 0.62; range(1, 7).forEach((n) => { const w = 0.5 / n, y = 30 + n * 20; s.line([[X(p - w), y], [X(p), y]], 'blue', bor * clamp(at(4) * 9 - n), 6); }); s.line([[40, 200], [360, 200]], 'soft', bor, 2); s.dot(X(p), 200, 'yellow', bor, 6); s.dash([[X(p), 40], [X(p), 196]], 'yellow', bor, 1.2); s.say('intervals shrink to one point', 40, 24, bor, 'blue', 14); [1 / 8, 1 / 4, 1 / 3, 1 / 2, 3 / 4, 2 / 3, 7 / 8, 3 / 8].forEach((x) => s.dot(X(x), 240, 'green', bor, 4)); s.line([[40, 240], [360, 240]], 'soft', bor, 1); s.say('points one after the other: all fractions', 40, 268, bor, 'green', 14); }
    },
  },
  '36.6': {
    title: 'Growing and shrinking events',
    beats: [
      { say: 'Events that grow, each inside the next: $A_1 \\subset A_2 \\subset \\cdots$. Their union $A$ is what you get in the end. Is $P(A)$ the limit of the $P(A_n)$?' },
      { say: 'Cut $A$ into rings: what’s new at each step, $A_2 \\setminus A_1$, $A_3 \\setminus A_2$ and so on. The rings don’t overlap.' },
      { say: 'So $P(A)$ is the endless sum of the rings, by countable additivity. The first $n$ rings together are $A_n$. A sum is the limit of its partial sums: done.' },
      { say: 'Shrinking events by opposites: if $A_n$ falls to $A$, then the outsides grow. So $P(A_n) \\to P(A)$ too.' },
      { say: 'That gives $P(X \\le x)$ from values just above, so a CDF is continuous from the right. And $P(\\text{never heads}) = \\lim 2^{-n} = 0$.' },
      { say: 'For lengths beware: $[n, \\infty)$ shrinks to nothing, but each has infinite length. Going down needs a finite start. Move $n$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 10, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), Cc = [120, 130], R = (n) => 100 * Math.sqrt(1 - 0.62 ** n), n = end > 0 ? Math.round(knob(end, v.n, 10, 3)) : Math.max(1, Math.round(at(0) * 7)), rings = at(1) * (1 - at(3)) * (1 - end), down = at(3) * (1 - end), cols = ['blue', 'green', 'pink', 'yellow', 'red']; s.circle(...Cc, 101, 'ink', 1, 0, 1.5); if (down > 0) { s.box(8, 18, 224, 224, 'soft', down, 0.12, 1); range(1, 5).forEach((k) => s.circle(...Cc, mix(101, 34 + 66 * 0.6 ** k, down), 'pink', down, 0.06, 1.5)); s.circle(...Cc, 34, 'yellow', down, 0.6); s.say('shrinking inside, growing outside', 200, 266, down * (1 - at(4)), 'pink', 14, 'center'); } else { range(1, n).reverse().forEach((k) => { s.circle(...Cc, R(k), rings > 0 ? cols[(k - 1) % 5] : 'blue', 1, rings > 0 ? 0.5 : 0.14, 1.5); if (rings > 0) s.circle(...Cc, R(k - 1), 'back', rings, 1, 0); }); if (rings > 0) range(1, n).reverse().forEach((k) => { g.circle(Cc, R(k), { c: cols[(k - 1) % 5], o: rings, fill: 0.35, w: 1.5 }); }); }
      const B = 226, o = down > 0 ? 0 : 1; s.axis(256, 390, B, [], o); s.dash([[256, B - 150], [390, B - 150]], 'ink', o, 1.2); range(1, n).forEach((k) => { let y = 0; if (rings > 0) range(1, k).forEach((j) => { const p = (0.62 ** (j - 1) - 0.62 ** j) * 150; s.bar(250 + k * 13, B - y, 10, p, cols[(j - 1) % 5], rings); y += p; }); else s.bar(250 + k * 13, B, 10, 150 * (1 - 0.62 ** k), 'blue', o); }); s.say('P(A)', 390, B - 164, o, 'ink', 14, 'right'); s.say(`P(A${'₁₂₃₄₅₆₇₈₉'[n - 1] ?? '₁₀'}) = ${fix(1 - 0.62 ** n, 3)}`, 320, 256, o * at(0), 'blue', 15, 'center', true); s.say('rings add up to A', 120, 256, at(2) * (1 - at(3)) * (1 - end), 'green', 15, 'center'); if (at(4) > 0 && !end) { range(1, 6).forEach((k) => { s.bar(250 + k * 20, B, 15, 150 / 2 ** k, 'yellow', at(4)); }); s.say('no heads in n tosses', 330, B + 18, at(4), 'yellow', 13, 'center'); s.say('→ 0', 380, B - 20, at(4), 'yellow', 15, 'right'); }
    },
  },
  '36.7': {
    title: 'Sure many times over is still sure',
    beats: [
      { say: 'An event is almost sure if its chance is 1. The exceptions may exist, but they weigh nothing. How far does this carry?' },
      { say: 'Take countably many almost sure events: the first, the second, and so on. Do they all happen together?' },
      { say: 'Look at the exceptions $N_1, N_2, \\dots$, each of chance 0. Together they weigh at most $0 + 0 + 0 + \\cdots = 0$.' },
      { say: 'So yes: all together almost surely. Even with a little weight it works: cover the $n$th exception by an interval of length $\\frac{\\varepsilon}{2^n}$, together at most $\\varepsilon$.' },
      { say: 'But not for uncountably many. Throw a dart on $[0, 1]$: for each point $x$, “not $x$” is sure. Yet all together say “no point is hit”, and that’s impossible.' },
      { say: 'Move $\\varepsilon$: all fractions in $[0, 1]$ are covered, however small it is.' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.1, max: 1, step: 0.1, value: 0.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), e = end > 0 ? knob(end, v.e, 0.1, 0.6) : 0.6, X = (x) => 40 + x * 320, F = [1 / 2, 1 / 3, 2 / 3, 1 / 4, 3 / 4, 1 / 5, 2 / 5, 3 / 5, 4 / 5, 1 / 6, 5 / 6, 1 / 7, 2 / 7], cov = Math.max(at(3), end) * (1 - at(4) * (1 - end)), un = at(4) * (1 - end), first = (1 - at(3)) * (1 - end);
      if (first > 0) { range(0, 5).forEach((i) => { const y = 40 + i * 30, o = first * (i === 0 ? 1 : clamp(at(1) * 7 - i)); s.box(40, y, 300, 22, 'green', o, 0.25, 1); const k = at(2); s.dot(60 + ((i * 97) % 260), mix(y + 11, 242, k), 'red', o * (i ? 1 : at(0)), 4); s.say('1', 352, y + 11, o, 'green', 14); }); s.say('exceptions, chance 0 each', 40, 24, first, 'red', 13); s.line([[40, 242], [340, 242]], 'soft', first * at(2), 1.5); s.say('0 + 0 + 0 + … = 0', 200, 268, first * at(2), 'red', 16, 'center', true); }
      if (cov > 0) { s.line([[X(0), 120], [X(1), 120]], 'soft', cov, 2); F.forEach((f, i) => { const w = e / 2 ** (i + 1), o = cov * clamp(Math.max(at(3), end) * 14 - i); s.bar(clamp(X(f - w / 2), 40, 360), 135, Math.max(1.2, 320 * w), 30, 'blue', o, 0.35); s.dot(X(f), 120, 'yellow', o, 3.5); }); let x = 40; range(1, 9).forEach((i) => { const w = (320 * e) / 2 ** i; s.bar(x, 214, Math.max(0.8, w - 1), 24, 'blue', cov); x += w; }); s.box(40, 190, 320, 24, 'soft', cov, 0, 1); s.say(`all lengths together: ${fix(e, 1)}`, 40, 236, cov, 'blue', 16, 'left', true); s.say('fractions, one after the other', 40, 84, cov, 'yellow', 13); }
      if (un > 0) { s.line([[X(0), 120], [X(1), 120]], 'red', un, 6); s.arrow([X(0.43), 40], [X(0.43), 112], 'yellow', un, 3); s.say('some point is hit', X(0.43) + 10, 60, un, 'yellow', 14); s.say('each point has chance 0, all have 1', 200, 170, un, 'red', 16, 'center', true); s.say('no list runs through all points', 200, 200, un, 'ink', 14, 'center'); }
    },
  },
};

/** The law on 1..6 with a given mean and the largest entropy: p_k = c r^k. */
const MAXENT = memo((m) => { let lo = 0.01, hi = 100; const law = (r) => { const w = range(0, 5).map((k) => r ** k), t = sum(w); return w.map((x) => x / t); }, mean = (r) => sum(law(r).map((p, k) => p * (k + 1))); for (let i = 0; i < 50; i++) { const r = Math.sqrt(lo * hi); if (mean(r) < m) lo = r; else hi = r; } return { r: lo, p: law(lo) }; });
/** Huffman's tree for the letters A, B, C, D, with the order of the joins. */
const HUFF = memo((key) => { const P = key.split(' ').map(Number); let L = P.map((p, i) => ({ p, t: 'ABCD'[i] })), step = 0; while (L.length > 1) { L.sort((a, b) => b.p - a.p || (a.kids ? 1 : -1)); const b = L.pop(), a = L.pop(); L.push({ p: a.p + b.p, kids: [a, b], step: ++step }); } const len = [0, 0, 0, 0], go = (n, d) => (n.kids ? n.kids.forEach((k) => go(k, d + 1)) : (len['ABCD'.indexOf(n.t)] = d)); go(L[0], 0); return { root: L[0], len }; });
/** Two clouds of 18 points and the rounds of k-means from a poor start. */
const KM = memo(() => { const z = normals(347, 80), P = range(0, 35).map((i) => [(i < 18 ? -1.7 : 1.5) + 0.85 * z[2 * i], (i < 18 ? 0.5 : -0.4) + 0.75 * z[2 * i + 1]]); let c = [[0.4, 2.1], [0.9, -2]]; const cs = [c], cost = []; for (let k = 0; k <= 8; k++) { const g = [[], []]; let t = 0; P.forEach((p) => { const d = c.map((q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2), j = d[0] < d[1] ? 0 : 1; g[j].push(p); t += d[j]; }); cost.push(t); c = g.map((G, j) => (G.length ? [sum(G.map((p) => p[0])) / G.length, sum(G.map((p) => p[1])) / G.length] : c[j])); cs.push(c); } return { P, cs, cost }; });
void C;
