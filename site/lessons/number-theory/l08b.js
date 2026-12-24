// Chapter 8, second part: computing class groups, forms and ideals, class number one, the 2-part, units, the class number formula, a cubic field.
import { boxes, chooser, clamp, factor, hud, isPrime, link, math, mod, node, notes, pt, range, slider, vis, word } from './lib.js';
import { lat } from './l06.js';
import { cell, cellOf, discOf, forms } from './l08.js';
const PI = Math.PI, SQ = Math.SQRT2, I = (n) => range(n, (i) => i + 1), sq = (d) => `\\sqrt{${d}}`, BOX = [8, 8, 252, 252];
/** log of the smallest unit above 1 of Z[sqrt d]: the logarithms of one period of complete quotients added up. */
const kept = new Map(), reg = (d) => { if (kept.has(d)) return kept.get(d); const w = Math.sqrt(d), a0 = Math.floor(w); let m = 0, q = 1, a = a0, s = 0; do { m = a * q - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q); s += Math.log((m + w) / q); } while (a !== 2 * a0); kept.set(d, s); return s; };
/** Kronecker symbol of a discriminant at n. */
const chi = (D, n) => factor(n).reduce((s, [p, k]) => s * (p === 2 ? (D % 2 === 0 ? 0 : mod(D, 8) === 1 ? 1 : -1) : D % p === 0 ? 0 : range(p).some((x) => mod(x * x - D, p) === 0) ? 1 : -1) ** k, 1);
const formT = ([a, b, c]) => { const t = (k, s) => `${Math.abs(k) === 1 ? '' : Math.abs(k)}${s}`; return `${t(a, 'x^2')}${b ? ` ${b < 0 ? '-' : '+'} ${t(b, 'xy')}` : ''} + ${t(c, 'y^2')}`; };
const GR = [[-14, [4]], [-5, [2]], [-23, [3]], [-21, [2, 2]], [-26, [6]], [-30, [2, 2]], [-41, [8]], [-47, [5]], [-65, [2, 4]]], axes = (g, c, o = 1) => { g.line([[8, c[1]], [252, c[1]]], { c: 'faint', w: 1.5, o }); g.line([[c[0], 8], [c[0], 252]], { c: 'faint', w: 1.5, o }); };
const curve = (g, c, s, k, o) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => g.line(range(41, (i) => { const x = Math.exp(Math.log(118 / s) * (i / 20 - 1)) * Math.sqrt(k); return [c[0] + a * s * x, c[1] - (b * s * k) / x]; }).filter(([x, y]) => x > 8 && x < 252 && y > 8 && y < 252), { c: 'blue', w: 2, o }));
const CUBE8 = range(8, (i) => [i & 1, (i >> 1) & 1, (i >> 2) & 1]);
// The totally real cubic field of discriminant 49: logarithms of the units 2cos(2 pi/7) and 2cos(4 pi/7) at its three places.
const T7 = [1, 2, 3].map((k) => Math.log(Math.abs(2 * Math.cos((2 * PI * k) / 7)))), U7 = [[T7[0], T7[1], T7[2]], [T7[1], T7[2], T7[0]]].map(([x, y, z]) => [(x - y) / SQ, (x + y - 2 * z) / Math.sqrt(6)]);

export default {
  8.9: {
    title: 'A class group, step by step',
    beats: [
      { say: 'Take $\\mathbb Q(\\sqrt{-14})$. The bound is $M = \\frac2\\pi\\sqrt{56} \\approx 4.8$. So every class contains an ideal of norm at most $4$, and the primes above $2$ and $3$ generate the class group.' },
      { say: 'Is $P_2$, the prime of norm $2$, principal? Its generator would have the norm $2$. But the norms are $x^2 + 14y^2$, and neither $2$ nor $3$ is among them. So $P_2$ and $P_3$ are not principal.' },
      { say: 'Numbers give relations. $2 + \\sqrt{-14}$ has the norm $18 = 2 \\cdot 3^2$, and $3$ does not divide it. So only one of the primes above $3$ occurs, twice: $(2 + \\sqrt{-14}) = P_2P_3^2$.' },
      { say: 'So $[P_2][P_3]^2 = 1$. Also $P_2^2 = (2)$, so $[P_2]$ is its own inverse. Together $[P_3]^2 = [P_2]$. Walk round with $[P_3]$: four steps lead home.' },
      { say: 'Two steps do not, because $[P_2] \\ne 1$. So $[P_3]$ has order $4$, and all classes are its powers. The class group is cyclic of order $4$.' },
      { say: 'Finding no relation proves nothing: perhaps one exists further out. Two classes are different only when a norm argument says so.' },
      { say: 'Choose the field. The primes up to $M$ give the generators; the picture shows the group they generate.' },
    ],
    controls: [chooser('d', '$d$', GR.map(([d]) => d), 4)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const [d, G] = GR[Math.round(v.d)], D = discOf(d), M = (2 / PI) * Math.sqrt(-D), P = I(Math.floor(M)).filter(isPrime), K = G.length; range(K === 1 ? 1 : G[0]).forEach((j) => { const n = G.at(-1), c = [K === 1 ? 200 : 120 + 160 * j, 128], R = K === 1 ? 66 : 48, p = range(n, (i) => pt(c, R, 90 - (360 * i) / n)); p.forEach((q, i) => { if (n > 1) link(g, q, p[(i + 1) % n], { gap: 13, bend: n === 2 ? 14 : 4, c: 'blue', w: 2 }); }); p.forEach((q, i) => node(g, i || j ? '' : '1', q, { r: 11, c: i || j ? 'pink' : 'yellow', size: 15 })); }); math(g, `d = ${d}:\\quad M \\approx ${M.toFixed(1)}`, 200, 28, { size: 20 }); math(g, `\\text{primes: } ${P.map((p) => `${p}${chi(D, p) < 0 ? '\\ (\\text{stays})' : ''}`).join(',\\ ')}`, 200, 224, { size: 17, c: 'soft' }); math(g, `h = ${G.join(' \\cdot ')}${K > 1 ? ` = ${G.reduce((a, b) => a * b)}` : ''}`, 200, 260, { size: 22, c: 'yellow' }); return; }
      const a = vis(at, 0, 1), b = vis(at, 1, 3), c = at(3); if (a > 0) { const X = (x) => 40 + 56 * x; g.rect(X(0), 104, (X(4.76) - X(0)) * clamp(at(0) * 1.5), 52, { c: 'pink', fill: 0.18, w: 1.5, o: a }); g.line([[30, 156], [380, 156]], { c: 'soft', w: 2, o: a }); range(7).forEach((i) => { g.line([[X(i), 151], [X(i), 161]], { c: 'soft', w: 2, o: a }); math(g, String(i), X(i), 178, { size: 17, c: [2, 3].includes(i) ? 'yellow' : 'soft', o: a }); }); [[1, 130, '(1)'], [2, 130, 'P_2'], [3, 130, 'P_3'], [3, 84, '\\bar P_3'], [4, 130, 'P_2^2']].forEach(([x, y, s], i) => node(g, s, [X(x), y], { r: 18, size: 15, c: i && i < 4 ? 'yellow' : 'soft', o: a * clamp(at(0) * 7 - i - 1) })); math(g, 'M \\approx 4.8', X(4.76), 90, { size: 18, c: 'pink', o: a }); math(g, '\\text{norm}', 352, 200, { size: 15, c: 'soft', o: a }); math(g, 'P_2^2 = (2),\\qquad P_3\\bar P_3 = (3)', 200, 226, { size: 19, o: a }); }
      if (b > 0) { boxes(g, [['', 0, 1, 2, 3, 4, 5], ...range(3, (y) => [y, ...range(6, (x) => x * x + 14 * y * y)])], { x: 32, y: 40, w: 48, h: 38, size: 17, o: b, look: (i, j) => { const hot = at(2) > 0 && i === 2 && j === 3; return { c: hot ? 'yellow' : i && j ? 'blue' : 'faint', fill: hot ? 0.6 : 0.16, w: hot ? 3 : 1.2, o: i && j ? clamp(at(1) * 10 - i - j) : 1 }; } }); math(g, 'x', 356, 26, { size: 16, c: 'soft', o: b }); math(g, 'y', 18, 178, { size: 16, c: 'soft', o: b }); math(g, 'x^2 + 14y^2 \\ne 2,\\ 3', 200, 224, { size: 20, c: 'red', o: b * (1 - at(2)) }); math(g, '18 = 2 \\cdot 3^2:\\quad (2 + \\sqrt{-14}) = P_2P_3^2', 200, 224, { size: 19, c: 'yellow', o: b * at(2) }); }
      if (c > 0) { const p = range(4, (i) => pt([130, 130], 80, 90 - 90 * i)), N = ['1', '[P_3]', '[P_2]', '[P_3]^3'], cols = ['yellow', 'pink', 'green', 'pink']; p.forEach((q, i) => link(g, q, p[(i + 1) % 4], { gap: 28, bend: 14, c: 'blue', w: 2.6, o: c, upto: c * 5 - i })); p.forEach((q, i) => node(g, N[i], q, { r: 25, size: 16, c: cols[i], o: c })); math(g, '\\cdot [P_3]', 130, 130, { size: 19, c: 'blue', o: c }); notes(g, at, [[3, '[P_3]^2 = [P_2]', 'green', undefined, 0], [4, '[P_2] \\ne 1', 'red', undefined, 1], [4, 'h = 4', 'yellow', undefined, 2], [5, 'x^2 + 14y^2 \\ne 2', 'red', undefined, 3]], { x: 318, y: 76, dy: 40, size: 18 }); }
    }, fade: [1, 3],
  },
  '8.10': {
    title: 'Forms and ideals are the same thing',
    beats: [
      { say: 'Take the ideal $P = (3, 1 + \\sqrt{-14})$, a lattice with the basis $3$ and $1 + \\sqrt{-14}$. Its points are $\\alpha = 3x + (1 + \\sqrt{-14})y$.' },
      { say: 'The norm of $\\alpha$ is $9x^2 + 6xy + 15y^2$. Divide by $N(P) = 3$: a form $3x^2 + 2xy + 5y^2$. Its value at each point says how large the point is.' },
      { say: 'Another basis of $P$ gives an equivalent form. The factor $\\gamma$ in $\\gamma P$ cancels, since norm and $N(\\gamma P)$ grow alike. So a class of ideals gives one class of forms.' },
      { say: 'Back again: the form $ax^2 + bxy + cy^2$ of discriminant $D$ gives the ideal with the basis $a$ and $\\frac{b + \\sqrt D}2$. Its norm is $a$, and its form is the one we started with.' },
      { say: 'The basis is always taken anticlockwise. The mirror image $\\bar P$ then gives $3x^2 - 2xy + 5y^2$. This is a different class, the inverse one, as $P\\bar P = (3)$.' },
      { say: 'So for $D < 0$ the class number is the number of reduced forms: $h(-56) = 4$. Chapter 5 has counted ideal classes all along.' },
      { say: 'Choose the field: all reduced forms of its discriminant, each with the cell of its ideal.' },
    ],
    controls: [chooser('d', '$d$', [-5, -6, -10, -14, -17, -21, -23, -30, -31, -39], 6)],
    draw(g, at, v) {
      hud(g); const show = (D, y0, o) => { const L = forms(D), n = L.length, W = 380 / Math.min(4, n), k = Math.min(18, 150 / Math.sqrt(-D)); L.forEach((f, i) => { const [u, w] = cellOf(f, k), x = 10 + W * ((i % 4) + 0.5), y = y0; cell(g, [x - (u[0] + w[0]) / 2, y], [u, w], { c: i ? 'pink' : 'yellow', o }); math(g, formT(f), clamp(x, 62, 336), y + (i % 2 ? 44 : 20), { size: 15, o }); }); };
      if (at(6) > 0) { const d = [-5, -6, -10, -14, -17, -21, -23, -30, -31, -39][Math.round(v.d)], D = discOf(d); show(D, 142, 1); math(g, `d = ${d},\\ D = ${D},\\ h = ${forms(D).length}`, 200, 34, { size: 20, c: 'yellow' }); return; }
      const e = at(5); if (e > 0) { show(-56, 142, e); math(g, 'h(-56) = 4', 200, 230, { size: 23, c: 'yellow', o: e }); return; }
      const s = 25, c = [130, 160], W = Math.sqrt(14), P = lat(g, c, [3 * s, 0], [s, s * W], { box: [8, 8, 252, 256], o: 1, r: 5, look: () => ({ c: 'yellow', o: 0.9 }) }); lat(g, c, [s, 0], [0, s * W], { box: [8, 8, 252, 256], r: 2 }); if (at(3) > 0 || at(2) === 0) cell(g, c, [[3 * s, 0], [s, s * W]], { fill: 0.25 }); if (at(2) > 0 && at(3) < 1) cell(g, c, [[3 * s, 0], [-2 * s, s * W]], { c: 'green', o: at(2) * (1 - at(3)) });
      if (at(4) > 0) cell(g, c, [[3 * s, 0], [-s, s * W]].map(([x, y]) => [x, y]), { c: 'pink', o: at(4), fill: 0.2 }); const q = vis(at, 1, 2); if (q > 0) [[1, 0], [0, 1], [-1, 1], [1, -1], [0, -1], [-1, 0], [1, 1]].forEach(([x, y]) => { const z = P(x, y); if (z[0] < 14 || z[0] > 246) return; g.dot(z, { c: 'back', r: 12, o: q }); g.dot(z, { c: 'yellow', r: 12, ring: true, w: 2, o: q }); g.text(String(3 * x * x + 2 * x * y + 5 * y * y), z, { size: 14, o: q }); });
      notes(g, at, [[0, '3x + (1 + \\sqrt{-14})y', 'yellow', undefined, 0], [1, '3x^2 + 2xy + 5y^2', 'ink', undefined, 1], [2, '3x^2 - 4xy + 6y^2', 'green', 3, 2], [3, '3,\\ \\tfrac{2 + \\sqrt{-56}}2', 'blue', undefined, 2], [4, '3x^2 - 2xy + 5y^2', 'pink', undefined, 3]], { x: 325, y: 70, dy: 44, size: 14.5 });
    }, fade: [5],
  },
  8.11: {
    title: 'Why n² + n + 41 gives so many primes',
    beats: [
      { say: 'Euler\'s polynomial $n^2 + n + 41$. For $n = 0, 1, 2, \\dots, 39$ every value is a prime. This is no accident.' },
      { say: 'The values are norms: $n^2 + n + 41 = N(n + \\omega)$ with $\\omega = \\frac{1 + \\sqrt{-163}}2$. The numbers $n + \\omega$ form the first row above the real line.' },
      { say: 'The field $\\mathbb Q(\\sqrt{-163})$ has $M \\approx 8.1$. Mod $2, 3, 5, 7$ the polynomial has no root, so these primes stay prime and are principal. So $h = 1$.' },
      { say: 'Let $n < 40$, and let $p$ be the smallest prime factor of $n^2 + n + 41$. If the value were composite, then $p^2 \\le n^2 + n + 41 < 41^2$. So $p < 41$.' },
      { say: 'But $p$ has a root, so $p = P\\bar P$, and $h = 1$ makes it a norm: $p = x^2 + xy + 41y^2$ with $y \\ne 0$. That is at least $\\frac{163}4y^2 > 40$. So $p \\ge 41$, a contradiction.' },
      { say: 'Class number one holds for exactly nine imaginary fields: $d = -1, -2, -3, -7, -11, -19, -43, -67, -163$. (Not proved here.) Are there infinitely many real quadratic ones? Open in December 2026.' },
      { say: 'The same works for $n^2 + n + q$ with $n \\le q - 2$, whenever $1 - 4q$ gives class number one. Choose $q$.' },
    ],
    controls: [chooser('q', '$q$', [2, 3, 5, 11, 13, 17, 23, 31, 41], 5)],
    draw(g, at, v) {
      hud(g); const grid = (q, N, o, go = 1) => { const k = Math.min(10, N), R = Math.ceil(N / k), w = 37, x0 = 200 - (k * w) / 2, y0 = 118 - (R * 38) / 2; boxes(g, range(R, (i) => range(k, (j) => (i * k + j < N ? (i * k + j) ** 2 + i * k + j + q : null))), { x: x0, y: y0, w, h: 38, size: 14, o, look: (i, j) => { const n = i * k + j, ok = isPrime(n * n + n + q); return { c: ok ? 'yellow' : 'red', fill: ok ? 0.3 : 0.55, o: clamp(go * (N + 4) - n) }; } }); };
      if (at(6) > 0) { const q = [2, 3, 5, 11, 13, 17, 23, 31, 41][Math.round(v.q)], N = Math.min(q - 1, 40), D = 1 - 4 * q, h = forms(D).length, bad = range(N).filter((n) => !isPrime(n * n + n + q)).length; grid(q, N, 1); math(g, `n^2 + n + ${q},\\quad 0 \\le n \\le ${q - 2}`, 200, 22, { size: 18 }); math(g, `D = ${D}:\\quad h = ${h}${bad ? `,\\quad ${bad} \\text{ composite}` : ''}`, 200, 236, { size: 21, c: h === 1 ? 'yellow' : 'red' }); return; }
      const a = vis(at, 0, 1); if (a > 0) { grid(41, 40, a, at(0) * 1.2); math(g, 'n^2 + n + 41', 200, 236, { size: 21, c: 'yellow', o: a }); }
      const b = vis(at, 1, 2); if (b > 0) { const s = 24, c = [128, 220], H = 150; g.line([[8, 220], [392, 220]], { c: 'faint', w: 1.5, o: b }); lat(g, c, [s, 0], [s / 2, H], { box: [8, 40, 392, 240], o: b, r: 4, look: (x, y) => ({ c: y === 1 ? 'yellow' : 'soft', r: y === 1 ? 6 : 4, o: 0.9 }) }); const k = Math.min(9, Math.floor(at(1) * 10)); g.line([c, [c[0] + s * (k + 0.5), 70]], { c: 'pink', w: 2.5, o: b }); math(g, `${k ? `N(${k} + \\omega)` : 'N(\\omega)'} = ${k * k + k + 41}`, 200, 34, { size: 21, c: 'pink', o: b }); math(g, '0', 118, 234, { size: 16, c: 'soft', o: b }); }
      const c = vis(at, 2, 3); if (c > 0) { boxes(g, [['', ...range(7)], ...[2, 3, 5, 7].map((p) => [p, ...range(7, (n) => (n < p ? (n * n + n + 41) % p : null))])], { x: 36, y: 34, w: 41, h: 36, size: 17, o: c, look: (i, j) => ({ c: i && j ? 'blue' : 'faint', fill: 0.22, o: i && j ? clamp(at(2) * 14 - i - j) : 1 }) }); math(g, 'n^2 + n + 41 \\bmod p:\\quad \\text{never } 0', 200, 240, { size: 20, c: 'yellow', o: c }); }
      const d = vis(at, 3, 5); if (d > 0) { const X = (x) => 30 + 7.6 * x; g.line([[24, 130], [388, 130]], { c: 'soft', w: 2, o: d }); [0, 10, 20, 30, 40].forEach((x) => { g.line([[X(x), 125], [X(x), 135]], { c: 'soft', w: 2, o: d }); math(g, String(x), X(x), 150, { size: 16, c: 'soft', o: d }); }); g.rect(X(0), 92, X(41) - X(0) - 3, 30, { c: 'pink', fill: 0.22, w: 2, o: d }); math(g, 'p^2 < 41^2:\\ p < 41', X(20), 74, { size: 19, c: 'pink', o: d }); if (at(4) > 0) { g.rect(X(0), 168, (X(40.75) - X(0)) * at(4), 24, { c: 'red', fill: 0.35, w: 2, o: d }); math(g, 'p = x^2 + xy + 41y^2 \\ge \\tfrac{163}4', X(20), 214, { size: 19, c: 'red', o: d * at(4) }); math(g, '\\text{no room for } p', X(20), 252, { size: 19, c: 'yellow', o: d * at(4) }); } }
      const e = at(5); if (e > 0) { const L = [-1, -2, -3, -7, -11, -19, -43, -67, -163]; L.forEach((k, i) => { const x = 28 + 43 * i, H = Math.sqrt(-discOf(k)) * 11.5; cell(g, [x - 5, 196], [[11, 0], [k % 4 === -3 || mod(k, 4) === 1 ? 5.5 : 0, H]], { o: e * clamp(e * 11 - i) }); math(g, String(k), x, 214, { size: 15, o: e }); }); math(g, 'h = 1', 200, 248, { size: 22, c: 'yellow', o: e }); }
    }, fade: [1, 2, 3, 5],
  },
  8.12: {
    title: 'Classes that are their own inverse',
    beats: [
      { say: 'In $\\mathbb Q(\\sqrt{-30})$ the primes $2, 3, 5$ ramify: $P_2^2 = (2)$, $P_3^2 = (3)$, $P_5^2 = (5)$. So their classes have the square $1$.' },
      { say: 'Multiply some of them: each of the three is in or out. That makes $2^3 = 8$ products, the corners of a cube.' },
      { say: 'One relation is always there: $(\\sqrt{-30}) = P_2P_3P_5$ is principal. So opposite corners belong to the same class, and at most $4$ classes are left.' },
      { say: 'Is there another? If $P_2P_3$ were principal, then $x^2 + 30y^2 = 6$. But for the divisors $m$ of $30$ only $m = 1$ and $m = 30$ occur. So the $4$ classes are different.' },
      { say: 'In general let $t$ primes ramify in an imaginary quadratic field. The classes with square $1$ are exactly the products of ramified primes, and there are $2^{t-1}$ of them. (You build the proof in practice.)' },
      { say: 'So $h$ is a multiple of $2^{t-1}$, and $h$ is odd only if a single prime ramifies.' },
      { say: 'Choose the field and compare $2^{t-1}$ with $h$.' },
    ],
    controls: [chooser('d', '$d$', [-5, -7, -14, -15, -21, -23, -30, -42, -65, -105, -210], 4)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const d = [-5, -7, -14, -15, -21, -23, -30, -42, -65, -105, -210][Math.round(v.d)], D = discOf(d), R = factor(-D).map(([p]) => p), t = R.length, h = forms(D).length, k = 2 ** (t - 1); const w = Math.min(34, 360 / h); range(h).forEach((i) => g.rect(200 + (i - h / 2) * w + 2, 110, w - 4, 38, { c: i < k ? 'yellow' : 'soft', fill: i < k ? 0.5 : 0.15, w: 1.6 })); math(g, `d = ${d},\\quad d_K = ${D}`, 200, 34, { size: 20 }); math(g, `\\text{ramified: } ${R.join(',\\ ')}`, 200, 74, { size: 18, c: 'blue' }); math(g, `2^{t-1} = ${k}`, 200, 186, { size: 21, c: 'yellow' }); math(g, `h = ${h}`, 200, 226, { size: 23 }); return; }
      const N = ['(1)', 'P_2', 'P_3', 'P_2P_3', 'P_5', 'P_2P_5', 'P_3P_5', 'P_2P_3P_5'], n2 = [1, 2, 3, 6, 5, 10, 15, 30], C4 = ['yellow', 'pink', 'green', 'blue'], cls = [0, 1, 2, 3, 3, 2, 1, 0], o = vis(at, 1, 4), P = CUBE8.map(([a, b, c]) => [60 + 110 * a + 52 * c, 216 - 110 * b - 44 * c]);
      const a = vis(at, 0, 1); if (a > 0) [2, 3, 5].forEach((p, i) => { const x = 80 + 120 * i; [-4, 4].forEach((t) => g.line([[x + t, 168], [x + t, 96]], { c: 'yellow', w: 2.6, o: a })); node(g, `P_${p}`, [x, 78], { r: 22, size: 18, c: 'yellow', o: a * clamp(at(0) * 5 - i) }); node(g, String(p), [x, 186], { r: 17, size: 18, o: a }); math(g, `P_${p}^2 = (${p})`, x, 236, { size: 18, o: a }); });
      if (o > 0) { CUBE8.forEach((u, i) => [1, 2, 4].forEach((b) => { if (!(i & b)) g.line([P[i], P[i | b]], { c: 'soft', w: 1.8, o: o * 0.7 }); })); if (at(2) > 0) [0, 1, 2, 3].forEach((i) => g.line([P[i], P[7 - i]], { c: C4[i], w: 2.4, dash: [6, 5], o: o * at(2) })); P.forEach((p, i) => node(g, at(3) > 0 ? String(n2[i]) : N[i], p, { r: 21, size: i === 7 && at(3) === 0 ? 11 : 14, c: at(2) > 0 ? C4[cls[i]] : 'soft', o: o * clamp(at(1) * 10 - i) })); }
      notes(g, at, [[1, '2 \\cdot 2 \\cdot 2 = 8', 'ink', 4, 0], [2, '(\\sqrt{-30}) = P_2P_3P_5', 'yellow', 4, 1], [3, 'x^2 + 30y^2 = m', 'blue', 4, 2], [3, 'm = 1,\\ 30', 'blue', 4, 3]], { x: 318, y: 74, dy: 40, size: 16 });
      const e = at(4); if (e > 0) { [1, 2, 3, 4].forEach((t, i) => { const k = 2 ** (t - 1), y = 50 + 46 * i; math(g, `t = ${t}`, 60, y, { size: 19, o: e }); range(k).forEach((j) => g.rect(116 + 30 * j, y - 13, 26, 26, { c: 'yellow', fill: 0.4, w: 1.6, o: e * clamp(e * 6 - i) })); }); if (at(5) > 0) math(g, '2^{t-1} \\mid h,\\qquad h \\text{ odd} \\Rightarrow t = 1', 200, 250, { size: 21, c: 'yellow', o: at(5) }); }
    }, fade: [1, 4],
  },
  8.13: {
    title: 'Units under the logarithm',
    beats: [
      { say: 'The units of $\\mathbb Z[\\sqrt2]$ have the norm $\\pm1$. In the plane of $(x, x\')$ they lie on the hyperbolas $xx\' = \\pm1$: $1$, then $1 + \\sqrt2$, then $3 + 2\\sqrt2$, and so on.' },
      { say: 'Take logarithms: put $u$ at the point $(\\log|u|, \\log|u\'|)$. Since $|uu\'| = 1$, the two coordinates have the sum $0$. The hyperbolas become one line.' },
      { say: 'And products become sums. The powers of $1 + \\sqrt2$ stand at equal steps. The units $u$ and $-u$ fall together.' },
      { say: 'In a cubic field with three real embeddings the units lie in the plane $x + y + z = 0$ of space. Here they form a lattice in two directions. This is the field of $2\\cos\\frac{2\\pi}7$.' },
      { say: 'In general take $r$ real embeddings and $s$ complex pairs, with $2\\log|\\sigma(u)|$ for each pair. The sum is $\\log|N(u)| = 0$: a space of dimension $r + s - 1$.' },
      { say: 'Dirichlet\'s unit theorem: the units fall on a full lattice there, and only roots of unity fall on $0$. So $\\mathcal O_K^\\times \\cong \\mu_K \\times \\mathbb Z^{r+s-1}$.' },
      { say: 'Choose the field $\\mathbb Q(\\sqrt d)$ and see its units. The step is $R = \\log\\varepsilon$, the regulator.' },
    ],
    controls: [chooser('d', '$d$', [2, 3, 6, 7, 10, 11, 15], 1)],
    draw(g, at, v) {
      hud(g); const c = [130, 130]; if (at(6) > 0) { const d = [2, 3, 6, 7, 10, 11, 15][Math.round(v.d)], R = reg(d), U = { 2: '1 + \\sqrt2', 3: '2 + \\sqrt3', 6: '5 + 2\\sqrt6', 7: '8 + 3\\sqrt7', 10: '3 + \\sqrt{10}', 11: '10 + 3\\sqrt{11}', 15: '4 + \\sqrt{15}' }, s = 22; axes(g, c); g.line([[14, 14], [246, 246]], { c: 'soft', w: 1.5 }); range(13, (i) => i - 6).forEach((k) => { const x = c[0] + s * k * R; if (x > 12 && x < 248) g.dot([x, c[1] + s * k * R], { c: k ? 'yellow' : 'ink', r: 6 }); }); math(g, `\\varepsilon = ${U[d]}`, 324, 90, { size: 18, c: 'yellow' }); math(g, `R \\approx ${R.toFixed(3)}`, 324, 134, { size: 19 }); return; }
      const a = vis(at, 0, 3), t = at(1); if (a > 0) { const s = 26; axes(g, c, a); if (t < 1) curve(g, c, s, 1, a * (1 - t)); if (t > 0) g.line([[14, 14], [246, 246]], { c: 'blue', w: 2, o: a * t }); const U = range(9, (i) => i - 4), w = 1 + SQ; U.forEach((k) => [1, -1].forEach((e) => { const x = e * w ** k, y = e * (k % 2 ? -1 : 1) * w ** -k, L = k * Math.log(w); const p = [c[0] + s * x, c[1] - s * y], q = [c[0] + 26 * L, c[1] + 26 * L]; const z = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; if (z[0] < 8 || z[0] > 252 || z[1] < 8 || z[1] > 252) return; g.dot(z, { c: k ? 'yellow' : 'ink', r: 6, o: a }); })); if (at(2) > 0) range(4, (i) => i).forEach((k) => { const L = Math.log(w) * 26, p = [c[0] + L * k, c[1] + L * k]; link(g, p, [p[0] + L, p[1] + L], { gap: 6, bend: 12, c: 'pink', w: 2.4, o: a * clamp(at(2) * 5 - k) }); }); }
      const b = vis(at, 3, 4); if (b > 0) { const s = 40, E = U7.map(([x, y]) => [s * x, s * y]); lat(g, c, E[0], E[1], { box: BOX, o: b, r: 6, look: (x, y) => ({ c: x || y ? 'yellow' : 'ink', o: 1 }) }); link(g, c, [c[0] + E[0][0], c[1] - E[0][1]], { gap: 6, c: 'pink', w: 2.6, o: b, upto: at(3) * 2 }); link(g, c, [c[0] + E[1][0], c[1] - E[1][1]], { gap: 6, c: 'green', w: 2.6, o: b, upto: at(3) * 2 - 0.5 }); }
      const e = at(4); if (e > 0) { boxes(g, [['', 'r', 's', 'r + s - 1'], ['\\mathbb Q(\\sqrt{-5})', '0', '1', '0'], ['\\mathbb Q(\\sqrt2)', '2', '0', '1'], ['\\mathbb Q(\\sqrt[3]2)', '1', '1', '1'], ['\\mathbb Q(\\sqrt2, \\sqrt3)', '4', '0', '3']], { x: 20, y: 20, w: 90, h: 38, size: 17, tex: true, o: e, look: (i, j) => ({ c: !i || !j ? 'faint' : j === 3 ? 'yellow' : 'blue', fill: 0.22, o: clamp(e * 7 - i) }) }); math(g, '\\mathcal O_K^\\times \\cong \\mu_K \\times \\mathbb Z^{r+s-1}', 200, 250, { size: 22, c: 'yellow', o: at(5) }); }
      notes(g, at, [[0, 'xx\' = \\pm1', 'blue', 1, 0], [0, '(1 + \\sqrt2)^k', 'yellow', 3, 1], [1, '(\\log|u|, \\log|u\'|)', 'blue', 3, 0], [2, '\\text{step } \\log(1 + \\sqrt2)', 'pink', 3, 2], [3, 'x + y + z = 0', 'blue', 4, 0], [3, '\\text{two directions}', 'yellow', 4, 1]], { x: 324, y: 84, dy: 42, size: 17 });
    }, fade: [3, 4],
  },
  8.14: {
    title: 'Why there are that many units',
    beats: [
      { say: 'First: not too many. In a bounded part of the log picture all $|\\sigma(u)|$ are bounded, so the polynomials of these $u$ have bounded whole coefficients. Only finitely many units are there.' },
      { say: 'So the units form a lattice, perhaps of smaller rank. Those that fall on $0$ have all conjugates of size $1$: roots of unity, by Kronecker\'s theorem. Now we must find enough units.' },
      { say: 'Take a box in the plane of $(x, x\')$, large enough for Minkowski. Make it wide and flat with the same area. Each such box catches a number $\\alpha \\ne 0$, and all their norms are at most a fixed $C$.' },
      { say: 'Flatter and flatter boxes give infinitely many different numbers. But there are only finitely many ideals of norm at most $C$. So two of the numbers generate the same ideal.' },
      { say: 'Then $\\beta = u\\alpha$ with a unit $u$. The later number has a smaller conjugate $|\\beta\'| < |\\alpha\'|$. So $|u\'| < 1$, and $u$ is no root of unity.' },
      { say: 'With $r + s$ places do this for each place: a unit $u_i$ that is small at all places but the $i$th. The table has negative numbers off the diagonal and row sums $0$. Any $r + s - 1$ of its rows are independent.' },
      { say: 'Flatten the box $|x| \\le ct$, $|x\'| \\le \\frac ct$ with $c^2 = \\sqrt8$ yourself. It always catches a number of $\\mathbb Z[\\sqrt2]$ with norm at most $2$ in size.' },
    ],
    controls: [slider('t', 'stretch', 0, 1.6, 0.05, 0.4, (x) => Math.exp(x).toFixed(2))],
    draw(g, at, v) {
      hud(g); const c = [130, 130], s = 20, e1 = [s, s], e2 = [s * SQ, -s * SQ], k0 = Math.sqrt(Math.sqrt(8)), bx = (t, o, col = 'pink') => g.rect(c[0] - s * k0 * t, c[1] - (s * k0) / t, 2 * s * k0 * t, (2 * s * k0) / t, { c: col, fill: 0.18, w: 2.4, o }), inside = (a, b, t) => (a || b) && Math.abs(a + b * SQ) <= k0 * t + 1e-9 && Math.abs(a - b * SQ) <= k0 / t + 1e-9;
      if (at(6) > 0) { const t = Math.exp(v.t); axes(g, c); bx(t, 1); lat(g, c, e1, e2, { box: BOX, r: 4, n: 14, look: (a, b) => (inside(a, b, t) ? { c: 'green', r: 7, o: 1 } : { c: a || b ? 'soft' : 'ink' }) }); const hit = range(29).flatMap((a) => range(29, (b) => [a - 14, b - 14])).filter(([a, b]) => inside(a, b, t) && (a > 0 || (a === 0 && b > 0))); hit.slice(0, 4).forEach(([a, b], i) => math(g, `${a || ''}${b ? `${b < 0 ? '-' : a ? '+' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt2` : ''}:\\ N = ${a * a - 2 * b * b}`, 326, 80 + 36 * i, { size: 15, c: 'green' })); return; }
      const a = vis(at, 0, 2); if (a > 0) { const E = U7.map(([x, y]) => [30 * x, 30 * y]); g.circle(c, 74 * clamp(at(0) * 1.5), { c: 'pink', fill: 0.16, w: 2.4, o: a }); lat(g, c, E[0], E[1], { box: BOX, o: a, r: 5, look: (x, y) => { const p = [E[0][0] * x + E[1][0] * y, E[0][1] * x + E[1][1] * y], h = Math.hypot(...p) < 74; return { c: !x && !y && at(1) > 0 ? 'green' : h ? 'yellow' : 'soft', r: !x && !y && at(1) > 0 ? 9 : 5, o: 0.95 }; } }); }
      const T = [1, 1.9, 3.6], b = vis(at, 2, 5); if (b > 0) { axes(g, c, b); T.forEach((t, i) => bx(t, b * clamp(at(2) * 4 - i), ['pink', 'blue', 'green'][i])); lat(g, c, e1, e2, { box: BOX, o: b, r: 4, n: 14, look: (x, y) => { const A = x === 1 && y === 1, B = x === 3 && y === 2, z = x === 0 && y === 1; return at(2) > 0.6 && (A || B || z) ? { c: 'yellow', r: 7, o: 1 } : { c: x || y ? 'soft' : 'ink' }; } }); }
      const e = at(5); if (e > 0) { const M = [['+', '−', '−'], ['−', '+', '−'], ['−', '−', '+']]; boxes(g, [['', '|σ₁|', '|σ₂|', '|σ₃|', 'sum'], ...M.map((r, i) => [`u${'₁₂₃'[i]}`, ...r, '0'])], { x: 60, y: 36, w: 56, h: 44, size: 18, o: e, look: (i, j) => ({ c: !i || !j ? 'faint' : j === 4 ? 'soft' : i === j ? 'yellow' : 'blue', fill: 0.25, o: clamp(e * 9 - i - j) }) }); math(g, '\\text{rank } r + s - 1', 200, 250, { size: 21, c: 'yellow', o: e }); }
      notes(g, at, [[0, '\\text{finitely many}', 'pink', 2, 0], [1, '0:\\ \\text{roots of unity}', 'green', 2, 1], [2, '|N(\\alpha)| \\le C', 'pink', 5, 0], [3, '(\\alpha) = (\\beta)', 'yellow', 5, 1], [4, '\\beta = u\\alpha', 'yellow', 5, 2], [4, '|u\'| < 1', 'green', 5, 3]], { x: 326, y: 74, dy: 42, size: 16 });
    }, fade: [2, 5],
  },
  8.15: {
    title: 'Small fields with enormous units',
    beats: [
      { say: 'For a real quadratic field the unit theorem says: all units are $\\pm\\varepsilon^k$ with one $\\varepsilon > 1$, the fundamental unit. For $\\sqrt2$ it is $1 + \\sqrt2$. How large is it in general?' },
      { say: 'Here is $\\log\\varepsilon$ for $\\mathbb Z[\\sqrt d]$, $d$ up to $100$. It jumps up and down. For $d = 82$ we have $\\varepsilon = 9 + \\sqrt{82}$.' },
      { say: 'But for $d = 94$ it is $\\varepsilon = 2143295 + 221064\\sqrt{94}$. So a small discriminant does not mean small units. Trying $y = 1, 2, 3, \\dots$ would take very long.' },
      { say: 'Is a given unit $u > 1$ fundamental? If $u = \\varepsilon^k$, then $\\log\\varepsilon = \\frac{\\log u}k$. A unit $x + y\\sqrt d$ above $1$ has $x, y \\ge 1$, so it is at least $1 + \\sqrt d$. Only few $k$ are left.' },
      { say: 'Example $u = 17 + 12\\sqrt2$: $\\log u \\approx 3.53$ and $\\log(1 + \\sqrt2) \\approx 0.88$. So $k \\le 4$, and indeed $u = (1 + \\sqrt2)^4$.' },
      { say: 'Choose $d$ and see its place among the others.' },
    ],
    controls: [slider('d', '$d$', 2, 99, 1, 61)],
    draw(g, at, v) {
      hud(g); const all = range(98, (i) => i + 2).filter((d) => !Number.isInteger(Math.sqrt(d))), end = at(5) > 0, o = end ? 1 : at(1), hot = end ? Math.round(v.d) : at(2) > 0 ? 94 : 82, k = 11, base = 206, grow = !end && at(2) > 0 ? at(2) : 1;
      const a = vis(at, 0, 1); if (a > 0) { const X = (x) => 40 + 95 * x; g.line([[24, 130], [380, 130]], { c: 'soft', w: 2, o: a }); range(4).forEach((i) => { const p = [X(i * 1.05), 130]; if (i < 3) link(g, p, [X((i + 1) * 1.05), 130], { gap: 9, bend: 26, c: 'pink', w: 2.6, o: a, upto: at(0) * 4 - i }); g.dot(p, { c: i ? 'yellow' : 'ink', r: 7, o: a }); math(g, ['1', '\\varepsilon', '\\varepsilon^2', '\\varepsilon^3'][i], p[0], 156, { size: 19, o: a }); }); math(g, '\\log', 366, 156, { size: 17, c: 'soft', o: a }); math(g, '\\pm\\varepsilon^k', 200, 220, { size: 24, c: 'yellow', o: a }); }
      const line = vis(at, 3, 5); if (!end && line > 0) { const L = Math.log(1 + SQ), X = (x) => 40 + 88 * x; g.line([[24, 120], [384, 120]], { c: 'soft', w: 2, o: line }); [0, 1, 2, 3, 4].forEach((i) => g.dot([X(i * L), 120], { c: i === 4 ? 'pink' : i ? 'yellow' : 'ink', r: i === 4 ? 9 : 6, o: line * (i === 4 || !i ? 1 : at(4)) })); [2, 3, 4].forEach((j) => { g.line([[X((4 * L) / j), 104], [X((4 * L) / j), 136]], { c: 'blue', w: 2.4, o: line }); math(g, `\\tfrac{\\log u}${j}`, X((4 * L) / j), j === 3 ? 52 : 86, { size: 17, c: 'blue', o: line }); }); math(g, '\\log u', X(4 * L), 148, { size: 19, c: 'pink', o: line }); math(g, 'u = 17 + 12\\sqrt2 = (1 + \\sqrt2)^4', 200, 222, { size: 21, c: 'yellow', o: at(4) }); return; }
      if (o > 0) { all.forEach((d, i) => { const h = reg(d) * k * clamp(end ? 1 : at(1) * 100 - i), x = 14 + 3.75 * (d - 1); g.rect(x, base - h, 2.8, h, { c: 'blue', fill: 0.5, w: 0, o }); if (d === hot) g.rect(x - 0.6, base - h * grow, 4, h * grow, { c: 'yellow', fill: 0.95, w: 0, o }); }); g.line([[14, base], [392, base]], { c: 'soft', w: 1.5, o }); [10, 50, 90].forEach((d) => math(g, String(d), 15 + 3.75 * (d - 1), base + 16, { size: 15, c: 'soft', o })); const ok = all.includes(hot), R = ok ? reg(hot) : 0; math(g, ok ? `d = ${hot}:\\quad \\log\\varepsilon \\approx ${R.toFixed(2)}${R < 34 ? `,\\ \\varepsilon \\approx ${Math.round(Math.exp(R))}` : ''}` : `d = ${hot}\\text{ is a square}`, 200, 256, { size: 20, c: 'yellow', o }); }
    }, fade: [1, 3],
  },
  8.16: {
    title: 'When a unit has norm minus one',
    beats: [
      { say: 'In $\\mathbb Z[\\sqrt2]$ the unit $1 + \\sqrt2$ has the norm $1 - 2 = -1$. The points with norm $1$ and with norm $-1$ lie on two pairs of hyperbolas, and both carry units.' },
      { say: 'In $\\mathbb Z[\\sqrt3]$ the pair for $-1$ is empty: $x^2 - 3y^2 = -1$ would make $-1$ a square mod $3$. The squares mod $3$ are $0$ and $1$.' },
      { say: 'So if a prime $q \\equiv 3 \\pmod 4$ divides $d$, no unit has norm $-1$. But if $d = p$ is a prime with $p \\equiv 1 \\pmod 4$, there always is one. Start with the smallest solution of $x^2 - py^2 = 1$.' },
      { say: 'Mod $4$ we see that $x$ is odd and $y$ even. So $\\frac{x-1}2 \\cdot \\frac{x+1}2 = p\\left(\\frac y2\\right)^2$. Neighbours have no common factor: one is a square $a^2$, the other is $pb^2$.' },
      { say: 'They differ by $1$: $a^2 - pb^2 = \\pm1$. With $+1$ this would be a smaller solution than the smallest. So $a^2 - pb^2 = -1$.' },
      { say: 'This decides which $\\pm p$ are norms. If $h = 1$, a prime $q = P\\bar P$ has $q$ or $-q$ as a norm. A unit of norm $-1$ turns one into the other, so then both are.' },
      { say: 'Choose $d$. Yellow: $x^2 - dy^2$ takes this value.' },
    ],
    controls: [chooser('d', '$d$', [2, 3, 5, 6, 7, 10, 13, 17], 1)],
    draw(g, at, v) {
      hud(g); const c = [130, 130], s = 17, conic = (d, sg, o, col) => [1, -1].forEach((e) => g.line(range(41, (i) => { const u = (i - 20) / 20 * 2.6, w = Math.sqrt(d); const x = sg > 0 ? e * Math.cosh(u) : Math.sinh(u), y = (sg > 0 ? Math.sinh(u) : e * Math.cosh(u)) / w; return [c[0] + s * x, c[1] - s * y * 1.4]; }).filter(([x, y]) => x > 8 && x < 252 && y > 8 && y < 252), { c: col, w: 2.2, o })), pts = (d, o) => { for (let x = -7; x <= 7; x++) for (let y = -5; y <= 5; y++) { const n = x * x - d * y * y, p = [c[0] + s * x, c[1] - 1.4 * s * y]; g.dot(p, { c: n === 1 ? 'yellow' : n === -1 ? 'pink' : 'soft', r: Math.abs(n) === 1 ? 7 : 2.4, o: o * (Math.abs(n) === 1 ? 1 : 0.6) }); } };
      const table = (d, o, go = 1) => { const hit = new Set(); for (let y = 0; y < 60; y++) for (let x = 0; x < 260; x++) hit.add(x * x - d * y * y); const P = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37]; boxes(g, [P, P.map((p) => `−${p}`)], { x: 8, y: 70, w: 32, h: 40, size: 14, o, look: (i, j) => { const on = hit.has(i ? -P[j] : P[j]); return { c: on ? 'yellow' : 'soft', fill: on ? 0.5 : 0.08, o: clamp(go * 14 - j) }; } }); return hit.has(-1); };
      if (at(6) > 0) { const d = [2, 3, 5, 6, 7, 10, 13, 17][Math.round(v.d)], neg = table(d, 1); math(g, `x^2 - ${d}y^2`, 200, 36, { size: 21 }); math(g, neg ? '\\text{norm } -1 \\text{ occurs: both signs or none}' : '\\text{no unit of norm } -1', 200, 190, { size: 19, c: neg ? 'yellow' : 'pink' }); return; }
      const a = vis(at, 0, 2), sw = at(1); if (a > 0) { axes(g, c, a); const d = sw > 0.5 ? 3 : 2, q = sw > 0 ? Math.abs(2 * sw - 1) : 1; conic(d, 1, a * q, 'yellow'); conic(d, -1, a * q, 'pink'); pts(d, a * q); }
      const b = vis(at, 2, 5); if (b > 0) { const p = 13, x = 649, y = 180, A = 18, B = 5; void [x, y]; math(g, '649^2 - 13 \\cdot 180^2 = 1', 200, 34, { size: 21, o: b }); const w1 = 324, W = 300 * at(3), z = b * (1 - at(3)); if (z > 0) { g.rect(40, 96, 310 * at(2), 30, { c: 'yellow', fill: 0.35, w: 2, o: z }); g.rect(40, 146, 304 * at(2), 30, { c: 'blue', fill: 0.35, w: 2, o: z }); math(g, '649^2 = 421201', 195, 111, { size: 18, o: z }); math(g, '13 \\cdot 180^2 = 421200', 195, 161, { size: 18, o: z }); } if (at(3) > 0) { g.rect(50, 74, W, 42, { c: 'yellow', fill: 0.35, w: 2, o: b }); math(g, `\\tfrac{649 - 1}2 = ${w1} = ${A}^2`, 200, 95, { size: 18, o: b * at(3) }); g.rect(50, 126, W + 6, 42, { c: 'blue', fill: 0.35, w: 2, o: b }); math(g, `\\tfrac{649 + 1}2 = 325 = ${p} \\cdot ${B}^2`, 200, 147, { size: 18, o: b * at(3) }); } if (at(4) > 0) { g.rect(350, 125, 9, 44, { c: 'pink', fill: 0.8, w: 0, o: b * at(4) }); math(g, '18^2 - 13 \\cdot 5^2 = -1', 200, 206, { size: 22, c: 'pink', o: b * at(4) }); } }
      const e = at(5); if (e > 0) { table(2, e, e); math(g, 'x^2 - 2y^2', 200, 36, { size: 21, o: e }); math(g, '7 = 3^2 - 2 \\cdot 1^2,\\qquad -7 = 1^2 - 2 \\cdot 2^2', 200, 190, { size: 19, c: 'yellow', o: e }); math(g, '(3 + \\sqrt2)(1 + \\sqrt2) = 5 + 4\\sqrt2', 200, 232, { size: 19, c: 'pink', o: e }); }
      notes(g, at, [[0, 'x^2 - 2y^2 = \\pm1', 'ink', 1, 0], [0, '1 + \\sqrt2:\\ -1', 'pink', 1, 1], [1, 'x^2 - 3y^2 = \\pm1', 'ink', 2, 0], [1, '-1 \\equiv 2 \\ne \\square\\ (3)', 'red', 2, 1]], { x: 324, y: 84, dy: 44, size: 17 });
    }, fade: [2, 5],
  },
  8.17: {
    title: 'The class number from a series',
    beats: [
      { say: 'Count the ideals of $\\mathbb Z[i]$ of norm at most $N$. They are the points $\\ne 0$ in a disc of area $\\pi N$, four units for each ideal. So about $\\frac\\pi4N$ ideals.' },
      { say: 'With several classes each class has its own lattice. The cell and the norm of the ideal grow together, so each class gives the same share: about $\\frac{2\\pi}{w\\sqrt{|D|}}N$, with $w$ roots of unity.' },
      { say: 'Count in another way: there are $\\sum_{t \\mid n}\\chi(t)$ ideals of norm $n$, with $\\chi(t) = \\left(\\frac Dt\\right)$. On average that is $L(1, \\chi) = \\sum\\frac{\\chi(n)}n = 1 + \\frac{\\chi(2)}2 + \\frac{\\chi(3)}3 + \\cdots$' },
      { say: 'Both counts must agree: $h \\cdot \\frac{2\\pi}{w\\sqrt{|D|}} = L(1, \\chi)$. This is the class number formula. (That the averages behave like this is used without proof.)' },
      { say: 'For $D = -4$: $1 - \\frac13 + \\frac15 - \\cdots = \\frac\\pi4$, so $h = 1$. For $D = -23$ the sum tends to $1.965$, and $h = \\frac{2\\sqrt{23}}{2\\pi} \\cdot 1.965 = 3$.' },
      { say: 'Choose the field. The curve shows $\\frac{w\\sqrt{|D|}}{2\\pi}$ times the partial sums. It settles at a whole number.' },
    ],
    controls: [chooser('d', '$d$', [-1, -3, -5, -14, -23, -47, -71, -163], 4)],
    draw(g, at, v) {
      hud(g); const plot = (d, o, go = 1) => { const D = discOf(d), w = d === -1 ? 4 : d === -3 ? 6 : 2, k = (w * Math.sqrt(-D)) / (2 * PI), h = forms(D).length, N = 240, X = (i) => 40 + (340 * i) / N, top = Math.max(h * 1.7, 2), Y = (y) => 220 - (180 * y) / top; let s = 0; const L = I(Math.max(2, Math.floor(N * go))).map((n) => { s += chi(D, n) / n; return [X(n), Math.max(24, Y(k * s))]; }); g.line([[40, 220], [384, 220]], { c: 'soft', w: 1.5, o }); g.line([[40, 30], [40, 220]], { c: 'soft', w: 1.5, o }); g.line([[40, Y(h)], [384, Y(h)]], { c: 'pink', w: 2, dash: [6, 5], o }); math(g, String(h), 24, Y(h), { size: 18, c: 'pink', o }); g.line(L, { c: 'yellow', w: 2.4, o }); return [D, h]; };
      if (at(5) > 0) { const d = [-1, -3, -5, -14, -23, -47, -71, -163][Math.round(v.d)], [D, h] = plot(d, 1); math(g, `d = ${d},\\ D = ${D}:\\quad h = ${h}`, 200, 256, { size: 21, c: 'yellow' }); return; }
      const c = [130, 130], a = vis(at, 0, 1); if (a > 0) { const s = 17, R = 6.1; axes(g, c, a); g.circle(c, s * R * clamp(at(0) * 1.4), { c: 'pink', fill: 0.14, w: 2.4, o: a }); lat(g, c, [s, 0], [0, s], { box: BOX, o: a, r: 4, look: (x, y) => { const q = x > 0 && y >= 0; return { c: !x && !y ? 'ink' : Math.hypot(x, y) < R ? (q ? 'yellow' : 'blue') : 'soft', r: Math.hypot(x, y) < R ? 5 : 3, o: 0.9 }; } }); }
      const b = vis(at, 1, 2); if (b > 0) [[[1, 0], [0, Math.sqrt(5)], 100, 'yellow', '(1)'], [[2 / SQ, 0], [1 / SQ, Math.sqrt(5) / SQ], 300, 'pink', 'P_2']].forEach(([u, w, x, col, n]) => { const s = 17, R = 84 * clamp(at(1) * 1.4); g.circle([x, 116], R, { c: col, fill: 0.12, w: 2.2, o: b }); lat(g, [x, 116], [s * u[0], 0], [s * w[0], s * w[1]], { box: [x - 90, 26, x + 90, 206], o: b, r: 4, n: 14, look: (p, q) => ({ c: Math.hypot(s * (p * u[0] + q * w[0]), s * q * w[1]) < R ? col : 'soft', o: 0.9 }) }); math(g, `[${n === '(1)' ? '1' : n}]`, x, 228, { size: 19, c: col, o: b }); });
      const e = vis(at, 2, 3); if (e > 0) { const D = -23, n = 12; boxes(g, [['', ...I(n)], ['χ', ...I(n).map((t) => ['−', '0', '+'][chi(D, t) + 1])], ['a', ...I(n).map((m) => I(m).reduce((s, t) => s + (m % t ? 0 : chi(D, t)), 0))]], { x: 8, y: 50, w: 29.5, h: 40, size: 15, o: e, look: (i, j) => ({ c: !i || !j ? 'faint' : i === 1 ? 'blue' : 'yellow', fill: 0.25, o: clamp(at(2) * 16 - j - i) }) }); math(g, 'D = -23:\\quad a(n) = \\textstyle\\sum_{t \\mid n}\\chi(t)', 200, 206, { size: 20, c: 'yellow', o: e }); }
      const f = vis(at, 3, 5); if (f > 0) { plot(-23, f, 0.1 + 0.25 * at(3) + 0.65 * at(4)); math(g, at(4) > 0 ? 'h = \\tfrac{2\\sqrt{23}}{2\\pi} \\cdot 1.965 = 3' : 'h = \\tfrac{w\\sqrt{|D|}}{2\\pi}\\, L(1, \\chi)', 200, 256, { size: 21, c: 'yellow', o: f }); }
      notes(g, at, [[0, '\\pi N \\text{ points}', 'pink', 1, 0], [0, '\\tfrac\\pi4N \\text{ ideals}', 'yellow', 1, 1]], { x: 324, y: 100, dy: 44, size: 19 });
    }, fade: [1, 2, 3],
  },
  8.18: {
    title: 'A cubic field from beginning to end',
    beats: [
      { say: 'Take $K = \\mathbb Q(\\theta)$ with $\\theta = \\sqrt[3]2$. It has one real embedding and one complex pair: $r = s = 1$. Lesson 6.13 gave the integers $\\mathbb Z[\\theta]$ and $d_K = -108$.' },
      { say: 'The bound is $M = \\frac{3!}{3^3} \\cdot \\frac4\\pi \\cdot \\sqrt{108} \\approx 2.94$. So only the primes above $2$ matter. And $(2) = (\\theta)^3$: the one prime is $(\\theta)$, which is principal. So $h = 1$.' },
      { say: 'The unit rank is $r + s - 1 = 1$. The norm is $N(a + b\\theta + c\\theta^2) = a^3 + 2b^3 + 4c^3 - 6abc$. So $N(\\theta - 1) = -1 + 2 = 1$, and $\\theta - 1$ is a unit.' },
      { say: 'Its inverse is $\\varepsilon = 1 + \\theta + \\theta^2 \\approx 3.85$. Is it fundamental? A theorem of Artin says that in such a field every unit $u > 1$ has $4u^3 + 24 > |d_K|$. (Used without a proof.)' },
      { say: 'So $u^3 > 21$ and $u > 2.75$. But $\\sqrt{3.85} \\approx 1.96$ is too small, and higher roots are smaller still. So $\\varepsilon$ is fundamental, and all units are $\\pm\\varepsilon^k$.' },
      { say: 'Choose $m$ in $\\mathbb Q(\\sqrt[3]m)$. The same steps give $h$ and a unit. For $m = 7$ the class number is $3$.' },
    ],
    controls: [chooser('m', '$m$', [2, 3, 5, 6, 7], 1)],
    draw(g, at, v) {
      hud(g); if (at(5) > 0) { const [m, D, h, u, x] = [[2, -108, 1, '\\theta - 1', Math.cbrt(2) - 1], [3, -243, 1, '\\theta^2 - 2', Math.cbrt(9) - 2], [5, -675, 1, '1 - 4\\theta + 2\\theta^2', 1 - 4 * Math.cbrt(5) + 2 * Math.cbrt(25)], [6, -972, 1, '1 - 6\\theta + 3\\theta^2', 1 - 6 * Math.cbrt(6) + 3 * Math.cbrt(36)], [7, -1323, 3, '2 - \\theta', 2 - Math.cbrt(7)]][Math.round(v.m)], M = (2 / 9) * (4 / PI) * Math.sqrt(-D), X = (t) => 30 + 38 * t, P = I(Math.floor(M)).filter(isPrime); g.line([[24, 80], [384, 80]], { c: 'soft', w: 2 }); g.rect(30, 62, 38 * M, 18, { c: 'pink', fill: 0.3, w: 1.5 }); range(10).forEach((i) => math(g, String(i), X(i), 98, { size: 15, c: P.includes(i) ? 'yellow' : 'soft' })); math(g, `\\theta = \\sqrt[3]${m},\\quad d_K = ${D},\\quad M \\approx ${M.toFixed(2)}`, 200, 30, { size: 19 }); math(g, `h = ${h}`, 200, 146, { size: 24, c: 'yellow' }); math(g, `N(${u}) = 1`, 200, 192, { size: 20, c: 'green' }); math(g, `\\varepsilon = \\tfrac1{${u}} \\approx ${(1 / x).toFixed(1)}`, 200, 236, { size: 20, c: 'green' }); return; }
      const t = Math.cbrt(2), c = [120, 130], a = vis(at, 0, 1); if (a > 0) { const s = 62, R = s * t; axes(g, c, a); g.circle(c, R, { c: 'faint', w: 2, o: a }); [90, -30, 210].forEach((d, i) => { const p = pt(c, R, d - 90); g.line([c, p], { c: i ? 'blue' : 'yellow', w: 2.6, o: a * clamp(at(0) * 4 - i) }); g.dot(p, { c: i ? 'blue' : 'yellow', r: 8, o: a }); }); math(g, '\\theta', 216, 114, { size: 20, c: 'yellow', o: a }); }
      const b = vis(at, 1, 2); if (b > 0) { const X = (x) => 50 + 80 * x; g.line([[30, 130], [380, 130]], { c: 'soft', w: 2, o: b }); g.rect(X(0), 100, (X(2.94) - X(0)) * clamp(at(1) * 1.4), 30, { c: 'pink', fill: 0.25, w: 2, o: b }); range(5).forEach((i) => math(g, String(i), X(i), 150, { size: 18, c: i === 2 ? 'yellow' : 'soft', o: b })); node(g, '(\\theta)', [X(2), 76], { r: 20, size: 17, c: 'yellow', o: b }); math(g, 'M \\approx 2.94', X(2.94), 184, { size: 19, c: 'pink', o: b }); math(g, '(2) = (\\theta)^3,\\qquad h = 1', 200, 232, { size: 22, c: 'yellow', o: b }); }
      const e = at(2); if (e > 0) { const L = Math.log(1 + t + t * t), X = (x) => 200 + 62 * x; g.line([[16, 120], [384, 120]], { c: 'soft', w: 2, o: e }); [-2, -1, 0, 1, 2].forEach((k) => { g.dot([X(k * L), 120], { c: k ? 'yellow' : 'ink', r: 7, o: e }); math(g, k === -1 ? '\\theta - 1' : k === 1 ? '\\varepsilon' : k ? `\\varepsilon^{${k}}` : '1', X(k * L), 146, { size: 18, o: e * clamp(e * 6 - Math.abs(k)) }); }); if (at(4) > 0) { g.rect(X(0), 92, X(Math.log(2.75)) - X(0), 28, { c: 'red', fill: 0.3, w: 1.6, o: at(4) }); g.line([[X(L / 2), 84], [X(L / 2), 128]], { c: 'blue', w: 3, o: at(4) }); math(g, '\\sqrt\\varepsilon', X(L / 2), 70, { size: 18, c: 'blue', o: at(4) }); word(g, 'no units here', 146, 98, { size: 14, c: 'red', o: at(4) }); } }
      notes(g, at, [[0, 'r = 1,\\ s = 1', 'ink', 1, 0], [0, 'd_K = -108', 'yellow', 1, 1]], { x: 318, y: 96, dy: 42, size: 19 }); notes(g, at, [[2, 'N(\\theta - 1) = -1 + 2 = 1', 'yellow', 3, 0], [3, '(\\theta - 1)(1 + \\theta + \\theta^2) = \\theta^3 - 1 = 1', 'yellow', undefined, 0], [3, '4u^3 + 24 > 108', 'red', undefined, 1.4]], { y: 194, dy: 32, size: 20 });
    }, fade: [1, 2],
  },
};
