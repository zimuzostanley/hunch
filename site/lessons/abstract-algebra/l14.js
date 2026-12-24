// Chapter 14, first part: automorphisms, characters, Artin's theorem, Galois extensions.
import { HUES, clamp, gcd, hud, lerp, link, node, pt, range, ring, rowC, slider } from './lib.js';
import { combo, floorsUp, say } from './l13.js';
const cxm = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]], cxi = (a) => { const n = a[0] ** 2 + a[1] ** 2; return [a[0] / n, -a[1] / n]; }, turn = (t) => [Math.cos(t), Math.sin(t)];
export const plane = (g, O, R, o = 1) => { if (o <= 0) return; g.line([[O[0] - R, O[1]], [O[0] + R, O[1]]], { c: 'soft', w: 1.5, o }); g.line([[O[0], O[1] - R], [O[0], O[1] + R]], { c: 'soft', w: 1.5, o }); };
export const perms = (n) => (n === 1 ? [[0]] : perms(n - 1).flatMap((p) => range(n, (i) => [...p.slice(0, i), n - 1, ...p.slice(i)]))).sort((a, b) => (a.join('') < b.join('') ? -1 : 1));
const P4 = perms(4), sgn = (k) => (k < 0 ? '-' : '+'), pick = (names) => (i) => names[Math.round(i)] ?? '';

export default {
  14: {
    title: 'Symmetries of a field',
    beats: [
      { say: 'Complex conjugation sends $a + bi$ to $a - bi$. It respects $+$ and $\\cdot$, and it does not move any real number. The two roots of $x^2 + 1$ change places.' },
      { say: 'In general let $L/K$ be a field extension. An automorphism of $L$ over $K$ is a bijective homomorphism $\\sigma : L \\to L$ that fixes every element of $K$. These maps form a group, $\\operatorname{Aut}(L/K)$.' },
      { say: 'Let $f \\in K[x]$ and $f(\\alpha) = 0$. Then $f(\\sigma\\alpha) = \\sigma(f(\\alpha)) = 0$, because $\\sigma$ does not move the coefficients. So $\\sigma$ sends roots of $f$ to roots of $f$.' },
      { say: 'Let $L$ be generated over $K$ by the roots of $f$. If we know where $\\sigma$ sends the roots, we know $\\sigma$ everywhere. So $\\operatorname{Aut}(L/K)$ is a group of permutations of the roots.' },
      { say: 'Take $L = \\mathbb Q(\\sqrt 2, \\sqrt 3)$. Each square root may keep its sign or change it. Choose. What happens to $\\sqrt 6 = \\sqrt 2\\sqrt 3$?' },
    ],
    controls: [slider('a', '$\\sqrt 2 \\mapsto$', 0, 1, 1, 1, pick(['√2', '−√2'])), slider('b', '$\\sqrt 3 \\mapsto$', 0, 1, 1, 0, pick(['√3', '−√3']))],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const s = v.a > 0.5 ? -1 : 1, t = v.b > 0.5 ? -1 : 1, X = (x) => 200 + 88 * x, y = 78, L = [['\\sqrt 2', Math.SQRT2, s, 'yellow'], ['\\sqrt 3', Math.sqrt(3), t, 'pink']]; g.line([[30, y], [370, y]], { c: 'soft', w: 2 }); g.dot([200, y], { c: 'soft', r: 3 }); L.forEach(([n, x, q, c], i) => [1, -1].forEach((e) => { const p = [X(e * x), y]; if (q < 0) link(g, p, [X(-e * x), y], { gap: 12, bend: -e * (30 + 18 * i), c, w: 2 }); else g.dot(p, { c, r: 13, ring: true, w: 2 }); g.dot(p, { c, r: 7 }); say(g, `${e < 0 ? '-' : ''}${n}`, p[0] + (i ? 12 : -12) * e, y + 24, 1, c, 14); })); say(g, 'a + b\\sqrt 2 + c\\sqrt 3 + d\\sqrt 6', 200, 160, 1, 'ink', 18); link(g, [200, 172], [200, 198], { gap: 0, c: 'green', w: 2.5 }); rowC(g, -0.4, `a ${sgn(s)} b\\sqrt 2 ${sgn(t)} c\\sqrt 3 ${sgn(s * t)} d\\sqrt 6`, 1, 'green', 19); rowC(g, 1.3, s * t > 0 ? '\\sqrt 6\\text{ stays}' : '\\sqrt 6\\text{ changes its sign}', 1, 'soft', 16); return; }
      const O = [110, 104], z = [46, 38], k = at(0), y = O[1] - z[1] * (1 - 2 * k); plane(g, O, 88); [1, -1].forEach((e) => g.dot([O[0], O[1] - 60 * e], { c: 'yellow', r: 6 })); say(g, 'i', O[0] - 14, O[1] - 60, 1, 'yellow', 16); say(g, '-i', O[0] - 16, O[1] + 60, 1, 'yellow', 16); link(g, [O[0], O[1] - 60], [O[0], O[1] + 60], { gap: 9, bend: -46, c: 'yellow', o: k }); g.dot([O[0] + z[0], O[1] - z[1]], { c: 'soft', r: 6 }); g.dot([O[0] + z[0], y], { c: 'blue', r: 6 }); say(g, 'a + bi', O[0] + z[0] + 30, O[1] - z[1] - 12, 1, 'soft', 15); say(g, 'a - bi', O[0] + z[0] + 30, O[1] + z[1] + 14, clamp(k * 3 - 2), 'blue', 15);
      const o = at(1); say(g, 'L', 270, 46, o, 'yellow', 21); say(g, 'L', 350, 46, o, 'yellow', 21); link(g, [282, 46], [338, 46], { gap: 0, w: 2.5, o }); say(g, '\\sigma', 310, 32, o, 'ink', 17); say(g, 'K', 270, 110, o, 'ink', 20); say(g, 'K', 350, 110, o, 'ink', 20); say(g, '=', 310, 110, o, 'ink', 19); [270, 350].forEach((x) => g.line([[x, 60], [x, 96]], { c: 'soft', w: 2.5, o })); say(g, '\\operatorname{Aut}(L/K)', 310, 158, o, 'green', 18);
      rowC(g, 0, 'f(\\alpha) = 0 \\;\\Rightarrow\\; f(\\sigma\\alpha) = \\sigma(f(\\alpha)) = 0', at(2), 'yellow', 17); rowC(g, 1.4, '\\operatorname{Aut}(L/K)\\text{ permutes the roots of }f', at(3), 'green', 17);
    },
  },
  14.1: {
    title: 'Not every permutation is allowed',
    beats: [
      { say: 'In $\\mathbb Q(\\sqrt 2, \\sqrt 3)$ the polynomial $(x^2 - 2)(x^2 - 3)$ has four roots. Can an automorphism send $\\sqrt 2$ to $\\sqrt 3$? No: $\\sigma(\\sqrt 2)^2 = \\sigma(2) = 2$, but $\\sqrt 3^2 = 3$.' },
      { say: 'Every relation between the roots with coefficients in $K$ must stay true. That is the only condition.' },
      { say: 'Next, $\\mathbb Q(\\sqrt[3]2)$. It is a real field, and it contains only one root of $x^3 - 2$. So $\\sqrt[3]2$ cannot move at all. The group has one element, though the degree is $3$.' },
      { say: 'Now add all roots. $L = \\mathbb Q(\\sqrt[3]2, \\omega)$ has degree $6$. There are $6$ automorphisms (lesson 13.9), and they give all $6$ permutations of the three roots.' },
      { say: 'The four roots of $x^4 - 2$ are $\\pm\\alpha, \\pm i\\alpha$. The relation $\\alpha + (-\\alpha) = 0$ must stay true: opposite roots stay opposite. So of $24$ permutations at most $8$ are allowed.' },
      { say: 'These $8$ are the symmetries of a square. Go through all $24$ permutations of the corners.' },
    ],
    controls: [slider('p', 'permutation', 1, 24, 1, 8)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const end = at(5) > 0, p = end ? P4[v.p - 1] : [0, 1, 2, 3], o = end ? 1 : at(4), O = [90, 104], O2 = [310, 104], A = ring(4, 60, O, 0), B = ring(4, 60, O2, 0), N = ['\\alpha', 'i\\alpha', '-\\alpha', '-i\\alpha'], ok = (p[0] + 2) % 4 === p[2] && (p[1] + 2) % 4 === p[3], inv = range(4, (i) => p.indexOf(i)); [[A, O], [B, O2]].forEach(([S], s) => { [[0, 2, 'yellow'], [1, 3, 'blue']].forEach(([a, b, c]) => { const q = s ? [p[a], p[b]] : [a, b]; g.line([S[q[0]], S[q[1]]], { c, w: 3, o }); }); S.forEach((P, i) => node(g, N[s ? inv[i] : i], P, { r: 17, size: 13, c: HUES[s ? inv[i] : i], fill: 0.4, o })); }); link(g, [180, 104], [220, 104], { gap: 0, w: 3, o }); if (end) { rowC(g, 0, ok ? '\\text{allowed: the diagonals stay diagonals}' : '\\text{not allowed: }\\alpha + (-\\alpha) = 0\\text{ breaks}', 1, ok ? 'green' : 'red', 17); rowC(g, 1.4, ok ? '\\text{one of }8\\text{ symmetries of the square}' : '\\text{one of the }16\\text{ others}', 1, 'soft', 15); } else rowC(g, 0.6, '\\text{opposite roots stay opposite: at most }8\\text{ of }24', o, 'yellow', 17); return; }
      const w = at(2), k = 1 - w; if (k > 0) { const X = (x) => 200 + 88 * x, y = 104; g.line([[30, y], [370, y]], { c: 'soft', w: 2, o: k }); [['\\sqrt 2', Math.SQRT2, 'yellow', -12], ['\\sqrt 3', Math.sqrt(3), 'pink', 12]].forEach(([n, x, c, d]) => [1, -1].forEach((e) => { g.dot([X(e * x), y], { c, r: 8, o: k }); say(g, `${e < 0 ? '-' : ''}${n}`, X(e * x) + d * e, y + 24, k, c, 14); })); link(g, [X(Math.SQRT2), y], [X(Math.sqrt(3)), y], { gap: 6, bend: 30, c: 'red', o: k * at(0) }); say(g, '2 \\ne 3', X(1.57), 52, k * at(0), 'red', 17); say(g, '\\text{every relation over }K\\text{ stays true}', 200, 168, k * at(1), 'green', 16); }
      const O = [110, 104], P = ring(3, 70, O, 0), full = at(3); plane(g, O, 90, w); P.forEach((p, i) => node(g, i ? (i === 1 ? '\\omega\\alpha' : '\\omega^2\\alpha') : '\\alpha', p, { r: 17, size: 12, c: i ? (full ? 'pink' : 'soft') : 'yellow', o: w * (i ? 0.45 + 0.55 * full : 1), fill: 0.35 })); say(g, '\\mathbb Q(\\sqrt[3]2)', 300, 42, w, 'yellow', 19); say(g, '\\text{degree }3\\text{, group }\\{1\\}', 300, 74, w, 'ink', 16); say(g, '\\mathbb Q(\\sqrt[3]2, \\omega)', 300, 130, full, 'pink', 19); say(g, '\\text{degree }6\\text{, group }S_3', 300, 162, full, 'ink', 16); [[0, 1], [1, 2], [2, 0]].forEach(([a, b]) => link(g, P[a], P[b], { gap: 19, bend: 14, c: 'pink', o: full })); rowC(g, 0.6, '|\\operatorname{Aut}(L/K)|\\text{ can be smaller than }[L : K]', w, 'yellow', 17);
    }, fade: [4],
  },
  14.2: {
    title: 'Different maps are independent',
    beats: [
      { say: 'Let $G$ be a group and $L$ a field. A character is a homomorphism $\\chi : G \\to L^\\times$. Take different characters $\\chi_1, \\dots, \\chi_n$. Can $a_1\\chi_1(x) + \\dots + a_n\\chi_n(x) = 0$ hold for all $x$?' },
      { say: 'Suppose yes, with not all $a_i = 0$. Choose such a relation with as few terms as possible. One term alone is never $0$, so there are at least two.' },
      { say: '$\\chi_1 \\ne \\chi_2$, so $\\chi_1(y) \\ne \\chi_2(y)$ for some $y$. Put $yx$ in place of $x$: each term gets a factor $\\chi_i(y)$.' },
      { say: 'Multiply the first relation by $\\chi_1(y)$ instead, and subtract. The first term goes away. The second stays, because $\\chi_1(y) \\ne \\chi_2(y)$. This relation is shorter: a contradiction.' },
      { say: 'So different characters are always linearly independent (Dedekind). Each automorphism of $L$ is a character of the group $L^\\times$. So different automorphisms are independent too.' },
      { say: 'Characters of $\\mathbb Z/8$: $\\chi_j(x) = \\zeta^{jx}$. Choose two. The bars show $|\\chi_j(x) + \\chi_k(x)|$. For $j \\ne k$ some are $0$, but never all.' },
    ],
    controls: [slider('j', '$j$', 0, 7, 1, 1), slider('k', '$k$', 0, 7, 1, 3)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const zero = range(8).filter((x) => Math.hypot(...[0, 1].map((s) => (s ? Math.sin : Math.cos)((v.j * x * Math.PI) / 4) + (s ? Math.sin : Math.cos)((v.k * x * Math.PI) / 4))) < 1e-9); range(8, (x) => { const X = 46 + 44 * x, A = turn((v.j * x * Math.PI) / 4), B = turn((v.k * x * Math.PI) / 4), h = Math.hypot(A[0] + B[0], A[1] + B[1]); [[A, 'yellow', 36], [B, 'blue', 76]].forEach(([z, c, y]) => { g.circle([X, y], 14, { c: 'soft', w: 1.5 }); link(g, [X, y], [X + 14 * z[0], y - 14 * z[1]], { gap: 0, c, w: 2.5, head: false }); }); g.line([[X, 176], [X, 176 - 34 * h]], { c: 'green', w: 14 }); if (h < 1e-9) g.dot([X, 176], { c: 'red', r: 5 }); say(g, String(x), X, 194, 1, 'soft', 14); }); say(g, '\\chi_j', 16, 36, 1, 'yellow', 15); say(g, '\\chi_k', 16, 76, 1, 'blue', 15); rowC(g, 0.6, v.j === v.k ? '\\text{the same character twice}' : zero.length ? `\\text{zero at }x = ${zero.join(', ')}\\text{ only}` : '\\text{never zero}', 1, 'yellow', 17); return; }
      const cut = at(3), q = at(2), y1 = 40, y2 = 86, y3 = 146, X = [80, 180, 300], c = ['yellow', 'blue', 'green']; ['a_1\\chi_1(x)', 'a_2\\chi_2(x)', '\\cdots + a_n\\chi_n(x)'].forEach((s, i) => { say(g, s, X[i], y1, at(0) * (1 - q), c[i], 17); say(g, `\\chi_${i < 2 ? i + 1 : 'n'}(y)\\,a_${i < 2 ? i + 1 : 'n'}\\chi_${i < 2 ? i + 1 : 'n'}(x)`, [76, 190, 316][i], y1, q, c[i], 14); say(g, `\\chi_1(y)\\,a_${i < 2 ? i + 1 : 'n'}\\chi_${i < 2 ? i + 1 : 'n'}(x)`, [76, 190, 316][i], y2, cut, c[i], 14); }); [133, 251].forEach((x, i) => { say(g, '+', [128, 236][i], y1, at(0) * (1 - q), 'ink', 16); say(g, '+', x, y1, q, 'ink', 16); say(g, '+', x, y2, cut, 'ink', 16); }); say(g, '-', 14, y2, cut, 'red', 20); g.line([[20, 112], [380, 112]], { c: 'soft', w: 2, o: cut }); say(g, '0', 76, y3, cut, 'yellow', 18); say(g, '(\\chi_2(y) - \\chi_1(y))\\,a_2\\chi_2(x) + \\cdots', 240, y3, cut, 'blue', 15); say(g, '= 0\\text{ for all }x\\;?', 200, 86, at(0) * (1 - q), 'ink', 18); say(g, '\\text{as few terms as possible}', 200, 126, at(1) * (1 - q), 'pink', 16); say(g, '\\text{shorter}', 200, 178, cut, 'red', 16);
      rowC(g, 0.6, '\\text{different characters are linearly independent}', at(4), 'green', 17);
    },
  },
  14.3: {
    title: 'As many symmetries as the degree',
    beats: [
      { say: 'Let $e_1, \\dots, e_n$ be a basis of $L$ over $K$, and $\\sigma_1, \\dots, \\sigma_m$ automorphisms over $K$. The table shows $\\sigma_i(e_j)$. If $m > n$, the $n$ equations $\\sum_i x_i\\sigma_i(e_j) = 0$ have a solution $x \\ne 0$.' },
      { say: 'Then $\\sum_i x_i\\sigma_i(z) = 0$ for every $z \\in L$, since $z = \\sum k_je_j$ with $k_j \\in K$. But the $\\sigma_i$ are independent. So $m \\le n$: always $|\\operatorname{Aut}(L/K)| \\le [L : K]$.' },
      { say: 'Now start with a finite group $G$ of automorphisms of $L$. Its fixed field $L^G$ is the set of all $z$ with $\\sigma(z) = z$ for all $\\sigma \\in G$. By what we know, $|G| \\le [L : L^G]$.' },
      { say: 'Suppose $L$ contains more than $|G|$ elements $e_1, \\dots, e_m$ independent over $L^G$. Then the $|G|$ equations $\\sum_j \\sigma(e_j)x_j = 0$ have a solution $x \\ne 0$. Take one with the most zeros, and some $x_j = 1$.' },
      { say: 'Apply $\\tau \\in G$ to all equations. The rows only change places, so $\\tau(x)$ is a solution too. $x - \\tau(x)$ has one more zero, so it is $0$. So all $x_j$ lie in $L^G$.' },
      { say: 'The row of $\\sigma = 1$ says $\\sum e_jx_j = 0$: the $e_j$ were dependent. So $[L : L^G] = |G|$ (Artin). And $\\operatorname{Aut}(L/L^G)$ has at most $|G|$ elements, so it is $G$ itself.' },
      { say: 'Choose the size of a cyclic $G$, and $\\tau = \\sigma^t$. Row $\\sigma^i$ becomes row $\\tau\\sigma^i$, and this was one of the old rows.' },
    ],
    controls: [slider('n', '$|G|$', 2, 5, 1, 3), slider('t', '$t$', 0, 4, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, second = end || at(3) > 0, n = end ? v.n : 3, t = end ? v.t % n : 1, m = second ? n + 1 : 3, rows = second ? n : 4, sx = 52, sy = Math.min(38, 170 / rows), x0 = 90, y0 = 34, slide = end ? 1 : at(4), o = second ? (end ? 1 : at(3)) : at(0);
      range(m, (j) => { say(g, `e_{${j + 1}}`, x0 + sx * (j + 0.5), y0 - 14, o, 'yellow', 15); }); range(rows, (i) => { const y = y0 + sy * (i + 0.5), to = second ? y0 + sy * (((i - t + n) % n) + 0.5) : y, yy = y + (to - y) * slide, nm = i ? `\\sigma${i > 1 ? `^{${i}}` : ''}` : '1', far = (s, q) => say(g, s, x0 - 28, y, o * q, second ? 'ink' : HUES[i], 16); if (second) { far(nm, clamp(1 - 2 * slide)); far(`\\tau${i ? nm : ''}`, clamp(2 * slide - 1)); } else far(`\\sigma_{${i + 1}}`, 1); range(m, (j) => { g.rect(x0 + sx * j + 2, yy - sy / 2 + 2, sx - 4, sy - 4, { c: HUES[i], fill: 0.28, w: 1.5, o }); say(g, `${second ? (i ? `\\sigma${i > 1 ? `^{${i}}` : ''}\\,` : '') : `\\sigma_{${i + 1}}`}e_{${j + 1}}`, x0 + sx * (j + 0.5), yy, o, 'ink', 13); }); });
      if (!second) { say(g, 'x_1, \\dots, x_4', 330, 70, at(0), 'pink', 16); say(g, '4 > 3', 330, 104, at(0), 'red', 17); }
      if (end) { rowC(g, 0.6, `\\tau = \\sigma${t > 1 ? `^{${t}}` : t ? '' : '^0 = 1'}\\text{ sends the equations to each other}`, 1, 'pink', 16); return; }
      if (second) { say(g, '\\tau(x_j) = x_j', 340, 140, at(4), 'pink', 15); rowC(g, 0, '\\sum_j \\sigma(e_j)\\,x_j = 0\\text{ for all }\\sigma \\in G', at(3), 'yellow', 16); rowC(g, 1.4, '[L : L^G] = |G|,\\quad \\operatorname{Aut}(L/L^G) = G', at(5), 'green', 18); } else { rowC(g, 0, '|\\operatorname{Aut}(L/K)| \\le [L : K]', at(1), 'yellow', 18); rowC(g, 1.4, 'L^G = \\{z \\in L : \\sigma(z) = z\\text{ for all }\\sigma \\in G\\}', at(2), 'green', 16); }
    }, fade: [3],
  },
  14.4: {
    title: 'Functions that a group does not change',
    beats: [
      { say: 'Let $L = \\mathbb C(t)$ be the field of rational functions. $\\sigma : t \\mapsto -t$ gives an automorphism. It fixes $t^2$. Which field is $L^G$ for $G = \\{1, \\sigma\\}$?' },
      { say: 'Let $u = \\frac fg$ in lowest terms. By lesson 13.21, $[\\mathbb C(t) : \\mathbb C(u)]$ is the larger of $\\deg f$ and $\\deg g$. For $u = t^2$ it is $2 = |G|$. So $L^G = \\mathbb C(t^2)$: nothing is missing.' },
      { say: 'This is a method. Find some $u$ that $G$ does not change, with degree $|G|$. Then $\\mathbb C(u) \\subseteq L^G$, and both have the same degree below $L$. So they are equal.' },
      { say: 'With $t \\mapsto \\frac 1t$ as well, $G$ has four elements: $t, -t, \\frac 1t, -\\frac 1t$. Try $u = t^2 + \\frac{1}{t^2} = \\frac{t^4 + 1}{t^2}$. It is fixed, and its degree is $4$. Done.' },
      { say: '$t \\mapsto 1 - t$ and $t \\mapsto \\frac 1t$ generate six maps, a copy of $S_3$. Here $u = \\frac{(t^2 - t + 1)^3}{t^2(t-1)^2}$ has degree $6$ and is fixed.' },
      { say: 'Choose $n$. $t \\mapsto \\zeta_nt$ and $t \\mapsto \\frac 1t$ generate $2n$ maps. $u = t^n + t^{-n}$ takes the same value at all $2n$ points. Move $t$.' },
    ],
    controls: [slider('n', '$n$', 1, 6, 1, 3), slider('w', 'angle', 0, 60, 1, 25), slider('r', 'distance', 0.5, 1, 0.01, 0.75, (x) => x.toFixed(2))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, six = end ? 0 : at(4), n = end ? v.n : 2, T = end ? v.w : 25, r = end ? v.r : 0.72, s = 46, O = [116, 104], z = turn((T * Math.PI) / 180).map((x) => x * r); plane(g, O, 96); g.circle(O, s, { c: 'soft', w: 1.5 }); let pts; if (six > 0) { const i1 = cxi(z), om = [1 - z[0], -z[1]], a = cxi(om), b = [1 - i1[0], -i1[1]]; pts = [z, i1, om, a, b, cxi(b)]; } else pts = range(n).flatMap((k) => { const w = cxm(z, turn((2 * Math.PI * k) / n)); return [w, cxi(w)]; }); pts.forEach((p, i) => { const inv = i % 2 === 1, q = end || six ? 1 : i === 0 ? 1 : i === 2 ? at(0) : at(3); g.dot([O[0] + s * p[0], O[1] - s * p[1]], { c: six ? HUES[i] : inv ? 'pink' : 'yellow', r: 7, o: q }); }); say(g, 't', O[0] + s * z[0] + 14, O[1] - s * z[1] - 4, 1, 'yellow', 16);
      if (end) { const w = turn((n * T * Math.PI) / 180), u = [(r ** n + r ** -n) * w[0], (r ** n - r ** -n) * w[1]], f = (x) => { const y = x.toFixed(2); return y === '-0.00' ? '0.00' : y; }; say(g, `|G| = ${2 * n}`, 306, 44, 1, 'ink', 19); say(g, `u = t${n > 1 ? `^{${n}}` : ''} + t^{-${n}}`, 306, 86, 1, 'yellow', 19); say(g, `u = ${f(u[0])} ${u[1] < 0 ? '-' : '+'} ${f(Math.abs(u[1]))}\\,i`, 306, 124, 1, 'green', 16); rowC(g, 0.8, `\\mathbb C(t)^G = \\mathbb C(t${n > 1 ? `^{${n}}` : ''} + t^{-${n}})`, 1, 'green', 19); return; }
      const k = 1 - six; say(g, 't \\mapsto -t', 306, 34, at(0) * k, 'yellow', 17); say(g, 'u = t^2', 306, 64, at(1) * k, 'green', 17); say(g, 't \\mapsto \\frac 1t', 306, 104, at(3) * k, 'pink', 18); say(g, 'u = t^2 + \\frac{1}{t^2}', 306, 150, at(3) * k, 'green', 17); say(g, 't,\\; \\tfrac 1t,\\; 1 - t', 306, 42, six, 'ink', 17); say(g, '\\tfrac{1}{1-t},\\; \\tfrac{t-1}{t},\\; \\tfrac{t}{t-1}', 306, 82, six, 'ink', 17); say(g, 'u = \\frac{(t^2 - t + 1)^3}{t^2(t-1)^2}', 306, 140, six, 'green', 18);
      rowC(g, 0, '[\\mathbb C(t) : \\mathbb C(u)] = \\max(\\deg f, \\deg g)', at(1), 'yellow', 17); rowC(g, 1.4, 'u\\text{ fixed, of degree }|G| \\;\\Rightarrow\\; \\mathbb C(t)^G = \\mathbb C(u)', at(2), 'green', 16);
    }, fade: [4],
  },
  14.5: {
    title: 'Four ways to say Galois',
    beats: [
      { say: 'Let $L/K$ be finite and $G = \\operatorname{Aut}(L/K)$. We know $|G| \\le [L : K]$. If $|G| = [L : K]$, then $L/K$ is called a Galois extension, and $G = \\operatorname{Gal}(L/K)$ is its Galois group.' },
      { say: 'Then $L^G = K$. For $K \\subseteq L^G \\subseteq L$, and by Artin $[L : L^G] = |G| = [L : K]$. So there is no room between $K$ and $L^G$.' },
      { say: 'If $L^G = K$: let $\\alpha \\in L$ have the different images $\\alpha_1, \\dots, \\alpha_r$ under $G$. $\\prod (x - \\alpha_i)$ is not changed by $G$, so it lies in $K[x]$. The minimal polynomial of $\\alpha$ divides it.' },
      { say: 'So that polynomial splits in $L$ with different roots: $L/K$ is normal and separable. Multiply the different minimal polynomials of some generators: $L$ is the splitting field of a separable polynomial.' },
      { say: 'And then $|G| = [L : K]$: extend the identity of $K$ root by root (lesson 13.9). In each step there are as many choices as the degree, because all roots are different and lie in $L$.' },
      { say: 'The circle is closed: all four statements say the same. Now test some extensions.' },
    ],
    controls: [slider('k', 'example', 1, 8, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const [L, K, d, a, why] = [['\\mathbb Q(\\sqrt 5)', '\\mathbb Q', 2, 2, 'x^2 - 5'], ['\\mathbb Q(\\sqrt[3]2)', '\\mathbb Q', 3, 1, '\\text{not normal}'], ['\\mathbb Q(\\sqrt[3]2, \\omega)', '\\mathbb Q', 6, 6, 'x^3 - 2'], ['\\mathbb Q(\\sqrt[4]2)', '\\mathbb Q', 4, 2, '\\text{not normal}'], ['\\mathbb Q(\\sqrt[4]2)', '\\mathbb Q(\\sqrt 2)', 2, 2, 'x^2 - \\sqrt 2'], ['\\mathbb Q(\\sqrt[4]2, i)', '\\mathbb Q', 8, 8, 'x^4 - 2'], ['\\mathbb F_{8}', '\\mathbb F_2', 3, 3, 'x^8 - x'], ['\\mathbb F_3(s)', '\\mathbb F_3(s^3)', 3, 1, '\\text{not separable}']][v.k - 1]; floorsUp(g, 80, [[K, 1, 'ink'], [L, 1, 'yellow', d]], { y: 150, h: 92, size: 20 }); [['[L : K]', d, 'yellow', 62], ['|G|', a, 'green', 112]].forEach(([s, k, c, y]) => { say(g, s, 190, y, 1, c, 17); range(k, (i) => g.dot([236 + 20 * i, y], { c, r: 7 })); }); rowC(g, 0, a === d ? '\\text{Galois}' : '\\text{not Galois}', 1, a === d ? 'green' : 'red', 20); rowC(g, 1.3, a === d ? `\\text{splitting field of }${why}` : why, 1, 'soft', 16); return; }
      const B = [[100, 46, '|G| = [L : K]'], [300, 46, 'L^G = K'], [300, 150, '\\text{normal, separable}'], [100, 150, '\\text{splitting field}']], on = [at(0), at(1), at(3), at(3)]; B.forEach(([x, y, s], i) => { g.rect(x - 78, y - 22, 156, 44, { c: HUES[i], w: 2, fill: 0.06 + 0.2 * on[i], o: 0.35 + 0.65 * on[i] }); say(g, s, x, y, 0.35 + 0.65 * on[i], HUES[i], 17); }); [[[180, 46], [220, 46], at(1)], [[300, 70], [300, 126], at(3)], [[220, 150], [180, 150], at(3)], [[100, 126], [100, 70], at(4)]].forEach(([a, b, o]) => link(g, a, b, { gap: 0, c: 'ink', w: 3, o })); say(g, '\\text{Artin}', 200, 12, at(1), 'soft', 15); say(g, '\\textstyle\\prod (x - \\alpha_i)', 246, 98, at(2), 'pink', 15); say(g, '\\text{choices}', 142, 98, at(4), 'soft', 15);
      rowC(g, 0.6, '\\textstyle\\prod_{i}(x - \\alpha_i) \\in L^G[x] = K[x]', at(2), 'pink', 17);
    },
  },
  14.6: {
    title: 'Galois in towers, and the closure',
    beats: [
      { say: 'Let $L/K$ be Galois and $K \\subseteq M \\subseteq L$. Then $L/M$ is Galois: $L$ is the splitting field of the same polynomial, now over $M$.' },
      { say: 'But $M/K$ need not be Galois: $\\mathbb Q(\\sqrt[3]2)$ lies inside $\\mathbb Q(\\sqrt[3]2, \\omega)$, and it is not normal over $\\mathbb Q$.' },
      { say: 'And two Galois steps need not give a Galois extension. $\\mathbb Q(\\sqrt[4]2)$ over $\\mathbb Q(\\sqrt 2)$ over $\\mathbb Q$: both steps have degree $2$. But $\\mathbb Q(\\sqrt[4]2)$ does not contain $i\\sqrt[4]2$.' },
      { say: 'Every finite separable extension $M = K(\\alpha)$ lies in a smallest Galois extension: the splitting field of the minimal polynomial of $\\alpha$. It is called the Galois closure of $M$.' },
      { say: 'Its group permutes the $n$ roots, and it can send each root to each other root. So its order is a multiple of $n$ and a divisor of $n!$. For $n = 3$ it is $3$ or $6$.' },
      { say: 'Choose a cubic polynomial. If it is irreducible: the closure has degree $3$ exactly when $D = -4p^3 - 27q^2$ is a square.' },
    ],
    controls: [slider('p', '$p$', -9, 3, 1, -3), slider('q', '$q$', -9, 9, 1, 1)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const { p, q } = v, D = -4 * p ** 3 - 27 * q * q, rat = range(21, (i) => i - 10).some((x) => x ** 3 + p * x + q === 0), sq = D > 0 && Number.isInteger(Math.sqrt(D)), S = (x) => 200 + 48 * x, Y = (y) => 104 - 4.2 * y; g.line([[20, 104], [380, 104]], { c: 'soft', w: 2 }); const pts = range(121, (i) => -3.8 + (7.6 * i) / 120).map((x) => [S(x), Y(x ** 3 + p * x + q)]).filter(([, y]) => y > 8 && y < 200); g.line(pts, { c: 'blue', w: 3 }); rowC(g, -0.3, `x^3${p ? combo([[1, ''], [p, 'x']]).slice(1) : ''}${q ? combo([[1, ''], [q, '']]).slice(1) : ''},\\quad D = ${D}`, 1, 'blue', 17); rowC(g, 1.3, rat ? '\\text{a rational root: not irreducible}' : sq ? `D = ${Math.sqrt(D)}^2\\text{: closure of degree }3` : '\\text{no square: closure of degree }6', 1, rat ? 'soft' : sq ? 'green' : 'yellow', 17); return; }
      const T = [[70, [['K', 1], ['M', 1, 'blue'], ['L', 1, 'yellow']], at(0)], [200, [['\\mathbb Q', 1], ['\\mathbb Q(\\sqrt[3]2)', 1, 'blue'], ['\\mathbb Q(\\sqrt[3]2, \\omega)', 1, 'yellow']], at(1)], [330, [['\\mathbb Q', 1], ['\\mathbb Q(\\sqrt 2)', 1, 'blue'], ['\\mathbb Q(\\sqrt[4]2)', 1, 'yellow']], at(2)]], y = [172, 104, 36]; T.forEach(([x, L, o]) => floorsUp(g, x, L.map(([s, a, c]) => [s, a, c]), { y: 172, h: 68, o, size: 16 })); const mark = (x, i, s, c, o) => say(g, s, x + 26, (y[i] + y[i + 1]) / 2, o, c, 13); mark(70, 1, '\\text{Galois}', 'green', at(0)); mark(200, 0, '\\text{not}', 'red', at(1)); mark(200, 1, '\\text{Galois}', 'green', at(1)); [0, 1].forEach((i) => mark(330, i, '\\text{Galois}', 'green', at(2))); link(g, [298, 160], [298, 50], { gap: 0, bend: 26, c: 'red', head: false, dash: [5, 4], o: at(2) }); link(g, [48, 160], [48, 48], { gap: 0, bend: 26, c: 'green', head: false, dash: [5, 4], o: at(0) });
      rowC(g, 0, '\\text{Galois closure of }K(\\alpha)\\text{: add all roots}', at(3), 'yellow', 17); rowC(g, 1.4, 'n \\;\\big|\\; |G| \\;\\big|\\; n!', at(4), 'green', 18);
    },
  },
};
void gcd; void lerp; void pt;
