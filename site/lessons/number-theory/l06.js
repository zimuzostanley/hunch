// Chapter 6, first part: algebraic integers, norm and trace, units, integral bases, discriminants.
import { boxes, chooser, clamp, factor, hud, link, math, mod, nline, notes, pm, range, slider, vis, word } from './lib.js';
/** Points a e1 + b e2 inside a box; e1, e2 in pixels, y upwards. look(a, b) as in plane. Returns the place of (a, b). */
export const lat = (g, c, e1, e2, { box = [8, 8, 392, 210], n = 12, r = 3, o = 1, look, col = 'soft' } = {}) => { hud(g); const P = (a, b) => [c[0] + a * e1[0] + b * e2[0], c[1] - a * e1[1] - b * e2[1]]; if (o <= 0) return P; for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const p = P(a, b); if (p[0] < box[0] || p[0] > box[2] || p[1] < box[1] || p[1] > box[3]) continue; const l = look?.(a, b) ?? {}; if (l.o === 0) continue; g.dot(p, { c: l.c ?? col, r: l.r ?? r, o: o * (l.o ?? 0.7) }); } return P; };
const GOLD = (1 + Math.sqrt(5)) / 2, fib = (k) => { let [a, b] = [1, 0]; for (let i = 0; i < k; i++) [a, b] = [b, a + b]; return [a, b]; }, lin = (a, b, x) => (!b ? `${a}` : !a ? `${b === 1 ? '' : b === -1 ? '-' : b}${x}` : `${a}${pm(b, x)}`), sqPart = (n) => factor(Math.abs(n)).reduce((s, [p, k]) => s * p ** Math.floor(k / 2), 1);

export default {
  6: {
    title: 'When is a number an integer',
    beats: [
      { say: 'Take the number $\\varphi = \\frac{1 + \\sqrt5}2$, the golden ratio (here $\\varphi$ is not Euler\'s function). It satisfies $\\varphi^2 = \\varphi + 1$. So $\\varphi^3 = 2\\varphi + 1$, $\\varphi^4 = 3\\varphi + 2$, and so on.' },
      { say: 'Draw $a + b\\varphi$ as the point $(a, b)$. Every power of $\\varphi$ is a point with whole $a$ and $b$. We never leave this grid.' },
      { say: 'Compare $\\frac12$. Its powers $\\frac12, \\frac14, \\frac18, \\dots$ need finer and finer steps. No fixed step is enough.' },
      { say: 'A number is algebraic if it is a root of a polynomial with rational coefficients. The one of least degree with leading coefficient $1$ is its minimal polynomial.' },
      { say: 'If the minimal polynomial has only whole coefficients, the number is called an algebraic integer. $\\varphi$ is one, $\\frac12$ is not.' },
      { say: 'So a denominator proves nothing: $\\frac{1 + \\sqrt5}2$ is an integer, but $\\frac{1 + \\sqrt3}2$ is not. Only the minimal polynomial decides.' },
      { say: 'Choose $a$ and $d$ and look at $\\frac{a + \\sqrt d}2$.' },
    ],
    controls: [slider('a', '$a$', 0, 5, 1, 1), chooser('d', '$d$', [-7, -5, -3, -2, 2, 3, 5, 6, 7, 10, 13], 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const d = [-7, -5, -3, -2, 2, 3, 5, 6, 7, 10, 13][Math.round(v.d)], a = v.a, c = a * a - d, ok = c % 4 === 0; math(g, `\\alpha = \\frac{${a ? `${a} + ` : ''}\\sqrt{${d}}}2`, 200, 54, { size: 24 }); const k = c % 4 === 0 ? pm(c / 4) : c % 2 === 0 ? ` ${c < 0 ? '-' : '+'} \\frac{${Math.abs(c) / 2}}2` : ` ${c < 0 ? '-' : '+'} \\frac{${Math.abs(c)}}4`; math(g, `x^2${pm(-a, 'x')}${k}`, 200, 126, { size: 23, c: ok ? 'yellow' : 'red' }); math(g, ok ? '\\text{an algebraic integer}' : '\\text{not an algebraic integer}', 200, 190, { size: 20, c: ok ? 'yellow' : 'red' }); return; }
      const o = vis(at, 0, 2), P = lat(g, [70, 178], [40, 0], [0, 30], { o, box: [40, 14, 380, 190] }), l = range(6, (k) => fib(k)); if (o > 0) l.forEach(([a, b], k) => { const q = at(0) * 6 - k, p = P(a, b); if (p[1] < 14) return; g.dot(p, { c: 'yellow', r: 6, o: o * clamp(q) }); math(g, k ? (k > 1 ? `\\varphi^${k}` : '\\varphi') : '1', p[0] + 20, p[1] - 10, { size: 17, c: 'yellow', o: o * clamp(q) }); if (k && at(1) > 0) link(g, P(...l[k - 1]), p, { gap: 8, c: 'blue', bend: 8, o: o * clamp(at(1) * 6 - k + 1) }); });
      notes(g, at, [[0, '\\varphi^2 = \\varphi + 1', 'yellow', 2, 0], [1, 'a + b\\varphi,\\quad a, b \\in \\mathbb Z', 'blue', 2, 1]], { y: 226, dy: 32, size: 19 });
      const o2 = vis(at, 2, 3); if (o2 > 0) range(5).forEach((k) => { const y = 40 + 38 * k, q = clamp(at(2) * 5 - k); g.line([[40, y], [360, y]], { c: 'soft', w: 1.5, o: o2 * q }); range(2 ** k + 1).forEach((j) => g.line([[40 + (320 * j) / 2 ** k, y - 6], [40 + (320 * j) / 2 ** k, y + 6]], { c: 'soft', w: 1.5, o: o2 * q })); g.dot([40 + 320 / 2 ** k, y], { c: 'pink', r: 5, o: o2 * q }); });
      notes(g, at, [[3, '\\varphi:\\quad x^2 - x - 1', 'yellow', undefined, 0], [3, '\\tfrac12:\\quad x - \\tfrac12', 'pink', undefined, 1], [4, '\\text{whole coefficients} \\iff \\text{integer}', 'green', undefined, 2], [5, '\\tfrac{1 + \\sqrt3}2:\\quad x^2 - x - \\tfrac12', 'red', undefined, 3]], { y: 54, dy: 54, size: 21 });
    }, fade: [2, 3],
  },
  6.1: {
    title: 'Three descriptions of the same thing',
    beats: [
      { say: 'Let $\\alpha^3 = 2\\alpha^2 - \\alpha + 5$, a relation with whole coefficients and leading coefficient $1$. Then every higher power can be replaced by lower ones.' },
      { say: 'So all powers are whole combinations of $1, \\alpha, \\alpha^2$. We write $\\mathbb Z[\\alpha]$ for the numbers reached so. It is finitely generated: three numbers are enough.' },
      { say: 'Conversely, let $\\mathbb Z[\\alpha]$ be made from finitely many numbers $g_1, \\dots, g_n$. Then $\\alpha g_i$ is again a whole combination of them. The coefficients form a whole matrix $M$.' },
      { say: 'In short $\\alpha g = Mg$ for the column $g \\ne 0$. So $\\alpha$ is an eigenvalue of $M$, and $\\det(xI - M)$ has the root $\\alpha$.' },
      { say: 'This determinant is $x^n + \\cdots$ with whole coefficients. So some monic whole polynomial has the root $\\alpha$.' },
      { say: 'The minimal polynomial divides it. By Gauss\'s lemma a monic rational factor of a monic whole polynomial is whole. So all three descriptions agree.' },
      { say: 'Choose $\\alpha^2 = s\\alpha + t$ and see the powers.' },
    ],
    controls: [slider('s', '$s$', -3, 3, 1, 1), slider('t', '$t$', -5, 5, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { math(g, `\\alpha^2 = ${lin(v.t, v.s, '\\alpha')}`, 200, 30, { size: 21, c: 'yellow' }); let [a, b] = [0, 1]; range(6).forEach((k) => { [a, b] = [b * v.t, a + b * v.s]; math(g, `\\alpha^${k + 2} = ${lin(a + 0, b + 0, '\\alpha')}`, 200, 72 + 34 * k, { size: 19 }); }); return; }
      const o = vis(at, 0, 2), rows = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [5, -1, 2], [10, 3, 3], [15, 7, 9]]; if (o > 0) { ['1', '\\alpha', '\\alpha^2'].forEach((s, j) => math(g, s, 172 + 60 * j, 22, { size: 18, c: 'blue', o })); rows.forEach((r, i) => { const q = clamp(at(0) * 6 - i); math(g, i ? (i > 1 ? `\\alpha^${i}` : '\\alpha') : '1', 100, 50 + 30 * i, { size: 18, c: i > 2 ? 'yellow' : 'ink', o: o * q }); boxes(g, [r.map((x) => String(x).replace('-', '−'))], { x: 142, y: 36 + 30 * i, w: 60, h: 28, size: 17, o: o * q, look: () => ({ c: i > 2 ? 'yellow' : 'soft', fill: 0.2 }) }); }); }
      notes(g, at, [[1, '\\mathbb Z[\\alpha] = \\{a + b\\alpha + c\\alpha^2\\}', 'green', 2]], { y: 252, size: 20 }); const o2 = at(2); if (o2 > 0) { math(g, '\\alpha \\begin{pmatrix} g_1 \\\\ \\vdots \\\\ g_n \\end{pmatrix} = M \\begin{pmatrix} g_1 \\\\ \\vdots \\\\ g_n \\end{pmatrix}', 200, 62, { size: 20, o: o2 }); }
      notes(g, at, [[3, '\\det(\\alpha I - M) = 0', 'pink', undefined, 0], [4, '\\det(xI - M) = x^n + c_{n-1}x^{n-1} + \\cdots + c_0', 'yellow', undefined, 1], [5, '\\text{minimal polynomial divides it: whole}', 'green', undefined, 2]], { y: 142, dy: 48, size: 19 });
    }, fade: [2],
  },
  6.2: {
    title: 'Sums and products are integers too',
    beats: [
      { say: 'Is $\\theta = \\sqrt2 + \\sqrt3$ an algebraic integer? Look at the grid made from $1, \\sqrt2, \\sqrt3, \\sqrt6$.' },
      { say: 'Multiply each of the four by $\\theta$: $\\theta \\cdot \\sqrt2 = 2 + \\sqrt6$, and so on. Each result lies on the grid. So we get a whole matrix.' },
      { say: 'Its polynomial $\\det(xI - M) = x^4 - 10x^2 + 1$ has the root $\\theta$. So $\\theta$ is an integer.' },
      { say: 'The same works for all algebraic integers $\\alpha$ and $\\beta$: use the grid of all products $\\alpha^i\\beta^j$. Multiplying by $\\alpha \\pm \\beta$ or $\\alpha\\beta$ never leaves it. So the algebraic integers form a ring.' },
      { say: 'Which rational numbers are among them? The minimal polynomial of $\\frac ab$ is $x - \\frac ab$. It is whole only if $\\frac ab$ is whole. So nothing new appears in $\\mathbb Q$.' },
      { say: 'This is a strong tool: a sum of roots of unity is an integer. If such a sum turns out to be rational, it must be a whole number.' },
      { say: 'Choose $a$ and $b$: the polynomial of $\\sqrt a + \\sqrt b$.' },
    ],
    controls: [slider('a', '$a$', 2, 11, 1, 2), slider('b', '$b$', 2, 11, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { a, b } = v; math(g, `\\theta = \\sqrt{${a}} + \\sqrt{${b}}`, 200, 44, { size: 22 }); math(g, `\\theta^2 = ${a + b} + 2\\sqrt{${a * b}}`, 200, 96, { size: 20, c: 'blue' }); math(g, `(\\theta^2 - ${a + b})^2 = ${4 * a * b}`, 200, 146, { size: 20, c: 'blue' }); math(g, `x^4 - ${2 * (a + b)}x^2${pm((a - b) ** 2)}`, 200, 202, { size: 23, c: 'yellow' }); return; }
      const o = vis(at, 0, 3), M = [[0, 1, 1, 0], [2, 0, 0, 1], [3, 0, 0, 1], [0, 3, 2, 0]], N = ['1', '\\sqrt2', '\\sqrt3', '\\sqrt6']; if (o > 0) { N.forEach((s, j) => { math(g, s, 182 + 48 * j, 24, { size: 18, c: 'blue', o: o * clamp(at(0) * 4 - j) }); math(g, `\\theta \\cdot ${s}`, 104, 60 + 38 * j, { size: 18, c: 'yellow', o: o * clamp(at(1) * 4 - j) }); }); M.forEach((r, i) => boxes(g, [r], { x: 158, y: 42 + 38 * i, w: 48, h: 36, size: 18, o: o * clamp(at(1) * 4 - i), look: (_, j) => ({ c: r[j] ? 'yellow' : 'soft', fill: r[j] ? 0.35 : 0.08 }) })); }
      notes(g, at, [[0, '\\theta = \\sqrt2 + \\sqrt3', 'ink', 3, 0], [2, '\\det(xI - M) = x^4 - 10x^2 + 1', 'green', 3, 1]], { y: 222, dy: 36, size: 19 });
      const o2 = vis(at, 3, 4); if (o2 > 0) { range(5).forEach((i) => range(4).forEach((j) => { math(g, `${i || j ? '' : '1'}${i ? `\\alpha${i > 1 ? `^${i}` : ''}` : ''}${j ? `\\beta${j > 1 ? `^${j}` : ''}` : ''}`, 80 + 60 * i, 170 - 44 * j, { size: 18, o: o2 * clamp(at(3) * 6 - i) }); })); }
      notes(g, at, [[3, '\\alpha \\pm \\beta,\\ \\alpha\\beta:\\ \\text{integers}', 'yellow', 4, 4], [4, '\\tfrac ab:\\quad x - \\tfrac ab', 'pink', undefined, 0], [4, '\\text{integer and rational} \\Rightarrow \\text{whole}', 'yellow', undefined, 1], [5, '\\zeta_1 + \\zeta_2 + \\cdots + \\zeta_k:\\ \\text{an integer}', 'green', undefined, 2]], { y: 64, dy: 45, size: 20 });
    }, fade: [3, 4],
  },
  6.3: {
    title: 'Norm and trace',
    beats: [
      { say: 'Multiply the grid $\\mathbb Z[\\sqrt2]$ by $\\alpha = 3 + \\sqrt2$. Then $1$ goes to $3 + \\sqrt2$ and $\\sqrt2$ goes to $2 + 3\\sqrt2$. The small square becomes a larger cell.' },
      { say: 'The area grows by the determinant (up to sign): $3 \\cdot 3 - 2 \\cdot 1 = 7$. This is the norm $N(\\alpha)$. The sum of the diagonal is the trace, $\\operatorname{Tr}(\\alpha) = 6$.' },
      { say: 'Another way: replace $\\sqrt2$ by $-\\sqrt2$. All rules of arithmetic survive, so $3 - \\sqrt2$ is called the conjugate. Product: $7$. Sum: $6$.' },
      { say: 'A field $K$ of degree $n$ has $n$ such embeddings $\\sigma_1, \\dots, \\sigma_n$ into $\\mathbb C$: a generator may go to each root of its minimal polynomial.' },
      { say: 'In a basis $\\alpha^i\\beta_j$ the matrix $M$ has $k$ equal blocks, each with the minimal polynomial $f$. Each root of $f$ is $\\sigma_i(\\alpha)$ for $k$ of the $\\sigma_i$. So $\\det(xI - M) = \\prod (x - \\sigma_i(\\alpha))$.' },
      { say: 'Compare coefficients: norm and trace are the product and the sum of the $\\sigma_i(\\alpha)$. So norms multiply and traces add. For an algebraic integer $f$ is whole, and so are both.' },
      { say: 'Choose $\\alpha = a + b\\sqrt d$.' },
    ],
    controls: [slider('a', '$a$', -4, 4, 1, 3), slider('b', '$b$', -3, 3, 1, 1), chooser('d', '$d$', [2, 3, 5, 6, 7], 0)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 3, b = end ? v.b : 1, d = end ? [2, 3, 5, 6, 7][Math.round(v.d)] : 2, s = end ? 7.5 : 27, c = end ? [120, 120] : [46, 176], big = [[0, 0], [a, b], [a + d * b, a + b], [d * b, a]], o = end ? 1 : 1 - during2(at(3)), P = lat(g, c, [s, 0], [0, s], { o, box: end ? [8, 10, 232, 230] : [10, 10, 240, 196], n: 30, r: end ? 1.6 : 2.5, look: () => ({ o: 0.45 }) });
      if (o > 0) { g.poly([[0, 0], [1, 0], [1, 1], [0, 1]].map((p) => P(...p)), { c: 'blue', fill: 0.6, w: 1.5, o }); const t = end ? 1 : at(0); const im = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([x, y], i) => P(x + (big[i][0] - x) * t, y + (big[i][1] - y) * t)); const inBox = im.every((p) => p[0] > 0 && p[0] < 246 && p[1] > 0 && p[1] < 240); if (inBox) g.poly(im, { c: 'yellow', fill: 0.22, w: 2.5, o }); else word(g, 'too large to draw', 120, 250, { size: 13, c: 'soft', o }); }
      if (end) { const N = a * a - d * b * b; math(g, `\\alpha = ${lin(a, b, `\\sqrt{${d}}`)}`, 312, 50, { size: 19 }); math(g, `\\begin{pmatrix} ${a} & ${d * b} \\\\ ${b} & ${a} \\end{pmatrix}`, 312, 102, { size: 18, c: 'soft' }); math(g, `N = ${N}`, 312, 160, { size: 21, c: 'yellow' }); math(g, `\\operatorname{Tr} = ${2 * a}`, 312, 198, { size: 21, c: 'pink' }); return; }
      notes(g, at, [[0, '\\begin{pmatrix} 3 & 2 \\\\ 1 & 3 \\end{pmatrix}', 'ink', 3, 0], [1, 'N(\\alpha) = 7', 'yellow', 3, 1.5], [1, '\\operatorname{Tr}(\\alpha) = 6', 'pink', 3, 2.4]], { x: 316, y: 56, dy: 42, size: 19 }); notes(g, at, [[2, '(3 + \\sqrt2)(3 - \\sqrt2) = 7', 'yellow', 3]], { y: 232, size: 19 });
      notes(g, at, [[3, 'K \\to \\mathbb C:\\quad \\sigma_1, \\dots, \\sigma_n', 'blue', undefined, 0], [4, '\\det(xI - M) = \\prod_i (x - \\sigma_i(\\alpha))', 'ink', undefined, 1], [5, 'N(\\alpha) = \\sigma_1(\\alpha) \\cdots \\sigma_n(\\alpha)', 'yellow', undefined, 2], [5, '\\operatorname{Tr}(\\alpha) = \\sigma_1(\\alpha) + \\cdots + \\sigma_n(\\alpha)', 'pink', undefined, 3], [5, 'N(\\alpha\\beta) = N(\\alpha)N(\\beta)', 'green', undefined, 4]], { y: 44, dy: 48, size: 20 });
    }, fade: [3],
  },
  6.4: {
    title: 'Units',
    beats: [
      { say: 'Let $\\mathcal O_K$ be the ring of all algebraic integers in $K$. A unit is a number in it whose inverse lies in it too. Example: $\\frac1{1 + \\sqrt2} = \\sqrt2 - 1$.' },
      { say: 'If $u$ is a unit, then $N(u)N(u^{-1}) = N(1) = 1$. Both norms are whole numbers, so $N(u) = \\pm 1$.' },
      { say: 'Conversely let $N(\\alpha) = \\pm 1$. Then $\\alpha$ times the product of its other conjugates is $\\pm 1$. That product is an algebraic integer, and it equals $\\pm\\alpha^{-1}$, which lies in $K$. So $\\alpha$ is a unit.' },
      { say: 'Draw $\\alpha = a + b\\sqrt2$ as the point $(\\alpha, \\alpha\')$ with its conjugate $\\alpha\'$. Then the norm is the product of the coordinates. Units lie on the curves $xy = \\pm 1$.' },
      { say: 'The powers of $1 + \\sqrt2$ run along these curves for ever. So there are infinitely many units here, and they are not roots of unity.' },
      { say: 'Choose $d$ and see the units of $\\mathbb Z[\\sqrt d]$ near $0$.' },
    ],
    controls: [chooser('d', '$d$', [2, 3, 5, 6, 7, 10], 0)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, d = end ? [2, 3, 5, 6, 7, 10][Math.round(v.d)] : 2, o = end ? 1 : at(3), w = Math.sqrt(d), s = 15, c = [130, 118];
      if (o > 0) { g.line([[12, c[1]], [248, c[1]]], { c: 'soft', w: 1.2, o: o * 0.7 }); g.line([[c[0], 8], [c[0], 228]], { c: 'soft', w: 1.2, o: o * 0.7 }); [[1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([i, j]) => g.line(range(40, (k) => { const x = Math.exp(-2.02 + 0.1036 * k); return [c[0] + i * s * x, c[1] - (j * s) / x]; }), { c: i === j ? 'yellow' : 'pink', w: 1.8, o: o * 0.8 })); let n = 0; for (let a = -40; a <= 40; a++) for (let b = -20; b <= 20; b++) { const x = c[0] + s * (a + b * w), y = c[1] - s * (a - b * w); if (x < 12 || x > 248 || y < 8 || y > 228) continue; const N = a * a - d * b * b, u = Math.abs(N) === 1; g.dot([x, y], { c: u ? (N > 0 ? 'yellow' : 'pink') : 'soft', r: u ? 6 : 2.2, o: o * (u ? 1 : 0.5) }); if (u) n++; } if (end) { let f = null; for (let b = 1; !f; b++) for (const N of [-1, 1]) { const a = Math.sqrt(d * b * b + N); if (!f && Number.isInteger(a)) f = [a, b, N]; } math(g, `\\mathbb Z[\\sqrt{${d}}]`, 320, 54, { size: 21 }); math(g, `u = ${lin(f[0], f[1], `\\sqrt{${d}}`)}`, 320, 106, { size: 18, c: f[2] > 0 ? 'yellow' : 'pink' }); math(g, `N(u) = ${f[2]}`, 320, 146, { size: 19, c: f[2] > 0 ? 'yellow' : 'pink' }); math(g, `\\pm 1, \\pm u, \\pm u^2, \\dots`, 320, 190, { size: 18, c: 'soft' }); void n; return; } }
      notes(g, at, [[0, '(1 + \\sqrt2)(\\sqrt2 - 1) = 1', 'ink', 3, 0], [1, 'u \\text{ unit} \\ \\Rightarrow\\ N(u) = \\pm 1', 'yellow', 3, 1], [2, 'N(\\alpha) = \\pm 1 \\ \\Rightarrow\\ \\alpha^{-1} = \\pm\\sigma_2(\\alpha) \\cdots \\sigma_n(\\alpha)', 'green', 3, 2]], { y: 64, dy: 58, size: 19 });
      notes(g, at, [[3, 'xy = 1', 'yellow', undefined, 0], [3, 'xy = -1', 'pink', undefined, 1], [4, 'u = 1 + \\sqrt2', 'pink', undefined, 2.3], [4, 'u^2 = 3 + 2\\sqrt2', 'yellow', undefined, 3.3], [4, 'u^3 = 7 + 5\\sqrt2', 'pink', undefined, 4.3]], { x: 322, y: 46, dy: 36, size: 17 });
    }, fade: [3],
  },
  6.5: {
    title: 'The integers of a field form a lattice',
    beats: [
      { say: 'We draw $a + b\\sqrt2$ as the point $(a + b\\sqrt2,\\ a - b\\sqrt2)$ again. The numbers of $\\mathbb Z[\\sqrt2]$ become a lattice. Its cell has the corners $0$, $1$, $\\sqrt2$, $1 + \\sqrt2$.' },
      { say: 'The area of the cell is $|1 \\cdot (-\\sqrt2) - \\sqrt2 \\cdot 1| = 2\\sqrt2$. The square of the determinant is $8$, a whole number. We call it the discriminant of the basis $1, \\sqrt2$.' },
      { say: 'In general: $\\det(\\sigma_i(\\omega_j))^2 = \\det(\\operatorname{Tr}(\\omega_i\\omega_j))$, whole for integers. It is not $0$: else some $\\gamma \\ne 0$ had trace $0$ with every $\\beta$, but $\\operatorname{Tr}(\\gamma\\gamma^{-1}) = n$.' },
      { say: 'Why is all of $\\mathcal O_K$ a lattice? Take a basis of integers with discriminant $D$, and let $\\gamma = \\sum c_j\\omega_j$ be an integer. All traces $\\operatorname{Tr}(\\gamma\\omega_i)$ are whole: equations for the $c_j$.' },
      { say: 'Solve these equations: the determinant is $D$, so each $c_j$ is a whole number divided by $D$. So $\\mathcal O_K$ lies between a grid and the grid with steps $\\frac1D$.' },
      { say: 'A group between two grids of rank $n$ is itself a grid of rank $n$. So $\\mathcal O_K$ has a basis with whole coefficients: an integral basis. Its discriminant $d_K$ belongs to the field.' },
      { say: 'Choose $d$ and see $\\mathcal O_K$ for $K = \\mathbb Q(\\sqrt d)$, $d < 0$, with a cell.' },
    ],
    controls: [chooser('d', '$d$', [-1, -2, -3, -5, -6, -7, -11], 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const d = [-1, -2, -3, -5, -6, -7, -11][Math.round(v.d)], h = mod(d, 4) === 1, w = Math.sqrt(-d), s = 40, e2 = h ? [s / 2, (s * w) / 2] : [0, s * w], P = lat(g, [150, 150], [s, 0], e2, { box: [10, 12, 290, 220], r: 4, n: 14 }); g.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { c: 'yellow', fill: 0.35, w: 2 }); math(g, h ? `\\omega = \\tfrac{1 + \\sqrt{${d}}}2` : `\\omega = \\sqrt{${d}}`, 345, 76, { size: 17 }); math(g, `d_K = ${h ? d : 4 * d}`, 345, 128, { size: 20, c: 'yellow' }); math(g, `\\text{cell: } \\tfrac12\\sqrt{${h ? -d : -4 * d}}`, 335, 176, { size: 16, c: 'soft' }); return; }
      const o = vis(at, 0, 2), s = 26, r2 = Math.SQRT2, P = lat(g, [130, 122], [s, s], [s * r2, -s * r2], { o, box: [10, 10, 250, 226], r: 3.5 }); if (o > 0) { g.line([[10, 122], [250, 122]], { c: 'soft', w: 1.2, o: o * 0.6 }); g.line([[130, 10], [130, 226]], { c: 'soft', w: 1.2, o: o * 0.6 }); g.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { c: 'yellow', fill: 0.3, w: 2.5, o }); math(g, '1', P(1, 0)[0] + 2, P(1, 0)[1] - 15, { size: 17, c: 'yellow', o }); math(g, '\\sqrt2', P(0, 1)[0] + 4, P(0, 1)[1] + 18, { size: 17, c: 'yellow', o }); }
      notes(g, at, [[0, '(\\alpha, \\alpha\')', 'ink', 2, 0], [1, '\\begin{vmatrix} 1 & \\sqrt2 \\\\ 1 & -\\sqrt2 \\end{vmatrix}^2 = 8', 'yellow', 2, 1.4]], { x: 324, y: 60, dy: 56, size: 18 });
      notes(g, at, [[2, '\\det(\\operatorname{Tr}(\\omega_i\\omega_j)) = D \\ne 0', 'yellow', 5, 0], [3, '\\operatorname{Tr}(\\gamma\\omega_i) = \\sum_j c_j \\operatorname{Tr}(\\omega_j\\omega_i)', 'blue', 5, 1], [3, '\\text{all whole}', 'green', 4, 2]].map((x) => [x[0], x[1], x[2], 4, x[4]]), { y: 62, dy: 60, size: 20 }); notes(g, at, [[4, 'c_j = \\frac{\\text{whole number}}D', 'green', 5]], { y: 236, size: 20 });
      const o2 = at(4); if (o2 > 0) { const Q = lat(g, [200, 110], [16, 0], [0, 16], { o: o2, box: [30, 20, 370, 200], r: 1.6, n: 20, look: () => ({ o: 0.5 }) }); void Q; lat(g, [200, 110], [32, 0], [16, 32], { o: o2, box: [30, 20, 370, 200], r: 4, look: () => ({ c: 'yellow', o: 1 }) }); lat(g, [200, 110], [64, 0], [0, 64], { o: o2, box: [30, 20, 370, 200], r: 7, look: () => ({ c: 'blue', o: 0.7 }) }); } notes(g, at, [[5, '\\mathcal O_K = \\mathbb Z\\omega_1 + \\cdots + \\mathbb Z\\omega_n', 'yellow']], { y: 236, size: 20 });
    }, fade: [2, 4],
  },
  6.6: {
    title: 'Index and discriminant',
    beats: [
      { say: 'In $\\mathbb Q(\\sqrt5)$ the ring $\\mathbb Z[\\sqrt5]$ (blue) is only a part of $\\mathcal O_K = \\mathbb Z[\\frac{1 + \\sqrt5}2]$. Every second point is missing: the index is $2$.' },
      { say: 'The blue cell is twice as large. The discriminant is the square of an area, so it is $4$ times as large: $20 = 2^2 \\cdot 5$.' },
      { say: 'In general, for $\\alpha$ of degree $n$: $\\operatorname{disc}(\\mathbb Z[\\alpha]) = m^2 d_K$ with the index $m = [\\mathcal O_K : \\mathbb Z[\\alpha]]$. And the left side is the discriminant of the minimal polynomial.' },
      { say: 'So a squarefree discriminant leaves only $m = 1$. Example: $x^3 - x - 1$ has the discriminant $-23$. So here $\\mathcal O_K = \\mathbb Z[\\alpha]$.' },
      { say: 'Dedekind\'s cubic $x^3 - x^2 - 2x - 8$ with root $\\theta$ has the discriminant $-2012 = 2^2 \\cdot (-503)$. And $\\eta = \\frac{\\theta^2 + \\theta}2$ is an integer: $\\eta^3 - 3\\eta^2 - 10\\eta - 8 = 0$. So $m = 2$.' },
      { say: 'Try another $\\alpha$. $\\theta^2 = \\theta + 2(\\eta - \\theta)$ and $\\eta^2 = 3\\eta + 2\\theta + 6$. So $\\alpha^2 - \\alpha \\in 2\\mathcal O_K$ for every $\\alpha$, and $\\mathbb Z[\\alpha]$ meets only $4$ of the $8$ classes mod $2$.' },
      { say: 'So $2$ divides every index, and $\\mathcal O_K = \\mathbb Z[\\alpha]$ never holds here. Choose a cubic $x^3 + px + q$ and split off the largest square.' },
    ],
    controls: [slider('p', '$p$', -6, 6, 1, -1), slider('q', '$q$', 1, 9, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { p, q } = v, D = -4 * p ** 3 - 27 * q * q, root = range(41, (i) => i - 20).some((x) => x ** 3 + p * x + q === 0); math(g, `x^3${pm(p, 'x')}${pm(q)}`, 200, 44, { size: 23 }); if (root) { math(g, '\\text{has a rational root: no cubic field}', 200, 110, { size: 19, c: 'red' }); return; } const s = sqPart(D); math(g, `-4p^3 - 27q^2 = ${D}`, 200, 98, { size: 20, c: 'soft' }); math(g, s > 1 ? `= ${s}^2 \\cdot (${D / (s * s)})` : '\\text{squarefree}', 200, 146, { size: 21, c: s > 1 ? 'pink' : 'yellow' }); math(g, s > 1 ? `\\text{the index divides } ${s}` : '\\mathcal O_K = \\mathbb Z[\\alpha]', 200, 200, { size: 21, c: s > 1 ? 'pink' : 'yellow' }); return; }
      const o = vis(at, 0, 2), w = Math.sqrt(5), s = 26; if (o > 0) { const box = [10, 10, 250, 222], c = [130, 116]; lat(g, c, [s, 0], [s / 2, (s * w) / 2], { o, box, r: 3.5, look: () => ({ c: 'yellow' }) }); const P = lat(g, c, [s, 0], [0, s * w], { o, box, r: 5.5, look: () => ({ c: 'blue', o: 0.9 }) }); g.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { c: 'blue', fill: 0.3, w: 2, o: o * at(1) }); const Q = (a, b) => [c[0] - 3 * s + a * s + (b * s) / 2, c[1] + s * w - (b * s * w) / 2]; g.poly([Q(0, 0), Q(1, 0), Q(1, 1), Q(0, 1)], { c: 'yellow', fill: 0.4, w: 2, o: o * at(1) }); }
      notes(g, at, [[0, '\\text{index } 2', 'ink', 2, 0], [1, '20 = 2^2 \\cdot 5', 'yellow', 2, 1]], { x: 322, y: 90, dy: 46, size: 20 });
      notes(g, at, [[2, '\\operatorname{disc}(\\mathbb Z[\\alpha]) = m^2 \\, d_K', 'yellow', undefined, 0], [3, 'x^3 - x - 1:\\quad -23,\\quad m = 1', 'green', undefined, 1], [4, 'x^3 - x^2 - 2x - 8:\\quad -2012 = 2^2 \\cdot (-503)', 'pink', undefined, 2], [4, '\\eta = \\tfrac{\\theta^2 + \\theta}2', 'pink', undefined, 2.9], [5, '\\alpha^2 - \\alpha \\in 2\\mathcal O_K \\ \\text{ for every } \\alpha', 'red', undefined, 3.9]], { y: 34, dy: 46, size: 19 }); const o3 = at(5); if (o3 > 0) ['0', '1', '\\alpha', '\\alpha + 1', '\\beta', '', '', ''].forEach((s, i) => { g.rect(28 + 43 * i, 240, 40, 30, { c: i < 4 ? 'yellow' : 'soft', fill: i < 4 ? 0.35 : 0.08, w: 1.4, o: o3 }); if (s && i < 4) math(g, s, 48 + 43 * i, 255, { size: 15, o: o3 }); });
    }, fade: [2],
  },
  6.7: {
    title: 'A discriminant is 0 or 1 mod 4',
    beats: [
      { say: 'The discriminants of fields that we have seen: $-4$, $-3$, $5$, $8$, $-23$, $-503$. Place them on four rows by their remainder mod $4$. Two rows stay empty.' },
      { say: 'Why? Write the determinant of $(\\sigma_i(\\omega_j))$ as a sum of products. Let $P$ be the sum of those with a plus, and $N$ of those with a minus. So $d_K = (P - N)^2$.' },
      { say: 'Now $(P - N)^2 = (P + N)^2 - 4PN$. That is the whole trick.' },
      { say: 'An embedding applied to $P$ and $N$ only shuffles the $\\sigma_i$. So it keeps both or exchanges them. So $P + N$ and $PN$ never change, and such numbers are rational.' },
      { say: 'They are also algebraic integers. A rational algebraic integer is whole. So $d_K$ is a square minus a multiple of $4$.' },
      { say: 'Squares are $0$ or $1$ mod $4$. So $d_K \\equiv 0$ or $1 \\pmod 4$. This is Stickelberger\'s theorem.' },
      { say: 'Choose a squarefree $d$: the discriminant of $\\mathbb Q(\\sqrt d)$.' },
    ],
    controls: [chooser('d', '$d$', [-11, -10, -7, -6, -5, -3, -2, -1, 2, 3, 5, 6, 7, 10, 11, 13], 10)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, D = [-23, -20, -15, -11, -8, -7, -4, -3, 5, 8, 12, 13, 17, 21], o = end ? 1 : vis(at, 0, 1), X = (x) => 200 + 7 * x, Y = (x) => 40 + 34 * mod(x, 4); if (o > 0) { range(4).forEach((i) => { g.line([[34, 40 + 34 * i], [378, 40 + 34 * i]], { c: 'soft', w: 1.2, o: o * 0.6 }); word(g, String(i), 20, 40 + 34 * i, { size: 15, c: i > 1 ? 'red' : 'yellow', o }); }); const list = end ? [] : D; list.forEach((x, i) => { const q = clamp(at(0) * D.length - i); g.dot([X(x), Y(x)], { c: 'yellow', r: 6, o: o * q }); word(g, String(x).replace('-', '−'), X(x), Y(x) - 15, { size: 12, o: o * q }); }); }
      if (end) { const d = [-11, -10, -7, -6, -5, -3, -2, -1, 2, 3, 5, 6, 7, 10, 11, 13][Math.round(v.d)], one = mod(d, 4) === 1, dk = one ? d : 4 * d, x = Math.max(-22, Math.min(24, dk)); g.dot([X(x), Y(dk)], { c: 'yellow', r: 8 }); math(g, `d = ${d} \\equiv ${mod(d, 4)} \\pmod 4`, 200, 194, { size: 20 }); math(g, one ? `d_K = d = ${dk}` : `d_K = 4d = ${dk}`, 200, 236, { size: 22, c: 'yellow' }); return; }
      notes(g, at, [[1, 'd_K = \\det(\\sigma_i(\\omega_j))^2 = (P - N)^2', 'ink', undefined, 0], [2, '(P - N)^2 = (P + N)^2 - 4PN', 'yellow', undefined, 1], [3, 'P + N,\\ PN \\in \\mathbb Q', 'blue', undefined, 2], [4, 'P + N,\\ PN \\in \\mathbb Z', 'green', undefined, 3], [5, 'd_K \\equiv 0, 1 \\pmod 4', 'yellow', undefined, 4]], { y: 28, dy: 36, size: 19 });
      const o2 = at(1), sw = at(3); if (o2 > 0) [['P', ['123', '231', '312'], 'blue'], ['N', ['132', '213', '321'], 'pink']].forEach(([s, L, c], i) => { math(g, s, 40, 214 + 42 * i, { size: 19, c, o: o2 }); L.forEach((q, j) => { const to = [1, 0, 2][j], x = 110 + 112 * j, y = 214 + 42 * i, tx = 110 + 112 * to, ty = 214 + 42 * (1 - i), a = sw * sw * (3 - 2 * sw), px = x + (tx - x) * a, py = y + (ty - y) * a; g.rect(px - 53, py - 16, 106, 32, { c, fill: 0.2, w: 1.4, o: o2 }); math(g, [...q].map((k, r) => `\\sigma_${k}(\\omega_${r + 1})`).join('').replace(/\((\\omega_\d)\)/g, '\\omega_$1'.replace('\\omega_$1', '$1')), px, py, { size: 14, o: o2 }); }); });
    }, fade: [1],
  },
};
function during2(x) { return clamp(x); }
void nline;
