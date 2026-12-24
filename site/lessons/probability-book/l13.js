// Chapter 13: one pair of margins, many joint tables; and how the shape of a region ties two variables together.
import { PIX, clamp, during, fix, memo, mix, pool, range, tour } from './tools.js';

const DOTS = memo((shape) => { const u = pool(1301), out = []; for (let i = 0; out.length < 700; i++) { const x = u[2 * i], y = u[2 * i + 1]; if (shape === 0 || (shape === 1 && y < x) || (shape === 2 && (x - 0.5) ** 2 + (y - 0.5) ** 2 < 0.25)) out.push([x, y]); } return out; });
const edge = [(x) => [0, 1], (x) => [0, x], (x) => { const h = Math.sqrt(Math.max(0, 0.25 - (x - 0.5) ** 2)); return [0.5 - h, 0.5 + h]; }];

export default {
  '13.1': {
    title: 'Same margins, different story',
    beats: [
      { say: '100 mornings. It was cloudy on 40 and it rained on 30. Those two totals are the margins of a table with four cells. What is inside?' },
      { say: 'Suppose 25 mornings were both. Now everything else is forced, since each row and each column must still add up.' },
      { say: 'Keep only the cloudy row: 25 of its 40 mornings had rain, against 5 of 60 in the clear row. Cloud tells you a lot about rain.' },
      { say: 'But the totals 40 and 30 also allow this table. Rain falls in the same share of both rows, 30%. Now cloud tells you nothing: independence.' },
      { say: 'Or this one: it never rains under cloud. The margins have not changed at all. They cannot see what is going on inside.' },
      { say: 'Slide the number of mornings with both. How far can it go each way? Where do the two rows match?' },
    ],
    controls: [{ id: 't', label: 'cloudy and wet', min: 0, max: 30, step: 1, value: 25 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), t = end > 0 ? Math.round(tour(end, v.t, v.t > 15 ? 2 : 28)) : Math.round(mix(mix(25, 12, at(3)), 0, at(4))), cells = [[60 - (30 - t), 30 - t], [40 - t, t]], X0 = 92, Y0 = 48, cw = 86, ch = 62, dep = (at(1) || end) ? 1 : 0;
      g.text('dry', [X0 + cw / 2, 34], { size: 13, c: 'soft' }); g.text('rain', [X0 + 1.5 * cw, 34], { size: 13, c: 'blue' }); g.text('clear', [84, Y0 + ch / 2], { size: 13, c: 'soft', align: 'right' }); g.text('cloudy', [84, Y0 + 1.5 * ch], { size: 13, align: 'right' });
      cells.forEach((row, i) => row.forEach((n, j) => { const x = X0 + j * cw, y = Y0 + i * ch, o = i && j ? during(at(1), 0, 0.3) : during(at(1), 0.35 + 0.15 * (i + j), 0.7 + 0.1 * (i + j)); g.rect(x, y, cw - 4, ch - 4, { c: 'soft', w: 1.2, fill: 0 }); range(0, n - 1).forEach((k) => g.dot([x + 9 + (k % 10) * 7.2, y + 7 + Math.floor(k / 10) * 6.4], { c: j ? 'blue' : i ? 'ink' : 'yellow', r: 2.6, o })); g.text(dep ? String(n) : '?', [x + cw - 16, y + ch - 13], { size: 14, bold: true, c: i && j ? 'red' : 'ink', o: dep ? Math.max(o, 0.001) : 1 }); if (dep && o < 1) g.text('?', [x + cw / 2, y + ch / 2], { size: 15, c: 'soft', o: 1 - o }); }));
      const up = (n) => String(Math.round(n * at(0))); [60, 40].forEach((n, i) => g.text(up(n), [X0 + 2 * cw + 20, Y0 + (i + 0.5) * ch], { size: 16, bold: true, c: 'green' })); [70, 30].forEach((n, j) => g.text(up(n), [X0 + (j + 0.5) * cw - 2, Y0 + 2 * ch + 14], { size: 16, bold: true, c: 'green' })); g.text('margins', [X0 + 2 * cw + 20, Y0 + 2 * ch + 14], { size: 12, c: 'green' });
      const o = Math.max(at(2), end); [['when clear', cells[0][1] / 60, 'yellow'], ['when cloudy', cells[1][1] / 40, 'red'], ['overall', 0.3, 'green']].forEach(([s, p, c], i) => { const y = 212 + i * 30; g.text(s, [84, y], { size: 13, c, align: 'right', o }); g.rect(92, y - 8, 250, 16, { c: 'soft', w: 1, fill: 0, o }); g.rect(92, y - 8, 250 * p, 16, { c, w: 0, fill: 0.7, o }); g.text(`${fix(100 * p, 1)}%`, [350, y], { size: 14, bold: true, align: 'left', c, o }); });
    },
  },
  '13.2': {
    title: 'The shape of the region ties them',
    beats: [
      { say: 'A point falls evenly over a square, and probability is area. Its two coordinates are $X$ and $Y$.' },
      { say: 'Learn $X$. The point is now somewhere on one upright line. Wherever that line stands, $Y$ is still spread evenly from bottom to top: independent.' },
      { say: 'Now spread the points evenly over a triangle. Nothing about the density has changed: it is still flat.' },
      { say: 'Learn $X$ again. Near the left the line is short, so $Y$ must be small. Knowing $X$ limits $Y$. The shape alone has tied them together.' },
      { say: 'It shows in the margins too. The length of the slice at $x$ is the density of $X$: here it climbs, so $X$ is usually large.' },
      { say: 'Move the slice, and try the disc. At which $x$ does learning $X$ tell you most about $Y$? Is there any region but a rectangle that leaves them independent?' },
    ],
    controls: [{ id: 's', label: 'region', min: 1, max: 3, step: 1, value: 3 }, { id: 'x', label: '$X$', min: 0.02, max: 0.98, step: 0.02, value: 0.3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), sh = end > 0 ? v.s - 1 : at(2) > 0 ? 1 : 0, S = 176, O = [40, 200], X = (x) => O[0] + x * S, Y = (y) => O[1] - y * S, wave = (t) => 0.5 - 0.42 * Math.cos(2 * Math.PI * t * 1.25), x = end > 0 ? tour(end, v.x, v.x > 0.5 ? 0.1 : 0.9) : at(3) > 0 ? wave(at(3)) : wave(at(1));
      const A = DOTS(0), B = DOTS(sh), k = end > 0 || sh === 0 ? 1 : at(2); g.poly(sh === 2 ? range(0, 60).map((i) => [X(0.5 + 0.5 * Math.cos((i * Math.PI) / 30)), Y(0.5 + 0.5 * Math.sin((i * Math.PI) / 30))]) : sh === 1 ? [[X(0), Y(0)], [X(1), Y(0)], [X(1), Y(mix(1, 1, k))], [X(0), Y(mix(1, 0, k))]] : [[X(0), Y(0)], [X(1), Y(0)], [X(1), Y(1)], [X(0), Y(1)]], { c: 'soft', w: 1.5, fill: 0.06 });
      B.forEach((p, i) => { const q = mix(A[i], p, k), hit = Math.abs(q[0] - x) < 0.02; g.dot([X(q[0]), Y(q[1])], { c: 'blue', r: 1.7, o: clamp(at(0) * 720 - i) * (hit ? 1 : 0.65) }); });
      g.text('X', [X(1) + 12, Y(0) + 4], { size: 14, c: 'soft' }); g.text('Y', [X(0) - 12, Y(1) + 6], { size: 14, c: 'soft' });
      const on = end > 0 ? 1 : at(3) > 0 ? 1 : at(1) * (1 - at(2)), [lo, hi] = edge[sh](x); g.line([[X(x), Y(lo)], [X(x), Y(hi)]], { c: 'yellow', w: 4, o: on }); g.text(`X = ${fix(x, 2)}`, [X(x), Y(0) + 14], { size: 13, c: 'yellow', o: on });
      const bx = 290; g.line([[bx, Y(0)], [bx, Y(1)]], { c: 'soft', w: 1.2, o: on }); g.rect(bx, Y(hi), clamp(26 / Math.max(hi - lo, 0.02), 0, 100), Y(lo) - Y(hi), { c: 'yellow', w: 1.2, fill: 0.4, o: on }); g.text('Y, once X is known', [bx + 44, 12], { size: 12, c: 'yellow', o: on });
      const mo = Math.max(at(4), end); if (mo > 0) { g.poly([[X(0), 290], ...range(0, 50).map((i) => { const [a, b] = edge[sh](i / 50); return [X(i / 50), 290 - (b - a) * 56 * mo]; }), [X(1), 290]], { c: 'green', w: 1.5, fill: 0.35, o: mo }); g.dot([X(x), 290 - (hi - lo) * 56], { c: 'yellow', r: 4.5, o: mo }); g.text('density of X:', [232, 260], { size: 12, c: 'green', align: 'left', o: mo }); g.text('the length of the slice', [232, 276], { size: 12, c: 'green', align: 'left', o: mo }); }
    },
  },
};
