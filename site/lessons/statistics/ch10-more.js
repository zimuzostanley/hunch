// Chapter 10, more lessons: two rates, chi-square, Fisher's test, F, pairs after F, signed ranks, what was randomised, a broken split, novelty.
import { PIX, range, total, mean, sdOf, normals, fix, to, ruler, during, mix, clamp, through, memo, seeded } from './kit.js';
import { tag, sheet, turn, pct, frame, curve, wash, bars, counts } from './draw.js';

const fmt = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','), choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return k < 0 || k > n ? 0 : Math.round(c); };
const lnG = (x) => { let s = 0; while (x < 12) { s -= Math.log(x); x += 1; } return s + (x - 0.5) * Math.log(x) - x + 0.5 * Math.log(2 * Math.PI) + 1 / (12 * x); };
const chi = (x, k) => (x <= 0 ? 0 : Math.exp((k / 2 - 1) * Math.log(x) - x / 2 - (k / 2) * Math.LN2 - lnG(k / 2))), fDen = (x, a, b) => (x <= 0 ? 0 : Math.exp(lnG((a + b) / 2) - lnG(a / 2) - lnG(b / 2) + (a / 2) * Math.log(a / b) + (a / 2 - 1) * Math.log(x) - ((a + b) / 2) * Math.log(1 + (a * x) / b)));
const cutOf = (f, tail) => { let s = 0, x = 150; const h = 0.025; while (x > 0) { const a = f(x - h / 2) * h; if (s + a >= tail) return x - (h * (tail - s)) / a; s += a; x -= h; } return x; }, chiCut = memo((k) => cutOf((x) => chi(x, k), 0.05)), fCut = memo((a, b) => cutOf((x) => fDen(x, a, b), 0.05));

// ---------- 10.5
const ROLLS = [16, 7, 10, 12, 5, 10], shareOut = (rest) => { const a = ROLLS.slice(1).map((x) => (x * rest) / 44), b = a.map(Math.floor), order = range(0, 4).sort((i, j) => a[j] - b[j] - (a[i] - b[i])); range(1, rest - total(b)).forEach((i) => { b[order[i - 1]]++; }); return b; }, FAIR = (() => { const r = seeded(10501); return range(1, 600).map(() => { const c = [0, 0, 0, 0, 0, 0]; for (let i = 0; i < 60; i++) c[Math.floor(r() * 6)]++; return total(c.map((x) => (x - 10) ** 2 / 10)); }); })();
// ---------- 10.7
const NOISE = normals(10701, 24), gOf = (d) => range(0, 2).map((k) => NOISE.slice(8 * k, 8 * k + 8).map((z, i, a) => 50 + d * (k - 1) + (5 * (z - mean(a))) / sdOf(a) + (k - 1) * 0.6));
// ---------- 10.9
const DIFF = [14, 11, 3, -2, 7, 13, 24, 12], rankOf = (xs) => { const a = xs.map(Math.abs); return a.map((x) => a.filter((y) => y < x).length + (a.filter((y) => y === x).length + 1) / 2); }, WAYS = (() => { let w = [1]; range(1, 8).forEach((r) => { const n = Array(w.length + r).fill(0); w.forEach((c, i) => { n[i] += c; n[i + r] += c; }); w = n; }); return w; })();
// ---------- 10.10
const PUP = normals(1010, 72), KID = normals(1011, 72);

export default {
  10.4: {
    title: 'Two rates: one error to test, one to report',
    beats: [
      { say: 'The old page: 120 of 1,000 people sign up, 12%. The new page: 160 of 1,000, 16%. Is the gap of 4 points more than luck?' },
      { say: 'To test, suppose the pages are alike. Then there is only one rate, and the best guess at it pools everyone: $\\frac{280}{2000} = 14\\%$.' },
      { say: 'So use 14% for both: $\\sqrt{0.14 \\times 0.86 \\times (\\frac{1}{1000} + \\frac{1}{1000})} = 1.55$ points. Then $z = 4/1.55 = 2.58$, and $p$ is about 1%.' },
      { say: 'To report the size of the gap, stop supposing they are alike. Each page keeps its own rate: $\\sqrt{\\frac{0.12 \\times 0.88}{1000} + \\frac{0.16 \\times 0.84}{1000}} = 1.55$.' },
      { say: 'The interval sits around what you saw: $4 \\pm 1.96 \\times 1.55$, from 1.0 to 7.0 points. The bell of the test sat around 0.' },
      { say: 'Here the two errors agree. They part when the groups differ in size and the rates lie far apart. Pooled for the test, separate for the interval.' },
      { say: 'Set the new page’s sign-ups and the number of people. The same two rates with ten times the people: what becomes of $z$?' },
    ],
    controls: [{ id: 'k', label: 'new page, sign-ups in 1,000', min: 90, max: 170, step: 1, value: 145 }, { id: 'n', label: 'people on each', min: 500, max: 10000, step: 500, value: 1000, format: fmt }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), q = mix(160, v.k, e) / 1000, p = 0.12, n = mix(1000, v.n, e), m = (p + q) / 2, sp = 100 * Math.sqrt((2 * m * (1 - m)) / n), ss = 100 * Math.sqrt((p * (1 - p) + q * (1 - q)) / n), d = 100 * (q - p), z = d / sp, R = to(0, 0.24, 100, 340);
      [['old page', p, 'blue'], ['new page', q, 'yellow']].forEach(([w, x, c], i) => { const y = 24 + 24 * i, t = at(1) * (1 - at(3)); g.text(w, [92, y], { size: 13, align: 'right', o: at(0) }); g.rect(100, y - 8, (R(x) - 100) * at(0), 16, { c, w: 0, fill: 0.75 }); g.line([[R(m), y - 10], [R(m), y + 10]], { c: 'pink', w: 3, o: t }); g.text(pct(x, 1), [108, y], { size: 13, bold: true, align: 'left', o: at(0) }); }); g.text(`together ${pct(m, 1)}`, [R(m), 68], { size: 13, bold: true, c: 'pink', o: at(1) * (1 - at(3)) });
      const X = to(-7, 12, 24, 376), T = at(2) * (1 - at(3) * 0.75), I = at(4); ruler(g, X, 212, [-6, -4, -2, 0, 2, 4, 6, 8, 10, 12], { o: at(1) }); tag(g, 'new minus old, points', 376, 242, { align: 'right', o: at(1) }); curve(g, X, (y) => 212 - 110 * y, (x) => Math.exp(-(x * x) / (2 * sp * sp)), -7, 12, { c: 'pink', o: T }); wash(g, X, (y) => 212 - 110 * y, (x) => Math.exp(-(x * x) / (2 * sp * sp)), Math.min(12, Math.abs(d)), 12, { c: 'red', o: T }); g.line([[X(d), 100], [X(d), 212]], { c: 'yellow', w: 2.5, o: at(1) }); g.text(`gap ${fix(d, 1)}`, [X(d) + 6, 94], { size: 14, bold: true, c: 'yellow', align: 'left', o: at(1) });
      g.text(`pooled error ${fix(sp)}`, [24, 100], { size: 13, bold: true, c: 'pink', align: 'left', o: at(2) }); g.text(`z = ${fix(z)}`, [24, 120], { size: 15, bold: true, c: 'pink', align: 'left', o: at(2) }); g.text(`separate error ${fix(ss)}`, [376, 122], { size: 13, bold: true, c: 'green', align: 'right', o: at(3) }); const a = d - 1.96 * ss, b = d + 1.96 * ss; g.line([[X(mix(d, a, I)), 194], [X(mix(d, b, I)), 194]], { c: 'green', w: 6, o: I }); g.text(`${fix(a, 1)} to ${fix(b, 1)} points`, [200, 268], { size: 16, bold: true, c: 'green', o: I }); const o5 = at(5) * (1 - e); g.text('test: pooled', [60, 288], { size: 13, bold: true, c: 'pink', o: o5 }); g.text('interval: separate', [320, 288], { size: 13, bold: true, c: 'green', o: o5 });
    },
  },
  10.5: {
    title: 'Is the die fair? Chi-square',
    beats: [
      { say: 'A die is rolled 60 times. Each face should come about 10 times: that is the expected count. The counts are 16, 7, 10, 12, 5 and 10. Too uneven for a fair die?' },
      { say: 'For each face take the surplus over 10, square it, and divide by the 10. The square makes misses in both directions count.' },
      { say: 'Why divide? Counts wobble by about the square root of their size. To be 6 out means much when 10 were expected, and little when 1,000 were.' },
      { say: 'Add up: $\\chi^2 = 3.6 + 0.9 + 0 + 0.4 + 2.5 + 0 = 7.4$. Zero would be a perfect fit, and the larger, the worse.' },
      { say: 'Roll 600 fair dice 60 times each. They give this heap. 7.4 is nothing special: only beyond 11.07 lie the worst 5%.', move: 3.6 },
      { say: 'The curve has 5 degrees of freedom, not 6. The counts must add up to 60, so once five are known, the sixth is forced.' },
      { say: 'For a table of two traits, ask what each cell would hold if they had nothing to do with each other: $\\frac{\\text{row total} \\times \\text{column total}}{\\text{all}}$, here $\\frac{50 \\times 40}{100} = 20$.' },
      { say: 'Then the same sum over all cells. Totals are fixed, so only (rows − 1)(columns − 1) cells are free: 1 here. With one degree of freedom, $\\chi^2$ is $z^2$.' },
      { say: 'Change the number of ones, and the freedom of the curve. What happens to the line at 5% as the freedom grows? For small counts see lesson 10.13.' },
    ],
    controls: [{ id: 'k', label: 'number of ones', min: 6, max: 26, step: 1, value: 22 }, { id: 'f', label: 'degrees of freedom of the curve', min: 1, max: 12, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(8), tb = at(6) * (1 - e), up = 1 - tb, k1 = e > 0.5 ? v.k : 16, rest = 60 - k1, O = e > 0.5 ? [k1, ...shareOut(rest)] : ROLLS, C = O.map((x) => (x - 10) ** 2 / 10), S = total(C), Y = to(0, 26, 116, 16), df = e > 0.5 ? v.f : at(7) > 0.5 ? 1 : 5;
      if (up > 0.02) O.forEach((x, i) => { const cx = 48 + 40 * i, o = turn(at(0), i, 6) * up; g.rect(cx - 14, Y(x), 28, Y(0) - Y(x), { c: 'blue', w: 0, fill: 0.7, o }); if (at(1) > 0) g.rect(cx - 14, Math.min(Y(x), Y(10)), 28, Math.abs(Y(x) - Y(10)), { c: x > 10 ? 'yellow' : 'pink', w: 2, fill: 0.25, o: up * turn(at(1), i, 6) }); g.text(fix(x, x % 1 ? 1 : 0), [cx, 106], { size: 13, bold: true, o }); tag(g, String(i + 1), cx, 128, { o, size: 13 }); g.text(fix(C[i], 1), [cx, 146], { size: 14, bold: true, c: 'yellow', o: up * turn(at(1), i, 6) }); }); g.line([[26, Y(10)], [268, Y(10)]], { c: 'green', w: 2, dash: true, o: at(0) * up }); tag(g, 'expected 10', 274, Y(10), { align: 'left', c: 'green', o: at(0) * up }); tag(g, '(count − 10)² / 10', 274, 146, { align: 'left', c: 'yellow', o: at(1) * up }); if (tb > 0.02) { sheet(g, 8, 12, [72, 82, 82, 40], 30, [['', 'flowered', 'did not', 'all'], ['new feed', '30', '20', '50'], ['old feed', '10', '40', '50'], ['all', '40', '60', '100']], { size: 14, o: tb, cell: (i, j) => ({ c: !i || !j || i === 3 || j === 3 ? 'soft' : 'ink', o: tb }) }); [[121, 57, 20], [203, 57, 30], [121, 87, 20], [203, 87, 30]].forEach(([x, y, q], i) => g.text(`(${q})`, [x + 26, y], { size: 13, bold: true, c: 'green', o: tb * turn(at(6), i, 4) })); g.text('green: expected', [330, 57], { size: 12, bold: true, c: 'green', o: tb }); g.text('5 + 3.3 + 5 + 3.3', [338, 87], { size: 13, bold: true, c: 'yellow', o: tb * at(7) }); }
      const w = at(2) * (1 - at(3)); g.text('6 off 10: 3.6', [330, 40], { size: 13, bold: true, c: 'yellow', o: w }); g.text('6 off 1000: 0.04', [330, 58], { size: 13, bold: true, c: 'soft', o: w }); g.text(`χ² = ${tb > 0.5 ? '16.7' : fix(S, 1)}`, [330, 22], { size: 18, bold: true, c: 'yellow', o: tb > 0 ? Math.max(1 - 2 * tb, at(7), e) : at(3) });
      const X = to(0, 25, 30, 376), H = 262, o = at(4), f = (y) => H - 480 * y, cut = chiCut(df); ruler(g, X, H, [0, 5, 10, 15, 20, 25], { o }); if (e < 0.5 && up > 0.3) bars(g, X, H, 0, 1, counts(FAIR, 0, 1, 25).map((c) => (c / 600) * 480 * o), { c: 'soft', fill: 0.6, o: o * (1 - e) }); curve(g, X, (y) => Math.max(168, f(y)), (x) => chi(x, df), 0.05, 25, { c: 'blue', o: at(5) }); wash(g, X, f, (x) => chi(x, df), cut, 25, { c: 'red', o: Math.max(o * 0.6, at(5)) }); g.line([[X(cut), 206], [X(cut), H]], { c: 'red', w: 2, dash: true, o }); g.text(`5% beyond ${fix(cut)}`, [X(cut) + (cut > 15 ? -6 : 6), 200], { size: 13, bold: true, c: 'red', align: cut > 15 ? 'right' : 'left', o }); if (S < 25 && tb < 0.5) { g.line([[X(S), 176], [X(S), H]], { c: 'yellow', w: 3, o }); g.dot([X(S), H], { c: 'yellow', r: 5, o }); } tag(g, 'χ²', 376, 288, { align: 'right', o }); g.text(`${df} degree${df > 1 ? 's' : ''} of freedom`, [376, 166], { size: 13, bold: true, c: 'blue', align: 'right', o: at(5) });
    },
  },
  10.6: {
    title: 'Fisher’s test: count every way',
    beats: [
      { say: 'Fourteen plants, 7 with a new feed. Eight flowered, and 6 of the 8 had the new feed. The numbers are too small for chi-square.' },
      { say: 'Suppose the feed does nothing. Then the same eight would have flowered anyway, and only chance decided which seven got the feed.' },
      { say: 'There are $\\binom{14}{7} = 3432$ ways to choose the seven. How many contain exactly 6 of the 8? $\\binom86 \\times \\binom61 = 168$.' },
      { say: 'Do that for every possible count. This is the exact distribution: no bell, no large sample, nothing but counting.', move: 3.4 },
      { say: 'Six or more: $168 + 8 = 176$ ways, so $p = \\frac{176}{3432} = 5.1\\%$ on one side.' },
      { say: 'For two sides, add all results no more likely than ours. Here 1 and 2 are as rare as 7 and 6, so it doubles: 10.3%.' },
      { say: 'Choose how many of the eight had the new feed. Which results would count as strong evidence?' },
    ],
    controls: [{ id: 'k', label: 'flowered with the new feed', min: 1, max: 7, step: 1, value: 7 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = e > 0.5 ? v.k : 6, W = range(1, 7).map((j) => choose(8, j) * choose(6, 7 - j)), shake = at(1) * (1 - at(2));
      const row = (x0, n, f, w, c) => { g.rect(x0 - 12, 26, 178, 44, { c, w: 1.5, fill: 0, o: at(0) }); tag(g, w, x0 + 77, 14, { c, o: at(0), size: 13 }); range(0, 6).forEach((i) => g.dot([x0 + 25.6 * i, 48], { c: i < f ? 'pink' : 'soft', r: 8, o: turn(at(0), i, 7) })); void n; }; row(26, 7, k, 'new feed', 'yellow'); row(222, 7, 8 - k, 'old feed', 'blue'); tag(g, `pink: flowered, ${k} and ${8 - k}`, 200, 84, { c: 'pink', o: at(0), size: 13 }); if (shake > 0) range(0, 4).forEach((q) => { const pick = [[0, 2, 3, 6, 9, 11, 13], [1, 4, 5, 8, 10, 12, 13], [0, 1, 2, 5, 7, 8, 11], [3, 6, 7, 9, 10, 11, 12], [0, 2, 4, 5, 6, 10, 13]][q], o = shake * turn(at(1), q, 5), y = 118 + 30 * q; range(0, 13).forEach((i) => { g.dot([34 + 19 * i, y], { c: i < 8 ? 'pink' : 'soft', r: 6, o }); if (pick.includes(i)) g.dot([34 + 19 * i, y], { c: 'yellow', r: 10, ring: true, o }); }); g.text(`${pick.filter((i) => i < 8).length} of the 8`, [340, y], { size: 14, bold: true, c: 'yellow', o }); });
      const X = (j) => 50 + 50 * (j - 1), H = 236, h = (w) => (w / 1400) * 104 * (e > 0 ? Math.max(0.02, Math.abs(1 - 2 * e)) : 1), ours = W[k - 1]; W.forEach((w, i) => { const j = i + 1, one = j >= k, two = w <= ours, t = turn(at(3), i, 7), only = j === 6 ? at(2) : 0, o = Math.max(t, only), red = (at(4) > 0.4 && one) || (at(5) > 0.4 && two); g.rect(X(j) - 19, H - Math.max(1.5, h(w)) * o, 38, Math.max(1.5, h(w)) * o, { c: red ? 'red' : 'blue', w: 0, fill: 0.8, o }); g.text(fmt(w), [X(j), H - h(w) - 11], { size: 13, bold: true, o }); tag(g, String(j), X(j), H + 13, { size: 13, o, c: j === k ? 'yellow' : 'soft' }); }); g.line([[24, H], [376, H]], { c: 'soft', w: 1.5, o: at(2) }); tag(g, 'number of the 8 that had the new feed', 200, H + 30, { o: at(2) });
      const p1 = total(W.slice(k - 1)) / 3432, p2 = total(W.filter((w) => w <= ours)) / 3432; g.text(`${k} or more: ${pct(p1, 1)}`, [24, 286], { size: 15, bold: true, c: 'red', align: 'left', o: at(4) }); g.text(`two-sided: ${pct(p2, 1)}`, [376, 286], { size: 15, bold: true, c: 'red', align: 'right', o: at(5) });
    },
  },
  10.7: {
    title: 'F: two estimates of one spread',
    beats: [
      { say: 'Three groups of eight. If they are really alike, the spread of single values can be estimated in two ways.' },
      { say: 'Within: look inside each group, and average. That is 25 here, whatever the group means do. Its freedom is $24 - 3 = 21$.' },
      { say: 'Between: look at how far the three means lie apart, times 8, since means of 8 vary 8 times less. Its freedom is $3 - 1 = 2$.' },
      { say: 'If the groups are alike, both estimate the same number, and their ratio $F$ is near 1. A real difference swells only the upper one.', move: 3 },
      { say: 'What does luck give? This curve, with 2 and 21 degrees of freedom. Five per cent lies beyond 3.47. Only large values count against it.' },
      { say: 'With two groups, $F$ is just $t$ squared. Both tails of $t$ land in the single right tail of $F$, so the p-values are equal.' },
      { say: 'Move the groups apart. The within part never changes. When does $F$ pass the line?' },
    ],
    controls: [{ id: 'd', label: 'gap between neighbouring means', min: 0, max: 7, step: 0.25, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), d = through([0.6, 4.2, 0.6, v.d], [at(3), at(4), e]), sq = at(5) * (1 - e), K = sq > 0.5 ? 2 : 3, G = gOf(d), M = G.map(mean).slice(0, K), B = 8 * (total(M.map((m) => (m - mean(M)) ** 2)) / (K - 1)), Wn = mean(G.slice(0, K).map((x) => sdOf(x) ** 2)), F = B / Wn, Y = to(32, 68, 140, 14), C = ['blue', 'yellow', 'pink'];
      G.forEach((xs, k) => { const x0 = 50 + 72 * k, mk = mean(xs), ok = k < 2 ? 1 : Math.max(0, 1 - 2 * sq); xs.forEach((x, i) => { g.dot([x0 + 6 * (i - 3.5), Y(x)], { c: C[k], r: 4, o: turn(at(0), i + 8 * k, 24) * ok }); g.line([[x0 + 6 * (i - 3.5), Y(x)], [x0 + 6 * (i - 3.5), Y(mk)]], { c: C[k], w: 1.2, o: at(1) * (1 - at(2)) }); }); g.line([[x0 - 28, Y(mk)], [x0 + 28, Y(mk)]], { c: C[k], w: 3, o: at(0) * ok }); }); g.line([[20, Y(mean(M))], [K < 3 ? 154 : 226, Y(mean(M))]], { c: 'ink', w: 1.5, dash: true, o: at(2) }); M.forEach((m, k) => g.arrow([86 + 72 * k > 220 ? 20 + 210 : 86 + 72 * k, Y(mean(M))], [86 + 72 * k > 220 ? 230 : 86 + 72 * k, Y(m)], { c: 'green', w: 2.5, o: Math.abs(m - mean(M)) > 1 ? at(2) : 0 }));
      sheet(g, 244, 18, [62, 34, 50], 26, [['', 'df', 'MS'], ['between', K - 1, fix(B, 1)], ['within', 7 * K, fix(Wn, 1)]], { size: 13, o: at(1), cell: (i, j) => ({ c: !i ? 'soft' : i === 1 ? 'green' : 'ink', o: i === 1 ? at(2) : at(1) }) }); g.text(`F = ${fix(F)}`, [318, 118], { size: 18, bold: true, c: F > fCut(K - 1, 7 * K) ? 'red' : 'yellow', o: at(3) });
      const X = to(0, 12, 30, 376), H = 262, f = (y) => H - 92 * y, D = (x) => fDen(x, K - 1, 7 * K), cut = fCut(K - 1, 7 * K), o = at(4); ruler(g, X, H, [0, 2, 4, 6, 8, 10, 12], { o: at(3) }); curve(g, X, (y) => Math.max(166, f(y)), D, 0.02, 12, { c: 'blue', o }); wash(g, X, f, D, cut, 12, { c: 'red', o }); g.line([[X(cut), 210], [X(cut), H]], { c: 'red', w: 2, dash: true, o }); g.text(`5% beyond ${fix(cut)}`, [X(cut) + 6, 204], { size: 13, bold: true, c: 'red', align: 'left', o }); if (F < 12) g.dot([X(F), H], { c: 'yellow', r: 6, o: at(3) }); tag(g, 'F', 384, H, { o: at(3) }); g.text('t beyond ±2.14 = F beyond 4.60', [200, 288], { size: 14, bold: true, c: 'pink', o: sq }); tag(g, F > 12 ? 'F is beyond this axis' : '', 376, 180, { align: 'right', o: at(3) });
    },
  },
  10.8: {
    title: 'F says yes. Which groups differ?',
    beats: [
      { say: 'Four server settings, and $F$ is significant. That says only that the four means are not all equal. It does not say which.' },
      { say: 'So compare pairs, which is called a post-hoc test. With 4 groups there are $\\frac{4 \\times 3}{2} = 6$ pairs. Draw a line for each.' },
      { say: 'But six tests at 5% are six chances for a false alarm. If they were independent: $1 - 0.95^6 = 26\\%$ that at least one goes off.' },
      { say: 'Tukey’s method widens every interval just enough for all six to be right together, 95% of the time.', move: 3 },
      { say: 'A pair differs when its interval keeps clear of 0. Here four do. The rest are not shown to be equal, only not told apart.' },
      { say: 'So B may differ from D while neither can be told from C. That is no contradiction, only three gaps of different size.' },
      { say: 'Add groups. How fast do the pairs grow, and with them the chance of at least one false alarm?' },
    ],
    controls: [{ id: 'k', label: 'groups', min: 2, max: 10, step: 1, value: 7 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0.5 ? v.k : 4, V = [66, 53, 44, 38], P = range(0, n - 1).flatMap((i) => range(i + 1, n - 1).map((j) => [i, j])), a = (i) => -Math.PI / 2 + (2 * Math.PI * i) / n + (n === 4 ? Math.PI / 4 : 0), xy = (i) => [92 + 64 * Math.cos(a(i)), 104 + 64 * Math.sin(a(i))], o1 = at(1), L = 'ABCDEFGHIJ', t = at(3), half = mix(8.6, 11.8, t), show = 1 - e;
      P.forEach(([i, j], k) => g.line([xy(i), xy(j)], { c: e < 0.5 && at(4) > 0.4 && V[i] - V[j] > half ? 'green' : 'soft', w: 2, o: turn(o1, k, P.length), upto: turn(o1, k, P.length) })); range(0, n - 1).forEach((i) => g.node(L[i], xy(i), { r: 14, c: 'blue', o: turn(at(0), i, n), size: 14 })); if (e < 0.5) range(0, 3).forEach((i) => tag(g, `${V[i]} ms`, xy(i)[0], xy(i)[1] + (xy(i)[1] > 104 ? 24 : -24), { o: at(0) }));
      g.text(`${P.length} pairs`, [92, 204], { size: 16, bold: true, o: o1 }); const f = 1 - 0.95 ** P.length; g.text(`any false alarm: ${pct(f)}`, [92, 230], { size: 15, bold: true, c: 'red', o: at(2) }); g.rect(24, 246, 136, 12, { c: 'soft', w: 1, fill: 0, o: at(2) }); g.rect(24, 246, 136 * f * at(2), 12, { c: 'red', w: 0, fill: 0.8 });
      if (show > 0.02) { const X = to(-12, 44, 210, 384), o = at(2) * show; P.forEach(([i, j], k) => { if (n !== 4) return; const d = V[i] - V[j], y = 40 + 32 * k, ok = d > half && turn(at(4), k, 6) > 0.5; g.line([[X(d - half), y], [X(d + half), y]], { c: ok ? 'green' : 'yellow', w: 5, o }); g.dot([X(d), y], { c: 'ink', r: 4, o }); g.text(`${L[i]} − ${L[j]}`, [200, y - 12], { size: 13, align: 'left', bold: ok, c: ok ? 'green' : 'soft', o }); }); g.line([[X(0), 22], [X(0), 232]], { c: 'red', w: 2, dash: true, o }); ruler(g, X, 236, [0, 20, 40], { o }); tag(g, t > 0.5 ? 'Tukey intervals, ms' : 'one at a time, ms', 384, 266, { align: 'right', o }); const o5 = at(5) * show; [3, 4, 5].forEach((k) => g.rect(192, 40 + 32 * k - 22, 192, 30, { c: 'pink', w: 1.5, fill: 0, o: turn(o5, k - 3, 3) })); }
      if (e > 0.02) { const X = to(2, 10, 220, 376), Y = to(0, 1, 236, 40); frame(g, 220, 376, 236, 36, 'groups', '', e); tag(g, 'chance of any false alarm', 376, 22, { align: 'right', o: e }); g.line(range(2, 10).map((k) => [X(k), Y(1 - 0.95 ** ((k * (k - 1)) / 2))]), { c: 'red', w: 2.5, o: e }); g.dot([X(n), Y(f)], { c: 'yellow', r: 6, o: e }); [0, 0.5, 1].forEach((p) => tag(g, pct(p), 214, Y(p), { align: 'right', o: e })); }
    },
  },
  10.9: {
    title: 'Before and after: signs and signed ranks',
    beats: [
      { say: 'Eight phones, before and after a change. The bars are the falls in latency. Seven went down, one went up. Is it luck?' },
      { say: 'The sign test counts only directions. Under luck each is a coin toss. Seven or eight alike out of 8: $2 \\times \\frac{9}{256} = 7.0\\%$.' },
      { say: 'It throws away the sizes. The one bad result is tiny, and that ought to count. So rank the bars by size, sign ignored, from 1 to 8.', move: 3 },
      { say: 'Wilcoxon’s signed-rank test adds the ranks of the bad ones: $W^- = 1$. Under luck each rank goes to either side with chance a half.' },
      { say: 'Of all 256 ways, only 2 give a sum of 1 or less: none, or rank 1 alone. Two-sided, $p = \\frac{4}{256} = 1.6\\%$.' },
      { say: 'Neither cares about a wild value. If the largest fall were 410, it would still be rank 8. A $t$-test would be thrown off by it.' },
      { say: 'Change the one bad phone. Its sign stays, so one test does not notice. What does the other do?' },
    ],
    controls: [{ id: 'x', label: 'the phone that got slower, by', min: 1, max: 30, step: 1, value: 13 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), bad = -mix(2, v.x, e), big = at(5) * (1 - e), D = DIFF.map((x, i) => (i === 3 ? bad : x)), R = rankOf(D.map(Math.round)), Y = to(-30, 34, 176, 26), X = (i) => 44 + 42 * i, wm = total(R.filter((_, i) => D[i] < 0)), low = total(WAYS.slice(0, Math.floor(wm) + 1)), p2 = Math.min(1, (2 * low) / 256);
      D.forEach((x, i) => { const u = i === 6 ? mix(x, 33, big) : x, o = turn(at(0), i, 8); g.rect(X(i) - 13, Math.min(Y(0), Y(u)), 26, Math.abs(Y(u) - Y(0)) * o, { c: x > 0 ? 'green' : 'red', w: 0, fill: 0.75, o }); g.text(i === 6 && big > 0.5 ? '410' : fix(x, 0), [X(i), Y(u) + (x > 0 ? -10 : 12)], { size: 13, bold: true, o }); g.text(x > 0 ? '+' : '−', [X(i), 196], { size: 18, bold: true, c: x > 0 ? 'green' : 'red', o: at(1) }); g.node(String(R[i]), [X(i), 220], { r: 11, c: x > 0 ? 'soft' : 'red', size: 13, o: turn(at(2), R[i] - 1, 8) }); }); g.line([[24, Y(0)], [366, Y(0)]], { c: 'soft', w: 1.5 }); tag(g, 'fall, ms', 24, 14, { align: 'left' });
      g.text('signs: 7.0%', [24, 252], { size: 15, bold: true, align: 'left', o: at(1) }); g.text(`W⁻ = ${fix(wm, wm % 1 ? 1 : 0)}`, [24, 278], { size: 15, bold: true, c: 'red', align: 'left', o: at(3) }); g.text(`ranks: ${pct(p2, 1)}`, [126, 278], { size: 15, bold: true, c: 'yellow', align: 'left', o: at(4) });
      const Z = (s) => 246 + 3.8 * s; WAYS.forEach((c, s) => g.rect(Z(s) - 1.6, 282 - 3.1 * c * at(3), 3.2, 3.1 * c * at(3), { c: s <= wm || s >= 36 - wm ? 'yellow' : 'blue', w: 0, fill: 0.85, o: at(3) })); g.line([[242, 282], [386, 282]], { c: 'soft', w: 1, o: at(3) }); tag(g, 'W under luck', 384, 292, { align: 'right', o: at(3) });
    },
  },
  '10.10': {
    title: 'Count what was randomised',
    beats: [
      { say: 'Twelve schools with six pupils each. A coin gives each school the new book or the old one. How large is this experiment: 72, or 12?' },
      { say: 'Pupils of one school share teachers and streets. Their marks sit together. Once you know a few, the rest tell you little that is new.' },
      { say: 'The coin was tossed 12 times. So the experiment has 12 independent pieces: take one mean for each school, and compare 6 with 6.', move: 3 },
      { say: 'Counted as 72 pupils, the error looks far smaller than it is. That is how a mere accident of schools becomes a “finding”.' },
      { say: 'On a website, people come back. So the version must stick to the person, not to the visit. Scramble the user’s number: even gives A, odd gives B.', move: 3 },
      { say: 'The same number always gives the same version, on any server, with nothing stored. Clicks per visit are trickier, a ratio of two sums: see lesson 10.17.' },
      { say: 'Set how alike the pupils of one school are. At what setting would it be fair to count all 72?' },
    ],
    controls: [{ id: 'r', label: 'likeness inside a school', min: 0, max: 0.9, step: 0.05, value: 0.2 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), r = mix(0.6, v.r, e), H = at(4) * (1 - e), S = 1 - H, Y = to(-3, 3, 190, 40), X = (k) => 30 + 30 * k, val = (k, i) => Math.sqrt(r) * PUP[k] + Math.sqrt(1 - r) * KID[k * 6 + i], arm = (k) => [0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0][k], M = range(0, 11).map((k) => mean(range(0, 5).map((i) => val(k, i))));
      if (S > 0.02) { M.forEach((m, k) => { const c = arm(k) ? 'yellow' : 'blue', o = turn(at(0), k, 12) * S; range(0, 5).forEach((i) => g.dot([X(k) + 3 * (i - 2.5), Y(clamp(mix(val(k, i), m, 0), -2.9, 2.9))], { c, r: 3.4, o: o * (1 - 0.6 * at(2)) })); g.rect(X(k) - 13, 34, 26, 162, { c, w: 1, fill: 0, o: at(1) * S * 0.6 }); g.dot([X(k), Y(m)], { c, r: 7 * at(2), o: S * at(2) }); g.dot([X(k), Y(m)], { c: 'ink', r: 7 * at(2), ring: true, o: S * at(2) }); }); tag(g, '12 schools: blue old book, yellow new', 24, 18, { align: 'left', o: S, size: 13 });
        const s72 = Math.sqrt(2 / 36), s12 = Math.sqrt((2 / 6) * (r + (1 - r) / 6)), Z = to(0, 0.62, 150, 330); [['as 72 pupils', s72, 'red', at(3)], ['as 12 schools', s12, 'green', at(3)]].forEach(([w, x, c, o], i) => { const y = 226 + 24 * i; g.text(w, [142, y], { size: 14, align: 'right', o: o * S }); g.rect(150, y - 7, (Z(x) - 150) * o, 14, { c, w: 0, fill: 0.8, o: S * o }); g.text(fix(x), [Z(x) + 8, y], { size: 14, bold: true, align: 'left', o: o * S }); }); tag(g, 'standard error of the difference', 150, 276, { align: 'left', o: at(3) * S }); }
      if (H > 0.02) { const U = [[1041, 93], [2207, 16], [3380, 58], [4419, 71], [5526, 24]]; tag(g, 'user', 60, 30, { o: H, size: 13 }); tag(g, 'scrambled', 178, 30, { o: H, size: 13 }); tag(g, 'version', 300, 30, { o: H, size: 13 }); U.forEach(([u, h], i) => { const y = 58 + 34 * i, t = turn(at(4), i, 5), b = h % 2; g.text(String(u), [60, y], { size: 15, o: H * t }); g.arrow([90, y], [148, y], { c: 'soft', w: 2, o: H * t }); g.text(String(h), [178, y], { size: 15, bold: true, c: 'pink', o: H * t }); g.arrow([204, y], [272, y], { c: 'soft', w: 2, o: H * t }); g.node(b ? 'B' : 'A', [300, y], { r: 13, c: b ? 'yellow' : 'blue', o: H * t, size: 14 }); }); const b = at(5) * (1 - e); g.rect(28, 78, 300, 30, { c: 'green', w: 2, fill: 0, o: b }); g.text('user 2207 again: 16, so A again', [180, 236], { size: 14, bold: true, c: 'green', o: b }); g.text('clicks per visit = ΣY / ΣX, one (X, Y) per user', [200, 264], { size: 13, o: b }); }
    },
  },
  '10.11': {
    title: 'Check the split before the result',
    beats: [
      { say: 'A test should send half of 50,000 people to each version. It ends with 25,800 and 24,200. That is 51.6%. Does it matter?' },
      { say: 'Fair coins would give 25,000 give or take $\\sqrt{50000}/2 = 112$. We are 800 off, more than 7 of those. Luck does not do that.' },
      { say: 'In chi-square: $\\frac{800^2}{25000} \\times 2 = 51.2$, far beyond 10.83, which luck passes once in a thousand. It is a sample ratio mismatch.', move: 3 },
      { say: 'So people went missing, and probably not at random. Perhaps the new page crashes on slow phones, and those people are never counted.' },
      { say: 'Then the ones left on the new page have better phones, and buy more anyway. The “lift” is made of who is missing.' },
      { say: 'No correction afterwards mends this. Find the fault, throw the data away, run it again. And the other way: 5,150 to 4,850 is only $\\chi^2 = 9$.' },
      { say: 'Set the share and the number of people. The same 51% can be harmless or alarming. What decides?' },
    ],
    controls: [{ id: 's', label: 'share on the old page', min: 0.5, max: 0.53, step: 0.001, value: 0.51, format: (x) => pct(x, 1) }, { id: 'n', label: 'people in all', min: 1000, max: 50000, step: 1000, value: 5000, format: fmt }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), s = mix(0.516, v.s, e), n = mix(50000, v.n, e), x2 = (n * (s - 0.5) ** 2) / 0.25, X = to(0, 50000, 50, 376), Y = to(0.46, 0.54, 176, 24), P = at(3) * (1 - at(5)), A = 1 - P;
      if (A > 0.02) { frame(g, 50, 376, 176, 20, '', '', A); [0.48, 0.5, 0.52].forEach((p) => tag(g, pct(p), 44, Y(p), { align: 'right', o: A })); [10000, 30000, 50000].forEach((k) => tag(g, fmt(k), X(k) - (k > 4e4 ? 14 : 0), 190, { o: A })); const band = (z, c, o) => g.poly([...range(2, 60), ...range(2, 60).reverse()].map((i, j) => { const m = 50000 * (i / 60) ** 2, q = Math.min(0.04, (z * 0.5) / Math.sqrt(m)); return [X(m), Y(0.5 + (j < 59 ? q : -q))]; }), { c, w: 1.5, fill: 0.15, o }); band(3.29, 'green', at(1) * A); band(1, 'green', at(1) * A); g.line([[50, Y(0.5)], [376, Y(0.5)]], { c: 'soft', w: 1.5, dash: true, o: A }); g.dot([X(n), Y(clamp(s, 0.46, 0.54))], { c: x2 > 10.83 ? 'red' : 'green', r: 7, o: at(0) * A }); tag(g, 'luck, 999 times in 1,000', 210, 160, { c: 'green', o: at(1) * A }); tag(g, 'share on the old page', 56, 14, { align: 'left', o: A }); }
      if (P > 0.02) { const t = at(4); range(0, 59).forEach((i) => { const slow = i % 5 === 0, nw = i >= 30, x = (nw ? 226 : 40) + 24 * (i % 6), y = 50 + 26 * Math.floor((i % 30) / 6), gone = nw && slow; g.dot([x, y + (gone ? 60 * at(3) * 0 : 0)], { c: slow ? 'red' : 'blue', r: 7, o: P * (gone ? 1 - 0.85 * at(3) : 1) }); }); tag(g, 'old page', 100, 26, { o: P, size: 13 }); tag(g, 'new page', 286, 26, { o: P, size: 13 }); g.text('slow phones (red) crash and drop out', [200, 182], { size: 14, bold: true, c: 'red', o: P }); g.text('old page: 20% buy. New: 23%, for this reason alone', [200, 204], { size: 13, c: 'yellow', o: P * t }); }
      const o2 = at(2); g.text(`${fmt(n * s)} and ${fmt(n * (1 - s))}`, [200, 224], { size: 16, bold: true, o: at(0) }); g.text(`χ² = ${fix(x2, 1)}`, [130, 252], { size: 18, bold: true, c: x2 > 10.83 ? 'red' : 'green', o: o2 }); g.text(x2 > 10.83 ? 'beyond 10.83: stop' : 'below 10.83: go on', [276, 252], { size: 14, bold: true, c: x2 > 10.83 ? 'red' : 'green', o: o2 }); g.rect(40, 268, 320, 10, { c: 'soft', w: 1, fill: 0, o: o2 }); g.rect(40, 268, 320 * Math.min(1, x2 / 60) * o2, 10, { c: x2 > 10.83 ? 'red' : 'green', w: 0, fill: 0.8 }); g.line([[40 + (320 * 10.83) / 60, 262], [40 + (320 * 10.83) / 60, 284]], { c: 'ink', w: 2, o: o2 }); g.text('find the fault, run it again', [200, 292], { size: 12, bold: true, c: 'yellow', o: at(5) * (1 - e) });
    },
  },
  '10.12': {
    title: 'New for its own sake',
    beats: [
      { say: 'A new button goes live. On the first day it lifts clicks by 6 points. Each dot is one day, for people who know the site.' },
      { say: 'Day after day the lift shrinks. They clicked because it was new. This is a novelty effect, and it wears off.', move: 4 },
      { say: 'The average of the first week says nearly 4 points. The last week says about 1. What you will keep is what the line settles at.' },
      { say: 'It also goes the other way. People used to the old page are slow with a new one at first, and get better. That is a learning, or primacy, effect.', move: 3.4 },
      { say: 'A check: look at people who came for the first time during the test. They know no old page, so for them nothing is new.' },
      { say: 'If newcomers show a steady 1 while regulars fall from 6 to 1, it was novelty. If both groups show the same, it is the page itself.' },
      { say: 'Set the start, the lasting lift and how fast the habit forms. How long would you have to run the test?' },
    ],
    controls: [{ id: 'a', label: 'lift on day 1', min: -4, max: 8, step: 0.5, value: 5 }, { id: 'b', label: 'lasting lift', min: -2, max: 4, step: 0.5, value: 1 }, { id: 'h', label: 'days for half of it to wear off', min: 1, max: 14, step: 1, value: 6 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), pr = at(3) * (1 - at(4)), a = mix(mix(6, -3, pr), v.a, e), b = mix(mix(1, 2, pr), v.b, e), h = mix(3.5, v.h, e), f = (d) => b + (a - b) * 0.5 ** ((d - 1) / h), Z = normals(10120, 21), Q = normals(10121, 21), X = to(1, 21, 44, 340), Y = to(-5, 9, 262, 24), nd = Math.max(1, Math.round(1 + 20 * at(1)));
      frame(g, 34, 376, 262, 20); tag(g, 'lift, points', 40, 12, { align: 'left' }); [-4, -2, 0, 2, 4, 6, 8].forEach((y) => tag(g, String(y).replace('-', '−'), 28, Y(y), { align: 'right' })); g.line([[34, Y(0)], [376, Y(0)]], { c: 'soft', w: 1.5, dash: true }); [1, 7, 14, 21].forEach((d) => tag(g, `day ${d}`, X(d), 278));
      range(1, nd).forEach((d) => g.dot([X(d), Y(f(d) + 0.45 * Z[d - 1])], { c: 'yellow', r: 5, o: at(0) })); curve(g, X, Y, f, 1, nd, { c: 'yellow', w: 2, o: at(1) }); const o4 = at(4); range(1, 21).forEach((d) => g.dot([X(d), Y(b + 0.45 * Q[d - 1])], { c: 'blue', r: 4, o: turn(o4, d, 22) })); g.text('regulars', [376, Y(8)], { size: 14, bold: true, c: 'yellow', align: 'right', o: Math.max(o4, at(0) * 0.9) }); g.text('newcomers', [376, Y(6.9)], { size: 14, bold: true, c: 'blue', align: 'right', o: o4 });
      const o2 = at(2) * (1 - at(3)), w = (i, j) => mean(range(i, j).map((d) => f(d) + 0.45 * Z[d - 1])); [[1, 7], [15, 21]].forEach(([i, j]) => { g.line([[X(i), Y(w(i, j))], [X(j), Y(w(i, j))]], { c: 'pink', w: 4, o: o2 }); g.text(fix(w(i, j), 1), [X((i + j) / 2), Y(w(i, j)) - 26], { size: 16, bold: true, c: 'pink', o: o2 }); }); const o5 = Math.max(at(5), e); g.line([[34, Y(b)], [376, Y(b)]], { c: 'green', w: 2, o: o5 }); g.text(`lasting lift ${fix(b, 1)}`, [376, Y(5.8)], { size: 14, bold: true, c: 'green', align: 'right', o: o5 }); g.text('slow at first, then better', [200, Y(-3.6)], { size: 14, bold: true, c: 'pink', o: pr });
    },
  },
};
