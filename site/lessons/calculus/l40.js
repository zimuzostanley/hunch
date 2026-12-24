// Chapter 40: completing a square, sums of distances, and why the rows of Pascal's triangle count choices.
import { mix, slider, range, n1, n0, hud, math } from './lib.js';

const pascal = (n) => { const R = [[1]]; for (let i = 1; i <= n; i++) R.push(range(i + 1, (k) => (R[i - 1][k - 1] ?? 0) + (R[i - 1][k] ?? 0))); return R; };

export default {
  '40.1': {
    title: 'The corner that is missing',
    beats: [
      { say: 'The blue square has the side $x$. The green strip is as high, and its width is $b$. Together they are $x^2 + bx$.' },
      { say: 'Cut the strip down the middle and lay one half on top.', move: 4 },
      { say: 'Now it is nearly a bigger square. Only the corner is missing, and both its sides are half of $b$.' },
      { say: 'Put the corner in. The whole is one square, so $x$ now stands in one place only.' },
      { say: 'With $b = 10$, find the $x$ for which blue and green are 39 together. How big is the whole square then?' },
    ],
    controls: [slider('b', 'width b', 0, 12, 1, 6, n0), slider('x', 'side x', 1, 8, 0.1, 5, n1)],
    draw(g, at, v) {
      const end = at(4), x = mix(5, v.x, end), b = mix(4 * at(0), v.b, end), h = b / 2, m = at(1), a = Math.min(1, m * 2), c = Math.max(0, m * 2 - 1);
      g.panel([16, 10, 236, 236], [-0.6, 14.4, -0.6, 14.4], () => {
        g.rect(0, 0, x, x, { c: 'blue', w: 2, fill: 0.5 }); g.rect(x, 0, h, x, { c: 'green', w: 2, fill: 0.45 });
        // the second half lifts off to the right, turns and settles on top
        const X = mix(x + h, 0, c), Y = mix(0, x + mix(0, 0, a), c), lift = Math.sin(Math.PI * Math.min(1, m)) * 2.2, turn = c;
        if (turn < 0.5) g.rect(X + lift, Y + lift * 0.4, mix(h, x, turn), mix(x, h, turn), { c: 'green', w: 2, fill: 0.45 }); else g.rect(X + lift * 0.4, Y + lift, mix(h, x, turn), mix(x, h, turn), { c: 'green', w: 2, fill: 0.45 });
        const o = Math.max(at(2), end); if (o > 0) g.rect(x, x, h, h, { c: 'red', w: 2.5, fill: 0.6 * Math.max(at(3), end) });
      }, true);
      hud(g); const s = 236 / 15, px = (t) => 16 + (t + 0.6) * s, py = (t) => 246 - (t + 0.6) * s;
      g.text('x', [px(x / 2), py(0) + 14], { size: 15, c: 'blue' }); g.text(m > 0.5 ? 'b/2' : 'b', [px(x + (m > 0.5 ? h / 2 : h)), py(0) + 14], { size: 14, c: 'green', o: b > 0.8 ? 1 : 0 });
      g.text('blue and green', [326, 60], { size: 14, c: 'soft' }); g.text(n1(x * x + b * x), [326, 84], { size: 20, bold: true, c: 'ink' }); const o2 = Math.max(at(2), end), o3 = Math.max(at(3), end);
      g.text('corner', [326, 122], { size: 14, c: 'soft', o: o2 }); g.text(n1(h * h), [326, 146], { size: 20, bold: true, c: 'red', o: o2 }); g.text('whole square', [326, 184], { size: 14, c: 'soft', o: o3 }); g.text(`${n1(x + h)}² = ${n1((x + h) ** 2)}`, [326, 208], { size: 18, bold: true, c: 'yellow', o: o3 });
      if (o3 > 0) math(g, 'x^2 + bx = \\left(x + \\frac b2\\right)^2 - \\left(\\frac b2\\right)^2', 60, 280, { size: 16, o: o3 });
    },
  },
  '40.2': {
    title: 'The way to several places',
    beats: [
      { say: 'The height of the curve is the distance from $x$ to one place. Left or right, it grows by 1 with each step.', move: 4 },
      { say: 'Two places: add the two distances. Between them a step nearer to one is a step away from the other.', move: 5 },
      { say: 'So the bottom is flat, at the height of their distance. Outside, each step counts twice.', move: 4 },
      { say: 'Now a third place comes in on the right. Along the flat part the first two do not care where you stand, so the third decides: every step towards it saves 1. One best point is left, the right end of the flat part.' },
      { say: 'Move the third place far away. Where is the best point then, and why does it not follow?' },
    ],
    controls: [slider('c', 'third place', -5, 15, 0.1, 6, n1), slider('x', 'you stand at', -5, 15, 0.1, 4, n1)],
    draw(g, at, v) {
      const end = at(4), P = [1, 5, mix(9, v.c, end)], W = [1, Math.max(at(1), 0), Math.max(at(3), 0)], F = (x) => P.reduce((s, p, i) => s + W[i] * Math.abs(x - p), 0), walk = at(0) < 1 ? mix(-3, 4, at(0)) : at(1) < 1 ? 4 - 2.6 * Math.sin(at(1) * Math.PI) * 0.9 : at(2) < 1 || at(3) <= 0 ? mix(4, 8, at(2)) : mix(8, 5, at(3)), x = mix(walk, v.x, end), top = 26, C = ['blue', 'green', 'red'];
      g.panel([14, 12, 376, 196], [-5, 15, 0, top], () => { g.line(range(401, (i) => { const t = -5 + i / 20; return [t, F(t)]; }), { c: 'yellow', w: 3.5 }); g.line([[x, 0], [x, Math.min(top, F(x))]], { c: 'soft', w: 1.5, dash: true }); let y = 0; P.forEach((p, i) => { const h = W[i] * Math.abs(x - p); if (h > 0.02) g.line([[x, y], [x, Math.min(top, y + h)]], { c: C[i], w: 6 }); y += h; }); g.dot([x, F(x)], { r: 6, c: 'yellow' }); }, true);
      g.panel([14, 212, 376, 62], [-5, 15, -3, 1], () => { g.line([[-5, 0], [15, 0]], { c: 'soft', w: 2 }); P.forEach((p, i) => { if (W[i] > 0.01) { g.line([[x, -0.7 * (i + 1)], [p, -0.7 * (i + 1)]], { c: C[i], w: 5, o: W[i] }); g.dot([p, 0], { r: 7, c: C[i], o: W[i] }); } }); g.dot([x, 0], { r: 6, c: 'yellow' }); }, true);
      hud(g); g.text(`all together ${n1(F(x))}`, [200, 290], { size: 14, bold: true, c: 'yellow' });
    },
  },
  '40.3': {
    title: 'Counting the choices',
    beats: [
      { say: 'Multiply out $(a + b)^n$. From each bracket take $a$, a step to the left, or $b$, a step to the right.', move: 4 },
      { say: 'Another order of the same steps ends at the same place. It gives the same product.', move: 4 },
      { say: 'So a coefficient is the number of paths to its place.', move: 3 },
      { say: 'Every path to a place comes through one of the two above it. So each number is the sum of those two.', move: 4 },
      { say: 'Now let each step to the right count more or less than one to the left. Where does the largest number of the last row go?' },
    ],
    controls: [slider('n', 'brackets n', 2, 9, 1, 7, n0), slider('w', 'weight of a right step', 0.2, 4, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(4), n = end > 0 ? Math.round(v.n) : 5, w = mix(1, v.w, end), R = pascal(n), W = R.map((r) => r.map((c, k) => c * w ** k)), pos = (i, k) => [k - i / 2, -i], last = W[n], best = last.indexOf(Math.max(...last)), S = 268 / (n + 0.9);
      const A = [1, 0, 1, 0, 0].slice(0, n), B = [0, 0, 1, 1, 0].slice(0, n), trail = (s, t) => { const o = [[0, 0]]; let k = 0; s.forEach((d, i) => { k += d; o.push(pos(i + 1, k)); }); const m = t * s.length, j = Math.floor(m), out = o.slice(0, j + 1); if (j < s.length) out.push([mix(o[j][0], o[j + 1][0], m - j), mix(o[j][1], o[j + 1][1], m - j)]); return out; };
      g.panel([10, 8, 380, 272], [-(380 / S) / 2, (380 / S) / 2, -n - 0.45, 0.45], () => {
        for (let i = 0; i < n; i++) for (let k = 0; k <= i; k++) for (const d of [0, 1]) g.line([pos(i, k), pos(i + 1, k + d)], { c: 'soft', w: 1.2, o: 0.6 });
        if (at(3) > 0 && end < 1) { const o = Math.sin(Math.PI * Math.min(1, at(3))) * 0.6 + 0.4; for (const k of [1, 2]) g.line([pos(4, k), pos(5, 2)], { c: 'yellow', w: 5, o: o * (1 - end) }); }
        if (end < 1 && at(2) < 1) { g.line(trail(A, at(0)), { c: 'blue', w: 5, o: 1 - at(2) }); if (at(1) > 0) g.line(trail(B, at(1)), { c: 'green', w: 5, o: 1 - at(2) }); }
        const o = Math.max(at(2), end); for (let i = 0; i <= n; i++) for (let k = 0; k <= i; k++) { const p = pos(i, k), hot = end > 0 && i === n ? last[k] / last[best] : 0; g.dot(p, { r: 5 + 9 * o, c: hot > 0.999 ? 'red' : 'blue', o: o > 0 ? (end > 0 && i === n ? 0.25 + 0.75 * hot : 0.45) : 0.9 }); if (o > 0) g.text(W[i][k] >= 1000 ? `${n0(W[i][k] / 1000)}k` : W[i][k] < 9.95 && Math.abs(w - 1) > 0.01 ? n1(W[i][k]) : n0(W[i][k]), p, { size: n > 7 ? 11 : 13, bold: true, c: 'ink', o }); }
      }, true);
      if (at(2) < 0.5 && end <= 0) math(g, at(1) > 0 ? 'babaa\\ \\text{and}\\ aabba' : 'babaa', 14, 284, { size: 16 });
    },
  },
};
