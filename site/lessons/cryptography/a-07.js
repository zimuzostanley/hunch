// Chapters 7 to 9: telling two sources apart, a noisy probe, average against worst case, what negligible means, reductions, hybrids, Shannon's bound, a biased pad.
import { L, R, T, arrow, bin, box, cross, dp, during, film, gcd, key, md, mix, ones, range, seg, slide, sum, tickMark } from './a-lib.js';

const P0 = [0.35, 0.1, 0.25, 0.2, 0.1], Q0 = [0.1, 0.3, 0.25, 0.05, 0.3];
const distance = film('How well two sources can be told apart', [
  'Two five-sided dice, $P$ and $Q$, are loaded differently. The bars show how likely each face is.',
  'A fair coin picks a die, it is rolled, and you see the face. You must say which die it was.',
  'The best rule goes face by face: name the die whose bar is taller. No cleverness, and no amount of computing, can beat it.',
  ['Collect the parts by which $P$ wins. Together they come to 0.4. That is the statistical distance. The parts where $Q$ wins add up to the same.', 4],
  'You are right with probability $\\frac12 + \\frac12 \\times 0.4 = 0.7$. At distance 0 you can only guess, and at distance 1 you are never wrong.',
  ['Now someone tells you only "1 or 2" instead of the face. $P$ led on one and $Q$ on the other, so the gaps partly cancel: 0.2 is left.', 3.5],
  'Make the dice more alike, or merge the first faces. Processing the outcome can shrink the distance and can never raise it.',
], [slide('t', 'how different', 0, 100, 60, 1, (x) => `${x}%`), slide('m', 'faces merged', 1, 4, 1)], (g, at, v) => {
  const end = at(6) > 0, q = end ? P0.map((p, i) => mix(p, Q0[i], v.t / 100)) : Q0, merge = end ? v.m : at(5) > 0 ? 2 : 1, slideIn = end ? 1 : at(5), W = 46, x0 = 46, y0 = 196, H = 300 * Math.min(1, 0.5 / Math.max(sum(P0.slice(0, merge)), sum(q.slice(0, merge)))), grow = end ? at(6) : at(0);
  const groups = [range(merge), ...range(5 - merge, (i) => [i + merge])], pp = groups.map((k) => sum(k.map((i) => P0[i]))), qq = groups.map((k) => sum(k.map((i) => q[i]))), D = sum(pp.map((p, i) => Math.max(0, p - qq[i]))), mid = merge > 1 && slideIn > 0.5 || merge === 1;
  g.line([[x0 - 8, y0], [x0 + 5 * W + 4, y0]], { c: 'soft', w: 1.5 });
  const show = mid ? groups.map((k, i) => [k, pp[i], qq[i]]) : range(5, (i) => [[i], P0[i], q[i]]);
  show.forEach(([k, p, z]) => { const cx = x0 + (sum(k) / k.length + 0.5) * W, shift = !mid && k[0] < merge ? (x0 + (merge / 2) * W - cx) * slideIn * 1.4 : 0, x = cx + shift, best = end || at(2) > 0, w = 17; g.rect(x - w - 1, y0 - p * H * grow, w, p * H * grow, { c: 'blue', fill: best && p > z + 1e-9 ? 0.85 : 0.35, w: best && p > z + 1e-9 ? 2 : 1 }); g.rect(x + 1, y0 - z * H * grow, w, z * H * grow, { c: 'yellow', fill: best && z > p + 1e-9 ? 0.85 : 0.35, w: best && z > p + 1e-9 ? 2 : 1 }); T(g, k.length > 1 ? `${k[0] + 1} to ${k[k.length - 1] + 1}` : k[0] + 1, x, y0 + 14, { size: 12, c: 'soft', o: k.length > 1 || !(!mid && k[0] < merge) ? 1 : 1 - slideIn });
    if (best) T(g, Math.abs(p - z) < 1e-9 ? 'tie' : p > z ? 'say P' : 'say Q', x, y0 + 32, { size: 12, c: Math.abs(p - z) < 1e-9 ? 'soft' : p > z ? 'blue' : 'yellow', o: end ? 1 : at(2) * (mid ? 1 : 1 - slideIn) }); });
  T(g, 'P', 306, 40, { c: 'blue', bold: true, size: 15 }); g.rect(318, 33, 14, 14, { c: 'blue', fill: 0.6, w: 1 }); T(g, 'Q', 352, 40, { c: 'yellow', bold: true, size: 15 }); g.rect(364, 33, 14, 14, { c: 'yellow', fill: 0.6, w: 1 });
  const roll = at(1) * (1 - at(2)); if (roll > 0) { const f = Math.floor(at(1) * 11) % 5; box(g, f + 1, 320, 86, 44, 44, { c: 'ink', size: 22, bold: true, o: roll }); T(g, 'P or Q?', 342, 150, { o: roll, size: 15 }); }
  const o3 = end ? 1 : at(3); if (o3 > 0) { let y = 196; show.forEach(([k, p, z], i) => { if (p > z + 1e-9) { const h = (p - z) * H * 0.9, u = end ? 1 : at(5) > 0 ? 1 : seg(at(3), i, show.length), cx = x0 + (sum(k) / k.length + 0.5) * W - 18; y -= h; const [X, Y] = mix([cx, y0 - p * H], [326, y], u); g.rect(X, Y, mix(17, 34, u), h, { c: 'blue', fill: 0.85, w: 1.5, o: o3 }); } }); g.line([[318, 196], [368, 196]], { c: 'soft', w: 1.5, o: o3 }); T(g, `distance ${dp(D)}`, 343, 212, { size: 13, c: 'blue', o: during(o3, 0.7, 1) }); }
  const o4 = end ? 1 : at(4); T(g, `best chance of being right: ${dp(0.5 + D / 2)}`, 200, 252, { size: 16, bold: true, c: 'green', o: o4 }); g.rect(60, 270, 280, 10, { c: 'soft', fill: 0.12, w: 1, o: o4 }); g.rect(60, 270, 280 * (0.5 + D / 2) * o4, 10, { c: 'green', fill: 0.6, w: 0, o: o4 }); T(g, 'guessing', 200, 290, { size: 11, c: 'soft', o: o4 }); g.line([[200, 266], [200, 283]], { c: 'ink', w: 2, o: o4 });
});

const probe = film('What a noisy probe really tells you', [
  'Here are 128 equally likely keys. Eight of them, drawn in yellow, are “light”, and light keys use a little less power.',
  ['A probe reads the power. It is right 7 times in 8. So 7 of the 8 light keys make it say “light”.', 3],
  ['But it is also wrong 1 time in 8. Of the 120 heavy keys, 15 make it say “light” as well.', 3],
  'Suppose it says “light”. Then the key is one of the 22 ringed ones, and only 7 of those are light. So 7 in 22, about 32%.',
  'The probe is right 87.5% of the time, and yet the key is probably heavy. Light keys were rare to begin with, and that still counts.',
  'In odds it is simple. They were 8 to 120, which is 1 to 15. Each “light” multiplies them by 7. A second one gives 49 to 15.',
  'Change how many keys are light and how good the probe is. Watch how many readings Eve needs to be sure.',
], [slide('k', 'light keys', 1, 64, 12), slide('a', 'right', 55, 99, 80, 1, (x) => `${x}%`), slide('n', 'light readings', 1, 6, 3)], (g, at, v) => {
  const end = at(6) > 0, k = end ? v.k : 8, a = end ? v.a / 100 : 0.875, s = 15, x0 = 26, y0 = 40, X = (i) => x0 + (i % 16) * s + s / 2, Y = (i) => y0 + Math.floor(i / 16) * (s + 4) + s / 2, good = end ? Math.round(k * a) : 7, bad = end ? Math.round((128 - k) * (1 - a)) : 15;
  const spot = (i) => (i * 47 + 5) % 128, light = range(k, spot), heavy = range(128 - k, (i) => spot(i + k)), one = end ? 1 : at(1), two = end ? 1 : at(2);
  heavy.forEach((i, j) => { const hit = j < bad; g.dot([X(i), Y(i)], { r: 4, c: 'blue', o: (end || at(3) > 0) && !hit ? 0.25 : seg(at(0), i % 16, 16) }); if (hit) g.circle([X(i), Y(i)], 7, { c: 'red', w: 2, o: end ? at(6) : seg(two, j, bad) }); });
  light.forEach((i, j) => { const hit = j < good; g.dot([X(i), Y(i)], { r: 5, c: 'yellow', o: seg(at(0), i % 16, 16) }); if (hit) g.circle([X(i), Y(i)], 7, { c: 'red', w: 2, o: end ? at(6) : seg(one, j, good) }); });
  const S = (s2, y, o, c = 'ink', size = 13) => L(g, s2, 286, y, { o, c, size }); g.dot([292, 52], { c: 'yellow', r: 5 }); L(g, `light: ${k}`, 304, 52, { c: 'yellow' }); g.dot([292, 74], { c: 'blue', r: 4 }); L(g, `heavy: ${128 - k}`, 304, 74, { c: 'blue' }); g.circle([292, 96], 7, { c: 'red', w: 2, o: one }); L(g, 'probe says\n“light”', 304, 102, { c: 'red', o: one });
  if (!end) { S('7 of the 8', 144, at(1) * (1 - at(3)), 'yellow'); S('15 of the 120', 166, at(2) * (1 - at(3)), 'blue'); S('7 light out of', 144, at(3), 'ink'); S('7 + 15 = 22', 166, at(3), 'ink', 15); T(g, 'chance the key is light: 7/22 = 32%', 200, 226, { size: 16, bold: true, c: 'green', o: at(3) * (1 - at(5)) }); T(g, 'before the probe it was 8/128 = 6%', 200, 252, { c: 'soft', o: at(4) * (1 - at(5)) });
    const o = at(5), odds = [[1, 15], [7, 15], [49, 15]]; odds.forEach(([p, q], i) => { const u = seg(o, i, 3), y = 216 + i * 25, w = 210 * p / (p + q); g.rect(130, y, 210, 15, { c: 'blue', fill: 0.4, w: 0, o: u }); g.rect(130, y, w * u, 15, { c: 'yellow', fill: 0.85, w: 0, o: u }); R(g, `${p} to ${q}`, 120, y + 8, { o: u }); L(g, `${Math.round(100 * p / (p + q))}%`, 348, y + 8, { o: u }); }); }
  else { const f = a / (1 - a); range(v.n + 1, (i) => { const o = k / (128 - k) * f ** i, p = o / (1 + o), h = Math.min(17, 100 / (v.n + 1)), y = 196 + i * h; g.rect(130, y, 210, h - 4, { c: 'blue', fill: 0.4, w: 0 }); g.rect(130, y, 210 * p * at(6), h - 4, { c: 'yellow', fill: 0.85, w: 0 }); R(g, i ? `after ${i}` : 'before', 120, y + h / 2 - 2, { size: 12 }); L(g, p > 0.999 ? '>99.9%' : `${p > 0.99 ? dp(100 * p, 1) : Math.round(100 * p)}%`, 346, y + h / 2 - 2, { size: 12 }); }); S(`one reading:\n${good} of ${good + bad}`, 146, 1); }
});

const lopsided = film('Why average surprise is the wrong measure', [
  'A good generator: 16 keys, each with probability $1/16$. A guess at the key is right 1 time in 16. That is 4 bits.',
  ['A broken one: half the time it gives the same key. The rest of the time it gives one of 64 others.', 3],
  'Shannon entropy averages the surprise $\\log_2 \\frac1p$. Half the time it is 1 bit, half the time 7 bits. The average is 4 bits again.',
  ['By that measure both are equally good. But let Eve guess. Against the broken one, her very first guess is right half the time.', 3.5],
  'Min-entropy looks only at the likeliest key: $\\log_2 2 = 1$ bit for the broken one. That is the number an attacker cares about.',
  'Hashing the key to 256 bits changes nothing. The same key comes out half the time, just with a longer name.',
  'Set the favourite’s share and the number of others. Shannon entropy can be large while min-entropy stays near 0.',
], [slide('p', 'favourite', 2, 90, 30, 1, (x) => `${x}%`), slide('k', 'others', 1, 10, 6, 1, (x) => String(2 ** x))], (g, at, v) => {
  const end = at(6) > 0, p = end ? v.p / 100 : 0.5, m = 2 ** (end ? v.k : 6), H = p * Math.log2(1 / p) + (1 - p) * Math.log2(m / (1 - p)), top = Math.max(p, (1 - p) / m), Hm = Math.log2(1 / top);
  const y0 = 170, sc = 230; const o0 = end ? 0 : 1; g.line([[24, y0], [176, y0]], { c: 'soft', w: 1.5, o: o0 }); range(16, (i) => g.rect(28 + i * 9, y0 - sc / 16 * seg(at(0), i, 16), 7, sc / 16 * seg(at(0), i, 16), { c: 'green', fill: 0.7, w: 0, o: o0 })); T(g, '16 equal keys', 100, y0 + 14, { c: 'green', size: 12, o: o0 });
  const xb = end ? 90 : 224, wide = end ? 230 : 152, o1 = end ? 1 : at(1), show = Math.min(m, 64), w = (wide - 26) / show; g.line([[xb, y0], [xb + wide, y0]], { c: 'soft', w: 1.5, o: o1 }); g.rect(xb + 3, y0 - sc * 0.6 * p * o1, 14, sc * 0.6 * p * o1, { c: 'red', fill: 0.75, w: 0, o: o1 }); range(show, (i) => g.rect(xb + 24 + i * w, y0 - Math.max(1.5, sc * 0.6 * (1 - p) / m * (end ? 1 : 1)) * o1, Math.max(1, w - 0.6), Math.max(1.5, sc * 0.6 * (1 - p) / m) * o1, { c: 'red', fill: 0.6, w: 0, o: o1 })); T(g, `one favourite, ${m} others`, xb + wide / 2, y0 + 14, { c: 'red', size: 12, o: o1 });
  if (!end) { T(g, 'average surprise', 200, 206, { size: 12, c: 'soft', o: at(2) }); T(g, '4 bits', 100, 226, { size: 18, c: 'green', bold: true, o: at(2) }); T(g, '4 bits', 300, 226, { size: 18, c: 'red', bold: true, o: at(2) }); T(g, 'min-entropy', 200, 252, { size: 12, c: 'soft', o: at(4) }); T(g, '4 bits', 100, 274, { size: 18, c: 'green', bold: true, o: at(4) }); T(g, '1 bit', 300, 274, { size: 18, c: 'red', bold: true, o: at(4) });
    const o3 = at(3) * (1 - at(4)); if (o3 > 0) { [[100, 'right 1 time in 16', 34], [300, 'right 1 time in 2', 234]].forEach(([x, s, k]) => { arrow(g, [k, 26 + 0 * x], [k, k < 100 ? 148 : 92], { c: 'yellow', upto: at(3), o: o3 }); L(g, 'first guess', k + 8, 34, { c: 'yellow', size: 12, o: o3 }); L(g, s, k + 8, 52, { c: 'yellow', size: 12, o: o3 }); }); }
    const o5 = at(5); if (o5 > 0) { box(g, 'hash', 300, 62, 60, 28, { c: 'blue', o: o5 }); arrow(g, [242, 76], [298, 76], { c: 'blue', upto: o5, o: o5 }); T(g, 'the same digest,\nhalf the time', 316, 114, { size: 12, c: 'blue', o: during(o5, 0.5, 1) }); } }
  else { const bar = (y, val, c, s) => { R(g, s, 128, y, { size: 13, c }); g.rect(138, y - 7, 200 * Math.min(1, val / 12) * at(6), 14, { c, fill: 0.7, w: 0 }); L(g, `${dp(val, 1)} bits`, 142 + 200 * Math.min(1, val / 12), y, { size: 13, c }); }; bar(216, H, 'blue', 'Shannon'); bar(244, Hm, 'yellow', 'min-entropy'); T(g, `the best first guess is right ${Math.round(top * 1000) / 10}% of the time`, 200, 278, { size: 13 }); }
});

const small = film('What it means for a chance to be negligible', [
  'An attack succeeds with probability $1/n^3$, where $n$ is the key length. Double $n$, and the attack gets 8 times less likely.',
  ['Another succeeds with probability $2^{-n}$. Add one single bit to $n$, and the chance halves. Height here is on a scale of powers of 2.', 3.5],
  'At first the lines are close, and $1/n^3$ can even be smaller. But $2^{-n}$ is a falling straight line, and the other one flattens out.',
  ['Try a stronger power: $1/n^{10}$ or $1/n^{20}$. The crossing moves right. It never goes away.', 3.5],
  'That is the definition. A chance is negligible if it ends up below $1/n^c$ for every power $c$ you name.',
  'Why this one? An attacker may repeat an attack $n^5$ times. A negligible chance times any polynomial is still negligible. $1/n^3$ is not safe.',
  'Choose the power and the rate of decay. The crossing always exists, though it may lie far to the right.',
], [slide('c', 'power $c$', 1, 24, 12), slide('k', '$2^{-n/k}$, $k$', 1, 4, 2)], (g, at, v) => {
  const end = at(6) > 0, c = end ? v.c : at(3) > 0 ? mix(3, 20, at(3)) : 3, k = end ? v.k : 1, N = end ? 700 : 180, LOW = end ? 260 : 190, x0 = 46, y0 = 34, w = 330, h = 216, X = (n) => x0 + w * n / N, Y = (e) => y0 + h * Math.min(1, e / LOW);
  g.line([[x0, y0], [x0 + w, y0]], { c: 'soft', w: 1.5 }); g.line([[x0, y0], [x0, y0 + h]], { c: 'soft', w: 1.5 }); T(g, `n, from 0 to ${N}`, x0 + w / 2, 18, { size: 12, c: 'soft' }); [0, 1, 2, 3].forEach((i) => { const e = i * (end ? 80 : 60); R(g, i ? `2^−${e}`.replace('2^−', '−') : '0', x0 - 6, Y(e), { size: 11, c: 'soft' }); }); T(g, 'powers of 2', 58, y0 + h + 14, { size: 11, c: 'soft' });
  const poly = (cc, col, o, up) => g.line(range(120, (i) => { const n = 1 + (N - 1) * i / 119; return [X(n), Y(cc * Math.log2(n))]; }), { c: col, w: 3, o, upto: up }), expo = (o, up) => g.line([[X(0), Y(0)], [X(Math.min(N, LOW * k)), Y(Math.min(N / k, LOW))]], { c: 'blue', w: 3, o, upto: up });
  poly(c, 'yellow', 1, at(0)); expo(1, end ? 1 : at(1)); g.tex(`1/n^{${Math.round(c)}}`, [X(N) - 30, Y(c * Math.log2(N)) - 13], { size: 15, c: 'yellow', o: at(0) }); g.tex(k === 1 ? '2^{-n}' : `2^{-n/${k}}`, [X(Math.min(N, LOW * k) * 0.8) - 34, Y(Math.min(N / k, LOW) * 0.8) + 12], { size: 15, c: 'blue', o: end ? 1 : at(1) });
  let n = 2; for (let t = 2; t < 20000; t++) if (t / k <= c * Math.log2(t)) n = t; n++; const o2 = end ? 1 : at(2), inside = n <= N; if (inside) { const p = [X(n), Y(n / k)]; g.circle(p, 7 + 3 * Math.sin((end ? at(6) : at(2)) * 6.3), { c: 'green', w: 2.5, o: o2 }); g.line([p, [p[0], y0]], { c: 'green', w: 1.5, dash: true, o: o2 }); } T(g, inside ? `below for good from n = ${n}` : `below for good from n = ${n}, off to the right`, 236, 268, { c: 'green', size: 14, o: o2 });
  const o5 = at(5) * (end ? 0 : 1); T(g, 'times n⁵: 1/n³ becomes n², which is useless', 200, 289, { size: 13, c: 'red', o: o5 }); T(g, 'whatever c is, there is a crossing', 236, 289, { size: 13, o: at(4) * (1 - at(5)) });
});

const machine = film('A proof that is a machine', [
  'Claim: whoever can take square roots modulo $n = pq$ can also factor $n$. We don’t know how to do either. We build a machine all the same.',
  'Suppose somebody hands us a box $A$ that returns a square root of any square modulo $n$. We may not look inside.',
  ['Our machine $B$ wraps around it. It picks a secret $r$, squares it, and feeds the square to $A$.', 3.5],
  ['A square modulo $pq$ has four roots. $A$ returns one of them, and it can’t know which one we started from.', 3.5],
  'Half the time the answer is $r$ or $-r$, and we learn nothing. Half the time it is another root $s$, and $\\gcd(r - s, n)$ is a prime factor.',
  'So if factoring is hard, no such box $A$ exists. Breaking the scheme would do the hard thing. That direction matters.',
  'Choose $r$ yourself, with $n = 77$. The box always answers with the smallest root. How often do you win?',
], [slide('r', '$r$', 1, 76, 30)], (g, at, v) => {
  const end = at(6) > 0, n = 77, r = end ? v.r : 30, y = r * r % n, roots = range(n).filter((x) => x * x % n === y), s = roots[0], d = gcd(Math.abs(r - s), n), win = d > 1 && d < n;
  const oB = end ? 1 : at(2), oA = end ? 1 : at(1); g.rect(24, 44, 352, 172, { c: 'blue', fill: 0.05, w: 2, o: oB }); L(g, 'our machine B', 34, 58, { c: 'blue', o: oB }); g.rect(236, 84, 110, 74, { c: 'yellow', fill: 0.18, w: 2.5, o: oA }); T(g, 'A', 291, 108, { size: 22, bold: true, c: 'yellow', o: oA }); T(g, 'finds roots', 291, 136, { size: 12, c: 'yellow', o: oA });
  T(g, `n = ${n}`, 200, 24, { size: 17, bold: true, o: at(0) }); const o0 = at(0) * (1 - at(1)); T(g, 'roots modulo n', 110, 130, { size: 16, c: 'yellow', o: o0 }); T(g, 'factors of n', 300, 130, { size: 16, c: 'green', o: o0 }); arrow(g, [170, 130], [246, 130], { c: 'ink', upto: at(0), o: o0 }); T(g, 'gives?', 208, 112, { o: o0, c: 'soft' });
  const t2 = end ? 1 : at(2), t3 = end ? 1 : at(3), t4 = end ? 1 : at(4); box(g, `r = ${r}`, 42, 88, 76, 28, { c: 'pink', o: oB * during(t2, 0, 0.3) }); T(g, 'kept secret', 80, 128, { size: 11, c: 'pink', o: oB * during(t2, 0, 0.3) }); arrow(g, [122, 102], [232, 102], { c: 'ink', upto: during(t2, 0.4, 1), o: oB }); T(g, `r² = ${y}`, 174, 88, { size: 14, o: oB * during(t2, 0.4, 1) });
  arrow(g, [232, 146], [122, 146], { c: 'yellow', upto: during(t3, 0.2, 0.7), o: t3 }); T(g, `s = ${s}`, 176, 160, { size: 15, c: 'yellow', o: during(t3, 0.3, 0.7) }); T(g, `the ${roots.length} roots: ${roots.join(', ')}`, 200, 236, { c: 'soft', o: during(t3, 0.6, 1) });
  T(g, `gcd(${Math.abs(r - s)}, 77) = ${d}`, 130, 192, { size: 15, c: win ? 'green' : 'red', o: t4 }); if (t4 > 0.5) { if (win) { L(g, `77 = ${d} × ${n / d}`, 230, 192, { size: 16, bold: true, c: 'green', o: t4 }); tickMark(g, 360, 192, { o: t4 }); } else { L(g, 'no use: try another r', 224, 192, { c: 'red', o: t4 }); } }
  T(g, end ? (win ? 'the box chose a root that is not r or −r' : s === r ? 'the box gave back r itself' : d === n || d === 1 ? 'the box gave −r, or roots that share a factor' : '') : '', 200, 264, { size: 13, o: at(6) }); const o5 = at(5) * (end ? 0 : 1); if (o5 > 0) { T(g, 'a box A', 90, 266, { c: 'yellow', size: 15, o: o5 }); arrow(g, [124, 266], [186, 266], { upto: o5, o: o5, c: 'ink' }); T(g, 'factoring is easy', 254, 266, { c: 'green', size: 15, o: o5 }); T(g, 'factoring is hard, so no box A', 200, 288, { c: 'red', o: during(o5, 0.5, 1) }); }
});

const PRS = [0.72, 0.66, 0.6, 0.41, 0.36, 0.3, 0.24];
const hybrid = film('From many values to one, a step at a time', [
  'A generator $G$ is used six times. Suppose an attacker $A$ tells all six outputs, drawn blue, from six truly random values, drawn yellow.',
  ['Build a staircase between the two. In each world one more value is random. Neighbours differ in a single place.', 4],
  'The bar shows how often $A$ says “generator”. It starts at 72% and ends at 24%. So somewhere on the way it must drop.',
  'The drops add up to 48 points over six steps. So some step drops at least $48/6 = 8$, and here one drops 19.',
  'At that step $A$ tells one value from random. So $A$ is a test of a single output, with an advantage at least a sixth as large.',
  'If no efficient test can tell one output from random, then none can tell six, or any polynomial number. This is a hybrid argument.',
  'Pick a step. $B$ puts its unknown value in the marked place and reports what $A$ says.',
], [slide('i', 'step', 1, 6, 5)], (g, at, v) => {
  const end = at(6) > 0, q = 6, x0 = 40, y0 = 40, w = 27, h = 27, o1 = end ? 1 : at(1), step = end ? v.i : 3;
  range(q + 1, (j) => { const o = j === 0 ? 1 : j === q ? 1 : seg(o1, j - 1, q - 1), y = y0 + j * (h + 4); range(q, (c) => { const rnd = c < j, mark = (end || at(4) > 0) && c === step - 1 && (j === step || j === step - 1); g.rect(x0 + c * w, y, w - 3, h - 3, { c: rnd ? 'yellow' : 'blue', fill: rnd ? 0.7 : 0.35, w: mark ? 3 : 1, o: o * at(0) }); T(g, rnd ? '?' : 'G', x0 + (c + 0.5) * w - 1.5, y + h / 2 - 1, { size: 12, c: rnd ? 'back' : 'ink', bold: true, o: o * at(0) }); if (mark) g.circle([x0 + (c + 0.5) * w - 1.5, y + h / 2 - 1.5], 15 + (end ? 2 * at(6) : 2 * Math.sin(at(4) * 6.3)), { c: 'ink', w: 2, o: end ? 1 : at(4) }); });
    R(g, j, x0 - 10, y + h / 2 - 1, { size: 12, c: 'soft', o }); const oB = end ? 1 : at(2); g.rect(x0 + q * w + 16, y + 3, 150 * PRS[j] * oB, h - 9, { c: 'green', fill: 0.55, w: 0, o: oB * o }); L(g, `${Math.round(PRS[j] * 100)}%`, x0 + q * w + 20 + 150 * PRS[j], y + h / 2 - 1, { size: 12, o: oB * o }); });
  T(g, '? is random, G is the generator', 120, 20, { size: 12, c: 'soft', o: at(0) }); L(g, 'A says “generator”', x0 + q * w + 16, 20, { size: 12, c: 'green', o: end ? 1 : at(2) });
  const drop = (j, o, c) => { const y = y0 + (j - 1) * (h + 4) + h / 2, xx = 364; g.line([[xx - 8, y], [xx, y], [xx, y + h + 4], [xx - 8, y + h + 4]], { c, w: 2, o }); L(g, `−${Math.round((PRS[j - 1] - PRS[j]) * 100)}`, xx + 5, y + (h + 4) / 2, { size: 13, c, bold: true, o }); }; if (!end) range(q, (j) => drop(j + 1, seg(at(3), j, q) * (j === 2 ? 1 : 1 - 0.7 * at(4)), j === 2 ? 'red' : 'soft')); else drop(step, 1, 'red');
  if (!end) { T(g, '6 + 6 + 19 + 5 + 6 + 6 = 48', 200, 272, { size: 15, o: at(3) * (1 - at(4)) }); T(g, 'worlds 2 and 3 differ in one value only', 200, 272, { size: 15, c: 'red', o: at(4) * (1 - at(5)) }); T(g, 'one safe, so many safe, at a cost of the factor 6', 200, 272, { size: 15, c: 'green', o: at(5) }); } else { const e = Math.round((PRS[step - 1] - PRS[step]) * 100); T(g, `B’s advantage here: ${e / 100}. On average: 0.08`, 200, 274, { size: 14, c: 'green' }); }
});

const bound = film('Why a perfect cipher needs so many keys', [
  'Eve sees one ciphertext $c$. She does not know the key, so she decrypts it under every key there is.',
  ['Each key gives exactly one message. With 5 keys she gets at most 5 messages.', 3.5],
  'If there are 5 messages and all are reached equally often, she has learned nothing. Any of them could have been sent.',
  ['Now shorten the key: 3 keys for 5 messages. At least two messages can’t be reached, so Eve crosses them off.', 3.5],
  'That is a leak, whatever the cipher does inside. Perfect secrecy needs at least as many keys as messages. This is Shannon’s bound.',
  'A 128-bit key can’t hide a megabyte perfectly. From here on, ciphers rely instead on Eve not having time to try every key.',
  'Choose the keys and the messages. Enough keys is necessary. It is not sufficient: here two keys can hit one message.',
], [slide('k', 'keys', 1, 9, 6), slide('m', 'messages', 2, 9, 7)], (g, at, v) => {
  const end = at(6) > 0, m = end ? v.m : 5, k = end ? v.k : at(3) > 0 ? 3 : 5, to = (i) => (end ? (i * i + i) / 2 % m : [2, 0, 4, 1, 3][i]), Y = (i, n) => 146 + (i - (n - 1) / 2) * Math.min(42, 226 / n), C = [50, 146], xk = 184, xm = 316, rr = 13;
  const t = end ? at(6) : at(3) > 0 ? at(3) : at(1), hit = new Set(range(k, to)), done = end ? 1 : at(3) > 0 ? during(at(3), 0.7, 1) : at(1);
  range(k, (i) => { g.line([C, [xk - 18, Y(i, k)]], { c: 'soft', w: 1.5, o: at(0) }); g.line([[xk + 18, Y(i, k)], [xm - rr, Y(to(i), m)]], { c: 'yellow', w: 2.5, upto: seg(t, i, k), o: at(1) > 0 ? 1 : 0 }); key(g, xk, Y(i, k), { o: at(0) }); });
  g.node('c', C, { r: 18, size: 17, c: 'pink' }); T(g, 'ciphertext', 50, 180, { size: 12, c: 'pink' }); T(g, `${k} key${k === 1 ? '' : 's'}`, xk, 18, { c: 'yellow', o: at(0) }); T(g, `${m} messages`, xm, 18, { c: 'blue' });
  range(m, (i) => { const on = hit.has(i); g.node(`m${i + 1}`, [xm, Y(i, m)], { r: rr, size: 12, c: on && done > 0.5 ? 'green' : 'blue', o: on || done < 0.5 ? 1 : 0.45 }); if (!on && done > 0.5) cross(g, xm + 28, Y(i, m), { o: done }); });
  const say = (s, o, c) => T(g, s, 200, 284, { size: 15, c, o }); if (!end) { say('all 5 still possible, each from one key', at(2) * (1 - at(3)), 'green'); say('2 messages ruled out', during(at(3), 0.7, 1) * (1 - at(4)), 'red'); say('keys ≥ messages', at(4) * (1 - at(5)), 'ink'); if (at(5) > 0) { say('1 megabyte needs 8,000,000 key bits, not 128', at(5), 'red'); } } else say(hit.size < m ? `${m - hit.size} of ${m} messages ruled out${k >= m ? ', in spite of enough keys' : ''}` : 'every message is still possible', 1, hit.size < m ? 'red' : 'green');
});

const biased = film('A pad that is nearly random', [
  'Eight messages of three bits, all equally likely before Eve sees anything. The pad’s bits should be fair coins.',
  'But the generator is biased: each pad bit is 0 with probability 0.7. Eve sees the ciphertext 101.',
  ['For each message there is one pad that explains it. Message 101 needs pad 000, which has probability $0.7^3 = 0.343$.', 3.5],
  'Message 010 needs pad 111, with probability only 0.027. Both are still possible, but one is nearly 13 times as likely.',
  'So the bars have moved. That movement is the leak. Perfect secrecy means more than “still possible”: it means no bar moves.',
  'With a fair pad all eight pads weigh the same, 0.125, and every bar stays where it was, even if the messages were not equally likely.',
  'Set the bias and the ciphertext. At 50% nothing Eve sees can move a bar.',
], [slide('p', 'pad bit is 0', 50, 95, 80, 1, (x) => `${x}%`), slide('c', 'ciphertext', 0, 7, 6, 1, (x) => bin(x, 3))], (g, at, v) => {
  const end = at(6) > 0, c = end ? v.c : 5, p = end ? v.p / 100 : 0.7, t = end ? at(6) : at(5) > 0 ? 1 - at(5) : at(2), w = 42, x0 = 32, y0 = 226, H = 420, post = (m) => { const o = ones(m ^ c); return p ** (3 - o) * (1 - p) ** o; };
  g.line([[x0 - 4, y0], [x0 + 8 * w + 2, y0]], { c: 'soft', w: 1.5 }); const base = y0 - 0.125 * Math.min(H, 160 / Math.max(0.35, p ** 3)); const sc = Math.min(H, 160 / Math.max(0.35, p ** 3));
  range(8, (m) => { const h = mix(0.125, post(m), t) * sc, up = t > 0.05 && post(m) > 0.126, dn = t > 0.05 && post(m) < 0.124, x = x0 + m * w; g.rect(x + 5, y0 - h * at(0), w - 12, h * at(0), { c: up ? 'yellow' : dn ? 'red' : 'blue', fill: 0.6, w: 1.5 }); T(g, bin(m, 3), x + w / 2 - 1, y0 + 14, { mono: true, size: 13, bold: m === c && at(1) > 0 }); const o = end ? 1 : at(2); T(g, bin(m ^ c, 3), x + w / 2 - 1, y0 + 34, { mono: true, size: 12, c: 'pink', o }); if (o > 0.4) T(g, dp(mix(0.125, post(m), t), 3), x + w / 2 - 1, Math.abs(y0 - h - 10 - base) < 8 ? base - 10 : y0 - h - 10, { size: 11, o }); });
  g.line([[x0 - 4, base], [x0 + 8 * w + 2, base]], { c: 'ink', w: 1.5, dash: true, o: 0.7 * at(0) }); T(g, 'message above, the pad it needs below', 200, 280, { size: 12, c: 'soft', o: end ? 1 : at(2) }); T(g, 'before: 0.125 each', 200, 44, { size: 12, c: 'soft', o: at(0) * (at(2) > 0 ? 0 : 1) });
  if (end || at(1) > 0) { L(g, `ciphertext ${bin(c, 3)}`, 24, 18, { c: 'ink', size: 14, bold: true, o: at(1) }); L(g, at(5) > 0 && !end ? 'a fair pad: 50%' : `pad bit 0 with ${Math.round(p * 100)}%`, 170, 18, { c: 'pink', o: at(1) }); }
  if (at(3) > 0 && !end) { const o = at(3) * (1 - at(5)); g.circle([x0 + 2.5 * w - 1, y0 + 14], 16, { c: 'red', w: 2, o }); g.circle([x0 + 5.5 * w - 1, y0 + 14], 16, { c: 'yellow', w: 2, o }); } if (at(4) > 0 && !end) range(8, (m) => { const o = at(4) * (1 - at(5)), x = x0 + (m + 0.5) * w - 1, to = y0 - post(m) * sc; if (Math.abs(to - base) > 14) arrow(g, [x + 17, base], [x + 17, mix(base, to, at(4))], { c: 'ink', w: 1.5, o }); });
});

export default { '7.1': distance, '7.2': probe, '7.3': lopsided, '8.1': small, '8.2': machine, '8.3': hybrid, '9.1': bound, '9.2': biased };
