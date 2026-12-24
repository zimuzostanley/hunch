// Chapter 16, more lessons: spreads that add like arrows, which model, reading a critical table, three functions, one template.
import { PIX, range, bell, Phi, invPhi, fix, to, ruler, during, mix, tReach, through } from './kit.js';
import { tag, turn, curve, wash } from './draw.js';

const tArea = new Map(), tPdf = (x, df) => { if (!tArea.has(df)) tArea.set(df, range(1, 400).reduce((s, i) => s + (1 + ((i - 200.5) * 0.1) ** 2 / df) ** (-(df + 1) / 2) * 0.1, 0)); return (1 + (x * x) / df) ** (-(df + 1) / 2) / tArea.get(df); };
const DFS = [5, 10, 20, 1000], LEV = [0.9, 0.95, 0.99], CRIT = DFS.map((d) => LEV.map((l) => tReach(l, d)));
const MODEL = [['successes out of n', 'Binomial', 'yes or no, a fixed number of tries', 'variance below the mean', 'blue'], ['events in a stretch of time', 'Poisson', 'events that come independently', 'variance equals the mean', 'yellow'], ['waiting for the next event', 'exponential', 'a time, many short and few long', 'SD equals the mean', 'pink'], ['many small parts added', 'Normal', 'heights, errors, sample means', 'mean and SD chosen freely', 'green']];
const mass = (kind, mu, x) => { const n = 20, p = Math.min(0.95, mu / n); if (kind === 0) { let c = 1; for (let i = 0; i < x; i++) c *= (n - i) / (i + 1); return x > n ? 0 : c * p ** x * (1 - p) ** (n - x); } if (kind === 1) { let c = Math.exp(-mu); for (let i = 1; i <= x; i++) c *= mu / i; return c; } return kind === 2 ? Math.exp(-x / mu) / mu : bell(x, mu, Math.sqrt(mu)); };

export default {
  16.2: {
    title: 'Spreads add like arrows',
    beats: [
      { say: 'Two independent amounts, with SDs 3 and 4. What is the SD of their sum? Draw each SD as an arrow, the second at a right angle to the first.' },
      { say: 'The arrow across is the SD of the sum: $\\sqrt{3^2 + 4^2} = 5$, not 7. So variances add, SDs do not. The amounts partly cancel.' },
      { say: 'If they go together, the angle opens. Its cosine is the correlation. With 0.5: $9 + 16 + 2 \\times 0.5 \\times 3 \\times 4 = 37$, so the SD is 6.1.', move: 3 },
      { say: 'If they go against each other it folds up. With −0.5 the variance is $25 - 12 = 13$, and the SD only 3.6.', move: 3 },
      { say: 'For a difference, turn the second arrow round. The covariance part changes its sign, but with independent amounts the SD is again 5: a minus never reduces spread by itself.', move: 3 },
      { say: 'Multiply by $c$, and the arrow is $|c|$ times as long: the variance grows by $c^2$. Add a constant, and nothing happens to it.' },
      { say: 'The same triangle gives the mean of a square: $E(X^2) = \\text{mean}^2 + \\text{SD}^2$. A mean of 4 with SD 3 gives 25.' },
      { say: 'Set the correlation and the second SD. When does adding a second amount make the sum less spread out than the first alone?' },
    ],
    controls: [{ id: 'r', label: 'correlation', min: -1, max: 1, step: 0.05, value: -0.8 }, { id: 's', label: 'second SD', min: 0.5, max: 5, step: 0.5, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), sq = at(6) * (1 - e), dif = at(4) * (1 - at(5)), a = mix(3, 4, sq), s2 = mix(mix(4, 3, sq), v.s, e), r = mix(through([0, 0.5, -0.5, 0], [at(2), at(3), during(at(4), 0, 0.4)]), v.r, e), c = 1 + at(5) * (1 - at(6)), k = 30, O = [70, 236], th = Math.acos(r), flip = during(dif, 0.4, 1) * (at(4) > 0.4 ? 1 : 0), A = [O[0] + k * a, O[1]], sg = 1 - 2 * flip, up = (x, y) => [x[0] + k * s2 * Math.cos(th) * sg, y - k * s2 * Math.sin(th) * (flip > 0 && flip < 1 ? Math.abs(sg) : 1)], B = up(A, O[1]), sd = Math.sqrt(a * a + s2 * s2 + 2 * r * a * s2);
      if (c > 1.001) { g.arrow(O, [O[0] + k * 3 * c, O[1]], { c: 'blue', w: 4, o: 1 }); g.text(`SD 3 × ${fix(c, 1)} = ${fix(3 * c, 1)}`, [O[0] + 20, O[1] + 20], { size: 15, bold: true, c: 'blue', align: 'left' }); g.text('variance 9 × 4 = 36', [O[0] + 20, 150], { size: 16, bold: true, c: 'blue', align: 'left', o: during(at(5), 0.6, 1) }); g.text('+ 100: no change', [O[0] + 20, 176], { size: 15, bold: true, c: 'green', align: 'left', o: during(at(5), 0.7, 1) }); return; }
      g.arrow(O, A, { c: 'blue', w: 4, o: at(0) }); g.arrow(A, B, { c: 'yellow', w: 4, o: at(0), upto: during(at(0), 0.4, 1) }); if (Math.hypot(B[0] - O[0], B[1] - O[1]) > 4) g.arrow(O, B, { c: 'pink', w: 5, o: at(1), upto: at(1) }); g.text(`${sq > 0.5 ? 'mean' : 'SD'} ${fix(a, 0)}`, [(O[0] + A[0]) / 2, O[1] + 18], { size: 15, bold: true, c: 'blue', o: at(0) }); g.text(`SD ${fix(s2, s2 % 1 ? 1 : 0)}`, [324, 40], { size: 15, bold: true, c: 'yellow', o: at(0) }); if (Math.abs(r) < 0.02 && flip < 0.02) g.line([[A[0] - 12, O[1]], [A[0] - 12, O[1] - 12], [A[0], O[1] - 12]], { c: 'soft', w: 1.5, o: at(0) });
      const T = (y, s, col, o, z = 15) => g.text(s, [324, y], { size: z, bold: true, c: col, o }); T(66, `correlation ${fix(r, 2)}`, 'ink', at(2) * (1 - sq), 13); T(110, sq > 0.5 ? 'mean square' : flip > 0.5 ? 'SD of X − Y' : 'SD of X + Y', 'pink', at(1), 13); T(134, sq > 0.5 ? fix(sd * sd, 0) : fix(sd, 1), 'pink', at(1), 22); T(172, `${fix(a * a, 0)} + ${fix(s2 * s2, s2 % 1 ? 1 : 0)}${Math.abs(r) > 0.01 ? ` ${r < 0 ? '−' : '+'} ${fix(2 * Math.abs(r) * a * s2, 1)}` : ''}`, 'soft', at(1), 14); T(192, `= ${fix(sd * sd, 1)}`, 'soft', at(1), 14);
    },
  },
  16.3: {
    title: 'Which curve for which numbers?',
    beats: [
      { say: 'Four shapes cover most of what you will meet. Ask how the number came about, not what the picture looks like.' },
      { say: 'Count the yeses in a fixed number of independent tries: Binomial. With 20 tries at 0.3 the mean is 6, the variance $20 \\times 0.3 \\times 0.7 = 4.2$.' },
      { say: 'Count events that arrive by themselves, with no fixed number of tries: Poisson. Calls in an hour, faults in a mile. Mean and variance are equal.', move: 3 },
      { say: 'Measure the time until the next such event: exponential. Short waits are the most common. The SD equals the mean.', move: 3 },
      { say: 'Something made of many small parts added up: Normal. Mean and SD can be anything. Sample means end up here too.', move: 3 },
      { say: 'Check counts by variance over mean. About 1: Poisson fits. Well above 1: they come in clumps, and the Poisson errors would be too small.' },
      { say: 'Choose a shape and a mean. At which mean do the first two begin to look like the fourth?' },
    ],
    controls: [{ id: 'k', label: 'shape', min: 1, max: 4, step: 1, value: 1 }, { id: 'm', label: 'mean', min: 1, max: 14, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), step = range(1, 4).filter((i) => at(i) > 0.02).length, k = e > 0.5 ? v.k - 1 : Math.max(0, step - 1), grow = e > 0 ? Math.abs(1 - 2 * e) : step ? at(step) : at(0), mu = e > 0.5 ? v.m : 6, [src, name, ex, rule, c] = MODEL[k], X = to(0, 24, 30, 380), xs = range(0, 24), top = Math.max(...xs.map((x) => mass(k, mu, x)), 0.05), H = 170, Y = (y) => H - (118 * y) / top; ruler(g, X, H, [0, 5, 10, 15, 20]);
      if (k < 2) xs.forEach((x) => g.rect(X(x) - 5, Y(mass(k, mu, x) * grow), 10, H - Y(mass(k, mu, x) * grow), { c, w: 0, fill: 0.85 })); else { wash(g, X, (y) => Y(y * grow), (x) => mass(k, mu, x), 0, 24, { c, fill: 0.3 }); curve(g, X, (y) => Y(y * grow), (x) => mass(k, mu, x), 0, 24, { c }); } g.line([[X(mu), 40], [X(mu), H]], { c: 'ink', w: 1.5, dash: true }); tag(g, `mean ${fix(mu, 0)}`, X(mu) + 6, 40, { align: 'left' }); g.text(name, [380, 20], { size: 18, bold: true, c, align: 'right', o: step ? 1 : 0 });
      const five = at(5) * (1 - e); g.text(src, [200, 212], { size: 15, bold: true, c, o: (step ? 1 : 0) * (1 - five) }); g.text(ex, [200, 234], { size: 14, o: (step ? 1 : 0) * (1 - five) }); const vr = [mu * (1 - mu / 20), mu, mu * mu, mu][k]; g.text(k === 3 ? rule : `${rule}: ${fix(k === 2 ? mu : vr, 1)}`, [200, 258], { size: 14, bold: true, c: 'soft', o: (step ? 1 : 0) * (1 - five) }); [['below 1', 'Binomial', 'blue'], ['about 1', 'Poisson', 'yellow'], ['well above 1', 'clumped', 'red']].forEach(([w, q, col], i) => { const o = turn(five, i, 3); g.rect(24 + 120 * i, 214, 112, 50, { c: col, w: 2, fill: 0.15, o }); g.text(w, [80 + 120 * i, 228], { size: 13, o }); g.text(q, [80 + 120 * i, 250], { size: 15, bold: true, c: col, o }); }); tag(g, 'variance ÷ mean', 200, 204, { o: five });
    },
  },
  16.4: {
    title: 'Reading a table of critical values',
    beats: [
      { say: 'An entry in the table is a distance: how far out you must go on both sides so that only 5% of the curve lies beyond.' },
      { say: 'The column says how much lies beyond. The row says which curve: its degrees of freedom. For 10 of them and 5% you read 2.23.' },
      { say: 'Fewer degrees of freedom, fatter tails, a longer way out. In the last row the curve is the Normal one, with 1.96.', move: 3.4 },
      { say: 'Your $t$ is 2.5 with 10 degrees of freedom. Go along the row: it lies between 2.23 and 3.17. So $p$ lies between 5% and 1%.' },
      { say: 'If your row is missing, say 14, take the next smaller one, 10. Its value is a little too large, which errs on the safe side.' },
      { say: 'Check which tails the table means. “5% in both tails” is 2.5% in each. For a one-sided test at 5%, use the column with 10% in both.' },
      { say: 'Move your $t$ and the row. Where in the row does it fall, and what does that say about $p$?' },
    ],
    controls: [{ id: 't', label: 'your t', min: 0, max: 5, step: 0.05, value: 1.9 }, { id: 'd', label: 'row', min: 1, max: 4, step: 1, value: 3, format: (x) => (x === 4 ? 'Normal' : `${DFS[x - 1]} df`) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), run = at(2) > 0 && at(3) < 0.02 ? Math.min(3, Math.floor(at(2) * 3.99)) : 1, row = e > 0.5 ? v.d - 1 : run, df = DFS[row], one = at(5) * (1 - e), cut = CRIT[row][one > 0.5 ? 0 : 1], X = to(-5, 5, 20, 380), H = 128, Y = (y) => H - 250 * y, t = mix(2.5, v.t, e); curve(g, X, Y, (x) => tPdf(x, df), -5, 5, { c: 'blue' }); wash(g, X, Y, (x) => tPdf(x, df), cut, 5, { c: 'red', fill: 0.6, o: at(0) }); wash(g, X, Y, (x) => tPdf(x, df), -5, -cut, { c: 'red', fill: 0.6, o: at(0) * (1 - one) }); ruler(g, X, H, [-4, -2, 0, 2, 4]); [cut, -cut].forEach((q, i) => { g.line([[X(q), 70], [X(q), H]], { c: 'red', w: 2, o: at(0) * (i ? 1 - one : 1) }); g.text(fix(q), [X(q) + (i ? 0 : t < cut ? 4 : -4), 58], { size: 14, bold: true, c: 'red', align: i ? undefined : t < cut ? 'left' : 'right', o: at(0) * (i ? 1 - one : 1) }); }); g.text(one > 0.5 ? '5% on one side' : '5% beyond, on both sides together', [200, 160], { size: 13, bold: true, c: 'red', o: at(0) });
      tag(g, df > 500 ? 'Normal' : `${df} degrees of freedom`, 24, 14, { align: 'left', c: 'blue', size: 13 }); const o3 = at(3); g.line([[X(t), 30], [X(t), H]], { c: 'yellow', w: 3, o: o3 * (1 - one) }); g.text(`t = ${fix(t)}`, [X(t), 20], { size: 14, bold: true, c: 'yellow', o: o3 * (1 - one) });
      const o1 = at(1), cx = [70, 160, 240, 320], ry = (i) => 200 + 20 * i; ['freedom', '10%', '5%', '1%'].forEach((s, j) => tag(g, s, cx[j], 178, { o: o1, c: one > 0.5 && j === 1 ? 'red' : 'soft' })); g.line([[24, 188], [360, 188]], { c: 'soft', w: 1.5, o: o1 }); g.rect(24, ry(row) - 10, 336, 20, { c: 'blue', w: 1.5, fill: 0.15, o: o1 }); CRIT.forEach((r, i) => { g.text(DFS[i] > 500 ? 'Normal' : String(DFS[i]), [cx[0], ry(i)], { size: 14, c: 'soft', o: o1 }); r.forEach((q, j) => { const hot = i === row && (one > 0.5 ? j === 0 : j === 1); g.text(fix(q), [cx[j + 1], ry(i)], { size: 14, bold: hot, c: hot ? 'red' : 'ink', o: turn(o1, i * 3 + j, 12) }); }); });
      const R = CRIT[row], at0 = t < R[0] ? 120 : t < R[1] ? 200 : t < R[2] ? 280 : 352; g.dot([at0, ry(row)], { c: 'yellow', r: 6, o: o3 * (1 - one) * (1 - at(4) + e) }); g.text(t < R[0] ? 'p above 10%' : t < R[1] ? 'p between 5% and 10%' : t < R[2] ? 'p between 1% and 5%' : 'p below 1%', [200, 288], { size: 15, bold: true, c: 'yellow', o: o3 * (1 - at(4) + e) }); g.text('14 is missing: use row 10', [200, 288], { size: 14, bold: true, c: 'green', o: at(4) * (1 - at(5)) }); g.arrow([12, 230], [22, 221], { c: 'green', w: 2.5, o: at(4) * (1 - at(5)), upto: at(4) });
    },
  },
  16.5: {
    title: 'Three questions to a curve: cdf, sf, ppf',
    beats: [
      { say: 'Every statistics library offers the same three functions for each curve. Learn them on the Normal, and you can read any of them.' },
      { say: 'cdf goes from a value to the area on its left. norm.cdf(1) is 0.841: 84% of the curve lies below 1.' },
      { say: 'sf is the rest, the area on the right: norm.sf(1) = 0.159. Far out it is better than 1 − cdf, which rounds to 0.', move: 3 },
      { say: 'A two-sided p-value needs both tails: 2 * norm.sf(abs(z)). For z = 2.2 that is 0.028. Without the 2 you get a one-sided p.', move: 3 },
      { say: 'ppf goes back, from an area on the left to the value. norm.ppf(0.975) = 1.96. Note 0.975, not 0.95: 2.5% must be left in the upper tail.' },
      { say: 'For $t$ the freedom goes in too: t.ppf(0.975, 10) = 2.23. And np.std divides by $n$, unless you say ddof=1.' },
      { say: 'Move the value, and read cdf and sf. Which value has a cdf of 0.95?' },
    ],
    controls: [{ id: 'x', label: 'value', min: -3, max: 3, step: 0.05, value: -0.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), two = at(3) * (1 - at(4)), inv = at(4) * (1 - at(5)), tt = at(5) * (1 - e), x = mix(through([1, 2.2, 1.96, 2.228], [at(3), at(4), at(5)]), v.x, e), f = (q) => mix(bell(q), tPdf(q, 10), tt), X = to(-4, 4, 20, 380), H = 168, Y = (y) => H - 330 * y, left = Math.max(at(1) * (1 - at(2)), inv, tt, e), right = Math.max(at(2) * (1 - at(3)), two, e); curve(g, X, Y, f, -4, 4, { c: 'ink', w: 2, o: 1, upto: at(0) }); wash(g, X, Y, f, -4, Math.min(x, mix(-4, x, at(1))), { c: 'blue', fill: 0.5, o: left }); wash(g, X, Y, f, x, 4, { c: 'red', fill: 0.5, o: right }); wash(g, X, Y, f, -4, -Math.abs(x), { c: 'red', fill: 0.5, o: two }); ruler(g, X, H, [-3, -2, -1, 0, 1, 2, 3]); g.line([[X(x), 40], [X(x), H]], { c: 'yellow', w: 3, o: at(1) }); g.text(fix(x), [X(x), 28], { size: 15, bold: true, c: 'yellow', o: at(1) });
      const c = tt > 0.5 ? 0.975 : Phi(x); g.arrow([X(x), 196], [80, 218], { c: 'blue', w: 2.5, o: at(1) * (1 - at(2)) + e, upto: at(1) }); const L = (s, col, o, y = 236) => g.text(s, [200, y], { size: 18, bold: true, c: col, o }); L('norm.cdf(1) = 0.841', 'blue', at(1) * (1 - at(2))); L('norm.sf(1) = 0.159', 'red', at(2) * (1 - at(3))); L('2 * norm.sf(2.2) = 0.028', 'red', two); L('norm.ppf(0.975) = 1.96', 'yellow', inv); L('t.ppf(0.975, 10) = 2.23', 'yellow', tt); L('np.std(x, ddof=1) divides by n − 1', 'green', tt, 268); L(`cdf ${fix(c, 3)}`, 'blue', e); L(`sf ${fix(1 - c, 3)}`, 'red', e, 268);
    },
  },
  16.6: {
    title: 'One pattern behind every interval and test',
    beats: [
      { say: 'All the recipes in this book are one: estimate ± reach × standard error. Only the three parts change from case to case.' },
      { say: 'The standard error depends on what you estimate: a mean, a share, a difference, a slope. For a difference the two add under the root.' },
      { say: 'The reach comes from the curve: 1.96 for 95% if $n$ is large, a longer one from the $t$ table if $n$ is small.' },
      { say: 'The test uses the same parts: $t = \\frac{\\text{estimate}}{\\text{SE}}$. It is beyond the reach just when the interval leaves out 0.' },
      { say: 'So any two figures give you the rest. An interval from 2 to 10 has its estimate in the middle, 6, and $\\text{SE} = \\frac{4}{1.96} = 2.04$.', move: 3 },
      { say: 'Study A: 6 with SE 2, clear. Study B: 3 with SE 3, not clear. Do they differ? $6 - 3 = 3$, with $\\text{SE} = \\sqrt{4 + 9} = 3.6$. No sign of it.' },
      { say: 'Set the estimate and its error. Find the point where the interval just touches 0. What is $t$ there?' },
    ],
    controls: [{ id: 'b', label: 'estimate', min: -8, max: 8, step: 0.5, value: 4 }, { id: 's', label: 'standard error', min: 0.5, max: 4, step: 0.25, value: 3 }, { id: 'l', label: 'level', min: 80, max: 99, step: 1, value: 95, format: (x) => `${x}%` }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), b = mix(6, v.b, e), s = mix(2.04, v.s, e), lev = mix(95, v.l, e) / 100, z = invPhi(0.5 + lev / 2), rec = at(1) * (1 - during(at(4), 0, 0.3)), X = to(-8, 14, 24, 380); g.text('estimate', [70, 30], { size: 17, bold: true, c: 'yellow', o: at(0) }); g.text('±', [126, 30], { size: 18, bold: true, o: at(0) }); g.text('reach', [168, 30], { size: 17, bold: true, c: 'green', o: at(0) }); g.text('×', [212, 30], { size: 18, bold: true, o: at(0) }); g.text('standard error', [296, 30], { size: 17, bold: true, c: 'pink', o: at(0) });
      const y0 = 82, reach = z * s; g.line([[X(0), 52], [X(0), 110]], { c: 'ink', w: 1.5, dash: true, o: at(0) }); ruler(g, X, 112, [-8, -4, 0, 4, 8, 12], { o: at(0) }); g.line([[X(b - reach * at(0)), y0], [X(b + reach * at(0)), y0]], { c: 'blue', w: 6, o: at(0) }); g.line([[X(b), y0 - 14], [X(b + s), y0 - 14]], { c: 'pink', w: 4, o: Math.max(at(1), e) }); g.dot([X(b), y0], { c: 'yellow', r: 7, o: at(0) }); const near = b - reach > 0 || b + reach < 0;
      if (rec > 0) [['mean', 's / √n'], ['share', '√( p(1 − p) / n )'], ['difference', '√( SE₁² + SE₂² )'], ['slope', 's / √Sxx']].forEach(([w, f], i) => { const o = rec * turn(at(1), i, 4), y = 160 + 24 * i; g.text(w, [40, y], { size: 14, align: 'left', o }); g.text(f, [130, y], { size: 15, bold: true, c: 'pink', align: 'left', o }); }); [['large n', '1.96'], ['n = 11', '2.23'], ['n = 6', '2.57']].forEach(([w, q], i) => { const o = turn(at(2), i, 3) * (1 - during(at(4), 0, 0.3)); g.text(w, [286, 160 + 24 * i], { size: 14, align: 'left', o }); g.text(q, [380, 160 + 24 * i], { size: 15, bold: true, c: 'green', align: 'right', o }); }); const o3 = Math.max(at(3) * (1 - at(4)), e); g.text(`t = ${fix(b, 1)} / ${fix(s)} = ${fix(b / s)}, ${near ? 'clear of 0' : '0 is inside'}`, [200, 272], { size: 16, bold: true, c: near ? 'green' : 'red', o: o3 });
      const o4 = at(4) * (1 - at(5)); if (o4 > 0) { [['ends', '2 and 10', 'blue'], ['middle', '(2 + 10) / 2 = 6', 'yellow'], ['half width', '(10 − 2) / 2 = 4', 'ink'], ['SE', '4 / 1.96 = 2.04', 'pink'], ['t', '6 / 2.04 = 2.9', 'green']].forEach(([w, q, c], i) => { const o = o4 * turn(at(4), i, 5); g.text(w, [90, 160 + 26 * i], { size: 15, align: 'left', o }); g.text(q, [190, 160 + 26 * i], { size: 16, bold: true, c, align: 'left', o }); }); }
      const o5 = at(5) * (1 - e); if (o5 > 0) [['A', 6, 2, 'blue'], ['B', 3, 3, 'yellow'], ['A − B', 3, Math.sqrt(13), 'pink']].forEach(([w, m, q, c], i) => { const o = o5 * turn(at(5), i, 3), y = 156 + 34 * i; g.text(w, [14, y], { size: 14, bold: true, c, align: 'left', o }); g.line([[X(m - 1.96 * q), y], [X(m + 1.96 * q), y]], { c, w: 5, o }); g.dot([X(m), y], { c: 'ink', r: 5, o }); }); g.line([[X(0), 130], [X(0), 240]], { c: 'ink', w: 1.5, dash: true, o: o5 }); if (e > 0) { g.text(`${fix(b - reach, 1)} to ${fix(b + reach, 1)}`, [200, 180], { size: 20, bold: true, c: 'blue', o: e }); g.text(`${fix(b, 1)} ± ${fix(z)} × ${fix(s)}`, [200, 212], { size: 17, bold: true, o: e }); }
    },
  },
};
