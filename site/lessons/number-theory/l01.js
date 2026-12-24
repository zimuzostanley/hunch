// Chapter 1: division, linear equations, coins, unique factorisation, valuations, factorials, carries.
import { boxes, chooser, clamp, facT, factor, gcd, hud, link, math, mix, mod, nline, notes, plane, range, slider, vis, vp, word } from './lib.js';
const eg = (a, b) => { let [r, s, x, y, u, v] = [a, b, 1, 0, 0, 1]; while (s) { const q = Math.floor(r / s); [r, s, x, y, u, v] = [s, r - q * s, u, v, x - q * u, y - q * v]; } return [r, x, y]; }, br = (x) => (x < 0 ? `(${x})` : `${x}`);
const H = range(200, (i) => 4 * i + 5), hp = (n) => !H.some((d) => d < n && n % d === 0 && (n / d) % 4 === 1 && n / d > 1), splitsH = (n, from = 5) => { const o = hp(n) && n >= from ? [[n]] : []; for (let d = from; d * d <= n; d += 4) if (n % d === 0 && hp(d) && (n / d) % 4 === 1) for (const t of splitsH(n / d, d)) o.push([d, ...t]); return o; };

export default {
  1: {
    title: 'The smallest thing you can make',
    beats: [
      { say: 'Divide $47$ by $15$: lay off $15$ as often as it fits. That leaves a remainder smaller than $15$. Always $a = qb + r$ with $0 \\le r < b$.' },
      { say: 'Now take $a = 12$ and $b = 18$, and mark every number of the form $12x + 18y$ with whole $x, y$, negative ones allowed.' },
      { say: 'Let $d$ be the smallest positive number marked. Here $d = 6 = 12 \\cdot (-1) + 18 \\cdot 1$.' },
      { say: 'Divide $a$ by $d$. The remainder $a - qd$ is again a combination of $a$ and $b$, and it is smaller than $d$. So it is $0$: $d$ divides $a$, and in the same way $b$.' },
      { say: 'Any common divisor of $a$ and $b$ divides every $ax + by$, so it divides $d$. So $d$ is the greatest common divisor. This is Bézout: $\\gcd(a, b) = ax + by$.' },
      { say: 'Euclid finds it fast. $a$ and $b$ have the same common divisors as $b$ and $a - qb$. So divide, and go on with the remainder.' },
      { say: 'What it gives us: if $n$ divides $ab$ and $\\gcd(n, a) = 1$, then $n$ divides $b$. Multiply $nx + ay = 1$ by $b$: both terms on the left are multiples of $n$.' },
      { say: 'Change $a$ and $b$. The marks are always the multiples of the gcd.' },
    ],
    controls: [slider('a', '$a$', 2, 30, 1, 10), slider('b', '$b$', 2, 30, 1, 14)],
    draw(g, at, v) {
      const o0 = vis(at, 0, 1); hud(g);
      if (o0 > 0) { const X = nline(g, 0, 50, { y: 120, step: 5, label: 10, o: o0 }); range(3, (i) => link(g, [X(15 * i), 100], [X(15 * i + 15), 100], { gap: 1, bend: 22, c: 'blue', w: 3, o: o0, upto: clamp(at(0) * 4 - i) })); link(g, [X(45), 100], [X(47), 100], { gap: 0, c: 'yellow', w: 4, o: o0 * clamp(at(0) * 4 - 3), head: false }); word(g, '15', X(7.5), 70, { c: 'blue', o: o0, size: 15 }); word(g, '2', X(46), 84, { c: 'yellow', o: o0, size: 15 }); math(g, '47 = 3 \\cdot 15 + 2', 200, 180, { size: 20, o: o0 }); }
      const end = at(7) > 0, [a, b] = end ? [v.a, v.b] : [12, 18], [d, x, y] = eg(a, b), o5 = vis(at, 5, 6), o6 = vis(at, 6, 7), o = end ? 1 : at(1) * (1 - at(5));
      if (o > 0) { const X = nline(g, -40, 40, { y: 90, step: 10, o }); range(81, (i) => i - 40).forEach((n) => { if (n % d === 0) g.dot([X(n), 90], { c: 'yellow', r: d < 2 ? 2.5 : 5, o: o * clamp((end ? 1 : at(1)) * 50 - Math.abs(n)) }); }); const o2 = end ? 1 : at(2); link(g, [X(0), 82], [X(d), 82], { gap: 0, bend: 18, c: 'green', w: 3, o: o * o2 }); math(g, `d = ${d}`, X(d) + (end ? 12 : 4), 46, { c: 'green', o: o * o2 }); math(g, `${d} = ${a} \\cdot ${br(x)} + ${b} \\cdot ${br(y)}`, 200, 150, { o: o * o2, size: 18, c: 'green' }); if (end) math(g, `\\gcd(${a}, ${b}) = ${d}`, 200, 190, { size: 20, c: 'yellow' }); }
      notes(g, at, [[3, 'a - qd = a - q(ax + by) = a(1 - qx) + b(-qy)', 'blue', 5, 0], [3, '0 \\le a - qd < d \\ \\Rightarrow\\ a - qd = 0', 'blue', 5, 1], [4, 'c \\mid a,\\ c \\mid b \\ \\Rightarrow\\ c \\mid ax + by = d', 'yellow', 5, 2]], { y: 196, dy: 30 });
      if (o5 > 0) ['1071 = 2 \\cdot 462 + 147', '462 = 3 \\cdot 147 + 21', '147 = 7 \\cdot 21 + 0'].forEach((s, i) => math(g, s, 200, 50 + 40 * i, { size: 20, o: o5 * clamp(at(5) * 4 - i), c: i === 1 ? 'yellow' : 'ink' })); math(g, '\\gcd(1071, 462) = 21', 200, 190, { size: 20, c: 'yellow', o: o5 * clamp(at(5) * 4 - 3) });
      if (o6 > 0) ['nx + ay = 1', 'n(xb) + (ab)y = b', 'n \\mid ab \\ \\Rightarrow\\ n \\mid b'].forEach((s, i) => math(g, s, 200, 70 + 46 * i, { size: 21, o: o6 * clamp(at(6) * 3 - i), c: i === 2 ? 'yellow' : 'ink' }));
    },
  },
  1.1: {
    title: 'Stepping along a line of solutions',
    beats: [
      { say: 'Which whole numbers $x, y$ satisfy $3x + 5y = 7$? The equation is a line, and we want the lattice points on it.' },
      { say: 'Bézout gives $3 \\cdot 2 + 5 \\cdot (-1) = 1$. Multiply by $7$: $(14, -7)$ is a solution. A smaller one is $(-1, 2)$.' },
      { say: 'Step $5$ to the right and $3$ down. $3x$ grows by $15$ and $5y$ falls by $15$, so we are on the line again.' },
      { say: 'Nothing is missed. The difference $(u, v)$ of two solutions has $3u = -5v$. So $5$ divides $3u$, hence $5 \\mid u$: every solution is a whole number of steps away.' },
      { say: 'Now $6x + 9y = 7$. The left side is always a multiple of $3$. The line passes between all lattice points.' },
      { say: 'In general $ax + by = c$ has a solution exactly when $d = \\gcd(a, b)$ divides $c$. The step is then $\\left(\\frac bd, -\\frac ad\\right)$.' },
      { say: 'Infinitely many solutions, and still perhaps none with $x, y \\ge 0$. The shaded corner holds only a short piece of the line.' },
      { say: 'Change $c$ and the coefficients. Find a $c$ with solutions, but none in the corner.' },
    ],
    controls: [slider('a', '$a$', 1, 9, 1, 3), slider('b', '$b$', 1, 9, 1, 5), slider('c', '$c$', 0, 45, 1, 7)],
    draw(g, at, v) {
      const end = at(7) > 0, bad = !end && at(4) > 0 && at(6) === 0, [a, b, c] = end ? [v.a, v.b, v.c] : bad ? [6, 9, 7] : [3, 5, 7], d = gcd(a, b), P = plane(g, { x0: 150, y0: 122, s: 17, nx: 12, ny: 6, mx: 7, my: 4, o: end ? 1 : at(0) }), Y = (x) => (c - a * x) / b, o = end ? 1 : at(0); const pts = range(200, (i) => -7.4 + i * 0.1).filter((x) => Y(x) <= 6.4 && Y(x) >= -4.4).map((x) => P(x, Y(x)));
      if (at(6) > 0) g.rect(...P(0, 6.3), 12.6 * 17, 6.3 * 17, { c: 'green', w: 0, fill: 0.16, o: at(6) });
      if (pts.length > 1) g.line(pts, { c: 'blue', w: 2.5, o, upto: end || bad ? 1 : at(0) });
      if (c % d === 0) range(20, (i) => i - 7).forEach((x) => { const y = Y(x); if (!Number.isInteger(y) || Math.abs(y - 1) > 5) return; const first = x === -1; g.dot(P(x, y), { c: x >= 0 && y >= 0 && at(6) ? 'green' : 'yellow', r: 6, o: end ? 1 : first ? at(1) : at(2) }); });
      if (!end && !bad && at(6) === 0) { link(g, P(-1, 2), P(4, 2), { gap: 2, c: 'pink', o: at(2), upto: at(2) }); link(g, P(4, 2), P(4, -1), { gap: 6, c: 'pink', o: at(2), upto: at(2) }); math(g, '+5', P(1.5, 2)[0], P(1.5, 2)[1] - 13, { c: 'pink', o: at(2) }); math(g, '-3', P(4, 0.6)[0] + 16, P(4, 0.6)[1], { c: 'pink', o: at(2) }); math(g, '3u = -5v \\ \\Rightarrow\\ 5 \\mid u', 200, 258, { c: 'yellow', size: 18, o: at(3) }); }
      math(g, `${a === 1 ? '' : a}x + ${b === 1 ? '' : b}y = ${c}`, 200, 226, { c: 'blue', size: 19, o }); if (bad) math(g, '3 \\mid 6x + 9y,\\quad 3 \\nmid 7', 200, 253, { c: 'red', size: 17, o: at(4) }); if (bad) math(g, 'ax + by = c\\text{ solvable} \\iff \\gcd(a, b) \\mid c', 200, 279, { c: 'yellow', size: 17, o: at(5) });
      if (end) math(g, c % d ? `\\gcd = ${d} \\nmid ${c}` : `\\gcd = ${d} \\mid ${c}`, 200, 256, { c: c % d ? 'red' : 'yellow', size: 18 });
    }, fade: [4, 6],
  },
  1.2: {
    title: 'What two coins cannot pay',
    beats: [
      { say: 'Coins of $5$ and $7$, no change given. Which amounts can be paid? Write all amounts in rows of five.' },
      { say: 'Mark $0, 7, 14, 21, 28$. Two of them in one column would differ by $7k$ with $5 \\mid 7k$ and $k < 5$. Impossible, so there is one in each column.' },
      { say: 'Adding a coin of $5$ moves one row down. So everything below a mark can be paid too.' },
      { say: 'Everything above a mark cannot. An amount $5x + 7y$ in the column of $7k$ has $5 \\mid 7(y - k)$, so $y = k, k + 5, \\dots$, and it is at least $7k$.' },
      { say: 'The last amount missed is just above the largest mark: $28 - 5 = 23$. In general it is $(a - 1)b - a = ab - a - b$.' },
      { say: 'Pair $n$ with $23 - n$. Always exactly one of the two can be paid. So half of the $24$ numbers from $0$ to $23$ are missed: $\\frac{(a-1)(b-1)}2 = 12$.' },
      { say: 'Why: each $n$ is $ax + by$ with $0 \\le y < a$ in just one way, and can be paid if $x \\ge 0$. Then $23 - n = a(-1 - x) + b(a - 1 - y)$. Exactly one of $x$ and $-1 - x$ is negative.' },
      { say: 'Choose the coins. If they have a common factor, whole columns stay empty.' },
    ],
    controls: [slider('a', '$a$', 2, 8, 1, 4), slider('b', '$b$', 3, 11, 1, 9)],
    draw(g, at, v) {
      const end = at(7) > 0, [a, b] = end ? [v.a, v.b] : [5, 7], N = a * b - a - b, w = 34, rows = end ? Math.min(12, Math.ceil(((a - 1) * b + 1) / a) + 1) : 7, h = end ? Math.min(26, 206 / rows) : 28, x0 = end ? 200 - (w * a) / 2 : mix(115, 60, at(5)), pay = (n) => { for (let y = 0; b * y <= n; y++) if ((n - b * y) % a === 0) return true; return false; }, one = gcd(a, b) === 1;
      boxes(g, range(rows, (i) => range(a, (j) => a * i + j)), { x: x0, y: 10, w, h, size: Math.min(14, h - 4), o: end ? 1 : at(0), look: (i, j) => { const n = a * i + j, mark = n % b === 0 && n / b < a; if (end) return { c: mark ? 'yellow' : pay(n) ? 'green' : 'red', fill: mark ? 0.5 : 0.22 }; const t = clamp(at(2) * 9 - i); if (mark && at(1) > 0) return { c: 'yellow', fill: 0.5 * at(1) }; if (pay(n) && at(2) > 0) return { c: 'green', fill: 0.14 + 0.16 * t }; if (!pay(n) && at(3) > 0) return { c: 'red', fill: 0.14 + 0.1 * at(3), w: n === 23 && at(4) > 0 ? 4 : 1.2 }; return {}; } });
      if (!end) { const o = at(5), prs = [[0, 23], [4, 19], [9, 14], [11, 12]]; prs.forEach(([p, q], i) => { const oo = o * clamp(at(5) * 5 - i); math(g, `${p} \\leftrightarrow ${q}`, 316, 40 + 32 * i, { size: 18, o: oo }); }); math(g, '\\tfrac{4 \\cdot 6}2 = 12', 316, 176, { size: 18, c: 'yellow', o }); notes(g, at, [[4, '23 = 5 \\cdot 7 - 5 - 7', 'red', 6, 0], [6, 'n = 5x + 7y,\\quad 0 \\le y < 5', 'ink', 7, 0], [6, '23 - n = 5(-1 - x) + 7(4 - y)', 'yellow', 7, 1]], { y: 232, size: 18, dy: 30 }); }
      else { math(g, one ? `\\text{last missed: } ${N}` : `\\gcd(${a}, ${b}) = ${gcd(a, b)}`, 200, 240, { size: 18, c: one ? 'red' : 'yellow' }); math(g, one ? `\\text{missed: } ${((a - 1) * (b - 1)) / 2}` : '\\text{infinitely many are missed}', 200, 270, { size: 18 }); }
    },
  },
  1.3: {
    title: 'A world where factorisation breaks',
    beats: [
      { say: 'Write $a \\equiv b \\pmod n$ when $n$ divides $a - b$. Keep only the numbers with $n \\equiv 1 \\pmod 4$. A product of two of them is one again.' },
      { say: 'In this world call a number unbreakable if it is no product of two smaller ones here. $9$ is unbreakable, because $3$ does not exist here. So is $21$.' },
      { say: 'Now $441 = 21 \\cdot 21 = 9 \\cdot 49$. Two different factorisations into unbreakable numbers. So uniqueness is not obvious. It needs a reason.' },
      { say: 'What fails: $9$ divides $21 \\cdot 21$ and does not divide $21$. For a prime $p$ among all whole numbers this cannot happen: $p \\mid ab$ and $p \\nmid a$ give $\\gcd(p, a) = 1$, so $p \\mid b$.' },
      { say: 'Existence is easy. If $n > 1$ is not prime, split it. The parts are smaller, so the splitting ends, and it ends in primes.' },
      { say: 'Uniqueness: let $p_1 \\cdots p_r = q_1 \\cdots q_s$. The prime $p_1$ divides the right side, so it divides some $q_j$ and equals it. Cancel both, and go on until nothing is left.' },
      { say: 'Pick a number of the small world and see all its factorisations there.' },
    ],
    controls: [chooser('i', 'number', [225, 441, 693, 1089, 1225, 1617, 2205, 3969, 4389], 5)],
    draw(g, at, v) {
      const end = at(6) > 0, o = (end ? 0 : 1) * (1 - at(3)); hud(g);
      if (o > 0) boxes(g, range(4, (i) => range(9, (j) => 1 + 4 * (9 * i + j))), { x: 29, y: 16, w: 38, h: 30, size: 14, o: o * at(0), look: (i, j) => { const n = 1 + 4 * (9 * i + j), t = at(1) * 5 > i; return n > 1 && hp(n) && t ? { c: n === 9 || n === 21 || n === 49 ? 'yellow' : 'blue', fill: 0.4 } : { o: at(1) > 0 ? 0.6 : 1 }; } });
      if (o > 0) { math(g, '1, 5, 9, 13, 17, 21, \\dots', 200, 166, { o: o * at(0) * (1 - at(1)), size: 19 }); math(g, '9 = 3 \\cdot 3,\\quad 21 = 3 \\cdot 7,\\quad 3, 7 \\not\\equiv 1', 200, 166, { o: o * at(1) * (1 - at(2)), c: 'soft', size: 17 }); math(g, '441 = 21 \\cdot 21 = 9 \\cdot 49', 200, 180, { o: o * at(2), c: 'yellow', size: 22 }); }
      const o3 = end ? 0 : vis(at, 3, 4), o4 = end ? 0 : vis(at, 4, 5), o5 = end ? 0 : at(5);
      math(g, '9 \\mid 21 \\cdot 21,\\quad 9 \\nmid 21', 200, 60, { size: 21, c: 'red', o: o3 }); math(g, 'p \\nmid a \\ \\Rightarrow\\ px + ay = 1', 200, 118, { size: 20, o: o3 }); math(g, 'pxb + (ab)y = b \\ \\Rightarrow\\ p \\mid b', 200, 164, { size: 20, c: 'yellow', o: o3 });
      if (o4 > 0) { const T = { a: [200, 40, '360'], b: [130, 96, '15'], c: [270, 96, '24'], d: [90, 152, '3'], e: [170, 152, '5'], f: [230, 152, '4'], h: [310, 152, '6'], i: [205, 208, '2'], j: [255, 208, '2'], k: [288, 208, '2'], l: [336, 208, '3'] }; [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['c', 'h'], ['f', 'i'], ['f', 'j'], ['h', 'k'], ['h', 'l']].forEach(([p, q], i) => g.line([[T[p][0], T[p][1] + 12], [T[q][0], T[q][1] - 12]], { c: 'soft', o: o4, upto: clamp(at(4) * 11 - i) })); for (const [k, [x, y, s]] of Object.entries(T)) math(g, s, x, y, { size: 19, c: 'defghijkl'.includes(k) && !'fh'.includes(k) ? 'yellow' : 'ink', o: o4 }); }
      if (o5 > 0) { const L = ['p_1', 'p_2', 'p_3', '\\cdots', 'p_r'], R = ['q_1', 'q_2', 'q_3', '\\cdots', 'q_s'], ord = [[0, 1], [1, 2], [2, 0]]; L.forEach((s, i) => math(g, s, 80 + 60 * i, 60, { size: 21, o: o5 * (i < 3 && at(5) * 4.4 - i > 1 ? 0.25 : 1), c: 'blue' })); R.forEach((s, i) => { const k = ord.findIndex((e) => e[1] === i); math(g, s, 80 + 60 * i, 160, { size: 21, o: o5 * (k >= 0 && at(5) * 4.4 - k > 1 ? 0.25 : 1), c: 'pink' }); }); ord.forEach(([i, j], k) => link(g, [80 + 60 * i, 60], [80 + 60 * j, 160], { gap: 18, c: 'yellow', o: o5, upto: clamp(at(5) * 4.4 - k), head: false })); math(g, 'p_1 \\mid q_1 \\cdots q_s \\ \\Rightarrow\\ p_1 = q_j', 200, 226, { size: 18, c: 'yellow', o: o5 }); }
      if (end) { const n = [225, 441, 693, 1089, 1225, 1617, 2205, 3969, 4389][Math.round(v.i)], s = splitsH(n); math(g, `${n} = ${facT(n)}`, 200, 34, { size: 20, c: 'soft' }); s.slice(0, 5).forEach((l, i) => math(g, `${n} = ${l.join(' \\cdot ')}`, 200, 80 + 32 * i, { size: 20, c: 'yellow' })); word(g, `${s.length} ${s.length > 1 ? 'factorisations' : 'factorisation'} in the small world`, 200, 260, { size: 15 }); }
    }, fade: [3],
  },
  1.4: {
    title: 'One prime at a time',
    beats: [
      { say: 'Write $v_p(n)$ for the exponent of the prime $p$ in $n$, the valuation. $360 = 2^3 \\cdot 3^2 \\cdot 5$ and $84 = 2^2 \\cdot 3 \\cdot 7$ become two sets of columns.' },
      { say: 'Multiplying adds the columns: $v_p(ab) = v_p(a) + v_p(b)$. And $a \\mid b$ means that no column of $a$ is higher than that of $b$.' },
      { say: 'The gcd takes the lower column for each prime, the lcm the higher one. Lower and higher together give both, so $\\gcd(a, b) \\cdot \\operatorname{lcm}(a, b) = ab$.' },
      { say: 'Sums are different. If $2^k$ divides $a$ and $b$, it divides $a + b$. So $v_p(a + b) \\ge \\min(v_p(a), v_p(b))$, and it can be much more: $4 + 12 = 16$.' },
      { say: 'But if $v_p(a) < v_p(b)$, take out $p^{v_p(a)}$. What is left is a number not divisible by $p$ plus a multiple of $p$. So then $v_p(a + b) = v_p(a)$ exactly.' },
      { say: 'Use: $1 + \\frac12 + \\dots + \\frac1n$ is never whole for $n > 1$. Let $2^k \\le n$ be the largest power of $2$. The next number with $k$ twos is $3 \\cdot 2^k > n$. So only one term has $v_2 = -k$, and the sum has it too.' },
      { say: 'Compare $v_2(a)$, $v_2(b)$ and $v_2(a + b)$. When is there a surprise?' },
    ],
    controls: [slider('a', '$a$', 1, 64, 1, 12), slider('b', '$b$', 1, 64, 1, 20)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, ps = [2, 3, 5, 7], A = [3, 2, 1, 0], B = [2, 1, 0, 1], o = end ? 0 : 1 - at(3), t1 = at(1), t2 = at(2), col = (x, y, k, c, oo) => range(k, (i) => g.rect(x, y - 16 * (i + 1), 15, 15, { c, w: 0, fill: 0.8, o: oo }));
      if (o > 0) { ps.forEach((p, i) => { const x = 40 + 34 * i, X = 236 + 34 * i; g.line([[x - 8, 170], [x + 26, 170]], { c: 'soft', w: 1.5, o: o * at(0) }); math(g, String(p), x + 8, 184, { size: 14, o: o * at(0) }); col(x - 4, 170, A[i], 'blue', o * at(0)); col(x + 12, 170, B[i], 'pink', o * at(0)); g.line([[X - 8, 170], [X + 26, 170]], { c: 'soft', w: 1.5, o: o * t1 }); math(g, String(p), X + 8, 184, { size: 14, o: o * t1 }); const s1 = o * t1 * (1 - t2); col(X, 170, A[i], 'blue', s1); range(B[i], (k) => g.rect(X, 170 - 16 * (A[i] + k + 1), 15, 15, { c: 'pink', w: 0, fill: 0.8, o: s1 })); col(X - 4, 170, Math.min(A[i], B[i]), 'green', o * t2); col(X + 12, 170, Math.max(A[i], B[i]), 'yellow', o * t2); }); math(g, '360', 80, 30, { c: 'blue', size: 18, o: o * at(0) }); math(g, '84', 130, 30, { c: 'pink', size: 18, o: o * at(0) }); math(g, '360 \\cdot 84', 290, 30, { size: 18, o: o * t1 * (1 - t2) }); math(g, '\\gcd', 262, 30, { c: 'green', size: 18, o: o * t2 }); math(g, '\\operatorname{lcm}', 320, 30, { c: 'yellow', size: 18, o: o * t2 }); math(g, '\\gcd = 2^2 \\cdot 3 = 12,\\quad \\operatorname{lcm} = 2^3 \\cdot 3^2 \\cdot 5 \\cdot 7 = 2520', 200, 236, { size: 16, o: o * t2 }); }
      const bin = (n, y, c, oo, hi) => { const s = n.toString(2).padStart(7, '0'); [...s].forEach((d, i) => { const low = i > 6 - vp(n, 2); g.rect(130 + 26 * i, y, 24, 24, { c: low ? 'yellow' : c, w: 1.2, fill: low ? 0.35 : 0.14, o: oo }); word(g, d, 142 + 26 * i, y + 12, { size: 15, o: oo }); }); math(g, String(n), 108, y + 12, { align: 'right', size: 18, c, o: oo }); math(g, `v_2 = ${vp(n, 2)}`, 326, y + 12, { align: 'left', size: 16, c: 'yellow', o: oo }); void hi; };
      if (at(3) > 0 && (end || at(5) < 1)) { const [a, b] = end ? [v.a, v.b] : at(4) > 0.5 ? [4, 24] : [4, 12], oo = end ? 1 : at(3) * (1 - at(5)); bin(a, 36, 'blue', oo); bin(b, 72, 'pink', oo); g.line([[84, 104], [314, 104]], { c: 'soft', o: oo }); bin(a + b, 114, 'green', oo); math(g, 'v_2(a + b) \\ge \\min(v_2(a), v_2(b))', 200, 186, { size: 18, o: oo }); math(g, end ? (vp(a, 2) === vp(b, 2) ? '\\text{equal: the sum climbs higher}' : '\\text{different: the smaller one wins}') : 'v_p(a) \\ne v_p(b) \\ \\Rightarrow\\ \\text{equality}', 200, 228, { size: 18, c: 'yellow', o: end ? 1 : oo * at(4) }); }
      if (!end && at(5) > 0) { const oo = at(5), n = 12; range(n, (i) => i + 1).forEach((k) => { const x = 28 + 31 * (k - 1), h = 34 * vp(k, 2); g.rect(x - 9, 150 - h, 18, h, { c: k === 8 ? 'yellow' : 'blue', w: 0, fill: 0.75, o: oo * clamp(oo * 14 - k) }); math(g, `\\tfrac1{${k}}`, x, 172, { size: 17, o: oo, c: k === 8 ? 'yellow' : 'ink' }); }); word(g, 'power of 2 in the denominator', 200, 22, { size: 13, c: 'soft', o: oo }); math(g, 'v_2\\left(1 + \\tfrac12 + \\dots + \\tfrac1{12}\\right) = -3', 200, 226, { size: 18, c: 'yellow', o: oo }); math(g, '= \\tfrac{86021}{27720},\\quad 27720 = 2^3 \\cdot 3465', 200, 262, { size: 16, o: oo * clamp(oo * 2 - 1) }); }
    }, fade: [3],
  },
  1.5: {
    title: 'How many twos are in 12!',
    beats: [
      { say: 'How often does $2$ divide $12! = 1 \\cdot 2 \\cdots 12$? Put a stack over each number $k$, one block for each factor $2$ in it.' },
      { say: 'The answer is the number of blocks. Count them by rows instead of columns.' },
      { say: 'The bottom row has a block over every multiple of $2$. That is $\\lfloor \\frac{12}2 \\rfloor = 6$ blocks.' },
      { say: 'The next row belongs to the multiples of $4$, the one above to the multiples of $8$: $\\lfloor \\frac{12}4 \\rfloor = 3$ and $\\lfloor \\frac{12}8 \\rfloor = 1$. Together $10$.' },
      { say: 'The same count works for every prime: $v_p(n!) = \\lfloor \\frac np \\rfloor + \\lfloor \\frac n{p^2} \\rfloor + \\lfloor \\frac n{p^3} \\rfloor + \\cdots$' },
      { say: 'The zeros at the end of $n!$ in base $10$ count the factors $10 = 2 \\cdot 5$. Fives are rarer, so the answer is $v_5(n!)$. In base $12 = 2^2 \\cdot 3$ compare $\\frac12 v_2$ with $v_3$.' },
      { say: 'Choose $n$ and the prime. The rows are the terms of the sum.' },
    ],
    controls: [slider('n', '$n$', 2, 32, 1, 27), chooser('p', '$p$', [2, 3, 5], 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 12, p = end ? [2, 3, 5][Math.round(v.p)] : 2, w = Math.min(28, 368 / n), x0 = 200 - (w * n) / 2, h = 26, rows = []; for (let q = p; q <= n; q *= p) rows.push(Math.floor(n / q)); const o = end ? 1 : at(0) * (1 - at(5));
      range(n, (i) => i + 1).forEach((k) => { if (n < 20 || k % p === 0) word(g, String(k), x0 + w * (k - 0.5), 176, { size: n < 20 ? 14 : 12, o }); range(vp(k, p)).forEach((j) => { const on = end || (j === 0 ? at(2) : at(3)) > 0.4; g.rect(x0 + w * (k - 1) + 1, 160 - h * (j + 1), w - 2, h - 2, { c: ['blue', 'yellow', 'green', 'pink', 'red'][on ? j : 0], w: 0, fill: 0.8, o: o * clamp((end ? 1 : at(0)) * (n + 2) - k) }); }); });
      if (!end) { const on = at(1) * (1 - at(5)); range(3, (j) => g.line([[x0, 160 - h * j - 1], [x0 + w * n, 160 - h * j - 1]], { c: 'faint', w: 1.5, o: on, upto: at(1) })); notes(g, at, [[2, '\\lfloor \\tfrac{12}2 \\rfloor = 6', 'blue', 4, 0], [3, '\\lfloor \\tfrac{12}4 \\rfloor + \\lfloor \\tfrac{12}8 \\rfloor = 3 + 1', 'yellow', 4, 1], [4, 'v_p(n!) = \\sum_{k \\ge 1} \\left\\lfloor \\tfrac n{p^k} \\right\\rfloor', 'yellow', 5, 0.6]], { y: 218, dy: 34, size: 19 }); const o5 = at(5); math(g, '100!\\text{ in base }10:\\quad v_5 = 20 + 4 = 24', 200, 70, { size: 18, o: o5 }); math(g, '\\text{base }12:\\quad v_2 = 97,\\ v_3 = 48', 200, 120, { size: 18, o: o5 }); math(g, '\\min(\\lfloor \\tfrac{97}2 \\rfloor, 48) = 48\\text{ zeros}', 200, 220, { size: 18, c: 'yellow', o: o5 }); }
      else math(g, `v_{${p}}(${n}!) = ${rows.join(' + ') || 0}${rows.length > 1 ? ` = ${rows.reduce((a, b) => a + b, 0)}` : ''}`, 200, 236, { size: 20, c: 'yellow' });
    },
  },
  1.6: {
    title: 'Primes in binomials are carries',
    beats: [
      { say: 'Add $m = 14$ and $n = 19$ in base $3$. As in school, a column that reaches $3$ carries $1$ to the left.' },
      { say: 'Now $\\binom{33}{14} = \\frac{33!}{14!\\,19!}$. Its valuation at $3$ is a sum over $k$ of $\\lfloor \\frac{33}{3^k} \\rfloor - \\lfloor \\frac{14}{3^k} \\rfloor - \\lfloor \\frac{19}{3^k} \\rfloor$.' },
      { say: 'Dividing by $3^k$ and rounding down cuts off the last $k$ digits. The term compares the front part of the sum with the sum of the front parts.' },
      { say: 'They differ by the carry that crosses the cut: $1$ if there is one, $0$ if not. So the $k$th term is the carry out of the $k$th column.' },
      { say: 'Kummer: $v_p\\binom{m+n}m$ is the number of carries when $m$ and $n$ are added in base $p$. Here there are $2$, so $9$ divides $\\binom{33}{14}$ and $27$ does not.' },
      { say: 'So $p$ does not divide $\\binom{m+n}m$ exactly when no column carries.' },
      { say: 'Change $m$, $n$ and the base. Count the carries.' },
    ],
    controls: [slider('m', '$m$', 1, 60, 1, 25), slider('n', '$n$', 1, 60, 1, 38), chooser('p', '$p$', [2, 3, 5], 0)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [m, n, p] = end ? [v.m, v.n, [2, 3, 5][Math.round(v.p)]] : [14, 19, 3], L = Math.max(4, (m + n).toString(p).length), D = (x) => [...x.toString(p).padStart(L, '0')], w = Math.min(44, 300 / L), x0 = 214 - (w * L) / 2, a = D(m), b = D(n), s = D(m + n), carry = Array(L).fill(0); let c = 0; for (let i = L - 1; i >= 0; i--) { c = Number(a[i]) + Number(b[i]) + c >= p ? 1 : 0; if (i) carry[i - 1] = c; } const o = end ? 1 : at(0), k = carry.reduce((x, y) => x + y, 0), cut = end ? 0 : at(2);
      [[a, 'blue', 60, m], [b, 'pink', 96, n], [s, 'green', 142, m + n]].forEach(([d, col, y, val]) => { d.forEach((t, i) => word(g, t, x0 + w * (i + 0.5), y, { size: 21, c: col, o })); math(g, String(val), x0 - 14, y, { size: 16, c: col, o, align: 'right' }); }); g.line([[x0, 119], [x0 + w * L, 119]], { c: 'soft', o }); carry.forEach((t, i) => { if (t) { const oo = end ? 1 : clamp(at(0) * 5 - (L - 1 - i)); g.dot([x0 + w * (i + 0.5), 28], { c: 'yellow', r: 12, fill: 1, o: oo * 0.3 }); word(g, '1', x0 + w * (i + 0.5), 28, { size: 16, c: 'yellow', o: oo }); } });
      if (cut > 0) { const j = L - 1 - (at(3) > 0.5 ? 1 : 0); g.line([[x0 + w * j, 16], [x0 + w * j, 160]], { c: 'red', w: 2.5, dash: true, o: cut * (1 - at(4)) }); math(g, `k = ${L - j}`, x0 + w * j, 174, { size: 14, c: 'red', o: cut * (1 - at(4)) }); }
      if (!end) notes(g, at, [[1, 'v_3\\tbinom{33}{14} = \\sum_k \\left(\\lfloor \\tfrac{33}{3^k} \\rfloor - \\lfloor \\tfrac{14}{3^k} \\rfloor - \\lfloor \\tfrac{19}{3^k} \\rfloor\\right)', 'ink', 4, 0], [3, '\\text{term } k = \\text{carry out of column } k', 'yellow', 4, 1], [4, 'v_p\\tbinom{m+n}m = \\text{number of carries}', 'yellow', undefined, 0], [5, 'p \\nmid \\tbinom{m+n}m \\iff \\text{no carry}', 'ink', undefined, 1]], { y: 214, dy: 36, size: 17 });
      else { word(g, `base ${p}`, 40, 28, { c: 'soft' }); math(g, `v_{${p}}\\tbinom{${m + n}}{${m}} = ${k}`, 200, 214, { size: 22, c: 'yellow' }); }
    },
  },
};
void factor; void mod;
