// Chapter 11: the gap you land in is a long one, and a turning lamp whose spot has no mean.
import { PIX, clamp, during, fix, memo, mix, normals, pool, range, total, tour } from './tools.js';

const GAPS = memo((s) => { const u = pool(1101), e = range(0, 399).map((i) => -Math.log(1 - u[i])), m = total(e) / 400; return e.map((x) => 1 - s + (s * x) / m); });
const RUN = memo((seed) => { const u = pool(seed), n = normals(seed + 1, 2000); let a = 0, b = 0; return range(0, 1999).map((i) => { a += Math.tan(Math.PI * (u[i] - 0.5)); b += n[i]; return [a / (i + 1), b / (i + 1)]; }); });

export default {
  '11.1': {
    title: 'Why your bus always takes too long',
    beats: [
      { say: 'Buses come on average every 10 minutes, but not evenly. Here is a stretch of the day, with a gap between each bus and the next.' },
      { say: 'You turn up at a random moment. Do it many times and see which gaps you land in. The long ones catch most of the arrivals, because they cover most of the clock.' },
      { say: 'So the gap you meet is longer than the average gap. Each gap is counted in proportion to its own length: $\\frac{E[G^2]}{E[G]}$.' },
      { say: 'On average you arrive half way through it, so your mean wait is half of that. When gaps have no memory it is not 5 minutes but about 10.' },
      { say: 'With even gaps the surprise goes away: every gap is 10 minutes, and the mean wait is 5. All the extra waiting comes from unevenness.' },
      { say: 'Slide the unevenness. The mean gap never changes. How uneven must it be before you wait 7.5 minutes on average?' },
    ],
    controls: [{ id: 's', label: 'unevenness', min: 0, max: 1, step: 0.05, value: 0.6 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), s = end > 0 ? tour(end, v.s, v.s > 0.5 ? 0.1 : 1) : 1 - during(at(4), 0, 0.7), G = GAPS(s), m = 10, m2 = total(G.map((x) => x * x)) / 400, met = m * m2, W = 366, X = (t) => 17 + (t / 12) * W, y = 62, u = pool(1102); let t = 0, i = 5; const seg = []; while (t < 12) { seg.push([t, Math.min(12, t + G[i])]); t += G[i++]; }
      g.line([[17, y], [17 + W, y]], { c: 'soft', w: 2 }); seg.forEach(([a, b], k) => { const o = clamp(at(0) * seg.length - k); g.line([[X(a), y - 9], [X(a), y + 9]], { c: 'ink', w: 3, o }); if (b < 12) g.text(fix((b - a) * m, 0), [X((a + b) / 2), y + 20], { size: 12, c: 'soft', o: b - a > 0.45 ? o : 0 }); });
      const hits = range(0, 59).map((k) => 12 * u[k]), long = (p) => seg.find(([a, b]) => p >= a && p < b); hits.forEach((p, k) => { const o = clamp(at(1) * 62 - k), q = long(p), big = q && q[1] - q[0] > 1; g.line([[X(p), y - 12 - 24 * o], [X(p), y - 12]], { c: big ? 'yellow' : 'blue', w: 1.6, o }); });
      const nBig = hits.filter((p) => { const q = long(p); return q && q[1] - q[0] > 1; }).length; g.text(`${nBig} of 60 arrivals fall in gaps longer than 10`, [200, 104], { size: 13, c: 'yellow', o: at(1) });
      const bar = (label, x, c, yy, o) => { g.text(label, [136, yy], { size: 13, align: 'right', c, o }); g.rect(144, yy - 9, x * 9.8, 18, { c, w: 0, fill: 0.7, o }); g.text(fix(x, 1), [150 + x * 9.8, yy], { size: 14, bold: true, align: 'left', c, o }); };
      bar('mean gap', m, 'blue', 150, Math.max(at(1) * 0.999, 0)); bar('gap you land in', met, 'yellow', 190, at(2)); bar('your mean wait', met / 2, 'red', 230, at(3)); g.line([[193, 214], [193, 246]], { c: 'ink', w: 2, dash: true, o: at(3) }); g.text('half the mean gap', [193, 260], { size: 12, c: 'soft', o: at(3) });
    },
  },
  '11.2': {
    title: 'A spot of light with no average',
    beats: [
      { say: 'A lamp turns steadily in front of a long wall. At a random moment its angle is uniform. Where is the spot?' },
      { say: 'Turn by equal steps. Near the middle the spots are close together. Far out, the same small turn throws the spot a great distance.' },
      { say: 'The density along the wall is $\\frac{1}{\\pi(1 + x^2)}$. It looks like a bell, but its tails fall only like $\\frac{1}{x^2}$, far too slowly.' },
      { say: 'Average many spots as they come. Just as it seems to settle, one far spot drags the whole average away. It never settles.' },
      { say: 'Compare a bell curve: its running average closes in on 0. The lamp’s tails are so heavy that the mean of $X$ does not exist, in spite of the symmetry.' },
      { say: 'Try other runs, and zoom out. Does any run of the lamp behave for good? What does the largest jump have to do with it?' },
    ],
    controls: [{ id: 'k', label: 'run', min: 1, max: 12, step: 1, value: 3 }, { id: 'n', label: 'spots averaged', min: 50, max: 2000, step: 50, value: 2000 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), later = Math.max(at(3), end), L = [200, 112], wall = 28, u = 40, X = (x) => 200 + x * u, top = 1 - later;
      if (top > 0) {
        g.line([[8, wall], [392, wall]], { c: 'soft', w: 4, o: top }); g.dot(L, { c: 'yellow', r: 7, o: top }); const D = (L[1] - wall) / u, spot = (th) => X(D * Math.tan(th));
        const th = -1.35 + 2.7 * (0.5 - 0.5 * Math.cos(2.2 * Math.PI * at(0))), sx = clamp(spot(th), 6, 394); g.line([L, [sx, L[1] - Math.abs((sx - 200) / Math.tan(th) || L[1] - wall)]], { c: 'yellow', w: 3, o: top * (1 - at(1)) }); g.dot([spot(th), wall], { c: 'red', r: 5, o: Math.abs(spot(th) - 200) < 190 ? top * (1 - at(1)) : 0 });
        range(0, 24).forEach((i) => { const a = ((i - 12) * Math.PI) / 26, o = clamp(at(1) * 26 - i) * top, x = spot(a); if (Math.abs(x - 200) < 192) { g.line([L, [x, wall]], { c: 'blue', w: 1.2, o: 0.7 * o }); g.dot([x, wall], { c: 'red', r: 3.5, o }); } else { const e = x > 200 ? 394 : 6; g.line([L, [e, L[1] - (Math.abs(e - 200) / Math.abs(Math.tan(a)))]], { c: 'blue', w: 1.2, o: 0.4 * o }); } });
        const f = (z) => 1 / (Math.PI * D * (1 + (z / D) ** 2)), b = (z) => Math.exp((-z * z) / (2 * (D * 0.6) ** 2)) / (D * 0.6 * Math.sqrt(2 * Math.PI)), curve = (h) => range(0, 100).map((i) => { const z = -4.8 + (9.6 * i) / 100; return [X(z), 276 - h(z) * 380]; });
        g.line([[8, 276], [392, 276]], { c: 'soft', w: 1.2, o: at(2) * top }); g.line(curve(f), { c: 'red', w: 3, upto: at(2), o: at(2) * top }); g.line(curve(b), { c: 'soft', w: 1.5, dash: true, upto: at(2), o: at(2) * top }); g.text('where the spot falls', [388, 218], { size: 12, c: 'red', align: 'right', o: at(2) * top }); g.text('a bell curve', [12, 218], { size: 12, c: 'soft', align: 'left', o: at(2) * top });
      }
      if (later > 0) {
        const run = RUN(1200 + 2 * (end > 0 ? v.k : 3)), n = end > 0 ? v.n : 2000, up = end > 0 ? during(end, 0, 0.9) : at(3), ys = run.slice(4, n).map((p) => Math.abs(p[0])), H = Math.max(3, ...ys) * 1.05, Y = (y) => 150 - (y / H) * 122, Xn = (i) => 40 + (i / n) * 346, step = Math.max(1, Math.floor(n / 500)), pts = (j) => range(1, Math.floor(n / step) - 1).map((i) => [Xn(i * step), Y(clamp(run[i * step][j], -H, H))]);
        g.line([[40, Y(0)], [386, Y(0)]], { c: 'soft', w: 1.2, o: later }); [-1, 1].forEach((s) => g.text(fix((s * H) / 1.05, 1), [34, Y((s * H) / 1.05)], { size: 12, c: 'soft', align: 'right', o: later })); g.text('0', [34, Y(0)], { size: 12, c: 'soft', align: 'right', o: later });
        g.line(pts(0), { c: 'red', w: 2, upto: up, o: later }); g.line(pts(1), { c: 'blue', w: 2, upto: end > 0 ? up : at(4), o: Math.max(at(4), end) }); g.text('running average of the lamp’s spots', [386, 14], { size: 12, c: 'red', align: 'right', o: later }); g.text('running average of a bell curve', [386, 288], { size: 12, c: 'blue', align: 'right', o: Math.max(at(4), end) }); g.text(`${n} spots`, [40, 288], { size: 12, c: 'soft', align: 'left', o: later });
      }
    },
  },
};
