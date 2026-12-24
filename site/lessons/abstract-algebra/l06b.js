// Chapter 6, second part: nilpotent groups, PSL_2, and solvable groups from inside.
import { HUES, clamp, during, hud, link, math, mod, node, range, ring, rowC, slider, twoRings, word } from './lib.js';
const inv = (a, p) => range(p).find((x) => mod(a * x, p) === 1), INF = -1;
/** x -> (ax + b)/(cx + d) on the points -1 (infinity), 0 .. p-1. */
const mob = ([a, b, c, d], p) => (x) => { const [u, w] = x === INF ? [a, c] : [a * x + b, c * x + d]; return mod(w, p) ? mod(u * inv(mod(w, p), p), p) : INF; };
const circle = (p, c, R) => { const P = ring(p + 1, R, c); return (x) => P[x + 1]; };
const points = (g, p, c, R, o = 1, cols = () => 'soft') => { const P = circle(p, c, R); range(p + 1, (i) => node(g, i ? String(i - 1) : '\\infty', P(i - 1), { r: 13, size: 13, c: cols(i - 1), o, fill: 0.3 })); return P; };
const arrows = (g, f, p, P, c, k, { o = 1, only } = {}) => range(p + 1, (i) => i - 1).forEach((x) => { const y = f(x); if (only && !only.includes(x)) return; if (y !== x) link(g, P(x), P(y), { gap: 15, bend: 9, c, w: 2.2, upto: k, o }); else g.circle(P(x), 18, { c, w: 2, o: o * clamp(k) }); });
const orderP = (M, p) => { const f = mob(M, p); let k = 1, l = range(p + 1, (i) => f(i - 1)); while (l.some((y, i) => y !== i - 1)) { l = l.map(f); k++; } return k; };

export default {
  6.6: {
    title: 'Climbing up through centres',
    beats: [
      { say: 'Now build from the bottom. Take the centre of $D_8$: $Z_1 = \\{e, r^4\\}$.' },
      { say: 'Divide by it. The quotient is $D_4$, and it has a centre again. Lift that back: $Z_2 = \\{e, r^2, r^4, r^6\\}$.' },
      { say: 'Once more: $D_8/Z_2$ is $D_2$, which is abelian. So $Z_3$ is all of $D_8$. This is the upper central series.' },
      { say: 'A group whose series reaches the top is nilpotent. The number of steps is its class: $3$ for $D_8$.' },
      { say: 'Every $p$-group is nilpotent, since a $p$-group always has a centre larger than $\\{e\\}$. And the quotients $Z_{i+1}/Z_i$ are abelian, so nilpotent implies solvable.' },
      { say: 'The reverse fails. $S_3$ is solvable, but its centre is $\\{e\\}$: the climb never starts. Yet $C_3$ and $S_3/C_3$ are both nilpotent.' },
      { say: 'Choose $n$. $D_n$ reaches the top only when $n$ is a power of $2$.' },
    ],
    controls: [slider('n', '$n$', 3, 16, 1, 12)],
    draw(g, at, v) {
      const end = at(6) > 0, bad = !end && at(5) > 0, n = end ? v.n : bad ? 3 : 8, c = [108, 106], P = twoRings(n, c, 56, 92); hud(g); let m = n, lev = []; while (m % 2 === 0 && m > 2) { m /= 2; lev.push(m); } const top = n % 1 === 0 && (n & (n - 1)) === 0; if (top) lev.push(0);
      const level = (i) => { const t = i % n, s = i >= n; let L = lev.findIndex((d) => (d ? !s && t % d === 0 : true)); if (i === 0) L = L < 0 ? 0 : L; return L; }, vis = end ? 9 : bad ? 9 : at(0) + at(1) + at(2), r = n > 10 ? 6 : 9; range(2 * n, (i) => { const L = level(i), on = L >= 0 && vis > L; g.dot(P[i], { c: 'soft', r, o: 0.35 }); if (on) g.dot(P[i], { c: HUES[L + 1], r: r + 1, o: clamp(vis - L) }); }); if (n < 10) range(n, (i) => math(g, i ? (i === 1 ? 'r' : `r^{${i}}`) : 'e', c[0] + (P[i][0] - c[0]) * 0.62, c[1] + (P[i][1] - c[1]) * 0.62, { size: 12, c: 'ink' }));
      const x = 228, W = { align: 'left', size: 16 }, sizes = lev.map((d) => (d ? n / d : 2 * n)), show = sizes.length ? sizes : [1]; show.slice(0, 5).forEach((k, i) => math(g, `|Z_{${i + 1}}| = ${k}`, x, 36 + 30 * i, { ...W, c: HUES[i + 1], o: clamp(vis - i) })); if (end) { math(g, `|D_{${n}}| = ${2 * n}`, x, 36 + 30 * Math.min(5, show.length), W); rowC(g, 0.4, top ? `\\text{nilpotent of class }${lev.length}` : `\\text{stuck at }Z_{${Math.max(1, lev.length)}}\\text{: not nilpotent}`, 1, top ? 'green' : 'red', 17); return; }
      if (bad) { math(g, 'D_3 = S_3', x, 80, { ...W, c: 'red', o: at(5) }); rowC(g, 0, 'Z(S_3) = \\{e\\}', at(5), 'red', 18); rowC(g, 1.1, 'C_3\\text{ and }S_3/C_3\\text{ nilpotent, }S_3\\text{ not}', at(5), 'ink'); return; } rowC(g, 0, 'Z_{i+1}/Z_i = Z(G/Z_i)', at(1), 'ink'); rowC(g, 1, '\\text{nilpotent: some }Z_k = G', at(3), 'yellow', 17); rowC(g, 2, 'p\\text{-group} \\Rightarrow \\text{nilpotent} \\Rightarrow \\text{solvable}', at(4), 'green');
    }, fade: [5],
  },
  6.7: {
    title: 'Three ways to say nilpotent',
    beats: [
      { say: 'For a finite group three things are the same. First: $G$ is nilpotent. Second: every subgroup $H \\ne G$ is smaller than its normaliser $N(H)$. Third: $G$ is the product of its Sylow subgroups.' },
      { say: 'First to second: let $H \\ne G$. Climb $Z_0, Z_1, \\dots$ until $Z_i \\le H$ but $Z_{i+1} \\not\\le H$. Take $x$ in $Z_{i+1}$ outside $H$.' },
      { say: '$x$ commutes with every $h$ up to $Z_i$: $xhx^{-1}h^{-1} \\in Z_i \\le H$. So $xhx^{-1} \\in H$: $x$ lies in $N(H)$ but not in $H$.' },
      { say: 'Second to third: a Sylow $p$-subgroup $P$ is normal in $N(P)$, so it is the only one there. What keeps $N(P)$ then keeps $P$: $N(N(P)) = N(P)$. By the second property $N(P) = G$, so $P$ is normal.' },
      { say: 'All Sylow subgroups are normal, so $G$ is their product. Third to first: $p$-groups are nilpotent, and in a product the centres are taken in each factor.' },
      { say: 'Choose a group. If two elements of coprime orders fail to commute, it is not nilpotent.' },
    ],
    controls: [slider('k', 'group', 0, 5, 1, 2, (i) => ['C₁₂', 'D₄×C₃', 'D₆', 'Q₈×C₅', 'A₄', 'S₄'][i])],
    draw(g, at, v) {
      const end = at(5) > 0; hud(g); if (end) { const [n, two, three, ok] = [['C_{12}', 1, 1, 1], ['D_4 \\times C_3', 1, 1, 1], ['D_6', 3, 1, 0], ['Q_8 \\times C_5', 1, 1, 1], ['A_4', 1, 4, 0], ['S_4', 3, 4, 0]][v.k], q = v.k === 3 ? 5 : 3; math(g, n, 200, 34, { size: 20 }); const dots = (k, y, c, s) => { math(g, s, 70, y, { size: 16, c }); range(k, (i) => g.dot([130 + 34 * i, y], { c, r: 11, o: 0.8 })); }; dots(two, 92, 'blue', `n_2 = ${two}`); dots(three, 142, 'yellow', `n_${q} = ${three}`); rowC(g, 0.3, ok ? '\\text{each prime has one Sylow subgroup: nilpotent}' : '\\text{some prime has several: not nilpotent}', 1, ok ? 'green' : 'red'); return; }
      const P = [[200, 34], [80, 150], [320, 150]], o = at(0), T = ['\\text{nilpotent}', 'H < N(H)', 'P_1 \\times \\dots \\times P_k']; const w = [96, 104, 136]; P.forEach((p, i) => { g.rect(p[0] - w[i] / 2, p[1] - 17, w[i], 34, { c: HUES[i], fill: 0.2, w: 2, o: clamp(3 * o - i) }); math(g, T[i], p[0], p[1], { size: 15, o: clamp(3 * o - i) }); }); const L = (a, b, k, c) => link(g, a, b, { gap: 2, c, w: 4, upto: k }); L([156, 54], [92, 130], at(1), 'green'); L([136, 150], [248, 150], at(3), 'green'); L([308, 130], [244, 54], at(4), 'green');
      if (at(1) && !at(3)) { g.circle([200, 104], 34, { c: 'soft', w: 2, o: at(1) }); g.circle([200, 104], 20, { c: 'yellow', w: 2, fill: 0.2, o: at(1) }); math(g, 'H', 200, 104, { size: 14, o: at(1) }); g.dot([200, 77], { c: 'pink', r: 5, o: at(1) }); math(g, 'x', 214, 80, { size: 14, c: 'pink', o: at(1) }); } rowC(g, 0, 'Z_i \\le H,\\quad x \\in Z_{i+1},\\ x \\notin H', at(3) ? 0 : at(1), 'pink'); rowC(g, 1.1, 'xhx^{-1} = (xhx^{-1}h^{-1})\\,h \\in H', at(3) ? 0 : at(2), 'yellow', 17); rowC(g, 0, 'N(N(P)) = N(P) \\Rightarrow N(P) = G', at(3), 'yellow', 17); rowC(g, 1.1, 'Z(A \\times B) = Z(A) \\times Z(B)', at(4), 'green', 16);
    }, fade: [3],
  },
  6.8: {
    title: 'Matrices that move a line of points',
    beats: [
      { say: 'Take the lines through $0$ in the plane over $\\mathbb F_5$. Name each by its slope backwards, $x/y$: the points $0, 1, 2, 3, 4$ and $\\infty$. That is the projective line.' },
      { say: 'The matrix $\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$ moves the lines: $x \\mapsto \\frac{ax + b}{cx + d}$. Here is $x \\mapsto x + 1$, from $\\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$.' },
      { say: 'And $\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$ gives $x \\mapsto -\\frac1x$. Together these two reach every matrix of determinant $1$.' },
      { say: 'Why: adding a multiple of one row to the other is multiplying by $\\begin{pmatrix} 1 & t \\\\ 0 & 1 \\end{pmatrix}$ or $\\begin{pmatrix} 1 & 0 \\\\ t & 1 \\end{pmatrix}$. Such steps turn any matrix of determinant $1$ into $I$.' },
      { say: 'Count: $GL_2(\\mathbb F_q)$ has $(q^2 - 1)(q^2 - q)$ elements. Determinant $1$ leaves $q(q^2 - 1)$ in $SL_2(\\mathbb F_q)$.' },
      { say: '$A$ and $-A$ move the points in the same way. Identify them: this is $PSL_2(\\mathbb F_q)$, with $\\frac{q(q^2 - 1)}{2}$ elements for odd $q$, and $q(q^2 - 1)$ for even $q$.' },
      { say: 'Choose $q$ and a matrix, and watch how it moves the points.' },
    ],
    controls: [slider('q', '$q$', 0, 3, 1, 1, (i) => String([3, 5, 7, 11][i])), slider('m', 'map', 0, 3, 1, 2, (i) => ['x + 1', '−1/x', '4x', '−1/(x + 1)'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, p = end ? [3, 5, 7, 11][v.q] : 5, M = end ? [[1, 1, 0, 1], [0, -1, 1, 0], [2, 0, 0, inv(2, p)], [0, -1, 1, 1]][v.m] : at(2) ? [0, -1, 1, 0] : [1, 1, 0, 1], c = [106, 108], t = end ? 1 : at(2) || at(1); hud(g); const P = points(g, p, c, 82, end ? 1 : at(0)); arrows(g, mob(M, p), p, P, end ? 'yellow' : at(2) ? 'pink' : 'blue', t); const x = 226, W = { align: 'left', size: 16 };
      if (end) { math(g, `\\begin{pmatrix} ${M[0]} & ${M[1]} \\\\ ${M[2]} & ${M[3]} \\end{pmatrix}`, x, 60, { ...W, size: 17 }); math(g, `\\text{order }${orderP(M, p)}\\text{ on the points}`, x, 112, { ...W, size: 15, c: 'yellow' }); rowC(g, 0.4, `|PSL_2(\\mathbb F_{${p}})| = ${(p * (p * p - 1)) / 2}`, 1, 'green', 18); return; }
      math(g, 'x \\mapsto x + 1', x, 44, { ...W, c: 'blue', o: at(1) }); math(g, 'x \\mapsto -\\tfrac1x', x, 78, { ...W, c: 'pink', o: at(2) }); math(g, '\\begin{pmatrix} 1 & t \\\\ 0 & 1 \\end{pmatrix},\\ \\begin{pmatrix} 1 & 0 \\\\ t & 1 \\end{pmatrix}', x, 128, { ...W, size: 15, c: 'green', o: at(3) }); rowC(g, 0, '|GL_2| = (q^2 - 1)(q^2 - q)', at(4), 'ink'); rowC(g, 1, '|SL_2| = q(q^2 - 1)', at(4), 'blue'); rowC(g, 2, '|PSL_2| = \\tfrac12 q(q^2 - 1)\\quad (q\\text{ odd})', at(5), 'yellow');
    }, fade: [2],
  },
  6.9: {
    title: 'Why $PSL_2(\\mathbb F_q)$ is simple',
    beats: [
      { say: 'Let $G = PSL_2(\\mathbb F_q)$ with $q \\ge 4$. The maps that fix $\\infty$ are $x \\mapsto a^2x + b$: call this group $B$. Inside it the shifts $x \\mapsto x + b$ form $U$: abelian, and normal in $B$.' },
      { say: 'The shifts and their conjugates generate $G$. Those are the row steps of the last lesson.' },
      { say: '$G$ can take any two points to any two others. So let $N$ be normal and not trivial: some $n$ moves $x$ to $y \\ne x$. Conjugating, $N$ can take any point to any other.' },
      { say: 'So any $g$ can be corrected by an element of $N$ so that it fixes $\\infty$: $G = NB$.' },
      { say: 'Then $NU$ is normal in $NB = G$. It contains $U$, so it contains all conjugates of $U$. Hence $NU = G$.' },
      { say: 'So $G/N \\cong U/(U \\cap N)$ is abelian, and $G\' \\le N$. But $G\' = G$: stretching by $a^2 \\ne 1$ and shifting back gives every shift as a commutator. So $N = G$.' },
      { say: 'For which $q$ is there an $a$ with $a^2 \\ne 0, 1$? Choose $q$: only $2$ and $3$ fail.' },
    ],
    controls: [slider('q', '$q$', 0, 4, 1, 1, (i) => String([2, 3, 5, 7, 11][i]))],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (end) { const q = [2, 3, 5, 7, 11][v.q], sq = new Set(range(q).map((a) => (a * a) % q)); range(q - 1, (i) => { const a = i + 1, x = 200 + (i - (q - 2) / 2) * Math.min(56, 340 / (q - 1)), s = (a * a) % q; node(g, String(a), [x, 50], { r: 14, size: 14, c: 'blue' }); link(g, [x, 50], [x, 120], { gap: 17, c: 'soft' }); node(g, String(s), [x, 120], { r: 14, size: 14, c: s === 1 ? 'red' : 'green', fill: 0.5 }); }); math(g, 'a', 18, 50, { size: 15, c: 'blue' }); math(g, 'a^2', 18, 120, { size: 15, c: 'green' }); const ok = [...sq].some((s) => s > 1); rowC(g, 0, ok ? `a^2 \\ne 1\\text{ is possible}` : 'a^2 = 1\\text{ for all }a', 1, ok ? 'green' : 'red'); rowC(g, 1.1, ok ? `PSL_2(\\mathbb F_{${q}})\\text{ is simple}` : `PSL_2(\\mathbb F_{${q}}) \\cong ${q === 2 ? 'S_3' : 'A_4'}\\text{, not simple}`, 1, 'yellow', 17); return; }
      const c = [106, 108], p = 7, P = points(g, p, c, 84, 1, (x) => (x === INF ? 'yellow' : 'soft')), x = 222, W = { align: 'left', size: 15 }; const a0 = at(2) ? 0 : 1; if (a0) { arrows(g, mob([1, 1, 0, 1], p), p, P, 'blue', at(0)); if (at(1)) arrows(g, mob([1, 0, 1, 1], p), p, P, 'pink', at(1)); } else { const k = at(2); if (!at(3)) { link(g, P(1), P(3), { gap: 15, bend: 10, c: 'red', w: 4, upto: during(k, 0, 0.5) }); link(g, P(INF), P(5), { gap: 15, bend: 10, c: 'red', w: 3, dash: true, upto: during(k, 0.5, 1) }); link(g, P(0), P(4), { gap: 15, bend: 10, c: 'red', w: 3, dash: true, upto: during(k, 0.5, 1) }); } else { link(g, P(INF), P(4), { gap: 15, bend: 12, c: 'ink', w: 3, upto: during(at(3), 0, 0.5) }); link(g, P(4), P(INF), { gap: 15, bend: 22, c: 'red', w: 3, upto: during(at(3), 0.5, 1) }); const by = (a, b, h) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(a[0] + b[0]) / 2 + (h * (b[1] - a[1])) / d, (a[1] + b[1]) / 2 - (h * (b[0] - a[0])) / d]; }; math(g, 'g', ...by(P(INF), P(4), 24), { size: 15, o: at(3) }); math(g, 'n', ...by(P(4), P(INF), 34), { size: 15, c: 'red', o: at(3) }); } }
      math(g, 'B:\\ x \\mapsto a^2x + b', x, 34, { ...W, c: 'yellow', o: at(0) }); math(g, 'U:\\ x \\mapsto x + b', x, 60, { ...W, c: 'blue', o: at(0) }); math(g, 'G\\text{ is generated by}', x, 90, { ...W, size: 14, c: 'pink', o: at(1) }); math(g, 'U\\text{ and its conjugates}', x, 110, { ...W, size: 14, c: 'pink', o: at(1) }); math(g, 'N \\trianglelefteq G,\\ N \\ne \\{e\\}', x, 144, { ...W, c: 'red', o: at(2) }); math(g, 'G = NB', x, 172, { ...W, size: 17, o: at(3) }); rowC(g, 0, 'NU \\trianglelefteq NB = G \\Rightarrow NU = G', at(4), 'yellow', 16); rowC(g, 1, "G/N \\cong U/(U \\cap N)\\text{ abelian} \\Rightarrow G' \\le N", at(5), 'green', 15); rowC(g, 2, "G' = G \\Rightarrow N = G", at(5), 'ink');
    },
  },
  '6.10': {
    title: 'The small simple groups',
    beats: [
      { say: '$PSL_2(\\mathbb F_5)$ has $\\frac{5 \\cdot 24}{2} = 60$ elements and is simple. We know only one such group: $PSL_2(\\mathbb F_5) \\cong A_5$.' },
      { say: '$PSL_2(\\mathbb F_7)$ has $\\frac{7 \\cdot 48}{2} = 168$ elements. It is the next simple group that is not abelian, and it is new: $168$ is not $\\frac{n!}{2}$.' },
      { say: 'It moves the $8$ points of its projective line. It can also be seen as $GL_3(\\mathbb F_2)$, moving the $7$ points of this picture. (That the two agree we state without proof.)' },
      { say: 'The trace tells the order of an element. If $A$ has trace $t$ and determinant $1$, then $A^2 = tA - I$. So $t = 0$ gives $A^2 = -I$, order $2$ in $PSL_2$.' },
      { say: '$t = \\pm 1$ gives $A^3 = \\mp I$: order $3$. For $q = 7$, $t = \\pm 3$ gives order $4$, and $t = \\pm 2$ gives order $7$ (or $A = \\pm I$).' },
      { say: 'All finite simple groups are known: cyclic of prime order, $A_n$ for $n \\ge 5$, families of matrix groups, and $26$ single ones. The proof fills thousands of pages.' },
      { say: 'Choose a trace in $PSL_2(\\mathbb F_7)$ and see how an element with it moves the $8$ points.' },
    ],
    controls: [slider('t', 'trace', 0, 3, 1, 3, (i) => ['0', '±1', '±2', '±3'][i])],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (end || (at(3) && !at(5))) { const t = end ? v.t : at(4) ? 1 : 0, M = [0, -1, 1, t], P = points(g, 7, [106, 108], 84), k = orderP(M, 7); arrows(g, mob(M, 7), 7, P, HUES[t], end ? 1 : at(4) || at(3)); const x = 228, W = { align: 'left', size: 16 }; math(g, `A = \\begin{pmatrix} 0 & -1 \\\\ 1 & ${t} \\end{pmatrix}`, x, 50, W); math(g, `\\text{order }${k}`, x, 104, { ...W, c: 'yellow', size: 18 }); if (end) { math(g, `${[21, 56, 48, 42][t]}\\text{ elements}`, x, 138, W); rowC(g, 0.4, '1 + 21 + 56 + 48 + 42 = 168', 1, 'green', 17); } else { rowC(g, 0, 'A^2 = tA - I', 1, 'yellow', 18); rowC(g, 1.1, at(4) ? 't = 1:\\quad A^3 = A^2 - A = -I' : 't = 0:\\quad A^2 = -I', 1, 'ink'); } return; }
      if (at(5)) { [['C_p', 'prime order'], ['A_n,\\ n \\ge 5', 'even permutations'], ['PSL_n(\\mathbb F_q),\\ \\dots', 'matrix groups'], ['M_{11}, \\dots, M', '26 single ones']].forEach(([s, w], i) => { const o = clamp(at(5) * 4 - i), y = 34 + 46 * i; g.rect(40, y - 17, 320, 36, { c: HUES[i], fill: 0.14, w: 2, o }); math(g, s, 130, y + 1, { size: 17, o }); word(g, w, 280, y + 1, { size: 14, c: HUES[i], o }); }); rowC(g, 0.3, '\\text{the list is complete (not proved here)}', at(5), 'ink'); return; }
      if (at(2)) { const o = at(2), F = [[110, 26], [44, 140], [176, 140], [77, 83], [143, 83], [110, 140], [110, 102]]; g.line([F[0], F[1], F[2], F[0]], { c: 'soft', w: 2, o }); [[0, 5], [1, 4], [2, 3]].forEach(([a, b]) => g.line([F[a], F[b]], { c: 'soft', w: 2, o })); g.circle([110, 102], 38, { c: 'soft', w: 2, o }); F.forEach((p) => g.dot(p, { c: 'yellow', r: 7, o })); word(g, '7 points', 110, 176, { size: 14, c: 'yellow', o }); points(g, 7, [294, 92], 66, o, () => 'blue'); word(g, '8 points', 294, 192, { size: 14, c: 'blue', o }); rowC(g, 0.3, 'GL_3(\\mathbb F_2) \\cong PSL_2(\\mathbb F_7)', o, 'green', 18); return; }
      const T = [['A_5', 60], ['PSL_2(\\mathbb F_7)', 168], ['A_6', 360]]; T.forEach(([s, n], i) => { const o = i === 0 ? at(0) : at(1), w = n * 0.8; g.rect(90, 40 + 50 * i, w * (i ? clamp(at(1) * 2) : at(0)), 26, { c: HUES[i + 1], fill: 0.4, w: 2, o }); math(g, s, 46, 53 + 50 * i, { size: i === 1 ? 13 : 16, o }); math(g, String(n), 90 + w - 24, 53 + 50 * i, { size: 14, o }); }); rowC(g, 0, 'PSL_2(\\mathbb F_5) \\cong A_5', at(0), 'yellow', 18); rowC(g, 1.1, '|PSL_2(\\mathbb F_7)| = 168', at(1), 'green', 17);
    }, fade: [2, 3, 5],
  },
  6.11: {
    title: 'Inside a solvable group',
    beats: [
      { say: 'Let $G$ be finite and solvable, and $N$ a normal subgroup, not $\\{e\\}$, as small as possible. $N\'$ is also normal in $G$ and smaller than $N$. So $N\' = \\{e\\}$: $N$ is abelian.' },
      { say: 'The elements of $N$ with $x^p = e$ form a subgroup, again normal in $G$. So it is all of $N$, and $N \\cong C_p \\times \\dots \\times C_p$: a vector space over $\\mathbb F_p$. In $S_4$ it is $V$.' },
      { say: 'Now let $M$ be a maximal subgroup. If $N \\le M$, look at $M/N$ in $G/N$, a smaller group: same index.' },
      { say: 'If not, $NM = G$. Then $N \\cap M$ is normal in $G$, as $M$ and the abelian $N$ both keep it. So it is $\\{e\\}$, and the index of $M$ is $|N|$: a power of a prime.' },
      { say: 'In $A_5$ this fails: $D_5$ is maximal of index $6$. So $A_5$ is not solvable.' },
      { say: 'Stated without proof: the normal nilpotent subgroups generate the largest one, the Fitting subgroup. For each prime intersect all its Sylow subgroups, then multiply the results. In $S_4$ this is $V$.' },
      { say: 'Choose a maximal subgroup of $S_4$ and read off its index.' },
    ],
    controls: [slider('k', 'subgroup', 0, 2, 1, 1, (i) => ['A₄', 'D₄', 'S₃'][i])],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); const Q = { S: [110, 26, 'S_4'], A: [40, 82, 'A_4'], D: [110, 82, 'D_4'], T: [180, 82, 'S_3'], V: [76, 140, 'V'], e: [110, 196, 'e'] }, E = [['S', 'A'], ['S', 'D'], ['S', 'T'], ['A', 'V'], ['D', 'V'], ['V', 'e'], ['T', 'e']], pick = end ? 'ADT'[v.k] : at(3) ? 'T' : at(2) ? 'A' : null, o = end ? 1 : at(1) || 0.001;
      if (!end && at(4) && !at(5)) { const k = at(4); node(g, 'A_5', [110, 40], { r: 22, size: 16, c: 'red', o: k }); [['A_4', 5], ['D_5', 6], ['S_3', 10]].forEach(([s, i], j) => { const p = [40 + 70 * j, 140]; g.line([[110, 62], [p[0], 118]], { c: i === 6 || i === 10 ? 'red' : 'soft', w: 2, o: k }); node(g, s, p, { r: 20, size: 15, c: i === 5 ? 'green' : 'red', o: k }); word(g, `index ${i}`, p[0], 180, { size: 13, o: k, c: i === 5 ? 'green' : 'red' }); }); math(g, '6\\text{ and }10\\text{ are not}', 314, 78, { size: 14, c: 'red', o: k }); math(g, '\\text{powers of a prime}', 314, 100, { size: 14, c: 'red', o: k }); rowC(g, 0.3, 'A_5\\text{ is not solvable}', k, 'red', 18); return; }
      if (!end && !at(1)) { const k = at(0); g.circle([120, 104], 86, { c: 'blue', w: 3, o: k }); g.circle([120, 124], 50, { c: 'yellow', w: 3, fill: 0.15, o: k }); g.circle([120, 138], 22, { c: 'red', w: 2, dash: true, o: during(k, 0.4, 1) }); math(g, 'G', 120, 36, { size: 17, c: 'blue', o: k }); math(g, 'N', 120, 92, { size: 17, c: 'yellow', o: k }); math(g, "N'", 120, 138, { size: 15, c: 'red', o: during(k, 0.4, 1) }); math(g, "N' \\trianglelefteq G,\\ N' < N", 300, 80, { size: 15, o: during(k, 0.4, 1) }); math(g, "N' = \\{e\\}", 300, 114, { size: 17, c: 'yellow', o: during(k, 0.6, 1) }); return; }
      E.forEach(([a, b]) => g.line([Q[a], Q[b]].map((q) => q.slice(0, 2)), { c: pick && a === 'S' && b === pick ? 'yellow' : 'soft', w: pick && a === 'S' && b === pick ? 5 : 2, o })); for (const [k, [x, y, s]] of Object.entries(Q)) node(g, s, [x, y], { r: 17, size: 14, c: k === 'V' ? 'green' : k === pick ? 'yellow' : k === 'S' ? 'blue' : 'soft', o }); const x = 230, W = { align: 'left', size: 15 };
      if (end) { const [i, t] = [[2, 'V \\le A_4:\\text{ in }S_4/V \\cong S_3'], [3, 'V \\le D_4:\\text{ in }S_4/V \\cong S_3'], [4, 'V \\cap S_3 = \\{e\\}:\\text{ index }|V|']][v.k]; math(g, `\\text{index }${i}`, x, 60, { ...W, size: 20, c: 'yellow' }); rowC(g, 0.3, t, 1, 'green', 17); return; }
      math(g, 'N = V \\cong C_2 \\times C_2', x, 40, { ...W, c: 'green', o: at(1) }); math(g, '\\text{a plane over }\\mathbb F_2', x, 64, { ...W, size: 14, o: at(1) }); math(g, 'N \\le M:\\text{ go to }G/N', x, 104, { ...W, size: 14, o: at(2) }); math(g, 'N \\not\\le M:', x, 134, { ...W, c: 'yellow', o: at(3) }); math(g, '[G : M] = |N|', x, 160, { ...W, c: 'yellow', o: at(3) }); rowC(g, 0, 'x^p = e:\\quad N \\cong C_p \\times \\dots \\times C_p', at(1), 'green'); rowC(g, 1, 'NM = G,\\quad N \\cap M \\trianglelefteq G', at(3), 'yellow'); rowC(g, 2, '\\text{Fitting subgroup of }S_4:\\ V', at(5), 'pink');
    }, fade: [1, 4, 5],
  },
};
