// Chapter 3: angles between signals, arrows that cancel round a circle, and one signal measured along other axes.
import { RAD, TAU, cos, dot, during, eq, floorLine, fx, hypot, max, min, mix, pixels, range, sin, slider, sqrt, stems, sum, word } from './lib.js';

const U = [1, 3, 2, -1, -3, -2, 1, -1], R = [3, -1, 1, -1, 1, -1, 2, 4], LU = sqrt(dot(U, U)), LR = sqrt(dot(R, R));
const H = [[1, 1, 1, 1], [1, 1, -1, -1], [1, -1, -1, 1], [1, -1, 1, -1]].map((h) => h.map((v) => v / 2)), S = [7, 3, -1, -5], C = H.map((h) => dot(h, S)), RANK = [1, 3, 0, 2];

export default {
  3.1: {
    title: 'How alike are two signals?', ...pixels,
    beats: [
      { say: 'Two signals of eight samples each. How alike are their shapes?' },
      { say: 'Multiply them sample by sample. Where both are up or both are down, the product is positive.' },
      { say: 'Add up the products. That one number is the inner product. It is large when the shapes agree.' },
      { say: 'But size counts as well. Make the pink signal twice as tall and the total doubles, though its shape is the same.' },
      { say: 'So divide by both lengths. What remains depends only on the angle between the two signals, drawn as arrows. It is the cosine.' },
      { say: 'Turn the pink arrow. The same shape gives 1, a right angle gives 0, and upside down gives −1.', move: 5 },
      { say: 'Set the angle and the size. Which of the two numbers takes no notice of size?' },
    ],
    controls: [slider('a', 'angle', 0, 180, 5, 60, (x) => `${x}°`), slider('s', 'size', 0.4, 2, 0.1, 1, (x) => fx(x, 1))],
    draw(g, at, v) {
      const end = at(6), turn = at(5), ang = (end ? mix(180, v.a, end) : turn < 0.3 ? mix(40, 0, turn / 0.3) : mix(0, 180, (turn - 0.3) / 0.7)) * RAD, size = end ? mix(2, v.s, end) : mix(1, 2, at(3)), Y = U.map((u, i) => size * (cos(ang) * u + (sin(ang) * LU * R[i]) / LR)), prod = U.map((u, i) => u * Y[i]), total = sum(prod);
      const row = (y, h, m, ys, c, upto, each) => g.panel([20, y, 210, h], [-0.6, 7.6, -m, m], () => { floorLine(g, -0.6, 7.6); stems(g, ys, { c, upto, each, r: 4 }); });
      row(30, 62, 3.6, U, 'blue', at(0)); row(112, 74, 9.4, Y, 'pink', at(0)); if (at(1)) row(206, 72, 22, prod, 'green', at(1), (i) => (prod[i] < 0 ? { c: 'red' } : {}));
      word(g, 'signal', 20, 20, { c: 'blue', o: at(0) }); word(g, 'compared with', 20, 104, { c: 'pink', o: at(0) }); word(g, 'products', 20, 198, { o: at(1) });
      const O = [320, 150], k = 32; hud2(g); g.arrow(O, [O[0] + k, O[1]], { c: 'blue', w: 4, o: at(4) }); g.arrow(O, [O[0] + k * size * cos(ang), O[1] - k * size * sin(ang)], { c: 'pink', w: 4, o: at(4) }); g.circle(O, 14, { c: 'yellow', w: 2, from: 0, to: (-ang / RAD) || -0.1, o: at(4) });
      word(g, 'inner product', 320, 200, { align: 'center', o: at(2) }); word(g, fx(total * during(at(2), 0, 0.9), 1), 320, 218, { align: 'center', size: 17, c: 'green', o: at(2) }); word(g, 'cosine of the angle', 320, 246, { align: 'center', o: at(4) }); word(g, fx(cos(ang)), 320, 264, { align: 'center', size: 17, c: 'yellow', o: at(4) });
    },
  },
  3.2: {
    title: 'Why whole turns cancel', ...pixels,
    beats: [
      { say: 'Six arrows, each turned one sixth of a turn from the last. They point evenly round a circle.' },
      { say: 'Lay them end to end. The walk comes back to where it began, so the arrows add up to 0.' },
      { say: 'Use steps of two sixths. Now the walk goes twice round a triangle. The total is 0 again.' },
      { say: 'One case is different. With no turn at all, every arrow points the same way, and the total is 6.' },
      { say: 'This is why two different frequencies share nothing. Compare 3 turns with 1, and the product steps by their difference, 2. It cancels.' },
      { say: 'Stop before the last turn is finished and the cancelling fails. Here 8 arrows of one sixth leave a gap.' },
      { say: 'Set the step and the number of arrows. When does the walk come home?' },
    ],
    controls: [slider('s', 'step, in sixths of a turn', 0, 6, 1, 2), slider('m', 'arrows', 1, 18, 1, 10)],
    draw(g, at, v) {
      const end = at(6), s = mix(mix(mix(mix(mix(1, 2, at(2)), 0, at(3)), 2, at(4)), 1, at(5)), v.s, end), M = end ? Math.round(mix(8, v.m, end)) : at(5) > 0 ? 8 : 6, chain = at(1), arm = range(M, (n) => [cos((TAU * s * n) / 6), sin((TAU * s * n) / 6)]), path = arm.reduce((p, q) => [...p, [p.at(-1)[0] + q[0], p.at(-1)[1] + q[1]]], [[0, 0]]), total = hypot(...path[M]), hue = (n) => (n % 2 ? 'green' : 'pink');
      const grow = (n) => (n >= 6 && !end ? during(at(5), 0.4 + (n - 6) * 0.25, 0.65 + (n - 6) * 0.25) : during(at(0), n / 7, n / 7 + 0.14));
      g.panel([14, 40, 160, 160], [-1.3, 1.3, -1.3, 1.3], () => { g.circle([0, 0], 1, { c: 'faint', w: 1.5 }); arm.forEach((q, n) => g.arrow([0, 0], q, { c: hue(n), w: 3, upto: grow(n) })); });
      const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), half = max(1.7, (max(...xs) - min(...xs)) / 2 + 0.4, (max(...ys) - min(...ys)) / 2 + 0.4), cx = (max(...xs) + min(...xs)) / 2, cy = (max(...ys) + min(...ys)) / 2;
      if (chain) g.panel([206, 40, 180, 160], [cx - half * 1.125, cx + half * 1.125, cy - half, cy + half], () => { arm.forEach((q, n) => g.arrow(path[n], path[n + 1], { c: hue(n), w: 3, o: end ? 1 : n >= 6 ? (grow(n) > 0.5 ? 1 : 0) : during(chain, n / 8, n / 8 + 0.2) })); if (total > 0.05) g.line([[0, 0], path[M]], { c: 'yellow', w: 2.5, dash: true, o: during(chain, 0.8, 1) }); g.dot([0, 0], { c: 'yellow', r: 6 }); });
      word(g, 'the arrows', 94, 24, { align: 'center', o: at(0) }); word(g, 'end to end', 296, 24, { align: 'center', o: chain }); word(g, `step: ${fx(s, 1)}/6 of a turn`, 20, 226, { c: 'ink', o: at(0) }); word(g, `length of the total: ${fx(total)}`, 206, 226, { c: 'yellow', o: chain });
      word(g, '3 turns against 1 turn: each step is 3 − 1 = 2 sixths', 200, 264, { align: 'center', c: 'ink', o: at(4) * (1 - at(5)) });
    },
  },
  3.3: {
    title: 'The same signal along other axes', ...pixels,
    beats: [
      { say: 'Four samples: 7, 3, −1 and −5. So far a signal has been a list of heights, one for each moment.' },
      { say: 'Here are four patterns to measure it against. Each has length 1, and any two are at right angles.' },
      { say: 'Multiply the signal by a pattern and add. That gives one number for each pattern: 2, 8, 0 and 4.' },
      { say: 'Now scale each pattern by its number and add them up. The signal comes back exactly.', move: 4.5 },
      { say: 'The energy is the same either way. The squares of the samples add to 84, and so do the squares of the four numbers.' },
      { say: 'Most of that energy is in one number. Keep only the largest two, and the energy lost is what the others held: 4.' },
      { say: 'Choose how many patterns to keep. How fast does the lost energy fall?' },
    ],
    controls: [slider('k', 'patterns kept', 0, 4, 1, 1)],
    draw(g, at, v) {
      const end = at(6), cut = at(5), w = range(4, (i) => { const built = during(at(3), i * 0.22, i * 0.22 + 0.3), place = RANK.indexOf(i); return cut ? mix(place < 2 ? 1 : 1 - cut, place < v.k ? 1 : 0, end) : built; }), back = range(4, (n) => sum(H.map((h, i) => w[i] * C[i] * h[n]))), lost = sum(C.map((c, i) => (1 - w[i]) ** 2 * c * c));
      g.panel([20, 40, 170, 150], [-0.6, 3.6, -8, 8], () => { floorLine(g, -0.6, 3.6); stems(g, S, { upto: at(0), r: 6, w: 3 }); if (at(3)) back.forEach((y, n) => { g.line([[n + 0.14, 0], [n + 0.14, y]], { c: 'yellow', w: 4 }); g.dot([n + 0.14, y], { c: 'yellow', r: 5 }); }); });
      word(g, 'the signal', 20, 24, { c: 'blue', o: at(0) }); word(g, 'rebuilt', 188, 24, { c: 'yellow', align: 'right', o: at(3) }); word(g, 'patterns', 216, 24, { c: 'pink', o: at(1) }); word(g, 'amount', 380, 24, { align: 'right', c: 'green', o: at(2) });
      H.forEach((h, i) => { const o = during(at(1), i / 5, i / 5 + 0.3), y = 42 + i * 40; g.panel([216, y, 110, 34], [-0.6, 3.6, -0.75, 0.75], () => { floorLine(g, -0.6, 3.6, o); stems(g, h, { c: 'pink', o: o * (0.3 + 0.7 * (cut ? w[i] : 1)), r: 4 }); }); word(g, fx(C[i]), 372, y + 17, { align: 'right', size: 17, c: 'green', o: during(at(2), i / 5, i / 5 + 0.3) * (0.3 + 0.7 * (cut ? w[i] : 1)) }); });
      eq(g, '7^2 + 3^2 + 1^2 + 5^2 = 84', 20, 222, { c: 'blue', o: at(4) }); eq(g, '2^2 + 8^2 + 0^2 + 4^2 = 84', 216, 222, { c: 'green', o: at(4) }); word(g, `energy kept: ${fx(84 - lost, 0)}`, 20, 262, { c: 'yellow', o: cut }); word(g, `energy lost: ${fx(lost, 0)}`, 216, 262, { c: 'red', o: cut });
    },
  },
  3.4: {
    title: 'Sets you can’t leave by adding', ...pixels,
    beats: [
      { say: 'A signal of two samples is an arrow: the first sample across, the second up. This one is (2, 1).' },
      { say: 'Take every signal whose second sample is half the first. Their tips fill a straight line through 0.' },
      { say: 'Add two of them, and the sum is on the line again.' },
      { say: 'Scale one, even by −1, and it stays on the line. A set you can’t leave by adding or scaling is called a vector space.' },
      { say: 'Now take every signal whose second sample is 1. Add two of them, and the second sample is 2. The sum has left the set.' },
      { say: 'Here is a quick test. Scaling by 0 gives the signal of all zeros, so a vector space must contain it. This line misses 0.' },
      { say: 'Containing 0 isn’t enough. In the set with no negative samples, scaling by −1 takes you out.' },
      { say: 'Pick a rule and scale the arrow. Which rule never lets it out?' },
    ],
    controls: [slider('s', 'rule', 0, 2, 1, 0, (x) => 'ABC'[x]), slider('k', 'scale', -1.5, 1.5, 0.5, 1.5, (x) => fx(x))],
    draw(g, at, v) {
      const end = at(7), set = end ? v.s : at(6) ? 2 : at(4) ? 1 : 0, k = end ? mix(-1, v.k, end) : at(6) ? mix(1, -1, at(6)) : at(5) ? mix(1, 0, at(5)) : at(4) ? 1 : mix(1, -1, at(3)), a = [2, 1], b = set === 0 ? [1, 0.5] : [1, 1], p = [a[0] * k, a[1] * k], sum2 = [a[0] + b[0], a[1] + b[1]], add = end ? 0 : at(4) ? at(4) * (1 - at(5)) : at(2) * (1 - at(3)), scaled = end || at(6) || at(5) || (at(3) && !at(4)), ok = [Math.abs(p[1] - p[0] / 2) < 1e-9, Math.abs(p[1] - 1) < 1e-9, p[0] >= -1e-9 && p[1] >= -1e-9][set], show = at(4) > 0 || end ? 1 : at(1);
      g.panel([14, 28, 256, 248], [-4.27, 4.27, -4.13, 4.13], () => {
        range(9, (i) => i - 4).forEach((i) => { g.line([[i, -4.13], [i, 4.13]], { c: 'faint', w: i ? 0.7 : 2 }); g.line([[-4.27, i], [4.27, i]], { c: 'faint', w: i ? 0.7 : 2 }); });
        if (set === 0) g.line([[-4.2, -2.1], [4.2, 2.1]], { c: 'green', w: 5, o: 0.6, upto: show }); if (set === 1) g.line([[-4.2, 1], [4.2, 1]], { c: 'green', w: 5, o: 0.6 }); if (set === 2) g.rect(0, 0, 4.27, 4.13, { c: 'green', w: 0, fill: 0.25 });
        g.arrow([0, 0], a, { c: 'blue', w: 4, upto: at(0), o: scaled ? 0.4 : 1 }); g.arrow([0, 0], b, { c: 'pink', w: 4, o: add }); g.line([a, sum2], { c: 'pink', w: 2, dash: true, o: add }); g.arrow([0, 0], sum2, { c: set ? 'red' : 'yellow', w: 4, upto: add, o: add });
        if (scaled) { g.arrow([0, 0], p, { c: ok ? 'yellow' : 'red', w: 4 }); g.dot(p, { c: ok ? 'yellow' : 'red', r: 5 }); }
      });
      word(g, 'first sample', 266, 164, { align: 'right', size: 12, o: at(0) }); word(g, 'second', 148, 36, { size: 12, o: at(0) }); word(g, end ? `rule ${'ABC'[v.s]}` : 'the set', 284, 60, { c: 'green', o: show }); word(g, ['second is half', 'second sample', 'no negative'][set], 284, 80, { c: 'green', size: 12, o: show }); word(g, ['of the first', 'is 1', 'samples'][set], 284, 96, { c: 'green', size: 12, o: show });
      word(g, `(${fx(a[0])}, ${fx(a[1])})`, 284, 136, { c: 'blue', o: at(0) }); word(g, `+ (${fx(b[0])}, ${fx(b[1])})`, 284, 156, { c: 'pink', o: add }); word(g, `= (${fx(sum2[0])}, ${fx(sum2[1])})`, 284, 176, { c: set ? 'red' : 'yellow', o: add }); word(g, `× ${fx(k)} = (${fx(p[0])}, ${fx(p[1])})`, 284, 156, { size: 12, c: ok ? 'yellow' : 'red', o: scaled ? 1 : 0 });
      const out = add > 0.5 ? set > 0 : !ok; word(g, out ? 'outside the set' : 'still in the set', 284, 212, { c: out ? 'red' : 'yellow', o: add > 0.5 || scaled ? 1 : 0 });
    },
  },
};
function hud2(g) { g.view([0, 400, 300, 0], true); }
