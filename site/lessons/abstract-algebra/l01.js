// Chapter 1: groups.
import { HUES, Q8, Q8N, act, along, card, clamp, dih, dihN, during, flipM, gcd, hud, lerp, link, math, mix, mm, mod, node, pt, range, ring, row, rowC, slider, table, turnM, up, whole, word } from './lib.js';
const D3 = dih(3), N3 = dihN(3), D4 = dih(4), N4 = dihN(4), C = [105, 112], tri = ring(3, 78, C), I = [1, 0, 0, 1], M3 = (k) => mm(turnM(120 * (k % 3)), k > 2 ? flipM(90) : I), M4 = (k) => mm(turnM(90 * (k % 4)), k > 3 ? flipM(90) : I);
const named = (N) => (v) => (N[Math.round(v)] ?? '').replace(/\^\{(\d)\}/g, (_, d) => '⁰¹²³⁴⁵⁶⁷'[d]);

export default {
  1: {
    title: 'Moves that can be undone',
    beats: [
      { say: 'Cut a triangle out of card and mark its corners. Which moves put it back in the same outline?' },
      { say: 'A third of a turn does. Call it $r$. The corners have moved, but the outline is filled again.' },
      { say: 'So does turning it over about the upright line. Call that $s$.' },
      { say: 'Now do $s$ and then $r$, written $rs$. One move after another is again a move of this kind.' },
      { say: 'Take $r$ first and then $s$ instead. The corners end up somewhere else: $sr \\ne rs$.' },
      { say: 'There are six moves, counting the one that does nothing, $e$. Every pair makes one of the six again.' },
      { say: 'Each move has another that undoes it: every row of the table contains $e$ once. A set of moves like this is a group.' },
      { say: 'Choose the first and second move. Which pairs come out the same in either order?' },
    ],
    controls: [slider('b', 'first', 0, 5, 1, 1, named(N3)), slider('a', 'second', 0, 5, 1, 3, named(N3))],
    draw(g, at, v) {
      const end = at(7) > 0; let M = turnM(120 * at(1)); if (at(2)) M = flipM(90, at(2)); if (at(3)) M = mm(turnM(120 * during(at(3), 0.35, 1)), flipM(90)); if (at(4)) M = mm(flipM(90, during(at(4), 0.5, 1)), turnM(120 * during(at(4), 0, 0.45))); if (at(5)) M = I;
      const a = Math.round(v.a), b = Math.round(v.b); if (end) { const t = at(7); M = mm(t < 1 ? mix(I, M3(a), 1) : M3(a), M3(b)); }
      hud(g); g.poly(tri, { c: 'soft', fill: 0, w: 1.5, dash: true, o: 0.7 }); if (at(2) && !end) g.line([[105, 16], [105, 176]], { c: 'pink', dash: true, w: 1.5, o: 0.7 * (1 - at(5)) });
      card(g, tri, C, M, { o: at(0), cols: ['yellow', 'green', 'pink'] });
      const all = at(5), e = at(6) * (end ? 0 : 1); table(g, D3, { x: 218, y: 18, s: 23, names: N3, show: (i, j) => clamp(all * 40 - i * 6 - j), paint: (x, i, j) => (end ? (i === a && j === b ? 'yellow' : 'blue') : x === 0 && e ? 'yellow' : x < 3 ? 'blue' : 'green'), fill: (i, j) => (end && i === a && j === b ? 0.8 : D3[i][j] === 0 && e ? 0.35 + 0.5 * e : 0.3), o: all });
      const s = at(5) ? '' : at(4) ? 'sr:\\ r\\text{ first, then }s' : at(3) ? 'rs:\\ s\\text{ first, then }r' : at(2) ? 's:\\ \\text{turned over}' : 'r:\\ \\text{a third of a turn}';
      if (s) math(g, s, 225, 60, { align: 'left', c: 'yellow', o: at(1), size: 16 });
      row(g, 0, '\\text{the corner letters show where each corner went}', at(1) * (1 - at(5)), 'soft', 14);
      if (end) { rowC(g, 0, `(${N3[a]})(${N3[b]}) = ${N3[D3[a][b]]}`, 1); rowC(g, 1, `(${N3[b]})(${N3[a]}) = ${N3[D3[b][a]]}`, 1, D3[a][b] === D3[b][a] ? 'green' : 'red'); } else rowC(g, 0, '\\text{row }a,\\ \\text{column }b\\text{ holds }ab:\\ b\\text{ first}', at(5), 'soft', 14);
    },
  },
  1.1: {
    title: 'Why every row holds everything once',
    beats: [
      { say: 'Here is a group of four elements with most of its table missing. How much is forced?' },
      { say: 'The row and column of $e$ copy the headings. That much is the definition of $e$.' },
      { say: 'Could a row hold the same thing twice, $ab = ac$? Multiply on the left by the inverse of $a$ and $b = c$ falls out.' },
      { say: 'So nothing repeats in a row. Four places and four elements, so each appears exactly once. The same holds for columns.' },
      { say: 'Say $a^2 = b$. The row of $a$ still needs $e$ and $c$, and $c$ is already in the last column. So $ab = c$ and $ac = e$.' },
      { say: 'Every other place is now forced in the same way. One entry settled the whole table.' },
      { say: 'Slide the choice. If $a^2$ is $b$ or $c$, one entry settles everything. If $a^2 = e$, one choice is left: $b^2$ may be $e$ or $a$. Compare the diagonals.' },
    ],
    controls: [slider('k', 'choice', 0, 3, 1, 2, (x) => ['a²=e, b²=e', 'a²=e, b²=a', 'a²=b', 'a²=c'][Math.round(x)])],
    draw(g, at, v) {
      const V4 = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]], Cb = [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]], Cc = [[0, 1, 2, 3], [1, 3, 0, 2], [2, 0, 3, 1], [3, 2, 1, 0]], Ca = [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 1, 0], [3, 2, 0, 1]], end = at(6) > 0, m = end ? [V4, Ca, Cb, Cc][v.k] : Cb, nm = ['e', 'a', 'b', 'c'];
      const show = (i, j) => (!i || !j ? at(1) : i === 1 ? (j === 1 ? at(4) : during(at(4), 0.25 * j, 0.25 + 0.25 * j)) : during(at(5), 0.13 * ((i - 2) * 3 + j - 1), 0.35 + 0.13 * ((i - 2) * 3 + j - 1)));
      hud(g); range(16, (k) => g.rect(120 + 36 * ((k % 4) + 1) - 60 + 1, 18 + 36 * (Math.floor(k / 4) + 1) + 1, 34, 34, { c: 'faint', w: 1, fill: 0.15, o: at(0) }));
      table(g, m, { x: 60, y: 18, s: 36, names: nm, size: 16, show, o: at(0), fill: (i, j) => (end && i === j ? 0.8 : 0.4) });
      const t = at(2) * (1 - at(3)); g.rect(96, 90, 144, 36, { c: 'red', w: 3, fill: 0.1, o: t }); math(g, 'x', 150, 108, { c: 'red', o: t, size: 17 }); math(g, 'x', 186, 108, { c: 'red', o: t, size: 17 });
      const u = at(3) * (1 - at(4)); range(4, (i) => { g.rect(96, 54 + 36 * i, 144 * during(u, 0.1 * i, 0.4 + 0.1 * i), 36, { c: 'green', w: 1.5, fill: 0.08, o: u }); });
      row(g, 0, 'ab = ac \\ \\Rightarrow\\ a^{-1}(ab) = a^{-1}(ac)\\ \\Rightarrow\\ b = c', at(2) * (1 - at(4)), 'red'); row(g, 1, '\\text{no repeats}\\ \\Rightarrow\\ \\text{each element once}', at(3) * (1 - at(4)), 'green');
      math(g, '\\text{the row of }a', 262, 108, { align: 'left', size: 14, c: 'yellow', o: at(4) * (1 - at(5)) });
      if (end) { rowC(g, 0, ['a^2 = b^2 = c^2 = e', 'b^2 = a,\\ b^3 = c,\\ b^4 = e', 'a^2 = b,\\ a^3 = c,\\ a^4 = e', 'a^2 = c,\\ a^3 = b,\\ a^4 = e'][v.k]); rowC(g, 1, `\\text{elements with }x^2 = e:\\ ${v.k ? 2 : 4}`, 1, 'soft', 15); } else row(g, 0, 'a^2 = b\\ \\Rightarrow\\ ab = c,\\ ac = e', at(4));
    },
  },
  1.2: {
    title: 'How long until the walk comes home',
    beats: [
      { say: 'Twelve places round a circle. An element $g$ of order $12$ moves one place on, and after twelve steps you are home.' },
      { say: 'Its power $g^8$ takes strides of $8$. Walk it: three strides and you are back.', move: 4 },
      { say: 'The strides only ever touch every fourth place. Four is the greatest common divisor of $8$ and $12$.' },
      { say: 'Those touched places number $12 \\div 4 = 3$. So $g^8$ has order $3$.' },
      { say: 'In general the walk $g^k$ closes after $m$ strides when $n$ divides $km$. The least such $m$ is $n / \\gcd(n, k)$.' },
      { say: 'Stride $5$ shares nothing with $12$, so it visits everything: $g^5$ generates the same group as $g$.', move: 4 },
      { say: 'Choose the circle and the stride. Which strides visit every place?' },
    ],
    controls: [slider('n', '$n$', 5, 18, 1, 12), slider('k', '$k$', 1, 17, 1, 9)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 12, k = end ? v.k : at(5) ? 5 : at(1) ? 8 : 1, c = [120, 112], P = ring(n, 84, c).map((_, i) => pt(c, 84, 90 - (360 * i) / n)), d = gcd(n, k), m = n / d, w = range(m + 1, (i) => P[mod(i * k, n)]), go = end ? 1 : at(5) || at(1) || at(0), hit = (i) => i % d === 0;
      hud(g); g.circle(c, 84, { c: 'faint', w: 2 }); g.line(w, { c: at(1) ? 'yellow' : 'blue', w: 2.5, upto: go, o: 0.9 });
      P.forEach((p, i) => { const on = at(1) ? hit(i) : 0; g.dot(p, { c: on ? 'yellow' : 'soft', r: on ? 4 + 2 * Math.max(at(2), 0.3) : 3.5 }); g.text(String(i), pt(c, 99, 90 - (360 * i) / n), { size: 12, c: on ? 'yellow' : 'soft' }); });
      const q = along(w, go); if (go < 1) g.dot(q, { c: 'red', r: 6 });
      const x = 238; math(g, `n = ${n},\\ k = ${k}`, x, 40, { align: 'left', o: at(1) || 1 }); math(g, `\\gcd(${n}, ${k}) = ${d}`, x, 72, { align: 'left', c: 'green', o: at(2) }); math(g, `${n} \\div ${d} = ${m}`, x, 104, { align: 'left', c: 'yellow', o: at(3) }); math(g, `\\langle g^{${k}} \\rangle ${m === n ? '=' : '\\ne'} \\langle g \\rangle`, x, 136, { align: 'left', o: at(5) });
      rowC(g, 1, '\\operatorname{ord}(g^k) = \\dfrac{n}{\\gcd(n, k)}', at(4), 'yellow', 18);
    },
  },
  1.3: {
    title: 'Two short orders with an endless product',
    beats: [
      { say: 'Two mirrors cross at an angle. Reflecting twice in the same mirror undoes itself, so each reflection has order $2$.' },
      { say: 'Reflect a flag in the first mirror, then in the second. What is the combined move?' },
      { say: 'The flag has turned. It moved by twice the angle between the mirrors, whichever flag you start with.' },
      { say: 'So the product is a turn, and its order depends on the angle. Mirrors at $45^\\circ$ give a quarter turn: order $4$, not $2$.', move: 4 },
      { say: 'With an angle that is no fraction of a full turn, the flag never comes home. Two elements of order $2$, and a product of infinite order.', move: 5 },
      { say: 'The rule “order of $ab$ is the least common multiple” needs $ab = ba$. Then $(ab)^m = a^mb^m$; here it fails.' },
      { say: 'Turn the second mirror. Which angles bring the flag home, and after how many rounds?' },
    ],
    controls: [slider('t', 'angle', 10, 90, 5, 30, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6) > 0, c = [130, 112], th = end ? v.t : at(4) ? mix(45, 41.3, during(at(4), 0, 0.2)) : at(3) ? mix(30, 45, during(at(3), 0, 0.3)) : 30, F = [pt(c, 34, 12), pt(c, 84, 12), pt(c, 78, 26), pt(c, 68, 14)];
      hud(g); const mir = (d, col, o) => g.line([pt(c, 104, d), pt(c, 104, d + 180)], { c: col, w: 2.5, o }); mir(0, 'blue', at(0)); mir(th, 'pink', during(at(0), 0.3, 1));
      const flag = (M, col, o, f = 0.35) => g.poly(F.map((p) => act(M, p, c)), { c: col, o, fill: f, w: 2 }), n = end || at(3) ? Math.round(360 / gcd(360, 2 * Math.round(th))) : 1;
      flag(I, 'yellow', 1);
      if (!at(3)) { const a = during(at(1), 0, 0.5), b = during(at(1), 0.5, 1); if (at(1)) { flag(flipM(0, a), 'soft', 0.6, 0.1); if (b) flag(mm(flipM(th, b), flipM(0)), 'green', 1); } if (at(2)) { g.circle(c, 56, { from: -12, to: -12 - 2 * th * at(2), c: 'green', w: 3 }); math(g, `2 \\times ${th}^\\circ`, 262, 60, { align: 'left', c: 'green', o: at(2) }); } }
      else { const m = at(4) && !end ? 14 : n, go = end ? 1 : at(4) ? at(4) : at(3); range(Math.min(m, 36), (i) => { const a = clamp(go * m - i); if (i) flag(turnM(2 * th * i), 'green', a * 0.75, 0.12); }); math(g, `\\text{turn by }${end ? 2 * th : at(4) ? '2\\theta' : 90}${end || !at(4) ? '^\\circ' : ''}`, 262, 60, { align: 'left', c: 'green' }); math(g, at(4) && !end ? '\\text{never home}' : `\\text{order }${n}`, 262, 88, { align: 'left', c: 'yellow', o: during(go, 0.6, 1) }); }
      row(g, 0, 'a^2 = e,\\quad b^2 = e', at(0)); row(g, 1, '(ba)^m = \\text{turn by }2m\\theta', at(2), 'green'); row(g, 2, 'ab = ba\\ \\Rightarrow\\ (ab)^m = a^m b^m', at(5), 'yellow');
    },
  },
  1.4: {
    title: 'A word in r and s, walked and shortened', own: true,
    beats: [
      { say: 'The eight symmetries of a square, drawn as dots. A blue arrow multiplies on the right by $r$, a pink line by $s$.' },
      { say: 'A word is now a route. Start at $e$ and read $r\\,s\\,r\\,r\\,s$ from left to right.', move: 5 },
      { say: 'The two rings run in opposite directions. That is the whole content of the rule $sr = r^{-1}s$.' },
      { say: 'So an $s$ can be moved to the right past any $r$, turning it into $r^{-1}$. Here $r\\,s\\,r^2\\,s = r \\cdot r^{-2} \\cdot s\\,s$.' },
      { say: 'Two $s$ cancel, and what is left is $r^{-1} = r^3$. The route ends there too.' },
      { say: 'Every word ends as $r^i s^j$ with $i$ from $0$ to $3$ and $j$ either $0$ or $1$. Eight names, eight dots, so nothing more is forced.' },
      { say: 'Build $r^a\\,s\\,r^b$ with the sliders. When does the route end on the outer ring?' },
    ],
    controls: [slider('a', '$a$', 0, 3, 1, 1), slider('b', '$b$', 0, 7, 1, 3), slider('c', 'then $s$', 0, 1, 1, 0)],
    draw(g, at, v) {
      const end = at(6) > 0, c = [120, 112], out = range(4, (i) => pt(c, 86, 135 - 90 * i)), inn = range(4, (i) => pt(c, 42, 135 - 90 * i)), P = [...out, ...inn], w = end ? [...'r'.repeat(v.a), 's', ...'r'.repeat(v.b), ...(v.c ? ['s'] : [])] : [...'rsrrs'], path = [0]; for (const x of w) path.push(D4[path.at(-1)][x === 'r' ? 1 : 4]);
      const go = end ? at(6) : at(1), seen = go * w.length, tw = at(2) * (end ? 0 : 1);
      range(4, (i) => { link(g, P[i], P[(i + 1) % 4], { c: 'blue', w: 2 + tw, upto: during(at(0), 0, 0.6), o: 0.8 }); link(g, P[4 + i], P[4 + ((i + 3) % 4)], { c: 'blue', w: 2 + tw, upto: during(at(0), 0.2, 0.8), o: 0.8 }); link(g, P[i], P[i + 4], { c: 'pink', head: false, o: during(at(0), 0.5, 1) }); });
      w.forEach((_, i) => { const t = clamp(seen - i); if (t > 0) link(g, P[path[i]], P[path[i + 1]], { c: 'yellow', w: 4, gap: 13, upto: t }); });
      P.forEach((p, i) => node(g, N4[i], p, { c: i === path[Math.floor(seen + 1e-6)] && go ? 'yellow' : i < 4 ? 'blue' : 'pink', r: 12.5, size: 12 }));
      const x = 240; math(g, 'r^4 = s^2 = e', x, 28, { align: 'left', size: 14 }); math(g, 'sr = r^{-1}s', x, 54, { align: 'left', size: 14, c: 'green', o: at(2) });
      if (!end) { row(g, 0, 'r\\,s\\,r\\,r\\,s', at(1), 'yellow', 17); row(g, 1, '= r\\,r^{-2}\\,s\\,s', at(3), 'green', 17); row(g, 2, '= r^{-1} = r^3', at(4), 'yellow', 17); math(g, 'r^i s^j', x, 100, { align: 'left', size: 20, c: 'yellow', o: at(5) }); math(g, '4 \\times 2 = 8', x, 130, { align: 'left', size: 15, o: at(5) }); }
      else rowC(g, 0, `r^{${v.a}}\\,s\\,r^{${v.b}}${v.c ? '\\,s' : ''} = r^{${v.a} - ${v.b}}\\,s${v.c ? '\\,s' : ''} = ${N4[path.at(-1)]}`);
    },
  },
  1.5: {
    title: 'Eight elements, two different groups',
    beats: [
      { say: 'The symmetries of a square: eight elements that do not all commute. Here is their table.' },
      { say: 'And here is another table of eight: $\\pm1, \\pm i, \\pm j, \\pm k$, with $i^2 = j^2 = k^2 = -1$ and $ij = k$, $ji = -k$.' },
      { say: 'Could they be the same group with new names? Renaming would keep every fact about squares.' },
      { say: 'So look down each diagonal, where the squares are. Mark every $e$. In the first table there are six.' },
      { say: 'In the second there are two: only $1$ and $-1$ square to $1$. One group has five elements of order $2$, the other has one.' },
      { say: 'No renaming can turn five into one. Same size, neither commutes, and still different groups: $D_4$ and $Q_8$.' },
      { say: 'Step through the elements and compare their orders. What does the second group have more of?' },
    ],
    controls: [slider('a', 'element', 0, 7, 1, 1, (x) => String(x + 1))],
    draw(g, at, v) {
      const end = at(6) > 0, d1 = at(3), d2 = at(4), ord = (m, x) => { let k = 1, y = x; while (y) { y = m[y][x]; k++; } return k; }, big = 21;
      const one = (m, N, x, o, d) => table(g, m, { x, y: 14, s: big, names: N, size: 11, o, paint: (z, i, j) => (z === 0 && i === j && d ? 'yellow' : 'blue'), fill: (i, j) => (i === j ? (m[i][j] === 0 ? 0.25 + 0.6 * d : 0.25 + 0.15 * d) : end && i === v.a ? 0.45 : 0.25 - 0.13 * Math.max(d, 0)), show: (i, j) => clamp(o * 30 - i - j) });
      one(D4, N4, 6, at(0), d1); one(Q8, Q8N, 205, at(1), d2);
      math(g, 'D_4', 100, 213, { size: 16, o: at(5) }); math(g, 'Q_8', 299, 213, { size: 16, o: at(5) });
      if (!end) { math(g, '\\text{square to }e:\\ 6', 100, 240, { o: d1, c: 'yellow', size: 15 }); math(g, '\\text{square to }1:\\ 2', 299, 240, { o: d2, c: 'yellow', size: 15 }); rowC(g, 2, '5 \\text{ elements of order }2\\ \\text{ against }\\ 1', at(5), 'ink', 15); math(g, '\\text{same up to renaming?}', 200, 240, { o: at(2) * (1 - during(d1, 0, 0.3)), c: 'soft' }); }
      else { math(g, `\\operatorname{ord}(${N4[v.a]}) = ${ord(D4, v.a)}`, 100, 240, { c: 'yellow' }); math(g, `\\operatorname{ord}(${Q8N[v.a]}) = ${ord(Q8, v.a)}`, 299, 240, { c: 'yellow' }); math(g, `(${N4[v.a]})^2 = ${N4[D4[v.a][v.a]]}`, 100, 270, { size: 14 }); math(g, `(${Q8N[v.a]})^2 = ${Q8N[Q8[v.a][v.a]]}`, 299, 270, { size: 14 }); }
    },
  },
  1.6: {
    title: 'Counting invertible matrices by columns',
    beats: [
      { say: 'A plane with only nine points: pairs of numbers mod $3$. How many $2 \\times 2$ matrices over it can be inverted?' },
      { say: 'Choose the first column. Anything but the zero vector will do, so there are $9 - 1 = 8$ ways.' },
      { say: 'Its multiples form a line through $0$. Mod $3$ that line has just three points.' },
      { say: 'The second column must miss that line, or the columns are dependent. That leaves $9 - 3 = 6$.' },
      { say: 'So $GL_2(\\mathbb F_3)$ has $8 \\times 6 = 48$ elements. The determinant takes $1$ and $2$ equally often, so $24$ have determinant $1$.' },
      { say: 'With $q$ in place of $3$ and more columns, each new column must avoid the span of the earlier ones: $1$, then $q$, then $q^2$ points.' },
      { say: 'Choose the field and the first column. The line always has $q$ points, whichever column spans it.' },
    ],
    controls: [slider('q', '$q$', 0, 2, 1, 1, (x) => ['2', '3', '5'][x]), slider('a', 'column', 1, 24, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, q = end ? [2, 3, 5][v.q] : 3, k = end ? 1 + ((v.a - 1) % (q * q - 1)) : 5, u = [k % q, Math.floor(k / q)], s = 150 / q, O = [55, 178], P = (x, y) => [O[0] + x * s, O[1] - y * s], line = (x, y) => (x * u[1] - y * u[0]) % q === 0;
      hud(g); range(q * q, (i) => { const x = i % q, y = Math.floor(i / q), on = line(x, y), p = P(x, y); g.dot(p, { c: !x && !y ? 'red' : on && at(2) ? 'pink' : at(3) ? 'green' : 'soft', r: 5 + (on ? 3 * at(2) : 3 * at(3)), o: during(at(0), (i / (q * q)) * 0.6, 0.4 + (i / (q * q)) * 0.6) }); });
      g.arrow(P(0, 0), P(...u), { c: 'yellow', w: 4, upto: at(1) }); range(q, (i) => { if (i < 2) return; const p = P((u[0] * i) % q, (u[1] * i) % q); g.dot(p, { ring: true, c: 'pink', r: 13, o: at(2), w: 2 }); });
      const x = 225; math(g, `\\text{first column: }${q * q} - 1 = ${q * q - 1}`, x, 50, { align: 'left', c: 'yellow', o: at(1), size: 14 }); math(g, `\\text{its line: }${q}\\text{ points}`, x, 80, { align: 'left', c: 'pink', o: at(2), size: 14 }); math(g, `\\text{second: }${q * q} - ${q} = ${q * q - q}`, x, 110, { align: 'left', c: 'green', o: at(3), size: 14 });
      rowC(g, 0, `|GL_2(\\mathbb F_{${q}})| = ${q * q - 1} \\times ${q * q - q} = ${(q * q - 1) * (q * q - q)}`, at(4)); rowC(g, 1, '|GL_n(\\mathbb F_q)| = (q^n - 1)(q^n - q)\\cdots(q^n - q^{n-1})', at(5), 'ink', 15);
    },
  },
  1.7: {
    title: 'What a few steps can reach',
    beats: [
      { say: 'On the whole numbers, allow steps of $6$ and of $10$, forwards or backwards. Which places can be reached from $0$?' },
      { say: 'Steps of $6$ alone reach the multiples of $6$. A single generator gives the simplest kind of subgroup.' },
      { say: 'Mix them: two steps of $6$ forward and one of $10$ back lands on $2$.' },
      { say: 'With $2$ in hand, every even number follows. Nothing odd is possible, since $2$ divides both steps.' },
      { say: 'So $6$ and $10$ generate $2\\mathbb Z$. The generator is the greatest common divisor.' },
      { say: 'Every subgroup of $\\mathbb Z$ is like this. If it is more than $\\{0\\}$, take its least positive member $d$. Dividing any other member by $d$ leaves a remainder that is in it and smaller, so it is $0$.' },
      { say: 'Set the two steps. The reachable places are always evenly spaced.' },
    ],
    controls: [slider('a', 'step', 2, 15, 1, 9), slider('b', 'step', 2, 15, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0, a = end ? v.a : 6, b = end ? v.b : 10, d = gcd(a, b), X = (k) => 200 + 13.5 * k, y = 120;
      hud(g); g.line([[8, y], [392, y]], { c: 'soft', w: 1.5 });
      for (let k = -14; k <= 14; k++) { const m = k % a === 0, all = k % d === 0, o3 = Math.max(at(3), at(6)); g.dot([X(k), y], { c: all && o3 ? 'yellow' : m && at(1) ? 'blue' : 'faint', r: all && o3 ? 3 + 3 * o3 : m && at(1) ? 6 : 3 }); if (k % (end && d > 1 ? d : 2) === 0) g.text(whole(k), [X(k), y + 18], { size: 11, c: 'soft' }); }
      const hop = (p, q, c, t, h) => { const n = 24, pts = range(n + 1, (i) => { const u = i / n; return [mix(X(p), X(q), u), y - 4 * h * u * (1 - u)]; }); g.line(pts, { c, w: 3, upto: t }); if (t >= 1) g.arrow(pts[n - 1], pts[n], { c, w: 3 }); };
      const f = 1 - at(3); if (f > 0) { hop(0, 6, 'blue', at(0), 40); hop(0, 10, 'pink', during(at(0), 0.4, 1) * (at(2) ? 0 : 1), 62); hop(6, 12, 'blue', Math.max(during(at(1), 0, 0.5)), 40); if (at(1) && !at(2)) hop(0, -6, 'blue', during(at(1), 0.5, 1), 40); if (at(2)) hop(12, 2, 'pink', at(2), 62); }
      if (end) { hop(0, Math.min(a, 14), 'blue', 1, 40); hop(0, -Math.min(b, 14), 'pink', 1, 40); }
      math(g, '6 + 6 - 10 = 2', 90, 40, { c: 'yellow', o: at(2) * (1 - at(5)), size: 17 }); row(g, 0, `\\langle ${a}, ${b} \\rangle = ${d}\\mathbb Z,\\quad ${d} = \\gcd(${a}, ${b})`, at(4), 'yellow'); row(g, 1, 'm = qd + r,\\ 0 \\le r < d', at(5)); row(g, 2, 'r = m - qd\\ \\text{is in the subgroup, so }r = 0', at(5), 'green');
    },
  },
  1.8: {
    title: 'When two subgroups fit together', fade: [5],
    beats: [
      { say: 'In the symmetries of a triangle, take two mirrors: $H = \\{e, s\\}$ and $K = \\{e, rs\\}$. Each is a subgroup.' },
      { say: 'Put them together. The union is not closed: $s \\cdot rs$ is a turn, which is in neither.' },
      { say: 'That always happens unless one contains the other: take $h$ only in $H$ and $k$ only in $K$. If $hk$ were in $H$, so would be $h^{-1}(hk) = k$.' },
      { say: 'Try all products $hk$ instead. There are four: $e$, $s$, $rs$, $s \\cdot rs$. Still not closed, since undoing $s \\cdot rs$ gives $rs \\cdot s$.' },
      { say: 'The trouble is the order: $HK$ and $KH$ are different sets. The inverse of $hk$ is $k^{-1}h^{-1}$, which lies in $KH$.' },
      { say: 'Replace $K$ by the turns $\\{e, r, r^2\\}$. Now $HK = KH$ is everything. $HK$ is a subgroup exactly when $HK = KH$.' },
      { say: 'Choose $H$ and $K$. The sets agree just when the products close up.' },
    ],
    controls: [slider('h', '$H$', 0, 3, 1, 1, (x) => ['turns', 's', 'rs', 'r²s'][x]), slider('k', '$K$', 0, 3, 1, 3, (x) => ['turns', 's', 'rs', 'r²s'][x])],
    draw(g, at, v) {
      const L = [[0, 1, 2], [0, 3], [0, 4], [0, 5]], end = at(6) > 0, H = end ? L[v.h] : L[1], K = end ? L[v.k] : at(5) ? L[0] : L[2], hk = H.flatMap((a) => K.map((b) => D3[a][b])), kh = K.flatMap((a) => H.map((b) => D3[a][b])), same = new Set(hk).size === new Set([...hk, ...kh]).size;
      const six = (x, y, S, title, o, c) => { math(g, title, x + 60, y - 28, { o, size: 15, c }); range(6, (i) => { const p = [x + 20 + 40 * (i % 3), y + 38 * Math.floor(i / 3)], on = S.includes(i); node(g, N3[i], p, { c: on ? c : 'faint', o: o * (on ? 1 : 0.8), fill: on ? 0.4 : 0.1, r: 15, tc: on ? 'ink' : 'soft' }); }); };
      const two = at(3); six(20, 50, H, 'H', at(0) * (1 - two), 'blue'); six(150, 50, K, 'K', at(0) * (1 - two), 'pink'); six(270, 50, [...H, ...K], 'H \\cup K', at(1) * (1 - two), 'yellow');
      const bad = at(1) * (1 - two); g.dot([370, 50], { ring: true, c: 'red', r: 20, w: 3, o: bad * during(at(1), 0.5, 1) }); math(g, 's \\cdot rs = r^2', 330, 124, { c: 'red', o: bad, size: 14 });
      row(g, 0, 'hk \\in H\\ \\Rightarrow\\ k = h^{-1}(hk) \\in H', at(2) * (1 - two), 'green'); row(g, 1, 'hk \\in K\\ \\Rightarrow\\ h = (hk)k^{-1} \\in K', at(2) * (1 - two), 'green');
      six(45, 60, hk, 'HK', two, 'yellow'); six(235, 60, kh, 'KH', end ? 1 : at(4), 'green'); if (two) { math(g, `H = \\{${H.map((i) => N3[i]).join(', ')}\\}`, 105, 145, { o: two, size: 14, c: 'blue' }); math(g, `K = \\{${K.map((i) => N3[i]).join(', ')}\\}`, 295, 145, { o: two, size: 14, c: 'pink' }); }
      if (end || at(4)) rowC(g, 0, same ? 'HK = KH:\\ \\text{a subgroup}' : 'HK \\ne KH:\\ \\text{not a subgroup}', at(4), same ? 'green' : 'red'); rowC(g, 1, '(hk)^{-1} = k^{-1}h^{-1} \\in KH', at(4), 'soft', 14);
    },
  },
  1.9: {
    title: 'Who commutes with whom',
    beats: [
      { say: 'The table of the symmetries of a square. A mirror line down the diagonal would show if everything commuted.' },
      { say: 'It doesn’t. Mark each place where $ab = ba$. The marks are symmetric, but there are gaps.' },
      { say: 'Read along the row of $s$. The marked columns are the elements that commute with $s$: its centraliser, $\\{e, r^2, s, r^2s\\}$.' },
      { say: 'It is a subgroup: if $x$ and $y$ both commute with $s$, then $xys = xsy = sxy$.' },
      { say: 'Two rows are marked all the way across, $e$ and $r^2$. They commute with everything. That is the centre.' },
      { say: 'A looser demand: $xH = Hx$ as a set. For $H = \\{e, s\\}$ this gives the normaliser. It always contains $H$ and the centralisers of all of $H$.' },
      { say: 'Move along the rows. The size of each centraliser divides $8$, and the centre lies in all of them.' },
    ],
    controls: [slider('a', 'row', 0, 7, 1, 1, named(N4))],
    draw(g, at, v) {
      const end = at(6) > 0, a = end ? v.a : 4, c = (i, j) => D4[i][j] === D4[j][i], z = at(4) * (end ? 0 : 1), pickRow = end || (at(2) && !at(4)) || at(5), S = range(8).filter((j) => c(a, j));
      table(g, D4, { x: 16, y: 10, s: 22, names: N4, size: 11, show: (i, j) => clamp(at(0) * 24 - i - j), paint: (_, i, j) => (at(1) && c(i, j) ? 'green' : 'soft'), fill: (i, j) => (at(1) ? (c(i, j) ? mix(0.2, pickRow && i === a ? 0.85 : z && (i === 0 || i === 2) ? 0.85 : 0.4, Math.max(at(1), 0)) : 0.07) : 0.2) });
      hud(g); if (pickRow) g.rect(38, 32 + 22 * a, 176, 22, { c: 'yellow', fill: 0, w: 2.5, o: end ? 1 : at(5) ? at(5) : at(2) }); if (z) for (const i of [0, 2]) g.rect(38, 32 + 22 * i, 176, 22, { c: 'pink', fill: 0, w: 2.5, o: z * (1 - at(5)) });
      const x = 232, L = { align: 'left', size: 14 }; math(g, `C(${N4[a]}) =`, x, 50, { ...L, c: 'green', o: end ? 1 : at(2) }); math(g, `\\{${S.map((i) => N4[i]).join(', ')}\\}`, x, 76, { ...L, c: 'green', o: (end ? 1 : at(2)) * (S.length > 4 ? 0 : 1) }); if (S.length > 4) math(g, '\\text{everything}', x, 76, { ...L, c: 'green' });
      math(g, 'Z = \\{e, r^2\\}', x, 116, { ...L, c: 'pink', o: at(4) }); math(g, 'N(\\{e, s\\}) =', x, 150, { ...L, c: 'yellow', o: at(5) * (end ? 0 : 1) }); math(g, '\\{e, r^2, s, r^2s\\}', x, 176, { ...L, c: 'yellow', o: at(5) * (end ? 0 : 1) }); math(g, `|C(${N4[a]})| = ${S.length}`, x, 160, { ...L, o: end ? 1 : 0 });
      row(g, 0, 'xys = xsy = sxy', at(3) * (1 - at(4)), 'green', 16);
    },
  },
  '1.10': {
    title: 'Sorting twelve fractions',
    beats: [
      { say: 'A cyclic group of order $12$: the turns through $\\frac k{12}$ of a circle. How many subgroups does it have?' },
      { say: 'Write each fraction in lowest terms. The bottom number is the order of that turn.' },
      { say: 'Sort them by that number. Those with bottom $12$ generate everything. There are four: $\\varphi(12) = 4$.' },
      { say: 'Every divisor $d$ of $12$ gets a row, and row $d$ holds all the elements of order $d$: $\\varphi(d)$ of them.' },
      { say: 'All twelve fractions are somewhere, so $1 + 1 + 2 + 2 + 2 + 4 = 12$. In general $\\sum_{d \\mid n}\\varphi(d) = n$.' },
      { say: 'The elements of order $d$ all lie in one subgroup of size $d$: the turns by multiples of $\\frac1d$. So there is one subgroup for each divisor, and it is cyclic.' },
      { say: 'Turn this round. If a group never has more than $d$ solutions of $x^d = e$, each row holds $0$ or $\\varphi(d)$ elements. To reach $n$ in total no row can be empty, so row $n$ has a generator.' },
      { say: 'Choose $n$ and see its rows. Which $n$ have only two?' },
    ],
    controls: [slider('n', '$n$', 2, 16, 1, 10)],
    draw(g, at, v) {
      const end = at(7) > 0, n = end ? v.n : 12, ds = range(n, (i) => i + 1).filter((d) => n % d === 0), t = end ? 1 : at(2), low = (k) => end || at(1) * 13 > k + 0.5, cnt = {};
      hud(g); const H = Math.min(30, 180 / ds.length); ds.forEach((d, i) => { math(g, `${d}`, 34, 24 + H * i, { c: 'yellow', o: t, size: 14 }); });
      range(n, (k) => { const d = n / gcd(k, n), i = ds.indexOf(d), c = (cnt[d] = (cnt[d] ?? -1) + 1), from = [40 + 58 * (k % 6), 40 + 50 * Math.floor(k / 6)], f = range(d, (k) => k + 1).filter((k) => gcd(k, d) === 1).length, to = [70 + Math.min(30, 218 / f) * c, 24 + H * i], p = lerp(from, to, t), s = low(k) ? (k ? `\\tfrac{${k / gcd(k, n)}}{${d}}` : '0') : `\\tfrac{${k}}{12}`; math(g, s, p[0], p[1], { size: mix(20, 16, t), c: HUES[i % 5], o: at(0) }); });
      ds.forEach((d, i) => { math(g, `\\varphi(${d}) = ${range(d, (k) => k + 1).filter((k) => gcd(k, d) === 1).length}`, 340, 24 + H * i, { size: 14, o: end ? 1 : at(3), c: 'soft' }); });
      rowC(g, 0, `\\sum_{d \\mid ${n}} \\varphi(d) = ${n}`, at(4), 'yellow', 15); rowC(g, 1, `\\text{subgroups: }${ds.length}\\text{, one for each divisor}`, at(5), 'ink', 14); rowC(g, 2, '\\text{at most }d\\text{ solutions of }x^d = e\\ \\Rightarrow\\ \\text{cyclic}', end ? 0 : at(6), 'green', 14);
    },
  },
  1.11: {
    title: 'Maps that respect the product',
    beats: [
      { say: 'Wrap a circle of $12$ places onto one of $4$: send $x$ to $x \\bmod 4$. Adding first or wrapping first gives the same answer.' },
      { say: 'Three places land on $0$: the kernel, $\\{0, 4, 8\\}$. It is a subgroup, because $0 + 0 = 0$.' },
      { say: 'Three land on $1$ as well: the kernel moved along by $1$. Every fibre is a copy of the kernel, so all have the same size.' },
      { say: 'So the map is one-to-one exactly when the kernel is just the identity. One fibre tells you about all of them.' },
      { say: 'Can we send $1$ in the $4$-circle to $1$ in the $12$-circle? Four steps must come to $0$, but $4 \\ne 0$ mod $12$. The relation breaks.' },
      { say: 'Only targets $t$ with $4t = 0$ mod $12$ will do: $0, 3, 6, 9$. A map from a cyclic group is a choice of target whose order divides.' },
      { say: 'Choose the two circles. The number of maps from $C_m$ to $C_n$ is always $\\gcd(m, n)$.' },
    ],
    controls: [slider('m', '$m$', 2, 12, 1, 6), slider('n', '$n$', 2, 12, 1, 9)],
    draw(g, at, v) {
      const end = at(6) > 0, back = at(4) > 0, m = end ? v.m : back ? 4 : 12, n = end ? v.n : back ? 12 : 4, a = [98, 108], b = [back ? 300 : 326, 108], R = (k) => (k > 6 ? 78 : 52), P = range(m, (i) => pt(a, R(m), 90 - (360 * i) / m)), Q = range(n, (i) => pt(b, R(n), 90 - (360 * i) / n)), ok = (t) => (m * t) % n === 0;
      hud(g); g.circle(a, R(m), { c: 'faint', w: 1.5 }); g.circle(b, R(n), { c: 'faint', w: 1.5 });
      if (!back) { P.forEach((p, i) => { const f = i % 4, o = f === 0 ? Math.max(at(0) * (1 - at(1)) * 0.5, at(1)) : f === 1 ? Math.max(at(0) * (1 - at(1)) * 0.5, at(2)) : Math.max(at(0) * (1 - at(1)) * 0.5, at(3) * 0.6); link(g, p, Q[f], { c: HUES[f], o, upto: during(at(0), i / 24, 0.5 + i / 24), gap: 12, w: 1.8 }); }); }
      const show = end ? 1 : at(5);
      P.forEach((p, i) => node(g, String(i), p, { r: 11, size: 12, c: back ? 'blue' : HUES[i % 4] })); Q.forEach((p, i) => node(g, String(i), p, { r: 11, size: 12, c: back ? (ok(i) && show ? 'yellow' : 'soft') : HUES[i], fill: back && ok(i) ? 0.2 + 0.4 * show : 0.25 }));
      if (back && !end) { const t = at(4); range(4, (i) => link(g, Q[i], Q[i + 1], { c: 'red', w: 3, gap: 12, upto: clamp(t * 4 - i), o: 1 - at(5) })); }
      row(g, 0, '\\ker = \\{0, 4, 8\\}', at(1) * (1 - at(4))); row(g, 1, 'f(x) = f(y)\\ \\Leftrightarrow\\ x - y \\in \\ker', at(2) * (1 - at(4)), 'yellow'); row(g, 2, '\\ker = \\{0\\}\\ \\Leftrightarrow\\ \\text{one-to-one}', at(3) * (1 - at(4)), 'green');
      row(g, 0, '4 \\cdot 1 = 4 \\ne 0\\ \\bmod 12', at(4) * (1 - at(5)), 'red'); if (at(5)) rowC(g, 0, `${m}t \\equiv 0 \\bmod ${n}:\\quad ${range(n).filter(ok).length}\\text{ targets}`, at(5)); if (end) rowC(g, 1, `\\gcd(${m}, ${n}) = ${gcd(m, n)}`, 1, 'green');
    },
  },
  1.12: {
    title: 'The symmetries of a group itself',
    beats: [
      { say: 'Five places on a circle, a cyclic group. Multiply every place by $2$. The places shuffle, but sums still match.' },
      { say: 'That is an isomorphism from the group to itself, an automorphism. It is settled by where $1$ goes.' },
      { say: '$1$ must go to a generator: any of $1, 2, 3, 4$. Doing “times $2$” and then “times $3$” is “times $6$”, which is “times $1$”.' },
      { say: 'So the automorphisms multiply like the units mod $n$: $\\operatorname{Aut}(C_n) \\cong (\\mathbb Z/n)^\\times$.' },
      { say: 'In a group that does not commute there is another source: $x \\mapsto gxg^{-1}$. It respects products, since the inner $g^{-1}g$ cancels.' },
      { say: 'These are the inner automorphisms. Two elements $g$ give the same one exactly when they differ by something in the centre.' },
      { say: 'Choose $n$ and a multiplier $u$. When $u$ shares a factor with $n$, places collide and the map is no automorphism.' },
    ],
    controls: [slider('n', '$n$', 5, 12, 1, 8), slider('u', '$u$', 1, 11, 1, 3)],
    draw(g, at, v) {
      const end = at(6) > 0, inner = at(4) > 0 && !end, n = end ? v.n : 5, u = end ? v.u % n : 2, c = [115, 108], P = range(n, (i) => pt(c, 78, 90 - (360 * i) / n)), good = gcd(u, n) === 1;
      if (!inner) { hud(g); g.circle(c, 78, { c: 'faint', w: 1.5 }); const t = end ? 1 : at(0); range(n, (i) => { const j = (i * u) % n; if (j !== i) link(g, P[i], P[j], { c: good ? 'yellow' : 'red', upto: t, bend: mod(j - i, n) <= 3 && 2 * mod(j - i, n) < n ? -8 : 14, gap: 13 }); }); P.forEach((p, i) => node(g, String(i), p, { c: end ? (range(n).some((k) => (k * u) % n === i) ? 'blue' : 'faint') : i === 1 && at(1) ? 'yellow' : 'blue', r: 12, fill: i === 1 && at(1) && !end ? 0.7 : 0.25 })); }
      const x = 225, L = { align: 'left', size: 14 }; if (!end && !inner) { math(g, 'x \\mapsto 2x', x, 40, { ...L, c: 'yellow', o: at(0) }); math(g, '2(x + y) = 2x + 2y', x, 68, { ...L, o: at(0) }); math(g, '1 \\mapsto 2', x, 96, { ...L, c: 'yellow', o: at(1) }); math(g, '2 \\cdot 3 = 6 \\equiv 1', x, 124, { ...L, c: 'green', o: at(2) }); }
      if (inner) { const t = at(4); table(g, D3, { x: 20, y: 14, s: 26, names: N3, size: 12, o: 1, paint: (z) => (z < 3 ? 'blue' : 'green'), fill: 0.3, show: (i, j) => clamp(t * 30 - i - j) }); math(g, '\\varphi_g(x) = gxg^{-1}', x, 40, { ...L, c: 'yellow', o: t }); math(g, 'gxg^{-1}\\,gyg^{-1}', x, 74, { ...L, o: during(t, 0.4, 1) }); math(g, '= g\\,xy\\,g^{-1}', x, 100, { ...L, c: 'green', o: during(t, 0.6, 1) }); math(g, '\\varphi_g = \\varphi_h', x, 140, { ...L, o: at(5) }); math(g, '\\Leftrightarrow h^{-1}g \\in Z(G)', x, 166, { ...L, o: at(5), c: 'yellow' }); }
      if (!inner) rowC(g, 0, '\\operatorname{Aut}(C_n) \\cong (\\mathbb Z/n)^\\times', end ? 0 : at(3)); if (end) { math(g, `x \\mapsto ${u}x`, x, 50, { ...L, c: 'yellow', size: 17 }); math(g, `\\gcd(${u}, ${n}) = ${gcd(u, n)}`, x, 84, L); math(g, good ? '\\text{an automorphism}' : '\\text{places collide}', x, 118, { ...L, c: good ? 'green' : 'red' }); rowC(g, 0, `|\\operatorname{Aut}(C_{${n}})| = \\varphi(${n}) = ${range(n).filter((k) => gcd(k, n) === 1).length}`); }
    },
  },
};
