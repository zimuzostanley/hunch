// Chapters 28 to 31: ideas that questions asked for and no lesson showed.
import { Phi, bell, clamp, fix, knob, memo, mix, normals, pct, pool, range, stage, total } from './draw.js';

const lgam = memo((n) => { let s = 0; for (let i = 2; i < n; i++) s += Math.log(i); return s; }, 400);
const pois = (l, k) => Math.exp(-l + k * Math.log(l || 1e-9) - lgam(k + 1));
/** A Brownian path on [0, 1] in n steps. */
const path = memo((seed, n) => { const z = normals(seed, n + 1), out = [0]; for (let i = 0; i < n; i++) out.push(out[i] + z[i] / Math.sqrt(n)); return out; });
/** Beta(a, b) on a grid of 400: density and running total. */
const beta = memo((a, b) => { const n = 400, f = range(0, n - 1).map((i) => { const x = (i + 0.5) / n; return x ** (a - 1) * (1 - x) ** (b - 1); }), t = total(f) / n, d = f.map((x) => x / t); let c = 0; const F = d.map((x) => (c += x / n)); return { d, F }; });

export default {
  '28.6': {
    title: 'What balances the square',
    beats: [
      { say: 'A fair walk $S_n$ keeps its mean. Its square doesn’t: from 3 it goes to 4 or 2, so the square from 9 to 16 or 4. On average that is 10.' },
      { say: 'In general $\\frac{(s+1)^2 + (s-1)^2}{2} = s^2 + 1$. The square gains 1 a step, wherever you are.' },
      { say: 'So take away 1 a step: $S_n^2 - n$ is a fair game. That’s a second martingale from the same walk.' },
      { say: 'Use it: stop at $-a$ or $b$. Fairness at that moment gives $E[S_T^2] = E[T]$. The end is $b$ with chance $\\frac{a}{a+b}$, so $E[T] = \\frac{b^2a + a^2b}{a+b} = ab$.' },
      { say: 'For a lopsided walk take $\\left(\\frac qp\\right)^{S_n}$. A step gives the factor $p \\cdot \\frac qp + q \\cdot \\frac pq = q + p = 1$: fair again. Stopped, it yields the chance of ruin.' },
      { say: 'Move both barriers. The mean time is their product.' },
    ],
    controls: [{ id: 'a', label: 'barrier below', min: 1, max: 6, step: 1, value: 2 }, { id: 'b', label: 'barrier above', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), tree = (1 - Math.max(at(3), end)), expo = at(4) * (1 - end), run = Math.max(at(3), end) * (1 - expo), X = (n) => 40 + n * 17, W = 150;
      if (tree > 0) { const o = at(0); s.say('S = 3', 60, 110, 1, 'ink', 15, 'center'); s.say('9', 60, 136, 1, 'yellow', 22, 'center', true); s.arrow([86, 110], [180, 66], 'green', o); s.arrow([86, 132], [180, 176], 'pink', o); s.say('S = 4', 210, 50, tree * o, 'ink', 15, 'center'); s.say('16', 210, 76, tree * o, 'yellow', 22, 'center', true); s.say('S = 2', 210, 166, tree * o, 'ink', 15, 'center'); s.say('4', 210, 192, tree * o, 'yellow', 22, 'center', true); s.say('½', 128, 76, tree * o, 'green', 14, 'center'); s.say('½', 128, 166, tree * o, 'pink', 14, 'center'); s.say('average 10', 320, 120, tree * clamp(o * 2 - 1), 'yellow', 18, 'center', true); s.say('s² + 1', 320, 150, tree * at(1), 'green', 20, 'center', true); s.say('take away 1 each step: 10 − 1 = 9', 200, 246, tree * at(2), 'green', 16, 'center', true); }
      if (run > 0) { const a = end > 0 ? v.a : 2, b = end > 0 ? v.b : 3, u = pool(286), Y = (y) => 130 - y * 15, T = MEAN(a, b); let going = 0; s.line([[40, Y(0)], [384, Y(0)]], 'soft', run, 1); s.line([[40, Y(b)], [384, Y(b)]], 'green', run, 2.5); s.line([[40, Y(-a)], [384, Y(-a)]], 'red', run, 2.5); range(0, 5).forEach((j) => { let p = 0; const pts = [[X(0), Y(0)]]; for (let i = 1; i <= 20 && p < b && p > -a; i++) { p += u[j * 71 + i] < 0.5 ? 1 : -1; pts.push([X(i), Y(p) + j - 2.5]); } s.line(pts, 'blue', run, 1.8, { upto: end > 0 ? end : at(3) }); const done = p >= b || p <= -a; if (!done) going++; s.dot(...pts.at(-1), done ? 'yellow' : 'pink', run * clamp((end > 0 ? end : at(3)) * 6 - 5), done ? 4 : 5, !done); }); if (going) s.say('pink ring: still going', 384, 280, run * clamp((end > 0 ? end : at(3)) * 6 - 5), 'pink', 13, 'right'); s.say(String(b), 30, Y(b), run, 'green', 14, 'right'); s.say(`−${a}`, 30, Y(-a), run, 'red', 14, 'right'); s.say(`mean time ${a} · ${b} = ${a * b}`, 40, 252, run, 'yellow', 16, 'left', true); s.say(`1500 walks: ${fix(T, 1)}`, 384, 252, run, 'ink', 14, 'right'); }
      if (expo > 0) { s.say('p = 0.6, q = 0.4, factor q/p = 2/3', 200, 40, expo, 'ink', 15, 'center'); const B = 220; [[60, 1, 'now', 'yellow'], [170, 2 / 3, 'up, 0.6', 'green'], [250, 3 / 2, 'down, 0.4', 'pink']].forEach(([x, h, t, c]) => { s.bar(x, B, 50, h * 90 * expo, c, expo); s.say(t, x + 25, B + 14, expo, 'soft', 13, 'center'); s.say(['1', '2/3', '3/2'][x === 60 ? 0 : x === 170 ? 1 : 2], x + 25, B - h * 90 * expo - 12, expo, c, 14, 'center'); }); s.say('0.6 · 2/3 + 0.4 · 3/2 = 0.4 + 0.6 = 1', 200, 270, expo, 'yellow', 16, 'center', true); void W; }
    },
  },
  '28.7': {
    title: 'Clever stakes, and rules that peek',
    beats: [
      { say: 'A fair coin, round after round. Before each toss you choose your stake $H_n$. Your total is $\\sum H_nX_n$ with $X_n = \\pm1$. Can clever stakes win?' },
      { say: 'If $H_n$ uses only what has already been seen, the next round pays $H_n \\cdot 0 = 0$ on average. So your total is a fair game too.' },
      { say: 'Doubling after each loss: 1, 2, 4, 8. In 15 of 16 evenings you win 1. In the other one you lose 15. Mean: $\\frac{15}{16} \\cdot 1 - \\frac{1}{16} \\cdot 15 = 0$.' },
      { say: 'And when may you stop? The rule must decide “stop now” from what has been seen up to now. “The first time I’m 2 up” is such a stopping time.' },
      { say: '“At the highest point of the evening” is not: you’d have to know that nothing higher follows. With such rules one would win, but nobody can play them.' },
      { say: 'Move the number of rounds you can afford to double.' },
    ],
    controls: [{ id: 'n', label: 'rounds', min: 1, max: 7, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : 4, dbl = Math.max(at(2) * (1 - at(3)), end), stop = at(3) * (1 - end), first = (1 - at(2)) * (1 - end), u = pool(287), w = u.slice(0, 12), H = [1, 2, 1, 3, 1, 1, 2, 4, 1, 2]; let t = 0;
      if (first > 0) range(0, 9).forEach((i) => { const x = 30 + i * 35, up = w[i] < 0.5; t += up ? H[i] : -H[i]; const o = first * clamp(at(0) * 11 - i); s.bar(x, 100, 26, H[i] * 14, 'yellow', o); s.say(String(H[i]), x + 13, 92 - H[i] * 14, o, 'yellow', 13, 'center'); s.circle(x + 13, 126, 11, up ? 'green' : 'red', o, 0.3); s.say(up ? '+' : '−', x + 13, 126, o, 'ink', 14, 'center'); s.say(String(t).replace('-', '−'), x + 13, 160, o, 'ink', 14, 'center'); if (i < 9) s.arrow([x + 13, 188], [x + 44, 188], 'pink', at(1) * first, 1.5); }); s.say('stakes', 384, 30, first, 'yellow', 13, 'right'); s.say('total so far', 30, 182 + 30 * at(1), first, 'ink', 13); s.say('each stake looks only to the left', 200, 240, first * at(1), 'pink', 15, 'center', true);
      if (dbl > 0) { const M = 2 ** n, hw = 300 / (n + 1), k = end > 0 ? end : at(2); range(1, n).forEach((i) => { const h = 2 ** (i - 1), x = 40 + (i - 1) * hw, y = 60, o = dbl * clamp(k * (n + 1) - i + 1); s.box(x, y - 16, hw - 8, 32, 'yellow', o, 0.25); s.say(String(h), x + hw / 2 - 4, y, o, 'yellow', 15, 'center', true); s.arrow([x + hw / 2 - 4, y + 18], [x + hw / 2 - 4, y + 48], 'green', o, 2); s.say('+1', x + hw / 2 - 4, y + 62, o, 'green', 14, 'center'); }); s.say(`−${M - 1}`, 40 + n * hw + 20, 60, dbl * clamp(k * 2 - 1), 'red', 18, 'center', true); s.bar(40, 200, 320 * (1 - 1 / M), 26, 'green', dbl); s.bar(40 + 320 * (1 - 1 / M), 200, 320 / M, 26, 'red', dbl); s.say(`${M - 1} of ${M} evenings: +1`, 48, 187, dbl * (n > 1 ? 1 : 0), 'ink', 13); s.say(`${M - 1}/${M} · 1 − 1/${M} · ${M - 1} = 0`, 200, 240, dbl, 'yellow', 16, 'center', true); s.say('stakes after each loss', 40, 24, dbl, 'soft', 13); }
      if (stop > 0) { let p = 0; const pts = [0]; for (let i = 0; i < 24; i++) { p += u[60 + i] < 0.5 ? 1 : -1; pts.push(p); } const X = (i) => 40 + i * 14, Y = (y) => 130 - y * 13, hi = pts.indexOf(Math.max(...pts)); s.line([[40, Y(0)], [380, Y(0)]], 'soft', stop, 1); s.line(pts.map((y, i) => [X(i), Y(y)]), 'blue', stop, 2.5, { upto: 0.4 + 0.6 * at(4) }); const f = pts.indexOf(2) < 0 ? 5 : pts.indexOf(2); s.dot(X(f), Y(pts[f]), 'green', stop, 7); s.say('first time at 2: allowed', 40, 236, stop, 'green', 15); s.dot(X(hi), Y(pts[hi]), 'red', stop * at(4), 8, true); s.say('highest point: needs the future', 40, 264, stop * at(4), 'red', 15); }
    },
  },
  '28.8': {
    title: 'A price without any forecast',
    beats: [
      { say: 'A share costs 100. Tomorrow it’s 120 or 90. An option pays what the share is above 105: so 15 or 0. What is it worth today?' },
      { say: 'Rebuild it. Buy $\\frac12$ share and borrow 45. Tomorrow you have $60 - 45 = 15$ or $45 - 45 = 0$. Exactly the option.' },
      { say: 'That costs $50 - 45 = 5$ today. So the option must cost 5. At any other price, buy the cheaper of the two, sell the dearer, and keep the difference without risk.' },
      { say: 'Nobody asked how likely the 120 is. But there’s a shortcut: find weights that make the share fair, $q \\cdot 120 + (1 - q) \\cdot 90 = 100$. So $q = \\frac13$.' },
      { say: 'Under them the option averages $\\frac13 \\cdot 15 = 5$. The same price. No free profit is possible exactly when such weights exist, and with them every price is a martingale.' },
      { say: 'Move the strike. The share you must hold and the price follow. (With interest, count all in units of the bank account.)' },
    ],
    controls: [{ id: 'k', label: 'strike', min: 90, max: 120, step: 5, value: 105 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), K = end > 0 ? knob(end, v.k, 90, 105) : 105, up = Math.max(0, 120 - K), D = up / 30, bor = D * 90, pr = D * 100 - bor, d = (x) => fix(x, Math.abs(x - Math.round(x)) < 0.005 ? 0 : 1), o = at(0), r = Math.max(at(1), end), q = Math.max(at(3), end);
      s.box(24, 74, 66, 40, 'blue', 1, 0.3); s.say('100', 57, 94, 1, 'ink', 18, 'center', true); s.arrow([94, 84], [156, 48], 'green', o); s.arrow([94, 104], [156, 140], 'red', o); s.box(160, 28, 56, 36, 'green', o, 0.3); s.say('120', 188, 46, o, 'ink', 17, 'center', true); s.box(160, 122, 56, 36, 'red', o, 0.3); s.say('90', 188, 140, o, 'ink', 17, 'center', true); s.say('share', 57, 60, 1, 'soft', 13, 'center'); s.say('option', 262, 14, o, 'soft', 13, 'center'); s.say(d(up), 262, 46, o, 'yellow', 20, 'center', true); s.say('0', 262, 140, o, 'yellow', 20, 'center', true);
      s.say(`${fix(D)} of a share`, 340, 14, r, 'pink', 13, 'center'); s.say(`${d(120 * D)} − ${d(bor)}`, 340, 46, r, 'pink', 15, 'center'); s.say(`${d(90 * D)} − ${d(bor)}`, 340, 140, r, 'pink', 15, 'center'); s.say(`cost today ${d(100 * D)} − ${d(bor)} = ${d(pr)}`, 24, 190, Math.max(at(2), end), 'pink', 16, 'left', true); s.say('⅓', 118, 52, q, 'yellow', 16, 'center', true); s.say('⅔', 118, 136, q, 'yellow', 16, 'center', true); s.say('⅓ · 120 + ⅔ · 90 = 100', 24, 222, q, 'blue', 15); s.say(`⅓ · ${d(up)} + ⅔ · 0 = ${d(up / 3)}`, 24, 250, Math.max(at(4), end), 'yellow', 16, 'left', true);
    },
  },
  '28.9': {
    title: 'Many small influences, no big surprise',
    beats: [
      { say: 'Draw 40 cards with 30 pictures, each time any picture alike. Let $f$ be the number of different pictures. It is no sum of independent parts. How far can it stray from its mean?' },
      { say: 'The one thing needed: change a single draw, and $f$ changes by at most $c = 1$.' },
      { say: 'Turn the cards one by one, and always note the mean of $f$ given what you’ve seen. That’s a fair game, and no step moves it by more than 1.' },
      { say: 'Fair games with bounded steps don’t get far. McDiarmid: $P(f - E[f] \\ge t) \\le e^{-2t^2 / (c_1^2 + \\cdots + c_n^2)}$.' },
      { say: 'Here $n = 40$, $c_i = 1$. To stray by 10 or more upwards: at most $e^{-200/40} = 0.007$. No law of $f$ had to be computed.' },
      { say: 'Move the number of draws. The bound allows about $\\sqrt n$, the truth is even tighter.' },
    ],
    controls: [{ id: 'n', label: 'draws', min: 10, max: 60, step: 5, value: 40 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(knob(end, v.n, 60, 40) / 5) * 5 : 40, m = 30, u = pool(289), X = (k) => 50 + (k / n) * 330, Y = (y) => 240 - y * 6.2, mean = m * (1 - ((m - 1) / m) ** n), walks = Math.max(at(2), end), c0 = (1 - walks);
      if (c0 > 0) { const cnt = Array(m).fill(0); range(0, n - 1).forEach((i) => { if (at(0) * n > i) cnt[Math.floor(u[i] * m)]++; }); const ch = Math.floor(u[7] * m), un = cnt.findIndex((x) => x === 0); cnt.forEach((k, i) => { const x = 40 + (i % 10) * 33, y = 40 + Math.floor(i / 10) * 44; s.box(x, y, 28, 36, k ? 'blue' : 'soft', c0, k ? 0.35 : 0.04); s.say(k ? String(k) : '', x + 14, y + 18, c0, 'ink', 14, 'center'); void ch; }); s.say(`different: ${cnt.filter((k) => k).length}`, 200, 194, c0, 'yellow', 18, 'center', true); if (at(1) > 0 && un >= 0) { s.box(40 + (un % 10) * 33, 40 + Math.floor(un / 10) * 44, 28, 36, 'green', c0 * at(1), 0.5, 2.5); s.say('one card changed: at most 1 more or 1 less', 200, 230, c0 * at(1), 'green', 15, 'center'); } }
      if (walks > 0) { s.axis(50, 384, 240, [[X(0), '0'], [X(n), String(n)]], walks); s.dash([[50, Y(mean)], [380, Y(mean)]], 'soft', walks, 1.5); range(0, 7).forEach((j) => { const seen = new Set(), pts = [[X(0), Y(mean)]]; for (let k = 1; k <= n; k++) { seen.add(Math.floor(u[100 + j * 60 + k] * m)); pts.push([X(k), Y(m - (m - seen.size) * ((m - 1) / m) ** (n - k))]); } s.line(pts, 'blue', walks * 0.9, 1.8, { upto: end > 0 ? 0.4 + 0.6 * end : at(2) }); }); const w = Math.sqrt((n * Math.log(40)) / 2), b = Math.max(at(3), end); s.dash([[50, Y(Math.min(m + 4, mean + w))], [380, Y(Math.min(m + 4, mean + w))]], 'red', b, 2); s.dash([[50, Y(Math.max(0, mean - w))], [380, Y(Math.max(0, mean - w))]], 'red', b, 2); s.say(`mean ${fix(mean, 1)}`, 56, 16, walks, 'ink', 14); s.say(`outside red: at most 5% (±${fix(w, 1)})`, 380, 16, b, 'red', 14, 'right'); s.say('cards turned', 380, 268, walks, 'soft', 12, 'right'); s.say(`10 above: at most ${fix(Math.exp(-200 / n), 3)}`, 50, 278, Math.max(at(4), end), 'yellow', 15, 'left', true); }
    },
  },
  '29.4': {
    title: 'Every fair walk looks the same from afar',
    beats: [
      { say: 'Ten coin tosses as a walk. Squeeze time into $[0, 1]$, and heights by $\\sqrt{10}$: $W_n(t) = \\frac{S_{nt}}{\\sqrt n}$.' },
      { say: 'The same with 1000 tosses. Single steps vanish, the size stays. At $t = 1$ the central limit theorem gives a standard normal.' },
      { say: 'Donsker’s theorem says more: the whole path tends to Brownian motion, not just its value at one time.' },
      { say: 'And the kind of step doesn’t matter. Here one large step up against nine small ones down. Only mean 0 and variance 1 count.' },
      { say: 'So a question about the whole path, such as its highest point, has the same limit for all walks. $P(\\max \\ge 1) = 2P(Z \\ge 1) = 0.32$, solved once for Brownian motion.' },
      { say: 'Move the number of steps.' },
    ],
    controls: [{ id: 'k', label: 'steps, power of 2', min: 2, max: 10, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? 2 ** Math.round(knob(end, v.k, 9, 4)) : at(1) > 0 ? 1000 : 10, u = pool(294), odd = at(3) > 0 && !end, X = (t) => 40 + 260 * t, Y = (y) => 130 - y * 42, mk = (off, sk) => { let p = 0; const pts = [[X(0), Y(0)]], every = Math.max(1, Math.floor(n / 250)); for (let i = 1; i <= n; i++) { p += sk ? (u[off + i] < 0.1 ? 3 : -1 / 3) : u[off + i] < 0.5 ? 1 : -1; if (i % every === 0 || i === n) pts.push([X(i / n), Y(p / Math.sqrt(n))]); } return pts; };
      s.axis(40, 304, Y(0), [], 1); s.say('0', 32, Y(0), 1, 'soft', 12, 'right'); s.dash([[300, Y(0)], [300, 240]], 'soft', 0.5, 1); s.say('t = 1', 295, 236, 1, 'soft', 12, 'right'); range(0, at(2) > 0 || end > 0 ? 4 : 0).forEach((j) => s.line(mk(j * 1100, false), j ? 'soft' : 'blue', odd ? 1 - at(3) : j ? (end > 0 ? 0.8 : at(2) * 0.8) : 1, j ? 1.3 : 2.3, { upto: at(1) > 0 || end > 0 ? (at(2) > 0 || end > 0 ? 1 : at(1)) : at(0) })); if (odd) range(0, 4).forEach((j) => s.line(mk(6000 + j * 1100, true), j ? 'soft' : 'pink', at(3) * (j ? 0.8 : 1), j ? 1.3 : 2.3));
      const o = Math.max(at(1), end); s.curve((y) => 306 + bell(y) * 170, -2.8, 2.8, (y) => y, (x) => x, 'yellow', 0); g.line(range(-28, 28).map((i) => [310 + bell(i / 10) * 170, Y(i / 10)]), { c: 'yellow', w: 2.5, o }); s.say(`${n} steps`, 40, 24, 1, odd ? 'pink' : 'blue', 16, 'left', true); s.say('spread at time 1', 384, 274, o, 'yellow', 13, 'right'); const m = Math.max(at(4), 0); s.dash([[40, Y(1)], [300, Y(1)]], 'green', Math.max(m, end), 2); s.say('32% of paths ever get above 1', 40, 274, m * (1 - end), 'green', 15, 'left', true); s.say(`above 1 at some time: ${pct(HIGH(n))} `, 40, 274, end, 'green', 14);
    },
  },
  '29.5': {
    title: 'What two moments share',
    beats: [
      { say: 'Brownian motion at two times, $s = 0.4$ and $t = 0.8$. How do $B(s)$ and $B(t)$ hang together?' },
      { say: 'Up to $s$ they share the same past. After that something new and independent comes on top: $B(t) = B(s) + (B(t) - B(s))$.' },
      { say: 'The new part doesn’t correlate with $B(s)$. So $\\mathrm{Cov}(B(s), B(t)) = \\mathrm{Var}(B(s)) = s$: always the earlier time, $\\min(s, t)$.' },
      { say: 'Now pin the end: tilt each path so that it ends in 0. $X(t) = B(t) - t\\,B(1)$. That’s a Brownian bridge.' },
      { say: 'Its variance: $t - 2t \\cdot t + t^2 = t(1 - t)$. Widest in the middle, with $\\frac14$, and 0 at both ends.' },
      { say: 'Move the two times and see the cloud of pairs.' },
    ],
    controls: [{ id: 's', label: '$s$', min: 0.1, max: 1, step: 0.1, value: 0.4 }, { id: 't', label: '$t$', min: 0.1, max: 1, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? knob(end, v.s, 0.9, 0.4) : 0.4, b = end > 0 ? v.t : 0.8, br = at(3) * (1 - end), o = 1 - end, X = (t) => 36 + t * 330, Y = (y) => 140 - y * 46, n = 200;
      if (o > 0) { s.axis(36, 380, Y(0), [], o); range(0, 9).forEach((j) => { const p = path(295 + j, n), z = br ? at(3) : 0; s.line(p.map((y, i) => [X(i / n), Y(y - (z * i * p[n]) / n)]), j === 0 ? 'blue' : 'soft', o * (j === 0 ? 1 : at(3) > 0 ? 0.7 : 0.35), j === 0 ? 2.8 : 1.3, { upto: at(0) }); }); const p = path(295, n), f = (1 - at(3)) * at(1); [[0.4, 'green', 's'], [0.8, 'pink', 't']].forEach(([t, c, l]) => { s.dash([[X(t), 40], [X(t), 250]], c, o * (1 - at(3)), 1.5); s.dot(X(t), Y(p[t * n]), c, o * (1 - at(3)) * at(0), 6); s.say(l, X(t), 262, o * (1 - at(3)), c, 16, 'center'); }); s.bar(X(0), 286, (X(0.4) - X(0)) * f, 10, 'green', f); s.bar(X(0.4), 286, (X(0.8) - X(0.4)) * f, 10, 'pink', f); s.say('shared', X(0.2), 262, f, 'green', 13, 'center'); s.say('new', X(0.6), 262, f, 'pink', 13, 'center'); s.say('Cov = min(s, t) = 0.4', 200, 22, at(2) * (1 - at(3)), 'yellow', 16, 'center', true); const w = at(4) * o; s.curve((t) => 2 * Math.sqrt(t * (1 - t)), 0, 1, X, Y, 'yellow', w, 2.5); s.curve((t) => -2 * Math.sqrt(t * (1 - t)), 0, 1, X, Y, 'yellow', w, 2.5); s.say('two spreads: 2 √(t(1 − t))', 200, 22, w, 'yellow', 15, 'center'); }
      if (end > 0) { const m = Math.min(a, b), z = normals(296, 1200), C = [150, 150]; s.line([[30, 150], [270, 150]], 'soft', end, 1); s.line([[150, 30], [150, 270]], 'soft', end, 1); range(0, 399).forEach((i) => { const x = Math.sqrt(m) * z[3 * i], p = a <= b ? x : x + Math.sqrt(a - m) * z[3 * i + 1], q = a <= b ? x + Math.sqrt(b - m) * z[3 * i + 1] : x, px = C[0] + p * 42, py = C[1] - q * 42; if (px > 20 && px < 285 && py > 20 && py < 285) s.dot(px, py, 'blue', end * 0.8, 2); }); s.say('B(s)', 276, 164, end, 'green', 13, 'right'); s.say('B(t)', 158, 24, end, 'pink', 13); s.say(`s = ${fix(a, 1)}`, 300, 80, end, 'green', 15); s.say(`t = ${fix(b, 1)}`, 300, 104, end, 'pink', 15); s.say(`Cov ${fix(m, 1)}`, 300, 140, end, 'yellow', 16, 'left', true); s.say(`ρ = ${fix(m / Math.sqrt(a * b))}`, 300, 168, end, 'ink', 15); }
    },
  },
  '29.6': {
    title: 'When the level is first touched',
    beats: [
      { say: 'Brownian motion starts at 0. When does it touch the level $a = 1$ for the first time? Call that time $T$.' },
      { say: 'The mirror gives the chance to have touched by time $t$: twice the chance to be above at $t$. $P(T \\le t) = 2P\\left(Z \\ge \\frac{a}{\\sqrt t}\\right)$.' },
      { say: 'Take the slope: the density $\\frac{a}{\\sqrt{2\\pi t^3}}e^{-a^2/2t}$. A steep rise, then a long tail that falls like $t^{-3/2}$.' },
      { say: 'As $t$ grows, the chance goes to $2 \\cdot \\frac12 = 1$: it’s touched for certain. But the tail is so heavy that the mean time is infinite.' },
      { say: 'Let it drift away, by $-\\mu$ a unit of time. Now some paths never get there. The chance that it ever happens: $e^{-2\\mu a}$. The highest point is an exponential variable.' },
      { say: 'Move the level and the drift.' },
    ],
    controls: [{ id: 'a', label: 'level', min: 0.5, max: 2.5, step: 0.25, value: 1 }, { id: 'm', label: 'drift down', min: 0, max: 1.5, step: 0.25, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : 1, m = end > 0 ? v.m : 0.5 * at(4), drift = at(4) > 0 || end > 0, X = (t) => 36 + t * 42, Y = (y) => 100 - y * 26, n = 200, f = (t) => (t <= 0.001 ? 0 : (a / Math.sqrt(2 * Math.PI * t ** 3)) * Math.exp(-((a + m * t) ** 2) / (2 * t))), up = end > 0 ? 0.3 + 0.7 * end : 1;
      s.axis(36, 384, Y(0), [], 1); s.line([[36, Y(a)], [384, Y(a)]], 'red', 1, 2); s.say(`level ${fix(a)}`, 384, Y(a) - 11, 1, 'red', 13, 'right'); let hit = 0; range(0, 7).forEach((j) => { const p = path(300 + j, n), pts = []; let T = -1; for (let i = 0; i <= n; i++) { const t = (i / n) * 8, y = p[i] * Math.sqrt(8) - m * t; if (y >= a) { T = t; pts.push([X(t), Y(a)]); break; } if (Y(y) > 172) break; pts.push([X(t), Y(y)]); } s.line(pts, T >= 0 ? 'blue' : 'soft', 1, 1.4, { upto: (at(0)) * up }); if (T >= 0) { hit++; s.dot(X(T), Y(a), 'yellow', clamp(at(0) * 3 - 1), 5); } });
      const o = Math.max(at(1), end), B = 250, h = 62, L = Math.exp(-2 * m * a); s.axis(36, 384, B, [2, 4, 6, 8].map((t) => [X(t), String(t)]), o); if (at(1) > 0 && at(2) === 0) { s.curve((t) => (t < 0.001 ? 0 : 2 * (1 - Phi(a / Math.sqrt(t)))), 0, 8, X, (y) => B - y * h, 'green', o, 3); s.say('touched by time t', 384, B - 58, o, 'green', 14, 'right'); } const d = Math.max(at(2), end); s.curve(f, 0, 8, X, (y) => B - (y / Math.max(0.5, (0.47 / (a * a)) * 1.1)) * h, 'yellow', d, 3); s.say('density of T', 384, B - 58, d, 'yellow', 14, 'right'); s.say('certain, with infinite mean', 200, 284, at(3) * (1 - at(4)) * (1 - end), 'pink', 15, 'center', true); s.say(m > 0 ? `ever touched: exp(−2 · ${fix(m)} · ${fix(a)}) = ${fix(L)}` : 'no drift: touched for certain', 200, 284, drift ? Math.max(at(4), end) : 0, 'pink', 15, 'center', true);
    },
  },
  '29.7': {
    title: 'An option in continuous time',
    beats: [
      { say: 'A share moves by $dS = \\mu S\\,dt + \\sigma S\\,dB$. An option pays $S_T - K$ if that’s positive. What is it worth now?' },
      { say: 'As with one step up or down: hold just so many shares that the random part cancels, at each moment anew. What is left has no risk, so it must earn the interest rate $r$.' },
      { say: 'The surprise: $\\mu$ drops out. Whoever expects a rise and whoever expects a fall must agree on the price. The hedge works for both.' },
      { say: 'So price with fair weights: let the share grow at $r$, average the payoff, discount. $\\ln S_T$ is then normal with mean $\\ln S_0 + \\left(r - \\frac{\\sigma^2}{2}\\right)T$.' },
      { say: 'That integral is the formula $C = S_0\\Phi(d_1) - Ke^{-rT}\\Phi(d_2)$. $\\Phi(d_2)$ is the fair-weight chance that it pays, and $d_1 = d_2 + \\sigma\\sqrt T$.' },
      { say: 'Move $\\sigma$ and $K$. More noise makes an option dearer: losses are cut off, gains are not.' },
    ],
    controls: [{ id: 's', label: '$\\sigma$', min: 0.1, max: 0.6, step: 0.05, value: 0.2 }, { id: 'k', label: 'strike $K$', min: 80, max: 130, step: 5, value: 105 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), sg = end > 0 ? knob(end, v.s, 0.6, 0.2) : 0.2, K = end > 0 ? v.k : 105, r = 0.03, first = 1 - at(3), d2 = (Math.log(100 / K) + r - (sg * sg) / 2) / sg, d1 = d2 + sg, c = 100 * Phi(d1) - K * Math.exp(-r) * Phi(d2), X = (x) => 40 + (x - 50) * 2.7, Y = (y) => 150 - (y - 100) * 1.6;
      if (first > 0 && !end) { const T = (t) => 36 + t * 250; s.axis(36, 300, 262, [[T(0), 'now'], [T(1), 'T']], first); range(0, 5).forEach((j) => { const up = at(2) > 0 ? mix(0.12, 0.03, at(2)) : 0.12, dn = at(2) > 0 ? mix(-0.12, 0.03, at(2)) : 0.12, p = path(310 + j, 200), q = j % 2 && at(2) > 0 ? dn : up; s.line(p.map((y, i) => [T(i / 200), Y(100 * Math.exp((q - 0.02) * (i / 200) + 0.2 * y))]), at(2) > 0 ? (j % 2 ? 'pink' : 'green') : 'blue', first, 1.6, { upto: at(0) }); }); s.line([[36, Y(105)], [296, Y(105)]], 'yellow', first, 1.5); s.say('K', 304, Y(105), first, 'yellow', 15); s.say('pays', 354, Y(125), first * at(0), 'green', 14, 'center'); s.say('nothing', 340, Y(85), first * at(0), 'red', 14, 'center'); s.arrow([326, Y(107)], [326, Y(140)], 'green', first * at(0), 3); s.say('hold shares so that the noise cancels', 36, 24, first * at(1) * (1 - at(2)), 'pink', 14); s.say('both beliefs, one price', 36, 24, first * at(2), 'yellow', 16, 'left', true); }
      const o = Math.max(at(3), end); if (o > 0) { const den = (x) => bell((Math.log(x / 100) - r + (sg * sg) / 2) / sg) / (x * sg), top = 1 / 0.0205, B = 190; s.axis(40, 380, B, [60, 80, 100, 120, 140, 160].map((x) => [X(x), String(x)]), o); s.under(den, K, 175, X, (y) => B - y * top * 130, B, 'green', o, 0.45); s.curve(den, 50, 175, X, (y) => B - y * top * 130, 'blue', o, 3); s.line([[X(50), B - 2], [X(K), B - 2], [X(175), B - 2 - (175 - K) * 1.3]], 'yellow', o, 2.5); s.say('payoff', X(172), B - 14 - (172 - K) * 1.3, o, 'yellow', 13, 'right'); s.say(`pays with ${fix(Phi(d2))}`, 40, 232, Math.max(at(4), end), 'green', 15); s.say(`price ${fix(c, 1)}`, 380, 232, Math.max(at(4), end), 'yellow', 17, 'right', true); s.say(`d₂ = ${fix(d2)},  d₁ = ${fix(d1)}`, 40, 262, Math.max(at(4), end), 'ink', 14); s.say('r = 0.03, T = 1, S₀ = 100', 380, 262, o, 'soft', 13, 'right'); }
    },
  },
  '29.8': {
    title: 'Itô’s formula: the square that stays',
    beats: [
      { say: 'How does $f(B)$ change when $B$ takes a small step $dB$? Expand: $f\'(B)\\,dB + \\frac12f\'\'(B)\\,(dB)^2 + \\cdots$. Usually one drops the square.' },
      { say: 'But the steps of $B$ have size $\\sqrt{dt}$. Their squares have size $dt$, and there are $\\frac{1}{dt}$ of them. Added up, they give not 0 but $t$.' },
      { say: 'So $(dB)^2 = dt$, and that term stays: $df = f\'(B)\\,dB + \\frac12f\'\'(B)\\,dt$. This is Itô’s formula.' },
      { say: 'Example $f(x) = x^2$: $d(B^2) = 2B\\,dB + dt$. The first part is a fair game, the second is a steady climb: just why $E[B(t)^2] = t$.' },
      { say: 'Any $f$: if the $dt$ part vanishes, $f(B)$ is a martingale. If time enters too, $f(t, B)$, then add $\\frac{\\partial f}{\\partial t}\\,dt$.' },
      { say: 'Move the number of steps: the finer, the closer the squares add to $t = 1$.' },
    ],
    controls: [{ id: 'k', label: 'steps, power of 2', min: 1, max: 10, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), N = 1024, B = path(2996, N), sq = Math.max(at(1) * (1 - at(3)), end), par = (1 - at(1)) * (1 - end), sum = at(3) * (1 - end);
      if (par > 0) { const X = (x) => 60 + x * 130, Y = (y) => 220 - y * 70, d = 0.7 * at(0); s.curve((x) => x * x, 0, 1.75, X, Y, 'blue', 1, 3); s.dot(X(1), Y(1), 'yellow', par, 6); s.line([[X(1), Y(1)], [X(1 + d), Y(1)]], 'pink', par, 2.5); s.line([[X(1 + d), Y(1)], [X(1 + d), Y(1 + 2 * d)]], 'green', par, 4); s.line([[X(1 + d), Y(1 + 2 * d)], [X(1 + d), Y((1 + d) ** 2)]], 'red', par, 4); s.line([[X(1), Y(1)], [X(1 + d), Y(1 + 2 * d)]], 'soft', par, 1.5); s.say('dB', X(1 + d / 2), Y(1) + 14, par, 'pink', 14, 'center'); s.say('f′ dB', X(1 + d) + 10, Y(1 + d), par, 'green', 14); s.say('½ f″ (dB)²', X(1 + d) + 10, Y(1 + 2 * d + (d * d) / 2), par, 'red', 14); s.say('f', X(0.25), Y(0.35), par, 'blue', 16); }
      if (sq > 0) { const n = end > 0 ? 2 ** Math.round(knob(end, v.k, 10, 6)) : 64, st = N / n, X = (t) => 40 + t * 330, u = end > 0 ? 1 : at(1); s.axis(40, 384, 80, [], sq); s.line(range(0, n).map((i) => [X(i / n), 80 - B[i * st] * 30]), 'blue', sq, 2); let c = 0; const pts = [[X(0), 240]]; range(1, n).forEach((i) => { const d = B[i * st] - B[(i - 1) * st]; c += d * d; pts.push([X(i / n), 240 - c * 92]); if (n <= 128) s.line([[X((i - 0.5) / n), 80 - B[i * st] * 30], [X((i - 0.5) / n), 80 - B[(i - 1) * st] * 30]], 'pink', sq * 0.6, 2); }); s.axis(40, 384, 240, [[X(0), '0'], [X(1), '1']], sq); s.dash([[X(0), 240], [X(1), 148]], 'soft', sq, 1.5); s.line(pts, 'red', sq, 3, { upto: u }); s.say(`${n} steps: squares add to ${fix(c)}`, 40, 134, sq, 'red', 15, 'left', true); s.say('df = f′ dB + ½ f″ dt', 200, 276, at(2) * (1 - at(3)) * (1 - end), 'yellow', 16, 'center', true); }
      if (sum > 0) { const n = 256, st = N / n, X = (t) => 40 + t * 330, Y = (y) => 170 - y * 60; let m = 0; const A = [[X(0), Y(0)]], C2 = [[X(0), Y(0)]]; for (let i = 0; i < n; i++) { m += 2 * B[i * st] * (B[(i + 1) * st] - B[i * st]); A.push([X((i + 1) / n), Y(m)]); C2.push([X((i + 1) / n), Y(B[(i + 1) * st] ** 2)]); } s.axis(40, 384, Y(0), [], sum); s.line(C2, 'blue', sum, 2.5, { upto: at(3) }); s.line(A, 'pink', sum, 2, { upto: at(3) }); s.line([[X(0), Y(0)], [X(1), Y(1)]], 'green', sum, 2.5, { upto: at(3) }); s.say('B²', 40, 26, sum, 'blue', 16, 'left', true); s.say('= fair game ∫ 2B dB', 66, 26, sum, 'pink', 15); s.say('+ climb t', 220, 26, sum, 'green', 15); s.say('with time: df = f′ dB + (½ f″ + ∂f/∂t) dt', 200, 276, at(4) * sum, 'yellow', 15, 'center'); }
    },
  },
  '29.9': {
    title: 'Letting a computer walk',
    beats: [
      { say: 'Most equations $dX = a(X)\\,dt + b(X)\\,dB$ can’t be solved on paper. But one can walk along them in small steps $h$.' },
      { say: 'Euler and Maruyama: $X_{\\text{new}} = X + a(X)\\,h + b(X)\\sqrt h\\,Z$, with a fresh standard normal $Z$ each time.' },
      { say: 'The noise gets $\\sqrt h$, not $h$: variances add over time, so a step of length $h$ has variance $h$. With $h$ instead, the noise would vanish on a fine grid.' },
      { say: 'Here $dX = -2X\\,dt + dB$ with the same noise, coarse and fine. Twice as many steps halve the path error. If the noise depends on $X$, it shrinks only like $\\sqrt h$: then it takes 4 times as many.' },
      { say: 'If $h$ is too large, the pull overshoots: $X(1 - 2h)$ grows when $h > 1$. So small steps are also a matter of staying stable.' },
      { say: 'Move the step length and compare with the fine path.' },
    ],
    controls: [{ id: 'h', label: 'step $h$', min: 0, max: 5, step: 1, value: 3, format: (k) => ['1/32', '1/16', '1/8', '1/4', '1/2', '1'][k] }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), N = 128 * 4, z = normals(299, N + 1), hs = [1 / 32, 1 / 16, 1 / 8, 1 / 4, 1 / 2, 1], h = end > 0 ? hs[Math.round(knob(end, v.h, 0, 3))] : 0.25, X = (t) => 40 + t * 84, Y = (y) => 128 - y * 46, sim = (h1, nob, big) => { const k = Math.round(h1 * 128), out = [[0, 1.5]]; let x = 1.5; for (let i = 0; i < N; i += k) { let w = 0; for (let j = 0; j < k; j++) w += z[i + j] / Math.sqrt(128); x += -2 * x * h1 * (big || 1) + (nob ? w * Math.sqrt(h1) : w); out.push([(i + k) / 128, x]); } return out; }, pl = (p) => p.map(([t, y]) => [X(t), clamp(Y(y), 6, 250)]);
      const bad = at(4) * (1 - end), o = 1 - bad; s.axis(40, 384, Y(0), [], 1); [1, 2, 3, 4].forEach((t) => { s.dash([[X(t), Y(0)], [X(t), 232]], 'soft', 0.35 * o, 1); s.say(String(t), X(t), 242, o, 'soft', 12, 'center'); }); const wrong = at(2) * (1 - at(3)) * (1 - end); s.line(pl(sim(1 / 128)), 'soft', o * (Math.max(at(3), end) * 0.9 + 0.001), 1.6); s.line(pl(sim(h)), 'blue', o, 2.6, { upto: at(0) }); sim(h).forEach(([t, y], i) => s.dot(X(t), Y(y), 'yellow', o * clamp(at(0) * 18 - i) * (h > 0.1 ? 1 : 0), 3.5)); s.line(pl(sim(1 / 32, true)), 'red', wrong, 2.5); s.say('noise with h: almost none left', 384, 24, wrong, 'red', 14, 'right');
      const f = at(1) * (1 - at(2)) * (1 - end); if (f > 0) { const p = sim(0.25), i = 5, [t, y] = p[i], [t2, y2] = p[i + 1], mid = y - 2 * y * 0.25; s.line([[X(t), Y(y)], [X(t2), Y(mid)]], 'green', f, 4); s.line([[X(t2), Y(mid)], [X(t2), Y(y2)]], 'pink', f, 4); s.say('green: pull a·h', 384, 24, f, 'green', 14, 'right'); s.say('pink: noise b·√h·Z', 384, 46, f, 'pink', 14, 'right'); } s.say(`step h = ${h === 1 ? '1' : `1/${Math.round(1 / h)}`}`, 40, 262, Math.max(at(1), end) * o, 'blue', 15, 'left', true); if (at(3) > 0 || end > 0) { const a = sim(h), c = sim(1 / 128), k = Math.round(h * 128); s.say(`mean error ${fix(total(a.map(([, y], i) => Math.abs(y - c[i * k][1]))) / a.length)}`, 384, 262, Math.max(at(3), end) * o, 'red', 14, 'right'); } if (bad > 0) { const xs = [0.4]; range(1, 6).forEach((i) => xs.push(xs[i - 1] * -1.4)); s.line(xs.map((x, i) => [40 + i * 54, clamp(Y(x), 6, 250)]), 'red', bad, 3, { upto: at(4) }); s.say('h = 1.2: each step × (1 − 2.4) = −1.4', 200, 276, bad, 'red', 15, 'center'); }
    },
  },
  '30.5': {
    title: 'The method of moments',
    beats: [
      { say: 'Waiting times are exponential, with unknown $\\lambda$. You measured five. How to guess $\\lambda$, with as little thought as possible?' },
      { say: 'The model says: mean $= \\frac1\\lambda$. The data say: average $\\bar x = 2$. Put the two equal: $\\frac1\\lambda = 2$, so $\\hat\\lambda = \\frac12$.' },
      { say: 'That’s the method of moments: write the model’s mean with the unknown, set it equal to the average, solve.' },
      { say: 'Two unknowns need two equations: mean and variance. For a gamma law $k\\theta = \\bar x$ and $k\\theta^2 = s^2$, so $\\hat\\theta = \\frac{s^2}{\\bar x}$ and $\\hat k = \\frac{\\bar x^2}{s^2}$.' },
      { say: 'Quick, but not always wise. For numbers uniform on $[0, \\theta]$ it gives $\\hat\\theta = 2\\bar x$. With 1, 1 and 7 that’s 6, though a 7 has been seen.' },
      { say: 'Move the largest value of three. When does $2\\bar x$ contradict the data?' },
    ],
    controls: [{ id: 'm', label: 'largest value', min: 2, max: 9, step: 0.5, value: 7, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), D = [0.4, 0.9, 1.7, 2.6, 4.4], X = (x) => 40 + x * 38, a = (1 - at(3)) * (1 - end), ga = at(3) * (1 - at(4)) * (1 - end), un = Math.max(at(4), end), B = 200;
      if (a > 0) { const l = at(1) > 0 ? mix(1.2, 0.5, at(1)) : 1.2; s.axis(40, 384, B, range(0, 8).map((x) => [X(x), String(x)]), a); s.curve((x) => l * Math.exp(-l * x), 0, 8.8, X, (y) => B - y * 130, 'blue', 1, 3, { o: a }); D.forEach((d, i) => s.dot(X(d), B, 'yellow', a * clamp(at(0) * 6 - i), 6)); s.arrow([X(1 / l), B + 46], [X(1 / l), B + 20], 'blue', a * at(1), 3); s.arrow([X(2), B - 116], [X(2), B - 10], 'yellow', a * at(1), 2); s.say('average 2', X(2) + 8, B - 110, a * at(1), 'yellow', 14); s.say(`model mean ${fix(1 / l, 1)}`, X(1 / l) + 10, B + 42, a * at(1), 'blue', 14); s.say('model mean = average, then solve', 200, 28, a * at(2), 'green', 16, 'center', true); }
      if (ga > 0) { s.axis(40, 384, B, range(0, 8).map((x) => [X(x), String(x)]), ga); const k = 4, t = 0.8, c = 1 / (6 * t ** k); s.curve((x) => c * x ** 3 * Math.exp(-x / t), 0, 8.8, X, (y) => B - y * 380, 'blue', at(3), 3); s.dash([[X(3.2), B], [X(3.2), 70]], 'yellow', ga, 2); s.arrow([X(3.2), 130], [X(4.8), 130], 'pink', ga, 2.5); s.say('mean 3.2', X(3.2) - 8, 60, ga, 'yellow', 14, 'right'); s.say('s² = 2.56', X(4.9), 130, ga, 'pink', 14); s.say('θ = 2.56/3.2 = 0.8', 40, 246, ga, 'pink', 15); s.say('k = 3.2/0.8 = 4', 240, 246, ga, 'yellow', 15); }
      if (un > 0) { const m = end > 0 ? knob(end, v.m, 3, 7) : 7, mean = (2 + m) / 3, e = 2 * mean, bad = e < m - 1e-9; s.axis(40, 384, B, range(0, 9).map((x) => [X(x), String(x)]), un); s.box(X(0), B - 70, X(e) - X(0), 70, bad ? 'red' : 'green', un, 0.25); [1, 1, m].forEach((d, i) => s.dot(X(d), B - (i === 1 ? 14 : 0), 'yellow', un, 7)); s.say(`2 · average = ${fix(e, 1)}`, X(e), B - 84, un, bad ? 'red' : 'green', 15, 'center', true); s.say(bad ? `but ${fix(m, 1)} was seen` : 'all values fit', 200, 252, un, bad ? 'red' : 'green', 15, 'center'); }
    },
  },
  '30.6': {
    title: 'Likelihood at the edge, and in the dark',
    beats: [
      { say: 'Largest likelihood isn’t always “slope zero”. Data uniform on $[0, \\theta]$, the largest is 5. Each value has density $\\frac1\\theta$, so $L = \\theta^{-n}$, but only if $\\theta \\ge 5$.' },
      { say: 'So the peak sits on the edge: $\\hat\\theta = 5$, the largest value. Always a bit short: on average it is $\\frac{n}{n+1}\\theta$.' },
      { say: 'Second case: five lamps, watched for 3 years. Three burn out, two still shine at the end. Drop those two? No: they carry news.' },
      { say: 'A lamp that died at $t$ gives its density $\\lambda e^{-\\lambda t}$. One that still shines gives the chance to last so long, $e^{-\\lambda \\cdot 3}$.' },
      { say: 'Multiplied: $\\lambda^d e^{-\\lambda \\cdot \\text{all time watched}}$. The peak: $\\hat\\lambda = \\frac{\\text{deaths}}{\\text{total time watched}}$.' },
      { say: 'Move the end of the watch. Ignoring the survivors makes the rate look too high.' },
    ],
    controls: [{ id: 'c', label: 'watched, years', min: 1, max: 7, step: 0.5, value: 3, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), un = (1 - at(2)) * (1 - end), la = Math.max(at(2), end), T = [0.7, 1.6, 2.5, 4.2, 6.6];
      if (un > 0) { const X = (x) => 40 + x * 36, B = 220; s.axis(40, 384, B, range(0, 9).map((x) => [X(x), String(x)]), un); s.line([[X(0), B], [X(5), B]], 'red', un, 4); s.dash([[X(5), B], [X(5), 60]], 'soft', un, 1.5); s.curve((x) => (5 / x) ** 4, 5, 9.4, X, (y) => B - y * 150, 'blue', at(0), 3); [1.2, 2.9, 3.6, 5].forEach((d) => s.dot(X(d), B, 'yellow', un, 6)); s.say('impossible', X(2.5), B - 16, un, 'red', 14, 'center'); s.say('likelihood of θ', 384, 100, un * at(0), 'blue', 14, 'right'); s.dot(X(5), B - 150, 'green', un * at(1), 8); s.say('peak on the edge: 5', X(5) - 12, B - 150, un * at(1), 'green', 15, 'right', true); s.say('mean of the largest of 4: 4/5 · θ', 200, 274, un * at(1), 'pink', 14, 'center'); }
      if (la > 0) { const c = end > 0 ? knob(end, v.c, 1, 3) : 3, X = (t) => 50 + t * 46, w = T.map((t) => Math.min(t, c)), d = T.filter((t) => t <= c).length, sum = total(w), k = end > 0 ? 1 : at(2); T.forEach((t, i) => { const y = 34 + i * 26, dead = t <= c; s.line([[X(0), y], [X(0) + (X(w[i]) - X(0)) * k, y]], dead ? 'red' : 'yellow', la, 7); s.dot(X(w[i]), y, dead ? 'red' : 'yellow', la * clamp(k * 3 - 2), 6, !dead); s.say(dead ? 'density' : 'chance to last', 384, y, la * Math.max(at(3), end) * (c > 5 ? 0 : 1), dead ? 'red' : 'yellow', 13, 'right'); }); s.dash([[X(c), 18], [X(c), 156]], 'soft', la, 1.5); s.axis(50, 384, 168, range(0, 7).map((t) => [X(t), String(t)]), la); s.say(`rate ${d} deaths / ${fix(sum, 1)} years = ${fix(d / sum)}`, 40, 220, Math.max(at(4), end), 'green', 16, 'left', true); const dd = T.filter((t) => t <= c); s.say(`without the survivors: ${d} / ${fix(total(dd), 1)} = ${dd.length ? fix(d / total(dd)) : '?'}`, 40, 250, Math.max(at(4), end), 'red', 14); }
    },
  },
  '30.7': {
    title: 'Same peak in new units',
    beats: [
      { say: 'Four waiting times with average 2. The likelihood of the rate $\\lambda$ is highest at $\\hat\\lambda = \\frac12$. What is the best estimate for the mean time $m = \\frac1\\lambda$?' },
      { say: 'Just relabel. Each $\\lambda$ stands for one $m$, and explains the data equally well under either name. So each point keeps its height.' },
      { say: 'The axis is stretched, but the highest point stays the highest: $\\hat m = \\frac{1}{\\hat\\lambda} = 2$. This is invariance: the estimate of $g(\\theta)$ is $g(\\hat\\theta)$.' },
      { say: 'Unbiasedness doesn’t travel like that. $\\bar X$ hits $m$ on average, but $\\frac{1}{\\bar X}$ is on average too large for $\\lambda$: with 4 values by the factor $\\frac43$.' },
      { say: 'And a density’s peak doesn’t either: densities change their height when the axis is stretched. That’s why the peak of a posterior depends on the unit, a likelihood’s doesn’t.' },
      { say: 'Move $\\lambda$ and follow the point in both pictures.' },
    ],
    controls: [{ id: 'l', label: '$\\lambda$', min: 0.2, max: 1.2, step: 0.05, value: 0.5, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), L = (l) => (l * Math.exp(1 - 2 * l) * 2) ** 4, l = end > 0 ? knob(end, v.l, 1.1, 0.5) : 0.5, X = (x) => 30 + x * 125, M = (m) => 220 + m * 32, B = 160, Y = (y) => B - y * 110, r = Math.max(at(1), end);
      s.axis(30, 190, B, [[X(0.5), '0.5'], [X(1), '1']], 1); s.curve(L, 0.01, 1.25, X, Y, 'blue', at(0), 3); s.say('rate λ', 184, B + 32, 1, 'blue', 14, 'right'); s.axis(220, 384, B, [1, 2, 3, 4, 5].map((m) => [M(m), String(m)]), r); s.curve((m) => L(1 / m), 0.75, 5.1, M, Y, 'pink', r, 3); s.say('mean time m = 1/λ', 384, B + 32, r, 'pink', 14, 'right');
      if (at(1) > 0 && !end) [0.25, 0.35, 0.8, 1].forEach((x, i) => { const o = at(1) * (1 - at(2)); s.dot(X(x), Y(L(x)), 'yellow', o, 5); s.dash([[X(x), Y(L(x))], [M(1 / x), Y(L(x))]], 'yellow', o * 0.5, 1); s.dot(M(1 / x), Y(L(x)), 'yellow', o, 5); void i; }); const p = Math.max(at(2), end); s.dot(X(l), Y(L(l)), 'green', p, 7); s.dot(M(1 / l), Y(L(l)), 'green', p * (1 / l <= 5.1 ? 1 : 0), 7); s.dash([[X(l), Y(L(l))], [M(Math.min(5.1, 1 / l)), Y(L(l))]], 'green', p, 1.5); s.say(end > 0 ? `λ = ${fix(l)}, m = ${fix(1 / l)}` : 'peak to peak: ½ and 2', 200, 26, p, 'green', 16, 'center', true); s.say('unbiased for m: average of X̄ = m', 30, 226, at(3) * (1 - end), 'pink', 14); s.say('but average of 1/X̄ = 4/3 · λ', 30, 250, at(3) * (1 - end), 'blue', 14); s.curve((m) => (0.75 * m) ** -6 * Math.exp(6 - 8 / m), 0.75, 5.1, M, Y, 'red', at(4) * (1 - end), 2.5); s.say('red: a density of λ, in the unit m', 30, 278, at(4) * (1 - end), 'red', 14);
    },
  },
  '30.8': {
    title: 'Getting there in the end',
    beats: [
      { say: 'An estimator is consistent if with growing data it ends up at the truth: $P(|\\hat\\theta_n - \\theta| > \\varepsilon) \\to 0$ for each $\\varepsilon$.' },
      { say: 'A handy test: mean squared error is bias² plus variance. If both go to 0, then by Chebyshev the estimator is consistent.' },
      { say: 'So a biased one may pass: the largest of $n$ uniform numbers is always below $\\theta$, but the gap $\\frac{\\theta}{n+1}$ closes.' },
      { say: 'And an unbiased one may fail: “take only the first value”. Right on average, but it learns nothing from the rest.' },
      { say: 'The maximum likelihood estimate is consistent under mild conditions: the average log-likelihood approaches a curve whose peak is at the truth, and the peaks follow.' },
      { say: 'Move $n$. Watch the three clouds of estimates for $\\theta = 1$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 60, step: 1, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.max(1, Math.round(knob(end, v.n, 60, 10))) : at(4) > 0 ? 10 : Math.round(mix(2, 40, at(0) < 1 ? at(0) : at(2) > 0 && at(3) === 0 ? at(2) : 1)), E = ESTS(n), X = (x) => 60 + x * 150, lk = at(4) * (1 - end), o = 1 - lk;
      if (o > 0) { s.dash([[X(1), 20], [X(1), 250]], 'soft', o, 1.5); s.say('truth', X(1), 264, o, 'soft', 13, 'center'); s.box(X(0.85), 20, 45, 230, 'green', o * (at(1) === 0 || end > 0 ? 1 : 0.6), 0.08, 1); [[0, 'twice the average', 'blue', 0], [1, 'the largest', 'yellow', 2], [2, 'twice the first', 'red', 3]].forEach(([k, t, c, b]) => { const q = o * Math.max(k ? at(b) : 1, end), y = 50 + k * 72; s.say(t, 20, y - 20, q, c, 14); E[k].forEach((e, i) => s.dot(X(Math.min(2.15, e)), y + (i % 5) * 7, c, q * 0.8, 2.6)); const inn = E[k].filter((e) => Math.abs(e - 1) <= 0.15).length; s.say(`${Math.round((100 * inn) / E[k].length)}% near`, 390, y - 20, q, c, 13, 'right'); }); s.say(`n = ${n}`, 20, 284, o, 'ink', 16, 'left', true); s.say('error² = bias² + variance', 390, 284, o * at(1) * (1 - end), 'pink', 14, 'right'); }
      if (lk > 0) { const Xl = (x) => 50 + x * 110, Y = (y) => 90 - y * 55, tr = 1, f = (l, xb) => Math.log(l) - l * xb; s.axis(50, 384, 250, [[Xl(1), 'truth 1'], [Xl(2), '2']], lk); s.curve((l) => f(l, 1 / tr), 0.12, 2.9, Xl, Y, 'green', lk, 4); [0.7, 1.35, 0.88, 1.1].forEach((xb) => { s.curve((l) => f(l, xb), 0.12, 2.9, Xl, Y, 'blue', lk * 0.55, 1.5); s.dot(Xl(1 / xb), Y(f(1 / xb, xb)), 'yellow', lk, 5); }); s.say('green: the limit. Blue: from data', 384, 30, lk, 'ink', 14, 'right'); s.dot(Xl(1), Y(f(1, 1)), 'green', lk, 7); }
    },
  },
  '30.9': {
    title: 'Stein: three guesses are better together',
    beats: [
      { say: 'Several unknown means $\\theta_1, \\dots, \\theta_d$, with nothing to do with one another. For each you have one measurement $X_i$: $\\theta_i$ plus noise of variance 1. The best guess is surely $X_i$ itself?' },
      { say: 'Look at the whole arrow $X$. Noise makes it too long: on average $|X|^2$ is $|\\theta|^2 + d$. In many dimensions almost all noise points sideways, and so outwards.' },
      { say: 'So pull it back towards 0: James and Stein take $\\left(1 - \\frac{d - 2}{|X|^2}\\right)X$.' },
      { say: 'For $d \\ge 3$ the total mean squared error is below $d$, wherever $\\theta$ lies. The plain guess can always be beaten. For $d = 1$ or 2 it can’t.' },
      { say: 'It’s a gain for the sum of the errors. A single one of the means may well be guessed worse. And far from 0 the gain is small.' },
      { say: 'Move the number of means and the length of $\\theta$.' },
    ],
    controls: [{ id: 'd', label: 'means $d$', min: 1, max: 12, step: 1, value: 6 }, { id: 'r', label: 'length of $\\theta$', min: 0, max: 8, step: 0.5, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), risk = (d, r) => { const l = (r * r) / 2; if (d < 3) return d; let e = 0; for (let k = 0; k < 120; k++) e += pois(l, k) / (d + 2 * k - 2); return d - (d - 2) ** 2 * e; }, ar = 1 - Math.max(at(3), end), O = [70, 230];
      if (ar > 0) { const T = [200, 130], z = normals(309, 80); s.arrow(O, T, 'green', 1, 3); s.say('θ', T[0] - 14, T[1] - 10, ar, 'green', 16); range(0, 23).forEach((i) => { const a = Math.atan2(T[1] - O[1], T[0] - O[0]) + Math.PI / 2, sd = z[i] > 0 ? 1 : -1, L = 62 + z[i + 30] * 9, al = z[i + 50] * 12, px = T[0] + Math.cos(a) * L * sd * 0.85 + Math.cos(a - Math.PI / 2) * al, py = T[1] + Math.sin(a) * L * sd * 0.85 + Math.sin(a - Math.PI / 2) * al, k = 1 - 0.24 * at(2); s.dot(mix(O[0], px, k), mix(O[1], py, k), at(2) > 0 ? 'yellow' : 'blue', ar * clamp(at(0) * 26 - i), 4); }); const rr = Math.hypot(T[0] - O[0], T[1] - O[1]); g.line(range(0, 30).map((i) => { const a = -1.5 + (i / 30) * 1.5; return [O[0] + rr * Math.cos(a), O[1] + rr * Math.sin(a)]; }), { c: 'soft', w: 1.5, dash: true, o: ar * at(1) }); s.dot(...O, 'ink', ar, 5); s.say('0', O[0] - 14, O[1] + 4, ar, 'ink', 14); s.say('noise goes sideways: too long', 384, 26, ar * at(1) * (1 - at(2)), 'blue', 14, 'right'); s.say('pulled back', 384, 26, ar * at(2), 'yellow', 15, 'right', true); }
      const o = Math.max(at(3), end); if (o > 0) { const d = end > 0 ? Math.round(v.d) : 6, r0 = end > 0 ? knob(end, v.r, 8, 2) : mix(2, 7, at(4)), X = (r) => 50 + r * 40, Y = (e) => 230 - e * 15; s.axis(50, 384, 230, [0, 2, 4, 6, 8].map((r) => [X(r), String(r)]), o); s.up(50, 230, 40, [[Y(0), '0'], [Y(d), String(d)]], o); s.line([[X(0), Y(d)], [X(8), Y(d)]], 'blue', o, 3); s.line(range(0, 32).map((i) => [X(i / 4), Y(risk(d, i / 4))]), 'yellow', o, 3, { upto: end > 0 ? 1 : at(3) }); s.dot(X(r0), Y(risk(d, r0)), 'green', o, 7); s.say('plain guess', 384, Y(d) - 14, o, 'blue', 14, 'right'); s.say('length of θ', 384, 262, o, 'soft', 13, 'right'); s.say(d < 3 ? 'no gain for d = 1 or 2' : `total error ${fix(risk(d, r0), 1)} instead of ${d}`, 50, 284, o, 'yellow', 15, 'left', true); }
    },
  },
  '30.10': {
    title: 'A floor under every estimate',
    beats: [
      { say: 'Toss a coin $n$ times, $p = 0.4$. Each sample gives a log-likelihood curve. Look at its slope at the true $p$: that’s the score.' },
      { say: 'One sample slopes up there, the next down. On average the slope at the truth is 0: the data don’t pull either way.' },
      { say: 'How much does it scatter? Its variance is the Fisher information. Per toss it is $I = \\frac{1}{p(1 - p)}$, and $n$ tosses give $nI$.' },
      { say: 'Any unbiased estimate $T$ has covariance exactly 1 with the score. A covariance can’t exceed the product of the spreads: $1 \\le \\mathrm{Var}(T) \\cdot nI$.' },
      { say: 'So $\\mathrm{Var}(T) \\ge \\frac{1}{nI}$: the Cramér–Rao bound. For the coin it’s $\\frac{p(1-p)}{n}$, and the observed share has just that variance. Nothing unbiased is better.' },
      { say: 'Move $p$ and $n$. The floor and the variance of the share.' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0.05, max: 0.95, step: 0.05, value: 0.4 }, { id: 'n', label: '$n$', min: 5, max: 100, step: 5, value: 20 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = 20, p0 = 0.4, X = (p) => 40 + p * 330, cur = (1 - at(3)) * (1 - end), K = [5, 7, 8, 9, 11], f = (k, p) => k * Math.log(p) + (n - k) * Math.log(1 - p), Y = (k, p) => 90 - (f(k, p) - f(k, p0)) * 16;
      if (cur > 0) { s.axis(40, 384, 210, [[X(0), '0'], [X(0.4), 'p = 0.4'], [X(1), '1']], cur); s.dash([[X(p0), 210], [X(p0), 30]], 'soft', cur, 1.5); K.forEach((k, i) => { const sl = (k / p0 - (n - k) / (1 - p0)), o = cur * clamp(at(0) * 6 - i); s.curve((p) => f(k, p) - f(k, p0), 0.12, 0.75, X, (y) => 90 - y * 16, sl > 0.1 ? 'green' : sl < -0.1 ? 'pink' : 'blue', o, 1.8); const w = 0.09; s.line([[X(p0 - w), Y(k, p0) + sl * w * 16], [X(p0 + w), Y(k, p0) - sl * w * 16]], 'yellow', o, 1.8); }); s.say('mean slope 0', 384, 30, cur * at(1), 'yellow', 16, 'right', true); s.say(`variance of the slope: ${n} / (0.4 · 0.6) = ${fix(n / 0.24, 1)}`, 40, 262, cur * at(2), 'green', 15); }
      const c = at(3) * (1 - at(4)) * (1 - end); if (c > 0) { const O = [120, 200]; range(0, 20).forEach((k) => { const w = Math.exp(lgam(21) - lgam(k + 1) - lgam(21 - k) + k * Math.log(0.4) + (20 - k) * Math.log(0.6)), sc = k / 0.4 - (20 - k) / 0.6, x = 200 + sc * 5, y = 150 - (k / 20 - 0.4) * 300; if (w > 0.003) s.dot(x, y, 'blue', c * at(3), 3 + 26 * w); }); s.line([[60, 150], [350, 150]], 'soft', c, 1); s.line([[200, 40], [200, 260]], 'soft', c, 1); s.say('score', 350, 164, c, 'yellow', 14, 'right'); s.say('estimate', 208, 44, c, 'blue', 14); s.say('covariance 1', 60, 40, c, 'green', 17, 'left', true); void O; }
      const b = Math.max(at(4), end); if (b > 0) { const p = end > 0 ? v.p : 0.4, m = end > 0 ? Math.round(knob(end, v.n, 100, 20) / 5) * 5 : 20, V = (q) => 220 - q * 4000, top = 0.055, fl = (p * (1 - p)) / m; s.axis(40, 384, 220, [[X(0), '0'], [X(0.5), '0.5'], [X(1), '1']], b); s.curve((q) => (q * (1 - q)) / m, 0, 1, X, V, 'red', b, 3); if (fl < top) { s.dot(X(p), V(fl), 'yellow', b, 7); } s.say('p', 384, 250, b, 'soft', 14, 'right'); s.say(`n = ${m}, information ${fix(m / (p * (1 - p)), 0)}`, 40, 26, b, 'green', 15); s.say(`floor ${fix(fl, 4)}: the share reaches it`, 40, 278, b, 'yellow', 15, 'left', true); }
    },
  },
  '31.5': {
    title: 'Two ways to cut out 90%',
    beats: [
      { say: 'A posterior for a share, after 1 success in 10 tries with a flat prior. Give a range that holds 90% of the belief. Which one? There are many.' },
      { say: 'Equal tails: leave 5% on each side. Easy to compute, with two quantiles.' },
      { say: 'But look: at the left end the density is higher than at the right one. You leave out likelier values and keep less likely ones.' },
      { say: 'Highest density: lower a level line until the part above holds 90%. Every value inside is likelier than any outside, and no range of 90% is shorter.' },
      { say: 'For a symmetric peak both agree. With two peaks the second may fall into two pieces. And in new units, say odds, equal tails move along, the highest density range doesn’t.' },
      { say: 'Move the successes among 10 tries.' },
    ],
    controls: [{ id: 'k', label: 'successes of 10', min: 0, max: 10, step: 1, value: 1 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? Math.round(knob(end, v.k, 9, 1)) : 1, { d, F } = beta(k + 1, 11 - k), X = (x) => 40 + x * 340, pk = Math.max(...d), Y = (y) => 170 - (y / pk) * 130, q = (t) => (F.findIndex((x) => x >= t) + 0.5) / 400, et = [q(0.05), q(0.95)], ord = d.map((y, i) => [y, i]).sort((a, b) => b[0] - a[0]); let m = 0, i = 0; while (m < 0.9) m += ord[i++][0] / 400; const lev = ord[i - 1][0], inn = ord.slice(0, i).map((x) => x[1]), hd = [Math.min(...inn) / 400, (Math.max(...inn) + 1) / 400], f = (x) => { const p = clamp(x * 400 - 0.5, 0, 399), j = Math.min(398, Math.floor(p)); return mix(d[j], d[j + 1], p - j); }, e = Math.max(at(1), end), h = Math.max(at(3), end);
      s.axis(40, 384, 170, [0, 0.2, 0.4, 0.6, 0.8, 1].map((x) => [X(x), String(x)])); s.under(f, 0.001, 0.999, X, Y, 170, 'blue', 1, 0.2); s.line(range(0, 100).map((j) => [X(j / 100), Y(f(j / 100))]), 'blue', 1, 3, { upto: at(0) }); const te = e * (h > 0 && !end ? 1 - h : 1); s.under(f, 0.001, et[0], X, Y, 170, 'red', te, 0.7); s.under(f, et[1], 0.999, X, Y, 170, 'red', te, 0.7); et.forEach((x) => s.dot(X(x), Y(f(x)), 'yellow', at(2) * (1 - h), 6)); const lv = end > 0 ? 1 : at(3); s.dash([[40, mix(40, Y(lev), lv)], [380, mix(40, Y(lev), lv)]], 'green', h, 1.5);
      s.line([[X(et[0]), 206], [X(et[1]), 206]], 'red', e, 6); s.say(`equal tails ${fix(et[0])} to ${fix(et[1])}, length ${fix(et[1] - et[0])}`, 384, 224, e, 'red', 13, 'right'); s.line([[X(hd[0]), 246], [X(hd[1]), 246]], 'green', h, 6); s.say(`highest ${fix(hd[0])} to ${fix(hd[1])}, length ${fix(hd[1] - hd[0])}`, 384, 264, h, 'green', 13, 'right'); if (at(4) > 0 && !end) { s.curve((x) => bell((x - 0.62) / 0.03) + bell((x - 0.86) / 0.035), 0.5, 0.99, X, (y) => 120 - y * 130, 'pink', at(4), 2); s.line([[X(0.5), 122], [X(0.99), 122]], 'soft', at(4), 1); s.line([[X(0.565), 126], [X(0.675), 126]], 'green', at(4), 4); s.line([[X(0.795), 126], [X(0.925), 126]], 'green', at(4), 4); }
    },
  },
  '31.6': {
    title: 'Does it matter when you stopped?',
    beats: [
      { say: 'Two people report 9 heads and 3 tails. Anna had planned 12 tosses. Ben tossed until the third tail came. Is that different evidence?' },
      { say: 'Anna’s chance of this result: $\\binom{12}{3}p^9(1-p)^3$. Ben’s: $\\binom{11}{2}p^9(1-p)^3$. As functions of $p$ they differ only by a constant.' },
      { say: 'So with the same prior both have the same posterior. For Bayes only what happened counts: that’s the likelihood principle.' },
      { say: 'A p-value counts what else could have happened. And for that the plan matters: “9 heads or more” is 0.073 for Anna, 0.033 for Ben. One is “significant”, the other is not.' },
      { say: 'It’s no quibble. If you test again after each new batch and stop as soon as it says 5%, a fair coin gets convicted far more often than in 5% of cases.' },
      { say: 'Move the number of looks. How often is a true null hypothesis rejected at some look?' },
    ],
    controls: [{ id: 'k', label: 'looks', min: 1, max: 20, step: 1, value: 5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), look = Math.max(at(4), end), o = 1 - look, S = 'HHTHHHHTHHHT';
      if (o > 0) { [['Anna: 12 tosses', 30, 'blue'], ['Ben: until the third tail', 86, 'pink']].forEach(([t, y, c]) => { s.say(t, 30, y, o, c, 14); [...S].forEach((ch, i) => { s.circle(42 + i * 28, y + 25, 11, ch === 'H' ? 'yellow' : c, o * clamp(at(0) * 13 - i), 0.35); s.say(ch, 42 + i * 28, y + 25, o * clamp(at(0) * 13 - i), 'ink', 12, 'center'); }); }); const l = at(1) * (1 - at(3)) * o, X = (p) => 40 + p * 320, L = (p) => p ** 9 * (1 - p) ** 3 / (0.75 ** 9 * 0.25 ** 3); s.axis(40, 370, 260, [[X(0), '0'], [X(0.75), '¾'], [X(1), '1']], l); s.curve((p) => L(p) * (1 - 0.0 * at(2)), 0, 1, X, (y) => 260 - y * 104, 'blue', l, 3); s.curve((p) => L(p) * mix(0.25, 1, at(2)), 0, 1, X, (y) => 260 - y * 104, 'pink', l, 3, { dash: at(2) > 0 }); s.say(at(2) > 0.5 ? 'the same posterior' : '220 : 55, a constant 4', 50, 164, l, 'ink', 14); const q = at(3) * o; s.say('9 heads or more in 12 tosses', 30, 170, q, 'blue', 14); s.bar(30, 200, 0.073 * 3800, 18, 'blue', q); s.say('0.073', 40 + 0.073 * 3800, 191, q, 'blue', 15, 'left', true); s.say('9 heads or more before the third tail', 30, 226, q, 'pink', 14); s.bar(30, 256, 0.0327 * 3800, 18, 'pink', q); s.say('0.033', 40 + 0.0327 * 3800, 247, q, 'pink', 15, 'left', true); s.dash([[220, 178], [220, 206]], 'red', q, 2); s.dash([[220, 236], [220, 262]], 'red', q, 2); s.say('5%', 220, 274, q, 'red', 13, 'center'); }
      if (look > 0) { const k = end > 0 ? Math.round(v.k) : 5, P = PEEK(), X = (i) => 40 + i * 16.5, Y = (p) => 230 - p * 560, u = end > 0 ? 1 : at(4); s.axis(40, 384, 230, [1, 5, 10, 15, 20].map((i) => [X(i), String(i)]), look); s.dash([[40, Y(0.05)], [380, Y(0.05)]], 'red', look, 1.5); s.say('5%', 34, Y(0.05), look, 'red', 13, 'right'); P.forEach((p, i) => { s.bar(X(i + 1) - 6, 230, 12, p * 560, i + 1 <= k ? 'yellow' : 'soft', look * clamp(u * 22 - i), i + 1 <= k ? 0.8 : 0.25); }); s.dot(X(k), Y(P[k - 1]) - 6, 'green', look * end, 6); s.say(`${k} looks: ${Math.round(100 * P[k - 1])}% false alarms`, 40, 26, look, 'yellow', 17, 'left', true); s.say('looks, each after 20 more values', 384, 266, look, 'soft', 13, 'right'); }
    },
  },
  '31.7': {
    title: 'Predicting the next count',
    beats: [
      { say: 'Your posterior for a call centre’s rate $\\lambda$ is spread around 4 a day. How many calls tomorrow?' },
      { say: 'If $\\lambda$ were known to be 4, the count would be Poisson: variance 4.' },
      { say: 'But $\\lambda$ may be 2 or 6. Each possible rate has its own Poisson law. Average them, weighted with your belief: the predictive law.' },
      { say: 'Same mean, but wider. Two sources of variance add up: $E[\\lambda] + \\mathrm{Var}(\\lambda)$, the noise of the day and your ignorance of $\\lambda$.' },
      { say: 'With a gamma belief of $a$ calls in $b$ days the variance is $\\frac ab + \\frac{a}{b^2}$. More days shrink only the second part. The first never goes away.' },
      { say: 'Move the days you have watched, at 4 calls a day.' },
    ],
    controls: [{ id: 'b', label: 'days watched', min: 1, max: 20, step: 1, value: 2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), b = end > 0 ? Math.round(knob(end, v.b, 20, 2)) : 2, a = 4 * b, X = (k) => 40 + k * 26, gam = (l) => (l <= 0 ? 0 : Math.exp(a * Math.log(b) + (a - 1) * Math.log(l) - b * l - lgam(a))), B2 = 250, nb = (k) => Math.exp(lgam(a + k) - lgam(a) - lgam(k + 1) + a * Math.log(b / (b + 1)) - k * Math.log(b + 1)), pl = Math.max(at(1), end), pr = Math.max(at(2), end);
      s.axis(40, 384, 94, [0, 2, 4, 6, 8, 10, 12].map((k) => [X(k), String(k)])); s.under(gam, 0.01, 13, X, (y) => 94 - y * 150 * Math.min(1, 1.2 / Math.sqrt(b / 2 + 0.6)), 94, 'green', at(0), 0.4); s.say('belief about λ', 384, 24, at(0), 'green', 14, 'right'); s.axis(40, 384, B2, [0, 2, 4, 6, 8, 10, 12].map((k) => [X(k), String(k)]), pl); range(0, 13).forEach((k) => { s.bar(X(k) - 9, B2, 18, nb(k) * 430 * (end > 0 ? 1 : at(2)), 'yellow', pr); s.box(X(k) - 9, B2 - pois(4, k) * 430, 18, pois(4, k) * 430, 'blue', pl, pr > 0 ? 0 : 0.5, 1.5); }); s.say('blue: λ = 4 for sure', 384, 134, pl, 'blue', 14, 'right'); s.say('yellow: averaged over the belief', 384, 154, pr, 'yellow', 14, 'right'); if (at(2) > 0 && at(3) === 0) [2, 4, 6].forEach((l, i) => s.arrow([X(l), 116], [X(l), 152], ['pink', 'green', 'pink'][i], at(2), 2)); s.say(`variance 4 + ${fix(4 / b, 1)} = ${fix(4 + 4 / b, 1)}`, 40, 284, Math.max(at(3), end), 'yellow', 16, 'left', true); s.say(`${b} day${b > 1 ? 's' : ''}, ${a} calls`, 384, 284, Math.max(at(4), end), 'ink', 14, 'right');
    },
  },
};

/** Mean time of 1500 fair walks until -a or b. */
const MEAN = memo((a, b) => { const u = pool(2860); let k = 0, t = 0; for (let r = 0; r < 1500; r++) { let p = 0; while (p < b && p > -a) { p += u[k] < 0.5 ? 1 : -1; k = k === 19999 ? 0 : k + 1; t++; } } return t / 1500; });
/** Chance that a coin walk of n steps ever gets to the square root of n, by the mirror: P(S >= r) + P(S > r). */
const HIGH = memo((n) => { const w = Array(n + 1).fill(0), h = Math.floor(n / 2), r = Math.ceil(Math.sqrt(n) - 1e-9); w[h] = 1; for (let k = h; k < n; k++) w[k + 1] = (w[k] * (n - k)) / (k + 1); for (let k = h; k > 0; k--) w[k - 1] = (w[k] * k) / (n - k + 1); const t = total(w); return total(w.map((x, k) => (2 * k - n >= r ? x : 0) + (2 * k - n > r ? x : 0))) / t; });
/** 60 samples of n uniform numbers on [0, 1]: twice the average, the largest, twice the first. */
const ESTS = memo((n) => { const u = pool(308, 3700), A = [], M = [], F = []; for (let j = 0; j < 60; j++) { let t = 0, m = 0; for (let i = 0; i < n; i++) { const x = u[j * 60 + i]; t += x; m = Math.max(m, x); } A.push((2 * t) / n); M.push(m); F.push(2 * u[j * 60]); } return [A, M, F]; }, 80);
/** Share of 3000 runs without any effect that were rejected at one of the first k looks. */
const PEEK = memo(() => { const z = normals(316, 60000), c = Array(20).fill(0); for (let r = 0; r < 3000; r++) { let t = 0; for (let i = 0; i < 20; i++) { t += z[r * 20 + i]; if (Math.abs(t) > 1.96 * Math.sqrt(i + 1)) { for (let j = i; j < 20; j++) c[j]++; break; } } } return c.map((x) => x / 3000); });
