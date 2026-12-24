// Chapters 34 to 40, third pass: sections that had problems but no picture of the idea.
import { C, PIX, bell, clamp, fix, memo, mix, normals, pool, range, say, total, tour } from './tools.js';

const TRUTH = (x) => 0.55 * Math.sin(3.1 * x) + 0.25 * x;
const FITX = range(0, 9).map((i) => -1 + (2 * i) / 9 + (i % 3) * 0.02 - 0.02);
/** Least squares with a penalty on the squared weights, for a polynomial through ten noisy points. */
const FIT = memo((deg, lam) => {
  const z = normals(16, 10), y = FITX.map((x, i) => TRUTH(x) + 0.16 * z[i]), n = deg + 1, A = range(0, n - 1).map((i) => [...range(0, n - 1).map((j) => total(FITX.map((x) => x ** (i + j))) + (i === j && i ? lam : 0)), total(FITX.map((x, k) => y[k] * x ** i))]);
  for (let i = 0; i < n; i++) { let p = i; for (let r = i; r < n; r++) if (Math.abs(A[r][i]) > Math.abs(A[p][i])) p = r; [A[i], A[p]] = [A[p], A[i]]; for (let r = 0; r < n; r++) if (r !== i) { const f = A[r][i] / A[i][i]; for (let c = i; c <= n; c++) A[r][c] -= f * A[i][c]; } }
  const w = A.map((r, i) => r[n] / r[i]), f = (x) => w.reduceRight((s, c) => s * x + c, 0); return { y, f, seen: Math.sqrt(total(FITX.map((x, i) => (f(x) - y[i]) ** 2)) / 10), fresh: Math.sqrt(total(range(0, 40).map((i) => (f(-1 + i / 20) - TRUTH(-1 + i / 20)) ** 2)) / 41) };
}, 200);
const GIBBS = memo((r) => { const z = normals(3510, 420), k = Math.sqrt(1 - r * r); let x = -2, y = -2; const out = [[x, y]]; for (let i = 0; i < 210; i++) { x = r * y + k * z[2 * i]; out.push([x, y]); y = r * x + k * z[2 * i + 1]; out.push([x, y]); } return out; });
const ANTI = memo((which, kind) => { const u = pool(3531), f = [(x) => x * x, (x) => 4 * (x - 0.5) ** 2][which]; return range(0, 399).map((i) => (f(u[2 * i]) + f(kind ? 1 - u[2 * i] : u[2 * i + 1])) / 2); });

export default {
  '34.3': {
    title: 'Does “80% sure” come true 80% of the time?',
    beats: [
      { say: 'A model gives each photo a probability. Right or wrong is one question. Are its numbers honest? That is another.' },
      { say: 'Collect all cases where it said about 0.8. How many of them were true? If it is honest: about 80 in 100.' },
      { say: 'Do the same for each level and draw a point: what it said across, what came true upwards. Honest models lie on the diagonal. This is the reliability diagram.' },
      { say: 'It said 0.85, and 0.72 came true. It said 0.15, and 0.28 came true. Both lean too far towards certainty: the model is overconfident. If the points tilt the other way, it is too shy.' },
      { say: 'Honest is not the same as useful. A forecast that says 0.3 every day is honest if it rains on 30% of days, but it tells you nothing. You want sharp and honest.' },
      { say: 'Turn the confidence. The order of the cases stays the same, so the share of right answers does too. Only the honesty changes.' },
    ],
    controls: [{ id: 't', label: 'confidence', min: 0.4, max: 2.5, step: 0.1, value: 1.8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), T = end > 0 ? tour(end, v.t, 0.6) : mix(1, 1.8, at(3)), X = (p) => 40 + p * 220, Y = (q) => 252 - q * 220, lev = range(0, 9).map((i) => 0.05 + i / 10), logit = (p) => Math.log(p / (1 - p)), sig = (z) => 1 / (1 + Math.exp(-z)), truth = (p) => sig(logit(p) / T), hon = at(4) * (1 - end), pts = Math.max(at(2), end); g.line([[40, 252], [264, 252]], { c: 'soft', w: 1.5 }); g.line([[40, 252], [40, 28]], { c: 'soft', w: 1.5 }); [0, 0.5, 1].forEach((k) => { say(g, String(k), X(k), 266, 1, 'soft', 12, 'center'); if (k) say(g, String(k), 32, Y(k), 1, 'soft', 12, 'right'); }); say(g, 'said', 262, 282, 1, 'soft', 13, 'right'); say(g, 'came true', 46, 20, 1, 'soft', 13); g.line([[X(0), Y(0)], [X(1), Y(1)]], { c: 'soft', w: 1.5, dash: true, o: Math.max(at(1), end) });
      lev.forEach((p, i) => { const o = (i === 7 ? Math.max(at(1), end) : pts * clamp(pts * 11 - i)) * (1 - hon * 0.75); const q = i === 7 && end === 0 && at(3) === 0 ? mix(truth(p), 0.8, at(1)) : truth(p); g.line([[X(p), Y(p)], [X(p), Y(q)]], { c: 'red', w: 3, o: o * Math.max(at(3), end) }); g.dot([X(p), Y(q)], { c: Math.abs(p - q) < 0.03 ? 'green' : 'yellow', r: 5.5, o }); }); if (at(0) > 0 && at(1) < 1 && end === 0) [0.8, 0.3, 0.95, 0.6, 0.1].forEach((p, i) => { const o = clamp(at(0) * 6 - i) * (1 - at(1)); g.rect(290, 40 + i * 40, 84, 30, { c: 'blue', w: 1.5, fill: 0.15, o }); say(g, `says ${p}`, 332, 55 + i * 40, o, 'ink', 14, 'center'); }); const box = at(1) * (1 - at(2)) * (1 - end); if (box > 0) { range(0, 24).forEach((i) => g.dot([286 + (i % 5) * 20, 60 + Math.floor(i / 5) * 20], { c: i < 20 ? 'green' : 'red', r: 7, o: box * clamp(box * 27 - i) })); say(g, 'said 0.8:', 278, 38, box, 'ink', 13); say(g, '20 of 25', 278, 170, box, 'green', 14, 'left', true); } g.dot([X(0.3), Y(0.3)], { c: 'green', r: 8, o: hon }); say(g, 'honest, useless', X(0.3) + 14, Y(0.3) + 6, hon, 'green', 13); const m = Math.max(at(3), end), gap = total(lev.map((p) => Math.abs(p - truth(p)))) / 10; say(g, 'mean gap', 284, 200, m, 'soft', 13); say(g, fix(gap, 3), 284, 220, m, gap < 0.02 ? 'green' : 'red', 17, 'left', true); say(g, gap < 0.02 ? 'honest' : T > 1 ? 'overconfident' : 'too shy', 284, 242, m, 'yellow', 14);
    },
  },
  '34.4': {
    title: 'A curve that learned the noise',
    beats: [
      { say: 'Ten noisy points from the dashed truth. Which curve should a model learn from them?' },
      { say: 'A straight line is too stiff. It misses the shape, on these points and on new ones.' },
      { say: 'With nine powers the curve goes through every point. Error on the data: 0. But between the points it swings wildly. It has learned the noise.' },
      { say: 'What counts is the error on fresh points. As the model gets freer, the error on the data keeps falling. The error on fresh points falls and then rises again.' },
      { say: 'Cure: a prior that says “big weights are unlikely”. Then maximising the posterior means fitting well and staying calm: a penalty on the squared weights. Same nine powers, but tamed.' },
      { say: 'Move the freedom and the strength of the prior. The best curve isn’t the one with the least error on the data.' },
    ],
    controls: [{ id: 'd', label: 'highest power', min: 1, max: 9, step: 1, value: 9 }, { id: 'l', label: 'prior', min: 0, max: 6, step: 1, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), LAM = [0, 1e-6, 1e-4, 1e-3, 1e-2, 0.1, 1], d = end > 0 ? Math.round(v.d) : at(3) > 0 ? 9 : at(2) > 0 ? 1 + Math.round(8 * at(2)) : 1, L = end > 0 ? LAM[Math.round(tour(end, v.l, v.l > 3 ? 0 : 4))] : at(4) > 0.02 ? 1e-7 * 1e4 ** at(4) : 0, m = FIT(d, L), X = (x) => 200 + x * 165, Y = (y) => 104 - y * 82, curve = Math.max(at(1), end); g.line([[20, 104], [380, 104]], { c: 'soft', w: 1 }); g.line(range(-50, 50).map((i) => [X(i / 50), Y(TRUTH(i / 50))]), { c: 'soft', w: 2, dash: true, upto: at(0) }); FITX.forEach((x, i) => g.dot([X(x), Y(m.y[i])], { c: 'yellow', r: 5, o: clamp(at(0) * 11 - i) })); g.line(range(-204, 200).map((i) => [X(i / 200), clamp(Y(m.f(i / 200)), -20, 200)]), { c: 'blue', w: 2.8, upto: curve }); say(g, `up to power ${d}`, 200, 24, curve, 'blue', 14, 'right', true); say(g, `error on the data ${fix(m.seen, 2)}`, 24, 216, Math.max(at(2), end), 'yellow', 14); say(g, `on fresh points ${fix(m.fresh, 2)}`, 376, 216, Math.max(at(2), end), 'red', 14, 'right'); const ch = Math.max(at(3), end), Q = (e) => 282 - Math.min(e, 0.55) * 95; g.line([[40, 282], [370, 282]], { c: 'soft', w: 1.2, o: ch }); const al = range(1, 9).map((k) => FIT(k, end > 0 ? L : 0)); g.line(al.map((q, i) => [40 + i * 40, Q(q.seen)]), { c: 'yellow', w: 2.2, upto: ch }); g.line(al.map((q, i) => [40 + i * 40, Q(q.fresh)]), { c: 'red', w: 2.2, upto: ch }); g.dot([40 + (d - 1) * 40, Q(m.fresh)], { c: 'red', r: 5, o: ch }); say(g, 'power 1 … 9', 384, 292, ch, 'soft', 11, 'right');
    },
  },
  '35.3': {
    title: 'Two guesses that err in opposite ways',
    beats: [
      { say: 'You want the mean of $f(U)$ for a uniform $U$. A random point high up gives too much, one low down too little.' },
      { say: 'So don’t pair it with another random point. Pair $u$ with its mirror $1 - u$. If one is too high, the other is too low.' },
      { say: 'The average of the pair has variance $\\frac12(\\sigma^2 + \\operatorname{Cov})$. For a rising $f$ the covariance is negative, so the spread shrinks, and the mean is still right.' },
      { say: 'Here are 400 averages of each kind. Same number of calls, much narrower.' },
      { say: 'But for a valley, $u$ and $1 - u$ are equally high. Both err the same way, the pair is one point counted twice, and the variance doubles.' },
      { say: 'So first ask what the errors do together. Switch the curve and move the point.' },
    ],
    controls: [{ id: 'u', label: '$u$', min: 0, max: 1, step: 0.05, value: 0.85 }, { id: 'f', label: 'curve', min: 0, max: 1, step: 1, value: 0, format: (x) => ['rising', 'valley'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), w = end > 0 ? Math.round(v.f) : at(4) > 0.02 ? 1 : 0, u = end > 0 ? tour(end, v.u, 0.15) : mix(0.25, 0.85, at(0)), f = [(x) => x * x, (x) => 4 * (x - 0.5) ** 2][w], X = (x) => 34 + x * 150, Y = (y) => 150 - y * 120, mir = Math.max(at(1), end), hi = Math.max(at(3), end); g.line([[34, 150], [190, 150]], { c: 'soft', w: 1.5 }); g.line(range(0, 40).map((i) => [X(i / 40), Y(f(i / 40))]), { c: 'blue', w: 3, upto: at(4) > 0 && end === 0 ? at(4) : at(0) }); g.line([[34, Y(1 / 3)], [190, Y(1 / 3)]], { c: 'green', w: 1.5, dash: true }); say(g, 'mean ⅓', 194, Y(1 / 3), 1, 'green', 12); [[u, 'yellow', 1], [1 - u, 'pink', mir]].forEach(([x, c, o]) => { g.line([[X(x), Y(1 / 3)], [X(x), Y(f(x))]], { c, w: 3, o }); g.dot([X(x), Y(f(x))], { c, r: 6, o }); }); say(g, 'u', X(u), 164, 1, 'yellow', 14, 'center'); say(g, '1 − u', X(1 - u), 164, mir * (Math.abs(u - 0.5) > 0.12 ? 1 : 0), 'pink', 14, 'center'); say(g, `pair average ${fix((f(u) + f(1 - u)) / 2, 2)}`, 34, 190, mir, 'ink', 14); const cv = Math.max(at(2), end), sg = 4 / 45, co = [-7 / 90, 4 / 45][w]; say(g, `variance ${fix(sg, 3)}`, 34, 220, cv, 'soft', 13); say(g, `covariance ${fix(co, 3)}`, 34, 242, cv, co < 0 ? 'green' : 'red', 13); say(g, `pair: ${fix((sg + co) / 2, 4)}, not ${fix(sg / 2, 4)}`, 34, 266, cv, 'yellow', 14, 'left', true);
      if (hi > 0) [['two free points', 0, 'blue', 120], ['mirror pairs', 1, 'pink', 250]].forEach(([s, k, c, y]) => { const xs = ANTI(w, k), b = Array(24).fill(0); xs.forEach((x) => b[Math.min(23, Math.floor(x * 24))]++); b.forEach((n, i) => g.rect(256 + i * 5.4, y - Math.min(84, n * 0.62) * hi, 4.6, Math.min(84, n * 0.62) * hi, { c, w: 0, fill: 0.8, o: hi })); g.line([[254, y], [388, y]], { c: 'soft', w: 1.2, o: hi }); g.line([[256 + 8 * 5.4, y + 4], [256 + 8 * 5.4, y - 88]], { c: 'green', w: 1.2, dash: true, o: hi }); say(g, s, 388, y + 13, hi, c, 12, 'right'); });
    },
  },
  '35.4': {
    title: 'One coordinate at a time',
    beats: [
      { say: 'You want points from this hill in the plane, but you can’t draw both coordinates at once. One at a time is easy.' },
      { say: 'Hold $y$ still. What is left is a slice of the hill, a law for $x$ alone. Draw $x$ from it: a sideways step.' },
      { say: 'Now hold this $x$ and draw $y$ from its slice: an upright step. That is one round of Gibbs sampling.' },
      { say: 'No step is ever refused. Each redraws one coordinate from its true conditional law, so a point that already follows the hill still does afterwards.' },
      { say: 'After many rounds the corners fill the hill. The first ones, still under the influence of the start, are thrown away.' },
      { say: 'Move the correlation. A narrow slanted hill allows only tiny steps, and the walk crawls.' },
    ],
    controls: [{ id: 'r', label: 'correlation', min: 0, max: 0.98, step: 0.02, value: 0.6 }, { id: 'n', label: 'rounds', min: 1, max: 200, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), r = end > 0 ? v.r : 0.6, k = Math.sqrt(1 - r * r), n = end > 0 ? Math.round(tour(end, v.n, 5)) : 0, S = 44, P = (a, b) => [150 + a * S, 150 - b * S], path = GIBBS(Math.round(r * 100) / 100), upto = end > 0 ? 2 * n : at(4) > 0 ? 4 + Math.round(150 * at(4)) : at(3) > 0 ? 2 + Math.round(2 * at(3)) : at(1) + at(2); [2, 1.3, 0.6].forEach((q) => g.poly(range(0, 40).map((i) => { const t = (i / 40) * 2 * Math.PI; return P(q * Math.cos(t), q * (r * Math.cos(t) + k * Math.sin(t))); }), { c: 'blue', w: 1.5, fill: 0.08, o: at(0) })); g.line([P(-3, 0), P(3, 0)], { c: 'soft', w: 0.8 }); g.line([P(0, -3), P(0, 3)], { c: 'soft', w: 0.8 });
      const whole = Math.floor(upto), many = whole > 8; range(0, whole - 1).forEach((i) => { if (whole > 60 && i < whole - 12) return; g.line([P(...path[i]), P(...path[i + 1])], { c: i % 2 ? 'pink' : 'green', w: many ? 1.2 : 3, o: many ? 0.7 : 1 }); }); if (upto > whole) g.arrow(P(...path[whole]), P(mix(path[whole][0], path[whole + 1][0], upto - whole), mix(path[whole][1], path[whole + 1][1], upto - whole)), { c: whole % 2 ? 'pink' : 'green', w: 3 }); range(1, Math.floor(whole / 2)).forEach((i) => g.dot(P(...path[2 * i]), { c: 'yellow', r: many ? 2.5 : 5 })); g.dot(P(...path[0]), { c: 'red', r: 6 }); say(g, 'start', P(-2, -2)[0], P(0, -2)[1] + 16, 1, 'red', 12, 'center'); const sl = at(1) * (1 - at(2)) * (1 - end), s2 = at(2) * (1 - at(3)) * (1 - end); g.line([P(-3, -2), P(3, -2)], { c: 'yellow', w: 1.2, dash: true, o: sl }); g.line(range(-30, 30).map((i) => [P(i / 10, 0)[0], P(0, -2)[1] - 60 * bell(i / 10, -2 * r, k)]), { c: 'yellow', w: 2, o: sl }); const x1 = path[1][0]; g.line([P(x1, -3), P(x1, 3)], { c: 'yellow', w: 1.2, dash: true, o: s2 }); g.line(range(-30, 30).map((i) => [P(x1, 0)[0] + 60 * bell(i / 10, r * x1, k), P(0, i / 10)[1]]), { c: 'yellow', w: 2, o: s2 }); say(g, 'slice at this y', 296, 238, sl, 'yellow', 13); say(g, 'slice at this x', 296, 60, s2, 'yellow', 13); say(g, 'new x', 296, 100, Math.max(at(1), end), 'green', 13); say(g, 'new y', 296, 122, Math.max(at(2), end), 'pink', 13); say(g, `step ${fix(k, 2)}`, 296, 160, end, 'ink', 14); say(g, `${n} rounds`, 296, 184, end, 'yellow', 14);
    },
  },
  '36.4': {
    title: 'Carrying the weight from worlds to numbers',
    beats: [
      { say: 'A probability space: worlds $\\omega$ with weights that add up to 1. Here eight worlds, three coin tosses.' },
      { say: 'A random variable is a map: it sends each world to a number. Here the number of heads.' },
      { say: 'Let the weight travel along the arrows. What lands on a number is the weight of all worlds sent there: $P_X(B) = P(X^{-1}(B))$.' },
      { say: 'To find the chance of a set $B$ of numbers, look back: which worlds land in $B$? Add their weights. That is why $X^{-1}(B)$ must be an event.' },
      { say: 'Now the worlds can be forgotten. Averages may be taken on either side: $\\sum X(\\omega)P(\\omega) = \\sum x\\,P_X(x)$. Different spaces can push forward to the same law.' },
      { say: 'Move the coin’s bias and the set “at least this many”.' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.1, max: 0.9, step: 0.1, value: 0.5 }, { id: 'b', label: 'at least', min: 0, max: 3, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.2) : 0.5, b = end > 0 ? Math.round(v.b) : 2, W = range(0, 7).map((i) => [4, 2, 1].map((m) => (i & m ? 1 : 0))), wt = (w) => total(w.map(() => 0)) + w.reduce((s, x) => s * (x ? p : 1 - p), 1), Y = (i) => 28 + i * 33, NY = (k) => 242 - k * 62, map = Math.max(at(1), end), mv = Math.max(at(2), end), back = Math.max(at(3), end), acc = [0, 0, 0, 0], col = ['soft', 'blue', 'green', 'yellow']; W.forEach((w, i) => { const k = total(w), q = wt(w), on = back > 0.5 ? k >= b : true, o = clamp(at(0) * 9 - i); say(g, w.map((x) => (x ? 'H' : 'T')).join(''), 24, Y(i), o, on ? 'ink' : 'soft', 14); g.line([[72 + q * 150 + 6, Y(i)], [222, NY(k)]], { c: col[k], w: back > 0.5 && on ? 2.5 : 1.3, o: map * (on ? 0.9 : 0.25) }); g.rect(66, Y(i) - 8, q * 150, 16, { c: col[k], w: 0, fill: 0.8, o: o * (1 - 0.65 * mv) }); const y0 = acc[k]; acc[k] += q; g.rect(mix(66, 250 + y0 * 150, mv), mix(Y(i), NY(k), mv) - 10, q * 150 - 1, 20, { c: col[k], w: 0, fill: 0.85 * (on ? 1 : 0.35), o: mv }); }); range(0, 3).forEach((k) => say(g, String(k), 234, NY(k), map, back > 0.5 && k < b ? 'soft' : 'ink', 17, 'center', true)); say(g, 'worlds', 24, 290, at(0), 'soft', 12); say(g, 'numbers', 214, 276, map, 'soft', 12); say(g, `at least ${b}: ${fix(total(acc.slice(b)), 3)}`, 250, 24, back, 'red', 15, 'left', true); say(g, `mean on both sides ${fix(3 * p, 1)}`, 250, 290, Math.max(at(4), end), 'pink', 13);
    },
  },
  '37.3': {
    title: 'The limit can lose area, never gain it',
    beats: [
      { say: 'Two shapes, taken in turn: odd $n$ gives the left block, even $n$ the right one. Each has area 1.' },
      { say: 'What is always there in the long run? At each point take the lowest height that keeps coming back: the lower limit. Here it is 0 everywhere.' },
      { say: 'So $\\int \\liminf f_n = 0$, but $\\liminf \\int f_n = 1$. Fatou’s lemma: for functions $\\ge 0$, the first is never larger than the second.' },
      { say: 'Why? Let $g_n$ be the lowest of $f_n, f_{n+1}, \\ldots$ at each point. It lies below every one of them, so its area is at most the smallest of theirs.' },
      { say: 'And $g_n$ can only grow with $n$, up to the lower limit. For growing functions area and limit may be swapped: monotone convergence. That is the whole proof.' },
      { say: 'Move the overlap of the blocks. What both share can’t be lost. If functions can be negative, area can also appear from nowhere, so $\\ge 0$ is needed.' },
    ],
    controls: [{ id: 's', label: 'overlap', min: 0, max: 1, step: 0.1, value: 0 }, { id: 'n', label: '$n$', min: 1, max: 8, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, 0.6) : 0, n = end > 0 ? Math.round(v.n) : 1 + Math.floor(at(0) * 4.99), X = (x) => 60 + x * 130, top = 60, A = [0, 1], B = [1 - s, 2 - s], low = Math.max(at(1), end), now = n % 2 ? A : B; g.line([[30, 170], [370, 170]], { c: 'soft', w: 1.5 }); [A, B].forEach(([a, b], i) => { const on = (n % 2 === 1) === (i === 0); g.rect(X(a), top, (b - a) * 130, 110, { c: i ? 'pink' : 'blue', w: 2, fill: on ? 0.35 : 0.04, o: on ? 1 : 0.5 }); }); say(g, `n = ${n}`, X((now[0] + now[1]) / 2), 44, 1, 'ink', 15, 'center', true); const a = Math.max(A[0], B[0]), b = Math.min(A[1], B[1]); g.line([[30, 170], [X(a), 170], ...(s > 0.001 ? [[X(a), top], [X(b), top], [X(b), 170]] : []), [370, 170]], { c: 'yellow', w: 4, upto: low }); say(g, 'yellow: what always stays', 30, 192, low, 'yellow', 13); const f = Math.max(at(2), end); say(g, `area of the lower limit: ${fix(s, 1)}`, 30, 218, f, 'yellow', 15, 'left', true); say(g, 'lowest area in the long run: 1', 30, 242, f, 'blue', 15, 'left', true); const w = at(3) * (1 - at(4)) * (1 - end), m = at(4) * (1 - end); say(g, 'lowest of all from n on ≤ each of them', 30, 272, w, 'ink', 14); say(g, 'lowest from 1 on ≤ from 2 on ≤ from 3 on ≤ …', 30, 272, m, 'green', 14); say(g, `lost: ${fix(1 - s, 1)}`, 30, 272, end, 'red', 15, 'left', true);
    },
  },
  '37.4': {
    title: 'When columns are enough',
    beats: [
      { say: 'Riemann’s way: cut the axis into columns. In each, take the highest and the lowest value. The truth lies between the two sums.' },
      { say: 'Cut finer. For a curve with a few jumps, only the columns with a jump keep a gap. Their total width shrinks to 0, and both sums meet.' },
      { say: 'Now 1 on the rationals, 0 elsewhere. Every column, however thin, has both kinds. High sum 1, low sum 0, for ever. The columns fail.' },
      { say: 'The exact rule: a bounded function on $[a, b]$ can be done with columns just when its jumps form a set of measure 0. Then Riemann and Lebesgue agree.' },
      { say: 'On an endless axis take care. $\\frac{\\sin x}{x}$: the humps shrink, and plus and minus cancel towards $\\frac\\pi2$. But the areas without signs add up to infinity, so Lebesgue’s integral doesn’t exist.' },
      { say: 'Move the number of columns and choose the function.' },
    ],
    controls: [{ id: 'n', label: 'columns', min: 4, max: 80, step: 4, value: 8 }, { id: 'f', label: 'function', min: 0, max: 1, step: 1, value: 0, format: (x) => ['jump', 'dense'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 64) / 4) * 4 : at(2) > 0 ? 8 + 4 * Math.round(12 * at(2)) : 8 + 4 * Math.round(16 * at(1)), dir = end > 0 ? v.f > 0.5 : at(2) > 0.02 && at(3) < 0.5, sinc = at(4) * (1 - end), o = 1 - sinc, jump = 0.55, f = (x) => (x < jump ? 0.35 + 0.8 * x * x : 0.15 + 0.45 * x), X = (x) => 34 + x * 330, Y = (y) => 200 - y * 150; let U = 0, L = 0; if (o > 0) { range(0, n - 1).forEach((i) => { const a = i / n, b = (i + 1) / n, inn = a < jump && jump < b, vs = [f(a), f(b - 1e-9), ...(inn ? [f(jump - 1e-9), f(jump)] : [])], hi = dir ? 1 : Math.max(...vs), lo = dir ? 0 : Math.min(...vs); U += hi / n; L += lo / n; g.rect(X(a), Y(lo), 330 / n - 0.6, 200 - Y(lo), { c: 'blue', w: 0, fill: 0.5, o: o * at(0) }); g.rect(X(a), Y(hi), 330 / n - 0.6, Y(lo) - Y(hi), { c: 'red', w: 0, fill: 0.6, o: o * at(0) }); }); if (dir) { range(0, 82).forEach((i) => { g.dot([X(i / 82), Y(1)], { c: 'yellow', r: 1.5, o }); g.dot([X((i + 0.5) / 82), Y(0)], { c: 'yellow', r: 1.5, o }); }); } else { [[0, jump], [jump, 1]].forEach(([a, b]) => g.line(range(0, 30).map((i) => { const x = a + ((b - a) * i) / 30; return [X(x), Y(f(i === 30 ? b - 1e-9 : x))]; }), { c: 'yellow', w: 2.5, o })); } g.line([[34, 200], [366, 200]], { c: 'soft', w: 1.5, o }); say(g, `${n} columns`, 34, 24, o, 'soft', 13); say(g, `low sum ${fix(L, 3)}`, 34, 226, o * at(0), 'blue', 14, 'left', true); say(g, `high sum ${fix(U, 3)}`, 170, 226, o * at(0), 'red', 14, 'left', true); say(g, `gap ${fix(U - L, 3)}`, 366, 226, o * at(0), 'ink', 14, 'right'); const rule = at(3) * (1 - end); say(g, 'jumps: one point, measure 0, so columns work', 34, 256, o * rule, 'green', 14); }
      if (sinc > 0) { const Z = (x) => 24 + x * 11.4, H = (y) => 120 - y * 90; g.line([[24, 120], [384, 120]], { c: 'soft', w: 1.5, o: sinc }); g.area((q) => { const x = (q - 24) / 11.4; return H(x < 1e-6 ? 1 : Math.sin(x) / x); }, 24, 24 + 355 * sinc, { base: 120, c: 'blue', fill: 0.4, o: sinc }); g.line(range(0, 310).map((i) => { const x = i / 10; return [Z(x), H(x ? Math.sin(x) / x : 1)]; }), { c: 'yellow', w: 2.4, upto: sinc }); const T = 31 * sinc, N = 1200; let s = 0, a = 0; for (let i = 0; i < N; i++) { const x = ((i + 0.5) * T) / N, y = Math.sin(x) / x; s += (y * T) / N; a += (Math.abs(y) * T) / N; } say(g, `with signs: ${fix(s, 2)}, going to 1.57`, 34, 200, sinc, 'green', 15, 'left', true); say(g, `without signs: ${fix(a, 2)}, growing for ever`, 34, 228, sinc, 'red', 15, 'left', true); }
    },
  },
  '38.3': {
    title: 'Two right answers must agree',
    beats: [
      { say: 'The conditional expectation is defined by a test: for every event $G$ you can see, the guess and $X$ have the same total over $G$. Could two different guesses pass?' },
      { say: 'Say $Y$ and $Z$ both pass. Here they are, and they seem to differ on some patches.' },
      { say: 'Look at the set $G$ where $Y > Z$. Both guesses use only what you can see, so $G$ is an event you can see. So the test applies to $G$.' },
      { say: 'It gives $\\int_G Y = \\int_G X = \\int_G Z$, so $\\int_G (Y - Z) = 0$. But on $G$ the difference is positive everywhere.' },
      { say: 'A positive function with integral 0 leaves only one way out: $G$ has probability 0. The same for $Z > Y$. So $Y = Z$ almost surely.' },
      { say: '“Almost” stays: on a set of probability 0 you may change the guess, and no test will notice. Move the width of the patch and see the test fail by just that much.' },
    ],
    controls: [{ id: 'w', label: 'width of the patch', min: 0, max: 0.4, step: 0.05, value: 0.25 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), w = end > 0 ? tour(end, v.w, 0) : mix(0.25, 0, at(4)), X = (x) => 30 + x * 340, Y = (y) => 190 - y * 130, base = (x) => 0.45 + 0.22 * Math.sin(5 * x), a = 0.42, dz = 0.3, z = Math.max(at(1), end), gset = Math.max(at(2), end), diff = Math.max(at(3), end), pts = (f) => range(0, 100).map((i) => [X(i / 100), Y(f(i / 100))]), patch = [[X(a), Y(base(a))], [X(a), Y(base(a) + dz)], ...range(0, 20).map((i) => { const x = a + (w * i) / 20; return [X(x), Y(base(x) + dz)]; }), [X(a + w), Y(base(a + w))]]; g.line([[24, 190], [376, 190]], { c: 'soft', w: 1.5 }); const u = pool(3830); range(0, 139).forEach((i) => g.dot([X(u[i]), Y(clamp(base(u[i]) + (u[200 + i] - 0.5) * 0.7, 0.02, 1.2))], { c: 'soft', r: 2, o: 0.6 * clamp(at(0) * 150 - i) })); say(g, 'X', 24, 24, at(0), 'soft', 14); g.line(pts(base), { c: 'blue', w: 3.5, upto: at(0) }); say(g, 'Z', 44, 24, at(0), 'blue', 15, 'left', true); if (w > 0.001) { if (diff > 0) g.poly([...patch, ...range(0, 20).map((i) => { const x = a + w - (w * i) / 20; return [X(x), Y(base(x))]; })], { c: 'red', w: 0, fill: 0.45, o: diff }); g.line(patch, { c: 'yellow', w: 2.6, upto: z }); g.line([[X(a), 200], [X(a + w), 200]], { c: 'green', w: 6, o: gset }); say(g, 'G: here Y > Z', X(a + w / 2), 214, gset, 'green', 14, 'center'); } say(g, 'Y', 66, 24, z, 'yellow', 15, 'left', true); say(g, `total of Y − Z over G: ${fix(w * dz, 3)}`, 30, 242, diff, 'red', 15, 'left', true); say(g, 'the test demands 0', 376, 242, diff, 'ink', 13, 'right'); const l = Math.max(at(4), end); say(g, w < 0.001 ? 'G has probability 0: Y = Z almost surely' : `G has probability ${fix(w, 2)}, so Y fails the test`, 30, 272, l, w < 0.001 ? 'green' : 'yellow', 14, 'left', true);
    },
  },
  '38.4': {
    title: 'One measure as a stretched copy of another',
    beats: [
      { say: 'Two ways to weigh the same line: $P$ is even, $Q$ is tilted. Can $Q$ be written as $P$ with a density in front?' },
      { say: 'On a small piece, compare the weights: $\\frac{Q(\\text{piece})}{P(\\text{piece})}$. Cut finer and finer. The steps settle on a curve $L = \\frac{dQ}{dP}$.' },
      { say: 'Then $Q(A) = \\int_A L\\,dP$ for every event. Ratio times $P$-weight gives $Q$-weight, piece by piece.' },
      { say: 'What can go wrong? A piece with $P$-weight 0 but $Q$-weight above 0: the ratio is infinite there. The Radon-Nikodym theorem: this is the only obstacle.' },
      { say: 'Now conditional expectation comes for free. Take $Q(G) = \\int_G X\\,dP$, but only for events $G$ you can see. Its density, made from visible things alone, is $E[X \\mid \\mathcal G]$.' },
      { say: 'Move the cut and the pieces. The area under $L$ up to the cut is $Q$’s weight there.' },
    ],
    controls: [{ id: 'c', label: 'cut', min: 0, max: 1, step: 0.05, value: 0.6 }, { id: 'n', label: 'pieces', min: 2, max: 32, step: 2, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(v.n) : at(2) > 0 ? 32 : 4 + 2 * Math.round(14 * at(1)), c = end > 0 ? tour(end, v.c, 0.2) : 0.6, Fq = (x) => x * x * (3 - 2 * x) * 0.6 + 0.4 * x * x, L = (x) => 0.6 * (6 * x - 6 * x * x) + 0.8 * x, X = (x) => 34 + x * 330, Y = (y) => 220 - y * 78, step = Math.max(at(1), end), ar = Math.max(at(2), end), bad = at(3) * (1 - at(4)) * (1 - end), ce = at(4) * (1 - end); [['P', (a, b) => b - a, 'blue', 40], ['Q', (a, b) => Fq(b) - Fq(a), 'yellow', 72]].forEach(([s, f, col, y]) => { say(g, s, 22, y, at(0), col, 15, 'center', true); range(0, 7).forEach((i) => { const a = i / 8, b = (i + 1) / 8, o = clamp(at(0) * 9 - i); g.rect(X(a) + 1, y - 13, 330 / 8 - 2, 26, { c: col, w: 1, fill: clamp(f(a, b) * 4.2), o }); say(g, fix(f(a, b), 3), X((a + b) / 2), y, o, 'ink', 11.5, 'center'); }); }); g.line([[34, 220], [370, 220]], { c: 'soft', w: 1.5, o: step }); range(0, n - 1).forEach((i) => { const a = i / n, b = (i + 1) / n, q = (Fq(b) - Fq(a)) * n, inn = ar > 0 && (a + b) / 2 < c; g.rect(X(a), Y(q), 330 / n - 0.8, 220 - Y(q), { c: inn ? 'yellow' : 'green', w: 0, fill: inn ? 0.65 : 0.3, o: step * (1 - ce * 0.6) }); }); g.line(range(0, 60).map((i) => [X(i / 60), Y(L(i / 60))]), { c: 'green', w: 2.6, upto: step }); say(g, 'L = dQ/dP', 36, 100, step, 'green', 14, 'left', true); g.line([[X(c), 112], [X(c), 224]], { c: 'red', w: 2, dash: true, o: ar }); say(g, `up to ${fix(c, 2)}: area ${fix(Fq(c), 3)} = Q-weight`, 34, 246, ar, 'yellow', 15, 'left', true); g.rect(X(1) - 14, 104, 14, 116, { c: 'red', w: 2, fill: 0.5, o: bad }); say(g, 'P-weight 0, Q-weight 0.1: no ratio', 34, 274, bad, 'red', 14); if (ce > 0) { range(0, 3).forEach((i) => { const a = i / 4, b = (i + 1) / 4, q = (Fq(b) - Fq(a)) * 4; g.line([[X(a), Y(q)], [X(b), Y(q)]], { c: 'pink', w: 4, o: ce }); }); say(g, 'if only quarters can be seen: a step on each', 34, 274, ce, 'pink', 14); }
    },
  },
  '39.4': {
    title: 'Two endless sums that carry the book',
    beats: [
      { say: 'Halve what is left, for ever: $\\frac12 + \\frac14 + \\frac18 + \\cdots$. The bar fills up and never overflows. The sum is 1.' },
      { say: 'For any ratio $r$ write $S = 1 + r + r^2 + \\cdots + r^n$ and below it $rS$, moved by one place. Nearly all terms match.' },
      { say: 'Subtract: only the first and the last survive. $S - rS = 1 - r^{n+1}$, so $S = \\frac{1 - r^{n+1}}{1 - r}$. For $|r| < 1$ the last term dies: $\\frac{1}{1 - r}$.' },
      { say: 'The second one: $1 + x + \\frac{x^2}{2!} + \\frac{x^3}{3!} + \\cdots$. Each term is the one before times $\\frac xk$. At first they may grow, but once $k > x$ they shrink, and faster and faster.' },
      { say: 'Its slope is itself: each term’s slope is the term before. So it is $e^x$, for every $x$. That is why Poisson chances, $e^{-\\lambda}\\frac{\\lambda^k}{k!}$, add up to 1.' },
      { say: 'Move the ratio. Near 1 the first sum gets large, and at 1 it breaks.' },
    ],
    controls: [{ id: 'r', label: 'ratio $r$', min: 0.1, max: 0.95, step: 0.05, value: 0.5 }, { id: 'n', label: 'last power', min: 1, max: 30, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), half = 1 - Math.max(at(1), end), tele = at(1) * (1 - at(3)) * (1 - end), ex = at(3) * (1 - end), col = ['blue', 'green', 'yellow', 'pink', 'red']; if (half > 0) { g.rect(30, 90, 340, 60, { c: 'soft', w: 2, fill: 0, o: half }); let x = 0; range(1, 9).forEach((k) => { const w = 340 / 2 ** k, o = half * clamp(at(0) * 10 - k); g.rect(30 + x, 90, w, 60, { c: col[k % 5], w: 0, fill: 0.7, o }); if (k < 4) say(g, `1/${2 ** k}`, 30 + x + w / 2, 120, o, 'ink', 14, 'center'); x += w; }); } if (tele > 0) { const s = Math.max(at(2), 0), T = ['1', 'r', 'r²', 'r³', '…', 'rⁿ']; T.forEach((t, i) => { const gone = i > 0 ? s : 0; g.rect(70 + i * 44, 80, 40, 34, { c: 'blue', w: 1.5, fill: 0.25 * (1 - gone), o: tele * (1 - 0.75 * gone) }); say(g, t, 90 + i * 44, 97, tele * (1 - 0.75 * gone), 'ink', 15, 'center'); }); ['r', 'r²', 'r³', '…', 'rⁿ', 'rⁿ⁺¹'].forEach((t, i) => { const gone = i < 5 ? s : 0; g.rect(114 + i * 44, 130, 40, 34, { c: 'red', w: 1.5, fill: 0.25 * (1 - gone), o: tele * (1 - 0.75 * gone) }); say(g, t, 134 + i * 44, 147, tele * (1 - 0.75 * gone), 'ink', 15, 'center'); }); say(g, 'S', 50, 97, tele, 'blue', 17, 'center', true); say(g, 'rS', 50, 147, tele, 'red', 17, 'center', true); g.tex('S - rS = 1 - r^{\\,n+1}', [200, 212], { size: 19, o: tele * s }); }
      if (ex > 0) { const x = 3, T = [1]; for (let k = 1; k < 12; k++) T.push((T[k - 1] * x) / k); T.forEach((t, k) => { const h = t * 24; g.rect(30 + k * 29, 180 - h, 23, h, { c: col[k % 5], w: 0, fill: 0.75, o: ex * clamp(at(3) * 13 - k) }); say(g, String(k), 41 + k * 29, 192, ex, 'soft', 12, 'center'); }); g.line([[24, 180], [380, 180]], { c: 'soft', w: 1.5, o: ex }); say(g, 'terms for x = 3', 380, 40, ex, 'soft', 13, 'right'); say(g, `sum of these ${fix(total(T), 3)}, e³ = 20.086`, 30, 226, ex, 'yellow', 15, 'left', true); const sl = at(4); range(1, 5).forEach((k) => g.arrow([41 + k * 29, 204], [18 + k * 29, 204], { c: 'green', w: 2, o: ex * clamp(sl * 6 - k) })); say(g, 'slope of each term: the one before', 30, 256, ex * sl, 'green', 14); }
      if (end > 0) { const r = tour(end, v.r, 0.9), n = Math.round(v.n), S = (1 - r ** (n + 1)) / (1 - r), sc = 330 / Math.max(2.2, 1 / (1 - r)); let x = 0; range(0, n).forEach((k) => { const w = r ** k * sc; g.rect(30 + x, 80, Math.max(0.5, w - 1), 50, { c: col[k % 5], w: 0, fill: 0.75, o: end }); x += w; }); g.line([[30 + sc / (1 - r), 66], [30 + sc / (1 - r), 144]], { c: 'red', w: 2.5, dash: true, o: end }); say(g, `sum so far ${fix(S, 3)}`, 30, 180, end, 'blue', 16, 'left', true); say(g, `in the end 1 ÷ ${fix(1 - r, 2)} = ${fix(1 / (1 - r), 3)}`, 30, 208, end, 'red', 16, 'left', true); say(g, `still missing ${fix(1 / (1 - r) - S, 3)}`, 30, 236, end, 'ink', 14); }
    },
  },
  '39.5': {
    title: 'To compare two sets, chase one element',
    beats: [
      { say: 'Is $A \\setminus (B \\cap C)$ the same as $(A \\setminus B) \\cup (A \\setminus C)$? Pictures persuade, but there is a sure way.' },
      { say: 'Take a single element. For it, only three things matter: is it in $A$, in $B$, in $C$? That makes $2 \\cdot 2 \\cdot 2 = 8$ kinds of element, the 8 regions.' },
      { say: 'Test each kind on both sides. If both sides always agree, the sets are equal. “Not in both” is “missing from at least one”: that is De Morgan.' },
      { say: 'The same trick counts. How often is an element counted in $|A| + |B| + |C|$? Once for each set it lies in: 1, 2 or 3 times.' },
      { say: 'Take off the pairs, add back the triple: $3 - 3 + 1 = 1$, $2 - 1 = 1$, $1$. Everyone is counted once. That proves inclusion and exclusion.' },
      { say: 'Choose a kind of element and follow it through the count.' },
    ],
    controls: [{ id: 'a', label: 'in A', min: 0, max: 1, step: 1, value: 1, format: (x) => ['no', 'yes'][x] }, { id: 'b', label: 'in B', min: 0, max: 1, step: 1, value: 1, format: (x) => ['no', 'yes'][x] }, { id: 'c', label: 'in C', min: 0, max: 1, step: 1, value: 0, format: (x) => ['no', 'yes'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), O = { A: [90, 84], B: [146, 84], C: [118, 132] }, spot = ([a, b, c]) => ({ '000': [36, 172], '100': [68, 72], '010': [168, 72], '001': [118, 164], '110': [118, 64], '101': [82, 118], '011': [154, 118], '111': [118, 102] })[`${a}${b}${c}`], K = range(0, 7).map((i) => [(i >> 2) & 1, (i >> 1) & 1, i & 1]).reverse(), pick = end > 0 ? [v.a, v.b, v.c].map((x) => (x > 0.5 ? 1 : 0)) : null; [['A', 'blue'], ['B', 'green'], ['C', 'pink']].forEach(([s, c], i) => { g.circle(O[s], 50, { c, w: 2.2, fill: 0.12, o: clamp(at(0) * 4 - i) }); say(g, s, O[s][0] + [-44, 44, 48][i], O[s][1] + [-44, -44, 30][i], clamp(at(0) * 4 - i), c, 16, 'center', true); }); const kinds = Math.max(at(1), end), test = at(2) * (1 - at(3)) * (1 - end), cnt = Math.max(at(3), end), fin = Math.max(at(4), end); K.forEach((k, i) => { const me = pick ? k.join('') === pick.join('') : false, o = kinds * clamp(kinds * 9 - i) * (pick && !me ? 0.3 : 1); g.dot(spot(k), { c: me ? 'red' : 'yellow', r: me ? 8 : 5, o }); const y = 40 + i * 23; if (kinds > 0) { say(g, k.map((x, j) => (x ? 'ABC'[j] : '·')).join(' '), 226, y, o, 'ink', 14); const l = k[0] && !(k[1] && k[2]), r = (k[0] && !k[1]) || (k[0] && !k[2]); if (test > 0) { const t = test * clamp(at(2) * 9 - i); say(g, l ? 'in' : 'out', 300, y, t, l ? 'green' : 'soft', 14, 'center'); say(g, r ? 'in' : 'out', 356, y, t, r ? 'green' : 'soft', 14, 'center'); } const m = total(k); if (cnt > 0) { say(g, String(m), 290, y, cnt * (pick && !me ? 0.3 : 1), 'yellow', 14, 'center'); say(g, `− ${C(m, 2)} + ${C(m, 3)}`, 326, y, fin * (pick && !me ? 0.3 : 1), 'soft', 14, 'center'); say(g, `= ${m - C(m, 2) + C(m, 3)}`, 372, y, fin * (pick && !me ? 0.3 : 1), 'green', 14, 'center', true); } } }); say(g, 'left', 300, 18, test, 'soft', 12, 'center'); say(g, 'right', 356, 18, test, 'soft', 12, 'center'); say(g, 'times counted', 290, 18, cnt * (1 - fin), 'soft', 12, 'center'); say(g, 'singles − pairs + triple', 316, 18, fin, 'soft', 12, 'center'); say(g, 'both columns agree: the sets are equal', 20, 246, test, 'green', 14); if (pick) { const m = total(pick); say(g, m ? `lies in ${m}: ${m} − ${C(m, 2)} + ${C(m, 3)} = 1, counted once` : 'lies in none: never counted', 20, 246, end, 'red', 15, 'left', true); }
    },
  },
  '40.4': {
    title: 'The way up from where you stand',
    beats: [
      { say: 'A hill over the plane, drawn by its rings of equal height. You stand at the red dot. Which way is steepest?' },
      { say: 'Measure two slopes: one step in $x$ with $y$ held still, and one in $y$ with $x$ held still. These are the partial derivatives.' },
      { say: 'Put them into one arrow, the gradient. A small step $(a, b)$ changes the height by about $a f_x + b f_y$: the dot product of step and arrow.' },
      { say: 'A dot product is largest when both point the same way, and 0 at a right angle. So the arrow points straight up the hill, at a right angle to the ring.' },
      { say: 'Follow the arrow in small steps, and you climb. At the top it has length 0. Setting both slopes to 0 finds it at once, and learning by gradient does it step by step.' },
      { say: 'Turn your step and compare the change with the arrow.' },
    ],
    controls: [{ id: 't', label: 'direction', min: 0, max: 360, step: 10, value: 150 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), F = (x, y) => 9 - (x - 1) ** 2 - 2 * (y - 0.6) ** 2, G = (x, y) => [-2 * (x - 1), -4 * (y - 0.6)], S = 50, P = (x, y) => [140 + x * S, 160 - y * S], q = [-0.9, -0.5], d = G(...q), L = Math.hypot(...d), gr = Math.max(at(2), end), sl = Math.max(at(1), end); range(1, 6).forEach((k) => { const r = 0.45 * k; g.poly(range(0, 48).map((i) => { const t = (i / 48) * 2 * Math.PI; return P(1 + r * Math.cos(t), 0.6 + (r / Math.SQRT2) * Math.sin(t)); }), { c: 'blue', w: 1.6, fill: 0.05, o: clamp(at(0) * 7 - k) }); }); g.dot(P(1, 0.6), { c: 'green', r: 4, o: at(0) }); g.dot(P(...q), { c: 'red', r: 6 }); const u = 0.19; g.arrow(P(...q), P(q[0] + d[0] * u * sl, q[1]), { c: 'yellow', w: 3, o: sl * (1 - at(3) * (1 - end) * 0.5) }); g.arrow(P(...q), P(q[0], q[1] + d[1] * u * sl), { c: 'pink', w: 3, o: sl }); say(g, `slope in x: ${fix(d[0], 1)}`, 240, 242, sl, 'yellow', 14); say(g, `slope in y: ${fix(d[1], 1)}`, 240, 262, sl, 'pink', 14); g.arrow(P(...q), P(q[0] + d[0] * u * gr, q[1] + d[1] * u * gr), { c: 'red', w: 4, o: gr }); say(g, 'gradient: both', 240, 283, gr, 'red', 14, 'left', true); const ra = at(3) * (1 - at(4)) * (1 - end); g.line([P(q[0] - d[1] * u, q[1] + d[0] * u), P(q[0] + d[1] * u, q[1] - d[0] * u)], { c: 'green', w: 2.5, dash: true, o: ra }); say(g, 'along the ring: no change', 20, 284, ra, 'green', 14); const cl = at(4) * (1 - end); if (cl > 0) { let p = [...q]; range(1, 12).forEach((i) => { const e = G(...p), n = [p[0] + 0.12 * e[0], p[1] + 0.12 * e[1]]; g.line([P(...p), P(...n)], { c: 'yellow', w: 3, o: clamp(cl * 13 - i) }); g.dot(P(...n), { c: 'yellow', r: 3.5, o: clamp(cl * 13 - i) }); p = n; }); } if (end > 0) { const t = (tour(end, v.t, 330) * Math.PI) / 180, s = [Math.cos(t), Math.sin(t)]; g.arrow(P(...q), P(q[0] + s[0] * 1.1, q[1] + s[1] * 1.1), { c: 'ink', w: 3, o: end }); const ch = s[0] * d[0] + s[1] * d[1]; say(g, `change per unit step ${fix(ch, 2)}`, 20, 262, end, ch > 0 ? 'green' : 'red', 15, 'left', true); say(g, `largest possible: ${fix(L, 2)}`, 20, 284, end, 'red', 13); } void F;
    },
  },
  '40.5': {
    title: 'Two ways to redraw an area',
    beats: [
      { say: 'What is the area under $x e^{-x^2}$ from 0 on? Hard to see. But notice $x$ next to $x^2$: nearly the slope of the inner part.' },
      { say: 'Substitution: measure along $u = x^2$ instead. A strip of width $dx$ becomes $2x\\,dx$ wide, so its height is divided by $2x$. The curve becomes $\\frac12 e^{-u}$, and the area is $\\frac12$.' },
      { say: 'It is the same step as changing a random variable: stretch the axis, thin the height, keep each strip’s area.' },
      { say: 'By parts: a rectangle with sides $u$ and $v$, both growing. Its growth has two parts: a strip $u\\,dv$ on one side, a strip $v\\,du$ on the other.' },
      { say: 'So $\\int u\\,dv + \\int v\\,du$ is the whole rectangle, and $\\int u\\,dv = uv - \\int v\\,du$. You trade one area for the other, and hope that it is easier.' },
      { say: 'Example: $\\int_0^T x e^{-x} dx$, the mean of a wait. By parts it becomes $\\int e^{-x}dx$ minus a corner that dies. Move $T$: the area goes to 1.' },
    ],
    controls: [{ id: 't', label: '$T$', min: 0, max: 8, step: 0.25, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), sub = 1 - Math.max(at(3), end), part = at(3) * (1 - end), two = Math.max(at(1), 0); if (sub > 0) { const X = (x) => 34 + x * 120, Y = (y) => 130 - y * 190, U = (u) => 34 + u * 66, V = (y) => 268 - y * 190, h = 0.2; g.line([[34, 130], [380, 130]], { c: 'soft', w: 1.5, o: sub }); g.line(range(0, 70).map((i) => [X(i * 0.04), Y(i * 0.04 * Math.exp(-((i * 0.04) ** 2)))]), { c: 'blue', w: 3, upto: at(0), o: sub }); say(g, 'x', 384, 130, sub, 'soft', 13); g.line([[34, 268], [380, 268]], { c: 'soft', w: 1.5, o: sub * two }); say(g, 'u', 384, 268, sub * two, 'soft', 13); range(0, 10).forEach((i) => { const a = i * h, b = a + h, m = (a + b) / 2, y = m * Math.exp(-m * m), o = sub * clamp(two * 12 - i), hot = at(2) > 0 && i === 4, c = hot ? 'yellow' : i % 2 ? 'green' : 'blue'; g.rect(X(a), Y(y), h * 120 - 1, 130 - Y(y), { c, w: 0, fill: 0.6, o }); const A = a * a, B = b * b; if (B < 5.2) g.rect(U(A), V((y * h) / (B - A)), (B - A) * 66 - 1, 268 - V((y * h) / (B - A)), { c, w: 0, fill: 0.6, o }); }); g.line(range(0, 100).map((i) => [U(i * 0.052), V(0.5 * Math.exp(-i * 0.052))]), { c: 'yellow', w: 2.5, upto: two, o: sub }); say(g, 'the same strip, same area', 380, 178, sub * at(2), 'yellow', 14, 'right'); g.arrow([X(0.9), 136], [U(0.81), 176], { c: 'yellow', w: 2, o: sub * at(2) }); }
      if (part > 0) { const X = (x) => 60 + x * 230, Y = (y) => 250 - y * 190, cv = (t) => [X(t), Y(t ** 1.8)]; const q = part; g.rect(60, Y(1), 230, 190, { c: 'soft', w: 2, fill: 0, o: part }); g.poly([...range(0, 30).map((i) => cv((i / 30) * q)), [X(q), 250]], { c: 'pink', w: 0, fill: 0.45, o: part }); g.poly([...range(0, 30).map((i) => cv((i / 30) * q)), [X(0), Y(q ** 1.8)]], { c: 'green', w: 0, fill: 0.45, o: part }); g.line(range(0, 30).map((i) => cv((i / 30) * q)), { c: 'yellow', w: 3, o: part }); say(g, 'v du', X(0.72), 226, part, 'pink', 16, 'center', true); say(g, 'u dv', X(0.3), Y(0.62), part, 'green', 16, 'center', true); say(g, 'u', X(0.5), 264, part, 'soft', 14, 'center'); say(g, 'v', 46, 150, part, 'soft', 14, 'center'); say(g, 'green + pink = the rectangle uv', 60, 40, at(4) * part, 'ink', 14); }
      if (end > 0) { const T = tour(end, v.t, 8), X = (x) => 34 + x * 42, Y = (y) => 160 - y * 330; g.line([[34, 160], [380, 160]], { c: 'soft', w: 1.5, o: end }); range(0, 8).forEach((k) => say(g, String(k), X(k), 172, end, 'soft', 12, 'center')); g.area((p) => { const x = (p - 34) / 42; return Y(x * Math.exp(-x)); }, X(0), X(T), { base: 160, c: 'yellow', fill: 0.5, o: end }); g.line(range(0, 80).map((i) => [X(i / 10), Y((i / 10) * Math.exp(-i / 10))]), { c: 'blue', w: 3, o: end }); say(g, `corner −T e⁻ᵀ = ${fix(-T * Math.exp(-T), 3)}`, 34, 206, end, 'red', 15); say(g, `new integral 1 − e⁻ᵀ = ${fix(1 - Math.exp(-T), 3)}`, 34, 230, end, 'green', 15); say(g, `area ${fix(1 - (1 + T) * Math.exp(-T), 3)}`, 34, 258, end, 'yellow', 17, 'left', true); }
    },
  },
  '40.6': {
    title: 'Lists that point the same way',
    beats: [
      { say: 'A vector is a list of numbers, and also an arrow. Here $a = (3, 1)$ and $b = (1, 2)$.' },
      { say: 'The dot product multiplies place by place and adds: $3 \\cdot 1 + 1 \\cdot 2 = 5$. An average is one, too: chances dotted with values.' },
      { say: 'What does it measure? Drop $b$ straight onto the line of $a$. The shadow’s length times the length of $a$ is again 5.' },
      { say: 'So $a \\cdot b = |a||b|\\cos\\theta$: positive if they point roughly the same way, 0 at a right angle, negative if they are opposed.' },
      { say: 'The shadow is the point on the line nearest to $b$: what is left stands at a right angle. This is the same picture as “best guess” and “error”.' },
      { say: 'And divided by both lengths, it is the cosine. For lists with mean 0 that is the correlation. Turn $b$.' },
    ],
    controls: [{ id: 't', label: 'direction of $b$', min: 0, max: 360, step: 5, value: 65 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), S = 46, O = [150, 170], a = [3, 1], th = end > 0 ? (tour(end, v.t, 250) * Math.PI) / 180 : Math.atan2(2, 1), b = [Math.sqrt(5) * Math.cos(th), Math.sqrt(5) * Math.sin(th)], P = (x) => [O[0] + x[0] * S, O[1] - x[1] * S], dot = a[0] * b[0] + a[1] * b[1], s = dot / 10, sh = Math.max(at(2), end), pr = [a[0] * s, a[1] * s]; range(-3, 3).forEach((k) => { g.line([P([-3, k]), P([3.4, k])], { c: 'soft', w: 0.5, o: Math.abs(k) < 3 ? 0.5 : 0 }); g.line([P([k, -2.4]), P([k, 3])], { c: 'soft', w: 0.5, o: 0.5 }); }); g.line([P([-3, -1]), P(a)], { c: 'blue', w: 1.2, dash: true, o: sh }); g.line([P(b), P(pr)], { c: 'red', w: 2, dash: true, o: sh }); g.line([O, P(pr)], { c: 'yellow', w: 8, o: 0.75 * sh }); g.arrow(O, P(a), { c: 'blue', w: 3.5, upto: clamp(at(0) * 2), o: 1 }); g.arrow(O, P(b), { c: 'green', w: 3.5, upto: clamp(at(0) * 2 - 1), o: clamp(at(0) * 4 - 2) }); say(g, 'a', P(a)[0] + 10, P(a)[1], at(0), 'blue', 17, 'left', true); say(g, 'b', P(b)[0] + 12 * Math.cos(th), P(b)[1] - 13 * Math.sin(th), at(0), 'green', 17, 'center', true); const X = 304, d = Math.max(at(1), end); say(g, `${fix(a[0] * b[0], 1)} ${b[1] < 0 ? '−' : '+'} ${fix(Math.abs(a[1] * b[1]), 1)}`, X, 180, d, 'ink', 14); say(g, `= ${fix(dot, 1)}`, X, 200, d, dot > 0.05 ? 'yellow' : dot < -0.05 ? 'red' : 'ink', 17, 'left', true); say(g, `shadow ${fix(dot / Math.sqrt(10), 2)}`, X, 224, sh, 'yellow', 13); say(g, `cosine ${fix(dot / Math.sqrt(50), 2)}`, X, 246, Math.max(at(3), end), 'green', 13); if (at(4) > 0) { const r = P(pr), q = 9, L = Math.sqrt(10), sg = Math.sign(-a[1] * b[0] + a[0] * b[1]) || 1, e1 = [(-a[0] / L) * q, (a[1] / L) * q], e2 = [((-a[1] * sg) / L) * q, ((-a[0] * sg) / L) * q]; g.line([[r[0] + e1[0], r[1] + e1[1]], [r[0] + e1[0] + e2[0], r[1] + e1[1] + e2[1]], [r[0] + e2[0], r[1] + e2[1]]], { c: 'red', w: 2, o: at(4) }); say(g, 'red: the error, at a right angle', 20, 18, at(4), 'red', 13); }
    },
  },
  '40.7': {
    title: 'An endless tail with a finite area',
    beats: [
      { say: 'Can a region that never ends have a finite area? Under $\\frac{1}{x^2}$, from 1 on, cut the axis at 2, 4, 8, 16.' },
      { say: 'Each piece is twice as long as the one before, but only a quarter as high. So its area is half: $\\frac12, \\frac14, \\frac18, \\ldots$. The total is 1.' },
      { say: 'Now $\\frac1x$. Twice as long, half as high: every piece has the same area, 0.69. Endlessly many of them: infinite.' },
      { say: 'So being small isn’t enough. The height must fall faster than $\\frac1x$: with $\\frac{1}{x^p}$, exactly for $p > 1$.' },
      { say: 'That decides which moments exist. A mean weighs the density with $x$, which costs one power. A tail like $\\frac{1}{x^2}$ has area 1 but no mean. An exponential tail beats every power.' },
      { say: 'Move the power and count the pieces.' },
    ],
    controls: [{ id: 'p', label: 'power', min: 0.6, max: 3, step: 0.1, value: 2 }, { id: 'n', label: 'pieces', min: 1, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 1) : mix(mix(mix(2, 1, at(2)), 1.5, at(3)), 2, at(4)), n = end > 0 ? Math.round(v.n) : 4, X = (x) => 24 + (x - 1) * 23.6, Y = (y) => 140 - y * 118, area = (k) => (Math.abs(p - 1) < 1e-9 ? Math.log(2) : (2 ** ((k + 1) * (1 - p)) - 2 ** (k * (1 - p))) / (1 - p)), col = ['blue', 'green', 'yellow', 'pink'], A = Math.max(at(1), end), cut = at(0), an = range(0, end > 0 ? n - 1 : 7).map(area), tot = total(an); g.line([[24, 140], [384, 140]], { c: 'soft', w: 1.5 }); range(0, 3).forEach((k) => { const a = 2 ** k, b = Math.min(2 ** (k + 1), 16); g.poly([[X(a), 140], ...range(0, 24).map((i) => { const x = a + ((b - a) * i) / 24; return [X(x), Y(x ** -p)]; }), [X(b), 140]], { c: col[k], w: 0, fill: 0.55, o: clamp(cut * 5 - k) }); say(g, String(b), X(b), 153, clamp(cut * 5 - k), 'soft', 12, 'center'); }); g.line(range(0, 100).map((i) => { const x = 1 + i * 0.15; return [X(x), Y(x ** -p)]; }), { c: 'ink', w: 2.4 }); say(g, '1', X(1), 153, 1, 'soft', 12, 'center'); say(g, `1 over x to the power ${fix(p, 1)}`, 384, 26, 1, 'ink', 15, 'right', true); an.forEach((q, k) => { const w = end > 0 ? 340 / Math.max(n, 4) : 42, h = Math.min(56, q * 56); g.rect(26 + k * w, 238 - h, w - 4, h, { c: col[k % 4], w: 0, fill: 0.7, o: A * clamp(A * 10 - k + (end > 0 ? 9 : 0)) }); if (w > 27) say(g, fix(q, 2), 26 + k * w + w / 2 - 2, 249, A * clamp(A * 10 - k + (end > 0 ? 9 : 0)), 'soft', 12, 'center'); }); say(g, 'area of each piece', 26, 172, A, 'soft', 12); const co = Math.max(at(3), end); say(g, p > 1.0001 ? `all pieces together: ${fix(1 / (p - 1), 2)}` : 'all pieces together: infinite', 26, 276, Math.max(A * 0.999, co), p > 1.0001 ? 'green' : 'red', 16, 'left', true); say(g, `${an.length} pieces: ${fix(tot, 2)}`, 384, 276, end, 'ink', 14, 'right'); const m = at(4) * (1 - end); say(g, '1/x² has area, but x · 1/x² = 1/x has none', 384, 56, m, 'yellow', 13, 'right');
    },
  },
  '40.8': {
    title: 'Adding up a surface, column by column',
    beats: [
      { say: 'A double integral adds a height over a region: here $f(x, y) = 6xy$ over the triangle under $y = 1 - x$. How do you add it up?' },
      { say: 'Column by column: hold $x$ and add upwards, from $y = 0$ to the edge $1 - x$. The upper end depends on the column. That gives one number for each $x$.' },
      { say: 'Then add up these numbers: $\\int_0^1 \\left( \\int_0^{1-x} 6xy\\,dy \\right) dx$. The inner limits describe the region.' },
      { say: 'Row by row gives the same total. It is the same heap, scooped in another order. The limits change with the order, so draw the region first.' },
      { say: 'For $f \\ge 0$, or if the total without signs is finite, the order never matters. This is Fubini’s theorem.' },
      { say: 'Move the slice. Its area is one height of the curve on the right, and the area under that curve is the whole.' },
    ],
    controls: [{ id: 'x', label: 'slice at', min: 0, max: 1, step: 0.05, value: 0.4 }, { id: 'o', label: 'cut into', min: 0, max: 1, step: 1, value: 0, format: (x) => ['cols', 'rows'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), rows = end > 0 ? v.o > 0.5 : at(3) > 0.02 && at(4) < 0.02, x = end > 0 ? tour(end, v.x, 0.9) : at(3) > 0.02 ? at(3) * 0.95 : at(1) < 1 ? at(1) * 0.4 : mix(0.4, 0.95, at(2)), S = 200, ox = 34, oy = 240, n = 16, col = Math.max(at(1), end), cu = Math.max(at(2), end), I = (t) => 3 * t * (1 - t) ** 2, Gx = (t) => 250 + t * 126, Gy = (y) => 170 - y * 150; range(0, n - 1).forEach((i) => range(0, n - 1 - i).forEach((j) => { const a = i / n, b = j / n, q = (6 * (i + 0.5) * (j + 0.5)) / n / n, w = S / n; const P = i + j === n - 1 ? [[a, b], [a + 1 / n, b], [a, b + 1 / n]] : [[a, b], [a + 1 / n, b], [a + 1 / n, b + 1 / n], [a, b + 1 / n]], scan = at(4) * (1 - end), on = scan > 0 ? (i + 0.5) / n < scan : false; void w; g.poly(P.map(([s, t]) => [ox + s * S, oy - t * S]), { c: on ? 'green' : 'blue', w: 0, fill: 0.08 + 0.55 * q, o: clamp(at(0) * 18 - i) }); })); g.poly([[ox, oy], [ox + S, oy], [ox, oy - S]], { c: 'soft', w: 2, fill: 0 }); say(g, 'x', ox + S / 2, 254, 1, 'soft', 13, 'center'); say(g, 'y', ox - 13, oy - S / 2, 1, 'soft', 13, 'center'); const sl = rows ? [[ox, oy - x * S], [ox + (1 - x) * S, oy - x * S]] : [[ox + x * S, oy], [ox + x * S, oy - (1 - x) * S]]; g.line(sl, { c: 'yellow', w: 6, o: col * (1 - at(4) * (1 - end)) }); say(g, rows ? `y = ${fix(x, 2)}, x from 0 to ${fix(1 - x, 2)}` : `x = ${fix(x, 2)}, y from 0 to ${fix(1 - x, 2)}`, 34, 278, col, 'yellow', 14); g.line([[250, 170], [384, 170]], { c: 'soft', w: 1.5, o: cu }); const full = at(3) > 0 || end > 0; g.area((p) => Gy(I((p - 250) / 126)), Gx(0), Gx(full && !rows ? 1 : Math.max(0.001, x)), { base: 170, c: 'green', fill: 0.35, o: cu }); g.line(range(0, 40).map((i) => [Gx(i / 40), Gy(I(i / 40))]), { c: 'green', w: 2.5, o: cu }); g.line([[Gx(x), 170], [Gx(x), Gy(I(x))]], { c: 'yellow', w: 4, o: cu }); say(g, rows ? 'total of each row' : 'total of each column', 250, 186, cu, 'soft', 12); say(g, `slice ${fix(I(x), 2)}`, 250, 208, cu, 'yellow', 14); say(g, 'whole 0.25', 250, 230, Math.max(at(2), end), 'green', 15, 'left', true);
    },
  },
};
