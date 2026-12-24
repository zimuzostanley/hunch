// Chapters 14 to 32: lessons for the harder problems, each on an idea that no other lesson shows.
import { C, Phi, bell, clamp, fix, knob, memo, mix, normals, pct, pool, range, stage, total } from './draw.js';

// 26.6: one long even game, and the chance of each place for the last tie.
const U = memo((n) => { const u = [1]; for (let i = 1; i <= n; i++) u.push((u[i - 1] * (2 * i - 1)) / (2 * i)); return u; });
const GAME = memo((seed, n) => { const w = pool(seed, n), at = [0]; for (let i = 0; i < n; i++) at.push(at[i] + (w[i] < 0.5 ? 1 : -1)); return { at, last: at.lastIndexOf(0) }; });
// 29.10: a few drifting paths until they meet a wall.
const PATHS = memo((m) => range(1, 9).map((k) => { const z = normals(290 + k, 1600), p = [[0, 4]]; for (let i = 0; i < 1600; i++) { const [t, x] = p.at(-1), y = x + m * 0.025 + 2 * Math.sqrt(0.025) * z[i]; p.push([t + 0.025, clamp(y, 0, 10)]); if (y <= 0 || y >= 10) break; } return p; }));
const climb = (m) => { if (Math.abs(m) < 1e-9) return [0.4, 6]; const c = m / 2, P = (1 - Math.exp(-c * 4)) / (1 - Math.exp(-c * 10)); return [P, (10 * P - 4) / m]; };
// 30.11: eight measurements and the likelihood of two bells with equal weights.
const DATA = [2, 2.6, 3.1, 3.4, 6.2, 6.9, 7.3, 8], two = (x, a, s, b, t) => 0.5 * bell(x, a, s) + 0.5 * bell(x, b, t), logL = (...p) => total(DATA.map((x) => Math.log(two(x, ...p)))), GOOD = logL(2.775, 0.53, 7.1, 0.66);
// 30.12: results for many coins, and the running estimate of the error.
const COINS = memo((k) => { const z = normals(3826 + k, 400 * k); let s = 0; return range(0, 399).map((i) => { const e = z.slice(i * k, i * k + k), m = total(e) / k; s += 4 * total(e.map((x) => (x - m) ** 2)); return s / (k * (i + 1)); }); });

export default {
  '14.9': {
    title: 'When the total is known',
    beats: [
      { say: 'A crate weighs about 60 grams, its lid about 40. Both vary: the crate with variance 9, the lid with variance 3. Each point is one pair.' },
      { say: 'You weigh them together: 108. Now only one line is left, all the pairs with this total.' },
      { say: 'That is 8 more than expected. More of it is due to the one that varies more. The surprise is shared like the variances: $\\frac{9}{12} \\cdot 8 = 6$ for the crate, and 2 for the lid.' },
      { say: 'The crate is still uncertain, but less so. Its variance falls to $9 - \\frac{9^2}{12} = 2.25$, whatever the total was.' },
      { say: 'And on the line, more in one means less in the other. Two independent weights have become dependent, with covariance $-\\frac{9 \\cdot 3}{12} = -2.25$.' },
      { say: 'Move the variance of the crate and the total.' },
    ],
    controls: [{ id: 'v', label: 'variance of the crate', min: 1, max: 15, step: 1, value: 9 }, { id: 't', label: 'total', min: 92, max: 108, step: 1, value: 108 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), V = end > 0 ? knob(end, v.v, 1, 9) : 9, tot = end > 0 ? v.t : 108, k = 8, X = (x) => 200 + (x - 60) * k, Y = (y) => 104 - (y - 40) * k, z = normals(149, 440), d = tot - 100, m = 60 + (V * d) / (V + 3), sd = Math.sqrt((V * 3) / (V + 3)), B = 262, on = Math.max(at(1), end), q = Math.max(at(2), end), w = Math.max(at(3), end);
      s.axis(40, 380, B, [[X(45), '45'], [X(60), '60'], [X(75), '75']]); s.up(40, 184, 24, [[Y(32), '32'], [Y(40), '40'], [Y(48), '48']]);
      range(0, 219).forEach((i) => { if (i < 220 * at(0)) { const x = X(60 + Math.sqrt(V) * z[2 * i]), y = Y(40 + Math.sqrt(3) * z[2 * i + 1]); if (x > 44 && x < 380 && y > 20 && y < 186) s.dot(x, y, 'blue', on > 0 ? 0.35 : 0.7, 2.5); } });
      s.say('lid', 50, 22, 1, 'soft', 13); s.say('crate', 380, 288, 1, 'soft', 13, 'right');
      const a = Math.max(45, tot - 48.5), b = Math.min(77, tot - 31); s.line([[X(a), Y(tot - a)], [X(b), Y(tot - b)]], 'yellow', on, 2); s.say(`total ${tot}`, X(a) + 10, Y(tot - a) + 1, on, 'yellow', 13);
      s.line([[X(m - 2 * sd), Y(tot - m + 2 * sd)], [X(m + 2 * sd), Y(tot - m - 2 * sd)]], 'green', w, 5); s.dot(X(60), Y(40), 'ink', at(0), 4); s.dot(X(m), Y(tot - m), 'green', q, 6); s.dash([[X(m), Y(tot - m)], [X(m), B]], 'green', q, 1.5);
      s.curve((x) => bell(x, 60, Math.sqrt(V)), 42, 78, X, (y) => B - y * 95, 'blue', at(0), 2.5); s.curve((x) => bell(x, m, sd), Math.max(42, m - 4 * sd), Math.min(78, m + 4 * sd), X, (y) => B - y * 95, 'green', w, 3);
      const [tx, al] = m >= 60 ? [50, 'left'] : [384, 'right']; s.say(`crate ${fix(m, 1)}, lid ${fix(tot - m, 1)}`, tx, 200, q, 'green', 15, al, true); s.say(`variance ${fix(sd * sd)}`, tx, 221, w, 'green', 14, al); s.say(`covariance ${fix(-(V * 3) / (V + 3))}`, tx, 242, Math.max(at(4), end), 'pink', 14, al);
    },
  },
  '15.8': {
    title: 'Two patterns in a race',
    beats: [
      { say: 'Toss a fair coin until HHT or THH has come up. In any three tosses both are equally likely. So is the race even?' },
      { say: 'Only the end of the row matters: nothing useful, H, HH, T or TH. Each toss moves you along an arrow.' },
      { say: 'From HH the first pattern is sure to win: more heads change nothing, and the first tail ends the race. To get there you need heads twice at the start: chance $\\frac14$.' },
      { say: 'If a tail comes earlier, HHT is lost. Two heads in a row now always follow a tail, and that is THH.' },
      { say: 'So THH wins with probability $\\frac34$. In general: one unknown for each end, one equation for each toss, and solve from the longest ends back.' },
      { say: 'Move the chance of heads.' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.1, max: 0.9, step: 0.05, value: 0.5, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = end > 0 ? knob(end, v.p, 0.9, 0.5) : 0.5, one = Math.max(at(1), end), top = Math.max(at(2), end), low = Math.max(at(3), end), N = { '–': [46, 130], H: [130, 62], HH: [222, 62], HHT: [330, 62], T: [130, 198], TH: [222, 198], THH: [330, 198] }, r = 20;
      const go = (a, b, t, o, c, dy = 0) => { const [x, y] = N[a], [u, w] = N[b], l = Math.hypot(u - x, w - y), e = [(u - x) / l, (w - y) / l]; s.arrow([x + e[0] * r, y + e[1] * r + dy], [u - e[0] * (r + (b.length === 3 ? 8 : 2)), w - e[1] * r + dy], c, o, 2); s.say(t, (x + u) / 2 + (x === u ? 12 : 0), (y + w) / 2 + dy + (x === u ? 0 : dy > 0 ? 12 : -11), o, c, 13, 'center'); };
      go('–', 'H', 'H', one, 'soft'); go('–', 'T', 'T', one, 'soft'); go('H', 'HH', 'H', one, 'soft'); go('H', 'T', 'T', one, 'soft'); go('HH', 'HHT', 'T', one, 'blue'); go('T', 'TH', 'H', one, 'soft', -6); go('TH', 'T', 'T', one, 'soft', 8); go('TH', 'THH', 'H', one, 'pink');
      [['HH', 'H', 62, -1], ['T', 'T', 198, 1]].forEach(([n, t, y, d]) => { s.line(range(0, 20).map((i) => { const a = Math.PI * (0.15 + (0.7 * i) / 20); return [N[n][0] + 14 * Math.cos(a), y + d * (6 + 28 * Math.sin(a))]; }), 'soft', one, 2); s.say(t, N[n][0] + 24, y + d * 34, one, 'soft', 13); });
      Object.entries(N).forEach(([n, [x, y]]) => { const last = n.length === 3, o = last ? 1 : one, c = 'HH HHT'.split(' ').includes(n) && top > 0 ? 'blue' : ['T', 'TH', 'THH'].includes(n) && low > 0 ? 'pink' : 'soft'; if (last) s.box(x - 26, y - 17, 52, 34, n === 'HHT' ? 'blue' : 'pink', 1, 0.25); else s.circle(x, y, r, c, o, 0.18); s.say(n, x, y, o, 'ink', last ? 15 : 14, 'center', true); });
      s.say(`p² = ${fix(p * p)}`, 176, 100, top, 'blue', 14, 'center'); s.say(`HHT first: ${pct(p * p, 0)}`, 384, 104, top, 'blue', 15, 'right', true); s.say(`THH first: ${pct(1 - p * p, 0)}`, 384, 236, low, 'pink', 15, 'right', true);
      s.bar(40, 288, 340 * p * p, 18, 'blue', top); s.bar(40 + 340 * p * p, 288, 340 * (1 - p * p) * Math.max(at(4), end), 18, 'pink', low);
      [...'HTTHTHH'].forEach((t, i) => { const o = clamp(at(0) * 9 - i) * (1 - top); s.say(t, 60 + i * 30, 262, o, i > 3 ? 'pink' : 'ink', 20, 'center', true); }); s.say('THH is first here', 384, 262, clamp(at(0) * 9 - 7.5) * (1 - top), 'pink', 14, 'right');
    },
  },
  '16.10': {
    title: 'The last one to finish',
    beats: [
      { say: 'Eight downloads start together. Each needs an exponential time with mean 10 minutes. When is the last one done?' },
      { say: 'While 8 are running, the next one ends after $\\frac{10}{8}$ minutes on average. Then $\\frac{10}{7}$, then $\\frac{10}{6}$. No download remembers how long it has been running.' },
      { say: 'The very last one runs alone for 10 minutes on average. Together: $10\\left(1 + \\frac12 + \\cdots + \\frac18\\right) = 27.2$.' },
      { say: 'The gaps are independent, so their variances add as well: $100\\left(1 + \\frac14 + \\cdots + \\frac{1}{64}\\right) = 153$. Most of it comes from the last few gaps.' },
      { say: 'With more downloads the mean grows like $10\\ln n + 5.8$, but the spread hardly grows. In the limit $P(M_n \\le 10\\ln n + x) = e^{-e^{-x/10}}$: one shape that only slides.' },
      { say: 'Move the number of downloads.' },
    ],
    controls: [{ id: 'n', label: 'downloads', min: 2, max: 60, step: 1, value: 8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = Math.round(end > 0 ? knob(end, v.n, 60, 8) : at(4) > 0 ? mix(8, 60, at(4)) : 8), X = (t) => 36 + t * 4.4, gap = range(1, n).map((j) => 10 / (n - j + 1)), h = Math.min(18, 150 / n), done = []; let t = 0; for (const x of gap) { t += x; done.push(t); }
      const upto = at(1) > 0 || end > 0 ? mix(done[0], done[n - 1], Math.max(at(1), end)) : done[0] * at(0); done.forEach((d, i) => { const y = 176 - (i + 1) * h; s.box(X(0), y, Math.max(1, 4.4 * Math.min(d, upto)), h * 0.8, 'blue', 1, 0.5, 0); if (n < 12) s.say(`${i + 1}.`, 30, y + h * 0.4, 1, 'soft', 12, 'right'); });
      if (n < 12) done.forEach((d, i) => { if (i >= n - 3 || i < 2) { s.dash([[X(d), 176 - (i + 1) * h], [X(d), 184]], 'green', at(1), 1.2); } }); if (n === 8 && !end) [0, 6, 7].forEach((i) => s.say(['10/8', '', '', '', '', '', '10/2', '10'][i], X(done[i]) + (i ? 6 : 14), 176 - (i + 0.6) * h, i ? at(2) : at(1), 'green', 13));
      s.axis(36, 380, 270, [0, 20, 40, 60].map((x) => [X(x), String(x)])); const F = (x) => 1 - Math.exp(-x / 10), f = (x) => (n * F(x) ** (n - 1) * Math.exp(-x / 10)) / 10, mean = done[n - 1], sd = 10 * Math.sqrt(total(range(1, n).map((k) => 1 / k ** 2)));
      s.curve(f, 0, 78, X, (y) => 270 - y * 1500, 'yellow', Math.max(at(2), end), 3); s.dash([[X(mean), 270], [X(mean), 190]], 'yellow', Math.max(at(2), end), 1.5); s.say(`mean ${fix(mean, 1)}`, 384, 60, Math.max(at(2), end), 'yellow', 15, 'right', true); s.say(`spread ${fix(sd, 1)}`, 384, 82, Math.max(at(3), end), 'green', 15, 'right'); s.say('minutes', 384, 283, 1, 'soft', 12, 'right'); s.say('when the last one ends', 384, 38, Math.max(at(2), end), 'yellow', 13, 'right'); s.say(`${n} downloads`, 36, 14, 1, 'soft', 13); s.say(`10 ln n = ${fix(10 * Math.log(n), 1)}`, 384, 104, Math.max(at(4), end), 'pink', 14, 'right');
    },
  },
  '24.10': {
    title: 'What the survivors look like',
    beats: [
      { say: 'Machines run well or badly, and sooner or later each one breaks for good. What do those look like that are still running after a long time?' },
      { say: 'From week to week: well stays well with 0.7 and turns bad with 0.2. Bad stays bad with 0.4 and is repaired with 0.2. The rest breaks.' },
      { say: 'The number left falls to 0. But look at the shares among those left: they settle, wherever you start.' },
      { say: 'Settled means that both parts shrink by the same factor $\\theta$: $0.7v_1 + 0.2v_2 = \\theta v_1$ and $0.2v_1 + 0.4v_2 = \\theta v_2$. So $\\theta = 0.8$, with shares $\\frac23$ and $\\frac13$.' },
      { say: 'So 80% of old survivors last another week. The start still shows in one place: a machine that began well is twice as likely to be among them.' },
      { say: 'Move the chance of a repair.' },
    ],
    controls: [{ id: 'c', label: 'chance of a repair', min: 0.05, max: 0.6, step: 0.05, value: 0.2, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), c = end > 0 ? knob(end, v.c, 0.6, 0.2) : 0.2, th = (1.1 + Math.sqrt(0.09 + 0.8 * c)) / 2, share = c / (c + th - 0.7), W = 23, run = (a, b) => range(0, 14).map(() => { const r = [a, b]; [a, b] = [0.7 * a + c * b, 0.2 * a + 0.4 * b]; return r; }), A = run(1, 0), Z = run(0, 1), o1 = Math.max(at(1), end), o2 = Math.max(at(2), end);
      s.say('100 machines, all good at the start', 36, 16, 1, 'soft', 13); s.axis(36, 384, 116, []); A.forEach(([a, b], i) => { const o = i ? clamp(o1 * 15 - i) : o1; s.bar(38 + i * W, 116, W - 4, (a + b) * 88, 'soft', clamp(at(0) * 16 - i) * (1 - o)); s.bar(38 + i * W, 116, W - 4, a * 88, 'blue', o); s.bar(38 + i * W, 116 - a * 88, W - 4, b * 88, 'red', o); });
      s.say('blue: runs well', 384, 34, o1, 'blue', 13, 'right'); s.say('red: runs badly', 384, 52, o1, 'red', 13, 'right');
      [[A, 194, 'shares of those left'], [Z, 262, 'the same, all bad at the start']].forEach(([R, B, t]) => { s.say(t, 36, B - 58, o2, 'soft', 13); R.forEach(([a, b], i) => { const o = clamp(o2 * 15 - i), k = a / (a + b); s.bar(38 + i * W, B, W - 4, k * 46, 'blue', o); s.bar(38 + i * W, B - k * 46, W - 4, (1 - k) * 46, 'red', o); }); s.dash([[36, B - share * 46], [384, B - share * 46]], 'yellow', Math.max(at(3), end), 2); });
      s.say(`shares ${fix(share)} and ${fix(1 - share)}`, 36, 285, Math.max(at(3), end), 'yellow', 15, 'left', true); s.say(`left a week later: ${pct(th, 0)}`, 384, 285, Math.max(at(3), end), 'green', 15, 'right', true); s.say(`good : bad start = ${fix(c > 0 ? 0.2 / (th - 0.7) : 0, 1)} : 1`, 384, 136, Math.max(at(4), end), 'pink', 14, 'right');
    },
  },
  '26.6': {
    title: 'When was the last tie?',
    beats: [
      { say: 'Two equal players, 100 rounds, a point for one of them each time. When was the score level for the last time? Most people say: quite late.' },
      { say: 'Here is one game, and below it the last tie of 40 others. Many of them were decided surprisingly early.' },
      { say: 'Let $u_k = \\binom{2k}{k}\\frac{1}{4^k}$ be the chance to be level after $2k$ rounds. The mirror shows: “no tie in $2m$ rounds” has the chance $u_m$ as well.' },
      { say: 'So the last tie of $2n$ rounds is at $2k$ with probability $u_k u_{n-k}$. That is a valley: very early and very late are the likeliest, the middle is the rarest.' },
      { say: 'For long games $P(\\text{last tie before the share } x) = \\frac{2}{\\pi}\\arcsin\\sqrt x$. At $x = \\frac12$ that is $\\frac12$: in half of all games one player leads through the whole second half.' },
      { say: 'Move the share $x$ of the game.' },
    ],
    controls: [{ id: 'x', label: 'share $x$', min: 0.05, max: 0.95, step: 0.05, value: 0.5, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), x = end > 0 ? knob(end, v.x, 0.95, 0.5) : 0.5, X = (t) => 40 + 3.4 * t, G = GAME(2611, 100), n = Math.floor(100 * at(0)), Y = (y) => 62 - y * 2.9, u = U(50), B = 264, val = Math.max(at(3), end), part = Math.max(at(4), end);
      s.axis(40, 380, Y(0), []); s.line(G.at.slice(0, Math.max(2, n + 1)).map((y, i) => [X(i), clamp(Y(y), 8, 116)]), 'blue', 1, 2); s.dot(X(G.last), Y(0), 'yellow', clamp(at(0) * 5 - 4), 6); s.say('last tie', X(G.last), Y(0) + 15, clamp(at(0) * 5 - 4), 'yellow', 13, G.last > 80 ? 'right' : 'center');
      range(1, 40).forEach((i) => { const e = GAME(500 + i, 100).last; s.dot(X(e), 126 + (i % 5) * 7, 'yellow', clamp(at(1) * 44 - i) * 0.8, 3); }); s.say('40 other games', 384, 112, at(1), 'soft', 12, 'right');
      s.axis(40, 380, B, [[X(0), 'start'], [X(50), 'half'], [X(100), 'end']], Math.max(at(2), end)); range(0, 50).forEach((k) => { const p = u[k] * u[50 - k], o = Math.max(at(2) * 0.25, clamp(val * 60 - k)); s.bar(X(2 * k) - 2.6, B, 5.2, Math.max(0, p * 900), k / 50 < x - 1e-9 && part > 0 ? 'green' : 'blue', o * (k > 0 && k < 50 ? 1 : 0.9)); });
      s.dash([[X(100 * x), B], [X(100 * x), 188]], 'green', part, 2); s.say(`before ${fix(x)}: ${pct((2 / Math.PI) * Math.asin(Math.sqrt(x)))}`, X(50), 176, part, 'green', 15, 'center', true);
    },
  },
  '26.7': {
    title: 'The first time at a level',
    beats: [
      { say: 'A fair walk goes up or down by 1. How likely is it to stand at 3 for the first time after exactly 9 steps?' },
      { say: 'To be at 3 then, it goes up 6 times and down 3 times. That’s 84 of the 512 paths. But most of these have been at 3 before.' },
      { say: 'Turn a path round and read it from its end. “Not at 3 earlier” now says: from the first step on it is always ahead.' },
      { say: 'That is a ballot of 6 against 3. Always ahead has probability $\\frac{6 - 3}{6 + 3} = \\frac39$. So 28 of the 84 paths count: $\\frac{28}{512} = 0.055$.' },
      { say: 'In general the first visit to $k$ comes at step $n$ with probability $\\frac kn P(S_n = k)$. For large $n$, “not there yet” has about $\\frac{2k}{\\sqrt{2\\pi n}}$. It goes to 0, but so slowly that the mean time is infinite.' },
      { say: 'Move the level.' },
    ],
    controls: [{ id: 'k', label: 'level', min: 1, max: 10, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? Math.round(knob(end, v.k, 10, 3)) : 3, good = [1, -1, 1, 1, -1, -1, 1, 1, 1], bad = [1, 1, 1, -1, -1, 1, -1, 1, 1], walk = (d) => d.reduce((a, x) => [...a, a.at(-1) + x], [0]), late = Math.max(at(4), end), o = 1 - late, turn = at(2);
      if (o > 0) {
        const X = (i) => 60 + i * 32, Y = (y) => 180 - y * 30, lvl = 3; s.axis(60, 370, Y(0), range(0, 9).map((i) => [X(i), String(i)]), o * (1 - turn)); s.dash([[60, Y(lvl)], [370, Y(lvl)]], 'yellow', o * (1 - turn), 2); s.say('3', 50, Y(lvl), o * (1 - turn), 'yellow', 14, 'right');
        s.line(walk(bad).map((y, i) => [X(i), Y(y)]), 'red', o * at(1) * (1 - turn) * 0.7, 2.5); s.say('at 3 before', X(3) + 6, Y(3) - 14, o * at(1) * (1 - turn), 'red', 13); s.dot(X(3), Y(3), 'red', o * at(1) * (1 - turn), 5);
        const p = walk(good), a = p.slice(0, Math.max(2, Math.ceil(10 * at(0)))).map((y, i) => [X(i), Y(y)]), back = [...p].reverse().map((y, i) => [X(i), Y(3 - y)]); s.line(a, 'green', o * (1 - turn), 3.5); s.line(back, 'green', o * turn, 3.5); s.dot(X(9), Y(3), 'green', o * clamp(at(0) * 9 - 8) * (1 - turn), 6); s.axis(60, 370, Y(0), range(0, 9).map((i) => [X(i), String(i)]), o * turn); s.say('read from its end: always above 0', 215, 38, o * turn, 'green', 15, 'center');
        s.say('84 of 512 paths end at 3', 60, 262, o * at(1), 'blue', 15); s.say('28 of them for the first time', 60, 284, o * at(3), 'green', 15, 'left', true);
      }
      if (late > 0) {
        const P = range(0, 40).map((i) => { const n = k + 2 * i, dn = i; return [n, (k / n) * C(n, dn) * 0.5 ** n]; }), X = (n) => 44 + (n * 336) / 92, B = 230, top = Math.max(...P.map((q) => q[1])), H = 128 / top; let left = 1; for (const [, q] of P) left -= q;
        s.axis(44, 382, B, [0, 20, 40, 60, 80].map((n) => [X(n), String(n)]), late); P.forEach(([n, q]) => s.bar(X(n) - 2.6, B, 5.2, q * H, 'green', late)); s.say(`first time at ${k}: chance for each step`, 384, 30, late, 'green', 14, 'right'); const m = P.at(-1)[0]; s.say(`not there after ${m} steps: ${pct(left)}`, 384, 60, late, 'pink', 16, 'right', true); s.say(`from the formula: ${pct((2 * k) / Math.sqrt(2 * Math.PI * m))}`, 384, 84, late, 'soft', 14, 'right'); s.say('steps', 382, 262, late, 'soft', 13, 'right');
      }
    },
  },
  '29.10': {
    title: 'Two walls and a wind',
    beats: [
      { say: 'A tank holds 4 litres and has room for 6 more. Its content moves like a Brownian motion with $\\sigma = 2$ and drifts up by $\\mu = 0.3$ an hour. Is it full first, or empty first?' },
      { say: 'Without the drift the content would be a fair game, and full would come first with probability $\\frac{4}{10}$. The drift makes it more.' },
      { say: 'So bend the scale until the game is fair again. With $X$ the change so far, $e^{-cX}$ is a martingale for $c = \\frac{2\\mu}{\\sigma^2} = 0.15$. On the right it is turned and stretched to run from 0 to 1.' },
      { say: 'Its mean at the stop is its value at the start: $1 = P e^{-0.15 \\cdot 6} + (1 - P)e^{0.15 \\cdot 4}$. So $P = \\frac{1 - e^{-0.6}}{1 - e^{-1.5}} = 0.58$.' },
      { say: 'And how long does it take? $X_t - \\mu t$ is a fair game as well. So $E[T] = \\frac{E[X_T]}{\\mu} = \\frac{6P - 4(1 - P)}{0.3} = 6.0$ hours.' },
      { say: 'Move the drift.' },
    ],
    controls: [{ id: 'm', label: 'drift $\\mu$', min: -1.5, max: 1.5, step: 0.1, value: 0.3, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), m = Math.round((end > 0 ? knob(end, v.m, -1.5, 0.3) : 0.3 * (1 - at(1) + at(2))) * 10) / 10 || 0, X = (t) => 44 + t * 14, Y = (y) => 214 - y * 18, [P, E] = climb(m), bend = Math.max(at(2), end), c = m / 2;
      s.box(44, Y(10), 224, 180, 'soft', 1, 0.05, 0); s.line([[44, Y(10)], [268, Y(10)]], 'green', 1, 3); s.line([[44, Y(0)], [268, Y(0)]], 'red', 1, 3); s.say('full', 38, Y(10), 1, 'green', 13, 'right'); s.say('empty', 40, Y(0), 1, 'red', 13, 'right'); s.say('4', 38, Y(4), 1, 'soft', 13, 'right');
      PATHS(m).forEach((p, i) => { const q = p.filter(([t], j) => t <= 16 && (j % 2 === 0 || j === p.length - 1)), n = Math.max(2, Math.floor(q.length * clamp(at(0) * 1.6 - i * 0.07))), e = q[Math.min(n, q.length) - 1]; s.line(q.slice(0, n).map(([t, y]) => [X(t), Y(y)]), 'blue', 0.55, 1.4); if (n >= q.length && (e[1] <= 0 || e[1] >= 10)) s.dot(X(e[0]), Y(e[1]), e[1] > 5 ? 'green' : 'red', 1, 4); }); s.axis(44, 268, 214, [[X(5), '5'], [X(10), '10']]); s.say('hours', 268, 227, 1, 'soft', 12, 'right');
      s.axis(300, 384, 214, [], bend); const F = (y) => (c ? (1 - Math.exp(-c * y)) / (1 - Math.exp(-c * 10)) : y / 10), H = (e) => 214 - e * 150, show = Math.max(at(3), end); s.up(300, 214, 34, [], bend); s.curve(F, 0, 10, (y) => 300 + y * 8.2, H, 'yellow', bend, 3); s.dash([[332.8, 214], [332.8, H(P)]], 'soft', show, 1.5); s.dot(332.8, H(P), 'ink', bend, 5); s.say(fix(P), P < 0.2 ? 318 : 340, H(P) + (P < 0.2 ? -16 : 13), show, 'green', 13); s.dot(300, H(0), 'red', bend, 5); s.dot(382, H(1), 'green', bend, 5); s.say('0', 294, H(0), bend, 'soft', 12, 'right'); s.say('1', 294, H(1), bend, 'soft', 12, 'right'); s.say('the fair scale', 342, 22, bend, 'yellow', 13, 'center'); s.say('content', 384, 230, bend, 'soft', 12, 'right');
      const f = Math.max(at(3), end), q = at(3) > 0 || end > 0 ? P : 0.4; s.say(`full first: ${fix(q)}`, 44, 258, Math.max(at(1), end), 'green', 17, 'left', true); s.say(`mean time ${fix(E, 1)} hours`, 44, 284, Math.max(at(4), end), 'pink', 16); s.say(`drift ${fix(m, 1)}`, 384, 258, 1, 'blue', 15, 'right'); s.say('without the drift', 200, 258, at(1) * (1 - f), 'soft', 13);
    },
  },
  '30.11': {
    title: 'When there is no best fit',
    beats: [
      { say: 'Eight measurements in two groups. You fit two bells, each with half the weight and with its own mean and spread. This fit looks right.' },
      { say: 'Now put one bell exactly on one measurement and make it narrow. With weight $\\frac12$ its height there is $\\frac{1}{2s\\sqrt{2\\pi}}$: the smaller $s$, the higher.' },
      { say: 'The other bell is wide and covers the rest. The likelihood is a product. One factor grows without limit and the others stay. In the end the spike beats every sensible fit.' },
      { say: 'So maximum likelihood has no answer here. You want a good hill, not the highest point. A smallest allowed $s$ helps, or a prior, or here the same spread for both bells.' },
      { say: 'Other models can run away too. If one cut separates yes from no, an ever steeper logistic curve fits ever better, and no weight is the best.' },
      { say: 'Make the bell narrower: $s = 2^{-k}$. Move $k$.' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 0, max: 20, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), logi = at(4) * (1 - end), o = 1 - logi, k = end > 0 ? knob(end, v.k, 20, 4) : at(2) > 0 ? mix(3, 17, at(2)) : 3 * at(1), sd = 2 ** -k, spike = Math.max(at(1), end), X = (x) => 20 + x * 36, B = 140, L = logL(3.1, sd, 5, 2.3), K = (j) => 60 + j * 16, YL = (l) => 236 - (l - GOOD) * 7;
      if (o > 0) {
        s.axis(20, 384, B, [[X(2), '2'], [X(4), '4'], [X(6), '6'], [X(8), '8']], o); DATA.forEach((x) => s.dot(X(x), B, 'ink', o, 5)); if (spike < 1) s.curve((x) => two(x, 2.775, 0.53, 7.1, 0.66), 0.2, 10, X, (y) => B - y * 270, 'blue', at(0), 3, { o: o * (1 - spike) });
        if (spike > 0) { s.curve((x) => 0.5 * bell(x, 5, 2.3), 0.2, 10, X, (y) => B - y * 270, 'pink', 1, 3, { o: o * spike }); const w = Math.min(2.9, 4 * sd), pts = range(0, 80).map((i) => 3.1 - w + (w * i) / 40).map((x) => [X(x), Math.max(20, B - two(x, 3.1, sd, 5, 2.3) * 270)]); s.line(pts, 'red', o * spike, 2.5); if (sd < 0.01) s.line([[X(3.1), 20], [X(3.1), 122]], 'red', o * spike, 2.5); s.say(`s = ${sd < 0.001 ? sd.toFixed(6) : fix(sd, 3)}`, 384, 176, o * spike, 'red', 14, 'right'); if (0.5 * bell(0, 0, sd) * 270 > 118) s.say('higher than the picture', X(3.1) + 10, 26, o * spike, 'red', 13); }
        s.say('two honest bells', 384, 26, o * at(0) * (1 - spike), 'blue', 14, 'right'); const q = Math.max(at(2), end); s.line([[60, YL(GOOD)], [384, YL(GOOD)]], 'blue', o * q, 2); s.say('honest fit', 60, YL(GOOD) - 12, o * q, 'blue', 13); s.line(range(0, 80).map((i) => i / 4).filter((j) => j <= Math.max(k, end > 0 ? 20 : 0)).map((j) => [K(j), YL(logL(3.1, 2 ** -j, 5, 2.3))]).filter((p) => p[1] < 292), 'red', o * q, 2.5); if (YL(L) < 292) s.dot(K(k), YL(L), 'red', o * q, 6); s.say('log-likelihood', 60, 176, o * q, 'soft', 13); s.say('s smaller →', 60, 290, o * q, 'soft', 12); s.dash([[K(4), 190], [K(4), 280]], 'green', o * at(3) * (1 - end), 2); s.say('no smaller s allowed', K(4) + 8, 206, o * at(3) * (1 - end), 'green', 13); s.say(L > GOOD ? 'the spike wins' : 'the honest fit wins', 384, 290, o * q, L > GOOD ? 'red' : 'blue', 15, 'right', true);
      }
      if (logi > 0) { const Z = (x) => 40 + x * 34, yes = [6, 7, 8.4, 9.2], no = [1, 2.2, 3.5, 4.6], w = mix(0.6, 9, at(4)), Y = (p) => 210 - p * 130; s.axis(40, 380, 210, [], logi); s.dash([[Z(5.3), 214], [Z(5.3), 60]], 'yellow', logi, 2); s.curve((x) => 1 / (1 + Math.exp(-w * (x - 5.3))), 0, 10, Z, Y, 'blue', 1, 3, { o: logi }); no.forEach((x) => s.dot(Z(x), Y(0), 'red', logi, 6)); yes.forEach((x) => s.dot(Z(x), Y(1), 'green', logi, 6)); const l = total(yes.map((x) => -Math.log1p(Math.exp(-w * (x - 5.3))))) + total(no.map((x) => -Math.log1p(Math.exp(w * (x - 5.3))))); s.say('no', Z(1), 228, logi, 'red', 14, 'center'); s.say('yes', Z(9.2), 62, logi, 'green', 14, 'center'); s.say(`weight ${fix(w, 1)}: log-likelihood ${fix(l, 3)}`, 210, 268, logi, 'blue', 16, 'center', true); }
    },
  },
  '30.12': {
    title: 'A new unknown with every coin',
    beats: [
      { say: 'Many coins, each weighed twice. The errors have the unknown variance $\\sigma^2 = 4$, and each coin has its own unknown true weight. What does maximum likelihood say about $\\sigma^2$?' },
      { say: 'For each coin the best guess is the middle of its two results. The results lie closer to their own middle than to the truth, because the middle was made from them.' },
      { say: 'For two errors $e_1, e_2$ the squared distances to the middle add up to $\\frac{(e_1 - e_2)^2}{2}$, on average $\\sigma^2$. Around the truth it would be $2\\sigma^2$.' },
      { say: 'Maximum likelihood divides by all results, 2 for each coin. So the estimate settles at $\\frac{\\sigma^2}{2} = 2$, half of the truth. A million coins would not help.' },
      { say: 'With $k$ results for each coin it settles at $\\frac{k - 1}{k}\\sigma^2$. The promises of maximum likelihood need a fixed number of unknowns. Dividing by $k - 1$ for each coin mends it.' },
      { say: 'Move $k$, the results for each coin.' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 2, max: 10, step: 1, value: 2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = Math.round(end > 0 ? knob(end, v.k, 10, 2) : mix(2, 5, at(4))), z = normals(3826 + k, 400 * k), Y = (y) => 66 - y * 8, mid = Math.max(at(1), end), run = COINS(k), n = Math.max(2, Math.floor(400 * Math.max(at(3), end))), X = (i) => 44 + i * 0.84, B = 272, V = (y) => B - y * 24, q = Math.max(at(3), end);
      range(0, 9).forEach((i) => { const x = 46 + i * 35, e = z.slice(i * k, i * k + k).map((t) => 2 * t), m = total(e) / k; s.line([[x - 11, Y(0)], [x + 11, Y(0)]], 'soft', clamp(at(0) * 12 - i), 2); e.forEach((y, j) => { s.dash([[x + (j - (k - 1) / 2) * 3, clamp(Y(y), 14, 120)], [x + (j - (k - 1) / 2) * 3, clamp(Y(m), 14, 120)]], 'yellow', mid, 1.2); s.dot(x + (j - (k - 1) / 2) * 3, clamp(Y(y), 14, 120), 'blue', clamp(at(0) * 12 - i), 4); }); s.line([[x - 11, clamp(Y(m), 14, 120)], [x + 11, clamp(Y(m), 14, 120)]], 'yellow', mid, 3); });
      s.say('grey: the truth', 44, 136, 1, 'soft', 13); s.say('yellow: the middle of the results', 384, 136, mid, 'yellow', 13, 'right');
      s.say('mean sum of squares for one coin', 44, 168, at(2) * (1 - q), 'soft', 14); s.say('around the truth: 2 · 4 = 8', 44, 194, at(2) * (1 - q), 'ink', 16); s.say('around the middle: 4', 44, 220, at(2) * (1 - q), 'yellow', 16, 'left', true);
      if (q > 0) { s.axis(44, 380, B, [[X(0), '0'], [X(200), '200'], [X(399), '400']], q); s.say('coins', X(300), B + 13, q, 'soft', 12, 'center'); s.up(44, B, 158, [[V(2), '2'], [V(4), '4']], q); s.dash([[44, V(4)], [380, V(4)]], 'green', q, 2); s.say('truth 4', 380, V(4) - 10, q, 'green', 14, 'right'); const goal = (4 * (k - 1)) / k; s.dash([[44, V(goal)], [380, V(goal)]], 'red', q, 2); s.line(run.slice(0, n).map((y, i) => [X(i), Math.max(150, V(y))]), 'blue', q, 2.5); s.say(`it settles at ${fix(goal)}`, 380, V(goal) + 14, q, 'red', 14, 'right', true); }
    },
  },
  '32.8': {
    title: 'Sure is not the same as large',
    beats: [
      { say: 'A web page is changed. Before, visits lasted 300 seconds on average, with a spread of 120. Over a million visits since, the average is 300.5.' },
      { say: 'Such an average is very steady: its standard error is $\\frac{120}{\\sqrt{1000000}} = 0.12$. So 300.5 is more than 4 standard errors away. That there is an effect is nearly certain.' },
      { say: 'But look at single visits. The two bells can’t be told apart: the shift is $\\frac{0.5}{120} = 0.004$ of their spread.' },
      { say: 'Take one visit from before and one from after. The later one lasts longer in 50.1% of cases. A sure effect, and hardly any use.' },
      { say: 'So give the interval, and compare it with the smallest effect that matters, say 5 seconds. All below 5: surely too small. All above: surely useful. On both sides: still open.' },
      { say: 'Move the difference and the number of visits.' },
    ],
    controls: [{ id: 'd', label: 'difference, seconds', min: 0.5, max: 10, step: 0.5, value: 0.5, format: (x) => fix(x, 1) }, { id: 'e', label: 'visits', min: 2, max: 7, step: 0.5, value: 6, format: (e) => { const n = 10 ** e; return n < 1000 ? String(Math.round(n)) : n < 1e6 ? `${Number((n / 1000).toPrecision(2))}k` : `${Number((n / 1e6).toPrecision(2))}M`; } }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), d = end > 0 ? knob(end, v.d, 10, 0.5) : 0.5, n = 10 ** (end > 0 ? v.e : 6), se = 120 / Math.sqrt(n), show = Math.max(at(4), end), B = 118, top = Math.max(at(2), end), zoom = at(1) * (1 - top), all = 1 - zoom;
      const X = (x) => 200 + (x - 300) * 0.42, first = top > 0 ? top : 1 - at(1), Z = (x) => 60 + (x - 299.6) * 230;
      if (all > 0) { const o = top > 0 ? top : first; s.axis(24, 384, B, [[X(0), '0'], [X(300), '300'], [X(600), '600']], o); s.curve((x) => bell(x, 300, 120), -20, 640, X, (y) => B - y * 26000, 'blue', at(0), 3, { o }); s.curve((x) => bell(x, 300 + d, 120), -20, 640, X, (y) => B - y * 26000, 'pink', Math.max(top, 0), 2, { o }); s.say('single visits, before', 384, 24, o, 'blue', 13, 'right'); s.say('and after', 384, 42, top, 'pink', 13, 'right'); s.say(`shift: ${fix(d / 120, 3)} of the spread`, 24, 24, top, 'ink', 13); }
      if (zoom > 0) { s.axis(24, 384, B, [[Z(300), '300'], [Z(300.5), '300.5']], zoom); s.curve((x) => bell(x, 300, 0.12), 299.5, 300.9, Z, (y) => B - y * 24, 'blue', 1, 3, { o: zoom }); s.dot(Z(300.5), B, 'pink', zoom, 7); s.say('found', Z(300.5), B - 18, zoom, 'pink', 14, 'center'); s.say('averages of a million visits, if nothing changed', 384, 24, zoom, 'blue', 13, 'right'); }
      s.say(`${fix(d / se, 1)} standard errors`, 24, 164, Math.max(at(1), end), 'green', 16, 'left', true); s.say(`longer in ${pct(Phi(d / 120 / Math.SQRT2))} of pairs`, 384, 164, Math.max(at(3), end), 'pink', 15, 'right');
      if (show > 0) { const W = (x) => clamp(110 + x * 18, 20, 384), a = d - 1.96 * se, b = d + 1.96 * se, y = 216, t = a > 5 ? 'surely useful' : b < 5 && a > 0 ? 'real, but surely too small' : b < 5 ? 'surely too small, perhaps nothing' : a > 0 ? 'real; useful or not is open' : 'still open'; s.axis(20, 384, y + 22, [[W(0), '0'], [W(5), '5'], [W(10), '10']], show); s.dash([[W(5), y - 22], [W(5), y + 22]], 'yellow', show, 2); s.dash([[W(0), y - 22], [W(0), y + 22]], 'soft', show, 1.5); s.line([[W(a), y], [W(b), y]], 'green', show, 5); s.dot(W(d), y, 'green', show, 6); s.say('matters from here', W(5) + 8, y - 20, show, 'yellow', 13); s.say(t, 24, 280, show, 'green', 17, 'left', true); }
    },
  },
};
