// Chapter 8, third part: fractions, localisation, and some harder facts about rings.
import { HUES, clamp, during, ease, gcd, hud, lerp, link, math, node, range, ring, rowC, slider, word } from './lib.js';
const PR = [2, 3, 5, 7, 11, 13], strip = (n, p) => { while (n % p === 0) n /= p; return n; };

export default {
  '8.10': {
    title: 'Fractions as lines, and what they forget',
    beats: [
      { say: 'Draw the fraction $\\frac as$ as the point $(s, a)$. Points on the same line through $0$ are the same fraction: $\\frac12 = \\frac24 = \\frac36$.' },
      { say: 'That is, $\\frac as = \\frac bt$ if $at = bs$. For every integral domain this gives a field, its field of fractions. It is the smallest field around $R$: any injective homomorphism from $R$ to a field extends to it.' },
      { say: 'We may also allow only some denominators: a set $S$ with $1 \\in S$, closed under products. The ring is written $S^{-1}R$. With the powers of $2$ in $\\mathbb Z$ we get $\\mathbb Z[\\frac12]$.' },
      { say: 'With zero divisors one must be careful. In $\\mathbb Z/6$ allow $2$ as a denominator. Then $\\frac31 = \\frac{3 \\cdot 2}{2} = \\frac02 = 0$.' },
      { say: 'So the right rule is: $\\frac as = \\frac bt$ if $u(at - bs) = 0$ for some $u \\in S$. The map $R \\to S^{-1}R$ loses exactly the $a$ with $ua = 0$. It is injective if $S$ has no zero divisors.' },
      { say: 'Choose $n$ and invert $2$ in $\\mathbb Z/n$. The factors $2$ of $n$ disappear.' },
    ],
    controls: [slider('n', '$n$', 2, 24, 1, 12)],
    draw(g, at, v) {
      const end = at(5) > 0; hud(g); if (end || at(3)) { const n = end ? v.n : 6, m = strip(n, 2), o = end ? 1 : at(3), r = Math.min(13, 162 / n), X = (i) => 24 + (352 * (i + 0.5)) / n, Y = (i) => 24 + (352 * (i + 0.5)) / m, k = end ? 1 : at(3); range(n, (i) => { link(g, [X(i), 50], [Y(i % m), 150], { gap: r + 2, c: i % m ? 'soft' : 'red', w: i % m ? 1.5 : 2.5, upto: k, head: false }); node(g, n < 15 || i % 2 === 0 && n < 17 ? String(i) : '', [X(i), 50], { r, size: n > 14 ? 11 : 13, c: i % m ? 'blue' : 'red', o }); }); range(m, (i) => node(g, String(i), [Y(i), 150], { r: 13, size: 13, c: i ? 'green' : 'red', o })); math(g, `\\mathbb Z/${n}`, 200, 18, { size: 16, c: 'blue', o }); math(g, `S^{-1}(\\mathbb Z/${n}) \\cong \\mathbb Z/${m}`, 200, 188, { size: 16, c: 'green', o }); if (end) { rowC(g, 0.5, n === m ? '2\\text{ is a unit already: nothing changes}' : m === 1 ? '\\text{everything becomes }0' : `${m} \\cdot ${n / m} = 0\\text{, so }${m}\\text{ becomes }0`, 1, 'yellow', 17); return; } rowC(g, 0.2, '3 = \\tfrac{3 \\cdot 2}{2} = 0', at(3), 'red', 17); rowC(g, 1.5, '\\tfrac as = \\tfrac bt \\iff u(at - bs) = 0,\\ u \\in S', at(4), 'yellow', 17); return; }
      const c = [36, 186], s = 27, F = [[2, 1, 'yellow'], [1, 1, 'blue'], [3, 1, 'green'], [3, 2, 'pink']]; range(7, (i) => range(7, (j) => { if (i) g.dot([c[0] + s * i, c[1] - s * j], { c: 'soft', r: 2.5, o: 0.7 * at(0) }); })); g.line([[c[0], c[1]], [c[0] + 6.4 * s, c[1]]], { c: 'soft', w: 1.5 }); g.line([[c[0], c[1]], [c[0], c[1] - 6.4 * s]], { c: 'soft', w: 1.5 }); math(g, 's', c[0] + 6.8 * s, c[1] + 2, { size: 14 }); math(g, 'a', c[0] - 12, c[1] - 6.2 * s, { size: 14 }); const only = at(2); F.forEach(([q, p, col], i) => { const k = Math.min(6 / q, 6 / p), o = i ? at(1) : at(0); g.line([c, [c[0] + s * q * k, c[1] - s * p * k]], { c: col, w: 2.5, o: o * (only && ![1, 2].includes(q) ? 1 - 0.8 * only : 1) }); range(Math.floor(k), (j) => g.dot([c[0] + s * q * (j + 1), c[1] - s * p * (j + 1)], { c: col, r: 5, o: o * (only && ![1, 2].includes(q) ? 1 - 0.8 * only : 1) })); });
      const x = 236, W = { align: 'left', size: 16 }; math(g, '\\tfrac12 = \\tfrac24 = \\tfrac36', x, 60, { ...W, c: 'yellow', size: 18, o: at(0) }); math(g, 'at = bs', x, 98, { ...W, o: at(1) }); math(g, 's \\in \\{1, 2, 4, 8, \\dots\\}', x, 138, { ...W, size: 14, c: 'blue', o: at(2) }); rowC(g, 0, '\\tfrac as + \\tfrac bt = \\tfrac{at + bs}{st},\\quad \\tfrac as \\cdot \\tfrac bt = \\tfrac{ab}{st}', at(1), 'ink'); rowC(g, 1.3, 'S^{-1}\\mathbb Z = \\mathbb Z[\\tfrac12]', at(2), 'yellow', 17);
    }, fade: [3],
  },
  '8.11': {
    title: 'Which primes survive',
    beats: [
      { say: 'When $2$ becomes a unit, the ideal $(2)$ contains a unit: it becomes the whole ring. The other primes survive.' },
      { say: 'In general: an ideal of $S^{-1}R$ is known by its numerators. A prime $P$ of $R$ that contains no element of $S$ gives the prime $S^{-1}P$, and every prime comes from exactly one such $P$.' },
      { say: 'Why it is prime: if $\\frac as \\cdot \\frac bt \\in S^{-1}P$, then $uab \\in P$ for some $u \\in S$. As $u \\notin P$, one of $a, b$ lies in $P$.' },
      { say: 'Now invert everything outside a prime. For $(5)$ in $\\mathbb Z$ we allow all denominators not divisible by $5$. The ring is written $\\mathbb Z_{(5)}$.' },
      { say: 'Only $(5)$ and $(0)$ are left. So $\\mathbb Z_{(5)}$ is a local ring: it looks at one prime and forgets the others. Its units are the fractions without a factor $5$ above or below.' },
      { say: 'Choose what is inverted: the powers of $n$, or everything outside $(p)$.' },
    ],
    controls: [slider('k', 'ring', 0, 6, 1, 4, (i) => ['ℤ', 'ℤ[1/2]', 'ℤ[1/6]', 'ℤ[1/30]', 'ℤ₍₃₎', 'ℤ₍₇₎', 'ℚ'][i])],
    draw(g, at, v) {
      const end = at(5) > 0, X = (i) => 34 + 61 * i; hud(g); const keep = end ? [PR, PR.slice(1), PR.slice(2), PR.slice(3), [3], [7], []][v.k] : at(3) ? PR.map((p) => p).filter((p) => p === 5) : PR.slice(1), t = end ? 1 : at(3) || at(0), was = at(3) && !end ? PR.slice(1) : PR; PR.forEach((p, i) => { const on = keep.includes(p), o = on ? 1 : was.includes(p) ? 1 - 0.85 * t : 0.15; g.line([[X(i), 150], [200, 190]], { c: 'soft', w: 1.5, o: 0.6 * o }); node(g, `(${p})`, [X(i), 130], { r: 19, size: 14, c: on ? 'yellow' : 'red', o, fill: 0.4 }); if (!on) { g.line([[X(i) - 13, 117], [X(i) + 13, 143]], { c: 'red', w: 2.5, o: t }); } }); node(g, '(0)', [200, 196], { r: 16, size: 14, c: 'blue' }); math(g, '\\cdots', 388, 130, { size: 16, o: keep.length > 1 ? 1 : 0.2 }); const nm = end ? ['\\mathbb Z', '\\mathbb Z[\\tfrac12]', '\\mathbb Z[\\tfrac16]', '\\mathbb Z[\\tfrac1{30}]', '\\mathbb Z_{(3)}', '\\mathbb Z_{(7)}', '\\mathbb Q'][v.k] : at(3) ? '\\mathbb Z_{(5)}' : '\\mathbb Z[\\tfrac12]'; math(g, nm, 200, 40, { size: 24, c: 'green', o: t }); math(g, end ? ['\\text{units: }\\pm1', '\\text{units: }\\pm 2^k', '\\text{units: }\\pm 2^j 3^k', '\\text{units: }\\pm 2^i 3^j 5^k', '\\text{units: no }3\\text{ above or below}', '\\text{units: no }7\\text{ above or below}', '\\text{all }x \\ne 0\\text{ are units}'][v.k] : at(4) ? '\\tfrac as\\text{ is a unit} \\iff 5 \\nmid a,\\ 5 \\nmid s' : '', 200, 80, { size: 16, o: end ? 1 : at(4) });
      if (end) { rowC(g, 0.7, keep.length === 1 ? '\\text{one maximal ideal: local}' : keep.length ? '\\text{the primes that miss }S' : '\\text{only }(0)\\text{ is left: a field}', 1, 'yellow', 17); return; } rowC(g, 0.3, '\\text{primes of }S^{-1}R\\ \\leftrightarrow\\ \\text{primes }P\\text{ with }P \\cap S = \\varnothing', at(1), 'yellow', 15); rowC(g, 1.4, 'uab \\in P,\\ u \\notin P \\Rightarrow a \\in P\\text{ or }b \\in P', at(2), 'ink', 15); rowC(g, 2.4, '\\mathbb Z_{(5)}\\text{ is local}', at(4), 'green', 16); void HUES;
    },
  },
  '8.12': {
    title: 'When squaring changes nothing',
    beats: [
      { say: 'Subsets of a set form a ring. The product is the intersection. The sum is what lies in exactly one of the two. Then $A \\cdot A = A$ and $A + A = \\varnothing = 0$.' },
      { say: 'Let $R$ be any ring with $x^2 = x$ for all $x$. Must it be commutative? Take $x + x$: $(x + x)^2 = 4x$, and this equals $2x$. So $2x = 0$, that is $x = -x$.' },
      { say: 'Now square $x + y$: $x + y = (x + y)^2 = x + xy + yx + y$. So $xy + yx = 0$.' },
      { say: 'So $xy = -yx = yx$. The ring is commutative, though nobody said so.' },
      { say: 'The rule $x^3 = x$ also forces this, with more work. First: if $ab = 0$, then $ba = (ba)^3 = b(ab)(ab)a = 0$.' },
      { say: 'If $e^2 = e$, then $e(x - ex) = 0$, so $(x - ex)e = 0$: $xe = exe$. In the same way $ex = exe$. So $e$ commutes with everything. And here every $x^2$ is such an $e$.' },
      { say: 'Now $(x + x^2)^2 = 2x + 2x^2$ is a square, so $2x$ commutes with everything. And $(x + x^2)^3 = x + x^2$ gives $3x = -3x^2$, so $3x$ does as well. So does $x = 3x - 2x$.' },
      { say: 'Choose $x$ and see how $x + y$ and $xy$ move.' },
    ],
    controls: [slider('k', 'move $x$', 0, 120, 5, 60)],
    draw(g, at, v) {
      const end = at(7) > 0, d = end ? v.k : 160 - 100 * ease(at(0)), a = [150, 104], b = [150 + d, 104], R = 56, sh = [-d / 2 + 50, 0], A = [a[0] + sh[0], a[1]], B = [b[0] + sh[0], b[1]]; hud(g); const o = 1; if (end || !at(1)) { const lens = d < 2 * R ? (() => { const h = Math.acos(d / (2 * R)); return [...range(13, (i) => { const t = -h + (2 * h * i) / 12; return [A[0] + R * Math.cos(t), A[1] - R * Math.sin(t)]; }), ...range(13, (i) => { const t = Math.PI - h + (2 * h * i) / 12; return [B[0] + R * Math.cos(t), B[1] - R * Math.sin(t)]; })]; })() : null; g.circle(A, R, { c: 'blue', w: 2.5, fill: 0.35, o }); g.circle(B, R, { c: 'pink', w: 2.5, fill: 0.35, o }); if (lens) g.poly(lens, { c: 'back', fill: 1, w: 0, o }); if (lens) g.poly(lens, { c: 'yellow', fill: 0.55, w: 2, o: d === 0 ? 1 : 1 }); math(g, 'x', A[0] - R - 12, 60, { size: 17, c: 'blue' }); math(g, 'y', B[0] + R + 12, 60, { size: 17, c: 'pink' }); rowC(g, 0, 'xy:\\text{ the yellow part}', 1, 'yellow'); rowC(g, 1.1, end && d === 0 ? 'x = y:\\quad x + y = 0,\\ xy = x' : 'x + y:\\text{ the blue and pink parts}', 1, 'ink'); return; }
      const L = at(6) ? [['(x + x^2)^2 = 2x + 2x^2', 6, 'ink'], ['2x\\text{ commutes with everything}', 6.2, 'yellow'], ['(x + x^2)^3 = x + x^2 \\Rightarrow 3x = -3x^2', 6.4, 'ink'], ['3x\\text{ commutes with everything}', 6.6, 'yellow'], ['x = 3x - 2x', 6.8, 'green']] : at(4) ? [['ab = 0', 0, 'ink'], ['ba = (ba)^3 = b\\,(ab)(ab)\\,a = 0', 0.3, 'yellow'], ['e(x - ex) = 0 \\Rightarrow (x - ex)e = 0', 5, 'ink'], ['xe = exe = ex', 5.4, 'green'], ['(x^2)^2 = x^3 \\cdot x = x^2', 5.7, 'pink']] : [['(x + x)^2 = 4x', 1, 'ink'], ['4x = 2x \\Rightarrow 2x = 0', 1.4, 'yellow'], ['(x + y)^2 = x + xy + yx + y', 2, 'ink'], ['xy + yx = 0', 2.5, 'yellow'], ['xy = -yx = yx', 3, 'green']]; L.forEach(([s, k, c], i) => { const b0 = at(4) && k < 1 ? 4 : Math.floor(k), f = k - Math.floor(k); math(g, s, 200, 34 + 38 * i, { size: 19, c, o: during(at(b0), f, Math.min(1, f + 0.5)) }); }); rowC(g, 0.5, at(6) ? 'x^3 = x\\text{ for all }x:\\text{ commutative}' : at(4) ? '\\text{squares commute with everything}' : 'x^2 = x\\text{ for all }x:\\text{ commutative}', at(6) ? at(6) : at(4) ? at(5) : at(3), 'green', 17);
    }, fade: [1, 4, 6],
  },
  '8.13': {
    title: 'Which polynomials have an inverse',
    beats: [
      { say: 'Over a field only constants have an inverse, as degrees add. But over $\\mathbb Z/4$: $(1 + 2x)(1 + 2x) = 1 + 4x + 4x^2 = 1$.' },
      { say: 'The reason: $2$ is nilpotent, so $2x$ is, and $1$ plus a nilpotent element is a unit.' },
      { say: 'So $a_0 + a_1x + \\dots + a_nx^n$ is a unit if $a_0$ is a unit and all other $a_i$ are nilpotent. Is this the only way?' },
      { say: 'Let $f$ be a unit and $P$ a prime ideal. Look at the coefficients modulo $P$. There we have a domain, degrees add, and $f$ must become a constant. So $a_1, \\dots, a_n \\in P$.' },
      { say: 'That holds for every prime $P$. The elements in all primes are the nilpotent ones. So the answer is yes.' },
      { say: 'Count units of $\\mathbb Z/n[x]$ of degree at most $d$: units for $a_0$, nilpotent elements for the rest.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 8), slider('d', '$d$', 0, 3, 1, 1)],
    draw(g, at, v) {
      const end = at(5) > 0, n = end ? v.n : 4, d = end ? v.d : 2, ps = PR.filter((p) => n % p === 0), rad = ps.reduce((a, b) => a * b, 1), U = range(n).filter((x) => gcd(x, n) === 1 || n === 1), N = range(n).filter((x) => x % rad === 0); hud(g); if (!end && !at(2)) { math(g, '(1 + 2x)(1 + 2x)', 200, 50, { size: 22, o: at(0) }); math(g, '= 1 + 4x + 4x^2', 200, 94, { size: 22, o: during(at(0), 0.3, 0.7) }); math(g, '= 1 \\pmod 4', 200, 138, { size: 22, c: 'green', o: during(at(0), 0.6, 1) }); rowC(g, 0.4, '(2x)^2 = 0:\\quad (1 + 2x)(1 - 2x) = 1', at(1), 'yellow', 17); return; }
      const o = end ? 1 : at(2), w = 340 / (d + 1), col = (i) => (i ? 'red' : 'green'), mod3 = !end && at(3); range(d + 1, (i) => { const x = 30 + w * i, L = i ? N : U; g.rect(x, 40, w - 10, 118, { c: col(i), w: 2.5, fill: 0.1, o }); math(g, `a_${i}`, x + w / 2 - 5, 24, { size: 17, c: col(i), o }); L.slice(0, 12).forEach((y, j) => node(g, String(y), [x + w / 2 - 5 + (L.length > 5 ? (j % 2 ? 17 : -17) : 0), 60 + 26 * (L.length > 5 ? Math.floor(j / 2) : j)], { r: 11, size: 12, c: col(i), o: o * (mod3 && i ? 1 - 0.75 * at(3) : 1) })); word(g, i ? 'nilpotent' : 'unit', x + w / 2 - 5, 174, { size: 13, c: col(i), o }); if (mod3 && i) math(g, '0', x + w / 2 - 5, 130, { size: 22, c: 'yellow', o: at(3) }); });
      if (end) { rowC(g, 0.4, `${U.length}${d ? ` \\cdot ${N.length}${d > 1 ? `^${d}` : ''}` : ''} = ${U.length * N.length ** d}\\text{ units}`, 1, 'yellow', 18); return; } rowC(g, 0, 'f\\,g = 1\\text{ in }(R/P)[x] \\Rightarrow f\\text{ is constant there}', at(3), 'yellow'); rowC(g, 1.1, 'a_i \\in \\bigcap P = \\{\\text{nilpotents}\\}', at(4), 'green', 17); void lerp;
    }, fade: [2],
  },
  '8.14': {
    title: 'An ideal cannot hide in a union',
    beats: [
      { say: 'A union of two subgroups can cover a third one only if one of them covers it alone. For prime ideals this holds for any finite number.' },
      { say: 'Say $I$ lies in none of $P_1, P_2, P_3$. We look for one element of $I$ that is outside all three.' },
      { say: 'First only $P_1$ and $P_2$. Take $x_1 \\in I$ outside $P_2$ and $x_2 \\in I$ outside $P_1$. If neither is outside both, $x_1 \\in P_1$ and $x_2 \\in P_2$. Then $x_1 + x_2$ is outside both.' },
      { say: 'Now three. By the case of two, some $x_1 \\in I$ is outside $P_2$ and $P_3$. If it is outside $P_1$ too, we are done. So let $x_1 \\in P_1$. In the same way get $x_2 \\in P_2$ and $x_3 \\in P_3$.' },
      { say: 'Take $z = x_1x_2 + x_3$. Modulo $P_3$: $x_1x_2 \\ne 0$ because $P_3$ is prime, and $x_3 = 0$. So $z \\notin P_3$.' },
      { say: 'Modulo $P_1$ and $P_2$: $x_1x_2 = 0$ and $x_3 \\ne 0$. So $z \\notin P_1$ and $z \\notin P_2$. And $z \\in I$. The same step leads from $n - 1$ primes to $n$.' },
      { say: 'This is called prime avoidance. In $\\mathbb Z$: a multiple of $m$ outside $(2)$, $(3)$ and $(5)$ exists exactly when $m$ is outside all three. Choose $m$.' },
    ],
    controls: [slider('m', '$I = (m)$', 1, 12, 1, 7)],
    draw(g, at, v) {
      const end = at(6) > 0; hud(g); if (end) { const m = v.m, Q = [2, 3, 5]; range(12, (k) => { const x = m * (k + 1), out = Q.every((p) => x % p), X = 36 + 30 * k; Q.forEach((p, i) => g.rect(X - 11, 60 + 34 * i, 22, 26, { c: HUES[i], fill: x % p ? 0 : 0.6, w: 1.5, o: x % p ? 0.35 : 1 })); math(g, String(x), X, 38, { size: 12, c: out ? 'green' : 'ink' }); }); Q.forEach((p, i) => math(g, `(${p})`, 14, 73 + 34 * i, { size: 12, c: HUES[i] })); const bad = Q.filter((p) => m % p === 0); rowC(g, 0.2, bad.length ? `(${m}) \\subseteq (${bad[0]})\\text{: no multiple escapes}` : `${m}\\text{ is outside }(2), (3), (5)`, 1, bad.length ? 'red' : 'green', 17); return; }
      const P = [[84, 70], [140, 70], [112, 122]], o = at(0); P.forEach((p, i) => { g.circle(p, 48, { c: HUES[i], w: 2.5, fill: 0.12, o }); math(g, `P_${i + 1}`, [32, 192, 112][i], [26, 26, 184][i], { size: 15, c: HUES[i], o }); }); const D = [[60, 60], [164, 60], [112, 138]]; D.forEach((p, i) => { const k = i < 2 ? clamp(at(2) * 2 - i) : at(3); g.dot(p, { c: 'ink', r: 5, o: k }); math(g, `x_${i + 1}`, p[0] + (i === 1 ? 2 : 0), p[1] + 15, { size: 14, o: k }); }); g.poly([[10, 190], [10, 8], [214, 8], [214, 190], [112, 206]], { c: 'ink', w: 1.5, fill: 0, o: 0.5 * at(1) }); math(g, 'I', 34, 178, { size: 16, o: at(1) }); g.dot([190, 150], { c: 'green', r: 7, o: at(4) }); math(g, 'z', 190, 168, { size: 16, c: 'green', o: at(4) }); const x = 232, W = { align: 'left', size: 15 }; math(g, 'x_1 + x_2 \\notin P_1 \\cup P_2', x, 60, { ...W, c: 'yellow', o: at(2) * (1 - at(3)) }); math(g, 'x_i \\in P_i', x, 60, { ...W, c: 'yellow', o: at(3) * (1 - at(4)) }); math(g, 'x_i \\notin P_j\\text{ for }j \\ne i', x, 90, { ...W, c: 'yellow', o: at(3) * (1 - at(4)) }); math(g, 'z = x_1x_2 + x_3', x, 60, { ...W, c: 'green', size: 17, o: at(4) }); math(g, '\\text{mod }P_3:\\ x_1x_2 \\ne 0', x, 96, { ...W, o: at(4) }); math(g, '\\text{mod }P_1, P_2:\\ x_3 \\ne 0', x, 126, { ...W, o: at(5) }); rowC(g, 0.4, 'I \\subseteq P_1 \\cup \\dots \\cup P_n \\Rightarrow I \\subseteq P_k\\text{ for some }k', at(5), 'yellow', 16); void ring;
    },
  },
};
