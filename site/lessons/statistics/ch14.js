// Chapter 14: bias against scatter, a prior meeting data, curvature as precision, and a loss as a noise curve turned over.
import { PIX, range, total, fix, to, ruler, post, normals, during, mix, swing, through, memo } from './kit.js';

// ---------- 14.1  Forty repeated studies: each a sample mean, truth 6, standard error 2.
const TRUTH = 6, SE = 2, STUDIES = normals(1417, 40), EST = (() => { const m = total(STUDIES) / 40, s = Math.sqrt(total(STUDIES.map((z) => (z - m) ** 2)) / 40); return STUDIES.map((z) => TRUTH + (SE * (z - m)) / s); })();
// ---------- 14.2
const lbeta = (x, a, b) => (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x), GRID = range(1, 199).map((i) => i / 200);
const density = memo((a, b) => { const l = GRID.map((x) => lbeta(x, a, b)), m = Math.max(...l), w = l.map((v) => Math.exp(v - m)), T = total(w) / 200; return w.map((v) => v / T); });
// ---------- 14.3
const LL = (p, n, q) => n * (q * Math.log(p / q) + (1 - q) * Math.log((1 - p) / (1 - q)));
const reach = memo((n, q, side) => { let a = q, b = side < 0 ? 1e-6 : 1 - 1e-6; for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (LL(m, n, q) > -1.92) a = m; else b = m; } return a; });
// ---------- 14.4 and 14.5
const FAST = [1, 2, 3, 4];

export default {
  14.1: {
    title: 'A little bias can pay for itself',
    beats: [
      { say: 'The truth is 6. One study gives one estimate, a dot, and it misses by some distance.' },
      { say: 'Repeat the study forty times. The dots centre on 6, so the recipe is unbiased. But each one can miss badly.', move: 3.4 },
      { say: 'Square every miss and take the average. This square is the mean squared error: here 4, all of it scatter.' },
      { say: 'Now shrink every estimate towards 0, by 30%. The scatter gets smaller, but the centre slides off the truth.', move: 3.6 },
      { say: 'The scatter square shrank to 1.96, and the slide added a red square, $1.8^2 = 3.24$. Together 5.2: a bad trade.' },
      { say: 'Shrink by only 10%. The red square is tiny, and the blue one still shrinks. Together 3.6: better than no bias at all.', move: 3.4 },
      { say: 'Set the shrinking yourself. Where is the total smallest, and how much shrinking is too much?' },
    ],
    controls: [{ id: 'c', label: 'shrink by, %', min: 0, max: 40, step: 1, value: 25 }],
    draw(g, at, v) {
      g.view(PIX, true); const k = 1 - through([0, 0.3, 0.1, v.c / 100], [at(3), at(5), at(6)]), X = to(0, 12, 24, 384), row = 112, centre = TRUTH * k, bias = centre - TRUTH, sd = SE * k, sq = at(2);
      ruler(g, X, row + 12, [0, 2, 4, 6, 8, 10, 12]); g.line([[X(TRUTH), 24], [X(TRUTH), row + 12]], { c: 'green', w: 2 }); g.text('truth', [X(TRUTH) + 6, 18], { size: 12, c: 'green', align: 'left' });
      const seen = {}; EST.forEach((e, i) => { const x = e * k, b = Math.round(x * 2.2); seen[b] = (seen[b] ?? -1) + 1; const o = i === 0 ? at(0) : during(at(1), i / 60, i / 60 + 0.3); g.dot([X(x), mix(30, row + 6 - Math.min(9, seen[b]) * 9, i === 0 ? at(0) : during(at(1), i / 60, i / 60 + 0.3))], { c: i === 0 && at(1) < 1 ? 'yellow' : 'blue', r: 4, o }); });
      g.line([[X(EST[0]), 40], [X(TRUTH), 40]], { c: 'red', w: 2, o: at(0) * (1 - at(1)), dash: true });
      g.line([[X(centre), 50], [X(centre), row + 12]], { c: 'yellow', w: 2.5, o: at(3) }); g.text('centre', [X(centre) - 6, 34], { size: 12, c: 'yellow', align: 'right', o: at(3) });
      // squares, all on the same scale of area
      const U = 36, floor = 280, a = sd * U * sq, b = Math.abs(bias) * U, x0 = 40, x1 = x0 + 104; g.rect(x0, floor - a, a, a, { c: 'blue', w: 1.5, fill: 0.35, o: sq }); g.rect(x1, floor - b, b, b, { c: 'red', w: 1.5, fill: 0.45, o: at(3) });
      g.text(`scatter² ${fix(sd * sd)}`, [x0, 184], { size: 12, c: 'blue', align: 'left', o: sq }); g.text(`bias² ${fix(bias * bias)}`, [x1, 184], { size: 12, c: 'red', align: 'left', o: at(4) });
      const tot = sd * sd + bias * bias; g.text('mean squared error', [384, 200], { size: 12, c: 'soft', align: 'right', o: sq }); g.text(fix(tot), [384, 224], { size: 22, bold: true, c: tot < 4 - 1e-6 ? 'green' : 'ink', align: 'right', o: sq }); g.text('no shrinking: 4.00', [384, 248], { size: 12, c: 'soft', align: 'right', o: at(4) });
    },
  },
  14.2: {
    title: 'A belief meets the data',
    beats: [
      { say: 'How often does a coin land heads? Before any toss, this curve says what you believe: probably about a half, but not sure. It is called the prior.' },
      { say: 'Ten tosses, seven heads. Taken alone, the data point here: they are most probable if the rate is 0.7. That is the likelihood.' },
      { say: 'Multiply the two curves, height by height. A rate must do well on both to survive. The product, called the posterior, peaks between them.', move: 3.6 },
      { say: 'Keep tossing, always 70% heads: 14 of 20, then 28 of 40. The prior stays where it was, and the result leaves it for 0.7.', move: 4.4 },
      { say: 'It also narrows. The green stretch, a credible interval, holds 95% of the belief, and may be read just so: 95% sure that the rate is in it.' },
      { say: 'Go back to 7 of 10, but start more stubborn, as if you had already seen 40 tosses, half of them heads. The data barely move you.', move: 3.6 },
      { say: 'Set the strength of the belief and the number of tosses, always 70% heads. When do the two of them pull equally hard?' },
    ],
    controls: [{ id: 's', label: 'prior worth, tosses', min: 2, max: 60, step: 2, value: 10 }, { id: 'n', label: 'tosses', min: 0, max: 60, step: 10, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = through([4, 40, v.s], [at(5), e]), n = through([10, 40, 10, v.n], [at(3), at(5), e]), k = 0.7 * n, X = to(0, 1, 30, 380), base = 246, S = 26, pts = (d, f = 1) => GRID.map((x, i) => [X(x), base - d[i] * S * f]);
      const R = (x) => Math.round(x * 20) / 20, prior = density(R(s / 2), R(s / 2)), data = density(R(k + 1), R(n - k + 1)), both = density(R(s / 2 + k), R(s / 2 + n - k));
      ruler(g, X, base, [0, 0.2, 0.4, 0.6, 0.8, 1]); g.text('rate of heads', [380, base + 30], { size: 12, c: 'soft', align: 'right' });
      g.line(pts(prior, at(0)), { c: 'yellow', w: 2.5 }); g.line(pts(data, at(1)), { c: 'blue', w: 2.5, o: at(1) });
      const up = at(2); g.poly([[X(0), base], ...pts(both, up), [X(1), base]], { c: 'green', w: 0, fill: 0.2, o: up }); g.line(pts(both, up), { c: 'green', w: 3, o: up });
      let c = 0, lo = 0, hi = 1; both.forEach((d, i) => { const was = c; c += d / 200; if (was < 0.025 && c >= 0.025) lo = GRID[i]; if (was < 0.975 && c >= 0.975) hi = GRID[i]; }); g.line([[X(lo), base], [mix(X(lo), X(hi), at(4)), base]], { c: 'green', w: 6, o: at(4) });
      g.text(`belief: worth ${Math.round(s)} tosses`, [30, 20], { align: 'left', size: 12, c: 'yellow', o: at(0) }); g.text(`data: ${Math.round(k)} of ${Math.round(n)}`, [30, 38], { align: 'left', size: 12, c: 'blue', o: at(1) }); g.text(`together: mean ${fix((s / 2 + k) / (s + n), 3)}`, [30, 56], { align: 'left', size: 13, bold: true, c: 'green', o: up }); g.text(`95%: ${fix(lo)} to ${fix(hi)}`, [30, 76], { align: 'left', size: 12, c: 'green', o: at(4) });
    },
  },
  14.3: {
    title: 'How sharp is the hill?',
    beats: [
      { say: 'Seven heads in ten tosses. Each rate gets a score: the log of how probable it makes those tosses. The best is 0.7.' },
      { say: 'Walk away from the top and the score drops. At 0.5 it is down by only 0.82, so a fair coin is still quite plausible.' },
      { say: 'Draw a line 1.92 below the top. Rates above it are the 95% interval: here 0.39 to 0.92.' },
      { say: 'Now 28 heads in 40. Every toss adds its own score, so the hill is four times as steep, and the interval half as wide.', move: 3.8 },
      { say: 'Near the top the hill is a parabola. Its curvature $J$, the Fisher information, gives the standard error at once: $1/\\sqrt{J}$.' },
      { say: 'Close to 0 or 1 the hill leans, and the parabola no longer fits. The usual interval even runs past 1. The hill never does.', move: 3.4 },
      { say: 'Set the share and the number of tosses. When is the parabola good enough, and when does it mislead?' },
    ],
    controls: [{ id: 'q', label: 'share of heads', min: 0.05, max: 0.95, step: 0.05, value: 0.4 }, { id: 'n', label: 'tosses', min: 10, max: 200, step: 10, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const q = through([0.7, 0.9, v.q], [at(5), at(6)]), n = through([10, 40, 10, v.n], [at(3), at(5), at(6)]), X = to(0, 1, 44, 384), Y = to(0, -6, 60, 236), P = range(1, 199).map((i) => i / 200).filter((p) => LL(p, n, q) > -6.2), J = n / (q * (1 - q)), se = 1 / Math.sqrt(J);
      ruler(g, X, 246, [0, 0.2, 0.4, 0.6, 0.8, 1]); post(g, Y, 34, [0, -2, -4, -6]); g.text('score below the top', [34, 40], { align: 'left', size: 12, c: 'soft' });
      const T = at(4), par = range(0, 60).map((i) => q + (i / 30 - 1) * se * 3.4).map((p) => [X(p), Y(-0.5 * J * (p - q) ** 2)]).filter(([x]) => x > 36 && x < 396); g.line(par, { c: 'yellow', w: 2, dash: true, o: T });
      g.line(P.map((p) => [X(p), Y(LL(p, n, q))]), { c: 'blue', w: 3, upto: at(0) }); g.dot([X(q), Y(0)], { c: 'ink', r: 5, o: at(0) }); g.text(fix(q, 2), [X(q), Y(0) - 13], { size: 13, bold: true, o: at(0) });
      const o = at(1) * (1 - at(3)), h = LL(0.5, n, q); if (o > 0) { g.line([[X(0.5), Y(0)], [X(0.5), Y(Math.max(-6, h))]], { c: 'red', w: 3, upto: at(1), o }); g.line([[X(0.5), Y(0)], [X(q), Y(0)]], { c: 'red', w: 1.5, dash: true, o }); g.text(fix(-h), [X(0.5) - 8, Y(h / 2)], { align: 'right', size: 13, bold: true, c: 'red', o }); }
      const lo = reach(Math.round(n), Math.round(q * 1000) / 1000, -1), hi = reach(Math.round(n), Math.round(q * 1000) / 1000, 1), I = at(2), y = Y(-1.92); g.line([[44, y], [mix(44, 384, I), y]], { c: 'soft', w: 1.5, dash: true, o: I }); [lo, hi].forEach((p) => g.line([[X(p), y], [X(p), 246]], { c: 'green', w: 1.5, dash: true, o: I })); g.line([[X(lo), 246], [mix(X(lo), X(hi), I), 246]], { c: 'green', w: 5, o: I });
      g.text(`${Math.round(n * q)} heads in ${Math.round(n)}`, [44, 16], { align: 'left', size: 13, bold: true }); g.text(`hill: ${fix(lo)} to ${fix(hi)}`, [44, 288], { align: 'left', size: 13, bold: true, c: 'green', o: I });
      const u = q + 1.96 * se, l = q - 1.96 * se; g.text(`parabola: ${fix(l)} to ${fix(u)}`, [384, 288], { align: 'right', size: 13, bold: true, c: l < 0 || u > 1 ? 'red' : 'yellow', o: T });
    },
  },
  14.4: {
    title: 'A loss is a noise curve turned over',
    beats: [
      { say: 'How likely is an error of each size? A bell curve says: small ones often, large ones almost never.' },
      { say: 'Take minus the log of its height. The curve turns over into a bowl: squared error. Unlikely means costly.', move: 3.4 },
      { say: 'Another belief, in red: the Laplace curve, with a sharper peak and fatter tails. Turned over, it is a V, where cost grows only in step with distance.', move: 3.4 },
      { say: 'At an error of 4 the bowl charges 8 and the V charges 4. The bell cannot believe in large errors. The peak can.' },
      { say: 'Any noise can be turned over. For a yes or no it gives cross-entropy: the less likely you called what happened, the more you pay.' },
      { say: 'Rare counts give the Poisson loss. A V with unequal arms is the pinball loss: its best answer is a quantile, not the middle.' },
      { say: 'Back to the first two. Four quick replies and one slow, 1, 2, 3, 4 and 20 ms. The bowl settles at 6, the V stays at 3.' },
      { say: 'Drag the slow reply along. Which answer follows it, and which does not care?' },
    ],
    controls: [{ id: 's', label: 'slow reply, ms', min: 4, max: 30, step: 1, value: 28 }],
    draw(g, at, v) {
      g.view(PIX, true); const turn = at(1), turn2 = during(at(2), 0.45, 1), o2 = during(at(2), 0, 0.3), stage = at(6), book = at(4) * (1 - during(at(6), 0, 0.5)), base = mix(236, 142, stage), X = to(-5, 5, 40, 360), H = mix(170, 100, stage), E = range(0, 84).map((i) => -4.2 + i / 10), bell = (e) => Math.exp((-e * e) / 2), peak = (e) => Math.exp(-Math.abs(e)), cost = (f, e) => Math.min(9, -Math.log(f(e))) / 9.5;
      ruler(g, X, base, [-4, -2, 0, 2, 4], { o: 1 - during(book, 0, 0.4) }); g.text('error', [386, base + 14], { align: 'right', size: 12, c: 'soft', o: 1 - during(book, 0, 0.4) }); const draw = (f, t, c, o, up = 1) => g.line(E.map((e) => [X(e), base - H * mix(f(e), cost(f, e), t)]), { c, w: 3, o, upto: up });
      draw(bell, turn, 'blue', 1, at(0)); draw(peak, turn2, 'red', o2); g.text(turn > 0.5 ? 'cost: −ln of the height' : 'how likely', [40, 18], { align: 'left', size: 12, c: 'soft', o: 1 - during(book, 0, 0.4) });
      const m = at(3); [[bell, 'blue', '8'], [peak, 'red', '4']].forEach(([f, c, s]) => { const y = base - H * cost(f, 4); g.dot([X(4), y], { c, r: 5, o: m }); g.text(s, [X(4) + 14, y], { size: 14, bold: true, c, o: m * (1 - during(book, 0, 0.4)) }); }); g.line([[X(4), base], [X(4), base - H * mix(0, cost(bell, 4), m)]], { c: 'soft', w: 1.5, dash: true, o: m });
      const slow = mix(20, v.s, at(7)) + 4 * swing(at(7)) * (at(7) < 1 ? 1 : 0), Z = to(0, 32, 30, 376), row = 236, avg = (10 + slow) / 5; ruler(g, Z, row, [0, 5, 10, 15, 20, 25, 30], { o: stage, unit: '' }); FAST.forEach((x) => g.dot([Z(x), row], { c: 'ink', r: 5, o: stage })); g.dot([Z(slow), row], { c: 'yellow', r: 6, o: stage });
      const mark = (x, c, s, y) => { g.line([[Z(x), row - 8], [Z(x), y + 9]], { c, w: 2.5, o: stage }); g.text(s, [Z(x) - 4, y], { align: 'left', size: 13, bold: true, c, o: stage }); }; mark(mix(slow, avg, stage), 'blue', `bowl: the mean, ${fix(avg, 1)}`, 206); mark(3, 'red', 'V: the median, 3', 184); g.text(`replies, ms`, [376, row + 32], { align: 'right', size: 12, c: 'soft', o: stage });
      if (book > 0) { g.rect(0, 0, 400, 300, { c: 'back', w: 0, fill: 1, o: during(book, 0, 0.5) }); g.text('the noise', [24, 20], { align: 'left', size: 12, c: 'soft', o: book }); g.text('the loss', [150, 20], { align: 'left', size: 12, c: 'soft', o: book }); g.text('its shape', [340, 20], { size: 12, c: 'soft', o: book });
        [['bell curve', 'squared error', 'blue', (u) => (2 * u - 1) ** 2, 0], ['sharp peak', 'absolute error', 'red', (u) => Math.abs(2 * u - 1), 0], ['yes or no', 'cross-entropy', 'yellow', (u) => -Math.log(0.03 + 0.97 * u) / 3.5, 0], ['rare counts', 'Poisson loss', 'green', (u) => { const l = 0.12 + 7 * u; return (l - 2 * Math.log(l) - 0.6137) / 3.8; }, 1], ['lopsided peak', 'pinball loss', 'pink', (u) => (u < 0.7 ? (0.7 - u) * 1.4 : (u - 0.7) * 0.6), 1]].forEach(([a, b, c, f, late], i) => { const q = late ? at(5) : at(4), t = during(q, 0.25 + 0.25 * (late ? i - 3 : i), 0.5 + 0.25 * (late ? i - 3 : i)) * Math.min(1, book * 2), yy = 50 + 52 * i; g.text(a, [24, yy + 12], { align: 'left', size: 14, o: t }); g.text(b, [150, yy + 12], { align: 'left', size: 14, bold: true, c, o: t }); g.line([[295, yy + 32], [385, yy + 32]], { c: 'faint', w: 1.5, o: t }); g.line(range(0, 40).map((s) => [295 + (90 * s) / 40, yy + 32 - 36 * Math.min(1, f(s / 40))]), { c, w: 2.5, o: t, upto: t }); }); }
    },
  },
  14.5: {
    title: 'A belief turned over is a penalty',
    beats: [
      { say: 'Four measurements average 6. The blue bowl is what each guess costs: the sum of squared errors, above its least value.' },
      { say: 'You also hold a belief: the value is probably near 0, give or take 1. That is the red bell, with SD $\\tau = 1$.' },
      { say: 'Turn the belief over, as you did with noise. It becomes a second bowl, a cost for guesses far from 0. That is a penalty.', move: 3.6 },
      { say: 'Add the two costs. The yellow total is least at 3, halfway. That is the most probable value, belief included: the MAP estimate. It is one number, and does not say how sure you are.', move: 3.4 },
      { say: 'How steep is the penalty? By $\\lambda = \\sigma^2/\\tau^2$: noise variance over belief variance. With noise SD 2 it is $4/1 = 4$.' },
      { say: 'Hold the belief more loosely, $\\tau = 2$. Now $\\lambda = 4/4 = 1$. The red bowl flattens, and the best guess moves up to 4.8.', move: 3.4 },
      { say: 'Give the belief a sharp peak instead. The penalty becomes a V, as in the lasso, and pulls by a fixed amount: here from 6 to 5.', move: 3.4 },
      { say: 'If the data only average 0.8, that fixed pull carries the guess to exactly 0, and holds it there. A bowl would shrink it, but never quite to 0.', move: 3.4 },
      { say: 'Back to bells. Set the noise and the belief. When do the data win, and when does the belief?' },
    ],
    controls: [{ id: 's', label: 'noise SD, σ', min: 0.5, max: 4, step: 0.5, value: 3 }, { id: 't', label: 'belief SD, τ', min: 0.5, max: 4, step: 0.5, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(8), cen = mix(mix(6, 0.8, at(7)), 6, e), sg = mix(2, v.s, e), tau = mix(mix(1, 2, at(5)), v.t, e), lam = (sg * sg) / (tau * tau), vee = at(6) * (1 - e), turn = at(2), X = to(-1.5, 8, 30, 384), Y = to(0, 170, 240, 36), M = range(0, 190).map((i) => -1.5 + i / 20), data = (m) => 4 * (m - cen) ** 2, pen = (m) => mix(lam * m * m, 8 * Math.abs(m), vee), curve = (f) => M.filter((m) => f(m) <= 172).map((m) => [X(m), Y(f(m))]);
      ruler(g, X, 240, [0, 2, 4, 6, 8]); g.text('guess', [384, 270], { size: 12, c: 'soft', align: 'right' });
      g.line(curve(data), { c: 'blue', w: 2.5, upto: at(0) }); g.dot([X(cen), 240], { c: 'blue', r: 4.5, o: at(0) }); g.text('data', [X(6), 226], { size: 12, c: 'blue', o: at(0) * (1 - at(3)) });
      const bellAt = (m) => 240 - 90 * Math.exp((-m * m) / 2), red = M.filter((m) => mix(0, pen(m), turn) <= 172).map((m) => [X(m), mix(bellAt(m), Y(pen(m)), turn)]); g.line(red, { c: 'red', w: 2.5, upto: at(1) }); g.text(turn > 0.5 ? 'penalty' : 'belief', [X(0), 256 + 14], { size: 12, c: 'red', o: at(1) });
      const sum = (m) => data(m) + pen(m), best = mix((4 * cen) / (4 + lam), Math.max(0, cen - 1), vee), up = at(3); g.line(curve((m) => data(m) + up * pen(m)), { c: 'yellow', w: 3, o: during(up, 0, 0.3) }); g.line([[X(best), Y(sum(best))], [X(best), 240]], { c: 'yellow', w: 1.5, dash: true, o: during(up, 0.6, 1) }); g.dot([X(best), Y(sum(best))], { c: 'ink', r: 5.5, o: during(up, 0.6, 1) }); g.text(`best guess ${fix(best, 1)}`, [384, 20], { size: 15, bold: true, c: 'yellow', align: 'right', o: during(up, 0.6, 1) });
      g.text(`λ = ${fix(sg * sg, 2)} / ${fix(tau * tau, 2)} = ${fix(lam, 2)}`, [30, 20], { size: 14, bold: true, c: 'red', align: 'left', o: at(4) * (1 - vee) });
    },
  },
};
