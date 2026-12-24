// Chapter 10: a distribution function as a climb, drawing from any distribution, and three meanings of a random chord.
import { PIX, bins, clamp, during, fix, memo, mix, pool, range, tour } from './tools.js';

const CH = memo((way) => { const a = pool(1001 + way, 4000), out = []; for (let i = 0; i < 1500; i++) { const u = a[2 * i], v = a[2 * i + 1], t = 2 * Math.PI * v; if (way === 0) { const s = 2 * Math.PI * u; out.push([[Math.cos(t), Math.sin(t)], [Math.cos(s), Math.sin(s)]]); } else { const d = way === 1 ? u : Math.sqrt(u), h = Math.sqrt(1 - d * d), c = Math.cos(t), s = Math.sin(t); out.push([[d * c - h * s, d * s + h * c], [d * c + h * s, d * s - h * c]]); } } return out; });
const len = ([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export default {
  '10.1': {
    title: 'One curve that holds every kind of chance',
    beats: [
      { say: 'Walk from left to right and keep count of the probability passed so far. That running total is $F(x) = P(X \\le x)$. It starts at 0, ends at 1 and never falls.' },
      { say: 'An insurer often pays nothing. All that chance sits on the single value 0, so $F$ jumps there. The height of a jump is the probability of that point.' },
      { say: 'Then it climbs smoothly. Where it is steep, probability arrives fast. The slope at a point is the density there.' },
      { say: 'Where it is level nothing arrives: those payments never happen. And at the cap it jumps again, since every larger loss pays the same.' },
      { say: 'To get $P(a < X \\le b)$, subtract two heights. No integral is needed, and jumps are counted without any special care.' },
      { say: 'Slide the window. Can you find a very narrow one that holds more than a fifth of the probability? And a wide one that holds none?' },
    ],
    controls: [{ id: 'a', label: 'left end', min: -1, max: 8.4, step: 0.1, value: 2 }, { id: 'w', label: 'width', min: 0.1, max: 3, step: 0.1, value: 2 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const F = (x) => (x < 0 ? 0 : x < 4 ? 0.3 + 0.3 * (1 - (1 - x / 4) ** 2) : x < 6 ? 0.6 : x < 9 ? 0.6 + 0.15 * ((x - 6) / 3) : 1), X = (x) => 56 + x * 28, Y = (y) => 250 - y * 205, end = at(5), a = end > 0 ? tour(end, v.a, 4.1) : 2, w = end > 0 ? v.w : 2, b = a + w;
      g.line([[X(-1.4), Y(0)], [X(11.5), Y(0)]], { c: 'soft', w: 1.5 }); [0, 1].forEach((y) => g.text(String(y), [10, Y(y)], { size: 12, c: 'soft' })); [0, 4, 6, 9].forEach((x) => g.text(String(x), [X(x), Y(0) + 14], { size: 12, c: 'soft' })); g.text('payment', [390, Y(0) + 32], { size: 12, c: 'soft', align: 'right' });
      [[-1.4, -0.001], [0, 3.999], [4, 5.999], [6, 8.999], [9, 11.5]].forEach(([p, q], i) => { const o = clamp(at(0) * 5 - i); g.line(range(0, 40).map((k) => { const x = p + ((q - p) * k) / 40; return [X(x), Y(F(x))]; }), { c: 'blue', w: 3, o: o > 0 ? 1 : 0, upto: o }); });
      const jump = (x, lo, hi, o, s, side) => { g.line([[X(x), Y(lo)], [X(x), Y(hi)]], { c: 'red', w: 4, o }); g.text(s, [X(x) + side * 8, Y((lo + hi) / 2)], { size: 13, c: 'red', bold: true, align: side > 0 ? 'left' : 'right', o }); };
      jump(0, 0, 0.3, at(1) * (1 - at(4)), '0.30', 1); jump(9, 0.75, 1, at(3) * (1 - at(4)), '0.25', 1);
      const s = mix(0.6, 3.2, 0.5 - 0.5 * Math.cos(2 * Math.PI * at(2))), k = 0.15 * (1 - s / 4), so = at(2) * (1 - at(3)); g.line([[X(s - 0.8), Y(F(s) - 0.8 * k)], [X(s + 0.8), Y(F(s) + 0.8 * k)]], { c: 'yellow', w: 3, o: so }); g.dot([X(s), Y(F(s))], { c: 'yellow', r: 5, o: so }); g.text(`slope ${fix(k, 3)} = density at ${fix(s, 1)}`, [230, 214], { size: 13, c: 'yellow', o: so });
      g.line([[X(4), Y(0.6)], [X(6), Y(0.6)]], { c: 'green', w: 5, o: at(3) * (1 - at(4)) }); g.text('level: never happens', [X(5), Y(0.6) + 18], { size: 12, c: 'green', o: at(3) * (1 - at(4)) });
      const o = at(4); if (o > 0) { g.rect(X(a), Y(1.02), X(b) - X(a), Y(0) - Y(1.02), { c: 'yellow', w: 0, fill: 0.14, o }); [a, b].forEach((x) => { g.line([[X(x), Y(0)], [X(x), Y(F(x))], [26, Y(F(x))]], { c: 'yellow', w: 1.3, dash: true, o }); g.dot([X(x), Y(F(x))], { c: 'yellow', r: 5, o }); }); g.line([[26, Y(F(a))], [26, Y(F(b))]], { c: 'red', w: 5, o }); g.text(`P(${fix(a, 1)} < X ≤ ${fix(b, 1)}) = ${fix(F(b), 3)} − ${fix(F(a), 3)} = ${fix(F(b) - F(a), 3)}`, [200, 16], { size: 14, bold: true, c: 'yellow', o }); }
    },
  },
  '10.2': {
    title: 'Every distribution from one flat one',
    beats: [
      { say: 'A computer gives you numbers spread evenly between 0 and 1. You want numbers from quite another distribution. Here is its running total, $F$.' },
      { say: 'Take an even number $U$ as a height. Go across to the curve, then straight down. Where you land is $X$.' },
      { say: 'Do it many times. Where the curve is steep, a wide band of heights lands on a short stretch, so landings crowd there. Where it is flat, they are sparse.' },
      { say: 'The pile takes exactly the right shape: you land at or below $x$ just when $U \\le F(x)$, and that has probability $F(x)$.' },
      { say: 'Backwards it works too. Send values of $X$ up to the curve and across: their heights $F(X)$ come out perfectly even. A rank is always uniform.' },
      { say: 'Bend the curve and choose how many draws. Where do the landings pile up when the curve starts almost level and ends steep?' },
    ],
    controls: [{ id: 'k', label: 'shape', min: 0.4, max: 5, step: 0.2, value: 3 }, { id: 'n', label: 'draws', min: 20, max: 3000, step: 20, value: 1000 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), k = end > 0 ? tour(end, v.k, v.k > 1.4 ? 0.6 : 4) : 3, X = (x) => 100 + x * 270, Y = (y) => 190 - y * 165, u = pool(1010), N = end > 0 ? v.n : Math.round(mix(20, 1000, at(3))), inv = (p) => p ** (1 / k), base = 290;
      g.line([[X(0), Y(0)], [X(1), Y(0)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(0)], [X(0), Y(1)]], { c: 'soft', w: 1.5 }); g.text('0', [X(0) - 8, Y(0) + 8], { size: 12, c: 'soft', align: 'right' }); g.text('1', [X(0) - 8, Y(1)], { size: 12, c: 'soft', align: 'right' });
      g.line(range(0, 80).map((i) => [X(i / 80), Y((i / 80) ** k)]), { c: 'blue', w: 3, upto: at(0) }); g.text('F', [X(0.93), Y(0.93 ** k) + 22], { size: 15, c: 'blue', o: at(0) });
      range(0, 19).forEach((i) => { const p = u[i], s = i < 5 ? clamp(at(1) * 6 - i) : clamp(at(2) * 16 - (i - 5)); if (s <= 0) return; const path = [[X(0), Y(p)], [X(inv(p)), Y(p)], [X(inv(p)), Y(0)]]; g.line(path, { c: 'yellow', w: 1.2, upto: s, o: 0.75 * (1 - at(3)) * (1 - end) }); g.dot([X(0), Y(p)], { c: 'yellow', r: 3, o: 1 - at(3) }); if (s >= 1) g.dot([X(inv(p)), Y(0)], { c: 'pink', r: 3, o: 1 - at(3) }); });
      const show = Math.max(at(3), end), xs = Array.from(u.subarray(0, N)).map(inv), h = bins(xs, 0, 1, 27).map((c) => (c / N) * 27); h.forEach((d, i) => d && g.rect(X(0) + i * 10, base - Math.min(84, d * 16.5), 9, Math.min(84, d * 16.5), { c: 'pink', w: 0, fill: 0.7, o: show })); g.line([[X(0), base], [X(1), base]], { c: 'soft', w: 1, o: show });
      g.line(range(1, 80).map((i) => [X(i / 80), base - Math.min(84, k * (i / 80) ** (k - 1) * 16.5)]), { c: 'ink', w: 2, o: show });
      const bk = Math.max(at(4), end), hu = bins(Array.from(u.subarray(0, N)), 0, 1, 15).map((c) => (c / N) * 15); hu.forEach((d, i) => g.rect(X(0) - 24 - Math.min(64, d * 34), Y((i + 1) / 15) + 0.5, Math.min(64, d * 34), 10, { c: 'yellow', w: 0, fill: 0.7, o: bk })); g.text('heights', [44, 14], { size: 12, c: 'yellow', o: bk });
      if (at(4) > 0 && end === 0) range(0, 7).forEach((i) => { const p = u[40 + i], s = clamp(at(4) * 9 - i); if (s > 0) g.line([[X(inv(p)), Y(0)], [X(inv(p)), Y(p)], [X(0), Y(p)]], { c: 'green', w: 1.4, upto: s }); }); g.text(`${N} draws`, [386, 206], { size: 12, c: 'pink', align: 'right', o: show });
    },
  },
  '10.3': {
    title: 'Three random chords, three answers',
    beats: [
      { say: 'Draw a chord of a circle at random. How often is it longer than the side of the triangle inside? In 1889 Joseph Bertrand gave three sound answers.' },
      { say: 'Method one: pick two points on the rim. Long chords are the ones drawn in yellow, and about a third are long.' },
      { say: 'Method two: pick a distance from the centre evenly, and draw the chord there. Now half are long.' },
      { say: 'Method three: pick the middle of the chord evenly over the disc. A long chord needs its middle in the inner circle, a quarter of the area.' },
      { say: 'Look at where the middles fall. Each method spreads them differently, and that spread is the density. The words “at random” had left it out.' },
      { say: 'Move the length you call long. Do the three methods ever agree? Which one likes short chords most?' },
    ],
    controls: [{ id: 'm', label: 'method', min: 1, max: 3, step: 1, value: 1 }, { id: 'L', label: 'length, in radii', min: 0.1, max: 1.95, step: 0.05, value: 1.7 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), way = end > 0 ? v.m - 1 : at(3) > 0 ? 2 : at(2) > 0 ? 1 : 0, t = end > 0 ? 1 : at(way + 1), L = end > 0 ? tour(end, v.L, 0.8) : Math.sqrt(3), all = CH(way), C = [138, 150], R = 122, P = ([x, y], c = C, s = R) => [c[0] + s * x, c[1] - s * y];
      g.circle(C, R, { c: 'soft', w: 2 }); const tri = [90, 210, 330].map((d) => P([Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)])); g.poly(tri, { c: 'red', w: 2, fill: 0, o: at(0) * (1 - end) });
      all.slice(0, Math.round(110 * t)).forEach((c) => { const on = len(c) > L; g.line(c.map((p) => P(p)), { c: on ? 'yellow' : 'blue', w: 1.2, o: at(1) * (on ? 0.8 : 0.45) }); });
      g.circle(C, (R * Math.sqrt(4 - L * L)) / 2, { c: 'red', w: 1.6, o: at(3) }); const share = all.filter((c) => len(c) > L).length / all.length, d = Math.sqrt(4 - L * L) / 2, exact = [1 - (2 * Math.asin(L / 2)) / Math.PI, d, d * d];
      ['two rim points', 'even distance', 'even over area'].forEach((s, i) => { const o = end > 0 ? 1 : at(i + 1), y = 26 + i * 40, on = i === way; g.text(s, [282, y], { size: 13, align: 'left', c: on ? 'ink' : 'soft', o }); g.text(fix(exact[i], 3), [282, y + 17], { size: 15, bold: true, align: 'left', c: 'yellow', o }); });
      g.text(`${1500} drawn: ${fix(share, 3)}`, [282, 148], { size: 12, align: 'left', c: 'blue', o: at(1) });
      const c2 = [334, 226], mo = Math.max(at(4), end); g.circle(c2, 56, { c: 'soft', w: 1.5, o: mo }); all.slice(0, 700).forEach(([a, b]) => g.dot(P([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], c2, 56), { c: 'pink', r: 1.2, o: mo })); g.text('middles', [334, 292], { size: 12, c: 'pink', o: mo });
    },
  },
};
