// Chapter 36: heights that no solution crosses, and a start that does not settle the future.
import { mix, slider, range, n1, n2, hud } from './lib.js';

const field = (g, f, [x0, x1, y0, y1], nx, ny, o = 1) => { const dx = (x1 - x0) / nx, dy = (y1 - y0) / ny; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + (i + 0.5) * dx, y = y0 + (j + 0.5) * dy, s = f(x, y), sx = dy / dx, k = 0.32 / Math.hypot(1 / dx, s / dy); void sx; g.line([[x - k, y - k * s], [x + k, y + k * s]], { c: 'soft', w: 1.5, o: 0.7 * o }); } };
const follow = (f, x, y, X, n = 160) => { const h = (X - x) / n, out = [[x, y]]; for (let i = 0; i < n; i++) { const a = f(x, y), b = f(x + h / 2, y + (h * a) / 2); y += h * b; x += h; if (Math.abs(y) > 20) break; out.push([x, y]); } return out; };

export default {
  '36.1': {
    title: 'Heights that nothing crosses',
    beats: [
      { say: 'Here the slope depends on the height alone: $y\' = y(1 - y)(y - 3)$, made gentler for the drawing. Each dash shows it.' },
      { say: 'At $y = 0$, 1 and 3 the slope is 0. So three level lines are solutions.' },
      { say: 'Start between two of them. The slope keeps one sign there, so the curve only moves one way.', move: 3 },
      { say: 'Can it cross the level line? At the meeting point two solutions would pass through one point. The law allows only one.', move: 3 },
      { say: 'So it can only come nearer for ever. Starts just above and below 1 part company, but near 0 or 3 all come together.', move: 3 },
      { say: 'Move the start. Which starts end at 3, and what does a tiny change near 1 do?' },
    ],
    controls: [slider('y', 'start', -0.6, 3.6, 0.02, 1.1, n2)],
    draw(g, at, v) {
      const end = at(5), f = (x, y) => 0.24 * y * (1 - y) * (y - 3), W = [0, 8, -0.8, 3.9], y0 = mix(2.3, v.y, end), T = end > 0 ? 8 : 0.02 + 7.98 * Math.max(0.35 * at(2), at(3)), P = follow(f, 0, y0, T);
      g.panel([20, 10, 364, 250], W, () => {
        field(g, f, W, 16, 13, at(0)); for (const h of [0, 1, 3]) g.line([[0, h], [8, h]], { c: h === 1 ? 'red' : 'green', w: 3, upto: at(1) });
        if (at(4) > 0 && end < 1) for (const s of [-0.6, 0.6, 0.93, 1.07, 1.6, 3.6]) g.line(follow(f, 0, s, 0.02 + 7.98 * at(4)), { c: s < 1 ? 'blue' : 'yellow', w: 2.5, o: 1 - end });
        const o = Math.max(at(2), end); if (o > 0) { g.line(P, { c: 'yellow', w: 4, o }); g.dot(P[0], { r: 5, c: 'yellow', o }); g.dot(P[P.length - 1], { r: 6, c: 'yellow', o }); }
      }, true);
      hud(g); g.text('time', [384, 282], { align: 'right', size: 13, c: 'soft' }); g.text(`now at ${P[P.length - 1][1].toFixed(7)}`, [20, 282], { align: 'left', size: 14, bold: true, c: 'yellow', o: Math.max(at(2), end) });
    },
  },
  '36.2': {
    title: 'When a start does not settle the future',
    beats: [
      { say: 'Water runs out through a hole in the bottom of a tank. Its height falls at the rate $\\sqrt{h}$.', move: 3 },
      { say: 'It does not only come near 0, it gets there, and in a finite time. Then the tank is empty and stays so.' },
      { say: 'Two tanks filled at different times both end empty. From then on their curves are the same.', move: 3 },
      { say: 'Now look at an empty tank. When did it run dry? Going back in time, every one of these curves fits.', move: 3 },
      { say: 'The reason is at 0: a tiny bit higher the slope is already much steeper. $\\sqrt h$ has no finite derivative there.' },
      { say: 'Compare with the rate $h$, or a power in between. From which power on do the curves stop reaching 0?' },
    ],
    controls: [slider('p', 'power of h', 0.3, 1.5, 0.05, 1, n2), slider('h', 'start height', 0.4, 3.6, 0.05, 2.4, n1)],
    draw(g, at, v) {
      const end = at(5), p = mix(0.5, v.p, end), T = 8, H = (h0, s, t) => { if (t < s) return null; const u = t - s; if (Math.abs(p - 1) < 1e-6) return h0 * Math.exp(-u); const b = h0 ** (1 - p) - (1 - p) * u; return p < 1 && b <= 0 ? 0 : b ** (1 / (1 - p)); }, C = (h0, s, X, m = 160) => range(m + 1, (i) => [s + ((X - s) * i) / m, H(h0, s, s + ((X - s) * i) / m)]), h0 = mix(2.6, v.h, end), t = end > 0 ? T : 0.01 + (T - 0.01) * Math.max(0.36 * at(0), at(1)), now = H(h0, 0, t);
      g.panel([14, 40, 84, 200], [0, 1, 0, 4], () => { g.rect(0.12, 0, 0.76, Math.max(0.001, now), { c: 'blue', w: 0, fill: 0.5 }); g.line([[0.12, 4], [0.12, 0], [0.42, 0]], { c: 'ink', w: 3 }); g.line([[0.58, 0], [0.88, 0], [0.88, 4]], { c: 'ink', w: 3 }); }, true);
      g.panel([112, 40, 276, 200], [0, T, -0.15, 4], () => {
        if (at(4) > 0) field(g, (x, y) => (y > 0 ? -(y ** p) : 0), [0, T, 0, 4], 14, 12, at(4)); g.line([[0, 0], [T, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 4]], { c: 'soft', w: 1.5 });
        const two = at(2) * (1 - end); if (two > 0) g.line(C(3.4, 1.6, 1.61 + (T - 1.61) * at(2)), { c: 'green', w: 3.5, o: 1 - end }); if (at(3) > 0 && end < 1) for (const e of [1.8, 2.5, 4.3, 5.9, 6.6]) g.line(C(4, e - 4, T).filter((q) => q[0] >= 0).filter((q) => q[0] >= T * (1 - at(3))), { c: 'yellow', w: 2.5, o: 0.9 * (1 - end) });
        g.line(C(h0, 0, t), { c: 'blue', w: 4 }); g.dot([t, now], { r: 6, c: 'blue' });
      }, true);
      hud(g); g.text('height', [118, 26], { align: 'left', size: 13, c: 'soft' }); g.text('time', [386, 262], { align: 'right', size: 13, c: 'soft' }); const dry = p < 1 ? h0 ** (1 - p) / (1 - p) : Infinity; g.text(dry < T ? `empty at ${n2(dry)}` : dry < 1e9 ? `empty at ${n1(dry)}, off the picture` : 'never empty', [112, 284], { align: 'left', size: 14, bold: true, c: 'blue', o: Math.max(at(1), end) });
    },
  },
};
