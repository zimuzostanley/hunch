// Chapter 1, second half: infinitely many primes, orders, primes in progressions, gaps, lifting the exponent, least prime factors.
import { HUES, boxes, chooser, clamp, clock, divisors, facT, factor, gcd, hud, isPrime, link, math, mix, mod, nline, notes, ordMod, primesTo, range, slider, vis, vp, word } from './lib.js';
const PR = [2, 3, 5, 7, 11, 13, 17], bell = (x) => 4 * x * (1 - x);
const pdiv = (a, b) => { a = [...a]; const q = []; for (let i = a.length - b.length; i >= 0; i--) { q[i] = a[i + b.length - 1] / b.at(-1); b.forEach((c, j) => { a[i + j] -= q[i] * c; }); } return q; }, PHI = {}, cyc = (n) => (PHI[n] ??= divisors(n).slice(0, -1).reduce((f, d) => pdiv(f, cyc(d)), [-1, ...range(n - 1, () => 0), 1])), polT = (f) => { let s = ''; for (let i = f.length - 1; i >= 0; i--) if (f[i]) s += `${f[i] < 0 ? ' - ' : s ? ' + ' : ''}${Math.abs(f[i]) === 1 && i ? '' : Math.abs(f[i])}${i ? (i > 1 ? `x^{${i}}` : 'x') : ''}`; return s.replace(/^ - /, '-'); };
/** The loops of x -> ax on 1..p-1. */
const loops = (a, p) => { const left = new Set(range(p - 1, (i) => i + 1)), out = []; for (const s of range(p - 1, (i) => i + 1)) if (left.has(s)) { const l = []; for (let x = s; left.has(x); x = (x * a) % p) { left.delete(x); l.push(x); } out.push(l); } return out; };
const wheel = (g, a, p, c, R, o, go) => { const L = loops(a, p), P = clock(g, p - 1, c, R, { o, r: p > 17 ? 9 : 12, size: p > 17 ? 11 : 13, look: (i) => ({ name: i + 1, c: HUES[L.findIndex((l) => l.includes(i + 1)) % HUES.length], fill: 0.35 * clamp(go * 3) }) }); L.forEach((l, j) => l.forEach((x, i) => { if (l.length > 1) link(g, P[x - 1], P[l[(i + 1) % l.length] - 1], { gap: 13, bend: 6, c: HUES[j % HUES.length], w: 2, o, upto: clamp(go * (L.length + 1) - j) }); })); return L; };

export default {
  1.7: {
    title: 'Always one more prime',
    beats: [
      { say: 'Take the primes $2, 3, 5$, multiply them and add $1$: $N = 31$. Divide $N$ by any of them. The remainder is always $1$.' },
      { say: 'So a prime factor of $N$ is not on the list. Every finite list of primes misses one. There are infinitely many primes.' },
      { say: '$N$ itself need not be prime. $2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 11 \\cdot 13 + 1 = 30031 = 59 \\cdot 509$. Only its prime factors are new.' },
      { say: 'Now ask for primes $\\equiv 3 \\pmod 4$. Numbers $\\equiv 1$ multiplied together stay $\\equiv 1$. So an odd $N \\equiv 3$ has at least one prime factor $\\equiv 3$.' },
      { say: 'Take $N = 4 p_1 \\cdots p_k - 1$, with all primes $\\equiv 3$ on the list. $N \\equiv 3$, so it has a prime factor $\\equiv 3$. No $p_i$ divides $N$. So the factor is new.' },
      { say: 'Mod $6$ the primes above $3$ are $\\equiv 1$ or $5$, and $1 \\cdot 1 = 1$. So $N = 6p_1 \\cdots p_k - 1$ gives infinitely many primes $\\equiv 5$.' },
      { say: 'For $\\equiv 1 \\pmod 4$ this fails: $3 \\cdot 7 = 21 \\equiv 1$ has no prime factor $\\equiv 1$. So $N \\equiv 1$ does not force such a factor. Lesson 1.9 finds another way.' },
      { say: 'Choose the modulus and the list. The factors of $N$ in the wanted class are yellow.' },
    ],
    controls: [chooser('m', 'modulus', [4, 6], 0), slider('k', 'primes on the list', 1, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const o0 = vis(at, 0, 2), end = at(7) > 0; if (o0 > 0) { math(g, 'N = 2 \\cdot 3 \\cdot 5 + 1 = 31', 200, 34, { size: 21, o: o0 }); [2, 3, 5].forEach((p, i) => { const y = 74 + 40 * i, w = 300 / 31; range(Math.floor(31 / p), (j) => g.rect(40 + w * p * j, y, w * p - 1.5, 24, { c: 'blue', w: 0, fill: 0.45, o: o0 * clamp(at(0) * 40 - j) })); g.rect(40 + w * 30, y, w, 24, { c: 'yellow', w: 0, fill: 0.95, o: o0 * at(0) }); math(g, String(p), 24, y + 12, { size: 17, c: 'blue', o: o0 }); word(g, '+1', 360, y + 12, { c: 'yellow', o: o0, size: 15 }); }); }
      math(g, 'p \\mid N \\ \\Rightarrow\\ p \\ne 2, 3, 5', 200, 226, { size: 19, c: 'yellow', o: vis(at, 1, 2) });
      const o2 = vis(at, 2, 3); range(6, (i) => { const l = PR.slice(0, i + 1), N = l.reduce((a, b) => a * b) + 1; math(g, `${l.join(' \\cdot ')} + 1 = ${N}${isPrime(N) ? '' : ` = ${facT(N)}`}`, 40, 34 + 32 * i, { align: 'left', size: 17, c: isPrime(N) ? 'ink' : 'red', o: o2 * clamp(at(2) * 7 - i) }); }); word(g, 'the first five are prime, the sixth is not', 200, 240, { c: 'soft', o: o2 });
      const o3 = vis(at, 3, 7), six = at(6) > 0.3 ? 0 : at(5), M = six > 0.5 ? 6 : 4; if (!end && o3 > 0) { boxes(g, [['×', '1', String(M - 1)], ['1', '1', String(M - 1)], [String(M - 1), String(M - 1), '1']], { x: 40, y: 30, w: 44, h: 40, size: 18, o: o3, look: (i, j) => (!i || !j ? { c: 'faint', fill: 0.5 } : (i === 2) !== (j === 2) ? { c: 'yellow', fill: 0.4 } : { c: 'blue', fill: 0.3 }) }); math(g, `\\text{mod } ${M}`, 106, 172, { size: 16, c: 'soft', o: o3 }); math(g, `N = ${M}p_1 \\cdots p_k - 1`, 286, 60, { size: 18, o: o3 * at(4) }); math(g, '5, 11, 17, 23, 29, \\dots', 286, 172, { size: 17, c: 'green', o: vis(at, 5, 6) }); math(g, `N \\equiv ${M - 1}`, 286, 96, { size: 18, c: 'yellow', o: o3 * at(4) }); math(g, 'p_i \\nmid N', 286, 132, { size: 18, o: o3 * at(4) }); notes(g, at, [[3, '1 \\cdot 1 \\cdots 1 \\equiv 1', 'blue', 6, 0], [6, '3 \\cdot 7 = 21 \\equiv 1 \\pmod 4', 'red', 7, 0], [6, 'N \\equiv 1\\text{ proves nothing}', 'red', 7, 1]], { y: 220, size: 18 }); }
      if (end) { const m = v.m ? 6 : 4, L = primesTo(60).filter((p) => p % m === m - 1).slice(0, v.k), N = m * L.reduce((a, b) => a * b) - 1, f = factor(N); math(g, `p \\equiv ${m - 1} \\pmod ${m}`, 200, 34, { size: 19, c: 'soft' }); math(g, `N = ${m} \\cdot ${L.join(' \\cdot ')} - 1`, 200, 76, { size: 20 }); math(g, `= ${N}`, 200, 112, { size: 20 }); f.forEach(([p, e], i) => { const x = 200 + 90 * (i - (f.length - 1) / 2), on = p % m === m - 1; math(g, e > 1 ? `${p}^{${e}}` : String(p), x, 172, { size: 22, c: on ? 'yellow' : 'blue' }); math(g, `\\equiv ${p % m}`, x, 202, { size: 15, c: on ? 'yellow' : 'blue' }); }); }
    }, fade: [2, 3],
  },
  1.8: {
    title: 'Loops of equal length',
    beats: [
      { say: 'The remainders $1$ to $12$ mod $13$. Multiply by $3$ and draw an arrow: $1 \\to 3 \\to 9 \\to 27 \\equiv 1$. A loop of length $3$.' },
      { say: 'Multiplying by $3$ can be undone, because $3x \\equiv 3y$ gives $13 \\mid 3(x - y)$ and so $x \\equiv y$. So the arrows form closed loops and nothing else.' },
      { say: 'Start at any $x$: we get $x, 3x, 9x, 27x \\equiv x$. Every loop is the first one multiplied by $x$. So all loops have the same length.' },
      { say: 'This length is the order of $3$ mod $13$: the smallest $k \\ge 1$ with $3^k \\equiv 1$. The loops fill $12$ places, so the order divides $12$.' },
      { say: 'So for each prime $p$ and each $a$ with $p \\nmid a$ the order divides $p - 1$. Going round once or often, $a^{p-1} \\equiv 1 \\pmod p$. That is Fermat\'s little theorem.' },
      { say: 'And $a^n \\equiv 1$ happens exactly when $n$ is a multiple of the order. You are back at $1$ only after whole loops.' },
      { say: 'Change $a$ and $p$. The number of loops times their length is always $p - 1$.' },
    ],
    controls: [slider('a', '$a$', 2, 22, 1, 5), chooser('p', '$p$', [7, 11, 13, 17, 19, 23], 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [7, 11, 13, 17, 19, 23][Math.round(v.p)] : 13, a = end ? mod(v.a, p) || 1 : 3; const go = end ? 1 : at(0) * 0.2 + at(2) * 0.8, L = wheel(g, a, p, [118, 116], 96, end ? 1 : at(0), go);
      math(g, `x \\to ${a}x`, 306, 36, { size: 20, o: end ? 1 : at(0) }); math(g, `\\text{mod } ${p}`, 306, 62, { size: 16, c: 'soft' }); if (!end) { math(g, '3x \\equiv 3y \\Rightarrow x \\equiv y', 306, 104, { size: 17, c: 'blue', o: vis(at, 1, 3) }); math(g, 'x \\cdot (1, 3, 9)', 306, 140, { size: 18, c: 'yellow', o: vis(at, 2, 3) }); }
      math(g, `${L.length} \\cdot ${L[0].length} = ${p - 1}`, 306, 112, { size: 23, c: 'yellow', o: end ? 1 : at(3) }); word(g, 'loops × length', 306, 140, { c: 'soft', o: end ? 1 : at(3) }); if (end) math(g, `\\text{order of } ${a}: ${L[0].length}`, 306, 180, { size: 17 });
      notes(g, at, [[4, 'a^{p-1} \\equiv 1 \\pmod p', 'yellow'], [5, 'a^n \\equiv 1 \\iff \\text{order} \\mid n', 'green']], { y: 240, dy: 30, size: 19 });
    },
  },
  1.9: {
    title: 'Primes that are 1 mod n',
    beats: [
      { say: 'Split $x^n - 1$ as far as it goes. $x^6 - 1$ has the factors that already divide $x^1 - 1$, $x^2 - 1$ and $x^3 - 1$, and one new factor.' },
      { say: 'Call the new factor $\\Phi_n(x)$. So $x^n - 1$ is the product of all $\\Phi_d(x)$ with $d \\mid n$. Dividing by leading coefficient $1$ stays whole. The constant terms multiply to $-1$, so each is $\\pm 1$.' },
      { say: 'Put in a number $a$, and let the prime $p$ divide $\\Phi_n(a)$, with $p \\nmid n$. Then $a^n \\equiv 1$. We claim that the order of $a$ mod $p$ is exactly $n$.' },
      { say: 'Suppose the order is $k < n$. $\\Phi_n(a)$ divides $\\frac{a^n - 1}{a^k - 1} = 1 + a^k + a^{2k} + \\cdots$, a sum of $\\frac nk$ terms, all $\\equiv 1$. So $p \\mid \\frac nk$, against $p \\nmid n$.' },
      { say: 'So the order is $n$. It divides $p - 1$, which means $p \\equiv 1 \\pmod n$.' },
      { say: 'Given such primes $p_1, \\dots, p_k$, let $a$ be a large multiple of $n p_1 \\cdots p_k$. Then $\\Phi_n(a) \\equiv \\pm 1$ mod $n$ and mod each $p_i$. Its prime factors are new, and $\\equiv 1 \\pmod n$.' },
      { say: 'So for every $n$ there are infinitely many primes $\\equiv 1 \\pmod n$. Try values: a prime factor of $\\Phi_n(a)$ is $\\equiv 1$ or divides $n$.' },
    ],
    controls: [slider('n', '$n$', 3, 12, 1, 5), slider('a', '$a$', 2, 12, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, T = [[1, 'x - 1'], [2, '(x - 1)(x + 1)'], [3, '(x - 1)(x^2 + x + 1)'], [6, '(x - 1)(x + 1)(x^2 + x + 1)(x^2 - x + 1)']];
      if (!end) { const o = vis(at, 0, 2); T.forEach(([n, s], i) => math(g, `x^${n} - 1 = ${s}`, 20, 34 + 38 * i, { align: 'left', size: 16, o: o * clamp(at(0) * 5 - i) })); math(g, 'x^n - 1 = \\prod_{d \\mid n} \\Phi_d(x),\\quad \\Phi_6 = x^2 - x + 1', 200, 214, { size: 18, c: 'yellow', o: vis(at, 1, 2) }); const o2 = vis(at, 2, 5); math(g, 'p \\mid \\Phi_n(a)', 200, 34, { size: 21, c: 'yellow', o: o2 }); link(g, [180, 50], [120, 84], { gap: 4, c: 'soft', o: o2 }); link(g, [220, 50], [280, 84], { gap: 4, c: 'soft', o: o2 * at(3) }); math(g, 'a^n \\equiv 1', 110, 102, { size: 19, o: o2 }); math(g, '\\frac{a^n - 1}{a^k - 1} \\equiv 0', 290, 108, { size: 19, o: o2 * at(3) }); math(g, '1 + a^k + a^{2k} + \\cdots \\equiv \\tfrac nk', 270, 156, { size: 17, c: 'pink', o: o2 * at(3) }); math(g, '\\text{order } k \\mid n', 110, 146, { size: 18, c: 'blue', o: o2 }); math(g, 'k < n \\ \\Rightarrow\\ p \\mid \\tfrac nk', 200, 204, { size: 19, c: 'red', o: o2 * at(3) }); math(g, 'n \\mid p - 1', 200, 252, { size: 22, c: 'yellow', o: vis(at, 4, 5) }); const o5 = at(5); math(g, 'a = n p_1 \\cdots p_k \\cdot m', 200, 50, { size: 21, o: o5 }); math(g, '\\Phi_n(a) \\equiv \\Phi_n(0) = \\pm 1 \\pmod a', 200, 104, { size: 20, o: o5 * clamp(o5 * 3 - 1) }); math(g, 'q \\mid \\Phi_n(a)\\ \\Rightarrow\\ q \\nmid n,\\ q \\ne p_i', 200, 158, { size: 19, c: 'blue', o: o5 * clamp(o5 * 3 - 1.5) }); math(g, 'q \\equiv 1 \\pmod n', 200, 212, { size: 22, c: 'yellow', o: o5 * clamp(o5 * 3 - 2) }); }
      else { const f = cyc(v.n), N = f.reduceRight((s, c) => s * v.a + c, 0), q = N < 1e13 ? factor(N) : []; math(g, `\\Phi_{${v.n}} = ${polT(f)}`, 200, 40, { size: f.length > 8 ? 13 : 16 }); math(g, `\\Phi_{${v.n}}(${v.a}) = ${N}`, 200, 90, { size: 20, c: 'yellow' }); q.slice(0, 4).forEach(([p, e], i) => { const x = 200 + 96 * (i - (Math.min(4, q.length) - 1) / 2), one = p % v.n === 1; math(g, e > 1 ? `${p}^{${e}}` : String(p), x, 150, { size: p > 1e6 ? 14 : 19, c: one ? 'green' : 'red' }); word(g, one ? `1 mod ${v.n}` : `divides ${v.n}`, x, 180, { size: 12, c: one ? 'green' : 'red' }); }); }
    }, fade: [2, 5],
  },
  '1.10': {
    title: 'Long gaps, and two famous families',
    beats: [
      { say: 'Between $24$ and $28$ there is no prime. How long can such a gap be?' },
      { say: 'Look at $m! + 2, m! + 3, \\dots, m! + m$. The first is divisible by $2$, the second by $3$, the last by $m$. So $m - 1$ numbers in a row are not prime.' },
      { say: 'So gaps are as long as you like. The factorial is wasteful: the lcm of $2, \\dots, m$ does the same job with a smaller number.' },
      { say: 'Can $2^n - 1$ be prime? If $n = ab$, then $2^a - 1$ divides $2^{ab} - 1$. So $n$ must be prime. These are the Mersenne numbers. $2^{11} - 1 = 23 \\cdot 89$ shows that it is not enough.' },
      { say: 'A prime $q$ dividing $2^p - 1$: the order of $2$ mod $q$ divides the prime $p$, so it is $p$. Hence $q \\equiv 1 \\pmod p$. Only few candidates to test.' },
      { say: 'Can $2^n + 1$ be prime? An odd factor $b$ of $n$ gives the divisor $2^{n/b} + 1$. So $n$ is a power of $2$. Fermat numbers: $F_m = 2^{2^m} + 1$.' },
      { say: 'A prime $q \\mid F_m$ has $2^{2^m} \\equiv -1$, so the order of $2$ is $2^{m+1}$ and $q \\equiv 1 \\pmod{2^{m+1}}$. For $F_5$ try $64k + 1$: $641$ divides it.' },
      { say: 'Choose $m$: the run after the lcm of $2, \\dots, m$, with a divisor under each number.' },
    ],
    controls: [slider('m', '$m$', 3, 10, 1, 7)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, m = end ? v.m : 6, l = end || at(2) > 0.5 ? range(m - 1, (i) => i + 2).reduce((a, b) => (a * b) / gcd(a, b), 1) : 720, o = end ? 1 : at(1) * (1 - during3(at(3))), o0 = vis(at, 0, 1);
      if (o0 > 0) { const X = nline(g, 18, 34, { y: 110, step: 1, o: o0 }); range(17, (i) => i + 18).forEach((n) => { if (isPrime(n)) g.dot([X(n), 110], { c: 'yellow', r: 7, o: o0 }); }); link(g, [X(23), 98], [X(29), 98], { gap: 2, bend: 24, c: 'blue', o: o0, upto: at(0), head: false }); math(g, '6', X(26), 60, { size: 20, c: 'blue', o: o0 }); }
      if (o > 0) { const w = Math.min(62, 370 / (m - 1)); boxes(g, [range(m - 1, (i) => String(l + i + 2)), range(m - 1, (i) => `÷ ${i + 2}`)], { x: 200 - (w * (m - 1)) / 2, y: 70, w, h: 40, size: w < 44 ? 12 : 15, o, look: (i, j) => ({ c: i ? 'yellow' : 'blue', o: clamp((end ? 1 : at(1)) * 12 - j) }) }); math(g, end || at(2) > 0.5 ? `\\operatorname{lcm}(2, \\dots, ${m}) = ${l}` : '6! = 720', 200, 40, { size: 19, o }); math(g, `d \\mid ${l},\\ d \\mid d \\ \\Rightarrow\\ d \\mid ${l} + d`, 200, 190, { size: 18, o }); if (!end) math(g, '6! = 720 \\ \\to\\ \\operatorname{lcm} = 60', 200, 232, { size: 18, c: 'yellow', o: o * at(2) }); }
      const o3 = vis(at, 3, 5), o5 = vis(at, 5, 7); if (o3 > 0) { math(g, '2^{ab} - 1 = (2^a - 1)(2^{a(b-1)} + \\cdots + 2^a + 1)', 200, 34, { size: 16, o: o3 }); [2, 3, 5, 7, 11, 13].forEach((p, i) => math(g, `2^{${p}} - 1 = ${p === 11 ? '23 \\cdot 89' : 2 ** p - 1}`, 40 + 180 * (i > 2), 80 + 34 * (i % 3), { align: 'left', size: 16, c: p === 11 ? 'red' : 'ink', o: o3 * clamp(at(3) * 7 - i) })); math(g, 'q \\mid 2^p - 1 \\ \\Rightarrow\\ q \\equiv 1 \\pmod p', 200, 206, { size: 19, c: 'yellow', o: o3 * at(4) }); math(g, '23 = 2 \\cdot 11 + 1,\\quad 89 = 8 \\cdot 11 + 1', 200, 244, { size: 17, o: o3 * at(4) }); }
      if (!end && o5 > 0) { math(g, '2^{ab} + 1 = (2^a + 1)(\\cdots)\\quad b\\text{ odd}', 200, 34, { size: 17, o: o5 }); [3, 5, 17, 257, 65537].forEach((f, i) => math(g, `F_${i} = ${f}`, 40 + 180 * (i > 2), 80 + 34 * (i % 3), { align: 'left', size: 17, o: o5 * clamp(at(5) * 7 - i) })); math(g, 'F_5 = 641 \\cdot 6700417', 220, 148, { align: 'left', size: 15, c: 'red', o: o5 * at(6) }); math(g, 'q \\mid F_m \\ \\Rightarrow\\ q \\equiv 1 \\pmod{2^{m+1}}', 200, 206, { size: 19, c: 'yellow', o: o5 * at(6) }); math(g, '641 = 10 \\cdot 64 + 1', 200, 244, { size: 17, o: o5 * at(6) }); }
    }, fade: [3, 5],
  },
  1.11: {
    title: 'Lifting the exponent',
    beats: [
      { say: '$4 - 1 = 3$ has one factor $3$. How many has $4^n - 1$? The column shows $v_3(4^n - 1)$ for $n = 1$ to $18$.' },
      { say: 'It looks like $1 + v_3(n)$. To prove it, split $n$ into prime steps, and use $a^n - b^n = (a - b)(a^{n-1} + a^{n-2}b + \\cdots + b^{n-1})$ with $p \\mid a - b$, $p \\nmid ab$.' },
      { say: 'Mod $p$ the long bracket has $n$ equal terms, because $a \\equiv b$. It is $\\equiv n a^{n-1}$. If $p \\nmid n$, it is not divisible by $p$: nothing is gained.' },
      { say: 'If $n = p$ is odd, write $a = b + pc$. Mod $p^2$ the bracket is $p b^{p-1} + pc \\cdot b^{p-2}(1 + 2 + \\cdots + (p - 1))$. The last sum is divisible by $p$. So exactly one factor $p$ is gained.' },
      { say: 'So for odd $p$ with $p \\mid a - b$ and $p \\nmid ab$: $v_p(a^n - b^n) = v_p(a - b) + v_p(n)$.' },
      { say: 'Now $p = 2$, $a, b$ odd, $n = 2^jm$ with $m$ odd: $m$ gains nothing. $a^{2^j} - b^{2^j} = (a - b)(a + b)(a^2 + b^2) \\cdots$, and from $a^2 + b^2$ on each of the $j - 1$ factors is $\\equiv 2 \\pmod 4$: one factor $2$ each.' },
      { say: 'Change $a$ and the prime. The first $n$ that counts is the order of $a$. From there on the pattern is the same.' },
    ],
    controls: [slider('a', '$a$', 2, 12, 1, 2), chooser('p', '$p$', [3, 5, 7], 0)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 4, p = end ? [3, 5, 7][Math.round(v.p)] : 3, big = (n) => { let x = BigInt(a) ** BigInt(n) - 1n, k = 0; while (x && x % BigInt(p) === 0n) { x /= BigInt(p); k++; } return k; }, o = end ? 1 : at(0);
      range(18, (i) => i + 1).forEach((n) => { const x = 28 + 20.5 * (n - 1), k = big(n); range(k, (j) => g.rect(x - 9, 124 - 20 * (j + 1), 18, 18, { c: ['blue', 'yellow', 'green', 'pink'][j % 4], w: 0, fill: 0.8, o: o * clamp(at(0) * 20 - n) })); word(g, String(n), x, 140, { size: 12, c: k > 1 ? 'yellow' : 'ink', o }); }); math(g, end ? `v_{${p}}(${a}^n - 1)` : 'v_3(4^n - 1)', 64, 16, { size: 16, c: 'soft', o }); if (end) { math(g, a % p ? `\\text{order of } ${a} \\text{ mod } ${p}: ${ordMod(a, p)}` : `${p} \\mid ${a}: \\text{ no power gives } 1`, 200, 196, { size: 19, c: 'yellow' }); return; }
      notes(g, at, [[1, 'a^n - b^n = (a - b)(a^{n-1} + a^{n-2}b + \\cdots + b^{n-1})', 'ink', 4, 0], [2, 'p \\nmid n:\\ \\text{bracket} \\equiv n a^{n-1} \\not\\equiv 0 \\pmod p', 'blue', 4, 1], [3, 'n = p:\\ \\text{bracket} \\equiv p\\,b^{p-1} \\pmod{p^2}', 'green', 4, 2], [4, 'v_p(a^n - b^n) = v_p(a - b) + v_p(n)', 'yellow', undefined, 0.3], [5, 'p = 2,\\ n\\text{ even:}\\quad v_2(a - b) + v_2(a + b) + v_2(n) - 1', 'red', undefined, 1.7]], { y: 180, dy: 36, size: 16 });
    },
  },
  1.12: {
    title: 'Ask the smallest prime factor',
    beats: [
      { say: 'For which $n$ does $n$ divide $2^n - 1$? For $n = 1$ it does. The table shows $2^n - 1$ mod $n$ for the odd numbers up to $45$. It is never $0$ again.' },
      { say: 'Suppose $n > 1$ works. Let $p$ be the smallest prime factor of $n$. It is odd, because $2^n - 1$ is.' },
      { say: 'Let $k$ be the order of $2$ mod $p$. From $2^n \\equiv 1$ we get $k \\mid n$. From the loops we get $k \\mid p - 1$.' },
      { say: 'But $n$ has no prime factor below $p$. So $n$ and $p - 1$ have no common factor, and $k = 1$.' },
      { say: 'Then $2^1 \\equiv 1 \\pmod p$, so $p$ divides $1$. Impossible. Only $n = 1$ works.' },
      { say: 'With $3^n - 1$ the same argument ends in $p \\mid 2$. So a solution $n > 1$ must be even, for example $n = 2$, $4$, $8$.' },
      { say: 'Change the base $a$. The least prime factor of a solution must divide $a - 1$.' },
    ],
    controls: [slider('a', '$a$', 2, 12, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : at(5) > 0.5 ? 3 : 2, o = end ? 1 : at(5) > 0 ? at(5) : 1 - at(1), pwm = (n) => { let x = 1 % n; for (let i = 0; i < n; i++) x = (x * a) % n; return mod(x - 1, n); }, all = end || at(5) > 0.5;
      if (o > 0) boxes(g, range(4, (i) => range(6, (j) => { const k = 6 * i + j, n = all ? k + 1 : 2 * k + 1; return n > 45 ? null : `${n} : ${pwm(n)}`; })), { x: 20, y: 24, w: 60, h: 36, size: 14, o: o * (end ? 1 : Math.max(at(0), at(5))), look: (i, j) => { const k = 6 * i + j, n = all ? k + 1 : 2 * k + 1; return pwm(n) === 0 ? { c: 'yellow', fill: 0.5 } : { c: 'blue', fill: 0.12 }; } });
      math(g, `n : ${a}^n - 1 \\bmod n`, 200, 188, { size: 17, c: 'soft', o }); if (end) { const L = range(299, (i) => i + 2).filter((n) => pwm(n) === 0).slice(0, 7); math(g, L.length ? `n = ${L.join(', ')}, \\dots` : '\\text{only } n = 1', 200, 226, { size: 18, c: 'yellow' }); math(g, a > 2 ? `${a} - 1 = ${facT(a - 1)}` : '2 - 1 = 1', 200, 260, { size: 17 }); return; }
      const O = vis(at, 1, 5); if (O > 0) { const L = [['n', 80, 60, 'ink', 1], ['p\\text{ smallest}', 80, 130, 'yellow', 1], ['k', 220, 95, 'blue', 2], ['p - 1', 330, 130, 'yellow', 2]]; L.forEach(([s, x, y, c, b]) => math(g, s, x, y, { size: 21, c, o: O * at(b) })); link(g, [80, 118], [80, 74], { gap: 2, o: O, c: 'soft' }); link(g, [208, 92], [94, 62], { gap: 4, c: 'blue', o: O * at(2) }); link(g, [232, 98], [302, 126], { gap: 4, c: 'blue', o: O * at(2) }); word(g, 'divides', 160, 62, { size: 12, c: 'soft', o: O * at(2) }); notes(g, at, [[3, '\\gcd(n, p - 1) = 1 \\ \\Rightarrow\\ k = 1', 'green', 5, 0], [4, '2^1 \\equiv 1 \\ \\Rightarrow\\ p \\mid 1', 'red', 5, 1]], { y: 200, dy: 40, size: 20 }); }
      math(g, '\\text{least prime factor of } n:\\ p \\mid 3 - 1', 200, 236, { size: 18, c: 'yellow', o: at(5) });
    }, fade: [5],
  },
  1.13: {
    title: 'What divides every value',
    beats: [
      { say: 'The values of $f(n) = n^3 - n$ for $n = 0, 1, 2, \\dots$. All of them are multiples of $6$. How can one be sure for all $n$?' },
      { say: 'Write the differences of neighbours below, then the differences of the differences, until a row is constant.' },
      { say: 'The first entries of the rows, $0, 0, 6, 6$, rebuild everything by adding. If $6$ divides them, it divides the whole table.' },
      { say: 'And conversely a number that divides all values divides all differences. So the largest number dividing every value is the gcd of the first entries.' },
      { say: 'In formulas: $f(n) = c_0 + c_1\\binom n1 + c_2\\binom n2 + c_3\\binom n3$ with the first entries $c_k$. Here $n^3 - n = 6\\binom n2 + 6\\binom n3$.' },
      { say: 'It is enough to test degree $+\\,1$ values in a row. For $n^5 - n$ the answer is $30$, though the coefficients are $\\pm 1$.' },
      { say: 'Change $f(n) = n^3 + bn^2 + cn$.' },
    ],
    controls: [slider('b', '$b$', -6, 6, 1, 3), slider('c', '$c$', -8, 8, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [b, c] = end ? [v.b, v.c] : [0, -1], rows = [range(7, (n) => n ** 3 + b * n * n + c * n)]; while (rows.length < 4) rows.push(rows.at(-1).slice(1).map((x, i) => x - rows.at(-1)[i])); const w = 50, d = rows.reduce((s, r) => gcd(s, r[0]), 0), o = end ? 1 : at(0);
      rows.forEach((r, i) => r.forEach((x, j) => { const oo = i ? (end ? 1 : clamp(at(1) * 4 - i)) : o, first = j === 0 && (end || at(2) > 0); if (first) g.dot([48 + w * j + 25 * i, 44 + 40 * i], { c: 'yellow', r: 16, o: 0.25 * (end ? 1 : at(2)) }); word(g, String(x).replace('-', '−'), 48 + w * j + 25 * i, 44 + 40 * i, { size: 17, c: first ? 'yellow' : i ? 'blue' : 'ink', o: oo }); })); if (!end) range(7, (n) => word(g, String(n), 48 + w * n, 18, { size: 12, c: 'soft', o }));
      if (end) { const pm = (x, s) => (x ? ` ${x < 0 ? '-' : '+'} ${Math.abs(x) === 1 ? '' : Math.abs(x)}${s}` : ''); math(g, `f(n) = n^3${pm(b, 'n^2')}${pm(c, 'n')}`, 200, 218, { size: 19 }); math(g, `\\gcd(${rows.map((r) => r[0]).join(', ')}) = ${d}`, 200, 252, { size: 19, c: 'yellow' }); } else notes(g, at, [[3, '\\gcd(0, 0, 6, 6) = 6', 'yellow', undefined, 0], [4, 'n^3 - n = 6\\tbinom n2 + 6\\tbinom n3', 'ink', undefined, 1], [5, 'n^5 - n:\\quad \\gcd(0, 30, 150, 240, 120) = 30', 'green', undefined, 2]], { y: 214, dy: 32, size: 18 });
    },
  },
};
function during3(t) { return clamp(t * 2.5); }
void bell; void mix; void vp;
