// Chapter 23: a class with a way out empties; a square beats time until one diagonal breaks the rhythm.
import { PIX, clamp, fix, mix, range, tour } from './tools.js';

const ring = (c, r, n = 28) => range(0, n).map((i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + r * Math.sin((2 * Math.PI * i) / n)]);
const push = (u, P) => u.map((_, j) => u.reduce((s, x, i) => s + x * P[i][j], 0));
const path = (u, P, n) => { const out = [u]; for (let i = 0; i < n; i++) out.push(push(out[i], P)); return out; };
const at2 = (H, t) => { const i = Math.min(H.length - 2, Math.floor(t)), f = clamp((t - i) * 1.6); return H[i].map((x, j) => mix(x, H[i + 1][j], f)); };
/** An arrow from the rim of one node to the rim of another, moved sideways by off. */
const arrow = (g, a, b, off, o) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1] * off, u[0] * off], p = [a[0] + u[0] * 27 + n[0], a[1] + u[1] * 27 + n[1]], q = [b[0] - u[0] * 27 + n[0], b[1] - u[1] * 27 + n[1]]; g.line([p, q], o); g.line([[q[0] - u[0] * 8 - u[1] * 4.5, q[1] - u[1] * 8 + u[0] * 4.5], q, [q[0] - u[0] * 8 + u[1] * 4.5, q[1] - u[1] * 8 - u[0] * 4.5]], { ...o, dash: false }); };

export default {
  '23.1': {
    title: 'One way out is enough',
    beats: [
      { say: 'Four states. States 1 and 2 lead to each other, and so do 3 and 4. All the sand starts in state 1.' },
      { say: 'Let it run for six steps. It sloshes between 1 and 2, and at each step a little of state 2 slips through to 3.', move: 4 },
      { say: 'No arrow leads back. Run on: the left pair can only lose, so in the end it is empty.', move: 4 },
      { say: 'States 1 and 2 are transient: each is visited only finitely often. 3 and 4 have no way out, so they are recurrent.' },
      { say: 'How often is state 1 visited? Add up its share at every step: 10 visits on average.' },
      { say: 'Change the leak from state 2. How small must it be before 1 and 2 count as recurrent?' },
    ],
    controls: [{ id: 'e', label: 'leak', min: 0, max: 0.6, step: 0.01, value: 0.1, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), e = end > 0 ? tour(end, v.e, 0.4) : 0.2, P = [[0.5, 0.5, 0, 0], [1 - e, 0, e, 0], [0, 0, 0.4, 0.6], [0, 0, 0.7, 0.3]], H = path([1, 0, 0, 0], P, 61), t = end > 0 ? 60 : 6 * at(1) + 54 * at(2), u = at2(H, t), pos = [[80, 45], [80, 145], [220, 145], [220, 45]], col = ['blue', 'blue', 'green', 'green'];
      const line = { c: 'soft', w: 1.6 }; arrow(g, pos[0], pos[1], 6, line); arrow(g, pos[1], pos[0], 6, line); arrow(g, pos[2], pos[3], 6, line); arrow(g, pos[3], pos[2], 6, line); arrow(g, pos[1], pos[2], 0, { c: 'red', w: 2.2, o: e > 0 ? 1 : 0.15 }); g.text(`leak ${fix(e, 2)}`, [150, 162], { size: 12.5, c: 'red', bold: true });
      pos.forEach((p, i) => { g.poly(ring(p, 24 * Math.sqrt(u[i]) * at(0)), { c: col[i], w: 0, fill: 0.75 }); g.poly(ring(p, 25), { c: col[i], w: 1.6, fill: 0 }); g.text(String(i + 1), [p[0] + (i < 2 ? -38 : 38), p[1]], { size: 15, bold: true, c: 'ink' }); });
      const ko = Math.max(at(3), end); g.text(e > 0 ? 'transient' : 'recurrent', [80, 192], { size: 13, bold: true, c: 'blue', o: ko }); g.text('recurrent', [220, 192], { size: 13, bold: true, c: 'green', o: ko });
      g.text(`step ${Math.round(t)}`, [330, 30], { size: 14, bold: true, c: 'ink' }); g.text(`left: ${fix(100 * (u[0] + u[1]), 1)}%`, [330, 54], { size: 14, bold: true, c: 'blue' });
      const s = Math.max(at(4), end), X = (n) => 40 + n * 5.4, Y = (p) => 284 - p * 72; g.line([[40, 284], [366, 284]], { c: 'soft', w: 1 }); range(0, 60).filter((n) => n <= t + 0.01).forEach((n) => g.rect(X(n), Y(H[n][0]), 4.2, 284 - Y(H[n][0]), { c: s * 62 > n ? 'yellow' : 'blue', w: 0, fill: 0.85 })); g.text('share in state 1 at each step', [250, 216], { size: 12, c: 'soft', o: clamp(at(1) * 3) });
      g.text(e > 0.004 ? `visits to 1: ${fix(2 / e, 1)}` : 'visits to 1: no end', [250, 238], { size: 13.5, bold: true, c: 'yellow', o: s });
    },
  },
  '23.2': {
    title: 'One diagonal breaks the beat',
    beats: [
      { say: 'A walker on a square moves to one of the two next corners at each step. It starts at the top left.' },
      { say: 'Follow the chances. After an odd number of steps it can’t be at the start. After an even number it is there with chance one half.', move: 5 },
      { say: 'Colour the corners in two colours. Every step swaps the colour, so every return takes an even number of steps: period 2.' },
      { say: 'Now let it also cut across, one time in five. Across and back round two sides is a return in three steps.' },
      { say: 'Two and three have no common beat. Run it again: the chance settles at one quarter for each corner.', move: 5 },
      { say: 'Change the chance of cutting across. Which value settles fastest, and what goes wrong at both ends?' },
    ],
    controls: [{ id: 'c', label: 'cut across', min: 0, max: 1, step: 0.01, value: 0.05, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, 0.95) : 0.2 * at(3), s = (1 - c) / 2, P = range(0, 3).map((i) => range(0, 3).map((j) => [0, s, c, s][(j - i + 4) % 4])), H = path([1, 0, 0, 0], P, 17), t = end > 0 ? 16 : at(3) > 0 ? 16 * at(4) : 16 * at(1), u = at2(H, t), pos = [[90, 45], [210, 45], [210, 155], [90, 155]], two = Math.max(at(2), end), col = (i) => (two > 0.5 && i % 2 ? 'yellow' : 'blue');
      const rim = (a, b, k) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [a, b].map((p, i) => mix(0, 1, 1) && [p[0] + ((i ? -1 : 1) * 26 * (b[0] - a[0])) / d, p[1] + ((i ? -1 : 1) * 26 * (b[1] - a[1])) / d]).map((p, i, A) => (i ? [mix(A[0][0], p[0], k), mix(A[0][1], p[1], k)] : p)); };
      range(0, 3).forEach((i) => g.line(rim(pos[i], pos[(i + 1) % 4], at(0)), { c: 'soft', w: 1.8, o: c > 0.995 ? 0.2 : 1 })); if (c > 0) [[0, 2], [1, 3]].forEach(([i, j]) => g.line(rim(pos[i], pos[j], 1), { c: 'red', w: 2, o: clamp(c * 5) }));
      pos.forEach((p, i) => { g.poly(ring(p, 21), { c: col(i), w: 0, fill: 0.22 * two }); g.poly(ring(p, 21 * Math.sqrt(u[i])), { c: col(i), w: 0, fill: 0.85 }); g.poly(ring(p, 21), { c: col(i), w: 1.8, fill: 0 }); g.text(fix(u[i], 2), [p[0] + (i === 1 || i === 2 ? 44 : -44), p[1]], { size: 13, bold: true, c: col(i) }); });
      g.text(`step ${Math.round(t)}`, [330, 40], { size: 14, bold: true, c: 'ink' }); g.text(`across ${fix(c, 2)}`, [330, 64], { size: 13, bold: true, c: 'red', o: clamp(c * 20 + end) });
      const X = (n) => 50 + n * 19, Y = (p) => 272 - p * 74; g.line([[44, 272], [370, 272]], { c: 'soft', w: 1 }); range(0, 16).forEach((n) => { if (n <= t + 0.01) g.rect(X(n), Y(H[n][0]), 13, 272 - Y(H[n][0]), { c: n % 2 ? 'yellow' : 'blue', w: 0, fill: 0.85 }); if (n % 2 === 0) g.text(String(n), [X(n) + 6, 285], { size: 11, c: 'soft' }); }); g.line([[44, Y(0.25)], [370, Y(0.25)]], { c: 'ink', w: 1, dash: true, o: 0.7 }); g.text('chance of being at the start', [270, 206], { size: 12, c: 'soft' });
    },
  },
};
