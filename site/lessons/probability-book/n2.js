// Chapters 7 to 9: ideas that questions asked for and no lesson showed.
import { C, clamp, fix, knob, mix, pool, range, stage, total } from './draw.js';

const fact = (k) => { let f = 1; for (let i = 2; i <= k; i++) f *= i; return f; };
const poisson = (l, k) => (Math.exp(-l) * l ** k) / fact(k);
const H = (n) => total(range(1, n).map((k) => 1 / k));

export default {
  '7.7': {
    title: 'Count the pairs, not the squares',
    beats: [
      { say: 'Five tries, each a success with chance $p$. The variance needs $E[X^2]$, and that is awkward to sum. Count something easier first.' },
      { say: 'If $X$ tries succeed, then $X(X - 1)$ is the number of ordered pairs of successes. With 3 successes there are $3 \\cdot 2 = 6$.' },
      { say: 'Lay all pairs of tries on a square. The diagonal pairs a try with itself, so it stays out. That leaves $5 \\cdot 4 = 20$ cells.' },
      { say: 'Each cell needs two different tries to succeed: chance $p^2$. Averages add, so $E[X(X-1)] = 20p^2$. In general $n(n-1)p^2$.' },
      { say: 'Now go back: $E[X^2] = n(n-1)p^2 + np$. Take off $(np)^2$, and the variance is $np - np^2 = np(1 - p)$.' },
      { say: 'Move $n$ and $p$. This works for the Poisson law too: there $E[X(X-1)] = \\lambda^2$, so the variance is $\\lambda$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 8, step: 1, value: 5 }, { id: 'p', label: '$p$', min: 0.1, max: 0.9, step: 0.1, value: 0.6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? v.n : 5, p = knob(end, v.p, 0.9, 0.6), W = 200 / n, X = 24, Y = 56, hits = [0.1, 0.8, 0.3, 0.5, 0.7, 0.2, 0.65, 0.45], sq = Math.max(at(1), end), hit = (i) => hits[i] < p, k = range(0, n - 1).filter(hit).length;
      range(0, n - 1).forEach((i) => { s.circle(X + (i + 0.5) * W, Y - 22, 9, hit(i) ? 'green' : 'soft', at(0) * clamp(at(0) * (n + 1) - i), hit(i) ? 0.8 : 0.1); s.circle(X + 200 + 16, Y + (i + 0.5) * W, 7, hit(i) ? 'green' : 'soft', sq, hit(i) ? 0.8 : 0.1); });
      s.grid(n, n, X, Y, W, W, (i, j) => ({ c: i === j ? 'red' : hit(i) && hit(j) ? 'green' : 'soft', fill: i === j ? 0.05 + 0.3 * Math.max(at(2), end) : hit(i) && hit(j) ? 0.7 : 0.08, o: clamp(sq * (n + 1) - i), t: Math.max(at(3), end) > 0.4 && i !== j ? 'p²' : '', size: 12 }));
      s.say(`${k} success${k === 1 ? '' : 'es'}`, X, 278, at(0), 'green', 14); s.say(`${k * (k - 1)} pairs`, 170, 278, sq, 'green', 14);
      const t = [[2, `${n} · ${n - 1} = ${n * (n - 1)} cells`, 'ink'], [3, `E[X(X−1)] = ${fix(n * (n - 1) * p * p)}`, 'green'], [4, `add the mean: ${fix(n * p)}`, 'blue'], [4, `less its square: ${fix(n * p * n * p)}`, 'red'], [4, `variance: ${fix(n * p * (1 - p))}`, 'yellow']]; t.forEach(([b, w, c], i) => s.say(w, 254, 80 + i * 30, Math.max(at(b), end), c, i === 3 ? 12 : 13, 'left', i === 4));
    },
  },
  '7.8': {
    title: 'The bars of waiting shrink at one rate',
    beats: [
      { say: 'Try until the first success, with chance $\\frac14$ each time. Every bar is $\\frac34$ of the one before it.' },
      { say: 'Cut off the first bar and stretch the rest back to total 1. The very same picture comes out. After a failure you stand where you began: no memory.' },
      { say: 'Turn it round. No memory means that the chance of still waiting loses the same share each time. So it must be a power, $q^k$. No other law on whole numbers does that.' },
      { say: 'The variance by first step: a failure costs one try and starts again. It gives $E[X] = \\frac1p = 4$ and $\\mathrm{Var}(X) = \\frac{1 - p}{p^2} = 12$.' },
      { say: 'Some books count only the failures before the success. Then every bar moves one to the left: the mean is 3 instead of 4. The spread stays the same.' },
      { say: 'Move $p$. When $p$ is small, the standard deviation is nearly as large as the mean itself.' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.1, max: 0.8, step: 0.05, value: 0.25 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.6, 0.25), q = 1 - p, sh = at(4) * (1 - end), W = 26, X = (k) => 40 + k * W, B = 220, cut = at(1) * (1 - at(2)) * (1 - end), tail = at(2) * (1 - at(3)) * (1 - end), Hh = Math.min(520, 150 / p), o = 1 - tail;
      s.axis(30, 385, B, range(0, 12).map((k) => [X(k) + 11, String(k)])); range(1, 12).forEach((k) => { const h = p * q ** (k - 1) * Hh, grow = cut > 0 && k > 1 ? mix(1, 1 / q, clamp(cut * 2 - 1)) : 1, x = X(k - sh) - (cut > 0 && k > 1 ? W * clamp(cut * 2 - 1) : 0); s.bar(x, B, 22, h * grow, 'blue', o * clamp(at(0) * 13 - k) * (cut > 0 && k === 1 ? 1 - cut * 2 : 1)); });
      s.say('each bar × ¾', 200, 80, at(0) * (1 - at(1)) * (1 - end), 'blue', 15); s.say('the same bars again', 200, 80, clamp(cut * 3 - 2), 'yellow', 15);
      if (tail > 0) { range(0, 12).forEach((k) => s.bar(X(k), B, 22, q ** k * 150, 'green', tail * clamp(tail * 14 - k))); s.say('chance of still waiting after k tries', 110, 60, tail, 'green', 14); s.say('1, q, q², q³, … each time the same share', 110, 82, tail, 'ink', 13); }
      const m = Math.max(at(3), end), mx = X(1 / p - sh) + 11; s.dash([[Math.min(mx, 380), B], [Math.min(mx, 380), 100]], 'yellow', m); s.say(`mean ${fix(1 / p - sh, 1)}`, 384, 50, m, 'yellow', 15, 'right', true); s.say(`variance ${fix(q / p / p, 1)}`, 384, 74, m, 'ink', 14, 'right'); s.say(`standard deviation ${fix(Math.sqrt(q) / p, 1)}`, 384, 96, end, 'soft', 13, 'right'); s.say('failures before the success', 40, 264, sh, 'pink', 14);
    },
  },
  '7.9': {
    title: 'A hand, counted colour by colour',
    beats: [
      { say: 'A box holds 10 balls: 4 red and 6 blue. Take 3 at once, without putting any back. What is the chance of exactly 2 red?' },
      { say: 'All hands of 3 are equally likely, and there are $\\binom{10}{3} = 120$ of them. So count the good ones.' },
      { say: 'Fill the red part of the hand first: 2 of the 4 red balls. That makes $\\binom42 = 6$ ways.' },
      { say: 'Then the blue part: 1 of the 6 blue balls, 6 ways. Each red choice goes with each blue choice: $6 \\cdot 6 = 36$ hands.' },
      { say: 'So the chance is $\\frac{\\binom42\\binom61}{\\binom{10}{3}} = \\frac{36}{120} = 0.3$. Choices of the good, times choices of the rest, over all choices.' },
      { say: 'Change the box and the hand. The bars show every possible number of red balls.' },
    ],
    controls: [{ id: 'r', label: 'red balls', min: 1, max: 9, step: 1, value: 4 }, { id: 'n', label: 'balls taken', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), R = end > 0 ? v.r : 4, n = end > 0 ? v.n : 3, f = 1 - end; range(0, 9).forEach((i) => { const red = i < R, pick = f > 0 && ((at(2) > 0 && (i === 0 || i === 1)) || (at(3) > 0 && i === 4)); s.circle(50 + i * 33, 50, 13, red ? 'red' : 'blue', at(0), pick ? 0.9 : 0.35, pick ? 3 : 1.5); });
      s.say('10 balls, a hand of 3: 120 hands', 200, 84, at(1) * f, 'soft', 14, 'center'); const reds = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3]];
      if (f > 0) { s.grid(6, 6, 90, 112, 34, 26, (i, j) => ({ c: 'green', fill: 0.5, o: at(3) * clamp(at(3) * 12 - i - j) }), f); reds.forEach(([a, b], i) => { range(0, 3).forEach((k) => s.circle(30 + k * 14, 125 + i * 26, 5, 'red', at(2) * f, k === a || k === b ? 0.95 : 0.08, 1)); }); range(0, 5).forEach((j) => s.circle(107 + j * 34, 281, 6, 'blue', at(3) * f, 0.8, 1)); s.say('6 × 6', 310, 170, at(3) * f, 'green', 18, 'left', true); s.say('36 hands', 310, 194, at(3) * f, 'green', 14); s.say('36/120 = 0.3', 304, 226, at(4) * f, 'yellow', 14, 'left', true); }
      if (end > 0) { const pr = range(0, 6).map((k) => (C(R, k) * C(10 - R, n - k)) / C(10, n)); s.axis(60, 360, 250, range(0, 6).map((k) => [90 + k * 40, String(k)]), end); pr.forEach((x, k) => { if (k > n) return; s.bar(76 + k * 40, 250, 28, x * 130, 'red', end); if (x > 0) s.say(fix(x), 90 + k * 40, 238 - x * 130, end, 'ink', 12, 'center'); }); s.say('number of red balls', 200, 284, end, 'soft', 13, 'center'); }
    },
  },
  '7.10': {
    title: 'The mean of the Poisson law, and when it is too tidy',
    beats: [
      { say: 'The Poisson law with $\\lambda = 3$. Its bars are $e^{-\\lambda}\\frac{\\lambda^k}{k!}$. Is the mean really $\\lambda$?' },
      { say: 'Weigh each bar by its $k$. The $k$ cancels against the factorial: $k \\cdot \\frac{\\lambda^k}{k!} = \\lambda \\cdot \\frac{\\lambda^{k-1}}{(k-1)!}$.' },
      { say: 'So weighed bar $k$ is $\\lambda$ times the old bar $k - 1$. The whole picture has moved one step right and grown $\\lambda$ times.' },
      { say: 'The old bars add up to 1, so the weighed ones add up to $\\lambda$. That is the mean. And the variance is $\\lambda$ too.' },
      { say: 'Real counts are often wilder. If the rate itself differs from day to day, the variance is above the mean. That is called overdispersion, and a Poisson law is then too tidy.' },
      { say: 'Let the rate vary: on half of the days it is higher, on half lower. The mean stays 3, the spread grows.' },
    ],
    controls: [{ id: 'd', label: 'rate up and down by', min: 0, max: 2.8, step: 0.2, value: 1.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), l = 3, end = at(5), d = end > 0 ? knob(end, v.d, 0, 0) : 1.6 * at(4), W = 28, X = (k) => 40 + k * W, B = 236, wt = at(1) * (1 - at(4)) * (1 - end), mv = at(2) * (1 - at(4)) * (1 - end), wild = Math.max(at(4), end), T = (k) => (poisson(l + d, k) + poisson(l - d, k)) / 2;
      s.axis(34, 384, B, range(0, 11).map((k) => [X(k) + 12, String(k)])); range(0, 11).forEach((k) => { const o = at(0) * clamp(at(0) * 13 - k); s.bar(X(k), B, 10, poisson(l, k) * 270, 'blue', o * (1 - 0.6 * wild)); if (wt > 0) s.bar(X(k) + 11, B, 10, k * poisson(l, k) * 270, 'yellow', wt * clamp(wt * 13 - k)); if (wild > 0) s.bar(X(k) + 11, B, 10, T(k) * 270, 'red', wild); });
      if (mv > 0) range(2, 4).forEach((k) => s.arrow([X(k - 1) + 5, B - poisson(l, k - 1) * 270], [X(k) + 14, B - k * poisson(l, k) * 270 + 4], 'green', clamp(mv * 3 - (k - 2)), 2)); s.say('× 3, one step right', 376, 40, mv, 'green', 14, 'right', true); s.say('bar', 376, 64, wt, 'blue', 13, 'right'); s.say('k times bar', 376, 82, wt, 'yellow', 13, 'right'); s.say('yellow adds up to 3', 376, 108, at(3) * (1 - at(4)) * (1 - end), 'yellow', 15, 'right', true);
      s.say(`mean ${fix(l, 1)}`, 376, 40, wild, 'ink', 15, 'right'); s.say(`variance ${fix(l + d * d, 1)}`, 376, 64, wild, 'red', 15, 'right', true); s.say('Poisson: 3.0', 376, 86, wild, 'blue', 13, 'right');
    },
  },
  '8.5': {
    title: 'A chance is the mean of a switch',
    beats: [
      { say: 'A switch shows 1 if the event happens, and 0 if not. Its mean is $1 \\cdot p + 0 \\cdot (1 - p) = p$. So every chance is an average.' },
      { say: 'Now wait for the first success. Put a switch at each try: “was try number $k$ still needed?” The first is always on.' },
      { say: 'Try $k$ is needed if all $k - 1$ before it failed: chance $q^{k-1}$. That is the mean of switch number $k$.' },
      { say: 'The number of tries is just the number of switches that are on. So its mean is $1 + q + q^2 + \\cdots$' },
      { say: 'And that sum is $\\frac{1}{1 - q} = \\frac1p$. The mean of a waiting time, from its tails alone and without any $k p q^{k-1}$.' },
      { say: 'Move $p$. The bars are the switches, and their total length is the mean.' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.15, max: 0.9, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.7, 0.3), q = 1 - p, one = 1 - Math.max(at(1), end), all = Math.max(at(1), end), mean = Math.max(at(2), end), join = Math.max(at(3), end);
      if (one > 0) { s.axis(90, 310, 210, [[130, '0'], [270, '1']], one); s.bar(110, 210, 40, 130 * (1 - p) * at(0), 'soft', one); s.bar(250, 210, 40, 130 * p * at(0), 'blue', one); s.dot(130 + 140 * p, 240, 'yellow', at(0) * one, 7); s.say('mean = p', 130 + 140 * p, 264, at(0) * one, 'yellow', 14, 'center', true); }
      if (all > 0) { range(1, 9).forEach((k) => { const y = 30 + (k - 1) * 19, o = all * clamp(all * 10 - k), w = 200 * q ** (k - 1), on = k <= 3; s.say(`try ${k}`, 62, y + 7, o, 'soft', 12, 'right'); s.box(70, y, 200, 14, 'soft', o * 0.6, 0.04, 1); s.bar(70, y + 14, mean > 0 ? mix(on ? 200 : 0, w, mean) : on ? 200 : 0, 14, 'blue', o); s.say(mean > 0.5 ? (k === 1 ? '1' : k === 2 ? 'q' : `q^${k - 1}`.replace(/\^(\d)/, (_, d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[d])) : on ? 'on' : 'off', 280, y + 7, o, on || mean > 0.5 ? 'blue' : 'soft', 12); });
        const S = 86 * Math.min(1, 1), y = 226; let x = 30; range(1, 14).forEach((k) => { const w = Math.min(S * q ** (k - 1), 386 - x) * 1; if (w > 1) s.bar(x, y + 22, Math.max(w - 1, 0.5), 22, k % 2 ? 'blue' : 'green', join * clamp(join * 15 - k)); x += w; }); s.say(`1 + q + q² + … = ${fix(1 / p)}`, 30, 270, join, 'yellow', 16, 'left', true); s.say('laid end to end', 384, 270, join, 'soft', 12, 'right'); s.say(`1/p = 1/${fix(p)}`, 384, 200, Math.max(at(4), end), 'yellow', 14, 'right'); }
    },
  },
  '8.6': {
    title: 'What is a fortune worth to you?',
    beats: [
      { say: 'Double or nothing with everything you own? In pounds a fair bet is worth taking or leaving. But your last £100 matters more to you than the next £100.' },
      { say: 'So measure worth by a curve that flattens: Bernoulli took the logarithm. Going from £50 to £100 feels like going from £100 to £200.' },
      { say: 'Bet £60 of your £100 on a fair coin. You end at £40 or £160. The mean is still £100, halfway between.' },
      { say: 'But the mean worth lies on the chord, below the curve. It equals the worth of £80 for certain: $\\sqrt{40 \\cdot 160} = 80$.' },
      { say: 'So a fair bet costs you £20 of worth. The same curve tames the endless doubling game: halving chances times $\\ln 2^k = k \\ln 2$ has a finite sum.' },
      { say: 'Move the stake. The gap is what a cautious person would pay to be rid of the bet.' },
    ],
    controls: [{ id: 'b', label: 'stake', min: 5, max: 90, step: 5, value: 60, format: (x) => `£${x}` }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), b = knob(end, v.b, 20, 60), X = (m) => 40 + m * 1.7, Y = (u) => 250 - (u - Math.log(8)) * 64, f = (m) => Math.log(m), lo = 100 - b, hi = 100 + b, sure = Math.sqrt(lo * hi), bet = Math.max(at(2), end), gap = Math.max(at(3), end);
      s.axis(40, 385, 250, [[X(50), '£50'], [X(100), '£100'], [X(150), '£150'], [X(200), '£200']]); s.say('worth', 44, 30, Math.max(at(1), 0.01), 'soft', 13); s.dash([[X(8), 250], [X(200), 40]], 'soft', at(0) * (1 - at(1)) * (1 - end), 2.5); s.say('pounds count alike', X(60), 120, at(0) * (1 - at(1)) * (1 - end), 'soft', 13, 'right'); s.curve(f, 9, 200, X, (u) => Y(u), 'blue', Math.max(at(1), end));
      const st = at(1) * (1 - at(2)) * (1 - end); [[50, 100], [100, 200]].forEach(([a, c], i) => { s.line([[X(a), Y(f(a))], [X(c), Y(f(a))]], 'green', st, 2); s.line([[X(c), Y(f(a))], [X(c), Y(f(c))]], 'yellow', st, 3); s.say('same', X(c) + 6, Y((f(a) + f(c)) / 2), st * (i ? 0 : 1), 'yellow', 13); }); s.say('step', X(200) - 6, Y(f(140)), st, 'yellow', 13, 'right');
      s.line([[X(lo), Y(f(lo))], [X(hi), Y(f(hi))]], 'pink', bet, 2.5); s.dot(X(lo), Y(f(lo)), 'red', bet, 6); s.dot(X(hi), Y(f(hi)), 'green', bet, 6); s.dash([[X(100), 250], [X(100), Y((f(lo) + f(hi)) / 2)]], 'yellow', bet, 1.5); s.dot(X(100), Y((f(lo) + f(hi)) / 2), 'yellow', bet, 6); s.dash([[X(100), Y((f(lo) + f(hi)) / 2)], [X(sure), Y(f(sure))]], 'yellow', gap, 2); s.dash([[X(sure), Y(f(sure))], [X(sure), 250]], 'yellow', gap, 2); s.say(`as good as £${fix(sure, 0)} for certain`, 40, 284, gap, 'yellow', 14, 'left', true); s.say(`the bet costs £${fix(100 - sure, 0)}`, 384, 284, Math.max(at(4), end), 'red', 14, 'right');
    },
  },
  '8.7': {
    title: 'The last card costs the most',
    beats: [
      { say: 'Six different picture cards, one in each packet. How many packets until you own all six?' },
      { say: 'Cut the wait into stages. The first packet always helps. With one card in the album, 5 packets of 6 bring something new: a wait of $\\frac65$ on average.' },
      { say: 'With $k$ still missing, a packet helps with chance $\\frac k6$, so that stage takes $\\frac6k$. The last card alone takes 6.' },
      { say: 'Averages add: $\\frac66 + \\frac65 + \\frac64 + \\frac63 + \\frac62 + \\frac61 = 14.7$. In general $n\\left(1 + \\frac12 + \\cdots + \\frac1n\\right)$.' },
      { say: 'The same sum counts records. In a shuffled row, number $k$ beats all before it with chance $\\frac1k$. So $n$ years of weather bring about $1 + \\frac12 + \\cdots + \\frac1n$ records.' },
      { say: 'Move the number of cards. Half of the album is quick, the end is slow.' },
    ],
    controls: [{ id: 'n', label: 'cards', min: 2, max: 20, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : 6, rec = at(4) * (1 - end), o = 1 - rec, W = 300 / n, B = 236, unit = 170 / n;
      s.axis(60, 370, B, [], o); range(1, n).forEach((j) => { const k = n - j + 1, len = n / k, up = end > 0 ? 1 : j === 1 ? at(0) : j === 2 ? at(1) : at(2), x = 64 + (j - 1) * W; s.bar(x, B, W - 4, len * unit * up, j === n ? 'red' : 'blue', o * (up > 0 ? 1 : 0)); if (n <= 10) s.say(fix(len, 1), x + W / 2 - 2, B - len * unit * up - 9, o * up, 'ink', 12, 'center'); if (n <= 10 || j === 1 || j === n) s.say(String(j), x + W / 2 - 2, B + 13, o, 'soft', 12, 'center'); }); s.say('packets for card number …', 60, 272, o, 'soft', 13); s.say(`together ${fix(n * H(n), 1)}`, 64, 36, o * Math.max(at(3), end), 'yellow', 18, 'left', true); s.say(`half the album: ${fix(n * (H(n) - H(n - Math.ceil(n / 2))), 1)}`, 64, 60, end, 'green', 14);
      if (rec > 0) { const h = [60, 35, 88, 52, 70, 120, 95, 40, 110, 140]; let top = 0, c = 0; h.forEach((x, i) => { const r = x > top; if (r) { top = x; c++; } s.bar(44 + i * 32, 220, 24, x, r ? 'yellow' : 'soft', rec * clamp(rec * 12 - i), r ? 0.85 : 0.35); s.say(i ? `1/${i + 1}` : '1', 56 + i * 32, 234, rec, r ? 'yellow' : 'soft', 12, 'center'); }); s.say(`here ${c} records; ${fix(H(10), 1)} on average in 10 years`, 200, 268, rec, 'ink', 14, 'center'); }
    },
  },
  '9.6': {
    title: 'Why squares, and not distances?',
    beats: [
      { say: 'Five numbers and a pointer $c$. How far away are they? Two ways to add it up: the distances, or their squares.' },
      { say: 'Slide $c$. The sum of distances falls as long as more points lie ahead than behind. It is lowest at the median, the middle point.' },
      { say: 'The sum of squares is a smooth bowl. Its lowest point is the mean: squares and means belong together.' },
      { say: 'Squares also add. For independent $X$ and $Y$, the variance of $X + Y$ is the sum of the two. Average distances have no such rule: two coins of $\\pm1$ give 1, not 2.' },
      { say: 'The price: squares have the wrong unit, and one far-out point pulls hard. So we take the root at the end, and stay wary of outliers.' },
      { say: 'Move the last point far out. The median stays, the mean runs after it.' },
    ],
    controls: [{ id: 'x', label: 'last point', min: 5, max: 10, step: 0.5, value: 9, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), xs = [1, 2, 3, 5, end > 0 ? knob(end, v.x, 5, 9) : 9], m = total(xs) / 5, X = (x) => 40 + x * 33, D = (c) => total(xs.map((x) => Math.abs(x - c))), S = (c) => total(xs.map((x) => (x - c) ** 2)), Y1 = (y) => 236 - y * 3.4, Y2 = (y) => 206 - y * 1.35, coins = at(3) * (1 - at(4)) * (1 - end), o = 1 - coins, c = end > 0 ? m : at(2) > 0 ? mix(3, m, at(2)) : mix(0.5, 3, at(1));
      s.axis(40, 385, 250, range(0, 10).map((k) => [X(k), String(k)]), o); xs.forEach((x, i) => s.dot(X(x), 250, 'ink', o * clamp(at(0) * 6 - i), 6)); s.curve(D, 0, 10, X, Y1, 'green', Math.max(at(1), end) * (coins ? 0 : 1)); s.curve(S, 0.9, 8.4, X, Y2, 'blue', Math.max(at(2), end) * (coins ? 0 : 1)); const y0 = at(0) * o; s.dash([[X(c), 250], [X(c), 60]], 'yellow', y0, 1.5); s.dot(X(3), Y1(D(3)), 'green', Math.max(at(1), end) * o, 6); s.dot(X(m), Y2(S(m)), 'blue', Math.max(at(2), end) * o, 6);
      s.say('distances: lowest at 3, the median', 44, 24, Math.max(at(1), end) * o, 'green', 14); s.say(`squares: lowest at ${fix(m, 1)}, the mean`, 44, 44, Math.max(at(2), end) * o, 'blue', 14); s.say('one point pulls hard', 390, 226, at(4) * (1 - end), 'red', 13, 'right');
      if (coins > 0) { s.say('two coins, each +1 or −1', 60, 50, coins, 'soft', 14); [['', 'one', 'other', 'sum'], ['square', '1', '1', '2'], ['distance', '1', '1', '1']].forEach((r, i) => r.forEach((t, j) => s.say(t, 60 + j * 88, 100 + i * 50, coins, i === 1 ? 'blue' : i === 2 ? 'green' : 'soft', i ? 18 : 13, 'left', i > 0 && j === 3))); s.say('1 + 1 = 2', 300, 176, coins, 'blue', 13); s.say('not 1 + 1', 300, 226, coins, 'red', 13); s.say('on average', 60, 250, coins, 'soft', 12); }
    },
  },
  '9.7': {
    title: 'Two shaky halves make a steadier whole',
    beats: [
      { say: 'Two shares, equally good on average, each jumping by 20% a year. Put half of your money in each.' },
      { say: 'Half of a jump is half as big: each half brings $\\left(\\frac12\\right)^2 \\cdot 400 = 100$ to the variance.' },
      { say: 'If the two are independent, that is all: $100 + 100 = 200$. The standard deviation is 14%, not 20%. Good and bad years partly cancel.' },
      { say: 'If they rise and fall together, a shared term comes in: $2 \\cdot \\frac12 \\cdot \\frac12 \\cdot \\rho \\cdot 400$. At $\\rho = 1$ there is nothing gained.' },
      { say: 'With $n$ shares the private part shrinks like $\\frac1n$. The common part stays: no mix of shares gets rid of a crash that hits them all.' },
      { say: 'Move the number of shares and their correlation. Where does the curve stop falling?' },
    ],
    controls: [{ id: 'n', label: 'shares', min: 1, max: 30, step: 1, value: 2 }, { id: 'r', label: 'correlation', min: 0, max: 1, step: 0.1, value: 0.3, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), many = Math.max(at(4), end), r = knob(end, v.r, 0.9, 0.3), n = end > 0 ? Math.round(v.n) : 2, sd = (k, q) => 20 * Math.sqrt(1 / k + (1 - 1 / k) * q), rho = at(3), few = 1 - many, u = pool(31), a = range(0, 11).map((i) => (u[i] - 0.5) * 60), b = range(0, 11).map((i) => mix((u[i + 40] - 0.5) * 60, a[i], rho));
      if (few > 0) { [[a, 'blue', 74, 'one'], [b, 'green', 144, 'the other'], [a.map((x, i) => (x + b[i]) / 2), 'yellow', 224, 'half each']].forEach(([xs, c, y, t], j) => { const o = few * (j < 2 ? at(0) : at(1)); s.line([[90, y], [330, y]], 'soft', o, 1); xs.forEach((x, i) => { if (Math.abs(x) > 0.5) g.rect(92 + i * 20, x > 0 ? y - x : y, 15, Math.abs(x), { c, w: 0, fill: 0.8, o: o * clamp(o * 14 - i) }); }); s.say(t, 82, y, o, c, 13, 'right'); }); s.say(`correlation ${fix(rho, 1)}: standard deviation ${fix(sd(2, rho), 0)}%`, 200, 276, few * at(2), 'yellow', 15, 'center', true); }
      if (many > 0) { const X = (k) => 50 + (k - 1) * 11, Y = (y) => 240 - y * 9.5; s.axis(50, 380, 240, [1, 10, 20, 30].map((k) => [X(k), String(k)]), many); s.up(50, 240, 40, [[Y(0), '0'], [Y(10), '10%'], [Y(20), '20%']], many); s.line(range(1, 30).map((k) => [X(k), Y(sd(k, 0))]), 'green', many, 2, { upto: many }); s.line(range(1, 30).map((k) => [X(k), Y(sd(k, r))]), 'blue', many, 3, { upto: many }); s.dash([[50, Y(20 * Math.sqrt(r))], [380, Y(20 * Math.sqrt(r))]], 'red', many, 1.5); if (r > 0.01) s.say('what all share', 378, Y(20 * Math.sqrt(r)) + (r > 0.9 ? -10 : 12), many, 'red', 12, 'right'); s.dot(X(n), Y(sd(n, r)), 'yellow', many, 7); s.say(`${n} share${n > 1 ? 's' : ''}: ${fix(sd(n, r), 1)}%`, 378, 24, many, 'yellow', 15, 'right', true); s.say('number of shares', 378, 272, many, 'soft', 12, 'right'); }
    },
  },
};
