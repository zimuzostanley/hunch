// Chapter 30: a biased estimator that beats the unbiased one; then the largest value against twice the average.
import { PIX, clamp, fix, memo, mix, normals, range, tour, uniforms } from './tools.js';

const MU = 3, SD = 2.4, shots = memo(() => normals(14, 400));
const runs = memo((n) => { const u = uniforms(500 + n, 1500 * n); return range(0, 1499).map((i) => { let s = 0, m = 0; for (let j = 0; j < n; j++) { const x = u[i * n + j]; s += x; if (x > m) m = x; } return [(2 * s) / n, m]; }); });

export default {
  '30.1': {
    title: 'A small lean that pays',
    beats: [
      { say: 'The true value is 3. Each dot is one honest measurement: right on average, but with a wide spread.' },
      { say: 'How bad is it? Take the average squared distance from 3. Here it is all spread: 5.8.' },
      { say: 'Now multiply every measurement by 0.8. The dots crowd together, but around 2.4. The spread falls, and a lean appears.', move: 2 },
      { say: 'Spread² has fallen from 5.8 to 3.7. The lean adds only $0.6^2 = 0.36$. Together that is better.' },
      { say: 'Shrink further and the lean takes over. The best place is in between.', move: 3 },
      { say: 'Find the best factor yourself. Is the honest one, 1, ever the best?' },
    ],
    controls: [{ id: 'c', label: 'multiply by', min: 0, max: 1.2, step: 0.01, value: 0.75, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, 0.35) : at(4) > 0 ? mix(0.8, 0.05, at(4)) : mix(1, 0.8, at(2)), X = (x) => 74 + x * 32, z = shots(0);
      g.line([[X(-1.8), 96], [X(9.6), 96]], { c: 'soft', w: 1 }); range(0, 8).forEach((k) => g.text(String(k), [X(k), 110], { size: 11.5, c: 'soft' }));
      const n = Math.floor(at(0) * 160); for (let i = 0; i < n; i++) { const x = c * (MU + SD * z[i]); if (x > -1.8 && x < 9.6) g.dot([X(x), 88 - (i % 16) * 3.4], { c: 'blue', r: 2.4, o: 0.75 }); }
      g.line([[X(MU), 20], [X(MU), 100]], { c: 'green', w: 2.4 }); g.text('truth', [X(MU), 13], { size: 12, bold: true, c: 'green' }); if (c < 0.97 || c > 1.03) { g.line([[X(c * MU), 32], [X(c * MU), 100]], { c: 'red', w: 2, dash: true }); }
      const s2 = (c * SD) ** 2, b2 = ((1 - c) * MU) ** 2, o = at(1), Y = (y) => 268 - y * 13; const bar = (x, y0, y1, k, name, oo) => { g.rect(x, Y(y1), 34, Math.max(0, Y(y0) - Y(y1)), { c: k, w: 0, fill: 0.85, o: oo }); if (name) g.text(name, [x + 17, 282], { size: 11.5, c: 'soft', o: oo }); };
      g.line([[20, 268], [152, 268]], { c: 'soft', w: 1.2, o }); bar(26, 0, 5.76 * o, 'blue', 'honest', o); const p = at(2); if (p > 0) { bar(92, 0, s2, 'blue', 'yours', p); bar(92, s2, s2 + b2, 'red', '', p); g.text(fix(s2 + b2, 1), [109, Y(s2 + b2) - 9], { size: 12.5, bold: true, c: 'ink', o: p }); } g.text('5.8', [43, Y(5.76) - 9], { size: 12.5, bold: true, c: 'ink', o }); g.text('spread²', [56, 130], { size: 12, bold: true, c: 'blue', o }); g.text('+ lean²', [110, 130], { size: 12, bold: true, c: 'red', o: p });
      const q = Math.max(at(3), end); if (q > 0) { const U = (k) => 196 + k * 150, W = (y) => 268 - y * 12; g.line([[196, 268], [380, 268]], { c: 'soft', w: 1.2, o: q }); [0, 0.5, 1].forEach((k) => g.text(String(k), [U(k), 282], { size: 11.5, c: 'soft', o: q })); const all = range(0, 60).map((i) => i / 50), up = end > 0 || at(4) > 0 ? 1 : 0; const f = (k) => (k * SD) ** 2 + ((1 - k) * MU) ** 2; if (up) { const lo = end > 0 ? 0 : c; const L = all.filter((k) => k >= lo - 1e-9); g.line(L.map((k) => [U(k), W((k * SD) ** 2)]), { c: 'blue', w: 1.8 }); g.line(L.map((k) => [U(k), W(((1 - k) * MU) ** 2)]), { c: 'red', w: 1.8 }); g.line(L.map((k) => [U(k), W(f(k))]), { c: 'yellow', w: 2.8 }); } g.dot([U(c), W(f(c))], { c: 'yellow', r: 5, o: q }); g.dot([U(1), W(f(1))], { c: 'soft', r: 4, o: q }); g.text('average squared error', [286, 130], { size: 12, bold: true, c: 'yellow', o: q }); }
    },
  },
  '30.2': {
    title: 'The largest knows more than the average',
    beats: [
      { say: 'Tickets are numbered evenly from 0 up to an unknown end. You draw ten. Where does the row end?' },
      { say: 'One guess: twice the average. That is right on average, but look: it can fall below a ticket you hold.' },
      { say: 'The other guess: the largest ticket. It is always a little low. It can’t be anything else.' },
      { say: 'Repeat 1,500 times. The largest misses to one side only, but it stays much closer to the end.', move: 2 },
      { say: 'Now 40 tickets, 4 times as many. The average’s misses halve. The largest’s misses shrink to a quarter.', move: 2.4 },
      { say: 'Change the number of tickets. Is there a number for which the average is the better guide?' },
    ],
    controls: [{ id: 'n', label: 'tickets', min: 1, max: 60, step: 1, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), n = end > 0 ? Math.round(tour(end, v.n, 30)) : Math.round(mix(10, 40, at(4))), X = (x) => 30 + x * 215, R = runs(n), show = at(3) > 0 ? 1 - at(3) : 1, ten = uniforms(9, 10);
      g.line([[X(1), 34], [X(1), 262]], { c: 'green', w: 2.2, dash: true }); g.text('the end', [X(1), 22], { size: 12.5, bold: true, c: 'green' });
      if (show > 0) { g.line([[X(0), 96], [X(1.6), 96]], { c: 'soft', w: 1.4, o: show }); ten.forEach((t, i) => { const o = clamp(at(0) * 10 - i) * show; if (o > 0) g.dot([X(t), 96], { c: 'blue', r: 5.5, o }); }); const m = ten.reduce((a, b) => a + b) / 10, M = Math.max(...ten); const a = at(1), b = at(2); if (a > 0) { g.dot([X(m), 122], { c: 'red', r: 4, o: a * show }); g.arrow([X(m), 122], [X(m + m * a), 122], { c: 'red', w: 2.4, o: a * show }); g.text('average, doubled', [X(m), 142], { size: 12.5, bold: true, c: 'red', o: a * show }); } if (b > 0) { g.line([[X(M), 70], [X(M), 90]], { c: 'yellow', w: 3, upto: b, o: show }); g.text('largest', [X(M) - 6, 58], { size: 12.5, bold: true, c: 'yellow', o: b * show }); } }
      const s = at(3); if (s > 0) { const N = 64, box = (k) => { const c = Array(N).fill(0); R.forEach((p) => { const i = Math.floor((p[k] / 1.6) * N); if (i < N) c[i]++; }); return c; }; const err = (k) => Math.sqrt(R.reduce((t, p) => t + (p[k] - 1) ** 2, 0) / R.length); [[0, 'red', 'twice the average', 140], [1, 'yellow', 'the largest', 252]].forEach(([k, c, name, base]) => { const B = box(k), hi = Math.max(...B); B.forEach((x, i) => { if (x) g.rect(X((i / N) * 1.6), base - (x / hi) * 78 * s, (215 * 1.6) / N - 0.6, (x / hi) * 78 * s, { c, w: 0, fill: 0.85 }); }); g.line([[X(0), base], [X(1.6), base]], { c: 'soft', w: 1.2, o: s }); g.text(name, [X(0), base - 90], { size: 13, bold: true, c, o: s, align: 'left' }); g.text(`typical miss ${fix(100 * err(k), 1)}%`, [X(1.6), base - 90], { size: 12.5, c: 'ink', o: s, align: 'right' }); }); g.text(n === 1 ? '1 ticket' : `${n} tickets`, [330, 22], { size: 14, bold: true, c: 'ink', o: s }); }
    },
  },
};
