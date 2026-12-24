// Chapter 16, second part: orthogonality, the sum of squares, splitting characters, tables, normal subgroups, products.
import { HUES, clamp, hud, link, math, node, range, rowC, slider } from './lib.js';
import { say } from './l13.js';
import { ct } from './l16.js';
export const S4H = ['e', '2', '2{,}2', '3', '4'], S4S = [1, 6, 3, 8, 6], S4X = [[1, 1, 1, 1, 1], [1, -1, 1, 1, -1], [2, 0, 2, -1, 0], [3, 1, -1, 0, -1], [3, -1, -1, 0, 1]], rowsOf = (X, sizes) => [...(sizes ? [['\\text{size}', ...sizes]] : []), ...X.map((x, i) => [`\\chi_${i + 1}`, ...x])];
/** A sum written with signs. */
export const plus = (L) => L.map((a, i) => (i ? (a < 0 ? ` - ${-a}` : ` + ${a}`) : `${a}`)).join('');
const S3L = ['e', 'r', 'r^2', 's', 'rs', 'r^2s'], S3E = [[1, 1, 1, 1, 1, 1], [1, 1, 1, -1, -1, -1], [2, -1, -1, 0, 0, 0], [3, 0, 0, 1, 1, 1]], S3N = ['\\chi_1', '\\chi_2', '\\chi_3', '\\pi'], dot = (a, b, s) => a.reduce((t, x, i) => t + x * b[i] * (s ? s[i] : 1), 0);
const GROUPS = [['S_3', [1, 1, 2]], ['D_4', [1, 1, 1, 1, 2]], ['A_4', [1, 1, 1, 3]], ['D_6', [1, 1, 1, 1, 2, 2]], ['S_4', [1, 1, 2, 3, 3]], ['A_5', [1, 3, 3, 4, 5]], ['S_5', [1, 1, 4, 4, 5, 5, 6]]];
const squares = (g, d, o, y = 104) => { const t = d.reduce((a, b) => a + b, 0), s = Math.min(38, (350 - 8 * d.length) / t); let x = 200 - (s * t + 8 * (d.length - 1)) / 2; d.forEach((k, i) => { const q = typeof o === 'function' ? o(i) : o; range(k, (a) => range(k, (b) => g.rect(x + s * a + 1, y - (s * k) / 2 + s * b + 1, s - 2, s - 2, { c: HUES[i % HUES.length], w: 1.5, fill: 0.3, o: q }))); say(g, `${k}^2`, x + (s * k) / 2, y + (s * k) / 2 + 14, q, HUES[i % HUES.length], 16); x += s * k + 8; }); };
const D4X = [[1, 1, 1, 1, 1], [1, 1, 1, -1, -1], [1, 1, -1, 1, -1], [1, 1, -1, -1, 1], [2, -2, 0, 0, 0]];
const EIG = [['1', '1', '1'], ['1', '1', '-1'], ['1', '-1', '-1'], ['1', '\\omega', '\\omega^2'], ['-1', 'i', '-i']], EXP = [[0, 0, 0], [0, 0, 6], [0, 6, 6], [0, 4, 8], [6, 3, 9]], ROOT = { 0: '1', 3: 'i', 4: '\\omega', 6: '-1', 8: '\\omega^2', 9: '-i' };

export default {
  16.6: {
    title: 'Different characters are orthogonal',
    beats: [
      { say: 'Write a character as a list of its values on all elements of $G$. Here are three irreducible characters of $S_3$: the trivial one, the sign, and the triangle.' },
      { say: 'Multiply two different lists entry by entry and add: the sum is $0$. A list with itself gives $6 = |G|$. So define $\\langle \\chi, \\psi \\rangle = \\frac{1}{|G|}\\sum_g \\chi(g)\\overline{\\psi(g)}$.' },
      { say: 'Why is this so? Let $V$, $W$ be irreducible over $\\mathbb C$, and $P : W \\to V$ any linear map. Then $T = \\sum_g gPg^{-1}$ respects the action. If $V \\not\\cong W$, then $T = 0$ by Schur.' },
      { say: 'Let $P$ have a single $1$, in row $i$ and column $j$. The entry of $T$ at this place is $\\sum_g g_{ii}\\,(g^{-1})_{jj}$, with $g$ on $V$ and $g^{-1}$ on $W$. So this sum is $0$.' },
      { say: 'Add over all $i$ and $j$. The diagonal entries give the traces: $\\sum_g \\chi(g)\\psi(g^{-1}) = 0$. And $\\psi(g^{-1}) = \\overline{\\psi(g)}$. So $\\langle \\chi, \\psi \\rangle = 0$.' },
      { say: 'Now let $W = V$, with $d = \\dim V$. Then $T$ is a number $\\lambda$. Compare traces: $\\lambda d = |G|\\operatorname{tr} P$. So the sum is $\\frac{|G|}{d}$ for $i = j$ and $0$ otherwise. In all: $\\langle \\chi, \\chi \\rangle = 1$.' },
      { say: 'Choose two rows. The last one is $\\pi$, the number of fixed points, and it is not irreducible.' },
    ],
    controls: [slider('a', 'first row', 1, 4, 1, 3), slider('b', 'second row', 1, 4, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? 1 : 1 - at(2), [i, j] = end ? [v.a - 1, v.b - 1] : [1, 2], P = S3E[i].map((x, k) => x * S3E[j][k]), on = end ? 1 : at(1); if (a > 0) ct(g, S3L, [...S3E.slice(0, end ? 4 : 3).map((x, k) => [S3N[k], ...x]), [`${S3N[i]}${S3N[j]}`, ...P]], { x: 24, w: 352, y: 26, h: end ? 30 : 34, first: 64, size: 17, o: a, show: (r, c) => (r === (end ? 4 : 3) ? (c < 0 ? on : clamp(on * 6 - c)) : end || r < 0 ? 1 : clamp(at(0) * 4 - r)), lit: (r) => (r === (end ? 4 : 3) ? 'yellow' : on > 0.1 && (r === i || r === j) ? 'blue' : null) });
      if (end) { const s = dot(S3E[i], S3E[j]); rowC(g, 0.2, `\\langle ${S3N[i]}, ${S3N[j]} \\rangle = \\tfrac16(${plus(P)}) = ${s / 6}`, 1, 'yellow', 17); rowC(g, 1.6, i === j ? (s === 6 ? '\\text{irreducible}' : '\\text{not irreducible: }1^2 + 1^2 = 2') : s ? '\\text{they have a part in common}' : '\\text{orthogonal}', 1, 'green', 16); return; }
      const b = at(2); if (b > 0) { const box = (x, s, c, m, o) => { g.rect(x, 56, 74, 74, { c, w: 2, fill: 0.08, o }); say(g, s, x + 37, 146, o, c, 16); if (m) { const [r, k] = m; const z = [x + 6 + 21 * k, 62 + 21 * r]; g.rect(z[0], z[1], 20, 20, { c, w: 2, fill: 0.5, o }); } }, q = at(3); say(g, 'T = \\textstyle\\sum_g \\; g \\, P \\, g^{-1}', 200, 24, b, 'yellow', 19); box(60, 'g', 'blue', q > 0 ? [1, 1] : null, b); box(163, 'P', 'ink', q > 0 ? [1, 2] : null, b); box(266, 'g^{-1}', 'pink', q > 0 ? [2, 2] : null, b); if (q > 0) { say(g, 'g_{ii}', 97, 172, q, 'blue', 17); say(g, '1', 200, 172, q, 'ink', 17); say(g, '(g^{-1})_{jj}', 303, 172, q, 'pink', 17); } }
      rowC(g, 0, at(4) > 0 ? '\\textstyle\\sum_g \\chi(g)\\,\\psi(g^{-1}) = 0' : 'V \\not\\cong W \\;\\Rightarrow\\; T = 0', at(4) > 0 ? at(4) : b, 'ink', 17); rowC(g, 1.1, '\\langle \\chi, \\psi \\rangle = 0\\text{ for }V \\not\\cong W', at(4), 'yellow', 17); rowC(g, 2.2, '\\langle \\chi, \\chi \\rangle = d \\cdot \\tfrac{1}{d} = 1', at(5), 'green', 17); if (!b) rowC(g, 0.6, '2 - 1 - 1 + 0 + 0 + 0 = 0', at(1), 'yellow', 19);
    }, fade: [2],
  },
  16.7: {
    title: 'The squares of the degrees',
    beats: [
      { say: 'Let $G$ act on itself by multiplication from the left, and take the elements as a basis of a space $\\mathbb C[G]$ of dimension $|G|$. Here $r$ moves the six elements of $S_3$.' },
      { say: 'If $g \\ne e$, no element stays, since $gx = x$ gives $g = e$. So the character is $\\rho(g) = 0$ for $g \\ne e$, and $\\rho(e) = |G|$.' },
      { say: 'How often does an irreducible $V_i$ of degree $d_i$ occur? $\\langle \\rho, \\chi_i \\rangle = \\frac{1}{|G|}\\,|G|\\,\\overline{\\chi_i(e)} = d_i$. So $d_i$ times.' },
      { say: 'All copies of $V_i$ together have dimension $d_i \\cdot d_i$. So $|G| = \\sum d_i^2$. For $S_3$: $6 = 1 + 1 + 4$. The list is complete.' },
      { say: 'How many irreducibles are there? Their characters are orthogonal, so independent, and constant on classes. So there are at most as many as classes.' },
      { say: 'Let $f$ be constant on classes and orthogonal to all $\\chi_i$. Then $T = \\sum_g \\overline{f(g)}\\,g$ respects the action. On $V_i$ it is a number by Schur, with trace $\\sum_g \\overline{f(g)}\\chi_i(g) = 0$. So $T = 0$.' },
      { say: 'So $T = 0$ on every representation, also on $\\mathbb C[G]$. But there $T$ sends $e$ to $\\sum_g \\overline{f(g)}\\,g$. So $f = 0$. So there are exactly as many irreducibles as classes.' },
      { say: 'Choose a group. The areas add up to its order.' },
    ],
    controls: [slider('k', 'group', 0, 6, 1, 5, (i) => ['S₃', 'D₄', 'A₄', 'D₆', 'S₄', 'A₅', 'S₅'][i])],
    draw(g, at, v) {
      hud(g); if (at(7) > 0) { const [n, d] = GROUPS[v.k]; squares(g, d, 1); rowC(g, 0, `|${n}| = ${d.map((x) => x * x).join(' + ')} = ${d.reduce((s, x) => s + x * x, 0)}`, 1, 'yellow', 17); rowC(g, 1.3, `${d.length}\\text{ irreducibles, }${d.length}\\text{ classes}`, 1, 'green', 17); return; }
      const a = 1 - at(3); if (a > 0) { const P = range(6, (i) => (i < 3 ? [80 + 60 * Math.cos((2 * Math.PI * i) / 3 + 1.57) + 30, 104 - 60 * Math.sin((2 * Math.PI * i) / 3 + 1.57)] : [290 + 60 * Math.cos((2 * Math.PI * (i - 3)) / 3 + 1.57), 104 - 60 * Math.sin((2 * Math.PI * (i - 3)) / 3 + 1.57)])); range(6, (i) => link(g, P[i], P[i < 3 ? (i + 1) % 3 : 3 + ((i - 2) % 3)], { gap: 19, c: 'yellow', w: 3, o: a, upto: clamp(at(0) * 1.5) })); P.forEach((p, i) => node(g, S3L[i], p, { r: 17, size: 15, c: i < 3 ? 'blue' : 'pink', o: a })); say(g, 'r', 200, 104, a, 'yellow', 22); }
      const b = at(3) * (1 - at(4)); if (b > 0) squares(g, [1, 1, 2], (i) => b * clamp(at(3) * 3 - i));
      const c = at(4); if (c > 0) { const cols = ['blue', 'yellow', 'green']; [[1, 'e'], [3, '2'], [2, '3']].forEach(([n, s], i) => { g.rect(60 + 96 * i, 40, 86, 60, { c: cols[i], w: 2, fill: 0.2, o: c }); say(g, `\\text{class of }${['e', 's', 'r'][i]}`, 103 + 96 * i, 58, c, 'ink', 14); range(n, (k) => g.dot([103 + 96 * i + 20 * (k - (n - 1) / 2), 82], { c: cols[i], r: 6, o: c })); void s; }); say(g, '\\chi_1,\\ \\chi_2,\\ \\chi_3', 200, 128, c, 'ink', 19); say(g, 'T = \\textstyle\\sum_g \\overline{f(g)}\\,g', 200, 166, at(5), 'pink', 19); }
      rowC(g, 0, at(4) > 0 ? '|G| = \\textstyle\\sum d_i^2' : '\\rho(e) = |G|,\\quad \\rho(g) = 0\\text{ for }g \\ne e', at(4) > 0 ? 1 : at(1), 'yellow', 17); rowC(g, 1.1, at(4) > 0 ? 'f\\text{ orthogonal to all }\\chi_i \\;\\Rightarrow\\; f = 0' : 'V_i\\text{ occurs }d_i\\text{ times}', at(4) > 0 ? at(6) : at(2), 'green', 17); rowC(g, 2.2, at(4) > 0 ? '\\text{irreducibles} = \\text{classes in number}' : '6 = 1^2 + 1^2 + 2^2', at(4) > 0 ? at(6) : at(3), 'pink', 17);
    }, fade: [3, 4],
  },
  16.8: {
    title: 'Splitting a character',
    beats: [
      { say: 'By Maschke every $V$ is a sum of irreducibles, $V_i$ taken $m_i$ times. So its character is $\\chi = \\sum m_i\\chi_i$. How do we find the $m_i$ from the numbers $\\chi(g)$?' },
      { say: 'Take the inner product with $\\chi_i$: all other terms vanish. So $m_i = \\langle \\chi, \\chi_i \\rangle$. With classes: add size times value times value, and divide by $|G|$.' },
      { say: 'Example: $S_3$ on $\\mathbb C^3$ has $\\pi = 3, 1, 0$. With $\\chi_1$: $\\frac16(3 + 3) = 1$. With the sign: $\\frac16(3 - 3) = 0$. With $\\chi_3$: $\\frac16 \\cdot 6 = 1$. So $\\pi = \\chi_1 + \\chi_3$.' },
      { say: 'So the character knows all $m_i$. Two representations with the same character are isomorphic: over $\\mathbb C$ the traces lose nothing.' },
      { say: 'And $\\langle \\chi, \\chi \\rangle = \\sum m_i^2$. So $\\chi$ is irreducible exactly when this is $1$. No subspace has to be looked for.' },
      { say: 'If $G$ permutes points, $\\langle \\pi, 1 \\rangle$ is the average number of fixed points: the number of orbits. $\\pi^2$ counts fixed pairs, so $\\langle \\pi, \\pi \\rangle$ is the number of orbits on pairs.' },
      { say: 'If every pair of different points can be moved to every other one, there are two orbits on pairs. Then $\\langle \\pi - 1, \\pi - 1 \\rangle = 2 - 2 + 1 = 1$: so $\\pi - 1$ is irreducible.' },
      { say: 'Choose the $m_i$ for $S_3$, and see how the inner products find them again.' },
    ],
    controls: [slider('a', '$m_1$', 0, 4, 1, 1), slider('b', '$m_2$', 0, 4, 1, 2), slider('c', '$m_3$', 0, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, m = end ? [v.a, v.b, v.c] : [1, 0, 1], X = [[1, 1, 1], [1, -1, 1], [2, 0, -1]], s = [1, 3, 2], chi = range(3, (j) => dot(m, X.map((x) => x[j]))), a = end ? 1 : 1 - at(5); if (a > 0) ct(g, ['e', 's', 'r'], [['\\text{size}', ...s], ...X.map((x, i) => [`\\chi_${i + 1}`, ...x]), [end ? '\\chi' : '\\pi', ...chi]], { x: 30, w: 230, y: 24, h: 33, size: 18, o: a, lit: (i) => (i === 4 ? 'yellow' : i > 0 && (end || at(2) > 0) && m[i - 1] ? 'green' : null), show: (i) => (end || i < 1 ? 1 : i === 4 ? clamp(at(0) * 5 - 3.8) : clamp(at(0) * 5 - i)) }); if (a > 0) X.forEach((x, i) => { const t = end ? 1 : clamp(at(2) * 3 - i); say(g, `m_${i + 1} = ${dot(chi, x, s) / 6}`, 326, 90 + 33 * i, t * a, m[i] ? 'green' : 'soft', 18); });
      if (end) { rowC(g, 0, `m_3 = \\tfrac16(${plus([2 * chi[0], -2 * chi[2]])}) = ${m[2]}`, 1, 'green', 17); rowC(g, 1.4, `\\langle \\chi, \\chi \\rangle = ${m.map((x) => `${x}^2`).join(' + ')} = ${dot(m, m)}`, 1, 'yellow', 17); return; }
      const b = at(5); if (b > 0) { const n = 4, q = 34; range(n, (i) => range(n, (j) => { const d = i === j; g.rect(132 + q * i, 30 + q * j, q - 4, q - 4, { c: d ? 'blue' : 'yellow', w: 2, fill: d ? 0.45 : at(6) > 0 ? 0.35 : 0.12, o: b }); math(g, `${i + 1}${j + 1}`, 147 + q * i, 45 + q * j, { size: 13, o: b }); })); say(g, 'x = y', 60, 60, b, 'blue', 17); say(g, 'x \\ne y', 60, 100, at(6), 'yellow', 17); say(g, '(x, y)', 336, 90, b, 'soft', 17); }
      rowC(g, 0, at(5) > 0 ? '\\langle \\pi, 1 \\rangle = \\text{orbits on points}' : 'm_i = \\langle \\chi, \\chi_i \\rangle', at(5) > 0 ? b : at(1), at(5) > 0 ? 'ink' : 'yellow', 17); rowC(g, 1.1, at(5) > 0 ? '\\langle \\pi, \\pi \\rangle = \\text{orbits on pairs}' : '\\text{equal characters} \\Rightarrow \\text{isomorphic}', at(5) > 0 ? b : at(3), at(5) > 0 ? 'ink' : 'pink', 17); rowC(g, 2.2, at(5) > 0 ? '\\text{two orbits on pairs} \\Rightarrow \\pi - 1\\text{ irreducible}' : '\\langle \\chi, \\chi \\rangle = \\textstyle\\sum m_i^2', at(5) > 0 ? at(6) : at(4), 'green', 17);
    }, fade: [5],
  },
  16.9: {
    title: 'Building the table of S₄',
    beats: [
      { say: 'A character table has a row for each irreducible character and a column for each class. It is square. $S_4$ has five classes, named here by their cycles, with $1, 6, 3, 8, 6$ elements.' },
      { say: '$G/G\'$ has order $2$. So there are two rows of degree $1$: the trivial one and the sign.' },
      { say: '$S_4$ moves each pair of points to each other pair. So $\\pi - 1$, fixed points minus $1$, is irreducible: $3, 1, -1, 0, -1$. Times the sign it gives another row.' },
      { say: 'One row is missing. The squares of the degrees add up to $24$: $24 - 1 - 1 - 9 - 9 = 4$. So its degree is $2$.' },
      { say: 'Columns help. Multiply the column of $x$ by $\\sqrt{|\\text{class}|/|G|}$. Then the rows are orthogonal of length $1$: $MM^* = 1$. $M$ is square, so $M^*M = 1$: the columns are orthogonal as well.' },
      { say: 'So in the column $(2)$: $1 - 1 + 2x + 3 - 3 = 0$, so $x = 0$. In the same way $2, -1, 0$. This row comes from $S_4 \\to S_3$ and the triangle.' },
      { say: 'Choose two columns. Different ones give $0$. A column with itself gives $|G|$ divided by the size of the class.' },
    ],
    controls: [slider('a', 'column', 1, 5, 1, 2), slider('b', 'column', 1, 5, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b] = end ? [v.a - 1, v.b - 1] : [0, 1], P = S4X.map((x) => x[a] * x[b]), T = P.reduce((s, x) => s + x, 0), known = [0, 1, 3, 4]; ct(g, S4H, rowsOf(S4X, S4S), { x: 30, w: 340, y: 22, h: 29, size: 17, show: (i, j) => { if (end || i < 1) return end ? 1 : i === -1 ? 1 : clamp(at(0) * 2); const k = i - 1; if (k < 2) return at(1); if (k > 2) return clamp(at(2) * 2 - (k - 3)); return j < 0 ? at(3) : j === 0 ? at(3) : clamp(at(5) * 4 - j + 1); }, lit: (i, j) => (end ? (i > 0 && (j === a || j === b) ? 'yellow' : null) : i === 3 && j >= 0 ? 'yellow' : at(5) > 0 && i > 0 && j < 2 ? 'blue' : at(4) > 0 && at(5) === 0 && i > 0 && j === 1 ? 'blue' : null) }); void known;
      if (end) { rowC(g, 0.3, `${plus(P)} = ${T}`, 1, 'yellow', 19); rowC(g, 1.6, a === b ? `24 : ${S4S[a]} = ${T}` : '\\text{orthogonal}', 1, 'green', 17); return; }
      rowC(g, 0, '24 = 1 + 1 + 9 + 9 + 2^2', at(3), 'yellow', 17); rowC(g, 1.1, 'MM^* = 1 \\;\\Rightarrow\\; M^*M = 1', at(4), 'blue', 17); rowC(g, 2.2, '\\text{column }(2) : \\; 1 - 1 + 2x + 3 - 3 = 0', at(5), 'green', 16);
    }, fade: [],
  },
  '16.10': {
    title: 'Normal subgroups from the table',
    beats: [
      { say: 'If $\\chi(g) = \\chi(e) = d$, then $d$ roots of unity add up to $d$. So all of them are $1$, and $g$ acts as the identity. These $g$ form a normal subgroup, the kernel of $\\chi$.' },
      { say: 'In the table of $S_4$: the sign is $1$ on $1 + 3 + 8 = 12$ elements, this is $A_4$. The row $\\chi_3$ is $2$ on $1 + 3 = 4$ elements, this is $V_4$.' },
      { say: 'Do we find all normal subgroups $N$? Let $G$ act on the space with basis $G/N$. Exactly the elements of $N$ act as the identity. Split this into irreducibles: $N$ is the intersection of their kernels.' },
      { say: 'So the table shows whether $G$ is simple: then every row but the first has the value $\\chi(e)$ only in the column of $e$.' },
      { say: 'Now $D_4$: $|G/G\'| = 4$, so four rows of degree $1$, and $8 = 4 + 2^2$. The columns give the last row: $2, -2, 0, 0, 0$.' },
      { say: '$Q_8$ also has $G/G\' \\cong C_2 \\times C_2$ and five classes of the same sizes. So its table is the same. But $D_4$ has five elements of order $2$, and $Q_8$ has one. The table does not determine the group.' },
      { say: 'Choose a row of the table of $S_4$ and read off its kernel.' },
    ],
    controls: [slider('i', 'row', 1, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? 1 : 1 - at(4), hit = (k, j) => S4X[k][j] === S4X[k][0]; if (a > 0) ct(g, S4H, rowsOf(S4X, S4S), { x: 30, w: 340, y: 22, h: 29, size: 17, o: a, lit: (i, j) => { if (i < 1 || j < 0) return null; const k = i - 1; if (end) return k === v.i - 1 && hit(k, j) ? 'yellow' : null; if (at(1) > 0 && (k === 1 || k === 2)) return hit(k, j) ? (k === 1 ? 'yellow' : 'green') : null; return at(1) === 0 && j === 0 ? 'blue' : null; } });
      if (end) { const k = v.i - 1, S = S4S.filter((_, j) => hit(k, j)), n = S.reduce((s, x) => s + x, 0); rowC(g, 0.2, `|\\ker \\chi_${v.i}| = ${S.length > 1 ? `${S.join(' + ')} = ` : ''}${n}`, 1, 'yellow', 19); rowC(g, 1.6, `\\ker \\chi_${v.i} = ${['S_4', 'A_4', 'V_4', '\\{e\\}', '\\{e\\}'][k]},\\quad ${24 / n}\\text{ different ${n === 24 ? 'matrix' : 'matrices'}}`, 1, 'green', 16); return; }
      const b = at(4); g.rect(83, 95, 56, 114 * at(3), { c: 'pink', w: 3, fill: 0, o: at(3) * (1 - b) }); if (b > 0) ct(g, at(5) > 0 ? ['1', '-1', '\\pm i', '\\pm j', '\\pm k'] : ['e', 'r^2', 'r', 's', 'rs'], rowsOf(D4X, [1, 1, 2, 2, 2]), { x: 30, w: 340, y: 22, h: 29, size: 17, o: b, lit: (i) => (i === 5 ? 'yellow' : null), show: (i) => (i === 5 ? clamp(at(4) * 2 - 1) : 1) }); say(g, at(5) > 0 ? 'Q_8' : 'D_4', 38, 22, b, 'pink', 18);
      rowC(g, 0, b > 0 ? '8 = 1 + 1 + 1 + 1 + 2^2' : '\\ker \\chi = \\{g : \\chi(g) = \\chi(e)\\}', b > 0 ? b : at(0), 'yellow', 17); rowC(g, 1.1, b > 0 ? 'D_4\\text{ and }Q_8\\text{ have the same table}' : '\\ker \\chi_2 = A_4,\\quad \\ker \\chi_3 = V_4', b > 0 ? at(5) : at(1), 'green', 17); rowC(g, 2.2, b > 0 ? '\\text{and are not isomorphic}' : 'N = \\textstyle\\bigcap \\ker \\chi_i', b > 0 ? at(5) : at(2), 'pink', 17);    }, fade: [4, 5],
  },
  16.11: {
    title: 'Products of characters',
    beats: [
      { say: 'Let $G$ act on $V$ and $W$. Then $G$ acts on $V \\otimes W$ by $g(v \\otimes w) = gv \\otimes gw$. If $g$ has eigenvalues $\\lambda_i$ on $V$ and $\\mu_j$ on $W$, it has all $\\lambda_i\\mu_j$ here.' },
      { say: 'The sum of all these products is $\\left(\\sum \\lambda_i\\right)\\left(\\sum \\mu_j\\right)$. So the character of $V \\otimes W$ is the product $\\chi_V\\chi_W$.' },
      { say: 'In $V \\otimes V$ we can exchange the factors. The space splits: symmetric tensors have $\\lambda_i\\lambda_j$ with $i \\le j$, alternating ones those with $i < j$.' },
      { say: 'The squares $\\lambda_i^2$ are the eigenvalues of $g^2$. So $\\mathrm{Sym}^2 V$ has the character $\\frac12(\\chi(g)^2 + \\chi(g^2))$, and $\\Lambda^2 V$ has $\\frac12(\\chi(g)^2 - \\chi(g^2))$.' },
      { say: 'Take $\\chi_4 = 3, 1, -1, 0, -1$ of $S_4$. Then $\\Lambda^2$ has $3, -1, -1, 0, 1$: this is $\\chi_5$. And $\\mathrm{Sym}^2$ has $6, 2, 2, 0, 0$.' },
      { say: 'Inner products split the last one: $6, 2, 2, 0, 0$ is $\\chi_1 + \\chi_3 + \\chi_4$. So products make new characters from old ones. This is the main way to fill a table.' },
      { say: 'Choose a class of $S_4$. The square shows the eigenvalues of $g$ on $V \\otimes V$, with $V$ from $\\chi_4$. Yellow is $\\mathrm{Sym}^2$, blue is $\\Lambda^2$.' },
    ],
    controls: [slider('k', 'class', 1, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? 1 : 1 - at(4); if (a > 0) { const s = 44, x0 = end ? 130 : 120, y0 = 46, sym = end ? 1 : at(2), E = end ? EIG[v.k - 1] : ['\\lambda_1', '\\lambda_2', '\\lambda_3'], F = end || sym ? E : ['\\mu_1', '\\mu_2', '\\mu_3']; range(3, (i) => { say(g, E[i], x0 - 24, y0 + s * (i + 0.5), a, 'ink', 17); say(g, F[i], x0 + s * (i + 0.5), y0 - 16, a, 'ink', 17); }); range(3, (i) => range(3, (j) => { const q = end ? 1 : clamp(at(0) * 9 - 3 * i - j); g.rect(x0 + s * j + 2, y0 + s * i + 2, s - 4, s - 4, { c: sym > 0 ? (i <= j ? 'yellow' : 'blue') : 'green', w: 2, fill: 0.25, o: q * a }); say(g, end ? ROOT[(EXP[v.k - 1][i] + EXP[v.k - 1][j]) % 12] : sym ? `\\lambda_${i + 1}\\lambda_${j + 1}` : `\\lambda_${i + 1}\\mu_${j + 1}`, x0 + s * (j + 0.5), y0 + s * (i + 0.5), q * a, 'ink', end ? 17 : 14); })); if (!end) { say(g, '\\mathrm{Sym}^2', 318, 76, at(2) * a, 'yellow', 18); say(g, '\\Lambda^2', 318, 146, at(2) * a, 'blue', 18); } }
      if (end) { const k = v.k - 1, c = S4X[3][k], d = [3, 3, 3, 0, -1][k]; say(g, `\\text{class }${S4H[k]}`, 330, 60, 1, 'soft', 16); say(g, `\\chi(g) = ${c}`, 330, 96, 1, 'ink', 17); say(g, `\\chi(g^2) = ${d}`, 330, 130, 1, 'ink', 17); rowC(g, 0, `\\mathrm{Sym}^2 : \\; \\tfrac12(${c * c} ${d < 0 ? '-' : '+'} ${Math.abs(d)}) = ${(c * c + d) / 2}`, 1, 'yellow', 18); rowC(g, 1.4, `\\Lambda^2 : \\; \\tfrac12(${c * c} ${d < 0 ? '+' : '-'} ${Math.abs(d)}) = ${(c * c - d) / 2}`, 1, 'blue', 18); return; }
      ct(g, S4H, [['\\chi_4', ...S4X[3]], ['\\chi_4(g^2)', 3, 3, 3, 0, -1], ['\\Lambda^2', ...S4X[4]], ['\\mathrm{Sym}^2', 6, 2, 2, 0, 0]], { x: 20, w: 360, y: 32, h: 34, first: 78, size: 18, o: at(4), lit: (i) => (i === 2 ? 'blue' : i === 3 ? 'yellow' : null), show: (i) => clamp(at(4) * 4 - i) });
      rowC(g, 0, '\\chi_{V \\otimes W} = \\chi_V\\,\\chi_W', at(1), 'green', 17); rowC(g, 1.1, at(4) > 0 ? '\\Lambda^2 = \\chi_5' : '\\tfrac12(\\chi(g)^2 \\pm \\chi(g^2))', at(4) > 0 ? at(4) : at(3), 'yellow', 17); rowC(g, 2.2, '\\mathrm{Sym}^2 = \\chi_1 + \\chi_3 + \\chi_4', at(5), 'pink', 17);
    }, fade: [2, 4],
  },
};
