// Chapter 7: free groups and presentations.
import { HUES, clamp, during, ease, hud, lerp, link, math, mod, node, pt, range, ring, rowC, slider, twoRings, up, word } from './lib.js';
const DIR = { a: [1, 0], A: [-1, 0], b: [0, -1], B: [0, 1] }, flip = (l) => (l === l.toUpperCase() ? l.toLowerCase() : l.toUpperCase()), red = (w) => [...w].reduce((s, l) => (s.length && s.at(-1) === flip(l) ? s.slice(0, -1) : [...s, l]), []), T = (w) => [...w].map((l) => (l === l.toUpperCase() ? `${l.toLowerCase()}^{-1}` : l)).join('\\,') || 'e';
const LEN = 52, R = 0.48, at0 = (w, c) => w.reduce(([x, y], l, i) => [x + DIR[l][0] * LEN * R ** i, y + DIR[l][1] * LEN * R ** i], c);
/** The tree of reduced words up to a depth; grow is the depth reached so far. */
const tree = (g, c, grow, { o = 1, max = 5, dim = 0.55 } = {}) => { hud(g); const go = (w, p) => { if (w.length >= max || grow <= w.length) return; for (const l of 'aAbB') { if (w.length && w.at(-1) === flip(l)) continue; const q = [p[0] + DIR[l][0] * LEN * R ** w.length, p[1] + DIR[l][1] * LEN * R ** w.length]; g.line([p, lerp(p, q, clamp(grow - w.length))], { c: 'aA'.includes(l) ? 'blue' : 'pink', w: Math.max(1, 3 - w.length * 0.6), o: o * dim }); go([...w, l], q); } }; go([], c); };
/** A walk along the tree: k steps of the word so far. */
const walk = (g, c, w, k, o = 1) => { const L = [...w], P = range(L.length + 1, (i) => at0(red(L.slice(0, i)), c)), n = Math.floor(clamp(k / Math.max(1, L.length)) * L.length + 1e-9), f = k - n, end = n < L.length ? lerp(P[n], P[n + 1], ease(clamp(f))) : P[L.length]; range(n, (i) => g.line([P[i], P[i + 1]], { c: 'yellow', w: 4, o: 0.75 * o })); if (n < L.length) g.line([P[n], end], { c: 'yellow', w: 4, o: 0.75 * o }); g.dot(c, { c: 'ink', r: 4, o }); g.dot(end, { c: 'yellow', r: 6, o }); };
/** Letters in boxes, with some crossed out. */
const boxes = (g, w, x, y, { s = 26, o = 1, lit = [], gone = [], cols } = {}) => [...w].forEach((l, i) => { const p = x + s * i; g.rect(p, y, s - 3, s - 3, { c: cols?.[i] ?? ('aA'.includes(l) ? 'blue' : 'pink'), fill: lit.includes(i) ? 0.5 : 0.18, w: 1.5, o: gone.includes(i) ? o * 0.3 : o }); math(g, T(l), p + s / 2 - 1.5, y + s / 2 - 1, { size: 13, o: gone.includes(i) ? o * 0.3 : o }); });
const WORDS = ['ab', 'abA', 'aBAb', 'abBAb', 'aabAB'];

export default {
  7: {
    title: 'Words as walks',
    beats: [
      { say: 'Take two letters $a, b$ and their inverses. A word is a walk: $a$ goes right, $a^{-1}$ left, $b$ up, $b^{-1}$ down. Every next step is half as long.' },
      { say: 'All walks that never turn back at once make this tree. It goes on without end.' },
      { say: 'A step $a$ followed by $a^{-1}$ goes back along the same edge. Such a pair may be deleted. A word without such pairs is called reduced.' },
      { say: 'So every point of the tree is one reduced word. Multiply two words by writing one after the other and deleting pairs. This is the free group $F_2$.' },
      { say: 'The tree has no closed loops. So a word equals $e$ only if the deleting makes it empty. The letters obey no rules except the ones every group has.' },
      { say: 'Choose a word and follow its walk.' },
    ],
    controls: [slider('k', 'word', 0, 4, 1, 1, (i) => ['a b', 'a b a⁻¹', 'a b⁻¹ a⁻¹ b', 'a b b⁻¹ a⁻¹ b', 'a a b a⁻¹ b⁻¹'][i])],
    draw(g, at, v) {
      const end = at(5) > 0, c = [108, 108], x = 232; hud(g); const w = end ? WORDS[v.k] : at(3) ? 'abA' : at(2) ? 'abB' : 'ab'; tree(g, c, end ? 5 : at(1) ? 1 + 4 * at(1) : 0.001 + 0, { o: 1 }); if (!end && !at(1)) ['a', 'A', 'b', 'B'].forEach((l, i) => { const q = at0([l], c), o = clamp(at(0) * 4 - i); link(g, c, q, { gap: 3, c: 'aA'.includes(l) ? 'blue' : 'pink', w: 3, upto: o }); math(g, T(l), q[0] + DIR[l][0] * 16, q[1] + DIR[l][1] * 14, { size: 16, o, c: 'aA'.includes(l) ? 'blue' : 'pink' }); });
      if (end || at(2)) { const t = end ? 1 : at(4) ? 1 : at(3) || at(2); walk(g, c, w, t * w.length); boxes(g, w, x, 40, { gone: red(w).length < w.length && t > 0.9 ? pairs(w) : [] }); math(g, `= ${T(red(w).join(''))}`, x, 88, { size: 17, align: 'left', c: 'yellow', o: t }); }
      if (end) { rowC(g, 0.4, red(w).length === w.length ? '\\text{already reduced}' : `${w.length} \\to ${red(w).length}\\text{ letters}`, 1, 'green'); return; } rowC(g, 0, 'a\\,a^{-1} = e,\\quad b\\,b^{-1} = e', at(2), 'ink', 17); rowC(g, 1, 'F_2 = \\{\\text{reduced words in }a, b\\}', at(3), 'yellow', 17); rowC(g, 2, '\\text{no loops, no further rules}', at(4), 'green');
    }, fade: [1],
  },
  7.1: {
    title: 'Only one way to be reduced',
    beats: [
      { say: 'In a long word one can delete pairs in different orders. Is the result always the same?' },
      { say: 'Let the letters act on the set of all reduced words: $a$ puts an $a$ in front, or deletes a front $a^{-1}$.' },
      { say: 'Then $a$ and $a^{-1}$ undo each other. So deleting a pair in a word does not change how the word acts.' },
      { say: 'Let a reduced word act on the empty word. The letters pile up one by one, and the word itself appears. So different reduced words act differently, and no word has two reduced forms.' },
      { say: 'Now conjugate: $gwg^{-1}$. Write $w$ round a ring and delete across the seam too. Conjugating by a letter only turns the ring.' },
      { say: 'So two words are conjugate exactly when their reduced rings are the same up to a turn. Choose where to cut the ring $aab^{-1}ab$.' },
    ],
    controls: [slider('k', 'cut', 0, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); if (at(4) || at(5)) { const end = at(5) > 0, L = [...'aaBab'], k = end ? v.k : 0, c = [110, 108], P = ring(5, 62, c), o = end ? 1 : at(4); g.circle(c, 62, { c: 'soft', w: 2, o: 0.5 * o }); L.forEach((l, i) => { node(g, T(l), P[(5 - i) % 5], { r: 17, size: 15, c: 'aA'.includes(l) ? 'blue' : 'pink', o }); }); const m = pt(c, 62, 90 - 72 * k + 36); g.line([lerp(c, m, 0.7), lerp(c, m, 1.3)], { c: 'yellow', w: 4, o }); const w = range(5, (i) => L[(i + k) % 5]).join(''); boxes(g, w, 230, 70, { o }); if (end) { math(g, k ? `= g^{-1}\\,w\\,g,\\ \\ g = ${T(L.slice(0, k).join(''))}` : '= w', 230, 124, { align: 'left', size: 14, c: 'yellow' }); rowC(g, 0.4, '\\text{conjugate: same ring}', 1, 'green'); } else rowC(g, 0.4, 'a^{-1}(a\\,w\')\\,a = w\'\\,a', o, 'yellow', 18); return; }
      const w = 'abBAab', s = 30, t = at(0); if (!at(1)) { boxes(g, w, 40, 30, { s, o: t }); const u = during(t, 0.3, 1); boxes(g, w, 40, 90, { s, o: u, gone: [1, 2, 0, 3] }); boxes(g, w, 40, 150, { s, o: u, gone: [1, 2, 3, 4] }); math(g, 'ab', 270, 102, { size: 17, c: 'yellow', o: u }); math(g, 'ab', 270, 162, { size: 17, c: 'yellow', o: u }); return; }
      if (at(3)) { const u = 'aBab', k = at(3) * 4; [...u].forEach((_, i) => { const o = clamp(k - i); boxes(g, u.slice(4 - i - 1), 60 + 30 * (3 - i), 24 + 44 * i, { s: 30, o, lit: [0] }); math(g, T(u[3 - i]), 30, 36 + 44 * i, { size: 16, o, c: 'yellow' }); }); rowC(g, 0.4, 'w \\cdot (\\text{empty}) = w', at(3), 'green', 18); return; }
      const o = at(1); math(g, 'a \\cdot', 40, 48, { size: 18, c: 'yellow', o }); boxes(g, 'ba', 70, 36, { o }); link(g, [150, 48], [210, 48], { c: 'soft', o }); boxes(g, 'aba', 226, 36, { o: during(o, 0.3, 0.8), lit: [0] }); math(g, 'a \\cdot', 40, 108, { size: 18, c: 'yellow', o }); boxes(g, 'Ab', 70, 96, { o }); link(g, [150, 108], [210, 108], { c: 'soft', o }); boxes(g, 'b', 226, 96, { o: during(o, 0.3, 0.8) }); rowC(g, 0, 'a \\cdot (a^{-1} \\cdot x) = x', at(2), 'yellow', 18); rowC(g, 1.1, 'u\\,a\\,a^{-1}\\,v\\text{ acts like }u\\,v', at(2), 'green');
    }, fade: [1, 3, 4],
  },
  7.2: {
    title: 'Free to choose',
    beats: [
      { say: 'Let $G$ be any group, and pick any two elements $g, h$. Send $a \\mapsto g$ and $b \\mapsto h$, and read every word in $G$. Here $G = D_3$, $a \\mapsto r$, $b \\mapsto s$.' },
      { say: 'Deleting a pair changes nothing in $G$ either. So this is a homomorphism $F_2 \\to G$, and it is the only one with these images.' },
      { say: 'So a homomorphism from a free group is a free choice: from $F_n$ to $G$ there are $|G|^n$.' },
      { say: 'This shows that the number of letters belongs to the group. If $F_n \\cong F_m$, then the numbers of maps to $C_2$ agree: $2^n = 2^m$, so $n = m$.' },
      { say: 'And if $g$ and $h$ generate $G$, the map is onto: $G \\cong F_2/N$, where $N$ holds the words that become $e$. So every group is a quotient of a free group.' },
      { say: 'Choose the number of letters and the size of $G$.' },
    ],
    controls: [slider('n', 'letters', 1, 4, 1, 2), slider('m', '$|G|$', 2, 6, 1, 2)],
    draw(g, at, v) {
      const end = at(5) > 0; hud(g); if (end) { const tot = v.m ** v.n; range(v.n, (i) => { math(g, 'abcd'[i], 60 + 86 * i, 30, { size: 18, c: HUES[i] }); range(v.m, (j) => { g.dot([60 + 86 * i, 62 + 24 * j], { c: HUES[i], r: 8, o: 0.7 }); }); if (i < v.n - 1) math(g, '\\times', 103 + 86 * i, 62 + 12 * (v.m - 1), { size: 16 }); }); rowC(g, 0.4, `|G|^n = ${v.m}^{${v.n}} = ${tot}\\text{ homomorphisms}`, 1, 'yellow', 18); return; }
      if (at(2) && !at(4)) { const o = at(2), s = at(3); range(2, (k) => { const n = k + 2; range(2 ** n, (i) => { const x = (k ? 236 : 70) + 24 * (i % 4), y = 60 + 24 * Math.floor(i / 4); g.rect(x, y, 20, 20, { c: HUES[k], fill: 0.3, w: 1.5, o: k ? s : o }); }); math(g, `F_{${n}} \\to C_2`, (k ? 236 : 70) + 46, 34, { size: 16, c: HUES[k], o: k ? s : o }); }); rowC(g, 0, '\\#\\{F_n \\to G\\} = |G|^n', o, 'yellow', 18); rowC(g, 1.1, '2^n = 2^m \\Rightarrow n = m', s, 'green', 17); return; }
      const c = [100, 108], w = at(1) && !at(4) ? 'abAab' : 'aab', t = at(4) || at(1) || at(0), P = twoRings(3, [300, 118], 30, 74); tree(g, c, 5, { dim: 0.3 }); walk(g, c, w, t * w.length); const step = { a: (i) => (i < 3 ? (i + 1) % 3 : 3 + mod(i - 3 - 1, 3)), A: (i) => (i < 3 ? mod(i - 1, 3) : 3 + ((i - 3 + 1) % 3)), b: (i) => (i + 3) % 6 };
      range(3, (i) => { link(g, P[i], P[step.a(i)], { gap: 12, c: 'blue', o: 0.6 }); link(g, P[3 + i], P[step.a(3 + i)], { gap: 14, c: 'blue', o: 0.6 }); g.line([P[i], P[3 + i]], { c: 'pink', w: 2, o: 0.6 }); }); const N = ['e', 'r', 'r^2', 's', 'rs', 'r^2s']; let x = 0; const V = [0]; for (const l of w) { x = step[l](x); V.push(x); } const k = Math.floor(t * w.length + 1e-6); P.forEach((p, i) => node(g, N[i], p, { r: 12, size: 12, c: i === V[Math.min(k, w.length)] ? 'yellow' : 'soft', fill: i === V[Math.min(k, w.length)] ? 0.7 : 0.25 })); g.line([P[V[Math.max(0, k - 1)]], P[V[k]]], { c: 'yellow', w: 3, o: 0.4 });
      rowC(g, 0, 'a \\mapsto r,\\quad b \\mapsto s', at(0), 'ink', 17); rowC(g, 1.1, 'f(uv) = f(u)f(v)', at(4) ? 0 : at(1), 'yellow', 17); rowC(g, 1.1, 'G \\cong F_2/N,\\quad N = \\{w : w = e\\text{ in }G\\}', at(4), 'yellow', 16);
    }, fade: [2, 4],
  },
  7.3: {
    title: 'A subgroup can need more letters',
    beats: [
      { say: 'Let $H$ have index $k$ in $F_2$. Draw the $k$ cosets as points. From every coset each letter leads to one coset: $2k$ arrows. Here $k = 4$.' },
      { say: 'A word lies in $H$ exactly when its walk from the point $H$ comes back to $H$.' },
      { say: 'Choose a tree of $k - 1$ arrows that reaches every point (yellow). Along the tree there is no choice, and no loop.' },
      { say: 'Every other arrow gives one loop: go to it through the tree, use it, and come back. There are $2k - (k - 1) = k + 1$ of these.' },
      { say: 'These loops generate $H$, and in fact freely: every subgroup of a free group is free. (We state this without proof; Topology proves it with these graphs.)' },
      { say: 'So a subgroup of index $k$ in $F_n$ has rank $1 + k(n - 1)$. For $k, n \\ge 2$ that is more than $n$. Choose $k$ and $n$.' },
    ],
    controls: [slider('k', 'index $k$', 1, 8, 1, 5), slider('n', 'letters $n$', 1, 3, 1, 2)],
    draw(g, at, v) {
      const end = at(5) > 0, k = end ? v.k : 4, n = end ? v.n : 2, c = [112, end && n > 2 ? 118 : 108], P = k === 1 ? [c] : ring(k, end && n > 2 ? 62 : 70, c), t = end ? 1 : at(2), used = end ? 1 : at(3); hud(g); range(n, (j) => range(k, (i) => { const q = j === 0 ? (i + 1) % k : j === 1 ? (k === 4 && !end ? [1, 0, 2, 3][i] : (i + 2) % k) : i, tr = j === 0 && i < k - 1, o = end ? 1 : clamp(at(0) * 2 * k - i - j * k), col = tr && t ? 'yellow' : used && !tr ? 'green' : HUES[j ? j + 2 : 0], W = tr && t ? 5 : 2; if (q === i) { const d = lerp(c, P[i], k === 1 ? 1 : 1.32), e = k === 1 ? [c[0] + [0, 40, -40][j], c[1] + [-34, 26, 26][j]] : [P[i][0] + (P[i][0] - c[0]) * (j === 2 ? 0.4 : 0.3), P[i][1] + (P[i][1] - c[1]) * (j === 2 ? 0.4 : 0.3)]; void d; g.circle(e, k === 1 ? 26 : 14, { c: col, w: 2, o }); } else link(g, P[i], P[q], { gap: 13, bend: j ? 14 : -8, c: col, w: W, o }); }));
      P.forEach((p, i) => node(g, i ? String(i + 1) : 'H', p, { r: 12, size: 13, c: i ? 'soft' : 'yellow', fill: 0.5 })); const x = 236, W = { align: 'left', size: 16 }; const N = n * k; if (!end && at(1) && !at(2)) { const s = at(1) * 4, i = Math.min(3, Math.floor(s)); g.dot(lerp(P[i], P[(i + 1) % 4], ease(clamp(s - i))), { c: 'yellow', r: 6, o: 1 - during(at(1), 0.97, 1) }); }
      math(g, `${N}\\text{ arrows}`, x, 50, { ...W, o: end ? 1 : at(0) }); math(g, `-\\,${k - 1}\\text{ in the tree}`, x, 82, { ...W, c: 'yellow', o: t }); math(g, `= ${N - k + 1}\\text{ ${N - k + 1 === 1 ? 'loop' : 'loops'}}`, x, 114, { ...W, c: 'green', o: used }); rowC(g, 0.3, end ? `1 + ${k}(${n} - 1) = ${1 + k * (n - 1)}` : '1 + k(n - 1)', end ? 1 : at(4), 'yellow', 19);
    },
  },
  7.4: {
    title: 'Relations close loops',
    beats: [
      { say: '$\\langle r, s \\mid r^3, s^2, (rs)^2 \\rangle$: two letters and three words that shall equal $e$. What group is this?' },
      { say: 'Formally: take the free group and divide by the smallest normal subgroup $N$ that contains the three words.' },
      { say: 'In the picture each relation is a loop that must close, wherever one starts. $r^3$ closes triangles.' },
      { say: '$s^2$ says that going out along $s$ and once more along $s$ leads back. $(rs)^2$ closes squares.' },
      { say: 'Von Dyck: if elements $g, h$ of a group $H$ satisfy the relations, there is a homomorphism from the presented group with $r \\mapsto g$, $s \\mapsto h$. For then $N$ goes to $e$.' },
      { say: 'Careful: other words may equal $e$ too, such as $srsr$ here. The relations only generate the list.' },
      { say: 'Choose $n$ in $\\langle r, s \\mid r^n, s^2, (rs)^2 \\rangle$ and look at the loops.' },
    ],
    controls: [slider('n', '$n$', 3, 8, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 3, c = [112, 108], P = twoRings(n, c, n > 5 ? 50 : 38, 88), r3 = !end && at(2) && !at(3), sq = end || at(3), o = end ? 1 : at(0); hud(g); if (sq) { const k = end ? 1 : at(3); g.poly([P[0], P[1], P[n + 1], P[n]], { c: 'yellow', fill: 0.35, w: 0, o: k }); } if (r3) { g.poly(P.slice(0, n), { c: 'blue', fill: 0.4, w: 0, o: at(2) }); }
      range(n, (i) => { link(g, P[i], P[(i + 1) % n], { gap: 11, c: 'blue', w: 2.5, o }); link(g, P[n + ((i + 1) % n)], P[n + i], { gap: 11, c: 'blue', w: 2.5, o }); g.line([P[i], P[n + i]], { c: 'pink', w: 2.5, o }); }); P.forEach((p, i) => node(g, n < 7 ? (i % n ? `${up('r', i % n)}${i >= n ? 's' : ''}` : i ? 's' : 'e') : '', p, { r: n < 7 ? 11 : 6, size: 11, c: 'soft', o, fill: 0.4 }));
      const x = 232, W = { align: 'left', size: 16 }; math(g, `r^{${n}} = e`, x, 40, { ...W, c: 'blue', o: end ? 1 : at(2) || at(0) * 0.5 }); math(g, 's^2 = e', x, 68, { ...W, c: 'pink', o: end ? 1 : at(3) || at(0) * 0.5 }); math(g, '(rs)^2 = e', x, 96, { ...W, c: 'yellow', o: end ? 1 : at(3) || at(0) * 0.5 }); if (end) { math(g, `${2 * n}\\text{ points}`, x, 134, W); rowC(g, 0.4, `\\langle r, s \\mid r^{${n}}, s^2, (rs)^2 \\rangle \\cong D_{${n}}`, 1, 'green', 17); return; }
      rowC(g, 0, '\\langle S \\mid R \\rangle = F_S/N', at(1), 'yellow', 18); rowC(g, 1, '\\text{relations hold in }H \\Rightarrow \\langle S \\mid R \\rangle \\to H', at(4), 'green'); rowC(g, 2, 's\\,r\\,s\\,r = r^{-1}(rs)^2\\,r = e', at(5), 'ink');
    },
  },
  7.5: {
    title: 'From above and from below',
    beats: [
      { say: 'How large is $\\langle r, s \\mid r^n, s^2, srs^{-1} = r^{-1} \\rangle$? The relation says $sr = r^{-1}s$: an $s$ can hop over an $r$, which turns into $r^{-1}$.' },
      { say: 'Push every $s$ to the right end. Each word becomes $r^i s^j$.' },
      { say: 'With $r^n = e$ and $s^2 = e$ we need only $0 \\le i < n$ and $0 \\le j < 2$. So there are at most $2n$ elements.' },
      { say: 'At most: perhaps some of them agree? In $D_n$ the turn and the reflection satisfy the relations. So the group maps onto $D_n$, which has $2n$ elements.' },
      { say: 'At most $2n$ and at least $2n$: it is $D_n$. Every such proof has these two halves.' },
      { say: 'The same with $\\langle x, y \\mid x^4, y^2 = x^2, yxy^{-1} = x^{-1} \\rangle$: words $x^m y^l$ with $m < 4$, $l < 2$, at most $8$. And $i, j$ in $Q_8$ satisfy them: it is $Q_8$.' },
      { say: 'Choose a word and see its normal form for $n = 5$.' },
    ],
    controls: [slider('k', 'word', 0, 4, 1, 2, (i) => ['s r', 's r r', 's r r s r', 'r s r r', 's r s r s'][i])],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); const W0 = ['sr', 'srr', 'srrsr', 'rsrr', 'srsrs'], start = end ? W0[v.k] : 'srrsr', frames = [start]; for (let w = start; ;) { let i = -1; for (let j = 0; j < w.length - 1; j++) if (w[j] === 's' && w[j + 1] !== 's') i = j; if (i < 0) break; w = `${w.slice(0, i)}${w[i + 1] === 'r' ? 'R' : 'r'}s${w.slice(i + 2)}`; frames.push(w); }
      if (!end && at(2)) { const n = 5, both = at(3); range(2, (j) => range(n, (i) => { const x = 40 + 40 * i, y = 30 + 44 * j, o = clamp(at(2) * 10 - i - 5 * j); node(g, `${i ? up('r', i) : ''}${j ? 's' : ''}` || 'e', [x, y], { r: 16, size: 13, c: j ? 'pink' : 'blue', o }); })); const Q = twoRings(n, [312, 74], 26, 56); if (both) { Q.forEach((p, i) => g.dot(p, { c: i < n ? 'blue' : 'pink', r: 6, o: both })); link(g, [214, 52], [250, 52], { gap: 2, c: 'green', w: 3, o: both }); math(g, 'D_5', 312, 150, { size: 17, o: both }); } math(g, '\\text{at most }2n', 100, 130, { size: 16, c: 'yellow', o: at(2) }); rowC(g, 0, '2n \\ge |G| \\ge |D_n| = 2n', at(4) || (both ? 0.4 * both : 0), 'green', 18); rowC(g, 1.1, 'x^m y^l,\\ m < 4,\\ l < 2:\\quad Q_8', at(5), 'pink', 17); return; }
      const t = end ? 1 : at(1), show = end ? frames.length : 1 + t * (frames.length - 1) + (at(1) ? 0 : at(0)); frames.slice(0, 7).forEach((w, k) => { const o = clamp(show - k), y = 8 + 29 * k; [...w].forEach((l, i) => { g.rect(60 + 34 * i, y, 30, 24, { c: l === 's' ? 'pink' : 'blue', fill: 0.25, w: 1.5, o }); math(g, l === 'R' ? 'r^{-1}' : l, 75 + 34 * i, y + 12, { size: 13, o }); }); }); const F = frames.at(-1), e = [...F].reduce((s, l) => s + (l === 'r' ? 1 : l === 'R' ? -1 : 0), 0), s = [...F].filter((l) => l === 's').length % 2, i5 = mod(e, 5); if (!end) { rowC(g, 0.4, 's\\,r = r^{-1}s', at(0), 'yellow', 19); return; } math(g, `= r^{${e}}${s ? 's' : ''}${e < 0 ? ` = ${i5 ? up('r', i5) : ''}${s ? 's' : i5 ? '' : 'e'}` : ''}`, 250, 12 + 29 * (Math.min(7, frames.length) - 1), { size: 16, align: 'left', c: 'yellow' }); rowC(g, 0.4, 'r^i s^j,\\quad 0 \\le i < 5,\\ 0 \\le j < 2', 1, 'green');
    }, fade: [2],
  },
};
/** Which letters of a word get deleted on the way to its reduced form. */
function pairs(w) { const s = [], gone = []; [...w].forEach((l, i) => { if (s.length && w[s.at(-1)] === flip(l)) gone.push(s.pop(), i); else s.push(i); }); return gone; }
