// Lessons on ideas that chapters 6 to 9 of the book lean on: rules for averages and spreads, turning a statement round,
// why percentile intervals work, the second half of BCa, heavy tails, bagging, and the names of the two errors.
import { PIX, range, mean, total, sdOf, fix, to, ruler, normals, quant, bell, mix, clamp, Phi, invPhi, seeded } from './kit.js';
import { tag, word, curve, wash, counts, bars, heap, sheet, turn, frame, pct } from './draw.js';

const L = { align: 'left' }, R = { align: 'right' }, memo = (f) => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
// ---------- 6.8  The chances of each total of n dice
const dice = memo((n) => { let p = [1]; for (let i = 0; i < n; i++) { const q = Array(p.length + 6).fill(0); p.forEach((x, k) => range(1, 6).forEach((d) => { q[k + d] += x / 6; })); p = q; } return p; });
// ---------- 8.10  Fifteen waits, and the mean with each of them left out
const FEW = [2, 3, 3, 4, 5, 5, 6, 7, 8, 9, 11, 13, 17, 24, 41], JACK = FEW.map((x) => (total(FEW) - x) / 14), ACC = (() => { const d = JACK.map((j) => mean(JACK) - j); return total(d.map((x) => x ** 3)) / (6 * total(d.map((x) => x * x)) ** 1.5); })(), cut = (z0, a, z) => Phi(z0 + (z0 + z) / (1 - a * (z0 + z)));
// ---------- 8.11  Forty samples of 50 claims from a Pareto tail, each with its own bootstrap interval
/** The luck of 40 samples and their 200 copies each is drawn once. Another tail only changes the sizes of the claims. */
const LUCK = memo(() => { const r = seeded(8111); return range(1, 40).map(() => { const u = range(1, 50).map(() => 1 - r()), at = new Uint8Array(10000); for (let i = 0; i < 10000; i++) at[i] = r() * 50; return { u, at }; }); });
const claims = memo((a10) => LUCK().map(({ u, at }) => { const xs = Float64Array.from(u, (x) => x ** (-10 / a10)), ms = new Float64Array(200); for (let j = 0, c = 0; j < 200; j++) { let s = 0; for (let i = 0; i < 50; i++) s += xs[at[c++]]; ms[j] = s / 50; } ms.sort(); const q = (p) => { const h = 199 * p, k = Math.floor(h); return ms[k] + (h - k) * (ms[k + 1] - ms[k]); }; return [q(0.025), mean(xs), q(0.975)]; })), HEAVY = (() => { const r = seeded(4); return range(1, 50).map(() => (1 - r()) ** (-1 / 1.5)).map((x) => Math.min(x, 60)); })();
// ---------- 8.12  Rough step curves, each fitted to its own resample
const PTS = (() => { const z = normals(812, 24); return z.map((e, i) => [i / 23, Math.sin(3 * (i / 23) * 1.6) * 0.9 + 0.45 * e]); })(), wave = (x) => Math.sin(4.8 * x) * 0.9, near = (ps, x) => { let b = ps[0]; ps.forEach((p) => { if (Math.abs(p[0] - x) < Math.abs(b[0] - x)) b = p; }); return b[1]; }, FITS = (() => { const r = seeded(5); return range(1, 60).map(() => range(1, 24).map(() => PTS[Math.floor(r() * 24)])); })(), GRID = range(0, 60).map((i) => i / 60), CURVES = FITS.map((ps) => GRID.map((x) => near(ps, x)));
const PICKS = [2, 5, 0, 5, 7, 3, 2, 2];

export default {
  6.8: {
    title: 'Three rules for averages and spreads',
    beats: [
      { say: 'Roll a die for ever and the average settles at 3.5. This long-run average is the expectation, $E(X)$. The long-run average squared distance from it is the variance: 2.92.' },
      { say: 'Rule 1: averages add. Two dice give $3.5 + 3.5 = 7$ on average. This holds even if the two amounts are linked.' },
      { say: 'Rule 2: variances of independent amounts add. $2.92 + 2.92 = 5.83$. The SDs don’t: 1.71 becomes 2.42, not 3.42, since a high roll is often met by a low one.' },
      { say: 'Now roll one die and double it. The average is 7 again. But 2 and 12 are as common as any other result: nothing cancels.' },
      { say: 'Rule 3: multiply by $a$, and the variance grows by $a^2$: $4 \\times 2.92 = 11.67$. The SD grows by $a$. Adding a constant moves everything and spreads nothing.' },
      { say: 'And the difference of two dice? Its average is 0, but its variance is 5.83 again. Taking away something uncertain adds uncertainty.' },
      { say: 'The three rules give the standard error. A total of $n$ values has variance $n\\sigma^2$. Divide by $n$: $\\frac{n\\sigma^2}{n^2} = \\frac{\\sigma^2}{n}$, so the SD is $\\frac{\\sigma}{\\sqrt n}$.' },
      { say: 'Set the number of dice, and average them or add them up. Which of the two spreads out, and which closes in?' },
    ],
    controls: [{ id: 'n', label: 'dice', min: 1, max: 10, step: 1, value: 4 }, { id: 'm', label: 'show', min: 0, max: 1, step: 1, value: 1, format: (x) => (x ? 'average' : 'total') }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7) > 0.5, k = e ? 3 : at(6) > 0.5 ? 4 : at(5) > 0.5 ? 2 : at(3) > 0.5 ? 1 : at(1) > 0.5 ? 0 : -1, n = e ? v.n : k === 4 ? 4 : k === 0 || k === 2 ? 2 : 1, p = dice(n), avg = k === 4 || (e && v.m), mul = avg ? 1 / n : k === 1 ? 2 : 1, off = k === 2 ? 7 : 0, x0 = k === 2 ? -6 : 0, x1 = k === 2 ? 6 : avg ? 7 : e ? Math.max(13, 6 * n + 1) : 13, X = to(x0 - 0.8, x1, 24, 384), M = 3.5 * n * mul - off, V = (35 / 12) * n * mul * mul, top = Math.max(...p), W = Math.min(22, 0.7 * (X(mul) - X(0)));
      const step = [0, 1, 3, 5, 6, 7].filter((i) => at(i) > 0 && at(i) < 1)[0], pop = step === undefined ? 1 : at(step); p.forEach((q, s) => { if (q > 1e-5) g.rect(X(s * mul - off) - W / 2, 190 - (140 * q * pop) / top, W, (140 * q * pop) / top, { c: k === 1 ? 'pink' : k === 2 ? 'yellow' : 'blue', w: 0, fill: 0.8 }); }); g.line([[24, 190], [384, 190]], { c: 'soft', w: 1.5 });
      const every = x1 > 40 ? 10 : x1 > 14 ? 5 : x1 === 13 ? 2 : k === 2 ? 2 : 1; range(Math.ceil(x0 / every), Math.floor(x1 / every)).forEach((i) => tag(g, fix(i * every, 0), X(i * every), 204)); g.line([[X(M), 34], [X(M), 190]], { c: 'green', w: 2, dash: true }); const s = Math.sqrt(V); g.line([[X(M - s), 224], [X(M + s), 224]], { c: 'yellow', w: 4, o: 1 }); [-s, s].forEach((d) => g.line([[X(M + d), 219], [X(M + d), 229]], { c: 'yellow', w: 3 }));
      [[2, 3.42, 'grey: the two SDs simply added, 3.42'], [4, 1.71, 'grey: the SD of one die, 1.71']].forEach(([b, d, t]) => { if (at(b) > 0 && at(b + 1) === 0) { g.line([[X(M - d * at(b)), 236], [X(M + d * at(b)), 236]], { c: 'soft', w: 4 }); tag(g, t, 204, 278, { o: at(b) }); } }); word(g, k === -1 ? 'one die' : k === 0 ? 'two dice, added' : k === 1 ? 'one die, doubled' : k === 2 ? 'two dice, difference' : `${n} dice, ${avg ? 'average' : 'total'}`, 24, 16, 'ink', 1, L); word(g, `average ${fix(M, M % 1 ? 1 : 0)}`, 24, 256, 'green', 1, L); word(g, `variance ${fix(V)}`, 200, 256, 'pink', 1); word(g, `SD ${fix(s)}`, 384, 256, 'yellow', 1, R);
    },
  },
  7.9: {
    title: 'If the mean is near the truth, the truth is near the mean',
    beats: [
      { say: 'Nobody knows the true mean $\\mu$. But we do know how sample means behave: they pile up around $\\mu$ in a bell, whose SD is the standard error, SE.' },
      { say: 'So count the distance in standard errors: $Z = \\frac{\\bar x - \\mu}{\\text{SE}}$. Whatever $\\mu$ is, $Z$ always has the same bell around 0. Such a quantity is called a pivot.' },
      { say: 'Open a band around the middle until it holds 95% of the bell. It then reaches out to 1.96 on each side. That is all there is to this number. For 99% it is 2.58.', move: 3 },
      { say: 'So in 95 of 100 samples $\\bar x$ lands within 1.96 standard errors of $\\mu$. That is a statement about $\\bar x$. We want one about $\\mu$.' },
      { say: 'But distance works both ways. If $\\bar x$ is within 1.96 SE of $\\mu$, then $\\mu$ is within 1.96 SE of $\\bar x$. Lay the same reach around $\\bar x$, and it touches $\\mu$.' },
      { say: 'In symbols: $-1.96 \\le \\frac{\\bar x - \\mu}{\\text{SE}} \\le 1.96$ says the same as $\\bar x - 1.96\\,\\text{SE} \\le \\mu \\le \\bar x + 1.96\\,\\text{SE}$. The same event, so the same 95%.' },
      { say: 'And when $\\bar x$ falls outside the band, the interval misses $\\mu$. The two always happen together. Move $\\bar x$ and see.' },
    ],
    controls: [{ id: 'z', label: 'where the mean lands, in SE', min: -3.4, max: 3.4, step: 0.1, value: 1.4 }, { id: 'c', label: 'confidence', min: 0.5, max: 0.99, step: 0.01, value: 0.95, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), z = mix(1.2, v.z, e), c = mix(at(2) > 0 ? mix(0.05, 0.95, at(2)) : 0.95, v.c, e), k = invPhi(0.5 + c / 2), X = to(-4, 4, 24, 376), Y = to(0, 0.42, 170, 30); curve(g, X, Y, bell, -4, 4, { c: 'blue', o: at(0) }); g.line([[24, 170], [376, 170]], { c: 'soft', w: 1.5 }); wash(g, X, Y, bell, -k, k, { c: 'blue', o: at(2) * 0.8 }); g.line([[X(0), 26], [X(0), 262]], { c: 'green', w: 2.5, o: 1 }); word(g, 'μ', X(0), 14, 'green', 1, { size: 17 });
      const q = at(1); range(-3, 3).forEach((i) => tag(g, i ? `${i > 0 ? '+' : '−'}${Math.abs(i)}` : '', X(i), 184, { o: q })); tag(g, 'standard errors from μ', 376, 200, { ...R, o: q * (1 - at(4)) }); word(g, `${pct(c)} inside`, 30, 40, 'blue', at(2), L); word(g, `reach ${fix(k)}`, 30, 62, 'yellow', at(2), L); [-k, k].forEach((d) => g.line([[X(d), Y(bell(d))], [X(d), 170]], { c: 'yellow', w: 2, o: at(2) }));
      g.line([[X(-k), 170], [X(k), 170]], { c: 'yellow', w: 5, o: at(3) }); const inn = Math.abs(z) <= k, col = inn ? 'green' : 'red'; g.dot([X(z), 170], { c: 'ink', r: 6.5, o: at(3) }); word(g, 'x̄', X(z), 154, 'ink', at(3), { size: 15 }); const o = at(4); g.line([[X(z), 192], [X(z), 228]], { c: 'soft', w: 1.5, dash: true, o }); g.line([[Math.max(6, X(z - k * o)), 232], [Math.min(394, X(z + k * o)), 232]], { c: col, w: 6, o }); g.dot([X(z), 232], { c: 'ink', r: 6, o }); word(g, inn ? 'the interval reaches μ' : 'the interval misses μ', 200, 282, col, o); word(g, 'x̄ in the band', 376, 40, 'yellow', at(5) * (inn ? 1 : 0), R); word(g, '= μ in the interval', 376, 62, 'green', at(5) * (inn ? 1 : 0), R); word(g, 'x̄ outside the band', 376, 40, 'red', at(5) * (inn ? 0 : 1), R); word(g, '= μ outside', 376, 62, 'red', at(5) * (inn ? 0 : 1), R);
    },
  },
  8.9: {
    title: 'Why cutting off both ends of the pile works',
    beats: [
      { say: 'A thousand bootstrap copies of an average wait, with a long tail to the right. The percentile interval runs from the 25th copy to the 975th. Why is that a good interval?' },
      { say: 'Suppose there is a scale on which the pile is an even bell. Here logs do it. There the ordinary interval is right: estimate $\\pm 1.96$ SDs.' },
      { say: 'In an even bell that interval cuts off exactly 2.5% at each end. So on this scale it runs from the 25th copy to the 975th as well.' },
      { say: 'Now go back. A log keeps the order: the 25th copy on one scale is the 25th on the other. So both ends land on the percentile interval above.' },
      { say: 'So the interval is right without your ever finding that scale. It is enough that there is one. And it stays where values can be: a share never leaves 0 to 100%.' },
      { say: '“Estimate $\\pm 1.96$ SDs” on the first scale, in red, has no such gift. It ignores the tail, and can even drop below 0.' },
      { say: 'If no scale makes the pile an even bell around the estimate, the ends are a little off. BCa then mends them. Set the skew: how far do the red and the yellow part?' },
    ],
    controls: [{ id: 's', label: 'skew of the pile', min: 0.05, max: 0.7, step: 0.05, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(0.42, v.s, e), m = Math.log(18), X = to(0, 60, 30, 384), G = to(Math.log(3.2), Math.log(78), 30, 384), dens = (x) => (x <= 0 ? 0 : bell(Math.log(x), m, s) / x), mode = Math.exp(m - s * s), Y = (y) => 116 - (84 * y) / dens(mode), y2 = 262, H = (l) => y2 - 72 * bell(l, m, s) * s * 2.5066, a = m - 1.96 * s, b = m + 1.96 * s, o = at(1), mu = Math.exp(m + s * s / 2), sd = mu * Math.sqrt(Math.exp(s * s) - 1);
      curve(g, X, Y, dens, 0.2, 60, { c: 'blue', o: at(0) }); ruler(g, X, 116, [0, 10, 20, 30, 40, 50, 60]); tag(g, 'minutes', 30, 14, L); g.dot([X(18), 116], { c: 'ink', r: 5 }); [a, b].forEach((l) => g.line([[X(Math.min(60, Math.exp(l))), 60], [X(Math.min(60, Math.exp(l))), 120]], { c: 'yellow', w: 2.5, o: at(0) })); g.line([[X(Math.exp(a)), 138], [X(Math.min(60, Math.exp(b))), 138]], { c: 'yellow', w: 5, o: at(0) }); word(g, '25th', X(Math.exp(a)), 52, 'yellow', at(0) * (1 - at(5)), { size: 12 }); word(g, '975th', X(Math.min(57, Math.exp(b))), 52, 'yellow', at(0) * (1 - at(5)), { size: 12 });
      curve(g, G, H, (l) => l, Math.log(3.2), Math.log(78), { c: 'green', o }); g.line([[30, y2], [384, y2]], { c: 'soft', w: 1.5, o }); [5, 10, 20, 40].forEach((q) => tag(g, String(q), G(Math.log(q)), y2 + 14, { o })); tag(g, 'log scale', 384, 286, { ...R, o }); g.dot([G(m), y2], { c: 'ink', r: 5, o }); [a, b].forEach((l) => g.line([[G(l), H(l) - 14], [G(l), y2]], { c: 'yellow', w: 2.5, o: at(2) })); word(g, '2.5%', 34, 238, 'yellow', at(2) * (1 - e), { ...L, size: 12 }); word(g, '2.5%', 384, 238, 'yellow', at(2) * (1 - e), { ...R, size: 12 }); [a, m, b].forEach((l) => g.line([[G(l), H(l) - 16], [X(Math.min(60, Math.exp(l))), 144]], { c: 'yellow', w: 1.5, dash: true, o: at(3), upto: at(3) }));
      [a, m, b].forEach((l) => g.dot([mix(G(l), X(Math.min(60, Math.exp(l))), at(4)), mix(H(l) - 16, 141, at(4))], { c: 'ink', r: 4, o: at(4) > 0 && at(5) === 0 ? 1 : 0 })); g.line([[X(Math.max(-3, 18 - 1.96 * sd)), 150], [X(Math.min(60, 18 + 1.96 * sd)), 150]], { c: 'red', w: 4, o: at(5) }); word(g, `18 ± 1.96 SD: ${fix(18 - 1.96 * sd, 1)} to ${fix(18 + 1.96 * sd, 1)}`, 384, 18, 'red', at(5), { ...R, size: 13 }); word(g, `percentile: ${fix(Math.exp(a), 1)} to ${fix(Math.exp(b), 1)}`, 384, 38, 'yellow', at(5), { ...R, size: 13 });
    },
  },
  '8.10': {
    title: 'The A in BCa: does the error grow with the answer?',
    beats: [
      { say: 'BCa moves the cuts for two reasons. If the copies sit low against the estimate, the estimate probably sits as low against the truth. Hence twice the shift (lesson 8.4). The other reason is acceleration.' },
      { say: 'Leave out one value, and work out the mean of the other 14. Then put it back and leave out the next. This is the jackknife: 15 new means.', move: 3 },
      { say: `Leaving out an ordinary value hardly matters. Leaving out the 41 pulls the mean from ${fix(mean(FEW), 1)} down to ${fix(JACK[14], 1)}. So the shifts are lopsided, and $a$ measures by how much. Here $a = ${fix(ACC, 2)}$.` },
      { say: 'What does it mean? With such data, a larger mean also comes with a larger error. If the truth is above your estimate, your pile was too narrow for it.' },
      { say: `So the interval must reach further up. For $a = ${fix(ACC, 2)}$ the cuts move from 2.5% and 97.5% to ${pct(cut(0, ACC, -1.96), 1)} and ${pct(cut(0, ACC, 1.96), 1)}. With $a = 0$ they stay.` },
      { say: 'For a median the jackknife is of no use: leaving one out moves it to one of three places only. BCa pays for smooth things, such as means and ratios.' },
      { say: 'Set the acceleration and the share of copies below the estimate. Can one undo the other?' },
    ],
    controls: [{ id: 'a', label: 'acceleration a', min: -0.15, max: 0.15, step: 0.01, value: 0.1 }, { id: 'p', label: 'copies below the estimate', min: 0.35, max: 0.65, step: 0.01, value: 0.5, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), late = at(4) * (1 - at(5)) + e, X = to(0, 44, 30, 376), early = 1 - Math.max(at(4), e) * (e > 0 || at(4) > 0 ? 1 : 0);
      const o = early + (at(5) * (1 - e) ? at(5) * (1 - e) : 0), J = to(8, 11, 40, 366), out = at(1) < 1 && at(1) > 0 ? Math.min(14, Math.floor(at(1) * 15)) : at(2) > 0 ? 14 : -1; if (o > 0.02) { ruler(g, X, 84, [0, 10, 20, 30, 40], { o }); heap(FEW, 1).forEach(([x, k], i) => g.dot([X(x), 76 - 11 * k], { c: i === out ? 'red' : 'blue', r: 5, ring: i === out, o: o * turn(at(0), i, 15) })); tag(g, 'the 15 waits', 30, 16, { ...L, o });
        const q = o * at(1); ruler(g, J, 190, [8, 9, 10, 11], { o: q }); tag(g, 'mean without one of them', 30, 122, { ...L, o: q }); g.line([[J(mean(FEW)), 134], [J(mean(FEW)), 194]], { c: 'ink', w: 2, dash: true, o: q }); heap(JACK, 0.09).forEach(([, k], i) => g.dot([J(JACK[i]), 182 - 9 * k], { c: i === 14 ? 'red' : 'yellow', r: 4.5, o: q * (i / 15 <= at(1) ? 1 : 0) })); word(g, 'without the 41', J(JACK[14]) + 10, 164, 'red', o * at(2) * (1 - at(5)), { ...L, size: 13 }); word(g, `a = ${fix(ACC, 2)}`, 376, 122, 'pink', o * at(2) * (1 - at(5)), R);
        const w = at(3) * o * (1 - at(5)); [[1, 'small truth, small error', 'blue'], [1.7, 'large truth, large error', 'pink']].forEach(([s, t, c], i) => { const cx = 108 + 162 * i; g.poly(range(0, 40).map((j) => -3 + (6 * j) / 40).map((z) => [cx + 24 * s * z, 268 - (38 / s) * Math.exp(-z * z / 2)]), { c, w: 2, fill: 0.3, o: w }); word(g, t, cx, 284, c, w, { size: 12 }); }); word(g, 'median: the 8th of 15. Without one it is 7.5 or 6.5,', 200, 236, 'red', at(5) * (1 - e), { size: 13 }); word(g, 'or 7 when the 8th itself is left out', 200, 254, 'red', at(5) * (1 - e), { size: 13 }); }
      if (late > 0.02) { const a = e > 0.5 ? v.a : ACC, z0 = e > 0.5 ? invPhi(v.p) : 0, lo = cut(z0, a, -1.96), hi = cut(z0, a, 1.96), Z = to(-3.4, 3.4, 40, 360), Y = to(0, 0.42, 190, 50); curve(g, Z, Y, bell, -3.4, 3.4, { c: 'yellow', o: late }); g.line([[40, 190], [360, 190]], { c: 'soft', w: 1.5, o: late }); [-1.96, 1.96].forEach((z) => g.line([[Z(z), 130], [Z(z), 190]], { c: 'soft', w: 2, dash: true, o: late })); [lo, hi].forEach((p, i) => { const z = clamp(invPhi(p), -3.4, 3.4), x = Z(z); g.line([[x, 48], [x, 190]], { c: 'pink', w: 3, o: late }); word(g, pct(p, 1), x, 36, 'pink', late); }); g.line([[Z(clamp(invPhi(lo), -3.4, 3.4)), 214], [Z(clamp(invPhi(hi), -3.4, 3.4)), 214]], { c: 'pink', w: 5, o: late }); g.line([[Z(-1.96), 246], [Z(1.96), 246]], { c: 'soft', w: 4, o: late }); tag(g, 'BCa', 200, 230, { c: 'pink', o: late }); tag(g, 'plain: 2.5% and 97.5%', 200, 262, { o: late }); word(g, `a = ${fix(a, 2)}`, 376, 14, 'pink', late, R); }
    },
  },
  8.11: {
    title: 'When one giant decides the mean',
    beats: [
      { say: 'Fifty insurance claims, in thousands of pounds. Most are small. In this family a claim beyond $x$ has the chance $1/x^{\\alpha}$. The smaller $\\alpha$, the heavier the tail. Here $\\alpha = 1.5$.' },
      { say: 'The true mean is 3. A good part of it comes from giants, claims so rare that most samples of fifty hold none. So most sample means lie below the truth.' },
      { say: 'The bootstrap can only copy the claims you have. If no giant is among them, there is none in any copy. It reports a small spread, and is sure of it.' },
      { say: 'Test it: forty samples, each with its own 95% interval. Green ones catch the true mean. Count the red ones, and see on which side they lie.' },
      { say: 'With $\\alpha = 1.1$ it gets worse: in one simulation only 26 of 100 intervals caught the mean. More resamples change nothing. The giants are missing from the data.' },
      { say: 'So ask for something that a giant can’t move: the median, a trimmed mean, or the mean of the logs. For those the bootstrap works.' },
      { say: 'Set how heavy the tail is. Do the intervals catch the mean as often as promised, even with a light one?' },
    ],
    controls: [{ id: 'a', label: 'α, from heavy to light', min: 1.2, max: 5, step: 0.2, value: 1.6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), a10 = e > 0.5 ? Math.round(v.a * 10) : 15, a = a10 / 10, mu = a / (a - 1), C = claims(a10), X = to(0, 60, 24, 384), top = 1 - at(3); if (top > 0.02) { ruler(g, X, 130, [0, 20, 40, 60], { o: top }); heap(HEAVY, 1).forEach(([x, k], i) => g.dot([X(x), 124 - 4 * Math.min(k, 25)], { c: x > 12 ? 'red' : 'blue', r: 2.4, o: top * turn(at(0), i, 50) })); g.line([[X(3), 20], [X(3), 136]], { c: 'green', w: 2.5, o: top * at(1) }); word(g, 'true mean 3', X(3) + 8, 20, 'green', top * at(1), L); word(g, `this sample: ${fix(mean(HEAVY), 1)}`, 384, 20, 'yellow', top * at(1), R); tag(g, 'claim, £1,000', 384, 160, { ...R, o: top });
        const q = top * at(2); g.rect(24, 184, 160, 66, { c: 'blue', w: 2, fill: 0.12, o: q }); word(g, 'your 50 claims', 104, 206, 'blue', q, { size: 13 }); word(g, 'no giant', 104, 228, 'red', q, { size: 13 }); g.arrow([192, 217], [228, 217], { c: 'ink', w: 2.5, o: q }); g.rect(236, 184, 148, 66, { c: 'yellow', w: 2, fill: 0.12, o: q }); word(g, 'every copy', 310, 206, 'yellow', q, { size: 13 }); word(g, 'no giant either', 310, 228, 'red', q, { size: 13 }); }
      const o = at(3), hi = mu * 2.6, Q = to(0, hi, 24, 290), ok = C.filter(([l, , h]) => l <= mu && h >= mu).length; if (o > 0.02) { C.forEach(([l, m, h], i) => { const y = 24 + 6 * i, t = o * turn(at(3), i, 40), hit = l <= mu && h >= mu; g.dot([Q(Math.min(m, hi)), y], { c: 'soft', r: 1.6, o: t }); g.line([[Q(Math.min(l, hi)), y], [Q(Math.min(h, hi)), y]], { c: hit ? 'green' : 'red', w: 2.5, o: t }); }); g.line([[Q(mu), 14], [Q(mu), 266]], { c: 'ink', w: 2, o }); word(g, `true mean ${fix(mu, 1)}`, Q(mu), 280, 'ink', o, { size: 13 }); word(g, `α = ${fix(a, 1)}`, 348, 40, 'yellow', o, { size: 16 }); word(g, `${ok} of 40`, 348, 76, ok < 36 ? 'red' : 'green', o, { size: 18 }); tag(g, 'catch it', 348, 96, { o }); tag(g, '38 promised', 348, 116, { o }); word(g, 'α = 1.1:', 348, 156, 'pink', at(4) * (1 - e), { size: 13 }); word(g, '26%', 348, 174, 'pink', at(4) * (1 - e), { size: 15 }); ['median', 'trimmed', 'logs'].forEach((w, i) => word(g, w, 348, 206 + 20 * i, 'green', turn(at(5), i, 3) * (1 - e), { size: 14 })); }
    },
  },
  8.12: {
    title: 'A third is always left out',
    beats: [
      { say: 'Eight cases, and one resample of them: eight draws with replacement. Some come up twice or more. Three of the cases, in red, were never drawn.' },
      { say: 'How many are missed on average? One draw misses a given case with chance $\\frac78$. All eight miss it with $(\\frac78)^8 = 34\\%$. For many cases that becomes $\\frac1e = 37\\%$.' },
      { say: 'Now use resamples to predict. The green curve is the truth. A jumpy model, fitted to one resample, chases every point.' },
      { say: 'Fit the same model to 60 resamples and average the 60 answers. The jumps differ from fit to fit, so they mostly cancel. This is bagging, short for bootstrap aggregating.', move: 3 },
      { say: 'It cures wobble, not blindness. If every single fit is too stiff in the same place, so is their average. That is why one bags jumpy models, such as deep trees.' },
      { say: 'And a gift comes with it. Each case was left out by about a third of the fits. Let only those predict it, and you have an honest test without a test set: the out-of-bag error.' },
      { say: 'Set the number of cases and of fits. Does the share left out still change beyond 20 cases?' },
    ],
    controls: [{ id: 'n', label: 'cases', min: 2, max: 60, step: 1, value: 20 }, { id: 'b', label: 'fits averaged', min: 1, max: 60, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = Math.round(mix(8, v.n, e)), box = 1 - at(2), oob = at(5) * (1 - e); if (box > 0.02) { range(0, 7).forEach((i) => { const c = PICKS.filter((p) => p === i).length, x = 32 + 43 * i, o = box * turn(at(0), i, 8); g.rect(x, 40, 34, 34, { c: c ? 'blue' : 'red', w: 2, fill: c ? 0.3 : 0.12, o }); word(g, i + 1, x + 17, 57, 'ink', o); word(g, c ? `× ${c}` : 'out', x + 17, 92, c ? 'blue' : 'red', o * late(at(0)), { size: 13 }); }); PICKS.forEach((p, i) => { const x = 32 + 43 * i, o = box * turn(at(0), i, 8); g.rect(x, 130, 34, 34, { c: 'yellow', w: 2, fill: 0.25, o }); word(g, p + 1, x + 17, 147, 'ink', o); }); tag(g, 'the cases', 32, 26, { ...L, o: box }); tag(g, 'the resample', 32, 116, { ...L, o: box }); word(g, '(7/8)⁸ = 34% left out', 200, 206, 'red', box * at(1), { size: 16 }); word(g, 'many cases: 1/e = 37%', 200, 232, 'red', box * at(1), { size: 16 }); }
      const o = at(2), X = to(0, 1, 30, 384), Y = to(-1.9, 1.9, 206, 24), B = e > 0.5 ? v.b : Math.max(1, Math.round(1 + 59 * at(3))); if (o > 0.02) { curve(g, X, Y, wave, 0, 1, { c: 'green', w: 2.5, o }); PTS.forEach((p) => g.dot([X(p[0]), Y(p[1])], { c: 'soft', r: 3.5, o })); if (B > 1) CURVES.slice(0, 12).forEach((c) => g.line(GRID.map((x, i) => [X(x), Y(c[i])]), { c: 'blue', w: 1, o: 0.28 * o })); const A = GRID.map((_, i) => mean(CURVES.slice(0, B).map((c) => c[i]))); g.line(GRID.map((x, i) => [X(x), Y(A[i])]), { c: 'yellow', w: 3, o }); word(g, B === 1 ? 'one fit' : `average of ${B} fits`, 384, 22, 'yellow', o, R); const err = Math.sqrt(mean(GRID.map((x, i) => (A[i] - wave(x)) ** 2))); word(g, `typical miss ${fix(err)}`, 384, 44, 'pink', o, R); }
      const miss = (1 - 1 / n) ** n; if (oob > 0.02) { range(0, 11).forEach((i) => { const inB = (i * 7) % 11 > 3; g.rect(60 + 24 * i, 238, 20, 20, { c: inB ? 'blue' : 'red', w: 1.5, fill: inB ? 0.3 : 0.5, o: oob }); }); tag(g, 'fits that saw this case, and fits that did not', 30, 226, { ...L, o: oob }); word(g, 'the red ones may judge it', 384, 276, 'red', oob, R); } word(g, 'jumpy: averaging helps    stiff: it does not', 200, 246, 'pink', at(4) * (1 - at(5)), { size: 13 }); word(g, `${n} cases: ${pct(miss, 1)} left out of each resample`, 200, 250, 'red', e);
    },
  },
  9.8: {
    title: 'Two kinds of wrong, and their names',
    beats: [
      { say: 'The dull claim, that nothing is going on, is called the null hypothesis, $H_0$. Its rival is the alternative, $H_1$. Here you see the results to expect if $H_0$ is true.' },
      { say: 'Before looking, fix how much risk of a false alarm you accept, say 5%. This is the significance level $\\alpha$. It sets the line. A test statistic (the number you compute) beyond it rejects $H_0$.' },
      { say: 'If $H_0$ is true and you reject it, that is a Type I error: a false alarm. Its chance is just $\\alpha$, the red ends.' },
      { say: 'Now let there be a real effect, 2.8 standard errors large. If the result stays short of the line, you miss it. That is a Type II error, and its chance is called $\\beta$.' },
      { say: 'The rest is the power, $1 - \\beta$: the chance to find what is there. Here $\\beta$ is 20% and the power 80%.' },
      { say: 'You choose $\\alpha$. You can’t choose $\\beta$ in the same way: it depends on how large the effect is, and how many data you have.' },
      { say: 'So never say “$H_0$ is accepted”. Perhaps you made a Type II error. Say that the data did not reject it.' },
      { say: 'Move the line and the effect. Which move makes both errors rarer at once?' },
    ],
    controls: [{ id: 'k', label: 'line at', min: 1, max: 3.5, step: 0.05, value: 1.96 }, { id: 'd', label: 'true effect, in standard errors', min: 0.5, max: 5, step: 0.1, value: 3.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), k = mix(1.96, v.k, e), d = mix(2.8, v.d, e), X = to(-3.6, 7.2, 20, 388), Y = to(0, 0.42, 150, 34), h1 = (x) => bell(x, d, 1), al = 2 * (1 - Phi(k)), be = Phi(k - d) - Phi(-k - d); g.line([[20, 150], [388, 150]], { c: 'soft', w: 1.5 }); range(-3, 7).forEach((i) => tag(g, fix(i, 0), X(i), 164)); curve(g, X, Y, bell, -3.6, 4, { c: 'blue', o: at(0) }); wash(g, X, Y, bell, -3.6, -k, { c: 'red', o: at(2) * 1.4 }); wash(g, X, Y, bell, k, 4, { c: 'red', o: at(2) * 1.4 });
      const o = at(3); curve(g, X, Y, h1, Math.max(-3.6, d - 4), Math.min(7.2, d + 4), { c: 'green', o }); wash(g, X, Y, h1, Math.max(-3.6, d - 4), k, { c: 'yellow', o: o * 0.9 }); wash(g, X, Y, h1, k, 7.2, { c: 'green', o: at(4) * 0.8 }); [-k, k].forEach((x) => g.line([[X(x), 26], [X(x), 154]], { c: 'ink', w: 2, dash: true, o: at(1) })); word(g, 'if H₀ is true', X(-0.2), 14, 'blue', at(0), { size: 13 }); word(g, 'if H₁ is true', X(Math.max(d, 2.9)) + 20, 14, 'green', o, { size: 13 });
      const T = [['', 'H₀ true', 'H₁ true'], ['rejected', `Type I  ${pct(al, al < 0.01 ? 1 : 0)}`, `power  ${pct(1 - be)}`], ['not rejected', `right  ${pct(1 - al, al < 0.01 ? 1 : 0)}`, `Type II  ${pct(be)}`]]; sheet(g, 26, 186, [104, 122, 122], 28, T, { size: 14, o: at(1), cell: (i, j) => (i === 1 && j === 1 ? { c: 'red', o: at(2) } : i === 2 && j === 2 ? { c: 'yellow', o } : i === 1 && j === 2 ? { c: 'green', o: at(4) } : i === 2 && j === 1 ? { c: 'blue', o: at(2) } : { c: 'soft', o: j === 2 ? o : 1 }) }); word(g, 'α: yours to choose', 26, 288, 'red', at(5) * (1 - at(6)), { ...L, size: 13 }); word(g, 'β: effect size and data', 374, 288, 'yellow', at(5) * (1 - at(6)), { ...R, size: 13 }); word(g, 'not rejected is not proved', 200, 288, 'pink', at(6) * (1 - e), { size: 13 });
    },
  },
};
/** Comes in over the last third of a beat. */
function late(t) { return clamp((t - 0.66) * 3); }
