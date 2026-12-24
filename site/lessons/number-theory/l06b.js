// Chapter 6, second part: quadratic fields, division with remainder, cyclotomic integers, Kronecker, cube roots, Dedekind's test.
import { boxes, chooser, clamp, factor, hud, link, math, mod, notes, pm, pt, range, slider, vis, word } from './lib.js';
import { lat } from './l06.js';
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), qn = (a, b, d) => (!b ? `${a}` : `${a || ''}${a ? (b < 0 ? ' - ' : ' + ') : b < 0 ? '-' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}\\sqrt{${d}}`);
const EU = [-1, -2, -3, -5, -6, -7, -10, -11, -15, -19];
/** Coefficients (constant first) reduced mod p; product; and the monic factors of a polynomial mod p with their powers. */
const trim = (a) => { a = [...a]; while (a.length > 1 && !a.at(-1)) a.pop(); return a; }, mulP = (a, b) => { const o = range(a.length + b.length - 1, () => 0); a.forEach((x, i) => b.forEach((y, j) => { o[i + j] += x * y; })); return o; }, inP = (a, p) => trim(a.map((x) => mod(x, p)));
const divP = (a, b, p) => { a = inP(a, p); const q = [], l = b.length; while (a.length >= l && (a.length > 1 || a[0])) { const k = a.length - l, t = a.at(-1); q[k] = t; a = inP(a.map((x, i) => x - (i >= k ? t * b[i - k] : 0)), p); if (a.length < l || (a.length === 1 && !a[0])) break; } return [trim(Array.from({ length: q.length || 1 }, (_, i) => q[i] ?? 0)), a]; };
const facP = (f, p) => { let r = inP(f, p); const out = []; for (let d = 1; r.length > 1; d++) { if (2 * d > r.length - 1) { out.push([r, 1]); break; } for (let n = 0; n < p ** d && r.length > 1; n++) { const g = [...range(d, (i) => Math.floor(n / p ** i) % p), 1]; let e = 0; for (;;) { if (r.length < g.length) break; const [q, s] = divP(r, g, p); if (s.length > 1 || s[0]) break; r = q; e++; } if (e) out.push([g, e]); } } return out; };
const polT = (c) => { let s = ''; for (let i = c.length - 1; i >= 0; i--) { const k = c[i]; if (!k) continue; const x = i > 1 ? `x^${i}` : i ? 'x' : ''; s += s ? pm(k, x) : `${k < 0 ? '-' : ''}${x && Math.abs(k) === 1 ? '' : Math.abs(k)}${x}`; } return s || '0'; };

export default {
  6.8: {
    title: 'The integers of a quadratic field',
    beats: [
      { say: 'Let $d$ be squarefree and $\\alpha = r + s\\sqrt d$ with rational $r, s$. When is $\\alpha$ an integer? Its polynomial is $x^2 - 2rx + (r^2 - ds^2)$.' },
      { say: 'So $m = 2r$ and $N = r^2 - ds^2$ must be whole. Then $d(2s)^2 = m^2 - 4N$ is whole. As $d$ is squarefree, $n = 2s$ has no denominator.' },
      { say: 'So $\\alpha = \\frac{m + n\\sqrt d}2$ with $m^2 \\equiv dn^2 \\pmod 4$. Squares are $0$ or $1$ mod $4$.' },
      { say: 'If $d \\equiv 2, 3 \\pmod 4$, both must be even: $\\mathcal O_K = \\mathbb Z[\\sqrt d]$, $d_K = 4d$. If $d \\equiv 1$, both may also be odd (pink): $\\mathcal O_K = \\mathbb Z[\\frac{1 + \\sqrt d}2]$, $d_K = d$.' },
      { say: 'Units for $d < 0$: here $N(\\alpha)$ is the square of the distance from $0$. So units are the points on the circle of radius $1$.' },
      { say: '$m^2 + |d|n^2 = 4$ has few solutions: $4$ units for $d = -1$, $6$ for $d = -3$, and only $\\pm 1$ for all others.' },
      { say: 'Choose $d$: the integers and the units.' },
    ],
    controls: [chooser('d', '$d$', [-1, -2, -3, -5, -6, -7, -10, -11], 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, d = end ? [-1, -2, -3, -5, -6, -7, -10, -11][Math.round(v.d)] : -3, h = mod(d, 4) === 1, w = Math.sqrt(-d), s = end ? 44 : 40, o = end ? 1 : at(3), c = end ? [140, 122] : [110, 164];
      if (o > 0) { const box = end ? [10, 10, 270, 236] : [10, 100, 212, 232], P = lat(g, c, [s, 0], [0, s * w], { o, box, r: 4, n: 14 }), t = end ? 1 : at(4); if (h) lat(g, c, [s, 0], [s / 2, (s * w) / 2], { o, box, r: 4, n: 14, look: (a, b) => ({ o: b % 2 ? 1 : 0, c: 'pink' }) }); if (!end) { lat(g, [312, 164], [s, 0], [0, s * Math.SQRT2], { o, box: [226, 100, 392, 232], r: 4, n: 14 }); word(g, 'd = −3', 110, 246, { size: 14, c: 'soft', o }); word(g, 'd = −2', 312, 246, { size: 14, c: 'soft', o }); } if (t > 0) { const cir = (q, e, k) => { g.circle(q, s, { c: 'yellow', w: 1.5, o: t }); range(5, (i) => i - 2).forEach((m) => range(5, (i) => i - 2).forEach((n) => { if (m * m - e * n * n === 4) g.dot([q[0] + (s * m) / 2, q[1] - (s * n * k) / 2], { c: 'yellow', r: 7, o: t }); })); }; cir(c, d, w); if (!end) cir([312, 164], -2, Math.SQRT2); } void P; }
      if (end) { math(g, h ? `\\tfrac{1 + \\sqrt{${d}}}2` : `\\sqrt{${d}}`, 332, 64, { size: 20 }); math(g, `d_K = ${h ? d : 4 * d}`, 332, 116, { size: 20 }); math(g, `${d === -1 ? 4 : d === -3 ? 6 : 2}\\text{ units}`, 332, 164, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, 'x^2 - 2rx + (r^2 - ds^2)', 'ink', 3, 0], [1, 'm = 2r,\\quad n = 2s \\ \\text{ whole}', 'blue', 3, 1], [2, 'm^2 \\equiv dn^2 \\pmod 4', 'yellow', 3, 2], [3, 'd \\equiv 2, 3:\\ \\mathbb Z[\\sqrt d],\\ d_K = 4d', 'ink', undefined, -0.4], [3, 'd \\equiv 1:\\ \\mathbb Z\\left[\\tfrac{1 + \\sqrt d}2\\right],\\ d_K = d', 'pink', undefined, 0.4]], { y: 48, dy: 50, size: 19 });
      const o2 = vis(at, 2, 3); if (o2 > 0) [1, 2, 3].forEach((e, i) => { const x = 60 + 116 * i; word(g, `d ≡ ${e}`, x + 24, 180, { size: 14, c: 'soft', o: o2 }); [0, 1].forEach((a) => [0, 1].forEach((b) => { const hit = a === (e * b) % 4; g.rect(x + 24 * b, 194 + 24 * a, 23, 23, { c: hit ? 'yellow' : 'soft', fill: hit ? 0.5 : 0.08, w: 1.2, o: o2 }); })); ['n even', 'n odd'].forEach((s, b) => word(g, s.slice(2), x + 12 + 26 * b - (b ? 0 : 4), 254, { size: 11, c: 'soft', o: o2 })); if (!i) ['m even', 'm odd'].forEach((s, a) => word(g, s, 30, 206 + 24 * a, { size: 11, c: 'soft', o: o2 })); });
      notes(g, at, [[5, '-1:\\ 4,\\quad -3:\\ 6,\\quad \\text{else } 2', 'yellow']], { y: 272, size: 18 });
    }, fade: [3],
  },
  6.9: {
    title: 'Division with remainder in the plane',
    beats: [
      { say: 'In $\\mathbb Z[i]$ divide $\\alpha$ by $\\beta \\ne 0$. The exact quotient $\\frac\\alpha\\beta$ lies somewhere in the plane. Let $q$ be the nearest point of the lattice.' },
      { say: 'If the distance is less than $1$, then the remainder $\\alpha - q\\beta$ has $N(\\alpha - q\\beta) = N(\\beta) \\cdot |\\frac\\alpha\\beta - q|^2 < N(\\beta)$. So Euclid\'s algorithm works, with all its consequences.' },
      { say: 'So the question is: do the open discs of radius $1$ about the lattice points cover the plane? For $\\mathbb Z[i]$ the worst point is the middle of a square, at distance $\\frac{\\sqrt2}2$. They do.' },
      { say: 'For $\\mathbb Z[\\sqrt d]$, $d < 0$, the middle of the cell has the squared distance $\\frac{1 + |d|}4$. This is below $1$ only for $d = -1, -2$. From $d = -5$ on there are holes.' },
      { say: 'For $d \\equiv 1 \\pmod 4$ the lattice is denser. The worst point has the squared distance $\\frac{(1 + |d|)^2}{16|d|}$, below $1$ only for $d = -3, -7, -11$.' },
      { say: 'So exactly for $d = -1, -2, -3, -7, -11$ the norm allows division with remainder, among $d < 0$. (Unique factorisation holds for a few more. Chapter 8 returns to this.)' },
      { say: 'Choose $d$ and look for holes.' },
    ],
    controls: [chooser('d', '$d$', EU, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, d = end ? EU[Math.round(v.d)] : at(4) > 0 ? -7 : at(3) > 0 ? -5 : -1, h = mod(d, 4) === 1, w = Math.sqrt(-d), s = 34, e2 = h ? [s / 2, (s * w) / 2] : [0, s * w], c = [140, 116], o = end ? 1 : at(4) > 0 ? at(4) : at(3) > 0 ? at(3) : at(0), disc = end ? 1 : at(3) > 0 ? 1 : at(2), box = [8, 8, 272, 224], P = (a, b) => [c[0] + a * s + b * e2[0], c[1] - b * e2[1]], worst = h ? [c[0] + s / 2, c[1] - (s * (-d - 1)) / (4 * w)] : [c[0] + s / 2, c[1] - (s * w) / 2], R2 = h ? (1 - d) ** 2 / (-16 * d) : (1 - d) / 4;
      if (disc > 0) for (let a = -8; a <= 8; a++) for (let b = -6; b <= 6; b++) { const p = P(a, b); if (p[0] < 36 || p[0] > 246 || p[1] < 5 || p[1] > 226) continue; g.circle(p, s, { c: 'blue', w: 1, fill: 0.16, o: o * disc }); } lat(g, c, [s, 0], e2, { o, box, r: 4 }); if (disc > 0) { g.line([P(0, 0), worst], { c: 'pink', w: 2, o: o * disc }); g.dot(worst, { c: R2 < 1 ? 'yellow' : 'red', r: 6, o: o * disc }); }
      if (!end && at(2) < 1 && at(0) > 0) { const q = [P(1, 1)[0] + 11, P(1, 1)[1] + 9], k = o * (1 - at(2)); link(g, P(1, 1), q, { gap: 4, c: 'pink', head: false, o: k }); g.dot(q, { c: 'pink', r: 6, o: k }); math(g, '\\tfrac\\alpha\\beta', q[0] + 6, q[1] + 18, { size: 15, c: 'pink', o: k }); math(g, 'q', P(1, 1)[0] - 10, P(1, 1)[1] - 12, { size: 18, c: 'yellow', o: k }); g.dot(P(1, 1), { c: 'yellow', r: 6, o: k }); }
      const u0 = h ? (1 - d) ** 2 : 1 - d, l0 = h ? -16 * d : 4, k0 = gcd(u0, l0), fr = `\\frac{${u0 / k0}}{${l0 / k0}}`; if (end) { math(g, `d = ${d}`, 334, 60, { size: 21 }); math(g, `r^2 = ${fr}`, 334, 116, { size: 20, c: R2 < 1 ? 'yellow' : 'red' }); math(g, R2 < 1 ? '\\text{covered}' : '\\text{holes}', 334, 172, { size: 21, c: R2 < 1 ? 'yellow' : 'red' }); return; }
      notes(g, at, [[1, '|\\tfrac\\alpha\\beta - q| < 1', 'yellow', 2, 0], [1, 'N(r) < N(\\beta)', 'yellow', 2, 1], [2, 'r^2 = \\tfrac12', 'yellow', 3, 0], [3, 'd = -5', 'ink', 4, 0], [3, 'r^2 = \\tfrac32', 'red', 4, 1], [4, 'd = -7', 'ink', undefined, 0], [4, 'r^2 = \\tfrac47', 'yellow', undefined, 1]], { x: 334, y: 70, dy: 48, size: 18 }); notes(g, at, [[5, 'd = -1, -2, -3, -7, -11', 'green']], { y: 268, size: 20 });
    }, fade: [3, 4],
  },
  '6.10': {
    title: 'Two factorisations of six',
    beats: [
      { say: 'In $\\mathbb Z[\\sqrt{-5}]$ we have $6 = 2 \\cdot 3$ and also $6 = (1 + \\sqrt{-5})(1 - \\sqrt{-5})$.' },
      { say: 'Can these be split further? Look at norms: $N(a + b\\sqrt{-5}) = a^2 + 5b^2$. The four factors have the norms $4$, $9$, $6$, $6$.' },
      { say: 'A true factor of one of them would have the norm $2$ or $3$. But no point of the lattice lies on these two circles. So all four are irreducible.' },
      { say: 'The units are only $\\pm 1$. So $2$ is not $1 \\pm \\sqrt{-5}$ times a unit: the two factorisations are really different.' },
      { say: 'What goes wrong? $2$ divides the product $(1 + \\sqrt{-5})(1 - \\sqrt{-5})$, but neither factor. So $2$ is irreducible, and still it does not behave like a prime.' },
      { say: 'Choose $d$ and $n$: the numbers of norm $n$.' },
    ],
    controls: [chooser('d', '$d$', [-5, -6, -10, -1, -2, -3], 0), slider('n', '$n$', 1, 30, 1, 14)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, d = end ? [-5, -6, -10, -1, -2, -3][Math.round(v.d)] : -5, h = mod(d, 4) === 1, w = Math.sqrt(-d), n = end ? v.n : 0, s = end ? 104 / Math.max(4, Math.sqrt(n) + 0.7) : 33, c = [150, 120], e2 = h ? [s / 2, (s * w) / 2] : [0, s * w], o = end ? 1 : at(0), box = [14, 6, 286, 234];
      const N = (a, b) => (h ? a * a + a * b + ((1 - d) / 4) * b * b : a * a - d * b * b), lit = {}; lat(g, c, [s, 0], e2, { o, box, r: 3.5, n: 30, look: (a, b) => { const k = N(a, b); if (end) { if (k === n) lit[`${a},${b}`] = 1; return k === n ? { c: 'yellow', r: 7, o: 1 } : {}; } return {}; } });
      if (end) { g.circle(c, s * Math.sqrt(n), { c: 'yellow', w: 1.6 }); const m = Object.keys(lit).length; math(g, `N(\\alpha) = ${n}`, 342, 80, { size: 19 }); math(g, m ? `${m} \\text{ points}` : '\\text{none}', 342, 130, { size: 20, c: m ? 'yellow' : 'red' }); math(g, `d = ${d}`, 342, 180, { size: 18, c: 'soft' }); return; }
      const mark = (a, b, col, t, dx, dy) => { const p = [c[0] + a * s, c[1] - b * s * w]; g.dot(p, { c: col, r: 7, o }); math(g, t, p[0] + dx, p[1] + dy, { size: 17, c: col, o }); }; mark(2, 0, 'blue', '2', 0, 18); mark(3, 0, 'blue', '3', 0, 18); mark(1, 1, 'pink', '1 + \\sqrt{-5}', 42, -14); mark(1, -1, 'pink', '1 - \\sqrt{-5}', 42, 16); if (at(2) > 0) [2, 3].forEach((k) => g.circle(c, s * Math.sqrt(k), { c: 'red', w: 1.8, o: at(2) }));
      notes(g, at, [[0, '6 = 2 \\cdot 3', 'blue', undefined, 0], [1, 'N:\\ 4, 9, 6, 6', 'ink', undefined, 1], [2, 'N = 2, 3', 'red', undefined, 2], [2, '\\text{impossible}', 'red', undefined, 2.7]], { x: 344, y: 50, dy: 44, size: 17 }); notes(g, at, [[3, '2 \\ne \\pm(1 \\pm \\sqrt{-5})', 'yellow', undefined, 0], [4, '2 \\mid (1 + \\sqrt{-5})(1 - \\sqrt{-5}),\\quad 2 \\nmid 1 \\pm \\sqrt{-5}', 'green', undefined, 1]], { y: 248, dy: 28, size: 17 });
    },
  },
  6.11: {
    title: 'Cyclotomic integers',
    beats: [
      { say: 'Let $p$ be an odd prime and $\\zeta = e^{2\\pi i/p}$. Here $p = 5$. The powers of $\\zeta$ are the corners of a regular polygon. We study $\\mathbb Z[\\zeta]$.' },
      { say: 'The minimal polynomial is $1 + x + \\cdots + x^{p-1} = \\prod_{k=1}^{p-1}(x - \\zeta^k)$. Put $x = 1$: $p = \\prod(1 - \\zeta^k)$. So the chords from $1$ to the other corners have the product $p$.' },
      { say: 'The quotient $\\frac{1 - \\zeta^k}{1 - \\zeta} = 1 + \\zeta + \\cdots + \\zeta^{k-1}$ is an integer. And so is its inverse, because $\\zeta$ is also a power of $\\zeta^k$. So it is a unit.' },
      { say: 'So all factors are equal up to units: $p = u(1 - \\zeta)^{p-1}$. With $\\lambda = 1 - \\zeta$ we have $N(\\lambda) = p$.' },
      { say: 'The discriminant of $\\mathbb Z[\\zeta]$ is $(-1)^{(p-1)/2}p^{p-2}$ (you build the proof in the practice). It is a power of $p$ up to sign. So only $p$ could divide the index in $\\mathcal O_K$.' },
      { say: 'It does not. Let $\\gamma = \\frac1p(a_0 + a_1\\lambda + \\cdots + a_{p-2}\\lambda^{p-2})$ be an integer. Then $\\lambda \\mid a_0$, so $p \\mid a_0$ by the norm. Take this term away, divide by $\\lambda$: $p \\mid a_1$, and so on.' },
      { say: 'So $\\mathcal O_K = \\mathbb Z[\\zeta]$. (This holds for $\\zeta_n$ with every $n$, but is not proved here.) Choose $p$.' },
    ],
    controls: [chooser('p', '$p$', [3, 5, 7, 11, 13], 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? [3, 5, 7, 11, 13][Math.round(v.p)] : 5, c = [118, 118], R = 92, o = 1, Q = range(p, (k) => pt(c, R, (360 * k) / p)), t = end ? 1 : at(1); g.circle(c, R, { c: 'soft', w: 1.2, o: 0.6 * (end ? 1 : at(0)) }); if (t > 0) Q.slice(1).forEach((q, k) => g.line([Q[0], q], { c: ['yellow', 'pink', 'blue', 'green'][Math.min(k, p - 2 - k) % 4], w: 2.2, o: t })); Q.forEach((q, k) => { const a = end ? 1 : clamp(at(0) * p - k); g.dot(q, { c: k ? 'ink' : 'yellow', r: 6, o: o * a }); const z = pt(c, R + 16, (360 * k) / p); if (p < 8) math(g, k ? (k > 1 ? `\\zeta^${k}` : '\\zeta') : '1', z[0], z[1], { size: 16, c: k ? 'ink' : 'yellow', o: a }); });
      if (end) { const L = range((p - 1) / 2, (k) => 2 * Math.sin((Math.PI * (k + 1)) / p)); math(g, `p = ${p}`, 316, 44, { size: 21 }); L.forEach((x, i) => math(g, `${x.toFixed(3)}^2`, 316, 78 + 25 * i, { size: 17, c: ['yellow', 'pink', 'blue', 'green'][i % 4] })); math(g, `\\text{product: } ${Math.round(L.reduce((a, b) => a * b * b, 1))}`, 316, 84 + 25 * L.length, { size: 18 }); math(g, `d_K = ${p % 4 === 3 ? '-' : ''}${p}^{${p - 2}}`.replace('^{1}', ''), 200, 262, { size: 21, c: 'yellow' }); return; }
      notes(g, at, [[1, '5 = \\prod_{k=1}^4 (1 - \\zeta^k)', 'yellow', undefined, 0], [2, '\\tfrac{1 - \\zeta^k}{1 - \\zeta}:\\ \\text{unit}', 'green', undefined, 1], [3, 'p = u\\lambda^{p-1}', 'yellow', undefined, 2], [3, 'N(\\lambda) = p', 'yellow', undefined, 2.8]], { x: 312, y: 52, dy: 50, size: 17 }); notes(g, at, [[4, '\\operatorname{disc} = \\pm p^{p-2}', 'pink', undefined, 0], [5, 'p\\gamma = a_0 + a_1\\lambda + \\cdots:\\ \\ p \\mid a_0,\\ p \\mid a_1, \\dots', 'blue', undefined, 1]], { y: 244, dy: 30, size: 18 });
    },
  },
  6.12: {
    title: 'All conjugates on the circle',
    beats: [
      { say: 'The point $\\frac{3 + 4i}5$ lies on the unit circle, and so do its powers. But they never come back to $1$. It is no root of unity.' },
      { say: 'It is no algebraic integer either: $x^2 - \\frac65x + 1$. Kronecker: if an algebraic integer has all its conjugates on the unit circle, it is a root of unity.' },
      { say: 'Proof: let $\\alpha$ have degree $n$. All conjugates of $\\alpha^k$ have absolute value $1$ too. So the coefficients of $\\prod_i (x - \\sigma_i(\\alpha)^k)$ are at most $\\binom nj$ in size.' },
      { say: 'They are whole numbers. So there are only finitely many such polynomials, and all powers of $\\alpha$ are among their finitely many roots.' },
      { say: 'So two powers agree: $\\alpha^i = \\alpha^j$ with $i < j$. Then $\\alpha^{j-i} = 1$.' },
      { say: 'Use: let $u$ be a unit of $\\mathbb Z[\\zeta_p]$. Each $\\sigma$ sends $\\zeta \\to \\zeta^k$ and $\\bar\\zeta \\to \\zeta^{-k}$, so it respects the bar. So $\\frac u{\\bar u}$ has all conjugates on the circle: a root of unity.' },
      { say: 'But $u$ itself need not be one. Choose $k$: the conjugates of the unit $1 + \\zeta + \\cdots + \\zeta^{k-1}$ for $p = 7$.' },
    ],
    controls: [slider('k', '$k$', 1, 6, 1, 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, c = [120, 118]; if (end) { const k = v.k, s = 44; g.circle(c, s, { c: 'soft', w: 1.5 }); range(6, (j) => j + 1).forEach((j) => { let x = 0, y = 0; range(k).forEach((i) => { x += Math.cos((2 * Math.PI * i * j) / 7); y += Math.sin((2 * Math.PI * i * j) / 7); }); g.dot([c[0] + s * x, c[1] - s * y], { c: ['yellow', 'pink', 'blue'][Math.min(j, 7 - j) - 1], r: 6 }); }); const L = [1, 2, 3].map((j) => Math.abs(Math.sin((Math.PI * j * k) / 7) / Math.sin((Math.PI * j) / 7))); L.forEach((x, i) => math(g, `|\\sigma_${i + 1}(u)| = ${x.toFixed(3)}`, 316, 60 + 40 * i, { size: 18, c: ['yellow', 'pink', 'blue'][i] })); math(g, `\\text{product: } ${(L[0] * L[1] * L[2]).toFixed(3)}`, 316, 190, { size: 18 }); math(g, k === 1 || k === 6 ? '\\text{a root of unity, up to sign}' : '\\text{a unit, but no root of unity}', 200, 256, { size: 20, c: k === 1 || k === 6 ? 'yellow' : 'pink' }); return; }
      const o = vis(at, 0, 2); if (o > 0) { g.circle(c, 90, { c: 'soft', w: 1.5, o }); const th = Math.atan2(4, 3); range(14, (k) => k + 1).forEach((k) => { const q = [c[0] + 90 * Math.cos(k * th), c[1] - 90 * Math.sin(k * th)]; g.dot(q, { c: k === 1 ? 'yellow' : 'pink', r: k === 1 ? 7 : 4.5, o: o * clamp(at(0) * 14 - k + 1) }); }); g.dot([c[0] + 90, c[1]], { c: 'ink', r: 5, o }); math(g, '1', c[0] + 104, c[1], { size: 17, o }); }
      notes(g, at, [[0, '\\alpha = \\tfrac{3 + 4i}5', 'yellow', 2, 0], [0, '\\alpha^k \\ne 1', 'pink', 2, 1], [1, 'x^2 - \\tfrac65 x + 1', 'red', 2, 2]], { x: 314, y: 62, dy: 50, size: 19 });
      notes(g, at, [[2, '|c_j| \\le \\binom nj', 'blue', undefined, 0], [3, '\\text{finitely many polynomials}', 'green', undefined, 1.1], [4, '\\alpha^i = \\alpha^j \\ \\Rightarrow\\ \\alpha^{j-i} = 1', 'yellow', undefined, 2.1], [5, '\\left|\\sigma\\left(\\tfrac u{\\bar u}\\right)\\right| = 1 \\ \\Rightarrow\\ \\tfrac u{\\bar u} = \\text{root of unity}', 'pink', undefined, 3.2]], { y: 52, dy: 52, size: 20 });
    }, fade: [2],
  },
  6.13: {
    title: 'Cube roots and pairs of square roots',
    beats: [
      { say: 'Let $m = ab^2$ with $a, b$ squarefree and coprime, and $\\theta = \\sqrt[3]m$. Is $1, \\theta, \\theta^2$ an integral basis of $\\mathbb Q(\\theta)$? Mark the exponent of a prime $p$ in each: $p$ has $1$.' },
      { say: 'Not always. For $p \\mid b$ the exponent of $\\theta^2$ is above $1$, and $\\frac{\\theta^2}b = \\sqrt[3]{a^2b}$ is an integer too. With it the discriminant falls from $-27a^2b^4$ to $-27a^2b^2$.' },
      { say: 'At a prime $p$ that divides $ab$, but not $3$, nothing more is possible: the polynomial of $\\sqrt[3]{ab^2}$ or of $\\sqrt[3]{a^2b}$ has the Eisenstein shape there.' },
      { say: 'At $3$ a surprise: $\\beta = \\frac{1 + \\sqrt[3]{10} + \\sqrt[3]{100}}3$ is an integer, with $\\beta^3 = \\beta^2 + 3\\beta + 3$. It happens exactly for $m \\equiv \\pm 1 \\pmod 9$ (not proved here). Then the discriminant is $-3a^2b^2$.' },
      { say: 'Two square roots: $K = \\mathbb Q(\\sqrt m, \\sqrt n)$ contains three quadratic fields. If their discriminants $d_1, d_2$ are coprime, all products of the two bases form an integral basis of $K$ (not proved here).' },
      { say: 'Then $d_K = d_1^2d_2^2 = d_1d_2d_3$. The last form, a product of the three discriminants, holds for every such $K$. We use that without a proof.' },
      { say: 'Choose $m$: an integral basis of $\\mathbb Q(\\sqrt[3]m)$.' },
    ],
    controls: [chooser('m', '$m$', [2, 3, 4, 5, 6, 7, 10, 12, 17, 18, 19, 20, 26, 28, 44], 6)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const m = [2, 3, 4, 5, 6, 7, 10, 12, 17, 18, 19, 20, 26, 28, 44][Math.round(v.m)], F = factor(m), a = F.reduce((x, [p, k]) => (k === 1 ? x * p : x), 1), b = F.reduce((x, [p, k]) => (k === 2 ? x * p : x), 1), wild = m % 9 === 1 || m % 9 === 8, t2 = b > 1 ? `\\tfrac{\\theta^2}${b > 9 ? `{${b}}` : b}` : '\\theta^2'; math(g, `m = ${m} = ab^2,\\quad a = ${a},\\ b = ${b}`, 200, 44, { size: 20 }); math(g, `m \\equiv ${m % 9} \\pmod 9`, 200, 92, { size: 19, c: wild ? 'pink' : 'soft' }); const s = m % 9 === 1 ? '+' : '-'; math(g, wild ? `1,\\quad \\theta,\\quad \\tfrac{${b > 1 ? b * b : 1} ${s} ${b > 1 ? b * b : ''}\\theta + \\theta^2}{${3 * b}}` : `1,\\quad \\theta,\\quad ${t2}`, 200, 150, { size: 23, c: 'yellow' }); math(g, `d_K = -${wild ? 3 : 27} \\cdot ${a}^2 \\cdot ${b}^2 = -${(wild ? 3 : 27) * a * a * b * b}`, 200, 214, { size: 20 }); return; }
      const e = vis(at, 0, 4); if (e > 0) [['p | a', 1, 2], ['p | b', 2, 4]].forEach(([s, a, b], i) => { const y = 84 + 58 * i, X = (t) => 90 + 62 * t; word(g, s, 44, y, { size: 16, c: i ? 'pink' : 'blue', o: e }); g.line([[X(0), y], [X(4.3), y]], { c: 'soft', w: 1.6, o: e }); range(5).forEach((t) => { g.line([[X(t), y - 5], [X(t), y + 5]], { c: 'soft', w: 1.4, o: e }); if (i) math(g, t ? (t === 3 ? '1' : `\\tfrac${t}3`) : '0', X(t), y + 21, { size: 15, c: 'soft', o: e }); }); const c = i ? 'pink' : 'blue', B = b - (i ? 3 * at(1) : 0); [[0, '1'], [a, '\\theta'], [B, i && at(1) > 0.5 ? '\\tfrac{\\theta^2}b' : '\\theta^2']].forEach(([t, l]) => { g.dot([X(t), y], { c, r: 6, o: e }); math(g, l, X(t), y - 19, { size: 16, c, o: e }); }); });
      notes(g, at, [[0, '\\theta = \\sqrt[3]{ab^2}:\\ \\text{exponent of } p', 'ink', 4, 0], [1, '-27a^2b^4 \\ \\to\\ -27a^2b^2', 'yellow', 4, 4.1], [2, '0, \\tfrac13, \\tfrac23:\\ \\text{complete at } p', 'green', 4, 4.9], [3, 'm \\equiv \\pm 1 \\pmod 9:\\quad \\tfrac{1 + \\theta + \\theta^2}3, \\dots', 'pink', 4, 5.8]], { y: 30, dy: 40, size: 18 });
      const o = at(4); if (o > 0) { const T = [200, 34], M = [[90, 112], [200, 112], [310, 112]], B = [200, 190], N = ['\\mathbb Q(\\sqrt m)', '\\mathbb Q(\\sqrt n)', '\\mathbb Q(\\sqrt{mn})']; M.forEach((q, i) => { g.line([[T[0], T[1] + 14], [q[0], q[1] - 16]], { c: 'soft', w: 2, o }); g.line([[q[0], q[1] + 34], [B[0], B[1] - 12]], { c: 'soft', w: 2, o }); math(g, N[i], q[0], q[1], { size: 18, c: ['blue', 'pink', 'green'][i], o }); math(g, `d_${i + 1}`, q[0], q[1] + 24, { size: 17, c: ['blue', 'pink', 'green'][i], o }); }); math(g, 'K = \\mathbb Q(\\sqrt m, \\sqrt n)', ...T, { size: 19, c: 'yellow', o }); math(g, '\\mathbb Q', ...B, { size: 19, o }); } notes(g, at, [[5, 'd_K = d_1d_2d_3', 'yellow']], { y: 242, size: 22 });
    }, fade: [4],
  },
  6.14: {
    title: 'Dedekind\'s test',
    beats: [
      { say: 'Let $\\alpha$ have the minimal polynomial $f$, and let $p$ be a prime. Does $p$ divide the index of $\\mathbb Z[\\alpha]$ in $\\mathcal O_K$? Only primes with $p^2 \\mid \\operatorname{disc} f$ are in question.' },
      { say: 'Factor $f$ mod $p$. Let $g$ be the product of the different factors, each once, and $h$ the product of the rest. So $f \\equiv gh$. Take whole monic $g, h$.' },
      { say: 'Then $F = \\frac{gh - f}p$ is a whole polynomial. The test: $p$ divides the index exactly if $F$, $g$, $h$ have a common factor mod $p$.' },
      { say: 'Example $f = x^2 - 5$, $p = 2$: $f \\equiv (x + 1)^2$, so $g = h = x + 1$ and $F = \\frac{(x + 1)^2 - x^2 + 5}2 = x + 3 \\equiv x + 1$. A common factor: $2$ divides the index.' },
      { say: 'Why? If $t$ divides $F, g, h$ and $f \\equiv tU$, then $\\beta = \\frac{U(\\alpha)}p$ is not in $\\mathbb Z[\\alpha]$. But it maps the grid of all $pA + t(\\alpha)B$ into itself, so it is an integer (6.1). Converse: not proved here.' },
      { say: 'Special case: $f \\equiv x^n$ mod $p$ and $p^2 \\nmid f(0)$. Then $g = x$, $h = x^{n-1}$ and $F(0) = -\\frac{f(0)}p \\not\\equiv 0$. So $p$ does not divide the index. This is the Eisenstein shape.' },
      { say: 'Choose $f$ and $p$.' },
    ],
    controls: [chooser('f', '$f$', ['x³ − 10', 'x³ − 4', 'x³ − 2', 'x² − 13', 'x² − 7', 'x³ − x² − 2x − 8', 'x⁴ + 1', 'x⁴ − 5'], 0), chooser('p', '$p$', [2, 3, 5], 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const f = [[-10, 0, 0, 1], [-4, 0, 0, 1], [-2, 0, 0, 1], [-13, 0, 1], [-7, 0, 1], [-8, -2, -1, 1], [1, 0, 0, 0, 1], [-5, 0, 0, 0, 1]][Math.round(v.f)], p = [2, 3, 5][Math.round(v.p)], L = facP(f, p), G = L.reduce((a, [q]) => inP(mulP(a, q), p), [1]), H = L.reduce((a, [q, e]) => range(e - 1).reduce((x) => inP(mulP(x, q), p), a), [1]), gh = mulP(G, H), F = inP(gh.map((x, i) => (x - (f[i] ?? 0)) / p), p), com = L.filter(([q, e]) => e > 1 && divP(F, q, p)[1].every((x) => !x)); [[`f = ${polT(f)},\\quad p = ${p}`, 'ink'], [`f \\equiv ${L.map(([q, e]) => `${q.length === 2 && !q[0] ? 'x' : `(${polT(q)})`}${e > 1 ? `^${e}` : ''}`).join('')}`, 'blue'], [`g = ${polT(G)},\\quad h = ${polT(H)}`, 'ink'], [`F \\equiv ${polT(F)}`, 'green'], [com.length ? `\\text{common factor } ${polT(com[0][0])}` : '\\text{no common factor}', com.length ? 'red' : 'yellow'], [com.length ? `${p} \\text{ divides the index}` : `${p} \\text{ does not divide the index}`, com.length ? 'red' : 'yellow']].forEach(([s, c], i) => math(g, s, 200, 32 + 42 * i, { size: 20, c })); return; }
      notes(g, at, [[0, '[\\mathcal O_K : \\mathbb Z[\\alpha]]:\\ \\text{is it divisible by } p?', 'ink', undefined, 0], [1, 'f \\equiv g \\cdot h \\pmod p', 'blue', undefined, 1], [2, 'F = \\tfrac{gh - f}p', 'green', undefined, 2], [2, '\\gcd(F, g, h) \\ne 1 \\iff p \\text{ divides the index}', 'yellow', undefined, 3]], { y: 36, dy: 42, size: 19 }); notes(g, at, [[3, 'x^2 - 5,\\ p = 2:\\quad g = h = x + 1,\\ F \\equiv x + 1', 'pink', 4, 0], [4, '\\beta = \\tfrac{U(\\alpha)}p \\notin \\mathbb Z[\\alpha]', 'pink', 5, 0], [5, 'f \\equiv x^n,\\ p^2 \\nmid f(0):\\ \\ F(0) \\not\\equiv 0', 'pink', undefined, 0]], { y: 216, size: 18 });
    },
  },
};
void [boxes, qn, gcd];
