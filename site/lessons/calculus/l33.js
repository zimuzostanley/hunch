// Chapter 33: two causes that add, steps downhill on a stretched bowl, the twist that makes a pass, and the fence that touches a contour.
import { mix, slider, range, n1, n2, hud, PI } from './lib.js';

const ring = (a, b, c, k = 60) => range(k + 1, (i) => { const w = (2 * PI * i) / k; return [Math.sqrt(c / a) * Math.cos(w), Math.sqrt(c / b) * Math.sin(w)]; });

export default {
  '33.1': {
    title: 'One rate, two causes',
    beats: [
      { say: 'A beetle on a warm floor. The lines join points of equal warmth, and each line is one degree warmer than the last.' },
      { say: 'It walks east only. Counting the lines it crosses gives $f_x$ for each step east.' },
      { say: 'It walks north only. Now it crosses $f_y$ lines for each step north.' },
      { say: 'It walks both ways at once. It ends on the same line as if it had gone east first and then north.' },
      { say: "So the crossings add: $f_xx'$ from going east and $f_yy'$ from going north. That is the chain rule." },
      { say: 'Choose its two speeds. For which walks does it stay equally warm? What do they have in common?' },
    ],
    controls: [slider('p', 'speed east', -4, 4, 0.1, 2, n1), slider('q', 'speed north', -3, 3, 0.1, -1, n1)],
    draw(g, at, v) {
      const end = at(5), A = 1.5, B = 1, S = [0, 0], east = mix(3.4 * at(1), v.p, end), north = mix(2.4 * at(2), v.q, end), both = Math.max(at(3), end), W = [-4.6, 4.6, -3.4, 3.4];
      g.panel([10, 8, 380, 246], W, () => {
        for (let c = -12; c <= 12; c++) { const p = [], y0 = (c - A * W[0]) / B, y1 = (c - A * W[1]) / B; p.push([W[0], y0], [W[1], y1]); const t = (y) => [(c - B * y) / A, y]; const a = y0 > W[3] ? t(W[3]) : p[0], b = y1 < W[2] ? t(W[2]) : p[1]; if (a[0] < W[1] && b[0] > W[0] && a[1] >= W[2] - 0.01) g.line([a, b], { c: c > 0 ? 'red' : c < 0 ? 'blue' : 'soft', w: 1.5, o: (0.25 + 0.06 * Math.abs(c)) * at(0) }); }
        const P = [east, 0], Q = [east, north], R = [0, north]; if (Math.abs(east) > 0.05) g.arrow(S, P, { c: 'yellow', w: 4, o: at(1) * (1 - 0.85 * at(2) * (1 - both)) });
        if (Math.abs(north) > 0.05 && at(2) > 0) { g.arrow(S, R, { c: 'green', w: 4, o: at(2) * (1 - both) }); g.arrow(P, Q, { c: 'green', w: 4, o: both }); }
        if (both > 0 && Math.hypot(...Q) > 0.05) g.arrow(S, [Q[0] * both, Q[1] * both], { c: 'ink', w: 3, o: both }); g.dot(S, { r: 6, c: 'ink' });
      });
      hud(g); const X = A * east, Y = B * north; g.text(`east ${n1(X)}`, [20, 280], { align: 'left', size: 14, c: 'yellow', o: at(1) }); g.text(`north ${n1(Y)}`, [130, 280], { align: 'left', size: 14, c: 'green', o: at(2) }); g.text(`warmer by ${n1(X + Y)}`, [384, 280], { align: 'right', size: 14, bold: true, o: Math.max(at(4), end) });
    },
  },
  '33.2': {
    title: 'How long a step dare you take',
    beats: [
      { say: 'A long narrow valley from above. The rings are contours, and the lowest point is in the middle.' },
      { say: 'At the start the steepest way down is at a right angle to the ring. It does not point at the middle.' },
      { say: 'Take small steps, always against the gradient. The steep way is done quickly. Along the valley it creeps.' },
      { say: 'Take longer steps. Across the valley it now jumps from wall to wall.' },
      { say: 'A little longer still, and each jump lands higher than the last. The steep direction sets the limit for both.' },
      { say: 'Choose the learning rate and the stretch. Which rate gets nearest in 12 steps?' },
    ],
    controls: [slider('e', 'learning rate', 0.02, 0.6, 0.005, 0.15, (x) => x.toFixed(3)), slider('s', 'stretch', 1, 6, 0.5, 3, n1)],
    draw(g, at, v) {
      const end = at(5), b = mix(4, v.s, end), e = mix(mix(mix(0.03, 0.03, at(2)), 0.225, at(3)), 0.262, at(4)), E = mix(e, v.e, end), n = 12, P = [[3.6, 1.1]]; for (let i = 0; i < n; i++) { const [x, y] = P.at(-1); P.push([x * (1 - 2 * E), y * (1 - 2 * b * E)]); }
      const W = [-4.2, 4.2, -2.75, 2.75], show = Math.max(at(2), end), ok = P.filter((p) => Math.abs(p[1]) < 2.7 && Math.abs(p[0]) < 4.2), cut = ok.length < P.length ? P.slice(0, P.findIndex((p) => Math.abs(p[1]) >= 2.7 || Math.abs(p[0]) >= 4.2) + 1).map((p, i, all) => { if (i < all.length - 1) return p; const o = all[i - 1], s = Math.min(1, ...[[0, 4.1], [1, 2.65]].map(([j, m]) => (Math.abs(p[j]) > m ? (Math.sign(p[j]) * m - o[j]) / (p[j] - o[j]) : 1))); return [o[0] + s * (p[0] - o[0]), o[1] + s * (p[1] - o[1])]; }) : P;
      g.panel([10, 8, 380, 249], W, () => {
        for (const c of [0.6, 2.4, 5.4, 9.6, 15]) g.line(ring(1, b, c).map((p) => [Math.max(W[0], Math.min(W[1], p[0])), Math.max(W[2], Math.min(W[3], p[1]))]), { c: 'soft', w: 1.5, o: 0.7, upto: at(0) });
        g.dot([0, 0], { r: 4, c: 'soft' }); const G = [2 * P[0][0], 2 * b * P[0][1]], L = Math.hypot(...G); if (at(1) > 0) g.arrow(P[0], [P[0][0] - (1.1 * at(1) * G[0]) / L, P[0][1] - (1.1 * at(1) * G[1]) / L], { c: 'yellow', w: 4, o: at(1) * (1 - 0.6 * show) });
        if (show > 0 && cut.length > 1) { g.line(cut, { c: 'red', w: 2, upto: show }); cut.forEach((p, i) => g.dot(p, { r: 3.5, c: 'red', o: i / n <= show ? 1 : 0 })); } g.dot(P[0], { r: 6, c: 'ink' });
      });
      hud(g); const [x, y] = P.at(-1); g.text(`rate ${E.toFixed(3)}`, [20, 282], { align: 'left', size: 14, c: 'yellow', o: show }); g.text(x * x + b * y * y > 999 ? 'after 12 steps: far off the map' : `after 12 steps: height ${(x * x + b * y * y).toFixed(2)}`, [384, 282], { align: 'right', size: 14, bold: true, o: show });
    },
  },
  '33.3': {
    title: 'A twist can turn a bowl into a pass',
    beats: [
      { say: 'Here is $f = x^2 + kxy + y^2$ from above, with $k = 0$. Yellow is higher than the middle. It is a bowl.' },
      { say: 'Cut it through the middle along a line. The curve on the right shows the cut.' },
      { say: 'Turn the cut right round. With $k = 0$ every cut is the same: it bends up.' },
      { say: 'Now let the twist $k$ grow. Along the two axes nothing changes. On one slant the cut gets flatter.' },
      { say: 'Past $k = 2$ that cut bends down. Up along the axes, down on the slant: it is a pass now.' },
      { say: 'Turn the cut and change $k$. For which $k$ is there a cut that is exactly flat, and what is $f_{xx}f_{yy} - f_{xy}^2$ then?' },
    ],
    controls: [slider('w', 'angle of the cut', 0, 180, 1, 120, (x) => `${x.toFixed(0)}°`), slider('k', 'k', -4, 4, 0.1, 2.5, n1)],
    draw(g, at, v) {
      const end = at(5), k = mix(mix(1.4 * at(3), 3.4, at(4)), v.k, end), w = (mix(mix(20 + 180 * at(2), 135, at(3)), v.w, end) * PI) / 180, f = (x, y) => x * x + k * x * y + y * y, c = Math.cos(w), s = Math.sin(w), q = f(c, s), W = 1.3, n = 23, st = (2 * W) / n;
      g.panel([12, 20, 212, 212], [-W, W, -W, W], () => {
        for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = -W + (i + 0.5) * st, y = -W + (j + 0.5) * st, z = f(x, y); if (Math.abs(z) > 0.04) g.rect(x - st / 2, y - st / 2, st, st, { c: z > 0 ? 'yellow' : 'blue', w: 0, fill: Math.min(0.75, 0.32 * Math.abs(z)) * at(0) }); }
        g.line([[-W, 0], [W, 0]], { c: 'soft', w: 1 }); g.line([[0, -W], [0, W]], { c: 'soft', w: 1 }); g.line([[-1.25 * c, -1.25 * s], [1.25 * c, 1.25 * s]], { c: 'red', w: 3.5, o: at(1) });
      });
      g.panel([238, 20, 150, 212], [-1.25, 1.25, -1.9, 1.9], () => { if (at(1) <= 0) return; g.line([[-1.25, 0], [1.25, 0]], { c: 'soft', w: 1, o: at(1) }); g.line(range(51, (i) => { const t = -1.2 + (2.4 * i) / 50; return [t, q * t * t]; }).filter((p) => Math.abs(p[1]) < 1.88), { c: 'red', w: 3.5, upto: at(1) }); g.dot([0, 0], { r: 4, c: 'ink', o: at(1) }); });
      hud(g); g.text(`k = ${n2(k)}`, [20, 268], { align: 'left', size: 15, bold: true, o: Math.max(at(3), end) }); g.text(q > 0.02 ? 'this cut bends up' : q < -0.02 ? 'this cut bends down' : 'this cut is flat', [384, 268], { align: 'right', size: 14, c: 'red', o: at(1) });
    },
  },
  '33.4': {
    title: 'The highest point along a fence',
    beats: [
      { say: 'A hill from above, with its contours. You may only walk along the yellow fence. Where is its highest point?' },
      { say: 'Here the fence cuts across a contour. One way along it goes up, so this is not the highest point.' },
      { say: 'Follow it up. As long as the fence crosses contours, you can go on climbing.' },
      { say: 'At the top the fence only touches a contour. For a moment they run side by side.' },
      { say: 'So their right angles agree. The gradient of the hill lies along the gradient of the fence: $\\nabla f = \\lambda\\nabla g$.' },
      { say: 'Walk along the fence, and move it. How is the best height connected with the length of the green arrow?' },
    ],
    controls: [slider('t', 'place on the fence', -1, 1, 0.02, -0.4, n2), slider('c', 'fence', 0.8, 2.4, 0.05, 1.3, n2)],
    draw(g, at, v) {
      const end = at(5), H = [2.35, 2.05], f = (x, y) => 5 - 0.55 * (x - H[0]) ** 2 - 1.1 * (y - H[1]) ** 2, G = (x, y) => [-1.1 * (x - H[0]), -2.2 * (y - H[1])], C = mix(1.7, v.c, end), F = (t) => { const w = PI / 4 + t * 0.95; return [C * 1.25 * Math.cos(w), C * Math.sin(w)]; }, ng = (p) => [p[0] / 1.5625, p[1]];
      let best = 0, bh = -9; for (let i = -100; i <= 100; i++) { const z = f(...F(i / 100)); if (z > bh) { bh = z; best = i / 100; } }
      const t = mix(mix(mix(-0.85, -0.8, at(1)), best, Math.max(at(2) * 0.8, at(3))), v.t, end), p = F(t), h = f(...p), W = [-0.2, 4.4, -0.1, 3.1];
      g.panel([10, 8, 370, 257], W, () => {
        for (const c of [4.7, 4, 3, 2, 1, 0]) g.line(ring(0.55, 1.1, 5 - c).map(([x, y]) => [x + H[0], y + H[1]]).filter(([x, y]) => x > W[0] && x < W[1] && y > W[2] && y < W[3]).length > 58 ? ring(0.55, 1.1, 5 - c).map(([x, y]) => [x + H[0], y + H[1]]) : [], { c: 'soft', w: 1.5, o: 0.8 });
        const R = Math.max(0.02, 5 - h), full = ring(0.55, 1.1, R, 120).map(([x, y]) => [x + H[0], y + H[1]]); const seg = []; for (const q of full) { if (q[0] > W[0] && q[0] < W[1] && q[1] > W[2] && q[1] < W[3]) { if (!seg.length || !seg.open) { seg.push([]); seg.open = true; } seg.at(-1).push(q); } else seg.open = false; } for (const s of seg) if (s.length > 1) g.line(s, { c: 'blue', w: 2.5, o: at(1) });
        g.line(range(61, (i) => F(-1 + i / 30)), { c: 'yellow', w: 4, upto: at(0) }); g.dot(H, { r: 4, c: 'blue' });
        const u = G(...p), m = ng(p), L = Math.hypot(...m), o = Math.max(at(4), end); if (o > 0) { g.arrow(p, [p[0] + (0.6 * m[0]) / L, p[1] + (0.6 * m[1]) / L], { c: 'yellow', w: 6, o: 0.6 * o }); if (Math.hypot(...u) > 0.15) g.arrow(p, [p[0] + 0.45 * u[0], p[1] + 0.45 * u[1]], { c: 'green', w: 3, o }); } g.dot(p, { r: 6, c: 'ink', o: at(1) });
      });
      hud(g); g.text(`height ${n2(h)}`, [20, 286], { align: 'left', size: 14, bold: true, o: at(1) }); g.text(`best on this fence ${n2(bh)}`, [384, 286], { align: 'right', size: 14, c: 'yellow', o: Math.max(at(3), end) });
    },
  },
};
