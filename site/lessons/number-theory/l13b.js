// Chapter 13, second part: the triple product, linear recurrences, divisibility of Fibonacci numbers, periods mod m and Lucas sequences, few kinds of parts.
import { boxes, clamp, gcd, hud, math, node, notes, range, ring, slider, vis } from './lib.js';
import { bars, cnt } from './l13.js';
const sl = (u) => Math.sign(u) * Math.log10(1 + Math.abs(u)), F = range(41, (n) => Math.round((((1 + Math.sqrt(5)) / 2) ** n - ((1 - Math.sqrt(5)) / 2) ** n) / Math.sqrt(5)));
const lattice = (g, n, R, { cx = 200, cy = 112, s = 9, o = 1, grow = 1 } = {}) => { hud(g); const r = Math.sqrt(n) * grow; for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const on = a * a + b * b === n && grow >= 1; g.dot([cx + s * a, cy - s * b], { c: on ? 'yellow' : 'soft', r: on ? 4.6 : 1.7, o: o * (on ? 1 : 0.7) }); } if (r > 0) g.circle([cx, cy], s * r, { c: 'blue', w: 1.6, o }); };
const r2 = (n) => { let c = 0; for (let a = -10; a <= 10; a++) for (let b = -10; b <= 10; b++) if (a * a + b * b === n) c++; return c; };
const pairs = (m) => { const o = [[0, 1 % m]]; for (;;) { const [a, b] = o.at(-1), q = [b, (a + b) % m]; if (q[0] === 0 && q[1] === 1 % m) return o; o.push(q); } };
const walkGrid = (g, m, upto, { x0 = 110, y0 = 200, size = 180, o = 1 } = {}) => { hud(g); const s = size / Math.max(1, m - 1 || 1), P = (a, b) => [x0 + s * a, y0 - s * b], l = pairs(m); for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) g.dot(P(a, b), { c: 'soft', r: 2, o: o * 0.8 }); l.forEach((p, i) => { if (i + 1 > upto) return; const q = l[(i + 1) % l.length]; g.line([P(...p), P(...q)], { c: 'blue', w: 1.6, o: o * 0.8 }); g.dot(P(...p), { c: i ? 'yellow' : 'red', r: i ? 3.4 : 5, o }); }); return l.length; };
const tilings = (n) => (n <= 0 ? [[]] : [...tilings(n - 1).map((t) => [1, ...t]), ...(n >= 2 ? tilings(n - 2).map((t) => [2, ...t]) : [])]);
const strip = (g, t, x, y, { w = 26, h = 18, o = 1 } = {}) => { let p = x; t.forEach((k) => { g.rect(p + 1, y, k * w - 2, h, { c: k === 2 ? 'pink' : 'blue', fill: 0.45, w: 1.2, o }); p += k * w; }); };
const fibAt = (n, m) => { let [a, b] = [0, 1 % m]; for (let i = 0; i < n; i++) [a, b] = [b, (a + b) % m]; return a; };
const pseudo = (n) => { const e = [1, 4].includes(n % 5) ? 1 : -1; return fibAt(n - e, n) === 0; }, prime = (n) => n > 1 && range(Math.floor(Math.sqrt(n)) - 1, (i) => i + 2).every((d) => n % d);
/** p(0) to p(90), and the first coefficients of the fourth power of the product. */
const PP = range(91, (n) => cnt(n)), Q4 = (() => { const c = range(31, (i) => (i ? 0 : 1)); for (let k = 1; k <= 30; k++) for (let t = 0; t < 4; t++) for (let i = 30; i >= k; i--) c[i] -= c[i - k]; return c; })();
/** The triple product with K factors of each kind: row m + 7 holds the coefficients of z^m q^0 to z^m q^40. */
const TR = new Map(), tripleTo = (K) => { if (!TR.has(K)) { const c = range(15, (i) => range(41, (j) => (i === 7 && !j ? 1 : 0))), mul = (s, dz, e) => { const o = c.map((l) => l.slice()); c.forEach((l, i) => l.forEach((_, j) => { if (j >= e && o[i - dz]) l[j] += s * o[i - dz][j - e]; })); }; range(K, (n) => n + 1).forEach((n) => { mul(-1, 0, 2 * n); mul(1, 1, 2 * n - 1); mul(1, -1, 2 * n - 1); }); TR.set(K, c); } return TR.get(K); };

export default {
  13.6: {
    title: 'The triple product',
    beats: [
      { say: 'Jacobi found that a product of three kinds of factors is a sum over all whole $m$ of $z^mq^{m^2}$. Each term sits on a parabola: the power of $z$ across, the power of $q$ up.' },
      { say: 'Put $z = 1$. The terms for $m$ and $-m$ fall together, and $\\sum q^{m^2} = 1 + 2q + 2q^4 + 2q^9 + \\dots$ is left.' },
      { say: 'Square it. The coefficient of $q^n$ counts the pairs $(a, b)$ with $a^2 + b^2 = n$: the lattice points on a circle. For $n = 25$ there are $12$.' },
      { say: 'A limit of the triple product gives Jacobi\'s formula for the cube $\\prod(1 - q^k)^3$. Its coefficients are $1, -3, 5, -7, \\dots$ at the triangular numbers $0, 1, 3, 6, \\dots$, and $0$ elsewhere.' },
      { say: 'Choose $n$. The yellow points have $a^2 + b^2 = n$; their number is the coefficient of $q^n$ in the square.' },
    ],
    controls: [slider('n', '$n$', 1, 100, 1, 25)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { lattice(g, v.n, 10, { s: 9 }); math(g, `a^2 + b^2 = ${v.n}: \\quad ${r2(v.n)} \\text{ points}`, 200, 236, { size: 18, c: 'yellow' }); return; }
      const a = vis(at, 0, 2); if (a > 0) { const t = clamp(at(1)); range(9, (i) => i - 4).forEach((m) => { const o = a * clamp(at(0) * 9 - m - 4), X = 200 + 40 * m * (1 - t), Y = 200 - 9 * m * m; g.dot([X, Y], { c: m < 0 ? 'blue' : 'yellow', r: 5, o }); if (m >= 0) math(g, `${m * m}`, m ? X + 18 : X, m ? Y + 4 : Y + 14, { size: 13, c: 'soft', o: o * (1 - t) }); if (m > 0) math(g, m === 1 ? '2q' : `2q^{${m * m}}`, 240, m === 1 ? Y - 4 : Y + 4, { size: 14, c: 'yellow', o: o * t }); }); g.line([[30, 200], [370, 200]], { c: 'soft', w: 1.2, o: a }); }
      const b = vis(at, 2, 3); if (b > 0) lattice(g, 25, 7, { s: 13, o: b, grow: at(2) });
      const c = vis(at, 3, 4); if (c > 0) { const v3 = range(46, () => 0); range(10).forEach((m) => { v3[(m * (m + 1)) / 2] = (-1) ** m * (2 * m + 1); }); bars(g, v3, { y: 110, h: 90, o: c, upto: at(3) * 47 }); }
      notes(g, at, [[0, '\\prod_{n \\ge 1}(1 - q^{2n})(1 + zq^{2n-1})(1 + z^{-1}q^{2n-1})', 'yellow', 1, 0], [0, '= \\sum_{m \\in \\mathbb Z} z^mq^{m^2}', 'yellow', 1, 1], [1, '\\prod(1 - q^{2n})(1 + q^{2n-1})^2 = \\sum_m q^{m^2}', 'yellow', 2, 0], [2, 'a^2 + b^2 = 25: \\ 12 \\text{ points}', 'yellow', 3, 0], [3, '\\prod(1 - q^k)^3 = \\sum_{m \\ge 0}(-1)^m(2m + 1)q^{m(m+1)/2}', 'yellow', 4, 0]], { y: 236, size: 15 });
    },
  },
  13.7: {
    title: 'Why the triple product holds',
    beats: [
      { say: 'Leave out $1 - q^{2n}$ for now. The other factors are $1 + zq, 1 + zq^3, \\dots$ on the right and $1 + z^{-1}q, 1 + z^{-1}q^3, \\dots$ on the left. Their product is a series in $z$: $G(z) = \\sum a_mz^m$.' },
      { say: 'Put $zq^2$ in the place of $z$. On the right $1 + zq$ becomes $1 + zq^3$, on the left $1 + z^{-1}q^3$ becomes $1 + z^{-1}q$. So the whole row moves one place to the right.' },
      { say: 'Only one place has changed. There $1 + zq$ is gone and $1 + z^{-1}q^{-1}$ has come in. As $1 + z^{-1}q^{-1} = \\frac{1 + zq}{zq}$, we get $G(zq^2) = \\frac{G(z)}{zq}$.' },
      { say: 'Compare the powers of $z$ on both sides: $a_{m+1} = q^{2m+1}a_m$. The exponents $1, 3, 5, \\dots$ add up to squares, so $a_m = q^{m^2}a_0$.' },
      { say: 'Only $a_0$ is missing, a series in $q$. Put $b(q) = a_0\\prod(1 - q^{2n})$. The triple product says that $b = 1$. So far only its first coefficient is known.' },
      { say: 'Try $z = i$. For odd $m$ the terms of $m$ and $-m$ cancel, as $i^m + i^{-m} = 0$. For $m = 2c$ the sign is $(-1)^c$. So $\\sum(-1)^cq^{4c^2}$ is left. Call it $S$.' },
      { say: 'Try $z = -1$, with $q^4$ in the place of $q$: the same $S$ appears. Divide the two equations. $S$ cancels, and with the factors $1 - q^{2n}$ put back only $b(q) = b(q^4)$ is left.' },
      { say: 'But $b(q^4)$ has only the powers $q^0, q^4, q^8, \\dots$ So $b(q)$ has no others. Then $b(q^4)$ has only $q^0, q^{16}, \\dots$, and so on. In the end only the constant $1$ remains.' },
      { say: 'Choose $m$ and how many factors of each kind are multiplied. The bars are the coefficients of $z^mq^0$ to $z^mq^{40}$. With more factors only the one at $q^{m^2}$ is left.' },
    ],
    controls: [slider('K', 'factors', 3, 20, 1, 6), slider('m', '$m$', -3, 3, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(8) > 0) { const c = tripleTo(v.K)[v.m + 7], sq = v.m * v.m, M = v.m; bars(g, c, { y: 120, h: 84, top: 4, hi: sq }); math(g, 'q^0', 36, 216, { size: 12, c: 'soft' }); math(g, `q^{${sq}}`, 30 + (340 / 41) * (sq + 0.5), 84, { size: 13, c: 'yellow', align: sq < 2 ? 'left' : 'center' }); math(g, 'q^{40}', 362, 216, { size: 12, c: 'soft' }); math(g, `\\text{coefficients of } ${M === 0 ? 'z^0' : M === 1 ? 'z' : `z^{${M}}`}`, 200, 246, { size: 17, c: 'yellow' }); return; }
      const names = ['1 + z^{-1}q^7', '1 + z^{-1}q^5', '1 + z^{-1}q^3', '1 + z^{-1}q', '1 + zq', '1 + zq^3', '1 + zq^5'], w = 62, a = vis(at, 0, 3);
      if (a > 0) { const s = at(1); names.forEach((t, i) => { const x = 14 + w * (i - 1 + s), o = a * (i === 0 ? s : i === 6 ? 1 - s : 1) * clamp(at(0) * 8 - Math.abs(i - 3.5)), old = names[i], neu = i === 3 ? '1 + z^{-1}q^{-1}' : names[i + 1] ?? names[i], hot = i === 3 && at(2) > 0; if (o <= 0) return; g.rect(x + 1, 80, w - 2, 40, { c: hot ? 'red' : i < 4 ? 'blue' : 'yellow', fill: 0.18 + (hot ? 0.25 * at(2) : 0), w: 1.4, o }); math(g, s < 0.5 ? old : neu, x + w / 2, 100, { size: 11, c: 'ink', o: o * Math.abs(2 * s - 1) }); }); g.line([[14 + 3 * w, 56], [14 + 3 * w, 144]], { c: 'soft', w: 1.4, o: a * clamp(at(0) * 2), dash: [5, 5] }); math(g, 'z^{-1}', 107, 60, { size: 14, c: 'blue', o: a }); math(g, 'z', 293, 60, { size: 14, c: 'yellow', o: a }); g.arrow([150, 160], [150 + 100 * clamp(at(1)), 160], { c: 'soft', w: 2, o: a * clamp(at(1) * 4) * (1 - at(2)) }); if (at(2) > 0) math(g, '\\text{here stood } 1 + zq', 14 + 3.5 * w, 162, { size: 14, c: 'red', o: a * at(2) }); }
      const c = vis(at, 3, 4); if (c > 0) range(5).forEach((k) => { const o = c * clamp(at(3) * 6 - k), s = 30; range(k + 1).forEach((j) => [[k, j], [j, k]].forEach(([x, y], h) => { if (h && j === k) return; g.dot([84 + s * x, 190 - s * y], { c: k % 2 ? 'blue' : 'yellow', r: 9, o }); })); math(g, `${k ? '+ ' : ''}${2 * k + 1}`, 256 + 28 * k, 100, { size: 16, c: k % 2 ? 'blue' : 'yellow', o }); });
      const d = vis(at, 4, 5); if (d > 0) range(9).forEach((i) => { const o = d * clamp(at(4) * 10 - i); boxes(g, [[i ? '?' : '1']], { x: 20 + 40 * i, y: 80, w: 40, h: 40, size: 17, o, c: i ? 'soft' : 'yellow', fill: i ? 0.06 : 0.4 }); math(g, i === 0 ? 'q^0' : i === 1 ? 'q' : `q^${i}`, 40 + 40 * i, 136, { size: 13, c: 'soft', o }); });
      const e = vis(at, 5, 6); if (e > 0) { const t = clamp(at(5) * 1.6 - 0.4); range(9, (i) => i - 4).forEach((m) => { const od = m % 2 !== 0, x = 200 + 40 * m * (od ? 1 - t : 1), y = 196 - 9.5 * m * m, o = e * (od ? 1 - t : 1); g.dot([x, y], { c: od ? 'soft' : (m / 2) % 2 ? 'pink' : 'blue', r: 6, o }); if (!od) math(g, (m / 2) % 2 ? '-' : '+', x + 16, y, { size: 16, c: (m / 2) % 2 ? 'pink' : 'blue', o: o * t }); }); g.line([[30, 206], [370, 206]], { c: 'soft', w: 1.2, o: e }); }
      const f = vis(at, 6, 7); if (f > 0) { [['z = i', '\\prod(1 + q^{4n-2}) = a_0(q)', 60], ['z = -1', '\\prod(1 - q^{8n-4})^2 = a_0(q^4)', 120]].forEach(([z, s, y], i) => { const o = f * clamp(at(6) * 4 - i); g.rect(16, y - 24, 368, 48, { c: i ? 'blue' : 'yellow', fill: 0.1, w: 1.2, o }); math(g, z, 50, y, { size: 14, c: 'soft', o }); math(g, s, 210, y, { size: 16, c: 'ink', o }); math(g, 'S', 350, y, { size: 18, c: 'red', o }); g.line([[338, y + 11], [362, y - 11]], { c: 'red', w: 2.4, o: f * clamp(at(6) * 4 - 2.4) }); }); g.arrow([200, 152], [200, 206], { c: 'soft', w: 2, o: f * clamp(at(6) * 4 - 3) }); }
      const h = vis(at, 7, 8); if (h > 0) boxes(g, range(5, (i) => range(8, (j) => String(8 * i + j))), { x: 40, y: 30, w: 40, h: 34, size: 13, o: h, look: (i, j) => { const n = 8 * i + j, t = at(7) * 3.4, gone = n % 4 ? t : n % 16 ? t - 1 : n ? t - 2 : 0; return { c: n ? 'blue' : 'yellow', fill: 0.3, o: 1 - 0.85 * clamp(gone) }; } });
      notes(g, at, [[0, 'G(z) = \\sum_m a_mz^m', 'yellow', 1, 0], [1, 'z \\to zq^2', 'yellow', 2, 0], [2, 'G(zq^2) = \\tfrac{G(z)}{zq}', 'yellow', 3, 0], [3, 'a_m = q^{m^2}a_0', 'yellow', 4, 0], [4, 'b(q) = a_0\\prod(1 - q^{2n})', 'yellow', 5, 0], [5, 'S = 1 - 2q^4 + 2q^{16} - \\dots', 'yellow', 6, 0], [6, 'b(q) = b(q^4)', 'yellow', 7, 0], [7, 'b(q) = b(q^4) = b(q^{16}) = \\dots = 1', 'yellow', 8, 0]], { y: 240, size: 18 });
    },
  },
  13.8: {
    title: 'Every fifth partition number',
    beats: [
      { say: 'Write $p(0), p(1), p(2), \\dots$ in rows of five. The last column is $5, 30, 135, 490, \\dots$, and $5$ divides all of it. Ramanujan: $5 \\mid p(5n + 4)$ for every $n$. Why?' },
      { say: 'Mod $5$ a fifth power is simple. In $(1 - y)^5$ all coefficients between the ends are multiples of $5$. So $(1 - q^k)^5 \\equiv 1 - q^{5k}$, and in the same way $(1 - q^k)^p \\equiv 1 - q^{pk}$ mod every odd prime $p$.' },
      { say: 'Multiply above and below the bar: $q\\sum p(n)q^n = \\frac{q\\prod(1 - q^k)^4}{\\prod(1 - q^k)^5} \\equiv \\frac{q\\prod(1 - q^k)^4}{\\prod(1 - q^{5k})}$. Below are now only steps of five, and these never leave a column.' },
      { say: 'So only $q\\prod(1 - q^k)^4$ matters. It is Euler\'s product times Jacobi\'s cube: each box is a term $\\pm(2m + 1)q^E$, with $E = 1 + \\frac{j(3j - 1)}{2} + \\frac{m(m + 1)}{2}$ in the box.' },
      { say: 'Mark the boxes with $5 \\mid E$: they belong to the last column of our table. They all stand where $2m + 1$ is $5$ or $15$. So their coefficients are multiples of $5$.' },
      { say: 'This is no accident: $8E \\equiv 2(6j - 1)^2 + (2m + 1)^2 \\pmod 5$. Squares leave $0, 1, 4$, and $2a + b$ is $0$ only for $a = b = 0$. So $5 \\mid E$ forces $5 \\mid 2m + 1$.' },
      { say: 'So in $q\\prod(1 - q^k)^4$, here mod $5$, the last column is $0$. Then it is $0$ in $\\sum p(n)q^{n+1}$ too, and there it holds the $p(5n + 4)$.' },
      { say: 'Choose a width $w$. The boxes show the remainders of $p(0), p(1), \\dots$ mod $w$. For $7$ and $11$ there is a full column of zeros as well: $7 \\mid p(7n + 5)$ and $11 \\mid p(11n + 6)$ (told).' },
    ],
    controls: [slider('w', '$w$', 2, 12, 1, 7)],
    draw(g, at, v) {
      hud(g); if (at(7) > 0) { const w = v.w, cw = Math.min(40, 372 / w), zero = range(w).find((c) => range(7).every((i) => PP[w * i + c] % w === 0)); boxes(g, range(7, (i) => range(w, (j) => String(PP[w * i + j] % w))), { x: 200 - (cw * w) / 2, y: 18, w: cw, h: 27, size: 13, look: (i, j) => (PP[w * i + j] % w === 0 ? { c: 'yellow', fill: 0.45 } : { c: 'soft', fill: 0.06 }) }); math(g, zero === undefined ? '\\text{no full column}' : `${w} \\mid p(${w}n + ${zero})`, 200, 240, { size: 18, c: zero === undefined ? 'soft' : 'yellow' }); return; }
      const a = vis(at, 0, 1); if (a > 0) boxes(g, range(6, (i) => range(5, (j) => String(PP[5 * i + j]))), { x: 50, y: 18, w: 60, h: 31, size: 14, o: a, look: (i, j) => ({ o: clamp(at(0) * 9 - i - j / 5), c: j === 4 ? 'yellow' : 'soft', fill: j === 4 ? 0.45 * clamp(at(0) * 4 - 3) : 0.06 }) });
      const b = vis(at, 1, 2); if (b > 0) { const t = clamp(at(1) * 2 - 1); boxes(g, [['1', '-5', '10', '-10', '5', '-1']], { x: 38, y: 80, w: 54, h: 46, size: 18, tex: true, o: b, look: (i, j) => ({ o: clamp(at(1) * 12 - j) * (j % 5 ? 1 - 0.75 * t : 1), c: j % 5 ? 'soft' : 'yellow', fill: j % 5 ? 0.06 : 0.3 }) }); range(6).forEach((j) => math(g, ['1', 'y'][j] ?? `y^${j}`, 65 + 54 * j, 144, { size: 14, c: 'soft', o: b * clamp(at(1) * 12 - j) })); }
      const c = vis(at, 2, 3); if (c > 0) { boxes(g, range(4, (i) => range(5, (j) => (i + j ? `q^{${5 * i + j + 1}}` : 'q'))), { x: 50, y: 24, w: 60, h: 42, size: 15, tex: true, o: c, look: (i, j) => ({ o: clamp(at(2) * 6 - i), c: j === 4 ? 'yellow' : 'soft', fill: j === 4 ? 0.25 : 0.05 }) }); range(5).forEach((j) => g.arrow([102 + 60 * j, 34], [102 + 60 * j, 34 + 140 * clamp(at(2) * 1.6 - 0.6)], { c: j === 4 ? 'yellow' : 'blue', w: 2, o: c * clamp(at(2) * 5 - 2) })); }
      const d = vis(at, 3, 5); if (d > 0) { const J = [0, 1, -1, 2, -2], E = (i, m) => 1 + (J[i] * (3 * J[i] - 1)) / 2 + (m * (m + 1)) / 2, k = at(4); boxes(g, [['2m + 1', ...range(8, (m) => String(2 * m + 1))], ...J.map((j, i) => [`j{=}{${j}}`, ...range(8, (m) => String(E(i, m)))])], { x: 10, y: 24, w: 42, h: 30, size: 13, tex: true, o: d, look: (i, j) => { if (!i || !j) return { c: 'soft', fill: i === 0 && j % 5 === 3 ? 0.5 * k : 0, w: 0.6, size: i + j === 0 ? 11 : 12, ...(i === 0 && j % 5 === 3 && k > 0 ? { c: 'yellow' } : {}) }; const on = E(i - 1, j - 1) % 5 === 0; return { o: clamp(at(3) * 12 - i - j / 2), c: on && k > 0 ? 'yellow' : 'blue', fill: on ? 0.1 + 0.45 * k : 0.1 }; } }); }
      const e = vis(at, 5, 6); if (e > 0) { const S = [0, 1, 4]; boxes(g, [['2a + b', ...S.map((x) => `b = ${x}`)], ...S.map((x) => [`a = ${x}`, ...S.map((y) => String((2 * x + y) % 5))])], { x: 70, y: 34, w: 65, h: 40, size: 15, tex: true, o: e, look: (i, j) => (!i || !j ? { c: 'soft', fill: 0, w: 0.6 } : { o: clamp(at(5) * 10 - 3 * (i - 1) - j), c: i + j === 2 ? 'yellow' : 'blue', fill: i + j === 2 ? 0.5 : 0.12 }) }); }
      const f = vis(at, 6, 7); if (f > 0) boxes(g, range(6, (i) => range(5, (j) => String((((Q4[5 * i + j] % 5) + 5) % 5)))), { x: 50, y: 18, w: 60, h: 31, size: 15, o: f, look: (i, j) => ({ o: clamp(at(6) * 9 - i - j / 5), c: j === 4 ? 'yellow' : 'soft', fill: j === 4 ? 0.45 : 0.06 }) });
      notes(g, at, [[0, '5 \\mid p(5n + 4)', 'yellow', 1, 0], [1, '(1 - y)^5 \\equiv 1 - y^5 \\pmod 5', 'yellow', 2, 0], [2, '\\tfrac{1}{1 - q^5} = 1 + q^5 + q^{10} + \\dots', 'yellow', 3, 0], [3, 'E = 1 + \\tfrac{j(3j - 1)}{2} + \\tfrac{m(m + 1)}{2}', 'blue', 4, 0], [4, '5 \\mid E \\;\\Rightarrow\\; 5 \\mid 2m + 1', 'yellow', 5, 0], [5, '2(6j - 1)^2 + (2m + 1)^2 \\equiv 0', 'yellow', 6, 0], [6, 'q\\prod(1 - q^k)^4 \\text{ mod } 5', 'yellow', 7, 0]], { y: 240, size: 18 });
    }, fade: [5, 6],
  },
  13.9: {
    title: 'Sequences from a rule',
    beats: [
      { say: 'Take $u_{n+2} = u_{n+1} + 2u_n$ and try $u_n = r^n$. Then $r^2 = r + 2$, so $r = 2$ or $r = -1$. Both $2^n$ and $(-1)^n$ follow the rule.' },
      { say: 'Sums and multiples follow it too, and two starting values fix the rest. With $u_0 = 0$ and $u_1 = 1$ we get $u_n = \\frac{2^n - (-1)^n}{3}$: the yellow bars.' },
      { say: 'For Fibonacci $r^2 = r + 1$, with roots $\\varphi, \\psi = \\frac{1 \\pm \\sqrt5}{2}$. Since $|\\psi| < 1$, $F_n$ is the whole number nearest to $\\frac{\\varphi^n}{\\sqrt5}$, the dots.' },
      { say: 'If the two roots agree, $nr^n$ is the second solution. For $u_{n+2} = 4u_{n+1} - 4u_n$ with $u_0 = 0$, $u_1 = 1$ this gives $u_n = n \\cdot 2^{n-1}$.' },
      { say: 'Choose $a$ and $b$ in $u_{n+2} = au_{n+1} + bu_n$, with $u_0 = 0$ and $u_1 = 1$. The bars are on a log scale, pink below $0$.' },
    ],
    controls: [slider('a', '$a$', -3, 3, 1, 1), slider('b', '$b$', -3, 3, 1, 1)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const u = [0, 1]; while (u.length < 13) u.push(v.a * u.at(-1) + v.b * u.at(-2)); bars(g, u.map(sl), { y: 120, h: 90, top: Math.max(3.6, ...u.map((x) => Math.abs(sl(x)))) }); const D = v.a * v.a + 4 * v.b, f = (x) => (Math.round(x * 100) / 100).toString().replace('-', '-'); math(g, `x^2 = ${v.a}x + ${v.b}`.replace('+ -', '- ').replace('= 1x', '= x').replace('= -1x', '= -x').replace('= 0x + ', '= ').replace('= 0x - ', '= -').replace(' + 0', ''), 110, 246, { size: 17, c: 'ink' }); math(g, D > 0 ? `x = ${f((v.a + Math.sqrt(D)) / 2)}, \\ ${f((v.a - Math.sqrt(D)) / 2)}` : D === 0 ? `\\text{double root } ${f(v.a / 2)}` : '\\text{no real roots}', 290, 246, { size: 16, c: 'yellow' }); return; }
      const a = vis(at, 0, 2); if (a > 0) { bars(g, range(8, (n) => 2 ** n), { x0: 30, x1: 190, y: 190, h: 130, o: a * clamp(at(0) * 3), top: 130 }); bars(g, range(8, (n) => (-1) ** n), { x0: 210, x1: 370, y: 120, h: 50, o: a * clamp(at(0) * 3 - 1), c: 'blue', top: 1 }); if (at(1) > 0) bars(g, range(8, (n) => (2 ** n - (-1) ** n) / 3), { x0: 30, x1: 190, y: 190, h: 130, top: 130, c: 'yellow', o: clamp(at(1) * 2) }); }
      const b = vis(at, 2, 3); if (b > 0) { const X = (n) => 40 + 24 * n, Y = (t) => 196 - t * 0.44; bars(g, F.slice(0, 14), { x0: 28, x1: 364, y: 196, h: 160, o: b, top: 364, upto: at(2) * 15 }); range(14).forEach((n) => g.dot([X(n), Y(((1 + Math.sqrt(5)) / 2) ** n / Math.sqrt(5))], { c: 'yellow', r: 3.4, o: b * clamp(at(2) * 15 - n) })); }
      const c = vis(at, 3, 4); if (c > 0) bars(g, range(9, (n) => n * 2 ** (n - 1)), { y: 196, h: 160, o: c, upto: at(3) * 10, c: 'green' });
      notes(g, at, [[0, 'r^2 = r + 2: \\ r = 2, \\ r = -1', 'yellow', 1, 0], [1, 'u_n = \\tfrac13 \\cdot 2^n - \\tfrac13(-1)^n', 'yellow', 2, 0], [2, 'F_n = \\frac{\\varphi^n - \\psi^n}{\\sqrt5}', 'yellow', 3, 0], [3, '(x - 2)^2: \\ u_n = n \\cdot 2^{n-1}', 'green', 4, 0]], { y: 240, size: 19 });
    },
  },
  '13.10': {
    title: 'Fibonacci numbers that divide',
    beats: [
      { say: 'Tile a strip of length $n$ with squares and dominoes. There are $F_{n+1}$ ways, since the last tile is a square or a domino. For $n = 4$ these are the $5$ strips.' },
      { say: 'Cut a strip of length $m + n - 1$ after $m$ cells. Either a tile ends there, or a domino lies across the cut. So $F_{m+n} = F_{m+1}F_n + F_mF_{n-1}$.' },
      { say: 'Put $km$ for $m$: both terms are multiples of $F_m$ if $F_{km}$ is. So $F_m \\mid F_{km}$. Mod $3 = F_4$ the zeros come at every fourth place.' },
      { say: 'The same formula lets Euclid run on the indices: $\\gcd(F_m, F_n) = F_{\\gcd(m, n)}$. From $18$ and $12$ we get to $6$, and $\\gcd(2584, 144) = 8 = F_6$.' },
      { say: 'Choose $d$. The boxes are $F_n$ mod $d$ for $n = 0$ to $39$. The zeros come exactly at the multiples of the first one, the rank $\\alpha(d)$.' },
    ],
    controls: [slider('d', '$d$', 2, 29, 1, 7)],
    draw(g, at, v) {
      hud(g); const row = (m, o, f) => boxes(g, range(2, (i) => range(20, (j) => String(fibAt(20 * i + j, m)))), { x: 20, y: 60, w: 18, h: 30, size: 12, o, look: (i, j) => f(20 * i + j) });
      if (at(4) > 0) { let al = 1; while (fibAt(al, v.d)) al++; row(v.d, 1, (n) => (fibAt(n, v.d) === 0 ? { c: 'yellow', fill: 0.5 } : { c: 'soft', fill: 0.06 })); math(g, `\\alpha(${v.d}) = ${al}`, 200, 170, { size: 22, c: 'yellow' }); return; }
      const a = vis(at, 0, 1); if (a > 0) tilings(4).forEach((t, i) => strip(g, t, 148, 30 + 34 * i, { o: a * clamp(at(0) * 6 - i) }));
      const b = vis(at, 1, 2); if (b > 0) { const x = 30, w = 38; strip(g, [1, 2, 2, 1, 1, 2], x, 60, { w, o: b }); strip(g, [2, 1, 1, 2, 1, 2], x, 120, { w, o: b }); const X = x + 5 * w, h = clamp(at(1) * 2); g.line([[X, 46], [X, 46 + 110 * h]], { c: 'red', w: 2.4, o: b }); math(g, 'm', X, 36, { size: 15, c: 'red', o: b * h }); }
      const c = vis(at, 2, 3); if (c > 0) row(3, c, (n) => ({ o: clamp(at(2) * 42 - n), c: fibAt(n, 3) === 0 ? 'yellow' : 'soft', fill: fibAt(n, 3) === 0 ? 0.5 : 0.06 }));
      const d = vis(at, 3, 4); if (d > 0) { const st = [[18, 12], [12, 6], [6, 0]], k = Math.min(2, Math.floor(at(3) * 3)); st.forEach(([p, q], i) => { const o = d * clamp(at(3) * 3 - i), y = 50 + 50 * i; g.rect(40, y, p * 15, 14, { c: 'blue', fill: 0.5, w: 1, o }); if (q) g.rect(40, y + 18, q * 15, 14, { c: 'pink', fill: 0.5, w: 1, o }); math(g, q ? `${p}, ${q}` : `${p}`, 360, y + 14, { size: 15, c: i === k ? 'yellow' : 'soft', o }); }); }
      notes(g, at, [[0, '\\text{strips of length } n: \\ F_{n+1}', 'yellow', 1, 0], [1, 'F_{m+n} = F_{m+1}F_n + F_mF_{n-1}', 'yellow', 2, 0], [2, 'F_4 = 3 \\mid F_{4k}', 'yellow', 3, 0], [3, '\\gcd(F_{18}, F_{12}) = F_6 = 8', 'yellow', 4, 0]], { y: 240, size: 19 });
    },
  },
  13.11: {
    title: 'Periods mod m',
    beats: [
      { say: 'Mod $5$ follow the pair $(F_k, F_{k+1})$ on the grid of all $25$ pairs. The step $(a, b) \\to (b, a + b)$ can be undone, so the walk must close up: after $20$ steps it is back at $(0, 1)$.' },
      { say: 'Mod $11$ the period $10$ divides $11 - 1$, as $5$ is a square mod $11$. Mod $7$ it is $16 = 2(7 + 1)$, as $5$ is no square. In the same way it divides $p - 1$ or $2(p + 1)$ for every prime $p \\ne 2, 5$.' },
      { say: 'Lucas sequences follow $U_{n+2} = PU_{n+1} - QU_n$ from $0, 1$, and $V_n$ from $2, P$. Now $D = P^2 - 4Q$ takes the place of $5$: a prime $p$ that does not divide $2QD$ divides $U_{p - (D/p)}$ (told).' },
      { say: 'The dots are the odd numbers from $7$ to $399$ without the multiples of $5$, the primes yellow. Every prime $p \\ne 2, 5$ divides $F_{p - (5/p)}$. Here only two composite numbers pass this test too, the red dots.' },
      { say: 'Choose $m$. The walk of the pairs $(F_k, F_{k+1})$ mod $m$ closes after one period.' },
    ],
    controls: [slider('m', '$m$', 2, 12, 1, 7)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const n = walkGrid(g, v.m, 999, { x0: 110, y0: 206, size: 180 }); math(g, `\\text{period mod } ${v.m}: \\ ${n}`, 200, 240, { size: 18, c: 'yellow' }); return; }
      const a = vis(at, 0, 1); if (a > 0) walkGrid(g, 5, at(0) * 21, { x0: 110, y0: 200, size: 180, o: a });
      const b = vis(at, 1, 2); if (b > 0) [[11, [105, 110], 66], [7, [300, 110], 74]].forEach(([m, c, R], t) => { const l = pairs(m).map((p) => p[0]), P = ring(l.length, R, c); l.forEach((x, i) => node(g, String(x), P[i], { r: 11, size: 12, c: x ? 'blue' : 'yellow', o: b * clamp(at(1) * (l.length + 8) - i - t * 6) })); math(g, `\\text{mod } ${m}`, c[0], c[1] + 4, { size: 15, c: 'soft', o: b }); });
      const c = vis(at, 2, 3); if (c > 0) { const U = [0, 1], W = [2, 3]; while (U.length < 8) { U.push(3 * U.at(-1) - U.at(-2)); W.push(3 * W.at(-1) - W.at(-2)); } boxes(g, [['n', ...range(8, String)], ['U_n', ...U.map(String)], ['V_n', ...W.map(String)]], { x: 20, y: 60, w: 40, h: 36, size: 13, tex: true, o: c, look: (i, j) => ({ o: j ? clamp(at(2) * 10 - j) : 1, c: j === 0 ? 'soft' : i === 1 ? 'blue' : i === 2 ? 'pink' : 'soft', fill: i ? 0.2 : 0.04 }) }); }
      const d = vis(at, 3, 4); if (d > 0) { const l = range(400, (i) => i + 1).filter((n) => n > 5 && n % 2 && n % 5); l.forEach((n, i) => { const ok = pseudo(n), p = prime(n), x = 24 + (i % 20) * 18, y = 30 + Math.floor(i / 20) * 20; g.dot([x, y], { c: p ? 'yellow' : ok ? 'red' : 'soft', r: ok && !p ? 5.5 : p ? 4.2 : 2, o: d * clamp(at(3) * 9 - i / 20) }); }); }
      notes(g, at, [[0, '(0, 1) \\to (1, 1) \\to (1, 2) \\to \\dots \\to (0, 1)', 'yellow', 1, 0], [1, '\\left(\\tfrac{5}{11}\\right) = 1: \\ 10 \\mid 10 \\qquad \\left(\\tfrac{5}{7}\\right) = -1: \\ 16 \\mid 16', 'yellow', 2, 0], [2, 'P = 3,\\ Q = 1,\\ D = 5', 'yellow', 3, 0], [3, 'p \\mid F_{p - (5/p)}', 'yellow', 4, 0], [3, '323 = 17 \\cdot 19, \\quad 377 = 13 \\cdot 29', 'red', 4, 1]], { y: 238, size: 17 });
    },
  },
  13.12: {
    title: 'Few kinds of parts',
    beats: [
      { say: 'With the parts $1, 2, 3$ only, the counts are the coefficients of $\\frac{1}{(1 - x)(1 - x^2)(1 - x^3)}$: $1, 1, 2, 3, 4, 5, 7, 8, 10, \\dots$' },
      { say: 'Partial fractions turn this into $\\frac{(n + 3)^2}{12}$, the curve, plus waves that are never larger than $\\frac13$ (told). So the count is the whole number nearest to the curve.' },
      { say: 'With two coprime parts such as $3$ and $5$, some numbers are no sum at all: $1, 2, 4, 7$. Sylvester: the last one is $3 \\cdot 5 - 3 - 5 = 7$, and all larger numbers are sums.' },
      { say: 'Choose two parts $a$ and $b$. The yellow numbers are sums $ax + by$ with $x, y \\ge 0$, the red ones are not.' },
    ],
    controls: [slider('a', '$a$', 2, 9, 1, 3), slider('b', '$b$', 3, 12, 1, 5)],
    draw(g, at, v) {
      hud(g); const line = (a, b, N, o, upto = Infinity) => { const ok = range(N + 1, (n) => n === 0); for (let n = 1; n <= N; n++) ok[n] = (n >= a && ok[n - a]) || (n >= b && ok[n - b]); boxes(g, range(Math.ceil((N + 1) / 15), (i) => range(15, (j) => (15 * i + j <= N ? String(15 * i + j) : null))), { x: 35, y: 26, w: 22, h: 22, size: 11, o, look: (i, j) => { const n = 15 * i + j; return n > upto ? { o: 0 } : { c: ok[n] ? 'yellow' : 'red', fill: ok[n] ? 0.3 : 0.2 }; } }); return ok; };
      if (at(3) > 0) { const { a, b } = v, gg = gcd(a, b), N = Math.min(110, Math.max(30, a * b + 8)), ok = line(a, b, N, 1), last = ok.lastIndexOf(false); math(g, gg > 1 ? `\\gcd(${a}, ${b}) = ${gg}: \\text{ never all}` : `\\text{last gap: } ${last} = ${a} \\cdot ${b} - ${a} - ${b}`, 200, 236, { size: 18, c: gg > 1 ? 'red' : 'yellow' }); return; }
      const c3 = range(31, (n) => Math.round((n + 3) ** 2 / 12)), a = vis(at, 0, 2); if (a > 0) { bars(g, c3, { y: 200, h: 170, top: 91, o: a, upto: at(0) * 32 }); const w = 340 / 31; if (at(1) > 0) g.line(range(Math.max(2, Math.round(at(1) * 31)), (n) => [30 + w * (n + 0.5), 200 - (170 * (n + 3) ** 2) / 12 / 91]), { c: 'pink', w: 2, o: a }); }
      const b = vis(at, 2, 3); if (b > 0) { line(3, 5, 29, b, at(2) * 31); }
      notes(g, at, [[0, '\\frac{1}{(1 - x)(1 - x^2)(1 - x^3)}', 'yellow', 1, 0], [1, '\\text{nearest to } \\tfrac{(n + 3)^2}{12}', 'pink', 2, 0], [2, '3 \\cdot 5 - 3 - 5 = 7', 'yellow', 3, 0]], { y: 244, size: 19 });
    },
  },
};
