// Chapter 2, first part: Euler, Wilson, the remainder theorem, exponents, roots of polynomials, lifting, Chevalley and Warning.
import { HUES, boxes, chooser, clamp, clock, divisors, facT, factor, gcd, hud, inv, link, math, mod, notes, ordMod, pw, range, slider, vis, vp, word } from './lib.js';
const units = (n) => range(n).filter((x) => gcd(x, n) === 1), phi = (n) => units(n).length, lcm = (a, b) => (a / gcd(a, b)) * b, carm = (n) => units(n).reduce((l, a) => lcm(l, ordMod(a, n)), 1);
const crt = (g, m, n, o, go, { x = 24, y = 24, w = 30, h = 24, look = () => ({}) } = {}) => { boxes(g, [['', ...range(n)], ...range(m, (i) => [i, ...range(n, () => '')])], { x, y, w, h, size: 13, o, look: (i, j) => (i && j ? { c: 'faint', fill: 0.15 } : { c: 'blue', fill: i || j ? 0.25 : 0 }) }); range(m * n, (k) => { const o1 = o * clamp(go * (m * n + 1) - k), i = k % m, j = k % n; if (o1 > 0 && k % gcd(m, n) === mod(i, gcd(m, n)) % gcd(m, n)) boxes(g, [[k % ((m * n) / gcd(m, n))]], { x: x + w * (j + 1), y: y + h * (i + 1), w, h, size: 13, o: o1, look: () => ({ c: 'yellow', fill: 0.2, ...look(k) }) }); }); };

export default {
  2: {
    title: 'Multiplying shuffles the units',
    beats: [
      { say: 'Mod $15$ keep the remainders with no common factor with $15$. These are the units, the ones with an inverse. There are $\\varphi(15) = 8$ of them.' },
      { say: 'Multiply them all by $a = 2$. Units go to units, and no two collide, because $2x \\equiv 2y$ gives $x \\equiv y$. So we only get a shuffle.' },
      { say: 'So the product of all eight is the same before and after: $u_1 \\cdots u_8 \\equiv (2u_1) \\cdots (2u_8) = 2^8 u_1 \\cdots u_8$.' },
      { say: 'Cancel the units: $2^8 \\equiv 1$. In general $a^{\\varphi(n)} \\equiv 1 \\pmod n$ when $\\gcd(a, n) = 1$. This is Euler\'s theorem.' },
      { say: 'Without that condition it fails. $3^k$ mod $15$ is $3, 9, 12, 6, 3, \\dots$ and never $1$: every power of $3$ keeps the common factor $3$.' },
      { say: 'The exponent $\\varphi(n)$ works for all units, but a smaller one may do. Here $2^4 = 16 \\equiv 1$ already.' },
      { say: 'Change $n$ and $a$. If $a$ has a common factor with $n$, the arrows run together.' },
    ],
    controls: [slider('n', '$n$', 5, 24, 1, 14), slider('a', '$a$', 2, 12, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 15, a = end ? v.a : 2, U = units(n), o = end ? 1 : at(0), w = Math.min(40, 350 / U.length), X = (i) => 200 + w * (i - (U.length - 1) / 2), r = Math.min(14, w * 0.46), ok = gcd(a, n) === 1, T = ok ? U : [...new Set(U.map((u) => mod(a * u, n)))].sort((p, q) => p - q);
      if (at(4) > 0 && !end) { const oo = at(4) * (1 - at(5)); ['3', '9', '12', '6', '3', '9'].forEach((s, i) => { word(g, s, 60 + 56 * i, 90, { size: 20, c: 'red', o: oo * clamp(at(4) * 7 - i) }); if (i < 5) link(g, [60 + 56 * i, 90], [116 + 56 * i, 90], { gap: 16, c: 'soft', o: oo * clamp(at(4) * 7 - i - 0.5) }); }); math(g, '3^k \\bmod 15:\\quad 3 \\mid 3^k - 15q', 200, 150, { size: 18, c: 'red', o: oo }); }
      const oo = end ? 1 : o * (1 - at(4) + at(5)); U.forEach((u, i) => { g.dot([X(i), 40], { c: 'blue', r, o: oo * 0.3 }); word(g, String(u), X(i), 40, { size: r > 10 ? 15 : 11, o: oo }); const y = mod(a * u, n), j = T.indexOf(y), t = end ? 1 : clamp(at(1) * (U.length + 1) - i); link(g, [X(i), 40], [200 + w * (j - (T.length - 1) / 2), 150], { gap: r + 2, c: HUES[i % 5], w: 2, o: oo, upto: t }); }); T.forEach((y, j) => { const x = 200 + w * (j - (T.length - 1) / 2), t = end ? 1 : at(1); g.dot([x, 150], { c: 'yellow', r, o: oo * 0.3 * t }); word(g, String(y), x, 150, { size: r > 10 ? 15 : 11, o: oo * t }); }); math(g, `\\times ${a}`, 26, 95, { size: 17, c: 'soft', o: oo * (end ? 1 : at(1)) });
      if (end) { math(g, `\\varphi(${n}) = ${U.length}`, 200, 200, { size: 18 }); math(g, ok ? `${a}^{${U.length}} \\equiv ${pw(a, U.length, n)},\\quad \\text{order } ${ordMod(a, n)}` : `\\gcd(${a}, ${n}) = ${gcd(a, n)}:\\ \\text{no shuffle}`, 200, 236, { size: 19, c: ok ? 'yellow' : 'red' }); return; }
      notes(g, at, [[2, 'u_1 \\cdots u_8 \\equiv 2^8\\, u_1 \\cdots u_8', 'ink', 4, 0], [3, 'a^{\\varphi(n)} \\equiv 1 \\pmod n', 'yellow', undefined, 1], [5, '2^4 \\equiv 1 \\pmod{15}', 'green', undefined, 0]], { y: 200, dy: 40, size: 20 });
    },
  },
  2.1: {
    title: 'Wilson: everyone has a partner',
    beats: [
      { say: 'What is $12!$ mod $13$? Put the remainders $1$ to $12$ on a circle and join each to its inverse: $2 \\cdot 7 = 14 \\equiv 1$, $3 \\cdot 9 = 27 \\equiv 1$.' },
      { say: 'Each joined pair has product $1$. Who is alone? Then $x \\cdot x \\equiv 1$, so $13$ divides $x^2 - 1 = (x - 1)(x + 1)$.' },
      { say: '$13$ is prime, so it divides one of the factors: $x \\equiv 1$ or $x \\equiv -1$. Only $1$ and $12$ are alone.' },
      { say: 'So all pairs vanish from the product, and $12! \\equiv 1 \\cdot 12 \\equiv -1$. For every prime $p$: $(p - 1)! \\equiv -1 \\pmod p$. This is Wilson\'s theorem.' },
      { say: 'Conversely let $n > 1$ be composite, with a divisor $1 < d < n$. Then $d$ is one of the factors of $(n - 1)!$. So $d \\mid (n - 1)!$, and $(n - 1)! \\equiv -1$ would give $d \\mid 1$.' },
      { say: 'So $(n - 1)! \\equiv -1$ holds exactly for primes. A perfect test, and useless in practice: the factorial takes too long.' },
      { say: 'Try other $n$. For a composite $n$ more numbers can be their own inverse, and some have no inverse at all.' },
    ],
    controls: [slider('n', '$n$', 3, 24, 1, 8)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 13, go = end ? 1 : at(0), alone = end ? 1 : at(2), P = clock(g, n - 1, [118, 116], 94, { r: n > 17 ? 9.5 : 12, size: n > 17 ? 11 : 13, o: go, look: (i) => { const x = i + 1, y = inv(x, n); return { name: x, c: y === undefined ? 'faint' : y === x && alone > 0 ? 'yellow' : 'blue', fill: y === x ? 0.25 + 0.4 * alone : 0.25 }; } });
      range(n - 1, (i) => i + 1).forEach((x) => { const y = inv(x, n); if (y > x) link(g, P[x - 1], P[y - 1], { gap: n > 17 ? 10 : 13, c: 'blue', o: go * (end ? 1 : 1 - 0.7 * at(3)), upto: go, head: false }); });
      const f = range(n - 1, (i) => i + 1).reduce((s, x) => (s * x) % n, 1); if (end) { math(g, `${n - 1}! \\equiv ${f === n - 1 ? '-1' : f} \\pmod{${n}}`, 306, 90, { size: 19, c: f === n - 1 ? 'yellow' : 'red' }); word(g, f === n - 1 ? 'prime' : 'not prime', 306, 124, { size: 16 }); return; }
      notes(g, at, [[1, 'x^2 \\equiv 1', 'ink', undefined, 0], [1, '13 \\mid (x - 1)(x + 1)', 'ink', undefined, 1], [2, 'x \\equiv 1,\\ x \\equiv 12', 'yellow', undefined, 2], [3, '12! \\equiv 1 \\cdot 12 \\equiv -1', 'green', undefined, 3.6]], { x: 306, y: 50, dy: 34, size: 17 }); notes(g, at, [[4, 'd \\mid n,\\ d \\mid (n - 1)!\\ \\Rightarrow\\ (n-1)! \\not\\equiv -1', 'red', undefined, 0], [5, '(n - 1)! \\equiv -1 \\pmod n \\iff n \\text{ prime}', 'yellow', undefined, 1]], { y: 236, dy: 32, size: 18 });
    },
  },
  2.2: {
    title: 'Two clocks, one number',
    beats: [
      { say: 'Record a number by two remainders: the row is $x$ mod $4$, the column $x$ mod $7$. Count $0, 1, 2, \\dots$ and the place moves diagonally.' },
      { say: 'After $28$ steps every cell is filled exactly once. Two numbers in one cell differ by a multiple of $4$ and of $7$, so of $28$, because $\\gcd(4, 7) = 1$.' },
      { say: 'So $x \\equiv a \\pmod 4$ and $x \\equiv b \\pmod 7$ always have exactly one common solution mod $28$. This is the Chinese remainder theorem.' },
      { say: 'To find it: $7 \\cdot 3 = 21$ is $1$ mod $4$ and $0$ mod $7$. $8$ is $0$ mod $4$ and $1$ mod $7$. So $x \\equiv 21a + 8b \\pmod{28}$.' },
      { say: 'A number is a unit mod $28$ exactly when it is a unit in both. Units fill whole rows times whole columns. So $\\varphi(mn) = \\varphi(m)\\varphi(n)$ for coprime $m, n$.' },
      { say: 'And $\\varphi(p^k) = p^k - p^{k-1}$: leave out the multiples of $p$. So $\\varphi(28) = (4 - 2)(7 - 1) = 12$.' },
      { say: 'With a common factor $d$ of the moduli only cells with $a \\equiv b \\pmod d$ are reached, each of them again after $\\operatorname{lcm}(m, n)$ steps. Try $m = 4$, $n = 6$.' },
    ],
    controls: [slider('m', '$m$', 2, 6, 1, 4), slider('n', '$n$', 2, 10, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, m = end ? v.m : 4, n = end ? v.n : 7, w = Math.min(38, 330 / (n + 1)), L = lcm(m, n), un = !end && at(4) > 0;
      const x0 = 200 - (w * (n + 1)) / 2, go = end ? 1 : at(0) * 0.35 + at(1) * 0.65; boxes(g, [['', ...range(n)], ...range(m, (i) => [i, ...range(n, () => '')])], { x: x0, y: 14, w, h: 28, size: 14, o: end ? 1 : at(0), look: (i, j) => (i && j ? { c: 'faint', fill: 0.15 } : { c: 'blue', fill: i || j ? 0.25 : 0, w: i || j ? 1.2 : 0 }) });
      range(L, (k) => { const o = clamp(go * (L + 1) - k), i = k % m, j = k % n, u = un && gcd(k, L) === 1; if (o > 0) boxes(g, [[k]], { x: x0 + w * (j + 1), y: 14 + 28 * (i + 1), w, h: 28, size: 14, o, look: () => (un ? { c: u ? 'green' : 'faint', fill: u ? 0.25 + 0.25 * at(4) : 0.3 } : !end && at(2) > 0 && k === 17 ? { c: 'yellow', fill: 0.2 + 0.5 * at(2) } : { c: 'yellow', fill: 0.18 }) }); });
      if (end) { const d = gcd(m, n); math(g, d > 1 ? `\\text{reached: } a \\equiv b \\pmod{${d}},\\ ${L} \\text{ of } ${m * n} \\text{ cells}` : `\\text{all } ${m * n} \\text{ cells, once each}`, 200, 252, { size: 17, c: d > 1 ? 'red' : 'yellow' }); return; }
      notes(g, at, [[2, 'x \\equiv 1 \\pmod 4,\\ x \\equiv 3 \\pmod 7 \\ \\Rightarrow\\ x \\equiv 17', 'yellow', 4, 0], [3, 'x \\equiv 21a + 8b = 21 + 24 = 45 \\equiv 17', 'ink', 4, 1], [4, '\\varphi(28) = \\varphi(4)\\,\\varphi(7)', 'green', undefined, 0], [5, '\\varphi(p^k) = p^k - p^{k-1}:\\quad (4 - 2)(7 - 1) = 12', 'yellow', undefined, 1]], { y: 206, dy: 38, size: 18 });
    },
  },
  2.3: {
    title: 'Which exponent does for all',
    beats: [
      { say: 'The table shows $a^k$ mod $15$ for all units $a$. In which column are all entries $1$ for the first time? Not at $\\varphi(15) = 8$, but at $4$.' },
      { say: 'Call this column $\\lambda(n)$, the Carmichael function: the smallest exponent with $a^\\lambda \\equiv 1$ for every unit. It is the lcm of all the orders.' },
      { say: 'By the two clocks, $a^k \\equiv 1$ mod $15$ means $a^k \\equiv 1$ mod $3$ and mod $5$. So $\\lambda(mn) = \\operatorname{lcm}(\\lambda(m), \\lambda(n))$ for coprime $m, n$: here $\\operatorname{lcm}(2, 4) = 4$.' },
      { say: 'For prime powers: $\\lambda(p^k) = \\varphi(p^k)$ if $p$ is odd, and $\\lambda(2) = 1$, $\\lambda(4) = 2$, $\\lambda(2^k) = 2^{k-2}$ from $8$ on. Lessons 2.8 and 2.9 prove this.' },
      { say: 'So an exponent may be reduced mod $\\lambda(n)$, not mod $n$. $2^{20}$ mod $15$: $20 \\equiv 0 \\pmod 4$ gives $1$. Reducing mod $15$ would give $2^5 \\equiv 2$, which is wrong.' },
      { say: 'Towers: for $7^{7^7}$ mod $15$ the exponent matters mod $4$. $7^7 \\equiv 3^7 \\equiv 3 \\pmod 4$. So the tower is $7^3 = 343 \\equiv 13$.' },
      { say: 'Choose $n$. Compare the first full column of ones with $\\varphi(n)$.' },
    ],
    controls: [chooser('n', '$n$', [7, 8, 9, 10, 12, 15, 16, 20, 21, 24], 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? [7, 8, 9, 10, 12, 15, 16, 20, 21, 24][Math.round(v.n)] : 15, U = units(n), K = Math.min(12, phi(n)), l = carm(n), w = 27, h = Math.min(24, 176 / (U.length + 1)), x0 = 200 - (w * (K + 1)) / 2;
      boxes(g, [['', ...range(K, (k) => k + 1)], ...U.map((a) => [a, ...range(K, (k) => pw(a, k + 1, n))])], { x: x0, y: 8, w, h, size: h < 18 ? 11 : 13, o: end ? 1 : at(0), look: (i, j) => { const all = j % l === 0 && j > 0; if (!i || !j) return { c: 'blue', fill: 0.2, w: i || j ? 1.2 : 0 }; const one = pw(U[i - 1], j, n) === 1; return { c: one ? 'yellow' : 'faint', fill: one ? (all ? 0.25 + 0.45 * (end ? 1 : at(1)) : 0.25) : 0.12, o: end ? 1 : clamp(at(0) * 9 - j + 1) }; } });
      if (end) { math(g, `\\lambda(${n}) = ${l},\\quad \\varphi(${n}) = ${phi(n)}`, 200, 214, { size: 20, c: 'yellow' }); math(g, `${n} = ${facT(n)}`, 200, 250, { size: 18 }); return; }
      notes(g, at, [[1, '\\lambda(15) = 4,\\quad \\varphi(15) = 8', 'yellow', 3, 0], [2, '\\lambda(15) = \\operatorname{lcm}(\\lambda(3), \\lambda(5)) = \\operatorname{lcm}(2, 4)', 'ink', 3, 1], [3, '\\lambda(p^k) = p^{k-1}(p - 1),\\quad \\lambda(2^k) = 2^{k-2}\\ (k \\ge 3)', 'ink', 4, 0], [4, '20 \\equiv 0 \\pmod 4 \\ \\Rightarrow\\ 2^{20} \\equiv 1 \\pmod{15}', 'yellow', undefined, 0], [5, '7^{7^7} \\equiv 7^3 \\equiv 13 \\pmod{15}', 'green', undefined, 1]], { y: 214, dy: 36, size: 18 });
    },
  },
  2.4: {
    title: 'How many roots can there be',
    beats: [
      { say: 'Mod $13$ the values of $x^2 - 1$ vanish at $1$ and $12$ only. Mod $15$ they vanish at $1, 4, 11, 14$. A quadratic with four roots.' },
      { say: 'Mod a prime this cannot happen. Let $a$ be a root of $f$. Dividing by $x - a$ gives $f = (x - a)g$, with $g$ of degree one less.' },
      { say: 'Another root $b$ has $(b - a)g(b) \\equiv 0$. Because $p$ is prime and $p \\nmid b - a$, it is a root of $g$. By induction $g$ has at most $\\deg g$ roots, so $f$ at most $\\deg f$.' },
      { say: 'It must be a true polynomial mod $p$: not all coefficients divisible by $p$. Otherwise everything is a root.' },
      { say: 'Mod $15$ the step fails: $(4 - 1)(4 + 1) = 3 \\cdot 5 \\equiv 0$ with neither factor $0$.' },
      { say: 'But the two clocks count for us. A root mod $15$ is a root mod $3$ together with a root mod $5$: $2 \\cdot 2 = 4$. In general the numbers of roots multiply.' },
      { say: 'Count the roots of $x^2 \\equiv c$ for other moduli.' },
    ],
    controls: [chooser('n', '$n$', [11, 13, 15, 16, 21, 24], 4), slider('c', '$c$', 0, 9, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, big = end ? [11, 13, 15, 16, 21, 24][Math.round(v.n)] : null, c = end ? v.c : 1, ring2 = (n, C, R, o, r = 11) => clock(g, n, C, R, { r, size: r < 10 ? 11 : 13, o, look: (x) => { const z = mod(x * x - c, n) === 0; return { c: z ? 'yellow' : 'faint', fill: z ? 0.6 : 0.4 }; } });
      if (end) { ring2(big, [120, 116], 92, 1, big > 17 ? 9 : 12); const R = range(big).filter((x) => mod(x * x - c, big) === 0); math(g, `x^2 \\equiv ${c} \\pmod{${big}}`, 308, 80, { size: 18 }); math(g, `${R.length}\\text{ roots}`, 308, 120, { size: 20, c: 'yellow' }); factor(big).forEach(([p, k], i, F) => { const q = p ** k, m = range(q).filter((x) => mod(x * x - c, q) === 0).length; math(g, `\\text{mod } ${q}:\\ ${m}`, 200 + 100 * (i - (F.length - 1) / 2), 246, { size: 17, c: 'blue' }); }); return; }
      const o = at(0) * (1 - 0.75 * at(1) + 0.75 * at(4)); ring2(13, [100, 106], 78, o); ring2(15, [300, 106], 78, o); math(g, '\\text{mod }13', 100, 106, { size: 16, c: 'soft', o }); math(g, '\\text{mod }15', 300, 106, { size: 16, c: 'soft', o });
      notes(g, at, [[1, 'f(x) = (x - a)\\,g(x)', 'ink', 4, 0], [2, '(b - a)\\,g(b) \\equiv 0,\\ p \\nmid b - a \\ \\Rightarrow\\ g(b) \\equiv 0', 'yellow', 4, 1], [3, '\\text{at most } \\deg f \\text{ roots mod } p', 'green', 4, 2], [4, '(4 - 1)(4 + 1) \\equiv 0 \\pmod{15}', 'red', undefined, 0], [5, '2\\ (\\text{mod }3) \\cdot 2\\ (\\text{mod }5) = 4', 'yellow', undefined, 1]], { y: 214, dy: 32, size: 18 });
    },
  },
  2.5: {
    title: 'A tree of roots',
    beats: [
      { say: 'Solve $x^2 \\equiv 2$ mod $7$, then mod $49$, then mod $343$. A root mod $49$ is also a root mod $7$. So the roots form a tree.' },
      { say: 'Above the root $a = 3$ the candidates mod $49$ are $3 + 7t$. Since $f(a + 7t) \\equiv f(a) + 7t f\'(a) \\pmod{49}$, only the slope $f\'(a) = 2a$ matters.' },
      { say: 'Here $f(3) = 7$ and $f\'(3) = 6$. Divide by $7$: $1 + 6t \\equiv 0 \\pmod 7$, so $t = 1$. One branch lives, the others die.' },
      { say: 'If $p \\nmid f\'(a)$, this linear equation always has exactly one solution. So the root continues in exactly one way, for ever. This is Hensel\'s lemma.' },
      { say: 'If $p \\mid f\'(a)$, then $t$ drops out. Either $p^2 \\mid f(a)$ and all $p$ branches live, or none does. For $x^2 \\equiv 9$ mod $3, 9, 27$ the root $0$ splits.' },
      { say: 'And $x^2 \\equiv 3 \\pmod 9$ has no root, though $x = 0$ solves it mod $3$: that branch dies.' },
      { say: 'Choose $p$ and $c$, and look at the tree of $x^2 \\equiv c$ mod $p$, $p^2$, $p^3$.' },
    ],
    controls: [chooser('p', '$p$', [2, 3, 5, 7], 1), slider('c', '$c$', 0, 30, 1, 7)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, sq = !end && at(4) > 0.5, dead = !end && at(5) > 0.5, p = end ? [2, 3, 5, 7][Math.round(v.p)] : sq ? 3 : 7, c = end ? v.c : dead ? 3 : sq ? 9 : 2, lev = [1, 2, 3].map((k) => range(p ** k).filter((x) => mod(x * x - c, p ** k) === 0)), y = [176, 106, 36], go = end || sq ? [1, 1, 1] : [at(0), at(2) || 0, at(3)], X = (k, x) => { const L = lev[k], i = L.indexOf(x); return 226 + (L.length > 1 ? (i - (L.length - 1) / 2) * Math.min(110, 290 / (L.length - 1)) : 0); };
      /* order the roots by their branch */ lev.forEach((L, k) => { if (k) L.sort((a, b) => lev[k - 1].indexOf(a % p ** k) - lev[k - 1].indexOf(b % p ** k) || a - b); }); const fo = end ? 1 : sq ? (dead ? at(5) : at(4)) : 1 - at(4);
      ['p', 'p^2', 'p^3'].forEach((s, k) => math(g, `\\text{mod } ${p ** (k + 1)}`, 34, y[k], { size: 13, c: 'soft', o: fo })); void word;
      lev.forEach((L, k) => L.forEach((x) => { const o = fo * go[k], P = [X(k, x), y[k]]; if (k) link(g, [X(k - 1, x % p ** k), y[k - 1]], P, { gap: 13, c: 'blue', head: false, o }); if (L.length < 20) { g.dot(P, { c: 'back', r: 13, o }); g.dot(P, { c: 'yellow', r: 13, o: o * 0.35 }); word(g, String(x), P[0], P[1], { size: 13, o }); } else g.dot(P, { c: 'yellow', r: 4, o }); }));
      if (!end && !sq && at(1) > 0 && at(3) === 0) range(7, (t) => { const x = 3 + 7 * t, live = x === 10, q = [100 + 36 * t, 76], o = at(1); if (live && at(2) > 0) return; link(g, [X(0, 3), 176], q, { gap: 13, c: 'faint', head: false, o: o * (1 - at(2)) }); word(g, String(x), q[0], q[1], { size: 13, c: 'soft', o: o * (1 - at(2)) }); });
      if (!lev[0].length) math(g, `x^2 \\equiv ${c}\\text{ has no root mod } ${p}`, 200, 110, { size: 18, c: 'red', o: fo }); if (end) { math(g, `x^2 \\equiv ${c}:\\quad ${lev.map((L) => L.length).join(',\\ ')} \\text{ roots}`, 200, 220, { size: 19, c: 'yellow' }); math(g, (2 * (lev[0][0] ?? 0)) % p ? "p \\nmid f'(a)" : lev[0].length ? "p \\mid f'(a)" : '', 200, 254, { size: 17, c: (2 * (lev[0][0] ?? 0)) % p ? 'green' : 'red' }); return; }
      notes(g, at, [[1, "f(a + 7t) \\equiv f(a) + 7t\\,f'(a) \\pmod{49}", 'ink', 4, 0], [2, '1 + 6t \\equiv 0 \\pmod 7 \\ \\Rightarrow\\ t = 1', 'yellow', 4, 1], [3, "p \\nmid f'(a):\\ \\text{one branch, for ever}", 'green', 4, 2], [4, "x^2 \\equiv 9,\\ f'(0) = 0,\\ 9 \\mid f(0):\\ \\text{all live}", 'yellow', 5, 0], [5, "x^2 \\equiv 3,\\ f'(0) = 0,\\ 9 \\nmid f(0):\\ \\text{none lives}", 'red', undefined, 0]], { y: 214, dy: 30, size: 17 });
    },
  },
  2.6: {
    title: 'More variables than degree',
    beats: [
      { say: 'How many solutions mod $5$ has $x^2 + y^2 + z^2 \\equiv 0$? There are $125$ triples, one sheet for each $z$. The solutions light up: $25$, a multiple of $5$.' },
      { say: 'Chevalley and Warning: let $f$ have more variables than its degree. Then the number of zeros mod $p$ is a multiple of $p$.' },
      { say: 'By Fermat $f(v)^{p-1}$ is $1$ if $f(v) \\not\\equiv 0$, and otherwise $0$. So $1 - f(v)^{p-1}$ counts the zeros, mod $p$, when we add over all points $v$.' },
      { say: 'In one variable $S = \\sum_x x^k \\equiv 0$ for $0 \\le k < p - 1$. For $k = 0$ it is $p$. For $k > 0$ too few roots leave a unit $g$ with $g^k \\not\\equiv 1$. Shuffling by $g$: $S \\equiv g^kS$, so $S \\equiv 0$.' },
      { say: 'Now multiply out $f^{p-1}$. It has degree $d(p - 1) < n(p - 1)$. So in each term $x_1^{k_1} \\cdots x_n^{k_n}$ some exponent $k_i$ is below $p - 1$, and the sum over that variable is $0$.' },
      { say: 'So everything adds to $0$: $p$ divides the number of zeros. If $f$ has no constant term, $(0, \\dots, 0)$ is a zero. So there are at least $p - 1$ others.' },
      { say: 'Change the coefficients of $ax^2 + by^2 + cz^2$. For three variables there is always a zero apart from the origin.' },
    ],
    controls: [slider('a', '$a$', 1, 4, 1, 1), slider('b', '$b$', 1, 4, 1, 2), slider('c', '$c$', 0, 4, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b, c] = end ? [v.a, v.b, v.c] : [1, 1, 1]; let k = 0; const o = end ? 1 : at(0); range(5, (z) => { const x0 = 16 + 75 * z; range(5, (x) => range(5, (y) => { const hit = (a * x * x + b * y * y + c * z * z) % 5 === 0; if (hit) k++; g.rect(x0 + 13 * x, 40 + 13 * y, 12, 12, { c: hit ? 'yellow' : 'faint', w: 0, fill: hit ? 0.95 : 0.6, o: o * clamp((end ? 1 : at(0)) * 6 - z) }); })); math(g, `z = ${z}`, x0 + 32, 120, { size: 13, c: 'soft', o }); });
      math(g, end ? `${a === 1 ? '' : a}x^2 + ${b === 1 ? '' : b}y^2${c ? ` + ${c === 1 ? '' : c}z^2` : ''} \\equiv 0 \\pmod 5` : 'x^2 + y^2 + z^2 \\equiv 0 \\pmod 5', 200, 18, { size: 16, o }); if (end) { math(g, `${k} = 5 \\cdot ${k / 5} \\text{ zeros}`, 200, 200, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '\\deg f < n \\ \\Rightarrow\\ p \\mid \\#\\{f \\equiv 0\\}', 'yellow', 3, 0], [2, '\\#\\{f \\equiv 0\\} \\equiv \\sum_v \\left(1 - f(v)^{p-1}\\right)', 'ink', undefined, 1.2], [3, '\\sum_x x^k \\equiv 0 \\quad (0 \\le k < p - 1)', 'blue', undefined, 0], [4, '\\textstyle\\sum k_i < n(p - 1) \\ \\Rightarrow\\ \\text{some } k_i < p - 1', 'pink', 5, 2.4], [5, '\\#\\{f \\equiv 0\\} \\equiv 0 \\pmod p', 'yellow', undefined, 2.4]], { y: 164, dy: 42, size: 18 });
    },
  },
};
void crt; void divisors; void vp;
