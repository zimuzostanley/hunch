// Chapter 3, second part: averages, lattice points, densities, the matrix of gcds.
import { boxes, clamp, chooser, factor, gcd, hud, math, notes, plane, range, slider, vis, word } from './lib.js';
const mu = (n) => { const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : (-1) ** f.length; }, dn = (n) => factor(n).reduce((s, [, k]) => s * (k + 1), 1), phi = (n) => factor(n).reduce((m, [p]) => (m / p) * (p - 1), n), G = 0.5772156649, tab = (N, f) => { const t = [0]; for (let i = 1; i <= N; i++) t.push(t[i - 1] + f(i)); return t; };
const DN = range(401, (n) => (n ? dn(n) : 0)), SD = tab(400, (n) => DN[n]), SP = tab(400, phi), SM = tab(400, (n) => mu(n) ** 2);
/** A frame for curves: returns the place of (x, y). */
const frame = (g, X, Y, { x0 = 40, y0 = 190, w = 340, h = 170, o = 1, xt = [], yt = [] } = {}) => { const P = (x, y) => [x0 + (w * x) / X, y0 - (h * y) / Y]; g.line([P(0, Y), P(0, 0), P(X, 0)], { c: 'soft', w: 1.5, o }); xt.forEach((t) => word(g, String(t), P(t, 0)[0], y0 + 13, { size: 12, c: 'soft', o })); yt.forEach((t) => word(g, String(t), x0 - 16, P(0, t)[1], { size: 12, c: 'soft', o })); return P; };

export default {
  '3.10': {
    title: 'Points under a hyperbola',
    beats: [
      { say: '$d(n)$ jumps wildly: $d(12) = 6$, $d(13) = 2$. But its sum is smooth. $d(n)$ counts the points $(x, y)$ with $xy = n$ and whole $x, y > 0$.' },
      { say: 'So $D(N) = \\sum_{n \\le N} d(n)$ counts all lattice points under the curve $xy = N$. Here $N = 12$.' },
      { say: 'Count by columns: over $x$ there are $\\lfloor \\frac Nx \\rfloor$ points. So $D(N) = \\sum_{x \\le N} \\lfloor \\frac Nx \\rfloor$: $12 + 6 + 4 + 3 + 2 + 2 + 1 + \\cdots + 1 = 35$.' },
      { say: 'Better: use the symmetry. Take the columns $x \\le \\sqrt N$ and the rows $y \\le \\sqrt N$. The square in the corner is then counted twice.' },
      { say: 'With $s = \\lfloor \\sqrt N \\rfloor$: $D(N) = 2 \\sum_{x \\le s} \\lfloor \\frac Nx \\rfloor - s^2$. For $12$: $2(12 + 6 + 4) - 9 = 35$.' },
      { say: 'This is the hyperbola method. For $N = 10^6$ it needs $1000$ terms instead of a million. Slide $N$.' },
    ],
    controls: [slider('N', '$N$', 1, 30, 1, 20)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, N = end ? v.N : 12, s = Math.floor(Math.sqrt(N)), u = end ? Math.min(14, 180 / N, 340 / N) : 14, sp = end ? 1 : at(3), hot = 1 - (end ? 0 : at(1)), P = plane(g, { x0: end ? 40 : 90, y0: 196, s: u, nx: N, ny: N, axes: true, o: end ? 1 : clamp(at(0) * 2), look: (a, b) => { if (!a || !b || a * b > N) return { o: 0 }; const on = a * b === 12, sq = a <= s && b <= s; return { c: sp > 0.5 ? (sq ? 'pink' : a <= s ? 'yellow' : 'blue') : on && hot > 0.5 ? 'yellow' : 'blue', r: Math.min(4.5, u * 0.36), o: end ? 1 : on ? 1 : at(1) }; } });
      const curve = range(41, (i) => { const x = 1 + ((N - 1) * i) / 40; return P(x, N / x); }); g.line(curve, { c: 'soft', w: 2, o: end ? 1 : at(0) }); if (!end && at(2) > 0 && at(3) === 0) range(12, (i) => i + 1).forEach((x) => word(g, String(Math.floor(12 / x)), P(x, 0)[0], 208, { size: 12, c: 'yellow', o: clamp(at(2) * 13 - x) }));
      if (end) { math(g, `D(${N}) = 2(${range(s, (i) => Math.floor(N / (i + 1))).join(' + ')}) - ${s * s} = ${SD[N]}`, 200, 236, { size: s > 4 ? 16 : 18, c: 'yellow' }); return; }
      notes(g, at, [[0, 'xy = 12:\\ d(12) = 6', 'yellow', 1, 0], [1, 'D(12):\\ xy \\le 12', 'blue', undefined, 0]], { x: 300, y: 50, size: 17 }); notes(g, at, [[2, 'D(N) = \\sum_{x \\le N} \\lfloor \\tfrac Nx \\rfloor', 'ink', 4, 0.3], [4, 'D(N) = 2 \\sum_{x \\le s} \\lfloor \\tfrac Nx \\rfloor - s^2,\\quad s = \\lfloor \\sqrt N \\rfloor', 'yellow', undefined, 0.3]], { y: 232, dy: 30, size: 19 });
    },
  },
  3.11: {
    title: 'The average number of divisors',
    beats: [
      { say: 'How large is $D(x)$? First remove the brackets: $\\lfloor \\frac xk \\rfloor$ differs from $\\frac xk$ by less than $1$. In the hyperbola method there are only about $2\\sqrt x$ terms.' },
      { say: 'So $D(x) = 2x \\sum_{k \\le \\sqrt x} \\frac1k - x + O(\\sqrt x)$. Here $O(\\sqrt x)$ stands for an error of at most a constant times $\\sqrt x$.' },
      { say: 'The steps $1 + \\frac12 + \\cdots + \\frac1m$ stand over the curve $\\frac1t$. Pushed left, all blue bits fit into the first step: area $\\gamma \\approx 0.5772$. Those from step $m$ on fit under height $\\frac1m$: the error.' },
      { say: 'With $m = \\sqrt x$, $\\log m = \\frac12 \\log x$: $D(x) = x \\log x + (2\\gamma - 1)x + O(\\sqrt x)$.' },
      { say: 'So up to $x$ the average of $d(n)$ is about $\\log x + 2\\gamma - 1$. For $x = 250$ this is $5.68$, and the true average is almost the same.' },
      { say: 'But most numbers have fewer divisors than that. A few with very many pull the average up. An average is not the typical value.' },
      { say: 'Slide $x$. Points: $d(n)$. Yellow: the average so far. Dashed: the formula.' },
    ],
    controls: [slider('x', '$x$', 20, 400, 10, 200)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, x = end ? v.x : 250, o1 = end ? 0 : vis(at, 0, 2), o2 = end ? 0 : vis(at, 2, 3), o3 = end ? 1 : at(3);
      notes(g, at, [[0, '\\left|\\lfloor \\tfrac xk \\rfloor - \\tfrac xk\\right| < 1', 'ink', 2, 0], [1, 'D(x) = 2x \\sum_{k \\le \\sqrt x} \\tfrac1k - x + O(\\sqrt x)', 'yellow', 2, 1]], { y: 80, dy: 60, size: 20 }); void o1;
      if (o2 > 0) { const s = 42, y0 = 190, h = 150, X = (t) => 30 + s * (t - 1); range(8, (i) => i + 1).forEach((k) => { g.rect(X(k), y0 - h / k, s - 1, h / k, { c: 'yellow', w: 1.2, fill: 0.2, o: o2 * clamp(at(2) * 10 - k) }); g.poly([[X(k), y0 - h / k], [X(k) + s - 1, y0 - h / k], ...range(9, (i) => { const t = k + 1 - i / 8; return [X(t) - (i === 0 ? 1 : 0), y0 - h / t]; })], { c: 'blue', w: 0, fill: 0.6, o: o2 * clamp(at(2) * 10 - k - 1) }); math(g, k > 1 ? `\\tfrac1${k}` : '1', X(k) + s / 2, y0 + 16, { size: 14, c: 'soft', o: o2 }); }); g.line(range(57, (i) => { const t = 1 + i / 7; return [X(t), y0 - h / t]; }), { c: 'ink', w: 2, o: o2 }); math(g, '1 + \\tfrac12 + \\cdots + \\tfrac1m = \\log m + \\gamma + O(\\tfrac1m)', 200, 246, { size: 19, c: 'yellow', o: o2 }); }
      if (o3 > 0) { const P = frame(g, x, 24, { o: o3, yt: [6, 12, 24], xt: [Math.round(x / 2), x], h: 160 }); const go = end ? 1 : at(3); for (let n = 1; n <= x * go; n++) g.dot(P(n, DN[n]), { c: DN[n] < SD[x] / x ? 'blue' : 'pink', r: x > 200 ? 1.7 : 2.4, o: o3 * (end ? 0.8 : 0.35 + 0.5 * at(5)) }); const L = range(60, (i) => Math.max(1, Math.round((x * (i + 1)) / 60))).filter((n) => n <= x * go); if (L.length > 1) { g.line(L.map((n) => P(n, SD[n] / n)), { c: 'yellow', w: 3, o: o3 }); g.line(L.filter((n) => n > 2).map((n) => P(n, Math.log(n) + 2 * G - 1)), { c: 'ink', w: 1.5, dash: [5, 5], o: o3 }); } const low = range(x, (i) => i + 1).filter((n) => DN[n] < SD[x] / x).length; if (end) { math(g, `\\tfrac{D(${x})}{${x}} = ${(SD[x] / x).toFixed(2)},\\quad \\log x + 2\\gamma - 1 = ${(Math.log(x) + 2 * G - 1).toFixed(2)}`, 200, 230, { size: 17, c: 'yellow' }); word(g, `${Math.round((100 * low) / x)}% of the numbers lie below the average`, 200, 264, { size: 14, c: 'blue' }); return; } }
      notes(g, at, [[3, 'D(x) = x \\log x + (2\\gamma - 1)x + O(\\sqrt x)', 'yellow', undefined, 0], [4, '\\text{average} \\approx \\log 250 + 0.15 = 5.68', 'ink', 5, 1], [5, '\\text{blue: below the average}', 'blue', undefined, 1]], { y: 230, dy: 34, size: 18 });
    }, fade: [2, 3],
  },
  3.12: {
    title: 'How often are two numbers coprime',
    beats: [
      { say: 'The points $(a, b)$ up to $20$; yellow means $\\gcd(a, b) = 1$. Here $64$ of $100$ are yellow, and in larger squares about $61$. Why?' },
      { say: 'Lesson 3.8 counts them: $\\sum_d \\mu(d) \\lfloor \\frac Nd \\rfloor^2$. Put $\\frac{N^2}{d^2}$ for the square. The error is at most $\\frac{2N}d$ for $d \\le N$, together $O(N \\log N)$. The new terms $d > N$ add at most $N$.' },
      { say: 'So the share tends to $\\sum_{d \\ge 1} \\frac{\\mu(d)}{d^2}$. What is this number?' },
      { say: 'Multiply it by $\\sum_{b} \\frac1{b^2} = \\frac{\\pi^2}6$. In the product the term $\\frac1{n^2}$ has the coefficient $\\sum_{d \\mid n} \\mu(d)$: it is $1$ for $n = 1$ and $0$ otherwise. So the product is $1$.' },
      { say: 'So the share is $\\frac6{\\pi^2} \\approx 0.608$. (That $\\sum \\frac1{n^2} = \\frac{\\pi^2}6$ is a result of analysis. We use it here without proof.)' },
      { say: 'Below the diagonal the yellow points over $a$ are $\\varphi(a)$ many. So $\\sum_{n \\le x} \\varphi(n) = \\frac12 \\cdot \\frac6{\\pi^2}x^2 + O(x \\log x) = \\frac3{\\pi^2}x^2 + O(x \\log x)$.' },
      { say: 'Slide $N$ and compare the share with $0.608$.' },
    ],
    controls: [slider('N', '$N$', 2, 30, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, N = end ? v.N : 20, s = Math.min(16, 186 / N), low = end ? 0 : at(5), o = end ? 1 : at(0); let k = 0; range(N, (i) => i + 1).forEach((a) => range(N, (i) => i + 1).forEach((b) => { const c = gcd(a, b) === 1; if (c) k++; const t = o * clamp((end ? 1 : at(0)) * (N + 1) - a) * (low > 0 && b > a ? 1 - 0.8 * low : 1); if (t > 0) g.dot([10 + s * a, 200 - s * b], { c: c ? 'yellow' : 'faint', r: s * 0.36, o: t }); }));
      if (end) { math(g, `${k}\\text{ of } ${N * N}`, 304, 70, { size: 20 }); math(g, `${(k / N / N).toFixed(3)}`, 304, 110, { size: 24, c: 'yellow' }); math(g, '\\tfrac6{\\pi^2} \\approx 0.608', 304, 154, { size: 18, c: 'soft' }); return; }
      notes(g, at, [[0, '\\tfrac{255}{400} = 0.64', 'yellow', 1, 0], [1, '\\tfrac1{N^2}\\sum_d \\mu(d) \\lfloor \\tfrac Nd \\rfloor^2', 'ink', undefined, 0], [2, '\\to\\ \\sum_d \\tfrac{\\mu(d)}{d^2}', 'blue', undefined, 1]], { x: 304, y: 60, dy: 50, size: 18 }); notes(g, at, [[3, '\\sum_d \\tfrac{\\mu(d)}{d^2} \\cdot \\sum_b \\tfrac1{b^2} = \\sum_n \\tfrac{\\varepsilon(n)}{n^2} = 1', 'ink', 5, 0], [4, '\\text{share} = \\tfrac6{\\pi^2} \\approx 0.608', 'yellow', undefined, 1], [5, '\\sum_{n \\le x} \\varphi(n) = \\tfrac3{\\pi^2}x^2 + O(x \\log x)', 'green', undefined, 0]], { y: 226, dy: 42, size: 18 });
    },
  },
  3.13: {
    title: 'How many numbers are squarefree',
    beats: [
      { say: 'Strike out the multiples of $4$, then of $9$, of $25$, of $49$. What is left up to $100$ is squarefree: $61$ numbers.' },
      { say: 'Exact count: every $n$ is $m^2 \\cdot s$ with $s$ squarefree, in one way. $\\sum_{d^2 \\mid n} \\mu(d) = \\sum_{d \\mid m} \\mu(d)$ is $1$ if $m = 1$ and otherwise $0$.' },
      { say: 'Add over $n \\le x$ and change the order: $Q(x) = \\sum_{d \\le \\sqrt x} \\mu(d) \\lfloor \\frac x{d^2} \\rfloor$. For $100$: $100 - 25 - 11 - 4 + 2 - 2 + 1 = 61$.' },
      { say: 'Without the brackets the error is at most $1$ for each of $\\sqrt x$ terms: $Q(x) = \\frac6{\\pi^2}x + O(\\sqrt x)$. The same number as for coprime pairs.' },
      { say: 'Multiply out $\\prod_p \\left(1 - \\frac1{p^2}\\right)$: each squarefree $d$ gives one term $\\frac{\\mu(d)}{d^2}$. So the product is $\\frac6{\\pi^2}$ too. For numbers without a $k$th power it is $\\prod_p \\left(1 - \\frac1{p^k}\\right)$.' },
      { say: 'For $k$ numbers without a common factor the share is the same product. The proof is the one for pairs, with $\\lfloor \\frac Nd \\rfloor^k$.' },
      { say: 'Choose the power and the start of the window.' },
    ],
    controls: [chooser('k', 'power', [2, 3], 0), slider('a', 'first number', 1, 901, 100, 101)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, k = end ? [2, 3][Math.round(v.k)] : 2, a = end ? v.a : 1, ps = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31]; let left = 0; const go = end ? 9 : at(0) * 5; range(100).forEach((i) => { const n = a + i, q = ps.findIndex((p) => n % p ** k === 0), gone = q >= 0 && (end || go > q + 1); if (q < 0) left++; const x = 30 + 34 * (i % 10), y = 12 + 18.5 * Math.floor(i / 10); if (gone) g.rect(x, y - 8, 32, 16, { c: ['red', 'blue', 'green', 'pink'][Math.min(q, 3)], w: 0, fill: 0.35, o: 1 }); word(g, String(n), x + 16, y, { size: 13, c: gone ? 'soft' : 'ink', o: end ? 1 : clamp(at(0) * 4) }); });
      if (end) { math(g, `${left}\\text{ of } 100 \\text{ without a ${k === 2 ? 'square' : 'cube'} factor}`, 200, 218, { size: 19, c: 'yellow' }); math(g, k === 2 ? '\\prod_p\\left(1 - \\tfrac1{p^2}\\right) \\approx 0.608' : '\\prod_p\\left(1 - \\tfrac1{p^3}\\right) \\approx 0.832', 200, 258, { size: 18 }); return; }
      notes(g, at, [[1, '\\sum_{d^2 \\mid n} \\mu(d) = 1 \\text{ if squarefree, else } 0', 'ink', 3, 0], [2, 'Q(100) = 100 - 25 - 11 - 4 + 2 - 2 + 1 = 61', 'yellow', 3, 1], [3, 'Q(x) = \\tfrac6{\\pi^2}x + O(\\sqrt x)', 'yellow', undefined, 0], [4, '\\tfrac6{\\pi^2} = \\prod_p \\left(1 - \\tfrac1{p^2}\\right)', 'green', 5, 1], [5, '\\gcd(a_1, \\dots, a_k) = 1:\\ \\prod_p \\left(1 - \\tfrac1{p^k}\\right)', 'green', undefined, 1]], { y: 216, dy: 46, size: 17 });
    },
  },
  3.14: {
    title: 'The matrix of all gcds',
    beats: [
      { say: 'Write $\\gcd(i, j)$ into row $i$ and column $j$. What is the determinant of this matrix? Let us take the matrix apart.' },
      { say: 'The key is $\\sum_{d \\mid n} \\varphi(d) = n$. With $n = \\gcd(i, j)$: the $d$ that divide $n$ are those that divide both $i$ and $j$. So $\\gcd(i, j) = \\sum_{d \\mid i,\\ d \\mid j} \\varphi(d)$.' },
      { say: 'Let $A$ have a $1$ in row $i$, column $d$ if $d \\mid i$, and otherwise $0$. Then the matrix is $A \\cdot \\Phi \\cdot A^T$, with $\\varphi(1), \\varphi(2), \\dots$ on the diagonal of $\\Phi$.' },
      { say: '$A$ is triangular with ones on the diagonal, so its determinant is $1$. So the determinant we want is $\\varphi(1)\\varphi(2)\\cdots\\varphi(n)$.' },
      { say: 'The same works for any $F(\\gcd(i, j))$ with $F = f * 1$: the determinant is $f(1)f(2) \\cdots f(n)$.' },
      { say: 'Choose the size.' },
    ],
    controls: [slider('n', '$n$', 2, 8, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 6, s = 24, o = end ? 1 : 1 - at(2), I = range(n, (i) => i + 1); if (o > 0) boxes(g, I.map((i) => I.map((j) => gcd(i, j))), { x: 200 - (s * n) / 2, y: 8, w: s, h: s, size: 14, o: o * (end ? 1 : at(0)), look: (i, j) => { const k = gcd(i + 1, j + 1); return { c: ['soft', 'blue', 'green', 'yellow', 'pink', 'red', 'soft', 'yellow'][k - 1], fill: k > 1 ? 0.4 : 0.08, o: end ? 1 : clamp(at(0) * 12 - i - j) }; } });
      const o2 = end ? 0 : at(2); if (o2 > 0) { const m = 6, t = 19, M = [[14, (i, j) => ((i + 1) % (j + 1) === 0 ? 1 : 0), 'blue'], [143, (i, j) => (i === j ? phi(i + 1) : 0), 'yellow'], [272, (i, j) => ((j + 1) % (i + 1) === 0 ? 1 : 0), 'blue']]; M.forEach(([x, f, c], k) => boxes(g, range(m, (i) => range(m, (j) => f(i, j))), { x, y: 24, w: t, h: t, size: 13, o: o2 * clamp(at(2) * 4 - k), look: (i, j) => ({ c: f(i, j) ? (i === j && at(3) > 0 ? 'green' : c) : 'faint', fill: f(i, j) ? 0.4 : 0.05 }) })); ['A', '\\Phi', 'A^T'].forEach((x, k) => math(g, x, 71 + 129 * k, 156, { size: 17, c: k === 1 ? 'yellow' : 'blue', o: o2 })); }
      if (end) { math(g, `\\det = ${I.map(phi).join(' \\cdot ')} = ${I.reduce((a, i) => a * phi(i), 1)}`, 200, 236, { size: 19, c: 'yellow' }); return; }
      notes(g, at, [[1, '\\gcd(i, j) = \\sum_{d \\mid i,\\ d \\mid j} \\varphi(d)', 'ink', undefined, 0], [3, '\\det = \\varphi(1) \\cdots \\varphi(6) = 1 \\cdot 1 \\cdot 2 \\cdot 2 \\cdot 4 \\cdot 2 = 32', 'yellow', 4, 1], [4, '\\det F(\\gcd(i, j)) = f(1)f(2) \\cdots f(n)', 'green', undefined, 1]], { y: 200, dy: 46, size: 17 });
    },
  },
  3.16: {
    title: 'How large can d(n) become',
    beats: [
      { say: 'The average of $d(n)$ is about $\\log n$. But how large can single values be? Along the primes $d(n) = 2$, always.' },
      { say: 'Along $n = 2^k$: $d(n) = k + 1$. And $\\log n = k\\log 2$. So $d(n)$ grows like $\\log n$.' },
      { say: 'Along $n = 6^k = 2^k3^k$: $d(n) = (k + 1)^2$. This grows like $(\\log n)^2$.' },
      { say: 'With $r$ primes, $d(n) = (k + 1)^r$ grows like $(\\log n)^r$. So no fixed power of $\\log n$ is a bound for all $n$.' },
      { say: 'Yet every power $n^\\varepsilon$ is one, even $n^{1/100}$, up to a constant. In $\\frac{d(n)}{n^\\varepsilon} = \\prod \\frac{k + 1}{p^{\\varepsilon k}}$ look at each prime by itself.' },
      { say: 'If $p \\ge 2^{1/\\varepsilon}$, then $p^{\\varepsilon k} \\ge 2^k \\ge k + 1$: the factor is at most $1$. Only finitely many primes are smaller, and each gives a bounded factor.' },
      { say: 'Choose the number of primes $r$, and compare $d(n)$ with powers of $\\log n$.' },
    ],
    controls: [slider('r', 'primes $r$', 1, 4, 1, 2), slider('a', 'power of $\\log n$', 1, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, o = end ? 1 : 1 - at(4), M = [2, 6, 30, 210], dv = (r, k) => (k + 1) ** r, K = 12;
      if (o > 0) { const P = frame(g, K, 170, { o, xt: [4, 8, 12], yt: [50, 100, 150] }); word(g, 'k', 392, 190, { size: 13, c: 'soft', o }); const cv = (f, c, u, dash) => { const l = []; for (let i = 0; i <= 60; i++) { const k = (K * i) / 60, y = f(k); if (y > 170) break; l.push(P(k, y)); } if (l.length > 1) g.line(l, { c, w: 3, o, upto: u, dash }); }; if (end) { const r = Math.round(v.r), lg = Math.log(M[r - 1]); cv((k) => dv(r, k), 'yellow', 1); cv((k) => (k * lg) ** v.a, 'blue', 1, [6, 5]); math(g, `n = ${M[r - 1]}^k:\\quad d(n) = (k + 1)^${r}`, 200, 226, { size: 18, c: 'yellow' }); math(g, v.a < r ? `(\\log n)^${v.a} \\text{ stays behind in the end}` : `d(n) \\le C(\\log n)^${v.a}`, 200, 260, { size: 18, c: 'blue' }); return; } cv(() => 2, 'soft', at(0)); cv((k) => k + 1, 'blue', at(1)); cv((k) => dv(2, k), 'yellow', at(2)); cv((k) => dv(3, k), 'pink', at(3)); }
      notes(g, at, [[0, 'n = p:\\ d(n) = 2', 'soft', 2, 0], [1, 'n = 2^k:\\ d(n) = k + 1', 'blue', 3, 1], [2, 'n = 6^k:\\ d(n) = (k + 1)^2', 'yellow', 4, 0], [3, 'n = 30^k:\\ d(n) = (k + 1)^3', 'pink', 4, 1]], { y: 226, dy: 34, size: 18 }); notes(g, at, [[4, '\\frac{d(n)}{n^\\varepsilon} = \\prod_{p^k} \\frac{k + 1}{p^{\\varepsilon k}}', 'ink'], [5, 'p \\ge 2^{1/\\varepsilon}:\\quad p^{\\varepsilon k} \\ge 2^k \\ge k + 1', 'yellow'], [5, 'p < 2^{1/\\varepsilon}:\\quad \\text{finitely many bounded factors}', 'blue']], { y: 60, dy: 62, size: 19 });
    },
  },
  3.15: {
    title: 'A circle full of points',
    beats: [
      { say: 'Let $r_2(n)$ be the number of ways to write $n = a^2 + b^2$ with whole $a, b$, signs and order counted. $r_2(5) = 8$, $r_2(3) = 0$, $r_2(25) = 12$.' },
      { say: 'These are the points at distance exactly $\\sqrt n$ from the origin. So $r_2(0) + r_2(1) + \\cdots + r_2(N)$ counts all points in the disc of radius $\\sqrt N$.' },
      { say: 'Put a unit square around each point. The squares have the total area $\\sum r_2$, and they almost fill the disc.' },
      { say: 'No point of a square is further than $\\frac{\\sqrt2}2$ from its centre. So the area lies between that of the discs of radius $\\sqrt N \\pm \\frac{\\sqrt2}2$.' },
      { say: 'So $\\sum_{n \\le N} r_2(n) = \\pi N + O(\\sqrt N)$, and the average of $r_2(n)$ is $\\pi$, though many values are $0$. Which ones, chapter 5 shows.' },
      { say: 'Slide $N$.' },
    ],
    controls: [slider('N', '$N$', 1, 60, 1, 25)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, N = end ? v.N : 25, c = [124, 112], s = end ? Math.min(20, 98 / Math.sqrt(N)) : 17, R = Math.ceil(Math.sqrt(N)); let k = 0; const sq = end ? 0.6 : at(2), o = end ? 1 : at(0); for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const n = a * a + b * b, p = [c[0] + s * a, c[1] - s * b]; if (n > N) continue; k++; if (sq > 0) g.rect(p[0] - s / 2, p[1] - s / 2, s, s, { c: 'blue', w: 0.8, fill: 0.25, o: sq }); const five = !end && n === 5; g.dot(p, { c: five ? 'yellow' : n === 25 && !end ? 'green' : 'ink', r: five || (n === 25 && !end) ? 4.5 : 2.5, o: end ? 1 : five || n === 25 ? o : at(1) }); }
      g.circle(c, s * Math.sqrt(N), { c: 'yellow', w: 2, o: end ? 1 : at(1) }); if (!end && at(3) > 0) [1, -1].forEach((e) => g.circle(c, s * (5 + e * 0.707), { c: 'pink', w: 1.5, o: at(3) })); if (!end) g.circle(c, s * Math.sqrt(5), { c: 'yellow', w: 1.2, o: o * (1 - at(1)) });
      if (end) { math(g, `${k}\\text{ points}`, 310, 70, { size: 20, c: 'yellow' }); math(g, `\\pi N \\approx ${(Math.PI * N).toFixed(1)}`, 310, 110, { size: 18 }); math(g, `\\tfrac{${k}}{${N}} \\approx ${(k / N).toFixed(2)}`, 310, 154, { size: 18, c: 'green' }); return; }
      notes(g, at, [[0, 'r_2(5) = 8', 'yellow', undefined, 0], [0, 'r_2(25) = 12', 'green', undefined, 1], [1, '\\text{in all } 81', 'ink', undefined, 2], [2, '\\text{area } 81', 'blue', undefined, 3]], { x: 312, y: 50, dy: 34, size: 18 }); notes(g, at, [[3, '\\pi\\left(\\sqrt N - \\tfrac{\\sqrt2}2\\right)^2 \\le \\sum r_2(n) \\le \\pi\\left(\\sqrt N + \\tfrac{\\sqrt2}2\\right)^2', 'pink', undefined, 0], [4, '\\sum_{n \\le N} r_2(n) = \\pi N + O(\\sqrt N)', 'yellow', undefined, 1]], { y: 236, dy: 38, size: 16.5 });
    },
  },
};