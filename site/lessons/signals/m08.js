// Chapter 8: what a bin of the DFT stands for, and the loop that causes leakage.
import { RAD, TAU, abs, cos, during, floorLine, fx, hypot, max, mix, pixels, range, round, sin, slider, stems, sum, word } from './lib.js';

const size = (x, k, N) => hypot(sum(x.map((v, n) => v * cos((TAU * k * n) / N))), sum(x.map((v, n) => v * sin((TAU * k * n) / N))));
/** Two tones, 4 Hz and 4.6 Hz, watched for some seconds at 16 samples a second: the size of the sum at frequency f. */
const pair = (f, secs) => { const n = round(16 * secs); let a = 0, b = 0; for (let i = 0; i < n; i++) { const t = (i - (n - 1) / 2) / 16, p = TAU * (4 - f) * t, q = TAU * (4.6 - f) * t + 90 * RAD; a += cos(p) + cos(q); b += sin(p) + sin(q); } return hypot(a, b) / n; };

export default {
  8.1: {
    title: 'What a bin stands for', ...pixels,
    beats: [
      { say: 'Watch for 1 second and take 16 samples. Bin 1 tests for a wave that goes round once in that second, bin 2 for twice, and so on.' },
      { say: 'So the bins are 1 Hz apart: one divided by the time you watched. Watch for 2 seconds and they would be half a hertz apart.' },
      { say: 'Now bin 13. A wave with 13 cycles goes through the very same samples as a wave with 3, turning the other way.' },
      { say: 'So the top half of the bins are really negative frequencies. Bin 13 stands for −3 Hz.' },
      { say: 'Two tones, 0.6 Hz apart, watched for 1 second. They blur into one peak. Adding zeros gives more bins, but on the same blurred curve.' },
      { say: 'Only watching for longer sharpens the curve. How long before you can see two separate tones?' },
    ],
    controls: [slider('s', 'seconds watched', 0.5, 6, 0.25, 1, (x) => fx(x)), slider('z', 'length with zeros', 1, 8, 1, 1, (x) => `${x}×`)],
    draw(g, at, v) {
      const a = 1 - at(4), b = at(4), end = at(5), late = at(2), k = late ? 13 : 1 + round(3 * during(at(0), 0.3, 1)), px = (f) => 26 + ((f + 8) * 348) / 24;
      if (a > 0) {
        g.panel([20, 34, 360, 96], [-0.4, 16, -1.25, 1.25], () => { floorLine(g, -0.4, 16, a); g.plot((n) => cos((TAU * k * n) / 16), 0, 16, { c: 'blue', w: 2, n: 500, o: a * (late ? 0.45 : 1), upto: late || at(0) }); g.plot((n) => cos((TAU * 3 * n) / 16), 0, 16, { c: 'pink', w: 2.5, n: 300, upto: during(at(2), 0.4, 1), o: a }); range(16, (n) => g.dot([n, cos((TAU * k * n) / 16)], { c: 'yellow', r: 5, o: a * at(0) })); });
        word(g, `${k} cycle${k > 1 ? 's' : ''} in the block`, 20, 20, { c: 'blue', o: a * at(0) }); word(g, '3 cycles, the other way', 380, 20, { align: 'right', c: 'pink', o: a * during(at(2), 0.4, 1) }); word(g, 'same dots', 200, 146, { align: 'center', c: 'yellow', o: a * during(at(2), 0.7, 1) });
        const o = a * at(1), back = at(3); word(g, 'bin number', 200, 172, { align: 'center', o }); g.line([[px(-8), 214], [px(15.6), 214]], { c: 'soft', w: 1.5, o }); range(16, (j) => { const neg = j > 8, x = px(j - (neg ? 16 * back : 0)), y = 192, hot = j === 13 && late; g.line([[x, 208], [x, 220]], { c: hot ? 'yellow' : neg ? 'pink' : 'blue', w: 2.5, o }); word(g, j, x, y, { align: 'center', size: 11, c: hot ? 'yellow' : neg ? 'pink' : 'blue', o }); word(g, fx(j - (neg ? 16 * back : 0), 0), x, 236, { align: 'center', size: 11, c: hot ? 'yellow' : 'soft', o: neg ? o * (j % 2 && (back > 0.95 || !late) ? 1 : 0) : o }); }); word(g, 'frequency, Hz', 200, 260, { align: 'center', o });
      }
      if (b > 0) {
        const secs = mix(1, v.s, end), pad = end ? round(mix(6, v.z, end)) : 1 + round(5 * during(at(4), 0.4, 1)), d = 1 / (secs * pad), X = (f) => pair(f, secs);
        g.panel([14, 40, 372, 185], [-6 / 45, 8 + 6 / 45, -5 / 102.86, 1.75], () => { g.line([[0, 0.01], [8, 0.01]], { c: 'soft', w: 1.5, o: b }); for (const f of [4, 4.6]) g.line([[f, 0], [f, 1.75]], { c: 'pink', w: 1.5, dash: true, o: b }); g.plot(X, 0, 8, { c: 'blue', w: 2, n: 240, o: 0.55 * b }); range(Math.floor(8 / d + 1e-9) + 1, (i) => g.dot([i * d, X(i * d)], { c: 'yellow', r: pad > 4 || secs > 3 ? 3 : 4.5, o: b })); });
        [0, 2, 4, 6].forEach((f) => word(g, f, 20 + f * 45 + (f ? 0 : 4), 236, { align: 'center', size: 12, o: b })); word(g, '8 Hz', 380, 236, { align: 'right', size: 12, o: b }); word(g, 'the two tones', 224, 28, { align: 'left', c: 'pink', o: b }); word(g, `bins ${fx(d, 3)} Hz apart`, 20, 262, { c: 'yellow', o: b }); word(g, `can separate about ${fx(1 / secs, 2)} Hz`, 20, 284, { c: 'blue', o: b });
      }
    },
  },
  8.2: {
    title: 'The block is a loop', ...pixels,
    beats: [
      { say: 'The DFT is given one block of 32 samples. All its test waves repeat with the block, so to the DFT the block is a loop, repeated for ever.' },
      { say: 'This tone fits exactly 3 cycles into the block. The end runs smoothly into the next start. Of bins 0 to 16, drawn here, only bin 3 holds anything.' },
      { say: 'Now let it fit 3.5 cycles. Where the end meets the start there is a jump. The tone never had one. The loop made it.' },
      { say: 'It takes many frequencies to build a jump. So the tone leaks out of its own bins into all the others.' },
      { say: 'Fade the block in and out. The ends meet at 0 and the far bins empty. The price is a wider peak.' },
      { say: 'Choose the tone and the fade. When does fading help, and when does it only blur?' },
    ],
    controls: [slider('c', 'cycles in the block', 2, 8, 0.1, 5.3, (x) => fx(x, 1)), slider('w', 'fade', 0, 1, 1, 0, (x) => (x ? 'on' : 'off'))],
    draw(g, at, v) {
      const N = 32, end = at(5), c = mix(mix(3, 3.5, at(2)), v.c, end), w = mix(at(4), v.w, end), f = (n) => sin((TAU * c * n) / N + 0.9) * mix(1, 0.5 - 0.5 * cos((TAU * n) / N), w), x = range(N, f), X = range(17, (k) => size(x, k, N)), shown = at(2) && !at(3) && !end ? range(17, (k) => (k === 3 ? size(range(N, (n) => sin((TAU * 3 * n) / N + 0.9)), 3, N) : 0)) : X, grow = at(3) > 0 && !end && !at(4) ? at(3) : 1, dim = end ? 1 : 1 - at(2) + at(3);
      const px = (n) => 20 + ((n + 12) * 360) / 56, jump = abs(f(N) - f(0)); g.panel([20, 34, 360, 100], [-12, 44, -1.3, 1.3], () => {
        floorLine(g, -12, 44); g.rect(0, -1.3, 32, 2.6, { c: 'blue', fill: 0.08, w: 1.5, o: 0.8 }); g.plot(f, 0, N, { c: 'blue', n: 300, upto: at(0) }); g.plot((n) => f(n + N), -12, 0, { c: 'soft', w: 2, n: 120, upto: during(at(0), 0.5, 1) }); g.plot((n) => f(n - N), N, 44, { c: 'soft', w: 2, n: 120, upto: during(at(0), 0.5, 1) }); if (jump > 0.05) for (const e of [0, N]) g.line([[e, f(0)], [e, f(N)]], { c: 'red', w: 4, o: max(at(2), end) });
      });
      word(g, 'the block', px(16), 20, { align: 'center', c: 'blue', o: at(0) }); word(g, 'again', px(38), 20, { align: 'center', o: at(0) }); word(g, 'again', px(-6), 20, { align: 'center', o: at(0) });
      g.panel([20, 172, 360, 88], [-0.6, 16.6, 0, 17.5], () => { g.line([[-0.6, 0.1], [16.6, 0.1]], { c: 'soft', w: 1.5, o: at(1) }); shown.forEach((h, k) => { const from = k === 3 ? 16 : 0; g.rect(k - 0.34, 0, 0.68, mix(from, h, grow) * (at(1) || 0), { c: k === 3 || k === 4 || end ? 'yellow' : 'red', w: 0, fill: 0.85, o: dim }); }); });
      word(g, 'size of each bin', 20, 158, { c: 'yellow', o: at(1) * dim }); word(g, `${fx(c, 1)} cycles`, 380, 158, { align: 'right', c: 'blue', o: at(1) }); range(9, (i) => word(g, 2 * i, 20 + ((2 * i + 0.6) * 360) / 17.2, 274, { align: 'center', size: 12, o: at(1) }));
    },
  },
};
