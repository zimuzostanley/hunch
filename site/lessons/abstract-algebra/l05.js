// Chapter 5: Sylow's theorems, first part.
import { HUES, clamp, cosets, dih, dihN, during, gcd, hud, lerp, link, math, mod, node, pt, range, ring, row, rowC, slider, span, twoRings, word } from './lib.js';
const D6 = dih(6), N6 = dihN(6), inv = (m, x) => m[x].indexOf(0), conj = (m, g, x) => m[m[g][x]][inv(m, g)];
let sets; /* the 4-element subsets of D_6, sorted into orbits under multiplication from the left */
const orbitList = () => { if (sets) return sets; const all = [], go = (a, i) => { if (a.length === 4) { all.push(a); return; } for (let x = i; x < 12; x++) go([...a, x], x + 1); }; go([], 0); const seen = new Set(), out = []; for (const a of all) { if (seen.has(String(a))) continue; const o = []; range(12, (g) => { const b = a.map((x) => D6[g][x]).sort((p, q) => p - q); if (!seen.has(String(b))) { seen.add(String(b)); o.push(b); } }); out.push(o); } return (sets = out.sort((a, b) => a.length - b.length)); };
const clock = (g, c, on, col, o = 1, R1 = 84, R2 = 44) => { const P = twoRings(6, c, R1, R2); hud(g); P.forEach((p, x) => node(g, N6[x], p, { r: 14, size: 12, c: on.includes(x) ? col : 'soft', fill: on.includes(x) ? 0.7 : 0.1, o })); return P; };
const factorP = (n) => { const o = []; for (let p = 2; n > 1; p++) if (n % p === 0) { let k = 0; while (n % p === 0) { n /= p; k++; } o.push([p, k]); } return o; }, divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0), cands = (n, p, k) => divs(n / p ** k).filter((d) => d % p === 1 % p);

export default {
  5: {
    title: 'A subgroup of prime power size appears',
    beats: [
      { say: 'Lagrange says which sizes are allowed. Sylow says which surely occur. Let $|G| = p^am$ with $p \\nmid m$. Claim: there is a subgroup with $p^a$ elements. Here $12 = 2^2 \\cdot 3$.' },
      { say: 'Take all sets of $p^a$ elements of $G$, not only subgroups. Here there are $\\binom{12}{4} = 495$ sets of four.' },
      { say: 'Let $G$ move these sets: $g$ sends $S$ to $gS$. The number of sets is $\\binom{p^am}{p^a} \\equiv m \\pmod p$ by Lucas, so it is not a multiple of $p$.' },
      { say: 'So some orbit has a size not divisible by $p$. Let $S$ lie in it and let $H$ be its stabiliser. From $|G| = |\\text{orbit}| \\cdot |H|$, all of $p^a$ must divide $|H|$.' },
      { say: 'On the other hand, $H$ keeps $S$. So for one $x$ in $S$ all the elements $hx$ lie in $S$. They are different, so $|H| \\le |S| = p^a$.' },
      { say: 'Hence $|H| = p^a$. Such a subgroup is called a Sylow $p$-subgroup.' },
      { say: 'Choose an orbit. The odd ones, with $3$ sets, are the cosets of a subgroup of order $4$.' },
    ],
    controls: [slider('k', 'orbit', 1, 50, 1, 2), slider('j', 'set in it', 1, 12, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, L = orbitList(), o = L[end ? Math.min(v.k, L.length) - 1 : at(3) ? 0 : 6], j = end ? (v.j - 1) % o.length : at(2) && !at(3) ? Math.min(o.length - 1, Math.floor(at(2) * (o.length - 0.01))) : 0, S = at(1) || end ? o[j] : [], c = [105, 106]; clock(g, c, S, 'yellow', at(0) || 1); const x = 212, W = { align: 'left', size: 15 };
      math(g, '|G| = 12 = 2^2 \\cdot 3', x, 36, { ...W, o: at(0) }); math(g, '495\\text{ sets of }4', x, 64, { ...W, c: 'yellow', o: at(1) }); if (at(2) || end) math(g, `\\text{orbit of }${o.length}\\text{ sets}`, x, 92, { ...W, c: 'blue', o: end ? 1 : at(2) }); if (at(3) || end) math(g, `|H| = 12 \\div ${o.length} = ${12 / o.length}`, x, 120, { ...W, c: 'green', o: end ? 1 : at(3) }); if (end) math(g, `\\text{set }${j + 1}\\text{ of }${o.length}`, x, 148, { ...W, c: 'soft' });
      rowC(g, 0, end ? (o.length === 3 ? '\\text{odd orbit: }|H| = 4,\\text{ a Sylow }2\\text{-subgroup}' : '\\text{even orbit: }|H| < 4') : '\\tbinom{12}{4} = 495 \\equiv 3 \\equiv 1 \\pmod 2', end ? 1 : at(2), end && o.length !== 3 ? 'soft' : 'yellow'); if (!end) { rowC(g, 1.1, 'p \\nmid |\\text{orbit}| \\Rightarrow p^a \\mid |H|', at(3)); rowC(g, 2.1, 'Hx \\subseteq S \\Rightarrow |H| \\le p^a', at(4), 'green'); } if (at(5) && !end) math(g, '|H| = p^a', 300, 160, { c: 'green', size: 19, o: at(5) });
    },
  },
  5.1: {
    title: 'All of them are conjugate',
    beats: [
      { say: 'Let $P$ be a Sylow $p$-subgroup, and $Q$ any subgroup whose size is a power of $p$. Cut $G$ into the left cosets of $P$. Here $G = D_6$ and $|P| = 4$.' },
      { say: 'There are $m$ cosets, and $p$ does not divide $m$. Let $Q$ move them by multiplying from the left.' },
      { say: 'The number of fixed cosets is congruent to $m$ mod $p$, so it is not $0$. Some coset $gP$ stays where it is under all of $Q$.' },
      { say: 'Then $qgP = gP$ for all $q$ in $Q$, that is, $q \\in gPg^{-1}$. So $Q \\le gPg^{-1}$: every $p$-subgroup lies in a Sylow subgroup.' },
      { say: 'If $Q$ is a Sylow subgroup itself, the two have equal size, so $Q = gPg^{-1}$. Any two Sylow $p$-subgroups are conjugate.' },
      { say: 'So there is only one Sylow $p$-subgroup exactly when it is normal.' },
      { say: 'Choose the reflection that generates $Q$ and see which coset it leaves in place.' },
    ],
    controls: [slider('i', '$Q = \\{e, r^is\\}$, $i$', 0, 5, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0, i = end ? v.i : 1, q = 6 + i, H = span(D6, [3, 6]), cs = cosets(D6, H), to = cs.map((c) => cs.findIndex((d) => d.includes(D6[q][c[0]]))), X = [70, 200, 330], fix = to.findIndex((t, k) => t === k); hud(g);
      cs.forEach((c, k) => { const lit = (at(2) || end) && k === fix; g.rect(X[k] - 42, 30, 84, 74, { c: lit ? 'green' : HUES[k], w: lit ? 4 : 2, fill: lit ? 0.35 : 0.15, o: clamp(at(0) * 3 - k) || (end ? 1 : 0) }); c.forEach((x, j) => math(g, N6[x], X[k] - 18 + 36 * (j % 2), 54 + 28 * Math.floor(j / 2), { size: 15, o: at(0) })); });
      if (at(1) || end) to.forEach((t, k) => { const o = end ? 1 : during(at(1), 0.2 * k, 0.2 * k + 0.5); if (t !== k) link(g, [X[k] + 10, 104], [X[t] + 10, 104], { c: 'pink', gap: 3, bend: t > k ? -34 : 56, w: 2.5, o }); else { g.circle([X[k], 120], 11, { from: -60, to: 240, c: 'pink', w: 2.5, o }); } }); math(g, `Q = \\{e, ${N6[q]}\\}`, 200, 180, { c: 'pink', o: end ? 1 : at(1) });
      rowC(g, 0, 'm = 3 \\equiv 1 \\pmod 2:\\ \\text{a coset stays}', at(2)); rowC(g, 1, 'Q\\,gP = gP \\Rightarrow Q \\le gPg^{-1}', at(3), 'green'); rowC(g, 2, end ? `Q \\le \\{${H.map((h) => N6[conj(D6, cs[fix][0], h)]).join(', ')}\\}` : 'n_p = 1 \\Leftrightarrow P \\trianglelefteq G', end ? 1 : at(5), 'yellow'); if (at(4) && !end) math(g, '|Q| = |P|:\\ Q = gPg^{-1}', 200, 204, { c: 'green', size: 15, o: at(4) });
    },
  },
  5.2: {
    title: 'How many are there?',
    beats: [
      { say: 'Let $n_p$ be the number of Sylow $p$-subgroups. In $D_5$, of order $2 \\cdot 5$, the Sylow $2$-subgroups are $\\{e, \\text{reflection}\\}$: one for each mirror, $n_2 = 5$.' },
      { say: '$G$ acts on them by conjugation, with one orbit. The stabiliser of $P$ is its normaliser $N(P)$. So $n_p = [G : N(P)]$, which divides $[G : P] = m$.' },
      { say: 'Now let only $P$ act. Here $P$ is one mirror: it keeps itself and exchanges the others in pairs.' },
      { say: 'Can $P$ keep another one, $P\'$? Then $P \\le N(P\')$. Both are Sylow subgroups of $N(P\')$, and there $P\'$ is normal, so it is the only one. So $P = P\'$.' },
      { say: 'So $P$ fixes just itself. By the congruence $n_p \\equiv 1 \\pmod p$.' },
      { say: 'Together: $n_p \\equiv 1 \\pmod p$ and $n_p \\mid m$. For order $15$: $n_3$ divides $5$ and is $1$ mod $3$, so $n_3 = 1$.' },
      { say: 'Choose an odd polygon: the mirrors other than $P$ always pair up.' },
    ],
    controls: [slider('k', 'corners', 1, 5, 1, 3, (x) => String(2 * x + 1))],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? 2 * v.k + 1 : 5, c = [116, 108], P = ring(n, 72, c); hud(g); g.poly(P, { c: 'soft', fill: 0.06 }); const pair = at(2) || end; range(n, (i) => { const a = 90 - (360 * i) / n, k = Math.min(i, n - i), col = i === 0 ? 'yellow' : pair ? HUES[[0, 2, 3, 4, 6, 5][k - 1] ?? 0] : 'blue'; g.line([pt(c, 92, a), pt(c, 92, a + 180)], { c: col, w: i === 0 && (pair || at(1)) ? 4 : 2.5, o: end ? 1 : clamp(at(0) * n - i + 0.1) }); }); if (pair && !end) range(2, (k) => link(g, pt(c, 92, 90 - 72 * (k + 1)), pt(c, 92, 90 + 72 * (k + 1)), { c: HUES[[0, 2][k]], bend: k ? -14 : 18, dash: true, gap: 4, o: at(2) * (1 - at(3)) })); if (pair) math(g, 'P', c[0] + 14, 12, { c: 'yellow', o: end ? 1 : at(2) });
      const x = 240, W = { align: 'left', size: 15 }; math(g, `n_2 = ${n}`, x, 40, { ...W, size: 18, o: end ? 1 : at(0) }); math(g, 'n_p = [G : N(P)]', x, 72, { ...W, o: at(1), c: 'blue' }); math(g, `${n} = 1 + 2 \\cdot ${(n - 1) / 2}`, x, 104, { ...W, c: 'yellow', o: end ? 1 : at(2) }); rowC(g, 0, "P \\le N(P') \\Rightarrow P = P'", at(3) * (end ? 0 : 1)); rowC(g, 1, 'n_p \\equiv 1 \\pmod p,\\quad n_p \\mid m', at(4), 'green', 18); rowC(g, 2, '15 = 3 \\cdot 5:\\quad n_3 \\in \\{1, 5\\},\\ 5 \\not\\equiv 1 \\Rightarrow n_3 = 1', at(5) * (end ? 0 : 1), 'ink', 14);
    },
  },
  5.3: {
    title: 'Three squares inside $S_4$',
    beats: [
      { say: '$S_4$ has $24 = 2^3 \\cdot 3$ elements. A Sylow $2$-subgroup has $8$. Where are they?' },
      { say: 'Write $1, 2, 3, 4$ on the corners of a square. Its $8$ symmetries form a subgroup of $S_4$. There are three really different ways to write the numbers.' },
      { say: 'So $n_2 = 3$: it is odd and divides $3$. The three subgroups are copies of $D_4$.' },
      { say: 'They are not disjoint. All three contain $V$, the double swaps with $e$. Different Sylow subgroups surely meet in $\\{e\\}$ only when their size is $p$ itself.' },
      { say: 'The Sylow $3$-subgroups are $\\langle (1\\,2\\,3) \\rangle$ and three like it: $8$ elements of order $3$, two in each, so $n_3 = 4$.' },
      { say: 'In $S_n$ it has $p^a$ elements, where $p^a$ is the power of $p$ in $n!$. Each multiple of $p$ up to $n$ gives one factor $p$, each multiple of $p^2$ one more, and so on. For $S_4$ and $p = 2$: $2 + 1 = 3$.' },
      { say: 'Another family: in $GL_2(\\mathbb F_p)$ the matrices $\\begin{pmatrix} 1 & b \\\\ 0 & 1 \\end{pmatrix}$ form one. Each of them keeps one line through $0$, so $n_p = p + 1$. Choose $p$.' },
    ],
    controls: [slider('i', '$p$', 0, 3, 1, 2, (i) => String([2, 3, 5, 7][i])), slider('l', 'line', 0, 7, 1, 1)], fade: [4],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g);
      if (end) { const p = [2, 3, 5, 7][v.i], l = v.l % (p + 1), s = Math.min(34, 170 / p), x0 = 110 - (s * p) / 2, d = l === p ? [0, 1] : [1, l]; const on = new Set(range(p, (t) => `${(t * d[0]) % p},${(t * d[1]) % p}`)); range(p, (x) => range(p, (y) => g.dot([x0 + s * (x + 0.5), 196 - s * (y + 0.5)], { c: on.has(`${x},${y}`) ? 'yellow' : 'soft', r: on.has(`${x},${y}`) ? 8 : 4 }))); math(g, `${p + 1}\\text{ lines through }0`, 230, 50, { align: 'left', size: 15 }); math(g, `n_{${p}} = ${p + 1}`, 230, 82, { align: 'left', size: 18, c: 'yellow' }); math(g, `${p + 1} \\equiv 1 \\pmod{${p}}`, 230, 114, { align: 'left', size: 15, c: 'green' }); rowC(g, 0, `\\text{the line of }(${d.join(', ')})\\text{ belongs to one Sylow }${p}\\text{-subgroup}`, 1, 'ink', 14); return; }
      if (at(4)) { const c = [100, 104], T = ring(4, 62, c, 135), names = '1234'; range(4, (o) => { const tri = range(4).filter((x) => x !== o), t = clamp(at(4) * 4 - o); g.poly(tri.map((x) => T[x]), { c: HUES[o], fill: 0.12, w: 2, o: t }); }); T.forEach((p, i) => node(g, names[i], p, { r: 14 })); range(4, (o) => math(g, `\\langle (${range(4).filter((x) => x !== o).map((x) => x + 1).join('\\,')}) \\rangle`, 235, 44 + 28 * o, { align: 'left', c: HUES[o], size: 15, o: clamp(at(4) * 4 - o) })); math(g, 'n_3 = 4', 330, 84, { align: 'left', size: 17, o: at(4) }); rowC(g, 0, 'a = \\lfloor \\tfrac np \\rfloor + \\lfloor \\tfrac n{p^2} \\rfloor + \\cdots', at(5), 'yellow', 18); rowC(g, 1.2, 'S_4,\\ p = 2:\\quad 2 + 1 = 3,\\quad 2^3 = 8', at(5), 'ink'); return; }
      const sq = [[1, 2, 3, 4], [1, 3, 2, 4], [1, 2, 4, 3]]; sq.forEach((w, k) => { const c = [70 + 130 * k, 84], T = ring(4, 48, c, 135), o = k ? clamp(at(1) * 2 - (k - 1)) : at(0); g.poly(T, { c: HUES[k], fill: 0.12, w: 2.5, o }); T.forEach((p, i) => node(g, String(w[i]), p, { r: 13, c: HUES[k], o, size: 14 })); math(g, 'D_4', c[0], c[1], { size: 15, c: HUES[k], o: at(2) * o }); }); rowC(g, 0, 'n_2 = 3 \\equiv 1 \\pmod 2,\\quad 3 \\mid 3', at(2)); rowC(g, 1, 'V = \\{e, (1\\,2)(3\\,4), (1\\,3)(2\\,4), (1\\,4)(2\\,3)\\}\\text{ lies in all three}', at(3), 'green', 13); if (!at(2)) math(g, '24 = 2^3 \\cdot 3', 200, 172, { o: at(0) * (1 - at(2)) });
    },
  },
  5.4: {
    title: 'Orders that force a normal subgroup',
    beats: [
      { say: 'For order $15$ both $n_3$ and $n_5$ are $1$. So both Sylow subgroups are normal, meet in $\\{e\\}$, and $G \\cong C_3 \\times C_5 \\cong C_{15}$. It is abelian, so the class equation $15 = 1 + 3 + 3 + 3 + 5$ never occurs.' },
      { say: 'Order $pq$ with $p < q$: $n_q$ divides $p$ and is $1$ mod $q$, so $n_q = 1$. No group of order $pq$ is simple.' },
      { say: 'Order $p^2q$: the same argument may leave a choice. For $12$: $n_2 \\in \\{1, 3\\}$ and $n_3 \\in \\{1, 4\\}$.' },
      { say: 'Count elements. If $n_3 = 4$, there are $4 \\cdot 2 = 8$ elements of order $3$. Only $4$ places are left, room for one single Sylow $2$-subgroup. So $n_2 = 1$.' },
      { say: 'This counting is safe only for Sylow subgroups of prime order: two of those meet in $e$. Larger ones may overlap.' },
      { say: 'Order $pqr$, $p < q < r$: if none is normal, $n_r = pq$, $n_q \\ge r$ and $n_p \\ge q$. The elements then number at least $pq(r-1) + r(q-1) + q(p-1) + 1 > pqr$.' },
      { say: 'Choose an order. Candidates that are not $1$ mod $p$ are crossed out. Two candidates left does not mean that both occur.' },
    ],
    controls: [slider('n', 'order', 6, 100, 1, 30)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : at(5) ? 30 : at(2) ? 12 : 15, F = factorP(n); hud(g);
      if (at(3) && !end && !at(5)) { range(12, (i) => { const x = 42 + 60 * (i % 6), y = 50 + 50 * Math.floor(i / 6), k = i < 8 ? Math.floor(i / 2) : -1; g.rect(x - 22, y - 20, 44, 40, { c: k < 0 ? 'green' : HUES[[1, 3, 4, 0][k]], fill: 0.35, o: clamp(at(3) * 12 - i) }); math(g, i === 11 ? 'e' : k < 0 ? '' : '3', x, y, { size: 14, o: clamp(at(3) * 12 - i) }); }); math(g, '4 \\cdot 2 = 8\\text{ of order }3', 200, 144, { size: 15, c: 'yellow', o: at(3) }); math(g, '\\text{4 places for one Sylow 2-subgroup}'.replace('4', '4').replace('2-', '2\\text{-}').replace('}\\text', '}\\text'), 200, 170, { size: 14, c: 'green', o: 0 }); }
      else F.forEach(([p, k], i) => { const m = n / p ** k, D = divs(m), y = 34 + 48 * i, o = end ? 1 : at(at(5) ? 5 : at(2) ? 2 : 0); math(g, `n_{${p}}:`, 34, y, { size: 16, c: HUES[i], o }); math(g, `\\equiv 1 \\ (${p}),\\ \\mid ${m}`, 74, y, { align: 'left', size: 13, c: 'soft', o }); const step = Math.min(34, 196 / D.length); D.forEach((d, j) => { const ok = d % p === 1 % p, x = 186 + step * j; math(g, String(d), x, y, { size: step < 24 ? 12 : 15, c: ok ? 'yellow' : 'soft', o }); if (!ok) g.line([[x - 9, y + 7], [x + 9, y - 7]], { c: 'red', w: 2, o }); }); });
      const free = F.some(([p, k]) => cands(n, p, k).length === 1); if (end) { rowC(g, 0, F.length === 1 ? `${n} = ${F[0][0]}^{${F[0][1]}}\\text{: only one Sylow subgroup, }G\\text{ itself}`.replace('^{1}', '') : free ? '\\text{some }n_p = 1\\text{ is forced: a normal subgroup}' : '\\text{nothing forced yet: count, or use an action}', 1, free ? 'green' : 'red', 15); }
      else { if (!at(2)) { rowC(g, 0, '|G| = 15 \\Rightarrow G \\cong C_{15}', at(0) * (1 - at(1)), 'yellow', 18); rowC(g, 0, 'p < q:\\quad n_q \\mid p,\\ n_q \\equiv 1 \\pmod q \\Rightarrow n_q = 1', at(1), 'green', 15); } if (at(3) && !at(5)) { rowC(g, 0, 'n_3 = 4 \\Rightarrow n_2 = 1', at(3), 'yellow', 18); rowC(g, 1, '\\text{safe: }|P| = p\\text{ meets in }\\{e\\}', at(4), 'ink'); } rowC(g, 0, 'pqr:\\quad 1 + pq(r - 1) + r(q - 1) + q(p - 1) > pqr', at(5), 'yellow', 14); rowC(g, 1, '30:\\quad 1 + 6 \\cdot 4 + 5 \\cdot 2 + 3 \\cdot 1 = 38 > 30', at(5), 'ink', 14); }
    }, fade: [3, 5],
  },
  5.5: {
    title: 'When counting is not enough, let $G$ shuffle',
    beats: [
      { say: 'Order $48 = 2^4 \\cdot 3$: $n_2 \\in \\{1, 3\\}$. Counting does not settle it. Suppose $n_2 = 3$.' },
      { say: '$G$ shuffles its three Sylow $2$-subgroups by conjugation. This is a homomorphism $G \\to S_3$, and it moves something, as there is one orbit.' },
      { say: 'But $48 > 6$, so the kernel is not $\\{e\\}$. It is not $G$ either. So it is a normal subgroup, and $G$ is not simple.' },
      { say: 'In general: if $n_p > 1$ and $|G|$ does not divide $n_p!$, then $G$ is not simple.' },
      { say: 'A stronger tool, stated without proof: if a Sylow subgroup $P$ lies in the centre of $N(P)$, there is a normal subgroup $K$ with $G = KP$ and $K \\cap P = \\{e\\}$ (Burnside\'s transfer theorem).' },
      { say: 'With these tools every order up to $100$ falls, except $60$ (and the primes, which give cyclic simple groups). One hard case, $90$, needs a further look.' },
      { say: 'Choose an order. The colour shows which argument works first.' },
    ],
    controls: [slider('n', 'order', 2, 100, 1, 56)], fade: [5],
    draw(g, at, v) {
      const end = at(6) > 0, fac = (k) => range(k, (i) => i + 1).reduce((a, b) => a * b, 1), how = (n) => { const F = factorP(n); if (F.length === 1) return F[0][1] === 1 ? 0 : 1; const C = F.map(([p, k]) => cands(n, p, k)); if (C.some((c) => c.length === 1)) return 2; if (C.some((c) => c.slice(1).every((x) => x < 12 && fac(x) % n))) return 4; const big = F.reduce((s, [p, k], i) => (k === 1 ? s + C[i][1] * (p - 1) : s), 1), rest = F.filter(([, k]) => k > 1); if (big > n || (rest.length && big - 1 + rest[0][0] ** rest[0][1] >= n)) return 3; return n === 60 ? 5 : 6; }, COL = ['soft', 'blue', 'green', 'yellow', 'pink', 'red', 'ink'], NAME = ['prime: cyclic and simple', 'power of a prime: has a centre', 'some Sylow subgroup is alone', 'counting elements', 'shuffling the Sylow subgroups', 'not excluded: the turns of the icosahedron', 'needs a finer argument']; hud(g);
      if (at(5) || end) { const s = 19; range(99, (i) => { const n = i + 2, x = 105 + s * ((n - 1) % 10), y = 6 + s * Math.floor((n - 1) / 10), h = how(n), me = end && n === v.n; g.rect(x + 1, y + 1, s - 2, s - 2, { c: COL[h], fill: h ? 0.55 : 0.15, w: me ? 3 : 0.5, o: end ? 1 : clamp(at(5) * 99 - i) }); if (me) g.rect(x - 1, y - 1, s + 2, s + 2, { c: 'ink', w: 3 }); }); const n = end ? v.n : 60, h = how(n); rowC(g, 0, `${n}${factorP(n).length + (factorP(n)[0]?.[1] ?? 1) > 2 ? ` = ${factorP(n).map(([p, k]) => (k > 1 ? `${p}^{${k}}` : p)).join(' \\cdot ')}` : ''}`, end ? 1 : at(5), 'ink', 18); word(g, NAME[h], 200, 256, { c: COL[h], size: 15, o: end ? 1 : at(5) }); return; }
      const X = [90, 200, 310]; X.forEach((x, i) => node(g, `P_${i + 1}`, [x, 70], { r: 26, c: HUES[i], o: at(0) })); if (at(1)) X.forEach((x, i) => link(g, [x, 70], [X[(i + 1) % 3], 70], { c: 'pink', bend: i === 2 ? 60 : -22, gap: 28, w: 2.5, o: during(at(1), 0.2 * i, 0.2 * i + 0.4) })); math(g, '48 = 2^4 \\cdot 3,\\quad n_2 = 3', 200, 172, { o: at(0) }); rowC(g, 0, 'G \\to S_3,\\quad 48 > 6 \\Rightarrow \\text{kernel} \\ne \\{e\\}', at(2)); rowC(g, 1, 'n_p > 1,\\ |G| \\nmid n_p! \\Rightarrow G\\text{ is not simple}', at(3), 'green'); rowC(g, 2, 'P \\le Z(N(P)) \\Rightarrow G = KP\\text{ (not proved here)}', at(4), 'ink', 14);
    },
  },
  5.6: {
    title: 'Go away and come back: the Frattini argument',
    beats: [
      { say: 'Let $K$ be normal in $G$ and $P$ a Sylow $p$-subgroup of $K$. How much of $G$ is needed besides $K$?' },
      { say: 'Take any $g$ in $G$. It carries $P$ to $gPg^{-1}$. As $K$ is normal, this lies in $K$ again, and it is also a Sylow subgroup of $K$.' },
      { say: 'Inside $K$ all Sylow $p$-subgroups are conjugate. So some $k$ in $K$ brings it back: $k(gPg^{-1})k^{-1} = P$.' },
      { say: 'So $kg$ keeps $P$: it lies in the normaliser $N(P)$.' },
      { say: 'Then $g = k^{-1}(kg)$ is an element of $K$ times an element of $N(P)$. Hence $G = K \\cdot N(P)$.' },
      { say: 'Example: $G = S_4$, $K = A_4$, $P = \\langle (1\\,2\\,3) \\rangle$. $N(P)$ is the $S_3$ on $1, 2, 3$, and $A_4 \\cdot S_3 = S_4$.' },
      { say: 'Choose a corner that $g$ sends $4$ to, and see which element of $A_4$ brings it back.' },
    ],
    controls: [slider('i', '$g$ sends $4$ to', 1, 4, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, c = [120, 104], go = at(1), back = at(2); hud(g);
      if (!end) { g.circle(c, 88, { c: 'soft', w: 2, fill: 0.06 }); math(g, 'K', c[0] - 66, c[1] - 76, { c: 'soft', o: at(0) || 1 }); const A = [c[0] - 40, c[1] + 6], B = [c[0] + 42, c[1] - 22]; node(g, 'P', A, { r: 22, c: 'yellow', o: at(0) || 1 }); if (go) { link(g, A, B, { c: 'pink', gap: 24, bend: 22, upto: go }); math(g, 'g', c[0] - 4, c[1] - 52, { c: 'pink', o: go }); node(g, 'gPg^{-1}', B, { r: 26, c: 'blue', o: during(go, 0.6, 1), size: 13 }); } if (back) { link(g, B, A, { c: 'green', gap: 27, bend: 22, upto: back }); math(g, 'k', c[0] + 8, c[1] + 34, { c: 'green', o: back }); } }
      else { const T = ring(4, 62, c, 135), j = v.i - 1; T.forEach((p, i) => node(g, String(i + 1), p, { r: 15, c: i === 3 ? 'yellow' : i === j ? 'blue' : 'soft' })); if (j !== 3) { link(g, T[3], T[j], { c: 'pink', gap: 18, bend: 14, w: 3 }); link(g, T[j], T[3], { c: 'green', gap: 18, bend: 14, w: 3 }); } }
      const x = 236, W = { align: 'left', size: 15 }; if (end) { const k = v.i, o = [1, 2, 3].filter((x0) => x0 !== k); math(g, 'P\\text{ fixes }4', x, 50, { ...W, c: 'yellow' }); math(g, `gPg^{-1}\\text{ fixes }${k}`, x, 80, { ...W, c: 'pink' }); math(g, k === 4 ? 'k = e' : `k = (${k}\\,4\\,${o[0]})`, x, 110, { ...W, c: 'green' }); rowC(g, 0, 'kg\\text{ fixes }4:\\quad kg \\in N(P) = S_3', 1); rowC(g, 1, 'g = k^{-1} \\cdot kg \\in A_4 \\cdot S_3', 1, 'green'); }
      else { math(g, 'k\\,g\\,P\\,(kg)^{-1} = P', x, 60, { ...W, c: 'green', o: at(3) }); math(g, 'kg \\in N(P)', x, 92, { ...W, o: at(3) }); rowC(g, 0, 'g = k^{-1} \\cdot (kg)', at(4)); rowC(g, 1, 'G = K \\cdot N(P)', at(4), 'green', 19); rowC(g, 2, 'S_4 = A_4 \\cdot S_3', at(5), 'ink'); }
    },
  },
};
void gcd; void lerp; void mod;
