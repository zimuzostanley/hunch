// Chapter 37: an input whose every drop fades on its own, and a phase line that loses its resting points.
import { mix, slider, range, n1, n2, hud } from './lib.js';

export default {
  '37.1': {
    title: 'Every drop fades on its own',
    beats: [
      { say: 'A drug leaves the body at a rate proportional to what is there: $y\' + ay = 0$. One dose fades like $e^{-at}$.', move: 3 },
      { say: 'Take four doses at different times. Each one fades by itself, as if the others were not there.', move: 3 },
      { say: 'Stack them. The total in the body is the sum of what is left of each dose.' },
      { say: 'Now let the drug drip in evenly, $y\' + ay = q$. That is just many tiny doses, each with its own fading tail.' },
      { say: 'What came in at time $s$ has faded by $e^{-a(t-s)}$. Add this up over $s$. The factor $e^{at}$ in the method does just that.' },
      { say: 'Change the fading and the drip. The total settles where the loss balances the drip. What sets that level, and what sets the speed?' },
    ],
    controls: [slider('a', 'fading a', 0.2, 1.5, 0.05, 0.9, n2), slider('q', 'drip q', 0.2, 1.2, 0.05, 0.8, n2)],
    draw(g, at, v) {
      const end = at(5), a = mix(0.5, v.a, end), q = mix(0.6, v.q, end), T = 8, cols = ['blue', 'green', 'yellow', 'red'], doses = [0, 1.6, 3.2, 4.8].map((t) => [t, 1]), s = at(2), dr = at(3), now = at(1) > 0 ? T : T * at(0), left = (d, t) => (t < d[0] ? 0 : d[1] * Math.exp(-a * (t - d[0])));
      g.panel([22, 26, 362, 216], [0, T, -0.05, 2.6], () => {
        g.line([[0, 0], [T, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 2.6]], { c: 'soft', w: 1.5 });
        if (dr < 1) doses.forEach((d, i) => { const upTo = i === 0 ? now : T * at(1); if (upTo <= d[0]) return; const n = 80, X = range(n + 1, (k) => d[0] + ((upTo - d[0]) * k) / n), base = (t) => s * doses.slice(0, i).reduce((z, e) => z + left(e, t), 0); g.poly([...X.map((t) => [t, base(t) + left(d, t)]), ...X.slice().reverse().map((t) => [t, base(t)])], { c: cols[i], w: 0, fill: 0.35 * (1 - dr) }); g.line([[d[0], base(d[0])], ...X.map((t) => [t, base(t) + left(d, t)])], { c: cols[i], w: 3, o: 1 - dr }); });
        if (dr > 0) { const m = 16, h = T / m, B = (j, t) => range(j, (i) => i * h).reduce((z, u) => z + (t >= u ? q * h * Math.exp(-a * (t - u)) : 0), 0); for (let j = 0; j < Math.ceil(m * dr); j++) { const X = range(41, (k) => j * h + ((T - j * h) * k) / 40); g.poly([...X.map((t) => [t, B(j + 1, t)]), ...X.slice().reverse().map((t) => [t, B(j, t)])], { c: cols[j % 4], w: 0.5, fill: 0.35 }); } g.line(range(81, (k) => { const t = (T * k) / 80; return [t, (q / a) * (1 - Math.exp(-a * t))]; }), { c: 'ink', w: 3.5, upto: Math.max(at(4), end) }); if (q / a < 2.6) g.line([[0, q / a], [T, q / a]], { c: 'red', w: 1.5, dash: true, o: end }); }
      }, true);
      hud(g); g.text('in the body', [24, 14], { align: 'left', size: 13, c: 'soft' }); g.text('time', [384, 256], { align: 'right', size: 13, c: 'soft' }); g.text(`settles at q/a = ${n2(q / a)}${q / a >= 2.6 ? ', off the picture' : ''}`, [22, 284], { align: 'left', size: 14, bold: true, c: 'red', o: end });
    },
  },
  '37.2': {
    title: 'When two resting points meet',
    beats: [
      { say: 'Left: how fast a stock of fish grows, against its size $P$. Above 0 it grows, below 0 it shrinks.' },
      { say: 'Turn this into arrows on a line. They all run to the full lake. That point is stable, the empty lake is not.' },
      { say: 'Now catch a fixed number each year. This lowers the whole curve.', move: 3 },
      { say: 'There are two resting points now. Two lakes start almost alike, one just above the lower point and one just below. One recovers, the other dies out.', move: 3 },
      { say: 'Catch more. The two points come together, and then both are gone. A little more catch, and the lake is empty.', move: 4 },
      { say: 'Move the catch and the start. Just above the limit, how long does the stock seem to hold out?' },
    ],
    controls: [slider('h', 'catch', 0, 1.4, 0.02, 0.7, n2), slider('p', 'start', 0.1, 4.4, 0.05, 1.2, n1)],
    draw(g, at, v) {
      const end = at(5), h = mix(mix(0.6 * at(2), 1.08, at(4)), v.h, end), f = (p) => p * (1 - p / 4) - h, run = (p) => { const out = [[0, p]]; for (let i = 0; i < 240; i++) { p += (12 / 240) * f(Math.max(p, 0)); if (p <= 0) { out.push([((i + 1) * 12) / 240, 0]); break; } out.push([((i + 1) * 12) / 240, p]); } return out; }, D = 4 - 4 * h, roots = D >= 0 ? [2 - Math.sqrt(D), 2 + Math.sqrt(D)] : [], ar = Math.max(at(1), end);
      g.panel([14, 20, 180, 230], [-0.25, 4.7, -1.5, 1.35], () => {
        g.line([[0, 0], [4.7, 0]], { c: 'soft', w: 1.5 }); g.line([[0, -1.45], [0, 1.3]], { c: 'soft', w: 1.5 }); if (h > 0.01) g.line(range(47, (i) => [i / 10, (i / 10) * (1 - i / 40)]), { c: 'soft', w: 1.5, dash: true }); g.line(range(47, (i) => [i / 10, f(i / 10)]), { c: 'blue', w: 3.5, upto: at(0) });
        if (ar > 0) { for (const p of [0.35, 1, 1.7, 2.4, 3.1, 3.7, 4.35]) { const s = Math.sign(f(p)); if (Math.abs(f(p)) > 0.03) g.arrow([p - 0.2 * s, 0], [p + 0.2 * s, 0], { c: s > 0 ? 'green' : 'red', w: 3, o: ar }); } roots.forEach((p, i) => g.dot([p, 0], { r: 6, c: i ? 'green' : 'red', o: ar })); }
      }, true);
      g.panel([214, 20, 176, 230], [0, 12, -0.1, 4.7], () => {
        g.line([[0, 0], [12, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 4.6]], { c: 'soft', w: 1.5 }); const o = Math.max(at(1), end); roots.forEach((p, i) => g.line([[0, p], [12, p]], { c: i ? 'green' : 'red', w: 1.5, dash: true, o }));
        if (end < 1) for (const p of [0.4, 1.3, 2.4, 4.4]) g.line(run(p), { c: 'blue', w: 2.5, upto: at(1), o: 1 - end }); if (at(3) > 0 && at(4) < 1) for (const p of [0.66, 0.81]) g.line(run(p), { c: 'yellow', w: 3.5, upto: at(3), o: 1 - at(4) }); if (end > 0) { g.line(run(v.p), { c: 'yellow', w: 4, o: end }); g.dot([0, v.p], { r: 5, c: 'yellow', o: end }); }
      }, true);
      hud(g); g.text('growth', [22, 10], { align: 'left', size: 13, c: 'soft' }); g.text('stock P', [194, 262], { align: 'right', size: 13, c: 'soft' }); g.text('stock over time', [390, 262], { align: 'right', size: 13, c: 'soft', o: ar }); g.text(`catch ${n2(h)}, limit 1`, [22, 286], { align: 'left', size: 14, bold: true, c: h > 1 ? 'red' : 'blue', o: Math.max(at(2), end) });
    },
  },
};
