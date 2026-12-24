// Chapters 2, 3 and 12, fourth pass: gates for numbers, growth on a multiplying scale, the hyperbola's own sine, and rates that add.
import { clamp, mix, slider, range, n1, n2, hud } from './lib.js';

const X = (x) => 40 + 30 * (x + 5), WALLS = [[-5.4, -2, 58, 'root: x + 2 must not be negative'], [4, 6.4, 116, 'logarithm: 4 − x must be above 0'], [1, 1, 174, 'division: x − 1 must not be 0']];
/** The height at which the ball of the number x stops, when `d` gates are open for falling (0 to 4). */
const stop = (x) => (x < -2 ? 0 : x >= 4 ? 1 : x === 1 ? 2 : 3), LEVEL = [47, 105, 163, 221];
const log2 = Math.log2, cosh = Math.cosh, sinh = Math.sinh;
const pieces = [(x) => 3 * Math.log(x), (x) => 2 * x, (x) => -0.5 * Math.log(x + 1)], ds = [(x) => 3 / x, () => 2, (x) => -0.5 / (x + 1)], COL = ['blue', 'yellow', 'red'];

export default {
  '2.3': {
    title: 'Which numbers a formula lets through',
    beats: [
      { say: 'Drop many numbers into $f(x) = \\frac{\\ln(4 - x)\\,\\sqrt{x + 2}}{x - 1}$. Which of them come out with a value?' },
      { say: 'The root takes only $x + 2 \\ge 0$. All numbers below $-2$ stop here. But $-2$ itself passes: the root of 0 is 0.' },
      { say: 'The logarithm takes only $4 - x > 0$. This time the border stops too, because no power of $e$ is 0.' },
      { say: 'The division takes every number except one. Only $x = 1$ stops.' },
      { say: 'The numbers that pass all gates are the domain: from $-2$, included, to 4, not included, without 1.' },
      { say: 'Cancelling opens no gate. $\\frac{x(x - 1)}{x - 1}$ draws the line $y = x$, but at 1 there is still a gap. The two are not the same function.', move: 4 },
      { say: 'Drop one number yourself. Which gate stops it?' },
    ],
    controls: [slider('x', '$x$', -5, 6, 0.5, 2.5, n1)],
    draw(g, at, v) {
      const end = at(6), line = at(5) * (1 - end), o = 1 - line, d = end ? 3 : at(1) + at(2) + at(3), balls = range(23, (i) => -5 + i / 2);
      hud(g);
      if (line > 0) { g.panel([60, 20, 280, 210], [-2, 4, -2, 4], () => { g.line([[-2, 0], [4, 0]], { c: 'soft', w: 1.2, o: line }); g.line([[0, -2], [0, 4]], { c: 'soft', w: 1.2, o: line }); g.line([[-2, -2], [0.9, 0.9]], { c: 'blue', w: 3, upto: clamp(line * 2) }); g.line([[1.1, 1.1], [4, 4]], { c: 'blue', w: 3, upto: clamp(line * 2 - 1) }); g.dot([1, 1], { r: 7, c: 'red', o: line, ring: true, w: 3 }); }, true); hud(g); g.text('x = 1 is still not let through', [200, 262], { size: 15, c: 'red', o: line }); }
      if (o <= 0) return;
      WALLS.forEach(([a, b, y, name], i) => { const p = end || i === 0 ? 1 : at(i), on = i === 0 ? Math.max(at(0), end) : p; if (on <= 0) return; g.line([[28, y], [382, y]], { c: 'soft', w: 1, o: 0.6 * on * o }); g.rect(X(a) - (a === b ? 6 : 0), y - 5, a === b ? 12 : X(b) - X(a), 10, { c: 'red', fill: 0.75, o: on * o }); g.text(name, [i === 0 ? 372 : 28, y + 18], { align: i === 0 ? 'right' : 'left', size: 12.5, c: 'soft', o: on * o }); });
      const show = end ? [Math.round(v.x * 2) / 2] : balls;
      for (const x of balls) { const mine = end > 0 && x === show[0], s = stop(x), depth = Math.min(s, d), y0 = LEVEL[Math.floor(depth)], y1 = LEVEL[Math.min(3, Math.floor(depth) + 1)], y = mix(y0, y1, depth - Math.floor(depth)), ok = s === 3; if (end && !mine) { g.dot([X(x), LEVEL[s]], { r: 3, c: ok ? 'green' : 'soft', o: 0.45 * end }); continue; } g.dot([X(x), mine ? LEVEL[s] : mix(18, y, Math.max(at(0), end))], { r: mine ? 8 : 5, c: ok ? (d > 2.95 ? 'green' : 'blue') : d >= s + 0.05 || mine ? 'red' : 'blue', o }); }
      const dom = Math.max(at(4), end); if (dom > 0) { g.line([[X(-2), 240], [X(1) - 6, 240]], { c: 'green', w: 5, upto: dom, o }); g.line([[X(1) + 6, 240], [X(4) - 6, 240]], { c: 'green', w: 5, upto: dom, o }); g.dot([X(-2), 240], { r: 5, c: 'green', o: dom * o }); g.dot([X(1), 240], { r: 5, c: 'green', ring: true, o: dom * o }); g.dot([X(4), 240], { r: 5, c: 'green', ring: true, o: dom * o }); }
      [-5, -2, 1, 4, 6].forEach((x) => g.text(String(x).replace('-', '−'), [X(x), 260], { size: 13, c: 'soft', o }));
      if (end) { const x = show[0], s = stop(x); g.text(s === 3 ? `f(${n1(x)}) = ${n2((Math.log(4 - x) * Math.sqrt(x + 2)) / (x - 1))}`.replace(/-/g, '−') : ['stopped by the root', 'stopped by the logarithm', 'stopped by the division'][s], [200, 284], { size: 15, bold: true, c: s === 3 ? 'green' : 'red', o: end }); }
    },
  },
  '3.3': {
    title: 'Steady growth is a straight line, on the right scale',
    beats: [
      { say: 'A culture doubles every 3 hours. On an ordinary scale it seems to sleep for a day and then to explode.', move: 4 },
      { say: 'But nothing changed along the way. Each step to the right is 3 hours, and each time the amount is multiplied by 2.', move: 4 },
      { say: 'So choose a scale where multiplying is what makes a step: 1, 2, 4, 8 at equal distances. The heights are now logarithms.', move: 5 },
      { say: 'The same factor in the same time is now the same rise for the same run. Slide the step along: it always fits. That is a straight line.', move: 4 },
      { say: 'The steepness is the rate. A culture that doubles every 5 hours gives a flatter line, however much there was at the start.', move: 4 },
      { say: 'To find when 100 is reached, divide the rise by the rise per hour: $t = \\frac{\\ln 100}{k}$, with $k = \\frac{\\ln 2}{3}$.', move: 4 },
      { say: 'Change the doubling time and the goal. Ten times the goal always costs the same extra time.' },
    ],
    controls: [slider('T', 'doubles in', 2, 6, 0.1, 3, (x) => `${n1(x)} h`), slider('q', 'goal', 1, 3, 0.05, 2, (q) => String(Math.round(10 ** q)))],
    draw(g, at, v) {
      const end = at(6), m = end ? 1 : at(2), T = end ? mix(3, v.T, end) : 3, G = end ? 10 ** mix(2, v.q, end) : 100, top = 1100, H = (y) => mix(y / 260, log2(y) / log2(top), m), Y = (y) => 232 - 212 * H(y), Xt = (t) => 48 + 13.5 * t, N = (t, D = T) => 2 ** (t / D), last = Math.min(24, T * log2(end ? top : 256));
      hud(g); g.line([[48, 232], [380, 232]], { c: 'soft', w: 1.5 }); g.line([[48, 232], [48, 16]], { c: 'soft', w: 1.5 }); [6, 12, 18, 24].forEach((t) => g.text(`${t} h`, [Xt(t), 247], { size: 12, c: 'soft' }));
      [1, 10, 100, 1000].forEach((y) => { if (m > 0.6) { g.line([[48, Y(y)], [380, Y(y)]], { c: 'soft', w: 0.8, o: 0.5 * (m - 0.6) * 2.5 }); g.text(String(y), [42, Y(y)], { align: 'right', size: 12, c: 'soft', o: (m - 0.6) * 2.5 }); } }); [100, 200].forEach((y) => { if (m < 0.4) g.text(String(y), [42, Y(y)], { align: 'right', size: 12, c: 'soft', o: 1 - 2.5 * m }); });
      g.line(range(121, (i) => { const t = (last * i) / 120; return [Xt(t), Y(N(t))]; }), { c: 'blue', w: 3.5, upto: end ? 1 : at(0) });
      const st = end ? 0 : at(1) * 8; for (let i = 0; i < 8; i++) { const p = clamp(st - i); if (p <= 0) continue; const a = [Xt(3 * i), Y(2 ** i)], b = [Xt(3 * i + 3), Y(2 ** i)], c = [b[0], Y(2 ** (i + 1))], o = p * (1 - at(4)); if (o <= 0) continue; g.line([a, b, c], { c: 'yellow', w: 2, o }); g.dot(c, { r: 4, c: 'yellow', o }); }
      const run = at(3) * (1 - at(4)); if (run > 0) { const t = 18 * at(3), y = N(t); g.poly([[Xt(t), Y(y)], [Xt(t + 6), Y(y)], [Xt(t + 6), Y(4 * y)]], { c: 'green', w: 2.5, fill: 0.35, o: run }); g.text('×4', [Xt(t + 6) + 14, Y(2 * y)], { size: 13.5, bold: true, c: 'green', o: run }); }
      const two = at(4) * (1 - end); if (two > 0) { g.line([[Xt(0), Y(8)], [Xt(24), Y(8 * N(24, 5))]], { c: 'pink', w: 3, upto: two }); g.text('doubles in 5 h', [Xt(4.4), Y(40)], { size: 13, c: 'pink', o: two * (1 - at(5)) }); g.text('doubles in 3 h', [Xt(15), Y(8)], { size: 13, c: 'blue', o: two * (1 - at(5)) }); }
      const go = Math.max(at(5), end); if (go > 0) { const t = T * log2(G), tx = Math.min(t, 24); g.line([[48, Y(G)], [Xt(tx), Y(G)]], { c: 'green', w: 2.5, upto: clamp(go * 2) }); if (go > 0.5 && t <= 24) { g.line([[Xt(tx), Y(G)], [Xt(tx), 232]], { c: 'green', w: 2.5, upto: go * 2 - 1 }); g.dot([Xt(t), Y(G)], { r: 5, c: 'green' }); } g.text(t <= 24 ? `goal ${Math.round(G)} after ${n1(t)} h` : `goal ${Math.round(G)} after ${n1(t)} h, off the picture`, [48, 278], { align: 'left', size: 15, bold: true, c: 'green', o: go }); }
      if (!go) { g.text('ordinary scale', [48, 278], { align: 'left', size: 14, c: 'soft', o: 1 - clamp(2 * m) }); g.text('equal steps mean times 2', [48, 278], { align: 'left', size: 14, c: 'soft', o: clamp(2 * m - 1) }); }
    },
  },
  '3.4': {
    title: 'The hyperbola has a sine and cosine too',
    beats: [
      { say: 'The point $(\\cos t, \\sin t)$ runs on the circle $x^2 + y^2 = 1$.', move: 4 },
      { say: 'Change one sign: $x^2 - y^2 = 1$ is a hyperbola. A point runs on it as well. Call its coordinates $\\cosh t$ and $\\sinh t$.', move: 4 },
      { say: 'They are made of $e^t$ and $e^{-t}$: half the sum, and half the difference. So $x + y = e^t$ and $x - y = e^{-t}$. The product is $x^2 - y^2 = 1$.', move: 4 },
      { say: 'Differentiate the halves: each of the two is the slope of the other, and no minus sign appears. So the point moves with the velocity $(y, x)$.', move: 4 },
      { say: 'Why call it $t$? On the circle the shaded slice has the area $\\frac{t}{2}$. On the hyperbola the slice up to the point has the area $\\frac{t}{2}$ as well.', move: 5 },
      { say: 'Far out $e^{-t}$ is almost nothing. So $x$ and $y$ are both close to $\\frac{1}{2}e^t$, and the curve closes in on the line $y = x$.', move: 4 },
      { say: 'Move $t$. The squares grow without bound, yet their difference stays 1.' },
    ],
    controls: [slider('t', '$t$', -1.6, 1.6, 0.05, 0.9, n2)],
    draw(g, at, v) {
      const end = at(6), hy = Math.max(at(1), end), T = end ? mix(1.6, v.t, end) : at(5) > 0 ? mix(1, 1.6, at(5)) : at(4) > 0 ? mix(0.05, 1, at(4)) : at(3) > 0 ? mix(-0.8, 1.1, at(3)) : at(2) > 0 ? mix(1.2, -0.8, at(2)) : mix(0.05, 1.2, at(1)), a = at(0) * 6.28, C = Math.max(0, 1 - at(5)) * (1 - end), P = [cosh(T), sinh(T)], c1 = at(1) > 0 ? (at(4) > 0 ? 1 : at(2) > 0 || at(3) > 0 ? 0.25 : 1 - 0.75 * at(1)) : 1;
      const K = 46, O = [118, 128], q = ([x, y]) => [O[0] + K * x, O[1] - K * y]; hud(g); g.line([[20, O[1]], [384, O[1]]], { c: 'soft', w: 1.2 }); g.line([[O[0], 12], [O[0], 244]], { c: 'soft', w: 1.2 });
      const slice = at(4) * (1 - at(5)) * (1 - end);
      if (slice > 0) { g.poly([q([0, 0]), ...range(31, (i) => q([Math.cos((T * i) / 30), Math.sin((T * i) / 30)]))], { c: 'blue', fill: 0.45, w: 0 }); }
      if (slice > 0 || end) g.poly([q([0, 0]), ...range(31, (i) => q([cosh((T * i) / 30), sinh((T * i) / 30)]))], { c: 'yellow', fill: 0.4, w: 0, o: Math.max(slice > 0 ? 1 : 0, end) });
      if (C > 0) { g.line(range(73, (i) => q([Math.cos((i * Math.PI) / 36), Math.sin((i * Math.PI) / 36)])), { c: 'blue', w: 2.5, o: C * c1 }); const A = at(1) > 0 ? (at(4) > 0 ? T : 0) : a; g.dot(q([Math.cos(A), Math.sin(A)]), { r: 6, c: 'blue', o: C * c1 }); }
      if (hy > 0) {
        g.line(range(61, (i) => { const s = -1.65 + (3.3 * i) / 60; return q([cosh(s), sinh(s)]); }), { c: 'yellow', w: 3, o: hy }); const as = Math.max(at(5), end); if (as) [1, -1].forEach((s) => g.line([q([0, 0]), q([2.5, 2.5 * s])], { c: 'soft', w: 1.5, dash: true, o: as * 0.9 }));
        if (at(3) > 0 && at(4) <= 0) { const p = q(P), w = q([P[0] + 0.45 * P[1], P[1] + 0.45 * P[0]]); g.arrow(p, w, { c: 'green', w: 3, o: clamp(at(3) * 4) }); }
        const legs = Math.max(at(2) * (1 - at(3)), end); if (legs > 0) { g.line([q([P[0], 0]), q(P)], { c: 'pink', w: 2.5, o: legs }); g.line([q([0, 0]), q([P[0], 0])], { c: 'green', w: 2.5, o: legs }); }
        g.dot(q(P), { r: 6.5, c: 'yellow', o: hy });
      }
      if (at(1) <= 0) { g.text(`x² + y² = 1`, [262, 90], { size: 16, c: 'blue', o: at(0) }); }
      const s = (x) => n2(x).replace('-', '−'), row = (t, o, c = 'ink') => g.text(t, [200, 272], { size: 15.5, bold: true, c, o });
      if (!end && at(2) > 0 && at(3) <= 0) row(`x + y = ${s(Math.exp(T))}     x − y = ${s(Math.exp(-T))}`, at(2)); if (at(1) > 0 && at(2) <= 0) row(`x = ${s(P[0])}     y = ${s(P[1])}`, at(1)); if (at(3) > 0 && at(4) <= 0) row(`velocity (${s(P[1])}, ${s(P[0])})`, at(3), 'green'); if (slice > 0) row(`t = ${s(T)}: both areas are ${s(T / 2)}`, 1); if (at(5) > 0 && !end) row(`x − y = ${s(Math.exp(-T))}`, at(5)); if (end) row(`${s(P[0] ** 2)} − ${s(P[1] ** 2)} = 1`, end);
    },
  },
  '12.2': {
    title: 'After a logarithm, rates simply add',
    beats: [
      { say: 'How fast does $y = \\frac{x^3 e^{2x}}{\\sqrt{x + 1}}$ grow? With product and quotient rule it is a heap of terms.', move: 3 },
      { say: 'Take logarithms. Products turn into sums, and powers come down: $\\ln y = 3\\ln x + 2x - \\frac{1}{2}\\ln(x + 1)$.', move: 4 },
      { say: 'At each $x$ the three heights, with their signs, add up to the white curve, $\\ln y$.', move: 4 },
      { say: 'Then the slopes add as well: $\\frac{3}{x} + 2 - \\frac{1}{2(x + 1)}$. Each factor gives its own short piece.' },
      { say: 'By the chain rule the slope of $\\ln y$ is $\\frac{y\'}{y}$: the growth as a share of what is there. So multiply by $y$ to get $y\'$.', move: 4 },
      { say: 'In $x^x$ base and exponent both move, and no power rule fits. The logarithm $x \\ln x$ does: its slope is $\\ln x + 1$. So the slope of $x^x$ is $x^x(\\ln x + 1)$.', move: 4 },
      { say: 'Move $x$. Which factor drives the growth near 0, and which one far out?' },
    ],
    controls: [slider('x', '$x$', 0.3, 2.4, 0.05, 1, n2)],
    draw(g, at, v) {
      const end = at(6), own = at(5) * (1 - end), x = end ? v.x : at(4) > 0 ? mix(1.6, 0.7, at(4)) : at(2) > 0 ? mix(0.5, 1.6, at(2)) : 1, sum = (t) => pieces.reduce((s, f) => s + f(t), 0), logs = Math.max(at(1), end), box = [30, 14, 250, 226];
      const real = (t) => Math.exp(sum(t)), y0 = -4, y1 = 7.6;
      if (own < 1) g.panel(box, [0, 2.5, y0, y1], () => {
        g.line([[0, 0], [2.5, 0]], { c: 'soft', w: 1.2, o: 1 - own }); if (logs < 1) g.plot((t) => real(t) / 9, 0.01, 2.5, { c: 'ink', w: 3, o: 1 - logs, upto: at(0) });
        if (logs > 0) { pieces.forEach((f, i) => g.plot(f, 0.2, 2.5, { c: COL[i], w: 2.5, o: logs * (1 - own) })); const s = Math.max(at(2), end); if (s > 0) { g.plot(sum, 0.36, 2.5, { c: 'ink', w: 3.5, o: 1 - own, upto: end ? 1 : s }); g.line([[x, y0], [x, y1]], { c: 'soft', w: 1, dash: true, o: s * (1 - own) }); [...pieces, sum].forEach((f, i) => { if (f(x) > y0) g.dot([x, f(x)], { r: 5, c: COL[i] ?? 'ink', o: s * (1 - own) }); }); }
          const d = Math.max(at(3), end); if (d > 0) [...pieces, sum].forEach((f, i) => { const m = i < 3 ? ds[i](x) : ds.reduce((a, h) => a + h(x), 0), w = 0.5 / Math.hypot(1, m / 3); g.line([[x - w, f(x) - w * m], [x + w, f(x) + w * m]], { c: COL[i] ?? 'ink', w: 2, o: d * (1 - own) }); }); }
      }, true);
      if (own > 0) { const p = mix(0.3, 1.7, at(5)), f = (t) => t ** t; g.panel(box, [0, 2.1, 0, 4], () => { g.plot(f, 0.01, 1.98, { c: 'blue', w: 3.5, o: own }); const m = f(p) * (Math.log(p) + 1); g.line([[p - 0.5, f(p) - 0.5 * m], [p + 0.5, f(p) + 0.5 * m]], { c: 'yellow', w: 2.5, o: own }); g.dot([p, f(p)], { r: 6, c: 'yellow', o: own }); g.line([[0, 0], [2.1, 0]], { c: 'soft', w: 1.2, o: own }); }, true); hud(g); g.text(`x = ${n2(p)}`, [294, 70], { align: 'left', size: 14, o: own }); g.text(`share ${n2(Math.log(p) + 1).replace('-', '−')}`, [294, 96], { align: 'left', size: 14, c: 'yellow', o: own }); g.text(`slope ${n2(f(p) * (Math.log(p) + 1)).replace('-', '−')}`, [294, 122], { align: 'left', size: 14, bold: true, o: own }); }
      hud(g); const o = 1 - own; if (logs > 0) ['3 ln x', '2x', '−½ ln(x + 1)'].forEach((t, i) => g.text(t, [294, 40 + 22 * i], { align: 'left', size: 14, c: COL[i], o: logs * o })); if (Math.max(at(2), end) > 0) g.text('sum: ln y', [294, 106], { align: 'left', size: 14, bold: true, o: Math.max(at(2), end) * o });
      const d = Math.max(at(3), end); if (d > 0 && o > 0) { const vals = ds.map((f) => f(x)), S = 26; let a = 30; vals.forEach((m, i) => { const w = S * Math.abs(m), left = m < 0 ? a - w : a; g.rect(left, i === 2 ? 266 : 252, w, 11, { c: COL[i], fill: 0.8, o: d * o }); a += S * m; }); g.text(`slopes add to ${n2(vals.reduce((s, m) => s + m, 0))}`, [30, 289], { align: 'left', size: 13.5, bold: true, o: d * o }); }
      const e = Math.max(at(4), end); if (e > 0 && o > 0) { const s = ds.reduce((a, f) => a + f(x), 0); g.text(`y = ${n2(real(x))}`, [294, 160], { align: 'left', size: 14, o: e * o }); g.text(`slope ${n2(real(x) * s)}`, [294, 184], { align: 'left', size: 14, bold: true, c: 'green', o: e * o }); }
    },
  },
};
