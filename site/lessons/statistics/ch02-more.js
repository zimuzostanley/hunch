// Chapter 2, more lessons: the balancing ruler, spoiled values, four spreads, the SD in squares, z-scores, shift and stretch, every sample of two.
import { PIX, range, total, mean, sdOf, sorted, quant, bell, Phi, fix, to, ruler, during, mix, clamp, through } from './kit.js';
import { tag, curve, wash, sheet, turn, pct, heap } from './draw.js';

/** A ruler resting on a finger at f, tipped by an angle, with piles of equal weights on it: [place, how many]. */
const beam = (g, X, y, f, tip, piles, marks, o, finger = 1) => {
  if (o < 0.02) return; const at = (x, h) => { const d = X(x) - X(f); return [X(f) + d * Math.cos(tip) + h * Math.sin(tip), y + d * Math.sin(tip) - h * Math.cos(tip)]; }, L = marks[0], R = marks.at(-1);
  g.line([at(L, 0), at(R, 0)], { c: 'ink', w: 3, o }); marks.forEach((m) => { g.line([at(m, 0), at(m, -5)], { c: 'soft', w: 1, o }); g.text(String(m), at(m, -16), { size: 12, c: 'soft', o }); });
  piles.forEach(([x, n, col], i) => { const k = Math.max(1, Math.ceil(n - 1e-9)); range(0, k - 1).forEach((j) => { const part = clamp(n - j); g.dot(at(x, 8 + 13 * j), { c: col ?? 'blue', r: 6, o: o * part }); }); }); g.poly([[X(f), y + 26], [X(f) - 11, y + 46], [X(f) + 11, y + 46]], { c: 'yellow', fill: 0.8, w: 0, o: o * finger });
};

const SEVEN = [12, 14, 15, 17, 17, 20, 24], NINE = [10, 12, 13, 15, 16, 18, 19, 21, 24], MARKS = [2, 5, 5, 9];
const heads = (xs) => { const s = sorted(xs), d = sorted(xs.map((x) => Math.abs(x - s[4]))); return { range: s[8] - s[0], iqr: s[6] - s[2], mad: d[4], sd: sdOf(xs), md: s[4], q1: s[2], q3: s[6], lo: s[0], hi: s[8], dist: d }; };
const TEMPS = [14, 18, 19, 21, 23, 25];

export default {
  2.3: {
    title: 'The mean is where the ruler balances',
    beats: [
      { say: 'Five equal weights on a light ruler, at 2, 3, 4, 5 and 11. Where must the finger go to balance it?' },
      { say: 'Try 8. Four weights are on the left and only one on the right, so it tips.' },
      { say: 'Try 5. A weight turns the ruler by its distance from the finger: $3 + 2 + 1$ on the left, 6 on the right. It balances. That is the mean.', move: 3 },
      { say: 'Slide the far weight out to 21. The balance point has to follow, to 7. A long tail pulls the mean towards it.', move: 3.4 },
      { say: 'Ten values known only by bins: stack them at the middle of each bin. The finger goes to $\\frac{6 \\times 5 + 3 \\times 15 + 1 \\times 25}{10} = 10$.' },
      { say: 'Two heaps, 80% at 10 and 20% at 60. It balances at the weighted mean, $0.8 \\times 10 + 0.2 \\times 60 = 20$, where no value lies.' },
      { say: 'Set how much of the pile is on the right, and how far out it lies. Can the mean leave the space between the heaps?' },
    ],
    controls: [{ id: 'w', label: 'share on the right', min: 0, max: 10, step: 1, value: 5, format: (w) => `${10 * w}%` }, { id: 'x', label: 'right heap at', min: 20, max: 70, step: 5, value: 60 }],
    draw(g, at, v) {
      g.view(PIX, true); const a = 1 - at(4), b = at(4) * (1 - at(5)), c = at(5), far = mix(11, 21, at(3)), xs = [2, 3, 4, 5, far], m = mean(xs), f = through([8, 5], [at(2)]), X = to(0, 25, 30, 370), Z = to(0, 70, 30, 370);
      const seek = at(3) > 0 ? m : f, tip = -0.13 * at(1) * (1 - at(2)); beam(g, X, 170, at(1) ? seek : 8, tip, xs.map((x, i) => [x, turn(at(0), i, 5), i === 4 ? 'pink' : 'blue']), [0, 5, 10, 15, 20, 25], a, at(1));
      if (a > 0.02 && at(2) > 0 && at(3) < 0.98) { const o = at(2) * (1 - at(3)) * a; xs.forEach((x, i) => { if (x !== 5) g.arrow([X(5), 64 + 16 * i], [X(x), 64 + 16 * i], { c: x < 5 ? 'red' : 'green', w: 2, o }); }); g.text('left: 3 + 2 + 1 = 6', [30, 24], { size: 14, bold: true, c: 'red', align: 'left', o }); g.text('right: 6', [370, 24], { size: 14, bold: true, c: 'green', align: 'right', o }); }
      g.text(`mean ${fix(m, 0)}`, [X(m), 232], { size: 15, bold: true, c: 'yellow', o: a * during(at(3), 0.9, 1) });
      beam(g, Z, 170, 10, 0, [[5, 6], [15, 3], [25, 1]], [0, 10, 20, 30, 40, 50, 60, 70], b); [[5, '0 to 10'], [15, '10 to 20'], [25, '20 to 30']].forEach(([x, s], i) => tag(g, s, 160, 40 + 20 * i, { align: 'left', o: b })); [6, 3, 1].forEach((n, i) => g.text(`${n} value${n > 1 ? 's' : ''}`, [250, 40 + 20 * i], { size: 12, align: 'left', c: 'blue', o: b })); g.text('mean 10', [Z(10), 232], { size: 15, bold: true, c: 'yellow', o: b });
      const w = mix(2, v.w, at(6)), q = mix(60, v.x, at(6)), M = ((10 - w) * 10 + w * q) / 10; beam(g, Z, 190, M, 0, [[10, 10 - w], [q, w, 'pink']], [0, 10, 20, 30, 40, 50, 60, 70], c); g.text(`mean ${fix(M, 1)}`, [Z(M), 252], { size: 15, bold: true, c: 'yellow', o: c });
    },
  },
  2.4: {
    title: 'How many bad values can it stand?',
    beats: [
      { say: 'Seven waits in minutes. The mean is 17. So is the median, the middle value, and so is the mode, the value that comes up most.' },
      { say: 'One wait was typed wrongly: 24 became 80. The mean jumps to 25. The median has not moved.', move: 3.2 },
      { say: 'The median only asks how many values lie on each side. How far out they lie makes no difference to it.' },
      { say: 'A trimmed mean drops the lowest and the highest, then averages the five that are left. The wrong value is gone: 16.6.' },
      { say: 'Spoil a second value and trimming one from each end is no longer enough.', move: 3 },
      { say: 'Spoil three, and the median still sits on a true value. Spoil four of the seven, and it breaks too. Its breakdown point, a half, is the highest there is.', move: 4 },
      { say: 'Choose how many are spoiled and how badly. How many does each of the three survive?' },
    ],
    controls: [{ id: 'k', label: 'values spoiled', min: 0, max: 4, step: 1, value: 2 }, { id: 'x', label: 'moved out to', min: 30, max: 90, step: 1, value: 60 }],
    draw(g, at, v) {
      g.view(PIX, true); const push = [at(1), at(4), during(at(5), 0, 0.4), during(at(5), 0.6, 1)], out = [80, 74, 68, 62], xs = SEVEN.map((x, i) => { const k = 6 - i; if (k > 3) return x; const y = mix(x, out[k], push[k]); return mix(y, k < v.k ? v.x - 5 * k : x, at(6)); }), s = sorted(xs), m = mean(xs), md = s[3], tr = mean(s.slice(1, 6)), X = to(5, 95, 24, 384), y = 104, bad = (i) => xs[i] > 25;
      ruler(g, X, y, [10, 20, 30, 40, 50, 60, 70, 80, 90]); tag(g, 'minutes', 384, y + 30, { align: 'right' });
      const H = heap(SEVEN); xs.forEach((x, i) => { const cut = at(3) * (x === s[0] || x === s[6] ? 1 : 0); g.dot([X(x), y - 8 - (bad(i) ? 0 : 12 * H[i][1])], { c: bad(i) ? 'red' : 'blue', r: 5.5, o: turn(at(0), i, 7) * (1 - 0.6 * cut) }); });
      const row = (Y, name, val, c, o, broke) => { g.text(name, [24, Y], { size: 14, c, align: 'left', bold: true, o }); g.line([[120, Y], [384, Y]], { c: 'faint', w: 1.5, o }); const Z = to(5, 95, 120, 384); g.dot([Z(17), Y], { c: 'soft', r: 4, ring: true, o }); g.dot([Z(val), Y], { c, r: 6, o }); g.text(fix(val, 1), [Z(val), Y - 15], { size: 13, c: broke ? 'red' : 'ink', o }); };
      row(182, 'mean', m, 'yellow', at(0), m > 22); row(224, 'median', md, 'green', at(0), md > 24.5); row(266, 'trimmed', tr, 'pink', at(3), tr > 22);
      if (at(2) * (1 - at(3)) > 0.02) { const o = at(2) * (1 - at(3)); g.line([[X(17), y], [X(17), 30]], { c: 'green', w: 2, dash: true, o }); g.text('3 below', [X(17) - 8, 34], { size: 12, c: 'green', align: 'right', o }); g.text('3 above, near or far', [X(17) + 8, 34], { size: 12, c: 'green', align: 'left', o }); }
    },
  },
  2.5: {
    title: 'Four ways to say how spread out',
    beats: [
      { say: 'Nine delivery times in days. The range is the largest minus the smallest: $24 - 10 = 14$. It uses only two of the values.' },
      { say: 'The interquartile range drops the lowest and highest quarters. The middle half runs from 13 to 19, so it is 6.' },
      { say: 'For the median absolute deviation, the MAD, measure each distance from the median, 16. Put the nine distances in order and take the middle one: 3.' },
      { say: 'The standard deviation uses every distance from the mean, squared. The next lesson builds it. Here it is 4.5.' },
      { say: 'One parcel gets lost and takes 60 days. Range and SD jump. The IQR and the MAD do not notice. Half of a bell lies within 0.674 SD, so for bell-shaped data 1.48 times the MAD is a safe stand-in for the SD.', move: 3.6 },
      { say: 'So report the mean with the SD when the data are fairly even, and the median with the IQR when there is a tail or a wild value.' },
      { say: 'Move the slowest delivery. Which measures follow it all the way, and which stop?' },
    ],
    controls: [{ id: 'x', label: 'slowest, days', min: 21, max: 60, step: 1, value: 40 }],
    draw(g, at, v) {
      g.view(PIX, true); const x = through([24, 60, v.x], [at(4), at(6)]), xs = [...NINE.slice(0, 8), x], h = heads(xs), X = to(5, 65, 24, 384), y = 92;
      ruler(g, X, y, [10, 20, 30, 40, 50, 60]); tag(g, 'days', 384, y + 30, { align: 'right' }); xs.forEach((a, i) => g.dot([X(a), y - 8], { c: i === 8 ? 'pink' : 'blue', r: 5, o: turn(at(0), i, 9) }));
      g.line([[X(h.lo), y - 24], [X(h.hi), y - 24]], { c: 'red', w: 2.5, o: at(0) }); g.rect(X(h.q1), y - 44, X(h.q3) - X(h.q1), 12, { c: 'green', w: 0, fill: 0.7, o: at(1) }); g.line([[X(h.md), y], [X(h.md), y - 58]], { c: 'yellow', w: 2, o: at(2) }); tag(g, 'median 16', X(h.md), 24, { c: 'yellow', o: at(2) });
      const D = at(2) * (1 - at(3)); h.dist.forEach((d, i) => g.text(fix(d, 0), [215 + 21 * i, 24], { size: i === 4 ? 16 : 13, bold: i === 4, c: i === 4 ? 'yellow' : 'soft', o: D })); const S = to(0, 50, 100, 360);
      const best = at(5) * (1 - at(6)); [['range', h.range, 'red', 0], ['IQR', h.iqr, 'green', 1], ['MAD', h.mad, 'yellow', 2], ['SD', h.sd, 'blue', 3]].forEach(([n, z, c, i]) => { const Y = 146 + 34 * i, o = at(i), up = i === 1 || i === 3; g.text(n, [88, Y + 9], { size: 14, bold: true, c, align: 'right', o }); g.rect(100, Y, (S(z) - 100) * o, 18, { c, w: 0, fill: 0.75, o: o * (1 - 0.6 * best * (up ? 0 : 1)) }); g.text(fix(z, i === 3 ? 1 : 0), [S(z) + 8, Y + 9], { size: 14, align: 'left', o: during(o, 0.7, 1) }); });
      g.text('goes with the median', [262, 189], { size: 12, align: 'left', c: 'green', o: best }); g.text('goes with the mean', [262, 257], { size: 12, align: 'left', c: 'blue', o: best });
    },
  },
  2.6: {
    title: 'The standard deviation, square by square',
    beats: [
      { say: 'Five values: 2, 5, 5, 9 and 9. Their mean is 6. How far from it is a typical value?' },
      { say: 'Measure each distance from the mean: −4, −1, −1, 3 and 3. Averaging them is no use, because they always cancel to 0.' },
      { say: 'So square them. Each distance becomes the side of a square, and an area is never negative.', move: 3.4 },
      { say: 'The areas are 16, 1, 1, 9 and 9. The total is 36.' },
      { say: 'Share it out equally over $n - 1 = 4$ squares: 9 each. That average area is the variance.', move: 3.4 },
      { say: 'Its side is 3. That is the standard deviation: back in the units of the data, and the size of a typical distance.' },
      { say: 'Move the last value. A far one weighs heavily, because its long distance is also squared.' },
    ],
    controls: [{ id: 'x', label: 'last value', min: 1, max: 14, step: 0.5, value: 13 }],
    draw(g, at, v) {
      g.view(PIX, true); const xs = [...MARKS, mix(9, v.x, at(6))], m = mean(xs), d = xs.map((x) => x - m), ss = total(d.map((z) => z * z)), vr = ss / 4, s = Math.sqrt(vr), X = to(0, 15, 30, 380), y = 118;
      ruler(g, X, y, [0, 3, 6, 9, 12, 15]); g.line([[X(m), y + 4], [X(m), 14]], { c: 'yellow', w: 2.5, o: at(0) }); g.text(`mean ${fix(m, 1)}`, [X(m) + 6, 14], { size: 12, c: 'yellow', align: 'left', o: at(0) });
      xs.forEach((x, i) => { const Y = 104 - 18 * i, o = turn(at(0), i, 5); g.line([[X(m), Y], [mix(X(m), X(x), at(1)), Y]], { c: d[i] < 0 ? 'red' : 'green', w: 3, o: at(1) }); g.dot([X(x), Y], { c: i === 4 ? 'pink' : 'blue', r: 5, o }); g.text(fix(d[i], d[i] % 1 ? 1 : 0), [X(x) + (d[i] < 0 ? -9 : 9), Y], { size: 12, align: d[i] < 0 ? 'right' : 'left', o: at(1) }); });
      const big = Math.max(...d.map(Math.abs)), u = Math.min(17, 300 / (total(d.map(Math.abs)) + 1), 92 / big), base = 268; let x0 = 24; const o2 = at(2), share = at(4), w4 = Math.min(s * u, 80);
      d.forEach((z, i) => { const a = Math.abs(z) * u, t = turn(o2, i, 5); g.rect(x0, base - a * t, a * t, a * t, { c: z < 0 ? 'red' : 'green', w: 1.5, fill: 0.35, o: t * (1 - share) }); if (a > 14) g.text(fix(z * z, z % 1 ? 1 : 0), [x0 + a / 2, base - a / 2], { size: 13, o: at(3) * (1 - share) }); x0 += a + 6; });
      g.text(`total area ${fix(ss, ss % 1 ? 1 : 0)}`, [24, 158], { size: 15, bold: true, align: 'left', o: at(3) });
      range(0, 3).forEach((i) => { const o = turn(share, i, 4); g.rect(24 + (w4 + 8) * i, base - w4, w4, w4, { c: 'blue', w: 1.5, fill: 0.4, o }); if (w4 > 24) g.text(fix(vr, vr % 1 ? 1 : 0), [24 + (w4 + 8) * i + w4 / 2, base - w4 / 2], { size: 13, o }); });
      g.text(`variance ${fix(vr, 1)}`, [222, 158], { size: 15, bold: true, c: 'blue', o: share }); g.line([[24, base + 6], [24 + w4, base + 6]], { c: 'yellow', w: 4, o: at(5) }); g.text(fix(s, s % 1 ? 1 : 0), [24 + w4 / 2, base + 19], { size: 14, bold: true, c: 'yellow', o: at(5) }); g.text(`SD ${fix(s, 1)}`, [380, 158], { size: 15, bold: true, c: 'yellow', align: 'right', o: at(5) });
    },
  },
  2.7: {
    title: 'How many SDs from the mean?',
    beats: [
      { say: 'Heights in a large club pile up in a bell: mean 170 cm, standard deviation 8.' },
      { say: 'Someone is 182 cm tall. That is 12 above the mean, or $\\frac{12}{8} = 1.5$ standard deviations. This count is the z-score.' },
      { say: 'Measure everyone that way. The mean goes to 0, one SD becomes 1, and the units are gone.', move: 3 },
      { say: 'Under any bell, 68% of the values lie within 1 SD of the mean.' },
      { say: 'Within 2 SDs there are 95%. Only 1 value in 20 is further out, on one side or the other.' },
      { say: 'Within 3 SDs there are 99.7%. These three numbers belong to the bell. Data with another shape have others.' },
      { say: 'Two scales can now be compared. A score of 640 on a test with mean 500 and SD 100 has $z = 1.4$: a little less rare than 182 cm.' },
      { say: 'Set how far out to go. How far must you go to leave exactly 1 value in 20 outside?' },
    ],
    controls: [{ id: 'z', label: 'within how many SDs', min: 0, max: 3.4, step: 0.02, value: 1.5 }],
    draw(g, at, v) {
      g.view(PIX, true); const X = to(-3.6, 3.6, 16, 384), Y = to(0, 0.42, 196, 52), z = through([0, 1, 2, 3, v.z], [at(3), at(4), at(5), at(7)]), f = (x) => bell(x), t = at(2);
      wash(g, X, Y, f, -z, z, { c: 'blue', o: at(3) }); wash(g, X, Y, f, z, 3.6, { c: 'red', o: at(7) }); wash(g, X, Y, f, -3.6, -z, { c: 'red', o: at(7) }); curve(g, X, Y, f, -3.6, 3.6, { c: 'blue', upto: at(0) });
      g.line([[16, 196], [384, 196]], { c: 'soft', w: 1.5 }); range(-3, 3).forEach((k) => { g.line([[X(k), 193], [X(k), 199]], { c: 'soft', w: 1 }); g.text(String(170 + 8 * k), [X(k), 210], { size: 12, c: 'soft', o: at(0) * (1 - 0.35 * t) }); g.text(k > 0 ? `+${k}` : String(k).replace('-', '−'), [X(k), 230], { size: 14, bold: true, c: 'yellow', o: t }); });
      tag(g, 'cm', 392, 196, { align: 'right', dy: -8, o: at(0) * (1 - t) }); tag(g, 'SDs from the mean', 384, 250, { align: 'right', c: 'yellow', o: t });
      const p = at(1) * (1 - at(3)) + at(6) * (1 - at(7)); g.dot([X(1.5), 196], { c: 'pink', r: 6, o: p }); g.arrow([X(0), 160], [X(1.5), 160], { c: 'pink', w: 2.5, o: at(1) * (1 - at(3)), upto: at(1) }); g.text('1.5 SDs', [X(0.75), 146], { size: 13, bold: true, c: 'pink', o: at(1) * (1 - at(3)) }); const s = at(6) * (1 - at(7)); g.dot([X(1.4), 186], { c: 'yellow', r: 6, o: s }); tag(g, '182 cm: z = 1.5', 384, 74, { c: 'pink', align: 'right', o: s }); tag(g, 'score 640: z = 1.4', 384, 94, { c: 'yellow', align: 'right', o: s });
      const inside = Phi(z) - Phi(-z); g.text(`within ${fix(z, z % 1 < 0.005 || z % 1 > 0.995 ? 0 : 2)} SD${Math.abs(z - 1) < 0.004 ? '' : 's'}: ${pct(inside, inside > 0.99 ? 1 : at(7) ? 1 : 0)}`, [16, 24], { size: 16, bold: true, c: 'blue', align: 'left', o: at(3) }); g.text(`outside ${pct(1 - inside, 1)}`, [384, 24], { size: 15, bold: true, c: 'red', align: 'right', o: at(7) });
    },
  },
  2.8: {
    title: 'Add a constant, multiply by a constant',
    beats: [
      { say: 'Six temperatures in °C. Their mean is the yellow line. The bar shows one standard deviation, 3.9.' },
      { say: 'Add 10 to each. Every dot slides by the same amount, so the mean goes up by 10. The gaps do not change, and nor does the SD.', move: 3 },
      { say: 'Go back, and double each instead. The mean doubles, every gap doubles, and so does the SD. The variance, a square, is four times as large.', move: 3.4 },
      { say: 'Celsius to Fahrenheit does both: $1.8 \\times C + 32$. The mean feels both parts, the SD only the 1.8.', move: 3 },
      { say: 'Subtract the mean and divide by the SD, and any data get mean 0 and SD 1. That is what a z-score does.', move: 3 },
      { say: 'The SD as a share of the mean is the coefficient of variation. Multiplying leaves it alone. Adding does not.', move: 3 },
      { say: 'Choose what to multiply by and what to add. Which of the three figures does the adding leave alone?' },
    ],
    controls: [{ id: 'a', label: 'multiply by', min: -2, max: 3, step: 0.1, value: 1.5 }, { id: 'b', label: 'add', min: -20, max: 30, step: 1, value: 12 }],
    draw(g, at, v) {
      g.view(PIX, true); const m0 = mean(TEMPS), s0 = sdOf(TEMPS), steps = [at(1), at(2), at(3), at(4), at(5), at(6)], a = through([1, 1, 2, 1.8, 1 / s0, 2, v.a], steps), b = through([0, 10, 0, 32, -m0 / s0, 0, v.b], steps), ys = TEMPS.map((x) => a * x + b), m = mean(ys), s = sdOf(ys), X = to(-60, 100, 14, 386), y0 = 60, y1 = 156;
      [[y0, TEMPS, m0, s0, 'before'], [y1, ys, m, s, 'after']].forEach(([y, xs, M, S, w], k) => { const o = k ? at(1) : at(0); ruler(g, X, y, [-40, -20, 0, 20, 40, 60, 80], { o }); tag(g, w, 14, y - 22, { align: 'left', o }); xs.forEach((x, i) => g.dot([X(x), y - 8], { c: 'blue', r: 4, o: k ? o : turn(o, i, 6) })); g.line([[X(M), y], [X(M), y - 34]], { c: 'yellow', w: 2.5, o }); g.line([[X(M), y - 26], [X(M + S), y - 26]], { c: 'green', w: 5, o }); });
      if (at(1) > 0) TEMPS.forEach((x, i) => g.line([[X(x), y0 + 22], [X(ys[i]), y1 - 14]], { c: 'soft', w: 1, o: 0.45 * at(1) }));
      const cv = (M, S) => (Math.abs(M) < 0.5 ? 'none' : pct(S / Math.abs(M))); sheet(g, 60, 196, [70, 75, 75, 75], 27, [['', 'mean', 'SD', at(5) > 0.02 ? 'SD / mean' : ''], ['before', fix(m0, 1), fix(s0, 1), at(5) > 0.02 ? cv(m0, s0) : ''], ['after', fix(m, 1), fix(s, 1), at(5) > 0.02 ? cv(m, s) : '']], { size: 14, o: at(1), cell: (i, j) => ({ c: !i || !j ? 'soft' : ['', 'yellow', 'green', 'pink'][j] }) });
    },
  },
  2.9: {
    title: 'Every sample of two, listed',
    beats: [
      { say: 'A box holds three numbers: 0, 3 and 6. Here we know everything. The mean is 3 and the variance is $\\frac{9 + 0 + 9}{3} = 6$.' },
      { say: 'Someone who cannot see inside draws one, puts it back, and draws again. There are nine samples, all equally likely.', move: 3.4 },
      { say: 'For each sample they take its own mean, and add up the two squared distances from it. For 0 and 3 that is $1.5^2 + 1.5^2 = 4.5$.' },
      { say: 'Divide each by $n = 2$. Averaged over all nine samples that gives 3, only half of the true variance.' },
      { say: 'Divide by $n - 1 = 1$ instead, and the average is 6, exactly right. That is not luck: it holds for any box and any size of sample.' },
      { say: 'Measured from the true mean, dividing by 2 would have been right. A sample’s own mean sits closer to its values, so the squares come out small.' },
      { say: 'Change the third number in the box. Dividing by 1 follows the true variance every time. What does dividing by 2 give?' },
    ],
    controls: [{ id: 'c', label: 'third number', min: 0, max: 12, step: 0.5, value: 9 }],
    draw(g, at, v) {
      g.view(PIX, true); const box = [0, 3, mix(6, v.c, at(6))], M = mean(box), V = total(box.map((x) => (x - M) ** 2)) / 3, stage = [at(2), at(3), at(4), at(5), at(6)], f = (a, b) => ((a - b) ** 2) / 2, mu = (a, b) => (a - M) ** 2 + (b - M) ** 2, half = at(3) * (1 - at(4)), own = at(4) * (1 - at(5)) + at(6), true2 = at(5) * (1 - at(6)), cell = (a, b) => through([f(a, b), f(a, b) / 2, f(a, b), mu(a, b) / 2, f(a, b)], [at(3), at(4), at(5), at(6)]), n1 = (x) => fix(x, Math.abs(x * 10 - Math.round(x * 10)) > 0.01 ? 2 : Math.abs(x - Math.round(x)) < 0.005 ? 0 : 1);
      box.forEach((x, i) => { const o = turn(at(0), i, 3); g.rect(30 + 46 * i, 16, 38, 30, { c: 'yellow', w: 2, fill: 0.2, o }); g.text(n1(x), [49 + 46 * i, 31], { size: 16, bold: true, o }); }); g.text(`true variance ${n1(V)}`, [384, 31], { size: 16, bold: true, c: 'yellow', align: 'right', o: at(0) });
      const x0 = 96, y0 = 88, w = 92, t = 42, o = at(1); tag(g, 'second draw', x0 + 1.5 * w, 62, { o }); tag(g, 'first', 32, y0 + 1.5 * t - 8, { o }); tag(g, 'draw', 32, y0 + 1.5 * t + 8, { o }); box.forEach((x, i) => { g.text(n1(x), [x0 + w * (i + 0.5), 78], { size: 14, c: 'yellow', o }); g.text(n1(x), [x0 - 16, y0 + t * (i + 0.5)], { size: 14, c: 'yellow', o }); });
      const all = []; box.forEach((a, i) => box.forEach((b, j) => { const k = turn(o, 3 * i + j, 9), z = cell(a, b); all.push(z); g.rect(x0 + w * j, y0 + t * i, w, t, { c: 'soft', w: 1, fill: 0.06, o: k }); g.text(`${n1(a)}, ${n1(b)}`, [x0 + w * (j + 0.5), y0 + t * (i + 0.5)], { size: 14, o: k * (1 - stage[0]) }); g.text(n1(z), [x0 + w * (j + 0.5), y0 + t * (i + 0.5)], { size: 16, bold: true, c: true2 > 0.5 ? 'pink' : half > 0.5 ? 'red' : 'blue', o: stage[0] }); }));
      const say = true2 > 0.5 ? ['from the true mean, divided by 2', 'pink'] : half > 0.5 ? ['from its own mean, divided by 2', 'red'] : own > 0.5 ? ['from its own mean, divided by 1', 'green'] : ['squares about its own mean, added', 'blue']; g.text(say[0], [x0, 232], { size: 13, c: say[1], align: 'left', o: stage[0] }); g.text(`average of the nine: ${n1(mean(all))}`, [x0, 258], { size: 16, bold: true, c: say[1], align: 'left', o: at(3) }); g.text(`dividing by 2 gives ${n1(mean(all) / 2)}`, [x0, 282], { size: 13, c: 'red', align: 'left', o: at(6) });
    },
  },
};
