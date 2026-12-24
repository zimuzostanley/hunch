// Chapter 9, second part: periodic expansions, Pell, norms of convergents, irrationality of e and pi, Liouville, transcendence of e, three gaps, factoring.
import { boxes, chooser, clamp, factor, gcd, hud, math, notes, pt, range, slider, vis } from './lib.js';
import { convs } from './l09.js';
/** Complete quotients (P + sqrt d) / Q of sqrt d, one period and the first again: [P, Q, a]. */
const tails = (d) => { const a0 = Math.floor(Math.sqrt(d)), o = [[0, 1, a0]]; let P = 0, Q = 1, a = a0; do { P = a * Q - P; Q = (d - P * P) / Q; a = Math.floor((a0 + P) / Q); o.push([P, Q, a]); } while (a !== 2 * a0); return o; };
const big = (d) => { const t = tails(d), m = t.length - 1; let l = [], i = 0; const need = m % 2 ? 2 * m : m; while (l.length < need) { l.push(i === 0 ? t[0][2] : t[((i - 1) % m) + 1][2]); i++; } let [p0, q0, p, q] = [1n, 0n, BigInt(l[0]), 1n]; for (const x of l.slice(1)) [p0, q0, p, q] = [p, q, BigInt(x) * p + p0, BigInt(x) * q + q0]; return [p, q, m]; };
const nosq = range(59, (i) => i + 2).filter((d) => !Number.isInteger(Math.sqrt(d))), CB = Math.cbrt(2);
const polyF = (n) => { let f = [1]; const mul = (a, b) => { const o = Array(a.length + b.length - 1).fill(0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; }; range(n - 1, () => { f = mul(f, [0, 1]); }); range(n, () => { f = mul(f, [-1, 1]); }); let s0 = 0, s1 = 0, h = f; while (h.length) { s0 += h[0]; s1 += h.reduce((a, b) => a + b, 0); h = h.slice(1).map((x, i) => x * (i + 1)); } const k = gcd(Math.abs(s0), Math.abs(s1)) * Math.sign(s0); return [s1 / k, s0 / k]; };
const N14 = [9073, 1649, 2041, 4141, 7081], fsig = (n) => (n < 0 ? '-' : '') + (Math.abs(n) === 1 ? '1' : factor(Math.abs(n)).map(([p, e]) => (e > 1 ? `${p}${'  ²³⁴⁵⁶⁷⁸⁹'[e]}` : p)).join(' · '));
const sieve = (n, k) => { const o = []; const a0 = Math.floor(Math.sqrt(n)); let P = 0, Q = 1, a = a0, p0 = 1, p = a0 % n; for (let i = 0; i < k; i++) { P = a * Q - P; Q = (n - P * P) / Q; o.push([p, (i % 2 ? 1 : -1) * Q]); a = Math.floor((a0 + P) / Q); [p0, p] = [p, (a * p + p0) % n]; } return o; };

export default {
  9.7: {
    title: 'Why square roots repeat',
    beats: [
      { say: 'Expand $\\sqrt{23}$. The whole part is $4$. Turn the rest over: $\\frac1{\\sqrt{23} - 4} = \\frac{\\sqrt{23} + 4}7$. Every later number has this form too: $\\frac{P + \\sqrt{23}}Q$ with whole $P$ and $Q$.' },
      { say: 'Watch two numbers at once: $\\alpha$, and its conjugate $\\alpha\'$ with $-\\sqrt{23}$ in place of $\\sqrt{23}$. Both take the same step $x \\mapsto \\frac1{x - a}$. So each number is one point $(\\alpha, \\alpha\')$.' },
      { say: 'After the first step the point lies in a strip: $\\alpha > 1$ and $-1 < \\alpha\' < 0$. Such numbers are called reduced. It can never leave: $\\alpha\' - a < -1$, so $\\frac1{\\alpha\' - a}$ is again between $-1$ and $0$.' },
      { say: 'The strip holds only finitely many such numbers: there $0 < P < \\sqrt{23}$ and $0 < Q < 2\\sqrt{23}$. So some point comes twice, and from then on everything repeats.' },
      { say: 'The step can also be undone: from $\\beta = \\frac1{\\alpha - a}$ we read off $a$ as the whole part of $-\\frac1{\\beta\'}$. So the path closes at its first point. Reduced numbers repeat from the start (Galois).' },
      { say: 'Lagrange: every irrational root of a rational quadratic falls into the strip in the end, so its expansion repeats. Conversely, repeating gives $\\alpha = \\frac{r\\alpha + s}{t\\alpha + u}$, a quadratic equation.' },
      { say: 'Choose $d$ and see the closed path of $\\sqrt d$. The expansion is $[a_0; a_1, \\dots, 2a_0]$, repeating after $a_0$.' },
    ],
    controls: [slider('d', '$d$', 0, nosq.length - 1, 1, nosq.indexOf(23), (i) => String(nosq[Math.round(i)]))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, d = end ? nosq[Math.round(v.d)] : 23, t = tails(d), s = Math.sqrt(d), L = t.slice(1), M = L.map(([P, Q]) => [(P + s) / Q, (P - s) / Q]), top = end ? 2 * s + 1 : 10, X = (x) => 40 + (320 * Math.log(x)) / Math.log(top), Y = (y) => 40 - 130 * y, a = at(0), b = at(1);
      if (!end && b < 1) { L.slice(0, 4).forEach(([P, Q], i) => math(g, `\\tfrac{${P} + \\sqrt{23}}{${Q}}`, 70 + 88 * i, 90, { size: 20, c: i % 2 ? 'blue' : 'yellow', o: clamp(5 * a - i) * (1 - b) })); L.slice(0, 3).forEach((_, i) => g.arrow([104 + 88 * i, 90], [122 + 88 * i, 90], { c: 'soft', w: 2, o: clamp(5 * a - i - 1) * (1 - b) })); }
      if (b > 0 || end) {
        const o = end ? 1 : b, f = end ? 1 : at(2); g.rect(X(1), Y(0), X(top) - X(1), 130, { c: 'green', w: 1.6, fill: 0.14 * f, o: Math.max(0.35, f) * o }); math(g, '\\alpha', 374, 40, { size: 18, c: 'soft', o }); math(g, '\\alpha\'', 26, 106, { size: 18, c: 'soft', o }); math(g, '-1', 22, 170, { size: 16, c: 'soft', o }); math(g, '0', 26, 40, { size: 16, c: 'soft', o });
        const go = end ? 99 : 1 + at(2) * 1.2 + at(3) * 4 + (at(1) > 0.5 ? 0 : -1), n = M.length; M.forEach((m, i) => { const q = clamp(go - i); if (q <= 0) return; const nx = M[(i + 1) % n], e = clamp(go - i - 0.5); if (n > 1 && e > 0) { const A = [X(m[0]), Y(m[1])], B = [X(nx[0]), Y(nx[1])]; g.line([A, B], { c: i === n - 1 ? 'yellow' : 'blue', w: 2, o: 0.75, upto: e }); } g.dot([X(m[0]), Y(m[1])], { c: i ? 'blue' : 'yellow', r: n > 12 ? 4 : 6, o: q * o }); });
        if (!end && at(4) > 0) { const k = (at(4) * 4) % 4, i = Math.floor(k), A = M[(4 - i) % 4], B = M[(7 - i) % 4], z = k - i; g.dot([X(A[0]) + z * (X(B[0]) - X(A[0])), Y(A[1]) + z * (Y(B[1]) - Y(A[1]))], { c: 'pink', r: 8 }); }
      }
      if (end) { const l = t.map((x) => x[2]); math(g, `\\sqrt{${d}} = [${l[0]}; \\overline{${l.slice(1, 9).join(', ')}${l.length > 9 ? ', \\dots' : ''}}]`, 200, 212, { size: 20, c: 'yellow' }); math(g, `\\text{period } ${l.length - 1}`, 200, 248, { size: 18 }); return; }
      notes(g, at, [[0, '\\sqrt{23} = [4; 1, 3, 1, 8, 1, 3, 1, 8, \\dots]', 'yellow', 2, 1], [2, '\\alpha > 1,\\quad -1 < \\alpha\' < 0', 'green', 4, 0], [3, 'P \\in \\{1, \\dots, 4\\},\\quad Q \\in \\{1, \\dots, 9\\}', 'yellow', 4, 0.8], [4, 'a = \\lfloor -\\tfrac1{\\beta\'} \\rfloor', 'pink', 5, 0], [5, '\\alpha = [\\overline{1; 3, 1, 8}] = \\tfrac{r\\alpha + s}{t\\alpha + u}', 'yellow', undefined, 0]], { y: 206, dy: 38, size: 20 });
    },
  },
  9.8: {
    title: 'Pell’s equation',
    beats: [
      { say: 'Find whole $x, y$ with $x^2 - 2y^2 = 1$. These are lattice points on a hyperbola: $(1, 0)$, $(3, 2)$, $(17, 12)$. Write a solution as the number $u = x + y\\sqrt2$. The equation says that $u$ has norm $1$.' },
      { say: 'Norms multiply. So products of solutions are solutions: $(3 + 2\\sqrt2)^2 = 17 + 12\\sqrt2$, and the third power is $99 + 70\\sqrt2$. One solution with $y > 0$ gives infinitely many.' },
      { say: 'On a log scale the powers of the smallest solution $\\varepsilon$ stand at equal distances. If $u$ lies between two of them, then $u\\varepsilon^{-n}$ is a solution between $1$ and $\\varepsilon$. But $\\varepsilon$ was the smallest.' },
      { say: 'Why is there any solution for each $d$ that is not a square? Convergents satisfy $|p^2 - dq^2| < 1 + 2\\sqrt d$. So infinitely many pairs share only finitely many values, and one value $m$ comes infinitely often.' },
      { say: 'Take two of these with the same $m$ whose $p$ and $q$ also agree mod $|m|$. The sign of $q$ is free. Divide: the quotient has norm $1$, and its coordinates are whole. That is a solution with $y \\ne 0$.' },
      { say: 'To find the smallest one, use the convergent at the end of a period of $\\sqrt d$. Do not search: for $d = 61$ the smallest $x$ is $1766319049$.' },
      { say: 'Choose $d$. The bars show how many digits the smallest $x$ has for each $d$.' },
    ],
    controls: [slider('d', '$d$', 0, nosq.length - 1, 1, nosq.indexOf(29), (i) => String(nosq[Math.round(i)]))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bars = (o, hot, up) => { nosq.forEach((d, i) => { const n = String(big(d)[0]).length, h = 13 * n * clamp(up * nosq.length - i); g.rect(20 + 6.95 * i, 180 - h, 5, h, { c: d === hot ? 'yellow' : 'blue', fill: 0.6, w: 1, o }); }); g.line([[16, 180], [386, 180]], { c: 'soft', w: 1.5, o }); };
      if (end) { const d = nosq[Math.round(v.d)], [x, y, m] = big(d); bars(1, d, 1); math(g, `x^2 - ${d}y^2 = 1:\\quad x = ${x},\\ y = ${y}`, 200, 214, { size: 18, c: 'yellow' }); math(g, `\\text{period of } \\sqrt{${d}}: ${m}`, 200, 248, { size: 17 }); return; }
      const h = vis(at, 0, 2), S = 17, P = (x, y) => [40 + S * x, 214 - S * 0.95 * y]; if (h > 0) { g.line([P(0, 0), P(19, 0)], { c: 'faint', w: 1.4, o: h }); g.line([P(0, 0), P(18.4, 13)], { c: 'soft', w: 1.4, dash: [5, 5], o: h }); g.line(range(60, (i) => { const x = 1 + (17.4 * i * i) / 3481; return P(x, Math.sqrt((x * x - 1) / 2)); }), { c: 'blue', w: 2.4, o: h, upto: at(0) }); [[1, 0], [3, 2], [17, 12]].forEach(([x, y], i) => { const o = h * clamp(at(0) * 5 - i - 1); g.dot(P(x, y), { c: 'yellow', r: 7, o }); math(g, `(${x}, ${y})`, P(x, y)[0] + (i === 2 ? -44 : i ? 32 : -4), P(x, y)[1] + (i ? 0 : 18), { size: 17, c: 'yellow', o }); }); const k = at(1); if (k > 0) { const z = clamp(k * 1.3), x = 3 + 14 * z; g.dot(P(x, Math.sqrt((x * x - 1) / 2)), { c: 'pink', r: 6, o: h }); } }
      const l = vis(at, 2, 3); if (l > 0) { const X = (t) => 40 + 80 * t, y = 110; g.line([[24, y], [380, y]], { c: 'soft', w: 2, o: l }); range(5).forEach((i) => { g.dot([X(i), y], { c: 'yellow', r: 7, o: l * clamp(at(2) * 8 - i) }); math(g, i === 0 ? '1' : i === 1 ? '\\varepsilon' : `\\varepsilon^${i}`, X(i), y + 26, { size: 19, c: 'yellow', o: l }); }); const z = clamp(at(2) * 2 - 1), x = X(2.4 - 2 * z); g.dot([x, y], { c: 'red', r: 7, o: l }); math(g, z > 0.98 ? 'u\\varepsilon^{-2}' : 'u', x, y - 26, { size: 19, c: 'red', o: l }); }
      const b = vis(at, 3, 5); if (b > 0) { const c = convs([3, 1, 1, 1, 1, 6, 1, 1, 1, 1, 6]).slice(0, 9); boxes(g, [['p', ...c.map((x) => x[0])], ['q', ...c.map((x) => x[1])], ['', ...c.map(([p, q]) => p * p - 13 * q * q)]], { x: 6, y: 60, w: 38.5, h: 40, size: 14, look: (i, j) => { const val = j ? c[j - 1][0] ** 2 - 13 * c[j - 1][1] ** 2 : 0, hot = at(4) > 0 && (j === 2 || j === 8); return { c: hot ? 'yellow' : i === 2 && j ? (val > 0 ? 'green' : 'pink') : 'soft', fill: hot ? 0.4 : 0.14, o: b * (j === 0 ? 1 : clamp(at(3) * 12 - j)) }; } }); }
      if (at(5) > 0) bars(at(5), 61, at(5));
      notes(g, at, [[0, 'x^2 - 2y^2 = 1', 'blue', 1, 0], [1, '(3 + 2\\sqrt2)^2 = 17 + 12\\sqrt2', 'yellow', 2, 0], [2, '1 < u\\varepsilon^{-n} < \\varepsilon', 'red', 3, 0.6], [3, 'd = 13:\\quad |p^2 - 13q^2| < 1 + 2\\sqrt{13}', 'yellow', 4, 0], [4, '\\tfrac{256 - 71\\sqrt{13}}{4 + \\sqrt{13}} = 649 - 180\\sqrt{13}', 'yellow', 5, 0], [5, 'd = 61:\\quad x = 1766319049', 'yellow', undefined, 0]], { y: 244, size: 20 });
    }, fade: [3],
  },
  9.9: {
    title: 'Minus one, and other values',
    beats: [
      { say: 'Work out $p^2 - 13q^2$ for the convergents of $\\sqrt{13} = [3; 1, 1, 1, 1, 6, \\dots]$: $-4, 3, -3, 4, -1$. The size is the $Q$ from the expansion, and the sign alternates.' },
      { say: 'The size is $1$ exactly at the end of a period: $Q = 1$ means that the next number is $a_0 + \\sqrt{13}$, and the period starts again. For odd length the sign there is minus.' },
      { say: 'Every solution of $x^2 - dy^2 = \\pm1$ is a convergent, since $\\left|\\sqrt d - \\frac xy\\right| < \\frac1{2y^2}$. So $x^2 - dy^2 = -1$ has a solution exactly if the period is odd.' },
      { say: 'No congruence decides this. For $d = 34$ the equation $x^2 - 34y^2 = -1$ has solutions mod every number. But $\\sqrt{34} = [5; 1, 4, 1, 10, \\dots]$ has the even period $4$. So there is no whole solution.' },
      { say: 'For another value such as $x^2 - 2y^2 = 7$, multiply a solution by $\\varepsilon = 3 + 2\\sqrt2$ to get the next. From $(3, -1)$ comes $(5, 3)$, from $(3, 1)$ comes $(13, 9)$: two classes.' },
      { say: 'Some families have short periods: $\\sqrt{n^2 + 1} = [n; 2n, 2n, \\dots]$, so $n^2 - (n^2 + 1) = -1$ is at once the smallest solution.' },
      { say: 'Choose $d$ and read the values. A value $-1$ appears only for odd periods.' },
    ],
    controls: [chooser('k', '$d$', [7, 10, 13, 19, 29, 34], 2, (d) => `$${d}$`)],
    draw(g, at, v) {
      const end = at(6) > 0, tab = (d, n, o, go, y) => { const t = tails(d), m = t.length - 1, a = range(n, (i) => (i ? t[((i - 1) % m) + 1][2] : t[0][2])), c = convs(a), w = 344 / n; boxes(g, [['a', ...a], ['p', ...c.map((x) => x[0])], ['q', ...c.map((x) => x[1])], ['', ...c.map(([p, q]) => p * p - d * q * q)]], { x: 14, y, w: w > 40 ? 40 : w, h: 34, size: 14, look: (i, j) => { const val = j ? c[j - 1][0] ** 2 - d * c[j - 1][1] ** 2 : 0, one = Math.abs(val) === 1; return { c: j && i === 3 ? (one ? 'yellow' : val > 0 ? 'green' : 'pink') : 'soft', fill: i === 3 && one ? 0.5 : 0.14, o: o * (j ? clamp(go - j) : 1) }; } }); return m; };
      if (end) { const d = [7, 10, 13, 19, 29, 34][Math.round(v.k)], m = tab(d, 8, 1, 99, 30); math(g, `\\sqrt{${d}} \\text{ has period } ${m}`, 200, 200, { size: 20, c: 'yellow' }); return; }
      hud(g); const a = vis(at, 0, 3); if (a > 0) tab(13, 8, a, at(0) * 6 + at(1) * 4, 26); const b = vis(at, 3, 4); if (b > 0) tab(34, 8, b, at(3) * 9, 26);
      const c = vis(at, 4, 5); if (c > 0) { const S = 21, P = (x, y) => [60 + S * x, 160 - 10.5 * y]; [1, -1].forEach((s) => g.line(range(50, (i) => { const y = (s * i * (s > 0 ? 10 : 4)) / 49; return P(Math.sqrt(7 + 2 * y * y), y); }), { c: 'blue', w: 2, o: c })); [[3, -1, 'pink'], [5, 3, 'pink'], [3, 1, 'yellow'], [13, 9, 'yellow']].forEach(([x, y, col], i) => { const o = c * clamp(at(4) * 6 - i); g.dot(P(x, y), { c: col, r: 6, o }); math(g, `(${x}, ${y})`, P(x, y)[0] + (i ? 34 : -34), P(x, y)[1] + (i === 2 ? 0 : 6), { size: 16, c: col, o }); }); }
      const f = at(5); if (f > 0) range(5, (i) => i + 1).forEach((n) => math(g, `\\sqrt{${n * n + 1}} = [${n}; ${2 * n}, ${2 * n}, \\dots]`, 200, 20 + 34 * n, { size: 19, c: n % 2 ? 'yellow' : 'blue', o: clamp(f * 7 - n) }));
      notes(g, at, [[0, 'p_n^2 - 13q_n^2 = (-1)^{n+1}Q_{n+1}', 'yellow', 1, 0], [1, '18^2 - 13 \\cdot 5^2 = -1', 'yellow', 2, 0.4], [2, 'x^2 - dy^2 = -1 \\iff \\text{odd period}', 'yellow', 3, 0], [3, '35^2 - 34 \\cdot 6^2 = 1', 'yellow', 4, 0.6], [4, '(3 - \\sqrt2)(3 + 2\\sqrt2) = 5 + 3\\sqrt2', 'pink', 5, 0], [5, 'n^2 - (n^2 + 1) \\cdot 1^2 = -1', 'yellow', undefined, 0]], { y: 236, size: 20 });
    }, fade: [5],
  },
  '9.10': {
    title: 'A whole number between 0 and 1',
    beats: [
      { say: 'Cut off $e = 1 + 1 + \\frac1{2!} + \\frac1{3!} + \\dots$ after $\\frac1{n!}$. The rest is positive and less than $\\frac1{n \\cdot n!}$. So $e$ lies strictly between two neighbouring multiples of $\\frac1{n!}$.' },
      { say: 'If $e = \\frac pq$, then $e$ would be a multiple of $\\frac1{q!}$. But it lies strictly between two of them. So $e$ is irrational: good approximations prove it.' },
      { say: 'For $\\pi$ the same idea needs an integral. Suppose $\\pi = \\frac ab$. Take $f(x) = \\frac{x^n(a - bx)^n}{n!}$. This arch is zero at $0$ and at $\\pi$, and positive between.' },
      { say: 'All derivatives of $f$ at $0$ and $\\pi$ are whole numbers: up to order $n - 1$ they vanish, and later each carries a factor $n!$ that cancels the denominator.' },
      { say: 'Put $F = f - f\'\' + f^{(4)} - \\dots$. Then $F\' \\sin x - F \\cos x$ has the derivative $f \\sin x$. So $\\int_0^\\pi f \\sin x\\,dx = F(0) + F(\\pi)$, a whole number, and positive.' },
      { say: 'But the integral is at most $\\pi\\frac{c^n}{n!}$ with $c = \\frac{\\pi a}4$, and $n!$ wins. For large $n$ it lies between $0$ and $1$. No whole number does. So $\\pi$ is irrational.' },
      { say: 'Choose $a$, the numerator that $\\pi = \\frac ab$ was supposed to have. The curve is $\\pi\\frac{c^n}{n!}$ on a scale of powers of ten. It always falls below $1$.' },
    ],
    controls: [slider('a', '$a$', 3, 40, 1, 22)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bound = (a, o, up) => g.panel([40, 20, 330, 190], [0, 110, -8, 14], (h) => { const c = (Math.PI * a) / 4; let l = Math.log10(Math.PI), pts = [[0, l]]; range(110, (i) => i + 1).forEach((n) => { l += Math.log10(c / n); pts.push([n, l]); }); h.line([[0, 0], [110, 0]], { c: 'red', w: 2, o }); pts = pts.filter((p) => p[1] > -8 && p[1] < 14); h.line(pts, { c: 'yellow', w: 2.6, o, upto: up }); const k = pts.find((p, i) => i > 0 && p[1] < 0 && p[0] > c); if (k) h.dot(k, { c: 'yellow', r: 6, o: o * clamp(up * 3 - 1.6) }); return k; });
      if (end || at(5) > 0) { const o = end ? 1 : at(5), a = end ? v.a : 22; bound(a, o, end ? 1 : at(5)); math(g, '1', 26, 141, { size: 17, c: 'red', o }); if (end) { const c = (Math.PI * a) / 4; let l = Math.log(Math.PI), n = 0; while (l >= 0) { n++; l += Math.log(c / n); } math(g, `\\pi\\tfrac{c^n}{n!} < 1 \\text{ from } n = ${n} \\text{ on}`, 200, 236, { size: 20, c: 'yellow' }); return; } }
      const e = vis(at, 0, 2); if (e > 0) range(4).forEach((k) => { const n = k + 1, F = [1, 1, 2, 6, 24][n], o = e * clamp(at(0) * 5 - k), y = 40 + 46 * k, lo = Math.floor(Math.E * F), x = 60 + 280 * (Math.E * F - lo); if (o <= 0) return; g.line([[60, y], [340, y]], { c: 'soft', w: 2, o }); [60, 340].forEach((z, i) => { g.line([[z, y - 7], [z, y + 7]], { c: 'blue', w: 2.5, o }); math(g, `\\tfrac{${lo + i}}{${F}}`, z + (i ? 24 : -24), y, { size: 17, c: 'blue', o }); }); g.dot([x, y], { c: 'yellow', r: 6, o }); if (at(1) > 0) g.ring?.([x, y], 10 + 4 * Math.sin(at(1) * 9), { c: 'yellow', o }); if (k === 0) math(g, 'e', x, y - 18, { size: 18, c: 'yellow', o }); });
      const f = vis(at, 2, 5); if (f > 0) { const Y = 190, X = (x) => 50 + (300 * x) / Math.PI, n = 1 + Math.round(at(3) * 3), hh = (x) => ((x * (Math.PI - x)) / (Math.PI * Math.PI / 4)) ** n * (at(4) > 0 ? 1 - at(4) * (1 - Math.sin(x)) : 1), c = range(61, (i) => { const x = (Math.PI * i) / 60; return [X(x), Y - 140 * hh(x)]; }); g.line([[30, Y], [370, Y]], { c: 'soft', w: 2, o: f }); if (at(4) > 0) g.poly(c, { c: 'blue', w: 0, fill: 0.3, o: f * at(4) }); g.line(c, { c: 'blue', w: 2.6, o: f, upto: at(2) }); [0, Math.PI].forEach((x, i) => { g.dot([X(x), Y], { c: 'yellow', r: at(3) > 0 ? 7 : 5, o: f }); math(g, i ? '\\pi' : '0', X(x), Y + 20, { size: 18, c: 'yellow', o: f }); }); }
      notes(g, at, [[0, '\\tfrac m{n!} < e < \\tfrac{m + 1}{n!}', 'yellow', 1, 1], [1, 'e = \\tfrac pq = \\tfrac{p(q - 1)!}{q!}\\ ?', 'red', 2, 0], [2, 'f(x) = \\tfrac{x^n(a - bx)^n}{n!}', 'blue', 3, 0], [3, 'f^{(k)}(0),\\ f^{(k)}(\\pi) \\in \\mathbb Z', 'yellow', 4, 0], [4, '\\int_0^\\pi f \\sin x\\,dx = F(0) + F(\\pi) \\ge 1', 'yellow', 5, 0], [5, '0 < \\text{whole number} < 1\\ ?', 'red', undefined, 0.8]], { y: 240, size: 20 });
    }, fade: [2, 5],
  },
  9.11: {
    title: 'Too close to be algebraic',
    beats: [
      { say: 'Let $\\alpha = \\sqrt[3]2$, a root of $f(x) = x^3 - 2$. Take a fraction $\\frac pq$ close to it. Then $f\\left(\\frac pq\\right) = \\frac{p^3 - 2q^3}{q^3}$, and this is not zero.' },
      { say: 'So its size is at least $\\frac1{q^3}$: the numerator is a whole number. And the graph has a bounded slope $M$ near $\\alpha$, so $\\frac1{q^3} \\le \\left|f\\left(\\frac pq\\right)\\right| \\le M\\left|\\alpha - \\frac pq\\right|$.' },
      { say: 'Liouville: if $\\alpha$ is algebraic of degree $d \\ge 2$, then $\\left|\\alpha - \\frac pq\\right| \\ge \\frac c{q^d}$ for all $\\frac pq$, with some $c > 0$. Algebraic numbers keep fractions at a distance.' },
      { say: 'Now build a number that breaks this for every $d$: $\\lambda = \\sum 10^{-k!}$, with digits $1$ at the places $1, 2, 6, 24, \\dots$. The gaps grow very fast.' },
      { say: 'Cut after the place $n!$: a fraction with $q = 10^{n!}$. The error is below $2 \\cdot 10^{-(n+1)!} = \\frac2{q^{n+1}}$. No $\\frac c{q^d}$ stays below that. So $\\lambda$ is transcendental.' },
      { say: 'Roth proved much more (stated only): for algebraic irrational $\\alpha$ and $\\mu > 2$ only finitely many $\\frac pq$ have $\\left|\\alpha - \\frac pq\\right| < \\frac1{q^\\mu}$. So $x^3 - 2y^3 = m \\ne 0$ has finitely many whole solutions.' },
      { say: 'Told without proof: by Lindemann and Weierstrass $e^a$ is transcendental for algebraic $a \\ne 0$. So $\\pi$ is, as $e^{i\\pi} = -1$. By Gelfond and Schneider so is $a^b$ for algebraic $a \\ne 0, 1$ and irrational algebraic $b$.' },
      { say: 'Much is still unsettled. That $e + \\pi$ is irrational is only claimed: a machine-checked proof that $e$ and $\\pi$ are algebraically independent appeared in December 2026, not yet refereed. For Euler\'s $\\gamma$ it is open.' },
      { say: 'Each dot is a denominator $q$, with the height $q^\\mu\\left|\\sqrt[3]2 - \\frac pq\\right|$. Choose $\\mu$. Above $2$ the dots leave the red line $1$ behind.' },
    ],
    controls: [slider('m', '$\\mu$', 1.4, 3.2, 0.1, 2, (x) => x.toFixed(1))],
    draw(g, at, v) {
      hud(g); if (at(8) > 0) { const X = (q) => 40 + (330 * Math.log(q)) / Math.log(200), Y = (y) => clamp(130 - 36 * Math.log10(y), 14, 214); g.line([[36, 130], [374, 130]], { c: 'red', w: 2 }); math(g, '1', 22, 130, { size: 17, c: 'red' }); let n = 0; range(200, (i) => i + 1).forEach((q) => { const e = q ** v.m * Math.abs(CB - Math.round(q * CB) / q); if (e < 1) n++; g.dot([X(q), Y(e)], { c: e < 1 ? 'yellow' : 'blue', r: 3.6, o: 0.85 }); }); math(g, 'q', 374, 226, { size: 17, c: 'soft' }); math(g, `\\text{below } 1 \\text{ up to } q = 200: ${n}`, 200, 252, { size: 19, c: 'yellow' }); return; }
      const a = vis(at, 0, 3); if (a > 0) g.panel([40, 20, 320, 180], [1.05, 1.5, -1, 1.4], (h) => { h.line([[1.05, 0], [1.5, 0]], { c: 'soft', w: 1.6, o: a }); h.plot((x) => x ** 3 - 2, 1.05, 1.49, { c: 'blue', w: 2.6, o: a, upto: at(0) }); h.dot([CB, 0], { c: 'yellow', r: 7, o: a }); const x = 1.4 - 0.07 * at(1) - 0.03 * at(2), y = x ** 3 - 2; h.line([[x, 0], [x, y]], { c: 'red', w: 3, o: a * at(0) }); h.line([[CB, 0], [x, 0]], { c: 'pink', w: 4, o: a * at(1) }); h.dot([x, y], { c: 'red', r: 5, o: a * at(0) }); });
      if (a > 0) { math(g, '\\alpha', 172, 138, { size: 19, c: 'yellow', o: a }); math(g, '\\tfrac pq', 292 - 50 * at(1) - 21 * at(2), 146, { size: 19, c: 'red', o: a * at(0) }); }
      const d = vis(at, 3, 5); if (d > 0) { const pos = [1, 2, 6, 24]; range(30).forEach((i) => { const one = pos.includes(i + 1), r = Math.floor(i / 10), c = i % 10, o = d * clamp(at(3) * 34 - i), cutOff = at(4) > 0 && i >= 6; g.rect(50 + 30 * c, 40 + 46 * r, 27, 36, { c: one ? (cutOff ? 'red' : 'yellow') : 'soft', fill: one ? 0.4 : at(4) > 0 && i < 6 ? 0.2 * at(4) : 0.05, w: 1.4, o }); math(g, one ? '1' : '0', 63.5 + 30 * c, 58 + 46 * r, { size: 17, c: one ? (cutOff ? 'red' : 'yellow') : 'soft', o }); }); math(g, '0.', 32, 58, { size: 18, o: d }); }
      [[6, [['e^{\\sqrt2}', 'blue'], ['\\pi', 'blue'], ['2^{\\sqrt2}', 'blue']], '\\text{transcendental}', 'green'], [7, [['e + \\pi', 'yellow'], ['e\\pi', 'yellow'], ['\\gamma', 'red']], '', 'soft']].forEach(([b, L, w, col]) => { const t = vis(at, b, b + 1); if (t > 0) L.forEach(([s, c], i) => { const o = t * clamp(at(b) * 5 - i), y = 50 + 50 * i; g.dot([90, y], { c, r: 14, o: o * 0.5 }); math(g, s, 170, y, { size: 22, o }); math(g, b === 7 ? ['\\text{irrational: claimed}', '\\text{irrational: claimed}', '\\text{irrational: open}'][i] : w, 290, y, { size: 18, c: b === 7 ? c : col, o }); }); });
      const r = vis(at, 5, 6); if (r > 0) { [['\\text{Liouville}', '\\mu \\le d'], ['\\text{Thue}', '\\mu \\le \\tfrac d2 + 1'], ['\\text{Roth}', '\\mu \\le 2']].forEach(([n, t], i) => { const o = clamp(r * 4 - i), y = 56 + 52 * i; math(g, n, 100, y, { size: 19, o }); math(g, t, 196, y, { size: 20, c: 'yellow', o }); g.rect(250, y - 9, 120 * [1, 0.75, 0.4][i] * o, 18, { c: 'blue', fill: 0.4, w: 1.4, o }); }); }
      notes(g, at, [[0, 'f\\left(\\tfrac pq\\right) = \\tfrac{p^3 - 2q^3}{q^3}', 'red', 1, 0], [1, '\\tfrac1{q^3} \\le M\\left|\\alpha - \\tfrac pq\\right|', 'pink', 2, 0], [2, '\\left|\\alpha - \\tfrac pq\\right| \\ge \\tfrac c{q^d}', 'yellow', 3, 0], [3, '\\lambda = 0.110001000\\dots', 'yellow', 4, 0], [4, '\\left|\\lambda - \\tfrac pq\\right| < \\tfrac2{q^{n+1}},\\quad q = 10^{n!}', 'yellow', 5, 0], [5, '\\text{largest exponent, degree } d', 'soft', 6, 0], [6, 'e^{i\\pi} = -1', 'green', 7, 0], [7, '\\text{claimed} \\ne \\text{proved}', 'yellow', undefined, 0]], { y: 232, size: 20 });
    }, fade: [5],
  },
  9.12: {
    title: 'The number e is transcendental',
    beats: [
      { say: 'Suppose $a_0 + a_1e + \\dots + a_me^m = 0$ with whole $a_k$ and $a_0 \\ne 0$. Hermite looks for one whole number $F(0)$ so that all of $e^kF(0)$ lie very near to whole numbers $F(k)$.' },
      { say: 'Take a polynomial $f$ and put $F = f + f\' + f\'\' + \\dots$. Then $(e^{-x}F)\' = -e^{-x}f$. So $e^kF(0) - F(k) = e^k\\int_0^k e^{-t}f(t)\\,dt$. If $f$ is small on $[0, m]$, both sides are near.' },
      { say: 'Choose $f(x) = \\frac{x^{p-1}(x - 1)^p \\cdots (x - m)^p}{(p - 1)!}$ with a prime $p$. The zeros press it down, and $(p - 1)!$ makes it tiny.' },
      { say: 'At $1, \\dots, m$ the zero has order $p$. So each $F(k)$ is a whole number divisible by $p$. At $0$ the order is only $p - 1$: one term survives, and $p \\nmid F(0)$ as soon as $p > m$.' },
      { say: 'Multiply the supposed equation by $F(0)$ and replace each $e^kF(0)$ by $F(k)$. The whole number $a_0F(0) + a_1F(1) + \\dots + a_mF(m)$ is then as small as we like.' },
      { say: 'But for $p > |a_0|$ it is not divisible by $p$: every term but the first is. So it is not $0$, and its size is at least $1$. A contradiction.' },
      { say: 'For $m = 1$ the quotient $\\frac{F(1)}{F(0)}$ comes close to $e$. Choose the order $p$; any whole number from $2$ on works for this.' },
    ],
    controls: [slider('p', '$p$', 2, 7, 1, 3)],
    draw(g, at, v) {
      hud(g); const fact = (n) => range(n, (i) => i + 1).reduce((a, b) => a * b, 1), end = at(6) > 0, f = (p, m) => (x) => (x ** (p - 1) * range(m, (i) => (x - i - 1) ** p).reduce((a, b) => a * b, 1)) / fact(p - 1);
      if (end) { const p = v.p, F = f(p, 1), [a, b] = polyF(p); let mx = 0; range(101).forEach((i) => { mx = Math.max(mx, Math.abs(F(i / 100))); }); g.panel([50, 20, 300, 130], [0, 1, -1.1, 1.1], (h) => { h.line([[0, 0], [1, 0]], { c: 'soft', w: 1.5 }); h.plot((x) => F(x) / mx, 0, 1, { c: 'blue', w: 2.6 }); }); math(g, `\\text{largest } |f|: ${mx < 0.001 ? mx.toExponential(1).replace(/e-(\d+)/, ' \\cdot 10^{-$1}') : mx.toFixed(4)}`, 200, 166, { size: 17, c: 'blue' }); math(g, `\\tfrac{${a}}{${b}} = ${(a / b).toFixed(10)}`, 200, 204, { size: 20, c: 'yellow' }); math(g, 'e = 2.7182818284\\dots', 200, 246, { size: 19 }); return; }
      const n = vis(at, 0, 1), X = (x) => 40 + 320 * (x / 60); if (n > 0) { g.line([[30, 110], [370, 110]], { c: 'soft', w: 2, o: n }); [[7, 7], [19.03, 19], [51.72, 52]].forEach(([x, k], i) => { const o = n * clamp(at(0) * 5 - i); g.line([[X(k), 98], [X(k), 122]], { c: 'blue', w: 2.4, o }); g.dot([X(x), 110], { c: 'yellow', r: 6, o }); math(g, ['F(0)', 'eF(0)', 'e^2F(0)'][i], X(x), 80, { size: 18, c: 'yellow', o }); math(g, i ? `F(${i})` : '7', X(k), 142, { size: 18, c: 'blue', o }); }); }
      const c = vis(at, 1, 4); if (c > 0) { const k = at(2) > 0 ? 2 + Math.floor(at(2) * 2.99) : 2, F = f(k, 2), G = (x) => 3.4 * F(x); g.panel([40, 20, 320, 180], [-0.1, 2.1, -1.7, 1.7], (h) => { h.line([[-0.1, 0], [2.1, 0]], { c: 'soft', w: 1.6, o: c }); h.plot(G, 0, 2.05, { c: 'blue', w: 2.6, o: c, upto: at(1) }); [0, 1, 2].forEach((x) => h.dot([x, 0], { c: x ? 'green' : 'yellow', r: at(3) > 0 ? 8 : 5, o: c })); }); [0, 1, 2].forEach((x) => { const px = 40 + (320 * (x + 0.1)) / 2.2; math(g, String(x), px, 130, { size: 17, c: x ? 'green' : 'yellow', o: c }); if (at(3) > 0) math(g, x ? 'p \\mid F' : 'p \\nmid F', px + (x === 0 ? 22 : x === 2 ? -10 : 0), 152, { size: 17, c: x ? 'green' : 'yellow', o: at(3) * c }); }); }
      const s = at(4); if (s > 0) { ['a_0F(0)', 'a_1F(1)', '\\cdots', 'a_mF(m)'].forEach((t, i) => { const o = clamp(s * 5 - i), z = at(5); g.rect(24 + 91 * i, 66, 78, 48, { c: i ? 'green' : 'yellow', fill: 0.14 + 0.2 * z, w: 1.8, o }); math(g, t, 63 + 91 * i, 90, { size: 18, o }); if (i < 3) math(g, '+', 108.5 + 91 * i, 90, { size: 18, c: 'soft', o }); if (z > 0) math(g, i ? 'p \\text{ divides}' : '\\text{not } p', 63 + 91 * i, 136, { size: 16, c: i ? 'green' : 'yellow', o: z }); }); }
      notes(g, at, [[0, 'e^kF(0) \\approx F(k)', 'yellow', 1, 0], [1, 'e^kF(0) - F(k) = e^k\\int_0^k e^{-t}f(t)\\,dt', 'yellow', 2, 0], [2, 'f(x) = \\tfrac{x^{p-1}(x - 1)^p(x - 2)^p}{(p - 1)!}', 'blue', 3, 0], [3, 'F(0) \\equiv ((-1)^m m!)^p \\pmod p', 'yellow', 4, 0], [4, '|a_0F(0) + \\dots + a_mF(m)| < 1', 'yellow', 5, 0.6], [5, '\\text{whole, not } 0, \\text{ and smaller than } 1\\ ?', 'red', undefined, 0.4]], { y: 236, size: 20 });
    }, fade: [4],
  },
  9.13: {
    title: 'Three gaps',
    beats: [
      { say: 'Put the points $0, \\alpha, 2\\alpha, 3\\alpha, \\dots$ on a circle of length $1$, always turning by the same irrational $\\alpha$. After $N$ points the circle is cut into $N$ gaps.' },
      { say: 'Colour the gaps by their length. However many points there are, there are never more than three lengths. And if there are three, the longest is the sum of the other two.' },
      { say: 'Why? Turn a gap by $\\alpha$. Its ends move to the next points, and it is a gap again. This fails only if an end is the last point, or if the point $0$ now lies inside, as $0$ is the one point that comes from no other.' },
      { say: 'The first case holds for the two gaps beside the last point, the second for one gap at most. So each gap, turned on and on, ends at one of three gaps, with the same length.' },
      { say: 'The case of two lengths happens again and again, for instance when $N$ is the denominator of a convergent. Then the points are spread most evenly.' },
      { say: 'Choose the turn and the number of points.' },
    ],
    controls: [slider('n', '$N$', 2, 40, 1, 12), slider('a', '$\\alpha$', 0.05, 0.48, 0.005, 0.38, (x) => x.toFixed(3))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, a = end ? v.a + 0.000317 : (3 - Math.sqrt(5)) / 2 + 0.013, N = end ? v.n : at(4) > 0 ? [2, 3, 5][Math.min(2, Math.floor(at(4) * 3))] : 2 + Math.round(at(0) * 8), c = [135, 125], R = 96, pts = range(N, (k) => [(k * a) % 1, k]).sort((x, y) => x[0] - y[0]), gaps = pts.map((p, i) => [p, pts[(i + 1) % N], ((pts[(i + 1) % N][0] - p[0] + 1) % 1) || 1]), len = [...new Set(gaps.map((x) => x[2].toFixed(6)))].sort((x, y) => x - y), col = end ? 1 : at(1), H = ['blue', 'green', 'yellow'];
      gaps.forEach(([p, , l]) => { const k = len.indexOf(l.toFixed(6)); g.circle(c, R, { from: 360 * p[0] - 90, to: 360 * (p[0] + l) - 90, c: col > 0 ? H[k] : 'soft', w: col > 0 ? 7 : 3 }); });
      pts.forEach(([t, k]) => { const p = pt(c, R, 90 - 360 * t); g.dot(p, { c: k === 0 ? 'red' : 'ink', r: N > 24 ? 3.5 : 5 }); if (N < 17) { const q = pt(c, R + 16, 90 - 360 * t); math(g, String(k), q[0], q[1], { size: 15, c: k === 0 || k === N - 1 ? 'red' : 'ink' }); } });
      if (col > 0) len.forEach((l, i) => { const y = 60 + 42 * i; g.line([[262, y], [262 + Math.min(110, 260 * l), y]], { c: H[i], w: 7, o: col }); math(g, Number(l).toFixed(3), 292, y + 18, { size: 16, c: H[i], o: col }); });
      const t = vis(at, 2, 4); if (t > 0 && !end) { const G = gaps.find((x) => x[0][1] === 0) ?? gaps[0], z = at(3) > 0 ? 1 + at(3) * 3 : at(2), s = G[0][0] + z * a; g.circle(c, R - 18, { from: 360 * s - 90, to: 360 * (s + G[2]) - 90, c: 'pink', w: 6, o: t }); }
      if (end) { math(g, `${N} \\text{ points}, ${len.length} ${len.length > 1 ? '\\text{ lengths}' : '\\text{ length}'}`, 200, 254, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, '0, \\alpha, 2\\alpha, \\dots, (N - 1)\\alpha', 'yellow', 1, 0], [1, '\\text{at most three lengths}', 'yellow', 2, 0], [2, '\\text{turn a gap by } \\alpha', 'pink', 3, 0], [3, '2 + 1 = 3 \\text{ gaps where the turning stops}', 'yellow', 4, 0], [4, '\\text{two lengths}', 'yellow', undefined, 0.9]], { y: 256, size: 19 });
    },
  },
  9.14: {
    title: 'Convergents that factor a number',
    beats: [
      { say: 'To factor $n = 9073$, look for $x^2 \\equiv y^2 \\pmod n$ with $x \\not\\equiv \\pm y$. Then $n$ divides $(x - y)(x + y)$ but neither factor. So $\\gcd(x + y, n)$ is a proper factor.' },
      { say: 'Small squares mod $n$ are easy to combine. A random square mod $n$ is as large as $n$. But for the convergents $\\frac pq$ of $\\sqrt n$ the number $p^2 - nq^2$ is below $2\\sqrt n$ in size, and it is $\\equiv p^2$.' },
      { say: 'List $p$ mod $n$ and these small values with their factors: $-48, 139, -7, 87, -27, \\dots$. Values with only small primes are useful. Large primes such as $139$ are dropped.' },
      { say: 'No value is a square itself. But two of them multiply to one: $(-48) \\cdot (-27) = 1296 = 36^2$. In general one looks for exponents that add up to even numbers: linear algebra mod $2$.' },
      { say: 'So $(95 \\cdot 2619)^2 \\equiv 36^2$. Here $95 \\cdot 2619 \\equiv 3834$, and $\\gcd(3834 + 36, 9073) = 43$. Indeed $9073 = 43 \\cdot 211$.' },
      { say: 'Choose $n$ and look for values, or products of values, that are squares.' },
    ],
    controls: [chooser('k', '$n$', N14, 0, (n) => `$${n}$`)],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? N14[Math.round(v.k)] : 9073, L = sieve(n, 6), go = end ? 99 : at(2) * 7, tab = (o) => boxes(g, [['p mod n', 'p² − nq²', 'factors'], ...L.map(([p, r]) => [p, r, fsig(r)])], { x: 50, y: 14, w: 100, h: 28, size: 16, look: (i) => { const hot = !end && at(3) > 0 && (i === 1 || i === 5); return { c: hot ? 'yellow' : 'soft', fill: hot ? 0.4 * at(3) : i ? 0.1 : 0.2, o: o * (i ? clamp(go - i + 1) : 1) }; } });
      hud(g); const a = vis(at, 0, 1); if (a > 0) { ['(x - y)(x + y)', '43 \\cdot 211'].forEach((t, i) => math(g, t, 200, 70 + 90 * i, { size: 24, c: i ? 'yellow' : 'ink', o: a * clamp(at(0) * 3 - i) })); [[166, 178], [234, 224]].forEach(([p, q], i) => g.arrow([q, 142], [p, 90], { c: i ? 'green' : 'blue', w: 2.2, o: a * clamp(at(0) * 3 - 1.6) })); }
      const b = vis(at, 1, 2); if (b > 0) { g.line([[40, 190], [370, 190]], { c: 'soft', w: 2, o: b }); g.line([[40, 190 - 150], [370, 40]], { c: 'faint', w: 1.6, dash: [5, 5], o: b }); math(g, 'n', 24, 40, { size: 18, c: 'soft', o: b }); range(10).forEach((i) => { const h1 = 150 * (((101 + 37 * i) ** 2 % 9073) / 9073), h2 = (150 * Math.abs(sieve(9073, 10)[i][1])) / 9073, z = clamp(at(1) * 11 - i); g.rect(52 + 31 * i, 190 - h1 * z, 11, h1 * z, { c: 'blue', fill: 0.4, w: 1.2, o: b }); g.rect(66 + 31 * i, 190 - Math.max(2, h2) * z, 9, Math.max(2, h2) * z, { c: 'yellow', fill: 0.8, w: 1.2, o: b }); }); }
      if (end) { tab(1); math(g, `${n} = ${factor(n).map((f) => f[0]).join(' \\cdot ')}`, 200, 240, { size: 20, c: 'yellow' }); return; }
      const c = vis(at, 2); if (c > 0) tab(c);
      notes(g, at, [[0, 'n \\mid (x - y)(x + y)', 'yellow', 1, 0], [1, '|p^2 - nq^2| < 2\\sqrt n', 'yellow', 2, 0], [2, 'p^2 \\equiv p^2 - nq^2 \\pmod n', 'soft', 3, 0], [3, '(-48) \\cdot (-27) = 36^2', 'yellow', 4, 0], [4, '\\gcd(3870, 9073) = 43', 'yellow', undefined, 0]], { y: 238, size: 20 });
    },
  },
};
