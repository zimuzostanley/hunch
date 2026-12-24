// Lessons for chapters 21 to 30 added in the third pass.
import { O, V, add, ap, area, by, clamp, during, hud, len, mat, mix, n1, n2, note, ray, seeded, slider, sub, through } from './lib.js';
import { add3, by3, cross3, dot3, during2, flip, mulM, sheet, space, words } from './kit3.js';

const rnd = (s) => { const r = seeded(s); return { int: (a, b) => a + Math.floor(r() * (b - a + 1)) }; };
const Z = [0, 0, 0], deg = (x) => `${x}°`, whole = (x) => String(x).replace('-', '−'), R2 = Math.SQRT2, plain = (x) => String(Math.round(x * 100) / 100), z2 = (x) => n2(Math.abs(x) < 0.005 ? 0 : x);
const det3 = (a, b, c) => dot3(a, cross3(b, c));
/** Eigenvalues and vectors of a small symmetric matrix, largest first (Jacobi's method). */
const eig = (S) => { const n = S.length, A = S.map((r) => [...r]), Q = S.map((_, i) => S.map((__, j) => +(i === j))); for (let k = 0; k < 60; k++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * A[p][q], A[q][q] - A[p][p]), c = Math.cos(t), s = Math.sin(t); for (let i = 0; i < n; i++) { const x = A[i][p], y = A[i][q]; A[i][p] = c * x - s * y; A[i][q] = s * x + c * y; } for (let i = 0; i < n; i++) { const x = A[p][i], y = A[q][i]; A[p][i] = c * x - s * y; A[q][i] = s * x + c * y; } for (let i = 0; i < n; i++) { const x = Q[i][p], y = Q[i][q]; Q[i][p] = c * x - s * y; Q[i][q] = s * x + c * y; } } return S.map((_, j) => [A[j][j], Q.map((r) => r[j])]).sort((a, b) => b[0] - a[0]); };
const ART = ['............', '.....##.....', '....####....', '...######...', '..########..', '.##########.', '..########..', '..##....##..', '..##.##.##..', '..##.##.##..', '..####.###..', '............'].map((r) => [...r].map((c) => (c === '#' ? 1 : 0))), LAY = eig(mulM(flip(ART), ART)).slice(0, 7).map(([l, v]) => { const s = Math.sqrt(Math.max(l, 0)), u = ART.map((r) => dot3(r, v) / (s || 1)); return { s, m: u.map((x) => v.map((y) => s * x * y)) }; });
const TOTAL = ART.flat().reduce((a, x) => a + x * x, 0);
/** A table of greys: 0 is dark, 1 is light; below 0 is shown in red when signed. */
const photo = (g, M, x, y, s, { o = 1, signed } = {}) => { hud(g); if (o <= 0) return; M.forEach((r, i) => r.forEach((v, j) => g.rect(x + j * s, y + i * s, s - 0.4, s - 0.4, { c: signed && v < 0 ? 'red' : signed ? 'blue' : 'ink', w: 0, fill: 0.06 + 0.9 * clamp(Math.abs(signed ? v : Math.max(v, 0))), o }))); };
const blob = (x, y, a, b, w) => Math.exp(-(((x - a) / w) ** 2) - ((y - b) / w) ** 2), face = (sm, wd, br) => Array.from({ length: 13 }, (_, i) => Array.from({ length: 11 }, (__, j) => { const x = j - 5, y = i - 6, skin = 1 / (1 + Math.exp(3 * (Math.hypot(x / 4.6, y / 5.8) - 0.95) * 4)); let d = blob(Math.abs(x), y, 2 + 0.6 * wd, -1.2, 0.95) + 0.7 * blob(Math.abs(x), y, 2 + 0.6 * wd, -3 - 0.6 * br, 0.8); for (let k = -2; k <= 2; k++) d += 0.55 * blob(x, y, k, 3 - sm * (0.28 * k * k - 0.5), 0.75); return 0.85 * skin * (1 - Math.min(0.95, d)); }));
const FR = rnd(5), FACES = Array.from({ length: 12 }, () => face(FR.int(-10, 10) / 8, FR.int(-10, 10) / 10, FR.int(-10, 10) / 10)), MEAN = FACES[0].map((r, i) => r.map((_, j) => FACES.reduce((s, f) => s + f[i][j], 0) / 12)), DIFF = FACES.map((f) => f.flat().map((x, i) => x - MEAN.flat()[i])), EF = eig(DIFF.map((a) => DIFF.map((b) => dot3(a, b)))).slice(0, 3).map(([l, w]) => { const s = Math.sqrt(l); return { s, d: DIFF[0].map((_, i) => w.reduce((t, x, k) => t + x * DIFF[k][i], 0) / s), w: w.map((x) => x * s) }; }), square = (d) => MEAN.map((r, i) => r.map((_, j) => d[i * 11 + j]));
const CR = rnd(11), CLOUD = (() => { const p = Array.from({ length: 24 }, () => { const s = (CR.int(-100, 100) + CR.int(-100, 100)) / 100, t = (CR.int(-100, 100) + CR.int(-100, 100)) / 260; return add(ray(32, 1.7 * s), ray(122, 1.3 * t)); }), m = by(1 / 24, p.reduce(add)); return p.map((q) => sub(q, m)); })(), CE = eig([0, 1].map((i) => [0, 1].map((j) => CLOUD.reduce((s, p) => s + p[i] * p[j], 0))));
const flow = (h, q, s, [x, y]) => { const r = Math.sqrt(Math.abs(q)), e = Math.exp(h * s), c = q > 0 ? Math.cosh(r * s) : Math.cos(r * s), t = r < 1e-6 ? s : q > 0 ? Math.sinh(r * s) / r : Math.sin(r * s) / r; return [e * (c * x + t * q * y), e * (c * y + t * x)]; };
const PHI = (1 + Math.sqrt(5)) / 2;

export default {
  21.3: {
    title: 'The determinant of a box in space', view: [-1.9, 3.1, -1.05, 2.7],
    beats: [
      { say: 'Three arrows, the columns of a 3 by 3 matrix, are the edges of a slanted box. The determinant is its volume. How do we find it?' },
      { say: 'Volume is base times height. So slide the top along the base: the box leans less, but base and height stay as they are.', move: 5 },
      { say: 'In the matrix, that slide adds multiples of two columns to the third. It never changes the determinant.' },
      { say: 'Slide inside the base as well. Now it is a brick, and its volume is just the product of three edges: the pivots.', move: 5 },
      { say: 'If the third arrow lies in the plane of the others, the box is flat. Volume 0 means dependent columns.', move: 4 },
      { say: 'Push it through to the other side and the volume counts as negative: the three arrows are now a left hand instead of a right one.', move: 4 },
      { say: 'Lean the third arrow any way you like. Only its height changes the volume.' },
    ],
    controls: [slider('l', 'lean', -1, 1, 0.05, 0.6, n2), slider('h', 'height', -0.8, 1.6, 0.05, 1, n2), slider('t', 'view', 0, 80, 1, 25, deg)],
    draw(g, at, v) {
      const end = at(6), G = space(g, mix(36 + 8 * at(2), v.t, end), 0.34), fl = at(4) * (1 - end), dn = at(5) * (1 - end), h = mix(mix(mix(1.5, 0, fl), -0.7, dn), v.h, end), s = 1 - at(1), a = [1.5, 0, 0], b = [mix(0.6 * (1 - at(3)), 0, 0), 1.2, 0], c = mix([0.55 * s, 0.35 * s, h], [v.l, 0.3 * v.l, v.h], end), vol = det3(a, b, c);
      if (end < 1) { const b0 = [0.6, 1.2, 0], c0 = [0.55, 0.35, 1.5]; G.box(a, b0, c0, { c: 'soft', fill: 0.02, w: 1, o: 0.5 * Math.min(1, 3 * at(1)) * (1 - at(4)) }); }
      G.box(a, b, c, { c: vol < -0.01 ? 'red' : 'yellow', o: at(0) }); G.line([c, [c[0], c[1], 0]], { c: 'ink', dash: true, w: 1.5, o: 0.7 * at(1) }); G.arrow(Z, a, { c: 'green', w: 5, upto: at(0) }); G.arrow(Z, b, { c: 'pink', w: 5, upto: at(0) }); G.arrow(Z, c, { c: 'blue', w: 5, upto: at(0) });
      note(g, `\\det = {${z2(vol)}}`, 14, 24, 100, { c: vol < -0.01 ? 'red' : 'yellow', o: at(0) }); note(g, '1.5 \\times 1.2 \\times 1.5', 386, 24, 130, { align: 'right', o: during2(at, 3, 4) });
    },
  },
  22.2: {
    title: 'Where cofactors and their signs come from', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'The first column of a 3 by 3 matrix is a walk: some along the first axis, some along the second, some along the third.', move: 5 },
      { say: 'A determinant splits when one column is a sum. So the box is the sum of three boxes, each with one edge along an axis.' },
      { say: 'Take the box whose edge lies along the first axis. Slide the other two arrows along that edge until they stand square to it. The volume stays.', move: 5 },
      { say: 'Now the volume is edge times area. Sliding wiped out the first entries, so the area is the 2 by 2 determinant left after deleting row 1 and column 1.', move: 4 },
      { say: 'Next the edge along the second axis. The same story, with row 2 deleted. But bringing row 2 to the top takes one swap, so its sign is minus.', move: 4 },
      { say: 'The third needs two swaps: plus again. So the signs alternate like a chessboard, $(-1)^{i+j}$, and each signed small determinant is a cofactor.', move: 4 },
      { say: 'Step through the three boxes. Their signed volumes add up to the determinant.' },
    ],
    controls: [slider('k', 'which box', 1, 3, 1, 2), slider('t', 'view', 0, 80, 1, 40, deg)],
    draw(g, at, v) {
      const end = at(6), u = [1.4, 0.8, 0.9], a = [0.4, 1.2, 0.3], b = [0.3, 0.4, 1.1], k = end > 0.5 ? v.k - 1 : at(5) > 0 ? 2 : at(4) > 0 ? 1 : 0, split = at(1) > 0, s = end > 0 ? 1 : k === 2 ? during(at(5), 0.2, 1) : k === 1 ? during(at(4), 0.2, 1) : at(2), E = [0, 1, 2].map((i) => [0, 1, 2].map((j) => (i === j ? u[i] : 0))), slide = (p) => p.map((x, i) => (i === k ? x * (1 - s) : x)), M = (i) => { const r = [0, 1, 2].filter((x) => x !== i); return a[r[0]] * b[r[1]] - a[r[1]] * b[r[0]]; }, sg = [1, -1, 1];
      g.panel([150, 0, 250, 262], [-1.5, 2.5, -0.6, 3.55], () => { const G = space(g, mix(24, v.t, end), 0.36), c = ['x', 'y', 'z']; [[1.9, 0, 0], [0, 1.9, 0], [0, 0, 1.9]].forEach((p, i) => { G.line([Z, p], { c: 'soft', w: 1, o: 0.6 }); void c[i]; });
        if (!split) { G.box(u, a, b, { o: 0.7 }); let p = Z; E.forEach((e, i) => { const q = add3(p, by3(during(at(0), i / 3, (i + 1) / 3), e)); G.arrow(p, q, { c: 'green', w: 3 }); p = q; }); G.arrow(Z, u, { c: 'green', w: 5 }); G.arrow(Z, a, { c: 'pink', w: 4 }); G.arrow(Z, b, { c: 'blue', w: 4 }); }
        else { G.box(u, a, b, { o: 0.25 * (1 - at(1)), c: 'soft' }); G.box(E[k], slide(a), slide(b), { c: sg[k] > 0 ? 'yellow' : 'red', o: at(1) }); if (s > 0.98) G.poly([Z, slide(a), add3(slide(a), slide(b)), slide(b)], { c: 'ink', fill: 0.25, w: 1, o: Math.max(at(3), 0) }); G.arrow(Z, E[k], { c: 'green', w: 5 }); G.arrow(Z, slide(a), { c: 'pink', w: 4 }); G.arrow(Z, slide(b), { c: 'blue', w: 4 }); } }, false);
      const cut = Math.max(at(3), 0); sheet(g, [0, 1, 2].map((i) => [u[i], a[i], b[i]]), 20, 50, { w: 38, t: 34, size: 16, each: (i, j) => ({ c: ['green', 'pink', 'blue'][j], o: split && cut > 0 ? (j === 0 ? (i === k ? 1 : 0.25) : i === k ? 1 - 0.75 * cut : 1) : split && j === 0 && i !== k ? 0.3 : 1, fill: cut > 0 && j > 0 && i !== k ? 'yellow' : null, deep: 0.22 * cut }) });
      words(g, ['no swap: plus', 'one swap: minus', 'two swaps: plus'][k], 20, 176, { c: sg[k] > 0 ? 'yellow' : 'red', o: k ? s : 0 }); note(g, `${sg[k] < 0 ? '-' : ''}${u[k]} \\times {${n2(M(k))}} = {${n2(sg[k] * u[k] * M(k))}}`, 16, 206, 138, { size: 13.5, o: cut });
      note(g, `\\det = ${[0, 1, 2].map((i) => `${i ? (sg[i] * M(i) < 0 ? '- ' : '+ ') : ''}${n2(Math.abs(u[i] * M(i)))}`).join(' ')} = {${n2(det3(u, a, b))}}`, 20, 280, 340, { c: 'yellow', o: at(5) });
    },
  },
  22.3: {
    title: 'A formula nobody computes with', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Expanding a 3 by 3 determinant asks for three determinants of size 2.', move: 3 },
      { say: 'Size 4 asks for four of size 3, and each of those asks for three more. That already makes $4 \\cdot 3 \\cdot 2 = 24$ products.', move: 5 },
      { say: 'Each new size multiplies the work by itself: $n(n-1)(n-2)\\cdots 1 = n!$ products. There is one for every permutation.' },
      { say: 'Elimination needs about $\\frac{n^3}3$ multiplications. Mind the scale: each line is 100,000 times the one below.', move: 5 },
      { say: 'At $n = 20$: $2.4 \\times 10^{18}$ products against about 2700. At a billion a second, that is 77 years against a few microseconds.', move: 4 },
      { say: 'So cofactors are for explaining: signs, inverses, how a determinant depends on one entry. To get the number, eliminate.' },
      { say: 'Slide $n$. How long would the expansion take at a billion products a second?' },
    ],
    controls: [slider('n', '$n$', 2, 25, 1, 10)],
    draw(g, at, v) {
      const end = at(6), tree = 1 - Math.min(1, 2 * at(2)), four = at(1); if (tree > 0) { const y = [40, 110, 190, 250], root = [200, mix(110, 40, four)]; const kids = four > 0 ? [0, 1, 2, 3].map((i) => [65 + 90 * i, y[1]]) : [[200, 110]]; kids.forEach((p, i) => { const o = tree * (four > 0 ? during(four, i * 0.12, i * 0.12 + 0.4) : 1); if (four > 0) g.line([root, p], { c: 'soft', w: 1.5, o }); [0, 1, 2].forEach((j) => { const w = four > 0 ? 28 : 80, q = [p[0] + (j - 1) * w, y[2]], u = four > 0 ? o : during(at(0), j * 0.2, j * 0.2 + 0.5); g.line([p, q], { c: 'soft', w: 1.5, o: tree * u }); g.node('2', q, { c: 'blue', r: 11, o: tree * u }); }); g.node('3', p, { c: 'green', r: 14, o }); }); if (four > 0) g.node('4', root, { c: 'yellow', o: tree * four, r: 15 }); g.text(four > 0 ? '4 × 3 × 2 = 24 products' : '3 × 2 = 6 products', [200, 255], { size: 15, o: tree * Math.max(four, during(at(0), 0.7, 1) * (1 - four)) }); }
      const s = at(2), n = Math.round(mix(mix(20, 5, at(5)), v.n, end)), X = (k) => 50 + 13 * k, Y = (l) => 262 - 9.2 * l, lf = (k) => { let t = 0; for (let i = 2; i <= k; i++) t += Math.log10(i); return t; }; if (s > 0) { for (let l = 0; l <= 25; l += 5) { g.line([[70, Y(l)], [385, Y(l)]], { c: 'faint', w: 1, o: s }); g.tex(`10^{${l}}`, [64, Y(l)], { align: 'right', size: 13, c: 'soft', o: s }); } for (const k of [5, 10, 15, 20, 25]) g.text(String(k), [X(k), 278], { size: 12, c: 'soft', o: s });
        g.line(Array.from({ length: 24 }, (_, i) => [X(i + 2), Y(lf(i + 2))]), { c: 'red', w: 3, upto: s }); g.line(Array.from({ length: 24 }, (_, i) => [X(i + 2), Y(Math.log10((i + 2) ** 3 / 3))]), { c: 'green', w: 3, upto: at(3) }); g.tex('n!', [X(23), Y(lf(23))], { c: 'red', dx: -22, o: s }); g.tex('\\tfrac{n^3}3', [362, Y(3.8) - 20], { c: 'green', size: 15, o: at(3) });
        const q = Math.max(at(4), end); g.line([[X(n), Y(0)], [X(n), Y(lf(n))]], { c: 'ink', dash: true, w: 1.5, o: q }); g.dot([X(n), Y(lf(n))], { c: 'red', r: 6, o: q }); g.dot([X(n), Y(Math.log10(n ** 3 / 3))], { c: 'green', r: 6, o: q }); const sec = 10 ** (lf(n) - 9), t = sec < 1e-3 ? 'under a millisecond' : sec < 1 ? `${Math.round(sec * 1000)} milliseconds` : sec < 120 ? `${Math.round(sec)} seconds` : sec < 7200 ? `${Math.round(sec / 60)} minutes` : sec < 172800 ? `${Math.round(sec / 3600)} hours` : sec < 6.3e7 ? `${Math.round(sec / 86400)} days` : sec < 3e10 ? `${Math.round(sec / 3.156e7)} years` : sec < 3e13 ? `${Math.round(sec / 3.156e10).toLocaleString('en')} thousand years` : `${Math.round(sec / 3.156e13).toLocaleString('en')} million years`; words(g, `n = ${n}: ${t}`, 78, 15, { c: 'red', o: q }); }
    },
  },
  23.3: {
    title: 'Finding eigenvectors by flattening the plane', view: V,
    beats: [
      { say: 'An eigenvector satisfies $A\\vec x = \\lambda\\vec x$. Bring everything to one side: $(A - \\lambda I)\\vec x = \\vec 0$. We need a matrix that sends some arrow to zero.' },
      { say: 'So subtract $\\lambda$ from the diagonal and watch the grid of $A - \\lambda I$. As long as it has area, only $\\vec 0$ lands on $\\vec 0$.', move: 5 },
      { say: 'At $\\lambda = 0.5$ the plane is flattened onto a line. Its determinant is 0, so a whole line of arrows is sent to $\\vec 0$.', move: 4 },
      { say: 'Which line? Solve $(A - 0.5I)\\vec x = \\vec 0$. The first row says $x + y = 0$, so $(1, -1)$ is an eigenvector, and so are its multiples.', move: 4 },
      { say: 'Keep subtracting. The plane opens again, turned over, and is flat once more at $\\lambda = 2$. There $-0.5x + y = 0$: the line of $(2, 1)$.', move: 6 },
      { say: 'So the recipe is: solve $\\det(A - \\lambda I) = 0$ for the eigenvalues, then find the nullspace of $A - \\lambda I$ for each one.', move: 4 },
      { say: 'Slide $\\lambda$ yourself. The curve is the determinant: where it crosses 0, a line of eigenvectors appears.' },
    ],
    controls: [slider('l', '$\\lambda$', -0.5, 3, 0.05, 1.2, n2)],
    draw(g, at, v) {
      const end = at(6), l = mix(mix(mix(0, 0.35, at(1)), 0.5, at(2)) + 1.5 * at(4), v.l, end), A = [1.5, 1, 0.5, 1], M = mix([1, 0, 0, 1], [A[0] - l, A[1], A[2], A[3] - l], at(0)), d = M[0] * M[3] - M[1] * M[2], flat = Math.abs(d) < 0.012, low = Math.abs(l - 0.5) < Math.abs(l - 2);
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.grid(M, { c: 'blue', o: 0.4 }); g.poly([O, [M[0], M[2]], [M[0] + M[1], M[2] + M[3]], [M[1], M[3]]], { c: d < 0 ? 'red' : 'yellow', fill: 0.3, w: 1.5 }); g.arrow(O, [M[0], M[2]], { c: 'green', w: 5 }); g.arrow(O, [M[1], M[3]], { c: 'pink', w: 5 });
      const on = flat ? Math.max(at(3), end) : 0, e = low ? [1, -1] : [2, 1], o = flat ? (at(4) > 0 && end < 0.5 ? during(at(4), 0.9, 1) : on) : 0; through(g, O, e, { c: 'yellow', w: 3, o }); g.arrow(O, e, { c: 'yellow', w: 5, o }); g.dot(O, { c: 'yellow', r: 7, o });
      const T = [mat(A), mat(M, plain)]; note(g, `A = ${T[0]}`, 14, 30, 130, { t: 44, size: 14, o: 1 }); note(g, `A ${l < 0 ? '+' : '-'} ${n2(Math.abs(l))}I = ${T[1]}`, 14, 268, 200, { t: 44, size: 14, o: Math.max(at(1), 0) }); note(g, low ? '\\vec x = (1, -1)' : '\\vec x = (2, 1)', 230, 268, 90, { c: 'yellow', o });
      const q = Math.max(at(1), 0); g.panel([270, 14, 118, 100], [-0.6, 3.1, -0.8, 1.6], () => { g.rect(-0.6, -0.8, 3.7, 2.4, { c: 'back', w: 0, fill: 0.9, o: q }); g.line([[-0.6, 0], [3.1, 0]], { c: 'soft', w: 1.5, o: q }); g.plot((x) => x * x - 2.5 * x + 1, -0.6, 3.1, { c: 'ink', w: 2, o: q }); g.dot([l, l * l - 2.5 * l + 1], { c: 'yellow', r: 5, o: q }); }); note(g, '\\det(A - \\lambda I)', 386, 126, 100, { align: 'right', size: 13, c: 'soft', o: q }); note(g, '\\lambda^2 - 2.5\\lambda + 1 = 0', 386, 150, 140, { align: 'right', size: 14, c: 'yellow', o: at(5) });
    },
  },
  23.4: {
    title: 'Why trace and determinant know the eigenvalues', view: [-1.4, 9.6, -2.3, 5.4], stretch: true,
    beats: [
      { say: 'For a 2 by 2 matrix, $p(\\lambda) = \\det(A - \\lambda I)$ is a parabola. It meets the axis at the eigenvalues, here 1 and 4.', move: 4 },
      { say: 'Multiply out: $(a - \\lambda)(d - \\lambda) - bc = \\lambda^2 - (a + d)\\lambda + (ad - bc)$. Trace and determinant are its coefficients.' },
      { say: 'Written with its zeros, it is $(\\lambda_1 - \\lambda)(\\lambda_2 - \\lambda) = \\lambda^2 - (\\lambda_1 + \\lambda_2)\\lambda + \\lambda_1\\lambda_2$. The same curve, so the same coefficients.' },
      { say: 'At $\\lambda = 0$ you read off $p(0) = \\det A$. So the product of the eigenvalues is the determinant.', move: 3 },
      { say: 'The parabola is symmetric about the middle of its zeros, and that is half the trace. So the sum of the eigenvalues is the trace.', move: 3 },
      { say: 'Raise $bc$. The curve sinks and the zeros move apart, as far to the left as to the right: the sum can’t change.', move: 5 },
      { say: 'Any size works alike: $\\lambda = 0$ gives the product, the $\\lambda^{n-1}$ term the sum. Now set the entries. When do the zeros disappear?' },
    ],
    controls: [slider('a', '$a$', -1, 4, 0.1, 1.5, n1), slider('d', '$d$', -1, 4, 0.1, 2.5, n1), slider('b', '$bc$', -3, 3, 0.1, -0.2, n1)],
    draw(g, at, v) {
      const end = at(6), a = mix(2, v.a, end), d = mix(3, v.d, end), bc = mix(2 + 1.7 * Math.sin(Math.PI * at(5)), v.b, end), t = a + d, D = a * d - bc, q = (t * t) / 4 - D, p = (x) => x * x - t * x + D, z = q >= 0 ? [t / 2 - Math.sqrt(q), t / 2 + Math.sqrt(q)] : [];
      g.axes({ step: 1, ystep: 0, o: 0.7, x: [-1.3, 5.3], y: [-2.2, 5.3] }); g.plot((x) => (p(x) > 5.4 || p(x) < -2.25 ? NaN : p(x)), -1.3, 5.3, { c: 'blue', w: 3.5, upto: at(0) }); z.forEach((x) => g.dot([x, 0], { c: 'yellow', r: 7, o: during(at(0), 0.6, 1) }));
      const m = Math.max(at(4), 0); g.line([[t / 2, -2.2], [t / 2, 3.6]], { c: 'pink', dash: true, w: 2, o: m }); g.dot([0, D], { c: 'green', r: 7, o: Math.abs(D) < 5.4 ? at(3) : 0 });
      note(g, `\\lambda^2 - ${n1(t).startsWith('-') ? `(${n1(t)})` : n1(t)}\\lambda ${D < 0 ? '-' : '+'} ${n1(Math.abs(D))}`, 386, 22, 122, { align: 'right', c: 'blue', o: at(1) }); note(g, q >= 0 ? `(${n1(z[0])} - \\lambda)(${n1(z[1])} - \\lambda)` : '\\text{no real zeros}', 386, 48, 138, { align: 'right', c: q >= 0 ? 'yellow' : 'red', o: at(2) });
      note(g, `\\lambda_1\\lambda_2 = \\det A = ${n1(D)}`, 386, 74, 150, { align: 'right', c: 'green', size: 15, o: at(3) }); note(g, `\\lambda_1 + \\lambda_2 = \\operatorname{tr} A = ${n1(t)}`, 386, 100, 150, { align: 'right', c: 'pink', size: 15, o: at(4) });
    },
  },
  24.2: {
    title: 'Counted twice, but only one direction', view: V,
    beats: [
      { say: 'Two matrices with 1.5 twice on the diagonal. First $1.5I$: it stretches every arrow and turns none. Every direction is an eigenvector.', move: 4 },
      { say: 'Now put a 1 in the corner. The diagonal is the same, but almost every arrow is turned.', move: 4 },
      { say: 'Only one line survives. Solve it: $A - 1.5I = \\begin{pmatrix}0 & 1\\\\ 0 & 0\\end{pmatrix}$ forces $y = 0$. One free unknown, one direction.', move: 3 },
      { say: 'The characteristic polynomial is $(1.5 - \\lambda)^2$ in both cases. How often it counts an eigenvalue is the algebraic multiplicity: 2 and 2.' },
      { say: 'The number of independent eigenvectors is the geometric multiplicity: 2 for the first matrix, 1 for the second.' },
      { say: 'It is never larger: $k$ eigenvectors in a basis put $k$ copies of $\\lambda$ on a diagonal, so $(\\lambda_0 - \\lambda)^k$ is a factor. Diagonalising needs them equal every time.' },
      { say: 'Change the corner and the second diagonal entry. When are there two lines, when one, when every line?' },
    ],
    controls: [slider('c', 'corner', -1.5, 1.5, 0.1, 0.6, n1), slider('d', 'second entry', 0.5, 2, 0.1, 0.8, n1)],
    draw(g, at, v) {
      const end = at(6), c = mix(at(1) * (1 - Math.sin(Math.PI * at(4))), v.c, end), d = mix(1.5, v.d, end), s = at(0), M = [mix(1, 1.5, s), c, 0, mix(1, d, s)], one = Math.abs(d - 1.5) < 0.01, all = one && Math.abs(c) < 0.01;
      g.grid(undefined, { c: 'faint', o: 0.4 }); g.grid(M, { c: 'blue', o: 0.2 }); for (let i = 0; i < 12; i++) { const p = ray(30 * i, 1.6), q = ap(M, p), same = Math.abs(area(p, q)) < 0.02; g.line([O, by(3, p)], { c: 'soft', w: 1, dash: true, o: 0.25 }); g.arrow(O, q, { c: same ? 'yellow' : 'pink', w: 3 }); g.dot(p, { c: 'ink', r: 3.5 }); }
      const l = Math.max(at(2), end); if (!all) { through(g, O, [1, 0], { c: 'yellow', w: 2.5, o: l }); if (!one) through(g, O, [c, d - 1.5], { c: 'yellow', w: 2.5, o: l * end }); }
      note(g, mat(M), 14, 30, 90, { t: 44, size: 15 }); note(g, `\\text{algebraic ${one ? '2' : '1 and 1'}}`, 14, 258, 126, { size: 14, t: 22, c: 'blue', o: at(3) }); note(g, `\\text{geometric ${all ? 2 : one ? 1 : '1 and 1'}}`, 14, 281, 126, { size: 14, t: 22, c: 'yellow', o: at(4) }); note(g, one && !all ? '\\text{cannot be diagonalised}' : '\\text{can be diagonalised}', 386, 281, one && !all ? 158 : 138, { size: 14, t: 22, align: 'right', c: one && !all ? 'red' : 'green', o: at(5) });
    },
  },
  24.3: {
    title: 'Fibonacci numbers from two eigenvalues', view: [-1.2, 9.6, -1.7, 6.4],
    beats: [
      { say: 'Fibonacci’s rule: each number is the sum of the two before it. 0, 1, 1, 2, 3, 5, 8, 13. Is there a formula that skips the waiting?' },
      { say: 'Pack two neighbours into an arrow, the newer one first: $\\vec u_k = (F_{k+1}, F_k)$. Then one step is a matrix: $\\vec u_{k+1} = \\begin{pmatrix}1 & 1\\\\ 1 & 0\\end{pmatrix}\\vec u_k$.', move: 5 },
      { say: 'The tips jump from side to side but close in on a line. That suggests eigenvectors.', move: 3 },
      { say: '$\\lambda^2 - \\lambda - 1 = 0$ gives $\\varphi \\approx 1.618$ and $\\psi \\approx -0.618$. For each one, $(\\lambda, 1)$ is an eigenvector.', move: 4 },
      { say: 'Split the start $(1, 0)$ into the two directions. One part grows by 1.618 a step. The other flips over and shrinks away.', move: 6 },
      { say: 'So $F_k = \\frac{1}{\\sqrt5}(\\varphi^k - \\psi^k)$. The second part is always under a half, so $F_k$ is just $\\varphi^k / \\sqrt5$ rounded. Neighbours tend to the ratio $\\varphi$.' },
      { say: 'Choose the step and the start. Does the ratio still tend to 1.618?' },
    ],
    controls: [slider('k', 'step', 0, 5, 1, 4), slider('b', 'second start value', -0.6, 1, 0.1, 0.5, n1)],
    draw(g, at, v) {
      const end = at(6), s0 = [1, mix(0, v.b, end)], U = [s0]; for (let i = 0; i < 6; i++) U.push([U[i][0] + U[i][1], U[i][0]]); const n = end > 0.5 ? v.k : at(4) > 0 ? 5 * during(at(4), 0.25, 1) : 5 * at(1), K = Math.floor(n + 1e-9), f = n - K, a = s0[0] / Math.sqrt(5) - (-1 / PHI) * (s0[1] / Math.sqrt(5)), b = s0[1] - a;
      g.axes({ step: 1, o: 0.55, x: [-0.9, 9.4], y: [-1.5, 5.4] }); const l = at(3); through(g, O, [PHI, 1], { c: 'green', w: 2.5, o: Math.max(0.5 * at(2), l) }); through(g, O, [-1 / PHI, 1], { c: 'pink', w: 2.5, o: l });
      const last = end > 0.5 ? K : at(4) > 0 ? K : Math.floor(5 * at(1) + 1e-9); if (at(1) > 0) { for (let i = 0; i < last; i++) g.line([U[i], U[i + 1]], { c: 'soft', w: 1.2, dash: true, o: 0.8 }); if (f > 0 && at(4) === 0) g.line([U[K], mix(U[K], U[K + 1], f)], { c: 'soft', w: 1.2, dash: true }); for (let i = 0; i <= last; i++) { g.dot(U[i], { c: 'yellow', r: 6 }); if (end === 0 && at(4) === 0 && i > 1) g.text(`(${U[i][0]}, ${U[i][1]})`, U[i], { dy: 16, dx: 10, size: 12, c: 'soft' }); } }
      const p = Math.max(at(4), end); if (p > 0) { const w = by(a * PHI ** K, [PHI, 1]), q = by(b * (-1 / PHI) ** K, [-1 / PHI, 1]); g.arrow(O, w, { c: 'green', w: 5, o: p }); g.arrow(w, add(w, q), { c: 'pink', w: 4, o: p }); }
      const list = [0, 1, 1, 2, 3, 5, 8, 13]; list.forEach((x, i) => { hud(g); g.text(String(x), [30 + 30 * i, 24], { size: 17, o: during(at(0), i / 9, (i + 2) / 9) * (1 - Math.min(1, 3 * at(1))) }); }); const w = U[K]; note(g, `\\frac{${n1(w[0])}}{${n1(w[1])}} = {${Math.abs(w[1]) < 0.01 ? '\\text{none}' : n2(w[0] / w[1])}}`, 66, 30, 96, { t: 40, c: 'yellow', o: at(5) }); note(g, '\\varphi \\approx 1.618', 386, 278, 100, { align: 'right', c: 'green', size: 15, o: l }); note(g, '\\psi \\approx -0.618', 90, 278, 110, { c: 'pink', size: 15, o: l });
    },
  },
  25.2: {
    title: 'Four kinds of flow', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'The eigenvalues of $A$ decide what the current $\\vec u\' = A\\vec u$ looks like. Both negative: every path runs in to the centre. A stable node.', move: 5 },
      { say: 'One positive, one negative: paths come in along one line and are swept out along the other. A saddle. Only leaves exactly on the first line ever arrive.', move: 5 },
      { say: 'Complex eigenvalues $\\alpha \\pm i\\beta$ mean turning, since $e^{(\\alpha + i\\beta)t}$ goes round at rate $\\beta$. With $\\alpha < 0$ it spirals in.', move: 5 },
      { say: 'With $\\alpha = 0$ nothing pulls in or out: closed loops, a centre. With $\\alpha > 0$ it spirals out.', move: 5 },
      { say: 'All of this can be read off trace and determinant. The product is the determinant: below 0 the signs differ, so it is a saddle.', move: 4 },
      { say: 'Above the parabola $\\det = \\frac14\\operatorname{tr}^2$ the roots are complex. Left of the middle, trace below 0, everything decays: stable.', move: 5 },
      { say: 'Move the point on the map. Which regions have every leaf coming home?' },
    ],
    controls: [slider('t', 'trace', -2, 2, 0.1, 1, n1), slider('d', 'determinant', -1.5, 2.5, 0.1, 0.5, n1)],
    draw(g, at, v) {
      const end = at(6), P = [[-1.8, 0.45], [0, -1], [-0.6, 1.6], [0, 1.6], [0.6, -0.9], [-1.4, 1.5]]; let w = P[0]; for (let i = 1; i < 6; i++) w = mix(w, P[i], during(at(i), 0, 0.35)); w = mix(w, [v.t, v.d], end); const h = w[0] / 2, q = h * h - w[1], cur = [0, 1, 2, 3, 4, 5, 6].filter((i) => at(i) > 0).pop() ?? 0, go = during(at(cur), 0.3, 1);
      g.panel([0, 0, 262, 300], [-3, 3, -3.43, 3.43], () => { for (let i = 0; i < 12; i++) { const p = ray(30 * i + 15, 1.7), pts = []; for (let k = -40; k <= 40; k++) { const z = flow(h, q, k / 10, p); if (len(z) < 12) pts.push(z); } g.line(pts, { c: 'blue', w: 1.6, o: 0.55 }); const e = flow(h, q, 0.05, p); g.arrow(p, add(p, by(0.3 / (len(sub(e, p)) || 1), sub(e, p))), { c: 'blue', w: 2.5 }); const d = flow(h, q, 2.6 * go - 0.5, p); if (i % 3 === 0) g.dot(d, { c: 'yellow', r: 6 }); }
        if (q > 0.001) { const r = Math.sqrt(q); for (const s of [1, -1]) through(g, O, [s * r, 1], { c: h + s * r < 0 ? 'green' : 'pink', w: 2.5 }); } g.dot(O, { c: 'ink', r: 4 }); }, false);
      const m = Math.max(at(4), 0); g.panel([274, 60, 116, 150], [-2.2, 2.2, -1.7, 2.7], () => { g.rect(-2.2, -1.7, 4.4, 1.7, { c: 'pink', w: 0, fill: 0.2, o: m }); g.area((x) => 2.7, -2.2, 0, { c: 'green', base: (x) => Math.min(2.7, 0), fill: 0.18, o: at(5) }); g.line([[-2.2, 0], [2.2, 0]], { c: 'soft', w: 1.5, o: m }); g.line([[0, -1.7], [0, 2.7]], { c: 'soft', w: 1.5, o: m }); g.plot((x) => (x * x) / 4, -2.2, 2.2, { c: 'ink', w: 2, upto: Math.max(at(5), 0) }); g.dot(w, { c: 'yellow', r: 7, o: m }); }); hud(g); g.text('trace →', [332, 222], { size: 12, c: 'soft', o: m }); g.text('determinant ↑', [332, 48], { size: 12, c: 'soft', o: m });
      const name = w[1] < -0.01 ? 'saddle' : Math.abs(w[1]) <= 0.01 ? 'a line of rest points' : q < -0.001 ? (Math.abs(h) < 0.01 ? 'centre' : h < 0 ? 'spiral in' : 'spiral out') : h < 0 ? 'stable node' : 'unstable node', r = Math.sqrt(Math.abs(q)); words(g, name, 270, 252, { size: 14, c: 'yellow' }); note(g, q >= 0 ? `${n1(h - r)},\\ ${n1(h + r)}` : `${n1(h)} \\pm ${n1(r)}i`, 275, 278, 110, { size: 15 });
    },
  },
  25.3: {
    title: 'Where the extra t comes from', view: [-0.4, 8.4, -0.55, 2.2], stretch: true,
    beats: [
      { say: 'Two different rates, two different solutions: $e^{-0.4t}$ in green and $e^{-1.2t}$ in pink. Mixes of them can meet any starting position and speed.', move: 4 },
      { say: 'Let the rates come together. The two curves become one, and one curve can’t meet two starting conditions. A solution has gone missing.', move: 5 },
      { say: 'Where did it go? Take the difference of the two, divided by the gap between the rates. For every gap this is a mix, so it is a solution.', move: 4 },
      { say: 'Close the gap again and this one doesn’t collapse. It settles on $t\\,e^{\\lambda t}$, the slope of $e^{\\lambda t}$ as $\\lambda$ changes.', move: 5 },
      { say: 'The matrix says the same. Write $A = \\lambda I + N$ with $N^2 = 0$. The series stops after two terms: $e^{At} = e^{\\lambda t}(I + tN)$.' },
      { say: 'For $\\lambda < 0$ it rises first and then dies: the exponential beats $t$ in the end. Longer chains bring $\\frac{t^2}2$ and so on.' },
      { say: 'Set the middle rate and the gap. How much does the curve care about a small gap?' },
    ],
    controls: [slider('l', 'rate', -1.2, 0.05, 0.05, -0.5, n2), slider('d', 'gap', 0, 1, 0.05, 0.6, n2)],
    draw(g, at, v) {
      const end = at(6), l = mix(-0.8, v.l, end), gap = mix(mix(mix(0.8, 0, at(1)), 0.8, during(at(2), 0, 0.5)) * (1 - at(3)), v.d, end), a = l + gap / 2, b = l - gap / 2, d = (t) => (gap < 1e-4 ? t * Math.exp(l * t) : (Math.exp(a * t) - Math.exp(b * t)) / gap), cut = (f) => (t) => (f(t) > 2.2 ? NaN : f(t));
      g.axes({ step: 1, ystep: 1, o: 0.7, x: [0, 8.2], y: [0, 2.1] }); g.plot(cut((t) => Math.exp(a * t)), 0, 8.2, { c: 'green', w: 3, upto: at(0) }); g.plot(cut((t) => Math.exp(b * t)), 0, 8.2, { c: 'pink', w: gap < 0.01 ? 1.5 : 3, upto: at(0) }); g.plot(cut((t) => t * Math.exp(l * t)), 0, 8.2, { c: 'ink', w: 1.5, dash: true, o: at(3) }); g.plot(cut(d), 0, 8.2, { c: 'yellow', w: 4, upto: during(at(2), 0.4, 1), o: at(2) > 0 ? 1 : 0 });
      note(g, `e^{${n2(a)}t},\\ e^{${n2(b)}t}`, 386, 24, 140, { align: 'right', o: at(0) }); note(g, `\\frac{e^{${n2(a)}t} - e^{${n2(b)}t}}{${gap < 0.005 ? '\\to 0' : n2(gap)}}`, 386, 62, 150, { align: 'right', t: 44, c: 'yellow', o: at(2) }); note(g, 't\\,e^{\\lambda t}', 386, 98, 60, { align: 'right', o: at(3) }); note(g, 'e^{At} = e^{\\lambda t}\\begin{pmatrix}1 & t\\\\ 0 & 1\\end{pmatrix}', 386, 136, 150, { t: 44, align: 'right', c: 'blue', size: 15, o: at(4) }); g.view([-0.4, 8.4, -0.55, 2.2], true); if (l < -0.05) g.dot([-1 / l, d(-1 / l)], { c: 'red', r: 5, o: during2(at, 5, 6) * (at(5) > 0 ? 1 : 0) });
    },
  },
  26.2: {
    title: 'Why a symmetric matrix has real eigenvalues', view: [-3.2, 6.8, -3.75, 3.75],
    beats: [
      { say: 'Could a real symmetric matrix have a complex eigenvalue? Suppose $A\\vec x = \\lambda\\vec x$, where the entries of $\\vec x$ may be complex. Two of them, drawn as arrows.' },
      { say: 'Look at one number: $s = \\bar x^{\\mathsf T}A\\vec x$. Its diagonal parts are $a|x_1|^2$ and $d|x_2|^2$. Those are real: they lie on the horizontal axis.', move: 4 },
      { say: 'The corners give $b\\,\\bar x_1x_2$ and $b\\,\\bar x_2x_1$. These two are mirror images in the axis: conjugates of one another.', move: 5 },
      { say: 'Lay them end to end after the real part. What one climbs, the other drops. So $s$ is real, whatever $\\vec x$ is.', move: 4 },
      { say: 'But $A\\vec x = \\lambda\\vec x$, so also $s = \\lambda(|x_1|^2 + |x_2|^2)$. A real number divided by a positive one: $\\lambda$ is real.' },
      { say: 'If the corners differ, the mirror breaks and $s$ can leave the axis. Complex corners work too if they are conjugates of each other: that is what Hermitian means.', move: 5 },
      { say: 'Change the angle between the entries and the two corners. When is $s$ on the axis for every angle?' },
    ],
    controls: [slider('t', 'angle', 0, 360, 5, 130, deg), slider('b', 'corner', -1.5, 1.5, 0.1, 1.2, n1), slider('c', 'other corner', -1.5, 1.5, 0.1, 1.2, n1)],
    draw(g, at, v) {
      const end = at(6), x1 = ray(20, 1.2), x2 = ray(20 + mix(70, v.t, end), 1.4), b = mix(1.2, v.b, end), c = mix(1.2 - 1.5 * at(5), v.c, end), a = 0.9, d = 0.6, cj = ([p, q]) => [p, -q], cm = ([p, q], [r, s]) => [p * r - q * s, p * s + q * r], P = by(b, cm(cj(x1), x2)), Q = by(c, cm(cj(x2), x1)), r1 = a * 1.44, r2 = d * 1.96;
      g.axes({ step: 1, o: 0.6, x: [-3, 5.8], y: [-3, 3] }); const f = 1 - 0.75 * Math.min(1, at(1) * 2); g.arrow(O, x1, { c: 'green', w: 4, upto: at(0), o: f }); g.arrow(O, x2, { c: 'pink', w: 4, upto: at(0), o: f }); g.tex('x_1', x1, { c: 'green', dx: 12, o: at(0) * f }); g.tex('x_2', x2, { c: 'pink', dy: -14, o: at(0) * f });
      const k = Math.max(at(3), 0), R = [r1 + r2, 0]; g.arrow(O, [r1, 0], { c: 'green', w: 6, upto: during(at(1), 0, 0.5) }); if (at(1) > 0.5) g.arrow([r1, 0], [mix(r1, r1 + r2, during(at(1), 0.5, 1)), 0], { c: 'pink', w: 6 }); const p0 = by(k, R), q0 = by(k, add(R, P)); g.arrow(p0, add(p0, P), { c: 'blue', w: 4, upto: during(at(2), 0, 0.5) }); g.arrow(q0, add(q0, Q), { c: 'yellow', w: 4, upto: during(at(2), 0.5, 1) }); const s = add(add(R, P), Q), ok = Math.abs(s[1]) < 0.01; g.dot(s, { c: ok ? 'ink' : 'red', r: 7, o: during(k, 0.9, 1) });
      note(g, `\\begin{pmatrix}0.9 & ${n1(b)}\\\\ ${n1(c)} & 0.6\\end{pmatrix}`, 14, 30, 110, { t: 44, size: 15, o: at(1) }); note(g, `s = {${n1(s[0])}} ${s[1] < -0.04 ? '-' : '+'} {${n1(Math.abs(s[1]))}}i`, 386, 24, 120, { align: 'right', c: ok ? 'ink' : 'red', o: k }); note(g, `\\lambda = \\dfrac{s}{|x_1|^2 + |x_2|^2}`, 386, 268, 130, { align: 'right', t: 44, size: 15, c: 'yellow', o: during2(at, 4, 5) });
    },
  },
  27.2: {
    title: 'Why the corner determinants are enough', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A symmetric 3 by 3 matrix, and its three corner squares, each starting at the top left. Their determinants are $D_1, D_2, D_3$.', move: 4 },
      { say: 'Eliminate downwards. Rows only ever use rows above them, so each corner square is reduced by itself, as if the rest weren’t there.', move: 5 },
      { say: 'So $D_k$ is the product of the first $k$ pivots. The pivots are the ratios $D_1$, $\\frac{D_2}{D_1}$, $\\frac{D_3}{D_2}$.', move: 4 },
      { say: 'All $D_k$ positive means all pivots positive, and the other way round. And all pivots positive is the same as positive definite.' },
      { say: 'Lower the last entry. $D_1$ and $D_2$ don’t notice. When $D_3$ reaches 0 the matrix is only semidefinite, and below that it is indefinite.', move: 5 },
      { say: 'Checking $\\det A > 0$ alone is not enough: $-I$ in the plane has determinant 1. For negative definite the signs go $-, +, -$.' },
      { say: 'Change two entries. Which pivot turns first?' },
    ],
    controls: [slider('b', 'entry b', -2.5, 2.5, 0.1, -1.6, n1), slider('c', 'last entry', -1, 3, 0.1, 1.6, n1)],
    draw(g, at, v) {
      const end = at(6), b = mix(-1, v.b, end), c = mix(2 - 2 * at(4) * (1 - at(5)), v.c, end), A = [[2, b, 0], [b, 2, -1], [0, -1, c]], D = [2, 4 - b * b, c * (4 - b * b) - 2], p = [2, D[1] / 2, Math.abs(D[1]) < 0.02 ? NaN : D[2] / D[1]], X = 30, Y = 50, W = 52, e = at(1), U = A.map((r) => [...r]), k1 = b / 2, k2 = -1 / (p[1] || 1); U[1] = U[1].map((x, j) => x - during(e, 0, 0.5) * k1 * U[0][j]); U[2] = U[2].map((x, j) => x - during(e, 0.5, 1) * k2 * (A[1][j] - k1 * A[0][j]));
      sheet(g, end > 0 ? A : U, X, Y, { w: W, t: W, size: 18, each: (i, j) => ({ c: end === 0 && e >= 1 && i === j ? 'yellow' : 'ink' }) }); [0, 1, 2].forEach((k) => { const o = during(at(0), k / 3, (k + 1) / 3), n = D[k]; g.rect(X + 1, Y + 1, W * (k + 1) - 3, W * (k + 1) - 3, { c: ['green', 'pink', 'blue'][k], w: 2.5, fill: 0.06, o }); void n; });
      hud(g); [0, 1, 2].forEach((k) => { const y = 70 + 46 * k; g.tex(`D_${k + 1} = {${n2(D[k])}}`, [204, y], { align: 'left', c: D[k] > 0.005 ? ['green', 'pink', 'blue'][k] : 'red', o: during(at(0), k / 3, (k + 1) / 3) }); g.tex(Number.isNaN(p[k]) ? '\\text{no pivot}' : `\\text{pivot } {${n2(p[k])}}`, [310, y], { align: 'left', size: 14, c: p[k] > 0.005 ? 'yellow' : 'red', o: at(2) }); });
      const good = D.every((x) => x > 0.005), semi = D[0] > 0 && D[1] > 0.005 && Math.abs(D[2]) < 0.01; g.text(good ? 'positive definite' : semi ? 'semidefinite' : 'not positive definite', [30, 240], { align: 'left', size: 16, c: good ? 'green' : 'red', o: at(3) * (1 - (at(5) > 0 && end === 0 ? 1 : 0)) }); g.tex('\\begin{pmatrix}-1 & 0\\\\ 0 & -1\\end{pmatrix}:\\ D_1 = -1,\\ D_2 = 1', [30, 252], { align: 'left', size: 15, c: 'red', o: during2(at, 5, 6) });
    },
  },
  27.3: {
    title: 'The square root of a matrix', view: [-2.4, 5.2, -2.6, 3.1],
    beats: [
      { say: 'A positive number is a square: $4 = 2^2$. Can a positive definite $A = \\begin{pmatrix}4 & 2\\\\ 2 & 5\\end{pmatrix}$ be written as $R^{\\mathsf T}R$?' },
      { say: 'The entries of $R^{\\mathsf T}R$ are dot products of the columns of $R$. So we look for two arrows with $\\vec r_1 \\cdot \\vec r_1 = 4$. Lay the first along the axis: $(2, 0)$.', move: 4 },
      { say: 'Next $\\vec r_1 \\cdot \\vec r_2 = 2$. That leaves a line square to $\\vec r_1$: the first entry of $\\vec r_2$ must be $\\frac22 = 1$.', move: 4 },
      { say: 'Last $\\vec r_2 \\cdot \\vec r_2 = 5$: a circle of radius $\\sqrt5$. It cuts the line at height $\\sqrt{5 - 1} = 2$. So $R = \\begin{pmatrix}2 & 1\\\\ 0 & 2\\end{pmatrix}$.', move: 5 },
      { say: 'Under that root is $5 - \\frac{2^2}{4} = 4$, the second pivot. The circle reaches the line exactly when the pivot is positive.' },
      { say: 'So Cholesky doubles as a test: if a root of a negative number turns up, $A$ was not positive definite. It costs half of LU.', move: 5 },
      { say: 'And $\\vec x \\cdot A\\vec x = \\|R\\vec x\\|^2$, a sum of squares. Change $b$ and $c$. When does the circle miss the line?' },
    ],
    controls: [slider('b', '$b$', -4, 4, 0.1, 3, n1), slider('c', '$c$', 0.5, 6, 0.1, 4, n1)],
    draw(g, at, v) {
      const end = at(6), miss = Math.sin(Math.PI * at(5)), b = mix(2, v.b, end), c = mix(5 - 4.6 * miss, v.c, end), x = b / 2, h2 = c - x * x, ok = h2 > 0.001, r2 = [x, ok ? Math.sqrt(h2) : 0];
      g.axes({ step: 1, o: 0.55, x: [-2.3, 5.1], y: [-2.5, 3] }); g.line([[x, -2.5], [x, 3]], { c: 'pink', w: 2, dash: true, o: at(2) }); g.circle(O, Math.sqrt(c), { c: ok ? 'blue' : 'red', w: 2, to: 360 * during(at(3), 0, 0.6), o: at(3) > 0 ? 1 : 0 }); g.arrow(O, [2, 0], { c: 'green', w: 5, upto: at(1) }); if (ok) { g.line([[x, 0], r2], { c: 'yellow', w: 4, o: during(at(3), 0.7, 1) }); g.arrow(O, r2, { c: 'pink', w: 5, upto: during(at(3), 0.5, 1) }); }
      note(g, `A = \\begin{pmatrix}4 & ${n1(b)}\\\\ ${n1(b)} & ${n1(c)}\\end{pmatrix}`, 386, 34, 130, { align: 'right', t: 44, o: at(0) }); note(g, ok ? `R = \\begin{pmatrix}2 & ${n1(x)}\\\\ 0 & ${plain(r2[1])}\\end{pmatrix}` : '\\text{no such } R', 386, 90, 130, { align: 'right', t: 44, c: ok ? 'yellow' : 'red', o: during(at(3), 0.6, 1) }); note(g, `${n1(c)} - \\tfrac{(${n1(b)})^2}{4} = {${n2(h2)}}`, 386, 270, 160, { align: 'right', t: 30, size: 15, c: ok ? 'yellow' : 'red', o: at(4) });
    },
  },
  28.2: {
    title: 'Chains of any length', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'One eigenvalue $\\lambda$, counted five times. Each dot is a basis vector, and $N = A - \\lambda I$ moves it one step down its column. From the bottom it falls to $\\vec 0$.', move: 5 },
      { say: 'The bottom dots are the eigenvectors, since $N$ sends them to $\\vec 0$. So there are as many chains as independent eigenvectors: here 2.', move: 3 },
      { say: 'Two steps wipe out the bottom two rows, three steps everything. So the nullspaces of $N, N^2, N^3$ have dimensions 2, 4, 5.', move: 6 },
      { say: 'Turn it round. From 2, 4, 5 the steps are 2, 2, 1: the rows of dots. That fixes the chains: lengths 3 and 2. Counting ranks is enough.' },
      { say: 'In this basis the matrix has a block for each chain: $\\lambda$ on the diagonal and a 1 above it, where a dot moves down to its neighbour.', move: 4 },
      { say: 'Jordan’s theorem: such chains always exist. Start with a vector that lasts longest, push it down, then fill up what the chain misses, row by row.', move: 5 },
      { say: 'Choose a pattern and a power. The dots below the line are what $N^k$ sends to $\\vec 0$.' },
    ],
    controls: [slider('s', 'pattern', 1, 5, 1, 2), slider('k', 'power k', 0, 4, 1, 1)],
    draw(g, at, v) {
      const end = at(6), ALL = [[3, 2], [4, 1], [3, 1, 1], [2, 2, 1], [5]], ch = ALL[end > 0.5 ? v.s - 1 : 0], k = end > 0.5 ? v.k : at(2) > 0 ? 3 * at(2) : 0, X = (i) => 46 + 40 * i, Y = (j) => 222 - 38 * j, cs = ['green', 'pink', 'blue'], fall = at(0) < 1 ? during(at(0), 0.35, 0.95) : 0, fill = at(5) > 0 && end === 0 ? at(5) : 1; let n = 0; const total = ch.reduce((a, b) => a + b, 0);
      g.line([[20, 246], [170, 246]], { c: 'soft', w: 1.5 }); g.tex('\\vec 0', [30, 262], { c: 'soft' }); ch.forEach((t, i) => { for (let j = 0; j < t; j++) { const o = during(fill, (n + (t - 1 - j)) / (total + 1), (n + (t - 1 - j) + 1.5) / (total + 1)), dead = j < k - 0.001; if (j) g.line([[X(i), Y(j) + 10], [X(i), Y(j - 1) - 10]], { c: 'soft', w: 1.5, o }); g.dot([X(i), Y(j)], { c: cs[i], r: 9, o: o * (dead && at(3) === 0 && end === 0 ? 0.3 : 1) }); if (fall > 0) g.dot([X(i), Y(j) + 38 * fall], { c: 'yellow', r: 5, o: 1 - (j ? 0 : fall) }); if (j === 0) g.circle([X(i), Y(j)], 14, { c: 'yellow', w: 2, o: during2(at, 1, 2) }); } n += t; });
      const l = Math.max(during2(at, 2, 3), end); if (l > 0 && k > 0) g.line([[20, Y(k) + 19], [170, Y(k) + 19]], { c: 'red', w: 2, dash: true, o: l }); const N = (q) => ch.reduce((a, t) => a + Math.min(t, q), 0), mx = Math.max(...ch), kk = end > 0.5 ? v.k : Math.round(k); g.text(end > 0.5 ? `power ${v.k} kills ${N(v.k)} of 5` : `power ${kk} kills ${N(kk)} of 5`, [20, 284], { align: 'left', size: 14, c: 'red', o: l }); g.tex(`\\dim: ${Array.from({ length: mx }, (_, i) => N(i + 1)).join(', ')}`, [24, 24], { align: 'left', size: 15, o: Math.max(at(3), 0) }); g.tex(`\\text{steps: } ${Array.from({ length: mx }, (_, i) => N(i + 1) - N(i)).join(', ')}`, [24, 44], { align: 'left', size: 15, c: 'yellow', o: Math.max(at(3), 0) });
      const J = Array.from({ length: 5 }, () => Array(5).fill('')), own = []; let s = 0; ch.forEach((t, i) => { for (let j = 0; j < t; j++) { J[s + j][s + j] = 'λ'; own[s + j] = i; if (j) J[s + j - 1][s + j] = '1'; } s += t; }); sheet(g, J.map((r, i) => r.map((x, j) => (x === '' ? '0' : x) + (i < 0 ? j : ''))), 206, 66, { w: 34, t: 32, size: 16, o: at(4), each: (i, j) => ({ c: J[i][j] ? cs[own[i]] : 'soft', o: J[i][j] ? 1 : 0.4, fill: own[i] === own[j] ? cs[own[i]] : null, deep: 0.13 }) });
    },
  },
  29.2: {
    title: 'A whole SVD, worked by hand', view: [-8.6, 5.6, -5.3, 5.3],
    beats: [
      { say: 'Take $A = \\begin{pmatrix}3 & 4\\\\ 0 & 5\\end{pmatrix}$. We want input directions $\\vec v$ whose images stay square, the stretches $\\sigma$, and the output directions $\\vec u$.' },
      { say: 'The input directions are the eigenvectors of $A^{\\mathsf T}A = \\begin{pmatrix}9 & 12\\\\ 12 & 41\\end{pmatrix}$. Its eigenvalues are 45 and 5: sum 50, product 225.' },
      { say: 'Solve for the eigenvectors. For 45: $-36x + 12y = 0$, so $\\vec v_1 = \\frac{1}{\\sqrt{10}}(1, 3)$. For 5: $\\vec v_2 = \\frac{1}{\\sqrt{10}}(3, -1)$.', move: 4 },
      { say: 'Send $\\vec v_1$ through: $A\\vec v_1 = \\frac{1}{\\sqrt{10}}(15, 15)$. Its length is $\\sigma_1 = \\sqrt{45}$. Divide by it: $\\vec u_1 = \\frac{1}{\\sqrt2}(1, 1)$.', move: 5 },
      { say: 'And $A\\vec v_2 = \\frac{1}{\\sqrt{10}}(5, -5)$, of length $\\sigma_2 = \\sqrt5$. So $\\vec u_2 = \\frac{1}{\\sqrt2}(1, -1)$.', move: 4 },
      { say: 'The images had to be square: $A\\vec v_1 \\cdot A\\vec v_2 = \\vec v_1 \\cdot A^{\\mathsf T}A\\vec v_2 = 5\\,\\vec v_1 \\cdot \\vec v_2 = 0$.' },
      { say: 'Together $AV = U\\Sigma$, so $A = U\\Sigma V^{\\mathsf T}$. Turn a unit arrow: its image runs round an ellipse with half-axes $\\sigma_1\\vec u_1$ and $\\sigma_2\\vec u_2$.' },
    ],
    controls: [slider('t', 'angle', 0, 360, 1, 100, deg)],
    draw(g, at, v) {
      const end = at(6), A = [3, 4, 0, 5], s10 = Math.sqrt(10), v1 = [1 / s10, 3 / s10], v2 = [3 / s10, -1 / s10], a1 = ap(A, v1), a2 = ap(A, v2), u1 = by(1 / Math.sqrt(45), a1), u2 = by(1 / Math.sqrt(5), a2);
      g.axes({ step: 1, o: 0.45, x: [-5.2, 5.4], y: [-5.1, 5.1] }); g.circle(O, 1, { c: 'ink', w: 1.5, o: 0.7 }); const e = Math.max(at(0) * 0.35, 0.8 * end); g.line(Array.from({ length: 91 }, (_, i) => ap(A, ray(4 * i))), { c: 'blue', w: 2, upto: at(0), o: e });
      if (end > 0) { const x = ray(v.t); g.arrow(O, ap(A, x), { c: 'yellow', w: 4, o: end }); g.arrow(O, x, { c: 'ink', w: 3, o: end }); } g.arrow(O, a1, { c: 'green', w: 4, upto: during(at(3), 0, 0.7), o: at(3) > 0 ? 0.65 : 0 }); g.arrow(O, a2, { c: 'pink', w: 4, upto: during(at(4), 0, 0.7), o: at(4) > 0 ? 0.65 : 0 }); g.arrow(O, u1, { c: 'green', w: 5, o: during(at(3), 0.7, 1) }); g.arrow(O, u2, { c: 'pink', w: 5, o: during(at(4), 0.7, 1) }); g.arrow(O, v1, { c: 'green', w: 5, upto: during(at(2), 0, 0.5) }); g.arrow(O, v2, { c: 'pink', w: 5, upto: during(at(2), 0.5, 1) });
      const sq = by(0.5, u1), sr = by(0.5, u2); g.line([sq, add(sq, sr), sr], { c: 'ink', w: 1.5, o: at(5) });
      note(g, 'A^{\\mathsf T}A = \\begin{pmatrix}9 & 12\\\\ 12 & 41\\end{pmatrix}', 14, 32, 146, { t: 44, size: 15, o: at(1) }); note(g, '45,\\ 5', 14, 66, 60, { size: 15, c: 'yellow', o: at(1) }); note(g, '\\sigma_1 \\approx 6.71', 14, 92, 100, { c: 'green', size: 15, o: at(3) }); note(g, '\\sigma_2 \\approx 2.24', 14, 116, 100, { c: 'pink', size: 15, o: at(4) }); note(g, end > 0 ? `\\text{length } {${n2(len(ap(A, ray(v.t))))}}` : 'A = U\\Sigma V^{\\mathsf T}', 14, 142, 106, { size: 15, c: 'yellow', o: at(5) });
    },
  },
  29.3: {
    title: 'The SVD fills all four rooms, and walks back', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A matrix of rank 1. On the left its inputs, on the right its outputs. The SVD gives a square pair of directions on each side.', move: 4 },
      { say: '$\\vec v_1$ goes to $\\sigma_1\\vec u_1$. So $\\vec v_1$ spans the row space and $\\vec u_1$ the column space: the directions with $\\sigma > 0$.', move: 4 },
      { say: '$\\vec v_2$ goes to $\\vec 0$: it spans the nullspace. And $\\vec u_2$ is never reached: it spans the left nullspace. All four spaces from one factorisation.', move: 4 },
      { say: 'Now go backwards. A target $\\vec b$ may lie off the column space. First drop it onto $\\vec u_1$: that is the nearest reachable point.', move: 4 },
      { say: 'Then undo the stretch: divide by $\\sigma_1$ and lay the result along $\\vec v_1$. That is $\\vec x^+ = A^+\\vec b$, with $A^+ = V\\Sigma^+U^{\\mathsf T}$.', move: 4 },
      { say: 'All other best inputs differ by something in the nullspace, square to $\\vec x^+$. So $\\vec x^+$ is the shortest of them.', move: 4 },
      { say: 'Move $\\vec b$, and add some nullspace to the answer. What changes on the right?' },
    ],
    controls: [slider('b', 'target angle', 0, 360, 1, 95, deg), slider('n', 'nullspace part', -1.5, 1.5, 0.1, 0.8, n1)],
    draw(g, at, v) {
      const end = at(6), s = 1.6, v1 = ray(30), v2 = ray(120), u1 = ray(60), u2 = ray(150), b = mix(ray(100, 2.1), ray(v.b, 2.1), end), c = b[0] * u1[0] + b[1] * u1[1], p = by(c, u1), xp = by(c / s, v1), nn = mix(1.2 * Math.sin(Math.PI * at(5)) + 0.9 * at(5) * (1 - end), v.n, end), x = add(xp, by(nn, v2)), B = [-2.5, 2.5, -2.8, 2.8];
      g.panel([4, 30, 192, 215], B, () => { g.rect(-2.5, -2.8, 5, 5.6, { c: 'faint', w: 1.5, fill: 0.15 }); through(g, O, v1, { c: 'green', w: 2, o: at(1) }); through(g, O, v2, { c: 'pink', w: 2, o: at(2) }); g.arrow(O, v1, { c: 'green', w: 5, upto: at(0) }); g.arrow(O, v2, { c: 'pink', w: 5, upto: at(0) }); through(g, xp, v2, { c: 'yellow', w: 1.5, dash: true, o: at(5) }); g.arrow(O, xp, { c: 'yellow', w: 4, upto: at(4) }); if (at(5) > 0) { g.arrow(O, x, { c: 'ink', w: 3, o: at(5) }); g.dot(x, { c: 'ink', r: 5, o: at(5) }); } }, false);
      g.panel([204, 30, 192, 215], B, () => { g.rect(-2.5, -2.8, 5, 5.6, { c: 'faint', w: 1.5, fill: 0.15 }); through(g, O, u1, { c: 'green', w: 2, o: at(1) }); through(g, O, u2, { c: 'pink', w: 2, o: at(2) }); g.arrow(O, by(s, u1), { c: 'green', w: 5, upto: at(1), o: 0.6 }); g.arrow(O, u1, { c: 'green', w: 5, upto: at(0) }); g.arrow(O, u2, { c: 'pink', w: 5, upto: at(0) }); g.arrow(O, b, { c: 'blue', w: 4, upto: during(at(3), 0, 0.5) }); g.line([b, p], { c: 'red', w: 2.5, dash: true, upto: during(at(3), 0.5, 1) }); g.dot(p, { c: 'yellow', r: 7, o: during(at(3), 0.8, 1) }); }, false);
      words(g, 'inputs', 12, 18, { c: 'soft' }); words(g, 'outputs', 212, 18, { c: 'soft' }); words(g, 'row space', 12, 262, { c: 'green', o: at(1) }); words(g, 'nullspace', 92, 262, { c: 'pink', o: at(2) }); words(g, 'column space', 212, 262, { c: 'green', o: at(1) }); words(g, 'left nullspace', 298, 262, { size: 13, c: 'pink', o: at(2) }); g.tex(`\\|\\vec x^+\\| = {${n2(Math.abs(c / s))}}`, [12, 284], { align: 'left', size: 15, c: 'yellow', o: at(4) }); g.tex(`\\|\\vec x\\| = {${n2(len(x))}}`, [120, 284], { align: 'left', size: 15, o: at(5) });
    },
  },
  29.4: {
    title: 'A picture in layers', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'A picture is a table of numbers, so it has an SVD: $A = \\sigma_1\\vec u_1\\vec v_1^{\\mathsf T} + \\sigma_2\\vec u_2\\vec v_2^{\\mathsf T} + \\cdots$. Each term is a layer of rank 1.' },
      { say: 'Here is the first layer alone. Every row is a multiple of one row: one brightness pattern across, one down.', move: 4 },
      { say: 'Add the second and the third. Each layer mends the biggest part of what is still wrong, shown on the right.', move: 6 },
      { say: 'The layers are perpendicular to one another as lists of numbers. So by Pythagoras, what is left has squared size $\\sigma_{k+1}^2 + \\sigma_{k+2}^2 + \\cdots$', move: 3 },
      { say: 'Eckart and Young: no table of rank $k$ is nearer. Any rank-$k$ table sends some mix of $\\vec v_1, \\dots, \\vec v_{k+1}$ to $\\vec 0$, but $A$ stretches it by at least $\\sigma_{k+1}$.' },
      { say: 'A layer needs only a column, a row and a number: 25 numbers here, in place of 144. In a big photo the saving is enormous.', move: 4 },
      { say: 'Add layers one at a time. When do you recognise the picture, and when is nothing left?' },
    ],
    controls: [slider('k', 'layers', 0, 7, 1, 4)],
    draw(g, at, v) {
      const end = at(6), k = at(1) === 0 ? 0 : mix(at(1) + 2 * at(2), v.k, end), sum = ART.map((r, i) => r.map((_, j) => LAY.reduce((t, l, q) => t + clamp(k - q) * l.m[i][j], 0))), S = 13, first = 1 - at(1);
      if (first > 0) photo(g, ART, 122, 44, S, { o: first * at(0) }); if (k > 0) photo(g, sum, 24, 44, S, { o: Math.min(1, k * 2) }); if (at(1) > 0) photo(g, ART.map((r, i) => r.map((x, j) => x - sum[i][j])), 220, 44, S, { o: at(1), signed: true }); words(g, `${Math.round(k)} ${Math.round(k) === 1 ? 'layer' : 'layers'}`, 24, 26, { o: at(1) }); words(g, 'what is left', 220, 26, { c: 'soft', o: at(1) });
      hud(g); LAY.forEach((l, q) => { const o = at(2); g.rect(24 + 22 * q, 278 - 6.5 * l.s, 16, 6.5 * l.s, { c: q < k - 0.01 ? 'yellow' : 'soft', w: 0, fill: 0.85, o }); }); g.tex('\\sigma', [14, 262], { c: 'soft', o: at(2) }); const left = LAY.reduce((t, l, q) => t + (1 - clamp(k - q)) * l.s * l.s, 0); g.text(`left: ${Math.round((100 * left) / TOTAL)}% of the squares`, [220, 220], { align: 'left', size: 14, c: 'red', o: at(3) }); g.text(`${Math.round(k) * 25} numbers, not 144`, [220, 244], { align: 'left', size: 14, o: at(5) }); g.tex('\\|A - B\\| \\ge \\sigma_{k+1}', [220, 270], { align: 'left', c: 'yellow', o: at(4) });
    },
  },
  30.2: {
    title: 'Principal components are singular vectors', view: V,
    beats: [
      { say: 'Centred data: each point is one row of a tall table $X$, here 24 rows and 2 columns.', move: 3 },
      { say: 'Take a direction $\\vec v$ of length 1. The dot products of the rows with $\\vec v$ are the shadows, so all the shadows together are the list $X\\vec v$.', move: 4 },
      { say: 'Their total square is $\\|X\\vec v\\|^2 = \\vec v \\cdot X^{\\mathsf T}X\\vec v$. We want the largest: that is an eigenvector of $X^{\\mathsf T}X$.', move: 5 },
      { say: 'But the SVD of $X$ asks for the direction that $X$ stretches most, and that is the same question. So the principal directions are the right singular vectors.' },
      { say: 'The stretch is $\\sigma_1$, so the variance along $\\vec v_1$ is $\\frac{\\sigma_1^2}{n-1}$. The shadows are $X\\vec v_1 = \\sigma_1\\vec u_1$: the scores come out as well.', move: 3 },
      { say: 'That is how it is computed in practice. Forming $X^{\\mathsf T}X$ squares the condition number and loses digits. The SVD works on $X$ itself.' },
      { say: 'Turn the direction. The length of $X\\vec v$ is largest at $\\sigma_1$ and smallest at $\\sigma_2$, a quarter turn later.' },
    ],
    controls: [slider('t', 'direction', 0, 180, 1, 80, deg)],
    draw(g, at, v) {
      const end = at(6), best = (Math.atan2(CE[0][1][1], CE[0][1][0]) * 180) / Math.PI, b = (best + 360) % 180, t = mix(mix(100, b, at(2)), v.t, end), d = ray(t), L = Math.sqrt(CLOUD.reduce((s, p) => s + (p[0] * d[0] + p[1] * d[1]) ** 2, 0)), s = CE.map(([l]) => Math.sqrt(l));
      g.axes({ step: 0, o: 0.4 }); through(g, O, d, { c: 'yellow', w: 2.5, o: at(1) }); CLOUD.forEach((p, i) => { const q = by(p[0] * d[0] + p[1] * d[1], d), o = during(at(1), 0.2, 0.7); g.line([p, q], { c: 'soft', w: 1, o: 0.7 * o }); g.dot(q, { c: 'yellow', r: 3.5, o }); g.dot(p, { c: 'blue', r: 4.5, o: during(at(0), i / 40, i / 40 + 0.4) }); });
      const e = at(4); g.arrow(O, by(s[0] / 2.6, ray(b)), { c: 'green', w: 5, upto: e }); g.arrow(O, by(s[1] / 2.6, ray(b + 90)), { c: 'pink', w: 5, upto: e }); g.arrow(O, by(1.2, d), { c: 'ink', w: 3, o: at(1) * (1 - e) });
      note(g, `\\|X\\vec v\\| = {${n2(L)}}`, 14, 24, 110, { c: 'yellow', o: at(1) }); note(g, `\\sigma_1 = {${n2(s[0])}}`, 386, 24, 100, { align: 'right', c: 'green', o: at(3) }); note(g, `\\sigma_2 = {${n2(s[1])}}`, 386, 48, 100, { align: 'right', c: 'pink', o: at(3) }); note(g, 'X = U\\Sigma V^{\\mathsf T}', 14, 280, 110, { o: at(3) }); note(g, '\\kappa(X^{\\mathsf T}X) = \\kappa(X)^2', 386, 280, 150, { align: 'right', c: 'red', o: during2(at, 5, 6) });
    },
  },
  30.3: {
    title: 'How many components to keep', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Six measurements per person, so six principal directions. The bars are their variances, largest first. This is a scree plot.', move: 5 },
      { say: 'The variances add up to the total variance, because the trace doesn’t change when the axes are turned.' },
      { say: 'So each bar is a share of the whole. Add the shares from the left: the first two hold 78%, the first three 88%.', move: 5 },
      { say: 'One rule: keep enough to reach a set share, such as 90%. Here that takes 4 components.', move: 3 },
      { say: 'Another: look for the elbow, where the bars stop falling steeply and only rubble is left. Here it comes after 2 or 3.', move: 3 },
      { say: 'Neither is a law. Small variance is not the same as unimportant: the direction you need may be a quiet one. If all bars are level, PCA can’t help.', move: 5 },
      { say: 'Choose how many to keep and how quickly the bars fall. When does cutting pay?' },
    ],
    controls: [slider('k', 'keep', 1, 6, 1, 3), slider('r', 'fall', 0.3, 1, 0.05, 0.6, n2)],
    draw(g, at, v) {
      const end = at(6), level = Math.sin(Math.PI * at(5)), raw = [5.2, 2.6, 1, 0.6, 0.4, 0.2].map((x, i) => mix(mix(x, 10 / 6, level), v.r ** i, end)), T = raw.reduce((a, b) => a + b, 0), sh = raw.map((x) => x / T), k = end > 0.5 ? v.k : at(4) > 0 ? 2 : at(3) > 0 ? 4 : at(2) > 0 ? 3 : 6, X = (i) => 56 + 54 * i, Y = (q) => 256 - 215 * q; let c = 0; const cum = sh.map((x) => (c += x));
      for (const q of [0, 0.5, 1]) { g.line([[48, Y(q)], [384, Y(q)]], { c: 'faint', w: 1.2 }); g.text(`${q * 100}%`, [42, Y(q)], { align: 'right', size: 12, c: 'soft' }); } sh.forEach((q, i) => { const s = during(at(0), i / 8, i / 8 + 0.4), u = during(at(1), i / 9, i / 9 + 0.45) * (1 - at(2)); g.rect(mix(X(i), X(3), u), Y(q * s + u * (cum[i] - q)), 40, 256 - Y(q * s), { c: i < k ? 'blue' : 'soft', w: 0, fill: i < k ? 0.8 : 0.4 }); g.text(String(i + 1), [X(i) + 20, 270], { size: 12, c: 'soft' }); });
      const m = Math.max(at(2), 0); g.line(cum.map((q, i) => [X(i) + 20, Y(q)]), { c: 'yellow', w: 3, upto: at(2) }); cum.forEach((q, i) => g.dot([X(i) + 20, Y(q)], { c: 'yellow', r: 5, o: during(m, i / 7, (i + 2) / 7) })); g.line([[48, Y(0.9)], [384, Y(0.9)]], { c: 'green', dash: true, w: 2, o: at(3) }); g.line(sh.map((q, i) => [X(i) + 20, Y(q)]), { c: 'pink', w: 2.5, upto: at(4), o: during2(at, 4, 5) });
      note(g, `${k} \\text{ kept: } ${Math.round(100 * cum[k - 1])}\\%`, 386, 22, 130, { align: 'right', c: 'yellow', o: m });
    },
  },
  30.4: {
    title: 'Faces as points, and directions as faces', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Twelve small pictures of faces, 13 by 11 dots each. Written as a list, each one is a point in a space of 143 dimensions.', move: 5 },
      { say: 'Average them, dot by dot. That mean face is the centre of the cloud.', move: 3 },
      { say: 'Subtract it, and look for the directions of largest variance. A direction in this space is itself a list of 143 numbers, so it can be drawn: an eigenface.', move: 4 },
      { say: 'Blue makes brighter, red darker. This first one moves the eyes apart, the next two work on mouth and brows. Nobody told it about eyes.', move: 3 },
      { say: 'Any face is then the mean plus a little of each: a few numbers instead of 143. On the left an original, on the right three amounts.', move: 5 },
      { say: 'Two faces are alike if their few numbers are close, which is quick to check. But the method is blind to meaning: a change of light also counts as variance.' },
      { say: 'Turn the three knobs and make a face of your own.' },
    ],
    controls: [slider('a', 'first', -2, 2, 0.1, 1.5, n1), slider('b', 'second', -2, 2, 0.1, -1, n1), slider('c', 'third', -2, 2, 0.1, 0.5, n1)],
    draw(g, at, v) {
      const end = at(6), s = 5.4, a0 = during2(at, 0, 1); if (a0 > 0) FACES.forEach((f, i) => photo(g, f, 20 + (i % 4) * 94, 12 + Math.floor(i / 4) * 94, 6.4, { o: a0 * during(at(0), i / 16, i / 16 + 0.3) })); const sd = EF.map((e) => e.s / Math.sqrt(12));
      const m = at(1) * (1 - Math.min(1, 3 * at(4))); photo(g, MEAN, 20, 30, 9, { o: m }); words(g, 'mean', 20, 164, { c: 'soft', o: m }); if (at(2) > 0) EF.forEach((e, i) => { const o = during(at(2), i / 5, i / 5 + 0.5) * (1 - 0); photo(g, square(e.d.map((x) => x * 5)), 148 + 82 * i, 30, 6.6, { o, signed: true }); words(g, ['first', 'second', 'third'][i], 148 + 82 * i, 132, { c: 'soft', size: 13, o }); });
      const pulse = Math.sin(2 * Math.PI * at(3)); if (at(3) > 0 && at(4) === 0) { photo(g, square(MEAN.flat().map((x, i) => x + 2 * pulse * sd[0] * EF[0].d[i])), 20, 176, 8, { o: during(at(3), 0, 0.2) }); words(g, 'mean plus and minus the first', 124, 230, { c: 'soft', o: at(3) }); }
      const F = 4, w = EF.map((e) => e.w[F]); if (at(4) > 0) { const k = [v.a * sd[0], v.b * sd[1], v.c * sd[2]], amt = w.map((x, i) => mix(x * during(at(4), i / 4, (i + 2) / 4), k[i], end)); photo(g, FACES[F], 20, 160, s * 1.75, { o: at(4) * (1 - at(5)) }); photo(g, square(MEAN.flat().map((x, i) => x + amt.reduce((t, q, j) => t + q * EF[j].d[i], 0))), 148, 160, s * 1.75, { o: at(4) }); amt.forEach((q, i) => { g.tex(`${n1(q / sd[i])}`, [290, 190 + 28 * i], { align: 'left', c: 'yellow', o: at(4) }); }); g.text('amounts', [274, 164], { align: 'left', size: 13, c: 'soft', o: at(4) }); g.text('original', [20, 150], { align: 'left', size: 13, c: 'soft', o: at(4) * (1 - Math.min(1, 3 * at(5))) }); g.text('first two amounts', [20, 150], { align: 'left', size: 13, c: 'soft', o: during(at(5), 0.4, 1) }); const pt = [amt[0] / sd[0], amt[1] / sd[1]]; g.panel([20, 162, 104, 120], [-2.3, 2.3, -2.65, 2.65], () => { const o = at(5); g.rect(-2.3, -2.65, 4.6, 5.3, { c: 'faint', w: 1.5, fill: 0.2, o }); FACES.forEach((_, i) => g.dot([EF[0].w[i] / sd[0], EF[1].w[i] / sd[1]], { c: 'blue', r: 4, o: during(o, i / 16, i / 16 + 0.3) })); g.dot(pt, { c: 'yellow', r: 6, o }); }); g.text('rebuilt', [148, 150], { align: 'left', size: 13, c: 'soft', o: at(4) }); }
    },
  },
};
void [whole, plain];
