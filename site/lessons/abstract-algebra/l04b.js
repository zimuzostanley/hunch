// Chapter 4, second part: Cauchy, simple groups, solids and lattices.
import { HUES, clamp, dih, dihN, during, hud, lerp, link, math, mod, node, pt, range, row, rowC, see, slider, turn3, word } from './lib.js';
const D3 = dih(3), N3 = dihN(3), PHI = (1 + Math.sqrt(5)) / 2, unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); }, spin = ([a, b, c]) => [[a, b, c], [b, c, a], [c, a, b]], signs = (v) => { let l = [v]; v.forEach((x, i) => { if (x) l = l.flatMap((w) => [w, w.map((y, j) => (j === i ? -y : y))]); }); return l; }, dedupe = (l) => l.filter((v, i) => !l.slice(0, i).some((w) => Math.hypot(v[0] - w[0], v[1] - w[1], v[2] - w[2]) < 1e-6));
const pts = (...vs) => dedupe(vs.flatMap((v) => spin(v)).flatMap(signs)).map(unit), ICO = pts([0, 1, PHI]), mids = (P, d) => dedupe(P.flatMap((a, i) => P.slice(0, i).filter((b) => Math.abs(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) - d) < 0.01).map((b) => unit([a[0] + b[0], a[1] + b[1], a[2] + b[2]]))));
const TET = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(unit), poles = (kind, n = 5) => ({ C: [[n, [[0, 1, 0]]], [n, [[0, -1, 0]]]], D: [[n, [[0, 1, 0], [0, -1, 0]]], [2, range(n, (i) => [Math.cos((2 * Math.PI * i) / n), 0, Math.sin((2 * Math.PI * i) / n)])], [2, range(n, (i) => [Math.cos((2 * Math.PI * (i + 0.5)) / n), 0, Math.sin((2 * Math.PI * (i + 0.5)) / n)])]], T: [[3, TET], [3, TET.map((v) => v.map((x) => -x))], [2, pts([0, 0, 1])]], O: [[4, pts([0, 0, 1])], [3, pts([1, 1, 1])], [2, pts([0, 1, 1])]], I: [[5, ICO], [3, pts([1, 1, 1], [0, 1 / PHI, PHI])], [2, mids(ICO, 2 / Math.hypot(1, PHI))]] })[kind];
const drawPoles = (g, set, c, R, M, o = 1, show = () => 1) => { hud(g); g.circle(c, R, { c: 'soft', w: 2, o }); g.circle(c, R, { c: 'blue', fill: 0.06, w: 0, o }); set.forEach(([, P], i) => P.forEach((p) => { const q = see(p, c, R, M), back = q[2] < 0; g.dot(q, { c: ['yellow', 'pink', 'green'][i], r: back ? 3.5 : 6, o: o * show(i) * (back ? 0.4 : 1) }); })); };

export default {
  4.7: {
    title: 'Rotating words that multiply to $e$',
    beats: [
      { say: 'Lagrange gives no elements for free. But if a prime $p$ divides $|G|$, there is an element of order $p$. Take $p = 3$ and $G = D_3$.' },
      { say: 'Look at all triples $(a, b, c)$ with $abc = e$. Choose $a$ and $b$ freely; then $c$ is forced. So there are $|G|^{p-1} = 36$ of them.' },
      { say: 'If $abc = e$, then $bca = a^{-1}(abc)a = e$ too. So we may rotate a triple: a cyclic group of order $p$ acts on this set.' },
      { say: 'Orbits have $3$ triples or $1$. So the number of fixed triples is a multiple of $p$, because $36$ is.' },
      { say: 'A fixed triple is $(a, a, a)$ with $a^3 = e$. One of them is $(e, e, e)$. So there must be at least two more.' },
      { say: 'Each of those has $a \\ne e$ and $a^p = e$, so order $p$. This is Cauchy\'s theorem, in McKay\'s proof.' },
      { say: 'Choose $a$ and $b$ and rotate the triple. The bright cells are the fixed ones.' },
    ],
    controls: [slider('a', '$a$', 0, 5, 1, 1, (i) => ['e', 'r', 'r²', 's', 'rs', 'r²s'][i]), slider('b', '$b$', 0, 5, 1, 3, (i) => ['e', 'r', 'r²', 's', 'rs', 'r²s'][i])],
    draw(g, at, v) {
      const end = at(6) > 0, inv = (x) => D3[x].indexOf(0), c3 = (a, b) => inv(D3[a][b]), s = 25, x0 = 40, y0 = 30, a = end ? v.a : 1, b = end ? v.b : 3, tri = [a, b, c3(a, b)], orbit = [[tri[0], tri[1]], [tri[1], tri[2]], [tri[2], tri[0]]]; hud(g);
      if (at(1) || end) { range(6, (i) => { math(g, N3[i], x0 - 12, y0 + s * (i + 0.5), { size: 12, o: at(1) }); math(g, N3[i], x0 + s * (i + 0.5), y0 - 11, { size: 12, o: at(1) }); range(6, (j) => { const fix = i === j && c3(i, j) === i, on = (at(2) || end) && orbit.some(([p, q]) => p === i && q === j); g.rect(x0 + s * j + 1, y0 + s * i + 1, s - 2, s - 2, { c: fix && (at(3) || end) ? 'yellow' : on ? 'pink' : 'soft', w: on ? 2.5 : 1, fill: fix && (at(3) || end) ? 0.7 : on ? 0.5 : 0.08, o: clamp(at(1) * 11 - i - j) }); math(g, N3[c3(i, j)], x0 + s * (j + 0.5), y0 + s * (i + 0.5), { size: 11, o: clamp(at(1) * 11 - i - j) }); }); }); }
      const c = [300, 92], R = 50, t = at(2) && at(2) < 1 ? at(2) : 0, P = range(3, (i) => pt(c, R, 90 - 120 * (i - t))); if (at(0)) { tri.forEach((x, i) => node(g, N3[x], P[i], { r: 18, c: HUES[i], size: 14, o: at(0) })); range(3, (i) => link(g, P[i], P[(i + 1) % 3], { c: 'soft', bend: 10, gap: 21, o: at(0) })); math(g, 'abc = e', c[0], c[1], { size: 14, o: at(0) }); }
      row(g, 0, '|G|^{p-1} = 6^2 = 36', at(1) * (end ? 0 : 1)); row(g, 1, '36 = 3 + 3 \\cdot 11', at(3) * (end ? 0 : 1), 'yellow'); row(g, 2, 'a^3 = e,\\ a \\ne e:\\quad a = r, r^2', at(4) * (end ? 0 : 1), 'green'); if (at(5) && !end) math(g, 'p \\mid |G| \\Rightarrow \\text{order }p\\text{ occurs}', 392, 253, { align: 'right', c: 'green', size: 14, o: at(5) }); if (end) { rowC(g, 0, `(${tri.map((x) => N3[x]).join(',\\,')}) \\to (${[tri[1], tri[2], tri[0]].map((x) => N3[x]).join(',\\,')})`, 1, 'ink'); rowC(g, 1, a === b && tri[2] === a ? '\\text{fixed by rotating}' : '\\text{an orbit of three}', 1, a === b && tri[2] === a ? 'yellow' : 'pink'); }
    },
  },
  4.8: {
    title: 'The icosahedron\'s group has no parts',
    beats: [
      { say: 'A group is simple when its only normal subgroups are $\\{e\\}$ and the whole group. Is $A_5$, with $60$ elements, simple?' },
      { say: 'Its conjugacy classes have $1$, $12$, $12$, $15$ and $20$ elements. The $24$ five-cycles split into two classes.' },
      { say: 'A normal subgroup contains with each element its whole class. So it is a union of classes, and one of them is $\\{e\\}$.' },
      { say: 'By Lagrange its size must also divide $60$. So: which sums $1 + \\dots$ of the other bars divide $60$?' },
      { say: 'All sixteen sums: $1, 13, 13, 16, 21, 25, 28, 28, 33, 33, 36, 40, 45, 48, 48, 60$. Only $1$ and $60$ divide $60$.' },
      { say: 'So $A_5$ is simple. $A_4$ is not: its classes $1, 3, 4, 4$ allow $1 + 3 = 4$, and the double swaps do form a normal subgroup.' },
      { say: 'Switch classes on and off with the slider and try to hit a divisor of $60$.' },
    ],
    controls: [slider('m', 'selection', 0, 15, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0, B = [1, 12, 12, 15, 20], N = ['e', '5a', '5b', '(2,2)', '3'], a4 = at(5) * (end ? 0 : 1), m = end ? v.m : at(4) ? Math.min(15, Math.floor(at(4) * 15.99)) : at(3) ? 4 : 0, on = (i) => i === 0 || (m >> (i - 1)) & 1, tot = B.reduce((s, b, i) => s + (on(i) ? b : 0), 0); hud(g);
      if (!a4) { B.forEach((b, i) => { const x = 40 + 66 * i, h = 6 * b, lit = (at(2) || end) && on(i); g.rect(x, 160 - h, 46, h, { c: lit ? 'yellow' : HUES[i], fill: lit ? 0.6 : 0.2, o: at(1) || (end ? 1 : 0) }); math(g, String(b), x + 23, 150 - h, { size: 15, o: at(1) }); word(g, ['e', '5-cycle', '5-cycle', '2-2', '3-cycle'][i], x + 23, 176, { size: 12, c: 'soft', o: at(1) }); }); void N; rowC(g, 0, 'N = \\{e\\} \\cup \\text{whole classes}', at(2) * (1 - at(3)) * (end ? 0 : 1), 'yellow', 17); if (!at(1)) math(g, '|A_5| = 60', 200, 90, { size: 22, o: at(0) }); if (at(3) || end) { rowC(g, 0, `${B.filter((_, i) => on(i)).join(' + ')} = ${tot}`, end ? 1 : at(3), 'ink', 17); rowC(g, 1, 60 % tot ? `${tot}\\text{ does not divide }60` : tot === 1 || tot === 60 ? `${tot}\\text{: nothing new}` : 'x', end ? 1 : at(3), 60 % tot ? 'red' : 'green'); } }
      else { [1, 3, 4, 4].forEach((b, i) => { const x = 70 + 70 * i, h = 24 * b; g.rect(x, 160 - h, 46, h, { c: i < 2 ? 'yellow' : HUES[i], fill: i < 2 ? 0.6 : 0.2, o: a4 }); math(g, String(b), x + 23, 150 - h, { o: a4 }); word(g, ['e', '2-2', '3-cycle', '3-cycle'][i], x + 23, 176, { size: 12, c: 'soft', o: a4 }); }); rowC(g, 0, 'A_4:\\quad 1 + 3 = 4\\text{ divides }12', a4, 'yellow', 17); rowC(g, 1, 'V = \\{e, (1\\,2)(3\\,4), (1\\,3)(2\\,4), (1\\,4)(2\\,3)\\} \\trianglelefteq A_4', a4, 'ink', 13); }
    }, fade: [5],
  },
  4.9: {
    title: 'From five points to any number',
    beats: [
      { say: 'Let $N \\ne \\{e\\}$ be a normal subgroup of $A_n$, $n \\ge 5$. We trap it in five points. Take $\\sigma \\ne e$ in $N$, with $\\sigma(a) = b$.' },
      { say: 'Choose $c$ different from $a$, $b$ and $\\sigma(b)$, and let $\\tau = (a\\,b\\,c)$. Then $\\sigma\\tau\\sigma^{-1} = (b\\ \\sigma b\\ \\sigma c)$, another $3$-cycle.' },
      { say: 'Consider $\\rho = \\sigma\\tau\\sigma^{-1}\\tau^{-1}$. It is $\\sigma$ times $\\tau\\sigma^{-1}\\tau^{-1}$, a conjugate of $\\sigma^{-1}$. So $\\rho$ is in $N$.' },
      { say: 'It is also a product of two $3$-cycles, so it moves only the points $a, b, c, \\sigma b, \\sigma c$. At most five. And $\\rho \\ne e$, as $\\sigma b \\ne c$.' },
      { say: 'So $N$ meets the $A_5$ on those five points in more than $e$. That meeting is normal in $A_5$, which is simple: $N$ contains all of $A_5$, and so a $3$-cycle.' },
      { say: 'All $3$-cycles are conjugate in $A_n$ for $n \\ge 5$, and they generate it. So $N = A_n$: every $A_n$ with $n \\ge 5$ is simple.' },
      { say: 'A normal $N$ of $S_n$ meets $A_n$ in all of it, or in $\\{e\\}$. Then $N$ has at most two elements and lies in the centre, so $N = \\{e\\}$. That leaves $\\{e\\}$, $A_n$, $S_n$; and $V$ for $n = 4$.' },
    ],
    controls: [slider('n', '$n$', 3, 8, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g);
      if (end) { const n = v.n, L = n === 4 ? ['S_4', 'A_4', 'V', '\\{e\\}'] : [`S_${n}`, `A_${n}`, '\\{e\\}'], S = n === 4 ? [2, 3, 4] : [2, range(n - 1, (i) => i + 2).reduce((a, b) => a * b, 1) / 2]; L.forEach((s, i) => { const y = 26 + (156 / (L.length - 1)) * i; if (i) { g.line([[200, y - 156 / (L.length - 1) + 19], [200, y - 19]], { c: 'soft', w: 2.5 }); math(g, String(S[i - 1]), 214, y - 78 / (L.length - 1), { align: 'left', c: 'soft', size: 14 }); } node(g, s, [200, y], { r: 19, c: ['blue', 'yellow', 'green', 'soft'][i], size: 14 }); }); rowC(g, 0, n === 4 ? 'V\\text{ makes }n = 4\\text{ special}' : n === 3 ? 'A_3\\text{ is cyclic of order }3' : `A_{${n}}\\text{ is simple}`, 1, n === 4 ? 'green' : 'yellow'); return; }
      const P = { a: [50, 60], b: [125, 60], c: [87, 140], d: [215, 60], e: [260, 140] }, nm = { a: 'a', b: 'b', c: 'c', d: '\\sigma b', e: '\\sigma c' }; const five = at(3); if (five) g.rect(22, 28, 270, 146, { c: 'green', w: 2, fill: 0.06, o: five }); range(4, (i) => g.dot([340 + 26 * (i % 2), 60 + 70 * Math.floor(i / 2)], { c: 'soft', r: 6, o: 0.5 }));
      Object.entries(P).forEach(([k, p]) => { const o = k === 'a' || k === 'b' ? at(0) : at(1); node(g, nm[k], p, { r: 16, size: 13, c: five ? 'green' : 'soft', o }); }); link(g, P.a, P.b, { c: 'soft', bend: 14, gap: 18, o: at(0) * (1 - at(2)) }); math(g, '\\sigma', 87, 36, { c: 'soft', size: 14, o: at(0) * (1 - at(1)) }); const o1 = at(1); [['a', 'b'], ['b', 'c'], ['c', 'a']].forEach(([x, y]) => link(g, P[x], P[y], { c: 'blue', gap: 18, bend: -6, w: 2.5, o: o1 })); [['b', 'd'], ['d', 'e'], ['e', 'b']].forEach(([x, y]) => link(g, P[x], P[y], { c: 'pink', gap: 18, bend: -6, w: 2.5, upto: during(o1, 0.4, 1), o: o1 })); math(g, '\\tau', 87, 86, { c: 'blue', o: o1 }); math(g, '\\sigma\\tau\\sigma^{-1}', 170, 43, { c: 'pink', o: o1, size: 14 });
      row(g, 0, '\\rho = \\sigma \\cdot (\\tau\\sigma^{-1}\\tau^{-1}) \\in N', at(2), 'yellow'); row(g, 1, '\\rho\\text{ moves at most five points},\\ \\rho \\ne e', at(3), 'green'); row(g, 2, 'N \\supseteq A_5 \\ni 3\\text{-cycle}', at(4)); if (at(5)) math(g, 'N = A_n', 384, 278, { align: 'right', c: 'yellow', size: 17, o: at(5) });
    },
  },
  '4.10': {
    title: 'Finite groups of motions of the plane',
    beats: [
      { say: 'A finite group of motions of the plane: turns, reflections, shifts, and their combinations. Take any point and all its images.' },
      { say: 'The average of these images is a point $m$. A motion of the group only reorders the images, and motions respect averages. So $m$ stays fixed.' },
      { say: 'So a finite group has a common fixed point, and contains no shift. Put the origin there: everything is a turn or a reflection.' },
      { say: 'Take the smallest positive turn $\\theta$ in the group. Any other turn is a multiple of $\\theta$: otherwise the remainder would be smaller. So the turns form $C_n$.' },
      { say: 'If there is a reflection $s$, the others are the turns times $s$, because $s\'s$ is a turn. That is $D_n$.' },
      { say: 'So the finite groups in the plane are exactly $C_n$ and $D_n$. Every rosette has one of them.' },
      { say: 'Choose the number of turns and whether the figure has mirrors.' },
    ],
    controls: [slider('n', '$n$', 1, 9, 1, 5), slider('d', 'mirrors', 0, 1, 1, 0, (x) => (x ? 'yes' : 'no'))], fade: [3],
    draw(g, at, v) {
      const end = at(6) > 0, c = [200, 104], n = end ? v.n : at(5) ? 6 : 5, mir = end ? v.d : at(4) > 0, rose = Math.max(at(3), end ? 1 : 0); hud(g);
      if (!rose) { const c0 = [170, 110], P = range(5, (i) => pt(c0, 72, 70 + 72 * i)), Q = P.map((p) => lerp(p, c0, 0)); Q.forEach((p, i) => g.dot(p, { c: 'yellow', r: 7, o: clamp(at(0) * 5 - i) })); if (at(0)) range(5, (i) => link(g, P[i], P[(i + 1) % 5], { gap: 11, bend: 8, o: 0.6 * during(at(0), 0.2 * i, 0.2 * i + 0.2) })); if (at(1)) { P.forEach((p) => g.line([p, c0], { c: 'soft', w: 1.5, dash: true, o: at(1) })); g.dot(c0, { c: 'green', r: 8, o: at(1) }); math(g, 'm', c0[0] + 20, c0[1] + 17, { c: 'green', o: at(1) }); } rowC(g, 0, 'm = \\tfrac{1}{|G|}\\textstyle\\sum_{g} g(x)', at(1), 'green', 17); rowC(g, 1.4, 'h(m) = \\tfrac{1}{|G|}\\textstyle\\sum_{g} hg(x) = m', at(2), 'yellow', 17); return; }
      range(n, (i) => { const a = 90 - (360 * i) / n, tip = pt(c, 78, a), w = 180 / n, L = pt(c, 44, a + Math.min(26, w * 0.7)), Rr = pt(c, 44, a - Math.min(26, w * 0.7)), hook = pt(c, 62, a - Math.min(34, w * 0.9)); g.poly(mir ? [c, L, tip, Rr] : [c, L, tip, hook, pt(c, 50, a - Math.min(10, w * 0.3))], { c: i === 0 ? 'yellow' : 'blue', fill: 0.3, o: end ? 1 : clamp(at(3) * n - i + 0.2) }); }); if (mir) range(n, (i) => g.line([pt(c, 94, 90 + (180 * i) / n), pt(c, 94, -90 + (180 * i) / n)], { c: 'pink', w: 1.5, dash: true, o: end ? 1 : at(4) })); if (!end && at(3) && !at(4)) { g.circle(c, 90, { from: -90, to: -90 + 360 / n, c: 'green', w: 3, o: at(3) }); math(g, '\\theta', pt(c, 103, 90 - 180 / n)[0], pt(c, 103, 90 - 180 / n)[1], { c: 'green', o: at(3) }); }
      rowC(g, 0, end ? `${mir ? 'D' : 'C'}_{${n}},\\quad ${mir ? 2 * n : n}\\text{ motions}` : mir ? '\\text{turns and mirrors: }D_n' : '\\text{turns: }C_n,\\quad \\theta = \\tfrac{360°}{n}', end ? 1 : at(3), 'yellow', 18); rowC(g, 1.2, '\\text{finite} \\Rightarrow C_n\\text{ or }D_n', at(5) * (end ? 0 : 1), 'green');
    },
  },
  4.11: {
    title: 'Counting the poles',
    beats: [
      { say: 'A finite group $G$ of $N$ turns of space. Each turn except $e$ has an axis, which meets the sphere in two poles. Here are the poles of the turns of a cube.' },
      { say: 'The group moves poles to poles. A pole held by $r$ turns has an orbit of $\\frac Nr$ poles. For the cube: $6$ with $r = 4$, $8$ with $r = 3$, $12$ with $r = 2$.' },
      { say: 'Count pairs (turn, pole of it). Each of the $N - 1$ turns has two poles. Each pole in orbit $i$ belongs to $r_i - 1$ turns.' },
      { say: 'So $2(N - 1) = \\sum \\frac{N}{r_i}(r_i - 1)$. Divide by $N$: $2 - \\frac2N = \\sum \\left(1 - \\frac1{r_i}\\right)$.' },
      { say: 'The left side is less than $2$ and each term is at least $\\frac12$. So there are two or three orbits. Two give $r_1 = r_2 = N$: a cyclic group.' },
      { say: 'Three need $\\frac1{r_1} + \\frac1{r_2} + \\frac1{r_3} > 1$. That leaves $(2, 2, n)$, $(2, 3, 3)$, $(2, 3, 4)$ and $(2, 3, 5)$.' },
      { say: 'Those are $D_n$ and three solids: tetrahedron ($A_4$, shuffling $4$ corners), cube ($S_4$, shuffling $4$ long diagonals), icosahedron ($A_5$, shuffling $5$ cubes inside). That nothing else fits is stated here, not proved.' },
    ],
    controls: [slider('k', 'group', 0, 4, 1, 4, (i) => ['C₅', 'D₅', 'A₄', 'S₄', 'A₅'][i]), slider('t', 'look round', 0, 180, 5, 20, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? 'CDTOI'[v.k] : 'O', set = poles(k), N = end ? [5, 10, 12, 24, 60][v.k] : 24, c = [108, 106], M = turn3([0, 1, 0], end ? v.t : 20 + 40 * at(1)); drawPoles(g, set, c, 88, M, at(0) || 1, (i) => (end || at(1) ? 1 : 1)); const x = 214, W = { align: 'left', size: 15 };
      set.forEach(([r, P], i) => math(g, `${P.length}\\text{ poles},\\ r = ${r}`, x, 40 + 28 * i, { ...W, c: ['yellow', 'pink', 'green'][i], o: end ? 1 : at(1) })); if (end) { math(g, `N = ${N}`, x, 134, { ...W, size: 17 }); rowC(g, 0, `2 - \\tfrac{2}{${N}} = ${set.map(([r]) => `(1 - \\tfrac1{${r}})`).join(' + ')}`, 1, 'yellow', 17); } else { math(g, '2(N-1)\\text{ pairs}', x, 134, { ...W, o: at(2) }); rowC(g, 0, '2 - \\tfrac2N = \\textstyle\\sum_i \\left(1 - \\tfrac1{r_i}\\right)', at(3), 'yellow', 18); rowC(g, 1.3, 'r_1 = r_2 = N\\text{: cyclic}', at(4) * (1 - at(5)), 'ink'); rowC(g, 1.3, '\\tfrac1{r_1} + \\tfrac1{r_2} + \\tfrac1{r_3} = 1 + \\tfrac2N > 1', at(5), 'green', 16); }
    },
  },
  4.12: {
    title: 'Why no wallpaper has fivefold turns',
    beats: [
      { say: 'A lattice: all whole-number combinations of two directions. Which turns about a point can bring the lattice back to itself?' },
      { say: 'Take a shortest arrow $v$ of the lattice and turn it again and again. Every image is an arrow of the lattice too, of the same length.' },
      { say: 'The difference of two neighbouring images is also in the lattice. For seven or more turns it is shorter than $v$. That contradicts the choice of $v$.' },
      { say: 'For five, neighbours are far enough apart. But $v$ plus the image two steps on is shorter than $v$. So five is impossible as well.' },
      { say: 'Another proof: in a basis of the lattice the turn is a matrix of whole numbers, so its trace $2\\cos\\theta$ is whole: $2, 1, 0, -1, -2$. That gives orders $1, 6, 4, 3, 2$.' },
      { say: 'So plane patterns have turns of order $1, 2, 3, 4$ or $6$ only. Combined with mirrors, glides and shifts there are $17$ wallpaper groups. We state that number without proof.' },
      { say: 'Choose the order. The red arrow is a lattice arrow shorter than $v$, when there is one.' },
    ],
    controls: [slider('n', 'order', 2, 10, 1, 5)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : at(3) ? 5 : at(2) ? 8 : 6, c = [130, 106], R = 78; hud(g); if (!at(2) && !end) { const a = [26, 0], b = [13, 22.5]; range(17, (i) => range(9, (j) => { const p = [c[0] + a[0] * (i - 8) + b[0] * (j - 4), c[1] - b[1] * (j - 4)]; if (Math.abs(p[0] - c[0]) < 112 && Math.abs(p[1] - c[1]) < 96) g.dot(p, { c: 'soft', r: 3, o: 0.8 * at(0) }); })); }
      const S = !at(2) && !end ? 26 * 3 : R, P = range(n, (i) => pt(c, S, (360 * i) / n)), turn = end || at(2) ? 1 : at(1); P.forEach((p, i) => { const o = clamp(turn * n - i); if (o) { g.line([c, p], { c: i ? 'blue' : 'yellow', w: 3, o }); g.arrow(lerp(c, p, 0.8), p, { c: i ? 'blue' : 'yellow', w: 3, o }); } }); if (turn) math(g, 'v', c[0] + S + 12, c[1], { c: 'yellow', o: at(1) });
      const bad = n >= 7 ? [P[0], P[1]] : n === 5 ? [P[0], null] : null, u = n === 5 ? [c, [P[0][0] + P[2][0] - c[0], P[0][1] + P[2][1] - c[1]]] : bad, short = n >= 7 ? 2 * Math.sin(Math.PI / n) : n === 5 ? 2 * Math.cos((2 * Math.PI) / 5) : 0; if (u && (end || at(2))) { g.line(u, { c: 'red', w: 4, o: end ? 1 : at(3) || at(2) }); if (n === 5) { g.line([P[0], u[1]], { c: 'soft', w: 1.5, dash: true }); g.line([P[2], u[1]], { c: 'soft', w: 1.5, dash: true }); } }
      const x = 256, W = { align: 'left', size: 15 }; math(g, `${360 % n ? `\\tfrac{360}{${n}}` : 360 / n}°`, x, 40, { ...W, size: 17, o: at(1) }); if (end || at(2)) math(g, bad ? `\\text{red: }${short.toFixed(2)}\\,|v|` : '\\text{allowed}', x, 74, { ...W, c: bad ? 'red' : 'green', o: end ? 1 : at(2) }); if (end) math(g, `2\\cos\\theta ${Math.abs(Math.round(2 * Math.cos((2 * Math.PI) / n)) - 2 * Math.cos((2 * Math.PI) / n)) < 1e-9 ? '=' : '\\approx'} ${String(Math.round(200 * Math.cos((2 * Math.PI) / n)) / 100).replace('-', '-')}`, x, 106, W); rowC(g, 0, '2\\cos\\theta \\in \\{2, 1, 0, -1, -2\\}', at(4), 'yellow', 17); rowC(g, 1, '\\text{orders }1, 6, 4, 3, 2', at(4), 'green'); rowC(g, 2, '17\\text{ wallpaper groups (not proved here)}', at(5) * (end ? 0 : 1), 'ink', 14);
    },
  },
  4.14: {
    title: 'Counting by turning rings of $p$',
    beats: [
      { say: 'How many ways are there to choose $6$ of $17$ points? The number is $12376$. What is it mod $5$? We find out without computing it.' },
      { say: 'Put the points into rings of $5$, with $2$ left over. A group of order $5^3$ turns each ring by itself.' },
      { say: 'Turning moves the chosen sets around. By the congruence only the sets that no turn changes matter mod $5$.' },
      { say: 'Such a set takes whole rings or nothing from them, and any of the points left over. To get $6$: one ring and one point left over.' },
      { say: 'That can be done in $\\binom31 \\cdot \\binom21 = 6$ ways. So $\\binom{17}{6} \\equiv 6 \\equiv 1 \\pmod 5$. Indeed $12376 = 5 \\cdot 2475 + 1$.' },
      { say: 'In general $\\binom{ap + b}{cp + d} \\equiv \\binom ac\\binom bd \\pmod p$ for $b, d < p$. Repeat for $a$ and $c$: multiply over the digits in base $p$. This is Lucas\'s theorem.' },
      { say: 'Choose how many points to take, out of $17$. When more points are left over than there are, no set is fixed, and the number is a multiple of $5$.' },
    ],
    controls: [slider('k', 'chosen', 1, 16, 1, 11)],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? v.k : 6, q = Math.floor(k / 5), d = k % 5, ok = d <= 2, in5 = at(1) || (end ? 1 : 0), t = at(2) && at(2) < 1 ? 72 * at(2) : 0, line = range(17, (i) => [40 + 20 * i, 100]), home = range(17, (i) => (i < 15 ? pt([70 + 100 * Math.floor(i / 5), 90], 34, 90 - 72 * (i % 5) - t * [1, 2, 3][Math.floor(i / 5)]) : [350, 70 + 40 * (i - 15)])), pick0 = [0, 3, 6, 8, 11, 15], fixed = at(3) || end; hud(g); range(3, (j) => g.circle([70 + 100 * j, 90], 34, { c: 'faint', w: 1.5, o: in5 }));
      home.forEach((p, i) => { const chosen = fixed ? (ok ? i < 5 * q || (i >= 15 && i - 15 < d) : i < 5 * Math.min(3, q) || i >= 15) : pick0.includes(i); g.dot(lerp(line[i], p, in5), { c: chosen ? 'yellow' : 'blue', r: chosen ? 9 : 6, o: at(0) || 1 }); }); if (fixed) range(3, (j) => { if (j < q) g.circle([70 + 100 * j, 90], 48, { c: 'green', w: 2.5, o: end ? 1 : at(3) }); }); const bin = (n, m) => (m > n ? 0 : range(m).reduce((x, i) => (x * (n - i)) / (i + 1), 1));
      rowC(g, 0, end ? `\\tbinom{17}{${k}} \\equiv \\tbinom{3}{${q}}\\tbinom{2}{${d}} = ${bin(3, q) * bin(2, d)} \\pmod 5` : '\\tbinom{17}{6} \\equiv \\tbinom31 \\tbinom21 = 6 \\equiv 1 \\pmod 5', end ? 1 : at(4), 'yellow', 17); if (!end) rowC(g, 1.5, '\\tbinom{ap + b}{cp + d} \\equiv \\tbinom{a}{c}\\tbinom{b}{d} \\pmod p', at(5), 'green', 17); else rowC(g, 1.4, ok ? `\\tbinom{17}{${k}} = ${bin(17, k)}` : `${d}\\text{ left over are needed, but there are only }2`, 1, ok ? 'ink' : 'red', 15);
    },
  },
  4.13: {
    title: 'Somebody moves everything',
    beats: [
      { say: 'A finite group moves $n \\ge 2$ points and can bring any point to any other. Is there an element that leaves no point fixed?' },
      { say: 'There is one orbit. By Burnside the average number of fixed points is $1$.' },
      { say: 'The identity fixes all $n \\ge 2$ points: more than the average. So some element fixes fewer than one, that is, none.' },
      { say: 'A consequence: conjugates of a proper subgroup never fill a finite group. Let $G$ shuffle the cosets of $H$: an element without a fixed coset lies in no $aHa^{-1}$.' },
      { say: 'Actions also show that groups are not simple. If $H$ has index $n$ and $|G|$ does not divide $n!$, then $G \\to S_n$ is not one-to-one, and its kernel is a normal subgroup.' },
      { say: 'And $H$ and $K$ together cut $G$ into double cosets $HgK$, the orbits of $H$ on the cosets of $K$. Their sizes $\\frac{|H||K|}{|H \\cap gKg^{-1}|}$ may differ.' },
      { say: 'Turn and flip a regular polygon: each bar shows how many corners one element fixes. The average is always $1$.' },
    ],
    controls: [slider('n', 'corners', 3, 9, 1, 6)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : 4, F = range(2 * n, (k) => (k === 0 ? n : k < n ? 0 : n % 2 ? 1 : (k - n) % 2 ? 0 : 2)), w = Math.min(40, 340 / (2 * n)), x0 = 200 - w * n, h = 130 / n, nm = dihN(n); hud(g); g.line([[x0 - 6, 170], [x0 + 2 * n * w + 6, 170]], { c: 'soft', w: 1.5 }); F.forEach((f, k) => { const o = end ? 1 : clamp(at(0) * 2 * n - k); g.rect(x0 + w * k + 3, 170 - h * f, w - 6, h * f, { c: k ? 'blue' : 'yellow', fill: 0.4, o: f ? o : 0 }); math(g, String(f), x0 + w * (k + 0.5), !f && n > 6 ? 184 : 160 - h * f, { size: 14, c: f ? 'ink' : 'red', o }); if (n < 7) math(g, nm[k], x0 + w * (k + 0.5), 186, { size: 12, c: 'soft', o }); }); if (at(1) || end) g.line([[x0 - 6, 170 - h], [x0 + 2 * n * w + 6, 170 - h]], { c: 'green', w: 2.5, dash: true, o: end ? 1 : at(1) });
      rowC(g, 0, end ? `\\tfrac{1}{${2 * n}}(${n} + ${n % 2 ? `${n} \\cdot 1` : `${n / 2} \\cdot 2`}) = 1` : '\\tfrac{1}{|G|}\\textstyle\\sum_g |X^g| = 1', end ? 1 : at(1), 'green', 17); if (!end) { rowC(g, 1.3, '|X^e| = n > 1 \\Rightarrow \\text{some }|X^g| = 0', at(2) * (1 - at(3)), 'yellow'); rowC(g, 1.3, 'G \\ne \\textstyle\\bigcup_a aHa^{-1}', at(3) * (1 - at(4)), 'yellow'); rowC(g, 1.3, '|G| \\nmid n! \\Rightarrow G\\text{ is not simple}', at(4) * (1 - at(5)), 'pink'); rowC(g, 1.3, '|HgK| = \\tfrac{|H||K|}{|H \\cap gKg^{-1}|}', at(5), 'ink', 17); }
    },
  },
};
void mod;
