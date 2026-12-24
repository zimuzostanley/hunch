// Chapter 11: modules, submodules, quotients, homomorphisms, free modules, exact sequences.
import { HUES, clamp, ease, gcd, hud, lerp, link, math, mod, node, pt, range, ring, rowC, slider, word } from './lib.js';
const W = (o = {}) => ({ align: 'left', size: 15, ...o });
/** Points of the plane lattice in a box; look(a, b) may give { c, r, o }. Returns the place of (a, b). */
export const plane = (g, { c = [112, 108], s = 24, n = 4, o = 1, look = () => null, axes = true } = {}) => { hud(g); const P = (a, b) => [c[0] + s * a, c[1] - s * b]; if (axes) { g.line([P(-n - 0.2, 0), P(n + 0.2, 0)], { c: 'faint', w: 1.5, o }); g.line([P(0, -n - 0.2), P(0, n + 0.2)], { c: 'faint', w: 1.5, o }); } range(2 * n + 1, (i) => range(2 * n + 1, (j) => { const a = i - n, b = j - n, l = look(a, b) ?? {}; g.dot(P(a, b), { c: l.c ?? 'soft', r: l.r ?? 3, o: o * (l.o ?? 1) }); })); return P; };
/** An arrow from the origin of P to (a, b). */
export const vec = (g, P, [a, b], { c = 'blue', o = 1, w = 3 } = {}) => { if (o > 0 && (a || b)) link(g, P(0, 0), P(a, b), { gap: 0, c, w, o }); };
/** Three modules in a row with arrows, zeros at both ends. */
export const shortEx = (g, names, y, { o = 1, cols = ['blue', 'ink', 'yellow'], xs = [86, 200, 314], maps = [], up = 1, size = 16 } = {}) => { hud(g); math(g, '0', 24, y, { size, c: 'soft', o }); math(g, '0', 376, y, { size, c: 'soft', o }); names.forEach((s, i) => math(g, s, xs[i], y, { size, c: cols[i], o })); const X = [24, ...xs, 376], w = [8, ...names.map((s) => 8 + Math.min(34, 4 * s.replace(/\\[a-z]+/g, 'x').replace(/[{}_^\\]/g, '').length)), 8]; range(4, (i) => link(g, [X[i] + w[i], y], [X[i + 1] - w[i + 1], y], { gap: 2, o, c: 'soft', upto: clamp(up * 4 - i) })); maps.forEach((s, i) => s && math(g, s, (X[i + 1] + X[i + 2]) / 2, y - 13, { size: 13, c: 'green', o })); };

export default {
  11: {
    title: 'Vectors with scalars from a ring',
    beats: [
      { say: 'A vector space has scalars from a field. A module over a ring $R$ is the same with scalars from $R$: an abelian group $M$ with $r(m + n) = rm + rn$, $(r + s)m = rm + sm$, $(rs)m = r(sm)$, $1m = m$.' },
      { say: 'Over $\\mathbb Z$: $3m = m + m + m$. The scalars add nothing new. So $\\mathbb Z$-modules are exactly the abelian groups.' },
      { say: 'Over $F[x]$: a module is first a vector space $V$, by the constants. And $x$ acts on it as a linear map $A$. Here $x$ sends $e_1$ to $e_2$ and $e_2$ to $-e_1$.' },
      { say: 'Then everything is fixed: $(x^2 + 3x)v = A^2v + 3Av$. And each linear map $A$ gives a module. So an $F[x]$-module is a vector space with a linear map on it.' },
      { say: 'A submodule is a subgroup closed under all scalars. Over $F[x]$: a subspace $U$ with $AU \\subseteq U$, an invariant subspace. The quarter turn on $\\mathbb R^2$ has no invariant line.' },
      { say: 'Choose the entries of $A = \\begin{pmatrix} a & b \\\\ 0 & d \\end{pmatrix}$. The invariant lines are drawn.' },
    ],
    controls: [slider('a', '$a$', -2, 3, 1, 2), slider('b', '$b$', -2, 2, 1, 1), slider('d', '$d$', -2, 3, 1, 1)],
    draw(g, at, v) {
      const end = at(5) > 0, X = 236; if (end) { const { a, b, d } = v, P = plane(g, { s: 24 }), same = a === d, all = same && !b; if (all) range(12, (i) => { const t = (Math.PI * i) / 12; g.line([P(-4 * Math.cos(t), -4 * Math.sin(t)), P(4 * Math.cos(t), 4 * Math.sin(t))], { c: 'yellow', w: 2, o: 0.6 }); }); else { g.line([P(-4, 0), P(4, 0)], { c: 'yellow', w: 3 }); if (!same) { const l = 4 / Math.max(Math.abs(b), Math.abs(d - a)); g.line([P(-b * l, -(d - a) * l), P(b * l, (d - a) * l)], { c: 'green', w: 3 }); } } vec(g, P, [a, 0], { c: 'blue' }); vec(g, P, [b, d], { c: 'pink' }); math(g, `Ae_1 = (${a}, 0)`, X, 50, W({ c: 'blue' })); math(g, `Ae_2 = (${b}, ${d})`, X, 80, W({ c: 'pink' })); rowC(g, 0.6, all ? '\\text{every line is invariant}' : same ? '\\text{one invariant line}' : '\\text{two invariant lines}', 1, 'yellow', 18); return; }
      const o2 = at(2), o0 = at(0) * (1 - o2); if (o0 > 0) { const l = at(1), P = (i) => [30 + 38 * i, 150]; g.line([P(0), P(4.4)], { c: 'faint', w: 1.5, o: o0 }); if (l < 1) { const m = [92, 64], n = [150, 104]; link(g, [40, 130], m, { gap: 0, c: 'blue', w: 3, o: o0 * (1 - l) }); link(g, m, n, { gap: 0, c: 'pink', w: 3, o: o0 * (1 - l) }); link(g, [40, 130], n, { gap: 0, c: 'yellow', w: 3, o: o0 * (1 - l) }); math(g, 'm', 56, 84, { c: 'blue', o: o0 * (1 - l) }); math(g, 'n', 130, 74, { c: 'pink', o: o0 * (1 - l) }); math(g, 'm + n', 118, 130, { c: 'yellow', o: o0 * (1 - l) }); } range(5, (i) => g.dot(P(i), { c: i === 3 ? 'yellow' : 'soft', r: i === 3 ? 6 : 4, o: o0 })); range(3, (i) => link(g, P(i), P(i + 1), { gap: 6, bend: 22, c: 'blue', w: 2.5, o: o0 * l, upto: clamp(l * 3 - i) })); math(g, 'm', P(1)[0], 170, { o: o0 * l }); math(g, '3m', P(3)[0], 170, { c: 'yellow', o: o0 * l }); }
      if (o2 > 0) { const P = plane(g, { s: 28, n: 3, o: o2 }), t = ease(clamp(o2)), q = (d) => { const e = pt([0, 0], 2, d); return [e[0], -e[1]]; }; vec(g, P, q(0), { c: 'faint', o: o2 }); vec(g, P, q(90 * t), { c: 'blue', o: o2 }); vec(g, P, q(90 + 90 * t), { c: 'pink', o: o2 }); if (at(3)) { vec(g, P, [-1, 3], { c: 'yellow', o: at(3) }); } if (at(4)) g.line([P(-3, -1.2), P(3, 1.2)], { c: 'red', w: 2.5, o: at(4), dash: [6, 5] }); if (at(4)) g.line([P(1.2, -3), P(-1.2, 3)], { c: 'red', w: 2.5, o: at(4) }); }
      math(g, 'R \\times M \\to M', X, 40, W({ o: at(0) })); math(g, '\\mathbb Z\\text{: abelian groups}', X, 74, W({ c: 'green', o: at(1) })); math(g, 'F[x]\\text{: space with }A', X, 108, W({ c: 'yellow', o: at(2) })); math(g, 'x v = Av', X, 138, W({ c: 'yellow', o: at(2) })); rowC(g, 0.2, '(x^2 + 3x)e_1 = A^2e_1 + 3Ae_1 = -e_1 + 3e_2', at(3), 'yellow', 16); rowC(g, 1.4, '\\text{submodules} = \\text{subspaces with }AU \\subseteq U', at(4), 'red', 16);
    },
  },
  11.1: {
    title: 'Quotients, and parts without a partner',
    beats: [
      { say: 'For a submodule $N$ of $M$ the cosets $m + N$ form a group $M/N$. With $r(m + N) = rm + N$ it is a module. This is well defined: if $m - m\' \\in N$, then $rm - rm\' \\in N$.' },
      { say: 'The isomorphism theorems hold as for groups. For a homomorphism $f : M \\to L$, that is $f(rm) = rf(m)$ and $f$ additive: $M/\\ker f \\cong f(M)$ by $m + \\ker f \\mapsto f(m)$. This map respects scalars as well.' },
      { say: 'And $(A + B)/B \\cong A/(A \\cap B)$, and $(M/N)/(L/N) \\cong M/L$. In both cases use the first theorem on the obvious map. Compare the sizes in $\\mathbb Z/12$.' },
      { say: 'In a vector space every subspace $U$ has a partner $V$ with $U \\cap V = 0$ and $U + V$ everything. In modules this can fail: $2\\mathbb Z/4$ in $\\mathbb Z/4$ has only itself, $0$ and $\\mathbb Z/4$ to choose from.' },
      { say: 'In $\\mathbb Z/12$ the subgroup $\\{0, 4, 8\\}$ has a partner: $\\{0, 3, 6, 9\\}$.' },
      { say: 'Choose $n$ and a divisor $d$. When does $d\\mathbb Z/n$ have a partner?' },
    ],
    controls: [slider('n', '$n$', 4, 24, 1, 12), slider('d', 'divisor', 1, 6, 1, 2, (k) => `no. ${k}`)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, X = 236, c = [112, 106]; const wheel = (n, look, o) => { const p = ring(n, 84, c); g.circle(c, 84, { c: 'faint', w: 1.5, o }); p.forEach((q, i) => node(g, String(mod(-i, n)), q, { r: n > 16 ? 9.5 : 12, size: n > 16 ? 10.5 : 12.5, o, ...look(mod(-i, n)) })); return p; };
      if (end) { const n = v.n, D = range(n, (i) => i + 1).filter((d) => n % d === 0 && d > 1 && d < n); if (!D.length) { wheel(n, () => ({ c: 'soft' }), 1); rowC(g, 0.6, `${n}\\text{ is prime: no proper subgroup}`, 1, 'soft', 17); return; } const d = D[Math.min(v.d, D.length) - 1], e = n / d, ok = gcd(d, e) === 1; wheel(n, (i) => ({ c: i % d === 0 && ok && i % e === 0 ? 'ink' : i % d === 0 ? 'yellow' : ok && i % e === 0 ? 'blue' : 'soft', fill: i % d === 0 || (ok && i % e === 0) ? 0.5 : 0.1 }), 1); math(g, `${d}\\mathbb Z/${n}`, X, 56, W({ size: 18, c: 'yellow' })); math(g, `${n} = ${d} \\cdot ${e}`, X, 92, W({ size: 17 })); math(g, `\\gcd(${d}, ${e}) = ${gcd(d, e)}`, X, 126, W({ size: 17, c: ok ? 'green' : 'red' })); rowC(g, 0.6, ok ? `\\text{partner: }${e}\\mathbb Z/${n}` : '\\text{no partner}', 1, ok ? 'blue' : 'red', 18); return; }
      const four = at(3) > 0 && !at(4), o = at(0); if (four) wheel(4, (i) => ({ c: i % 2 ? 'soft' : 'yellow', fill: i % 2 ? 0.1 : 0.5 }), at(3)); else if (at(4)) wheel(12, (i) => ({ c: i % 4 === 0 && i % 3 === 0 ? 'ink' : i % 4 === 0 ? 'yellow' : i % 3 === 0 ? 'blue' : 'soft', fill: i % 4 && i % 3 ? 0.1 : 0.5 }), at(4)); else { const t = at(2); wheel(12, (i) => (t > 0.5 ? { c: i % 6 === 0 ? 'ink' : i % 2 === 0 ? 'blue' : i % 3 === 0 ? 'yellow' : 'soft', fill: 0.45 } : { c: HUES[i % 4], fill: 0.45 }), o); }
      math(g, 'r(m + N) = rm + N', X, 34, W({ o })); math(g, 'M/\\ker f \\cong f(M)', X, 66, W({ c: 'green', o: at(1) })); math(g, '(A + B)/B \\cong A/(A \\cap B)', X - 14, 98, W({ size: 14, c: 'pink', o: at(2) })); math(g, '(M/N)/(L/N) \\cong M/L', X - 14, 124, W({ size: 14, c: 'pink', o: at(2) })); if (!four && !at(4)) rowC(g, 0, 'A = 2\\mathbb Z/12,\\ B = 3\\mathbb Z/12\\text{: }\\ 12/4 = 6/2', at(2), 'pink', 16); rowC(g, 0.3, '2\\mathbb Z/4\\text{ has no partner in }\\mathbb Z/4', at(3), 'red', 17); rowC(g, 1.6, '\\mathbb Z/12 = \\{0, 4, 8\\} \\oplus \\{0, 3, 6, 9\\}', at(4), 'green', 17);
    }, fade: [3, 4],
  },
  11.2: {
    title: 'Modules with one generator, and torsion',
    beats: [
      { say: 'Let $m$ generate $M$, so $M = Rm$. The map $R \\to M$, $r \\mapsto rm$ is onto. Its kernel is the annihilator $\\mathrm{ann}(m) = \\{r : rm = 0\\}$, an ideal. So $M \\cong R/\\mathrm{ann}(m)$.' },
      { say: 'So the cyclic modules are exactly the $R/I$. In $\\mathbb Z/12$ the element $8$ has annihilator $(3)$, as $3 \\cdot 8 = 24$. It generates a copy of $\\mathbb Z/3$.' },
      { say: 'For an operator $A$: $\\mathrm{ann}(v)$ is generated by the monic $p$ of least degree with $p(A)v = 0$. The annihilator of all of $V$ is generated by the minimal polynomial.' },
      { say: 'An element $m$ is torsion if $rm = 0$ for some $r \\ne 0$. Over a domain the torsion elements form a submodule $T$: if $am = 0$ and $bn = 0$, then $ab(m + n) = 0$, and $ab \\ne 0$.' },
      { say: '$M/T$ has no torsion except $0$: if $r(m + T) = 0$ with $r \\ne 0$, then $rm \\in T$. So $s(rm) = 0$ with $s \\ne 0$. Then $m \\in T$, as $sr \\ne 0$.' },
      { say: 'Without a domain it fails: in $\\mathbb Z/6$ over itself $2$ and $3$ are torsion, but $2 + 3 = 5$ is not.' },
      { say: 'Choose $n$ and $m$ in $\\mathbb Z/n$. What generates the annihilator of $m$?' },
    ],
    controls: [slider('n', '$n$', 2, 24, 1, 18), slider('m', '$m$', 1, 23, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 236, c = [112, 106]; const six = at(5) > 0 && !end, n = end ? v.n : six ? 6 : 12, m = end ? mod(v.m, v.n) : 8, a = n / gcd(m, n), o = end ? 1 : six ? at(5) : 1, p = ring(n, 84, c), P = (i) => p[mod(-i, n)], go = end ? 1 : six ? 0 : at(1); g.circle(c, 84, { c: 'faint', w: 1.5, o }); if (go) range(a, (k) => link(g, P(k * m), P((k + 1) * m), { gap: 12, c: 'yellow', w: 2.5, o, upto: clamp(go * a - k) })); range(n, (i) => { const on = go > 0.3 && i % gcd(m, n) === 0; node(g, String(i), P(i), { r: n > 16 ? 9.5 : 12, size: n > 16 ? 10.5 : 12.5, o: end || six ? o : at(0), c: six ? ([1, 5].includes(i) ? 'green' : 'red') : on ? 'yellow' : 'soft', fill: on || six ? 0.45 : 0.12 }); });
      if (end) { math(g, `m = ${m}\\text{ in }\\mathbb Z/${n}`, X, 56, W({ size: 17 })); math(g, `\\mathrm{ann}(m) = (${a})`, X, 92, W({ size: 18, c: 'yellow' })); rowC(g, 0.6, `\\mathbb Z m \\cong ${a === 1 ? '0' : `\\mathbb Z/${a}`}`, 1, 'green', 19); return; }
      const q = 1 - at(5); math(g, 'Rm \\cong R/\\mathrm{ann}(m)', X, 34, W({ size: 16, c: 'green', o: at(0) })); math(g, '3 \\cdot 8 = 0', X, 66, W({ c: 'yellow', o: at(1) * q })); math(g, '\\mathbb Z \\cdot 8 \\cong \\mathbb Z/3', X, 90, W({ c: 'yellow', o: at(1) * q })); math(g, 'p(A)v = 0', X, 124, W({ c: 'pink', o: at(2) })); math(g, '\\mathrm{ann}(V) = (\\text{min. pol.})', X - 10, 150, W({ size: 14, c: 'pink', o: at(2) })); rowC(g, 0, 'am = 0,\\ bn = 0 \\Rightarrow ab(m + n) = 0', at(3), 'ink', 16); rowC(g, 1.1, 'r(m + T) = 0 \\Rightarrow srm = 0 \\Rightarrow m \\in T', at(4), 'green', 16); rowC(g, 2.2, '3 \\cdot 2 = 0,\\quad 2 \\cdot 3 = 0,\\quad r \\cdot 5 \\ne 0', at(5), 'red', 16);
    }, fade: [5],
  },
  11.3: {
    title: 'The homomorphisms form a module',
    beats: [
      { say: 'Let $R$ be commutative. Homomorphisms $f, h : M \\to N$ can be added, and multiplied by a scalar: $(rf)(m) = rf(m)$. So they form a module $\\mathrm{Hom}(M, N)$.' },
      { say: 'A map from $\\mathbb Z/4$ to $\\mathbb Z/6$ is fixed by the image $y$ of $1$. But $4 \\cdot 1 = 0$, so $4y = 0$ must hold in $\\mathbb Z/6$. Only $y = 0$ and $y = 3$ do that.' },
      { say: 'In general $my = 0$ in $\\mathbb Z/n$ means that $y$ is a multiple of $n/\\gcd(m, n)$. There are $\\gcd(m, n)$ such $y$. So $\\mathrm{Hom}(\\mathbb Z/m, \\mathbb Z/n) \\cong \\mathbb Z/\\gcd(m, n)$.' },
      { say: 'From $\\mathbb Z$ any $y$ is allowed: $\\mathrm{Hom}(\\mathbb Z, N) \\cong N$. And into $\\mathbb Z$ nothing comes from $\\mathbb Z/m$: $my = 0$ forces $y = 0$.' },
      { say: 'Sums can be split: a map from $A \\oplus B$ is a pair of maps, and a map into $A \\oplus B$ as well.' },
      { say: 'Choose $m$ and $n$. The possible images of $1$ are coloured.' },
    ],
    controls: [slider('m', '$m$', 1, 20, 1, 12), slider('n', '$n$', 2, 20, 1, 18)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, m = end ? v.m : 4, n = end ? v.n : 6, d = gcd(m, n), o = end ? 1 : at(1), gapN = Math.min(34, 356 / Math.max(m, n)), PA = (i) => [200 + gapN * (i - (m - 1) / 2), 40], PB = (i) => [200 + gapN * (i - (n - 1) / 2), 172], r = Math.min(13, gapN * 0.46), sz = r < 10 ? 10.5 : 12.5; if (!end) { const k = at(0) * (1 - at(1)); math(g, 'M', 60, 104, { size: 22, c: 'blue', o: k }); math(g, 'N', 250, 104, { size: 22, c: 'yellow', o: k }); link(g, [76, 98], [236, 98], { bend: 26, gap: 4, c: 'green', w: 3, o: k }); link(g, [76, 110], [236, 110], { bend: -26, gap: 4, c: 'pink', w: 3, o: k }); math(g, 'f', 155, 58, { c: 'green', o: k }); math(g, 'h', 155, 150, { c: 'pink', o: k }); }
      const lit = range(n).filter((y) => (m * y) % n === 0); lit.forEach((y, i) => link(g, PA(1 % m), PB(y), { gap: r + 3, c: HUES[(i + 1) % 7], w: 2, o: o * (end ? 0.8 : clamp(at(1) * 3 - 1 - i)) })); range(m, (i) => node(g, String(i), PA(i), { r, size: sz, o, c: i === 1 % m ? 'blue' : 'soft', fill: i === 1 % m ? 0.5 : 0.12 })); range(n, (y) => { const on = lit.includes(y) && (end || at(1) > 0.6); node(g, String(y), PB(y), { r, size: sz, o, c: on ? 'yellow' : 'soft', fill: on ? 0.5 : 0.12 }); });
      if (end) { rowC(g, 0, `\\mathbb Z/${m} \\to \\mathbb Z/${n}`, 1, 'ink', 17); rowC(g, 1.3, `\\mathrm{Hom} \\cong \\mathbb Z/${d}\\text{: }${d}\\text{ map${d > 1 ? 's' : ''}}`, 1, 'yellow', 18); return; }
      rowC(g, 0, '\\mathrm{Hom}(\\mathbb Z/m, \\mathbb Z/n) \\cong \\mathbb Z/\\gcd(m, n)', at(2), 'yellow', 17); rowC(g, 1.1, '\\mathrm{Hom}(\\mathbb Z, N) \\cong N,\\quad \\mathrm{Hom}(\\mathbb Z/m, \\mathbb Z) = 0', at(3), 'green', 16); rowC(g, 2.2, '\\mathrm{Hom}(A \\oplus B, N) \\cong \\mathrm{Hom}(A, N) \\oplus \\mathrm{Hom}(B, N)', at(4), 'pink', 15);
    },
  },
  11.4: {
    title: 'Modules with a basis',
    beats: [
      { say: 'A basis of $M$ is a set such that each element of $M$ is a combination of it in exactly one way. A module with a basis is called free. $R^n$ is free with basis $e_1, \\dots, e_n$.' },
      { say: 'In $\\mathbb Z^2$ also $(2, 1)$, $(1, 1)$ is a basis: the cells it spans contain no other lattice points. So every point is reached, in one way.' },
      { say: 'But $(2, 0)$, $(0, 1)$ is not: independent, and as many as in a basis, but $(1, 0)$ is not reached. Over $\\mathbb Z$ one can\'t divide by $2$.' },
      { say: 'And $\\{2, 3\\}$ generates $\\mathbb Z$, but no part of it is a basis. $\\{2\\}$ is independent, but no basis contains it. Both work in vector spaces.' },
      { say: 'What free means for maps: for a basis $B$ and any choice of images in $N$ there is exactly one homomorphism with these images: $\\sum r_ib_i \\mapsto \\sum r_in_i$.' },
      { say: 'A free module over a domain has no torsion. The converse fails: $\\mathbb Q$ over $\\mathbb Z$ has no torsion. But any two fractions are dependent, $\\frac ab \\cdot bc = \\frac cd \\cdot ad$, and one alone is not enough.' },
      { say: 'Move two vectors. Do they form a basis of $\\mathbb Z^2$?' },
    ],
    controls: [slider('a', '$u_1$', -3, 3, 1, 2), slider('b', '$u_2$', -3, 3, 1, 1), slider('c', '$v_1$', -3, 3, 1, -1), slider('d', '$v_2$', -3, 3, 1, 1)],
    draw(g, at, v) {
      const end = at(6) > 0, X = 236, bad = at(2) > 0, [a, b, c, d] = end ? [v.a, v.b, v.c, v.d] : bad ? [2, 0, 0, 1] : [1 + at(1), at(1), at(1), 1], D = a * d - b * c, near = (x) => Math.abs(x - Math.round(x)) < 1e-6, on = (x, y) => D && near((x * d - y * c) / D) && near((a * y - b * x) / D), o = end ? 1 : at(0) * (1 - at(5)); if (o > 0) { const P = plane(g, { o, look: (x, y) => (on(x, y) ? { c: 'yellow', r: 5 } : { c: 'soft', r: 3 }) }), out = (t) => Math.max(-4.2, Math.min(4.2, t)); hud(g); if (D) range(3, (i) => range(3, (j) => { const q = [i - 1, j - 1], C = [[0, 0], [1, 0], [1, 1], [0, 1]].map(([s, t]) => [(q[0] + s) * a + (q[1] + t) * c, (q[0] + s) * b + (q[1] + t) * d]); if (C.every(([x, y]) => Math.abs(x) <= 4.2 && Math.abs(y) <= 4.2)) g.poly(C.map((z) => P(...z.map(out))), { c: 'blue', w: 1.5, fill: i === 1 && j === 1 ? 0.3 : 0.06, o }); })); vec(g, P, [a, b], { c: 'blue', o }); vec(g, P, [c, d], { c: 'pink', o }); }
      if (end) { math(g, `u = (${a}, ${b})`, X, 48, W({ c: 'blue', size: 16 })); math(g, `v = (${c}, ${d})`, X, 78, W({ c: 'pink', size: 16 })); math(g, `\\det = ${D}`, X, 116, W({ size: 18, c: 'yellow' })); rowC(g, 0.6, D === 0 ? '\\text{dependent}' : Math.abs(D) === 1 ? '\\text{a basis}' : `\\text{only one point in }${Math.abs(D)}\\text{ is reached}`, 1, Math.abs(D) === 1 ? 'green' : 'red', 18); return; }
      if (at(5)) { const k = at(5); g.line([[24, 110], [212, 110]], { c: 'soft', w: 2, o: k }); [[0, '0'], [1, '\\tfrac14'], [2, '\\tfrac12'], [4, '1'], [6, '\\tfrac32']].forEach(([i, s], j) => { g.dot([34 + 28 * i, 110], { c: HUES[j], r: 5, o: k }); math(g, s, 34 + 28 * i, 134, { size: 15, c: HUES[j], o: k }); }); range(33, (i) => g.line([[34 + (28 * i) / 5.4, 104], [34 + (28 * i) / 5.4, 116]], { c: 'faint', w: 1, o: k })); }
      math(g, '(1, 0),\\ (0, 1)', X, 36, W({ o: at(0) })); math(g, '(2, 1),\\ (1, 1)', X, 66, W({ c: 'green', o: at(1) })); math(g, '(2, 0),\\ (0, 1)', X, 96, W({ c: 'red', o: at(2) })); math(g, '2 \\cdot 2 - 1 \\cdot 3 = 1', X, 132, W({ c: 'pink', o: at(3) })); rowC(g, 0, '\\{2, 3\\}\\text{ generates }\\mathbb Z\\text{ and contains no basis}', at(3), 'pink', 16); rowC(g, 1.1, 'f(\\textstyle\\sum r_ib_i) = \\sum r_in_i', at(4), 'yellow', 17); rowC(g, 2.2, '\\mathbb Q\\text{: no torsion, not free over }\\mathbb Z', at(5), 'red', 16);
    }, fade: [2, 5],
  },
  11.5: {
    title: 'All bases have the same size',
    beats: [
      { say: 'Let $R$ be commutative, not $0$, and let $R^m \\cong R^n$. We show $m = n$. The idea: go down to a field, where we know it.' },
      { say: 'Take a maximal ideal $\\mathfrak m$ of $R$. For any module $M$ the sums of elements $am$ with $a \\in \\mathfrak m$ form a submodule $\\mathfrak mM$.' },
      { say: 'On $M/\\mathfrak mM$ the elements of $\\mathfrak m$ act as $0$. So it is a module over $K = R/\\mathfrak m$, and $K$ is a field: a vector space.' },
      { say: 'For $M = R^n$: $\\mathfrak mM$ consists of the vectors with all entries in $\\mathfrak m$. So $M/\\mathfrak mM = K^n$, of dimension $n$. In the picture $R = \\mathbb Z$ and $\\mathfrak m = (3)$: nine classes.' },
      { say: 'An isomorphism $R^m \\to R^n$ carries $\\mathfrak mR^m$ to $\\mathfrak mR^n$. So $K^m \\cong K^n$, and $m = n$. This number is called the rank.' },
      { say: 'A square matrix $A$ over $\\mathbb Z$ with $\\det A \\ne 0$ gives a sublattice $A\\mathbb Z^n$. It has the index $|\\det A|$: the cell has that area, and holds that many classes.' },
      { say: 'Choose two vectors. The classes have different colours.' },
    ],
    controls: [slider('a', '$u_1$', 1, 4, 1, 2), slider('b', '$u_2$', 0, 3, 1, 1), slider('c', '$v_1$', -2, 1, 1, -1), slider('d', '$v_2$', 1, 4, 1, 2)],
    draw(g, at, v) {
      const end = at(6) > 0, X = 236, lat = end || at(5) > 0, [a, b, c, d] = end ? [v.a, v.b, v.c, v.d] : [2, 1, -1, 2], D = a * d - b * c, o = end ? 1 : at(5) ? at(5) : at(0); let look = () => null; if (lat) { const key = (x, y) => `${mod(Math.round(x * d - y * c), Math.abs(D))},${mod(Math.round(a * y - b * x), Math.abs(D))}`, seen = [key(0, 0)]; range(9, (i) => range(9, (j) => { const k = key(i - 4, j - 4); if (!seen.includes(k)) seen.push(k); })); look = (x, y) => { const i = seen.indexOf(key(x, y)); return { c: i ? HUES[(i + 1) % HUES.length] : 'yellow', r: i ? 4 : 6 }; }; } else if (at(3)) look = (x, y) => { const i = 3 * mod(x, 3) + mod(y, 3); return { c: i ? HUES[(i + 1) % HUES.length] : 'yellow', r: i ? 4 + at(3) : 6 }; }; else if (at(1)) look = (x, y) => (mod(x, 3) || mod(y, 3) ? { c: 'soft', r: 3 } : { c: 'yellow', r: 3 + 3 * at(1) });
      const P = plane(g, { o, look }); if (lat) { g.poly([[0, 0], [a, b], [a + c, b + d], [c, d]].map((q) => P(...q)), { c: 'blue', w: 2, fill: 0.2, o }); vec(g, P, [a, b], { c: 'blue', o }); vec(g, P, [c, d], { c: 'pink', o }); } if (end) { math(g, `A = \\begin{pmatrix} ${a} & ${c} \\\\ ${b} & ${d} \\end{pmatrix}`, X, 66, W({ size: 16 })); rowC(g, 0.6, `|\\det A| = ${Math.abs(D)}\\text{ classes}`, 1, 'yellow', 19); return; }
      math(g, 'R^m \\cong R^n', X, 36, W({ size: 17, o: at(0) })); math(g, '\\mathfrak m M \\subseteq M', X, 68, W({ c: 'yellow', o: at(1) })); math(g, 'K = R/\\mathfrak m\\text{, a field}', X, 100, W({ c: 'green', o: at(2) })); math(g, 'R^n/\\mathfrak mR^n = K^n', X, 132, W({ c: 'pink', o: at(3) })); rowC(g, 0, 'M/\\mathfrak mM\\text{ is a vector space over }K', at(2), 'green', 16); rowC(g, 1.1, 'K^m \\cong K^n \\Rightarrow m = n', at(4), 'yellow', 17); rowC(g, 2.2, '[\\mathbb Z^n : A\\mathbb Z^n] = |\\det A|', at(5), 'blue', 17);
    }, fade: [5],
  },
  11.6: {
    title: 'Exact sequences',
    beats: [
      { say: 'A chain of maps $A \\to B \\to C$ is exact at $B$ if what comes in is exactly what is sent to $0$: image $=$ kernel.' },
      { say: 'A short exact sequence $0 \\to A \\xrightarrow{f} B \\xrightarrow{h} C \\to 0$: $f$ is one-to-one, $h$ is onto, $f(A) = \\ker h$. So $C \\cong B/A$, and for finite modules $|B| = |A||C|$.' },
      { say: '$A$ and $C$ do not fix $B$. Between $\\mathbb Z/2$ and $\\mathbb Z/2$ there can be $\\mathbb Z/2 \\oplus \\mathbb Z/2$, but also $\\mathbb Z/4$.' },
      { say: 'The sequence splits if there is $s : C \\to B$ with $hs = 1$. Then $B = f(A) \\oplus s(C)$: write $b = (b - sh(b)) + sh(b)$. The first part lies in $\\ker h = f(A)$. If $s(c) \\in \\ker h$, then $c = hs(c) = 0$.' },
      { say: 'It is enough to have $t : B \\to A$ with $tf = 1$, too. Then $B = f(A) \\oplus \\ker t$, by $b = ft(b) + (b - ft(b))$.' },
      { say: 'In $0 \\to \\mathbb Z/2 \\to \\mathbb Z/4 \\to \\mathbb Z/2 \\to 0$ there is no $s$: $s(1)$ would have order $2$, so $s(1) = 2$. But $h(2) = 0$.' },
      { say: 'Choose $a$ and $c$: $0 \\to \\mathbb Z/a \\to \\mathbb Z/ac \\to \\mathbb Z/c \\to 0$. When does it split?' },
    ],
    controls: [slider('a', '$a$', 2, 9, 1, 3), slider('c', '$c$', 2, 9, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const { a, c } = v, ok = gcd(a, c) === 1; shortEx(g, [`\\mathbb Z/${a}`, `\\mathbb Z/${a * c}`, `\\mathbb Z/${c}`], 60, { size: 19 }); link(g, [306, 78], [214, 78], { bend: 26, c: ok ? 'green' : 'red', w: 3, dash: ok ? undefined : [6, 5] }); math(g, 's', 260, 112, { c: ok ? 'green' : 'red', size: 18 }); math(g, `\\gcd(${a}, ${c}) = ${gcd(a, c)}`, 200, 150, { size: 18 }); rowC(g, 0.6, ok ? `\\text{splits: }\\mathbb Z/${a * c} \\cong \\mathbb Z/${a} \\oplus \\mathbb Z/${c}` : '\\text{does not split}', 1, ok ? 'green' : 'red', 18); return; }
      const blob = (x, w, c, o, inner, ic) => { g.poly(range(40, (i) => [x + w * Math.cos((i * Math.PI) / 20), 124 + 62 * Math.sin((i * Math.PI) / 20)]), { c, w: 2, fill: 0.08, o }); if (inner) g.poly(range(40, (i) => [x + w * 0.7 * Math.cos((i * Math.PI) / 20), 138 + 36 * Math.sin((i * Math.PI) / 20)]), { c: ic, w: 2, fill: 0.3, o }); }; const o = at(0) * (at(2) ? 1 - at(2) : 1); if (o > 0) { blob(70, 38, 'blue', o); blob(200, 48, 'ink', o, true, 'yellow'); blob(330, 34, 'green', o); g.line([[70, 62], [196, 102]], { c: 'blue', w: 1.5, o }); g.line([[70, 186], [196, 174]], { c: 'blue', w: 1.5, o }); g.line([[204, 102], [330, 124]], { c: 'yellow', w: 1.5, o }); g.line([[204, 174], [330, 124]], { c: 'yellow', w: 1.5, o }); g.dot([330, 124], { c: 'yellow', r: 5, o }); math(g, 'A', 70, 124, { size: 18, c: 'blue', o }); math(g, 'B', 200, 76, { size: 18, o }); math(g, 'C', 330, 90, { size: 18, c: 'green', o }); math(g, '0', 330, 142, { size: 14, c: 'yellow', o }); math(g, 'f(A)', 200, 138, { size: 16, c: 'yellow', o: o * at(1) }); }
      if (at(1)) shortEx(g, ['A', 'B', 'C'], 24, { o: at(1), maps: [null, null].map((_, i) => ['f', 'h'][i]) }); if (at(2)) { const k = at(2); shortEx(g, ['\\mathbb Z/2', '\\mathbb Z/2 \\oplus \\mathbb Z/2', '\\mathbb Z/2'], 74, { o: k }); shortEx(g, ['\\mathbb Z/2', '\\mathbb Z/4', '\\mathbb Z/2'], 118, { o: k }); if (at(3)) { link(g, [312, 32], [204, 32], { bend: 10, gap: 10, c: 'green', w: 2.5, o: at(3) }); math(g, 's', 258, 52, { size: 13, c: 'green', o: at(3) }); } if (at(4)) { link(g, [196, 32], [90, 32], { bend: 10, gap: 10, c: 'pink', w: 2.5, o: at(4) }); math(g, 't', 143, 52, { size: 13, c: 'pink', o: at(4) }); } if (at(5)) { link(g, [312, 130], [204, 130], { bend: 14, gap: 10, c: 'red', w: 2.5, o: at(5), dash: [6, 5] }); math(g, 's(1) = 2 \\mapsto 0', 262, 162, { size: 14, c: 'red', o: at(5) }); } }
      rowC(g, 0, at(3) ? 'b = (b - sh(b)) + sh(b)' : 'f(A) = \\ker h,\\quad C \\cong B/A,\\quad |B| = |A||C|', at(3) || at(1), at(3) ? 'green' : 'yellow', 17); rowC(g, 1.1, 'b = ft(b) + (b - ft(b))', at(4), 'pink', 17); rowC(g, 2.2, '\\mathbb Z/4 \\not\\cong \\mathbb Z/2 \\oplus \\mathbb Z/2\\text{: does not split}', at(5), 'red', 16);
    }, fade: [2],
  },
  11.7: {
    title: 'Projective modules',
    beats: [
      { say: 'Let $h : B \\to C$ be onto and $C$ free with basis $c_i$. Choose $b_i$ with $h(b_i) = c_i$. Then $s(c_i) = b_i$ gives a homomorphism with $hs = 1$. So every sequence that ends in a free module splits.' },
      { say: 'A module $P$ is called projective if maps out of it can be lifted: for $h : B \\to C$ onto and $f : P \\to C$ there is $\\tilde f : P \\to B$ with $h\\tilde f = f$. Free modules are projective: lift the images of a basis.' },
      { say: 'Theorem: $P$ is projective exactly when it is a direct summand of a free module. Let $P$ be projective. Take a free $L$ with $h : L \\to P$ onto, for example with one basis element for each $p \\in P$.' },
      { say: 'Lift the identity $P \\to P$ to $s : P \\to L$. Then $hs = 1$, so $L = \\ker h \\oplus s(P)$. $P$ is a summand.' },
      { say: 'Conversely let $P \\oplus Q = L$ be free. Extend $f : P \\to C$ to $L$ by $0$ on $Q$. Lift this map to $L \\to B$, and restrict it to $P$.' },
      { say: 'Projective need not be free: $\\mathbb Z/6 = \\{0, 3\\} \\oplus \\{0, 2, 4\\}$ over the ring $\\mathbb Z/6$. $\\{0, 3\\}$ is projective, but too small to be free. Over $\\mathbb Z$ torsion is never projective.' },
      { say: 'Choose $n$ and a divisor $d$: is $\\mathbb Z/d$ projective over $\\mathbb Z/n$?' },
    ],
    controls: [slider('n', '$n$', 4, 60, 1, 12), slider('d', 'divisor', 1, 6, 1, 2, (k) => `no. ${k}`)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const n = v.n, D = range(n, (i) => i + 1).filter((d) => n % d === 0 && d > 1 && d < n); if (!D.length) { math(g, `n = ${n}`, 200, 70, { size: 20 }); rowC(g, 0.6, `${n}\\text{ is prime: a field, every module is free}`, 1, 'green', 16); return; } const d = D[Math.min(v.d, D.length) - 1], e = n / d, ok = gcd(d, e) === 1; math(g, `n = ${d} \\cdot ${e}`, 200, 40, { size: 19 }); range(n, (i) => g.rect(200 - n * 2.9 + i * 5.8, 80, 4.6, 22, { c: i < d ? 'yellow' : 'soft', w: 0, fill: i < d ? 0.8 : 0.3 })); math(g, `\\mathbb Z/${n}`, 200, 126, { size: 16 }); math(g, `\\gcd(${d}, ${e}) = ${gcd(d, e)}`, 200, 160, { size: 18, c: ok ? 'green' : 'red' }); rowC(g, 0.6, ok ? `\\mathbb Z/${d}\\text{ is projective, not free}` : `\\mathbb Z/${d}\\text{ is not projective}`, 1, ok ? 'green' : 'red', 18); return; }
      if (at(5)) { const o = at(5), c = [112, 104], p = ring(6, 70, c); p.forEach((q, i) => { const k = mod(-i, 6); node(g, String(k), q, { r: 15, c: k === 0 ? 'ink' : k === 3 ? 'yellow' : k % 2 === 0 ? 'blue' : 'soft', fill: k === 1 || k === 5 ? 0.1 : 0.5, o }); }); math(g, '\\{0, 3\\}\\text{: projective}', 232, 80, W({ c: 'yellow', o })); math(g, '\\{0, 2, 4\\}\\text{: projective}', 232, 112, W({ c: 'blue', o })); rowC(g, 0.6, '\\text{a free module over }\\mathbb Z/6\\text{ has }6^k\\text{ elements}', o, 'yellow', 16); return; }
      const second = at(2) > 0, o1 = at(0) * (1 - at(1)), o2 = at(1) * (1 - at(2)); if (o1 > 0) { math(g, 'B', 90, 150, { size: 20, o: o1 }); math(g, 'C', 310, 150, { size: 20, c: 'yellow', o: o1 }); link(g, [104, 156], [296, 156], { c: 'soft', w: 3, o: o1, gap: 4 }); math(g, 'h', 200, 172, { c: 'soft', o: o1 }); link(g, [296, 142], [104, 142], { c: 'green', w: 3, bend: -22, o: o1, gap: 4 }); math(g, 's', 200, 112, { size: 16, c: 'green', o: o1 }); [0, 1, 2].forEach((i) => { g.dot([310, 40 + 26 * i], { c: HUES[i], r: 6, o: o1 }); g.dot([90, 40 + 26 * i], { c: HUES[i], r: 6, o: o1 }); math(g, `c_${i + 1}`, 330, 40 + 26 * i, { size: 14, c: HUES[i], o: o1 }); math(g, `b_${i + 1}`, 70, 40 + 26 * i, { size: 14, c: HUES[i], o: o1 }); link(g, [310, 40 + 26 * i], [90, 40 + 26 * i], { gap: 10, c: HUES[i], w: 1.5, o: o1, upto: clamp(at(0) * 4 - 1 - i) }); }); }
      const tri = (P, B, C, f, l, h, o, lift) => { math(g, P, 290, 36, { size: 20, c: 'yellow', o }); math(g, B, 110, 160, { size: 20, o }); math(g, C, 290, 160, { size: 20, o }); link(g, [290, 50], [290, 146], { gap: 2, c: 'yellow', w: 3, o }); link(g, [126, 160], [274, 160], { gap: 2, c: 'soft', w: 3, o }); math(g, f, 306, 98, { c: 'yellow', o }); math(g, h, 200, 176, { c: 'soft', o }); link(g, [276, 44], [122, 148], { gap: 2, c: 'green', w: 3, o: o * clamp(lift * 2 - 1), dash: [7, 5] }); math(g, l, 180, 84, { size: 17, c: 'green', o: o * clamp(lift * 2 - 1) }); }; if (o2 > 0) tri('P', 'B', 'C', 'f', '\\tilde f', 'h', o2, at(1)); if (second && !at(4)) tri('P', 'L', 'P', '1', 's', 'h', at(2), at(3)); if (at(4)) tri('P \\oplus Q', 'B', 'C', 'f, 0', '\\text{lift}', 'h', at(4), at(4)); rowC(g, 0, '\\text{ends in a free module} \\Rightarrow \\text{splits}', at(0), 'ink', 16); rowC(g, 1.1, '\\text{projective} \\Rightarrow L = \\ker h \\oplus s(P)', at(3), 'green', 16); rowC(g, 2.2, 'P \\oplus Q\\text{ free} \\Rightarrow P\\text{ projective}', at(4), 'pink', 16);
    }, fade: [4, 5],
  },
};
void lerp; void word;
