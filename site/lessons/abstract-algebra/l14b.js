// Chapter 14, second part: the fundamental theorem, compositums, norms and traces.
import { HUES, clamp, gcd, hasse, hud, link, node, pt, range, ring, rowC, slider } from './lib.js';
import { combo, floorsUp, say } from './l13.js';
import { plane } from './l14.js';
const divs = (n) => range(n, (i) => i + 1).filter((d) => n % d === 0);
// S_3 on the three roots of x^3 - 2, numbered 1, 2, 3.
const H3 = [{ n: '1', p: [[0, 1, 2]], f: '\\mathbb Q(\\sqrt[3]2, \\omega)', s: 'L' }, { n: '\\langle(2\\,3)\\rangle', p: [[0, 1, 2], [0, 2, 1]], f: '\\mathbb Q(\\alpha_1)' }, { n: '\\langle(1\\,3)\\rangle', p: [[0, 1, 2], [2, 1, 0]], f: '\\mathbb Q(\\alpha_2)' }, { n: '\\langle(1\\,2)\\rangle', p: [[0, 1, 2], [1, 0, 2]], f: '\\mathbb Q(\\alpha_3)' }, { n: 'A_3', p: [[0, 1, 2], [1, 2, 0], [2, 0, 1]], f: '\\mathbb Q(\\omega)' }, { n: 'S_3', p: [[0, 1, 2], [0, 2, 1], [2, 1, 0], [1, 0, 2], [1, 2, 0], [2, 0, 1]], f: '\\mathbb Q' }];
const PG = { 0: [100, 178], 1: [38, 112], 2: [84, 112], 3: [130, 112], 4: [180, 100], 5: [100, 22] }, EG = [[0, 1], [0, 2], [0, 3], [0, 4], [1, 5], [2, 5], [3, 5], [4, 5]];
const PF = Object.fromEntries(Object.entries(PG).map(([k, [x, y]]) => [k, [x + 200, 200 - y]]));
// D_4 on the four roots a, ia, -a, -ia of x^4 - 2: r turns, s is complex conjugation. An element is [i, j] for r^i s^j.
const D4 = [['1', [[0, 0]], '\\mathbb Q(\\alpha, i)', 8], ['\\langle s\\rangle', [[0, 0], [0, 1]], '\\mathbb Q(\\alpha)', 4], ['\\langle r^2s\\rangle', [[0, 0], [2, 1]], '\\mathbb Q(i\\alpha)', 4], ['\\langle r^2\\rangle', [[0, 0], [2, 0]], '\\mathbb Q(\\sqrt 2, i)', 4], ['\\langle rs\\rangle', [[0, 0], [1, 1]], '\\mathbb Q((1 + i)\\alpha)', 4], ['\\langle r^3s\\rangle', [[0, 0], [3, 1]], '\\mathbb Q((1 - i)\\alpha)', 4], ['\\langle r^2, s\\rangle', [[0, 0], [2, 0], [0, 1], [2, 1]], '\\mathbb Q(\\sqrt 2)', 2], ['\\langle r\\rangle', [[0, 0], [1, 0], [2, 0], [3, 0]], '\\mathbb Q(i)', 2], ['\\langle r^2, rs\\rangle', [[0, 0], [2, 0], [1, 1], [3, 1]], '\\mathbb Q(i\\sqrt 2)', 2], ['D_4', range(8, (k) => [k % 4, k >> 2]), '\\mathbb Q', 1]];
const P4 = [[100, 176], [24, 128], [62, 128], [100, 128], [138, 128], [176, 128], [48, 74], [100, 74], [152, 74], [100, 24]], E4 = [[0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [1, 6], [2, 6], [3, 6], [3, 7], [3, 8], [4, 8], [5, 8], [6, 9], [7, 9], [8, 9]];
const act4 = ([i, j], k) => (((j ? -k : k) + i) % 4 + 4) % 4;

export default {
  14.7: {
    title: 'Two pictures, one upside down',
    beats: [
      { say: 'Let $L = \\mathbb Q(\\sqrt[3]2, \\omega)$. Its group $G = S_3$ permutes the roots $\\alpha_1, \\alpha_2, \\alpha_3$ of $x^3 - 2$. To every subgroup $H$ belongs the field $L^H$ of all elements that $H$ does not change.' },
      { say: '$H = 1$ changes nothing, so $L^H = L$. $H = G$ leaves only $\\mathbb Q$, because $L/\\mathbb Q$ is Galois.' },
      { say: '$H = \\{e, (2\\,3)\\}$ fixes $\\alpha_1 = \\sqrt[3]2$. The degree $[L : L^H]$ is $|H| = 2$. So $L^H$ has degree $3$, and it is $\\mathbb Q(\\alpha_1)$. The same with $\\alpha_2$ and $\\alpha_3$.' },
      { say: '$A_3$ turns the three roots round. It moves each root, but it fixes $\\omega = \\alpha_2/\\alpha_1 = \\alpha_3/\\alpha_2$. So $L^{A_3} = \\mathbb Q(\\omega)$.' },
      { say: 'A larger group fixes fewer elements: from $H_1 \\subseteq H_2$ follows $L^{H_1} \\supseteq L^{H_2}$. So the picture of the fields is the picture of the subgroups, upside down.' },
      { say: 'The fundamental theorem: for every finite Galois extension $L/K$ this gives all fields between $K$ and $L$, each once. $[L : L^H] = |H|$ and $[L^H : K] = [G : H]$.' },
      { say: 'Choose a subgroup. Its field lights up. The brackets join roots that are moved to each other.' },
    ],
    controls: [slider('h', 'subgroup', 1, 6, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, k = end ? v.h - 1 : -1, show = (i) => (end ? 1 : i === 0 || i === 5 ? at(1) : i === 4 ? at(3) : at(2)), N = ['1', '(2\\,3)', '(1\\,3)', '(1\\,2)', 'A_3', 'S_3'], F = ['L', '\\alpha_1', '\\alpha_2', '\\alpha_3', '\\omega', '\\mathbb Q'];
      say(g, 'G', 20, 22, 1, 'blue', 19); say(g, 'L', 220, 22, 1, 'yellow', 19); EG.forEach(([a, b]) => { g.line([PG[a], PG[b]], { c: 'soft', w: 2, o: end ? 0.7 : at(0) * 0.7 }); g.line([PF[a], PF[b]], { c: 'soft', w: 2, o: Math.min(show(a), show(b)) * 0.7 }); }); range(6, (i) => { const lit = i === k; node(g, N[i], PG[i], { r: 19, size: 13, c: lit ? 'yellow' : 'blue', fill: lit ? 0.7 : 0.25, o: end ? 1 : at(0) }); node(g, F[i], PF[i], { r: 17, size: 14, c: lit ? 'yellow' : 'pink', fill: lit ? 0.7 : 0.25, o: show(i) }); }); if (!end && at(4)) { link(g, [12, 180], [12, 50], { gap: 0, c: 'green', w: 2.5, o: at(4) }); link(g, [212, 180], [212, 50], { gap: 0, c: 'green', w: 2.5, o: at(4) }); }
      if (end) { const h = H3[k]; range(3, (i) => { const x = 40 + 34 * i; g.text(String(i + 1), [x, 262], { size: 14, c: HUES[i] }); }); const seen = new Set(); h.p.forEach((p) => p.forEach((y, x) => { if (x < y && !seen.has(`${x}${y}`)) { seen.add(`${x}${y}`); g.line([[44 + 34 * x, 246 - 0], [44 + 34 * x, 240 - 6 * (y - x)], [36 + 34 * y, 240 - 6 * (y - x)], [36 + 34 * y, 246]], { c: 'yellow', w: 2.5 }); } })); say(g, `H = ${h.n}`, 270, 222, 1, 'yellow', 17); say(g, `L^H = ${h.f}`, 270, 248, 1, 'green', 17); say(g, `[L : L^H] = ${h.p.length},\\quad [L^H : \\mathbb Q] = ${6 / h.p.length}`, 270, 276, 1, 'ink', 15); return; }
      rowC(g, 0, 'L^H = \\{z \\in L : h(z) = z\\text{ for all }h \\in H\\}', at(0), 'yellow', 16); rowC(g, 1.1, 'H_1 \\subseteq H_2 \\;\\Rightarrow\\; L^{H_1} \\supseteq L^{H_2}', at(4), 'green', 16); rowC(g, 2.2, '[L : L^H] = |H|,\\quad [L^H : K] = [G : H]', at(5), 'ink', 16);
    },
  },
  14.8: {
    title: 'Why the picture is complete',
    beats: [
      { say: 'Start with a subgroup $H$ and go to $L^H$. By Artin the automorphisms of $L$ over $L^H$ are exactly $H$. So we come back to $H$.' },
      { say: 'Start with a field $M$ between $K$ and $L$. $L/M$ is Galois, with a group $H$. So the elements fixed by $H$ are exactly $M$. We come back to $M$. So subgroups and fields correspond, one to one.' },
      { say: 'Now let $\\sigma \\in G$ move a field: $M \\mapsto \\sigma(M)$. $h$ fixes $x$ exactly when $\\sigma h\\sigma^{-1}$ fixes $\\sigma(x)$. So if $M$ belongs to $H$, then $\\sigma(M)$ belongs to $\\sigma H\\sigma^{-1}$.' },
      { say: '$M/K$ is normal exactly when $\\sigma(M) = M$ for all $\\sigma \\in G$: roots go to all other roots of the same polynomial. So $M/K$ is normal exactly when $H$ is a normal subgroup.' },
      { say: 'In this case each $\\sigma \\in G$ can be restricted to $M$. This gives $G \\to \\operatorname{Gal}(M/K)$ with kernel $H$. It is onto, by counting: $|G|/|H| = [M : K]$. So $\\operatorname{Gal}(M/K) \\cong G/H$.' },
      { say: 'For $x^3 - 2$: choose a permutation $\\sigma$ of the roots, and a field. Conjugate subgroups belong to fields that $G$ moves to each other. Only $\\mathbb Q(\\omega)$ stays, because $A_3$ is normal.' },
    ],
    controls: [slider('s', '$\\sigma$', 1, 6, 1, 2, (i) => ['e', '(2 3)', '(1 3)', '(1 2)', '(1 2 3)', '(1 3 2)'][Math.round(i) - 1] ?? ''), slider('m', 'field', 1, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const p = [[0, 1, 2], [0, 2, 1], [2, 1, 0], [1, 0, 2], [1, 2, 0], [2, 0, 1]][v.s - 1], m = v.m - 1, X = [70, 150, 230, 330], N = ['\\mathbb Q(\\alpha_1)', '\\mathbb Q(\\alpha_2)', '\\mathbb Q(\\alpha_3)', '\\mathbb Q(\\omega)'], to = m < 3 ? p[m] : 3; X.forEach((x, i) => { g.line([[200, 30], [x, 88]], { c: 'soft', w: 2 }); g.line([[200, 178], [x, 122]], { c: 'soft', w: 2 }); g.rect(x - 36, 88, 72, 34, { c: i === to ? 'yellow' : i === m ? 'blue' : 'soft', w: 2.5, fill: i === to || i === m ? 0.3 : 0.05 }); say(g, N[i], x, 105, 1, 'ink', 16); }); say(g, 'L', 200, 18, 1, 'yellow', 19); say(g, '\\mathbb Q', 200, 192, 1, 'ink', 19); if (to !== m) link(g, [X[m], 86], [X[to], 86], { gap: 4, bend: to > m ? 34 : -34, c: 'yellow', w: 3 }); const T = ['(2\\,3)', '(1\\,3)', '(1\\,2)']; rowC(g, 0.2, `\\sigma(${N[m]}) = ${N[to]}`, 1, 'yellow', 18); rowC(g, 1.5, m < 3 ? `\\sigma\\,\\langle${T[m]}\\rangle\\,\\sigma^{-1} = \\langle${T[to]}\\rangle` : '\\sigma A_3\\sigma^{-1} = A_3\\text{: normal}', 1, m < 3 ? 'blue' : 'green', 18); return; }
      const a = at(0), b = at(1), c = at(2); g.rect(24, 24, 120, 76, { c: 'blue', w: 2, fill: 0.08 }); g.rect(256, 24, 120, 76, { c: 'pink', w: 2, fill: 0.08 }); say(g, '\\text{subgroups}', 84, 40, 1, 'blue', 15); say(g, '\\text{fields}', 316, 40, 1, 'pink', 15); say(g, 'H', 84, 74, 1, 'ink', 21); say(g, 'M = L^H', 316, 74, 1, 'ink', 18); link(g, [148, 56], [252, 56], { gap: 0, w: 3, c: 'yellow', o: a }); say(g, 'H \\mapsto L^H', 200, 40, a, 'yellow', 15); link(g, [252, 82], [148, 82], { gap: 0, w: 3, c: 'green', o: b }); say(g, 'M \\mapsto \\operatorname{Gal}(L/M)', 200, 118, b, 'green', 15);
      say(g, '\\sigma H\\sigma^{-1}', 84, 164, c, 'ink', 19); say(g, '\\sigma(M)', 316, 164, c, 'ink', 19); link(g, [84, 102], [84, 148], { gap: 0, w: 2.5, c: 'blue', o: c }); link(g, [316, 102], [316, 148], { gap: 0, w: 2.5, c: 'pink', o: c }); link(g, [130, 164], [276, 164], { gap: 0, w: 2.5, c: 'yellow', o: c }); link(g, [276, 172], [130, 172], { gap: 0, w: 2.5, c: 'green', o: c }); say(g, '\\sigma', 100, 126, c, 'blue', 16); say(g, '\\sigma', 332, 126, c, 'pink', 16);
      rowC(g, 0, 'M/K\\text{ normal} \\iff H \\trianglelefteq G', at(3), 'yellow', 18); rowC(g, 1.4, '\\operatorname{Gal}(M/K) \\cong G/H', at(4), 'green', 18);
    }, fade: [],
  },
  14.9: {
    title: 'All fields of $x^4 - 2$',
    beats: [
      { say: 'Let $\\alpha = \\sqrt[4]2$ and $L = \\mathbb Q(\\alpha, i)$, of degree $8$. An automorphism is fixed by the images of $\\alpha$ (four roots) and $i$ (two roots). So all $4 \\cdot 2 = 8$ choices occur.' },
      { say: 'Let $r$ send $\\alpha \\mapsto i\\alpha$ and fix $i$. It turns the square of roots. Let $s$ be complex conjugation: it fixes $\\alpha$, and $i \\mapsto -i$. These generate $D_4$.' },
      { say: '$D_4$ has $10$ subgroups. So there are exactly $10$ fields between $\\mathbb Q$ and $L$. Three of degree $2$: $\\mathbb Q(i)$, $\\mathbb Q(\\sqrt 2)$, $\\mathbb Q(i\\sqrt 2)$. Five of degree $4$.' },
      { say: 'Which field belongs to $rs$? $rs(\\alpha) = i\\alpha$ and $rs(i) = -i$. So $rs$ swaps $\\alpha$ and $i\\alpha$. The sum $\\alpha + i\\alpha = (1 + i)\\alpha$ stays. That is the generator.' },
      { say: 'Choose a subgroup. Left: how it joins the roots. Right: its place among the ten.' },
    ],
    controls: [slider('h', 'subgroup', 1, 10, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0, k = end ? v.h - 1 : -1, O = [92, 104], P = ring(4, 62, O, 0).map((_, i) => pt(O, 62, 90 * i)), o = end ? 1 : at(0); plane(g, O, 84, o); const H = end ? D4[k][1] : [], lit = new Set(); H.forEach((h) => range(4, (i) => { const j = act4(h, i); if (j !== i) lit.add([i, j].sort().join('')); })); lit.forEach((e) => { const [a, b] = [...e].map(Number); g.line([P[a], P[b]], { c: 'yellow', w: 3 }); }); if (!end) { range(4, (i) => link(g, P[i], P[(i + 1) % 4], { gap: 20, c: 'blue', w: 2.5, o: at(1) * (1 - at(3)) })); link(g, P[1], P[3], { gap: 20, bend: 26, c: 'pink', w: 2.5, o: at(1) * (1 - at(3)) }); link(g, P[0], P[1], { gap: 19, bend: 12, c: 'yellow', w: 2.5, o: at(3) }); link(g, P[1], P[0], { gap: 19, bend: 12, c: 'yellow', w: 2.5, o: at(3) }); } P.forEach((p, i) => node(g, ['\\alpha', 'i\\alpha', '-\\alpha', '-i\\alpha'][i], p, { r: 17, size: 12, c: HUES[i], fill: 0.35, o }));
      const q = end ? 1 : at(2), X = ([x, y]) => [194 + x, y]; E4.forEach(([a, b]) => g.line([X(P4[a]), X(P4[b])], { c: 'soft', w: 2, o: 0.7 * q })); P4.forEach((p, i) => node(g, ['1', 's', 'r^2s', 'r^2', 'rs', 'r^3s', 'V', 'r', "V'", 'D_4'][i], X(p), { r: i === 9 || i === 2 || i === 5 ? 16 : 14, size: 12, c: i === k ? 'yellow' : i === 0 || i === 3 || (i > 5) ? 'green' : 'blue', fill: i === k ? 0.75 : 0.25, o: q }));
      if (end) { const [n, h, f, d] = D4[k]; rowC(g, 0, `H = ${n},\\quad |H| = ${h.length}`, 1, 'yellow', 17); rowC(g, 1.2, `L^H = ${f},\\quad \\text{degree }${d}`, 1, 'green', 18); rowC(g, 2.3, [0, 3, 6, 7, 8, 9].includes(k) ? '\\text{green: normal}' : '\\text{blue: not normal}', 1, 'soft', 14); return; }
      rowC(g, 0, 'r: \\alpha \\mapsto i\\alpha,\\; i \\mapsto i \\qquad s: \\alpha \\mapsto \\alpha,\\; i \\mapsto -i', at(1), 'ink', 16); rowC(g, 1.2, '10\\text{ subgroups, }10\\text{ fields}', at(2), 'green', 16); rowC(g, 2.3, 'rs\\text{ fixes }(1 + i)\\alpha', at(3), 'yellow', 16);
    },
  },
  '14.10': {
    title: 'Finding the field: sum over the group',
    beats: [
      { say: 'How do we find elements of $L^H$? Take any $z \\in L$ and add up its images: $t = \\sum_{h \\in H} h(z)$. An element of $H$ only reorders this sum. So $t \\in L^H$.' },
      { say: 'In characteristic $0$ we get all of $L^H$ in this way. If $y \\in L^H$, then $\\frac{1}{|H|}\\sum h(y) = y$. So averaging a basis of $L$ gives generators of the vector space $L^H$.' },
      { say: 'In $\\mathbb Q(\\alpha, i)$ with $\\alpha = \\sqrt[4]2$ let $H = \\{1, rs\\}$. From $z = \\alpha$ we get $\\alpha + i\\alpha$. But $z = \\alpha^2$ gives $\\alpha^2 - \\alpha^2 = 0$: bad luck. Then try another $z$.' },
      { say: 'Does $t$ generate the whole field $L^H$? Look at which $\\sigma \\in G$ fix $t$. If only those in $H$ do, then $K(t)$ belongs to $H$, so $K(t) = L^H$.' },
      { say: 'Products and other symmetric expressions of the images work too: $\\prod_{h} h(z) \\in L^H$.' },
      { say: 'Choose $H$ and a power $z = \\alpha^j$. The arrows are the images, and the sum is yellow.' },
    ],
    controls: [slider('h', 'subgroup', 1, 10, 1, 5), slider('j', '$j$', 1, 3, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, k = end ? v.h - 1 : 4, IM = ['blue', 'pink', 'green', '#f0a35e'], j = end ? v.j : 1, H = D4[k][1], O = [120, 104], s = 40, im = H.map(([a, b]) => { const e = (a * j) % 4; void b; return e; }), dir = [[1, 0], [0, 1], [-1, 0], [0, -1]], sum = im.reduce(([x, y], e) => [x + dir[e][0], y + dir[e][1]], [0, 0]), len = s * (end ? Math.min(1, 1.9 / Math.max(1, Math.abs(sum[0]), Math.abs(sum[1]))) : 1), o = end ? 1 : at(0), seen = {}; plane(g, O, 90, o); im.forEach((e) => { const n = (seen[e] = (seen[e] ?? 0) + 1), off = 4 * (n - 1); link(g, [O[0] + off * dir[e][1], O[1] + off * dir[e][0]], [O[0] + len * dir[e][0] + off * dir[e][1], O[1] - len * dir[e][1] + off * dir[e][0]], { gap: 0, c: IM[e], w: 3, o }); }); const S = [O[0] + len * sum[0], O[1] - len * sum[1]]; if (sum[0] || sum[1]) link(g, O, S, { gap: 0, c: 'yellow', w: 4, o }); else g.dot(O, { c: 'yellow', r: 6, o });
      if (end) { const p = j === 1 ? '\\alpha' : `\\alpha^${j}`, t = combo([[sum[0], ''], [sum[1], 'i']]), poly = sum[0] && sum[1], base = j === 2 ? '\\sqrt 2' : p, txt = t === '0' ? '0' : poly ? `(${t})${base}` : `${t === '1' ? '' : t === '-1' ? '-' : t}${base}`; const fix = range(8, (x) => [x % 4, x >> 2]).filter(([a, b]) => { const [x, y] = [sum[0], b ? -sum[1] : sum[1]], e = dir[(a * j) % 4], X = x * e[0] - y * e[1], Y = x * e[1] + y * e[0]; return X === sum[0] && Y === sum[1]; }).length; say(g, `H = ${D4[k][0]}`, 300, 40, 1, 'blue', 17); say(g, `z = ${p}`, 300, 76, 1, 'ink', 17); say(g, `t = ${txt}`, 300, 114, 1, 'yellow', 18); rowC(g, 0, `t\\text{ is fixed by }${fix}\\text{ of }8,\\quad |H| = ${H.length}`, 1, 'ink', 16); rowC(g, 1.4, fix === H.length ? `L^H = \\mathbb Q(t) = ${D4[k][2]}` : '\\text{too many: }t\\text{ does not generate }L^H', 1, fix === H.length ? 'green' : 'red', 17); return; }
      say(g, 'z', O[0] + s + 12, O[1] + 14, o, 'blue', 16); say(g, 'h(z)', O[0] - 24, O[1] - s, o, 'pink', 16); say(g, 't', S[0] + 12, S[1] - 6, o, 'yellow', 18); say(g, 't = \\textstyle\\sum_{h} h(z)', 300, 40, o, 'yellow', 18); say(g, '\\alpha + i\\alpha = (1 + i)\\alpha', 300, 88, at(2), 'green', 16); say(g, '\\alpha^2 - \\alpha^2 = 0', 300, 118, at(2), 'red', 16); say(g, '\\textstyle\\prod_h h(z) \\in L^H', 300, 164, at(4), 'pink', 17); rowC(g, 0, '\\tfrac{1}{|H|}\\textstyle\\sum_h h(y) = y\\text{ for }y \\in L^H', at(1), 'ink', 17); rowC(g, 1.4, '\\text{only }H\\text{ fixes }t \\;\\Rightarrow\\; K(t) = L^H', at(3), 'green', 17);
    },
  },
  14.11: {
    title: 'Two fields together',
    beats: [
      { say: 'Let $L$ and $M$ lie in a common larger field, both over $K$. The compositum $LM$ is the smallest field that contains both. Below them lies $L \\cap M$.' },
      { say: 'Let $L/K$ be finite Galois. $L$ is the splitting field of some separable $f$ over $K$. Then $LM$ is the splitting field of $f$ over $M$. So $LM/M$ is Galois too.' },
      { say: 'Restrict $\\sigma \\in \\operatorname{Gal}(LM/M)$ to $L$. If the restriction is the identity, $\\sigma$ fixes $L$ and $M$, so all of $LM$. So the restriction loses nothing: it is one-to-one.' },
      { say: 'Which elements of $L$ are fixed by all these restrictions? Exactly those in $M$, so $L \\cap M$. By the fundamental theorem the image is $\\operatorname{Gal}(L/L \\cap M)$.' },
      { say: 'So $\\operatorname{Gal}(LM/M) \\cong \\operatorname{Gal}(L/L \\cap M)$: opposite sides of the diamond are equal. In particular $[LM : M] = [L : L \\cap M]$.' },
      { say: 'Without Galois this is false: $L = \\mathbb Q(\\sqrt[3]2)$ and $M = \\mathbb Q(\\omega\\sqrt[3]2)$ meet in $\\mathbb Q$. But $[LM : M] = 2$, not $3$.' },
      { say: 'Finite fields: choose $a$ and $b$ for $L = \\mathbb F_{p^a}$ and $M = \\mathbb F_{p^b}$.' },
    ],
    controls: [slider('a', '$a$', 1, 12, 1, 4), slider('b', '$b$', 1, 12, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bad = end ? 0 : at(5), a = end ? v.a : 0, b = end ? v.b : 0, d = end ? gcd(a, b) : 0, m = end ? (a * b) / d : 0, F = (n) => `\\mathbb F_{p${n > 1 ? `^{${n}}` : ''}}`, T = [200, 28], A = [92, 96], B = [308, 96], D = [200, 160], o = end ? 1 : at(0), hi = end ? 1 : at(4); [[T, B, 'yellow'], [A, D, 'yellow'], [T, A, 'pink'], [B, D, 'pink']].forEach(([p, q, c], i) => g.line([p, q], { c: i < 2 ? c : end ? 'pink' : 'soft', w: i < 2 ? 2 + 2.5 * hi : 2.5, o })); [[T, end ? F(m) : 'LM', 'yellow'], [A, end ? F(a) : bad ? '\\mathbb Q(\\sqrt[3]2)' : 'L', 'blue'], [B, end ? F(b) : bad ? '\\mathbb Q(\\omega\\sqrt[3]2)' : 'M', 'pink'], [D, end ? F(d) : bad ? '\\mathbb Q' : 'L \\cap M', 'green']].forEach(([p, s, c]) => { g.dot(p, { c: 'back', r: 24, o }); say(g, s, p[0], p[1], o, c, 18); }); if (end) { say(g, String(m / b), 268, 52, 1, 'yellow', 17); say(g, String(a / d), 132, 136, 1, 'yellow', 17); say(g, String(m / a), 132, 52, 1, 'pink', 17); say(g, String(b / d), 268, 136, 1, 'pink', 17); rowC(g, 0, `[LM : M] = ${m / b} = [L : L \\cap M]`, 1, 'yellow', 17); rowC(g, 1.4, `\\gcd(${a}, ${b}) = ${d},\\quad \\operatorname{lcm}(${a}, ${b}) = ${m}`, 1, 'green', 17); return; }
      if (!bad) { say(g, '[LM : M]', 312, 44, at(4), 'yellow', 16); say(g, '[L : L \\cap M]', 82, 146, at(4), 'yellow', 16); say(g, 'K', 200, 194, o, 'ink', 17); g.line([[200, 172], [200, 184]], { c: 'soft', w: 2.5, o }); } else { say(g, '2', 268, 52, bad, 'red', 18); say(g, '3', 132, 136, bad, 'red', 18); }
      rowC(g, 0, bad ? '[LM : M] = 2 \\ne 3 = [L : L \\cap M]' : 'LM/M\\text{ is Galois}', bad || at(1), bad ? 'red' : 'ink', 16); rowC(g, 1.1, '\\sigma \\mapsto \\sigma|_L\\text{ is one-to-one}', at(2) * (1 - bad), 'blue', 16); rowC(g, 2.2, '\\operatorname{Gal}(LM/M) \\cong \\operatorname{Gal}(L/L \\cap M)', at(3) * (1 - bad), 'yellow', 17);
    }, fade: [5],
  },
  14.12: {
    title: 'A group inside a product',
    beats: [
      { say: 'Now let both $L/K$ and $M/K$ be Galois. Then $LM/K$ is Galois as well: multiply the two polynomials. What is its group?' },
      { say: 'Send $\\sigma$ to the pair $(\\sigma|_L, \\sigma|_M)$ in $\\operatorname{Gal}(L/K) \\times \\operatorname{Gal}(M/K)$. If both parts are the identity, so is $\\sigma$. So the group of $LM$ lies inside the product.' },
      { say: 'Not every pair occurs: $\\sigma|_L$ and $\\sigma|_M$ must agree on $L \\cap M$. Count: both the pairs that agree and the group of $LM$ have $[L : L \\cap M]\\,[M : L \\cap M]\\,[L \\cap M : K]$ elements. So all these pairs occur.' },
      { say: 'So the group is the whole product exactly when $L \\cap M = K$.' },
      { say: 'Example: the splitting fields of $x^3 - 2$ and $x^3 - 3$ both contain $\\omega$. So a pair in $S_3 \\times S_3$ must have equal signs. That leaves $18$ of $36$.' },
      { say: 'Two cyclic groups, of orders $a$ and $b$, and the degree $d$ of $L \\cap M$. The coloured cells are the pairs that agree.' },
    ],
    controls: [slider('a', '$a$', 2, 6, 1, 4), slider('b', '$b$', 2, 6, 1, 6), slider('d', 'which divisor', 1, 4, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, [a, b] = end ? [v.a, v.b] : [6, 6], D = divs(gcd(a, b)), d = end ? D[(v.d - 1) % D.length] : 2, s = Math.min(26, 168 / Math.max(a, b)), x0 = 28, y0 = 24, S = ['e', '(123)', '(132)', '(12)', '(13)', '(23)'], cls = (i) => (end ? i % d : i < 3 ? 0 : 1), o = end ? 1 : at(0); range(a, (i) => range(b, (j) => { const ok = cls(i) === cls(j), q = end ? 1 : at(2); g.rect(x0 + s * j + 1, y0 + s * i + 1, s - 2, s - 2, { c: ok ? HUES[cls(i)] : 'soft', w: 1, fill: ok ? 0.25 + 0.4 * q : 0.25 - 0.2 * q, o }); })); void S; say(g, end ? 'G_L' : 'S_3', x0 - 15, y0 + (s * a) / 2, o, 'ink', 14); say(g, end ? 'G_M' : 'S_3', x0 + (s * b) / 2, y0 - 12, o, 'ink', 14);
      if (end) { say(g, `[L : K] = ${a}`, 306, 36, 1, 'ink', 17); say(g, `[M : K] = ${b}`, 306, 68, 1, 'ink', 17); say(g, `[L \\cap M : K] = ${d}`, 306, 100, 1, 'green', 17); say(g, `[LM : K] = ${(a * b) / d}`, 306, 146, 1, 'yellow', 18); rowC(g, 0.6, d === 1 ? '\\text{the whole product}' : `${(a * b) / d}\\text{ of }${a * b}\\text{ pairs}`, 1, 'yellow', 18); return; }
      say(g, '\\sigma \\mapsto (\\sigma|_L,\\, \\sigma|_M)', 300, 44, at(1), 'yellow', 17); say(g, '\\text{equal on }L \\cap M', 300, 84, at(2), 'green', 16); say(g, '\\text{equal signs: }18', 300, 140, at(4), 'pink', 16); rowC(g, 0, '\\operatorname{Gal}(LM/K) \\le \\operatorname{Gal}(L/K) \\times \\operatorname{Gal}(M/K)', at(1), 'yellow', 15); rowC(g, 1.4, '\\text{the whole product} \\iff L \\cap M = K', at(3), 'green', 16);
    },
  },
  14.13: {
    title: 'Norm and trace',
    beats: [
      { say: 'Let $L/K$ be separable of degree $n$, and $\\sigma_1, \\dots, \\sigma_n$ all maps $L \\to \\overline K$ over $K$. For $z \\in L$ the product of all images is the norm $N(z)$. Their sum is the trace $\\operatorname{Tr}(z)$.' },
      { say: 'In $\\mathbb Q(\\sqrt d)$ the images of $a + b\\sqrt d$ are $a \\pm b\\sqrt d$. So $N = a^2 - db^2$ and $\\operatorname{Tr} = 2a$.' },
      { say: 'Let $z$ have the minimal polynomial $m$ of degree $r$. Each root of $m$ occurs $\\frac nr$ times among the images. So $\\prod (x - \\sigma_i(z)) = m^{n/r}$. So $N(z)$ and $\\operatorname{Tr}(z)$ lie in $K$.' },
      { say: 'Now $K \\subseteq M \\subseteq L$. Put those $\\sigma_i$ together that agree on $M$. Within the group of $\\tau$ the product is $\\tau(N_{L/M}(z))$. So $N_{L/K}(z) = N_{M/K}(N_{L/M}(z))$. The same for traces.' },
      { say: 'Each $\\sigma_i$ respects products and sums. So $N(zw) = N(z)N(w)$, and $\\operatorname{Tr}$ is linear. And $\\operatorname{Tr}$ is not zero everywhere: $\\sigma_1 + \\dots + \\sigma_n = 0$ would contradict Dedekind.' },
      { say: 'Multiplying by $z$ is a linear map of $L$. Its determinant is $N(z)$ and its trace is $\\operatorname{Tr}(z)$. For $\\mathbb Q(\\sqrt 2)$ choose $z = a + b\\sqrt 2$ and see the area.' },
    ],
    controls: [slider('a', '$a$', -3, 3, 1, 2), slider('b', '$b$', -2, 2, 1, 1)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const { a, b } = v, n = a * a - 2 * b * b, s = 17, O = [110, 104], X = (x, y) => [O[0] + s * x, O[1] - s * y]; range(11, (i) => { g.line([X(i - 5, -5), X(i - 5, 5)], { c: 'soft', w: 0.8, o: 0.6 }); g.line([X(-5, i - 5), X(5, i - 5)], { c: 'soft', w: 0.8, o: 0.6 }); }); g.poly([X(0, 0), X(1, 0), X(1, 1), X(0, 1)], { c: 'soft', w: 2, fill: 0.4 }); g.poly([X(0, 0), X(a, b), X(a + 2 * b, a + b), X(2 * b, a)], { c: n < 0 ? 'pink' : 'yellow', w: 3, fill: 0.3 }); say(g, `z = ${combo([[a, ''], [b, '\\sqrt 2']])}`, 306, 36, 1, 'ink', 18); say(g, `\\begin{pmatrix}${a} & ${2 * b} \\\\ ${b} & ${a}\\end{pmatrix}`, 306, 88, 1, 'blue', 17); say(g, `\\operatorname{Tr}(z) = ${2 * a}`, 306, 148, 1, 'green', 18); rowC(g, 0.8, `N(z) = ${a < 0 ? `(${a})` : a}^2 - 2 \\cdot ${b < 0 ? `(${b})` : b}^2 = ${n}`, 1, n < 0 ? 'pink' : 'yellow', 19); return; }
      const o = at(0), g3 = at(3), root = [120, 178], M = [[70, 112], [170, 112]], T = range(4, (i) => [45 + 50 * i, 48]); M.forEach((p, i) => { g.line([root, p], { c: HUES[i], w: 2.5, o: g3 }); [0, 1].forEach((j) => g.line([p, T[2 * i + j]], { c: HUES[i], w: 2.5, o: g3 })); node(g, `\\tau_${i + 1}`, p, { r: 14, c: HUES[i], o: g3 }); }); T.forEach((p, i) => node(g, `\\sigma_${i + 1}`, p, { r: 16, size: 14, c: g3 ? HUES[i >> 1] : 'blue', fill: 0.35, o })); say(g, 'L', 14, 48, g3, 'yellow', 17); say(g, 'M', 14, 112, g3, 'ink', 17); say(g, 'K', 14, 178, g3, 'ink', 17);
      say(g, 'N(z) = \\textstyle\\prod \\sigma_i(z)', 306, 34, o, 'yellow', 17); say(g, '\\operatorname{Tr}(z) = \\textstyle\\sum \\sigma_i(z)', 306, 66, o, 'green', 17); say(g, 'N(a + b\\sqrt d) = a^2 - db^2', 302, 112, at(1), 'ink', 15); say(g, '\\operatorname{Tr}(a + b\\sqrt d) = 2a', 302, 140, at(1), 'ink', 15); rowC(g, 0, '\\textstyle\\prod (x - \\sigma_i(z)) = m^{n/r} \\in K[x]', at(2), 'pink', 16); rowC(g, 1.1, 'N_{L/K}(z) = N_{M/K}(N_{L/M}(z))', at(3), 'yellow', 16); rowC(g, 2.2, 'N(zw) = N(z)N(w),\\quad \\operatorname{Tr}\\text{ linear and not }0', at(4), 'green', 16);
    },
  },
  14.14: {
    title: 'Norm one: Hilbert 90',
    beats: [
      { say: 'Let $L/K$ be Galois with a cyclic group, generated by $\\sigma$ of order $n$. For $y \\ne 0$ let $w = \\frac{y}{\\sigma(y)}$. Then $N(w) = 1$, because $y$ and $\\sigma(y)$ have the same norm.' },
      { say: 'Hilbert 90 says the converse: every $w$ with $N(w) = 1$ is of this form. How do we find $y$?' },
      { say: 'Take $y = u + w\\,\\sigma(u) + w\\sigma(w)\\,\\sigma^2(u) + \\dots$, with $n$ terms. The maps $1, \\sigma, \\dots, \\sigma^{n-1}$ are independent. So some $u \\in L$ gives $y \\ne 0$.' },
      { say: 'Compute $w\\,\\sigma(y)$. Each term becomes the next one. The last becomes $w\\sigma(w)\\cdots\\sigma^{n-1}(w)\\,\\sigma^n(u) = N(w)u = u$, the first. So $w\\,\\sigma(y) = y$, and $w = \\frac{y}{\\sigma(y)}$.' },
      { say: 'Take $\\mathbb Q(i)$. $N(x + iy) = x^2 + y^2$. So a rational point on the circle is $\\frac{m + ni}{m - ni} = \\frac{(m + ni)^2}{m^2 + n^2}$. These are all of them.' },
      { say: 'Choose $m$ and $n$. The angle of $m + ni$ is doubled. You see a triangle with integer sides.' },
    ],
    controls: [slider('m', '$m$', 1, 7, 1, 2), slider('n', '$n$', 0, 7, 1, 1)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const end = at(5) > 0, m = end ? v.m : 2, n = end ? v.n : 1, N = m * m + n * n, a = m * m - n * n, b = 2 * m * n, d = gcd(gcd(a, b), N) || 1, O = [112, 104], R = 78, o = end ? 1 : at(4); plane(g, O, 94, o); g.circle(O, R, { c: 'soft', w: 2, o }); const l = Math.sqrt(N), P = [O[0] + (R * a) / N, O[1] - (R * b) / N]; g.line([O, [O[0] + (R * m) / l, O[1] - (R * n) / l]], { c: 'blue', w: 2.5, dash: [5, 4], o }); g.poly([O, [P[0], O[1]], P], { c: 'yellow', w: 2.5, fill: 0.2, o }); g.dot(P, { c: 'yellow', r: 6, o }); say(g, 'm + ni', 306, 34, o, 'blue', 17); say(g, end ? `= ${m}${n ? ` + ${n === 1 ? '' : n}i` : ''}` : '', 306, 62, end ? 1 : 0, 'blue', 17); say(g, '\\frac{m + ni}{m - ni}', 306, 106, o, 'yellow', 19); say(g, end ? `(${a / d})^2 + ${b / d}^2 = ${N / d}^2`.replace(/\((\d+)\)/, '$1') : '', 306, 160, end ? 1 : 0, 'green', 16); rowC(g, 0.8, end ? N === d ? `(${a / d},\\; ${b / d})` : `\\left(${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a / d)}}{${N / d}},\\; \\tfrac{${b / d}}{${N / d}}\\right)` : 'x^2 + y^2 = 1 \\iff N(x + iy) = 1', o, 'yellow', 19); return; }
      const T = ['u', 'w\\,\\sigma(u)', 'w\\sigma(w)\\,\\sigma^2(u)'], Y = [96, 130, 164], q = at(3), o = at(2); say(g, 'w = \\frac{y}{\\sigma(y)} \\;\\Rightarrow\\; N(w) = 1', 116, 34, at(0), 'yellow', 17); link(g, [222, 34], [182, 34], { gap: 0, o: 0 }); say(g, 'N(w) = 1 \\;\\Rightarrow\\; \\exists\\, y', 312, 34, at(1), 'pink', 16); T.forEach((s, i) => { g.rect(26, Y[i] - 15, 128, 30, { c: HUES[i], fill: 0.2, w: 2, o }); say(g, s, 90, Y[i], o, 'ink', 16); g.rect(246, Y[i] - 15, 128, 30, { c: HUES[i], fill: 0.2, w: 2, o: q }); say(g, T[i], 310, Y[i], q, 'ink', 16); link(g, [156, Y[i]], [244, Y[(i + 1) % 3]], { gap: 0, c: HUES[(i + 1) % 3], w: 2.5, o: q }); }); say(g, 'y', 90, 68, o, 'yellow', 18); say(g, 'w\\,\\sigma(y)', 310, 68, q, 'yellow', 18); rowC(g, 0, '\\text{here }n = 3\\text{; }1, \\sigma, \\sigma^2\\text{ are independent: some }u\\text{ gives }y \\ne 0', o, 'soft', 13); rowC(g, 1.4, 'w\\,\\sigma(y) = y', q, 'green', 19);
    }, fade: [4],
  },
};
void clamp; void hasse;
