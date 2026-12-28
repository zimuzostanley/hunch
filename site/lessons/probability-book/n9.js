// Chapters 37 to 40: ideas that questions asked for and no lesson showed.
import { C, bell, clamp, fix, knob, memo, mix, normals, range, stage, total } from './draw.js';

const num = (x, d = 1) => (Math.abs(x - Math.round(x)) < 1e-9 ? String(Math.round(x)).replace('-', '−') : fix(x, d));

export default {
  '37.5': {
    title: 'When a mean is infinity minus infinity',
    beats: [
      { say: 'The mean of a variable with both signs: split it. $X^+$ is what lies above 0, $X^-$ what lies below, turned upwards. Then $E[X] = E[X^+] - E[X^-]$.' },
      { say: 'Both parts are $\\ge 0$, so each has a mean, though perhaps $\\infty$. If one is finite, the difference makes sense: a number, or $+\\infty$, or $-\\infty$.' },
      { say: 'If both are infinite, $\\infty - \\infty$ could be anything. Then $E[X]$ isn’t defined. The Cauchy law is such a case.' },
      { say: 'Isn’t it 0, by symmetry? Cut at $-a$ and $a$: you get 0. Cut at $-a$ and $2a$: for large $a$ you get $\\frac{\\ln 2}{\\pi}$. The answer depends on how you cut.' },
      { say: 'So $E[X]$ exists as a number exactly if $E|X| = E[X^+] + E[X^-]$ is finite. Then the order of adding up plays no role.' },
      { say: 'Move the right cut, as a multiple of the left one.' },
    ],
    controls: [{ id: 'k', label: 'right cut', min: 0.25, max: 5, step: 0.25, value: 2, format: (x) => `${fix(x)}a` }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), X = (x) => 200 + x * 24, f = (x) => 1 / (Math.PI * (1 + x * x)), sp = (1 - at(2)) * (1 - end), cu = Math.max(at(2), end);
      if (sp > 0) { const w = (x) => 1.6 * Math.sin(x * 0.9) + 0.6 * Math.sin(x * 2.1 + 1), X2 = (x) => 30 + x * 35, Y = (y) => 80 - y * 24, u = at(0); s.line([[30, 80], [384, 80]], 'soft', sp, 1.5); s.curve((x) => Math.max(0, w(x)), 0, 10, X2, Y, 'green', sp, 3); s.curve((x) => mix(Math.min(0, w(x)), -Math.min(0, w(x)), u), 0, 10, X2, (y) => mix(Y(y), 214 - y * 24, u), 'red', sp, 3); s.line([[30, 214], [384, 214]], 'soft', sp * u, 1.5); s.say('X⁺', 34, 24, sp, 'green', 16); s.say('X⁻', 34, 160, sp * u, 'red', 16); s.say('5 − 2 = 3     ∞ − 2 = ∞     5 − ∞ = −∞', 200, 262, sp * at(1), 'yellow', 15, 'center'); }
      if (cu > 0) { const a = 2.2, k = end > 0 ? knob(end, v.k, 0.5, 2) : at(3) > 0 ? mix(1, 2, at(3)) : 1, B = 150, Y = (y) => B - y * 330; const cutOn = Math.max(at(3), end), R = Math.min(7.6, a * (end > 0 ? Math.min(k, 3.4) : k)); s.axis(16, 384, B, cutOn && R < 1 ? [] : [[X(0), '0']], cu); s.under((x) => f(x), 0, cutOn ? R : 7.6, X, Y, B, 'green', cu, 0.45); s.under((x) => f(x), cutOn ? -a : -7.6, 0, X, Y, B, 'red', cu, 0.45); s.curve(f, -7.6, 7.6, X, Y, 'blue', cu, 3); s.say('∞', X(4), B - 40, cu * (1 - cutOn), 'green', 22, 'center'); s.say('∞', X(-4), B - 40, cu * (1 - cutOn), 'red', 22, 'center'); s.dash([[X(-a), B + 4], [X(-a), 50]], 'red', cutOn, 1.5); s.dash([[X(R), B + 4], [X(R), 50]], 'green', cutOn, 1.5); s.say('−a', X(-a), B + 16, cutOn, 'red', 14, 'center'); s.say(`${fix(k)}a`, X(R), B + 16, cutOn, 'green', 14, 'center'); s.say(`mean between the cuts, a large: ln(${fix(k)})/π = ${fix(Math.log(k) / Math.PI)}`, 200, 214, cutOn, 'yellow', 15, 'center', true); s.say('exists only if E|X| is finite', 200, 256, at(4) * (1 - end), 'pink', 15, 'center'); }
    },
  },
  '37.6': {
    title: 'Why climbing functions keep their area',
    beats: [
      { say: 'Functions $0 \\le f_1 \\le f_2 \\le \\cdots$ climb towards $f$. Do their areas climb to the area of $f$? The areas grow, so they have a limit $L$.' },
      { say: '$L \\le \\int f$ is clear: each $f_n$ lies below $f$. The other direction needs an idea.' },
      { say: 'Take a staircase $s$ below $f$, and lower it a little: $c \\cdot s$ with $c = 0.9$. Now there’s room between it and $f$.' },
      { say: 'At each point $f_n$ will some day rise above $c\\,s$. Let $E_n$ be the points where that has happened. These sets grow, and in the end hold every point.' },
      { say: 'There $\\int f_n \\ge c\\int_{E_n}s$, and by continuity from below the right side goes to $c\\int s$. So $L \\ge c\\int s$. Let $c \\to 1$ and take the best staircase: $L \\ge \\int f$.' },
      { say: 'Move $n$: the green stretch $E_n$ grows.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 12, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), f = (x) => 0.35 + 1.6 * Math.exp(-((x - 5) ** 2) / 5) + 0.35 * Math.sin(x), n = end > 0 ? knob(end, v.n, 12, 3) : at(3) > 0 ? 1 + 3 * at(3) + 8 * at(4) : 3, fn = (m) => (x) => f(x) * (1 - 0.75 ** (m * (0.7 + 0.5 * Math.sin(1.7 * x) ** 2))), X = (x) => 30 + x * 35, Y = (y) => 200 - y * 85, steps = range(0, 9).map((i) => Math.min(...range(0, 10).map((j) => f(i + j / 10)))), st = Math.max(at(2), end), c = 0.9; s.axis(30, 384, 200, []); s.curve(f, 0, 10, X, Y, 'blue', 1, 3); s.say('f', X(5) + 14, Y(f(5)) - 10, 1, 'blue', 17); if (st === 0) range(1, 5).forEach((k) => s.curve(fn(k * 1.3), 0, 10, X, Y, 'pink', clamp(at(0) * 6 - k + 1), 1.6)); s.say('all below f: L ≤ ∫ f', 200, 250, at(1) * (1 - st), 'pink', 16, 'center', true);
      if (st > 0) { const h = c * 1; steps.forEach((y, i) => { s.line([[X(i), Y(y)], [X(i + 1), Y(y)]], 'soft', st * 0.7, 1.5); s.box(X(i), Y(y * h), 35, 200 - Y(y * h), 'yellow', st, 0.12, 1.2); }); const e = Math.max(at(3), end); if (e > 0) { s.curve(fn(n), 0, 10, X, Y, 'pink', 1, 2.5, { o: e }); let from = null; range(0, 200).forEach((i) => { const x = i / 20, ok = x < 10 && fn(n)(x) >= c * steps[Math.min(9, Math.floor(x))]; if (ok && from === null) from = x; if (!ok && from !== null) { s.line([[X(from), 208], [X(x), 208]], 'green', e, 7); from = null; } }); s.say('Eₙ: here fₙ is above', 30, 228, e, 'green', 14); s.say(`n = ${fix(n, 0)}`, 384, 228, e, 'pink', 15, 'right'); } s.say('yellow: 0.9 · s', 30, 252, st, 'yellow', 14); s.say('L ≥ 0.9 ∫ s, then L ≥ ∫ f', 200, 280, at(4) * (1 - end), 'ink', 16, 'center', true); }
    },
  },
  '37.7': {
    title: 'When may you swap?',
    beats: [
      { say: 'Endless sums and means: is $E\\left[\\sum X_n\\right] = \\sum E[X_n]$? With finitely many terms always. With endlessly many it’s a question of a limit.' },
      { say: 'If all $X_n \\ge 0$: yes. The partial sums climb, and climbing functions keep their area (monotone convergence).' },
      { say: 'With both signs: yes, if $\\sum E|X_n|$ is finite. Then all partial sums lie under the single cover $\\sum|X_n|$ (dominated convergence).' },
      { say: 'The same with slopes: $\\frac{d}{dt}E[g(t, X)] = E\\left[\\frac{\\partial g}{\\partial t}(t, X)\\right]$. A slope is a limit too, that of $\\frac{g(t + h) - g(t)}{h}$.' },
      { say: 'It holds if all these slopes near $t$ lie under one cover with finite mean. So one may differentiate $E[e^{tX}]$ and find $E[X]$ at $t = 0$.' },
      { say: 'Example: rows of a table with $\\ge 0$ entries. Add by rows or columns. Move the number of terms.' },
    ],
    controls: [{ id: 'n', label: 'terms', min: 1, max: 8, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), sl = at(3) * (1 - end), dom = at(2) * (1 - at(3)) * (1 - end), mon = (1 - Math.max(at(2), end)); const X = (x) => 40 + x * 66, B = 210;
      if (mon > 0) { const k = 1 + 5 * at(0), term = (i) => (x) => (0.75 * Math.exp(-((x - 0.6 - i * 0.75) ** 2) * 2.2)) / (1 + 0.35 * i), part = (m) => (x) => total(range(0, 5).map((i) => clamp(m - i) * term(i)(x))); s.axis(40, 384, B, [], mon); range(0, 5).forEach((i) => s.under(term(i), 0, 5.1, X, (y) => B - y * 150, B, ['blue', 'green', 'pink', 'yellow', 'red', 'blue'][i], mon * clamp(k - i), 0.3)); range(1, 6).forEach((m) => s.curve(part(Math.min(m, k)), 0, 5.1, X, (y) => B - y * 150, 'ink', 1, m > k ? 1 : 1.2, { o: mon * clamp(k - m + 1) * 0.8 })); s.say('partial sums climb', 40, 26, mon * at(1), 'green', 16, 'left', true); s.say('so areas add: ∑ E[Xₙ]', 40, 50, mon * at(1), 'ink', 14); }
      if (dom > 0) { const cov = (x) => 1.1 * Math.exp(-((x - 2.5) ** 2) / 2), w = (m) => (x) => cov(x) * Math.sin(x * (1.5 + m)) * (0.6 + 0.06 * m); s.axis(40, 384, 130, [], dom); s.under(cov, 0, 5.1, X, (y) => 130 - y * 90, 130, 'yellow', dom, 0.12); s.curve(cov, 0, 5.1, X, (y) => 130 - y * 90, 'yellow', dom, 2.5); s.curve((x) => -cov(x), 0, 5.1, X, (y) => 130 - y * 90, 'yellow', dom, 2.5); range(0, 4).forEach((m) => s.curve(w(m), 0, 5.1, X, (y) => 130 - y * 90, 'blue', clamp(at(2) * 6 - m), 1.4)); s.say('one cover for all partial sums', 200, 262, dom, 'yellow', 15, 'center', true); }
      if (sl > 0) { const h = mix(1.3, 0.12, at(4)), t0 = 1, X2 = (t) => 60 + t * 100, Y2 = (y) => 230 - y * 26; s.axis(40, 384, 230, [[X2(1), 't']], sl); [0.4, 0.75, 1.1, 0.95].forEach((x, i) => { const f = (t) => Math.exp(x * t * 0.8); s.curve(f, 0, 3, X2, Y2, i === 3 ? 'yellow' : 'soft', sl, i === 3 ? 3.5 : 1.5); s.line([[X2(t0), Y2(f(t0))], [X2(t0 + h), Y2(f(t0 + h))]], i === 3 ? 'red' : 'pink', sl, i === 3 ? 3 : 2); }); s.say('thin: exp(tX) for three values of X', 40, 24, sl, 'ink', 13); s.say('yellow: their mean', 40, 44, sl, 'yellow', 13); s.say('slope of the mean = mean of the slopes', 200, 270, sl, 'green', 15, 'center', true); }
      if (end > 0) { const n = Math.round(knob(end, v.n, 8, 4)), P = (i, j) => 0.5 ** (i + 1) * 0.6 ** j; let T = 0; s.grid(5, 8, 40, 34, 36, 32, (i, j) => { const on = j < n; if (on) T += P(i, j); return { t: on ? fix(P(i, j)).replace(/^0/, '') : '', c: on ? 'blue' : 'soft', fill: on ? Math.min(0.8, P(i, j) * 1.5) : 0.03, size: 12 }; }, end); s.say('worlds down, terms across', 40, 20, end, 'soft', 13); range(0, 7).forEach((j) => s.say(j < n ? fix(total(range(0, 4).map((i) => P(i, j)))) : '', 58 + j * 36, 208, end, 'green', 12, 'center')); range(0, 4).forEach((i) => s.say(fix(total(range(0, n - 1).map((j) => P(i, j)))), 336, 50 + i * 32, end, 'pink', 13)); s.say(`by rows or by columns: ${fix(T, 3)}`, 200, 246, end, 'yellow', 16, 'center', true); }
    },
  },
  '38.5': {
    title: 'Taking out what is known, proved once more',
    beats: [
      { say: 'If the information tells you $Y$, then $Y$ behaves like a number: $E[XY \\mid \\mathcal{G}] = Y \\cdot E[X \\mid \\mathcal{G}]$. How does one prove it from the definition?' },
      { say: 'The definition: $E[X \\mid \\mathcal{G}]$ is the variable that can be read off from $\\mathcal{G}$ and has the same total as $X$ over each event $G$ of $\\mathcal{G}$.' },
      { say: 'So check two things for $Y \\cdot E[X \\mid \\mathcal{G}]$. It can be read off from $\\mathcal{G}$: both factors can. Now the totals.' },
      { say: 'First let $Y$ be 1 on an event $H$ of $\\mathcal{G}$, otherwise 0. Over $G$ the total of $1_H X$ is the total of $X$ over $G \\cap H$. That event is in $\\mathcal{G}$ too: done.' },
      { say: 'Then staircases, by adding up. Then $Y \\ge 0$, as the limit of climbing staircases. Then all $Y$, by plus and minus part. This is the standard way in measure theory.' },
      { say: 'Move the value of $Y$ on the right block. The two totals there change, and they still agree.' },
    ],
    controls: [{ id: 'y', label: '$Y$ on the right', min: 0, max: 3, step: 0.5, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), xs = [2, 4, 3, 5, 1, 3], B = 150, X = (i) => 48 + i * 54 + (i > 2 ? 8 : 0), k = 12, y2 = end > 0 ? knob(end, v.y, 3, 2) : 2, ind = at(3) * (1 - at(4)) * (1 - end), Y = (i) => (ind > 0 ? (i > 2 ? mix(2, 1, at(3)) : 1 - at(3)) : i > 2 ? y2 : 1), sh = Math.max(at(2), end), avg = (i) => (i > 2 ? 3 : 3), val = (i) => xs[i] * mix(1, Y(i), sh); s.box(38, 16, 164, 142, 'blue', 1, 0.05, 1.5); s.box(206, 16, 158, 142, 'pink', 1, 0.05, 1.5); xs.forEach((x, i) => { s.bar(X(i), B, 22, val(i) * k * 0.62, i > 2 ? 'pink' : 'blue', 1); s.say(num(val(i)), X(i) + 11, B + 18, 1, 'ink', 13, 'center'); }); [0, 1].forEach((j) => { const h = avg(j * 3) * mix(1, Y(j * 3), sh) * k * 0.62; s.line([[X(j * 3) - 2, B - h], [X(j * 3 + 2) + 24, B - h]], 'yellow', Math.max(at(1), end), 4); }); s.say('X', 24, 100, 1 - sh, 'ink', 15, 'center'); s.say('XY', 24, 100, sh, 'ink', 15, 'center'); s.say(`Y = ${num(Y(0))}`, 120, 30, Math.max(at(0), sh), 'blue', 14, 'center'); s.say(`Y = ${num(Y(3))}`, 285, 30, Math.max(at(0), sh), 'pink', 14, 'center'); const tot = (a, b) => total(range(a, b).map((i) => val(i))), o = Math.max(at(1), end); s.say(`total ${num(tot(0, 2))}`, 120, 190, o, 'blue', 15, 'center'); s.say(`total ${num(tot(3, 5))}`, 285, 190, o, 'pink', 15, 'center'); s.say(`3 · ${num(mix(1, Y(0), sh))} · 3 = ${num(9 * mix(1, Y(0), sh))}`, 120, 214, o, 'yellow', 14, 'center'); s.say(`3 · ${num(mix(1, Y(3), sh))} · 3 = ${num(9 * mix(1, Y(3), sh))}`, 285, 214, o, 'yellow', 14, 'center'); ['1 on an event', 'staircase', 'Y ≥ 0', 'any Y'].forEach((t, i) => { const q = at(4) * (1 - end), x = 58 + i * 94; s.box(x - 44, 248, 88, 30, 'green', q * clamp(at(4) * 5 - i), 0.2, 1.2); s.say(t, x, 263, q * clamp(at(4) * 5 - i), 'ink', 12, 'center'); }); s.say('the totals agree on both blocks', 200, 263, end, 'green', 15, 'center');
    },
  },
  '39.6': {
    title: 'When the order of adding matters',
    beats: [
      { say: 'Add $1 - \\frac12 + \\frac13 - \\frac14 + \\cdots$ in this order: it settles at $\\ln 2 = 0.69$.' },
      { say: 'Now the same terms in another order: two plus terms, then one minus term. $1 + \\frac13 - \\frac12 + \\frac15 + \\frac17 - \\frac14 + \\cdots$. It settles at 1.04.' },
      { say: 'The same numbers, each used once, another total. How can that be? The plus terms alone add up to $\\infty$, the minus terms alone to $-\\infty$.' },
      { say: 'So there’s an endless store of both, and you can steer to any goal: above it take a minus term, below it a plus term. The terms shrink, so the overshoot vanishes.' },
      { say: 'If $\\sum|a_n|$ is finite, both stores are finite, and no order changes the total. For terms $\\ge 0$ order never matters. That is why a mean is defined with $E|X| < \\infty$.' },
      { say: 'Move the goal, and let the same terms go there.' },
    ],
    controls: [{ id: 'g', label: 'goal', min: -0.5, max: 2, step: 0.25, value: 1.5, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), N = 70, X = (i) => 40 + (i / N) * 340, Y = (y) => 170 - y * 72, seq = (kind, goal) => { let p = 1, m = 2, t = 0; const out = [0]; for (let i = 0; i < N; i++) { const plus = kind === 'a' ? i % 2 === 0 : kind === 'b' ? i % 3 < 2 : t <= goal; if (plus) { t += 1 / p; p += 2; } else { t -= 1 / m; m += 2; } out.push(t); } return out; }, ln = (a, c, o, u) => { s.line(a.map((y, i) => [X(i), Y(y)]), c, o, 1.8, { upto: u }); }; s.axis(40, 384, Y(0), []); s.up(40, 246, 14, [[Y(0), '0'], [Y(1), '1'], [Y(2), '2']]); const st = at(2) * (1 - at(3)) * (1 - end), one = (1 - at(2)) * (1 - end), goal = end > 0 ? knob(end, v.g, -0.5, 1.5) : 1.5, go = Math.max(at(3) * (1 - at(4)), end); ln(seq('a'), 'blue', one, at(0)); s.dash([[40, Y(Math.log(2))], [380, Y(Math.log(2))]], 'blue', one * at(0) * 0.7, 1.2); s.say('0.69', 384, Y(0.69) + 14, one * at(0), 'blue', 14, 'right'); ln(seq('b'), 'pink', one, at(1)); s.say('1.04', 384, Y(1.04) - 14, one * at(1), 'pink', 14, 'right'); if (st > 0) { let p = 0, m = 0; const P = [[X(0), Y(0)]], M = [[X(0), Y(0)]]; for (let i = 0; i < N; i++) { p += 1 / (2 * i + 1); m -= 1 / (2 * i + 2); if (Y(p) > 6) P.push([X(i + 1), Y(p)]); if (Y(m) < 250) M.push([X(i + 1), Y(m)]); } s.line(P, 'green', st, 3, { upto: at(2) }); s.line(M, 'red', st, 3, { upto: at(2) }); s.say('plus terms alone: ∞', 384, 24, st, 'green', 14, 'right'); s.say('minus terms alone: −∞', 384, 236, st, 'red', 14, 'right'); } s.dash([[40, Y(goal)], [380, Y(goal)]], 'yellow', go, 2); ln(seq('c', goal), 'green', go, end > 0 ? 1 : at(3)); s.say(`goal ${fix(goal)}`, 384, Y(goal) + (goal > 1.6 ? 14 : -14), go, 'yellow', 15, 'right', true); const ab = at(4) * (1 - end); if (ab > 0) { let t = 0, a = 0; const Q = [[X(0), Y(0)]], R = [[X(0), Y(0)]]; for (let i = 0; i < N; i++) { t += (i % 2 ? -1 : 1) * 0.6 ** i; Q.push([X(i + 1), Y(t)]); const j = i % 3 === 2 ? 2 * Math.floor(i / 3) + 1 : 2 * (i - Math.floor(i / 3)); a += (j % 2 ? -1 : 1) * 0.6 ** j; R.push([X(i + 1), Y(a)]); } s.line(Q, 'blue', ab, 2.5, { upto: at(4) }); s.line(R, 'pink', ab, 2.5, { upto: at(4) }); s.say('1 − 0.6 + 0.36 − …: both orders give 0.625', 384, 24, ab, 'green', 14, 'right'); } s.say('terms used', 384, 272, 1, 'soft', 12, 'right');
    },
  },
  '39.7': {
    title: 'Adding up squares',
    beats: [
      { say: 'What’s $1 + 4 + 9 + \\cdots + n^2$? For $1 + 2 + \\cdots + n$ a mirrored copy helped. Here three copies do it.' },
      { say: 'Write each square as a sum: $k^2 = k + k + \\cdots + k$. So one 1, two 2s, three 3s, in a triangle.' },
      { say: 'Turn the triangle twice and lay the three on top of each other. In the top corner stand 1, $n$ and $n$: together $2n + 1$.' },
      { say: 'One step down or across, one number goes up by 1 and another down by 1. So in each place the three add up to $2n + 1$.' },
      { say: 'There are $\\frac{n(n+1)}{2}$ places, so three times the sum is $\\frac{n(n+1)}{2}(2n + 1)$: $\\sum k^2 = \\frac{n(n+1)(2n+1)}{6}$. That gives the variance of a fair die, for example.' },
      { say: 'Move $n$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 2, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(knob(end, v.n, 6, 4)) : 4, d = Math.min(38, 200 / n), sq = (1 - at(1)) * (1 - end); if (sq > 0) { let x = 30; range(1, 4).forEach((k) => { range(0, k - 1).forEach((i) => range(0, k - 1).forEach((j) => s.box(x + j * 24, 180 - (i + 1) * 24, 22, 22, ['blue', 'green', 'pink', 'yellow'][k - 1], sq * clamp(at(0) * 5 - k + 1), 0.5, 1))); s.say(String(k * k), x + k * 12, 198, sq, 'ink', 15, 'center'); x += k * 24 + 22; }); } const t = Math.max(at(1), end), tri = Math.max(at(2), end), all = Math.max(at(3), end); const c = [110, 34]; range(1, n).forEach((r) => range(1, r).forEach((j) => { const x = c[0] + (j - (r + 1) / 2) * d, y = c[1] + (r - 1) * d * 0.95, a = r, b = n + j - r, e = n + 1 - j; const o = t * clamp(t * (n + 1) - r + 1); s.circle(x, y, d * 0.42, all ? 'yellow' : 'soft', o, 0.12 + 0.2 * all, 1.2); if (all < 1 || !end) s.say(String(a), x, y, o * (1 - all), 'blue', 15, 'center', true); s.say(String(2 * n + 1), x, y, all, 'yellow', Math.min(15, d * 0.42), 'center', true); void b; void e; if (end > 0 && end < 1 && Math.floor(end * n * (n + 1) / 2) === (r * (r - 1)) / 2 + j - 1) s.circle(x, y, d * 0.47, 'ink', 1, 0, 3); })); [['blue', (r) => r, 0], ['green', (r, j) => n + j - r, 1], ['pink', (r, j) => n + 1 - j, 2]].forEach(([col, f, k]) => { const cx = 264, cy = 26 + k * 74, h = 62 / n; range(1, n).forEach((r) => range(1, r).forEach((j) => s.say(String(f(r, j)), cx + (j - (r + 1) / 2) * h * 1.5, cy + (r - 1) * h, k ? tri * clamp(tri * 2 - (k - 1)) : tri, col, Math.min(14, Math.max(11, h)), 'center'))); }); s.say('+', 330, 52, tri, 'ink', 16, 'center'); s.say('+', 330, 126, tri, 'ink', 16, 'center'); const p = (n * (n + 1)) / 2; s.say(`${p} places · ${2 * n + 1} / 3 = ${(p * (2 * n + 1)) / 3}`, 200, 268, Math.max(at(4), end), 'yellow', 18, 'center', true);
    },
  },
  '39.8': {
    title: 'A sum with a growing factor',
    beats: [
      { say: 'The mean of a waiting time leads to $1 + 2r + 3r^2 + 4r^3 + \\cdots$. The factors grow, the powers shrink. What does it add up to?' },
      { say: 'Draw it as bars: one of width 1, two of width $r$, three of width $r^2$. Then sort differently: by rows.' },
      { say: 'The first row holds $1 + r + r^2 + \\cdots = \\frac{1}{1 - r}$. The second lacks the 1: $r + r^2 + \\cdots = \\frac{r}{1 - r}$. Then $\\frac{r^2}{1 - r}$.' },
      { say: 'Add the rows: $\\frac{1}{1 - r}(1 + r + r^2 + \\cdots) = \\frac{1}{(1 - r)^2}$.' },
      { say: 'Quicker with slopes: differentiate $\\sum r^k = \\frac{1}{1 - r}$ on both sides: $\\sum k r^{k-1} = \\frac{1}{(1 - r)^2}$. So with chance $p = 1 - r$ the mean wait is $p \\cdot \\frac{1}{p^2} = \\frac1p$.' },
      { say: 'Move $r$.' },
    ],
    controls: [{ id: 'r', label: '$r$', min: 0.1, max: 0.9, step: 0.05, value: 0.7, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), r = end > 0 ? knob(end, v.r, 0.9, 0.7) : 0.7, row = Math.max(at(2), end), sl = at(4) * (1 - end), o = 1 - sl; if (o > 0) { range(0, 6).forEach((i) => range(i, 7).forEach((k) => { const h = 26, w = 36 * r ** k + 1; s.bar(40 + k * 40, 40 + i * 30 + h, w, h, row > 0 ? ['blue', 'green', 'pink', 'yellow', 'red', 'blue', 'green'][i] : 'blue', o * clamp(Math.max(at(1), end) * 9 - k), 0.75); })); range(0, 7).forEach((k) => { s.say(k ? `${k + 1}r${['', '', '²', '³', '⁴', '⁵', '⁶', '⁷'][k]}` : '1', 58 + k * 40, 22, o * clamp(at(0) * 9 - k), 'ink', 14, 'center'); }); range(0, 3).forEach((i) => s.say(fix(r ** i / (1 - r)), 384, 53 + i * 30, o * row, ['blue', 'green', 'pink', 'yellow'][i], 14, 'right', true)); s.say(`1/(1 − r)² = ${fix(1 / (1 - r) ** 2)}`, 384, 266, o * Math.max(at(3), end), 'yellow', 17, 'right', true); }
      if (sl > 0) { const X = (x) => 50 + x * 320, Y = (y) => 236 - y * 22, f = (x) => 1 / (1 - x), a = 0.6; s.axis(50, 384, 236, [[X(0), '0'], [X(0.6), '0.6'], [X(1), '1']], sl); s.curve(f, 0, 0.9, X, Y, 'blue', sl, 3); const m = f(a) ** 2; s.line([[X(a - 0.2), Y(f(a) - 0.2 * m)], [X(a + 0.2), Y(f(a) + 0.2 * m)]], 'yellow', sl, 2.5); s.dot(X(a), Y(f(a)), 'yellow', sl, 6); s.say('1/(1 − r)', X(0.3), 160, sl, 'blue', 15, 'center'); s.say('its slope: 1/(1 − r)²', 50, 40, sl, 'yellow', 16, 'left', true); s.say('at 0.6: 6.25', 50, 66, sl, 'yellow', 14); }
    },
  },
  '39.9': {
    title: 'Interest on interest',
    beats: [
      { say: 'One pound, 100% interest a year. Paid once: 2 pounds. Paid twice, 50% each: $1.5^2 = 2.25$. Paid $n$ times: $\\left(1 + \\frac1n\\right)^n$.' },
      { say: 'Monthly 2.61, daily 2.71. It grows, but not beyond all bounds: it goes to $e = 2.718\\ldots$' },
      { say: 'With rate $x$: $\\left(1 + \\frac xn\\right)^n \\to e^x$. Why? Take logarithms: $n\\ln\\left(1 + \\frac xn\\right)$, and $\\ln(1 + u) \\approx u$ for small $u$. So it goes to $n \\cdot \\frac xn = x$.' },
      { say: 'In probability $x$ is usually negative: $n$ rare risks of $\\frac\\lambda n$ each, none happens. $\\left(1 - \\frac\\lambda n\\right)^n \\to e^{-\\lambda}$. That’s where the Poisson law comes from.' },
      { say: 'It may also bend slightly: if $x_n \\to x$, then $\\left(1 + \\frac{x_n}{n}\\right)^n \\to e^x$ all the same. Small errors die away.' },
      { say: 'Move $x$ and $n$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 40, step: 1, value: 4 }, { id: 'x', label: '$x$', min: -2, max: 1.5, step: 0.25, value: 1, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), x = end > 0 ? v.x : at(3) > 0 ? mix(1, -1.5, at(3)) : 1, n = end > 0 ? Math.round(knob(end, v.n, 40, 4)) : at(1) > 0 ? Math.round(mix(2, 24, at(1))) : at(0) < 0.4 ? 1 : 2, X = (t) => 50 + t * 300, top = Math.max(1, Math.exp(x)) * 1.12, Y = (y) => 220 - (y / top) * 170; s.axis(50, 384, 220, [[X(0), '0'], [X(1), '1 year']]); s.up(50, 220, 40, [[Y(1), '1']]); s.curve((t) => Math.exp(x * t), 0, 1, X, Y, 'soft', Math.max(at(1), end), 3); const pts = []; let y = 1; range(0, n - 1).forEach((i) => { pts.push([X(i / n), Y(Math.max(0, y))]); pts.push([X((i + 1) / n), Y(Math.max(0, y))]); y *= 1 + x / n; pts.push([X((i + 1) / n), Y(Math.max(0, y))]); }); s.line(pts, 'blue', 1, 2.6, { upto: at(0) < 0.4 ? at(0) / 0.4 : 1 }); s.dot(X(1), Y(Math.max(0, y)), 'yellow', clamp(at(0) * 3 - 0.6), 6); s.say(`n = ${n}: ${fix(y, 3)}`, 60, 24, clamp(at(0) * 3), 'blue', 17, 'left', true); s.say(`limit ${fix(Math.exp(x), 3)}`, 384, 24, Math.max(at(1), end), 'ink', 15, 'right'); s.say(x < -0.01 ? 'nothing happens: exp(−λ)' : 'n · ln(1 + x/n) → x', 60, 262, at(2) * (1 - at(4)) * (1 - end), 'green', 15); s.say('x + 1/n in place of x: the same limit', 60, 262, at(4) * (1 - end), 'pink', 15); if (at(4) > 0 && !end) { let z = 1; const q = [[X(0), Y(1)]]; range(1, n).forEach((i) => { z *= 1 + (x + 1 / n) / n; q.push([X(i / n), Y(z)]); }); s.line(q, 'pink', at(4), 2); }
    },
  },
  '39.10': {
    title: 'The binomial theorem',
    beats: [
      { say: 'Multiply out $(x + y)^3 = (x + y)(x + y)(x + y)$. From each bracket you take either $x$ or $y$.' },
      { say: 'Three choices of two: 8 products. $xxx$, $xxy$, $xyx$, $yxx$, and so on. Many are the same up to order.' },
      { say: 'How often does $x^2y$ come? As often as you can pick the one bracket that gives the $y$: $\\binom31 = 3$ times.' },
      { say: 'In general: $(x + y)^n = \\sum_{k=0}^n \\binom nk x^{n-k}y^k$. The numbers form Pascal’s triangle.' },
      { say: 'Put in $x = q$, $y = p$ with $p + q = 1$: the binomial chances add up to $1^n = 1$. With $x = y = 1$: $\\sum\\binom nk = 2^n$. With $y = -1$: 0.' },
      { say: 'Move $n$ and $p$. The terms of $(q + p)^n$ always fill the bar.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 10, step: 1, value: 3 }, { id: 'p', label: '$p$', min: 0.1, max: 0.9, step: 0.1, value: 0.4, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(knob(end, v.n, 10, 3)) : 3, p = end > 0 ? v.p : 0.4, w = (1 - at(3)) * (1 - end), pas = at(3) * (1 - end), bar = Math.max(at(4), end); if (w > 0) { [0, 1, 2].forEach((i) => { s.say('(x + y)', 90 + i * 110, 30, w, 'ink', 19, 'center'); }); const all = range(0, 7).map((m) => [4, 2, 1].map((b) => (m & b ? 'y' : 'x')).join('')).sort((a, b) => a.split('y').length - b.split('y').length); const grp = Math.max(at(2), 0); const cnt = {}; all.forEach((t, i) => { const k = t.split('y').length - 1, r = (cnt[k] = (cnt[k] ?? -1) + 1), x = mix(50 + (i % 4) * 100, 56 + k * 96, grp), y = mix(90 + Math.floor(i / 4) * 44, 84 + r * 38, grp), o = w * clamp(at(1) * 10 - i); s.box(x - 32, y - 15, 64, 30, ['blue', 'green', 'yellow', 'pink'][k], o, 0.3, 1.5); s.say(t, x, y, o, 'ink', 16, 'center'); }); if (at(0) > 0 && at(1) === 0) [[72, 1], [218, 1], [292, 1]].forEach(([x], i) => s.arrow([x, 90], [x, 46], ['blue', 'yellow', 'blue'][i], at(0), 2.5)); ['1', '3', '3', '1'].forEach((t, k) => s.say(`${t} ·`, 34 + k * 96, 216, w * grp, 'ink', 15)); ['x³', 'x²y', 'xy²', 'y³'].forEach((t, k) => s.say(t, 54 + k * 96, 216, w * grp, ['blue', 'green', 'yellow', 'pink'][k], 17, 'left', true)); }
      if (pas > 0) range(0, 5).forEach((r) => range(0, r).forEach((k) => s.say(String(C(r, k)), 200 + (k - r / 2) * 46, 26 + r * 27, pas * clamp(at(3) * 7 - r), r === 3 ? 'yellow' : 'ink', 17, 'center', r === 3))); if (bar > 0) { let x = 30; const P = range(0, n).map((k) => C(n, k) * p ** k * (1 - p) ** (n - k)); s.box(30, 210, 340, 34, 'soft', bar, 0.05, 1.5); P.forEach((q, k) => { s.bar(x, 244, Math.max(0, 340 * q - 1), 34, ['blue', 'green', 'yellow', 'pink', 'red'][k % 5], bar); if (340 * q > 30) s.say(fix(q), x + 170 * q, 227, bar, 'back', 13, 'center'); if (340 * q > 14) s.say(String(k), x + 170 * q, 258, bar, 'soft', 12, 'center'); x += 340 * q; }); s.say(`(${fix(1 - p, 1)} + ${fix(p, 1)})${['', '¹', '²', '³', '⁴', '⁵', '⁶', '⁷', '⁸', '⁹', '¹⁰'][n]} = 1`, 200, 282, bar, 'yellow', 17, 'center', true); if (end > 0) P.forEach((q, k) => { const z = 60 + k * 28; s.bar(z, 186, 20, q * 150, ['blue', 'green', 'yellow', 'pink', 'red'][k % 5], end); s.say(String(C(n, k)), z + 10, 186 - q * 150 - 9, end, 'ink', 11, 'center'); }); }
    },
  },
  '39.11': {
    title: 'One club, counted twice',
    beats: [
      { say: 'From $n$ people choose a committee of $k$, and one of them as its chair. In how many ways?' },
      { say: 'First the committee, then the chair among them: $\\binom nk \\cdot k$.' },
      { say: 'Or first the chair from all $n$, then the other $k - 1$ from the $n - 1$ who are left: $n\\binom{n-1}{k-1}$.' },
      { say: 'The same thing counted, so $k\\binom nk = n\\binom{n-1}{k-1}$. The factor $k$ is swallowed: this is called absorption.' },
      { say: 'Useful in a flash: the binomial mean. $\\sum k\\binom nk p^kq^{n-k} = np\\sum\\binom{n-1}{k-1}p^{k-1}q^{n-k} = np \\cdot 1$.' },
      { say: 'Move $n$ and $k$.' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 4, max: 9, step: 1, value: 6 }, { id: 'k', label: '$k$', min: 1, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), n = end > 0 ? Math.round(knob(end, v.n, 9, 6)) : 6, k = end > 0 ? v.k : 3, X = (i) => 40 + (i + 0.5) * (320 / n), team = range(0, n - 1).filter((i) => [1, 3, 4, 2, 0].slice(0, k).includes(i)), ch = team[Math.floor(team.length / 2)], row = (y, a, b, o) => range(0, n - 1).forEach((i) => { const inn = team.includes(i); s.circle(X(i), y, 14, inn ? 'blue' : 'soft', o, 0.1 + (inn ? 0.5 * a : 0), 2); if (i === ch) { s.circle(X(i), y, 14, 'yellow', o * b, 0.7, 2); s.say('chair', X(i), y - 25, o * b, 'yellow', 12, 'center'); } }); if (at(1) === 0 && !end) row(100, at(0), at(0), 1); const a = Math.max(at(1), end), b = Math.max(at(2), end); if (a > 0) { const u = end > 0 ? 1 : at(1); row(56, clamp(u * 2), clamp(u * 2 - 1), a); s.say(`C(${n}, ${k}) · ${k} = ${C(n, k)} · ${k} = ${C(n, k) * k}`, 200, 96, a, 'blue', 17, 'center', true); } if (b > 0) { const u = end > 0 ? 1 : at(2); row(160, clamp(u * 2 - 1), clamp(u * 2), b); s.say(`${n} · C(${n - 1}, ${k - 1}) = ${n} · ${C(n - 1, k - 1)} = ${n * C(n - 1, k - 1)}`, 200, 200, b, 'yellow', 17, 'center', true); } s.say('the same clubs, so the same number', 200, 236, Math.max(at(3), end), 'green', 15, 'center'); s.say('so the mean of a binomial is n · p', 200, 268, at(4) * (1 - end), 'pink', 16, 'center', true);
    },
  },
  '40.9': {
    title: 'A slope at a single point',
    beats: [
      { say: 'How steep is $f(x) = x^2$ at the point 1? Steepness needs two points: rise over run. So take a second one, $h$ further on.' },
      { say: 'The line through both, the secant, has slope $\\frac{f(1 + h) - f(1)}{h} = \\frac{(1 + h)^2 - 1}{h} = 2 + h$.' },
      { say: 'Let $h$ shrink. The secant turns, and comes to rest on the tangent. Its slope: 2. That is the derivative $f\'(1)$.' },
      { say: 'You can’t just put in $h = 0$: that gives $\\frac00$. But the limit exists. At any place $x$: $\\frac{(x + h)^2 - x^2}{h} = 2x + h \\to 2x$.' },
      { say: 'Close up the curve looks like its tangent: $f(x + h) \\approx f(x) + f\'(x)h$. At a corner, as in $|x|$ at 0, left and right disagree: no derivative there.' },
      { say: 'Move $h$ and the place $x$.' },
    ],
    controls: [{ id: 'h', label: '$h$', min: 0.1, max: 1.5, step: 0.1, value: 1, format: (x) => fix(x, 1) }, { id: 'x', label: '$x$', min: -1, max: 1, step: 0.25, value: 1, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), cor = at(4) * (1 - end), f = (x) => mix(x * x, Math.abs(x), cor > 0 ? at(4) : 0), x = end > 0 ? v.x : cor > 0 ? 0 : 1, h = end > 0 ? knob(end, v.h, 0.1, 1) : at(2) > 0 ? mix(1, 0.04, at(2)) : 1, X = (t) => 150 + t * 85, Y = (y) => 236 - y * 36, sl = (f(x + h) - f(x)) / h; s.axis(30, 384, 236, [-1, 0, 1, 2].map((t) => [X(t), num(t)])); s.curve(f, -1.4, 2.6, X, Y, 'blue', 1, 3); s.dot(X(x), Y(f(x)), 'yellow', 1, 6); const o = 1 - cor; s.dot(X(x + h), Y(f(x + h)), 'pink', o * at(0), 6); s.line([[X(x), Y(f(x))], [X(x + h), Y(f(x))]], 'green', o * at(0), 3); s.line([[X(x + h), Y(f(x))], [X(x + h), Y(f(x + h))]], 'red', o * at(0), 3); s.say('h', X(x + h / 2), Y(f(x)) + 13, o * at(0) * (h > 0.15 ? 1 : 0) * (1 - end), 'green', 14, 'center'); const cut = (y) => (y < -0.5 ? NaN : y), L = (t) => cut(f(x) + sl * (t - x)); s.curve(L, -1.4, 2.6, X, Y, 'pink', o * Math.max(at(1), end), 2.2); if (end > 0) s.curve((t) => cut(x * x + 2 * x * (t - x)), -1.4, 2.6, X, Y, 'soft', 1, 1.5, { dash: true }); s.say(`slope ${fix(sl)}`, 30, 26, o * Math.max(at(1), end), 'pink', 17, 'left', true); s.say(`h = ${fix(h)}`, 30, 50, o * Math.max(at(1), end), 'green', 14); s.say(`2x + h, so ${num(2 * x, 2)} in the limit`, 30, 276, o * Math.max(at(3), end), 'yellow', 15); s.say('|x| at the corner: −1 or +1, no slope', 200, 276, cor, 'red', 15, 'center'); if (cor > 0) { s.line([[X(0), Y(0)], [X(-1.2), Y(1.2)]], 'red', cor, 4); s.line([[X(0), Y(0)], [X(1.2), Y(1.2)]], 'green', cor, 4); }
    },
  },
  '40.10': {
    title: 'Chains and products',
    beats: [
      { say: 'Two wheels in a row: $u = 3x$ turns three times as fast as $x$, and $y = 2u$ twice as fast as $u$. So $y$ turns $3 \\cdot 2 = 6$ times as fast.' },
      { say: 'That’s the chain rule: factors of small changes multiply. $\\frac{d}{dx}f(g(x)) = f\'(g(x)) \\cdot g\'(x)$: outer slope at the inner value, times inner slope.' },
      { say: 'Example: $e^{-x^2/2}$, the bell. Outside $e^u$, inside $u = -\\frac{x^2}{2}$ with slope $-x$. So the slope is $-x\\,e^{-x^2/2}$: 0 at the top.' },
      { say: 'Now a product: a rectangle with sides $f$ and $g$. If both grow a little, the area grows by two strips: $g \\cdot df + f \\cdot dg$, and a tiny corner.' },
      { say: 'The corner $df \\cdot dg$ is small of second order and drops out: $(fg)\' = f\'g + fg\'$.' },
      { say: 'Move the growth $h$ of both sides. The corner shrinks much faster than the strips.' },
    ],
    controls: [{ id: 'h', label: 'growth', min: 0.02, max: 0.5, step: 0.02, value: 0.3, format: (x) => fix(x) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), wh = (1 - at(2)) * (1 - end), be = at(2) * (1 - at(3)) * (1 - end), re = Math.max(at(3), end); if (wh > 0) { const a = 0.25 + at(0) * 0.9; [['x', 80, 58, 'blue', 1], ['u = 3x', 200, 44, 'green', 3], ['y = 2u', 310, 32, 'yellow', 6]].forEach(([t, x, r, c, k]) => { s.circle(x, 110, r, c, wh, 0.12, 2.5); const th = -Math.PI / 2 + a * k * 0.5; s.line([[x, 110], [x + r * Math.cos(th), 110 + r * Math.sin(th)]], c, wh, 4); s.say(t, x, 192, wh, c, 16, 'center'); }); s.say('× 3', 142, 38, wh, 'green', 17, 'center', true); s.say('× 2', 258, 38, wh, 'yellow', 17, 'center', true); s.say('in all × 6', 200, 230, wh * at(0), 'ink', 17, 'center', true); s.say('slopes along a chain multiply', 200, 262, wh * at(1), 'pink', 15, 'center'); } if (be > 0) { const X = (x) => 200 + x * 55, Y = (y) => 210 - y * 130, f = (x) => Math.exp((-x * x) / 2), x = mix(-2, 1, at(2)), m = -x * f(x); s.axis(30, 384, 210, [-2, -1, 0, 1, 2].map((t) => [X(t), num(t)]), be); s.curve(f, -3, 3, X, Y, 'blue', be, 3); s.line([[X(x - 0.9), Y(f(x) - 0.9 * m)], [X(x + 0.9), Y(f(x) + 0.9 * m)]], 'yellow', be, 2.5); s.dot(X(x), Y(f(x)), 'yellow', be, 6); s.say(`slope −x · exp(−x²/2) = ${fix(m)}`, 200, 262, be, 'yellow', 16, 'center', true); } if (re > 0) { const h = end > 0 ? knob(end, v.h, 0.02, 0.3) : at(4) > 0 ? mix(0.3, 0.08, at(4)) : 0.3 * at(3), W = 190, H = 120, x = 60, y = 70, k = 110; s.box(x, y, W, H, 'blue', re, 0.25); s.say('f · g', x + W / 2, y + H / 2, re, 'ink', 17, 'center'); s.box(x + W, y, h * k, H, 'green', re, 0.5); s.box(x, y - h * k * 0.9, W, h * k * 0.9, 'pink', re, 0.5); s.box(x + W, y - h * k * 0.9, h * k, h * k * 0.9, 'red', re, 0.8); s.say('f', x + W / 2, y + H + 14, re, 'soft', 15, 'center'); s.say('g', x - 14, y + H / 2, re, 'soft', 15, 'center'); s.say('g · df', x + W + h * k + 8, y + H / 2, re, 'green', 15); s.say('f · dg', x - 8, 44, re, 'pink', 15, 'right'); s.say(`strips ${fix(2 * h)}`, 60, 240, Math.max(at(4), end), 'green', 16, 'left', true); s.say(`corner ${fix(h * h, 4)}`, 220, 240, Math.max(at(4), end), 'red', 16, 'left', true); s.say('(with f = g = 1, both growing by h)', 60, 268, Math.max(at(4), end), 'soft', 13); }
    },
  },
  '40.11': {
    title: 'One matrix after another',
    beats: [
      { say: 'A matrix moves the whole plane. Its columns say where the arrows $(1, 0)$ and $(0, 1)$ go. $B = \\begin{pmatrix}0 & -1\\\\1 & 0\\end{pmatrix}$: a quarter turn.' },
      { say: 'Then a second: $A = \\begin{pmatrix}2 & 0\\\\0 & 1\\end{pmatrix}$ stretches everything twofold to the right.' },
      { say: 'Both together are again one matrix. Where does $(1, 0)$ go? First to $(0, 1)$, then $A$ leaves it there. That’s the first column of $AB$.' },
      { say: 'And $(0, 1)$ goes to $(-1, 0)$, then to $(-2, 0)$. So $AB = \\begin{pmatrix}0 & -2\\\\1 & 0\\end{pmatrix}$: each column of $AB$ is $A$ times a column of $B$. The right one acts first.' },
      { say: 'The other way round, first stretch, then turn: $BA = \\begin{pmatrix}0 & -1\\\\2 & 0\\end{pmatrix}$. A different result. Areas simply multiply: $\\det(AB) = \\det A \\cdot \\det B$.' },
      { say: 'Move the turn and the stretch.' },
    ],
    controls: [{ id: 't', label: 'turn, degrees', min: 0, max: 180, step: 15, value: 90 }, { id: 'k', label: 'stretch', min: 0.5, max: 2.5, step: 0.5, value: 2, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), O = [150, 150], u = 40, rot = (t) => { const a = (t * Math.PI) / 180; return [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)]; }, mul = (P, Q) => [P[0] * Q[0] + P[1] * Q[2], P[0] * Q[1] + P[1] * Q[3], P[2] * Q[0] + P[3] * Q[2], P[2] * Q[1] + P[3] * Q[3]], st = (k) => [k, 0, 0, 1], other = at(4) > 0 && !end; let M, name; if (end > 0) { M = mul(st(v.k), rot(end < 1 ? knob(end, v.t, 0, 90) : v.t)); name = 'AB'; } else if (other) { const q = at(4); M = q < 0.5 ? st(1 + 2 * q) : mul(rot(90 * (2 * q - 1)), st(2)); name = 'BA'; } else { M = mul(st(1 + at(1)), rot(90 * at(0))); name = at(1) > 0 ? 'AB' : 'B'; } const P = ([x, y]) => [O[0] + u * (M[0] * x + M[1] * y), O[1] - u * (M[2] * x + M[3] * y)]; s.line([[20, O[1]], [286, O[1]]], 'soft', 1, 1); s.line([[O[0], 16], [O[0], 284]], 'soft', 1, 1); range(-2, 2).forEach((i) => { s.line([P([i / 2, -1]), P([i / 2, 1])], 'soft', 0.4, 1); s.line([P([-1, i / 2]), P([1, i / 2])], 'soft', 0.4, 1); }); g.poly([P([0, 0]), P([1, 0]), P([1, 1]), P([0, 1])], { c: 'yellow', w: 1.5, fill: 0.25 }); s.arrow(P([0, 0]), P([1, 0]), 'green', 1, 4); s.arrow(P([0, 0]), P([0, 1]), 'pink', 1, 4); const c1 = other ? 1 : Math.max(at(2), end, at(1) === 0 ? 1 : 0), c2 = other ? 1 : Math.max(at(3), end, at(1) === 0 ? 1 : 0), n = (x) => num(Math.abs(x) < 1e-9 ? 0 : x, 1); s.say(`${name} =`, 308, 60, 1, 'ink', 17, 'left', true); s.say(n(M[0]), 326, 96, c1, 'green', 17, 'center', true); s.say(n(M[2]), 326, 126, c1, 'green', 17, 'center', true); s.say(n(M[1]), 370, 96, c2, 'pink', 17, 'center', true); s.say(n(M[3]), 370, 126, c2, 'pink', 17, 'center', true); s.line([[306, 84], [302, 84], [302, 138], [306, 138]], 'soft', 1, 1.5); s.line([[390, 84], [394, 84], [394, 138], [390, 138]], 'soft', 1, 1.5); s.say(`area × ${n(M[0] * M[3] - M[1] * M[2])}`, 304, 176, Math.max(at(1), end), 'yellow', 15); s.say(other ? 'stretch first' : 'turn first', 304, 206, Math.max(at(1), end), 'soft', 14);
    },
  },
  '40.12': {
    title: 'No mixture with a negative variance',
    beats: [
      { say: 'Two variables with covariance matrix $\\Sigma$. Mix them: $aX + bY$. Its variance is $a^2\\sigma_{11} + 2ab\\,\\sigma_{12} + b^2\\sigma_{22}$, for short $w^T\\Sigma w$ with $w = (a, b)$.' },
      { say: 'Go through all directions $w$ of length 1. In each, the cloud has a certain variance. As every variance, it’s at least 0.' },
      { say: 'So $w^T\\Sigma w \\ge 0$ for every $w$: such a matrix is called positive semidefinite. That’s the same as: no eigenvalue is below 0.' },
      { say: 'Zero does happen: if the cloud is flat, some mixture is constant. Then $\\Sigma$ has eigenvalue 0 and no inverse.' },
      { say: 'And not every symmetric table can be a covariance matrix: $\\begin{pmatrix}1 & 2\\\\2 & 1\\end{pmatrix}$ would give $X - Y$ the variance $1 - 4 + 1 = -2$. On the curve $w$ has length 1, so it is half that, $-1$.' },
      { say: 'Move $\\sigma_{12}$, with both variances 1. Beyond 1 the curve dives below 0: impossible.' },
    ],
    controls: [{ id: 'c', label: '$\\sigma_{12}$', min: -1.5, max: 1.5, step: 0.1, value: 0.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), c = end > 0 ? knob(end, v.c, 1.5, 0.6) : at(4) > 0 ? mix(1, 2, at(4)) : at(3) > 0 ? mix(0.6, 1, at(3)) : 0.6, ok = Math.abs(c) <= 1, z = normals(4012, 280), O = [100, 120], th = end > 0 ? 0.9 : at(1) > 0 ? Math.PI * mix(0.15, 0.75, at(1)) : 0.15 * Math.PI, q = (t) => 1 + 2 * c * Math.sin(t) * Math.cos(t); s.line([[10, 120], [190, 120]], 'soft', ok ? 1 : 0, 1); s.line([[100, 30], [100, 210]], 'soft', ok ? 1 : 0, 1); if (ok) range(0, 139).forEach((i) => { const x = z[2 * i], y = c * x + Math.sqrt(1 - c * c) * z[2 * i + 1], px = O[0] + 28 * x, py = O[1] - 28 * y; if (px > 8 && px < 194 && py > 24 && py < 216) s.dot(px, py, 'blue', clamp(at(0) * 142 - i) * 0.8, 2.2); }); else s.say('no such cloud', 100, 100, 1, 'red', 16, 'center', true); const d = [Math.cos(th), -Math.sin(th)], o = Math.max(at(1), end); s.line([[O[0] - 84 * d[0], O[1] - 84 * d[1]], [O[0] + 84 * d[0], O[1] + 84 * d[1]]], 'yellow', ok ? o : 0, 2); const w = Math.sqrt(Math.max(0, q(th))) * 28; s.line([[O[0] - w * d[0], O[1] - w * d[1]], [O[0] + w * d[0], O[1] + w * d[1]]], 'yellow', ok ? o : 0, 6); const X = (t) => 220 + (t / Math.PI) * 160, Y = (y) => 160 - y * 42; s.axis(220, 384, Y(0), [], o); s.curve(q, 0, Math.PI, X, Y, 'green', end > 0 ? 1 : at(1), 3); s.dot(X(th), Y(q(th)), 'yellow', o, 6); s.say('variance by direction', 384, 26, o, 'green', 14, 'right'); if (!ok) { s.under((t) => -Math.max(0, -q(t)), 0, Math.PI, X, Y, Y(0), 'red', 1, 0.5); } s.say('0', 212, Y(0), o, 'soft', 13, 'right'); s.say(`eigenvalues ${num(1 + c, 2)} and ${num(1 - c, 2)}`, 200, 256, Math.max(at(2), end), ok ? 'green' : 'red', 17, 'center', true); s.say(`σ₁₂ = ${fix(c, 1)}`, 100, 232, 1, 'ink', 14, 'center'); s.say(ok ? (Math.abs(c) > 0.995 ? 'flat: a mixture is constant' : '') : 'a variance below 0: impossible', 200, 282, Math.max(at(3), end), ok ? 'pink' : 'red', 14, 'center');
    },
  },
  '40.13': {
    title: 'The shadow on a plane',
    beats: [
      { say: 'A vector $y$ in space, and a plane spanned by two directions $a$ and $b$. Which point $\\hat y$ of the plane is nearest to $y$?' },
      { say: 'The foot of the perpendicular. For any other point the way there is the slanting side of a right-angled triangle, so longer.' },
      { say: 'So the rest $y - \\hat y$ is at right angles to both: $a \\cdot (y - \\hat y) = 0$ and $b \\cdot (y - \\hat y) = 0$. Two equations for the two unknowns in $\\hat y = sa + tb$.' },
      { say: 'If $a$ and $b$ are at right angles, each is found alone: $s = \\frac{y \\cdot a}{a \\cdot a}$, $t = \\frac{y \\cdot b}{b \\cdot b}$. Two shadows on lines, added up.' },
      { say: 'In general: with the matrix $A = (a\\ b)$ it’s $A^TA\\binom st = A^Ty$. That’s least squares: fitting with several predictors is this very shadow.' },
      { say: 'Turn the scene. The rest is always at right angles to the plane.' },
    ],
    controls: [{ id: 'r', label: 'turn, degrees', min: -60, max: 60, step: 10, value: 20 }],
    draw(g, at, v) {
      const s = stage(g), end = at(5), R = ((end > 0 ? knob(end, v.r, -50, 20) : 20) * Math.PI) / 180, O = [150, 200], e = 0.42, P = ([x, y, z]) => { const X = x * Math.cos(R) - y * Math.sin(R), Y = x * Math.sin(R) + y * Math.cos(R); return [O[0] + X * 42, O[1] - Y * 42 * e - z * 42]; }, a = [3, 0, 0], b = [0, 3, 0], S = [2.4, 1.8, 0], y = [2.4, 1.8, 3]; g.poly([[-1.2, -1.2, 0], [4, -1.2, 0], [4, 4, 0], [-1.2, 4, 0]].map(P), { c: 'soft', w: 1.2, fill: 0.12 }); s.arrow(P([0, 0, 0]), P(a), 'blue', 1, 3); s.arrow(P([0, 0, 0]), P(b), 'pink', 1, 3); s.say('a', P([3.3, 0, 0])[0], P([3.3, 0, 0])[1], 1, 'blue', 17, 'center'); s.say('b', P([0, 3.4, 0])[0], P([0, 3.4, 0])[1], 1, 'pink', 17, 'center'); s.arrow(P([0, 0, 0]), P(y), 'yellow', at(0) || end, 3.5); s.say('y', P(y)[0] + 14, P(y)[1], at(0), 'yellow', 18); const f = Math.max(at(1), end); s.line([P(y), P([2.4, 1.8, 3 - 3 * f])], 'red', f, 2.5); s.arrow(P([0, 0, 0]), P(S), 'green', f, 3.5); s.say('ŷ', P(S)[0] + 14, P(S)[1] + 6, f, 'green', 18); const wr = at(1) * (1 - at(2)) * (1 - end), Q = [3.4, 3.2, 0]; s.dash([P(y), P(Q)], 'soft', wr, 2); s.dash([P(S), P(Q)], 'soft', wr, 1.5); s.dot(...P(Q), 'ink', wr, 4); const rt = Math.max(at(2), end); s.line([P([2.0, 1.8, 0]), P([2.0, 1.8, 0.4]), P([2.4, 1.8, 0.4])], 'red', rt, 1.8); s.line([P([2.4, 1.4, 0]), P([2.4, 1.4, 0.4]), P([2.4, 1.8, 0.4])], 'red', rt, 1.8); const tw = Math.max(at(3), end); s.dash([P(S), P([2.4, 0, 0])], 'blue', tw, 1.8); s.dash([P(S), P([0, 1.8, 0])], 'pink', tw, 1.8); s.dot(...P([2.4, 0, 0]), 'blue', tw, 5); s.dot(...P([0, 1.8, 0]), 'pink', tw, 5); s.say('ŷ = 0.8 a + 0.6 b', 20, 26, tw, 'green', 16, 'left', true); s.say('fitting: the same shadow', 20, 50, at(4) * (1 - end), 'ink', 13); s.say('rest ⟂ plane', 20, 278, rt, 'red', 15);
    },
  },
};
void bell; void memo;
