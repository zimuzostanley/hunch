// Ideas from sections the first two passes only named: chapters 25, 30, 32, 33, 35, 36 and 38.
import { O, V, add, ap, by, during, len, mix, n1, n2, note, ray, rot, slider, through } from './lib.js';
import { words } from './kit3.js';
import { hud } from './lib.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const P = [0, 400, 300, 0], dot = (a, b) => a[0] * b[0] + a[1] * b[1];
const CLOUD = [[-3.1, -1.5], [-2.2, -1.7], [-1.4, 0.2], [-0.6, -0.9], [0.3, 0.7], [0.9, -0.2], [1.5, 1.4], [2, 0.4], [2.6, 1.6]];
// Two triangles joined by one bridge.
const NET = [[80, 70], [60, 190], [150, 130], [250, 130], [340, 70], [330, 190]], LINKS = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5]], HEAT = [4, 1, 3, 2, 6, 5];
/** The smallest value above 0 of the Laplacian of the two triangles, with its vector, by shifted power steps. */
const fiedler = (w) => { let x = [1, 1.1, 0.6, -0.6, -1, -1.1]; const L = (y) => { const z = y.map(() => 0); LINKS.forEach(([a, b], i) => { const d = (i === 3 ? w : 1) * (y[a] - y[b]); z[a] += d; z[b] -= d; }); return z; }; for (let i = 0; i < 90; i++) { const y = L(x), m = x.reduce((s, t) => s + t, 0) / 6; x = x.map((t, j) => 9 * (t - m) - y[j]); const n = Math.hypot(...x); x = x.map((t) => t / n); } const y = L(x); return [x.reduce((s, t, i) => s + t * y[i], 0), x]; };

export default {
  25.4: {
    title: 'Two flows, and why the order counts', view: V,
    beats: [
      { say: 'Let $A$ push everything along one way, for one unit of time. The flow $e^A$ slides the plane sideways.', move: 4 },
      { say: 'Let $B$ push upwards. First $A$, then $B$: the yellow point is carried by $e^Be^A$.', move: 4 },
      { say: 'Now the other order, first $B$, then $A$. The green point ends somewhere else: $e^Ae^B \\ne e^Be^A$.', move: 4 },
      { say: 'And both pushes at once? That is $e^{A+B}$, in blue. It is neither of the two. The rule $e^{a+b} = e^ae^b$ holds only when $AB = BA$.', move: 5 },
      { say: '$As$ and $At$ always commute. So $e^{A(s+t)} = e^{As}e^{At}$, and running time backwards undoes the flow: $e^{-At}$ is the inverse. No flow ever flattens anything.', move: 4 },
      { say: 'Set the strength of the two pushes. For tiny ones the order hardly matters.' },
    ],
    controls: [slider('a', 'push', 0.1, 1.2, 0.1, 0.6)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), s = k === 5 ? mix(1, v.a, end) : 1, X = (p, t) => [p[0] + s * t * p[1], p[1]], Y = (p, t) => [p[0], p[1] + s * t * p[0]], both = (p, t) => { const c = Math.cosh(s * t), h = Math.sinh(s * t); return [c * p[0] + h * p[1], h * p[0] + c * p[1]]; }, p = [1, 0.8], track = (f, q, t, c) => { if (t > 0) { g.line(Array.from({ length: 21 }, (_, i) => f(q, (t * i) / 20)), { c, w: 3.5 }); } };
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ step: 0, o: 0.4 });
      if (k === 4) { const t = at(4), q = both(p, 1 - t); track(both, p, 1, 'blue'); g.dot(p, { c: 'soft', r: 6 }); g.dot(q, { c: 'yellow', r: 8 }); note(g, 'e^{-(A+B)}\\,e^{A+B} = I', 14, 24, 180, { c: 'yellow', o: during(t, 0.6, 1) }); return; }
      track(X, p, k === 0 ? at(0) : 1, 'yellow'); const a = X(p, 1); if (k > 0) { track(Y, a, k === 1 ? at(1) : 1, 'yellow'); g.dot(Y(a, k === 1 ? at(1) : 1), { c: 'yellow', r: 8 }); } else g.dot(X(p, at(0)), { c: 'yellow', r: 8 });
      if (k > 1) { const t = k === 2 ? at(2) : 1; track(Y, p, Math.min(1, 2 * t), 'green'); const b = Y(p, 1); track(X, b, Math.max(0, 2 * t - 1), 'green'); g.dot(t < 0.5 ? Y(p, 2 * t) : X(b, 2 * t - 1), { c: 'green', r: 8 }); }
      if (k > 2) { const t = k === 3 ? at(3) : 1; track(both, p, t, 'blue'); g.dot(both(p, t), { c: 'blue', r: 8 }); }
      g.dot(p, { c: 'ink', r: 6 }); note(g, 'A = \\begin{bmatrix}0 & 1\\\\ 0 & 0\\end{bmatrix}', 14, 32, 110, { size: 13 }); note(g, 'B = \\begin{bmatrix}0 & 0\\\\ 1 & 0\\end{bmatrix}', 14, 80, 110, { size: 13, o: at(1) }); note(g, 'e^Be^A', 14, 222, 70, { c: 'yellow', o: at(1), size: 15 }); note(g, 'e^Ae^B', 14, 248, 70, { c: 'green', o: at(2), size: 15 }); note(g, 'e^{A+B}', 14, 274, 70, { c: 'blue', o: at(3), size: 15 });
    },
  },
  29.5: {
    title: 'The thin SVD: throw away what meets a zero', view: P, stretch: true,
    beats: [
      { say: 'Take a $6 \\times 4$ matrix of rank 2. In the full SVD $U$ is $6 \\times 6$, $\\Sigma$ is $6 \\times 4$ and $V^{\\mathsf T}$ is $4 \\times 4$. That is more numbers than $A$ has.', move: 4 },
      { say: 'But only two singular values are not 0. The grey columns of $U$ and the grey rows of $V^{\\mathsf T}$ are multiplied by zeros. They add nothing.', move: 4 },
      { say: 'Cut them off: $A = U_r\\Sigma_rV_r^{\\mathsf T}$, with shapes $6 \\times 2$, $2 \\times 2$ and $2 \\times 4$. This is still exactly $A$: the thin, or economy, SVD.', move: 5 },
      { say: 'What was thrown away? The bases of the left nullspace and of the nullspace. Keep the full version only if you need those.', move: 3 },
      { say: 'And care: $U_r^{\\mathsf T}U_r = I$ still holds, but $U_rU_r^{\\mathsf T}$ is now only the projection onto the column space.', move: 3 },
      { say: 'Set the rank, and compare the count of numbers.' },
    ],
    controls: [slider('r', 'rank', 1, 4, 1, 3)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), r = k === 5 ? v.r : 2, cut = k < 2 ? 0 : k === 2 ? at(2) : 1, grey = k === 0 ? 0 : k === 1 ? at(1) : 1, u = 15, top = 70; hud(g);
      const block = (x, m, n, keep, c, diag) => { for (let i = 0; i < m; i++) for (let j = 0; j < n; j++) { const on = keep(i, j), o = on ? 1 : 1 - cut; if (o <= 0) continue; const zero = diag && i !== j; g.rect(x + j * u + 1, top + i * u + 1, u - 2, u - 2, { c: on || !grey ? c : 'soft', w: 0, fill: zero || (diag && i >= r) ? 0.12 : on ? 0.8 : 0.8 - 0.5 * grey, o }); } };
      const wU = mix(6, r, cut) * u, wS = mix(4, r, cut) * u, xA = 16, xU = 112, xS = xU + wU + 18, xV = xS + wS + 18, o0 = k === 0 ? during(at(0), 0.2, 0.8) : 1; block(xA, 6, 4, () => true, 'yellow'); g.tex('A', [xA + 30, 52], { c: 'yellow' }); g.tex('=', [94, top + 45]); if (o0 > 0.02) { block(xU, 6, 6, (i, j) => j < r, 'blue'); block(xS, 6, 4, (i, j) => i < r && j < r, 'green', true); block(xV, 4, 4, (i) => i < r, 'pink'); const s = cut > 0.5 ? '_r' : ''; g.tex(`U${s}`, [xU + wU / 2, 52], { c: 'blue', o: o0 }); g.tex(`\\Sigma${s}`, [xS + wS / 2, 52], { c: 'green', o: o0 }); g.tex(`V${s}^{\\mathsf T}`, [xV + 30, 52], { c: 'pink', o: o0 }); }
      if (k === 3) { g.text('gone from U: basis of the left nullspace', [200, 200], { size: 14, c: 'blue', o: at(3) }); g.text('gone from V: basis of the nullspace', [200, 226], { size: 14, c: 'pink', o: at(3) }); } if (k === 4) { g.tex('U_r^{\\mathsf T}U_r = I', [200, 200], { c: 'green', o: at(4) }); g.tex('U_rU_r^{\\mathsf T} \\ne I', [200, 234], { c: 'red', o: at(4) }); } if (k === 5) { g.text('full: 36 + 24 + 16 = 76 numbers', [200, 200], { size: 14, c: 'soft', o: end }); g.tex(`\\text{thin: } 6 \\cdot ${r} + ${r} + ${r} \\cdot 4 = ${11 * r}`, [200, 230], { c: 'yellow', o: end }); }
    },
  },
  30.5: {
    title: 'Most spread is least error', view: V,
    beats: [
      { say: 'Centred data. Two people look for the best line. One wants the shadows spread out as far as possible. The other wants the points close to the line.', move: 4 },
      { say: 'Take one point. It, its shadow and the centre form a triangle with a right angle at the shadow.', move: 4 },
      { say: 'Pythagoras: the squared distance to the centre is the squared shadow plus the squared error. Turn the line, and the first number doesn’t change.', move: 6 },
      { say: 'So what one part gains, the other loses. Add up over all points: total spread = spread of the shadows + squared error.', move: 6 },
      { say: 'Most spread and least error are therefore the same line: the first principal component.', move: 3 },
      { say: 'Turn the line yourself. The bar always has the same length.' },
    ],
    controls: [slider('t', 'angle', 0, 180, 1, 100)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), best = 30, t = k === 0 ? 75 : k === 1 ? 75 : k === 2 ? 75 + 50 * Math.sin(Math.PI * 2 * at(2)) : k === 3 ? 75 + 90 * at(3) : k === 4 ? mix(165, 180 + best, at(4)) : mix(best, v.t, end), u = ray(t, 1), H = CLOUD[8], tot = CLOUD.reduce((s, p) => s + dot(p, p), 0), one = k === 1 || k === 2, sp = one ? dot(H, u) ** 2 : CLOUD.reduce((s, p) => s + dot(p, u) ** 2, 0), T = one ? dot(H, H) : tot;
      g.axes({ step: 0, o: 0.35 }); through(g, O, u, { c: 'green', w: 2.5 }); const o1 = k === 0 ? during(at(0), 0.3, 1) : 1; CLOUD.forEach((p, i) => { const f = by(dot(p, u), u), on = !one || i === 8; g.line([p, f], { c: 'red', w: on ? 2.5 : 1, o: (on ? 0.9 : 0.15) * o1 }); g.dot(f, { c: 'green', r: 4, o: (on ? 1 : 0.2) * o1 }); g.dot(p, { c: 'yellow', r: 6, o: on ? 1 : 0.35 }); });
      if (one) { const f = by(dot(H, u), u); g.line([O, H], { c: 'yellow', w: 3, upto: k === 1 ? at(1) : 1 }); g.line([O, f], { c: 'green', w: 5, upto: k === 1 ? at(1) : 1 }); }
      if (k > 1) { hud(g); const W = 300, x = 50, o = k === 2 ? during(at(2), 0, 0.2) : 1; g.rect(x - 8, 238, W + 16, 48, { c: 'back', w: 0, fill: 0.86, o }); g.rect(x, 262, (W * sp) / T, 16, { c: 'green', w: 0, fill: 0.8, o }); g.rect(x + (W * sp) / T, 262, W * (1 - sp / T), 16, { c: 'red', w: 0, fill: 0.8, o }); g.text('shadows', [x, 250], { c: 'green', size: 13, align: 'left', o }); g.text('error', [x + W, 250], { c: 'red', size: 13, align: 'right', o }); }
    },
  },
  32.4: {
    title: 'When a wave is the wrong tool', view: P, stretch: true,
    beats: [
      { say: 'A steady note. In the Fourier basis nearly every entry is 0. Two say it all: the note $k$, and its mirror twin $N - k$.', move: 4 },
      { say: 'Now a click: silence, and one single sample. Its Fourier entries all have the same size.', move: 4 },
      { say: 'Why? $X_k = \\sum_n x_n\\omega^{nk}$ has just one term, $\\omega^{pk}$ for a click at place $p$. That is a number of size 1, for every $k$.', move: 3 },
      { say: 'Move the click. The sizes don’t change at all. When it happened is hidden in the angles of the entries.', move: 6 },
      { say: 'So the basis has to fit the signal. Short pieces, each with its own transform, or short bursts called wavelets, show both the note and the time.', move: 4 },
      { say: 'Place the click, and add a note of your own.' },
    ],
    controls: [slider('p', 'click at', 0, 31, 1, 20), slider('f', 'note', 1, 15, 1, 5)],
    draw(g, at, v) {
      const N = 32, k = last(at, 6), end = at(5), pos = k < 3 ? 8 : k === 3 ? Math.round(8 + 18 * at(3)) : k === 4 ? 26 : Math.round(mix(26, v.p, end)), f = k === 5 ? v.f : 5, a = k === 0 ? 1 : k === 1 ? 1 - at(1) : k === 4 ? at(4) : k === 5 ? 1 : 0, b = k === 0 ? 0 : k === 1 ? at(1) : 1, x = Array.from({ length: N }, (_, n) => 0.45 * a * Math.cos((2 * Math.PI * f * n) / N) + (n === pos ? b : 0)), X = x.map((_, q) => { let r = 0, i = 0; x.forEach((y, n) => { r += y * Math.cos((2 * Math.PI * n * q) / N); i += y * Math.sin((2 * Math.PI * n * q) / N); }); return Math.hypot(r, i); });
      hud(g); g.text('the signal', [20, 14], { align: 'left', size: 13, c: 'soft' }); g.line([[20, 92], [380, 92]], { c: 'soft', w: 1 }); const grow = k === 0 ? at(0) : 1; x.forEach((y, n) => { const px = 26 + n * 11.2; g.line([[px, 92], [px, 92 - 46 * y * grow]], { c: n === pos && b > 0.5 ? 'red' : 'blue', w: 4 }); });
      g.text('size of each Fourier entry', [20, 158], { align: 'left', size: 13, c: 'soft' }); g.line([[20, 268], [380, 268]], { c: 'soft', w: 1 }); X.forEach((y, n) => { const h = Math.min(96, y * 12) * grow; g.rect(22 + n * 11.2, 268 - h, 8, h, { c: 'yellow', w: 0, fill: 0.85 }); });
      if (k === 2) g.tex('|\\omega^{pk}| = 1', [310, 190], { c: 'red', o: at(2) });
      if (k === 4) for (let i = 1; i < 4; i++) g.line([[20.5 + i * 89.6, 34], [20.5 + i * 89.6, 126]], { c: 'green', w: 1.5, dash: true, o: at(4) });
    },
  },
  33.6: {
    title: 'The right answer to a question nearby', view: P, stretch: true,
    beats: [
      { say: 'A computer solves $A\\vec x = \\vec b$ and returns something a little off. There are two ways to say how much.', move: 3 },
      { say: 'The forward error compares answers: how far is the computed $\\hat x$ from the true $\\vec x$?', move: 3 },
      { say: 'The backward error compares questions. $\\hat x$ is the exact answer to some changed problem. How small a change is enough?', move: 4 },
      { say: 'A method is backward stable if that change is always as small as rounding. Elimination with row exchanges is, in practice. No method can be asked for more.', move: 3 },
      { say: 'The condition number connects the two: forward error $\\le \\kappa\\;\\times$ backward error. A large error can be the fault of the problem, not of the method.', move: 4 },
      { say: 'Turns and flips have $\\kappa = 1$: they pass errors on without magnifying them. That is why QR, built from such steps, is safe, while forming $A^{\\mathsf T}A$ squares $\\kappa$.', move: 5 },
      { say: 'Choose the condition number of the problem. The change in the question stays as small as rounding.' },
    ],
    controls: [slider('k', 'digits lost', 0, 6, 1, 4)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), blob = (x, y, r, c, o) => g.circle([x, y], r, { c, w: 1.5, fill: 0.14, o }), kap = k < 5 ? 5 : k === 5 ? mix(5, 1, at(5)) : mix(1, 1 + 1.35 * v.k, end), q = [90, 150], a = [285, 150], d = by(9, ray(200)), e = by(9 * kap, ray(-60));
      hud(g); g.text('questions', [90, 26], { size: 14, c: 'soft' }); g.text('answers', [285, 26], { size: 14, c: 'soft' }); g.line([[178, 44], [178, 262]], { c: 'faint', w: 1.5 }); g.dot(q, { c: 'blue', r: 6 }); g.dot(a, { c: 'blue', r: 6 }); g.line([add(q, [12, 0]), add(a, [-12 - (k > 3 ? 9 * kap : 0), 0])], { c: 'blue', w: 2, upto: k === 0 ? at(0) : 1, o: k > 3 ? 0.35 : 0.8 }); g.tex('A,\\ \\vec b', [70, 110], { size: 15, c: 'blue' }); g.tex('\\vec x', [262, 126], { size: 15, c: 'blue', o: k < 4 ? 1 : 0 });
      const o1 = at(1); g.line([a, add(a, e)], { c: 'red', w: 3, upto: o1 }); g.dot(add(a, e), { c: 'yellow', r: 6, o: o1 }); if (k > 0 && k < 5) { const w = add(a, e); g.tex('\\hat x', [w[0] + 16, w[1] - 14], { size: 15, c: 'yellow', o: o1 }); g.text('forward error', [285, 236], { size: 13, c: 'red', o: o1 }); }
      const o2 = at(2); g.line([q, add(q, d)], { c: 'green', w: 3, upto: o2 }); g.dot(add(q, d), { c: 'yellow', r: 4, o: o2 }); if (k > 1) g.text('backward error', [90, 236], { size: 13, c: 'green', o: o2 }); if (k > 2) blob(q[0], q[1], 16, 'green', at(3)); if (k > 3) blob(a[0], a[1], 9 * kap + 7, 'red', at(4)); if (k === 5) g.tex('\\kappa = 1', [285, 236], { c: 'red', o: during(at(5), 0.7, 1) }); if (k === 6) g.tex(`\\kappa = {${v.k ? `10^{${v.k}}` : '1'}}`, [285, 262], { c: 'red', o: end });
      if (k === 3) g.text('as small as rounding', [90, 262], { size: 13, c: 'green', o: at(3) });
    },
  },
  33.7: {
    title: 'The power method: multiply until it settles', view: V,
    beats: [
      { say: 'Which direction wins when a matrix is applied again and again? Take almost any arrow, and multiply it by the matrix.', move: 3 },
      { say: 'Again, and again. After each step scale it back to length 1, or the numbers would run off the end of the computer. The arrow turns towards one line.', move: 7 },
      { say: 'Why? Split the start along the eigenvectors: $\\vec x = c_1\\vec v_1 + c_2\\vec v_2$. Each step multiplies the parts by $\\lambda_1$ and by $\\lambda_2$.', move: 4 },
      { say: 'Compared with the green part, the pink part shrinks by $\\lambda_2 \\div \\lambda_1$ every time. After many steps only the largest eigenvalue is left.', move: 6 },
      { say: 'The eigenvalue comes out too: for a unit vector $\\vec v$ it is $\\vec v \\cdot A\\vec v$. Only products with $A$ are needed, so it works for billions of web pages.', move: 3 },
      { say: 'Bring the two eigenvalues close together, and it takes for ever.' },
    ],
    controls: [slider('q', 'ratio of eigenvalues', 0, 0.95, 0.05, 0.9, n2), slider('n', 'steps', 0, 20, 1, 5)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), v1 = ray(25, 1), v2 = ray(115, 1), ratio = k === 5 ? v.q : 0.6, n = k === 0 ? at(0) : k === 1 ? 1 + 7 * at(1) : k === 2 ? 0 : k === 3 ? 8 * at(3) : k === 4 ? 8 : mix(8, v.n, end), at0 = [0.35, 1], pos = (m) => { const w = add(by(at0[0], v1), by(at0[1] * ratio ** m, v2)); return by(2.7 / len(w), w); };
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ step: 0, o: 0.4 }); g.circle(O, 2.7, { c: 'soft', w: 1 }); if (k > 1) { through(g, O, v2, { c: 'pink', w: 1.5, o: 0.6 }); } through(g, O, v1, { c: 'green', w: 2, o: k === 0 ? 0 : k === 1 ? during(at(1), 0.6, 1) : 0.7 });
      if (k !== 2) for (let i = 0; i < n; i++) g.arrow(O, pos(i), { c: 'soft', w: 2, o: 0.35 }); const w = pos(n), a = by(dot(w, v1), v1); if (k === 2 || k === 3) { const s = k === 2 ? at(2) : 1; g.arrow(O, by(s, a), { c: 'green', w: 5 }); g.arrow(a, add(a, by(s, add(w, by(-1, a)))), { c: 'pink', w: 5 }); } g.arrow(O, w, { c: 'yellow', w: 4.5 });
      note(g, `\\text{steps: } {${Math.round(n)}}`, 14, 24, 100, { size: 15, o: k === 2 ? 0 : 1 }); if (k > 2) note(g, `\\frac{\\lambda_2}{\\lambda_1} = {${n2(ratio)}}`, 14, 268, 120, { size: 15, c: 'pink' }); if (k === 4) { const ll = (dot(w, v1) ** 2 * 3 + dot(w, v2) ** 2 * 1.8) / 2.7 ** 2; note(g, `\\vec v \\cdot A\\vec v = {${n2(ll)}}`, 270, 268, 126, { size: 15, c: 'yellow', o: at(4) }); }
    },
  },
  33.8: {
    title: 'What size costs, and what zeros save', view: P, stretch: true,
    beats: [
      { say: 'Elimination takes about $\\frac13n^3$ steps. Twice as many unknowns means eight times the work, and four times as many means 64 times.', move: 4 },
      { say: 'So a computer 1000 times as fast solves systems only 10 times as large in the same time. Memory grows too: $n = 100{,}000$ needs $n^2$ numbers, 80 GB.', move: 3 },
      { say: 'What saves us is that large tables are mostly zeros. Each unknown meets only a few others, and only those entries are stored.', move: 3 },
      { say: 'But elimination can spoil it. Here unknown 1 meets all the others. The first step subtracts its row from every row, and all the zeros fill up.', move: 5 },
      { say: 'Now the same system with that unknown put last. Each step changes only the corner. Nothing fills up.', move: 5 },
      { say: 'So one reorders first. Or one uses a method that only multiplies by $A$, such as conjugate gradients. Then no zero is ever lost.' , move: 3 },
      { say: 'Choose the place of the busy unknown, and count the zeros that are lost.' },
    ],
    controls: [slider('p', 'place', 1, 8, 1, 4)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); hud(g);
      if (k < 2) { [1, 8, 64].forEach((h, i) => { const x = 60 + i * 80, H = 3 * h * (k === 0 ? during(at(0), i / 4, i / 4 + 0.4) : 1); g.rect(x, 250 - H, 46, H, { c: 'blue', w: 0, fill: 0.8 }); g.tex(['n', '2n', '4n'][i], [x + 23, 270], { size: 15 }); g.text(String(h), [x + 23, 250 - H - 14], { size: 14, c: 'yellow', o: k ? 1 : at(0) }); }); g.text('steps', [40, 30], { size: 13, c: 'soft', align: 'left' }); if (k) { g.text('1000 times faster', [336, 90], { size: 13, c: 'green', o: at(1) }); g.tex('\\sqrt[3]{1000} = 10', [336, 120], { size: 15, c: 'green', o: at(1) }); g.text('memory', [336, 176], { size: 13, c: 'red', o: at(1) }); g.tex('8 n^2 \\text{ bytes}', [336, 204], { size: 15, c: 'red', o: at(1) }); } return; }
      const n = 8, p = k < 4 ? 0 : k < 6 ? 7 : v.p - 1, s = k === 2 ? 0 : k === 3 ? at(3) : k === 4 ? at(4) : k === 5 ? 1 : end, step = s * n, u = 28, x0 = 40, y0 = 36; let lost = 0;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const base = i === j || i === p || j === p, fill = !base && i > p && j > p && step > p + 0.5; if (fill) lost++; g.rect(x0 + j * u + 1.5, y0 + i * u + 1.5, u - 3, u - 3, { c: fill ? 'red' : base ? 'blue' : 'soft', w: 0, fill: fill ? 0.8 : base ? 0.8 : 0.12, o: k === 2 ? during(at(2), (i + j) / 20, (i + j) / 20 + 0.3) : 1 }); }
      g.text('not zero', [286, 70], { size: 14, c: 'blue', align: 'left' }); if (k !== 2 && k !== 5) g.text('was zero', [286, 98], { size: 14, c: 'red', align: 'left' }); if (k > 2) g.text(`zeros lost: ${lost}`, [286, 140], { size: 15, c: 'yellow', align: 'left' }); if (k === 3 || k === 4) g.text(`step ${Math.min(7, Math.floor(step))} of 7`, [286, 170], { size: 14, c: 'soft', align: 'left' }); if (k === 5) g.tex('A\\vec p', [310, 200], { c: 'green', o: at(5) });
    },
  },
  35.4: {
    title: 'Above or below your neighbours', view: P, stretch: true,
    beats: [
      { say: 'Put a temperature on every point of a network. One row of $L\\vec x$ adds up the differences to the neighbours.', move: 4 },
      { say: 'So it says how far a point is above its neighbours, all together. On a line of points that is minus the second derivative, and hence the name Laplacian.', move: 3 },
      { say: 'Let heat flow: $\\frac{d\\vec x}{dt} = -L\\vec x$. Hot points cool, cold ones warm up, until all are equal.', move: 7 },
      { say: 'Links can have weights. A strong link pulls harder: the energy becomes the sum of $w\\,(x_i - x_j)^2$. All the rules stay.', move: 4 },
      { say: 'How fast do the two halves agree? The bridge decides. The second smallest eigenvalue $\\lambda_2$, the Fiedler value, is small when there is a bottleneck.', move: 5 },
      { say: 'And its eigenvector finds the cut: positive on one side, negative on the other.', move: 4 },
      { say: 'Make the bridge stronger or weaker, and watch $\\lambda_2$.' },
    ],
    controls: [slider('w', 'strength of the bridge', 0, 3, 0.1, 0.3, n1)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), w = k < 3 ? 1 : k === 3 ? 1 + 1.5 * at(3) : k === 4 ? mix(2.5, 0.4, at(4)) : k === 5 ? 0.4 : mix(0.4, v.w, end), [l2, f] = k > 3 ? fiedler(w) : [0, HEAT]; let x = HEAT; if (k === 2) { x = [...HEAT]; const n = Math.round(150 * at(2)); for (let s = 0; s < n; s++) { const d = x.map(() => 0); LINKS.forEach(([a, b]) => { d[a] += x[b] - x[a]; d[b] += x[a] - x[b]; }); x = x.map((t, i) => t + 0.04 * d[i]); } } if (k === 3 || k === 4) x = x.map(() => 3.5);
      const sg = Math.sign(f[0]) || 1, split = k > 4; hud(g); LINKS.forEach(([a, b], i) => { const hot = k < 2 && (a === 2 || b === 2); g.line([NET[a], NET[b]], { c: i === 3 && k > 2 ? 'yellow' : hot ? 'yellow' : 'soft', w: i === 3 && k > 2 ? 1 + 2.6 * w : hot ? 1.5 + 2 * at(0) : 2, o: i === 3 && w < 0.05 ? 0 : 1 }); });
      NET.forEach((p, i) => { const t = (x[i] - 1) / 5, c = split ? (sg * f[i] > 0 ? 'blue' : 'red') : t > 0.5 ? 'red' : 'blue', so = split ? (k === 5 ? at(5) : 1) : 1; g.circle(p, 19, { c: 'back', w: 0, fill: 1 }); g.circle(p, 19, { c: (split && so < 0.05) || k === 3 || k === 4 ? 'soft' : c, w: 2, fill: split ? 0.1 + 0.45 * so * Math.min(1, Math.abs(f[i]) * 1.6) : 0.1 + 0.7 * Math.abs(t - 0.5) }); if (split) g.text((sg * f[i]).toFixed(1).replace('-', '−'), p, { size: 13, o: so }); else if (k < 3) g.text(n1(x[i]), p, { size: 14 }); });
      if (k < 2) { g.tex('(3 - 4) + (3 - 1) + (3 - 2) = 2', [200, 250], { c: 'yellow', o: at(0) }); g.tex('3 \\cdot 3 - (4 + 1 + 2) = 2', [200, 278], { size: 14, c: 'soft', o: at(1) }); } if (k === 3) g.tex(`w = {${n1(w)}}`, [200, 100], { c: 'yellow', o: at(3) }); if (k > 3) g.tex(`\\lambda_2 = {${n2(Math.max(0, l2))}}`, [200, 262], { c: 'green', o: k === 4 ? during(at(4), 0, 0.3) : 1 });
    },
  },
  36.5: {
    title: 'Four conditions with three names', view: [-1, 5, -0.5, 4],
    beats: [
      { say: 'The lowest point of the bowl $(x - 3)^2 + (y - 2)^2$ is $(3, 2)$. But only the side $x + y \\le 3$ is allowed, and $3 + 2 = 5$ is too much.', move: 4 },
      { say: 'So the marble rolls to the fence and along it, down to the smallest ring that still touches the allowed side.', move: 6 },
      { say: 'There the slopes balance: $\\nabla f + \\mu\\nabla g = \\vec 0$, where $g = x + y - 3$. The fence pushes straight back with strength $\\mu$.', move: 4 },
      { say: 'Solve: $2(x - 3) + \\mu = 0$, $2(y - 2) + \\mu = 0$ and $x + y = 3$ give $\\mu = 2$ and the point $(2, 1)$.', move: 3 },
      { say: 'The conditions: the slopes balance, the point is allowed, $\\mu \\ge 0$ because a fence can’t pull, and $\\mu g = 0$, because a fence you don’t touch can’t push.' },
      { say: 'They are named after Karush, Kuhn and Tucker: KKT. For a convex problem a point that meets all four is the minimum.' },
      { say: 'Move the fence. Once the bowl’s own lowest point is allowed, the push is 0.' },
    ],
    controls: [slider('c', '$x + y \\le$', 1, 6, 0.1, 5.6, n1)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), c = k === 6 ? mix(3, v.c, end) : 3, m = Math.max(0, 5 - c), z = [3 - m / 2, 2 - m / 2], T = k === 0 ? 0 : k === 1 ? at(1) : 1, s = k === 0 ? 0 : 1, start = [-0.4, 3.4], pos = k === 6 ? z : add(start, by(T, add(z, by(-1, start))));
      g.poly([[-1, -0.6], [c + 0.6, -0.6], [c - 4, 4], [-1, Math.max(4, c + 1)]], { c: 'green', w: 0, fill: 0.1, o: k === 0 ? at(0) : 1 }); g.axes({ step: 0, o: 0.4 }); for (const r of [0.7, 1.41421356, 2.1, 2.8]) g.circle([3, 2], r, { c: 'blue', w: 1.2, o: 0.5 }); if (m > 0 && s) g.circle([3, 2], len(add(z, [-3, -2])), { c: 'yellow', w: 2.5, o: k === 1 ? during(at(1), 0.7, 1) : 1 }); g.line([[c + 0.6, -0.6], [c - 4, 4]], { c: 'green', w: 4 }); g.dot([3, 2], { c: 'blue', r: 5 }); g.dot(pos, { c: 'yellow', r: 8 });
      if (k > 1 && m > 0.05) { const q = k === 2 ? at(2) : 1, a = by(0.45 * m * 0.5, [1, 1]); g.arrow(z, add(z, by(q, a)), { c: 'red', w: 4 }); g.arrow(z, add(z, by(-q, a)), { c: 'green', w: 4 }); }
      note(g, 'x + y \\le 3', 14, 240, 74, { size: 14, c: 'green', o: k < 6 ? at(0) : 0 }); if (k === 2) { note(g, '\\text{bowl pulls}', 306, 180, 84, { size: 13, c: 'red', o: at(2) }); note(g, '\\text{fence pushes}', 40, 206, 100, { size: 13, c: 'green', o: at(2) }); }
      if (k > 2) note(g, `\\mu = {${n1(m)}}`, 316, 24, 74, { c: 'green', o: k === 3 ? at(3) : 1 }); if (k === 4 || k === 5) ['\\nabla f + \\mu\\nabla g = \\vec 0', 'g \\le 0', '\\mu \\ge 0', '\\mu g = 0'].forEach((t, i) => note(g, t, 14, 24 + 27 * i, 122, { size: 14, c: 'yellow', o: k === 4 ? during(at(4), i / 5, i / 5 + 0.2) : 1 })); if (k === 5) note(g, '\\text{KKT}', 14, 136, 60, { c: 'red', o: at(5) });
    },
  },
  38.5: {
    title: 'Which numbers do the work', view: P, stretch: true,
    beats: [
      { say: 'Whole numbers, fractions, reals, complex numbers: each kind sits inside the next, and each step repairs something.', move: 5 },
      { say: 'With whole numbers you can’t divide, so elimination gets stuck. Fractions $\\mathbb{Q}$ repair that: they are a field.', move: 3 },
      { say: 'Fractions have gaps. $\\sqrt2$ is missing, and so is the length of $(1, 1)$. The reals $\\mathbb{R}$ fill every gap, so limits arrive somewhere.', move: 4 },
      { say: 'In $\\mathbb{R}$ the equation $x^2 + 1 = 0$ still has no solution. In $\\mathbb{C}$ every polynomial of degree $n$ has $n$ roots, so every $n \\times n$ matrix has eigenvalues.', move: 4 },
      { say: 'Clocks with a prime number of hours are fields too. Elimination, rank and dimension work there unchanged.', move: 4 },
      { say: 'But lengths and angles don’t. With 2 hours $(1, 1)\\cdot(1, 1) = 1 + 1 = 0$: that arrow is perpendicular to itself. There is no larger or smaller either.', move: 3 },
      { say: 'Choose the number of hours. The squares of the numbers can add up to 0 without being 0.' },
    ],
    controls: [slider('p', 'hours', 2, 13, 1, 5)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); hud(g);
      if (k < 4) { const R = [['ℕ, ℤ', 34, 'soft', 'Z', 0], ['ℚ', 66, 'blue', 'Q', 1], ['ℝ', 98, 'green', 'R', 2], ['ℂ', 130, 'pink', 'C', 3]]; for (let i = 3; i >= 0; i--) { const [, r, c, n, b] = R[i], o = k === 0 ? during(at(0), i / 4, i / 4 + 0.25) : 1, hit = k === b && k > 0; g.circle([145, 280 - r - 6], r, { c, w: hit ? 2 + 3 * at(k) : 2, fill: hit ? 0.1 + 0.2 * at(k) : 0.07, o }); g.tex(`\\mathbb{${n}}`, [145, i ? 280 - 2 * r + 8 : 240], { size: 16, c, o }); }
        const S = [['', ''], ['1 \\div 3', '\\text{missing in } \\mathbb{Z}'], ['\\sqrt2', '\\text{missing in } \\mathbb{Q}'], ['x^2 = -1', '\\text{no root in } \\mathbb{R}']][k]; if (k) { g.tex(S[0], [335, 110], { c: 'yellow', o: at(k), size: 20 }); g.tex(S[1], [335, 144], { size: 14, c: 'soft', o: at(k) }); } return; }
      const p = k === 4 ? 7 : k === 5 ? 2 : v.p, C = [130, 150], q = k === 6 ? end : 1; g.circle(C, 90, { c: 'soft', w: 1.5 }); for (let i = 0; i < p; i++) { const w = add(C, by(90, ray(-90 + (360 * i) / p))), t = add(C, by(110, ray(-90 + (360 * i) / p))); g.dot(w, { c: 'blue', r: 6 }); g.text(String(i), t, { size: 14 }); }
      if (k === 4) { const j = Math.min(6, Math.floor(at(4) * 7)); g.line([C, add(C, by(80, ray(-90 + (360 * ((3 * j) % 7)) / 7)))], { c: 'yellow', w: 3 }); g.tex(`3 \\cdot ${j} = ${(3 * j) % 7}`, [320, 130], { c: 'yellow' }); g.tex('3 \\cdot 5 = 1', [320, 170], { c: 'green', o: during(at(4), 0.85, 1) }); return; }
      if (k === 5) { g.tex('1 + 1 = 0', [320, 130], { c: 'yellow', o: at(5) }); g.tex('(1, 1) \\perp (1, 1)', [320, 170], { c: 'red', o: at(5) }); return; }
      let hit = null; for (let n = 2; n <= 4 && !hit; n++) { const w = Array(n).fill(1); for (;;) { if (w.reduce((s, t) => s + t * t, 0) % p === 0) { hit = [...w]; break; } let i = n - 1; while (i >= 0 && w[i] === p - 1) w[i--] = 1; if (i < 0) break; w[i]++; } } g.tex(`${hit.map((x) => `${x}^2`).join(' + ')} = ${hit.reduce((s, t) => s + t * t, 0)}`, [318, 130], { c: 'yellow', o: q }); g.tex(`= 0 \\text{ with ${p} hours}`, [318, 164], { c: 'red', o: q, size: 15 });
    },
  },
};
void [ap, rot, words];
