// Chapters 26 to 33, third pass: sections that had problems but no picture of the idea.
import { C, PIX, Phi, bell, clamp, fix, memo, mix, normals, pool, range, say, total, tour } from './tools.js';

const lgam = memo((x) => { let s = 0; for (; x < 12; x++) s -= Math.log(x); return s + (x - 0.5) * Math.log(x) - x + 0.9189385332 + 1 / (12 * x) - 1 / (360 * x ** 3); }, 400);
const WALKS = memo((seed, p, n) => { const u = pool(seed, n + 1); let s = 0; return [0, ...range(1, n).map((i) => (s += u[i] < p ? 1 : -1))]; });
const tden = (nu, x) => Math.exp(lgam((nu + 1) / 2) - lgam(nu / 2)) / Math.sqrt(nu * Math.PI) * (1 + (x * x) / nu) ** (-(nu + 1) / 2);
const gam = (a, b, x) => (x <= 0 ? 0 : Math.exp(a * Math.log(b) + (a - 1) * Math.log(x) - b * x - lgam(a)));
const erlang = (c, a) => { let s = 0, t = 1; for (let k = 0; k < c; k++) { s += t; t *= a / (k + 1); } const w = t / (1 - a / c); return w / (s + w); };
/** One path of a price that crosses a band often at first and then settles. */
/** Mean sum of squares around the sample's own mean, over 2000 samples of n standard normals. */
const AROUND = memo((n) => { const z = normals(3031, 24000); let a = 0; for (let k = 0; k < 2000; k++) { let m = 0, q = 0; for (let i = 0; i < n; i++) m += z[k * n + i] / n; for (let i = 0; i < n; i++) q += (z[k * n + i] - m) ** 2; a += q / 2000; } return a; });
const PATH = memo((seed) => { const z = normals(seed, 200); return range(0, 160).map((i) => clamp(0.49 - 0.4 * Math.sin(i / 9) * Math.exp(-i / 130) + (i ? z[i] * 0.022 : 0), 0.03, 0.97)); });

export default {
  '26.3': {
    title: 'A walk goes nowhere, slowly',
    beats: [
      { say: 'Toss a coin: heads one step up, tails one step down. Again and again. This is the simple random walk.' },
      { say: 'Many walkers. Up and down are equally likely at every step, so the mean position stays 0 at all times.' },
      { say: 'But they spread. Each step has mean 0 and square 1, and independent variances add: after $n$ steps the variance is $n$, so the typical distance is $\\sqrt n$.' },
      { say: 'To stand at $k$ after $n$ steps you need $\\frac{n+k}{2}$ heads. So $P(S_n = k) = \\binom{n}{(n+k)/2} 2^{-n}$, a binomial seen from its middle. After an even number of steps only even places are possible.' },
      { say: 'A biased coin adds a drift: the mean is $n(2p - 1)$. Drift grows like $n$ and spread like $\\sqrt n$, so in the long run even a tiny drift wins.' },
      { say: 'Move the bias. How long can you not tell it apart from a fair walk?' },
    ],
    controls: [{ id: 'p', label: 'chance of up', min: 0.35, max: 0.65, step: 0.01, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, v.p > 0.55 ? 0.4 : 0.6) : mix(0.5, 0.58, at(4)), n = 160, X = (i) => 24 + i * 1.9, Y = (s) => 140 - s * 2.2, fan = Math.max(at(1), end), sp = Math.max(at(2), end), dist = at(3) * (1 - at(4)) * (1 - end), dr = Math.max(at(4), end); g.line([[24, 140], [330, 140]], { c: 'soft', w: 1.5 }); range(0, 17).forEach((k) => { const w = WALKS(2600 + 11 * k, Math.round(p * 100) / 100, n); g.line(w.map((s, i) => [X(i), clamp(Y(s), 10, 270)]).filter((_, i) => !k || i % 2 === 0), { c: k ? 'blue' : 'green', w: k ? 1.1 : 2.4, o: k ? fan * 0.7 : 1, upto: k ? fan : at(0) }); });
      [1, -1].forEach((s) => g.line(range(0, 80).map((i) => [X(2 * i), clamp(Y(2 * i * (2 * p - 1) + s * Math.sqrt(2 * i * 4 * p * (1 - p))), 10, 270)]), { c: 'yellow', w: 2.4, dash: true, o: sp })); g.line([[X(0), Y(0)], [X(n), Y(n * (2 * p - 1))]], { c: 'red', w: 2.4, o: Math.max(fan * (1 - at(4)) * (1 - end) * 0.8, dr) }); say(g, `mean ${fix(n * (2 * p - 1), 1)}`, 394, clamp(Y(n * (2 * p - 1)), 20, 250), fan * (1 - dist), 'red', 12, 'right'); say(g, 'typical distance √n', 24, 24, sp, 'yellow', 13); if (dist > 0) range(-32, 32).filter((k) => k % 2 === 0).forEach((k) => { const q = Math.exp(Math.log(2) * -n + lgam(n + 1) - lgam((n + k) / 2 + 1) - lgam((n - k) / 2 + 1)); g.rect(330, Y(k) - 1.9, q * 900, 3.8, { c: 'pink', w: 0, fill: 0.85, o: dist }); }); say(g, `drift ÷ spread after ${n} steps: ${fix((n * (2 * p - 1)) / Math.sqrt(n * 4 * p * (1 - p)), 1)}`, 24, 286, dr, 'ink', 14); say(g, 'steps', 336, 166, 1 - dist, 'soft', 12);
    },
  },
  '27.3': {
    title: 'A table of rates, not of chances',
    beats: [
      { say: 'A shop for at most 3 people. Someone enters at rate 2 an hour, and someone leaves at rate 3 while anyone is there. There are no ticks: things can happen at any moment.' },
      { say: 'So a table of “chances in one step” makes no sense. Write rates instead: from 1 to 2 at rate 2, from 1 to 0 at rate 3.' },
      { say: 'In a tiny time $h$, a rate $q$ becomes a chance of about $qh$. What is left, $1 - 5h$, is the chance to stay. So the diagonal is $-5$, and each row adds up to 0.' },
      { say: 'How long until something happens? The clocks for “enters” and “leaves” race. The first ring comes at rate $2 + 3 = 5$, and it is “enters” with chance $\\frac25$.' },
      { say: 'Many tiny steps give the whole flow: $P(t) = (I + hQ)^{t/h} \\to e^{tQ}$. So one small table holds the entire motion.' },
      { say: 'Move both rates and the time. Chances flow from state to state and then settle.' },
    ],
    controls: [{ id: 'a', label: 'enter', min: 0.5, max: 4, step: 0.5, value: 2 }, { id: 'b', label: 'leave', min: 0.5, max: 4, step: 0.5, value: 3 }, { id: 't', label: 'time', min: 0, max: 3, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? v.a : 2, b = end > 0 ? v.b : 3, t = end > 0 ? tour(end, v.t, 0) : at(4) * 1.5, X = (i) => 56 + i * 96, u = pool(2700); let pos = 0; const ev = u.slice(0, 12); if (at(0) < 1) pos = [0, 1, 2, 1, 2, 3, 2, 1][Math.floor(at(0) * 7.99)]; else pos = 1; void ev;
      range(0, 3).forEach((i) => { g.circle([X(i), 60], 19, { c: 'soft', w: 2, fill: 0.1 }); say(g, String(i), X(i), 60, 1, 'ink', 15, 'center', true); if (i < 3) { g.arrow([X(i) + 23, 53], [X(i + 1) - 23, 53], { c: 'green', w: 2.2, o: 1 }); g.arrow([X(i + 1) - 23, 68], [X(i) + 23, 68], { c: 'red', w: 2.2 }); say(g, fix(a, a % 1 ? 1 : 0), X(i) + 48, 40, Math.max(at(1), end), 'green', 13, 'center'); say(g, fix(b, b % 1 ? 1 : 0), X(i) + 48, 83, Math.max(at(1), end), 'red', 13, 'center'); } }); g.dot([X(pos), 30], { c: 'yellow', r: 6, o: 1 - Math.max(at(4), end) });
      const tab = at(1) * (1 - at(4)) * (1 - end), race = at(3) * (1 - at(4)) * (1 - end), dg = at(2), q = (i, j) => (j === i + 1 ? a : j === i - 1 ? b : i === j ? -((i < 3 ? a : 0) + (i > 0 ? b : 0)) : 0); range(0, 3).forEach((i) => range(0, 3).forEach((j) => { const w = 46, x = 24 + j * w, y = 112 + i * 34, dd = i === j; g.rect(x, y, w - 3, 31, { c: dd ? 'yellow' : j > i ? 'green' : 'red', w: 1, fill: q(i, j) && (!dd || dg > 0.5) ? 0.25 : 0.04, o: tab }); if (!dd || dg > 0) say(g, fix(q(i, j), 0), x + 21, y + 16, tab * (dd ? dg : 1), 'ink', 14, 'center'); })); say(g, 'each row adds up to 0', 24, 262, tab * dg, 'yellow', 13); say(g, 'in a tiny time h, from 1:', 226, 124, tab * dg * (1 - race), 'soft', 12); ['up 2h', 'down 3h', 'stay 1 − 5h'].forEach((s, i) => say(g, s, 226, 146 + i * 22, tab * dg * (1 - race), ['green', 'red', 'yellow'][i], 15)); if (race > 0) { say(g, 'from 1, two clocks', 226, 124, race, 'soft', 13); [[0.62, 'green', 'enters'], [0.36, 'red', 'leaves']].forEach(([z, c, s], i) => { const y = 154 + i * 40; g.line([[226, y], [380, y]], { c: 'soft', w: 1.5, o: race }); g.line([[226, y], [226 + 154 * z, y]], { c, w: 4, upto: race }); g.dot([226 + 154 * z, y], { c, r: 5, o: race }); say(g, s, 226, y - 12, race, c, 12); }); g.line([[226 + 154 * 0.36, 136], [226 + 154 * 0.36, 206]], { c: 'yellow', w: 1.5, dash: true, o: race }); say(g, 'first ring', 226 + 154 * 0.36, 220, race, 'yellow', 12, 'center'); }
      const fl = Math.max(at(4), end); if (fl > 0) { let [p0, p1, p2, p3] = [1, 0, 0, 0]; const N = 600, h = t / N; for (let k = 0; k < N; k++) { const f0 = h * (a * p0 - b * p1), f1 = h * (a * p1 - b * p2), f2 = h * (a * p2 - b * p3); p0 -= f0; p1 += f0 - f1; p2 += f1 - f2; p3 += f2; } const r = [p0, p1, p2, p3]; const rho = a / b, w = range(0, 3).map((i) => rho ** i), W = total(w); r.forEach((x, i) => { g.rect(X(i) - 24, 240 - x * 130, 48, x * 130, { c: 'blue', w: 0, fill: 0.75, o: fl }); g.line([[X(i) - 28, 240 - (w[i] / W) * 130], [X(i) + 28, 240 - (w[i] / W) * 130]], { c: 'yellow', w: 2.5, dash: true, o: fl }); say(g, fix(x, 2), X(i), 252, fl, 'ink', 13, 'center'); }); say(g, `after ${fix(t, 1)} h, started empty`, 24, 278, fl, 'blue', 14); say(g, 'dashed: in the long run', 380, 278, fl, 'yellow', 13, 'right'); }
    },
  },
  '27.4': {
    title: 'One queue for all, or one for each?',
    beats: [
      { say: 'Two counters, each serving 1 customer a minute. Customers come at 1.6 a minute. Each counter has its own queue. What is wasted?' },
      { say: 'Sometimes one counter stands idle while people wait at the other. With one common queue this can’t happen.' },
      { say: 'With $k$ people in, $\\min(k, c)$ counters work. So the way down runs at rate $k\\mu$ until all $c$ are busy, then stays at $c\\mu$. Only the ladder’s lower rungs differ.' },
      { say: 'So pooling cuts the wait. Two separate queues: mean wait 4 minutes. One queue for both: about 1.8. The same staff, the same customers.' },
      { say: 'More counters at equal load help more: luck evens out over many. This is $\\sqrt n$ at work again. But near full load every queue explodes.' },
      { say: 'In a network, each station is fed by what others send on. For the simple kind, each station behaves in the long run as if it stood alone with its total inflow. Move counters and load.' },
    ],
    controls: [{ id: 'c', label: 'counters', min: 1, max: 8, step: 1, value: 2 }, { id: 'r', label: 'load', min: 0.4, max: 0.95, step: 0.05, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), pool2 = at(1), show = Math.max(at(3), end), c = end > 0 ? Math.round(v.c) : 2, rho = end > 0 ? tour(end, v.r, 0.5) : 0.8, shop = (1 - at(2)) * (1 - end); if (shop > 0) { [0, 1].forEach((i) => { const y = 70 + i * 90; g.rect(300, y - 20, 54, 40, { c: 'green', w: 2, fill: i ? mix(0.05, 0.4, pool2) : 0.4, o: shop }); say(g, 'counter', 327, y + 30, shop, 'soft', 12, 'center'); }); g.dot([327, 70], { c: 'yellow', r: 9, o: shop }); range(0, 3).forEach((k) => { const from = [262 - k * 30, 70], to = k === 0 ? [327, 160] : [262 - (k - 1) * 30, 115]; g.dot([mix(from[0], to[0], pool2), mix(from[1], to[1], pool2)], { c: 'yellow', r: 9, o: shop * clamp(at(0) * 5 - k) }); }); say(g, 'idle', 327, 160, shop * at(0) * (1 - pool2), 'red', 14, 'center', true); say(g, 'nobody idle while others wait', 24, 216, shop * pool2, 'green', 14, 'left', true); }
      const lad = Math.max(at(2) * (1 - end), 0); if (lad > 0) { const X = (i) => 40 + i * 80; range(0, 4).forEach((i) => { g.circle([X(i), 70], 17, { c: i >= 2 ? 'red' : 'soft', w: 2, fill: 0.15, o: lad }); say(g, String(i), X(i), 70, lad, 'ink', 14, 'center', true); if (i < 4) { g.arrow([X(i) + 21, 63], [X(i + 1) - 21, 63], { c: 'green', w: 2, o: lad }); g.arrow([X(i + 1) - 21, 78], [X(i) + 21, 78], { c: 'red', w: i ? 4 : 2, o: lad }); say(g, '1.6', X(i) + 40, 48, lad, 'green', 13, 'center'); say(g, i ? '2' : '1', X(i) + 40, 94, lad, 'red', 14, 'center', true); } }); say(g, 'red ring: all counters busy', 40, 118, lad, 'red', 12); }
      if (show > 0) { const w1 = (r) => r / (1 - r), wc = (k, r) => erlang(k, k * r) / (k * (1 - r)), L = end > 0 || at(4) > 0 ? range(1, 8) : [1, 2], more = Math.max(at(4), end), y0 = end > 0 ? 70 : 146, sc = 24, W = (x) => Math.min(250, x * sc); if (more > 0) L.forEach((k) => { const y = y0 + (k - 1) * 17; g.rect(100, y, W(wc(k, rho)), 12, { c: k === c && end > 0 ? 'yellow' : 'blue', w: 0, fill: 0.75, o: more * clamp(more * 9 - k + (end > 0 ? 9 : 0)) }); say(g, `${k}`, 90, y + 6, more, k === c && end > 0 ? 'yellow' : 'soft', 12, 'right'); say(g, `${fix(wc(k, rho), 2)}${wc(k, rho) * sc > 250 ? ' →' : ''}`, 106 + W(wc(k, rho)), y + 6, more * clamp(more * 9 - k + (end > 0 ? 9 : 0)), 'ink', 12); }); else [['separate', w1(rho), 'red'], ['common', wc(2, rho), 'green']].forEach(([s, x, col], i) => { const y = 160 + i * 40; say(g, s, 90, y + 9, show, col, 13, 'right'); g.rect(100, y, W(x) * show, 18, { c: col, w: 0, fill: 0.75, o: show }); say(g, `${fix(x, 1)} min`, 108 + W(x), y + 9, show, 'ink', 14); }); say(g, 'mean wait in the queue, by number of counters', 24, end > 0 ? 48 : 134, more, 'soft', 13); if (end > 0) { say(g, `load ${fix(rho, 2)}`, 24, 24, end, 'ink', 15, 'left', true); say(g, `${c} separate queues: ${fix(w1(rho), 1)}, one common: ${fix(wc(c, rho), 2)}`, 24, 222, end, 'yellow', 14, 'left', true); [[60, 262, 'A', '1.0'], [200, 276, 'C', '0.4'], [330, 262, 'B', '1.0']].forEach(([x, y, s, f]) => { g.rect(x - 16, y - 12, 32, 24, { c: 'green', w: 2, fill: 0.2, o: end }); say(g, s, x, y, end, 'ink', 13, 'center', true); say(g, `in ${f}`, s === 'A' ? x - 16 : x + 22, y + (s === 'A' ? 22 : s === 'C' ? 6 : 14), end, 'soft', 12); }); g.arrow([14, 262], [40, 262], { c: 'soft', w: 2, o: end }); g.arrow([80, 254], [310, 254], { c: 'blue', w: 2.5, o: end }); say(g, '0.6', 200, 244, end, 'blue', 12, 'center'); g.arrow([80, 268], [180, 276], { c: 'blue', w: 1.8, o: end }); g.arrow([252, 276], [310, 268], { c: 'blue', w: 1.8, o: end }); } }
    },
  },
  '28.3': {
    title: 'You can’t profit from ups and downs for ever',
    beats: [
      { say: 'A fair game whose value stays between 0 and 1. Must it settle, or can it swing for ever?' },
      { say: 'Suppose it did swing for ever. Then it would cross some band, say from 0.35 up to 0.65, again and again.' },
      { say: 'So play this plan: buy when it falls below 0.35, sell when it rises above 0.65. Each full crossing earns at least 0.3.' },
      { say: 'But no plan beats a fair game. The gains must be paid for by the last purchase, which may be stuck, and that loses at most 0.35.' },
      { say: 'So the mean number of crossings times 0.3 is at most 0.35. A finite mean: endless crossing has probability 0.' },
      { say: 'This holds for every band, so the path must have a limit. The same is true of bounded games that fall on average (supermartingales) or rise (submartingales). Move the band and count.' },
    ],
    controls: [{ id: 'a', label: 'buy below', min: 0.1, max: 0.45, step: 0.05, value: 0.35 }, { id: 'b', label: 'sell above', min: 0.5, max: 0.9, step: 0.05, value: 0.65 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, 0.15) : 0.35, b = end > 0 ? v.b : 0.65, path = PATH(2831), X = (i) => 30 + i * 2.2, Y = (x) => 220 - x * 190, band = Math.max(at(1), end), plan = Math.max(at(2), end), runs = []; let hold = -1, gain = 0; path.forEach((x, i) => { if (hold < 0 && x <= a) hold = i; else if (hold >= 0 && x >= b) { runs.push([hold, i, true]); gain += x - path[hold]; hold = -1; } }); if (hold >= 0) runs.push([hold, path.length - 1, false]);
      g.line([[30, 220], [386, 220]], { c: 'soft', w: 1.5 }); say(g, '0', 24, 220, 1, 'soft', 12, 'right'); say(g, '1', 24, 30, 1, 'soft', 12, 'right'); g.rect(30, Y(b), 356, Y(a) - Y(b), { c: 'yellow', w: 1, fill: 0.12, o: band }); say(g, fix(b, 2), 27, Y(b) - 4, band, 'yellow', 12, 'right'); say(g, fix(a, 2), 27, Y(a) + 4, band, 'yellow', 12, 'right'); g.line(path.map((x, i) => [X(i), Y(x)]), { c: 'blue', w: 2, upto: at(0) }); runs.forEach(([i, j, ok], k) => { const o = clamp(plan * (runs.length + 1) - k) * (ok ? 1 : Math.max(at(3), end)); g.line(range(i, j).map((m) => [X(m), Y(path[m])]), { c: ok ? 'green' : 'red', w: 4, o }); g.dot([X(i), Y(path[i])], { c: ok ? 'green' : 'red', r: 5, o }); }); const n = runs.filter((r) => r[2]).length; say(g, `${n} crossing${n === 1 ? '' : 's'}`, 30, 244, plan, 'green', 15, 'left', true); say(g, `each earns at least ${fix(b - a, 2)}`, 140, 244, plan, 'green', 13); say(g, `the last purchase loses at most ${fix(a, 2)}`, 30, 264, Math.max(at(3), end), 'red', 13); say(g, `mean number of crossings ≤ ${fix(a, 2)} ÷ ${fix(b - a, 2)} = ${fix(a / (b - a), 2)}`, 30, 285, Math.max(at(4), end), 'yellow', 14, 'left', true); void gain;
    },
  },
  '28.4': {
    title: 'The ballot, counted backwards',
    beats: [
      { say: 'Ada gets 6 votes, Ben 3. They are counted in random order. How likely is it that Ada is ahead the whole way, from the first vote on?' },
      { say: 'Run the count backwards. At the end Ada leads by 3 out of 9. Take away one vote at random after another.' },
      { say: 'Watch the lead divided by the number of votes counted. Each vote removed is a fair draw from those left, so on average this ratio doesn’t change. Backwards, it is a martingale.' },
      { say: 'Stop at the first tie, or at the very first vote. If there is a tie, the ratio is 0. If there is none, the first vote was Ada’s, and the ratio is 1.' },
      { say: 'A fair game has the same mean at the stop as at the start. So $P(\\text{always ahead}) \\cdot 1 = \\frac{6-3}{6+3} = \\frac13$. No path was counted.' },
      { say: 'Move the votes. The count of random orders agrees.' },
    ],
    controls: [{ id: 'a', label: 'Ada', min: 4, max: 12, step: 1, value: 6 }, { id: 'b', label: 'Ben', min: 0, max: 3, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? Math.round(v.a) : 6, b = end > 0 ? Math.round(v.b) : 3, n = a + b, seq = memoShuffle(a, b, end > 0 ? Math.floor(end * 5.99) : 0), S = [0]; seq.forEach((x) => S.push(S.at(-1) + x)); const X = (i) => 34 + (i * 320) / n, Y = (s) => 122 - s * Math.min(15, 90 / Math.max(6, a - b)), back = at(1) * (1 - at(3)) * (1 - end), cur = back > 0 ? Math.round(mix(n, 3, Math.max(at(2), at(1) * 0.3))) : n;
      g.line([[34, 122], [370, 122]], { c: 'soft', w: 1.5 }); say(g, 'Ada’s lead', 34, 22, 1, 'soft', 12); g.line(S.map((s, i) => [X(i), Y(s)]), { c: 'blue', w: 3, upto: at(0) }); S.forEach((s, i) => g.dot([X(i), Y(s)], { c: i > 0 && s === 0 ? 'red' : 'blue', r: 4, o: clamp(at(0) * (n + 1) - i) })); if (back > 0) { g.dot([X(cur), Y(S[cur])], { c: 'yellow', r: 8, o: back }); g.arrow([X(n), 178], [X(n) - 100, 178], { c: 'yellow', w: 2, o: back }); say(g, `lead ${S[cur]} ÷ ${cur} counted = ${fix(S[cur] / cur, 2)}`, 34, 178, back, 'yellow', 15, 'left', true); } const chips = at(2) * (1 - at(3)) * (1 - end); say(g, 'next ratio, on average: (6·2/8 + 3·4/8) ÷ 9 = 1/3', 34, 212, chips, 'ink', 14); const st = at(3) * (1 - end); [['tie on the way', 'ratio 0', 'red'], ['no tie', 'ratio 1', 'green']].forEach(([s, r, c], i) => { const o = clamp(st * 3 - i); g.rect(34 + i * 170, 172, 156, 50, { c, w: 2, fill: 0.15, o }); say(g, s, 112 + i * 170, 187, o, 'ink', 14, 'center'); say(g, r, 112 + i * 170, 208, o, c, 15, 'center', true); }); const f = Math.max(at(4), end); say(g, `P(always ahead) = (${a} − ${b}) ÷ (${a} + ${b}) = ${fix((a - b) / n, 3)}`, 34, 254, f, 'yellow', 15, 'left', true); if (end > 0) { say(g, `in 300 random orders: ${fix(ALWAYS(a, b), 3)}`, 34, 280, end, 'green', 14); }
    },
  },
  '28.5': {
    title: 'Double after every loss?',
    beats: [
      { say: 'Fair coin. Bet 1. After each loss, double. The first win pays back all losses and 1 more. So you always win 1?' },
      { say: 'You need a purse. With 63 you can lose 6 times in a row: $1 + 2 + 4 + 8 + 16 + 32 = 63$. The seventh bet of 64 can’t be paid.' },
      { say: 'Six losses in a row have chance $\\frac{1}{64}$. So with chance $\\frac{63}{64}$ you win 1, and with chance $\\frac{1}{64}$ you lose 63.' },
      { say: 'The mean is $\\frac{63}{64} \\cdot 1 - \\frac{1}{64} \\cdot 63 = 0$. The scheme doesn’t beat the game. It only turns many small losses into one rare, huge one.' },
      { say: 'Fair games obey this whenever time, or the purse, has a bound. Without any bound the proof fails: that is the small print in the stopping theorem.' },
      { say: 'Move the number of losses you can stand. The mean stays 0, only the picture changes.' },
    ],
    controls: [{ id: 'k', label: 'losses you can stand', min: 1, max: 8, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? Math.round(tour(end, v.k, 2)) : 6, L = 2 ** k - 1, bets = range(0, k - 1), sc = 110 / 2 ** (k - 1), first = 1 - Math.max(at(1), end), seq = [-1, -2, -4, 8]; let s = 0; if (first > 0) { seq.forEach((b, i) => { s += b; const o = first * clamp(at(0) * 5 - i), x = 60 + i * 74; g.rect(x, b < 0 ? 100 : 100 - b * 7, 44, Math.abs(b) * 7, { c: b < 0 ? 'red' : 'green', w: 0, fill: 0.8, o }); say(g, `${b > 0 ? '+' : '−'}${Math.abs(b)}`, x + 22, b < 0 ? 88 : 112, o, 'ink', 14, 'center', true); say(g, `total ${String(s).replace('-', '−')}`, x + 22, 150, o, s > 0 ? 'green' : 'soft', 13, 'center'); }); g.line([[40, 100], [360, 100]], { c: 'soft', w: 1.5, o: first }); }
      const p = Math.max(at(1), end); if (p > 0) { bets.forEach((i) => { const h = 2 ** i * sc, x = 24 + i * 44; g.rect(x, 134 - h, 36, h, { c: 'red', w: 0, fill: 0.8, o: clamp(p * (k + 1) - i) }); say(g, String(2 ** i), x + 18, 134 - h - 9, clamp(p * (k + 1) - i), 'red', 13, 'center'); }); g.line([[14, 134], [386, 134]], { c: 'soft', w: 1.5, o: p }); say(g, `${k} losses cost ${L}`, 24, 150, p, 'red', 14, 'left', true); } const o = Math.max(at(2), end); g.rect(24, 172, 352 * (1 - 2 ** -k), 24, { c: 'green', w: 0, fill: 0.7, o }); g.rect(24 + 352 * (1 - 2 ** -k), 172, 352 * 2 ** -k, 24, { c: 'red', w: 0, fill: 0.9, o }); say(g, `win 1 with chance ${L}/${L + 1}`, 24, 210, o, 'green', 14); say(g, `lose ${L}: 1/${L + 1}`, 376, 210, o, 'red', 14, 'right'); const m = Math.max(at(3), end); say(g, `mean: ${L}/${L + 1} · 1 − 1/${L + 1} · ${L} = 0`, 200, 244, m, 'yellow', 16, 'center', true); say(g, 'bounded purse: the fair-game rule holds', 200, 274, at(4) * (1 - end), 'ink', 14, 'center');
    },
  },
  '29.3': {
    title: 'Drift, spread, and growth in percent',
    beats: [
      { say: 'Standard Brownian motion: starts at 0, independent increments, normal with variance equal to the time passed, and an unbroken path. Four rules, and all else follows.' },
      { say: 'Stretch it by $\\sigma$ and tilt it by $\\mu$: $X_t = \\mu t + \\sigma B_t$. The mean is a line, and the band grows like $\\sigma\\sqrt t$.' },
      { say: 'At first the wobble rules, because $\\sqrt t$ is larger than $t$ for small times. Late, the drift rules. They are equal at $t = \\frac{\\sigma^2}{\\mu^2}$.' },
      { say: 'A price can’t fall below 0, and it moves in percent, not in pounds. So let the logarithm do the walking: $S_t = e^{X_t}$. This is geometric Brownian motion.' },
      { say: 'A 10% fall needs more than a 10% rise to repair. So the typical path grows at rate $\\mu$, but the mean faster, carried by the lucky few: $m = \\mu + \\frac{\\sigma^2}{2}$. Finance starts from the mean, $dS = mS\\,dt + \\sigma S\\,dB$.' },
      { say: 'Move $\\mu$ and $\\sigma$. Can the mean rise while the typical path falls?' },
    ],
    controls: [{ id: 'm', label: '$\\mu$', min: -0.4, max: 0.4, step: 0.05, value: 0.2 }, { id: 's', label: '$\\sigma$', min: 0.1, max: 0.8, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), til = Math.max(at(1), end), mu = end > 0 ? tour(end, v.m, -0.3) : mix(0, 0.2, til), sg = end > 0 ? v.s : mix(0.75, 0.5, til), ex = Math.max(at(3), end), T = 4, n = 120, X = (t) => 28 + t * 86, zero = mix(150, 222, ex), Y = (y) => clamp(mix(150 - y * 52, 222 - y * 38, ex), 10, 262), f = (x) => mix(x, Math.exp(x), ex); g.line([[28, zero], [380, zero]], { c: 'soft', w: 1.5 }); range(1, 4).forEach((t) => say(g, String(t), X(t), mix(268, zero + 12, ex), 1, 'soft', 12, 'center')); range(0, 8).forEach((k) => { const z = normals(2930 + 17 * k, 121); let b = 0; const pts = [[X(0), Y(f(0))]]; for (let i = 1; i <= n; i++) { b += z[i] * Math.sqrt(T / n); const t = (i * T) / n; const y = f(mu * t + sg * b), at0 = mix(150 - y * 52, 222 - y * 38, ex); if (at0 < 8 || at0 > 256) break; pts.push([X(t), at0]); } g.line(pts, { c: k ? 'blue' : 'green', w: k ? 1.2 : 2.2, o: k ? 0.7 : 1, upto: at(0) }); });
      const tt = range(0, 60).map((i) => i / 15); [1, -1].forEach((s) => g.line(tt.map((t) => [X(t), Y(f(mu * t + s * sg * Math.sqrt(t)))]), { c: 'yellow', w: 2.2, dash: true, o: Math.max(at(1), end) * (1 - at(4)) })); g.line(tt.filter((t) => f(mu * t) < 5.5).map((t) => [X(t), Y(f(mu * t))]), { c: 'red', w: 3, upto: til }); const eq = at(2) * (1 - at(3)) * (1 - end); if (eq > 0) { const t = 6.25; void t; say(g, 'equal only at t = 0.25 ÷ 0.04 = 6.25', 28, 288, eq, 'ink', 14); g.rect(X(0), 20, 330 * eq, 6, { c: 'yellow', w: 0, fill: 0.8, o: eq }); say(g, 'wobble larger', X(0), 38, eq, 'yellow', 13); } const me = Math.max(at(4), end); g.line(tt.filter((t) => (mu + (sg * sg) / 2) * t < 1.71).map((t) => [X(t), Y(Math.exp((mu + (sg * sg) / 2) * t))]), { c: 'pink', w: 3, upto: me }); say(g, `typical: rate ${fix(mu, 2)}`, 28, 262, me, 'red', 14, 'left', true); say(g, `mean: rate ${fix(mu + (sg * sg) / 2, 2)}`, 28, 284, me, 'pink', 14, 'left', true); say(g, 'μ', 176, 262, me, 'red', 14); say(g, 'm = μ + σ²/2', 176, 284, me, 'pink', 14); say(g, 'time', 28, mix(268, zero + 12, ex), 1, 'soft', 12);
    },
  },
  '30.3': {
    title: 'Why divide by $n - 1$?',
    beats: [
      { say: 'Four readings from a law with mean $\\mu$ (green). You want its variance: the mean square distance from $\\mu$. But you don’t know $\\mu$.' },
      { say: 'So you use the sample’s own mean $\\bar X$ (yellow). It is the point with the smallest sum of squares for these very readings. So the squares come out too small.' },
      { say: 'By exactly how much? $\\sum (X_i - \\mu)^2 = \\sum (X_i - \\bar X)^2 + n(\\bar X - \\mu)^2$. The missing part is the square of the sample mean’s own error.' },
      { say: 'On average the left side is $n\\sigma^2$, and the missing part is $n \\cdot \\frac{\\sigma^2}{n} = \\sigma^2$. So the rest has mean $(n - 1)\\sigma^2$. Divide by $n - 1$, and the estimate is right on average.' },
      { say: 'Seen another way: once $\\bar X$ is fixed, the distances must add up to 0. Only $n - 1$ of them are free. The same holds for a sample covariance.' },
      { say: 'Move $n$. The bars are averages over many samples. For large samples the difference hardly matters.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 12)) : 4, X = (x) => 200 + x * 62, one = 1 - end; if (one > 0) { const xs = [-0.4, 0.5, 1.3, 1.8], m = total(xs) / 4, mv = at(1), c = mix(0, m, mv), S = total(xs.map((x) => (x - c) ** 2)); g.line([[20, 150], [380, 150]], { c: 'soft', w: 1.5, o: one }); g.line([[X(0), 24], [X(0), 160]], { c: 'green', w: 2, o: one }); say(g, 'μ', X(0) - 10, 30, one, 'green', 15, 'right', true); g.line([[X(c), 24], [X(c), 160]], { c: 'yellow', w: 2, o: one * mv }); say(g, 'sample mean', X(m) + 8, 30, one * mv, 'yellow', 13); xs.forEach((x, i) => { const y = 54 + i * 26, o = one * clamp(at(0) * 5 - i); g.line([[X(c), y], [X(x), y]], { c: 'blue', w: 3, o }); g.dot([X(x), y], { c: 'ink', r: 5, o }); }); const w = (q) => q * 46, o2 = one * at(0), tot = total(xs.map((x) => x * x)); say(g, 'sum of squares', 20, 176, o2, 'soft', 12); g.rect(20, 186, w(S), 22, { c: 'blue', w: 0, fill: 0.75, o: o2 }); g.rect(20 + w(S), 186, w(tot - S), 22, { c: 'red', w: 0, fill: 0.75, o: one * mv }); say(g, `missing: 4 · ${fix(m, 1)}² = ${fix(4 * m * m, 2)}`, 380, 222, one * at(2), 'red', 13, 'right'); say(g, `around the sample mean: ${fix(tot - 4 * m * m, 2)}`, 20, 222, one * at(2), 'blue', 13); say(g, 'on average: 4σ² = 3σ² + σ²', 20, 252, one * at(3), 'ink', 15, 'left', true); say(g, `distances: ${xs.map((x) => fix(x - m, 1)).join(', ')}, sum 0`, 20, 280, one * at(4), 'yellow', 13); }
      if (end > 0) { const N = 2000, a = AROUND(n); const Y = (q) => 210 - q * 120; g.line([[40, Y(0)], [370, Y(0)]], { c: 'soft', w: 1.5, o: end }); g.line([[40, Y(1)], [370, Y(1)]], { c: 'green', w: 2, dash: true, o: end }); say(g, 'true σ² = 1', 370, Y(1) - 12, end, 'green', 13, 'right'); [['÷ n', a / n, 'red', (n - 1) / n], ['÷ (n − 1)', a / (n - 1), 'yellow', 1]].forEach(([s, q, c, th], i) => { const x = 90 + i * 140; g.rect(x, Y(q), 70, q * 120, { c, w: 0, fill: 0.75, o: end }); say(g, fix(q, 2), x + 35, Y(0) - 14, end, 'ink', 14, 'center', true); say(g, s, x + 35, 226, end, c, 15, 'center', true); say(g, `in theory ${fix(th, 2)}`, x + 35, 246, end, 'soft', 12, 'center'); }); say(g, `average over ${N} samples of ${n}`, 200, 276, end, 'soft', 13, 'center'); }
    },
  },
  '30.4': {
    title: 'Two unknowns: the shape of the hilltop',
    beats: [
      { say: 'Two unknown numbers, and a hill over the plane: the log-likelihood. Its rings show equal height. The best guess is the top.' },
      { say: 'How well do the data fix each number? A steep fall in a direction means that a wrong value there is noticed quickly. Flat means: hard to tell.' },
      { say: 'The curvatures form a matrix: two along the axes, one across. This is the Fisher information matrix. Its inverse is the best covariance the estimates can reach.' },
      { say: 'Tilted rings: the two are entangled. If you raise one and lower the other, the data hardly notice. So the errors are correlated.' },
      { say: 'If you knew the second number, the error of the first would be the short cut through the middle. Since you don’t, it is the whole shadow on the axis: longer. Not knowing costs.' },
      { say: 'Move the entanglement. At 0 the shadow and the cut are equal, and the second unknown costs nothing.' },
    ],
    controls: [{ id: 'c', label: 'entanglement', min: -0.9, max: 0.9, step: 0.1, value: 0.7 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, -0.5) : mix(0, 0.7, at(3)), a = 1, b = 0.45, S = 58, O = [150, 140], k = 1 - c * c, sx = Math.sqrt(1 / (a * k)), P = (t, r) => { const L = [[Math.sqrt(1 / (a * k)), 0], [(-c / Math.sqrt(a * b * k)) * Math.sqrt(a) * Math.sqrt(k) / Math.sqrt(k), 0]]; L[1][1] = Math.sqrt(Math.max(0, 1 / (b * k) - L[1][0] ** 2)); const u = r * Math.cos(t), w = r * Math.sin(t); return [O[0] + (L[0][0] * u) * S * 0.62, O[1] - (L[1][0] * u + L[1][1] * w) * S * 0.62]; };
      g.line([[14, O[1]], [286, O[1]]], { c: 'soft', w: 1 }); g.line([[O[0], 14], [O[0], 272]], { c: 'soft', w: 1 }); [1, 0.72, 0.42].forEach((r, i) => g.poly(range(0, 48).map((j) => P((j / 48) * 2 * Math.PI, r)), { c: ['blue', 'green', 'yellow'][i], w: 2, fill: 0.1 + 0.08 * i, o: clamp(at(0) * 4 - i) })); g.dot(O, { c: 'red', r: 5 }); say(g, 'first', 286, 154, 1, 'soft', 12, 'right'); say(g, 'second', O[0] + 6, 20, 1, 'soft', 12); const st = at(1) * (1 - at(2)) * (1 - end); g.arrow(O, [O[0] + 36, O[1]], { c: 'red', w: 3, upto: st, o: st }); g.arrow(O, [O[0], O[1] - 54], { c: 'pink', w: 3, upto: st, o: st }); say(g, 'steep: sure', 300, 60, st, 'red', 12); say(g, 'flat: unsure', 300, 82, st, 'pink', 12); const m = Math.max(at(2), end); say(g, 'information', 300, 52, m, 'soft', 12); [[a, c * Math.sqrt(a * b)], [c * Math.sqrt(a * b), b]].forEach((row, i) => row.forEach((x, j) => { g.rect(300 + j * 46, 62 + i * 30, 44, 28, { c: i === j ? 'blue' : 'yellow', w: 1, fill: 0.2, o: m }); say(g, fix(x, 2), 322 + j * 46, 76 + i * 30, m, 'ink', 13, 'center'); }));
      const e = Math.max(at(4), end), W = S * 0.62; g.line([[O[0] - sx * W, 262], [O[0] + sx * W, 262]], { c: 'red', w: 5, o: e }); g.line([[O[0] - W, O[1]], [O[0] + W, O[1]]], { c: 'pink', w: 5, o: e }); [-1, 1].forEach((s) => g.line([[O[0] + s * sx * W, 262], P(s > 0 ? 0 : Math.PI, 1)], { c: 'red', w: 1, dash: true, o: e })); say(g, 'error of the first', 280, 186, e, 'soft', 12); say(g, `second known: ${fix(1, 2)}`, 280, 206, e, 'pink', 12); say(g, `not known: ${fix(sx, 2)}`, 280, 226, e, 'red', 12);
    },
  },
  '31.3': {
    title: 'Two blurred readings, one sharper belief',
    beats: [
      { say: 'Before measuring, you believe a length is near 2, give or take 1. That is a bell.' },
      { say: 'A gauge reads 5, give or take 0.5. As a function of the true length, that is a bell too.' },
      { say: 'Prior times likelihood: multiply the two at each point. The product is again a bell. It lies between them, nearer the sharper one.' },
      { say: 'Give each source a precision, 1 over its variance: here 1 and 4. Precisions add: 5. The new mean is the average weighted by precision: $\\frac{1 \\cdot 2 + 4 \\cdot 5}{5} = 4.4$.' },
      { say: 'The result is narrower than either source, even though they disagree. If they disagree wildly, doubt the model: this sum never does that for you.' },
      { say: 'Move the reading and the gauge’s error. With a poor gauge you keep your belief. With a good one the prior fades.' },
    ],
    controls: [{ id: 'x', label: 'reading', min: 0, max: 7, step: 0.5, value: 5 }, { id: 's', label: 'error of the gauge', min: 0.3, max: 2.5, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), x = end > 0 ? tour(end, v.x, 1) : 5, s = end > 0 ? v.s : 0.5, q = 1 / (s * s), m = (2 + q * x) / (1 + q), sd = 1 / Math.sqrt(1 + q), X = (t) => 30 + (t + 1) * 38, Y = (f) => Math.max(14, 170 - f * 140), cur = (mm, ss, c, o, up) => { const pts = range(0, 120).map((i) => { const t = -1 + i * 0.075; return [X(t), Y(bell(t, mm, ss))]; }); g.poly([[X(-1), 170], ...pts, [X(8), 170]], { c, w: 0, fill: 0.15, o: o * up }); g.line(pts, { c, w: 2.6, o, upto: up }); }; g.line([[24, 170], [380, 170]], { c: 'soft', w: 1.5 }); range(0, 8).forEach((k) => say(g, String(k), X(k), 183, 1, 'soft', 12, 'center')); const li = Math.max(at(1), end), po = Math.max(at(2), end), pr = Math.max(at(3), end); cur(2, 1, 'blue', 1, at(0)); cur(x, s, 'pink', 1, li); cur(m, sd, 'yellow', 1, po); say(g, 'belief', 24, 24, 1, 'blue', 14); say(g, 'reading', 24, 44, li, 'pink', 14); say(g, 'both', 24, 64, po, 'yellow', 14, 'left', true); const W = 22, sc = Math.min(1, 14 / (1 + q)); say(g, 'precision', 24, 206, pr, 'soft', 12); g.rect(24, 216, W * sc, 16, { c: 'blue', w: 0, fill: 0.8, o: pr }); g.rect(24 + W * sc, 216, W * q * sc, 16, { c: 'pink', w: 0, fill: 0.8, o: pr }); say(g, `1 + ${fix(q, 2)} = ${fix(1 + q, 2)}`, 34 + W * (1 + q) * sc, 224, pr, 'ink', 13); say(g, `mean ${fix(m, 2)}, give or take ${fix(sd, 2)}`, 24, 258, Math.max(pr, end), 'yellow', 16, 'left', true); say(g, `narrower than 1 and than ${fix(s, 1)}`, 24, 282, Math.max(at(4), end), 'green', 13);
    },
  },
  '31.4': {
    title: 'From a rate to the next count',
    beats: [
      { say: 'How many calls come per hour? You believe the rate is about 3, with this gamma curve: as if you had already seen 6 calls in 2 hours.' },
      { say: 'Then you watch for 4 hours and count 20 calls. The Poisson likelihood has the same form, a power of the rate times $e^{-\\text{hours} \\cdot \\lambda}$. So counts add to counts and hours to hours.' },
      { say: 'The new curve: 26 calls in 6 hours, so a mean of 4.3. Updating is bookkeeping.' },
      { say: 'Say it as a range: with chance 0.95 the rate lies between these ends. This is a credible interval, and here “the rate lies in it with chance 0.95” is the right reading.' },
      { say: 'What about the next hour’s count? Average the Poisson bars over all plausible rates. The result is wider than Poisson with the best rate: it carries both kinds of luck.' },
      { say: 'Move the hours you watched, at 5 calls an hour. Doubt about the rate melts away, but the luck of the next hour stays.' },
    ],
    controls: [{ id: 'h', label: 'hours watched', min: 0, max: 40, step: 2, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), h = end > 0 ? tour(end, v.h, 40) : 4 * Math.max(at(1) * 0.999, at(2)), a = 6 + 5 * h, b = 2 + h, X = (r) => 28 + r * 38, top = Math.max(...range(1, 90).map((i) => gam(a, b, i / 10))), ht = Math.min(120, 60 + 24 * top), Y = (f) => 134 - (f / top) * ht * 0.95, m = a / b; g.line([[28, 134], [380, 134]], { c: 'soft', w: 1.5 }); range(0, 9).forEach((k) => say(g, String(k), X(k), 146, 1, 'soft', 12, 'center')); if (at(1) > 0) g.line(range(0, 90).map((i) => [X(i / 10), 134 - (gam(6, 2, i / 10) / 0.4) * 60]), { c: 'soft', w: 1.8, dash: true }); let lo = 0, hi = 0, acc = 0; for (let r = 0.01; r < 14; r += 0.01) { acc += gam(a, b, r) * 0.01; if (!lo && acc > 0.025) lo = r; if (!hi && acc > 0.975) hi = r; } const pts = range(0, 184).map((i) => [X(i / 20), Y(gam(a, b, i / 20))]); const ci = Math.max(at(3), end); g.area((x) => Y(gam(a, b, (x - 28) / 38)), X(lo), X(Math.min(hi, 9.2)), { base: 134, c: 'yellow', fill: 0.35, o: ci }); g.line(pts, { c: 'blue', w: 3, upto: at(0) }); say(g, `${fix(a, 0)} calls in ${fix(b, 0)} hours`, 380, 22, 1, 'blue', 14, 'right', true); say(g, `mean rate ${fix(m, 2)}`, 380, 42, Math.max(at(2), end), 'ink', 13, 'right'); say(g, `0.95: ${fix(lo, 1)} to ${fix(hi, 1)}`, 380, 62, ci, 'yellow', 13, 'right', true);
      const pr = Math.max(at(4), end); if (pr > 0) { const N = (k) => Math.exp(lgam(a + k) - lgam(a) - lgam(k + 1) + a * Math.log(b / (b + 1)) - k * Math.log(b + 1)), Po = (k) => Math.exp(-m + k * Math.log(m) - lgam(k + 1)); g.line([[28, 262], [380, 262]], { c: 'soft', w: 1.5, o: pr }); range(0, 14).forEach((k) => { g.rect(30 + k * 23, 262 - N(k) * 380, 18, N(k) * 380, { c: 'green', w: 0, fill: 0.75, o: pr }); const y = 262 - Po(k) * 380; g.line([[28 + k * 23, y], [50 + k * 23, y]], { c: 'pink', w: 2.2, o: pr }); if (k % 2 === 0) say(g, String(k), 39 + k * 23, 274, pr, 'soft', 12, 'center'); }); say(g, 'calls in the next hour', 380, 172, pr, 'green', 13, 'right'); say(g, `variance ${fix(m, 1)} + ${fix(m / b, 2)}`, 380, 192, pr, 'ink', 13, 'right'); say(g, 'pink: best rate only', 380, 212, pr, 'pink', 12, 'right'); }
    },
  },
  '32.3': {
    title: 'What a p-value measures',
    beats: [
      { say: 'Is the coin fair? Suppose for a moment that it is. This is the null hypothesis. Then 100 tosses give heads like this.' },
      { say: 'You tossed 61 heads. A single exact count is always unlikely, even the best one has only 0.08. So that can’t be the measure.' },
      { say: 'Ask instead: if the coin is fair, how often is the result at least this far out, on either side? Add up both tails: about 0.035. That is the p-value.' },
      { say: 'The logic is like a proof by contradiction, but a soft one: “if fair, this would be rare”. You reject when it is rarer than a limit set beforehand, say 0.05.' },
      { say: 'It isn’t the chance that the coin is fair. That would need a prior: with 1000 coins, 990 of them fair, most of the “significant” ones are fair all the same.' },
      { say: 'Move the result. The p-value starts from the null and looks at data. It never looks back.' },
    ],
    controls: [{ id: 'k', label: 'heads', min: 40, max: 65, step: 1, value: 61 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? Math.round(tour(end, v.k, 52)) : 61, d = Math.abs(k - 50), P = (i) => Math.exp(lgam(101) - lgam(i + 1) - lgam(101 - i) - 100 * Math.log(2)), X = (i) => 200 + (i - 50) * 9, Y = (q) => 190 - q * 1750, tail = Math.max(at(2), end), base = at(4) * (1 - end), pv = total(range(0, 100).filter((i) => Math.abs(i - 50) >= d).map(P)), o = 1 - base; if (o > 0) { g.line([[14, 190], [386, 190]], { c: 'soft', w: 1.5, o }); range(31, 69).forEach((i) => { const far = Math.abs(i - 50) >= d; g.rect(X(i) - 3.7, Y(P(i)), 7.4, 190 - Y(P(i)), { c: far && tail > 0.3 ? 'red' : 'blue', w: 0, fill: 0.8, o: o * clamp(at(0) * 40 - (i - 31)) }); if (i % 5 === 0) say(g, String(i), X(i), 203, o, 'soft', 12, 'center'); }); g.line([[X(k), 40], [X(k), 190]], { c: 'yellow', w: 2, dash: true, o: o * Math.max(at(1), end) }); say(g, `seen: ${k}`, X(k) + (k > 60 ? -6 : 6), 34, o * Math.max(at(1), end), 'yellow', 14, k > 60 ? 'right' : 'left', true); say(g, `exactly ${k}: ${fix(P(k), 3)}`, 24, 228, o * Math.max(at(1), end), 'soft', 14); say(g, `at least ${d} away from 50: ${fix(pv, 3)}`, 24, 252, o * tail, 'red', 16, 'left', true); const t = Math.max(at(3), end); say(g, `limit 0.05: ${pv < 0.05 ? 'reject' : 'don’t reject'}`, 24, 278, o * t, pv < 0.05 ? 'red' : 'green', 14); }
      if (base > 0) { say(g, '1000 coins, 990 of them fair', 24, 40, base, 'ink', 15, 'left', true); const w = 35; range(0, w - 1).forEach((i) => g.dot([34 + (i % 18) * 19, 84 + Math.floor(i / 18) * 20], { c: 'blue', r: 6, o: clamp(base * 45 - i) })); say(g, 'fair and “significant”: about 35', 24, 124, base, 'blue', 14); range(0, 9).forEach((i) => g.dot([34 + i * 19, 164], { c: 'red', r: 6, o: clamp(base * 45 - 35 - i) })); say(g, 'biased: at most 10', 24, 188, base, 'red', 14); say(g, 'so a significant coin is mostly fair', 24, 228, base, 'yellow', 16, 'left', true); }
    },
  },
  '32.4': {
    title: 'The price of not knowing the spread',
    beats: [
      { say: 'Five readings, mean 10. You want an interval for the true mean. If you knew $\\sigma$, you would go $1.96\\,\\frac{\\sigma}{\\sqrt n}$ to each side.' },
      { say: 'You don’t know it, so you use the sample’s own deviation $s$. From five readings it is sometimes much too small, and then the interval is too short.' },
      { say: 'So $\\frac{\\bar X - \\mu}{s / \\sqrt n}$ leaves the usual range more often than a normal does. It has its own law, with fatter tails: Student’s $t$ with $n - 1$ degrees of freedom.' },
      { say: 'Fatter tails push the cutoff out: 2.78 instead of 1.96 for five readings. That is the price of not knowing the spread.' },
      { say: 'Test and interval are two views of one thing. The 95% interval holds just those values of $\\mu$ that a test at 5% wouldn’t reject.' },
      { say: 'Move $n$ and the value you test. More readings, and the $t$ becomes the bell.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 30, step: 1, value: 5 }, { id: 'm', label: 'tested mean', min: 7, max: 13, step: 0.25, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 28)) : 5, nu = n - 1, cut = tcut(nu), X = (t) => 200 + t * 40, Y = (f) => 150 - f * 290, tt = Math.max(at(2), end), cu = Math.max(at(3), end), first = 1 - tt; g.line([[14, 150], [386, 150]], { c: 'soft', w: 1.5 }); g.line(range(-45, 45).map((i) => [X(i / 10), Y(bell(i / 10))]), { c: 'soft', w: 2, dash: true, upto: at(0) }); if (first > 0) { const z = normals(3247, 25); range(0, 4).forEach((k) => { const s = z.slice(k * 5, k * 5 + 5), m = total(s) / 5, sd = Math.sqrt(total(s.map((x) => (x - m) ** 2)) / 4), y = 176 + k * 17, o = first * clamp(at(1) * 7 - k), miss = Math.abs(m) > (1.96 * sd) / Math.sqrt(5); g.line([[X(clamp(m - (1.96 * sd) / 2.236, -4.5, 4.5)), y], [X(clamp(m + (1.96 * sd) / 2.236, -4.5, 4.5)), y]], { c: miss ? 'red' : 'green', w: 4, o }); g.dot([X(m), y], { c: 'ink', r: 3, o }); }); g.line([[X(0), 166], [X(0), 270]], { c: 'yellow', w: 1.5, dash: true, o: first * at(1) }); say(g, 'five samples of five: s changes from one to the next', 200, 284, first * at(1), 'soft', 12, 'center'); g.line([[X(-1.96), Y(0)], [X(-1.96), 100]], { c: 'green', w: 2, o: first }); g.line([[X(1.96), Y(0)], [X(1.96), 100]], { c: 'green', w: 2, o: first }); say(g, '±1.96', X(2.1), 104, first, 'green', 13); }
      if (tt > 0) { [-1, 1].forEach((s) => { const a = Math.min(cut, 4.4); g.area((x) => Y(tden(nu, (x - 200) / 40)), s > 0 ? X(a) : X(-4.5), s > 0 ? X(4.5) : X(-a), { base: 150, c: 'red', fill: 0.6, o: cu }); }); g.line(range(-45, 45).map((i) => [X(i / 10), Y(tden(nu, i / 10))]), { c: 'blue', w: 3, upto: tt }); say(g, `t, ${nu} degree${nu > 1 ? 's' : ''} of freedom`, 24, 26, tt, 'blue', 14); say(g, 'dashed: the bell', 24, 44, tt, 'soft', 12); range(-4, 4).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 162, tt, 'soft', 12, 'center')); say(g, `cutoff ${fix(cut, 2)}, not 1.96`, 376, 26, cu, 'red', 14, 'right', true); }
      const du = Math.max(at(4), end); if (du > 0) { const s = 1.6, h = (cut * s) / Math.sqrt(n), m0 = end > 0 ? v.m : 12, Z = (x) => 200 + (x - 10) * 44, inn = Math.abs(m0 - 10) <= h; g.line([[14, 214], [386, 214]], { c: 'soft', w: 1.5, o: du }); range(6, 14).forEach((k) => say(g, String(k), Z(k), 228, du, 'soft', 12, 'center')); g.line([[clamp(Z(10 - h), 14, 386), 214], [clamp(Z(10 + h), 14, 386), 214]], { c: 'green', w: 8, o: du }); g.dot([Z(10), 214], { c: 'ink', r: 5, o: du }); g.dot([Z(m0), 198], { c: 'yellow', r: 6, o: du }); say(g, `interval 10 ± ${fix(h, 2)}`, 24, 254, du, 'green', 14, 'left', true); say(g, `testing ${fix(m0, 2)}: ${inn ? 'inside, not rejected' : 'outside, rejected'}`, 24, 278, du, inn ? 'yellow' : 'red', 14, 'left', true); }
    },
  },
  '33.3': {
    title: 'Why a wrong belief never pays',
    beats: [
      { say: 'The truth is $p$, you believe $q$. The divergence is $D(p \\| q) = \\sum p \\log_2 \\frac pq$. Some terms are negative. Can the total be?' },
      { say: 'Look at the ratio $r = \\frac qp$ for each outcome, and draw the curve $-\\log_2 r$. It bends upward: a bowl.' },
      { say: 'Put the weight $p$ at each ratio. The balance point has the height of $D$, and its place is $\\sum p \\cdot \\frac qp = \\sum q = 1$.' },
      { say: 'The balance point of weights on a bowl never lies below the bowl. That is Jensen’s inequality. And at 1 the bowl has the height $-\\log_2 1 = 0$.' },
      { say: 'So $D \\ge 0$. It is 0 only if all weights lie at one point, so all ratios are 1, so $q = p$.' },
      { say: 'The average must be taken with the true $p$, because the truth decides what happens. Move your belief until nothing is lost.' },
    ],
    controls: [{ id: 'a', label: 'belief in the first', min: 0.05, max: 0.9, step: 0.05, value: 0.2 }, { id: 'c', label: 'share of the rest for the second', min: 0.5, max: 0.8, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = [0.5, 0.3, 0.2], a = end > 0 ? tour(end, v.a, 0.5) : 0.2, c2 = end > 0 ? v.c : 0.8, q = [a, (1 - a) * c2, (1 - a) * (1 - c2)], col = ['blue', 'green', 'pink'], cur = Math.max(at(1), end), bal = Math.max(at(2), end), je = Math.max(at(3), end), X = (r) => 172 + r * 86, Y = (y) => 170 - y * 42, R = p.map((x, i) => q[i] / x), D = total(p.map((x, i) => -x * Math.log2(R[i]))); p.forEach((x, i) => { const y = 40 + i * 56; g.rect(24, y, x * 200, 15, { c: col[i], w: 0, fill: 0.85, o: at(0) }); g.rect(24, y + 17, q[i] * 200 * (q[i] > 0.62 ? 0.62 / q[i] : 1), 15, { c: col[i], w: 1.5, fill: 0.2, o: at(0) }); say(g, `p ${fix(x, 1)}, q ${fix(q[i], 2)}`, 24, y - 9, at(0), col[i], 12); }); g.line([[168, Y(0)], [390, Y(0)]], { c: 'soft', w: 1.5, o: cur }); [0, 1, 2].forEach((r) => say(g, String(r), X(r), Y(0) + 12, cur, 'soft', 12, 'center')); g.line(range(0, 60).map((i) => { const r = 0.09 + i * 0.0405; return [X(r), clamp(Y(-Math.log2(r)), 14, 240)]; }), { c: 'yellow', w: 2.6, upto: cur }); say(g, '−log₂ r', 204, 24, cur, 'yellow', 14); const pts = R.map((r) => [X(r), clamp(Y(-Math.log2(r)), 14, 240)]); g.poly(pts, { c: 'soft', w: 1.2, fill: 0.08, o: bal }); pts.forEach((z, i) => g.dot(z, { c: col[i], r: 4 + p[i] * 11, o: cur })); g.dot([X(1), Y(D)], { c: 'red', r: 6, o: bal }); say(g, 'balance point', X(1) + 10, Y(D) - 12, bal, 'red', 12); g.line([[X(1), Y(0)], [X(1), Y(D)]], { c: 'red', w: 3, o: je }); say(g, `D = ${fix(D, 3)} bits`, 24, 232, bal, 'red', 17, 'left', true); say(g, D < 0.0005 ? 'q = p: nothing lost' : 'above the bowl, so more than 0', 24, 258, je, 'ink', 14); say(g, 'zero only if every ratio is 1', 24, 282, Math.max(at(4), end), 'green', 13);
    },
  },
  '33.4': {
    title: 'Entropy of a number with endless digits',
    beats: [
      { say: 'How many yes-or-no questions does it take to find a random real number? Endlessly many: there is always one more digit.' },
      { say: 'So ask for less: only the cell of a grid with width $h$. That takes a finite number of questions, the entropy of these bars.' },
      { say: 'Halve the cells, and it takes one more question. Again, one more. The count grows like $\\log_2 \\frac1h$, whatever the density.' },
      { say: 'Subtract that common part. What is left settles down to $-\\int f \\log_2 f$: the differential entropy. It compares densities, it doesn’t count questions.' },
      { say: 'So it may be negative: a density squeezed into less than one unit needs fewer questions than the grid itself. Stretching the axis by 2 adds one bit.' },
      { say: 'Move the width of the bell and the grid. For a given variance no density has more entropy than the bell.' },
    ],
    controls: [{ id: 's', label: '$\\sigma$', min: 0.1, max: 1.5, step: 0.1, value: 1 }, { id: 'k', label: 'halvings', min: 0, max: 5, step: 1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, 0.2) : mix(1, 0.2, at(4)), k = end > 0 ? Math.round(v.k) : at(2) > 0 ? Math.min(4, 1 + Math.floor(at(2) * 3.99)) : 1, h = 2 ** -k, X = (x) => 200 + x * 46, Y = (f) => 176 - f * 330 * Math.min(1, s), cells = range(-Math.round(4 / h), Math.round(4 / h) - 1), P = cells.map((i) => Phi((i + 1) * h / s) - Phi((i * h) / s)), H = -total(P.map((x) => (x > 1e-12 ? x * Math.log2(x) : 0))), dh = Math.log2(s * Math.sqrt(2 * Math.PI * Math.E)), bars = Math.max(at(1), end); g.line([[14, 176], [386, 176]], { c: 'soft', w: 1.5 }); range(-4, 4).forEach((j) => say(g, String(j).replace('-', '−'), X(j), 189, 1, 'soft', 12, 'center')); cells.forEach((i, j) => { const f = P[j] / h, w = h * 46; if (P[j] > 1e-5) g.rect(X(i * h), Y(f), Math.max(0.8, w - (w > 3 ? 1 : 0)), 176 - Y(f), { c: 'blue', w: 0, fill: 0.6, o: bars }); }); g.line(range(-160, 160).map((i) => [X(i / 40), Y(bell(i / 40, 0, s))]), { c: 'yellow', w: 2.6, upto: at(0) }); say(g, `cell width ${h >= 1 ? 1 : `1/${2 ** k}`}`, 24, 26, bars, 'soft', 13); say(g, `questions: ${fix(H, 2)}`, 24, 222, bars, 'blue', 15, 'left', true); say(g, `grid alone: ${k}`, 200, 222, Math.max(at(2), end), 'soft', 14); say(g, `difference ${fix(H - k, 2)}, in the limit ${fix(dh, 2)}`, 24, 250, Math.max(at(3), end), 'yellow', 15, 'left', true); say(g, dh < 0 ? 'negative, and nothing is wrong' : 'positive for a wide density', 24, 276, Math.max(at(4), end), dh < 0 ? 'red' : 'green', 13);
    },
  },
};
/** A random order of a votes for Ada (+1) and b for Ben (−1). The first one is chosen so that the picture has a tie. */
/** The share of 300 random counts in which Ada leads from the first vote to the last. */
const ALWAYS = memo((a, b) => { const u = pool(2839), n = a + b; let ok = 0, at = 0; for (let k = 0; k < 300; k++) { const s = Array.from({ length: n }, (_, i) => (i < a ? 1 : -1)); for (let i = n - 1; i > 0; i--) { const j = Math.floor(u[at++] * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } let sum = 0; ok += s.every((x) => (sum += x) > 0); } return ok / 300; }, 60);
function memoShuffle(a, b, k) { if (k === 0 && a === 6 && b === 3) return [1, 1, -1, 1, -1, 1, 1, -1, 1]; const u = pool(2840 + k), s = [...range(1, a).map(() => 1), ...range(1, b).map(() => -1)]; for (let i = s.length - 1; i > 0; i--) { const j = Math.floor(u[i] * (i + 1)); [s[i], s[j]] = [s[j], s[i]]; } return s; }
/** The two-sided 5% cutoff of Student's t. */
function tcut(nu) { return TC[nu] ??= (() => { let lo = 1.9, hi = 13; const c0 = tden(nu, 0) * Math.sqrt(nu); for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2, n = 120, w = Math.atan(m / Math.sqrt(nu)) / n; let s = 0; for (let j = 0; j < n; j++) s += c0 * Math.cos((j + 0.5) * w) ** (nu - 1) * w; if (s < 0.475) lo = m; else hi = m; } return (lo + hi) / 2; })(); }
const TC = {};
void C;
