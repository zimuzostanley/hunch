// Chapter 10: Noetherian rings, Hilbert's basis theorem, Groebner bases. The monomial x^a y^b is drawn as the point (a, b).
import { HUES, clamp, ease, gcd, hud, lerp, link, math, node, pt, range, rowC, slider, word } from './lib.js';
export const mono = (a, b) => (a || b ? `${a ? (a > 1 ? `x^{${a}}` : 'x') : ''}${b ? (b > 1 ? `y^{${b}}` : 'y') : ''}` : '1');
/** The grid of monomials with everything divisible by one of gens shaded. go: 0..1 per generator. Returns the place of (a, b). */
export const stair = (g, gens, { x = 30, y = 186, s = 26, n = 6, m = 6, o = 1, go = () => 1, rest = 0, cols = HUES, r = 4, labels = true } = {}) => { hud(g); const P = (a, b) => [x + s * a, y - s * b]; gens.forEach(([a, b], i) => { const k = o * go(i); if (k > 0) g.rect(P(a, m)[0] - s * 0.42, P(a, m)[1] - s * 0.42, s * (n - a + 0.84), s * (m - b + 0.84), { c: cols[i % cols.length], w: 0, fill: 0.22, o: k }); }); range(n + 1, (a) => range(m + 1, (b) => { const i = gens.findIndex(([p, q], j) => a >= p && b >= q && go(j) > 0.5); g.dot(P(a, b), { c: i < 0 ? (rest ? 'yellow' : 'soft') : cols[i % cols.length], r: i < 0 && rest ? mixr(r, r + 2, rest) : r, o: o * (i < 0 ? 1 : 0.75) }); })); gens.forEach(([a, b], i) => { if (go(i) > 0) g.dot(P(a, b), { c: cols[i % cols.length], r: r + 4, o: o * go(i) }); }); if (labels) { math(g, 'x', x + s * n + 14, y + 12, { size: 13, c: 'soft', o }); math(g, 'y', x - 14, y - s * m - 4, { size: 13, c: 'soft', o }); } return P; };
const mixr = (a, b, t) => a + (b - a) * clamp(t);

export default {
  10: {
    title: 'Ideals cannot grow for ever',
    beats: [
      { say: 'In $\\mathbb Z$ start with $(60)$ and take larger ideals: $(60) \\subset (30) \\subset (6) \\subset (3) \\subset (1)$. After finitely many steps it is over.' },
      { say: 'A commutative ring is called Noetherian if no chain of ideals $I_1 \\subseteq I_2 \\subseteq \\cdots$ grows for ever: from some place on all members are equal.' },
      { say: 'This is the same as: every ideal has finitely many generators. Suppose it is so. The union of a chain is an ideal with generators $a_1, \\dots, a_k$. All of them lie in some $I_n$. So $I_n$ is the whole union.' },
      { say: 'And back: if $I$ had no finite set of generators, pick $a_1$, then $a_2 \\notin (a_1)$, then $a_3 \\notin (a_1, a_2)$, and so on. That chain grows for ever.' },
      { say: 'It is also the same as: every nonempty set of ideals has a largest member, one inside no other. If not, we could always go on to a larger one and build an endless chain. For a chain itself, a largest member is where it stops.' },
      { say: 'Choose $n$. How long can a chain from $(n)$ up to $\\mathbb Z$ be?' },
    ],
    controls: [slider('n', '$n$', 2, 96, 1, 48)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, prime = (n) => { const l = []; for (let p = 2; n > 1; p++) while (n % p === 0) { l.push(p); n /= p; } return l; }, n = end ? v.n : 60, ch = end ? prime(n).reduce((l, p) => [...l, l.at(-1) / p], [n]) : [60, 30, 6, 3, 1], big = 80 / Math.max(ch.length - 1, 3), c = [112, 108], spot = (i) => { const q = 20 + big * (i - 0.5); return i ? [c[0], c[1] + (i % 2 ? -q : q)] : c; }; ch.slice().reverse().forEach((m, k) => { const i = ch.length - 1 - k, R = 20 + big * i, o = end ? 1 : clamp(at(0) * (ch.length + 1) - i); g.circle([c[0], c[1]], Math.min(R, 100), { c: HUES[i % 7], w: 2.5, fill: 0.08, o }); }); ch.forEach((m, i) => { const o = end ? 1 : clamp(at(0) * (ch.length + 1) - i); math(g, `(${m})`, ...spot(i), { size: 11.5, c: HUES[i % 7], o }); });
      const X = 236, W = { align: 'left', size: 15 }; if (end) { math(g, `${n} = ${prime(n).join(' \\cdot ')}`, X, 60, W); math(g, `${ch.length - 1}\\text{ steps}`, X, 96, { ...W, size: 18, c: 'yellow' }); rowC(g, 0.5, '\\text{one step for each prime factor}', 1, 'green', 17); return; }
      math(g, 'I_1 \\subseteq I_2 \\subseteq I_3 \\subseteq \\cdots', X, 44, { ...W, o: at(1) }); math(g, 'I_n = I_{n+1} = \\cdots', X, 74, { ...W, c: 'yellow', o: at(1) }); math(g, 'a_1, a_2, a_3 \\in I_n', X, 116, { ...W, c: 'green', o: at(2) }); math(g, 'a_{k+1} \\notin (a_1, \\dots, a_k)', X, 146, { ...W, c: 'red', o: at(3) }); rowC(g, 0, '\\text{no endless chain}', at(1), 'yellow', 16); rowC(g, 1.1, '\\iff \\text{every ideal is finitely generated}', at(3), 'green', 16); rowC(g, 2.2, '\\iff \\text{every set of ideals has a largest member}', at(4), 'pink', 16);
    },
  },
  10.1: {
    title: "Hilbert's basis theorem",
    beats: [
      { say: 'Let $R$ be Noetherian. Then $R[x]$ is Noetherian. Take an ideal $I$ of $R[x]$. For each degree $d$ look at the first coefficients of the polynomials in $I$ of degree $d$.' },
      { say: 'With $0$ they form an ideal $L_d$ of $R$: such polynomials can be added and multiplied by elements of $R$. Here $I = (4, 2x)$ in $\\mathbb Z[x]$: $L_0 = (4)$, $L_1 = (2)$.' },
      { say: 'Multiplying by $x$ keeps the first coefficient. So $L_0 \\subseteq L_1 \\subseteq L_2 \\subseteq \\cdots$. $R$ is Noetherian, so the chain stops at some $L_N$.' },
      { say: 'Each $L_0, \\dots, L_N$ has finitely many generators. For each of them choose a polynomial in $I$ of that degree with this first coefficient. These finitely many polynomials generate an ideal $J \\subseteq I$.' },
      { say: 'Claim: $J = I$. If not, take $f \\in I$, $f \\notin J$ of least degree $d$. Its first coefficient lies in $L_d$. So some $g \\in J$ has the same degree and first coefficient, if needed with a power of $x$ as a factor.' },
      { say: 'Then $f - g$ lies in $I$ and has smaller degree. So it lies in $J$, and $f = (f - g) + g$ does too. Contradiction.' },
      { say: 'So $F[x_1, \\dots, x_n]$ and $\\mathbb Z[x_1, \\dots, x_n]$ are Noetherian: add one variable after the other. Choose $a$ and $b$ in $I = (a, bx)$.' },
    ],
    controls: [slider('a', '$a$', 2, 24, 1, 12), slider('b', '$b$', 1, 24, 1, 8)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 4, b = end ? v.b : 2, L = [a, ...range(5, () => gcd(a, b))], x0 = 56, s = 54, y = 178, o = end ? 1 : at(0); range(6, (d) => { const X = x0 + s * d; math(g, d ? (d > 1 ? `x^${d}` : 'x') : '1', X, y + 18, { size: 14, c: 'soft', o }); g.line([[X - 20, y], [X + 20, y]], { c: 'soft', w: 2, o }); const k = end ? 1 : clamp(at(1) * 7 - d), n = Math.min(6, Math.floor(24 / L[d])); range(n, (i) => g.dot([X, y - 8 - 150 * ((i * L[d]) / 24) * 0.9], { c: L[d] === a && d === 0 ? 'blue' : 'yellow', r: 4.5, o: k })); math(g, `L_${d} = (${L[d]})`, X, 16, { size: 11.5, c: d ? 'yellow' : 'blue', o: k }); if (d < 5) link(g, [X + 4, 32], [X + s - 4, 32], { gap: 2, c: 'green', w: 2, o: end ? 1 : at(2), upto: end ? 1 : clamp(at(2) * 5 - d) }); });
      if (end) { rowC(g, 0.6, `L_1 = (${a}, ${b}) = (${L[1]})`, 1, 'yellow', 18); return; } rowC(g, 0, 'L_0 \\subseteq L_1 \\subseteq \\cdots \\subseteq L_N = L_{N+1} = \\cdots', at(2), 'green', 16); rowC(g, 1.1, 'J\\text{: finitely many polynomials, for }L_0, \\dots, L_N', at(3), 'ink', 15); rowC(g, 2.2, 'f \\in I,\\ f \\notin J\\text{ of least degree}', at(4) * (1 - at(5)), 'yellow', 16); rowC(g, 2.2, 'f - g \\in I\\text{ has smaller degree} \\Rightarrow f \\in J', at(5), 'red', 16);
    },
  },
  10.2: {
    title: 'What stays Noetherian and what does not',
    beats: [
      { say: 'The point $(a, b)$ stands for $x^ay^b$. The ideal $(x^2y,\\ xy^3)$ of $F[x, y]$ contains all monomials to the right of and above a generator.' },
      { say: 'A quotient $R/I$ of a Noetherian ring is Noetherian: its ideals are the ideals of $R$ that contain $I$. The same for $S^{-1}R$: an ideal there is generated by the elements of $R$ in it.' },
      { say: 'With infinitely many variables it fails: $(x_1) \\subset (x_1, x_2) \\subset (x_1, x_2, x_3) \\subset \\cdots$ never stops.' },
      { say: 'This ring lies in its field of fractions, and a field is Noetherian. So a ring inside a Noetherian ring need not be Noetherian.' },
      { say: 'Even inside $F[x, y]$: take the ring of all polynomials whose monomials are $1$ or contain $x$. There $y$ is missing.' },
      { say: 'In it, $x, xy, xy^2, xy^3, \\dots$ generate an ideal. None of them comes from the earlier ones: $xy^2$ would need the factor $y$. So the ring is not Noetherian.' },
      { say: 'How many generators has $(x, y)^n$? No monomial of degree $n$ can be left out. Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 1, 6, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 230, W = { align: 'left', size: 15 }; if (end) { const G = range(v.n + 1, (i) => [v.n - i, i]); stair(g, G, { n: 6, cols: ['yellow'] }); math(g, `(x, y)^{${v.n}}`, X, 50, { ...W, size: 18 }); math(g, `${v.n + 1}\\text{ generators}`, X, 90, { ...W, size: 17, c: 'yellow' }); rowC(g, 0.6, `x^{${v.n}},\\ x^{${v.n - 1}}y,\\ \\dots,\\ y^{${v.n}}`, 1, 'yellow', 17); return; }
      if (at(4)) { const o = at(4), P = stair(g, range(7, (b) => [1, b]), { o, n: 6, cols: ['blue'], go: () => 0 }); range(7, (a) => range(7, (b) => { if (a || !b) g.dot(P(a, b), { c: 'blue', r: 5, o }); else { g.dot(P(0, b), { c: 'red', r: 5, ring: true, w: 2, o }); } })); range(7, (b) => { g.circle(P(1, b), 9, { c: 'yellow', w: 2.5, o: clamp(at(5) * 8 - b) }); }); math(g, 'y, y^2, y^3, \\dots', X, 50, { ...W, c: 'red', o }); math(g, '\\text{are missing}', X, 74, { ...W, c: 'red', o }); math(g, 'x, xy, xy^2, \\dots', X, 114, { ...W, c: 'yellow', o: at(5) }); math(g, '\\text{all are needed}', X, 138, { ...W, c: 'yellow', o: at(5) }); rowC(g, 0.6, '\\text{a subring of }F[x, y]\\text{, not Noetherian}', at(5), 'red', 17); return; }
      const o = at(0), k = at(2); stair(g, [[2, 1], [1, 3]], { o: o * (k ? 1 - k : 1), go: (i) => clamp(at(0) * 3 - i - 0.5) }); if (k) range(6, (i) => { const u = clamp(k * 7 - i); g.circle([112, 108], 16 + 16 * i, { c: HUES[i], w: 2.2, o: u }); math(g, `x_${i + 1}`, 112 + (16 * i + 8) * (i ? 1 : 0), 108, { size: 11.5, c: HUES[i], o: u }); }); math(g, '(x^2y,\\ xy^3)', X, 44, { ...W, size: 17, c: 'yellow', o }); math(g, 'R/I,\\quad S^{-1}R,\\quad R[x]', X, 84, { ...W, c: 'green', o: at(1) }); math(g, '\\text{stay Noetherian}', X, 108, { ...W, c: 'green', o: at(1) }); rowC(g, 0, 'F[x_1, x_2, x_3, \\dots]\\text{ is not Noetherian}', at(2), 'red', 17); rowC(g, 1.2, 'F[x_1, x_2, \\dots] \\subset F(x_1, x_2, \\dots)\\text{, a field}', at(3), 'yellow', 16);
    }, fade: [4],
  },
  10.3: {
    title: 'Dividing when there are two variables',
    beats: [
      { say: 'To divide polynomials in $x$ and $y$ we must know which monomial is the largest. In the lexicographic order the power of $x$ counts first, then that of $y$: $x > y^5$.' },
      { say: 'In the graded order the total degree counts first: $y^5 > x$. Both orders are good: $1$ is smallest, multiplying keeps the order, and nothing falls for ever.' },
      { say: 'Now divide $f = x^2y + xy^2 + y^2$ by $g_1 = xy - 1$ and $g_2 = y^2 - 1$, lexicographic. The largest monomial $x^2y$ is divisible by $xy$: subtract $x g_1$. What is left is $xy^2 + x + y^2$.' },
      { say: '$xy^2 = y \\cdot xy$: subtract $y g_1$, and $x + y^2 + y$ is left. $x$ is divisible by neither leading monomial. It goes to the remainder.' },
      { say: '$y^2$: subtract $g_2$. What is left is $y + 1$, and it goes to the remainder. So $r = x + y + 1$. No monomial of $r$ can be divided.' },
      { say: 'But if we use $g_2$ first, the remainder is $2x + 1$. So with two divisors the remainder depends on the way. That is bad: $f - r$ always lies in $I = (g_1, g_2)$, but $r \\ne 0$ says nothing.' },
      { say: 'Choose a monomial. All larger ones are coloured.' },
    ],
    controls: [slider('a', 'power of $x$', 0, 6, 1, 2), slider('b', 'power of $y$', 0, 6, 1, 3), slider('k', 'order', 0, 1, 1, 0, (k) => (k ? 'graded' : 'lex'))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 230, W = { align: 'left', size: 15 }; if (end || !at(2)) { const [a, b] = end ? [v.a, v.b] : [1, 0], gr = end ? v.k : at(1) > 0, o = end ? 1 : at(0), P = stair(g, [], { o }), big = (p, q) => (gr ? p + q > a + b || (p + q === a + b && p > a) : p > a || (p === a && q > b)), t = end ? 1 : gr ? at(1) : at(0); range(7, (p) => range(7, (q) => { if (big(p, q)) g.dot(P(p, q), { c: 'yellow', r: 6, o: t }); })); g.dot(P(a, b), { c: 'blue', r: 8, o }); if (!end) g.circle(P(0, 5), 11, { c: 'pink', w: 2.5, o }); math(g, mono(a, b), X, 50, { ...W, size: 19, c: 'blue', o }); math(g, gr ? '\\text{graded}' : '\\text{lexicographic}', X, 84, { ...W, o }); rowC(g, 0.5, end ? '\\text{yellow: larger}' : gr ? 'y^5 > x' : 'x > y^5', o, gr && !end ? 'pink' : 'yellow', 18); return; }
      const o = at(2), P = stair(g, [[1, 1], [0, 2]], { o, n: 4, m: 5, s: 30 }), step = at(5) ? 4 : at(4) ? 3 : at(3) ? 2 : 1, T = [null, [[1, 2], [1, 0], [0, 2]], [[1, 0], [0, 2], [0, 1]], [[1, 0], [0, 1], [0, 0]], [[1, 0], [0, 0]]][step]; T.forEach(([a, b]) => g.circle(P(a, b), 12, { c: 'red', w: 3, o: at(step + 1) })); if (step === 1) g.circle(P(2, 1), 12, { c: 'red', w: 2, o: 0.6 * (1 - at(2)) }); math(g, 'g_1 = xy - 1', X, 30, { ...W, c: 'blue', o }); math(g, 'g_2 = y^2 - 1', X, 54, { ...W, c: 'yellow', o }); [['f - xg_1 = xy^2 + x + y^2', 2], ['f - (x + y)g_1 = x + y^2 + y', 3], ['r = x + y + 1', 4]].forEach(([s, i], k) => math(g, s, X - 18, 94 + 28 * k, { ...W, size: 13.5, c: k === 2 ? 'green' : 'ink', o: at(i) })); rowC(g, 0, 'g_1\\text{ first: }r = x + y + 1', at(4), 'green', 17); rowC(g, 1.2, 'g_2\\text{ first: }r = 2x + 1', at(5), 'red', 17);
    }, fade: [1, 2],
  },
};
void ease; void lerp; void node; void pt; void word;
