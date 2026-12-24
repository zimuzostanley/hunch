// Chapter 10, second part: Legendre's theorem, equations solved in number rings, Fermat's last theorem, polynomials, powers.
import { boxes, chooser, clamp, factor, hud, isPrime, math, mod, notes, pt, range, slider, vis } from './lib.js';
const LEG = [[1, 1, -2], [2, 3, -5], [1, 1, -3], [3, 5, -7], [1, 5, -6], [2, 5, -7], [1, 2, -7], [3, 7, -10], [1, 7, -11]], isR = (a, m) => range(Math.abs(m)).some((x) => mod(x * x - a, Math.abs(m)) === 0);
const pts = (k, top = 60) => { const o = []; for (let x = -12; x <= top; x++) { const s = x ** 3 + k, y = Math.round(Math.sqrt(Math.max(0, s))); if (s >= 0 && y * y === s) o.push([x, y]); } return o; }, sg = (k) => (k < 0 ? `- ${-k}` : `+ ${k}`);
const IRR = { 37: 32, 59: 44, 67: 58 }, PR = range(68).filter((p) => p > 2 && isPrime(p)), U = (() => { const o = [0, 1]; while (o.length < 22) o.push(o.at(-1) - 2 * o.at(-2)); return o; })();
const rad = (n) => factor(n).reduce((s, [p]) => s * p, 1), ABC = [[1, 8, 9], [5, 27, 32], [1, 48, 49], [32, 49, 81], [3, 125, 128], [1, 80, 81], [1, 2400, 2401]];

export default {
  10.6: {
    title: 'Legendre’s theorem',
    beats: [
      { say: 'When has $ax^2 + by^2 + cz^2 = 0$ a whole solution besides $0$? Let $a, b, c$ be squarefree, coprime in pairs, and not all of one sign. An example is $2x^2 + 3y^2 = 5z^2$.' },
      { say: 'Look mod $a$: then $by^2 \\equiv -cz^2$, so $-bc$ must be a square mod $a$. In the same way $-ca$ is a square mod $b$, and $-ab$ mod $c$. These three conditions are necessary.' },
      { say: 'They are also enough. Each condition splits the form into two linear factors mod $a$, mod $b$, mod $c$. Three linear conditions, one for each, make the form divisible by $abc$.' },
      { say: 'Put all points in the box $0 \\le x \\le \\sqrt{|bc|}$, $0 \\le y \\le \\sqrt{|ca|}$, $0 \\le z \\le \\sqrt{|ab|}$ into $|abc|$ classes. There are more points than classes. So two share one, and we take their difference.' },
      { say: 'There the form is a multiple of $abc$ and small. So it is $0$, or one other value. In that case a second formula turns the point into a real solution.' },
      { say: 'Choose the coefficients. A lamp is green if its condition holds. Three green lamps mean that there is a solution.' },
    ],
    controls: [chooser('k', '$(a, b, c)$', LEG, 1, (t) => `$(${t.join(', ')})$`)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, lamps = ([a, b, c], o, go) => [[-b * c, a], [-c * a, b], [-a * b, c]].forEach(([n, m], i) => { const e = o * clamp(go - i), ok = isR(n, m), M = Math.abs(m); g.dot([52, 48 + 50 * i], { c: ok ? 'green' : 'red', r: 13, o: e * 0.8 }); math(g, `${n} \\text{ mod } ${M}`, 126, 48 + 50 * i, { size: 19, o: e }); const w = Math.min(24, 180 / M); boxes(g, [range(M)], { x: 190, y: 36 + 50 * i, w, h: 24, size: 13, o: e, look: (_, j) => ({ c: j === mod(n, M) ? (ok ? 'green' : 'red') : isR(j, M) ? 'yellow' : 'faint', fill: j === mod(n, M) ? 0.6 : isR(j, M) ? 0.25 : 0, w: j === mod(n, M) ? 2.4 : 1.2 }) }); });
      if (end) { const [a, b, c] = LEG[Math.round(v.k)]; lamps([a, b, c], 1, 9); let s = null; for (let n = 1; n < 30 && !s; n++) for (let x = 0; x <= 30 && !s; x++) for (let y = 0; y <= 30 && !s; y++) for (const z of [n]) if (a * x * x + b * y * y + c * z * z === 0) s = [x, y, z]; math(g, `${a === 1 ? '' : a}x^2 + ${b === 1 ? '' : b}y^2 = ${-c}z^2`, 200, 206, { size: 21 }); math(g, s ? `(x, y, z) = (${s.join(', ')})` : '\\text{no solution besides } 0', 200, 246, { size: 21, c: s ? 'yellow' : 'red' }); return; }
      const l = vis(at, 0, 3); if (l > 0) lamps([2, 3, -5], l, at(1) * 3.4 + 0.001); if (at(0) > 0 && at(1) <= 0) [2, 3, -5].forEach((c, i) => { const s = Math.sqrt(Math.abs(c)) * 34 * clamp(at(0) * 4 - i); g.rect(60 + 100 * i, 160 - s, s, s, { c: c > 0 ? 'blue' : 'pink', fill: 0.4, w: 2 }); math(g, String(c), 84 + 100 * i, 178, { size: 19 }); });
      const f = vis(at, 2, 3); if (f > 0) math(g, '2x^2 + 3y^2 - 5z^2 \\equiv 2(x - z)(x + z) \\pmod 3', 200, 192, { size: 17, c: 'green', o: f });
      const b = vis(at, 3); if (b > 0) { const I = (x, y, z) => [160 + 54 * x - 26 * y, 122 + 14 * x + 15 * y - 46 * z]; [[0, 0, 0], [3, 0, 0], [3, 3, 0], [0, 3, 0]].forEach((p, i, a) => { const q = a[(i + 1) % 4]; [0, 2].forEach((h) => g.line([I(p[0], p[1], h), I(q[0], q[1], h)], { c: 'soft', w: 1.3, o: b })); g.line([I(p[0], p[1], 0), I(p[0], p[1], 2)], { c: 'soft', w: 1.3, o: b }); }); let i = 0; range(4).forEach((x) => range(4).forEach((y) => range(3).forEach((z) => { const hot = (x === 1 && y === 1 && z === 0) || (x === 3 && y === 3 && z === 2); g.dot(I(x, y, z), { c: hot ? 'yellow' : 'blue', r: hot && at(3) > 0.8 ? 7 : 3.2, o: b * clamp(at(3) * 80 - i++) }); }))); g.arrow(I(1, 1, 0), I(3, 3, 2), { c: 'yellow', w: 2.6, o: at(4) }); }
      notes(g, at, [[0, '2x^2 + 3y^2 - 5z^2 = 0', 'ink', 1, 0], [1, '-bc,\\ -ca,\\ -ab \\text{ squares mod } a, b, c', 'yellow', 3, 0], [3, '\\text{more than } |abc| \\text{ points}', 'yellow', 4, 0], [4, 'ax^2 + by^2 + cz^2 \\in \\{0, \\pm abc\\}', 'yellow', undefined, 0]], { y: 246, size: 20 });
    },
  },
  10.7: {
    title: 'A cube and a square nearby',
    beats: [
      { say: 'Fermat asked: which cubes are $2$ more than a square? So $y^2 = x^3 - 2$. The curve has infinitely many rational points. But where does it pass through whole points?' },
      { say: 'Factor in $\\mathbb Z[\\sqrt{-2}]$, a ring with unique factorisation: $(y + \\sqrt{-2})(y - \\sqrt{-2}) = x^3$. Here $y$ is odd, and the two factors are coprime.' },
      { say: 'Coprime factors of a cube are cubes, up to units. The units $1, -1$ are cubes. So $y + \\sqrt{-2} = (a + b\\sqrt{-2})^3$. Compare the parts with $\\sqrt{-2}$: $1 = b(3a^2 - 2b^2)$.' },
      { say: 'So $b = 1$ and $a = 1$ or $-1$. This gives $x = 3$, $y = \\pm 5$: only $27 = 25 + 2$.' },
      { say: 'Without unique factorisation use ideals: if the ideal $(y + \\sqrt{-d})$ is a cube $I^3$ and $3$ does not divide the class number, then $I$ is principal, and the same steps work.' },
      { say: 'For $y^2 = x^3 - 26$ the class number is $6$. The method finds $(35, 207)$ but misses $(3, 1)$: there $(1 + \\sqrt{-26}) = I^3$, and $I$ is not principal.' },
      { say: 'Choose $k$ and see the whole points of $y^2 = x^3 + k$ with $x$ up to $60$.' },
    ],
    controls: [slider('k', '$k$', -30, 30, 1, -4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, k = end ? (v.k === 0 ? -1 : v.k) : at(5) > 0 ? -26 : -2, L = pts(k), top = 5.4, lo = k > 0 ? -3.4 : 0; g.panel([30, 14, 340, 180], [lo, top, -12, 12], (h) => { h.line([[lo, 0], [top, 0]], { c: 'soft', w: 1.4 }); range(Math.ceil(top - lo)).forEach((i) => range(23).forEach((j) => { const x = Math.ceil(lo) + i, y = j - 11; if (x < top) h.dot([x, y], { c: 'soft', r: 1.6, o: 0.5 }); })); const f = (x) => Math.sqrt(Math.max(0, x ** 3 + k)), x0 = Math.cbrt(-k), l = range(80, (i) => { const x = x0 + (top - x0) * (i / 79) ** 2; return [x, f(x)]; }).filter((p) => p[1] < 11.9), o = end || at(5) > 0 ? 1 : at(0); h.line(l, { c: 'blue', w: 2.4, upto: o }); h.line(l.map(([x, y]) => [x, -y]), { c: 'blue', w: 2.4, upto: o }); L.filter(([x]) => x < top && x >= lo).forEach(([x, y]) => [y, -y].forEach((q) => Math.abs(q) < 11.1 && h.dot([x, q], { c: 'yellow', r: 6.5, o: end || at(5) > 0 ? 1 : at(3) }))); });
      if (end) { math(g, `y^2 = x^3 ${sg(k)}`, 200, 214, { size: 21, c: 'blue' }); math(g, L.length ? L.slice(0, 6).map(([x, y]) => `(${x}, ${y})`).join(',\\ ') : '\\text{no whole points here}', 200, 250, { size: L.length > 4 ? 16 : 19, c: 'yellow' }); return; }
      notes(g, at, [[0, 'y^2 = x^3 - 2', 'blue', 1, 0], [1, '(y + \\sqrt{-2})(y - \\sqrt{-2}) = x^3', 'yellow', 2, 0], [2, '1 = b(3a^2 - 2b^2)', 'yellow', 3, 0], [3, '5^2 = 3^3 - 2', 'yellow', 4, 0], [4, '(y + \\sqrt{-d}) = I^3,\\quad 3 \\nmid h', 'green', 5, 0], [5, '1^2 = 3^3 - 26,\\quad 207^2 = 35^3 - 26', 'red', undefined, 0]], { y: 236, size: 21 });
    },
  },
  10.8: {
    title: 'Fermat for the exponent three',
    beats: [
      { say: 'To see that $x^3 + y^3 = z^3$ is impossible, work in $\\mathbb Z[\\omega]$ with $\\omega = \\frac{-1 + \\sqrt{-3}}2$. It factors uniquely. The prime $\\lambda = 1 - \\omega$ has the norm $3$ and colours the points in three classes.' },
      { say: 'Numbers not divisible by $\\lambda$ are $\\equiv 1$ or $-1$ mod $\\lambda$. Their cubes are then $\\equiv 1$ or $-1$ mod $\\lambda^4$, which is mod $9$ up to a unit.' },
      { say: 'If $\\lambda$ divides none of $x, y, z$, we would have $\\pm1 \\pm1 \\equiv \\pm1$ mod $9$. This is false. So $\\lambda$ divides one of them, and we call it $z$.' },
      { say: 'Now factor: $x^3 + y^3 = (x + y)(x + \\omega y)(x + \\omega^2y)$. The three factors share only $\\lambda$. So divided by $\\lambda$ each is a unit times a cube.' },
      { say: 'Their sum with weights $1, \\omega, \\omega^2$ is $0$. That is an equation of the same kind, in which $\\lambda$ divides the new $z$ once less often. This is a descent.' },
      { say: 'It ends where $\\lambda$ does not divide $z$ at all, and that was excluded. Choose the start: each step lowers the exponent of $\\lambda$ by one.' },
    ],
    controls: [slider('n', '$n$', 2, 8, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, L = end ? 0 : vis(at, 0, 1); const s = 27, P = (a, b) => [200 + s * (a - b / 2), 108 - s * b * 0.866]; if (L > 0) range(15, (i) => i - 7).forEach((a) => range(9, (i) => i - 4).forEach((b) => { const p = P(a, b); if (p[0] < 20 || p[0] > 380 || p[1] < 14) return; const c = mod(a + b, 3); g.dot(p, { c: ['yellow', 'blue', 'pink'][c], r: 6, o: L * clamp(at(0) * 9 - Math.hypot(a, b)) }); }));
      const c = vis(at, 1, 3); if (c > 0) { range(9).forEach((i) => { const p = pt([200, 108], 78, 90 - 40 * i), hit = [0, 1, 8].includes(i); g.dot(p, { c: hit ? (i ? (i === 1 ? 'blue' : 'pink') : 'yellow') : 'soft', r: hit ? 17 : 12, o: c * (hit ? 0.6 : 0.2) }); math(g, String(i), p[0], p[1], { size: 17, o: c }); }); const z = vis(at, 2, 3); if (z > 0) [[1, 1], [1, 8], [8, 8]].forEach(([a, b], i) => { const q = pt([200, 108], 78, 90 - 40 * ((a + b) % 9)), p = pt([200, 108], 78, 90 - 40 * a); g.arrow([p[0] + (200 - p[0]) * 0.25, p[1] + (108 - p[1]) * 0.25], [q[0] + (200 - q[0]) * 0.26, q[1] + (108 - q[1]) * 0.26], { c: ['blue', 'yellow', 'pink'][i], w: 2.4, o: z * clamp(at(2) * 4 - i) }); }); }
      const f = vis(at, 3, 5); if (f > 0) ['x + y', 'x + \\omega y', 'x + \\omega^2y'].forEach((t, i) => { const o = f * clamp(at(3) * 4 - i), y = 46 + 48 * i; g.rect(50, y - 17, 110, 34, { c: 'blue', fill: 0.2, w: 1.6, o }); math(g, t, 105, y, { size: 19, o }); g.arrow([170, y], [214, y], { c: 'soft', w: 2, o }); math(g, `\\lambda \\cdot u_${i + 1} \\cdot c_${i + 1}^3`.replace('\\lambda', i ? '\\lambda' : '\\lambda^{3n-2}'), 290, y, { size: 19, c: i ? 'green' : 'yellow', o }); });
      if (end) { const n = v.n; range(n + 1).forEach((i) => { const h = 18 * (n - i); g.rect(30 + 38 * i, 190 - h - 4, 30, h + 4, { c: i === n ? 'red' : 'yellow', fill: 0.4, w: 1.6 }); math(g, String(n - i), 45 + 38 * i, 206, { size: 16 }); }); math(g, `\\lambda^{${n}} \\mid z \\ \\to\\ \\lambda^{${n - 1}} \\mid z' \\ \\to\\ \\dots`, 200, 246, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, '\\lambda = 1 - \\omega,\\quad \\lambda^2 = -3\\omega', 'yellow', 1, 0], [1, 'x \\equiv \\pm1\\ (\\lambda) \\ \\Rightarrow\\ x^3 \\equiv \\pm1\\ (\\lambda^4)', 'yellow', 2, 0], [2, '\\pm1 \\pm1 \\not\\equiv \\pm1 \\pmod 9', 'red', 3, 0], [3, 'x^3 + y^3 = u\\lambda^{3n}w^3', 'yellow', 4, 0], [4, '(x + y) + \\omega(x + \\omega y) + \\omega^2(x + \\omega^2y) = 0', 'yellow', 5, 0]], { y: 238, size: 20 });
    }, fade: [3],
  },
  10.9: {
    title: 'Fermat’s last theorem',
    beats: [
      { say: 'If $x^n + y^n = z^n$ has a solution, so has it for every divisor of $n$ as exponent: $x^{ab} = (x^a)^b$. So the exponent $4$ and the odd primes $p$ are enough. We have done $4$ and $3$.' },
      { say: 'Let $\\zeta$ be a primitive $p$th root of unity. Then $x^p + y^p = (x + y)(x + \\zeta y) \\cdots (x + \\zeta^{p-1}y)$. Lamé (1847) said: the factors are coprime, their product is a $p$th power, so each is one up to a unit.' },
      { say: 'The gap: this needs unique factorisation in $\\mathbb Z[\\zeta]$. It holds for $p \\le 19$ and fails for $p = 23$ and for all larger $p$ (told).' },
      { say: 'Kummer\'s repair: the ideal $(x + \\zeta y)$ is $I^p$. If $p$ does not divide the class number, then $I$ is principal and the argument goes on. Such primes are called regular.' },
      { say: 'For regular $p$ this settles the case that $p$ divides none of $x, y, z$. Kummer did the rest (told). His test (told): $p$ is regular exactly if it divides no numerator of $B_2, \\dots, B_{p-3}$. First to fail: $37, 59, 67$.' },
      { say: 'The full theorem was proved by Wiles, with Taylor, in 1995, by quite other means: elliptic curves and modular forms.' },
      { say: 'Choose the prime. The points are the powers of $\\zeta$, and the text says how far Lamé and Kummer get.' },
    ],
    controls: [chooser('p', '$p$', PR, 6, (p) => `$${p}$`)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? PR[Math.round(v.p)] : at(2) > 0 ? 23 : 7, c = [110, 120], R = 84, o = end ? 1 : vis(at, 1); if (o > 0) { g.circle(c, R, { c: 'faint', w: 1.6, o }); range(p).forEach((i) => { const q = pt(c, R, (360 * i) / p); g.line([c, q], { c: 'soft', w: 1, o: o * 0.5 }); g.dot(q, { c: i ? 'blue' : 'yellow', r: p > 40 ? 3.5 : 5, o: o * clamp((end ? 9 : at(1)) * (p + 1) - i) }); }); if (p < 24) math(g, '\\zeta', pt(c, R + 16, 360 / p)[0], pt(c, R + 16, 360 / p)[1], { size: 18, c: 'blue', o }); }
      if (end) { const reg = !IRR[p]; math(g, p <= 19 ? '\\text{unique factorisation}' : '\\text{no unique factorisation}', 300, 66, { size: 16, c: p <= 19 ? 'green' : 'red' }); math(g, reg ? '\\text{regular}' : '\\text{irregular}', 300, 110, { size: 20, c: reg ? 'green' : 'red' }); if (!reg) math(g, `${p} \\mid B_{${IRR[p]}}`, 300, 148, { size: 19, c: 'red' }); math(g, `x^{${p}} + y^{${p}} = z^{${p}}`, 200, 246, { size: 22 }); return; }
      const z = vis(at, 0, 1); if (z > 0) range(12, (i) => i + 3).forEach((n, i) => { const e = n % 4 === 0 ? 4 : factor(n).filter(([q]) => q > 2)[0]?.[0] ?? 4, x = 40 + 64 * (i % 6), y = 60 + 74 * Math.floor(i / 6), q = z * clamp(at(0) * 13 - i); g.dot([x, y], { c: e === n ? 'yellow' : 'soft', r: 17, o: q * 0.4 }); math(g, String(n), x, y, { size: 18, o: q }); if (e !== n) math(g, `\\to ${e}`, x, y + 28, { size: 15, c: 'yellow', o: q }); });
      const t = [[2, 'p \\le 19: \\text{ yes}', 'green'], [2.5, 'p \\ge 23: \\text{ no}', 'red'], [3, '(x + \\zeta y) = I^p', 'yellow'], [4, '37, 59, 67, \\dots', 'red'], [5, '\\text{Wiles, Taylor 1995}', 'green']]; t.forEach(([b, s, col], i) => { const q = b === 2.5 ? clamp(at(2) * 2 - 1) : at(b); math(g, s, 302, 44 + 38 * i, { size: 17, c: col, o: q }); });
      notes(g, at, [[0, 'x^{12} + y^{12} = (x^3)^4 + (y^3)^4', 'yellow', 1, 0], [1, 'x^p + y^p = \\prod_i (x + \\zeta^iy)', 'yellow', 3, 0], [3, 'p \\nmid h \\ \\Rightarrow\\ I \\text{ principal}', 'yellow', 4, 0], [4, 'p \\nmid B_2, B_4, \\dots, B_{p-3}', 'yellow', 5, 0], [5, 'x^n + y^n \\ne z^n \\quad (n \\ge 3)', 'yellow', undefined, 0]], { y: 246, size: 20 });
    },
  },
  '10.10': {
    title: 'Fermat for polynomials',
    beats: [
      { say: 'Let $a + b = c$ for polynomials without a common root, such as $(t - 1)^2 + 4t = (t + 1)^2$. Draw the roots of $a$, $b$ and $c$, each as often as it occurs.' },
      { say: 'Mason and Stothers: if not all three are constant, the largest degree is smaller than the number of different roots of $abc$. Here the degree is $2$ and there are $3$ roots: $1$, $0$, $-1$.' },
      { say: 'Proof: put $W = ab\' - a\'b$. Because $a + b = c$, also $W = ac\' - a\'c = cb\' - c\'b$. It is not $0$. A root that occurs $e$ times in $abc$ occurs at least $e - 1$ times in $W$.' },
      { say: 'So $\\deg abc$ minus the number of different roots is at most $\\deg W$, and $\\deg W \\le \\deg a + \\deg b - 1$. This leaves $\\deg c < $ number of roots. The same holds for $a$ and $b$.' },
      { say: 'Apply it to $x^n + y^n = z^n$ with polynomials: $x^n$ has at most $\\deg x$ different roots. So $n \\cdot d < 3d$ for the largest degree $d$. This excludes every $n \\ge 3$.' },
      { say: 'The same idea for whole numbers is the abc conjecture. Its proofs are recent claims (December 2026), so we use only the polynomial case.' },
      { say: 'For whole numbers count each prime once: the radical. Usually it is larger than $c$. Here are some triples where it is not.' },
    ],
    controls: [chooser('k', '$a + b = c$', ABC, 0, ([a, b, c]) => `$${a} + ${b} = ${c}$`)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const [a, b, c] = ABC[Math.round(v.k)], R = rad(a * b * c); [a, b, c].forEach((n, i) => { math(g, String(n), 60, 44 + 46 * i, { size: 21, c: i === 2 ? 'yellow' : 'ink' }); let x = 110; factor(n).forEach(([p, e]) => range(e, (j) => { g.circle([x, 44 + 46 * i], 14, { c: j ? 'faint' : 'green', fill: j ? 0.1 : 0.5, w: 1.6 }); g.text(String(p), [x, 44 + 46 * i], { size: 13 }); x += 31; })); }); math(g, `\\text{radical } ${R} \\ ${R < c ? '<' : '>'}\\ ${c}`, 200, 212, { size: 22, c: 'yellow' }); math(g, '\\text{each prime counted once}', 200, 250, { size: 17, c: 'green' }); return; }
      const X = (t) => 200 + 100 * t, rows = [['a', [1, 1], 'blue'], ['b', [0], 'pink'], ['c', [-1, -1], 'yellow']], o = 1 - (at(4) > 0 ? at(4) : 0); rows.forEach(([n, l, col], i) => { const y = 50 + 48 * i; g.line([[60, y], [340, y]], { c: 'faint', w: 1.6, o }); math(g, n, 40, y, { size: 20, c: col, o }); l.forEach((t, j) => { const lose = at(2) > 0 && j === 0 ? 1 : 1; g.dot([X(t), y - 13 * j], { c: at(1) > 0 && j > 0 ? 'soft' : col, r: 8, o: o * lose * clamp(at(0) * 6 - i - j), ring: at(1) > 0 && j > 0 }); }); }); if (at(2) > 0 && o > 0) [1, -1].forEach((t) => { g.dot([X(t), 184], { c: 'green', r: 8, o: o * at(2) }); g.line([[X(t), 176], [X(t), t > 0 ? 64 : 160]], { c: 'green', w: 1.6, dash: [4, 4], o: o * at(2) }); }); if (at(2) > 0) math(g, 'W', 40, 184, { size: 20, c: 'green', o: o * at(2) });
      const f = vis(at, 4, 6); if (f > 0) range(5, (i) => i + 1).forEach((n) => { const y = 26 + 34 * n, q = f * clamp(at(4) * 7 - n); g.rect(110, y - 11, 44 * n, 22, { c: n < 3 ? 'green' : 'red', fill: 0.4, w: 1.6, o: q }); math(g, `n = ${n}`, 66, y, { size: 17, o: q }); if (n === 1) g.line([[110 + 132, 40], [110 + 132, 206]], { c: 'yellow', w: 2, dash: [5, 5], o: q }); });
      if (f > 0) math(g, '3d', 242, 24, { size: 17, c: 'yellow', o: f });
      notes(g, at, [[0, '(t - 1)^2 + 4t = (t + 1)^2', 'ink', 1, 0], [1, '2 < 3', 'yellow', 2, 0], [2, 'W = ab\' - a\'b = 8t - 4(t - 1) \\cdot 2t + \\dots', 'green', 2.5, 0], [3, '\\deg c < \\text{number of roots of } abc', 'yellow', 4, 0], [4, 'nd < 3d', 'yellow', 5, 0], [5, 'a + b = c \\text{ and the radical of } abc', 'yellow', undefined, 0]].filter((x) => x[0] !== 2), { y: 238, size: 20 });
      const w = vis(at, 2, 3); if (w > 0) math(g, 'W = ab\' - a\'b = -4(t - 1)(t + 1)', 200, 238, { size: 20, c: 'green', o: w });
    },
  },
  10.11: {
    title: 'Squares seven below a power of two',
    beats: [
      { say: 'Ramanujan asked when $2^n - 7$ is a square. $8 - 7 = 1$, $16 - 7 = 9$, $32 - 7 = 25$, $128 - 7 = 121$. And then once more, much later: $2^{15} - 7 = 181^2$.' },
      { say: 'The integers of $\\mathbb Q(\\sqrt{-7})$ factor uniquely, and $2 = \\alpha\\bar\\alpha$ with $\\alpha = \\frac{1 + \\sqrt{-7}}2$. So $\\frac{x + \\sqrt{-7}}2 = \\pm\\alpha^m$ with $m = n - 2$, or the same with $\\bar\\alpha$.' },
      { say: 'So we need the powers $\\alpha^m$ whose $\\sqrt{-7}$ part is $\\pm\\frac12$. These parts are $\\frac{u_m}2$ with $u_1 = u_2 = 1$ and $u_{m+1} = u_m - 2u_{m-1}$.' },
      { say: 'The sequence is $1, 1, -1, -3, -1, 5, 7, -3, -17, \\dots$. It swings, and its size grows on the whole. The question is when it comes back to $1$ or $-1$.' },
      { say: 'That happens for $m = 1, 2, 3, 5, 13$ and never again. Nagell proved it: solutions near each other mod $7$ would have to agree mod every power of $7$.' },
      { say: 'Choose $m$. The arrow is $\\alpha^m$, scaled to its length, and the bars are $u_m$ on a root scale.' },
    ],
    controls: [slider('m', '$m$', 1, 20, 1, 13)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, th = Math.atan2(Math.sqrt(7), 1), X = (m) => 160 + 11 * m, Y = (u) => 110 - 4.6 * Math.sign(u) * Math.sqrt(Math.abs(u)), go = end ? 99 : at(2) * 9 + at(3) * 12; const z = vis(at, 0, 1); if (z > 0) [[3, 1], [4, 3], [5, 5], [7, 11], [15, 181]].forEach(([n, x], i) => math(g, `2^{${n}} - 7 = ${x}^2`, 200, 34 + 34 * i, { size: 20, c: i === 4 ? 'yellow' : 'ink', o: z * clamp(at(0) * 6 - i) }));
      const a = end ? 1 : at(1); if (a > 0) { const c = [82, 110], R = 62; g.circle(c, R, { c: 'faint', w: 1.6, o: a }); g.line([[c[0] - 70, c[1]], [c[0] + 70, c[1]]], { c: 'soft', w: 1.3, o: a }); const m = end ? v.m : at(2) > 0 ? Math.min(20, 1 + Math.floor(go)) : 1, q = pt(c, R, ((m * th) * 180) / Math.PI); g.arrow(c, q, { c: 'yellow', w: 3, o: a }); math(g, m === 1 ? '\\alpha' : `\\alpha^{${m}}`, c[0], 190, { size: 19, c: 'yellow', o: a }); }
      const b = end ? 1 : at(2); if (b > 0) { g.line([[162, 110], [390, 110]], { c: 'soft', w: 1.5, o: b }); range(20, (i) => i + 1).forEach((m) => { const u = U[m], o = clamp(go - m + 1), one = Math.abs(u) === 1, y = Y(u); if (o > 0) g.rect(X(m), Math.min(110, y), 8.5, Math.max(2, Math.abs(110 - y)), { c: one && (end || at(4) > 0) ? 'yellow' : u > 0 ? 'blue' : 'pink', fill: 0.6, w: 1, o }); if (one && (end || at(4) > 0)) math(g, String(m), X(m) + 4, u > 0 ? 124 : 94, { size: 14, c: 'yellow', o: end ? 1 : at(4) }); }); }
      if (end) { const m = v.m, u = U[m]; math(g, `u_{${m}} = ${u}`, 200, 224, { size: 20, c: Math.abs(u) === 1 ? 'yellow' : 'ink' }); math(g, Math.abs(u) === 1 ? `2^{${m + 2}} - 7 = ${Math.sqrt(2 ** (m + 2) - 7)}^2` : `2^{${m + 2}} - 7 \\text{ is no square}`, 200, 258, { size: 20, c: Math.abs(u) === 1 ? 'yellow' : 'soft' }); return; }
      notes(g, at, [[0, 'x^2 + 7 = 2^n', 'yellow', 1, 0], [1, '\\tfrac{x + \\sqrt{-7}}2 = \\pm\\alpha^m', 'yellow', 2, 0], [2, 'u_{m+1} = u_m - 2u_{m-1}', 'yellow', 3, 0], [3, '1, 1, -1, -3, -1, 5, 7, -3, -17, \\dots', 'yellow', 4, 0], [4, 'n = m + 2 \\in \\{3, 4, 5, 7, 15\\}', 'yellow', undefined, 0]], { y: 244, size: 20 });
    }, fade: [1],
  },
  10.12: {
    title: 'A search that may never end',
    beats: [
      { say: 'Is there a general method for all such equations? One thing always works in one direction: try all points $(x, y)$ in order, along a spiral. If there is a solution, the search finds it.' },
      { say: 'But if there is none, the search runs forever and never says so. Hilbert asked in 1900 for a method that always answers yes or no.' },
      { say: 'There is none. Davis, Putnam, Robinson and Matiyasevich (1970) showed: no program decides, for every polynomial equation with whole coefficients, whether it has a whole solution.' },
      { say: 'So each family needs its own idea. Some great theorems cover whole families. Mihăilescu (2002): the only powers that are neighbours are $8$ and $9$, so $x^a - y^b = 1$ has just one solution with exponents above $1$.' },
      { say: 'Such theorems can be used as tools even where their proofs are far away. One only has to check that all conditions hold.' },
      { say: 'Choose $k$: the search looks for whole points with $x^2 - 7y^2 = k$ in the spiral, up to the size shown.' },
    ],
    controls: [slider('k', '$k$', -10, 10, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, k = end ? v.k : 2, S = 15, c = [200, 112], P = (x, y) => [c[0] + S * x, c[1] - S * y], path = []; let [x, y, dx, dy] = [0, 0, 1, 0]; range(14, (i) => i + 1).forEach((n) => range(2).forEach(() => { range(n, () => { path.push([x, y]); x += dx; y += dy; }); [dx, dy] = [-dy, dx]; })); const inside = path.filter(([a, b]) => Math.abs(a) <= 7 && Math.abs(b) <= 6), hit = inside.findIndex(([a, b]) => a * a - 7 * b * b === k && (a || b)), stop = hit < 0 ? inside.length - 1 : hit;
      const pr = vis(at, 3, 4), dim = end ? 1 : 1 - 0.85 * pr; const go = end ? stop : at(1) > 0 ? inside.length * (at(1) < 1 ? at(1) : 1) : stop * at(0); g.line(inside.slice(0, Math.max(2, Math.ceil(go) + 1)).map(([a, b]) => P(a, b)), { c: 'blue', w: 2, o: 0.8 * dim }); inside.forEach(([a, b], i) => g.dot(P(a, b), { c: i <= go ? 'blue' : 'soft', r: 2.6, o: dim * (i <= go ? 0.9 : 0.35) })); if (end ? hit >= 0 : at(1) <= 0 && at(0) > 0.98) g.dot(P(...inside[hit]), { c: 'yellow', r: 8 });
      if (!end && at(1) > 0 && at(3) <= 0) { const q = inside[Math.min(inside.length - 1, Math.floor(go))]; g.dot(P(...q), { c: 'red', r: 6 }); } if (!end && at(2) > 0 && at(3) <= 0) { g.rect(105, 86, 190, 52,{ c: 'red', fill: 0.85, w: 2, o: at(2) }); math(g, '\\text{no such program}', 200, 112, { size: 19, o: at(2) }); }
      if (pr > 0) { [1, 4, 8, 9, 16, 25, 27, 32, 36, 49].forEach((n) => { const hot = n === 8 || n === 9; g.dot([30 + 6.8 * n, 112], { c: hot ? 'yellow' : 'ink', r: hot ? 7 : 5, o: pr }); if (![9, 25].includes(n)) math(g, String(n), 30 + 6.8 * n - (n === 8 ? 5 : 0), 136, { size: 15, c: hot ? 'yellow' : 'ink', o: pr }); if (n === 9 || n === 25) math(g, String(n), 30 + 6.8 * n + 5, 88, { size: 15, c: hot ? 'yellow' : 'ink', o: pr }); }); }
      const t = vis(at, 4, 5); if (t > 0) ['\\text{exponents above } 1', '\\text{whole numbers}', '\\text{not } 0'].forEach((s, i) => { const o = t * clamp(at(4) * 4 - i); g.rect(110, 44 + 46 * i, 180, 36, { c: 'green', fill: 0.85, w: 1.8, o }); math(g, s, 200, 62 + 46 * i, { size: 18, o }); });
      if (end) { math(g, `x^2 - 7y^2 = ${k}`, 200, 230, { size: 21 }); math(g, hit >= 0 ? `(${inside[hit].join(', ')})` : k ? '\\text{nothing found: no answer yet}' : '\\text{only } (0, 0)', 200, 264, { size: 19, c: hit >= 0 ? 'yellow' : 'red' }); return; }
      notes(g, at, [[0, 'x^2 - 7y^2 = 2', 'yellow', 1, 0], [1, '\\text{no solution found so far}', 'red', 2, 0], [2, '\\text{Hilbert\'s tenth problem}', 'yellow', 3, 0], [3, '3^2 - 2^3 = 1', 'yellow', 4, 0], [4, '\\text{check every condition}', 'green', undefined, 0]], { y: 246, size: 20 });
    },
  },
};