// Chapter 6: a transformation moves the masses and sometimes stacks them; the staircase and its jumps.
import { PIX, clamp, fix, memo, mix, pool, range, tour } from './tools.js';

/** Where each value of X lands under g, and how high in its stack. */
const landing = (xs, g) => { const seen = new Map(); return xs.map((x) => { const y = g(x), k = seen.get(y) ?? 0; seen.set(y, k + 1); return { x, y, k }; }); };
/** Pixel positions for a set of landing values: spread over 30..370. */
const scale = (ys) => { const lo = Math.min(...ys), hi = Math.max(...ys); return (y) => (hi === lo ? 200 : 30 + (340 * (y - lo)) / (hi - lo)); };
const WAYS = [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1];
/** 2000 rolls of two dice: how many sums fall in each value. */
const rolls = memo(() => { const u = pool(6262, 4000), c = Array(13).fill(0); for (let t = 0; t < 2000; t++) c[2 + Math.floor(u[2 * t] * 6) + Math.floor(u[2 * t + 1] * 6)]++; return c; });

export default {
  '6.1': {
    title: 'A function moves the masses, and can stack them',
    beats: [
      { say: '$X$ is equally likely to be any whole number from $-3$ to 3: seven equal masses on a line. What happens to them when we compute something from $X$?' },
      { say: 'Take $Y = 2X + 1$. Every mass moves to a new place and no two meet. Stretching and sliding relabels the line but keeps the shape.' },
      { say: 'Now take $Y = X^2$. Both $-2$ and 2 land on 4, so their masses stack. Squaring folds the line in half.' },
      { say: 'So $P(Y = 4)$ is $\\frac27$: collect every value that lands there and add. "Just substitute $x = 2$" would give $\\frac17$, and the masses of $Y$ would no longer add to 1.' },
      { say: 'Move the fold: $Y = (X - 1)^2$. Now partners are the values equally far from 1. $-3$ and $-2$ have none and keep their single masses.' },
      { say: 'Slide the centre of the fold and widen the range. Where must the centre be for the fewest different values of $Y$? Can every value have a partner?' },
    ],
    controls: [{ id: 'c', label: 'centre of the fold', min: -3, max: 3, step: 0.5, value: 1 }, { id: 'a', label: 'values each side of 0', min: 1, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? v.a : 3, c = end > 0 ? tour(end, v.c, v.c > 0 ? -1 : 2) : at(4), xs = range(-a, a), n = xs.length, top = (x) => 200 + (x * 150) / a;
      const lin = landing(xs, (x) => 2 * x + 1), sq = landing(xs, (x) => Math.round((x - c) * (x - c) * 1e6) / 1e6), pl = scale(lin.map((p) => p.y)), ps = scale(sq.map((p) => p.y)), fold = end > 0 ? 1 : at(2), go = end > 0 ? 1 : at(1);
      g.line([[20, 62], [380, 62]], { c: 'soft', w: 1.5, o: at(0) }); g.text('X', [11, 62], { size: 14, bold: true, c: 'blue', o: at(0) });
      xs.forEach((x) => g.text(String(x).replace('-', '−'), [top(x), 76], { size: n > 9 ? 11 : 12, c: 'soft', o: at(0) }));
      g.line([[20, 236], [380, 236]], { c: 'soft', w: 1.5, o: at(1) }); g.text('Y', [11, 236], { size: 14, bold: true, c: 'yellow', o: at(1) });
      const label = (pts, pos, o) => { let last = -99; [...new Set(pts.map((p) => p.y))].sort((p, q) => p - q).forEach((y) => { if (pos(y) - last < 22) return; last = pos(y); g.text(String(Math.round(y * 100) / 100).replace('-', '−'), [pos(y), 250], { size: 11, c: 'soft', o }); }); };
      if (fold < 0.5) label(lin, pl, at(1) * (1 - 2 * fold)); else label(sq, ps, 2 * fold - 1);
      xs.forEach((x, i) => { const tx = mix(pl(lin[i].y), ps(sq[i].y), fold), ty = 226 - mix(lin[i].k, sq[i].k, fold) * 15, px = mix(top(x), tx, go), py = mix(52, ty, go), stacked = sq.filter((p) => p.y === sq[i].y).length > 1; g.line([[top(x), 58], [px, py + 6]], { c: 'soft', w: 1, o: at(1) * 0.35 }); g.rect(px - 9, py - 6, 18, 12, { c: fold > 0.5 && stacked ? 'yellow' : 'blue', w: 1.5, fill: 0.6, o: at(0) * clamp(at(0) * (n + 2) - i) }); });
      const values = new Set(sq.map((p) => p.y)).size, single = [...new Set(sq.map((p) => p.y))].filter((y) => sq.filter((p) => p.y === y).length === 1).length;
      g.text(`each block is a mass of 1/${n}`, [386, 20], { align: 'right', size: 12, c: 'soft', o: at(0) });
      g.text('values of Y', [330, 270], { align: 'right', size: 12, c: 'soft', o: at(3) }); g.text(String(values), [338, 270], { align: 'left', size: 14, bold: true, c: 'ink', o: at(3) });
      g.text('stacked', [200, 270], { align: 'right', size: 12, c: 'yellow', o: at(3) }); g.text(String(values - single), [208, 270], { align: 'left', size: 14, bold: true, c: 'yellow', o: at(3) });
      g.text('single', [90, 270], { align: 'right', size: 12, c: 'blue', o: at(3) }); g.text(String(single), [98, 270], { align: 'left', size: 14, bold: true, c: 'blue', o: at(3) });
      g.text(end > 0 || at(4) > 0 ? `fold at ${String(Math.round(c * 10) / 10 || 0).replace('-', '−')}` : fold > 0.5 ? 'fold at 0' : '', [386, 40], { align: 'right', size: 12, c: 'yellow', o: Math.max(at(2), end) });
    },
  },
  '6.2': {
    title: 'The staircase and its jumps',
    beats: [
      { say: 'The sum $S$ of two dice has eleven possible values. Each bar is the mass at one value: 1, 2, up to 6, then down again, out of 36.' },
      { say: 'Keep a running total from the left: $F(x) = P(S \\le x)$. It is flat between the values and jumps at each one, climbing from 0 to 1.' },
      { say: 'Each jump is exactly the mass at that value: the jump at 7 is $\\frac{6}{36}$. The bars and the staircase hold the same information.' },
      { say: 'So $P(4 < S \\le 9)$ is one subtraction, $F(9) - F(4) = \\frac{30}{36} - \\frac{6}{36}$. The step at 9 is counted; the step at 4 is not.' },
      { say: 'Change it to $4 \\le S \\le 9$ and the mass at 4 must be added back: $\\frac{27}{36}$. For a variable with jumps, $<$ and $\\le$ are different questions.' },
      { say: 'Slide the two ends. Read each answer off the staircase as a difference of two heights, then check it against 2000 simulated rolls.' },
    ],
    controls: [{ id: 'a', label: 'above', min: 1, max: 11, step: 1, value: 4 }, { id: 'b', label: 'at most', min: 2, max: 12, step: 1, value: 9 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), a = end > 0 ? v.a : 4, b = end > 0 ? Math.round(tour(end, v.b, v.b > 8 ? 5 : 12)) : 9, X = (s) => 44 + (s - 2) * 28, F = (s) => WAYS.slice(0, Math.max(0, Math.min(12, Math.floor(s))) + 1).reduce((p, q) => p + q, 0) / 36, Y = (f) => 272 - 104 * f, sim = rolls(), closed = at(4) * (end > 0 ? 0 : 1);
      range(2, 12).forEach((s) => { const inside = s > a && s <= b, edge = s === a, o = at(0) * clamp(at(0) * 14 - (s - 2)); g.rect(X(s) - 10, 112 - WAYS[s] * 13, 20, WAYS[s] * 13, { c: inside && at(3) > 0 ? 'yellow' : edge && closed > 0 ? 'pink' : 'blue', w: 0, fill: inside && at(3) > 0 ? 0.9 : edge && closed > 0 ? 0.4 + 0.5 * closed : 0.6, o }); g.text(String(s), [X(s), 124], { size: 12, c: 'soft', o }); });
      g.text('mass, in 36ths', [20, 16], { align: 'left', size: 12, c: 'blue', o: at(0) });
      g.line([[30, Y(0)], [380, Y(0)]], { c: 'soft', w: 1.5, o: at(1) }); g.line([[30, Y(1)], [380, Y(1)]], { c: 'soft', w: 1, dash: true, o: at(1) }); g.text('1', [22, Y(1)], { size: 12, c: 'soft', o: at(1) });
      const stairs = [[30, Y(0)]]; range(2, 12).forEach((s) => { stairs.push([X(s), Y(F(s - 1))], [X(s), Y(F(s))]); }); stairs.push([380, Y(1)]);
      g.line(stairs, { c: 'pink', w: 2.5, upto: at(1), o: at(1) }); g.text('running total F', [20, 152], { align: 'left', size: 12, c: 'pink', o: at(1) });
      g.line([[X(7) + 8, Y(F(6))], [X(7) + 8, Y(F(7))]], { c: 'ink', w: 2.5, o: at(2) * (1 - at(3)) }); g.text('6/36', [X(7) + 14, (Y(F(6)) + Y(F(7))) / 2], { align: 'left', size: 12, bold: true, c: 'ink', o: at(2) * (1 - at(3)) });
      [[a, 'soft'], [b, 'yellow']].forEach(([s, c]) => { g.line([[X(Math.max(2, s)) + (s < 2 ? -14 : 0), Y(F(s))], [384, Y(F(s))]], { c, w: 1, dash: true, o: at(3) }); g.dot([X(Math.max(2, s)) + (s < 2 ? -14 : 0), Y(F(s))], { c, r: 4, o: at(3) }); });
      g.line([[372, Y(F(a))], [372, Y(F(b))]], { c: 'yellow', w: 3, o: at(3) * (b > a ? 1 : 0) });
      const exact = Math.max(0, F(b) - F(a)) + (closed > 0.5 ? WAYS[a] / 36 : 0), got = range(2, 12).filter((s) => (closed > 0.5 ? s >= a : s > a) && s <= b).reduce((t, s) => t + sim[s], 0);
      g.text(`${closed > 0.5 ? `${a} ≤ S ≤ ${b}` : `${a} < S ≤ ${b}`}`, [386, 16], { align: 'right', size: 13, bold: true, c: 'yellow', o: at(3) });
      g.text(`${Math.round(exact * 36)}/36 = ${fix(exact, 3)}`, [386, 36], { align: 'right', size: 13, bold: true, c: 'ink', o: at(3) });
      g.text(`2000 rolls: ${fix(got / 2000, 3)}`, [386, 56], { align: 'right', size: 12, c: 'soft', o: end });
    },
  },
};
