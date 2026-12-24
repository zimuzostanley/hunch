// Chapter 4: softmax and cross-entropy.
import { F, N, bars, box, chart, clamp, during, film, left, mix, range, right, slide, softmax, step, sum, words } from './lib.js';
const L = {}, add = film(L); export default L;

const O = [1, 2, 0.2], NAME = ['cat', 'dog', 'owl'], P0 = softmax(O);
add(4, 'From scores to probabilities', [
  'A classifier gives each class a score. Scores may be any size, even negative, and they do not add up to anything.',
  'Exponentiate them. Every bar is now positive, and a lead of 1 in score has become a factor of 2.72.',
  'Divide by the total. The bars add up to 1: these are the softmax probabilities.',
  'Add the same amount to every score. All exponentials grow by one factor, and the division takes it out again. Nothing changes.',
  'So only differences count: the odds between two classes depend on the lead of one score over the other.',
  'Move the score of the dog. All three probabilities react, though only one score moved.',
], [slide('o', 'score of dog', -1, 5, 2, 0.1)], (g, at, v, { hand }) => {
  const o = [O[0], hand ? v.o : O[1], O[2]], lift = hand ? 0 : at(3) * (1 - during(at(4), 0, 0.5)), s = o.map((x) => x + lift), e = s.map(Math.exp), p = softmax(o), t = at(1), u = at(2), top = hand ? Math.max(...e) : 7.39 * Math.exp(lift);
  bars(g, s, 40, 160, { scale: 16, w: 30, gap: 14, d: 1, o: at(0), names: hand || s.every((x) => x > 0) ? NAME : undefined, each: (i) => ({ c: ['blue', 'yellow', 'pink'][i], o: during(at(0), i / 5, i / 5 + 0.5) }) });
  bars(g, e.map((x) => (x * t) / top), 175, 160, { scale: 100, w: 24, gap: 12, value: false, each: (i) => ({ c: ['blue', 'yellow', 'pink'][i], o: t }) }); e.forEach((x, i) => words(g, F(x, 1), 187 + i * 36, 172, { o: t, size: 12, c: 'ink' }));
  let y = 220; void y; let x = 285; void x; bars(g, p, 290, 160, { scale: 110 * u, w: 24, gap: 12, value: false, each: (i) => ({ c: ['blue', 'yellow', 'pink'][i], o: u }) }); p.forEach((q, i) => words(g, F(q), 302 + i * 36, 172, { o: u, size: 12, c: 'ink' }));
  words(g, 'scores', 100, 203, { o: at(0) }); words(g, 'exponentials', 222, 203, { o: t }); words(g, 'shares', 338, 203, { o: u });
  let run = 40; p.forEach((q, i) => { g.rect(run, 220, q * 320 * u, 22, { c: ['blue', 'yellow', 'pink'][i], fill: 0.7, w: 0, o: u }); run += q * 320 * u; });
  words(g, `dog to cat: ${F(p[1] / p[0], 2)} to 1, from a lead of ${F(o[1] - o[0], 1)}`, 200, 262, { c: 'yellow', o: hand ? 1 : at(4) }); words(g, `${F(lift, 1)} added to each`, 200, 262, { c: 'ink', o: hand ? 0 : at(3) * (1 - during(at(4), 0, 0.3)) * (at(4) > 0 ? 0 : 1) });
});

const go = (n, lr = 0.5) => { let o = [1.6, 0.4, 0.8]; for (let i = 0; i < n; i++) { const p = softmax(o); o = o.map((x, j) => x - lr * (p[j] - (j === 1))); } return o; };
add('4.1', 'Predicted minus true', [
  'The model believes in the cat. The picture shows a dog.',
  'The loss is minus the logarithm of the share given to the truth. A small share, a large loss.',
  'How does the loss react to each score? The answer is as simple as can be: the share predicted, minus the share wanted.',
  'Each wrong class is pushed down by exactly what it was given. The true class is pushed up by what it lacks. The pushes add up to zero.',
  'Step after step the shares move over to the dog. As the error shrinks, so do the pushes.',
  'Slide through the steps. The loss falls fast at first, then ever more slowly.',
], [slide('n', 'steps', 0, 30, 3)], (g, at, v, { hand }) => {
  const n = hand ? v.n : at(4) * 12, a = softmax(go(Math.floor(n))), b = softmax(go(Math.floor(n) + 1)), p = mix(a, b, n % 1), y0 = 215;
  p.forEach((q, i) => { const x = 60 + i * 85, d = q - (i === 1), c = ['blue', 'yellow', 'pink'][i]; g.rect(x, y0 - 165 * q * during(at(0), 0, 0.8), 46, 165 * q * during(at(0), 0, 0.8), { c, fill: 0.7, w: 0 }); g.rect(x, y0 - 165 * (i === 1), 46, 165 * (i === 1), { c: 'green', fill: 0, w: 2, o: i === 1 ? during(at(0), 0.5, 1) : 0 }); words(g, `${NAME[i]} ${F(q)}`, x + 23, y0 + 16, { c: 'ink' });
    words(g, `${d < 0 ? '−' : '+'}${F(Math.abs(d))}`, x + 23, y0 + 38, { c: 'red', size: 14, o: at(2) }); const tip = y0 - 165 * q; if (Math.abs(d) > 0.02) g.arrow([x + 60, i === 1 ? tip : tip], [x + 60, i === 1 ? tip - 150 * Math.abs(d) : Math.min(y0, tip + 150 * d)], { c: i === 1 ? 'green' : 'red', upto: at(3) }); });
  words(g, `loss ${F(-Math.log(p[1]))}`, 384, 40, { c: 'red', size: 16, o: at(1), ...right }); g.rect(372, 60, 12, 80 * -Math.log(p[1]) * at(1), { c: 'red', fill: 0.7, w: 0, o: at(1) }); words(g, 'slope of the loss in each score', 185, 275, { c: 'red', o: at(2) }); words(g, `step ${Math.floor(n)}`, 40, 20, { o: at(4), ...left });
});

const H = (p, q) => -(p * Math.log2(q) + (1 - p) * Math.log2(1 - q));
add('4.2', 'Surprise, measured in bits', [
  'Rain has probability 1/8. Hearing that it rains is worth three yes or no questions: 3 bits. Rarer news tells more.',
  'The average surprise of a source is its entropy. For rain on 1 day in 8, it is 0.54 bits a day.',
  'A model that believes in another chance q pays more on average. This cost, against q, is the cross-entropy.',
  'The curve is lowest where the belief is right, and there it equals the entropy. No model gets below that floor.',
  'The part above the floor is the divergence. It is what training can remove; the floor belongs to the data.',
  'Move the belief away from the truth. Being sure of the wrong thing costs without limit.',
], [slide('q', 'belief', 0.01, 0.97, 0.4, 0.01)], (g, at, v, { hand }) => {
  const p = 1 / 8, h = H(p, p), q = hand ? v.q : at(4) ? mix(p, 0.6, at(4)) : at(3) ? mix(0.9, p, at(3)) : mix(0.02, 0.9, at(2)), up = hand || at(3) ? 0.98 : Math.max(0.011, q), f0 = 1 - at(1);
  range(3, (i) => box(g, '', 40 + i * 42, 45, 34, 24, { c: 'blue', o: during(at(0), i / 4, i / 4 + 0.3) * f0, fill: 0.5 })); words(g, 'rain: 3 bits', 100, 90, { c: 'blue', o: at(0) * f0 }); g.rect(220, 45, 34 * 0.193, 24, { c: 'yellow', fill: 0.5, o: at(0) * f0 }); words(g, 'dry: 0.19 bits', 250, 90, { c: 'yellow', o: at(0) * f0 }); chart(g, [40, 40, 320, 205], [0, 1, 0, 4.7], (g2) => { g2.line([[0, h], [1, h]], { c: 'green', w: 2, dash: true, upto: at(1) }); g2.plot((x) => H(p, clamp(x, 0.003, 0.997)), 0.004, up, { c: 'red', o: at(2) ? 1 : 0 }); if (at(4) || hand) g2.line([[q, h], [q, H(p, q)]], { c: 'yellow', w: 4, o: at(4) }); g2.dot([q, H(p, q)], { c: 'red', r: 6, o: at(2) }); g2.dot([p, h], { c: 'green', r: 5, o: at(3) }); }, { o: at(1), xname: 'believed chance of rain', yname: 'bits a day' });
  words(g, `entropy ${F(h)}`, 310, 235, { c: 'green', o: at(1) }); words(g, `cost ${F(H(p, q))}`, 250, 24, { c: 'red', o: at(2) }); words(g, `waste ${F(H(p, q) - h)}`, 340, 24, { c: 'yellow', o: at(4) });
});

const TT = [2, 1, 0, -1], NM = ['the', 'a', 'my', 'zinc'];
add('4.3', 'Heat, cold and overflow', [
  'Scores for four possible next words, and their probabilities.',
  'Divide the scores by a temperature first. Below 1, leads grow: the best word takes nearly everything.',
  'Above 1, leads shrink, and the shares draw level. The order never changes.',
  'A danger: exponentials get huge. In single precision a score above about 88 already goes past the largest number.',
  'The cure: take the largest score away from all of them first. No exponent is then above 0, and the shares are the same.',
  'Move the temperature. Read the odds of the first word against the second.',
], [slide('t', 'temperature', 0.2, 5, 1, 0.1)], (g, at, v, { hand }) => {
  const T = hand ? v.t : at(3) ? mix(4, 1, at(3)) : at(2) ? mix(0.4, 4, at(2)) : mix(1, 0.4, at(1)), p = softmax(TT.map((x) => x / T)), off = hand ? 0 : at(3), sub = hand ? 0 : at(4);
  bars(g, p.map((x) => x * at(0)), 50, 190, { scale: 140, w: 50, gap: 26, names: NM, each: (i) => ({ c: i ? 'blue' : 'yellow' }), value: at(0) > 0.9 });
  words(g, `temperature ${F(T, 1)}`, 384, 22, { c: 'red', size: 15, o: at(1), ...right }); words(g, `odds of the first two: ${F(p[0] / p[1], p[0] / p[1] > 20 ? 0 : 2)}`, 200, 235, { c: 'yellow', o: hand ? 1 : (at(1)) * (1 - off) });
  TT.forEach((x, i) => { const s = mix(x + 100, x - 2, sub); box(g, N(s, 0), 50 + i * 76, 222, 50, 26, { c: s > 88 ? 'red' : 'green', o: off }); }); words(g, sub > 0.5 ? 'largest taken away: 0 or less' : 'the same scores, all 100 higher: too large', 200, 268, { c: sub > 0.5 ? 'green' : 'red', o: off });
});

const bell = (x, m) => Math.exp(-((x - m) ** 2) / 2), erf = (x) => { const t = 1 / (1 + 0.2316419 * Math.abs(x)), d = 0.39894228 * Math.exp((-x * x) / 2), p = d * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x > 0 ? 1 - p : p; };
add('4.4', 'A score is not yet a decision', [
  'Two groups, healthy and ill, and a model score for each person. The groups overlap, so no cut is perfect.',
  'Everyone to the right of the cut gets treated. The red part is ill people we miss.',
  'The yellow part is healthy people treated for nothing. Moving the cut trades one mistake for the other.',
  'Where to cut depends on what each mistake costs. With as many ill as healthy, and a miss nine times as dear, the cheapest cut lies far to the left.',
  'The measured rate is itself uncertain. From 100 cases, 90 right means 90%, give or take 3; from 10,000, give or take 0.3.',
  'Move the cut and find the lowest cost, with misses nine times as dear.',
], [slide('c', 'cut', -2, 4.5, 1.2, 0.1)], (g, at, v, { hand }) => {
  const cost = (c) => 0.9 * erf(c - 2.5) + 0.1 * (1 - erf(c)), c = hand ? v.c : at(3) ? mix(2.2, 0.37, at(3)) : at(2) ? mix(1.2, 2.2, at(2)) : mix(4.5, 1.2, at(1)), miss = erf(c - 2.5), al = 1 - erf(c);
  chart(g, [25, 35, 350, 130], [-3.2, 5.7, 0, 1.12], (p) => { p.area((x) => bell(x, 2.5), -3.2, c, { c: 'red', fill: 0.6, w: 0, o: at(1) }); p.area((x) => bell(x, 0), c, 5.7, { c: 'yellow', fill: 0.45, w: 0, o: at(2) }); p.plot((x) => bell(x, 0), -3.2, 5.7, { c: 'blue', upto: at(0) }); p.plot((x) => bell(x, 2.5), -3.2, 5.7, { c: 'pink', upto: at(0) }); p.line([[c, 0], [c, 1.12]], { c: 'ink', w: 2, o: at(1) }); });
  words(g, 'healthy', 151, 20, { c: 'blue', o: at(0) }); words(g, 'ill', 249, 20, { c: 'pink', o: at(0) }); words(g, `misses ${F(100 * miss, 0)}% of the ill`, 25, 190, { c: 'red', o: at(1), ...left }); words(g, `treats ${F(100 * al, 0)}% of the healthy`, 375, 190, { c: 'yellow', o: at(2), ...right });
  words(g, 'cost', 25, 218, { o: at(3), ...left }); g.rect(65, 209, 700 * cost(c) * at(3) * 0.45, 18, { c: 'green', fill: 0.7, w: 0, o: at(3) }); words(g, F(cost(c), 3), 72 + 315 * cost(c), 218, { c: 'ink', o: at(3), ...left });
  const e = hand ? 0 : at(4); [[100, 3], [10000, 0.3]].forEach(([n, s], i) => { const y = 248 + i * 24; words(g, i ? 'from 10,000 cases' : 'from 100 cases', 25, y, { o: e, size: 12, ...left }); g.line([[250 - s * 25 * at(4), y], [250 + s * 25 * at(4), y]], { c: 'blue', w: 4, o: e }); g.dot([250, y], { c: 'ink', o: e }); }); words(g, '90%', 250, 290, { o: e, size: 12, dy: -3 });
});

const T3 = [[90, 190], [200, 70], [300, 180]];
const lineFor = (m) => { const y = range(3, (i) => (m >> i) & 1), s = sum(y); if (s === 0 || s === 3) return [20, 240, 380, 246]; const lone = y.findIndex((x) => x === (s === 1 ? 1 : 0)), o = T3.filter((_, i) => i !== lone), a = mix(T3[lone], o[0], 0.45), b = mix(T3[lone], o[1], 0.45), d = [b[0] - a[0], b[1] - a[1]]; return [a[0] - 0.55 * d[0], a[1] - 0.55 * d[1], b[0] + 0.55 * d[0], b[1] + 0.55 * d[1]]; };
add('4.5', 'What a family of lines can say', [
  'Three points, and every way of colouring them yellow or blue: eight in all.',
  'For each colouring there is a straight line with the yellow points on one side. Lines can say anything about three such points.',
  'Now four points. Colour opposite corners alike. Whatever line we try, some point is on the wrong side.',
  'Or one point lies inside the triangle of the other three. Colour it alone: every line that has it on one side takes a corner along.',
  'Any four points hold one of these two patterns, so lines have a limit of three. The largest number of points a family can colour in every way is its VC dimension.',
  'If a family can colour the training points in every way, a perfect fit proves little. Any labels would have been fitted.',
  'Step through the eight colourings and check the line each time.',
], [slide('m', 'colouring', 0, 7, 3, 1, (i) => String(i + 1))], (g, at, v, { hand }) => {
  const m = hand ? v.m : at(5) ? step(0, 7, at(5)) : at(1) ? step(1, 6, at(1)) : step(0, 7, at(0)), four = hand ? 0 : at(2) * (1 - during(at(5), 0, 0.3)), l = lineFor(m);
  T3.forEach((p, i) => g.dot(p, { c: (m >> i) & 1 ? 'yellow' : 'blue', r: 11, o: 1 - four })); T3.forEach((p, i) => words(g, (m >> i) & 1 ? 'y' : 'b', p[0], p[1] + 24, { o: 1 - four })); if (at(1)) g.line([[l[0], l[1]], [l[2], l[3]]], { c: 'green', w: 3, o: 1 - four }); words(g, `colouring ${m + 1} of 8`, 200, 270, { c: 'ink', o: 1 - four });
  if (four) { const both = at(4), k = 1 - 0.4 * both, turn = (cx, t, off, o) => { const a = t * Math.PI * 1.35 + 0.4, d = [Math.cos(a) * 130 * k, Math.sin(a) * 130 * k], s = [-Math.sin(a) * off * k, Math.cos(a) * off * k]; g.line([[cx - d[0] + s[0], 140 - d[1] + s[1]], [cx + d[0] + s[0], 140 + d[1] + s[1]]], { c: 'red', w: 3, o }); };
    /* opposite corners alike, then the inner point alone, then the two side by side */
    const so = four * (at(4) ? during(at(4), 0.4, 0.9) : 1 - during(at(3), 0, 0.2)), sx = at(4) ? 105 : 200, dg = during(at(2), 0.7, 1), Q = [[-70, -60], [70, -60], [70, 60], [-70, 60]].map(([x, y]) => [sx + x * k, 140 + y * k]);
    if (so > 0) { g.line([Q[0], Q[2]], { c: 'yellow', dash: true, w: 1.5, o: so * dg }); g.line([Q[1], Q[3]], { c: 'blue', dash: true, w: 1.5, o: so * dg }); Q.forEach((q, i) => { g.dot(q, { c: i % 2 ? 'blue' : 'yellow', r: 11, o: so }); words(g, i % 2 ? 'b' : 'y', q[0] + (q[0] > sx ? 22 : -22), q[1], { o: so }); }); turn(sx, at(2), 0, so * (1 - both)); }
    const io = four * during(at(3), 0.15, 0.4), ix = mix(200, 295, during(at(4), 0, 0.4)), I = [[0, -95], [100, 70], [-100, 70], [0, 5]].map(([x, y]) => [ix + x * k, 140 + y * k]);
    if (io > 0) { g.line([I[0], I[1], I[2], I[0]], { c: 'blue', dash: true, w: 1.5, o: io }); I.forEach((q, i) => { g.dot(q, { c: i === 3 ? 'yellow' : 'blue', r: 11, o: io }); words(g, i === 3 ? 'y' : 'b', q[0], q[1] + 22, { o: io }); }); turn(ix, during(at(3), 0.2, 1), -14, io * (1 - both)); }
    words(g, at(4) ? 'neither can be parted by a line' : at(3) ? 'the inner point never stands alone' : dg ? 'the two diagonals cross: no line can part them' : 'no line works', 200, 285, { c: 'red', o: four }); }
});

add('4.6', 'When the world moves', [
  'The blue curve shows which inputs the model met in training, the pink one what it meets in use.',
  'The model errs more on some inputs than on others: the red line. What we care about is the average error under the pink curve.',
  'Suppose the right answer for each input is still the same. Then a training example stands for more if inputs like it have become common.',
  'Its weight is the height of pink over the height of blue. Weighted like this, old data speaks for the new world.',
  'Where training had almost nothing, a few examples carry huge weights. And if the answers themselves have changed, no weight will help.',
  'Move the pink curve away. Watch the two averages part, and the largest weight grow.',
], [slide('m', 'shift', 0, 3, 1.2, 0.1)], (g, at, v, { hand }) => {
  const m = hand ? v.m : at(4) ? mix(1.2, 2.4, at(4)) : 1.2, err = (x) => 0.12 + 0.05 * (x + 3), avg = (c) => sum(range(120, (i) => { const x = -6 + i * 0.1 + (c ? c : 0); return bell(x, c) * err(clamp(x, -3, 9)); })) / sum(range(120, (i) => bell(-6 + i * 0.1 + c, c)));
  chart(g, [25, 35, 350, 190], [-3.4, 5.6, 0, 1.15], (p) => { p.plot((x) => bell(x, 0), -3.4, 5.6, { c: 'blue', upto: during(at(0), 0, 0.6) }); p.plot((x) => bell(x, m), -3.4, 5.6, { c: 'pink', upto: during(at(0), 0.4, 1) }); p.plot(err, -3.4, 5.6, { c: 'red', w: 2, upto: at(1) });
    range(6, (i) => { const x = i - 2, r = Math.max(1, 1.9 * Math.exp((m * x - (m * m) / 2) / 2)); p.line([[x, 0], [x, bell(x, 0)]], { c: 'blue', w: 2, o: at(2) }); p.dot([x, ((r + 1) * 1.15) / 190], { c: 'yellow', r, o: at(3) }); }); });
  words(g, 'training', 130, 20, { c: 'blue', o: at(0) }); words(g, 'in use', 230, 20, { c: 'pink', o: at(0) }); words(g, 'error', 330, 20, { c: 'red', o: at(1) });
  words(g, `average error: ${F(avg(0))} in training, ${F(avg(m))} in use`, 200, 248, { c: 'ink', o: at(1) }); words(g, `weights from ${F(Math.exp(-2 * m - (m * m) / 2))} to ${F(Math.exp(3 * m - (m * m) / 2), 1)}`, 200, 274, { c: 'yellow', o: at(3) });
});
void P0; void left;
