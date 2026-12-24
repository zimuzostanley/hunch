// Chapter 22: one distribution, many ways to pair the values; then a curve that turns straight as you zoom in.
import { PIX, bell, bins, clamp, fix, mix, normals, range, tour } from './tools.js';

const N = 900, Z = normals(71, N), W = normals(72, N);

export default {
  '22.1': {
    title: 'Same histogram, opposite values',
    beats: [
      { say: 'Draw a normal number $Z$ many times. The histogram shows where the values fall.' },
      { say: 'Now let $X = -Z$ for each draw. The bell is symmetric, so $X$ has the same distribution. Its histogram hangs below.' },
      { say: 'Join each value of $Z$ to the value of $X$ from the same draw. Every line crosses over: the values are far apart.' },
      { say: 'Mix in fresh noise so that $X$ always keeps its bell shape. The pairing turns, and the lines slowly straighten.', move: 3 },
      { say: 'Only when they stand upright is $X$ close to $Z$. That is closeness in probability. Two equal histograms never showed it.' },
      { say: 'Watch the spread of $X + Z$ as you turn the pairing. Can you tell it from the two histograms?' },
    ],
    controls: [{ id: 'c', label: 'correlation', min: -1, max: 1, step: 0.02, value: -0.5, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), c = end > 0 ? tour(end, v.c, 0.8) : mix(mix(-1, 0.6, at(3)), 1, at(4)), s = Math.sqrt(Math.max(0, 1 - c * c)), X = (z) => 200 + z * 52, x = Z.map((z, i) => c * z + s * W[i]), n = 28, w = 52 / 4, x0 = X(-3.5);
      const up = bins(Z, -3.5, 3.5, n), dn = bins(x, -3.5, 3.5, n), k = 0.72, o1 = at(1);
      up.forEach((h, i) => g.rect(x0 + i * w, 94 - h * k * at(0), w - 1.5, h * k * at(0), { c: 'blue', w: 0, fill: 0.8 })); dn.forEach((h, i) => g.rect(x0 + i * w, 186, w - 1.5, h * k * o1, { c: 'yellow', w: 0, fill: 0.8, o: o1 }));
      g.line([[14, 96], [386, 96]], { c: 'soft', w: 1.2 }); g.line([[14, 184], [386, 184]], { c: 'soft', w: 1.2, o: o1 }); g.text('Z', [28, 78], { size: 15, bold: true, c: 'blue' }); g.text('X', [28, 206], { size: 15, bold: true, c: 'yellow', o: o1 });
      const j = at(2); if (j > 0) range(0, 43).forEach((i) => { const u = clamp(j * 1.6 - i / 72), near = Math.abs(x[i] - Z[i]) < 0.35; g.line([[X(Z[i]), 97], [X(mix(Z[i], x[i], u)), mix(97, 183, u)]], { c: near ? 'green' : 'red', w: 1.1, o: 0.75 * clamp(u * 3) }); });
      const t = Math.max(at(3), end); g.text(`correlation ${fix(c, 2)}`, [100, 284], { size: 13.5, bold: true, c: 'ink', o: t }); const y = Math.max(at(4), end); g.text(`spread of X + Z: ${fix(Math.sqrt(2 + 2 * c), 2)}`, [290, 284], { size: 13.5, bold: true, c: 'green', o: y });
    },
  },
  '22.2': {
    title: 'Close up, every smooth curve is a line',
    beats: [
      { say: 'Below the box: how an estimate $T$ scatters around 1.5. The curve is $g(x) = \\frac{x^2}{2}$, and on the left is how $g(T)$ scatters.' },
      { say: 'With more data $T$ stays closer to 1.5. Only a short piece of the curve is still in use.', move: 2.2 },
      { say: 'Zoom in on that piece. It looks straight, so it turns a bell into a bell.', move: 2.2 },
      { say: 'The line has slope 1.5, so the spread is multiplied by 1.5. Nothing else about the curve matters.' },
      { say: 'Slide to the bottom of the curve. The slope is 0, the output hardly moves, and it only ever moves up: no bell here.', move: 2.6 },
      { say: 'Move the centre. Where is the output spread the same as the input spread?' },
    ],
    controls: [{ id: 'm', label: 'centre', min: -1.6, max: 1.6, step: 0.05, value: 0.6, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), m = end > 0 ? tour(end, v.m, -1.2) : mix(1.5, 0, at(4)), s = mix(0.36, 0.08, at(1)), w = mix(1.45, 0.3, at(2)), f = (x) => (x * x) / 2, L = 132, R = 348, T = 12, B = 228, cx = 240, cy = 120, k = (R - L) / 2 / w, X = (x) => cx + (x - m) * k, Y = (y) => cy - (y - f(m)) * k;
      g.rect(L, T, R - L, B - T, { c: 'soft', w: 1, fill: 0 });
      const box = (P) => { let run = []; const out = []; P.forEach((p) => { if (p[1] >= T && p[1] <= B) run.push(p); else { if (run.length > 1) out.push(run); run = []; } }); if (run.length > 1) out.push(run); return out; }, xs = range(0, 240).map((i) => m - w + (2 * w * i) / 240);
      box(xs.map((x) => [X(x), Y(f(x))])).forEach((p) => g.line(p, { c: 'green', w: 2.6 }));
      const tl = Math.max(at(3), end); box(xs.map((x) => [X(x), Y(f(m) + m * (x - m))])).forEach((p) => g.line(p, { c: 'ink', w: 1.6, dash: true, o: tl })); g.text(`slope ${fix(m, 2)}`, [cx + (m < 0 ? -58 : 58), 214], { size: 13, bold: true, c: 'ink', o: tl });
      const hx = (x) => 40 * Math.exp(-(((x - m) / s) ** 2) / 2), P = xs.map((x) => [X(x), B + 2 + hx(x) * at(0)]); g.poly([[L, B + 2], ...P, [R, B + 2]], { c: 'blue', w: 1.5, fill: 0.45 });
      const hy = (y) => { if (y <= 0) return 0; const u = Math.sqrt(2 * y); return Math.min(100, (hx(u) + hx(-u)) / Math.max(u, 1e-6)); }, D = range(0, 432).map((i) => T + i / 2).map((py) => [L - 2 - hy(f(m) + (cy - py) / k) * at(0), py]); g.poly([[L - 2, T], ...D, [L - 2, B]], { c: 'red', w: 1.5, fill: 0.45 });
      [-1, 1].forEach((e) => { const x = m + e * s, y = f(x); if (Math.abs(e * s) < w && Y(y) > T && Y(y) < B) { g.line([[X(x), B], [X(x), Y(y)]], { c: 'blue', w: 1, dash: true, o: at(0) * 0.8 }); g.line([[X(x), Y(y)], [L, Y(y)]], { c: 'red', w: 1, dash: true, o: at(0) * 0.8 }); } });
      g.text(`T: spread ${fix(s, 3)}`, [64, 256], { size: 12.5, bold: true, c: 'blue' }); g.text(`g(T): ${fix(Math.sqrt(m * m * s * s + s ** 4 / 2), 3)}`, [64, 276], { size: 12.5, bold: true, c: 'red' }); g.text(`centre ${fix(m, 2)}`, [cx, 286], { size: 12, c: 'soft' });
    },
  },
};
void bell;
