// Chapter 4: correlation as signed rectangles, and what a narrow window does to it.
import { PIX, range, total, mean, sdOf, fix, to, memo, normals, during, mix, bell, Phi, through } from './kit.js';

// ---------- 4.1  Twenty-four points from a population with correlation rho.
const NC = 24;
const base = memo((s) => ({ u: normals(610 + s, NC), w: normals(1610 + s, NC) }));
const cloud = (s, rho) => { const { u, w } = base(s), x = u, y = u.map((v, i) => rho * v + Math.sqrt(1 - rho * rho) * w[i]), mx = mean(x), my = mean(y), sx = sdOf(x), sy = sdOf(y); return x.map((v, i) => [(v - mx) / sx, (y[i] - my) / sy]); };
// ---------- 4.2  A hundred and fifty applicants; score and grade correlate 0.7 in the population.
const NA = 150, RHO = 0.7;
const applicants = memo((s) => { const u = normals(730 + s, NA), w = normals(1730 + s, NA); return u.map((v, i) => [v, RHO * v + Math.sqrt(1 - RHO * RHO) * w[i]]); });
const corrOf = (p) => { if (p.length < 3) return 0; const mx = mean(p.map((q) => q[0])), my = mean(p.map((q) => q[1])); let a = 0, b = 0, c = 0; p.forEach(([x, y]) => { a += (x - mx) * (y - my); b += (x - mx) ** 2; c += (y - my) ** 2; }); return a / Math.sqrt(b * c); };
/** The variance of a standard normal kept only above c. */
const keptVar = (c) => { const lam = bell(c) / (1 - Phi(c)); return 1 + c * lam - lam * lam; };

export default {
  '4.1': {
    title: 'Correlation adds up signed rectangles',
    beats: [
      { say: 'Twenty-four requests: payload across, latency up. Do the two rise together, and how tightly?' },
      { say: 'Draw a line at each mean. They cross at the point of means and cut the plane into four quadrants.' },
      { say: 'A point above average in both, or below in both, spans a rectangle with the point of means. Count its area as positive.' },
      { say: 'A point above average in one and below in the other gets negative area. The average area, dividing by $n - 1$, is the covariance. Its sign says which kind wins, but its size changes with the units.' },
      { say: 'So measure both axes in SDs, as here: now the average area is the correlation $r$. The squares of $z_x - z_y$ add up to $2(n - 1)(1 - r)$, and a sum of squares is never negative. So $r$ cannot pass 1.' },
      { say: 'These points came from a population whose correlation is $\\rho$. Set $\\rho$ and draw fresh samples. How round is the cloud at 0.3? How far does $r$ stray from $\\rho$ with 24 points?' },
    ],
    controls: [{ id: 'rho', label: '$\\rho$', min: -0.95, max: 0.95, step: 0.05, value: 0.3 }, { id: 's', label: 'sample', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const rho = mix(0.7, v.rho, at(5)), pts = cloud(at(5) > 0.5 ? v.s : 1, rho), X = to(-3, 3, 40, 300), Y = to(-3, 3, 272, 28);
      g.line([[X(0), Y(-3)], [X(0), Y(3)]], { c: 'soft', w: 1.5, dash: true, o: at(1) }); g.line([[X(-3), Y(0)], [X(3), Y(0)]], { c: 'soft', w: 1.5, dash: true, o: at(1) });
      g.tex('\\bar x', [X(0) + 12, Y(-3) + 8], { size: 13, c: 'soft', o: at(1) }); g.tex('\\bar y', [X(-3) + 2, Y(0) - 12], { size: 13, c: 'soft', o: at(1) });
      let pos = 0, neg = 0;
      pts.forEach(([x, y], i) => { const good = x * y > 0, o = (good ? at(2) : at(3)) * during(good ? at(2) : at(3), i * 0.02, i * 0.02 + 0.5); if (good) pos += x * y; else neg -= x * y;
        g.rect(Math.min(X(0), X(x)), Math.min(Y(0), Y(y)), Math.abs(X(x) - X(0)), Math.abs(Y(y) - Y(0)), { c: good ? 'green' : 'red', w: 1, fill: 0.16, o }); });
      pts.forEach(([x, y], i) => g.dot([X(x), Y(y)], { c: 'ink', r: 3.4, o: during(at(0), i * 0.02, i * 0.02 + 0.4) }));
      const r = (pos - neg) / (NC - 1), x0 = 394;
      g.text(`agree  +${fix(pos, 1)}`, [x0, 40], { align: 'right', size: 12, c: 'green', o: at(2) }); g.text(`disagree  −${fix(neg, 1)}`, [x0, 58], { align: 'right', size: 12, c: 'red', o: at(3) });
      g.text(`sum  ${fix(pos - neg, 1)}`, [x0, 76], { align: 'right', size: 12, o: at(3) }); g.text(`÷ ${NC - 1}`, [x0, 94], { align: 'right', size: 12, c: 'soft', o: at(4) });
      g.text(`r = ${fix(r)}`, [x0, 116], { align: 'right', size: 15, bold: true, c: 'yellow', o: at(4) }); g.text(`ρ = ${fix(rho)}`, [x0, 138], { align: 'right', size: 13, c: 'soft', o: at(5) });
    },
  },
  '4.2': {
    title: 'A narrow window hides a real trend',
    beats: [
      { say: 'A hundred and fifty applicants: entrance score across, first-year grade up. Over all of them the two correlate at about 0.7.' },
      { say: 'The university admits only those who score 600 or more. Grades exist only for them, so the study sees only the right-hand slice.', move: 3.2 },
      { say: 'Among the admitted, $r$ is far lower. Read naively, the exam has stopped predicting grades.' },
      { say: 'Yet the line is the one that fits everybody, and the scatter of grades about it is as wide as ever.' },
      { say: '$r$ sets the rise along the line, across the window, against the scatter about it. A narrow window leaves little rise and all of the scatter. This is restriction of range.' },
      { say: 'Move the cutoff and draw fresh samples. The exact value for a very large population is shown beside. Where does $r$ fall below 0.4?' },
    ],
    controls: [{ id: 'cut', label: 'cutoff', min: 250, max: 700, step: 10, value: 500 }, { id: 's', label: 'sample', min: 1, max: 20, step: 1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true); const cut = through([200, 600, v.cut], [at(1), at(5)]), c = (cut - 500) / 100, pts = applicants(at(5) > 0.5 ? v.s : 1), X = to(-3, 3, 30, 290), Y = to(-3.2, 3.2, 262, 30), kept = pts.filter((p) => p[0] >= c);
      g.line([[X(-3), 262], [X(3), 262]], { c: 'soft', w: 1.5 }); [300, 400, 500, 600, 700].forEach((s) => g.text(String(s), [X((s - 500) / 100), 276], { size: 11, c: 'soft' })); g.text('score', [X(3) - 4, 250], { align: 'right', size: 11, c: 'soft' });
      if (cut > 205) g.rect(X(-3), 30, Math.max(0, X(Math.min(3, c)) - X(-3)), 232, { c: 'soft', w: 0, fill: 0.12, o: at(1) });
      g.line([[X(c), 30], [X(c), 262]], { c: 'yellow', w: 2, o: at(1) * (cut > 205 ? 1 : 0) });
      pts.forEach(([x, y], i) => g.dot([X(x), Y(y)], { c: x >= c ? 'green' : 'soft', r: 2.8, o: during(at(0), i * 0.004, i * 0.004 + 0.4) * (x >= c ? 1 : 0.55) }));
      const lineO = at(3), s = Math.sqrt(1 - RHO * RHO);
      g.line([[X(-3), Y(-3 * RHO)], [X(3), Y(3 * RHO)]], { c: 'red', w: 2, o: lineO }); [-1, 1].forEach((k) => g.line([[X(-3), Y(-3 * RHO + k * s)], [X(3), Y(3 * RHO + k * s)]], { c: 'red', w: 1, dash: true, o: lineO * 0.8 }));
      // the two parts of the spread of grades among those kept: along the line, and about it
      const sx = kept.length > 2 ? sdOf(kept.map((p) => p[0])) : 0, rise = RHO * sx, B = to(0, 1, 268, 150), bo = at(4);
      g.rect(318, B(rise), 22, 268 - B(rise), { c: 'red', w: 1, fill: 0.7, o: bo }); g.rect(352, B(s), 22, 268 - B(s), { c: 'blue', w: 1, fill: 0.7, o: bo });
      g.text('rise', [329, 282], { size: 11, c: 'red', o: bo }); g.text('scatter', [366, 282], { size: 11, c: 'blue', o: bo });
      const exact = (RHO * Math.sqrt(keptVar(c))) / Math.sqrt(1 - RHO * RHO + RHO * RHO * keptVar(c));
      g.text(`all 150: r = ${fix(corrOf(pts))}`, [394, 22], { align: 'right', size: 12, c: 'soft', o: at(0) });
      g.text(`kept ${kept.length}: r = ${fix(corrOf(kept))}`, [394, 42], { align: 'right', size: 13, bold: true, c: 'green', o: at(2) });
      g.text(`exact: ${fix(exact)}`, [394, 62], { align: 'right', size: 12, c: 'yellow', o: at(5) });
      void total; void range;
    },
  },
};
