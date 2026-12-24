// Chapter 3, more lessons: rules for quantiles, the box plot, the staircase, slow tails, merging percentiles, third and fourth powers, the log axis, choosing a picture.
import { PIX, range, total, mean, sdOf, sorted, quant, normals, uniforms, bell, Phi, invPhi, fix, to, ruler, post, during, mix, clamp, through, memo } from './kit.js';
import { tag, bars, counts, curve, wash, frame, turn, pct } from './draw.js';

// ---------- 3.3
const EIGHT = [7, 11, 14, 18, 22, 28, 37, 58], waits = memo((n) => (n === 8 ? EIGHT : range(1, n).map((i) => 20 * Math.exp(0.72 * invPhi((i - 0.5) / n))))), at1 = (xs, h) => { const k = clamp(h, 1, xs.length), i = Math.min(xs.length - 1, Math.floor(k)); return xs[i - 1] + (k - i) * (xs[i] - xs[i - 1]); };

// ---------- 3.4
const NINE = [12, 15, 16, 18, 20, 22, 24, 29], boxOf = (xs) => { const s = sorted(xs), [a, m, b] = [0.25, 0.5, 0.75].map((p) => quant(s, p)), lo = a - 1.5 * (b - a), hi = b + 1.5 * (b - a), inn = s.filter((x) => x >= lo && x <= hi); return { a, m, b, lo, hi, w0: inn[0], w1: inn.at(-1), out: s.filter((x) => x < lo || x > hi) }; };
/** A box plot lying on its side; o gives the opacity of the box, the whiskers and the points. */
const boxPlot = (g, X, y, h, B, c, ob, ow = ob, oo = ow) => { g.rect(X(B.a), y - h / 2, X(B.b) - X(B.a), h, { c, w: 2, fill: 0.25, o: ob }); g.line([[X(B.m), y - h / 2], [X(B.m), y + h / 2]], { c: 'yellow', w: 3, o: ob }); [[B.a, B.w0], [B.b, B.w1]].forEach(([p, q]) => { g.line([[X(p), y], [X(mix(p, q, ow)), y]], { c, w: 2, o: ow }); g.line([[X(q), y - h / 4], [X(q), y + h / 4]], { c, w: 2, o: during(ow, 0.7, 1) }); }); B.out.forEach((x) => g.dot([X(x), y], { c: 'red', r: 4.5, o: oo })); };
const TRIO = [normals(3401, 30).map((z) => 24 + 4 * z), normals(3402, 30).map((z) => 24 + 10 * z), normals(3403, 30).map((z) => 38 + 5 * z)].map(boxOf);

// ---------- 3.5
const UNI = uniforms(3511, 200), TEN = [14, 18, 22, 22, 26, 30, 38, 46, 58, 82], spell = memo((n) => (n === 10 ? TEN : sorted(UNI.slice(0, n).map((u) => 12 - 24 * Math.log(1 - u)))));

// ---------- 3.7
const A = { m: 30, s: 10 }, B = { m: 150, s: 30 }, above = (x, w) => (1 - w) * (1 - Phi((x - A.m) / A.s)) + w * (1 - Phi((x - B.m) / B.s)), fleet = memo((w) => { let lo = 0, hi = 300; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if (above(m, w) > 0.01) lo = m; else hi = m; } return lo; });

// ---------- 3.8
const FEW = [2, 3, 3, 4, 4, 5, 6];

// ---------- 3.9
const SPREAD = sorted(normals(3905, 40).map((z) => 10 ** clamp(1.7 + 0.42 * z, 0.75, 2.75)));

// ---------- 3.10
const H1 = normals(31001, 30), H2 = normals(31002, 30), twoHumps = memo((gap) => [...H1.map((z) => 50 - gap / 2 + 5 * z), ...H2.map((z) => 50 + gap / 2 + 5 * z)]);
const smooth = (xs, h) => (x) => total(xs.map((a) => bell(x, a, h))) / xs.length;

export default {
  3.3: {
    title: 'Same data, same percentile, three answers',
    beats: [
      { say: 'Eight response times in order, at places 1 to 8. We want p90: a tenth of the values should lie above it. A tenth of eight is 0.8 of a value.' },
      { say: 'One rule never invents a value. Go along until at least 90% of the values are covered. That is the 8th: 58 ms.' },
      { say: 'Another calls the first place 0% and the last 100%. Then 90% is at place 7.3, so go three tenths of the way from 37 to 58: 43 ms.' },
      { say: 'A third puts each value in the middle of its own eighth. Now 90% falls at place 7.7: 52 ms.' },
      { say: 'All three are respectable, and tools differ in which they use. So never compare a p90 from one tool with a p90 from another.' },
      { say: 'With 100 values the neighbours lie close together, and the rules nearly agree.', move: 3.4 },
      { say: 'Set the percentile and the number of values. Where is the choice of rule most serious?' },
    ],
    controls: [{ id: 'p', label: 'percentile', min: 5, max: 95, step: 1, value: 75, format: (p) => `p${p}` }, { id: 'n', label: 'values', min: 8, max: 100, step: 1, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const n = Math.round(through([8, 100, v.n], [at(5), at(6)])), p = mix(90, v.p, at(6)) / 100, xs = waits(n), X = to(0, n, 44, 380), Y = to(0, 90, 240, 40), mid = (i) => X(i - 0.5), dot = Math.max(2, 6 - n / 25);
      frame(g, 44, 380, 240, 40, '', 'ms'); post(g, Y, 44, [0, 20, 40, 60, 80]); xs.forEach((x, i) => { const o = turn(at(0), i, n); g.line([[mid(i + 1), 240], [mid(i + 1), Y(Math.min(90, x))]], { c: 'blue', w: Math.max(1, 5 - n / 25), o: 0.35 * o }); g.dot([mid(i + 1), Y(Math.min(90, x))], { c: 'blue', r: dot, o }); if (n <= 12) g.text(String(i + 1), [mid(i + 1), 253], { size: 12, c: 'soft', o }); });
      tag(g, `place, 1 to ${n}`, 380, 270, { align: 'right' });
      const R = [['first to cover it', Math.max(1, Math.ceil(n * p - 1e-9)), 'red', 1], ['0% to 100%', (n - 1) * p + 1, 'green', 2], ['middle of its share', n * p + 0.5, 'yellow', 3]];
      R.forEach(([name, h, c, b], i) => { const o = at(b), y = at1(xs, h), px = mid(clamp(h, 1, n)); g.line([[px, 240], [px, Y(Math.min(90, y))]], { c, w: 2, dash: true, o }); g.line([[px, Y(Math.min(90, y))], [44, Y(Math.min(90, y))]], { c, w: 2, o, upto: o }); g.text(`${name}: ${fix(y, 0)} ms`, [70, 52 + 20 * i], { size: 13, bold: true, c, align: 'left', o }); });
      g.text(`p${fix(100 * p, 0)}`, [380, 22], { size: 16, bold: true, align: 'right', o: at(0) }); const s = at(4) * (1 - at(5)); if (s > 0.02) { const ys = R.map(([, h]) => Y(at1(xs, h))); g.line([[36, Math.min(...ys)], [36, Math.max(...ys)]], { c: 'pink', w: 6, o: s }); g.text('one p90, three values', [70, 22], { size: 13, c: 'pink', align: 'left', o: s }); }
    },
  },
  3.4: {
    title: 'A box plot, drawn from its dots',
    beats: [
      { say: 'Nine response times. A box plot sums them up in five numbers, and marks what stands out.' },
      { say: 'The box runs from the lower quartile, 16, to the upper quartile, 24. It holds the middle half. The line inside is the median, 20.' },
      { say: 'The box is 8 long. Go one and a half boxes further out on each side, $1.5 \\times 8 = 12$. These two limits, 4 and 36, are the fences.' },
      { say: 'Whiskers go from the box to the last dots inside the fences: 12 and 29. Whatever lies beyond a fence, like 52, is drawn on its own.' },
      { say: 'Why one and a half? For a bell, the fences then flag only 0.7% of the values. With a long tail they flag far more, so a flagged value need not be wrong.' },
      { say: 'Box plots are for comparing. A and B have about the same middle, but B varies more. C is slower than both.' },
      { say: 'Move the slowest value. When does the whisker give it up, and what does the box do?' },
    ],
    controls: [{ id: 'x', label: 'slowest, ms', min: 25, max: 64, step: 1, value: 34 }],
    draw(g, at, v) {
      g.view(PIX, true); const x = mix(52, v.x, at(6)), xs = [...NINE, x], b = boxOf(xs), X = to(0, 66, 24, 380), y = 88;
      ruler(g, X, 130, [0, 10, 20, 30, 40, 50, 60]); tag(g, 'ms', 380, 156, { align: 'right' }); xs.forEach((a, i) => g.dot([X(a), 122], { c: i === 8 ? 'pink' : 'blue', r: 5, o: turn(at(0), i, 9) }));
      boxPlot(g, X, y, 34, b, 'blue', at(1), at(3)); [[b.a, 'quartile'], [b.m, 'median'], [b.b, 'quartile']].forEach(([q, s], i) => g.text(fix(q, 0), [X(q), 60], { size: 13, bold: true, c: i === 1 ? 'yellow' : 'blue', o: at(1) }));
      [b.lo, b.hi].forEach((f) => { g.line([[X(f), 64], [X(f), 112]], { c: 'red', w: 2, dash: true, o: at(2) }); g.text(`fence ${fix(f, 0)}`, [Math.max(X(f), 40), 34], { size: 12, c: 'red', o: at(2) }); }); [[b.a, b.lo], [b.b, b.hi]].forEach(([p, q]) => g.arrow([X(p), 46], [X(q), 46], { c: 'red', w: 1.5, o: at(2) * (1 - at(3)), upto: at(2) }));
      const o4 = at(4) * (1 - at(5)); if (o4 > 0) { const Z = to(-4, 4, 60, 340), U = to(0, 0.42, 272, 186); curve(g, Z, U, bell, -4, 4, { c: 'soft', o: o4 }); wash(g, Z, U, bell, -0.674, 0.674, { c: 'blue', o: o4 }); wash(g, Z, U, bell, 2.7, 4, { c: 'red', fill: 1, o: o4 }); wash(g, Z, U, bell, -4, -2.7, { c: 'red', fill: 1, o: o4 }); g.line([[60, 272], [340, 272]], { c: 'soft', w: 1, o: o4 }); [-2.7, 2.7].forEach((q) => g.line([[Z(q), 272], [Z(q), 220]], { c: 'red', w: 2, dash: true, o: o4 })); g.text('0.35%', [Z(3.4), 250], { size: 12, c: 'red', o: o4 }); g.text('0.35%', [Z(-3.4), 250], { size: 12, c: 'red', o: o4 }); g.text('middle half', [Z(0), 286], { size: 12, c: 'blue', o: o4 }); }
      const o5 = at(5) * (1 - at(6)); TRIO.forEach((T, i) => { const Y = 186 + 38 * i, o = turn(o5, i, 3); g.text('ABC'[i], [12, Y], { size: 14, bold: true, o }); boxPlot(g, X, Y, 22, T, ['blue', 'green', 'pink'][i], o); });
    },
  },
  3.5: {
    title: 'The staircase that shows every value',
    beats: [
      { say: 'Ten response times. Walk along from the left, and go up one step of $\\frac{1}{10}$ at each value.', move: 4.4 },
      { say: 'This staircase is the empirical CDF, the cumulative distribution of the data. Its height at $x$ is the share of the values that are $x$ or less. There were no bins to choose.' },
      { say: 'Read it upwards: 40 ms meets the stairs at height 0.7. So 70% of the requests took 40 ms or less.' },
      { say: 'Read it sideways, starting at height 0.9: the stairs are reached at 58 ms. That is p90. Read this way round it is the quantile function.' },
      { say: 'Steep parts are where many values lie, and flat parts are gaps. Two equal values, at 22, make one step of double height.' },
      { say: 'With 200 values the steps shrink, and the staircase settles on the smooth curve of the whole population.', move: 3.6 },
      { say: 'Choose a time and a number of values. How far can ten values stray from the smooth curve?' },
    ],
    controls: [{ id: 'x', label: 'time, ms', min: 0, max: 100, step: 1, value: 30 }, { id: 'n', label: 'values', min: 5, max: 200, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const n = at(6) > 0.3 ? v.n : at(5) > 0 ? Math.max(11, Math.round(mix(11, 200, at(5)))) : 10, xs = spell(n), X = to(0, 104, 44, 384), Y = to(0, 1, 236, 36), F = (x) => xs.filter((a) => a <= x).length / n, walk = 104 * at(0);
      ruler(g, X, 236, [0, 20, 40, 60, 80, 100]); post(g, Y, 44, [0, 0.2, 0.4, 0.6, 0.8, 1], { f: (y) => y.toFixed(1) }); tag(g, 'ms', 384, 264, { align: 'right' });
      curve(g, X, Y, (x) => (x < 12 ? 0 : 1 - Math.exp(-(x - 12) / 24)), 0, 104, { c: 'green', w: 2, o: at(5) });
      const pts = [[X(0), Y(0)]]; let last = 0; xs.forEach((a, i) => { if (a > walk) return; pts.push([X(Math.min(104, a)), Y(last)]); last = (i + 1) / n; pts.push([X(Math.min(104, a)), Y(last)]); }); pts.push([X(walk), Y(last)]); g.line(pts, { c: 'blue', w: 2.5 }); xs.forEach((a) => a <= 104 && g.dot([X(a), 236], { c: 'blue', r: n > 60 ? 2 : 4, o: n > 60 ? 0.5 : 1 }));
      const up = Math.max(at(2) * (1 - at(3)), at(6)), x = at(6) > 0 ? v.x : 40; g.line([[X(x), 236], [X(x), Y(F(x))]], { c: 'yellow', w: 2.5, o: up }); g.line([[X(x), Y(F(x))], [44, Y(F(x))]], { c: 'yellow', w: 2.5, dash: true, o: up }); g.dot([X(x), Y(F(x))], { c: 'yellow', r: 5, o: up }); g.text(`${fix(100 * F(x), n > 20 ? 1 : 0)}% took ${fix(x, 0)} ms or less`, [384, 18], { size: 14, bold: true, c: 'yellow', align: 'right', o: up });
      const dn = at(3) * (1 - at(4)); g.line([[44, Y(0.9)], [X(58), Y(0.9)], [X(58), 236]], { c: 'pink', w: 2.5, o: dn, upto: dn }); g.text('p90 = 58 ms', [384, 18], { size: 14, bold: true, c: 'pink', align: 'right', o: dn });
      const s = at(4) * (1 - at(5)); g.line([[X(22), Y(0.2)], [X(22), Y(0.4)]], { c: 'pink', w: 6, o: s }); tag(g, 'two values at 22', X(22) + 9, Y(0.3), { c: 'pink', align: 'left', o: s }); const e = at(1) * (1 - at(2)), ex = 50 * at(1); g.arrow([X(ex), 236], [X(ex), Y(F(ex))], { c: 'green', w: 2.5, o: e }); g.text(`share so far: ${fix(F(ex), 1)}`, [384, 18], { size: 14, bold: true, c: 'green', align: 'right', o: e }); g.line([[X(58), Y(0.9)], [X(82), Y(0.9)]], { c: 'red', w: 6, o: s }); tag(g, 'a gap', X(70), Y(0.9) + 16, { c: 'red', o: s });
    },
  },
  3.6: {
    title: 'The average hides the slow ones',
    beats: [
      { say: 'A hundred requests, lined up from fastest to slowest. All take about 28 ms, and so does their average.' },
      { say: 'Now 2 in every 100 hit a slow path and take 400 ms. The average rises by $0.02 \\times 372$, about 7 ms. It hardly looks like a problem.', move: 3 },
      { say: 'The median does not move at all, and p90 does not either. Neither of them can see the last two bars.' },
      { say: 'But p99 lies inside the slow part, so it leaps to 400. That is why a dashboard shows p50, p90 and p99 together.' },
      { say: 'And slow ones are met more often than you think. A page that needs 10 requests waits if any one is slow: $1 - 0.98^{10} = 18\\%$ of pages.' },
      { say: 'Set the share of slow requests and how many each page needs. When does the slow path become the usual case?' },
    ],
    controls: [{ id: 's', label: 'slow, in 100', min: 0, max: 12, step: 1, value: 3 }, { id: 'k', label: 'requests a page', min: 1, max: 60, step: 1, value: 30 }],
    draw(g, at, v) {
      g.view(PIX, true); const slow = mix(2 * at(1), v.s, at(5)), ks = Math.round(slow), X = to(0, 100, 44, 364), Y = to(0, 430, 176, 30), base = (i) => 24 + 0.08 * i, hs = range(0, 99).map((i) => (i >= 100 - Math.ceil(slow - 1e-6) ? mix(base(i), 400, at(5) > 0 ? 1 : at(1)) : base(i))), m = mean(hs), q = (p) => hs[Math.min(99, Math.ceil(100 * p) - 1 + (p === 0.99 ? 0 : 0))];
      post(g, Y, 40, [0, 100, 200, 300, 400]); hs.forEach((h, i) => g.rect(X(i) + 0.3, Y(h), 2.6, 176 - Y(h), { c: h > 200 ? 'red' : 'blue', w: 0, fill: 0.85, o: turn(at(0), i, 100) })); tag(g, 'ms', 46, 22, { align: 'left' }); tag(g, 'requests, fastest to slowest', 364, 192, { align: 'right' });
      g.line([[44, Y(m)], [364, Y(m)]], { c: 'yellow', w: 2, dash: true, o: at(0) }); g.text(`average ${fix(m, 0)}`, [230, Y(m) - 12], { size: 14, bold: true, c: 'yellow', o: at(0) });
      [[0.5, 'p50', 2], [0.9, 'p90', 2], [0.99, 'p99', 3]].forEach(([p, s, b], i) => { const h = q(p), o = at(b), c = h > 200 ? 'red' : 'green'; g.line([[X(100 * p) - 1.6, 176], [X(100 * p) - 1.6, 170]], { c: 'ink', w: 3, o }); g.text(`${s}: ${fix(h, 0)}`, [100 + 90 * i, 60], { size: 14, bold: true, c, o }); });
      const k = Math.round(mix(10, v.k, at(5))), s = (at(5) > 0 ? ks : 2) / 100, U = to(0, 60, 44, 364), V = to(0, 1, 286, 226), o = at(4), w = (n) => 1 - (1 - s) ** n; g.line([[44, 284], [364, 284]], { c: 'soft', w: 1, o }); curve(g, U, V, w, 0, 60, { c: 'pink', o }); g.dot([U(k), V(w(k))], { c: 'pink', r: 5, o }); g.text(`${k} request${k > 1 ? 's' : ''} a page: ${pct(w(k))} of pages wait`, [204, 206], { size: 13, bold: true, c: 'pink', o });
    },
  },
  3.7: {
    title: 'Percentiles do not average',
    beats: [
      { say: 'Server A handled 7,000 requests. One in a hundred took longer than 53 ms, so its p99 is 53.' },
      { say: 'Server B handled 3,000 and was slower. Its p99 is 220.' },
      { say: 'What is the p99 of the two together? The average, 137, is tempting. But B took longer than that for most of its requests.' },
      { say: 'Go back to the definition. The slowest 1% of 10,000 requests is 100 requests, and every one of them comes from B.' },
      { say: 'So look for the point that 100 of B’s 3,000 lie beyond. That is 205 ms, B’s p96.7, and it is the true p99 of the fleet.' },
      { say: 'The safe way is to keep counts, not percentiles. Counts in the same bins can be added, and any percentile read off the total.' },
      { say: 'Set how much of the traffic goes to B. Can any fixed way of averaging 53 and 220 follow the true p99?' },
    ],
    controls: [{ id: 'w', label: 'requests to B', min: 1, max: 60, step: 1, value: 10, format: (w) => `${w}%` }],
    draw(g, at, v) {
      g.view(PIX, true); const w = mix(30, v.w, at(6)) / 100, X = to(0, 260, 20, 384), pa = A.m + 2.326 * A.s, pb = B.m + 2.326 * B.s, F = fleet(Math.round(w * 1000) / 1000), merged = at(5), base = [104, 212], K = 1500, ha = (x) => ((1 - w) * bell(x, A.m, A.s)) * K * 2, hb = (x) => (w * bell(x, B.m, B.s)) * K * 5;
      const bin = (f, x) => f(x + 5), ya = mix(base[0], base[1], merged);
      range(0, 25).forEach((i) => { const x = 10 * i, a = bin(ha, x) * at(0) * mix(1, 0.8, merged), b = bin(hb, x) * at(1) * mix(1, 0.8, merged); if (a > 0.3) g.rect(X(x) + 0.7, ya - a, X(10) - X(0) - 1.4, a, { c: 'blue', w: 0, fill: 0.75 }); if (b > 0.3) g.rect(X(x) + 0.7, base[1] - b, X(10) - X(0) - 1.4, b, { c: x + 5 > F ? mixRed(at(3)) : 'pink', w: 0, fill: 0.75 }); });
      g.line([[20, ya], [384, ya]], { c: 'soft', w: 1.5, o: at(0) }); ruler(g, X, base[1], [0, 50, 100, 150, 200, 250], { o: Math.max(at(1), at(0)) }); tag(g, 'ms', 384, 240, { align: 'right' });
      const p = (x, y0, y1, c, s, o, al = 'left') => { g.line([[X(x), y0], [X(x), y1]], { c, w: 2, dash: true, o }); g.text(s, [X(x) + (al === 'left' ? 5 : -5), y1 + 4], { size: 13, bold: true, c, align: al, o }); };
      p(pa, ya, 40, 'blue', 'A: p99 = 53', at(0) * (1 - merged)); p(pb, base[1], 128, 'pink', 'B: 220', at(1) * (1 - merged * 0.4)); g.text(`A: ${many(10000 * (1 - w))}`, [384, 22], { size: 12, c: 'blue', align: 'right', o: at(0) }); g.text(`B: ${many(10000 * w)}`, [384, 40], { size: 12, c: 'pink', align: 'right', o: at(1) });
      const av = (pa + pb) / 2; g.line([[X(av), base[1] + 24], [X(av), 122]], { c: 'red', w: 2, dash: true, o: at(2) }); g.text(`average ${fix(av, 0)}`, [X(av), 262], { size: 13, bold: true, c: 'red', o: at(2) }); g.line([[X(F), base[1] + 24], [X(F), 76]], { c: 'green', w: 2.5, o: at(4) }); g.text(`true p99: ${fix(F, 0)}`, [X(F) + (F > 100 ? 0 : 20), 280], { size: 14, bold: true, c: 'green', o: at(4) });
      tag(g, 'slowest 100', 393, 180, { c: 'red', align: 'right', o: at(3) * (1 - at(5)) });
    },
  },
  3.8: {
    title: 'Cubes find the lean, fourth powers the tails',
    beats: [
      { say: 'Eight values with mean 5 and one far out, at 13. Each bar is a distance from the mean, in standard deviations.' },
      { say: 'Square the distances. The signs are gone, so squares can measure spread, but not which side the tail is on.', move: 2.6 },
      { say: 'Cube them. Signs survive, and long distances grow most. The far value outweighs all the rest.', move: 2.6 },
      { say: 'The average of the cubes is the skewness: 1.7. Above 0 the tail is on the right, below 0 on the left, and near 0 the sides are even.' },
      { say: 'Fourth powers lose the sign again, and care about almost nothing but the far values. For a bell their average is 3.', move: 2.6 },
      { say: 'So take away 3: that is the excess kurtosis, here 1.8. It says how heavy the tails are. It does not measure how pointed the peak is.' },
      { say: 'Move the far value. Which number changes sign, and which one never cares about the side?' },
    ],
    controls: [{ id: 'x', label: 'far value', min: -8, max: 18, step: 0.5, value: -3 }, { id: 'k', label: 'power', min: 1, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true); const xs = [...FEW, mix(13, v.x, at(6))], m = mean(xs), s = Math.sqrt(total(xs.map((x) => (x - m) ** 2)) / 8), z = xs.map((x) => (x - m) / s), P = [at(0), at(1), at(2), at(4)], w = P.map((o, i) => o * (1 - (i < 3 ? P[i + 1] : 0)) * (1 - at(6)) + (v.k === i + 1 ? at(6) : 0)), val = (q) => total(w.map((o, i) => o * q ** (i + 1))), avg = (k) => mean(z.map((q) => q ** k));
      const X = to(-9, 19, 20, 384), T = 60; ruler(g, X, T, [-5, 0, 5, 10, 15]); xs.forEach((x, i) => g.dot([X(x), T - 7 - 10 * xs.slice(0, i).filter((q) => q === x).length], { c: i === 7 ? 'pink' : 'blue', r: 4.5, o: turn(at(0), i, 8) })); g.line([[X(m), T], [X(m), 26]], { c: 'yellow', w: 2.5, o: at(0) }); g.text(`mean ${fix(m, 1)}`, [X(m), 16], { size: 12, c: 'yellow', o: at(0) });
      const hs = z.map(val), top = Math.max(3, ...hs.map(Math.abs)), neg = Math.min(0, ...hs), U = to(Math.min(-0.45 * top, neg), Math.max(top * 0.45, ...hs), 232, 112); g.line([[60, U(0)], [380, U(0)]], { c: 'soft', w: 1.5 }); hs.forEach((h, i) => { const y0 = Math.min(U(0), U(h)), t = Math.abs(U(h) - U(0)); g.rect(70 + 38 * i, y0, 28, t, { c: h < 0 ? 'red' : 'green', w: 0, fill: 0.75 }); if (Math.abs(h) > 0.05 * top) g.text(fix(h, 1), [84 + 38 * i, U(h) + (h < 0 ? 10 : -9)], { size: 11, o: during(w[0] + w[1] + w[2] + w[3], 0.9, 1) }); });
      const names = ['distance', 'squared', 'cubed', '4th power']; w.forEach((o, i) => g.text(names[i], [54, 96], { size: 13, bold: true, c: 'yellow', align: 'center', o: during(o, 0.5, 1) }));
      g.text(`skewness ${fix(avg(3), 1)}`, [110, 272], { size: 16, bold: true, c: avg(3) < 0 ? 'red' : 'green', o: at(3) }); g.text(`excess kurtosis ${fix(avg(4) - 3, 1)}`, [290, 272], { size: 16, bold: true, c: 'blue', o: at(5) });
    },
  },
  3.9: {
    title: 'An axis where doubling is one step',
    beats: [
      { say: 'Forty response times. Most crowd together on the left, and the rest trail off to the right.' },
      { say: 'On this axis 10 to 20 is a hair’s breadth, and 200 to 400 is wide. Yet both are the same change: twice as slow.' },
      { say: 'So bend the axis until each doubling has the same length. This is a log axis: 5, 50 and 500 are now evenly spaced.', move: 5 },
      { say: 'The tail is folded in, and the crowd is spread out. What looked skewed is now nearly even on both sides.' },
      { say: 'The order never changed, so the median goes along: the log of the median is the median of the logs.' },
      { say: 'Means do not go along. The average of the logs, turned back, is the geometric mean: 54 here. The ordinary mean is 76.' },
      { say: 'Bend the axis yourself, and move the pair, a time and its double. On which axis is their gap the same everywhere?' },
    ],
    controls: [{ id: 'm', label: 'plain to log', min: 0, max: 1, step: 0.02, value: 1, format: (m) => (m < 0.01 ? 'plain' : m > 0.99 ? 'log' : pct(m)) }, { id: 'x', label: 'time, ms', min: 5, max: 290, step: 5, value: 100 }],
    draw(g, at, v) {
      g.view(PIX, true); const m = at(6) > 0 ? mix(1, v.m, at(6)) : at(2), pos = (x) => 24 + 356 * mix(x / 620, (Math.log10(x) - 0.6) / 2.2, m), y = 196, plain = 1 - during(m, 0.2, 0.6), lg = during(m, 0.5, 0.95);
      g.line([[24, y], [380, y]], { c: 'soft', w: 1.5 }); [100, 200, 300, 400, 500, 600].forEach((x) => { g.line([[pos(x), y - 3], [pos(x), y + 3]], { c: 'soft', w: 1, o: plain }); g.text(String(x), [pos(x), y + 14], { size: 12, c: 'soft', o: plain }); }); [5, 10, 20, 50, 100, 200, 500].forEach((x) => { g.line([[pos(x), y - 3], [pos(x), y + 3]], { c: 'soft', w: 1, o: lg }); g.text(String(x), [pos(x), y + 14], { size: 12, c: 'soft', o: lg }); }); tag(g, 'ms', 380, y + 32, { align: 'right' });
      const seen = []; SPREAD.forEach((x, i) => { const p = pos(x), k = seen.filter((q) => Math.abs(q - p) < 9).length; seen.push(p); g.dot([p, y - 8 - 8.5 * Math.min(k, 13)], { c: 'blue', r: 4, o: turn(at(0), i, 40) * 0.85 }); });
      g.line(range(0, 100).map((i) => 0.6 + 0.022 * i).map((u) => [pos(10 ** u), y - 74 * Math.exp(-(((u - 1.73) / 0.42) ** 2) / 2)]), { c: 'green', w: 2, o: at(3) * (1 - at(4)), upto: at(3) }); const pair = (a, c, yy, o) => { g.line([[pos(a), yy], [pos(2 * a), yy]], { c, w: 5, o }); g.text(`${a} to ${2 * a}`, [clamp((pos(a) + pos(2 * a)) / 2, 44, 350), yy + 16], { size: 12, c, o }); }; const o1 = at(1) * (1 - at(4)); pair(10, 'pink', 242, o1); pair(200, 'yellow', 242, o1); pair(v.x, 'pink', 242, at(6));
      const md = quant(SPREAD, 0.5), gm = 10 ** mean(SPREAD.map(Math.log10)), am = mean(SPREAD), o4 = at(4); g.line([[pos(md), y], [pos(md), 60]], { c: 'green', w: 2.5, o: o4 }); g.text(`median ${fix(md, 0)}`, [pos(m > 0.5 ? Math.min(md, 54) : md) - 5, 58], { size: 13, bold: true, c: 'green', align: m > 0.5 ? 'right' : 'left', dx: m > 0.5 ? 0 : 60, o: o4 }); const o5 = at(5); g.line([[pos(gm), y], [pos(gm), 36]], { c: 'yellow', w: 2, dash: true, o: o5 }); g.text(`geometric mean ${fix(gm, 0)}`, [16, 22], { size: 13, bold: true, c: 'yellow', align: 'left', o: o5 }); g.line([[pos(am), y], [pos(am), 36]], { c: 'red', w: 2, dash: true, o: o5 }); g.text(`mean ${fix(am, 0)}`, [384, 22], { size: 13, bold: true, c: 'red', align: 'right', o: o5 });
    },
  },
  '3.10': {
    title: 'What each picture shows, and what it hides',
    beats: [
      { say: 'Sixty reaction times, one dot each. For a few dozen values this is hard to beat: nothing is hidden.' },
      { say: 'A histogram shows the shape at a glance, for any amount of data. But you chose the bins, and they can mislead.' },
      { say: 'A box plot is small, so many groups fit side by side. Look what it lost, though: the two separate groups are gone.' },
      { say: 'Take the smooth density curve and mirror it. That is a violin plot: as small as a box, and the two bulges are back.', move: 3.4 },
      { say: 'The staircase gives exact percentiles and needs no settings. Shape is harder to see: a gap is only a flat stretch.' },
      { say: 'So first ask what you want to know. Shape: histogram or violin. Many groups: boxes or violins. Exact percentiles: the staircase.' },
      { say: 'Bring the two groups together, and change the picture. Which of them notices last that there are two?' },
    ],
    controls: [{ id: 'k', label: 'picture', min: 1, max: 4, step: 1, value: 3, format: (k) => ['histogram', 'box plot', 'violin', 'staircase'][k - 1] }, { id: 'gap', label: 'gap between groups', min: 0, max: 40, step: 2, value: 20 }],
    draw(g, at, v) {
      g.view(PIX, true); const xs = twoHumps(at(6) > 0 ? Math.round(mix(28, v.gap, at(6))) : 28), X = to(10, 90, 24, 380), all = at(5) * (1 - at(6)), show = [1, 2, 3, 4].map((k) => Math.max(at(k) * (1 - (k < 4 ? at(k + 1) : at(5))), v.k === k ? at(6) : 0));
      const T = 74; ruler(g, X, T, [20, 40, 60, 80]); const seen = []; xs.forEach((x, i) => { const p = X(x), k = seen.filter((q) => Math.abs(q - p) < 6).length; seen.push(p); g.dot([p, T - 6 - 6 * k], { c: 'blue', r: 3, o: turn(at(0), i, 60) * 0.9 }); }); tag(g, 'ms', 380, 102, { align: 'right' });
      const put = (k, Z, y0, h, o, small) => { if (o < 0.02) return; if (k === 1) { const c = counts(xs, 10, 5, 16); bars(g, Z, y0, 10, 5, c.map((n) => (n / 14) * h * o), { c: 'yellow', o }); } else if (k === 2) boxPlot(g, Z, y0 - h / 2, small ? 20 : 40, boxOf(xs), 'green', o); else if (k === 3) { const f = smooth(xs, 3.4), r = range(0, 80).map((i) => 10 + i), s = (h * 0.5) / 0.05; g.poly([...r.map((x) => [Z(x), y0 - h / 2 - f(x) * s * o]), ...r.slice().reverse().map((x) => [Z(x), y0 - h / 2 + f(x) * s * o])], { c: 'pink', w: 2, fill: 0.35, o }); g.line([[Z(quant(xs, 0.25)), y0 - h / 2], [Z(quant(xs, 0.75)), y0 - h / 2]], { c: 'ink', w: 4, o }); g.dot([Z(quant(xs, 0.5)), y0 - h / 2], { c: 'yellow', r: 4, o }); } else { const s = sorted(xs), pts = [[Z(10), y0]]; s.forEach((x, i) => pts.push([Z(x), y0 - (i / 60) * h], [Z(x), y0 - ((i + 1) / 60) * h])); pts.push([Z(90), y0 - h]); g.line(pts, { c: 'red', w: 2.5, o, upto: small ? 1 : o }); } g.line([[Z(10), y0], [Z(90), y0]], { c: 'soft', w: 1, o }); };
      show.forEach((o, i) => { put(i + 1, X, 270, 140, o); g.text(['histogram', 'box plot', 'violin plot', 'empirical CDF'][i], [24, 122], { size: 14, bold: true, c: ['yellow', 'green', 'pink', 'red'][i], align: 'left', o }); });
      [1, 2, 3, 4].forEach((k, i) => { const x0 = i % 2 ? 214 : 24, y0 = i < 2 ? 184 : 276, o = turn(all, i, 4); put(k, to(10, 90, x0, x0 + 166), y0, 52, o, true); g.text(['shape', 'many groups', 'shape and groups', 'percentiles'][i], [x0, y0 - 62], { size: 12, c: ['yellow', 'green', 'pink', 'red'][i], align: 'left', o }); });
    },
  },
};
const many = (n) => Math.round(n).toLocaleString('en-GB');
function mixRed(t) { return t > 0.4 ? 'red' : 'pink'; }
