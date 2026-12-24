// Chapter 14: a correlation is the cosine of an angle; and a trend inside groups can point against the trend across them.
import { PIX, clamp, fix, memo, mix, normals, pool, range, tour } from './tools.js';

const NOISE = memo(() => [normals(1401, 260), normals(1402, 260)]), RAD = Math.PI / 180;
const COL = ['blue', 'green', 'pink'], PEOPLE = memo(() => { const a = normals(1411, 90), b = normals(1412, 90), u = pool(1413); return range(0, 89).map((i) => ({ g: i % 3, dx: clamp(a[i], -1.9, 1.9) * 0.55, e: clamp(b[i], -2, 2) * 0.32, u: u[i] })); });

export default {
  '14.1': {
    title: 'Correlation is the cosine of an angle',
    beats: [
      { say: 'A cloud of pairs, each measured in standard deviations from its mean. Its correlation is 0.8.' },
      { say: 'Draw $X$ and $Y$ as two arrows of length 1, their standard deviation. Turn them until the cosine of the angle is the correlation: 0.8 is about 37°.' },
      { say: 'Open the angle. At 90° the cosine is 0, and the cloud has no slant left.' },
      { say: 'Open it fully. At 180° every point sits on one falling line. An angle can go no further, so no correlation can be below $-1$ or above 1.' },
      { say: 'Lay the arrows end to end. The length of the sum is the standard deviation of $X + Y$: nearly 2 when they agree, nearly 0 when they oppose.' },
      { say: 'Now a third arrow $Z$, 37° from $Y$. It may swing to either side, so its angle with $X$ is anything from 0° to 74°. Two links of 0.8 allow a third as low as 0.28.' },
      { say: 'Set the two angles. When are you sure that $X$ and $Z$ go up together? When is even the sign unknown?' },
    ],
    controls: [{ id: 'a', label: 'angle of $X$ and $Y$', min: 0, max: 180, step: 5, value: 60 }, { id: 'b', label: 'angle of $Y$ and $Z$', min: 0, max: 180, step: 5, value: 50 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(6), base = 36.87, th = end > 0 ? tour(end, v.a, v.a > 90 ? 35 : 120) : at(5) > 0 ? base : at(4) > 0 ? mix(mix(base, 160, clamp(at(4) * 2 - 0.6)), base, clamp(at(4) * 4 - 3)) : mix(mix(base, 90, at(2)), 180, at(3)) , rho = Math.cos(th * RAD), third = Math.max(at(5), end), be = end > 0 ? tour(end, v.b, v.b > 90 ? 40 : 110) : base;
      const [A, B] = NOISE(), C = [104, 150], u = 26; g.line([[8, C[1]], [200, C[1]]], { c: 'soft', w: 1 }); g.line([[C[0], 54], [C[0], 246]], { c: 'soft', w: 1 }); g.text('X', [198, C[1] + 14], { size: 13, c: 'yellow' }); g.text('Y', [C[0] - 13, 60], { size: 13, c: 'blue' });
      const w = Math.sqrt(Math.max(0, 1 - rho * rho)); A.forEach((a, i) => g.dot([C[0] + clamp(a, -3.4, 3.4) * u, C[1] - clamp(rho * a + w * B[i], -3.4, 3.4) * u], { c: 'ink', r: 1.7, o: 0.75 * clamp(at(0) * 280 - i) })); g.text(`correlation ${fix(rho, 2)}`, [104, 270], { size: 14, bold: true, c: 'green' });
      const O = [292, 176], sumO = at(4) * (1 - at(5)), R = 84 * (1 - 0.46 * sumO), dir = (deg, k = 1) => [O[0] + R * k * Math.cos(deg * RAD), O[1] - R * k * Math.sin(deg * RAD)], s = at(1);
      if (s > 0) { const tilt = third > 0 ? 0 : 0, X = dir(tilt, clamp(s * 2)), Y = dir(tilt + th * clamp(s * 2 - 0.6), clamp(s * 2)); g.line(range(0, 72).map((i) => dir(i * 5)), { c: 'soft', w: 1, o: 0.5 });
        if (third > 0) { const lo = Math.abs(th - be), hi = Math.min(th + be, 360 - th - be); g.line(range(0, 30).map((i) => dir(mix(lo, hi, i / 30), 1.12)), { c: 'pink', w: 5, o: 0.7 * third }); [lo, hi].forEach((d, i) => { const e = dir(d, 1.12); g.line([O, dir(d)], { c: 'pink', w: 2, dash: true, o: third }); g.dot(e, { c: 'pink', r: 4, o: third }); }); g.text(`X with Z: from ${fix(Math.cos(hi * RAD), 2)} to ${fix(Math.cos(lo * RAD), 2)}`, [292, 292], { size: 13, bold: true, c: 'pink', o: third }); }
        g.arrow(O, X, { c: 'yellow', w: 3 }); g.arrow(O, Y, { c: 'blue', w: 3 }); g.line(range(0, 20).map((i) => dir((th * i) / 20, 0.26)), { c: 'green', w: 2, o: s }); g.text(`${Math.round(th)}°`, [292, 30], { size: 15, bold: true, c: 'green', o: s }); g.text('X', [X[0] + 10, X[1] + 14], { size: 14, bold: true, c: 'yellow' }); const n = third > 0 ? dir(th + 11, 0.74) : dir(th, 1.17 + 0.1 * sumO); g.text('Y', [n[0] - 2, n[1] + (th > 150 ? 14 : 0)], { size: 14, bold: true, c: 'blue' });
        if (sumO > 0) { const Z = [X[0] + Y[0] - O[0], X[1] + Y[1] - O[1]], k = 1; g.line([X, Z], { c: 'blue', w: 2, dash: true, o: sumO * k }); g.arrow(O, Z, { c: 'red', w: 3, o: sumO }); g.text(`length of the sum: ${fix(2 * Math.cos((th * RAD) / 2), 2)}`, [292, 292], { size: 13, bold: true, c: 'red', o: sumO }); } }
    },
  },
  '14.2': {
    title: 'One trend inside, another outside',
    beats: [
      { say: 'An invented town. Each dot is a person: weekly exercise across, blood pressure up. The best line rises. Does exercise raise the pressure?' },
      { say: 'Colour the dots by age: young, middle, old. Inside every group the line falls.' },
      { say: 'Here older people exercise more, and age raises pressure. Age moves a whole group right and up together, and that movement makes the rising line.' },
      { say: 'Hold age still: slide the groups on top of one another. Only the trend inside them is left, and the line falls.' },
      { say: 'Or run an experiment: put them back, and choose each person’s exercise by lot. Age can no longer go with it, and the plain line across everyone tells the truth.' },
      { say: 'Slide the trend inside and the gap between ages. When does the pooled line point the wrong way? Watch the two covariances add.' },
    ],
    controls: [{ id: 'b', label: 'trend inside', min: -1, max: 1, step: 0.1, value: -0.8 }, { id: 'd', label: 'gap between ages', min: 0, max: 1.4, step: 0.1, value: 1 }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), b = end > 0 ? tour(end, v.b, v.b > 0 ? -0.8 : 0.6) : -0.8, d = end > 0 ? tour(end, v.d, v.d > 0.7 ? 0.2 : 1.2) : 1.05 * (1 - at(3) + at(4)), lot = end > 0 ? 0 : clamp(at(4) * 2 - 1), P = PEOPLE(), X = (x) => 206 + x * 62, Y = (y) => 128 - y * 48, col = Math.max(at(1), 0);
      const pts = P.map((p) => { const x0 = p.dx + (p.g - 1) * d, x = mix(x0, (p.u - 0.5) * 4.4, lot); return [x, 1.15 * (p.g - 1) * (at(3) > 0 && !(at(4) > 0) && !end ? 1 - at(3) : end > 0 ? d : at(4) > 0 ? clamp(at(4) * 2) : 1) + b * (x - (p.g - 1) * d * (1 - lot)) * (1 - 0.35 * lot) + p.e, p.g]; });
      const fit = (l) => { const n = l.length, mx = l.reduce((s, p) => s + p[0], 0) / n, my = l.reduce((s, p) => s + p[1], 0) / n, c = l.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / n, vx = l.reduce((s, p) => s + (p[0] - mx) ** 2, 0) / n; return { mx, my, c, m: c / vx, lo: Math.min(...l.map((p) => p[0])), hi: Math.max(...l.map((p) => p[0])) }; };
      g.line([[24, 244], [388, 244]], { c: 'soft', w: 1.2 }); g.line([[24, 14], [24, 244]], { c: 'soft', w: 1.2 }); g.text('exercise', [386, 257], { size: 12, c: 'soft', align: 'right' }); g.text('pressure', [30, 14], { size: 12, c: 'soft', align: 'left' });
      pts.forEach((p, i) => { const o = clamp(at(0) * 110 - i), q = [X(p[0]), clamp(Y(p[1]), 6, 240)], far = Y(p[1]) < 26 || Y(p[1]) > 242; if (far) return; g.dot(q, { c: 'ink', r: 3, o: o * (1 - col) }); g.dot(q, { c: COL[p[2]], r: 3, o: col * 0.85 }); });
      const f = fit(pts), draw = (h, c, w, o) => g.line(range(0, 80).map((i) => mix(h.lo, h.hi, i / 80)).map((x) => [X(x), Y(h.my + h.m * (x - h.mx))]).filter(([, y]) => y > 25 && y < 242), { c, w, o }); [0, 1, 2].forEach((k) => draw(fit(pts.filter((p) => p[2] === k)), COL[k], 2.5, Math.max(end, clamp(at(1) * 2 - 1)) * (1 - 0.7 * lot))); draw(f, 'red', 3.5, clamp(at(0) * 3 - 2));
      const moved = at(2) * (1 - at(3)); if (moved > 0) { const M = [0, 1, 2].map((k) => fit(pts.filter((p) => p[2] === k))).map((h) => [X(h.mx), Y(h.my)]); M.forEach((m, k) => g.dot(m, { c: COL[k], r: 9, o: moved })); g.arrow(M[0], mix(M[0], M[2], clamp(at(2) * 1.4)), { c: 'yellow', w: 3, o: moved }); }
      ['young', 'middle', 'old'].forEach((s, k) => g.text(s, [250 + k * 52, 14], { size: 12, c: COL[k], o: col }));
      const inside = [0, 1, 2].map((k) => fit(pts.filter((p) => p[2] === k)).c).reduce((s, x) => s + x, 0) / 3, bet = f.c - inside; if (end > 0) [['inside', inside, 'blue', 60], ['between', bet, 'green', 180], ['together', f.c, 'red', 310]].forEach(([s, x, c, px]) => g.text(`${s} ${fix(x, 2)}`, [px, 280], { size: 13, bold: true, c, o: end })); else g.text(`all together: slope ${fix(f.m, 2)}`, [206, 280], { size: 14, bold: true, c: 'red', o: clamp(at(0) * 3 - 2) });
    },
  },
};
