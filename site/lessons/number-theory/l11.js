// Chapter 11, first part: p-adic size, isosceles triangles, all absolute values, digits, the p-adic integers, Hensel's lemma, squares, series.
import { boxes, chooser, clamp, factor, gcd, hud, inv, math, mod, notes, pt, range, slider, vis, vp } from './lib.js';
export const HUE = ['yellow', 'blue', 'pink', 'green', 'red', 'ink', 'soft'], PS = [2, 3, 5, 7];
/** Place of the residue a mod p^k in the tree whose branches are the digits. */
export const spot = (p, a, k, { x0 = 16, x1 = 384, y0 = 16, dy = 46 } = {}) => { let t = 0, w = 1; for (let i = 0; i < k; i++) { w /= p; t += w * mod(Math.floor(a / p ** i), p); } return [x0 + (t + w / 2) * (x1 - x0), y0 + dy * k]; };
/** The tree of remainders. go = how many levels are out; look(a, k) may give c, w, o, r. */
export const tree = (g, p, d, { o = 1, go = 9, look = () => ({}), label = true, size = 14, ...at } = {}) => { hud(g); if (o <= 0) return; for (let k = 1; k <= d; k++) for (let a = 0; a < p ** k; a++) { const q = spot(p, a, k, at), u = spot(p, a % p ** (k - 1), k - 1, at), l = look(a, k) ?? {}, e = o * clamp(go - k + 1) * (l.o ?? 1); g.line([u, q], { c: l.c ?? 'soft', w: l.w ?? 1.4, o: e * 0.9 }); } for (let k = d; k >= 1; k--) for (let a = 0; a < p ** k; a++) { const q = spot(p, a, k, at), l = look(a, k) ?? {}, e = o * clamp(go - k + 1) * (l.o ?? 1); if (label && (k === d || p ** k < 10) && l.name !== '') { const s = l.name ?? String(a), x0 = at.x0 ?? 16, x1 = at.x1 ?? 384, st = k === d && p ** k > 12 && s.length > 1 ? (Math.floor(((q[0] - x0) / (x1 - x0)) * p ** k) % 2) * 12 : 0; g.dot([q[0], q[1] + st], { c: 'back', r: 8.5, o: e }); math(g, s, q[0], q[1] + st + (k === d ? 7 : 0), { size: k === d ? size : 16, c: l.c ?? 'ink', o: e }); } else g.dot(q, { c: l.c ?? 'soft', r: l.r ?? 3, o: e }); } g.dot(spot(p, 0, 0, at), { c: 'soft', r: 3.5, o }); };
const NZ = range(91, (i) => i - 30).filter((x) => x), on = (x, p) => (a, k) => mod(x, p ** k) === a, sizeT = (p, v) => (v === 0 ? '1' : v > 0 ? `\\tfrac1{${p ** v}}` : `${p ** -v}`);
/** Digits of a / b in base p, lowest first (p does not divide b). */
export const digs = (a, b, p, n) => { const o = []; for (let i = 0; i < n; i++) { const d = mod(a * inv(mod(b, p), p), p); o.push(d); a = (a - d * b) / p; } return o; };

export default {
  11: {
    title: 'Near means divisible',
    beats: [
      { say: 'Sort the whole numbers by their remainders. The first branch is the remainder mod $3$, the next one the remainder mod $9$, then mod $27$. This is a tree, and each number is a way down.' },
      { say: 'Take $1$ and $10$. They share two branches, since their difference $9$ is divisible by $3^2$. The numbers $1$ and $2$ part at once.' },
      { say: 'Now measure closeness by the shared way: the longer, the closer. Let $v_3(x)$ count the factors $3$ in $x$. The size is $|x|_3 = 3^{-v_3(x)}$, and the distance of $x$ and $y$ is $|x - y|_3$.' },
      { say: 'So $1, 3, 9, 27, 81, \\dots$ tends to $0$. High powers of $3$ are small, and $28$ is close to $1$.' },
      { say: 'Fractions have a size too: $v_3\\left(\\frac59\\right) = -2$, so $\\left|\\frac59\\right|_3 = 9$. And every prime has its own size: $|27|_3 = \\frac1{27}$, but $|27|_5 = 1$.' },
      { say: 'Choose two numbers. The ways in the tree show their distance.' },
    ],
    controls: [slider('x', '$x$', 0, 26, 1, 4), slider('y', '$y$', 0, 26, 1, 22)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, [x, y] = end ? [v.x, v.y] : [1, 10], dim = end ? 1 : 1 - 0.92 * vis(at, 3, 5), show = end || at(1) > 0, A = on(x, 3), B = on(y, 3), C = on(2, 3), z = at(3); tree(g, 3, 3, { size: 12, o: dim, go: at(0) * 4, look: (a, k) => { const u = A(a, k), w = B(a, k); if (z > 0 && !end) return on(0, 3)(a, k) ? { c: 'yellow', w: 4 } : {}; return !show ? {} : u && w ? { c: 'green', w: 4 } : u ? { c: 'yellow', w: 3 } : w ? { c: 'pink', w: 3 } : !end && at(2) <= 0 && C(a, k) ? { c: 'blue', w: 2.4 } : {}; } });
      if (end) { const d = x - y, k = d ? vp(d, 3) : 0; math(g, d ? `|${x} - ${y}|_3 = |${d}|_3 = ${sizeT(3, k)}` : `|${x} - ${y}|_3 = 0`, 200, 226, { size: 22, c: 'green' }); return; }
      const s = vis(at, 3, 4); if (s > 0) { g.line([[40, 100], [360, 100]], { c: 'soft', w: 1.6, o: s }); range(5).forEach((i) => { const X = 40 + 300 / 3 ** i, o = s * clamp(at(3) * 7 - i); g.dot([X, 100], { c: 'yellow', r: 7 - i, o }); if (i < 3) math(g, String(3 ** i), X, 76, { size: 18, c: 'yellow', o }); }); g.dot([40, 100], { c: 'red', r: 5, o: s }); math(g, '0', 34, 122, { size: 18, c: 'red', o: s }); }
      const f = vis(at, 4, 5); if (f > 0) boxes(g, [['', '3', '5'], ['27', '1/27', '1'], ['5/9', '9', '1/5'], ['15', '1/3', '1/5']], { x: 90, y: 44, w: 74, h: 34, size: 18, o: f, look: (i, j) => ({ o: clamp(at(4) * 6 - i - j / 2), c: i === 0 || j === 0 ? 'soft' : 'yellow', fill: i === 0 || j === 0 ? 0 : 0.25 }) });
      notes(g, at, [[1, '10 - 1 = 9 = 3^2', 'green', 2, 0], [2, '|10 - 1|_3 = \\tfrac19,\\quad |2 - 1|_3 = 1', 'green', 3, 0], [3, '|3^k|_3 = 3^{-k} \\to 0', 'yellow', 4, 0], [4, '|x|_p = p^{-v_p(x)}', 'yellow', undefined, 0]], { y: 226, size: 21 });
    },
  },
  11.1: {
    title: 'Every triangle has two equal sides',
    beats: [
      { say: 'If $p^k$ divides $x$ and $y$, it divides $x + y$. So $|x + y|_p \\le \\max(|x|_p, |y|_p)$. This is much stronger than the usual triangle inequality.' },
      { say: 'If the two sizes are different, the larger one wins: $|x + y|_p$ is equal to it. For $9$ divides $9$ but not $3$, and so not $9 + 3$ either.' },
      { say: 'Take three points of the tree. The two that meet last are equally far from the third. So in each triangle the two longest sides are equal.' },
      { say: 'A ball is everything below one branching. So each point of a ball is a centre of it. And two balls are either nested or have no common point.' },
      { say: 'One cannot leave a ball by small steps. The sums $1 + 1 + \\dots + 1$ all have size at most $1$. So whole numbers never become large.' },
      { say: 'Choose three numbers. The triangle has the $3$-adic distances as sides, on a scale where they can be seen.' },
    ],
    controls: [slider('x', '$x$', 0, 26, 1, 0), slider('y', '$y$', 0, 26, 1, 9), slider('z', '$z$', 0, 26, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, T = end ? [v.x, v.y, v.z] : [1, 10, 5], show = end || (at(2) > 0 && at(3) <= 0), ball = vis(at, 3, 5), cols = ['yellow', 'pink', 'blue']; const small = end || at(2) > 0 && at(3) <= 0, geo = small ? { dy: 34 } : {}; tree(g, 3, 3, { size: 12, ...geo, go: at(0) * 4, look: (a, k) => { if (ball > 0) return a % 3 === 1 ? (k > 1 && a % 9 === 4 ? { c: 'pink', w: 3.4 } : { c: 'yellow', w: 3 }) : { o: 1 - 0.5 * ball }; if (show) { const h = T.map((x) => on(x, 3)(a, k)), n = h.filter(Boolean).length; return n > 1 ? { c: 'green', w: 4 } : n ? { c: cols[h.indexOf(true)], w: 3 } : {}; } if (at(1) > 0 && at(2) <= 0) return [[9, 'yellow'], [3, 'pink'], [12, 'green']].reduce((s, [x, c]) => (on(x, 3)(a, k) ? { c, w: 3.4 } : s), {}); return on(0, 3)(a, k) && k < 3 ? { c: 'yellow', w: 3.4 } : {}; } });
      if (show) { const L = { 0: 0, 1: 90, 2: 60, 3: 38 }, dd = (a, b) => (a === b ? 0 : L[1 + Math.min(2, vp(a - b, 3))]), [a, b, c] = [dd(T[0], T[1]), dd(T[1], T[2]), dd(T[0], T[2])], o = end ? 1 : at(2), A = [130, 268], B = [130 + a, 268]; let C = [130, 268]; if (a > 0) { const x = (c * c - b * b + a * a) / (2 * a), h = Math.sqrt(Math.max(0, c * c - x * x)); C = [130 + x, 268 - h]; } else C = [130, 268 - c]; [[A, B], [B, C], [A, C]].forEach((l) => g.line(l, { c: 'ink', w: 2, o })); [A, B, C].forEach((q, i) => g.dot(q, { c: cols[i], r: 6, o })); const f = (i, j) => (T[i] === T[j] ? '0' : sizeT(3, Math.min(2, vp(T[i] - T[j], 3)))); math(g, `${f(0, 1)},\\ ${f(0, 2)},\\ ${f(1, 2)}`, 300, 216, { size: 22, c: 'green', o }); math(g, '\\text{two are equal}', 300, 250, { size: 17, c: 'soft', o }); return; }
      const w = at(4); if (w > 0) range(9).forEach((i) => { const q = [40 + 40 * i, 264]; g.dot(q, { c: 'yellow', r: 5, o: clamp(w * 10 - i) }); if (i) g.arrow([q[0] - 33, 264], [q[0] - 7, 264], { c: 'pink', w: 2, o: clamp(w * 10 - i) }); });
      notes(g, at, [[0, '|x + y|_p \\le \\max(|x|_p, |y|_p)', 'yellow', 1, 0], [1, '|9 + 3|_3 = |3|_3 = \\tfrac13', 'green', 2, 0], [3, '\\{x : |x - 1|_3 \\le \\tfrac13\\} \\text{ and a ball inside it}', 'yellow', 4, 0], [4, '|1 + 1 + \\dots + 1|_p \\le 1', 'yellow', undefined, 0]], { y: 228, size: 20 });
    },
  },
  11.2: {
    title: 'All ways to measure size',
    beats: [
      { say: 'A size on the fractions should satisfy $|xy| = |x| \\cdot |y|$ and $|x + y| \\le |x| + |y|$, and only $0$ has size $0$. The usual size is one, and each prime gives one. Are there others?' },
      { say: 'First case: some whole number is larger than $1$. Then write other numbers in this base and compare. It follows that $|n| = n^s$ with one fixed $s$: the usual size, only stretched.' },
      { say: 'Second case: no whole number is larger than $1$. If not all are $1$, some prime $p$ has $|p| < 1$. Could a second prime $q$ have $|q| < 1$ as well?' },
      { say: 'No: $p^k$ and $q^k$ are coprime, so $1 = up^k + vq^k$. For large $k$ both terms are tiny, but their sum is $1$. So only one prime is small, and $|n| = |p|^{v_p(n)}$.' },
      { say: 'This is Ostrowski\'s theorem. The sizes belong together: for each fraction $x \\ne 0$ the product of the usual size and all $|x|_p$ is $1$.' },
      { say: 'Choose $x = \\frac ab$. The bars show the logarithms of its sizes. Upwards and downwards they cancel.' },
    ],
    controls: [slider('a', '$a$', 1, 60, 1, 12), slider('b', '$b$', 1, 60, 1, 5)],
    draw(g, at, v) {
      hud(g); const c1 = vis(at, 0, 2), P = (n, s = 1) => [50 + 92 * Math.log(n), 180 - s * 44 * Math.log(n)]; if (c1 > 0) { g.line([[50, 180], [360, 180]], { c: 'soft', w: 1.5, o: c1 }); g.line([[50, 186], [50, 20]], { c: 'soft', w: 1.5, o: c1 }); range(24, (i) => i + 1).forEach((n) => { const q = P(n, 1); g.dot(q, { c: 'blue', r: 4, o: c1 * clamp(at(0) * 26 - n) }); if ([1, 2, 3, 5, 10, 20].includes(n)) math(g, String(n), q[0], 196, { size: 15, o: c1 }); }); const z = at(1); if (z > 0) [0.5, 0.75, 1].forEach((s, i) => g.line([P(1), P(25, s)], { c: 'yellow', w: 2, o: c1 * z * (i < 2 ? 0.7 : 1), upto: z })); math(g, '\\log |n|', 78, 18, { size: 16, o: c1 }); math(g, '\\log n', 366, 164, { size: 16, o: c1 }); }
      const c2 = vis(at, 2, 4); if (c2 > 0) { const t = at(3) > 0 ? at(3) : 0, H = 130, h1 = H * (0.72 - 0.62 * t), h2 = H * (0.6 - 0.54 * t); [[80, h1, t > 0 ? 'up^k' : 'p', 'pink'], [170, h2, t > 0 ? 'vq^k' : 'q', 'blue'], [300, H, '1', 'yellow']].forEach(([x, h, s, c]) => { g.rect(x - 24, 180 - h, 48, h, { c, fill: 0.45, w: 1.8, o: c2 }); math(g, s, x, 198, { size: 19, c, o: c2 }); }); if (t > 0) { math(g, '+', 125, 198, { size: 20, o: c2 }); math(g, '=\\ ?', 236, 198, { size: 20, c: 'red', o: c2 }); } }
      const e = at(4); if (e > 0) { const end = at(5) > 0, d = end ? gcd(v.a, v.b) : 1, a = end ? v.a / d : 12, b = end ? v.b / d : 5, pr = [...new Set([...factor(a), ...factor(b)].map((f) => f[0]))].sort((x, y) => x - y), L = [['\\infty', Math.log(a / b)], ...pr.map((p) => [String(p), -(vp(a, p) - vp(b, p)) * Math.log(p)])], m = Math.max(1, ...L.map((t) => Math.abs(t[1]))), w = 300 / L.length; g.line([[40, 110], [360, 110]], { c: 'soft', w: 1.5, o: e }); L.forEach(([s, h], i) => { const x = 50 + w * (i + 0.5), y = (h / m) * 68; g.rect(x - 18, y > 0 ? 110 - y : 110, 36, Math.max(1.5, Math.abs(y)), { c: i ? 'blue' : 'yellow', fill: 0.5, w: 1.6, o: e * clamp(e * (L.length + 1) - i) }); math(g, s, x, 200, { size: 19, c: i ? 'blue' : 'yellow', o: e }); }); if (end) { math(g, `x = ${b === 1 ? a : `\\tfrac{${a}}{${b}}`}:\\quad ${[b === 1 ? `${a}` : `\\tfrac{${a}}{${b}}`, ...pr.map((p) => sizeT(p, vp(a, p) - vp(b, p)))].join(' \\cdot ')} = 1`, 200, 244, { size: L.length > 5 ? 17 : 21, c: 'yellow' }); return; } }
      notes(g, at, [[0, '|xy| = |x| \\cdot |y|,\\quad |x + y| \\le |x| + |y|', 'ink', 1, 0], [1, '|n| = n^s', 'yellow', 2, 0], [2, '|p| < 1 \\text{ and } |q| < 1\\ ?', 'red', 3, 0], [3, '1 \\le |u| \\cdot |p|^k + |v| \\cdot |q|^k \\to 0', 'red', 4, 0], [4, '|x| \\cdot \\prod_p |x|_p = 1', 'yellow', undefined, 0]], { y: 240, size: 21 });
    }, fade: [4],
  },
  11.3: {
    title: 'Digits that never end on the left',
    beats: [
      { say: 'In base $2$ look at $1, 3, 7, 15, 31, \\dots$: always one more digit $1$. Neighbours agree in more and more last digits. So $2$-adically they come closer together. Where do they go?' },
      { say: 'Add $1$ to $\\dots1111$. Each place gives $0$ and carries $1$. The carry runs on forever, and every place becomes $0$. So $\\dots1111 = -1$.' },
      { say: 'No nonsense at all: $2^k - 1$ differs from $-1$ by $2^k$, and this is small. It is the geometric series $1 + 2 + 4 + \\dots = \\frac1{1 - 2}$.' },
      { say: 'Fractions work as well. For $\\frac13$ in base $5$: the last digit $d$ has $3d \\equiv 1$ mod $5$, so $d = 2$. Subtract, divide by $5$, go on. The result is $\\dots1313132$.' },
      { say: 'A $p$-adic number has endlessly many digits to the left and finitely many to the right of the point. The ones to the right are negative powers of $p$, the large parts.' },
      { say: 'Choose $p$ and $\\frac ab$. If the denominator contains $p$, digits stand after the point.' },
    ],
    controls: [chooser('p', '$p$', PS, 1), slider('a', '$a$', -12, 12, 1, 2), slider('b', '$b$', 1, 12, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const p = PS[Math.round(v.p)], d = gcd(Math.abs(v.a), v.b) || 1, a = v.a / d, b0 = v.b / d, k = vp(b0, p), b = b0 / p ** k, D = digs(a, b, p, 10 + k), txt = D.slice(k).reverse(); boxes(g, [txt.map(String)], { x: 54, y: 80, w: 28, h: 40, size: 22, look: (_, j) => ({ c: HUE[txt[j] % 7], fill: 0.35 }) }); math(g, '\\cdots', 36, 100, { size: 24 }); if (k) { g.dot([339, 116], { c: 'ink', r: 3 }); boxes(g, [D.slice(0, k).reverse().map(String)], { x: 344, y: 80, w: 28 / Math.max(1, k * 0.7), h: 40, size: k > 2 ? 14 : 20, look: () => ({ c: 'red', fill: 0.35 }) }); } math(g, `${b0 === 1 ? a : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b0}}`} \\text{ in base } ${p}`, 200, 176, { size: 24, c: 'yellow' }); math(g, `|x|_{${p}} = ${a ? sizeT(p, vp(a, p) - k) : 0}`, 200, 222, { size: 20 }); return; }
      const A = vis(at, 0, 2); if (A > 0) { const add = at(1), n = 9; range(n).forEach((i) => { const x = 330 - 34 * i, o = A * clamp(at(0) * 10 - i), z = clamp(add * 11 - i - 1); boxes(g, [['1']], { x, y: 56, w: 32, h: 34, size: 20, o, look: () => ({ c: 'yellow', fill: 0.35 }) }); if (add > 0) { boxes(g, [['0']], { x, y: 136, w: 32, h: 34, size: 20, o: A * z, look: () => ({ c: 'green', fill: 0.35 }) }); g.text('1', [x + 16, 38], { size: 15, c: 'red', o: A * clamp(add * 11 - i) * (i ? 1 : 0) }); } }); if (add > 0) { math(g, '+\\ 1', 350, 110, { size: 20, o: A * add }); g.line([[50, 126], [368, 126]], { c: 'soft', w: 1.5, o: A * add }); } math(g, '\\cdots', 40, 73, { size: 24, o: A * at(0) }); }
      const B = vis(at, 2, 3); if (B > 0) { const X = (k) => 330 - 270 / 2 ** k; g.line([[40, 100], [360, 100]], { c: 'soft', w: 1.5, o: B }); g.dot([330, 100], { c: 'red', r: 6, o: B }); math(g, '-1', 334, 126, { size: 20, c: 'red', o: B }); range(6).forEach((k) => { const o = B * clamp(at(2) * 7 - k); g.dot([X(k), 100], { c: 'yellow', r: 6 - k * 0.7, o }); if (k < 4) math(g, String(2 ** (k + 1) - 1), X(k), 76, { size: 18, c: 'yellow', o }); }); }
      const C = vis(at, 3, 4); if (C > 0) { const D = digs(1, 3, 5, 9); D.forEach((d, i) => boxes(g, [[String(d)]], { x: 330 - 34 * i, y: 70, w: 32, h: 40, size: 22, o: C * clamp(at(3) * 10 - i), look: () => ({ c: i ? (d === 3 ? 'blue' : 'yellow') : 'pink', fill: 0.35 }) })); math(g, '\\cdots', 40, 90, { size: 24, o: C }); math(g, '\\tfrac13 - 2 = 5 \\cdot \\left(-\\tfrac13\\right)', 200, 156, { size: 20, o: C * at(3) }); }
      const E = vis(at, 4, 5); if (E > 0) range(10).forEach((i) => { const k = i - 2, x = 330 - 32 * i - (k >= 0 ? 10 : 0), h = 104 * 0.62 ** i, o = E * clamp(at(4) * 11 - i); g.rect(x, 170 - h, 28, h, { c: k < 0 ? 'red' : 'blue', fill: 0.45, w: 1.4, o }); math(g, k ? (k === 1 ? 'p' : `p^{${k}}`) : '1', x + 14, 188, { size: 15, c: k < 0 ? 'red' : 'ink', o }); });
      notes(g, at, [[0, '1, 3, 7, 15, 31, \\dots', 'yellow', 1, 0], [1, '\\dots1111_2 + 1 = 0', 'green', 2, 0], [2, '1 + 2 + 4 + 8 + \\dots = -1', 'yellow', 3, 0], [3, '\\tfrac13 = \\dots1313132_5', 'yellow', 4, 0], [4, '\\dots a_2a_1a_0.a_{-1}a_{-2}', 'yellow', undefined, 0]], { y: 224, size: 22 });
    }, fade: [2],
  },
  11.4: {
    title: 'The p-adic integers',
    beats: [
      { say: 'Follow a way down the tree and never stop. That is a $p$-adic integer: a list of remainders mod $p$, mod $p^2$, mod $p^3$ and so on, each one fitting to the one before.' },
      { say: 'Add and multiply the lists place by place. So they form a ring $\\mathbb Z_p$. The whole numbers sit inside it, as near as we like to every way.' },
      { say: 'Nothing is missing. If a sequence comes closer and closer together, its first digits stop changing one after the other. The digits that stay form the limit.' },
      { say: 'Any endless sequence in $\\mathbb Z_p$ has a part that converges: at each branching one branch contains infinitely many terms. Follow it. So $\\mathbb Z_p$ is compact.' },
      { say: 'A number with last digit $\\ne 0$ has an inverse in $\\mathbb Z_p$. So every $x \\ne 0$ is $p^k$ times such a unit, and allowing all whole $k$ gives the field $\\mathbb Q_p$.' },
      { say: 'Ordinary fractions are the ways that repeat in the end. All others are new, such as $\\sqrt{-2}$ in $\\mathbb Z_3$.' },
      { say: 'Choose the first digits and read the remainders mod $3$, $9$, $27$.' },
    ],
    controls: [slider('a', '$a_0$', 0, 2, 1, 1), slider('b', '$a_1$', 0, 2, 1, 1), slider('c', '$a_2$', 0, 2, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, x = end ? v.a + 3 * v.b + 9 * v.c : at(5) > 0 ? 22 : 14, comp = vis(at, 3, 4), un = vis(at, 4, 5); tree(g, 3, 3, { size: 12, go: 9, look: (a, k) => { const hit = on(x, 3)(a, k); if (un > 0) return a % 3 ? { c: 'green', w: 2 } : { c: 'red', w: a ? 1.5 : 1.5, o: 0.7 }; return hit && (end || at(0) * 4 > k - 0.5) ? { c: 'yellow', w: 4 } : {}; } });
      if (comp > 0) range(40).forEach((i) => { const a = i % 3 === 0 ? 14 : (i * 7 + 2) % 27, q = spot(3, a, 3); g.dot([q[0] + ((i * 5) % 7) - 3, q[1] + 22 + (i % 5) * 4], { c: a === 14 ? 'yellow' : 'pink', r: 2.4, o: comp * clamp(at(3) * 44 - i) }); });
      const s = vis(at, 2, 3); if (s > 0) range(4).forEach((i) => { const n = [5, 14, 41, 122][i], d = digs(n, 1, 3, 5).reverse(); boxes(g, [d.map(String)], { x: 24 + 92 * i, y: 200, w: 16, h: 24, size: 14, o: s * clamp(at(2) * 5 - i), look: (_, j) => ({ c: 4 - j <= i ? 'green' : 'soft', fill: 4 - j <= i ? 0.4 : 0 }) }); });
      if (end) { math(g, `x \\equiv ${x % 3}\\ (3),\\quad ${x % 9}\\ (9),\\quad ${x}\\ (27)`, 200, 224, { size: 22, c: 'yellow' }); math(g, `x = ${v.a} + ${v.b} \\cdot 3 + ${v.c} \\cdot 9 + \\dots`, 200, 262, { size: 19 }); return; }
      notes(g, at, [[0, 'x_1,\\ x_2,\\ x_3, \\dots \\quad x_{n+1} \\equiv x_n \\pmod{p^n}', 'yellow', 1, 0], [1, '(x + y)_n = x_n + y_n,\\quad (xy)_n = x_ny_n', 'yellow', 2, 0], [2, '\\text{the last digits stay}', 'green', 3, 1], [3, '\\text{one branch has infinitely many}', 'yellow', 4, 1.1], [4, 'x = p^ku,\\quad u \\text{ a unit}', 'green', 5, 0], [5, '\\sqrt{-2} = \\dots 211_3:\\quad 22^2 \\equiv -2 \\pmod{27}', 'yellow', undefined, 0]], { y: 226, size: 20 });
    },
  },
  11.5: {
    title: 'Hensel’s lemma',
    beats: [
      { say: 'Is there a root of $2$ in $\\mathbb Z_7$? Mod $7$ there is: $3^2 = 9 \\equiv 2$. Try to go deeper: which $3 + 7t$ has a square $\\equiv 2$ mod $49$?' },
      { say: '$(3 + 7t)^2 \\equiv 9 + 42t$. This is $\\equiv 2$ mod $49$ if $1 + 6t \\equiv 0$ mod $7$. A linear equation, with the one solution $t = 1$. So $10^2 = 100 \\equiv 2$.' },
      { say: 'It goes on like this forever: at each level exactly one branch survives. The way down is $\\sqrt2 = \\dots 213_7$. Below $4$ runs the other root, $-\\sqrt2$.' },
      { say: 'For a polynomial $f$ the step is Newton\'s: $a \\mapsto a - \\frac{f(a)}{f\'(a)}$. If $f\'(a)$ is not divisible by $p$, the number of correct digits doubles each time.' },
      { say: 'Not every root mod $p$ can be lifted. $0^2 \\equiv 3$ mod $3$, but no square is $\\equiv 3$ mod $9$. There $f\'(0) = 0$, and the way ends.' },
      { say: 'The exact condition is $|f(a)|_p < |f\'(a)|_p^2$. Then there is exactly one root nearer to $a$ than $|f\'(a)|_p$. So $x^2 = 17$ can be solved in $\\mathbb Z_2$: at $a = 1$ we have $\\frac1{16} < \\frac14$.' },
      { say: 'Choose $d$. Marked are all solutions of $x^2 \\equiv d$ mod $3$, mod $9$, mod $27$.' },
    ],
    controls: [slider('d', '$d$', -13, 13, 1, 7)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, bad = vis(at, 4, 5); if (end || bad > 0) { const d = end ? v.d : 3; tree(g, 3, 3, { size: 12, o: end ? 1 : bad, look: (a, k) => (mod(a * a - d, 3 ** k) === 0 ? { c: 'yellow', w: 4 } : { o: 0.6 }) }); if (end) { const n = [1, 2, 3].map((k) => range(3 ** k).filter((a) => mod(a * a - d, 3 ** k) === 0).length); math(g, `x^2 \\equiv ${d}:\\quad ${n.join(',\\ ')} \\text{ solutions}`, 200, 230, { size: 22, c: 'yellow' }); return; } }
      const a = vis(at, 0, 3); if (a > 0) { const T = { y0: 22, dy: 62 }, p0 = spot(7, 0, 0, T); range(7).forEach((i) => { const q = spot(7, i, 1, T), ok = i === 3 || (i === 4 && at(2) > 0); g.line([p0, q], { c: ok ? 'yellow' : 'soft', w: ok ? 4 : 1.4, o: a }); range(7).forEach((j) => { const n = i + 7 * j, u = spot(7, n, 2, T), k2 = n === 10 || (n === 39 && at(2) > 0), o = a * (i === 3 || i === 4 ? clamp(at(0) * 3 - 1) : 0.35), hot = k2 && at(1) > 0; g.line([q, u], { c: hot ? 'yellow' : 'soft', w: hot ? 4 : 1.2, o }); if (at(2) > 0 && k2) range(7).forEach((l) => { const w = [u[0] + (l - 3) * 9, u[1] + 40], h = (n === 10 && l === 2) || (n === 39 && l === 4); g.line([u, w], { c: h ? 'yellow' : 'soft', w: h ? 4 : 1.2, o: a * at(2) }); }); g.dot(u, { c: hot ? 'yellow' : 'soft', r: hot ? 5 : 2, o }); }); g.dot(q, { c: 'back', r: 10, o: a }); math(g, String(i), q[0], q[1], { size: 18, c: ok ? 'yellow' : 'ink', o: a }); }); if (at(1) > 0 && at(2) <= 0) { const u = spot(7, 10, 2, T); math(g, '10', u[0], u[1] + 18, { size: 18, c: 'yellow', o: at(1) }); } }
      const n = vis(at, 3, 4); if (n > 0) range(4).forEach((i) => { const k = [1, 2, 4, 8][i], o = n * clamp(at(3) * 5 - i); boxes(g, [range(9, (j) => (8 - j < k ? String([3, 1, 2, 6, 1, 2, 1, 2, 4][8 - j]) : '?'))], { x: 72, y: 30 + 42 * i, w: 29, h: 34, size: 19, o, look: (_, j) => ({ c: 8 - j < k ? 'yellow' : 'faint', fill: 8 - j < k ? 0.35 : 0 }) }); });
      const c = vis(at, 5, 6); if (c > 0) { g.circle([200, 110], 86, { c: 'blue', w: 2, o: c }); g.circle([200, 110], 40, { c: 'yellow', w: 2, o: c, fill: 0.15 }); g.dot([200, 110], { c: 'ink', r: 5, o: c }); math(g, 'a = 1', 200, 90, { size: 17, o: c }); const t = at(5); g.dot([200 + 24 * t, 110 + 16 * t], { c: 'yellow', r: 6, o: c }); math(g, '\\text{root}', 262, 126, { size: 15, c: 'yellow', o: c * t }); math(g, '|f\'(a)|_2 = \\tfrac12', 330, 50, { size: 17, c: 'blue', o: c }); }
      notes(g, at, [[0, '3^2 \\equiv 2 \\pmod 7', 'yellow', 1, 0], [1, '1 + 6t \\equiv 0 \\pmod 7', 'yellow', 2, 0], [2, '\\sqrt2 = \\dots213_7,\\quad 108^2 \\equiv 2 \\pmod{343}', 'yellow', 3, 0.3], [3, 'a - \\tfrac{f(a)}{f\'(a)}:\\ 1, 2, 4, 8 \\text{ digits}', 'yellow', 4, 0], [4, 'x^2 = 3 \\text{ has no root in } \\mathbb Z_3', 'red', 5, 0], [5, '|f(a)|_p < |f\'(a)|_p^2', 'yellow', undefined, 0]], { y: 228, size: 21 });
    },
  },
  11.6: {
    title: 'Squares and roots of unity',
    beats: [
      { say: 'Let $p$ be odd. By Hensel a unit of $\\mathbb Z_p$ is a square exactly if its last digit is a square mod $p$. For $p = 7$ these digits are $1, 2, 4$.' },
      { say: 'Write $x = p^ku$. Then $x$ is a square if $k$ is even and $u$ is a square. So up to squares there are only four kinds of numbers: a table with two rows and two columns.' },
      { say: 'For $p = 2$ a unit is a square exactly if it is $\\equiv 1$ mod $8$. The odd remainders $1, 3, 5, 7$ and a factor $1$ or $2$ give eight kinds.' },
      { say: 'In the same way $x^{p-1} = 1$ has $p - 1$ solutions in $\\mathbb Z_p$, one above each remainder $\\ne 0$. For $p = 5$ there is a number $i = \\dots 212_5$ with $i^2 = -1$.' },
      { say: 'So $\\mathbb Q_p$ has no order like the real numbers: some negative whole number is always a square, such as $-7$ in $\\mathbb Q_2$.' },
      { say: 'Choose $p$ and $x$. The marked box is its kind.' },
    ],
    controls: [chooser('p', '$p$', PS, 3), chooser('x', '$x$', NZ, NZ.indexOf(14))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const p = PS[Math.round(v.p)], x = NZ[Math.round(v.x)], k = vp(x, p), u = x / p ** k, sq = p === 2 ? mod(u, 8) : range(p - 1, (i) => i + 1).some((i) => mod(i * i - u, p) === 0) ? 0 : 1, C = p === 2 ? [1, 3, 5, 7] : [0, 1], w = p === 2 ? 60 : 90, x0 = 200 - (w * C.length) / 2; boxes(g, [0, 1].map((e) => C.map((c) => (p === 2 ? `${e ? '2 · ' : ''}${c}` : ['square', 'no square'][c]))), { x: x0, y: 60, w, h: 46, size: p === 2 ? 19 : 14, look: (i, j) => { const hit = i === k % 2 && C[j] === sq; return { c: hit ? 'yellow' : 'soft', fill: hit ? 0.5 : 0.08, w: hit ? 2.6 : 1.2 }; } }); math(g, 'k \\text{ even}', x0 - 40, 83, { size: 16 }); math(g, 'k \\text{ odd}', x0 - 40, 129, { size: 16 }); math(g, `${k ? `${x} = ${p}${k > 1 ? `^${k}` : ''} \\cdot ${u < 0 ? `(${u})` : u}` : `x = ${x}`},\\quad u \\equiv ${mod(u, p === 2 ? 8 : p)} \\pmod{${p === 2 ? 8 : p}}`, 200, 190, { size: 19 }); const yes = k % 2 === 0 && (p === 2 ? sq === 1 : sq === 0); math(g, yes ? `${x} \\text{ is a square in } \\mathbb Q_{${p}}` : `${x} \\text{ is no square in } \\mathbb Q_{${p}}`, 200, 230, { size: 20, c: yes ? 'green' : 'red' }); return; }
      const a = vis(at, 0, 1); if (a > 0) range(6, (i) => i + 1).forEach((i) => { const q = pt([200, 104], 74, 90 - 60 * (i - 1)), s = [1, 2, 4].includes(i), t = at(0); g.dot(q, { c: s ? 'yellow' : 'soft', r: 17, o: a * 0.5 * clamp(t * 8 - i) }); math(g, String(i), q[0], q[1], { size: 20, o: a * clamp(t * 8 - i) }); const w = pt([200, 104], 74, 90 - 60 * ((i * i) % 7 - 1)); if (i > 1) g.line([[q[0] + (200 - q[0]) * 0.26, q[1] + (104 - q[1]) * 0.26], [w[0] + (200 - w[0]) * 0.3, w[1] + (104 - w[1]) * 0.3]], { c: 'yellow', w: 2, o: a * clamp(t * 8 - i) }); });
      const b = vis(at, 1, 2); if (b > 0) { boxes(g, [['1', '3'], ['7', '21']], { x: 130, y: 50, w: 80, h: 56, size: 24, o: b, look: (i, j) => ({ c: i + j ? 'blue' : 'yellow', fill: 0.35, o: clamp(at(1) * 5 - 2 * i - j) }) }); math(g, 'k \\text{ even}', 84, 78, { size: 17, o: b }); math(g, 'k \\text{ odd}', 84, 134, { size: 17, o: b }); math(g, 'u \\text{ square}', 170, 34, { size: 16, o: b }); math(g, '\\text{not}', 250, 34, { size: 16, o: b }); }
      const c = vis(at, 2, 3); if (c > 0) boxes(g, [['1', '3', '5', '7'], ['2', '6', '10', '14']], { x: 90, y: 56, w: 56, h: 52, size: 22, o: c, look: (i, j) => ({ c: i + j ? 'blue' : 'yellow', fill: 0.35, o: clamp(at(2) * 9 - 4 * i - j) }) });
      const d = vis(at, 3, 4); if (d > 0) { const T = { y0: 20, dy: 78 }; range(5).forEach((i) => { const q = spot(5, i, 1, T), u = [0, 1, 7, 18, 24][i]; g.line([spot(5, 0, 0, T), q], { c: i ? 'yellow' : 'soft', w: i ? 3 : 1.4, o: d }); range(5).forEach((j) => { const e = spot(5, i + 5 * j, 2, T), h = i && i + 5 * j === u; g.line([q, e], { c: h ? 'yellow' : 'soft', w: h ? 3 : 1.2, o: d * clamp(at(3) * 3 - 1) }); if (h) math(g, String(u), e[0], e[1] + 14, { size: 17, c: 'yellow', o: d * at(3) }); }); g.dot(q, { c: 'back', r: 10, o: d }); math(g, String(i), q[0], q[1], { size: 18, c: i ? 'yellow' : 'ink', o: d }); }); }
      const e = vis(at, 4, 5); if (e > 0) { const D = [1, 0, 1, 0, 1, 1, 0, 1]; range(8).forEach((i) => boxes(g, [[String(D[7 - i])]], { x: 330 - 36 * i, y: 70, w: 34, h: 40, size: 22, o: e * clamp(at(4) * 9 - i), look: () => ({ c: 'yellow', fill: 0.35 }) })); math(g, '\\cdots', 58, 90, { size: 24, o: e }); math(g, '181^2 = 2^{15} - 7', 200, 150, { size: 20, o: e * at(4) }); }
      notes(g, at, [[0, '1^2, 2^2, 3^2 \\equiv 1, 4, 2 \\pmod 7', 'yellow', 1, 0], [1, '1,\\ 3,\\ 7,\\ 21', 'yellow', 2, 0], [2, 'u \\equiv 1 \\pmod 8', 'yellow', 3, 0], [3, '7^2 \\equiv 18^2 \\equiv -1 \\pmod{25}', 'yellow', 4, 0], [4, '\\sqrt{-7} \\in \\mathbb Z_2', 'yellow', undefined, 0]], { y: 226, size: 21 });
    },
  },
  11.7: {
    title: 'Series that must converge',
    beats: [
      { say: 'In $\\mathbb Q_p$ a series converges exactly if its terms tend to $0$. Nothing like $1 + \\frac12 + \\frac13 + \\dots$ can happen: many small steps never add up to a large one.' },
      { say: 'So $1 + 2 + 4 + \\dots = -1$ in $\\mathbb Q_2$. And $1 \\cdot 1! + 2 \\cdot 2! + 3 \\cdot 3! + \\dots = -1$ in every $\\mathbb Q_p$, since the first $n$ terms give $(n + 1)! - 1$.' },
      { say: 'The exponential series has $n!$ below the bar, and there $n!$ is small. $v_p(n!)$ is a little less than $\\frac n{p-1}$. So $\\frac{x^n}{n!} \\to 0$ exactly if $v_p(x) > \\frac1{p-1}$.' },
      { say: 'The logarithm $x - \\frac{x^2}2 + \\frac{x^3}3 - \\dots$ of $1 + x$ has only $n$ below the bar. It converges for all $|x|_p < 1$.' },
      { say: 'Not all of analysis survives. Map $\\sum a_ip^i$ to $\\sum a_ip^{2i}$. Then distances are squared, so the derivative is $0$ everywhere. But the map is not constant, not even on small balls.' },
      { say: 'Choose $p$ and $v_p(x)$. The points are $v_p\\left(\\frac{x^n}{n!}\\right)$. The series converges if they rise beyond every bound.' },
    ],
    controls: [chooser('p', '$p$', PS, 1), slider('v', '$v_p(x)$', 0, 2, 0.25, 0.75, (x) => String(x))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, vf = (n, p) => { let s = 0; for (let q = p; q <= n; q *= p) s += Math.floor(n / q); return s; }; const s = vis(at, 0, 1); if (s > 0) { let y = 150, x = 40; const h = [60, 34, 34, 20, 20, 12, 12, 7, 7, 4]; h.forEach((d, i) => { const n = [x + 33, y - (i % 2 ? -d : d) * 0.8]; g.arrow([x, y], n, { c: 'pink', w: 2, o: s * clamp(at(0) * 11 - i) }); [x, y] = n; }); g.rect(30, 82, 346, 86, { c: 'blue', w: 1.6, fill: 0.08, o: s }); }
      const u = vis(at, 1, 2); if (u > 0) boxes(g, [['1', '1'], ['1 + 4', '5'], ['1 + 4 + 18', '23'], ['1 + 4 + 18 + 96', '119'], ['...', '6! - 1']], { x: 60, y: 30, w: 140, h: 33, size: 18, o: u, look: (i, j) => ({ c: j ? 'yellow' : 'soft', fill: j ? 0.3 : 0.06, o: clamp(at(1) * 7 - i - j / 2) }) });
      const plot = (p, w, f, o, col) => { const X = (n) => 40 + 13 * n, Y = (t) => 160 - 11 * t; g.line([[36, 160], [380, 160]], { c: 'soft', w: 1.5, o }); g.line([[40, 206], [40, 20]], { c: 'soft', w: 1.5, o }); range(25).forEach((n) => { const t = n ? f(n) : 0; if (Y(t) > 14 && Y(t) < 212) g.dot([X(n), Y(t)], { c: col, r: 4, o: o * clamp((end ? 9 : at(w)) * 28 - n) }); }); };
      const e = vis(at, 2, 3); if (e > 0) { plot(3, 2, (n) => 0.9 * n - vf(n, 3), e, 'yellow'); plot(3, 2, (n) => 0.5 * n - vf(n, 3) - 0.9 * 0, e, 'red'); }
      const l = vis(at, 3, 4); if (l > 0) plot(3, 3, (n) => 0.5 * n - vp(n, 3), l, 'yellow');
      const d = vis(at, 4, 5); if (d > 0) { tree(g, 2, 3, { x0: 20, x1: 180, y0: 26, dy: 40, o: d, size: 14, look: (a) => ({ c: HUE[a % 5] }) }); g.arrow([184, 90], [216, 90], { c: 'soft', w: 2, o: d }); range(8).forEach((a) => { const t = [0, 1, 2].reduce((q, i) => q + ((a >> i) & 1) * 0.6 / 4 ** i, 0); g.rect(232 + t * 184, 60, 4, 70, { c: HUE[a % 5], fill: 0.8, w: 1, o: d * clamp(at(4) * 9 - a) }); }); }
      if (end) { const p = PS[Math.round(v.p)], ok = v.v > 1 / (p - 1); plot(p, 0, (n) => v.v * n - vf(n, p), 1, ok ? 'yellow' : 'red'); math(g, `v_{${p}}(x) = ${v.v} ${ok ? '>' : '\\le'} ${p === 2 ? '1' : `\\tfrac1{${p - 1}}`}:\\quad \\text{${ok ? 'converges' : 'does not converge'}}`, 200, 246, { size: 20, c: ok ? 'yellow' : 'red' }); return; }
      notes(g, at, [[0, '|a_m + \\dots + a_n|_p \\le \\max|a_i|_p', 'yellow', 1, 0], [1, '\\sum n \\cdot n! = -1', 'yellow', 2, 0], [2, 'v_p(x) > \\tfrac1{p-1}', 'yellow', 3, 0], [3, '\\log(1 + x):\\quad |x|_p < 1', 'yellow', 4, 0], [4, '|f(x) - f(y)|_p = |x - y|_p^2', 'red', undefined, 0]], { y: 240, size: 21 });
    },
  },
};
