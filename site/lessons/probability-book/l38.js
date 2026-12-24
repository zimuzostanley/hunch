// Chapter 38: one guess for each group; and a segment reached through slivers of different shapes.
import { PIX, fix, mix, normals, range, tour, uniforms } from './tools.js';

const NOISE = normals(3838, 60), GROUPS = [[168, 5], [175, 6], [184, 7]].map(([m, s], j) => NOISE.slice(j * 20, j * 20 + 20).map((z) => m + s * z));
const avg = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length, MEANS = GROUPS.map(avg), VAR = GROUPS.map((g, j) => avg(g.map((x) => (x - MEANS[j]) ** 2)));

const DOTS = uniforms(383, 900), N = 220;

export default {
  '38.1': {
    title: 'One guess for the whole group',
    beats: [
      { say: 'Three groups of people, by shoe size. Each dot is a height. You learn the shoe size and must guess the height.' },
      { say: 'All you know is the group. So everyone in it gets the same guess. Try 170 for the middle one.' },
      { say: 'Move the guess and watch the mean squared error on the right. It is a bowl. Its lowest point is the group mean.', move: 3.6 },
      { say: 'At the bottom an error is left: the spread inside the group. Move $c$ away from the mean, and exactly $c^2$ comes on top.', move: 2.6 },
      { say: 'Do this for each group. The three means together are $E[Y \\mid X]$, the best guess that shoe size allows.' },
      { say: 'Choose the guess. Which part of the error can you do something about?' },
    ],
    controls: [{ id: 'g', label: 'guess for size 9', min: 160, max: 190, step: 0.5, value: 180, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), M = MEANS[1], p2 = at(2), sw = p2 < 0.5 ? mix(170, 187, p2 * 2) : mix(187, M, p2 * 2 - 1), G = end > 0 ? tour(end, v.g, 163) : at(4) > 0 ? M : at(3) > 0 ? M + 7 * Math.sin(Math.PI * at(3)) : p2 > 0 ? sw : 170, B = 250, Y = (h) => B - (h - 152) * 4.6, X = (j) => 66 + j * 62;
      g.line([[34, B], [212, B]], { c: 'soft', w: 1.4 }); [160, 170, 180, 190, 200].forEach((h) => { g.text(String(h), [18, Y(h)], { size: 11.5, c: 'soft' }); g.line([[34, Y(h)], [212, Y(h)]], { c: 'soft', w: 0.6, o: 0.4 }); });
      GROUPS.forEach((d, j) => { d.forEach((h, i) => g.dot([X(j) + ((i * 7) % 20) * 1.9 - 18, Y(h)], { c: j === 1 ? 'blue' : at(4) > 0 || at(1) <= 0 ? 'blue' : 'soft', r: 3, o: Math.min(1, Math.max(0, at(0) * 3 - i / 10)) })); g.text(`size ${8 + j}`, [X(j), B + 15], { size: 12, c: 'ink' }); });
      if (at(1) > 0) { g.line([[X(1) - 26, Y(G)], [X(1) + 26, Y(G)]], { c: 'yellow', w: 4, o: at(1) }); g.text(fix(G, 1), [X(1), 283], { size: 13, bold: true, c: 'yellow', o: at(1) }); }
      if (at(4) > 0) [0, 2].forEach((j) => { g.line([[X(j) - 26, Y(MEANS[j])], [X(j) - 26 + 52 * at(4), Y(MEANS[j])]], { c: 'yellow', w: 4 }); g.text(fix(MEANS[j], 1), [X(j), 283], { size: 13, bold: true, c: 'yellow', o: at(4) }); });
      const o = at(1), U = (h) => 238 + (h - 160) * 4.8, V = (e) => B - e * 0.62, err = VAR[1] + (G - M) ** 2; if (o > 0) { g.line([[238, B], [384, B]], { c: 'soft', w: 1.4, o }); g.line([[238, B], [238, 40]], { c: 'soft', w: 1.4, o }); g.text('mean squared error', [306, 24], { size: 12, c: 'soft', o }); [160, 170, 180, 190].forEach((h) => g.text(String(h), [U(h), B + 15], { size: 11.5, c: 'soft', o }));
        const curve = Math.max(p2, end); if (curve > 0) g.line(range(0, 80).map((i) => 160 + (i * 30) / 80).filter((h) => VAR[1] + (h - M) ** 2 < 330).map((h) => [U(h), V(VAR[1] + (h - M) ** 2)]), { c: 'ink', w: 2.4, upto: curve });
        const parts = Math.max(at(3), end); if (parts > 0) { g.rect(U(G) - 5, V(VAR[1]), 10, B - V(VAR[1]), { c: 'blue', fill: 0.7, w: 0, o: parts }); g.rect(U(G) - 5, V(Math.min(err, 330)), 10, V(VAR[1]) - V(Math.min(err, 330)), { c: 'red', fill: 0.8, w: 0, o: parts }); g.text(`spread ${fix(VAR[1], 0)}`, [288, 283], { size: 12.5, bold: true, c: 'blue', o: parts }); g.text(`+ ${fix((G - M) ** 2, 0)}`, [348, 283], { size: 12.5, bold: true, c: 'red', o: parts }); }
        if (err < 330) g.dot([U(G), V(err)], { c: 'yellow', r: 6, o }); }
    },
  },
  '38.2': {
    title: 'How you close in on a line matters',
    beats: [
      { say: 'A point is uniform in a disc. You learn that it lies on the marked radius. How far from the centre is it?' },
      { say: 'This has probability 0. So take a thin wedge around the radius instead, and make it thinner and thinner.', move: 3.4 },
      { say: 'A wedge has more room far out. However thin it gets, the bars stay the same: they grow with the distance.' },
      { say: 'Now take a thin strip instead. It has the same room everywhere, and the distance is uniform.', move: 3.4 },
      { say: 'Same radius, two answers. So “given the radius” means nothing until you say how you close in on it.' },
      { say: 'Choose how the sliver widens, from strip to wedge to horn. Can you get a mean distance of three quarters?' },
    ],
    controls: [{ id: 'k', label: 'widening', min: 0, max: 3, step: 0.1, value: 1, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), both = at(4), thin = end > 0 ? 0.16 : at(3) > 0 ? mix(0.34, 0.05, at(3)) : at(2) > 0 ? 0.05 + 0.32 * Math.sin(Math.PI * at(2)) : mix(0.42, 0.05, at(1)), k = end > 0 ? tour(end, v.k, 0) : at(3) > 0 ? 0 : 1, C = [112, 142], R = 100, half = (x, kk) => Math.min(thin * x ** kk, Math.sqrt(Math.max(0, 1 - x * x))), on = Math.max(at(1), end);
      g.line(range(0, 80).map((i) => [C[0] + R * Math.cos((i * Math.PI) / 40), C[1] - R * Math.sin((i * Math.PI) / 40)]), { c: 'soft', w: 2 });
      if (on <= 0) range(0, 299).forEach((i) => { const d = Math.sqrt(DOTS[i]), a = 2 * Math.PI * DOTS[i + 300]; if (i < 300 * at(0)) g.dot([C[0] + R * d * Math.cos(a), C[1] - R * d * Math.sin(a)], { c: 'blue', r: 2.2, o: 0.7 }); });
      const xs = range(0, 40).map((i) => i / 40), shape = (kk, c, o) => g.poly([...xs.map((x) => [C[0] + R * x, C[1] - R * half(x, kk)]), ...[...xs].reverse().map((x) => [C[0] + R * x, C[1] + R * half(x, kk)])], { c, fill: 0.28 * o, w: 1.4, o });
      if (on > 0) { shape(k, k === 0 ? 'yellow' : 'green', on); if (both > 0 && end <= 0) shape(1, 'green', both); }
      g.line([C, [C[0] + R, C[1]]], { c: 'red', w: 2.6 }); g.dot(C, { c: 'ink', r: 3 });
      const far = range(0, N - 1).map((i) => ((i + DOTS[i]) / N) ** (1 / (k + 1))); if (on > 0) far.forEach((x, i) => { if (i % 2 === 0) g.dot([C[0] + R * x, C[1] - R * half(x, k) * (2 * DOTS[i + 300] - 1)], { c: 'ink', r: 1.8, o: 0.85 * on }); });
      const X = (x) => 240 + x * 138, B = 232, bars = (kk, c, o, from) => { const n = 10; range(0, n - 1).forEach((i) => { const s = ((i + 1) / n) ** (kk + 1) - (i / n) ** (kk + 1), h = s * n * 45 * from; g.rect(X(i / n), B - h, 12.8, h, { c, fill: 0.55 * o, w: 1, o }); }); };
      if (on > 0) { g.line([[240, B], [380, B]], { c: 'soft', w: 1.4 }); g.text('distance from the centre', [310, B + 30], { size: 12, c: 'soft' }); g.text('0', [240, B + 13], { size: 11.5, c: 'soft' }); g.text('1', [378, B + 13], { size: 11.5, c: 'soft' }); bars(k, k === 0 ? 'yellow' : 'green', 1, end > 0 || at(3) > 0 ? 1 : on); if (both > 0 && end <= 0) bars(1, 'green', both, 1); const m = (k + 1) / (k + 2); g.line([[X(m), B], [X(m), 40]], { c: 'red', w: 2, dash: true }); g.text(`mean ${fix(m, 2)}`, [X(m) - (m > 0.7 ? 14 : 0), 28], { size: 13.5, bold: true, c: 'red' }); if (both > 0 && end <= 0) { g.line([[X(2 / 3), B], [X(2 / 3), 60]], { c: 'red', w: 2, dash: true, o: both }); g.text('and 0.67', [X(2 / 3) + 22, 50], { size: 13.5, bold: true, c: 'red', o: both }); } }
      const name = end > 0 ? (k < 0.05 ? 'strip' : Math.abs(k - 1) < 0.05 ? 'wedge' : k > 1 ? 'horn' : 'between strip and wedge') : both > 0 ? 'strip and wedge' : at(3) > 0 ? 'strip' : on > 0 ? 'wedge' : 'one radius'; g.text(name, [112, 276], { size: 14, bold: true, c: 'ink' });
    },
  },
};
