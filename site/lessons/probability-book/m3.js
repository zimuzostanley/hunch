// Chapters 13 to 17, third pass: sections that had problems but no picture of the idea.
import { C, PIX, bell, clamp, fix, memo, mix, pool, range, say, total, tour } from './tools.js';

const binom = (n, p, k) => C(n, k) * p ** k * (1 - p) ** (n - k);
const PAIR = memo((seed, r) => { const u = pool(seed), k = Math.sqrt(1 - r * r); return range(0, 239).map((i) => { const R = Math.sqrt(-2 * Math.log(u[i] || 1e-9)), t = 2 * Math.PI * u[900 + i], a = R * Math.cos(t); return [a, r * a + k * R * Math.sin(t)]; }); });

export default {
  '13.3': {
    title: 'Chance is volume under a surface',
    beats: [
      { say: 'Two random numbers at once: a point in a square. Its joint density is a surface over the square. Brighter means higher. Here $f(x, y) = x + y$.' },
      { say: 'Cut the square into small tiles. The chance of a tile is about height times area, $f(x, y)\\,dx\\,dy$: a thin tower.' },
      { say: 'The chance of a region is the total of its towers. All towers together make 1, and this fixes the constant in front of a density.' },
      { say: 'Add up the towers of one column. What remains depends only on $x$: the density of $X$ alone. Here it is $x + \\frac12$.' },
      { say: 'If the towers were a product, $g(x)h(y)$, each column would have the same shape. That is independence. Here the columns differ, so $X$ and $Y$ are tied.' },
      { say: 'With $n$ numbers there are $n$ directions, and nothing else changes. If they are independent copies, the joint density is a product: $f(x_1)f(x_2)\\cdots f(x_n)$. Move the corner.' },
    ],
    controls: [{ id: 'a', label: '$X$ at most', min: 0.1, max: 1, step: 0.1, value: 0.6 }, { id: 'b', label: '$Y$ at most', min: 0.1, max: 1, step: 0.1, value: 0.5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = 10, S = 200, ox = 34, oy = 232, a = end > 0 ? Math.round(10 * tour(end, v.a, 0.2)) / 10 : 0.6, b = end > 0 ? v.b : 0.5, cut = Math.max(at(1), end), reg = Math.max(at(2) * (1 - at(3)), end), col = Math.max(at(3) * (1 - end), 0), s = S / n;
      range(0, n - 1).forEach((i) => range(0, n - 1).forEach((j) => { const x = (i + 0.5) / n, y = (j + 0.5) / n, inn = x < a && y < b, gap = cut * 1.2; g.rect(ox + i * s + gap / 2, oy - (j + 1) * s + gap / 2, s - gap, s - gap, { c: inn && reg > 0 ? 'yellow' : col > 0 && i === 6 ? 'green' : 'blue', w: 0, fill: (0.08 + 0.42 * (x + y)) * clamp(at(0) * 21 - i - j) }); }));
      say(g, 'x', ox + S / 2, oy + 14, 1, 'soft', 13, 'center'); say(g, 'y', ox - 14, oy - S / 2, 1, 'soft', 13, 'center'); const X = 256; say(g, 'one tile:', X, 60, at(1) * (1 - at(2)) * (1 - end), 'soft', 13); say(g, 'height × 0.1 × 0.1', X, 80, at(1) * (1 - at(2)) * (1 - end), 'blue', 14, 'left', true); const P = (a * b * (a + b)) / 2; say(g, `yellow region`, X, 60, reg, 'soft', 13); say(g, `chance ${fix(P, 3)}`, X, 80, reg, 'yellow', 17, 'left', true); say(g, 'whole square: 1', X, 104, reg, 'soft', 13);
      const m = Math.max(at(3), end); if (m > 0) { g.line([[X, 232], [X + 120, 232]], { c: 'soft', w: 1.5, o: m }); range(0, n - 1).forEach((i) => { const h = ((i + 0.5) / n + 0.5) * 52 * m; g.rect(X + i * 12, 232 - h, 10, h, { c: i === 6 && !(end > 0) ? 'green' : 'blue', w: 0, fill: 0.75, o: m }); }); say(g, 'density of X alone', X, 248, m, 'soft', 12); } const t = at(4) * (1 - end); [2, 8].forEach((i, k) => { g.line(range(0, 9).map((j) => [X + 6 + ((i + 0.5) / n + (j + 0.5) / n) / ((i + 0.5) / n + 0.5) * 34 + k * 0, 124 - j * 7]), { c: ['yellow', 'pink'][k], w: 2.5, o: t }); }); say(g, 'columns at 0.25 and 0.85', X, 140, t, 'soft', 11);
      say(g, 'P(X ≤ a, Y ≤ b)', X, 128, end, 'soft', 12);
    },
  },
  '14.3': {
    title: 'The variance of a sum is a square of tiles',
    beats: [
      { say: 'Write $X$ and $Y$ as distances from their means. For $X + Y$, square the sum: a square with side $X + Y$, cut into four tiles.' },
      { say: 'Two tiles are $X^2$ and $Y^2$. The other two are both $XY$.' },
      { say: 'Average each tile. The corners become the variances, the other two the covariance: $\\operatorname{Var}(X+Y) = \\operatorname{Var}X + \\operatorname{Var}Y + 2\\operatorname{Cov}(X, Y)$.' },
      { say: 'More variables make more tiles: $n$ variances on the diagonal and $n(n-1)$ covariances beside it. This table is the covariance matrix.' },
      { say: 'Weights stretch the sides. In $aX + bY$ the tile $(X, Y)$ is counted $ab$ times. So covariance obeys the rules of a product, and a constant added changes nothing.' },
      { say: 'Move weights and covariance. The total can shrink a lot, but it is a mean square, so it never drops below 0.' },
    ],
    controls: [{ id: 'a', label: 'weight of $X$', min: -2, max: 2, step: 0.5, value: 1 }, { id: 'b', label: 'weight of $Y$', min: -2, max: 2, step: 0.5, value: 1 }, { id: 'c', label: 'covariance', min: -4, max: 4, step: 0.5, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? tour(end, v.a, -1) : mix(1, 2, at(4)), b = end > 0 ? v.b : mix(1, -1, at(4)), c = end > 0 ? v.c : 2, vx = 4, vy = 4, many = at(3) * (1 - at(4)) * (1 - end), avg = Math.max(at(2), end), ox = 40, oy = 40, S = 190, w = 0.55 * S;
      if (many < 1) { const o = 1 - many, T = [[0, 0, w, w, 'blue', 'X²', 'Var X', a * a * vx], [w, 0, S - w, w, 'yellow', 'XY', 'Cov', a * b * c], [0, w, w, S - w, 'yellow', 'XY', 'Cov', a * b * c], [w, w, S - w, S - w, 'green', 'Y²', 'Var Y', b * b * vy]]; T.forEach(([x, y, W, H, col, s1, s2, val], i) => { const seen = i === 0 || i === 3 ? at(1) : at(1), neg = val < -1e-9; g.rect(ox + x + 1, oy + y + 1, (W - 2) * clamp(at(0) * 2), (H - 2) * clamp(at(0) * 2), { c: neg ? 'red' : col, w: 1.5, fill: 0.12 + 0.5 * seen * (avg > 0.5 ? clamp(Math.abs(val) / 12) + 0.12 : 0.6), o }); say(g, avg > 0.5 ? s2 : s1, ox + x + W / 2, oy + y + H / 2 - (avg > 0.5 ? 10 : 0), o * seen, 'ink', 16, 'center', true); say(g, fix(val, 1), ox + x + W / 2, oy + y + H / 2 + 12, o * avg, neg ? 'red' : 'ink', 15, 'center'); }); say(g, 'X', ox + w / 2, 28, o, 'blue', 14, 'center'); say(g, 'Y', ox + (w + S) / 2, 28, o, 'green', 14, 'center'); say(g, 'X', 28, oy + w / 2, o, 'blue', 14, 'center'); say(g, 'Y', 28, oy + (w + S) / 2, o, 'green', 14, 'center'); const tot = a * a * vx + b * b * vy + 2 * a * b * c, X = 252; say(g, 'total', X, 70, o * avg, 'soft', 13); say(g, fix(tot, 1), X, 94, o * avg, 'pink', 24, 'left', true); const k = Math.max(at(4), end); say(g, `${fix(a, 1)} X ${b < -0.04 ? "−" : "+"} ${fix(Math.abs(b), 1)} Y`, X, 130, k, 'ink', 15, 'left', true); say(g, `${fix(a * a, 2)} · 4`, X, 156, k, 'blue', 13); say(g, `${fix(2 * a * b, 2)} · ${fix(c, 1)}`, X, 176, k, 'yellow', 13); say(g, `${fix(b * b, 2)} · 4`, X, 196, k, 'green', 13); }
      if (many > 0) { const n = 6, s = 32; range(0, n - 1).forEach((i) => range(0, n - 1).forEach((j) => g.rect(ox + j * s + 1, oy + i * s + 1, s - 2, s - 2, { c: i === j ? 'blue' : 'yellow', w: 1, fill: i === j ? 0.65 : 0.28, o: many * clamp(many * 12 - i - j + 1) }))); say(g, '6 variances', 252, 80, many, 'blue', 14, 'left', true); say(g, '30 covariances', 252, 104, many, 'yellow', 14, 'left', true); say(g, 'each pair comes twice', 252, 128, many, 'soft', 12); }
    },
  },
  '14.4': {
    title: 'Tied together, yet every rectangle cancels',
    beats: [
      { say: '$X$ is spread evenly on both sides of 0, and $Y = X^2$. If you know $X$, you know $Y$ exactly. A tighter tie isn’t possible.' },
      { say: 'Covariance averages the rectangles from the point of means to each point. Up right is positive.' },
      { say: 'But the point has a twin on the other side, at the same height. Its rectangle has the same size and the opposite sign.' },
      { say: 'Every point has a twin, so all rectangles cancel. The covariance is 0, and so is the correlation.' },
      { say: 'Covariance hears only “up when the other goes up”. Here $Y$ falls first and rises later, and the average hears silence. Independent gives covariance 0, but not the other way round.' },
      { say: 'Bend the curve’s balance: move the middle of $X$ away from 0. Now one side wins, and the covariance appears.' },
    ],
    controls: [{ id: 'm', label: 'middle of $X$', min: -0.6, max: 0.6, step: 0.1, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), m = end > 0 ? tour(end, v.m, 0.6) : 0, xs = range(0, 20).map((i) => m - 1.2 + 0.12 * i), my = total(xs.map((x) => x * x)) / 21, X = (x) => 200 + x * 78, Y = (y) => 226 - y * 60, one = at(1), two = at(2), all = Math.max(at(3), end), cov = total(xs.map((x) => (x - m) * (x * x - my))) / 21;
      g.line([[14, 226], [386, 226]], { c: 'soft', w: 1.5 }); g.line([[X(0), 232], [X(0), 22]], { c: 'soft', w: 1 }); const R = (x, o) => g.rect(Math.min(X(m), X(x)), Math.min(Y(my), Y(x * x)), Math.abs(X(x) - X(m)), Math.abs(Y(x * x) - Y(my)), { c: (x - m) * (x * x - my) > 0 ? 'blue' : 'red', w: 1, fill: 0.16, o }); xs.forEach((x) => R(x, all * 0.75)); if (!(all > 0.99)) { R(xs[19], one); R(xs[1], two); }
      xs.forEach((x, i) => g.dot([X(x), Y(x * x)], { c: 'yellow', r: 4.5, o: clamp(at(0) * 23 - i) })); g.dot([X(m), Y(my)], { c: 'green', r: 5, o: Math.max(one, end) }); say(g, 'green: the point of means', 200, 246, Math.max(one, end), 'green', 12, 'center'); { const o = at(4) * (1 - end); g.arrow([X(-1.5), 90], [X(-0.55), 176], { c: 'red', w: 3, upto: o, o }); g.arrow([X(0.55), 176], [X(1.5), 90], { c: 'blue', w: 3, upto: o, o }); say(g, 'falls', X(-1.6), 78, o, 'red', 13, 'center'); say(g, 'rises', X(1.6), 78, o, 'blue', 13, 'center'); } say(g, 'Y = X²', 380, 26, at(0), 'yellow', 15, 'right', true); say(g, `covariance ${fix(cov, 2)}`, 200, 272, all, Math.abs(cov) < 0.005 ? 'ink' : cov > 0 ? 'blue' : 'red', 17, 'center', true); say(g, 'blue +   red −', 20, 26, one, 'soft', 13);
    },
  },
  '15.3': {
    title: 'One step, then the same problem again',
    beats: [
      { say: 'A mouse is in a room with two doors. One leads out after 2 minutes. The other leads back to the same room after 5. It picks at random and forgets. How long until it is out?' },
      { say: 'Following every path never ends: out at once, back once, back twice, and so on.' },
      { say: 'Condition on the first choice instead. With the left door, the mean time is 2.' },
      { say: 'With the right door, 5 minutes are gone, and then the mouse is where it began. The time still to come has the same mean, $m$.' },
      { say: 'Average the two cases: $m = \\frac12 \\cdot 2 + \\frac12 (5 + m)$. The unknown stands on both sides, and that is what makes it solvable: $m = 7$.' },
      { say: 'This is the tower rule at work: average within each case, then over the cases. Move the chance and the length of the loop.' },
    ],
    controls: [{ id: 'p', label: 'chance of the way out', min: 0.1, max: 1, step: 0.05, value: 0.5 }, { id: 'b', label: 'minutes of the loop', min: 1, max: 10, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.2) : 0.5, b = end > 0 ? v.b : 5, m = (p * 2 + (1 - p) * b) / p, l = Math.max(at(2), end), q = Math.max(at(3), end), eq = Math.max(at(4), end);
      g.rect(160, 70, 80, 60, { c: 'soft', w: 2.5, fill: 0.08 }); say(g, 'room', 200, 86, 1, 'soft', 13, 'center'); g.arrow([160, 100], [60, 100], { c: 'green', w: 3, upto: clamp(at(0) * 2) }); say(g, 'out: 2 min', 104, 84, at(0), 'green', 13, 'center'); const loop = range(0, 40).map((i) => { const t = -Math.PI / 2 + (i / 40) * Math.PI; return [240 + 88 * Math.cos(t), 100 + 42 * Math.sin(t)]; }); g.line(loop, { c: 'red', w: 3, upto: clamp(at(0) * 2 - 1) }); g.arrow([252, 142], [240, 142], { c: 'red', w: 3, o: clamp(at(0) * 2 - 1) }); say(g, `back: ${b} min`, 336, 142, at(0), 'red', 13, 'center'); say(g, fix(p, 2), 148, 118, l, 'green', 13, 'right'); say(g, fix(1 - p, 2), 254, 72, q, 'red', 13);
      const run = at(1); let pos = [200, 112]; if (run > 0 && run < 1) { const k = run * 3.5, i = Math.floor(k), f = k - i; pos = i < 3 ? loop[Math.min(40, Math.round(f * 40))] : [mix(200, 70, f * 2), 100]; } g.dot(pos, { c: 'yellow', r: 7, o: at(0) }); const a = at(1) * (1 - at(2)) * (1 - end); ['2', '5 + 2', '5 + 5 + 2', '5 + 5 + 5 + 2'].forEach((s, i) => { say(g, s, 200, 176 + i * 22, a * clamp(at(1) * 5 - i), 'ink', 14, 'center'); say(g, `chance 1/${2 ** (i + 1)}`, 290, 176 + i * 22, a * clamp(at(1) * 5 - i), 'soft', 13); });
      const U = 7; g.rect(40, 176, 2 * U * 2 * l, 18, { c: 'green', w: 0, fill: 0.8, o: l }); say(g, 'way out: 2', 40, 166, l, 'green', 12); g.rect(40, 218, b * U * 2 * q, 18, { c: 'red', w: 0, fill: 0.8, o: q }); const w = Math.min(m * U * 2, 340 - b * U * 2); g.rect(40 + b * U * 2, 218, Math.max(0, w) * q, 18, { c: 'yellow', w: 0, fill: 0.7, o: q }); say(g, `loop: ${b}, and then the whole wait again`, 40, 208, q, 'red', 12); say(g, `m = ${fix(p, 2)} · 2 + ${fix(1 - p, 2)} · (${b} + m)`, 40, 264, eq, 'ink', 15); say(g, `m = ${fix(m, 1)}`, 372, 264, eq, 'yellow', 18, 'right', true);
    },
  },
  '16.3': {
    title: 'Fold the axis, and two strips land on one',
    beats: [
      { say: '$X$ has this density on both sides of 0. What is the density of $Y = X^2$?' },
      { say: 'Squaring folds the axis at 0. The left half lands on the right half: $-1.5$ and $1.5$ both become 2.25.' },
      { say: 'Take a thin strip of $Y$, just above $y$. It is filled from two strips of $X$: one near $\\sqrt y$, one near $-\\sqrt y$.' },
      { say: 'Each keeps its area, but not its width. Near $x$ squaring stretches by $2|x|$, so each height is divided by that.' },
      { say: 'Add both: $f_Y(y) = \\frac{f_X(\\sqrt y) + f_X(-\\sqrt y)}{2\\sqrt y}$. Forget a branch and half of the probability is missing.' },
      { say: 'Move $y$. Near 0 there is hardly any stretching, and the density shoots up.' },
    ],
    controls: [{ id: 'y', label: '$y$', min: 0.1, max: 5, step: 0.1, value: 2.2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), y = end > 0 ? tour(end, v.y, 0.2) : 2.2, f = (x) => 0.65 * bell(x, 0.7, 0.8) + 0.35 * bell(x, -1.3, 0.6), X = (x) => 200 + x * 62, H = (h) => 118 - h * 230, w = 0.12, Y = (t) => 30 + t * 62, H2 = (h) => 268 - Math.min(h, 1.15) * 96, s = Math.sqrt(y), t2 = Math.sqrt(y + 0.28), st = Math.max(at(2), end), fy = (t) => (f(Math.sqrt(t)) + f(-Math.sqrt(t))) / (2 * Math.sqrt(t)), fold = at(1); void w;
      g.line([[X(-3), 118], [X(3), 118]], { c: 'soft', w: 1.5 }); range(-3, 3).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 131, 1, 'soft', 12, 'center')); g.line(range(-60, 60).map((i) => [X(i / 20), H(f(i / 20))]), { c: 'blue', w: 3, upto: at(0) }); if (fold > 0) g.line(range(0, 60).map((i) => { const a = Math.PI * (1 - fold), x = i / 20; return [X(fold < 1 ? x * Math.cos(a) : x), H(f(-x)) - 0]; }), { c: 'pink', w: 2.5, o: fold * (1 - st * 0.6) });
      [[s, t2, 'blue'], [-t2, -s, 'pink']].forEach(([a, b, c]) => { g.poly([[X(a), 118], ...range(0, 6).map((i) => { const x = a + ((b - a) * i) / 6; return [X(x), H(f(x))]; }), [X(b), 118]], { c, w: 1, fill: 0.8, o: st }); }); const dn = Math.max(at(3), end); if (dn > 0) { g.line([[Y(0), 268], [Y(5.8), 268]], { c: 'soft', w: 1.5, o: dn }); range(0, 5).forEach((k) => say(g, String(k), Y(k), 281, dn, 'soft', 12, 'center')); const h1 = f(s) / 2 / s, h2 = f(-s) / 2 / s; g.rect(Y(y), H2(h1), 0.28 * 62, 268 - H2(h1), { c: 'blue', w: 1, fill: 0.8, o: dn }); g.rect(Y(y), H2(h1 + h2), 0.28 * 62, H2(h1) - H2(h1 + h2), { c: 'pink', w: 1, fill: 0.8, o: Math.max(at(4), end) }); g.arrow([X(s), 136], [Y(y) + 8, H2(h1 + h2) - 6], { c: 'blue', w: 1.5, o: dn * 0.7 }); g.arrow([X(-s), 136], [Y(y) + 8, H2(h1 + h2) - 6], { c: 'pink', w: 1.5, o: Math.max(at(4), end) * 0.7 }); }
      const cu = Math.max(at(4), end); g.line(range(1, 116).map((i) => [Y(i * 0.05), H2(fy(i * 0.05))]), { c: 'yellow', w: 2.5, upto: cu }); say(g, `f(y) = ${fix(fy(y), 2)}`, 388, 42, cu, 'yellow', 15, 'right', true); say(g, 'density of X', 388, 24, at(0), 'blue', 13, 'right'); say(g, 'density of Y = X²', 40, 284 - 126, 0 * cu, 'soft', 12, 'right');
    },
  },
  '16.4': {
    title: 'A bell on a stretched scale',
    beats: [
      { say: 'Many small random factors multiply: growth, wear, prices. Their logarithms add, so the logarithm $X$ is nearly normal. The product is $Y = e^X$.' },
      { say: 'Equal steps in $X$ become growing steps in $Y$: 0, 1, 2 become 1, 2.7, 7.4. The axis is stretched more and more to the right.' },
      { say: 'Carry each strip across. Strips on the right get wide and low, those on the left narrow and tall. The bell becomes lopsided.' },
      { say: 'At $y$ the stretching factor is $e^x = y$. So divide by it: $f_Y(y) = \\frac{1}{y}\\,\\varphi(\\ln y)$. This is the lognormal density.' },
      { say: 'Order survives stretching, so the middle value goes to $e^0 = 1$. Averages don’t: the long right tail pulls the mean up to $e^{\\sigma^2/2}$.' },
      { say: 'Move $\\sigma$. The median stays at 1 while the mean runs away.' },
    ],
    controls: [{ id: 's', label: '$\\sigma$', min: 0.2, max: 1.4, step: 0.1, value: 0.8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, 1.4) : 0.8, X = (x) => 200 + x * 60, U = (y) => 26 + y * 44, H = (h) => 96 - h * Math.min(130, 86 / bell(0, 0, s)), H2 = (h) => 262 - h * Math.min(92, 118 / (bell(0, 0, s) * Math.exp((s * s) / 2))), st = Math.max(at(1), end), ca = Math.max(at(2), end), fo = Math.max(at(3), end), me = Math.max(at(4), end), W = 0.4, col = (i) => ['blue', 'green'][((i % 2) + 2) % 2];
      g.line([[X(-3), 96], [X(3), 96]], { c: 'soft', w: 1.5 }); range(-3, 3).forEach((k) => say(g, String(k).replace('-', '−'), X(k), 108, 1, 'soft', 12, 'center')); g.line(range(-60, 60).map((i) => [X(i / 20), Math.max(4, H(bell(i / 20, 0, s)))]), { c: 'blue', w: 3, upto: at(0) }); g.line([[U(0), 262], [U(8.2), 262]], { c: 'soft', w: 1.5, o: st }); range(0, 8).forEach((k) => say(g, String(k), U(k), 276, st, 'soft', 12, 'center')); [-2, -1, 0, 1, 2].forEach((x) => g.line([[X(x), 116], [U(Math.exp(x)), 254]], { c: 'yellow', w: 1.5, o: st * (1 - 0.65 * ca) }));
      range(-7, 6).forEach((i) => { const a = i * W, b = a + W, h = bell(a + W / 2, 0, s); g.rect(X(a), Math.max(4, H(h)), W * 60, 96 - Math.max(4, H(h)), { c: col(i), w: 0, fill: 0.45, o: ca }); const ya = Math.exp(a), yb = Math.exp(b), hy = (h * W) / (yb - ya); if (yb < 8.4) g.rect(U(ya), H2(hy), (yb - ya) * 44, 262 - H2(hy), { c: col(i), w: 0, fill: 0.55, o: clamp(ca * 14 - i - 7) }); }); g.line(range(1, 164).map((i) => { const y = i * 0.05; return [U(y), H2(bell(Math.log(y), 0, s) / y)]; }), { c: 'yellow', w: 2.8, upto: fo }); const m = Math.exp((s * s) / 2); g.line([[U(1), 262], [U(1), 150]], { c: 'green', w: 2, dash: true, o: me }); g.line([[U(m), 262], [U(m), 166]], { c: 'red', w: 2, dash: true, o: me }); say(g, 'median 1', 306, 160, me, 'green', 14, 'right', true); say(g, `mean ${fix(m, 2)}`, 306, 180, me, 'red', 14, 'right', true);
    },
  },
  '16.5': {
    title: 'Slanted tiles and the determinant',
    beats: [
      { say: 'A point $(X, Y)$ falls evenly on a square. Then its coordinates are mixed: $U = 2X + Y$, $V = X + 2Y$. Where does it land, and how densely?' },
      { say: 'A mixing rule like this moves the whole grid. Each small tile becomes a slanted tile, and all of them in the same way.' },
      { say: 'The tile’s sides are the columns $(2, 1)$ and $(1, 2)$. Its area is the determinant: $2 \\cdot 2 - 1 \\cdot 1 = 3$ times the old one.' },
      { say: 'The points inside a tile stay inside it. The same probability now covers three times the area, so the density is a third.' },
      { say: 'For curved maps the tiles differ from place to place, but tiny ones are still slanted squares. So divide by $|\\det J|$ there, with $J$ the matrix of slopes. In one dimension this was the slope alone.' },
      { say: 'Move the mixing. When the columns point the same way the tile is flat: all points on one line, and no density at all.' },
    ],
    controls: [{ id: 'a', label: 'share of $Y$ in $U$', min: -1, max: 2, step: 0.25, value: 1 }, { id: 'b', label: 'share of $X$ in $V$', min: -1, max: 2, step: 0.25, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), b = end > 0 ? tour(end, v.a, -1) : 1, c = end > 0 ? v.b : 1, M = [2, b, c, 2], t = end > 0 ? 1 : at(1), det = M[0] * M[3] - M[1] * M[2], s = 48, O = [100, 206], N = [mix(1, M[0], t), mix(0, M[1], t), mix(0, M[2], t), mix(1, M[3], t)], P = (x, y) => [O[0] + (N[0] * x + N[1] * y) * s, O[1] - (N[2] * x + N[3] * y) * s], u = pool(1651), tile = Math.max(at(2), end);
      g.line([[14, O[1]], [386, O[1]]], { c: 'soft', w: 1 }); g.line([[O[0], 8], [O[0], 290]], { c: 'soft', w: 1 }); range(0, 5).forEach((i) => { g.line([P(i / 5, 0), P(i / 5, 1)], { c: 'blue', w: 1.3, o: 0.8 * at(0) }); g.line([P(0, i / 5), P(1, i / 5)], { c: 'blue', w: 1.3, o: 0.8 * at(0) }); }); range(0, 299).forEach((i) => g.dot(P(u[i], u[500 + i]), { c: 'yellow', r: 1.7, o: 0.8 * clamp(at(0) * 310 - i) })); g.poly([P(0.4, 0.4), P(0.6, 0.4), P(0.6, 0.6), P(0.4, 0.6)], { c: 'red', w: 2, fill: 0.45, o: tile }); g.arrow(P(0, 0), P(1, 0), { c: 'green', w: 3, o: tile }); g.arrow(P(0, 0), P(0, 1), { c: 'pink', w: 3, o: tile });
      say(g, `area factor ${fix(Math.abs(det), 2)}`, 388, 232, tile, 'red', 16, 'right', true); const d = Math.max(at(3), end); say(g, Math.abs(det) < 1e-9 ? 'flat: no density' : `density 1 ÷ ${fix(Math.abs(det), 2)} = ${fix(1 / Math.abs(det), 2)}`, 388, 256, d, 'yellow', 14, 'right', true); g.tex('f_{U,V} = \\frac{f_{X,Y}}{|\\det J|}', [330, 284], { size: 14, o: Math.max(at(4), end) });
    },
  },
  '16.6': {
    title: 'One point here, the rest on their sides',
    beats: [
      { say: 'Five points fall on the unit line, evenly and independently. What is the density of the second smallest at $x = 0.3$?' },
      { say: 'For it to be here, one point must lie in the tiny gap $dx$ at $x$. Its chance is $dx$.' },
      { say: 'One other point must be to the left, each with chance 0.3. The remaining three are on the right, each with chance 0.7.' },
      { say: 'Who plays which part? 5 choices for the one in the gap, then $\\binom41 = 4$ for the one on the left: 20 castings.' },
      { say: 'Multiply: $20 \\cdot 0.3 \\cdot 0.7^3 \\approx 2.06$. In general $\\frac{n!}{(k-1)!\\,(n-k)!}\\,x^{k-1}(1-x)^{n-k}$, which is a beta density.' },
      { say: 'Move the rank and $x$. The hills of neighbouring ranks overlap, and their means stand at equal gaps.' },
    ],
    controls: [{ id: 'k', label: 'rank', min: 1, max: 5, step: 1, value: 2 }, { id: 'x', label: '$x$', min: 0.05, max: 0.95, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? Math.round(v.k) : 2, x = end > 0 ? tour(end, v.x, 0.8) : 0.3, X = (t) => 30 + t * 340, f = (j, t) => 5 * C(4, j - 1) * t ** (j - 1) * (1 - t) ** (5 - j), Y = (h) => 236 - h * 21.5, pts = [0.14, 0.3, 0.52, 0.71, 0.88], gap = Math.max(at(1), end), si = Math.max(at(2), end), w = Math.max(at(4), end);
      g.line([[X(0), 62], [X(1), 62]], { c: 'soft', w: 3 }); if (end > 0) { range(1, k - 1).forEach((i) => g.dot([X((x * i) / k), 62], { c: 'green', r: 6 })); g.dot([X(x), 62], { c: 'yellow', r: 7 }); range(1, 5 - k).forEach((i) => g.dot([X(x + ((1 - x) * i) / (6 - k)), 62], { c: 'pink', r: 6 })); } else pts.forEach((p, i) => g.dot([X(p), 62], { c: gap > 0.5 && i === 1 ? 'yellow' : si > 0.5 ? (i < 1 ? 'green' : 'pink') : 'ink', r: 6, o: clamp(at(0) * 6 - i) })); g.rect(X(x) - 5, 44, 10, 36, { c: 'yellow', w: 1.5, fill: 0.15, o: gap }); say(g, 'dx', X(x), 33, gap, 'yellow', 13, 'center'); say(g, `${k - 1} on the left: ${fix(x, 2)} each`, 30, 98, si, 'green', 13); say(g, `${5 - k} on the right: ${fix(1 - x, 2)} each`, 370, 98, si, 'pink', 13, 'right'); say(g, `${5 * C(4, k - 1)} castings`, 200, 116, Math.max(at(3), end), 'ink', 14, 'center', true);
      g.line([[X(0), 236], [X(1), 236]], { c: 'soft', w: 1.5, o: w }); if (end > 0) range(1, 5).forEach((j) => { g.line(range(0, 60).map((i) => [X(i / 60), Math.max(126, Y(f(j, i / 60)))]), { c: 'soft', w: 1.5, o: end * 0.7 }); g.dot([X(j / 6), 236], { c: j === k ? 'yellow' : 'soft', r: 4, o: end }); }); g.line(range(0, 60).map((i) => [X(i / 60), Math.max(126, Y(f(k, i / 60)))]), { c: 'yellow', w: 3, upto: w }); g.line([[X(x), 236], [X(x), Math.max(126, Y(f(k, x)))]], { c: 'red', w: 2, o: w }); say(g, `density ${fix(f(k, x), 2)}`, 370, 262, w, 'red', 16, 'right', true); say(g, `rank ${k} of 5`, 30, 262, w, 'yellow', 15, 'left', true);
    },
  },
  '17.2': {
    title: 'Some families stay together when added',
    beats: [
      { say: 'Successes in 5 tries, plus successes in 7 more tries of the same kind. Put the rows end to end: successes in 12 tries. Binomial plus binomial is binomial.' },
      { say: 'This works only because all 12 tries have the same chance. With 0.2 in one row and 0.7 in the other there is no single row that fits.' },
      { say: 'Poisson counts are such rows cut infinitely fine, so they join as well. Two independent streams with means 2 and 3 make one with mean 5.' },
      { say: 'Waiting times join end to end too. The wait for 2 events, then for 3 more, is the wait for 5, if the rate is the same: gamma plus gamma.' },
      { say: 'Normals always join, whatever their means and variances. Both simply add.' },
      { say: 'Whole families can keep their shape or lose it. For two rows with different chances, compare the true sum (blue) with the best single binomial (yellow marks).' },
    ],
    controls: [{ id: 'p', label: 'chance in row 1', min: 0.05, max: 0.95, step: 0.05, value: 0.2 }, { id: 'q', label: 'chance in row 2', min: 0.05, max: 0.95, step: 0.05, value: 0.9 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), R1 = [1, 0, 0, 1, 0], R2 = [0, 1, 0, 0, 1, 0, 0], s = 26, a = at(0) * (1 - at(2)) * (1 - end), clash = at(1), join = clamp(at(0) * 2 - 1); if (a > 0) { R1.forEach((x, i) => g.rect(20 + i * s, 60, s - 3, s - 3, { c: 'blue', w: 1.5, fill: x ? 0.8 : 0.05, o: a })); R2.forEach((x, i) => g.rect(mix(190, 20 + 5 * s, join) + 22 * clash + i * s, 60, s - 3, s - 3, { c: clash > 0.5 ? 'red' : 'blue', w: 1.5, fill: x ? 0.8 : 0.05, o: a })); say(g, clash > 0.5 ? 'chance 0.2' : '5 tries', 20, 46, a, 'blue', 14); say(g, clash > 0.5 ? 'chance 0.7' : '7 tries', mix(190, 20 + 5 * s, join) + 22 * clash, 46, a, clash > 0.5 ? 'red' : 'blue', 14); say(g, clash > 0.5 ? 'not one row of equal tries' : '12 tries, 4 successes', 20, 112, a * join, clash > 0.5 ? 'red' : 'yellow', 15, 'left', true); }
      const u = pool(1720), b = at(2) * (1 - at(4)) * (1 - end); if (b > 0) { const A = [0.18, 0.61], B = [0.3, 0.45, 0.83]; [[A, 'blue', 56, 'mean 2'], [B, 'green', 92, 'mean 3']].forEach(([L, c, y, t]) => { g.line([[80, y], [380, y]], { c: 'soft', w: 1.5, o: b }); say(g, t, 14, y, b, c, 13); L.forEach((x) => { g.dot([80 + 300 * x, mix(y, 128, clamp(at(2) * 2 - 1))], { c, r: 6, o: b }); }); }); g.line([[80, 128], [380, 128]], { c: 'soft', w: 1.5, o: b }); say(g, 'mean 5', 14, 128, b, 'yellow', 13, 'left', true); } void u;
      const w = at(3) * (1 - at(4)) * (1 - end); if (w > 0) { let x = 20; [38, 62, 25, 80, 50].forEach((d, i) => { g.rect(x, 180, d - 2, 24, { c: i < 2 ? 'blue' : 'green', w: 0, fill: 0.75, o: w * clamp(at(3) * 6 - i) }); x += d; }); say(g, 'wait for 2', 20, 168, w, 'blue', 13); say(g, 'wait for 3 more', 122, 168, w, 'green', 13); say(g, 'one wait for 5 events', 20, 222, w, 'yellow', 14, 'left', true); }
      const n = at(4) * (1 - end); if (n > 0) { const X = (t) => 40 + t * 32; g.line([[20, 210], [384, 210]], { c: 'soft', w: 1.5, o: n }); [[2.5, 0.8, 'blue'], [4, 1.2, 'green'], [6.5, Math.sqrt(0.64 + 1.44), 'yellow']].forEach(([m, sd, c], i) => { g.line(range(0, 107).map((k) => [X(k / 10), 210 - bell(k / 10, m, sd) * 260]), { c, w: 3, upto: clamp(at(4) * 3 - i) }); say(g, `${m}, ${fix(sd * sd, 2)}`, X(m), 210 - bell(0, 0, sd) * 260 - 12, n * clamp(at(4) * 3 - i), c, 13, 'center', true); }); say(g, 'mean, variance', 20, 236, n, 'soft', 12); }
      if (end > 0) { const p = tour(end, v.p, 0.6), q = v.q, N = 12, f = range(0, N).map((k) => total(range(0, 5).map((i) => (k - i >= 0 && k - i <= 7 ? binom(5, p, i) * binom(7, q, k - i) : 0)))), m = (5 * p + 7 * q) / 12, h = range(0, N).map((k) => binom(N, m, k)), top = Math.max(...f, ...h); f.forEach((y, k) => { g.rect(18 + k * 28, 220 - (y / top) * 160, 24, (y / top) * 160, { c: 'blue', w: 0, fill: 0.75, o: end }); g.line([[17 + k * 28, 220 - (h[k] / top) * 160], [43 + k * 28, 220 - (h[k] / top) * 160]], { c: 'yellow', w: 2.5, o: end }); say(g, String(k), 30 + k * 28, 234, end, 'soft', 12, 'center'); }); const va = 5 * p * (1 - p) + 7 * q * (1 - q); say(g, `variance ${fix(va, 2)}, single binomial ${fix(12 * m * (1 - m), 2)}`, 200, 266, end, Math.abs(p - q) < 0.01 ? 'green' : 'ink', 14, 'center'); }
    },
  },
};
