// Chapter 13, first part: degrees, minimal polynomials, towers, ruler and compass.
import { HUES, RAD, clamp, gcd, hud, lerp, link, math, node, pt, range, rowC, slider, word } from './lib.js';
import { W, boxes } from './l12.js';
/** A line of TeX that is only drawn when it shows. */
export const say = (g, s, x, y, o, c = 'ink', size = 17, more = {}) => { if (o > 0) math(g, s, x, y, { o, c, size, ...more }); };
/** Integer combination as TeX: terms are [coefficient, name], the name '' for the constant. */
export const combo = (L) => L.filter(([a]) => a).map(([a, s], i) => `${a < 0 ? (i ? ' - ' : '-') : i ? ' + ' : ''}${Math.abs(a) === 1 && s ? '' : Math.abs(a)}${s}`).join('') || '0';
export const floorsUp = (g, x, L, { y = 178, h = 44, o = 1, size = 16 } = {}) => L.forEach(([s, a, c, d]) => { const i = L.findIndex((l) => l[0] === s), yy = y - h * i, q = a * o; if (q <= 0) return; math(g, s, x, yy, { size, c: c ?? 'ink', o: q }); if (i) { const b = L[i - 1][1]; g.line([[x, yy + 11], [x, yy + h - 12 + (b > 0 ? 0 : h)]], { c: 'soft', w: 2.5, o: q }); if (d) math(g, String(d), x + 14, yy + h / 2, { size: 14, c: 'yellow', o: q }); } });
const square = (n) => n > 0 && Number.isInteger(Math.sqrt(n)), core = (n) => { for (let d = Math.floor(Math.sqrt(n)); d > 1; d--) if (n % (d * d) === 0) return n / (d * d); return n; };

export default {
  13: {
    title: 'A field with one more number',
    beats: [
      { say: 'Take $\\mathbb Q$ and add one new number, $\\sqrt 2$. We want $+$, $-$, $\\cdot$ and $/$ to work. What is the smallest field that contains both? Call it $\\mathbb Q(\\sqrt 2)$.' },
      { say: 'It contains all $a + b\\sqrt 2$. Draw them as points $(a, b)$. Products stay inside, because $\\sqrt 2 \\cdot \\sqrt 2 = 2$: multiplying by $\\sqrt 2$ sends $(a, b)$ to $(2b, a)$.' },
      { say: 'Quotients stay inside as well: $\\frac{1}{a + b\\sqrt 2} = \\frac{a - b\\sqrt 2}{a^2 - 2b^2}$. The bottom is not $0$, because $\\sqrt 2$ is not a fraction. So these points are already the whole field.' },
      { say: 'So $1$ and $\\sqrt 2$ form a basis of $\\mathbb Q(\\sqrt 2)$ over $\\mathbb Q$. In general, let $K \\subseteq L$ be fields. Then $L$ is a vector space over $K$. Its dimension is the degree $[L : K]$.' },
      { say: '$[\\mathbb Q(\\sqrt 2) : \\mathbb Q] = 2$. $[\\mathbb C : \\mathbb R] = 2$, with basis $1, i$. $[\\mathbb R : \\mathbb Q]$ is infinite.' },
      { say: 'Choose $a$ and $b$. Pink is the number times $\\sqrt 2$.' },
    ],
    controls: [slider('a', '$a$', -3, 3, 1, 2), slider('b', '$b$', -2, 2, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, [a, b] = end ? [v.a, v.b] : [2, 1], s = 21, O = [112, 104], X = (p, q) => [O[0] + s * p, O[1] - s * q], o = end ? 1 : at(1), p = end ? 1 : clamp(at(1) * 2 - 1), n = a * a - 2 * b * b; g.line([X(-4.6, 0), X(4.8, 0)], { c: 'soft', w: 2, o: 1 }); range(9, (i) => g.dot(X(i - 4, 0), { c: 'blue', r: 4, o: end ? 1 : at(0) })); if (o) { g.line([X(0, -4), X(0, 4.2)], { c: 'soft', w: 2, o }); range(9, (i) => range(7, (j) => j !== 3 && g.dot(X(i - 4, j - 3), { c: 'soft', r: 2.5, o }))); link(g, O, X(a, b), { gap: 0, w: 3.5, c: 'yellow', o }); link(g, O, X(2 * b, a), { gap: 0, w: 3.5, c: 'pink', o: p }); math(g, '1', [X(1, 0)[0]][0], O[1] + 14, { size: 13, o }); math(g, '\\sqrt 2', O[0] - 14, X(0, 1)[1], { size: 13, o }); }
      say(g, '\\mathbb Q', O[0] + 112, O[1] - 12, end ? 0 : at(0) * (1 - at(1)), 'blue', 20); say(g, end ? combo([[a, ''], [b, '\\sqrt 2']]) : 'a + b\\sqrt 2', 306, 40, o, 'yellow', 19); say(g, `\\cdot\\sqrt 2:\\; ${end ? combo([[2 * b, ''], [a, '\\sqrt 2']]) : '2b + a\\sqrt 2'}`, 306, 78, p, 'pink', 17); const q = end ? 1 : at(2); say(g, end ? (n ? `\\text{inverse } \\frac{${combo([[a * Math.sign(n), ''], [-b * Math.sign(n), '\\sqrt 2']])}}{${Math.abs(n)}}` : '\\text{no inverse}') : '\\frac{a - b\\sqrt 2}{a^2 - 2b^2}', 306, 128, q, 'green', 19);
      if (end) { rowC(g, 0.8, `a^2 - 2b^2 = ${n}`, 1, 'green', 18); return; } rowC(g, 0, '[L : K] = \\dim_K L', at(3), 'yellow', 18); rowC(g, 1.2, '[\\mathbb Q(\\sqrt 2) : \\mathbb Q] = 2,\\quad [\\mathbb C : \\mathbb R] = 2,\\quad [\\mathbb R : \\mathbb Q] = \\infty', at(4), 'ink', 15);
    },
  },
  13.1: {
    title: 'The minimal polynomial',
    beats: [
      { say: 'Let $K \\subseteq L$ be fields and $\\alpha \\in L$. Put $\\alpha$ into polynomials: $f \\mapsto f(\\alpha)$ is a homomorphism $K[x] \\to L$. What is its kernel?' },
      { say: 'If the kernel is $0$, no polynomial has the root $\\alpha$. Then $\\alpha$ is called transcendental over $K$. Otherwise $\\alpha$ is algebraic, and the kernel is $(m)$ for one $m$ with leading coefficient $1$.' },
      { say: 'This $m$ is the minimal polynomial of $\\alpha$. The image lies in a field, so it has no zero divisors. So $(m)$ is prime and $m$ is irreducible.' },
      { say: 'Then $K[x]/(m)$ is a field (chapter 9). It is isomorphic to the image $K[\\alpha]$. So $K[\\alpha]$ is a field already: $K(\\alpha) = K[\\alpha] \\cong K[x]/(m)$.' },
      { say: 'Divide $f$ by $m$: only the remainder counts. So $1, \\alpha, \\dots, \\alpha^{n-1}$ is a basis, with $n = \\deg m$. So $[K(\\alpha) : K] = \\deg m$.' },
      { say: 'And $\\frac{1}{f(\\alpha)}$? If $f(\\alpha) \\ne 0$, then $\\gcd(f, m) = 1$, and Euclid gives $sf + tm = 1$. Put in $\\alpha$: $s(\\alpha)f(\\alpha) = 1$.' },
      { say: 'Let $\\alpha^3 = p\\alpha + q$. Each power is written in the basis $1, \\alpha, \\alpha^2$: one step to the right, and what falls out comes back as $p\\alpha + q$.' },
    ],
    controls: [slider('p', '$p$', -2, 3, 1, 1), slider('q', '$q$', -3, 3, 1, 1), slider('k', 'power', 0, 8, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const vecs = [[1, 0, 0]]; for (let i = 0; i < 9; i++) { const [a, b, c] = vecs.at(-1); vecs.push([v.q * c + 0, a + v.p * c, b]); } const w = vecs[v.k], r = v.p ** 3 * 4 - 27 * v.q ** 2, root = range(9, (i) => i - 4).some((x) => x ** 3 === v.p * x + v.q); void r; ['1', '\\alpha', '\\alpha^2'].forEach((s, i) => { say(g, s, 90 + 110 * i, 30, 1, 'soft', 17); g.rect(50 + 110 * i, 46, 80, 50, { c: 'blue', w: 2, fill: w[i] ? 0.3 : 0.06 }); say(g, String(w[i]), 90 + 110 * i, 72, 1, 'ink', 22); }); link(g, [130, 118], [180, 118], { gap: 0, c: 'green', w: 2.5 }); link(g, [240, 118], [290, 118], { gap: 0, c: 'green', w: 2.5 }); link(g, [310, 104], [150, 104], { gap: 0, bend: 46, c: 'pink', w: 2.5 }); say(g, 'p\\alpha + q', 230, 166, 1, 'pink', 15); rowC(g, -0.5, `m = ${combo([[1, 'x^3'], [-v.p, 'x'], [-v.q, '']])}`, 1, root ? 'red' : 'yellow', 17); rowC(g, 0.6, `\\alpha^{${v.k}} = ${combo([[w[2], '\\alpha^2'], [w[1], '\\alpha'], [w[0], '']])}`, 1, 'ink', 18); rowC(g, 1.9, root ? 'm\\text{ has a rational root: no field}' : 'm\\text{ is irreducible: a field of degree }3', 1, root ? 'red' : 'green', 15); return; }
      const o = at(0); say(g, 'K[x]', 70, 70, o, 'blue', 22); say(g, 'L', 330, 70, o, 'ink', 22); link(g, [100, 70], [312, 70], { gap: 0, w: 3, o }); say(g, 'f \\mapsto f(\\alpha)', 206, 52, o, 'ink', 16); g.rect(38, 92, 64, 44, { c: 'red', w: 2, fill: 0.2, o: at(1) }); say(g, '(m)', 70, 114, at(1), 'red', 19); g.rect(298, 92, 64, 60, { c: 'yellow', w: 2, fill: 0.2, o: at(3) }); say(g, 'K(\\alpha)', 330, 122, at(3), 'yellow', 17); link(g, [102, 114], [298, 114], { gap: 6, c: 'soft', w: 2, dash: [5, 4], o: at(1) }); say(g, '0', 200, 128, at(1) * (1 - at(3)), 'red', 15); say(g, 'm\\text{ is irreducible}', 200, 156, at(2) * (1 - at(4)), 'pink', 17); range(4, (i) => { say(g, ['1', '\\alpha', '\\cdots', '\\alpha^{n-1}'][i], 92 + 72 * i, 176, at(4), 'green', 17); }); rowC(g, 0, 'K(\\alpha) \\cong K[x]/(m)', at(3), 'yellow', 18); rowC(g, 1.1, '[K(\\alpha) : K] = \\deg m', at(4), 'green', 17); rowC(g, 2.2, 'sf + tm = 1 \\;\\Rightarrow\\; s(\\alpha) = 1/f(\\alpha)', at(5), 'ink', 16);
    },
  },
  13.2: {
    title: 'Towers of fields',
    beats: [
      { say: 'Let $K \\subseteq M \\subseteq L$. Let $a_1, \\dots, a_m$ be a basis of $M$ over $K$, and $b_1, \\dots, b_n$ a basis of $L$ over $M$. What is $[L : K]$?' },
      { say: 'Every $z \\in L$ is $\\sum_j z_jb_j$ with $z_j \\in M$: one number $z_j$ for each column.' },
      { say: 'Each $z_j$ is $\\sum_i k_{ij}a_i$ with $k_{ij} \\in K$. So $z = \\sum k_{ij}\\,a_ib_j$. The products $a_ib_j$ generate $L$ over $K$.' },
      { say: 'Are they independent? Let $\\sum k_{ij}a_ib_j = 0$. The $b_j$ are independent over $M$, so in each column $\\sum_i k_{ij}a_i = 0$. The $a_i$ are independent over $K$, so all $k_{ij} = 0$.' },
      { say: 'So $[L : K] = [L : M] \\cdot [M : K]$: the tower law. The degree of a middle field always divides the degree of the big one.' },
      { say: 'An example: is $\\sqrt 2 \\in \\mathbb Q(\\sqrt[3]2)$? Then a field of degree $2$ would lie inside one of degree $3$. But $2$ does not divide $3$. So no.' },
      { say: 'Choose the two degrees.' },
    ],
    controls: [slider('m', '$[M : K]$', 1, 4, 1, 2), slider('n', '$[L : M]$', 1, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [m, n] = end ? [v.m, v.n] : [2, 3], s = 38, x0 = 96, y0 = 44; floorsUp(g, 36, [['K', 1], ['M', 1, 'blue', m], ['L', 1, 'yellow', n]], { y: 172, h: 62, o: end ? 1 : at(0), size: 19 });
      range(n, (j) => { say(g, `b_${j + 1}`, x0 + s * (j + 0.5), y0 - 14, end ? 1 : at(0), 'yellow', 15); g.rect(x0 + s * j + 1, y0, s - 3, s * m, { c: 'yellow', w: 2, fill: 0.1, o: end ? 1 : at(1) }); }); range(m, (i) => say(g, `a_${i + 1}`, x0 - 16, y0 + s * (i + 0.5), end ? 1 : at(0), 'blue', 15)); range(m, (i) => range(n, (j) => { const q = end ? 1 : clamp(at(2) * (m * n + 1) - (i * n + j)); g.rect(x0 + s * j + 4, y0 + s * i + 3, s - 9, s - 7, { c: HUES[(i * n + j) % HUES.length], w: 1.5, fill: 0.35, o: q }); if (!end) say(g, at(3) > 0.5 ? '0' : `k_{${i + 1}${j + 1}}`, x0 + s * (j + 0.5), y0 + s * (i + 0.5), q * (at(3) > 0 && at(3) < 1 ? Math.abs(2 * at(3) - 1) : 1), 'ink', 13); }));
      if (!end) { say(g, 'z = \\textstyle\\sum_j z_jb_j', 306, 60, at(1), 'yellow', 17); say(g, 'z_j = \\textstyle\\sum_i k_{ij}a_i', 306, 100, at(2), 'blue', 17); } if (end) { rowC(g, 0.6, `[L : K] = ${n} \\cdot ${m} = ${m * n}`, 1, 'yellow', 21); return; } rowC(g, 0, '\\text{basis of }L\\text{ over }K\\text{: all }a_ib_j', at(3), 'green', 16); rowC(g, 1.1, '[L : K] = [L : M]\\,[M : K]', at(4), 'yellow', 19); rowC(g, 2.2, '2 \\nmid 3 \\;\\Rightarrow\\; \\sqrt 2 \\notin \\mathbb Q(\\sqrt[3]2)', at(5), 'pink', 16);
    },
  },
  13.3: {
    title: 'Finite means algebraic',
    beats: [
      { say: 'Let $[L : K] = n$ be finite, and $\\alpha \\in L$. The $n + 1$ elements $1, \\alpha, \\dots, \\alpha^n$ lie in a space of dimension $n$. So they are dependent.' },
      { say: 'A relation $c_0 + c_1\\alpha + \\cdots + c_n\\alpha^n = 0$ is a polynomial with the root $\\alpha$. So every element of a finite extension is algebraic.' },
      { say: 'Conversely, add algebraic elements $\\alpha_1, \\dots, \\alpha_r$ one by one. Each step has a finite degree. The tower law multiplies them. So $K(\\alpha_1, \\dots, \\alpha_r)$ is finite over $K$.' },
      { say: 'Now let $\\alpha, \\beta$ be algebraic. Then $K(\\alpha, \\beta)$ is finite. It contains $\\alpha + \\beta$, $\\alpha\\beta$ and $\\alpha/\\beta$. So these are algebraic too: the algebraic elements form a field.' },
      { say: 'But an algebraic extension can be infinite: all algebraic numbers together contain $\\sqrt[n]2$ for every $n$, so the degree is at least $n$ for every $n$.' },
      { say: 'And transcendental numbers? There are only countably many polynomials over $\\mathbb Q$, so most real numbers are transcendental. That $\\pi$ and $e$ are is true, but not proved here.' },
      { say: 'Let $\\alpha$ and $\\beta$ have the degrees $m$ and $n$. What do we know about $[K(\\alpha, \\beta) : K]$? It is a multiple of both, and at most $mn$.' },
    ],
    controls: [slider('m', '$m$', 1, 6, 1, 4), slider('n', '$n$', 1, 6, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { m, n } = v, l = (m * n) / gcd(m, n); range(m * n, (k) => { const on = (k + 1) % l === 0, i = k % 12, j = Math.floor(k / 12); g.rect(26 + 29.5 * i, 30 + 40 * j, 26, 30, { c: on ? 'yellow' : 'soft', w: on ? 2.5 : 1, fill: on ? 0.4 : 0.05 }); math(g, String(k + 1), 39 + 29.5 * i, 45 + 40 * j, { size: 14, c: on ? 'ink' : 'soft' }); }); rowC(g, 0, `\\text{multiples of lcm}(${m}, ${n}) = ${l}\\text{, up to }${m * n}`, 1, 'yellow', 17); rowC(g, 1.3, gcd(m, n) === 1 ? '\\text{only one value is possible}' : `\\text{at most ${m * n / l} values}`, 1, 'green', 16); return; }
      const o = at(0) * (1 - at(2)), n = 4; if (o) { range(n, (i) => g.rect(70 + 66 * i, 104, 58, 40, { c: 'soft', w: 2, fill: 0.08, o })); say(g, '\\text{dimension }n = 4', 200, 162, o, 'soft', 15); range(n + 1, (i) => node(g, i ? (i > 1 ? `\\alpha^${i}` : '\\alpha') : '1', [i < n ? 99 + 66 * i : 366, i < n ? 124 - 60 * (1 - at(0)) : 124 - 60 * (1 - at(0))], { r: 15, size: 14, c: i < n ? 'blue' : 'red', o })); say(g, 'c_0 + c_1\\alpha + \\cdots + c_n\\alpha^n = 0', 200, 50, at(1) * o, 'yellow', 19); }
      const q = at(2); if (q) { const L = [['K', 'soft'], ['K(\\alpha)', 'blue'], ['K(\\alpha, \\beta)', 'yellow']]; L.forEach(([s, c], i) => { const y = 176 - 62 * i, p = clamp(q * 3 - i); math(g, s, 90, y, { size: 18, c, o: p }); if (i) { g.line([[90, y + 14], [90, y + 48]], { c: 'soft', w: 2.5, o: p }); math(g, `\\le ${['', 'm', 'n'][i]}`, 118, y + 31, { size: 15, c, o: p }); } }); ['\\alpha + \\beta', '\\alpha\\beta', '\\alpha / \\beta'].forEach((s, i) => node(g, s, [210 + 66 * i, 52], { r: 26, size: 13, c: HUES[i + 1], o: at(3) })); say(g, '\\sqrt 2,\\ \\sqrt[3]2,\\ \\sqrt[4]2,\\ \\sqrt[5]2,\\ \\dots', 276, 116, at(4), 'pink', 17); say(g, '\\text{degrees }2, 3, 4, 5, \\dots', 276, 144, at(4), 'pink', 14); }
      rowC(g, 0, '\\text{finite} \\Rightarrow \\text{algebraic}', at(1), 'yellow', 17); rowC(g, 1.1, '\\text{finitely many algebraic generators} \\Rightarrow \\text{finite}', at(2), 'green', 16); rowC(g, 2.2, '\\pi, e\\text{: transcendental (not proved here)}', at(5), 'soft', 15);
    }, fade: [2],
  },
  13.4: {
    title: 'The degree of a sum',
    beats: [
      { say: 'Let $\\alpha = \\sqrt 2 + \\sqrt 3$. Which polynomial has this root? Square: $\\alpha^2 = 5 + 2\\sqrt 6$. One root is left.' },
      { say: 'Isolate it and square again: $(\\alpha^2 - 5)^2 = 24$, so $\\alpha^4 - 10\\alpha^2 + 1 = 0$. The four roots are $\\pm\\sqrt 2 \\pm \\sqrt 3$.' },
      { say: 'Is this the minimal polynomial? First: is $\\sqrt 3 = r + s\\sqrt 2$ possible? Square: $3 = r^2 + 2s^2 + 2rs\\sqrt 2$. So $r = 0$ or $s = 0$, and $\\frac 32$ or $3$ would be a square. No.' },
      { say: 'So $[\\mathbb Q(\\sqrt 2, \\sqrt 3) : \\mathbb Q] = 2 \\cdot 2 = 4$. And $\\frac 1\\alpha = \\sqrt 3 - \\sqrt 2$ lies in $\\mathbb Q(\\alpha)$. So both roots do, and $\\alpha$ has degree $4$.' },
      { say: 'Is the degree of a sum always the product? No: $\\sqrt[3]2 + \\omega\\sqrt[3]2 = -\\omega^2\\sqrt[3]2$, with $\\omega = e^{2\\pi i/3}$. Two numbers of degree $3$, and the sum has degree $3$ again.' },
      { say: 'When is $\\sqrt c \\in \\mathbb Q(\\sqrt a, \\sqrt b)$? The same trick with squares gives: exactly when $c$, $ac$, $bc$ or $abc$ is the square of a rational number.' },
      { say: 'Choose $a$, $b$ and $c$.' },
    ],
    controls: [slider('a', '$a$', 2, 12, 1, 2), slider('b', '$b$', 2, 15, 1, 6), slider('c', '$c$', 2, 30, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { a, b, c } = v, L = [['c', c], ['ac', a * c], ['bc', b * c], ['abc', a * b * c]], hit = L.filter(([, n]) => square(n)), one = square(a) ? 1 : 2, d = square(a) && square(b) ? 1 : one === 1 || square(b) || square(a * b) ? 2 : 4; L.forEach(([s, n], i) => { const on = square(n), y = 34 + 40 * i; g.rect(50, y - 16, 300, 32, { c: on ? 'yellow' : 'soft', w: on ? 2.5 : 1, fill: on ? 0.2 : 0.04 }); math(g, `${s} = ${n}`, 130, y, { size: 17, c: on ? 'yellow' : 'ink' }); math(g, on ? `= ${Math.sqrt(n)}^2` : '\\text{no square}', 278, y, { size: 16, c: on ? 'yellow' : 'soft' }); }); rowC(g, 0, `\\sqrt{${c}} ${hit.length ? '\\in' : '\\notin'} \\mathbb Q(\\sqrt{${a}}, \\sqrt{${b}})`, 1, hit.length ? 'green' : 'red', 19); rowC(g, 1.4, `[\\mathbb Q(\\sqrt{${a}}, \\sqrt{${b}}) : \\mathbb Q] = ${d}`, 1, 'soft', 16); return; }
      const p = 1 - at(4), X = (t) => 200 + 52 * t; if (p) { say(g, '\\alpha = \\sqrt 2 + \\sqrt 3', 200, 30, at(0) * p, 'yellow', 19); say(g, '\\alpha^2 = 5 + 2\\sqrt 6', 200, 62, at(0) * p, 'ink', 18); say(g, '(\\alpha^2 - 5)^2 = 24', 200, 94, at(1) * p, 'ink', 18); if (at(1)) { g.line([[24, 156], [376, 156]], { c: 'soft', w: 2, o: at(1) * p }); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([s, t], i) => { const x = X((s * Math.SQRT2 + t * Math.sqrt(3)) * at(1)); g.dot([x, 156], { c: HUES[i], r: 7, o: at(1) * p }); say(g, `${s > 0 ? '' : '-'}\\sqrt 2 ${t > 0 ? '+' : '-'} \\sqrt 3`, x + (i === 1 ? -28 : i === 2 ? 28 : 0), i === 1 || i === 2 ? 134 : 178, at(1) * p, HUES[i], 13); }); } }
      const q = at(4); if (q) { const O = [120, 104]; g.circle(O, 66, { c: 'soft', w: 1.5, o: q }); const P = range(3, (i) => pt(O, 66, 120 * i)); P.forEach((z, i) => link(g, O, z, { gap: 0, w: 3, c: HUES[i], o: i === 2 ? q * 0.4 : q })); const S = [P[0][0] + P[1][0] - O[0], P[0][1] + P[1][1] - O[1]]; link(g, O, S, { gap: 0, w: 4, c: 'pink', o: q }); g.line([P[0], S, P[1]], { c: 'soft', w: 1.5, dash: [4, 4], o: q }); say(g, '\\sqrt[3]2', P[0][0] + 20, P[0][1] + 12, q, 'blue', 15); say(g, '\\omega\\sqrt[3]2', P[1][0] - 30, P[1][1] - 8, q, 'yellow', 15); say(g, '-\\omega^2\\sqrt[3]2', 306, 62, q, 'pink', 18); say(g, '3\\text{ and }3\\text{ give }3', 306, 104, q, 'ink', 17); }
      rowC(g, 0, '\\sqrt 3 \\notin \\mathbb Q(\\sqrt 2)', at(2), 'green', 16); rowC(g, 1.1, '[\\mathbb Q(\\sqrt 2 + \\sqrt 3) : \\mathbb Q] = 4', at(3), 'yellow', 17); rowC(g, 2.2, '\\sqrt c \\in \\mathbb Q(\\sqrt a, \\sqrt b)\\text{: }c,\\ ac,\\ bc\\text{ or }abc\\text{ a square}', at(5), 'ink', 15);
    }, fade: [4],
  },
  13.5: {
    title: 'What ruler and compass can do',
    beats: [
      { say: 'Start with two points at distance $1$. Draw lines through points, and circles around a point through another. New points are where these meet. A length made this way is called constructible.' },
      { say: 'Sums and differences: mark lengths off on a line with the compass. Products: two parallel lines give $1 : a = b : ab$. Quotients in the same way.' },
      { say: 'So the constructible numbers form a field. It contains $\\mathbb Q$.' },
      { say: 'Square roots too. Draw a half circle over $a + 1$. The height $h$ where the two parts meet has $h^2 = a \\cdot 1$, by similar triangles. So $h = \\sqrt a$.' },
      { say: 'Can we get more? Let all coordinates so far lie in a field $K$. Two lines meet in a point with coordinates in $K$: a linear equation.' },
      { say: 'A circle and a line, or two circles: a quadratic equation over $K$. Its solutions lie in $K(\\sqrt d)$ with $d \\in K$. So one step gives square roots, and nothing else.' },
      { say: 'Choose $a$, and read off its root.' },
    ],
    controls: [slider('a', '$a$', 0.5, 9, 0.5, 4, (x) => String(x))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? 0 : at(3) ? 0 : 1, arc = end ? 1 : at(3) * (1 - at(4)); if (p) { const A = [160, 150], B = [240, 150], o = at(0) * (1 - at(1)); g.dot(A, { c: 'blue', r: 6, o }); g.dot(B, { c: 'blue', r: 6, o }); say(g, '1', 200, 164, o, 'ink', 15); g.line([[30, 150], [370, 150]], { c: 'soft', w: 2, o, upto: clamp(at(0) * 2) }); g.circle(A, 80, { c: 'green', w: 2, o: o * clamp(at(0) * 2 - 1) }); g.circle(B, 80, { c: 'green', w: 2, o: o * clamp(at(0) * 2 - 1) }); g.dot([200, 150 - 80 * Math.sin(60 * RAD)], { c: 'yellow', r: 6, o: o * clamp(at(0) * 2 - 1) }); }
      const q = end ? 0 : at(1) * (1 - at(3)); if (q) { const O = [40, 176], u = [1, 0], w = [Math.cos(38 * RAD), -Math.sin(38 * RAD)], P = (d, k) => [O[0] + d[0] * k, O[1] + d[1] * k]; g.line([O, P(u, 330)], { c: 'soft', w: 2, o: q }); g.line([O, P(w, 230)], { c: 'soft', w: 2, o: q }); const [one, a, b] = [60, 108, 116]; g.line([P(u, one), P(w, b)], { c: 'blue', w: 2.5, o: q }); g.line([P(u, a), P(w, (a * b) / one)], { c: 'pink', w: 2.5, o: q }); say(g, '1', O[0] + 34, 190, q, 'ink', 15); say(g, 'a', O[0] + a, 190, q, 'ink', 16); say(g, 'b', P(w, b)[0] - 12, P(w, b)[1] - 10, q, 'blue', 16); say(g, 'ab', P(w, (a * b) / one)[0] - 14, P(w, (a * b) / one)[1] - 10, q, 'pink', 17); say(g, '1 : a = b : ab', 300, 130, q, 'ink', 17); }
      if (arc) { const a = end ? v.a : 4, s = 300 / (a + 1) > 60 ? 60 : 300 / (a + 1), x0 = 200 - (s * (a + 1)) / 2, y0 = 178, h = Math.sqrt(a) * s, m = [x0 + (s * (a + 1)) / 2, y0]; g.line([[x0, y0], [x0 + s * (a + 1), y0]], { c: 'ink', w: 2.5, o: arc }); g.line(range(41, (i) => pt(m, (s * (a + 1)) / 2, 180 - 4.5 * i)), { c: 'green', w: 2.5, o: arc }); const F = [x0 + s * a, y0], T = [x0 + s * a, y0 - h]; g.line([F, T], { c: 'yellow', w: 4, o: arc }); g.line([[x0, y0], T, [x0 + s * (a + 1), y0]], { c: 'soft', w: 1.5, o: arc }); say(g, end ? String(a) : 'a', x0 + (s * a) / 2, y0 + 14, arc, 'ink', 16); say(g, '1', x0 + s * (a + 0.5), y0 + 14, arc, 'ink', 16); say(g, 'h', T[0] - 11, y0 - h / 2, arc, 'yellow', 16); if (end) { rowC(g, 0.7, `h = \\sqrt{${a}} ${Number.isInteger(Math.sqrt(a)) ? `= ${Math.sqrt(a)}` : `\\approx ${Math.sqrt(a).toFixed(3)}`}`, 1, 'yellow', 20); return; } }
      const r = end ? 0 : at(4); if (r) { g.line([[30, 60], [170, 150]], { c: 'blue', w: 2.5, o: r }); g.line([[30, 150], [170, 70]], { c: 'pink', w: 2.5, o: r }); g.dot([102.6, 106.9], { c: 'yellow', r: 6, o: r }); say(g, '\\text{in }K', 100, 176, r, 'yellow', 16); const c = [290, 106], t = at(5); g.circle(c, 50, { c: 'green', w: 2.5, o: t }); g.line([[218, 140], [374, 72]], { c: 'blue', w: 2.5, o: t }); [[336.4, 88.4], [246, 127.8]].forEach((z) => g.dot(z, { c: 'yellow', r: 6, o: t })); say(g, '\\text{in }K(\\sqrt d)', 290, 176, t, 'yellow', 16); }
      rowC(g, 0, '\\text{constructible numbers form a field}', at(2), 'green', 16); rowC(g, 1.1, 'a\\text{ constructible} \\Rightarrow \\sqrt a\\text{ constructible}', at(3), 'yellow', 16); rowC(g, 2.2, '\\text{one step: from }K\\text{ into }K(\\sqrt d)', at(5), 'pink', 16);
    }, fade: [1, 3, 4],
  },
  13.6: {
    title: 'Every step doubles, or does nothing',
    beats: [
      { say: 'Start with $K_0 = \\mathbb Q$. Each construction step leads from $K_i$ to $K_{i+1} = K_i(\\sqrt d)$. The degree of one step is $1$ or $2$.' },
      { say: 'The tower law multiplies the steps: after all steps $[K_s : \\mathbb Q]$ is a power of $2$.' },
      { say: 'Let $\\alpha$ be constructible. Then $\\mathbb Q \\subseteq \\mathbb Q(\\alpha) \\subseteq K_s$. So $[\\mathbb Q(\\alpha) : \\mathbb Q]$ divides a power of $2$. So the degree of $\\alpha$ is a power of $2$.' },
      { say: 'The other way: if $\\alpha$ lies in such a tower of square roots, we can construct it, because we can construct square roots.' },
      { say: 'But the degree alone is not enough. There are numbers of degree $4$ with no field of degree $2$ below them: then there is no tower. Chapter 15 finds such a quartic.' },
      { say: 'Each new root adds a floor: $\\sqrt 2$, $\\sqrt{2 + \\sqrt 2}$ and so on. These are $2\\cos\\frac{\\pi}{4}$, $2\\cos\\frac{\\pi}{8}$, and so on. Choose the number of floors.' },
    ],
    controls: [slider('n', 'floors', 1, 4, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 3, h = 40, y0 = 176, shown = (i) => (end ? (i <= n ? 1 : 0) : clamp(at(0) * 4 - i)); range(n + 1, (i) => { const y = y0 - h * i, o = shown(i); if (o <= 0) return; g.rect(34 + 10 * i, y - 15, 150 - 20 * i, 30, { c: HUES[i], w: 2, fill: 0.25, o }); math(g, i ? `K_${i}` : '\\mathbb Q', 109, y, { size: 17, o }); say(g, `${2 ** i}`, 212, y, o * (end ? 1 : at(1)), 'yellow', 19); if (i) say(g, '\\cdot 2', 238, y + h / 2, o * (end ? 1 : at(1)), 'soft', 14); });
      if (end) { const nest = (k) => (k === 1 ? '\\sqrt 2' : `\\sqrt{2 + ${nest(k - 1)}}`), a = 180 / 2 ** (n + 1); const O = [318, 130]; g.circle(O, 54, { c: 'soft', w: 1.5 }); const P = pt(O, 54, a); g.line([O, P], { c: 'yellow', w: 3 }); g.line([O, [P[0], O[1]]], { c: 'pink', w: 4 }); g.line([P, [P[0], O[1]]], { c: 'soft', w: 1.5 }); rowC(g, 0.1, `${nest(n)} = 2\\cos\\tfrac{\\pi}{${2 ** (n + 1)}}`, 1, 'pink', 17); rowC(g, 1.7, `\\text{degree }${2 ** n}`, 1, 'yellow', 18); return; }
      const q = at(2); say(g, '\\mathbb Q(\\alpha)', 330, 96, q, 'pink', 19); if (q) { g.line([[326, 112], [268, 176], [230, 176]], { c: 'pink', w: 2, o: q }); g.line([[326, 82], [268, 56], [230, 56]], { c: 'pink', w: 2, o: q }); } rowC(g, 0, '\\alpha\\text{ constructible} \\Rightarrow [\\mathbb Q(\\alpha) : \\mathbb Q] = 2^k', at(2), 'yellow', 16); rowC(g, 1.1, '\\alpha\\text{ in a tower of square roots} \\Rightarrow \\text{constructible}', at(3), 'green', 15); rowC(g, 2.2, '\\text{degree }4\\text{ alone is not enough}', at(4), 'red', 16);
    },
  },
  13.7: {
    title: 'Three old problems without a solution',
    beats: [
      { say: 'Double a cube: a cube with volume $2$ has the side $\\sqrt[3]2$. Its minimal polynomial is $x^3 - 2$, of degree $3$. That is no power of $2$. So it is impossible.' },
      { say: 'Cut $60°$ into three equal parts. We would need $c = \\cos 20°$. From $\\cos 3\\theta = 4\\cos^3\\theta - 3\\cos\\theta$ we get $4c^3 - 3c = \\frac 12$. With $u = 2c$: $u^3 - 3u - 1 = 0$.' },
      { say: 'Its only possible rational roots are $\\pm 1$, and neither is one. A cubic without a rational root is irreducible. So $u$ has degree $3$, and $20°$ cannot be constructed.' },
      { say: 'Turn a circle into a square: the side is $\\sqrt\\pi$. But $\\pi$ is transcendental (not proved here), so $\\sqrt\\pi$ is not even algebraic. Impossible.' },
      { say: 'Some angles can be cut into three: $90°$, for example, since $30°$ is constructible. It depends on whether $4x^3 - 3x - \\cos\\theta$ is reducible over $\\mathbb Q(\\cos\\theta)$.' },
      { say: 'Which whole numbers of degrees? $72° - 60° = 12°$, and halving gives $3°$. An angle that is not a multiple of $3°$ would give $1°$, and then $20°$. Choose the angle.' },
    ],
    controls: [slider('n', 'degrees', 1, 120, 1, 20)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const n = v.n, ok = n % 3 === 0, O = [120, 168], R = 120; g.line([O, [O[0] + R, O[1]]], { c: 'ink', w: 2.5 }); g.line([O, pt(O, R, n)], { c: ok ? 'green' : 'red', w: 3.5 }); g.line(range(25, (i) => pt(O, 40, (n * i) / 24)), { c: 'yellow', w: 2.5 }); math(g, `${n}°`, 312, 60, { size: 26, c: 'yellow' }); math(g, ok ? '\\text{constructible}' : '\\text{not constructible}', 312, 100, { size: 16, c: ok ? 'green' : 'red' }); math(g, `\\text{a third: }${n % 3 ? `${n}°/3` : `${n / 3}°`}`, 312, 136, { size: 15, c: 'soft' }); rowC(g, 0.5, ok ? `${n} = 3 \\cdot ${n / 3}` : `3 \\nmid ${n}`, 1, 'ink', 18); rowC(g, 1.8, n % 9 === 0 ? '\\text{can be cut into three}' : ok ? '\\text{cannot be cut into three}' : '', 1, n % 9 === 0 ? 'green' : 'pink', 16); return; }
      const o = at(0) * (1 - at(1)), cube = (x, y, s, c, q) => { const d = s * 0.4; g.poly([[x, y], [x + s, y], [x + s, y - s], [x, y - s]], { c, fill: 0.2, w: 2.5, o: q }); g.line([[x, y - s], [x + d, y - s - d], [x + s + d, y - s - d], [x + s, y - s]], { c, w: 2.5, o: q }); g.line([[x + s, y], [x + s + d, y - d], [x + s + d, y - s - d]], { c, w: 2.5, o: q }); }; if (o) { cube(56, 160, 66, 'blue', o); cube(208, 160, 66 + 17 * at(0), 'yellow', o); say(g, '1', 90, 174, o, 'blue', 17); say(g, '\\sqrt[3]2', 250, 176, o, 'yellow', 17); }
      const q = at(1) * (1 - at(3)); if (q) { const O = [60, 172], R = 140; [0, 20, 40, 60].forEach((d) => g.line([O, pt(O, R, d)], { c: d % 60 ? 'pink' : 'ink', w: d % 60 ? 2 : 3, o: q })); g.line(range(25, (i) => pt(O, 46, 2.5 * i)), { c: 'yellow', w: 2.5, o: q }); say(g, '20°', pt(O, 74, 10)[0], pt(O, 74, 10)[1], q, 'pink', 14); say(g, '4c^3 - 3c = \\tfrac12', 296, 56, q, 'ink', 18); say(g, 'u^3 - 3u - 1 = 0', 296, 94, q, 'yellow', 19); say(g, 'u = 1\\text{: }-3,\\quad u = -1\\text{: }1', 296, 132, at(2) * q, 'green', 15); }
      const w = at(3); if (w) { g.circle([110, 104], 50, { c: 'blue', w: 3, o: w }); const s = 50 * Math.sqrt(Math.PI); g.rect(300 - s / 2, 104 - s / 2, s, s, { c: 'yellow', w: 3, fill: 0.15, o: w }); say(g, '\\pi', 110, 104, w, 'blue', 24); say(g, '\\sqrt\\pi', 300, 174 + 20 * 0, 0, 'yellow', 17); say(g, '\\sqrt\\pi \\cdot \\sqrt\\pi', 300, 104, w, 'yellow', 18); link(g, [166, 104], [250, 104], { gap: 0, c: 'red', w: 2.5, o: w }); say(g, '?', 208, 86, w, 'red', 20); }
      rowC(g, 0, '[\\mathbb Q(\\sqrt[3]2) : \\mathbb Q] = 3', at(0), 'yellow', 16); rowC(g, 1.1, '[\\mathbb Q(\\cos 20°) : \\mathbb Q] = 3', at(2), 'pink', 16); rowC(g, 2.2, '90°\\text{ can be cut into three, }60°\\text{ cannot}', at(4), 'green', 16);
    }, fade: [1, 3],
  },
};
void boxes; void W; void lerp; void word; void core;
