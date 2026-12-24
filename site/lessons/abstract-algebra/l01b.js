// Chapter 1, the three small proofs that the rest leans on.
import { clamp, during, gcd, hud, link, math, mod, node, pt, range, row, rowC, slider, word } from './lib.js';

export default {
  1.13: {
    title: 'One side of the axioms is enough',
    beats: [
      { say: 'Suppose you are promised only half of the rules: $ea = a$ for every $a$, and every $a$ has some $a\'$ with $a\'a = e$. Nothing is said about $ae$ or $aa\'$.' },
      { say: 'Start from $aa\'$. We may always put an $e$ in front, because $e$ on the left does nothing.' },
      { say: 'The element $a\'$ has a left inverse too. Call it $a\'\'$, and write that $e$ as $a\'\'a\'$.' },
      { say: 'Regroup. In the middle sits $a\'a$, which is $e$ and vanishes.' },
      { say: 'What is left is $a\'\'a\'$, and that is $e$. So $aa\' = e$: the inverse works on the right as well.' },
      { say: 'Now $ae = a(a\'a) = (aa\')a = ea = a$. The identity works on the right too.' },
      { say: 'Step through the chain. Only one line uses “$e$ on the left does nothing” for the first time. Which rule does each other line use?' },
    ],
    controls: [slider('k', 'line', 1, 5, 1, 1)],
    draw(g, at, v) {
      const end = at(6) > 0, L = ["aa'", "= e\\,(aa')", "= (a''a')(aa')", "= a''(a'a)a'", "= a''(e\\,a') = a''a'", '= e'], why = ['', 'e\\text{ on the left}', "a''a' = e", '\\text{regroup}', "a'a = e,\\ ea' = a'", "a''a' = e"], a = [at(0), at(1), at(2), during(at(3), 0, 0.5), during(at(3), 0.5, 1), at(4)];
      math(g, "ea = a,\\qquad a'a = e", 200, 24, { o: at(0), c: 'green', size: 16 });
      L.forEach((s, i) => { const on = end && i === v.k; math(g, s, i ? 70 : 78, 58 + 27 * i, { align: 'left', size: 17, o: a[i] * (end && !on && i ? 0.45 : 1), c: on || (!end && (i === 5 || (i === 1 && !at(2)))) ? 'yellow' : 'ink' }); math(g, why[i], 235, 58 + 27 * i, { align: 'left', size: 14, c: 'soft', o: a[i] * (end && !on ? 0.4 : 1) }); });
      rowC(g, 0, "ae = a(a'a) = (aa')a = ea = a", at(5), 'green', 17);
    },
  },
  1.14: {
    title: 'Two wheels with no common rhythm',
    beats: [
      { say: 'Two elements that commute: $a$ of order $4$ and $b$ of order $3$. Picture $a$ as steps across and $b$ as steps up, both wrapping round.' },
      { say: 'Because $ab = ba$, the product $(ab)^m$ is $a^mb^m$: after $m$ steps you are $m$ across and $m$ up.', move: 4 },
      { say: 'To be home, $m$ must be a multiple of $4$ and also of $3$. The first time is $12$.' },
      { say: 'But is “home across” and “home up” the only way to get $a^mb^m = e$? It says $a^m = b^{-m}$, an element of both cyclic groups.' },
      { say: 'Its order divides $4$ and divides $3$, so it is $1$. That is where coprime orders are needed: $a^m = e$ and $b^m = e$ separately.' },
      { say: 'If the orders share a factor, the two wheels may be tied together. For $b = a^{-1}$ of order $4$, the product is $e$ at once, not order $4$.' },
      { say: 'Choose the two orders, with wheels that are not tied. The path visits every square only when the orders are coprime.' },
    ],
    controls: [slider('m', 'across', 2, 7, 1, 6), slider('n', 'up', 2, 5, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0, m = end ? v.m : 4, n = end ? v.n : 3, L = (m * n) / gcd(m, n), s = Math.min(34, 176 / n, 220 / m), x0 = 30, y0 = 20 + s * n, tied = at(5) * (end ? 0 : 1), P = (k) => [x0 + s * (mod(k, m) + 0.5), y0 - s * (mod(k, n) + 0.5)], t = end ? 1 : at(1), k = Math.floor(t * (L - 1) + 1e-6);
      hud(g); range(m * n, (i) => { const q = [i % m, Math.floor(i / m)], c = range(L).findIndex((j) => j % m === q[0] && j % n === q[1]), on = c >= 0 && c <= k && t > 0; g.rect(x0 + s * q[0] + 1, y0 - s * (q[1] + 1) + 1, s - 2, s - 2, { c: on ? 'yellow' : 'soft', w: 1, fill: on ? 0.35 : 0.08, o: at(0) * (1 - 0.7 * tied) }); if (on) g.text(String(c), [x0 + s * (q[0] + 0.5), y0 - s * (q[1] + 0.5)], { size: 13, o: 1 - 0.7 * tied }); });
      math(g, 'a \\to', x0 + (s * m) / 2, y0 + 13, { c: 'blue', o: at(0), size: 14 }); math(g, 'b\\uparrow', 16, y0 - (s * n) / 2, { c: 'pink', o: at(0), size: 14 }); if (t < 1 && t > 0) g.dot(P(k), { c: 'red', r: 5 });
      const X = 268, W = { align: 'left', size: 14 }; math(g, '(ab)^m = a^m b^m', X, 40, { ...W, o: at(1) }); math(g, `\\operatorname{lcm}(${m}, ${n}) = ${L}`, X, 68, { ...W, c: 'yellow', o: at(2) }); if (end) math(g, `${m} \\times ${n} = ${m * n}`, X, 96, { ...W, c: L === m * n ? 'green' : 'soft' });
      row(g, 0, 'a^mb^m = e\\ \\Leftrightarrow\\ a^m = b^{-m}', at(3), 'ink'); row(g, 1, '\\text{its order divides }4\\text{ and }3\\ \\Rightarrow\\ a^m = b^m = e', at(4) * (end ? 0 : 1), 'green'); row(g, 2, 'b = a^{-1}:\\quad ab = e', tied, 'red'); void P;
    },
  },
  1.16: {
    title: 'Fractions that shuffle a line with infinity',
    beats: [
      { say: 'Count with numbers mod $5$, and add one more point, $\\infty = \\frac10$. Six points in all: every ratio $x : y$ appears once.' },
      { say: 'The map $x \\mapsto \\frac{ax + b}{cx + d}$ moves these points. Here is $\\frac{2x + 1}{x + 1}$. It sends $\\infty$ to $2$, the ratio of the leading numbers.' },
      { say: 'And $x = 4$ makes the bottom $0$, so $4$ goes to $\\infty$. Nothing is lost: the six points are shuffled.' },
      { say: 'Doing one such map after another multiplies the matrices $\\begin{pmatrix}a & b\\\\ c & d\\end{pmatrix}$. So these maps form a group.' },
      { say: 'Double all four numbers. The fraction does not change, so the map does not either: a matrix matters only up to scale.' },
      { say: 'So the group is $GL_2$ with its scalars forgotten, called $PGL_2(\\mathbb F_5)$. It has $480 \\div 4 = 120$ elements.' },
      { say: 'Change the four numbers. When $ad - bc$ is $0$ the points pile up on one place, and the map is not invertible.' },
    ], fade: [4],
    controls: [slider('a', '$a$', 0, 4, 1, 1), slider('b', '$b$', 0, 4, 1, 2), slider('c', '$c$', 0, 4, 1, 1), slider('d', '$d$', 0, 4, 1, 0)],
    draw(g, at, v) {
      const end = at(6) > 0, q = 5, k = at(4) ? 2 : 1, lead = (x, y) => (x ? `${x === 1 ? '' : x}x${y ? ` + ${y}` : ''}` : `${y}`), [a, b, c, d] = end ? [v.a, v.b, v.c, v.d] : [2, 1, 1, 1].map((x) => (x * k) % q), det = mod(a * d - b * c, q), f = (i) => { const [x, y] = i === 5 ? [1, 0] : [i, 1], X = (a * x + b * y) % q, Y = (c * x + d * y) % q; if (!X && !Y) return null; return Y ? range(q).find((z) => (z * Y) % q === X) : 5; }, C = [118, 106], P = range(6, (i) => pt(C, 74, 90 - 60 * i));
      range(6, (i) => { const j = f(i), t = end ? 1 : i === 5 ? during(at(1), 0.3, 1) : i === 4 ? at(2) : during(at(1), 0, 0.7); if (j !== null && j !== i) link(g, P[i], P[j], { c: i > 3 && !end ? 'yellow' : 'soft', w: i > 3 ? 3 : 2, bend: 13, upto: t }); if (j === i) { g.circle(pt(C, 95, 90 - 60 * i), 9, { c: 'soft', w: 2, o: t }); } });
      P.forEach((p, i) => node(g, i === 5 ? '\\infty' : String(i), p, { c: i === 5 ? 'pink' : 'blue', o: during(at(0), i / 9, 0.4 + i / 9) }));
      const X = 232, W = { align: 'left' }; math(g, `x \\mapsto \\dfrac{${lead(a, b)}}{${lead(c, d)}}`, X, 52, { ...W, size: 17, c: 'yellow', o: at(1) }); math(g, `\\begin{pmatrix}${a} & ${b}\\\\ ${c} & ${d}\\end{pmatrix}`, X, 112, { ...W, size: 16, o: at(3) }); if (at(3)) math(g, `ad - bc = ${det}`, X, 160, { ...W, o: at(3), c: det ? 'green' : 'red' });
      if (end) rowC(g, 0, det ? '\\text{six points, shuffled}' : '\\text{not invertible}', 1, det ? 'green' : 'red'); else rowC(g, 0, '|PGL_2(\\mathbb F_5)| = \\dfrac{24 \\times 20}{4} = 120', at(5));
    },
  },
  1.15: {
    title: 'In a finite set, closed is enough',
    beats: [
      { say: 'To check a subgroup you need products, the identity and inverses. In a finite group, products alone will do. Why?' },
      { say: 'Take $x$ in the set $H$ and keep multiplying by $x$. Closure keeps every power inside $H$.', move: 4 },
      { say: '$H$ is finite, so the powers must repeat. The first repeat is a return to $x$ itself: $x^{m+1} = x$, and cancelling gives $x^m = e$.' },
      { say: 'So $e$ is one of the powers, already in $H$.' },
      { say: 'And the power just before $e$ is $x^{m-1}$. Multiply it by $x$ and you get $e$: it is the inverse of $x$, also in $H$.' },
      { say: 'An infinite set need not come back. The positive whole numbers are closed under adding, but $0$ and $-1$ are missing.' },
      { say: 'Choose the modulus $n$ and the element $x$ of $\\mathbb Z/n$. The chain always passes through $0$, and the place before it is $-x$.' },
    ],
    controls: [slider('n', '$n$', 4, 16, 1, 10), slider('x', '$x$', 1, 15, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0, far = at(5) * (end ? 0 : 1), n = end ? v.n : 7, x = end ? ((v.x - 1) % (n - 1)) + 1 : 1, m = n / gcd(n, x), c = [125, 106], P = range(m, (i) => pt(c, m > 1 ? 74 : 0, 90 - (360 * i) / m)), t = end ? 1 : at(1), o = 1 - far, nm = (i) => (end ? String(mod((i + 1) * x, n)) : i + 1 === m ? 'e' : i ? `x^{${i + 1}}` : 'x');
      hud(g); range(m, (i) => { const q = clamp(t * (m - 1) - i + 1), last = i === m - 1; if (i < m - 1 || at(2) || end) link(g, P[i], P[mod(i + 1, m)], { c: last ? 'yellow' : 'soft', gap: 16, o, upto: last ? (end ? 1 : at(2)) : clamp(t * (m - 1) - i) }); node(g, nm(i), P[i], { r: 14, size: 13, o: o * (i ? q : at(0)), c: last && (at(3) || end) ? 'yellow' : i === m - 2 && (at(4) || end) ? 'green' : 'blue', fill: 0.25 + 0.4 * (last ? at(3) : i === m - 2 ? at(4) : 0) }); });
      const X = 235, W = { align: 'left', size: 15 }; math(g, 'x^{m+1} = x', X, 50, { ...W, o: at(2) * o }); math(g, 'x^m = e', X, 80, { ...W, o: during(at(2), 0.5, 1) * o, c: 'yellow' }); math(g, 'x^{m-1} = x^{-1}', X, 110, { ...W, o: at(4) * o, c: 'green' });
      range(9, (i) => { g.dot([40 + 40 * i, 110], { c: i < 1 ? 'red' : 'blue', r: i < 1 ? 5 : 6, ring: i < 1, o: far * clamp(far * 12 - i) }); g.text(i ? String(i) : '0', [40 + 40 * i, 130], { size: 13, o: far, c: i ? 'soft' : 'red' }); }); if (far) word(g, 'adding never leads back', 200, 70, { o: far, c: 'red', size: 15 });
      if (end) rowC(g, 0, `m = ${m},\\qquad -${x} \\equiv ${mod(-x, n)} \\pmod{${n}}`);
    },
  },
};
