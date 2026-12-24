// Lessons on ideas that chapters 14 to 16 of the book lean on: which estimate to prefer, what a likelihood is not, priors
// and posteriors, the signs of machine learning, the pieces of an error, and the last formulas of the summary.
import { PIX, range, mean, total, fix, to, ruler, normals, bell, mix, clamp, Phi, seeded } from './kit.js';
import { tag, word, curve, wash, sheet, turn, frame, pct } from './draw.js';

const L = { align: 'left' }, R = { align: 'right' }, S13 = { size: 13 }, memo = (f) => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
/** A Beta curve on 200 steps: its density, and the points that cut off a given share. */
const beta = memo((a, b) => { const xs = range(1, 400).map((i) => (i - 0.5) / 400), l = xs.map((x) => (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)), top = Math.max(...l), w = l.map((y) => Math.exp(y - top)), T = total(w); let s = 0; const cum = w.map((y) => (s += y) / T); return { f: (x) => ((x <= 0 || x >= 1 ? 0 : Math.exp((a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x) - top)) * 400) / T, q: (p) => xs[Math.max(0, cum.findIndex((c) => c >= p))] }; });
const choose = (n, k) => range(1, k).reduce((c, i) => (c * (n - k + i)) / i, 1), bin = (n, k, p) => choose(n, k) * p ** k * (1 - p) ** (n - k), wilson = (k, n) => { const p = k / n, z = 1.96, d = 1 + (z * z) / n, m = (p + (z * z) / (2 * n)) / d, w = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d; return [m - w, m + w]; };
// ---------- 14.10  The sum of squares of n values, divided by d
const lnG = (x) => { let r = 0; while (x < 7) { r -= Math.log(x); x++; } return r + (x - 0.5) * Math.log(x) - x + 0.9189385 + 1 / (12 * x); }, chiD = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * LN2 - lnG(k / 2))), LN2 = Math.log(2);
const REPS = (() => { const r = seeded(1414); return range(1, 40).map(() => range(1, 40).filter(() => r() < 0.6).length); })();
// ---------- 15.16  A sample from a bell about 4, and the loss of guessing a single number
const DRAW = normals(1516, 60).map((z) => 4 + 1.6 * z);
// ---------- 15.17  Averaging the k nearest points of a wave at its top
const topOf = (x) => 3 * Math.cos(1.5 * x), biasAt = (k) => topOf(0) - mean(range(1, k).map((i) => topOf(0.13 * Math.ceil((i - 1) / 2))));
const CLOUD = (() => { const z = normals(1519, 80); return range(0, 39).map((i) => { const a = Math.sqrt(3.6) * z[2 * i], b = Math.sqrt(0.4) * z[2 * i + 1]; return [4 + (a - b) / Math.SQRT2, 3 + (a + b) / Math.SQRT2]; }); })(), COL = ['blue', 'yellow', 'pink'];
const p4 = (t) => { const x = Math.abs(t) / Math.sqrt(t * t + 4); return 1 - x * (1 + (1 - x * x) / 2); }, FIVE = [2, 4, 4, 6, 9];

export default {
  '14.10': {
    title: 'Divide by n − 1, n or n + 1?',
    beats: [
      { say: 'Five values from a bell with variance 1. Add up their squared distances from their mean, and divide. The curve shows which estimates of the variance you would get.' },
      { say: 'Divide by $n - 1 = 4$. The average estimate is exactly 1: no bias. But a long tail to the right makes single estimates wild.' },
      { say: 'Divide by $n = 5$, as maximum likelihood does. All estimates shrink by a fifth. The average is 0.8, a little low. But the tail shrinks too.', move: 3 },
      { say: 'Which is better? Judge by the average squared miss. It is bias squared plus variance. Dividing by 4 gives 0.50, by 5 only 0.36.' },
      { say: 'Dividing by $n + 1 = 6$ does best of all, 0.33. A little bias has bought much steadiness.' },
      { say: 'So unbiased is one good quality, not the same as best. For reports we keep $n - 1$, as its errors cancel when many estimates are averaged.' },
      { say: 'Set $n$ and what you divide by. Does the choice still matter with 30 values?' },
    ],
    controls: [{ id: 'n', label: 'values n', min: 3, max: 30, step: 1, value: 5 }, { id: 'd', label: 'divide by n plus', min: -1, max: 5, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0.5 ? v.n : 5, d = e > 0 ? mix(6, v.n + v.d, e) : mix(mix(4, 5, at(2)), 6, at(4)), X = to(0, 4, 30, 384), f = (x) => d * chiD(x * d, n - 1), hi = Math.max(0.8, ...range(1, 80).map((i) => f(i / 20))) * 1.12, Y = to(0, hi, 150, 28), m = (n - 1) / d, va = (2 * (n - 1)) / (d * d), bi = (m - 1) ** 2, o = Math.max(at(3), e); wash(g, X, Y, f, 0.001, 4, { c: 'blue', o: 0.6 * at(0) }); curve(g, X, Y, f, 0.001, 4, { c: 'blue', upto: at(0) }); ruler(g, X, 150, [0, 1, 2, 3, 4]); g.line([[X(1), 22], [X(1), 156]], { c: 'green', w: 2.5 }); word(g, 'truth', X(1) + 6, 20, 'green', 1, { ...L, ...S13 }); g.line([[X(m), 40], [X(m), 156]], { c: 'yellow', w: 2.5, dash: true, o: at(1) }); word(g, `divided by ${fix(d, d % 1 > 0.02 && d % 1 < 0.98 ? 1 : 0)}`, 384, 44, 'blue', at(1), R); word(g, `average ${fix(m)}`, 384, 66, 'yellow', at(1), R); tag(g, 'estimate', 384, 178, R); const B = to(0, mix(0.6, Math.max(0.6, 1.1 * (bi + va)), e), 120, 370); word(g, 'average miss²', 110, 214, 'ink', o, { ...R, ...S13 }); g.rect(120, 202, B(bi) - 120, 24, { c: 'yellow', w: 0, fill: 0.9, o }); g.rect(B(bi), 202, B(bi + va) - B(bi), 24, { c: 'pink', w: 0, fill: 0.8, o }); word(g, `bias² ${fix(bi, 3)}`, 120, 246, 'yellow', o, { ...L, ...S13 }); word(g, `variance ${fix(va, 3)}`, 220, 246, 'pink', o, { ...L, ...S13 }); word(g, `sum ${fix(bi + va, 3)}`, 384, 246, 'ink', o, { ...R, ...S13 }); word(g, '÷ 4: 0.50    ÷ 5: 0.36    ÷ 6: 0.33', 200, 280, 'green', at(5) * (1 - e));
    },
  },
  14.11: {
    title: 'A likelihood is not a chance of the parameter',
    beats: [
      { say: 'Ten throws of a coin that lands heads with chance $p$. Fix $p$ at 0.5. The chances of 0, 1, 2 and up to 10 heads add up to 1. That is a distribution.' },
      { say: 'Now turn it round. You saw 7 heads. Keep the 7 and let $p$ vary: for each $p$, how likely was a 7? Each value is one red bar on the left.', move: 3 },
      { say: 'That is the likelihood of $p$. The formula is the same. But now the result stands still and the parameter moves.' },
      { say: 'Does the area under it add up to 1? No. It is $\\frac{1}{11} = 0.09$. Nothing forces it to be 1, since these are chances of the data and not of $p$.' },
      { say: 'So “$p = 0.7$ has likelihood 0.27” doesn’t mean “$p$ is 0.7 with a chance of 27%”. It means: if $p$ were 0.7, a 7 would come up in 27% of cases.' },
      { say: 'Only comparisons count. 0.27 against 0.12: the data are 2.3 times as likely with 0.7 as with 0.5. For a chance of $p$ itself you need a prior, in lesson 14.13.' },
      { say: 'Set $p$ and the number of heads seen. Which control changes the left picture, and which the right curve?' },
    ],
    controls: [{ id: 'p', label: 'p', min: 0.05, max: 0.95, step: 0.05, value: 0.4 }, { id: 'k', label: 'heads seen', min: 0, max: 10, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = e > 0.5 ? v.k : 7, p = e > 0 ? mix(0.7, v.p, e) : at(2) > 0 ? mix(0.95, 0.7, at(2)) : at(1) > 0 ? mix(0.05, 0.95, at(1)) : 0.5, X = to(-0.6, 10.6, 24, 190), Y = to(0, 0.62, 170, 40), P = to(0, 1, 232, 384), Z = to(0, 0.42, 170, 40); range(0, 10).forEach((i) => { const h = bin(10, i, p) * turn(at(0), i, 11), y = Y(Math.min(0.62, h)); g.rect(X(i) - 6.5, y, 13, 170 - y, { c: i === k && at(1) > 0 ? 'red' : 'blue', w: 0, fill: 0.85 }); }); g.line([[24, 170], [190, 170]], { c: 'soft', w: 1.5 }); [0, 5, 10].forEach((i) => tag(g, String(i), X(i), 184)); tag(g, 'heads', 190, 200, R); word(g, `p = ${fix(p)}`, 24, 20, 'yellow', at(0), L); tag(g, 'p fixed: sums to 1', 24, 222, { ...L, o: at(0), c: 'blue' }); const o = at(1), LK = (q) => bin(10, k, q), hi = e > 0 ? p : at(2) > 0 ? 1 : p; g.line([[232, 170], [384, 170]], { c: 'soft', w: 1.5, o }); [0, 0.5, 1].forEach((q) => tag(g, String(q), P(q), 184, { o })); tag(g, 'p', 384, 200, { ...R, o }); const full = at(2) > 0 ? 1 : hi; wash(g, P, Z, (q) => Math.min(0.42, LK(q)), 0.0001, 0.9999, { c: 'red', o: at(3) * 0.6 }); curve(g, P, Z, (q) => Math.min(0.42, LK(q)), 0.0001, Math.min(0.9999, full), { c: 'red', o }); g.dot([P(p), Z(Math.min(0.42, LK(p)))], { c: 'yellow', r: 6, o }); word(g, `L = ${fix(LK(p))}`, 384, 20, 'red', o, R); tag(g, `${k} heads fixed`, 232, 222, { ...L, o, c: 'red' }); word(g, 'area 1/11 = 0.09, not 1', 384, 242, 'red', at(3), { ...R, ...S13 }); word(g, 'chance of the data, not of p', 200, 270, 'pink', at(4) * (1 - at(5))); [[0.7, 0.27], [0.5, 0.12]].forEach(([q]) => g.line([[P(q), 170], [P(q), Z(LK(q))]], { c: 'green', w: 3, o: at(5) * (1 - e) })); word(g, '0.27 ÷ 0.12 = 2.3 times', 200, 270, 'green', at(5) * (1 - e));
    },
  },
  14.12: {
    title: 'Where the drop of 1.92 comes from',
    beats: [
      { say: 'The log-likelihood after 14 heads in 20 throws. The top is at 0.7. Values of $p$ just beside it explain the data nearly as well. How far down may we go?' },
      { say: 'Near its top nearly every log-likelihood looks like a parabola. That is what a bell becomes under a log: $\\ln e^{-z^2/2} = -\\frac{z^2}{2}$, with $z$ in standard errors.' },
      { say: 'The ordinary 95% interval ends at $z = 1.96$. There the parabola has dropped by $\\frac{1.96^2}{2} = 1.92$. That is the whole secret.' },
      { say: 'So cut the real curve 1.92 below its top. All $p$ above the cut form the likelihood interval. They make the data at least 15% as likely as the best $p$ does.', move: 3 },
      { say: 'Doubled, the drop is $1.96^2 = 3.84$, the 5% limit of chi-squared with 1 degree of freedom. The likelihood ratio test uses such doubled drops. Measured from a perfect fit, the doubled drop is called the deviance.' },
      { say: 'How sharp the top bends is the Fisher information. A sharp bend means a small standard error: $\\text{SE} = \\frac{1}{\\sqrt{\\text{information}}}$.' },
      { say: 'Set the number of throws and the cut. With few throws the real curve is lopsided, and so is its interval. When do the two curves merge?' },
    ],
    controls: [{ id: 'n', label: 'throws, 70% heads', min: 10, max: 200, step: 10, value: 10 }, { id: 'c', label: 'drop', min: 0.5, max: 3.5, step: 0.01, value: 1.92 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = mix(20, v.n, e), c = mix(mix(0, 1.92, at(2)), v.c, e), X = to(0.3, 1, 40, 384), Y = to(-4.5, 0, 214, 40), ll = (p) => (p <= 0 || p >= 1 ? -99 : n * (0.7 * Math.log(p / 0.7) + 0.3 * Math.log((1 - p) / 0.3))), se = Math.sqrt(0.21 / n), pa = (p) => -(((p - 0.7) / se) ** 2) / 2, line = (f, col, o, z) => g.line(range(0, 280).map((i) => 0.3 + i / 400).filter((p) => f(p) > -4.5).map((p) => [X(p), Y(f(p))]), { c: col, w: 3, o, ...z }), root = (s) => { let a = 0.7, b = s < 0 ? 0.001 : 0.999; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (ll(m) > -c) a = m; else b = m; } return a; }; ruler(g, X, 214, [0.3, 0.5, 0.7, 0.9]); tag(g, 'p', 384, 228, R); line(pa, 'yellow', at(1), { dash: true, w: 2.5 }); line(ll, 'blue', 1, { upto: at(0) }); g.dot([X(0.7), Y(0)], { c: 'green', r: 5 }); tag(g, 'log-likelihood, from its top', 40, 22, L); const o = at(2); g.line([[40, Y(-c)], [384, Y(-c)]], { c: 'red', w: 2, o }); g.arrow([X(0.7), Y(0) + 6], [X(0.7), Y(-c)], { c: 'red', w: 2.5, o }); word(g, `drop ${fix(c)}`, 290, 22, 'red', o, { ...R, ...S13 }); word(g, `z = ${fix(Math.sqrt(2 * c))}`, 384, 22, 'yellow', o, { ...R, ...S13 }); const q = at(3), lo = root(-1), hi = root(1); g.line([[X(Math.max(0.3, lo)), 214], [X(hi), 214]], { c: 'green', w: 7, o: q }); [lo, hi].forEach((p) => { if (p > 0.3) g.line([[X(p), Y(-c)], [X(p), 214]], { c: 'green', w: 1.5, dash: true, o: q }); }); word(g, `likelihood: ${fix(lo)} to ${fix(hi)}`, 40, 256, 'green', q, L); word(g, `plain: ${fix(0.7 - Math.sqrt(2 * c) * se)} to ${fix(0.7 + Math.sqrt(2 * c) * se)}`, 384, 256, 'yellow', q, R); word(g, `at the cut: ${pct(Math.exp(-c))} as likely as the best`, 200, 280, 'blue', q * (1 - at(4)) + e, S13); word(g, '2 × 1.92 = 3.84 = 1.96²', 200, 280, 'pink', at(4) * (1 - at(5))); word(g, `information ${fix(n / 0.21, 0)}, SE ${fix(se)}`, 200, 280, 'pink', at(5) * (1 - e));
    },
  },
  14.13: {
    title: 'Beliefs about a share: start, count, and you are done',
    beats: [
      { say: 'What is the chance $p$ that a coin lands heads? Before throwing you believe something: probably near a half, though not surely. This curve is your prior.' },
      { say: 'It is a Beta curve, $\\text{Beta}(a, b)$, proportional to $p^{a-1}(1-p)^{b-1}$. Read $a$ and $b$ as heads and tails you count from the start. Here 2 and 2.' },
      { say: 'Ten throws give 7 heads and 3 tails. The likelihood of $p$ is proportional to $p^7(1-p)^3$. That is the dashed curve.' },
      { say: 'Bayes: multiply prior by likelihood. The powers add: $p^{1+7}(1-p)^{1+3}$. That is a Beta curve again, $\\text{Beta}(9, 5)$. This is your posterior: the belief after the data.', move: 3 },
      { say: 'So all you do is count: $\\text{Beta}(a, b)$ becomes $\\text{Beta}(a + k,\\ b + n - k)$. A prior that keeps its family like this is called conjugate.' },
      { say: 'Its mean is $\\frac{a + k}{a + b + n} = \\frac{9}{14} = 0.64$. That lies between your 0.5 and the 0.7 you saw. Your belief weighs as much as $a + b = 4$ throws, the pseudo-counts.' },
      { say: 'So a few throws bend it a little, and many throws drown it. The middle 95% runs from 0.39 to 0.86.' },
      { say: 'The peak, at 0.67, is the MAP estimate. Measure $\\ln p$ instead of $p$ and the same belief gives the pink curve. Its peak is at $p = 0.69$: a MAP depends on the scale. The middle 95% does not.', move: 3 },
      { say: 'Set the strength of the belief and the number of throws. How many throws does it take to overrule a strong prior?' },
    ],
    controls: [{ id: 's', label: 'prior: a = b =', min: 1, max: 40, step: 1, value: 10 }, { id: 'n', label: 'throws, 70% heads', min: 0, max: 200, step: 10, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(8), a = Math.round(mix(2, v.s, e)), n = Math.round(mix(10, v.n, e)), k = Math.round(0.7 * n), t = e > 0 ? 1 : at(3), A = beta(a, a), po = beta(a + k * t, a + (n - k) * t), hi = Math.max(3.4, 1.1 * A.f(0.5), 1.1 * Math.max(...range(1, 99).map((i) => po.f(i / 100)))), X = to(0, 1, 30, 380), Y = to(0, hi, 200, 40), li = beta(k + 1, n - k + 1), m0 = (a + k) / (2 * a + n); ruler(g, X, 200, [0, 0.25, 0.5, 0.75, 1]); curve(g, X, Y, A.f, 0.001, 0.999, { c: 'blue', o: 1, upto: at(0) }); word(g, `prior Beta(${a}, ${a})`, 30, 18, 'blue', at(1), L); if (n) curve(g, X, Y, li.f, 0.001, 0.999, { c: 'pink', o: at(2) * (1 - at(7) * (1 - e)), dash: true }); word(g, `data ${k} of ${n}, dashed`, 200, 288, 'pink', at(2) * (1 - at(7) * (1 - e))); const sc = at(7) * (1 - e), top = (a + k) / (2 * a + n - 1), old = (a + k - 1) / (2 * a + n - 2); if (sc > 0) { curve(g, X, Y, (p) => (po.f(p) * p) / m0, 0.001, 0.999, { c: 'pink', o: sc, upto: sc }); g.line([[X(old), Y(po.f(old))], [X(old), 200]], { c: 'yellow', w: 2.5, dash: true, o: sc }); g.line([[X(top), Y((po.f(top) * top) / m0)], [X(top), 200]], { c: 'pink', w: 2.5, dash: true, o: sc }); word(g, `peaks at ${fix(old)} for p, at ${fix(top)} for ln p`, 200, 288, 'pink', sc, S13); } const q = at(3), [lo, up] = [po.q(0.025), po.q(0.975)]; wash(g, X, Y, po.f, lo, up, { c: 'yellow', o: Math.max(at(6), e) * 0.7 }); curve(g, X, Y, po.f, 0.001, 0.999, { c: 'yellow', w: 3.5, o: q }); word(g, `posterior Beta(${a + k}, ${a + n - k})`, 380, 18, 'yellow', q > 0.6 ? 1 : 0, R); const m = (a + k) / (2 * a + n); word(g, 'count on: 2 + 7 heads, 2 + 3 tails', 200, 240, 'green', at(4) * (1 - at(5))); g.line([[X(m), Y(po.f(m))], [X(m), 206]], { c: 'green', w: 2.5, o: at(5) }); word(g, `mean (${a} + ${k}) ÷ (${2 * a} + ${n}) = ${fix(m)}`, 200, 240, 'green', at(5)); word(g, `middle 95%: ${fix(lo)} to ${fix(up)}`, 200, 266, 'yellow', at(6));
    },
  },
  14.14: {
    title: 'Credible or confidence: what is it that varies?',
    beats: [
      { say: 'Seven heads in ten throws. With the prior $\\text{Beta}(2, 2)$ the posterior’s middle 95% runs from 0.39 to 0.86. This is a credible interval.' },
      { say: 'It says what everyone wants to say: given the prior and the data, $p$ lies in here with a chance of 95%. For Bayes $p$ is uncertain, and the data are fixed.' },
      { say: 'A confidence interval sees it the other way round. $p$ is a fixed number that nobody knows. What varies from one try to the next is the data, and so the interval.' },
      { say: 'Try it forty times, with 40 throws each. The method is built so that about 95% of the intervals catch $p$. A given one either does or doesn’t, and you can’t see which.', move: 3 },
      { say: 'So “95%” belongs to the method, not to your one interval. Whoever wants the first sentence must pay for it with a prior.' },
      { say: 'With many data and a mild prior the two nearly agree. With few data the prior is heard, for good or ill. So always state it.' },
      { say: 'Set the throws and the prior. When does it hardly matter which one you report?' },
    ],
    controls: [{ id: 'n', label: 'throws, 70% heads', min: 10, max: 300, step: 10, value: 50 }, { id: 's', label: 'prior: a = b =', min: 1, max: 30, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), mid = at(2) * (1 - at(5)), X = to(0, 1, 30, 380), n = Math.round(mix(mix(10, 200, at(5)), v.n, e)), k = Math.round(0.7 * n), s = Math.round(mix(2, v.s, e)); if (mid < 0.98) { const o = 1 - mid, po = beta(s + k, s + n - k), lo = po.q(0.025), up = po.q(0.975), hi = 1.12 * Math.max(...range(1, 99).map((i) => po.f(i / 100))), Y = to(0, hi, 150, 36); wash(g, X, Y, po.f, lo, up, { c: 'yellow', o: o * 0.8 }); curve(g, X, Y, po.f, 0.001, 0.999, { c: 'yellow', o, upto: at(0) }); ruler(g, X, 150, [0, 0.25, 0.5, 0.75, 1], { o }); g.line([[X(lo), 186], [X(up), 186]], { c: 'yellow', w: 7, o }); word(g, `credible: ${fix(lo)} to ${fix(up)}`, 30, 208, 'yellow', o, L); const q = at(1) * (1 - at(2)), w = seeded(5); range(0, 19).forEach(() => { const x = po.q(0.02 + 0.96 * w()); g.dot([X(x), 150], { c: 'green', r: 4, o: q }); }); word(g, 'p varies, the data are fixed', 200, 250, 'green', q); const c = wilson(k, n), z = at(5); g.line([[X(c[0]), 232], [X(c[1]), 232]], { c: 'blue', w: 7, o: z }); word(g, `confidence: ${fix(c[0])} to ${fix(c[1])}`, 30, 254, 'blue', z, L); word(g, `${n} throws, prior worth ${2 * s}`, 380, 280, 'ink', z, { ...R, ...S13 }); }
      if (mid > 0.02) { const N = 40; REPS.forEach((h, i) => { const t = Math.max(at(3), 0) , o = mid * (i === 0 ? 1 : turn(t, i, N)), c = wilson(h, N), hit = c[0] <= 0.6 && c[1] >= 0.6, y = 40 + 5.2 * i; g.line([[X(c[0]), y], [X(c[1]), y]], { c: hit ? 'blue' : 'red', w: 2.5, o }); }); g.line([[X(0.6), 30], [X(0.6), 250]], { c: 'green', w: 2.5, o: mid }); word(g, 'p: fixed, unknown to you', X(0.6), 16, 'green', mid, S13); ruler(g, X, 256, [0, 0.25, 0.5, 0.75, 1], { o: mid }); const ok = REPS.filter((h) => { const c = wilson(h, N); return c[0] <= 0.6 && c[1] >= 0.6; }).length; word(g, `${ok} of 40 catch it`, 30, 40, 'blue', mid * at(3), { ...L, ...S13 }); word(g, '95% is the method’s', 30, 60, 'pink', at(4) * mid, { ...L, ...S13 }); }
    },
  },
  15.16: {
    title: 'Reading the signs of machine learning',
    beats: [
      { say: '$x \\sim p$: “$x$ is drawn from $p$”. The curve $p$ is the world, which nobody sees. The dots are draws from it, your data.' },
      { say: 'iid: independent and identically distributed. No draw knows of another, and all come from the same curve. The data then stand for $\\hat p$, a stack of equal weight on each dot.' },
      { say: '$E_{x \\sim p}[\\,\\cdot\\,]$: the average over the whole world. $\\frac1n\\sum_i$: the same average over your data. The second stands in for the first.' },
      { say: 'Guess one number $\\theta$ for all $x$, and pay the squared miss. $R(\\theta) = E_{x \\sim p}[(x - \\theta)^2]$ is the risk: green. With your data you only get $\\hat R(\\theta)$: yellow.', move: 3 },
      { say: '$\\arg\\min_\\theta$: not the lowest value, but the place where it lies. $\\theta^*$ is the lowest place on the true curve, $\\hat\\theta$ on yours. A hat always means: estimated from data.' },
      { say: '$\\nabla \\hat R(\\theta)$ is the slope of your curve at $\\theta$, or with several parameters the arrow of all slopes. To go down, step against it. The slope of the true curve, $\\nabla R$, you never see.' },
      { say: 'Set the number of draws and your guess. What happens to the gap between $\\hat\\theta$ and $\\theta^*$?' },
    ],
    controls: [{ id: 'n', label: 'draws n', min: 2, max: 60, step: 1, value: 6 }, { id: 't', label: 'your θ', min: 0, max: 8, step: 0.2, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0 ? Math.round(mix(12, v.n, e)) : 12, xs = DRAW.slice(0, n), m = mean(xs), s2 = mean(xs.map((x) => (x - m) ** 2)), X = to(0, 8, 30, 384), Y = to(0, 0.27, 104, 24), dens = (x) => bell(x, 4, 1.6); curve(g, X, Y, dens, 0, 8, { c: 'green', upto: at(0) }); g.line([[30, 104], [384, 104]], { c: 'soft', w: 1.5 }); word(g, 'p', X(5.4), Y(dens(5.4)) - 14, 'green', at(0), { size: 16 }); xs.forEach((x, i) => { const o = turn(at(0), i, n), h = at(1) * (1 - at(2)); g.dot([X(clamp(x, 0, 8)), 104], { c: 'yellow', r: 5, o }); g.line([[X(clamp(x, 0, 8)), 104], [X(clamp(x, 0, 8)), 104 - 30 * h]], { c: 'yellow', w: 3, o: h }); }); word(g, 'p̂: 1/12 on each dot', 30, 28, 'yellow', at(1) * (1 - at(2)), { ...L, ...S13 }); g.line([[X(4), 24], [X(4), 110]], { c: 'green', w: 2, dash: true, o: at(2) }); g.line([[X(m), 60], [X(m), 110]], { c: 'yellow', w: 2, dash: true, o: at(2) }); word(g, 'E = 4', 384, 28, 'green', at(2), { ...R, ...S13 }); word(g, `average ${fix(m)}`, 384, 48, 'yellow', at(2), { ...R, ...S13 }); const o = at(3), Z = to(0, 14, 254, 134), RR = (t) => 2.56 + (t - 4) ** 2, RH = (t) => s2 + (t - m) ** 2, cut = (f) => range(0, 80).map((i) => i / 10).filter((t) => f(t) <= 14).map((t) => [X(t), Z(f(t))]); g.line([[30, 254], [384, 254]], { c: 'soft', w: 1.5, o }); g.line(cut(RR), { c: 'green', w: 2.5, o }); g.line(cut(RH), { c: 'yellow', w: 2.5, o }); word(g, 'R(θ)', 207, 142, 'green', o, S13); word(g, 'R̂(θ)', 207, 162, 'yellow', o, S13); tag(g, 'θ', 384, 266, { ...R, o }); const q = at(4); g.line([[X(4), Z(RR(4))], [X(4), 258]], { c: 'green', w: 2, o: q }); g.line([[X(m), Z(RH(m))], [X(m), 258]], { c: 'yellow', w: 2, o: q }); const right = m > 4; word(g, 'θ*', X(4) + (right ? -9 : 9), 270, 'green', q); word(g, 'θ̂', X(m) + (right ? 9 : -9), 270, 'yellow', q); const t = e > 0 ? mix(6, v.t, e) : 6, w = at(5), sl = 2 * (t - m), r = clamp(RH(t), 0, 14); g.dot([X(t), Z(r)], { c: 'pink', r: 6, o: w }); g.arrow([X(t), 290], [X(t - 0.35 * sl), 290], { c: 'pink', w: 3, o: w * (Math.abs(sl) > 0.3 ? 1 : 0) }); word(g, `slope ${fix(sl, 1)}: step ${sl > 0.05 ? 'left' : sl < -0.05 ? 'right' : 'nowhere'}`, 207, 190, 'pink', w, S13);
    },
  },
  15.17: {
    title: 'Three pieces of every error, and one you can’t remove',
    beats: [
      { say: 'The green curve is the truth. But each measurement also carries noise with variance $\\sigma^2$. So even someone who knew the green curve would miss new points.' },
      { say: 'That share stays whatever you do. It is the noise floor. Nobody predicts better than $\\sigma^2$ on average, except by looking at the answers.' },
      { say: 'Now predict the height at the top by the mean of the $k$ nearest points. The mean of many neighbours lies too low, since the curve falls away on both sides. This is bias.' },
      { say: 'And with other data you would get another mean. Its wobble is the variance, here $\\frac{\\sigma^2}{k}$. Many neighbours calm it down.' },
      { say: 'A miss is noise plus bias plus wobble. Square it and average: the mixed terms vanish, since noise and wobble go up as often as down. So error $= \\sigma^2 + \\text{bias}^2 + \\text{variance}$.' },
      { say: 'With $k$ small the model is jumpy, with $k$ large it is stiff. The sum has its lowest point between the two. But it never dips below the floor.' },
      { say: 'Set the neighbours and the noise. When noise grows, should you use more neighbours or fewer?' },
    ],
    controls: [{ id: 'k', label: 'neighbours k', min: 1, max: 15, step: 1, value: 5 }, { id: 's', label: 'noise σ', min: 0.2, max: 1.6, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), z = normals(1517, 21), s = mix(0.9, v.s, e), k = e > 0 ? Math.round(mix(11, v.k, e)) : at(5) > 0 ? Math.round(mix(1, 15, at(5))) : 11, X = to(-1.4, 1.4, 30, 220), Y = to(-3.6, 5, 220, 24), pts = range(-10, 10).map((i) => [0.13 * i, topOf(0.13 * i) + s * z[i + 10]]), near = [...pts].sort((a, b) => Math.abs(a[0]) - Math.abs(b[0])).slice(0, k), bi = biasAt(k), va = (s * s) / k; curve(g, X, Y, topOf, -1.4, 1.4, { c: 'green', w: 3 }); g.poly([...range(0, 30).map((i) => -1.4 + (2.8 * i) / 30).map((x) => [X(x), Y(topOf(x) + s)]), ...range(0, 30).map((i) => 1.4 - (2.8 * i) / 30).map((x) => [X(x), Y(topOf(x) - s)])], { c: 'pink', w: 0, fill: 0.2, o: Math.max(at(1) * (1 - at(2)), 0.35 * at(1)) }); const use = at(2); pts.forEach((p) => g.dot([X(p[0]), Y(p[1])], { c: use > 0.4 && near.includes(p) ? 'yellow' : 'blue', r: 4, o: at(0) })); const w = Math.max(...near.map((p) => Math.abs(p[0]))) + 0.05; g.line([[X(-w), Y(3 - bi)], [X(w), Y(3 - bi)]], { c: 'yellow', w: 4, o: use }); g.line([[X(0), Y(3)], [X(0), Y(3 - bi)]], { c: 'red', w: 5, o: use }); g.line([[X(0) + 10, Y(3 - bi - Math.sqrt(va))], [X(0) + 10, Y(3 - bi + Math.sqrt(va))]], { c: 'ink', w: 4, o: at(3) }); const S = to(0, 4.4, 220, 40), parts = [['σ²', s * s, 'pink', at(1)], ['bias²', bi * bi, 'red', at(2)], ['variance', va, 'ink', at(3)]]; let base = 0; parts.forEach(([t, h, c, o]) => { const y1 = S(Math.min(4.4, base)), y2 = S(Math.min(4.4, base + h)); g.rect(250, y2, 40, Math.max(0.5, y1 - y2), { c, w: 0, fill: 0.8, o }); word(g, `${t} ${fix(h)}`, 300, { 'σ²': 200, 'bias²': 176, variance: 152 }[t], c, o, { ...L, ...S13 }); base += h; }); g.line([[244, 220], [392, 220]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[244, S(Math.min(4.4, s * s))], [296, S(Math.min(4.4, s * s))]], { c: 'pink', w: 2, dash: true, o: at(1) }); word(g, `error ${fix(base)}`, 300, 122, 'green', at(4), { ...L, size: 15 }); word(g, `k = ${k}`, 125, 236, 'yellow', use); const T = to(1, 15, 60, 340), U = (q) => 292 - 34 * Math.min(1, (biasAt(q) ** 2 + (s * s) / q) / (1.2 * s * s)), o5 = at(5); g.line(range(1, 15).map((q) => [T(q), U(q)]), { c: 'green', w: 2.5, o: o5 }); g.line([[60, 292], [340, 292]], { c: 'pink', w: 2, dash: true, o: o5 }); g.dot([T(k), U(k)], { c: 'yellow', r: 5, o: o5 }); tag(g, 'floor', 348, 290, { ...L, c: 'pink', o: o5 }); tag(g, 'k from 1 to 15', 384, 238, { ...R, o: o5 });
    },
  },
  15.18: {
    title: 'Specificity and F1',
    beats: [
      { say: 'A thousand messages, 100 of them spam. A model gives each a score. Above the line it says spam. It finds 80 of the 100 and wrongly accuses 30.' },
      { say: 'Recall, also called sensitivity: of the spam, how much is found? $\\frac{80}{100} = 0.80$. Specificity asks the same of the good ones: how many are left in peace? $\\frac{870}{900} = 0.967$.' },
      { say: 'Specificity is 1 minus the false-positive rate. Sounds excellent here. But 3.3% of many good ones is 30, so 30 of the 110 accused are innocent.' },
      { say: 'Precision sees that: of the accused, how many are spam? $\\frac{80}{110} = 0.727$. It depends on how rare spam is. Specificity doesn’t.' },
      { say: 'F1 puts precision and recall into one number: $F_1 = \\frac{2PR}{P + R} = 0.76$. This is a harmonic mean, and it stays close to the smaller of the two.' },
      { say: 'Why not the plain mean? Call everything spam: recall is 1, precision 0.10. The plain mean gives 0.55. F1 gives 0.18, as this deserves.' },
      { say: 'Move the line. Where is F1 highest, and is this also where recall and precision are about equal?' },
    ],
    controls: [{ id: 't', label: 'the line', min: -2, max: 4.5, step: 0.05, value: 1.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), t = mix(mix(1.834, -2.9, at(5)), v.t, e), hit = Math.round(100 * (1 - Phi(t - 2.676))), fp = Math.round(900 * (1 - Phi(t))), P = hit + fp ? hit / (hit + fp) : 0, rc = hit / 100, F = P + rc ? (2 * P * rc) / (P + rc) : 0, X = to(-3.2, 5.6, 24, 384), Y = to(0, 0.42, 120, 24), good = (x) => bell(x, 0, 1), spam = (x) => 0.32 * bell(x, 2.676, 1); curve(g, X, Y, good, -3.2, 3.8, { c: 'blue', o: at(0) }); curve(g, X, Y, spam, -0.8, 5.6, { c: 'red', o: at(0) }); wash(g, X, Y, good, Math.max(t, -3.2), 3.8, { c: 'blue', o: Math.max(at(2), 0.3) }); wash(g, X, Y, spam, Math.max(t, -0.8), 5.6, { c: 'red', o: 0.9 * at(0) }); g.line([[24, 120], [384, 120]], { c: 'soft', w: 1.5 }); g.line([[X(t), 20], [X(t), 126]], { c: 'ink', w: 2.5 }); word(g, 'good', X(-1.4), 40, 'blue', 1, S13); word(g, 'spam', X(3.9), 72, 'red', 1, S13); tag(g, 'score', 384, 136, R); sheet(g, 24, 146, [70, 62, 62], 24, [['', 'spam', 'good'], ['accused', String(hit), String(fp)], ['let go', String(100 - hit), String(900 - fp)]], { size: 13, o: at(0), cell: (i, j) => ({ c: !i || !j ? 'soft' : j === 1 ? 'red' : 'blue' }) }); const T = (s, y, c, o) => word(g, s, 384, y, c, o, { ...R, size: 14 }); T(`recall ${fix(rc)}`, 158, 'red', at(1)); T(`specificity ${fix(1 - fp / 900, 3)}`, 180, 'blue', at(1)); T(`precision ${fix(P, 3)}`, 202, 'yellow', at(3)); word(g, `${fp} of ${hit + fp} accused are good`, 24, 240, 'blue', at(2), { ...L, ...S13 }); const o = at(4), B = to(0, 1, 60, 340); [[P, 'yellow', 'P'], [rc, 'red', 'R'], [F, 'green', 'F1']].forEach(([x, c, s], i) => { g.rect(60, 252 + 14 * i, Math.max(0.5, B(x) - 60), 11, { c, w: 0, fill: 0.9, o }); word(g, s, 50, 258 + 14 * i, c, o, { ...R, size: 12 }); }); word(g, `F1 = ${fix(F)}`, 384, 224, 'green', o, R); word(g, `plain mean ${fix((P + rc) / 2)}`, 384, 242, 'soft', at(5), { ...R, ...S13 });
    },
  },
  15.19: {
    title: 'Principal components: directions a matrix doesn’t turn',
    beats: [
      { say: 'Two measurements that go together. Their variances are 2 and 2, their covariance 1.6: $S = \\begin{pmatrix}2&1.6\\\\1.6&2\\end{pmatrix}$. In which direction is the cloud longest?' },
      { say: 'Pick a direction $v$ and drop all dots onto it. The variance along $v$ is $v^TSv$. Turn $v$ and watch it change.', move: 3 },
      { say: 'Now multiply $v$ by $S$. As a rule the arrow $Sv$ points another way. $S$ stretches it and turns it.' },
      { say: 'But two directions are only stretched: $S\\binom{1}{1} = \\binom{3.6}{3.6} = 3.6\\binom{1}{1}$. Such a $v$ is an eigenvector of $S$, and the factor 3.6 its eigenvalue.' },
      { say: 'The eigenvalue is the variance along that direction. 3.6 one way and 0.4 across it: the longest and the shortest direction. Together 4, as much as before.' },
      { say: 'So keep only the first. Each dot becomes one number, its score: how far along $v$ it lies from the mean. That keeps $\\frac{3.6}{4} = 90\\%$ of the variance.' },
      { say: 'Going back: mean plus score times $v$. That puts each dot on the line. What is lost is the short way across, with variance 0.4.' },
      { say: 'Turn $v$ yourself. When does $Sv$ point the same way as $v$?' },
    ],
    controls: [{ id: 'a', label: 'direction, degrees', min: 0, max: 180, step: 5, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), deg = e > 0 ? mix(45, v.a, e) : at(3) > 0 ? mix(100, 45, at(3)) : at(2) > 0 ? 100 : 100 * at(1), a = (deg * Math.PI) / 180, u = [Math.cos(a), Math.sin(a)], Su = [2 * u[0] + 1.6 * u[1], 1.6 * u[0] + 2 * u[1]], va = u[0] * Su[0] + u[1] * Su[1], X = to(-1, 9, 20, 290), Y = to(-2, 8, 282, 12), pt = (x, y) => [X(x), Y(y)], back = at(6) * (1 - e), on = Math.max(at(1) * (1 - at(2)), at(5), e); g.line([pt(4 - 5 * u[0], 3 - 5 * u[1]), pt(4 + 5 * u[0], 3 + 5 * u[1])], { c: 'yellow', w: 1.5, dash: true, o: at(1) }); CLOUD.forEach(([x, y], i) => { const s = (x - 4) * u[0] + (y - 3) * u[1], q = [4 + s * u[0], 3 + s * u[1]]; g.line([pt(x, y), pt(...q)], { c: 'faint', w: 1, o: on }); g.dot(pt(mix(x, q[0], back), mix(y, q[1], back)), { c: back > 0.5 ? 'green' : 'blue', r: 4, o: turn(at(0), i, 40) }); g.dot(pt(...q), { c: 'yellow', r: 2.6, o: on }); }); const w = at(2); g.arrow(pt(4, 3), pt(4 + Su[0], 3 + Su[1]), { c: 'pink', w: 4, o: w * (1 - at(5)) + e }); g.arrow(pt(4, 3), pt(4 + 1.3 * u[0], 3 + 1.3 * u[1]), { c: 'yellow', w: 4, o: at(1) }); if (at(4) > 0 && !e) g.arrow(pt(4, 3), pt(4 - Math.sqrt(0.4) * 0.7071 * 1.6, 3 + Math.sqrt(0.4) * 0.7071 * 1.6), { c: 'red', w: 4, o: at(4) }); const T = (s, y, c, o, z = {}) => word(g, s, 392, y, c, o, { ...R, ...S13, ...z }); T('variance', 36, 'yellow', at(1)); T('along v', 54, 'yellow', at(1)); T(fix(va), 76, 'yellow', at(1), { size: 17 }); T('Sv', 110, 'pink', w); const turnBy = Math.abs(Math.atan2(u[0] * Su[1] - u[1] * Su[0], va)) * (180 / Math.PI); T(turnBy < 1 ? 'same way' : `turned ${fix(turnBy, 0)}°`, 128, turnBy < 1 ? 'green' : 'pink', w); T('eigenvalues', 162, 'ink', at(4)); T('3.6', 182, 'yellow', at(4), { size: 16 }); T('0.4', 204, 'red', at(4), { size: 16 }); T(`kept ${pct(va / 4)}`, 240, 'green', at(5));
    },
  },
  16.7: {
    title: 'Total spread = within the groups + between them',
    beats: [
      { say: 'Heights of children in three classes. Every dot is a child. All together they have one variance. Where does it come from?' },
      { say: 'Two sources. Within a class children differ from their class mean. And the class means differ from each other.' },
      { say: 'Each distance from the overall mean splits in two: from the child to its class mean, and from there to the overall mean.' },
      { say: 'Square and average. The mixed term drops out, because within a class the distances cancel. So total variance = mean of the variances + variance of the means.', move: 3 },
      { say: 'In signs: $\\text{Var}(X) = E[\\text{Var}(X \\mid G)] + \\text{Var}(E[X \\mid G])$. You have met it before: in ANOVA, in $R^2$, and in clustered samples.' },
      { say: 'And it explains why a mixture is wider than each of its parts. Average only the three variances and you miss the gaps between the classes.' },
      { say: 'Set the gap between classes and the spread within. When does knowing the class tell you nearly everything?' },
    ],
    controls: [{ id: 'd', label: 'gap between class means', min: 0, max: 14, step: 1, value: 4 }, { id: 's', label: 'SD within a class', min: 1, max: 8, step: 0.5, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), z = normals(167, 60), d = mix(9, v.d, e), s = mix(4, v.s, e), X = to(110, 170, 30, 384), gs = range(0, 2).map((j) => { const w = z.slice(20 * j, 20 * j + 20), m = mean(w), k = Math.sqrt(mean(w.map((x) => (x - m) ** 2))); return w.map((x) => 140 + (j - 1) * d + (s * (x - m)) / k); }), ms = gs.map(mean), W = s * s, B = (2 * d * d) / 3, split = at(1); gs.forEach((xs, j) => { const y = 74 + 34 * (j - 1) * 1.1 * split + 14; xs.forEach((x, i) => g.dot([X(clamp(x, 110, 170)), y + (split < 0.5 ? 9 * ((i % 5) - 2) : 3 * ((i % 3) - 1))], { c: split > 0.4 ? COL[j] : 'blue', r: 4, o: turn(at(0), 20 * j + i, 60) })); g.line([[X(ms[j]), y - 14], [X(ms[j]), y + 14]], { c: 'ink', w: 3.5, o: split }); }); g.line([[X(140), 24], [X(140), 146]], { c: 'green', w: 2, dash: true, o: at(0) }); ruler(g, X, 152, [110, 120, 130, 140, 150, 160, 170]); tag(g, 'cm', 384, 180, R); const c = gs[2][gs[2].map((x, i) => [x, i]).sort((a, b) => b[0] - a[0])[2][1]], o = at(2) * (1 - at(3)); g.line([[X(c), 182], [X(ms[2]), 182]], { c: 'pink', w: 6, o }); g.line([[X(ms[2]), 194], [X(140), 194]], { c: 'yellow', w: 6, o }); word(g, 'pink: child to class    yellow: class to all', 200, 218, 'ink', o, S13); const q = at(3), S = to(0, Math.max(80, 1.05 * (W + B)), 30, 370); g.rect(30, 196, (S(W) - 30) * q, 24, { c: 'pink', w: 0, fill: 0.85, o: q }); g.rect(S(W), 196, (S(W + B) - S(W)) * q, 24, { c: 'yellow', w: 0, fill: 0.85, o: q }); word(g, `within ${fix(W, 1)}`, 30, 238, 'pink', q, { ...L, ...S13 }); word(g, `between ${fix(B, 1)}`, 200, 238, 'yellow', q, S13); word(g, `total ${fix(W + B, 1)}`, 370, 238, 'green', q, { ...R, ...S13 }); word(g, 'ANOVA, R², clusters: the same split', 200, 266, 'green', at(4) * (1 - at(5)), S13); word(g, 'the parts alone leave out the gaps', 200, 266, 'pink', at(5) * (1 - e), S13); word(g, `the class explains ${pct(B / (W + B))}`, 200, 266, 'green', e);
    },
  },
  16.8: {
    title: 'Waiting for the first success',
    beats: [
      { say: 'Roll a die until the first six. How long will it take? The first roll does it with chance $\\frac16$.' },
      { say: 'For the second roll to be the first six, one roll must fail and then one succeed: $\\frac56 \\times \\frac16$. For the third, two must fail. Each bar is $\\frac56$ of the one before.' },
      { say: 'In general $P(X = k) = (1 - p)^{k - 1}p$. That is the geometric distribution. The most likely wait is always 1, however rare the success.' },
      { say: 'The average wait is $\\frac1p = 6$ rolls. It makes sense: in 600 rolls there are about 100 sixes, so one in every 6.' },
      { say: 'But the waits vary widely. The SD is $\\frac{\\sqrt{1 - p}}{p} = 5.5$. The chance of still waiting after 12 rolls is $(\\frac56)^{12} = 11\\%$.' },
      { say: 'And the die forgets. After 12 rolls without a six you wait another 6 on average. Cut off the first bars and stretch the rest: it is the same picture again.' },
      { say: 'Set the chance and how long you have waited already. Does the rest of the wait depend on it?' },
    ],
    controls: [{ id: 'p', label: 'chance p', min: 0.05, max: 0.6, step: 0.05, value: 0.25 }, { id: 'w', label: 'rolls already in vain', min: 0, max: 15, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(1 / 6, v.p, e), w = e > 0 ? Math.round(v.w * e) : Math.round(12 * at(5)), X = to(0, 25, 34, 384), hi = p * 1.15, Y = to(0, hi, 180, 36), k0 = at(0) < 1 ? 1 : at(1) < 1 ? 1 + Math.floor(24 * at(1)) : 24, q = (1 - p) ** w; range(1, 24).forEach((k) => { if (k > k0) return; const h = p * (1 - p) ** (k - 1), gone = k <= w; g.rect(X(k) - 5, Y(h), 10, 180 - Y(h), { c: gone ? 'soft' : 'blue', w: 0, fill: gone ? 0.3 : 0.85, o: k === 1 ? at(0) : 1 }); if (!gone && w) g.rect(X(k) - 5, Y(h / q), 10, 180 - Y(h / q), { c: 'yellow', w: 2, fill: 0, o: at(5) }); }); g.line([[34, 180], [384, 180]], { c: 'soft', w: 1.5 }); [1, 5, 10, 15, 20].forEach((k) => tag(g, String(k), X(k), 194)); tag(g, 'roll of the first success', 384, 212, R); g.line([[X(Math.min(25, 1 / p)), 30], [X(Math.min(25, 1 / p)), 186]], { c: 'green', w: 2.5, o: at(3) }); word(g, `average ${fix(1 / p, 1 / p % 1 > 0.05 && 1 / p % 1 < 0.95 ? 1 : 0)}`, X(Math.min(17, 1 / p)) + 8, 36, 'green', at(3), L); word(g, `next bar = ${fix(1 - p)} × this bar`, 384, 70, 'blue', at(1) * (1 - at(5)), { ...R, ...S13 }); word(g, 'P(X = k) = (1 − p)ᵏ⁻¹ p', 384, 94, 'ink', at(2) * (1 - at(5)), { ...R, ...S13 }); word(g, `SD ${fix(Math.sqrt(1 - p) / p, 1)}`, 34, 238, 'pink', at(4), L); word(g, `more than 12: ${pct((1 - p) ** 12)}`, 384, 238, 'pink', at(4), R); word(g, `after ${w} in vain: ${fix(1 / p, 1)} more on average`, 200, 268, 'yellow', at(5));
    },
  },
  16.9: {
    title: 'What the Python calls really compute',
    beats: [
      { say: 'Five values: 2, 4, 4, 6, 9. Their mean is 5, and their squared distances add up to 28. Each call below makes something of these two numbers.' },
      { say: 'np.std(x) divides by $n$ and gives $\\sqrt{28/5} = 2.37$. For a sample you want np.std(x, ddof=1), which divides by $n - 1$: 2.65. pandas does that by itself.' },
      { say: 'stats.sem(x) is the standard error of the mean, $\\frac{s}{\\sqrt n} = 1.18$. It uses $n - 1$ already.' },
      { say: 'stats.t.interval(0.95, df=4, loc=5, scale=1.18) gives the interval. The trap: scale must be the standard error, not the SD.' },
      { say: 'stats.ttest_1samp(x, 3) tests the mean against 3: $t = \\frac{5 - 3}{1.18} = 1.69$, and a two-sided $p$ of 0.17.' },
      { say: 'For two groups write stats.ttest_ind(a, b, equal_var=False). Without the last part it assumes equal spreads. For pairs take stats.ttest_rel.' },
      { say: 'Set ddof and the value tested. Which numbers does each of them change?' },
    ],
    controls: [{ id: 'd', label: 'ddof', min: 0, max: 1, step: 1, value: 1 }, { id: 'm', label: 'mean tested', min: 0, max: 10, step: 0.5, value: 7 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), dd = e > 0.5 ? v.d : 1, m0 = mix(3, v.m, e), sd = Math.sqrt(28 / (5 - dd)), se = Math.sqrt(7 / 5), t = (5 - m0) / se, X = to(0, 10, 40, 370); ruler(g, X, 74, [0, 2, 4, 6, 8, 10]); const seen = {}; FIVE.forEach((x, i) => { seen[x] = (seen[x] ?? 0) + 1; g.dot([X(x), 66 - 12 * (seen[x] - 1)], { c: 'blue', r: 5.5, o: turn(at(0), i, 5) }); }); g.line([[X(5), 24], [X(5), 80]], { c: 'green', w: 2.5, o: at(0) }); word(g, 'mean 5', X(5) + 8, 22, 'green', at(0), { ...L, ...S13 }); const spread = at(1) * (1 - at(2)); g.line([[X(5 - sd * spread), 100], [X(5 + sd * spread), 100]], { c: 'pink', w: 5, o: spread }); const iv = at(3); g.line([[X(5 - 2.776 * se * iv), 100], [X(5 + 2.776 * se * iv), 100]], { c: 'yellow', w: 6, o: iv }); g.line([[X(5 - se * at(2)), 100], [X(5 + se * at(2)), 100]], { c: 'pink', w: 6, o: at(2) }); g.line([[X(m0), 30], [X(m0), 80]], { c: 'red', w: 2.5, dash: true, o: at(4) }); const rows = [[`np.std(x${dd ? ', ddof=1' : ''})`, fix(sd), 1, 'pink'], ['stats.sem(x)', fix(se), 2, 'pink'], ['stats.t.interval(0.95, 4, 5, sem)', `${fix(5 - 2.776 * se)} to ${fix(5 + 2.776 * se)}`, 3, 'yellow'], [`stats.ttest_1samp(x, ${fix(m0, m0 % 1 ? 1 : 0)})`, `p = ${fix(p4(t))}`, 4, 'red'], ['stats.ttest_ind(a, b, equal_var=False)', 'Welch', 5, 'green'], ['stats.ttest_rel(a, b)', 'pairs', 5, 'green']]; rows.forEach(([a, b, i, c], j) => { const y = 132 + 26 * j; g.text(a, [24, y], { size: 13, c: 'ink', align: 'left', o: at(i) }); word(g, b, 384, y, c, at(i), { ...R, ...S13 }); g.line([[24, y + 13], [384, y + 13]], { c: 'faint', w: 1, o: at(i) }); });
    },
  },
};
