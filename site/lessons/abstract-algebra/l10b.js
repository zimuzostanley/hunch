// Chapter 10, second part: Groebner bases, Buchberger's criterion, elimination, ideals of points and curves.
import { HUES, clamp, hud, link, math, node, range, rowC, slider, word } from './lib.js';
import { mono, stair } from './l10.js';
const plot = (g, f, [x, y, w, h], [x0, x1], [y0, y1], o = {}) => { hud(g); let run = []; const flush = () => { if (run.length > 1) g.line(run, { c: 'blue', w: 2.5, ...o }); run = []; }; range(161, (i) => { const t = x0 + ((x1 - x0) * i) / 160, [p, q] = f(t); if (!Number.isFinite(q) || q < y0 || q > y1 || p < x0 || p > x1) return flush(); run.push([x + (w * (p - x0)) / (x1 - x0), y + h - (h * (q - y0)) / (y1 - y0)]); }); flush(); return (p, q) => [x + (w * (p - x0)) / (x1 - x0), y + h - (h * (q - y0)) / (y1 - y0)]; };
const under = (G, n, m) => range(n, (a) => range(m, (b) => [a, b])).flat().filter(([a, b]) => !G.some(([p, q]) => a >= p && b >= q));

export default {
  10.4: {
    title: 'A good set of generators',
    beats: [
      { say: 'Fix an order. Let $\\mathrm{lm}(f)$ be the largest monomial of $f$. Here $I = (xy - 1,\\ y^2 - 1)$. The leading monomials $xy$ and $y^2$ make a staircase.' },
      { say: 'But $I$ contains more: $y(xy - 1) - x(y^2 - 1) = x - y$. Its leading monomial $x$ does not lie on the staircase of $xy$ and $y^2$.' },
      { say: 'A Gröbner basis of $I$ is a finite set $G \\subseteq I$ such that the leading monomial of every nonzero $f \\in I$ is divisible by $\\mathrm{lm}(g)$ for some $g \\in G$. Here $\\{x - y,\\ y^2 - 1\\}$ is one.' },
      { say: 'Then remainders are unique. If $r$ and $r\'$ are remainders of $f$, then $r - r\' \\in I$. If it were not $0$, its leading monomial would be divisible by some $\\mathrm{lm}(g)$. But no monomial of $r$ or $r\'$ is.' },
      { say: 'So $f \\in I$ exactly when the remainder is $0$. Such a $G$ always exists: by Hilbert the ideal of all leading monomials has finitely many generators.' },
      { say: 'The monomials under the staircase are called standard. Every $f$ is equal mod $I$ to exactly one combination of them, its remainder. So they form a basis of $F[x, y]/I$. Here $1$ and $y$.' },
      { say: 'Choose leading monomials $x^a$, $x^by^c$, $y^d$ and count the dots beneath.' },
    ],
    controls: [slider('a', '$a$', 1, 6, 1, 5), slider('b', '$b$', 0, 5, 1, 2), slider('c', '$c$', 0, 5, 1, 2), slider('d', '$d$', 1, 6, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, X = 230, W = { align: 'left', size: 15 }; if (end) { const G = [[v.a, 0], [v.b, v.c], [0, v.d]], n = under(G, 7, 7).length; stair(g, G, { rest: 1 }); G.forEach(([a, b], i) => math(g, mono(a, b), X, 44 + 32 * i, { ...W, size: 18, c: HUES[i] })); rowC(g, 0.6, `\\dim F[x, y]/I = ${n}`, 1, 'yellow', 19); return; }
      const good = at(2), G = good ? [[1, 0], [0, 2]] : [[1, 1], [0, 2]]; const P = stair(g, G, { o: good ? 1 : at(0), n: 5, m: 5, s: 30, rest: at(5), cols: good ? ['green', 'yellow'] : HUES }); if (!good && at(1)) g.circle(P(1, 0), 13, { c: 'red', w: 3, o: at(1) }); math(g, 'xy - 1,\\quad y^2 - 1', X, 36, { ...W, c: 'blue', o: at(0) }); math(g, 'x - y \\in I', X, 68, { ...W, c: 'red', o: at(1) }); math(g, 'G = \\{x - y,\\ y^2 - 1\\}', X, 104, { ...W, c: 'green', o: good }); math(g, '\\text{standard: }1,\\ y', X, 138, { ...W, c: 'yellow', o: at(5) }); rowC(g, 0, "r - r' \\in I,\\ \\text{no monomial divisible} \\Rightarrow r = r'", at(3), 'ink', 15); rowC(g, 1.1, 'f \\in I \\iff r = 0', at(4), 'green', 18); rowC(g, 2.2, '\\dim F[x, y]/I = 2', at(5), 'yellow', 17);
    }, fade: [2],
  },
  10.5: {
    title: "Buchberger's test",
    beats: [
      { say: 'How can a new leading monomial arise? When two leading terms cancel. For $f$ and $g$ with first coefficients $1$ let $m$ be the least common multiple of $\\mathrm{lm}(f)$ and $\\mathrm{lm}(g)$.' },
      { say: 'The S-polynomial is $S(f, g) = \\frac{m}{\\mathrm{lm}(f)}f - \\frac{m}{\\mathrm{lm}(g)}g$. The two terms with $m$ cancel. For $f = xy - 1$, $g = y^2 - 1$: $m = xy^2$ and $S = yf - xg = x - y$.' },
      { say: 'Buchberger: $G$ is a Gröbner basis exactly when all $S(g_i, g_j)$ have remainder $0$. One way is clear, since they lie in $I$.' },
      { say: 'Now let all leave $0$. Write $f \\in I$ as $\\sum h_ig_i$ so that the largest monomial $\\delta$ of the $h_ig_i$ is as small as possible. If $\\delta = \\mathrm{lm}(f)$, some $\\mathrm{lm}(g_i)$ divides $\\mathrm{lm}(f)$.' },
      { say: 'If $\\delta$ is larger, the terms with $\\delta$ cancel. So the top part is made of multiples of S-polynomials. They leave $0$, so they are combinations with smaller monomials. That gives a smaller $\\delta$. Contradiction.' },
      { say: 'So there is an algorithm: compute all S-polynomials, add the remainders that are not $0$, repeat. Each new one enlarges the ideal of leading monomials. $F[x, y]$ is Noetherian, so this ends.' },
      { say: 'Choose two leading monomials and see $m$ and the two factors.' },
    ],
    controls: [slider('a', '$a$', 0, 5, 1, 3), slider('b', '$b$', 0, 5, 1, 1), slider('c', '$c$', 0, 5, 1, 1), slider('d', '$d$', 0, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [a, b, c, d] = end ? [v.a, v.b, v.c, v.d] : [1, 1, 0, 2], m = [Math.max(a, c), Math.max(b, d)], o = end ? 1 : at(0), k = end ? 1 : at(0), P = stair(g, [[a, b], [c, d]], { o, n: 5, m: 5, s: 30 }); link(g, P(a, b), P(...m), { gap: 9, c: 'blue', w: 3, upto: k }); link(g, P(c, d), P(...m), { gap: 9, c: 'yellow', w: 3, upto: k }); g.circle(P(...m), 13, { c: 'red', w: 3, o: k }); const X = 226, W = { align: 'left', size: 15 }; if (end) { math(g, mono(a, b), X, 44, { ...W, size: 18, c: 'blue' }); math(g, mono(c, d), X, 78, { ...W, size: 18, c: 'yellow' }); math(g, `m = ${mono(...m)}`, X, 116, { ...W, size: 18, c: 'red' }); const co = (p, q) => { const s = mono(p, q); return s === '1' ? '' : `${s}\\,`; }; rowC(g, 0.6, `S = ${co(m[0] - a, m[1] - b)}f - ${co(m[0] - c, m[1] - d)}g`, 1, 'green', 18); return; }
      math(g, 'f = xy - 1', X, 36, { ...W, c: 'blue', o }); math(g, 'g = y^2 - 1', X, 62, { ...W, c: 'yellow', o }); math(g, 'm = xy^2', X, 94, { ...W, c: 'red', o }); math(g, 'S = yf - xg = x - y', X, 126, { ...W, c: 'green', o: at(1) }); if (at(5)) { g.circle(P(1, 0), 13, { c: 'green', w: 3, o: at(5) }); math(g, '\\text{new: }x', X, 158, { ...W, c: 'green', o: at(5) }); } rowC(g, 0, 'G\\text{ Gröbner} \\iff \\text{all }S(g_i, g_j)\\text{ leave }0', at(2), 'yellow', 15); rowC(g, 1.1, 'f = \\sum h_ig_i\\text{ with }\\delta\\text{ smallest}', at(3), 'ink', 15); rowC(g, 2.2, '\\delta > \\mathrm{lm}(f)\\text{: replace S-polynomials, }\\delta\\text{ falls}', at(4), 'red', 15);
    },
  },
  10.6: {
    title: 'Removing a variable',
    beats: [
      { say: 'Where do the circle $x^2 + y^2 = 5$ and the hyperbola $xy = 2$ meet? We want an equation for $y$ alone.' },
      { say: 'Take the lexicographic order with $x > y$. A polynomial whose leading monomial has no $x$ contains no $x$ at all. So the members of a Gröbner basis without $x$ give everything in $I$ without $x$.' },
      { say: 'Here $y(x^2 + y^2 - 5) - x(xy - 2) = y^3 - 5y + 2x$. So $2x = 5y - y^3$ on both curves. Put this into $xy = 2$: $y^4 - 5y^2 + 4 = 0$.' },
      { say: 'So $y = \\pm1, \\pm2$, and $x = \\frac{5y - y^3}2$. The Gröbner basis is $\\{x + \\frac{y^3 - 5y}2,\\ y^4 - 5y^2 + 4\\}$. Four standard monomials: $1, y, y^2, y^3$. Four points.' },
      { say: 'In general the number of standard monomials counts the solutions over an algebraically closed field, each with its multiplicity. When two points come together, one counts double.' },
      { say: 'Change the radius. How many points are real?' },
    ],
    controls: [slider('n', '$x^2 + y^2$', 1, 9, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 5 - (at(4) ? 1 * at(4) : 0), box = [14, 10, 196, 196], R = [-3.3, 3.3], o = end ? 1 : at(0); const T = plot(g, (t) => [t, 0], box, R, R, { c: 'soft', w: 1.5, o }); plot(g, (t) => [0, t], box, R, R, { c: 'soft', w: 1.5, o }); g.circle(T(0, 0), (196 / 6.6) * Math.sqrt(n), { c: 'blue', w: 2.5, o }); plot(g, (t) => [t, 2 / t], box, R, R, { c: 'pink', o }); const D = n * n - 16, ys = D >= -1e-9 ? [1, -1].flatMap((e) => { const s = Math.sqrt((n + e * Math.sqrt(Math.max(D, 0))) / 2); return [s, -s]; }) : []; ys.forEach((y) => { const p = T(2 / y, y); if (!end && at(1) && !at(4)) g.line([p, T(-3.3, y)], { c: 'green', w: 1.5, dash: [4, 4], o: at(1) }); g.dot(p, { c: 'yellow', r: 6, o }); }); const X = 226, W = { align: 'left', size: 15 };
      if (end) { math(g, `x^2 + y^2 = ${n}`, X, 44, { ...W, c: 'blue', size: 17 }); math(g, 'xy = 2', X, 74, { ...W, c: 'pink', size: 17 }); math(g, `y^4 - ${n === 1 ? '' : n}y^2 + 4 = 0`, X, 114, { ...W, c: 'green', size: 16 }); rowC(g, 0.6, D > 0 ? '\\text{four real points}' : D === 0 ? '\\text{two real points, each counts double}' : '\\text{four solutions, none of them real}', 1, D > 0 ? 'yellow' : 'red', 17); return; }
      math(g, 'x^2 + y^2 = 5', X, 36, { ...W, c: 'blue', o: at(4) ? 1 - at(4) : o }); math(g, 'x^2 + y^2 = 4', X, 36, { ...W, c: 'blue', o: at(4) }); math(g, 'xy = 2', X, 62, { ...W, c: 'pink', o }); math(g, 'y^4 - 5y^2 + 4 = 0', X, 100, { ...W, c: 'green', o: at(2) * (1 - at(4)) }); math(g, 'y^4 - 4y^2 + 4 = 0', X, 100, { ...W, c: 'green', o: at(4) }); math(g, 'y = \\pm1, \\pm2', X, 130, { ...W, c: 'yellow', o: at(3) * (1 - at(4)) }); math(g, '(y^2 - 2)^2 = 0', X, 130, { ...W, c: 'yellow', o: at(4) }); rowC(g, 0, '\\text{no }x\\text{ in }\\mathrm{lm}(g) \\Rightarrow \\text{no }x\\text{ in }g', at(1), 'ink', 16); rowC(g, 1.1, '\\text{standard: }1,\\ y,\\ y^2,\\ y^3', at(3), 'yellow', 16); rowC(g, 2.2, '\\text{dots beneath} = \\text{solutions with multiplicity}', at(4), 'red', 15);
    },
  },
  10.7: {
    title: 'From curves and points to ideals',
    beats: [
      { say: 'The point $(t^2, t^3)$ runs along a curve with a sharp corner, a cusp. Its equation: $y^2 = t^6 = x^3$.' },
      { say: 'This gives a homomorphism $F[x, y] \\to F[t]$ with $x \\mapsto t^2$, $y \\mapsto t^3$. Its kernel is $(y^2 - x^3)$: modulo this each polynomial is $a(x) + b(x)y$, and even and odd powers of $t$ do not mix.' },
      { say: 'The image is the ring of polynomials in $t$ without the term $t$. So it is not all of $F[t]$, though the map of points hits every point of the curve once.' },
      { say: 'A finite set $S$ of points also has an ideal: all $f$ that are $0$ on $S$. The values on $S$ can be chosen freely, so $F[x, y]/I(S)$ has dimension $|S|$. This is the Chinese remainder theorem.' },
      { say: 'And an ideal of monomials: $(xy, yz)$. A prime that contains it contains $x$ or $y$, and $y$ or $z$. The smallest ones are $(y)$ and $(x, z)$: a plane and a line.' },
      { say: 'Choose $m$ and $n$ without common factor: $x = t^m$, $y = t^n$. Which powers of $t$ are missing?' },
    ],
    controls: [slider('m', '$m$', 2, 7, 1, 3), slider('n', '$n$', 2, 7, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const { m, n } = v, gc = (a, b) => (b ? gc(b, a % b) : a), have = new Set(); range(31, (i) => range(31, (j) => have.add(m * i + n * j))); range(30, (k) => node(g, String(k), [32 + 37 * (k % 10), 44 + 44 * Math.floor(k / 10)], { r: 15, size: 13, c: have.has(k) ? 'green' : 'red', fill: have.has(k) ? 0.3 : 0.6 })); const miss = range(60).filter((k) => !have.has(k)).length; rowC(g, 0, `t^{${m}},\\ t^{${n}}`, 1, 'ink', 18); rowC(g, 1.3, gc(m, n) === 1 ? `${miss}\\text{ powers missing} = \\tfrac{(${m} - 1)(${n} - 1)}2` : `\\text{common factor }${gc(m, n)}\\text{: endlessly many missing}`, 1, 'red', 17); return; }
      if (at(4)) { const o = at(4), A = [54, 150], Q = [[30, 176], [150, 176], [196, 120], [76, 120]]; g.poly(Q, { c: 'blue', fill: 0.25, w: 2, o }); g.line([[112, 200], [112, 30]], { c: 'pink', w: 4, o }); math(g, 'y = 0', 170, 190, { size: 15, c: 'blue', o }); math(g, 'x = z = 0', 158, 44, { size: 15, c: 'pink', o }); g.dot([112, 148], { c: 'yellow', r: 6, o }); void A; math(g, 'xy = 0,\\ yz = 0', 236, 70, { align: 'left', size: 16, o }); math(g, '(y)\\text{ and }(x, z)', 236, 110, { align: 'left', size: 17, c: 'yellow', o }); rowC(g, 0.5, '\\text{two smallest primes} = \\text{two pieces}', o, 'yellow', 17); return; }
      if (at(3)) { const o = at(3), S = [[60, 60], [140, 44], [100, 120], [170, 150], [50, 164]], val = [2, 0, 5, 1, 3]; g.line([[20, 190], [204, 190]], { c: 'soft', w: 1.5, o }); g.line([[24, 194], [24, 16]], { c: 'soft', w: 1.5, o }); S.forEach((p, i) => { g.dot(p, { c: 'yellow', r: 7, o: clamp(o * 6 - i) }); math(g, String(val[i]), p[0] + 16, p[1] - 10, { size: 15, c: 'green', o: clamp(o * 6 - i) }); }); math(g, 'f(p_i) = \\text{any values}', 232, 60, { align: 'left', size: 15, c: 'green', o }); math(g, '|S| = 5', 232, 96, { align: 'left', size: 17, c: 'yellow', o }); rowC(g, 0.5, '\\dim F[x, y]/I(S) = |S|', o, 'yellow', 18); return; }
      const o = at(0), T = plot(g, (t) => [t, 0], [14, 10, 180, 196], [-1, 3], [-4, 4], { c: 'soft', w: 1.5, o }); plot(g, (t) => [0, t * 2 - 2], [14, 10, 180, 196], [-1, 3], [-4, 4], { c: 'soft', w: 1.5, o }); hud(g); const pts = range(81, (i) => -1.55 + (3.1 * i) / 80).map((t) => T(t * t, t ** 3)); g.line(pts, { c: 'blue', w: 3, o, upto: o }); const t = -1.55 + 3.1 * clamp(o), p = T(t * t, t ** 3); g.dot(p, { c: 'yellow', r: 6, o }); const W = { align: 'left', size: 15 }, X = 216; math(g, 'x = t^2,\\ y = t^3', X, 40, { ...W, size: 17, o }); math(g, 'y^2 = x^3', X, 72, { ...W, size: 18, c: 'yellow', o }); range(7, (k) => node(g, k ? (k > 1 ? `t^${k}` : 't') : '1', [X + 6 + 27 * k, 130], { r: 12, size: 11.5, c: k === 1 ? 'red' : 'green', fill: 0.4, o: at(2) })); rowC(g, 0, 'F[x, y]/(y^2 - x^3) \\cong F[t^2, t^3]', at(1), 'green', 17); rowC(g, 1.2, 't\\text{ is missing}', at(2), 'red', 17);
    }, fade: [3, 4],
  },
};
void word;
