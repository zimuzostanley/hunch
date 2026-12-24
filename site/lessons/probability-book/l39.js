// Chapter 39: a triangle added two ways, paths counted twice, and a factorial as an area.
import { C, PIX, clamp, fix, range, tour } from './tools.js';

const HUES = ['blue', 'green', 'yellow', 'red'], fact = (n) => { let f = 1; for (let i = 2; i <= n; i++) f *= i; return f; };

export default {
  '39.1': {
    title: 'One triangle, added two ways',
    beats: [
      { say: 'Row 1 holds 1 to 6. Row 2 starts at 2, row 3 at 3. Add everything. By rows this is $\\sum_i \\sum_{j \\ge i} j$.' },
      { say: 'By rows it is a chore: 21, then 20, then 18. Every row is a new sum.' },
      { say: 'Look down the columns instead. In column 5 there is only the number 5, and it stands there five times.' },
      { say: 'So column $j$ gives $j \\cdot j$. The double sum is $1 + 4 + 9 + 16 + 25 + 36$. Same tiles, better order.' },
      { say: 'Choose the size. Put 1 in each tile instead: how many tiles are there, by rows and by columns?' },
    ],
    controls: [{ id: 'n', label: 'rows', min: 2, max: 8, step: 1, value: 6, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), n = end > 0 ? Math.round(tour(end, v.n, 3)) : 6, s = 32, X = (j) => 44 + (j - 1) * s, Y = (i) => 34 + (i - 1) * 28, cols = Math.max(at(2), end), rowSum = (i) => (n * (n + 1) - i * (i - 1)) / 2;
      range(1, n).forEach((i) => range(i, n).forEach((j) => { const o = clamp(at(0) * 9 - i - (j - i) / 6), hot = at(2) > 0 && at(3) <= 0 && end <= 0 ? (j === 5 ? 1 : 0.35) : 1; g.rect(X(j) - 14, Y(i) - 12, 28, 24, { c: cols > 0 ? HUES[j % 4] : HUES[i % 4], fill: 0.5, w: 1.2, o: o * hot }); g.text(String(j), [X(j), Y(i)], { size: 13.5, bold: true, c: 'ink', o: o * hot }); }));
      const rows = end > 0 ? 1 : at(1) * (1 - 0.7 * at(2)); if (rows > 0) range(1, n).forEach((i) => g.text(String(rowSum(i)), [X(n) + 40, Y(i)], { size: 14, bold: true, c: cols > 0 ? 'ink' : HUES[i % 4], o: end > 0 ? 1 : clamp(at(1) * 7 - i) * rows }));
      const c = Math.max(at(3), end); if (c > 0) range(1, n).forEach((j) => { const o = end > 0 ? 1 : clamp(at(3) * 7 - j); g.text(String(j * j), [X(j), Y(n) + 30], { size: 14, bold: true, c: HUES[j % 4], o }); }); if (at(2) > 0 && end <= 0) g.text('5 times', [X(5) - 54, Y(5)], { size: 12.5, bold: true, c: HUES[1], o: at(2) });
      const all = (n * (n + 1) * (2 * n + 1)) / 6; if (at(1) > 0 || end > 0) { g.text('total', [350, 30], { size: 12.5, c: 'soft' }); g.text(String(all), [350, 52], { size: 20, bold: true, c: 'ink' }); } if (end > 0) { g.text('tiles', [350, 100], { size: 12.5, c: 'soft' }); g.text(String((n * (n + 1)) / 2), [350, 122], { size: 20, bold: true, c: 'green' }); }
    },
  },
  '39.2': {
    title: 'Every path crosses the line once',
    beats: [
      { say: 'Walk from the bottom left to the top right, 8 steps, 4 of them to the right. A path is a choice of 4 steps out of 8.' },
      { say: 'Draw the line you reach after 4 steps. However you walk, you cross it at exactly one point.', move: 3 },
      { say: 'How many paths go through the marked point? Count the ways there and the ways on, and multiply.' },
      { say: 'Do this for each point on the line and add. That must be all paths: $\\sum_k \\binom{4}{k}\\binom{4}{4-k} = \\binom{8}{4}$.' },
      { say: 'Move the line. Each number changes. What does not, and why?' },
    ],
    controls: [{ id: 'm', label: 'line after steps', min: 1, max: 7, step: 1, value: 4, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), m = end > 0 ? Math.round(tour(end, v.m, 7)) : 4, X = (a) => 40 + a * 50, Y = (b) => 250 - b * 50, pts = range(0, Math.min(4, m)).filter((k) => m - k <= 4), line = Math.max(at(1), end);
      range(0, 4).forEach((i) => { g.line([[X(i), Y(0)], [X(i), Y(4)]], { c: 'soft', w: 1 }); g.line([[X(0), Y(i)], [X(4), Y(i)]], { c: 'soft', w: 1 }); });
      const way = (s) => { let a = 0, b = 0; const p = [[X(0), Y(0)]]; for (const c of s) { if (c === 'R') a++; else b++; p.push([X(a), Y(b)]); } return p; };
      const WAYS = ['RURRUURU', 'UURURRUR', 'RRUURUUR', 'URUURRRU', 'RRRUUURU'], show = at(1) > 0 ? Math.min(4, Math.floor(at(1) * 4.99)) : 0; if (at(2) <= 0 && end <= 0) g.line(way(WAYS[show]), { c: 'blue', w: 4, upto: at(1) > 0 ? clamp((at(1) * 5) % 1 * 1.6 + (at(1) >= 1 ? 1 : 0)) : at(0) });
      if (line > 0) { g.line([[X(Math.max(-0.3, m - 4.3)), Y(Math.min(4.3, m + 0.3))], [X(Math.min(4.3, m + 0.3)), Y(Math.max(-0.3, m - 4.3))]], { c: 'red', w: 2.4, dash: true, o: line }); pts.forEach((k) => g.dot([X(k), Y(m - k)], { c: 'red', r: 6, o: line })); }
      const through = at(2) * (1 - at(3)) * (end > 0 ? 0 : 1); if (through > 0) { range(0, 5).forEach((i) => g.line(way(['RUUU', 'URUU', 'UURU', 'UUUR'][i % 4] + ['RRRU', 'RRUR', 'RURR', 'URRR'][i % 4]), { c: i % 2 ? 'green' : 'blue', w: 3, o: 0.55 * through })); g.dot([X(1), Y(3)], { c: 'yellow', r: 9, o: through }); }
      const table = Math.max(at(3), end); if (at(2) > 0 && table <= 0) { g.text('there: 4 ways', [322, 110], { size: 13.5, c: 'ink', o: at(2) }); g.text('and on: 4 ways', [322, 134], { size: 13.5, c: 'ink', o: at(2) }); g.text('4 × 4 = 16', [322, 164], { size: 16, bold: true, c: 'yellow', o: at(2) }); }
      if (table > 0) { let sum = 0; pts.forEach((k, i) => { const a = C(m, k), b = C(8 - m, 4 - k), o = end > 0 ? 1 : clamp(at(3) * 6 - i); sum += a * b; const y = 80 + i * 26; g.text(`${a} × ${b}`, [300, y], { size: 14, c: 'ink', o }); g.text(String(a * b), [362, y], { size: 14, bold: true, c: 'yellow', o }); }); g.line([[270, 82 + pts.length * 26 - 14], [382, 82 + pts.length * 26 - 14]], { c: 'soft', w: 1.2, o: table }); g.text(String(sum), [362, 86 + pts.length * 26], { size: 17, bold: true, c: 'green', o: table }); g.text('paths', [306, 86 + pts.length * 26], { size: 14, c: 'ink', o: table }); }
    },
  },
  '39.3': {
    title: 'A factorial as an area',
    beats: [
      { say: 'The logarithm of $n!$ is a sum: $\\ln 1 + \\ln 2 + \\cdots + \\ln n$. Draw each term as a bar of width 1.' },
      { say: 'The curve $\\ln x$ runs through the tops. The area under it is easy: $n \\ln n - n + 1$.' },
      { say: 'The bars stick out a little above the curve. Slide those bits together: they fill about half of the last bar.', move: 3 },
      { say: 'So $\\ln n!$ is about $n \\ln n - n + \\frac{1}{2}\\ln n$ plus a constant. The constant turns out to be $\\ln \\sqrt{2\\pi}$.' },
      { say: 'Hence $n! \\approx \\sqrt{2\\pi n}\\,(n/e)^n$. Raise $n$. By how much is it off?' },
    ],
    controls: [{ id: 'n', label: 'n', min: 2, max: 20, step: 1, value: 10, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), n = end > 0 ? Math.round(tour(end, v.n, 18)) : 10, W = 320 / Math.max(9, n - 1), k = Math.min(1, 9.4 / Math.max(9, n - 1) + 0.25), H = 66 * k, B = 210, X = (x) => 34 + (x - 1) * W, Y = (y) => B - y * H;
      g.line([[30, B], [378, B]], { c: 'soft', w: 1.4 });
      range(2, n).forEach((j) => { const o = end > 0 ? 1 : clamp(at(0) * n - j + 2), L = Math.log(j); g.rect(X(j - 1), Y(L), W, L * H, { c: 'blue', fill: 0.35, w: 1, o }); if (n < 13 || j % 2 === 0) g.text(String(j), [X(j - 0.5), B + 13], { size: 11.5, c: 'soft', o }); });
      const c = Math.max(at(1), end); if (c > 0) { const pts = range(0, 100).map((i) => 1 + ((n - 1) * i) / 100).map((x) => [X(x), Y(Math.log(x))]); g.poly([[X(1), B], ...pts, [X(n), B]], { c: 'green', fill: 0.22 * c, w: 0 }); g.line(pts, { c: 'green', w: 2.8, upto: c }); }
      const p = Math.max(at(2), end); if (p > 0) range(2, n).forEach((j) => { const q = end > 0 ? 0 : clamp(p * (n + 2) - j), dx = q * (n - j) * W, bit = range(0, 8).map((i) => [X(j - 1 + i / 8) + dx, Y(Math.log(j - 1 + i / 8))]); g.poly([[X(j - 1) + dx, Y(Math.log(j))], [X(j) + dx, Y(Math.log(j))], ...bit.reverse()], { c: 'red', fill: 0.8 * p, w: 0 }); });
      if (at(2) > 0 && end <= 0) g.text('half of ln 10', [300, 30], { size: 13, bold: true, c: 'red', o: at(2) });
      const lf = Math.log(fact(n)), area = n * Math.log(n) - n + 1; if (end <= 0) { g.text(`bars ${fix(lf, 2)}`, [80, 252], { size: 14, bold: true, c: 'blue', o: at(0) }); g.text(`area ${fix(area, 2)}`, [186, 252], { size: 14, bold: true, c: 'green', o: at(1) }); g.text(`bits ${fix(lf - area, 2)}`, [298, 252], { size: 14, bold: true, c: 'red', o: at(2) }); if (at(3) > 0) g.text(`${fix(n * Math.log(n) - n, 2)} + ${fix(Math.log(n) / 2, 2)} + ${fix(Math.log(Math.sqrt(2 * Math.PI)), 2)} = ${fix(n * Math.log(n) - n + Math.log(2 * Math.PI * n) / 2, 2)}`, [200, 280], { size: 14.5, bold: true, c: 'yellow', o: at(3) }); }
      else { const st = Math.sqrt(2 * Math.PI * n) * (n / Math.E) ** n; g.text(`Stirling is ${fix(100 * (1 - st / fact(n)), 2)}% too small`, [200, 252], { size: 15, bold: true, c: 'yellow' }); g.text(`one over 12n is ${fix(100 / 12 / n, 2)}%`, [200, 278], { size: 13, c: 'ink' }); }
    },
  },
};
