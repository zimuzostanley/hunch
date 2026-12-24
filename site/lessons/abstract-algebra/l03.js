// Chapter 3: cosets and quotients.
import { HUES, after, clamp, cosets, cyc, cyclic, dih, dihN, during, gcd, hasse, hud, lerp, link, math, mix, mod, node, pt, range, row, rowC, slider, span, table, twoRings, undo, word } from './lib.js';
const D6 = dih(6), N6 = dihN(6), D4 = dih(4), N4 = dihN(4), D3 = dih(3), N3 = dihN(3), SUB6 = [[6], [3], [2], [3, 6], [2, 6], [1]], NAME6 = ['\\{e, s\\}', '\\langle r^3 \\rangle', '\\langle r^2 \\rangle', '\\langle r^3, s \\rangle', '\\langle r^2, s \\rangle', '\\langle r \\rangle'];

export default {
  3: {
    title: 'A subgroup cuts the group into equal slices',
    beats: [
      { say: 'The $12$ elements of $D_6$: turns on the inner ring, turns followed by $s$ outside. The blue ones form a subgroup $H$ of $4$ elements.' },
      { say: 'Take an element outside, $r$, and multiply every element of $H$ by it. The result $rH$ is a left coset.' },
      { say: 'It has as many elements as $H$. If $rh = rh\'$, cancel $r$ and get $h = h\'$, so nothing collapses.' },
      { say: 'Can $rH$ overlap with $H$? If $rh = h\'$, then $r = h\'h^{-1}$ would lie in $H$. So it can\'t.' },
      { say: 'In general, if $aH$ and $bH$ share one element, they are equal. Every element lies in some coset, so the cosets cut the group into slices.' },
      { say: 'All slices have the same size. So $|G| = [G:H] \\cdot |H|$, where the index $[G:H]$ is the number of slices. This is Lagrange\'s theorem.' },
      { say: 'Choose a subgroup and watch the slices. The size of $H$ always divides $12$.' },
    ],
    controls: [slider('k', 'subgroup', 1, 6, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? v.k - 1 : 3, H = span(D6, SUB6[k]), cs = cosets(D6, H), c = [112, 108], P = twoRings(6, c, 50, 90), shown = end ? cs.length : 1 + at(1) + at(4);
      range(12, (i) => { const j = cs.findIndex((x) => x.includes(i)), on = j === 0 ? 1 : clamp(shown - j); node(g, N6[i], P[i], { c: on > 0.4 ? HUES[j] : 'soft', r: 14, size: 12, fill: 0.15 + 0.4 * on }); });
      if (!end) { const t = at(1) * (1 - at(4)); H.forEach((h, i) => link(g, P[h], P[D6[1][h]], { c: 'yellow', o: t, bend: 3, gap: 14.5, upto: during(at(1), i * 0.1, 0.6 + i * 0.1) })); }
      const x = 226, W = { align: 'left', size: 15 }; math(g, `H = ${NAME6[k]}`, x, 40, { ...W, c: 'blue', o: at(0) }); if (!end) { math(g, 'rH = \\{rh : h \\in H\\}', x, 68, { ...W, c: 'yellow', o: at(1) }); math(g, "rh = rh' \\Rightarrow h = h'", x, 100, { ...W, o: at(2) }); math(g, 'r \\notin H \\Rightarrow rH \\cap H = \\varnothing', x, 128, { ...W, size: 14, o: at(3) }); } else math(g, `${cs.length}\\text{ slices of }${H.length}`, x, 72, { ...W, c: 'yellow' });
      rowC(g, 0, 'aH \\cap bH \\ne \\varnothing \\ \\Rightarrow\\ aH = bH', at(4) * (end ? 0 : 1), 'ink'); rowC(g, end ? 0 : 1, end ? `12 = ${cs.length} \\times ${H.length}` : '|G| = [G:H] \\cdot |H|', at(5), 'green', 18);
    },
  },
  3.1: {
    title: 'A divisor with no subgroup',
    beats: [
      { say: 'Lagrange says the size of a subgroup divides the size of the group. Does every divisor occur? $A_4$ has $12$ elements. Look for a subgroup of $6$.' },
      { say: 'The elements: $e$, three double swaps, and eight $3$-cycles.' },
      { say: 'Suppose $H$ has $6$ elements. Then there are only two cosets, $H$ and the rest.' },
      { say: 'Take any $g$. If $g$ is outside $H$, then $gH$ is the outside. Could $g^2$ be outside too? Then $g^2H = gH$, and cancelling gives $gH = H$. That is false.' },
      { say: 'So $g^2$ lies in $H$ for every $g$. Squares can\'t escape a subgroup of index $2$.' },
      { say: 'But every $3$-cycle is a square: $c = c^4 = (c^2)^2$. All eight would have to be in $H$, which has only six places.' },
      { say: 'So $A_4$ has no subgroup of order $6$. Try to fill six places: pick two elements and see how far they reach.' },
    ],
    controls: [slider('a', 'first', 2, 12, 1, 5), slider('b', 'second', 2, 12, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0, E = A4, pos = (i) => (i < 4 ? [62 + 92 * i, 30] : [62 + 92 * Math.floor((i - 4) / 2), i % 2 ? 162 : 96]), three = at(1), sq = at(5) * (end ? 0 : 1), H = end ? span(A4M, [v.a - 1, v.b - 1]) : null;
      E.forEach((p, i) => { const c = end ? (H.includes(i) ? 'yellow' : 'soft') : i < 4 ? 'blue' : 'pink'; const [x, y] = pos(i), o = i < 4 ? during(at(0), 0, 0.6) : during(at(0), 0.3, 1); hud(g); g.rect(x - 37, y - 16, 74, 32, { c, w: 2, o, fill: end && !H.includes(i) ? 0.05 : 0.15 + 0.3 * three }); math(g, cyc(p), x, y, { size: 13, o }); });
      if (sq) range(4, (k) => { const x = pos(4 + 2 * k), y = pos(5 + 2 * k); link(g, x, y, { c: 'yellow', gap: 18, bend: 8, o: sq }); link(g, y, x, { c: 'yellow', gap: 18, bend: 8, o: sq }); });
      if (end) { rowC(g, 0, `\\text{they generate }${H.length}\\text{ elements}`, 1, 'yellow', 18); rowC(g, 1, '1, 2, 3, 4, 12\\text{ occur, never }6', 1, 'ink'); }
      else { row(g, 0, 'G = H \\cup gH\\qquad (|H| = 6)', at(2)); row(g, 1, 'g^2 \\in H\\ \\text{ for every }g', at(4), 'green'); row(g, 2, '8\\text{ squares do not fit into }6\\text{ places}', at(5), 'red'); if (at(3)) math(g, 'g^2H = gH \\Rightarrow gH = H', 300, 228, { o: at(3) * (1 - at(4)), size: 14, c: 'red' }); }
    },
  },
  3.2: {
    title: 'How many products of two subgroups',
    beats: [
      { say: 'Let $H$ and $K$ be subgroups. How many different products $hk$ are there? Lay them out: rows for $h$, columns for $k$.' },
      { say: 'Here $H = \\{e, r^2, s, r^2s\\}$ and $K = \\langle r \\rangle$ in $D_4$. The table has $16$ places but the group only $8$ elements.' },
      { say: 'Why do products repeat? If $c$ lies in both, then $hk = (hc)(c^{-1}k)$. Every $c$ in $H \\cap K$ gives another way.' },
      { say: 'And there is no other reason: $hk = h\'k\'$ says $h^{-1}h\' = kk\'^{-1}$, an element of both.' },
      { say: 'So each product occurs exactly $|H \\cap K|$ times, and $|HK| = \\frac{|H||K|}{|H \\cap K|}$.' },
      { say: 'The same counting for a chain $K \\le H \\le G$: slices of $H$ by $K$, copied into every slice of $G$ by $H$. So $[G:K] = [G:H][H:K]$.' },
      { say: 'Choose two subgroups of $D_4$. Equal colours are equal products.' },
    ],
    controls: [slider('h', '$H$', 1, 6, 1, 1), slider('k', '$K$', 1, 6, 1, 5)],
    draw(g, at, v) {
      const S = [[4], [5], [2], [2, 4], [2, 5], [1]], end = at(6) > 0, chain = at(5) * (end ? 0 : 1), H = span(D4, end ? S[v.h - 1] : [2, 4]), K = span(D4, end ? S[v.k - 1] : [1]), m = H.filter((x) => K.includes(x)).length, s = 34, x0 = 40, y0 = 20, o = 1 - chain, hk = [...new Set(H.flatMap((a) => K.map((b) => D4[a][b])))];
      if (o) { hud(g); K.forEach((k, j) => { g.rect(x0 + s * (j + 1) + 1, y0 + 1, s - 2, s - 2, { c: 'faint', w: 0, fill: 0.9, o }); g.tex(N4[k], [x0 + s * (j + 1.5), y0 + s / 2], { size: 13, o }); }); H.forEach((h, i) => { g.rect(x0 + 1, y0 + s * (i + 1) + 1, s - 2, s - 2, { c: 'faint', w: 0, fill: 0.9, o }); g.tex(N4[h], [x0 + s / 2, y0 + s * (i + 1.5)], { size: 13, o }); K.forEach((k, j) => { const q = D4[h][k], t = end ? 1 : clamp(at(1) * 18 - (4 * i + j)), hot = !end && at(2) && q === 1; g.rect(x0 + s * (j + 1) + 1, y0 + s * (i + 1) + 1, s - 2, s - 2, { c: HUES[q], w: hot ? 3 : 0, fill: 0.45, o: o * t }); g.tex(N4[q], [x0 + s * (j + 1.5), y0 + s * (i + 1.5)], { size: 13, o: o * t }); }); });
        const x = 232, W = { align: 'left', size: 15 }; math(g, `|H| = ${H.length},\\ |K| = ${K.length}`, x, 40, { ...W, o: at(0) * o }); math(g, `|H \\cap K| = ${m}`, x, 70, { ...W, c: 'yellow', o: at(2) * o }); math(g, `|HK| = ${hk.length}`, x, 100, { ...W, c: 'green', o: at(4) * o }); if (end) math(g, new Set(H.flatMap((a) => K.map((b) => D4[b][a]))).size === hk.length && hk.every((z) => K.some((b) => H.some((a) => D4[b][a] === z))) ? 'HK = KH' : 'HK \\ne KH', x, 130, { ...W, c: 'pink' }); if (!end) { row(g, -0.25, 'hk = (hc)(c^{-1}k),\\quad c \\in H \\cap K', at(2)); row(g, 0.75, "hk = h'k' \\Rightarrow h^{-1}h' = k{k'}^{-1} \\in H \\cap K", at(3)); } rowC(g, end ? 1 : 2.15, `|HK| = \\tfrac{|H||K|}{|H \\cap K|} = \\tfrac{${H.length} \\cdot ${K.length}}{${m}} = ${hk.length}`, at(4) * o, 'green'); }
      if (chain) { hud(g); range(3, (i) => { g.rect(56 + 98 * i, 40, 92, 120, { c: HUES[i], w: 2.5, fill: 0.08, o: chain }); range(4, (j) => g.rect(61 + 98 * i, 45 + 28 * j, 82, 25, { c: HUES[i], w: 1, fill: 0.15 + 0.12 * j, o: during(chain, 0.3 + 0.1 * j, 0.6 + 0.1 * j) })); }); math(g, 'H', 102, 178, { c: HUES[0], o: chain }); math(g, 'aH', 200, 178, { c: HUES[1], o: chain }); math(g, 'bH', 298, 178, { c: HUES[2], o: chain }); math(g, 'K', 102, 57, { o: chain, size: 13 }); rowC(g, 0, '[G:K] = [G:H][H:K] = 3 \\cdot 4 = 12', chain, 'yellow', 18); }
    },
  },
  3.3: {
    title: 'When the slices themselves multiply',
    beats: [
      { say: 'The multiplication table of $D_4$, with rows and columns sorted by the cosets of $N = \\{e, r^2\\}$. Colour each entry by its coset.' },
      { say: 'Solid blocks appear. The product of two slices is one slice, whichever elements you pick from them.' },
      { say: 'So the slices form a small table of their own: a group with $4$ elements, called the quotient $G/N$.' },
      { say: 'Now sort by the cosets of $H = \\{e, s\\}$ instead. The blocks fall apart: a slice times a slice hits two different slices.' },
      { say: 'Look at the clash. $e$ and $s$ are in the same slice, but $e \\cdot r = r$ and $s \\cdot r = r^3s$ are not.' },
      { say: 'What makes blocks? For $n$ in $N$, $nb$ must lie in $bN$ again: $b^{-1}nb \\in N$ for every $b$. Such a subgroup is called normal, written $N \\trianglelefteq G$.' },
      { say: 'Go through the subgroups of $D_4$. Which ones give solid blocks?' },
    ],
    controls: [slider('k', 'subgroup', 1, 8, 1, 2)], fade: [3],
    draw(g, at, v) {
      const S = [[4], [2], [5], [2, 4], [1], [2, 5], [6], [7]], nm = ['\\{e, s\\}', '\\{e, r^2\\}', '\\{e, rs\\}', '\\{e, r^2, s, r^2s\\}', '\\langle r \\rangle', '\\{e, r^2, rs, r^3s\\}', '\\{e, r^2s\\}', '\\{e, r^3s\\}'], end = at(6) > 0, k = end ? v.k - 1 : at(3) ? 0 : 1, H = span(D4, S[k]), cs = cosets(D4, H), order = cs.flat(), of = (x) => cs.findIndex((c) => c.includes(x)), normal = cs.every((a) => cs.every((b) => new Set(a.flatMap((x) => b.map((y) => of(D4[x][y])))).size === 1)), sm = at(2) * (1 - at(3)), s = 22;
      table(g, D4, { x: 14, y: 6, s, order, names: N4, paint: (z) => HUES[of(z)], show: (i, j) => (end || at(3) ? 1 : clamp(at(0) * 15 - i - j)), size: 11, fill: end || at(3) ? 0.5 : 0.25 + 0.3 * at(1) });
      if (at(1) || end) { hud(g); const h = H.length; range(8 / h, (i) => range(8 / h, (j) => g.rect(14 + s + s * h * j, 6 + s + s * h * i, s * h, s * h, { c: 'ink', w: 2, o: end ? 1 : at(1) }))); }
      const x = 226; math(g, `${normal ? 'N' : 'H'} = ${nm[k]}`, x, 24, { align: 'left', c: 'blue', size: 14 }); if (normal && (sm || end)) { const q = cs.map((a) => cs.map((b) => of(D4[a[0]][b[0]]))), z = Math.min(26, 110 / cs.length); table(g, q, { x: x + 4, y: 50, s: z, paint: (y) => HUES[y], head: false, text: false, o: end ? 1 : sm, fill: 0.6 }); math(g, 'G/N', x + 30 + (z * cs.length) / 2, 62 + z * (cs.length + 1) + 8, { o: end ? 1 : sm, c: 'yellow' }); }
      if (!end && at(4)) { math(g, 'e \\cdot r = r \\in rH', x, 70, { align: 'left', size: 14, o: at(4) }); math(g, 's \\cdot r = r^3s \\notin rH', x, 96, { align: 'left', size: 14, c: 'red', o: at(4) }); }
      rowC(g, 0, end ? (normal ? '\\text{blocks: normal}' : '\\text{no blocks: not normal}') : 'N \\trianglelefteq G \\Leftrightarrow b^{-1}Nb \\subseteq N\\text{ for all }b', end ? 1 : at(5), end ? (normal ? 'green' : 'red') : 'yellow');
    },
  },
  3.4: {
    title: 'Different ways to be normal',
    beats: [
      { say: 'Conjugating by $g$ moves a subgroup $N$ to $gNg^{-1}$. Normal means that every $g$ brings $N$ back to itself.' },
      { say: 'It does not mean that each element stays. In $D_3$ the turns are normal, yet $s$ swaps $r$ and $r^2$.' },
      { say: 'Multiply $gNg^{-1} = N$ by $g$ on the right: $gN = Ng$. So normal says that left slices and right slices are the same.' },
      { say: 'Index $2$ is always normal. One slice is $H$, the other is everything else, whether you cut from the left or from the right.' },
      { say: 'The kernel of a homomorphism is normal: if $f(n) = e$, then $f(gng^{-1}) = f(g)f(g)^{-1} = e$.' },
      { say: 'Careful: normal in normal is not enough. $\\{e, s\\}$ is normal in $\\{e, r^2, s, r^2s\\}$, and that is normal in $D_4$. But $rsr^{-1} = r^2s$.' },
      { say: 'Conjugate the subgroups of $D_4$ by a chosen element. Which subgroups move?' },
    ],
    controls: [slider('g', 'conjugate by', 0, 7, 1, 1, (x) => N4P[x])],
    draw(g, at, v) {
      const end = at(6) > 0, latt = Math.max(at(5), end ? 1 : 0), o1 = at(0) * (1 - at(2)) * (1 - latt), c = [120, 105], conj = (m, inv, a, x) => m[m[a][x]][inv(a)];
      if (o1) { const P = twoRings(3, c, 38, 84), i3 = (a) => D3[a].indexOf(0); range(6, (i) => node(g, N3[i], P[i], { c: i < 3 ? 'blue' : 'soft', r: 16, o: o1, fill: i < 3 ? 0.5 : 0.15 })); const t = at(1); range(3, (i) => { const j = conj(D3, i3, 3, i); if (i !== j) link(g, P[i], P[j], { c: 'yellow', bend: 10, upto: t, o: o1 }); }); math(g, 'N = \\{e, r, r^2\\}', 250, 50, { align: 'left', c: 'blue', o: o1 }); math(g, 'srs^{-1} = r^2', 250, 84, { align: 'left', c: 'yellow', o: at(1) * o1 }); math(g, 'sr^2s^{-1} = r', 250, 110, { align: 'left', c: 'yellow', o: at(1) * o1 }); }
      const o2 = at(2) * (1 - latt); if (o2) { hud(g); const w = at(3); [['\\text{left}', 60], ['\\text{right}', 220]].forEach(([s, x], k) => { g.rect(x, 40, 60, 110, { c: 'blue', fill: 0.3, o: o2 }); g.rect(x + 60, 40, 60, 110, { c: 'yellow', fill: 0.3, o: o2 }); math(g, w > 0.5 ? 'H' : 'N', x + 30, 95, { o: o2 }); math(g, k ? (w > 0.5 ? 'Hg' : 'Ng') : w > 0.5 ? 'gH' : 'gN', x + 90, 95, { o: o2 }); math(g, s, x + 60, 170, { o: o2, c: 'soft', size: 14 }); }); math(g, '=', 200, 95, { size: 24, o: o2 }); }
      if (latt) { const i4 = (a) => D4[a].indexOf(0), Hs = [[4], [6], [2], [5], [7], [2, 4], [1], [2, 5]].map((x) => span(D4, x)), X = [40, 110, 200, 290, 360], nodes = { e: [200, 182, 'e'], ...Object.fromEntries(range(5, (i) => [i, [X[i], 136, ['s', 'r^2s', 'r^2', 'rs', 'r^3s'][i]]])), 5: [90, 82, 'r^2, s'], 6: [200, 82, 'r'], 7: [310, 82, 'r^2, rs'], G: [200, 30, 'D_4'] }, a = end ? v.g : 1, tr = Hs.map((H) => { const J = H.map((x) => conj(D4, i4, a, x)).sort((p, q) => p - q).join(); return Hs.findIndex((K) => K.join() === J); }); Hs.forEach((_, i) => { if (tr[i] !== i) nodes[i][3] = 'red'; }); hasse(g, nodes, [...range(5, (i) => ['e', i]), [0, 5], [1, 5], [2, 5], [2, 6], [2, 7], [3, 7], [4, 7], [5, 'G'], [6, 'G'], [7, 'G']], { o: latt, r: 20, size: 12 }); tr.forEach((j, i) => { if (j !== i) link(g, [nodes[i][0], nodes[i][1] + 14], [nodes[j][0], nodes[j][1] + 14], { c: 'yellow', bend: i < j ? -9 : 9, gap: 14, o: latt, upto: end ? 1 : during(latt, 0.5, 1) }); }); rowC(g, 0, end ? (tr.every((j, i) => j === i) ? '\\text{no subgroup moves}' : '\\text{the red subgroups change places}') : 'r\\{e, s\\}r^{-1} = \\{e, r^2s\\}', latt, end ? 'ink' : 'red'); }
      else { rowC(g, 0, 'gN = Ng', o2, 'yellow', 18); rowC(g, 1, '[G:H] = 2 \\ \\Rightarrow\\ H \\trianglelefteq G', at(3), 'green'); rowC(g, 2, 'f(gng^{-1}) = f(g)\\,e\\,f(g)^{-1} = e', at(4), 'ink'); }
    },
  },
  3.5: {
    title: 'A cyclic quotient by the centre',
    beats: [
      { say: 'The centre $Z$ of $G$ commutes with everything, so it is normal and $G/Z$ is a group. What if $G/Z$ is cyclic?' },
      { say: 'Then the slices are $Z, gZ, g^2Z, \\dots$ for a single $g$. So every element is $g^iz$ with $z$ in the centre.' },
      { say: 'Multiply two of them: $g^iz \\cdot g^jw$. The $z$ can move anywhere, because it is central.' },
      { say: 'The result is $g^{i+j}zw$, and in the other order the same. So $G$ is abelian.' },
      { say: 'But then $Z$ is all of $G$ and there is only one slice. So $G/Z$ is never cyclic with more than one element.' },
      { say: 'In particular $|G/Z|$ is never a prime, and a group that is not abelian has $|Z| \\le \\frac{|G|}{4}$.' },
      { say: 'Look at the quotient of $D_n$ by its centre. For even $n$ it is $D_{n/2}$, for odd $n$ nothing is lost.' },
    ],
    controls: [slider('n', '$n$', 3, 8, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0; if (!end) { const n = 5; hud(g); range(n, (i) => { const x = 30 + 70 * i, o = i ? during(at(1), 0.15 * i - 0.15, 0.4 + 0.15 * i) : at(0), gone = at(4) && i ? 1 - at(4) : 1; g.rect(x, 34, 58, 110, { c: HUES[i], fill: 0.2, o: o * gone }); math(g, i ? (i === 1 ? 'gZ' : `g^${i}Z`) : 'Z', x + 29, 160, { o: o * gone, c: HUES[i] }); range(4, (j) => g.dot([x + 18 + 22 * (j % 2), 62 + 50 * Math.floor(j / 2)], { c: HUES[i], r: 5, o: o * gone })); }); if (at(2) && !at(4)) { const p = [30 + 70 + 18, 62], q = [30 + 140 + 40, 112], z = [30 + 210 + 18, 112]; math(g, 'g z', p[0] + 8, p[1] - 14, { size: 13, o: at(2) }); math(g, 'g^2w', q[0] + 2, q[1] + 16, { size: 13, o: at(2) }); link(g, p, z, { gap: 8, c: 'ink', bend: 16, o: at(3) }); link(g, q, z, { gap: 8, c: 'ink', bend: -10, o: at(3) }); } }
      if (!end) { rowC(g, 0, 'g^iz \\cdot g^jw = g^{i+j}zw = g^jw \\cdot g^iz', at(3), 'yellow', 17); rowC(g, 1, '\\text{so }G\\text{ is abelian and }Z = G', at(4), 'green'); rowC(g, 2, 'G\\text{ not abelian} \\Rightarrow [G:Z] \\ge 4', at(5), 'ink'); }
      else { const n = v.n, m = dih(n), Z = n % 2 ? [0] : [0, n / 2], cs = cosets(m, Z), P = twoRings(n, [120, 105], 46, 88); range(2 * n, (i) => node(g, dihN(n)[i], P[i], { r: n > 6 ? 13 : 15, size: 11, c: HUES[cs.findIndex((c) => c.includes(i)) % 12], fill: 0.45 })); math(g, `|Z| = ${Z.length}`, 250, 60, { align: 'left' }); math(g, `|D_${n}/Z| = ${cs.length}`, 250, 90, { align: 'left', c: 'yellow' }); rowC(g, 0, n % 2 ? `D_${n}/Z = D_${n}` : n === 4 ? 'D_4/Z \\cong C_2 \\times C_2' : `D_${n}/Z \\cong D_${n / 2}`, 1, 'green', 18); }
    },
  },
};
const A4 = (() => { const out = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]]; for (const c of [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]]) { const p = range(4, (x) => { const i = c.indexOf(x); return i < 0 ? x : c[(i + 1) % 3]; }); out.push(p, undo(p)); } return out; })(), A4M = A4.map((p) => A4.map((q) => { const s = String(after(p, q)); return A4.findIndex((x) => String(x) === s); })), N4P = ['e', 'r', 'r²', 'r³', 's', 'rs', 'r²s', 'r³s'];
void lerp; void mix; void mod; void pt; void gcd; void cyclic; void word;
