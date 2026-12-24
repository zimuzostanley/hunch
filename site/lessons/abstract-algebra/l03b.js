// Chapter 3, second part: isomorphism theorems, products, and moving cosets about.
import { HUES, clamp, cosets, cyc, cyclic, dih, dihN, during, gcd, hasse, hud, lerp, link, math, mix, mod, node, pt, range, row, rowC, slider, span, table, twoRings, word } from './lib.js';
const D4 = dih(4), N4 = dihN(4), D3 = dih(3), N3 = dihN(3);

export default {
  3.6: {
    title: 'Every homomorphism is a fold',
    beats: [
      { say: 'A homomorphism $f$ from $\\mathbb Z/12$ to a circle of $4$ points: send $x$ to $x \\bmod 4$. Elements with the same image get the same colour.' },
      { say: 'The elements going to $0$ form the kernel $K = \\{0, 4, 8\\}$.' },
      { say: 'When do $x$ and $y$ have the same image? $f(x) = f(y)$ says $f(x - y) = 0$: they differ by an element of $K$. So each colour is one slice of $K$.' },
      { say: 'So $f$ folds the group along the slices. Slices go to different points, and every point of the image comes from one slice.' },
      { say: 'And slices multiply as their images do. So $G/\\ker f \\cong f(G)$. This is the first isomorphism theorem.' },
      { say: 'It names quotients at once. Wrap the line round a circle, $x \\mapsto e^{2\\pi i x}$: the kernel is $\\mathbb Z$, so $\\mathbb R/\\mathbb Z$ is the circle.', move: 4 },
      { say: 'Choose where $1$ goes: $x \\mapsto ax$ from $\\mathbb Z/12$ to itself. Kernel size times image size is always $12$.' },
    ],
    controls: [slider('a', '$a$', 0, 11, 1, 8)], fade: [5],
    draw(g, at, v) {
      const end = at(6) > 0, wrap = at(5) * (end ? 0 : 1);
      if (!wrap || end) { const f = (x) => (end ? (v.a * x) % 12 : x % 4), n2 = end ? 12 : 4, im = [...new Set(range(12, f))].sort((a, b) => a - b), c1 = [105, 105], c2 = [305, 105], P = range(12, (i) => pt(c1, 78, 90 - 30 * i)), Q = range(n2, (i) => pt(c2, end ? 78 : 48, 90 - (360 * i) / n2)), tri = at(2) * (end ? 0 : 1), fold = at(3) * (end ? 0 : 1); hud(g); if (tri) range(4, (j) => g.poly([P[j], P[j + 4], P[j + 8]], { c: HUES[j], fill: 0.12, o: tri * (1 - fold) })); if (fold) range(12, (x) => g.dot(lerp(P[x], Q[x % 4], during(fold, 0, 0.85)), { c: HUES[x % 4], r: 7, o: 1 - during(fold, 0.85, 1) })); range(12, (x) => { const j = im.indexOf(f(x)), p = P[x]; if (at(0) && !end) link(g, P[x], Q[f(x)], { c: HUES[j], o: 0.5 * at(0) * (at(3) ? 1 : 0.6), w: 1.5, head: false, gap: 14, upto: at(0) }); node(g, String(x), p, { c: HUES[j % 12], fill: (f(x) === 0 && at(1) ? 0.75 : 0.35) * (1 - 0.7 * fold), r: f(x) === 0 && (at(1) || end) ? 15 : 13 }); }); Q.forEach((q, i) => node(g, String(i), q, { c: im.includes(i) ? HUES[im.indexOf(i) % 12] : 'soft', fill: im.includes(i) ? 0.6 : 0.03, o: im.includes(i) ? 1 : 0.4 }));
        const K = range(12).filter((x) => f(x) === 0); if (end) { rowC(g, 0, `\\ker f = \\{${K.join(', ')}\\}`, 1, 'blue'); rowC(g, 1, `${K.length} \\times ${im.length} = 12`, 1, 'yellow', 18); } else { row(g, 0, 'K = \\ker f = \\{0, 4, 8\\}', at(1), 'blue'); row(g, 1, 'f(x) = f(y) \\Leftrightarrow x - y \\in K', at(2)); rowC(g, 2, 'G/\\ker f \\cong f(G)', at(4), 'yellow', 18); } }
      if (wrap) { hud(g); const c = [200, 80], R = 38, n = 240, L = 6, t = during(wrap, 0.1, 0.9), pts = range(n + 1, (i) => { const x = (i / n) * L - L / 2, flat = [200 + 56 * x, 170], th = 2 * Math.PI * x, on = clamp(t * 2 * 1.05 - Math.abs(x) / (L / 2)); const w = [c[0] + R * Math.sin(th), c[1] - R * Math.cos(th)]; return lerp(flat, w, on); }); g.line(pts, { c: 'blue', w: 3 }); g.line([[30, 170], [370, 170]], { c: 'faint', w: 1.5 }); range(7, (i) => { const x = i - 3, on = clamp(t * 2.1 - Math.abs(x) / 3), p = lerp([200 + 56 * x, 170], [c[0], c[1] - R], on); g.dot(p, { c: 'yellow', r: 5 }); g.text(whole(x), [200 + 56 * x, 188], { size: 12, c: 'soft' }); }); rowC(g, 0, '\\mathbb R/\\mathbb Z \\cong \\{z : |z| = 1\\}', wrap, 'yellow', 18); rowC(g, 1, '\\ker = \\mathbb Z', wrap, 'ink'); }
    },
  },
  3.7: {
    title: 'What lies above a normal subgroup',
    beats: [
      { say: 'All the subgroups of $D_4$, larger ones higher. Take the normal subgroup $N = \\{e, r^2\\}$.' },
      { say: 'A subgroup $K$ that contains $N$ is a union of slices. So $K/N$ is a subgroup of $G/N$.' },
      { say: 'Conversely, take any subgroup of $G/N$ and collect all elements in its slices. That is a subgroup of $G$ containing $N$.' },
      { say: 'So the part of the picture above $N$ is a copy of the subgroup picture of $G/N$, here $C_2 \\times C_2$.' },
      { say: 'The match keeps the index and it keeps normality. And cutting twice equals cutting once: $(G/N)/(K/N) \\cong G/K$, the third isomorphism theorem.' },
      { say: 'For $\\mathbb Z/n$ the subgroups match the divisors. Those above $\\langle d \\rangle$ match the divisors of $d$.' },
      { say: 'Choose $d$ inside $\\mathbb Z/36$ and light up what lies above it. How many subgroups has the quotient?' },
    ],
    controls: [slider('d', '$d$', 1, 9, 1, 8, (i) => String([1, 2, 3, 4, 6, 9, 12, 18, 36][i - 1]))], fade: [5],
    draw(g, at, v) {
      const z = Math.max(at(5), at(6) > 0 ? 1 : 0), end = at(6) > 0;
      if (!z) { const o = at(0), up = during(at(1), 0, 1), nodes = { e: [130, 188, 'e'], 0: [30, 140, 's'], 1: [78, 140, 'r^2s'], 2: [130, 140, 'r^2', 'yellow'], 3: [182, 140, 'rs'], 4: [230, 140, 'r^3s'], 5: [70, 84, 'r^2, s', up ? 'green' : undefined], 6: [130, 84, 'r', up ? 'green' : undefined], 7: [190, 84, 'r^2, rs', up ? 'green' : undefined], G: [130, 28, 'D_4', up ? 'green' : undefined] }; hasse(g, nodes, [...range(5, (i) => ['e', i]), [0, 5], [1, 5], [2, 5], [2, 6], [2, 7], [3, 7], [4, 7], [5, 'G'], [6, 'G'], [7, 'G']], { o, r: 19, size: 12, go: o, lit: up ? [[2, 5], [2, 6], [2, 7], [5, 'G'], [6, 'G'], [7, 'G']] : [], look: (k) => (up && !['2', '5', '6', '7', 'G'].includes(k) ? { o: 1 - 0.85 * up } : {}) });
        const m = at(3); if (m) hasse(g, { e: [324, 140, '1', 'yellow'], a: [277, 84, 'C_2', 'green'], b: [324, 84, 'C_2', 'green'], c: [371, 84, 'C_2', 'green'], G: [324, 28, 'G/N', 'green'] }, [['e', 'a'], ['e', 'b'], ['e', 'c'], ['a', 'G'], ['b', 'G'], ['c', 'G']], { o: m, r: 19, size: 11, go: m, c: 'yellow' }); rowC(g, 0, 'K \\supseteq N\\ \\longleftrightarrow\\ K/N \\le G/N', at(2), 'yellow'); rowC(g, 1, '[G:K] = [G/N : K/N]', at(4)); rowC(g, 2, '(G/N)/(K/N) \\cong G/K', at(4), 'green'); }
      else { const ds = [1, 2, 3, 4, 6, 9, 12, 18, 36], a = (d) => [2, 3].map((p) => { let k = 0; while (d % p === 0) { d /= p; k++; } return k; }), pos = (d) => { const [x, y] = a(d); return [200 + 62 * (y - x), 28 + 38 * (x + y)]; }, d = end ? [1, 2, 3, 4, 6, 9, 12, 18, 36][v.d - 1] : 12, on = (x) => d % x === 0, E = ds.flatMap((x) => [2, 3].filter((p) => ds.includes(x * p)).map((p) => [x * p, x])); hasse(g, Object.fromEntries(ds.map((x) => [x, [...pos(x), `\\langle ${x === 36 ? 0 : x} \\rangle`, x === d ? 'yellow' : on(x) ? 'green' : 'soft']])), E, { r: 19, size: 12, o: z, lit: E.filter(([x, y]) => on(x) && on(y)) }); rowC(g, 0, `\\text{above }\\langle ${d === 36 ? 0 : d} \\rangle: ${ds.filter(on).length}\\text{ subgroups}`, z, 'green'); rowC(g, 1, `(\\mathbb Z/36)/\\langle ${d === 36 ? 0 : d} \\rangle \\cong \\mathbb Z/${d}`, z, 'yellow', 18); }
    },
  },
  3.8: {
    title: 'The parallelogram',
    beats: [
      { say: 'Let $H$ be a subgroup and $N$ a normal subgroup of $G$. Then $HN$ is a subgroup: $hn \\cdot h\'n\' = hh\' \\cdot (h\'^{-1}nh\')n\'$.' },
      { say: 'Send $h$ in $H$ to its slice $hN$. That is a homomorphism from $H$ into $HN/N$.' },
      { say: 'It is onto: the slice of $hn$ is $hnN = hN$.' },
      { say: 'The kernel is everything in $H$ whose slice is $N$ itself: the elements of $H \\cap N$.' },
      { say: 'By the first theorem $H/(H \\cap N) \\cong HN/N$. In the picture, opposite sides are equal steps.' },
      { say: 'In $\\mathbb Z$ with $H = a\\mathbb Z$ and $N = b\\mathbb Z$: the sum is $\\gcd$, the intersection is $\\operatorname{lcm}$. So $\\frac{\\operatorname{lcm}(a,b)}{a} = \\frac{b}{\\gcd(a,b)}$.' },
      { say: 'Choose $a$ and $b$. Opposite sides always carry the same index.' },
    ],
    controls: [slider('a', '$a$', 2, 20, 1, 12), slider('b', '$b$', 2, 20, 1, 18)],
    draw(g, at, v) {
      const z = Math.max(at(5), at(6) > 0 ? 1 : 0), a = at(6) > 0 ? v.a : 4, b = at(6) > 0 ? v.b : 6, d = gcd(a, b), l = (a * b) / d, T = [200, 34], H = [105, 104], N = [295, 104], B = [200, 174], Zs = (n) => (n === 1 ? '\\mathbb Z' : `${n}\\mathbb Z`), same = at(4), side = (p, q, s, c, dx, o, dy = -8) => { hud(g); g.line([lerp(p, q, 0.2), lerp(p, q, 0.8)], { c, w: 4, o }); math(g, s, (p[0] + q[0]) / 2 + dx, (p[1] + q[1]) / 2 + dy, { c, o, size: 16 }); };
      const o = at(0); side(H, T, z ? String(a / d) : '', 'soft', -16, o); side(N, B, z ? String(a / d) : '', 'soft', 18, o, 12); side(N, T, z ? String(b / d) : '', same ? 'yellow' : 'soft', 18, o); side(B, H, z ? String(b / d) : '', same ? 'yellow' : 'soft', -16, o, 12);
      const S = z ? [Zs(d), Zs(a), Zs(b), Zs(l)] : ['HN', 'H', 'N', 'H \\cap N']; [[T, 'green'], [H, 'blue'], [N, 'pink'], [B, 'soft']].forEach(([p, c], i) => node(g, S[i], p, { r: 25, size: S[i].length > 6 ? 12 : 14, c, o }));
      if (!z) { if (at(1)) { g.dot(lerp(H, T, during(at(1), 0, 1) * 0.72), { c: 'yellow', r: 6, o: 1 - at(2) }); } row(g, 0, 'h \\mapsto hN', at(1), 'yellow'); math(g, 'hnN = hN\\text{: onto}', 260, 228, { size: 14, o: at(2) }); row(g, 1, '\\ker = H \\cap N', at(3)); rowC(g, 2, 'H/(H \\cap N) \\cong HN/N', at(4), 'yellow', 18); }
      else { rowC(g, 0, `\\gcd(${a}, ${b}) = ${d},\\qquad \\operatorname{lcm}(${a}, ${b}) = ${l}`, z, 'ink'); rowC(g, 1, `\\frac{${l}}{${a}} = \\frac{${b}}{${d}} = ${b / d}`, z, 'yellow', 18); }
    },
  },
  3.9: {
    title: 'When a group is a product of two',
    beats: [
      { say: 'In $G = A \\times B$ the pairs form a rectangle: a row for each $b$, a column for each $a$. Both edges are normal subgroups.' },
      { say: 'Now start inside a group with two subgroups $H$ and $K$. When is $G$ really their product? Send $(h, k)$ to $hk$.' },
      { say: 'It reaches everything if $HK = G$, and reaches nothing twice if $H \\cap K = \\{e\\}$.' },
      { say: 'To be a homomorphism, $h$ and $k$ must commute. In $S_3$ take $H = \\langle r \\rangle$, $K = \\{e, s\\}$: the first two hold, but $sr \\ne rs$. $S_3$ is not $C_3 \\times C_2$.' },
      { say: 'If both are normal they do commute: $hkh^{-1}k^{-1}$ lies in $K$, seen as $(hkh^{-1})k^{-1}$, and in $H$, seen as $h(kh^{-1}k^{-1})$. So it is $e$.' },
      { say: 'For cyclic groups: step along the diagonal of $C_m \\times C_n$. It visits everything exactly when $\\gcd(m, n) = 1$, and then the product is cyclic.' },
      { say: 'Choose $m$ and $n$. The colours are the slices of the subgroup generated by $(1, 1)$.' },
    ],
    controls: [slider('m', '$m$', 2, 9, 1, 6), slider('n', '$n$', 2, 5, 1, 4)], fade: [3, 5],
    draw(g, at, v) {
      const end = at(6) > 0, diag = Math.max(at(5), end ? 1 : 0), s3 = at(3) * (1 - at(4)) * (1 - diag), m = end ? v.m : diag ? 4 : 4, n = end ? v.n : 3, s = Math.min(38, 170 / n, 230 / m), x0 = 30, y0 = 18, dd = gcd(m, n), L = (m * n) / dd;
      if (s3) { table(g, D3, { x: 24, y: 10, s: 26, names: N3, paint: (z) => (z < 3 ? HUES[z] : HUES[z - 3]), o: s3, size: 12 }); math(g, 'H = \\langle r \\rangle,\\ K = \\{e, s\\}', 226, 50, { align: 'left', size: 14, o: s3 }); math(g, 'HK = S_3,\\ H \\cap K = \\{e\\}', 226, 78, { align: 'left', size: 14, c: 'green', o: s3 }); math(g, 'sr = r^2s \\ne rs', 226, 106, { align: 'left', size: 14, c: 'red', o: s3 }); rowC(g, 0, 'S_3 \\not\\cong C_3 \\times C_2', s3, 'red', 18); return; }
      hud(g); range(n, (j) => range(m, (i) => { const p = [x0 + s * i, y0 + s * (n - 1 - j)], k = mod(i - j, dd), t = range(L).find((q) => q % m === i && q % n === j), on = diag ? (end ? 1 : clamp(diag * (L + 2) - (t ?? 0))) : 0, edge = !diag && (j === 0 || i === 0); g.rect(p[0] + 1, p[1] + 1, s - 2, s - 2, { c: diag ? HUES[k] : j === 0 && i === 0 ? 'ink' : j === 0 ? 'blue' : i === 0 ? 'pink' : 'soft', w: 1, fill: diag ? 0.08 + 0.4 * on : edge ? 0.4 : 0.12, o: at(0) }); if (diag && t !== undefined && on) g.text(String(t), [p[0] + s / 2, p[1] + s / 2], { size: 13, o: on }); if (!diag) math(g, at(1) ? (i && j ? 'hk' : i ? 'h' : j ? 'k' : 'e') : '', p[0] + s / 2, p[1] + s / 2, { size: 13, o: at(1) }); }));
      const X = x0 + s * m + 24, W = { align: 'left', size: 14 }; if (!diag) { math(g, '(h, k) \\mapsto hk', X, 34, { ...W, c: 'yellow', o: at(1) }); math(g, 'HK = G\\text{: onto}', X, 62, { ...W, o: at(2) }); math(g, 'H \\cap K = \\{e\\}\\text{: one-to-one}', X, 88, { ...W, o: at(2), size: 13 }); math(g, 'H, K \\trianglelefteq G\\text{: homomorphism}', X, 114, { ...W, c: 'green', o: at(4), size: 13 }); rowC(g, 0, 'hkh^{-1}k^{-1} \\in H \\cap K = \\{e\\}', at(4), 'ink'); rowC(g, 1, 'G \\cong H \\times K', at(4), 'green', 18); }
      else rowC(g, 0, dd === 1 ? `C_${m} \\times C_${n} \\cong C_{${m * n}}` : `\\text{order of }(1, 1): ${L} < ${m * n},\\ \\gcd = ${dd}`, diag, dd === 1 ? 'green' : 'yellow', 17);
    },
  },
  '3.10': {
    title: 'Subgroups that are not rectangles',
    beats: [
      { say: 'The group $C_5 \\times C_5$ is a square of $25$ points that wraps round. The rectangles inside it, $A \\times B$, are easy to list.' },
      { say: 'But the diagonal $\\{(x, x)\\}$ is a subgroup too, and it is no rectangle.' },
      { say: 'How many subgroups of order $5$? Each has $4$ elements besides $0$, and two of them meet only in $0$, since $5$ is prime.' },
      { say: 'There are $24$ elements besides $0$. So $24 \\div 4 = 6$ subgroups: the lines through $0$. For $C_p \\times C_p$ the count is $\\frac{p^2 - 1}{p - 1} = p + 1$.' },
      { say: 'In general a subgroup of $A \\times B$ ties a quotient of one side to an equal quotient of the other. That is Goursat\'s lemma. We use it without proving it here.' },
      { say: 'The tie: $D = \\{(x, y) : x \\equiv y \\bmod 2\\}$ in $C_4 \\times C_4$ joins the two quotients $C_2$. It has $8$ elements and is no rectangle.' },
      { say: 'Choose a direction in $C_7 \\times C_7$. Eight lines cover everything, sharing only $0$.' },
    ],
    controls: [slider('k', 'line', 1, 8, 1, 3)], fade: [5],
    draw(g, at, v) {
      const end = at(6) > 0, tie = at(5) * (end ? 0 : 1), p = end ? 7 : tie ? 4 : 5, s = 176 / p, x0 = 26, y0 = 14, C = (x, y) => [x0 + s * (x + 0.5), y0 + s * (p - 0.5 - y)], line = (x, y) => (x === 0 && y === 0 ? -1 : x === 0 ? p : mod(y * range(p).find((t) => (t * x) % p === 1), p)); hud(g);
      range(p, (x) => range(p, (y) => { let c = 'soft', r = 4, o = at(0); if (tie) { if (mod(x - y, 2) === 0) { c = x % 2 ? 'yellow' : 'blue'; r = 9; } } else { const l = line(x, y); if (end) { if (l < 0) { c = 'ink'; r = 7; } else { c = HUES[l % 8]; r = l === v.k - 1 ? 9 : 5; o = l === v.k - 1 ? 1 : 0.5; } } else if (l < 0) { c = 'ink'; r = 7; } else if (at(1) && l === 1) { c = 'yellow'; r = 8; } else if (at(2)) { const t = clamp(at(2) * 7 - l); c = t > 0 ? HUES[l] : 'soft'; r = 4 + 4 * t; } } g.dot(C(x, y), { c, r, o }); })); g.rect(x0, y0, s * p, s * p, { c: 'faint', w: 1.5, o: at(0) });
      const X = 232, W = { align: 'left', size: 14 }; if (!tie && !end) { math(g, '\\{(x, x)\\}', X, 40, { ...W, c: 'yellow', o: at(1) }); math(g, '6\\text{ lines},\\ 4\\text{ points each}', X, 72, { ...W, o: at(2) }); math(g, '\\tfrac{25 - 1}{5 - 1} = 6', X, 104, { ...W, c: 'green', o: at(3), size: 16 }); rowC(g, 0, 'C_p \\times C_p:\\ p + 1\\text{ subgroups of order }p', at(3), 'green'); rowC(g, 1, 'A/A_0 \\cong B/B_0\\text{ ties the two sides}', at(4), 'ink'); } if (tie) { math(g, '|D| = 8', X, 50, { ...W, o: tie }); math(g, 'x \\equiv y \\pmod 2', X, 80, { ...W, c: 'yellow', o: tie }); rowC(g, 0, 'C_4/2C_4 \\cong C_2 \\cong C_4/2C_4', tie, 'yellow'); } if (end) { rowC(g, 0, v.k === 8 ? 'x = 0' : v.k === 1 ? 'y = 0' : `y = ${v.k === 2 ? '' : v.k - 1}x \\pmod 7`, 1, HUES[(v.k - 1) % 8], 18); rowC(g, 1, '8 \\cdot 6 + 1 = 49', 1, 'ink'); }
    },
  },
  3.11: {
    title: 'Let the group shuffle its slices',
    beats: [
      { say: 'A subgroup $H$ that is not normal still has slices. Here are the four slices of $H = \\{e, s\\}$ in $D_4$.' },
      { say: 'Multiply on the left by $r$. Every slice $aH$ goes to the slice $raH$. So each $g$ in $G$ shuffles the slices.' },
      { say: 'Doing $g$ after $h$ is doing $gh$. So this is a homomorphism from $G$ to $S_n$, where $n = [G:H]$ is the number of slices.' },
      { say: 'What is in its kernel $N$? Such a $g$ keeps every slice, in particular $H$ itself: $gH = H$. So $N \\le H$, and $N$ is normal.' },
      { say: '$G/N$ sits inside $S_n$. So every subgroup of index $n$ contains a normal subgroup of $G$ of index at most $n!$.' },
      { say: 'Now let $n = p$ be the smallest prime dividing $|G|$. $|G/N|$ divides $p!$ and divides $|G|$, so it has no prime below $p$ and only one $p$: it is $p$. So $N = H$, and $H$ is normal.' },
      { say: 'Choose $g$ in $D_4$. Its shuffle of the four slices is written below. Which $g$ shuffle nothing?' },
    ],
    controls: [slider('g', '$g$', 0, 7, 1, 5, (x) => ['e', 'r', 'r²', 'r³', 's', 'rs', 'r²s', 'r³s'][x])],
    draw(g, at, v) {
      const end = at(6) > 0, H = [0, 4], cs = cosets(D4, H), a = end ? v.g : 1, X = range(4, (i) => [70 + 87 * i, 62]), to = cs.map((c) => cs.findIndex((d) => d.includes(D4[a][c[0]]))), nm = ['H', 'rH', 'r^2H', 'r^3H']; hud(g);
      cs.forEach((c, i) => { g.rect(X[i][0] - 36, 26, 72, 72, { c: HUES[i], fill: 0.18, o: at(0) }); c.forEach((x, j) => node(g, N4[x], [X[i][0], 46 + 32 * j], { r: 14, c: HUES[i], o: at(0), size: 12 })); math(g, nm[i], X[i][0], 13, { size: 14, c: HUES[i], o: at(0) }); }); const t = end ? 1 : at(1); to.forEach((j, i) => { if (j === i) { if (t) g.dot([X[i][0], 116], { c: HUES[i], r: 5, o: t }); return; } link(g, [X[i][0] + 8, 104], [X[j][0] - 8, 104], { bend: (j > i ? -1 : 1) * (12 + 14 * Math.abs(i - j)) * (j > i ? 1 : 1), gap: 4, c: HUES[i], upto: t, o: t }); });
      if (end) { rowC(g, 0, `${N4[a]}\\text{ gives }${cyc(to)}\\text{ on slices }1\\text{ to }4`, 1, 'yellow'); rowC(g, 1, to.every((j, i) => j === i) ? '\\text{nothing moves: in the kernel}' : '\\text{not in the kernel}', 1, 'ink'); }
      else { row(g, 0, 'G \\to S_4,\\quad g \\mapsto (aH \\mapsto gaH)', at(2)); row(g, 1, 'N = \\ker \\le H,\\quad |G/N| \\text{ divides } n!', at(3) ? Math.max(at(3) * 0.999, 0) : 0, 'green'); row(g, 2, 'n = p\\text{ smallest prime} \\Rightarrow |G/N| = p,\\ N = H', at(5), 'yellow'); if (at(4)) word(g, `[G:N] ≤ 4! = 24`, 384, 200, { align: 'right', c: 'soft', o: at(4) }); }
    },
  },
};
const whole = (x) => String(x).replace('-', '−'); void clamp; void cyclic; void mix; void span; void twoRings;
