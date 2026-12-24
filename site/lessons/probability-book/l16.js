// Chapter 16: sorted points share out the line in equal mean gaps; and two uniforms make two normals.
import { PIX, bell, clamp, fix, memo, mix, pool, range, tour } from './tools.js';

const ROWS = memo((n) => { const u = pool(1600 + n); return range(0, 399).map((i) => range(0, n - 1).map((j) => u[(i * n + j) % u.length]).sort((a, b) => a - b)); });
const PAIRS = memo(() => { const u = pool(1621), v = pool(1622); return range(0, 599).map((i) => [u[i], v[i]]); });

/** The first coordinates of those pairs, counted in 18 bins of width 0.4 from -3.6. */
const BINS = memo(() => { const out = Array(18).fill(0); PAIRS().forEach(([a, b]) => { const k = Math.floor((Math.sqrt(-2 * Math.log(a)) * Math.cos(2 * Math.PI * b)) / 0.4) + 9; if (k >= 0 && k < 18) out[k]++; }); return out; });

export default {
  '16.1': {
    title: 'Sorted points share the line equally',
    beats: [
      { say: 'Drop 4 points on a line, anywhere, independently. They fall unevenly: some gaps are wide and some narrow.' },
      { say: 'Do it again and again, one row for each try. Colour the points by rank: first from the left, second, and so on.' },
      { say: 'Average each colour over many rows. The means sit at fifths of the line: 4 points make 5 gaps, and no gap is special.' },
      { say: 'So the last point falls short of the end by one gap on average. The largest value you see is too small a guess for the end.' },
      { say: 'In wartime, captured tanks were numbered 1, 2, 3, … up to an unknown $N$. The largest number seen, plus one average gap, is a guess that is right on average.' },
      { say: 'Change the number of points. Where is the mean of the last one? How many points before it is within a tenth of the end?' },
    ],
    controls: [{ id: 'n', label: 'points', min: 1, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, v.n > 6 ? 2 : 11)) : 4, R = ROWS(n), X = (u) => 30 + u * 340, COL = ['yellow', 'green', 'blue', 'pink', 'red', 'ink'], col = (j) => COL[j % 6], rows = end > 0 ? 18 : Math.max(1, Math.round(18 * at(1)));
      range(0, rows - 1).forEach((i) => { const y = 24 + i * 9.4; g.line([[X(0), y], [X(1), y]], { c: 'soft', w: 0.7, o: 0.6 }); R[i].forEach((u, j) => g.dot([X(u), y], { c: i === 0 && !(at(1) > 0) ? 'ink' : col(j), r: i === 0 && !(at(1) > 0) ? 5 : 3.2, o: i === 0 ? clamp(at(0) * (n + 1) - j) : 1 })); });
      const m = Math.max(at(2), end), k = end > 0 ? 400 : Math.max(18, Math.round(400 * at(2))), avg = range(0, n - 1).map((j) => R.slice(0, k).reduce((s, r) => s + r[j], 0) / k); g.line([[X(0), 226], [X(1), 226]], { c: 'ink', w: 2, o: m }); g.line([[X(0), 219], [X(0), 233]], { c: 'ink', w: 2, o: m }); g.line([[X(1), 219], [X(1), 233]], { c: 'ink', w: 2, o: m });
      avg.forEach((a, j) => { g.line([[X((j + 1) / (n + 1)), 216], [X((j + 1) / (n + 1)), 236]], { c: 'soft', w: 1.5, o: m }); g.dot([X(a), 226], { c: col(j), r: 7, o: m }); if (n < 7) g.text(`${j + 1}/${n + 1}`, [X((j + 1) / (n + 1)), 248], { size: 13, c: col(j), o: m }); }); g.text(`mean places over ${k} rows`, [X(0), 206], { size: 12, c: 'soft', align: 'left', o: m * (1 - at(4) + (end > 0 ? 1 : 0)) });
      const s = Math.max(at(3), end); g.line([[X(avg[n - 1]), 262], [X(1), 262]], { c: 'red', w: 3, o: s }); g.text(`one gap: ${fix(1 / (n + 1), 2)}`, [X(1), 276], { size: 13, bold: true, c: 'red', align: 'right', o: s }); const t = at(4) * (1 - (end > 0 ? 1 : 0)); if (t > 0) { g.text('largest seen', [X(0.8), 202], { size: 12, bold: true, c: 'pink', o: t }); g.arrow([X(0.8), 226], [mix(X(0.8), X(1), t), 226], { c: 'yellow', w: 3, o: t }); g.text('N', [X(1) + 14, 226], { size: 15, bold: true, c: 'yellow', o: t }); }
    },
  },
  '16.2': {
    title: 'Two uniforms make two normals',
    beats: [
      { say: 'A computer can only make uniform numbers. The normal has no simple formula to turn one of them into a bell. Take two at once: a point in a square.' },
      { say: 'Use $U_2$, the place across, as a turn. Uniform across becomes uniform round a circle.' },
      { say: 'Use $U_1$, the height, as a distance: $R = \\sqrt{-2 \\ln U_1}$. Its rule comes from rings: a ring further out is longer but carries less density.' },
      { say: 'Each point of the square now has its place in a round cloud. Read off its shadow on the horizontal axis.' },
      { say: 'The shadows make a bell, and so do the shadows on the upright axis. The two are independent, because the cloud is round.' },
      { say: 'Move one point through the square. Which part of the square makes the rare far points?' },
    ],
    controls: [{ id: 'a', label: '$U_1$ (distance)', min: 0.01, max: 0.99, step: 0.02, value: 0.25 }, { id: 'b', label: '$U_2$ (angle)', min: 0, max: 1, step: 0.02, value: 0.13 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), P = PAIRS(), t1 = Math.max(at(1), 0), t2 = Math.max(at(2), 0), S = 116, ox = 26, oy = 150, C = [268, 116], u = 27, SQ = (a, b) => [ox + b * S, oy - a * S], polar = (a, b, w1, w2) => { const r = mix(2, Math.sqrt(-2 * Math.log(a)), w2), th = 2 * Math.PI * b; return [C[0] + mix((b - 0.5) * 5.4, r * Math.cos(th), w1) * u, C[1] - mix(0, r * Math.sin(th), w1) * u]; };
      g.rect(ox, oy - S, S, S, { c: 'soft', w: 1.5, fill: 0.04 }); g.text('U₂', [ox + S / 2, oy + 14], { size: 13, c: 'yellow' }); g.text('U₁', [ox - 13, oy - S / 2], { size: 13, c: 'green' });
      P.forEach(([a, b], i) => { const o = clamp(at(0) * 700 - i); g.dot(SQ(a, b), { c: 'blue', r: 1.6, o: o * 0.8 }); if (t1 > 0) { const [x, y] = polar(a, b, t1, t2); if (x > 150 && x < 396 && y > 4 && y < 232) g.dot([x, y], { c: 'blue', r: 1.6, o: 0.75 * clamp(t1 * 3) }); } });
      g.line([[C[0] - 116, C[1]], [C[0] + 116, C[1]]], { c: 'soft', w: 1, o: t1 }); g.line([[C[0], 8], [C[0], 224]], { c: 'soft', w: 1, o: t1 });
      const sh = Math.max(at(3), 0), h = Math.max(at(4), 0), W = 0.4, bins = BINS(); if (sh > 0) { P.slice(0, 200).forEach(([a, b]) => { const [x, y] = polar(a, b, 1, 1); if (x > 150 && x < 396 && y < 232) g.dot([x, mix(y, 238, sh)], { c: 'yellow', r: 1.5, o: 0.7 * (1 - h) }); }); bins.forEach((n, k) => { if (Math.abs(k - 8.5) < 9) g.rect(C[0] + (k - 9) * W * u + 0.5, 292 - (n / P.length / W) * 118 * h, W * u - 1, (n / P.length / W) * 118 * h, { c: 'yellow', w: 0, fill: 0.55, o: h }); }); g.line(range(-42, 42).map((i) => [C[0] + (i / 10) * u, 292 - bell(i / 10, 0, 1) * 118]), { c: 'red', w: 2.5, upto: h }); }
      if (end > 0) { const a = tour(end, v.a, v.a > 0.5 ? 0.03 : 0.9), b = tour(end, v.b, v.b > 0.5 ? 0.1 : 0.85), q = SQ(a, b), p = polar(clamp(a, 0.004, 1), b, 1, 1), r = Math.sqrt(-2 * Math.log(a)); g.dot(q, { c: 'red', r: 6 }); g.line([C, p], { c: 'red', w: 2 }); g.dot(p, { c: 'red', r: 6 }); g.line([p, [p[0], 236]], { c: 'red', w: 1.2, dash: true }); g.text(`distance ${fix(r, 2)}`, [14, 196], { size: 13, c: 'green', align: 'left' }); g.text(`angle ${Math.round(360 * b)}°`, [14, 216], { size: 13, c: 'yellow', align: 'left' }); g.text(`Z₁ = ${fix(r * Math.cos(2 * Math.PI * b), 2)}`, [14, 242], { size: 14, bold: true, c: 'red', align: 'left' }); g.text(`Z₂ = ${fix(r * Math.sin(2 * Math.PI * b), 2)}`, [14, 262], { size: 14, bold: true, c: 'red', align: 'left' }); }
    },
  },
};
