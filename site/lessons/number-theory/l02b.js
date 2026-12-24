// Chapter 2, second part: primitive roots, their lifts, powers of two, indices, decimal periods, Artin's question.
import { boxes, chooser, clamp, clock, divisors, facT, factor, gcd, hud, isPrime, link, math, mod, notes, ordMod, pw, range, slider, vis, vp, word } from './lib.js';
const phi = (n) => range(n, (i) => i + 1).filter((k) => gcd(k, n) === 1).length, PS = [5, 7, 11, 13, 17, 19, 23], walk = (g, a, p, c, R, o, go, { r = 12, col = 'yellow', off = 0 } = {}) => { const k = ordMod(a, p), P = clock(g, p - 1, c, R, { r, size: r < 11 ? 11 : 13, o, look: (i) => { const on = range(k).some((j) => (off || 1) * pw(a, j, p) % p === i + 1 && go * (k + 0.5) >= j); return { name: i + 1, c: on ? col : 'soft', fill: on ? 0.45 : 0.1 }; } }); range(k).forEach((j) => link(g, P[pw(a, j, p) - 1], P[pw(a, j + 1, p) - 1], { gap: r + 1, bend: 5, c: col, w: 2, o, upto: clamp(go * k - j) })); return k; };
const G59 = [[6, '5', '5'], [18, '7', '7'], [21, '56 \\equiv -3', '-3'], [29, '-1', '-1']];

export default {
  2.7: {
    title: 'One number that reaches them all',
    beats: [
      { say: 'The powers of $2$ mod $13$ visit all twelve units before they return to $1$. The powers of $3$ visit only three. A number like $2$, of order $p - 1$, is a primitive root.' },
      { say: 'Is there one for every prime? Count by orders. Let $a$ have order $d$. Then $1, a, \\dots, a^{d-1}$ are $d$ different roots of $x^d - 1$. There are no more than $d$ roots, so these are all.' },
      { say: 'So every element of order $d$ is a power $a^k$. Its order is $\\frac d{\\gcd(k, d)}$, so we need $\\gcd(k, d) = 1$. If there is one element of order $d$, there are exactly $\\varphi(d)$.' },
      { say: 'Reduce the twelve fractions $\\frac1{12}, \\dots, \\frac{12}{12}$. The denominator $d$ appears $\\varphi(d)$ times, for each $d \\mid 12$. So $\\sum_{d \\mid 12} \\varphi(d) = 12$.' },
      { say: 'The twelve units also have orders dividing $12$. If even one order were missing, we would count fewer than $12$. So none is missing.' },
      { say: 'In particular there are $\\varphi(p - 1)$ primitive roots mod every prime $p$. No single number serves all primes: $2$ fails for $7$, since $2^3 \\equiv 1$.' },
      { say: 'Choose $p$ and $g$. One full round, or a short one?' },
    ],
    controls: [chooser('p', '$p$', PS, 4), slider('g', '$g$', 2, 22, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = PS[Math.round(v.p)], a = mod(v.g, p) || 1, k = walk(g, a, p, [124, 120], 98, 1, 1, { r: p > 17 ? 10 : 12 }); math(g, `${v.g}\\text{ mod }${p}`, 310, 50, { size: 19 }); math(g, `\\text{order } ${k}`, 310, 90, { size: 20, c: k === p - 1 ? 'yellow' : 'red' }); word(g, k === p - 1 ? 'primitive root' : 'not a primitive root', 310, 124); math(g, `\\varphi(${p - 1}) = ${phi(p - 1)}`, 310, 166, { size: 17, c: 'green' }); return; }
      const o = vis(at, 0, 1); if (o > 0) { walk(g, 2, 13, [104, 116], 80, o, at(0)); walk(g, 3, 13, [296, 116], 80, o, at(0), { col: 'blue' }); math(g, '\\text{powers of } 2', 104, 222, { size: 17, c: 'yellow', o }); math(g, '\\text{powers of } 3', 296, 222, { size: 17, c: 'blue', o }); }
      const o1 = vis(at, 1, 3); if (o1 > 0) { ['1', 'a', 'a^2', 'a^3', '\\cdots', 'a^{d-1}'].forEach((s, i) => { g.dot([50 + 60 * i, 60], { c: 'yellow', r: 20, o: o1 * 0.25 * clamp(at(1) * 7 - i) }); math(g, s, 50 + 60 * i, 60, { size: 17, o: o1 * clamp(at(1) * 7 - i) }); }); math(g, 'x^d \\equiv 1:\\ \\text{at most } d \\text{ roots}', 200, 120, { size: 19, c: 'blue', o: o1 }); math(g, '\\text{order of } a^k = \\frac d{\\gcd(k, d)}', 200, 166, { size: 19, o: o1 * at(2) }); math(g, '\\varphi(d) \\text{ of them, or none}', 200, 214, { size: 20, c: 'yellow', o: o1 * at(2) }); }
      const o3 = at(3); if (o3 > 0) { const D = [1, 2, 3, 4, 6, 12], go = at(3); range(12, (i) => i + 1).forEach((k) => { const d = 12 / gcd(k, 12), col = D.indexOf(d), mates = range(12, (i) => i + 1).filter((j) => 12 / gcd(j, 12) === d), X = [30 + 30.5 * (k - 1), 34], Y = [44 + 62 * col, 168 - 28 * mates.indexOf(k)], t = clamp(go * 2 - 0.8), q = [X[0] + (Y[0] - X[0]) * t, X[1] + (Y[1] - X[1]) * t]; math(g, `\\tfrac{${k / gcd(k, 12)}}{${d}}`, q[0], q[1], { size: 17, c: ['ink', 'blue', 'green', 'pink', 'soft', 'yellow'][col], o: o3 }); }); D.forEach((d, i) => math(g, `d = ${d}`, 44 + 62 * i, 198, { size: 13, c: 'soft', o: o3 * go })); notes(g, at, [[4, '\\textstyle\\sum_{d \\mid 12} \\varphi(d) = 12 = \\text{number of units}', 'ink', undefined, 0], [5, '\\varphi(p - 1) \\text{ primitive roots mod } p', 'yellow', undefined, 1]], { y: 230, dy: 34, size: 18 }); }
    }, fade: [],
  },
  2.8: {
    title: 'Primitive roots modulo prime powers',
    beats: [
      { say: 'Let $g$ be a primitive root mod $p$. What is its order mod $p^2$? It is a multiple of $p - 1$, and it divides $\\varphi(p^2) = p(p - 1)$. So only two values are possible.' },
      { say: 'Write $g^{p-1} = 1 + pt$. If $p \\nmid t$, the order is $p(p - 1)$, and $g$ is a primitive root mod $p^2$. If $p \\mid t$, it stays at $p - 1$.' },
      { say: 'The bad case happens: $14$ is a primitive root mod $29$, but $14^{28} \\equiv 1 \\pmod{29^2}$.' },
      { say: 'Then $g + p$ is good: $(g + p)^{p-1} \\equiv g^{p-1} - p\\,g^{p-2} \\pmod{p^2}$, because $(p - 1)p \\equiv -p$. That is $\\equiv 1 - p\\,g^{p-2} \\not\\equiv 1$.' },
      { say: 'From $p^2$ on nothing can go wrong. Lifting the exponent gives $v_p\\left((1 + pt)^{p^j} - 1\\right) = 1 + j$ for odd $p$. So the order mod $p^k$ is $p^{k-1}(p - 1)$.' },
      { say: 'Mod $2p^k$ take the odd one of $g$ and $g + p^k$. So $p^k$ and $2p^k$ have primitive roots for every odd $p$. For $n = 1, 2, 4$ it is clear.' },
      { say: 'For all other $n$ there is none. Such an $n$ is $rs$ with coprime $r, s > 2$, or a power of $2$ from $8$ on. $\\varphi(r)$ and $\\varphi(s)$ are both even, so $\\lambda(n) \\le \\operatorname{lcm}(\\varphi(r), \\varphi(s)) < \\varphi(n)$.' },
      { say: 'For each $p$ the primitive roots $g < p$. A red one loses the property mod $p^2$.' },
    ],
    controls: [chooser('p', '$p$', [5, 7, 11, 13, 17, 19, 23, 29, 31, 37], 7)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0; if (end) { const p = [5, 7, 11, 13, 17, 19, 23, 29, 31, 37][Math.round(v.p)], L = range(p - 1, (i) => i + 1).filter((a) => ordMod(a, p) === p - 1), rows = []; L.forEach((a, i) => { (rows[Math.floor(i / 6)] ??= []).push(a); }); boxes(g, rows, { x: 200 - 3 * 46, y: 50, w: 46, h: 40, size: 17, look: (i, j) => (pw(rows[i][j], p - 1, p * p) === 1 ? { c: 'red', fill: 0.5 } : { c: 'yellow', fill: 0.2 }) }); math(g, `\\varphi(${p - 1}) = ${L.length}\\text{ primitive roots mod } ${p}`, 200, 24, { size: 17 }); const b = L.filter((a) => pw(a, p - 1, p * p) === 1); math(g, b.length ? `${b.join(', ')}^{${p - 1}} \\equiv 1 \\pmod{${p * p}}` : `\\text{all stay primitive mod } ${p * p}`, 200, 230, { size: 18, c: b.length ? 'red' : 'yellow' }); return; }
      const o = 1 - at(4); math(g, 'g', 200, 24, { size: 20, o: o * at(0) }); link(g, [184, 34], [110, 70], { gap: 2, o: o * at(0), c: 'soft' }); link(g, [216, 34], [290, 70], { gap: 2, o: o * at(0), c: 'soft' }); math(g, '\\text{order } p(p - 1)', 104, 88, { size: 18, c: 'yellow', o: o * at(0) }); math(g, '\\text{order } p - 1', 296, 88, { size: 18, c: 'red', o: o * at(0) }); math(g, 'g^{p-1} = 1 + pt', 200, 130, { size: 19, o: o * at(1) }); math(g, 'p \\nmid t', 104, 120, { size: 18, c: 'yellow', o: o * at(1) }); math(g, 'p \\mid t', 296, 120, { size: 18, c: 'red', o: o * at(1) }); math(g, '14^{28} = 1 + 29 t,\\quad 29 \\mid t', 200, 176, { size: 18, c: 'red', o: o * at(2) }); math(g, '(g + p)^{p-1} \\equiv 1 - p\\,g^{p-2} \\pmod{p^2}', 200, 226, { size: 19, c: 'green', o: o * at(3) });
      notes(g, at, [[4, 'v_p\\left((1 + pt)^{p^j} - 1\\right) = 1 + j', 'yellow'], [4, '\\text{order mod } p^k:\\ p^{k-1}(p - 1)', 'yellow'], [5, 'n = 1,\\ 2,\\ 4,\\ p^k,\\ 2p^k \\quad (p \\text{ odd})', 'green'], [6, '\\varphi(r), \\varphi(s)\\text{ even} \\ \\Rightarrow\\ \\operatorname{lcm} \\le \\tfrac12 \\varphi(r)\\varphi(s)', 'red']], { y: 50, dy: 52, size: 19 });
    },
  },
  2.9: {
    title: 'Powers of two need two generators',
    beats: [
      { say: 'The units mod $32$ are the $16$ odd numbers. Every odd number has a square $\\equiv 1 \\pmod 8$: $(2k + 1)^2 = 4k(k + 1) + 1$.' },
      { say: 'If $a^{2^j} = 1 + 2^{j+2}s$, squaring gives $1 + 2^{j+3}(\\dots)$. So $a^{2^{k-2}} \\equiv 1 \\pmod{2^k}$ for $k \\ge 3$. No order reaches $\\varphi(2^k) = 2^{k-1}$.' },
      { say: 'Take $a = 5$. Here $5 = 1 + 2^2$, and each squaring gains exactly one factor $2$: $v_2(5^{2^j} - 1) = j + 2$. So the order of $5$ is exactly $2^{k-2}$: here $8$.' },
      { say: 'The powers of $5$ are all $\\equiv 1 \\pmod 4$. They are exactly half of the units: the inner ring.' },
      { say: 'The other half is $-1$ times them, the outer ring. So every odd number is $\\pm 5^j$ mod $2^k$, in one way.' },
      { say: 'Multiplying adds the $j$ and multiplies the signs. We write $(\\mathbb Z/2^k)^\\times \\cong C_2 \\times C_{2^{k-2}}$: one sign and one clock with $2^{k-2}$ hours.' },
      { say: 'Choose $k$ and a unit, and read off its sign and its $j$.' },
    ],
    controls: [slider('k', '$k$', 3, 6, 1, 5), slider('i', 'unit', 0, 31, 1, 5, (i) => String(2 * i + 1))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, k = end ? v.k : 5, n = 2 ** k, N = n / 4, c = [130, 116], o = end ? 1 : at(0), a = end ? (2 * v.i + 1) % n : null, r = N > 8 ? 10 : 12, inR = N > 8 ? 70 : 56, sz = N > 8 ? 11 : 13;
      const show5 = end ? 1 : at(2), show1 = end ? 1 : at(4); if (o > 0 && !end && at(2) === 0) boxes(g, range(2, (i) => range(8, (j) => 2 * (8 * i + j) + 1)), { x: 40, y: 40, w: 40, h: 36, size: 15, o });
      if (show5 > 0) { const P = clock(g, N, c, inR, { r, size: sz, o: show5, look: (j) => { const x = pw(5, j, n); return { name: x, c: 'yellow', fill: x === a ? 0.9 : 0.25, o: clamp(show5 * (N + 1) - j) }; } }); range(N).forEach((j) => link(g, P[j], P[(j + 1) % N], { gap: r + 1, c: 'yellow', o: show5, upto: clamp(show5 * N - j) })); math(g, '\\times 5', c[0], c[1], { size: 16, c: 'soft', o: show5 }); }
      if (show1 > 0) clock(g, N, c, inR + 34, { r, size: sz, o: show1, track: false, look: (j) => { const x = mod(-pw(5, j, n), n); return { name: x, c: 'blue', fill: x === a ? 0.9 : 0.25 }; } });
      if (end) { const j = range(N).find((i) => pw(5, i, n) === a || mod(-pw(5, i, n), n) === a), s = pw(5, j, n) === a ? '' : '-'; math(g, `${a} \\equiv ${s}5^{${j}}`, 320, 80, { size: 22, c: s ? 'blue' : 'yellow' }); math(g, `\\pmod{${n}}`, 320, 112, { size: 16 }); math(g, `C_2 \\times C_{${N}}`, 320, 160, { size: 18, c: 'green' }); return; }
      notes(g, at, [[1, 'a^{2^{k-2}} \\equiv 1 \\pmod{2^k}', 'ink', 2, 0], [1, '\\text{orders} \\le 2^{k-2} < 2^{k-1}', 'red', 2, 1]], { y: 150, dy: 40, size: 20 }); notes(g, at, [[2, 'v_2(5^{2^j} - 1) = j + 2', 'yellow', undefined, 0], [3, '5^j \\equiv 1 \\pmod 4', 'yellow', undefined, 1], [4, '-5^j \\equiv 3 \\pmod 4', 'blue', undefined, 2], [5, 'C_2 \\times C_{2^{k-2}}', 'green', undefined, 3.3]], { x: 316, y: 60, dy: 36, size: 16 });
    },
  },
  '2.10': {
    title: 'Indices turn powers into multiples',
    beats: [
      { say: '$2$ is a primitive root mod $13$. So each unit is $2^i$ for exactly one $i$ mod $12$. Call $i$ its index, a logarithm for remainders.' },
      { say: 'Multiplying units adds their indices: $6 \\cdot 7 = 2^5 \\cdot 2^{11} = 2^{16} \\equiv 2^4 = 3$.' },
      { say: 'So $x^k \\equiv a \\pmod p$ becomes a linear congruence: $k \\cdot \\operatorname{ind} x \\equiv \\operatorname{ind} a \\pmod{p - 1}$.' },
      { say: 'It is solvable exactly when $d = \\gcd(k, p - 1)$ divides $\\operatorname{ind} a$, and then it has $d$ solutions. For $k = 3$: the cubes are $1, 5, 8, 12$, with index $0, 9, 3, 6$.' },
      { say: 'Without a table: $d \\mid \\operatorname{ind} a$ means $a^{(p-1)/d} \\equiv 1$. That is the test for a $k$th power.' },
      { say: 'If $\\gcd(k, p - 1) = 1$, every number is a $k$th power, once. For $p \\equiv 2 \\pmod 3$ all units are cubes. For $p \\equiv 1$ it is a third of them.' },
      { say: 'Choose $k$ and $p$. The arrows go from $x$ to $x^k$.' },
    ],
    controls: [slider('k', '$k$', 2, 9, 1, 3), chooser('p', '$p$', PS, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = PS[Math.round(v.p)], k = v.k, d = gcd(k, p - 1), w = Math.min(34, 372 / (p - 1)), X = (x) => 200 + w * (x - p / 2), hit = new Set(range(p - 1, (i) => pw(i + 1, k, p))); range(p - 1, (i) => i + 1).forEach((x) => { const y = pw(x, k, p); g.line([[X(x), 58], [X(y), 148]], { c: ['blue', 'yellow', 'green', 'pink'][y % 4], w: 1.8, o: 0.8 }); word(g, String(x), X(x), 44, { size: w < 20 ? 11 : 14 }); word(g, String(x), X(x), 162, { size: w < 20 ? 11 : 14, c: hit.has(x) ? 'yellow' : 'faint' }); }); math(g, `x \\to x^{${k}} \\pmod{${p}}`, 200, 18, { size: 16, c: 'soft' }); math(g, `d = \\gcd(${k}, ${p - 1}) = ${d}`, 200, 204, { size: 19 }); math(g, `\\tfrac{${p - 1}}{${d}} = ${(p - 1) / d}\\text{ values},\\ ${d}\\text{ each}`, 200, 244, { size: 19, c: 'yellow' }); return; }
      const I = range(12), o = at(0), c3 = at(3); boxes(g, [['i', ...I], ['2^i', ...I.map((i) => pw(2, i, 13))]], { x: 5, y: 20, w: 30, h: 36, size: 15, o, tex: true, look: (i, j) => { const e = j - 1, six = at(1) > 0 && at(2) === 0 && [5, 11, 4].includes(e); return j && c3 > 0 && e % 3 === 0 ? { c: 'yellow', fill: 0.15 + 0.4 * c3 } : six ? { c: e === 4 ? 'green' : 'blue', fill: 0.15 + 0.35 * at(1) } : { c: i ? 'soft' : 'blue', fill: j ? 0.12 : 0.3, o: clamp(o * 14 - j) }; } });
      notes(g, at, [[1, '5 + 11 = 16 \\equiv 4 \\pmod{12}', 'green', 3, 0], [2, 'x^k \\equiv a \\iff k \\operatorname{ind} x \\equiv \\operatorname{ind} a \\pmod{p - 1}', 'yellow', 4, 1], [3, 'x^3 \\equiv a:\\quad d = \\gcd(3, 12) = 3 \\mid \\operatorname{ind} a', 'ink', undefined, 2], [4, 'a^{(p-1)/d} \\equiv 1', 'yellow', undefined, 0.6], [5, 'p \\equiv 2 \\pmod 3:\\ \\text{every unit is a cube}', 'green', undefined, 3]], { y: 110, dy: 46, size: 18 });
    },
  },
  2.11: {
    title: 'Finding an index from small primes',
    beats: [
      { say: 'Mod $59$ the number $2$ is a primitive root. Which power of $2$ is $43$? Trying all $58$ exponents would be slow for a large prime. Index calculus is quicker.' },
      { say: 'First collect relations: powers of $2$ that happen to have only small prime factors. $2^6 = 64 \\equiv 5$. $2^{18} \\equiv 7$. And $2^{21} \\equiv 56 \\equiv -3$.' },
      { say: '$2^{29} \\equiv -1$, since it is not $1$ and its square is. So $3 = (-1)(-3) \\equiv 2^{29 + 21} = 2^{50}$. Now we know the indices of $2, 3, 5, 7$: $1, 50, 6, 18$.' },
      { say: 'Then multiply the target by powers of $2$, until it splits into small primes too: $43 \\cdot 2 = 86 \\equiv 27 = 3^3$.' },
      { say: 'Read off: $\\operatorname{ind} 43 + 1 \\equiv 3 \\cdot 50 = 150$. So $\\operatorname{ind} 43 = 149 \\equiv 33 \\pmod{58}$, and $2^{33} \\equiv 43$.' },
      { say: 'The small primes are a common base for all numbers. The same idea factors large numbers, as lesson 2.19 shows.' },
      { say: 'Choose a target. The first shift that splits into $2, 3, 5, 7$ gives its index.' },
    ],
    controls: [slider('a', 'target', 11, 58, 1, 31)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, ind = { 2: 1, 3: 50, 5: 6, 7: 18 }; if (end) { let s = 0; while (factor(mod(v.a * 2 ** s, 59)).some(([p]) => p > 7)) s++; const y = mod(v.a * 2 ** s, 59), f = factor(y), e = mod(f.reduce((t, [p, k]) => t + k * ind[p], 0) - s, 58); math(g, `${v.a} \\cdot 2^{${s}} \\equiv ${y}${isPrime(y) || y < 2 ? '' : ` = ${facT(y)}`}`, 200, 60, { size: 21 }); math(g, `\\operatorname{ind} = ${f.map(([p, k]) => (k > 1 ? `${k} \\cdot ${ind[p]}` : ind[p])).join(' + ') || 0}${s ? ` - ${s}` : ''}`, 200, 116, { size: 20, c: 'blue' }); math(g, `\\equiv ${e} \\pmod{58}`, 200, 160, { size: 20, c: 'blue' }); math(g, `2^{${e}} \\equiv ${pw(2, e, 59)} \\pmod{59}`, 200, 220, { size: 22, c: 'yellow' }); return; }
      math(g, '2^{?} \\equiv 43 \\pmod{59}', 200, 26, { size: 21, o: at(0), c: 'yellow' }); G59.forEach(([e, s], i) => math(g, `2^{${e}} \\equiv ${s}`, 30, 72 + 36 * i, { align: 'left', size: 18, o: i < 3 ? clamp(at(1) * 4 - i) : at(2) })); boxes(g, [['p', 2, 3, 5, 7], ['ind', 1, 50, 6, 18]], { x: 186, y: 76, w: 40, h: 34, size: 15, o: at(2), look: (i, j) => ({ c: j ? 'yellow' : 'blue', fill: 0.2 }) }); notes(g, at, [[3, '43 \\cdot 2 = 86 \\equiv 27 = 3^3', 'green', undefined, 0], [4, '\\operatorname{ind} 43 \\equiv 3 \\cdot 50 - 1 \\equiv 33 \\pmod{58}', 'yellow', undefined, 1]], { y: 222, dy: 36, size: 19 }); math(g, '\\{2, 3, 5, 7\\}\\text{: factor base}', 286, 170, { size: 16, c: 'blue', o: at(5) });
    },
  },
  2.12: {
    title: 'How long is the period of 1/n',
    beats: [
      { say: 'Divide $1$ by $7$ by hand. The remainders are $1, 3, 2, 6, 4, 5$, then $1$ again, and the digits $142857$ repeat.' },
      { say: 'Each new remainder is $10$ times the old one, mod $7$. So the period is the order of $10$ mod $7$. This holds for every $n$ with $\\gcd(n, 10) = 1$.' },
      { say: 'For a prime $p$ the period divides $p - 1$. It is the longest possible, $p - 1$, exactly when $10$ is a primitive root: $7, 17, 19, 23, 29, 47, \\dots$' },
      { say: 'Factors $2$ and $5$ only delay the start: $\\frac1{14} = 0.0\\overline{714285}$. The delay is the larger of $v_2(n)$ and $v_5(n)$.' },
      { say: 'Does $10$ stay a primitive root for infinitely many primes? Artin conjectured it for every integer except $-1$ and squares. A square $b^2$ never is one for $p > 2$: $(b^2)^{(p-1)/2} \\equiv 1$.' },
      { say: 'Hooley proved it, even with a density, on one assumption: the Riemann hypothesis for the zeta functions of certain number fields. Where the question stands now is in the dated list of the subject on the zeta function.' },
      { say: 'Change $n$: digits before the period in grey, the period in yellow.' },
    ],
    controls: [slider('n', '$n$', 3, 60, 1, 28)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : at(3) > 0.5 ? 14 : 7, d = Math.max(vp(n, 2), vp(n, 5)), core = n / 2 ** vp(n, 2) / 5 ** vp(n, 5), per = core === 1 ? 0 : ordMod(10, core), N = Math.max(d + per, 1), digs = []; let r = 1 % n; const rem = [r]; range(Math.max(N, 12)).forEach(() => { digs.push(Math.floor((10 * r) / n)); r = (10 * r) % n; rem.push(r); });
      if (end) { const s = 14; math(g, `\\tfrac1{${n}} = 0.`, 34, 40, { size: 18 }); digs.slice(0, 60).forEach((x, i) => { if (i < N || per) word(g, String(x), 76 + s * (i % 22), 40 + 30 * Math.floor(i / 22), { size: 17, c: i < d ? 'soft' : (i - d) % (2 * per) < per ? 'yellow' : 'blue' }); }); math(g, per ? `\\text{period } ${per},\\quad \\text{delay } ${d}` : `\\text{it stops after } ${d}\\text{ digits}`, 200, 180, { size: 20, c: 'yellow' }); math(g, `${n} = ${facT(n)}${core > 1 ? `,\\quad \\text{order of } 10 \\text{ mod } ${core} \\text{ is } ${per}` : ''}`, 200, 226, { size: 17 }); return; }
      const o = at(0) * (1 - at(4)); word(g, 'remainder', 44, 50, { size: 13, c: 'soft', o }); word(g, 'digit', 44, 104, { size: 13, c: 'soft', o }); range(9).forEach((i) => { const oo = o * clamp((at(3) > 0 ? 1 : at(0)) * 10 - i); word(g, String(rem[i]), 96 + 34 * i, 50, { size: 19, o: oo }); if (i < 8) link(g, [96 + 34 * i, 50], [130 + 34 * i, 50], { gap: 11, bend: 0, c: 'blue', w: 1.5, head: false, o: oo * at(1) }); word(g, String(digs[i]), 96 + 34 * i, 104, { size: 21, c: i < d ? 'soft' : i < d + per ? 'yellow' : 'blue', o: oo }); }); math(g, '\\times 10', 340, 24, { size: 15, c: 'blue', o: o * at(1) });
      notes(g, at, [[1, '\\text{period of } \\tfrac1n = \\text{order of } 10 \\text{ mod } n', 'yellow', 4, 0], [2, '\\text{period } p - 1 \\iff 10 \\text{ is a primitive root}', 'green', 4, 1], [3, '14 = 2 \\cdot 7:\\ \\text{delay } 1', 'soft', 4, 2]], { y: 164, dy: 40, size: 18 }); notes(g, at, [[4, 'a \\ne -1,\\ a \\ne b^2', 'yellow'], [4, '\\text{Artin: primitive root for infinitely many } p', 'ink'], [5, '\\text{Hooley: yes, \\textbf{if} a Riemann hypothesis holds}', 'green']], { y: 80, dy: 56, size: 18 });
    },
  },
};
void divisors;
