// Chapter 15: the best guess is a curve of averages; and how two rates can both win and still lose together.
import { PIX, clamp, fix, memo, mix, normals, pool, range, tour } from './tools.js';

const CLOUD = memo(() => { const u = pool(1501), e = normals(1502, 260); return range(0, 259).map((i) => [2 * ((i + u[i]) / 260) - 1, clamp(e[i], -2.4, 2.4)]); });

export default {
  '15.1': {
    title: 'The best guess is a curve of averages',
    beats: [
      { say: 'Each dot is a pair. You must guess $Y$ and pay the square of your error. With no clue at all, the best single guess is the mean.' },
      { say: 'Now you are told $X$. Only the dots in that thin slice still matter, so guess their average.' },
      { say: 'Do that for every $X$. The averages trace a curve, $E[Y \\mid X]$. No rule built from $X$ costs less.' },
      { say: 'Suppose you may use only a straight line. The best one still beats the flat guess, but it misses where the curve bends.' },
      { say: 'The bars are the average costs. Even the curve leaves something: the spread inside each slice, which $X$ cannot explain.' },
      { say: 'Change the bend and the noise. When is the line as good as the curve? When does knowing $X$ hardly help?' },
    ],
    controls: [{ id: 'c', label: 'bend', min: -1.2, max: 1.2, step: 0.1, value: 1 }, { id: 'n', label: 'noise', min: 0.05, max: 0.8, step: 0.05, value: 0.25 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, v.c > 0 ? -0.6 : 0.9) : 1, s = end > 0 ? tour(end, v.n, v.n > 0.4 ? 0.1 : 0.6) : 0.25, m = (x) => 0.45 * x + 1.5 * c * (x * x - 1 / 3) * 0.9, P = CLOUD().map(([x, e]) => [x, m(x) + s * e]), X = (x) => 146 + x * 124, Y = (y) => 130 - y * 72, cy = (y) => clamp(Y(y), 6, 252);
      const n = P.length, mx = P.reduce((t, p) => t + p[0], 0) / n, my = P.reduce((t, p) => t + p[1], 0) / n, b = P.reduce((t, p) => t + (p[0] - mx) * (p[1] - my), 0) / P.reduce((t, p) => t + (p[0] - mx) ** 2, 0), cost = (f) => P.reduce((t, p) => t + (p[1] - f(p[0])) ** 2, 0) / n;
      const sx = mix(-0.85, 0.45, at(1)), on = at(1) * (1 - at(2)); g.line([[20, 254], [272, 254]], { c: 'soft', w: 1.2 }); g.text('X', [276, 266], { size: 13, c: 'soft' }); g.text('Y', [12, 14], { size: 13, c: 'soft' });
      g.rect(X(sx) - 11, 8, 22, 244, { c: 'yellow', w: 1, fill: 0.12, o: on }); P.forEach((p, i) => { const hit = Math.abs(p[0] - sx) < 11 / 124; g.dot([X(p[0]), cy(p[1])], { c: hit && on > 0 ? 'yellow' : 'ink', r: 2.2, o: clamp(at(0) * 320 - i) * (hit && on > 0 ? 1 : on > 0 ? 0.35 : 0.6) }); });
      g.line([[22, Y(my)], [270, Y(my)]], { c: 'blue', w: 3, upto: clamp(at(0) * 2 - 1), o: at(2) > 0 && !(at(3) > 0) ? 0.4 : 1 }); g.dot([X(sx), Y(m(sx))], { c: 'red', r: 6, o: on });
      const cv = at(2); g.line(range(0, 60).map((i) => { const x = -1 + i / 30; return [X(x), cy(m(x))]; }), { c: 'red', w: 3.5, upto: cv }); g.line([[X(-1), cy(my + b * (-1 - mx))], [X(1), cy(my + b * (1 - mx))]], { c: 'green', w: 3, upto: at(3) });
      const top = cost(() => my), rows = [['flat', top, 'blue', clamp(at(0) * 2 - 1)], ['line', cost((x) => my + b * (x - mx)), 'green', at(3)], ['curve', cost(m), 'red', at(2)]], H = 150 / Math.max(0.75, top), w = Math.max(at(4), end); g.text('cost', [340, 60], { size: 12, c: 'soft', o: clamp(at(0) * 2 - 1) });
      rows.forEach(([name, k, col, o], i) => { const x = 294 + i * 34, h = k * H * (w > 0 ? 1 : 0.999); g.rect(x, 240 - h, 26, h, { c: col, w: 0, fill: 0.75, o }); g.text(name, [x + 13, 254], { size: 12, c: col, o }); g.text(fix(k, 2), [x + 13, 232 - h], { size: 12, bold: true, c: col, o }); }); g.line([[290, 240 - cost(m) * H], [394, 240 - cost(m) * H]], { c: 'red', w: 1.2, dash: true, o: w }); g.text('what X cannot explain: the dashed level', [206, 284], { size: 12.5, c: 'red', o: w });
    },
  },
  '15.2': {
    title: 'Winning twice and losing overall',
    beats: [
      { say: 'Kidney stones, a real study. Treatment A on small stones: 81 of 87 cured. Draw an arrow: 87 across, and up by the cures beyond 60 in every 100. Steeper means a better cure rate.' },
      { say: 'Treatment B on small stones: 234 of 270. Its arrow is longer but less steep. A is better here.' },
      { say: 'Add the large stones, tip to tail: A cured 192 of 263, B cured 55 of 80. Again A’s leg is the steeper one.' },
      { say: 'Now look from start to finish. Both treated 350 people, yet B ends higher: 289 cured against 273. B wins overall.' },
      { say: 'Why? Large stones are harder. A walked most of its way on the shallow kind of leg, B on the steep kind. Doctors had sent the hard cases to A.' },
      { say: 'Give both the same mix of stones, that of all 700 patients. Now A ends higher. This is what would happen if everybody got A, or everybody B.' },
      { say: 'Set each one’s share of small stones. How far apart must they be before B wins?' },
    ],
    controls: [{ id: 'a', label: 'small stones for A, %', min: 0, max: 100, step: 5, value: 25 }, { id: 'b', label: 'small stones for B, %', min: 0, max: 100, step: 5, value: 75 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), O = [30, 268], k = 0.86, r = [[81 / 87, 192 / 263], [234 / 270, 55 / 80]], all = 357 / 700, wa = end > 0 ? tour(end, v.a, v.a > 50 ? 20 : 80) / 100 : mix(87 / 350, all, at(5)), wb = end > 0 ? tour(end, v.b, v.b > 50 ? 30 : 90) / 100 : mix(270 / 350, all, at(5)), P = (x, y) => [O[0] + x * k, O[1] - (y - 0.6 * x) * 2.1];
      g.line([O, [352, 268]], { c: 'soft', w: 1.2 }); g.line([O, [30, 8]], { c: 'soft', w: 1.2 }); g.text('patients', [350, 284], { size: 12, c: 'soft', align: 'right' }); g.text('cures beyond 60 in 100', [36, 14], { size: 12, c: 'soft', align: 'left' });
      const path = (w, [p, q], c, o1, o2) => { const n = 350 * w, M = P(n, n * p), E = P(350, n * p + (350 - n) * q); if (o1 > 0) g.arrow(O, mix(O, M, o1), { c, w: 3 }); if (o2 > 0) g.arrow(M, mix(M, E, o2), { c, w: 3 }); return [M, E]; };
      const [ma, ea] = path(wa, r[0], 'yellow', at(0), at(2)), [mb, eb] = path(wb, r[1], 'blue', at(1), at(2)), s = at(3); g.line([O, ea], { c: 'yellow', w: 2, dash: true, o: s, upto: s }); g.line([O, eb], { c: 'blue', w: 2, dash: true, o: s, upto: s });
      const A = wa * r[0][0] + (1 - wa) * r[0][1], B = wb * r[1][0] + (1 - wb) * r[1][1], apart = Math.abs(ea[1] - eb[1]) < 15 ? (15 - Math.abs(ea[1] - eb[1])) / 2 : 0, up = A >= B ? -1 : 1; g.text(`${fix(100 * A, 1)}%`, [ea[0] + 6, ea[1] + up * apart], { size: 13, bold: true, c: 'yellow', align: 'left', o: s }); g.text(`${fix(100 * B, 1)}%`, [eb[0] + 6, eb[1] - up * apart], { size: 13, bold: true, c: 'blue', align: 'left', o: s });
      g.text('small', [72, 40], { size: 12, c: 'soft', align: 'left', o: at(0) }); g.text('large', [128, 40], { size: 12, c: 'soft', align: 'left', o: at(2) }); [['A', 0, 'yellow', at(0), wa], ['B', 1, 'blue', at(1), wb]].forEach(([n, i, c, o, w]) => { const y = 58 + i * 18; g.text(n, [56, y], { size: 13, bold: true, c, o }); g.text(`${fix(100 * r[i][0], 1)}%`, [72, y], { size: 12.5, c, align: 'left', o }); g.text(`${fix(100 * r[i][1], 1)}%`, [128, y], { size: 12.5, c, align: 'left', o: at(2) }); });
      const m = Math.max(at(4), end); [[ma, 'yellow', wa], [mb, 'blue', wb]].forEach(([p, c]) => g.dot(p, { c, r: 6, o: m })); g.text(`share of small stones: A ${fix(100 * wa, 0)}%, B ${fix(100 * wb, 0)}%`, [36, 284], { size: 12, align: 'left', o: m });
    },
  },
};
