// Chapter 24: a steady current that no head count shows; then a sampler that climbs always and descends sometimes.
import { PIX, clamp, fix, memo, mix, range, seeded, tour } from './tools.js';

const ring = (c, r, n = 28) => range(0, n).map((i) => [c[0] + r * Math.cos((2 * Math.PI * i) / n), c[1] + r * Math.sin((2 * Math.PI * i) / n)]);
const spots = range(0, 19).map((i) => { const a = i * 2.39996, d = 5.2 * Math.sqrt(i + 0.5); return [d * Math.cos(a), d * Math.sin(a)]; });

const target = (v) => range(1, 12).map((i) => Math.exp(-((i - 3) ** 2) / 2.2) + 0.8 * Math.exp(-((i - 10) ** 2) / 2.2) + v);
const walk = memo((v) => { const w = target(v), r = seeded(5), out = new Uint8Array(20001); let s = 2; for (let k = 0; k <= 20000; k++) { out[k] = s; const j = s + (r() < 0.5 ? -1 : 1), u = r(); if (j >= 0 && j < 12 && u < w[j] / w[s]) s = j; } return out; }, 80);

export default {
  '24.1': {
    title: 'Balanced, yet going round',
    beats: [
      { say: 'Sixty walkers on three places, twenty at each. The shares are equal.' },
      { say: 'One step. From each place ten go clockwise and two go the other way. Count again: still twenty at each place.', move: 2.6 },
      { say: 'So the shares are stationary. But look at the flows: on every side, more goes clockwise than back. There is a steady current.' },
      { say: 'Play the film backwards. The current now runs the other way, so you can tell that the film is reversed.', move: 2.6 },
      { say: 'Make the two directions equal. Now every side balances by itself, and the film looks the same both ways.', move: 2 },
      { say: 'Move the clockwise chance. The shares never change. When does the current stop?' },
    ],
    controls: [{ id: 'p', label: 'clockwise', min: 0, max: 0.6, step: 0.05, value: 0.45, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), p = end > 0 ? tour(end, v.p, 0.1) : mix(0.5, 0.3, at(4)), q = 0.6 - p, pos = [[140, 46], [226, 196], [54, 196]], ph = end > 0 ? (end * 2) % 1 : at(4) > 0 ? at(4) : at(1) - at(3), cw = Math.round(20 * p), cc = Math.round(20 * q), fl = Math.max(at(2), end), e = ph * ph * (3 - 2 * ph);
      range(0, 2).forEach((i) => { const a = pos[i], b = pos[(i + 1) % 3], d = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / d, (b[1] - a[1]) / d], n = [-u[1], u[0]], back = at(3) > 0 && at(4) === 0 && end === 0 ? 1 - 2 * at(3) : 1, put = (A, B, off, w, c) => { if (w <= 0.001) return; const s = A === a ? 1 : -1, f = [A[0] + s * u[0] * 34 + n[0] * off, A[1] + s * u[1] * 34 + n[1] * off], t = [B[0] - s * u[0] * 34 + n[0] * off, B[1] - s * u[1] * 34 + n[1] * off], [x, y] = back >= 0 ? [f, t] : [t, f], h = back >= 0 ? s : -s; g.line([x, y], { c, w: 1 + 11 * w, o: 0.75 * fl }); g.line([[y[0] - h * u[0] * 11 - u[1] * 8, y[1] - h * u[1] * 11 + u[0] * 8], y, [y[0] - h * u[0] * 11 + u[1] * 8, y[1] - h * u[1] * 11 - u[0] * 8]], { c, w: 2, o: 0.75 * fl }); }; put(a, b, 8, p, 'green'); put(b, a, -8, q, 'red'); });
      pos.forEach((c, i) => g.poly(ring(c, 28), { c: 'soft', w: 1.4, fill: 0 }));
      pos.forEach((c, i) => spots.forEach((s, k) => { const j = k < cw ? (i + 1) % 3 : k < cw + cc ? (i + 2) % 3 : i, t = pos[j]; g.dot([mix(c[0], t[0], e) + s[0], mix(c[1], t[1], e) + s[1]], { c: k < cw ? 'green' : k < cw + cc ? 'red' : 'blue', r: 2.6, o: clamp(at(0) * 3 - k / 12) }); }));
      const lab = (y, s, c, o) => g.text(s, [324, y], { size: 13, bold: true, c, o }); lab(50, 'each side,', 'ink', fl); lab(68, 'in 20 walkers:', 'ink', fl); lab(96, `clockwise ${cw}`, 'green', fl); lab(118, `back ${cc}`, 'red', fl); lab(148, `current ${cw - cc}`.replace('-', '−'), 'ink', fl); g.text('share of each place: one third', [140, 262], { size: 13.5, bold: true, c: 'blue', o: at(0) });
    },
  },
  '24.2': {
    title: 'Always climb, sometimes descend',
    beats: [
      { say: 'You want to visit these 12 states in proportion to the outlined heights. You know the heights, but not their sum.' },
      { say: 'Stand on a state and pick a neighbour at random. If it is higher, go. If it is lower, go with chance (its height) over (yours).', move: 2.4 },
      { say: 'Count the visits. After 300 steps the left hill has its shape, and only ratios of heights were used.', move: 2.6 },
      { say: 'But the right hill has hardly been seen. To get there the walk must cross the low ground, and it nearly always refuses.' },
      { say: 'Keep going to 20,000 steps. Now both hills fit. How long you must wait depends on the valley.', move: 3 },
      { say: 'Here are 4,000 steps. Raise the valley floor: how high must it be before 4,000 steps are enough?' },
    ],
    controls: [{ id: 'v', label: 'valley floor', min: 0.01, max: 0.5, step: 0.01, value: 0.01, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), f = end > 0 ? Math.round(tour(end, v.v, 0.4) * 100) / 100 : 0.01, w = target(f), W = w.reduce((a, b) => a + b), P = walk(f), n = end > 0 ? 4000 : Math.round(at(4) > 0 ? Math.exp(mix(Math.log(300), Math.log(20000), at(4))) : at(2) > 0 ? mix(12, 300, at(2)) : 12 * at(1)), H = Array(12).fill(0); for (let k = 0; k < n; k++) H[P[k]]++;
      const X = (i) => 26 + i * 29.5, base = 236, S = 560, top = (i) => base - (w[i] / W) * S;
      if (at(2) > 0 || end > 0) H.forEach((h, i) => g.rect(X(i) + 3, base - Math.min(1.45 * 180, (h / n) * S), 20, Math.min(1.45 * 180, (h / n) * S), { c: 'blue', w: 0, fill: 0.75 }));
      range(0, 11).forEach((i) => { const y = mix(base, top(i), clamp(at(0) * 1.6 - i / 20)); g.line([[X(i), base], [X(i), y], [X(i) + 26, y], [X(i) + 26, base]], { c: 'yellow', w: 2 }); g.text(String(i + 1), [X(i) + 13, 250], { size: 12, c: 'soft' }); });
      const m = at(3) > 0 && at(4) === 0 && end === 0 ? at(3) : 0; if (m > 0) { g.line([[X(5) + 2, 160], [X(7) + 24, 160]], { c: 'red', w: 2, o: m }); g.text('hardly ever crossed', [X(6) + 13, 144], { size: 12.5, bold: true, c: 'red', o: m }); }
      const s = P[Math.max(0, Math.min(20000, n))]; if (at(1) > 0) g.dot([X(s) + 13, top(s) - 9], { c: 'green', r: 6 }); g.text(`${n} steps`, [200, 24], { size: 15, bold: true, c: 'blue', o: Math.max(at(1), end) });
      const far = H.slice(6).reduce((a, b) => a + b, 0) / Math.max(1, n), tr = w.slice(6).reduce((a, b) => a + b, 0) / W; g.text(`right half: ${fix(100 * far, 0)}% of visits, should be ${fix(100 * tr, 0)}%`, [200, 278], { size: 13.5, bold: true, c: 'ink', o: Math.max(at(3), end) });
    },
  },
};
