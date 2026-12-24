// Chapter 11, second part: the snake lemma and the five lemma, tensor products, exterior powers.
import { HUES, clamp, ease, gcd, hud, link, math, mod, node, range, rowC, slider } from './lib.js';
import { plane, vec } from './l11.js';
const W = (o = {}) => ({ align: 'left', size: 15, ...o }), XS = [92, 200, 308], YS = [22, 78, 138, 192];
/** The diagram of the snake lemma. o: opacities of the parts { rows, ker, coker, snake }. lit: { 'row,col': colour }. */
const snake = (g, { rows = 1, ker = 0, coker = 0, go = 0, lit = {}, names } = {}) => {
  hud(g); const N = names ?? [['A', 'B', 'C'], ["A'", "B'", "C'"]], cell = (s, r, c, o, col = 'ink', size = 17) => { const l = lit[`${r},${c}`]; if (l) g.circle([XS[c], YS[r]], r % 3 ? 15 : 18.5, { c: l, w: 2.5, fill: 0.2, o }); math(g, s, XS[c], YS[r], { size, c: l ?? col, o }); }, h = (r, c, o, col = 'soft') => link(g, [XS[c] + 24, YS[r]], [XS[c + 1] - 24, YS[r]], { gap: 2, o, c: col });
  [1, 2].forEach((r) => { N[r - 1].forEach((s, c) => cell(s, r, c, rows, 'ink', s.length > 12 ? 14 : 17)); h(r, 0, rows); h(r, 1, rows); }); link(g, [XS[2] + 24, YS[1]], [374, YS[1]], { gap: 0, o: rows, c: 'soft' }); math(g, '0', 384, YS[1], { size: 14, c: 'soft', o: rows }); link(g, [26, YS[2]], [XS[0] - 18, YS[2]], { gap: 0, o: rows, c: 'soft' }); math(g, '0', 16, YS[2], { size: 14, c: 'soft', o: rows }); ['a', 'b', 'c'].forEach((s, c) => { link(g, [XS[c], YS[1] + 13], [XS[c], YS[2] - 13], { gap: 0, o: rows, c: 'blue', w: 2.5 }); math(g, s, XS[c] + 11, 98, { size: 13, c: 'blue', o: rows }); });
  if (ker > 0) { ['\\ker a', '\\ker b', '\\ker c'].forEach((s, c) => { cell(s, 0, c, ker, 'green', 14); link(g, [XS[c], YS[0] + 11], [XS[c], YS[1] - 13], { gap: 0, o: ker * 0.7, c: 'green' }); }); h(0, 0, ker, 'green'); h(0, 1, ker, 'green'); }
  if (coker > 0) { ['\\mathrm{cok}\\,a', '\\mathrm{cok}\\,b', '\\mathrm{cok}\\,c'].forEach((s, c) => { cell(s, 3, c, coker, 'pink', 14); link(g, [XS[c], YS[2] + 13], [XS[c], YS[3] - 11], { gap: 0, o: coker * 0.7, c: 'pink' }); }); h(3, 0, coker, 'pink'); h(3, 1, coker, 'pink'); }
  if (go > 0) { const p = [[334, 22], [366, 24], [372, 44], [352, 52], [254, 50], [254, 113], [146, 113], [146, 168], [40, 168], [28, 178], [34, 192], [60, 192]], q = range(12, (i) => i).flatMap((i) => (i < 11 ? range(8, (k) => [p[i][0] + ((p[i + 1][0] - p[i][0]) * k) / 8, p[i][1] + ((p[i + 1][1] - p[i][1]) * k) / 8]) : [p[i]])); g.line(q, { c: 'yellow', w: 3, upto: clamp(go) }); if (go >= 1) link(g, [44, 192], [66, 192], { gap: 0, c: 'yellow', w: 3 }); math(g, 'd', 240, 62, { size: 16, c: 'yellow', o: clamp(go) }); }
};
/** A chip that sits beside a place of the diagram. */
const chip = (g, s, r, c, o, col = 'yellow', dx = -32, dy = 0) => math(g, s, XS[c] + dx, YS[r] + dy, { size: 14, c: col, o });

export default {
  11.8: {
    title: 'The snake: building the connecting map',
    beats: [
      { say: 'Two exact rows $A \\xrightarrow{f} B \\xrightarrow{h} C \\to 0$ and $0 \\to A\' \\xrightarrow{f\'} B\' \\xrightarrow{h\'} C\'$, and maps $a, b, c$ between them. Every square commutes: both ways around give the same.' },
      { say: 'Above we write the kernels of $a, b, c$, below the cokernels $A\'/a(A)$ and so on. The rows give maps between them: if $a(x) = 0$, then $b(f(x)) = f\'(a(x)) = 0$.' },
      { say: 'The surprise: there is a map $d$ from $\\ker c$ to $\\mathrm{cok}\\,a$. Take $z \\in \\ker c$. $h$ is onto, so $z = h(y)$ for some $y \\in B$.' },
      { say: '$b(y)$ is sent to $h\'(b(y)) = c(h(y)) = c(z) = 0$. So $b(y) \\in \\ker h\' = f\'(A\')$: there is $x\'$ with $f\'(x\') = b(y)$. Only one, as $f\'$ is one-to-one.' },
      { say: 'Put $d(z) = x\' + a(A)$. Is it well defined? We chose $y$. Another choice is $y + f(x)$ with $x \\in A$.' },
      { say: 'Then $b(y)$ changes by $b(f(x)) = f\'(a(x))$, so $x\'$ changes by $a(x)$. In $\\mathrm{cok}\\,a$ that is nothing. This is why the cokernel stands there.' },
      { say: 'An example: $0 \\to \\mathbb Z \\xrightarrow{n} \\mathbb Z \\to \\mathbb Z/n \\to 0$ twice, and all vertical maps multiply by $k$. Take $z$ with $kz = 0$ in $\\mathbb Z/n$. Lift: $y = z$. Then $kz = nx\'$. So $d(z) = \\frac{kz}n$ mod $k$.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 6), slider('k', '$k$', 2, 12, 1, 4), slider('t', '$z$: number', 0, 5, 1, 1)],
    draw(g, at, v) {
      const end = at(6) > 0; if (end) { const { n, k } = v, e = gcd(n, k), z = mod(v.t, e) * (n / e), x = (k * z) / n; snake(g, { ker: 1, coker: 1, go: 1, names: [['\\mathbb Z', '\\mathbb Z', `\\mathbb Z/${n}`], ['\\mathbb Z', '\\mathbb Z', `\\mathbb Z/${n}`]] }); chip(g, String(z), 0, 2, 1, 'yellow', 34, 12); chip(g, String(z), 1, 1, 1, 'yellow', 22, -13); chip(g, String(k * z), 2, 1, 1, 'yellow', 24, 13); chip(g, String(x), 2, 0, 1, 'yellow', 22, 13); rowC(g, 0, `z = ${z},\\quad ${k} \\cdot ${z} = ${k * z} = ${n} \\cdot ${x}`, 1, 'ink', 17); rowC(g, 1.3, `d(${z}) = ${x}\\text{ in }\\mathbb Z/${k}`, 1, 'yellow', 19); return; }
      const lit = {}; if (at(2)) lit['0,2'] = 'yellow'; if (at(2) > 0.6) lit['1,1'] = 'yellow'; if (at(3) > 0.2) lit['2,1'] = 'yellow'; if (at(3) > 0.6) lit['2,0'] = 'yellow'; if (at(4)) lit['3,0'] = 'yellow'; snake(g, { rows: at(0), ker: at(1), coker: at(1), go: at(4), lit }); chip(g, 'z', 0, 2, at(2), 'yellow', 30, 12); chip(g, 'y', 1, 1, clamp(at(2) * 2 - 1), 'yellow', 22, -13); chip(g, 'b(y)', 2, 1, at(3), 'yellow', 30, 13); chip(g, "x'", 2, 0, clamp(at(3) * 2 - 1), 'yellow', 23, 13); if (at(5)) { chip(g, 'x', 1, 0, at(5), 'red', 22, -13); chip(g, 'a(x)', 2, 0, at(5), 'red', 34, -14); }
      rowC(g, 0, "h(y) = z,\\quad f'(x') = b(y)", at(3), 'yellow', 16); rowC(g, 1.1, "d(z) = x' + a(A)", at(4), 'yellow', 17); rowC(g, 2.2, "y + f(x) \\text{ gives }x' + a(x)\\text{: the same class}", at(5), 'red', 16);
    }, own: false,
  },
  11.9: {
    title: 'The snake lemma: exact all the way',
    beats: [
      { say: 'Snake lemma: $\\ker a \\to \\ker b \\to \\ker c \\xrightarrow{d} \\mathrm{cok}\\,a \\to \\mathrm{cok}\\,b \\to \\mathrm{cok}\\,c$ is exact. We chase elements at each of the four inner places.' },
      { say: 'At $\\ker b$: let $y \\in \\ker b$ with $h(y) = 0$. Then $y = f(x)$, and $f\'(a(x)) = b(y) = 0$. $f\'$ is one-to-one, so $a(x) = 0$: $y$ comes from $\\ker a$.' },
      { say: 'At $\\ker c$: let $d(z) = 0$, so $x\' = a(x)$ for some $x \\in A$. Then $b(y - f(x)) = b(y) - f\'(x\') = 0$. So $y - f(x) \\in \\ker b$, and it is sent to $h(y) = z$.' },
      { say: 'At $\\mathrm{cok}\\,a$: let the class of $x\'$ go to $0$ in $\\mathrm{cok}\\,b$: $f\'(x\') = b(y)$. Put $z = h(y)$. Then $c(z) = h\'(b(y)) = h\'(f\'(x\')) = 0$. So $z \\in \\ker c$ and $d(z)$ is the class of $x\'$.' },
      { say: 'At $\\mathrm{cok}\\,b$: let the class of $y\'$ go to $0$: $h\'(y\') = c(z)$. Take $y$ with $h(y) = z$. Then $h\'(y\' - b(y)) = 0$, so $y\' - b(y) = f\'(x\')$. The class of $y\'$ comes from $x\'$.' },
      { say: 'That two maps in a row give $0$ is short: if $z = h(y)$ with $y \\in \\ker b$, then $b(y) = 0$, so $x\' = 0$. And $f\'(x\') = b(y)$ is $0$ in $\\mathrm{cok}\\,b$.' },
      { say: 'If $f$ is one-to-one too, so is $\\ker a \\to \\ker b$. If $h\'$ is onto too, so is $\\mathrm{cok}\\,b \\to \\mathrm{cok}\\,c$. For finite modules the sizes then multiply to $1$ with alternating signs. Choose $n$, $k$ in the example.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 6), slider('k', '$k$', 2, 12, 1, 4)],
    draw(g, at, v) {
      const end = at(6) > 0; if (end) { const { n, k } = v, e = gcd(n, k), z = (m) => (m === 1 ? '0' : `\\mathbb Z/${m}`); snake(g, { ker: 1, coker: 1, go: 1, names: [['\\mathbb Z', '\\mathbb Z', `\\mathbb Z/${n}`], ['\\mathbb Z', '\\mathbb Z', `\\mathbb Z/${n}`]] }); rowC(g, 0, `0 \\to 0 \\to ${z(e)} \\to ${z(k)} \\to ${z(k)} \\to ${z(e)} \\to 0`, 1, 'yellow', 16); rowC(g, 1.3, `\\frac{${e} \\cdot ${k}}{${k} \\cdot ${e}} = 1`, 1, 'green', 17); return; }
      const stage = [5, 4, 3, 2, 1].find((i) => at(i) > 0) ?? 0, L = [{}, { '0,1': 'yellow', '1,1': 'yellow', '1,0': 'green', '2,0': 'green', '0,0': 'green' }, { '0,2': 'yellow', '1,0': 'green', '2,0': 'green', '1,1': 'green', '0,1': 'green' }, { '3,0': 'yellow', '2,0': 'yellow', '2,1': 'green', '1,1': 'green', '1,2': 'green', '0,2': 'green' }, { '3,1': 'yellow', '2,1': 'yellow', '1,2': 'green', '1,1': 'green', '2,0': 'green', '3,0': 'green' }, { '0,1': 'yellow', '1,1': 'yellow', '2,1': 'green', '3,1': 'green' }][stage]; snake(g, { ker: 1, coker: 1, go: 1, lit: L, rows: 1 }); const T = [['', ''], ["y = f(x),\\quad f'(a(x)) = b(y) = 0", 'a(x) = 0'], ["x' = a(x),\\quad b(y - f(x)) = 0", 'z\\text{ comes from }y - f(x) \\in \\ker b'], ["f'(x') = b(y),\\quad z = h(y)", "c(z) = 0,\\quad d(z) = \\text{class of }x'"], ["h'(y') = c(z),\\quad z = h(y)", "y' - b(y) = f'(x')"], ['y \\in \\ker b \\Rightarrow d(h(y)) = 0', "f'(x') = b(y) \\Rightarrow 0\\text{ in }\\mathrm{cok}\\,b"]][stage]; if (stage) { rowC(g, 0, T[0], at(stage), 'yellow', 16); rowC(g, 1.2, T[1], clamp(at(stage) * 2 - 0.8), 'green', 16); } else rowC(g, 0.4, '\\text{image} = \\text{kernel at every place}', at(0), 'yellow', 17);
    },
  },
  '11.10': {
    title: 'Natural, and the five lemma',
    beats: [
      { say: 'The map $d$ is natural: if one such diagram is mapped to a second one with everything commuting, then going $d$ first or the map first gives the same. The choices $y$, $x\'$ are sent to possible choices below.' },
      { say: 'Five lemma: two exact rows of five modules and commuting vertical maps. If the four outer ones are isomorphisms, so is the middle one.' },
      { say: 'The middle map $m$ is one-to-one. Let $m(z) = 0$. Then $z$ goes to $0$ in $D$, as the map $D \\to D\'$ is one-to-one. So $z$ comes from some $y \\in B$.' },
      { say: 'The image $y\'$ of $y$ in $B\'$ is sent to $m(z) = 0$. So $y\'$ comes from some $x\' \\in A\'$, and $x\'$ from some $x \\in A$. Then $x$ goes to $y$, as $B \\to B\'$ is one-to-one. So $z = 0$: two steps in a row.' },
      { say: 'It is onto by the same kind of chase. Take $z\' \\in C\'$ and go right: its image in $D\'$ comes from $w \\in D$. $w$ goes to $0$ in $E$. So $w$ comes from some $z \\in C$.' },
      { say: 'Then $z\' - m(z)$ goes to $0$ in $D\'$, so it comes from $B\'$, so from $B$. Correct $z$ by the image of that element, and $m(z) = z\'$.' },
      { say: 'Which vertical maps are used to show that $m$ is one-to-one, and which to show that it is onto?' },
    ],
    controls: [slider('k', 'show', 0, 1, 1, 0, (k) => (k ? 'onto' : '1\u2011to\u20111'))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, o1 = at(0) * (1 - at(1)); if (o1 > 0 && !end) { [[0, '\\ker c', '\\mathrm{cok}\\,a', 'd'], [1, '\\ker c_2', '\\mathrm{cok}\\,a_2', 'd_2']].forEach(([i, p, q, d]) => { math(g, p, 110, 60 + 90 * i, { size: 18, c: 'green', o: o1 }); math(g, q, 290, 60 + 90 * i, { size: 18, c: 'pink', o: o1 }); link(g, [140, 60 + 90 * i], [256, 60 + 90 * i], { gap: 2, c: 'yellow', w: 3, o: o1 }); math(g, d, 198, 44 + 90 * i, { c: 'yellow', o: o1 }); }); [110, 290].forEach((x) => link(g, [x, 74], [x, 136], { gap: 2, c: 'blue', w: 3, o: o1 })); rowC(g, 0.4, '\\text{both ways around agree}', o1, 'yellow', 17); return; }
      const X = range(5, (i) => 48 + 76 * i), up = [...'ABCDE'], o = end ? 1 : at(1), use = end ? (v.k ? [1, 3, 4] : [0, 1, 3]) : null, litU = {}, litD = {}; const S = [at(2), at(3), at(4), at(5)]; if (!end) { if (S[2]) { litD[2] = 'yellow'; litD[3] = 'yellow'; litU[3] = 'green'; litU[4] = 'green'; litU[2] = 'green'; if (S[3]) { litD[1] = 'pink'; litU[1] = 'pink'; delete litU[3]; delete litU[4]; delete litD[3]; } } else if (S[0]) { litU[2] = 'yellow'; litU[3] = 'green'; litU[1] = 'green'; if (S[1]) { delete litU[3]; litD[1] = 'pink'; litD[0] = 'pink'; litU[0] = 'pink'; } } }
      up.forEach((s, i) => { const on = use?.includes(i); node(g, s, [X[i], 56], { r: 16, c: litU[i] ?? 'soft', fill: litU[i] ? 0.45 : 0.12, size: 15, o }); node(g, `${s}'`, [X[i], 150], { r: 16, c: litD[i] ?? 'soft', fill: litD[i] ? 0.45 : 0.12, size: 15, o }); link(g, [X[i], 72], [X[i], 134], { gap: 2, c: i === 2 ? 'yellow' : on ? 'green' : 'blue', w: on || i === 2 ? 4 : 2.5, o: o * (use && !on && i !== 2 ? 0.35 : 1), dash: i === 2 ? [6, 4] : undefined }); if (i < 4) { link(g, [X[i] + 16, 56], [X[i + 1] - 16, 56], { gap: 2, o }); link(g, [X[i] + 16, 150], [X[i + 1] - 16, 150], { gap: 2, o }); } math(g, i === 2 ? 'm' : '\\cong', X[i] + 14, 102, { size: 13, c: i === 2 ? 'yellow' : 'blue', o }); });
      if (end) { rowC(g, 0, v.k ? '\\text{needed: }B, D\\text{ onto and }E\\text{ one-to-one}' : '\\text{needed: }B, D\\text{ one-to-one and }A\\text{ onto}', 1, 'green', 17); rowC(g, 1.2, v.k ? 'm\\text{ is onto}' : 'm\\text{ is one-to-one}', 1, 'yellow', 17); return; } const late = S[2] > 0; rowC(g, 0, late ? "z' \\mapsto w' \\leftarrow w \\leftarrow z" : 'm(z) = 0 \\Rightarrow z \\mapsto 0\\text{ in }D \\Rightarrow z \\leftarrow y', late ? S[2] : S[0], 'green', 16); rowC(g, 1.2, late ? "z' - m(z) \\leftarrow y' \\leftarrow y\\text{: correct }z" : "y \\mapsto y' \\leftarrow x' \\leftarrow x \\Rightarrow x \\mapsto y \\mapsto z = 0", late ? S[3] : S[1], 'pink', 16);
    }, fade: [1, 4],
  },
  11.11: {
    title: 'Tensor products',
    beats: [
      { say: 'Let $M$, $N$ be modules over a commutative ring. A map $b(m, n)$ is bilinear if it is linear in $m$ and in $n$. Areas and dot products are of this kind. We want one module that turns bilinear maps into linear ones.' },
      { say: 'Construction: take the free module on all pairs $(m, n)$. Divide by all $(m + m\', n) - (m, n) - (m\', n)$, $(rm, n) - r(m, n)$, and the same on the right. The class of $(m, n)$ is written $m \\otimes n$.' },
      { say: 'Universal property: for each bilinear $b : M \\times N \\to P$ there is exactly one linear $\\beta : M \\otimes N \\to P$ with $\\beta(m \\otimes n) = b(m, n)$.' },
      { say: 'Proof: on the free module put $(m, n) \\mapsto b(m, n)$. As $b$ is bilinear, all we divide by goes to $0$. So $\\beta$ exists. And the $m \\otimes n$ generate everything, so there is only one.' },
      { say: 'For free modules with bases $e_i$ and $f_j$ the $e_i \\otimes f_j$ form a basis: $R^m \\otimes R^n \\cong R^{mn}$. An element is a table of numbers. $m \\otimes n$ is the table $m_in_j$, all rows multiples of one row.' },
      { say: 'So not every element is a single $m \\otimes n$: $e_1 \\otimes f_1 + e_2 \\otimes f_2$ has the table with $1, 0, 0, 1$. Its determinant is not $0$.' },
      { say: 'Choose $m = (a, b)$ and $n = (c, d)$. The table always has determinant $0$.' },
    ],
    controls: [slider('a', '$a$', -3, 3, 1, 2), slider('b', '$b$', -3, 3, 1, 1), slider('c', '$c$', -3, 3, 1, 1), slider('d', '$d$', -3, 3, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, tab = (T, o, left, topp) => { T.forEach((r, i) => r.forEach((x, j) => { g.rect(70 + 58 * j, 60 + 58 * i, 54, 54, { c: x > 0 ? 'blue' : x < 0 ? 'red' : 'soft', w: 1.5, fill: Math.min(0.7, 0.08 + Math.abs(x) / 10), o }); math(g, String(x), 97 + 58 * j, 87 + 58 * i, { size: 18, o }); })); left?.forEach((x, i) => math(g, String(x), 50, 87 + 58 * i, { size: 17, c: 'yellow', o })); topp?.forEach((x, j) => math(g, String(x), 97 + 58 * j, 42, { size: 17, c: 'green', o })); };
      if (end) { const { a, b, c, d } = v; tab([[a * c, a * d], [b * c, b * d]], 1, [a, b], [c, d]); math(g, 'm \\otimes n', 226, 60, W({ size: 18 })); math(g, `${a * c} \\cdot ${b * d < 0 ? `(${b * d})` : b * d} - ${a * d < 0 ? `(${a * d})` : a * d} \\cdot ${b * c < 0 ? `(${b * c})` : b * c}`, 214, 104, W({ size: 14 })); math(g, '= 0', 214, 130, W({ size: 16, c: 'yellow' })); rowC(g, 0.6, '\\text{one row is a multiple of the other}', 1, 'yellow', 17); return; }
      if (at(4)) { const o = at(4), t = at(5); tab(t > 0.5 ? [[1, 0], [0, 1]] : [[2, 6], [1, 3]], o * (t ? Math.abs(1 - 2 * t) : 1), t ? null : [2, 1], t ? null : [1, 3]); math(g, t > 0.5 ? 'e_1 \\otimes f_1 + e_2 \\otimes f_2' : '(2, 1) \\otimes (1, 3)', 216, 80, W({ size: 16, o })); math(g, t > 0.5 ? '\\det = 1' : '\\det = 0', 216, 116, W({ size: 17, c: t > 0.5 ? 'red' : 'green', o })); rowC(g, 0, 'R^m \\otimes R^n \\cong R^{mn}', o, 'yellow', 18); rowC(g, 1.3, '\\text{not a single }m \\otimes n', at(5), 'red', 17); return; }
      const o = at(0), q = at(2); math(g, 'M \\times N', 90, 50, { size: 20, o }); math(g, 'P', 310, 50, { size: 20, c: 'pink', o }); link(g, [130, 50], [294, 50], { gap: 2, c: 'pink', w: 3, o }); math(g, 'b\\text{, bilinear}', 208, 34, { size: 14, c: 'pink', o }); math(g, 'M \\otimes N', 90, 160, { size: 20, c: 'yellow', o: at(1) }); link(g, [90, 64], [90, 146], { gap: 2, c: 'yellow', w: 3, o: at(1) }); math(g, '\\otimes', 74, 104, { c: 'yellow', o: at(1) }); link(g, [130, 146], [298, 62], { gap: 4, c: 'green', w: 3, o: q, upto: q }); math(g, '\\beta\\text{, linear}', 246, 122, { size: 15, c: 'green', o: q }); rowC(g, 0, "(m + m') \\otimes n = m \\otimes n + m' \\otimes n", at(1), 'yellow', 16); rowC(g, 1.1, '\\beta(m \\otimes n) = b(m, n)', q, 'green', 17); rowC(g, 2.2, 'b\\text{ bilinear} \\Rightarrow \\text{relations go to }0', at(3), 'pink', 16);
    }, fade: [4],
  },
  11.12: {
    title: 'Tensoring with a quotient',
    beats: [
      { say: 'In $\\mathbb Z/2 \\otimes \\mathbb Z/3$: $x \\otimes y = 3(x \\otimes y) - 2(x \\otimes y) = x \\otimes 3y - 2x \\otimes y = 0$. So two modules that are not $0$ can have the product $0$.' },
      { say: 'In general $R/I \\otimes M \\cong M/IM$. There is a map to the right: $(r + I) \\otimes m \\mapsto rm + IM$. It comes from a bilinear map, and this is well defined: for $r \\in I$ we have $rm \\in IM$.' },
      { say: 'And back: $m + IM \\mapsto 1 \\otimes m$. Well defined: for $a \\in I$ we have $1 \\otimes am = a \\otimes m = 0$. The two maps undo each other, as $r \\otimes m = 1 \\otimes rm$.' },
      { say: 'With $M = \\mathbb Z/n$ and $I = (m)$: $\\mathbb Z/m \\otimes \\mathbb Z/n \\cong (\\mathbb Z/n)/m(\\mathbb Z/n)$. The multiples of $m$ in $\\mathbb Z/n$ are the multiples of $\\gcd(m, n)$. So the product is $\\mathbb Z/\\gcd(m, n)$.' },
      { say: 'Sums can be split: $(A \\oplus B) \\otimes N \\cong (A \\otimes N) \\oplus (B \\otimes N)$. With $R \\otimes N \\cong N$ this gives all finitely generated abelian groups.' },
      { say: 'Choose $m$ and $n$: the classes of $\\mathbb Z/n$ modulo the multiples of $m$.' },
    ],
    controls: [slider('m', '$m$', 1, 24, 1, 8), slider('n', '$n$', 2, 24, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, late = end || at(3) > 0, m = end ? v.m : late ? 4 : 2, n = end ? v.n : late ? 6 : 3, d = gcd(m, n), o = end ? 1 : late ? at(3) : at(0), c = [112, 106], P = (i) => { const t = Math.PI / 2 - (2 * Math.PI * i) / n; return [c[0] + 84 * Math.cos(t), c[1] - 84 * Math.sin(t)]; }; g.circle(c, 84, { c: 'faint', w: 1.5, o }); const steps = n / d; range(steps, (k) => link(g, P((k * m) % n), P(((k + 1) * m) % n), { gap: 12, c: 'soft', w: 1.5, o: o * (steps > 1 ? 1 : 0), upto: end ? 1 : clamp((late ? at(3) : at(0)) * steps - k) })); range(n, (i) => node(g, String(i), P(i), { r: n > 16 ? 9.5 : 12, size: n > 16 ? 10.5 : 12.5, c: HUES[(i % d) + 1] ?? HUES[i % d % 12], fill: 0.45, o }));
      if (end) { math(g, `\\mathbb Z/${m} \\otimes \\mathbb Z/${n}`, 236, 70, W({ size: 17 })); math(g, `\\cong ${d === 1 ? '0' : `\\mathbb Z/${d}`}`, 236, 104, W({ size: 18, c: 'yellow' })); rowC(g, 0.6, `\\gcd(${m}, ${n}) = ${d}\\text{ class${d > 1 ? 'es' : ''}}`, 1, 'yellow', 18); return; }
      math(g, '\\mathbb Z/2 \\otimes \\mathbb Z/3 = 0', 230, 40, W({ size: 16, c: 'red', o: at(0) })); math(g, 'r \\otimes m \\mapsto rm + IM', 226, 80, W({ size: 14, c: 'blue', o: at(1) })); math(g, '1 \\otimes m \\leftarrow m + IM', 226, 108, W({ size: 14, c: 'pink', o: at(2) })); math(g, '1 \\otimes am = a \\otimes m = 0', 226, 136, W({ size: 14, c: 'pink', o: at(2) })); rowC(g, 0, 'R/I \\otimes M \\cong M/IM', at(2), 'yellow', 18); rowC(g, 1.1, '\\mathbb Z/m \\otimes \\mathbb Z/n \\cong \\mathbb Z/\\gcd(m, n)', at(3), 'green', 17); rowC(g, 2.2, '(A \\oplus B) \\otimes N \\cong (A \\otimes N) \\oplus (B \\otimes N)', at(4), 'ink', 15);
    }, fade: [3],
  },
  11.13: {
    title: 'What tensoring keeps and what it loses',
    beats: [
      { say: 'Let $A \\xrightarrow{f} B \\xrightarrow{h} C \\to 0$ be exact. Then $A \\otimes N \\to B \\otimes N \\to C \\otimes N \\to 0$ is exact too. One says: tensoring is right exact.' },
      { say: 'Onto is clear: $c \\otimes n = h(b) \\otimes n$. Let $D$ be the image of $A \\otimes N$ in $B \\otimes N$. We need an inverse of $(B \\otimes N)/D \\to C \\otimes N$.' },
      { say: 'Send $(c, n)$ to the class of $b \\otimes n$, where $h(b) = c$. Another choice is $b + f(a)$, and $f(a) \\otimes n \\in D$. So it is well defined and bilinear. It gives the inverse.' },
      { say: 'But one-to-one can be lost. $\\mathbb Z \\xrightarrow{2} \\mathbb Z$ is one-to-one. Tensored with $\\mathbb Z/2$ it becomes $\\mathbb Z/2 \\xrightarrow{2} \\mathbb Z/2$, and that is the map $0$.' },
      { say: 'Extension of scalars: for a ring $S \\supseteq R$ the module $S \\otimes_R M$ has scalars from $S$. $S \\otimes R^n = S^n$. With $\\mathbb Q$ all torsion dies: $q \\otimes t = \\frac qr \\otimes rt = 0$.' },
      { say: 'So $\\mathbb Q \\otimes (\\mathbb Z^r \\oplus \\text{torsion}) = \\mathbb Q^r$. And $\\mathbb Q \\otimes_{\\mathbb Z} \\mathbb Q = \\mathbb Q$: $\\frac ab \\otimes q = \\frac ab \\otimes b\\frac qb = 1 \\otimes \\frac{aq}b$.' },
      { say: 'Choose $a$ and $n$: multiplication by $a$ on $\\mathbb Z/n$. The kernel is coloured.' },
    ],
    controls: [slider('a', '$a$', 1, 12, 1, 4), slider('n', '$n$', 2, 12, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, a = end ? v.a : 2, n = end ? v.n : 2, o = end ? 1 : at(3) * (1 - at(4)); if (o > 0) { const Y = (i) => 24 + (170 * (i + 0.5)) / n, r = Math.min(12, 76 / n); range(n, (i) => { const t = (a * i) % n; link(g, [80, Y(i)], [300, Y(t)], { gap: r + 2, c: t ? 'blue' : 'red', w: 2, o, upto: end ? 1 : clamp(at(3) * 2 - i * 0.3) }); }); range(n, (i) => { node(g, String(i), [80, Y(i)], { r, size: r < 9 ? 10.5 : 13, c: (a * i) % n ? 'soft' : 'red', fill: 0.4, o }); node(g, String(i), [300, Y(i)], { r, size: r < 9 ? 10.5 : 13, c: i % gcd(a, n) ? 'soft' : 'blue', fill: 0.3, o }); }); math(g, `\\cdot ${a}`, 190, 14, { size: 15, o }); }
      if (end) { rowC(g, 0, `\\mathbb Z/${n} \\xrightarrow{${a}} \\mathbb Z/${n}`, 1, 'ink', 16); rowC(g, 1.4, `|\\ker| = \\gcd(${a}, ${n}) = ${gcd(a, n)}`, 1, gcd(a, n) > 1 ? 'red' : 'green', 18); return; }
      const e = at(0) * (1 - at(3)); if (e > 0) { ['A', 'B', 'C', '0'].forEach((s, i) => math(g, s, [70, 170, 270, 350][i], 46, { size: 18, o: e })); ['A \\otimes N', 'B \\otimes N', 'C \\otimes N', '0'].forEach((s, i) => math(g, s, [60, 170, 280, 366][i], 130, { size: 16, c: 'yellow', o: e })); [[86, 154], [186, 254], [286, 340]].forEach(([p, q]) => link(g, [p, 46], [q, 46], { gap: 0, o: e })); [[92, 138], [202, 248], [312, 356]].forEach(([p, q]) => link(g, [p, 130], [q, 130], { gap: 0, o: e, c: 'yellow' })); link(g, [170, 62], [170, 114], { gap: 0, c: 'soft', o: e * 0.7, dash: [4, 4] }); math(g, 'c \\otimes n = h(b) \\otimes n', 306, 104, { size: 14, c: 'green', o: e * at(1) }); link(g, [272, 144], [184, 144], { bend: 14, gap: 4, c: 'pink', w: 2.5, o: e * at(2) }); math(g, 'c \\otimes n \\mapsto b \\otimes n + D', 228, 180, { size: 15, c: 'pink', o: e * at(2) }); }
      if (at(4)) { const k = at(4); math(g, '\\mathbb Z^r \\oplus \\text{torsion}', 100, 70, { size: 18, o: k }); link(g, [164, 70], [270, 70], { gap: 4, c: 'yellow', w: 3, o: k }); math(g, '\\mathbb Q \\otimes', 216, 52, { size: 15, c: 'yellow', o: k }); math(g, '\\mathbb Q^r', 300, 70, { size: 20, c: 'yellow', o: k }); math(g, 'q \\otimes t = \\tfrac qr \\otimes rt = 0', 200, 118, { size: 17, c: 'red', o: k }); math(g, '\\mathbb Q \\otimes \\mathbb Q = \\mathbb Q', 200, 162, { size: 18, c: 'green', o: at(5) }); }
      rowC(g, 0, '\\text{right exact: onto and image} = \\text{kernel stay}', at(0), 'yellow', 16); rowC(g, 1.1, '\\text{one-to-one can be lost}', at(3), 'red', 17); rowC(g, 2.2, '\\text{with }\\mathbb Q\\text{ torsion disappears}', at(4), 'ink', 16);
    }, fade: [3, 4],
  },
  11.14: {
    title: 'Exterior powers and the determinant',
    beats: [
      { say: 'Areas change sign when the two sides are exchanged, and $v$ with $v$ has area $0$. The exterior power $\\Lambda^kM$ is $M \\otimes \\cdots \\otimes M$ divided by all products with two equal entries. One writes $v \\wedge w$.' },
      { say: 'From $0 = (v + w) \\wedge (v + w) = v \\wedge w + w \\wedge v$ follows $w \\wedge v = -v \\wedge w$.' },
      { say: 'In $R^2$: $(ae_1 + be_2) \\wedge (ce_1 + de_2) = (ad - bc)\\, e_1 \\wedge e_2$. The terms with $e_1 \\wedge e_1$ and $e_2 \\wedge e_2$ are $0$.' },
      { say: 'For $R^n$ the products $e_{i_1} \\wedge \\cdots \\wedge e_{i_k}$ with $i_1 < \\cdots < i_k$ form a basis of $\\Lambda^k$. They generate it by the sign rule. They are independent: the $k \\times k$ minors tell them apart.' },
      { say: 'So $\\Lambda^kR^n$ has rank $\\binom nk$, and $\\Lambda^nR^n$ has rank $1$. A linear map $A$ acts there as a single number: $Ae_1 \\wedge \\cdots \\wedge Ae_n = \\det A \\cdot e_1 \\wedge \\cdots \\wedge e_n$.' },
      { say: 'Do $B$ first, then $A$: the numbers multiply. So $\\det(AB) = \\det A \\det B$ over every commutative ring.' },
      { say: 'Move the two vectors: the area with its sign is the number in front of $e_1 \\wedge e_2$.' },
    ],
    controls: [slider('a', '$v_1$', -3, 3, 1, 3), slider('b', '$v_2$', -3, 3, 1, 1), slider('c', '$w_1$', -3, 3, 1, 1), slider('d', '$w_2$', -3, 3, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 236, t = ease(at(1)), [a, b, c, d] = end ? [v.a, v.b, v.c, v.d] : at(1) && !at(2) ? [3 - 2 * t, 1 + t, 1 + 2 * t, 2 - t] : [3, 1, 1, 2], D = a * d - b * c, o = end ? 1 : at(0) * (1 - at(3)); if (o > 0) { const P = plane(g, { o, s: 24, look: () => ({ r: 2 }) }), q = [[0, 0], [a, b], [a + c, b + d], [c, d]].map((z) => P(...z)); g.poly(q, { c: D >= 0 ? 'green' : 'red', w: 2, fill: 0.3, o }); vec(g, P, [a, b], { c: 'blue', o }); vec(g, P, [c, d], { c: 'pink', o }); }
      if (end) { math(g, `v = (${a}, ${b})`, X, 48, W({ c: 'blue', size: 16 })); math(g, `w = (${c}, ${d})`, X, 78, W({ c: 'pink', size: 16 })); rowC(g, 0.6, `v \\wedge w = ${D === 1 ? '' : D === -1 ? '-' : D}${D ? '\\, e_1 \\wedge e_2' : ''}`, 1, D > 0 ? 'green' : D < 0 ? 'red' : 'soft', 19); return; }
      if (at(3)) { const k = at(3), T = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]; T.forEach((r, n) => r.forEach((x, j) => node(g, String(x), [108 + 42 * (j - n / 2), 26 + 40 * n], { r: 15, size: 14, c: j === n ? 'yellow' : 'blue', fill: j === n && at(4) ? 0.6 : 0.2, o: k * clamp(at(3) * 6 - n) }))); math(g, 'e_{i_1} \\wedge \\cdots \\wedge e_{i_k}', X, 50, W({ o: k })); math(g, '\\Lambda^kR^n\\text{: rank }\\tbinom nk', X, 90, W({ c: 'blue', o: at(3) })); math(g, '\\Lambda^nR^n\\text{: rank }1', X, 126, W({ c: 'yellow', o: at(4) })); } else { math(g, 'v \\wedge v = 0', X, 46, W({ size: 17, o: at(0) })); math(g, 'w \\wedge v = -v \\wedge w', X, 80, W({ c: 'red', o: at(1) })); } rowC(g, 0, 'v \\wedge w = (ad - bc)\\, e_1 \\wedge e_2', at(2), 'green', 17); rowC(g, 1.1, 'Ae_1 \\wedge \\cdots \\wedge Ae_n = \\det A \\cdot e_1 \\wedge \\cdots \\wedge e_n', at(4), 'yellow', 15); rowC(g, 2.2, '\\det(AB) = \\det A \\det B', at(5), 'pink', 17);
    }, fade: [3],
  },
};
