// Chapters 18 to 25 and the two envelopes, third pass: sections that had problems but no picture of the idea.
import { PIX, Phi, bell, clamp, fix, memo, mix, normals, pool, range, say, total, tour } from './tools.js';
import { inkOn } from '../stage.js';

const pois = (m, k) => { let p = Math.exp(-m); for (let i = 1; i <= k; i++) p *= m / i; return p; };
const RUNS = memo((seed, p, n) => { const u = pool(seed, n + 1); let s = 0; return range(1, n).map((i) => (s += u[i] < p ? 1 : 0) / i); });
const WEB = [[0, 1, 1, 0], [0, 0, 1, 0], [1, 0, 0, 0], [0, 0, 1, 0]];
const RANK = memo((d, k) => { let r = [1, 0, 0, 0]; for (let t = 0; t < k; t++) r = r.map((_, j) => (1 - d) / 4 + d * total(r.map((x, i) => (x * WEB[i][j]) / total(WEB[i])))); return r; });

export default {
  '6.4': {
    title: 'Two envelopes, and the chance nobody gave',
    beats: [
      { say: 'One envelope holds twice as much as the other. You hold one and see 40. The other holds 20 or 80. Is it worth swapping?' },
      { say: 'The tempting sum: half the time 20, half the time 80, so 50 on average. But that would be true for every amount, and you’d swap for ever.' },
      { say: 'The “half” was never given. It depends on how the pairs were chosen. Suppose the smaller amount is 10, 20, 40 or 80, equally often.' },
      { say: 'Seeing 40 means pair (20, 40) or pair (40, 80). Here both are equally likely, and swapping is right.' },
      { say: 'But seeing 160 can only be the larger half of (80, 160). Then swapping costs 80. The rare big loss pays for all the small gains.' },
      { say: 'Over all amounts the gain of always swapping is 0. Tilt the choice towards small pairs and see which amounts are worth swapping.' },
    ],
    controls: [{ id: 't', label: 'tilt to small pairs', min: 0, max: 4, step: 1, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), q = 1 + (end > 0 ? tour(end, v.t, 3) : 0), small = [10, 20, 40, 80], w = small.map((_, i) => q ** -i), W = total(w), p = w.map((x) => x / W), seen = [10, 20, 40, 80, 160], X = (i) => 58 + i * 62, first = (1 - at(2)) * (1 - end), dist = Math.max(at(2), end);
      if (first > 0) { g.rect(60, 90, 100, 64, { c: 'yellow', w: 2, fill: 0.2, o: first }); say(g, '40', 110, 122, first * at(0), 'yellow', 24, 'center', true); g.rect(240, 90, 100, 64, { c: 'soft', w: 2, fill: 0.08, o: first }); say(g, '20 or 80', 290, 122, first * at(0), 'ink', 18, 'center'); say(g, 'yours', 110, 172, first, 'soft', 13, 'center'); say(g, 'the other', 290, 172, first, 'soft', 13, 'center'); say(g, '½ · 20 + ½ · 80 = 50, more than 40', 200, 222, first * at(1), 'red', 16, 'center', true); }
      small.forEach((s, i) => { const a = dist * clamp(at(2) * 5 - i + (end > 0 ? 9 : 0)), h = p[i] * 90, on = at(3) > 0.5 && at(4) < 0.5 && !(end > 0) ? i === 1 || i === 2 : at(4) > 0.5 && !(end > 0) ? i === 3 : true; g.rect(X(i) + 4, 112 - h, 54, h, { c: on ? 'blue' : 'soft', w: 1, fill: on ? 0.6 : 0.2, o: a }); say(g, `${s}, ${2 * s}`, X(i) + 31, 124, a, on ? 'ink' : 'soft', 12, 'center'); say(g, fix(p[i], 2), X(i) + 31, 112 - h - 9, a, 'blue', 12, 'center'); }); say(g, 'pair', 24, 124, dist, 'soft', 12, 'center');
      const gain = seen.map((_, i) => { const lo = i > 0 ? p[i - 1] / 2 : 0, hi = i < 4 ? p[i] / 2 : 0; return { mass: lo + hi, e: (hi * seen[i] - (lo * seen[i]) / 2) / (lo + hi) }; }), show = (i) => (end > 0 ? 1 : i === 2 ? at(3) : i === 4 ? at(4) : 0); g.line([[20, 206], [386, 206]], { c: 'soft', w: 1.5, o: Math.max(at(3), end) }); gain.forEach((x, i) => { const o = show(i), h = x.e * 0.62; g.rect(X(i) - 12, h > 0 ? 206 - h : 206, 24, Math.abs(h), { c: h > 0 ? 'green' : 'red', w: 0, fill: 0.8, o }); say(g, `sees ${seen[i]}`, X(i), h > 0 ? 218 : 194, o, 'ink', 12, 'center'); say(g, `${x.e > 0 ? '+' : ''}${fix(x.e, 0)}`, X(i), h > 0 ? 206 - h - 9 : 206 - h + 10, o, h > 0 ? 'green' : 'red', 13, 'center', true); }); say(g, 'mean gain from swapping', 20, 148, Math.max(at(3), end), 'soft', 12); const all = total(gain.map((x) => x.mass * x.e)); say(g, `weighted over all: ${fix(Math.abs(all), 2)}`, 384, 284, end, 'yellow', 15, 'right', true);
    },
  },
  '18.3': {
    title: 'Hang the chances on powers of $s$',
    beats: [
      { say: 'A die with three faces: 0, 1, 2 with chances 0.2, 0.5, 0.3. Hang each chance on a power of $s$: $0.2 + 0.5s + 0.3s^2$. The power is only a label.' },
      { say: 'Roll it twice and add. For the sum 2 you need 0 and 2, 1 and 1, or 2 and 0: a diagonal of the table.' },
      { say: 'Now multiply the polynomial by itself. $s^1 \\cdot s^1 = s^2$: powers add, just as the results do, and coefficients multiply, just as chances do.' },
      { say: 'So collecting equal powers does exactly the sorting of the table. The generating function of a sum is the product. That is all there is to it.' },
      { say: 'At $s = 1$ all labels vanish and the total is 1. The slope there is the mean: $s^k$ has the slope $k$.' },
      { say: 'Move the chances. Read the sum’s law off the diagonals.' },
    ],
    controls: [{ id: 'a', label: 'chance of 0', min: 0, max: 0.5, step: 0.05, value: 0.2 }, { id: 'c', label: 'chance of 2', min: 0, max: 0.5, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 0.5) : 0.2, c = end > 0 ? v.c : 0.3, p = [a, 1 - a - c, c], col = ['blue', 'green', 'yellow', 'pink', 'red'], S = 52, ox = 60, oy = 46, tab = Math.max(at(1), end), pow = Math.max(at(2), end), sum = Math.max(at(3), end), sl = at(4) * (1 - end), L = ['1', 's', 's²', 's³', 's⁴'];
      if (tab < 1) p.forEach((x, k) => { const o = (1 - tab) * clamp(at(0) * 4 - k), X = 90 + k * 100; g.rect(X, 150 - x * 130, 44, x * 130, { c: col[k], w: 0, fill: 0.75, o }); say(g, String(k), X + 22, 164, o, 'soft', 13, 'center'); say(g, `${fix(x, 1)}${k ? ' ' + L[k] : ''}`, X + 22, 200, o, col[k], 18, 'center', true); if (k < 2) say(g, '+', X + 72, 200, o, 'soft', 18, 'center'); });
      if (tab > 0) { p.forEach((x, i) => { say(g, pow > 0.5 ? `${fix(x, 2)}${i ? L[i] : ''}` : String(i), ox + i * S + S / 2, oy - 14, tab, 'soft', 13, 'center'); say(g, pow > 0.5 ? `${fix(x, 2)}${i ? L[i] : ''}` : String(i), ox - 8, oy + i * S + S / 2, tab, 'soft', 13, 'right'); p.forEach((y, j) => { const hot = sl > 0 ? 0.3 : at(1) > 0 && pow < 0.5 && i + j !== 2 && !(end > 0) ? 0.35 : 1; g.rect(ox + i * S + 2, oy + j * S + 2, S - 4, S - 4, { c: col[i + j], w: 1.2, fill: 0.35, o: tab * hot }); say(g, fix(x * y, 2), ox + i * S + S / 2, oy + j * S + S / 2 - (pow > 0.5 ? 8 : 0), tab * hot, 'ink', 13, 'center'); say(g, L[i + j], ox + i * S + S / 2, oy + j * S + S / 2 + 11, pow * hot, col[i + j], 13, 'center', true); }); });
        range(0, 4).forEach((k) => { const q = total(range(0, 2).map((i) => (k - i >= 0 && k - i < 3 ? p[i] * p[k - i] : 0))), o = sum * (sl > 0 ? 1 - sl : 1); g.rect(250, 46 + k * 31, q * 130, 22, { c: col[k], w: 0, fill: 0.7, o }); say(g, L[k], 244, 57 + k * 31, o, col[k], 14, 'right', true); say(g, fix(q, 2), 256 + Math.min(q, 0.86) * 130, 57 + k * 31, o, 'ink', 13); }); say(g, 'G(s)² , sorted by power', 230, 212, sum * (1 - sl), 'soft', 13); }
      if (sl > 0) { const X = (s) => 240 + s * 110, Y = (y) => 196 - y * 110, G = (s) => p[0] + p[1] * s + p[2] * s * s, m = p[1] + 2 * p[2]; g.line([[X(0), 196], [X(1.25), 196]], { c: 'soft', w: 1.5, o: sl }); g.line(range(0, 24).map((i) => [X(i / 20), Y(G(i / 20))]), { c: 'blue', w: 3, upto: sl }); g.line([[X(0.55), Y(1 - 0.45 * m)], [X(1.2), Y(1 + 0.2 * m)]], { c: 'red', w: 2, o: sl }); g.dot([X(1), Y(1)], { c: 'yellow', r: 5, o: sl }); say(g, 's = 1', X(1), 210, sl, 'soft', 12, 'center'); say(g, `slope ${fix(m, 1)} = mean`, 240, 236, sl, 'red', 15, 'left', true); }
      say(g, `mean of one roll ${fix(p[1] + 2 * p[2], 2)}, of the sum ${fix(2 * (p[1] + 2 * p[2]), 2)}`, 200, 262, end, 'ink', 14, 'center');
    },
  },
  '18.4': {
    title: 'All the moments, packed in one curve',
    beats: [
      { say: 'Take $e^{tX}$ and average it: $M(t) = E[e^{tX}]$. What is this curve good for?' },
      { say: 'Unroll the exponential: $e^{tX} = 1 + tX + \\frac{t^2X^2}{2} + \\frac{t^3X^3}{6} + \\cdots$. Average each piece on its own.' },
      { say: 'So $M(t) = 1 + tE[X] + \\frac{t^2}{2}E[X^2] + \\cdots$. Every moment sits at its own power of $t$. Height, slope and bend at 0 are $1$, $E[X]$ and $E[X^2]$.' },
      { say: 'Shift and stretch: $e^{t(aX + b)} = e^{bt}\\,e^{(at)X}$. So $M$ gets a factor $e^{bt}$ and runs $a$ times as fast.' },
      { say: 'Independent parts: $e^{t(X+Y)} = e^{tX}e^{tY}$, so $M_{X+Y} = M_X M_Y$. And if two laws share $M$ near 0, they are the same law: the curve is a fingerprint.' },
      { say: 'A coin that shows 0 or 1. Move $p$ and the number of terms: the pieces close in on the curve, first near $t = 0$.' },
    ],
    controls: [{ id: 'p', label: 'chance of 1', min: 0.1, max: 0.9, step: 0.1, value: 0.6 }, { id: 'n', label: 'terms', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.2) : 0.6, n = end > 0 ? Math.round(v.n) : 1 + Math.round(at(2) * 2), M = (t) => 1 - p + p * Math.exp(t), F = [1, 1, 2, 6, 24, 120], T = (t, k) => 1 + total(range(1, k - 1).map((j) => (p * t ** j) / F[j])), X = (t) => 200 + t * 80, Y = (y) => 216 - y * 34, sh = at(3) * (1 - end), pr = at(4) * (1 - end), t = 1.2;
      g.line([[X(-2.2), 216], [X(2.2), 216]], { c: 'soft', w: 1.5 }); g.line([[X(0), 226], [X(0), 24]], { c: 'soft', w: 1 }); range(-2, 2).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 236, 1, 'soft', 12, 'center')); say(g, 't', X(2.2) + 6, 228, 1, 'soft', 13); const cl = (f) => range(-42, 40).map((i) => [X(i / 20), Y(f(i / 20))]).filter((q) => q[1] > 12); g.line(cl(M), { c: 'blue', w: 3.2, upto: at(0) }); say(g, 'M(t)', X(1.5) - 12, Y(M(1.5)) - 8, at(0) * (1 - sh) * (1 - pr), 'blue', 14, 'right', true);
      const ap = Math.max(at(1) > 0 ? at(1) * 0.6 : 0, at(2), end) * (1 - sh) * (1 - pr); g.line(cl((x) => T(x, n)), { c: 'yellow', w: 2.4, dash: true, o: ap }); say(g, `${n} term${n > 1 ? 's' : ''}`, 24, 30, ap, 'yellow', 14, 'left', true); if (at(1) > 0 && at(2) < 1 && end === 0 && sh === 0 && pr === 0) { let y = 0; range(0, 3).forEach((j) => { const h = j ? (p * t ** j) / F[j] : 1, o = clamp(at(1) * 5 - j) * (1 - at(2)); g.rect(X(t) - 9, Y(y + h), 18, Y(y) - Y(y + h), { c: ['soft', 'green', 'pink', 'red'][j], w: 0, fill: 0.7, o }); say(g, ['1', 't·X', 't²X²/2', 't³X³/6'][j], X(t) + 16, (Y(y) + Y(y + h)) / 2 - (j === 3 ? 8 : 0), o, ['soft', 'green', 'pink', 'red'][j], 12); y += h; }); }
      say(g, `slope at 0: ${fix(p, 1)} = mean`, 24, 262, Math.max(at(2), end) * (1 - sh) * (1 - pr), 'green', 14); g.line(cl((x) => Math.exp(0.5 * x) * M(2 * x)), { c: 'pink', w: 2.6, upto: sh, o: sh * (1 - pr) }); say(g, 'pink: 2X + ½', 24, 30, sh * (1 - pr), 'pink', 14, 'left', true); g.line(cl((x) => M(x) ** 2), { c: 'green', w: 2.6, upto: pr }); say(g, 'green: two tosses, M(t)²', 24, 30, pr, 'green', 14, 'left', true); say(g, `gap at t = 1: ${fix(Math.abs(M(1) - T(1, n)), 3)}`, 376, 262, end, 'yellow', 14, 'right');
    },
  },
  '19.3': {
    title: 'The more you know, the better the bound',
    beats: [
      { say: 'A coin is tossed 100 times. How likely are 75 heads or more? Suppose you know only that the count isn’t negative and has mean 50.' },
      { say: 'Then Markov is all you have: $P(X \\ge 75) \\le \\frac{50}{75} \\approx 0.67$. It can’t be better: a lump of $\\frac23$ at 75 and the rest at 0 also has mean 50.' },
      { say: 'Now add the variance, 25. Values 25 away or more hold at least $25^2$ of squared distance each, so $P(|X - 50| \\ge 25) \\le \\frac{25}{25^2} = 0.04$. That is Chebyshev.' },
      { say: 'Chebyshev is Markov, used on the squared distance. A new bound is often an old one, asked about a better quantity.' },
      { say: 'Know also that it is a sum of independent bounded steps, and exponentials apply: Hoeffding gives $e^{-2 \\cdot 25^2/100} \\approx 0.000004$.' },
      { say: 'So choose by what you know: a mean, a variance, or independent steps. Move the limit. The scale counts zeros after the point.' },
    ],
    controls: [{ id: 'a', label: 'at least', min: 55, max: 95, step: 5, value: 75 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 90) : 75, X = (k) => 20 + k * 3.6, mk = Math.max(at(1), end), ch = Math.max(at(2), end), ho = Math.max(at(4), end), B = [50 / a, Math.min(1, 25 / (a - 50) ** 2), Math.exp((-2 * (a - 50) ** 2) / 100)], w = (b) => 24 + 15 * Math.min(18, -Math.log10(b));
      g.line([[20, 130], [380, 130]], { c: 'soft', w: 2 }); [0, 50, 100].forEach((k) => say(g, String(k), X(k), 143, 1, 'soft', 12, 'center')); const only = at(2) + end > 0 ? 0 : at(1); range(28, 72).forEach((k) => g.rect(X(k) - 1.5, 130 - bell(k, 50, 5) * 1000 * at(0), 3, bell(k, 50, 5) * 1000 * at(0), { c: 'blue', w: 0, fill: 0.7, o: 1 - 0.7 * only })); g.line([[X(a), 26], [X(a), 130]], { c: 'red', w: 2, dash: true }); say(g, `${fix(a, 0)} or more`, a > 80 ? X(a) - 6 : X(a) + 6, 32, 1, 'red', 13, a > 80 ? 'right' : 'left'); if (only > 0) { g.rect(X(75) - 6, 130 - 66 * only, 12, 66 * only, { c: 'yellow', w: 0, fill: 0.85 }); g.rect(X(0) - 4, 130 - 33 * only, 12, 33 * only, { c: 'yellow', w: 0, fill: 0.85 }); say(g, '⅔', X(75) + 14, 80, only, 'yellow', 14); say(g, '⅓', X(0) + 16, 108, only, 'yellow', 14); }
      const sq = at(2) * (1 - at(4)) * (1 - end); g.rect(X(50), 130 - 0 - 90, X(75) - X(50), 90, { c: 'yellow', w: 1.5, fill: 0.12, o: sq }); say(g, '25²', X(62.5), 56, sq, 'yellow', 15, 'center'); const move = at(3) * (1 - at(4)) * (1 - end); say(g, 'Markov on (X − 50)²', 24, 40, move, 'yellow', 14, 'left', true); g.arrow([24, 56], [24 + 110 * move, 56], { c: 'yellow', w: 2, o: move });
      [['Markov: the mean', B[0], 'yellow', mk], ['Chebyshev: and the variance', B[1], 'green', ch], ['Hoeffding: independent steps', B[2], 'pink', ho]].forEach(([s, b, c, o], i) => { const y = 164 + i * 40; say(g, s, 20, y, o, c, 13); g.rect(20, y + 9, w(b) * o, 14, { c, w: 0, fill: 0.75, o }); say(g, b > 0.001 ? fix(b, 3) : `${fix(b / 10 ** Math.floor(Math.log10(b)), 0)} · 10⁻${String(-Math.floor(Math.log10(b))).replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])}`, 26 + w(b) * o, y + 16, o, 'ink', 13); });
    },
  },
  '20.3': {
    title: 'What the long run can promise',
    beats: [
      { say: 'A coin with chance 0.3. This path is the share of heads so far. It wanders, then calms down near 0.3.' },
      { say: 'Many people toss. Early on the shares are spread wide. The spread is $\\sqrt{\\frac{p(1-p)}{n}}$, so four times the tosses halve it.' },
      { say: 'Draw a tube of any width around 0.3. The law says: the chance to lie inside it at time $n$ goes to 1. In the strong form: almost every path enters it and stays.' },
      { say: 'So “probability is long-run frequency” is a theorem here, not the definition. Used as a definition it would go in a circle: “close, with high probability” already uses the word.' },
      { say: 'And no finite run proves anything. A path at 0.4 after 100 tosses is unlikely at 0.3, but allowed. Frequencies measure a probability, as a ruler measures a length: well, but never exactly.' },
      { say: 'Move the chance and the width of the tube. Count how many paths are inside at the end.' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.1, max: 0.9, step: 0.1, value: 0.3 }, { id: 'e', label: 'half width', min: 0.02, max: 0.2, step: 0.02, value: 0.06 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? v.p : 0.3, e = end > 0 ? tour(end, v.e, 0.16) : 0.06, n = 400, X = (i) => 34 + i * 0.86, Y = (s) => 226 - s * 200, paths = range(1, 14).map((k) => RUNS(2000 + 7 * k, p, n)), many = Math.max(at(1), end), tube = Math.max(at(2), end); g.line([[34, 226], [386, 226]], { c: 'soft', w: 1.5 }); [0, 0.5, 1].forEach((y) => say(g, String(y), 28, Y(y), 1, 'soft', 12, 'right')); [100, 200, 400].forEach((k) => say(g, String(k), X(k) - (k === 400 ? 6 : 0), 239, 1, 'soft', 12, 'center'));
      g.rect(34, Y(p + e), 352, Y(p - e) - Y(p + e), { c: 'yellow', w: 1, fill: 0.16, o: tube }); g.line([[34, Y(p)], [386, Y(p)]], { c: 'yellow', w: 1.5, dash: true }); paths.forEach((s, k) => { const o = k ? many * 0.75 : 1, inn = Math.abs(s[n - 1] - p) <= e; g.line(range(0, 99).map((i) => [X(i * 4 + 4), Y(s[i * 4 + 3])]), { c: k ? (tube > 0.5 && !inn ? 'red' : 'blue') : 'green', w: k ? 1.1 : 2.4, o, upto: k ? many : at(0) }); }); const w = at(1) * (1 - at(2)) * (1 - end); [1, -1].forEach((s) => g.line(range(2, 100).map((i) => [X(i * 4), Y(p + s * 2 * Math.sqrt((p * (1 - p)) / (4 * i)))]), { c: 'pink', w: 2, dash: true, o: w }));
      const c = at(3) * (1 - at(4)) * (1 - end); g.arrow([150, 262], [250, 262], { c: 'pink', w: 2, o: c }); g.arrow([250, 278], [150, 278], { c: 'pink', w: 2, o: c }); say(g, 'probability', 142, 270, c, 'ink', 14, 'right'); say(g, 'long run', 258, 270, c, 'ink', 14); const u = at(4) * (1 - end); g.dot([X(100), Y(0.4)], { c: 'red', r: 6, o: u }); say(g, `0.40 after 100: ${fix(0.1 / Math.sqrt(0.0021), 1)} standard deviations out`, 200, 268, u, 'red', 14, 'center'); say(g, `inside after 400 tosses: ${paths.filter((s) => Math.abs(s[n - 1] - p) <= e).length} of 14`, 200, 268, end, 'yellow', 15, 'center', true);
    },
  },
  '21.3': {
    title: 'The central limit theorem, read slowly',
    beats: [
      { say: 'Add up $n$ independent copies with mean $\\mu$ and standard deviation $\\sigma$. The sum $S_n$ runs away: its centre is $n\\mu$ and its width $\\sigma\\sqrt n$. No limit there.' },
      { say: 'Subtract the centre: $S_n - n\\mu$. Now it stays in place, but it keeps getting wider.' },
      { say: 'Divide by the width: $Z_n = \\frac{S_n - n\\mu}{\\sigma\\sqrt n}$. Now the mean is 0 and the deviation 1 for every $n$. Whatever still changes is only the shape.' },
      { say: 'The theorem speaks of the staircase of $Z_n$: at each $z$, $P(Z_n \\le z) \\to \\Phi(z)$. The bars themselves never become a curve, but the staircase does.' },
      { say: 'Read the small print: independent, equal laws, and a finite variance. The shape of one copy isn’t mentioned, and that is the wonder.' },
      { say: 'Here a biased coin. Move $n$ and $p$. The nearer $p$ is to 0 or 1, the longer it takes.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 60, step: 1, value: 12 }, { id: 'p', label: '$p$', min: 0.05, max: 0.95, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 60)) : Math.round(mix(2, 24, at(0))), p = end > 0 ? v.p : 0.3, m = n * p, s = Math.sqrt(m * (1 - p)), P = [(1 - p) ** n]; for (let k = 1; k <= n; k++) P.push((P[k - 1] * (n - k + 1) * p) / (k * (1 - p))); const c = Math.max(at(1), end), d = Math.max(at(2), end), st = at(3) * (1 - at(4)) + end * 0, unit = mix(12, 46 * s, d) / 1, X = (k) => mix(30, 200, c) + ((k - mix(0, m, c)) * mix(12, 46 / s, d)), top = mix(330, 200 * s, d);
      void unit; if (!(st > 0.99)) { g.line([[14, 170], [386, 170]], { c: 'soft', w: 2 }); P.forEach((q, k) => { const x = X(k), w = mix(12, 46 / s, d); if (x > 10 && x < 390) g.rect(x - w / 2 + 0.5, 170 - Math.min(150, q * top), Math.max(1, w - 1), Math.min(150, q * top), { c: 'blue', w: 0, fill: 0.7, o: 1 - st }); }); const be = Math.max(d, 0) * (1 - st); g.line(range(-35, 35).map((i) => [200 + i * 4.6, 170 - bell(i / 10) * 200]), { c: 'yellow', w: 2.2, dash: true, o: be }); if (d > 0.5) range(-3, 3).forEach((k) => say(g, String(k).replace('-', '−'), 200 + 46 * k, 183, d * (1 - st), 'soft', 12, 'center')); }
      if (st > 0) { const Y = (q) => 190 - q * 150; let a = 0; const pts = []; P.forEach((q, k) => { const x = 200 + ((k - m) / s) * 46; pts.push([clamp(x, 14, 386), Y(a)]); a += q; pts.push([clamp(x, 14, 386), Y(a)]); }); g.line([[14, Y(0)], ...pts, [386, Y(1)]], { c: 'blue', w: 2.4, upto: st }); g.line(range(-40, 40).map((i) => [200 + i * 4.6, Y(Phi(i / 10))]), { c: 'yellow', w: 2.2, dash: true, o: st }); g.line([[14, Y(0)], [386, Y(0)]], { c: 'soft', w: 1.5, o: st }); say(g, 'chance to be at most z', 20, 26, st, 'soft', 12); }
      say(g, `n = ${n}`, 384, 24, 1, 'ink', 15, 'right', true); say(g, `centre ${fix(mix(m, 0, c), 1)}`, 20, 216, 1, 'green', 14, 'left', true); say(g, `width ${fix(mix(s, 1, d), 2)}`, 160, 216, 1, 'pink', 14, 'left', true); const sm = at(4) * (1 - end); ['independent', 'equal laws', 'finite variance'].forEach((t, i) => { g.rect(20 + i * 124, 240, 112, 28, { c: 'green', w: 1.5, fill: 0.15, o: clamp(sm * 4 - i) }); say(g, t, 76 + i * 124, 254, clamp(sm * 4 - i), 'green', 13, 'center'); }); let gap = 0, a = 0; P.forEach((q, k) => { const f = Phi((k - m) / s); gap = Math.max(gap, Math.abs(a - f), Math.abs(a + q - f)); a += q; }); say(g, `largest gap between the staircases: ${fix(gap, 3)}`, 20, 254, end, 'yellow', 14, 'left', true);
    },
  },
  '22.3': {
    title: 'Convergence, asked through smooth questions',
    beats: [
      { say: 'A lump of chance sits at $\\frac1n$ and moves to 0. Surely its limit is a lump at 0. But the staircases disagree: just at 0, the height is 0 for every $n$, and 1 in the limit.' },
      { say: 'That is why the definition skips points where the limit jumps. Is there a definition without an exception?' },
      { say: 'Yes: ask test questions. Take a bounded continuous curve $g$ and compare the averages $E[g(X_n)]$ and $E[g(X)]$.' },
      { say: 'Here $E[g(X_n)] = g\\left(\\frac1n\\right)$, and that goes to $g(0)$, because $g$ has no jump. Every such $g$ says yes. So $X_n \\to 0$ in distribution.' },
      { say: 'A question with a jump can be fooled: “is it 0 or less?” says 0, 0, 0 and then 1. And an unbounded one can be fooled by a rare giant.' },
      { say: 'The Portmanteau theorem: both definitions agree. It also explains continuous mapping in one line: if $h$ is continuous, $g(h(x))$ is just another test question. Move $n$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 30, step: 1, value: 3 }, { id: 'j', label: 'test curve', min: 0, max: 1, step: 1, value: 0, format: (x) => ['bell', 'jump'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 25)) : 1 + Math.round(11 * Math.max(at(0), 0)), slide = at(4) > 0 && end === 0 ? 1 + Math.round(24 * at(4)) : at(3) > 0 && end === 0 ? 1 + Math.round(20 * at(3)) : n, N = end > 0 ? n : slide, x = 1 / N, X = (t) => 160 + t * 180, Y = (f) => 236 - f * 74, jump = end > 0 ? v.j > 0.5 : at(4) > 0.02, G = (t) => 0.55 + 0.4 * Math.cos(2.6 * t - 0.5), J = (t) => (t <= 0 ? 1 : 0), q = Math.max(at(2), end);
      const S = (f) => 104 - f * 70; g.line([[14, 104], [386, 104]], { c: 'soft', w: 1.5 }); g.line([[14, 104], [X(x), 104], [X(x), 34], [386, 34]], { c: 'blue', w: 3 }); g.line([[14, 104], [X(0), 104], [X(0), 34], [386, 34]], { c: 'yellow', w: 2, dash: true }); g.dot([X(0), S(0)], { c: 'blue', r: 5 }); g.dot([X(0), S(1)], { c: 'yellow', r: 5 }); say(g, `n = ${N}`, 384, 54, 1, 'blue', 15, 'right', true); say(g, 'limit', X(0) - 10, 60, 1, 'yellow', 13, 'right'); g.rect(X(0) - 8, 24, 16, 90, { c: 'red', w: 2, fill: 0.08, o: at(1) * (1 - at(2)) }); say(g, 'skipped', X(0) - 14, 86, at(1) * (1 - at(2)), 'red', 13, 'right'); say(g, '0', X(0), 122, 1, 'soft', 13, 'center');
      if (q > 0) { g.line([[14, 236], [386, 236]], { c: 'soft', w: 1.5, o: q }); if (jump) { g.line([[14, Y(1)], [X(0), Y(1)]], { c: 'pink', w: 3, o: q }); g.line([[X(0), Y(0)], [386, Y(0)]], { c: 'pink', w: 3, o: q }); } else g.line(range(-16, 25).map((i) => [X(i / 20), Y(G(i / 20))]), { c: 'pink', w: 3, upto: q }); const f = jump ? J : G; g.dot([X(x), Y(f(x))], { c: 'blue', r: 6, o: q }); g.dot([X(0), Y(f(0))], { c: 'yellow', r: 6, o: q }); g.line([[X(x), 104], [X(x), Y(f(x))]], { c: 'blue', w: 1, dash: true, o: q }); say(g, `average now ${fix(f(x), 2)}`, 24, 266, q, 'blue', 15, 'left', true); say(g, `at the limit ${fix(f(0), 2)}`, 376, 266, q, 'yellow', 15, 'right', true); say(g, jump ? 'g jumps at 0' : 'g has no jump', 24, 146, q, 'pink', 13); }
    },
  },
  '22.4': {
    title: 'Who implies whom',
    beats: [
      { say: 'Four ways to settle down. Weakest at the bottom: only the histogram settles. One step up: at a late time, a big gap to the limit is unlikely.' },
      { say: 'Two stronger ways lie above, side by side: almost surely, every path settles. In mean, the average gap goes to 0.' },
      { say: 'Both imply the middle one. If the average gap is small, a big gap must be rare: Markov. If a path stays in the tube for ever, it is in it at a late time.' },
      { say: 'Almost surely but not in mean: the rare giant. With chance $\\frac{1}{n^2}$ the value is $n^2$, else 0. Every path has only finitely many giants, but the average is 1 for ever.' },
      { say: 'In mean but not almost surely: the travelling block. It gets narrower, so the average gap goes to 0. But it passes over every point again and again.' },
      { say: 'One arrow turns back: if the limit is a constant, then histogram and middle agree. Move time and watch both counterexamples.' },
    ],
    controls: [{ id: 'n', label: 'time', min: 1, max: 31, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 26)) : at(4) > 0 ? 1 + Math.round(24 * at(4)) : 2 + Math.round(4 * at(3)), up = Math.max(at(1), end), im = Math.max(at(2), end), B = (x, y, s, c, o) => { g.rect(x, y, 134, 30, { c, w: 2, fill: 0.14, o }); say(g, s, x + 67, y + 15, o, c, 14, 'center', true); }; B(28, 24, 'almost surely', 'green', up); B(238, 24, 'in mean', 'pink', up); B(133, 92, 'in probability', 'blue', clamp(at(0) * 2 - 1)); B(133, 156, 'in distribution', 'yellow', clamp(at(0) * 2)); g.arrow([200, 124], [200, 153], { c: 'soft', w: 2.5, o: at(0) }); g.arrow([110, 56], [160, 90], { c: 'soft', w: 2.5, upto: im, o: im }); g.arrow([290, 56], [240, 90], { c: 'soft', w: 2.5, upto: im, o: im }); say(g, 'Markov', 288, 80, im, 'soft', 12); say(g, 'constant limit', 272, 140, end, 'yellow', 12, 'left'); g.arrow([252, 153], [252, 125], { c: 'yellow', w: 2.5, o: end });
      const X = (t) => 28 + t * 150, a = Math.max(at(3) * (1 - at(4)), end), b = Math.max(at(4), end), x2 = (t) => 222 + t * 150; if (a > 0) { g.line([[X(0), 272], [X(1), 272]], { c: 'soft', w: 1.5, o: a }); const h = Math.min(70, 7 * n), w = Math.max(1.6, 150 / n / n); g.rect(X(0), 272 - h, w, h, { c: 'green', w: 0, fill: 0.8, o: a }); say(g, `width 1/${n * n}, height ${n * n}`, X(0) + 34, 226, a, 'green', 13); say(g, 'average 1', X(0) + 34, 246, a, 'ink', 13); say(g, 'the giant', X(0.5), 285, a, 'soft', 12, 'center'); }
      if (b > 0) { const k = Math.floor(Math.log2(n)), m = n - 2 ** k, w = 1 / 2 ** k; g.line([[x2(0), 272], [x2(1), 272]], { c: 'soft', w: 1.5, o: b }); g.rect(x2(m * w), 238, w * 150, 34, { c: 'pink', w: 0, fill: 0.75, o: b }); g.line([[x2(0.36), 232], [x2(0.36), 276]], { c: 'yellow', w: 2, o: b }); say(g, `average 1/${2 ** k}`, x2(0), 222, b, 'pink', 13); say(g, 'the travelling block', x2(0.5), 285, b, 'soft', 12, 'center'); }
    },
  },
  '23.3': {
    title: 'How much must the state remember?',
    beats: [
      { say: 'A Markov chain is where the present decides the odds of the future. Two histories, the same place now: the same odds from here on.' },
      { say: 'A process that breaks this: it rains tomorrow with chance 0.9 after two wet days, 0.5 if only today was wet. Knowing “today: rain” isn’t enough.' },
      { say: 'But that is a fault of our state, not of the weather. Let the state be the last two days: four states, and the present decides again.' },
      { say: 'Every move goes from (yesterday, today) to (today, tomorrow). So half of the moves are impossible, and those that stay carry the odds.' },
      { say: 'Then two steps ahead is a sum over middle states, and the whole future follows from the first state and one table. That is the bargain: a richer state for a simple rule.' },
      { say: 'Choose yesterday and today. The two rainy todays differ, so one day of memory was too little.' },
    ],
    controls: [{ id: 'y', label: 'yesterday', min: 0, max: 1, step: 1, value: 0, format: (x) => ['dry', 'wet'][x] }, { id: 't', label: 'today', min: 0, max: 1, step: 1, value: 1, format: (x) => ['dry', 'wet'][x] }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), Q = { DD: 0.2, WD: 0.4, DW: 0.5, WW: 0.9 }, a = (1 - at(1)) * (1 - end), b = at(1) * (1 - at(2)) * (1 - end), c = Math.max(at(2), end); if (a > 0) { [[60, 'green'], [150, 'pink']].forEach(([y, col], i) => { g.line([[30, y], [70, y + (i ? 26 : -20)], [120, y + (i ? -14 : 30)], [180, 105]], { c: col, w: 3, upto: clamp(at(0) * 2), o: a }); }); g.dot([180, 105], { c: 'yellow', r: 9, o: a }); say(g, 'now', 180, 128, a, 'yellow', 13, 'center'); [40, 105, 170].forEach((y, i) => { g.arrow([192, 105], [320, y], { c: 'blue', w: [2, 5, 3][i], o: a * clamp(at(0) * 2 - 1) }); say(g, ['0.2', '0.5', '0.3'][i], 334, y, a * clamp(at(0) * 2 - 1), 'blue', 14); }); say(g, 'same odds, whatever led here', 200, 230, a * at(0), 'ink', 15, 'center', true); }
      if (b > 0) { [['dry', 'rain', 0.5, 60], ['rain', 'rain', 0.9, 150]].forEach(([p, q, r, y], i) => { const o = b * clamp(at(1) * 3 - i); [p, q].forEach((s, k) => { g.rect(30 + k * 90, y, 78, 34, { c: s === 'rain' ? 'blue' : 'yellow', w: 2, fill: 0.25, o }); say(g, s, 69 + k * 90, y + 17, o, 'ink', 14, 'center'); }); g.arrow([204, y + 17], [262, y + 17], { c: 'soft', w: 2.5, o }); say(g, `rain ${r}`, 272, y + 17, o, 'blue', 16, 'left', true); }); say(g, 'yesterday', 69, 40, b, 'soft', 12, 'center'); say(g, 'today', 159, 40, b, 'soft', 12, 'center'); say(g, 'the same today, different odds', 200, 226, b, 'red', 15, 'center', true); }
      if (c > 0) { const P = { DD: [80, 60], DW: [320, 60], WD: [80, 200], WW: [320, 200] }, name = { DD: 'dry, dry', DW: 'dry, rain', WD: 'rain, dry', WW: 'rain, rain' }, now = end > 0 ? `${v.y > 0.5 ? 'W' : 'D'}${v.t > 0.5 ? 'W' : 'D'}` : null, mv = Math.max(at(3), end), two = at(4) * (1 - end); Object.keys(P).forEach((s) => { ['W', 'D'].forEach((t) => { const to = s[1] + t, q = t === 'W' ? Q[s] : 1 - Q[s], [x, y] = P[s], [X, Y] = P[to], hot = now ? s === now : two > 0 ? s === 'DW' || (s[0] === 'W' ) : true, o = c * mv * (hot ? 1 : 0.2), col = t === 'W' ? 'blue' : 'yellow'; if (to === s) { const d = x < 200 ? -1 : 1; g.circle([x + d * 0, y + (y < 100 ? -28 : 28)], 13, { c: col, w: 1 + 3.5 * q, o }); say(g, fix(q, 1), x + 24, y + (y < 100 ? -32 : 32), o, col, 13); } else { const dx = X - x, dy = Y - y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, off = Math.abs(dx) > 0 && Math.abs(dy) > 0 ? 7 : 0, px = -uy * off, py = ux * off, dg = dx && dy, r1 = dy === 0 ? 48 : dg ? 46 : 34, sq = dg ? 1 : 0.72; g.arrow([x + ux * r1 + px, y + uy * r1 * sq + py], [X - ux * r1 + px, Y - uy * r1 * sq + py], { c: col, w: 1 + 3.5 * q, o }); say(g, fix(q, 1), x + dx * 0.33 + px * 2.4 + (dx === 0 ? 14 : 0), y + dy * 0.33 + py * 2.4 - (dy === 0 ? 10 : 0), o, col, 13, 'center'); } }); });
        Object.entries(P).forEach(([s, [x, y]], i) => { g.rect(x - 42, y - 15, 84, 30, { c: now === s ? 'green' : 'soft', w: now === s ? 3 : 2, fill: now === s ? 0.5 : 0.2, o: c * clamp(at(2) * 5 - i + (end > 0 ? 9 : 0)) }); say(g, name[s], x, y, c * clamp(at(2) * 5 - i + (end > 0 ? 9 : 0)), 'ink', 13, 'center'); }); say(g, 'dry, rain, then rain in two days: 0.45 + 0.20 = 0.65', 200, 282, two, 'green', 13, 'center', true); if (now) { const q = Q[now], w2 = q * Q[now[1] + 'W'] + (1 - q) * Q[now[1] + 'D']; say(g, `rain tomorrow ${fix(q, 2)}, in two days ${fix(w2, 2)}`, 200, 282, end, 'green', 14, 'center', true); } }
    },
  },
  '24.3': {
    title: 'A page is important if important pages say so',
    beats: [
      { say: 'Four pages with links. A surfer starts on page 1 and clicks a link at random, again and again. Where will he be after a long time?' },
      { say: 'Write his chances as a row. One click multiplies the row by the table from the left: $r \\to rP$. Each page hands its chance out along its links.' },
      { say: 'After many clicks the row stops changing: $rP = r$. So $r$ is a left eigenvector with eigenvalue 1. The row that no longer moves is the ranking.' },
      { say: 'But nobody links to page 4, and other webs have traps or strict rhythms. So with chance 0.15 he jumps to any page at all. Now every page can be reached.' },
      { say: 'All other eigenvalues have size at most 0.85. So whatever separates the row from its limit shrinks at least like $0.85^n$. The gap up to 1 is the spectral gap: large gap, quick forgetting.' },
      { say: 'Move the damping and the clicks. A value near 1 trusts the links more, but settles more slowly.' },
    ],
    controls: [{ id: 'd', label: 'follows links', min: 0, max: 1, step: 0.05, value: 0.85 }, { id: 'n', label: 'clicks', min: 0, max: 20, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), d = end > 0 ? v.d : at(3) > 0 ? 0.85 : 1, k = end > 0 ? Math.round(tour(end, v.n, 0)) : at(4) > 0 ? Math.round(12 * at(4)) : at(2) > 0 ? 1 + Math.round(29 * at(2)) : at(1) > 0 ? 1 : 0, r = RANK(d, k), lim = RANK(d, 400), P = [[60, 60], [190, 60], [125, 150], [60, 230]], sz = (x) => 13 + 13 * x;
      WEB.forEach((row, i) => row.forEach((l, j) => { if (!l) return; const [x, y] = P[i], [X, Y] = P[j], L = Math.hypot(X - x, Y - y), ux = (X - x) / L, uy = (Y - y) / L, both = WEB[j][i] ? 5 : 0; g.arrow([x + ux * 26 - uy * both, y + uy * 26 + ux * both], [X - ux * 27 - uy * both, Y - uy * 27 + ux * both], { c: 'soft', w: 2, o: at(0) }); })); if (at(3) > 0) P.forEach(([x, y]) => g.circle([x, y], sz(0.55), { c: 'pink', w: 1, o: 0.6 * Math.max(at(3) * (1 - at(4)), 0) })); P.forEach((p, i) => { g.circle(p, sz(r[i]), { c: 'yellow', w: 2, fill: 0.3 + 0.5 * r[i], o: 1 }); say(g, String(i + 1), p[0], p[1], 1, inkOn('yellow', 0.3 + 0.5 * r[i]), 15, 'center', true); });
      const o = Math.max(at(1), end), X0 = 250; say(g, `after ${k} click${k === 1 ? '' : 's'}`, X0, 38, o, 'soft', 13); r.forEach((x, i) => { const y = 54 + i * 26; say(g, String(i + 1), X0 - 6, y + 9, o, 'soft', 13, 'right'); g.rect(X0, y, 90 * x, 18, { c: 'yellow', w: 0, fill: 0.8, o }); g.line([[X0 + 90 * lim[i], y - 2], [X0 + 90 * lim[i], y + 20]], { c: 'green', w: 2.5, o: Math.max(at(2), end) }); say(g, fix(x, 2), X0 + 98, y + 9, o, 'ink', 13); }); say(g, 'green: the row with rP = r', X0 - 14, 172, Math.max(at(2), end), 'green', 12); const gap = total(range(0, 3).map((i) => Math.abs(r[i] - lim[i]))) / 2; say(g, `distance ${fix(gap, 3)}`, X0 - 14, 200, Math.max(at(4), end), 'blue', 15, 'left', true); say(g, `${fix(d, 2)}ⁿ = ${fix(d ** k, 3)}`, X0 - 14, 222, Math.max(at(4), end), 'soft', 12);
    },
  },
  '25.3': {
    title: 'A tiny rule that builds the whole process',
    beats: [
      { say: 'Events at random, 3 an hour on average. The local rule: in a tiny time $h$ one event comes with chance about $3h$, two practically never, and the past doesn’t matter.' },
      { say: 'Cut the hour into $n$ slices. Each is a small coin with chance $\\frac3n$. So the number of events is nearly binomial, with mean 3.' },
      { say: 'Cut finer. Two events in one slice become impossible, and the binomial becomes the Poisson law $e^{-3}\\frac{3^k}{k!}$.' },
      { say: 'Now suppose you hear that exactly 2 events came in this hour. Where? All slices had the same small chance, so every pair of slices is equally likely.' },
      { say: 'So given the number, the times are just that many points thrown evenly at the hour. Memory of the rate is gone.' },
      { say: 'Move the rate and the slices. The dashed marks are the Poisson law.' },
    ],
    controls: [{ id: 'r', label: 'rate', min: 0.5, max: 6, step: 0.5, value: 3 }, { id: 'n', label: 'slices', min: 12, max: 96, step: 6, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), r = end > 0 ? tour(end, v.r, 5) : 3, n = end > 0 ? Math.round(v.n) : at(2) > 0 ? [12, 24, 48, 96][Math.min(3, Math.floor(at(2) * 4))] : 12, p = r / n, u = pool(2525), w = 352 / n, X = (i) => 24 + i * w, bar = Math.max(at(1), end), giv = at(3) * (1 - end), pt = at(4) * (1 - end), P = [(1 - p) ** n]; for (let k = 1; k <= 12; k++) P.push(k <= n ? (P[k - 1] * (n - k + 1) * p) / (k * (1 - p)) : 0);
      if (giv < 1) range(0, n - 1).forEach((i) => { const hit = u[(i * 7 + n) % 1000] < p; g.rect(X(i) + 0.5, 40, Math.max(1, w - 1), 26, { c: hit ? 'green' : 'soft', w: 0, fill: hit ? 0.9 : 0.25, o: (1 - giv) * clamp(at(0) * (n + 1) - i) }); }); say(g, `${n} slices, chance ${fix(p, 3)} each`, 24, 24, 1 - giv, 'green', 14); if (bar > 0 && giv < 1) { const top = Math.max(0.24, ...P, ...P.map((_, k) => pois(r, k))); P.forEach((q, k) => { const h = (q / top) * 130; g.rect(34 + k * 27, 236 - h, 21, h, { c: 'blue', w: 0, fill: 0.75, o: bar * (1 - giv) }); const y = 236 - (pois(r, k) / top) * 130; g.line([[31 + k * 27, y], [58 + k * 27, y]], { c: 'yellow', w: 2.5, dash: true, o: Math.max(at(2), end) * (1 - giv) }); say(g, String(k), 44 + k * 27, 249, bar * (1 - giv), 'soft', 12, 'center'); }); say(g, 'number of events in the hour', 200, 268, bar * (1 - giv), 'soft', 13, 'center'); }
      if (giv > 0) { range(0, 8).forEach((j) => { const a = Math.floor(u[60 + j] * 12), b0 = Math.floor(u[90 + j] * 11), b = b0 >= a ? b0 + 1 : b0, y = 50 + j * 21, o = giv * clamp(giv * 10 - j); range(0, 11).forEach((i) => g.rect(24 + i * 29.3, y, 27, 14, { c: i === a || i === b ? 'green' : 'soft', w: 0, fill: (i === a || i === b ? 0.9 : 0.18) * (1 - pt), o })); g.line([[24, y + 7], [374, y + 7]], { c: 'soft', w: 1, o: pt }); [a, b].forEach((i, m) => g.dot([24 + (i + 0.2 + 0.6 * u[120 + 2 * j + m]) * 29.3, y + 7], { c: 'yellow', r: 4.5, o: pt })); }); say(g, 'nine hours with exactly 2 events', 24, 30, giv, 'soft', 13); say(g, 'two points, thrown evenly', 200, 262, pt, 'yellow', 16, 'center', true); }
    },
  },
};
void normals;
