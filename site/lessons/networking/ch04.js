// Chapter 4: which upgrade Shannon rewards, and how a longer cable closes the eye.
import { clamp, during, mix } from '../stage.js';
import { seeded } from '../../books/kit.js';
import { lesson, slide, dp } from './lib.js';

const lg = Math.log2, NOW = (x) => lg(1 + x), POWER = (x) => lg(1 + 2 * x), BAND = (x) => 2 * lg(1 + x / 2);
lesson('4.1', 'Double the power, or double the band?', [
  'Shannon: a band $B$ hertz wide with signal-to-noise ratio $x$ carries $B\\log_2(1+x)$ bits a second. The curve bends over.',
  'Upgrade one: double the transmit power. That doubles $x$, and the curve rises by less than one bit per hertz.',
  'Upgrade two: double the band. Twice the hertz, but the same power is spread over twice the noise, so $x$ halves.',
  'With a strong signal the wider band wins easily. Halving a large $x$ costs one bit, and there are twice as many hertz.',
  'With a weak signal it is the other way round. Capacity is nearly proportional to $x$ here, so halving it undoes the doubling.',
  'The two curves cross at $x = 4$. Slide the signal strength and see which upgrade is worth buying.',
], [slide('x', '$S/N$', 0.5, 20, 12, 0.5)], (g, at, v) => {
  const end = at(5), x = end ? v.x : at(4) > 0 ? mix(14, 1.5, at(4)) : 14, mark = Math.max(at(3), end);
  g.panel([46, 20, 330, 212], [0, 20, 0, 9], () => {
    g.line([[0, 0], [20, 0]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [0, 9]], { c: 'soft', w: 1.5 });
    g.plot(NOW, 0, 20, { c: 'ink', upto: at(0), w: 2.5 }); g.plot(POWER, 0, 20, { c: 'yellow', upto: at(1), w: 2.5 }); g.plot(BAND, 0, 20, { c: 'blue', upto: at(2), w: 2.5 });
    g.line([[x, 0], [x, 9]], { c: 'soft', w: 1, dash: true, o: mark }); [[NOW, 'ink'], [POWER, 'yellow'], [BAND, 'blue']].forEach(([f, c]) => g.dot([x, f(x)], { c, r: 4, o: mark }));
    g.line([[4, 0], [4, BAND(4)]], { c: 'green', w: 1.5, o: end });
  });
  g.text('bits per second, per hertz of the old band', [212, 12], { c: 'soft', size: 11, o: at(0) }); g.text('S/N', [384, 244], { c: 'soft', size: 12, o: at(0), align: 'right' }); g.text('4', [46 + 330 * 0.2, 242], { c: 'green', size: 12, o: end });
  const row = (s, f, c, y, o) => { g.text(s, [54, y], { c, size: 13, align: 'left', o }); g.text(dp(f(x), 2), [346, y], { c, size: 13, align: 'right', bold: true, o }); };
  row('as it is', NOW, 'ink', 256, Math.max(at(0), 0)); row('double the power', POWER, 'yellow', 271, at(1)); row('double the band', BAND, 'blue', 286, at(2));
  g.text(BAND(x) > POWER(x) + 0.005 ? 'band wins' : POWER(x) > BAND(x) + 0.005 ? 'power wins' : 'equal', [262, 256], { c: BAND(x) > POWER(x) ? 'blue' : 'yellow', size: 13, bold: true, o: mark });
});

// The same sixteen bits after a cable: weaker, with rounded edges, and with noise on top.
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0], NOISE = (() => { const r = seeded(11); return Array.from({ length: 400 }, () => r() + r() + r() - 1.5); })();
const wave = (len, rate, noise) => { const gain = Math.exp(-len / 70), tau = (len / 100) * rate * 0.55 + 0.02, pts = []; let y = BITS[0] ? 1 : -1; for (let i = 0; i < BITS.length * 20; i++) { const want = BITS[Math.floor(i / 20)] ? 1 : -1; y += (want - y) * (1 - Math.exp(-1 / (20 * tau))); pts.push(gain * y + noise * NOISE[i % 400] * 0.07); } return pts; };
lesson('4.2', 'How a longer cable closes the eye', [
  'A transmitter sends bits as two voltage levels. At the transmitter the wave is square and the receiver’s job looks trivial.',
  'A cable weakens the signal. The longer it is, the smaller the swing between a 1 and a 0.',
  'It also rounds the edges, because it passes high frequencies badly. Each pulse starts to lean into the next.',
  ['Cut the wave into bit-sized pieces and lay them on top of each other. The gap in the middle is the eye. The receiver samples there.', 4],
  'Noise thickens every trace. Bits are read correctly only while the eye stays open.',
  'Lengthen the cable, or send symbols faster, and find where the eye shuts. The two closures look different.',
], [slide('len', 'cable, m', 5, 150, 60, 5), slide('rate', 'symbol rate', 0.5, 3, 1, 0.1, (x) => `${dp(x, 1)}×`)], (g, at, v) => {
  const end = at(5), len = end ? v.len : mix(1, 60, at(1)), rate = end ? v.rate : mix(0.02, 1, at(2)), noise = Math.max(at(4), end), w = wave(len, rate, noise), fold = Math.max(at(3), end);
  // The wave across the top, then the eye underneath.
  const top = (i) => [20 + (i / w.length) * 360, 70 - w[i] * 38];
  g.line([[20, 70], [380, 70]], { c: 'faint', w: 1 }); g.line(w.map((_, i) => top(i)), { c: 'blue', w: 2, upto: at(0), o: 1 - 0.6 * fold });
  BITS.forEach((b, i) => g.text(String(b), [30 + i * 20, 18], { c: 'soft', size: 11, o: at(0) * (1 - 0.6 * fold) }));
  let open = 9; for (let k = 1; k < BITS.length - 1; k++) { const seg = Array.from({ length: 40 }, (_, j) => [120 + j * 4, 215 - w[k * 20 - 10 + j] * 60]); g.line(seg, { c: 'blue', w: 1.5, o: fold * 0.8 }); const mid = w[k * 20 + 10]; open = Math.min(open, BITS[k] ? mid : -mid); }
  g.line([[200, 140], [200, 290]], { c: 'yellow', w: 1.5, dash: true, o: fold }); g.text('sample here', [246, 148], { c: 'yellow', size: 11, o: fold });
  const pct = Math.round(clamp(open, 0, 1) * 100); g.text(`eye open ${pct}%`, [60, 200], { c: pct > 15 ? 'green' : 'red', size: 14, bold: true, o: Math.max(at(4), end) }); g.text(pct > 15 ? 'bits are read' : 'errors', [60, 220], { c: pct > 15 ? 'green' : 'red', size: 12, o: Math.max(at(4), end) });
  g.text('length flattens it, speed pinches it', [392, 290], { c: 'soft', size: 11, o: end, align: 'right' });
  g.text(`${Math.round(len)} m`, [350, 200], { c: 'soft', size: 13, o: during(at(1), 0.2, 1) });
});
