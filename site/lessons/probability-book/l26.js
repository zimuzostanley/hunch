// Chapter 26: adding up the chances of being home, in one, two and three dimensions; then a small edge paid many times.
import { PIX, clamp, fix, memo, mix, range, seeded, tour } from './tools.js';

const M = 60;
/** Chance of being back after 2m steps of the fair walk in d dimensions, for m up to M. */
const back = memo((d) => { const a = [1]; for (let k = 1; k <= M; k++) a.push(a[k - 1] / k / k); let c = [1, ...Array(M).fill(0)]; for (let i = 0; i < d; i++) c = c.map((_, n) => range(0, n).reduce((s, k) => s + c[k] * a[n - k], 0)); let f = 1; return c.map((x, m) => { if (m) f *= ((2 * m) * (2 * m - 1)) / (4 * d * d); return x * f; }); });
const path = (() => { for (let s = 1; ; s++) { const r = seeded(s), out = [0]; for (let i = 0; i < 120; i++) out.push(out[i] + (r() < 0.5 ? 1 : -1)); if (out.filter((k) => k === 0).length > 9 && out.lastIndexOf(0) > 95 && Math.max(...out) > 6 && Math.max(...out) < 10) return out; } })();
const wins = (p, n) => (i) => { const k = (1 - p) / p; return Math.abs(p - 0.5) < 1e-9 ? i / n : (k ** i - 1) / (k ** n - 1); };

export default {
  '26.1': {
    title: 'More room, fewer returns',
    beats: [
      { say: 'A fair walk on a line, picked because it comes home often. Each red dot is a return to the start.' },
      { say: 'How likely is it to be home at step 2, 4, 6, …? The chances shrink, but slowly.' },
      { say: 'Add them up: the total is the expected number of visits home. On a line it grows without end, so the walk always comes back.' },
      { say: 'On a grid in the plane the chances are smaller. Their total still grows without end, but very slowly. It comes back too.', move: 2 },
      { say: 'In space they shrink so fast that the total stops near 1.5 visits, the start included. Two walks in three never come back.', move: 2 },
      { say: 'Try other dimensions. What does the total get close to when there is a lot of room?' },
    ],
    controls: [{ id: 'd', label: 'dimensions', min: 1, max: 9, step: 1, value: 4 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), d = end > 0 ? Math.round(tour(end, v.d, 9)) : at(4) > 0 ? 3 : at(3) > 0 ? 2 : 1, P = back(d), fade = clamp(1 - at(1) * 1.5), X = (m) => 34 + m * 5.6, base = 268;
      if (fade > 0) { const u = at(0) * 120, y = (k) => 130 - k * 9; g.line([[34, 130], [376, 130]], { c: 'soft', w: 1.2, o: fade }); g.line(path.slice(0, Math.floor(u) + 1).map((k, i) => [34 + i * 2.85, y(k)]), { c: 'blue', w: 1.8, o: fade }); path.forEach((k, i) => { if (k === 0 && i <= u) g.dot([34 + i * 2.85, 130], { c: 'red', r: 4, o: fade }); }); }
      const o = at(1); g.line([[34, base], [376, base]], { c: 'soft', w: 1.2, o }); const grow = at(4) > 0 && end === 0 ? at(4) : at(3) > 0 && end === 0 ? at(3) : 1, A = at(4) > 0 && end === 0 ? back(2) : at(3) > 0 && end === 0 ? back(1) : P, pr = P.map((x, m) => mix(A[m], x, grow));
      range(0, M).forEach((m) => { if (m / M <= o * 1.02) g.rect(X(m), base - pr[m] * 62, 4.2, pr[m] * 62, { c: 'blue', w: 0, fill: 0.85, o }); }); g.text('chance of being home', [270, 222], { size: 12, bold: true, c: 'blue', o }); [0, 40, 80, 120].forEach((n) => g.text(String(n), [X(n / 2) + 2, 282], { size: 11.5, c: 'soft', o }));
      const s = Math.max(at(2), end), Y = (t) => 190 - t * 17.5, tot = []; pr.reduce((t, x) => { tot.push(t + x); return t + x; }, 0); if (s > 0) { range(0, 4).forEach((k) => { g.line([[34, Y(2 * k)], [376, Y(2 * k)]], { c: 'soft', w: 0.7, o: 0.5 * s }); g.text(String(2 * k), [22, Y(2 * k)], { size: 11.5, c: 'soft', o: s }); }); if (at(3) > 0) { const T1 = []; back(1).reduce((t, x) => { T1.push(t + x); return t + x; }, 0); g.line(T1.map((t, m) => [X(m) + 2, Y(t)]), { c: 'soft', w: 1.6, dash: true }); } g.line(tot.map((t, m) => [X(m) + 2, Y(t)]), { c: 'green', w: 3, upto: end > 0 ? 1 : s }); g.text(`expected visits so far: ${fix(tot[M], 2)}`, [250, 28], { size: 14, bold: true, c: 'green', o: s }); }
      g.text(d === 1 ? 'on a line' : d === 2 ? 'in the plane' : d === 3 ? 'in space' : `${d} dimensions`, [80, 28], { size: 14, bold: true, c: 'ink' });
    },
  },
  '26.2': {
    title: 'A small edge, paid many times',
    beats: [
      { say: 'Bet £1 a time and stop at £0 or £100. In a fair game each chance is the average of its two neighbours, so the chances form a straight line.' },
      { say: 'Now win each bet with probability 0.49. From £50 the chance of reaching £100 falls from 50% to 12%.', move: 2.2 },
      { say: 'Why so far? From left to right each step up the curve is 1.04 times the one before. Over 100 steps that multiplies to 55.' },
      { say: 'Bet £10 a time. Now only 10 steps separate the ends, the curve hardly bends, and the chance is 45%.', move: 2 },
      { say: 'Bet all £50 at once: 49%. In a losing game, each extra bet is another turn for the house.', move: 1.6 },
      { say: 'Change the chance of winning one bet. How small an edge is enough to spoil the £1 game?' },
    ],
    controls: [{ id: 'p', label: 'win one bet', min: 0.4, max: 0.5, step: 0.002, value: 0.498, format: (x) => fix(x, 3) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.45) : mix(0.5, 0.49, at(1)), X = (x) => 46 + x * 3.2, Y = (y) => 236 - y * 200, one = wins(p, 100), ten = wins(p, 10), two = wins(p, 2), dim = at(3) > 0 ? 0.55 : 1;
      g.line([[46, 36], [46, 236], [366, 236]], { c: 'soft', w: 1.3 }); [0, 50, 100].forEach((k) => g.text(`£${k}`, [X(k), 252], { size: 12, c: 'soft' })); [0, 0.5, 1].forEach((k) => g.text(`${100 * k}%`, [24, Y(k)], { size: 11.5, c: 'soft' }));
      g.line([[X(0), Y(0)], [X(100), Y(1)]], { c: 'soft', w: 1.8, dash: at(1) > 0, upto: at(0) }); if (at(1) > 0) g.line(range(0, 100).map((i) => [X(i), Y(one(i))]), { c: 'red', w: 2.8, o: dim }); else g.line([[X(0), Y(0)], [X(100), Y(1)]], { c: 'red', w: 2.8, upto: at(0) });
      const j = at(2) * (1 - at(3)) * (end > 0 ? 0 : 1); if (j > 0) range(0, 9).forEach((k) => { const a = one(10 * k), b = one(10 * k + 10); g.rect(X(10 * k + 10) - 4, Y(b), 8, Y(a) - Y(b), { c: 'yellow', w: 0, fill: 0.85, o: j }); });
      const t = Math.max(at(3), end), w = Math.max(at(4), end); if (t > 0) g.line(range(0, 10).map((i) => [X(10 * i), Y(ten(i))]), { c: 'blue', w: 2.6, upto: end > 0 ? 1 : t }); if (w > 0) g.line([0, 1, 2].map((i) => [X(50 * i), Y(two(i))]), { c: 'green', w: 2.6, upto: end > 0 ? 1 : w });
      const mark = (y, c, o) => g.dot([X(50), Y(y)], { c, r: 5.5, o }); g.line([[X(50), 236], [X(50), Y(Math.max(0.5, two(1)))]], { c: 'soft', w: 1, dash: true, o: at(1) }); mark(at(1) > 0 ? one(50) : 0.5, 'red', at(1)); mark(ten(5), 'blue', t); mark(two(1), 'green', w);
      const lab = (y, s, c, o) => g.text(s, [120, y], { size: 13.5, bold: true, c, o }); lab(34, `£1 bets: ${fix(100 * one(50), 0)}%`, 'red', at(1)); lab(54, `£10 bets: ${fix(100 * ten(5), 0)}%`, 'blue', t); lab(74, `one £50 bet: ${fix(100 * two(1), 0)}%`, 'green', w); g.text(`chance of reaching £100, winning each bet with chance ${fix(p, end > 0 ? 3 : 2)}`, [206, 276], { size: 12.5, c: 'ink' });
    },
  },
};
