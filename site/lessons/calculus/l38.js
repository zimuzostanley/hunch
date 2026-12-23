// Chapter 38: pushing a spring in and out of its rhythm, and where the solution with a factor t comes from.
import { mix, slider, range, n1, n2, hud } from './lib.js';

/** y'' + b y' + y = cos(w t) from rest. Points [t, y, v]. */
const drive = (w, b, T, n) => { const h = T / n, out = [[0, 0, 0]]; let y = 0, v = 0; const f = (t, x, u) => Math.cos(w * t) - b * u - x; for (let i = 0; i < n; i++) { const t = i * h, a1 = f(t, y, v), a2 = f(t + h / 2, y + (h * v) / 2, v + (h * a1) / 2), vm = v + (h * a2) / 2; y += h * vm; v += h * f(t + h / 2, y - (h * vm) / 2, vm); out.push([t + h, y, v]); } return out; };

export default {
  '38.1': {
    title: 'Pushing in the right rhythm',
    beats: [
      { say: 'A weight hangs still on a spring. Then we push it in just the rhythm in which it swings by itself.', move: 5 },
      { say: 'Green: the push goes the way the weight is moving. Red: against it. In its own rhythm every push helps.' },
      { say: 'So each swing adds the same amount, and the height grows along a straight line. That is resonance.' },
      { say: 'Now push a little too fast. It starts well, but soon the push falls out of step, and it takes back what it gave.', move: 5 },
      { say: 'With friction the growth ends. The swing settles where friction eats as much as the push gives.', move: 4 },
      { say: 'Change the rhythm and the friction. How near to 1 must the rhythm be for a high swing, with little and with much friction?' },
    ],
    controls: [slider('w', 'rhythm of the push', 0.4, 1.8, 0.02, 0.9, n2), slider('b', 'friction', 0, 0.6, 0.01, 0.05, n2)],
    draw(g, at, v) {
      const end = at(5), w = mix(at(4) > 0 ? 1 : at(3) > 0 ? 1.16 : 1, v.w, end), b = mix(at(4) > 0 ? 0.18 : 0, v.b, end), T = 48, n = 480, P = drive(w, b, T, n), go = end > 0 ? 1 : at(4) > 0 ? at(4) : at(3) > 0 ? at(3) : 0.35 * at(0) + 0.65 * at(1), k = Math.max(1, Math.round(n * go)), top = Math.max(6, ...P.map((p) => Math.abs(p[1]))) * 1.05, col = Math.max(at(1), end), now = P[k];
      g.panel([12, 14, 58, 236], [0, 1, -top, top], () => { const y = now[1], zig = range(25, (i) => [0.5 + (i % 2 ? 0.2 : -0.2) * (i > 0 && i < 24 ? 1 : 0), top - ((top - y) * i) / 24]); g.line(zig, { c: 'soft', w: 2 }); g.rect(0.2, y - top * 0.06, 0.6, top * 0.12, { c: 'blue', w: 2, fill: 0.6 }); const f = Math.cos(w * now[0]) * top * 0.28; g.arrow([0.5, y], [0.5, y + f], { c: 'yellow', w: 4 }); }, true);
      g.panel([82, 14, 308, 236], [0, T + 1.2, -top, top], () => {
        g.line([[0, 0], [T, 0]], { c: 'soft', w: 1.5 }); const L = at(2) * (1 - (at(3) > 0 ? 1 : 0)); if (L > 0) { g.line([[0, 0], [T, T / 2]], { c: 'ink', w: 1.5, dash: true, upto: L }); g.line([[0, 0], [T, -T / 2]], { c: 'ink', w: 1.5, dash: true, upto: L }); }
        g.line(P.slice(0, k + 1).map((p) => [p[0], p[1]]), { c: 'blue', w: 3, o: 1 - col }); if (col > 0) { let i = 0; while (i < k) { const s = Math.cos(w * (P[i][0] + 0.05)) * P[i + 1][2] >= -1e-3; let j = i + 1; while (j < k && (Math.cos(w * (P[j][0] + 0.05)) * P[j + 1][2] >= -1e-3) === s) j++; g.line(P.slice(i, j + 1).map((p) => [p[0], p[1]]), { c: s ? 'green' : 'red', w: 3, o: col }); i = j; } } g.dot([now[0], now[1]], { r: 5, c: 'blue' });
      }, true);
      hud(g); g.text('time', [390, 262], { align: 'right', size: 13, c: 'soft' }); const A = 1 / Math.hypot(1 - w * w, b * w); g.text(`push ${n2(w)}, own rhythm 1`, [14, 284], { align: 'left', size: 14, c: 'yellow', o: Math.max(at(1), end) }); g.text(b > 0.005 ? `settles at ${n1(A)}` : 'no friction', [390, 284], { align: 'right', size: 14, bold: true, c: 'blue', o: Math.max(at(3), end) });
    },
  },
  '38.2': {
    title: 'Where the factor t comes from',
    beats: [
      { say: 'Two different roots give two solutions, $e^{rt}$ and $e^{st}$. Mixing them we can match any start.' },
      { say: 'Move the roots together. The two curves become one, and with only one curve we cannot match every start.', move: 4 },
      { say: 'Look at their difference before it is gone. It gets smaller, but its shape stays.', move: 3 },
      { say: 'Divide it by the distance of the roots. A multiple of a solution is a solution. This one does not shrink to nothing.', move: 3 },
      { say: 'It is a difference quotient in $r$. In the limit it is the derivative of $e^{rt}$ by $r$, and that is $t\\,e^{rt}$.' },
      { say: 'Move the roots yourself. Is there any jump at the moment they meet?' },
    ],
    controls: [slider('r', 'root r', -1.6, -0.3, 0.05, -0.7, n2), slider('d', 'distance to s', 0, 1, 0.01, 0.35, n2)],
    draw(g, at, v) {
      const end = at(5), r = mix(-0.6, v.r, end), d = mix(at(4) > 0 ? mix(0.12, 0.0001, at(4)) : mix(1.2, 0.12, at(1)), Math.max(v.d, 0.0001), end), s = r - d, T = 7, X = range(91, (i) => (T * i) / 90), D = (t) => Math.exp(r * t) - Math.exp(s * t), scale = mix(1, 1 / d, Math.max(at(3), end)), W = [0, T, -0.08, 1.35];
      g.panel([24, 20, 362, 226], W, () => {
        g.line([[0, 0], [T, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 1.35]], { c: 'soft', w: 1.5 }); g.line(X.map((t) => [t, Math.exp(r * t)]), { c: 'blue', w: 3, upto: at(0) }); g.line(X.map((t) => [t, Math.exp(s * t)]), { c: 'green', w: 3, upto: at(0) });
        const o = Math.max(at(2), end); if (o > 0) { g.line(X.map((t) => [t, D(t) * scale]), { c: 'yellow', w: 4, o }); if (at(3) <= 0) g.poly([...X.map((t) => [t, Math.exp(r * t)]), ...X.slice().reverse().map((t) => [t, Math.exp(s * t)])], { c: 'yellow', w: 0, fill: 0.35 * o }); } g.line(X.map((t) => [t, t * Math.exp(r * t)]), { c: 'red', w: 2, dash: true, o: Math.max(at(4), end) });
      }, true);
      hud(g); g.text('time', [386, 258], { align: 'right', size: 13, c: 'soft' }); g.text(`roots ${n2(r)} and ${n2(s)}`, [24, 284], { align: 'left', size: 14, c: 'blue' }); g.text(Math.max(at(3), end) > 0.5 ? 'difference, divided' : 'difference', [386, 40], { align: 'right', size: 13, c: 'yellow', o: Math.max(at(2), end) }); g.text('t times the first', [386, 284], { align: 'right', size: 14, c: 'red', o: Math.max(at(4), end) });
    },
  },
};
