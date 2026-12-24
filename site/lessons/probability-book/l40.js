// Chapter 40: slope and area as each other's undoing; a round cloud made into an ellipse; directions that survive a matrix.
import { PIX, Phi, bell, clamp, fix, mix, normals, range, tour } from './tools.js';

const DATA = normals(4040, 440), S1 = 1.75, S2 = 0.6, TILT = Math.PI / 6;
const M = [[1.2, 0.6], [0.4, 1.0]], V1 = [3, 2], V2 = [1, -1];

export default {
  '40.1': {
    title: 'The slope of an area is a height',
    beats: [
      { say: 'Above, a density. Below, we record how much area lies to the left of the moving line.', move: 3.2 },
      { say: 'Push the line on by a small step. You add a thin strip. It is as high as the curve and as wide as the step.' },
      { say: 'So the lower curve climbs by height times step. Its slope is the height above. It is steep where the density is high.', move: 3 },
      { say: 'Hence the slope of the distribution function is the density. And a probability is a difference of two values below.' },
      { say: 'Move the line. Where is the lower curve steepest, and where does it hardly climb?' },
    ],
    controls: [{ id: 'x', label: 'x', min: -3, max: 3, step: 0.1, value: 0.5, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), x = end > 0 ? tour(end, v.x, -1.8) : at(3) > 0 ? 1 : at(2) > 0 ? mix(0.6, -1.6, Math.sin(Math.PI * at(2))) + 0.4 * at(2) : at(1) > 0 ? 0.6 : mix(-3, 0.6, at(0)), X = (t) => 200 + t * 56, B1 = 124, Y1 = (y) => B1 - y * 235, B2 = 262, Y2 = (y) => B2 - y * 106, xs = range(0, 100).map((i) => -3.2 + i * 0.064), upto = xs.filter((t) => t <= x);
      g.line([[X(-3.2), B1], [X(3.2), B1]], { c: 'soft', w: 1.2 }); g.line([[X(-3.2), B2], [X(3.2), B2]], { c: 'soft', w: 1.2 }); g.line([[X(-3.2), Y2(1)], [X(3.2), Y2(1)]], { c: 'soft', w: 0.8, dash: true }); g.text('1', [X(-3.2) - 9, Y2(1)], { size: 11.5, c: 'soft' });
      const from = at(3) > 0 && end <= 0 ? -1 : -3.2, fill = [from, ...xs.filter((t) => t > from && t < x), x]; g.poly([[X(from), B1], ...fill.map((t) => [X(t), Y1(bell(t))]), [X(x), B1]], { c: 'blue', fill: 0.4, w: 0 });
      g.line(xs.map((t) => [X(t), Y1(bell(t))]), { c: 'blue', w: 2.6 }); g.line([...upto, x].map((t) => [X(t), Y2(Phi(t))]), { c: 'green', w: 3 }); if (at(3) > 0 || end > 0) g.line(xs.map((t) => [X(t), Y2(Phi(t))]), { c: 'green', w: 2, o: 0.5 });
      g.line([[X(x), 20], [X(x), B2]], { c: 'red', w: 1.6, dash: true }); g.dot([X(x), Y2(Phi(x))], { c: 'red', r: 5 });
      if (at(1) > 0 && at(2) <= 0) { const h = 0.32 * at(1); g.poly([[X(x), B1], [X(x), Y1(bell(x))], [X(x + h), Y1(bell(x + h))], [X(x + h), B1]], { c: 'yellow', fill: 0.85, w: 1.4 }); g.line([[X(x), Y2(Phi(x))], [X(x + h), Y2(Phi(x))], [X(x + h), Y2(Phi(x + h))]], { c: 'yellow', w: 2.4 }); g.text('height × step', [X(x) + 84, 60], { size: 13, bold: true, c: 'yellow', o: at(1) }); }
      const s = Math.max(at(2), end); if (s > 0 && (at(3) <= 0 || end > 0)) { const d = 0.75, k = bell(x); g.line([[X(x - d), Y2(Phi(x) - d * k)], [X(x + d), Y2(Phi(x) + d * k)]], { c: 'yellow', w: 3 }); g.line([[X(x), B1], [X(x), Y1(k)]], { c: 'yellow', w: 4 }); g.text(`height ${fix(k, 2)}`, [x > 0.8 ? 70 : 330, 40], { size: 13.5, bold: true, c: 'yellow' }); g.text(`slope ${fix(k, 2)}`, x > 0.8 ? [70, 190] : [330, 226], { size: 13.5, bold: true, c: 'yellow' }); }
      if (at(3) > 0 && end <= 0) { const o = at(3); [[-1, 'F(a)'], [1, 'F(b)']].forEach(([t, n]) => { g.line([[X(t), Y2(Phi(t))], [X(-3.2), Y2(Phi(t))]], { c: 'yellow', w: 1.6, dash: true, o }); g.text(n, [X(-3.2) + 22, Y2(Phi(t)) - 9], { size: 12.5, c: 'yellow', o }); }); g.line([[X(-2.2), Y2(Phi(-1))], [X(-2.2), Y2(Phi(1))]], { c: 'red', w: 4, o }); g.text('0.68', [X(-1.8), Y2(0.5)], { size: 14, bold: true, c: 'red', o }); g.text('area 0.68', [200, 88], { size: 13, bold: true, c: 'ink', o }); }
    },
  },
  '40.2': {
    title: 'From a round cloud to a tilted one',
    beats: [
      { say: 'Two independent standard normal numbers make a round cloud. No direction is special.' },
      { say: 'Stretch it along the axes, by $\\sqrt{\\lambda_1}$ and $\\sqrt{\\lambda_2}$. The circle becomes an ellipse. Still no correlation.', move: 2.4 },
      { say: 'Now turn it. The two coordinates have become correlated, although nothing was added but a turn.', move: 2.4 },
      { say: 'Every covariance matrix is made this way: $\\Sigma = Q \\Lambda Q^\\top$. Its eigenvectors are the axes of the ellipse.' },
      { say: 'Look along any direction. Which one shows the largest variance, and what is the smallest?' },
    ],
    controls: [{ id: 'a', label: 'direction in degrees', min: 0, max: 180, step: 1, value: 75, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), s1 = mix(1, S1, Math.max(at(1), end)), s2 = mix(1, S2, Math.max(at(1), end)), t = TILT * Math.max(at(2), end), C = [142, 140], U = 38, to = ([a, b]) => { const x = s1 * a, y = s2 * b; return [x * Math.cos(t) - y * Math.sin(t), x * Math.sin(t) + y * Math.cos(t)]; }, P = ([x, y]) => [C[0] + U * x, C[1] - U * y];
      g.line([[C[0] - 132, C[1]], [C[0] + 132, C[1]]], { c: 'soft', w: 1 }); g.line([[C[0], C[1] - 128], [C[0], C[1] + 128]], { c: 'soft', w: 1 });
      const pts = range(0, 219).map((i) => to([DATA[2 * i], DATA[2 * i + 1]])).filter(([x, y]) => Math.abs(x) < 3.5 && Math.abs(y) < 3.4); pts.forEach((p, i) => g.dot(P(p), { c: 'blue', r: 2.3, o: 0.75 * clamp(at(0) * 4 - i / 73) })); g.line(range(0, 72).map((i) => P(to([Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)]))), { c: 'yellow', w: 2.8, o: at(0) });
      const ax = Math.max(at(3), end); if (ax > 0) { g.arrow(C, P(to([1, 0])), { c: 'red', w: 3.4, o: ax }); g.arrow(C, P(to([0, 1])), { c: 'green', w: 3.4, o: ax }); }
      const [a, b, d] = [s1 * s1 * Math.cos(t) ** 2 + s2 * s2 * Math.sin(t) ** 2, (s1 * s1 - s2 * s2) * Math.sin(t) * Math.cos(t), s1 * s1 * Math.sin(t) ** 2 + s2 * s2 * Math.cos(t) ** 2];
      if (end <= 0) { g.text('covariance matrix', [334, 60], { size: 12.5, c: 'soft', o: at(0) }); [[a, 308, 86], [b, 360, 86], [b, 308, 110], [d, 360, 110]].forEach(([x, u, w]) => g.text(fix(x, 2), [u, w], { size: 15, bold: true, c: x === b && Math.abs(b) > 0.005 ? 'red' : 'ink', o: at(0) })); if (at(1) > 0) { g.text(`stretched by ${fix(s1, 2)}`, [334, 156], { size: 12.5, c: 'ink', o: at(1) }); g.text(`and ${fix(s2, 2)}`, [334, 174], { size: 12.5, c: 'ink', o: at(1) }); } if (at(2) > 0) g.text(`turned by ${Math.round((t * 180) / Math.PI)}°`, [334, 200], { size: 12.5, c: 'ink', o: at(2) }); if (at(3) > 0) { g.text(`variance ${fix(s1 * s1, 2)}`, [334, 230], { size: 13, bold: true, c: 'red', o: at(3) }); g.text(`variance ${fix(s2 * s2, 2)}`, [334, 250], { size: 13, bold: true, c: 'green', o: at(3) }); } }
      else { const w = (tour(end, v.a, 30) * Math.PI) / 180, c = [Math.cos(w), Math.sin(w)], vr = a * c[0] ** 2 + 2 * b * c[0] * c[1] + d * c[1] ** 2; g.line([P([-3.3 * c[0], -3.3 * c[1]]), P([3.3 * c[0], 3.3 * c[1]])], { c: 'ink', w: 2 }); pts.filter((_, i) => i % 5 === 0).forEach(([x, y]) => { const k = x * c[0] + y * c[1]; g.dot(P([k * c[0], k * c[1]]), { c: 'ink', r: 2.4, o: 0.8 }); }); const bar = (u) => 296 + u * 24; g.text('variance along it', [336, 80], { size: 12.5, c: 'soft' }); g.text(fix(vr, 2), [336, 106], { size: 20, bold: true, c: 'ink' }); g.line([[296, 140], [378, 140]], { c: 'soft', w: 1.2 }); g.rect(296, 130, vr * 24, 20, { c: 'yellow', fill: 0.7, w: 0 }); g.line([[bar(s2 * s2), 122], [bar(s2 * s2), 158]], { c: 'green', w: 2.4 }); g.line([[bar(s1 * s1), 122], [bar(s1 * s1), 158]], { c: 'red', w: 2.4 }); g.text(fix(s2 * s2, 2), [bar(s2 * s2) + 4, 170], { size: 12, c: 'green' }); g.text(fix(s1 * s1, 2), [bar(s1 * s1) - 2, 170], { size: 12, c: 'red' }); }
    },
  },
  '40.3': {
    title: 'Directions that survive',
    beats: [
      { say: 'A matrix moves every arrow. Mostly it turns them as well. The white arrow goes to the yellow one.' },
      { say: 'Go round the circle. In two directions the yellow arrow lies on the same line as the white one.', move: 4.4 },
      { say: 'Along these it only stretches: by 1.6 on the red line and by 0.6 on the green one. These are its eigenvectors.' },
      { say: 'Apply it again and again. The green part fades and the red part grows. So the arrow leans to the red line.', move: 3.6 },
      { say: 'Choose the start. Is there one that never leans to the red line?' },
    ],
    controls: [{ id: 'a', label: 'start in degrees', min: 0, max: 180, step: 1, value: 100, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), C = [200, 146], U = 62, P = ([x, y]) => [C[0] + U * x, C[1] - U * y], go = ([x, y]) => [M[0][0] * x + M[0][1] * y, M[1][0] * x + M[1][1] * y], dir = (d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)], cut = (w) => { const k = Math.min(1, 2.9 / Math.abs(w[0] || 1e-9), 2 / Math.abs(w[1] || 1e-9)); return [w[0] * k, w[1] * k]; };
      g.line([[20, C[1]], [380, C[1]]], { c: 'soft', w: 0.8 }); g.line([[C[0], 18], [C[0], 274]], { c: 'soft', w: 0.8 }); g.line(range(0, 72).map((i) => P(dir(i * 5))), { c: 'soft', w: 1.4 });
      const lines = Math.max(at(2), end); const full = (w, c, o) => { const e = cut(w.map((z) => z * 99)); g.line([P(e.map((z) => -z)), P(e)], { c, w: 2, o: 0.7 * o, dash: true }); }; if (lines > 0) { full(V1, 'red', lines); full(V2, 'green', lines); g.text('× 1.6', [354, 76], { size: 14, bold: true, c: 'red', o: lines }); g.text('× 0.6', [352, 258], { size: 14, bold: true, c: 'green', o: lines }); }
      const deg = end > 0 ? tour(end, v.a, 150) : at(3) > 0 ? 125 : at(2) > 0 ? 33.69 : at(1) > 0 ? 80 + 313.69 * at(1) : 80, x = dir(deg), y = go(x);
      if (at(3) > 0 || end > 0) { const n = end > 0 ? 6 : Math.floor(6 * at(3)); let w = x; range(0, n).forEach((i) => { g.arrow(C, P(cut(w)), { c: i ? 'yellow' : 'ink', w: i ? 2.2 : 3, o: i ? 0.35 + (0.65 * i) / Math.max(1, n) : 1 }); w = go(w); }); g.text(`${n} times`, [64, 98], { size: 14, bold: true, c: 'yellow' }); }
      else { g.arrow(C, P(x), { c: 'ink', w: 3 }); g.arrow(C, P([mix(x[0], y[0], at(0)), mix(x[1], y[1], at(0))]), { c: 'yellow', w: 3, o: at(0) }); const turn = (Math.atan2(x[0] * y[1] - x[1] * y[0], x[0] * y[0] + x[1] * y[1]) * 180) / Math.PI, same = Math.abs(turn) < 2.5; g.text(same ? 'same line' : `turned by ${Math.round(Math.abs(turn))}°`, [68, 98], { size: 14, bold: true, c: same ? 'red' : 'yellow', o: at(0) }); }
    },
  },
};
