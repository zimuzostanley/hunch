// Chapters 7 to 12, third pass: sections that had problems but no picture of the idea.
import { C, PIX, bell, clamp, fix, memo, mix, pool, range, say, total, tour } from './tools.js';

const ROW = [0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 0];
const binom = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k);
const lg = memo((x) => { let s = 0; for (; x < 12; x++) s -= Math.log(x); return s + (x - 0.5) * Math.log(x) - x + 0.9189385332 + 1 / (12 * x) - 1 / (360 * x ** 3); }, 400);
const beta = (a, b, x) => (x <= 0 || x >= 1 ? NaN : Math.exp(lg(a + b) - lg(a) - lg(b) + (a - 1) * Math.log(x) + (b - 1) * Math.log(1 - x)));
const gam = (k, x) => (x <= 0 ? (k === 1 ? 1 : 0) : Math.exp((k - 1) * Math.log(x) - x - lg(k)));
/** Adds two copies of a density on a grid and rescales by root 2, again and again. Shapes have mean 0 and variance 1. */
const SHAPES = memo((which, rounds) => {
  const h = 0.05, n = 241, X = range(0, n - 1).map((i) => (i - 120) * h); let f = X.map((x) => [Math.abs(x) <= Math.sqrt(3) ? 1 / (2 * Math.sqrt(3)) : 0, x > -1 ? Math.exp(-(x + 1)) : 0, 0.5 * (bell(x, -0.95, 0.312) + bell(x, 0.95, 0.312)), bell(x)][which]);
  const unit = () => { const s = total(f) * h; f = f.map((y) => y / s); }; unit(); for (let k = 0; k < rounds; k++) { const at = (x) => { const i = x / h + 120, a = Math.floor(i); return a < 0 || a >= n - 1 ? 0 : f[a] + (f[a + 1] - f[a]) * (i - a); }; f = X.map((z) => { let s = 0; for (let i = 0; i < n; i++) s += f[i] * at(Math.SQRT2 * z - X[i]); return s * h * Math.SQRT2; }); unit(); }
  return f;
}, 40);

export default {
  '7.3': {
    title: 'One row of tries, six questions',
    beats: [
      { say: 'Here is a row of tries. Each succeeds with the same chance, on its own. Nearly every named law is a question about such a row.' },
      { say: 'Does the first one succeed? One switch, 0 or 1: Bernoulli. How many succeed in the first 8? Add up the switches: binomial.' },
      { say: 'How long until the first success? Now the number of tries is random: geometric. Until the third one? Negative binomial.' },
      { say: 'So ask what is fixed. If the number of tries is fixed and successes are counted, it is binomial. If successes are fixed and tries are counted, it is a waiting law.' },
      { say: 'Two things can break the row. Draw from a small box without putting back, and the tries affect each other: hypergeometric.' },
      { say: 'Or cut time so finely that there are endless tries, each nearly hopeless, with a fixed mean number of successes: Poisson.' },
      { say: 'Move along the row. Which question does each bracket ask?' },
    ],
    controls: [{ id: 'n', label: 'tries', min: 1, max: 16, step: 1, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), n = end > 0 ? Math.round(tour(end, v.n, v.n > 8 ? 1 : 16)) : 8, X = (i) => 14 + i * 23.4, box = at(4) * (1 - at(5)), fine = at(5) * (end > 0 ? 0 : 1), base = 1 - Math.max(box, fine), y = 60;
      if (base > 0) ROW.forEach((s, i) => { g.rect(X(i), y, 20, 24, { c: s ? 'green' : 'soft', w: 1.5, fill: s ? 0.75 : 0.06, o: base * clamp(at(0) * 17 - i) }); say(g, s ? '1' : '0', X(i) + 10, y + 12, base * clamp(at(0) * 17 - i), 'ink', 12, 'center'); });
      const br = (a, b, yy, c, t, o) => { g.line([[X(a), yy - 6], [X(a), yy], [X(b) + 20, yy], [X(b) + 20, yy - 6]], { c, w: 2, o }); say(g, t, X(a), yy + 13, o, c, 13); }, q = base * Math.max(at(1), end), w = base * Math.max(at(2), end);
      if (!(end > 0)) { br(0, 0, 100, 'pink', 'Bernoulli', q); br(0, 7, 138, 'blue', 'binomial: how many in 8? 4', q); br(0, 1, 176, 'yellow', 'geometric: until the first? 2', w); br(0, 6, 214, 'yellow', 'negative binomial: until the third? 7', w); say(g, 'blue: tries fixed. yellow: successes fixed.', 14, 262, base * at(3), 'ink', 14, 'left', true); }
      else { const k = total(ROW.slice(0, n)), w1 = ROW.indexOf(1) + 1; br(0, n - 1, 100, 'blue', `binomial: ${k} in ${n}`, end); if (n >= w1) br(0, 1, 146, 'yellow', 'geometric: the first after 2', end); const places = range(0, 15).filter((i) => ROW[i]); if (k > 1) br(0, places[k - 1], 192, 'yellow', `negative binomial: number ${k} after ${places[k - 1] + 1}`, end); say(g, 'which end is fixed, and which one is random?', 14, 252, end, 'ink', 14); }
      if (box > 0) { range(0, 11).forEach((i) => { const out = i % 3 === 1 && i < 9; g.dot([60 + (i % 6) * 34, 80 + Math.floor(i / 6) * 34 + (out ? 90 * box : 0)], { c: i < 5 ? 'green' : 'soft', r: 11, o: box }); }); g.rect(40, 58, 210, 82, { c: 'soft', w: 2, fill: 0.03, o: box }); say(g, 'hypergeometric: each draw changes the box', 40, 234, box, 'pink', 15, 'left', true); }
      if (fine > 0) { range(0, 119).forEach((i) => g.rect(20 + i * 3, 90, 2.4, 30, { c: [17, 44, 51, 97].includes(i) ? 'green' : 'soft', w: 0, fill: [17, 44, 51, 97].includes(i) ? 1 : 0.35, o: fine * clamp(fine * 121 - i) })); say(g, 'Poisson: only the mean number is left', 20, 150, fine, 'pink', 15, 'left', true); }
    },
  },
  '7.4': {
    title: 'The last try is pinned',
    beats: [
      { say: 'You wait for the 3rd success, and it comes at try 6. What can the row look like?' },
      { say: 'The 6th must be a success, or you would not have stopped there. It is pinned.' },
      { say: 'The other two successes sit anywhere in the first 5 tries: $\\binom52 = 10$ rows.' },
      { say: 'Every such row has 3 successes and 3 failures, so each has chance $p^3(1-p)^3$. The total is $\\binom52 p^3 (1-p)^3$.' },
      { say: 'With no pin, “3 successes in 6 tries” has $\\binom63 = 20$ rows. Half of them end in a failure: there the third success came earlier.' },
      { say: 'The wait for 3 is three short waits in a row. Each has mean $\\frac1p$, so together $\\frac3p$. Move $p$.' },
    ],
    controls: [{ id: 'p', label: 'chance of success', min: 0.15, max: 0.9, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), rows = range(0, 63).map((i) => range(0, 5).map((j) => (i >> (5 - j)) & 1)).filter((t) => total(t) === 3), pin = rows.filter((t) => t[5]), free = rows.filter((t) => !t[5]), s = 15, o = 1 - end, one = (t, x, y, a, dim) => t.forEach((b, j) => g.rect(x + j * s, y, s - 2, s - 2, { c: j === 5 && b ? 'yellow' : b ? 'green' : 'soft', w: 1.2, fill: b ? 0.8 : 0.05, o: a * (dim ? 0.55 : 1) }));
      if (o > 0) { range(0, 5).forEach((j) => { const big = 1 - at(2), a = o * big; g.rect(90 + j * 38, 90, 32, 32, { c: j === 5 ? 'yellow' : 'soft', w: 2, fill: j === 5 ? 0.8 * at(1) : 0.05, o: a * clamp(at(0) * 7 - j) }); say(g, String(j + 1), 106 + j * 38, 138, a * clamp(at(0) * 7 - j), 'soft', 12, 'center'); say(g, j === 5 ? 'S' : '?', 106 + j * 38, 106, a * (j === 5 ? at(1) : clamp(at(0) * 7 - j)), j === 5 ? 'back' : 'ink', 16, 'center', true); }); say(g, 'pinned', 296, 74, at(1) * (1 - at(2)), 'yellow', 13, 'center', true);
        pin.forEach((t, i) => one(t, 24, 26 + i * 20, o * clamp(at(2) * 11 - i))); say(g, '10 rows end in a success', 24, 244, o * at(2), 'yellow', 13, 'left', true); say(g, 'each: p³ (1−p)³', 24, 268, o * at(3), 'ink', 14); free.forEach((t, i) => one(t, 220, 26 + i * 20, o * clamp(at(4) * 11 - i), true)); say(g, '10 more end in a failure', 220, 244, o * at(4), 'soft', 13); }
      if (end > 0) { const p = tour(end, v.p, 0.25), P = (k) => (k < 3 ? 0 : C(k - 1, 2) * p ** 3 * (1 - p) ** (k - 3)), X = (k) => 20 + (k - 3) * 16; range(3, 25).forEach((k) => { const h = P(k) * 220; g.rect(X(k), 200 - h, 13, h, { c: 'yellow', w: 0, fill: 0.8, o: end }); if (k % 3 === 0) say(g, String(k), X(k) + 6, 214, end, 'soft', 12, 'center'); }); const m = 3 / p; if (m < 25) g.line([[X(m) + 6, 30], [X(m) + 6, 200]], { c: 'red', w: 2, dash: true, o: end }); say(g, `mean 3 ÷ ${fix(p, 2)} = ${fix(m, 1)} tries`, 380, 40, end, 'red', 15, 'right', true); say(g, 'try at which the third success comes', 200, 240, end, 'soft', 13, 'center'); }
    },
  },
  '7.5': {
    title: 'A binomial is a stack of small switches',
    beats: [
      { say: 'One try is a switch: 1 with chance $p$, else 0. Its mean is $p$, the share of 1s.' },
      { say: 'Its distance from the mean is $1 - p$ with chance $p$, and $p$ with chance $1 - p$. The average square is $p(1-p)$.' },
      { say: 'Draw that for every $p$: a dome. A sure thing has no spread, whether it is sure to succeed or sure to fail. A fair coin has the most, $\\frac14$.' },
      { say: 'Now add up $n$ independent switches. Means add and variances add: $np$ and $np(1-p)$. No sum over $k$ is needed.' },
      { say: 'So variance over mean is $1 - p$, always below 1. For a Poisson count, where $p$ is tiny, the two are equal. For a waiting time the variance can be far above the mean.' },
      { say: 'Move $p$ and $n$. When are the bars narrow, although $n$ is large?' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.05, max: 0.95, step: 0.05, value: 0.3 }, { id: 'n', label: '$n$', min: 1, max: 20, step: 1, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, v.p > 0.5 ? 0.1 : 0.9) : 0.3, n = end > 0 ? Math.round(v.n) : 12, X = (q) => 30 + q * 130, one = Math.max(at(0), end), sq = Math.max(at(1), end), dome = Math.max(at(2), end), sum = Math.max(at(3), end);
      g.line([[X(0), 120], [X(1), 120]], { c: 'soft', w: 2 }); [[0, 1 - p], [1, p]].forEach(([x, q]) => { g.rect(X(x) - 9, 120 - 80 * q * one, 18, 80 * q * one, { c: x ? 'green' : 'soft', w: 0, fill: 0.8 }); say(g, String(x), X(x), 134, one, 'soft', 13, 'center'); }); g.poly([[X(p), 122], [X(p) - 7, 134], [X(p) + 7, 134]], { c: 'yellow', w: 0, fill: 1, o: one }); say(g, `mean ${fix(p, 2)}`, X(p), 148, one, 'yellow', 13, 'center'); g.line([[X(p), 24], [X(1), 24]], { c: 'red', w: 2, o: sq }); g.line([[X(0), 24], [X(p), 24]], { c: 'pink', w: 2, o: sq }); say(g, 'p', X(p / 2), 13, sq, 'pink', 12, 'center'); say(g, '1 − p', X((1 + p) / 2), 13, sq, 'red', 12, 'center');
      const D = (q) => 230 + q * 140, Y = (f) => 120 - f * 340; g.line(range(0, 40).map((i) => [D(i / 40), Y((i / 40) * (1 - i / 40))]), { c: 'blue', w: 3, upto: dome }); g.line([[D(0), 120], [D(1), 120]], { c: 'soft', w: 1, o: dome }); g.dot([D(p), Y(p * (1 - p))], { c: 'yellow', r: 6, o: dome }); say(g, `p(1−p) = ${fix(p * (1 - p), 3)}`, 300, 134, Math.max(sq, dome), 'blue', 13, 'center');
      if (sum > 0) { const top = Math.max(...range(0, n).map((k) => binom(n, p, k))), w = 360 / 21; range(0, n).forEach((k) => { const h = (binom(n, p, k) / top) * 64 * sum; g.rect(20 + k * w, 244 - h, w - 3, h, { c: 'green', w: 0, fill: 0.8 }); if (k % 2 === 0) say(g, String(k), 20 + k * w + 7, 256, sum, 'soft', 11, 'center'); }); say(g, `mean ${n}·${fix(p, 2)} = ${fix(n * p, 2)}`, 20, 280, sum, 'yellow', 14, 'left', true); say(g, `variance ${fix(n * p * (1 - p), 2)}`, 210, 280, sum, 'blue', 14, 'left', true); say(g, `ratio ${fix(1 - p, 2)}`, 384, 280, Math.max(at(4), end), 'pink', 14, 'right', true); }
    },
  },
  '7.6': {
    title: 'Climb while the next bar is taller',
    beats: [
      { say: 'Where is a distribution highest? You need no heights for that, only how each bar compares with the one before.' },
      { say: 'For 10 tries with chance 0.4, going from $k$ to $k + 1$ multiplies the bar by $\\frac{10 - k}{k + 1} \\cdot \\frac{0.4}{0.6}$. The first factor shrinks as $k$ grows.' },
      { say: 'So the ratio starts above 1 and falls. While it is above 1 the bars climb, and once it is below 1 they fall for good. There is one peak.' },
      { say: 'The ratio crosses 1 near $k = (n + 1)p - 1$, so the peak is the whole part of $(n + 1)p$: here 4.' },
      { say: 'A Poisson count has the ratio $\\frac{\\lambda}{k + 1}$, so it peaks at the whole part of $\\lambda$. If the ratio hits 1 exactly, two bars share the top: with $\\lambda = 4$ these are 3 and 4.' },
      { say: 'Move $n$ and $p$. Can you make two equal peaks?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 16, step: 1, value: 10 }, { id: 'p', label: '$p$', min: 0.05, max: 0.95, step: 0.05, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(v.n) : 10, p = end > 0 ? tour(end, v.p, v.p > 0.5 ? 0.15 : 0.85) : 0.4, po = at(4) * (1 - (end > 0 ? 1 : 0)), P = range(0, n).map((k) => mix(binom(n, p, k), (Math.exp(-4) * 4 ** k) / range(1, k).reduce((a, b) => a * b, 1), po)), top = Math.max(...P), w = 372 / (n + 1), ra = Math.max(at(1), end), col = Math.max(at(2), end), pk = Math.max(at(3), end);
      P.forEach((f, k) => { const h = (f / top) * 100 * clamp(at(0) * (n + 2) - k), up = k > 0 && f > P[k - 1] * (1 + 1e-9), eq = k > 0 && Math.abs(f - P[k - 1]) < 1e-9; g.rect(14 + k * w, 150 - h, w - 4, h, { c: col * (n + 1) > k && k ? (eq ? 'yellow' : up ? 'green' : 'red') : 'blue', w: 0, fill: 0.8 }); say(g, String(k), 14 + k * w + w / 2 - 2, 162, 1, f >= top * (1 - 1e-9) && pk > 0.5 ? 'yellow' : 'soft', f >= top * (1 - 1e-9) && pk > 0.5 ? 15 : 12, 'center', f >= top * (1 - 1e-9) && pk > 0.5); });
      const Y = (r) => 268 - Math.min(r, 3) * 28; g.line([[14, Y(0)], [386, Y(0)]], { c: 'soft', w: 1, o: ra }); g.line([[14, Y(1)], [386, Y(1)]], { c: 'yellow', w: 1.5, dash: true, o: ra }); say(g, 'ratio 1', 386, Y(1) - 9, ra, 'yellow', 12, 'right'); range(0, n - 1).forEach((k) => { const r = mix(((n - k) / (k + 1)) * (p / (1 - p)), 4 / (k + 1), po); g.dot([14 + (k + 1) * w - 2, Y(r)], { c: Math.abs(r - 1) < 1e-9 ? 'yellow' : r > 1 ? 'green' : 'red', r: 4.5, o: clamp(ra * (n + 1) - k) }); }); say(g, 'next bar ÷ this bar', 14, 284, ra, 'soft', 12); say(g, po > 0.5 ? 'Poisson, λ = 4' : `(n + 1)p = ${fix((n + 1) * p, 2)}`, 386, 24, pk, 'yellow', 15, 'right', true);
    },
  },
  '8.4': {
    title: 'Weigh the outcomes, not the new values',
    beats: [
      { say: '$X$ is $-1$, 0, 1 or 2, with these chances. What is the mean of $X^2$?' },
      { say: 'The long way: find the distribution of $Y = X^2$. The masses move to 1, 0, 1 and 4. Two of them land on 1 and pile up.' },
      { say: 'Then balance the new picture: $0 \\cdot 0.3 + 1 \\cdot 0.5 + 4 \\cdot 0.2 = 1.3$.' },
      { say: 'The short way: leave the masses where they are. Give each outcome its new value, and weigh that with its old chance.' },
      { say: 'It is the same sum. The pile at 1 is only split again into the parts it came from: $1 \\cdot 0.5 = 1 \\cdot 0.2 + 1 \\cdot 0.3$.' },
      { say: 'So $E[g(X)] = \\sum g(x)\\,P(X = x)$. But never put the mean itself into $g$: that ignores the spread. Move the masses.' },
    ],
    controls: [{ id: 'a', label: 'chance of $-1$', min: 0, max: 0.5, step: 0.05, value: 0.2 }, { id: 'b', label: 'chance of 2', min: 0, max: 0.4, step: 0.05, value: 0.2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 0.5) : 0.2, b = end > 0 ? v.b : 0.2, z = (1 - a - b) / 2, xs = [[-1, a, 'pink'], [0, z, 'blue'], [1, z, 'green'], [2, b, 'yellow']], X = (x) => 104 + x * 60, mv = at(1) * (1 - at(3)), o = at(0), wt = Math.max(at(3), end), two = (q) => { const x = Math.round(q * 200) / 200; return fix(x, Math.abs(x * 100 - Math.round(x * 100)) > 1e-6 ? 3 : 2); };
      g.line([[20, 150], [380, 150]], { c: 'soft', w: 2 }); range(-1, 4).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 164, 1, 'soft', 13, 'center')); const pile = {};
      xs.forEach(([x, q, c], i) => { const y0 = pile[x * x] ?? 0; pile[x * x] = y0 + q; const px = mix(X(x), X(x * x), mv), h = q * 200; g.rect(px - 15, 150 - h - mix(0, y0 * 200, mv), 30, h, { c, w: 1, fill: 0.7, o }); if (mv < 0.05) say(g, two(q), px, 150 - h - 9, o * (1 - mv), c, 13, 'center', true); if (wt > 0) { g.arrow([X(x), 172], [X(x), 192], { c, w: 1.5, o: wt }); say(g, `${x * x}·${two(q)}`, X(x), 204, wt, c, 13, 'center', true); } void i; });
      say(g, 'new values', X(3.2), 182, at(1) * (1 - at(2)), 'soft', 12, 'center'); const m = total(xs.map(([x, q]) => x * x * q)), mu = total(xs.map(([x, q]) => x * q)); const bal = Math.max(at(2) * (1 - at(3)), 0); g.poly([[X(m), 172], [X(m) - 8, 186], [X(m) + 8, 186]], { c: 'red', w: 0, fill: 1, o: bal }); say(g, `balances at ${fix(m, 2)}`, X(m) + 14, 186, bal, 'red', 14); say(g, `sum ${fix(m, 2)}`, 380, 204, Math.max(at(3), end), 'red', 15, 'right', true); say(g, 'long way: 0·0.3 + 1·0.5 + 4·0.2', 30, 240, at(4) * (1 - end), 'soft', 14); say(g, 'short way: 1·0.2 + 0·0.3 + 1·0.3 + 4·0.2', 30, 262, at(4) * (1 - end), 'ink', 14); say(g, `mean of X²: ${fix(m, 2)}`, 30, 244, end, 'red', 15, 'left', true); say(g, `square of the mean: ${fix(mu * mu, 2)}`, 30, 268, end, 'soft', 14);
    },
  },
  '9.4': {
    title: 'What spread notices, and what it ignores',
    beats: [
      { say: 'Five readings. Their distances from the mean decide the variance. The place of the mean does not.' },
      { say: 'Slide them all by the same amount. Mean and readings move together, so every distance stays: $\\operatorname{Var}(X + b) = \\operatorname{Var}(X)$.' },
      { say: 'Stretch the axis by 2. Every distance doubles and every square grows fourfold: $\\operatorname{Var}(aX) = a^2\\operatorname{Var}(X)$. The standard deviation doubles.' },
      { say: 'Now undo both on purpose. Slide the mean to 0, then divide by the standard deviation. What is left has mean 0 and deviation 1, whatever the units were.' },
      { say: 'That is the $z$-score, $\\frac{x - \\mu}{\\sigma}$: how many standard deviations a reading lies from its mean. Now a height and an exam mark can be compared.' },
      { say: 'A shortcut follows from sliding. Mean square distance to 0 is the variance plus $\\mu^2$, so $\\operatorname{Var}(X) = E[X^2] - \\mu^2$. Slide and stretch.' },
    ],
    controls: [{ id: 'b', label: 'slide', min: -4, max: 4, step: 0.5, value: 1 }, { id: 'a', label: 'stretch', min: 0.5, max: 2, step: 0.25, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), base = [-2, -1, 0, 0.5, 2.5], sd = Math.sqrt(total(base.map((x) => x * x)) / 5), z = at(3) * (1 - end), b = end > 0 ? tour(end, v.b, -3) : mix(mix(1, 4, at(1)), 0, z), a = end > 0 ? v.a : mix(mix(1, 2, at(2)), 1 / sd, z), X = (x) => 200 + x * 21, xs = base.map((x) => a * x + b), s = a * sd, dist = 1;
      g.line([[14, 170], [386, 170]], { c: 'soft', w: 2 }); range(-8, 8).forEach((k) => { g.line([[X(k), 166], [X(k), 174]], { c: 'soft', w: 1 }); if (k % 2 === 0) say(g, String(k).replace('-', '−'), X(k), 186, 1, 'soft', 12, 'center'); });
      xs.forEach((x, i) => { const y = 54 + i * 20; g.line([[X(b), y], [X(x), y]], { c: 'blue', w: 3, o: dist * clamp(at(0) * 6 - i) }); g.dot([X(x), y], { c: 'yellow', r: 5, o: clamp(at(0) * 6 - i) }); g.line([[X(x), y], [X(x), 170]], { c: 'yellow', w: 0.8, o: 0.35 * clamp(at(0) * 6 - i) }); }); g.line([[X(b), 40], [X(b), 170]], { c: 'red', w: 2 }); say(g, 'mean', X(b), 28, 1, 'red', 13, 'center'); g.rect(X(b - s), 196, 2 * s * 21, 8, { c: 'green', w: 0, fill: 0.7 }); say(g, `mean ${fix(b, 1)}`, 20, 226, 1, 'red', 14, 'left', true); say(g, `standard deviation ${fix(s, 2)}`, 110, 226, 1, 'green', 14, 'left', true); say(g, `variance ${fix(s * s, 2)}`, 386, 226, 1, 'blue', 14, 'right', true);
      say(g, `readings as z-scores: ${base.map((x) => fix(x / sd, 2)).join('  ')}`, 200, 256, at(4) * (1 - end), 'ink', 14, 'center'); say(g, `mean square ${fix(s * s + b * b, 2)} − mean² ${fix(b * b, 2)} = ${fix(s * s, 2)}`, 200, 256, end, 'ink', 14, 'center');
    },
  },
  '9.5': {
    title: 'What the far-out weight counts for',
    beats: [
      { say: 'Most of the mass sits near 0. One small weight of 5% slides out along the axis. How much does it matter?' },
      { say: 'For the mean, its pull is its distance. For the variance, the square of it. For the third moment the cube, for the fourth the fourth power.' },
      { say: 'At distance 4 the 5% own a small part of the average distance, but most of the variance, and nearly all of the fourth moment.' },
      { say: 'Cubes keep the sign. A long tail on the right makes the third moment positive, one on the left negative. Divided by $\\sigma^3$ this is the skewness.' },
      { say: 'Fourth powers ignore the side. They ask only how much of the variance comes from rare, far values. Divided by $\\sigma^4$ this is the kurtosis. For a bell it is 3.' },
      { say: 'Slide the weight. With it on the left, which bars change side?' },
    ],
    controls: [{ id: 'd', label: 'place of the 5%', min: -5, max: 5, step: 0.5, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), d = end > 0 ? tour(end, v.d, -4) : mix(1, 4, Math.max(at(0), at(1))), q = 0.05, X = (x) => 200 + x * 34, core = range(-20, 20).map((i) => [i / 10, bell(i / 10, 0, 0.7)]), sum = total(core.map((c) => c[1])), P = [...core.map(([x, f]) => [x, ((1 - q) * f) / sum]), [d, q]], mu = total(P.map(([x, p]) => x * p)), M = (k) => total(P.map(([x, p]) => p * (x - mu) ** k)), S = Math.sqrt(M(2)), part = (k) => (k === 1 ? (q * Math.abs(d - mu)) / total(P.map(([x, p]) => p * Math.abs(x - mu))) : k === 3 ? (q * Math.abs(d - mu) ** 3) / total(P.map(([x, p]) => p * Math.abs(x - mu) ** 3)) : (q * (d - mu) ** k) / M(k));
      g.line([[14, 110], [386, 110]], { c: 'soft', w: 2 }); g.area((x) => 110 - 82 * Math.exp(-(((x - 200) / 34) ** 2) / 0.98), X(-2.2), X(2.2), { c: 'blue', base: 110, fill: 0.5 }); range(-5, 5).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 122, 1, 'soft', 12, 'center')); g.rect(X(d) - 5, 84, 10, 26, { c: 'yellow', w: 0, fill: 0.9 }); say(g, '5%', X(d), 74, 1, 'yellow', 13, 'center', true); g.poly([[X(mu), 128], [X(mu) - 5, 137], [X(mu) + 5, 137]], { c: 'red', w: 0, fill: 1 });
      const o = Math.max(at(1), end); [['distance', 1], ['square', 2], ['cube', 3], ['4th power', 4]].forEach(([t, k], i) => { const y = 150 + i * 24, x = 90, W = 200, r = part(k), neg = k === 3 && d < mu; say(g, t, 84, y + 8, o, 'soft', 13, 'right'); g.rect(x, y, W * o, 16, { c: 'blue', w: 0, fill: 0.35, o }); g.rect(x, y, W * r * o, 16, { c: neg ? 'pink' : 'yellow', w: 0, fill: 0.85, o }); say(g, `${Math.round(100 * r)}% from the 5%`, x + W + 8, y + 8, Math.max(at(2), end) , neg ? 'pink' : 'yellow', 12); });
      const sk = Math.max(at(3), end), ku = Math.max(at(4), end); say(g, `skewness ${fix(M(3) / S ** 3, 1)}`, 90, 268, sk, M(3) < 0 ? 'pink' : 'yellow', 15, 'left', true); say(g, `kurtosis ${fix(M(4) / S ** 4, 1)}`, 240, 268, ku, 'green', 15, 'left', true);
    },
  },
  '10.4': {
    title: 'Mean and spread of a flat block',
    beats: [
      { say: 'A number is spread evenly between 2 and 8. Its density is a block of height $\\frac16$, so that the area is 1.' },
      { say: 'For a mean, cut the block into thin slices. Each slice of width $dx$ holds the mass $f(x)\\,dx$. Weigh its place $x$ with that mass and add up: $\\int x f(x)\\,dx$.' },
      { say: 'Slices on the left and right balance in pairs. So the mean is the middle, 5, without any integral.' },
      { say: 'For the variance, weigh the square of the distance to the middle. The slices near the ends count most, those at the centre hardly at all.' },
      { say: 'That curve holds a third of its own box. A block of width $w$ reaches $\\frac w2$ to each side, so the variance is $\\frac13 \\left(\\frac w2\\right)^2 = \\frac{w^2}{12}$.' },
      { say: 'Move the ends. Sliding changes only the mean, and only the width changes the spread.' },
    ],
    controls: [{ id: 'a', label: 'left end', min: 0, max: 4, step: 0.5, value: 2 }, { id: 'b', label: 'right end', min: 5, max: 10, step: 0.5, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 0) : 2, b = end > 0 ? tour(end, v.b, 6) : 8, w = b - a, X = (x) => 26 + x * 35, H = 300 / w, m = (a + b) / 2, sl = Math.max(at(1), end), bal = Math.max(at(2), end), va = Math.max(at(3), end), n = 24;
      g.line([[X(0), 130], [X(10), 130]], { c: 'soft', w: 2 }); range(0, 10).forEach((k) => say(g, String(k), X(k), 144, 1, 'soft', 12, 'center')); g.rect(X(a), 130 - Math.min(H, 105) * at(0), w * 35, Math.min(H, 105) * at(0), { c: 'blue', w: 1.5, fill: 0.3 }); say(g, `height 1/${fix(w, w % 1 ? 1 : 0)}`, X(b) + 4, 130 - Math.min(H, 105) + 8, at(0) * (b < 8.6 ? 1 : 0), 'blue', 12); range(0, n - 1).forEach((i) => { const x = a + ((i + 0.5) / n) * w; g.line([[X(x), 130], [X(x), 130 - Math.min(H, 105)]], { c: 'blue', w: 1.2, o: 0.7 * clamp(sl * (n + 1) - i) }); }); g.poly([[X(m), 151], [X(m) - 7, 163], [X(m) + 7, 163]], { c: 'red', w: 0, fill: 1, o: bal }); say(g, `mean ${fix(m, 2)}`, X(m) + 12, 159, bal, 'red', 14, 'left', true);
      const y = 262, Q = (x) => ((x - m) / (w / 2)) ** 2 * 64; g.line([[X(0), y], [X(10), y]], { c: 'soft', w: 1, o: va }); range(0, n - 1).forEach((i) => { const x = a + ((i + 0.5) / n) * w; g.rect(X(x) - (w * 35) / n / 2 + 0.5, y - Q(x), (w * 35) / n - 1, Q(x), { c: 'yellow', w: 0, fill: 0.75, o: clamp(va * (n + 1) - i) }); }); say(g, '(distance to the mean)²', X(0), 188, va, 'yellow', 12); const t = Math.max(at(4), end); g.rect(X(a), y - 64, w * 35, 64, { c: 'soft', w: 1.2, fill: 0.02, o: t }); say(g, `variance ${fix(w, 1)}² ÷ 12 = ${fix((w * w) / 12, 2)}`, 386, 284, t, 'yellow', 15, 'right', true);
    },
  },
  '11.3': {
    title: 'Many tiny coin flips make a clock',
    beats: [
      { say: 'Something happens 1 time an hour on average, with no plan. Cut the hour into 4 slices and flip a coin in each, with success chance $\\frac14$.' },
      { say: 'The wait to the first success is geometric: after 4 slices, nothing has happened with chance $\\left(1 - \\frac14\\right)^4 \\approx 0.32$. These steps show “nothing yet”.' },
      { say: 'Cut finer: 8, 16, 64 slices, each with a smaller chance. The steps shrink, but they settle on one smooth curve.' },
      { say: 'In the limit $\\left(1 - \\frac{\\lambda t}{n}\\right)^n \\to e^{-\\lambda t}$. That is the exponential law: $P(T > t) = e^{-\\lambda t}$.' },
      { say: 'The coin has no memory, however fine the slices, so the clock has none either. And the mean wait stays $\\frac{1}{\\lambda}$, as $\\frac1p$ slices of width $\\frac1n$ with $p = \\frac{\\lambda}{n}$.' },
      { say: 'So “in a tiny time $h$, one event with chance about $\\lambda h$, two practically never, apart from the past” is all that is needed. The same slices give the Poisson count. Move the rate.' },
    ],
    controls: [{ id: 'r', label: 'rate $\\lambda$', min: 0.5, max: 3, step: 0.25, value: 1 }, { id: 'n', label: 'slices in an hour', min: 4, max: 64, step: 4, value: 16 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), r = end > 0 ? tour(end, v.r, 2.5) : 1, n = end > 0 ? Math.round(v.n) : at(2) > 0 ? [8, 16, 32, 64][Math.min(3, Math.floor(at(2) * 4))] : 4, X = (t) => 30 + t * 112, Y = (p) => 220 - p * 170, p = Math.min(1, r / n), st = Math.max(at(1), 0), o = 1;
      g.line([[X(0), Y(0)], [X(3.15), Y(0)]], { c: 'soft', w: 2 }); [1, 2, 3].forEach((k) => say(g, `${k} h`, X(k), 234, 1, 'soft', 12, 'center')); say(g, '1', 20, Y(1), 1, 'soft', 12, 'center'); range(0, Math.round(3.15 * n) - 1).forEach((i) => g.line([[X(i / n), Y(0) - 3], [X(i / n), Y(0) + 5]], { c: 'blue', w: 1, o: clamp(at(0) * 14 - (i * 4) / n) }));
      const steps = []; for (let i = 0; i < 3.15 * n; i++) { const h = (1 - p) ** (i + 1); steps.push([X(i / n), Y(h)], [X((i + 1) / n), Y(h)]); } if (st > 0) { g.line([[X(0), Y(1)], [X(0), steps[0][1]], ...steps], { c: 'blue', w: 2, upto: st, o }); } g.line(range(0, 90).map((i) => [X(i * 0.035), Y(Math.exp(-r * i * 0.035))]), { c: 'yellow', w: 3, upto: Math.max(at(3), end) }); say(g, `${n} slices, chance ${fix(p, 3)} each`, 384, 40, 1, 'blue', 14, 'right'); say(g, 'chance of nothing yet', 384, 60, st, 'soft', 12, 'right'); g.tex('e^{-\\lambda t}', [X(1.35), Y(Math.exp(-r * 1.35)) - 22], { size: 17, c: 'yellow', o: Math.max(at(3), end) });
      const m = Math.max(at(4), end); if (1 / r < 3.1) g.line([[X(1 / r), Y(0)], [X(1 / r), Y(Math.exp(-1))]], { c: 'red', w: 2, dash: true, o: m }); say(g, `mean wait ${fix(1 / r, 2)} h`, 30, 262, m, 'red', 15, 'left', true); say(g, `after one hour: ${fix((1 - p) ** n, 3)}, in the limit ${fix(Math.exp(-r), 3)}`, 384, 284, Math.max(at(3), end), 'ink', 13, 'right');
    },
  },
  '11.4': {
    title: 'Two numbers that shape a belief',
    beats: [
      { say: 'A belief about an unknown share: how likely is each value between 0 and 1? $\\text{Beta}(1, 1)$ is flat. Every share is as good as any other.' },
      { say: 'Now you see successes and failures. Each success multiplies the curve by $x$, each failure by $1 - x$. After 3 and 1 it is $\\text{Beta}(4, 2)$.' },
      { say: 'So $\\alpha$ and $\\beta$ work like counts. The mean is $\\frac{\\alpha}{\\alpha + \\beta}$: the share of successes, with one of each added at the start.' },
      { say: 'Ten times the data with the same share: the mean hardly moves, but the hill gets narrow. The total sets how sure you are.' },
      { say: 'Below 1 the powers turn round and the curve climbs at the ends: a U. “Nearly always or nearly never, but not half the time.”' },
      { say: 'Move both numbers. Find the flat line, a slope, a U and a narrow hill.' },
    ],
    controls: [{ id: 'a', label: '$\\alpha$', min: 0.5, max: 20, step: 0.5, value: 4 }, { id: 'b', label: '$\\beta$', min: 0.5, max: 20, step: 0.5, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), t1 = at(1), t2 = at(3), t3 = at(4), a = end > 0 ? tour(end, v.a, 0.5) : mix(mix(mix(1, 4, t1), 31, t2), 0.5, t3), b = end > 0 ? tour(end, v.b, 0.5) : mix(mix(mix(1, 2, t1), 11, t2), 0.5, t3), X = (x) => 40 + 320 * x, Y = (f) => 210 - Math.min(f, 6.4) * 28, m = a / (a + b);
      g.line([[X(0), 210], [X(1), 210]], { c: 'soft', w: 2 }); [0, 0.5, 1].forEach((x) => say(g, String(x), X(x), 224, 1, 'soft', 12, 'center')); const pts = range(1, 199).map((i) => [X(i / 200), Y(beta(a, b, i / 200))]); g.poly([[X(0.005), 210], ...pts, [X(0.995), 210]], { c: 'blue', w: 0, fill: 0.35, o: at(0) }); g.line(pts, { c: 'blue', w: 3, upto: at(0) }); const o = Math.max(at(2), end); g.line([[X(m), 210], [X(m), Y(beta(a, b, m))]], { c: 'yellow', w: 2, dash: true, o }); say(g, `mean ${fix(m, 2)}`, 40, 254, o, 'yellow', 15, 'left', true); say(g, `Beta(${fix(a, a % 1 ? 1 : 0)}, ${fix(b, b % 1 ? 1 : 0)})`, 360, 24, 1, 'blue', 16, 'right', true); say(g, `total ${fix(a + b, (a + b) % 1 ? 1 : 0)}, standard deviation ${fix(Math.sqrt((a * b) / ((a + b) ** 2 * (a + b + 1))), 3)}`, 360, 254, Math.max(t2, end), 'soft', 13, 'right'); say(g, 'share', X(0.5), 238, 1, 'soft', 12, 'center');
    },
  },
  '11.5': {
    title: 'Stacking waits, one after another',
    beats: [
      { say: 'One exponential wait: short ones are the most common. This is the gamma family’s first member, $k = 1$.' },
      { say: 'Wait for a second event as well. Both waits would have to be short, which is rare, so the curve now starts at 0. This is $k = 2$.' },
      { say: 'Each further wait adds one mean to the mean and one variance to the variance. The hill moves right by 1 each time, but widens only like $\\sqrt k$.' },
      { say: 'Its formula is $x^{k-1}e^{-x}$ divided by $\\Gamma(k)$. The gamma function is just the area that makes the total 1, and for whole $k$ it is $(k-1)!$.' },
      { say: 'A sum of many equal waits looks more and more like a bell. The central limit theorem is at work, chapter 21’s subject.' },
      { say: 'And a share: out of $k + j$ waits, how much of the total time do the first $k$ take? That share follows $\\text{Beta}(k, j)$, whatever the total. Move $k$ and $j$.' },
    ],
    controls: [{ id: 'k', label: '$k$, first waits', min: 1, max: 14, step: 1, value: 3 }, { id: 'j', label: '$j$, other waits', min: 1, max: 8, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, v.k > 6 ? 1 : 12) : 1 + at(1) + 3 * at(2) + 7 * at(4), X = (x) => 24 + x * 14.6, Y = (f) => 150 - f * (k < 2 ? 105 : 130 * Math.sqrt(k)) * 0.8, ks = Math.round(k), u = pool(1150);
      g.line([[X(0), 150], [X(24.4), 150]], { c: 'soft', w: 2 }); range(0, 4).forEach((i) => say(g, String(i * 5), X(i * 5), 163, 1, 'soft', 12, 'center')); g.line(range(0, 240).map((i) => [X(i / 10), clamp(Y(gam(k, i / 10 || 1e-3)), 20, 150)]), { c: 'blue', w: 3, upto: at(0) }); if (at(4) > 0 && end === 0) g.line(range(0, 240).map((i) => [X(i / 10), Y(bell(i / 10, k, Math.sqrt(k)))]), { c: 'red', w: 1.8, dash: true, o: at(4) }); g.line([[X(k), 150], [X(k), 36]], { c: 'yellow', w: 1.5, dash: true, o: Math.max(at(2), end) }); say(g, `k = ${ks}: mean ${ks}, deviation ${fix(Math.sqrt(ks), 2)}`, 384, 24, 1, 'yellow', 14, 'right', true); g.tex('\\frac{x^{k-1}e^{-x}}{\\Gamma(k)}', [340, 76], { size: 18, c: 'blue', o: at(3) * (1 - at(4)) });
      let x = 0; range(0, Math.min(ks, 14) - 1).forEach((i) => { const w = -Math.log(1 - u[i * 7 + 3]); g.rect(X(x), 180, w * 14.6 - 1, 16, { c: i % 2 ? 'green' : 'blue', w: 0, fill: 0.75, o: clamp(at(0) * 2) }); x += w; }); say(g, 'one run of waits', 24, 208, 1, 'soft', 12); if (end > 0) { const j = Math.round(v.j), S = (s) => 200 + 160 * s; let y = 0; range(0, j - 1).forEach((i) => { const w = -Math.log(1 - u[200 + i * 5]); if (X(x + y + w) < 396) g.rect(X(x + y), 180, w * 14.6 - 1, 16, { c: 'pink', w: 0, fill: 0.75, o: end }); y += w; }); const top = Math.max(...range(1, 99).map((i) => beta(Math.max(1, ks), j, i / 100))); g.line([[S(0), 284], [S(1), 284]], { c: 'soft', w: 1.5, o: end }); g.line(range(1, 99).map((i) => [S(i / 100), 284 - (beta(Math.max(1, ks), j, i / 100) / top) * 56]), { c: 'pink', w: 2.5, o: end }); g.dot([S(x / (x + y)), 284], { c: 'yellow', r: 5, o: end }); say(g, `share: Beta(${ks}, ${j})`, 24, 250, end, 'pink', 15, 'left', true); say(g, `here ${fix(x / (x + y), 2)}`, 24, 272, end, 'yellow', 13); }
    },
  },
  '12.3': {
    title: 'Every shape moves, except the bell',
    beats: [
      { say: 'Take any shape with mean 0 and variance 1, here a flat block. Add two independent copies of it.' },
      { say: 'The sum has variance 2, so it is too wide by $\\sqrt2$. Shrink it back. The block has become a triangle.' },
      { say: 'Do it again: two copies of the triangle, added and shrunk. And again. Corners wear off, and the shape hardly moves any more.' },
      { say: 'Which shape does not move at all? The bell. Two normals add up to a normal, and shrinking gives the same bell back.' },
      { say: 'So the bell is where this process comes to rest. That is why it is the limit of sums, and not some other curve.' },
      { say: 'Two copies, again and again, make a sum of 2, 4, 8, 16 terms. Pick another start: a lopsided one, or two separate humps.' },
    ],
    controls: [{ id: 's', label: 'start', min: 0, max: 3, step: 1, value: 0, format: (x) => ['block', 'lopsided', 'two humps', 'bell'][x] }, { id: 'n', label: 'rounds', min: 0, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? Math.round(v.s) : at(3) > 0 ? 3 : 0, n = end > 0 ? Math.round(tour(end, v.n, 0)) : at(3) > 0 ? Math.min(3, Math.floor(at(3) * 3.99)) : at(1) < 1 ? 0 : 1 + Math.min(3, Math.floor(at(2) * 3.99)), f = SHAPES(s, n), h = SHAPES(s, n + (at(1) > 0 && at(1) < 1 ? 1 : 0)), t = at(1) < 1 && end === 0 ? at(1) : 1, X = (x) => 200 + x * 56, Y = (y) => 220 - y * 250, wide = at(0) > 0 && at(1) === 0 ? 0 : 1; void wide;
      g.line([[X(-3.4), 220], [X(3.4), 220]], { c: 'soft', w: 2 }); range(-3, 3).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 234, 1, 'soft', 12, 'center')); const cur = range(52, 188).map((i) => [X((i - 120) * 0.05), Y(t < 1 ? mix(f[i], h[i], t) : f[i])]); g.poly([[cur[0][0], 220], ...cur, [cur.at(-1)[0], 220]], { c: 'blue', w: 0, fill: 0.35, o: at(0) }); g.line(cur, { c: 'blue', w: 3, upto: at(0) }); g.line(range(-34, 34).map((i) => [X(i / 10), Y(bell(i / 10))]), { c: 'red', w: 1.8, dash: true, o: Math.max(at(2), end) }); const N = 2 ** (n + (t < 1 && t > 0.5 ? 1 : 0)); say(g, N === 1 ? 'one copy' : `${N} copies, shrunk by √${N}`, 384, 30, at(0), 'blue', 15, 'right', true); say(g, 'dashed: the bell', 384, 50, Math.max(at(2), end), 'red', 12, 'right'); say(g, 'the bell gives itself back', 200, 266, at(3) * (1 - at(4)) * (1 - end), 'yellow', 15, 'center', true);
      if (at(4) > 0 && end === 0) range(0, 4).forEach((k) => { const q = SHAPES(0, k), o = clamp(at(4) * 5 - k); g.line(range(60, 180).map((i) => [24 + k * 74 + (i - 60) * 0.46, 290 - q[i] * 84]), { c: ['yellow', 'green', 'blue', 'pink', 'red'][k], w: 1.6, o }); });
    },
  },
  '12.4': {
    title: 'Why the variance of the bell is 1',
    beats: [
      { say: 'The standard bell is $\\varphi(z)$, a multiple of $e^{-z^2/2}$. It is the same on both sides, so left and right pulls cancel: its mean is 0.' },
      { say: 'The variance is the area under $z^2\\varphi(z)$. The square kills the middle and lifts the shoulders: two humps.' },
      { say: 'How big is that area? Look at a helper curve, $z\\varphi(z)$. It starts at 0 far on the left and ends at 0 far on the right.' },
      { say: 'So its ups and downs cancel: the area under its slope is 0. And its slope is $\\varphi(z) - z^2\\varphi(z)$, because $\\varphi$ has the slope $-z\\varphi$.' },
      { say: 'So the two areas are equal. The area under $\\varphi$ is 1, and therefore the variance is 1. This is integration by parts, seen as a picture.' },
      { say: 'Stretch by $\\sigma$ and slide by $\\mu$: the mean becomes $\\mu$, the variance $\\sigma^2$. The two knobs are really what they are called.' },
    ],
    controls: [{ id: 'z', label: 'add up as far as $z$', min: -3.5, max: 3.5, step: 0.1, value: 3.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), z = end > 0 ? tour(end, v.z, -1) : 3.5, X = (x) => 200 + x * 52, Y = (y) => 150 - y * 270, Y2 = (y) => 236 - y * 100, sq = Math.max(at(1), end), hel = at(2) * (1 - end), sl = at(3) * (1 - end), n = 700, F = (h) => { let s = 0; const w = (z + 4) / n; for (let i = 0; i < n; i++) s += h(-4 + (i + 0.5) * w) * w; return s; }, A = F((x) => bell(x)), B = F((x) => x * x * bell(x));
      g.line([[X(-3.6), 150], [X(3.6), 150]], { c: 'soft', w: 1.5 }); if (end > 0) { g.area((q) => Y(bell((q - 200) / 52)), X(-3.6), X(z), { base: 150, c: 'blue', fill: 0.4 }); g.area((q) => Y(((q - 200) / 52) ** 2 * bell((q - 200) / 52)), X(-3.6), X(z), { base: 150, c: 'yellow', fill: 0.4 }); } g.line(range(-36, 36).map((i) => [X(i / 10), Y(bell(i / 10))]), { c: 'blue', w: 3, upto: at(0) }); g.line(range(-72, 72).map((i) => [X(i / 20), Y((i / 20) ** 2 * bell(i / 20))]), { c: 'yellow', w: 3, upto: sq }); say(g, 'φ(z)', 214, 32, at(0), 'blue', 15); say(g, 'z² φ(z)', 330, 76, sq, 'yellow', 15, 'center');
      if (hel > 0) { g.line([[X(-3.6), 236], [X(3.6), 236]], { c: 'soft', w: 1, o: hel }); g.line(range(-36, 36).map((i) => [X(i / 10), Y2((i / 10) * bell(i / 10))]), { c: 'pink', w: 2.5, upto: hel }); say(g, 'z φ(z)', 330, 204, hel, 'pink', 15, 'center'); } if (sl > 0) { range(-35, 34).forEach((i) => { const x = i / 10, d = bell(x) - x * x * bell(x), y = Y(Math.min(bell(x), x * x * bell(x))), t = Math.abs(d) * 270; g.rect(X(x), y - t, 4, t, { c: d > 0 ? 'green' : 'red', w: 0, fill: 0.55, o: sl }); }); say(g, 'green area = red area', 24, 26, sl, 'green', 14, 'left', true); } say(g, 'area under both: 1', 200, 280, at(4) * (1 - end), 'ink', 16, 'center', true); say(g, `up to z = ${fix(z, 1)}: under φ ${fix(A, 3)}, under z²φ ${fix(B, 3)}`, 200, 230, end, 'ink', 14, 'center'); say(g, `the difference is z φ(z) = ${fix(z * bell(z), 3)}`, 200, 254, end, 'pink', 14, 'center');
    },
  },
  '12.5': {
    title: 'A slice through a tilted hill',
    beats: [
      { say: 'Two standard normals that are linked: heights of father and son, in standard units. The cloud is a tilted hill. Here the correlation is 0.6.' },
      { say: 'You learn that $X = 1.5$. Keep only the points in a thin strip there. How are their $Y$ spread?' },
      { say: 'Again a bell. Its middle is not 1.5 but $0.6 \\cdot 1.5 = 0.9$. The son of a very tall father is tall, but less so: regression towards the mean.' },
      { say: 'It is also narrower: its variance is $1 - 0.6^2 = 0.64$. That part of $Y$ has nothing to do with $X$, so it stays the same in every strip.' },
      { say: 'The reason: $Y = 0.6X + 0.8Z$, with $Z$ independent of $X$. Knowing $X$ fixes the first part and says nothing about the second.' },
      { say: 'Move the strip and the correlation. The means of all strips lie on one line, of slope $\\rho$.' },
    ],
    controls: [{ id: 'x', label: '$X$', min: -2, max: 2, step: 0.1, value: 1.5 }, { id: 'r', label: 'correlation $\\rho$', min: -0.9, max: 0.9, step: 0.1, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), r = end > 0 ? v.r : 0.6, x = end > 0 ? tour(end, v.x, -1.5) : 1.5, u = pool(1250), S = 40, O = [140, 150], P = (a, b) => [O[0] + a * S, O[1] - b * S], st = Math.max(at(1), end), sh = Math.max(at(2), end), nar = Math.max(at(3), end), k = Math.sqrt(1 - r * r);
      g.line([P(-3.2, 0), P(3.2, 0)], { c: 'soft', w: 1 }); g.line([P(0, -3.2), P(0, 3.2)], { c: 'soft', w: 1 }); range(0, 499).forEach((i) => { const R = Math.sqrt(-2 * Math.log(u[i] || 1e-9)), t = 2 * Math.PI * u[1000 + i], a = R * Math.cos(t), b = r * a + k * R * Math.sin(t); if (Math.abs(a) > 3.2 || Math.abs(b) > 3.2) return; const inn = Math.abs(a - x) < 0.25; g.dot(P(a, b), { c: inn && st > 0.3 ? 'yellow' : 'blue', r: inn && st > 0.3 ? 3 : 1.8, o: clamp(at(0) * 510 - i) * (inn ? 1 : 1 - 0.55 * st) }); }); g.rect(P(x - 0.25, 0)[0], 22, 0.5 * S, 256, { c: 'yellow', w: 1, fill: 0.08, o: st }); g.line([P(-3, -3 * r), P(3, 3 * r)], { c: 'red', w: 1.8, dash: true, o: end });
      g.line([[290, 22], [290, 278]], { c: 'soft', w: 1, o: sh }); g.line(range(-32, 32).map((i) => [290 + bell(i / 10) * 150, 150 - (i / 10) * S]), { c: 'soft', w: 1.5, dash: true, o: nar }); g.line(range(-32, 32).map((i) => [290 + bell(i / 10, r * x, k) * 150, 150 - (i / 10) * S]), { c: 'yellow', w: 3, upto: sh }); g.line([P(x, r * x), [290 + bell(0, 0, k) * 150, 150 - r * x * S]], { c: 'red', w: 1.5, dash: true, o: sh }); say(g, `mean ${fix(r * x, 2)}`, 396, r * x < 0 ? 30 : 246, sh, 'red', 14, 'right', true); say(g, `variance ${fix(1 - r * r, 2)}`, 396, r * x < 0 ? 50 : 266, nar, 'yellow', 14, 'right', true); g.tex(`Y = ${fix(r, 1).replace('−', '-')}X + ${fix(k, 2)}Z`, [140, 288], { size: 14, o: Math.max(at(4), end) });
    },
  },
};
