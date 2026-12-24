// Chapter 4: group actions, first part.
import { CUBE, HUES, clamp, cosets, cube, cyc, dih, dihN, during, flipM, gcd, hud, lerp, link, math, mix, mm, mod, node, pt, act, range, ring, row, rowC, see, slider, span, table, turn3, turnM, word } from './lib.js';
const colours = (n, k) => range(k ** n, (i) => range(n, (j) => Math.floor(i / k ** j) % k)), D3 = dih(3), N3 = dihN(3);
const beads = (g, c, R, col, r, o = 1) => { hud(g); g.circle(c, R, { c: 'faint', w: 1.5, o }); col.forEach((x, i) => g.dot(pt(c, R, 90 - (360 * i) / col.length), { c: HUES[x], r, o })); };

export default {
  4: {
    title: 'Follow one corner of a turning cube',
    beats: [
      { say: 'A group acts on a set when every element moves the points of the set, and doing $h$ then $g$ is the same as doing $gh$. Here turns act on the corners of a cube.' },
      { say: 'Follow one corner. The places it can reach form its orbit: all $8$ corners.', move: 4 },
      { say: 'Which turns leave the corner where it is? Those about the diagonal through it: by $0°$, $120°$ and $240°$. They form its stabiliser.', move: 3 },
      { say: 'The turns that bring the corner to one fixed place are as many as those that leave it: turn first, then spin about the diagonal at the end.' },
      { say: 'So the group has $8 \\times 3 = 24$ turns. Orbit size times stabiliser size is always the size of the group.' },
      { say: 'Count with faces instead: $6$ faces, and $4$ turns keep one face in place. $6 \\times 4 = 24$ again. With edges: $12 \\times 2$.' },
      { say: 'Turn the cube about the diagonal by hand. If reflections are allowed too, the stabiliser of a corner has $6$ elements, and the group $48$.' },
    ],
    controls: [slider('t', 'turn', 0, 360, 10, 120, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6) > 0, a = [1, 1, 1], c = [120, 108], s = 50, spin = end ? v.t : 0; const walk = at(1) * (1 - at(2)); let M = null; if (end) M = turn3(a, spin); else if (at(2) && at(2) < 1) M = turn3(a, 240 * at(2)); else if (walk > 0 && at(2) === 0) M = turn3([0, 1, 0], 360 * during(at(1), 0, 1)); else if (at(3) && at(3) < 1) M = turn3([0, 0, 1], 90 * at(3));
      const face = at(5) * (end ? 0 : 1), P = cube(g, c, s, M, { o: at(0) || 1, cols: face ? [null, null, null, null, 'yellow'] : [] }), seen = clamp(at(1)) * 8; if (at(1) && !face) CUBE.forEach((q, i) => { const w = see(q, c, s); if (!end && !at(2) && i < seen) g.dot(w, { c: 'yellow', r: 9, ring: true, o: 0.9 }); });
      if (at(2) && !face) { const A = see([1.45, 1.45, 1.45], c, s), B = see([-1.35, -1.35, -1.35], c, s); g.line([B.slice(0, 2), A.slice(0, 2)], { c: 'pink', w: 2.5, dash: true, o: end ? 1 : at(2) }); }
      if (!face) g.dot(P[7], { c: 'yellow', r: 7 }); const x = 232, W = { align: 'left', size: 15 }; math(g, '\\text{orbit: }8', x, 50, { ...W, c: 'yellow', o: during(at(1), 0.7, 1) }); math(g, `\\text{stabiliser: }${end ? '3' : '3'}`, x, 80, { ...W, c: 'pink', o: during(at(2), 0.5, 1) }); math(g, '\\text{per place: }3', x, 110, { ...W, o: at(3) }); rowC(g, 0, '|G| = |\\text{orbit}| \\cdot |\\text{stabiliser}|', at(4), 'green', 18); rowC(g, 1, '8 \\cdot 3 = 6 \\cdot 4 = 12 \\cdot 2 = 24', at(5), 'ink'); if (end) rowC(g, 2, spin % 120 === 0 ? '\\text{the cube fits its own place again}' : '\\text{not a symmetry}', 1, spin % 120 === 0 ? 'green' : 'soft', 14);
    },
  },
  4.1: {
    title: 'Who brings $x$ to $y$?',
    beats: [
      { say: '$D_3$ acts on the corners of a triangle. Take the corner $x = A$. Its stabiliser is $\\{e, s\\}$: stay, or flip about the line through $A$.' },
      { say: 'Colour each of the six elements by where it sends $A$. Three places, three colours.' },
      { say: 'If $g$ and $g\'$ both send $x$ to $y$, then $g^{-1}g\'$ sends $x$ to $x$. So $g\'$ is $g$ times an element of the stabiliser: one colour is one coset.' },
      { say: 'So places in the orbit match cosets of the stabiliser, and $|\\text{orbit}| = [G : G_x]$. That proves the count.' },
      { say: 'What fixes $y = gx$? Go back to $x$ by $g^{-1}$, use something that fixes $x$, and return: $G_y = gG_xg^{-1}$.' },
      { say: 'So along an orbit the stabilisers are conjugate. A group can move every point to every other and still have large stabilisers: transitive does not mean free.' },
      { say: 'Choose an element and see where it sends $A$. Which elements have the same colour?' },
    ],
    controls: [slider('g', 'element', 0, 5, 1, 1, (i) => ['e', 'r', 'r²', 's', 'rs', 'r²s'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, c = [95, 112], P = ring(3, 72, c), M = (k) => { const i = k % 3, f = k >= 3; return mm(turnM(120 * i), f ? flipM(90, 1) : [1, 0, 0, 1]); }, to = (k) => { const q = act(M(k), P[0], c); return P.findIndex((p) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 1); }, C = ['blue', 'yellow', 'green']; hud(g); g.poly(P, { c: 'soft', fill: 0.08 }); P.forEach((p, i) => node(g, 'ABC'[i], p, { c: at(1) || end ? C[i] : i ? 'soft' : 'blue', r: 14 })); if (!end) g.line([pt(c, 95, 90), pt(c, 55, -90)], { c: 'pink', dash: true, w: 2, o: at(0) * (1 - at(1)) }); if (end) { const q = P[to(v.g)]; if (to(v.g)) link(g, P[0], q, { c: C[to(v.g)], bend: to(v.g) === 1 ? -16 : 16, w: 3 }); else g.dot(P[0], { c: 'blue', ring: true, r: 20, w: 3 }); }
      range(6, (k) => { const y = to(k), col = at(1) || end ? C[y] : k % 3 === 0 ? 'blue' : 'soft', x = 235 + 60 * (at(2) || end ? y : k % 3), yy = 60 + 55 * (at(2) || end ? (k >= 3 ? 1 : 0) : k >= 3 ? 1 : 0); node(g, N3[k], [x, yy], { r: 19, c: col, fill: end && k === v.g ? 0.9 : 0.4, size: 14 }); }); if (at(2) || end) C.forEach((k, i) => g.rect(210 + 60 * i, 34, 50, 108, { c: k, w: 2, o: end ? 1 : at(2) }));
      rowC(g, 0, "gx = g'x \\Leftrightarrow g' \\in g\\,G_x", at(2)); rowC(g, 1, '|\\text{orbit of }x| = [G : G_x]', at(3), 'green', 17); rowC(g, 2, 'G_{gx} = g\\,G_x\\,g^{-1}', at(4), 'pink', 17); if (at(5) && !end) word(g, 'transitive, but not free', 295, 166, { c: 'soft', o: at(5) });
    },
  },
  4.2: {
    title: 'Every group is a group of shuffles',
    beats: [
      { say: 'An action gives each $g$ a permutation of the points. Since $gh$ acts as $g$ after $h$, this is a homomorphism from $G$ to the permutations of the set.' },
      { say: 'Let a group act on itself: $g$ sends $x$ to $gx$. Each row of the multiplication table is then a permutation of the group.' },
      { say: 'Different $g$ give different permutations, because they send $e$ to different places. So $G$ is a copy of a group of permutations: Cayley\'s theorem.' },
      { say: 'Six points for $S_3$ are more than needed: three would do. Let $G$ shuffle the cosets of a subgroup $H$ instead, and there are only $[G:H]$ points.' },
      { say: 'What is lost? $g$ keeps the coset $aH$ when $a^{-1}ga \\in H$, that is, $g \\in aHa^{-1}$. So the kernel is $\\bigcap_a aHa^{-1}$.' },
      { say: 'If no normal subgroup besides $\\{e\\}$ lies inside $H$, nothing is lost: the action is faithful.' },
      { say: 'Let $D_6$ shuffle the cosets of a subgroup. How few points are enough to tell all $12$ elements apart?' },
    ],
    controls: [slider('k', 'subgroup', 0, 5, 1, 3, (i) => ['e', 's', 'r³', 'r²', 'r³, s', 'r², s'][i])], fade: [3],
    draw(g, at, v) {
      const end = at(6) > 0, D6 = dih(6), N6 = dihN(6);
      if (at(3) || end) { const m = end ? D6 : D3, nm = end ? N6 : N3, H = span(m, end ? [[], [6], [3], [2], [3, 6], [2, 6]][v.k] : [3]), cs = cosets(m, H), n = cs.length, K = range(m.length).filter((x) => cs.every((c) => c.includes(m[x][c[0]]))), w = Math.min(70, 360 / n), x0 = 200 - (w * n) / 2; hud(g); cs.forEach((c, i) => { g.rect(x0 + w * i + 2, 20, w - 4, 18 + 26 * Math.min(6, c.length), { c: HUES[i], fill: 0.2 }); c.forEach((x, j) => math(g, nm[x], x0 + w * (i + 0.5), 42 + 26 * j, { size: 13, c: K.includes(x) ? 'red' : 'ink' })); }); if (end) { rowC(g, 0, `${n}\\text{ points},\\quad |\\text{kernel}| = ${K.length}`, 1, 'yellow'); rowC(g, 1, K.length === 1 ? '\\text{faithful: nothing is lost}' : `D_6\\text{ acts only as a group of }${12 / K.length}`, 1, K.length === 1 ? 'green' : 'red'); } else { rowC(g, 0, 'g \\cdot aH = aH \\Leftrightarrow g \\in aHa^{-1}', at(4)); rowC(g, 1, '\\text{kernel} = \\bigcap_{a} aHa^{-1}', at(4), 'yellow', 17); rowC(g, 2, '\\text{here }\\{e, s\\} \\cap \\{e, r^2s\\} \\cap \\{e, rs\\} = \\{e\\}', at(5), 'green', 14); } }
      else { const lit = at(1) ? 1 + Math.min(4, Math.floor(at(1) * 4.99)) : 1, r0 = at(2) ? 1 : lit; table(g, D3, { x: 14, y: 8, s: 27, names: N3, paint: (z) => HUES[z], fill: (i) => (at(1) && i === r0 ? 0.75 : 0.25), o: at(0) }); if (at(1)) g.rect(14 + 27, 8 + 27 * (r0 + 1), 27 * 6, 27, { c: 'yellow', w: 3, o: at(1) }); math(g, `x \\mapsto ${r0 ? N3[r0] : ''}x`, 300, 40, { c: 'yellow', size: 18, o: at(1) }); if (at(1)) range(6, (x) => math(g, `${N3[x]} \\mapsto ${N3[D3[r0][x]]}`, 262 + 80 * Math.floor(x / 3), 80 + 28 * (x % 3), { size: 14, o: at(1) })); rowC(g, 0, 'G \\to \\operatorname{Sym}(X)', at(0) * (1 - at(1))); rowC(g, 0, "ge = g'e \\Rightarrow g = g'", at(2), 'ink'); rowC(g, 1, 'G \\hookrightarrow S_{|G|}', at(2), 'green', 18); }
    },
  },
  4.3: {
    title: 'Counting patterns by counting what stays',
    beats: [
      { say: 'Four beads in a ring, two colours: $16$ colourings. Turning the ring makes some of them the same necklace. How many necklaces are there?' },
      { say: 'Dividing $16$ by $4$ turns gives $4$, which is wrong: colourings with symmetry have smaller orbits. Sort the colourings into orbits first.' },
      { say: 'Make a table: a row for each turn, a column for each colouring. Put a dot where the turn leaves the colouring unchanged.' },
      { say: 'Count by columns. A column has as many dots as the stabiliser. An orbit has $\\frac{|G|}{|\\text{stabiliser}|}$ columns, so every orbit holds exactly $|G| = 4$ dots.' },
      { say: 'So the number of orbits is the number of dots divided by $|G|$.' },
      { say: 'Count by rows: $16 + 2 + 4 + 2 = 24$ dots. $24 \\div 4 = 6$ necklaces. The number of orbits is the average number of fixed points.' },
      { say: 'This is Burnside\'s lemma. Step through the six orbits: each has four dots.' },
    ],
    controls: [slider('k', 'orbit', 1, 6, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0, all = colours(4, 2), rot = (c, k) => range(4, (i) => c[mod(i - k, 4)]), key = String, orbs = []; for (const c of all) if (!orbs.some((o) => o.some((d) => key(d) === key(c)))) { const o = []; range(4, (k) => { const d = rot(c, k); if (!o.some((e) => key(e) === key(d))) o.push(d); }); orbs.push(o); } orbs.sort((a, b) => a.length - b.length); const gap = at(1), order = orbs.flatMap((o, i) => o.map((c, j) => [c, i, j])); let x = 22;
      const X = order.map(([, i], k) => { const p = x + (k ? 17 : 0) + (k && i !== order[k - 1][1] ? 14 : 0); x = p; return mix(22 + 23.5 * k, 22 + (p - 22) * 1.02, gap); }), dim = (i) => (end && i !== v.k - 1 ? 0.2 : 1);
      order.forEach(([c, i], k) => { beads(g, [X[k], 30], 5, c, 2.6, at(0) * dim(i)); if (at(2)) range(4, (t) => { const on = key(rot(c, t)) === key(c); g.dot([X[k], 72 + 32 * t], { c: on ? (end || at(3) ? HUES[i] : 'yellow') : 'faint', r: on ? 6 : 2, o: during(at(2), t * 0.2, 0.4 + t * 0.2) * dim(i) }); }); }); if (at(1)) orbs.forEach((o, i) => { const a = order.findIndex((q) => q[1] === i), b = a + o.length - 1; g.line([[X[a] - 7, 46], [X[b] + 7, 46]], { c: HUES[i], w: 3, o: at(1) * dim(i) }); });
      if (at(2)) ['0', '90', '180', '270'].forEach((s, t) => word(g, `${s}°`, 396, 72 + 32 * t, { align: 'right', size: 12, c: 'soft', o: at(2) })); const tot = [16, 2, 4, 2]; if (at(5) && !end) tot.forEach((n, t) => math(g, String(n), 350, 72 + 32 * t, { c: 'yellow', o: 0 * at(5) + 0 }));
      rowC(g, 0, '\\text{each orbit has }|G|\\text{ dots}', at(3), 'green'); rowC(g, 1, '\\text{orbits} = \\tfrac{1}{|G|}\\sum_{g} |X^g|', at(4), 'ink', 17); rowC(g, 2, '\\tfrac14(16 + 2 + 4 + 2) = 6', at(5), 'yellow', 17); if (!at(3)) rowC(g, 0, '\\tfrac{16}{4} = 4\\ \\text{?}', at(1) * (1 - at(2)), 'red');
    },
  },
  4.4: {
    title: 'Fixed colourings are coloured cycles',
    beats: [
      { say: 'When does a turn leave a colouring unchanged? A bead moves to the next place in its cycle, so all beads of one cycle must have one colour.' },
      { say: 'So with $k$ colours a symmetry with $c$ cycles fixes exactly $k^c$ colourings.' },
      { say: 'Turning a ring of $n$ beads by $j$ places gives $\\gcd(n, j)$ cycles. For $n = 6$: $6, 1, 2, 3, 2, 1$.' },
      { say: 'So there are $\\frac16(k^6 + k^3 + 2k^2 + 2k)$ necklaces: for $k = 2$ that is $14$.' },
      { say: 'If the ring may also be turned over, add the flips. Through two beads: $4$ cycles. Between beads: $3$ cycles. That gives $13$ bracelets.' },
      { say: 'To count a given number of beads of each colour, replace $k$ by $x^l + y^l$ for a cycle of length $l$ and read off a coefficient. This is Pólya\'s theorem.' },
      { say: 'Choose the ring and a turn. The colours show the cycles.' },
    ],
    controls: [slider('n', 'beads', 3, 12, 1, 8), slider('j', 'turn by', 0, 11, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 6, flip = at(4) * (end ? 0 : 1), t = at(2), j = end ? v.j % n : t ? Math.min(5, Math.floor(at(2) * 5.99)) : 2, d = gcd(n, j), c = [105, 108], P = range(n, (i) => pt(c, 72, 90 - (360 * i) / n)), cy = (i) => (flip ? Math.min(i, mod(-i, n)) : i % d); hud(g); g.circle(c, 72, { c: 'faint', w: 2 }); if (flip) g.line([pt(c, 95, 90), pt(c, 95, -90)], { c: 'pink', w: 2, dash: true, o: flip }); else P.forEach((p, i) => { if (j && !(at(3) && !end)) link(g, p, P[(i + j) % n], { c: HUES[i % d], o: 0.55 * (at(0) || 1), gap: 13, bend: 4 }); }); P.forEach((p, i) => g.dot(p, { c: HUES[cy(i) % 12], r: 11 }));
      const x = 214, W = { align: 'left', size: 15 }; if (end) { math(g, `\\text{turn by }${j}`, x, 50, W); math(g, `\\gcd(${n}, ${j}) = ${d}\\text{ cycle${d > 1 ? 's' : ''}}`, x, 80, { ...W, c: 'yellow' }); math(g, `2^{${d}} = ${2 ** d}\\text{ fixed}`, x, 110, { ...W, c: 'green' }); const tot = range(n).reduce((s, i) => s + 2 ** gcd(n, i), 0) / n; rowC(g, 0, `${tot}\\text{ necklaces of }${n}\\text{ beads in two colours}`, 1, 'ink'); }
      else { math(g, 'c\\text{ cycles} \\to k^c\\text{ fixed}', x, 40, { ...W, c: 'green', o: at(1) }); if (t) range(6, (i) => { const y = 68 + 19 * i, o = clamp(at(2) * 6 - i); math(g, `${i}:\\ \\gcd(6, ${i}) = ${gcd(6, i)}`, x, y, { ...W, size: 13, o: o * (1 - flip) }); }); if (flip) { math(g, '3 \\times k^4\\text{ (through beads)}', x, 80, { ...W, size: 14, c: 'pink', o: flip }); math(g, '3 \\times k^3\\text{ (between beads)}', x, 108, { ...W, size: 14, c: 'pink', o: flip }); } rowC(g, 0, '\\tfrac16(k^6 + k^3 + 2k^2 + 2k) \\to 14', at(3), 'yellow'); rowC(g, 1, '\\tfrac1{12}(k^6 + k^3 + 2k^2 + 2k + 3k^4 + 3k^3) \\to 13', at(4), 'pink', 14); rowC(g, 2, 'k \\to x^l + y^l\\text{ for a cycle of length }l', at(5), 'ink', 14); }
    },
  },
  4.5: {
    title: 'The group acting on itself, sorted into classes',
    beats: [
      { say: 'Let $G$ act on itself by $x \\mapsto gxg^{-1}$. The orbits are the conjugacy classes. Here is $D_4$ sorted into its five classes.' },
      { say: 'The stabiliser of $x$ is the set of $g$ that commute with $x$: the centraliser $C(x)$. So the class of $x$ has $[G : C(x)]$ elements.' },
      { say: 'A class with one element is an $x$ that commutes with everything: an element of the centre.' },
      { say: 'Add all classes: $|G| = |Z| + \\sum [G : C(x_i)]$, one term for each larger class. This is the class equation: here $8 = 2 + 2 + 2 + 2$.' },
      { say: 'It is very restrictive, because every term divides $|G|$. Could a group of order $15$ have $15 = 1 + 3 + 3 + 3 + 5$? Chapter 5 will say.' },
      { say: 'The classes also count commuting pairs. Class by class, $|C(x)|$ adds up to $|G|$, so there are $k|G|$ commuting pairs for $k$ classes.' },
      { say: 'Choose a dihedral group and read off its class equation.' },
    ],
    controls: [slider('n', '$n$', 3, 8, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 4, m = dih(n), nm = dihN(n), inv = (a) => m[a].indexOf(0), left = new Set(range(2 * n)), cl = []; for (const x of range(2 * n)) if (left.has(x)) { const c = [...new Set(range(2 * n, (a) => m[m[a][x]][inv(a)]))].sort((p, q) => p - q); c.forEach((y) => left.delete(y)); cl.push(c); } cl.sort((a, b) => a.length - b.length); const w = Math.min(64, 370 / cl.length), x0 = 200 - (w * cl.length) / 2, z = cl.filter((c) => c.length === 1).length, h = Math.min(26, 158 / Math.max(...cl.map((c) => c.length))); hud(g);
      cl.forEach((c, i) => { const col = c.length === 1 && (at(2) || end) ? 'green' : c.length === 1 ? 'soft' : [HUES[0], HUES[1], ...HUES.slice(3)][(i - z) % 11]; g.rect(x0 + w * i + 3, 20, w - 6, h * c.length + 8, { c: col, fill: 0.2, o: clamp(at(0) * cl.length - i + 0.0) || (end ? 1 : 0) }); c.forEach((x, j) => math(g, nm[x], x0 + w * (i + 0.5), 24 + h * (j + 0.5), { size: 13, o: end ? 1 : clamp(at(0) * cl.length - i) })); if (at(1) || end) math(g, String(c.length), x0 + w * (i + 0.5), 38 + h * c.length + (end ? 0 : 2), { c: col, size: 14, o: end ? 1 : at(1) }); });
      if (!end) { word(g, 'the centre Z', x0 + w, 84, { c: 'green', size: 13, o: at(2) }); math(g, '|\\text{class}| = [G : C(x)]', 200, 136, { c: 'yellow', size: 15, o: at(1) }); math(g, 'k\\,|G| = 5 \\cdot 8 = 40\\text{ commuting pairs}', 200, 172, { size: 14, o: at(5) }); } rowC(g, 0, end ? `${2 * n} = ${z} + ${cl.filter((c) => c.length > 1).map((c) => c.length).join(' + ')}` : '|G| = |Z| + \\textstyle\\sum\\, [G : C(x_i)]', end ? 1 : at(3), 'yellow', 18); if (!end) rowC(g, 1, '8 = 2 + 2 + 2 + 2', at(3), 'green'); else rowC(g, 1, `\\text{centre: }${z},\\quad ${cl.length}\\text{ classes}`, 1, 'ink'); if (!end) rowC(g, 2, '15 = 1 + 3 + 3 + 3 + 5\\ \\text{?}', at(4), 'red');
    },
  },
  4.6: {
    title: 'When only one prime divides the order',
    beats: [
      { say: 'Let $|G| = p^n$ act on a finite set. Orbit sizes divide $p^n$, so an orbit has either one point or a multiple of $p$.' },
      { say: 'So the number of fixed points is congruent to the size of the set: $|X| \\equiv |X^G| \\pmod p$.' },
      { say: 'Let such a $G$ act on itself by conjugation. The fixed points are the centre, so $p$ divides $|Z|$. As $e$ is in it, the centre has at least $p$ elements.' },
      { say: 'If $|G| = p^2$, then $|Z|$ is $p$ or $p^2$. If it were $p$, then $G/Z$ would have $p$ elements and be cyclic. We saw that this can\'t happen. So $G$ is abelian.' },
      { say: 'For $p^3$ this breaks: $D_4$ and $Q_8$ have order $2^3$ and centre of order $2$, with quotient $C_2 \\times C_2$.' },
      { say: 'There are normal subgroups of every order $p^k$: take $p$ elements of the centre, divide by them, and find the rest in the smaller group by induction. Then lift back.' },
      { say: 'Test the congruence: turn a ring of $p$ beads with $k$ colours. Only the $k$ plain colourings are fixed, so $k^p \\equiv k \\pmod p$. That is Fermat\'s theorem.' },
    ],
    controls: [slider('i', '$p$', 0, 3, 1, 1, (i) => String([2, 3, 5, 7][i])), slider('k', '$k$', 2, 6, 1, 2)], fade: [2, 5],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g);
      if (end) { const p = [2, 3, 5, 7][v.i], k = v.k, big = (k ** p - k) / p; beads(g, [110, 96], 62, range(p, (i) => (i * i + 1) % Math.min(k, 6)), 12); math(g, `${k}^{${p}} = ${k ** p}\\text{ colourings}`, 210, 50, { align: 'left', size: 15 }); math(g, `${k}\\text{ of them plain}`, 210, 80, { align: 'left', size: 15, c: 'yellow' }); math(g, `${big}\\text{ orbits of }${p}`, 210, 110, { align: 'left', size: 15, c: 'blue' }); rowC(g, 0, `${k ** p} = ${k} + ${p} \\cdot ${big}`, 1, 'green', 18); rowC(g, 1, `${k}^{${p}} \\equiv ${k} \\pmod{${p}}`, 1, 'yellow', 18); return; }
      if (at(5)) { ['G', 'N_2', 'N_1', '\\{e\\}'].forEach((s, i) => { const y = 24 + 50 * i, o = clamp(at(5) * 4 - (3 - i)); node(g, s, [120, y], { r: 18, c: ['blue', 'green', 'yellow', 'soft'][i], o }); if (i) math(g, 'p', 104, y - 26, { c: 'soft', size: 14, o }); if (i) g.line([[120, y - 32], [120, y - 18]], { c: 'soft', w: 2, o }); math(g, ['p^3', 'p^2', 'p', '1'][i], 152, y, { align: 'left', o, size: 14 }); }); node(g, 'G/N_1', [270, 24], { r: 20, c: 'blue', o: at(5), size: 12 }); node(g, 'N_2/N_1', [270, 78], { r: 22, c: 'green', o: at(5), size: 11 }); link(g, [242, 76], [180, 76], { gap: 4, c: 'yellow', o: at(5) }); word(g, 'lift back', 212, 62, { c: 'yellow', o: at(5) }); rowC(g, 0, 'N_1 \\le Z\\text{ is normal, then induct on }G/N_1', at(5), 'ink', 15); return; }
      const cen = at(2), orbs = cen ? [[1, 2], [2, 3]] : [[1, 3], [3, 2], [9, 1]]; let i = 0; orbs.forEach(([s, c], q) => range(c, () => { const x = [30 + 0, 0][0] + 46 * i + (cen ? 40 : 0) + (q === 2 ? 14 : 0), col = s === 1 ? 'yellow' : HUES[(i % 5) + (s === 1 ? 0 : 0)]; range(s, (j) => g.dot(s === 9 ? [x + 18 + 22 * (j % 3), 60 + 24 * Math.floor(j / 3)] : [x, 60 + 24 * j], { c: s === 1 ? 'yellow' : col === 'yellow' ? 'pink' : col, r: 8, o: at(0) })); i++; }));
      math(g, cen ? 'D_4:\\ 8 = 2 + 2 + 2 + 2' : '18 = 3 + 3 \\cdot 2 + 9 \\cdot 1', cen ? 170 : 330, cen ? 140 : 150, { size: 14, o: at(0), align: cen ? 'center' : 'right' }); rowC(g, 0, '|X| \\equiv |X^G| \\pmod p', at(1), 'yellow', 18); rowC(g, 1, 'p \\mid |Z|,\\quad Z \\ne \\{e\\}', at(2), 'green'); rowC(g, 2, '|G| = p^2 \\Rightarrow G\\text{ abelian}', at(3) * (1 - at(4)), 'ink'); rowC(g, 2, 'p^3:\\ D_4, Q_8\\text{ are not abelian}', at(4), 'red');
    },
  },
};
void lerp; void see;
