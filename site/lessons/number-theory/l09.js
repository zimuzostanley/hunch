// Chapter 9, first part: continued fractions, convergents, infinite expansions, best approximation, Ford circles, Farey fractions, Hurwitz.
import { boxes, chooser, clamp, gcd, hud, math, nline, notes, pt, range, slider, vis } from './lib.js';
export const cfOf = (a, b) => { const o = []; while (b) { const q = Math.floor(a / b); o.push(q); [a, b] = [b, a - q * b]; } return o; }, convs = (l) => { let [p0, q0, p, q] = [1, 0, l[0], 1]; const o = [[p, q]]; for (const x of l.slice(1)) { [p0, q0, p, q] = [p, q, x * p + p0, x * q + q0]; o.push([p, q]); } return o; };
/** The squares cut from an a by b rectangle: [x, y, side, step]. */
const cut = (a, b) => { const o = []; let x = 0, y = 0, s = 0; while (a > 0 && b > 0) { if (a >= b) { const q = Math.floor(a / b); range(q, (i) => o.push([x + i * b, y, b, s])); x += q * b; a -= q * b; } else { const q = Math.floor(b / a); range(q, (i) => o.push([x, y + i * a, a, s])); y += q * a; b -= q * a; } s++; } return o; };
const COL = ['blue', 'yellow', 'green', 'pink', 'red', 'soft'], cfT = (l) => `[${l[0]}; ${l.slice(1).join(', ')}]`;
/** Ford circles over [lo, hi] with denominators up to n; look(p, q) may give c, o, fill. */
const ford = (g, lo, hi, n, { x0 = 30, x1 = 370, y = 212, o = 1, look = () => ({}) } = {}) => { hud(g); const S = (x1 - x0) / (hi - lo), X = (t) => x0 + S * (t - lo); g.line([[x0 - 12, y], [x1 + 12, y]], { c: 'soft', w: 1.5, o }); for (let q = 1; q <= n; q++) for (let p = Math.floor(lo * q); p <= Math.ceil(hi * q); p++) { if (gcd(p, q) !== 1) continue; const r = S / (2 * q * q), x = X(p / q); if (x < x0 - 1 || x > x1 + 1 || r < 0.6) continue; const l = look(p, q) ?? {}, ok = o * (l.o ?? 0.8); if (ok > 0) g.circle([x, y - r], r, { c: l.c ?? 'soft', w: l.w ?? 1.5, fill: r > 100 ? 0 : l.fill, o: ok, ...(r > 100 ? { from: p / q > (lo + hi) / 2 ? 90 : 20, to: p / q > (lo + hi) / 2 ? 160 : 90 } : {}) }); } return X; };
const S2 = Math.SQRT2 - 1;

export default {
  9: {
    title: 'Squares cut from a rectangle',
    beats: [
      { say: 'Take a rectangle of $45$ by $16$. Cut off squares of side $16$. Two of them fit, and a strip of $13$ by $16$ is left.' },
      { say: 'Do the same with the strip: one square of side $13$, then four of side $3$, then three of side $1$. Nothing is left.' },
      { say: 'These are the steps of Euclid: $45 = 2 \\cdot 16 + 13$, $16 = 1 \\cdot 13 + 3$, $13 = 4 \\cdot 3 + 1$, $3 = 3 \\cdot 1$. The last side is the greatest common divisor.' },
      { say: 'Write each step as a division: $\\frac{45}{16} = 2 + \\frac{13}{16}$, and $\\frac{16}{13} = 1 + \\frac3{13}$, and so on. Put one into the other: a continued fraction, written $[2; 1, 4, 3]$.' },
      { say: 'So a fraction has a finite expansion, and no base such as ten plays a role. The end can be written in two ways: $[2; 1, 4, 3] = [2; 1, 4, 2, 1]$. We take the shorter one.' },
      { say: 'Choose the length of the rectangle. The numbers of squares of each size are the expansion.' },
    ],
    controls: [slider('a', '$a$', 17, 60, 1, 45)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, a = end ? v.a : 45, b = 16, s = Math.min(8, 360 / a), L = cut(a, b), l = cfOf(a, b), go = end ? 99 : at(0) * 2 + at(1) * 8, x0 = 200 - (a * s) / 2, h = b * s;
      g.rect(x0, 24, a * s, h, { c: 'ink', w: 2, fill: 0.04 }); L.forEach(([x, y, d, k], i) => { const o = clamp(go - i); if (o > 0) g.rect(x0 + x * s, 24 + y * s, d * s, d * s, { c: COL[k % 6], w: 1.6, fill: 0.35, o }); });
      if (end) { math(g, `\\tfrac{${a}}{16} = ${l.length > 1 ? cfT(l) : l[0]}`, 200, 200, { size: 24, c: 'yellow' }); return; }
      notes(g, at, [[0, '45 = 2 \\cdot 16 + 13', 'blue', 3, 0], [1, '\\text{squares: } 2, 1, 4, 3', 'ink', 2, 1], [2, '16 = 1 \\cdot 13 + 3,\\quad 13 = 4 \\cdot 3 + 1,\\quad 3 = 3 \\cdot 1', 'yellow', 3, 1], [4, '[2; 1, 4, 3] = [2; 1, 4, 2, 1]', 'yellow', undefined, 3]], { y: 184, dy: 32, size: 18 });
      const q = at(3); if (q > 0) math(g, '\\tfrac{45}{16} = 2 + \\cfrac{1}{1 + \\cfrac{1}{4 + \\cfrac13}}', 200, 204, { size: 17, o: q });
    },
  },
  9.1: {
    title: 'Convergents',
    beats: [
      { say: 'Stop the expansion early. $[2; 1, 4, 3]$ gives $2$, then $[2; 1] = 3$, then $[2; 1, 4] = \\frac{14}5$, then $\\frac{45}{16}$. These fractions $\\frac{p_n}{q_n}$ are the convergents.' },
      { say: 'They need no nested fractions. Each new column is $a_n$ times the last column plus the one before: $p_n = a_np_{n-1} + p_{n-2}$, and the same for $q_n$. Start with $\\frac01$ and $\\frac10$.' },
      { say: 'Why: replace $a_n$ by $a_n + \\frac1{a_{n+1}}$ in the rule for $n$. Multiply above and below by $a_{n+1}$. Out comes the rule for $n + 1$.' },
      { say: 'Now cross-multiply neighbours: $p_nq_{n-1} - p_{n-1}q_n$. In the step only the sign changes, since the $a_n$ part cancels. So the value is always $1$ or $-1$.' },
      { say: 'So every convergent is in lowest terms, and neighbours differ by exactly $\\frac1{q_{n-1}q_n}$. And $45x - 16y = 1$ is solved for free by the column before the last.' },
      { say: 'Choose an expansion. Under each pair of columns stands its cross difference.' },
    ],
    controls: [chooser('k', '$a_n$', [[2, 1, 4, 3], [0, 3, 7, 2], [1, 1, 1, 1, 2], [3, 7, 16], [1, 2, 2, 2, 2]], 0, (l) => cfT(l))],
    draw(g, at, v) {
      const end = at(5) > 0, l = end ? [[2, 1, 4, 3], [0, 3, 7, 2], [1, 1, 1, 1, 2], [3, 7, 16], [1, 2, 2, 2, 2]][Math.round(v.k)] : [2, 1, 4, 3], c = [[0, 1], [1, 0], ...convs(l)], n = l.length, w = 46, x = 200 - (w * (n + 3)) / 2, go = end ? 99 : at(0) * (n + 2);
      boxes(g, [['', '', '', ...l], ['p', ...c.map((t) => t[0])], ['q', ...c.map((t) => t[1])]], { x, y: 30, w, h: 38, size: 17, look: (i, j) => { const hot = !end && at(1) > 0 && at(2) < 1 && i > 0 && (j === n + 2 ? 'yellow' : j === n + 1 ? 'blue' : j === n ? 'green' : null); return { o: j === 0 ? 1 : i === 0 ? (j < 3 ? 0 : clamp(go - j + 1)) : clamp(go - j + 1.4), c: hot || (j < 3 ? 'faint' : i ? 'blue' : 'soft'), fill: hot ? 0.45 * at(1) : 0.16 }; } });
      const d = end ? 1 : at(3); if (d > 0) range(n + 1).forEach((j) => { const [p0, q0] = c[j], [p, q] = c[j + 1]; math(g, String(p * q0 - p0 * q), x + w * (j + 2), 164, { size: 19, c: p * q0 - p0 * q > 0 ? 'green' : 'pink', o: clamp(d * (n + 1) - j) }); });
      if (end) { math(g, 'p_nq_{n-1} - p_{n-1}q_n = \\pm1', 200, 214, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '45 = 3 \\cdot 14 + 3,\\qquad 16 = 3 \\cdot 5 + 1', 'yellow', 2, 0], [2, '\\left(a_n + \\tfrac1{a_{n+1}}\\right)p_{n-1} + p_{n-2} = \\tfrac{a_{n+1}p_n + p_{n-1}}{a_{n+1}}', 'yellow', 3, 0.4], [4, '45 \\cdot 5 - 16 \\cdot 14 = 1', 'yellow', undefined, 0.2], [4, '\\frac{45}{16} - \\frac{14}5 = \\frac1{80}', 'ink', undefined, 1.8]], { y: 206, dy: 30, size: 19 });
    },
  },
  9.2: {
    title: 'An expansion that never ends',
    beats: [
      { say: 'For an irrational number the squares never fit. $\\sqrt2 = 1 + (\\sqrt2 - 1)$, and $\\frac1{\\sqrt2 - 1} = \\sqrt2 + 1 = 2 + (\\sqrt2 - 1)$. So the rest repeats: $\\sqrt2 = [1; 2, 2, 2, \\dots]$.' },
      { say: 'Do the convergents reach the number? $1 < \\sqrt2 < \\frac32$. Then $\\frac75 < \\sqrt2 < \\frac{17}{12}$. They lie on alternating sides, each pair inside the last one.' },
      { say: 'The length of each interval is $\\frac1{q_nq_{n+1}}$, and the $q_n$ grow at least like Fibonacci numbers. So the intervals shrink to one point: the expansion converges, whatever the $a_n \\ge 1$ are.' },
      { say: 'It is also unique. $a_0$ must be the whole part, since the rest lies between $0$ and $1$. Turn the rest over and repeat. Each irrational number has exactly one expansion.' },
      { say: 'The error is known in advance: $\\frac1{q_n(q_n + q_{n+1})} < \\left|\\alpha - \\frac{p_n}{q_n}\\right| < \\frac1{q_nq_{n+1}}$. A large $a_{n+1}$ makes $q_{n+1}$ large. So stopping before it is very good: $\\pi \\approx \\frac{355}{113}$.' },
      { say: 'Choose the number. In each row the interval between two convergents is blown up to the full width.' },
    ],
    controls: [chooser('k', '$\\alpha$', [[1, 2, 2, 2, 2, 2], [1, 1, 1, 1, 1, 1], [3, 7, 15, 1, 292, 1], [2, 1, 2, 1, 1, 4]], 0, (l) => cfT(l).replace(']', ', …]'))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, l = end ? [[1, 2, 2, 2, 2, 2], [1, 1, 1, 1, 1, 1], [3, 7, 15, 1, 292, 1], [2, 1, 2, 1, 1, 4]][Math.round(v.k)] : [1, 2, 2, 2, 2, 2], c = convs(l), go = end ? 9 : 1.2 * at(0) + 1.8 * at(1) + 2 * at(2), X = [60, 340], f = ([p, q]) => `\\tfrac{${p}}{${q}}`;
      range(4).forEach((k) => { const o = clamp(go - k); if (o <= 0) return; const y = 38 + 48 * k, A = c[k], B = c[k + 1], N = c[k + 2], val = ([p, q]) => p / q, lo = Math.min(val(A), val(B)), hi = Math.max(val(A), val(B)), P = (t) => X[0] + ((val(t) - lo) / (hi - lo)) * (X[1] - X[0]); g.line([[X[0], y], [X[1], y]], { c: 'soft', w: 2, o }); const a = P(B), b = P(N); g.line([[a, y], [b, y]], { c: 'yellow', w: 6, o: o * 0.8 }); [[A, 'blue'], [B, 'pink']].forEach(([t, col]) => { const x = P(t); g.dot([x, y], { c: col, r: 6, o }); math(g, f(t), x < 200 ? x - 30 : x + 30, y, { size: 17, c: col, o }); }); g.dot([b, y], { c: 'yellow', r: 5, o }); if (k < 3) { g.line([[Math.min(a, b), y + 4], [X[0], y + 44]], { c: 'faint', w: 1.5, o: o * clamp(go - k - 1) }); g.line([[Math.max(a, b), y + 4], [X[1], y + 44]], { c: 'faint', w: 1.5, o: o * clamp(go - k - 1) }); } });
      if (end) { math(g, `${cfT(l).replace(']', ', \\dots]')}`, 200, 232, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[0, '\\sqrt2 = [1; 2, 2, 2, \\dots]', 'yellow', 2, 0], [2, '\\left|\\tfrac{p_{n+1}}{q_{n+1}} - \\tfrac{p_n}{q_n}\\right| = \\tfrac1{q_nq_{n+1}} \\to 0', 'yellow', 3, 0], [3, '\\alpha = a_0 + \\tfrac1{\\alpha_1},\\quad \\alpha_1 = a_1 + \\tfrac1{\\alpha_2},\\ \\dots', 'yellow', 4, 0], [4, '\\left|\\pi - \\tfrac{355}{113}\\right| < \\tfrac1{113 \\cdot 33102}', 'yellow', undefined, 0]], { y: 238, size: 19 });
    },
  },
  9.3: {
    title: 'Points that strain towards a line',
    beats: [
      { say: 'Draw the line $y = \\alpha x$ with $\\alpha = \\sqrt2 - 1$. A fraction $\\frac pq$ is the lattice point $(q, p)$. Its height above or below the line is $|q\\alpha - p|$. Now turn the line level and stretch the heights.' },
      { say: 'Start at $(1, 0)$, far below. Walk outwards and mark each point nearer to the line than all before: $(2, 1)$, $(5, 2)$, $(12, 5)$. These are the convergents $\\frac12, \\frac25, \\frac5{12}$, on alternating sides.' },
      { say: 'The vectors of two neighbouring convergents span a cell of area $1$. So every lattice point is a whole combination $(q, p) = u(q_n, p_n) + v(q_{n+1}, p_{n+1})$.' },
      { say: 'Let $0 < q < q_{n+1}$. Then $u \\ne 0$, and $u, v$ have opposite signs or $v = 0$. The two vectors lie on opposite sides of the line, so the distances add: $|q\\alpha - p| \\ge |q_n\\alpha - p_n|$.' },
      { say: 'So up to the next denominator nothing beats the convergent. Among all fractions with $q \\le N$, the one nearest to $\\alpha$ is a convergent or an intermediate one, $\\frac{p_{n-1} + tp_n}{q_{n-1} + tq_n}$ with $0 < t \\le a_{n+1}$.' },
      { say: 'Choose the slope. Yellow points are the convergents.' },
    ],
    controls: [slider('a', '$\\alpha$', 0.2, 0.48, 0.01, 0.38, (x) => x.toFixed(2))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, a = end ? v.a : S2, l = end ? cfOf(Math.round(a * 100), 100) : [0, 2, 2, 2, 2], C = convs(l).filter(([p, q]) => q <= 25 && p > 0), s = 14, go = end ? 99 : at(1) * 4, z = end ? 1 : clamp(at(0) * 2 - 1), k = s + 366 * z ** 3, y0 = 200 - 85 * z, P = (x, y) => [26 + s * x, y0 - k * (y - z * a * x)];
      range(26).forEach((x) => range(13).forEach((y) => { const p = P(x, y); if (p[1] > 14 && p[1] < 214) g.dot(p, { c: 'soft', r: 2 + z }); })); g.line([P(0, 0), P(25.5, 25.5 * a)], { c: 'blue', w: 2.4, upto: end ? 1 : clamp(at(0) * 3) }); C.forEach(([p, q], i) => { const o = clamp(go - i); if (o <= 0 || Math.abs(p - q * a) > 0.2) return; g.line([P(q, p), P(q, a * q)], { c: 'red', w: 2.5, o }); g.dot(P(q, p), { c: 'yellow', r: 6, o }); if (q > 1) math(g, `\\tfrac{${p}}{${q}}`, P(q, p)[0], P(q, p)[1] + (p / q > a ? -20 : 22), { size: 17, c: 'yellow', o }); });
      const e = vis(at, 2, 5); if (e > 0 && !end) g.poly([P(0, 0), P(5, 2), P(17, 7), P(12, 5)], { c: 'green', fill: 0.35, w: 2, o: e }); const f = vis(at, 3, 5); if (f > 0 && !end) { g.dot(P(7, 3), { c: 'pink', r: 6, o: f }); g.line([P(7, 3), P(7, 7 * a)], { c: 'pink', w: 2.5, o: f }); }
      if (end) { math(g, `${a.toFixed(2)} = ${cfT(l)}`, 200, 240, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[0, '|q\\alpha - p|', 'red', 2, 0], [2, '5 \\cdot 5 - 2 \\cdot 12 = 1', 'green', 3, 0], [3, '(7, 3) = (12, 5) - (5, 2)', 'pink', 4, 0], [4, '\\tfrac37 = \\tfrac{1 + 2}{2 + 5}: \\text{ intermediate}', 'yellow', undefined, 0]], { y: 244, size: 19 });
    },
  },
  9.4: {
    title: 'Closer than one half over q squared',
    beats: [
      { say: 'Put a circle on every reduced fraction $\\frac pq$: it touches the line there and has the radius $\\frac1{2q^2}$. These are the Ford circles. They never cut each other.' },
      { say: 'The vertical line at $\\alpha$ meets the circle of $\\frac pq$ exactly if $\\left|\\alpha - \\frac pq\\right| < \\frac1{2q^2}$. Every fraction that is so close must be a convergent of $\\alpha$.' },
      { say: 'Proof: let $q_n \\le q < q_{n+1}$ and suppose $\\frac pq \\ne \\frac{p_n}{q_n}$. The convergent is best: $|q_n\\alpha - p_n| \\le |q\\alpha - p| < \\frac1{2q}$. So $\\left|\\alpha - \\frac{p_n}{q_n}\\right| < \\frac1{2qq_n}$.' },
      { say: 'Then $\\frac1{qq_n} \\le \\left|\\frac pq - \\frac{p_n}{q_n}\\right| < \\frac1{2qq_n} + \\frac1{2q^2}$. This gives $\\frac1{2qq_n} < \\frac1{2q^2}$, so $q < q_n$. A contradiction.' },
      { say: 'This breaks codes. In RSA with $ed = 1 + k\\varphi(n)$ the public $\\frac en$ is very near to the secret $\\frac kd$. If $d$ is small, the gap is below $\\frac1{2d^2}$, and $\\frac kd$ is a convergent of $\\frac en$.' },
      { say: 'Move $\\alpha$. The circles that the line meets are lit.' },
    ],
    controls: [slider('a', '$\\alpha$', 0.03, 0.97, 0.005, 0.415, (x) => x.toFixed(3))],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? v.a : S2, on = (p, q) => Math.abs(a - p / q) < 1 / (2 * q * q), lit = end ? 1 : at(1), X = ford(g, 0, 1, 14, { o: end ? 1 : Math.max(0.01, at(0)), look: (p, q) => (on(p, q) && lit > 0 ? { c: 'yellow', w: 2.5, fill: 0.2 * lit, o: 1 } : { c: 'blue', o: 0.5 }) }), n = range(12, (i) => i + 1).flatMap((q) => range(q + 1, (p) => [p, q])).filter(([p, q]) => gcd(p, q) === 1 && on(p, q));
      if (lit > 0) { g.line([[X(a), 212], [X(a), 212 - 200 * lit]], { c: 'red', w: 2.4 }); math(g, '\\alpha', X(a), 226, { size: 18, c: 'red', o: lit }); }
      if (end) { math(g, n.map(([p, q]) => `\\tfrac{${p}}{${q}}`).join(',\\ '), 200, 262, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[0, '\\text{radius } \\tfrac1{2q^2}', 'blue', 1, 0], [1, '\\tfrac01,\\ \\tfrac12,\\ \\tfrac25,\\ \\tfrac5{12}', 'yellow', 2, 0], [2, '\\left|\\alpha - \\tfrac{p_n}{q_n}\\right| < \\tfrac1{2qq_n}', 'yellow', 3, 0], [3, '\\tfrac1{qq_n} < \\tfrac1{2qq_n} + \\tfrac1{2q^2} \\ \\Rightarrow\\ q < q_n', 'yellow', 4, 0], [4, '\\left|\\tfrac en - \\tfrac kd\\right| < \\tfrac1{2d^2}', 'yellow', undefined, 0]], { y: 262, size: 20 });
    },
  },
  9.5: {
    title: 'Farey fractions and Dirichlet',
    beats: [
      { say: 'Write all fractions from $0$ to $1$ with denominators up to $n$ in order. For $n = 5$: $\\frac01, \\frac15, \\frac14, \\frac13, \\frac25, \\frac12, \\frac35, \\frac23, \\frac34, \\frac45, \\frac11$. This is the Farey sequence.' },
      { say: 'Neighbours $\\frac ab < \\frac cd$ always satisfy $bc - ad = 1$. Then their Ford circles touch: the height, the width and the radii fit into Pythagoras.' },
      { say: 'Why: the point $(b, a)$ is primitive, so $bx - ay = 1$ has a solution with $n - b < y \\le n$. That fraction $\\frac xy$ lies $\\frac1{by}$ after $\\frac ab$. Anything between needs a denominator of at least $b + y > n$.' },
      { say: 'The first fraction to come between neighbours is the mediant $\\frac{a + c}{b + d}$. Its circle fits into the gap.' },
      { say: 'Dirichlet: for each $\\alpha$ and $N$ some $q \\le N$ has $|q\\alpha - p| < \\frac1N$. Put $0, \\alpha, 2\\alpha, \\dots, N\\alpha$ on a circle of length $1$. That is $N + 1$ points for $N$ arcs, so two share an arc.' },
      { say: 'Choose $n$: the Farey sequence with its circles, and its length.' },
    ],
    controls: [slider('n', '$n$', 1, 12, 1, 6)],
    draw(g, at, v) {
      const end = at(5) > 0, F = (n) => range(n, (i) => i + 1).flatMap((q) => range(q + 1, (p) => [p, q])).filter(([p, q]) => gcd(p, q) === 1).sort((x, y) => x[0] / x[1] - y[0] / y[1]), d = at(4);
      if (d > 0 && !end) { hud(g); const N = 7, a = 0.293, c = [130, 120], R = 88; range(N).forEach((i) => g.line([c, pt(c, R, 90 - (360 * i) / N)], { c: 'faint', w: 1.6, o: d })); g.circle(c, R, { c: 'soft', w: 2, o: d }); range(N + 1).forEach((k) => { const t = (k * a) % 1, o = d * clamp(d * 10 - k), p = pt(c, R, 90 - 360 * t), hot = k === 0 || k === 7; g.dot(p, { c: hot ? 'yellow' : 'blue', r: 6, o }); math(g, String(k), pt(c, R + 17, 90 - 360 * t)[0], pt(c, R + 17, 90 - 360 * t)[1], { size: 16, c: hot ? 'yellow' : 'ink', o }); }); math(g, '\\alpha = 0.293', 312, 70, { size: 19, o: d }); math(g, '7\\alpha = 2.051', 312, 110, { size: 19, c: 'yellow', o: d }); math(g, '|7\\alpha - 2| < \\tfrac17', 312, 156, { size: 21, c: 'yellow', o: d }); return; }
      const n = end ? v.n : 5, L = F(n), hot = !end && at(1) > 0, m = !end && at(3), X = ford(g, 0, 1, n + (m ? 2 : 0), { look: (p, q) => { const i = L.findIndex(([x, y]) => x === p && y === q); if (i < 0) return p === 3 && q === 7 ? { c: 'green', o: m, fill: 0.4 } : { o: 0 }; const h = hot && ((p === 2 && q === 5) || (p === 1 && q === 2)); return { c: h ? 'yellow' : 'blue', fill: h ? 0.3 * at(1) : 0, w: h ? 2.4 : 1.5, o: end ? 0.8 : clamp(at(0) * 12 - i) }; } });
      if (n < 7) L.forEach(([p, q], i) => math(g, `\\tfrac{${p}}{${q}}`, X(p / q), 230, { size: 16, o: end ? 1 : clamp(at(0) * 12 - i), c: hot && ((p === 2 && q === 5) || (p === 1 && q === 2)) ? 'yellow' : 'ink' }));
      if (end) { math(g, `|F_{${n}}| = ${L.length}`, 200, 268, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '5 \\cdot 1 - 2 \\cdot 2 = 1', 'yellow', 2, 0], [2, '\\tfrac xy - \\tfrac ab = \\tfrac1{by},\\qquad b + y > n', 'yellow', 3, 0], [3, '\\tfrac{2 + 1}{5 + 2} = \\tfrac37', 'green', 4, 0]], { y: 270, size: 20 });
    }, fade: [4],
  },
  9.6: {
    title: 'The number that is hardest to approximate',
    beats: [
      { say: 'How good can approximations be for every number? Look at $\\left|\\alpha - \\frac pq\\right| < \\frac1{cq^2}$. With $c = 2$ one of any two neighbouring convergents satisfies it. How large may $c$ be?' },
      { say: 'Hurwitz: for each irrational $\\alpha$ there are infinitely many $\\frac pq$ with $\\left|\\alpha - \\frac pq\\right| < \\frac1{\\sqrt5q^2}$. One of any three neighbouring convergents does it.' },
      { say: 'Suppose two neighbours fail, and put $x = \\frac{q_{n+1}}{q_n}$. Their distances add up to $\\frac1{q_nq_{n+1}}$. So $\\frac1{\\sqrt5}\\left(x + \\frac1x\\right) \\le 1$. This forces $x < \\frac{1 + \\sqrt5}2$.' },
      { say: 'If three fail, two such quotients in a row are below $\\varphi = \\frac{1 + \\sqrt5}2$. But the next quotient is $a + \\frac1x \\ge 1 + \\frac1x > 1 + \\frac1\\varphi = \\varphi$. A contradiction.' },
      { say: 'And $\\sqrt5$ is the limit. For $\\varphi = [1; 1, 1, \\dots]$ all $a_n$ are as small as possible. There $q_n^2\\left|\\varphi - \\frac{p_n}{q_n}\\right| \\to \\frac1{\\sqrt5}$, so no larger constant works.' },
      { say: 'Choose the repeated number $a$ in $[a; a, a, \\dots]$. The bars are $q_n^2\\left|\\alpha - \\frac{p_n}{q_n}\\right|$. The red line is $\\frac1{\\sqrt5}$.' },
    ],
    controls: [slider('a', '$a$', 1, 6, 1, 2)],
    draw(g, at, v) {
      hud(g); const bars = (l, val, o, go) => { const Y = (t) => 200 - 270 * t; g.line([[40, 200], [370, 200]], { c: 'soft', w: 2, o }); g.line([[40, Y(1 / Math.sqrt(5))], [370, Y(1 / Math.sqrt(5))]], { c: 'red', w: 2, dash: [6, 5], o }); math(g, '\\tfrac1{\\sqrt5}', 22, Y(1 / Math.sqrt(5)), { size: 17, c: 'red', o }); convs(l).slice(0, 8).forEach(([p, q], i) => { const e = Math.min(0.68, q * q * Math.abs(val - p / q)); g.rect(54 + 40 * i, Y(e * clamp(go - i)), 26, 270 * e * clamp(go - i), { c: e < 1 / Math.sqrt(5) ? 'green' : 'blue', fill: 0.45, w: 1.6, o }); }); };
      if (at(5) > 0) { const a = v.a; bars(range(9, () => a), (a + Math.sqrt(a * a + 4)) / 2, 1, 9); math(g, `[${a}; ${a}, ${a}, \\dots] = \\tfrac{${a} + \\sqrt{${a * a + 4}}}2`, 200, 244, { size: 20, c: 'yellow' }); return; }
      const o = vis(at, 0, 2); if (o > 0) { bars([2, 1, 2, 1, 1, 4, 1, 1, 6, 1], Math.E, o, at(0) * 9); math(g, '\\alpha = e', 200, 40, { size: 19, o }); }
      const w = vis(at, 2, 4); if (w > 0) { g.panel([40, 20, 330, 180], [0.9, 2.1, 0.8, 1.1], (h) => { h.plot((x) => (x + 1 / x) / Math.sqrt(5), 0.95, 2.05, { c: 'blue', o: w, upto: at(2) }); h.line([[0.9, 1], [2.1, 1]], { c: 'red', w: 2, o: w }); h.line([[1.618, 0.8], [1.618, 1]], { c: 'yellow', w: 2, o: w }); h.dot([1.618, 1], { c: 'yellow', r: 6, o: w }); }); g.line([[40, 200], [370, 200]], { c: 'soft', w: 2, o: w }); math(g, '\\varphi', 237, 214, { size: 18, c: 'yellow', o: w }); math(g, '1', 67, 214, { size: 17, c: 'soft', o: w }); }
      const e = at(4); if (e > 0) bars(range(9, () => 1), (1 + Math.sqrt(5)) / 2, e, e * 9);
      notes(g, at, [[0, 'q_n^2\\left|\\alpha - \\tfrac{p_n}{q_n}\\right|', 'ink', 1, 0], [1, '\\text{one of three is below } \\tfrac1{\\sqrt5}', 'green', 2, 0], [2, '\\tfrac1{\\sqrt5}\\left(x + \\tfrac1x\\right) \\le 1 \\ \\Rightarrow\\ x < \\varphi', 'yellow', 3, 0], [3, 'x < \\varphi \\ \\Rightarrow\\ a + \\tfrac1x > \\varphi', 'yellow', 4, 0], [4, '\\varphi = [1; 1, 1, 1, \\dots]', 'yellow', undefined, 0]], { y: 250, size: 20 });
    }, fade: [2, 4],
  },
};