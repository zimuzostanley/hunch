// Chapter 12, second part: sublattices, graphs, and the canonical forms of matrices.
import { HUES, gcd, hud, link, math, mod, node, range, ring, rowC, slider, word } from './lib.js';
import { W, boxes, mx, smithSteps } from './l12.js';
const divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), pol = (c) => { const s = c.map((a, k) => [a, k]).filter(([a]) => a).reverse().map(([a, k], i) => `${a < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${Math.abs(a) === 1 && k ? '' : Math.abs(a)}${k ? (k === 1 ? 'x' : `x^{${k}}`) : ''}`).join(''); return s || '0'; };
/** The spanning trees and the group of a graph on n vertices: the last vertex is the sink. */
const reduced = (n, E) => range(n - 1, (i) => range(n - 1, (j) => (i === j ? E.filter((e) => e.includes(i)).length : -E.filter(([a, b]) => (a === i && b === j) || (a === j && b === i)).length))), det = (A) => (A.length === 1 ? A[0][0] : A[0].reduce((s, a, j) => s + (j % 2 ? -a : a) * det(A.slice(1).map((r) => r.filter((_, k) => k !== j))), 0));
const invs = (A) => { const n = A.length, sub = (k, from = 0) => (k === 0 ? [[]] : range(n - from, (i) => i + from).flatMap((i) => sub(k - 1, i + 1).map((s) => [i, ...s]))); let last = 1; return range(n, (k) => { const S = sub(k + 1), d = S.reduce((x, I) => S.reduce((y, J) => gcd(y, det(I.map((i) => J.map((j) => A[i][j])))), x), 0), r = d / last; last = d; return r; }); };
const jordan = (L) => { const n = L.reduce((a, b) => a + b, 0), M = range(n, () => range(n, () => 0)); let s = 0; for (const k of L) { range(k, (i) => { M[s + i][s + i] = 'a'; if (i < k - 1) M[s + i][s + i + 1] = 1; }); s += k; } return M; };

export default {
  12.8: {
    title: 'How many sublattices of index $n$?',
    beats: [
      { say: 'How many subgroups of index $n$ does $\\mathbb Z^2$ have? Each one is a lattice $U$ with a basis. But many bases give the same $U$. We need one chosen basis for each.' },
      { say: 'Take the points of $U$ on the horizontal axis: the multiples of some $(a, 0)$. Then take a point $(b, d)$ of $U$ with the least height $d > 0$.' },
      { say: 'We may shift $(b, d)$ by multiples of $(a, 0)$. So there is exactly one choice with $0 \\le b < a$. Now $U$ and $(a, b, d)$ fix each other.' },
      { say: 'The index is $ad$. So for each divisor $a$ of $n$ there are $a$ choices of $b$. Altogether $\\sigma(n)$, the sum of the divisors of $n$.' },
      { say: 'Choose $n$, and run through all $\\sigma(n)$ sublattices.' },
    ],
    controls: [slider('n', '$n$', 1, 8, 1, 4), slider('k', 'number', 1, 15, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0, n = end ? v.n : 6, all = divs(n).flatMap((a) => range(a, (b) => [a, b, n / a])), [a, b, d] = end ? all[(v.k - 1) % all.length] : [3, 1, 2], o = end ? 1 : at(0), s = 22, X = (x) => 40 + s * x, Y = (y) => 184 - s * y; range(9, (x) => range(8, (y) => { const on = y % d === 0 && mod(x - (y / d) * b, a) === 0; g.dot([X(x), Y(y)], { c: on ? 'yellow' : 'soft', r: on ? 5 : 2, o: on ? o : o * 0.7 }); })); const p = end ? 1 : at(1), q = end ? 1 : at(1); link(g, [X(0), Y(0)], [X(a), Y(0)], { gap: 0, w: 3.5, c: 'blue', o: p }); link(g, [X(0), Y(0)], [X(b), Y(d)], { gap: 0, w: 3.5, c: 'pink', o: q }); if (a + b <= 9 && (end || at(3))) g.poly([[X(0), Y(0)], [X(a), Y(0)], [X(a + b), Y(d)], [X(b), Y(d)]], { c: 'green', fill: 0.18, w: 1.5, o: end ? 1 : at(3) });
      math(g, end ? `(${a}, 0)` : '(a, 0)', 250, 46, W({ size: 18, c: 'blue', o: p })); math(g, end ? `(${b}, ${d})` : '(b, d)', 250, 80, W({ size: 18, c: 'pink', o: q })); math(g, end ? `0 \\le ${b} < ${a}` : '0 \\le b < a', 250, 114, W({ size: 16, o: end ? 1 : at(2) })); math(g, end ? `ad = ${n}` : 'ad = n', 250, 148, W({ size: 17, c: 'green', o: end ? 1 : at(3) }));
      if (end) { rowC(g, 0, `\\sigma(${n}) = ${divs(n).join(' + ')}${divs(n).length > 1 ? ` = ${all.length}` : ''}`, 1, 'yellow', 18); rowC(g, 1.3, `\\text{number }${((v.k - 1) % all.length) + 1}\\text{ of }${all.length}`, 1, 'soft', 15); return; } rowC(g, 0, '\\text{one chosen basis for each }U', at(2), 'ink', 16); rowC(g, 1.2, '\\sigma(n) = \\textstyle\\sum_{a \\mid n} a', at(3), 'yellow', 18);
    },
  },
  12.9: {
    title: 'A group from a graph',
    beats: [
      { say: 'Put a number of chips on every vertex of a graph. Firing a vertex sends one chip along each of its edges. One vertex is the sink: it swallows chips and is not counted.' },
      { say: 'Two positions are called equal if firing leads from one to the other. This divides $\\mathbb Z^{n-1}$ by the firing vectors, one for each vertex except the sink.' },
      { say: 'These vectors are the columns of a matrix $L$: on the diagonal the number of edges at a vertex, elsewhere $-1$ for each edge. So the group is $\\mathbb Z^{n-1}/L\\,\\mathbb Z^{n-1}$: the sandpile group.' },
      { say: 'For the triangle $L$ has the rows $(2, -1)$ and $(-1, 2)$. $\\det = 3$, the gcd of the entries is $1$. So the group is $\\mathbb Z/3$.' },
      { say: 'In general the group has $|\\det L|$ elements. This is also the number of spanning trees of the graph. (That theorem of Kirchhoff is not proved here.)' },
      { say: 'Choose a graph: a cycle, or a graph with all possible edges.' },
    ],
    controls: [slider('n', 'vertices', 3, 5, 1, 4), slider('f', 'all edges', 0, 1, 1, 1, (x) => (x ? 'yes' : 'no'))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 3, full = end && v.f, E = range(n).flatMap((i) => range(n).filter((j) => j > i && (full || j === i + 1 || (i === 0 && j === n - 1))).map((j) => [i, j])), P = ring(n, 66, [104, 108], 90 + 360 / n), o = end ? 1 : at(0); E.forEach(([i, j]) => g.line([P[i], P[j]], { c: 'soft', w: 2.5, o })); const t = end ? 0 : at(0), fire = Math.max(0, Math.min(1, (t - 0.45) / 0.5)), chips = end ? null : fire >= 1 ? [0, 2, 1] : [2, 1, 0]; P.forEach((p, i) => node(g, i === n - 1 ? '\\text{sink}' : chips ? String(chips[i]) : '', p, { r: i === n - 1 ? 18 : 15, size: i === n - 1 ? 12 : 16, c: i === n - 1 ? 'soft' : HUES[i], o, fill: 0.35 })); if (!end && fire > 0 && fire < 1) [1, 2].forEach((j) => g.dot([P[0][0] + (P[j][0] - P[0][0]) * fire, P[0][1] + (P[j][1] - P[0][1]) * fire], { c: 'yellow', r: 6, o }));
      const L = reduced(n, E), q = end ? 1 : at(2); if (q) boxes(g, L, { x: 290, y: end ? 104 - 15 * L.length : 62, w: end ? 38 : 50, h: end ? 30 : 40, size: end ? 15 : 18, o: q, col: (i, j) => (i === j ? 'yellow' : 'blue') }); math(g, 'L', 290, end ? 104 - 15 * L.length - 14 : 46, { size: 16, o: q });
      if (end) { const I = invs(L).filter((x) => x > 1); rowC(g, 0, `|\\det L| = ${det(L)}\\text{ spanning trees}`, 1, 'pink', 16); rowC(g, 1.3, `\\text{group} \\cong ${I.map((x) => `\\mathbb Z/${x}`).join(' \\oplus ')}`, 1, 'yellow', 18); return; }
      if (at(1) && !at(2)) math(g, '(2, 1) \\sim (0, 2)', 290, 100, { size: 18, c: 'yellow', o: at(1) }); rowC(g, 0, '\\text{fire the blue vertex: }(2, 1) - (2, -1) = (0, 2)', at(1), 'ink', 15); rowC(g, 1.1, '\\mathbb Z^2/L\\,\\mathbb Z^2 \\cong \\mathbb Z/3', at(3), 'yellow', 17); rowC(g, 2.2, '|\\det L| = \\text{number of spanning trees}', at(4), 'pink', 16);
    },
  },
  '12.10': {
    title: 'A matrix is a module over $F[x]$',
    beats: [
      { say: 'Let $A$ be a linear map of $V = F^n$ to itself. Let $x$ act as $A$. Then $V$ is a module over $F[x]$, and $F[x]$ is a PID.' },
      { say: 'It has no free part, because $F[x]$ has infinite dimension. So the structure theorem gives $V \\cong F[x]/(d_1) \\oplus \\cdots \\oplus F[x]/(d_k)$ with $d_1 \\mid \\cdots \\mid d_k$, all with leading coefficient $1$.' },
      { say: 'Look at one part $F[x]/(d)$ with $d = x^3 + c_2x^2 + c_1x + c_0$. A basis is $1, x, x^2$. Multiplying by $x$ moves each one on by one step.' },
      { say: 'The last step comes back: $x \\cdot x^2 = x^3 = -c_0 - c_1x - c_2x^2$. The matrix of this map is the companion matrix $C(d)$.' },
      { say: 'So $A$ is similar to a matrix of blocks $C(d_1), \\dots, C(d_k)$: the rational canonical form. The $d_i$ are unique. And $A \\sim B$ means exactly that the two modules are isomorphic.' },
      { say: 'Choose the coefficients.' },
    ],
    controls: [slider('p', '$c_0$', -4, 4, 1, 2), slider('q', '$c_1$', -4, 4, 1, -3), slider('r', '$c_2$', -4, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, P = [[50, 60], [120, 60], [190, 60]], o = end ? 1 : at(2), t = end ? 1 : at(3); ['1', 'x', 'x^2'].forEach((s, i) => node(g, s, P[i], { r: 18, size: 16, c: 'blue', o })); [0, 1].forEach((i) => link(g, P[i], P[i + 1], { gap: 20, c: 'green', w: 3, o, upto: end ? 1 : at(2) * 2 - i })); if (t) [0, 1, 2].forEach((i) => (i === 2 ? null : link(g, P[2], P[i], { gap: 20, bend: 22 + 26 * (1 - i), c: 'pink', w: 2, o: t }))); const C = end ? [[0, 0, -v.p + 0], [1, 0, -v.q + 0], [0, 1, -v.r + 0]] : [[0, 0, '-c_0'], [1, 0, '-c_1'], [0, 1, '-c_2']]; if (t) boxes(g, C, { x: 312, y: 34, w: 50, h: 40, size: 16, o: t, col: (i, j) => (j === 2 ? 'pink' : 'green') });
      if (o < 1) { math(g, 'x \\cdot v = Av', 200, 70, { size: 22, c: 'yellow', o: at(0) * (1 - o) }); math(g, '(x^2 + 1)\\,v = A^2v + v', 200, 112, { size: 18, o: at(0) * (1 - o) }); }
      if (end) { rowC(g, -0.8, `d = ${pol([v.p, v.q, v.r, 1])}`, 1, 'yellow', 19); rowC(g, 0.6, `x^3 = ${pol([-v.p, -v.q, -v.r])}`, 1, 'pink', 17); rowC(g, 1.9, `d\\text{ is the characteristic and the minimal polynomial}`, 1, 'soft', 14); return; } rowC(g, 0, 'V \\cong F[x]/(d_1) \\oplus \\cdots \\oplus F[x]/(d_k)', at(1), 'yellow', 17); rowC(g, 1.1, 'x \\cdot x^2 = -c_0 - c_1x - c_2x^2', at(3), 'pink', 16); rowC(g, 2.2, 'A \\sim \\mathrm{diag}(C(d_1), \\dots, C(d_k))', at(4), 'green', 16);
    },
  },
  12.11: {
    title: 'The Jordan form',
    beats: [
      { say: 'Let the characteristic polynomial split into factors $x - a$. Then the primary form has the parts $F[x]/((x - a)^k)$.' },
      { say: 'In such a part take the basis $1, x - a, \\dots, (x - a)^{k-1}$. Multiplying by $N = x - a$ moves each one on by one step, and the last one to $0$.' },
      { say: 'So $x = a + N$ acts as a Jordan block: $a$ on the diagonal, and $1$ next to it. The whole matrix consists of such blocks: the Jordan form.' },
      { say: 'How large are the blocks? Draw each block of size $k$ as a row of $k$ boxes. $N$ kills the first box of each row. $N^j$ kills the first $j$ boxes.' },
      { say: 'So $\\dim\\ker N^j - \\dim\\ker N^{j-1}$ is the height of column $j$: the number of blocks of size at least $j$. The ranks of the powers of $A - a$ tell the form.' },
      { say: 'Choose the sizes of three blocks for one eigenvalue $a$.' },
    ],
    controls: [slider('p', 'block 1', 1, 4, 1, 3), slider('q', 'block 2', 0, 3, 1, 2), slider('r', 'block 3', 0, 2, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, L = (end ? [v.p, v.q, v.r] : [3, 2]).filter((x) => x).sort((a, b) => b - a), n = L.reduce((a, b) => a + b, 0), M = jordan(L), o = end ? 1 : at(3), q = end ? 1 : at(2), s = Math.min(26, 176 / n); if (q) { const x0 = 300 - (s * n) / 2, y0 = 104 - (s * n) / 2; let k = 0; L.forEach((m, i) => { g.rect(x0 + s * k, y0 + s * k, s * m, s * m, { c: HUES[i], w: 2, fill: 0.18, o: q }); k += m; }); M.forEach((r, i) => r.forEach((z, j) => z && math(g, String(z), x0 + s * (j + 0.5), y0 + s * (i + 0.5), { size: s > 22 ? 15 : 13, o: q }))); }
      if (!end && at(1) && !at(3)) { const P = [[40, 100], [102, 100], [164, 100]]; ['1', 'N', 'N^2'].forEach((z, i) => node(g, z, P[i], { r: 16, size: 14, c: 'blue', o: at(1) })); [0, 1].forEach((i) => link(g, P[i], P[i + 1], { gap: 18, c: 'green', w: 3, o: at(1) })); link(g, P[2], [P[2][0], 150], { gap: 18, c: 'red', w: 2.5, o: at(1) }); math(g, '0', P[2][0], 146, { size: 15, c: 'red', o: at(1) }); }
      if (o) { const z = 30, x0 = 40, y0 = 50; L.forEach((m, i) => range(m, (j) => g.rect(x0 + z * j, y0 + z * i, z - 3, z - 3, { c: HUES[i], w: 1.5, fill: 0.4, o }))); if (end || at(4)) range(L[0], (j) => math(g, String(L.filter((m) => m > j).length), x0 + z * j + 13, y0 + z * L.length + 12, { size: 15, c: 'yellow', o: end ? 1 : at(4) })); }
      if (!end) math(g, 'F[x]/((x - a)^k)', 110, 40, { size: 18, c: 'yellow', o: at(0) * (1 - o) }); if (end) { const ker = range(L[0], (j) => L.reduce((t, m) => t + Math.min(m, j + 1), 0)); rowC(g, 0, `\\dim\\ker N^j\\text{: }${ker.join(',\\ ')}`, 1, 'yellow', 17); rowC(g, 1.3, `\\text{minimal polynomial }${L[0] === 1 ? 'x - a' : `(x - a)^${L[0]}`}`, 1, 'pink', 16); return; } rowC(g, 0, 'N = x - a\\text{ moves on by one step}', at(1), 'green', 16); rowC(g, 1.1, '\\dim\\ker N^j = \\text{boxes in the first }j\\text{ columns}', at(3), 'ink', 15); rowC(g, 2.2, '\\dim\\ker N^j - \\dim\\ker N^{j-1}\\text{: blocks of size} \\ge j', at(4), 'yellow', 15);
    }, fade: [3],
  },
  12.12: {
    title: 'Reading everything from $xI - A$',
    beats: [
      { say: 'How do we find the $d_i$? We need a presentation of the module $V$. Send $e_i \\in F[x]^n$ to the basis vector $e_i \\in F^n$. This is onto.' },
      { say: 'The columns of $xI - A$ go to $xe_j - Ae_j = 0$. Do they generate the whole kernel? Modulo these columns $xe_j$ is a combination of the $e_i$ with constant coefficients.' },
      { say: 'So modulo the columns every element is such a combination. The quotient has dimension at most $n$. It maps onto $V$, of dimension $n$. So it is $V$: the matrix $xI - A$ presents $V$.' },
      { say: 'So its Smith form $\\mathrm{diag}(1, \\dots, 1, d_1, \\dots, d_k)$ shows the $d_i$. And $A \\sim B$ exactly when $xI - A$ and $xI - B$ have the same Smith form.' },
      { say: 'The product of the $d_i$ is $\\det(xI - A)$, the characteristic polynomial. The last one, $d_k$, is the minimal polynomial: it kills all parts, and nothing smaller kills $F[x]/(d_k)$.' },
      { say: 'Choose a $2 \\times 2$ matrix. $d_1$ is the gcd of the entries of $xI - A$. When is it not $1$?' },
    ],
    controls: [slider('a', '$a$', -3, 4, 1, 2), slider('b', '$b$', -3, 4, 1, 1), slider('c', '$c$', -3, 4, 1, 0), slider('d', '$d$', -3, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const { a, b, c, d } = v, sc = !b && !c && a === d, l = (t) => pol([-t, 1]); math(g, `xI - A = ${mx([[l(a), -b + 0], [-c + 0, l(d)]])}`, 200, 60, { size: 19 }); math(g, sc ? `d_1 = ${l(a)},\\quad d_2 = ${l(a)}` : `d_1 = 1,\\quad d_2 = ${pol([a * d - b * c, -a - d, 1])}`, 200, 130, { size: 18, c: 'yellow' }); math(g, sc ? '\\text{a multiple of }I\\text{: two parts}' : '\\text{one part: }V\\text{ is cyclic}', 200, 170, { size: 15, c: 'soft' }); rowC(g, 0, `\\text{characteristic: }${pol([a * d - b * c, -a - d, 1])}`, 1, 'pink', 16); rowC(g, 1.3, `\\text{minimal: }${sc ? l(a) : pol([a * d - b * c, -a - d, 1])}`, 1, 'green', 16); return; }
      const o = at(0); math(g, 'F[x]^n', 60, 40, { size: 19, c: 'blue', o: at(1) }); math(g, 'F[x]^n', 200, 40, { size: 19, c: 'blue', o }); math(g, 'V', 330, 40, { size: 20, c: 'yellow', o }); link(g, [232, 40], [316, 40], { gap: 0, w: 3, o }); math(g, 'e_i \\mapsto e_i', 274, 22, { size: 13, o }); link(g, [92, 40], [168, 40], { gap: 0, w: 3, c: 'pink', o: at(1) }); math(g, 'xI - A', 130, 22, { size: 14, c: 'pink', o: at(1) }); math(g, 'xe_j \\equiv \\textstyle\\sum_i A_{ij}\\,e_i', 200, 86, { size: 18, c: 'pink', o: at(1) }); math(g, 'n \\ge \\dim F[x]^n/(xI - A) \\ge \\dim V = n', 200, 124, { size: 17, c: 'green', o: at(2) }); math(g, 'V \\cong F[x]^n/(xI - A)F[x]^n', 200, 162, { size: 17, c: 'yellow', o: at(2) }); rowC(g, 0, 'P(xI - A)Q = \\mathrm{diag}(1, \\dots, 1, d_1, \\dots, d_k)', at(3), 'yellow', 16); rowC(g, 1.1, 'd_1 \\cdots d_k = \\text{characteristic polynomial}', at(4), 'pink', 16); rowC(g, 2.2, 'd_k = \\text{minimal polynomial}', at(4), 'green', 16);
    },
  },
  12.13: {
    title: 'What decides similarity?',
    beats: [
      { say: 'Do the characteristic and the minimal polynomial decide? Up to size $3$ yes: the minimal polynomial is $d_k$, and what is left of the product has degree so small that only one chain fits.' },
      { say: 'For size $4$ no. Blocks $2, 2$ and blocks $2, 1, 1$: both have characteristic polynomial $(x - a)^4$ and minimal polynomial $(x - a)^2$. But the ranks of $A - a$ are $2$ and $1$.' },
      { say: 'Can two matrices over $\\mathbb Q$ be similar over $\\mathbb C$ but not over $\\mathbb Q$? No. The $d_i$ are quotients of gcds of minors, and a gcd does not change when the field grows: Euclid runs inside $\\mathbb Q$.' },
      { say: 'Now count: how many classes of $2 \\times 2$ matrices over $\\mathbb F_q$? One part: $d_2$ any polynomial of degree $2$, $q^2$ choices. Two parts: $d_1 = d_2 = x - a$, $q$ choices. Together $q^2 + q$.' },
      { say: 'Size $3$: $q^3$ with one part; $d_1 = x - a$ and $d_2 = (x - a)(x - b)$: $q^2$; three parts: $q$. Choose $q$ and the size.' },
    ],
    controls: [slider('q', '$q$', 2, 9, 1, 3, (x) => String([2, 3, 4, 5, 7, 8, 9, 11][x - 2])), slider('n', 'size', 1, 3, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0; if (end) { const q = [2, 3, 4, 5, 7, 8, 9, 11][v.q - 2], T = [[q, '\\text{three parts}', '(x - a),\\ (x - a),\\ (x - a)'], [q ** 2, '\\text{two parts}', '(x - a),\\ (x - a)(x - b)'], [q ** 3, '\\text{one part}', 'd\\text{ of degree }3']], S = v.n === 3 ? T : v.n === 2 ? [[q, '\\text{two parts}', '(x - a),\\ (x - a)'], [q * q, '\\text{one part}', 'd\\text{ of degree }2']] : [[q, '\\text{one part}', 'x - a']], tot = S.reduce((s, [k]) => s + k, 0); S.forEach(([k, s, d], i) => { const y = 40 + 50 * i, w = Math.max(3, (138 * k) / S[S.length - 1][0]); g.rect(20, y, w, 26, { c: HUES[i], w: 1.5, fill: 0.4 }); math(g, String(k), 188, y + 13, { size: 17, c: HUES[i] }); math(g, s, 222, y + 4, W({ size: 13 })); math(g, d, 222, y + 25, W({ size: 13, c: 'soft' })); }); rowC(g, 0.6, `\\text{classes: }${S.map(([k]) => k).reverse().join(' + ')}${S.length > 1 ? ` = ${tot}` : ''}`, 1, 'yellow', 18); return; }
      const box = (L, x, c, o) => L.forEach((m, i) => range(m, (j) => g.rect(x + 26 * j, 60 + 26 * i, 23, 23, { c, w: 1.5, fill: 0.4, o }))), o1 = at(1) * (1 - at(3)); if (!at(1)) { math(g, 'n = 3', 60, 40, { size: 16, o: at(0) }); [['(x-a)^3', '\\text{blocks }3'], ['(x-a)^2', '\\text{blocks }2, 1'], ['x-a', '\\text{blocks }1, 1, 1']].forEach(([m, b], i) => { math(g, m, 120, 76 + 36 * i, { size: 17, c: 'green', o: at(0) }); link(g, [162, 76 + 36 * i], [216, 76 + 36 * i], { gap: 0, o: at(0) }); math(g, b, 280, 76 + 36 * i, { size: 16, c: 'blue', o: at(0) }); }); }
      if (o1) { box([2, 2], 80, 'blue', o1); box([2, 1, 1], 250, 'pink', o1); math(g, '\\mathrm{rank}(A - a) = 2', 106, 160, { size: 14, c: 'blue', o: o1 }); math(g, '\\mathrm{rank}(A - a) = 1', 276, 160, { size: 14, c: 'pink', o: o1 }); math(g, '\\not\\sim', 192, 98, { size: 24, c: 'red', o: o1 }); } const p = at(3); if (p) { const s = 26, x0 = 110; range(3, (i) => range(3, (j) => g.rect(x0 + s * j, 50 + s * i, s - 3, s - 3, { c: 'blue', w: 1.5, fill: 0.35, o: p }))); range(3, (i) => g.rect(x0 + 110, 50 + s * i, s - 3, s - 3, { c: 'yellow', w: 1.5, fill: 0.45, o: p })); math(g, 'q^2', x0 + 38, 146, { size: 17, c: 'blue', o: p }); math(g, 'q', x0 + 121, 146, { size: 17, c: 'yellow', o: p }); math(g, '\\text{one part}', x0 + 38, 32, { size: 13, o: p }); math(g, '\\text{two parts}', x0 + 121, 32, { size: 13, o: p }); }
      rowC(g, 0, '\\text{size 4: }(x - a)^4\\text{ and }(x - a)^2\\text{ are not enough}', at(1), 'red', 15); rowC(g, 1.1, '\\text{similar over }\\mathbb C \\iff \\text{similar over }\\mathbb Q', at(2), 'green', 16); rowC(g, 2.2, '\\text{size 2: }q^2 + q\\text{ classes}', at(3), 'yellow', 16);
    }, fade: [1, 3],
  },
  12.14: {
    title: 'Which matrices commute with $A$?',
    beats: [
      { say: 'Which $B$ satisfy $AB = BA$? Exactly those that respect the action of $x$: the homomorphisms of the module $V$ to itself. So we count homomorphisms.' },
      { say: 'First let $V = F[x]/(d)$ have one part. $B$ is fixed by $B(1) = p(x)$, and then $B(f) = f \\cdot p$. So $B = p(A)$: only polynomials in $A$ commute with $A$. Dimension $n$.' },
      { say: 'In general a homomorphism $F[x]/(d) \\to F[x]/(e)$ is fixed by an image $y$ with $dy = 0$. These $y$ form a space of dimension $\\deg\\gcd(d, e)$.' },
      { say: 'So the matrices that commute with $A$ form a space of dimension $\\sum_{i, j} \\deg\\gcd(d_i, d_j)$. For Jordan blocks with one eigenvalue: $\\sum \\min(k_i, k_j)$.' },
      { say: 'And $A^k = I$? Then the minimal polynomial divides $x^k - 1$. So split $x^k - 1$ over $F$ and count which parts have total dimension $n$.' },
      { say: 'Choose three blocks for one eigenvalue. The table shows $\\min(k_i, k_j)$.' },
    ],
    controls: [slider('p', '$k_1$', 1, 5, 1, 3), slider('q', '$k_2$', 0, 5, 1, 2), slider('r', '$k_3$', 0, 5, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, L = (end ? [v.p, v.q, v.r] : [3, 2, 1]).filter((x) => x).sort((a, b) => b - a), T = L.map((a) => L.map((b) => Math.min(a, b))), o = end ? 1 : at(3), sum = T.flat().reduce((a, b) => a + b, 0); if (o) { boxes(g, T, { x: 200, y: 44, w: 50, h: 44, o, size: 20, col: (i, j) => (i === j ? 'yellow' : 'blue') }); L.forEach((k, i) => { math(g, String(k), 200 - 25 * L.length + 25 + 50 * i, 30, { size: 15, c: 'pink', o }); math(g, String(k), 186 - 25 * L.length, 66 + 44 * i, { size: 15, c: 'pink', o }); }); }
      if (end) { const n = L.reduce((a, b) => a + b, 0); rowC(g, 0, `n = ${n},\\quad \\dim\\{B : AB = BA\\} = ${sum}`, 1, 'yellow', 18); rowC(g, 1.3, L.length === 1 ? '\\text{one part: only polynomials in }A' : `\\text{polynomials in }A\\text{: only dimension }${L[0]}`, 1, 'green', 16); return; }
      if (o < 1) { const q = 1 - o; math(g, 'B(x \\cdot v) = x \\cdot B(v)', 200, 36, { size: 19, c: 'yellow', o: at(0) * q }); math(g, '1 \\mapsto p(x)', 110, 84, { size: 18, c: 'blue', o: at(1) * q }); math(g, 'f \\mapsto f \\cdot p', 290, 84, { size: 18, c: 'blue', o: at(1) * q }); link(g, [160, 84], [240, 84], { gap: 4, w: 3, o: at(1) * q }); math(g, '\\dim\\mathrm{Hom}(F[x]/(d), F[x]/(e)) = \\deg\\gcd(d, e)', 200, 140, { size: 16, c: 'green', o: at(2) * q }); } rowC(g, 0, 'V\\text{ cyclic: }AB = BA \\iff B = p(A)', at(1), 'blue', 16); rowC(g, 1.1, '\\dim = \\textstyle\\sum_{i, j} \\deg\\gcd(d_i, d_j)', at(3), 'yellow', 16); rowC(g, 2.2, 'A^k = I \\iff d_k \\mid x^k - 1', at(4), 'pink', 16);
    }, fade: [3],
  },
};
void smithSteps; void word;
