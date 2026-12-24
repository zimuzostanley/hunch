// Chapter 12, first part: the Smith form, submodules of free modules, the structure theorem, finite abelian groups.
import { HUES, clamp, during, gcd, hud, lerp, link, math, mod, range, rowC, slider, word } from './lib.js';
import { plane, vec } from './l11.js';
export const W = (o = {}) => ({ align: 'left', size: 15, ...o }), mx = (m) => `\\begin{pmatrix} ${m.map((r) => r.join(' & ')).join(' \\\\ ')} \\end{pmatrix}`;
/** A matrix as a grid of boxes, centred at x, top at y. */
export const boxes = (g, M, { x = 200, y = 50, w = 50, h = 44, col = () => 'blue', o = 1, size = 18, gap = 4 } = {}) => { hud(g); const L = x - (M[0].length * w) / 2; M.forEach((r, i) => r.forEach((v, j) => { const c = col(i, j, v); g.rect(L + j * w + gap / 2, y + i * h + gap / 2, w - gap, h - gap, { c, w: 1.5, fill: v === 0 || v === '0' ? 0.03 : 0.2, o }); math(g, String(v), L + (j + 0.5) * w, y + (i + 0.5) * h, { size, o, c: v === 0 || v === '0' ? 'soft' : 'ink' }); })); };
/** The Smith form of a 2 x 2 integer matrix, move by move. */
export const smithSteps = (A) => {
  let M = A.map((r) => [...r]); const out = [{ M: A, s: '\\text{start}' }], put = (s) => out.push({ M: M.map((r) => [...r]), s }), t = (k) => (k === 1 ? '' : k), sub = (a, k, b) => `${a} ${k > 0 ? '-' : '+'} ${t(Math.abs(k))}${b}`;
  if (M.flat().every((x) => !x)) return out;
  for (let n = 0; n < 40; n++) {
    let best = null; M.forEach((r, i) => r.forEach((x, j) => { if (x && (!best || Math.abs(x) < Math.abs(M[best[0]][best[1]]))) best = [i, j]; }));
    if (best[0]) { M = [M[1], M[0]]; put('\\text{exchange the rows}'); } if (best[1]) { M = M.map(([a, b]) => [b, a]); put('\\text{exchange the columns}'); }
    const p = M[0][0], c = Math.round(M[0][1] / p); if (c) { M = M.map(([a, b]) => [a, b - c * a]); put(sub('C_2', c, 'C_1')); } const d = Math.round(M[1][0] / p); if (d) { M = [M[0], M[1].map((x, j) => x - d * M[0][j])]; put(sub('R_2', d, 'R_1')); }
    if (M[0][1] || M[1][0]) continue; if (M[1][1] % p) { M = [M[0].map((x, j) => x + M[1][j]), M[1]]; put('R_1 + R_2'); const e = Math.round(M[0][1] / p); if (e) { M = M.map(([a, b]) => [a, b - e * a]); put(sub('C_2', e, 'C_1')); } continue; } break;
  }
  if (M[0][0] < 0) { M = [M[0].map((x) => -x + 0), M[1]]; put('-R_1'); } if (M[1][1] < 0) { M = [M[0], M[1].map((x) => -x + 0)]; put('-R_2'); } return out;
};
const EX = smithSteps([[4, 6], [6, 12]]);
/** Partitions of n, largest first. */
export const partitions = (n, m = n) => (n === 0 ? [[]] : range(Math.min(n, m)).flatMap((i) => { const k = Math.min(n, m) - i; return partitions(n - k, k).map((p) => [k, ...p]); }));
const facs = (n) => { const f = []; for (let p = 2; n > 1; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) f.push([p, k]); } return f; }, up = (p, k) => (k === 1 ? `${p}` : `${p}^{${k}}`);

export default {
  12: {
    title: 'Making an integer matrix diagonal',
    beats: [
      { say: 'Chapter 11 turned modules into matrices: row and column moves change $A$, but not $M = R^n/AR^m$. So let us make $A$ as simple as we can. First over $\\mathbb Z$.' },
      { say: 'Take the smallest entry that is not $0$ as the corner. Subtract multiples of its column and its row from the others. What is left is smaller than the corner: this is Euclid.' },
      { say: 'If a remainder is not $0$, it is the new and smaller corner. This can happen only finitely often. In the end the corner divides its row and its column, and both are cleared.' },
      { say: 'Go on with the rest of the matrix. All moves together are $PAQ$ with invertible $P$ and $Q$: rows on the left, columns on the right.' },
      { say: 'The result is the Smith form: diagonal, with $d_1 \\mid d_2 \\mid \\cdots$. Here $d_1 = 2$ and $d_2 = 6$. So $M \\cong \\mathbb Z/2 \\oplus \\mathbb Z/6$.' },
      { say: 'Choose a matrix, and go through the moves one at a time.' },
    ],
    controls: [slider('a', '$a$', -6, 9, 1, 4), slider('b', '$b$', -6, 9, 1, 6), slider('c', '$c$', -6, 9, 1, 6), slider('d', '$d$', -6, 9, 1, 9), slider('k', 'move', 0, 12, 1, 0)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, S = end ? smithSteps([[v.a, v.b], [v.c, v.d]]) : EX, k = end ? Math.min(v.k, S.length - 1) : at(4) ? S.length - 1 : at(3) ? S.length - 1 : at(2) ? Math.min(S.length - 1, 3 + Math.floor(at(2) * 2.99)) : at(1) ? Math.min(3, Math.floor(at(1) * 3.01)) : 0, { M, s } = S[k], last = k === S.length - 1;
      boxes(g, M, { x: 200, y: 50, w: 74, h: 60, size: 22, o: end ? 1 : at(0), col: (i, j) => (i === j && (last || i === 0) ? 'yellow' : 'blue') }); if (!end && at(2)) { const u = 1 - at(3); g.rect(124, 48, 152, 64, { c: 'pink', w: 2, fill: 0, o: at(2) * u }); g.rect(124, 48, 78, 124, { c: 'pink', w: 2, fill: 0, o: at(2) * u }); } math(g, s, 200, 24, { size: 16, c: 'pink', o: k ? 1 : 0.6 }); math(g, k ? `\\text{move }${k}\\text{ of }${S.length - 1}` : '', 200, 188, { size: 13, c: 'soft' });
      if (end) { const D = M.map((r, i) => Math.abs(r[i])), G = D.filter((x) => x !== 1).map((x) => (x ? `\\mathbb Z/${x}` : '\\mathbb Z')).join(' \\oplus ') || '0'; rowC(g, 0.6, last ? `M \\cong ${G}` : '\\text{not finished}', 1, last ? 'yellow' : 'soft', 19); return; }
      rowC(g, 0, '\\text{a remainder is smaller than the corner}', at(1), 'blue', 16); rowC(g, 1.1, 'PAQ = D', at(3), 'green', 17); rowC(g, 2.2, 'M \\cong \\mathbb Z/2 \\oplus \\mathbb Z/6', at(4), 'yellow', 17);
    },
  },
  12.1: {
    title: 'Why each entry must divide the next',
    beats: [
      { say: 'Is a diagonal matrix the end? $\\mathrm{diag}(2, 3)$ and $\\mathrm{diag}(1, 6)$ look different. But $\\mathbb Z/2 \\oplus \\mathbb Z/3 \\cong \\mathbb Z/6$: it is the same module.' },
      { say: 'And moves lead from one to the other: add row $2$ to row $1$, then go on with Euclid. So we ask for more: $d_1 \\mid d_2 \\mid \\cdots$. Then the $d_i$ are fixed, as we now prove.' },
      { say: 'Let $g_k$ be the gcd of all $k \\times k$ minors of $A$. The rows of $PA$ are combinations of the rows of $A$. So its minors are combinations of the minors of $A$, and $g_k(A)$ divides $g_k(PA)$.' },
      { say: '$P$ can be undone, so they divide each other. The same holds for columns. So $g_k$ does not change, up to units.' },
      { say: 'For the Smith form $g_k = d_1d_2\\cdots d_k$, because each $d_i$ divides the later ones. So $d_k = g_k/g_{k-1}$: the $d_k$ can be read from the minors of $A$.' },
      { say: 'Choose two diagonal entries. The Smith form is their gcd and their lcm.' },
    ],
    controls: [slider('a', '$a$', 1, 20, 1, 4), slider('b', '$b$', 1, 20, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const { a, b } = v, d = gcd(a, b), l = (a * b) / d; boxes(g, [[a, 0], [0, b]], { x: 100, y: 40, col: (i, j) => (i === j ? 'blue' : 'soft') }); boxes(g, [[d, 0], [0, l]], { x: 300, y: 40, col: (i, j) => (i === j ? 'yellow' : 'soft') }); link(g, [158, 84], [242, 84], { gap: 4, w: 3 }); rowC(g, -2.2, `g_1 = \\gcd(${a}, ${b}) = ${d}`, 1, 'pink', 17); rowC(g, -1, `g_2 = ${a} \\cdot ${b} = ${a * b}`, 1, 'pink', 17); rowC(g, 0.6, `\\mathbb Z/${a} \\oplus \\mathbb Z/${b} \\cong ${d > 1 ? `\\mathbb Z/${d} \\oplus ` : ''}\\mathbb Z/${l}`, 1, 'yellow', 19); return; }
      const S = [[[2, 0], [0, 3]], [[2, 3], [0, 3]], [[2, 1], [0, 3]], [[1, 2], [3, 0]], [[1, 0], [0, -6]], [[1, 0], [0, 6]]], N = ['', 'R_1 + R_2', 'C_2 - C_1', 'C_1 \\leftrightarrow C_2', '\\text{clear}', '-R_2'], t = at(1), k = t >= 1 ? 5 : Math.min(5, Math.floor(t * 6)); boxes(g, S[k], { x: 100, y: 36, o: at(0), col: (i, j) => (i === j ? 'yellow' : 'blue') }); math(g, N[k] || '\\text{diagonal}', 100, 144, { size: 14, c: 'pink', o: at(0) });
      const o = at(2), y0 = 40; if (o) { const A = [['a', 'b', 'c'], ['d', 'e', 'f']]; boxes(g, A, { x: 290, y: y0, w: 44, h: 40, size: 16, o, col: () => 'blue' }); const s = Math.min(2, Math.floor(at(2) * 2.99)), pr = [[0, 1], [0, 2], [1, 2]][at(3) ? 1 : s]; pr.forEach((j) => g.rect(224 + 44 * j + 2, y0 + 2, 40, 76, { c: 'yellow', w: 3, fill: 0.12, o })); math(g, '2 \\times 2\\text{ minors}', 290, 144, { size: 14, c: 'yellow', o }); }
      rowC(g, -1.4, '\\mathbb Z/2 \\oplus \\mathbb Z/3 \\cong \\mathbb Z/6', at(0), 'ink', 17); rowC(g, 0, 'g_k(A) \\mid g_k(PA)', at(2), 'pink', 16); rowC(g, 1.1, 'g_k(A) = g_k(PAQ)', at(3), 'green', 16); rowC(g, 2.2, 'd_1 \\cdots d_k = g_k,\\quad d_k = g_k/g_{k-1}', at(4), 'yellow', 17);
    },
  },
  12.2: {
    title: 'The same over every PID',
    beats: [
      { say: 'In a PID there may be no division with remainder. But $(a, b) = (g)$ gives $g = sa + tb$. This is enough.' },
      { say: 'Build a matrix from it: rows $(s, t)$ and $(-\\frac bg, \\frac ag)$. Its determinant is $\\frac{sa + tb}{g} = 1$, so it is invertible. It sends the column $(a, b)$ to $(g, 0)$.' },
      { say: 'So clear the first column, then the first row in the same way. Clearing the row may spoil the column again. Does this stop?' },
      { say: 'Yes. Each time the new corner is a gcd with the old one. If the old corner did not divide all entries of its row and column, the new one has fewer prime factors. That can only happen finitely often.' },
      { say: 'If the corner $d$ does not divide some entry deeper inside, add the row of that entry to the first row. Then go on: the corner loses prime factors again. In the end $d$ divides everything.' },
      { say: 'Over $\\mathbb Z$ and $F[x]$ simple moves are enough. Over some PIDs they are not: there one really needs these $2 \\times 2$ matrices. (We do not prove that some PIDs need them.)' },
      { say: 'Choose $a$ and $b$.' },
    ],
    controls: [slider('a', '$a$', 1, 30, 1, 12), slider('b', '$b$', 1, 30, 1, 18)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bez = (a, b) => (b ? (([x, y]) => [y, x - Math.floor(a / b) * y])(bez(b, a % b)) : [1, 0]); if (end) { const { a, b } = v, d = gcd(a, b), [s, t] = bez(a, b); math(g, `${mx([[s, t], [-b / d, a / d]])}${mx([[a], [b]])} = ${mx([[d], [0]])}`, 200, 70, { size: 20 }); math(g, `${s} \\cdot ${a} ${t < 0 ? '-' : '+'} ${Math.abs(t)} \\cdot ${b} = ${d}`, 200, 140, { size: 18, c: 'green' }); rowC(g, 0.4, `\\det = \\frac{${s * a + t * b}}{${d}} = 1`, 1, 'yellow', 19); return; }
      math(g, 'g = sa + tb', 200, 24, { size: 17, c: 'green', o: at(0) }); math(g, '\\begin{pmatrix} s & t \\\\ -\\frac bg & \\frac ag \\end{pmatrix}\\begin{pmatrix} a \\\\ b \\end{pmatrix} = \\begin{pmatrix} g \\\\ 0 \\end{pmatrix}', 200, 78, { size: 17, o: at(1) });
      const L = [[2, 2, 3, 5], [2, 2, 3], [2, 3], [2]], n = at(4) ? 4 : at(3) ? Math.min(4, 1 + Math.floor(at(3) * 3.99)) : at(2) ? 1 : 0, C = { 2: 'blue', 3: 'yellow', 5: 'pink' }; range(n, (i) => { const x = 70 + 86 * i; L[i].forEach((p, j) => { g.rect(x - 19, 182 - 18 * j, 38, 16, { c: C[p], w: 1.5, fill: 0.4, o: at(2) }); word(g, String(p), x, 190.5 - 18 * j, { size: 12, o: at(2) }); }); if (i) link(g, [x - 66, 190], [x - 21, 190], { gap: 0, o: at(3) }); });
      rowC(g, 0, '\\text{corner: }60 \\to 12 \\to 6 \\to 2', at(3), 'blue', 16); rowC(g, 1.1, 'd \\nmid \\text{an entry inside: add its row}', at(4), 'pink', 16); rowC(g, 2.2, '\\mathbb Z,\\ F[x]\\text{: simple moves are enough}', at(5), 'soft', 15);
    },
  },
  12.3: {
    title: 'Solving equations in integers',
    beats: [
      { say: 'When does $Ax = b$ have a solution in integers? The columns of $A$ generate a sublattice. The question is: does $b$ lie in it?' },
      { say: 'Let $PAQ = D$ be the Smith form. Put $x = Qy$ and multiply by $P$: the equation becomes $Dy = Pb$. $x$ is an integer vector exactly when $y$ is.' },
      { say: 'Now every line stands for itself: $d_iy_i = c_i$ with $c = Pb$. It can be solved exactly when $d_i$ divides $c_i$. For $d_i = 0$ we need $c_i = 0$, and $y_i$ is free.' },
      { say: 'Here $A$ has the columns $(2, 2)$ and $(1, 3)$. $R_2 - R_1$ and moves of columns give $d = (1, 4)$. Not every $b$ works: only one point in $4$.' },
      { say: 'Move $b$. Green: a solution in integers. Red: only a solution in fractions.' },
    ],
    controls: [slider('p', '$b_1$', -4, 4, 1, 3), slider('q', '$b_2$', -4, 4, 1, 1)],
    draw(g, at, v) {
      const end = at(4) > 0, X = 240, on = (x, y) => mod(y - 3 * x, 4) === 0, P = plane(g, { o: at(0) || 1, look: (x, y) => (on(x, y) ? { c: 'yellow', r: 5.5 } : { r: 2.2, o: 0.6 }) }); hud(g);
      if (end) { const { p, q } = v, ok = on(p, q), x1 = (3 * p - q) / 4, x2 = (q - p) / 2; const a = 3 * p - q, u = `${a % 4 ? `\\frac{${a}}{4}` : a / 4}`, w = `${(q - p) % 2 ? `\\frac{${q - p}}{2}` : (q - p) / 2}`; if (x1) link(g, P(0, 0), P(2 * x1, 2 * x1), { gap: 0, c: 'blue', w: 3 }); if (x2) link(g, P(2 * x1, 2 * x1), P(p, q), { gap: 0, c: 'pink', w: 3 }); g.dot(P(p, q), { c: ok ? 'green' : 'red', r: 8 }); math(g, `b = (${p}, ${q})`, X, 50, W({ size: 17 })); math(g, `x_1 = ${u}`, X, 92, W({ size: 17, c: 'blue' })); math(g, `x_2 = ${w}`, X, 132, W({ size: 17, c: 'pink' })); rowC(g, 0.6, ok ? '\\text{a solution in integers}' : '\\text{no solution in integers}', 1, ok ? 'green' : 'red', 18); return; }
      vec(g, P, [2, 2], { c: 'blue', o: at(0) }); vec(g, P, [1, 3], { c: 'pink', o: at(0) }); math(g, `${mx([[2, 1], [2, 3]])}x = b`, X, 44, W({ o: at(0) })); math(g, 'D\\,y = Pb', X, 96, W({ size: 17, c: 'green', o: at(1) })); math(g, 'x = Qy', X, 124, W({ size: 17, c: 'green', o: at(1) })); math(g, 'd = (1, 4)', X, 160, W({ size: 17, c: 'yellow', o: at(3) })); rowC(g, 0, 'd_iy_i = c_i\\text{: solvable} \\iff d_i \\mid c_i', at(2), 'yellow', 17); rowC(g, 1.2, '4 \\mid 3b_1 - b_2', at(3), 'pink', 16);
    },
  },
  12.4: {
    title: 'A lattice inside a lattice',
    beats: [
      { say: 'Let $R$ be a PID and $U \\subseteq R^n$ a submodule. Then $U$ is free, with at most $n$ basis elements. Proof by induction on $n$.' },
      { say: 'The last coordinates of the elements of $U$ form an ideal. In a PID it has a single generator $c$. Choose $u \\in U$ with last coordinate $c$.' },
      { say: 'Every element of $U$ is a multiple of $u$ plus something with last coordinate $0$. So $U = (U \\cap R^{n-1}) \\oplus Ru$, if $c \\ne 0$. By induction the first part is free.' },
      { say: 'Now $U$ is the image of a matrix, and the Smith form says more. Row moves change the basis of $R^n$, column moves the basis of $U$.' },
      { say: 'So there is a basis $f_1, \\dots, f_n$ of $R^n$ such that $d_1f_1, d_2f_2, \\dots$ is a basis of $U$. The two grids line up. Here $f_1 = (1, 1)$, $f_2 = (0, 1)$, and $d = (2, 4)$.' },
      { say: 'Slide the generators of $U$ along each other. The lattice stays the same. When do they line up with a basis of $\\mathbb Z^2$?' },
    ],
    controls: [slider('k', '$w - ku$, $k$', -2, 3, 1, 0), slider('l', '$u - lw$, $l$', -1, 1, 1, 0)],
    draw(g, at, v) {
      const end = at(5) > 0, X = 236, on = (x, y) => mod(x, 2) === 0 && mod(y, 2) === 0 && mod((x + y) / 2, 2) === 0, k2 = at(4), P = plane(g, { o: at(0) || 1, look: (x, y) => (on(x, y) ? { c: 'yellow', r: 5.5 } : { r: 2.2, o: 0.6 }) }); hud(g);
      if (end) { const u0 = [2, 2], w0 = [2, -2], w = w0.map((x, i) => x - v.k * u0[i]), u = u0.map((x, i) => x - v.l * w[i]), e = u.reduce(gcd, 0), f = w.reduce(gcd, 0), D = Math.abs((u[0] * w[1] - u[1] * w[0]) / (e * f)), far = [u, w].some((z) => z.some((x) => Math.abs(x) > 4)); [[u, 'blue'], [w, 'pink']].forEach(([z, c]) => { const q = Math.min(1, ...z.map((x) => 4.3 / Math.max(1, Math.abs(x)))); vec(g, P, z.map((x) => x * q), { c, w: 3.5 }); }); math(g, `u = (${u.join(', ')})`, X, 44, W({ size: 17, c: 'blue' })); math(g, `w = (${w.join(', ')})`, X, 74, W({ size: 17, c: 'pink' })); math(g, `u = ${e}\\,(${u.map((x) => x / e).join(', ')})`, X, 116, W({ size: 15 })); math(g, `w = ${f}\\,(${w.map((x) => x / f).join(', ')})`, X, 142, W({ size: 15 })); rowC(g, 0, D === 1 ? `\\text{they line up: }d = (${Math.min(e, f)}, ${Math.max(e, f)})` : '\\text{the short vectors are no basis of }\\mathbb Z^2', 1, D === 1 ? 'green' : 'red', 17); rowC(g, 1.3, far ? '\\text{(an arrow is cut at the edge)}' : '|\\det| = 8', 1, 'soft', 14); return; }
      if (at(1)) { range(9, (i) => mod(i - 4, 2) === 0 && g.dot([P(4.55, 0)[0], P(0, i - 4)[1]], { c: 'pink', r: 4, o: at(1) })); vec(g, P, [2, 2], { c: 'pink', o: at(1) * (1 - k2) }); } if (at(2)) { g.line([P(-4.2, 0), P(4.2, 0)], { c: 'green', w: 3, o: at(2) * (1 - k2) }); vec(g, P, [4, 0], { c: 'green', o: at(2) * (1 - k2) }); } if (k2) { range(5, (i) => { const a = 2 * (i - 2); g.line([P(a, -4.2), P(a, 4.2)], { c: 'blue', w: 1.5, o: k2 * 0.6 }); }); [-8, -4, 0, 4, 8].forEach((b) => { const s = [], c = (x) => x + b; [-4.2, 4.2].forEach((x) => s.push(P(Math.max(-4.2, Math.min(4.2, x)), 0))); const lo = Math.max(-4.2, -4.2 - b), hi = Math.min(4.2, 4.2 - b); if (hi > lo) g.line([P(lo, c(lo)), P(hi, c(hi))], { c: 'blue', w: 1.5, o: k2 * 0.6 }); void s; }); vec(g, P, [1, 1], { c: 'red', o: k2, w: 4 }); vec(g, P, [0, 1], { c: 'red', o: k2, w: 4 }); }
      math(g, 'U \\subseteq R^n', X, 40, W({ size: 17, c: 'yellow', o: at(0) })); math(g, 'u = (\\ldots, c)', X, 74, W({ size: 16, c: 'pink', o: at(1) })); math(g, 'U \\cap R^{n-1}', X, 104, W({ size: 16, c: 'green', o: at(2) })); math(g, 'f_1 = (1, 1)', X, 140, W({ c: 'red', o: k2 })); math(g, 'f_2 = (0, 1)', X, 166, W({ c: 'red', o: k2 })); rowC(g, 0, 'U = (U \\cap R^{n-1}) \\oplus Ru', at(2), 'green', 16); rowC(g, 1.1, 'PAQ = D\\text{: new bases on both sides}', at(3), 'ink', 15); rowC(g, 2.2, 'U = \\langle 2f_1,\\ 4f_2\\rangle', k2, 'yellow', 17);
    },
  },
  12.5: {
    title: 'The structure theorem',
    beats: [
      { say: 'Let $M$ be a finitely generated module over a PID $R$. Then $M \\cong R^n/AR^m$. Put $A$ into Smith form: $M \\cong R^r \\oplus R/(d_1) \\oplus \\cdots \\oplus R/(d_k)$, with $d_1 \\mid d_2 \\mid \\cdots$.' },
      { say: 'Units among the $d_i$ give $0$ and are left out. The $d_i$ are the invariant factors. $r$ is the rank.' },
      { say: 'Primary form: split each $d_i$ into prime powers by the Chinese remainder theorem. So $M$ is a sum of copies of $R$ and of modules $R/(p^e)$. Draw $R/(p^e)$ as a column of $e$ boxes.' },
      { say: 'Are the $d_i$ fixed by $M$? Fix a prime $p$ and count: $p^jM/p^{j+1}M$ is a vector space over $R/(p)$. A summand $R/(p^e)$ gives dimension $1$ if $e > j$, and $0$ if not.' },
      { say: 'So row $j$ of the picture, together with $r$, is a number that depends only on $M$. And $r$ is the rank of $M$ modulo torsion. The rows fix the columns. So the form is unique.' },
      { say: 'To go back to the $d_i$: put the tallest columns of all primes together. Their product is the largest $d$. Then the second tallest, and so on.' },
      { say: 'Choose the exponents of $2$ and of $3$.' },
    ],
    controls: [slider('a', '$2$: first', 0, 5, 1, 3), slider('b', '$2$: second', 0, 5, 1, 1), slider('c', '$3$: first', 0, 4, 1, 2), slider('d', '$3$: second', 0, 4, 1, 1), slider('e', '$3$: third', 0, 4, 1, 0)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, desc = (l) => l.filter((x) => x).sort((x, y) => y - x), A = end ? desc([v.a, v.b]) : [3, 1], B = end ? desc([v.c, v.d, v.e]) : [2, 1], o = end ? 1 : at(2), s = 24; [[A, 60, 'blue', 2], [B, 250, 'pink', 3]].forEach(([L, x0, c, p]) => { L.forEach((h, i) => { range(h, (j) => g.rect(x0 + 34 * i, 160 - s * (j + 1), 30, s - 3, { c, w: 1.5, fill: 0.35, o })); math(g, `${p}^${h}`, x0 + 34 * i + 15, 174, { size: 13, o }); }); if (!end && at(3)) range(L[0] ?? 0, (j) => math(g, String(L.filter((h) => h > j).length), x0 - 16, 160 - s * (j + 0.55), { size: 14, c: 'yellow', o: at(3) })); if (!end && at(4)) range(L[0], (j) => g.rect(x0 - 28, 160 - s * (j + 1) - 1, 110 * at(4), s - 1, { c: 'yellow', w: 1.5, fill: 0.08, o: at(4) })); });
      if (end || at(5)) { const k = Math.max(A.length, B.length), D = range(k, (i) => 2 ** (A[i] ?? 0) * 3 ** (B[i] ?? 0)); math(g, D.length ? `d = ${[...D].reverse().join(',\\ ')}` : 'M = 0', 200, 24, { size: 17, c: 'yellow', o: end ? 1 : at(5) }); if (end) { const z = (l) => l.map((x) => `\\mathbb Z/${x}`).join(' \\oplus ') || '0'; rowC(g, 0.2, z([...A.map((h) => 2 ** h), ...B.map((h) => 3 ** h)]), 1, 'ink', 15); rowC(g, 1.5, `\\cong ${z([...D].reverse())}`, 1, 'yellow', 16); } }
      if (end) return; if (!at(5)) math(g, '\\mathbb Z/6 \\oplus \\mathbb Z/72', 200, 24, { size: 17, o: at(2) }); if (o < 1) { math(g, 'M \\cong R^n/AR^m', 200, 70, { size: 20, o: at(0) * (1 - o) }); math(g, 'PAQ = \\mathrm{diag}(d_1, \\dots, d_k, 0, \\dots)', 200, 110, { size: 18, c: 'green', o: at(0) * (1 - o) }); }
      rowC(g, 0, 'M \\cong R^r \\oplus R/(d_1) \\oplus \\cdots \\oplus R/(d_k)', at(0), 'yellow', 17); rowC(g, 1.1, 'd_1 \\mid d_2 \\mid \\cdots \\mid d_k,\\text{ no units}', at(1), 'ink', 16); rowC(g, 2.2, '\\dim p^jM/p^{j+1}M = r + |\\{\\text{columns taller than }j\\}|', at(3), 'yellow', 14.5);
    },
  },
  12.6: {
    title: 'All finite abelian groups',
    beats: [
      { say: 'For $R = \\mathbb Z$: every finite abelian group is a sum of cyclic groups of prime power order, in one way only. So we can list them all.' },
      { say: 'For $p^k$ we need the ways to write $k$ as a sum: the partitions of $k$. $k = 3$: $3$, $2 + 1$, $1 + 1 + 1$. So there are three abelian groups of order $8$.' },
      { say: 'Different primes do not disturb each other. For $72 = 2^3 \\cdot 3^2$ there are $3 \\cdot 2 = 6$ groups.' },
      { say: '$\\mathbb Z/4 \\oplus \\mathbb Z/2$ and $\\mathbb Z/8$ are really different, not only in name: the first has no element of order $8$.' },
      { say: 'And $\\mathbb Q$? It has no torsion but is not free, so it is no sum of cyclic groups. The theorem does not apply: $\\mathbb Q$ is not finitely generated.' },
      { say: 'Choose the number of elements.' },
    ],
    controls: [slider('n', '$n$', 2, 144, 1, 72)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, tile = (p, x, y, s, c, o) => p.forEach((k, i) => range(k, (j) => g.rect(x + s * j, y + s * i, s - 2, s - 2, { c, w: 1, fill: 0.4, o })));
      if (end) { const f = facs(v.n), num = f.reduce((a, [, k]) => a * partitions(k).length, 1); f.forEach(([p, k], i) => { const y = 26 + 54 * i, L = partitions(k); math(g, `${up(p, k)}`, 34, y + 12, { size: 17, c: HUES[i] }); const s = k > 5 ? 5.5 : k > 4 ? 7.5 : k > 3 ? 11 : 14, w = Math.min(70, 330 / L.length); L.forEach((q, j) => tile(q, 72 + w * j, y, s, HUES[i], 1)); }); rowC(g, 0, `${v.n} = ${f.map(([p, k]) => up(p, k)).join(' \\cdot ')}`, 1, 'ink', 17); rowC(g, 1.3, `${f.map(([, k]) => partitions(k).length).join(' \\cdot ')}${f.length > 1 ? ` = ${num}` : ''}${num === 1 ? '\\text{ abelian group}' : '\\text{ abelian groups}'}`, 1, 'yellow', 18); return; }
      const P3 = partitions(3), P2 = partitions(2), o1 = at(1); if (at(3) < 1) { P3.forEach((q, j) => { tile(q, 80 + 100 * j, 30, 18, 'blue', o1 * (1 - at(3))); math(g, ['\\mathbb Z/8', '\\mathbb Z/4 \\oplus \\mathbb Z/2', '(\\mathbb Z/2)^3'][j], 98 + 100 * j, 96, { size: 13, o: o1 * (1 - at(3)) }); }); P2.forEach((q, j) => { tile(q, 130 + 100 * j, 122, 18, 'pink', at(2) * (1 - at(3))); math(g, ['\\mathbb Z/9', '(\\mathbb Z/3)^2'][j], 148 + 100 * j, 176, { size: 13, o: at(2) * (1 - at(3)) }); }); }
      const q = at(3); if (q) { const ord = [[1, 1], [2, 1], [4, 2], [8, 4]], or2 = [[1, 1], [2, 3], [4, 4], [8, 0]]; [[ord, 110, 'blue', '\\mathbb Z/8'], [or2, 290, 'yellow', '\\mathbb Z/4 \\oplus \\mathbb Z/2']].forEach(([L, x, c, s]) => { math(g, s, x, 26, { size: 16, c, o: q }); L.forEach(([d, n], i) => { math(g, `\\text{order }${d}`, x - 44, 62 + 34 * i, { size: 13, c: 'soft', o: q }); range(n, (k) => g.dot([x + 10 + 18 * k, 62 + 34 * i], { c, r: 7, o: q })); if (!n) math(g, '\\text{none}', x + 24, 62 + 34 * i, { size: 13, c: 'red', o: q }); }); }); }
      math(g, '|G| = p_1^{k_1} \\cdots p_s^{k_s}', 200, 100, { size: 20, o: at(0) * (1 - o1) }); rowC(g, 0, '\\text{one group for each partition of the exponents}', at(1), 'ink', 15); rowC(g, 1.1, '72 = 2^3 \\cdot 3^2\\text{: }3 \\cdot 2 = 6\\text{ groups}', at(2), 'yellow', 16); rowC(g, 2.2, '\\mathbb Q\\text{ is not finitely generated}', at(4), 'red', 16);
    }, fade: [3],
  },
  12.7: {
    title: 'Counting inside an abelian group',
    beats: [
      { say: 'How many elements of order $4$ does $\\mathbb Z/4 \\oplus \\mathbb Z/8$ have? Count solutions first: $4x = 0$ has $\\gcd(4, n)$ solutions in $\\mathbb Z/n$.' },
      { say: 'So $4x = 0$ has $4 \\cdot 4 = 16$ solutions here, and $2x = 0$ has $2 \\cdot 2 = 4$. Order exactly $4$: $16 - 4 = 12$.' },
      { say: 'A cyclic subgroup of order $4$ contains $\\varphi(4) = 2$ of these elements. So there are $12/2 = 6$ such subgroups.' },
      { say: 'Subgroups of order $p$ are the lines in the space of all $x$ with $px = 0$. If $p$ divides $s$ of the summands, there are $\\frac{p^s - 1}{p - 1}$.' },
      { say: 'Choose the group and an order $d$. The elements of order $d$ are coloured.' },
    ],
    controls: [slider('m', '$m$', 2, 12, 1, 4), slider('n', '$n$', 2, 12, 1, 8), slider('d', '$d$', 1, 12, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0, { m, n, d } = end ? v : { m: 4, n: 8, d: 4 }, s = Math.min(24, 184 / n, 330 / m), x0 = end ? 200 - (s * m) / 2 : 40, y0 = 100 - (s * n) / 2, ord = (a, b) => { let k = 1; while ((k * a) % m || (k * b) % n) k++; return k; }; let c = 0; range(m, (a) => range(n, (b) => { const k = ord(a, b), hit = k === d; if (hit) c++; g.rect(x0 + s * a + 1, y0 + s * (n - 1 - b) + 1, s - 2, s - 2, { c: hit ? 'yellow' : !end && k < d ? 'blue' : 'soft', w: 1, fill: hit ? (end ? 0.6 : 0.55 * at(1)) : !end && k < d ? 0.4 * at(1) : 0.08, o: end ? 1 : at(0) }); if (s > 15) word(g, String(k), x0 + s * (a + 0.5), y0 + s * (n - b - 0.5), { size: 11, o: end ? 1 : at(0), c: hit ? 'ink' : 'soft' }); }));
      if (end) { let ph = 0; range(d, (i) => { if (gcd(i + 1, d) === 1) ph++; }); rowC(g, 0, `\\mathbb Z/${m} \\oplus \\mathbb Z/${n}\\text{: }${c}\\text{ ${c === 1 ? 'element' : 'elements'} of order }${d}`, 1, 'yellow', 17); rowC(g, 1.3, `${c} / \\varphi(${d}) = ${c / ph}\\text{ cyclic ${c / ph === 1 ? 'subgroup' : 'subgroups'} of order }${d}`, 1, 'green', 16); return; }
      math(g, '4x = 0\\text{: }16', 170, 50, W({ size: 16, o: at(1) })); math(g, '2x = 0\\text{: }4', 170, 80, W({ size: 16, c: 'blue', o: at(1) })); math(g, '\\text{order }4\\text{: }12', 170, 110, W({ size: 16, c: 'yellow', o: at(1) })); math(g, '12 / \\varphi(4) = 6', 170, 150, W({ size: 16, c: 'green', o: at(2) })); rowC(g, 0, '|\\{x : kx = 0\\}| = \\textstyle\\prod_i \\gcd(k, n_i)', at(0), 'ink', 16); rowC(g, 1.5, '\\text{subgroups of order }p\\text{: }\\frac{p^s - 1}{p - 1}', at(3), 'pink', 16);
    },
  },
};
void clamp; void during; void lerp;
