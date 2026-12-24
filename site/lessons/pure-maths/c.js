// Lessons of the deeper pass, chapters 10 to 12.
import { PIX, clamp, during, fix, int, link, mix, range, show, steps, tour, turn } from './lib.js';

/** Points of a circle, and the outline of the part of circle a that lies inside or outside circle b. */
const arc = (c, r, from, to, n = 40) => range(0, n).map((i) => { const t = mix(from, to, i / n); return [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]; });
const lens = (A, B, r) => { const h = Math.acos((B[0] - A[0]) / 2 / r); return [...arc(A, r, -h, h), ...arc(B, r, Math.PI - h, Math.PI + h)]; };
const moon = (A, B, r) => { const h = Math.acos((B[0] - A[0]) / 2 / r); return [...arc(A, r, h, 2 * Math.PI - h), ...arc(B, r, Math.PI + h, Math.PI - h)]; };

export default {
  10: {
    title: 'Take away what is outside B', ...PIX,
    beats: [
      { say: 'Two sets $A$ and $B$. The overlap $A \\cap B$ holds the elements that are in both.' },
      { say: 'Now build something else. $A \\setminus B$ is the crescent: the elements of $A$ that are not in $B$.' },
      { say: 'Take the crescent away from $A$. What is left is $A \\setminus (A \\setminus B)$, and it looks like the overlap again.' },
      { say: 'A picture is only a hint. To prove it, take one arbitrary element of the left set. It is in $A$ and it is not in the crescent.' },
      { say: 'Not in the crescent means: not in $A$, or in $B$. The first is impossible, so the element is in $B$. It has reached the overlap.' },
      { say: 'Drag the point. Each of the two descriptions says yes or no, and they always say the same. That is all that equality of sets means.' },
    ],
    drag: [{ at: (v) => [v.x, v.y], set: (v, [x, y]) => { v.x = clamp(x, 20, 380); v.y = clamp(y, 20, 200); } }], state: { x: 205, y: 120 },
    draw(g, at, v) {
      const r = 84, A = [150, 112], B = [246, 112], go = at(2), t5 = at(5), P = t5 > 0 ? [v.x, v.y] : at(4) > 0 ? [200, 112] : mix([-20, 30], [200, 112], at(3));
      g.poly(lens(A, B, r), { c: 'green', w: 0, fill: 0.55, o: Math.max(at(0) * (1 - at(1)), go) }); const slide = mix(0, -60, go), M = moon(A, B, r).map(([x, y]) => [x + slide * (1 - at(3)), y]); g.poly(M, { c: 'red', w: 1.5, fill: 0.4, o: at(1) * (1 - 0.75 * at(3)) });
      g.circle(A, r, { c: 'blue', w: 2.5 }); g.circle(B, r, { c: 'yellow', w: 2.5 }); g.text('A', [150, 14], { c: 'blue', size: 17, bold: true }); g.text('B', [246, 14], { c: 'yellow', size: 17, bold: true });
      g.tex('A \\cap B', [200, 218], { size: 17, c: 'green', o: at(0) * (1 - at(1)) }); g.tex('A \\setminus B', [100, 218], { size: 17, c: 'red', o: show(at, 1, 3) }); g.tex('A \\setminus (A \\setminus B)', [246, 218], { size: 17, c: 'green', o: show(at, 2, 3) });
      const o = at(3); g.dot(P, { c: 'ink', r: 7, o }); const inA = Math.hypot(P[0] - A[0], P[1] - A[1]) < r, inB = Math.hypot(P[0] - B[0], P[1] - B[1]) < r;
      g.tex('x \\in A,\\quad x \\notin A \\setminus B', [200, 222], { size: 16, o: show(at, 3, 5) }); g.tex('x \\notin A \\;\\text{ or }\\; x \\in B', [200, 250], { size: 16, c: 'pink', o: show(at, 4, 5) }); g.tex('x \\in A \\cap B', [200, 278], { size: 16, c: 'green', o: during(at(4), 0.5, 1) * (1 - t5) });
      const L = inA && !(inA && !inB), rr = inA && inB; g.tex('x \\in A \\setminus (A \\setminus B)', [130, 230], { size: 15, o: t5 }); g.text(L ? 'yes' : 'no', [290, 230], { size: 16, bold: true, c: L ? 'green' : 'red', o: t5 }); g.tex('x \\in A \\cap B', [130, 262], { size: 15, o: t5 }); g.text(rr ? 'yes' : 'no', [290, 262], { size: 16, bold: true, c: rr ? 'green' : 'red', o: t5 });
    },
  },
  10.1: {
    title: 'Every way of saying yes or no', ...PIX,
    beats: [
      { say: 'To choose a subset of $\\{1, 2, 3\\}$, start with nothing decided and ask about each element in turn.' },
      { say: 'Is $1$ in? Two roads.' },
      { say: 'Is $2$ in? Each road splits again. Then $3$. The answers do not affect one another.' },
      { say: 'Eight ends, and each is one subset, from $\\emptyset$ to the whole set. Together they are the power set: a set whose elements are sets.' },
      { say: 'So $\\emptyset$ and $\\{1, 2\\}$ are elements of the power set. The number $1$ is not: it never appears as an end of the tree.' },
      { say: 'One more element doubles the number of ends: $2^n$ in all. How many subsets does the empty set have?' },
    ],
    controls: [{ id: 'n', label: 'elements', min: 0, max: 5, step: 1, value: 3 }],
    draw(g, at, v) {
      const last = at(5) > 0, n = last ? steps(at(5), [1, 2, 4, 3], v.n) : 3, wide = n > 3 ? 340 : 376, X = (d, i) => (n > 3 ? 214 : 200) + (i - (2 ** d - 1) / 2) * (wide / 2 ** d), Y = (d) => 34 + d * (n > 3 ? 40 : 62);
      const vis = last ? range(0, n).map(() => 1) : [at(0), at(1), during(at(2), 0, 0.5), during(at(2), 0.5, 1)];
      range(0, n).forEach((d) => range(0, 2 ** d - 1).forEach((i) => { const p = [X(d, i), Y(d)]; if (d) { const q = [X(d - 1, i >> 1), Y(d - 1)]; g.line([q, mix(q, p, vis[d])], { c: i % 2 ? 'soft' : 'blue', w: i % 2 ? 1.5 : 2.5, o: vis[d] > 0.02 ? 1 : 0 }); } g.dot(p, { c: 'ink', r: d === n ? 3 : 4, o: vis[d] }); }));
      const names = (i) => { const s = range(1, n).filter((k) => !((i >> (n - k)) & 1)); return s.length ? `{${s.join(',')}}` : '∅'; }, pick = at(4) * (last ? 0 : 1);
      range(0, n - 1).forEach((d) => g.text(`${d + 1}?`, [14, (Y(d) + Y(d + 1)) / 2], { size: 13, c: 'soft', align: 'left', o: vis[d + 1] })); if (!last) { g.text('in', [mix(X(0, 0), X(1, 0), 0.5) - 12, mix(Y(0), Y(1), 0.5) - 12], { size: 12, c: 'blue', o: at(1) }); g.text('out', [mix(X(0, 0), X(1, 1), 0.5) + 16, mix(Y(0), Y(1), 0.5) - 12], { size: 12, c: 'soft', o: at(1) }); }
      if (n <= 3) range(0, 2 ** n - 1).forEach((i) => { const hot = pick && (i === 7 || i === 1), t = last ? 1 : turn(at(3), i, 8), f = n === 3 && names(i).length > 5 ? 11.5 : 13; g.text(names(i), [X(n, i), Y(n) + 20], { size: f, c: hot ? 'yellow' : 'ink', bold: Boolean(hot), o: t }); if (hot) g.circle([X(n, i), Y(n)], 8, { c: 'yellow', w: 2, o: pick }); });
      if (n === 4) { range(0, 15).forEach((i) => { const s = range(1, 4).filter((k) => !((i >> (4 - k)) & 1)); (s.length ? s : ['∅']).forEach((k, j) => g.text(String(k), [X(4, i), Y(4) + 15 + 13 * j], { size: 12 })); }); g.text('each column is one subset', [214, 262], { size: 12, c: 'soft' }); } if (n === 5) g.text('32 ends, too many to name here', [214, 254], { size: 12, c: 'soft' });
      g.text('1 is not an end', [200, 276], { size: 14, c: 'red', o: pick }); g.text(`2^${n}`.replace('^0', '⁰').replace('^1', '¹').replace('^2', '²').replace('^3', '³').replace('^4', '⁴').replace('^5', '⁵') + ` = ${2 ** n} ${n ? 'subsets' : 'subset'}`, [200, 282], { size: 17, c: 'green', o: last ? 1 : 0 });
    },
  },
  10.2: {
    title: 'The set that no list contains', ...PIX,
    beats: [
      { say: 'Five sets of numbers, one in each row. A lit cell in row $i$, column $j$ means that $j$ belongs to the set $S_i$.' },
      { say: 'Look down the diagonal. Cell $(i, i)$ answers one question: does $i$ belong to its own set?' },
      { say: 'Flip each of those answers, and call the result $D$: all the $i$ that are not in $S_i$.' },
      { say: 'Is $D$ one of the five? It is not $S_1$: they disagree about $1$. It is not $S_2$: they disagree about $2$. And so on down.' },
      { say: 'Russell asked it of all sets at once: the set $R$ of all sets that are not in themselves. If it existed, is $R$ in $R$? Yes gives no, and no gives yes.' },
      { say: 'The way out: a rule may only pick from a set you have already. Then $D$ is a good set, only not one of yours. Change a row and see.' },
    ],
    controls: [{ id: 'i', label: 'row', min: 1, max: 5, step: 1, value: 3 }, { id: 'c', label: 'cells of that row', min: 0, max: 31, step: 1, value: 9, format: (c) => ({ tex: range(1, 5).some((j) => (c >> (5 - j)) & 1) ? `\\{${range(1, 5).filter((j) => (c >> (5 - j)) & 1).join(', ')}\\}` : '\\emptyset' }).tex.replace(/\\\{/g, '{').replace(/\\\}/g, '}').replace('\\emptyset', '∅') }],
    draw(g, at, v) {
      const base = [0b10110, 0b01001, 0b01010, 0b11100, 0b00011], end = at(5), rows = base.map((b, i) => (end > 0 && i === v.i - 1 ? v.c : b)), x0 = 104, y0 = 34, s = 34, sh = at(4) * (1 - at(5)), o1 = 1 - sh, diag = rows.map((b, i) => (b >> (4 - i)) & 1), scan = at(3) > 0 && at(3) < 1 ? Math.min(4, Math.floor(at(3) * 5)) : end > 0 && end < 1 ? Math.min(4, Math.floor(end * 5)) : -1;
      range(0, 4).forEach((j) => g.text(String(j + 1), [x0 + (j + 0.5) * s, y0 - 14], { size: 13, c: 'soft', o: o1 }));
      rows.forEach((b, i) => { const t = turn(at(0), i, 5) * o1; g.tex(`S_${i + 1}`, [x0 - 22, y0 + (i + 0.5) * s], { size: 15, c: end > 0 && i === v.i - 1 ? 'yellow' : 'ink', o: t }); range(0, 4).forEach((j) => { const on = (b >> (4 - j)) & 1, d = i === j; g.rect(x0 + j * s + 2, y0 + i * s + 2, s - 4, s - 4, { c: on ? 'blue' : 'soft', w: 1, fill: on ? 0.6 : 0.05, o: t * (d ? 1 : 1 - 0.55 * at(1)) }); if (d) g.rect(x0 + j * s + 1, y0 + i * s + 1, s - 2, s - 2, { c: i === scan ? 'red' : 'yellow', w: i === scan ? 4 : 2, o: at(1) * o1 }); }); });
      const yD = y0 + 5 * s + 20, u = at(2) * o1; g.tex('D', [x0 - 22, yD + s / 2], { size: 16, c: 'green', o: u }); diag.forEach((q, j) => { const t = turn(at(2), j, 5) * o1; g.rect(x0 + j * s + 2, mix(y0 + j * s, yD, turn(at(2), j, 5)) + 2, s - 4, s - 4, { c: q ? 'soft' : 'green', w: 1.5, fill: q ? 0.05 : 0.6, o: t }); if (j === scan) g.rect(x0 + j * s + 1, yD + 1, s - 2, s - 2, { c: 'red', w: 4 }); });
      const Dset = diag.map((q, j) => (q ? 0 : j + 1)).filter(Boolean); g.text(`D = ${Dset.length ? `{${Dset.join(', ')}}` : '∅'}`, [336, yD + s / 2], { size: 14, c: 'green', o: during(at(2), 0.6, 1) * o1 }); g.text('differs from', [336, 90], { size: 13, c: 'soft', o: at(3) * (1 - at(4)) }); g.text('every row', [336, 110], { size: 13, c: 'soft', o: at(3) * (1 - at(4)) });
      if (sh > 0) { const a = [130, 130], b = [270, 130]; g.rect(80, 104, 100, 52, { c: 'blue', w: 2, fill: 0.9, o: 0.25 * sh }); g.tex('R \\in R', a, { size: 20, o: sh }); g.rect(220, 104, 100, 52, { c: 'pink', w: 2, fill: 0.9, o: 0.25 * sh }); g.tex('R \\notin R', b, { size: 20, o: sh }); g.arrow([150, 100], [252, 100], { c: 'red', w: 3, bend: -0.35, upto: during(at(4), 0.3, 0.6), o: sh }); g.arrow([250, 160], [148, 160], { c: 'red', w: 3, bend: -0.35, upto: during(at(4), 0.6, 1), o: sh }); }
    },
  },
  11: {
    title: 'One element, two roads', ...PIX,
    beats: [
      { say: 'Claim: $A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)$. Take one element $x$ of the left side, any one.' },
      { say: 'It is in $A$ and in $B \\cup C$. The “and” hands us both facts at once.' },
      { say: 'But “in $B \\cup C$” is an “or”: we don’t know which. So the road splits, and both branches have to be walked.' },
      { say: 'Case $x \\in B$: together with $x \\in A$ it lies in $A \\cap B$. Case $x \\in C$: in the same way it lies in $A \\cap C$.' },
      { say: 'Both branches end inside the right side. That proves one inclusion, for every element at once.' },
      { say: 'The way back is a second proof: every step from right to left has to be checked too. Drag $x$ and watch which roads are open.' },
    ],
    drag: [{ at: (v) => [v.x, v.y], set: (v, [x, y]) => { v.x = clamp(x, 14, 176); v.y = clamp(y, 40, 196); } }], state: { x: 92, y: 110 },
    draw(g, at, v) {
      const r = 46, C0 = { A: [92, 92], B: [66, 138], C: [118, 138] }, t = at(5), x = t > 0 ? [v.x, v.y] : mix([92, 20], [70, 112], at(0)), inn = (k) => Math.hypot(x[0] - C0[k][0], x[1] - C0[k][1]) < r, a = inn('A'), b = inn('B'), c = inn('C');
      [['A', 'blue'], ['B', 'yellow'], ['C', 'pink']].forEach(([k, col]) => { g.circle(C0[k], r, { c: col, w: 2.5, fill: 0.1 }); }); g.text('A', [92, 32], { c: 'blue', size: 15, bold: true }); g.text('B', [16, 176], { c: 'yellow', size: 15, bold: true }); g.text('C', [168, 176], { c: 'pink', size: 15, bold: true }); g.dot(x, { c: 'ink', r: 6.5 });
      const N = [['x \\in A \\cap (B \\cup C)', 294, 30, at(0), a && (b || c)], ['x \\in A', 236, 84, at(1), a], ['x \\in B \\cup C', 346, 84, at(1), b || c], ['x \\in B', 246, 142, at(2), b], ['x \\in C', 350, 142, at(2), c], ['x \\in A \\cap B', 246, 200, during(at(3), 0, 0.5), a && b], ['x \\in A \\cap C', 350, 200, during(at(3), 0.5, 1), a && c], ['x \\in (A \\cap B) \\cup (A \\cap C)', 294, 262, at(4), a && (b || c)]];
      [[0, 1], [0, 2], [2, 3], [2, 4], [3, 5], [4, 6], [5, 7], [6, 7]].forEach(([p, q]) => { const o = N[q][3], on = t > 0 ? N[p][4] && N[q][4] : true; g.arrow([mix(N[p][1], N[q][1], 0.12), N[p][2] + 15], [mix(N[p][1], N[q][1], 0.9), N[q][2] - 15], { c: on ? 'green' : 'soft', w: on ? 2.5 : 1, o, upto: o }); });
      N.forEach(([s, px, py, o, on], i) => g.tex(s, [px, py], { size: i === 7 || !i ? 14.5 : 14, c: t > 0 ? (on ? 'green' : 'soft') : 'ink', o })); g.text('or', [298, 118], { size: 12, c: 'red', o: at(2) });
      const sweep = t > 0 && t < 1 ? t : 0; g.circle(x, 12 + 14 * sweep, { c: 'ink', w: 1.5, o: 1 - sweep }); g.text(t > 0 ? (a && (b || c) ? 'in both sides' : 'in neither side') : '', [92, 228], { size: 14, c: a && (b || c) ? 'green' : 'red', o: t });
    },
  },
  12: {
    title: 'One dot in every column', ...PIX,
    beats: [
      { say: 'Five inputs along the bottom, four possible outputs up the side. A dot at $(a, b)$ says: input $a$ gives output $b$.' },
      { say: 'A function has one dot in every column. Read off any input: there is an output, and only one.' },
      { say: 'Take a dot away. Input 4 now has no output, so this is not a function on all five inputs.' },
      { say: 'Put two dots in one column. Input 2 gets two outputs, and “the value at 2” means nothing.' },
      { say: 'Rows are free. A row may have many dots, or none: outputs can be shared, and outputs can be missed.' },
      { say: 'No formula is needed anywhere. Move one dot: which choices for that input keep this a function?' },
    ],
    controls: [{ id: 'i', label: 'input', min: 1, max: 5, step: 1, value: 3 }, { id: 'o', label: 'its output', min: 0, max: 4, step: 1, value: 2, format: (o) => (o ? String(o) : 'none') }],
    draw(g, at, v) {
      const s = 46, x0 = 92, y0 = 224, X = (i) => x0 + (i - 0.5) * s, Y = (j) => y0 - (j - 0.5) * s, f = [1, 3, 2, 3, 1], end = at(5) > 0, miss = show(at, 2, 3), dbl = show(at, 3, 4), out = f.map((y, i) => (end && i === v.i - 1 ? v.o : y));
      range(1, 5).forEach((i) => { g.text(String(i), [X(i), y0 + 16], { size: 14, c: 'blue' }); range(1, 4).forEach((j) => g.rect(X(i) - s / 2, Y(j) - s / 2, s, s, { c: 'grid', w: 1, fill: 0 })); }); range(1, 4).forEach((j) => g.text(String(j), [x0 - 16, Y(j)], { size: 14, c: 'yellow' })); g.text('input', [x0 + 2.5 * s, y0 + 38], { size: 13, c: 'blue' }); g.text('output', [38, Y(2.5)], { size: 13, c: 'yellow' });
      const bad = (i) => (end ? !out[i - 1] : (i === 4 && miss > 0.5) || (i === 2 && dbl > 0.5)); range(1, 5).forEach((i) => { const o = at(1) * (1 - at(4) * (1 - at(5))); g.rect(X(i) - s / 2 + 2, Y(4) - s / 2 + 2, s - 4, 4 * s - 4, { c: bad(i) ? 'red' : 'green', w: 2, fill: bad(i) ? 0.2 : 0.07, o: turn(o, i - 1, 5) }); });
      out.forEach((y, i) => { if (!y) return; const o = turn(at(0), i, 5) * (i === 3 ? 1 - miss : 1); g.dot([X(i + 1), Y(y)], { c: 'ink', r: 8, o }); }); g.dot([X(2), Y(1)], { c: 'red', r: 8, o: dbl });
      range(1, 4).forEach((j) => { const k = out.filter((y) => y === j).length, o = turn(at(4), j - 1, 4); g.text(k ? `${k} ${k > 1 ? 'inputs' : 'input'}` : 'missed', [x0 + 5 * s + 12, Y(j)], { size: 13, align: 'left', c: k ? 'ink' : 'soft', o }); });
      const ok = !range(1, 5).some(bad); g.text(ok ? 'a function' : 'not a function', [x0 + 2.5 * s, 18], { size: 16, bold: true, c: ok ? 'green' : 'red', o: at(1) }); void clamp;
    },
  },
  12.1: {
    title: 'One formula, three functions', view: [-3.4, 5.4, -1.9, 4.9],
    beats: [
      { say: 'The rule is “square it”. A rule alone is not yet a function: from which inputs, and into which set?' },
      { say: 'From all real numbers into all real numbers. Then $2$ and $-2$ collide at $4$, and no input gives $-1$.' },
      { say: 'Shrink the target to the outputs $y \\ge 0$. Now every height is reached, but the collisions remain.' },
      { say: 'Shrink the inputs to $x \\ge 0$ as well. The left half goes, and each height comes from exactly one input.' },
      { say: 'This last one can be run backwards: from a height $y$ across to the curve and down to $\\sqrt{y}$. The other two cannot.' },
      { say: 'Same formula, three different functions. Move the height: how many inputs does each version have for it?' },
    ],
    controls: [{ id: 'y', label: 'height $y$', min: -1.5, max: 4.5, step: 0.25, value: 2.25 }],
    draw(g, at, v) {
      const cut = at(3), low = at(2), y = at(5) > 0 ? tour(at(5), v.y, -1) : 2.25, X = (x) => x, back = at(4), P = (a, b) => range(0, 60).map((i) => { const x = mix(a, b, i / 60); return [X(x), x * x]; });
      g.line([[-3, 0], [3, 0]], { c: 'soft', w: 1.2 }); g.line([[0, -1.7], [0, 4.6]], { c: 'soft', w: 1.2 }); g.line(P(-2.14, 0), { c: 'blue', w: 3, o: 1 - 0.85 * cut }); g.line(P(0, 2.14), { c: 'blue', w: 3 });
      g.line([[mix(-3, 0, cut), 0], [3, 0]], { c: 'green', w: 5, o: at(0) * 0.7 }); g.line([[0, mix(-1.7, 0, low)], [0, 4.6]], { c: 'yellow', w: 5, o: at(1) * 0.7 });
      const c1 = at(1) * (1 - at(4)); g.line([[-2, 4], [2, 4]], { c: 'red', w: 1.6, dash: true, o: c1 * (1 - cut) }); g.dot([2, 4], { c: 'red', r: 6, o: c1 }); g.dot([-2, 4], { c: 'red', r: 6, o: c1 * (1 - cut) }); g.line([[-3, -1], [3, -1]], { c: 'red', w: 1.6, dash: true, o: show(at, 1, 2) }); g.text('never reached', [1.9, -1.35], { size: 12, c: 'red', o: show(at, 1, 2) });
      if (back > 0) { const q = Math.sqrt(Math.max(0, y)); g.line([[-3, y], [3, y]], { c: 'pink', w: 1.6, dash: true, o: back }); if (y >= 0) { g.arrow([0, y], [q, y], { c: 'pink', w: 3, upto: during(back, 0, 0.5) }); g.arrow([q, y], [q, 0], { c: 'pink', w: 3, upto: during(back, 0.5, 1) }); g.dot([q, y], { c: 'pink', r: 6, o: back }); g.dot([-q, y], { c: 'pink', r: 6, ring: true, o: at(5) }); } }
      const k = y > 1e-9 ? 2 : Math.abs(y) < 1e-9 ? 1 : 0, rows = [['all → all', k], ['all → y ≥ 0', y >= 0 ? k : -1], ['x ≥ 0 → y ≥ 0', y >= 0 ? 1 : -1]], word = ['collides, misses', 'collides', 'one input each']; rows.forEach(([s, n], i) => { const o = at(i + 1), yy = 4.2 - 1.15 * i; g.text(s, [3.2, yy], { size: 12.5, align: 'left', o }); g.text(at(5) > 0 ? (n < 0 ? 'not a target' : `${n} input${n === 1 ? '' : 's'}`) : word[i], [3.2, yy - 0.42], { size: 12, align: 'left', c: at(5) > 0 ? (n === 1 ? 'green' : n < 0 ? 'soft' : 'red') : i === 2 ? 'green' : 'red', o }); }); g.text(`y = ${fix(y, 2)}`, [-2.2, y + 0.3], { size: 12, c: 'pink', o: at(5) });
    },
  },
};
void int; void link;
