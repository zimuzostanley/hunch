// Chapter 3: linear regression, end to end.
import { F, K, box, chart, clamp, code, during, film, left, mix, range, right, slide, step, sum, words } from './lib.js';
const L = {}, add = film(L); export default L;

const X = [1, 2.4, 4, 5.4], Y = [2.6, 2, 4.4, 4.2], mx = sum(X) / 4, my = sum(Y) / 4, best = sum(X.map((x, i) => (x - mx) * (Y[i] - my))) / sum(X.map((x) => (x - mx) ** 2));
add(3, 'The squares on the gaps', [
  'Four points and a line. The gaps are measured straight up or down, because we predict y from x.',
  'Draw a true square on each gap. Least squares means: make the total area as small as possible.',
  'The best line always passes through the centre of the points. So only its slope is left to find.',
  'Turn the line about that centre. The area falls, reaches a lowest value, and rises again.',
  'At the best slope the pulls of the points to either side balance. This balance is the normal equation.',
  'Turn the line yourself. Big gaps weigh more than their length, for area grows with the square.',
], [slide('w', 'slope', -0.6, 1.4, 0, 0.02)], (g, at, v, { hand }) => {
  const w = hand ? v.w : at(4) ? mix(1.2, best, at(4)) : at(3) ? mix(-0.4, 1.2, at(3)) : -0.4, f = (x) => my + w * (x - mx), area = sum(X.map((x, i) => (Y[i] - f(x)) ** 2)), S = 38;
  const P = (x, y) => [40 + x * S, 262 - y * S]; g.line([P(0, 0), P(0, 6), P(0, 0), P(8.5, 0)], { c: 'soft', w: 1.5 });
  X.forEach((x, i) => { const a = P(x, Y[i]), b = P(x, f(x)), d = Math.abs(a[1] - b[1]); g.rect(a[0], Math.min(a[1], b[1]), d * at(1), d, { c: 'red', fill: 0.25, w: 1.5, o: at(1) }); g.line([a, b], { c: 'red', w: 3, o: during(at(0), 0.6, 1) }); });
  g.line([P(0, f(0)), P(6.4, f(6.4))], { c: 'blue', w: 3, upto: during(at(0), 0.2, 0.8) }); X.forEach((x, i) => g.dot(P(x, Y[i]), { c: 'ink', o: during(at(0), 0, 0.3) })); g.dot(P(mx, my), { c: 'yellow', r: 7, o: at(2) }); words(g, 'centre', P(mx, my)[0], P(mx, my)[1] - 80, { c: 'yellow', o: hand ? 0 : at(2) * (1 - at(3)) }); g.line([[P(mx, 0)[0], P(mx, my)[1] - 70], [P(mx, 0)[0], P(mx, my)[1] - 10]], { c: 'yellow', w: 1, o: hand ? 0 : at(2) * (1 - at(3)) });
  words(g, `area ${F(area)}`, 385, 30, { c: 'red', size: 16, o: at(1), ...right }); words(g, `slope ${F(w)}`, 385, 54, { c: 'blue', o: at(2), ...right }); words(g, `least: ${F(sum(X.map((x, i) => (Y[i] - my - best * (x - mx)) ** 2)))}`, 385, 78, { c: 'soft', o: at(4), ...right });
});

// The bowl for the loss (w - 2)^2 + 0.5 (b - 1)^2 + 0.6 (w - 2)(b - 1), with minibatch noise fixed per step.
const dW = (w, b) => 2 * (w - 2) + 0.6 * (b - 1), dB = (w, b) => (b - 1) + 0.6 * (w - 2), JIT = [[0.7, -0.5], [-0.9, 0.4], [0.3, 0.8], [-0.4, -0.7], [0.8, 0.3], [-0.6, 0.5], [0.5, -0.8], [-0.3, 0.4], [0.6, 0.2], [-0.7, -0.4], [0.2, 0.6], [0.1, -0.5]];
const walk = (lr, jit) => { const p = [[-0.6, 3.4]]; for (const [a, b] of JIT) { const [w, c] = p.at(-1); p.push([clamp(w - lr * (dW(w, c) + jit * a), -9, 9), clamp(c - lr * (dB(w, c) + jit * b), -9, 9)]); } return p; };
const rings = (p, o) => [0.25, 1, 2.5, 5, 9].forEach((r, i) => p.line(range(61, (k) => { const t = (k / 60) * 2 * Math.PI, c = Math.cos(t), s = Math.sin(t), q = Math.sqrt(r / (c * c + 0.5 * s * s + 0.6 * c * s)); return [2 + q * c, 1 + q * s]; }), { c: 'blue', w: 1.5, o: o * (0.9 - i * 0.12) }));
add('3.1', 'One small batch at a time', [
  'Every point of this map is one choice of w and b. The rings join choices with equal loss; the middle is best.',
  'The gradient points straight uphill, across the rings. We step the other way.',
  'Its exact value needs every example. A few drawn at random give a rough arrow, right on average.',
  'So the path wobbles, but each step costs little, and a hundred rough steps beat one exact one.',
  'The learning rate sets the length of the steps. Too small and we crawl; too large and we leap across the valley.',
  'Change the rate. Past a certain value the path no longer comes home.',
], [slide('r', 'rate', 0.05, 1.1, 0.3, 0.05)], (g, at, v, { hand }) => {
  const rate = hand ? v.r : at(4) ? mix(0.3, 0.8, at(4)) : 0.3, clean = walk(rate, 0), rough = walk(rate, 1);
  chart(g, [30, 30, 330, 225], [-1.5, 5.1, -1.6, 3.9], (p) => { rings(p, at(0)); p.dot([2, 1], { c: 'green', o: at(0) });
    p.dot(clean[0], { c: 'yellow', r: 6, o: during(at(0), 0.5, 1) }); p.arrow(clean[0], clean[1], { c: 'yellow', upto: at(1) * (hand ? 0 : 1) }); if (!hand) JIT.slice(0, 6).forEach(([a, b], i) => { const [w, c] = clean[0]; p.arrow(clean[0], [w - 0.3 * (dW(w, c) + 2 * a), c - 0.3 * (dB(w, c) + 2 * b)], { c: 'red', w: 1.5, upto: during(at(2), i / 9, i / 9 + 0.4), o: 1 - at(3) }); });
    p.line(rough, { c: 'red', w: 2.5, upto: at(3) }); rough.forEach((q, i) => p.dot(q, { c: 'red', r: 3.5, o: at(3) * 12 >= i ? 1 : 0 }));
  }, { xname: 'w', yname: 'b', zero: false }); words(g, `rate ${F(rate)}`, 384, 16, { c: 'red', o: at(3), ...right });
});

const bell = (x, m) => Math.exp(-((x - m) ** 2) / 2), tent = (x, m) => Math.exp(-Math.abs(x - m));
add('3.2', 'Where the square comes from', [
  'The model says: the target should be near here, give or take some noise. The curve shows how likely each value is.',
  'The true target is the white line. Where it cuts the curve we read how likely it was.',
  'Move the prediction towards the target and the likelihood grows. The best model makes the data most likely.',
  'Take minus the logarithm of that height. The bell turns into a parabola: squared error.',
  'If the noise has longer tails, the curve is a tent, and its logarithm a V: absolute error. It forgives a wild point.',
  'Slide the prediction. Below, compare what a distant miss costs under each of the two.',
], [slide('m', 'prediction', -3.5, 3.5, -2, 0.1)], (g, at, v, { hand }) => {
  const m = hand ? v.m : at(3) ? mix(0.5, -2, at(3)) : at(2) ? mix(-2, 0.5, at(2)) : -2, y = 1, t = at(4);
  chart(g, [30, 30, 340, 95], [-4, 4, 0, 1.15], (p) => { p.plot((x) => bell(x, m), -4, 4, { c: 'blue', upto: at(0) }); p.plot((x) => tent(x, m), -4, 4, { c: 'pink', w: 2, o: t }); p.line([[y, 0], [y, 1.15]], { c: 'ink', w: 1.5, o: at(1) }); p.dot([y, bell(y, m)], { c: 'blue', o: at(1) }); p.dot([y, tent(y, m)], { c: 'pink', o: t }); }, { yname: 'relative likelihood (peak 1)' });
  chart(g, [30, 165, 340, 95], [-4, 4, 0, 7], (p) => { p.plot((q) => (q - y) ** 2 / 2, -4, 4, { c: 'blue', upto: at(3) }); p.plot((q) => Math.abs(q - y), -4, 4, { c: 'pink', upto: t }); p.dot([m, (m - y) ** 2 / 2], { c: 'blue', r: 6, o: at(3) }); p.dot([m, Math.abs(m - y)], { c: 'pink', r: 6, o: t }); }, { o: at(3), xname: 'prediction', yname: 'minus the logarithm' });
  words(g, `relative likelihood ${F(bell(y, m))}`, 372, 16, { c: 'blue', o: at(1), ...right }); words(g, `${F((m - y) ** 2 / 2)}`, 300, 151, { c: 'blue', o: at(3) }); words(g, `${F(Math.abs(m - y))}`, 350, 151, { c: 'pink', o: t }); words(g, 'target', 262, 140, { o: at(1) });
});

add('3.3', 'Dealing out the data', [
  'Twenty examples, like a deck of cards. One pass through all of them is an epoch.',
  'First the deck is shuffled. In the order of the file, whole batches could hold only one kind.',
  'Then it is dealt in batches of six. After each batch the weights move once.',
  'Twenty is not a multiple of six: the last batch holds only two. Drop it, or weigh its average by two when you add up.',
  'Three full batches and a short one make four updates an epoch. In ten epochs, forty.',
  'Change the batch size. Large batches mean few updates, small ones mean many rough ones.',
], [slide('b', 'batch', 1, 20, 6)], (g, at, v, { hand }) => {
  const B = hand ? v.b : 6, n = 20, mixUp = range(n, (i) => (i * 7 + 3) % n), k = Math.ceil(n / B), t = hand ? 1 : at(2), row = Math.min(26, 190 / k), w = Math.min(28, 300 / B);
  range(n, (c) => { const s = mix(c, mixUp[c], at(1)), from = [28 + s * 17, 60], i = mixUp[c], bt = Math.floor(i / B), to = [70 + (i % B) * w, 50 + bt * row], q = during(t, bt / (k + 1), (bt + 1) / (k + 1)), p = mix(from, to, q), short = bt === k - 1 && n % B; g.rect(p[0], p[1], mix(14, w - 4, q), mix(30, row - 5, q), { c: c < 10 ? 'blue' : 'pink', fill: 0.55, w: 1.5, o: during(at(0), c / 30, c / 30 + 0.3) * (short && at(3) && !hand ? mix(1, 0.55, at(3)) : 1) }); });
  if (t > 0) range(k, (i) => words(g, k > 12 ? '' : `${i + 1}`, 48, 50 + i * row + row / 2 - 2, { o: during(t, i / (k + 1), (i + 1) / (k + 1)) })); if (!hand) g.line([[62, 50 + 3 * row - 4], [62, 50 + 4 * row - 4]], { c: 'yellow', w: 4, upto: at(3) });
  words(g, hand ? `${k} update${k > 1 ? 's' : ''} an epoch, the last on ${n % B || B}` : at(4) ? `${step(4, 40, at(4))} updates` : 'the last batch holds 2', 200, 266, { c: 'yellow', size: 15, o: hand ? 1 : at(3) });
});

const tr = (e, c) => 0.12 + 2.2 * Math.exp(-0.16 * e * (0.5 + c / 6)) + 0.9 * Math.exp(-c / 2.2) - 0.1 * Math.min(1, (c * e) / 160), va = (e, c) => tr(e, c) + 0.08 + 0.00018 * c ** 2.5 * Math.max(0, e - 2);
add('3.4', 'Reading the two curves', [
  'After each epoch, note two losses: on the training data, and on data held back.',
  'Healthy training: both fall together and stay close.',
  'Too weak a model: both level off early, and high. This is underfitting. More data will not help; a richer model might.',
  'Too free a model: the training loss goes on falling while the other turns up. It is learning single examples by heart.',
  'Keep the weights from the lowest point of the upper curve, and stop once it has not improved for a few epochs.',
  'Change how free the model is, and watch the lowest point move to the left.',
], [slide('c', 'freedom', 1, 12, 5)], (g, at, v, { hand }) => {
  const c = hand ? v.c : at(3) ? mix(1, 11, at(3)) : at(2) ? mix(3, 1, at(2)) : 3, es = range(41, (i) => i), low = es.reduce((a, e) => (va(e, c) < va(a, c) ? e : a), 0), up = hand ? 1 : at(0) * 0.35;
  chart(g, [34, 40, 330, 205], [0, 40, 0, 3], (p) => { p.line(es.map((e) => [e, tr(e, c)]), { c: 'blue', w: 3, upto: mix(up * 1, 1, at(1)) }); p.line(es.map((e) => [e, va(e, c)]), { c: 'yellow', w: 3, upto: mix(up * 1, 1, at(1)) }); if (at(4)) { p.line([[low, 0], [low, 3]], { c: 'green', w: 1.5, dash: true, upto: at(4) }); p.dot([low, va(low, c)], { c: 'green', r: 6, o: at(4) }); } p.line([[38, tr(38, c)], [38, va(38, c)]], { c: 'red', w: 3, o: at(3) }); }, { xname: 'epoch', yname: 'loss' });
  words(g, 'training', 250, 26, { c: 'blue', o: at(0) }); words(g, 'held back', 330, 26, { c: 'yellow', o: at(0) }); words(g, `best after ${low} epochs`, 200, 284, { c: 'green', o: at(4) }); words(g, `gap ${F(va(38, c) - tr(38, c))}`, 150, 26, { c: 'red', o: at(3) });
});

const SC = [0.31, 0.24, 0.36, 0.27, 0.32, 0.22, 0.34, 0.29, 0.26, 0.33];
add('3.5', 'Folds that take turns', [
  'With few rows, one held-back part is a matter of luck. Cut the rows into five equal folds instead.',
  'Train on four, check on the fifth. That gives one error.',
  'Then another fold sits out. After five rounds each row has been used for checking exactly once.',
  'The five errors differ, though the settings were the same. That spread is luck, and their average is steadier.',
  'Whatever is learnt from data, even a mean for scaling, must be learnt again inside each round, on its training part.',
  'Change the number of folds. More folds: more rows to train on, and more runs to pay for.',
], [slide('k', 'folds', 2, 10, 5)], (g, at, v, { hand }) => {
  const k = hand ? v.k : 5, w = 260 / k, h = Math.min(30, 200 / k), n = hand ? k : Math.max(at(1) > 0 ? 1 : 0, at(2) > 0 ? 1 + 4 * at(2) : 0);
  range(k, (i) => { const o = i === 0 ? during(at(0), 0, 1) : hand ? 1 : clamp(n - i); range(k, (j) => { const out = i === j && (hand || at(1) > 0.3); g.rect(30 + j * w * mix(0.9, 1, at(0)), 40 + i * h, w - 3, h - 5, { c: out ? 'yellow' : !hand && at(4) > (i + 1) / 7 ? 'green' : 'blue', fill: out ? 0.7 : 0.3, w: 1.5, o }); }); words(g, F(SC[i]), 325, 40 + i * h + h / 2 - 2, { c: 'yellow', o: o * (hand ? 1 : at(1)) }); });
  const m = sum(SC.slice(0, k)) / k; words(g, 'error', 325, 22, { o: at(1) }); words(g, `mean ${F(m, 3)}`, 325, 262, { c: 'ink', o: at(3), size: 14 }); g.line([[300, 247], [350, 247]], { c: 'soft', o: at(3) }); words(g, `${k} runs, each on ${F(100 * (1 - 1 / k), 0)}% of the rows`, 150, 262, { o: hand ? 1 : at(3) });
});

// Data loss: 0.5 (w1 - 3)^2 + 2 (w2 - 2)^2; ridge along the way, and the diamond for the absolute penalty.
const ridge = (l) => [3 / (1 + l), 8 / (4 + l)], lasso = (l) => [Math.max(0, 3 - l), Math.max(0, 2 - l / 4)];
add('3.6', 'Weights on a lead', [
  'Two weights, and rings of equal loss on the data. Left alone, training ends in the middle.',
  'Now charge for size: add half of $\\lambda$ times the squared length. Those rings are circles about zero.',
  'The sum of the two is least where a data ring touches a circle. The weights settle on the way back towards zero.',
  'The direction the data care little about gives way first. In each step, every weight shrinks by the same factor: weight decay.',
  'Charge the absolute values instead, and the circles become diamonds. Their corners lie on the axes, so weights can land on exactly 0.',
  'Raise $\\lambda$. The first weight shrinks fast, the second only slowly, because the data hold on to it.',
], [slide('l', '$\\lambda$', 0, 8, 1, 0.1)], (g, at, v, { hand }) => {
  const l = hand ? v.l : at(4) ? 3.5 : at(3) ? mix(1, 5, at(3)) : at(2) ? mix(0, 1, at(2)) : 0, w = !hand && at(4) ? mix(ridge(5), lasso(3.5), at(4)) : ridge(l), r = Math.hypot(...w), d = w[0] + w[1], S = 56, P = (a, b) => [50 + a * S, 250 - b * S];
  g.arrow(P(-0.4, 0), P(5.3, 0), { c: 'soft', w: 1.5 }); g.arrow(P(0, -0.4), P(0, 3.6), { c: 'soft', w: 1.5 }); words(g, 'first weight', 340, 263, { size: 12 }); words(g, 'second', 80, 32, { size: 12 });
  [0.3, 0.9, 1.6].forEach((q, i) => g.line(range(61, (k) => { const t = (k * Math.PI) / 30; return P(3 + q * 1.35 * Math.cos(t), 2 + q * 0.68 * Math.sin(t)); }), { c: 'blue', w: 1.5, o: during(at(0), i / 4, i / 4 + 0.5) * 0.8 })); g.dot(P(3, 2), { c: 'blue', o: at(0) });
  /* the data ring through the current weights: 0.5 a^2 = 2 b^2 = the data loss there */ const A = Math.sqrt((w[0] - 3) ** 2 + 4 * (w[1] - 2) ** 2); if (A > 0.02) g.line(range(121, (k) => { const t = (k * Math.PI) / 60; return P(3 + A * Math.cos(t), 2 + (A / 2) * Math.sin(t)); }).filter((p) => p[0] < 396), { c: 'blue', w: 2.5, o: at(2) });
  const di = hand ? 0 : at(4); g.circle(P(0, 0), r * S, { c: 'yellow', w: 2, o: at(1) * (1 - di), from: 0, to: 360 * at(1) }); if (di) g.line([P(d, 0), P(0, d), P(-0.4, d - 0.4)], { c: 'pink', w: 2, o: di }); if (di) g.line([P(d, 0), P(d - 0.4, -0.4)], { c: 'pink', w: 2, o: di });
  g.line(range(40, (i) => P(...ridge((i * i) / 100))), { c: 'yellow', w: 1.5, dash: true, o: at(3) * (1 - di) }); g.dot(P(...w), { c: 'red', r: 7, o: at(2) }); words(g, `weights ${F(w[0])} and ${F(w[1])}`, 385, 284, { c: 'red', o: at(2), ...right }); words(g, `strength ${F(l, 1)}`, 385, 16, { c: 'yellow', o: at(2), ...right });
});
void K; void box; void code;
