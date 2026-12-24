// Chapter 14, more lessons: consistency, a likelihood with a hard edge, why logs, shrinking small groups.
import { PIX, range, mean, total, bell, fix, to, ruler, during, mix, clamp } from './kit.js';
import { tag, turn, frame, pct } from './draw.js';

const EST = [['the mean', 'blue', (n) => [20, 6 / Math.sqrt(n)]], ['the mean + 2', 'red', (n) => [22, 6 / Math.sqrt(n)]], ['the mean + 10/n', 'green', (n) => [20 + 10 / n, 6 / Math.sqrt(n)]], ['the first value', 'pink', () => [20, 6]]];
const SIZES = [4, 6, 8, 10, 14, 20, 30, 45, 70, 110, 180, 300];
const SCH = SIZES.map((n, i) => { const u = [0.98, 0.3, 0.86, 0.12, 0.7, 0.35, 0.82, 0.2, 0.62, 0.4, 0.75, 0.45][i], z = (u - 0.5) * 3.4; return [n, clamp(Math.round(n * (0.6 + z * Math.sqrt(0.24 / n + 0.0016))), 0, n)]; });

export default {
  14.6: {
    title: 'Does it close in on the truth?',
    beats: [
      { say: 'The true mean is 20. Four rules for guessing it, each from the same sample of $n$ values. The hill shows where each rule’s guesses fall.' },
      { say: 'Let $n$ grow. The hill of the plain mean becomes a needle at 20. In the end it is as near as you like. That is called consistent.', move: 3.4 },
      { say: 'The mean plus 2 becomes a needle too, but in the wrong place. More data only make it more sure of a wrong answer.' },
      { say: 'The mean plus $10/n$ is biased at every $n$. But the bias dies away. It is consistent, although never unbiased.' },
      { say: 'The first value alone is right on average, so it is unbiased. But its hill never narrows, however many values you leave unused.' },
      { say: 'So the two words ask different things. Unbiased: right on average at this $n$. Consistent: bias and spread both go to 0 as $n$ grows.' },
      { say: 'Move $n$ yourself. At small $n$, can a rule that is not consistent still be the better choice?' },
    ],
    controls: [{ id: 'n', label: 'sample size', min: 1, max: 9, step: 0.5, value: 3, format: (x) => String(Math.round(2 ** x)) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = 2 ** mix(mix(2, 9, at(1)), v.n, e), X = to(4, 38, 120, 384); g.line([[X(20), 16], [X(20), 262]], { c: 'ink', w: 1.5, dash: true, o: 1 }); ruler(g, X, 266, [10, 15, 20, 25, 30, 35]); g.text(`n = ${fix(n, 0)}`, [384, 14], { size: 17, bold: true, c: 'yellow', align: 'right' }); tag(g, 'truth', X(20), 8, { size: 11 });
      EST.forEach(([w, c, f], i) => { const [m, s] = f(n), y = 74 + 60 * i, H = 48, o = turn(at(0), i, 4) * (at(1) > 0 && at(i + 1) < 0.02 && i ? 0.35 : 1), pts = range(0, 120).map((k) => m + (k / 30 - 2) * 1.8 * s).filter((x) => x > 4 && x < 38); g.poly([[X(pts[0]), y], ...pts.map((x) => [X(x), y - H * bell(x, m, s) * s * 2.5066]), [X(pts.at(-1)), y]], { c, w: 2, fill: 0.35, o }); g.line([[120, y], [384, y]], { c: 'faint', w: 1, o }); g.text(w, [8, y - 20], { size: 13, bold: true, c, align: 'left', o }); g.text(['consistent', 'not consistent', 'consistent', 'not consistent'][i], [8, y - 4], { size: 12, c: i % 2 ? 'red' : 'green', align: 'left', o: at(i + 1) }); g.text(['unbiased', 'biased', 'biased', 'unbiased'][i], [384, y - 34], { size: 12, bold: true, c: i % 3 ? 'red' : 'green', align: 'right', o: turn(at(5), i, 4) }); });
    },
  },
  14.7: {
    title: 'A likelihood with a hard edge',
    beats: [
      { say: 'A sensor’s delay is equally likely to be anything from 0 to an unknown limit $\\theta$. Four delays: 1, 1.4, 1.6 and 8 ms. What is $\\theta$?' },
      { say: 'Method of moments: match an average. The mean of such a delay is $\\theta/2$, the sample mean is 3. So $\\theta/2 = 3$, and $\\theta = 6$.' },
      { say: 'But 6 can’t be right: one delay was 8. Matching the mean is quick, and it does not look at the single values.' },
      { say: 'Likelihood: the density is $1/\\theta$ on the box, so four values together get $1/\\theta^4$. A narrower box is a higher box, and so better.' },
      { say: 'Until the box cuts off a value. Then the likelihood is 0 at once. So the best limit is the largest value seen, 8.', move: 3.4 },
      { say: 'The peak stands at the edge, where the slope is not 0. Setting the derivative to 0 would have found nothing.' },
      { say: 'The largest value is never beyond $\\theta$, so it is a little low on average. Multiply by $\\frac{n+1}{n}$ to mend it: $8 \\times \\frac{5}{4} = 10$.' },
      { say: 'Move the limit and the largest delay. When do the two methods give nearly the same answer?' },
    ],
    controls: [{ id: 't', label: 'limit θ', min: 2, max: 14, step: 0.25, value: 7 }, { id: 'm', label: 'largest delay', min: 2, max: 12, step: 0.5, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), big = mix(8, v.m, e), xs = [1, 1.4, 1.6, big], th = mix(mix(mix(mix(12, 6, at(1)), 11, at(3)), 8 - 1.2 * Math.sin(Math.PI * during(at(4), 0.4, 1)), at(4)), v.t, e), X = to(0, 14, 34, 384), top = 104, h = Math.min(84, 330 / th), ok = th >= big - 1e-6, ob = at(1); ruler(g, X, top, [0, 2, 4, 6, 8, 10, 12, 14]); g.rect(X(0), top - h, X(th) - X(0), h, { c: ok ? 'blue' : 'red', w: 2, fill: 0.2, o: ob }); g.text(`limit ${fix(th, 1)}`, [384, 14], { size: 14, bold: true, c: ok ? 'blue' : 'red', align: 'right', o: ob }); g.text(`height 1/${fix(th, 1)}`, [40, top - h - 9], { size: 12, c: 'blue', align: 'left', o: at(3) }); xs.forEach((x, i) => g.dot([X(x), top - 10], { c: 'yellow', r: 6, o: turn(at(0), i, 4) }));
      const o1 = at(1), mo = 2 * mean(xs); g.dot([X(mo), top], { c: 'pink', r: 6, o: o1 }); g.text(`2 × mean = ${fix(mo, 1)}`, [X(mo), 142], { size: 13, bold: true, c: 'pink', o: o1 }); g.text('8 lies outside', [X(8) + 6, top - 32], { size: 13, bold: true, c: 'red', align: 'left', o: at(2) * (1 - at(3)) });
      const o = at(3), L = (t) => (big / t) ** 4, Y = to(0, 1.05, 262, 170); g.line([[34, 262], [384, 262]], { c: 'soft', w: 1.5, o }); tag(g, 'likelihood 1/θ⁴', 40, 168, { align: 'left', c: 'green', o }); const R = range(0, 60).map((i) => big + ((14 - big) * i) / 60); g.line(R.map((t) => [X(t), Y(L(t))]), { c: 'green', w: 3, o }); g.line([[X(0), 262], [X(big), 262]], { c: 'green', w: 3, o: at(4) }); g.line([[X(big), 262], [X(big), Y(1)]], { c: 'green', w: 1.5, dash: true, o: at(4) }); g.dot([X(th), Y(ok ? L(th) : 0)], { c: ok ? 'ink' : 'red', r: 6, o }); g.text(`best: ${fix(big, 1)}`, [X(big) - 8, Y(0.72)], { size: 14, bold: true, c: 'green', align: 'right', o: at(4) }); g.text('steep here, not flat', [X(big) - 8, Y(0.5)], { size: 12, bold: true, c: 'yellow', align: 'right', o: at(5) * (1 - e) }); g.dot([X(1.25 * big), 262], { c: 'yellow', r: 6, o: X(1.25 * big) < 386 ? at(6) : 0 }); g.text(`× 5/4 = ${fix(1.25 * big, 1)}`, [Math.min(X(1.25 * big), 336), 282], { size: 13, bold: true, c: 'yellow', o: at(6) });
    },
  },
  14.8: {
    title: 'Logs turn products into sums',
    beats: [
      { say: 'Five days with 2, 4, 1, 3 and 5 visits. If the rate is $\\lambda$, each day has a Poisson chance. The likelihood is all five multiplied.' },
      { say: 'Products of many small numbers vanish. Five days give less than 0.0001. A thousand give a number that no computer can tell from 0.' },
      { say: 'So take logs. The log of a product is a sum of logs. And log keeps the order: whichever $\\lambda$ is best stays best.' },
      { say: 'For the Poisson each day gives $x\\ln\\lambda - \\lambda$, plus something without $\\lambda$. Five days add up to $15\\ln\\lambda - 5\\lambda$.' },
      { say: 'At the top the slope is 0: $\\frac{15}{\\lambda} - 5 = 0$, so $\\lambda = \\frac{15}{5} = 3$. The best rate is the mean count.', move: 3.4 },
      { say: 'The same three moves work elsewhere. For $k$ of $n$ coin tosses: $\\frac{k}{p} - \\frac{n-k}{1-p} = 0$ gives $p = \\frac{k}{n}$.' },
      { say: 'For a bell with known spread the log is minus a sum of squares, so the best centre is the mean. For its variance you get SSE$/n$, not $/(n-1)$.' },
      { say: 'Move $\\lambda$ and the last count. The slope is shown. Where does it change its sign?' },
    ],
    controls: [{ id: 'l', label: 'rate λ', min: 0.5, max: 8, step: 0.1, value: 5 }, { id: 'x', label: 'visits on the last day', min: 0, max: 12, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), xs = [2, 4, 1, 3, e > 0.5 ? v.x : 5], S = total(xs), fact = (k) => (k < 2 ? 1 : k * fact(k - 1)), P = (x, l) => Math.exp(x * Math.log(l) - l) / fact(x), l = mix(mix(2.2, S / 5, at(4)), v.l, e), ps = xs.map((x) => P(x, l)), like = ps.reduce((a, b) => a * b, 1), ll = (q) => S * Math.log(q) - 5 * q;
      xs.forEach((x, i) => { const cx = 40 + 50 * i, o = turn(at(0), i, 5); g.text(String(x), [cx, 20], { size: 17, bold: true, c: 'yellow', o }); g.rect(cx - 15, 96 - 62 * ps[i] / 0.4, 30, 62 * ps[i] / 0.4, { c: 'blue', w: 0, fill: 0.8, o }); g.text(fix(ps[i], 2), [cx, 110], { size: 13, o }); g.text(i ? '×' : '', [cx - 25, 110], { size: 13, c: 'soft', o: o * (1 - at(2)) }); g.text(fix(Math.log(ps[i]), 1), [cx, 134], { size: 13, bold: true, c: 'green', o: turn(at(2), i, 5) }); g.text(i ? '+' : '', [cx - 25, 134], { size: 13, c: 'green', o: turn(at(2), i, 5) }); });
      g.text(`= ${like < 0.00001 ? 'under 0.00001' : like.toFixed(5)}`, [268, 110], { size: 14, bold: true, c: 'red', align: 'left', o: during(at(0), 0.7, 1) }); g.text(`= ${fix(Math.log(like), 1)}`, [268, 134], { size: 14, bold: true, c: 'green', align: 'left', o: at(2) }); g.text(`λ = ${fix(l, 1)}`, [268, 20], { size: 16, bold: true, align: 'left', c: 'pink', o: at(0) }); tag(g, 'visits', 384, 20, { align: 'right', o: at(0) }); tag(g, 'chance', 384, 82, { align: 'right', o: at(0) });
      const few = at(1) * (1 - at(2)); [[5, '0.0001'], [50, '10⁻³⁹'], [500, '10⁻³⁹⁰ → 0']].forEach(([n, s], i) => { const o = turn(few, i, 3); g.text(`${n} days`, [130, 176 + 26 * i], { size: 15, align: 'left', o }); g.text(s, [216, 176 + 26 * i], { size: 15, bold: true, c: 'red', align: 'left', o }); });
      const o = at(3), X = to(0.5, 8, 40, 376), peak = ll(S / 5), Y = (q) => 262 - Math.max(0, 1 + (ll(q) - peak) / 9) * 96; frame(g, 40, 380, 262, 156, 'λ', '', o); tag(g, `${S} ln λ − 5λ`, 46, 160, { align: 'left', c: 'green', o }); g.line(range(0, 75).map((i) => 0.5 + i / 10).filter((q) => Y(q) < 261.9).map((q) => [X(q), Y(q)]), { c: 'green', w: 3, o, upto: o }); [1, 2, 3, 4, 5, 6, 7].forEach((k) => tag(g, String(k), X(k), 276, { o })); const sl = S / l - 5, dx = 0.6, my = (-sl / 9) * 96 * dx, ux = X(l + dx) - X(l), sc = Math.min(1, 40 / Math.hypot(ux, my)); if (Y(l) < 261) g.line([[X(l) - ux * sc, Y(l) - my * sc], [X(l) + ux * sc, Y(l) + my * sc]], { c: 'pink', w: 3, o: at(4) }); g.dot([X(l), Y(l)], { c: 'pink', r: 6, o }); g.text(`slope ${fix(sl, 1)}`, [380, 160], { size: 14, bold: true, c: 'pink', align: 'right', o: at(4) }); g.text('coin: p = k/n', [X(3.3), 214], { size: 14, bold: true, c: 'yellow', o: at(5) * (1 - e) }); g.text('bell: the mean, SSE/n', [X(3.3), 238], { size: 14, bold: true, c: 'blue', o: at(6) * (1 - e) });
    },
  },
  14.9: {
    title: 'Small groups borrow from the rest',
    beats: [
      { say: 'Pass rates of twelve schools. Left are the small ones, right the large. The best and the worst rates both come from tiny schools. Is that skill?' },
      { say: 'Hardly. With 4 pupils, a rate of 100% is easy to reach by luck. Yet a league table would put that school on top.' },
      { say: 'What do we know before looking at one school? The rates of schools lie around 60%. Count that as $S = 20$ extra pupils, 12 of whom passed.' },
      { say: 'The new estimate is $\\frac{\\text{passed} + 12}{n + 20}$. The school with 4 of 4 becomes $\\frac{16}{24} = 67\\%$. This is the posterior mean.', move: 3.4 },
      { say: 'Small schools move far, large ones hardly at all. Each keeps the share $\\frac{n}{n + S}$ of its own voice. The ranking changes.' },
      { say: 'That is when a prior matters: few data per group. With hundreds of cases, the prior drowns, and both ways of thinking give the same number.' },
      { say: 'Set $S$. What happens at 0, and what if you trust the common rate too much?' },
    ],
    controls: [{ id: 's', label: 'extra pupils S', min: 0, max: 200, step: 5, value: 60 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(20 * at(3), v.s, e), X = (i) => 58 + 28.5 * i, Y = to(0, 1, 236, 24), est = SCH.map(([n, k]) => (k + 0.6 * s) / (n + s)), raw = SCH.map(([n, k]) => k / n), best = est.indexOf(Math.max(...est)); g.line([[40, 24], [40, 236]], { c: 'soft', w: 1.5 }); [0, 0.5, 1].forEach((p) => tag(g, pct(p), 34, Y(p), { align: 'right' })); g.line([[40, Y(0.6)], [386, Y(0.6)]], { c: 'green', w: 2, dash: true, o: at(2) }); tag(g, '60%', 386, Y(0.6) - 10, { c: 'green', align: 'right', o: at(2) }); tag(g, 'pupils', 3, 254, { align: 'left', size: 11 });
      SCH.forEach(([n], i) => { const o = turn(at(0), i, 12), y = Y(est[i]); tag(g, String(n), X(i), 254, { o }); g.dot([X(i), Y(raw[i])], { c: 'soft', r: 4, ring: true, o: at(3) }); g.line([[X(i), Y(raw[i])], [X(i), y]], { c: 'pink', w: 2.5, o: at(3) }); g.dot([X(i), y], { c: 'blue', r: 6, o }); }); const top = at(3) > 0.9 ? best : 0; g.dot([X(top), Y(est[top])], { c: 'yellow', r: 11, ring: true, o: at(1) }); g.text(at(3) > 0.9 ? 'ringed: now on top' : 'ringed: top of the table', [386, 30], { size: 13, bold: true, c: 'yellow', align: 'right', o: at(1) });
      const o4 = Math.max(at(4), e); SCH.forEach(([n], i) => { const w = n / (n + s); g.rect(X(i) - 9, 284 - 18, 18, 18, { c: 'soft', w: 1, fill: 0, o: o4 }); g.rect(X(i) - 9, 284 - 18 * w, 18, 18 * w, { c: 'blue', w: 0, fill: 0.9, o: turn(at(4), i, 12) }); }); tag(g, 'own', 34, 276, { align: 'right', o: o4 }); g.text('a prior matters here', [X(2.1), Y(0.08)], { size: 13, bold: true, c: 'red', o: at(5) * (1 - e) }); g.text('and hardly here', [X(9.4), Y(0.08)], { size: 13, bold: true, c: 'green', o: at(5) * (1 - e) });
    },
  },
};
