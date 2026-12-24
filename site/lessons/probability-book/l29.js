// Chapter 29: squared steps add up to the time, steps do not; then how diffusion fills dips and lowers peaks.
import { PIX, clamp, fix, memo, normals, range, tour } from './tools.js';

const FINE = 4096;
const wild = memo(() => { const z = normals(8, FINE), W = [0]; z.forEach((x) => W.push(W.at(-1) + x / Math.sqrt(FINE))); return W; });
const smooth = (t) => 0.75 * Math.sin(5.2 * t) + 0.5 * t;
const value = (rough, n) => { const W = wild(0); return range(0, n).map((i) => (rough ? W[(i * FINE) / n] : smooth(i / n))); };
const sums = memo((key) => { const [rough, n] = [key > 0, Math.abs(key)], v = value(rough, n); let a = 0, b = 0; const A = [0], B = [0]; for (let i = 1; i <= n; i++) { const d = v[i] - v[i - 1]; a += Math.abs(d); b += d * d; A.push(a); B.push(b); } return { v, A, B }; });
const heat = (x, t) => [[-1.6, 0.35], [0.4, 0.4], [1.7, 0.25]].reduce((s, [m, w]) => s + (w * Math.exp(-((x - m) ** 2) / (2 * t))) / Math.sqrt(2 * Math.PI * t), 0);

export default {
  '29.1': {
    title: 'Squared steps add up to the time',
    beats: [
      { say: 'A Brownian path over one unit of time, seen at 16 moments. Each step is drawn as a bar.' },
      { say: 'Add up the sizes of the steps. Look 4 times as closely, and again. The total keeps doubling: the path is endlessly long.', move: 3 },
      { say: 'Now square each step before adding. The steps get smaller but more numerous, and the total settles near 1, the time that has passed.', move: 3 },
      { say: 'It even settles all along the way: at every moment the sum so far is close to the time so far.', move: 2 },
      { say: 'For a smooth curve the squares die out. That is why ordinary calculus may drop them, and Itô’s may not.', move: 2 },
      { say: 'Look more and more closely at the Brownian path. Which total can you trust?' },
    ],
    controls: [{ id: 'k', label: 'steps', min: 3, max: 11, step: 1, value: 6, format: (x) => String(2 ** x) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), lev = (u) => 4 + 2 * Math.min(2, Math.floor(u * 2.999)), k = end > 0 ? Math.round(tour(end, v.k, 10)) : at(4) > 0 ? 8 : at(3) > 0 ? 10 : at(2) > 0 ? lev(at(2)) : at(1) > 0 ? lev(at(1)) : 4, n = 2 ** k, rough = !(at(4) > 0) || end > 0, S = sums(rough ? n : -n), X = (i) => 24 + (i / n) * 236, Y = (y) => 82 - y * 42;
      g.line([[24, Y(0)], [260, Y(0)]], { c: 'soft', w: 1 }); g.line(S.v.map((y, i) => [X(i), Y(y)]), { c: rough ? 'blue' : 'pink', w: n > 300 ? 1.1 : 2, upto: rough ? at(0) : at(4) }); if (n <= 64) S.v.forEach((y, i) => { if (i / n <= at(0)) g.dot([X(i), Y(y)], { c: rough ? 'blue' : 'pink', r: n < 20 ? 3 : 1.8 }); });
      const sqr = at(2) > 0, base = 262, H = (d) => (sqr ? d * d * 7.5 * n : Math.abs(d) * 80 * Math.sqrt(n / 16)); g.line([[24, base], [260, base]], { c: 'soft', w: 1.2 });
      if (at(3) > 0) { const u = end > 0 ? 1 : at(4) > 0 ? at(4) : at(3); g.line([[24, base], [260, base - 100]], { c: 'yellow', w: 1.6, dash: true }); g.line(S.B.map((b, i) => [X(i), base - 100 * b]), { c: 'green', w: 2.6, upto: u }); g.text('time so far', [104, 196], { size: 12, c: 'yellow' }); g.text('squares so far', [214, 248], { size: 12, c: 'green' }); }
      else { const w = Math.max(0.7, 236 / n - 1); for (let i = 1; i <= n; i++) if (i / n <= at(0)) { const h = Math.min(100, H(S.v[i] - S.v[i - 1])); g.rect(X(i - 1), base - h, w, h, { c: sqr ? 'green' : 'red', w: 0, fill: 0.85 }); } g.text(sqr ? 'squared steps (height rescaled)' : n > 16 ? 'sizes of the steps (height rescaled)' : 'sizes of the steps', [142, 280], { size: 12, c: 'ink' }); }
      g.text(`${n} steps`, [330, 26], { size: 14, bold: true, c: 'ink' }); const col = (x, y, t, c, o, s) => { g.rect(x, 262 - t, 26, t, { c, w: 0, fill: 0.85, o }); g.text(s, [x + 13, 262 - t - 10], { size: 12.5, bold: true, c, o }); g.text(y, [x + 13, 278], { size: 12, c: 'soft', o }); };
      const a = at(1), b = at(2); if (a > 0) col(290, 'sizes', Math.min(200, S.A[n] * 5), 'red', a, fix(S.A[n], 1)); if (b > 0) col(344, 'squares', Math.min(200, S.B[n] * 60), 'green', b, fix(S.B[n], n < 65 || !rough ? 2 : 3));
    },
  },
  '29.2': {
    title: 'Diffusion fills dips and lowers peaks',
    beats: [
      { say: 'Ink in a thin tube: three drops. The curve shows how much ink is where. Every grain moves at random, left or right alike.' },
      { say: 'At a peak, more grains leave than come in from the paler places beside it. The peak sinks.' },
      { say: 'In a dip it is the other way round. The dip fills.' },
      { say: 'So the speed of change is the bend of the curve: $\\frac{\\partial p}{\\partial t} = \\frac12 \\frac{\\partial^2 p}{\\partial x^2}$. Red parts bend down and sink, green parts bend up and rise.' },
      { say: 'Let time run. The dips vanish one after the other, and one broad hill is left.', move: 4 },
      { say: 'Set the time yourself. When does the last dip vanish?' },
    ],
    controls: [{ id: 't', label: 'time', min: 0.03, max: 1.5, step: 0.01, value: 0.3, format: (x) => fix(x, 2) }],
    draw(g, at, v) {
      g.view(PIX, true);
      const end = at(5), t = end > 0 ? tour(end, v.t, 1.1) : at(4) > 0 ? 0.07 * (1.4 / 0.07) ** at(4) : 0.07 + 0.012 * at(1) + 0.008 * at(2), X = (x) => 200 + x * 52, top = 210 / 0.72, Y = (p) => 248 - p * top, xs = range(-180, 180).map((i) => i / 50), P = xs.map((x) => heat(x, t));
      g.poly([[X(-3.6), Y(0)], ...xs.map((x, i) => [X(x), Y(P[i])]).slice(0, Math.max(2, Math.floor(at(0) * xs.length))), [X(xs[Math.max(1, Math.floor(at(0) * xs.length) - 1)]), Y(0)]], { c: 'blue', fill: 0.18, w: 0 });
      const s = at(3); let run = []; const kind = (x) => heat(x + 0.02, t) + heat(x - 0.02, t) > 2 * heat(x, t); if (s === 0) g.line(xs.map((x, i) => [X(x), Y(P[i])]), { c: 'blue', w: 2.6, upto: at(0) }); else { let last = kind(xs[0]); xs.forEach((x, i) => { run.push([X(x), Y(P[i])]); if (kind(x) !== last || i === xs.length - 1) { if (run.length > 1) g.line(run, { c: last ? 'green' : 'red', w: 3.4 }); run = [[X(x), Y(P[i])]]; last = kind(x); } }); }
      g.line([[14, 248], [386, 248]], { c: 'soft', w: 1.2 });
      const arrow = (x, up, o) => { const y = Y(heat(x, t)); g.arrow([X(x), y - (up ? 8 : 42)], [X(x), y - (up ? 44 : 8)], { c: up ? 'green' : 'red', w: 3, o }); };
      if (end === 0) { const o1 = at(1) * (1 - at(4) * 4 < 0 ? 0 : 1 - at(4) * 4); if (at(1) > 0) { [-1.6, 0.4, 1.7].forEach((x) => arrow(x, false, clamp(o1))); const u = at(1) * (1 - at(2)); [-1, 1].forEach((d) => { g.arrow([X(0.4) + d * 6, 236], [X(0.4) + d * (6 + 36 * at(1)), 236], { c: 'yellow', w: 3, o: u }); }); } if (at(2) > 0) { const o2 = at(2) * clamp(1 - at(4) * 4); [-0.6, 1.1].forEach((x) => arrow(x, true, o2)); const w = at(2) * (1 - at(3)); [-1, 1].forEach((d) => g.arrow([X(-0.6) + d * 46, 236], [X(-0.6) + d * (46 - 36 * at(2)), 236], { c: 'yellow', w: 3, o: w })); } }
      const D = xs.slice(1, -1).filter((_, i) => P[i + 1] < P[i] && P[i + 1] <= P[i + 2]).length; g.text(`time ${fix(t, 2)}`, [70, 26], { size: 14, bold: true, c: 'ink' }); g.text(D === 1 ? '1 dip' : D ? `${D} dips` : 'no dips', [330, 26], { size: 14, bold: true, c: D ? 'yellow' : 'green', o: Math.max(at(2), end) }); g.text('place along the tube', [200, 268], { size: 12, c: 'soft' });
    },
  },
};
