// Chapters 15 to 18: ideas that questions asked for and no lesson showed.
import { bell, clamp, fix, knob, memo, mix, normals, pool, range, stage, total, uniforms } from './draw.js';

const cauchy = memo((n) => { const u = uniforms(170 + n, 1500 * n); return range(0, 1499).map((i) => { let t = 0; for (let j = 0; j < n; j++) t += Math.tan(Math.PI * (u[i * n + j] - 0.5)); return t / n; }); });

export default {
  '15.4': {
    title: 'What you know, you may take outside',
    beats: [
      { say: 'A shopper buys $N$ items at one price $X$. You know the price, but not yet the number. What do you expect him to pay?' },
      { say: 'Once $X$ is known, it’s a plain number: £2, or £5. A plain number comes out of an average: $E[2N] = 2E[N]$.' },
      { say: 'This holds in every row of the table. So $E[XN \\mid X] = X \\cdot E[N \\mid X]$. What is known comes out.' },
      { say: 'Only what is known. $N$ stays inside, because its average differs from row to row: at a high price people buy less.' },
      { say: 'It works for any function too: $E[X^2 N \\mid X] = X^2E[N \\mid X]$. And if $N$ has nothing to do with $X$, what stays inside is just $E[N]$.' },
      { say: 'Move the price. The factor outside changes, and so does the average inside.' },
    ],
    controls: [{ id: 'x', label: 'price', min: 1, max: 6, step: 1, value: 2, format: (x) => `£${x}` }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), en = (x) => 6.5 - x, rows = [2, 5], o = 1 - end, W = 30;
      rows.forEach((x, i) => { const y = 60 + i * 100, xs = i ? [0, 1, 2, 3] : [3, 4, 5, 6], u = i ? 1 : at(0) > 0 ? 1 : 0; s.say(`price £${x}`, 24, y, o * at(0) * u, 'yellow', 16, 'left', true); xs.forEach((n, j) => { s.say(`${n}`, 130 + j * W, y, o * clamp(at(0) * 5 - j), 'blue', 16, 'center'); s.say(`£${n * x}`, 130 + j * W, y + 26, o * clamp(at(1) * 5 - j), 'ink', 14, 'center'); }); s.say('items', 24, y + 0 + 200 * 0 + 0, 0, 'soft', 12); s.say('average', 262, y - 22, o * at(0), 'soft', 12); s.say(fix(total(xs) / 4, 1), 262, y, o * at(0), 'blue', 16, 'left', true); s.say(`£${fix((total(xs) / 4) * x, 1)}`, 262, y + 26, o * at(1), 'ink', 15, 'left', true); s.say(`= ${x} × ${fix(total(xs) / 4, 1)}`, 312, y + 26, o * at(2), 'green', 15); }); s.say('to pay', 24, 86, o * at(1), 'soft', 12); s.say('to pay', 24, 186, o * at(1), 'soft', 12);
      s.say('4.5 and 1.5: not the same number', 200, 226, at(3) * o, 'red', 14, 'center'); s.say('4 × 4.5 and 25 × 1.5, for £2 and £5', 200, 262, at(4) * o, 'pink', 14, 'center');
      if (end > 0) { const x = knob(end, v.x, 5, 2), X = (t) => 60 + t * 48, Y = (y) => 236 - y * 15; s.axis(60, 380, 236, range(1, 6).map((k) => [X(k), `£${k}`]), end); s.curve((t) => en(t), 0.8, 6.2, X, Y, 'blue', end, 2.5); s.curve((t) => t * en(t), 0.8, 6.2, X, Y, 'green', end, 3); s.dot(X(x), Y(en(x)), 'blue', end, 6); s.dot(X(x), Y(x * en(x)), 'green', end, 6); s.say(`inside: E[N | X] = ${fix(en(x), 1)}`, 60, 24, end, 'blue', 14); s.say(`${fix(x, 1)} × ${fix(en(x), 1)} = £${fix(x * en(x), 1)}`, 384, 24, end, 'green', 16, 'right', true); s.say('price', 384, 268, end, 'soft', 12, 'right'); }
    },
  },
  '15.5': {
    title: 'Adding up a random number of things',
    beats: [
      { say: 'A shop has $N$ customers today, and each spends a random amount $X$. The day’s takings are $S = X_1 + \\cdots + X_N$. Two layers of chance.' },
      { say: 'Fix $N$ first. Given $N = n$, the mean is $nE[X]$. Then average over $n$: $E[S] = E[N]\\,E[X]$. That is Wald’s rule.' },
      { say: 'The spread has two sources. First, the customers differ: given $n$, the variance is $n\\,\\mathrm{Var}(X)$. On average $E[N]\\mathrm{Var}(X)$.' },
      { say: 'Second, their number differs. The centre $nE[X]$ moves with $n$, and that has variance $E[X]^2\\,\\mathrm{Var}(N)$.' },
      { say: 'Together: $\\mathrm{Var}(S) = E[N]\\mathrm{Var}(X) + E[X]^2\\mathrm{Var}(N)$. It needs $N$ to be independent of the amounts.' },
      { say: 'Move the two spreads. Which one matters more when each customer brings a lot?' },
    ],
    controls: [{ id: 'm', label: 'mean amount', min: 1, max: 6, step: 0.5, value: 3, format: (x) => `£${fix(x, 1)}` }, { id: 'n', label: 'variance of $N$', min: 0, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), m = end > 0 ? v.m : 3, vn = end > 0 ? v.n : 4, EN = 6, vx = 4, a = EN * vx, b = m * m * vn, days = [4, 7, 5, 8, 6], w = normals(155, 60), o = 1 - end, two = Math.max(at(2), end);
      let k = 0; days.forEach((n, i) => { let x = 50; const y = 34 + i * 30; range(1, n).forEach((j) => { const len = Math.max(9, 24 + w[k++] * 8); s.bar(x, y + 20, len - 2, 20, j % 2 ? 'blue' : 'green', o * clamp(at(0) * 7 - i)); x += len; }); s.say(`${n}`, 38, y + 10, o * clamp(at(0) * 7 - i), 'soft', 13, 'right'); s.dash([[50 + n * 24, y - 4], [50 + n * 24, y + 24]], 'yellow', o * at(1), 2.5); }); s.say('customers', 14, 18, o * at(0), 'soft', 12); s.say('yellow: n × mean amount', 386, 18, o * at(1), 'yellow', 13, 'right');
      s.say('ends stray around the yellow line', 384, 196, o * at(2), 'blue', 13, 'right'); s.say('and the yellow lines move', 384, 214, o * at(3), 'red', 13, 'right');
      const X = 60, un = 270 / Math.max(a + b, 60), y0 = end > 0 ? 130 : 236; s.bar(X, y0 + 26, a * un * two, 26, 'blue', two); s.bar(X + a * un, y0 + 26, b * un * Math.max(at(3), end), 26, 'red', Math.max(at(3), end)); s.say(`${EN} · ${vx} = ${a}`, X + 4, y0 + 40, two, 'blue', 13); s.say(`${fix(m, 1)}² · ${vn} = ${fix(b, 0)}`, 384, y0 + 40, Math.max(at(3), end), 'red', 13, 'right'); s.say(`variance ${fix(a + b, 0)}`, 200, end > 0 ? 96 : 284, Math.max(at(4), end) * (end > 0 ? 1 : 1), 'yellow', end > 0 ? 18 : 12, 'center', true); if (end > 0) { s.say(`mean takings: 6 × £${fix(m, 1)} = £${fix(6 * m, 0)}`, 200, 50, end, 'ink', 15, 'center'); s.say('the customers differ', 60, 200, end, 'blue', 14); s.say('their number differs', 60, 224, end, 'red', 14); }
    },
  },
  '15.6': {
    title: 'Waiting for two heads in a row',
    beats: [
      { say: 'Toss a fair coin until two heads come in a row. How long does that take on average? Not 4.' },
      { say: 'Ask what you have so far. Nothing useful, one fresh head, or done. Three states, and each toss moves you.' },
      { say: 'Let $a$ be the average time from the start, and $b$ from one head. From the start: $a = 1 + \\frac12 b + \\frac12 a$.' },
      { say: 'From one head, a head ends it and a tail throws you back to the start: $b = 1 + \\frac12 \\cdot 0 + \\frac12 a$.' },
      { say: 'Solve the two: $b = 4$ and $a = 6$. Losing everything after a tail is what makes it longer than 4.' },
      { say: 'For HT it is really 4: after a head, another head keeps your progress. Move the coin and compare the two patterns.' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0.2, max: 0.8, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.75, 0.5), hh = 1 / p + 1 / (p * p), ht = 1 / p + 1 / (1 - p), st = Math.max(at(1), end), N = [[80, 'start'], [200, 'H'], [320, 'HH']], seq = 'THTTHTHH'.split(''), y = 130;
      seq.forEach((c, i) => { s.circle(66 + i * 38, 44, 14, c === 'H' ? 'yellow' : 'soft', (1 - end) * clamp(at(0) * 10 - i), i > 5 ? 0.7 : 0.2); s.say(c, 66 + i * 38, 44, (1 - end) * clamp(at(0) * 10 - i), 'ink', 14, 'center'); });
      N.forEach(([x, t], i) => { s.circle(x, y, 24, i === 2 ? 'green' : 'blue', st, 0.3); s.say(t, x, y, st, 'ink', 14, 'center', true); }); s.arrow([105, y], [174, y], 'yellow', st, 2.5); s.arrow([225, y], [294, y], 'yellow', st, 2.5); s.say('heads', 140, y - 14, st, 'yellow', 12, 'center'); s.say('heads', 260, y - 14, st, 'yellow', 12, 'center'); s.line(range(0, 20).map((i) => [200 - i * 5, y + 26 + 20 * Math.sin((Math.PI * i) / 20)]), 'red', st, 2.5); s.arrow([110, y + 30], [94, y + 23], 'red', st, 2.5); s.say('tails: back to nothing', 146, y + 60, st, 'red', 12, 'center'); s.line(range(0, 20).map((i) => { const a = Math.PI * 0.75 + (i / 20) * Math.PI * 1.5; return [58 + 14 * Math.cos(a) - 6, y - 26 + 12 * Math.sin(a)]; }), 'red', st, 2);
      const f = 1 - end; s.say('a = 1 + ½ b + ½ a', 50, 226, at(2) * f, 'ink', 16); s.say('b = 1 + ½ a', 50, 254, at(3) * f, 'ink', 16); s.say('b = 4,  a = 6', 240, 240, at(4) * f, 'yellow', 20, 'left', true);
      if (end > 0) { [['HH', hh, 'yellow'], ['HT', ht, 'pink']].forEach(([t, x, c], i) => { const yy = 214 + i * 34; s.say(t, 40, yy + 11, end, c, 15, 'left', true); s.bar(74, yy + 22, Math.min(x * 8.5, 270), 22, c, end); s.say(fix(x, 1), 82 + Math.min(x * 8.5, 270), yy + 11, end, 'ink', 14); }); s.say('average number of tosses', 40, 286, end, 'soft', 12); }
    },
  },
  '15.7': {
    title: 'The best straight line through a cloud',
    beats: [
      { say: 'Guess $Y$ from $X$, but only by a straight line $a + bX$. Which line has the smallest average squared miss?' },
      { say: 'First, it runs through the point of the averages, $(\\mu_X, \\mu_Y)$. Any other height only adds a constant miss.' },
      { say: 'Then turn it round that point. The average squared miss is a bowl in the slope $b$: $\\sigma_Y^2 - 2b\\,\\mathrm{Cov} + b^2\\sigma_X^2$.' },
      { say: 'The lowest point is at $b = \\frac{\\mathrm{Cov}(X, Y)}{\\mathrm{Var}(X)}$. There the misses have no link with $X$ any more.' },
      { say: 'What is left is $(1 - \\rho^2)\\,\\sigma_Y^2$. The best curve, $E[Y \\mid X]$, can only be better. For a jointly normal pair the two are the same.' },
      { say: 'Turn the line yourself. Can you hit the bottom of the bowl?' },
    ],
    controls: [{ id: 'b', label: 'slope', min: -0.5, max: 1.7, step: 0.1, value: 1.4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = normals(157, 90), e = normals(158, 90), P = a.map((x, i) => [x, 0.6 * x + 0.6 * e[i]]), mx = total(P.map((p) => p[0])) / 90, my = total(P.map((p) => p[1])) / 90, sxx = total(P.map((p) => (p[0] - mx) ** 2)) / 90, sxy = total(P.map((p) => (p[0] - mx) * (p[1] - my))) / 90, syy = total(P.map((p) => (p[1] - my) ** 2)) / 90, best = sxy / sxx, b = end > 0 ? knob(end, v.b, best, 1.4) : at(3) > 0 ? mix(1.5, best, at(3)) : at(2) > 0 ? mix(0, 1.5, at(2)) : 0, h = my + (1 - at(1)) * 1.2 * (end > 0 ? 0 : 1), cx = 116, cy = 146, S = 34, J = (t) => syy - 2 * t * sxy + t * t * sxx, X = (x) => cx + (x - mx) * S, Y = (y) => cy - (y - my) * S;
      s.line([[14, cy + 110], [222, cy + 110]], 'soft', 1, 1); P.forEach(([x, y], i) => { s.dot(X(x), Y(y), 'blue', clamp(at(0) * 95 - i), 2.8); const q = h + b * (x - mx); if (i % 5 === 0 && Math.abs(Y(q) - cy) < 118) s.line([[X(x), Y(y)], [X(x), Y(q)]], 'red', 0.6 * at(0), 1.2); }); const r = Math.min(3, 3.2 / (Math.abs(b) || 0.01)); s.line([[X(mx - r), Y(h - b * r)], [X(mx + r), Y(h + b * r)]], 'yellow', at(0), 3); s.dot(X(mx), Y(my), 'green', Math.max(at(1), end), 6); s.say('averages', X(mx) + 10, Y(my) + 16, at(1) * (1 - at(2)) * (1 - end), 'green', 12);
      const bw = Math.max(at(2), end), U = (t) => 262 + (t + 0.5) * 54, V = (j) => 226 - j * 78; s.axis(250, 390, 226, [[U(0), '0'], [U(1), '1']], bw); s.say('slope b', 390, 254, bw, 'soft', 12, 'right'); s.curve(J, -0.5, 1.7, U, V, 'pink', bw, 2.5); s.dot(U(b), V(J(b)), 'yellow', bw, 6); s.dash([[U(best), 226], [U(best), V(J(best))]], 'green', Math.max(at(3), end), 1.5); s.say(`miss ${fix(J(b), 2)}`, 390, 30, bw, 'yellow', 15, 'right', true); s.say(`best ${fix(J(best), 2)}, at b = ${fix(best)}`, 390, 50, Math.max(at(3), end), 'green', 12, 'right'); const lf = at(4) * (1 - end); s.bar(262, 292, 120, 10, 'soft', lf, 0.5); s.bar(262, 292, 120 * (J(best) / syy), 10, 'yellow', lf); s.say(`left: ${fix(J(best) / syy)} of it`, 262, 272, lf, 'yellow', 12);
    },
  },
  '16.7': {
    title: 'One recipe for the law of any function',
    beats: [
      { say: '$X$ is uniform between 0 and 1, and $Y = X^2$. What is the density of $Y$? A recipe in four steps, and it always works.' },
      { say: 'One: write what you want, $F_Y(y) = P(Y \\le y)$. Draw the level $y$ across the picture.' },
      { say: 'Two: turn it into a statement about $X$. $X^2 \\le y$ means $X \\le \\sqrt y$. Read off which stretch of the $x$ axis stays below the level.' },
      { say: 'Three: take the chance of that stretch from the law of $X$. Here it’s the length: $F_Y(y) = \\sqrt y$.' },
      { say: 'Four: differentiate. $f_Y(y) = \\frac{1}{2\\sqrt y}$, high near 0, where the curve is flat and many $x$ land on nearly the same $y$.' },
      { say: 'Move the level and the power. Always look at the stretch of $x$ below the level.' },
    ],
    controls: [{ id: 'y', label: 'level $y$', min: 0.05, max: 1, step: 0.05, value: 0.4 }, { id: 'k', label: 'power', min: 1, max: 4, step: 1, value: 2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), y = end > 0 ? knob(end, v.y, 0.9, 0.4) : mix(0.9, 0.4, at(1)), k = end > 0 ? v.k : 2, r = y ** (1 / k), X = (x) => 40 + x * 180, Y = (t) => 230 - t * 180, lv = Math.max(at(1), end), st = Math.max(at(2), end), V = (t) => 230 - t * 34;
      s.axis(40, 226, 230, [[X(0), '0'], [X(1), '1']]); s.up(40, 230, 44, [[Y(1), '1']]); s.curve((x) => x ** k, 0, 1, X, Y, 'blue', at(0)); s.line([[40, Y(y)], [220, Y(y)]], 'yellow', lv, 2); s.say('y', 28, Y(y), lv * (y < 0.93 ? 1 : 0), 'yellow', 14, 'right'); s.dash([[X(r), Y(y)], [X(r), 230]], 'green', st, 2); s.line([[X(0), 231], [X(r), 231]], 'green', st, 7); s.say(`length ${fix(r)}`, X(0), 262, Math.max(at(3), end), 'green', 15, 'left', true);
      ['1  P(Y ≤ y)', `2  X ≤ y^(1/2)`, '3  F(y) = √y', '4  f(y) = 1/(2√y)'].forEach((t, i) => s.say(i === 1 ? '2  X ≤ √y' : t, 250, 34 + i * 24, at(i + 1) * (1 - end), ['yellow', 'green', 'green', 'pink'][i], 14)); const d = Math.max(at(4), end), U = (t) => 256 + t * 120, x1 = k === 1 ? 0 : (3 * k) ** (-k / (k - 1)); s.axis(256, 384, 230, [[U(0), '0'], [U(1), '1']], d); s.curve((t) => (1 / k) * t ** (1 / k - 1), x1, 1, U, V, 'pink', d, 2.5); s.say('density of Y', 384, 262, d, 'pink', 13, 'right'); if (d > 0) s.under((t) => (1 / k) * t ** (1 / k - 1), x1, Math.max(y, x1), U, V, 230, 'green', d * 0.8, 0.35);
    },
  },
  '16.8': {
    title: 'The largest of many',
    beats: [
      { say: 'Ten uniform numbers. How is their largest one spread?' },
      { say: 'The largest is below $x$ exactly when every single one is. A sentence about the maximum becomes ten sentences joined by “and”.' },
      { say: 'Independent ones multiply: $P(\\max \\le x) = F(x)^n$. Here $0.9^{10} = 0.35$: so most of the time the largest is above 0.9.' },
      { say: 'The smallest goes the same way with “above”: $P(\\min > x) = (1 - F(x))^n$. For exponential waits that gives a new exponential with all rates added.' },
      { say: 'Differentiate for the density: $n F(x)^{n-1} f(x)$. One of the $n$ is right at $x$, the others are all below.' },
      { say: 'Move $n$. The curve $F^n$ leans to the right, the more numbers there are.' },
    ],
    controls: [{ id: 'n', label: 'how many', min: 1, max: 30, step: 1, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(knob(end, v.n, 1, 10)) : 10, X = (x) => 40 + x * 320, Y = (y) => 238 - y * 140, u = pool(168), cv = Math.max(at(2), end), mn = at(3) * (1 - at(4)) * (1 - end), dn = at(4) * (1 - end), xs = range(0, 9).map((i) => 0.02 + 0.92 * u[i + 3]), top = Math.max(...xs);
      s.line([[40, 56], [360, 56]], 'soft', 1, 1.5); (end > 0 ? range(0, n - 1).map((i) => 0.02 + 0.97 * u[i + 3]) : xs).forEach((x, i, all) => { const big = x === Math.max(...all); s.dot(X(x), 56, big ? 'yellow' : 'blue', clamp(at(0) * 12 - i), big ? 7 : 5); }); s.say('largest', Math.min(X(top), 350), 34, at(0) * (1 - end), 'yellow', 13, 'center'); const lv = at(1) * (1 - end); s.line([[X(0.9), 40], [X(0.9), 74]], 'green', lv, 3); s.arrow([X(0.9), 84], [X(0), 84], 'green', lv, 2); s.say(cv > 0 ? '' : 'all ten in here?', X(0.45), 102, lv, 'green', 14, 'center');
      s.axis(40, 364, 238, [[X(0), '0'], [X(0.5), '0.5'], [X(1), '1']], cv); s.curve((x) => x, 0, 1, X, Y, 'blue', cv * 0.999, 1.5, { o: 0.6 }); s.curve((x) => x ** n, 0, 1, X, Y, 'yellow', cv); s.dash([[X(0.9), 238], [X(0.9), Y(0.9 ** n)]], 'green', cv, 1.5); s.dot(X(0.9), Y(0.9 ** n), 'green', cv, 6); s.say(`P(largest ≤ 0.9) = ${fix(0.9 ** n)}`, 48, 118, cv * (1 - mn) * (1 - dn), 'yellow', 14, 'left', true); s.curve((x) => (1 - x) ** n, 0, 1, X, Y, 'pink', mn, 2.5); s.say('chance that all are above x', 80, 118, mn, 'pink', 14); s.curve((x) => (n * x ** (n - 1)) / 20, 0, 1, X, Y, 'green', dn, 2.5); s.under((x) => (n * x ** (n - 1)) / 20, 0, 1, X, Y, 238, 'green', dn, 0.4); s.say('density of the largest, not to scale', 48, 118, dn, 'green', 13);
      s.say(`average of the largest: ${fix(n / (n + 1))}`, 48, 276, end, 'ink', 14);
    },
  },
  '16.9': {
    title: 'Reading a staircase backwards',
    beats: [
      { say: 'To make draws from any law, throw a uniform number $u$ at the upright axis, go across to $F$, and drop down. But what if $F$ is a staircase?' },
      { say: 'Then a level $u$ may miss every step and hit a riser. Drop down there: the riser stands at one value, and you take it.' },
      { say: 'And a level that lies exactly on a flat step touches many $x$. Then take the leftmost one. In one sentence: the smallest $x$ with $F(x) \\ge u$.' },
      { say: 'The share of levels that end at $x$ is the height of its riser, and that is $P(X = x)$. So the draws have the right law.' },
      { say: 'For steps and slopes alike this “generalised inverse” obeys one rule: $F^{-1}(u) \\le x$ exactly when $u \\le F(x)$.' },
      { say: 'Move $u$. Which value do you get?' },
    ],
    controls: [{ id: 'u', label: '$u$', min: 0.02, max: 1, step: 0.02, value: 0.62 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = [0.2, 0.3, 0.1, 0.4], F = [0.2, 0.5, 0.6, 1], u = end > 0 ? knob(end, v.u, 0.3, 0.62) : at(2) > 0 && at(3) === 0 ? mix(0.4, 0.5, at(2)) : at(1) > 0 ? 0.4 : 0.8, hit = F.findIndex((f) => f >= u - 1e-9), X = (x) => 60 + x * 66, Y = (y) => 230 - y * 180, col = ['blue', 'green', 'pink', 'yellow'], shoot = Math.max(at(1), end), rain = Math.max(at(3), 0) * (1 - end);
      s.axis(50, 384, 230, range(1, 4).map((k) => [X(k), String(k)])); s.up(60, 230, 40, [[Y(0), '0'], [Y(1), '1']]); let b = 0; s.line([[60, Y(0)], [X(1), Y(0)]], 'ink', at(0), 3); p.forEach((h, i) => { const o = clamp(at(0) * 5 - i); s.line([[X(i + 1), Y(b)], [X(i + 1), Y(b + h)]], col[i], o, shoot > 0 ? 5 : 1.5, { dash: shoot === 0 }); s.line([[X(i + 1), Y(b + h)], [Math.min(X(i + 2), 384), Y(b + h)]], 'ink', o, 3); s.dot(X(i + 1), Y(b + h), 'ink', o, 4); if (rain > 0) { s.bar(X(i + 1) - 12, 288, 24, 0.0001, col[i], 0); s.say(fix(h, 1), X(i + 1) + 8, Y(b + h / 2), rain, col[i], 14); } b += h; });
      if (rain > 0) range(0, 49).forEach((i) => { const q = (i + 0.5) / 50, k = F.findIndex((f) => f >= q); s.line([[60, Y(q)], [mix(60, X(k + 1), clamp(rain * 1.4)), Y(q)]], col[k], 0.55 * rain, 1.2); }); const o = shoot * (rain > 0.2 && at(4) === 0 && end === 0 ? 0 : 1); s.dot(60, Y(u), 'yellow', o, 6); s.arrow([60, Y(u)], [X(hit + 1), Y(u)], 'yellow', o, 2.5); s.arrow([X(hit + 1), Y(u)], [X(hit + 1), 226], 'yellow', clamp(o * 2 - 1), 2.5); s.say(`u = ${fix(u)} gives ${hit + 1}`, 384, 24, o, 'yellow', 16, 'right', true); s.say('u ≤ F(x)  exactly when  value ≤ x', 200, 272, at(4) * (1 - end), 'green', 14, 'center');
    },
  },
  '17.3': {
    title: 'From sliding bars to a sliding area',
    beats: [
      { say: 'Two independent uniform numbers from 0 to 1. Their sum lies between 0 and 2. Its density is a triangle. Why?' },
      { say: 'Draw both as a point of a square. $X + Y \\le s$ is the part below a slanted line. Its area is $F(s)$.' },
      { say: 'For $s \\le 1$ it’s a triangle of area $\\frac{s^2}{2}$. Beyond, a corner is missing: $1 - \\frac{(2 - s)^2}{2}$.' },
      { say: 'Differentiate: the density is $s$, and then $2 - s$. It is the length that the line cuts from the square, measured along one side.' },
      { say: 'For any two densities the same step gives $f_{X+Y}(s) = \\int f_X(x)\\,f_Y(s - x)\\,dx$: all ways of splitting $s$ into $x$ and the rest.' },
      { say: 'Move $s$. Where does the overlap of the two blocks grow, and where does it shrink?' },
    ],
    controls: [{ id: 's', label: 'sum $s$', min: 0, max: 2, step: 0.05, value: 0.7 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), t = end > 0 ? knob(end, v.s, 1.6, 0.7) : at(2) > 0 && at(3) === 0 ? mix(0.7, 1.5, at(2)) : 0.7, S = 150, x0 = 34, y0 = 196, X = (x) => x0 + x * S, Y = (y) => y0 - y * S, len = t <= 1 ? t : 2 - t, F = t <= 1 ? (t * t) / 2 : 1 - ((2 - t) ** 2) / 2, ln = Math.max(at(1), end), poly = t <= 1 ? [[0, 0], [t, 0], [0, t]] : [[0, 0], [1, 0], [1, t - 1], [t - 1, 1], [0, 1]];
      s.box(x0, y0 - S, S, S, 'soft', 1, 0.05); range(0, 119).forEach((i) => { const a = pool(173)[2 * i], b = pool(173)[2 * i + 1]; s.dot(X(a), Y(b), a + b <= t && ln > 0 ? 'yellow' : 'blue', clamp(at(0) * 130 - i) * 0.8, 2.3); }); g.poly(poly.map(([a, b]) => [X(a), Y(b)]), { c: 'yellow', w: 0, fill: 0.25, o: ln }); s.line(t <= 1 ? [[X(0), Y(t)], [X(t), Y(0)]] : [[X(t - 1), Y(1)], [X(1), Y(t - 1)]], 'yellow', ln, 3); s.say('X', X(1), y0 + 14, 1, 'soft', 13, 'right'); s.say('Y', x0 - 8, Y(1) + 6, 1, 'soft', 13, 'right'); s.say(`area ${fix(F)}`, x0, 28, ln * (1 - at(4)) , 'yellow', 15, 'left', true); s.line([[X(t <= 1 ? 0 : t - 1), y0 + 3], [X(Math.min(t, 1)), y0 + 3]], 'green', Math.max(at(3), end), 6);
      const d = Math.max(at(3), end), U = (q) => 216 + q * 82, V = (q) => 130 - q * 92; s.axis(210, 386, 130, [[U(0), '0'], [U(1), '1'], [U(2), '2']], d); s.line([[U(0), V(0)], [U(1), V(1)], [U(2), V(0)]], 'green', d, 3, { upto: d }); s.dot(U(t), V(len), 'green', d, 6); s.say(`density ${fix(len)}`, 386, 24, d, 'green', 14, 'right');
      const c = Math.max(at(4), end); s.axis(210, 386, 240, [], c); const W = (q) => 270 + q * 48; s.box(W(0), 206, 48, 34, 'blue', c, 0.35); s.box(W(t - 1), 214, 48, 26, 'pink', c, 0.35); s.box(W(Math.max(0, t - 1)), 214, 48 * len, 26, 'green', c, 0.8, 0); s.say('X', W(0) + 6, 196, c, 'blue', 12); s.say('s − Y', W(t - 1) + 24, 254, c, 'pink', 12, 'center'); s.say(`overlap ${fix(len)}`, 386, 280, c, 'green', 14, 'right');
    },
  },
  '17.4': {
    title: 'An average that never calms down',
    beats: [
      { say: '1500 draws from a Cauchy law: a peak in the middle, and tails that fall very slowly.' },
      { say: 'Now let each value be the average of 2 draws. For any law with a variance, this would be narrower.' },
      { say: 'It isn’t. The bars fit the same curve as before. Average 10 at a time: still the same.' },
      { say: 'The reason sits in one line. Its characteristic function is $e^{-|t|}$. For an average of $n$: $\\left(e^{-|t|/n}\\right)^n = e^{-|t|}$. Nothing changed.' },
      { say: 'One wild draw can outweigh all the others put together. There is no mean for the averages to settle on, so the law of large numbers has nothing to say.' },
      { say: 'Move $n$. For the normal law beside it, the width shrinks like $\\frac{1}{\\sqrt n}$.' },
    ],
    controls: [{ id: 'n', label: 'draws averaged', min: 1, max: 20, step: 1, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : at(2) > 0.5 ? 10 : at(1) > 0 ? 2 : 1, X = (x) => 200 + x * 30, Hh = 480, b = Array(24).fill(0), grow = end > 0 ? 0.7 + 0.3 * end : n === 1 ? at(0) : n === 2 ? 0.4 + 0.6 * at(1) : clamp(at(2) * 2 - 1); cauchy(n).forEach((x) => { const k = Math.floor((x + 6) * 2); if (k >= 0 && k < 24) b[k]++; }); b.forEach((c, i) => s.bar(X(-6 + i / 2) + 0.5, 226, 14, (c / 750) * Hh * grow, 'blue', 1, 0.65)); s.curve((x) => 1 / (Math.PI * (1 + x * x)), -6, 6, X, (y) => 226 - y * Hh, 'yellow', at(0)); s.axis(16, 384, 226, [-6, -3, 0, 3, 6].map((k) => [X(k), fix(k, 0)])); s.say(n === 1 ? 'single draws' : `averages of ${n}`, 24, 30, 1, 'blue', 16, 'left', true); s.say('the same curve', 24, 54, at(2), 'yellow', 14); s.say('(e^(−|t|/n))ⁿ = e^(−|t|)'.replace(/e\^\(/g, 'exp('), 376, 30, at(3) * (1 - end), 'green', 14, 'right'); const out = cauchy(n).filter((x) => Math.abs(x) > 6).length, big = Math.max(...cauchy(n).map(Math.abs)); s.say(`${out} lie off the picture, one at ±${fix(big, 0)}`, 200, 268, Math.max(at(4), end), 'red', 14, 'center'); s.curve((x) => bell(x, 0, 1 / Math.sqrt(n)) * 0.25, -3, 3, X, (y) => 226 - y * Hh, 'pink', end, 2); s.say('pink: normals, height reduced', 376, 60, end, 'pink', 13, 'right');
    },
  },
  '18.5': {
    title: 'A transform inside a transform',
    beats: [
      { say: 'A hen lays $N$ eggs, with generating function $G(s) = E[s^N]$. Each egg hatches with chance $p$. How many chicks?' },
      { say: 'Read $G(s)$ as a chance: paint each egg red with chance $s$. Then $G(s)$ is the chance that all of them are red.' },
      { say: 'Now each egg has its own lottery first: it gives $X$ chicks, here 0 or 1, with generating function $H(s)$. For one egg, all its chicks are red with chance $H(s)$.' },
      { say: 'So every egg plays the red one with chance $H(s)$ instead of $s$. All chicks red: $G(H(s))$. The one function goes inside the other.' },
      { say: 'Here $H(s) = 1 - p + ps$. With $G(s) = e^{\\lambda(s - 1)}$ you get $e^{\\lambda p(s - 1)}$: again a Poisson law, now with mean $\\lambda p$.' },
      { say: 'Move $s$ and $p$. Follow the arrows: first through $H$, then through $G$.' },
    ],
    controls: [{ id: 's', label: '$s$', min: 0, max: 1, step: 0.05, value: 0.4 }, { id: 'p', label: '$p$', min: 0.1, max: 1, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      const S = stage(g), end = at(5), s = end > 0 ? knob(end, v.s, 0.9, 0.4) : 0.4, p = end > 0 ? v.p : 0.5, h = 1 - p + p * s, G = (x) => Math.exp(3 * (x - 1)), pic = 1 - Math.max(at(3), end), ch = Math.max(at(2), 0) * pic, red = [1, 0, 1, 1], kids = [1, 0, 1, 1];
      if (pic > 0) { S.dot(200, 40, 'yellow', pic * at(0), 10); red.forEach((r, i) => { const x = 80 + i * 80; S.line([[200, 52], [x, 92]], 'soft', pic * at(0), 1.2); S.circle(x, 108, 15, at(1) > 0 && ch === 0 && r ? 'red' : 'ink', pic * clamp(at(0) * 6 - i), at(1) > 0 && ch === 0 && r ? 0.8 : 0.12); range(0, kids[i] - 1).forEach((k) => { const y = 190, xx = x + (k - (kids[i] - 1) / 2) * 30; S.line([[x, 124], [xx, y - 10]], 'soft', ch, 1.2); S.circle(xx, y, 9, i === 2 ? 'soft' : 'red', ch, 0.75); }); }); S.say('N eggs', 24, 108, pic * at(0), 'soft', 13); S.say('chicks', 24, 190, ch, 'soft', 13); S.say('each one red with chance s', 200, 250, pic * at(1) * (1 - ch), 'red', 14, 'center'); S.say('one egg: all its chicks red has chance H(s)', 200, 250, ch, 'red', 14, 'center'); }
      const o = Math.max(at(3), end); if (o > 0) { const A = (x) => 34 + x * 130, B = (x) => 236 + x * 130, Y = (y) => 210 - y * 130; S.axis(34, 168, 210, [[A(0), '0'], [A(1), '1']], o); S.axis(236, 370, 210, [[B(0), '0'], [B(1), '1']], o); S.curve((x) => 1 - p + p * x, 0, 1, A, Y, 'green', o); S.curve(G, 0, 1, B, Y, 'blue', o); S.say('H', 40, 64, o, 'green', 16, 'left', true); S.say('G', 242, 64, o, 'blue', 16, 'left', true); S.dash([[A(s), 210], [A(s), Y(h)]], 'yellow', o, 2); S.dash([[A(s), Y(h)], [196, Y(h)], [196, 240], [B(h), 240], [B(h), 226]], 'yellow', o, 1.5); S.dash([[B(h), 210], [B(h), Y(G(h))]], 'yellow', o, 2); S.dot(A(s), Y(h), 'green', o, 6); S.dot(B(h), Y(G(h)), 'blue', o, 6); S.say(`s = ${fix(s)}`, A(s), 256, o, 'yellow', 13, 'center'); S.say(`H(s) = ${fix(h)}`, 34, 30, o, 'green', 15); S.say(`G(H(s)) = ${fix(G(h), 3)}`, 384, 30, o, 'yellow', 16, 'right', true); S.say(`G(s) = exp(3(s − 1)), so exp(${fix(3 * p, 1)}(s − 1))`, 200, 284, Math.max(at(4), end), 'pink', 14, 'center'); }
    },
  },
  '18.6': {
    title: 'What you can read off at three points',
    beats: [
      { say: 'The generating function $G(s) = \\sum_k P(X = k)\\,s^k$ packs a whole law into one curve. Where do you look for what?' },
      { say: 'At $s = 0$ only the first term survives: $G(0) = P(X = 0)$. At $s = 1$ everything adds up: $G(1) = 1$.' },
      { say: 'The slope at 1 is the mean, since $k s^{k-1}$ becomes $k$. Differentiate twice and you get $G\'\'(1) = E[X(X - 1)]$, a factorial moment.' },
      { say: 'From it comes the variance: $G\'\'(1) + G\'(1) - G\'(1)^2$.' },
      { say: 'At $s = -1$ the terms change sign: even values count $+1$, odd ones $-1$. So $G(-1) = P(\\text{even}) - P(\\text{odd})$, and $P(\\text{even}) = \\frac{1 + G(-1)}{2}$.' },
      { say: 'Two coins with the same chance of heads. Move it. When is an even number of heads as likely as an odd one?' },
    ],
    controls: [{ id: 'p', label: 'chance of heads', min: 0, max: 1, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = end > 0 ? knob(end, v.p, 0.7, 0.3) : 0.3, G = (x) => (1 - p + p * x) ** 2, X = (x) => 150 + x * 110, Y = (y) => 200 - y * 130, pr = [(1 - p) ** 2, 2 * p * (1 - p), p * p], sh = (b) => Math.max(at(b), end);
      s.axis(24, 280, 200, [[X(-1), '−1'], [X(0), '0'], [X(1), '1']]); s.line([[X(0), 200], [X(0), 44]], 'soft', 1, 1); s.curve(G, -1.1, 1.12, X, Y, 'blue', at(0)); s.dot(X(0), Y(G(0)), 'green', sh(1), 6); s.say('P(X = 0)', X(0) - 10, Y(G(0)) - 14, sh(1), 'green', 13, 'right'); s.dot(X(1), Y(1), 'yellow', sh(1), 6); const m = 2 * p; s.line([[X(0.45), Y(1 - m * 0.55)], [X(1.15), Y(1 + m * 0.15)]], 'yellow', sh(2), 2); s.say('slope: mean', X(1) - 8, Y(1) - 16, sh(2), 'yellow', 13, 'right'); s.dot(X(-1), Y(G(-1)), 'red', sh(4), 7);
      pr.forEach((q, k) => { const y = 60 + k * 26; s.say(`${k}`, 300, y, at(0), 'soft', 13, 'right'); s.bar(306, y + 8, Math.max(q * 80, 1), 16, k % 2 && sh(4) > 0 ? 'pink' : 'blue', at(0)); }); s.say('two coins', 306, 36, at(0), 'soft', 12); s.say(`mean ${fix(m)}`, 296, 146, sh(2), 'yellow', 14); s.say(`G″(1) = ${fix(2 * p * p)}`, 296, 168, sh(2), 'ink', 13); s.say(`variance ${fix(2 * p * p + m - m * m)}`, 296, 190, sh(3), 'ink', 13); s.say(`G(−1) = ${fix(G(-1))}`, 30, 252, sh(4), 'red', 15); s.say(`P(even) = ½(1 + ${fix(G(-1))}) = ${fix((1 + G(-1)) / 2)}`, 384, 252, sh(4), 'red', 14, 'right', true);
    },
  },
  '18.7': {
    title: 'Same moments, different laws',
    beats: [
      { say: 'Mean, spread, skewness and all the rest: does the endless list of moments $E[X^k]$ pin down the law? Usually, but not always.' },
      { say: 'The blue curve is the density of $e^Z$ with $Z$ normal: the log-normal law. All its moments are finite, but they grow at a frightening rate.' },
      { say: 'Multiply it by $1 + \\sin(2\\pi\\ln x)$. The new density wiggles around the old one. It’s plainly another law.' },
      { say: 'Yet for every whole $k$ the wiggle adds nothing to $E[X^k]$: in $\\ln x$ it is a sine against a bell, and the plus and minus parts cancel. All moments agree.' },
      { say: 'A safe case: if $E[e^{tX}]$ is finite for $t$ in a small stretch around 0, the moments do fix the law. For the log-normal that fails for every $t > 0$.' },
      { say: 'Move the size of the wiggle and see the first moments stay where they are.' },
    ],
    controls: [{ id: 'a', label: 'size of the wiggle', min: -1, max: 1, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? knob(end, v.a, -1, 1) : at(2), f = (x) => Math.exp(-(Math.log(x) ** 2) / 2) / (x * Math.sqrt(2 * Math.PI)), w = (x) => f(x) * (1 + a * Math.sin(2 * Math.PI * Math.log(x))), X = (x) => 40 + x * 80, Y = (y) => 210 - y * 130, two = Math.max(at(2), end), mom = [1, 2, 3].map((k) => Math.exp((k * k) / 2)), num = (k) => { let t = 0; const n = 400; for (let i = 0; i < n; i++) { const z = -8 + k + (16 * (i + 0.5)) / n; t += (Math.exp(k * z) * Math.exp((-z * z) / 2) * (1 + a * Math.sin(2 * Math.PI * z)) * 16) / n / Math.sqrt(2 * Math.PI); } return t; };
      const early = at(0) * (1 - at(1)) * (1 - end); ['E[X]', 'E[X²]', 'E[X³]', 'E[X⁴]', '…'].forEach((t, i) => s.say(t, 60 + i * 68, 110, clamp(early * 6 - i), 'yellow', 17, 'center')); s.say('the whole law?', 200, 160, early, 'ink', 16, 'center');
      const o = Math.max(at(1), end); s.axis(40, 384, 210, range(0, 4).map((k) => [X(k), String(k)]), o); s.curve(f, 0.02, 4.2, X, Y, 'blue', o, 3); if (two > 0) s.line(range(0, 400).map((i) => { const x = 0.03 + (i / 400) * 4.15; return [X(x), Math.max(6, Y(w(x)))]; }), 'red', two, 2.2); const m = Math.max(at(3), end); s.say('k', 40, 246, m, 'soft', 13); s.say('blue', 40, 264, m, 'blue', 13); s.say('red', 40, 282, m, 'red', 13); [1, 2, 3].forEach((k, i) => { s.say(String(k), 130 + i * 90, 246, m, 'soft', 13, 'center'); s.say(fix(mom[i]), 130 + i * 90, 264, m, 'blue', 14, 'center'); s.say(fix(num(k)), 130 + i * 90, 282, m, 'red', 14, 'center'); }); s.say('E[exp(tX)] is infinite for t > 0', 384, 40, at(4) * (1 - end), 'pink', 14, 'right');
    },
  },
  '18.8': {
    title: 'Moments out, and the law back again',
    beats: [
      { say: 'The characteristic function $\\varphi(t) = E[e^{itX}]$ exists for every law, since each arrow has length 1. What can you get out of it?' },
      { say: 'Near 0 it holds the moments: $\\varphi(t) = 1 + itE[X] - \\frac{t^2}{2}E[X^2] + \\cdots$. For a law with mean 0 the real part starts as a cap, bent by the variance.' },
      { say: 'So $\\varphi\'(0) = iE[X]$ and $\\varphi\'\'(0) = -E[X^2]$, if the moments exist. A sharp point at 0, as for the Cauchy law, says there is no mean.' },
      { say: 'And back: each $t$ hands you one wave, $\\varphi(t)\\cos(tx)$. Add up the waves over all $t$ and divide by $2\\pi$. That is the inversion formula.' },
      { say: 'With few waves you get a rough hill, with more the density itself. So $\\varphi$ holds everything: two laws with one $\\varphi$ are the same.' },
      { say: 'Move how far out you add up the waves.' },
    ],
    controls: [{ id: 't', label: 'waves up to $t$', min: 0.5, max: 6, step: 0.5, value: 1.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), back = Math.max(at(3), end), ph = (t) => Math.exp((-t * t) / 2), X = (t) => 200 + t * 44, Y = (y) => 200 - y * 130, o = 1 - back;
      if (o > 0) { s.axis(24, 376, 200, [-3, 0, 3].map((k) => [X(k), fix(k, 0)]), o); s.say('t', 382, 216, o, 'soft', 13); s.curve(ph, -4, 4, X, Y, 'blue', at(0), 3, { o }); s.curve((t) => 1 - (t * t) / 2, -1.55, 1.55, X, Y, 'yellow', at(1), 2.5, { o }); s.say('1 − t²/2', X(1.2), Y(0.82), at(1) * o, 'yellow', 14); s.curve((t) => Math.exp(-Math.abs(t)), -4, 4, X, Y, 'red', at(2), 2.5, { o }); s.say('Cauchy: a point at 0', 24, 36, at(2) * o, 'red', 14); s.say('normal: a smooth cap', 24, 56, at(1) * o, 'blue', 14); }
      if (back > 0) { const T = end > 0 ? knob(end, v.t, 6, 3) : mix(0.6, at(4) > 0 ? 4 : 2, at(4) > 0 ? at(4) : at(3)), A = (x) => 200 + x * 44, n = 60, inv = (x) => { let q = 0; for (let i = 0; i < n; i++) { const t = ((i + 0.5) * T) / n; q += (ph(t) * Math.cos(t * x) * T) / n; } return q / Math.PI; }, V = (y) => 220 - y * 300; range(1, 4).forEach((k) => s.line(range(0, 80).map((i) => { const x = -4 + i / 10; return [A(x), 60 - ph((k * T) / 4) * Math.cos((k * T * x) / 4) * 28]; }), ['green', 'pink', 'blue', 'soft'][k - 1], back * 0.8, 1.5)); s.say('some of the waves', 24, 20, back, 'soft', 12); s.axis(24, 376, 220, [-3, 0, 3].map((k) => [A(k), fix(k, 0)]), back); s.curve((x) => bell(x), -4, 4, A, V, 'blue', back, 2, { dash: true }); s.curve(inv, -4, 4, A, V, 'yellow', back, 3); s.say(`waves added up to t = ${fix(T, 1)}`, 200, 268, back, 'yellow', 14, 'center', true); }
    },
  },
};
