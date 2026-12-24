// Chapter 14, third part: infinite extensions, all fields of a given extension, realising groups, Q_8, normal bases.
import { HUES, clamp, hasse, hud, link, node, pt, range, ring, rowC, slider } from './lib.js';
import { floorsUp, say } from './l13.js';
const md = (a, n) => ((a % n) + n) % n;
/** The residue of the special sequence: 1 modulo the 3-part of n and 0 modulo the rest. */
const spec = (n) => { let t = 1; while (n % (3 * t) === 0) t *= 3; return range(n).find((x) => x % t === 1 % t && x % (n / t) === 0); };
const dial = (g, p, r, n, a, c, o = 1) => { g.circle(p, r, { c: 'soft', w: 1.5, o }); range(n, (i) => g.dot(pt(p, r, 90 - (360 * i) / n), { c: 'soft', r: 2, o })); g.dot(pt(p, r, 90 - (360 * a) / n), { c, r: 4.5, o }); };
// [name, fields by degree: [degree, how many, how many normal]]
const TABLES = [['C_2^3', [[1, 1, 1], [2, 7, 7], [4, 7, 7], [8, 1, 1]]], ['C_4 \\times C_2', [[1, 1, 1], [2, 3, 3], [4, 3, 3], [8, 1, 1]]], ['C_8', [[1, 1, 1], [2, 1, 1], [4, 1, 1], [8, 1, 1]]], ['D_4', [[1, 1, 1], [2, 3, 3], [4, 5, 1], [8, 1, 1]]], ['Q_8', [[1, 1, 1], [2, 3, 3], [4, 1, 1], [8, 1, 1]]], ['A_4', [[1, 1, 1], [3, 1, 1], [4, 4, 0], [6, 3, 0], [12, 1, 1]]], ['D_6', [[1, 1, 1], [2, 3, 3], [3, 3, 0], [4, 1, 1], [6, 7, 1], [12, 1, 1]]], ['C_{12}', [[1, 1, 1], [2, 1, 1], [3, 1, 1], [4, 1, 1], [6, 1, 1], [12, 1, 1]]]];
/** Bit fields F_{2^n}: which z have independent images under squaring? */
const POLY = { 2: 7, 3: 11, 4: 19, 5: 37, 6: 67 }, normal = {}; const normals = (n) => (normal[n] ??= range(2 ** n).filter((z) => { const mul = (a, b) => { let r = 0; for (let i = 0; i < n; i++) { if (b & (1 << i)) r ^= a; a <<= 1; if (a & (1 << n)) a ^= POLY[n]; } return r; }, rows = []; let x = z; for (let i = 0; i < n; i++) { let y = x; for (const r of rows) y = Math.min(y, y ^ r); if (!y) return false; rows.push(y); x = mul(x, x); } return true; }));

export default {
  14.15: {
    title: 'Infinitely many steps: compatible answers',
    beats: [
      { say: 'Let $\\Omega$ be the algebraic closure of $\\mathbb F_p$, and $\\varphi(x) = x^p$. An automorphism $\\sigma$ of $\\Omega$ maps $\\mathbb F_{p^n}$ to itself. There the group is cyclic: $\\sigma = \\varphi^{a_n}$, with $a_n$ modulo $n$.' },
      { say: 'The answers must fit together. If $m \\mid n$, then $\\mathbb F_{p^m} \\subseteq \\mathbb F_{p^n}$, and so $a_n \\equiv a_m \\pmod m$. The dials show $a_n$ for $n = 1, \\dots, 12$.' },
      { say: 'Conversely each compatible sequence $(a_n)$ gives an automorphism of $\\Omega$, since $\\Omega$ is the union of the $\\mathbb F_{p^n}$. The compatible sequences form a group, written $\\hat{\\mathbb Z}$.' },
      { say: 'The power $\\varphi^k$ gives $a_n = k$ for all $n$. Is that everything? Take $a_n \\equiv 1$ modulo the largest power of $3$ in $n$, and $a_n \\equiv 0$ modulo the rest of $n$. This is compatible.' },
      { say: 'If this were $\\varphi^k$, then $k \\equiv 0$ modulo every power of $2$. So $k = 0$. But $k \\equiv 1 \\pmod 3$. So it is no power of $\\varphi$: Frobenius alone does not give the whole group.' },
      { say: 'Choose $k$, or go to the end of the slider for the special sequence.' },
    ],
    controls: [slider('k', '$k$', -4, 8, 1, 1, (k) => (k > 7 ? 'special' : String(k).replace('-', '−')))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, sp = end ? v.k > 7 : at(3) > 0, k = end ? v.k : 5; range(12, (i) => { const n = i + 1, p = [44 + 62 * (i % 6), 44 + 88 * Math.floor(i / 6)], a = sp ? spec(n) : md(k, n), o = end ? 1 : at(0); dial(g, p, 22, n, a, sp ? 'pink' : 'yellow', o); say(g, String(a), p[0], p[1], o, sp ? 'pink' : 'yellow', 16); say(g, `n = ${n}`, p[0], p[1] + 36, o, 'soft', 13); });
      if (end) { rowC(g, 0.6, sp ? '\\text{compatible, but no power of }\\varphi' : `\\varphi^{${k}}\\text{: }a_n \\equiv ${k} \\pmod n`, 1, sp ? 'pink' : 'yellow', 18); return; }
      rowC(g, 0, 'm \\mid n \\;\\Rightarrow\\; a_n \\equiv a_m \\pmod m', at(1), 'ink', 17); rowC(g, 1.1, '\\operatorname{Gal}(\\Omega/\\mathbb F_p) \\cong \\hat{\\mathbb Z}', at(2), 'green', 17); rowC(g, 2.2, '\\text{the special sequence is no }\\varphi^k', at(4), 'pink', 16);
    }, fade: [3],
  },
  14.16: {
    title: 'Closed subgroups',
    beats: [
      { say: 'Let $H$ be the set of all powers of $\\varphi$. Its fixed field is $\\mathbb F_p$, because $\\varphi(x) = x$ only there. But the whole group has the same fixed field, and it is larger than $H$.' },
      { say: 'So two subgroups belong to one field. For infinite extensions not every subgroup is $\\operatorname{Gal}(\\Omega/M)$ for some $M$. Which ones are?' },
      { say: 'On every finite step the special automorphism agrees with some power of $\\varphi$. From inside the finite fields nobody can tell that it is missing in $H$.' },
      { say: 'So call $H$ closed if it misses nothing in this sense: $\\sigma$ lies in $H$ whenever, on every finite Galois subextension, it agrees with some element of $H$.' },
      { say: 'Theorem (not proved here): the fundamental theorem holds for infinite Galois extensions if we allow only closed subgroups. In finite extensions every subgroup is closed.' },
      { say: 'Choose $k$. $\\varphi^k$ fixes exactly $\\mathbb F_{p^k}$. So a finite field $\\mathbb F_{p^n}$ lies in the fixed field exactly when $n \\mid k$.' },
    ],
    controls: [slider('k', '$k$', 1, 24, 1, 6)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const k = v.k; range(24, (i) => { const n = i + 1, p = [44 + 45 * (i % 8), 48 + 54 * Math.floor(i / 8)], on = k % n === 0; node(g, String(n), p, { r: 17, size: 14, c: on ? 'yellow' : 'soft', fill: on ? 0.6 : 0.08 }); }); rowC(g, 0, `\\text{yellow: }n\\text{ with }\\mathbb F_{p^n} \\subseteq \\mathbb F_{p^{${k}}}`, 1, 'yellow', 17); rowC(g, 1.4, `\\text{group of }\\Omega\\text{ over }\\mathbb F_{p^{${k}}}\\text{: all }(a_n)\\text{ with }a_{${k}} = 0`, 1, 'green', 15); return; }
      const o = at(0), q = at(2); g.circle([104, 100], 84, { c: 'blue', w: 2.5, o }); g.circle([84, 116], 48, { c: 'yellow', w: 2.5, o }); say(g, '\\hat{\\mathbb Z}', 116, 46, o, 'blue', 20); say(g, 'H = \\{\\varphi^k\\}', 84, 116, o, 'yellow', 16); g.dot([152, 112], { c: 'pink', r: 6, o: q }); say(g, '\\sigma', 166, 104, q, 'pink', 17); link(g, [150, 108], [130, 116], { gap: 3, c: 'pink', head: false, dash: [4, 4], o: q }); say(g, '\\Omega^H = \\mathbb F_p', 300, 44, o, 'yellow', 18); say(g, '\\Omega^{\\hat{\\mathbb Z}} = \\mathbb F_p', 300, 84, at(1), 'blue', 18); say(g, '\\sigma = \\varphi^{a_n}\\text{ on }\\mathbb F_{p^n}', 300, 136, q, 'pink', 16); rowC(g, 0, '\\text{closed: nothing is missing that finite steps cannot see}', at(3), 'green', 14); rowC(g, 1.4, '\\text{closed subgroups} \\longleftrightarrow \\text{fields between}', at(4), 'yellow', 16);
    },
  },
  14.17: {
    title: 'Counting fields by counting subgroups',
    beats: [
      { say: 'Let $L/\\mathbb Q$ be Galois of degree $12$ with group $D_6$, such as $\\mathbb Q(\\sqrt[3]2, \\omega, i)$. How many fields of each degree lie inside? Count the subgroups of $D_6$.' },
      { say: 'A field of degree $d$ belongs to a subgroup of order $12/d$. Elements of order $2$ in $D_6$: six reflections and the half turn. So $7$ subgroups of order $2$, and $7$ fields of degree $6$.' },
      { say: 'Order $3$: one subgroup, so one field of degree $4$. Order $6$: three subgroups of index $2$, so three quadratic fields. Order $4$: three, so three cubic fields.' },
      { say: 'Fields of one type are moved to each other when their subgroups are conjugate. The three cubic fields $\\mathbb Q(\\sqrt[3]2)$, $\\mathbb Q(\\omega\\sqrt[3]2)$, $\\mathbb Q(\\omega^2\\sqrt[3]2)$ form one class.' },
      { say: 'Now the generators. The quadratic fields are $\\mathbb Q(i)$, $\\mathbb Q(\\sqrt{-3})$ and $\\mathbb Q(\\sqrt 3)$. Together they generate the field of degree $4$. A cubic and a quadratic field together give one of degree $6$.' },
      { say: 'Choose a group. Each dot is a field, sorted by degree. Yellow ones are normal over $K$.' },
    ],
    controls: [slider('k', 'group', 1, 8, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, [name, T] = TABLES[end ? v.k - 1 : 6], h = T.length > 5 ? 32 : 38, y = (i) => 186 - h * i, when = { 1: 0, 12: 0, 6: 1, 4: 2, 2: 2, 3: 2 }; say(g, name, 40, 24, 1, 'blue', 20); T.forEach(([d, n, m], i) => { const o = end ? 1 : at(when[d]); say(g, String(d), 92, y(i), o, 'soft', 16); range(n, (j) => g.dot([128 + 26 * j, y(i)], { c: j < m ? 'yellow' : end || at(3) ? 'pink' : 'yellow', r: 8, o })); }); say(g, '\\text{degree}', 40, 186, end ? 1 : at(0), 'soft', 14); const total = T.reduce((s, [, n]) => s + n, 0);
      if (end) { rowC(g, 0.2, `${total}\\text{ fields, }${T.reduce((s, [, , m]) => s + m, 0)}\\text{ of them normal}`, 1, 'yellow', 18); rowC(g, 1.5, '\\text{pink: moved by the group}', 1, 'pink', 15); return; }
      const G = [['\\mathbb Q(i), \\mathbb Q(\\omega), \\mathbb Q(\\sqrt 3)', 1], ['\\mathbb Q(\\sqrt[3]2), \\dots', 2], ['\\mathbb Q(\\sqrt 3, i)', 3]]; G.forEach(([s, i]) => say(g, s, 300, y(i), at(4), 'green', i === 1 ? 13 : 14)); rowC(g, 0, '\\text{degree }d \\;\\longleftrightarrow\\; \\text{subgroup of order }12/d', at(0), 'ink', 16); rowC(g, 1.2, '1 + 7 + 1 + 3 + 3 + 1 = 16\\text{ fields}', at(2), 'yellow', 16); rowC(g, 2.3, '\\text{conjugate subgroups} \\longleftrightarrow \\text{fields moved to each other}', at(3), 'pink', 14);
    },
  },
  14.18: {
    title: 'Every finite group is a Galois group',
    beats: [
      { say: 'Let $L = F(x_1, \\dots, x_n)$ be the field of rational functions. $S_n$ acts by permuting the variables. By Artin $L$ over $L^{S_n}$ is Galois with group $S_n$, of degree $n!$.' },
      { say: '$L^{S_n}$ contains the elementary symmetric $s_1, \\dots, s_n$. And $L$ is the splitting field of $t^n - s_1t^{n-1} + \\dots \\pm s_n$ over $F(s_1, \\dots, s_n)$, of degree at most $n!$. So $L^{S_n} = F(s_1, \\dots, s_n)$.' },
      { say: 'So the general polynomial of degree $n$ has the group $S_n$.' },
      { say: 'Now let $G$ be any finite group. By Cayley $G \\subseteq S_n$ for $n = |G|$. Then $L$ over $L^G$ is Galois with group $G$. So every finite group occurs, over some field.' },
      { say: 'Over $\\mathbb Q$ nobody knows whether every finite group occurs. This is the inverse Galois problem.' },
      { say: 'Which polynomials does $G$ not change? Add up the monomials of one orbit. Choose a degree and a group. Monomials of one colour belong together.' },
    ],
    controls: [slider('d', 'degree', 1, 7, 1, 4), slider('g', 'group', 0, 1, 1, 0, (x) => (x > 0.5 ? 'S₃' : 'C₃'))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const d = v.d, full = v.g > 0.5, key = ([a, b, c]) => { const all = [[a, b, c], [b, c, a], [c, a, b], ...(full ? [[b, a, c], [a, c, b], [c, b, a]] : [])].map(String).sort(); return all[0]; }, K = [], s = Math.min(34, 170 / d), h = s * 0.866, M = []; for (let a = d; a >= 0; a--) for (let b = d - a; b >= 0; b--) M.push([a, b, d - a - b]); M.forEach((m) => { const k = key(m); if (!K.includes(k)) K.push(k); }); M.forEach((m) => { const row = d - m[0], p = [200 + s * (m[2] - row / 2), 100 - (h * d) / 2 + h * row], c = HUES[K.indexOf(key(m)) % HUES.length], r = Math.min(13, s * 0.42); node(g, d < 5 ? m.join('') : '', p, { r, c, fill: 0.6, size: 11 }); }); rowC(g, 0, `${M.length}\\text{ monomials of degree }${d}`, 1, 'soft', 16); rowC(g, 1.3, `${K.length}\\text{ colours: }${K.length}\\text{ independent invariants of }${full ? 'S_3' : 'C_3'}`, 1, 'yellow', 16); return; }
      floorsUp(g, 110, [['L^{S_n}', at(0)], ['L^G', at(3), 'green'], ['L = F(x_1, \\dots, x_n)', at(0), 'yellow']], { y: 172, h: 70, size: 18 }); link(g, [78, 160], [78, 46], { gap: 0, bend: 24, head: false, c: 'yellow', w: 2.5, o: at(0) * (1 - at(3)) }); say(g, 'n!', 34, 104, at(0) * (1 - at(3)), 'yellow', 18); say(g, 'G', 130, 68, at(3), 'green', 18); say(g, '= F(s_1, \\dots, s_n)', 194, 172, at(1), 'ink', 16); say(g, '\\textstyle\\prod (t - x_i) = t^n - s_1t^{n-1} + \\cdots', 280, 128, at(1), 'pink', 14); say(g, 'G \\subseteq S_{|G|}', 300, 74, at(3), 'green', 17); rowC(g, 0, '\\text{the general polynomial has the group }S_n', at(2), 'yellow', 16); rowC(g, 1.4, '\\text{over }\\mathbb Q\\text{: an open problem}', at(4), 'red', 16);
    },
  },
  14.19: {
    title: 'An extension with group $Q_8$',
    beats: [
      { say: 'Let $M = \\mathbb Q(\\sqrt 2, \\sqrt 3)$, $\\beta = (2 + \\sqrt 2)(3 + \\sqrt 6)$ and $L = M(\\sqrt\\beta)$. Is $L/\\mathbb Q$ Galois? Each $\\sigma$ of $M$ moves $\\beta$. We need $\\sqrt{\\sigma\\beta} \\in L$.' },
      { say: 'Let $\\sigma$ change $\\sqrt 2$ and keep $\\sqrt 3$. Then $\\frac{\\sigma\\beta}{\\beta} = c^2$ with $c = \\frac{(2 - \\sqrt 2)(3 - \\sqrt 6)}{\\sqrt 6} \\in M$: multiply out. So $\\sqrt{\\sigma\\beta} = \\pm c\\sqrt\\beta \\in L$.' },
      { say: 'The other two $\\sigma$ work in the same way. So $L/\\mathbb Q$ is Galois, of degree $8$. Each $\\sigma$ extends to $L$ with $\\tilde\\sigma(\\sqrt\\beta) = c\\sqrt\\beta$.' },
      { say: 'Do it twice: $\\tilde\\sigma^2(\\sqrt\\beta) = \\sigma(c)\\,c\\,\\sqrt\\beta$. Here $\\sigma(c)c = \\frac{(4 - 2)(9 - 6)}{\\sqrt 6 \\cdot (-\\sqrt 6)} = -1$. So $\\tilde\\sigma$ has order $4$, not $2$.' },
      { say: 'For all three $\\sigma$ the sign is $-1$. So six elements have order $4$, and only one has order $2$. That is $Q_8$. All fields inside $L$ are normal, though the group is not abelian.' },
      { say: 'The three signs decide the group. Choose another $\\beta$.' },
    ],
    controls: [slider('k', '$\\beta$', 1, 4, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, k = end ? v.k - 1 : 3, B = ['5', '2 + \\sqrt 2', '3 + \\sqrt 6', '(2 + \\sqrt 2)(3 + \\sqrt 6)'], S = [[1, 1, 1], [-1, 1, -1], [1, -1, 1], [-1, -1, -1]][k], names = ['C_2 \\times C_2 \\times C_2', 'C_4 \\times C_2', 'D_4', 'Q_8'], X = [44, 110, 176], o = 1; X.forEach((x, i) => { g.line([[110, 178], [x, 130]], { c: HUES[i], w: 2.5, o }); g.line([[110, 78], [x, 114]], { c: HUES[i], w: 2.5, o }); say(g, ['\\sqrt 3', '\\sqrt 2', '\\sqrt 6'][i], x, 122, o, HUES[i], 16); }); say(g, '\\mathbb Q', 110, 190, o, 'ink', 17); say(g, 'M', 110, 66, o, 'ink', 18); const b0 = end ? 1 : at(0); g.line([[110, 54], [110, 34]], { c: 'yellow', w: 3, o: b0 }); say(g, 'L = M(\\sqrt\\beta)', 110, 20, b0, 'yellow', 17); say(g, `\\beta = ${B[k]}`, 306, 18, b0, 'yellow', k === 3 ? 15 : 17);
      const q = end ? 1 : at(2), w = end ? 1 : at(4); ['\\sigma_1', '\\sigma_2', '\\sigma_3'].forEach((s, i) => { const y = 82 + 36 * i, vis = end ? 1 : i === 0 ? at(1) : q; say(g, s, 236, y, vis, HUES[i], 17); say(g, ['\\sqrt 3', '\\sqrt 2', '\\sqrt 6'][i] + '\\text{ stays}', 288, y, vis, 'soft', 14); const seen = end ? 1 : i === 0 ? at(3) : w; say(g, S[i] < 0 ? '-1' : '+1', 352, y, seen, S[i] < 0 ? 'red' : 'green', 18); }); say(g, '\\sigma(c)\\,c', 352, 54, end ? 1 : at(3), 'soft', 14);
      if (end) { const n = 1 + 2 * S.filter((x) => x > 0).length; rowC(g, 0, `\\text{elements of order }2\\text{: }${n}`, 1, 'ink', 17); rowC(g, 1.4, `\\operatorname{Gal}(L/\\mathbb Q) \\cong ${names[k]}`, 1, 'yellow', 19); return; } rowC(g, 0, '\\sigma\\beta = c^2\\beta\\text{ with }c \\in M \\;\\Rightarrow\\; L/\\mathbb Q\\text{ is Galois}', at(1), 'ink', 15); rowC(g, 1.1, '\\tilde\\sigma^2(\\sqrt\\beta) = \\sigma(c)\\,c\\,\\sqrt\\beta', at(3), 'pink', 17); rowC(g, 2.2, '\\operatorname{Gal}(L/\\mathbb Q) \\cong Q_8', at(4), 'yellow', 18);
    },
  },
  '14.20': {
    title: 'Degree four with nothing in between',
    beats: [
      { say: 'Let $\\alpha$ be a root of $f = x^4 + 8x + 12$. We shall see that its group is $A_4$. So $[\\mathbb Q(\\alpha) : \\mathbb Q] = 4$. Does $\\mathbb Q(\\alpha)$ contain a quadratic field?' },
      { say: 'Let $L$ be the splitting field and $G = A_4$. The elements that fix $\\alpha$ form a subgroup $H$ of order $3$. A field between $\\mathbb Q$ and $\\mathbb Q(\\alpha)$ belongs to a subgroup between $H$ and $G$.' },
      { say: 'A quadratic field would need a subgroup $U$ of order $6$. It has index $2$, so it is normal, and it contains all squares. Each $3$-cycle is a square: $c = (c^2)^2$. There are $8$ of them. But $8 > 6$.' },
      { say: 'So there is no field in between. And $\\alpha$ cannot be constructed with ruler and compass, though its degree is $4 = 2^2$. Otherwise all four roots could be, and $[L : \\mathbb Q]$ would be a power of $2$. But it is $12$.' },
      { say: 'In general the fields between $K$ and $K(\\alpha)$ belong to the subgroups between the stabiliser of $\\alpha$ and $G$. Choose the group of a quartic polynomial.' },
    ],
    controls: [slider('k', 'group', 1, 5, 1, 3, (k) => ['V₄', 'C₄', 'D₄', 'A₄', 'S₄'][Math.round(k) - 1] ?? '')],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0; if (end) { const k = v.k - 1, n = [3, 1, 1, 0, 0][k], name = ['V_4', 'C_4', 'D_4', 'A_4', 'S_4'][k], ord = [4, 4, 8, 12, 24][k], ex = ['x^4 + 1', 'x^4 + x^3 + x^2 + x + 1', 'x^4 - 2', 'x^4 + 8x + 12', 'x^4 - x - 1'][k], X = range(n, (i) => 110 + 64 * (i - (n - 1) / 2)); if (n) X.forEach((x, i) => { g.line([[110, 176], [x, 104], [110, 32]], { c: HUES[i], w: 2.5 }); node(g, '', [x, 104], { r: 11, c: HUES[i], fill: 0.6 }); }); else g.line([[110, 176], [110, 32]], { c: 'red', w: 2.5, dash: [6, 5] }); say(g, 'K(\\alpha)', 110, 18, 1, 'yellow', 18); say(g, 'K', 110, 190, 1, 'ink', 18); say(g, name, 304, 40, 1, 'blue', 21); say(g, ex, 304, 76, 1, 'ink', 14); say(g, `|G| = ${ord}`, 304, 112, 1, 'ink', 17); say(g, `|H| = ${ord / 4}`, 304, 144, 1, 'ink', 17); rowC(g, 0.6, n ? `${n}\\text{ quadratic field${n > 1 ? 's' : ''} in }K(\\alpha)` : '\\text{no field in between}', 1, n ? 'green' : 'red', 18); return; }
      const o = at(0), q = at(1), w = at(2); floorsUp(g, 80, [['\\mathbb Q', 1], ['\\mathbb Q(\\alpha)', o, 'yellow', 4], ['L', q, 'blue', 3]], { y: 172, h: 68, size: 18 }); floorsUp(g, 170, [['G', q, 'ink'], ['H', q, 'yellow', 4], ['1', q, 'blue', 3]], { y: 172, h: 68, size: 18 }); say(g, 'U\\;?', 206, 138, q, 'red', 17); range(8, (i) => { const p = [268 + 28 * (i % 4), 52 + 34 * (i >> 2)]; node(g, '', p, { r: 10, c: HUES[i % 4], fill: 0.55, o: w }); }); say(g, '8\\text{ three-cycles, all squares}', 304, 116, w, 'pink', 14); say(g, '|U| = 6 < 8', 304, 150, w, 'red', 18); rowC(g, 0, 'x^4 + 8x + 12,\\quad G = A_4', o, 'yellow', 17); rowC(g, 1.4, '\\text{degree }4\\text{, but not constructible}', at(3), 'red', 17);
    },
  },
  14.21: {
    title: 'A basis that Frobenius permutes',
    beats: [
      { say: 'Let $F = \\mathbb F_{q^n}$ over $\\mathbb F_q$, with $\\varphi(x) = x^q$. Is there some $z$ such that $z, \\varphi(z), \\dots, \\varphi^{n-1}(z)$ is a basis? Such a basis is called normal: $\\varphi$ only moves it one step on.' },
      { say: '$\\varphi$ is a linear map with $\\varphi^n = 1$. By Dedekind $1, \\varphi, \\dots, \\varphi^{n-1}$ are independent. So no polynomial of degree less than $n$ gives $0$ at $\\varphi$. Its minimal polynomial is $x^n - 1$.' },
      { say: 'Its degree is the dimension. So by chapter 12, $F$ is a cyclic module over $\\mathbb F_q[x]$, where $x$ acts as $\\varphi$: $F \\cong \\mathbb F_q[x]/(x^n - 1)$. A generator $z$ gives the normal basis.' },
      { say: 'How many such $z$ are there? As many as units in $\\mathbb F_q[x]/(x^n - 1)$. For $q = 2$, $n = 3$: $x^3 - 1 = (x + 1)(x^2 + x + 1)$, so $(2 - 1)(4 - 1) = 3$.' },
      { say: 'A normal basis exists for every finite Galois extension. For infinite $K$ the proof is different (not proved here).' },
      { say: 'All elements of $\\mathbb F_{2^n}$. Yellow ones give a normal basis. Choose $n$.' },
    ],
    controls: [slider('n', '$n$', 2, 6, 1, 4)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const n = v.n, N = 2 ** n, w = n > 4 ? 8 : n > 2 ? 4 : 2, s = n > 4 ? 23 : 40, S = new Set(normals(n)), h = Math.ceil(N / w), f = { 2: '(x + 1)^2', 3: '(x + 1)(x^2 + x + 1)', 4: '(x + 1)^4', 5: '(x + 1)(x^4 + x^3 + x^2 + x + 1)', 6: '(x + 1)^2(x^2 + x + 1)^2' }[n]; range(N, (i) => g.dot([200 + s * ((i % w) - (w - 1) / 2), 100 + s * (Math.floor(i / w) - (h - 1) / 2)], { c: S.has(i) ? 'yellow' : 'soft', r: n > 4 ? 8 : 12, o: S.has(i) ? 1 : 0.35 })); rowC(g, 0, `x^${n} - 1 = ${f}`, 1, 'blue', 16); rowC(g, 1.3, `${S.size}\\text{ of }${N}\\text{ elements}`, 1, 'yellow', 18); return; }
      const O = [104, 104], P = ring(5, 66, O), o = at(0); P.forEach((p, i) => link(g, p, P[(i + 4) % 5], { gap: 21, bend: 8, c: 'green', w: 2.5, o })); P.forEach((p, i) => node(g, ['z', '\\varphi z', '\\varphi^2z', '\\varphi^3z', '\\varphi^4z'][(5 - i) % 5], p, { r: 18, size: 14, c: 'yellow', fill: 0.3, o })); say(g, '\\varphi', 104, 104, o, 'green', 20); say(g, '\\varphi^n = 1', 304, 44, at(1), 'green', 18); say(g, 'm_\\varphi = x^n - 1', 304, 82, at(1), 'blue', 18); say(g, '(2 - 1)(4 - 1) = 3', 304, 150, at(3), 'pink', 17); rowC(g, 0, '\\mathbb F_{q^n} \\cong \\mathbb F_q[x]/(x^n - 1)', at(2), 'yellow', 18); rowC(g, 1.4, '\\text{also for every finite Galois extension}', at(4), 'soft', 15);
    },
  },
};
void clamp; void hasse;
