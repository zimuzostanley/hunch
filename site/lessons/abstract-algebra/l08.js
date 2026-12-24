// Chapter 8: rings, units and zero divisors, ideals and quotients.
import { HUES, clamp, during, ease, gcd, hud, lerp, link, math, mod, node, pt, range, ring, rowC, slider, table, word } from './lib.js';
const primesOf = (n) => { const o = []; for (let p = 2; n > 1; p++) if (n % p === 0) { o.push(p); while (n % p === 0) n /= p; } return o; };
/** Which multiple class a Gaussian integer x + yi belongs to modulo a + bi: a number from 0 to N - 1. */
const classOf = (x, y, a, b) => { const N = a * a + b * b, k = gcd(a, b), key = (p, q) => `${mod(p * a + q * b, N)},${mod(q * a - p * b, N)}`; void k; return key(x, y); };
export const gaussGrid = (g, c, s, a, b, { o = 1, r = 3, half = 5, show = 1, hy = half } = {}) => { hud(g); const seen = new Map([[classOf(0, 0, a, b), 0]]); range(2 * half + 1, (i) => i - half).forEach((x) => range(2 * hy + 1, (j) => j - hy).forEach((y) => { const k = classOf(x, y, a, b); if (!seen.has(k)) seen.set(k, seen.size); const v = seen.get(k), p = [c[0] + s * x, c[1] - s * y]; g.dot(p, { c: v ? 'soft' : 'yellow', r: v ? r : r + 2.5, o: v ? 0.5 * o * (1 - 0.0 * show) : o }); if (show && v) g.dot(p, { c: HUES[[0, 2, 3, 4, 6, 7, 8, 9, 10, 11][(v - 1) % 10]], r: r + 1.5, o: o * show }); })); };

export default {
  8: {
    title: 'Two operations at once',
    beats: [
      { say: 'In $\\mathbb Z/6$ we can add and multiply. Addition gives an abelian group. Multiplication is associative, has a $1$, and $a(b + c) = ab + ac$. This is a ring.' },
      { say: 'The row of $5$ contains a $1$: $5 \\cdot 5 = 1$. An element with an inverse for multiplication is called a unit.' },
      { say: 'Here $2 \\cdot 3 = 0$, though neither is $0$. Such elements are called zero divisors.' },
      { say: 'Then cancelling fails: $2 \\cdot 1 = 2 \\cdot 4$, but $1 \\ne 4$. From $ab = ac$ we get only $a(b - c) = 0$. We may cancel $a$ if it is no zero divisor.' },
      { say: 'Other rings: the integers, polynomials, square matrices. For matrices $AB$ and $BA$ can differ. In the group ring $F[G]$ one adds and multiplies sums such as $2g + 3h$.' },
      { say: 'Choose $n$. In $\\mathbb Z/n$ every nonzero element is a unit or a zero divisor.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 8)],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? v.n : 6, s = Math.min(27, 196 / (n + 1)), M = range(n, (a) => range(n, (b) => (a * b) % n)), N = range(n, String), unit = (a) => gcd(a, n) === 1, O = end ? 1 : at(0); hud(g);
      table(g, M, { x: 14, y: 12, s, names: N, size: Math.max(10.5, Math.min(13, s * 0.6)), show: (i, j) => clamp(O * (n + 2) - i * 0.5 - j * 0.5), paint: (w, i, j) => (w === 1 && (end || at(1)) ? 'green' : w === 0 && i && j && (end || at(2)) ? 'red' : 'faint'), fill: (i, j) => (M[i][j] === 1 || (M[i][j] === 0 && i && j) ? 0.6 : 0.35) });
      const row = (a, c, o) => g.rect(14 + s, 12 + s * (a + 1), s * n, s, { c, w: 2.5, o }); if (!end) { row(5, 'green', at(1) * (1 - at(2))); row(2, 'red', at(2)); if (at(3)) [1, 4].forEach((b) => g.rect(14 + s * (b + 1), 12 + s * 3, s, s, { c: 'yellow', w: 3, o: at(3) })); }
      const x = 234, W = { align: 'left', size: 16 }; if (end) { const U = range(n).filter((a) => a && unit(a)).length; math(g, `\\text{units: }${n === 1 ? 1 : U}`, x, 50, { ...W, c: 'green' }); math(g, `\\text{zero divisors: }${n - 1 - U}`, x, 80, { ...W, c: 'red', size: 15 }); rowC(g, 0.4, U === n - 1 ? '\\text{every }a \\ne 0\\text{ is a unit}' : 'a\\text{ is a unit} \\iff \\gcd(a, n) = 1', 1, 'yellow', 17); return; }
      math(g, '5 \\cdot 5 = 1', x, 50, { ...W, c: 'green', o: at(1) }); math(g, '2 \\cdot 3 = 0', x, 82, { ...W, c: 'red', o: at(2) }); math(g, '2 \\cdot 1 = 2 \\cdot 4', x, 114, { ...W, c: 'yellow', o: at(3) }); rowC(g, 0, 'a(b + c) = ab + ac', at(0), 'ink'); rowC(g, 1, 'ab = ac \\Rightarrow a(b - c) = 0', at(3), 'yellow'); rowC(g, 2, '\\mathbb Z,\\ F[x],\\ M_n(F),\\ F[G],\\dots', at(4), 'green');
    },
  },
  8.1: {
    title: 'Finite and nothing lost: a field',
    beats: [
      { say: 'A commutative ring with $1 \\ne 0$ and no zero divisors is an integral domain, like $\\mathbb Z$. If every $a \\ne 0$ is a unit, it is a field, like $\\mathbb Q$.' },
      { say: 'Let $R$ be a finite domain and $a \\ne 0$. Multiply every element by $a$. Here $R = \\mathbb Z/7$ and $a = 3$.' },
      { say: 'No two arrows meet: $ax = ay$ gives $a(x - y) = 0$, so $x = y$. On a finite set a one-to-one map hits everything. So some arrow hits $1$.' },
      { say: 'So $a$ is a unit. Every finite domain is a field. In particular $\\mathbb Z/p$ is one. But $\\mathbb Z/9$ is not: there $3 \\cdot 3 = 0$.' },
      { say: 'Add $1$ to itself until $0$ appears. The number of steps is the characteristic; it is $0$ if that never happens. In a domain it is $0$ or prime: if $n = ab$, then $(a \\cdot 1)(b \\cdot 1) = 0$.' },
      { say: 'The quaternions $a + bi + cj + dk$ have inverses too, but $ij = -ji$. That is a division ring, not a field.' },
      { say: 'Choose $n$ and $a$. When do arrows meet?' },
    ],
    controls: [slider('n', '$n$', 3, 12, 1, 9), slider('a', '$a$', 1, 11, 1, 3)],
    draw(g, at, v) {
      const end = at(6) > 0, bad = !end && at(3) > 0.5 && !at(4), n = end ? v.n : bad ? 9 : at(4) ? 6 : 7, a = end ? v.a % n : 3, X = (i) => (n === 1 ? 200 : 30 + (340 * i) / (n - 1)), y = [50, 170], t = end ? 1 : at(2) || at(1) ? Math.max(at(1), bad ? 1 : 0) : 0; hud(g);
      if (!end && at(4)) { const P = ring(6, 70, [108, 108]), k = at(5) ? 6 : 6 * at(4); P.forEach((p, i) => node(g, String((6 - i) % 6), P[i], { r: 14, c: i ? 'soft' : 'yellow' })); range(6, (i) => link(g, P[(6 - i) % 6], P[(5 - i + 6) % 6], { gap: 17, c: 'green', upto: clamp(k - i) })); math(g, '\\text{here: }6', 108, 108, { size: 16, c: 'green', o: clamp(k - 5) }); math(g, '6 = 2 \\cdot 3', 230, 70, { size: 17, align: 'left' }); math(g, '(1 + 1)(1 + 1 + 1) = 0', 214, 104, { size: 15, align: 'left', c: 'red', o: at(4) }); rowC(g, 0, '\\text{domain: characteristic }0\\text{ or prime}', at(4), 'yellow'); rowC(g, 1.1, 'ij = k,\\quad ji = -k:\\text{ not commutative}', at(5), 'pink'); return; }
      const hit = range(n).filter((x) => mod(a * x, n) === 1), many = (b) => range(n).filter((x) => mod(a * x, n) === b).length; range(n, (i) => { const b = mod(a * i, n); g.line([[X(i), y[0] + 14], lerp([X(i), y[0] + 14], [X(b), y[1] - 14], clamp(t * 1.6 - 0.6 * (i / n)))], { c: b === 1 ? 'green' : many(b) > 1 ? 'red' : 'blue', w: b === 1 ? 4 : 2.2, o: 0.9 * (t > 0 ? 1 : 0) }); }); range(n, (i) => { node(g, String(i), [X(i), y[0]], { r: 13, c: 'blue', o: end ? 1 : at(0) }); const m = many(i), on = end || t > 0.95; node(g, String(i), [X(i), y[1]], { r: 13, c: on && i === 1 && m ? 'green' : on && !m ? 'soft' : 'yellow', o: (end ? 1 : at(0)) * (on && !m ? 0.4 : 1) }); });
      math(g, `x \\mapsto ${a}x`, 200, 110, { size: 17, o: end ? 0 : 0 }); if (end) { rowC(g, 0, `x \\mapsto ${a}x\\text{ in }\\mathbb Z/${n}`, 1, 'ink'); rowC(g, 1.2, a === 0 ? '\\text{everything goes to }0' : hit.length ? `${a} \\cdot ${hit[0]} = 1\\text{: a unit}` : `${a} \\cdot ${n / gcd(a, n)} = 0\\text{: a zero divisor}`, 1, hit.length ? 'green' : 'red', 17); return; }
      if (bad) { rowC(g, 0.4, '\\mathbb Z/9:\\quad 3 \\cdot 3 = 0\\text{, no field}', at(3), 'red', 17); return; } rowC(g, 0, '\\text{domain: }ab = 0 \\Rightarrow a = 0\\text{ or }b = 0', at(0), 'ink'); rowC(g, 1.1, 'ax = ay \\Rightarrow a(x - y) = 0 \\Rightarrow x = y', at(2), 'yellow'); rowC(g, 2.1, '3 \\cdot 5 = 1', at(2), 'green');
    }, fade: [4],
  },
  8.2: {
    title: 'Elements that die, elements that stay',
    beats: [
      { say: 'In $\\mathbb Z/12$ we have $6^2 = 36 = 0$. An element with some power $0$ is called nilpotent.' },
      { say: 'If $x$ is nilpotent, $1 - x$ is a unit: $(1 - x)(1 + x + x^2 + \\dots) = 1$, and the sum stops by itself.' },
      { say: 'And $4^2 = 16 = 4$. An element with $e^2 = e$ is called idempotent. $0$ and $1$ always are.' },
      { say: 'Look at each prime power of $n$: $x$ is nilpotent if every prime of $n$ divides it. $e$ is idempotent if it is $0$ or $1$ modulo each prime power. So with $k$ primes there are $2^k$ idempotents.' },
      { say: 'Roots behave oddly as well: $x^2 = 1$ has four solutions in $\\mathbb Z/8$. In a domain a polynomial has at most as many roots as its degree, because $(x - a)$ can be split off.' },
      { say: 'Choose $n$: units green, nilpotents red, idempotents ringed.' },
    ],
    controls: [slider('n', '$n$', 2, 30, 1, 18)],
    draw(g, at, v) {
      const end = at(5) > 0, eight = !end && at(4) > 0, n = end ? v.n : eight ? 8 : 12, c = [108, 108], P = range(n, (i) => pt(c, 82, 90 - (360 * i) / n)), ps = primesOf(n), nil = (x) => ps.every((p) => x % p === 0), ide = (x) => (x * x) % n === x, r = n > 20 ? 8.5 : 12; hud(g); const big = n > 20;
      range(n, (i) => { const u = gcd(i, n) === 1, col = eight ? ((i * i) % 8 === 1 ? 'yellow' : 'soft') : end && u ? 'green' : nil(i) && (end || at(0)) ? 'red' : 'soft', f = col === 'soft' ? 0.2 : eight || end ? 0.6 : col === 'red' ? 0.6 * at(0) + 0.1 : 0.2; node(g, big && i % 2 && !ide(i) ? '' : String(i), P[i], { r, size: big ? 10.5 : 13, c: col, fill: f }); if (!eight && ide(i) && (end || at(2))) g.circle(P[i], r + 4, { c: 'yellow', w: 2.5, o: end ? 1 : at(2) }); if (eight && (i * i) % 8 === 1) link(g, P[i], P[1], { gap: 16, bend: 12, c: 'yellow', upto: i === 1 ? 0 : at(4) }); });
      if (!end && !eight && at(0)) { link(g, P[6], P[0], { gap: 18, bend: 14, c: 'red', upto: at(0) }); }
      const x = 226, W = { align: 'left', size: 15 }; if (end) { const cnt = (f) => range(n).filter(f).length; math(g, `\\text{units: }${cnt((i) => gcd(i, n) === 1)}`, x, 50, { ...W, c: 'green' }); math(g, `\\text{nilpotent: }${cnt(nil)}`, x, 80, { ...W, c: 'red' }); math(g, `\\text{idempotent: }${cnt(ide)}`, x, 110, { ...W, c: 'yellow' }); rowC(g, 0.4, `${n} = ${factors(n)}`, 1, 'ink', 17); return; }
      if (eight) { math(g, '1^2 = 1,\\ 3^2 = 9', x, 60, W); math(g, '5^2 = 25,\\ 7^2 = 49', x, 90, W); rowC(g, 0.4, '(x - 1)(x + 1) = 0\\text{ has four roots mod }8', at(4), 'yellow'); return; }
      math(g, '6^2 = 0', x, 46, { ...W, c: 'red', size: 17, o: at(0) }); math(g, '(1 - 6)(1 + 6) = 1', x, 78, { ...W, c: 'green', o: at(1) }); math(g, '4^2 = 4,\\quad 9^2 = 9', x, 110, { ...W, c: 'yellow', o: at(2) }); rowC(g, 0, '(1 - x)(1 + x + \\dots + x^{k-1}) = 1 - x^k', at(1), 'green'); rowC(g, 1.1, '12 = 4 \\cdot 3:\\quad 4 \\equiv (0, 1),\\ 9 \\equiv (1, 0)', at(3), 'yellow');
    }, fade: [4],
  },
  8.3: {
    title: 'What can be set to zero',
    beats: [
      { say: 'A ring homomorphism keeps sums, products and $1$. Its kernel $K$ is what goes to $0$. The kernel is a subgroup for addition.' },
      { say: 'It has more: if $x \\in K$ and $r$ is any element, then $f(rx) = f(r) \\cdot 0 = 0$. So $K$ swallows products. Such a subgroup is called an ideal.' },
      { say: 'Here is an ideal in $\\mathbb Z[i]$: all multiples of $2 + i$. They form a tilted square grid.' },
      { say: 'A subring need not be an ideal: $\\mathbb Z$ lies in $\\mathbb Q$, but $\\frac12 \\cdot 1 \\notin \\mathbb Z$. And an ideal that contains $1$ is the whole ring.' },
      { say: 'Now take any ideal $I$. The cosets $a + I$ multiply: $(a + x)(b + y) = ab + ay + xb + xy$, and the last three lie in $I$. So $R/I$ is a ring, and $I$ is the kernel of $R \\to R/I$.' },
      { say: 'So ideals are exactly the kernels. The colours show the cosets: $\\mathbb Z[i]/(2 + i)$ has $5$ elements. (If $ab \\ne ba$, products from both sides must stay in $I$.)' },
      { say: 'Choose $a + bi$. The grid cuts the plane into squares of area $a^2 + b^2$. One square holds one point of each coset, and as many points as its area: so the quotient has $a^2 + b^2$ elements.' },
    ],
    controls: [slider('a', '$a$', 0, 3, 1, 2), slider('b', '$b$', 1, 3, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, a = end ? v.a : 2, b = end ? v.b : 1, c = [108, 108], s = 18; hud(g); if (!end && !at(2)) { const o = at(0); g.circle([90, 108], 78, { c: 'blue', w: 2.5, o }); g.circle([90, 128], 40, { c: 'yellow', w: 2.5, fill: 0.2, o }); math(g, 'R', 60, 52, { size: 18, c: 'blue', o }); math(g, 'K', 90, 146, { size: 17, c: 'yellow', o }); g.circle([315, 108], 56, { c: 'green', w: 2.5, o }); math(g, 'S', 335, 78, { size: 18, c: 'green', o }); node(g, '0', [300, 122], { r: 12, c: 'yellow', o }); link(g, [116, 128], [300, 122], { gap: 14, c: 'yellow', upto: o }); const k = at(1); g.dot([112, 62], { c: 'ink', r: 4, o: k }); math(g, 'r', 126, 60, { size: 15, o: k }); g.dot([76, 120], { c: 'pink', r: 4, o: k }); math(g, 'x', 64, 118, { size: 15, c: 'pink', o: k }); const e = lerp([112, 62], [104, 116], ease(k)); g.dot(e, { c: 'pink', r: 5, o: k }); math(g, 'rx', 106, 104, { size: 14, c: 'pink', o: during(k, 0.6, 1) }); rowC(g, 0, 'f(x + y) = f(x) + f(y),\\quad f(xy) = f(x)f(y)', o, 'ink'); rowC(g, 1.1, 'f(rx) = f(r) \\cdot 0 = 0', k, 'yellow', 17); return; }
      gaussGrid(g, c, s, a, b, { show: end ? 1 : at(5), o: end ? 1 : at(2) }); g.line([[c[0], c[1]], [c[0] + s * a, c[1] - s * b]], { c: 'yellow', w: 3 }); g.line([[c[0], c[1]], [c[0] - s * b, c[1] - s * a]], { c: 'yellow', w: 3 }); const x = 230, W = { align: 'left', size: 16 }; math(g, end ? `I = (${a ? `${a} + ` : ''}${b === 1 ? '' : b}i)` : 'I = (2 + i)', x, 46, { ...W, c: 'yellow' }); math(g, end ? `i\\,I\\text{ contains }-${b === 1 ? '1' : b}${a ? ` + ${a === 1 ? '' : a}i` : ''}` : 'i(2 + i) = -1 + 2i', x, 76, { ...W, size: 14 }); const N = a * a + b * b;
      if (end) { rowC(g, 0.3, `|\\mathbb Z[i]/I| = ${a}^2 + ${b}^2 = ${N}`, 1, 'green', 18); return; } rowC(g, 0, '\\mathbb Z \\subset \\mathbb Q:\\quad \\tfrac12 \\cdot 1 \\notin \\mathbb Z\\text{, no ideal}', at(3), 'red'); rowC(g, 1.1, '(a + I)(b + I) = ab + I', at(4), 'yellow', 17); rowC(g, 2.2, '|\\mathbb Z[i]/(2 + i)| = 5', at(5), 'green');
    }, fade: [2],
  },
  8.4: {
    title: 'Making the complex numbers',
    beats: [
      { say: 'Take the ring $\\mathbb R[x]$ of real polynomials, and put $i$ for $x$. This evaluation $f \\mapsto f(i)$ is a homomorphism to $\\mathbb C$. It is onto.' },
      { say: 'Its kernel: divide $f$ by $x^2 + 1$. The remainder $a + bx$ becomes $a + bi$. That is $0$ only if $a = b = 0$. So the kernel is the ideal $(x^2 + 1)$.' },
      { say: 'As for groups, $R/\\ker f \\cong f(R)$. So $\\mathbb R[x]/(x^2 + 1) \\cong \\mathbb C$: we have made $i$ by setting $x^2 + 1$ to $0$.' },
      { say: 'Again as for groups, the ideals of $R/I$ correspond to the ideals $J$ of $R$ that contain $I$.' },
      { say: 'The same trick with whole numbers: in $\\mathbb Z[x]/(5, x^2 + 1)$ every element is $a + bx$ with $a, b$ mod $5$. So there are $25$.' },
      { say: 'Choose $c$ and see which ring $\\mathbb R[x]/(x^2 - c)$ is. The arrow shows multiplication by $x$.' },
    ],
    controls: [slider('c', '$c$', -2, 2, 1, -1)],
    draw(g, at, v) {
      const end = at(5) > 0, c = [108, 108], s = 42; hud(g); if (!end && at(4)) { range(5, (i) => range(5, (j) => g.dot([40 + 34 * i, 180 - 34 * j], { c: 'blue', r: 7, o: clamp(at(4) * 9 - i - j) }))); range(5, (i) => { math(g, String(i), 40 + 34 * i, 202, { size: 13, o: at(4) }); if (i) math(g, `${i > 1 ? i : ''}x`, 18, 180 - 34 * i, { size: 13, o: at(4) }); }); math(g, '5 = 0', 240, 60, { size: 17, align: 'left', c: 'yellow', o: at(4) }); math(g, 'x^2 = -1 = 4', 240, 92, { size: 17, align: 'left', c: 'yellow', o: at(4) }); rowC(g, 0.6, '|\\mathbb Z[x]/(5,\\ x^2 + 1)| = 5^2 = 25', at(4), 'green', 17); return; }
      const o = end ? 1 : at(0), k = end ? v.c : -1; g.line([[c[0] - 90, c[1]], [c[0] + 90, c[1]]], { c: 'soft', w: 1.5, o }); g.line([[c[0], c[1] + 90], [c[0], c[1] - 90]], { c: 'soft', w: 1.5, o }); const X = ([p, q]) => [c[0] + s * p, c[1] - s * q]; math(g, '1', X([1, 0])[0], c[1] + 15, { size: 15, o }); g.dot(X([1, 0]), { c: 'soft', r: 3.5, o }); g.dot(X([0, 1]), { c: 'yellow', r: 3.5, o }); math(g, end || at(2) ? 'x' : 'i', c[0] + (k > 0 ? -14 : 14), X([0, 1])[1] - 10, { size: 15, c: 'yellow', o }); const p = [1, 0.35], q = [k * 0.35, 1], z = end ? 1 : at(0); g.dot(X(p), { c: 'blue', r: 6, o }); link(g, X(p), X(q), { gap: 7, c: 'pink', bend: 10, w: 3, upto: z }); g.dot(X(q), { c: 'pink', r: 6, o: z }); g.line([X([0, 0]), X(p)], { c: 'blue', w: 2, o }); g.line([X([0, 0]), X(q)], { c: 'pink', w: 2, o: z });
      const x = 226, W = { align: 'left', size: 15 }; if (end) { const t = k < 0 ? ['x^2\\text{ is negative}', '\\cong \\mathbb C\\text{, a field}'] : k > 0 ? ['(x - \\sqrt c)(x + \\sqrt c) = 0', '\\cong \\mathbb R \\times \\mathbb R'] : ['x^2 = 0\\text{: nilpotent}', '\\text{not a domain}']; math(g, `x \\cdot x = ${k}`, x, 60, { ...W, size: 18, c: 'yellow' }); math(g, t[0], x, 96, W); rowC(g, 0.4, `\\mathbb R[x]/(x^2 ${k < 0 ? '+' : '-'} ${Math.abs(k)})\\ ${t[1]}`, 1, k < 0 ? 'green' : 'red', 17); return; }
      math(g, 'f \\mapsto f(i)', x, 50, { ...W, size: 18, o: at(0) }); math(g, 'f = q\\,(x^2 + 1) + a + bx', x - 8, 90, { ...W, size: 14, o: at(1) }); math(g, 'f(i) = a + bi', x, 118, { ...W, c: 'yellow', o: at(1) }); rowC(g, 0, '\\ker = (x^2 + 1)', at(1), 'yellow', 17); rowC(g, 1.1, '\\mathbb R[x]/(x^2 + 1) \\cong \\mathbb C', at(2), 'green', 18); rowC(g, 2.2, 'I \\subseteq J \\subseteq R \\quad\\leftrightarrow\\quad J/I \\subseteq R/I', at(3), 'ink'); void word; void ring;
    }, fade: [4],
  },
};
function factors(n) { const o = []; for (let p = 2; n > 1; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) o.push(k > 1 ? `${p}^${k}` : String(p)); } return o.join(' \\cdot '); }
