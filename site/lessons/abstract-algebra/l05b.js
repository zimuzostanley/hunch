// Chapter 5, second part: semidirect products and groups of small order.
import { HUES, clamp, during, gcd, hasse, hud, link, math, mod, node, pt, range, ring, row, rowC, slider, word } from './lib.js';
const COUNT = [1, 1, 1, 2, 1, 2, 1, 5, 2, 2, 1, 5, 1, 2, 1, 14, 1, 5, 1, 5, 2, 2, 1, 15, 2, 2, 5, 4, 1, 4, 1], ordM = (a, n) => { let k = 1, x = a % n; while (x !== 1) { x = (x * a) % n; k++; } return k; };
/** The Cayley graph of C_n : C_k on k rings; in layer j a step of N goes by a^j. */
const layers = (g, n, a, k, c, { o = 1, spokes = 1, R0 = 34, dR = 26, lit = -1, dim = 1 } = {}) => { hud(g); const P = range(k, (j) => range(n, (i) => pt(c, R0 + dR * j, 90 - (360 * i) / n))); range(k, (j) => { const t = a ** j % n; range(n, (i) => link(g, P[j][i], P[j][(i + t) % n], { c: HUES[j], gap: 6, bend: 0, w: lit === j ? 3 : 1.5, o: o * (lit < 0 || lit === j ? 0.75 : 0.75 - 0.6 * dim) })); if (j) range(n, (i) => g.line([P[j - 1][i], P[j][i]], { c: 'soft', w: 1, dash: true, o: 0.6 * o * spokes })); }); P.flat().forEach((p) => g.dot(p, { c: 'ink', r: 3, o })); return P; };

export default {
  5.7: {
    title: 'A product with a twist',
    beats: [
      { say: 'Take the maps $x \\mapsto ax + b$ on $\\mathbb Z/7$ with $a$ in $\\{1, 2, 4\\}$. Do $x \\mapsto cx + d$ first and then $x \\mapsto ax + b$.' },
      { say: 'The result is $x \\mapsto acx + (b + ad)$. So pairs multiply by $(b, a)(d, c) = (b + ad, ac)$: the second shift is stretched by $a$ before it is added.' },
      { say: 'In general: let $H$ act on a group $N$ by automorphisms $\\phi_h$. Put $(n, h)(n\', h\') = (n\\,\\phi_h(n\'), hh\')$. This is the semidirect product $N \\rtimes_\\phi H$.' },
      { say: 'It is a group. Associativity works because $\\phi_h$ respects products and $\\phi_{hh\'} = \\phi_h\\phi_{h\'}$. The inverse of $(n, h)$ is $(\\phi_{h^{-1}}(n^{-1}), h^{-1})$.' },
      { say: 'In it $hnh^{-1} = \\phi_h(n)$: conjugating by $H$ is the action we put in. If the action is trivial, we get the direct product back.' },
      { say: '$D_n$ is $C_n \\rtimes C_2$, where $s$ acts by $x \\mapsto -x$. And $S_n = A_n \\rtimes C_2$, with a swap acting by conjugation.' },
      { say: 'Here is $C_n \\rtimes C_k$ as rings: one ring for each $h$, and in ring $j$ the generator of $C_n$ steps by $a^j$. Choose the twist.' },
    ],
    controls: [slider('k', 'twist', 0, 5, 1, 1, (i) => ['7: ×1', '7: ×2', '7: ×6', '9: ×4', '5: ×2', '8: ×3'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, [n, a] = end ? [[7, 1], [7, 2], [7, 6], [9, 4], [5, 2], [8, 3]][v.k] : [7, 2], k = a === 1 ? 3 : ordM(a, n), c = [104, 104], t = at(0); hud(g);
      if (!end && !at(2)) { const P = ring(7, 74, c), M = [2, 3]; P.forEach((p, i) => node(g, String(i), p, { r: 13, c: 'soft', size: 14 })); const s = at(1), x = 1, y = 5, z = (2 * y + 3) % 7; void M; link(g, P[x], P[y], { c: 'blue', gap: 16, bend: 16, w: 3, upto: t }); if (s) link(g, P[y], P[z], { c: 'pink', gap: 16, bend: 16, w: 3, upto: during(s, 0, 0.5) }); if (s) link(g, P[x], P[z], { c: 'green', gap: 16, bend: -22, w: 3, upto: during(s, 0.5, 1) }); math(g, 'x \\mapsto cx + d', 230, 50, { align: 'left', c: 'blue', o: t }); math(g, 'x \\mapsto ax + b', 230, 80, { align: 'left', c: 'pink', o: t }); math(g, 'x \\mapsto acx + (b + ad)', 230, 110, { align: 'left', c: 'green', o: s, size: 15 }); rowC(g, 0, '(b, a)(d, c) = (b + ad,\\ ac)', s, 'yellow', 19); return; }
      layers(g, n, a, k, c, { o: end ? 1 : at(2), lit: end || !at(4) ? -1 : 1, dim: at(4), R0: k > 4 ? 22 : 34, dR: k > 4 ? 13 : k > 3 ? 18 : k > 2 ? 26 : 40 }); const x = 226, W = { align: 'left', size: 15 }; if (end) { math(g, `C_{${n}} \\rtimes C_{${k}}`, x, 50, { ...W, size: 19, c: 'yellow' }); math(g, `hnh^{-1} = ${a === 1 ? 'n' : `n^{${a}}`}`, x, 84, W); math(g, `${n * k}\\text{ elements}`, x, 114, W); rowC(g, 0, a === 1 ? `\\text{no twist: }C_{${n}} \\times C_{${k}},\\text{ abelian}` : a === n - 1 ? `\\text{the twist }-1\\text{: this is }D_{${n}}` : `\\text{ring }j\\text{ steps by }${a}^j`, 1, a === 1 ? 'soft' : 'green'); return; }
      math(g, 'h n h^{-1} = \\phi_h(n)', x, 60, { ...W, c: 'green', size: 17, o: at(4) }); math(g, '\\text{here } hnh^{-1} = n^2', x, 92, { ...W, o: at(4) }); rowC(g, 0, "(n, h)(n', h') = (n\\,\\phi_h(n'),\\ hh')", at(2), 'yellow', 18); rowC(g, 1, "\\phi_{hh'} = \\phi_h \\phi_{h'}", at(3), 'ink'); rowC(g, 2, 'D_n = C_n \\rtimes C_2,\\quad S_n = A_n \\rtimes C_2', at(5), 'blue');
    }, fade: [2],
  },
  5.8: {
    title: 'Does a group split?',
    beats: [
      { say: 'Suppose $N$ is normal in $G$, $H$ is a subgroup, $NH = G$ and $N \\cap H = \\{e\\}$. Then every $g$ is $nh$ in exactly one way.' },
      { say: 'Multiply: $nh \\cdot n\'h\' = n(hn\'h^{-1})hh\'$. That is the rule of the semidirect product with $\\phi_h(n\') = hn\'h^{-1}$. So $G \\cong N \\rtimes H$.' },
      { say: 'So what is needed is a second subgroup that meets each coset of $N$ exactly once. Does it always exist?' },
      { say: 'No. In $C_4$ take $N = \\{0, 2\\}$. The only other subgroup is $C_4$ itself. $C_4$ is not a product of two smaller groups in any twisted way.' },
      { say: '$Q_8$ is another one. Its only element of order $2$ is $-1$, so every subgroup other than $\\{1\\}$ contains $-1$. Two of them never meet in $\\{1\\}$ only.' },
      { say: 'If $|N|$ and $|G/N|$ share no factor, a complement always exists. That is the Schur-Zassenhaus theorem, which we state without proof.' },
      { say: 'Choose a group and see which pairs of subgroups meet in the bottom point only.' },
    ],
    controls: [slider('k', 'group', 0, 3, 1, 1, (i) => ['C₄', 'C₂×C₂', 'Q₈', 'C₆'][i])], fade: [3, 4],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? v.k : at(4) ? 2 : at(3) ? 0 : -1; hud(g); if (k < 0) { const s = 46, x0 = 84, y0 = 36; range(3, (i) => { g.rect(x0, y0 + s * i, s * 4, s - 6, { c: HUES[i], fill: 0.15, o: clamp(at(0) * 3 - i) }); range(4, (j) => g.dot([x0 + s * (j + 0.5), y0 + s * i + 20], { c: j === 0 && at(1) ? 'yellow' : HUES[i], r: j === 0 && at(1) ? 9 : 6, o: clamp(at(0) * 3 - i) })); }); math(g, 'N', x0 - 22, y0 + 20, { c: 'blue', o: at(0) }); if (at(1)) { g.rect(x0 + 6, y0 - 8, s - 12, 3 * s + 8, { c: 'yellow', w: 3, o: at(1) }); math(g, 'H', x0 + s / 2, y0 - 20, { c: 'yellow', o: at(1) }); } rowC(g, 0, "nh \\cdot n'h' = n\\,(hn'h^{-1})\\,hh'", at(1), 'green', 18); rowC(g, 1, 'G \\cong N \\rtimes H', at(1), 'yellow', 18); rowC(g, 2, '\\text{one yellow point in every coset}', at(2), 'ink', 14); return; }
      const G = [[{ C: [[110, 30], 'C_4'], N: [[110, 96], '\\{0, 2\\}'], e: [[110, 164], '\\{0\\}'] }, [['e', 'N'], ['N', 'C']], 0], [{ G: [[110, 30], 'G'], a: [[50, 96], '\\langle a \\rangle'], b: [[110, 96], '\\langle b \\rangle'], c: [[170, 96], '\\langle ab \\rangle'], e: [[110, 164], 'e'] }, [['e', 'a'], ['e', 'b'], ['e', 'c'], ['a', 'G'], ['b', 'G'], ['c', 'G']], 3], [{ G: [[110, 24], 'Q_8'], i: [[50, 76], '\\langle i \\rangle'], j: [[110, 76], '\\langle j \\rangle'], k: [[170, 76], '\\langle k \\rangle'], z: [[110, 126], '\\{\\pm 1\\}'], e: [[110, 176], '\\{1\\}'] }, [['e', 'z'], ['z', 'i'], ['z', 'j'], ['z', 'k'], ['i', 'G'], ['j', 'G'], ['k', 'G']], 0], [{ G: [[110, 30], 'C_6'], a: [[60, 96], '\\langle 2 \\rangle'], b: [[160, 96], '\\langle 3 \\rangle'], e: [[110, 164], '\\{0\\}'] }, [['e', 'a'], ['e', 'b'], ['a', 'G'], ['b', 'G']], 1]][k], o = end ? 1 : at(k === 2 ? 4 : 3);
      const P = Object.fromEntries(Object.entries(G[0]).map(([a, [p]]) => [a, p])); G[1].forEach(([a, b]) => g.line([P[a], P[b]], { c: 'soft', w: 2, o })); Object.entries(G[0]).forEach(([a, [p, t]]) => { g.circle(p, 21, { c: 'ground', fill: 1, w: 0, o }); node(g, t, p, { r: 21, size: 13, c: a === 'z' || a === 'N' ? 'red' : a === 'e' ? 'soft' : a === 'G' || a === 'C' ? 'blue' : G[2] ? 'green' : 'yellow', o }); }); math(g, G[2] ? `${G[2]}\\text{ ${G[2] > 1 ? 'pairs' : 'pair'} meeting in the bottom}` : '\\text{no such pair}', 300, 80, { c: G[2] ? 'green' : 'red', size: 13, o }); if (!G[2]) word(g, 'everything passes', 300, 110, { c: 'red', size: 14, o }); if (!G[2]) word(g, 'through the red point', 300, 128, { c: 'red', size: 14, o }); rowC(g, 0.3, G[2] ? '\\text{it splits}' : '\\text{it does not split}', o, G[2] ? 'green' : 'red', 18); if (!end) rowC(g, 1.6, '\\gcd(|N|, |G/N|) = 1 \\Rightarrow \\text{it splits (not proved here)}', at(5), 'ink', 14);
    },
  },
  5.9: {
    title: 'Different twists, same group',
    beats: [
      { say: 'Let $p < q$ be primes. A group of order $pq$ has a normal $C_q$ and some $C_p$. So it is $C_q \\rtimes C_p$. Which twists are there?' },
      { say: 'A twist is a homomorphism $C_p \\to \\operatorname{Aut}(C_q)$, and $\\operatorname{Aut}(C_q)$ is the group of units mod $q$: cyclic of order $q - 1$.' },
      { say: 'If $p \\nmid q - 1$, only the trivial twist exists, and $G \\cong C_{pq}$. That is why $15$ has only one group.' },
      { say: 'If $p \\mid q - 1$, there are $p - 1$ other twists. For $21 = 3 \\cdot 7$: let $h$ act as $\\times 2$ or as $\\times 4$.' },
      { say: 'But if $h$ acts as $\\times 2$, then $h^2$ acts as $\\times 4$. Calling $h^2$ the generator turns one into the other: the same group.' },
      { say: 'In general, changing $\\phi$ by an automorphism of $H$, or conjugating it by an automorphism of $N$, gives an isomorphic group. So there are two groups of order $21$.' },
      { say: 'Choose two primes and count the groups of order $pq$.' },
    ],
    controls: [slider('i', '$q$', 0, 5, 1, 3, (i) => String([5, 7, 11, 13, 17, 19][i])), slider('j', '$p$', 0, 2, 1, 1, (i) => String([2, 3, 5][i]))],
    draw(g, at, v) {
      const end = at(6) > 0, q = end ? [5, 7, 11, 13, 17, 19][v.i] : 7, p = end ? [2, 3, 5][v.j] : 3, un = range(q - 1, (i) => i + 1), sol = un.filter((x) => range(p).reduce((a) => (a * x) % q, 1) === 1), same = p === q; hud(g);
      if (!end && at(3)) { const s = at(4); layers(g, 7, 2, 3, [98, 100], { R0: 26, dR: 24, o: at(3) }); layers(g, 7, 4, 3, [300, 100], { R0: 26, dR: 24, o: at(3) }); math(g, '\\times 2', 98, 100, { size: 13, c: 'yellow', o: at(3) }); math(g, '\\times 4', 300, 100, { size: 13, c: 'yellow', o: at(3) }); if (s) { link(g, [178, 100], [222, 100], { c: 'green', gap: 2, w: 3, o: s }); math(g, "h' = h^2", 200, 80, { c: 'green', size: 14, o: s }); } rowC(g, 0, '(\\times 2)^2 = \\times 4', at(4), 'green', 18); rowC(g, 1, "\\phi' = \\phi \\circ \\alpha,\\quad \\phi'_h = \\beta\\phi_h\\beta^{-1}", at(5), 'ink'); rowC(g, 2, '21:\\quad C_{21}\\text{ and }C_7 \\rtimes C_3', at(5), 'yellow'); return; }
      const o1 = end ? 1 : at(1); math(g, `N = C_{${q}},\\quad H = C_{${p}}`, 200, 28, { size: 18, o: at(0) }); const w = Math.min(44, 370 / (q - 1)), x0 = 200 - (w * (q - 1)) / 2; un.forEach((x, i) => { const on = sol.includes(x); node(g, String(x), [x0 + w * (i + 0.5), 84], { r: Math.min(15, w / 2 - 1), size: 12, c: on ? (x === 1 ? 'blue' : 'yellow') : 'soft', fill: on ? 0.6 : 0.08, o: o1 }); }); math(g, `x^{${p}} = 1\\text{ mod }${q}:\\quad ${sol.join(', ')}`, 200, 126, { size: 15, c: 'yellow', o: o1 }); if (!end && !at(1)) math(g, '|G| = pq,\\quad C_q \\trianglelefteq G', 200, 84, { size: 18, c: 'yellow', o: at(0) });
      rowC(g, 0, end ? (same ? 'p\\text{ and }q\\text{ are equal here: }C_{25},\\ C_5 \\times C_5' : `${p}${(q - 1) % p ? '\\nmid' : '\\mid'} ${q - 1}`) : 'p \\nmid q - 1 \\Rightarrow G \\cong C_{pq}', end ? 1 : at(2), 'ink'); if (end && !same) rowC(g, 1, (q - 1) % p ? `\\text{one group of order }${p * q}:\\ C_{${p * q}}` : `\\text{two groups of order }${p * q}:\\ C_{${p * q}},\\ ${p === 2 ? `D_{${q}}` : `C_{${q}} \\rtimes C_{${p}}`}`, 1, 'green'); if (!end) rowC(g, 1, '15 = 3 \\cdot 5:\\quad 3 \\nmid 4', at(2), 'green');
    }, fade: [3],
  },
  '5.10': {
    title: 'The five groups of order $8$',
    beats: [
      { say: 'If there is an element of order $8$, the group is $C_8$. If all elements other than $e$ have order $2$, it is abelian, and it is $C_2 \\times C_2 \\times C_2$.' },
      { say: 'Otherwise take $a$ of order $4$, and $b$ outside $A = \\langle a \\rangle$. $A$ has index $2$, so it is normal, and $b^2$ lies in $A$.' },
      { say: '$b^2$ is $e$ or $a^2$, because $b^2 = a$ or $a^3$ would give $b$ order $8$. And $bab^{-1}$ has order $4$ in $A$, so it is $a$ or $a^{-1}$.' },
      { say: 'If $bab^{-1} = a$, the group is abelian: $C_4 \\times C_2$. When $b^2 = a^2$, use $ab^{-1}$ instead, which has order $2$.' },
      { say: 'If $bab^{-1} = a^{-1}$ and $b^2 = e$, these are the rules of $D_4$. If $b^2 = a^2$, they are the rules of $Q_8$.' },
      { say: 'A list of candidates is not yet a classification. We must see that they differ. Count elements of order $2$: $1, 7, 3, 5, 1$. $C_8$ and $Q_8$ differ because only one is abelian.' },
      { say: 'Step through the five and compare how many elements have each order.' },
    ],
    controls: [slider('k', 'group', 0, 4, 1, 3, (i) => ['C₈', 'C₂³', 'C₄×C₂', 'D₄', 'Q₈'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, NM = ['C_8', 'C_2 \\times C_2 \\times C_2', 'C_4 \\times C_2', 'D_4', 'Q_8'], CS = [[1, 1, 2, 4], [1, 7, 0, 0], [1, 3, 4, 0], [1, 5, 2, 0], [1, 1, 6, 0]], when = [0, 0, 3, 4, 4], Y = range(5, (i) => 30 + 36 * i); hud(g);
      NM.forEach((s, i) => { const o = end ? (i === v.k ? 1 : 0.35) : at(when[i]); math(g, s, 20, Y[i], { align: 'left', size: 15, c: HUES[i], o }); if (at(5) || end) CS[i].forEach((c, j) => { const lit = j === 1; range(c, (t) => g.dot([164 + [0, 20, 114, 190][j] + 12 * t, Y[i]], { c: ['soft', 'yellow', 'pink', 'blue'][j], r: lit ? 5 : 4.5, o: (end ? 1 : at(5)) * o })); }); else if (i > 1) math(g, ['', '', 'ba = ab', 'ba = a^{-1}b,\\ b^2 = e', 'ba = a^{-1}b,\\ b^2 = a^2'][i], 160, Y[i], { align: 'left', size: 14, o }); else math(g, ['\\text{an element of order }8', '\\text{all of order }2'][i], 160, Y[i], { align: 'left', size: 14, o }); }); if (at(5) || end) ['1', '2', '4', '8'].forEach((t, j) => math(g, t, 164 + [0, 20, 114, 190][j], 10, { size: 13, c: ['soft', 'yellow', 'pink', 'blue'][j], o: end ? 1 : at(5) }));
      if (!end && !at(3)) { math(g, 'a^4 = e,\\quad b \\notin \\langle a \\rangle', 200, 124, { size: 16, o: at(1) }); math(g, 'b^2 \\in \\{e, a^2\\},\\quad bab^{-1} \\in \\{a, a^{-1}\\}', 200, 158, { size: 16, c: 'yellow', o: at(2) }); } rowC(g, 0, end ? `${NM[v.k]}:\\quad ${CS[v.k][1]}\\text{ of order }2` : '\\text{order }2:\\quad 1,\\ 7,\\ 3,\\ 5,\\ 1', end ? 1 : at(5), 'yellow'); if (!end) rowC(g, 1, 'C_8\\text{ is abelian, }Q_8\\text{ is not}', at(5), 'ink');
    },
  },
  5.11: {
    title: 'Orders $12$ and $30$, and the whole list',
    beats: [
      { say: 'Order $12$: we saw that $n_3 = 4$ forces $n_2 = 1$. So one of the Sylow subgroups is normal, and $G$ is a semidirect product.' },
      { say: 'The Sylow $2$-subgroup is $C_4$ or $C_2 \\times C_2$. If the $C_3$ is normal, twists go to $\\operatorname{Aut}(C_3) = \\{1, -1\\}$: this gives $C_{12}$, $C_6 \\times C_2$, $D_6$ and $C_3 \\rtimes C_4$.' },
      { say: 'If the $C_3$ is not normal, it acts on the Sylow $2$-subgroup without being trivial. $\\operatorname{Aut}(C_4)$ has order $2$, so that must be $C_2 \\times C_2$, turned by three: $A_4$. Five groups.' },
      { say: 'Do other twists add more? $C_2 \\times C_2$ has three that are not trivial, and $C_3$ has two. An automorphism of the acting group turns one into another, so the group stays the same.' },
      { say: 'The five do differ. They have $1, 3, 7, 1$ and $3$ elements of order $2$. In each tie, only one of the two groups is abelian.' },
      { say: 'Order $30$: if $n_3 = 10$ and $n_5 = 6$, there are $20 + 24$ elements, too many. So one of them is normal, and together they form a subgroup of order $15$: $C_{15}$, of index $2$.' },
      { say: 'So $G = C_{15} \\rtimes C_2$. A twist is a $t$ with $t^2 = 1$ mod $15$: $1, 4, 11, 14$. That gives $C_{30}$, $C_3 \\times D_5$, $C_5 \\times S_3$ and $D_{15}$.' },
      { say: 'They differ: their centres have $30$, $3$, $5$ and $1$ elements. Four groups of order $30$.' },
      { say: 'The number of groups for each order up to $31$. Powers of $2$ stand out: $5$ of order $8$, $14$ of order $16$, and $51$ of order $32$. Choose an order.' },
    ],
    controls: [slider('n', 'order', 1, 31, 1, 24)], fade: [5, 8],
    draw(g, at, v) {
      const end = at(8) > 0; hud(g);
      if (end) { COUNT.forEach((c, i) => { const x = 20 + 11.7 * i, me = i + 1 === v.n; g.rect(x, 184 - 11 * c, 9, 11 * c, { c: me ? 'yellow' : 'blue', fill: me ? 0.9 : 0.35, w: 1 }); }); [1, 8, 16, 24, 31].forEach((n) => math(g, String(n), 24 + 11.7 * (n - 1), 197, { size: 12, c: 'soft' })); rowC(g, 0.4, `\\text{order }${v.n}:\\quad ${COUNT[v.n - 1]}\\text{ ${COUNT[v.n - 1] > 1 ? 'groups' : 'group'}}`, 1, 'yellow', 18); return; }
      const L = at(5) ? [['t = 1', 'C_{30}', 30], ['t = 4', 'C_3 \\times D_5', 3], ['t = 11', 'C_5 \\times S_3', 5], ['t = 14', 'D_{15}', 1]] : [['C_3 \\times C_4', 'C_{12}', 1], ['C_3 \\times C_2^2', 'C_6 \\times C_2', 3], ['C_3 \\rtimes C_2^2', 'D_6', 7], ['C_3 \\rtimes C_4', '\\text{a new group}', 1], ['C_2^2 \\rtimes C_3', 'A_4', 3]], x0 = at(5) ? 60 : 24;
      if (!at(5) && at(4)) { math(g, '\\text{order }2', 296, 11, { size: 12, c: 'yellow', o: at(4) }); math(g, '\\text{abelian}', 360, 11, { size: 13, c: 'green', o: at(4) }); }
      L.forEach(([a, b, z], i) => { const y = (at(5) ? 26 : 30) + (at(5) ? 42 : 36) * i, o = at(5) ? at(6) && clamp(at(6) * 4 - i) : i < 4 ? clamp(at(1) * 4 - i) : at(2); math(g, a, x0, y, { align: 'left', size: 16, c: HUES[i], o }); link(g, [x0 + 98, y], [x0 + 132, y], { gap: 2, c: 'soft', o }); math(g, b, x0 + 146, y, { align: 'left', size: 16, o }); if (at(5)) math(g, `|Z| = ${z}`, 310, y, { align: 'left', size: 14, c: 'yellow', o: at(7) }); else { const t = clamp(at(4) * 5 - i); math(g, String(z), 296, y, { size: 16, c: 'yellow', o: t }); math(g, i < 2 ? '\\text{yes}' : '\\text{no}', 360, y, { size: 14, c: i < 2 ? 'green' : 'soft', o: t }); } if (!at(5) && (i === 2 || i === 4)) math(g, i === 2 ? '3\\text{ twists, one group}' : '2\\text{ twists, one group}', 262, y, { align: 'left', size: 13, c: 'pink', o: at(3) * (1 - at(4)) }); });
      if (!at(5)) { math(g, 'n_3 = 4 \\Rightarrow n_2 = 1', 200, 90, { size: 19, c: 'yellow', o: at(0) * (1 - at(1)) }); rowC(g, 0, 'C_3 \\trianglelefteq G:\\text{ four},\\quad C_2 \\times C_2 \\trianglelefteq G:\\text{ one more}', at(2), 'yellow', 15); rowC(g, 1, "\\phi' = \\phi \\circ \\alpha\\ \\Rightarrow\\ \\text{the same group}", at(3), 'pink', 15); } else { if (!at(6)) math(g, '1 + 10 \\cdot 2 + 6 \\cdot 4 = 45 > 30', 200, 90, { size: 19, c: 'red', o: at(5) }); rowC(g, 0, 'G = C_{15} \\rtimes C_2', at(5), 'yellow', 18); rowC(g, 1, 't^2 \\equiv 1 \\pmod{15}:\\quad 1, 4, 11, 14', at(6), 'ink'); }
    },
  },
  5.12: {
    title: 'All normal, or as many as possible',
    beats: [
      { say: 'Suppose every Sylow subgroup of $G$ is normal, one $P_i$ for each prime. Two of them meet in $\\{e\\}$, as their sizes share no factor. So their elements commute.' },
      { say: 'Multiplying $(x_1, \\dots, x_k) \\mapsto x_1 \\cdots x_k$ is then a homomorphism from $P_1 \\times \\cdots \\times P_k$ to $G$. The orders of the $x_i$ are coprime, so the kernel is trivial. The sizes agree: $G$ is the product.' },
      { say: 'The other extreme: $GL_n(\\mathbb F_p)$. Its order has $p^{n(n-1)/2}$ as the exact power of $p$: the size of the group of upper triangular matrices with $1$ on the diagonal.' },
      { say: 'It keeps one chain only, a line in a plane in a space: its fixed vectors form just one line, and so on. If $x$ normalises it, it also keeps the chain moved by $x$. So $x$ keeps the chain, and $x$ is upper triangular.' },
      { say: 'So Sylow $p$-subgroups match chains. Count them: $\\frac{p^n - 1}{p - 1}$ lines, then one dimension less: $n_p = \\prod_{i=1}^n \\frac{p^i - 1}{p - 1}$.' },
      { say: 'What do all Sylow $p$-subgroups share? Their intersection is normal, because conjugating only reorders them. And it contains every normal $p$-subgroup $K$: $K$ lies in one of them, so in all.' },
      { say: 'For $GL_3(\\mathbb F_2)$: $7$ points and $7$ lines, and each line has $3$ points. Choose a chain (point on a line): there are $21$.' },
    ],
    controls: [slider('i', 'point', 1, 7, 1, 1), slider('j', 'line through it', 1, 3, 1, 2)], fade: [2],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (at(2) || end) { const c = [116, 116], P = [[...pt(c, 92, 90)], [...pt(c, 92, 210)], [...pt(c, 92, 330)], [...pt(c, 46, 30)], [...pt(c, 46, 150)], [...pt(c, 46, 270)], c], LN = [[0, 4, 1], [1, 5, 2], [2, 3, 0], [0, 6, 5], [1, 6, 3], [2, 6, 4], [3, 4, 5]], i = end ? v.i - 1 : 0, thr = LN.filter((l) => l.includes(i)), me = thr[end ? v.j - 1 : 0], o = end ? 1 : at(2); LN.forEach((l) => { const on = l === me && (at(3) || end); const s = { c: on ? 'yellow' : 'soft', w: on ? 4 : 1.8, o }; if (l === LN[6]) g.circle(c, 46, s); else g.line(l.map((k) => P[k]), s); }); P.forEach((p, k) => g.dot(p, { c: k === i && (at(3) || end) ? 'pink' : 'blue', r: k === i && (at(3) || end) ? 10 : 7, o })); const x = 236, W = { align: 'left', size: 15 }; math(g, '|GL_3(\\mathbb F_2)| = 168 = 2^3 \\cdot 21', x - 12, 34, { ...W, size: 13, o }); math(g, '\\begin{pmatrix} 1 & * & * \\\\ 0 & 1 & * \\\\ 0 & 0 & 1 \\end{pmatrix}', 300, 90, { size: 15, c: 'yellow', o }); math(g, 'n_2 = 7 \\cdot 3 = 21', x, 150, { ...W, c: 'green', o: end ? 1 : at(4) }); rowC(g, 0, '\\text{line} \\subset \\text{plane} \\subset \\text{space}', end ? 0 : at(3) * (1 - at(4)), 'pink', 18); rowC(g, 0, 'n_p = \\textstyle\\prod_{i=1}^{n} \\tfrac{p^i - 1}{p - 1}', end ? 0 : at(4), 'yellow', 18); if (!end) rowC(g, 1.4, 'K \\trianglelefteq G\\text{ a }p\\text{-group} \\Rightarrow K \\le \\textstyle\\bigcap_g gPg^{-1}', at(5), 'ink', 15); else rowC(g, 0, '\\text{pink point on yellow line: one Sylow }2\\text{-subgroup}', 1, 'ink', 14); return; }
      const X = [80, 200, 320]; X.forEach((x, i) => { node(g, `P_${i + 1}`, [x, 60], { r: 30, c: HUES[i], o: at(0) }); if (at(1)) link(g, [x, 60], [200, 160], { c: HUES[i], gap: 34, o: at(1), bend: 0 }); }); node(g, 'G', [200, 160], { r: 28, c: 'green', o: at(1) }); rowC(g, 0, 'xy = yx\\text{ for }x \\in P_i,\\ y \\in P_j', at(0)); rowC(g, 1, 'P_1 \\times \\cdots \\times P_k \\cong G', at(1), 'green', 18);
    },
  },
  5.13: {
    title: 'The only simple group of order $60$',
    beats: [
      { say: 'Let $G$ be simple with $60 = 2^2 \\cdot 3 \\cdot 5$ elements. We show $G \\cong A_5$. It is enough to find a subgroup of index $5$.' },
      { say: 'Why enough? $G$ shuffles the $5$ cosets. The kernel is trivial, so $G$ sits in $S_5$. The even part of $G$ is normal, so it is all of $G$. So $G \\le A_5$, and both have $60$ elements.' },
      { say: 'Look at $n_2$. It is odd and divides $15$: $3$, $5$ or $15$. Three is impossible, as $60 > 3!$. If $n_2 = 5$, then $N(P)$ has index $5$, and we are done.' },
      { say: 'Let $n_2 = 15$. Also $n_5 = 6$, which gives $24$ elements of order $5$. If the fifteen Sylow $2$-subgroups met only in $e$, they would give $45$ more. Too many.' },
      { say: 'So two of them share some $x \\ne e$. Both are abelian (order $4$), so both lie in the centraliser $C(x)$. Its size is a multiple of $4$ and more than $4$: $12$, $20$ or $60$.' },
      { say: '$60$ would make $x$ central, and $20$ gives index $3$, too small. So $|C(x)| = 12$: index $5$ again. (Then $G \\cong A_5$, where $n_2$ is $5$. So $n_2 = 15$ never happens.)' },
      { say: 'The turns of the icosahedron are this group: $6$ axes of order $5$, $10$ of order $3$ and $15$ of order $2$. Choose an order and count the elements that have it.' },
    ],
    controls: [slider('t', 'order', 0, 3, 1, 2, (i) => ['1', '2', '3', '5'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, over = at(3) && !at(4) && !end; hud(g); const kind = (i) => (i === 0 ? 0 : i < 25 ? 3 : i < 40 ? 1 : 2), C = ['ink', 'yellow', 'green', 'pink'], s = 23; range(60, (i) => { const x = 28 + s * (i % 15), y = 24 + s * Math.floor(i / 15), k = kind(i), lit = end ? k === v.t : over ? k === 3 || i === 0 : false, two = !end && at(4) ? { 0: 'ink', 25: 'yellow', 26: 'blue', 27: 'blue', 28: 'green', 29: 'green' }[i] : null; if (two) g.rect(x + 1, y + 1, s - 3, s - 3, { c: two, fill: 0.75, w: 1, o: at(4) }); g.rect(x + 1, y + 1, s - 3, s - 3, { c: end || over ? C[k === 3 || end ? k : 0] : 'soft', fill: lit ? 0.75 : 0.12, w: 1, o: clamp((at(0) || 1) * 60 - i) }); });
      if (end) { const n = [1, 15, 20, 24][v.t]; math(g, `${n}\\text{ ${n > 1 ? 'elements' : 'element'}}`, 200, 140, { size: 18, c: C[v.t] }); math(g, ['\\text{the identity}', 'n_2 = 5\\text{ copies of }C_2 \\times C_2,\\ 5 \\cdot 3 = 15', 'n_3 = 10,\\quad 10 \\cdot 2 = 20', 'n_5 = 6,\\quad 6 \\cdot 4 = 24'][v.t], 200, 172, { size: 15 }); rowC(g, 0.3, '1 + 15 + 20 + 24 = 60', 1, 'yellow', 18); return; }
      math(g, '\\text{index }5 \\Rightarrow G \\hookrightarrow S_5 \\Rightarrow G = A_5', 200, 140, { size: 16, c: 'green', o: at(1) }); math(g, 'n_2 \\in \\{3, 5, 15\\}:\\quad 3\\text{ no},\\quad 5\\text{ done}', 200, 172, { size: 15, o: at(2) }); rowC(g, 0, 'n_2 = 15,\\ n_5 = 6:\\quad 1 + 24 + 45 = 70 > 60', at(3), 'red', 15); rowC(g, 1, 'x \\in P \\cap Q \\Rightarrow P, Q \\le C(x),\\ |C(x)| \\in \\{12, 20, 60\\}', at(4), 'ink', 14); rowC(g, 2, '|C(x)| = 12:\\text{ index }5', at(5), 'green');
    },
  },
};
void gcd; void hasse; void mod; void row;
