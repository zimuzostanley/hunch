// Chapter 15, fourth part: quintics, loops of coefficients, reduction modulo primes, the fundamental theorem of algebra, two applications.
import { HUES, clamp, gcd, hud, link, mod, node, pt, range, ring, rowC, slider } from './lib.js';
import { combo, floorsUp, say } from './l13.js';
import { plane } from './l14.js';
import { Phi, facs } from './l15.js';
import { curve, rootsReal } from './l15b.js';
const poly = (c, x = 'x') => combo(c.map((a, i) => [a, i ? (i > 1 ? `${x}^${i}` : x) : '']).reverse()), cir = (O, R, n, k) => pt(O, R, 90 - (360 * k) / n), isP = (n) => n > 1 && facs(n).length === 1 && facs(n)[0][1] === 1, PRIMES = range(700, (i) => i + 2).filter(isP);

// ---------- Factor degrees modulo a prime, by repeated Frobenius
const trim = (a) => { while (a.length && !a.at(-1)) a.pop(); return a; }, inv = (a, p) => { let x = 1; for (let k = p - 2, b = a; k; k >>= 1) { if (k & 1) x = (x * b) % p; b = (b * b) % p; } return x; }, rem = (a, b, p) => { a = [...a]; const k = inv(b.at(-1), p); while (trim(a).length >= b.length) { const c = (a.at(-1) * k) % p, s = a.length - b.length; b.forEach((y, i) => { a[i + s] = mod(a[i + s] - c * y, p); }); } return a; }, quo = (a, b, p) => { a = [...a]; const q = [], k = inv(b.at(-1), p); for (let s = a.length - b.length; s >= 0; s--) { const c = (a[s + b.length - 1] * k) % p; q[s] = c; b.forEach((y, i) => { a[i + s] = mod(a[i + s] - c * y, p); }); } return trim(q); }, mul = (a, b, p) => { const c = Array(Math.max(0, a.length + b.length - 1)).fill(0); a.forEach((x, i) => b.forEach((y, j) => { c[i + j] = (c[i + j] + x * y) % p; })); return trim(c); }, hcf = (a, b, p) => { while (b.length) [a, b] = [b, rem(a, b, p)]; return a; };
const seen = {};
/** Degrees of the irreducible factors of an integer polynomial modulo p, largest first; null when p divides the discriminant. */
export const type = (f, p) => { const key = `${f}|${p}`; if (key in seen) return seen[key]; let g = trim(f.map((x) => mod(x, p))); const out = [], d1 = trim(g.map((x, i) => (x * i) % p).slice(1)); if (!d1.length || hcf(g, d1, p).length > 1) return (seen[key] = null); let h = rem([0, 1], g, p); for (let d = 1; g.length > 1; d++) { if (2 * d >= g.length) { out.push(g.length - 1); break; } let x = [1], b = rem(h, g, p); for (let k = p; k; k >>= 1) { if (k & 1) x = rem(mul(x, b, p), g, p); b = rem(mul(b, b, p), g, p); } h = x; const m = [...h]; while (m.length < 2) m.push(0); m[1] = mod(m[1] - 1, p); const k = hcf(g, trim(m), p); if (k.length > 1) { range((k.length - 1) / d, () => out.push(d)); g = quo(g, k, p); } } return (seen[key] = out.sort((a, b) => b - a)); };
const EX = [['S_3', [-2, 0, 0, 1], { 3: 1 / 3, '2,1': 1 / 2, '1,1,1': 1 / 6 }], ['A_3', [1, -3, 0, 1], { 3: 2 / 3, '1,1,1': 1 / 3 }], ['D_4', [-2, 0, 0, 0, 1], { 4: 1 / 4, '2,2': 3 / 8, '2,1,1': 1 / 4, '1,1,1,1': 1 / 8 }], ['A_4', [12, 8, 0, 0, 1], { '3,1': 2 / 3, '2,2': 1 / 4, '1,1,1,1': 1 / 12 }], ['S_5', [-1, -1, 0, 0, 0, 1], { 5: 1 / 5, '4,1': 1 / 4, '3,2': 1 / 6, '3,1,1': 1 / 6, '2,2,1': 1 / 8, '2,1,1,1': 1 / 12, '1,1,1,1,1': 1 / 120 }]], counts = {};
/** How often each type occurs among the first N primes; kept, because it is asked for in every frame. */
const count = (e, N) => (counts[`${e},${N}`] ??= (() => { const c = {}; let n = 0; for (const p of PRIMES.slice(0, N)) { const t = type(EX[e][1], p); if (!t) continue; n++; c[t] = (c[t] ?? 0) + 1; } return [c, n]; })());
/** Cycles of the given lengths, drawn side by side. */
const cycles = (g, t, { x = 200, y = 96, o = 1, w = 340, most = 99 } = {}) => { const R = t.map((l) => (l < 2 ? 0 : 13 + 6 * l)), tot = R.reduce((s, r) => s + 2 * r + 38, 0), k = Math.min(1, w / tot, most / Math.max(...R, 1)); let X = x - (tot * k) / 2; t.forEach((l, i) => { const c = [X + ((2 * R[i] + 38) * k) / 2, y], P = range(l, (j) => cir(c, R[i] * k, l, j)); if (l > 1) range(l, (j) => link(g, P[j], P[(j + 1) % l], { gap: 9, bend: l === 2 ? 9 : 4, c: HUES[i % 6], w: 2.5, o })); P.forEach((p) => g.dot(p, { c: HUES[i % 6], r: 8 * Math.max(0.7, k), o })); X += (2 * R[i] + 38) * k; }); };

// ---------- Roots of x^3 - 3x - c along loops of c
const cm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cd = (a, b) => { const n = b[0] ** 2 + b[1] ** 2; return [(a[0] * b[0] + a[1] * b[1]) / n, (a[1] * b[0] - a[0] * b[1]) / n]; }, LOOP = { A: (t) => [2 - 2 * Math.cos(2 * Math.PI * t), -2 * Math.sin(2 * Math.PI * t)], B: (t) => [2 * Math.cos(2 * Math.PI * t) - 2, 2 * Math.sin(2 * Math.PI * t)] }, WORDS = [[['A', 1]], [['B', 1]], [['A', 1], ['B', 1]], [['A', 1], ['B', 1], ['A', -1], ['B', -1]]], films3 = [];
const path = (w) => (films3[w] ??= (() => { const M = 96, out = []; let z = [[Math.sqrt(3), 0], [0, 0], [-Math.sqrt(3), 0]]; for (const [l, s] of WORDS[w]) for (let i = 0; i <= M; i++) { const c = LOOP[l](s > 0 ? i / M : 1 - i / M); z = z.map((x) => { for (let k = 0; k < 6; k++) { const x2 = cm(x, x), f = [cm(x2, x)[0] - 3 * x[0] - c[0], cm(x2, x)[1] - 3 * x[1] - c[1]], d = [3 * x2[0] - 3, 3 * x2[1]]; const q = cd(f, d); x = [x[0] - q[0], x[1] - q[1]]; } return x; }); out.push([c, z]); } return out; })());

export default {
  '15.20': {
    title: 'A quintic without a formula',
    beats: [
      { say: 'Take $f = x^5 - 4x + 2$. It is irreducible by Eisenstein with $p = 2$. How many real roots has it? $f\' = 5x^4 - 4$ is $0$ at two points only: one hill and one valley.' },
      { say: 'On the hill $f > 0$, in the valley $f < 0$. So the curve crosses the axis three times. $f$ has three real roots, and two roots that are not real.' },
      { say: 'Complex conjugation is an automorphism of the splitting field. It fixes the three real roots and swaps the other two. So the group $G$ contains a transposition.' },
      { say: '$[\\mathbb Q(\\alpha) : \\mathbb Q] = 5$, so $5$ divides $|G|$. By Cauchy $G$ has an element of order $5$. In $S_5$ this must be a $5$-cycle.' },
      { say: 'A transposition and a $p$-cycle generate $S_p$ for prime $p$ (chapter 2). So $G = S_5$. It is not solvable. So the roots of $f$ cannot be written with radicals.' },
      { say: 'The same works for every prime $p$: irreducible of degree $p$ with exactly $p - 2$ real roots gives $S_p$. The roots do exist, and one can calculate them as exactly as one likes. Only this kind of formula is missing.' },
      { say: 'Choose $x^5 - ax + b$. Count the real roots.' },
    ],
    controls: [slider('a', '$a$', -4, 12, 1, 6), slider('b', '$b$', -10, 10, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b] = end ? [v.a, v.b] : [4, 2], f = (x) => x ** 5 - a * x + b, R = rootsReal(f, -3, 3, 601), O = end ? [200, 104] : [116, 104], sx = end ? 62 : 48, sy = end ? 6 : 11; g.line([[O[0] - (end ? 180 : 100), O[1]], [O[0] + (end ? 180 : 100), O[1]]], { c: 'soft', w: 2 }); curve(g, f, { x0: -2.6, x1: 2.6, sx, sy, O }); R.forEach((x) => g.dot([O[0] + sx * x, O[1]], { c: 'yellow', r: 6.5, o: end ? 1 : at(1) }));
      if (end) { const e = [2, 3, 5, 7].find((p) => a % p === 0 && b % p === 0 && b % (p * p)), s = poly([b, -a, 0, 0, 0, 1]); rowC(g, 0, `${s}\\text{: }${R.length}\\text{ real root${R.length > 1 ? 's' : ''}}`, 1, 'yellow', 18); rowC(g, 1.3, b && e ? (R.length === 3 ? `\\text{Eisenstein with }${e}\\text{: group }S_5` : `\\text{Eisenstein with }${e}\\text{, but this rule needs }3\\text{ real roots}`) : '\\text{Eisenstein does not decide this one}', 1, b && e && R.length === 3 ? 'green' : 'soft', 16); return; }
      const h = 0.8 ** 0.5; [-1, 1].forEach((s) => g.dot([O[0] + sx * s * h ** 1, O[1] - sy * f(s * h)], { c: 'pink', r: 5, o: at(0) * (1 - at(1)) })); say(g, 'x^5 - 4x + 2', 116, 194, 1, 'blue', 17);
      const P = [[262, 34], [306, 34], [350, 34], [284, 82], [330, 82]], q = at(2); P.forEach((p, i) => g.dot(p, { c: i < 3 ? 'yellow' : 'pink', r: 9, o: q })); link(g, P[3], P[4], { gap: 12, bend: 9, c: 'pink', o: q }); link(g, P[4], P[3], { gap: 12, bend: 9, c: 'pink', o: q }); say(g, '\\text{a transposition}', 306, 110, q, 'pink', 15); say(g, '5 \\;\\big|\\; |G|\\text{: a }5\\text{-cycle}', 306, 146, at(3), 'green', 16); say(g, 'G = S_5', 306, 182, at(4), 'yellow', 21); rowC(g, 0, 'S_5\\text{ is not solvable: no radicals}', at(4), 'red', 18); rowC(g, 1.4, '\\text{degree }p\\text{, }p - 2\\text{ real roots} \\;\\Rightarrow\\; S_p', at(5), 'ink', 16);
    },
  },
  15.21: {
    title: 'Roots that trade places',
    beats: [
      { say: 'The general equation of degree $n$ has variables as coefficients. Its group is $S_n$ (lesson 14.18). So for $n \\ge 5$ no formula with radicals fits all equations. This can be seen directly.' },
      { say: 'Left: the coefficient $c$ in $x^3 - 3x - c$, a complex number. Right: the three roots. Let $c$ run round loop $A$ and come back. The roots are the same three numbers again, but two of them have changed places.' },
      { say: 'Loop $B$ round the other red point swaps two others. With such loops every permutation of the roots occurs.' },
      { say: 'Suppose a formula has the form $\\sqrt[k]{h(c)}$. After a loop $h(c)$ is back. The radical comes back too, but perhaps with a factor: a $k$th root of unity.' },
      { say: 'Now go $A$, then $B$, then $A$ backwards, then $B$ backwards. All these factors cancel, so every such radical has its old value. But the roots have moved: a $3$-cycle. So one level of radicals is not enough here.' },
      { say: 'Radicals inside radicals? Take commutators of commutators. In $S_3$ and $S_4$ they soon give only $e$. But in $S_5$ the group $A_5$ is its own commutator group. At every depth some loop still moves the roots.' },
      { say: 'Choose a path and move along it.' },
    ],
    controls: [slider('w', 'path', 0, 3, 1, 3, (i) => ['A', 'B', 'AB', '[A, B]'][Math.round(i)]), slider('t', 'progress', 0, 100, 1, 40, (x) => `${Math.round(x)} %`)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, w = end ? v.w : at(4) > 0 ? 3 : at(2) > 0 ? 1 : 0, t = end ? v.t / 100 : at(4) > 0 ? at(4) : at(2) > 0 ? at(2) : at(1), F = path(w), k = Math.round((F.length - 1) * t), O = [96, 100], Q = [296, 100], s = 19, u = 36, C = ([x, y]) => [O[0] + s * x, O[1] - s * y], Z = ([x, y]) => [Q[0] + u * x, Q[1] - u * y]; plane(g, O, 88); plane(g, Q, 88); g.line(range(33, (i) => C(LOOP.A(i / 32))), { c: 'faint', w: 2 }); g.line(range(33, (i) => C(LOOP.B(i / 32))), { c: 'faint', w: 2 }); say(g, 'A', 136, 48, 1, 'soft', 16); say(g, 'B', 56, 48, 1, 'soft', 16); [2, -2].forEach((x) => g.dot(C([x, 0]), { c: 'red', r: 5 })); [0, 1, 2].forEach((i) => { const L = []; for (let j = 0; j < k; j += 6) L.push(Z(F[j][1][i])); L.push(Z(F[k][1][i])); if (L.length > 1) g.line(L, { c: HUES[i], w: 2, o: 0.55 }); }); F[0][1].forEach((z, i) => g.dot(Z(z), { c: HUES[i], r: 11, ring: true, w: 2 })); F[k][1].forEach((z, i) => g.dot(Z(z), { c: HUES[i], r: 7 })); g.dot(C(F[k][0]), { c: 'green', r: 7 }); say(g, 'c', 24, 24, 1, 'green', 18); say(g, '\\text{roots}', 226, 24, 1, 'ink', 15);
      if (end) { rowC(g, 0.6, t === 1 ? ['\\text{two roots have changed places}', '\\text{two other roots have changed places}', '\\text{a }3\\text{-cycle}', '\\text{radicals are back, the roots are not}'][w] : `x^3 - 3x - c`, 1, 'yellow', 18); return; }
      rowC(g, 0, '\\text{general equation: group }S_n', at(0) * (1 - at(1)), 'yellow', 17); rowC(g, 0, 'c\\text{ comes back, two roots are swapped}', at(1) * (1 - at(3)), 'yellow', 17); rowC(g, 0, '\\sqrt[k]{h(c)} \\;\\to\\; \\zeta\\,\\sqrt[k]{h(c)}', at(3) * (1 - at(4)), 'pink', 17); rowC(g, 0, 'A\\,B\\,A^{-1}B^{-1}\\text{: factors cancel, roots still move}', at(4), 'green', 16); rowC(g, 1.4, "A_5' = A_5\\text{: at every depth something moves}", at(5), 'red', 16);
    }, fade: [2, 4],
  },
  15.22: {
    title: 'Which quintics are solvable?',
    beats: [
      { say: 'Let $f$ be irreducible of prime degree $p$, with a solvable group $G \\subseteq S_p$. Then $G$ is transitive: it moves each root to each other. What can $G$ look like?' },
      { say: 'Let $N$ be the last subgroup in the derived series that is not $\\{e\\}$. It is abelian and normal in $G$. The orbits of a normal subgroup all have the same size, and it divides $p$. So $N$ is transitive too.' },
      { say: 'In an abelian transitive group only $e$ fixes a point: if $h$ fixes $x$, it fixes every $g(x)$. So $|N| = p$, and $N$ is generated by a $p$-cycle. Number the roots so that it is $t(x) = x + 1$.' },
      { say: 'Let $g \\in G$. Then $gtg^{-1} = t^c$ for some $c$, as $N$ is normal. So $g(x + 1) = g(x) + c$. With $b = g(0)$ this gives $g(x) = cx + b$. So $G$ lies in the affine group modulo $p$.' },
      { say: 'So for $p = 5$ the solvable groups are $C_5$, $D_5$ and the group $F_{20}$ of all $20$ affine maps. $x^5 - 2$ has $F_{20}$. All other irreducible quintics have $A_5$ or $S_5$.' },
      { say: 'An affine map that fixes two points is the identity. So any two roots generate the splitting field. If two roots are real, all are. So a solvable irreducible equation of odd prime degree has $1$ or $p$ real roots.' },
      { say: 'Choose $p$ and the map $x \\mapsto cx + b$.' },
    ],
    controls: [slider('p', '$p$', 0, 2, 1, 0, (i) => String([5, 7, 11][Math.round(i)])), slider('c', '$c$', 1, 10, 1, 2), slider('b', '$b$', 0, 10, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [5, 7, 11][v.p] : 5, bad = end && v.c % p === 0, aff = at(3) > 0.5, c = end ? v.c % p : aff ? 2 : 1, b = end ? v.b % p : aff ? 0 : 1, O = [104, 104], o = end ? 1 : aff ? clamp(2 * at(3) - 1) : at(2) * clamp(1 - 2 * at(3)); if (!bad) range(p, (x) => { const y = (c * x + b) % p; if (y !== x) link(g, cir(O, 74, p, x), cir(O, 74, p, y), { gap: 15, bend: 8, c: HUES[x % 6], w: 2.5, o }); }); range(p, (x) => node(g, end || at(2) > 0.5 ? String(x) : `\\alpha_${x + 1}`, cir(O, 74, p, x), { r: 14, size: 15, c: 'yellow' }));
      if (end) { const fix = bad ? 0 : range(p).filter((x) => (c * x + b) % p === x).length; let k = 1, X = c, B = b; while (!bad && !(X === 1 && B === 0)) { B = (c * B + b) % p; X = (X * c) % p; k++; } say(g, bad ? 'c = 0' : `x \\mapsto ${c === 1 ? '' : c}x${b ? ` + ${b}` : ''}`, 306, 50, 1, 'ink', 20); say(g, bad ? '\\text{not allowed}' : `\\text{order }${k}`, 306, 96, 1, bad ? 'red' : 'yellow', 18); if (!bad) say(g, `\\text{fixes }${fix}\\text{ point${fix === 1 ? '' : 's'}}`, 306, 140, 1, 'green', 18); rowC(g, 0.6, `|\\text{affine group}| = ${p} \\cdot ${p - 1} = ${p * (p - 1)}`, 1, 'ink', 18); return; }
      say(g, 'G \\subseteq S_p\\text{ transitive}', 306, 26, at(0), 'ink', 16); say(g, 'N\\text{ abelian, normal}', 306, 58, at(1), 'pink', 16); say(g, 't(x) = x + 1', 306, 90, at(2), 'yellow', 17); say(g, 'g\\,t\\,g^{-1} = t^c', 306, 124, at(3), 'blue', 17); say(g, 'g(x) = cx + b', 306, 158, at(3), 'green', 18); rowC(g, 0, 'p = 5:\\quad C_5,\\; D_5,\\; F_{20}', at(4), 'yellow', 18); rowC(g, 1.4, '\\text{two fixed roots fix everything}', at(5), 'pink', 17);
    },
  },
  15.23: {
    title: 'Cycle types from primes',
    beats: [
      { say: 'Which group has $x^5 - x - 1$? Factor modulo primes. Dedekind: if $f \\in \\mathbb Z[x]$ is monic (leading coefficient $1$) and $p \\nmid D$, then the factor degrees modulo $p$ are the cycle lengths of some $\\sigma \\in G$.' },
      { say: 'Modulo $2$: $x^5 - x - 1 \\equiv (x^2 + x + 1)(x^3 + x^2 + 1)$. So $G$ contains some $\\sigma$ with cycles of length $3$ and $2$.' },
      { say: 'Modulo $5$: this is $x^5 - x - a$ with $a = 1$, irreducible (Artin-Schreier). So $f$ is irreducible over $\\mathbb Q$ too, and $G$ contains a $5$-cycle.' },
      { say: 'Now combine. $\\sigma^3$ is a transposition: the $3$-cycle is gone. A transposition and a $5$-cycle generate $S_5$. So $G = S_5$, from two primes only.' },
      { say: 'The condition on $p$ matters. The discriminant is $2869 = 19 \\cdot 151$. Modulo $19$ there is a multiple root, and the degrees say nothing.' },
      { say: 'Choose a polynomial and a prime.' },
    ],
    controls: [slider('e', 'polynomial', 0, 4, 1, 4, (i) => String(Math.round(i) + 1)),slider('p', '$p$', 0, 24, 1, 2, (i) => String(PRIMES[Math.round(i)]))],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const [G, f] = EX[v.e], p = PRIMES[v.p], t = type(f, p); say(g, poly(f), 200, 24, 1, 'ink', 20); if (t) cycles(g, t, { y: 112 }); else say(g, '\\text{multiple root}', 200, 112, 1, 'red', 20); rowC(g, 0, t ? `\\text{modulo }${p}\\text{: degrees }${t.join(', ')}` : `${p}\\text{ divides the discriminant}`, 1, t ? 'yellow' : 'red', 18); rowC(g, 1.4, `\\text{the group is }${G}`, 1, 'soft', 16); return; }
      const o3 = at(3), k = 1 - o3; say(g, 'x^5 - x - 1', 200, 20, at(0), 'ink', 20); cycles(g, [3, 2], { x: 105, y: 86, o: at(1) * k, w: 180 }); say(g, 'p = 2:\\; 3 + 2', 105, 146, at(1), 'yellow', 17); cycles(g, [5], { x: 300, y: 86, o: at(2), w: 180 }); say(g, 'p = 5:\\; 5', 300, 146, at(2), 'yellow', 17); if (o3 > 0) cycles(g, [2, 1, 1, 1], { x: 105, y: 86, o: o3, w: 180 }); say(g, '\\sigma^3', 26, 50, o3, 'green', 18); say(g, '\\text{the prime is no divisor of the discriminant}', 200, 184, at(0) * (1 - at(4)), 'soft', 14); say(g, 'D = 2869 = 19 \\cdot 151', 200, 184, at(4), 'red', 16); rowC(g, 0.4, '(1\\,2)\\text{ and a }5\\text{-cycle generate }S_5', o3, 'green', 18);
    },
  },
  15.24: {
    title: "Why Dedekind's theorem holds",
    beats: [
      { say: 'Let $\\alpha_1, \\dots, \\alpha_n$ be the roots of $f$ and $A = \\mathbb Z[\\alpha_1, \\dots, \\alpha_n]$. Take a maximal ideal $P$ of $A$ that contains $p$. Then $E = A/P$ is a finite field, generated by the images $\\bar\\alpha_i$.' },
      { say: '$p$ does not divide $D = \\prod(\\alpha_i - \\alpha_j)^2$. So $D \\notin P$, and the $\\bar\\alpha_i$ are still different. They are the roots of $f$ modulo $p$. So permuting the $\\alpha_i$ or the $\\bar\\alpha_i$ is the same.' },
      { say: 'Let $H$ be the set of all $\\sigma \\in G$ with $\\sigma(P) = P$. Each of them gives an automorphism of $E = A/P$. We show that one of them gives the Frobenius map $x \\mapsto x^p$.' },
      { say: 'The other ideals $\\sigma(P)$ are maximal too. By the Chinese remainder theorem there is some $a \\in A$ whose image generates $E$, and which lies in all $\\sigma(P) \\ne P$.' },
      { say: 'Look at $\\prod_{\\sigma \\in G}(x - \\sigma a)$. Its coefficients are integers. So modulo $P$ with $\\bar a$ also $\\bar a^p$ is a root. So $\\bar a^p$ is the image of some $\\sigma(a)$, and it is not $0$.' },
      { say: 'If $\\sigma \\notin H$, then $a \\in \\sigma^{-1}(P)$, so $\\sigma(a) \\in P$ has the image $0$. So $\\sigma \\in H$, and on $E$ it is the Frobenius map. Its cycles on the $\\bar\\alpha_i$ belong to the factors modulo $p$ (chapter 13).' },
      { say: 'Choose a polynomial and a prime. The arrows show the Frobenius map on the roots modulo $p$.' },
    ],
    controls: [slider('e', 'polynomial', 0, 4, 1, 3, (i) => String(Math.round(i) + 1)), slider('p', '$p$', 1, 24, 1, 3, (i) => String(PRIMES[Math.round(i)]))],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const [, f] = EX[v.e], p = PRIMES[v.p], t = type(f, p), O = [200, 100], n = f.length - 1; if (t) { let i = 0; const next = []; t.forEach((l) => { range(l, (j) => { next[i + j] = i + ((j + 1) % l); }); i += l; }); const own = []; t.forEach((l, c) => range(l, () => own.push(c))); range(n, (k) => { if (next[k] !== k) link(g, cir(O, 70, n, k), cir(O, 70, n, next[k]), { gap: 18, bend: 10, c: HUES[own[k] % 6], w: 2.5 }); }); range(n, (k) => node(g, `\\bar\\alpha_${k + 1}`, cir(O, 70, n, k), { r: 16, size: 15, c: HUES[own[k] % 6], fill: 0.4 })); } else say(g, '\\text{two roots fall together}', 200, 100, 1, 'red', 18); rowC(g, 0, `${poly(f)}\\text{ modulo }${p}`, 1, 'ink', 18); rowC(g, 1.4, t ? `x \\mapsto x^{${p}}\\text{ has cycles }${t.join(', ')}` : `${p}\\text{ divides }D`, 1, t ? 'yellow' : 'red', 17); return; }
      const N = 5, A = range(N, (i) => [44 + 78 * i, 46]), B = range(N, (i) => [44 + 78 * i, 130]); A.forEach((p, i) => { node(g, `\\alpha_${i + 1}`, p, { r: 15, size: 15, c: 'yellow' }); link(g, p, B[i], { gap: 18, c: 'soft', o: at(0) }); node(g, `\\bar\\alpha_${i + 1}`, B[i], { r: 15, size: 15, c: 'blue', o: at(0) }); }); say(g, 'A \\subset \\mathbb C', 200, 16, 1, 'yellow', 15); say(g, 'E = A/P', 200, 192, at(0), 'blue', 16); [[0, 1], [1, 2], [2, 0], [3, 4], [4, 3]].forEach(([a, b]) => { link(g, B[a], B[b], { gap: 17, bend: Math.abs(a - b) > 1 ? 34 : b > a ? 14 : -14 * (a === 4 ? -1 : 1), c: a < 3 ? 'green' : 'pink', o: at(5) }); });
      rowC(g, 0, '\\text{all }\\bar\\alpha_i\\text{ are different}', at(1) * (1 - at(2)), 'blue', 17); rowC(g, 0, 'H = \\{\\sigma : \\sigma(P) = P\\} \\to \\operatorname{Gal}(E/\\mathbb F_p)', at(2), 'ink', 16); rowC(g, 1, '\\bar a\\text{ generates }E,\\quad a \\in \\sigma(P)\\text{ for }\\sigma(P) \\ne P', at(3), 'pink', 15); rowC(g, 2, '\\bar a^{\\,p} = \\overline{\\sigma(a)} \\ne 0 \\;\\Rightarrow\\; \\sigma \\in H', at(4), 'green', 16);
    },
  },
  15.25: {
    title: 'What primes can prove, and what not',
    beats: [
      { say: 'Every prime shows one cycle type that does occur in $G$. So primes can prove that $G$ is large. Can they prove that $G$ is small?' },
      { say: 'No finite number of primes can. Perhaps a type is rare and has not come yet. For a proof that $G$ is small one needs something else: a square discriminant, or a root of the resolvent cubic.' },
      { say: 'But the frequencies tell much. Theorem of Frobenius (not proved here): in the long run each type occurs as often among the primes as among the elements of $G$. Chebotarev\'s theorem says the same for conjugacy classes.' },
      { say: 'For $x^3 - 2$ the group $S_3$ has $2$ three-cycles, $3$ transpositions and $1$ identity. So $\\frac13$ of the primes leave it irreducible, $\\frac12$ give one root, and for $\\frac16$ it splits completely.' },
      { say: 'In particular about one prime in $|G|$ makes $f$ split completely. For $S_5$ this is one in $120$. A few primes may never show it.' },
      { say: 'Choose a polynomial and the number of primes. Bars: counted. White lines: the shares in the group.' },
    ],
    controls: [slider('e', 'polynomial', 0, 4, 1, 3, (i) => String(Math.round(i) + 1)), slider('n', 'primes', 5, 120, 5, 20)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, e = end ? v.e : 0, N = end ? v.n : Math.max(5, 5 * Math.round(24 * at(2))), [G, f, D] = EX[e], [c, n] = count(e, N), K = Object.keys(D), h = Math.min(34, 150 / K.length); say(g, poly(f), 120, 18, 1, 'ink', 18); say(g, `G = ${G}`, 320, 18, end ? 1 : at(3), 'yellow', 18); K.forEach((k, i) => { const y = 52 + h * i, x = (s) => 90 + 390 * s * (e === 1 || e === 3 ? 0.9 : 1) * 0.72; say(g, k.replaceAll(',', '\\text{+}'), 46, y, 1, HUES[i % 6], k.length > 6 ? 11.5 : 15); const s = (c[k] ?? 0) / n; if (s) g.line([[90, y], [x(s), y]], { c: HUES[i % 6], w: Math.min(18, h - 6) }); const o = end ? 1 : at(3); g.line([[x(D[k]), y - h / 2 + 2], [x(D[k]), y + h / 2 - 2]], { c: 'ink', w: 2.5, o }); say(g, `${c[k] ?? 0}`, 364, y, 1, 'soft', 15); });
      if (end) { rowC(g, 0.6, `${n}\\text{ primes that do not divide the discriminant}`, 1, 'soft', 16); return; } say(g, '\\text{a type that shows: it is in }G', 200, 168, at(0) * (1 - at(1)), 'green', 16); say(g, '\\text{a type that does not show: no proof}', 200, 168, at(1), 'red', 16); rowC(g, 0, '\\text{share among primes} = \\text{share in }G\\text{, in the long run}', at(2), 'yellow', 15); rowC(g, 1.4, 'f\\text{ splits for about one prime in }|G|', at(4), 'pink', 16);
    },
  },
  15.26: {
    title: 'Building an equation with group $S_n$',
    beats: [
      { say: 'We want a polynomial of degree $n$ over $\\mathbb Q$ with the group $S_n$. Choose it modulo three primes, and put the pieces together with the Chinese remainder theorem. Here $n = 5$.' },
      { say: 'Modulo $2$ take something irreducible: $x^5 + x^2 + 1$. So $f$ is irreducible, and $G$ is transitive.' },
      { say: 'Modulo $3$ take a linear factor times an irreducible one of degree $n - 1$: $x(x^4 + x + 2)$. So $G$ contains an $(n-1)$-cycle. With it, $G$ can move every pair of roots to every other pair.' },
      { say: 'Modulo $5$ take an irreducible quadratic factor and all others different, of odd degree: $(x^2 + 2)(x^3 + x + 1)$. An odd power of this element is a transposition.' },
      { say: 'A transposition $(a\\,b)$, and every pair can be reached: $g(a\\,b)g^{-1} = (g(a)\\,g(b))$. So $G$ contains all transpositions, and $G = S_n$.' },
      { say: 'Coefficient by coefficient: $f \\equiv 15f_2 + 10f_3 + 6f_5 \\pmod{30}$. This gives $x^5 + 18x^3 + x^2 + 2x - 3$. The same way works for every $n$.' },
      { say: 'Choose three remainders and see the number modulo $30$.' },
    ],
    controls: [slider('a', 'mod $2$', 0, 1, 1, 1), slider('b', 'mod $3$', 0, 2, 1, 0), slider('c', 'mod $5$', 0, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const x = (15 * v.a + 10 * v.b + 6 * v.c) % 30; range(30, (i) => { const m = [i % 2 === v.a, i % 3 === v.b, i % 5 === v.c].filter(Boolean).length; node(g, String(i), [38 + 36 * (i % 10), 50 + 50 * Math.floor(i / 10)], { r: 15, size: 14, c: m === 3 ? 'yellow' : m === 2 ? 'blue' : 'soft', fill: m === 3 ? 0.7 : m === 2 ? 0.3 : 0.05 }); }); rowC(g, 0, `15 \\cdot ${v.a} + 10 \\cdot ${v.b} + 6 \\cdot ${v.c} = ${15 * v.a + 10 * v.b + 6 * v.c} \\equiv ${x}`, 1, 'yellow', 18); rowC(g, 1.4, `${x}\\text{ or }${x - 30}\\text{, whichever you like}`, 1, 'soft', 16); return; }
      [['2', 'x^5 + x^2 + 1', [5], 'yellow'], ['3', 'x\\,(x^4 + x + 2)', [4, 1], 'green'], ['5', '(x^2 + 2)(x^3 + x + 1)', [3, 2], 'pink']].forEach(([p, s, t, c], i) => { const o = at(i + 1), y = 34 + 62 * i; say(g, `\\text{mod }${p}`, 36, y, at(0), 'soft', 16); say(g, s, 156, y, o, c, i === 2 ? 14 : 16); cycles(g, t, { x: 316, y, o, w: 130, most: 21 }); }); rowC(g, 0, '\\text{pairs} + \\text{one transposition} \\;\\Rightarrow\\; S_n', at(4), 'yellow', 17); rowC(g, 1.4, 'f = x^5 + 18x^3 + x^2 + 2x - 3', at(5), 'green', 18);
    },
  },
  15.27: {
    title: 'The fundamental theorem of algebra',
    beats: [
      { say: '$\\mathbb C$ is algebraically closed. Galois theory proves this from two facts of analysis. First: every real polynomial of odd degree has a real root. It is negative far on one side and positive on the other.' },
      { say: 'Second: every positive real number has a real square root. So every complex number has a square root in $\\mathbb C$: halve the angle. So $\\mathbb C$ has no extension of degree $2$.' },
      { say: 'Let $M/\\mathbb C$ be finite, and $L \\supseteq M$ finite and Galois over $\\mathbb R$, with group $G$. Let $H$ be a Sylow $2$-subgroup. Its field has odd degree over $\\mathbb R$, and is generated by one element.' },
      { say: 'The minimal polynomial of this element has odd degree, and so it has a real root. But it is irreducible. So the degree is $1$, and $H = G$: the order of $G$ is a power of $2$.' },
      { say: 'Now let $G_1$ be the group of $L$ over $\\mathbb C$. If $G_1 \\ne \\{e\\}$, it has a subgroup of index $2$. This gives an extension of $\\mathbb C$ of degree $2$: impossible. So $L = \\mathbb C$.' },
      { say: 'Everything else is algebra, but these two facts need that $\\mathbb R$ has no gaps. Over $\\mathbb Q$ both fail: $x^3 - 2$ has no rational root, and $2$ no rational square root. Any ordered field with both facts would do.' },
      { say: 'Choose an odd polynomial. It always crosses the axis.' },
    ],
    controls: [slider('p', '$p$', -6, 6, 1, -4), slider('q', '$q$', -9, 9, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, L = at(2), [p, q] = end ? [v.p, v.q] : [-3, 1], f = (x) => x ** 3 + p * x + q, O = end ? [200, 104] : [92, 104], sx = end ? 46 : 24, k = end ? 1 : 1 - L; if (k > 0) { g.line([[O[0] - (end ? 180 : 84), 104], [O[0] + (end ? 180 : 84), 104]], { c: 'soft', w: 2, o: k }); curve(g, f, { x0: -3.8, x1: 3.8, sx, sy: end ? 4.5 : 5, O, o: k }); rootsReal(f, -4, 4, 401).forEach((x) => g.dot([O[0] + sx * x, 104], { c: 'yellow', r: 6.5, o: k })); }
      if (end) { rowC(g, 0.6, `${poly([q, p, 0, 1])}\\text{ has a real root}`, 1, 'yellow', 19); return; }
      const s = at(1) * (1 - L), Q = [300, 104]; if (s > 0) { plane(g, Q, 84, s); const z = pt(Q, 74, 130), w = pt(Q, 50, 65); link(g, Q, z, { gap: 0, c: 'blue', w: 3, o: s }); link(g, Q, w, { gap: 0, c: 'green', w: 3, o: s }); say(g, 'z', z[0] - 8, z[1] - 12, s, 'blue', 17); say(g, '\\sqrt z', w[0] + 16, w[1] - 8, s, 'green', 17); }
      if (L > 0) { const odd = at(3), F = [[100, 180, '\\mathbb R', 'soft'], [48, 104, 'L^H', 'pink'], [100, 24, 'L', 'yellow'], [152, 128, '\\mathbb C', 'blue']]; const ed = (a, b, t, c, o, dx) => { g.line([[F[a][0], F[a][1]], [F[b][0], F[b][1]]], { c, w: 2.5, o }); say(g, t, (F[a][0] + F[b][0]) / 2 + dx, (F[a][1] + F[b][1]) / 2, o, c, 15); }; ed(0, 1, odd > 0.5 ? '1' : '\\text{odd}', 'pink', L, -22); ed(1, 2, 'H', 'yellow', L, -16); ed(0, 3, '2', 'blue', L, 14); ed(3, 2, 'G_1', 'green', L, 18); F.forEach(([x, y, t, c]) => node(g, t, [x, y], { r: 17, size: 15, c, o: L, fill: 0.2 })); say(g, '|G| = 2^m', 294, 60, odd, 'pink', 19); say(g, 'G_1 \\supset U\\text{ of index }2', 294, 110, at(4), 'green', 16); say(g, '[L^U : \\mathbb C] = 2\\text{: impossible}', 294, 146, at(4), 'red', 15); }
      rowC(g, 0, '\\text{odd degree} \\Rightarrow \\text{a real root}', at(0) * (1 - at(4)), 'yellow', 17); rowC(g, 0, 'L = \\mathbb C\\text{: algebraically closed}', at(4), 'yellow', 18); rowC(g, 1.4, '\\text{the two facts need that }\\mathbb R\\text{ has no gaps}', at(5), 'red', 16);
    },
  },
  15.28: {
    title: 'Sums of square roots',
    beats: [
      { say: 'Is $\\sqrt 2 + \\sqrt 3 - \\sqrt 5 + \\sqrt 7$ irrational? Squaring gives a long calculation. Galois theory answers it at once, for any number of primes.' },
      { say: 'Let $p_1, \\dots, p_n$ be different primes and $L = \\mathbb Q(\\sqrt{p_1}, \\dots, \\sqrt{p_n})$. Then $[L : \\mathbb Q] = 2^n$, as no product of some of them is a square (chapter 13). So all $2^n$ changes of signs are automorphisms.' },
      { say: 'Let $\\alpha = \\pm\\sqrt{p_1} \\pm \\dots \\pm \\sqrt{p_n}$, and let $\\sigma$ change only the sign of $\\sqrt{p_1}$. Then $\\sigma(\\alpha) - \\alpha = \\mp 2\\sqrt{p_1} \\ne 0$. A rational number would not move. So $\\alpha$ is irrational.' },
      { say: 'More: all $2^n$ images of $\\alpha$ are different. The difference of two is twice a sum of some $\\pm\\sqrt{p_i}$, and this is not $0$. So $\\alpha$ has degree $2^n$, and $L = \\mathbb Q(\\alpha)$.' },
      { say: 'Choose how many square roots. The dots are the images of the sum: the roots of its minimal polynomial.' },
    ],
    controls: [slider('n', 'square roots', 1, 5, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0, P = [2, 3, 5, 7, 11], n = end ? v.n : 4, y = 128, s = 170 / P.slice(0, n).reduce((a, p) => a + Math.sqrt(p), 0), X = (x) => 200 + s * x, im = (m) => P.slice(0, n).reduce((a, p, i) => a + (m & (1 << i) ? -1 : 1) * Math.sqrt(p), 0), names = P.slice(0, n).map((p) => `\\sqrt{${p}}`).join(' + '); g.line([[14, y], [386, y]], { c: 'soft', w: 2 }); g.line([[200, y - 6], [200, y + 6]], { c: 'soft', w: 2 }); say(g, '0', 200, y + 20, 1, 'soft', 14);
      const all = end ? 1 : at(3); range(2 ** n, (m) => g.dot([X(im(m)), y], { c: HUES[m % 2], r: n > 4 ? 4.5 : 6.5, o: all })); if (end) { say(g, `\\alpha = ${names}`, 200, 40, 1, 'yellow', 18); say(g, `\\alpha \\approx ${im(0).toFixed(3)}`, 200, 76, 1, 'soft', 16); rowC(g, 0.6, `2^{${n}} = ${2 ** n}\\text{ different images: degree }${2 ** n}`, 1, 'green', 18); return; }
      const m = 4; g.dot([X(im(m)), y], { c: 'yellow', r: 8 }); say(g, '\\alpha = \\sqrt 2 + \\sqrt 3 - \\sqrt 5 + \\sqrt 7', 200, 26, at(0), 'yellow', 18); const o = at(2); g.dot([X(im(5)), y], { c: 'pink', r: 8, o }); link(g, [X(im(m)), y], [X(im(5)), y], { gap: 10, bend: 24, c: 'pink', w: 3, o }); say(g, '\\sigma(\\alpha) = -\\sqrt 2 + \\sqrt 3 - \\sqrt 5 + \\sqrt 7', 200, 58, o, 'pink', 17); say(g, '-2\\sqrt 2', X((im(4) + im(5)) / 2), y + 44, o, 'pink', 16); rowC(g, 0, '[L : \\mathbb Q] = 2^n\\text{: every change of signs is allowed}', at(1), 'ink', 15); rowC(g, 1.4, '\\alpha\\text{ has degree }2^n', at(3), 'green', 18);
    },
  },
  15.29: {
    title: 'Every finite division ring is a field',
    beats: [
      { say: 'In a division ring one can divide by everything except $0$, but perhaps $xy \\ne yx$, as in the quaternions. Wedderburn: a finite division ring $D$ is always commutative.' },
      { say: 'Let $F$ be the set of elements that commute with all: a field with $q$ elements. $D$ is a vector space over $F$, so $|D| = q^n$. What commutes with $x \\in D$ is a division ring $C(x)$ with $q^d$ elements, $d \\mid n$.' },
      { say: 'Class equation for the group $D^\\times$: $q^n - 1 = (q - 1) + \\sum\\frac{q^n - 1}{q^d - 1}$. One term for each class with more than one element. There $d < n$.' },
      { say: '$\\Phi_n(q)$ divides $q^n - 1$. For $d < n$ it also divides $\\frac{q^n - 1}{q^d - 1}$, because $x^n - 1 = (x^d - 1)\\,\\Phi_n(x)\\cdots$. So $\\Phi_n(q)$ divides $q - 1$.' },
      { say: 'But $|\\Phi_n(q)| = \\prod|q - \\zeta|$ over the primitive $n$th roots of unity. For $n > 1$ each $\\zeta \\ne 1$ is farther from $q$ than $1$ is. So $|\\Phi_n(q)| > q - 1$: too large to divide it.' },
      { say: 'So $n = 1$, and $D = F$ is commutative. Choose $q$ and $n$, and compare the two numbers.' },
    ],
    controls: [slider('q', '$q$', 0, 5, 1, 1, (i) => String([2, 3, 4, 5, 7, 8][Math.round(i)])), slider('n', '$n$', 1, 12, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, q = end ? [2, 3, 4, 5, 7, 8][v.q] : 3, n = end ? v.n : 6, o = end ? 1 : at(4); if (o > 0) { const s = 300 / (q + 1.2), X = 40 + s, O = [X, 104], r = Math.min(s, 86), S = s > 86 ? 86 : s, A = [O[0] + S * q > 384 ? 384 : O[0] + S * q, 104]; g.line([[16, 104], [388, 104]], { c: 'soft', w: 1.5, o }); g.circle(O, S, { c: 'soft', w: 2, o }); void r; g.dot(A, { c: 'green', r: 7, o }); say(g, `q = ${q}`, A[0] - 8, 126, o, 'green', 16); range(n, (k) => { if (gcd(k, n) !== 1 && !(n === 1)) return; const p = pt(O, S, (360 * k) / n); g.line([p, A], { c: 'yellow', w: 2, o }); g.dot(p, { c: 'yellow', r: 6, o }); }); const one = [O[0] + S, 104]; g.line([one, A], { c: 'pink', w: 4, o }); g.dot(one, { c: 'pink', r: 6, o }); say(g, '1', one[0] + 6, 122, o, 'pink', 15); }
      if (end) { const val = Phi(n).reduceRight((s, c) => s * q + c, 0); rowC(g, 0, `\\Phi_{${n}}(${q}) = ${val},\\quad q - 1 = ${q - 1}`, 1, 'yellow', 19); rowC(g, 1.4, n === 1 ? '\\text{equal: this is the case }D = F' : `${val}\\text{ does not divide }${q - 1}`, 1, n === 1 ? 'green' : 'red', 17); return; }
      const k = 1 - o; say(g, 'xy = yx\\;?', 200, 30, at(0) * k, 'yellow', 21); say(g, '|F| = q,\\quad |D| = q^n,\\quad |C(x)| = q^d', 200, 74, at(1) * k, 'ink', 18); say(g, 'q^n - 1 = (q - 1) + \\textstyle\\sum \\frac{q^n - 1}{q^d - 1}', 200, 122, at(2) * k, 'blue', 19); say(g, '\\Phi_n(q) \\;\\big|\\; q - 1', 200, 174, at(3) * k, 'green', 20); rowC(g, 0.4, '|\\Phi_n(q)| = \\textstyle\\prod|q - \\zeta| > q - 1', o, 'red', 18);
    }, fade: [4],
  },
};
void floorsUp; void ring;
