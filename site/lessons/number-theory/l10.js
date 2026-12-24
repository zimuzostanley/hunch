// Chapter 10, first part: remainders that block an equation, descent, Vieta jumping, Markov numbers, Pythagorean triples, conics.
import { boxes, chooser, clamp, gcd, hud, math, notes, pt, range, slider, vis } from './lib.js';
/** Rational right triangles [a, b, c] as fractions, with a whole area. */
const CONG = [[5, [3, 2], [20, 3], [41, 6]], [6, [3, 1], [4, 1], [5, 1]], [7, [24, 5], [35, 12], [337, 60]], [14, [21, 2], [8, 3], [65, 6]], [15, [15, 2], [4, 1], [17, 2]], [21, [7, 2], [12, 1], [25, 2]], [30, [5, 1], [12, 1], [13, 1]], [34, [17, 6], [24, 1], [145, 6]]], fT = ([p, q]) => (q === 1 ? `${p}` : `\\tfrac{${p}}{${q}}`);
const tri = (g, x, y, a, b, s, c, o, fill = 0.25) => g.poly([[x, y], [x + a * s, y], [x + a * s, y - b * s]], { c, w: 2.2, fill, o });
/** Markov triples: the tree under (1, 2, 5). */
const kids = ([a, b, c]) => [[a, c, 3 * a * c - b], [b, c, 3 * b * c - a]].map((t) => t.sort((x, y) => x - y));
const TREE = (() => { const o = [[[1, 1, 1]], [[1, 1, 2]], [[1, 2, 5]]]; range(3, () => o.push(o.at(-1).flatMap(kids))); return o; })();
const COLS = ['ink', 'blue', 'yellow', 'green', 'pink', 'red', 'soft'];

export default {
  10: {
    title: 'Remainders that block an equation',
    beats: [
      { say: 'Has $x^2 + y^2 = 3z^2$ a whole solution besides $0$? Divide out common factors, so that $x, y, z$ have none together. Then look only at remainders mod $4$.' },
      { say: 'Squares are $0$ or $1$ mod $4$. The table shows $x^2 + y^2$ for all remainders of $x$ and $y$. Only $0$, $1$, $2$ appear.' },
      { say: 'The right side $3z^2$ is $0$ or $3$. The only common value is $0$, and it needs $x$, $y$ and $z$ all even. But we had divided out common factors. So there is no solution.' },
      { say: 'The right modulus is a matter of choice. For squares take $4$, $8$ or a prime. For cubes take $7$ or $9$: cubes are only $0, 1, 8$ mod $9$, so $x^3 + y^3 + z^3$ is never $4$ or $5$.' },
      { say: 'The way back is false. An equation can have solutions mod every number and still no whole solution. Then other tools are needed: size, factoring, descent.' },
      { say: 'Choose the modulus and the coefficient $k$. Marked boxes are the values of $x^2 + ky^2$, and the empty values below never occur.' },
    ],
    controls: [slider('m', '$m$', 3, 11, 1, 8), slider('k', '$k$', 1, 7, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, tab = (m, f, look, o, go, x0 = 40, w = 30) => { boxes(g, [range(m).map(String)], { x: x0, y: 18, w, h: 24, size: 13, o: o * 0.8, fill: 0 }); boxes(g, range(m, (y) => [y]), { x: x0 - w, y: 42, w, h: w, size: 13, o: o * 0.8, fill: 0 }); boxes(g, range(m, (y) => range(m, (x) => f(x, y))), { x: x0, y: 42, w, h: w, size: 13, o, look: (i, j) => ({ ...look(f(j, i)), o: clamp(go - (i + j) / 2) }) }); };
      if (end) { const m = v.m, w = Math.min(26, 176 / m), f = (x, y) => (x * x + v.k * y * y) % m, got = new Set(range(m).flatMap((x) => range(m).map((y) => f(x, y)))); tab(m, f, (a) => ({ c: COLS[a % 7], fill: 0.3 }), 1, 99, 40, w); boxes(g, range(m, (a) => [a]), { x: 330, y: 20, w: 34, h: 19, size: 13, look: (a) => ({ c: got.has(a) ? COLS[a % 7] : 'faint', fill: got.has(a) ? 0.4 : 0 }) }); math(g, `x^2 + ${v.k === 1 ? '' : v.k}y^2 \\bmod ${m}`, 160, 250, { size: 20 }); return; }
      const a = vis(at, 0, 3); if (a > 0) { tab(4, (x, y) => (x * x + y * y) % 4, (s) => (at(1) > 0 ? { c: ['yellow', 'blue', 'green'][s], fill: 0.35 } : {}), a, at(0) * 5, 70, 36); const z = at(2); boxes(g, [['0'], ['1'], ['2'], ['3']], { x: 260, y: 42, w: 36, h: 36, size: 16, o: a * at(1), look: (i) => ({ c: ['yellow', 'blue', 'green', 'faint'][i], fill: i < 3 ? 0.4 : 0 }) }); boxes(g, [['0'], ['1'], ['2'], ['3']], { x: 320, y: 42, w: 36, h: 36, size: 16, o: a * z, look: (i) => ({ c: i === 0 || i === 3 ? 'red' : 'faint', fill: i === 0 || i === 3 ? 0.4 : 0 }) }); math(g, 'x^2 + y^2', 278, 28, { size: 15, o: a * at(1) }); math(g, '3z^2', 342, 28, { size: 15, c: 'red', o: a * z }); }
      const c = vis(at, 3, 4); if (c > 0) range(9).forEach((i) => { const p = pt([200, 112], 78, 90 - 40 * i), hit = [0, 1, 8].includes(i); g.dot(p, { c: hit ? 'yellow' : i === 4 || i === 5 ? 'red' : 'soft', r: hit ? 17 : 14, o: c * (hit || i === 4 || i === 5 ? 0.5 : 0.2) * clamp(at(3) * 10 - i) }); math(g, String(i), p[0], p[1], { size: 18, o: c * clamp(at(3) * 10 - i) }); });
      const d = at(4); if (d > 0) ['\\text{mod } 3', '\\text{mod } 5', '\\text{mod } 8', '\\text{mod } 11', '\\text{size}'].forEach((t, i) => { const y = 40 + 34 * i, o = clamp(d * 6 - i); math(g, t, 120, y, { size: 18, o }); g.line([[170, y], [300, y]], { c: i < 4 ? 'green' : 'red', w: 4, upto: i < 4 ? o : o * 0.55, o }); if (i === 4) g.line([[242, y - 12], [242, y + 12]], { c: 'red', w: 4, o }); });
      notes(g, at, [[0, 'x^2 + y^2 = 3z^2', 'ink', 3, 0], [2, '0 = 0: \\text{ all three even}', 'yellow', 3, 1], [3, 'x^3 + y^3 + z^3 \\not\\equiv 4, 5 \\pmod 9', 'red', 4, 0.4], [4, '\\text{no obstruction} \\not\\Rightarrow \\text{a solution}', 'yellow', undefined, 0.2]], { y: 224, dy: 32, size: 20 });
    }, fade: [4],
  },
  10.1: {
    title: 'Infinite descent',
    beats: [
      { say: 'Can a right triangle with whole sides have a square area? Suppose there is one. From it we shall build a smaller one of the same kind, and from that a smaller one again.' },
      { say: 'The sides are $2mn$, $m^2 - n^2$, $m^2 + n^2$ with coprime $m, n$. The area is $mn(m + n)(m - n)$. These four factors are coprime in pairs, so each is a square by itself.' },
      { say: 'Write $m = a^2$, $n = b^2$, $m + n = r^2$, $m - n = s^2$. Then $\\frac{r + s}2$ and $\\frac{r - s}2$ are the legs of a triangle: the sum of their squares is $\\frac{r^2 + s^2}2 = m = a^2$.' },
      { say: 'Its area is $\\frac{r^2 - s^2}8 = \\frac n4 = \\left(\\frac b2\\right)^2$, a square again. And its long side $a$ is much smaller than $m^2 + n^2$. So the steps would go down forever.' },
      { say: 'Whole numbers above $0$ cannot fall forever. So there is no such triangle. In the same way $x^4 + y^4 = z^2$ has no solution, and $1$ is not the area of a triangle with rational sides.' },
      { say: 'The areas that do occur with rational sides are the congruent numbers. $5$ is one, though its triangle is hard to guess. Choose the area.' },
    ],
    controls: [chooser('k', '$n$', CONG, 0, (c) => `$${c[0]}$`)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const [n, a, b, c] = CONG[Math.round(v.k)], A = Math.max(a[0] / a[1], b[0] / b[1]), H = Math.min(a[0] / a[1], b[0] / b[1]), [w, h] = a[0] / a[1] >= b[0] / b[1] ? [a, b] : [b, a], s = Math.min(230 / A, 140 / H); tri(g, 90, 185, A, H, s, 'yellow', 1); math(g, String(n), 90 + A * s * 0.68, H * s < 44 ? 185 - H * s * 0.68 - 16 : 185 - H * s * 0.28, { size: 22 }); math(g, fT(w), 90 + (A * s) / 2, 206, { size: 20, c: 'yellow' }); math(g, fT(h), 90 + A * s + 24, 185 - (H * s) / 2, { size: 20, c: 'yellow' }); math(g, fT(c), 70 + (A * s) / 2, 175 - (H * s) / 2 - 14, { size: 20, c: 'yellow' }); math(g, `\\tfrac12 \\cdot ${fT(a)} \\cdot ${fT(b)} = ${n}`, 200, 254, { size: 22 }); return; }
      const go = at(0) * 1.2 + at(3) * 5, z = at(4), S = [1, 0.6, 0.36, 0.21, 0.12]; let x = 24; S.forEach((s, i) => { const o = clamp(go - i) * (i === 4 ? 1 - z : 1); tri(g, x, 170, 1.33, 1, 100 * s, i % 2 ? 'blue' : 'yellow', o * (at(1) > 0 && at(3) <= 0 && i ? 0 : 1)); x += 133 * s + 10; });
      const f = vis(at, 1, 3); if (f > 0) ['m', 'n', 'm + n', 'm - n'].forEach((t, i) => { const o = f * clamp(at(1) * 5 - i), y = 46 + 34 * i; math(g, t, 214, y, { size: 19, o }); g.arrow([244, y], [276, y], { c: 'soft', w: 2, o }); math(g, ['a^2', 'b^2', 'r^2', 's^2'][i], 300, y, { size: 19, c: 'yellow', o }); });
      if (z > 0) g.line([[24, 178], [376, 178]], { c: 'red', w: 3, o: z, upto: z });
      notes(g, at, [[0, '\\text{area} = \\text{a square}\\ ?', 'ink', 1, 0], [1, 'mn(m + n)(m - n)', 'yellow', 2, 0], [2, '\\left(\\tfrac{r + s}2\\right)^2 + \\left(\\tfrac{r - s}2\\right)^2 = a^2', 'yellow', 3, 0], [3, 'm^2 + n^2 > a > \\dots', 'yellow', 4, 0], [4, 'x^4 + y^4 = z^2', 'red', undefined, 0]], { y: 226, size: 21 });
    },
  },
  10.2: {
    title: 'Vieta jumping',
    beats: [
      { say: 'Suppose $k = \\frac{x^2 + y^2}{xy + 1}$ is whole, with $x, y \\ge 0$. What can $k$ be? For fixed $k$ the solutions lie on a hyperbola $x^2 - kxy + y^2 = k$. Here $k = 4$.' },
      { say: 'Keep $x$ and look for the other $y$. It is a quadratic equation with roots $y$ and $y\'$, and Vieta says $y + y\' = kx$. So $y\' = kx - y$ is whole as well: a vertical jump.' },
      { say: 'Always replace the larger of the two numbers. Since $yy\' = x^2 - k$, the new number is smaller than $x$. So the jumps go down: $(30, 8)$, $(2, 8)$, $(2, 0)$.' },
      { say: 'The new number is never negative: with $y\' < 0$ the left side $x^2 - kxy\' + y\'^2$ would be larger than $k$. So the way down must end at $0$.' },
      { say: 'At the end stands $(x, 0)$ with $x^2 = k$. So $k$ is a square, for every solution. All solutions come from $(\\sqrt k, 0)$ by jumping up.' },
      { say: 'Choose $k = n^2$ and the number of jumps. The axes are drawn on a log scale.' },
    ],
    controls: [slider('n', '$n$', 2, 5, 1, 3), slider('j', 'jumps', 0, 4, 1, 2, (x) => String(x))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 2, k = n * n, L = [[n, 0]]; range(4, () => { const [a, b] = L.at(-1); L.push(a > b ? [a, k * a - b] : [k * b - a, b]); }); const J = end ? v.j : 3, lg = (t) => Math.log(1 + t), top = lg(Math.max(...L[Math.max(1, J)])) * 1.08, X = (x) => 50 + (300 * lg(x)) / top, Y = (y) => 200 - (170 * lg(y)) / top;
      g.line([[50, 206], [50, 24]], { c: 'soft', w: 1.5 }); g.line([[44, 200], [362, 200]], { c: 'soft', w: 1.5 }); const up = [], dn = []; range(120).forEach((i) => { const x = Math.expm1((top * i) / 119), D = (k * k - 4) * x * x + 4 * k, y1 = (k * x + Math.sqrt(D)) / 2, y2 = (k * x - Math.sqrt(D)) / 2; if (lg(y1) <= top) up.push([X(x), Y(y1)]); if (y2 >= 0) dn.push([X(x), Y(y2)]); }); const o = end ? 1 : at(0); [up, dn].forEach((l) => l.length > 1 && g.line(l, { c: 'blue', w: 2, o: 0.8, upto: o }));
      const path = L.slice(0, J + 1).reverse(), go = end ? 99 : at(1) + at(2) * 2.2; path.forEach((p, i) => { const q = path[i + 1]; if (q) g.arrow([X(p[0]), Y(p[1])], [X(q[0]), Y(q[1])], { c: 'pink', w: 2.6, o: clamp(go - i) }); if (end || i <= Math.ceil(go)) { const a = end ? 1 : i ? clamp(go - i + 1) : o; g.dot([X(p[0]), Y(p[1])], { c: 'yellow', r: 6, o: a }); math(g, `(${p[0]}, ${p[1]})`, X(p[0]) + (p[0] > p[1] ? 0 : 42), Y(p[1]) + (p[1] === 0 ? 16 : p[0] > p[1] ? 18 : -10), { size: 15, c: 'yellow', o: a }); } });
      if (end) { math(g, `x^2 + y^2 = ${k}(xy + 1)`, 200, 252, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[0, 'x^2 + y^2 = 4(xy + 1)', 'blue', 1, 0], [1, 'y + y\' = 4x', 'pink', 2, 0], [2, 'yy\' = x^2 - 4', 'pink', 3, 0], [3, 'y\' \\ge 0', 'yellow', 4, 0], [4, '(2, 0):\\quad k = 2^2', 'yellow', undefined, 0]], { y: 252, size: 21 });
    },
  },
  10.3: {
    title: 'The Markov tree',
    beats: [
      { say: 'Markov\'s equation is $x^2 + y^2 + z^2 = 3xyz$. It has the solution $(1, 1, 1)$. Keep $x, y$ and jump with $z$: $z\' = 3xy - z$. This gives $(1, 1, 2)$, then $(1, 2, 5)$.' },
      { say: 'From $(1, 2, 5)$ there are three jumps. Replacing the largest number leads back. Replacing one of the other two leads up. So a tree grows.' },
      { say: 'Every solution is in the tree: replace the largest number again and again. It gets smaller as long as the three are different. The way ends at $(1, 1, 1)$.' },
      { say: 'What about $x^2 + y^2 + z^2 = kxyz$? The same descent works. At the bottom only $k = 1$ and $k = 3$ are possible, and the solutions for $k = 1$ are three times those for $k = 3$.' },
      { say: 'The first Markov numbers are $1, 2, 5, 13, 29, 34, 89, 169, 194$. Along two branches stand Fibonacci and Pell numbers: $1, 2, 5, 13, 34$ and $1, 5, 29, 169$.' },
      { say: 'Choose the level of the tree.' },
    ],
    controls: [slider('d', 'level', 2, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, go = end ? v.d + 0.99 : Math.min(5.99, at(0) * 2.6 + at(1) * 2 + at(2) * 1.5), pos = (l, i) => [l < 3 ? 200 : 200 + ((i + 0.5) / 2 ** (l - 2) - 0.5) * 384, 24 + [0, 30, 60, 102, 146, 190][l]], back = end ? 0 : vis(at, 2, 3), edge = end ? 0 : at(4);
      TREE.forEach((row, l) => row.forEach((t, i) => { const o = clamp(go - l + (l ? 0 : 1)); if (o <= 0) return; const p = pos(l, i), q = l ? pos(l - 1, l < 3 ? 0 : l === 3 ? 0 : Math.floor(i / 2)) : null, hot = edge > 0 && l > 2 && (i === 0 || i === row.length / 2); if (q) { const a = [q[0], q[1] + 9], b = [p[0], p[1] - 10]; g.line([a, b], { c: hot ? 'pink' : 'soft', w: hot ? 2.6 : 1.5, o }); if (back > 0) { const z = (at(2) * 3) % 1; g.dot([b[0] + z * (a[0] - b[0]), b[1] + z * (a[1] - b[1])], { c: 'pink', r: 3, o: back }); } } if (l < 5) math(g, l < 3 || l === 3 ? `(${t.join(', ')})` : `(${t.join(',')})`, p[0], p[1], { size: l === 4 ? 13.5 : 17, c: hot ? 'yellow' : l % 2 ? 'blue' : 'ink', o }); else g.text(String(t[2]), p, { size: 12, c: hot ? 'yellow' : 'blue', o }); }));
      if (end) { const s = [...new Set(TREE.slice(0, v.d + 1).flat(2))].length; math(g, `${s} \\text{ Markov numbers up to here}`, 200, 254, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, 'z\' = 3xy - z', 'pink', 1, 0], [1, '\\text{one way down, two ways up}', 'yellow', 2, 0], [2, 'z\' < \\text{the middle number}', 'pink', 3, 0], [3, 'x^2 + y^2 + z^2 = kxyz:\\quad k = 1, 3', 'yellow', 4, 0], [4, '1, 2, 5, 13, 34, \\dots \\quad 1, 5, 29, 169, \\dots', 'pink', undefined, 0]], { y: 252, size: 20 });
    },
  },
  10.4: {
    title: 'All Pythagorean triples',
    beats: [
      { say: 'Divide $a^2 + b^2 = c^2$ by $c^2$: then $\\left(\\frac ac, \\frac bc\\right)$ is a point with rational coordinates on the circle $x^2 + y^2 = 1$. So we look for rational points.' },
      { say: 'One is easy: $(-1, 0)$. Draw a line through it with a rational slope $t$. It meets the circle in one more point.' },
      { say: 'Its $x$ solves $x^2 + t^2(x + 1)^2 = 1$. This is a quadratic equation, and one root is $-1$. So the other root is rational: $x = \\frac{1 - t^2}{1 + t^2}$, $y = \\frac{2t}{1 + t^2}$.' },
      { say: 'Conversely each rational point gives a rational slope. With $t = \\frac nm$ this is $\\left(\\frac{m^2 - n^2}{m^2 + n^2}, \\frac{2mn}{m^2 + n^2}\\right)$. So all triples are found.' },
      { say: 'The second way uses $\\mathbb Z[i]$: $c^2 = (a + bi)(a - bi)$. For a triple without a common factor the two factors are coprime. So $a + bi$ is a square $(m + ni)^2$, up to a unit.' },
      { say: 'Choose $m$ and $n$. The triple has no common factor exactly if $m, n$ are coprime and not both odd.' },
    ],
    controls: [slider('m', '$m$', 2, 9, 1, 3), slider('n', '$n$', 1, 8, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, m = v.m, n = Math.min(v.n, m - 1), t = end ? n / m : at(1) <= 0 ? 0 : 0.15 + 0.35 * at(1) + (at(3) > 0 ? 0.35 * Math.sin(at(3) * 6) * (1 - at(3)) : 0), c = [150, 120], R = 92, P = (x, y) => [c[0] + R * x, c[1] - R * y], x = (1 - t * t) / (1 + t * t), y = (2 * t) / (1 + t * t);
      g.line([P(-1.25, 0), P(1.3, 0)], { c: 'soft', w: 1.5 }); g.line([P(0, -1.2), P(0, 1.2)], { c: 'soft', w: 1.5 }); g.circle(c, R, { c: 'blue', w: 2.4, o: end ? 1 : at(0) }); const l = end ? 1 : at(1); if (l > 0) { g.line([P(-1, 0), P(x + 0.12, y + 0.12 * t)], { c: 'pink', w: 2.4, upto: l }); g.dot(P(-1, 0), { c: 'pink', r: 6, o: l }); g.dot(P(x, y), { c: 'yellow', r: 7, o: l }); g.poly([P(0, 0), P(x, 0), P(x, y)], { c: 'yellow', w: 1.8, fill: 0.2, o: end ? 1 : at(2) }); }
      if (!end && at(0) > 0 && at(1) <= 0) [[3, 4], [5, 12], [8, 15], [20, 21]].forEach(([a, b], i) => { const h = Math.hypot(a, b); [[a, b], [b, a]].forEach(([u, w]) => g.dot(P(u / h, w / h), { c: 'yellow', r: 4.5, o: clamp(at(0) * 6 - i - 1) })); });
      if (end) { const T = [m * m - n * n, 2 * m * n, m * m + n * n], q = gcd(gcd(T[0], T[1]), T[2]); math(g, `t = \\tfrac{${n / gcd(m, n)}}{${m / gcd(m, n)}}`, 316, 70, { size: 21, c: 'pink' }); math(g, `(${T.join(', ')})`, 316, 116, { size: 19, c: 'yellow' }); if (q > 1) math(g, `= ${q} \\cdot (${T.map((k) => k / q).join(', ')})`, 316, 146, { size: 17, c: 'soft' }); if (v.n >= m) math(g, `\\text{drawn with } n = ${n}`, 318, 178, { size: 15, c: 'red' }); math(g, 'a^2 + b^2 = c^2', 200, 250, { size: 21 }); return; }
      const s = vis(at, 4); if (s > 0) { math(g, '(2 + i)^2 = 3 + 4i', 322, 56, { size: 17, c: 'green', o: s }); math(g, '3^2 + 4^2 = 5^2', 322, 90, { size: 17, c: 'yellow', o: s * clamp(at(4) * 2 - 0.7) }); }
      notes(g, at, [[0, '\\left(\\tfrac35, \\tfrac45\\right),\\ \\left(\\tfrac5{13}, \\tfrac{12}{13}\\right),\\ \\dots', 'yellow', 1, 0], [1, 'y = t(x + 1)', 'pink', 2, 0], [2, 'x = \\tfrac{1 - t^2}{1 + t^2},\\quad y = \\tfrac{2t}{1 + t^2}', 'yellow', 3, 0], [3, '(m^2 - n^2,\\ 2mn,\\ m^2 + n^2)', 'yellow', 4, 0], [4, 'a + bi = (m + ni)^2', 'green', undefined, 0]], { y: 250, size: 21 });
    },
  },
  10.5: {
    title: 'One point gives all points',
    beats: [
      { say: 'The trick works for every curve of degree $2$ that is smooth, such as $x^2 + 2y^2 = 3$. Suppose one rational point is known, here $(1, 1)$.' },
      { say: 'Turn a line through this point. Each line meets the curve in at most one more point. For a rational slope that point is rational, since one root of the quadratic equation is known.' },
      { say: 'And each other rational point is hit by a line of rational slope. So the rational points are matched with the rational slopes. There are infinitely many.' },
      { say: 'But a first point may be missing. $x^2 + y^2 = 3$ is a circle without any rational point: a common denominator would give $a^2 + b^2 = 3c^2$, and this fails mod $4$.' },
      { say: 'So for degree $2$ two questions are left: is there one point, and what is it? The next lesson answers the first. For curves of degree $3$ the line trick gives a new point from two old ones.' },
      { say: 'Choose the slope $t = \\frac pq$ of the line through $(1, 1)$ and read the new point.' },
    ],
    controls: [slider('p', '$p$', -6, 6, 1, 1), slider('q', '$q$', 1, 6, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, S = 66, P = (x, y) => [200 + S * x, 116 - S * y], ax = () => { g.line([P(-2.6, 0), P(2.6, 0)], { c: 'soft', w: 1.4 }); g.line([P(0, -1.5), P(0, 1.5)], { c: 'soft', w: 1.4 }); }; ax();
      const c = end ? 1 : vis(at, 3, 4); const el = end ? 1 : 1 - (c > 0 ? c : 0); g.line(range(73, (i) => P(Math.sqrt(3) * Math.cos((i * Math.PI) / 36), Math.sqrt(1.5) * Math.sin((i * Math.PI) / 36))), { c: 'blue', w: 2.4, o: end ? 1 : el * at(0) }); if (!end && c > 0) { g.circle(P(0, 0), S * Math.sqrt(3) * 0.95, { c: 'red', w: 2.4, o: c, dash: [7, 5] }); }
      const other = (t) => { const x = (2 * t * t - 4 * t - 1) / (1 + 2 * t * t); return [x, 1 + t * (x - 1)]; }, line = (t, o, col = 'pink') => { const [x, y] = other(t), k = x < 1 ? -0.25 : 0.25; g.line([P(1 - k / Math.sqrt(1 + t * t), 1 - (k * t) / Math.sqrt(1 + t * t)), P(x + k / Math.sqrt(1 + t * t), y + (k * t) / Math.sqrt(1 + t * t))], { c: col, w: 2, o }); g.dot(P(x, y), { c: 'yellow', r: 5.5, o }); };
      if (end) { const d = gcd(Math.abs(v.p), v.q), p = v.p / d, q = v.q / d, t = p / q, X = 2 * p * p - 4 * p * q - q * q, N = q * q + 2 * p * p, Y = N * 1 + (p * (X - N)) / q, f = (a, b) => { const e = gcd(Math.abs(a), b); return b === e ? String(a / e) : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a) / e}}{${b / e}}`; }; line(t, 1); g.dot(P(1, 1), { c: 'pink', r: 6 }); math(g, `t = ${f(p, q)}:\\quad \\left(${f(X, N)}, ${f(Y, N)}\\right)`, 200, 244, { size: 22, c: 'yellow' }); return; }
      const o = at(1) * el; if (o > 0 && at(2) <= 0) line(-0.5 + 2.2 * at(1), o); if (at(2) > 0) range(9).forEach((i) => line([-3, -1.5, -0.9, -0.2, 0, 0.33, 1, 2, 4][i], el * clamp(at(2) * 9 - i), i % 2 ? 'pink' : 'soft')); g.dot(P(1, 1), { c: 'pink', r: 6, o: el * at(0) });
      const last = at(4); if (last > 0) line(0.2 + 1.2 * last, last);
      notes(g, at, [[0, 'x^2 + 2y^2 = 3', 'blue', 1, 0], [1, 'y - 1 = t(x - 1)', 'pink', 2, 0], [2, 't \\leftrightarrow (x, y)', 'yellow', 3, 0], [3, 'x^2 + y^2 = 3:\\ \\text{no rational point}', 'red', 4, 0], [4, '\\text{is there one point?}', 'yellow', undefined, 0]], { y: 244, size: 21 });
    },
  },
};