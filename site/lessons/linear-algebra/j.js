// The limits of the theory: chapters 31, 34 and 37, added in the third pass.
import { O, V, add, ap, by, during, len, mix, n1, n2, note, ray, rot, slider, through } from './lib.js';
import { during2, words } from './kit3.js';
import { hud } from './lib.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const noise = (i) => { const x = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return x - Math.floor(x); };
/** A normal random number, the same for the same i. */
const bell = (i) => Math.sqrt(-2 * Math.log(noise(2 * i + 1) + 1e-9)) * Math.cos(2 * Math.PI * noise(2 * i + 2));

export default {
  31.3: {
    title: 'When no real basis makes it simple', view: V,
    beats: [
      { say: 'A good basis makes a map diagonal. Does one always exist? Look for a direction that a turn leaves on its own line. There is none.', move: 6 },
      { say: 'A shear has one such line, and only one. Every other arrow is turned. One line of eigenvectors is not enough for a basis of the plane.', move: 6 },
      { say: 'And even when there are two, they may be almost parallel. Then a tiny change in $\\vec x$ makes a huge change in its coordinates.', move: 6 },
      { say: 'In numbers: the matrix $P$ of the new basis has a large condition number. Changing basis and back then loses digits.' , move: 3 },
      { say: 'Remedy one: allow complex numbers. Then the turn has eigenvalues $e^{\\pm i\\theta}$, and every matrix has at least one eigenvector.', move: 5 },
      { say: 'Remedy two: ask for perpendicular unit vectors. They keep all lengths, so they never magnify an error. Symmetric matrices, and complex unitary bases, give just that.', move: 4 },
      { say: 'Set the angle between the two basis vectors, and watch what a tiny wobble of $\\vec x$ does to its coordinates.' },
    ],
    controls: [slider('t', 'angle', 4, 90, 1, 15)],
    draw(g, at, v) {
      const end = at(6), k = last(at, 7); g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ step: 0, o: 0.4 });
      if (k < 2) { const s = at(k), M = k ? [1, 1, 0, 1] : rot(50), t = 180 * s, d = ray(t, 2), w = ap(M, d), off = Math.abs(Math.sin(Math.atan2(w[1], w[0]) - Math.atan2(d[1], d[0]))) < 0.02; if (k) through(g, O, [1, 0], { c: 'green', w: 2, o: 0.8 }); g.line(Array.from({ length: Math.max(2, Math.ceil(60 * s)) }, (_, i) => ap(M, ray((t * i) / Math.max(1, Math.ceil(60 * s) - 1), 2))), { c: 'yellow', w: 1.5, o: 0.6 }); g.arrow(O, d, { c: 'blue', w: 4 }); g.arrow(O, w, { c: off ? 'green' : 'yellow', w: 4 }); note(g, k ? '\\text{one line stays put}' : '\\text{no line stays put}', 14, 24, 170, { c: k ? 'green' : 'red', o: during(s, 0.8, 1) }); return; }
      if (k === 4) { const a = 50 * at(4); g.circle(O, 2, { c: 'soft', w: 1.5 }); for (const s of [1, -1]) { g.arrow(O, ray(s * a, 2), { c: s > 0 ? 'green' : 'pink', w: 4 }); } note(g, 'e^{i\\theta}', 330, 60, 60, { c: 'green', o: at(4) }); note(g, 'e^{-i\\theta}', 330, 240, 60, { c: 'pink', o: at(4) }); note(g, '\\text{the plane of complex numbers}', 14, 24, 240, { size: 14 }); return; }
      const t = k === 5 ? mix(12, 90, at(5)) : k === 6 ? mix(90, v.t, end) : mix(60, 12, k === 2 ? during(at(2), 0, 0.5) : 1), b1 = ray(20, 1), b2 = ray(20 + t, 1), D = b1[0] * b2[1] - b1[1] * b2[0], co = (p) => [(p[0] * b2[1] - p[1] * b2[0]) / D, (b1[0] * p[1] - b1[1] * p[0]) / D], x = [1.9, 1.3], wob = (z) => add(x, by(0.12, ray(z)));
      through(g, O, b1, { c: 'green', w: 1, o: 0.5 }); through(g, O, b2, { c: 'pink', w: 1, o: 0.5 }); const c = co(x), pts = Array.from({ length: 37 }, (_, i) => co(wob(10 * i))), foot = by(c[0], b1); if (len(foot) < 9) { g.line([O, foot], { c: 'green', w: 3, dash: true }); g.line([foot, x], { c: 'pink', w: 3, dash: true }); } g.arrow(O, b1, { c: 'green', w: 5 }); g.arrow(O, b2, { c: 'pink', w: 5 }); g.circle(x, 0.12, { c: 'yellow', w: 2, fill: 0.3 }); g.dot(x, { c: 'yellow', r: 3 }); const z = pts.map((p) => p[0]), sp = Math.max(...z) - Math.min(...z);
      note(g, `\\text{first coordinate between } {${n1(Math.min(...z))}} \\text{ and } {${n1(Math.max(...z))}}`, 14, 24, 280, { size: 14, c: 'green', o: k === 2 ? during(at(2), 0.5, 1) : 1 }); const cs = Math.cos((t * Math.PI) / 180), kap = Math.sqrt((1 + cs) / Math.max(1e-6, 1 - cs)); note(g, `\\text{condition of } P: {${n1(kap)}}`, 14, 280, 170, { size: 15, c: kap > 5 ? 'red' : 'yellow', o: at(3) }); void sp;
    },
  },
  34.8: {
    title: 'Where the matrices run into limits', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Attention compares every word with every word: $N$ words need $N^2$ scores. Double the text and the table is four times as big.', move: 6 },
      { say: 'For $N = 100{,}000$ that is ten billion scores, tens of gigabytes for one table. Long texts need tricks that skip most of it.' },
      { say: 'Next trap: depth. A signal, or a gradient, passes through a product of many matrices. If each one scales by 0.8, after 40 layers nothing is left. If by 1.2, it explodes.', move: 7 },
      { say: 'The remedy is a bypass: each layer computes $\\vec x + F(\\vec x)$. Its matrix is $I + J$, with singular values near 1. Rescaling between layers helps too.', move: 5 },
      { say: 'Third: the loss is not a bowl. With bends in the network there are flat stretches, where the gradient says almost nothing, and more than one valley.', move: 5 },
      { say: 'And a surprise in our favour. In high dimensions two random directions are almost always nearly perpendicular, so $d$ dimensions have room for far more than $d$ meanings.', move: 5 },
      { say: 'Set the scale of one layer and the number of layers.' },
    ],
    controls: [slider('s', 'scale of a layer', 0.7, 1.3, 0.01, 0.9, n2), slider('n', 'layers', 5, 60, 1, 30)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6);
      if (k < 2) { const lv = 3 * at(0), n = lv < 1 ? 5 : lv < 2 ? 10 : lv < 3 ? 20 : 40, u = 220 / 40, S = n * u; for (let i = 0; i <= n; i++) { g.line([[40 + i * u, 30], [40 + i * u, 30 + S]], { c: 'blue', w: 1 }); g.line([[40, 30 + i * u], [40 + S, 30 + i * u]], { c: 'blue', w: 1 }); } g.rect(40, 30, S, S, { c: 'blue', w: 2, fill: 0.2 }); g.tex(`N = ${n}`, [286, 90], { align: 'left' }); g.tex(`N^2 = ${n * n}`, [286, 124], { align: 'left', c: 'yellow' }); g.tex('N = 10^5', [286, 190], { align: 'left', o: at(1) }); g.tex('N^2 = 10^{10}', [286, 222], { align: 'left', c: 'red', o: at(1) }); return; }
      if (k === 2 || k === 3 || k === 6) { const n = k === 6 ? Math.round(mix(40, v.n, end)) : 40, sc = k === 2 ? [0.8, 1.2] : k === 3 ? [mix(0.8, 0.99, at(3)), mix(1.2, 1.01, at(3))] : [mix(1.01, v.s, end)], s = at(k); g.panel([40, 24, 340, 220], [0, n, -4.2, 4.2], () => { g.line([[0, -4.2], [0, 4.2]], { c: 'soft', w: 1.5 }); g.line([[0, 0], [n, 0]], { c: 'soft', w: 1.5 }); sc.forEach((q) => { g.plot((x) => x * Math.log10(q), 0, n, { c: q < 0.95 ? 'blue' : q > 1.05 ? 'red' : 'green', w: 3.5, upto: k === 2 ? s : 1 }); }); }); hud(g); g.text('signal ×1000', [46, 44], { align: 'left', size: 12, c: 'soft' }); g.text('÷1000', [46, 224], { align: 'left', size: 12, c: 'soft' }); g.text(`${n} layers`, [380, 146], { align: 'right', size: 12, c: 'soft' }); sc.forEach((q, i) => { const z = q ** n; g.tex(`{${n2(q)}}^{${n}} \\approx {${z < 0.01 ? z.toFixed(4) : z > 100 ? Math.round(z) : n2(z)}}`, [[110, 290][i], 268], { size: 16, c: q < 0.95 ? 'blue' : q > 1.05 ? 'red' : 'green' }); }); return; }
      if (k === 4) { const f = (x) => 1.6 + 1.2 / (1 + Math.exp(5 * (x + 0.6))) - 1.3 * Math.exp(-3 * (x - 1.5) ** 2) - 0.7 * Math.exp(-6 * (x + 2.6) ** 2) + 0.05 * (x - 0.3) ** 2; g.panel([20, 20, 360, 250], [-3.6, 3.2, -0.2, 3.6], () => { g.plot(f, -3.6, 3.2, { c: 'blue', w: 3.5 }); const x = mix(-1.6, 0.35, at(4)); g.dot([x, f(x)], { c: 'yellow', r: 8 }); g.text('valley', [-2.6, f(-2.6)], { dy: 18, size: 13, c: 'soft', o: at(4) }); g.text('flat', [0.1, f(0.1)], { dy: -22, size: 13, c: 'red', o: at(4) }); g.text('deeper valley', [1.5, f(1.5)], { dy: 18, size: 13, c: 'green', o: at(4) }); }); return; }
      const d = [2, 5, 20, 100][Math.min(3, Math.floor(at(5) * 3.99))], h = new Array(21).fill(0); for (let i = 0; i < 400; i++) { let s = 0, a = 0, b = 0; for (let j = 0; j < d; j++) { const p = bell(i * 211 + j), q = bell(i * 211 + j + 105); s += p * q; a += p * p; b += q * q; } h[Math.min(20, Math.floor(((s / Math.sqrt(a * b) + 1) / 2) * 21))]++; } const top = Math.max(...h); h.forEach((c, i) => g.rect(40 + i * 15.5, 230 - (170 * c) / top, 14, (170 * c) / top, { c: 'green', w: 0, fill: 0.8 })); g.line([[40, 230], [366, 230]], { c: 'soft', w: 1.5 }); g.text('−1', [44, 246], { size: 13, c: 'soft' }); g.text('0', [203, 246], { size: 13, c: 'soft' }); g.text('1', [362, 246], { size: 13, c: 'soft' }); g.text('cosine between two random directions', [203, 268], { size: 13, c: 'soft' }); g.text(`${d} dimensions`, [203, 34], { size: 17, c: 'yellow' }); void end;
    },
  },
  37.6: {
    title: 'What breaks without a finite basis', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Most of this book used a finite basis somewhere. In endlessly many dimensions some familiar facts fail. Here are three of them.', move: 3 },
      { say: 'First: unit vectors along endlessly many perpendicular axes. Any two are $\\sqrt2$ apart. So this sequence stays in the unit ball and never closes in on anything.', move: 5 },
      { say: 'In a finite space that can’t happen: a bounded sequence always has a part that settles (the ball is compact). We used it to know that a largest value is reached.', move: 4 },
      { say: 'Second: a linear map can stretch without limit. All the waves $\\sin nx$ have height 1, but their slopes reach $n$. So $\\frac{d}{dx}$ has no largest stretch.', move: 6 },
      { say: 'Third: eigenvalues may be missing. Multiply every function by $x$. An eigenfunction would have to be 0 except at one single point.', move: 5 },
      { say: 'Ever narrower spikes come as close as you like to it, for every point of the interval. So there is no list of eigenvalues but a whole continuous band, the spectrum.' },
      { say: 'Choose $n$: the wave keeps its size, and its derivative doesn’t.' },
    ],
    controls: [slider('n', '$n$', 1, 12, 1, 3)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6);
      if (k < 3) { const m = k === 0 ? 3 : 6, C = [200, 140], P = Array.from({ length: m }, (_, i) => { const t = -90 + (360 * i) / m; return add(C, ray(t, 100)); }); if (k === 1) for (let i = 0; i < m; i++) for (let j = i + 1; j < m; j++) g.line([P[i], P[j]], { c: 'pink', w: 1.5, o: 0.7 * during(at(1), (i + j) / 14, (i + j) / 14 + 0.3) }); P.forEach((p, i) => { g.arrow(C, p, { c: 'blue', w: 3.5, upto: k === 0 ? during(at(0), i / 4, i / 4 + 0.5) : i < 3 ? 1 : k === 1 ? during(at(1), 0, 0.3) : 1 }); g.tex(`\\vec e_{${i + 1}}`, add(C, ray(-90 + (360 * i) / m, 118)), { size: 15, o: k === 0 ? at(0) : 1 }); }); if (k === 1) g.tex('\\|\\vec e_i - \\vec e_j\\| = \\sqrt{1 + 1} = \\sqrt2', [200, 284], { c: 'pink', o: at(1) }); if (k === 2) { g.circle(C, 100, { c: 'soft', w: 1.5 }); for (let i = 0; i < 24; i++) { const r = 80 * 0.86 ** i, q = add(add(C, [28, 20]), ray(137 * i, r * 0.62)); g.dot(q, { c: 'yellow', r: 4, o: during(at(2), i / 28, i / 28 + 0.1) }); } g.text('in the plane, part of any such sequence settles', [200, 284], { size: 14, c: 'yellow', o: at(2) }); } if (k === 0) g.text('… and so on for ever', [200, 284], { size: 14, c: 'soft', o: at(0) }); return; }
      if (k === 3 || k === 6) { const n = k === 3 ? Math.round(1 + 11 * at(3)) : Math.round(mix(12, v.n, end)); g.panel([20, 14, 360, 90], [0, Math.PI, -1.25, 1.25], () => { g.axes({ step: 0, o: 0.5 }); g.plot((x) => Math.sin(n * x), 0, Math.PI, { c: 'blue', w: 3, n: 300 }); }); g.panel([20, 120, 360, 150], [0, Math.PI, -12.6, 12.6], () => { g.axes({ step: 0, o: 0.5 }); g.plot((x) => n * Math.cos(n * x), 0, Math.PI, { c: 'red', w: 3, n: 300 }); }); hud(g); g.tex(`\\sin ${n === 1 ? '' : n}x`, [60, 112], { size: 14, c: 'blue' }); g.tex(`\\text{its slope: up to } ${n}`, [200, 284], { size: 15, c: 'red' }); return; }
      const w = 0.6 * 0.12 ** at(4), c = k === 5 ? 0.5 + 0.35 * Math.sin(2 * Math.PI * at(5)) : 0.62, f = (x) => Math.exp(-(((x - c) / w) ** 2)) * Math.min(3, 0.45 / Math.sqrt(w)); g.panel([20, 20, 360, 230], [-0.05, 1.05, -0.2, 2.2], () => { g.axes({ step: 0, o: 0.5 }); g.plot(f, 0, 1, { c: 'blue', w: 3, n: 400 }); g.plot((x) => x * f(x), 0, 1, { c: 'yellow', w: 3, n: 400 }); if (k === 5) g.line([[0, 0], [1, 0]], { c: 'green', w: 7, o: at(5) }); }); hud(g); g.tex('f', [40, 272], { c: 'blue' }); g.tex(`x f \\approx {${n2(c)}} f`, [200, 272], { c: 'yellow', o: at(4) }); void end;
    },
  },
};
