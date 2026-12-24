// Chapter 7, second part: abelianising, coset tables, triangle groups, ping-pong.
import { CUBE, HUES, clamp, cube, during, ease, hud, lerp, link, m3, math, mod, node, range, rowC, see, slider, turn3, word } from './lib.js';
const PRES = [['\\langle x, y \\mid x^2, y^2 \\rangle', '\\text{infinite: two mirrors on a line}', 'red'], ['\\langle x, y \\mid xyx^{-1} = y^2,\\ yxy^{-1} = x^2 \\rangle', '\\text{trivial}', 'green'], ['\\langle x, y \\mid x^3 = y^2 \\rangle', '\\text{infinite: one relation, two letters}', 'red'], ['\\langle x, y \\mid x^2, y^3, (xy)^5 \\rangle', '60\\text{ elements: }A_5', 'blue'], ['\\langle x, y \\mid x^2, y^3, (xy)^7 \\rangle', '\\text{infinite}', 'red']];
/** The cut-off plane for ping-pong: |x| > |y| yellow, |x| < |y| blue. */
const plane = (g, c, s, o) => { const [x, y] = c; g.poly([c, [x + s, y - s], [x + s, y + s]], { c: 'yellow', fill: 0.16, w: 0, o }); g.poly([c, [x - s, y - s], [x - s, y + s]], { c: 'yellow', fill: 0.16, w: 0, o }); g.poly([c, [x - s, y - s], [x + s, y - s]], { c: 'blue', fill: 0.16, w: 0, o }); g.poly([c, [x - s, y + s], [x + s, y + s]], { c: 'blue', fill: 0.16, w: 0, o }); g.line([[x - s, y - s], [x + s, y + s]], { c: 'soft', w: 1.5, o }); g.line([[x - s, y + s], [x + s, y - s]], { c: 'soft', w: 1.5, o }); };

export default {
  7.6: {
    title: 'Let the letters commute',
    beats: [
      { say: 'A presentation is hard to see through. Make it simpler: let all letters commute. That gives $G/G\'$. Then a relation only counts how often each letter occurs.' },
      { say: 'In $\\langle x, y \\mid x^3y,\\ y^2x^{-1} \\rangle$ the relations become the vectors $(3, 1)$ and $(-1, 2)$.' },
      { say: 'So $G/G\'$ is $\\mathbb Z^2$, where these two vectors and all their sums count as $0$. The yellow points form that lattice.' },
      { say: 'Every point can be moved into one tile. The number of points in a tile is the area: $\\left|\\det\\begin{pmatrix} 3 & 1 \\\\ -1 & 2 \\end{pmatrix}\\right| = 7$. So $|G/G\'| = 7$.' },
      { say: 'If the determinant is $0$, or there are fewer relations than letters, $G/G\'$ is infinite. Then so is $G$.' },
      { say: 'If it is $\\pm 1$, then $G = G\'$. That does not mean that $G$ is trivial.' },
      { say: 'Choose the second relation $x^p y^q$.' },
    ],
    controls: [slider('p', '$p$', -3, 3, 1, 1), slider('q', '$q$', -3, 3, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, a = [3, 1], b = end ? [v.p, v.q] : at(4) && !at(5) ? [-3, -1] : at(5) ? [2, 1] : [-1, 2], d = a[0] * b[1] - a[1] * b[0], s = 20, c = [108, 118], X = ([x, y]) => [c[0] + s * x, c[1] - s * y], o = end ? 1 : at(1); hud(g);
      if (!end && !at(1)) { const k = at(0); math(g, 'x^3\\,y\\,x^{-1}y^2x = e', 200, 60, { size: 20, o: k }); link(g, [200, 80], [200, 130], { gap: 4, c: 'soft', o: during(k, 0.3, 0.8) }); math(g, '3x + 3y = 0', 200, 150, { size: 20, c: 'yellow', o: during(k, 0.4, 1) }); rowC(g, 0.4, "G \\to G/G'", k, 'green', 18); return; }
      range(11, (i) => range(9, (j) => { const p = [i - 5, j - 4]; let on = false; if (d) { const u = (p[0] * b[1] - p[1] * b[0]) / d, w = (a[0] * p[1] - a[1] * p[0]) / d; on = Number.isInteger(u) && Number.isInteger(w); } else on = p[0] === 3 * p[1]; const q = X(p); g.dot(q, { c: on && (end || at(2)) ? 'yellow' : 'soft', r: on ? 2.5 + 2.5 * (end ? 1 : at(2)) : 2.5, o: on && (end || at(2)) ? o : 0.6 * o }); })); const t = end || at(3); if (t && d) g.poly([X([0, 0]), X(a), X([a[0] + b[0], a[1] + b[1]]), X(b)], { c: 'green', fill: 0.25, w: 1.5, o: end ? 1 : at(3) }); link(g, X([0, 0]), X(a), { gap: 0, c: 'blue', w: 3, o }); if (b[0] || b[1]) link(g, X([0, 0]), X(b), { gap: 0, c: 'pink', w: 3, o });
      const x = 240, W = { align: 'left', size: 16 }, E = (p, q) => `${p ? `x^{${p}}` : ''}${q ? `y^{${q}}` : ''}`.replaceAll('^{1}', '') || 'e'; math(g, `${E(3, 1)}:\\ (3, 1)`, x, 44, { ...W, c: 'blue', o }); math(g, `${E(...b)}:\\ (${b.join(', ')})`, x, 74, { ...W, c: 'pink', o }); if (end || at(3)) math(g, d ? `|G/G'| = ${Math.abs(d)}` : "G/G'\\text{ infinite}", x, 116, { ...W, c: d ? 'green' : 'red', size: 18, o: end ? 1 : at(3) }); if (end) { rowC(g, 0.4, `\\det = 3 \\cdot (${b[1]}) - 1 \\cdot (${b[0]}) = ${d}`, 1, 'yellow', 17); return; } rowC(g, 0, "|G/G'| = |\\det|", at(3), 'yellow', 18); rowC(g, 1, "\\det = 0:\\quad G\\text{ infinite}", at(4), 'red'); rowC(g, 2, "\\det = \\pm 1:\\quad G = G'", at(5), 'ink');
    }, fade: [1, 4, 5],
  },
  7.7: {
    title: 'Counting cosets by filling a table',
    beats: [
      { say: 'Take $G = \\langle a, b \\mid a^3, b^2, (ab)^2 \\rangle$ and $H = \\langle b \\rangle$. Number the cosets $Hg$ and write where each letter leads. Coset $1$ is $H$, so $1b = 1$.' },
      { say: '$1a$ is not known: call it $2$. And call $2a$ coset $3$.' },
      { say: 'The relation $a^3 = e$ must close from every coset. From $1$: $1 \\to 2 \\to 3 \\to {?}$ must be $1$. So $3a = 1$.' },
      { say: 'Now $(ab)^2$ from $1$: $1 \\xrightarrow{a} 2 \\xrightarrow{b} {?} \\xrightarrow{a} {?} \\xrightarrow{b} 1$. Backwards: only $1b = 1$ and $3a = 1$ fit. So $2b = 3$, and by $b^2$ also $3b = 2$.' },
      { say: 'The table is full, and every relation closes from every coset. So $H$ has exactly $3$ cosets.' },
      { say: '$H$ has at most $2$ elements, so $|G| \\le 6$. The columns are permutations: $a = (1\\,2\\,3)$, $b = (2\\,3)$ generate $S_3$. So $|G| = 6$.' },
      { say: 'Choose a word and walk through the table from coset $1$.' },
    ],
    controls: [slider('k', 'word', 0, 5, 1, 2, (i) => ['a', 'ab', 'aba', 'aab', 'abab', 'aabaab'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, a = [1, 2, 0], b = [0, 2, 1], t = [end || at(0), end || at(1), end || at(2), end || at(3)].map(Number), x0 = 44, y0 = 24, s = 44; hud(g); ['', 'a', 'b'].forEach((h, j) => { if (h) math(g, h, x0 + s * (j + 0.5), y0 + 12, { size: 18, c: HUES[j === 1 ? 0 : 3] }); }); range(3, (i) => { const vis = i ? t[1] : t[0]; math(g, String(i + 1), x0 + s * 0.5, y0 + 26 + 40 * i + 18, { size: 18, c: 'yellow', o: vis }); range(2, (j) => { const val = (j ? b : a)[i], when = j ? (i ? t[3] : t[0]) : i < 2 ? t[1] : t[2]; g.rect(x0 + s * (j + 1), y0 + 26 + 40 * i, s - 4, 36, { c: when ? (j ? 'pink' : 'blue') : 'faint', fill: 0.18 * when + 0.05, w: 1.5, o: 1 }); math(g, String(val + 1), x0 + s * (j + 1.5) - 2, y0 + 26 + 40 * i + 18, { size: 17, o: when }); }); });
      const P = [[300, 40], [250, 140], [350, 140]]; range(3, (i) => link(g, P[i], P[a[i]], { gap: 16, bend: -8, c: 'blue', w: 2.5, o: i < 2 ? t[1] : t[2] })); if (t[0]) g.circle([300, 16], 11, { c: 'pink', w: 2, o: t[0] }); g.line([P[1], P[2]], { c: 'pink', w: 2.5, o: t[3], dash: true }); P.forEach((p, i) => node(g, String(i + 1), p, { r: 14, size: 15, c: 'yellow', o: i ? t[1] : 1 }));
      if (end) { const w = ['a', 'ab', 'aba', 'aab', 'abab', 'aabaab'][v.k], L = [0]; for (const l of w) L.push((l === 'a' ? a : b)[L.at(-1)]); rowC(g, 0, L.map((q, i) => `${q + 1}${i < w.length ? `\\xrightarrow{${w[i]}}` : ''}`).join(' '), 1, 'yellow', 17); rowC(g, 1.4, L.at(-1) === 0 ? '\\text{back at }1\\text{: the word lies in }H' : `\\text{coset }${L.at(-1) + 1}\\text{: not in }H`, 1, L.at(-1) ? 'ink' : 'green'); return; }
      rowC(g, 0, at(3) ? '1 \\xrightarrow{a} 2 \\xrightarrow{b} 3 \\xrightarrow{a} 1 \\xrightarrow{b} 1' : '1 \\xrightarrow{a} 2 \\xrightarrow{a} 3 \\xrightarrow{a} 1', at(3) || at(2), 'yellow', 17); rowC(g, 1.1, '[G : H] = 3', at(4), 'green', 17); rowC(g, 2, '|G| \\le 3 \\cdot 2,\\quad G \\to S_3\\text{ is onto}', at(5), 'ink');
    },
  },
  7.8: {
    title: 'A half turn and a third of a turn',
    beats: [
      { say: 'What is $\\langle x, y \\mid x^2, y^3, (xy)^n \\rangle$? Look at a cube. $x$ is a half turn about the midpoint of an edge.' },
      { say: '$y$ is a third of a turn about a corner on that edge.' },
      { say: 'Done one after the other they give a quarter turn about a face. So $x, y$ satisfy the relations for $n = 4$, and they generate all $24$ turns of the cube.' },
      { say: 'The tetrahedron does it for $n = 3$, with $12$ turns, and the icosahedron for $n = 5$, with $60$. For $n = 2$ it is $D_3$.' },
      { say: 'Are the groups perhaps larger? Coset tables show that they are not: they close at $6, 12, 24$ and $60$. So the groups are $S_3, A_4, S_4$ and $A_5$.' },
      { say: 'From $n = 6$ on the group is infinite. The angles $\\frac\\pi2, \\frac\\pi3, \\frac\\pi n$ then no longer fit a triangle on a sphere: for $n = 6$ they fit the plane.' },
      { say: 'Choose $n$: the sum $\\frac12 + \\frac13 + \\frac1n$ decides.' },
    ],
    controls: [slider('n', '$n$', 2, 9, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (end || at(5)) { const n = end ? v.n : 6, W = 250, P = [1 / 2, 1 / 3, 1 / n], N = { 2: 6, 3: 12, 4: 24, 5: 60 }[n], o = end ? 1 : at(5); let x = 50; g.line([[50 + W, 50], [50 + W, 130]], { c: 'ink', w: 2, dash: true, o }); math(g, '1', 50 + W, 38, { size: 16, o }); P.forEach((p, i) => { g.rect(x, 70, p * W, 40, { c: HUES[i], fill: 0.4, w: 2, o }); math(g, `\\frac1{${[2, 3, n][i]}}`, x + (p * W) / 2, 90, { size: 15, o }); x += p * W; }); rowC(g, 0, N ? '\\text{sum} > 1:\\text{ a sphere, finite}' : n === 6 ? '\\text{sum} = 1:\\text{ the plane, infinite}' : '\\text{sum} < 1:\\text{ infinite}', o, N ? 'green' : 'red', 17); rowC(g, 1.2, N ? `|G| = ${N},\\quad G \\cong ${{ 2: 'S_3', 3: 'A_4', 4: 'S_4', 5: 'A_5' }[n]}` : `\\langle x, y \\mid x^2, y^3, (xy)^{${n}} \\rangle`, o, 'yellow', 17); return; }
      if (at(3)) { [[2, 6, 'S_3'], [3, 12, 'A_4'], [4, 24, 'S_4'], [5, 60, 'A_5']].forEach(([n, k, s], i) => { const o = clamp(at(3) * 4 - i), y = 30 + 44 * i; math(g, `n = ${n}`, 60, y, { size: 17, o }); g.rect(100, y - 12, k * 3.4, 24, { c: HUES[i], fill: 0.4, w: 2, o }); math(g, String(k), 100 + k * 3.4 + 18, y, { size: 16, o }); math(g, s, 366, y, { size: 17, c: HUES[i], o: at(4) }); }); rowC(g, 0.4, '\\text{the tables close: no larger groups}', at(4), 'green'); return; }
      const c = [110, 110], s = 48, X = [1, 1, 0].map(Number), e = [0, 1, 1], k = [1, 1, 1], A = turn3(e, 180 * ease(at(2) ? during(at(2), 0.5, 1) : at(1) ? 0 : at(0))), B = turn3(k, 120 * ease(at(2) ? during(at(2), 0, 0.5) : at(1))), M = at(2) ? m3(A, B) : at(1) ? B : A; void X; cube(g, c, s, M, { cols: ['yellow', 'blue', 'green', 'pink', 'red', 'soft'], fill: 0.4 }); const ax = (d, col, o) => { const p = see(d.map((q) => 1.9 * q / Math.hypot(...d)), c, s), q = see(d.map((z) => -1.9 * z / Math.hypot(...d)), c, s); g.line([p.slice(0, 2), q.slice(0, 2)], { c: col, w: 2, dash: true, o }); g.dot(p.slice(0, 2), { c: col, r: 4, o }); }; ax(e, 'pink', at(1) && !at(2) ? 0.4 : 1); ax(k, 'yellow', at(1)); const x = 244, W = { align: 'left', size: 17 }; math(g, 'x^2 = e', x, 50, { ...W, c: 'pink' }); math(g, 'y^3 = e', x, 84, { ...W, c: 'yellow', o: at(1) }); math(g, '(xy)^4 = e', x, 118, { ...W, c: 'green', o: at(2) }); rowC(g, 0.4, '24\\text{ turns}', at(2), 'green', 18); void CUBE;
    }, fade: [3, 5],
  },
  7.9: {
    title: 'Ping-pong',
    beats: [
      { say: 'Do $A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ and $B = \\begin{pmatrix} 1 & 0 \\\\ 2 & 1 \\end{pmatrix}$ satisfy any relation? Cut the plane: yellow where $|x| > |y|$, blue where $|x| < |y|$.' },
      { say: 'Any power $A^k$ with $k \\ne 0$ throws every blue point into yellow: $x$ becomes $x + 2ky$, and $|x + 2ky| \\ge 2|y| - |x| > |y|$.' },
      { say: 'In the same way every $B^k$ throws yellow into blue.' },
      { say: 'Play a word like $A^2BA^{-1}$ on a blue point: it goes yellow, blue, yellow. It ends in the other colour, so the word is not $I$. Other words can be conjugated into this shape.' },
      { say: 'So no word is $I$, except by deleting pairs: $A$ and $B$ generate a free group.' },
      { say: 'The same game on the line: $S: x \\mapsto -\\frac1x$ throws positive to negative, and $U: x \\mapsto \\frac{1}{1 - x}$ and $U^2$ throw negative to positive. So the only relations are $S^2 = U^3 = e$.' },
      { say: 'They also reach all of $PSL_2(\\mathbb Z)$: $U^{-1}S$ is $x \\mapsto x + 1$. With it and $S$, do Euclid\'s algorithm on the first column of a matrix until its lower entry is $0$. A shift is left.' },
      { say: 'Choose how many moves of $S, U, S, U, \\dots$ to play from $x = 2$.' },
    ],
    controls: [slider('m', 'moves', 0, 7, 1, 3)],
    draw(g, at, v) {
      hud(g); if (at(5)) { const end = at(7) > 0, y = 100, X = (x) => 200 + 150 * Math.atan(x) / (Math.PI / 2), o = end ? 1 : at(5); g.line([[50, y], [200, y]], { c: 'blue', w: 6, o: 0.6 * o }); g.line([[200, y], [350, y]], { c: 'yellow', w: 6, o: 0.6 * o }); ['-3', '-1', '0', '1', '3'].forEach((l) => { g.line([[X(Number(l)), y - 6], [X(Number(l)), y + 6]], { c: 'ink', w: 1.5, o }); math(g, l, X(Number(l)), y + 20, { size: 13, o }); }); const seq = [[2, 1]], n = end ? v.m : 2; range(n, (i) => { const [p, q] = seq.at(-1); let r = i % 2 ? [q, q - p] : [-q, p]; if (r[1] < 0) r = [-r[0], -r[1]]; seq.push(r); }); seq.slice(1).forEach(([p, q], i) => { const a = X(seq[i][0] / seq[i][1]), b = X(p / q), last = i === seq.length - 2, h = 22 + 8 * i; g.line(range(15, (j) => { const t = j / 14; return [a + (b - a) * t, y - 8 - 4 * h * t * (1 - t) * 0.6]; }), { c: i % 2 ? 'green' : 'pink', w: last ? 3 : 1.5, o: (last ? 1 : 0.4) * clamp(o * 2 - i * 0.5) }); }); const [p, q] = seq.at(-1); g.dot([X(p / q), y], { c: 'ink', r: 6, o }); math(g, 'S: x \\mapsto -\\tfrac1x', 110, 160, { size: 16, c: 'pink', o }); math(g, 'U: x \\mapsto \\tfrac1{1 - x}', 290, 160, { size: 16, c: 'green', o }); if (end) rowC(g, 0.3, `${range(n, (i) => (i % 2 ? 'U' : 'S')).reverse().join('')}(2) = ${q === 1 ? p : `${p < 0 ? '-' : ''}\\tfrac{${Math.abs(p)}}{${q}}`}`, 1, 'yellow', 18); else { rowC(g, 0, 'S^2 = U^3 = e,\\text{ and nothing else}', o, 'ink', 16); rowC(g, 1, 'U^{-1}S:\\ x \\mapsto x + 1', at(6), 'green', 16); rowC(g, 2, 'PSL_2(\\mathbb Z) \\cong \\langle S, U \\mid S^2, U^3 \\rangle', at(6), 'yellow', 17); } return; }
      const c = [112, 108], s = 96, u = 13, P = (p) => [c[0] + u * p[0], c[1] - u * p[1]], path = [[1, 2], [-3, 2], [-3, -4], [-19 + 0, -4]], pts = at(3) ? [[1, 2], [-3, 2], [-3, -4], [13, -4]] : at(2) ? [[3, 1], [3, 7]] : [[1, 2], [5, 2]]; void path; plane(g, c, s, at(0)); const t = at(3) || at(2) || at(1); if (at(1)) { const n = pts.length - 1; range(n, (i) => { const a = P(pts[i]), b = P(pts[i + 1].map((z, j) => (j === 0 ? Math.max(-7, Math.min(7, z)) : z))); const k = clamp(t * n - i); if (k > 0) link(g, a, b, { gap: 5, c: at(3) ? ['yellow', 'blue', 'yellow'][i] : at(2) ? 'blue' : 'yellow', w: 3, upto: k }); g.dot(a, { c: 'ink', r: 4 }); if (k > 0.95) g.dot(b, { c: 'ink', r: 4 }); }); }
      const x = 228, W = { align: 'left', size: 15 }; math(g, 'A^k: (x + 2ky,\\ y)', x, 46, { ...W, c: 'yellow', o: at(1) }); math(g, 'B^k: (x,\\ y + 2kx)', x, 76, { ...W, c: 'blue', o: at(2) }); math(g, 'A^{-1}, B, A^{2}', x, 116, { ...W, o: at(3) }); word(g, 'yellow, blue, yellow', x, 140, { align: 'left', size: 14, o: at(3) }); rowC(g, 0, '|x| < |y| \\Rightarrow |x + 2ky| > |y|', at(1), 'ink'); rowC(g, 1.1, '\\langle A, B \\rangle\\text{ is free}', at(4), 'green', 18);
    }, fade: [2, 3, 5],
  },
  '7.10': {
    title: 'You cannot read off the size',
    beats: [
      { say: 'Look at $\\langle x, y \\mid xyx^{-1} = y^2,\\ yxy^{-1} = x^2 \\rangle$. How large is this group?' },
      { say: 'Write both relations as commutators: $xyx^{-1}y^{-1} = y$ and $yxy^{-1}x^{-1} = x$.' },
      { say: 'The left sides are inverse to each other. So $y = x^{-1}$. Then $x$ and $y$ commute, the first relation says $y = y^2$, and $y = e$. The group is trivial.' },
      { say: 'To show the opposite, find a quotient that you know. $\\langle x, y \\mid x^2, y^2 \\rangle$ maps onto the group of two mirrors on a line: $xy$ is a shift, so the group is infinite.' },
      { say: 'There is no method that always works. It has been proved that no program can decide, for every presentation and every word, whether the word is $e$ (we state this without proof).' },
      { say: 'Choose a presentation from this chapter and see what is known.' },
    ],
    controls: [slider('k', 'group', 0, 4, 1, 3)],
    draw(g, at, v) {
      const end = at(5) > 0; hud(g); if (end) { const [p, s, c] = PRES[v.k]; math(g, p, 200, 70, { size: 18 }); link(g, [200, 90], [200, 140], { gap: 4, c: 'soft', w: 3 }); math(g, s, 200, 162, { size: 18, c }); return; }
      if (at(3)) { const o = at(3), y = 90, S = 48, X = (i) => 200 + S * i; range(7, (i) => { const k = i - 3; g.line([[X(k), y - 44], [X(k), y + 44]], { c: mod(k, 2) ? 'pink' : 'blue', w: 3, o: o * (Math.abs(k) < 2 && k >= 0 ? 1 : 0.35) }); }); g.line([[30, y], [370, y]], { c: 'soft', w: 1.5, o }); math(g, 'x', X(0), y - 58, { size: 16, c: 'blue', o }); math(g, 'y', X(1), y - 58, { size: 16, c: 'pink', o }); const p = [0.4, -0.4, 2.4, -2.4].map((q) => q); const u = o * 2, seq = [0.4, 1.6, -1.6]; const i = Math.min(1, Math.floor(u)), a = seq[i], b = seq[i + 1]; void p; g.dot([X(a + (b - a) * ease(clamp(u - i))), y], { c: 'yellow', r: 7, o }); g.dot([X(0.4), y], { c: 'yellow', r: 4, o }); rowC(g, 0, 'xy\\text{ shifts by two spaces: infinite order}', o, 'yellow'); rowC(g, 1.2, '\\text{word problem: no general method (not proved here)}', at(4), 'red', 15); return; }
      math(g, 'xyx^{-1} = y^2', 110, 40, { size: 18, c: 'blue', o: at(0) }); math(g, 'yxy^{-1} = x^2', 290, 40, { size: 18, c: 'pink', o: at(0) }); math(g, '[x, y] = y', 110, 96, { size: 18, c: 'blue', o: at(1) }); math(g, '[y, x] = x', 290, 96, { size: 18, c: 'pink', o: at(1) }); if (at(1)) [110, 290].forEach((x) => link(g, [x, 53], [x, 80], { gap: 1, c: 'soft', o: at(1) })); const k = at(2); math(g, 'y = [x, y] = [y, x]^{-1} = x^{-1}', 200, 140, { size: 18, c: 'yellow', o: during(k, 0, 0.4) }); math(g, 'xyx^{-1} = y = y^2 \\Rightarrow y = e', 200, 176, { size: 18, c: 'yellow', o: during(k, 0.4, 0.8) }); rowC(g, 0.4, '\\text{the trivial group}', during(k, 0.6, 1), 'green', 19); void lerp;
    }, fade: [3],
  },
};
