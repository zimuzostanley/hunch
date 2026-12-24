// Chapters 10 to 14: ideas that questions asked for and no lesson showed.
import { Phi, bell, clamp, fix, hist, bins, knob, memo, mix, normals, pct, pool, range, stage, total } from './draw.js';

const pairs = memo((seed, n) => { const a = normals(seed, n), b = normals(seed + 1, n); return a.map((x, i) => [x, b[i]]); });
const ratios = memo(() => pairs(41, 4000).map(([a, b]) => a / b));
const squares = memo((k) => { const z = range(1, k).map((j) => normals(60 + j, 3000)); return range(0, 2999).map((i) => total(z.map((x) => x[i] ** 2))); });
const gam = (x, k) => { const G = { 1: Math.sqrt(Math.PI), 2: 1, 3: Math.sqrt(Math.PI) / 2, 4: 1, 5: 0.75 * Math.sqrt(Math.PI), 6: 2 }[k]; return x <= 0 ? 0 : (x ** (k / 2 - 1) * Math.exp(-x / 2)) / (2 ** (k / 2) * G); };

export default {
  '10.5': {
    title: 'Half on each side, or level on the pivot',
    beats: [
      { say: 'Waiting times: many short ones, a few very long. Which single number sits in the middle?' },
      { say: 'The median cuts the area in half: half of all waits are shorter. It is the quantile for $\\frac12$. For $0.9$ you ask where 90% of the area lies to the left.' },
      { say: 'The mean is the point where the shape would balance. Far-out values have long arms, so they pull it to the right.' },
      { say: 'For an exponential wait with mean 1 the median solves $e^{-m} = \\frac12$: $m = \\ln 2 = 0.69$. So most waits are shorter than the average wait.' },
      { say: 'The tail decides: a long tail to the right usually puts the mean above the median, a long tail to the left below it. In a symmetric shape they agree.' },
      { say: 'Move the share. The quantile is where that much area lies to the left.' },
    ],
    controls: [{ id: 'q', label: 'area to the left', min: 0.05, max: 0.95, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), q = knob(end, v.q, 0.9, 0.5), three = at(4) * (1 - end), o = 1 - three, X = (x) => 40 + x * 82, Y = (y) => 230 - y * 175, f = (x) => Math.exp(-x), m = -Math.log(1 - q);
      s.under(f, 0, m, X, Y, 230, 'blue', o * Math.max(at(1), end), 0.5); s.curve(f, 0, 4.1, X, Y, 'blue', at(0), 3, { o }); s.axis(40, 385, 230, range(0, 4).filter((k) => k !== 1 || !(at(2) > 0 || end > 0)).map((k) => [X(k), String(k)]), o); s.line([[X(m), 230], [X(m), 52]], 'green', o * Math.max(at(1), end), 2.5); s.say(end > 0 ? `${pct(q, 0)} to the left of ${fix(m)}` : 'median 0.69', X(m) + 6, 60, o * Math.max(at(1), end), 'green', 14, m > 2 ? 'right' : 'left', true); g.poly([[X(1), 232], [X(1) - 10, 250], [X(1) + 10, 250]], { c: 'yellow', w: 0, fill: 0.9, o: o * Math.max(at(2), end) }); s.say('mean 1.00', X(1), 264, o * Math.max(at(2), end), 'yellow', 14, 'center', true); s.say('half of the waits', 200, 120, o * at(3) * (1 - end), 'blue', 14); s.say('are under 0.69', 200, 140, o * at(3) * (1 - end), 'blue', 14);
      if (three > 0) [['tail to the right', (t) => 5.2 * t * Math.exp(-3.4 * t) + 0.02, 0.5, 0.6], ['symmetric', (t) => Math.exp(-18 * (t - 0.75) ** 2), 0.75, 0.75], ['tail to the left', (t) => 5.2 * (1.5 - t) * Math.exp(-3.4 * (1.5 - t)) + 0.02, 1, 0.9]].forEach(([t, h, md, mn], i) => { const x0 = 24 + i * 124, x = (a) => x0 + a * 74, y = (b) => 180 - b * 90; s.axis(x0, x0 + 112, 180, [], three); s.curve(h, 0, 1.5, x, y, 'blue', three, 2.5); s.line([[x(md), 180], [x(md), 80]], 'green', three, 2); s.line([[x(mn), 196], [x(mn), 184]], 'yellow', three, 5); s.say(t, x0 + 56, 214, three, 'ink', 13, 'center'); }); s.say('green: median', 90, 250, three, 'green', 13); s.say('yellow: mean', 220, 250, three, 'yellow', 13);
    },
  },
  '11.6': {
    title: 'How likely to fail right now, given it still runs?',
    beats: [
      { say: 'A bulb still burns at age $t$. How likely is it to fail in the next moment? That rate is the hazard: density over what is left, $h(t) = \\frac{f(t)}{P(T > t)}$.' },
      { say: 'For an exponential life, $\\frac{\\lambda e^{-\\lambda t}}{e^{-\\lambda t}} = \\lambda$. Constant: an old one is as good as new.' },
      { say: 'Machines wear out: their hazard rises. Start-ups are the other way round: whoever survives the first years is safer. Then the hazard falls.' },
      { say: 'And no memory means just this: $S(t + s) = S(t)\\,S(s)$ for the survival curve $S$. Steps that add on the axis multiply on the curve.' },
      { say: 'So $S(1)$ fixes $S(2) = S(1)^2$ and $S(\\frac12) = \\sqrt{S(1)}$, and with them the whole curve: $S(t) = e^{-\\lambda t}$. Only the exponential has no memory.' },
      { say: 'Bend the hazard: below 1 it falls, above 1 it rises. Only at 1 is the age irrelevant.' },
    ],
    controls: [{ id: 'k', label: 'shape', min: 0.6, max: 2.6, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = knob(end, v.k, 2.2, 1), hz = (t, a) => a * t ** (a - 1), S = (t, a = 1) => Math.exp(-(t ** a)), sv = Math.max(at(3), at(4)) * (1 - end), hzO = Math.max(at(1), at(2)) * (1 - sv) + end, X = (t) => 44 + t * 130, Y = (y) => 236 - y * 62, Yb = (y) => 236 - y * 170, o0 = at(0) * (1 - Math.max(at(1), end));
      s.axis(40, 385, 236, range(0, 2).map((t) => [X(t), String(t)])); s.say('age t', 384, 268, 1, 'soft', 12, 'right');
      if (o0 > 0) { s.curve((t) => S(t), 0, 2.6, X, Yb, 'blue', at(0), 3, { o: o0 }); s.under((t) => S(t), 1, 2.6, X, Yb, 236, 'green', o0 * at(0), 0.35); s.box(X(1), Yb(S(1)), 9, 170 * S(1), 'red', o0 * at(0), 0.85, 0); s.say('still running at 1', X(1.45), 176, o0, 'green', 13); s.say('fails right now', X(1) + 16, 140, o0, 'red', 13); }
      if (hzO > 0) { const w = Math.max(at(2), 0) * (1 - end); s.curve(() => 1, 0, 2.6, X, Y, 'blue', at(1), 3, { o: hzO * (1 - end) }); s.say('lifetime without memory', 380, Y(1) - 12, hzO * (1 - end), 'blue', 13, 'right'); s.curve((t) => hz(t, 2), 0, 1.5, X, Y, 'red', w); s.say('wears out', X(1.45) + 12, Y(2.6), w, 'red', 13); s.curve((t) => hz(t, 0.5), 0.03, 2.6, X, Y, 'green', w); s.say('early failures', X(2.6), Y(0.32) - 13, w, 'green', 13, 'right'); s.say('hazard h(t)', 50, 24, hzO, 'soft', 13); if (end > 0) { s.curve((t) => hz(t, k), 0.03, 2.6, X, Y, Math.abs(k - 1) < 0.04 ? 'blue' : k > 1 ? 'red' : 'green', end); s.say(Math.abs(k - 1) < 0.04 ? 'as good as new' : k > 1 ? 'old ones fail sooner' : 'survivors are safer', 380, 24, end, Math.abs(k - 1) < 0.04 ? 'blue' : k > 1 ? 'red' : 'green', 15, 'right', true); } }
      if (sv > 0) { s.curve((t) => S(t), 0, 2.6, X, Yb, 'blue', 1, 3, { o: sv }); const p = at(4) > 0 ? [[0.5, 'S(½) = √S(1)'], [1, 'S(1)'], [2, 'S(2) = S(1)²']] : [[0.6, 'S(s)'], [1.2, 'S(t)'], [1.8, 'S(t) · S(s)']]; p.forEach(([t, w], i) => { const u = clamp((at(4) > 0 ? at(4) : at(3)) * 3 - i); s.dash([[X(t), 236], [X(t), Yb(S(t))]], 'yellow', sv * u, 1.5); s.dot(X(t), Yb(S(t)), 'yellow', sv * u, 6); s.say(w, X(t) + (t === 2 ? -4 : 10), Yb(S(t)) - (t === 2 ? 20 : 12), sv * u, 'yellow', 14); }); }
    },
  },
  '11.7': {
    title: 'Dividing by something close to 0',
    beats: [
      { say: 'Two independent standard normals $X$ and $Y$: a round cloud. Now look at the ratio $\\frac XY$.' },
      { say: 'The ratio depends only on the direction of the point: $\\frac XY = \\tan\\theta$, with the angle taken from the upright axis.' },
      { say: 'The cloud is round, so every direction is equally likely. This is the lamp from the lesson on the spot of light, and its law is the Cauchy.' },
      { say: 'Points near the flat axis have $Y$ close to 0. Their ratios are huge. The tails fall only like $\\frac{1}{x^2}$, too slowly for a mean.' },
      { say: '4000 such ratios, and the curve $\\frac{1}{\\pi(1 + x^2)}$ on top.' },
      { say: 'Turn the direction. All points in the double wedge give a ratio below this one.' },
    ],
    controls: [{ id: 'a', label: 'ratio', min: -4, max: 4, step: 0.25, value: 1, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), r = knob(end, v.a, 3, 1), cx = 120, cy = 140, R = 34, his = at(4) * (1 - end), o = 1 - his, P = pairs(41, 4000), th = end > 0 ? Math.atan(r) : at(2) > 0 ? at(2) * 2.2 * Math.PI * (1 - at(3)) + 0.75 : 0.75, named = Math.max(at(1), end) > 0 && (at(2) === 0 || end > 0), tx = cx + Math.sin(th / 2) * 46, ty = cy - Math.cos(th / 2) * 46;
      if (o > 0) { s.line([[10, cy], [230, cy]], 'soft', o, 1); s.line([[cx, 30], [cx, 250]], 'soft', o, 1); range(0, 219).forEach((i) => { const [x, y] = P[i]; if (named && Math.hypot(cx + x * R - tx, cy - y * R - ty) < 13) return; const big = Math.abs(y) < 0.25 && at(3) > 0 && end === 0, inW = end > 0 && x / y <= r; s.dot(cx + x * R, cy - y * R, big ? 'red' : inW ? 'yellow' : 'blue', o * clamp(at(0) * 240 - i) * (big || inW || end === 0 ? 1 : 0.5), big ? 3.5 : 2.5); }); if (Math.max(at(1), end) > 0) { const dx = Math.sin(th) * 104, dy = Math.cos(th) * 104; s.line([[cx - dx, cy + dy], [cx + dx, cy - dy]], 'yellow', o * Math.max(at(1), end), 2.5); if (named) s.say('θ', tx, ty, o * Math.max(at(1), end), 'yellow', 15, 'center', true); }
        s.say('X', 232, cy - 12, o, 'soft', 13); s.say('Y', cx + 10, 28, o, 'soft', 13); s.say('X / Y = tan θ', 256, 80, o * Math.max(at(1), end) * (1 - end), 'yellow', 16, 'left', true); s.say('all angles alike', 256, 112, o * at(2) * (1 - end), 'ink', 14); s.say('red: Y near 0', 256, 144, o * at(3) * (1 - end), 'red', 14); }
      if (his > 0) { const X = (x) => 200 + x * 28, b = bins(ratios(), -6.5, 6.5, 26); hist(g, b.map((c) => -(c / 4000 / 0.5) * 560), X(-6.5), 14, { y: 236, o: his, c: 'blue' }); range(0, 25).forEach((i) => s.bar(X(-6.5) + i * 14, 236, 13, (b[i] / 4000 / 0.5) * 560, 'blue', his, 0.7)); s.curve((x) => 1 / (Math.PI * (1 + x * x)), -6.5, 6.5, X, (y) => 236 - y * 560, 'yellow', his); s.axis(14, 386, 236, [-6, -3, 0, 3, 6].map((k) => [X(k), fix(k, 0)]), his); const out = ratios().filter((x) => Math.abs(x) > 6.5).length; s.say(`${out} of the 4000 lie off this picture`, 200, 276, his, 'red', 14, 'center'); }
      if (end > 0) { const p = 0.5 + Math.atan(r) / Math.PI; s.say(`P(X/Y ≤ ${fix(r)})`, 256, 96, end, 'ink', 15); s.say(fix(p, 3), 256, 126, end, 'yellow', 24, 'left', true); }
    },
  },
  '11.8': {
    title: 'Squared bells are gamma laws',
    beats: [
      { say: 'Take a standard normal $Z$ and square it. The values pile up near 0: this is the chi-squared law with 1 degree of freedom.' },
      { say: 'Its density has the form $x^{-1/2}e^{-x/2}$. A power of $x$ times $e^{-x/2}$: that is a gamma law, with shape $\\frac12$ and rate $\\frac12$.' },
      { say: 'Gamma laws of one rate add up, and so do their shapes. So $Z_1^2 + Z_2^2$ has shape 1: a plain exponential with mean 2.' },
      { say: 'With $k$ squares the shape is $\\frac k2$. Mean $k$, variance $2k$.' },
      { say: 'This is the law of squared errors. A sample variance is made of it, and so is the test of whether counts fit a model.' },
      { say: 'Move the number of squares. The hump moves right and grows more like a bell.' },
    ],
    controls: [{ id: 'k', label: 'squares added', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), k = end > 0 ? Math.round(v.k) : at(4) > 0 || at(3) > 0 ? 3 : at(2) > 0 ? 2 : 1, X = (x) => 40 + x * 24, Y = (y) => 240 - y * 330, b = bins(squares(k), 0, 14, 28), grow = end > 0 ? 0.6 + 0.4 * end : at(k === 1 ? 0 : k), cv = end > 0 ? end : k === 1 ? at(1) : at(k);
      s.axis(40, 385, 240, range(0, 7).map((j) => [X(2 * j), String(2 * j)])); b.forEach((c, i) => s.bar(X(i / 2) + 0.5, 240, 11, Math.min((c / 3000 / 0.5) * 330 * grow, 215), 'blue', 1, 0.6)); s.curve((x) => gam(x, k), 0.12, 14, X, Y, 'yellow', cv); s.say(`${k} square${k > 1 ? 's' : ''}: gamma with shape ${k}/2`, 384, 40, cv, 'yellow', 15, 'right', true); s.say(k === 2 ? 'an exponential, mean 2' : `mean ${k}, variance ${2 * k}`, 384, 64, cv * (k > 1 ? 1 : 0), 'ink', 14, 'right'); s.dash([[X(k), 240], [X(k), 100]], 'green', Math.max(at(3), end) * 1, 2); s.say('mean', X(k) + 6, 108, Math.max(at(3), end), 'green', 13);
      s.say('squared errors add up like this', 384, 270, at(4) * (1 - end), 'pink', 14, 'right');
    },
  },
  '12.6': {
    title: 'How to read the table of the bell',
    beats: [
      { say: 'The area under the bell has no formula in ordinary functions. So people tabulated it: $\\Phi(z)$ is the area to the left of $z$.' },
      { say: 'Look up $z = 1.36$: the row gives 1.3, the column the second decimal, 0.06. The cell says 0.9131.' },
      { say: 'The table starts at 0. For a negative $z$ use the mirror: $\\Phi(-1.36) = 1 - 0.9131 = 0.0869$.' },
      { say: 'Between two numbers, subtract: $P(-1.36 \\le Z \\le 1.36) = 0.9131 - 0.0869 = 0.8262$.' },
      { say: 'Computers often offer the error function instead. It is the same area on another scale: $\\Phi(z) = \\frac12\\left(1 + \\operatorname{erf}\\frac{z}{\\sqrt2}\\right)$.' },
      { say: 'Move $z$ and find the cell. For your own normal, standardise first: $z = \\frac{x - \\mu}{\\sigma}$.' },
    ],
    controls: [{ id: 'z', label: '$z$', min: -1.79, max: 1.79, step: 0.01, value: 1.36, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), neg = at(2) * (1 - at(3)) * (1 - end), two = at(3) * (1 - at(4)) * (1 - end), z = end > 0 ? knob(end, v.z, -0.8, 0) : at(2) > 0 && at(3) === 0 ? mix(1.36, -1.36, at(2)) : 1.36, X = (x) => 110 + x * 28, Y = (y) => 120 - y * 210, f = (x) => bell(x), a = Math.abs(z), row = Math.floor(a * 10 + 1e-9), col = Math.round(a * 100 - row * 10 + 1e-9), tab = Math.max(at(1), end), r0 = clamp(row - 2, 0, 13), c0 = clamp(col - 2, 0, 5);
      s.under(f, two > 0 ? mix(-3.4, -1.36, two) : -3.4, z, X, Y, 120, 'blue', at(0), 0.55); s.curve(f, -3.4, 3.4, X, Y, 'ink', at(0), 2.5); s.axis(15, 205, 120, [[X(0), '0'], [X(z), fix(z)]].filter(([x], i) => i || Math.abs(x - X(0)) > 22), at(0)); if (z < 0) s.under(f, -z, 3.4, X, Y, 120, 'pink', Math.max(neg, end), 0.45);
      s.say('Φ(z) is the blue area', 220, 40, at(0) * (1 - tab), 'blue', 14); s.say(`Φ(${fix(z)})`, 230, 40, tab * (1 - two), 'ink', 16); s.say(z < 0 ? `= 1 − ${fix(Phi(a), 4)}` : `= ${fix(Phi(a), 4)}`, 230, 64, tab * (1 - two), z < 0 ? 'pink' : 'blue', 16); s.say(z < 0 ? `= ${fix(1 - Phi(a), 4)}` : '', 230, 88, tab * (1 - two), 'blue', 16, 'left', true); s.say('0.9131 − 0.0869', 230, 50, two, 'ink', 15); s.say('= 0.8262', 230, 74, two, 'blue', 17, 'left', true); s.say('½ (1 + erf(z/√2)) = 0.9131', 220, 100, at(4) * (1 - end), 'green', 13);
      if (tab > 0) { range(0, 4).forEach((j) => s.say(`0.0${c0 + j}`, 128 + j * 54, 158, tab, c0 + j === col ? 'yellow' : 'soft', 13, 'center')); s.grid(5, 5, 101, 168, 54, 23, (i, j) => { const hit = r0 + i === row && c0 + j === col; return { t: fix(Phi((r0 + i) / 10 + (c0 + j) / 100), 4), c: hit ? 'yellow' : 'soft', fill: hit ? 0.5 : r0 + i === row || c0 + j === col ? 0.16 : 0.04, size: 12, bold: hit }; }, tab); range(0, 4).forEach((i) => s.say(fix((r0 + i) / 10, 1), 90, 180 + i * 23, tab, r0 + i === row ? 'yellow' : 'soft', 13, 'right')); }
    },
  },
  '13.4': {
    title: 'Half dice, half dial',
    beats: [
      { say: 'Which machine made this part, 1 or 2? And how long is it? One answer is a name, the other any number. Such a pair is half discrete, half continuous.' },
      { say: 'So give each name its own density curve, scaled by its share: $P(M = 1)\\,f(x \\mid 1)$ and $P(M = 2)\\,f(x \\mid 2)$. The two areas add up to 1.' },
      { say: 'Forget the name, and the heights add: $f(x) = 0.6f(x \\mid 1) + 0.4f(x \\mid 2)$. A mixture.' },
      { say: 'Now measure a length $x$. The chance of a machine is its share of the height there: Bayes’ rule, with densities in place of chances.' },
      { say: 'No event of chance 0 gets in the way: take a thin strip around $x$. Its width cancels above and below.' },
      { say: 'Move the measured length. Where can’t you tell the machines apart?' },
    ],
    controls: [{ id: 'x', label: 'length', min: 6, max: 16, step: 0.2, value: 10, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), x = knob(end, v.x, 13, 10), X = (t) => 30 + (t - 4) * 25, Y = (y) => 220 - y * 760, a = (t) => 0.6 * bell(t, 9, 1.3), b = (t) => 0.4 * bell(t, 12, 1.6), split = Math.max(at(1), end), sum = Math.max(at(2), end), hit = Math.max(at(3), end), p = a(x) / (a(x) + b(x));
      s.axis(30, 380, 220, range(3, 9).map((k) => [X(2 * k - 2), String(2 * k - 2)])); pool(9).slice(0, 26).forEach((u, i) => { const one = i % 5 < 3, t = (one ? 9 : 12) + normals(12, 26)[i] * (one ? 1.3 : 1.6); s.dot(X(t), 40 + (one ? 0 : 26) + (u - 0.5) * 12, one ? 'blue' : 'pink', at(0) * (1 - split) + 0.0, 4); }); s.say('machine 1', 376, 40, at(0) * (1 - split), 'blue', 13, 'right'); s.say('machine 2', 376, 66, at(0) * (1 - split), 'pink', 13, 'right');
      s.under(a, 4, 18, X, Y, 220, 'blue', split, 0.35); s.under(b, 4, 18, X, Y, 220, 'pink', split, 0.35); s.curve(a, 4, 18, X, Y, 'blue', split); s.curve(b, 4, 18, X, Y, 'pink', split); s.curve((t) => a(t) + b(t), 4, 18, X, Y, 'yellow', sum, 2.5); s.say('area 0.6', X(6.4), 130, split * (1 - hit), 'blue', 14, 'right'); s.say('area 0.4', X(14.6), 170, split * (1 - hit), 'pink', 14); s.say('both together', X(11.6), 50, sum * (1 - hit), 'yellow', 14);
      const w = at(4) * (1 - end) * 10 + 1.5; s.box(X(x) - w / 2, Y(a(x)), w, 220 - Y(a(x)), 'blue', hit, 0.95, 0); s.box(X(x) - w / 2, Y(a(x) + b(x)), w, 760 * b(x), 'pink', hit, 0.95, 0); s.say(`given x = ${fix(x, 1)}`, 206, 262, hit, 'ink', 14, 'right'); s.say('machine 1', 220, 284, hit, 'blue', 12); s.say('machine 2', 370, 284, hit, 'pink', 12, 'right'); s.box(220, 252, 150, 18, 'soft', hit, 0.05); s.bar(220, 270, 150 * p, 18, 'blue', hit); s.bar(220 + 150 * p, 270, 150 * (1 - p), 18, 'pink', hit); s.say(pct(p, 0), 220 + 75 * p, 261, hit * (p > 0.2 ? 1 : 0), 'ink', 13, 'center'); s.say(pct(1 - p, 0), 370 - 75 * (1 - p), 261, hit * (p < 0.8 ? 1 : 0), 'ink', 13, 'center');
    },
  },
  '13.5': {
    title: 'A long story, one conditional at a time',
    beats: [
      { say: 'Three cards from a pack of 52. What is the chance that all three are hearts? Tell the story in order.' },
      { say: 'The first is a heart with chance $\\frac{13}{52}$. Keep only that part of the world.' },
      { say: 'Given a first heart, the second is one with chance $\\frac{12}{51}$. Given two, the third with $\\frac{11}{50}$. Each strip is a share of the one before.' },
      { say: 'Multiply: $P(A, B, C) = P(A)\\,P(B \\mid A)\\,P(C \\mid A, B)$. This always holds, for any number of variables. It is the chain rule.' },
      { say: 'The order is yours to choose, and all orders give the same product. The gain comes when a factor needs only the last step: then the chain has a short memory.' },
      { say: 'Move the number of hearts wanted. Each new one is harder to get than the last.' },
    ],
    controls: [{ id: 'n', label: 'hearts in a row', min: 1, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(v.n) : 3, show = (i) => (end > 0 ? (i < n ? 1 : 0) : i === 0 ? at(1) : i === 1 ? clamp(at(2) * 2) : i === 2 ? clamp(at(2) * 2 - 1) : 0), pr = range(0, 4).map((i) => (13 - i) / (52 - i)); let acc = 1;
      range(0, 2).forEach((i) => { const o = at(0) * (1 - Math.max(at(1), end)); s.box(110 + i * 64, 90, 52, 76, 'red', o * clamp(at(0) * 4 - i), 0.25); s.say('♥', 136 + i * 64, 128, o * clamp(at(0) * 4 - i), 'red', 28, 'center'); });
      if (Math.max(at(1), end) > 0) { s.say('the world', 30, 24, 1, 'soft', 13); range(0, n - 1).forEach((i) => { const y = 34 + i * 40, o = show(i); s.box(30, y, 220, 26, 'soft', o, 0.06); s.bar(30, y + 26, 220 * pr[i], 26, 'red', o); s.say(`${13 - i}/${52 - i}`, 262, y + 13, o, 'ink', 15); s.say(i ? `given ${i} heart${i > 1 ? 's' : ''}` : 'the first', 306, y + 13, o, 'soft', 12); if (i < n - 1) { s.dash([[30, y + 26], [30, y + 40]], 'red', show(i + 1), 1); s.dash([[30 + 220 * pr[i], y + 26], [250, y + 40]], 'red', show(i + 1), 1); } acc *= pr[i]; });
        s.say(end > 0 ? `all ${n}: ${pct(acc, 2)}` : `¼ · 4/17 · 11/50 = ${pct(acc, 2)}`, 200, 252, Math.max(at(3), end), 'yellow', 17, 'center', true); }
      s.say('hearts 1, 3, 2 or 3, 2, 1: the same product', 200, 280, at(4) * (1 - end), 'green', 13, 'center');
    },
  },
  '14.5': {
    title: 'The shortcut for a covariance',
    beats: [
      { say: 'Four points. The covariance averages the rectangles $(x - \\bar x)(y - \\bar y)$ around the middle. That means subtracting before every product.' },
      { say: 'Easier: take the plain rectangles from the corner 0, with area $xy$. Their average is $E[XY]$.' },
      { say: 'That counts too much. Even for unrelated numbers the averages alone give a rectangle, $E[X] \\cdot E[Y]$.' },
      { say: 'Take it away: $\\mathrm{Cov}(X, Y) = E[XY] - E[X]E[Y]$. Multiply out the brackets, and the middle terms cancel to just this.' },
      { say: 'With $Y = X$ it is the shortcut for the variance: $E[X^2] - E[X]^2$.' },
      { say: 'Move one point. Both routes always end at the same number.' },
    ],
    controls: [{ id: 'x', label: 'last $x$', min: 1, max: 8, step: 1, value: 7 }, { id: 'y', label: 'last $y$', min: 1, max: 8, step: 1, value: 8 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), P = [[1, 2], [3, 1], [5, 5], end > 0 ? [v.x, v.y] : [7, 8]], mx = total(P.map((p) => p[0])) / 4, my = total(P.map((p) => p[1])) / 4, X = (x) => 34 + x * 24, Y = (y) => 236 - y * 24, mid = at(0) * (1 - at(1)) * (1 - end), cor = at(1) * (1 - at(2)) * (1 - end), av = Math.max(at(2), end), exy = total(P.map(([x, y]) => x * y)) / 4;
      s.axis(34, 240, 236, [[X(0), '0'], [X(mx), fix(mx)]], 1); s.up(34, 236, 34, [[Y(my), '']], 1); P.forEach(([x, y], i) => { const pos = (x - mx) * (y - my) >= 0; s.box(Math.min(X(x), X(mx)), Math.min(Y(y), Y(my)), Math.abs(x - mx) * 24, Math.abs(y - my) * 24, pos ? 'green' : 'red', Math.max(mid, at(3) * (1 - end), end * 0.8) * clamp(Math.max(at(0), end) * 6 - i), 0.22, 1); s.box(X(0), Y(y), x * 24, y * 24, 'blue', cor * clamp(at(1) * 5 - i), 0.16, 1); s.dot(X(x), Y(y), 'ink', clamp(at(0) * 6 - i), 5); }); s.box(X(0), Y(my), mx * 24, my * 24, 'yellow', av * (1 - 0.6 * Math.max(at(3), end)), 0.3, 1.5); s.dot(X(mx), Y(my), 'yellow', Math.max(at(0), end), 5, true);
      s.say(`E[XY] = ${fix(exy)}`, 258, 70, Math.max(at(1), end), 'blue', 15); s.say(`E[X]E[Y] = ${fix(mx * my)}`, 258, 98, av, 'yellow', 14); s.say(`Cov = ${fix(exy - mx * my)}`, 258, 132, Math.max(at(3), end), 'green', 17, 'left', true); s.say('same X twice:', 258, 176, at(4) * (1 - end), 'ink', 14); s.say(`${fix(total(P.map((p) => p[0] ** 2)) / 4, 0)} − ${fix(mx, 0)}² = ${fix(total(P.map((p) => p[0] ** 2)) / 4 - mx * mx, 0)}`, 258, 200, at(4) * (1 - end), 'pink', 16, 'left', true);
    },
  },
  '14.6': {
    title: 'When “uncorrelated” does mean “independent”',
    beats: [
      { say: 'Uncorrelated doesn’t mean independent. But for one family of pairs it does: the jointly normal ones, whose cloud is a tilted hill.' },
      { say: 'In the formula of that hill, $x$ and $y$ meet in one term only: $\\rho xy$. If $\\rho = 0$ it is gone, and the density splits into a product. So then they are independent.' },
      { say: 'Careful: it isn’t enough that each one is normal by itself. Take $X$ normal, and flip a coin for the sign: $Y = X$ or $Y = -X$.' },
      { say: '$Y$ is normal too, and the covariance is 0. Yet the points lie on a cross: know $X$, and $Y$ can only be one of two numbers.' },
      { say: 'The sum gives it away: half of the time $X + Y$ is exactly 0. No normal law has such a lump. So the pair isn’t jointly normal.' },
      { say: 'Tilt the hill. Only at $\\rho = 0$ is every upright slice the same.' },
    ],
    controls: [{ id: 'r', label: 'correlation', min: -0.9, max: 0.9, step: 0.1, value: 0, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), cross = at(2) * (1 - end), r = end > 0 ? knob(end, v.r, 0.8, 0) : mix(0.7, 0, at(1)), P = pairs(71, 700), cx = 130, cy = 144, S = 34, lump = at(4) * (1 - end); s.line([[14, cy], [246, cy]], 'soft', 1, 1); s.line([[cx, 26], [cx, 262]], 'soft', 1, 1);
      P.slice(0, 420).forEach(([a, b], i) => { const y0 = r * a + Math.sqrt(1 - r * r) * b, y1 = b > 0 ? a : -a, y = mix(y0, y1, cross); if (Math.abs(y) < 3.4 && Math.abs(a) < 3.4) s.dot(cx + a * S, cy - y * S, cross > 0.5 && b <= 0 ? (lump > 0 ? 'red' : 'pink') : 'blue', clamp(at(0) * 430 - i) * 0.8, 2.3); });
      s.say(`ρ = ${fix(r, 1)}`, 262, 60, (1 - cross), 'yellow', 18, 'left', true); s.say(Math.abs(r) < 0.05 ? 'independent' : 'tied together', 262, 86, Math.max(at(1), end) * (1 - cross), Math.abs(r) < 0.05 ? 'green' : 'red', 14); s.say('each is a bell', 262, 60, cross, 'ink', 14); s.say('covariance 0', 262, 84, at(3) * (1 - end), 'yellow', 15, 'left', true); s.say('yet not', 262, 108, at(3) * (1 - end), 'red', 14); s.say('independent', 262, 126, at(3) * (1 - end), 'red', 14); s.say('on the red line', 262, 166, lump, 'red', 14); s.say('X + Y = 0,', 262, 186, lump, 'red', 14); s.say('half of the time', 262, 206, lump, 'red', 14);
      if (end > 0) [-1.2, 1.2].forEach((x, i) => { const c = i ? 'pink' : 'green', X = cx + x * S; s.box(X - 5, 34, 10, 220, c, end, 0.15, 1); const base = 276 + i * 62; s.line(range(0, 40).map((j) => { const t = -3 + j * 0.15; return [cy * 0 + 262 + 60 + i * 0 + t * 18, 190 + i * 56 - 100 * Math.sqrt(1 - r * r) * 0 - bell(t, r * x, Math.sqrt(1 - r * r)) * 50]; }), c, end, 2); void base; }); s.say('slices', 262, 130, end, 'soft', 13);
    },
  },
  '14.7': {
    title: 'Correlation is not steepness',
    beats: [
      { say: 'How well does a straight line describe the cloud? That is the correlation. How steep the line is, is another question.' },
      { say: 'Stretch the $y$ axis: pounds become pence. The slope changes, but the correlation doesn’t. It has no unit.' },
      { say: 'Two clouds with the same slope: one hugs its line, $\\rho = 0.95$, one is loose, $\\rho = 0.4$.' },
      { say: 'And two with the same correlation: one steep, one flat. So a high $\\rho$ says “close to a line”, never “large effect”.' },
      { say: 'The slope of the best line is $\\frac{\\mathrm{Cov}(X, Y)}{\\mathrm{Var}(X)} = \\rho\\,\\frac{\\sigma_Y}{\\sigma_X}$. Correlation times the ratio of the spreads.' },
      { say: 'Move the slope and the noise separately, and watch $\\rho$.' },
    ],
    controls: [{ id: 'b', label: 'slope', min: -1.5, max: 1.5, step: 0.25, value: 0.75, format: (x) => fix(x) }, { id: 'e', label: 'noise', min: 0.1, max: 1.5, step: 0.1, value: 0.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), P = pairs(81, 500), plot = (x0, w, b, e, o, c, n = 150) => { if (o <= 0) return; const cx = x0 + w / 2, S = w / 7, cy = 130; s.line([[x0, cy], [x0 + w, cy]], 'soft', o, 1); s.line([[cx, 30], [cx, 230]], 'soft', o, 1); P.slice(0, n).forEach(([a, z]) => { const y = b * a + e * z; if (Math.abs(a) < 3.3 && Math.abs(y * S) < 98) s.dot(cx + a * S, cy - y * S, c, o * 0.8, 2.4); }); const q = Math.min(3, 98 / (Math.abs(b * S) || 1)); s.line([[cx - q * S, cy + b * q * S], [cx + q * S, cy - b * q * S]], 'yellow', o, 2.5); }, R = (b, e) => b / Math.hypot(b, e), one = (1 - at(2)) * (1 - end), k = mix(1, 1.8, at(1));
      plot(90, 220, 0.6 * k, 0.45 * k, one * at(0), 'blue'); s.say(`slope ${fix(0.6 * k, 1)}`, 120, 256, one * at(1), 'yellow', 15, 'center', true); s.say(`ρ = ${fix(R(0.6, 0.45), 1)}`, 280, 256, one * at(0), 'blue', 15, 'center', true);
      const A = at(2) * (1 - at(3)), B = at(3) * (1 - end); plot(20, 170, 0.8, 0.26, A, 'blue'); plot(210, 170, 0.8, 1.83, A, 'pink'); s.say('slope 0.8, ρ = 0.95', 105, 252, A, 'blue', 13, 'center'); s.say('slope 0.8, ρ = 0.40', 295, 252, A, 'pink', 13, 'center'); plot(20, 170, 1.4, 0.7, B, 'blue'); plot(210, 170, 0.3, 0.15, B, 'pink'); s.say('slope 1.4, ρ = 0.89', 105, 252, B, 'blue', 13, 'center'); s.say('slope 0.3, ρ = 0.89', 295, 252, B, 'pink', 13, 'center'); s.say('slope = ρ × spread of Y ÷ spread of X', 200, 280, at(4) * (1 - end), 'yellow', 14, 'center');
      if (end > 0) { const b = knob(end, v.b, -1, 0.75); plot(20, 230, b, v.e, end, 'blue', 220); s.say(`slope ${fix(b)}`, 266, 80, end, 'yellow', 16, 'left', true); s.say(`ρ = ${fix(R(b, v.e))}`, 266, 112, end, 'blue', 18, 'left', true); s.say(`spread of Y ${fix(Math.hypot(b, v.e))}`, 266, 142, end, 'soft', 13); }
    },
  },
  '14.8': {
    title: 'The cloud’s own axes',
    beats: [
      { say: 'A tilted cloud. Along which direction is it widest?' },
      { say: 'Turn a line round, and drop all points onto it. The spread of the shadows changes with the direction.' },
      { say: 'It is largest along the long axis of the ellipse, and smallest at a right angle to it. These are the principal directions.' },
      { say: 'They are the eigenvectors of the covariance matrix $\\Sigma$. Along them $\\Sigma u = \\lambda u$, and $\\lambda$ is the variance in that direction.' },
      { say: 'Measured along these two axes the coordinates are uncorrelated. And the variances add up as before: $\\lambda_1 + \\lambda_2 = \\sigma_X^2 + \\sigma_Y^2$.' },
      { say: 'Turn the line. For which angle is the spread largest?' },
    ],
    controls: [{ id: 'a', label: 'direction', min: 0, max: 180, step: 5, value: 35, format: (x) => `${x}°` }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), A = [2, 1.2, 1.5], top = 0.5 * Math.atan2(2 * A[1], A[0] - A[2]) * 180 / Math.PI, vr = (d) => { const c = Math.cos(d * Math.PI / 180), z = Math.sin(d * Math.PI / 180); return A[0] * c * c + 2 * A[1] * c * z + A[2] * z * z; }, d = end > 0 ? knob(end, v.a, top, 35) : at(2) > 0 ? mix(180, top, at(2)) : at(1) * 180, cx = 130, cy = 146, S = 27, L1 = Math.sqrt(A[0]), P = pairs(91, 300).map(([a, b]) => { const x = L1 * a; return [x, (A[1] / A[0]) * x + Math.sqrt(A[2] - A[1] ** 2 / A[0]) * b]; }), u = [Math.cos(d * Math.PI / 180), Math.sin(d * Math.PI / 180)], on = Math.max(at(1), end), pr = Math.max(at(2), 0) * (1 - end);
      P.slice(0, 150).forEach(([x, y], i) => { if (Math.abs(x) > 4.2 || Math.abs(y) > 4.2) return; s.dot(cx + x * S, cy - y * S, 'blue', clamp(at(0) * 160 - i) * (1 - 0.45 * on), 2.6); const q = x * u[0] + y * u[1]; if (Math.abs(q) < 4.2) s.dot(cx + q * u[0] * S, cy - q * u[1] * S, 'yellow', on * 0.7, 2); }); s.line([[cx - u[0] * 115, cy + u[1] * 115], [cx + u[0] * 115, cy - u[1] * 115]], 'yellow', on, 1.5);
      const e = (deg, l, c, o) => { const w = [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)], q = 2 * Math.sqrt(l) * S; s.arrow([cx, cy], [cx + w[0] * q, cy - w[1] * q], c, o, 3.5); }; e(top, vr(top), 'red', pr); e(top + 90, vr(top + 90), 'green', pr);
      s.say(`variance ${fix(vr(d))}`, 262, 60, on, 'yellow', 16, 'left', true); s.say(`largest ${fix(vr(top))}`, 262, 90, Math.max(pr, end), 'red', 14); s.say(`smallest ${fix(vr(top + 90))}`, 262, 112, Math.max(pr, end), 'green', 14); g.tex('\\Sigma = \\begin{pmatrix}2 & 1.2\\\\ 1.2 & 1.5\\end{pmatrix}', [262, 164], { size: 14, align: 'left', o: Math.max(at(3), end) }); s.say(`${fix(vr(top))} + ${fix(vr(top + 90))} = 3.5`, 262, 214, at(4) * (1 - end), 'ink', 13);
    },
  },
};
