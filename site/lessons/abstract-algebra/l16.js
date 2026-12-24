// Chapter 16, first part: representations, averaging, Schur's lemma, one-dimensional representations, characters.
import { HUES, RAD, act, card, clamp, flipM, gcd, hud, lerp, link, math, mod, pt, range, ring, rowC, slider, turnM, up } from './lib.js';
import { say } from './l13.js';
/** A character table: head is a list of names, rows are [name, ...values] in TeX. lit(i, j) gives a colour for a cell, show(i, j) 0 to 1. */
export const ct = (g, head, rows, { x = 40, y = 24, w = 320, h = 27, first = 52, size = 16, o = 1, show = () => 1, lit = () => null } = {}) => {
  if (o <= 0) return; hud(g); const cw = (w - first) / head.length, X = (j) => x + first + cw * (j + 0.5), Y = (i) => y + h * (i + 1);
  g.line([[x, y + h / 2], [x + w, y + h / 2]], { c: 'soft', w: 1.5, o }); g.line([[x + first - 4, y - h / 2], [x + first - 4, y + h * (rows.length + 0.5)]], { c: 'soft', w: 1.5, o });
  head.forEach((s, j) => { const c = lit(-1, j); if (c) g.rect(X(j) - cw / 2 + 2, y - h / 2 + 2, cw - 4, h - 4, { c, w: 0, fill: 0.3, o }); math(g, s, X(j), y, { size: size - 1, c: 'soft', o: o * show(-1, j) }); });
  rows.forEach(([n, ...v], i) => { math(g, n, x + first / 2 - 4, Y(i), { size: size - 1, c: 'soft', o: o * show(i, -1) }); v.forEach((s, j) => { const c = lit(i, j), q = o * clamp(show(i, j)); if (c && q > 0) g.rect(X(j) - cw / 2 + 2, Y(i) - h / 2 + 2, cw - 4, h - 4, { c, w: 0, fill: 0.32, o: q }); if (q > 0) math(g, String(s), X(j), Y(i), { size, o: q }); }); });
};
export const dial = (g, c, R, deg, { col = 'yellow', o = 1, w = 2.5 } = {}) => { if (o <= 0) return; g.circle(c, R, { c: 'soft', w: 1.2, o }); g.line([c, pt(c, R, deg)], { c: col, w, o }); if (R > 10) g.dot(pt(c, R, deg), { c: col, r: Math.min(4, R / 3), o }); };
/** A permutation matrix as coloured squares: column i has its 1 in row p[i]. */
const pmat = (g, p, x, y, s, o = 1) => { const n = p.length; if (o <= 0) return; range(n, (i) => range(n, (j) => { const on = p[j] === i; g.rect(x + s * j + 1, y + s * i + 1, s - 2, s - 2, { c: on ? HUES[j] : 'soft', w: on ? 2 : 0.8, fill: on ? 0.4 : 0.03, o }); math(g, on ? '1' : '0', x + s * (j + 0.5), y + s * (i + 0.5), { size: 14, c: on ? 'ink' : 'soft', o }); })); };
const PERMS = [[[0, 1, 2, 3, 4], 'e'], [[1, 0, 2, 3, 4], '(1\\,2)'], [[1, 2, 0, 3, 4], '(1\\,2\\,3)'], [[1, 0, 3, 2, 4], '(1\\,2)(3\\,4)'], [[1, 2, 0, 4, 3], '(1\\,2\\,3)(4\\,5)'], [[1, 2, 3, 0, 4], '(1\\,2\\,3\\,4)'], [[1, 2, 3, 4, 0], '(1\\,2\\,3\\,4\\,5)']];
const S3R = [['\\chi_1', 1, 1, 1], ['\\chi_2', 1, -1, 1], ['\\chi_3', 2, 0, -1]];
void S3R; void act; void gcd;

export default {
  16: {
    title: 'A group acts by matrices',
    beats: [
      { say: 'The turns and reflections of a triangle move the whole plane. Each one is a linear map of $\\mathbb R^2$, so each one is a matrix.' },
      { say: 'In this chapter $G$ is finite. A representation of $G$ on a vector space $V$ of finite dimension over a field $F$ is a homomorphism $\\rho : G \\to GL(V)$. So $\\rho(gh) = \\rho(g)\\rho(h)$. We write $gv$ for $\\rho(g)v$.' },
      { say: 'Each action on a set gives one: let $g$ permute the basis vectors. Then each column of its matrix has a single $1$.' },
      { say: 'We can also form sums such as $2g - 3h$. They form a ring $F[G]$. A representation of $G$ over $F$ is the same as a module over $F[G]$ of finite dimension over $F$.' },
      { say: 'A subspace $U$ is invariant if $gu \\in U$ for all $g$ and all $u \\in U$. If the basis is permuted, the line of $(1, 1, 1)$ is invariant, and so is the plane $x + y + z = 0$.' },
      { say: '$V \\ne 0$ is irreducible if only $0$ and $V$ are invariant. The triangle on $\\mathbb R^2$ is irreducible: the turn by $120°$ moves every line.' },
      { say: 'Choose a permutation of five basis vectors. The trace counts fixed points. The vectors with $gv = v$ are constant on each cycle.' },
    ],
    controls: [slider('k', 'permutation', 1, 7, 1, 4)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const [p, s] = PERMS[v.k - 1], c = (() => { const seen = new Set(); let n = 0; p.forEach((_, i) => { if (!seen.has(i)) { n++; for (let x = i; !seen.has(x); x = p[x]) seen.add(x); } }); return n; })(), f = p.filter((x, i) => x === i).length; pmat(g, p, 110, 16, 36); rowC(g, 0, `g = ${s}`, 1, 'yellow', 18); rowC(g, 1.1, `\\text{trace} = ${f}`, 1, 'ink', 17); rowC(g, 2.1, `\\dim\\{v : gv = v\\} = ${c}`, 1, 'green', 17); return; }
      const a = 1 - at(2), C = [105, 112], P = ring(3, 72, C), M = at(1) > 0 ? flipM(90, clamp(at(1) * 1.4)) : turnM(120 * at(0)), b = at(2) * (1 - at(4)), c = at(4) * (1 - at(5)), d = at(5); if (a > 0) { card(g, P, C, M, { o: a }); say(g, at(1) > 0 ? '\\begin{pmatrix}-1 & 0\\\\ 0 & 1\\end{pmatrix}' : '\\begin{pmatrix}-\\frac12 & -\\frac{\\sqrt3}2\\\\ \\frac{\\sqrt3}2 & -\\frac12\\end{pmatrix}', 292, 110, a * clamp(at(0) * 2 - 1), 'yellow', 19); say(g, at(1) > 0 ? '\\text{a reflection}' : '\\text{the turn by }120°', 292, 50, a, 'soft', 15); }
      if (b > 0) { pmat(g, [1, 2, 0], 60, 50, 40, b); say(g, 'e_1 \\mapsto e_2', 290, 60, b, HUES[0], 17); say(g, 'e_2 \\mapsto e_3', 290, 92, b, HUES[1], 17); say(g, 'e_3 \\mapsto e_1', 290, 124, b, HUES[2], 17); }
      if (c > 0) { const O = [120, 120], e = [[84, 6], [-36, 42], [0, -92]], q = (x, y, z) => [O[0] + x * e[0][0] + y * e[1][0] + z * e[2][0], O[1] + x * e[0][1] + y * e[1][1] + z * e[2][1]], k = 0.62; g.poly([q(k, -k, 0), q(k, 0, -k), q(0, k, -k), q(-k, k, 0), q(-k, 0, k), q(0, -k, k)], { c: 'blue', fill: 0.25, w: 2, o: c }); e.forEach((_, i) => { const u = [0, 0, 0]; u[i] = 1; link(g, O, q(...u), { gap: 0, c: 'soft', o: c }); }); link(g, O, q(1.1, 1.1, 1.1), { gap: 0, c: 'yellow', w: 4, o: c }); say(g, '(1, 1, 1)', 290, 66, c, 'yellow', 18); say(g, 'x + y + z = 0', 290, 108, c, 'blue', 18); }
      if (d > 0) { const O = [200, 110]; range(3, (i) => { const t = 24 + 60 * i * 1; g.line([pt(O, 88, t), pt(O, 88, t + 180)], { c: HUES[i], w: i ? 2 : 4, o: d * clamp(at(5) * 3 - i) }); }); g.line(range(21, (k) => pt(O, 52, 24 + 6 * k)), { c: 'soft', w: 2, o: d }); g.arrow(pt(O, 52, 134), pt(O, 52, 144), { c: 'soft', w: 2, o: d }); say(g, '120°', 330, 40, d, 'soft', 17); }
      rowC(g, 0, '\\rho(gh) = \\rho(g)\\,\\rho(h)', at(1), 'yellow', 17); rowC(g, 1.1, '\\text{representation over }F = \\text{module over }F[G]', at(3), 'green', 16); rowC(g, 2.2, '\\text{irreducible: only }0\\text{ and }V\\text{ are invariant}', at(5), 'pink', 16);
    }, fade: [1, 2, 4, 5],
  },
  16.1: {
    title: 'Averaging finds a complement',
    beats: [
      { say: 'Let $U \\subset V$ be invariant. Is there an invariant $W$ with $V = U \\oplus W$? Take $g(x, y) = (x + 2y, -y)$, of order $2$. It keeps the $x$-axis $U$.' },
      { say: 'Some complement is easy to find, such as the $y$-axis $W_0$. But $g$ moves it to another line $gW_0$.' },
      { say: 'Each complement belongs to a projection onto $U$. Along $W_0$ it is $P(x, y) = (x, 0)$. Along $gW_0$ it is $gPg^{-1}(x, y) = (x + 2y, 0)$.' },
      { say: 'Take the average: $T(x, y) = (x + y, 0)$. Its kernel is the line of $(-1, 1)$. And $g$ keeps this line.' },
      { say: 'In general let $T = \\frac{1}{|G|}\\sum_g gPg^{-1}$. Then $hTh^{-1} = T$, because $hg$ runs through $G$ as $g$ does. So $\\ker T$ is invariant.' },
      { say: 'Each $gPg^{-1}$ maps $V$ to $U$ and fixes every $u \\in U$, as $g^{-1}u \\in U$. So $T$ does the same. So $V = U \\oplus \\ker T$.' },
      { say: 'This is Maschke\'s theorem. We only had to divide by $|G|$. So it holds if $\\operatorname{char} F \\nmid |G|$. Split again and again: $V$ is a sum of irreducible representations.' },
      { say: 'Choose $k$ in $g(x, y) = (x + ky, -y)$. The green line is always kept.' },
    ],
    controls: [slider('k', '$k$', -4, 4, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, k = end ? v.k : 2, O = [200, 112], s = 34, X = (x, y) => [O[0] + s * x, O[1] - s * y], L = (a, o, c, w = 3) => { const m = 2.7 / Math.max(1, Math.abs(a) / 1.9); if (o > 0) g.line([X(-a * m, -m), X(a * m, m)], { c, w, o }); }, q = (i) => (end ? 1 : at(i));
      g.line([X(-5.2, 0), X(5.2, 0)], { c: 'blue', w: 4, o: q(0) }); say(g, 'U', 384, 98, q(0), 'blue', 18); const t = end ? 1 : at(0) * (1 - at(1)); if (!end && t > 0) { const p = [1, 2], z = lerp(X(...p), X(5, -2), clamp(at(0) * 1.6 - 0.6)); link(g, X(...p), X(5, -2), { gap: 6, c: 'soft', o: t }); g.dot(X(...p), { c: 'yellow', r: 6, o: t }); g.dot(z, { c: 'yellow', r: 6, o: t }); say(g, 'v', X(...p)[0] - 14, X(...p)[1], t, 'yellow', 16); say(g, 'gv', X(5, -2)[0] - 4, X(5, -2)[1] + 16, t, 'yellow', 16); }
      L(0, q(1), 'pink'); L(-k * q(1), q(1), 'yellow'); say(g, 'W_0', 216, 26, q(1), 'pink', 16); if (k) say(g, 'gW_0', X(-k * 2.7 / Math.max(1, Math.abs(k) / 1.9), 2.7 / Math.max(1, Math.abs(k) / 1.9))[0] + (k > 0 ? -6 : 8), X(0, 2.7 / Math.max(1, Math.abs(k) / 1.9))[1] - 12, q(1), 'yellow', 16);
      L(-k / 2, q(3), 'green', 5); if (end) { rowC(g, 0, `g(x, y) = (x ${k < 0 ? '-' : '+'} ${Math.abs(k) === 1 ? '' : Math.abs(k)}y,\\; -y)`, 1, 'ink', 17); rowC(g, 1.3, `W\\text{ is the line of }(${-k}, 2)`, 1, 'green', 18); return; }
      rowC(g, 0, at(3) > 0 ? 'T = \\tfrac12(P + gPg^{-1}) : (x, y) \\mapsto (x + y, 0)' : 'P(x, y) = (x, 0),\\quad gPg^{-1}(x, y) = (x + 2y, 0)', at(3) > 0 ? at(3) * (1 - at(4)) : at(2), at(3) > 0 ? 'green' : 'ink', 16); rowC(g, 0, 'T = \\tfrac{1}{|G|}\\textstyle\\sum_g gPg^{-1}', at(4), 'green', 17); rowC(g, 1.2, 'V = U \\oplus \\ker T', at(5), 'yellow', 18); rowC(g, 2.3, '\\operatorname{char} F \\nmid |G| \\;\\Rightarrow\\; V\\text{ is a sum of irreducibles}', at(6), 'pink', 15);
    },
  },
  16.2: {
    title: 'When averaging fails',
    beats: [
      { say: 'Now let $F = \\mathbb F_5$ and $g(x, y) = (x + y, y)$. Each row slides by its own height $y$. After $5$ steps all is back: $g$ has order $5$, and $5 = 0$ in $F$.' },
      { say: 'The row $y = 0$ stays still. It is an invariant line $U$.' },
      { say: 'Every other line through $0$ contains one vector $(a, 1)$. It goes to $(a + 1, 1)$, on another line. So $U$ has no invariant complement.' },
      { say: 'So this representation is reducible, but it is not a sum of two lines. The step that fails is to divide by $|G| = 0$.' },
      { say: 'Over $\\mathbb C$ and $\\mathbb R$ averaging gives even more. Take any inner product and add: $(v, w) = \\sum_g \\langle gv, gw \\rangle$. Here $g(x, y) = (-y, x - y)$ has order $3$.' },
      { say: 'If we replace $v, w$ by $hv, hw$, only the order of the terms changes. So all of $G$ keeps the new lengths: each point stays on its own ellipse.' },
      { say: 'In an orthonormal basis for the new product all matrices are unitary. And if $U$ is invariant, so is its orthogonal complement: Maschke once more.' },
      { say: 'Choose a prime $p$ and the number of steps.' },
    ],
    controls: [slider('p', '$p$', 0, 3, 1, 2, (i) => String([2, 3, 5, 7][i])), slider('k', 'steps', 0, 7, 1, 1)],
    draw(g, at, v) {
      hud(g); const end = at(7) > 0, a = end ? 1 : 1 - at(4); if (a > 0) { const p = end ? [2, 3, 5, 7][v.p] : 5, k = end ? v.k : at(0), s = Math.min(34, 176 / p), x0 = 200 - (s * (p - 1)) / 2, y0 = 186; range(p, (y) => range(p, (x) => { const u = mod(x + k * y, p), over = u > p - 1 ? 1 - Math.min(1, 2 * Math.min(u - (p - 1), p - u)) : 1, z = [x0 + s * (u > p - 0.5 ? u - p : u), y0 - s * y]; const line1 = !end && at(2) > 0 && (x === mod(2 * y, p)), low = y === 0 && (end || at(1) > 0); g.dot(z, { c: low ? 'blue' : line1 ? 'yellow' : HUES[(x % 5) + 5] ?? 'soft', r: line1 || low ? 8 : 6, o: a * over }); if (line1 && y) g.dot([x0 + s * mod(x + k * y, p), z[1]], { c: 'yellow', r: 11, ring: true, w: 2, o: at(2) }); })); if (!end) { say(g, 'U', x0 - 28, y0, at(1) * a, 'blue', 18); say(g, `k = ${Math.round(k * 1)}`, 60, 30, 0, 'soft', 15); } else rowC(g, 0, `g^{${v.k}}(x, y) = (x + ${mod(v.k, p) === 1 ? '' : mod(v.k, p)}y,\\, y)${mod(v.k, p) ? '' : ' = (x, y)'}`, 1, 'yellow', 18); if (end) { rowC(g, 1.3, `g\\text{ has order }${p}\\text{, and }${p} = 0\\text{ in }\\mathbb F_{${p}}`, 1, 'ink', 16); return; } }
      const b = at(4); if (b > 0) { const O = [200, 108], s = 46, X = (x, y) => [O[0] + s * x, O[1] - s * y], E = (r, c, o, w) => g.line(range(61, (i) => { const t = 6 * i * RAD, u = Math.cos(t), z = Math.sin(t), q = Math.sqrt(u * u - u * z + z * z); return X((r * u) / q, (r * z) / q); }), { c, w, o }); g.circle(O, s * 1.4, { c: 'soft', w: 1.5, o: b * (1 - at(5)) }); E(1.4, 'green', b, 3); E(0.8, 'green', b * at(5), 2); [[1.4 / Math.sqrt(1), 0, 'yellow'], [0, 0.8, 'pink']].forEach(([x, y, c], j) => { let q = [x, y]; range(3, (i) => { g.dot(X(...q), { c, r: 6, o: j ? b * at(5) : b }); const n = [-q[1], q[0] - q[1]]; link(g, X(...q), X(...n), { gap: 9, c, o: (j ? at(5) : 1) * b * clamp(at(4) * 3 - i), bend: 6 }); q = n; }); }); }
      rowC(g, 0, 'U\\text{ has no invariant complement}', at(2) * (1 - at(4)), 'yellow', 17); rowC(g, 1.2, '\\text{reducible, but no direct sum}', at(3) * (1 - at(4)), 'red', 17); rowC(g, 0, '(v, w) = \\textstyle\\sum_g \\langle gv, gw \\rangle', b, 'green', 17); rowC(g, 1.1, '(hv, hw) = (v, w)\\text{ for all }h \\in G', at(5), 'yellow', 17); rowC(g, 2.2, '\\text{all matrices can be made unitary}', at(6), 'pink', 16);
    }, fade: [4],
  },
  16.3: {
    title: "Schur's lemma",
    beats: [
      { say: 'Let $G$ act on $V$ and $W$. A linear map $f : V \\to W$ respects the action if $f(gv) = g f(v)$ for all $g$: both ways round the square agree.' },
      { say: 'Then $\\ker f$ is invariant: $f(v) = 0$ gives $f(gv) = gf(v) = 0$. The image is invariant as well, because $gf(v) = f(gv)$.' },
      { say: 'Let $V$ and $W$ be irreducible. Then kernel and image are $0$ or everything. So $f$ is $0$ or an isomorphism.' },
      { say: 'Now let $W = V$ over $\\mathbb C$. Then $f$ has an eigenvalue $\\lambda$. The map $f - \\lambda$ respects the action, too, and is not one-to-one. So it is $0$: $f = \\lambda$ is a number.' },
      { say: 'Let $G$ be abelian. Then each $g$ respects the action of all others. So each $g$ acts as a number, and every line is invariant. So irreducible representations over $\\mathbb C$ have dimension $1$.' },
      { say: 'In the same way an element $z$ of the centre of any $G$ acts on each irreducible $V$ over $\\mathbb C$ as one number, a root of unity.' },
      { say: 'Over $\\mathbb R$ this is false. Let $C_5$ turn the plane. A stretched turn $f$ respects the action, but it is not a number. Choose its angle and its factor.' },
    ],
    controls: [slider('a', 'angle', 0, 180, 15, 45), slider('r', 'factor', 0.5, 1.5, 0.25, 0.75, (x) => String(x))],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const O = [130, 108], R = 62, p = pt(O, R, 20), q = pt(O, R, 92), P = pt(O, R * v.r, 20 + v.a), Q = pt(O, R * v.r, 92 + v.a); g.circle(O, R, { c: 'soft', w: 1.2 }); g.circle(O, R * v.r, { c: 'soft', w: 1.2 }); [[p, 'yellow'], [q, 'yellow'], [P, 'pink'], [Q, 'pink']].forEach(([z, c]) => g.line([O, z], { c, w: 3 })); link(g, p, q, { gap: 6, bend: -14, c: 'blue' }); link(g, P, Q, { gap: 6, bend: -14 * v.r, c: 'blue' }); say(g, 'v,\\ gv', 310, 60, 1, 'yellow', 18); say(g, 'f(v),\\ f(gv)', 310, 96, 1, 'pink', 18); say(g, '\\text{blue: the turn }g', 310, 132, 1, 'blue', 15); rowC(g, 0, 'f(gv) = gf(v)', 1, 'green', 18); rowC(g, 1.3, v.a % 180 === 0 ? `f = ${v.a ? '-' : ''}${v.r}\\text{ is a number}` : 'f\\text{ keeps no line of }\\mathbb R^2\\text{, so it is no number}', 1, 'ink', 16); return; }
      const a = at(0) * (1 - at(1)), b = at(1) * (1 - at(3)), c = at(3) * (1 - at(4)), d = at(4); if (a > 0) { const Q = [[110, 50], [290, 50], [110, 160], [290, 160]], n = ['v', 'f(v)', 'gv', 'f(gv) = gf(v)']; [[0, 1, 'f', 200, 34], [2, 3, 'f', 200, 176], [0, 2, 'g', 94, 105], [1, 3, 'g', 306, 105]].forEach(([i, j, s, x, y], m) => { link(g, Q[i], m === 1 ? [250, 160] : Q[j], { gap: 24, c: m < 2 ? 'pink' : 'blue', w: 3, o: a, upto: clamp(at(0) * 3 - (m % 2)) }); say(g, s, x, y, a, m < 2 ? 'pink' : 'blue', 17); }); n.forEach((s, i) => say(g, s, Q[i][0], Q[i][1], a * clamp(at(0) * 3 - (i === 3 ? 2 : 0)), 'ink', 17)); }
      if (b > 0) { const all = at(2); [[70, 'V'], [250, 'W']].forEach(([x, s]) => { g.rect(x, 30, 80, 140, { c: 'soft', w: 2, fill: 0.05, o: b }); say(g, s, x + 40, 16, b, 'ink', 18); }); const k = 60 * (1 - all); g.rect(74, 166 - k, 72, k, { c: 'red', w: 2, fill: 0.35, o: b }); say(g, '\\ker f', 110, 166 - k / 2, b * (1 - all), 'ink', 15); const h = 80 + 56 * all; g.rect(254, 166 - h, 72, h, { c: 'green', w: 2, fill: 0.3, o: b }); say(g, '\\text{image}', 290, 166 - h / 2, b, 'ink', 15); g.line([[146, 34], [254, 166 - h]], { c: 'green', w: 2, o: b }); g.line([[146, 166 - k], [254, 166]], { c: 'green', w: 2, o: b }); }
      if (c > 0) { const O = [200, 104], t = at(3); range(8, (i) => { const u = 45 * i + 10, p = pt(O, 60, u), e = i % 4 === 0, z = lerp(p, pt(O, 60 * (e ? 1.4 : 1.4), u), t); g.line([O, z], { c: e ? 'yellow' : 'soft', w: e ? 4 : 2.5, o: c }); g.dot(z, { c: e ? 'yellow' : 'pink', r: 5, o: c }); }); say(g, 'f(v) = \\lambda v', 330, 40, c, 'yellow', 18); }
      if (d > 0) { const O = [120, 104]; range(6, (i) => { const u = 30 * i + 12; g.line([pt(O, 78, u), pt(O, 78, u + 180)], { c: HUES[i], w: 3, o: d }); }); say(g, 'hg = gh', 300, 60, d, 'blue', 19); say(g, 'gv = \\lambda(g)\\,v', 300, 98, d, 'yellow', 19); say(g, 'zv = \\lambda v,\\ |\\lambda| = 1', 300, 138, at(5), 'pink', 17); }
      rowC(g, 0, 'f = 0\\text{, or }f\\text{ is an isomorphism}', at(2), 'green', 17); rowC(g, 1.1, 'V = W\\text{ over }\\mathbb C : \\quad f = \\lambda', at(3), 'yellow', 17); rowC(g, 2.2, '\\text{abelian} \\Rightarrow \\text{irreducibles have dimension }1', at(4), 'pink', 16);
    }, fade: [1, 3, 4],
  },
  16.4: {
    title: 'One-dimensional representations',
    beats: [
      { say: 'A one-dimensional representation over $\\mathbb C$ is a homomorphism $\\chi : G \\to \\mathbb C^\\times$. For $C_5$ the generator $g$ must go to a number with $\\omega^5 = 1$. There are $5$ of them.' },
      { say: 'So $C_n$ has $n$ of them: $\\chi_k(g^j) = \\omega^{jk}$ with $\\omega = e^{2\\pi i/n}$. This is its whole table: one row for each $\\chi_k$, one column for each $g^j$.' },
      { say: 'An abelian group of order $n$ is a product of cyclic ones. Choose a root of unity for each factor. So there are $n$ homomorphisms again.' },
      { say: 'In any group $G$, commutators go to $1$, because $\\mathbb C^\\times$ is commutative. So $\\chi$ has the same value on each coset of $G\'$: it lives on $G/G\'$.' },
      { say: 'So $G$ has exactly $|G/G\'|$ one-dimensional representations. For $S_3$ this is $2$: the trivial one and the sign. For $D_4$ it is $4$.' },
      { say: 'Choose $n$. Each clock shows one value in the table of $C_n$.' },
    ],
    controls: [slider('n', '$n$', 2, 8, 1, 6)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, n = end ? v.n : 5, tab = end ? 1 : at(1) * (1 - at(2)); if (tab > 0) { const s = Math.min(30, 180 / (n + 1)), x0 = 212 - (s * n) / 2, y0 = 18; range(n, (j) => { math(g, up('g', j), x0 + s * (j + 0.5), y0, { size: 13, c: 'soft', o: tab }); math(g, `\\chi_{${j}}`, x0 - 16, y0 + s * (j + 0.85), { size: 13, c: 'soft', o: tab }); }); range(n, (k) => range(n, (j) => dial(g, [x0 + s * (j + 0.5), y0 + s * (k + 0.85)], s * 0.36, (360 * j * k) / n, { col: HUES[mod(j * k, n) % HUES.length], o: tab * (end ? 1 : clamp(at(1) * 2 * n - j - k)) }))); }
      if (end) { rowC(g, 0.5, `\\chi_k(g^j) = \\omega^{jk},\\quad \\omega = e^{2\\pi i/${n}}`, 1, 'yellow', 18); return; }
      const a = at(0) * (1 - at(1)); if (a > 0) { const O = [200, 104]; g.circle(O, 74, { c: 'soft', w: 2, o: a }); range(5, (i) => { const p = pt(O, 74, 72 * i); g.dot(p, { c: HUES[i], r: 8, o: a * clamp(at(0) * 5 - i) }); say(g, i ? up('\\omega', i) : '1', pt(O, 98, 72 * i)[0], pt(O, 98, 72 * i)[1], a * clamp(at(0) * 5 - i), HUES[i], 17); }); }
      const b = at(2) * (1 - at(3)); if (b > 0) { say(g, 'C_2 \\times C_3', 200, 24, b, 'ink', 19); [[110, 2], [290, 3]].forEach(([x, m]) => { g.circle([x, 108], 50, { c: 'soft', w: 2, o: b }); range(m, (i) => g.dot(pt([x, 108], 50, (360 * i) / m), { c: HUES[i], r: 9, o: b })); say(g, `${m}\\text{ choices}`, x, 176, b, 'soft', 15); }); say(g, '\\cdot', 200, 108, b, 'yellow', 30); }
      const c = at(3); if (c > 0) { range(4, (i) => { g.rect(40 + 82 * i, 60, 74, 84, { c: HUES[i], w: 2, fill: 0.2, o: c }); say(g, i ? `g_${i}G'` : "G'", 77 + 82 * i, 82, c, 'ink', 16); say(g, i ? `\\chi(g_${i})` : '1', 77 + 82 * i, 118, c * clamp(at(3) * 4 - i), HUES[i], 17); }); say(g, 'ghg^{-1}h^{-1} \\mapsto 1', 200, 30, c, 'yellow', 18); say(g, 'S_3 : 2,\\qquad D_4 : 4', 200, 174, at(4), 'green', 18); }
      rowC(g, 0, '\\text{abelian of order }n\\text{: }n\\text{ of them}', at(2), 'ink', 16); rowC(g, 1.2, "\\text{any }G\\text{: exactly }|G/G'|", at(4), 'yellow', 18);
    }, fade: [1, 2, 3],
  },
  16.5: {
    title: 'The character of a representation',
    beats: [
      { say: 'The character of a representation is $\\chi(g)$, the trace of the matrix of $g$. If $g$ permutes a basis, this is the number of fixed basis vectors.' },
      { say: '$\\operatorname{tr}(AB) = \\operatorname{tr}(BA)$. So $\\operatorname{tr}(hgh^{-1}) = \\operatorname{tr}(g)$. So $\\chi$ is constant on conjugacy classes, and it does not depend on the basis.' },
      { say: '$\\chi(e) = \\dim V = d$, called the degree. If $g$ has order $n$, its eigenvalues are $n$th roots of unity. So $\\chi(g)$ is a sum of $d$ arrows of length $1$, and $|\\chi(g)| \\le d$.' },
      { say: '$g^{-1}$ has the eigenvalues $\\lambda^{-1} = \\overline\\lambda$. So $\\chi(g^{-1}) = \\overline{\\chi(g)}$: the mirror picture.' },
      { say: 'The matrix of $V \\oplus W$ has two blocks. So its character is $\\chi_V + \\chi_W$.' },
      { say: 'For example, $S_3$ permutes three basis vectors: the character is $3, 1, 0$. This is $1, 1, 1$ plus $2, 0, -1$, the character of the triangle.' },
      { say: 'Choose $n$ and three eigenvalues $\\omega^a, \\omega^b, \\omega^c$ with $\\omega = e^{2\\pi i/n}$. The arrow from start to end is $\\chi(g)$.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 5), slider('a', '$a$', 0, 11, 1, 1), slider('b', '$b$', 0, 11, 1, 2), slider('c', '$c$', 0, 11, 1, 0)],
    draw(g, at, v) {
      hud(g); const chain = (O, s, L, flip, o) => { let p = O; L.forEach((d, i) => { const q = pt(p, s, flip ? -d : d); link(g, p, q, { gap: 0, w: 3, c: HUES[i], o }); p = q; }); link(g, O, p, { gap: 0, w: 4, c: 'pink', o }); return p; };
      if (at(6) > 0) { const L = [v.a, v.b, v.c].map((k) => (360 * mod(k, v.n)) / v.n), x = L.reduce((s, d) => s + Math.cos(d * RAD), 0), y = L.reduce((s, d) => s + Math.sin(d * RAD), 0), O = [200, 106], z = (t) => (Math.abs(t) < 5e-4 ? '0' : String(Number(t.toFixed(2)))); g.circle(O, 90, { c: 'soft', w: 1.5, dash: [4, 4] }); g.dot(O, { c: 'ink', r: 4 }); chain(O, 30, L, false, 1); rowC(g, 0, `\\chi(g) = ${z(x)}${Math.abs(y) < 5e-4 ? '' : ` ${y < 0 ? '-' : '+'} ${z(Math.abs(y))}i`}`, 1, 'pink', 19); rowC(g, 1.3, `\\text{dashed: }|\\chi(g)| \\le \\chi(e) = 3`, 1, 'soft', 16); return; }
      const a = 1 - at(2); if (a > 0) { pmat(g, [1, 0, 2, 3], 50, 24, 38, a); range(4, (i) => g.rect(52 + 38 * i, 26 + 38 * i, 34, 34, { c: 'yellow', w: 2.5, o: a * at(0) })); say(g, 'g = (1\\,2)', 300, 60, a, 'ink', 18); say(g, '\\chi(g) = 1 + 1 = 2', 300, 100, a * at(0), 'yellow', 17); say(g, '\\chi(hgh^{-1}) = \\chi(g)', 300, 146, a * at(1), 'green', 17); }
      const b = at(2) * (1 - at(4)); if (b > 0) { const L = [20, 80, 140], O = [120, 108]; g.line([[30, 108], [370, 108]], { c: 'soft', w: 1, o: b }); chain(O, 48, L, false, b * clamp(at(2) * 1.5)); say(g, '\\chi(g)', 280, 40, b, 'pink', 18); if (at(3) > 0) { chain(O, 48, L, true, b * at(3)); say(g, '\\chi(g^{-1}) = \\overline{\\chi(g)}', 290, 176, b * at(3), 'pink', 18); } }
      const c = at(4) * (1 - at(5)); if (c > 0) { g.rect(130, 34, 140, 140, { c: 'soft', w: 2, o: c }); g.rect(134, 38, 72, 72, { c: 'blue', w: 2, fill: 0.3, o: c }); g.rect(210, 114, 56, 56, { c: 'yellow', w: 2, fill: 0.3, o: c }); say(g, 'V', 170, 74, c, 'ink', 20); say(g, 'W', 238, 142, c, 'ink', 20); say(g, '0', 238, 74, c, 'soft', 18); say(g, '0', 170, 142, c, 'soft', 18); }
      ct(g, ['e', '(1\\,2)', '(1\\,2\\,3)'], [['\\text{fix}', 3, 1, 0], ['1', 1, 1, 1], ['\\triangle', 2, 0, -1]], { y: 46, h: 36, o: at(5), size: 19, first: 70, lit: (i) => (i === 0 ? 'yellow' : null) });
      rowC(g, 0, '\\chi(e) = \\dim V', at(2), 'yellow', 17); rowC(g, 1.1, '\\chi(g^{-1}) = \\overline{\\chi(g)}', at(3) * (at(4) > 0 ? 1 : 0), 'pink', 17); rowC(g, 2.2, '\\chi_{V \\oplus W} = \\chi_V + \\chi_W', at(4), 'green', 17);
    }, fade: [2, 4, 5],
  },
};
