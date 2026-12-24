// Chapter 16, third part: the table of A5, induction, integrality, Burnside's theorem, counting, walks, McKay graphs.
import { HUES, RAD, clamp, hud, lerp, link, math, node, pt, range, rowC, slider } from './lib.js';
import { say } from './l13.js';
import { ct } from './l16.js';
import { S4H, S4S, S4X, plus, rowsOf } from './l16b.js';
const PH = '\\varphi', PS = "\\varphi'", A5X = [[1, 1, 1, 1, 1], [4, 0, 1, -1, -1], [5, 1, -1, 0, 0], [3, -1, 0, PH, PS], [3, -1, 0, PS, PH]], par = (a) => (a < 0 ? `(${a})` : `${a}`), frac = (a, b) => (a % b === 0 ? String(a / b) : `${a < 0 ? '-' : ''}\\tfrac{${Math.abs(a)}}{${b}}`);
const primesOf = (n) => { const out = []; for (let p = 2; n > 1; p++) if (n % p === 0) { let k = 0; while (n % p === 0) { n /= p; k++; } out.push([p, k]); } return out; }, HARD = [60, 120, 168, 180];
const walk = (n, k) => { let v = range(n, (i) => (i ? 0 : 1)); for (let t = 0; t < k; t++) v = v.map((_, i) => (v[(i + 1) % n] + v[(i + n - 1) % n]) / 2); return v; };
/** Bars around a ring: the chance of each place after k steps, k may lie between two whole numbers. */
const bars = (g, n, k, { x = 40, w = 320, y = 170, h = 120, o = 1 } = {}) => { const a = walk(n, Math.floor(k)), b = walk(n, Math.floor(k) + 1), t = k - Math.floor(k), s = w / n; h = (h + 20) / Math.max(1.8 / n, ...a.map((p, i) => (1 - t) * p + t * b[i])); g.line([[x, y], [x + w, y]], { c: 'soft', w: 2, o }); g.line([[x, y - h / n], [x + w, y - h / n]], { c: 'pink', w: 2, dash: [5, 4], o }); range(n, (i) => { const p = (1 - t) * a[i] + t * b[i], c = (i + Math.floor(n / 2)) % n, z = x + s * c; if (p > 0) g.rect(z + 2, y - h * p, s - 4, h * p, { c: i === 0 ? 'yellow' : 'blue', w: 1.5, fill: 0.4, o }); math(g, String(i > n / 2 ? i - n : i), z + s / 2, y + 13, { size: 13, c: 'soft', o }); }); };
// McKay graphs: places and degrees.
const RING = (n) => { const P = range(n, (i) => pt([200, 104], 68, 90 - (360 * i) / n)); return { P, d: P.map(() => 1), E: range(n, (i) => [i, (i + 1) % n]), name: `C_{${n}}`, size: n }; }, CHAIN = (m) => { const k = m - 3, x = (i) => 200 + (i - (k - 1) / 2) * 56; const P = [...range(k, (i) => [x(i), 104]), [x(0) - 46, 62], [x(0) - 46, 146], [x(k - 1) + 46, 62], [x(k - 1) + 46, 146]]; return { P, d: [...range(k, () => 2), 1, 1, 1, 1], E: [...range(k - 1, (i) => [i, i + 1]), [0, k], [0, k + 1], [k - 1, k + 2], [k - 1, k + 3]] }; };
const ARMS = (top, arms) => { const dir = [[-1, 0], [1, 0], [0, 1]], P = [[top === 6 ? 250 : 200, top === 3 ? 60 : 80]], d = [top], E = [], s = top === 6 ? 42 : 50; arms.forEach((a, i) => { let last = 0; range(a - 1, (j) => { P.push([P[0][0] + dir[i][0] * s * (j + 1), P[0][1] + dir[i][1] * s * (j + 1)]); d.push(top - ((j + 1) * top) / a); E.push([last, P.length - 1]); last = P.length - 1; }); }); return { P, d, E }; };
const MCKAY = [{ ...RING(3) }, { ...RING(6) }, { ...CHAIN(4), name: 'Q_8', size: 8 }, { ...CHAIN(6), name: '\\text{double cover of }D_4', size: 16 }, { ...ARMS(3, [3, 3, 3]), name: '\\text{double cover of }A_4', size: 24 }, { ...ARMS(4, [4, 4, 2]), name: '\\text{double cover of }S_4', size: 48 }, { ...ARMS(6, [6, 3, 2]), name: '\\text{double cover of }A_5', size: 120 }];
const graph = (g, G, o = 1, { labels, go = 1, look = () => null } = {}) => { G.E.forEach(([a, b], i) => g.line([G.P[a], G.P[b]], { c: 'soft', w: 3, o: o * clamp(go * G.E.length - i) })); G.P.forEach((p, i) => node(g, labels ? labels[i] : G.d[i], p, { r: 15, size: 15, c: look(i) ?? HUES[G.d[i] % HUES.length], o })); };

export default {
  16.12: {
    title: 'The tables of A₄ and A₅',
    beats: [
      { say: '$A_4$ has classes of $1, 3, 4, 4$ elements. $A_4/V_4 \\cong C_3$ gives three rows with $\\omega = e^{2\\pi i/3}$. Then $12 - 3 = 9$: one row of degree $3$ is left. It is $\\pi - 1$, fixed points minus $1$.' },
      { say: '$A_5$ has classes of $1, 15, 20, 12, 12$ elements: the $5$-cycles form two classes. On five points it moves each pair to each pair. So fixed points minus $1$ is irreducible: $4, 0, 1, -1, -1$.' },
      { say: '$A_5$ also permutes its $6$ subgroups of order $5$, with $6, 2, 0, 1, 1$ fixed points. Minus $1$: $5, 1, -1, 0, 0$. Check: $\\frac{1}{60}(25 + 15 + 20) = 1$. So this is irreducible.' },
      { say: '$60 - 1 - 16 - 25 = 18 = 9 + 9$. So two rows of degree $3$ are left. One is known: $A_5$ is the group of turns of the icosahedron. A turn by $\\theta$ has the trace $1 + 2\\cos\\theta$.' },
      { say: 'For $180°$ and $120°$ this is $-1$ and $0$. For $72°$ and $144°$ it is $\\varphi = \\frac{1 + \\sqrt 5}2$ and $\\varphi\' = \\frac{1 - \\sqrt 5}2$. Columns give the last row, with $\\varphi$ and $\\varphi\'$ exchanged.' },
      { say: 'No row but the first repeats its value at $e$. So all kernels are $\\{e\\}$: the table shows that $A_5$ is simple.' },
      { say: 'Choose the angle of a turn, and see its trace.' },
    ],
    controls: [slider('t', 'angle', 0, 180, 12, 72, (x) => `${x}°`)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const O = [92, 104], X = (t) => 200 + t, Y = (z) => 134 - 30 * z, z = 1 + 2 * Math.cos(v.t * RAD); g.circle(O, 62, { c: 'soft', w: 2 }); g.line([O, pt(O, 62, 0)], { c: 'soft', w: 2 }); g.line([O, pt(O, 62, v.t)], { c: 'yellow', w: 3.5 }); g.dot(O, { c: 'ink', r: 5 }); g.line([[X(0), Y(0)], [X(180), Y(0)]], { c: 'soft', w: 1.5 }); g.line(range(46, (i) => [X(4 * i), Y(1 + 2 * Math.cos(4 * i * RAD))]), { c: 'blue', w: 3 }); [72, 120, 144, 180].forEach((t) => g.dot([X(t), Y(1 + 2 * Math.cos(t * RAD))], { c: 'pink', r: 5 })); g.dot([X(v.t), Y(z)], { c: 'yellow', r: 7 }); rowC(g, 0.3, `1 + 2\\cos ${v.t}° = ${Number(z.toFixed(3)) + 0}${v.t === 72 ? ' \\approx \\varphi' : v.t === 144 ? " \\approx \\varphi'" : ''}`, 1, 'yellow', 19); rowC(g, 1.6, { 0: '\\text{the identity}', 72: '\\text{a }5\\text{-cycle}', 120: '\\text{a }3\\text{-cycle}', 144: '\\text{a }5\\text{-cycle of the other class}', 180: '\\text{cycles }2{,}2' }[v.t] ?? '\\text{no such turn in }A_5', 1, 'pink', 16); return; }
      const a = 1 - at(1); if (a > 0) ct(g, ['e', '2{,}2', '3', "3'"], [['\\text{size}', 1, 3, 4, 4], ['\\chi_1', 1, 1, 1, 1], ['\\chi_2', 1, 1, '\\omega', '\\omega^2'], ['\\chi_3', 1, 1, '\\omega^2', '\\omega'], ['\\chi_4', 3, -1, 0, 0]], { x: 40, w: 320, y: 24, h: 31, size: 18, o: a, show: (i) => (i < 1 ? 1 : clamp(at(0) * 5 - i)), lit: (i) => (i === 4 ? 'yellow' : null) });
      const b = at(1); if (b > 0) ct(g, ['e', '2{,}2', '3', '5', "5'"], rowsOf(A5X, [1, 15, 20, 12, 12]), { x: 30, w: 340, y: 22, h: 29, size: 17, o: b, show: (i, j) => (i < 2 ? 1 : i === 2 ? at(1) : i === 3 ? at(2) : i === 4 ? (j <= 0 ? at(3) : at(4)) : j <= 0 ? at(3) : clamp(at(4) * 2 - 1)), lit: (i, j) => (at(5) > 0 ? (j === 0 && i > 1 ? 'green' : null) : i === 2 && at(2) === 0 ? 'yellow' : i === 3 && at(3) === 0 ? 'yellow' : i >= 4 ? 'pink' : null) });
      rowC(g, 0, b > 0 ? '60 = 1 + 16 + 25 + 9 + 9' : '12 = 1 + 1 + 1 + 3^2', b > 0 ? at(3) : at(0), 'yellow', 17); rowC(g, 1.1, "\\varphi = \\tfrac{1 + \\sqrt5}2,\\quad \\varphi' = \\tfrac{1 - \\sqrt5}2", at(4), 'pink', 17); rowC(g, 2.3, 'A_5\\text{ is simple}', at(5), 'green', 17);
    }, fade: [1],
  },
  16.13: {
    title: 'Inducing from a subgroup',
    beats: [
      { say: 'Let $H \\subset G$ act on $W$. We build a representation of the whole $G$: take one copy $xW$ of $W$ for each coset $xH$. The dimension is $|G : H| \\cdot \\dim W$.' },
      { say: 'An element $g$ sends the copy $xW$ to $x\'W$ when $gx = x\'h$ with $h \\in H$: it permutes the copies as it permutes the cosets, and $h$ acts inside.' },
      { say: 'For the trace only copies that stay count: $gx = xh$, so $x^{-1}gx = h$. Then the copy adds $\\psi(h)$, with $\\psi$ the character of $W$.' },
      { say: 'Let $\\psi^\\circ$ be $\\psi$ on $H$ and $0$ outside. Take all $x \\in G$, each coset $|H|$ times: $\\mathrm{Ind}\\,\\psi(g) = \\frac{1}{|H|}\\sum_x \\psi^\\circ(x^{-1}gx)$. With $x$ for $x^{-1}$ it is the same sum.' },
      { say: 'Frobenius: $\\langle \\mathrm{Ind}\\,\\psi, \\chi \\rangle_G = \\langle \\psi, \\chi|_H \\rangle_H$. To see it, write out $\\frac{1}{|G||H|}\\sum_x\\sum_g \\psi^\\circ(xgx^{-1})\\overline{\\chi(g)}$.' },
      { say: 'Put $y = xgx^{-1}$. Then $\\chi(g) = \\chi(y)$, and $y$ runs through $G$ when $g$ does. So all $|G|$ values of $x$ give the same: $\\frac{1}{|H|}\\sum_{y \\in H}\\psi(y)\\overline{\\chi(y)}$.' },
      { say: 'Induce from $C_n$ to $D_n$ with $\\psi_k(r) = e^{2\\pi ik/n}$. There are two cosets, and $r$ gives $\\psi_k(r) + \\overline{\\psi_k(r)}$. Choose $n$ and $k$.' },
    ],
    controls: [slider('n', '$n$', 3, 10, 1, 7), slider('k', '$k$', 0, 9, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const O = [200, 104], k = v.k % v.n, t = (360 * k) / v.n, x = 2 * Math.cos(t * RAD), same = (2 * k) % v.n === 0; g.circle(O, 44, { c: 'soft', w: 1.5 }); g.line([[96, 104], [304, 104]], { c: 'soft', w: 1.2 }); const p = pt(O, 44, t), q = pt(O, 44, -t); link(g, O, p, { gap: 0, w: 3, c: 'blue' }); link(g, O, q, { gap: 0, w: 3, c: 'yellow' }); const z = [O[0] + 44 * x, O[1]]; g.line([p, z, q], { c: 'soft', w: 1.5, dash: [4, 4] }); if (Math.abs(x) > 0.05) link(g, O, z, { gap: 0, w: 4, c: 'pink' }); g.dot(z, { c: 'pink', r: 6 }); rowC(g, 0, `\\mathrm{Ind}\\,\\psi_{${k}}(r) = 2\\cos\\tfrac{${k === 0 ? 0 : `2\\pi${k === 1 ? '' : ` \\cdot ${k}`}`}}{${v.n}} \\approx ${Number(x.toFixed(3)) + 0}`, 1, 'pink', 18); rowC(g, 1.5, same ? `\\psi_{${k}} = \\overline{\\psi_{${k}}}\\text{: a sum of two rows of degree }1` : '\\text{irreducible, degree }2,\\ 0\\text{ on reflections}', 1, same ? 'red' : 'green', 16); return; }
      const a = 1 - at(4), P = range(4, (i) => 34 + 88 * i), perm = [1, 2, 0, 3]; if (a > 0) { P.forEach((x, i) => { const stay = i === 3, o = a * clamp(at(0) * 4 - i); g.rect(x, 76, 70, 54, { c: HUES[i], w: stay && at(2) > 0 ? 4 : 2, fill: stay && at(2) > 0 ? 0.45 : 0.2, o }); say(g, i ? `x_${i + 1}W` : 'W', x + 35, 103, o, 'ink', 18); say(g, i ? `x_${i + 1}H` : 'H', x + 35, 148, o, 'soft', 15); }); if (at(1) > 0) perm.forEach((j, i) => { if (i === j) { g.line(range(21, (k) => pt([P[i] + 35, 62], 15, 250 - 16 * k)), { c: 'yellow', w: 3, o: a * at(1) }); g.arrow(pt([P[i] + 35, 62], 15, -50), pt([P[i] + 35, 62], 15, -72), { c: 'yellow', w: 3, o: a * at(1) }); } else link(g, [P[i] + 35, 72], [P[j] + 35, 72], { gap: 8, bend: j > i ? 24 : -44, c: 'yellow', w: 2.5, o: a * at(1) }); }); say(g, 'g', 200, 14, a * at(1), 'yellow', 18); say(g, '\\psi(h)', P[3] + 35, 174, a * at(2), 'green', 18); range(3, (i) => say(g, '0', P[i] + 35, 174, a * at(2), 'soft', 17)); }
      const b = at(4); if (b > 0) { const n = 6; range(n, (i) => range(n, (j) => { const on = (i * 2 + j) % 6 < 2, u = at(5), z = lerp([110 + 30 * j, 26 + 26 * i], [110 + 30 * ((i * 2 + j) % 6), 26 + 26 * i], u); g.rect(z[0], z[1], 27, 23, { c: on ? 'yellow' : 'soft', w: on ? 2 : 1, fill: on ? 0.4 : 0.04, o: b }); })); say(g, 'x', 88, 104, b, 'ink', 18); say(g, at(5) > 0.5 ? 'y = xgx^{-1}' : 'g', 200, 12, b, 'ink', 16); say(g, '\\text{yellow: in }H', 346, 40, b, 'yellow', 13); }
      rowC(g, 0, '\\mathrm{Ind}\\,\\psi(g) = \\tfrac{1}{|H|}\\textstyle\\sum_x \\psi^\\circ(xgx^{-1})', at(3), 'green', 17); rowC(g, 1.4, '\\langle \\mathrm{Ind}\\,\\psi, \\chi \\rangle_G = \\langle \\psi, \\chi|_H \\rangle_H', at(4), 'yellow', 18);
    }, fade: [4],
  },
  16.14: {
    title: 'Why the degree divides the order',
    beats: [
      { say: 'Call a complex number an algebraic integer if it is a root of a polynomial with whole coefficients and first coefficient $1$. Examples are $\\sqrt 2$, $i$, $\\varphi$ and every root of unity.' },
      { say: 'If a rational $\\frac pq$ in lowest terms is one, then $p^n = -q(\\dots)$ with a whole number in the bracket. So $q \\mid p^n$, and so $q = \\pm 1$. So rational algebraic integers are whole numbers.' },
      { say: 'Sums and products are algebraic integers again. For $\\sqrt 2 + \\sqrt 3$, multiply $1, \\sqrt 2, \\sqrt 3, \\sqrt 6$ by it: a matrix with whole entries appears. The number is an eigenvalue, so a root of $\\det(xI - M)$.' },
      { say: 'Let $z$ be the sum of a class with $k$ elements. It commutes with $G$. So on an irreducible $V$ it is a number: $\\omega = \\frac{k\\chi(g)}{d}$, by the trace.' },
      { say: 'The product of two class sums is a combination of class sums with whole coefficients. So, as with $\\sqrt 2 + \\sqrt 3$, each $\\omega$ is an eigenvalue of a whole matrix: an algebraic integer.' },
      { say: '$\\sum_g \\chi(g)\\overline{\\chi(g)} = |G|$. Collect the classes and divide by $d$: $\\frac{|G|}{d} = \\sum_i \\omega_i\\,\\overline{\\chi(g_i)}$. This is an algebraic integer, and rational. So $d \\mid |G|$.' },
      { say: 'Choose a row of the table of $S_4$. The products add up to $24 : d$.' },
    ],
    controls: [slider('i', 'row', 1, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const x = S4X[v.i - 1], d = x[0], w = S4S.map((s, j) => (s * x[j]) / d), p = w.map((a, j) => a * x[j]); ct(g, S4H, [['\\text{size}', ...S4S], [`\\chi_${v.i}`, ...x], ['\\omega', ...w], [`\\omega\\chi_${v.i}`, ...p]], { x: 24, w: 352, y: 34, h: 35, size: 19, first: 62, lit: (i) => (i === 2 ? 'yellow' : i === 3 ? 'green' : null) }); rowC(g, 0.3, `${plus(p)} = ${24 / d}`, 1, 'green', 19); rowC(g, 1.6, `24 : ${d} = ${24 / d}`, 1, 'yellow', 18); return; }
      const a = 1 - at(1); if (a > 0) [['\\sqrt 2', 'x^2 - 2', 1], ['i', 'x^2 + 1', 1], ['\\varphi', 'x^2 - x - 1', 1], ['\\tfrac12', '2x - 1', 0]].forEach(([s, p, ok], i) => { const y = 34 + 44 * i, o = a * clamp(at(0) * 4 - i); g.rect(60, y - 18, 280, 36, { c: ok ? 'green' : 'red', w: 2, fill: 0.1, o }); say(g, s, 110, y, o, 'ink', 19); say(g, p, 220, y, o, ok ? 'green' : 'red', 18); say(g, ok ? '\\text{yes}' : '\\text{no}', 312, y, o, ok ? 'green' : 'red', 15); });
      const b = at(1) * (1 - at(2)); if (b > 0) { say(g, "\\left(\\tfrac pq\\right)^n + c_{n-1}\\left(\\tfrac pq\\right)^{n-1} + \\dots + c_0 = 0", 200, 44, b, 'ink', 18); say(g, '\\cdot\\, q^n', 200, 84, b, 'soft', 17); say(g, 'p^n = -q\\,(c_{n-1}p^{n-1} + \\dots + c_0q^{n-1})', 200, 122, b * clamp(at(1) * 2), 'yellow', 18); say(g, 'q \\mid p^n', 200, 166, b * clamp(at(1) * 2 - 1), 'green', 20); }
      const c = at(2) * (1 - at(3)); if (c > 0) { const M = [[0, 1, 1, 0], [2, 0, 0, 1], [3, 0, 0, 1], [0, 3, 2, 0]], N = ['1', '\\sqrt 2', '\\sqrt 3', '\\sqrt 6']; ct(g, N, M.map((r, i) => [`\\cdot ${N[i]}`, ...r]), { x: 60, w: 280, y: 34, h: 35, size: 19, first: 66, o: c, show: (i) => (i < 0 ? 1 : clamp(at(2) * 5 - i)), lit: (i, j) => (i >= 0 && j >= 0 && M[i][j] ? 'yellow' : null) }); }
      const d = at(3); if (d > 0) { range(3, (i) => { const n = [1, 3, 5][i], x = 80 + 120 * i; g.circle([x, 74], 40, { c: HUES[i], w: 2, o: d }); range(n, (k) => g.dot(n === 1 ? [x, 74] : pt([x, 74], 22, (360 * k) / n), { c: HUES[i], r: 6, o: d })); say(g, `z_${i + 1} \\mapsto \\omega_${i + 1}`, x, 130, d, HUES[i], 17); }); say(g, 'z_iz_j = \\textstyle\\sum_l a_{ijl}\\,z_l', 200, 172, at(4), 'ink', 18); }
      rowC(g, 0, d > 0 ? '\\omega_i = \\tfrac{k_i\\,\\chi(g_i)}{d}\\text{ is an algebraic integer}' : '\\text{rational algebraic integers are whole}', d > 0 ? at(4) : at(1), 'yellow', 17); rowC(g, 1.5, '\\tfrac{|G|}{d} = \\textstyle\\sum_i \\omega_i\\,\\overline{\\chi(g_i)} \\;\\Rightarrow\\; d \\mid |G|', at(5), 'green', 18);
    }, fade: [1, 2, 3],
  },
  16.15: {
    title: 'Groups of order pᵃqᵇ are solvable',
    beats: [
      { say: 'Burnside: if only two primes divide $|G|$, then $G$ is solvable. Three primes are too many: $|A_5| = 60 = 2^2 \\cdot 3 \\cdot 5$. No statement about characters, but characters prove it.' },
      { say: 'Let $V$ be irreducible of degree $d$, and let $g$ have $k$ conjugates. The number $\\alpha = \\frac{\\chi(g)}{d}$ is the average of $d$ roots of unity. So $|\\alpha| \\le 1$, with $|\\alpha| = 1$ only if all are equal.' },
      { say: 'Let $\\gcd(k, d) = 1$, so $ak + bd = 1$. Then $\\alpha = a\\frac{k\\chi(g)}{d} + b\\chi(g)$ is an algebraic integer. If $|\\alpha| < 1$, multiply $\\alpha$ by all its conjugates.' },
      { say: 'Each conjugate is such an average, too, so at most $1$. The product is rational and an algebraic integer, so whole, and less than $1$: it is $0$. So $\\chi(g) = 0$, or $g$ acts as a number.' },
      { say: 'Now let $g$ have $p^n > 1$ conjugates. Columns: $1 + \\sum d_i\\chi_i(g) = 0$. If $p \\mid d_i$ whenever $\\chi_i(g) \\ne 0$, then $-\\frac 1p$ would be an algebraic integer. So some $\\chi_i(g) \\ne 0$ has $p \\nmid d_i$.' },
      { say: 'So $g$ acts on this $V_i$ as a number. The elements that do so form a normal subgroup. If $G$ were simple, it would be all of $G$. Then $d_i = 1$ and $G$ is abelian, but $g$ has several conjugates. So $G$ is not simple.' },
      { say: 'A smallest unsolvable $G$ of order $p^aq^b$ is simple, not abelian. Take $z \\ne e$ in the centre of a Sylow $p$-subgroup $P$. Its class size divides $|G : P| = q^b$. It is not $1$, so $G$ is not simple: a contradiction.' },
      { say: 'Choose an order up to $200$. Red are the only four with an unsolvable group.' },
    ],
    controls: [slider('n', 'order', 2, 200, 1, 72)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0; if (end) { range(200, (i) => { const n = i + 1, k = primesOf(n).length, p = [24 + 18.5 * (i % 20), 16 + 18 * Math.floor(i / 20)]; g.dot(p, { c: HARD.includes(n) ? 'red' : k < 3 ? 'green' : 'yellow', r: HARD.includes(n) ? 7 : 5, o: HARD.includes(n) ? 1 : k < 3 ? 0.7 : 0.9 }); if (n === v.n) g.dot(p, { c: 'ink', r: 9, ring: true, w: 2.5 }); }); const f = primesOf(v.n); rowC(g, 0.2, `${v.n} = ${f.map(([p, k]) => (k > 1 ? `${p}^${k}` : p)).join(' \\cdot ')}`, 1, 'ink', 19); rowC(g, 1.5, HARD.includes(v.n) ? '\\text{there is a group that is not solvable}' : f.length < 3 ? '\\text{Burnside: every group is solvable}' : '\\text{every group is solvable, but not by this theorem}', 1, HARD.includes(v.n) ? 'red' : f.length < 3 ? 'green' : 'yellow', 16); return; }
      const a = 1 - at(1); if (a > 0) { say(g, '|G| = p^a\\,q^b', 200, 70, a * at(0), 'green', 26); say(g, '60 = 2^2 \\cdot 3 \\cdot 5', 200, 130, a * at(0), 'red', 22); }
      const b = at(1) * (1 - at(4)); if (b > 0) { const O = [130, 104], L = [10, 60, 130, 170], z = L.reduce((s, t) => [s[0] + Math.cos(t * RAD) / 4, s[1] + Math.sin(t * RAD) / 4], [0, 0]); g.circle(O, 78, { c: 'soft', w: 2, o: b }); L.forEach((t, i) => g.dot(pt(O, 78, t), { c: HUES[i], r: 7, o: b })); L.forEach((t, i) => g.line([pt(O, 78, t), [O[0] + 78 * z[0], O[1] - 78 * z[1]]], { c: HUES[i], w: 1.5, o: b * 0.6 })); g.dot(O, { c: 'soft', r: 3, o: b }); g.dot([O[0] + 78 * z[0], O[1] - 78 * z[1]], { c: 'pink', r: 8, o: b }); say(g, '\\alpha', O[0] + 78 * z[0] + 16, O[1] - 78 * z[1] + 8, b, 'pink', 19); say(g, '\\alpha = \\tfrac{\\chi(g)}{d}', 310, 50, b, 'pink', 19); say(g, 'ak + bd = 1', 310, 96, b * at(2), 'yellow', 18); say(g, '|\\alpha\\alpha_2 \\cdots \\alpha_m| < 1', 310, 140, b * at(2), 'ink', 17); say(g, '\\Rightarrow\\; \\alpha = 0', 310, 172, b * at(3), 'green', 18); }
      const c = at(4) * (1 - at(6)); if (c > 0) { say(g, '1 + \\textstyle\\sum_{i > 1} d_i\\,\\chi_i(g) = 0', 200, 36, c, 'ink', 20); say(g, '-\\tfrac 1p = \\textstyle\\sum \\tfrac{d_i}{p}\\,\\chi_i(g)\\;?', 200, 82, c, 'red', 19); say(g, 'p \\nmid d_i,\\quad \\chi_i(g) \\ne 0', 200, 126, c, 'yellow', 19); say(g, 'N = \\{x : x\\text{ acts on }V_i\\text{ as a number}\\} \\ni g', 200, 168, c * at(5), 'green', 17); }
      const d = at(6); if (d > 0) { g.rect(60, 24, 280, 156, { c: 'soft', w: 2, fill: 0.04, o: d }); say(g, 'G', 320, 40, d, 'ink', 18); g.rect(80, 46, 200, 118, { c: 'yellow', w: 2, fill: 0.1, o: d }); say(g, 'C(z)', 254, 62, d, 'yellow', 16); g.rect(96, 78, 120, 74, { c: 'blue', w: 2, fill: 0.2, o: d }); say(g, 'P', 200, 92, d, 'blue', 17); g.dot([136, 118], { c: 'pink', r: 7, o: d }); say(g, 'z', 152, 118, d, 'pink', 18); }
      rowC(g, 0, '\\gcd(k, d) = 1 \\Rightarrow \\chi(g) = 0\\text{ or }g\\text{ is a number}', at(3), 'yellow', 16); rowC(g, 1.1, '\\text{a class of }p^n > 1\\text{ elements} \\Rightarrow G\\text{ not simple}', at(5), 'green', 16); rowC(g, 2.2, '|G : C(z)|\\text{ divides }|G : P| = q^b', at(6), 'pink', 16);
    }, fade: [1, 4, 6],
  },
  16.16: {
    title: 'Counting with a table',
    beats: [
      { say: 'In how many ways is a $3$-cycle $z$ in $S_4$ a product $z = xy$ of two transpositions? Three ways, as $(1\\,2\\,3) = (1\\,2)(2\\,3) = (2\\,3)(1\\,3) = (1\\,3)(1\\,2)$. The table finds this number.' },
      { say: 'Let $S_A$ and $S_B$ be the sums of two classes. Then $S_AS_B = \\sum_z N(z)\\,z$, where $N(z)$ counts the pairs with $xy = z$.' },
      { say: 'On $V_i$ the class sums are the numbers $\\frac{|A|\\chi_i(a)}{d_i}$ and $\\frac{|B|\\chi_i(b)}{d_i}$. Take traces: $\\sum_z N(z)\\chi_i(z) = \\frac{|A||B|\\,\\chi_i(a)\\chi_i(b)}{d_i}$.' },
      { say: 'This gives all inner products of $N$ with characters. So $N(z) = \\frac{|A||B|}{|G|}\\sum_i \\frac{\\chi_i(a)\\chi_i(b)\\overline{\\chi_i(z)}}{d_i}$. Here: $\\frac{36}{24}(1 + 1) = 3$.' },
      { say: 'And square roots: how many $x$ have $x^2 = g$? This depends only on the class, so it is $\\sum \\nu_i\\chi_i$ with $\\nu_i = \\frac{1}{|G|}\\sum_x \\chi_i(x^2)$.' },
      { say: '$\\chi(x^2)$ is $\\mathrm{Sym}^2$ minus $\\Lambda^2$. By Schur $V \\otimes V$ contains the trivial representation at most once. So $\\nu_i$ is $1$, $-1$ or $0$. It is $1$ exactly if the matrices can be made real (not proved here).' },
      { say: 'For $S_4$ all $\\nu_i$ are $1$. So $x^2 = e$ has $1 + 1 + 2 + 3 + 3 = 10$ solutions: $1 + 6 + 3$, as it should be. For $Q_8$ one $\\nu_i$ is $-1$: $4 - 2 = 2$ solutions.' },
      { say: 'Choose the classes of $x$, $y$ and $z$ in $S_4$.' },
    ],
    controls: [slider('a', 'class of $x$', 1, 5, 1, 2), slider('b', 'class of $y$', 1, 5, 1, 5), slider('z', 'class of $z$', 1, 5, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, [a, b, z] = end ? [v.a - 1, v.b - 1, v.z - 1] : [1, 1, 3], u = S4X.map((x) => x[a] * x[b] * x[z]), N = (S4S[a] * S4S[b] * S4X.reduce((s, x, i) => s + u[i] / x[0], 0)) / 24, T = end ? 1 : at(2) * (1 - at(4)); if (T > 0) ct(g, S4H, rowsOf(S4X, S4S), { x: 30, w: 340, y: 22, h: 29, size: 17, o: T, lit: (i, j) => (j === z && i > 0 ? 'pink' : j === a || j === b ? 'yellow' : null) });
      if (end) { rowC(g, 0, `\\tfrac{${S4S[a]} \\cdot ${S4S[b]}}{24}\\left(${S4X.map((x, i) => { const s = frac(u[i], x[0]); return i ? (s[0] === '-' ? ` - ${s.slice(1)}` : ` + ${s}`) : s; }).join('')}\\right) = ${Math.round(N)}`, 1, 'yellow', 18); rowC(g, 1.6, `z\\text{ is a product }xy\\text{ in }${Math.round(N)}\\text{ way${Math.round(N) === 1 ? '' : 's'}}`, 1, 'green', 17); return; }
      const q = 1 - at(2); if (q > 0) { [['(1\\,2)', '(2\\,3)'], ['(2\\,3)', '(1\\,3)'], ['(1\\,3)', '(1\\,2)']].forEach(([x, y], i) => { const o = q * clamp(at(0) * 3 - i), h = 44 + 44 * i; node(g, '', [70, h], { r: 5, c: 'blue', o }); say(g, x, 110, h, o, 'blue', 19); say(g, y, 170, h, o, 'yellow', 19); say(g, '= (1\\,2\\,3)', 256, h, o, 'pink', 19); }); say(g, 'S_AS_B = \\textstyle\\sum_z N(z)\\,z', 200, 180, q * at(1), 'green', 19); }
      const w = at(4); if (w > 0) { ct(g, ['e', '2', '2{,}2', '3', '4'], [['x^2', 'e', 'e', 'e', '3', '2{,}2'], ['\\text{number}', ...S4S]], { x: 24, w: 352, y: 34, h: 32, size: 18, first: 76, o: w, lit: (i, j) => (at(6) > 0 && i === 1 && j >= 0 && j < 3 ? 'yellow' : null) }); say(g, '\\nu_i = \\tfrac{1}{|G|}\\textstyle\\sum_x \\chi_i(x^2) \\in \\{1, 0, -1\\}', 200, 148, at(5), 'pink', 18); say(g, 'S_4 : 1 + 1 + 2 + 3 + 3 = 10 = 1 + 6 + 3', 200, 186, at(6), 'yellow', 17); }
      rowC(g, 0.1, 'N(z) = \\tfrac{|A||B|}{|G|}\\textstyle\\sum_i \\tfrac{\\chi_i(a)\\chi_i(b)\\overline{\\chi_i(z)}}{d_i}', at(3), 'yellow', 18); rowC(g, 1.8, at(4) > 0 ? '\\text{solutions of }x^2 = g : \\;\\textstyle\\sum \\nu_i\\,\\chi_i(g)' : '\\tfrac{36}{24}(1 + 1 + 0 + 0 + 0) = 3', at(4) > 0 ? w : at(3), 'green', 17);
    }, fade: [2, 4],
  },
  16.17: {
    title: 'Random walks and characters',
    beats: [
      { say: 'Walk on $\\mathbb Z/7$: each step is $+1$ or $-1$, with chance $\\frac12$ each. Bars show where you are after some steps. In the long run all places seem equally likely.' },
      { say: 'Let $f(x)$ be the chance of place $x$. One step gives $\\frac12(f(x-1) + f(x+1))$. Try $f = \\chi_j(x) = \\omega^{jx}$: it is multiplied by $\\lambda_j = \\cos\\frac{2\\pi j}{7}$.' },
      { say: 'The characters are orthogonal, and there are $7$. So every $f$ is a sum of them: $f = \\frac17\\sum_j \\hat f(j)\\,\\chi_j$ with $\\hat f(j) = \\sum_x f(x)\\overline{\\chi_j(x)}$. This is Fourier analysis on the group.' },
      { say: 'After $k$ steps the part $\\chi_j$ has the factor $\\lambda_j^k$. For $j = 0$ this is $1$. All others shrink. So only the constant $\\frac17$ is left.' },
      { say: 'The slowest factor sets the speed. If $n$ is even, $\\lambda_{n/2} = -1$ never shrinks: you are on even and odd places in turn.' },
      { say: 'Now swap two of $n$ cards at random. The average of all swaps respects the action, so on irreducible $V$ it is a number: $\\lambda = \\frac{\\chi(\\text{swap})}{\\chi(e)}$. For $\\chi = \\mathrm{fix} - 1$ this is $\\frac{n - 3}{n - 1}$.' },
      { say: 'Choose the number of places and of steps. The dashed line is $\\frac 1n$. The scale follows the highest bar.' },
    ],
    controls: [slider('n', 'places', 3, 15, 1, 9), slider('k', 'steps', 0, 60, 1, 12)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { bars(g, v.n, v.k); const m = Math.floor(v.n / 2), l = Math.max(...range(m, (j) => Math.abs(Math.cos((2 * Math.PI * (j + 1)) / v.n)))); rowC(g, 0.3, v.n % 2 ? `\\text{slowest factor: }\\cos\\tfrac{\\pi}{${v.n}} \\approx ${l.toFixed(3)}` : `\\lambda_{${v.n / 2}} = -1\\text{: no limit}`, 1, 'yellow', 17); rowC(g, 1.6, v.n % 2 ? `\\text{after }${v.k}\\text{ steps: }${(l ** v.k).toFixed(3)}` : '\\text{even and odd places in turn}', 1, 'green', 17); return; }
      const a = 1 - at(1), c = at(3) * (1 - at(5)); if (a > 0) bars(g, 7, 6 * at(0), { o: a }); if (c > 0) bars(g, 7, 6 + 24 * at(3), { o: c });
      const b = at(1) * (1 - at(3)); if (b > 0) { const O = [120, 104], R = 78; g.circle(O, R, { c: 'soft', w: 2, o: b }); range(7, (j) => { const p = pt(O, R, (360 * j) / 7), y = [p[0], O[1]], h = HUES[Math.min(j, 7 - j)]; g.line([p, y], { c: h, w: 1.5, dash: [3, 3], o: b }); g.dot(p, { c: h, r: 6, o: b }); g.dot(y, { c: h, r: 5, o: b }); }); g.line([[O[0] - R, O[1]], [O[0] + R, O[1]]], { c: 'soft', w: 1.5, o: b }); range(4, (j) => say(g, `\\lambda_${j} = ${j ? Math.cos((2 * Math.PI * j) / 7).toFixed(3) : 1}`, 306, 42 + 40 * j, b * clamp(at(1) * 4 - j), HUES[j], 18)); }
      const d = at(5); if (d > 0) { const n = 6, X = (i) => 74 + 50 * i, t = clamp(at(5) * 1.3); range(n, (i) => { let x = X(i), y = 90; if (i === 1 || i === 4) { x = X(i === 1 ? 1 + 3 * t : 4 - 3 * t); y += (i === 1 ? -1 : 1) * 40 * Math.sin(Math.PI * t); } g.rect(x - 19, y - 27, 38, 54, { c: HUES[i], w: 2, fill: 0.3, o: d }); say(g, String(i + 1), x, y, d, 'ink', 18); }); say(g, '\\lambda = \\tfrac{\\chi(\\text{swap})}{\\chi(e)} = \\tfrac{n - 3}{n - 1}', 200, 176, d, 'yellow', 19); }
      rowC(g, 0, 'f = \\tfrac1n\\textstyle\\sum_j \\hat f(j)\\,\\chi_j', at(2), 'blue', 17); rowC(g, 1.2, '\\text{after }k\\text{ steps: }\\;\\tfrac1n\\textstyle\\sum_j \\hat f(j)\\,\\lambda_j^k\\,\\chi_j', at(3), 'yellow', 17); rowC(g, 2.4, 'n\\text{ even: }\\lambda_{n/2} = -1', at(4), 'red', 16);
    }, fade: [1, 3, 5],
  },
  16.18: {
    title: 'McKay graphs',
    beats: [
      { say: 'Let a finite group $G$ of complex $2 \\times 2$ matrices, unitary with determinant $1$, act on $V = \\mathbb C^2$. Draw a dot for each irreducible $X$, and join $X$ to the parts of $X \\otimes V$.' },
      { say: 'Example $Q_8$ with $V = \\chi_5$. $V \\otimes V$ has the character $4, 4, 0, 0, 0$: the sum of all four rows of degree $1$. And each of these times $V$ is $V$. So the graph is a star.' },
      { say: 'Write the degrees at the dots. $X \\otimes V$ has the degree $2\\dim X$. So twice each number is the sum of its neighbours.' },
      { say: 'For $C_n$ with $V = \\chi_1 + \\chi_{-1}$, each $\\chi_k$ is joined to $\\chi_{k+1}$ and $\\chi_{k-1}$: a ring.' },
      { say: 'The turns of the tetrahedron, cube and icosahedron come from groups of twice the size. Their graphs have three arms. The squares add up to $24$, $48$ and $120$.' },
      { say: 'McKay saw that this is all: rings, chains with two forks, and these three. They are exactly the connected graphs on which such numbers exist (not proved here).' },
      { say: 'Choose a graph. The squares of the numbers give $|G|$, and the number of ones is $|G/G\'|$.' },
    ],
    controls: [slider('k', 'graph', 1, 7, 1, 6)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const G = MCKAY[v.k - 1]; graph(g, G); rowC(g, 0, `G = ${G.name}`, 1, 'ink', 17); rowC(g, 1.1, `|G| = \\text{sum of the squares} = ${G.size}`, 1, 'yellow', 17); rowC(g, 2.2, `|G/G'| = ${G.d.filter((x) => x === 1).length}`, 1, 'green', 17); return; }
      const a = 1 - at(3), b = at(3) * (1 - at(4)), c = at(4) * (1 - at(5)), d = at(5), star = { P: [[200, 104], [120, 50], [280, 50], [120, 158], [280, 158]], d: [2, 1, 1, 1, 1], E: [[0, 1], [0, 2], [0, 3], [0, 4]] }; if (a > 0) graph(g, star, a, { labels: at(2) > 0.5 ? null : at(1) > 0 ? ['V', '\\chi_1', '\\chi_2', '\\chi_3', '\\chi_4'] : ['X', '', '', '', ''], go: at(0) }); if (a > 0) say(g, 'V \\otimes V = \\chi_1 + \\chi_2 + \\chi_3 + \\chi_4', 200, 196, a * at(1), 'pink', 17);
      if (b > 0) graph(g, MCKAY[1], b, { labels: range(6, (i) => `\\chi_${i}`), go: at(3), look: (i) => HUES[i] }); if (c > 0) { const i = Math.min(2, Math.floor(at(4) * 3)); graph(g, MCKAY[4 + i], c); }
      if (d > 0) { const small = (G, x, y, s) => { const P = G.P.map((p) => [x + (p[0] - 200) * s, y + (p[1] - 104) * s]); G.E.forEach(([i, j]) => g.line([P[i], P[j]], { c: 'soft', w: 2, o: d })); P.forEach((p, i) => g.dot(p, { c: HUES[G.d[i] % HUES.length], r: 5, o: d })); }; small(MCKAY[1], 90, 54, 0.55); small(MCKAY[3], 290, 54, 0.6); small(MCKAY[4], 76, 150, 0.6); small(MCKAY[5], 202, 144, 0.33); small(MCKAY[6], 332, 144, 0.36); }
      rowC(g, 0, '2\\dim X = \\text{sum over the neighbours}', at(2), 'yellow', 17); rowC(g, 1.2, '\\text{squares: }24,\\ 48,\\ 120', at(4), 'green', 17); rowC(g, 2.3, '\\text{no other graphs (not proved here)}', at(5), 'soft', 15);
    }, fade: [3, 4, 5],
  },
};
void link; void par; void lerp;
