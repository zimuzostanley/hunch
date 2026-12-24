// Chapter 9, third part: symmetric polynomials, Newton's identities, discriminant and resultant, two harder uses.
import { HUES, clamp, hud, link, math, mod, node, pt, range, rowC, slider, word } from './lib.js';
import { poly } from './l09b.js';
const isP = (n) => n > 1 && range(n).slice(2).every((d) => n % d), PR = range(60).filter(isP);
/** A curve y = f(x) in a frame: x from x0 to x1, y clipped to y0..y1. */
const plot = (g, f, [x, y, w, h], [x0, x1], [y0, y1], { c = 'blue', o = 1, lw = 2.5 } = {}) => { hud(g); let run = []; const flush = () => { if (run.length > 1) g.line(run, { c, w: lw, o }); run = []; }; range(121, (i) => { const t = x0 + ((x1 - x0) * i) / 120, v = f(t); if (v < y0 || v > y1 || !Number.isFinite(v)) return flush(); run.push([x + (w * i) / 120, y + h - (h * (v - y0)) / (y1 - y0)]); }); flush(); };
const axes = (g, [x, y, w, h], [x0, x1], [y0, y1], o = 1) => { hud(g); const Y = y + h - (h * (0 - y0)) / (y1 - y0), X = x + (w * (0 - x0)) / (x1 - x0); g.line([[x, Y], [x + w, Y]], { c: 'soft', w: 1.5, o }); g.line([[X, y], [X, y + h]], { c: 'soft', w: 1.5, o }); return [(a) => x + (w * (a - x0)) / (x1 - x0), (b) => y + h - (h * (b - y0)) / (y1 - y0)]; };
/** Real roots of a function by looking for changes of sign. */
const zeros = (f, a, b) => { const out = [], n = 800; for (let i = 0; i < n; i++) { let l = a + ((b - a) * i) / n, r = a + ((b - a) * (i + 1)) / n; if (f(l) === 0) { out.push(l); continue; } if (f(l) * f(r) < 0) { for (let k = 0; k < 40; k++) { const m = (l + r) / 2; if (f(l) * f(m) <= 0) r = m; else l = m; } out.push(l); } } return out; };

export default {
  '9.10': {
    title: 'What the coefficients know about the roots',
    beats: [
      { say: 'Multiply out $(x - t_1)(x - t_2)(x - t_3) = x^3 - e_1x^2 + e_2x - e_3$. The coefficients are $e_1 = t_1 + t_2 + t_3$, $e_2 = t_1t_2 + t_1t_3 + t_2t_3$ and $e_3 = t_1t_2t_3$.' },
      { say: 'A polynomial in the $t_i$ is symmetric if it stays the same when they are swapped. Examples: the $e_k$, or $t_1^2 + t_2^2 + t_3^2$. Claim: each one is a polynomial in $e_1, e_2, e_3$.' },
      { say: 'Order the monomials like words: first by the power of $t_1$, then of $t_2$, then of $t_3$. The largest one, $t_1^at_2^bt_3^c$, has $a \\ge b \\ge c$, because all its rearrangements occur too.' },
      { say: 'Draw it as rows of $a$, $b$ and $c$ boxes. Read the columns: a column of height $k$ stands for $e_k$. The product $e_1^{a - b}e_2^{b - c}e_3^c$ has the same largest monomial.' },
      { say: 'Subtract this product with the right number in front. The rest is symmetric, and its largest monomial is smaller. Only finitely many are smaller of this kind, so the process ends with $0$.' },
      { say: 'Example: $t_1^2 + t_2^2 + t_3^2$ has largest monomial $t_1^2$, so subtract $e_1^2$. What is left is $-2e_2$. So the sum of the squares is $e_1^2 - 2e_2$.' },
      { say: 'Choose the rows and read the columns.' },
    ],
    controls: [slider('a', '$a$', 0, 5, 1, 4), slider('b', '$b$', 0, 5, 1, 2), slider('c', '$c$', 0, 5, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b, c] = end ? [v.a, v.b, v.c].sort((x, y) => y - x) : [4, 2, 1], s = 32, x0 = 60, y0 = 40, W = { align: 'left', size: 16 }, mon = (l, n) => l.map((k, i) => (k ? `${n}_${i + 1}${k > 1 ? `^{${k}}` : ''}` : '')).join('') || '1'; if (!end && !at(2)) { const o = at(0); ['x^3 - e_1x^2 + e_2x - e_3', 'e_1 = t_1 + t_2 + t_3', 'e_2 = t_1t_2 + t_1t_3 + t_2t_3', 'e_3 = t_1t_2t_3'].forEach((t, i) => math(g, t, 40, 34 + 32 * i, { ...W, size: 17, c: i ? HUES[i - 1] : 'ink', o: clamp(o * 4 - i) })); const P = range(3, (i) => pt([330, 104], 40, 90 + 120 * i + 120 * at(1))); P.forEach((p, i) => node(g, `t_${i + 1}`, p, { r: 15, size: 14, c: HUES[i], o })); range(3, (i) => link(g, P[i], P[(i + 1) % 3], { gap: 17, bend: -8, c: 'soft', o: at(1) })); rowC(g, -0.6, 't_1^2 + t_2^2 + t_3^2\\text{ does not change either}', at(1), 'yellow', 16); return; }
      const o = end ? 1 : at(2), cols = range(a, (j) => [a, b, c].filter((r) => r > j).length), k = end ? 1 : at(3); [a, b, c].forEach((r, i) => { math(g, `t_${i + 1}`, 34, y0 + s * (i + 0.5), { size: 16, o }); range(r, (j) => g.rect(x0 + s * j + 1.5, y0 + s * i + 1.5, s - 3, s - 3, { c: k > 0.5 ? HUES[cols[j] - 1] : 'blue', w: 0, fill: 0.5, o: o * clamp(o * 8 - i - j) })); }); cols.forEach((h, j) => math(g, `e_${h}`, x0 + s * (j + 0.5), y0 - 15, { size: 15, c: HUES[h - 1], o: k })); math(g, mon([a, b, c], 't'), 252, 60, { ...W, size: 19, c: 'blue', o }); math(g, mon([a - b, b - c, c], 'e'), 252, 100, { ...W, size: 19, c: 'yellow', o: k }); if (end) { rowC(g, 0.3, `${mon([a - b, b - c, c], 'e')}\\text{ begins with }${mon([a, b, c], 't')}`, 1, 'yellow', 17); return; }
      rowC(g, -1.1, '\\text{largest monomial: }a \\ge b \\ge c', o, 'ink'); rowC(g, 0.1, 'f - \\lambda\\,e_1^{a-b}e_2^{b-c}e_3^{c}\\text{ is smaller}', at(4), 'yellow', 16); rowC(g, 1.4, 't_1^2 + t_2^2 + t_3^2 = e_1^2 - 2e_2', at(5), 'green', 17);
    }, fade: [2],
  },
  '9.11': {
    title: 'Sums of powers of the roots',
    beats: [
      { say: 'Let $p_k = t_1^k + t_2^k + \\dots + t_n^k$. We want these from the coefficients, without finding the roots. First, $p_1 = e_1$.' },
      { say: 'All products $t_it_j$ in a table. Together they are $e_1p_1$. The diagonal is $p_2$. The rest holds every product of two different roots twice, $2e_2$. So $p_2 = e_1p_1 - 2e_2$.' },
      { say: 'Now $k = 3$. In $e_1p_2$ the root from $e_1$ is the squared one, which gives $p_3$, or another one, which gives $A$. In $e_2p_1$ the extra root is in the pair, which gives $A$ again, or new, which gives $3e_3$.' },
      { say: 'So $A$ cancels. For every $k \\le n$ the parts cancel like this: $p_k - e_1p_{k-1} + e_2p_{k-2} - \\dots + (-1)^k k\\,e_k = 0$. These are Newton\'s identities.' },
      { say: 'For $k > n$ it is even easier. Each root satisfies $t^n - e_1t^{n-1} + \\dots \\pm e_n = 0$. Multiply by $t^{k - n}$ and add over all roots.' },
      { say: 'For $x^2 - x - 1$ we have $e_1 = 1$, $e_2 = -1$. So $p_k = p_{k-1} + p_{k-2}$: $1, 3, 4, 7, 11, 18$. All whole numbers, though the roots are $\\frac{1 \\pm \\sqrt5}2$.' },
      { say: 'Choose $e_1$ and $e_2$ for two roots.' },
    ],
    controls: [slider('a', '$e_1$', -3, 3, 1, 2), slider('b', '$e_2$', -3, 3, 1, -1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end || at(5)) { const e1 = end ? v.a : 1, e2 = end ? v.b : -1, p = [2, e1]; while (p.length < 7) p.push(e1 * p.at(-1) - e2 * p.at(-2)); const o = end ? 1 : at(5), big = Math.max(...p.map(Math.abs), 1), Y = 108; g.line([[30, Y], [380, Y]], { c: 'soft', w: 1.5, o }); p.slice(1).forEach((q, i) => { const h = (76 * q) / big, x = 50 + 54 * i, u = clamp(o * 7 - i); if (q) g.rect(x, q > 0 ? Y - h * u : Y, 34, Math.abs(h) * u, { c: q > 0 ? 'yellow' : 'pink', w: 0, fill: 0.7, o: u }); math(g, String(q), x + 17, q > 0 ? Y - h * u - 12 : Y - 12, { size: 15, o: u }); math(g, `p_${i + 1}`, x + 17, 204, { size: 14, c: 'soft', o: u }); }); rowC(g, 0.4, `x^2 ${e1 ? `${e1 > 0 ? '-' : '+'} ${Math.abs(e1) === 1 ? '' : Math.abs(e1)}x ` : ''}${e2 ? `${e2 > 0 ? '+' : '-'} ${Math.abs(e2)} ` : ''}= 0`, o, 'ink', 17); rowC(g, 1.6, `p_k = ${e1 === 0 ? '' : `${e1 === 1 ? '' : e1 === -1 ? '-' : e1}p_{k-1}`}${e2 ? ` ${e2 > 0 ? '-' : e1 ? '+' : ''} ${Math.abs(e2) === 1 ? '' : Math.abs(e2)}p_{k-2}` : ''}${e1 || e2 ? '' : '0'}`, o, 'yellow', 17); return; }
      const s = 38, x0 = 40, y0 = 40, o = at(0), k = at(1); range(3, (i) => { math(g, `t_${i + 1}`, x0 + s * (i + 0.5), 24, { size: 15, o }); math(g, `t_${i + 1}`, 24, y0 + s * (i + 0.5), { size: 15, o: k }); }); range(3, (i) => range(3, (j) => { g.rect(x0 + s * j + 1.5, y0 + s * i + 1.5, s - 3, s - 3, { c: i === j ? 'yellow' : 'blue', w: 0, fill: 0.45, o: clamp(k * 6 - i - j) }); math(g, i === j ? `t_${i + 1}^2` : `t_${i + 1}t_${j + 1}`, x0 + s * (j + 0.5), y0 + s * (i + 0.5), { size: 12.5, o: clamp(k * 6 - i - j) }); })); const X = 196, W = { align: 'left', size: 16 }; math(g, 'p_1 = e_1', X, 40, { ...W, o }); math(g, 'e_1p_1 = p_2 + 2e_2', X, 72, { ...W, c: 'yellow', o: k }); const h = at(2); math(g, 'e_1p_2 = p_3 + A', X, 108, { ...W, c: 'green', o: h }); math(g, 'e_2p_1 = A + 3e_3', X, 136, { ...W, c: 'pink', o: h }); math(g, 'A = t_1^2t_2 + t_1^2t_3 + \\dots', X, 164, { ...W, size: 14, c: 'soft', o: h }); rowC(g, -0.6, 'p_3 = e_1p_2 - e_2p_1 + 3e_3', at(3), 'ink', 17); rowC(g, 0.6, 'p_k - e_1p_{k-1} + e_2p_{k-2} - \\dots + (-1)^k k\\,e_k = 0', at(3), 'yellow', 15); rowC(g, 1.8, 'k > n:\\quad p_k = e_1p_{k-1} - \\dots \\pm e_n p_{k-n}', at(4), 'green', 15);
    }, fade: [5],
  },
  '9.12': {
    title: 'Seeing a double root',
    beats: [
      { say: 'Let $D = \\prod_{i < j}(t_i - t_j)^2$, the discriminant. Swapping roots does not change it. So it is a polynomial in the coefficients.' },
      { say: 'For $x^2 + bx + c$ it is $e_1^2 - 4e_2 = b^2 - 4c$. For $x^3 + px + q$ it comes out as $D = -4p^3 - 27q^2$.' },
      { say: 'Move the curve down. Two roots meet, and at that moment $D = 0$. A product is $0$ only if a factor is: $D = 0$ exactly when a root is double.' },
      { say: 'Do two polynomials $f$ and $g$ have a common factor? Look for $u, v$, not both $0$, with $uf + vg = 0$, $\\deg u < \\deg g$, $\\deg v < \\deg f$. These are linear equations for the coefficients.' },
      { say: 'If $h$ is a common factor, take $u = \\frac gh$ and $v = -\\frac fh$. If there is none, $f \\mid vg$ forces $f \\mid v$, but $v$ has too small a degree. So a common factor means that the determinant, the resultant, is $0$.' },
      { say: 'With $g = f\'$ this sees double roots again: a double root of $f$ is also a root of $f\'$.' },
      { say: 'Choose $p$ and $q$. The sign of $D$ tells how many real roots there are.' },
    ],
    controls: [slider('p', '$p$', -4, 3, 1, -3), slider('q', '$q$', -4, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (!end && at(3)) { const o = at(3), M = [['1', 'b', 'c', '0'], ['0', '1', 'b', 'c'], ['1', 'r', 's', '0'], ['0', '1', 'r', 's']], x0 = 50, y0 = 38, s = 36; range(4, (i) => range(4, (j) => { const z = M[i][j] === '0', u = clamp(o * 8 - i - j); g.rect(x0 + s * j + 1.5, y0 + s * i + 1.5, s - 3, s - 3, { c: z ? 'faint' : i < 2 ? 'blue' : 'pink', w: 0, fill: z ? 0.4 : 0.5, o: u }); math(g, M[i][j], x0 + s * (j + 0.5), y0 + s * (i + 0.5), { size: 15, o: u }); })); ['xf', 'f', 'xg', 'g'].forEach((t, i) => math(g, t, 28, y0 + s * (i + 0.5), { size: 14, c: i < 2 ? 'blue' : 'pink', o })); const W = { align: 'left', size: 16 }; math(g, 'f = x^2 + bx + c', 226, 50, { ...W, c: 'blue', o }); math(g, 'g = x^2 + rx + s', 226, 78, { ...W, c: 'pink', o }); math(g, 'uf + vg = 0', 226, 116, { ...W, size: 18, o }); rowC(g, 0, 'f \\mid vg \\Rightarrow f \\mid v\\text{: impossible, if no common factor}', at(4), 'ink', 15); rowC(g, 1.1, '\\det = 0 \\iff f, g\\text{ have a common factor}', at(4), 'yellow', 16); rowC(g, 2.2, 'f, f\'\\text{ share a root} \\iff f\\text{ has a double root}', at(5), 'green', 15); return; }
      const p = end ? v.p : -3, q = end ? v.q : 3.2 - 2.4 * (at(0) ? 1 : 0) - 2.8 * 0 - (at(2) ? 2.8 * at(2) : 0), box = [14, 10, 196, 196], XR = [-3, 3], YR = [-7, 7], f = (x) => x ** 3 + p * x + q, o = end ? 1 : at(0), [X, Y] = axes(g, box, XR, YR, o); plot(g, f, box, XR, YR, { o }); const D = -4 * p ** 3 - 27 * q * q, z = zeros(f, -3, 3); z.forEach((t) => g.dot([X(t), Y(0)], { c: 'yellow', r: 5.5, o })); if (Math.abs(D) < 0.5 && (p || q)) g.circle([X(Math.sqrt(-p / 3) * Math.sign(q || 1)), Y(0)], 11, { c: 'red', w: 3, o }); const W = { align: 'left', size: 16 }, x = 228; if (end) { math(g, poly([q, p, 0, 1]), x - 8, 50, { ...W }); math(g, `D = ${D}`, x, 90, { ...W, size: 19, c: 'yellow' }); rowC(g, 0.4, D > 0 ? 'D > 0\\text{: three real roots}' : D < 0 ? 'D < 0\\text{: one real root}' : 'D = 0\\text{: a double root}', 1, D > 0 ? 'green' : D < 0 ? 'blue' : 'red', 18); return; }
      math(g, 'D = \\prod_{i < j}(t_i - t_j)^2', x - 8, 50, { ...W, c: 'yellow', o }); math(g, 'b^2 - 4c', x, 96, { ...W, o: at(1) }); math(g, '-4p^3 - 27q^2', x, 126, { ...W, c: 'green', o: at(1) }); rowC(g, 0, 'x^3 - 3x + q', at(0), 'blue', 16); rowC(g, 1.2, 'D = 0 \\iff \\text{a double root}', at(2), 'red', 18);
    }, fade: [3],
  },
  '9.13': {
    title: 'A square, a cube and the number two',
    beats: [
      { say: 'Find all whole numbers with $y^2 + 2 = x^3$. One solution is $5^2 + 2 = 27 = 3^3$. Are there more?' },
      { say: 'In $\\mathbb Z[\\sqrt{-2}]$ the left side breaks: $(y + \\sqrt{-2})(y - \\sqrt{-2}) = x^3$. This ring is Euclidean, so factorisation is unique.' },
      { say: 'A common prime of both factors divides the difference $2\\sqrt{-2} = -(\\sqrt{-2})^3$. So it is $\\sqrt{-2}$. Then $y$ is even, so $x$ is even, and $8 \\mid y^2 + 2$. But $4 \\nmid y^2 + 2$.' },
      { say: 'So the two factors have no common prime, and their product is a cube. Then each of them is a cube, up to a unit $\\pm 1$, which is a cube too: $y + \\sqrt{-2} = (a + b\\sqrt{-2})^3$.' },
      { say: 'Compare the parts with $\\sqrt{-2}$: $1 = b(3a^2 - 2b^2)$. So $b = \\pm1$ and $3a^2 - 2 = \\pm 1$. That gives $b = 1$, $a = \\pm 1$, and $y = a^3 - 6a = \\mp 5$. There is no other solution.' },
      { say: 'Primes break here too: $p = a^2 + 2b^2$ exactly when $-2$ is a square mod $p$. The proof is the one from $\\mathbb Z[i]$. Choose $p$.' },
    ],
    controls: [slider('k', '$p$', 0, 15, 1, 6, (k) => String(PR[Math.round(k)]))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const p = PR[Math.round(v.k)], s = 14, c = [112, 104], h = s * Math.SQRT2; range(15, (i) => i - 7).forEach((x) => range(9, (j) => j - 4).forEach((y) => { const n = x * x + 2 * y * y; g.dot([c[0] + s * x, c[1] - h * y], { c: n === p ? 'yellow' : 'soft', r: n === p ? 6 : 2.2, o: n === p ? 1 : 0.6 }); })); if (s * Math.sqrt(p) < 104) g.circle(c, s * Math.sqrt(p), { c: 'blue', w: 2 }); const r = range(p).find((a) => mod(a * a + 2, p) === 0), z = range(8).flatMap((a) => range(6, (b) => [a, b])).find(([a, b]) => a * a + 2 * b * b === p), W = { align: 'left', size: 17 }; math(g, `p = ${p}`, 240, 50, { ...W, size: 19 }); math(g, r === undefined ? '-2\\text{ is no square}' : `-2 \\equiv ${r}^2`, 240, 90, { ...W, c: r === undefined ? 'red' : 'green' }); rowC(g, 0.4, z ? `${p} = ${z[0]}^2 + 2 \\cdot ${z[1]}^2` : `${p}\\text{ stays prime in }\\mathbb Z[\\sqrt{-2}]`, 1, z ? 'yellow' : 'red', 18); return; }
      const box = [14, 10, 180, 190], XR = [0, 5], YR = [-9, 9], o = at(0), [X, Y] = axes(g, box, XR, YR, o); [1, -1].forEach((e) => plot(g, (x) => (x ** 3 >= 2 ? e * Math.sqrt(x ** 3 - 2) : NaN), box, XR, YR, { o })); [[3, 5], [3, -5]].forEach(([a, b], i) => { g.dot([X(a), Y(b)], { c: 'yellow', r: 6, o }); math(g, `(3, ${b})`, X(a) - 28, Y(b) + (i ? 8 : -8), { size: 14, c: 'yellow', o }); }); const x = 212, W = { align: 'left', size: 15 }; math(g, 'y^2 + 2 = x^3', x, 34, { ...W, size: 18, o }); math(g, '(y + \\sqrt{-2})(y - \\sqrt{-2})', x, 74, { ...W, c: 'blue', o: at(1) }); math(g, '= x^3', x, 100, { ...W, c: 'blue', o: at(1) }); math(g, '\\text{no common prime}', x, 134, { ...W, c: 'red', o: at(2) }); math(g, 'y + \\sqrt{-2} = (a + b\\sqrt{-2})^3', x - 6, 170, { ...W, size: 14, c: 'green', o: at(3) }); rowC(g, 0, '1 = b(3a^2 - 2b^2) \\Rightarrow b = 1,\\ a = \\pm1', at(4), 'ink'); rowC(g, 1.2, 'x = 3,\\quad y = \\pm5\\text{, nothing else}', at(4), 'yellow', 18);
    },
  },
  '9.14': {
    title: 'Three tricks for irreducibility',
    beats: [
      { say: 'Let $f = (x - a_1)(x - a_2) \\cdots (x - a_n) - 1$ with different integers $a_i$. At each $a_i$ the value is $-1$.' },
      { say: 'Suppose $f = gh$ over $\\mathbb Z$. Then $g(a_i)h(a_i) = -1$, so one of them is $1$ and the other $-1$. So $g + h$ is $0$ at all $n$ places.' },
      { say: 'But $g + h$ has a degree below $n$. So $g + h = 0$, and $f = -g^2$. The first coefficient would be negative. It is $1$, so $f$ is irreducible.' },
      { say: "Kronecker's method for any $f$: if $g$ divides $f$, then $g(0) \\mid f(0)$, $g(1) \\mid f(1)$, $g(-1) \\mid f(-1)$. Finitely many triples of values, and each triple fixes one $g$ of degree at most $2$. Try them all." },
      { say: 'For $x^n - a$ look at the sizes. All $n$ roots have size $\\sqrt[n]a$. The constant term of a factor of degree $k$ is a product of $k$ roots, so its size is $a^{k/n}$. This must be a whole number.' },
      { say: 'Choose $n$ and $a$. If $a^{k/n}$ is never whole for $0 < k < n$, the polynomial $x^n - a$ is irreducible.' },
    ],
    controls: [slider('n', '$n$', 2, 8, 1, 6), slider('a', '$a$', 2, 16, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, W = { align: 'left', size: 16 }; if (end || at(4)) { const n = end ? v.n : 5, a = end ? v.a : 3, o = end ? 1 : at(4), c = [108, 104], R = 74; g.circle(c, R, { c: 'blue', w: 2, o }); range(n, (i) => { const p = pt(c, R, (360 * i) / n); g.line([c, p], { c: 'soft', w: 1.5, o }); g.dot(p, { c: 'yellow', r: 6, o: clamp(o * (n + 1) - i) }); }); const k = range(n - 1, (i) => i + 1).filter((j) => Math.abs(Math.round(a ** (j / n)) ** n - a ** j) < 0.5); math(g, `x^{${n}} - ${a}`, 236, 46, { ...W, size: 20 }); math(g, `|t| = \\sqrt[${n}]{${a}}`, 236, 88, { ...W, c: 'blue', size: 18 }); math(g, `${a}^{k/${n}}\\text{ whole for}`, 236, 126, W); math(g, k.length ? `k = ${k.join(', ')}` : '\\text{no }k', 236, 152, { ...W, c: k.length ? 'pink' : 'green' }); rowC(g, 0.4, k.length ? '\\text{sizes do not decide it}' : '\\text{irreducible over }\\mathbb Q', end ? 1 : o, k.length ? 'pink' : 'green', 18); return; }
      if (at(3)) { const o = at(3); ['-1', '0', '1'].forEach((x, i) => { const X = 80 + 120 * i; math(g, `f(${x}) = ${[3, 2, 1][i] * (i === 1 ? 1 : 1)}`, X, 34, { size: 16, c: 'blue', o }); (i === 0 ? ['1', '-1', '3', '-3'] : i === 1 ? ['1', '-1', '2', '-2'] : ['1', '-1']).forEach((d, j) => node(g, d, [X, 72 + 32 * j], { r: 13, size: 13, c: HUES[j], o: clamp(o * 5 - j) })); }); rowC(g, 0, '4 \\cdot 4 \\cdot 2 = 32\\text{ triples of values}', o, 'ink', 16); rowC(g, 1.2, '\\text{each fixes one }g = ax^2 + bx + c', o, 'yellow', 17); return; }
      const box = [14, 10, 210, 190], XR = [-0.5, 4.5], YR = [-5, 5], o = at(0), [X, Y] = axes(g, box, XR, YR, o), f = (x) => (x - 1) * (x - 2) * (x - 3) * (x - 4 + 4) - 1; plot(g, f, box, XR, YR, { o }); g.line([[14, Y(-1)], [224, Y(-1)]], { c: 'pink', w: 1.5, o, dash: [5, 5] }); range(4, (i) => { g.dot([X(i), Y(-1)], { c: 'yellow', r: 6, o: clamp(o * 5 - i) }); math(g, String(i), X(i) + (i ? 0 : 10), Y(0) - 12, { size: 13, o }); }); const x = 238; math(g, 'f(a_i) = -1', x, 44, { ...W, c: 'yellow', o }); math(g, 'g(a_i)h(a_i) = -1', x, 84, { ...W, o: at(1) }); math(g, '(g + h)(a_i) = 0', x, 114, { ...W, c: 'green', o: at(1) }); rowC(g, 0, 'f = x(x - 1)(x - 2)(x - 3) - 1', o, 'blue'); rowC(g, 1.2, 'g + h = 0 \\Rightarrow f = -g^2\\text{: impossible}', at(2), 'red', 17);
    }, fade: [3, 4],
  },
};
void word;
