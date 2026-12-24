// Chapter 9, second part: Gaussian primes, sums of two squares, Gauss's lemma, tests for irreducibility.
import { HUES, clamp, gcd, hud, lerp, link, math, mod, node, range, rowC, slider, word } from './lib.js';
const isP = (n) => { if (n < 2) return false; for (let p = 2; p * p <= n; p++) if (n % p === 0) return false; return true; }, PR = range(100).filter(isP), two = (n) => { for (let a = 0; 2 * a * a <= n; a++) { const b = Math.sqrt(n - a * a); if (Number.isInteger(b)) return [b, a]; } return null; };
const gprime = (a, b) => (a && b ? isP(a * a + b * b) : isP(Math.abs(a + b)) && Math.abs(a + b) % 4 === 3);
/** A polynomial in TeX, coefficients constant first. */
export const poly = (f, x = 'x') => f.map((c, i) => [c, i]).filter(([c]) => c).reverse().map(([c, i], k) => `${k ? (c < 0 ? ' - ' : ' + ') : c < 0 ? '-' : ''}${Math.abs(c) === 1 && i ? '' : Math.abs(c)}${i ? (i > 1 ? `${x}^{${i}}` : x) : ''}`).join('') || '0';
const facs = (n) => { const o = []; for (let p = 2; n > 1; p++) { let k = 0; while (n % p === 0) { n /= p; k++; } if (k) o.push([p, k]); } return o; };
/** A row of boxes with the coefficients of a polynomial, highest first; coloured by a test. */
const boxes = (g, f, y, col, { o = 1, s = 44, x0, names = true } = {}) => { hud(g); const n = f.length, x = x0 ?? 200 - (s * n) / 2; range(n, (i) => { const k = n - 1 - i, c = f[k]; g.rect(x + s * i + 2, y, s - 4, 28, { c: col(c, k), w: 0, fill: 0.5, o }); math(g, String(c), x + s * i + s / 2, y + 14, { size: String(c).length > 4 ? 12 : 15, o }); if (names) math(g, k ? (k > 1 ? `x^{${k}}` : 'x') : '1', x + s * i + s / 2, y - 12, { size: 13, c: 'soft', o }); }); };
const binom = (n, k) => { let b = 1; for (let i = 0; i < k; i++) b = (b * (n - i)) / (i + 1); return b; }, shift = (f, c) => f.map((_, j) => f.reduce((s, a, i) => (i >= j ? s + a * binom(i, j) * c ** (i - j) : s), 0));

export default {
  9.5: {
    title: 'Which primes break in $\\mathbb Z[i]$?',
    beats: [
      { say: 'In $\\mathbb Z[i]$ the prime $5$ breaks: $5 = (2 + i)(2 - i)$. What about the others?' },
      { say: 'If $p = zw$ without units, then $p^2 = N(z)N(w)$, so $N(z) = p$. With $z = a + bi$ this is $p = a^2 + b^2$. And then $p = (a + bi)(a - bi)$.' },
      { say: 'Squares are $0$ or $1$ mod $4$. So $a^2 + b^2$ is never $3$ mod $4$. The primes $3, 7, 11, 19, \\dots$ stay prime.' },
      { say: 'Let $p \\equiv 1$ mod $4$. The nonzero elements mod $p$ form a cyclic group of order $p - 1$, and $4 \\mid p - 1$. So there is an $x$ of order $4$: $x^2 \\equiv -1$.' },
      { say: 'So $p \\mid x^2 + 1 = (x + i)(x - i)$. But $p$ divides neither factor. So $p$ is not prime in $\\mathbb Z[i]$, and it breaks. Every such $p$ is a sum of two squares.' },
      { say: 'And $2 = (1 + i)(1 - i)$, two factors that differ by the unit $-i$. Here are all Gaussian primes near $0$.' },
      { say: 'Choose a prime.' },
    ],
    controls: [slider('k', '$p$', 0, 14, 1, 5, (k) => String(PR[Math.round(k)]))],
    draw(g, at, v) {
      const end = at(6) > 0, c = [108, 108], s = end ? 13 : 9, n = end ? 7 : 10, all = end || at(5), p = end ? PR[v.k] : 5; hud(g); const o = end ? 1 : at(0); range(2 * n + 1, (i) => i - n).forEach((x) => range(2 * n + 1, (j) => j - n).forEach((y) => { const hot = all && gprime(x, y); g.dot([c[0] + s * x, c[1] - s * y], { c: hot ? 'yellow' : 'soft', r: hot ? 3.6 : 1.8, o: (hot ? 1 : 0.6) * (hot && !end ? at(5) : o) }); }));
      const X = 232, W = { align: 'left', size: 16 }, z = two(p); if (end || !at(5)) { if (z) { const l = [[z[0], z[1]], [z[0], -z[1]]]; g.circle(c, s * Math.sqrt(p), { c: 'blue', w: 2, o }); l.forEach(([a, b], i) => { link(g, c, [c[0] + s * a, c[1] - s * b], { gap: 1, c: HUES[2 + i], w: 3, o }); }); } else g.dot([c[0] + s * Math.min(p, 7), c[1]], { c: 'red', r: p > 7 ? 0.1 : 6 }); }
      if (end) { math(g, `p = ${p}`, X, 50, { ...W, size: 19 }); math(g, `p \\equiv ${p % 4}\\ (4)`, X, 82, { ...W, c: 'soft' }); if (z) math(g, `${p} = ${z[0]}^2 + ${z[1]}^2`, X, 114, { ...W, c: 'blue' }); rowC(g, 0.4, z ? `${p} = (${z[0]} + ${z[1] === 1 ? '' : z[1]}i)(${z[0]} - ${z[1] === 1 ? '' : z[1]}i)` : `${p}\\text{ stays prime}`, 1, z ? 'green' : 'red', 18); return; }
      math(g, '5 = (2 + i)(2 - i)', X - 8, 42, { ...W, c: 'green', o }); math(g, 'p = a^2 + b^2', X, 76, { ...W, c: 'blue', o: at(1) }); math(g, '3, 7, 11, 19\\text{ stay}', X, 108, { ...W, c: 'red', o: at(2) }); math(g, '2 = (1 + i)(1 - i)', X - 8, 142, { ...W, c: 'yellow', o: at(5) }); rowC(g, 0, 'p \\equiv 1\\ (4):\\quad x^2 \\equiv -1\\text{ has a solution}', at(3), 'ink'); rowC(g, 1.1, 'p \\mid (x + i)(x - i)', at(4), 'yellow', 17); rowC(g, 2.2, 'p = a^2 + b^2 \\iff p = 2\\text{ or }p \\equiv 1\\ (4)', at(4), 'green');
    },
  },
  9.6: {
    title: 'Points on a circle',
    beats: [
      { say: 'Which $n$ are $a^2 + b^2$? This asks for Gaussian integers on the circle of radius $\\sqrt n$. Here $n = 25$.' },
      { say: 'If $m$ and $n$ are sums of two squares, so is $mn$, because $N(z)N(w) = N(zw)$. So $2$, all $p \\equiv 1$, and squares of any prime can be combined.' },
      { say: 'Let a prime $q \\equiv 3$ mod $4$ divide $n = (a + bi)(a - bi)$. $q$ is prime in $\\mathbb Z[i]$, so it divides a factor. Then $q \\mid a$ and $q \\mid b$, and $q^2 \\mid n$. Go on with $\\frac n{q^2}$.' },
      { say: 'So $n$ is a sum of two squares exactly when each prime $q \\equiv 3$ mod $4$ has an even exponent in $n$.' },
      { say: 'How many points? Build $a + bi$ from primes. Of $p^e = (z\\bar z)^e$ with $p \\equiv 1$ we choose $z^j\\bar z^{e - j}$: $e + 1$ ways. The other primes leave no choice. The units give a factor $4$.' },
      { say: 'Let $d_1$ divisors of $n$ be $1$ mod $4$, and $d_3$ be $3$ mod $4$. $d_1 - d_3$ is multiplicative. For $p^e$ it is $e + 1$ if $p \\equiv 1$, and $1$ or $0$ if $p \\equiv 3$. So there are $4(d_1 - d_3)$ points.' },
      { say: 'Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 1, 85, 1, 65)],
    draw(g, at, v) {
      const end = at(6) > 0, n = end ? v.n : at(4) ? 65 : 25, c = [108, 108], s = end || at(4) ? 10.5 : 17, k = Math.floor(95 / s), r = Math.sqrt(n), o = end ? 1 : at(0); hud(g); let count = 0; range(2 * k + 1, (i) => i - k).forEach((x) => range(2 * k + 1, (j) => j - k).forEach((y) => { const on = x * x + y * y === n; if (on) count++; g.dot([c[0] + s * x, c[1] - s * y], { c: on ? 'yellow' : 'soft', r: on ? 5.5 : 1.8, o: on ? o : 0.6 * o }); })); g.circle(c, s * r, { c: 'blue', w: 2, o: end ? 1 : clamp(o) });
      const X = 226, W = { align: 'left', size: 15 }, D = range(n, (i) => i + 1).filter((d) => n % d === 0), d1 = D.filter((d) => d % 4 === 1), d3 = D.filter((d) => d % 4 === 3); if (end) { math(g, `${n} = ${facs(n).map(([p, e]) => (e > 1 ? `${p}^{${e}}` : p)).join(' \\cdot ') || 1}`, X, 40, { ...W, size: 17 }); math(g, `d_1 = ${d1.length}`, X, 80, { ...W, size: 17, c: 'green' }); math(g, `d_3 = ${d3.length}`, X, 110, { ...W, size: 17, c: 'red' }); rowC(g, 0.4, count ? `4(${d1.length} - ${d3.length}) = ${count}\\text{ points}` : '\\text{no points}', 1, count ? 'yellow' : 'red', 18); return; }
      if (at(4)) { math(g, '65 = 5 \\cdot 13', X, 34, { ...W, size: 17 }); math(g, '4 \\cdot 2 \\cdot 2 = 16\\text{ points}', X, 62, { ...W, c: 'yellow' }); math(g, 'd_1:\\ 1, 5, 13, 65', X, 104, { ...W, c: 'green', o: at(5) }); math(g, 'd_3:\\ \\text{none}', X, 132, { ...W, c: 'red', o: at(5) }); rowC(g, 0, '4(e_1 + 1)(e_2 + 1) \\cdots', at(4), 'yellow', 17); rowC(g, 1.2, 'r(n) = 4(d_1 - d_3)', at(5), 'green', 18); return; }
      math(g, '25 = 5^2 + 0^2', X, 40, { ...W, o }); math(g, '= 3^2 + 4^2', X + 20, 66, { ...W, o }); math(g, 'N(z)N(w) = N(zw)', X, 108, { ...W, c: 'green', o: at(1) }); rowC(g, 0, 'q \\equiv 3\\ (4),\\ q \\mid a^2 + b^2 \\Rightarrow q \\mid a,\\ q \\mid b', at(2), 'ink'); rowC(g, 1.1, 'q\\text{ has an even exponent in }n', at(3), 'yellow', 17); rowC(g, 2.2, '45 = 3^2 \\cdot 5\\text{ yes}, \\quad 15 = 3 \\cdot 5\\text{ no}', at(3), 'green');
    }, fade: [4],
  },
  9.7: {
    title: "Gauss's lemma",
    beats: [
      { say: 'The content of an integer polynomial is the gcd of its coefficients. If it is $1$, the polynomial is called primitive. Here are two, $f$ on the left and $g$ on top.' },
      { say: 'The coefficients of $fg$ are sums along the diagonals of this table. Is $fg$ primitive again?' },
      { say: 'Suppose a prime $p$ divides all of them. Then $\\bar f\\,\\bar g = 0$ in $\\mathbb F_p[x]$. This ring is a domain, so $\\bar f = 0$ or $\\bar g = 0$: $p$ divides all coefficients of $f$ or of $g$. That is false, so $fg$ is primitive.' },
      { say: 'Now let a primitive $f$ factor over $\\mathbb Q$. Clear denominators and take out contents: $f = \\frac rs\\,g h$ with $g, h$ primitive. Then $sf = r\\,gh$. The contents are $s$ and $r$, so $\\frac rs = \\pm 1$.' },
      { say: 'So $f$ already factors over $\\mathbb Z$. A primitive polynomial is irreducible over $\\mathbb Z$ exactly when it is over $\\mathbb Q$.' },
      { say: '$\\mathbb Q[x]$ is a PID, so factors there are unique. By the last step they can be taken in $\\mathbb Z[x]$, so $\\mathbb Z[x]$ is a UFD. The same proof works for every UFD $R$ in place of $\\mathbb Z$: $F[x, y]$ is one.' },
      { say: 'Choose $p$. Grey means divisible by $p$. The first diagonal that is not grey has only one box that is not grey.' },
    ],
    controls: [slider('k', '$p$', 0, 3, 1, 0, (k) => String([2, 3, 5, 7][Math.round(k)]))],
    draw(g, at, v) {
      const end = at(6) > 0, f = [6, 10, 3], h = [4, 5, 7], p = end ? [2, 3, 5, 7][Math.round(v.k)] : 2, s = 40, x0 = 40, y0 = 34, o = end ? 1 : at(0), k = end ? 1 : at(1), m = end ? 1 : at(2); hud(g); const col = (n, base) => (m && n % p === 0 ? 'soft' : base); range(3, (i) => { math(g, String(h[i]), x0 + s * (i + 0.5), 18, { size: 16, c: col(h[i], 'pink'), o }); math(g, String(f[i]), 24, y0 + s * (i + 0.5), { size: 16, c: col(f[i], 'blue'), o }); }); range(3, (i) => range(3, (j) => { const n = f[i] * h[j], z = n % p === 0; g.rect(x0 + s * j + 2, y0 + s * i + 2, s - 4, s - 4, { c: m && z ? 'soft' : HUES[(i + j) % 5], w: 0, fill: m && z ? 0.25 : 0.5, o: k * clamp(k * 6 - i - j) }); math(g, String(n), x0 + s * (j + 0.5), y0 + s * (i + 0.5), { size: 14, o: k * clamp(k * 6 - i - j) }); }));
      const e = range(5, (d) => range(3).reduce((t, i) => (d - i >= 0 && d - i < 3 ? t + f[i] * h[d - i] : t), 0)); const X = 184, W = { align: 'left', size: 15 }; math(g, `f = ${poly(f)}`, X, 40, { ...W, c: 'blue', o }); math(g, `g = ${poly(h)}`, X, 66, { ...W, c: 'pink', o }); math(g, 'fg:', X, 104, { ...W, o: k }); e.forEach((c, d) => math(g, String(c), X + 44 + 38 * d, 104, { size: 15, c: m && c % p === 0 ? 'soft' : HUES[d % 5], o: k })); range(5, (d) => math(g, d ? (d > 1 ? `x^${d}` : 'x') : '1', X + 44 + 38 * d, 126, { size: 12, c: 'soft', o: k }));
      if (end) { rowC(g, 0.4, `\\text{not every coefficient of }fg\\text{ is divisible by }${p}`, 1, 'green'); return; } rowC(g, -1.4, '\\bar f\\,\\bar g = 0 \\Rightarrow \\bar f = 0\\text{ or }\\bar g = 0', m, 'yellow'); rowC(g, -0.2, 's f = r\\,g h \\Rightarrow \\tfrac rs = \\pm1', at(3), 'ink'); rowC(g, 1, '\\text{irreducible over }\\mathbb Z \\iff \\text{over }\\mathbb Q', at(4), 'green', 17); rowC(g, 2.1, 'R\\text{ a UFD} \\Rightarrow R[x]\\text{ a UFD}', at(5), 'yellow', 17);
    },
  },
  9.8: {
    title: 'Is it irreducible?',
    beats: [
      { say: 'First test: rational roots. If $\\frac rs$ in lowest terms is a root of $a_nx^n + \\dots + a_0$, then $a_nr^n + \\dots + a_0s^n = 0$. So $r \\mid a_0$ and $s \\mid a_n$. That leaves a few numbers to try.' },
      { say: 'In degree $2$ or $3$ no root means irreducible. Not in degree $4$: $x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2)$ has no real root at all.' },
      { say: 'Second test: read $f$ modulo a prime $p$ that does not divide $a_n$. A factorisation of $f$ would still be one mod $p$. So if $f$ is irreducible mod $p$, it is irreducible over $\\mathbb Q$.' },
      { say: "Eisenstein's test: $p$ divides all coefficients except the first, and $p^2 \\nmid a_0$. Then $f$ is irreducible over $\\mathbb Q$." },
      { say: 'Why? Let $f = gh$. Mod $p$ only $a_nx^n$ is left, so $\\bar g$ and $\\bar h$ are $c x^k$ and $d x^l$. Then $p$ divides both constant terms, and $p^2 \\mid a_0$. Contradiction.' },
      { say: 'Sometimes a shift helps. $\\Phi_5 = x^4 + x^3 + x^2 + x + 1 = \\frac{x^5 - 1}{x - 1}$. Put $x + 1$ for $x$: $\\frac{(x + 1)^5 - 1}x$. Its coefficients are $1, 5, 10, 10, 5$. So $\\Phi_5$ is irreducible, and $\\Phi_p$ likewise.' },
      { say: 'Choose a shift $c$ for $\\Phi_5(x + c)$. When does the test work with $5$?' },
    ],
    controls: [slider('c', '$c$', -5, 7, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, P5 = [1, 1, 1, 1, 1], X = 30; if (end) { const f = shift(P5, v.c), ok = f[4] % 5 && f.slice(0, 4).every((c) => c % 5 === 0) && f[0] % 25; math(g, `\\Phi_5(x ${v.c < 0 ? '-' : '+'} ${Math.abs(v.c)})`, 200, 40, { size: 19, c: 'yellow' }); boxes(g, f, 98, (c) => (c % 5 === 0 ? 'green' : 'soft'), { s: 66 }); word(g, 'green: divisible by 5', 200, 154, { c: 'green' }); rowC(g, 0.4, ok ? `25 \\nmid ${f[0]}\\text{: the test works}` : '\\text{the test says nothing}', 1, ok ? 'green' : 'red', 18); return; }
      if (at(5)) { const o = at(5); math(g, '\\Phi_5(x + 1) = \\frac{(x + 1)^5 - 1}{x}', 200, 44, { size: 19, c: 'yellow', o }); boxes(g, [5, 10, 10, 5, 1], 110, (c) => (c % 5 === 0 ? 'green' : 'soft'), { o, s: 56 }); word(g, 'green: divisible by 5', 200, 164, { c: 'green', o }); rowC(g, 0.4, '25 \\nmid 5\\text{: irreducible, and so is }\\Phi_5', o, 'green', 17); return; }
      if (at(3)) { const o = at(3), k = at(4); math(g, 'p = 3', 200, 24, { size: 18, c: 'yellow', o }); boxes(g, [6, 0, 15, 3, 2], 62, (c) => (c % 3 === 0 ? 'green' : 'soft'), { o, s: 56 }); word(g, 'green: divisible by 3', 200, 112, { c: 'green', o }); math(g, '\\bar f = \\bar g\\,\\bar h = 2x^4', 200, 148, { size: 17, o: k }); math(g, '\\bar g = c\\,x^k,\\quad \\bar h = d\\,x^l', 200, 178, { size: 16, c: 'pink', o: k }); rowC(g, 0, '3 \\mid 0, 15, 6\\text{ and }3,\\quad 3 \\nmid 2,\\quad 9 \\nmid 6', o, 'green'); rowC(g, 1.2, 'p \\mid g(0),\\ p \\mid h(0) \\Rightarrow p^2 \\mid a_0', k, 'red', 17); return; }
      const W = { align: 'left', size: 16 }; math(g, '2x^3 + x - 3:', X, 30, { ...W, o: at(0) }); ['\\pm1', '\\pm3', '\\pm\\tfrac12', '\\pm\\tfrac32'].forEach((s, i) => node(g, s, [176 + 54 * i, 30], { r: 19, size: 14, c: i ? 'soft' : 'green', o: clamp(at(0) * 5 - i) })); math(g, 'r \\mid 3,\\ s \\mid 2;\\quad 1\\text{ is a root}', X, 66, { ...W, size: 14, c: 'green', o: at(0) }); math(g, 'x^4 + 4 = (x^2 + 2x + 2)(x^2 - 2x + 2)', X, 108, { ...W, size: 15, c: 'red', o: at(1) }); math(g, 'x^3 + 6x^2 - 3x + 15', X, 150, { ...W, o: at(2) }); math(g, '\\equiv x^3 + x + 1\\text{ mod }2\\text{: no root}', X + 12, 178, { ...W, size: 15, c: 'blue', o: at(2) }); rowC(g, 0.2, '\\text{degree }2, 3\\text{: no root} \\Rightarrow \\text{irreducible}', at(1), 'yellow'); rowC(g, 1.4, '\\text{irreducible mod }p \\Rightarrow \\text{irreducible over }\\mathbb Q', at(2), 'green');
    }, fade: [3, 5],
  },
  9.9: {
    title: 'It breaks modulo every prime',
    beats: [
      { say: 'Two primes can help each other. Say $f$ has degree $4$. Mod $2$ it breaks as $1 + 3$, mod $3$ as $2 + 2$. A factor over $\\mathbb Q$ would have a degree that both allow.' },
      { say: 'The first allows factors of degree $1$ and $3$, the second only $2$. So there is no factor: $f$ is irreducible.' },
      { say: 'But some irreducible polynomials break mod every prime. Take $x^4 + 1$. Mod $2$ it is $(x + 1)^4$.' },
      { say: 'For odd $p$ half of the nonzero elements are squares, and the product of two non-squares is a square. So one of $-1$, $2$, $-2 = (-1) \\cdot 2$ is a square $a^2$ mod $p$.' },
      { say: 'If $-1 = a^2$: $x^4 - a^2$. If $2 = a^2$: $(x^2 + 1)^2 - a^2x^2$. If $-2 = a^2$: $(x^2 - 1)^2 - a^2x^2$. A difference of two squares each time, so it breaks.' },
      { say: 'Over $\\mathbb Q$ it does not: $(x + 1)^4 + 1 = x^4 + 4x^3 + 6x^2 + 4x + 2$, and Eisenstein works with $2$.' },
      { say: 'Choose $p$ and see how $x^4 + 1$ breaks.' },
    ],
    controls: [slider('k', '$p$', 0, 13, 1, 3, (k) => String(PR[Math.round(k) + 1]))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 26, W = { align: 'left', size: 16 }; if (end) { const p = PR[Math.round(v.k) + 1], root = (n) => range(p).find((a) => mod(a * a - n, p) === 0), sq = new Set(range(p - 1, (i) => ((i + 1) ** 2) % p)), w = Math.min(22, 350 / p); word(g, `squares mod ${p}`, 200, 20, { c: 'soft' }); range(p - 1, (i) => { const n = i + 1; g.dot([200 + w * (i - (p - 2) / 2), 48], { c: sq.has(n) ? 'yellow' : 'faint', r: Math.min(8, w * 0.42) }); }); const c = [[-1, '-1'], [2, '2'], [-2, '-2']].map(([n, s]) => [s, root(n)]); c.forEach(([s, a], i) => math(g, a === undefined ? `${s}\\text{ is no square}` : `${s} \\equiv ${a}^2`, 200, 88 + 30 * i, { size: 17, c: a === undefined ? 'soft' : 'green' })); const [i, a] = [c.findIndex(([, r]) => r !== undefined)].map((j) => [j, c[j][1]])[0], m = a === 1 ? '' : a; rowC(g, 0.4, ['x^4 + 1', '=', i === 0 ? `(x^2 + ${a})(x^2 - ${a})` : i === 1 ? `(x^2 + ${m}x + 1)(x^2 - ${m}x + 1)` : `(x^2 + ${m}x - 1)(x^2 - ${m}x - 1)`].join(' '), 1, 'yellow', 16); return; }
      if (!at(2)) { const o = at(0), y = [48, 118], w = 50; [['mod 2', [1, 3]], ['mod 3', [2, 2]]].forEach(([s, l], i) => { word(g, s, 50, y[i] + 17, { size: 14, o }); let x = 90; l.forEach((k, j) => { const u = clamp(o * 3 - i - j * 0.5); g.rect(x + 2, y[i], w * k - 4, 34, { c: HUES[i * 2 + j], w: 0, fill: 0.55, o: u }); math(g, String(k), x + (w * k) / 2, y[i] + 17, { size: 16, o: u }); x += w * k; }); }); math(g, '\\text{sums: }1, 3', 338, 65, { size: 15, c: 'blue', o: at(1) }); math(g, '\\text{sums: }2', 338, 135, { size: 15, c: 'green', o: at(1) }); rowC(g, 0.3, '\\{1, 3\\} \\cap \\{2\\} = \\varnothing\\text{: irreducible}', at(1), 'yellow', 18); return; }
      math(g, 'x^4 + 1 \\equiv (x + 1)^4\\text{ mod }2', X, 26, { ...W, o: at(2) }); [['-1', 'x^4 - a^2 = (x^2 + a)(x^2 - a)'], ['2', '(x^2 + ax + 1)(x^2 - ax + 1)'], ['-2', '(x^2 + ax - 1)(x^2 - ax - 1)']].forEach(([s, t], i) => { node(g, s, [44, 74 + 44 * i], { r: 17, size: 15, c: HUES[i], o: clamp(at(3) * 3 - i) }); math(g, `= a^2`, 86, 74 + 44 * i, { size: 15, c: HUES[i], o: clamp(at(3) * 3 - i) }); math(g, t, 126, 74 + 44 * i, { ...W, size: 15, c: HUES[i], o: clamp(at(4) * 3 - i) }); }); rowC(g, 0, '\\text{reducible mod every }p', at(4), 'red', 17); rowC(g, 1.1, '(x + 1)^4 + 1 = x^4 + 4x^3 + 6x^2 + 4x + 2', at(5), 'ink'); rowC(g, 2.2, '\\text{irreducible over }\\mathbb Q', at(5), 'green', 17);
    }, fade: [2],
  },
};
void gcd; void lerp;
