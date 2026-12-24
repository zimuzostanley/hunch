// Chapter 9: division, principal ideals, unique factorisation.
import { HUES, clamp, ease, gcd, hasse, hud, lerp, link, math, node, range, rowC, slider, word } from './lib.js';
const C = [108, 108], gtex = (a, b, s = 'i') => { if (!b) return String(a); const t = `${Math.abs(b) === 1 ? '' : Math.abs(b)}${s}`; return a ? `${a} ${b < 0 ? '-' : '+'} ${t}` : `${b < 0 ? '-' : ''}${t}`; };
/** The lattice of all multiples of a + bi as a net of squares inside the frame. */
const net = (g, a, b, s, o, c = C, half = 94) => { hud(g); const inside = ([x, y]) => Math.abs(x) <= half + 0.01 && Math.abs(y) <= half + 0.01, clip = (p, q) => { const n = 60, l = range(n + 1, (i) => lerp(p, q, i / n)).filter(inside); return l.length > 1 ? [l[0], l.at(-1)] : null; }; range(25, (i) => i - 12).forEach((k) => [[[a * k - b * -14, b * k + a * -14], [a * k - b * 14, b * k + a * 14]], [[a * -14 - b * k, b * -14 + a * k], [a * 14 - b * k, b * 14 + a * k]]].forEach((e) => { const l = clip(...e.map(([x, y]) => [s * x, s * y])); if (l && Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1]) > 45) g.line(l.map(([x, y]) => [c[0] + x, c[1] - y]), { c: 'yellow', w: 1.5, o: 0.55 * o }); })); };
const dots = (g, s, o, c = C, half = 94, r = 2) => { const n = Math.floor(half / s); range(2 * n + 1, (i) => i - n).forEach((x) => range(2 * n + 1, (j) => j - n).forEach((y) => g.dot([c[0] + s * x, c[1] - s * y], { c: 'soft', r, o: 0.6 * o }))); };
/** Nearest Gaussian integer to (x + yi)/(a + bi). */
const near = (x, y, a, b) => { const N = a * a + b * b; return [Math.round((x * a + y * b) / N), Math.round((y * a - x * b) / N)]; };
const splits = (n) => { for (let p = 2; p * p <= n; p++) if (n % p === 0) return p; return n; };

export default {
  9: {
    title: 'Dividing by a Gaussian integer',
    beats: [
      { say: 'We want to divide $w = 1 + 3i$ by $z = 3 + i$ in $\\mathbb Z[i]$, with a remainder. The multiples of $z$ form a grid of squares.' },
      { say: 'Take the corner nearest to $w$. It is $qz$, here with $q = 1 + i$. The remainder is $r = w - qz$, the short arrow.' },
      { say: 'How long can $r$ be? The side of a square is $|z|$. No point is further than half a diagonal from a corner: $|r|^2 \\le \\frac12 |z|^2$.' },
      { say: 'So with the norm $N(a + bi) = a^2 + b^2$ we get $w = qz + r$ and $N(r) < N(z)$. Divide $z$ by $r$ next, and so on. The norm falls, so Euclid\'s algorithm ends.' },
      { say: 'A domain with such a size function is called Euclidean. $\\mathbb Z$ has $|n|$. $F[x]$ has the degree. $\\mathbb Z[\\omega]$ with $\\omega = \\frac{-1 + \\sqrt{-3}}2$ has a net of triangles, and $|r|^2 \\le \\frac13|z|^2$.' },
      { say: 'Move $w$ and watch the nearest corner.' },
    ],
    controls: [slider('x', 'real part', -5, 5, 1, 4), slider('y', 'imaginary part', -5, 5, 1, 2)],
    draw(g, at, v) {
      const end = at(5) > 0, tri = !end && at(4) > 0, [a, b] = [3, 1], s = 16, w = end ? [v.x, v.y] : [1, 3], q = near(...w, a, b), qz = [q[0] * a - q[1] * b, q[0] * b + q[1] * a], P = ([x, y]) => [C[0] + s * x, C[1] - s * y], X = 226, W = { align: 'left', size: 16 }; hud(g);
      if (tri) { const o = at(4), e = 44, V = (i, j) => [C[0] + e * (i + j / 2), C[1] - e * j * 0.866]; range(7, (i) => i - 3).forEach((i) => range(5, (j) => j - 2).forEach((j) => { const p = V(i, j); if (Math.abs(p[0] - C[0]) > 95) return; [[1, 0], [0, 1], [-1, 1]].forEach(([k, l]) => { const r = V(i + k, j + l); if (Math.abs(r[0] - C[0]) < 96 && j + l < 3) g.line([p, r], { c: 'yellow', w: 1.5, o: 0.6 * o }); }); g.dot(p, { c: 'yellow', r: 4, o }); })); const m = lerp(lerp(V(0, 0), V(1, 0), 0.5), V(0, 1), 1 / 3); link(g, V(0, 0), m, { gap: 3, c: 'pink', w: 3, o }); math(g, '|r|^2 \\le \\tfrac13|z|^2', X, 80, { ...W, size: 18, c: 'pink', o }); rowC(g, 0, '\\mathbb Z:\\ |n| \\qquad F[x]:\\ \\text{degree}', o, 'ink'); rowC(g, 1.1, '\\mathbb Z[i],\\ \\mathbb Z[\\omega]:\\ \\text{norm}', o, 'yellow'); return; }
      const o = end ? 1 : at(0); dots(g, s, o); net(g, a, b, s, o); link(g, C, P([a, b]), { gap: 2, c: 'yellow', w: 3, o }); math(g, 'z', P([a, b])[0] + 6, P([a, b])[1] + 14, { c: 'yellow', o, size: 16 }); const k = end ? 1 : at(1), wp = P(w), qp = P(qz); g.dot(wp, { c: 'blue', r: 6, o }); math(g, 'w', wp[0] + (qp[0] > wp[0] ? -14 : 13), wp[1] - 8, { c: 'blue', o, size: 16 }); g.dot(qp, { c: 'green', r: 6, o: k }); link(g, qp, wp, { gap: 3, c: 'pink', w: 3.5, o: k, upto: k }); if (!end) g.circle(qp, s * Math.sqrt(5) * clamp(at(2)), { c: 'pink', w: 2, o: at(2) });
      const r = [w[0] - qz[0], w[1] - qz[1]]; math(g, `z = ${gtex(a, b)}`, X, 40, { ...W, c: 'yellow', o }); math(g, `w = ${gtex(...w)}`, X, 68, { ...W, c: 'blue', o }); math(g, `qz = ${gtex(...qz)}`, X, 96, { ...W, c: 'green', o: k }); math(g, `r = ${gtex(...r)}`, X, 124, { ...W, c: 'pink', o: k }); math(g, `N(r) = ${r[0] ** 2 + r[1] ** 2} < 10`, X, 152, { ...W, c: 'pink', o: end ? 1 : at(2) }); if (end) { rowC(g, 0.4, `q = ${gtex(...q)}`, 1, 'green', 18); return; } rowC(g, 0, '|r|^2 \\le \\tfrac12|z|^2', at(2), 'pink', 17); rowC(g, 1.2, 'w = qz + r,\\quad N(r) < N(z)', at(3), 'yellow', 18);
    }, fade: [4],
  },
  9.1: {
    title: 'One generator is enough',
    beats: [
      { say: 'Let $I$ be an ideal of $\\mathbb Z[i]$, here all combinations of $4$ and $2 + 2i$. Take a nonzero $z \\in I$ of least norm.' },
      { say: 'Divide any $w \\in I$ by $z$. The remainder $w - qz$ lies in $I$ too, and it is smaller than $z$. So it is $0$, and $w = qz$.' },
      { say: 'So $I = (z)$. This works in every Euclidean domain. A domain in which every ideal has one generator is a principal ideal domain, PID.' },
      { say: 'In a PID $(a) + (b) = (d)$ for some $d$. So $d = ax + by$, and $d$ divides $a$ and $b$. Any common divisor of both divides $d$. That is Bézout, and it needs no size.' },
      { say: '$\\mathbb Z[x]$ is not a PID. Take $I = (2, x)$: polynomials with even constant term. A generator divides $2$, so it is $\\pm 1$ or $\\pm 2$. But $1 \\notin I$, and $2$ does not divide $x$.' },
      { say: 'The same happens for $(x, y)$ in $F[x, y]$: a generator would divide $x$ and $y$, so it would be a constant.' },
      { say: 'Choose $a$ and $b$. The dots are the numbers $ax + by$.' },
    ],
    controls: [slider('a', '$a$', 2, 15, 1, 6), slider('b', '$b$', 2, 15, 1, 9)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const d = gcd(v.a, v.b), X = (n) => 30 + 11.3 * n; g.line([[24, 90], [384, 90]], { c: 'faint', w: 2 }); range(31, (n) => { g.dot([X(n), 90], { c: n % d ? 'faint' : 'yellow', r: n % d ? 3 : 5 }); if (n % 5 === 0) math(g, String(n), X(n), 112, { size: 13 }); }); [[v.a, 'blue', 'a'], [v.b, 'pink', 'b']].forEach(([n, c, s], i) => link(g, [X(0), 84], [X(n), 84], { gap: 4, bend: 24 + 18 * i, c, w: 2.5 })); let x = 0; while (((d - v.a * x) % v.b + v.b) % v.b) x++; const y = (d - v.a * x) / v.b; rowC(g, 0, `(${v.a}) + (${v.b}) = (${d})`, 1, 'yellow', 18); rowC(g, 1.2, `${d} = ${v.a} \\cdot ${x} ${y < 0 ? '-' : '+'} ${v.b} \\cdot ${Math.abs(y)}`, 1, 'green', 18); return; }
      if (at(4)) { const o = at(4), two = at(5) > 0.5; hasse(g, { t: [120, 30, two ? '(1)' : '(1)', 'soft'], m: [120, 94, two ? '(x, y)' : '(2, x)', 'yellow'], a: [60, 166, two ? '(x)' : '(2)', 'blue'], b: [180, 166, two ? '(y)' : '(x)', 'blue'] }, [['a', 'm'], ['b', 'm'], ['m', 't']], { r: 24, size: 14, o }); math(g, two ? 'c \\mid x,\\ c \\mid y' : 'c \\mid 2 \\Rightarrow c = \\pm1, \\pm2', 214, 72, { align: 'left', size: 15, o: two ? at(5) : o }); math(g, two ? '\\Rightarrow c\\text{ constant}' : '2 \\nmid x,\\quad 1 \\notin (2, x)', 214, 104, { align: 'left', size: 15, c: 'red', o: two ? at(5) : o }); rowC(g, 0.3, '\\mathbb Z[x]\\text{ is not a PID}', o, 'yellow', 18); rowC(g, 1.5, 'F[x, y]\\text{ is not a PID}', at(5), 'yellow', 18); return; }
      const s = 18, o = at(0), P = ([x, y]) => [C[0] + s * x, C[1] - s * y]; dots(g, s, o); range(11, (i) => i - 5).forEach((x) => range(11, (j) => j - 5).forEach((y) => { if ((x + y) % 4 === 0 && (x - y) % 4 === 0) g.dot(P([x, y]), { c: 'yellow', r: 6, o: o * clamp(at(0) * 12 - Math.abs(x) - Math.abs(y)) }); })); link(g, C, P([2, 2]), { gap: 4, c: 'green', w: 3.5, o }); math(g, 'z', P([1.3, 0.6])[0], P([1.3, 0.6])[1], { c: 'green', size: 17, o }); net(g, 2, 2, s, at(1)); const X = 226, W = { align: 'left', size: 16 }; g.circle(P([4, 0]), 10, { c: 'blue', w: 2.5, o }); g.circle(P([2, 2]), 10, { c: 'pink', w: 2.5, o }); math(g, 'I = (4,\\ 2 + 2i)', X, 44, { ...W, c: 'yellow', o }); math(g, 'z = 2 + 2i', X, 74, { ...W, c: 'green', o }); math(g, '4 = (1 - i)z', X, 104, { ...W, c: 'blue', o: at(1) }); math(g, 'I = (z)', X, 142, { ...W, size: 18, c: 'yellow', o: at(2) }); rowC(g, 0, 'w - qz \\in I\\text{, smaller than }z \\Rightarrow w = qz', at(1), 'ink'); rowC(g, 1.1, '\\text{Euclidean} \\Rightarrow \\text{PID}', at(2), 'yellow', 17); rowC(g, 2.2, '(a) + (b) = (d) \\Rightarrow d = ax + by', at(3), 'green', 17);
    }, fade: [4],
  },
  9.2: {
    title: 'When the circles leave a gap',
    beats: [
      { say: 'To divide $w$ by $z$ with $N(r) < N(z)$, we need a $q$ whose distance from $\\frac wz$ is below $1$. So draw a unit circle round every element. In $\\mathbb Z[i]$ the circles cover the plane.' },
      { say: 'In $\\mathbb Z[\\sqrt{-2}]$ the rows are $\\sqrt 2$ apart. The circles still cover everything, so this ring is Euclidean.' },
      { say: 'In $\\mathbb Z[\\sqrt{-5}]$ there are gaps. If $\\frac wz$ falls into one, no division is possible.' },
      { say: 'Now $\\theta = \\frac{1 + \\sqrt{-19}}2$. There are gaps too. Yet every ideal of $\\mathbb Z[\\theta]$ has one generator. We quote this fact without proof.' },
      { say: 'And no other size helps there. Take the smallest $z$ that is not $0$ or a unit. All remainders are $0$ or units, so $0, \\pm1$. Then $\\mathbb Z[\\theta]/(z)$ has $2$ or $3$ elements.' },
      { say: 'But $\\theta^2 = \\theta - 5$, and $t^2 - t + 5$ has no root mod $2$ or mod $3$. So there is no such quotient: a PID that is not Euclidean.' },
      { say: 'Choose $d$ and look for gaps.' },
    ],
    controls: [slider('k', '$d$', 0, 7, 1, 4, (k) => String([1, 2, 3, 5, 6, 7, 11, 19][Math.round(k)]))],
    draw(g, at, v) {
      const end = at(6) > 0, d = end ? [1, 2, 3, 5, 6, 7, 11, 19][Math.round(v.k)] : at(3) ? 19 : at(2) ? 5 : at(1) ? 2 : 1, half = d % 4 === 3, h = Math.sqrt(d) / (half ? 2 : 1), s = 40, c = [118, 108], o = end ? 1 : at(0); hud(g); const pts = []; range(9, (i) => i - 4).forEach((x) => range(7, (j) => j - 3).forEach((y) => { const p = [c[0] + s * (x + (half ? y / 2 : 0)), c[1] - s * h * y]; if (p[0] > 10 && p[0] < 226 && p[1] > 4 && p[1] < 212) pts.push(p); })); pts.forEach((p) => g.circle(p, s, { c: 'blue', w: 1, fill: 0.16, o: 0.8 * o })); pts.forEach((p) => g.dot(p, { c: 'yellow', r: 4, o })); g.rect(0, 0, 14, 300, { c: 'back', w: 0, fill: 1 }); g.rect(222, 0, 178, 300, { c: 'back', w: 0, fill: 1 }); g.rect(0, 206, 400, 94, { c: 'back', w: 0, fill: 1 });
      const gap = d > 11 || d === 5 || d === 6; if (gap) { const y = half ? (d - 1) / (4 * Math.sqrt(d)) * 1 : h / 2, m = half ? [c[0], c[1] - s * (h - (h * h + 0.25) / (2 * h))] : [c[0] + s / 2, c[1] - s * y]; const at0 = half ? [c[0], c[1] - s * ((h * h + 0.25) / (2 * h))] : m; g.circle(at0, 9 + 2 * Math.sin(3 * (end ? 1 : at(2)) * (at(3) || 1)), { c: 'red', w: 3 }); }
      const X = 236, W = { align: 'left', size: 16 }; math(g, d === 1 ? '\\mathbb Z[i]' : half ? `\\mathbb Z[\\tfrac{1 + \\sqrt{-${d}}}2]` : `\\mathbb Z[\\sqrt{-${d}}]`, X, 44, { ...W, size: 19, c: 'yellow', o }); math(g, gap ? '\\text{gaps}' : '\\text{no gaps}', X, 84, { ...W, c: gap ? 'red' : 'green', o }); if (end) { rowC(g, 0.4, gap ? (d === 19 ? '\\text{not Euclidean, but a PID}' : '\\text{the norm gives no division}') : '\\text{Euclidean}', 1, gap ? 'red' : 'green', 18); return; } math(g, '\\text{PID (not proved here)}', X - 4, 118, { ...W, size: 13, c: 'green', o: at(3) }); rowC(g, 0, '|\\mathbb Z[\\theta]/(z)| \\le 3', at(4), 'yellow', 17); rowC(g, 1.1, 't^2 - t + 5 \\ne 0\\text{ mod }2\\text{ and mod }3', at(5), 'red', 17);
    }, fade: [1, 2, 3],
  },
  9.3: {
    title: 'Two ways to break six',
    beats: [
      { say: 'In $\\mathbb Z[\\sqrt{-5}]$ the norm is $N(a + b\\sqrt{-5}) = a^2 + 5b^2$. It is multiplicative: $N(zw) = N(z)N(w)$. The numbers show the norms.' },
      { say: 'The norms $2$ and $3$ never occur. So $2$ cannot be broken: $N(2) = 4$, and $4 = 2 \\cdot 2$ is impossible. Such an element, not a unit, is irreducible.' },
      { say: 'The same holds for $3$, with norm $9$, and for $1 \\pm \\sqrt{-5}$, with norm $6$.' },
      { say: 'But $6 = 2 \\cdot 3 = (1 + \\sqrt{-5})(1 - \\sqrt{-5})$. Two really different ways to break $6$.' },
      { say: 'An element $p$ is prime if $p \\mid ab$ only when $p \\mid a$ or $p \\mid b$. Here $2$ divides the product on the right, but neither factor. So $2$ is irreducible, but not prime.' },
      { say: 'In a domain every prime is irreducible: let $p = ab$, say $a = pc$. Then $p = pcb$, so $cb = 1$ and $b$ is a unit.' },
      { say: 'Choose $z = a + b\\sqrt{-5}$. Can it be broken?' },
    ],
    controls: [slider('a', '$a$', 0, 7, 1, 4), slider('b', '$b$', 0, 3, 1, 1)],
    draw(g, at, v) {
      const end = at(6) > 0, tree = !end && at(3) > 0, S = '\\sqrt{-5}'; hud(g); if (tree) { const o = at(3), k = at(4); node(g, '6', [200, 34], { r: 18, size: 17, c: 'yellow', o }); [[70, '2', 'blue'], [140, '3', 'blue'], [250, `1 + ${S}`, 'pink'], [342, `1 - ${S}`, 'pink']].forEach(([x, s, c], i) => { link(g, [200, 34], [x, 120], { gap: 19, c, w: 2.5, upto: o }); math(g, s, x, 120, { size: 17, c, o }); if (k && i > 1) { link(g, [70, 142], [x, 142], { gap: 12, bend: -22 - 14 * (i - 2), c: 'red', dash: [5, 5], w: 2, upto: k }); } }); word(g, 'does not divide', 200, 196, { c: 'red', o: k }); rowC(g, 0.2, '2 \\mid (1 + \\sqrt{-5})(1 - \\sqrt{-5})\\text{: irreducible, not prime}', k, 'yellow', 15); rowC(g, 1.5, 'p = ab,\\ a = pc \\Rightarrow p = pcb \\Rightarrow b\\text{ unit}', at(5), 'green'); return; }
      const X = (a) => 34 + 38 * a, Y = (b) => 178 - 44 * b, o = end ? 1 : at(0), N = (a, b) => a * a + 5 * b * b; range(8, (a) => range(4, (b) => { const n = N(a, b), me = end && a === v.a && b === v.b, hot = !end && ((a === 2 && !b && at(1)) || (((a === 3 && !b) || (a === 1 && b === 1)) && at(2))); node(g, String(n), [X(a), Y(b)], { r: 14, size: 12, c: me || hot ? 'yellow' : 'soft', fill: me || hot ? 0.6 : 0.2, o: o * clamp(o * 11 - a - b) }); })); range(4, (b) => math(g, gtex(0, b, S), 376, Y(b), { size: 12, o }));
      if (end) { const n = N(v.a, v.b); let f = null; if (n > 1) for (let a = 0; a * a < n && !f; a++) for (let b = -4; b <= 4 && !f; b++) { const m = N(a, b); if (m < 2 || m >= n || n % m) continue; const re = v.a * a + 5 * v.b * b, im = v.b * a - v.a * b; if (re % m === 0 && im % m === 0) f = [[a, b], [re / m, im / m]]; } const t = ([a, b]) => (a && b ? `(${gtex(a, b, S)})` : gtex(a, b, S)); rowC(g, 0, `z = ${gtex(v.a, v.b, S)},\\quad N(z) = ${n}`, 1, 'yellow', 17); rowC(g, 1.2, n === 0 ? '0\\text{ is neither}' : n === 1 ? '\\text{a unit}' : f ? `z = ${f.map(t).join(' \\cdot ')}` : '\\text{irreducible}', 1, f ? 'red' : 'green', 17); return; }
      rowC(g, 0, 'N(zw) = N(z)N(w)', o, 'ink'); rowC(g, 1.1, 'N = 2\\text{ and }N = 3\\text{ do not occur}', at(1), 'red', 17); rowC(g, 2.2, '2,\\ 3,\\ 1 \\pm \\sqrt{-5}\\text{ are irreducible}', at(2), 'yellow', 17);
    }, fade: [3],
  },
  9.4: {
    title: 'In a PID every tree ends the same way',
    beats: [
      { say: 'Break an element $a$ into factors, and break these again. Does this ever stop? If not, there are $a = a_1b_1$, $a_1 = a_2b_2$, and so on, with no $b_i$ a unit.' },
      { say: 'Then the ideals grow: $(a) \\subsetneq (a_1) \\subsetneq (a_2) \\subsetneq \\cdots$. Their union is an ideal, so in a PID it is $(c)$. But $c$ lies in some $(a_n)$, and from there on nothing grows. So the tree ends.' },
      { say: 'Next: in a PID an irreducible $p$ is prime. Let $p \\nmid a$. The ideal $(p) + (a) = (d)$ has $d \\mid p$, so $d$ is a unit, and $1 = px + ay$. If now $p \\mid ab$, then $p$ divides $b = pbx + aby$.' },
      { say: 'So the leaves are fixed. Let $p_1 \\cdots p_k = q_1 \\cdots q_l$. The prime $p_1$ divides some $q_j$, so they agree up to a unit. Cancel them and go on.' },
      { say: 'Such a ring is a unique factorisation domain, UFD. There irreducible always means prime: if $p \\mid ab$, then $p$ is one of the factors of $a$ or of $b$.' },
      { say: 'Choose a number and a way to begin. The leaves are always the same.' },
    ],
    controls: [slider('n', '$n$', 0, 5, 1, 2, (k) => String([24, 36, 60, 72, 84, 90][Math.round(k)])), slider('t', 'way', 0, 3, 1, 0)],
    draw(g, at, v) {
      const end = at(5) > 0; hud(g); const tree = (n, x, y, w, way, go, dep = 0) => { const big = range(n, (i) => i).filter((d) => d > 1 && n % d === 0), p = splits(n); node(g, String(n), [x, y], { r: 15, size: 14, c: p === n ? 'green' : 'blue', fill: p === n ? 0.55 : 0.25, o: clamp(go - dep) }); if (p === n || go <= dep) return; const d = big[(way * (dep + 1) + dep) % big.length], e = n / d, u = clamp(go - dep - 0.5) * 2; [[d, x - w], [e, x + w]].forEach(([m, z]) => { link(g, [x, y], [z, y + 46], { gap: 16, c: 'soft', head: false, upto: clamp(u) }); if (u > 0.5) tree(m, z, y + 46, w * 0.6, way, go, dep + 1); }); };
      const prime = (n) => { const o = []; while (n > 1) { const p = splits(n); o.push(p); n /= p; } return o; };
      if (end) { const n = [24, 36, 60, 72, 84, 90][Math.round(v.n)]; tree(n, 200, 24, 80, v.t, 9); rowC(g, 0.8, `${n} = ${prime(n).join(' \\cdot ')}`, 1, 'green', 18); return; }
      const c2 = at(1), o = at(0); if (!at(3)) { tree(60, 100, 24, 46, 1, 5 * o); const X = 306; range(5, (i) => g.circle([X, 108], 20 + 15 * i, { c: HUES[i], w: 2.2, fill: 0.05, o: clamp(c2 * 6 - i) })); math(g, '(a)', X, 108, { size: 14, o: c2 }); ['(a_1)', '(a_2)'].forEach((s, i) => math(g, s, X, 108 - 27.5 - 15 * i, { size: 11.5, c: HUES[i + 1], o: c2 })); rowC(g, 0, '\\bigcup (a_i) = (c) = (a_n)\\text{: the chain stops}', c2, 'yellow'); rowC(g, 1.1, '1 = px + ay \\Rightarrow b = p\\,bx + (ab)y', at(2), 'ink'); rowC(g, 2.1, '\\text{PID: irreducible} \\Rightarrow \\text{prime}', at(2), 'green'); return; }
      const t = at(3), a = [2, 2, 3, 5], b = [5, 2, 3, 2], to = [1, 3, 2, 0]; a.forEach((p, i) => { node(g, String(p), [80 + 80 * i, 50], { r: 16, size: 16, c: HUES[i], o: t }); }); b.forEach((q, i) => node(g, String(q), [80 + 80 * i, 156], { r: 16, size: 16, c: HUES[to.indexOf(i)], o: t })); a.forEach((_, i) => link(g, [80 + 80 * i, 50], [80 + 80 * to[i], 156], { gap: 18, c: HUES[i], w: 3, head: false, upto: ease(clamp(t * 5 - i - 0.5)) })); math(g, 'p_1 p_2 p_3 p_4', 200, 14, { size: 14, o: t }); math(g, 'q_1 q_2 q_3 q_4', 200, 194, { size: 14, o: t }); rowC(g, 0.2, '\\text{PID} \\Rightarrow \\text{UFD}', t, 'yellow', 18); rowC(g, 1.4, '\\text{UFD: irreducible} \\iff \\text{prime}', at(4), 'green', 17);
    }, fade: [3],
  },
};
