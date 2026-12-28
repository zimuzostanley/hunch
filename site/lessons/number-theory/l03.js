// Chapter 3, first part: multiplicative functions, perfect numbers, convolution, Möbius inversion, Ramanujan sums.
import { boxes, chooser, clamp, clock, divisors, facT, factor, gcd, hud, isPrime, link, math, notes, range, slider, vis, vp, word } from './lib.js';
const mu = (n) => { const f = factor(n); return f.some(([, k]) => k > 1) ? 0 : (-1) ** f.length; }, phi = (n) => range(n, (i) => i + 1).filter((k) => gcd(k, n) === 1).length, sig = (n) => factor(n).reduce((s, [p, k]) => (s * (p ** (k + 1) - 1)) / (p - 1), 1), minus = (x) => String(x).replace('-', '−'), sign = (x) => (x > 0 ? '+' : x < 0 ? '−' : '0'), tint = (x) => (x > 0 ? 'yellow' : x < 0 ? 'blue' : 'faint');
/** The divisors of n as a lattice for up to three primes: nodes and edges for hasse. */
const lattice = (n, { x = 200, y = 190, dx = 62, dy = 50, dz = 44, name = String } = {}) => { const f = [...factor(n)].sort((a, b) => b[1] - a[1]), dirs = f.length === 1 ? [[0, -dy]] : f.length === 2 ? [[-dx, -dy], [dx, -dy]] : [[-dx * 1.2, -dy * 0.95], [0, -dz * 1.25], [dx * 1.2, -dy * 0.95]], N = {}, E = [], D = divisors(n); D.forEach((d) => { const p = f.reduce(([a, b], [q], i) => { const k = vp(d, q); return [a + k * dirs[i][0], b + k * dirs[i][1]]; }, [x, y]); N[d] = [...p, name(d)]; f.forEach(([q]) => { if (d % q === 0) E.push([d / q, d]); }); }); return [N, E]; };

export default {
  3: {
    title: 'Divisors form a rectangle',
    beats: [
      { say: 'The divisors of $9$ are $1, 3, 9$, those of $20$ are $1, 2, 4, 5, 10, 20$. Multiply each with each: $18$ products, all different.' },
      { say: 'These are exactly the divisors of $180 = 9 \\cdot 20$. $9$ and $20$ have no common factor, so each divisor splits in one way into a part from $9$ and a part from $20$.' },
      { say: 'Let $d(n)$ be the number of divisors. The rectangle has $3 \\cdot 6$ cells, so $d(180) = d(9)\\,d(20)$.' },
      { say: 'Let $\\sigma(n)$ be the sum of the divisors. The sum of all cells is $(1 + 3 + 9)(1 + 2 + 4 + 5 + 10 + 20)$, so $\\sigma(180) = \\sigma(9)\\,\\sigma(20) = 13 \\cdot 42$.' },
      { say: 'A function with $f(mn) = f(m)f(n)$ for all $m, n$ without a common factor (and $f(1) = 1$) is called multiplicative. $\\varphi$ is one too.' },
      { say: 'With a common factor the rectangle repeats itself: for $4$ and $6$ the products $2$, $4$ and $12$ occur twice. $d(24) = 8$, but $d(4)\\,d(6) = 12$.' },
      { say: 'Choose $m$ and $n$. Repeated products are red.' },
    ],
    controls: [slider('m', '$m$', 2, 16, 1, 8), slider('n', '$n$', 2, 16, 1, 15)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bad = !end && at(5) > 0.5, [m, n] = end ? [v.m, v.n] : bad ? [4, 6] : [9, 20], A = divisors(m), B = divisors(n), w = 46, h = 28, x0 = 200 - (w * (B.length + 1)) / 2, seen = new Set(), o = end ? 1 : bad ? at(5) : 1 - at(5), go = end || bad ? 1 : at(0), all = A.length * B.length;
      boxes(g, [['', ...B], ...A.map((a) => [a, ...B.map(() => '')])], { x: x0, y: 16, w, h, size: 15, o: o * (end || bad ? 1 : clamp(at(0) * 3)), look: (i, j) => (i && j ? { c: 'faint' } : { c: 'blue', fill: i || j ? 0.3 : 0, w: i || j ? 1.2 : 0 }) });
      A.forEach((a, i) => B.forEach((b, j) => { const p = a * b, rep = seen.has(p); seen.add(p); const t = clamp(go * (all + 1) - (i * B.length + j)); if (t > 0) boxes(g, [[p]], { x: x0 + w * (j + 1), y: 16 + h * (i + 1), w, h, size: 15, o: o * t, look: () => ({ c: rep ? 'red' : 'yellow', fill: rep ? 0.45 : 0.18 + (end || bad ? 0 : 0.15 * at(1)) }) }); }));
      if (end) { const ok = gcd(m, n) === 1; math(g, `d(${m * n}) = ${divisors(m * n).length},\\quad d(${m})\\,d(${n}) = ${all}`, 200, 212, { size: 18, c: ok ? 'yellow' : 'red' }); math(g, `\\sigma(${m * n}) = ${sig(m * n)},\\quad \\sigma(${m})\\,\\sigma(${n}) = ${sig(m) * sig(n)}`, 200, 248, { size: 18, c: ok ? 'yellow' : 'red' }); return; }
      notes(g, at, [[1, '\\text{the divisors of } 180 = 9 \\cdot 20', 'ink', 4, 0], [2, 'd(180) = 3 \\cdot 6 = 18', 'yellow', 4, 1], [3, '\\sigma(180) = 13 \\cdot 42 = 546', 'green', 5, 2], [4, 'f(mn) = f(m)\\,f(n) \\text{ if } \\gcd(m, n) = 1', 'yellow', undefined, 0.4], [5, 'd(24) = 8 \\ne 3 \\cdot 4', 'red', undefined, 1.6]], { y: 172, dy: 38, size: 19 });
    }, fade: [5],
  },
  3.1: {
    title: 'Formulas, and who is odd',
    beats: [
      { say: 'For multiplicative functions prime powers are enough. The divisors of $p^k$ are $1, p, \\dots, p^k$. So $d(p^k) = k + 1$.' },
      { say: 'And $\\sigma(p^k) = 1 + p + \\cdots + p^k = \\frac{p^{k+1} - 1}{p - 1}$.' },
      { say: 'For $n = 72 = 2^3 \\cdot 3^2$: $d = 4 \\cdot 3 = 12$, and $\\sigma = 15 \\cdot 13 = 195$. With $\\varphi(p^k) = p^k - p^{k-1}$: $\\varphi = 4 \\cdot 6 = 24$.' },
      { say: 'When is $d(n)$ odd? Pair each divisor $t$ with $\\frac nt$. Someone is alone only if $t = \\frac nt$. So $d(n)$ is odd exactly for squares.' },
      { say: 'And $\\sigma(n)$? For an odd prime, $1 + p + \\cdots + p^k$ has $k + 1$ odd terms, so $k$ must be even. For $p = 2$ the sum is always odd.' },
      { say: 'So $\\sigma(n)$ is odd exactly when $n$ is a square or twice a square.' },
      { say: 'Choose $n$ and look at the pairs.' },
    ],
    controls: [slider('n', '$n$', 2, 100, 1, 36)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : at(3) > 0 ? 36 : 72, F = factor(n), D = divisors(n), o1 = end ? 0 : 1 - at(3), o2 = end ? 1 : at(3);
      if (o1 > 0) { boxes(g, [[1, 3, 9], [2, 6, 18], [4, 12, 36], [8, 24, 72]], { x: 40, y: 24, w: 40, h: 34, size: 16, o: o1 * at(0), look: (i, j) => ({ c: 'yellow', fill: 0.18, o: clamp((j ? at(2) : at(0)) * 6 - i - (j ? j : 0)) }) }); notes(g, at, [[0, 'd(p^k) = k + 1', 'yellow', 3, 0], [1, '\\sigma(p^k) = \\frac{p^{k+1} - 1}{p - 1}', 'green', 3, 1], [2, '\\varphi(p^k) = p^k - p^{k-1}', 'blue', 3, 2]], { x: 290, y: 44, dy: 48, size: 18 }); notes(g, at, [[2, 'd(72) = 12,\\ \\sigma(72) = 195,\\ \\varphi(72) = 24', 'ink', 3, 0]], { y: 200, size: 19 }); }
      if (o2 > 0) { const w = Math.min(38, 360 / D.length), X = (i) => 200 + w * (i - (D.length - 1) / 2); D.forEach((d, i) => { const j = D.indexOf(n / d), me = i === j; if (i < j) link(g, [X(i), 110], [X(j), 110], { gap: 2, bend: (100 * (j - i + 1)) / D.length, head: false, c: 'blue', o: o2 }); g.dot([X(i), 124], { c: me ? 'yellow' : 'blue', r: Math.min(15, w / 2 - 1), o: o2 * (me ? 0.6 : 0.25) }); word(g, String(d), X(i), 124, { size: w < 28 ? 12 : 15, o: o2 }); }); math(g, `d(${n}) = ${D.length}`, 200, 160, { size: 18, c: D.length % 2 ? 'yellow' : 'blue', o: o2 }); }
      if (end) { math(g, `${n} = ${facT(n)}`, 200, 200, { size: 18 }); math(g, `\\sigma(${n}) = ${sig(n)}\\text{ is ${sig(n) % 2 ? 'odd' : 'even'}}`, 200, 236, { size: 18, c: sig(n) % 2 ? 'yellow' : 'blue' }); return; }
      notes(g, at, [[3, 'd(n) \\text{ odd} \\iff n = a^2', 'yellow', undefined, 0], [4, 'p \\text{ odd}:\\ \\sigma(p^k) \\equiv k + 1 \\pmod 2', 'ink', undefined, 1], [5, '\\sigma(n) \\text{ odd} \\iff n = a^2 \\text{ or } n = 2a^2', 'green', undefined, 2]], { y: 200, dy: 34, size: 18 });
    },
  },
  3.2: {
    title: 'Two functions made of signs',
    beats: [
      { say: 'The Möbius function $\\mu(n)$ looks only at the prime factors. If a prime occurs twice, $\\mu(n) = 0$. Otherwise $\\mu(n) = (-1)^r$ with $r$ the number of primes.' },
      { say: 'So $\\mu(1) = 1$, $\\mu(2) = -1$, $\\mu(6) = 1$, $\\mu(30) = -1$, $\\mu(12) = 0$. It is multiplicative, because the numbers of primes add.' },
      { say: 'Liouville\'s function counts repeated primes too: $\\lambda(n) = (-1)^{\\Omega(n)}$, where $\\Omega(12) = 3$ because $12 = 2 \\cdot 2 \\cdot 3$. (It has nothing to do with the exponent $\\lambda(n)$ of chapter 2.)' },
      { say: 'For $\\lambda$ no condition is needed: $\\Omega(mn) = \\Omega(m) + \\Omega(n)$ always, so $\\lambda(mn) = \\lambda(m)\\lambda(n)$ always. That is called completely multiplicative.' },
      { say: '$\\mu$ is not: $\\mu(2)\\mu(2) = 1$, but $\\mu(4) = 0$. Completely multiplicative functions are fixed by their values at primes, $f(p^k) = f(p)^k$.' },
      { say: 'Slide the window over the numbers and watch both functions.' },
    ],
    controls: [slider('s', 'first number', 1, 200, 1, 60)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, a = end ? v.s : 1, C = 10, w = 37, show = end ? 1 : at(0), lam = end ? 1 : at(2), big = (n) => factor(n).reduce((s, [, k]) => s + k, 0); range(3).forEach((r) => { const N = range(C, (j) => a + r * C + j), y = 10 + 62 * r; boxes(g, [N, N.map((n) => sign(mu(n))), ...(lam > 0 ? [N.map((n) => sign((-1) ** big(n)))] : [])], { x: 200 - (C * w) / 2, y, w, h: 19, size: 14, o: show * clamp((end ? 1 : at(0)) * 4 - r), look: (i, j) => (!i ? { c: 'soft', fill: 0.08, w: 0 } : i === 1 ? { c: tint(mu(N[j])), fill: mu(N[j]) ? 0.4 : 0.15 } : { c: tint((-1) ** big(N[j])), fill: 0.4, o: lam }) }); });
      math(g, '\\text{second row } \\mu(n)' + (lam > 0.5 ? ',\\quad \\text{third row } \\lambda(n)' : ''), 200, 204, { size: 15, c: 'soft', o: show }); if (end) { const n = a; math(g, `${n} = ${facT(n)}:\\quad \\mu = ${mu(n)},\\ \\lambda = ${(-1) ** big(n)}`, 200, 244, { size: 18, c: 'yellow' }); return; }
      notes(g, at, [[1, '\\mu(6) = (-1)^2 = 1,\\quad \\mu(12) = 0', 'yellow', 3, 0], [2, '\\lambda(12) = (-1)^3 = -1', 'green', 3, 1], [3, '\\lambda(mn) = \\lambda(m)\\,\\lambda(n) \\text{ always}', 'green', undefined, 0], [4, '\\mu(2)\\mu(2) = 1 \\ne 0 = \\mu(4)', 'red', undefined, 1]], { y: 236, dy: 32, size: 18 });
    },
  },
  3.3: {
    title: 'Perfect numbers',
    beats: [
      { say: '$6 = 1 + 2 + 3$ and $28 = 1 + 2 + 4 + 7 + 14$. A number that is the sum of its smaller divisors is perfect: $\\sigma(n) = 2n$.' },
      { say: 'Euclid: let $q = 2^p - 1$ be prime. Then $n = 2^{p-1}q$ has $\\sigma(n) = (1 + 2 + \\cdots + 2^{p-1})(1 + q) = q \\cdot 2^p = 2n$. So $n$ is perfect.' },
      { say: 'Euler: every even perfect number is of this form. Write $n = 2^{k}m$ with $m$ odd, $k \\ge 1$. Then $(2^{k+1} - 1)\\,\\sigma(m) = 2^{k+1}m$.' },
      { say: 'So $2^{k+1} - 1$ divides $m$. Write $m = (2^{k+1} - 1)c$. Then $\\sigma(m) = 2^{k+1}c = m + c$.' },
      { say: '$m$ and $c$ are two different divisors of $m$ with sum $\\sigma(m)$. So $m$ has no others: $c = 1$, and $m = 2^{k+1} - 1$ is prime.' },
      { say: 'The even ones are therefore known up to the primes $2^p - 1$. Whether an odd perfect number exists is an open question.' },
      { say: 'Slide $p$. A perfect number appears only when $2^p - 1$ is prime.' },
    ],
    controls: [slider('p', '$p$', 2, 13, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = v.p, q = 2 ** p - 1, n = 2 ** (p - 1) * q, ok = isPrime(q); math(g, `2^{${p}} - 1 = ${q}${ok ? '\\text{ is prime}' : ` = ${facT(q)}`}`, 200, 60, { size: 20, c: ok ? 'green' : 'red' }); math(g, `n = 2^{${p - 1}} \\cdot ${q} = ${n}`, 200, 114, { size: 20 }); math(g, `\\sigma(n) = ${sig(n)}`, 200, 160, { size: 20 }); math(g, ok ? '= 2n' : `\\ne 2n = ${2 * n}`, 200, 204, { size: 21, c: ok ? 'yellow' : 'red' }); return; }
      const o = 1 - at(1), D = [14, 7, 4, 2, 1], s = 13; if (o > 0) { let x = 200 - 14 * s; g.rect(200 - 14 * s, 60, 28 * s, 30, { c: 'yellow', w: 2, fill: 0.3, o: o * at(0) }); word(g, '28', 200, 75, { size: 17, o: o * at(0) }); D.forEach((d, i) => { const t = clamp(at(0) * 6 - i - 0.5); g.rect(x + 1, 100, d * s - 2, 30, { c: 'blue', w: 1.5, fill: 0.3, o: o * t }); word(g, String(d), x + (d * s) / 2, 115, { size: d === 1 ? 12 : 16, o: o * t }); x += d * s; }); math(g, '\\sigma(28) = 56 = 2 \\cdot 28', 200, 180, { size: 20, o: o * at(0) }); }
      notes(g, at, [[1, '\\sigma(2^{p-1}q) = (2^p - 1)(1 + q) = q \\cdot 2^p', 'yellow'], [2, 'n = 2^k m:\\quad (2^{k+1} - 1)\\,\\sigma(m) = 2^{k+1}m', 'ink'], [3, 'm = (2^{k+1} - 1)c,\\quad \\sigma(m) = m + c', 'blue'], [4, 'c = 1,\\quad m = 2^{k+1} - 1 \\text{ prime}', 'green'], [5, '\\text{odd perfect numbers: open}', 'soft']], { y: 40, dy: 48, size: 19 });
    },
  },
  3.4: {
    title: 'A product of functions',
    beats: [
      { say: 'Take two functions $f$ and $g$ on the positive whole numbers. For $n = 12$ write down all pairs $(a, b)$ with $ab = 12$, and add $f(a)g(b)$.' },
      { say: 'This is the Dirichlet convolution: $(f * g)(n) = \\sum_{ab = n} f(a)\\,g(b)$. With $1$ for the function that is always $1$: $(1 * 1)(n) = d(n)$.' },
      { say: 'With $\\operatorname{id}(n) = n$: $(\\operatorname{id} * 1)(n) = \\sum_{a \\mid n} a = \\sigma(n)$. So $d$ and $\\sigma$ are products of simple functions.' },
      { say: 'The order does not matter: reading the pairs backwards changes nothing. And both $(f * g) * h$ and $f * (g * h)$ are $\\sum f(a)g(b)h(c)$ over all triples with $abc = n$.' },
      { say: 'Who plays the role of $1$? The function $\\varepsilon$ with $\\varepsilon(1) = 1$ and $0$ elsewhere: only the pair $(n, 1)$ is left, so $f * \\varepsilon = f$.' },
      { say: 'Together with ordinary addition this makes the arithmetic functions a ring: we may calculate with $*$ as with a product.' },
      { say: 'Choose two functions and $n$. Each column is one pair.' },
    ],
    controls: [chooser('f', '$f$', [0, 1, 2, 3], 2, (i) => ['1', 'n', 'μ', 'φ'][i]), chooser('g', '$g$', [0, 1, 2, 3], 0, (i) => ['1', 'n', 'μ', 'φ'][i]), slider('n', '$n$', 1, 36, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, F = [() => 1, (n) => n, mu, phi], T = ['1', '\\operatorname{id}', '\\mu', '\\varphi'], stage = at(4) > 0.5 ? 4 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, n = end ? v.n : 12, eps = (x) => (x === 1 ? 1 : 0), f = end ? F[Math.round(v.f)] : F[1], h = end ? F[Math.round(v.g)] : stage === 4 ? eps : F[0], A = divisors(n), w = Math.min(50, 330 / A.length), x0 = 200 - (w * A.length) / 2 + 26, sym = !end && stage === 0, o = end ? 1 : at(0) * (stage === 1 ? 1 : 1);
      const ff = stage === 1 && !end ? F[0] : f, S = A.reduce((s, a) => s + ff(a) * h(n / a), 0); A.forEach((a, i) => { const t = o * clamp((end ? 1 : at(0)) * (A.length + 1) - i); boxes(g, [[a], [n / a]], { x: x0 + w * i, y: 20, w, h: 30, size: 15, o: t, look: (r) => ({ c: r ? 'green' : 'blue', fill: 0.25 }) }); if (!sym) boxes(g, [[minus(ff(a))], [minus(h(n / a))], [minus(ff(a) * h(n / a))]], { x: x0 + w * i, y: 92, w, h: 28, size: 15, o: t * (end ? 1 : at(1)), look: (r) => ({ c: r === 2 ? 'yellow' : r ? 'green' : 'blue', fill: r === 2 ? 0.35 : 0.1 }) }); else math(g, `f(${a})g(${n / a})`, x0 + w * (i + 0.5), 112 + 24 * (i % 2), { size: 13, c: 'yellow', o: t }); });
      ['a', 'b', ...(sym ? [] : ['f(a)', 'g(b)', '\\times'])].forEach((s, i) => math(g, s, x0 - 24, i < 2 ? 35 + 30 * i : 106 + 28 * (i - 2), { size: 14, c: 'soft', o }));
      if (end) { math(g, `(${T[Math.round(v.f)]} * ${T[Math.round(v.g)]})(${n}) = ${S}`, 200, 222, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '(1 * 1)(12) = 6 = d(12)', 'yellow', 2, 0], [2, '(\\operatorname{id} * 1)(12) = 28 = \\sigma(12)', 'yellow', 4, 0], [3, '(f * g) * h = \\sum_{abc = n} f(a)g(b)h(c)', 'blue', 4, 1], [4, '(\\operatorname{id} * \\varepsilon)(12) = 12:\\quad f * \\varepsilon = f', 'yellow', undefined, 0], [5, 'f * (g + h) = f * g + f * h', 'green', undefined, 1]], { y: 212, dy: 42, size: 19 });
    }, fade: [4],
  },
  3.5: {
    title: 'Signs that cancel along every edge',
    beats: [
      { say: 'The divisors of $60$ as a lattice: one step up multiplies by one prime. Colour each $d$ by $\\mu(d)$: yellow $+1$, blue $-1$, grey $0$.' },
      { say: 'Grey points contain a square and count nothing. The others are $1, 2, 3, 5, 6, 10, 15, 30$: a cube.' },
      { say: 'Choose one direction, for example multiplying by $2$. It pairs $1$ with $2$, $3$ with $6$, $5$ with $10$, $15$ with $30$. One prime more changes the sign.' },
      { say: 'So all pairs cancel: $\\sum_{d \\mid n} \\mu(d) = 0$ whenever $n$ has a prime to pair with, that is for $n > 1$. For $n = 1$ only $\\mu(1) = 1$ is there.' },
      { say: 'In the language of convolution: $\\mu * 1 = \\varepsilon$. So $\\mu$ is the inverse of the function $1$.' },
      { say: 'Choose $n$. Count the yellow and the blue points.' },
    ],
    controls: [chooser('n', '$n$', [8, 12, 30, 36, 42, 72, 84, 90], 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? [8, 12, 30, 36, 42, 72, 84, 90][Math.round(v.n)] : 60, k = factor(n).length, [N, E] = lattice(n, k === 3 ? { x: 200, y: 200, dx: 62, dy: 44, dz: 36 } : { x: k === 1 ? 200 : 190, y: 200, dx: 48, dy: 35 }), o = end ? 1 : at(0), show2 = end ? 0 : at(2), grey = end ? 1 : 1 - 0.6 * at(1);
      E.forEach(([a, b]) => { const hot = show2 > 0 && b === 2 * a && mu(b) !== 0; g.line([N[a], N[b]], { c: hot ? 'pink' : 'soft', w: hot ? 2 + 4 * show2 : 1.5, o: o * (mu(b) === 0 ? 0.35 * grey : 0.6) }); });
      Object.entries(N).forEach(([d, [x, y]], i) => { const m = mu(+d), t = o * clamp((end ? 1 : at(0)) * 13 - i); g.dot([x, y], { c: 'back', r: 14, o: t }); g.dot([x, y], { c: tint(m), r: 14, o: t * (m ? 0.6 : 0.5 * grey) }); word(g, d, x, y, { size: 13, o: t * (m ? 1 : grey) }); });
      if (end) { const L = divisors(n).map(mu); math(g, `${L.filter((x) => x > 0).length} - ${L.filter((x) => x < 0).length} = 0`, 200, 246, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '1, 2, 3, 5, 6, 10, 15, 30', 'ink', 2, 0], [2, '\\mu(2d) = -\\mu(d)', 'pink', 3, 0], [3, '\\sum_{d \\mid n} \\mu(d) = 0 \\quad (n > 1)', 'yellow', undefined, 0], [4, '\\mu * 1 = \\varepsilon', 'green', undefined, 1]], { y: 240, dy: 38, size: 19 });
    },
  },
  3.6: {
    title: 'Undoing a sum over divisors',
    beats: [
      { say: 'Suppose we know $F(n) = \\sum_{d \\mid n} f(d)$ for all $n$, and we look for $f$. That is: $F = f * 1$, solve for $f$.' },
      { say: 'Multiply by the inverse of $1$: $F * \\mu = f * (1 * \\mu) = f * \\varepsilon = f$. So $f(n) = \\sum_{d \\mid n} \\mu(d)\\,F\\left(\\tfrac nd\\right)$. This is Möbius inversion.' },
      { say: 'It is no trick, only division in a ring. For $12$: $f(12) = F(12) - F(6) - F(4) + F(2)$.' },
      { say: 'An example. Among the fractions $\\frac1{12}, \\dots, \\frac{12}{12}$, reduced, the denominator $d$ appears $\\varphi(d)$ times. So $\\sum_{d \\mid n} \\varphi(d) = n$.' },
      { say: 'That is $\\varphi * 1 = \\operatorname{id}$. Invert it: $\\varphi = \\mu * \\operatorname{id}$, so $\\varphi(n) = \\sum_{d \\mid n} \\mu(d)\\,\\frac nd$.' },
      { say: 'For $12$: $12 - 6 - 4 + 2 = 4$. Take all, remove the multiples of $2$ and of $3$, and put back those of $6$, removed twice.' },
      { say: 'Choose $n$. Only squarefree $d$ give a term.' },
    ],
    controls: [slider('n', '$n$', 2, 60, 1, 30)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 12; if (end) { const D = divisors(n).filter(mu), w = 46, x0 = 200 - (w * D.length) / 2; boxes(g, [D, D.map((d) => sign(mu(d))), D.map((d) => n / d)], { x: x0, y: 40, w, h: 34, size: 16, look: (i, j) => ({ c: i === 0 ? 'soft' : tint(mu(D[j])), fill: i ? 0.35 : 0.1 }) }); ['d', '\\mu(d)', '\\tfrac nd'].forEach((s, i) => math(g, s, x0 - 22 < 14 ? 14 : x0 - 24, 57 + 34 * i, { size: 14, c: 'soft', o: D.length > 7 ? 0 : 1 })); math(g, `\\varphi(${n}) = ${D.map((d, i) => `${mu(d) > 0 ? (i ? '+' : '') : '-'} ${n / d}`).join(' ')} = ${phi(n)}`, 200, 190, { size: D.length > 4 ? 16 : 20, c: 'yellow' }); return; }
      notes(g, at, [[0, 'F(n) = \\sum_{d \\mid n} f(d) \\qquad F = f * 1', 'ink', 3, 0], [1, 'F * \\mu = f * (1 * \\mu) = f * \\varepsilon = f', 'blue', 3, 1], [1, 'f(n) = \\sum_{d \\mid n} \\mu(d)\\,F\\left(\\tfrac nd\\right)', 'yellow', 3, 2.1], [2, 'f(12) = F(12) - F(6) - F(4) + F(2)', 'green', 3, 3.4]], { y: 40, dy: 50, size: 19 });
      const o = at(3); if (o > 0) { const sieve = at(5); range(12, (i) => i + 1).forEach((k) => { const d = 12 / gcd(k, 12), x = 34 + 30 * (k - 1), t = o * clamp(at(3) * 13 - k), m2 = k % 2 === 0, m3 = k % 3 === 0, hit = m2 || m3; math(g, `\\tfrac{${k / gcd(k, 12)}}{${d}}`, x, 40, { size: 19, c: ['ink', 'blue', 'green', 'pink', 'soft', 'yellow'][[1, 2, 3, 4, 6, 12].indexOf(d)], o: t }); if (sieve > 0) { word(g, String(k), x, 84, { size: 16, c: hit ? 'soft' : 'yellow', o: sieve }); if (m2) g.line([[x - 9, 92], [x + 9, 76]], { c: 'red', w: 2, o: sieve }); if (m3) g.line([[x - 9, 76], [x + 9, 92]], { c: 'blue', w: 2, o: sieve }); } }); }
      notes(g, at, [[3, '\\sum_{d \\mid n} \\varphi(d) = n', 'ink', undefined, 0], [4, '\\varphi * 1 = \\operatorname{id} \\ \\Rightarrow\\ \\varphi = \\mu * \\operatorname{id}', 'yellow', undefined, 1], [5, '\\varphi(12) = 12 - 6 - 4 + 2 = 4', 'green', undefined, 2]], { y: 130, dy: 48, size: 19 });
    }, fade: [3],
  },
  3.7: {
    title: 'Multiplicative functions stay together',
    beats: [
      { say: 'Let $f$ and $g$ be multiplicative. Then $f * g$ is too. Take $m$ and $n$ without a common factor and look at the rectangle of divisors again.' },
      { say: 'Each divisor of $mn$ is $ab$ with $a \\mid m$, $b \\mid n$, in one way. The cell holds $f(ab)\\,g\\left(\\frac{mn}{ab}\\right) = f(a)g\\left(\\frac ma\\right) \\cdot f(b)g\\left(\\frac nb\\right)$.' },
      { say: 'The sum over a rectangle of products is (sum of the rows) times (sum of the columns): $(f * g)(mn) = (f * g)(m) \\cdot (f * g)(n)$.' },
      { say: 'If $f(1) = 1$, an inverse exists: $f * h = \\varepsilon$ gives $h(1) = 1$ and then one value after the other, $h(n) = -\\sum_{a \\mid n,\\ a > 1} f(a)\\,h\\left(\\frac na\\right)$.' },
      { say: 'Is $h$ multiplicative? Build the multiplicative function $k$ with $k(p^j) = h(p^j)$. $f * k$ is multiplicative and equals $\\varepsilon$ at prime powers. So $f * k = \\varepsilon$, and $k = h$.' },
      { say: 'So the multiplicative functions form a group under $*$. And to prove an identity between them it is enough to test prime powers.' },
      { say: 'Example: $\\sigma * \\mu = \\operatorname{id}$. Choose $p$ and $k$, and read the only terms that are left.' },
    ],
    controls: [chooser('p', '$p$', [2, 3, 5, 7], 1), slider('k', '$k$', 1, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = [2, 3, 5, 7][Math.round(v.p)], k = v.k; boxes(g, [range(k + 1, (j) => sig(p ** (k - j))), range(k + 1, (j) => minus(mu(p ** j)))], { x: 200 - 28 * (k + 1), y: 44, w: 56, h: 36, size: 16, look: (i, j) => ({ c: j > 1 ? 'faint' : j ? 'blue' : 'yellow', fill: j > 1 ? 0.2 : 0.35 }) }); word(g, 'σ above, μ below', 200, 134, { size: 14, c: 'soft' }); math(g, `\\sigma(${p ** k}) - \\sigma(${p ** (k - 1)}) = ${sig(p ** k)} - ${sig(p ** (k - 1))} = ${p ** k}`, 200, 190, { size: 20, c: 'yellow' }); return; }
      const o = 1 - at(3); if (o > 0) { const A = ['1', '3', '9'], B = ['1', '2', '4']; boxes(g, [['', ...B], ...A.map((a) => [a, '', '', ''])], { x: 100, y: 14, w: 50, h: 36, size: 16, o: o * at(0), look: (i, j) => (i && j ? { c: 'yellow', fill: 0.12 + 0.2 * at(1) } : { c: i ? 'blue' : 'green', fill: i || j ? 0.35 : 0, w: i || j ? 1.2 : 0 }) }); A.forEach((a, i) => B.forEach((b, j) => math(g, String(a * b), 175 + 50 * j, 68 + 36 * i, { size: 16, o: o * at(0) }))); math(g, '9 \\cdot 4', 125, 32, { size: 16, c: 'soft', o: o * at(0) }); }
      notes(g, at, [[1, 'f(ab)\\,g\\left(\\tfrac{mn}{ab}\\right) = f(a)g\\left(\\tfrac ma\\right) \\cdot f(b)g\\left(\\tfrac nb\\right)', 'ink', 3, 0], [2, '(f * g)(mn) = (f * g)(m) \\cdot (f * g)(n)', 'yellow', 3, 1]], { y: 196, dy: 46, size: 18 }); notes(g, at, [[3, 'h(1) = 1,\\quad h(n) = -\\sum_{a > 1} f(a)\\,h\\left(\\tfrac na\\right)', 'ink'], [4, 'k(p^j) = h(p^j):\\quad f * k = \\varepsilon,\\ k = h', 'blue'], [5, '\\text{a group; prime powers decide}', 'yellow']], { y: 50, dy: 62, size: 19 });
    },
  },
  3.8: {
    title: 'Counting necklaces and coprime pairs',
    beats: [
      { say: 'Words of length $6$ in two letters: $2^6 = 64$. Bend each into a ring. Turned rings count as the same necklace.' },
      { say: 'A word like $abaaba$ repeats a shorter one, here of length $3$. Every word is a repetition of exactly one word that is not itself a repetition. Such a word is called primitive.' },
      { say: 'Let $P(d)$ be the number of primitive words of length $d$. Then $2^n = \\sum_{d \\mid n} P(d)$. Invert: $P(n) = \\sum_{d \\mid n} \\mu(d)\\,2^{n/d}$.' },
      { say: '$P(6) = 64 - 8 - 4 + 2 = 54$. A primitive ring gives $6$ different words when it is turned. So there are $\\frac{54}6 = 9$ primitive necklaces.' },
      { say: 'The same idea counts pairs $(a, b)$ with $1 \\le a, b \\le N$ and $\\gcd = 1$. All pairs with gcd $k$ are a smaller copy of the problem, so $\\sum_k C\\left(\\lfloor \\frac Nk \\rfloor\\right) = N^2$.' },
      { say: 'Give each pair the weight $\\sum_{d \\mid a,\\ d \\mid b} \\mu(d)$: $1$ if $\\gcd = 1$, else $0$. Each $d$ divides both in $\\lfloor \\frac Nd \\rfloor^2$ pairs. So $C(N) = \\sum_{d \\le N} \\mu(d) \\lfloor \\frac Nd \\rfloor^2$.' },
      { say: 'Choose the length and the number of letters.' },
    ],
    controls: [slider('n', 'length', 2, 12, 1, 6), slider('q', 'letters', 2, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { n, q } = v, D = divisors(n).filter(mu), S = D.reduce((s, d) => s + mu(d) * q ** (n / d), 0); clock(g, n, [200, 90], 62, { r: n > 9 ? 11 : 14, look: (i) => ({ c: ['blue', 'yellow', 'green', 'pink', 'red'][i === n - 1 ? q - 1 : i % (q - 1)], fill: 0.7, name: '' }) }); math(g, `P(${n}) = ${D.map((d, i) => `${mu(d) > 0 ? (i ? '+' : '') : '-'} ${q}^{${n / d}}`).join(' ')} = ${S}`, 200, 196, { size: 18 }); math(g, `\\tfrac{${S}}{${n}} = ${S / n}\\text{ primitive necklaces}`, 200, 236, { size: 20, c: 'yellow' }); return; }
      const o = 1 - at(4), W = ['aabbab', 'abaaba'], col = (ch) => (ch === 'a' ? 'blue' : 'yellow'), turn = at(0) * 6; if (o > 0) { W.forEach((s, k) => { const c = [110 + 180 * k, 86], u = k ? at(1) : at(0); clock(g, 6, c, 52, { r: 15, size: 15, o: o * u, look: (i) => { const ch = s[(i + (k ? 0 : Math.floor(turn))) % 6]; return { c: col(ch), fill: 0.6, name: ch }; } }); word(g, k ? 'repeats: aba twice' : 'primitive', c[0], 170, { size: 14, c: k ? 'red' : 'green', o: o * at(1) }); }); }
      const o4 = at(4); if (o4 > 0) range(6, (i) => i + 1).forEach((a) => range(6, (i) => i + 1).forEach((b) => { const k = gcd(a, b); g.dot([130 + 22 * a, 176 - 22 * b], { c: ['yellow', 'blue', 'green', 'pink', 'red', 'soft'][k - 1], r: k === 1 ? 7 : 5, o: o4 * (k === 1 ? 1 : 0.7) }); }));
      notes(g, at, [[2, '2^n = \\sum_{d \\mid n} P(d) \\ \\Rightarrow\\ P(n) = \\sum_{d \\mid n} \\mu(d)\\,2^{n/d}', 'yellow', 4, 0], [3, 'P(6) = 64 - 8 - 4 + 2 = 54 = 6 \\cdot 9', 'green', 4, 1], [4, '\\sum_k C\\left(\\lfloor \\tfrac Nk \\rfloor\\right) = N^2', 'ink', undefined, 0], [5, 'C(6) = 36 - 9 - 4 - 1 + 1 = 23', 'yellow', undefined, 1]], { y: 208, dy: 46, size: 18 });
    },
  },
  3.9: {
    title: 'Sums of roots of unity',
    beats: [
      { say: 'On the unit circle mark the points $e^{2\\pi i a/6}$ with $\\gcd(a, 6) = 1$, that is $a = 1$ and $5$. Ramanujan\'s sum adds their $m$th powers: $c_6(m) = \\sum_a e^{2\\pi i am/6}$.' },
      { say: 'Without the condition the sum is easy: all $n$ points together give $\\sum_{a=1}^n e^{2\\pi i am/n} = n$ if $n \\mid m$, and otherwise $0$, because turning by one step changes nothing.' },
      { say: 'Reduce the fractions $\\frac an$: every point belongs to exactly one denominator $d \\mid n$. So $\\sum_{d \\mid n} c_d(m)$ is this easy sum.' },
      { say: 'Invert: $c_n(m) = \\sum_{d \\mid \\gcd(n, m)} \\mu\\left(\\frac nd\\right) d$. Always a whole number.' },
      { say: 'Special cases: $c_n(0) = \\varphi(n)$, and $c_n(1) = \\mu(n)$. So $\\mu(n)$ is the sum of the primitive $n$th roots of unity.' },
      { say: 'Choose $n$ and $m$. The arrow shows the sum of the marked points after the $m$th power.' },
    ],
    controls: [slider('n', '$n$', 1, 20, 1, 12), slider('m', '$m$', 0, 20, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 6, m = end ? v.m : 1, c = [130, 116], R = 88, all = end ? 0 : vis(at, 1, 3), o = end ? 1 : at(0), P = (t) => [c[0] + R * Math.cos(2 * Math.PI * t), c[1] - R * Math.sin(2 * Math.PI * t)], U = range(n, (i) => i + 1).filter((a) => gcd(a, n) === 1), D = divisors(gcd(n, m) || n), val = D.reduce((s, d) => s + mu(n / d) * d, 0);
      g.circle(c, R, { c: 'faint', w: 1.5, o }); g.line([[c[0] - R - 8, c[1]], [c[0] + R + 8, c[1]]], { c: 'faint', w: 1, o }); if (all > 0) range(6, (i) => i + 1).forEach((a) => { const d = 6 / gcd(a, 6); g.dot(P(a / 6), { c: ['ink', 'blue', 'green', 'yellow'][[1, 2, 3, 6].indexOf(d)], r: 9, o: all * clamp(at(1) * 7 - a) }); word(g, `${a / gcd(a, 6)}/${d}`, ...[P(a / 6)].map(([x, y]) => [c[0] + (x - c[0]) * 1.26, c[1] + (y - c[1]) * 1.23])[0], { size: 12, c: 'soft', o: all * at(2) }); });
      const cnt = {}; U.forEach((a) => { const t = (a * m) % n; cnt[t] = (cnt[t] ?? 0) + 1; }); Object.entries(cnt).forEach(([t, k]) => { g.dot(P(t / n), { c: 'yellow', r: 6 + Math.min(4, k), o: o * (all > 0 ? 1 - all : 1) }); if (k > 1) word(g, `×${k}`, c[0] + (P(t / n)[0] - c[0]) * 1.27, c[1] + (P(t / n)[1] - c[1]) * 1.2, { size: 12, c: 'yellow', o }); }); if (end && val) { const L = Math.max(-1, Math.min(1, val / Math.max(1, U.length))); g.line([c, [c[0] + R * L, c[1]]], { c: 'pink', w: 4 }); g.arrow([c[0] + R * L * 0.8, c[1]], [c[0] + R * L, c[1]], { c: 'pink', w: 4 }); }
      if (end) { math(g, `c_{${n}}(${m}) = ${val}`, 316, 90, { size: 22, c: 'yellow' }); math(g, `\\varphi(${n}) = ${U.length}`, 316, 134, { size: 17 }); math(g, `\\mu(${n}) = ${mu(n)}`, 316, 164, { size: 17 }); return; }
      notes(g, at, [[0, 'a = 1, 5', 'yellow', 1, 0], [1, '\\text{all: } n \\text{ or } 0', 'ink', 3, 0], [2, '\\sum_{d \\mid n} c_d(m)', 'blue', undefined, 1.2]], { x: 318, y: 60, dy: 44, size: 18 }); notes(g, at, [[3, 'c_n(m) = \\sum_{d \\mid \\gcd(n, m)} \\mu\\left(\\tfrac nd\\right) d', 'yellow', undefined, 0], [4, 'c_n(0) = \\varphi(n),\\quad c_n(1) = \\mu(n)', 'green', undefined, 1]], { y: 232, dy: 40, size: 19 });
    },
  },
};