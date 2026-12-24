// Chapter 37: a staircase climbing up to a function; and area that slips away in a limit.
import { PIX, clamp, fix, range, tour } from './tools.js';

const f = (x) => 1.55 + 0.95 * Math.sin(1.5 * x + 0.4) + 0.42 * Math.sin(4.1 * x) + 0.13 * x;
const XS = range(0, 600).map((i) => (i / 600) * 6), HUES = ['blue', 'green', 'yellow', 'red'];
const mean = (h) => XS.slice(0, 600).reduce((s, x) => s + h(x + 0.005), 0) / 100;

export default {
  '37.1': {
    title: 'A staircase that climbs from below',
    beats: [
      { say: 'You want the area under this curve. Use only functions with finitely many values, whose area is value times length.' },
      { say: 'Round each height down to a whole number. The points with height 2 to 3 all get the value 2, wherever they lie.' },
      { say: 'Now halve the steps. Nothing falls, some parts rise. The missing area shrinks.' },
      { say: 'Halve again and again. At every point the staircase climbs to the curve. The limit of its areas is the integral.', move: 3 },
      { say: 'Choose the step. How much area can be missing at most, if the base is 6 long?' },
    ],
    controls: [{ id: 'k', label: 'steps per unit', min: 1, max: 16, step: 1, value: 2, format: (x) => String(x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(4), m = end > 0 ? Math.round(tour(end, v.k, 12)) : at(3) > 0 ? [2, 4, 8, 16][Math.min(3, Math.floor(at(3) * 3.999))] : at(2) > 0 ? 2 : 1, half = end <= 0 && at(3) <= 0 && at(2) > 0 ? 6 * at(2) : 9, X = (x) => 38 + x * 57, B = 218, Y = (y) => B - y * 54, s = (x) => { const k = x < half ? m : 1; return Math.floor(f(x) * k + 1e-9) / k; }, show = Math.max(at(1), end);
      range(0, 3 * m + m).filter((j) => j / m <= 3.4 && m <= 8).forEach((j) => g.line([[38, Y(j / m)], [380, Y(j / m)]], { c: 'soft', w: 0.6, o: 0.45 * show })); range(0, 3).forEach((j) => g.text(String(j), [26, Y(j)], { size: 12, c: 'soft' })); g.line([[38, B], [380, B]], { c: 'soft', w: 1.4 });
      if (show > 0) { let a = 0; for (let i = 1; i <= 600; i++) if (i === 600 || s(XS[i]) !== s(XS[a])) { const h = s(XS[a]); if (h > 0 && XS[a] / 6 <= show) g.poly([[X(XS[a]), B], [X(XS[a]), Y(h)], [X(Math.min(XS[i], 6 * show)), Y(h)], [X(Math.min(XS[i], 6 * show)), B]], { c: HUES[Math.floor(h) % 4], fill: 0.5, w: m > 4 ? 0 : 1 }); a = i; } }
      g.line(XS.filter((_, i) => i % 4 === 0).map((x) => [X(x), Y(f(x))]), { c: 'ink', w: 2.6, upto: at(0) });
      if (show > 0) { const all = mean(f), got = mean(s); g.text(`staircase ${fix(got, 2)}`, [100, 252], { size: 14, bold: true, c: 'green', o: show }); g.text(`curve ${fix(all, 2)}`, [212, 252], { size: 14, bold: true, c: 'ink', o: show }); g.text(`missing ${fix(all - got, 2)}`, [320, 252], { size: 14, bold: true, c: 'red', o: show }); g.text(`steps of height ${m === 1 ? '1' : `1/${m}`}`, [210, 278], { size: 12.5, c: 'soft', o: show }); }
    },
  },
  '37.2': {
    title: 'Area that slips away',
    beats: [
      { say: 'A block of width $\\frac{1}{n}$ and height $n$. Its area is 1, for every $n$.', move: 3 },
      { say: 'Stand at one fixed point. The block is above you for a while. Then it has passed, and you see 0 for ever.', move: 3 },
      { say: 'Move to any other point: in the end you see 0 there too. So the limit has area 0. But the areas are 1 all the time.' },
      { say: 'Could a fixed ceiling hold the blocks? The lowest one follows $\\frac{1}{x}$, and there is infinite area under that.', move: 2.4 },
      { say: 'Now let the height be only $\\sqrt{n}$. A ceiling of finite area fits over all the blocks. And their areas do go to 0.', move: 3 },
      { say: 'Choose the power $p$ in the height $n^p$. From which $p$ on does area escape?' },
    ],
    controls: [{ id: 'p', label: 'power p', min: 0, max: 1.5, step: 0.05, value: 0.75, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 1.3) : at(4) > 0 ? 0.5 : 1, sweep = (t) => 2 ** (4 * clamp(t)), n = end > 0 ? 8 : at(4) > 0 ? sweep(at(4)) : at(3) > 0 ? 16 : at(1) > 0 ? sweep(at(1)) : sweep(at(0)), X = (x) => 40 + x * 330, B = 232, Y = (y) => Math.max(18, B - y * 13), P = at(2) > 0 ? 0.21 + 0.75 * Math.sin((Math.PI / 2) * at(2)) : 0.21;
      g.line([[40, B], [384, B]], { c: 'soft', w: 1.4 }); g.line([[40, B], [40, 16]], { c: 'soft', w: 1.4 }); g.text('0', [40, B + 14], { size: 12, c: 'soft' }); g.text('1', [370, B + 14], { size: 12, c: 'soft' });
      const ceil = Math.max(at(3), at(4), end); if (at(3) > 0 || end > 0 || at(4) > 0) { const c = p >= 1 ? 'red' : 'green', pts = range(0, 100).map((i) => 0.0008 * (1 / 0.0008) ** (i / 100)).filter((x) => x ** -p < 16.4).map((x) => [X(x), Y(x ** -p)]).reverse(); g.poly([[X(1), B], ...pts, [pts.at(-1)[0], B]], { c, fill: 0.14 * ceil, w: 0 }); g.line(pts, { c, w: 2.4, dash: true, upto: at(4) > 0 || end > 0 ? 1 : at(3) }); [1, 2, 4, 8, 16].forEach((k) => g.rect(X(0), Y(k ** p), 330 / k, B - Y(k ** p), { c: 'soft', fill: 0, w: 1, o: 0.7 * ceil })); g.text(p >= 1 ? 'ceiling: infinite area' : `ceiling: area ${fix(1 / (1 - p), 1)}`, [286, 66], { size: 13.5, bold: true, c, o: ceil }); }
      if (end <= 0) g.rect(X(0), Y(n ** p), 330 / n, B - Y(n ** p), { c: 'blue', fill: 0.55, w: 1.6 });
      if (at(1) > 0 && ceil <= 0) { const on = 1 / n > P; g.line([[X(P), B], [X(P), 34]], { c: 'yellow', w: 2, dash: true }); g.dot([X(P), on ? Y(n) : B], { c: 'yellow', r: 6 }); g.text(on ? `here: ${Math.round(n)}` : 'here: 0', [X(P) + (P > 0.8 ? -36 : 36), 26], { size: 13, bold: true, c: 'yellow' }); }
      if (end > 0) { [1, 4, 16, 64, 256].forEach((k, i) => { const a = k ** (p - 1), y = 98 + i * 23; g.text(`n = ${k}`, [246, y], { size: 12, c: 'ink' }); g.rect(272, y - 7, Math.min(70, a * 22), 14, { c: p >= 1 ? 'red' : 'blue', fill: 0.7, w: 0 }); g.text(a > 99 ? 'huge' : fix(a, 2), [364, y], { size: 11.5, c: 'ink' }); }); g.text(p >= 1 ? 'areas do not go to 0' : 'areas go to 0', [206, 276], { size: 14, bold: true, c: p >= 1 ? 'red' : 'green' }); g.text('area', [364, 82], { size: 11.5, c: 'soft' }); } else { g.text(`n = ${Math.round(n)}`, [110, 276], { size: 13.5, bold: true, c: 'ink' }); g.text(`area ${fix(n ** (p - 1), 2)}`, [206, 276], { size: 13.5, bold: true, c: 'blue' }); if (at(2) > 0 || ceil > 0) g.text('limit: area 0', [312, 276], { size: 13.5, bold: true, c: 'yellow', o: Math.max(at(2), ceil) }); }
    },
  },
};
