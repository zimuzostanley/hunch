// Chapters 19 to 24: ideas that questions asked for and no lesson showed.
import { C, Phi, bell, clamp, fix, knob, memo, mix, normals, pct, pool, range, stage, total } from './draw.js';

const binom = (n, k, p) => C(n, k) * p ** k * (1 - p) ** (n - k);
/** Standardised steps of a centred binomial against the bell: the largest gap between the two running totals. */
const gap = memo((n, p) => { const m = n * p, sd = Math.sqrt(n * p * (1 - p)); let F = 0, worst = 0; for (let k = 0; k <= n; k++) { const z = Phi((k - m) / sd); worst = Math.max(worst, Math.abs(z - F)); F += Math.exp(range(1, k).reduce((a, i) => a + Math.log((n - k + i) / i), 0) + k * Math.log(p) + (n - k) * Math.log(1 - p)); worst = Math.max(worst, Math.abs(F - z)); } return worst; });
const step = (d, P) => P[0].map((_, j) => total(d.map((x, i) => x * P[i][j])));
/** A node of a chain with its name, and an arrow between two nodes that stops at their rims. */
const link = (s, a, b, c, o, bend = 0, r = 22) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), n = [-dy / L, dx / L], p = range(0, 20).map((i) => { const t = i / 20, q = 4 * t * (1 - t) * bend; return [a[0] + dx * t + n[0] * q, a[1] + dy * t + n[1] * q]; }).filter(([x, y]) => Math.hypot(x - a[0], y - a[1]) > r + 2 && Math.hypot(x - b[0], y - b[1]) > r + 6); s.line(p.slice(0, -1), c, o, 2); const e = p.at(-2), f = p.at(-1); s.arrow([e[0] - (f[0] - e[0]) * 0.4, e[1] - (f[1] - e[1]) * 0.4], f, c, o, 2); };

export default {
  '19.4': {
    title: 'One side only: slide before you square',
    beats: [
      { say: 'Mean 0, variance 1. How likely can $X \\ge 2$ be? Chebyshev bounds both tails together: $\\frac{1}{4}$. For one side there is something better.' },
      { say: 'Cover the event with a parabola. $(x + c)^2$ divided by $(2 + c)^2$ is at least 1 from 2 onwards, and never negative.' },
      { say: 'So $P(X \\ge 2) \\le \\frac{E[(X + c)^2]}{(2 + c)^2} = \\frac{1 + c^2}{(2 + c)^2}$. With $c = 0$ that is Chebyshev’s $\\frac14$ again.' },
      { say: 'But $c$ is yours to choose. Slide it: the bound falls to $\\frac15$ at $c = \\frac12$, and rises again.' },
      { say: 'In general the best is $c = \\frac{\\sigma^2}{a}$, and $P(X - \\mu \\ge a) \\le \\frac{\\sigma^2}{\\sigma^2 + a^2}$. No better bound holds for all laws.' },
      { say: 'Move the shift for yourself, and the distance $a$.' },
    ],
    controls: [{ id: 'c', label: 'shift $c$', min: 0, max: 2, step: 0.1, value: 1.5, format: (x) => fix(x, 1) }, { id: 'a', label: 'distance $a$', min: 1, max: 3, step: 0.5, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : 2, c = end > 0 ? knob(end, v.c, 1 / a, 1.5) : at(3) > 0 ? (at(3) < 0.6 ? mix(0, 1.4, at(3) / 0.6) : mix(1.4, 0.5, (at(3) - 0.6) / 0.4)) : 0, X = (x) => 120 + x * 34, Y = (y) => 220 - y * 76, q = (x) => (x + c) ** 2 / (a + c) ** 2, B = (t) => (1 + t * t) / (a + t) ** 2, sh = Math.max(at(1), end), bd = Math.max(at(2), end);
      s.axis(20, 258, 220, [-2, 0].map((k) => [X(k), fix(k, 0)]).concat([[X(a), fix(a, a % 1 ? 1 : 0)]])); s.under((x) => bell(x) * 1.6, -2.9, 4, X, Y, 220, 'blue', 0.7 * at(0), 0.35); s.under((x) => bell(x) * 1.6, a, 4, X, Y, 220, 'red', at(0), 0.8); s.line([[X(-2.9), Y(0)], [X(a), Y(0)], [X(a), Y(1)], [X(4), Y(1)]], 'red', at(0), 2.5); s.say('1 on the event', X(4), Y(1) - 12, at(0) * (1 - sh), 'red', 13, 'right'); s.curve(q, Math.max(-2.9, -c - (a + c) * 1.55), Math.min(4, -c + (a + c) * 1.55), X, Y, 'yellow', sh, 3);
      const U = (t) => 286 + t * 48, V = (b) => 220 - b * 330; s.axis(280, 388, 220, [[U(0), '0'], [U(1), '1'], [U(2), '2']], bd); s.say('shift c', 388, 248, bd, 'soft', 12, 'right'); s.curve((t) => Math.min(B(t), 0.52), 0, 2.05, U, V, 'green', Math.max(at(3), end), 2.5); s.dot(U(c), V(Math.min(B(c), 0.52)), 'yellow', bd, 6); s.say(`bound ${fix(B(c), 3)}`, 388, 30, bd, 'yellow', 16, 'right', true); s.say(`best: ${fix(1 / (1 + a * a), 3)} at c = ${fix(1 / a)}`, 200, 278, Math.max(at(4), end), 'green', 14, 'center');
    },
  },
  '19.5': {
    title: 'Holding many averages at once',
    beats: [
      { say: 'One average of 0-1 results strays by more than $\\delta$ with chance at most $2e^{-2\\delta^2n}$. That is Hoeffding’s bound.' },
      { say: 'Now watch 20 averages at once, one for each method you compare. The chance that some one strays is at most the sum: 20 times as large.' },
      { say: 'How much more data do you need to make up for that? Not 20 times as much. The factor stands before an exponential.' },
      { say: 'Solve $2m e^{-2\\delta^2 n} = 0.05$: $n = \\frac{\\ln(40m)}{2\\delta^2}$. The number $m$ of averages sits inside a logarithm.' },
      { say: 'So 20 averages cost less than twice the data of one, and 1000 less than three times. This is why learning from data can compare thousands of rules.' },
      { say: 'Move the number of averages by its powers of ten.' },
    ],
    controls: [{ id: 'm', label: 'averages, power of 10', min: 0, max: 6, step: 1, value: 1 }, { id: 'd', label: 'allowed miss', min: 0.05, max: 0.2, step: 0.01, value: 0.1 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), d = end > 0 ? v.d : 0.1, need = (m, e = d) => Math.log(40 * m) / (2 * e * e), w = normals(195, 400), first = 1 - Math.max(at(2), end), cost = Math.max(at(2), end);
      if (first > 0) { const Y = (y) => 150 - y * 480, m = at(1) > 0 ? 20 : 1; s.box(30, Y(0.1), 340, 96, 'green', first, 0.12, 1); s.say('within δ', 366, Y(0.1) - 10, first, 'green', 13, 'right'); range(0, 19).forEach((j) => { const o = j === 0 ? at(0) : clamp(at(1) * 22 - j); let sum = 0, out = false; const p = range(1, 40).map((i) => { sum += (w[(j * 41 + i * 7 + 11) % 400] > 0 ? 0.5 : -0.5); const y = clamp((sum / i) * 0.55, -0.24, 0.24); if (i > 30 && Math.abs(y) > 0.1) out = true; return [30 + i * 8.5, Y(y)]; }); s.line(p, out ? 'red' : 'blue', first * o * (j ? 0.6 : 1), j ? 1.3 : 2.5); }); s.say(m > 1 ? 'some one strays: at most 20 times the bound' : 'one average, settling', 200, 284, first, m > 1 ? 'red' : 'blue', 14, 'center'); }
      if (cost > 0) { const X = (k) => 50 + k * 52, Y = (n) => 236 - (n / need(1e6)) * 176, k = end > 0 ? v.m : 1.301; s.axis(50, 380, 236, range(0, 6).map((j) => [X(j), ['1', '10', '100', '1000', '10⁴', '10⁵', '10⁶'][j]]), cost); s.say('number of averages', 380, 266, cost, 'soft', 12, 'right'); s.say('data needed', 24, 26, cost, 'soft', 12); s.line([[X(0), Y(need(1))], [X(0.85), 46]], 'red', cost * (1 - Math.max(at(3), end)), 2, { dash: true }); s.say('in proportion?', X(1), 60, cost * (1 - Math.max(at(3), end)), 'red', 13); const c = Math.max(at(3), end); s.line([[X(0), Y(need(1))], [X(6), Y(need(1e6))]], 'green', c, 3, { upto: c }); range(0, 6).forEach((j) => s.dot(X(j), Y(need(10 ** j)), 'green', c * clamp(c * 8 - j), 4)); s.dot(X(k), Y(need(10 ** k)), 'yellow', Math.max(at(4), end), 7); s.say(end > 0 ? `each needs n = ${Math.ceil(need(10 ** k))}` : '20: 1.8 times as much', end > 0 ? 200 : X(k) + 14, end > 0 ? 26 : Y(need(20)) + 18, Math.max(at(4), end), 'yellow', 15, 'left', true); s.say('1000: 2.9 times', X(3) + 12, Y(need(1000)) + 18, at(4) * (1 - end), 'yellow', 14); }
    },
  },
  '20.4': {
    title: 'The worst share is one half',
    beats: [
      { say: 'You poll $n$ people and don’t know the true share $p$. The spread of the result is $\\sqrt{\\frac{p(1-p)}{n}}$, but $p$ is just what you’re looking for.' },
      { say: 'Draw $p(1 - p)$: a rectangle with sides $p$ and $1 - p$. Its two sides always add up to 1.' },
      { say: 'Among all rectangles of one half-perimeter the square is largest. So $p(1 - p) \\le \\frac12 \\cdot \\frac12 = \\frac14$.' },
      { say: 'Use the worst case, and you are safe whatever $p$ is: the spread is at most $\\frac{1}{2\\sqrt n}$.' },
      { say: 'For a margin of two spreads, $\\frac{1}{\\sqrt n}$: 1000 people give about 3 points, and 4 times as many people halve that. The size of the country doesn’t enter.' },
      { say: 'Move $p$. Between 0.3 and 0.7 the worst case is nearly exact.' },
    ],
    controls: [{ id: 'p', label: '$p$', min: 0, max: 1, step: 0.05, value: 0.3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = end > 0 ? knob(end, v.p, 0.9, 0.3) : at(2) > 0 ? mix(0.15, 0.5, at(2)) : at(1) > 0 ? mix(0.5, 0.15, at(1)) : 0.3, rect = Math.max(at(1), end) * (1 - at(3) * (1 - end)) , S = 150;
      const pl = at(0) * (1 - at(1)) * (1 - end); range(0, 99).forEach((i) => s.dot(110 + (i % 20) * 9.5, 70 + Math.floor(i / 20) * 26, pool(204)[i] < 0.42 ? 'yellow' : 'soft', pl * clamp(at(0) * 110 - i), 4)); s.say('p = ?', 200, 230, pl, 'yellow', 20, 'center', true);
      if (rect > 0) { s.box(30, 210 - S * (1 - p), S * p, S * (1 - p), 'yellow', rect, 0.4); s.box(30, 210 - S / 2, S / 2, S / 2, 'soft', rect * Math.max(at(2), end), 0, 1); s.say(`p = ${fix(p)}`, 30 + (S * p) / 2, 226, rect, 'soft', 13, 'center'); s.say(`height 1 − p = ${fix(1 - p)}`, 30, 46, rect, 'soft', 13); const X = (x) => 226 + x * 150, Y = (y) => 210 - y * 480; s.axis(220, 384, 210, [[X(0), '0'], [X(0.5), '½'], [X(1), '1']], rect); s.curve((x) => x * (1 - x), 0, 1, X, Y, 'blue', rect, 2.5); s.dash([[220, Y(0.25)], [384, Y(0.25)]], 'red', Math.max(at(2), end), 1.5); s.dot(X(p), Y(p * (1 - p)), 'yellow', rect, 6); s.say(`area ${fix(p * (1 - p), 3)}`, 384, 52, rect, 'yellow', 15, 'right', true); s.say('at most ¼', 226, 78, Math.max(at(2), end), 'red', 13); s.say(`spread for n = 1000: ${fix(100 * Math.sqrt((p * (1 - p)) / 1000), 2)} points, worst 1.58`, 200, 270, end, 'ink', 13, 'center'); }
      const m = at(3) * (1 - end); if (m > 0) { const X = (n) => 50 + n * 0.078, Y = (y) => 230 - y * 1600; s.axis(50, 380, 230, [[X(1000), '1000'], [X(2000), '2000'], [X(4000), '4000']], m); s.curve((n) => 1 / Math.sqrt(n), 90, 4150, X, Y, 'red', m); s.say('margin 1/√n, for any p', 380, 60, m, 'red', 14, 'right'); [[1000, '3.2 points'], [4000, '1.6 points']].forEach(([n, t], i) => { const o = clamp(at(4) * 2 - i); s.dash([[X(n), 230], [X(n), Y(1 / Math.sqrt(n))]], 'yellow', o, 1.5); s.dot(X(n), Y(1 / Math.sqrt(n)), 'yellow', o, 6); s.say(t, X(n) + (i ? -4 : 8), Y(1 / Math.sqrt(n)) - 14, o, 'yellow', 14, i ? 'right' : 'left', true); }); s.say('people asked', 380, 262, m, 'soft', 12, 'right'); }
    },
  },
  '20.5': {
    title: 'Why the average is trapped for good',
    beats: [
      { say: 'The weak law: at each large $n$ the average is probably close. The strong law: one whole run stays close from some point on. How can one prove that?' },
      { say: 'If a run strays outside only finitely often, it is trapped. Borel and Cantelli: that’s certain when the chances of straying have a finite sum.' },
      { say: 'Chebyshev gives $\\frac{\\sigma^2}{n\\varepsilon^2}$. But $1 + \\frac12 + \\frac13 + \\cdots$ grows without end. Not enough.' },
      { say: 'So use the fourth power. In $E[S_n^4]$ almost all products have a factor alone, with mean 0. Only $X_i^4$ and pairs $X_i^2X_j^2$ are left: at most $Cn^2$ terms.' },
      { say: 'Then $P(|\\bar X_n| > \\varepsilon) \\le \\frac{Cn^2}{n^4\\varepsilon^4} = \\frac{C\'}{n^2}$. And $1 + \\frac14 + \\frac19 + \\cdots$ is finite. So the run is trapped.' },
      { say: 'Move the power $k$ in $\\frac{1}{n^k}$. Where does the total stop growing?' },
    ],
    controls: [{ id: 'k', label: 'power', min: 0.8, max: 2.4, step: 0.1, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), path = (1 - at(2)) * (1 - end), four = at(3) * (1 - at(4)) * (1 - end), sums = Math.max(at(2) * (1 - four), end), u = pool(205);
      if (path > 0) { const X = (n) => 30 + n * 1.7, Y = (y) => 140 - y * 170; s.box(30, Y(0.18), 345, 61, 'green', path, 0.14, 1); let S = 0; const pts = range(1, 200).map((n) => { S += u[n] < 0.5 ? 1 : -1; return [X(n), clamp(Y(S / n), 20, 262), Math.abs(S / n) > 0.18]; }); s.line(pts.map(([x, y]) => [x, y]), 'blue', path, 2.5, { upto: at(0) }); pts.forEach(([x, y, out], i) => { if (out && i > 2) s.dot(x, y, 'red', path * at(1), 3.5); }); s.say('outside only now and then, and then never', 200, 280, at(1) * path, 'red', 14, 'center'); s.say('from here on', 250, 28, at(1) * path, 'green', 14); }
      if (four > 0) { s.grid(6, 6, 36, 40, 34, 34, (i, j) => ({ c: i === j ? 'yellow' : 'green', fill: 0.45, t: i === j ? 'Xᵢ⁴' : 'X²X²', size: 11, o: clamp(four * 14 - i - j) }), four); s.say('left over:', 262, 90, four, 'ink', 15); s.say('about 3n²', 262, 116, four, 'green', 20, 'left', true); s.say('of the n⁴ products', 262, 142, four, 'ink', 14); s.say('all others average 0', 262, 176, four, 'soft', 13); }
      if (sums > 0) { const X = (n) => 40 + n * 8, Y = (y) => 236 - y * 38, vk = knob(end, v.k, 1.4, 2), list = end > 0 ? [[vk, vk > 1.001 ? 'green' : 'red']] : at(4) > 0 ? [[1, 'red'], [2, 'green']] : [[1, 'red']]; s.axis(40, 384, 236, [[X(10), '10'], [X(20), '20'], [X(40), '40']], sums); list.forEach(([k, c], j) => { let S = 0; const pts = [[X(0), 236]]; range(1, 42).forEach((n) => { S += n ** -k; pts.push([X(n), Math.max(Y(S), 16)]); s.bar(X(n) - 3, 236, 6, 38 * n ** -k, c, sums * 0.5); }); s.line(pts, c, sums, 3, { upto: end > 0 ? 1 : j ? at(4) : at(2) }); if (k > 1.001) { let Z = 0; for (let n = 1; n < 4000; n++) Z += n ** -k; Z += 4000 ** (1 - k) / (k - 1); if (Y(Z) > 14) { s.dash([[40, Y(Z)], [384, Y(Z)]], c, sums * (end > 0 ? 1 : at(4)), 1.5); s.say(`never above ${fix(Z)}`, 384, Y(Z) + 14, sums * (end > 0 ? 1 : at(4)), c, 14, 'right'); } else s.say(`the limit is ${fix(Z, 1)}, far up`, 384, 206, end, c, 13, 'right'); } else s.say(end > 0 ? 'grows without end' : '1 + ½ + ⅓ + …', 384, k < 1 ? 206 : end > 0 ? 206 : 46, sums, c, 14, 'right'); }); }
    },
  },
  '21.4': {
    title: 'How far off is the bell?',
    beats: [
      { say: 'Ten tosses of a loaded coin, $p = 0.2$. The steps are the true running total $F_n$, the curve is the bell’s. They differ. By how much at most?' },
      { say: 'Berry and Esseen: at no place by more than $\\frac{C\\rho}{\\sigma^3\\sqrt n}$, with $\\rho = E|X - \\mu|^3$ and $C$ below $\\frac12$. A guarantee for each $n$, not just “in the end”.' },
      { say: 'It shrinks like $\\frac{1}{\\sqrt n}$: 4 times the data, half the error. That is slow, and for coins it can’t be faster, since the steps themselves are that high.' },
      { say: 'And $\\frac{\\rho}{\\sigma^3}$ measures lopsidedness and heavy tails. A coin with $p = 0.05$ needs far more tosses than a fair one.' },
      { say: 'The promise is about the difference of chances. Far out, where the chance itself is one in a million, an error of 0.01 says nothing.' },
      { say: 'Move $n$ and $p$. Compare the largest gap with the guarantee.' },
    ],
    controls: [{ id: 'n', label: 'tosses', min: 4, max: 60, step: 4, value: 12 }, { id: 'p', label: '$p$', min: 0.05, max: 0.5, step: 0.05, value: 0.2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : Math.round(at(3) > 0 ? mix(40, 10, at(3)) : mix(10, 40, at(2))), p = end > 0 ? v.p : mix(0.2, 0.05, at(3)), m = n * p, sd = Math.sqrt(n * p * (1 - p)), X = (z) => 190 + z * 44, Y = (y) => 226 - y * 176, bound = (0.4748 * (1 - 2 * p * (1 - p))) / Math.sqrt(p * (1 - p) * n), G = gap(n, p); let F = 0; const pts = [[X(-3.7), Y(0)]]; let at0 = 0, z0 = 0, worst = 0;
      range(0, n).forEach((k) => { const z = (k - m) / sd, f = F; if (Math.abs(Phi(z) - F) > worst) { worst = Math.abs(Phi(z) - F); at0 = [F, Phi(z)]; z0 = z; } F += binom(n, k, p); if (Math.abs(Phi(z) - F) > worst) { worst = Math.abs(Phi(z) - F); at0 = [Phi(z), F]; z0 = z; } if (z < 3.8 && z > -3.7) pts.push([X(z), Y(f)], [X(z), Y(F)]); }); pts.push([X(4), Y(F)]);
      s.axis(24, 368, 226, [-3, 0, 3].map((k) => [X(k), fix(k, 0)])); s.line(pts, 'blue', at(0), 2.5, { upto: at(0) }); s.curve((z) => Phi(z), -3.7, 4, X, Y, 'yellow', at(0), 2); const b = Math.max(at(1), end); if (at0) s.line([[X(z0), Y(at0[0])], [X(z0), Y(at0[1])]], 'red', b, 6); s.say(`n = ${n}, p = ${fix(p)}`, 24, 26, 1, 'blue', 15, 'left', true); s.say(`largest gap ${fix(G, 3)}`, 24, 50, b, 'red', 14); s.say(`promised: at most ${fix(bound, 3)}`, 24, 72, b, 'green', 14); s.say('out here the promise is empty', 374, 262, at(4) * (1 - end), 'pink', 13, 'right'); s.arrow([350, 250], [350, 232], 'pink', at(4) * (1 - end), 2);
    },
  },
  '21.5': {
    title: 'Is the difference more than noise?',
    beats: [
      { say: 'Two groups, 100 people each. In one 52 say yes, in the other 40. Is there a real difference of 0.12?' },
      { say: 'Each share has its own bell, with standard error $\\sqrt{\\frac{p(1 - p)}{n}}$, here about 0.05.' },
      { say: 'For the difference the variances add, also though we subtract: $\\sqrt{0.05^2 + 0.05^2} = 0.07$. Noise on either side moves the gap.' },
      { say: 'So the gap of 0.12 is $\\frac{0.12}{0.07} = 1.7$ standard errors from 0. With no true difference, a gap this large in either direction comes up in 9% of studies.' },
      { say: 'Beware of a common shortcut: two error bars that overlap don’t prove “no difference”. The bar for the difference is only 1.4 times as long, not twice.' },
      { say: 'Move the group size and the gap. When does it leave the noise?' },
    ],
    controls: [{ id: 'n', label: 'people per group', min: 50, max: 600, step: 50, value: 100 }, { id: 'd', label: 'gap', min: 0, max: 0.2, step: 0.01, value: 0.12 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? v.n : 100, d = end > 0 ? knob(end, v.d, 0, 0.12) : 0.12, pa = 0.46 + d / 2, pb = 0.46 - d / 2, sa = Math.sqrt((pa * (1 - pa)) / n), sb = Math.sqrt((pb * (1 - pb)) / n), se = Math.hypot(sa, sb), z = d / se, X = (x) => 40 + (x - 0.22) * 680, W = (x) => 200 + x * 720, two = Math.max(at(1), end), df = Math.max(at(2), end);
      s.axis(30, 374, 120, [0.3, 0.4, 0.5, 0.6].map((k) => [X(k), fix(k, 1)])); [[pa, sa, 'blue'], [pb, sb, 'pink']].forEach(([m, e, c]) => { s.dot(X(m), 120, c, at(0), 6); const h = 3.2 * Math.min(1, 1); s.curve((x) => bell(x, m, e) * e * h, m - 3.2 * e, m + 3.2 * e, X, (y) => 120 - y * 56, c, two, 2.5); s.line([[X(m - 2 * e), 124 - 0], [X(m + 2 * e), 124]], c, at(4) * (1 - end), 4); }); s.say('two shares', 30, 22, at(0), 'soft', 13); s.arrow([X(pb) + 8, 149], [X(pa) - 8, 149], 'yellow', at(0) * (d > 0.03 ? 1 : 0), 2);
      s.axis(30, 374, 240, [-0.2, 0, 0.2].map((k) => [W(k), fix(k, 1)]), df); s.say('the difference, if there is none', 30, 164, df, 'soft', 13); const f = (x) => bell(x, 0, se) * se; s.under(f, d, Math.max(d, 0.236), W, (y) => 240 - y * 170, 240, 'red', Math.max(at(3), end), 0.7); s.under(f, -0.236, Math.min(-d, 0), W, (y) => 240 - y * 170, 240, 'red', Math.max(at(3), end), 0.7); s.curve(f, -0.236, 0.236, W, (y) => 240 - y * 170, 'green', df, 2.5); s.line([[W(d), 240], [W(d), 188]], 'yellow', Math.max(at(3), end), 2.5); s.say(`${fix(d)} ÷ ${fix(se, 3)} = ${fix(z, 1)}`, 380, 176, Math.max(at(3), end), 'yellow', 14, 'right', true); s.say(`as far out by chance: ${2 * (1 - Phi(z)) < 0.001 ? 'under 0.1%' : pct(2 * (1 - Phi(z)), 1)}`, 200, 280, Math.max(at(3), end), 'red', 14, 'center');
    },
  },
  '22.5': {
    title: 'Small on average means rarely large',
    beats: [
      { say: 'The errors $|X_n - X|$ get small on average: $E|X_n - X| \\to 0$. Does that mean $X_n \\to X$ in probability?' },
      { say: 'Yes, in one line, by Markov: $P(|X_n - X| > \\varepsilon) \\le \\frac{E|X_n - X|}{\\varepsilon}$. A small average has no room for many large errors.' },
      { say: 'Back it does not go. An error of $n$ with chance $\\frac1n$ is rare, so it tends to 0 in probability. Yet its average is 1 for ever.' },
      { say: 'Nor does “small on average” give “along every path”: blocks may keep passing over each point, ever narrower, and never stop.' },
      { say: 'But a subsequence does it. Pick $n_k$ with $E|X_{n_k} - X| \\le 4^{-k}$. The chances of an error above $2^{-k}$ are at most $2^{-k}$, a finite sum. So along $n_k$ almost every path settles.' },
      { say: 'Move $n$. Three quantities: the chance, the average, and the size of the rare error.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 20, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), spike = Math.max(at(2) * (1 - at(3)), end), blocks = Math.max(at(3), 0) * (1 - end), first = (1 - at(2)) * (1 - end);
      if (first > 0) { const w = normals(225, 40).map(Math.abs), k = mix(1, 0.32, at(0)), X = (i) => 34 + i * 8.6, Y = (y) => 210 - y * 60; s.axis(30, 380, 210, [], first); w.forEach((x, i) => { const y = Math.min(x * k, 2.6); s.bar(X(i), 210, 6, y * 60, y > 0.6 && at(1) > 0 ? 'red' : 'blue', first); }); s.dash([[30, Y(0.6)], [380, Y(0.6)]], 'yellow', first * at(1), 2); s.say('ε', 20, Y(0.6), first * at(1), 'yellow', 16, 'center'); s.line([[30, Y(0.8 * k)], [380, Y(0.8 * k)]], 'green', first, 2); s.say('green: the average error', 380, 100, first * (1 - at(1)), 'green', 13, 'right'); s.say('40 worlds, one bar each', 200, 240, first, 'soft', 13, 'center'); s.say('red bars ≤ 40 × average ÷ ε', 200, 268, first * at(1), 'red', 14, 'center'); }
      if (spike > 0) { const n = end > 0 ? v.n : mix(2, 14, at(2)), X = (x) => 40 + x * 300, Y = (y) => 220 - y * 9.4; s.axis(40, 344, 220, [[X(0), '0'], [X(1), '1']], spike); s.bar(X(0), 220, 300 / n, 9.4 * n, 'red', spike, 0.7); s.say(`chance 1/n = ${fix(1 / n)}`, 384, 60, spike, 'blue', 14, 'right'); s.say(`error n = ${fix(n, 0)}`, 384, 84, spike, 'red', 14, 'right'); s.say('average 1', 384, 112, spike, 'yellow', 17, 'right', true); s.say('the area stays 1', X(0), 256, spike, 'soft', 13); }
      if (blocks > 0) { let y = 34; [1, 2, 4, 8].forEach((m, r) => range(0, m - 1).forEach((j) => { const k = 2 ** r - 1 + j, o = clamp(at(3) * 16 - k), pick = at(4) > 0 && j === 0; s.box(60, y, 280, 11, 'soft', blocks * o * 0.4, 0.02, 1); s.bar(60 + (280 / m) * j, y + 11, 280 / m, 11, pick ? 'green' : 'pink', blocks * o * (at(4) > 0 && !pick ? 0.35 : 1)); if (j === m - 1) y += 4; y += 13; })); s.dash([[172, 30], [172, y]], 'yellow', blocks, 1.5); s.say('one world', 176, 20, blocks, 'yellow', 12); s.say(at(4) > 0.3 ? 'only the first of each round: settled' : 'hit again in every round', 200, 270, blocks, at(4) > 0.3 ? 'green' : 'pink', 14, 'center'); }
    },
  },
  '22.6': {
    title: 'Nothing may leak away to infinity',
    beats: [
      { say: '$X_n \\to X$ in probability. When do the averages follow, $E[X_n] \\to E[X]$? Not always.' },
      { say: 'The trouble is weight that runs away: $X_n = n$ with chance $\\frac1n$. Less and less chance, further and further out. The average stays 1, the limit has 0.' },
      { say: 'Put up a fence at height $K$. How much average lies beyond it? Here always 1, for every $n > K$, wherever you put the fence.' },
      { say: 'A family is uniformly integrable if one fence works for all: $E[|X_n|\\,;\\,|X_n| > K]$ is small for every $n$ at once. Then nothing can leak.' },
      { say: 'With it, convergence in probability gives $E|X_n - X| \\to 0$. And it is enough that $E[X_n^2] \\le C$ for all $n$: beyond the fence there is at most $\\frac CK$.' },
      { say: 'Move the fence and $n$. Red is the average beyond the fence.' },
    ],
    controls: [{ id: 'K', label: 'fence $K$', min: 1, max: 12, step: 1, value: 5 }, { id: 'n', label: '$n$', min: 1, max: 14, step: 1, value: 8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), K = end > 0 ? v.K : 5, n = end > 0 ? v.n : at(1) > 0 ? mix(2, 13, at(1)) : 2, X = (x) => 40 + x * 23, B1 = 120, B2 = 236, fen = Math.max(at(2), end), good = Math.max(at(3), end);
      s.say('leaks: n with chance 1/n', 40, 24, at(0), 'red', 13); s.axis(40, 384, B1, [0, 5, 10].map((k) => [X(k), String(k)])); s.bar(X(0) - 7, B1, 14, 74 * (1 - 1 / n), 'blue', at(0)); s.bar(X(n) - 7, B1, 14, Math.max((74 / n), 2), n > K && fen > 0 ? 'red' : 'yellow', at(0)); s.say(`1/${fix(n, 0)}`, X(n), B1 - 74 / n - 12, at(0), 'ink', 13, 'center'); s.say(`beyond: ${n > K ? '1.00' : '0.00'}`, 384, 24, fen, 'red', 14, 'right', true);
      const m = Math.min(n, 14), sd = 1 + 1 / m, f = (x) => Math.exp(-x / sd) / sd, tail = (K + sd) * Math.exp(-K / sd); s.say('one fence for all', 40, 152, good, 'green', 13); s.axis(40, 384, B2, [0, 5, 10].map((k) => [X(k), String(k)]), good); s.curve(f, 0, 13, X, (y) => B2 - y * 74, 'green', good, 2.5); s.under(f, K, 13, X, (y) => B2 - y * 74, B2, 'red', good, 0.8); s.say(`beyond: ${fix(tail, 3)}`, 384, 152, good, 'red', 14, 'right', true); s.dash([[X(K), 40], [X(K), B1]], 'pink', fen, 2.5); s.dash([[X(K), 166], [X(K), B2]], 'pink', good, 2.5); s.say(`K = ${K}`, X(K) + 6, 48, fen, 'pink', 13); s.say('E[X²] ≤ C gives: beyond ≤ C/K', 200, 276, at(4) * (1 - end), 'green', 14, 'center');
    },
  },
  '22.7': {
    title: 'You may put in an estimate',
    beats: [
      { say: '$Z_n = \\frac{\\bar X - \\mu}{\\sigma/\\sqrt n}$ goes to a standard normal. But nobody hands you $\\sigma$. May you put in the estimate $S$ instead?' },
      { say: 'Write it as a product: $\\frac{\\bar X - \\mu}{S/\\sqrt n} = Z_n \\cdot \\frac{\\sigma}{S}$. The first factor is spread like a bell. The second is a single number in the limit: 1.' },
      { say: 'Slutsky’s theorem: if $Z_n \\to Z$ in law and $A_n \\to a$, a constant, in probability, then $A_nZ_n \\to aZ$ and $Z_n + A_n \\to Z + a$.' },
      { say: 'Why must it be a constant? Then there’s nothing to be linked with. If both limits are random, their sum depends on how they hang together.' },
      { say: 'Example: $Y_n = -Z_n$ goes to a standard normal too, since the bell is symmetric. But $Z_n + Y_n = 0$, not a sum of two independent bells.' },
      { say: 'Move $n$. The histogram uses the estimated $S$, the curve is the bell.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 3, max: 40, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : at(2) > 0 ? 30 : 4, T = tstat(n), X = (x) => 200 + x * 40, Y = (y) => 220 - y * 400, hi = (1 - at(3)) * (1 - end) + end, A = at(1) * (1 - at(2)) * (1 - end), link2 = Math.max(at(3), 0) * (1 - end);
      if (hi > 0) { const b = Array(32).fill(0); T.t.forEach((x) => { const k = Math.floor((x + 4) * 4); if (k >= 0 && k < 32) b[k]++; }); const o = hi * (1 - A); b.forEach((c, i) => s.bar(X(-4 + i / 4) + 0.5, 220, 9, (c / T.t.length / 0.25) * 400, 'blue', o * Math.max(at(0), end), 0.6)); s.curve((x) => bell(x), -4, 4, X, Y, 'yellow', o * Math.max(at(0), end) >= 1 ? 1 : at(0), 2.5, { o }); s.axis(36, 364, 220, [-3, 0, 3].map((k) => [X(k), fix(k, 0)]), o); s.say(`n = ${n}, with S put in`, 30, 30, o, 'blue', 15, 'left', true); s.say(`beyond ±2: ${pct(BEYOND(n), 1)}`, 376, 30, o, 'red', 14, 'right'); s.say('bell: 4.6%', 376, 50, o, 'yellow', 13, 'right'); }
      if (A > 0) { s.say('Zₙ', 110, 60, A, 'blue', 18, 'center', true); s.say('σ/S', 290, 60, A, 'green', 18, 'center', true); s.curve((x) => bell(x), -3, 3, (x) => 110 + x * 26, (y) => 200 - y * 240, 'blue', A); s.say('×', 200, 150, A, 'ink', 24, 'center'); const r = tstat(30).r, b = Array(20).fill(0); r.forEach((x) => { const k = Math.floor((x - 0.5) * 20); if (k >= 0 && k < 20) b[k]++; }); b.forEach((c, i) => s.bar(230 + i * 6, 200, 5, (c / r.length) * 300 * A, 'green', A)); s.axis(226, 354, 200, [[290, '1']], A); s.axis(28, 192, 200, [[110, '0']], A); }
      if (link2 > 0) { const w = normals(227, 160), sec = at(4) > 0, X1 = (x) => 110 + x * 26, Y1 = (y) => 140 - y * 26; s.line([[24, 140], [196, 140]], 'soft', link2, 1); s.line([[110, 50], [110, 230]], 'soft', link2, 1); range(0, 79).forEach((i) => { const a = w[i], b = mix(w[i + 80], -a, at(4)); s.dot(X1(clamp(a, -3, 3)), Y1(clamp(b, -3, 3)), 'blue', link2, 2.8); s.dot(X1(clamp(a, -3, 3)) * 0 + 300 + clamp((a + b) * 18, -86, 86), 140 + ((i % 9) - 4) * 9, sec ? 'red' : 'green', link2, 3); }); s.say('Z and Y, each a bell', 110, 252, link2, 'blue', 13, 'center'); s.say(sec ? 'Z + Y is 0' : 'Z + Y', 300, 252, link2, sec ? 'red' : 'green', 14, 'center'); s.line([[214, 190], [386, 190]], 'soft', link2, 1); }
    },
  },
  '22.8': {
    title: 'When the slope is zero, and when it should be steady',
    beats: [
      { say: 'The delta method: close up, $g$ is a line, so $g(\\bar X)$ has spread $|g\'(\\mu)|\\frac{\\sigma}{\\sqrt n}$. But at the top of a hill the slope is 0. Then that says: no spread?' },
      { say: 'Go one step further. Near the top $g(\\bar X) \\approx g(\\mu) + \\frac12 g\'\'(\\mu)(\\bar X - \\mu)^2$. The error is a square: always on one side.' },
      { say: 'So its size is $\\frac{\\sigma^2}{n}$, not $\\frac{\\sigma}{\\sqrt n}$: much smaller. And its shape is no bell but a squared bell, a chi-squared law.' },
      { say: 'Another use. The spread of a Poisson count is $\\sqrt\\lambda$, so it changes with the level. That is a nuisance if you want to compare counts.' },
      { say: 'Choose $g$ so that slope times spread is constant: $g\'(\\lambda) = \\frac{1}{\\sqrt\\lambda}$, thus $g(x) = 2\\sqrt x$. Now every level has spread about 1.' },
      { say: 'Move the level $\\lambda$: left the raw count, right $2\\sqrt x$.' },
    ],
    controls: [{ id: 'l', label: 'level', min: 4, max: 36, step: 2, value: 10 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), hill = (1 - at(3)) * (1 - end), st = Math.max(at(3), end), w = normals(228, 300);
      if (hill > 0) { const X = (x) => 40 + (x + 1.5) * 80, Y = (y) => 60 + (1 - y) * 110, G = (x) => 1 - x * x; s.curve(G, -1.25, 1.25, X, Y, 'blue', at(0), 3, { o: hill }); s.line([[X(-0.9), Y(1)], [X(0.9), Y(1)]], 'yellow', hill * at(0) * (1 - 0.6 * at(1)), 2); s.say('slope 0', X(0.95), Y(1) - 4, hill * at(0), 'yellow', 13); w.slice(0, 60).forEach((z, i) => { const x = z * 0.3; s.dot(X(x), 252, 'soft', hill * clamp(at(0) * 70 - i), 2.6); s.dot(X(x), Y(G(x)), 'pink', hill * at(1), 2.8); s.dot(300, Y(G(x)), 'pink', hill * at(1), 2.8); }); s.say('average', X(0), 272, hill, 'soft', 13, 'center'); const b = Array(12).fill(0); w.forEach((z) => { const k = Math.floor((z * 0.3) ** 2 / 0.05); if (k < 12) b[k]++; }); b.forEach((c, i) => g.rect(306, Y(1) + i * 5.5, c * 0.42 * at(2), 5, { c: 'green', w: 0, fill: 0.8, o: hill * at(2) })); s.say('all on one side', 390, 44, hill * at(1), 'pink', 13, 'right'); }
      if (st > 0) { const lev = end > 0 ? [knob(end, v.l, 30, 10)] : [4, 16, 36], big = Math.max(at(4), end); const X = (x) => 24 + x * 3.1, U = (x) => 222 + (x - 1) * 11.6; s.axis(24, 196, 200, [[X(0), '0'], [X(25), '25'], [X(50), '50']], st); s.axis(216, 388, 200, [[U(4), '4'], [U(8), '8'], [U(12), '12']], big); lev.forEach((l, i) => { const c = ['blue', 'green', 'pink'][i]; s.curve((x) => bell(x, l, Math.sqrt(l)) * Math.sqrt(l), Math.max(0, l - 3 * Math.sqrt(l)), Math.min(55, l + 3 * Math.sqrt(l)), X, (y) => 200 - y * 230, c, st, 2.5); s.curve((x) => bell(x, 2 * Math.sqrt(l), 1), Math.max(1, 2 * Math.sqrt(l) - 3), Math.min(15, 2 * Math.sqrt(l) + 3), U, (y) => 200 - y * 230, c, big, 2.5); s.say(`±${fix(Math.sqrt(l), 1)}`, X(l), 94, st, c, 13, 'center'); s.say('±1.0', U(2 * Math.sqrt(l)), 94, big, c, 13, 'center'); }); s.say('the count x', 110, 236, st, 'soft', 13, 'center'); s.say('2√x', 302, 236, big, 'soft', 14, 'center'); s.say('spread grows with the level', 24, 50, st, 'ink', 13); s.say('spread stays 1', 250, 50, big, 'green', 13); }
    },
  },
  '23.4': {
    title: 'How often will it come back?',
    beats: [
      { say: 'A chain leaves its state, and comes back some day with chance $f$. If $f = 1$ it returns again and again. What if $f = 0.7$?' },
      { say: 'Each time it is home, the same game starts afresh: back with 0.7, gone for good with 0.3. The Markov property wipes the past.' },
      { say: 'So the number of visits is a waiting time for the first “gone”: geometric, with mean $\\frac{1}{1 - f}$. Here $\\frac{1}{0.3} = 3.3$.' },
      { say: 'The other way to count it: a visit at time $n$ has chance $p^{(n)}$, and averages add. So $\\sum_n p^{(n)} = \\frac{1}{1 - f}$.' },
      { say: 'That gives the test. Finite sum: $f < 1$, transient, only finitely many visits. Infinite sum: $f = 1$, recurrent, visits without end.' },
      { say: 'Move $f$ towards 1. The number of visits runs away.' },
    ],
    controls: [{ id: 'f', label: 'chance to return', min: 0, max: 0.95, step: 0.05, value: 0.7 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), f = knob(end, v.f, 0.95, 0.7), M = 1 / (1 - f), home = [70, 90], bars = Math.max(at(1), end);
      s.circle(home[0], home[1], 24, 'green', at(0), 0.4); s.say('home', home[0], home[1], at(0), 'ink', 13, 'center'); s.line(range(0, 30).map((i) => { const a = Math.PI + (i / 30) * 2 * Math.PI * 0.94; return [home[0] + 62 + 40 * Math.cos(a), home[1] + 0 + 34 * Math.sin(a) - 0]; }).filter(([x, y]) => Math.hypot(x - home[0], y - home[1]) > 27), 'blue', at(0), 2.5, { upto: at(0) }); s.say(`back: ${fix(f)}`, 182, 70, at(0), 'blue', 14); s.arrow([home[0] - 4, home[1] + 26], [home[0] - 4, home[1] + 62], 'red', at(0), 2.5); s.say(`gone: ${fix(1 - f)}`, 78, 146, at(0), 'red', 14);
      s.axis(40, 380, 262, [], bars); range(1, 12).forEach((k) => { const h = f ** (k - 1); s.bar(44 + (k - 1) * 28, 262, 24, 76 * h, 'blue', bars * clamp(bars * 13 - k)); if (k < 9) s.say(String(k), 56 + (k - 1) * 28, 274, bars, 'soft', 12, 'center'); }); s.say('chance of at least k visits', 380, 188, bars * (1 - Math.max(at(2), 0) * 0), 'soft', 12, 'right'); s.say(`visits on average ${fix(M, 1)}`, 384, 104, Math.max(at(2), end), 'yellow', 16, 'right', true); s.say('= sum of all p⁽ⁿ⁾', 384, 126, at(3), 'green', 14, 'right'); s.say('finite: transient', 384, 150, at(4), 'pink', 14, 'right');
    },
  },
  '23.5': {
    title: 'Where will it end? Ask the neighbours',
    beats: [
      { say: 'A mouse moves among rooms 1, 2 and 3 in a row, left or right with equal chance. Left of 1 is a trap, right of 3 is the cheese. What is its chance of cheese?' },
      { say: 'Name the unknowns: $h_1, h_2, h_3$, one for each start. At the ends it’s settled: $0$ at the trap, $1$ at the cheese.' },
      { say: 'Look one step ahead. From room 2 it is in 1 or 3 next, and then the same question starts there: $h_2 = \\frac12h_1 + \\frac12h_3$.' },
      { say: 'One equation per room. Each $h$ is the average of its neighbours, so they lie on a line: $\\frac14, \\frac12, \\frac34$.' },
      { say: 'The time until the end goes alike, with 1 added for the step: $t_2 = 1 + \\frac12t_1 + \\frac12t_3$. That gives $3, 4, 3$ steps.' },
      { say: 'Let the mouse smell the cheese: move the chance of a step to the right.' },
    ],
    controls: [{ id: 'p', label: 'step right', min: 0.2, max: 0.8, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), p = knob(end, v.p, 0.75, 0.5), q = 1 - p, r = q / p, h = [0, 1, 2, 3, 4].map((i) => (Math.abs(r - 1) < 1e-9 ? i / 4 : (1 - r ** i) / (1 - r ** 4))), t = [0, 1, 2, 3, 4].map((i) => (Math.abs(p - q) < 1e-9 ? i * (4 - i) : (4 * h[i] - i) / (p - q))), X = (i) => 56 + i * 72, known = Math.max(at(1), end), solved = Math.max(at(3), end);
      range(0, 4).forEach((i) => { s.box(X(i) - 28, 40, 56, 44, i === 0 ? 'red' : i === 4 ? 'yellow' : 'blue', at(0), 0.25); s.say(i === 0 ? 'trap' : i === 4 ? 'cheese' : String(i), X(i), 62, at(0), 'ink', 14, 'center'); }); const m = at(0) * (1 - known) * (1 - end); s.dot(X(2 + Math.round(1.4 * Math.sin(at(0) * 9))), 26, 'pink', m, 6);
      const two = at(2) * (1 - at(3)) * (1 - end); s.arrow([X(2) - 4, 92], [X(1) + 6, 92], 'green', two, 2.5); s.arrow([X(2) + 4, 92], [X(3) - 6, 92], 'green', two, 2.5); s.say('½', X(1.5), 104, two, 'green', 14, 'center'); s.say('½', X(2.5), 104, two, 'green', 14, 'center'); s.say('h₂ = ½ h₁ + ½ h₃', 200, 134, two, 'green', 17, 'center', true);
      const Y = (y) => 236 - y * 100; s.axis(28, 372, 236, [], known); range(0, 4).forEach((i) => { const edge = i % 4 === 0, o = edge ? known : solved; s.dash([[X(i), 236], [X(i), Y(h[i])]], 'soft', o, 1); s.dot(X(i), Y(h[i]), edge ? 'yellow' : 'green', o, 6); s.say(edge ? String(h[i]) : fix(h[i]), X(i) + (i === 4 ? 0 : 0), Y(h[i]) - 15, o, 'ink', 14, 'center'); if (!edge && solved < 1) s.say(`h${'₀₁₂₃₄'[i]}?`, X(i), 220, known * (1 - solved), 'soft', 14, 'center'); }); s.line(range(0, 4).map((i) => [X(i), Y(h[i])]), 'green', solved, 1.5, { upto: solved }); s.say('chance of cheese', 28, 122, known * (1 - two), 'green', 13); range(1, 3).forEach((i) => s.say(`${fix(t[i], 1)} steps`, X(i), 262, Math.max(at(4), end), 'pink', 14, 'center'));
    },
  },
  '23.6': {
    title: 'The beat is a common divisor',
    beats: [
      { say: 'A chain with two loops through one state: one takes 4 steps, one takes 6. After how many steps can it be back?' },
      { say: 'After 4, 6, 8, 10, 12, … Every return is made of fours and sixes. So all of them are even.' },
      { say: 'The greatest common divisor of all possible return times is the period. $\\gcd(4, 6) = 2$: the chain has a beat of 2.' },
      { say: 'It’s not the shortest loop: that has 4 steps, but the period is 2. And not every multiple need occur: 2 itself is missing.' },
      { say: 'Make one loop a step longer, 4 and 7, and the divisor is 1. From some time on every number of steps is possible: here from 18 on. Such a state is aperiodic.' },
      { say: 'Choose the two loops. Filled cells are possible return times.' },
    ],
    controls: [{ id: 'a', label: 'one loop', min: 2, max: 9, step: 1, value: 4 }, { id: 'b', label: 'other loop', min: 2, max: 9, step: 1, value: 6 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : 4, b = end > 0 ? v.b : at(4) > 0 ? 7 : 6, gcd = (x, y) => (y ? gcd(y, x % y) : x), d = gcd(a, b), ok = Array(41).fill(false); ok[0] = true; for (let i = 1; i <= 40; i++) ok[i] = (i >= a && ok[i - a]) || (i >= b && ok[i - b]);
      [[a, 'blue', -1], [b, 'pink', 1]].forEach(([n, c, side]) => { const R = 44, cx = 200 + side * (R + 6), cy = 66; range(0, n - 1).forEach((i) => { const th = side < 0 ? (2 * Math.PI * i) / n : Math.PI - (2 * Math.PI * i) / n, th2 = side < 0 ? (2 * Math.PI * (i + 1)) / n : Math.PI - (2 * Math.PI * (i + 1)) / n; s.line([[cx + R * Math.cos(th), cy + R * Math.sin(th)], [cx + R * Math.cos(th2), cy + R * Math.sin(th2)]], c, at(0) * clamp(at(0) * (n + 1) - i), 2.5); if (i) s.dot(cx + R * Math.cos(th), cy + R * Math.sin(th), c, at(0), 4.5); }); s.say(String(n), cx, cy, at(0), c, 18, 'center', true); }); s.dot(200, 66, 'yellow', at(0), 8);
      const o = end > 0 ? 0.4 + 0.6 * end : at(4) > 0 ? at(4) : at(1); s.grid(3, 12, 26, 132, 29, 32, (i, j) => { const n = i * 12 + j + 1, mul = n % d === 0; return { t: n, c: ok[n] ? 'green' : mul && Math.max(at(2), end) > 0 ? 'yellow' : 'soft', fill: ok[n] ? 0.65 : 0.04, o: clamp(o * 40 - n), size: 13 }; }, o); s.say(`period ${d}`, 26, 254, Math.max(at(2), end), 'yellow', 18, 'left', true); const miss = range(1, 36).filter((n) => n % d === 0 && !ok[n]); s.say(miss.length ? `multiples of ${d} that never occur: ${miss.slice(0, 5).join(', ')}${miss.length > 5 ? ', …' : ''}` : `every multiple of ${d} occurs`, 26, 280, Math.max(at(3), end), 'ink', 12);
    },
  },
  '23.7': {
    title: 'When may you join states?',
    beats: [
      { say: 'Weather with three states: sun, light rain, heavy rain. You only care whether it is dry or wet. May you join the two rains into one state?' },
      { say: 'From light rain the sun comes next with 0.4, from heavy rain with 0.4 too. The rest stays wet. So “wet” alone tells all you need: joined, it is again a chain.' },
      { say: 'The rule: every state in a group must have the same total chance of jumping into each other group. How they move inside the group doesn’t matter.' },
      { say: 'If light rain dries up with 0.6 but heavy rain with 0.2, then the chance after “wet” depends on which rain it was. And that depends on the past.' },
      { say: 'Two wet days in a row now make a heavy rain more likely, so the day before yesterday counts. The joined process has a memory.' },
      { say: 'Move the two chances. Only where they agree is the joined chain a chain.' },
    ],
    controls: [{ id: 'a', label: 'light rain to sun', min: 0.1, max: 0.9, step: 0.1, value: 0.6 }, { id: 'b', label: 'heavy rain to sun', min: 0.1, max: 0.9, step: 0.1, value: 0.2 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), a = end > 0 ? v.a : at(3) > 0 ? mix(0.4, 0.6, at(3)) : 0.4, b = end > 0 ? knob(end, v.b, v.a === v.b ? 0.9 : v.a, 0.2) : at(3) > 0 ? mix(0.4, 0.2, at(3)) : 0.4, S = [70, 116], L = [210, 60], H = [210, 172], same = Math.abs(a - b) < 0.01, P = [[0.5, 0.3, 0.2], [a, 1 - a - 0.5 * (1 - a), 0.5 * (1 - a)], [b, 0.4 * (1 - b), 0.6 * (1 - b)]];
      s.box(170, 24, 82, 186, same ? 'green' : 'red', Math.max(at(1), end), 0.08, 2); [[S, 'sun', 'yellow'], [L, 'light', 'blue'], [H, 'heavy', 'blue']].forEach(([p, t, c]) => { s.circle(p[0], p[1], 24, c, at(0), 0.35); s.say(t, p[0], p[1], at(0), 'ink', 13, 'center'); }); link(s, L, S, 'green', Math.max(at(1), end), 10, 24); link(s, H, S, 'green', Math.max(at(1), end), -10, 24); s.say(fix(a, 1), 122, 68, Math.max(at(1), end), 'green', 16, 'center', true); s.say(fix(b, 1), 122, 166, Math.max(at(1), end), 'green', 16, 'center', true);
      const after = (hist) => { let d = [0.4, 0.35, 0.25]; hist.forEach((w) => { d = w ? [0, d[1], d[2]] : [d[0], 0, 0]; const t = total(d); d = d.map((x) => x / t); d = step(d, P); }); return d[0]; }, o = Math.max(at(4), end), W1 = after([0, 1]), W2 = after([0, 1, 1, 1]); s.say('sun tomorrow after', 274, 52, o, 'soft', 12); s.say('sun, wet', 274, 84, o, 'ink', 13); s.say(fix(W1, 3), 384, 84, o, 'yellow', 15, 'right', true); s.say('three wet days', 274, 112, o, 'ink', 13); s.say(fix(W2, 3), 384, 134, o, 'yellow', 15, 'right', true); s.say(same ? 'the same: a chain' : 'not the same:', 274, 166, o, same ? 'green' : 'red', 13); s.say(same ? '' : 'it remembers', 274, 184, o, 'red', 13); s.say(same ? 'both rains lead to the sun alike: join them' : 'the two rains differ: joining loses something', 200, 250, Math.max(at(2), end), same ? 'green' : 'red', 14, 'center');
    },
  },
};
/** 1200 samples of size n: the ratio with the estimated spread, and sigma over S. */
/** The exact chance that a mean over its estimated error lands beyond ±2: a t law with n - 1 degrees of freedom, as an area under a power of the cosine. */
const BEYOND = memo((n) => { const f = (to) => { const h = to / 400; let a = 0; for (let i = 0; i < 400; i++) a += Math.cos((i + 0.5) * h) ** (n - 2); return a * h; }; return 1 - f(Math.atan(2 / Math.sqrt(n - 1))) / f(Math.PI / 2); });
const tstat = memo((n) => { const z = normals(2270 + n, 1200 * n), t = [], r = []; for (let i = 0; i < 1200; i++) { let a = 0, q = 0; for (let j = 0; j < n; j++) a += z[i * n + j]; a /= n; for (let j = 0; j < n; j++) q += (z[i * n + j] - a) ** 2; const S = Math.sqrt(q / (n - 1)); t.push((a * Math.sqrt(n)) / S); r.push(1 / S); } return { t, r }; });
