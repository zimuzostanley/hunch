// Chapter 13, first part: partitions as rows of dots, products that count, matching partitions, Euler's pentagonal numbers and Franklin's move, the recurrence for p(n).
import { boxes, chooser, clamp, hud, math, notes, range, slider, vis } from './lib.js';
/** All partitions of n with parts at most k, the largest part first. */
export const parts = (n, k = n) => (n === 0 ? [[]] : range(Math.min(n, k), (i) => Math.min(n, k) - i).flatMap((a) => parts(n - a, a).map((t) => [a, ...t])));
export const conj = (l) => range(l[0] ?? 0, (j) => l.filter((a) => a > j).length);
/** Partitions of n into parts k with ok(k), each used at most `most` times. */
export const cnt = (n, ok = () => true, most = Infinity) => { let w = range(n + 1, (i) => (i ? 0 : 1)); for (let k = 1; k <= n; k++) if (ok(k)) { const v = w.slice(); for (let i = k; i <= n; i++) v[i] = v[i - k] + w[i] - (i >= k * (most + 1) ? w[i - k * (most + 1)] : 0); w = v; } return w[n]; };
/** Rows of dots, the top left dot at (x, y). look(i, j) may give c, o, r. */
export const dots = (g, l, x, y, { d = 14, r = 4.2, c = 'yellow', o = 1, look = () => ({}) } = {}) => { hud(g); if (o <= 0) return; l.forEach((a, i) => range(a).forEach((j) => { const k = look(i, j) ?? {}; if ((k.o ?? 1) > 0) g.dot([x + j * d, y + i * d], { c: k.c ?? c, r: k.r ?? r, o: o * (k.o ?? 1) }); })); };
/** Bars of the values v over [x0, x1]; negative ones hang below the line. */
export const bars = (g, v, { x0 = 30, x1 = 370, y = 190, h = 150, c = 'blue', o = 1, upto = Infinity, hi = -1, top } = {}) => { hud(g); if (o <= 0) return; const m = top ?? Math.max(1, ...v.map(Math.abs)), w = (x1 - x0) / v.length; v.forEach((t, i) => { if (i > upto) return; const H = Math.min(h, (Math.abs(t) / m) * h); if (H > 0) g.rect(x0 + i * w + 1, t >= 0 ? y - H : y, Math.max(1, w - 2), H, { c: i === hi ? 'yellow' : t < 0 ? 'pink' : c, fill: 0.6, w: 1, o }); }); g.line([[x0, y], [x1, y]], { c: 'soft', w: 1.2, o }); };
const flip = (g, l, x, y, t, { d = 16, r = 5, c = 'yellow', o = 1 } = {}) => l.forEach((a, i) => range(a).forEach((j) => g.dot([x + d * (j + (i - j) * t), y + d * (i + (j - i) * t)], { c, r, o })));
const P = range(41, (n) => cnt(n)), sum = (l) => l.reduce((a, b) => a + b, 0);
const distinct = (n) => parts(n).filter((l) => new Set(l).size === l.length), odd = (n) => parts(n).filter((l) => l.every((a) => a % 2));
const merge = (l) => { const c = {}; for (const u of l) c[u] = (c[u] ?? 0) + 1; return Object.entries(c).flatMap(([u, k]) => range(6).filter((a) => (k >> a) & 1).map((a) => 2 ** a * u)).sort((a, b) => b - a); };
/** Franklin's move: smallest part s, run sigma from the top; null where it fails. */
export const move = (l) => { const k = l.length, s = l[k - 1]; let g = 1; while (g < k && l[g] === l[g - 1] - 1) g++; if (g === k && (s === g || s === g + 1)) return { s, g, out: null }; return { s, g, out: s <= g ? l.slice(0, -1).map((a, i) => (i < s ? a + 1 : a)) : [...l.map((a, i) => (i < g ? a - 1 : a)), g] }; };
const KINDS = [['\\prod \\frac{1}{1 - x^k}', () => true, Infinity], ['\\prod (1 + x^k)', () => true, 1], ['\\prod \\frac{1}{1 - x^{2k-1}}', (k) => k % 2, Infinity], ['\\prod_{k \\le 3} \\frac{1}{1 - x^k}', (k) => k <= 3, Infinity]];

export default {
  13: {
    title: 'Partitions as rows of dots',
    beats: [
      { say: 'A partition of $n$ writes $n$ as a sum of whole parts, the order not counted. Draw each part as a row of dots, the largest on top. Here $5 = 3 + 1 + 1$.' },
      { say: 'These are all the partitions of $5$. There are seven, so $p(5) = 7$.' },
      { say: 'Flip a picture at its diagonal: rows become columns, and $4 + 1$ turns into $2 + 1 + 1 + 1$. The number of rows becomes the largest part. So at most $k$ parts match parts of size at most $k$.' },
      { say: 'The numbers $p(n)$ grow fast: $p(40) = 37338$. Hardy and Ramanujan found (told) that $p(n)$ is close to $\\frac{1}{4n\\sqrt3}e^{\\pi\\sqrt{2n/3}}$. The dots are $\\log p(n)$, the dashed curve the log of the formula.' },
      { say: 'Choose $n$ and one of its partitions. Its mirror image at the diagonal is drawn beside it.' },
    ],
    controls: [slider('n', '$n$', 1, 10, 1, 7), slider('w', 'partition', 1, 42, 1, 5)],
    draw(g, at, v) {
      hud(g); if (at(4) > 0) { const L = parts(v.n), l = L[(Math.round(v.w) - 1) % L.length], c = conj(l); dots(g, l, 34, 30, { d: 13 }); dots(g, c, 226, 30, { d: 13, c: 'blue' }); g.line([[200, 24], [200, 200]], { c: 'soft', w: 1, o: 0.5 }); math(g, `${v.n} = ${l.join(' + ')}`, 200, 228, { size: 15, c: 'yellow' }); math(g, `${v.n} = ${c.join(' + ')}`, 200, 254, { size: 15, c: 'blue' }); math(g, `p(${v.n}) = ${L.length}`, 200, 282, { size: 14, c: 'soft' }); return; }
      const a = vis(at, 0, 1); if (a > 0) dots(g, [3, 1, 1], 160, 50, { d: 30, r: 9, o: a, look: (i, j) => ({ o: clamp(at(0) * 7 - i * 3 - j) }) });
      const b = vis(at, 1, 2); if (b > 0) parts(5).forEach((l, i) => dots(g, l, 22 + i * 54, 70, { d: 9, r: 3.4, o: b * clamp(at(1) * 8 - i), c: i % 2 ? 'blue' : 'yellow' }));
      const c = vis(at, 2, 3); if (c > 0) { g.line([[140, 40], [270, 170]], { c: 'soft', w: 1.2, o: c * 0.6, dash: [5, 5] }); flip(g, [4, 1], 150, 50, at(2), { d: 26, r: 8, o: c }); }
      const d = vis(at, 3, 4); if (d > 0) { const X = (n) => 40 + 8.2 * n, Y = (t) => 200 - 14 * t; g.line([[36, 200], [380, 200]], { c: 'soft', w: 1.2, o: d }); g.line([[40, 204], [40, 30]], { c: 'soft', w: 1.2, o: d }); g.line(range(40, (i) => [X(i + 1), Y(Math.PI * Math.sqrt((2 * (i + 1)) / 3) - Math.log(4 * (i + 1) * Math.sqrt(3)))]), { c: 'pink', w: 2.4, o: d * clamp(at(3) * 2 - 0.6), dash: [6, 5] }); range(40, (i) => i + 1).forEach((n) => g.dot([X(n), Y(Math.log(P[n]))], { c: 'yellow', r: 2.4, o: d * clamp(at(3) * 42 - n) })); }
      notes(g, at, [[0, '5 = 3 + 1 + 1', 'yellow', 1, 0], [1, 'p(5) = 7', 'yellow', 2, 0], [2, '4 + 1 \\;\\leftrightarrow\\; 2 + 1 + 1 + 1', 'yellow', 3, 0], [3, 'p(n) \\approx \\tfrac{1}{4n\\sqrt3}e^{\\pi\\sqrt{2n/3}}', 'pink', 4, 0]], { y: 246, size: 20 });
    }, fade: [3],
  },
  13.1: {
    title: 'Products that count',
    beats: [
      { say: 'Multiply the series $1 + x^k + x^{2k} + \\dots$ for $k = 1, 2, 3, \\dots$ A term of the product takes one power from each row.' },
      { say: 'Taking $x^{2 \\cdot 1}$, $x^{1 \\cdot 2}$ and $x^{1 \\cdot 3}$ gives $x^7$: the part $1$ twice, $2$ once, $3$ once. Each partition of $7$ gives exactly one such term.' },
      { say: 'Each row adds up to $\\frac{1}{1 - x^k}$. So the coefficient of $x^n$ in the product of all $\\frac{1}{1 - x^k}$ is $p(n)$: the bars.' },
      { say: 'Now let each row have only two entries, $1$ and $x^k$. Then each part is used at most once, and the product counts the partitions into distinct parts.' },
      { say: 'But $1 + x^k = \\frac{1 - x^{2k}}{1 - x^k}$. Above the bar stand only even exponents, and they cancel the even ones below. Euler: distinct parts are as many as odd parts.' },
      { say: 'Another match, found by Rogers and Ramanujan (told). Above: parts that differ by at least $2$. Below: parts that leave $1$ or $4$ mod $5$. For $n = 9$ there are five of each, and they agree for every $n$.' },
      { say: 'Now forbid the part $1$ above. Then the match is with the parts that leave $2$ or $3$ mod $5$ (told). For $n = 9$ there are three of each.' },
      { say: 'Choose a product and $n$. The yellow bar is the coefficient of $x^n$. Here "once" means that each part is used at most once, and "to 3" that the parts are $1, 2, 3$.' },
    ],
    controls: [chooser('k', 'parts', ['any', 'once', 'odd', 'to 3'], 1), slider('n', '$n$', 1, 20, 1, 8)],
    draw(g, at, v) {
      hud(g); if (at(7) > 0) { const [t, ok, most] = KINDS[Math.round(v.k)], c = range(21, (n) => cnt(n, ok, most)); bars(g, c, { x0: 30, x1: 370, y: 196, h: 150, hi: v.n }); math(g, `${t}:\\quad x^{${v.n}} \\to ${c[v.n]}`, 200, 236, { size: 18, c: 'yellow' }); return; }
      const rows = [['1', 'x', 'x^2', 'x^3', 'x^4', '\\dots'], ['1', 'x^2', 'x^4', 'x^6', '\\dots'], ['1', 'x^3', 'x^6', '\\dots']], pick = [2, 1, 1], b = vis(at, 0, 2);
      if (b > 0) { boxes(g, rows, { x: 70, y: 30, w: 52, h: 38, size: 15, tex: true, o: b, look: (i, j) => ({ o: clamp(at(0) * 5 - i * 1.5 - j / 3), c: at(1) > 0 && pick[i] === j ? 'yellow' : 'soft', fill: at(1) > 0 && pick[i] === j ? 0.45 * clamp(at(1) * 4 - i) : 0.08 }) }); range(3).forEach((i) => math(g, `k = ${i + 1}`, 38, 49 + 38 * i, { size: 14, c: 'soft', o: b * clamp(at(0) * 5 - i * 1.5) })); dots(g, [3, 2, 1, 1], 250, 160, { d: 13, o: b * clamp(at(1) * 3 - 1.6) }); }
      const c = vis(at, 2, 3); if (c > 0) bars(g, P.slice(0, 21), { o: c, upto: at(2) * 22, y: 196 });
      const d = vis(at, 3, 4); if (d > 0) { boxes(g, [['1', 'x'], ['1', 'x^2'], ['1', 'x^3'], ['1', 'x^4']], { x: 80, y: 30, w: 60, h: 38, size: 15, tex: true, o: d, look: (i, j) => { const on = (i === 2 ? 0 : 1) === j; return { o: clamp(at(3) * 6 - i), c: on ? 'yellow' : 'soft', fill: on ? 0.45 * clamp(at(3) * 6 - i - 1) : 0.08 }; } }); range(4).forEach((i) => math(g, `k = ${i + 1}`, 46, 49 + 38 * i, { size: 14, c: 'soft', o: d * clamp(at(3) * 6 - i) })); dots(g, [4, 2, 1], 260, 70, { d: 20, r: 6, o: d * clamp(at(3) * 4 - 3) }); }
      [[5, (l) => l.every((a, i) => !i || l[i - 1] - a >= 2), [1, 4]], [6, (l) => l.every((a, i) => !i || l[i - 1] - a >= 2) && l.at(-1) > 1, [2, 3]]].forEach(([b2, far, rs]) => { const o = vis(at, b2, b2 + 1); if (o <= 0) return; const A = parts(9).filter(far), C = parts(9).filter((l) => l.every((a) => rs.includes(a % 5))), w = 372 / A.length, x0 = (w - 58) / 2 + 17; A.forEach((l, i) => dots(g, l, x0 + i * w, 36, { d: 6.6, r: 2.7, o: o * clamp(at(b2) * 5 - i / 2) })); C.forEach((l, i) => dots(g, l, x0 + i * w, 104, { d: 6.6, r: 2.7, c: 'blue', o: o * clamp(at(b2) * 5 - 2 - i / 2) })); g.line([[20, 82], [380, 82]], { c: 'soft', w: 1, o: o * 0.5 }); });
      const e = vis(at, 4, 5); if (e > 0) { const top = range(3, (i) => `1 - x^{${2 * (i + 1)}}`), low = range(7, (i) => (i ? `1 - x^{${i + 1}}` : '1 - x')); boxes(g, [top], { x: 40, y: 50, w: 80, h: 36, size: 14, tex: true, o: e, c: 'blue' }); boxes(g, [low], { x: 10, y: 120, w: 54, h: 36, size: 12, tex: true, o: e, look: (i, j) => ({ c: j % 2 ? 'blue' : 'yellow' }) }); g.line([[10, 104], [390, 104]], { c: 'soft', w: 1.6, o: e }); range(3).forEach((i) => { const o = e * clamp(at(4) * 5 - 1 - i), xs = [40 + 80 * i + 40, 10 + 54 * (2 * i + 1) + 27]; g.line([[xs[0] - 30, 76], [xs[0] + 30, 60]], { c: 'red', w: 2.4, o }); g.line([[xs[1] - 22, 146], [xs[1] + 22, 130]], { c: 'red', w: 2.4, o }); }); }
      notes(g, at, [[1, 'x^2 \\cdot x^2 \\cdot x^3 = x^7 \\;\\leftrightarrow\\; 3 + 2 + 1 + 1', 'yellow', 2, 0], [2, '\\prod_{k \\ge 1} \\frac{1}{1 - x^k} = \\sum_n p(n)x^n', 'yellow', 3, 0], [3, 'x \\cdot x^2 \\cdot x^4 = x^7 \\;\\leftrightarrow\\; 4 + 2 + 1', 'yellow', 4, 0], [4, '\\prod (1 + x^k) = \\prod \\frac{1}{1 - x^{2k-1}}', 'yellow', 5, 0], [5, '\\text{parts } 2 \\text{ apart} \\;\\leftrightarrow\\; \\text{parts } 1, 4, 6, 9, 11, \\dots', 'yellow', 6, 0], [6, '\\text{the same without } 1 \\;\\leftrightarrow\\; \\text{parts } 2, 3, 7, 8, \\dots', 'yellow', 7, 0]], { y: 240, size: 18 });
    }, fade: [5, 6],
  },
  13.2: {
    title: 'Matching partitions',
    beats: [
      { say: 'Glaisher matched odd parts with distinct parts. In $3 + 3 + 3 + 1 + 1$ merge equal parts: two $3$s make a $6$, two $1$s a $2$. The result $6 + 3 + 2$ has distinct parts.' },
      { say: 'How to merge is told by base $2$: the part $3$ occurs $3 = 2 + 1$ times, so it becomes $2 \\cdot 3$ and $1 \\cdot 3$. A whole number is a power of $2$ times an odd number in one way only, so the map can be undone.' },
      { say: 'The flip at the diagonal is another match. It sends $5 + 3 + 3 + 1$, with $4$ parts, to $4 + 3 + 3 + 1 + 1$, with the largest part $4$.' },
      { say: 'Choose $n$ and a partition of $n$ into odd parts. Merging gives the one with distinct parts on the right.' },
    ],
    controls: [slider('n', '$n$', 1, 16, 1, 9), slider('w', 'partition', 1, 30, 1, 4)],
    draw(g, at, v) {
      hud(g); if (at(3) > 0) { const L = odd(v.n), l = L[(Math.round(v.w) - 1) % L.length], m = merge(l); dots(g, l, 24, 24, { d: 11, r: 3.6, look: (i) => ({ c: ['yellow', 'blue', 'pink', 'green', 'red'][Math.floor(l[i] / 2) % 5] }) }); dots(g, m, 216, 24, { d: 11, r: 3.6, look: (i) => { let u = m[i]; while (u % 2 === 0) u /= 2; return { c: ['yellow', 'blue', 'pink', 'green', 'red'][Math.floor(u / 2) % 5] }; } }); math(g, `${l.join(' + ')}`, 200, 238, { size: 15, c: 'ink' }); math(g, `\\to ${m.join(' + ')}`, 200, 266, { size: 15, c: 'yellow' }); return; }
      const a = vis(at, 0, 1); if (a > 0) { dots(g, [3, 3, 3, 1, 1], 40, 50, { d: 20, r: 6, o: a, look: (i) => ({ c: i < 3 ? 'yellow' : 'blue' }) }); g.arrow([140, 100], [200, 100], { c: 'soft', w: 2, o: a * clamp(at(0) * 3 - 1) }); dots(g, [6, 3, 2], 220, 60, { d: 20, r: 6, o: a * clamp(at(0) * 3 - 1.5), look: (i) => ({ c: i < 2 ? 'yellow' : 'blue' }) }); }
      const b = vis(at, 1, 2); if (b > 0) boxes(g, [['part', 'times', 'base 2', 'new parts'], ['3', '3', '2 + 1', '6, 3'], ['1', '2', '2', '2']], { x: 40, y: 50, w: 82, h: 38, size: 15, o: b, look: (i, j) => ({ o: clamp(at(1) * 5 - i * 1.3 - j / 3), c: i === 0 ? 'soft' : j === 3 ? 'yellow' : 'blue', fill: i === 0 ? 0.05 : 0.2 }) });
      const c = vis(at, 2, 3); if (c > 0) { g.line([[110, 30], [260, 180]], { c: 'soft', w: 1.2, o: c * 0.6, dash: [5, 5] }); flip(g, [5, 3, 3, 1], 120, 40, at(2), { d: 26, r: 7, o: c }); }
      notes(g, at, [[0, '3 + 3 + 3 + 1 + 1 \\to 6 + 3 + 2', 'yellow', 1, 0], [1, 'm = 2^a \\cdot u, \\quad u \\text{ odd}', 'yellow', 2, 0], [2, '5 + 3 + 3 + 1 \\;\\leftrightarrow\\; 4 + 3 + 3 + 1 + 1', 'yellow', 3, 0]], { y: 246, size: 19 });
    },
  },
  13.3: {
    title: 'How large p(n) can be',
    beats: [
      { say: 'Put a number $x$ between $0$ and $1$ into $F(x) = \\sum p(n)x^n$. The blocks $p(n)x^n$ are all positive, and stacked they give $F(x)$. So each single block fits below: $p(n)x^n \\le F(x)$.' },
      { say: 'In logs: $\\log p(n) \\le \\log F(x) + n\\log\\frac1x$. For $x$ near $1$ the blue part is large, for small $x$ the pink part. The yellow sum stays above $\\log p(n)$ everywhere. Here $n = 20$.' },
      { say: 'Now bound the blue part. Each factor gives a row: $\\log\\frac{1}{1 - y} = y + \\frac{y^2}{2} + \\frac{y^3}{3} + \\dots$ with $y = x, x^2, x^3, \\dots$ Add up by columns: the $j$-th is $\\frac1j \\cdot \\frac{x^j}{1 - x^j}$.' },
      { say: 'The $j$ bars $1, x, \\dots, x^{j-1}$ are all at least as high as the last one. So $\\frac{1 - x^j}{1 - x} = 1 + x + \\dots + x^{j-1} \\ge jx^{j-1}$, and the $j$-th column is at most $\\frac{1}{j^2} \\cdot \\frac{x}{1 - x}$.' },
      { say: 'Squares with the sides $1, \\frac12, \\frac13, \\dots$ have the total area $\\frac{\\pi^2}{6}$. So $\\log F(x) \\le \\frac{\\pi^2}{6} \\cdot \\frac{x}{1 - x}$.' },
      { say: 'Write $x = \\frac{1}{1 + t}$. Then $\\frac{x}{1 - x} = \\frac1t$, and $\\log\\frac1x = \\log(1 + t) \\le t$, as the curve lies below its tangent. So $\\log p(n) \\le \\frac{\\pi^2}{6t} + nt$ for every $t > 0$.' },
      { say: 'The product of the two terms does not depend on $t$. So the sum is smallest where they are equal, at $t = \\frac{\\pi}{\\sqrt{6n}}$. There it is $\\pi\\sqrt{\\frac{2n}{3}}$, the same root as in the formula told before.' },
      { say: 'Choose $n$ and $t$. The yellow curve is the bound, and the dashed line is $\\log p(n)$. No $t$ brings the curve below the line.' },
    ],
    controls: [slider('n', '$n$', 2, 40, 1, 20), slider('t', '$t$', 0.08, 1, 0.01, 0.6, (x) => x.toFixed(2))],
    draw(g, at, v) {
      hud(g); const A = Math.PI ** 2 / 6, logF = (x) => range(200, (j) => x ** (j + 1) / ((j + 1) * (1 - x ** (j + 1)))).reduce((a, b) => a + b, 0);
      const plot = (fs, lo, hi, k, o, upto = 1) => { const X = (t) => 40 + (330 * (t - lo)) / (hi - lo), Y = (y) => 200 - k * y; g.line([[36, 200], [376, 200]], { c: 'soft', w: 1.2, o }); fs.forEach(([f, c]) => { const p = range(80, (i) => lo + ((hi - lo) * i) / 79).filter((t) => k * f(t) <= 184).map((t) => [X(t), Y(f(t))]); if (p.length > 1) g.line(p, { c, w: c === 'yellow' ? 2.6 : 1.8, o, upto }); }); return [X, Y]; };
      const bound = (n, k, o, upto) => { const r = plot([[(t) => A / t, 'blue'], [(t) => n * t, 'pink'], [(t) => A / t + n * t, 'yellow']], 0.08, 1, k, o, upto), y = r[1](Math.log(P[n])); g.line([[40, y], [370, y]], { c: 'ink', w: 1.4, o: o * 0.8, dash: [5, 5] }); return r; };
      if (at(7) > 0) { const { n, t } = v, s = A / t + n * t, [X, Y] = bound(n, 5, 1); if (5 * s <= 184) { g.line([[X(t), 200], [X(t), Y(s)]], { c: 'yellow', w: 1.2, o: 0.6 }); g.dot([X(t), Y(s)], { c: 'yellow', r: 5 }); } math(g, `\\tfrac{\\pi^2}{6t} + ${n}t = ${s.toFixed(2)}`, 120, 244, { size: 16, c: 'yellow' }); math(g, `\\log p(${n}) = ${Math.log(P[n]).toFixed(2)}`, 290, 244, { size: 16, c: 'ink' }); return; }
      const a = vis(at, 0, 1); if (a > 0) { const T = range(16, (n) => P[n] * 0.6 ** n), k = 24; let y = 200; T.forEach((h, n) => { const c = n === 5 ? 'yellow' : 'blue', o = a * clamp(at(0) * 18 - n); g.rect(26 + 16 * n, 200 - h * k, 14, h * k, { c, fill: 0.5, w: 1, o }); g.rect(320, y - h * k, 44, h * k, { c, fill: 0.5, w: 1, o }); y -= h * k; }); g.line([[20, 200], [376, 200]], { c: 'soft', w: 1.2, o: a }); math(g, '0', 33, 214, { size: 12, c: 'soft', o: a }); math(g, '5', 113, 214, { size: 12, c: 'yellow', o: a }); math(g, '10', 193, 214, { size: 12, c: 'soft', o: a }); math(g, 'F(x)', 342, 214, { size: 13, c: 'soft', o: a }); }
      const b = vis(at, 1, 2); if (b > 0) { const [, Y] = plot([[logF, 'blue'], [(x) => 20 * Math.log(1 / x), 'pink'], [(x) => logF(x) + 20 * Math.log(1 / x), 'yellow']], 0.5, 0.9, 11, b, at(1)); g.line([[40, Y(Math.log(P[20]))], [370, Y(Math.log(P[20]))]], { c: 'ink', w: 1.4, o: b * 0.8, dash: [5, 5] }); math(g, 'x = \\tfrac12', 48, 216, { size: 12, c: 'soft', o: b }); math(g, 'x = \\tfrac{9}{10}', 364, 216, { size: 12, c: 'soft', o: b }); }
      const c = vis(at, 2, 3); if (c > 0) { const ex = (i, j) => { const e = (i + 1) * (j + 1), p = e === 1 ? 'x' : `x^{${e}}`; return j ? `\\tfrac{${p}}{${j + 1}}` : p; }; boxes(g, range(4, (i) => range(5, (j) => ex(i, j))), { x: 70, y: 22, w: 56, h: 38, size: 15, tex: true, o: c, look: (i, j) => ({ o: clamp(at(2) * 8 - i - j / 5), c: at(2) > 0.6 && j === 1 ? 'yellow' : 'soft', fill: j === 1 ? 0.35 * clamp(at(2) * 5 - 3.5) : 0.06 }) }); range(4).forEach((i) => math(g, i ? `y = x^${i + 1}` : 'y = x', 38, 41 + 38 * i, { size: 13, c: 'soft', o: c * clamp(at(2) * 8 - i) })); math(g, '\\tfrac12 \\cdot \\tfrac{x^2}{1 - x^2}', 154, 196, { size: 14, c: 'yellow', o: c * clamp(at(2) * 5 - 4) }); }
      const d = vis(at, 3, 4); if (d > 0) { const x = 0.8; range(6).forEach((i) => { const h = 150 * x ** i, o = d * clamp(at(3) * 10 - i); g.rect(60 + 46 * i, 190 - h, 42, h, { c: 'blue', fill: 0.25, w: 1.2, o }); g.rect(60 + 46 * i, 190 - 150 * x ** 5, 42, 150 * x ** 5, { c: 'yellow', fill: 0.4, w: 0, o: o * clamp(at(3) * 3 - 2) }); math(g, ['1', 'x'][i] ?? `x^${i}`, 81 + 46 * i, 204, { size: 13, c: 'soft', o }); }); g.line([[52, 190 - 150 * x ** 5], [344, 190 - 150 * x ** 5]], { c: 'yellow', w: 2, o: d * clamp(at(3) * 3 - 2), dash: [5, 5] }); }
      const e = vis(at, 4, 5); if (e > 0) { let x = 46; range(9, (i) => i + 1).forEach((j) => { const s = 108 / j, o = e * clamp(at(4) * 10 - j + 1); g.rect(x, 180 - s, s, s, { c: 'blue', fill: 0.35, w: 1.4, o }); if (j < 5) math(g, j === 1 ? '1' : `\\tfrac{1}{${j * j}}`, x + s / 2, 180 - s / 2, { size: j < 4 ? 14 : 11, c: 'ink', o }); x += s + 2; }); }
      const f = vis(at, 5, 6); if (f > 0) { const X = (t) => 60 + 140 * t, Y = (y) => 196 - 76 * y; g.line([[56, 196], [376, 196]], { c: 'soft', w: 1.2, o: f }); g.line([[60, 200], [60, 30]], { c: 'soft', w: 1.2, o: f }); g.line([[X(0), Y(0)], [X(2.1), Y(2.1)]], { c: 'pink', w: 2, o: f, upto: at(5) * 1.5 }); g.line(range(50, (i) => [X((i * 2.1) / 49), Y(Math.log(1 + (i * 2.1) / 49))]), { c: 'blue', w: 2.6, o: f, upto: clamp(at(5) * 2 - 0.6) }); math(g, 't', X(2.1) + 14, Y(2.1) + 2, { size: 15, c: 'pink', o: f }); math(g, '\\log(1 + t)', X(1.9), Y(0.75), { size: 14, c: 'blue', o: f * clamp(at(5) * 3 - 2) }); }
      const h = vis(at, 6, 7); if (h > 0) { const [X, Y] = bound(20, 7, h, clamp(at(6) * 2)), t0 = Math.PI / Math.sqrt(120), t = t0 + 0.5 * (1 - clamp(at(6) * 2 - 1)), s = A / t + 20 * t, o = h * clamp(at(6) * 4 - 1); g.line([[X(t), 200], [X(t), Y(s)]], { c: 'yellow', w: 1.2, o }); g.dot([X(t), Y(s)], { c: 'yellow', r: 5, o }); g.dot([X(t), Y(A / t)], { c: 'blue', r: 4, o }); g.dot([X(t), Y(20 * t)], { c: 'pink', r: 4, o }); }
      notes(g, at, [[0, 'p(5)x^5 \\le F(x)', 'yellow', 1, 0], [1, '\\log F(x)', 'blue', 2, 0], [2, '\\log F(x) = \\sum_{j \\ge 1} \\tfrac1j \\cdot \\tfrac{x^j}{1 - x^j}', 'yellow', 3, 0], [3, '1 + x + \\dots + x^5 \\ge 6x^5', 'yellow', 4, 0], [4, '1 + \\tfrac14 + \\tfrac19 + \\dots = \\tfrac{\\pi^2}{6}', 'yellow', 5, 0], [5, '\\log p(n) \\le \\tfrac{\\pi^2}{6t} + nt', 'yellow', 6, 0], [6, '\\log p(n) \\le \\pi\\sqrt{\\tfrac{2n}{3}}', 'yellow', 7, 0]], { y: 246, size: 18 });
      if (b > 0) { math(g, '20\\log\\tfrac1x', 90, 246, { size: 16, c: 'pink', o: b }); math(g, '\\log p(20)', 310, 246, { size: 16, c: 'ink', o: b }); }
    }, fade: [1, 6],
  },
  13.4: {
    title: 'Pentagonal numbers',
    beats: [
      { say: 'Multiply out $(1 - x)(1 - x^2)(1 - x^3)\\cdots$ one factor at a time. Almost everything cancels: only $1 - x - x^2 + x^5 + x^7 - x^{12} - x^{15} + \\dots$ is left.' },
      { say: 'The exponents $1, 5, 12, 22, \\dots$ are the pentagonal numbers $\\frac{j(3j - 1)}{2}$: rows from $2j - 1$ down to $j$. With $j < 0$ they give $2, 7, 15, \\dots$' },
      { say: 'Why? The coefficient of $x^n$ counts partitions into distinct parts, $+1$ for an even number of parts and $-1$ for an odd number. Mark the smallest part $s$ and the slope $\\sigma$ from the top right.' },
      { say: "Franklin's move: if $s \\le \\sigma$, lay the smallest row along the slope. Else take the slope off as a new smallest row. The number of parts changes by one, so the two partitions cancel." },
      { say: 'The move fails only when the slope runs into the smallest row and $s = \\sigma$ or $s = \\sigma + 1$. These are the pentagonal shapes, one for each $j$. They are left over.' },
      { say: 'Choose $n$ and a partition of $n$ into distinct parts. On the right is where the move sends it.' },
    ],
    controls: [slider('n', '$n$', 3, 15, 1, 10), slider('w', 'partition', 1, 30, 1, 4)],
    draw(g, at, v) {
      hud(g); const mark = (l, i, j) => { const { s, g: sg } = move(l), sl = i < sg && j === l[i] - 1, sm = i === l.length - 1; return { c: sl && sm ? 'red' : sl ? 'blue' : sm ? 'pink' : 'yellow' }; };
      if (at(5) > 0) { const L = parts(v.n).filter((l) => new Set(l).size === l.length), l = L[(Math.round(v.w) - 1) % L.length], { s, g: sg, out } = move(l); dots(g, l, 24, 30, { d: 12, r: 4, look: (i, j) => mark(l, i, j) }); if (out) dots(g, out, 220, 30, { d: 12, r: 4 }); math(g, `s = ${s}, \\ \\sigma = ${sg}`, 200, 230, { size: 15, c: 'soft' }); math(g, out ? `${l.join(' + ')} \\to ${out.join(' + ')}` : `${l.join(' + ')}: \\text{ no move}`, 200, 258, { size: 15, c: out ? 'yellow' : 'red' }); return; }
      const a = vis(at, 0, 1); if (a > 0) { const K = Math.max(1, Math.round(at(0) * 40)), c = range(41, (i) => (i ? 0 : 1)); for (let k = 1; k <= K; k++) for (let i = 40; i >= k; i--) c[i] -= c[i - k]; bars(g, c, { y: 112, h: 88, top: 4, o: a }); }
      const b = vis(at, 1, 2); if (b > 0) [1, 2, 3, 4].forEach((j, t) => { const o = b * clamp(at(1) * 5 - t), x = [30, 70, 130, 230][t]; dots(g, range(j, (i) => 2 * j - 1 - i), x, 60, { d: 13, r: 4.4, o }); math(g, String((j * (3 * j - 1)) / 2), x + (2 * j - 2) * 6.5, 40, { size: 16, c: 'yellow', o }); });
      const c = vis(at, 2, 4); if (c > 0) { const l = [7, 6, 5, 2], t = at(3); dots(g, l, 90, 50, { d: 24, r: 7, o: c, look: (i, j) => (i === 3 ? { o: 0 } : mark(l, i, j)) }); range(2).forEach((j) => g.dot([90 + 24 * (j + (l[j] - j) * t), 50 + 24 * (3 + (j - 3) * t)], { c: 'pink', r: 7, o: c })); }
      const d = vis(at, 4, 5); if (d > 0) dots(g, [5, 4, 3], 140, 60, { d: 26, r: 8, o: d * clamp(at(4) * 3), look: (i, j) => mark([5, 4, 3], i, j) });
      notes(g, at, [[0, '1 - x - x^2 + x^5 + x^7 - x^{12} - x^{15} + \\dots', 'yellow', 1, 0], [1, '\\frac{j(3j - 1)}{2} = 1, 5, 12, 22', 'yellow', 2, 0], [2, 's = 2, \\ \\sigma = 3', 'soft', 3, 0], [3, '7 + 6 + 5 + 2 \\to 8 + 7 + 5', 'yellow', 4, 0], [4, '5 + 4 + 3: \\ s = \\sigma = 3, \\text{ no move}', 'red', 5, 0]], { y: 246, size: 18 });
    },
  },
  13.5: {
    title: 'A recurrence for p(n)',
    beats: [
      { say: 'Multiply $\\sum p(n)x^n$ by $\\prod(1 - x^k) = 1 - x - x^2 + x^5 + x^7 - \\dots$ Each factor cancels one of $\\frac{1}{1 - x^k}$, so the product is $1$. The lowest row shows the coefficients $e_n$ of $\\prod(1 - x^k)$.' },
      { say: 'Read off $x^{12}$: $p(12) - p(11) - p(10) + p(7) + p(5) - p(0) = 0$. Solve for $p(12)$: then the green ones come with a plus, the red ones with a minus.' },
      { say: 'So each $p(n)$ follows from a few earlier ones. MacMahon filled a table up to $p(200) = 3972999029388$ this way, and Hardy and Ramanujan checked their formula against it (told).' },
      { say: 'Choose $n$. The coloured boxes are the earlier values the recurrence uses.' },
    ],
    controls: [slider('n', '$n$', 1, 39, 1, 12)],
    draw(g, at, v) {
      hud(g); const pent = []; for (let j = 1; j < 9; j++) pent.push([(j * (3 * j - 1)) / 2, j % 2 ? 1 : -1], [(j * (3 * j + 1)) / 2, j % 2 ? 1 : -1]); const grid = (n, o, f) => boxes(g, range(5, (i) => range(8, (j) => (8 * i + j <= 39 ? String(P[8 * i + j]) : null))), { x: 16, y: 26, w: 46, h: 36, size: 12, o, look: (i, j) => f(8 * i + j) });
      const use = (n, m) => { const t = pent.find(([q]) => n - q === m); return m === n ? { c: 'yellow', fill: 0.5 } : t ? { c: t[1] > 0 ? 'green' : 'red', fill: 0.4 } : { c: 'soft', fill: 0.05 }; };
      if (at(3) > 0) { const n = v.n, l = pent.filter(([q]) => q <= n), pos = l.filter((t) => t[1] > 0).reduce((s, [q]) => s + P[n - q], 0), neg = l.filter((t) => t[1] < 0).reduce((s, [q]) => s + P[n - q], 0); grid(n, 1, (m) => (m > n ? { o: 0.25 } : use(n, m))); math(g, `p(${n}) = ${pos} - ${neg} = ${P[n]}`, 200, 236, { size: 18, c: 'yellow' }); return; }
      const a = vis(at, 0, 2); if (a > 0) { const e = range(13, (n) => (n ? 0 : 1)); for (let k = 1; k <= 12; k++) for (let i = 12; i >= k; i--) e[i] -= e[i - k]; boxes(g, [range(13, (n) => String(n)), range(13, (n) => String(P[n])), range(13, (n) => String(e[n]).replace('-', '−'))], { x: 42, y: 50, w: 27, h: 32, size: 12, o: a, look: (i, j) => ({ o: i === 2 ? clamp(at(0) * 14 - j) : 1, c: i === 0 ? 'soft' : at(1) > 0 && i === 1 ? use(12, j).c : i === 2 && e[j] ? 'blue' : 'soft', fill: i === 0 ? 0 : at(1) > 0 && i === 1 ? use(12, j).fill * clamp(at(1) * 7 - (12 - j) / 2) : 0.1 }) }); ['n', 'p(n)', 'e_n'].forEach((s, i) => math(g, s, 22, 66 + 32 * i, { size: 13, c: 'soft', o: a })); }
      const b = vis(at, 2, 3); if (b > 0) grid(39, b, (m) => ({ o: clamp(at(2) * 42 - m), c: 'blue', fill: 0.15 }));
      notes(g, at, [[0, '\\sum_n p(n)x^n \\cdot \\prod_k (1 - x^k) = 1', 'yellow', 1, 0], [1, '77 = 56 + 42 - 15 - 7 + 1', 'yellow', 2, 0], [2, 'p(200) = 3972999029388', 'yellow', 3, 0]], { y: 246, size: 19 });
    },
  },
};
