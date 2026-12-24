// Fourth pass, part two: ideas from the boxes and applications of chapters 25 to 37 that had no lesson of their own.
import { O, RAD, V, add, ap, by, dot, during, hud, len, mix, mm, n1, n2, note, ray, rot, seeded, slider, sub } from './lib.js';
import { flip, mulM, sheet, words } from './kit3.js';
import { cloud } from './l.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const P = [0, 400, 300, 0], list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (v) => v.reduce((a, b) => a + b, 0), dotn = (a, b) => sum(a.map((x, i) => x * b[i]));
const FLAG = [[0.4, 0.3], [0.4, 2.3], [1.7, 2.3], [1.7, 1.9], [0.8, 1.9], [0.8, 1.5], [1.4, 1.5], [1.4, 1.1], [0.8, 1.1], [0.8, 0.3]].map((p) => p.map((x) => 0.7 * x));
/** Eigenvalues (rising) and eigenvectors of a symmetric matrix, by Jacobi's turns. */
export const eig = (A) => { const n = A.length; let M = A.map((r) => [...r]), Q = list(n, (i) => list(n, (j) => Number(i === j))); for (let s = 0; s < 30; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(M[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * M[p][q], M[p][p] - M[q][q]), c = Math.cos(t), d = Math.sin(t); for (const X of [M, Q]) for (const r of X) [r[p], r[q]] = [c * r[p] + d * r[q], c * r[q] - d * r[p]]; [M[p], M[q]] = [M[p].map((x, i) => c * x + d * M[q][i]), M[q].map((x, i) => c * x - d * M[p][i])]; } return list(n).sort((a, b) => M[a][a] - M[b][b]).map((i) => ({ l: M[i][i], v: Q.map((r) => r[i]) })); };
/** Gram-Schmidt on rows. */
const gs = (W) => { const out = []; for (const w of W) { let v = [...w]; for (let k = 0; k < 2; k++) for (const u of out) { const d = dotn(u, v); v = v.map((x, i) => x - d * u[i]); } const l = Math.sqrt(dotn(v, v)); if (l > 1e-6) out.push(v.map((x) => x / l)); } return out; };
const mixM = (A, B, t) => A.map((r, i) => r.map((x, j) => mix(x, B[i][j], t)));
/** The pushed swing: x'' + c x' + x = push cos(wt), from rest. */
const swing = (w, c, push = 1, x0 = 0, T = 42, h = 0.05) => { let x = x0, v = 0, t = 0; const out = [x]; const a = (p, q, s) => push * Math.cos(w * s) - c * q - p; while (t < T) { const xm = x + (h / 2) * v, vm = v + (h / 2) * a(x, v, t); x += h * vm; v += h * a(xm, vm, t + h / 2); t += h; out.push(x); } return out; };
/** Schur's steps on a fixed matrix with eigenvalues 4, 3, 2, 1. */
const SCHUR = (() => { const T = [[4, 1.5, -1, 2], [0, 3, 1, -1.5], [0, 0, 2, 1], [0, 0, 0, 1]], q = gs([[1, 1, 1, 0], [1, -1, 0.5, 1], [0, 1, -1, 1], [1, 0, 0, -1]]), A = mulM(mulM(flip(q), T), q); return list(5, (k) => { const H = gs([...q.slice(0, k), ...(k > 2 ? q.slice(k) : list(4, (i) => list(4, (j) => Number(i === j))))]).slice(0, 4); return mulM(mulM(H, A), flip(H)); }); })();
/** The QR algorithm on a fixed symmetric matrix. */
const steps = (A, n) => { const out = [A]; for (let i = 0; i < n; i++) { const q = gs(flip(A)), R = mulM(q, A); A = mulM(R, flip(q)); out.push(A); } return out; }, QRS = steps([[4, 1, 1], [1, 3, 1], [1, 1, 9]], 14);
/** The same on a matrix with the eigenvalues 6 and 1 ± 2i. */
const QRC = steps([[8, -7, -2], [2, -1, -2], [5, -3, 1]], 22);
const EV = [2, 1, 0].map((i) => eig(QRS[0])[i].l);
const Pm = (A) => { const t = Math.atan2(A[2] - A[1], A[0] + A[3]), Q = rot(t / RAD); return { t: t / RAD, S: mm([Q[0], Q[2], Q[1], Q[3]], A) }; };
/** The three groups of the clustering lesson. */
const GROUPS = (() => { const r = seeded(4), E = []; for (let c = 0; c < 3; c++) for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (r() < 0.8) E.push([5 * c + i, 5 * c + j, 1]); return { E, bridges: [[4, 5], [9, 10], [14, 0]], place: list(15, (i) => { const a = (i * 7) % 15; return [135 * Math.cos((a * 24 * RAD)), 105 * Math.sin((a * 24 * RAD))]; }) }; })();
const PLUS = [[1.2, 1.6], [2.8, 0.5], [2.8, 2.2], [3.6, 0.9], [2, 3], [3.8, 2.6]], MINUS = [[-2, -0.5], [-0.4, -1.8], [-2.6, 0.6], [-2.4, -2], [-3.6, -0.6], [-1.6, -2.8]];
/** A curved row of points and a plain cloud with the very same mean and covariance. */
const BENT = (() => { const c = (z) => { const m = sum(z) / z.length; return z.map((x) => x - m); }, raw = list(29, (i) => ray(-35 + 9 * i + 0, 1)).map(([x, y]) => [2.6 * x, 2.2 * y]), X = c(raw.map((p) => p[0])), Y = c(raw.map((p) => p[1])), q = cloud(60, 21), u = c(q.map((p) => p[0])), w0 = c(q.map((p) => p[1])), b = dotn(u, w0) / dotn(u, u), w = w0.map((x, i) => x - b * u[i]), vr = (z) => dotn(z, z) / z.length; const s = Math.sqrt(vr(X) / vr(u)), t = Math.sqrt(vr(Y) / vr(w)); return { curve: X.map((x, i) => [x, Y[i]]), blob: u.map((x, i) => [s * x, t * w[i]]) }; })();
/** The widest corridor between two groups, by trying every direction. */
const corridor = (A, B) => { const f = (t) => { const u = ray(t, 1); return Math.min(...A.map((p) => dot(u, p))) - Math.max(...B.map((p) => dot(u, p))); }; let b = 0; for (let t = 0; t < 360; t += 1) if (f(t) > f(b)) b = t; for (let s = 0.5; s > 1e-4; s /= 2) for (const t of [b - s, b + s]) if (f(t) > f(b)) b = t; const u = ray(b, 1), hi = Math.min(...A.map((p) => dot(u, p))), lo = Math.max(...B.map((p) => dot(u, p))); return { u, hi, lo, m: hi - lo }; };
const RATE = { U: [[2, 0.5], [0.5, 2], [1.5, 1.5], [2, 1], [0.5, 1]], W: [[2, 0, 1, 1.5, 0.5, 2], [0, 2, 1, 0.5, 2, 1]] };
const LINKS = [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]], NODES = [[60, 70], [220, 70], [220, 230], [60, 230]];
const EPS = list(3, (i) => list(3, (j) => list(3, (k) => ((i - j) * (j - k) * (k - i)) / 2)));

export default {
  25.8: {
    title: 'Pushing a swing at its own rhythm', view: P, stretch: true,
    beats: [
      { say: 'A swing without friction, pulled aside once. It goes to and fro for ever, at its own rhythm: $x^{\\prime\\prime} = -x$.', move: 5 },
      { say: 'Now push it gently and regularly, but a bit too slowly. At first the pushes help, later they come at the wrong moment and brake. The swing grows and fades again.', move: 7 },
      { say: 'Push at exactly its own rhythm. Every push helps. The width grows for ever, in proportion to the time: $\\frac t2\\sin t$. That is resonance.', move: 7 },
      { say: 'Why a factor $t$? Put the push into the system as two more unknowns. The swing has the eigenvalues $\\pm i$, and the push brings $\\pm i$ again.', move: 3 },
      { say: 'Counted twice, but with too few eigenvectors: a Jordan block. And a Jordan block makes a $t$ in front of the exponential, as you have seen.', move: 3 },
      { say: 'Real swings have friction, so the growth ends where friction takes what the push gives. With little friction that can still break a bridge or a glass.', move: 7 },
      { say: 'Set the rhythm of the push and the friction. Where is the swing widest?' },
    ],
    controls: [slider('w', 'rhythm of the push', 0.5, 1.6, 0.01, 0.9), slider('c', 'friction', 0, 0.5, 0.01, 0.05)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); hud(g); const X = (t) => 24 + 8.6 * t, mid = 150, run = (x, sc, o) => g.line(x.filter((_, i) => i % 3 === 0).map((y, i) => [X(i * 0.15), mid - sc * y]), { w: 2.5, ...o }), T = 42; g.line([[24, mid], [386, mid]], { c: 'soft', w: 1.2 }); g.text('time', [370, 284], { size: 13, c: 'soft' });
      if (k === 0) run(swing(1, 0, 0, 1), 60, { c: 'yellow', upto: at(0) });
      if (k === 1) { run(swing(0.85, 0), 9, { c: 'yellow', upto: at(1) }); g.line(list(200, (i) => [X((T * i) / 199), 30 - 10 * Math.cos((0.85 * T * i) / 199)]), { c: 'pink', w: 2, upto: at(1) }); g.text('the push', [44, 54], { size: 13, c: 'pink' }); }
      if (k >= 2 && k < 5) { const o = k === 2 ? 1 : 0.4; run(swing(1, 0), 5.4, { c: 'yellow', upto: at(2), o }); for (const s of [1, -1]) g.line([[X(0), mid], [X(T), mid - s * 5.4 * 21]], { c: 'green', w: 1.5, dash: true, o: o * during(at(2), 0.7, 1) }); if (k === 2) { g.line(list(200, (i) => [X((T * i) / 199), 22 - 8 * Math.cos((T * i) / 199)]), { c: 'pink', w: 2, upto: at(2) }); g.text('the push', [44, 44], { size: 13, c: 'pink' }); } }
      if (k === 3 || k === 4) { g.rect(90, 64, 220, 172, { c: 'back', w: 0, fill: 0.9, o: at(3) }); sheet(g, [[0, 1, 0, 0], [-1, 0, 1, 0], [0, 0, 0, 1], [0, 0, -1, 0]], 130, 78, { w: 36, t: 28, o: at(3), each: (i, j) => ({ fill: i < 2 && j < 2 ? 'yellow' : i > 1 && j > 1 ? 'pink' : i === 1 && j === 2 ? 'green' : undefined }) }); g.text(k === 4 ? 'eigenvalues i, i, −i, −i in two chains' : 'yellow: swing, pink: push', [200, 214], { size: 13, c: k === 4 ? 'green' : 'soft', o: at(k) }); }
      if (k >= 5) { const w = k === 6 ? mix(1, v.w, end) : 1, c = k === 6 ? mix(0.15, v.c, end) : 0.15, amp = 1 / Math.hypot(1 - w * w, c * w), sc = 5.2; run(swing(w, c), sc, { c: 'yellow', upto: k === 5 ? at(5) : 1 }); if (amp * sc < 115) for (const s of [1, -1]) g.line([[X(0), mid - s * sc * amp], [X(T), mid - s * sc * amp]], { c: 'red', w: 1.5, dash: true, o: at(5) }); g.text(c * w < 1e-9 && Math.abs(w - 1) < 1e-9 ? 'no limit' : `in the long run ${n1(amp)} wide each way`, [200, 16], { size: 14, c: 'red', o: at(5) }); }
    },
  },
  28.3: {
    title: 'It dies out, but first it grows', view: P, stretch: true,
    beats: [
      { say: 'Multiply by $\\begin{bmatrix}0.9 & 1\\\\ 0 & 0.9\\end{bmatrix}$ again and again. Both eigenvalues are 0.9. So everything shrinks by a tenth each step?', move: 3 },
      { say: 'Follow the arrow $(0, 1)$. It gets longer, up to nearly 4 times. Only then does it die out.', move: 7 },
      { say: 'Why? Each step the second entry pours into the first. After $t$ steps the arrow is $(t\\lambda^{t-1}, \\lambda^t)$. The factor $t$ grows, the power falls.', move: 4 },
      { say: 'In the end the power wins, always. The rule: $A^t \\to 0$ exactly when the largest $|\\lambda|$, the spectral radius, is below 1. But that is a promise about the far future.', move: 4 },
      { say: 'Is a repeated eigenvalue needed? No. If two eigenvectors point nearly the same way, a short arrow is the difference of two long ones. Once one has faded, the other shows.', move: 5 },
      { say: 'A symmetric matrix can’t do this: its eigenvectors are perpendicular, and no part can hide another. So test $\\|A\\|$ too, not only the eigenvalues.', move: 3 },
      { say: 'Set $\\lambda$ and the number above the diagonal. When is there no hump?' },
    ],
    controls: [slider('l', '$\\lambda$', 0.5, 1.02, 0.01, 0.85), slider('b', 'corner', 0, 1.5, 0.05, 0.6)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), l = k === 6 ? mix(0.9, v.l, end) : 0.9, b = k === 6 ? mix(1, v.b, end) : 1, n = 34, sym = k === 5 ? at(5) : 0, pt = (t) => [b * t * l ** (t - 1) * (1 - sym), l ** t], sz = (t) => Math.hypot(...pt(t)), shown = k === 0 ? 0 : k === 1 ? Math.floor(n * at(1)) : n; hud(g);
      const top = Math.max(1, ...list(n + 1, sz)), C = [28, 140], u = Math.min(34, 145 / top); g.panel([10, 40, 175, 130], [10, 185, 170, 40], () => { g.line([[C[0], C[1]], [182, C[1]]], { c: 'soft', w: 1.2 }); g.line([[C[0], 44], [C[0], 165]], { c: 'soft', w: 1.2 }); if (k !== 4) { for (let t = 0; t <= shown; t++) g.dot([C[0] + u * pt(t)[0], C[1] - u * pt(t)[1]], { c: 'yellow', r: 3, o: 0.7 }); const q = pt(shown < n ? shown : k === 2 ? 9 : 0); g.arrow(C, [C[0] + u * q[0], C[1] - u * q[1]], { c: 'yellow', o: k === 0 ? at(0) : 1 }); } else { const p = [118, -14], q = [-118 + 0, 48], a = at(4), f = mix(1, 0.15, during(a, 0.5, 1)); g.arrow(C, add(C, by(during(a, 0, 0.4), [140, -30])), { c: 'green' }); const e = add(C, [140, -30]); g.arrow(e, add(e, by(during(a, 0, 0.4) * f, [-140, -4])), { c: 'pink' }); g.arrow(C, add(e, by(f, [-140, -4])), { c: 'yellow', w: 4, o: during(a, 0.3, 0.5) }); void p; void q; } });
      const X = (t) => 204 + 5.4 * t, H = Math.min(36, 150 / top), B = 200; g.line([[200, 40], [200, B], [394, B]], { c: 'soft', w: 1.4 }); g.text('length', [226, 34], { size: 13, c: 'soft' }); g.text('steps', [378, 216], { size: 13, c: 'soft' }); for (let t = 0; t <= Math.max(shown, 0); t++) { const h = Math.min(155, H * sz(t)); g.rect(X(t), B - h, 4, h, { c: 'yellow', w: 0, fill: k === 2 ? 0.85 - 0.5 * at(2) : 0.85 }); }
      const peak = top; if (k >= 1 && k !== 4) g.text(sym > 0.5 ? 'only downhill' : `largest: ${n1(peak)}`, [300, 236], { size: 14, c: 'yellow', o: k === 1 ? during(at(1), 0.6, 1) : 1 });
      if (k === 2) { g.line(list(n + 1, (t) => [X(t) + 2, B - Math.min(155, H * 0.42 * t)]).slice(0, 11), { c: 'green', w: 2, upto: at(2) }); g.line(list(n + 1, (t) => [X(t) + 2, B - H * 0.9 ** (t - 1)]), { c: 'red', w: 2, upto: at(2) }); g.text('green: t', [240, 262], { size: 14, c: 'green', o: at(2) }); g.text('red: the power', [340, 262], { size: 14, c: 'red', o: at(2) }); }
      if (k === 3) g.tex('\\text{largest } |\\lambda| < 1', [96, 236], { c: 'green', o: at(3) }); if (k === 4) g.text('two long arrows, one short difference', [200, 260], { size: 14, c: 'soft', o: at(4) }); if (k === 6 && l > 1) g.text('above 1: it never dies out', [100, 260], { size: 14, c: 'red', o: end });
    },
  },
  28.4: {
    title: 'Triangular is always possible', view: P, stretch: true,
    beats: [
      { say: 'Some matrices have too few eigenvectors for a diagonal form. But with perpendicular axes one can always get halfway: a triangle. Here is a matrix, all entries busy.', move: 3 },
      { say: 'Every matrix has at least one eigenvector, perhaps a complex one. Make it the first axis, and choose the others perpendicular to it. The first column becomes $(\\lambda, 0, 0, 0)$.', move: 5 },
      { say: 'What is left is the small block at the bottom right. It is a matrix too, so it has an eigenvector of its own. Turn the axes inside it.', move: 5 },
      { say: 'And once more. After $n - 1$ rounds everything below the diagonal is 0: $A = QTQ^*$. That is Schur’s theorem. $Q^*$ is the transpose with conjugated entries; for real $Q$ simply $Q^{\\mathsf T}$.', move: 5 },
      { say: 'The eigenvalues stand on the diagonal of $T$. A nice bonus: if $A$ is symmetric, $T$ is symmetric too. A symmetric triangle is diagonal, which is the spectral theorem.', move: 4 },
      { say: 'Computers use this form, not Jordan’s. $Q$ only turns, so it doesn’t enlarge rounding errors. Jordan’s 1s vanish at the smallest disturbance.', move: 3 },
      { say: 'Go through the rounds. The sum of the diagonal never changes. Why?' },
    ],
    controls: [slider('s', 'rounds', 0, 3, 0.05, 1.5)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), s = k < 4 ? at(1) + at(2) + at(3) : k === 6 ? mix(3, v.s, end) : 3, i = Math.min(2, Math.floor(s)), A = k === 4 ? SCHUR[3].map((r, a) => r.map((x, b) => (b > a ? x * (1 - at(4)) : x))) : mixM(SCHUR[i], SCHUR[i + 1], s - i), done = Math.floor(s + 1e-6); hud(g);
      sheet(g, A, 76, 46, { w: 62, t: 46, size: 17, o: at(0), each: (a, b) => { const zero = a > b && b < done, fixed = a === b && a < (done > 2 ? 4 : done); return { c: fixed ? 'green' : zero ? 'soft' : 'ink', o: zero ? 0.6 : 1, fill: a >= done && b >= done && done < 3 ? 'blue' : undefined }; } });
      g.text(k === 4 && at(4) > 0.6 ? 'symmetric and triangular: diagonal' : k === 5 ? 'only turns: no error is enlarged' : done === 0 ? 'nothing done yet' : done >= 3 ? 'green: the eigenvalues' : 'blue: still to do', [200, 256], { size: 14, c: k === 5 ? 'yellow' : 'soft', o: k === 5 ? at(5) : 1 }); if (k === 6) g.text(`sum of the diagonal: ${n1(sum(A.map((r, a) => r[a])))}`, [200, 282], { size: 14, c: 'yellow', o: end });
    },
  },
  29.6: {
    title: 'One stretch, one turn', view: V,
    beats: [
      { say: 'A matrix leans and stretches the flag all at once. Can you tell the turning from the stretching?', move: 4 },
      { say: 'The SVD is turn, stretch, turn. Slip in $V^{\\mathsf T}V = I$: $A = U\\Sigma V^{\\mathsf T} = (UV^{\\mathsf T})(V\\Sigma V^{\\mathsf T})$. Two parts instead of three.', move: 3 },
      { say: 'First $P = V\\Sigma V^{\\mathsf T}$. It is symmetric: it stretches along two perpendicular lines and turns neither of them.', move: 6 },
      { say: 'Then $Q = UV^{\\mathsf T}$, which keeps every length. Here it is a pure turn. Together they give $A = QP$, the polar decomposition.', move: 6 },
      { say: 'And if $\\det A < 0$? Then the flag ends up mirrored. $P$ only stretches, by positive factors, so it can never do that. The flip has to be in $Q$: it folds the plane over a line.', move: 6 },
      { say: 'A complex number does the same: $z = e^{i\\theta}r$, a turn and a size. To find $P$ without the SVD, note that $A^{\\mathsf T}A = P^2$.', move: 3 },
      { say: 'Uses: when a material is bent, $P$ is the real strain and $Q$ only motion. And $Q$ is the turn nearest to $A$, so it repairs a rotation matrix spoilt by rounding.', move: 4 },
      { say: 'Set the matrix, then go through the two parts.' },
    ],
    controls: [slider('h', 'lean', -1.2, 1.2, 0.1, 1), slider('a', 'turn', -80, 80, 5, 40), slider('s', 'parts done', 0, 2, 0.05, 1)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), S0 = [1.35, 0.45, 0.45, 0.8], fold = [Math.cos(200 * RAD), Math.sin(200 * RAD), Math.sin(200 * RAD), -Math.cos(200 * RAD)], flat = k === 4, A = flat ? mm(fold, S0) : k === 7 ? mm(rot(mix(50, v.a, end)), mix(S0, [1.2, v.h, 0, 0.9], end)) : mm(rot(50), S0), { t, S } = flat ? { t: 0, S: S0 } : Pm(A), s = k < 2 ? 0 : k === 2 ? at(2) : k === 3 ? 1 + at(3) : flat ? 2 * at(4) : k === 6 ? 2 - Math.sin(Math.PI * at(6)) : k === 7 ? mix(2, v.s, end) : 2, T = flat ? mix([1, 0, 0, 1], fold, Math.max(0, s - 1)) : rot(t * Math.max(0, s - 1)), M = k === 0 ? mix([1, 0, 0, 1], A, at(0)) : k === 1 ? mix(A, [1, 0, 0, 1], during(at(1), 0.5, 1)) : mm(T, mix([1, 0, 0, 1], S, Math.min(1, s)));
      g.grid(M, { n: 7, o: 0.25 }); g.poly(FLAG, { c: 'soft', fill: 0.05, w: 1.2, o: 0.6 }); g.poly(list(61, (i) => ap(M, ray(6 * i, 1))), { c: 'blue', fill: 0.12, w: 2 }); g.poly(FLAG.map((p) => ap(M, p)), { c: 'yellow', fill: 0.35 }); if (k >= 2) g.poly(FLAG.map((p) => ap(A, p)), { c: 'red', fill: 0, w: 1.2, o: 0.8 });
      const e = 0.5 * Math.atan2(2 * S[1], S[0] - S[3]) / RAD; if (k >= 2 && len([S[1], S[0] - S[3]]) > 0.01) for (const d of [0, 90]) { const x = ap(T, ray(e + d, 3.4)); g.line([by(-1, x), x], { c: 'pink', w: 2, dash: true, o: at(2) * (flat ? 0.6 : 1) }); } if (flat) g.line([ray(280, 3.6), ray(100, 3.6)], { c: 'green', w: 3, o: during(at(4), 0.35, 0.5) });
      if (k >= 2) { note(g, `P = \\begin{bmatrix}${n2(S[0])} & ${n2(S[1])}\\\\ ${n2(S[2])} & ${n2(S[3])}\\end{bmatrix}`, 14, 268, 160, { t: 44, size: 14, c: 'pink', o: at(2) }); note(g, flat ? 'Q: \\text{flip},\\ \\det Q = -1' : `Q: \\text{turn by } {${Math.round(t)}}^\\circ`, 250, 268, 140, { size: 14, c: 'green', o: flat ? 1 : at(3) }); } if (k === 1) note(g, 'A = \\underbrace{UV^{\\mathsf T}}_{Q}\\ \\underbrace{V\\Sigma V^{\\mathsf T}}_{P}', 14, 264, 190, { t: 52, o: at(1) }); if (k === 5) note(g, 'A^{\\mathsf T}A = PQ^{\\mathsf T}QP = P^2', 14, 26, 158, { size: 14, o: at(5) });
    },
  },
  30.6: {
    title: 'Making a cloud round', view: V,
    beats: [
      { say: 'Measured data often look like this: tilted, long one way and thin the other. A plain distance in this picture is unfair.', move: 4 },
      { say: 'Turn to the axes of the covariance, its eigenvectors: $\\vec z = V^{\\mathsf T}\\vec x$. Now the two coordinates have nothing to do with each other.', move: 5 },
      { say: 'Divide each coordinate by its own spread, $\\sqrt{\\lambda_i}$. The cloud becomes round. This is called whitening.', move: 5 },
      { say: 'Check with the rule for covariances: $W S W^{\\mathsf T}$ with $W = \\Lambda^{-1/2}V^{\\mathsf T}$ is $\\Lambda^{-1/2}\\Lambda\\Lambda^{-1/2} = I$.', move: 3 },
      { say: 'Round data make learning quick: the valley of the error is round as well, and straight downhill leads to the middle.', move: 3 },
      { say: 'The danger: a direction with a tiny $\\lambda$ is mostly noise, and dividing by $\\sqrt\\lambda$ blows it up. So drop such directions, or add a little to every $\\lambda$.', move: 5 },
      { say: 'Choose how thin the cloud is, and go through the two parts.' },
    ],
    controls: [slider('q', 'thin side', 0.1, 1, 0.05, 0.3), slider('s', 'parts done', 0, 2, 0.05, 0.8)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), q = k === 6 ? mix(0.1, v.q, end) : k === 5 ? mix(0.4, 0.1, during(at(5), 0.3, 0.55)) : 0.4, s = k < 3 ? at(1) + at(2) : k === 3 ? 2 - 2 * Math.sin(Math.PI * at(3)) : k === 5 ? 2 - 2 * during(at(5), 0, 0.35) + 2 * during(at(5), 0.55, 1) : k === 6 ? mix(2, v.s, end) : 2, R = mm(mix([1, 0, 0, 1], [1 / 1.6, 0, 0, 1 / q], Math.max(0, s - 1)), rot(-35 * Math.min(1, s))), S = mm(rot(35), [1.6, 0, 0, q]), M = mm(R, S), sc = 1.05;
      g.axes({ step: 0, o: 0.4 }); cloud(120, 9).forEach((p, i) => g.dot(by(sc, ap(M, p)), { c: 'yellow', r: 3, o: 0.85 * (k === 0 ? during(at(0), i / 240, i / 240 + 0.4) : 1) })); for (const r of [1, 2]) g.line(list(61, (i) => by(sc, ap(M, ray(6 * i, r)))), { c: 'blue', w: 2 }); for (const [e, c] of [[[1, 0], 'green'], [[0, 1], 'pink']]) g.arrow(O, by(sc * 2, ap(M, e)), { c, o: k === 0 ? 0 : at(1) });
      if (k === 4) { const p = [2.6, 2.1]; g.arrow(p, by(0.12, p), { c: 'red', upto: at(4), w: 4 }); } const B = mm(M, [M[0], M[2], M[1], M[3]]); note(g, `\\text{covariance } \\begin{bmatrix}${n2(B[0])} & ${n2(B[1])}\\\\ ${n2(B[2])} & ${n2(B[3])}\\end{bmatrix}`, 14, 268, 200, { t: 44, size: 14, c: 'blue', o: at(1) }); if (k === 5) words(g, 'thin side: 10 times larger', 14, 24, { c: 'red', o: during(at(5), 0.5, 1) });
    },
  },
  30.7: {
    title: 'What principal components can’t see', view: V,
    beats: [
      { say: 'These points lie on a curve. One number, how far along it you are, says everything about a point.', move: 4 },
      { say: 'PCA looks for that number with a straight line. Look at the shadows of the red and the green point: they fall together, though the points are far apart along the curve.', move: 5 },
      { say: 'It has to fail here. PCA knows only the covariance, and every cloud with the same covariance looks the same to it, bent or not.', move: 4 },
      { say: 'A cure: give it bent columns too, such as $x^2$ or $xy$, or use a method that follows neighbours. First of all: plot the data.', move: 3 },
      { say: 'The second trap: a cloud that is almost round. Both eigenvalues are nearly equal, and one single point decides where the first axis points.', move: 6 },
      { say: 'So don’t explain an axis whose eigenvalue has a close neighbour. The plane of the two is reliable, the single directions in it are not.', move: 3 },
      { say: 'Carry the red point around, and set how long the cloud is.' },
    ],
    controls: [slider('t', 'red point', 0, 360, 5, 100), slider('e', 'length of the cloud', 1, 2, 0.05, 1.05)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); g.axes({ step: 0, o: 0.3 });
      if (k < 4) { const pts = BENT.curve, f = (p) => [p[0], 0]; if (k >= 1) { g.line([[-4, 0], [4, 0]], { c: 'green', w: 3, upto: k === 1 ? during(at(1), 0, 0.3) : 1 }); const s = k === 1 ? during(at(1), 0.35, 0.8) : 1; pts.forEach((p) => g.dot(mix(p, f(p), s), { c: 'green', r: 3, o: 0.7 })); }
        g.line(pts, { c: 'pink', w: 1.5, upto: at(0), o: 0.7 }); pts.forEach((p, i) => g.dot(p, { c: 'yellow', r: 5, o: during(at(0), i / 45, i / 45 + 0.3) * (k ? 0.55 : 1) })); if (k >= 1) { const p = pts[0], q = pts[8], s = k === 1 ? during(at(1), 0.35, 0.8) : 1; for (const [x, c, d] of [[p, 'red', -0.06], [q, 'green', 0.06]]) { g.line([x, mix(x, [x[0] + d, 0], s)], { c, w: 2.5 }); g.dot(x, { c, r: 8 }); g.dot([x[0] + d, 0], { c, r: 5, o: s }); } }
        if (k === 2) { const o = at(2); BENT.blob.forEach((p) => g.dot(p, { c: 'blue', r: 3, o: 0.7 * o })); note(g, '\\text{the same covariance}', 14, 276, 190, { size: 14, c: 'blue', o }); } if (k === 3) note(g, '(x,\\ y) \\;\\to\\; (x,\\ y,\\ x^2,\\ xy,\\ y^2)', 200, 276, 250, { align: 'center', c: 'pink', o: at(3) }); return; }
      const t = k === 4 ? 360 * at(4) : k === 6 ? v.t * end : 0, e = k === 6 ? mix(1.05, v.e, end) : 1.05, base = list(16, (i) => { const p = ray(22.5 * i + 5, 1.3 + 0.5 * (i % 2)); return [p[0] * e, p[1]]; }), R = ray(t, 2.1), pts = [...base, R], S = [0, 1, 2].map((i) => sum(pts.map((p) => [p[0] * p[0], p[0] * p[1], p[1] * p[1]][i])) / pts.length), a = 0.5 * Math.atan2(2 * S[1], S[0] - S[2]), d = Math.hypot((S[0] - S[2]) / 2, S[1]), m = (S[0] + S[2]) / 2; g.line([by(-3.6, [Math.cos(a), Math.sin(a)]), by(3.6, [Math.cos(a), Math.sin(a)])], { c: 'green', w: 3.5 }); base.forEach((p) => g.dot(p, { c: 'yellow', r: 5 })); g.dot(R, { c: 'red', r: 8 }); if (k === 5) g.poly(list(61, (i) => ray(6 * i, 2.7)), { c: 'blue', fill: 0.18, o: at(5) }); note(g, `\\lambda_1 = ${n2(m + d)},\\quad \\lambda_2 = ${n2(m - d)}`, 200, 278, 190, { align: 'center', c: 'green', size: 15 });
    },
  },
  32.5: {
    title: 'Blurring is multiplying', view: P, stretch: true,
    beats: [
      { say: 'Blur a signal: replace each value by half of itself plus a quarter of each neighbour. Sharp corners become soft.', move: 5 },
      { say: 'The same three weights slide along the whole signal. As a matrix: every row is the row above, moved one place. The ends join up into a circle. This is a convolution.', move: 4 },
      { say: 'Send in a pure wave. Out comes the same wave, only lower. So waves are eigenvectors of every blur of this kind.', move: 5 },
      { say: 'Why? Moving a wave $e^{i\\theta k}$ by one place only multiplies it by $e^{i\\theta}$. So the blur multiplies it by $\\frac12 + \\frac14e^{i\\theta} + \\frac14e^{-i\\theta} = \\frac12 + \\frac12\\cos\\theta$.', move: 3 },
      { say: 'Slow waves keep almost everything, the fastest one gets 0. Blurring removes the fast parts.', move: 5 },
      { say: 'So a convolution is easy in the Fourier basis: transform, multiply each wave by its number, go back. With the FFT that beats sliding long lists of weights along.', move: 3 },
      { say: 'To sharpen again, divide by these numbers. But where they are nearly 0, noise explodes, and at 0 the wave is lost for ever. Choose a wave.' },
    ],
    controls: [slider('f', 'waves on the circle', 0, 8, 1, 6)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), n = 16, sig = list(n, (i) => (i >= 4 && i < 8 ? 1 : i === 12 ? 1.2 : 0.15)), blur = (s) => s.map((x, i) => x / 2 + (s[(i + 1) % n] + s[(i + n - 1) % n]) / 4), f = k === 6 ? v.f : k === 4 ? Math.min(8, Math.floor(8.99 * at(4))) : 2, lam = (q) => 0.5 + 0.5 * Math.cos((2 * Math.PI * q) / n); hud(g);
      const show = (s, y0, A, c, o = 1) => { g.line([[20, y0], [380, y0]], { c: 'faint', w: 1.2, o }); s.forEach((x, i) => { const X = 32 + i * 22.4; g.line([[X, y0], [X, y0 - A * x]], { c, w: 3, o: 0.6 * o }); g.dot([X, y0 - A * x], { c, r: 4, o }); }); };
      if (k === 0) { show(sig, 130, 75, 'yellow'); show(mix(sig, blur(sig), during(at(0), 0.2, 0.9)), 260, 75, 'green', at(0)); g.text('before', [60, 30], { size: 13, c: 'yellow' }); g.text('after', [60, 164], { size: 13, c: 'green', o: at(0) }); }
      if (k === 1) { const A = list(8, (i) => list(8, (j) => { const d = (j - i + 8) % 8; return d === 0 ? '½' : d === 1 || d === 7 ? '¼' : ''; })); sheet(g, A, 72, 36, { w: 32, t: 27, size: 15, each: (i, j) => ({ fill: A[i][j] === '½' ? 'green' : A[i][j] ? 'blue' : undefined, o: during(at(1), i / 12, i / 12 + 0.3) }) }); }
      if (k >= 2) { const w = list(n, (i) => Math.cos((2 * Math.PI * f * i) / n)), l = lam(f), o = k === 2 ? at(2) : 1; show(w, 71, 34, 'yellow'); show(w.map((x) => x * (k === 2 ? mix(1, l, at(2)) : l)), 182, 34, 'green', o); g.tex(`\\times\\ ${n2(l)}`, [200, 126], { c: 'pink', o: at(2) }); if (k >= 3) { const X = (q) => 60 + 36 * q; g.line([[48, 285], [362, 285]], { c: 'soft', w: 1.2, o: at(3) }); list(9).forEach((q) => { g.rect(X(q) - 9, 285 - 48 * lam(q), 18, 48 * lam(q), { c: q === f ? 'pink' : 'blue', w: 0, fill: 0.8, o: at(3) }); }); g.text('multiplier', [352, 246], { size: 13, c: 'soft', o: at(3) }); if (k === 5) g.line(list(9, (q) => [X(q), 285 - 48 * lam(q)]), { c: 'yellow', w: 2.5, upto: at(5) }); } if (k === 6) g.text(f === 8 ? 'lost for ever' : l < 0.2 ? `noise grows ${n1(1 / l)} times when you undo it` : '', [200, 226], { size: 14, c: 'red', o: end }); }
    },
  },
  33.9: {
    title: 'Aim at the eigenvalue you want', view: P, stretch: true,
    beats: [
      { say: 'The power method finds the largest eigenvalue. The others lose, because at every step they grow less. What if you want another one?', move: 4 },
      { say: 'First trick: use $A^{-1}$. It has the same eigenvectors, and its eigenvalues are $\\frac1\\lambda$. Now the smallest $\\lambda$ wins.', move: 5 },
      { say: 'Better: shift first. $A - \\sigma I$ has the eigenvalues $\\lambda - \\sigma$, so its inverse has $\\frac{1}{\\lambda - \\sigma}$. Whatever lies nearest to $\\sigma$ becomes a giant.', move: 5 },
      { say: 'Each step multiplies the error by a ratio: the nearest distance divided by the second nearest. A good guess $\\sigma$ makes it tiny, so two or three steps are enough.', move: 4 },
      { say: 'Nobody computes the inverse. Factor $A - \\sigma I$ once, then every step is a cheap solve.', move: 3 },
      { say: 'Almost singular, is that not dangerous? The error is huge, but it points along the eigenvector you are looking for. Scaling removes the rest.', move: 3 },
      { say: 'Move $\\sigma$. Which eigenvalue wins, and how fast?' },
    ],
    controls: [slider('s', '$\\sigma$', 0, 6, 0.05, 3.3)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), L = [1, 2.4, 3.6, 5.5], s = k <= 1 ? 0 : k === 2 ? mix(0, 2.2, at(2)) : k === 3 ? mix(2.2, 2.35, at(3)) : k === 6 ? mix(2.35, v.s, end) : 2.35, X = (x) => 40 + 53 * x, B = 190, val = (l) => (k === 0 ? l / 5.5 : k === 1 ? mix(l / 5.5, 1 / l, at(1)) : 1 / Math.max(1e-3, Math.abs(l - s))), all = L.map(val), top = Math.max(...all), win = all.indexOf(top), d = L.map((l) => Math.abs(l - s)).sort((a, b) => a - b); hud(g);
      g.line([[20, B], [385, B]], { c: 'soft', w: 1.5 }); if (k >= 2) g.plot((x) => { const y = 1 / Math.abs((x - 40) / 53 - s); return y > 5.4 ? NaN : B - 26 * y; }, 22, 385, { c: 'soft', w: 1.2, o: 0.6 * at(2), n: 400 }); L.forEach((l, i) => { const h = k < 2 ? 130 * all[i] / Math.max(1, top) : Math.min(140, 26 * all[i]); g.rect(X(l) - 9, B - h, 18, h, { c: i === win ? 'yellow' : 'blue', w: 0, fill: 0.8, o: k ? 1 : at(0) }); g.text(String(l), [X(l), B + 14], { size: 14, c: i === win ? 'yellow' : 'ink' }); });
      if (k >= 2) { g.line([[X(s), 40], [X(s), B]], { c: 'pink', w: 2, dash: true, o: at(2) }); g.tex('\\sigma', [X(s), 30], { c: 'pink', o: at(2) }); } g.tex(k === 0 ? '\\text{bars: } |\\lambda|' : k === 1 ? '\\text{bars: } \\tfrac{1}{|\\lambda|}' : '\\text{bars: } \\tfrac{1}{|\\lambda - \\sigma|}', [60, 262], { c: 'soft', size: 15 }); if (k >= 3) g.text(d[0] < 1e-9 ? 'exactly on it: singular' : `error times ${(d[0] / d[1]).toFixed(d[0] / d[1] < 0.1 ? 3 : 2)} each step`, [270, 262], { size: 14, c: 'green', o: at(3) }); if (k === 4) g.tex('(A - \\sigma I) = LU', [270, 236], { c: 'blue', size: 15, o: at(4) }); if (k === 5) g.text('the error points the right way', [270, 236], { size: 13, c: 'yellow', o: at(5) });
    },
  },
  '33.10': {
    title: 'All eigenvalues at once', view: P, stretch: true,
    beats: [
      { say: 'On paper: write down the characteristic polynomial and find its roots. Computers don’t. The roots of a polynomial can jump when a coefficient changes in its last digit.', move: 3 },
      { say: 'They do something odd instead. Factor $A = QR$, and multiply the two parts in the wrong order: $A_1 = RQ$.', move: 5 },
      { say: 'Nothing is lost: $R = Q^{\\mathsf T}A$, so $RQ = Q^{\\mathsf T}AQ$. The same map in turned axes, with the same eigenvalues.', move: 4 },
      { say: 'Do it again, and again. This $A$ is symmetric, with eigenvalues of different sizes. The entries off the diagonal fade away, and the eigenvalues appear on it, largest first.', move: 8 },
      { say: 'Why? It is the power method in disguise, on all axes at once. $Q$ keeps them perpendicular, so they can’t all run to the same eigenvector.', move: 4 },
      { say: 'An entry off the diagonal shrinks by a ratio of two eigenvalues each time. Real programs shift by a guess first, and then a few steps per eigenvalue are enough.', move: 3 },
      { say: 'Now a matrix that isn’t symmetric, with the eigenvalues 6 and $1 \\pm 2i$. The 6 comes out as before. But the 2 by 2 block below it never settles: its numbers go on changing.', move: 8 },
      { say: 'It has to be so. Every step uses real numbers only, so no complex eigenvalue can appear on the diagonal. Read the pair off the block: its trace stays 2 and its determinant 5.', move: 8 },
      { say: 'Back to the symmetric one. Go through the steps. Which entry is the last to fade?' },
    ],
    controls: [slider('s', 'steps', 0, 12, 0.1, 2)],
    draw(g, at, v) {
      const k = last(at, 9), end = at(8);
      if (k === 6 || k === 7) { const s = k === 6 ? 10 * at(6) : 10 + 10 * at(7), i = Math.floor(s), B = mixM(QRC[i], QRC[i + 1], during(s - i, 0.3, 0.7)), A = B.map((r) => r.map((x) => (Math.abs(x) < 5e-3 ? 0 : x))), C = QRC[during(s - i, 0.3, 0.7) > 0.5 ? i + 1 : i], hot = during(at(6), 0.5, 1); hud(g); g.text(`after ${i} step${i === 1 ? '' : 's'}`, [200, 28], { size: 14, c: 'soft' });
        sheet(g, A.map((r) => r.map(n2)), 74, 50, { w: 84, t: 54, size: 19, each: (a, b) => (a && b ? { c: 'pink', fill: 'pink', deep: 0.12 + 0.18 * hot } : a + b === 0 ? { c: 'green', fill: 'green', deep: 0.3 * hot } : { o: 0.35 + 0.65 * Math.min(1, Math.abs(A[a][b])) }) });
        if (k === 6) g.text('green: 6. pink: still moving', [200, 246], { size: 14, c: 'pink', o: hot }); else { const t = C[1][1] + C[2][2], d = C[1][1] * C[2][2] - C[1][2] * C[2][1]; g.text(`pink block: trace ${n2(t)}, determinant ${n2(d)}`, [200, 240], { size: 14, c: 'pink', o: during(at(7), 0, 0.2) }); g.tex('\\lambda^2 - 2\\lambda + 5 = 0,\\quad \\lambda = 1 \\pm 2i', [200, 270], { size: 17, c: 'yellow', o: during(at(7), 0.4, 0.7) }); } return; }
      const s = k === 0 ? 0 : k <= 2 ? at(1) : k === 3 ? 1 + 11 * at(3) : k === 8 ? mix(12, v.s, end) : 12, i = Math.min(12, Math.floor(s)), A = mixM(QRS[i], QRS[i + 1], s - i).map((r) => r.map((x) => (Math.abs(x) < 5e-3 ? 0 : x))); hud(g);
      sheet(g, A.map((r) => r.map(n2)), 74, 50, { w: 84, t: 54, size: 19, o: at(0), each: (a, b) => ({ c: a === b ? 'green' : 'ink', fill: a === b ? 'green' : 'blue', deep: a === b ? 0.3 : Math.min(0.5, 0.35 * Math.abs(A[a][b])), o: a === b ? 1 : 0.35 + 0.65 * Math.min(1, Math.abs(A[a][b])) }) });
      g.text(`after ${Math.floor(s + 1e-6)} step${Math.floor(s + 1e-6) === 1 ? '' : 's'}`, [200, 28], { size: 14, c: 'soft' }); if (k === 1 || k === 2) g.tex(k === 1 ? 'A = QR \\;\\to\\; A_1 = RQ' : 'RQ = Q^{\\mathsf T}AQ', [200, 246], { size: 18, c: 'pink', o: at(k) }); if (k >= 3) g.text(`eigenvalues ${n2(EV[0])}, ${n2(EV[1])} and ${n2(EV[2])}`, [200, 240], { size: 14, c: 'green', o: at(3) }); if (k === 4) g.text('each axis: a power method of its own', [200, 266], { size: 14, c: 'yellow', o: at(4) }); if (k === 5) g.text(`${n2(EV[1])} and ${n2(EV[2])}: their entry shrinks to ${n2(EV[2] / EV[1])} of itself`, [200, 266], { size: 14, c: 'pink', o: at(5) });
    },
  },
  '33.11': {
    title: 'Make the valley round first', view: P, stretch: true,
    beats: [
      { say: 'A huge system $A\\vec x = \\vec b$, symmetric with positive eigenvalues. Its answer is the lowest point of a valley. Walking downhill in a long valley means zigzag.', move: 6 },
      { say: 'What can such a walk reach? It starts from $\\vec b$ and only ever multiplies by $A$. So after $k$ steps it is a mix of $\\vec b, A\\vec b, \\dots, A^{k-1}\\vec b$. This is the Krylov space.', move: 4 },
      { say: 'Conjugate gradients picks the best point of that space at every step. For a round valley one step is enough, for a long one it needs many.', move: 3 },
      { say: 'So change the valley. Take a matrix $M$ that resembles $A$ but is easy to solve with, say its diagonal, and solve $M^{-1}A\\vec x = M^{-1}\\vec b$.', move: 4 },
      { say: 'The answer is the same, but the valley is rounder, and the walk is short. This is preconditioning.', move: 6 },
      { say: 'Choosing $M$ is a bargain. $M = I$ changes nothing. $M = A$ makes one step enough, but that step is the whole problem again.', move: 4 },
      { say: 'Set how closely $M$ resembles $A$, and count the steps downhill.' },
    ],
    controls: [slider('m', 'likeness of $M$ in %', 0, 100, 5, 50)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), m = k < 3 ? 0 : k === 3 ? 0 : k === 4 ? 0.7 * at(4) : k === 5 ? 0.5 - 0.5 * Math.cos(2 * Math.PI * at(5)) : mix(0, v.m / 100, end), kap = 12 ** (1 - m), a = 1, b = kap, F = (p) => [200 + 62 * p[0], 140 - 62 * p[1]], st = [2.7, Math.min(1.9, 2.7 / Math.max(1, kap))], path = [st]; let p = st; for (let i = 0; i < 400 && Math.hypot(...p) > 0.02; i++) { const r = [a * p[0], b * p[1]], t = (r[0] ** 2 + r[1] ** 2) / (a * r[0] ** 2 + b * r[1] ** 2); p = [p[0] - t * r[0], p[1] - t * r[1]]; path.push(p); } hud(g);
      for (const c of [0.5, 1, 1.6, 2.3, 3]) g.line(list(73, (i) => F([c * Math.cos(5 * i * RAD), (c * Math.sin(5 * i * RAD)) / Math.sqrt(kap)])), { c: 'blue', w: 1.6, o: 0.75 }); g.rect(0, 272, 400, 28, { c: 'back', w: 0, fill: 1 }); g.dot(F([0, 0]), { c: 'green', r: 6 }); g.line(path.map(F), { c: 'yellow', w: 2.5, upto: k === 0 ? at(0) : 1 }); g.dot(F(st), { c: 'yellow', r: 6 });
      g.text(`${path.length - 1} step${path.length === 2 ? '' : 's'} downhill`, [14, 284], { size: 14, align: 'left', c: 'yellow', o: at(0) }); g.text(`condition number ${n1(kap)}`, [386, 284], { size: 14, align: 'right', c: 'blue', o: at(0) }); if (k === 1) g.tex('\\vec b,\\quad A\\vec b,\\quad A^2\\vec b,\\ \\dots', [200, 36], { c: 'pink', o: at(1) }); if (k === 2) g.line([F(st), F(path[1]), F([0, 0])], { c: 'pink', w: 3, upto: at(2) }); if (k === 3) g.tex('M^{-1}A\\vec x = M^{-1}\\vec b', [200, 36], { c: 'pink', o: at(3) });
    },
  },
  34.9: {
    title: 'Big tables from thin ones', view: P, stretch: true,
    beats: [
      { say: 'Five people have rated six films, but not all of them. What would they give the rest?', move: 4 },
      { say: 'Suppose taste has two ingredients, say action and romance. Then each person is a pair of numbers, and so is each film.', move: 4 },
      { say: 'A rating is a dot product: how well person and film fit together. So the whole table is a product of two thin ones, a matrix of rank 2.', move: 5 },
      { say: 'The gaps fill themselves: fit the thin tables to the known ratings only, then multiply. The SVD needs a full table, so with gaps one goes downhill step by step.', move: 4 },
      { say: 'The names of the ingredients are our own story. Turn both thin tables, $UR$ and $R^{\\mathsf T}W$, and the product is the same.', move: 3 },
      { say: 'The same trick tunes huge language models. Leave a matrix $W$ of size $d \\times d$ as it is, and learn only a correction $BC$ of rank $r$. That is $2dr$ numbers, not $d^2$.', move: 5 },
      { say: 'Choose $d$ and $r$. What part of the numbers must be learnt?' },
    ],
    controls: [slider('d', '$d$', 256, 4096, 256, 1024), slider('r', '$r$', 1, 64, 1, 16)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6); hud(g); const { U, W } = RATE, full = mulM(U, W), gap = (i, j) => (3 * i + 5 * j) % 7 < 2;
      if (k < 5) { const fill = at(2); sheet(g, full.map((r, i) => r.map((x, j) => (gap(i, j) && at(3) < 0.5 ? '?' : x))), 120, 110, { w: 42, t: 30, size: 15, o: at(0), each: (i, j) => ({ c: gap(i, j) ? 'red' : 'ink', fill: gap(i, j) ? (at(3) > 0 ? 'red' : undefined) : fill > 0 ? 'green' : undefined, o: k === 0 ? during(at(0), (i + j) / 14, (i + j) / 14 + 0.3) : 1 }) }); const o = at(1); const c = k === 4 ? Math.cos(0.6 * at(4)) : 1, s = k === 4 ? Math.sin(0.6 * at(4)) : 0, R = [[c, -s], [s, c]]; sheet(g, mulM(U, R), 14, 110, { w: 42, t: 30, size: 15, o, each: (i, j) => ({ fill: j ? 'pink' : 'blue' }) }); sheet(g, mulM(flip(R), W), 120, 36, { w: 42, t: 28, size: 15, o, each: (i) => ({ fill: i ? 'pink' : 'blue' }) }); g.text('people', [56, 276], { size: 13, c: 'soft', o }); g.text('films', [246, 22], { size: 13, c: 'soft', o }); g.text(k === 4 ? 'the table stays the same' : k === 2 ? '5 · 2 + 2 · 6 = 22 numbers make all 30' : '', [250, 280], { size: 14, c: 'yellow', o: at(k) }); }
      else { const d = k === 6 ? mix(512, v.d, end) : 512, r = k === 6 ? mix(16, v.r, end) : 16, S = 170, w = Math.max(3, (S * r) / 512 * 1.6), o = at(5); g.rect(20, 60, S, S, { c: 'blue', fill: 0.35, o }); g.tex('W', [105, 145], { size: 24, o }); g.text('fixed', [105, 246], { size: 13, c: 'blue', o }); g.text('+', [205, 145], { size: 22, o }); g.rect(222, 60, w, S, { c: 'yellow', fill: 0.7, o }); g.rect(222 + w + 6, 60, S - w - 6 > 30 ? 150 - w : 60, w, { c: 'yellow', fill: 0.7, o }); g.text('learnt', [320, 246], { size: 13, c: 'yellow', o }); const D = Math.round(d), q = Math.round(r); g.text(`${(2 * D * q).toLocaleString('en')} of ${(D * D).toLocaleString('en')}: ${n1((200 * q) / D)} %`, [200, 278], { size: 15, c: 'yellow', o }); }
    },
  },
  35.5: {
    title: 'Loops, and the law of the junction', view: P, stretch: true,
    beats: [
      { say: 'Four junctions, five wires, each with an arrow for its direction. A list $\\vec f$ says how much current flows in each wire.', move: 4 },
      { say: 'Kirchhoff: at every junction as much flows in as out. With the table of differences $B$ this is the short equation $B^{\\mathsf T}\\vec f = \\vec 0$.', move: 4 },
      { say: 'Which flows obey it? Send current round a loop: it enters and leaves every junction it meets. So each loop is in the nullspace of $B^{\\mathsf T}$.', move: 6 },
      { say: 'A second loop. Every allowed flow is a mix of these two, and in the wire they share the currents add up.', move: 6 },
      { say: 'Why two? $B$ has rank 3, one less than the junctions, so $5 - 3 = 2$: wires $-$ junctions $+ 1$. That is Euler’s formula, straight from rank and nullity.', move: 4 },
      { say: 'And voltages: the differences $B\\vec x$ add up to 0 round every loop. Column space against nullspace of $B^{\\mathsf T}$: a right angle is Kirchhoff’s second law.', move: 4 },
      { say: 'Set the two loop currents. When does the diagonal carry nothing?' },
    ],
    controls: [slider('a', 'yellow loop', -3, 3, 0.5, 2), slider('b', 'blue loop', -3, 3, 0.5, 1)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = k < 2 ? 0 : k === 6 ? mix(1, v.a, end) : 1, b = k < 3 ? 0 : k === 6 ? mix(1, v.b, end) : at(3) > 0 ? 1 : 0, f = [a, a, b, b, b - a], t = k === 6 ? 3 * end : k === 2 ? 3 * at(2) : k === 3 ? 3 * at(3) : 0; hud(g);
      const f2 = (x) => String(n1(x)).replace('-', '−'), pos = [[140, 50], [246, 150], [140, 250], [32, 150], [116, 166]]; LINKS.forEach(([p, q], i) => { const A = NODES[p], B = NODES[q], m = mix(A, B, 0.55); g.line([A, B], { c: 'soft', w: 2 + (k === 5 ? 0 : 1.6 * Math.abs(f[i])), upto: at(0) }); g.arrow(mix(A, B, 0.45), m, { c: 'ink', w: 2, o: at(0) }); if (k >= 2 && k !== 5) g.text(f2(f[i]), pos[i], { size: 15, c: Math.abs(f[i]) < 1e-9 ? 'soft' : 'green' }); });
      const loop = (path, amp, c, o) => { const L = path.length, sgn = Math.sign(amp); if (!sgn) return; for (let i = 0; i < 9; i++) { const s = ((((i / 9) * L + sgn * t * Math.min(2, Math.abs(amp))) % L) + L) % L, j = Math.floor(s); g.dot(mix(NODES[path[j]], NODES[path[(j + 1) % L]], s - j), { c, r: 4, o }); } }; if (k >= 2 && k < 5 || k === 6) { loop([0, 1, 2], a, 'yellow', at(2)); if (k >= 3) loop([0, 2, 3], b, 'blue', at(3)); } NODES.forEach((p, i) => g.node(String(i + 1), p, { r: 13, c: 'soft', o: at(0) }));
      if (k === 1) { const o = at(1); g.tex('B^{\\mathsf T}\\vec f = \\vec 0', [325, 90], { c: 'pink', size: 20, o }); g.text('in = out', [325, 125], { size: 15, c: 'pink', o }); g.circle([220, 70], 24, { c: 'pink', w: 3, o }); } if (k === 4) { const o = at(4); g.text('5 wires', [325, 80], { size: 15, o }); g.text('4 junctions', [325, 106], { size: 15, o }); g.tex('5 - 4 + 1 = 2', [325, 140], { c: 'yellow', o }); } if (k === 5) { const o = at(5); [[4, 0], [1, 0], [3, 0], [6, 0]].forEach(([x], i) => g.text(`${x} V`, add(NODES[i], [i === 1 || i === 2 ? 30 : -30, 0]), { size: 14, c: 'pink', o })); g.text('−3 + 2 + 1 = 0', [328, 130], { size: 15, c: 'yellow', o }); g.text('round the upper loop', [324, 154], { size: 13, c: 'soft', o }); } if (k === 2) g.tex('(1, 1, 0, 0, -1)', [325, 150], { c: 'yellow', size: 15, o: at(2) }); if (k === 3) { g.tex('(1, 1, 0, 0, -1)', [325, 130], { c: 'yellow', size: 15 }); g.tex('(0, 0, 1, 1, 1)', [325, 160], { c: 'blue', size: 15, o: at(3) }); }
    },
  },
  35.6: {
    title: 'New places that show the groups', view: [-200, 200, -150, 150],
    beats: [
      { say: 'Fifteen points, linked where they are alike. The drawing is a tangle. Are there groups in it?', move: 5 },
      { say: 'Ask for a number for each point such that linked points get similar numbers. The smallest eigenvectors of $L$ do this best: they make $\\sum(x_i - x_j)^2$ small.', move: 3 },
      { say: 'The first is constant and tells nothing. Use the next two as coordinates: point $i$ goes to $(v_2(i), v_3(i))$. Let the points move there.', move: 8 },
      { say: 'Three clumps. If there were no links between the groups, each group would sit on one single point. A few links only smear that a little.', move: 3 },
      { say: 'In this picture a simple method like $k$-means finds the groups: give each point to the nearest centre, move each centre to its mean, repeat.', move: 6 },
      { say: 'How many groups? Look at the eigenvalues: as many as lie near 0, before the first big jump.', move: 4 },
      { say: 'Make the links between the groups stronger. When do the clumps dissolve?' },
    ],
    controls: [slider('w', 'links between groups', 0.05, 4, 0.05, 1)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), w = k === 6 ? mix(0.3, v.w, end) : k === 3 ? 0.3 - 0.28 * Math.sin(Math.PI * at(3)) : 0.3, n = 15, E = [...GROUPS.E, ...GROUPS.bridges.map(([a, b]) => [a, b, w])], L = list(n, () => new Array(n).fill(0)); for (const [a, b, c] of E) { L[a][a] += c; L[b][b] += c; L[a][b] -= c; L[b][a] -= c; } const e = eig(L); let [x, y] = [e[1].v, e[2].v]; const m = (c, z) => sum(list(5, (i) => z[5 * c + i])) / 5, t0 = Math.atan2(m(0, y), m(0, x)), flipY = Math.sin(Math.atan2(m(1, y), m(1, x)) - t0) < 0 ? -1 : 1, T = Math.PI / 2 - t0, to = list(n, (i) => { const a = [x[i] * Math.cos(T) - y[i] * Math.sin(T), x[i] * Math.sin(T) + y[i] * Math.cos(T)]; return [flipY * a[0] * 330, a[1] * 260 - 10]; }), s = k < 2 ? 0 : k === 2 ? at(2) : 1, pos = GROUPS.place.map((p, i) => mix(p, to[i], s)), C = ['blue', 'yellow', 'pink'], col = (i) => (k < 4 ? 'soft' : C[Math.floor(i / 5)]);
      E.forEach(([a, b, c], i) => g.line([pos[a], pos[b]], { c: 'soft', w: i >= GROUPS.E.length ? 1 + Math.min(3, c) : 1.3, o: 0.5 * (k ? 1 : during(at(0), 0.4, 1)) })); pos.forEach((p, i) => { g.dot(p, { c: k < 4 ? 'ink' : col(i), r: 6, o: k === 4 ? 0.3 + 0.7 * at(4) : k ? 1 : during(at(0), i / 30, i / 30 + 0.3) }); });
      if (k >= 4) for (let c = 0; c < 3; c++) { const q = by(1 / 5, list(5, (i) => pos[5 * c + i]).reduce((a, b) => add(a, b))), from = [[-60, 40], [30, 60], [40, -60]][c], z = mix(from, q, during(at(4), 0.2, 0.9)); g.line([[z[0] - 7, z[1]], [z[0] + 7, z[1]]], { c: C[c], w: 3, o: at(4) }); g.line([[z[0], z[1] - 7], [z[0], z[1] + 7]], { c: C[c], w: 3, o: at(4) }); }
      if (k === 1) note(g, '\\vec x \\cdot L\\vec x = \\sum (x_i - x_j)^2', 200, 280, 220, { align: 'center', c: 'green', o: at(1) }); if (k >= 5) { hud(g);  e.slice(0, 7).forEach((z, i) => g.rect(16 + 14 * i, 62 - Math.min(44, 9 * z.l) - 1.5, 9, Math.min(44, 9 * z.l) + 1.5, { c: i < 3 ? 'green' : 'soft', w: 0, fill: 0.9, o: at(5) })); g.text('eigenvalues', [62, 76], { size: 13, c: 'soft', o: at(5) }); }
    },
  },
  36.6: {
    title: 'The widest corridor', view: V,
    beats: [
      { say: 'Two kinds of points, blue and yellow. Many lines separate them. Which one would you trust with new points?', move: 6 },
      { say: 'The one with the widest empty corridor. Turn the corridor until it can’t get any wider.', move: 6 },
      { say: 'Its edges are $\\vec w \\cdot \\vec x + b = 1$ and $= -1$. The width is $2 \\div \\|\\vec w\\|$, so the widest corridor has the shortest $\\vec w$: minimise $\\frac12\\|\\vec w\\|^2$.', move: 4 },
      { say: 'Every point is a fence: it must stay outside. The KKT conditions say that a fence nobody leans on pushes with 0. So only the points on the edges count, the support vectors.', move: 4 },
      { say: 'And $\\vec w$ is a mix of just these: $\\vec w = \\sum\\mu_i y_i\\vec x_i$. Throw all other points away, and nothing changes.', move: 5 },
      { say: 'Move the red-ringed point. Far away it does nothing at all. What happens when it enters the corridor?' },
    ],
    controls: [slider('x', 'ringed point', -0.1, 4.4, 0.1, 0.4)],
    draw(g, at, v) {
      const k = last(at, 6), end = at(5), extra = [k === 5 ? mix(4, v.x, end) : 4, -0.6], A = [...PLUS, extra], c = corridor(A, MINUS), dir = [-c.u[1], c.u[0]], tilt = k === 0 ? 28 * Math.sin(2 * Math.PI * at(0)) : k === 1 ? -26 * (1 - at(1)) : 0, u = ap(rot(tilt), c.u), hi = Math.min(...A.map((p) => dot(u, p))), lo = Math.max(...MINUS.map((p) => dot(u, p))), mid = (hi + lo) / 2, d = ap(rot(tilt), dir), ln = (h, o) => g.line([add(by(h, u), by(-9, d)), add(by(h, u), by(9, d))], o);
      if (k >= 1 && hi > lo) g.poly([add(by(hi, u), by(-9, d)), add(by(hi, u), by(9, d)), add(by(lo, u), by(9, d)), add(by(lo, u), by(-9, d))], { c: 'green', fill: 0.2, w: 0, o: during(at(1), 0, 0.2) }); ln(mid, { c: 'green', w: 3 }); if (k >= 1) { ln(hi, { c: 'green', w: 1.5, dash: true }); ln(lo, { c: 'green', w: 1.5, dash: true }); }
      const near = (p, h) => Math.abs(dot(u, p) - h) < 0.02, drop = (p, h) => (k === 4 && !near(p, h) ? 1 - 0.85 * at(4) : k === 3 && !near(p, h) ? 1 - 0.5 * at(3) : 1); A.forEach((p) => { g.dot(p, { c: 'blue', r: 6, o: drop(p, hi) }); if (k >= 3 && near(p, hi)) g.dot(p, { c: 'ink', r: 10, ring: true, o: at(3) }); }); MINUS.forEach((p) => { g.dot(p, { c: 'yellow', r: 6, o: drop(p, lo) }); if (k >= 3 && near(p, lo)) g.dot(p, { c: 'ink', r: 10, ring: true, o: at(3) }); }); if (k === 5) g.dot(extra, { c: 'red', r: 13, ring: true, w: 3, o: end });
      if (k === 2) { const p = by(mid, u); g.arrow(p, add(p, by((hi - lo) / 2, u)), { c: 'pink', upto: at(2), w: 4 }); g.tex('\\vec w', add(add(p, by((hi - lo) / 4, u)), by(0.35, d)), { c: 'pink', o: at(2) }); } if (k >= 1) note(g, `\\text{width } ${n2(Math.max(0, hi - lo))}`, 14, 24, 100, { c: 'green', size: 15, o: at(1) }); 
    },
  },
  37.7: {
    title: 'One small cube behind cross product and determinant', view: P, stretch: true,
    beats: [
      { say: 'A cube of 27 numbers, drawn as three layers. An entry has three indices $i, j, k$, each 1, 2 or 3. If two of them are equal, the entry is 0.', move: 4 },
      { say: 'Six are left, one for each order of 1, 2, 3. It is $+1$ if an even number of swaps sorts them, and $-1$ if odd. This is the Levi-Civita symbol $\\varepsilon_{ijk}$.', move: 5 },
      { say: 'Feed in a vector $\\vec a$: layer $i$ times $a_i$, all added up. One index is used up, and a matrix is left.', move: 5 },
      { say: 'Feed in a second vector $\\vec b$. Another index goes, and three numbers are left. They are the cross product $\\vec a \\times \\vec b$.', move: 4 },
      { say: 'A third vector $\\vec c$ leaves a single number, $\\sum\\varepsilon_{ijk}a_ib_jc_k$. That is the determinant, with all its six products and signs.', move: 4 },
      { say: 'Using up an index by summing is called contraction. A matrix times a vector is one too, and so is the trace. Larger machines are built of nothing else.', move: 3 },
      { say: 'Change $\\vec a$. The matrix is always minus its own mirror image. Why?' },
    ],
    controls: [slider('a', '$a_1$', -3, 3, 1, 3), slider('b', '$a_2$', -3, 3, 1, -1), slider('c', '$a_3$', -3, 3, 1, 2)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = k === 6 ? mix([1, 2, 3], [v.a, v.b, v.c], end) : [1, 2, 3], b = [2, 0, 1], c = [1, 1, 0], S = at(2); hud(g);
      EPS.forEach((L, i) => { const x = 22 + 128 * i; sheet(g, L.map((r) => r.map((e) => e * (k >= 2 ? mix(1, a[i], S) : 1))), x, 34, { w: 33, t: 26, size: 15, o: at(0), each: (p, q) => ({ c: L[p][q] ? (L[p][q] > 0 ? 'green' : 'red') : 'soft', o: L[p][q] ? 1 : 0.5, fill: L[p][q] && at(1) > 0 ? (L[p][q] > 0 ? 'green' : 'red') : undefined, deep: 0.35 * at(1) }) }); g.tex(k >= 2 ? `i = ${i + 1},\\ a_${i + 1} = ${n1(a[i])}` : `i = ${i + 1}`, [x + 49, 18], { size: 13, c: k >= 2 ? 'yellow' : 'soft', o: at(0) }); });
      const M = list(3, (j) => list(3, (q) => sum(list(3, (i) => a[i] * EPS[i][j][q])))), w = list(3, (q) => sum(list(3, (j) => b[j] * M[j][q]))), d = dotn(w, c); if (k >= 2) { sheet(g, M, 24, 158, { w: 38, t: 30, o: during(S, 0.4, 1), each: (i, j) => ({ fill: i === j ? undefined : 'yellow' }) }); g.text('layers added', [80, 266], { size: 13, c: 'soft', o: S }); }
      if (k >= 3 && k < 6) { const o = at(3); g.arrow([150, 203], [186, 203], { c: 'soft', w: 2, o }); g.tex('\\vec b', [168, 188], { size: 14, c: 'blue', o }); sheet(g, w.map((x) => [x]), 204, 158, { w: 40, t: 30, o, each: () => ({ fill: 'blue' }) }); g.tex('\\vec a \\times \\vec b', [224, 266], { size: 14, c: 'blue', o }); } if (k >= 4 && k < 6) { const o = at(4); g.arrow([256, 203], [292, 203], { c: 'soft', w: 2, o }); g.tex('\\vec c', [274, 188], { size: 14, c: 'pink', o }); g.text(n1(d), [330, 203], { size: 26, c: 'pink', o }); g.tex('\\det', [330, 266], { size: 14, c: 'pink', o }); } if (k === 5) g.text('three indices, two, one, none', [200, 288], { size: 14, c: 'yellow', o: at(5) }); if (k === 6) g.tex('M^{\\mathsf T} = -M', [270, 203], { size: 20, c: 'yellow', o: end });
    },
  },
};
void sub; void words;
