// Chapter 33: the charge for a forecast and its floor; then how much a noisy bit still tells.
import { PIX, clamp, fix, mix, range, tour, uniforms, memo } from './tools.js';

const lb = Math.log2, ent = (p) => (p <= 0 || p >= 1 ? 0 : -p * lb(p) - (1 - p) * lb(1 - p)), P = 0.7;
const noise = memo(() => uniforms(303, 100));

export default {
  '33.1': {
    title: 'What a wrong belief costs',
    beats: [
      { say: 'A coin shows heads 70% of the time. You don’t know that, so you name a probability $q$ for heads. Say 0.35.' },
      { say: 'When heads comes you pay $\\log_2 \\frac{1}{q}$, the surprise. When tails comes, $\\log_2 \\frac{1}{1 - q}$. The less you believed in it, the more you pay.' },
      { say: 'Heads comes 70% of the time, so make its block that wide. Then the whole area is your average payment.' },
      { say: 'Raise $q$, and watch the area. The curve on the right records it.', move: 3 },
      { say: 'The lowest point is at $q = 0.7$, the truth. But the payment there is not 0: it is 0.88, the entropy of the coin.' },
      { say: 'Everything above that floor is the price of a wrong belief, the divergence. Find a $q$ that is off by 0.2 and costs most.' },
    ],
    controls: [{ id: 'q', label: 'your q', min: 0.03, max: 0.97, step: 0.01, value: 0.5, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), q = end > 0 ? tour(end, v.q, 0.93) : at(4) > 0 ? mix(0.96, 0.7, at(4)) : mix(0.35, 0.96, at(3)), B = 226, U = 36, a = -lb(q), b = -lb(1 - q), w = mix(0.5, P, at(2)), W = 150, x0 = 26, o = at(1), cost = P * a + (1 - P) * b;
      g.line([[x0 - 6, B], [x0 + W + 8, B]], { c: 'soft', w: 1.2 });
      if (o > 0) { g.rect(x0, B - a * U * o, w * W, a * U * o, { c: 'blue', w: 0, fill: 0.85 }); g.rect(x0 + w * W, B - b * U * o, (1 - w) * W, b * U * o, { c: 'yellow', w: 0, fill: 0.85 }); g.text(fix(a, 2), [x0 + (w * W) / 2, B - a * U - 11], { size: 13, bold: true, c: 'blue', o }); g.text(fix(b, 2), [x0 + w * W + ((1 - w) * W) / 2, B - b * U - 11], { size: 13, bold: true, c: 'yellow', o }); }
      g.text('heads', [x0 + (w * W) / 2, B + 14], { size: 12.5, bold: true, c: 'blue' }); g.text('tails', [x0 + w * W + ((1 - w) * W) / 2, B + 14], { size: 12.5, bold: true, c: 'yellow' });
      if (at(2) > 0) { g.text(`${Math.round(100 * w)}%`, [x0 + (w * W) / 2, B + 30], { size: 12, c: 'soft', o: at(2) }); g.text(`${Math.round(100 * (1 - w))}%`, [x0 + w * W + ((1 - w) * W) / 2, B + 30], { size: 12, c: 'soft', o: at(2) }); g.text(`average ${fix(cost, 2)}`, [x0 + W / 2, 278], { size: 14, bold: true, c: 'ink', o: at(2) }); }
      g.text(`you say q = ${fix(q, 2)}`, [x0 + 58, 16], { size: 14, bold: true, c: 'ink', o: clamp(at(0) * 2) });
      g.rect(x0 + 124, 9, 60, 14, { c: 'soft', w: 1, o: clamp(at(0) * 2) }); g.rect(x0 + 124, 9, 60 * q * at(0), 14, { c: 'blue', w: 0, fill: 0.9 });
      const s = Math.max(at(3), end); if (s > 0) { const X = (z) => 222 + z * 164, Y = (c) => B - c * 52, f = (z) => -P * lb(z) - (1 - P) * lb(1 - z), all = range(3, 97).map((i) => i / 100), dr = end > 0 || at(4) > 0 ? all : all.filter((z) => z >= 0.35 && z <= q); g.line([[222, B], [388, B]], { c: 'soft', w: 1.2 }); [0, 0.5, 1].forEach((z) => g.text(String(z), [X(z), B + 14], { size: 11.5, c: 'soft' })); g.text('q', [X(0.75), B + 14], { size: 12, c: 'soft' }); const pts = dr.map((z) => [X(z), Y(f(z))]).filter((p) => p[1] > 34); if (pts.length > 1) g.line(pts, { c: 'green', w: 2.8 });
        const fl = Math.max(at(4), end); if (fl > 0) { g.line([[222, Y(ent(P))], [388, Y(ent(P))]], { c: 'red', w: 1.8, dash: true, upto: fl }); g.text('floor 0.88', [X(0.24), Y(ent(P)) + 13], { size: 12.5, bold: true, c: 'red', o: fl }); if (cost - ent(P) > 0.02) g.line([[X(q), Y(ent(P))], [X(q), Math.max(34, Y(cost))]], { c: 'red', w: 3 }); }
        if (Y(cost) > 34) g.dot([X(q), Y(cost)], { c: 'green', r: 5.5 }); g.text('average payment', [304, 24], { size: 12.5, bold: true, c: 'green' }); if (end > 0) g.text(`wasted ${fix(cost - ent(P), 2)}`, [304, 278], { size: 14, bold: true, c: 'red' }); }
    },
  },
  '33.2': {
    title: 'How much a noisy bit still tells',
    beats: [
      { say: 'Someone sends you 0s and 1s, both equally likely. Here are 100 of them. Each is worth 1 bit to you.' },
      { say: 'On the way each one is flipped with probability 10%. The red ones arrive wrong, but you can’t see which.' },
      { say: 'You receive a 1. So a 1 was sent with probability 0.9. You are nearly sure, and 0.47 bits of doubt remain.' },
      { say: 'Before, the doubt was 1 bit. So the message told you 0.53. That is little: 10% of errors cost almost half.' },
      { say: 'At 50% the message is as good as a coin of your own. It tells nothing.', move: 2.6 },
      { say: 'Set the noise. What does a line that flips every single bit tell you?' },
    ],
    controls: [{ id: 'f', label: 'flipped', min: 0, max: 1, step: 0.01, value: 0.25, format: (x) => `${Math.round(100 * x)}%` }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), f = end > 0 ? tour(end, v.f, 0.97) : at(4) > 0 ? mix(0.1, 0.5, at(4)) : 0.1 * at(1), u = noise(0), sorted = [...u].sort((x, y) => x - y), cut = f >= 1 ? 2 : f <= 0 ? -1 : (sorted[Math.min(99, Math.round(f * 100) - 1)] ?? -1), n = at(0) * 100;
      range(0, 99).forEach((i) => { if (i >= n) return; const x = 26 + (i % 10) * 17, y = 26 + Math.floor(i / 10) * 17, bit = u[(i * 37 + 11) % 100] < 0.5 ? 1 : 0, bad = u[i] <= cut; g.text(String(bad ? 1 - bit : bit), [x, y], { size: 14, bold: bad, c: bad ? 'red' : 'ink', o: bad ? 1 : 0.75 }); });
      g.text(at(1) > 0 ? 'what arrives' : 'what is sent', [102, 202], { size: 12.5, c: 'soft' }); g.text(`${Math.round(100 * f)}% flipped`, [102, 220], { size: 13.5, bold: true, c: 'red', o: at(1) });
      const d = ent(f), H = 150, base = 186, r = at(2); if (r > 0) { g.text('was it a 1?', [250, 16], { size: 12.5, bold: true, c: 'ink', o: r }); const p = 1 - f; [['yes', p, 'blue', 222], ['no', f, 'yellow', 262]].forEach(([t, h, c, x]) => { g.rect(x, base - h * H * r, 28, h * H * r, { c, w: 0, fill: 0.9 }); g.text(t, [x + 14, base + 13], { size: 12, c: 'soft', o: r }); g.text(fix(h, 2), [x + 14, base - h * H * r - 10], { size: 12.5, bold: true, c, o: r }); }); g.line([[214, base], [298, base]], { c: 'soft', w: 1.2, o: r }); }
      const x0 = 26, W = 348; if (r > 0) { g.rect(x0, 246, W, 22, { c: 'soft', w: 1.2, o: r }); g.rect(x0 + W * (1 - d), 246, W * d * r, 22, { c: 'soft', w: 0, fill: 0.5 }); const t = Math.max(at(3), end); if (t > 0) g.rect(x0, 246, W * (1 - d) * t, 22, { c: 'green', w: 0, fill: 0.9 }); g.text(`told ${fix(1 - d, 2)}`, [60, 281], { size: 13.5, bold: true, c: 'green', o: t }); g.text(`doubt left ${fix(d, 2)}`, [330, 281], { size: 13.5, bold: true, c: 'ink', o: r }); }
      if (end > 0) { const X = (z) => 316 + z * 66, Y = (y) => 120 - y * 70; g.line([[316, 120], [386, 120]], { c: 'soft', w: 1 }); g.line(range(0, 50).map((i) => [X(i / 50), Y(1 - ent(i / 50))]), { c: 'green', w: 2.2, upto: end }); g.dot([X(f), Y(1 - d)], { c: 'green', r: 5 }); g.text('told', [350, 36], { size: 12.5, bold: true, c: 'green' }); g.text('0', [316, 133], { size: 11.5, c: 'soft' }); g.text('100%', [376, 133], { size: 11.5, c: 'soft' }); }
    },
  },
};
