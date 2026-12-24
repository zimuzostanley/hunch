// Lessons on ideas that chapters 10 and 11 of the book lean on: when a test may be trusted, tests on ranks, ratios of two
// sums, ratios on a log scale, and the reasons behind Bonferroni, Holm, Benjamini-Hochberg and planned looks.
import { PIX, range, mean, total, sdOf, fix, to, ruler, normals, bell, mix, clamp, Phi, invPhi, seeded } from './kit.js';
import { tag, word, sheet, turn, frame, pct } from './draw.js';

const L = { align: 'left' }, R = { align: 'right' }, S13 = { size: 13 }, memo = (f) => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
// ---------- 10.13  Exact chances of a count, beside the smooth bell that chi-squared assumes
const binom = memo((n, p) => { const out = []; let q = (1 - p) ** n; for (let k = 0; k <= n && k <= 60; k++) { out.push(q); q *= ((n - k) / (k + 1)) * (p / (1 - p)); } return out; });
// ---------- 10.14  Three groups with one true mean, tested many times by both kinds of ANOVA
const f2 = (f, d) => (1 + (2 * f) / d) ** (-d / 2), /** F and its lower degrees of freedom from the sizes n, means a and sums of squares q of three groups: the plain way, and Welch's. */
  plainOf = (n, a, q) => { const N = n[0] + n[1] + n[2], m = (n[0] * a[0] + n[1] * a[1] + n[2] * a[2]) / N, B = (n[0] * (a[0] - m) ** 2 + n[1] * (a[1] - m) ** 2 + n[2] * (a[2] - m) ** 2) / 2; return [B / ((q[0] + q[1] + q[2]) / (N - 3)), N - 3]; }, plainF = (gs) => plainOf(gs.map((g) => g.length), gs.map(mean), gs.map((g) => total(g.map((x) => (x - mean(g)) ** 2))));
const welchOf = (n, a, q) => { const w = n.map((k, i) => (k * (k - 1)) / q[i]), T = w[0] + w[1] + w[2], m = (w[0] * a[0] + w[1] * a[1] + w[2] * a[2]) / T; let A = 0, l = 0; for (let i = 0; i < 3; i++) { A += (w[i] * (a[i] - m) ** 2) / 2; l += (1 - w[i] / T) ** 2 / (n[i] - 1); } return [A / (1 + l / 4), 8 / (3 * l)]; };
/** 700 draws for up to 100 values. Only sums are kept, so a new setting is worked out within a frame. */
const DRAWN = memo(() => Float64Array.from(normals(1014, 70000))), alarms = memo((s10, n) => { const z = DRAWN(), k = [20, 20, n], out = [0, 0], a = [0, 0, 0], q = [0, 0, 0]; let c = 0; for (let i = 0; i < 700; i++) { for (let j = 0; j < 3; j++) { const f = j === 2 ? s10 / 10 : 1; let s = 0, t = 0; for (let e = c + k[j]; c < e; c++) { const x = f * z[c]; s += x; t += x * x; } a[j] = s / k[j]; q[j] = t - s * s / k[j]; } [plainOf, welchOf].forEach((F, j) => { const [f, d] = F(k, a, q); if (f2(f, d) < 0.05) out[j]++; }); } return out.map((x) => x / 700); }), SPREAD = (() => { const z = normals(33, 46), c = z.slice(40), m = mean(c); return [z.slice(0, 20), z.slice(20, 40), c.map((x) => 4 * (x - m) + 3)]; })();
// ---------- 10.15  Three groups of four, as values and as ranks
const KW = [[12, 14, 15, 19], [16, 21, 24, 30], [22, 27, 35]], ranks = (gs) => { const all = gs.flat().sort((a, b) => a - b); return gs.map((g) => g.map((x) => mean(all.map((y, i) => (y === x ? i + 1 : 0)).filter(Boolean)))); }, kruskal = (rs) => (12 / 156) * total(rs.map((r) => 4 * (mean(r) - 6.5) ** 2)), COL = ['blue', 'yellow', 'pink'];
// ---------- 10.16  Two shapes with one median
const LN2 = Math.log(2), shapeQ = (u, k) => (1 - k) * invPhi(u) + k * 1.5 * (-Math.log(1 - u) - LN2), // The two parts of shapeQ at 119 places, and just below and above each, for the outline.
  PLACES = range(1, 119).map((i) => [i / 120, Math.min(0.998, i / 120 + 0.002), Math.max(0.001, i / 120 - 0.002)].map((u) => [invPhi(u), -Math.log(1 - u) - LN2])), wins = memo((k100, s10) => { const n = 80, k = k100 / 100, a = range(1, n).map((i) => shapeQ((i - 0.5) / n, k) + s10 / 10), b = range(1, n).map((i) => -shapeQ((i - 0.5) / n, k)); let c = 0; a.forEach((x) => b.forEach((y) => { c += x > y ? 1 : x === y ? 0.5 : 0; })); return c / (n * n); });
// ---------- 10.17  Users with sessions and clicks
const USERS = (() => { const z = normals(1017, 78); return range(0, 25).map((i) => { const x = Math.max(1, Math.round(Math.exp(1.15 + 0.75 * z[3 * i]))); return [Math.min(x, 15), z[3 * i + 1]]; }); })(), clicks = (k) => USERS.map(([x, e]) => [x, Math.max(0, 0.5 * x + k * e)]), ratioOf = (us) => total(us.map((u) => u[1])) / total(us.map((u) => u[0]));
// ---------- 11.12  Twenty tests: some dull, some real
const TESTS = memo((real) => { const r = seeded(1112), u = range(1, 20).map(() => r()); return u.map((x, i) => (i < real ? [2 * (1 - Phi(Math.abs(invPhi(0.02 + 0.96 * x) + 3.1))), 1] : [x, 0])).sort((a, b) => a[0] - b[0]); });
// ---------- 11.13  Tests looked at five times
const LOOKS = { 0: [1.96, 1.96, 1.96, 1.96, 1.96], 1: [2.41, 2.41, 2.41, 2.41, 2.41], 2: [4.56, 3.23, 2.63, 2.28, 2.04] }, RUNS = (() => { const z = normals(38, 20000); return range(0, 3999).map((i) => { let s = 0; return range(1, 5).map((k) => { s += z[5 * i + k - 1]; return s / Math.sqrt(k); }); }); })(), spent = memo((rule, d10) => { const c = [0, 0, 0, 0, 0]; RUNS.forEach((p) => { const k = p.findIndex((z, i) => Math.abs(z + (d10 / 10) * Math.sqrt((i + 1) / 5)) > LOOKS[rule][i]); if (k >= 0) c[k]++; }); return c.map((x) => x / RUNS.length); });

export default {
  10.13: {
    title: 'When a box expects too few',
    beats: [
      { say: 'A side effect usually strikes 2% of patients. Among 50 you expect 1. Now 4 have it. Chi-squared gives $\\frac{3^2}{1} + \\frac{3^2}{49} = 9.18$, and from its curve $p = 0.002$.' },
      { say: 'Check it by counting. These bars are the exact chances of 0, 1, 2 cases and so on. Four or more: 1.8%. That is seven times the $p$ from the curve.' },
      { say: 'Why so wrong? Chi-squared takes for granted that a count wobbles in a smooth bell, evenly up and down. With 1 expected, it can fall by 1 at most, yet rise by 4.' },
      { say: 'Now raise the number of patients. With 10 expected, bars and bell nearly agree. The usual rule: at least about 5 expected in every box.', move: 3 },
      { say: 'What if a box expects fewer? Merge it with a neighbour, if the two make sense as one. Or use an exact test, which adds up the bars themselves.' },
      { say: 'It is the expected number that matters, not the one you saw. And always feed in counts. With percentages the test believes that you asked 100 people.' },
      { say: 'Set the number of patients and the usual rate. From where on does the bell sit well on the bars?' },
    ],
    controls: [{ id: 'n', label: 'patients', min: 20, max: 600, step: 10, value: 200 }, { id: 'p', label: 'usual rate', min: 0.01, max: 0.06, step: 0.005, value: 0.02, format: (x) => pct(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), n = e > 0 ? Math.round(mix(500, v.n, e)) : Math.round(50 * 10 ** at(3)), p = mix(0.02, v.p, e), E = n * p, B = binom(n, p), s = Math.sqrt(E * (1 - p)), hi = Math.max(8, Math.ceil(E + 4.5 * s)), X = to(-1.2, hi, 30, 384), top = Math.max(...B, 1 / (s * 2.507)), Y = to(0, top * 1.1, 200, 40), w = 0.8 * (X(1) - X(0)), far = at(1) * (1 - at(3));
      B.forEach((q, k) => { if (k <= hi) { const y = Y(q * clamp(at(1) * 1.4)); g.rect(X(k) - w / 2, y, w, 200 - y, { c: far > 0.5 && k >= 4 ? 'red' : 'blue', w: 0, fill: 0.75 }); } }); g.line([[30, 200], [384, 200]], { c: 'soft', w: 1.5 }); const step = hi > 40 ? 10 : hi > 18 ? 5 : hi > 9 ? 2 : 1; range(0, Math.floor(hi / step)).forEach((i) => tag(g, String(i * step), X(i * step), 214)); tag(g, 'cases', 384, 232, R);
      const o = Math.max(at(2), e); g.line(range(0, 120).map((i) => -1.2 + ((hi + 1.2) * i) / 120).map((x) => [X(x), Y(bell(x, E, s))]), { c: 'yellow', w: 2.5, o }); g.line([[X(E), 30], [X(E), 206]], { c: 'green', w: 2, dash: true, o: at(0) }); word(g, `expected ${fix(E, E % 1 > 0.05 ? 1 : 0)}`, X(E) + 8, 24, 'green', at(0), L); if (at(3) === 0) { g.dot([X(4), 190], { c: 'red', r: 6, o: at(0) }); word(g, 'seen 4', X(4), 24, 'red', at(0)); }
      word(g, 'χ² = 9.18, p = 0.002', 384, 62, 'yellow', at(0) * (1 - at(3)), R); word(g, 'counted: 1.8%', 384, 84, 'red', far, R); word(g, 'the bell would', 384, 120, 'yellow', at(2) * (1 - at(3)), { ...R, ...S13 }); word(g, 'go below 0', 384, 138, 'yellow', at(2) * (1 - at(3)), { ...R, ...S13 }); word(g, E >= 5 ? '5 or more: fine' : 'under 5: not to be trusted', 200, 262, E >= 5 ? 'green' : 'red', at(3), {}); word(g, 'merge boxes, or count exactly', 200, 284, 'pink', at(4) * (1 - at(5))); word(g, 'counts, never percentages', 200, 284, 'pink', at(5) * (1 - e));
    },
  },
  10.14: {
    title: 'When one group is far noisier: Welch’s ANOVA',
    beats: [
      { say: 'Three servers with the same true mean, the dashed line. But C is far noisier, and has just 6 measurements. By luck its average lies high.' },
      { say: 'Plain ANOVA has a single yardstick for luck: the spread pooled from all groups. It assumes that every group has the same. Here most of it comes from A and B.' },
      { say: 'For C this yardstick is much too short. Its mean strays far by plain luck, and ANOVA takes that for a real difference.' },
      { say: 'Welch’s ANOVA gives each group its own: $\\frac{s}{\\sqrt n}$. And when it works out the common mean, a group counts by $\\frac{n}{s^2}$, so a shaky one has little say.' },
      { say: 'Test 700 times without any true difference. 5% false alarms are allowed. See how many each test raises.' },
      { say: 'A test on ranks, such as Kruskal-Wallis, is no way out: unequal spreads can mislead it too. When spreads differ, take Welch.' },
      { say: 'Set how noisy C is and how many values it has. When does plain ANOVA cry wolf, and when is it too quiet?' },
    ],
    controls: [{ id: 's', label: 'spread of C (A and B: 1)', min: 1, max: 5, step: 1, value: 4 }, { id: 'n', label: 'values in C', min: 4, max: 60, step: 4, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), Y = to(-7, 11, 206, 24), late = at(4), o = 1 - 0.65 * late, pool = Math.sqrt(total(SPREAD.map((x) => total(x.map((y) => (y - mean(x)) ** 2)))) / 43); if (late < 1) { g.line([[24, Y(0)], [384, Y(0)]], { c: 'soft', w: 1.5, dash: true, o: 1 - late }); SPREAD.forEach((xs, j) => { const x = 74 + 122 * j, m = mean(xs), q = 1 - late; xs.forEach((y, i) => g.dot([x - 26 + 6 * (i % 9), Y(y)], { c: COL[j], r: 3.5, o: q * turn(at(0), i, xs.length) })); word(g, 'ABC'[j], x, 226, COL[j], q); tag(g, `${xs.length} values`, x, 244, { o: q }); g.line([[x - 32, Y(m)], [x + 32, Y(m)]], { c: 'ink', w: 3, o: q * at(0) }); const se = mix(pool / Math.sqrt(xs.length), sdOf(xs) / Math.sqrt(xs.length), at(3)); g.line([[x + 40, Y(m - 1.96 * se * at(1))], [x + 40, Y(m + 1.96 * se * at(1))]], { c: at(3) > 0.5 ? 'green' : j === 2 && at(2) > 0.5 ? 'red' : 'ink', w: 5, o: q * at(1) }); }); word(g, at(3) > 0.5 ? 'each its own yardstick' : 'one yardstick for all', 384, 276, at(3) > 0.5 ? 'green' : 'ink', at(1) * (1 - late), R); word(g, 'too short for C', 24, 276, 'red', at(2) * (1 - at(3)), L); }
      if (late > 0.02) { const [a, b] = alarms(e > 0.5 ? v.s * 10 : 40, e > 0.5 ? v.n : 6), X = to(0, 0.5, 120, 370); [['plain ANOVA', a, Math.abs(a - 0.05) > 0.025 ? 'red' : 'green'], ['Welch', b, Math.abs(b - 0.05) > 0.025 ? 'red' : 'green'], ].forEach(([t, r, c], i) => { word(g, t, 110, 90 + 50 * i, 'ink', late, { ...R, ...S13 }); g.rect(120, 76 + 50 * i, Math.max(1, X(Math.min(0.5, r) * late) - 120), 28, { c, w: 0, fill: 0.8, o: late }); word(g, pct(r, 1), X(clamp(r, 0.05, 0.42)) + 10, 90 + 50 * i, c, late, L); }); g.line([[X(0.05), 60], [X(0.05), 172]], { c: 'ink', w: 2, dash: true, o: late }); tag(g, 'allowed: 5%', X(0.05), 188, { c: 'ink', o: late }); tag(g, 'false alarms in 700 tests of nothing', 200, 40, { o: late }); word(g, 'ranks do not cure it', 200, 240, 'pink', at(5) * (1 - e)); word(g, `C: ${v.n} values, spread ${v.s}`, 200, 240, 'pink', e); }
    },
  },
  10.15: {
    title: 'Three groups by rank: Kruskal-Wallis',
    beats: [
      { say: 'Waiting times on three servers, four each. One request on C hung for 410 seconds. This one value drags C’s mean along and swells the spread, and ANOVA finds nothing.' },
      { say: 'So forget the sizes and keep the order. Number all twelve from 1 to 12. The 410 is simply the largest: rank 12.', move: 3 },
      { say: 'If the three were alike, high and low ranks would be mixed evenly. Each group’s average rank would lie near the middle, $\\frac{N+1}{2} = 6.5$.' },
      { say: 'Here the averages are 2.75, 7 and 9.75. $H$ is ANOVA done on ranks: square each distance from 6.5, multiply by the group’s size, and add up.' },
      { say: 'Then divide by the spread that ranks 1 to $N$ always have, $\\frac{N(N+1)}{12} = 13$. So $H = \\frac{4(14.06 + 0.25 + 10.56)}{13} = 7.65$.' },
      { say: 'With $k$ groups that are alike, $H$ follows the chi-squared curve with $k - 1$ degrees of freedom. For 3 groups luck passes 5.99 in 5% of cases. So 7.65 is evidence.' },
      { say: 'It tells you that some server tends to be slower than another. Not which one, and not by how many seconds.' },
      { say: 'Move the odd value and all of C. Which move does $H$ notice?' },
    ],
    controls: [{ id: 'x', label: 'the odd value', min: 36, max: 420, step: 8, value: 220 }, { id: 'd', label: 'shift the rest of C', min: -20, max: 10, step: 1, value: 0 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), odd = mix(410, v.x, e), d = e > 0.5 ? v.d + 0.001 * Math.sign(v.d) : 0, gs = [KW[0], KW[1], [...KW[2].map((x) => x + d), odd]], rs = ranks(gs), H = kruskal(rs), t = at(1), V = to(0, 420, 70, 384), K = to(0.5, 12.5, 70, 384); gs.forEach((xs, j) => { const y = 46 + 46 * j; word(g, 'ABC'[j], 30, y, COL[j], 1); g.line([[70, y + 14], [384, y + 14]], { c: 'faint', w: 1 }); xs.forEach((x, i) => { const q = turn(at(0), 4 * j + i, 12), px = mix(V(x), K(rs[j][i]), t); g.dot([px, y], { c: COL[j], r: t > 0.6 ? 10 : 6, ring: t > 0.6, o: q }); if (t > 0.6) g.text(fix(rs[j][i], rs[j][i] % 1 ? 1 : 0), [px, y], { size: 12, bold: true, c: 'ink', o: t }); if (i === 3 && t < 0.5 && at(0) > 0.6) word(g, fix(x, 0), px, y - 18, COL[j], 1 - t); }); g.line([[K(mean(rs[j])), y - 16], [K(mean(rs[j])), y + 16]], { c: 'ink', w: 3, o: at(3) }); });
      [0, 100, 200, 300, 400].forEach((x) => tag(g, String(x), V(x), 174, { o: 1 - t })); tag(g, 'seconds', 384, 190, { ...R, o: 1 - t }); tag(g, 'rank', 384, 174, { ...R, o: t }); g.line([[K(6.5), 24], [K(6.5), 162]], { c: 'green', w: 2, dash: true, o: at(2) }); word(g, 'middle 6.5', K(6.5), 174, 'green', at(2), S13); rs.forEach((r, j) => { word(g, `${'ABC'[j]}: ${fix(mean(r))}`, 60 + 100 * j, 204, COL[j], at(3)); }); tag(g, 'average rank', 384, 204, { ...R, o: at(3) }); const f = plainF(gs), pf = f2(...f); word(g, `ANOVA p = ${fix(pf)}`, 30, 284, 'soft', Math.max(at(0) * (1 - at(3)), e), L); word(g, `H = ${fix(H)}`, 30, 244, 'yellow', at(4), { ...L, size: 16 });
      const C = to(0, 12, 160, 384); g.line([[160, 252], [384, 252]], { c: 'soft', w: 1.5, o: at(5) }); g.line(range(0, 60).map((i) => i / 5).map((h) => [C(h), 252 - 34 * Math.exp(-h / 2)]), { c: 'blue', w: 2, o: at(5) }); g.line([[C(5.99), 216], [C(5.99), 256]], { c: 'red', w: 2, o: at(5) }); tag(g, '5.99', C(5.99), 266, { c: 'red', o: at(5) }); g.dot([C(Math.min(12, H)), 252], { c: 'yellow', r: 6, o: at(5) }); word(g, `ranks p = ${fix(Math.exp(-H / 2), 3)}`, 384, 284, H > 5.99 ? 'green' : 'red', at(5) * (1 - at(6)) + e, R); word(g, 'some difference: not which, not how much', 200, 284, 'pink', at(6) * (1 - e), S13);
    },
  },
  10.16: {
    title: 'Mann-Whitney is not a test of medians',
    beats: [
      { say: 'Two routes to work, with the same median. A sometimes takes far longer. B is sometimes far quicker. So their shapes mirror each other.' },
      { say: 'Draw one day from each and see which took longer. Then draw again, and again.', move: 3 },
      { say: 'A wins about 60% of all pairs, although the medians are equal. This is just what Mann-Whitney measures: the share of pairs in which A is larger, $\\frac{U}{n_A n_B}$.' },
      { say: 'So with enough days the test reports a difference, and it is right. The routes do differ. But whoever then writes “the medians differ” is wrong.' },
      { say: 'When may you speak of medians? If the two shapes are alike and one is only shifted. Then half the pairs go to A only if the medians agree.' },
      { say: 'If not, say what was found: “a day on A tends to take longer than a day on B, in 60% of pairs”.' },
      { say: 'Set the skew and the shift. Can you make the medians differ and yet have a tie at 50%?' },
    ],
    controls: [{ id: 'k', label: 'skew', min: 0, max: 1, step: 0.05, value: 0.6 }, { id: 's', label: 'shift of A', min: -1.5, max: 1.5, step: 0.1, value: -0.3 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), k = mix(1 - at(4) * (1 - at(5)), v.k, e), s = mix(at(4) * (1 - at(5)) * 0.8, v.s, e), X = to(-6, 6, 24, 384), draw = (sign, sh, c, y0) => { const pts = PLACES.map((p) => { const [q, hi, lo] = p.map(([a, b]) => (1 - k) * a + k * 1.5 * b); return [X(sign * q + sh), y0 - (78 * 0.004) / (hi - lo)]; }); g.poly([[pts[0][0], y0], ...pts, [pts.at(-1)[0], y0]], { c, w: 2.5, fill: 0.3, o: at(0) }); g.line([[24, y0], [384, y0]], { c: 'soft', w: 1.5 }); g.line([[X(sh), y0 - 66], [X(sh), y0 + 6]], { c: 'ink', w: 2, dash: true }); };
      draw(1, s, 'yellow', 98); draw(-1, 0, 'blue', 196); word(g, 'A', 30, 80, 'yellow', 1, { size: 17 }); word(g, 'B', 30, 178, 'blue', 1, { size: 17 }); word(g, Math.abs(s) < 0.05 ? 'same median' : `medians ${fix(Math.abs(s), 1)} apart`, 384, 24, 'ink', at(0), R); tag(g, 'longer', 384, 212, R); const r = seeded(61), T = range(1, 14).map(() => [0.02 + 0.96 * r(), 0.02 + 0.96 * r()]), i = Math.min(13, Math.floor(at(1) * 14)), W = wins(Math.round(k * 100), Math.round(s * 10));
      if (at(1) > 0 && at(2) === 0) { const [a, b] = T[i], xa = shapeQ(a, k) + s, xb = -shapeQ(b, k); g.dot([X(xa), 98], { c: 'ink', r: 6 }); g.dot([X(xb), 196], { c: 'ink', r: 6 }); g.line([[X(xa), 98], [X(xb), 196]], { c: xa > xb ? 'yellow' : 'blue', w: 2 }); word(g, xa > xb ? 'A longer' : 'B longer', 384, 120, xa > xb ? 'yellow' : 'blue', 1, R); T.slice(0, i + 1).forEach(([p, q], j) => g.rect(110 + 14 * j, 236, 11, 18, { c: shapeQ(p, k) + s > -shapeQ(q, k) ? 'yellow' : 'blue', w: 0, fill: 0.9 })); }
      const o = at(2), w = 50 + 300 * W; g.rect(50, 234, 300 * W * o, 22, { c: 'yellow', w: 0, fill: 0.85, o }); g.rect(w, 234, 300 * (1 - W) * o, 22, { c: 'blue', w: 0, fill: 0.85, o }); g.line([[200, 228], [200, 262]], { c: 'ink', w: 2, o }); word(g, `A longer in ${pct(W)} of pairs`, 200, 280, 'yellow', o); word(g, 'the test: “they differ”', 384, 120, 'green', at(3) * (1 - at(4)), { ...R, ...S13 }); word(g, 'not: “medians differ”', 384, 138, 'red', at(3) * (1 - at(4)), { ...R, ...S13 }); word(g, 'same shape, shifted', 384, 120, 'green', at(4) * (1 - at(5)), { ...R, ...S13 });
    },
  },
  10.17: {
    title: 'Clicks per session: when the metric is a ratio',
    beats: [
      { say: 'Each dot is a user: sessions across, clicks up. The metric is all clicks divided by all sessions, $R = \\frac{\\sum Y}{\\sum X}$. That is the slope of the line.' },
      { say: 'Users were assigned to A or B, not sessions. A user’s sessions resemble each other. So the independent pieces are the 26 users, not the many sessions.' },
      { say: 'But $R$ is not an average over users, so $\\frac{s}{\\sqrt n}$ doesn’t fit. Ask instead: what does one user do to $R$? One on the line does nothing. One above pulls it up.' },
      { say: 'So all that counts is the gap to the line: $Y - RX$, the clicks beyond what that many sessions should give. Every user now has one number, and these are independent.' },
      { say: 'The wobble of $R$ is the wobble of the mean gap, divided by the mean number of sessions: $\\text{SE} = \\frac{\\text{SD of the gaps}}{\\bar X \\sqrt n}$. This is the delta method.' },
      { say: '“Delta” since it uses small changes. $R$ depends on $\\bar X$ and $\\bar Y$ through a curved surface. Close to the truth we replace that by a flat one, and flat things are easy to add up.' },
      { say: 'Say 1,000 users, 4 sessions each on average, and gaps with an SD of 1.8. Then $\\text{SE} = \\frac{1.8}{4 \\times 31.6} = 0.014$.' },
      { say: 'Set how closely clicks follow sessions. Clicks may vary a lot, and yet $R$ is steady. When?' },
    ],
    controls: [{ id: 'k', label: 'scatter about the line', min: 0, max: 2.5, step: 0.1, value: 0.4 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), us = clicks(mix(1.4, v.k, e)), rr = ratioOf(us), X = to(0, 16, 40, 300), Y = to(0, 11, 236, 24), gaps = us.map(([x, y]) => y - rr * x), sg = sdOf(gaps), mx = mean(us.map((u) => u[0])), far = us.map((u, i) => [Math.abs(gaps[i]), i]).sort((a, b) => b[0] - a[0])[0][1]; frame(g, 40, 300, 236, 20, 'sessions', 'clicks'); [5, 10, 15].forEach((x) => tag(g, String(x), X(x), 250, { o: x === 15 ? 0 : 1 })); g.line([[X(0), Y(0)], [X(16), Y(16 * rr)]], { c: 'green', w: 2.5, o: 1, upto: at(0) }); const q = at(3);
      us.forEach(([x, y], i) => { g.line([[X(x), Y(y)], [X(x), Y(rr * x)]], { c: gaps[i] > 0 ? 'yellow' : 'pink', w: 2, o: q }); g.dot([X(x), Y(y)], { c: at(2) > 0 && q === 0 && i === far ? 'red' : 'blue', r: at(1) > 0 && at(2) === 0 ? 4 + 3 * Math.sin(Math.PI * clamp(at(1) * 3 - (2 * i) / 26)) : 4.5, o: turn(at(0), i, 26) }); }); const pull = at(2) * (1 - q), [fx, fy] = us[far]; g.line([[X(0), Y(0)], [X(16), Y(16 * (rr + (0.1 * Math.sign(gaps[far])) * Math.sin(Math.PI * at(2))))]], { c: 'red', w: 2, dash: true, o: pull }); g.arrow([X(fx) + 26, Y(rr * fx)], [X(fx) + 26, Y(fy)], { c: 'red', w: 2.5, o: pull });
      word(g, `R = ${fix(rr)}`, 394, 30, 'green', at(0), R); word(g, `${us.length} users`, 394, 54, 'blue', at(1), R); word(g, 'SD of', 394, 92, 'yellow', q, { ...R, ...S13 }); word(g, `gaps ${fix(sg)}`, 394, 110, 'yellow', q, { ...R, ...S13 }); word(g, 'mean X', 394, 140, 'ink', at(4), { ...R, ...S13 }); word(g, fix(mx), 394, 158, 'ink', at(4), { ...R, ...S13 }); word(g, `SE ${fix(sg / mx / Math.sqrt(us.length), 3)}`, 394, 190, 'pink', at(4), R); word(g, 'small changes: a curve is nearly straight', 200, 280, 'pink', at(5) * (1 - at(6)), S13); word(g, '1.8 ÷ (4 × √1000) = 0.014', 200, 280, 'pink', at(6) * (1 - e)); word(g, `SD of clicks ${fix(sdOf(us.map((u) => u[1])))}, SD of gaps ${fix(sg)}`, 200, 280, 'ink', e, S13);
    },
  },
  10.18: {
    title: 'Which test looks at what',
    beats: [
      { say: 'Two questions pick the test. First: what was measured? Numbers, only an order, or yes and no?' },
      { say: 'Second: how were they collected? Two separate groups, the same people twice, or three groups and more?' },
      { say: 'For numbers the test compares means. Two groups: Welch’s $t$. The same people twice: the $t$-test on the differences. Three groups: ANOVA.' },
      { say: 'If only the order can be trusted, since a few values are wild, each has a cousin on ranks: Mann-Whitney, signed-rank, Kruskal-Wallis.' },
      { say: 'For yes and no we compare shares: two proportions, or chi-squared for larger tables. With pairs, count how many changed each way: the sign test.' },
      { say: 'Going down, each row uses less of what you know. The $t$-test sees values, ranks see order, signs only the side. Less information means less power, but wild values do less harm.' },
      { say: 'So take the most informative test whose conditions you believe. Move through the table. What does each square compare?' },
    ],
    controls: [{ id: 'm', label: 'measured', min: 0, max: 2, step: 1, value: 1, format: (x) => ['numbers', 'order', 'yes or no'][x] }, { id: 'd', label: 'collected', min: 0, max: 2, step: 1, value: 1, format: (x) => ['two groups', 'same twice', 'three or more'][x] }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0.5, N = [['Welch’s t', 'paired t', 'ANOVA'], ['Mann-Whitney', 'signed-rank', 'Kruskal-Wallis'], ['two shares', 'sign test', 'chi-squared']], H = [['two means', 'the mean difference', 'spread of the means'], ['who wins the pairs', 'ranks of up and down', 'the average ranks'], ['two shares', 'how many up or down', 'counts and expected']], X = (j) => 84 + 104 * j, Yy = (i) => 58 + 58 * i; ['two groups', 'same twice', 'three or more'].forEach((t, j) => word(g, t, X(j) + 50, 36, 'ink', turn(at(1), j, 3), S13)); ['numbers', 'order', 'yes / no'].forEach((t, i) => word(g, t, 76, Yy(i) + 26, 'ink', turn(at(0), i, 3), { ...R, ...S13 }));
      const step = [2, 3, 4]; N.forEach((r, i) => r.forEach((t, j) => { const o = turn(at(step[i]), j, 3), ez = e ? at(6) : 1, on = e ? v.m === i && v.d === j : at(step[i]) > 0 && at(step[i]) < 1; g.rect(X(j), Yy(i), 100, 52, { c: on ? 'yellow' : COL[0], w: on ? 3 : 1.5, fill: on ? 0.3 * ez : 0.1, o: 0.25 + 0.75 * o }); word(g, t, X(j) + 50, Yy(i) + 26, on ? 'yellow' : 'ink', o, { size: 12 }); })); g.arrow([14, 60], [14, 60 + 160 * at(5)], { c: 'red', w: 3, o: at(5) * (e ? 0 : 1) }); word(g, 'down: less information, less harm from wild values', 200, 252, 'red', at(5) * (e ? 0 : 1), S13); if (e) word(g, `it compares: ${H[v.m][v.d]}`, 200, 256, 'yellow', at(6));
    },
  },
  11.9: {
    title: 'Why ratios get their interval on a log scale',
    beats: [
      { say: 'Risk ratios on an ordinary scale. Doubling a risk and halving it are equally strong. But 2 lies a whole step from 1, and one half only half a step.' },
      { say: 'Take logs and both lie equally far out: $\\ln 2 = 0.69$ and $\\ln\\frac12 = -0.69$. No effect, a ratio of 1, becomes 0.' },
      { say: 'Repeat a small trial many times. Its ratios pile up with a long tail to the right. On the log scale the pile is an even bell. So $\\pm 1.96$ SE belongs there.' },
      { say: 'The SE of the log is $\\sqrt{\\frac1a - \\frac1n + \\frac1b - \\frac1m}$. Here $a$ and $b$ are the cases among $n$ and $m$ people. The smaller number of cases rules it, however many people there are.' },
      { say: 'Say 240 of 5,000 bought with the new page, 200 of 5,000 with the old. The ratio is 1.2, its log 0.182, and SE 0.094. So the log runs from $-0.001$ to 0.366.' },
      { say: 'Go back with $e^x$: from 0.999 to 1.44. The interval is lopsided about 1.2, as it should be, and it can never go below 0. For odds ratios you do the same.' },
      { say: 'Set the buyers on the two pages, out of 5,000 each. When does the interval clear 1?' },
    ],
    controls: [{ id: 'a', label: 'buyers, new page', min: 10, max: 400, step: 10, value: 260 }, { id: 'b', label: 'buyers, old page', min: 10, max: 400, step: 10, value: 200 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), late = at(3) > 0 ? 1 : 0, a = mix(240, v.a, e), b = mix(200, v.b, e), lr = Math.log(a / b), se = Math.sqrt(1 / a + 1 / b - 2 / 5000), X = to(0, 4, 30, 384), G = to(-1.6, 1.6, 30, 384), y1 = 110, y2 = 230, [lo, hi] = [lr - 1.96 * se, lr + 1.96 * se], cl = (x) => clamp(x, -1.6, 1.6), cx = (x) => X(Math.min(4, Math.exp(x))); ruler(g, X, y1, [0, 1, 2, 3, 4]); tag(g, 'ratio', 384, y1 - 12, { ...R, o: late || at(2) === 0 ? 1 : 0 }); g.line([[X(1), 30], [X(1), y1 + 4]], { c: 'soft', w: 1.5, dash: true });
      const o = at(1); ruler(g, G, y2, [-1, 0, 1], { o }); g.line([[30, y2], [384, y2]], { c: 'soft', w: 1.5, o }); tag(g, 'log of the ratio', 384, y2 + 30, { ...R, o }); g.line([[G(0), y2 - 78], [G(0), y2 + 4]], { c: 'soft', w: 1.5, dash: true, o }); if (!late) { [[0.5, 'half'], [2, 'double']].forEach(([r, t]) => { const q = at(0); g.line([[X(1), y1 - 22], [mix(X(1), X(r), q), y1 - 22]], { c: 'yellow', w: 4, o: 1 - at(2) }); g.dot([X(r), y1], { c: 'yellow', r: 6, o: q }); word(g, t, X(r), y1 - 40, 'yellow', q * (1 - at(2)), S13); g.dot([mix(X(r), G(Math.log(r)), o), mix(y1, y2, o)], { c: 'yellow', r: 6, o: o > 0 ? 1 : 0 }); g.line([[G(0), y2 - 20], [mix(G(0), G(Math.log(r)), o), y2 - 20]], { c: 'yellow', w: 4, o: o * (1 - at(2)) }); }); const p = at(2), s = 0.42; g.line(range(1, 100).map((i) => i / 25).map((x) => [X(x), y1 - (74 * p * bell(Math.log(x), 0, s) * s * 2.507 * 0.92) / x ** 1 / Math.exp((s * s) / 2)]), { c: 'blue', w: 2.5, o: p }); g.line(range(0, 100).map((i) => -1.6 + (3.2 * i) / 100).map((x) => [G(x), y2 - 70 * p * bell(x, 0, s) * s * 2.507]), { c: 'green', w: 2.5, o: p }); return; }
      const q = Math.max(at(4), e), back = Math.max(at(5), e), c = lo > 0 || hi < 0 ? 'green' : 'red', bump = 1 + 4 * (1 - at(3)); word(g, `${fix(a, 0)} and ${fix(b, 0)} of 5,000`, 30, 16, 'ink', 1, L); word(g, `SE of the log ${fix(se, 3)}`, 384, 16, 'pink', at(3), R); g.line(range(0, 100).map((i) => -1.6 + (3.2 * i) / 100).map((x) => [G(x), y2 - 62 * Math.exp(-0.5 * ((x - lr) / (se * bump)) ** 2)]), { c: 'pink', w: 2.5 }); g.line([[G(cl(mix(lr, lo, q))), y2], [G(cl(mix(lr, hi, q))), y2]], { c, w: 7, o: q }); g.dot([G(cl(lr)), y2], { c: 'ink', r: 5, o: q }); word(g, `log: ${fix(lo, 3)} to ${fix(hi, 3)}`, 30, 264, c, q, L); [lo, lr, hi].forEach((x) => g.line([[G(cl(x)), y2 - 6], [cx(x), y1 + 22]], { c: 'yellow', w: 1.5, dash: true, o: back, upto: back })); g.line([[cx(lo), y1], [cx(hi), y1]], { c, w: 7, o: back }); g.dot([cx(lr), y1], { c: 'ink', r: 5, o: back }); word(g, `ratio ${fix(Math.exp(lr))}: ${fix(Math.exp(lo), Math.abs(Math.exp(lo) - 1) < 0.005 ? 3 : 2)} to ${fix(Math.exp(hi))}`, 384, 60, c, back, R);
    },
  },
  '11.10': {
    title: 'Starting from the sick: only odds survive',
    beats: [
      { say: 'Of 10,000 smokers 200 fall ill, of 10,000 others 100. The risks are 2% and 1%, a ratio of 2. To see this you must follow 20,000 people for years.' },
      { say: 'Cheaper: start at the end. Take all 300 sick people, and 300 healthy ones to compare with. This is a case-control study.', move: 3 },
      { say: 'But now half of the study is sick, because you chose it so. Among its smokers $\\frac{200}{349} = 57\\%$ are sick, among the others 40%. That gives a ratio of 1.44, not 2.' },
      { say: 'What went wrong? Of the healthy you kept only 3 in 200. That shrinks both healthy boxes by the same factor, and leaves the sick ones alone.' },
      { say: 'Odds are sick divided by healthy: $\\frac{200}{149}$ for smokers, $\\frac{100}{151}$ for the others. In the ratio of the two, that factor cancels: about 2.0, close to the truth.' },
      { say: 'So a case-control study reports an odds ratio. For a rare illness it nearly equals the risk ratio, because then healthy and all are almost the same number.' },
      { say: 'Set how many healthy people you take per sick one, and how common the illness is. Which ratio stays?' },
    ],
    controls: [{ id: 'h', label: 'healthy per sick person', min: 1, max: 20, step: 1, value: 4 }, { id: 'p', label: 'risk of the others', min: 0.01, max: 0.3, step: 0.01, value: 0.01, format: (x) => pct(x) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6), p = mix(0.01, v.p, e), S = [20000 * p, 10000 * p], Hh = [10000 - S[0], 10000 - S[1]], all = S[0] + S[1], per = e > 0.5 ? v.h : 1, f = Math.min(1, (per * all) / (Hh[0] + Hh[1])), k = mix(1, f, at(1)), hs = Hh.map((x) => x * k), risk = S.map((s, i) => s / (s + hs[i])), odds = S.map((s, i) => s / hs[i]), lo = at(1), big = Math.max(...S, ...hs), unit = 118 / mix(9900, big, lo); ['smokers', 'others'].forEach((t, i) => { const x = 40 + 124 * i, h1 = S[i] * unit, h2 = hs[i] * unit; g.rect(x, 170 - h1, 46, h1, { c: 'red', w: 0, fill: 0.9, o: at(0) }); g.rect(x + 52, 170 - h2, 46, h2, { c: 'blue', w: 0, fill: 0.7, o: at(0) }); word(g, fix(S[i], 0), x + 23, 158 - h1, 'red', at(0), S13); word(g, fix(hs[i], 0), x + 75, 158 - h2, 'blue', at(0), S13); word(g, t, x + 49, 202, 'ink', 1); tag(g, 'sick', x + 23, 184, { c: 'red' }); tag(g, 'healthy', x + 75, 184, { c: 'blue' }); });
      g.line([[30, 170], [272, 170]], { c: 'soft', w: 1.5 }); word(g, lo > 0 ? 'in the study' : 'everyone', 30, 16, 'soft', 1, { ...L, ...S13 }); const T = (s, y, c, o, z = {}) => word(g, s, 392, y, c, o, { ...R, ...S13, ...z }); T('true ratio', 40, 'soft', at(0)); T('of risks: 2', 58, 'soft', at(0)); T('in the study:', 92, 'yellow', at(2)); T(fix(risk[0] / risk[1]), 112, Math.abs(risk[0] / risk[1] - 2) < 0.1 ? 'green' : 'red', at(2), { size: 17 }); T('odds ratio:', 142, 'yellow', at(4)); T(fix(odds[0] / odds[1]), 162, Math.abs(odds[0] / odds[1] - 2) < 0.1 ? 'green' : 'red', at(4), { size: 17 }); const c = Math.sin(Math.PI * at(3)); word(g, 'risk', 60, 236, 'ink', at(2), S13); word(g, `${pct(risk[0])}`, 100, 236, 'yellow', at(2), S13); word(g, `and ${pct(risk[1])}`, 150, 236, 'yellow', at(2), S13); word(g, 'odds', 60, 258, 'ink', at(4), S13); word(g, `${fix(odds[0])}`, 100, 258, 'yellow', at(4), S13); word(g, `and ${fix(odds[1])}`, 150, 258, 'yellow', at(4), S13); word(g, 'both blue boxes × the same factor', 200, 284, 'blue', Math.max(c, at(3) * (1 - at(5))), S13); word(g, 'rare: odds ratio ≈ risk ratio', 200, 284, 'green', at(5) * (1 - e), S13); [0, 1].forEach((i) => g.rect(88 + 124 * i, 34, 54, 140, { c: 'yellow', w: 2.5, fill: 0, o: c }));
    },
  },
  11.11: {
    title: 'Why divide by the number of tests',
    beats: [
      { say: 'Ten tests, and suppose nothing is going on in any. Each has a small chance of a false alarm: a red piece. What is the chance that at least one goes off?' },
      { say: 'It is at most the sum of the pieces, since even laid end to end they cover no more. Where two overlap it is less. So give each only $\\frac{\\alpha}{m}$, and the whole stays within $\\alpha$.' },
      { say: 'That is Bonferroni: compare every $p$ with $\\frac{0.05}{10} = 0.005$. It needs no independence. Here are the five smallest $p$. Two pass.' },
      { say: 'Holm gets more out of the same promise. Sort the values. Compare the smallest with $\\frac{\\alpha}{10}$. If it passes, nine remain, so compare the next with $\\frac{\\alpha}{9}$, then $\\frac{\\alpha}{8}$.', move: 3 },
      { say: 'Stop at the first that fails. All after it fail too, whatever their own limit says. Here three pass, one more than with Bonferroni.' },
      { say: 'Why is this safe? If $m_0$ claims are truly dull, look at the first dull one in the list. At most $m_0$ remain there, so its limit is at most $\\frac{\\alpha}{m_0}$.' },
      { say: 'So a false alarm needs one of $m_0$ dull claims to fall below $\\frac{\\alpha}{m_0}$. Add up their chances: at most $\\alpha$. The same promise as Bonferroni’s, for free.' },
      { say: 'Set the number of tests and the third $p$. When do Holm and Bonferroni disagree?' },
    ],
    controls: [{ id: 'm', label: 'tests', min: 5, max: 20, step: 1, value: 8 }, { id: 'p', label: 'third p-value', min: 0.004, max: 0.02, step: 0.0005, value: 0.0065, format: (x) => fix(x, 4) }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), early = 1 - at(2); if (early > 0.02) { const q = at(1), r = seeded(3); g.rect(30, 60, 340, 60, { c: 'soft', w: 1.5, fill: 0, o: early }); range(0, 9).forEach((i) => { const x0 = 40 + 290 * r(), w = mix(17, 10, q), x = mix(x0, 40 + 10.4 * i, q); g.rect(x, 62, w, 56, { c: 'red', w: 1, fill: 0.5, o: early * turn(at(0), i, 10) }); }); tag(g, 'all that can happen', 30, 46, { ...L, o: early }); word(g, 'some alarm ≤ sum of the ten pieces', 200, 150, 'red', early * at(1)); word(g, '10 × α/10 = α', 200, 178, 'yellow', early * at(1), { size: 17 }); }
      const o = at(2); if (o < 0.02) return; const m = e > 0.5 ? v.m : 10, ps = [0.001, 0.004, e > 0.5 ? v.p : 0.006, 0.021, 0.024].sort((a, b) => a - b), X = to(0, 0.026, 74, 384); let open = true; const holm = ps.map((p, i) => { const lim = 0.05 / (m - i); open = open && p <= lim; return [lim, open]; }); word(g, 'p', 22, 20, 'ink', o, S13); ps.forEach((p, i) => { const y = 48 + 36 * i, h = turn(at(3), i, 5), bon = p <= 0.05 / m, [lim, ok] = holm[i], c = h > 0.5 ? (ok ? 'green' : 'red') : bon ? 'green' : 'red'; g.line([[74, y], [384, y]], { c: 'faint', w: 1, o }); g.line([[X(0.05 / m), y - 11], [X(0.05 / m), y + 11]], { c: 'soft', w: 2.5, o }); g.line([[X(Math.min(0.026, lim)), y - 13], [X(Math.min(0.026, lim)), y + 13]], { c: 'yellow', w: 3, o: h }); g.dot([X(p), y], { c, r: 6, o }); word(g, fix(p, p * 1000 % 1 > 0.01 ? 4 : 3), 30, y, c, o, S13); tag(g, `α/${m - i}`, X(Math.min(0.0245, lim)) + 6, y - 13, { ...L, c: 'yellow', o: h }); }); word(g, `Bonferroni: ${ps.filter((p) => p <= 0.05 / m).length} pass`, 30, 236, 'soft', o, L);
      word(g, `Holm: ${holm.filter((h) => h[1]).length} pass`, 384, 236, 'yellow', at(4), R); const first = holm.findIndex((h) => !h[1]); if (first >= 0) { word(g, 'stop here', 384, 48 + 36 * first - 14, 'red', at(4) * (1 - at(5)) + e, { ...R, ...S13 }); } word(g, 'first dull claim: at most m₀ left, limit ≤ α/m₀', 200, 268, 'pink', at(5) * (1 - e), S13); word(g, 'm₀ × α/m₀ = α', 200, 288, 'yellow', at(6) * (1 - e));
    },
  },
  11.12: {
    title: 'How many duds are in the list?',
    beats: [
      { say: 'Twenty tests, sorted by $p$. If nothing at all were going on, the values would be spread evenly from 0 to 1, along the dashed line. Here some lie far below it.' },
      { say: 'You won’t test one claim but report a list. So ask for something else: of the claims on the list, what share is false? Its long-run average is the false discovery rate, FDR.' },
      { say: 'Benjamini and Hochberg draw a line that rises: $\\frac{q\\,k}{m}$ at rank $k$. With $q = 0.1$ and $m = 20$ it is 0.005 at the first and 0.1 at the last.' },
      { say: 'Find the last dot under the line. Report it and all before it, even one that lay a little above the line.' },
      { say: 'Why does this keep the share at $q$? A dull test has any $p$ equally often. So of $m_0$ dull tests about $m_0 t$ land below a limit $t$.' },
      { say: 'With $k$ reported, the limit was $t = \\frac{q\\,k}{m}$. So about $\\frac{m_0\\,q\\,k}{m}$ are duds. Divide by $k$: at most $q$. A longer list may hold more duds, and that is why the line rises.' },
      { say: 'Mind the promise: with $q = 10\\%$ and 50 finds, about 5 are false. Bonferroni and Holm promise something else: most likely not even one.' },
      { say: 'Set $q$ and the number of real effects (green). How many duds, in red, get on the list?' },
    ],
    controls: [{ id: 'q', label: 'q', min: 0.02, max: 0.4, step: 0.02, value: 0.2, format: (x) => pct(x) }, { id: 'r', label: 'real effects', min: 0, max: 16, step: 1, value: 10 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(7), q = mix(0.1, v.q, e), ts = TESTS(e > 0.5 ? v.r : 8), X = to(0, 20.5, 44, 384), hiY = mix(1.02, 0.42, at(2)), Y = to(0, hiY, 226, 24), cy = (p) => Math.max(24, Y(p)); let k = 0; ts.forEach(([p], i) => { if (p <= (q * (i + 1)) / 20) k = i + 1; }); frame(g, 44, 384, 226, 20, 'rank k', 'p'); [5, 10, 15].forEach((x) => tag(g, String(x), X(x), 240)); [0.1, 0.2, 0.3, 0.5, 1].forEach((y) => { if (y <= hiY && !(hiY > 0.6 && y < 0.5)) tag(g, fix(y, 1), 38, Y(y), R); }); g.line([[X(0), Y(0)], [X(20 * Math.min(1, hiY)), Y(Math.min(1, hiY))]], { c: 'soft', w: 1.5, dash: true, o: at(0) }); g.line([[X(0), Y(0)], [X(20), Y(q)]], { c: 'yellow', w: 2.5, o: at(2), upto: at(2) }); word(g, `limit: q = ${pct(q)}`, 66, 14, 'yellow', at(2), { ...L, ...S13 });
      const show = Math.max(at(1), e); g.rect(X(0.5), 24, Math.max(0, X(k + 0.5) - X(0.5)) * at(3), 202, { c: 'blue', w: 0, fill: 0.16, o: at(3) }); ts.forEach(([p, real], i) => { const c = show > 0.5 ? (real ? 'green' : 'red') : 'blue'; if (p <= hiY) g.dot([X(i + 1), cy(p)], { c, r: 5, o: turn(at(0), i, 20) }); }); word(g, 'green: real    red: dull', 384, 14, 'soft', show, { ...R, ...S13 }); const duds = ts.slice(0, k).filter((t) => !t[1]).length; word(g, `reported ${k}, of them false ${duds}`, 200, 266, duds ? 'red' : 'green', at(3) * (1 - at(4)) + e); word(g, 'dull tests below t: about m₀ × t', 200, 266, 'red', at(4) * (1 - at(6))); word(g, 'm₀ × qk/m, out of k: at most q', 200, 286, 'yellow', at(5) * (1 - at(6))); word(g, 'FDR 10%: some 5 of 50 are false', 200, 266, 'yellow', at(6) * (1 - e)); word(g, 'Bonferroni, Holm: hardly ever one', 200, 286, 'pink', at(6) * (1 - e));
    },
  },
  11.13: {
    title: 'Looking early, but by plan',
    beats: [
      { say: 'An experiment where nothing is going on, looked at five times. Whoever stops at the first $|z| > 1.96$ is given five chances to be fooled. It happens in 14% of such tests, not 5%.' },
      { say: 'Yet stopping early can be right, for instance if B does harm. So plan the looks beforehand, and raise the bar.' },
      { say: 'Pocock’s way: the same bar at each look, but higher. For five looks it is 2.41. Now all five together raise a false alarm in 5%.' },
      { say: 'O’Brien and Fleming start very high, at 4.56, and come down to 2.04. Early on only overwhelming evidence counts. At the end you lose almost nothing against a single test.' },
      { say: 'Behind both lies one idea, alpha spending. You have a budget of 5% false alarms, and each look spends some. You may share it out as you like, if you do so before you start.' },
      { say: 'Always-valid methods share it out over endlessly many looks. You may then look after every single visitor. The price: the bar is higher, so you need more data.' },
      { say: 'Pick a rule and a true effect. Which rule stops early more often, and which wins more in the end?' },
    ],
    controls: [{ id: 'r', label: 'rule', min: 0, max: 2, step: 1, value: 1, format: (x) => ['1.96 each time', 'Pocock', 'O’Brien'][x] }, { id: 'd', label: 'true effect, in SE at the end', min: 0, max: 4, step: 0.5, value: 2.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const e = at(6) > 0, X = (k) => 70 + 70 * k, Y = to(0, 5, 176, 24), rule = e ? v.r : at(3) > 0 ? 2 : at(2) > 0 ? 1 : 0, d = e ? v.d * at(6) : 0, was = e ? LOOKS[2] : rule === 2 ? LOOKS[1] : LOOKS[0], t = e ? clamp(3 * at(6)) : rule === 2 ? at(3) : rule === 1 ? at(2) : 1, bar = LOOKS[rule].map((b, i) => mix(was[i], b, t)), sp = spent(rule, Math.round(d * 10)), sum = total(sp), C = ['red', 'yellow', 'green'][rule]; frame(g, 44, 384, 176, 20, '', '|z|'); [1, 2, 3, 4].forEach((y) => tag(g, String(y), 36, Y(y), R)); range(0, 4).forEach((k) => tag(g, `look ${k + 1}`, X(k), 190)); const M = Math.round(6 + 24 * at(0)); RUNS.slice(0, M).forEach((p) => { const zs = p.map((z, i) => Math.abs(z + d * Math.sqrt((i + 1) / 5))), k = zs.findIndex((z, i) => z > bar[i]); g.line(zs.slice(0, k < 0 ? 5 : k + 1).map((z, i) => [X(i), Y(Math.min(5, z))]), { c: k < 0 ? 'blue' : d ? 'green' : 'red', w: 1.2, o: k < 0 ? 0.35 : 0.9 }); if (k >= 0) g.dot([X(k), Y(Math.min(5, zs[k]))], { c: d ? 'green' : 'red', r: 4 }); });
      g.line([[X(0), Y(1.96)], [X(4), Y(1.96)]], { c: 'soft', w: 1.5, dash: true }); g.line(bar.map((b, i) => [X(i), Y(b)]), { c: C === 'red' ? 'ink' : C, w: 3 }); bar.forEach((b, i) => g.dot([X(i), Y(b)], { c: C === 'red' ? 'ink' : C, r: 4 })); word(g, ['1.96 at each look', 'Pocock: 2.41', 'O’Brien-Fleming: 4.56 to 2.04'][rule], 384, 14, C === 'red' ? 'ink' : C, 1, { ...R, ...S13 }); const full = d ? 1 : 0.15, q = e ? 1 : Math.max(at(0) * (1 - at(1)), at(2), 0), wB = 300 / full; let x = 60; sp.forEach((s, i) => { const w = s * wB * (e ? 1 : at(4) > 0 ? at(4) : 1); g.rect(x, 214, Math.max(0, w - 1), 20, { c: ['red', 'pink', 'yellow', 'green', 'blue'][i], w: 0, fill: 0.85, o: Math.max(at(0), q) }); x += w; }); g.line([[60 + 0.05 * wB, 208], [60 + 0.05 * wB, 240]], { c: 'ink', w: 2, dash: true, o: d ? 0 : 1 }); tag(g, '5% budget', 60 + 0.05 * wB, 250, { o: d ? 0 : 1 }); word(g, `${d ? 'effect found' : 'false alarms'}: ${pct(sum, d ? 0 : 1)}${d ? `, by look 2: ${pct(sp[0] + sp[1])}` : ''}`, 200, 274, d ? 'green' : sum > 0.07 ? 'red' : 'green', 1); word(g, 'plan the looks before you start', 200, 292, 'pink', at(1) * (1 - at(2)), S13); tag(g, 'a colour for each look', 384, 250, { ...R, o: at(4) * (e ? 0 : 1) }); word(g, 'endlessly many looks: a higher bar', 200, 292, 'pink', at(5) * (e ? 0 : 1), S13);
    },
  },
};
