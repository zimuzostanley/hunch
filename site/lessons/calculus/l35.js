// Chapter 35: the hole that defeats the test, spin and spread carried by a flow, and why only 1/z survives a loop.
import { mix, slider, range, n0, n2, hud, PI, math } from './lib.js';

const turn = (a, b) => { let d = b - a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };

export default {
  '35.1': {
    title: 'A field that knows where the hole is',
    beats: [
      { say: 'This field pushes round a hole, and less and less farther out. It has no curl at any point where it is defined.' },
      { say: 'Walk a loop beside the hole. On part of the way the push helps you, on the rest it works against you.', move: 4 },
      { say: 'Watch the line from the hole to you. The work so far is just the angle this line has turned. After the loop it is back at 0.', move: 4 },
      { say: 'Now take a loop with the hole inside. The line never turns back, so the work keeps growing, up to $2\\pi$.', move: 4 },
      { say: 'Farther out the push is weaker but the way is longer. The total is $2\\pi$ again.', move: 4 },
      { say: 'Move and resize the loop. Which totals can you get, and when does the total jump?' },
    ],
    controls: [slider('c', 'centre', -1.2, 1.7, 0.05, 1.35, n2), slider('r', 'radius', 0.4, 1.2, 0.05, 1.05, n2)],
    draw(g, at, v) {
      const end = at(5), s3 = at(3) > 0 ? 1 : 0, s4 = at(4) > 0 ? 1 : 0, c = mix(s3 ? 0.25 : 1.75, v.c, end), rad = mix(s4 ? 1.65 : s3 ? 0.9 : 0.95, v.r, end), T = end > 0 ? 1 : s4 ? at(4) : s3 ? at(3) : at(2) > 0 ? at(2) : at(1), P = (t) => [c + rad * Math.cos(2 * PI * t), rad * Math.sin(2 * PI * t)], n = 240, W = [0]; let near0 = 9;
      for (let i = 1; i <= n; i++) { const a = P((i - 1) / n), b = P(i / n); near0 = Math.min(near0, Math.hypot(...b)); W.push(W[i - 1] + turn(Math.atan2(a[1], a[0]), Math.atan2(b[1], b[0]))); }
      const hit = Math.abs(Math.abs(c) - rad) < 0.03, k = Math.round(T * n), me = P(T), show = Math.max(at(1), s3);
      g.panel([8, 40, 222, 201], [-2.4, 2.9, -2.4, 2.4], () => {
        for (const x of range(7, (i) => -2.1 + 0.75 * i)) for (const y of range(7, (i) => -2.1 + 0.7 * i)) { const d = x * x + y * y; if (d > 0.3) { const l = Math.min(0.5, 0.5 / Math.sqrt(d)) * at(0) / Math.sqrt(d); g.arrow([x, y], [x - y * l, y + x * l], { c: 'soft', w: 1.5, o: 0.7 }); } }
        g.circle([0, 0], 0.09, { c: 'red', w: 2, fill: 0.3 }); g.line(range(n + 1, (i) => P(i / n)), { c: 'blue', w: 2, o: 0.5 * show }); g.line(range(k + 1, (i) => P(i / n)), { c: 'blue', w: 4, o: show });
        if (show > 0) { g.line([[0, 0], me], { c: 'yellow', w: 2.5, o: Math.max(at(2), s3) }); g.dot(me, { r: 6, c: 'blue', o: show }); }
      });
      g.panel([240, 24, 152, 230], [-0.05, 1.08, -3.4, 7], () => { g.line([[0, 0], [1.05, 0]], { c: 'soft', w: 1.5, o: show }); g.line([[0, 2 * PI], [1.05, 2 * PI]], { c: 'soft', w: 1, dash: true, o: show }); if (!hit) { g.line(range(k + 1, (i) => [i / n, W[i]]), { c: 'yellow', w: 3, o: show }); g.dot([T, W[k]], { r: 5, c: 'yellow', o: show }); } }, true);
      hud(g); g.text('2π', [248, 30], { align: 'left', size: 14, c: 'soft', o: show }); g.text('work so far', [316, 262], { size: 13, c: 'yellow', o: show }); g.text(hit ? 'the loop meets the hole' : `total work ${n2(Math.abs(W[k]) < 5e-3 ? 0 : W[k])}`, [20, 286], { align: 'left', size: 14, bold: true, c: hit ? 'red' : 'yellow', o: show });
    },
  },
  '35.2': {
    title: 'Spin and spread',
    beats: [
      { say: 'Arrows show where water goes. Drop a patch of ink on it, with a small cross in the middle.' },
      { say: 'Here everything runs outwards. The patch grows, and the cross does not turn. That is divergence without curl.', move: 3 },
      { say: 'Here everything goes round. The patch keeps its size, and the cross turns. That is curl without divergence.', move: 3 },
      { say: 'Now the water only moves sideways, faster higher up. The cross still turns: its top is pushed more than its bottom.', move: 3 },
      { say: 'So curl is not about going round in circles. It compares neighbours: $Q_x - P_y$. Divergence is $P_x + Q_y$.' },
      { say: 'Mix the three flows. Let round and sideways cancel, so that the cross stands still. Does the water still go round the centre then?' },
    ],
    controls: [slider('d', 'outwards', -1, 1, 0.05, 0.3, n2), slider('s', 'round', -1, 1, 0.05, 0.6, n2), slider('h', 'sideways', -2, 2, 0.05, 0, n2)],
    draw(g, at, v) {
      const end = at(5), k = at(3) > 0 ? 3 : at(2) > 0 ? 2 : 1, base = k === 1 ? [0.7, 0, 0] : k === 2 ? [0, 0.9, 0] : [0, 0, 1.4], [d, s, h] = base.map((b, i) => mix(b, [v.d, v.s, v.h][i], end)), T = end > 0 ? 0.8 : k === 3 ? 0.9 * at(3) : k === 2 ? 1.1 * at(2) : 0.9 * at(1), F = (x, y) => [d * x - s * y + h * y, s * x + d * y];
      const flow = ([x, y]) => { const m = 24, e = T / m; for (let i = 0; i < m; i++) { const a = F(x, y), b = F(x + (e * a[0]) / 2, y + (e * a[1]) / 2); x += e * b[0]; y += e * b[1]; } return [x, y]; }, C0 = [0.55, 0.45], q = 0.42, edge = range(41, (i) => [C0[0] + q * Math.cos((2 * PI * i) / 40), C0[1] + q * Math.sin((2 * PI * i) / 40)]), E = edge.map(flow), c = flow(C0), curl = 2 * s - h, ang = (curl / 2) * T, sh = at(0);
      g.panel([20, 8, 360, 250], [-2.9, 2.9, -2, 2], () => {
        for (const x of range(9, (i) => -2.6 + 0.65 * i)) for (const y of range(6, (i) => -1.7 + 0.68 * i)) { const [a, b] = F(x, y), l = 0.24; if (Math.hypot(a, b) > 0.05) g.arrow([x, y], [x + a * l, y + b * l], { c: 'soft', w: 1.5, o: 0.6 * sh }); }
        g.line(edge, { c: 'blue', w: 1.5, dash: true, o: 0.7 }); g.poly(E, { c: 'blue', w: 2.5, fill: 0.3 }); for (const a of [ang, ang + PI / 2]) g.line([[c[0] - 0.22 * Math.cos(a), c[1] - 0.22 * Math.sin(a)], [c[0] + 0.22 * Math.cos(a), c[1] + 0.22 * Math.sin(a)]], { c: a === ang ? 'yellow' : 'ink', w: 3.5 });
      });
      hud(g); const o = Math.max(at(1), end); g.text(`area × ${n2(Math.exp(2 * d * T))}`, [20, 284], { align: 'left', size: 14, bold: true, c: 'blue', o }); g.text(`cross turned ${n0((ang * 180) / PI) === '-0' ? 0 : n0((ang * 180) / PI)}°`, [384, 284], { align: 'right', size: 14, bold: true, c: 'yellow', o }); g.text(`divergence ${n2(2 * d)}, curl ${n2(curl)}`, [202, 266], { size: 13, c: 'soft', o: Math.max(at(4), end) });
    },
  },
  '35.3': {
    title: 'Why only 1/z survives a loop',
    beats: [
      { say: 'Go round the circle in small steps $dz$. Each step is at right angles to $z$.', move: 3 },
      { say: 'Multiply each step by a function of $z$, and lay the results end to end on the right. With $f(z) = z$ they curl up and close.', move: 4 },
      { say: 'Take $f(z) = \\frac1z$. Dividing by $z$ takes out just the turning of the step. Every piece now points straight up.', move: 4 },
      { say: 'So nothing cancels. On a smaller circle the steps are shorter, but $\\frac1z$ is larger. The sum stays $2\\pi i$.' },
      { say: 'Take $\\frac{1}{z^2}$. Now it takes out too much, and the pieces turn the other way and close again.', move: 4 },
      { say: 'Choose the power and how far round to go. How many times does each closed path go round?' },
    ],
    controls: [slider('n', 'power of z', -4, 3, 1, 2, n0), slider('t', 'way round', 0, 1, 0.01, 0.6, n2)],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? Math.round(v.n) : at(4) > 0 ? -2 : at(2) > 0 ? -1 : 1, T = end ? mix(1, v.t, at(5)) : at(4) > 0 ? at(4) : at(2) > 0 ? at(2) : at(1) > 0 ? at(1) : at(0), m = 40, k = Math.round(T * m), st = (2 * PI) / m, R = end ? 1 : at(4) > 0 ? mix(0.6, 1, Math.min(1, 5 * at(4))) : mix(1, 0.6, at(3)), z = (i) => [R * Math.cos(i * st), R * Math.sin(i * st)], sum = [[0, 0]], on = Math.max(at(1), end ? 1 : 0);
      for (let i = 0; i < m; i++) { const a = (n + 1) * (i + 0.5) * st + PI / 2, p = sum[i]; const q = R ** (n + 1) * (n === -1 ? st : (2 * Math.sin(((n + 1) * st) / 2)) / (n + 1)); sum.push([p[0] + q * Math.cos(a), p[1] + q * Math.sin(a)]); }
      g.panel([10, 40, 190, 200], [-1.45, 1.45, -1.5, 1.5], () => { g.line([[-1.4, 0], [1.4, 0]], { c: 'soft', w: 1 }); g.line([[0, -1.4], [0, 1.4]], { c: 'soft', w: 1 }); g.line(range(m + 1, z), { c: 'blue', w: 1.5, o: 0.5 }); for (const i of range(k, (i) => i)) g.line([z(i), z(i + 1)], { c: i % 2 ? 'blue' : 'green', w: 4 }); const w = z(k); g.line([[0, 0], w], { c: 'ink', w: 2 }); g.arrow(w, [w[0] - (0.42 * w[1]) / R, w[1] + (0.42 * w[0]) / R], { c: 'yellow', w: 3 }); g.dot(w, { r: 5, c: 'ink' }); });
      g.panel([210, 8, 180, 260], [-2.7, 2.7, -1.2, 6.6], () => { if (on <= 0) return; g.line([[-2.2, 0], [2.2, 0]], { c: 'soft', w: 1, o: on }); g.line([[0, -1.1], [0, 6.5]], { c: 'soft', w: 1, o: on }); for (const i of range(k, (i) => i)) g.line([sum[i], sum[i + 1]], { c: i % 2 ? 'blue' : 'green', w: 4, o: on }); g.dot(sum[k], { r: 6, c: 'yellow', o: on }); });
      hud(g); g.text('steps dz', [105, 262], { size: 13, c: 'soft' }); const S = sum[k], u = Math.abs(S[0]) < 0.01 ? 0 : S[0], w = Math.abs(S[1]) < 0.01 ? 0 : S[1]; math(g, n === -1 ? 'f(z) = 1/z' : n === 0 ? 'f(z) = 1' : n === 1 ? 'f(z) = z' : n > 0 ? `f(z) = z^${n}` : `f(z) = 1/z^${-n}`, 105, 24, { size: 16, o: on, align: 'center' }); g.text(`sum ${n2(u)} ${w < 0 ? '−' : '+'} ${n2(Math.abs(w))} i`, [300, 286], { size: 14, bold: true, c: 'yellow', o: on });
    },
  },
};
