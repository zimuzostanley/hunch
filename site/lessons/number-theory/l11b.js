// Chapter 11, second part: Newton polygons, zeros of series, the Hilbert symbol, local and global solutions, extensions, congruences between powers.
import { boxes, chooser, clamp, factor, gcd, hud, leg, math, mod, notes, ordMod, pt, range, slider, vis, vp } from './lib.js';
import { PS, tree } from './l11.js';
/** Lower hull of points (i, v), left to right. */
const hull = (P) => { const h = []; for (const q of P) { while (h.length > 1) { const [a, b] = h.slice(-2); if ((b[1] - a[1]) * (q[0] - a[0]) >= (q[1] - a[1]) * (b[0] - a[0])) h.pop(); else break; } h.push(q); } return h; };
const frT = (a, b) => { const d = gcd(Math.abs(a), b) || 1; return b === d ? String(a / d) : `\\tfrac{${a / d}}{${b / d}}`; };
/** Hilbert symbol at p (0 is the real place). */
export const hilb = (a, b, p) => { if (!p) return a < 0 && b < 0 ? -1 : 1; const s = vp(a, p), t = vp(b, p), u = a / p ** s, w = b / p ** t; if (p === 2) { const e = (x) => mod((x - 1) / 2, 2), o = (x) => (mod(x, 8) === 3 || mod(x, 8) === 5 ? 1 : 0); return (e(u) * e(w) + s * o(w) + t * o(u)) % 2 ? -1 : 1; } return (s * t * ((p - 1) / 2) % 2 ? -1 : 1) * (t % 2 ? leg(u, p) : 1) * (s % 2 ? leg(w, p) : 1); };
const places = (...l) => [0, 2, ...new Set(l.flatMap((n) => factor(Math.abs(n)).map((f) => f[0])).filter((p) => p > 2))].sort((a, b) => a - b), plT = (p) => (p ? String(p) : '\\infty');
const lamps = (g, L, y, o, t = 1) => L.forEach(([p, s], i) => { const x = 200 + (i - (L.length - 1) / 2) * Math.min(64, 330 / L.length), e = o * clamp(t * (L.length + 1) - i); g.dot([x, y], { c: s > 0 ? 'green' : 'red', r: 15, o: e * 0.75 }); math(g, s > 0 ? '+' : '-', x, y, { size: 20, o: e }); math(g, plT(p), x, y + 32, { size: 19, c: 'soft', o: e }); });
const NZ = range(61, (i) => i - 30).filter((x) => x);
// Berstel's recurrence: six zeros and no more.
const BER = (() => { const u = [0n, 0n, 1n]; while (u.length < 60) { const n = u.length; u.push(2n * u[n - 1] - 4n * u[n - 2] + 4n * u[n - 3]); } return u.map(Number); })();

export default {
  11.8: {
    title: 'Newton polygons',
    beats: [
      { say: 'Take $x^3 - 11x^2 + 26x - 16$ and $p = 2$. Over each power $x^i$ draw a point at the height $v_2$ of its coefficient: $4, 1, 0, 0$.' },
      { say: 'Stretch a string under the points. This lower hull is the Newton polygon. Here it has the slopes $-3$, $-1$ and $0$.' },
      { say: 'The roots are $8$, $2$ and $1$, and $v_2$ of them is $3$, $1$ and $0$. These are the slopes with the sign changed. A piece of width $w$ gives $w$ roots.' },
      { say: 'Why? If $v(x) = m$, the term $a_ix^i$ has the valuation $v(a_i) + mi$. In a sum that is $0$ the smallest value must occur twice. So a line of slope $-m$ touches the points from below at two of them.' },
      { say: 'An Eisenstein polynomial has one single slope $-\\frac1n$. So each root has $v = \\frac1n$. In a product of two factors, $v(a_0) = 1$ would have to split. So it is irreducible.' },
      { say: 'Choose the valuations of the three lower coefficients of $x^3 + \\dots$ and read off those of the roots.' },
    ],
    controls: [slider('a', '$v(a_0)$', 0, 6, 1, 5), slider('b', '$v(a_1)$', 0, 6, 1, 2), slider('c', '$v(a_2)$', 0, 6, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, eis = vis(at, 4, 5), W = eis > 0 ? [1, 2, 1, 1, 0] : end ? [v.a, v.b, v.c, 0] : [4, 1, 0, 0], n = W.length - 1, X = (i) => 70 + (i * 260) / n, Y = (t) => 182 - 24 * t; g.line([[50, 182], [350, 182]], { c: 'soft', w: 1.5 }); g.line([[70, 194], [70, 18]], { c: 'soft', w: 1.5 }); range(7).forEach((t) => math(g, String(t), 52, Y(t), { size: 14, c: 'soft' }));
      range(n + 1).forEach((i) => math(g, i ? (i === 1 ? 'x' : `x^${i}`) : '1', X(i), 200, { size: 17 })); const H = hull(W.map((t, i) => [i, t])), t = end || eis > 0 ? 1 : at(1); if (t > 0) H.slice(1).forEach((q, i) => { const u = H[i], e = clamp(t * H.length - i); g.line([[X(u[0]), Y(u[1])], [X(q[0]), Y(q[1])]], { c: 'yellow', w: 3.5, o: e, upto: e }); const tt = vis(at, 2, 3) || (end || eis > 0 ? 1 : 0); if (tt > 0) math(g, frT(u[1] - q[1], q[0] - u[0]), (X(u[0]) + X(q[0])) / 2 + 16, (Y(u[1]) + Y(q[1])) / 2 - 16, { size: 18, c: 'green', o: tt }); });
      W.forEach((h, i) => g.dot([X(i), Y(h)], { c: 'blue', r: 6.5, o: clamp((end || eis > 0 ? 1 : at(0)) * (n + 2) - i) }));
      const l = vis(at, 3, 4); if (l > 0) { const m = 1, c = 2 - 3.6 * (1 - at(3)); g.line([[X(-0.1), Y(c + 0.1)], [X(Math.max(0.2, Math.min(3, c + 0.6))), Y(c - Math.max(0.2, Math.min(3, c + 0.6)))]], { c: 'pink', w: 2.6, o: l }); if (at(3) >= 1) [[1, 1], [2, 0]].forEach(([i, h]) => g.circle([X(i), Y(h)], 11, { c: 'pink', w: 2.4, o: l })); math(g, '\\text{slope } -m', 330, 30, { size: 17, c: 'pink', o: l * m }); }
      if (end) { const out = []; H.slice(1).forEach((q, i) => { const u = H[i]; for (let k = 0; k < q[0] - u[0]; k++) out.push(frT(u[1] - q[1], q[0] - u[0])); }); math(g, `v(\\text{roots}) = ${out.join(',\\ ')}`, 200, 246, { size: 23, c: 'green' }); return; }
      notes(g, at, [[0, 'v_2(16) = 4,\\quad v_2(26) = 1,\\quad v_2(11) = 0', 'blue', 1, 0], [1, '\\text{slopes } -3,\\ -1,\\ 0', 'yellow', 2, 0], [2, '(x - 8)(x - 2)(x - 1)', 'green', 3, 0], [3, 'v(a_i) + mi \\ge c \\text{ with equality twice}', 'pink', 4, 0], [4, 'x^4 + 2x^3 + 6x^2 + 4x + 2', 'yellow', undefined, 0]], { y: 238, size: 21 });
    },
  },
  11.9: {
    title: 'Counting the zeros of a recurrence',
    beats: [
      { say: 'Take a power series whose coefficients tend to $0$, so it converges on all of $\\mathbb Z_p$. Let $a_N$ be the last coefficient of largest size. Then it has at most $N$ zeros in $\\mathbb Z_p$. This is Strassman\'s theorem.' },
      { say: 'Why: at a zero $z$ one can divide by $x - z$. The last largest coefficient then stands one place earlier. After $N$ steps it is $a_0$, and it beats all other terms: no more zeros.' },
      { say: 'Now a sequence: $u_{n+3} = 2u_{n+2} - 4u_{n+1} + 4u_n$ with $0, 0, 1$. It hits $0$ again and again. Will this ever stop?' },
      { say: 'Write $u_n$ as a sum of $n$th powers $c\\,\\alpha^n$ in some $\\mathbb Q_p$. Mod $p$ the powers repeat after $p - 1$ steps. So $\\alpha^{p-1} = 1 + pb$ is close to $1$.' },
      { say: 'Fix $r$ and put $n = r + (p-1)m$. Then $\\alpha^n = \\alpha^r(1 + pb)^m$ is a power series in $m$. By Strassman it is zero always or only finitely often. This is Skolem\'s method.' },
      { say: 'Here the zeros are $n = 0, 1, 4, 6, 13, 52$. There are no others (told). Choose how far to look.' },
    ],
    controls: [slider('n', '$n$ up to', 5, 58, 1, 20)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, s = vis(at, 0, 2); if (s > 0) { const V = [2, 1, 3, 1, 2, 4, 3, 5, 6], sh = at(1); range(9).forEach((i) => { const h = 88 / 1.55 ** V[i] * 1.3, x = 44 + 36 * i, y = 150; g.rect(x, y - h, 28, h, { c: i === 3 ? 'yellow' : i === 1 ? 'pink' : 'blue', fill: 0.5, w: 1.5, o: s * clamp(at(0) * 10 - i) }); math(g, `a_${i}`, x + 14, 168, { size: 16, c: i === 3 ? 'yellow' : 'ink', o: s }); }); if (sh > 0) range(3).forEach((i) => { const x = 44 + 36 * (3 - i) + 6, q = clamp(sh * 4 - i); g.arrow([x, 50], [x - 26, 50], { c: 'red', w: 2.4, o: s * q }); }); }
      const show = end || (at(2) > 0 && at(3) <= 0); if (show) { const N = end ? v.n : 14, w = 340 / (N + 1), t = end ? 1 : at(2); g.line([[30, 110], [376, 110]], { c: 'soft', w: 1.4 }); range(N + 1).forEach((n) => { const u = BER[n], h = u ? 6 + 78 * Math.log(1 + Math.abs(u)) / Math.log(1 + Math.max(...BER.slice(0, N + 1).map(Math.abs))) : 0, x = 32 + w * n, o = clamp(t * (N + 2) - n); if (u) g.rect(x, u > 0 ? 110 - h : 110, Math.max(2, w - 2), h, { c: u > 0 ? 'blue' : 'pink', fill: 0.5, w: 1, o }); else { g.dot([x + w / 2 - 1, 110], { c: 'yellow', r: 6, o }); math(g, String(n), x + w / 2 - 1, 206 + (w < 14 ? (BER.slice(0, n).filter((z) => !z).length % 2) * 17 : 0), { size: 17, c: 'yellow', o }); } }); if (end) { math(g, `\\text{zeros up to } ${N}\\text{: } ${BER.slice(0, N + 1).filter((u) => !u).length}`, 200, 246, { size: 21, c: 'yellow' }); return; } }
      const c = vis(at, 3, 5); if (c > 0) { const p = 7, C = [110, 110], cls = at(4) > 0; range(6).forEach((i) => { const q = pt(C, 72, 90 - 60 * i), l = 3 ** i % p; g.dot(q, { c: cls && i === 2 ? 'yellow' : 'soft', r: 15, o: c * 0.5 }); math(g, String(l), q[0], q[1], { size: 19, o: c }); const a = pt(C, 72, 90 - 60 * i - 16), b = pt(C, 72, 90 - 60 * i - 43); g.arrow(a, b, { c: 'blue', w: 1.8, o: c * clamp(at(3) * 7 - i) }); }); if (cls) range(5).forEach((m) => { const y = 40 + 34 * m; g.dot([250, y], { c: 'yellow', r: 5, o: c * clamp(at(4) * 6 - m) }); math(g, `n = ${2 + 6 * m}`, 306, y, { size: 18, o: c * clamp(at(4) * 6 - m) }); }); else math(g, '3^n \\text{ mod } 7', 300, 110, { size: 20, c: 'blue', o: c }); }
      notes(g, at, [[0, '|a_n| \\le |a_N|,\\quad |a_n| < |a_N| \\text{ for } n > N', 'yellow', 1, 0], [1, 'f(x) = (x - z)\\,g(x)', 'red', 2, 0], [2, 'u_{n+3} = 2u_{n+2} - 4u_{n+1} + 4u_n', 'yellow', 3, 1], [3, '\\alpha^{p-1} \\equiv 1 \\pmod p', 'blue', 4, 0.4], [4, '\\alpha^{r + (p-1)m} = \\alpha^r(1 + pb)^m', 'yellow', undefined, 0.4]], { y: 218, size: 20 });
    },
  },
  '11.10': {
    title: 'The Hilbert symbol',
    beats: [
      { say: 'Can $ax^2 + by^2 = z^2$ be solved with numbers of $\\mathbb Q_p$ that are not all $0$? If so, write $(a, b)_p = 1$, otherwise $-1$. For the real numbers write $(a, b)_\\infty$.' },
      { say: 'Example $(3, 5)$. Each place gets a lamp: $\\infty$, $2$, $3$, $5$ and so on. At primes $p > 2$ that divide neither $a$ nor $b$ the lamp is always green.' },
      { say: 'At an odd prime $p$ that divides $a$ once and $b$ not at all, only the Legendre symbol counts: $(a, b)_p = \\left(\\frac bp\\right)$. Here $5$ is no square mod $3$.' },
      { say: 'At $p = 2$ odd numbers count mod $4$: $(a, b)_2 = -1$ exactly if both are $\\equiv 3$ mod $4$. With a factor $2$ the remainders mod $8$ enter as well.' },
      { say: 'Now count the red lamps. Their number is always even. For two odd primes this says $\\left(\\frac pq\\right)\\left(\\frac qp\\right)(p, q)_2 = 1$: quadratic reciprocity, as a law about all places together.' },
      { say: 'Choose $a$ and $b$. Try to make an odd number of lamps red.' },
    ],
    controls: [chooser('a', '$a$', NZ, NZ.indexOf(6)), chooser('b', '$b$', NZ, NZ.indexOf(-21))],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0; if (end) { const a = NZ[Math.round(v.a)], b = NZ[Math.round(v.b)], L = places(a, b).map((p) => [p, hilb(a, b, p)]); lamps(g, L, 100, 1); math(g, `a = ${a},\\quad b = ${b}`, 200, 34, { size: 21 }); math(g, `\\text{red lamps: } ${L.filter((l) => l[1] < 0).length}`, 200, 210, { size: 23, c: 'yellow' }); return; }
      const o0 = vis(at, 0, 1); if (o0 > 0) { const sol = [[1, 3, 'green'], [2, 5, 'red']]; [['(2, 7)_\\infty', '2 \\cdot 1^2 + 7 \\cdot 1^2 = 3^2', 'green'], ['(-1, -1)_\\infty', '-x^2 - y^2 = z^2', 'red'], ['(3, 5)_3', '5y^2 \\equiv z^2 \\pmod 3', 'red']].forEach(([s, t, c], i) => { const e = o0 * clamp(at(0) * 4 - i), y = 50 + 58 * i; g.dot([48, y], { c, r: 13, o: e * 0.8 }); math(g, s, 126, y, { size: 21, o: e }); math(g, t, 276, y, { size: 19, c, o: e }); }); void sol; }
      const o1 = vis(at, 1, 4); if (o1 > 0) { lamps(g, [0, 2, 3, 5, 7, 11].map((p) => [p, hilb(3, 5, p)]), 90, o1, at(1)); if (at(2) > 0 && at(3) <= 0) g.circle([200 - 0.5 * 55 + 0, 90], 22, { c: 'yellow', w: 2.5, o: at(2) }); if (at(3) > 0) g.circle([200 - 1.5 * 55, 90], 22, { c: 'yellow', w: 2.5, o: at(3) }); }
      const o2 = vis(at, 4, 5); if (o2 > 0) [[3, 7], [3, 5], [5, 11], [7, 11]].forEach(([p, q], i) => { const y = 34 + 48 * i, e = o2 * clamp(at(4) * 5 - i); math(g, `(${p}, ${q})`, 70, y, { size: 20, o: e }); [2, p, q].forEach((l, j) => { const s = hilb(p, q, l); g.dot([160 + 74 * j, y], { c: s > 0 ? 'green' : 'red', r: 13, o: e * 0.8 }); math(g, String(l), 188 + 74 * j, y, { size: 17, c: 'soft', o: e }); }); });
      notes(g, at, [[0, 'ax^2 + by^2 = z^2 \\text{ solvable?}', 'yellow', 1, 0], [1, '3x^2 + 5y^2 = z^2', 'yellow', 2, 0], [2, '(3, 5)_3 = \\left(\\tfrac53\\right) = -1', 'red', 3, 0], [3, '(3, 5)_2 = 1,\\quad 5 \\equiv 1 \\pmod 4', 'green', 4, 0], [4, '\\prod_v (a, b)_v = 1', 'yellow', undefined, 0]], { y: 230, size: 22 });
    },
  },
  11.11: {
    title: 'Local everywhere, so global',
    beats: [
      { say: 'If a form in whole numbers has a rational zero besides $0$, it has one in $\\mathbb R$ and in each $\\mathbb Q_p$. Each place is a test that can only say no.' },
      { say: 'Hasse and Minkowski (told): for quadratic forms the tests are enough. If no place says no, there is a rational zero. Quadratic, that is the point.' },
      { say: 'And only finitely many places need a test. If $p > 2$ divides no coefficient of $ax^2 + by^2 + cz^2$, there is a solution mod $p$, and Hensel lifts it.' },
      { say: 'For three variables this is Legendre\'s theorem from chapter $10$. And the red places come in pairs, so one test may be left out.' },
      { say: 'With four variables a single place can say no. $x^2 + y^2 + z^2 = 7w^2$ fails only in $\\mathbb Q_2$: mod $8$ three squares never give $7$. With five or more variables only the real numbers can say no (told).' },
      { say: 'Choose $a, b, c$ for $ax^2 + by^2 = cz^2$. If all lamps are green, a solution is shown.' },
    ],
    controls: [slider('a', '$a$', 1, 11, 1, 3), slider('b', '$b$', 1, 11, 1, 5), slider('c', '$c$', 1, 30, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, L = (a, b, c) => places(a, b, c).map((p) => [p, hilb(a * c, b * c, p)]); if (end) { const { a, b, c } = v, l = L(a, b, c), bad = l.filter((x) => x[1] < 0); lamps(g, l, 100, 1); const co = (t) => (t === 1 ? '' : t); math(g, `${co(a)}x^2 + ${co(b)}y^2 = ${co(c)}z^2`, 200, 34, { size: 22 }); let s = null; if (!bad.length) for (let z = 1; z < 60 && !s; z++) for (let x = 0; x * x * a <= c * z * z && !s; x++) { const y = Math.sqrt((c * z * z - a * x * x) / b); if (Number.isInteger(y)) s = [x, y, z]; } math(g, s ? `(x, y, z) = (${s.join(', ')})` : `\\text{no solution: } ${bad.map((x) => plT(x[0])).join(' \\text{ and } ')}`, 200, 214, { size: 22, c: s ? 'green' : 'red' }); return; }
      const o = vis(at, 0, 3); if (o > 0) { const two = at(1) > 0, m = [0, 2, 3, 5, 7, 11]; m.forEach((p, i) => { const x = 50 + 60 * i, e = o * clamp(at(0) * 7 - i), far = at(2) > 0 && p > 5; g.rect(x - 20, 40, 40, 70, { c: far ? 'soft' : 'green', fill: far ? 0.08 : 0.25, w: 1.8, o: e }); math(g, plT(p), x, 75, { size: 22, o: e }); if (two) g.line([[x, 112], [200, 172]], { c: far ? 'soft' : 'green', w: 1.8, o: o * at(1) * 0.8, upto: at(1) }); }); if (two) { g.dot([200, 174], { c: 'yellow', r: 20, o: o * at(1) * 0.6 }); math(g, '\\mathbb Q', 200, 174, { size: 22, o: o * at(1) }); } }
      const p = vis(at, 3, 4); if (p > 0) [[3, 5, 2], [1, 1, 3], [2, 3, 7]].forEach((t, i) => { const y = 40 + 62 * i, l = L(...t); math(g, `(${t.join(', ')})`, 64, y, { size: 20, o: p }); l.forEach(([q, s], j) => { const e = p * clamp(at(3) * 9 - i * 2 - j); g.dot([140 + 54 * j, y], { c: s > 0 ? 'green' : 'red', r: 12, o: e * 0.8 }); math(g, plT(q), 140 + 54 * j, y + 25, { size: 15, c: 'soft', o: e }); }); });
      const q = vis(at, 4, 5); if (q > 0) { const S = [...new Set([0, 1, 4].flatMap((a) => [0, 1, 4].flatMap((b) => [0, 1, 4].map((c) => (a + b + c) % 8))))]; range(8).forEach((i) => { const u = pt([200, 104], 74, 90 - 45 * i), h = S.includes(i); g.dot(u, { c: h ? 'green' : 'red', r: 16, o: q * 0.7 * clamp(at(4) * 9 - i) }); math(g, String(i), u[0], u[1], { size: 20, o: q }); }); math(g, 'x^2 + y^2 + z^2', 200, 104, { size: 16, o: q }); }
      notes(g, at, [[0, '\\text{rational zero} \\Rightarrow \\text{zero at each place}', 'green', 1, 1], [1, '\\text{zero at each place} \\Rightarrow \\text{rational zero}', 'yellow', 2, 1], [2, 'ax^2 + by^2 \\equiv -c \\pmod p', 'yellow', 3, 1], [3, 'ax^2 + by^2 = cz^2', 'yellow', 4, 1], [4, 'x^2 + y^2 + z^2 \\not\\equiv 7 \\pmod 8', 'red', undefined, 1]], { y: 206, size: 21 });
    }, fade: [3],
  },
  11.12: {
    title: 'Local everywhere, but not global',
    beats: [
      { say: 'For higher degree the principle fails. Look at $(x^2 - 13)(x^2 - 17)(x^2 - 221)$, where $221 = 13 \\cdot 17$. It has no rational root, for $13$, $17$ and $221$ are no squares.' },
      { say: 'Take any other prime $p > 2$. If $13$ or $17$ is a square mod $p$, there is a root. If neither is, their product is one: no times no is yes. So one factor always has a root in $\\mathbb Q_p$.' },
      { say: 'Three primes are left. $17 \\equiv 1$ mod $8$ is a square in $\\mathbb Q_2$. $17 \\equiv 4$ is a square mod $13$, and $13 \\equiv 8^2$ mod $17$. So there is a root at each place.' },
      { say: 'Selmer\'s cubic $3x^3 + 4y^3 + 5z^3 = 0$ is a deeper case. It has a zero in $\\mathbb R$ and in every $\\mathbb Q_p$, but no rational one. We take this as told.' },
      { say: 'Choose two primes $a, b$. The table shows for each $p$ which of $a$, $b$, $ab$ is a square in $\\mathbb Q_p$.' },
    ],
    controls: [chooser('a', '$a$', [5, 13, 17, 29, 37, 41], 1), chooser('b', '$b$', [5, 13, 17, 29, 37, 41], 2)],
    draw(g, at, v) {
      hud(g); const end = at(4) > 0, L = [5, 13, 17, 29, 37, 41], [a, b] = end ? [L[Math.round(v.a)], L[Math.round(v.b)]] : [13, 17], sq = (n, p) => { const k = vp(n, p), u = n / p ** k; return k % 2 === 0 && (p === 2 ? u % 8 === 1 : leg(u, p) === 1); }, Q = end ? [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43] : [3, 5, 7, 11, 19, 23, 29, 31, 37, 41, 43, 47, 2, 13, 17], c = vis(at, 3, 4), o = 1 - c * (end ? 0 : 1);
      if (o > 0) { const w = 23, x0 = 48; [a, b, a * b].forEach((n, i) => math(g, i === 2 ? 'ab' : 'ab'[i], 26, 84 + 34 * i, { size: 19, c: ['blue', 'pink', 'green'][i], o })); Q.forEach((p, j) => { const late = !end && j > 11, e = o * (late ? at(2) : end ? 1 : clamp(at(1) * 14 - j)); if (e <= 0) return; g.text(String(p), [x0 + w * j + 11, 54], { size: 13, c: late ? 'yellow' : 'ink', o: e }); [a, b, a * b].forEach((n, i) => { const h = sq(n, p); g.rect(x0 + w * j + 1, 68 + 34 * i, w - 2, 32, { c: h ? ['blue', 'pink', 'green'][i] : 'faint', fill: h ? 0.6 : 0.05, w: 1.2, o: e }); }); }); }
      if (!end && at(1) <= 0) { [['x^2 = 13', 3.606], ['x^2 = 17', 4.123], ['x^2 = 221', 14.87]].forEach(([s, r], i) => { math(g, `${s}:\\quad x = \\pm${r}\\dots`, 200, 80 + 38 * i, { size: 20, c: ['blue', 'pink', 'green'][i], o: clamp(at(0) * 4 - i) }); }); }
      if (c > 0) { const m = [0, 2, 3, 5, 7, 11, 13]; m.forEach((p, i) => { const u = pt([200, 110], 82, 90 - (360 / 7) * i); g.line([[200, 110], u], { c: 'soft', w: 1.5, o: c * 0.6 }); g.dot(u, { c: 'green', r: 17, o: c * 0.75 * clamp(at(3) * 8 - i) }); math(g, plT(p), u[0], u[1], { size: 18, o: c }); }); g.dot([200, 110], { c: 'red', r: 22, o: c * at(3) * 0.8 }); math(g, '\\mathbb Q', 200, 110, { size: 21, o: c }); }
      if (end) { const bad = Q.filter((p) => ![a, b, a * b].some((n) => sq(n, p))); math(g, a === b ? `ab = ${a}^2 \\text{ has a rational root}` : bad.length ? `\\text{no root for } p = ${bad.join(', ')}` : '\\text{a root for every } p', 200, 214, { size: 22, c: bad.length ? 'red' : 'green' }); return; }
      notes(g, at, [[0, '(x^2 - 13)(x^2 - 17)(x^2 - 221)', 'yellow', 1, 0], [1, '\\left(\\tfrac{13}p\\right)\\left(\\tfrac{17}p\\right) = \\left(\\tfrac{221}p\\right)', 'green', 2, 0], [2, '\\text{each column has a coloured box}', 'yellow', 3, 0], [3, '3x^3 + 4y^3 + 5z^3 = 0', 'yellow', undefined, 0.3]], { y: 226, size: 21 });
    },
  },
  11.13: {
    title: 'Bigger fields over the p-adic numbers',
    beats: [
      { say: 'Over $\\mathbb R$ there is one bigger field with finitely many coordinates, $\\mathbb C$. Over $\\mathbb Q_p$ there are many. Start with square roots: for odd $p$ there are three new kinds, $\\sqrt u$, $\\sqrt p$ and $\\sqrt{up}$.' },
      { say: 'The size extends in exactly one way: $|x| = \\sqrt{|x\\bar x|_p}$. We take this as told for higher degrees, with the $n$th root of the norm.' },
      { say: 'Adjoin $\\sqrt2$ to $\\mathbb Q_3$. Then more remainders appear: $3^2 = 9$ branches at each step instead of $3$. The sizes stay the same. This is called unramified, and $f = 2$.' },
      { say: 'Adjoin $\\sqrt3$ instead. Its size is $\\frac1{\\sqrt3}$, between $1$ and $\\frac13$. Now there are new sizes but no new remainders: totally ramified, $e = 2$.' },
      { say: 'In general $ef = n$, the degree, and there is one unramified field of each degree $f$, made by roots of unity of order $p^f - 1$ (both told). Each Eisenstein polynomial gives $e = n$.' },
      { say: 'All these fields together are still not complete. Completing once more gives $\\mathbb C_p$, where every polynomial has its roots. This is told, not proved.' },
      { say: 'Choose $p$ and $m$. The field with an $m$th root of unity $\\zeta_m$ splits into its two parts $e$ and $f$.' },
    ],
    controls: [chooser('p', '$p$', PS, 0), slider('m', '$m$', 1, 40, 1, 12)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const p = PS[Math.round(v.p)], k = vp(v.m, p), n = v.m / p ** k, e = k ? (p - 1) * p ** (k - 1) : 1, f = n === 1 ? 1 : ordMod(p, n), w = Math.min(34, 330 / e), h = Math.min(22, 150 / f); range(e).forEach((i) => range(f).forEach((j) => g.rect(200 - (w * e) / 2 + w * i + 1, 180 - h * (j + 1) + 1, Math.max(1, w - 2), Math.max(1, h - 2), { c: 'blue', fill: 0.35, w: 1 }))); math(g, `\\mathbb Q_{${p}}(\\zeta_{${v.m}}):\\quad e = ${e},\\ f = ${f},\\ n = ${e * f}`, 200, 222, { size: 21, c: 'yellow' }); if (k) math(g, `${v.m} = ${k ? `${p}${k > 1 ? `^${k}` : ''} \\cdot ` : ''}${n}`, 200, 260, { size: 18 }); return; }
      const a = vis(at, 0, 2); if (a > 0) { const T = [['\\mathbb Q_p(\\sqrt u)', 70, 'blue'], ['\\mathbb Q_p(\\sqrt p)', 200, 'yellow'], ['\\mathbb Q_p(\\sqrt{up})', 330, 'pink']]; T.forEach(([s, x, c], i) => { const o = a * clamp(at(0) * 4 - i); g.line([[200, 160], [x, 72]], { c, w: 2.4, o }); math(g, s, x, 52, { size: 20, c, o }); }); math(g, '\\mathbb Q_p', 200, 178, { size: 22, o: a }); if (at(1) > 0) math(g, '|a + b\\sqrt u|^2 = |a^2 - ub^2|_p', 200, 262, { size: 18, o: a * at(1) }); }
      const b = vis(at, 2, 3); if (b > 0) { const n = 9; tree(g, 3, 2, { x0: 14, x1: 130, y0: 40, dy: 60, o: b, size: 11, look: () => ({ name: '' }) }); range(n).forEach((i) => { const x = 160 + (222 * (i + 0.5)) / n, o = b * clamp(at(2) * 10 - i); g.line([[271, 40], [x, 100]], { c: i < 3 ? 'soft' : 'blue', w: 1.8, o }); range(n).forEach((j) => g.line([[x, 100], [x + (j - 4) * 2.5, 160]], { c: i < 3 && j < 3 ? 'soft' : 'blue', w: 0.9, o: o * 0.8 })); g.dot([x, 100], { c: i < 3 ? 'soft' : 'blue', r: 4, o }); }); math(g, '\\mathbb Z_3', 72, 22, { size: 18, o: b }); math(g, '\\mathbb Z_3[\\sqrt2]', 271, 22, { size: 18, c: 'blue', o: b }); }
      const c = vis(at, 3, 4); if (c > 0) { const Y = (k) => 40 + 56 * k; g.line([[80, 30], [80, 176]], { c: 'soft', w: 1.5, o: c }); g.line([[260, 30], [260, 176]], { c: 'soft', w: 1.5, o: c }); [[0, '1'], [1, '\\tfrac13'], [2, '\\tfrac19']].forEach(([k, s]) => { [80, 260].forEach((x) => { g.dot([x, Y(k)], { c: 'soft', r: 6, o: c }); math(g, s, x + 30, Y(k), { size: 19, o: c }); }); }); [[0.5, '\\tfrac1{\\sqrt3}'], [1.5, '\\tfrac1{3\\sqrt3}']].forEach(([k, s]) => { const o = c * clamp(at(3) * 3 - k); g.dot([260, Y(k)], { c: 'yellow', r: 6, o }); math(g, s, 302, Y(k), { size: 19, c: 'yellow', o }); }); }
      const d = vis(at, 4, 5); if (d > 0) { const e = 4, f = 3; range(e).forEach((i) => range(f).forEach((j) => g.rect(120 + 40 * i, 140 - 34 * j, 38, 32, { c: 'blue', fill: 0.35, w: 1.4, o: d * clamp(at(4) * 13 - i - e * j) }))); math(g, 'e', 200, 190, { size: 22, c: 'yellow', o: d }); math(g, 'f', 98, 122, { size: 22, c: 'yellow', o: d }); math(g, 'n = ef', 330, 122, { size: 22, o: d }); }
      const h = vis(at, 5, 6); if (h > 0) range(4).forEach((i) => { const r = 24 + 24 * i, o = h * clamp(at(5) * 5 - i); g.circle([200, 112], r, { c: ['blue', 'pink', 'soft', 'yellow'][i], w: 2, o }); math(g, ['\\mathbb Q_p', '', '\\overline{\\mathbb Q}_p', '\\mathbb C_p'][i], 200, i ? 112 - r + 11 : 112, { size: 16, c: ['blue', 'pink', 'ink', 'yellow'][i], o }); });
      notes(g, at, [[0, 'u \\text{ a unit, but no square mod } p', 'ink', 1, 0], [1, '|x| = \\sqrt[n]{|\\operatorname{N}(x)|_p}', 'yellow', 2, 0], [2, 'e = 1,\\ f = 2', 'blue', 3, 0], [3, 'e = 2,\\ f = 1', 'yellow', 4, 0], [4, '\\mathbb Q_p(\\zeta_{p^f - 1}) \\text{ is unramified}', 'blue', 5, 0], [5, '\\mathbb Q_p \\subset \\overline{\\mathbb Q}_p \\subset \\mathbb C_p', 'yellow', undefined, 0]], { y: 226, size: 21 });
    }, fade: [2],
  },
  11.14: {
    title: 'Powers that vary smoothly',
    beats: [
      { say: 'Can one raise $2$ to a $p$-adic power? Look at $2^n$ mod $25$ in a table with four columns. In each column neighbouring exponents differ by $4 = p - 1$.' },
      { say: 'Exponents that differ by $20 = 4 \\cdot 5$ give the same power mod $25$. In general, if $p \\nmid a$ and $n \\equiv n\'$ mod $(p-1)p^k$, then $a^n \\equiv a^{n\'}$ mod $p^{k+1}$. Close exponents give close powers.' },
      { say: 'So $a^n$ is a continuous function of $n$ in each column. It extends from the whole numbers to all of $\\mathbb Z_p$. For $a = p$ it fails: $p^n$ tends to $0$ as $n \\to 0$ in $\\mathbb Z_p$, but $p^0 = 1$.' },
      { say: 'Bernoulli numbers carry the same rhythm. $\\frac1p$ occurs in $B_{2k}$ exactly if $p - 1$ divides $2k$. So $B_{12}$ has the denominator $2 \\cdot 3 \\cdot 5 \\cdot 7 \\cdot 13 = 2730$.' },
      { say: 'The exact statement by von Staudt and Clausen: $B_{2k}$ plus all these $\\frac1p$ is a whole number. For $B_{2k}$ it is $p$-adically the sum $\\frac1p\\left(1^{2k} + \\dots + (p-1)^{2k}\\right)$ that counts.' },
      { say: 'Choose $2k$. The primes with $p - 1 \\mid 2k$ are marked, and their product is the denominator.' },
    ],
    controls: [slider('k', '$2k$', 2, 40, 2, 10)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, t = vis(at, 0, 3); if (t > 0) { const M = range(6, (i) => range(4, (j) => { let x = 1; for (let k = 0; k < 4 * i + j; k++) x = (2 * x) % 25; return String(x); })), h = at(1); boxes(g, M, { x: 110, y: 18, w: 58, h: 31, size: 18, o: t, look: (i, j) => ({ c: h > 0 && (i === 0 || i === 5) ? 'yellow' : j === 1 && at(2) > 0 ? 'green' : 'blue', fill: h > 0 && (i === 0 || i === 5) ? 0.4 : 0.12, o: clamp(at(0) * 26 - 4 * i - j) }) }); range(6).forEach((i) => math(g, `n = ${4 * i}`, 74, 33 + 31 * i, { size: 15, c: 'soft', o: t })); if (h > 0) g.arrow([352, 34], [352, 188], { c: 'yellow', w: 2.4, o: t * h }); if (h > 0) math(g, '+20', 374, 110, { size: 16, c: 'yellow', o: t * h }); }
      const k2 = end ? v.k : 12, b = end ? 1 : at(3); if (b > 0) { const pr = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41], hit = pr.filter((p) => k2 % (p - 1) === 0); pr.forEach((p, i) => { const x = 48 + 52 * (i % 7), y = i < 7 ? 60 : 130, h = hit.includes(p); g.dot([x, y], { c: h ? 'yellow' : 'soft', r: 19, o: b * (h ? 0.7 : 0.25) * clamp(b * 14 - i) }); math(g, String(p), x, y, { size: 19, o: b }); g.text(`${p - 1}`, [x, y + 30], { size: 13, c: h ? 'yellow' : 'soft', o: b }); }); if (end) { math(g, `\\text{denominator of } B_{${k2}}:\\quad ${hit.join(' \\cdot ')} = ${hit.reduce((x, p) => x * p, 1)}`, 200, 214, { size: hit.length > 6 ? 13.5 : hit.length > 4 ? 16 : hit.length > 3 ? 18 : 20, c: 'yellow' }); return; } }
      notes(g, at, [[0, '2^n \\text{ mod } 25', 'blue', 1, 0], [1, '2^{n + 20} \\equiv 2^n \\pmod{25}', 'yellow', 2, 0], [2, 'n \\equiv n\' \\Rightarrow a^n \\equiv a^{n\'}', 'green', 3, 0], [3, 'p - 1 \\mid 12:\\quad p = 2, 3, 5, 7, 13', 'yellow', 4, 0], [4, 'B_{2k} + \\sum_{p - 1 \\mid 2k} \\tfrac1p \\in \\mathbb Z', 'yellow', undefined, 0]], { y: 230, size: 21 });
    },
  },
};
