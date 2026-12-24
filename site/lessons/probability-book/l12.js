// Chapter 12: one bell for every normal, and how fast its tails vanish.
import { PIX, Phi, bell, during, fix, mix, range, tour } from './tools.js';

const lg = (x) => Math.log10(x), tailLog = (z) => (z < 5 ? lg(2 * (1 - Phi(z))) : -(z * z) / 2 / Math.LN10 + lg(2 / (z * Math.sqrt(2 * Math.PI))) + lg(1 - 1 / (z * z)));

export default {
  '12.1': {
    title: 'One bell, slid and stretched',
    beats: [
      { say: 'Two exams, both normal. In the first, the mean is 50 and the standard deviation 10. In the second, the mean is 70 and the standard deviation 5.' },
      { say: 'Where can you see the standard deviation? Follow the curve down from the top. It is a dome at first, then bends the other way. The bend is exactly one $\\sigma$ from the mean.' },
      { say: 'The second bell is half as wide, so it must be twice as tall: both areas are 1.' },
      { say: 'Slide each mean to 0, then divide by its own $\\sigma$. Now they are the same curve. That is all $z = \\frac{x - \\mu}{\\sigma}$ does.' },
      { say: 'So a mark of 65 in the first and 77.5 in the second are equally good: both are 1.5 standard deviations up, with 6.7% of people above.' },
      { say: 'Move the mark. How far up must it be to beat 97.5% of people? Why is the answer the same number of $\\sigma$ for every normal?' },
    ],
    controls: [{ id: 'z', label: 'standard deviations up', min: -3, max: 3, step: 0.05, value: 1.5 }, { id: 's', label: 'spread of the second exam', min: 4, max: 14, step: 0.5, value: 5 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), z = end > 0 ? tour(end, v.z, v.z > 0 ? -1 : 2) : 1.5, s2 = end > 0 ? v.s : 5, back = at(4), std = at(3) * (1 - back), X = (x) => 30 + (x - 15) * 4, Z = (x) => 200 + x * 55, base = 236;
      const curve = (m, s, c, o) => { const pts = range(0, 120).map((i) => { const t = -3.6 + (7.2 * i) / 120, x = m + t * s; return [mix(X(x), Z(t), std), base - mix(Math.min(222, (bell(t) * 2100) / s), bell(t) * 400, std)]; }).filter((p) => p[0] > 2 && p[0] < 398); g.line(pts, { c, w: 3, upto: at(0), o }); };
      g.line([[10, base], [390, base]], { c: 'soft', w: 1.4 }); range(2, 10).forEach((k) => g.text(String(k * 10), [X(k * 10), base + 14], { size: 12, c: 'soft', o: 1 - std })); range(-3, 3).forEach((k) => g.text(fix(k, 0), [Z(k), base + 14], { size: 12, c: 'soft', o: std })); g.text('marks', [386, base + 32], { size: 12, c: 'soft', align: 'right', o: 1 - std }); g.text('standard deviations from the mean', [386, base + 32], { size: 12, c: 'soft', align: 'right', o: std });
      const shade = (m, s, c) => { if (back <= 0) return; const pts = range(0, 60).map((i) => { const t = z + ((3.7 - z) * i) / 60; return [X(m + t * s), base - Math.min(222, (bell(t) * 2100) / s)]; }).filter((p) => p[0] < 398); if (pts.length > 1) g.poly([[X(m + z * s), base], ...pts, [pts.at(-1)[0], base]], { c, fill: 0.4, w: 0, o: back }); }; shade(50, 10, 'blue'); shade(70, s2, 'pink');
      curve(50, 10, 'blue', 1); curve(70, s2, 'pink', 1);
      const mo = at(2) * (1 - at(3)); if (mo > 0 && mo < 1) curve(mix(50, 70, mo), mix(10, 5, mo), 'yellow', 1);
      const bend = at(1) * (1 - at(3)); [[50, 10, 'blue'], [70, 5, 'pink']].forEach(([m, s, c]) => { const h = (bell(1) * 2100) / s; [-1, 1].forEach((d) => g.dot([X(m + d * s), base - h], { c: 'yellow', r: 5, o: bend })); g.line([[X(m), base - h], [X(m + s), base - h]], { c: 'yellow', w: 2, o: bend }); g.line([[X(m), base], [X(m), base - (bell(0) * 2100) / s]], { c, w: 1.2, dash: true, o: Math.max(bend, at(2) * (1 - at(3))) }); g.text(`σ = ${s}`, s === 10 ? [X(m) + 4, base - h + 13] : [X(m + s) + 10, base - h - 6], { size: s === 10 ? 11.5 : 13, c: 'yellow', align: 'left', o: bend }); });
      g.text('first exam', [16, 18], { size: 13, c: 'blue', align: 'left' }); g.text('second exam', [16, 38], { size: 13, c: 'pink', align: 'left' });
      if (back > 0) { [[50, 10, 'blue', 18], [70, s2, 'pink', 38]].forEach(([m, s, c, y]) => g.text(`${fix(m + z * s, 1)}`, [102, y], { size: 14, bold: true, c, align: 'left', o: back })); g.text(`z = ${fix(z, 2)}`, [386, 18], { size: 15, bold: true, c: 'yellow', align: 'right', o: back }); g.text(`above: ${fix(100 * (1 - Phi(z)), 1)}%`, [386, 40], { size: 14, align: 'right', o: back }); }
    },
  },
  '12.2': {
    title: 'How thin is a thin tail?',
    beats: [
      { say: 'How often is a normal value more than $k$ standard deviations from the mean? For $k = 1, 2, 3$: about 1 in 3, 1 in 22, 1 in 370. On this scale the bars soon vanish.' },
      { say: 'So change the scale: each step down is ten times rarer. Now we can see further out, and the points fall away faster and faster.' },
      { say: 'The reason is the square in $e^{-z^2/2}$. Going from 1 to 2 costs a factor of about 7. Going from 9 to 10 costs about 15,000.' },
      { say: 'On 19 October 1987 the American market fell about 20% in a day. With a daily spread near 1%, a normal model gives that a chance near $10^{-88}$.' },
      { say: 'Days when it did happen say the model is wrong, not that we were unlucky. A tail like $\\frac{1}{z^3}$ falls in a gentle curve, and makes such days merely rare.' },
      { say: 'Slide $k$ and compare the two. Where do they part company? What would you conclude from one 8σ day in thirty years?' },
    ],
    controls: [{ id: 'k', label: 'standard deviations', min: 1, max: 20, step: 0.5, value: 8 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), log = at(1), far = Math.max(at(3), end), deep = mix(16, 92, far), X = (k) => 52 + k * mix(mix(74, 32, log), 16, far), Y = (l) => 34 + (-l / deep) * 226, lin = 1 - log;
      if (lin > 0) { [1, 2, 3, 4].forEach((k, i) => { const p = 2 * (1 - Phi(k)), o = during(at(0), i / 6, (i + 2) / 6) * lin; g.rect(X(k) - 18, 250 - p * 560, 36, p * 560, { c: 'blue', w: 0, fill: 0.8, o }); g.text(k < 4 ? `1 in ${fix(1 / p, 0)}` : '1 in 16,000', [X(k), 238 - p * 560], { size: 12, c: 'yellow', o }); g.text(String(k), [X(k), 266], { size: 13, c: 'soft', o }); }); g.line([[40, 250], [390, 250]], { c: 'soft', w: 1.2, o: lin }); }
      if (log > 0) {
        const step = far > 0.5 ? 20 : 5; range(0, Math.floor(deep / step)).forEach((i) => { g.line([[52, Y(-i * step)], [390, Y(-i * step)]], { c: 'faint', w: 1, o: log }); g.tex(i ? `10^{-${i * step}}` : '1', [46, Y(-i * step)], { size: 12, c: 'soft', align: 'right', o: log }); }); (far > 0.5 ? [5, 10, 15, 20] : [2, 4, 6, 8]).forEach((k) => g.text(String(k), [X(k), 276], { size: 12, c: 'soft', o: log })); g.text('standard deviations from the mean', [390, 292], { size: 12, c: 'soft', align: 'right', o: log });
        const top = mix(8, 20, far); g.line(range(0, 100).map((i) => { const k = 0.7 + ((top - 0.7) * i) / 100; return [X(k), Y(tailLog(k))]; }), { c: 'blue', w: 3, upto: log }); g.text('normal', [X(top * 0.52) - 10, Y(tailLog(top * 0.55)) + 12], { size: 13, c: 'blue', align: 'right', o: log });
        const st = at(2) * (1 - far); [[1, 2, '÷7'], [5, 6, '÷290'], [7, 8, '÷2,000']].forEach(([a, b, s], i) => { const o = during(at(2), i / 4, (i + 1.5) / 4) * st; g.line([[X(a), Y(tailLog(a))], [X(b), Y(tailLog(a))], [X(b), Y(tailLog(b))]], { c: 'red', w: 2, o }); g.text(s, [X(b) + 6, Y((tailLog(a) + tailLog(b)) / 2)], { size: 13, bold: true, c: 'red', align: 'left', o }); });
        const crash = at(3) * (1 - end); g.dot([X(20), Y(tailLog(20))], { c: 'red', r: 6, o: crash }); g.text('19 October 1987', [X(20) - 12, Y(tailLog(20)) - 4], { size: 13, c: 'red', align: 'right', o: crash });
        const fat = Math.max(at(4), end); g.line(range(0, 100).map((i) => { const k = 1 + (19 * i) / 100; return [X(k), Y(lg(0.32 / k ** 3))]; }), { c: 'yellow', w: 3, upto: end > 0 ? 1 : at(4), o: fat }); const at20 = end > 0 && tour(end, v.k, v.k > 10 ? 3 : 18) > 12; g.text('a tail like 1/z³', [at20 ? X(tour(end, v.k, v.k > 10 ? 3 : 18)) - 10 : X(20), Y(lg(0.32 / 8000)) + 18], { size: 13, c: 'yellow', align: 'right', o: fat });
        if (end > 0) { const k = tour(end, v.k, v.k > 10 ? 3 : 18), a = tailLog(k), b = lg(0.32 / k ** 3); g.line([[X(k), Y(b)], [X(k), Y(a)]], { c: 'ink', w: 1.2, dash: true, o: end }); g.dot([X(k), Y(a)], { c: 'blue', r: 6, o: end }); g.dot([X(k), Y(b)], { c: 'yellow', r: 6, o: end }); g.tex(`${k.toFixed(1)}\\sigma:\\ \\text{normal } 10^{${a.toFixed(1)}},\\ \\text{heavy } 10^{${b.toFixed(1)}}`, [390, 14], { size: 14, align: 'right', o: end }); }
      }
    },
  },
};
