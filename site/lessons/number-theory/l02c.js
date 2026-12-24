// Chapter 2, third part: Carmichael numbers, the strong test, proofs of primality, factoring, Wolstenholme, new prime factors.
import { boxes, chooser, clamp, clock, facT, factor, gcd, hud, inv, isPrime, link, math, mod, notes, pw, range, slider, vis, vp, word } from './lib.js';
const strong = (a, n) => { let m = n - 1, s = 0; while (m % 2 === 0) { m /= 2; s++; } const l = [pw(a, m, n)]; range(s).forEach(() => l.push((l.at(-1) ** 2) % n)); return [m, s, l]; }, passes = (a, n) => { const [, s, l] = strong(a, n); return l[0] === 1 || l.slice(0, s).includes(n - 1); };
const PQ = [2047, 1649, 2773, 3127, 4087, 5963, 6557, 8051], bigv = (a, b, n) => BigInt(a) ** BigInt(n) - BigInt(b) ** BigInt(n);
const fresh = (a, b, n) => { let x = bigv(a, b, n); const g = (p, q) => { while (q) [p, q] = [q, p % q]; return p; }; range(n - 1, (k) => k + 1).filter((k) => n % k === 0).forEach((k) => { const y = bigv(a, b, k); for (let d = g(x, y); d > 1n; d = g(x, y)) x /= d; }); return x; };

export default {
  2.13: {
    title: 'Numbers that lie to every base',
    beats: [
      { say: 'If $n$ is prime, $a^{n-1} \\equiv 1 \\pmod n$ for every $a$ not divisible by $n$. Can a composite $n$ pass for every $a$ with $\\gcd(a, n) = 1$? Yes: $561 = 3 \\cdot 11 \\cdot 17$.' },
      { say: 'Why: $560$ is a multiple of $2$, $10$ and $16$. So $a^{560} \\equiv 1$ mod $3$, mod $11$ and mod $17$, and therefore mod $561$.' },
      { say: 'Korselt: a composite $n$ has $a^n \\equiv a$ for all $a$ exactly when $n$ is squarefree and $p - 1 \\mid n - 1$ for each prime $p \\mid n$. Such $n$ are Carmichael numbers.' },
      { say: 'One direction: if both conditions hold, $a^n \\equiv a$ mod each $p$, also when $p \\mid a$. The primes are different, so it holds mod $n$.' },
      { say: 'The other: if $p^2 \\mid n$, take $a = p$. Then $p^n - p$ has only one factor $p$. So $n$ is squarefree.' },
      { say: 'And take $a$ to be a primitive root mod $p$. $a^{n-1} \\equiv 1 \\pmod p$ forces its order $p - 1$ to divide $n - 1$.' },
      { say: 'So Fermat\'s test alone never proves primality. Look for Carmichael numbers in the list.' },
    ],
    controls: [chooser('i', '$n$', [341, 561, 645, 1105, 1729, 2047, 2465, 2821], 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? [341, 561, 645, 1105, 1729, 2047, 2465, 2821][Math.round(v.i)] : 561, f = factor(n).map(([p]) => p), o = end ? 1 : 1 - during4(at(3)), all = f.every((p) => (n - 1) % (p - 1) === 0);
      if (o > 0) { math(g, String(n), 200, 30, { size: 24, o: end ? 1 : o * at(0) }); f.forEach((p, i) => { const x = 200 + 110 * (i - (f.length - 1) / 2), ok = (n - 1) % (p - 1) === 0; link(g, [200, 38], [x, 88], { gap: 8, o: end ? 1 : o * at(0), c: 'soft', head: false }); math(g, String(p), x, 98, { size: 22, c: 'blue', o: end ? 1 : o * at(0) }); math(g, `${p - 1} ${ok ? '\\mid' : '\\nmid'} ${n - 1}`, x, 136, { size: 18, c: ok ? 'green' : 'red', o: end ? 1 : o * at(1) }); }); }
      if (end) { word(g, all ? 'a Carmichael number' : 'not a Carmichael number', 200, 190, { size: 18, c: all ? 'yellow' : 'red' }); return; }
      notes(g, at, [[2, 'n \\text{ squarefree},\\quad p - 1 \\mid n - 1 \\text{ for all } p \\mid n', 'yellow', 3, 5.2], [3, 'a^n = a \\cdot (a^{p-1})^{\\cdots} \\equiv a \\pmod p', 'green', undefined, 0], [4, 'p^2 \\mid n,\\ a = p:\\quad v_p(p^n - p) = 1', 'red', undefined, 1.5], [5, 'a \\text{ primitive mod } p:\\quad p - 1 \\mid n - 1', 'yellow', undefined, 3]], { y: 50, dy: 38, size: 19 });
    },
  },
  2.14: {
    title: 'Square roots of one give it away',
    beats: [
      { say: 'Mod a prime the only square roots of $1$ are $\\pm 1$. Use that. Write $n - 1 = 2^s m$ with $m$ odd: $560 = 2^4 \\cdot 35$.' },
      { say: 'Compute $a^m$ and square again and again: $2^{35} \\equiv 263$, then $166$, $67$, $1$, $1$.' },
      { say: 'The Fermat test sees only the last $1$ and is satisfied. But before the first $1$ stands $67$, and $67 \\not\\equiv \\pm 1$. So $561$ is not prime.' },
      { say: 'More than that: $67^2 - 1 = 66 \\cdot 68 \\equiv 0$. So $\\gcd(66, 561) = 33$ is a true factor.' },
      { say: 'The strong test: $n$ passes for $a$ if the list starts with $1$ or contains $-1$ before its last entry. A prime passes for every $a$ that it does not divide. If a composite $n$ passes, $a$ is a strong liar.' },
      { say: 'Choose $n$ and $a$ and read the list from left to right.' },
    ],
    controls: [chooser('i', '$n$', [561, 1105, 1729, 2047, 97, 1373, 2465], 3), slider('a', '$a$', 2, 12, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? [561, 1105, 1729, 2047, 97, 1373, 2465][Math.round(v.i)] : 561, a = end ? v.a : 2, [m, s, l] = strong(a, n), w = Math.min(66, 372 / (s + 1)), X = (i) => 200 + w * (i - s / 2), bad = l.findIndex((x, i) => i && x === 1 && l[i - 1] !== 1 && l[i - 1] !== n - 1);
      math(g, `${n} - 1 = 2^{${s}} \\cdot ${m}`, 200, 26, { size: 20, o: end ? 1 : at(0) }); l.forEach((x, i) => { const o = end ? 1 : clamp(at(1) * (s + 2) - i), hot = bad > 0 && i === bad - 1 && (end || at(2) > 0), one = x === 1; boxes(g, [[x === n - 1 ? '−1' : x]], { x: X(i) - w / 2, y: 74, w, h: 40, size: w < 50 ? 12 : 17, o, look: () => ({ c: hot ? 'red' : x === n - 1 ? 'green' : one ? 'yellow' : 'soft', fill: hot ? 0.5 : 0.2 }) }); math(g, `a^{${m * 2 ** i}}`, X(i), 134, { size: w < 50 ? 12 : 14, c: 'soft', o }); });
      const pass = l[0] === 1 || l.slice(0, s).includes(n - 1); if (end) { word(g, pass ? (isPrime(n) ? 'passes, and is prime' : `passes: ${a} is a strong liar`) : 'fails: composite', 200, 196, { size: 19, c: pass ? (isPrime(n) ? 'green' : 'pink') : 'red' }); if (bad > 0) math(g, `\\gcd(${l[bad - 1]} - 1, ${n}) = ${gcd(l[bad - 1] - 1, n)}`, 200, 236, { size: 18 }); return; }
      notes(g, at, [[2, '67^2 \\equiv 1,\\quad 67 \\ne \\pm 1', 'red', undefined, 0], [3, '\\gcd(67 - 1, 561) = 33', 'yellow', undefined, 1], [4, '\\text{prime} \\Rightarrow \\text{starts with } 1 \\text{ or meets } -1', 'green', undefined, 2]], { y: 184, dy: 36, size: 19 });
    },
  },
  2.15: {
    title: 'At most half can lie',
    beats: [
      { say: 'All $a$ from $1$ to $64$ in the strong test for $n = 65$. The liars are pink. There are only $6$. Why can there never be many?' },
      { say: 'Plan: find a set $B$ of units that contains every liar, is closed under multiplication, and leaves out some unit $w$.' },
      { say: 'Then $B$ and $wB$ have no element in common and equal size. So $B$ is at most half of the units, and so are the liars.' },
      { say: 'If $n = p^k$ with $k \\ge 2$, take $B = \\{a : a^{n-1} \\equiv 1\\}$. It misses $1 + p$, whose order mod $p^2$ is $p$, and $p \\nmid n - 1$.' },
      { say: 'Otherwise $n = uv$ with coprime $u, v > 1$. Let $E = 2^t m$ with the largest $t$ for which some $a$ has $a^E \\equiv -1$. Take $B = \\{a : a^E \\equiv \\pm 1\\}$. Every liar is in it, by the choice of $t$.' },
      { say: 'By the remainder theorem choose $w \\equiv a \\pmod u$ and $w \\equiv 1 \\pmod v$. Then $w^E$ is $-1$ mod $u$ and $1$ mod $v$. That is neither $1$ nor $-1$ mod $n$, so $w \\notin B$.' },
      { say: 'So each random $a$ catches a composite with chance at least $\\frac12$. The true bound is $\\frac34$: at most a quarter are liars. That needs more work and is not proved here.' },
      { say: 'Choose $n$ and compare the number of liars with $\\frac{n - 1}4$.' },
    ],
    controls: [chooser('i', '$n$', [9, 15, 25, 49, 65, 85, 91], 6)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, n = end ? [9, 15, 25, 49, 65, 85, 91][Math.round(v.i)] : 65, L = range(n - 1, (i) => i + 1).filter((a) => gcd(a, n) === 1 && passes(a, n)), c = 16, w = 23, o = end ? 1 : at(0) * (1 - at(1)), rows = Math.ceil((n - 1) / c);
      if (o > 0) boxes(g, range(rows, (i) => range(c, (j) => (c * i + j + 1 < n ? c * i + j + 1 : null))), { x: 200 - (c * w) / 2, y: 16, w, h: 24, size: 12, o, look: (i, j) => { const a = c * i + j + 1; return L.includes(a) ? { c: 'pink', fill: 0.7 } : gcd(a, n) > 1 ? { c: 'faint', fill: 0.05, o: 0.6 } : { c: 'blue', fill: 0.12 }; } });
      if (end) { math(g, `${L.length}\\text{ liars},\\quad \\tfrac{n - 1}4 = ${(n - 1) / 4}`, 200, 200, { size: 20, c: 'yellow' }); return; } math(g, 'n = 65:\\quad 6 \\text{ liars}', 200, 150, { size: 19, c: 'pink', o });
      const oo = at(1); if (oo > 0) { const t = at(2); g.rect(60, 24, 280, 90, { c: 'blue', w: 2, fill: 0.08, o: oo }); g.rect(60, 24, 130, 90, { c: 'yellow', w: 2, fill: 0.25, o: oo }); word(g, 'B', 76, 40, { c: 'yellow', size: 17, o: oo }); word(g, 'all units', 200, 126, { c: 'blue', size: 14, o: oo }); [[90, 70], [120, 60], [140, 90], [165, 72], [110, 96]].forEach((p) => { g.dot(p, { c: 'pink', r: 5, o: oo }); g.dot([p[0] + 130 * t, p[1]], { c: 'green', r: 5, o: oo * t }); }); word(g, 'w', 200, 100, { c: 'green', size: 16, o: oo * (1 - t) }); g.rect(192, 24, 130, 90, { c: 'green', w: 2, fill: 0.2, o: t }); word(g, 'wB', 210, 40, { c: 'green', size: 17, o: t }); }
      notes(g, at, [[2, '2|B| \\le \\varphi(n)', 'yellow', 3, 0], [3, 'n = p^k:\\quad (1 + p)^{n-1} \\not\\equiv 1 \\pmod{p^2}', 'ink', 4, 0], [4, 'n = uv:\\quad B = \\{a : a^E \\equiv \\pm 1\\}', 'ink', 6, 0], [5, 'w^E \\equiv -1 \\pmod u,\\quad w^E \\equiv 1 \\pmod v', 'green', 6, 1], [6, '\\text{proved: } \\tfrac12 \\qquad \\text{true: } \\tfrac14', 'yellow', undefined, 0]], { y: 160, dy: 44, size: 19 });
    }, fade: [1],
  },
  2.16: {
    title: 'A certificate for a prime',
    beats: [
      { say: 'Passing tests is evidence. A certificate is a proof that anyone can check quickly. Lucas: find an $a$ whose order mod $n$ is exactly $n - 1$.' },
      { say: 'Then $n - 1$ different powers of $a$ are units. So all of $1, \\dots, n - 1$ are units, and $n$ is prime.' },
      { say: 'The order is $n - 1$ exactly when $a^{n-1} \\equiv 1$ and $a^{(n-1)/q} \\not\\equiv 1$ for each prime $q \\mid n - 1$. For $n = 71$: $70 = 2 \\cdot 5 \\cdot 7$ and $a = 7$.' },
      { say: 'Pocklington needs only part of $n - 1$. Let $n - 1 = FR$ with $F > \\sqrt n$ and $F$ factored. For each prime $q \\mid F$ let $a^{n-1} \\equiv 1$ and $\\gcd(a^{(n-1)/q} - 1, n) = 1$.' },
      { say: 'Let $p$ be any prime factor of $n$. The conditions also hold mod $p$, so the order of $a^R$ mod $p$ is exactly $F$. So $F \\mid p - 1$ and $p > F > \\sqrt n$.' },
      { say: 'A composite $n$ has a prime factor $\\le \\sqrt n$. So $n$ is prime. (With a different $a$ for each $q$ the argument is the same.)' },
      { say: 'Choose a prime and an $a$. A certificate needs every entry different from $1$.' },
    ],
    controls: [chooser('i', '$n$', [31, 43, 61, 71, 103, 211], 2), slider('a', '$a$', 2, 12, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? [31, 43, 61, 71, 103, 211][Math.round(v.i)] : 71, a = end ? v.a : 7, q = factor(n - 1).map(([p]) => p), o = end ? 1 : at(2) * (1 - at(3)); const T = [[`a^{${n - 1}}`, pw(a, n - 1, n)], ...q.map((p) => [`a^{${(n - 1) / p}}`, pw(a, (n - 1) / p, n)])];
      if (o > 0) { math(g, `${n} - 1 = ${facT(n - 1)},\\quad a = ${a}`, 200, end ? 34 : 120, { size: 19, o }); T.forEach(([s, x], i) => { const X = 200 + 90 * (i - (T.length - 1) / 2), good = i ? x !== 1 : x === 1, y = end ? 90 : 164; math(g, s, X, y, { size: 18, o }); math(g, String(x), X, y + 32, { size: 21, c: good ? 'green' : 'red', o }); }); if (end) { const ok = T.slice(1).every((t) => t[1] !== 1); word(g, ok ? 'a certificate: the order is n − 1' : 'no certificate from this a', 200, 190, { size: 17, c: ok ? 'yellow' : 'red' }); return; } }
      notes(g, at, [[0, '\\text{order of } a = n - 1', 'yellow', 3, 0], [1, '1, a, a^2, \\dots, a^{n-2}:\\ n - 1\\text{ units} \\ \\Rightarrow\\ n\\text{ prime}', 'ink', 3, 1], [3, 'n - 1 = F \\cdot R,\\quad F > \\sqrt n', 'ink', undefined, 0], [3, '\\gcd(a^{(n-1)/q} - 1, n) = 1 \\text{ for } q \\mid F', 'blue', undefined, 1], [4, 'p \\mid n \\ \\Rightarrow\\ \\text{order of } a^R \\text{ mod } p \\text{ is } F', 'green', undefined, 2], [4, 'F \\mid p - 1 \\ \\Rightarrow\\ p > \\sqrt n', 'green', undefined, 3], [5, '\\text{every prime factor} > \\sqrt n \\ \\Rightarrow\\ n \\text{ prime}', 'yellow', undefined, 4]], { y: 36, dy: 42, size: 18 });
    }, fade: [3],
  },
  2.17: {
    title: 'The test for Mersenne numbers',
    beats: [
      { say: 'Is $M = 2^p - 1$ prime? Start with $s = 4$ and repeat $s \\to s^2 - 2$ mod $M$, in all $p - 2$ times. If the result is $0$, then $M$ is prime. For $M = 127$: $4, 14, 67, 42, 111, 0$.' },
      { say: 'Why such a rule? Let $\\omega = 2 + \\sqrt3$ and $\\bar\\omega = 2 - \\sqrt3$. Then $\\omega\\bar\\omega = 1$ and $\\omega + \\bar\\omega = 4$. Squaring gives $\\omega^2 + \\bar\\omega^2 = 4^2 - 2$. So $s_i = \\omega^{2^i} + \\bar\\omega^{2^i}$.' },
      { say: 'Suppose $s_{p-2} \\equiv 0 \\pmod M$. Multiply by $\\omega^{2^{p-2}}$: this gives $\\omega^{2^{p-1}} \\equiv -1$, and squaring, $\\omega^{2^p} \\equiv 1$.' },
      { say: 'If $M$ were composite, it would have a prime factor $q \\le \\sqrt M$. Mod $q$ the numbers $a + b\\sqrt3$ form $q^2$ classes. In them $\\omega$ has order exactly $2^p$.' },
      { say: 'The powers of $\\omega$ are different and not $0$. So $2^p \\le q^2 - 1 \\le M - 1 < 2^p$. A contradiction. So $M$ is prime.' },
      { say: 'The converse also holds: for a Mersenne prime with $p$ odd the last value is $0$. That needs squares mod $M$, and chapter 4 proves it.' },
      { say: 'Choose $p$ and watch the last value.' },
    ],
    controls: [chooser('p', '$p$', [3, 5, 7, 11, 13, 17, 19], 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [3, 5, 7, 11, 13, 17, 19][Math.round(v.p)] : 7, M = 2 ** p - 1, s = [4 % M]; range(p - 2).forEach(() => s.push(mod(s.at(-1) ** 2 - 2, M))); const o = end ? 1 : at(0) * (1 - 0.85 * at(2)), per = 6, rows = Math.ceil(s.length / per), w = 62;
      math(g, `M = 2^{${p}} - 1 = ${M}`, 200, 22, { size: 19, o: end ? 1 : at(0) }); s.forEach((x, i) => { const r = Math.floor(i / per), X = 200 + w * ((i % per) - (Math.min(per, s.length) - 1) / 2), last = i === s.length - 1; boxes(g, [[x]], { x: X - w / 2 + 2, y: 46 + 38 * r, w: w - 4, h: 32, size: 14, o: o * (end ? 1 : clamp(at(0) * (s.length + 1) - i)), look: () => ({ c: last ? (x ? 'red' : 'yellow') : 'blue', fill: last ? 0.5 : 0.15 }) }); }); void rows;
      if (end) { math(g, s.at(-1) ? `${M} = ${facT(M)}` : `${M}\\text{ is prime}`, 200, 206, { size: 20, c: s.at(-1) ? 'red' : 'yellow' }); return; }
      notes(g, at, [[1, '\\omega = 2 + \\sqrt3,\\quad \\omega\\bar\\omega = 1', 'blue', undefined, 0], [1, 's_i = \\omega^{2^i} + \\bar\\omega^{2^i}', 'blue', undefined, 1], [2, 's_{p-2} \\equiv 0 \\ \\Rightarrow\\ \\omega^{2^{p-1}} \\equiv -1', 'yellow', undefined, 2], [3, 'q \\mid M,\\ q \\le \\sqrt M:\\quad \\text{order of } \\omega \\text{ is } 2^p', 'ink', undefined, 3], [4, '2^p \\le q^2 - 1 \\le M - 1 < 2^p', 'red', undefined, 4]], { y: 112, dy: 36, size: 19 }); word(g, 'the converse: chapter 4', 200, 284, { size: 14, c: 'green', o: at(5) });
    },
  },
  2.18: {
    title: 'Three ways to find a factor',
    beats: [
      { say: 'Fermat: if $n = ab$ with $a, b$ odd and close together, then $n = x^2 - y^2$ with $x = \\frac{a + b}2$ just above $\\sqrt n$. Try $x$ upwards until $x^2 - n$ is a square: $5959 + 21^2 = 80^2$.' },
      { say: 'So $5959 = (80 - 21)(80 + 21) = 59 \\cdot 101$. Fast only when the factors are close.' },
      { say: 'Pollard\'s $p - 1$: if $p - 1$ has only small prime factors, it divides some $k!$. Then $2^{k!} \\equiv 1 \\pmod p$, so $p \\mid \\gcd(2^{k!} - 1, n)$. No need to know $p$.' },
      { say: 'Pollard\'s rho: iterate $x \\to x^2 + 1$ mod $n$. Mod a hidden prime $p$ there are only $p$ values, so the path must run into itself: a tail and a loop, like $\\rho$.' },
      { say: 'Let one walker go twice as fast as the other. When both are at the same place mod $p$, $\\gcd(x - y, n)$ shows $p$.' },
      { say: 'If the map behaves like a random one, the loop closes after about $\\sqrt p$ steps. That is a heuristic, not a proof. It works well for small $p$.' },
      { say: 'Change the hidden prime and the starting point. The picture shows the path mod $p$.' },
    ],
    controls: [chooser('p', '$p$', [23, 29, 31, 37, 41, 43, 47, 53, 59], 6), slider('s', 'start', 2, 20, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [23, 29, 31, 37, 41, 43, 47, 53, 59][Math.round(v.p)] : 59, o1 = vis(at, 0, 2), o2 = vis(at, 2, 3);
      if (o1 > 0) { const x = 80, y = 21, s = 1.9; g.rect(40, 24, x * s, x * s, { c: 'blue', w: 2, fill: 0.2, o: o1 }); g.rect(40 + (x - y) * s, 24 + (x - y) * s, y * s, y * s, { c: 'red', w: 2, fill: 0.5, o: o1 * clamp(at(0) * 2 - 0.8) }); math(g, '80', 40 + (x * s) / 2, 24 + x * s + 14, { size: 15, c: 'blue', o: o1 }); math(g, '21', 40 + (x - y / 2) * s, 24 + (x - y / 2) * s, { size: 13, o: o1 * clamp(at(0) * 2 - 0.8) }); math(g, '80^2 - 21^2 = 5959', 300, 76, { size: 18, o: o1 }); math(g, '59 \\cdot 101', 300, 122, { size: 21, c: 'yellow', o: vis(at, 1, 2) }); }
      if (o2 > 0) ['p = 181:\\quad p - 1 = 2^2 \\cdot 3^2 \\cdot 5 \\text{ divides } 6!', '2^{6!} \\equiv 1 \\pmod p', '\\gcd(2^{6!} - 1,\\ n) \\text{ contains } p'].forEach((s, i) => math(g, s, 200, 60 + 56 * i, { size: 20, c: i === 2 ? 'yellow' : 'ink', o: o2 * clamp(at(2) * 4 - i) }));
      const o3 = end ? 1 : at(3); if (o3 > 0) { const seq = [end ? v.s % p : 2]; while (!seq.slice(0, -1).includes(seq.at(-1))) seq.push((seq.at(-1) ** 2 + 1) % p); const last = seq.pop(), t = seq.indexOf(last), L = seq.length - t, c = [270, 92], R = Math.min(68, 24 + 6 * L), P = (i) => (i < t ? [270 - (t - i) * Math.min(34, 190 / Math.max(1, t)) * 0.9, 92 + R + 8 * (t - i) * 0.6] : [c[0] - R * Math.sin((2 * Math.PI * (i - t)) / L + 0) * -1, c[1] + R * Math.cos((2 * Math.PI * (i - t)) / L)]), n = seq.length; seq.forEach((x, i) => { const on = o3 * clamp((end ? 1 : at(3)) * (n + 1) - i), q = P(i), nx = i + 1 < n ? P(i + 1) : P(t); link(g, q, nx, { gap: 12, c: i < t ? 'blue' : 'yellow', w: 2, o: on }); g.dot(q, { c: i < t ? 'blue' : 'yellow', r: 11, o: on * 0.35 }); word(g, String(x), q[0], q[1], { size: 12, o: on }); }); if (!end && at(4) > 0 && at(5) === 0) { const pos = (i) => (i < n ? i : t + ((i - t) % L)), k = Math.floor(at(4) * 30); let m = 1; while (pos(m) !== pos(2 * m)) m++; const s = Math.min(k, m); g.dot(P(pos(s)), { c: 'green', r: 15, ring: true, w: 3, o: at(4) }); g.dot(P(pos(2 * s)), { c: 'pink', r: 18, ring: true, w: 3, o: at(4) }); } math(g, `\\text{mod } ${p}`, 60, 24, { size: 16, c: 'soft', o: o3 }); if (end) math(g, `\\text{tail } ${t},\\ \\text{loop } ${L},\\quad \\sqrt p \\approx ${Math.sqrt(p).toFixed(1)}`, 200, 250, { size: 19, c: 'yellow' }); }
      notes(g, at, [[4, 'x_i \\equiv x_{2i} \\pmod p \\ \\Rightarrow\\ p \\mid \\gcd(x_i - x_{2i}, n)', 'yellow', 6, 0], [5, '\\text{about } \\sqrt p \\text{ steps (heuristic)}', 'soft', 6, 1]], { y: 236, dy: 32, size: 18 });
    }, fade: [2, 3],
  },
  2.19: {
    title: 'Building a square from relations',
    beats: [
      { say: 'If $x^2 \\equiv y^2 \\pmod n$ and $x \\not\\equiv \\pm y$, then $n \\mid (x - y)(x + y)$ and divides neither. So $\\gcd(x - y, n)$ is a true factor.' },
      { say: 'How to find such $x, y$? For $n = 1649$ look at $x^2 - n$ just above $\\sqrt n$: $41^2 \\to 32$, $42^2 \\to 115$, $43^2 \\to 200$.' },
      { say: 'None is a square. But $32 = 2^5$ and $200 = 2^3 \\cdot 5^2$ have only small primes. Write their exponents as rows.' },
      { say: 'Added, the rows are even: $2^8 \\cdot 5^2$. So $32 \\cdot 200 = 80^2$, and $(41 \\cdot 43)^2 \\equiv 80^2 \\pmod{1649}$.' },
      { say: '$41 \\cdot 43 = 1763 \\equiv 114$. So $\\gcd(114 - 80, 1649) = \\gcd(34, 1649) = 17$, and $1649 = 17 \\cdot 97$.' },
      { say: 'With $k$ small primes, any $k + 1$ rows contain a set whose sum is even: more rows than columns mod $2$. A sieve finds the useful $x$ fast: $p \\mid x^2 - n$ depends only on $x$ mod $p$.' },
      { say: 'Choose $n$. The rows show the first $x$ whose $x^2 - n$ has only primes up to $13$.' },
    ],
    controls: [chooser('i', '$n$', PQ, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? PQ[Math.round(v.i)] : 1649; if (end) { const B = [2, 3, 5, 7, 11, 13], rows = []; for (let x = Math.ceil(Math.sqrt(n)); rows.length < 5 && x < 400; x++) { const y = x * x - n; let z = y; if (y > 0) for (const p of B) while (z % p === 0) z /= p; if (z === 1) rows.push([x, y, ...B.map((p) => vp(y, p))]); } boxes(g, [['x', 'x² − n', ...B], ...rows], { x: 14, y: 40, w: 46, h: 30, size: 14, look: (i, j) => (!i ? { c: 'blue', fill: 0.3 } : j > 1 && rows[i - 1][j] % 2 ? { c: 'yellow', fill: 0.4 } : {}) }); math(g, `n = ${n}`, 200, 20, { size: 18 }); word(g, 'yellow: odd exponents. Look for rows that cancel them.', 200, 246, { size: 14, c: 'soft' }); return; }
      const o = vis(at, 0, 1); math(g, 'n \\mid (x - y)(x + y)', 200, 70, { size: 23, o }); math(g, 'n \\nmid x - y,\\quad n \\nmid x + y', 200, 118, { size: 20, o, c: 'blue' }); math(g, '1 < \\gcd(x - y, n) < n', 200, 170, { size: 21, c: 'yellow', o }); const o1 = at(1) * (1 - at(5)); if (o1 > 0) { boxes(g, [['x', 'x² − n', '2', '5', '23'], [41, 32, 5, 0, 0], [42, 115, 0, 1, 1], [43, 200, 3, 2, 0]], { x: 60, y: 20, w: 56, h: 32, size: 16, o: o1, look: (i, j) => { if (j > 1 && at(2) === 0) return { o: 0 }; if (!i) return { c: 'blue', fill: 0.3 }; if (i === 2) return { o: 1 - 0.7 * at(2) }; return { c: at(3) > 0 ? 'yellow' : 'soft', fill: 0.15 + 0.25 * at(3) }; } }); if (at(3) > 0) boxes(g, [['', 6400, 8, 2, 0]], { x: 60, y: 154, w: 56, h: 32, size: 16, o: o1 * at(3), look: (i, j) => ({ c: 'green', fill: j ? 0.35 : 0, w: j ? 1.2 : 0 }) }); }
      notes(g, at, [[3, '(41 \\cdot 43)^2 \\equiv 80^2 \\pmod{1649}', 'ink', 5, 0], [4, '\\gcd(114 - 80,\\ 1649) = 17', 'yellow', 5, 1], [5, 'k + 1 \\text{ rows},\\ k \\text{ primes}:\\ \\text{some even sum}', 'yellow', undefined, -2], [5, 'p \\mid x^2 - n \\iff p \\mid (x + p)^2 - n', 'blue', undefined, -0.6]], { y: 216, dy: 38, size: 18 });
    }, fade: [],
  },
  '2.20': {
    title: 'A sum with two factors of p',
    beats: [
      { say: '$1 + \\frac12 + \\frac13 + \\cdots + \\frac1{p-1}$: for $p = 5$ it is $\\frac{25}{12}$, for $p = 7$ it is $\\frac{49}{20}$. The numerator is divisible by $p^2$. Always?' },
      { say: 'One factor is easy. Pair $k$ with $p - k$: $\\frac1k + \\frac1{p - k} = \\frac p{k(p - k)}$. Every pair has a $p$ in front.' },
      { say: 'Twice the sum is $p \\sum_k \\frac1{k(p - k)}$. So we need a second factor $p$ in $\\sum \\frac1{k(p-k)}$.' },
      { say: 'Mod $p$: $\\frac1{k(p - k)} \\equiv -\\frac1{k^2}$. And when $k$ runs through all units, so does $\\frac1k$. So the sum is $\\equiv -\\sum k^2$.' },
      { say: '$1^2 + 2^2 + \\cdots + (p - 1)^2 = \\frac{(p - 1)p(2p - 1)}6$. For $p \\ge 5$ the $6$ cannot cancel the $p$. So the sum is $\\equiv 0$, and we have $p^2$.' },
      { say: 'This is Wolstenholme\'s theorem. It fails for $p = 3$: $1 + \\frac12 = \\frac32$. There the $6$ does eat the factor.' },
      { say: 'Look at the numerators for other $n$. For composite $n$ there is no such pattern.' },
    ],
    controls: [slider('n', '$n$', 3, 17, 1, 11)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, H = (n) => { let [a, b] = [0n, 1n]; for (let k = 1n; k < BigInt(n); k++) { a = a * k + b; b *= k; let [x, y] = [a, b]; while (y) [x, y] = [y, x % y]; a /= x; b /= x; } return [a, b]; }; if (end) { const [a, b] = H(v.n), k = vpB(a, BigInt(v.n)); math(g, `1 + \\tfrac12 + \\cdots + \\tfrac1{${v.n - 1}}`, 200, 50, { size: 20 }); math(g, `= \\frac{${a}}{${b}}`, 200, 112, { size: 22 }); math(g, k ? `${a} = ${v.n}${k > 1 ? `^{${k}}` : ''} \\cdot ${a / BigInt(v.n) ** BigInt(k)}` : `${v.n} \\nmid ${a}`, 200, 190, { size: 20, c: k > 1 ? 'yellow' : 'red' }); return; }
      const o = at(0) * (1 - at(2)); range(6, (i) => i + 1).forEach((k) => { math(g, `\\tfrac1${k}`, 65 + 54 * (k - 1), 60, { size: 24, o: o * clamp(at(0) * 7 - k + 1), c: ['blue', 'green', 'pink', 'pink', 'green', 'blue'][k - 1] }); }); [[0, 5, 50], [1, 4, 34], [2, 3, 16]].forEach(([a, b, h], i) => link(g, [65 + 54 * a, 78], [65 + 54 * b, 78], { gap: 2, bend: -h, head: false, c: ['blue', 'green', 'pink'][i], o: o * at(1) })); math(g, '= \\tfrac{49}{20}', 200, 160, { size: 22, c: 'yellow', o: at(0) * (1 - at(1)) });
      math(g, '\\frac1k + \\frac1{7 - k} = \\frac7{k(7 - k)}', 200, 190, { size: 21, c: 'yellow', o: vis(at, 1, 2) }); notes(g, at, [[2, '2S = p \\sum_k \\frac1{k(p - k)}', 'ink'], [3, '\\sum_k \\frac1{k(p - k)} \\equiv -\\sum_k \\frac1{k^2} \\equiv -\\sum_k k^2', 'blue'], [4, '= -\\frac{(p - 1)\\,p\\,(2p - 1)}6 \\equiv 0 \\pmod p', 'yellow'], [5, 'p = 3:\\quad 1 + \\tfrac12 = \\tfrac32', 'red']], { y: 46, dy: 64, size: 20 });
    },
  },
  2.21: {
    title: 'Every step brings a new prime',
    beats: [
      { say: 'The numbers $2^n - 1$ and their prime factors. A factor in yellow appears for the first time.' },
      { say: 'If $p \\mid 2^n - 1$ for the first time at $n$, then $n$ is the order of $2$ mod $p$. So a new prime means: some prime has order exactly $n$, and so it is $\\equiv 1 \\pmod n$.' },
      { say: 'At $n = 6$ nothing is new: $63 = 3^2 \\cdot 7$. Zsigmondy\'s theorem says that this is an accident.' },
      { say: 'For coprime $a > b > 0$ and $n \\ge 2$, $a^n - b^n$ has a prime factor that divides no earlier $a^k - b^k$, except in two cases: $2^6 - 1$, and $n = 2$ with $a + b$ a power of $2$. We use this without proof.' },
      { say: 'The second case is easy to see: $a^2 - b^2 = (a - b)(a + b)$, and a power of $2$ brings no new prime when $a - b$ is even.' },
      { say: 'Use: $3^n - 2^n$ has at least $n - 1$ different prime factors on the way up to $n$. And $a^n - 1$ is hardly ever a power of one prime.' },
      { say: 'Choose $a$ and $b$ and read the new parts.' },
    ],
    controls: [slider('a', '$a$', 2, 7, 1, 3), slider('b', '$b$', 1, 5, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 2, b = end ? v.b : 1, ok = a > b && gcd(a, b) === 1; if (end && !ok) { math(g, 'a > b,\\ \\gcd(a, b) = 1', 200, 110, { size: 20, c: 'red' }); return; } const N = end ? 8 : 9, o = end ? 1 : at(0) * (1 - at(3)); range(N, (i) => i + 1).forEach((n) => { const x = Number(bigv(a, b, n)), fr = Number(fresh(a, b, n)), y = 20 + 22 * (n - 1), oo = o * clamp((end ? 1 : at(0)) * (N + 1) - n + 1), seen = range(n - 1, (k) => Number(bigv(a, b, k + 1))), F = factor(x); math(g, `${end ? `${a}^{${n}} - ${b === 1 ? 1 : `${b}^{${n}}`}` : `2^{${n}} - 1`} = ${x}${F.length ? ' =' : ''}`, 180, y, { size: 15, align: 'right', o: oo }); F.forEach(([p, k], i) => { const nw = !seen.some((s) => s % p === 0); math(g, k > 1 ? `${p}^{${k}}` : String(p), 196 + 54 * i, y, { size: 15, align: 'left', c: nw ? 'yellow' : 'soft', o: oo }); }); if ((end || at(2) > 0) && fr === 1 && n > 1) word(g, 'nothing new', 340, y, { size: 13, c: 'red', o: end ? 1 : oo * at(2) }); });
      if (!end) notes(g, at, [[1, 'p \\text{ new at } n \\iff \\text{order of } 2 \\text{ mod } p \\text{ is } n', 'yellow', 3, 0], [3, 'a^n - b^n \\text{ has a new prime factor}', 'yellow', undefined, -5], [3, '\\text{except } 2^6 - 1^6 \\text{ and } n = 2,\\ a + b = 2^k', 'red', undefined, -3.6], [4, '5^2 - 3^2 = 2 \\cdot 8 = 2^4', 'ink', undefined, -2], [5, '3^n - 2^n:\\ \\text{at least } n - 1 \\text{ primes in all}', 'green', undefined, -0.4]], { y: 236, dy: 34, size: 18 });
    },
  },
};
function during4(t) { return clamp(t * 2.5); }
function vpB(a, p) { let k = 0; while (a % p === 0n) { a /= p; k++; } return k; }
void clock; void inv;
