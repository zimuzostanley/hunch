// Chapter 15, second part: the discriminant, Cardano, cubics with three real roots, quartics.
import { HUES, clamp, cyc, hud, lerp, link, node, pt, range, ring, rowC, slider, strands } from './lib.js';
import { combo, floorsUp, say } from './l13.js';
import { perms, plane } from './l14.js';
const P4 = perms(4), cb = Math.cbrt, square = (n) => n >= 0 && Number.isInteger(Math.sqrt(n)), poly = (c, x = 'x') => combo(c.map((a, i) => [a, i ? (i > 1 ? `${x}^${i}` : x) : '']).reverse()), at = 0;
const near = (x) => (Math.abs(x) < 0.005 ? '0' : x.toFixed(2)), sgn = (p) => { let s = 1; p.forEach((a, i) => p.slice(i + 1).forEach((b) => { if (a > b) s = -s; })); return s; };
/** Real curve of a polynomial inside the picture, cut where it leaves. */
export const curve = (g, f, { x0 = -3.8, x1 = 3.8, sx = 48, sy = 5, O = [200, 104], top = 10, low = 200, c = 'blue', o = 1, w = 3 } = {}) => { let part = []; const flush = () => { if (part.length > 1) g.line(part, { c, w, o }); part = []; }; range(161, (i) => { const x = x0 + ((x1 - x0) * i) / 160, y = O[1] - sy * f(x); if (y > top && y < low) part.push([O[0] + sx * x, y]); else flush(); }); flush(); };
export const rootsReal = (f, a, b, n = 400) => { const out = []; for (let i = 0; i < n; i++) { let x = a + ((b - a) * i) / n, y = a + ((b - a) * (i + 1)) / n; if (f(x) === 0) { out.push(x); continue; } if (f(x) * f(y) < 0) { for (let k = 0; k < 40; k++) { const m = (x + y) / 2; if (f(x) * f(m) <= 0) y = m; else x = m; } out.push((x + y) / 2); } } return out; };
const intRoots = (c) => range(161, (i) => i - 80).filter((x) => c.reduceRight((s, a) => s * x + a, 0) === 0);
/** What kind of quartic is x^4 + ax^2 + bx + c? */
export const quartic = (a, b, c) => { const f = [c, b, a, 0, 1]; let red = intRoots(f).length > 0; for (let u = 0; u <= 12 && !red; u++) for (let v = -60; v <= 60 && !red; v++) for (const w of [a + u * u - v]) if (v * w === c && u * (w - v) === b) red = true; const res = [4 * a * c - b * b, -4 * c, -a, 1], R = intRoots(res), D = 16 * a ** 4 * c - 4 * a ** 3 * b * b - 128 * a * a * c * c + 144 * a * b * b * c - 27 * b ** 4 + 256 * c ** 3; return { red, res, R, D }; };

export default {
  15.8: {
    title: 'The discriminant sees even permutations',
    beats: [
      { say: 'Let $f$ have $n$ different roots $\\alpha_1, \\dots, \\alpha_n$ in its splitting field, and let the characteristic of $K$ not be $2$. Put $\\delta = \\prod_{i < j}(\\alpha_i - \\alpha_j)$. The discriminant is $D = \\delta^2$.' },
      { say: 'The group $G$ of $f$ permutes the roots. Swap two of them: how does $\\delta$ change? Each crossing of two strands turns one factor $\\alpha_i - \\alpha_j$ into $\\alpha_j - \\alpha_i$: one minus sign.' },
      { say: 'So $\\sigma(\\delta) = \\delta$ for even $\\sigma$, and $\\sigma(\\delta) = -\\delta$ for odd $\\sigma$. And $\\delta \\ne -\\delta$, because $2 \\ne 0$. So $D$ is fixed by all of $G$: $D \\in K$.' },
      { say: '$\\delta$ itself lies in $K$ exactly when all $\\sigma \\in G$ are even. So: $G \\subseteq A_n$ exactly when $D$ is a square in $K$.' },
      { say: 'For an irreducible cubic $G$ is $A_3$ or $S_3$. With $f = x^3 + px + q$ and $D = -4p^3 - 27q^2$ this decides it. $x^3 - 3x + 1$: $D = 81 = 9^2$, so $A_3$. $x^3 - 2$: $D = -108$, so $S_3$.' },
      { say: 'If $D$ is no square, $K(\\sqrt D)$ is a quadratic field in the splitting field. It belongs to the even elements of $G$.' },
      { say: 'Choose a permutation of four roots and count the crossings.' },
    ],
    controls: [slider('p', 'permutation', 1, 24, 1, 10)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, p = end ? P4[v.p - 1] : [1, 0, 2, 3], X = (i) => 30 + (150 * i) / 3; if (end || at(1) > 0) { strands(g, p, { x: 30, w: 150, y: 40, h: 118, go: end ? 1 : at(1), names: false }); } range(4, (i) => { g.dot([X(i), 40], { c: HUES[i], r: 6 }); say(g, `\\alpha_${i + 1}`, X(i), 20, 1, HUES[i], 17); if (end || at(1) > 0) say(g, `\\alpha_${i + 1}`, X(p[i]), 178, end ? 1 : at(1), HUES[i], 17); });
      const pairs = range(4, (i) => range(3 - i, (j) => [i, i + j + 1])).flat(); pairs.forEach(([i, j], k) => { const flip = p[i] > p[j], o = end ? 1 : clamp(6 * at(0) - k), on = end || at(1) > 0.5; const [a, b] = [i, j]; say(g, `\\alpha_${a + 1} - \\alpha_${b + 1}`, 262, 26 + 30 * k, o, 'ink', 15); if (on) { say(g, flip ? '-' : '+', 346, 26 + 30 * k, end ? 1 : at(1), flip ? 'red' : 'green', 21); } });
      if (end) { const n = pairs.filter(([i, j]) => p[i] > p[j]).length; rowC(g, 0, `\\sigma = ${cyc(p)}\\text{: }${n}\\text{ crossing${n === 1 ? '' : 's'}}`, 1, 'ink', 17); rowC(g, 1.4, `\\sigma(\\delta) = ${n % 2 ? '-' : ''}\\delta`, 1, n % 2 ? 'red' : 'green', 20); return; }
      rowC(g, 0, '\\sigma(\\delta) = \\operatorname{sgn}(\\sigma)\\,\\delta', at(2), 'yellow', 17); rowC(g, 1, 'G \\subseteq A_n \\iff D\\text{ is a square in }K', at(3), 'green', 17); rowC(g, 2, 'x^3 + px + q:\\; D = -4p^3 - 27q^2', at(4) * (1 - at(5)), 'blue', 15); rowC(g, 2, 'K(\\sqrt D)\\text{ belongs to }G \\cap A_n', at(5), 'pink', 16);
    },
  },
  15.9: {
    title: "Cardano's formula",
    beats: [
      { say: 'Solve $x^3 + px + q = 0$. (A term with $x^2$ goes away when we replace $x$ by $x - \\frac a3$.) The trick: write $x = u + v$ with two numbers that we may still choose.' },
      { say: '$(u + v)^3 = u^3 + v^3 + 3uv(u + v)$. So the equation says $u^3 + v^3 + q + (3uv + p)(u + v) = 0$. Choose $uv = -\\frac p3$: the bracket is gone.' },
      { say: 'Now we know the sum and the product of $u^3$ and $v^3$: $u^3 + v^3 = -q$ and $u^3v^3 = -\\frac{p^3}{27}$. So both are roots of $t^2 + qt - \\frac{p^3}{27}$.' },
      { say: 'So $u^3, v^3 = -\\frac q2 \\pm \\sqrt{\\frac{q^2}4 + \\frac{p^3}{27}}$. Under the root stands $-\\frac D{108}$, with the discriminant $D$.' },
      { say: 'Example: $x^3 + 6x - 20 = 0$. $t^2 - 20t - 8$ has the roots $10 \\pm \\sqrt{108}$. So $x = \\sqrt[3]{10 + \\sqrt{108}} + \\sqrt[3]{10 - \\sqrt{108}}$. This is $2$: check $8 + 12 - 20 = 0$.' },
      { say: 'The other roots: $u$ may be replaced by $\\omega u$. Then $v$ must become $\\omega^2v$, since $uv$ is fixed. So the roots are $u + v$, $\\omega u + \\omega^2v$, $\\omega^2u + \\omega v$.' },
      { say: 'Choose $p$ and $q$. Small dots: the three $u$ and the three $v$. Large dots: their sums, the roots.' },
    ],
    controls: [slider('p', '$p$', -9, 9, 1, 3), slider('q', '$q$', -12, 12, 1, 8)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const { p, q } = v, d = (q * q) / 4 + p ** 3 / 27, W = [[1, 0], [-0.5, Math.sqrt(0.75)], [-0.5, -Math.sqrt(0.75)]], m = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]]; let u, w; if (d >= 0) { const s = Math.sqrt(d); u = cb(q > 0 ? -q / 2 - s : -q / 2 + s); w = u ? -p / 3 / u : 0; u = [u, 0]; w = [w, 0]; } else { const r = Math.sqrt(-p / 3), th = Math.acos(clamp(-q / 2 / r ** 3, -1, 1)) / 3; u = [r * Math.cos(th), r * Math.sin(th)]; w = [u[0], -u[1]]; } const O = [120, 104], S = 21, A = ([x, y]) => [O[0] + S * x, O[1] - S * y]; plane(g, O, 100); W.forEach((z, k) => { const a = m(z, u), b = m(W[(3 - k) % 3], w), s = [a[0] + b[0], a[1] + b[1]]; g.line([A(a), A(s)], { c: HUES[k], w: 1.5, dash: [4, 4] }); g.line([A(b), A(s)], { c: HUES[k], w: 1.5, dash: [4, 4] }); g.dot(A(a), { c: HUES[k], r: 5 }); g.dot(A(b), { c: HUES[k], r: 5, ring: true, w: 2 }); g.dot(A(s), { c: HUES[k], r: 9 }); const im = Math.abs(s[1]) < 0.005; say(g, im ? near(s[0]) : `${near(s[0])} ${s[1] < 0 ? '-' : '+'} ${near(Math.abs(s[1]))}i`, 312, 90 + 32 * k, 1, HUES[k], 17); }); say(g, `x^3${p || q ? combo([[1, ''], [p, 'x'], [q, '']]).slice(1) : ''}`, 312, 40, 1, 'ink', 18); rowC(g, 0.6, d > 0 ? '\\text{one real root: }u, v\\text{ can be real}' : d ? '\\text{three real roots: }u\\text{ and }v\\text{ are not real}' : '\\text{a multiple root}', 1, d < 0 ? 'pink' : 'yellow', 17); return; }
      const ex = at(4), k = 1; say(g, 'x^3 + px + q = 0', 200, 24, k, 'ink', 19); say(g, 'x = u + v', 200, 54, at(0), 'yellow', 19); say(g, 'u^3 + v^3 + q + (3uv + p)(u + v) = 0', 200, 88, at(1), 'ink', 17); say(g, 'uv = -\\tfrac p3', 200, 118, at(1), 'green', 18); say(g, 't^2 + qt - \\tfrac{p^3}{27} = (t - u^3)(t - v^3)', 200, 152, at(2), 'blue', 17); say(g, 'u^3, v^3 = -\\tfrac q2 \\pm \\sqrt{\\tfrac{q^2}4 + \\tfrac{p^3}{27}}', 200, 190, at(3), 'pink', 17); rowC(g, 0, '\\sqrt[3]{10 + \\sqrt{108}} + \\sqrt[3]{10 - \\sqrt{108}} = 2', ex, 'yellow', 16); rowC(g, 1.4, 'u + v,\\quad \\omega u + \\omega^2v,\\quad \\omega^2u + \\omega v', at(5), 'green', 17);
    },
  },
  '15.10': {
    title: 'Three real roots, but no real formula',
    beats: [
      { say: '$x^3 - 3x + 1$ has three real roots. But Cardano needs $\\sqrt{\\frac14 - 1}$, a root of a negative number. Can a better formula avoid this, with real roots only? No.' },
      { say: 'Let $f$ be irreducible over $K \\subseteq \\mathbb R$, of degree $3$, with three real roots. Then $\\delta$ is real too. Adjoin it first. $f$ stays irreducible, as the degree is only $2$. Now $D$ is a square.' },
      { say: 'Suppose real radicals reach a root of $f$. Adjoin them one after another, each time some real $r$ with $r^p = a \\in K$, $p$ prime. Look at the first step where $f$ gets a root $\\alpha \\in K(r)$.' },
      { say: '$x^p - a$ is irreducible over $K$. For if some product of $k < p$ of its roots, $\\pm r^k$, lay in $K$, then with $r^p$ also $r \\in K$. So $[K(r) : K] = p$. It contains $\\alpha$ of degree $3$. So $p = 3$, and $K(r) = K(\\alpha)$.' },
      { say: '$D$ is a square, so the group of $f$ is $A_3$, and $K(\\alpha)$ is the whole splitting field. It is normal. So it contains all roots of $x^3 - a$, also $\\omega r$. But $\\omega r$ is not real: a contradiction.' },
      { say: 'What helps is a circle. With $x = 2\\sqrt{-p/3}\\,\\cos\\theta$ the equation becomes $\\cos 3\\theta = c$. The three roots are the shadows of three points on a circle.' },
      { say: 'Choose $q$ in $x^3 - 3x + q$. As long as there are three real roots, the triangle turns.' },
    ],
    controls: [slider('q', '$q$', -3, 3, 0.1, 1, (x) => x.toFixed(1))],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, q = end ? v.q : 1, circ = end ? 1 : at(5), k = 1 - circ, f = (x) => x ** 3 - 3 * x + q, O = [200, 104]; if (k > 0) { g.line([[110, 104], [290, 104]].map(([x, y]) => [x - 90 + 0, y]), { c: 'soft', w: 2, o: k }); curve(g, f, { x0: -2.4, x1: 2.4, sx: 36, sy: 18, O: [110, 104], o: k }); rootsReal(f, -2.5, 2.5).forEach((x) => g.dot([110 + 36 * x, 104], { c: 'yellow', r: 6, o: k })); say(g, 'x^3 - 3x + 1', 110, 194, k, 'blue', 16); floorsUp(g, 236, [['K', at(1), 'ink'], ['K(r)', at(2), 'yellow', at(3) > 0.5 ? '3' : 'p']], { y: 170, h: 90, o: k, size: 18 }); say(g, 'r^p = a', 312, 60, at(2) * k, 'pink', 17); say(g, '\\alpha \\in K(r)', 312, 92, at(2) * k, 'yellow', 17); say(g, 'p = 3', 312, 126, at(3) * k, 'green', 18); say(g, '\\omega r \\notin \\mathbb R', 312, 166, at(4) * k, 'red', 19); say(g, '\\delta \\in K', 312, 26, at(1) * k, 'blue', 17); }
      if (circ > 0) { const R = 66, inside = Math.abs(q) <= 2, th = inside ? Math.acos(-q / 2) / 3 : 0; g.circle(O, R, { c: 'soft', w: 2, o: circ }); g.line([[40, 188], [360, 188]], { c: 'soft', w: 2, o: circ }); if (inside) { const P = range(3, (i) => pt(O, R, (th * 180) / Math.PI + 120 * i)); g.poly(P, { c: 'blue', fill: 0.15, w: 2.5, o: circ }); P.forEach((p, i) => { g.line([p, [p[0], 188]], { c: HUES[i], w: 1.5, dash: [4, 4], o: circ }); g.dot(p, { c: HUES[i], r: 7, o: circ }); g.dot([p[0], 188], { c: HUES[i], r: 6, o: circ }); }); } else rootsReal(f, -3, 3).forEach((x) => g.dot([200 + 33 * x, 188], { c: 'red', r: 6, o: circ })); if (end) { rowC(g, 0, `x^3 - 3x ${q < 0 ? '-' : '+'} ${Math.abs(q).toFixed(1)}`, 1, 'ink', 17); rowC(g, 1.3, inside ? `x = ${rootsReal(f, -2.6, 2.6, 401).map(near).join(',\\;')}` : '\\text{one real root: Cardano works with real roots}', 1, inside ? 'yellow' : 'red', 16); return; } }
      rowC(g, 0, '\\tfrac{q^2}4 + \\tfrac{p^3}{27} = \\tfrac14 - 1 < 0', at(0) * k, 'red', 17); rowC(g, 1.4, 'K(r)\\text{ normal and real: impossible}', at(4) * k, 'red', 17); rowC(g, 0.6, '\\cos 3\\theta = 4\\cos^3\\theta - 3\\cos\\theta', circ, 'yellow', 18);
    }, fade: [5],
  },
  15.11: {
    title: 'The resolvent cubic',
    beats: [
      { say: 'Four roots can be paired in three ways: $12|34$, $13|24$, $14|23$. Every permutation of the roots permutes these three pairings.' },
      { say: 'Take one number for each pairing: $\\beta_1 = \\alpha_1\\alpha_2 + \\alpha_3\\alpha_4$, $\\beta_2 = \\alpha_1\\alpha_3 + \\alpha_2\\alpha_4$, $\\beta_3 = \\alpha_1\\alpha_4 + \\alpha_2\\alpha_3$. So the cubic with these roots lies in $K[x]$.' },
      { say: 'For $f = x^4 + ax^2 + bx + c$ it is $y^3 - ay^2 - 4cy + (4ac - b^2)$: the resolvent cubic. And $\\beta_1 - \\beta_2 = (\\alpha_1 - \\alpha_4)(\\alpha_2 - \\alpha_3)$. So the $\\beta_i$ are different, and the discriminant is that of $f$.' },
      { say: 'Which permutations leave all three pairings alone? Only the four in $V_4 = \\{e, (1\\,2)(3\\,4), (1\\,3)(2\\,4), (1\\,4)(2\\,3)\\}$. So the group of the resolvent is $G/(G \\cap V_4)$.' },
      { say: 'If $f$ is irreducible, $G$ can move each root to each other. So $4$ divides $|G|$. The subgroups of $S_4$ with this property: $S_4, A_4, D_4, V_4, C_4$.' },
      { say: 'Now count the $\\beta_i$ in $K$. All three: $G = V_4$. None: $3$ divides $|G|$, so $G$ is $A_4$ if $D$ is a square, and $S_4$ if not. Exactly one: $G$ is $D_4$ or $C_4$.' },
      { say: 'Choose $x^4 + ax^2 + bx + c$.' },
    ],
    controls: [slider('a', '$a$', -6, 6, 1, 0), slider('b', '$b$', -8, 8, 1, 8), slider('c', '$c$', -12, 12, 1, 12)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const { a, b, c } = v, Q = quartic(a, b, c), n = Q.R.length, G = Q.red ? null : n === 3 ? 'V_4' : n ? 'D_4\\text{ or }C_4' : square(Q.D) ? 'A_4' : 'S_4'; say(g, poly([c, b, a, 0, 1]), 200, 34, 1, 'ink', 20); say(g, Q.red ? '\\text{can be factored over }\\mathbb Q' : '\\text{irreducible over }\\mathbb Q', 200, 66, 1, Q.red ? 'red' : 'soft', 16); say(g, poly(Q.res, 'y'), 200, 108, 1, 'blue', 19); say(g, n ? `\\text{rational roots: }${Q.R.join(', ')}` : '\\text{no rational root}', 200, 142, 1, 'blue', 16); say(g, `D = ${Q.D}${Q.D > 0 && square(Q.D) ? ` = ${Math.sqrt(Q.D)}^2` : ''}`, 200, 180, 1, 'pink', 17); rowC(g, 0.8, G ? `G = ${G}` : '\\text{no group of an irreducible quartic}', 1, G ? 'yellow' : 'soft', 21); return; }
      const PA = [[[0, 1], [2, 3]], [[0, 2], [1, 3]], [[0, 3], [1, 2]]], one = at(1); PA.forEach((L, i) => { const O = [70 + 130 * i, 62], S = ring(4, 36, O, 135); L.forEach(([a, b]) => g.line([S[a], S[b]], { c: HUES[i], w: 4, o: clamp(3 * at(0) - i) })); S.forEach((p, j) => node(g, String(j + 1), p, { r: 11, size: 13, c: 'soft' })); say(g, `\\beta_${i + 1} = ${L.map(([a, b]) => `\\alpha_${a + 1}\\alpha_${b + 1}`).join(' + ')}`, 70 + 130 * i, 118, one, HUES[i], 12.5); });
      say(g, 'y^3 - ay^2 - 4cy + (4ac - b^2)', 200, 150, at(2), 'yellow', 18); say(g, 'G \\to S_3\\text{ with kernel }G \\cap V_4', 200, 184, at(3), 'green', 16); rowC(g, -0.4, 'S_4,\\; A_4,\\; D_4,\\; V_4,\\; C_4', at(4), 'ink', 17); const q = at(5); rowC(g, 0.7, '3\\text{ of the }\\beta_i \\in K:\\; V_4', q, 'green', 15); rowC(g, 1.6, '1\\text{ of the }\\beta_i \\in K:\\; D_4\\text{ or }C_4', q, 'pink', 15); rowC(g, 2.4, '\\text{none: }A_4\\text{ or }S_4', q, 'blue', 15);
    },
  },
  15.12: {
    title: 'Is it $C_4$ or $D_4$?',
    beats: [
      { say: 'Let exactly one $\\beta = \\alpha_1\\alpha_2 + \\alpha_3\\alpha_4$ lie in $K$. Draw $1, 2$ as one diagonal of a square and $3, 4$ as the other. $G$ keeps this pairing: it is $D_4$, or its subgroup $C_4$.' },
      { say: 'Let $z = \\alpha_1\\alpha_2 - \\alpha_3\\alpha_4$. A quarter turn swaps the diagonals, so it sends $z$ to $-z$. The half turn fixes $z$. So does a reflection in a diagonal.' },
      { say: 'And $\\sqrt D$? The quarter turn is odd, so $\\sqrt D$ also becomes $-\\sqrt D$. The reflection in a diagonal only swaps two roots. It is odd too: it fixes $z$, but moves $\\sqrt D$.' },
      { say: 'So $z\\sqrt D$ is fixed by the quarter turn, but not by that reflection. So $G = C_4$ exactly when $z\\sqrt D \\in K$. In other words: when $z^2D$ is a square in $K$.' },
      { say: '$z^2 = \\beta^2 - 4c$, because the product of all roots is $c$. If $z = 0$, take $\\alpha_1 + \\alpha_2$ instead of $z$. It has the same signs, and its square is $\\beta - a$.' },
      { say: 'A quick rule for $x^4 + ax^2 + c$, irreducible: $V_4$ if $c$ is a square, $C_4$ if $c(a^2 - 4c)$ is a square, and $D_4$ otherwise. Here $\\beta = a$, $z^2 = a^2 - 4c$ and $D = 16c(a^2 - 4c)^2$.' },
      { say: 'Choose $a$ and $c$.' },
    ],
    controls: [slider('a', '$a$', -10, 10, 1, -4), slider('c', '$c$', -10, 10, 1, 2)],
    draw(g, at, v) {
      hud(g); if (at(6) > 0) { const { a, c } = v, Q = quartic(a, 0, c), e = a * a - 4 * c, G = Q.red || !c ? null : square(c) ? 'V_4' : square(c * e) ? 'C_4' : 'D_4'; say(g, poly([c, 0, a, 0, 1]), 200, 36, 1, 'ink', 22); if (!G) say(g, '\\text{can be factored over }\\mathbb Q', 200, 100, 1, 'red', 18); else { [[`c = ${c}`, square(c)], [`c(a^2 - 4c) = ${c * e}`, square(c * e)]].forEach(([s, ok], i) => { say(g, s, 140, 88 + 44 * i, 1, 'blue', 18); say(g, ok ? '\\text{a square}' : '\\text{no square}', 310, 88 + 44 * i, 1, ok ? 'green' : 'soft', 17); }); say(g, `\\alpha = \\sqrt{\\tfrac{${-a} \\pm \\sqrt{${e}}}2}`, 200, 184, 1, 'soft', 17); } rowC(g, 0.8, G ? `G = ${G}` : '\\text{not irreducible}', 1, G ? 'yellow' : 'soft', 21); return; }
      const O = [100, 104], S = ring(4, 66, O, 90), N = ['1', '3', '2', '4'], tr = at(1); g.poly(S, { c: 'soft', fill: 0.05, w: 1.5 }); g.line([S[0], S[2]], { c: 'yellow', w: 4, o: at(0) }); g.line([S[1], S[3]], { c: 'blue', w: 4, o: at(0) }); S.forEach((p, i) => node(g, N[i], p, { r: 14, size: 15, c: i % 2 ? 'blue' : 'yellow', fill: 0.35 })); S.forEach((p, i) => link(g, p, S[(i + 1) % 4], { gap: 17, bend: -12, c: 'pink', w: 2, o: tr })); link(g, S[1], S[3], { gap: 18, bend: 24, c: 'green', w: 2, o: at(2) });
      say(g, 'z = \\alpha_1\\alpha_2 - \\alpha_3\\alpha_4', 296, 26, tr, 'ink', 16); say(g, 'z', 310, 60, tr, 'soft', 16); say(g, '\\sqrt D', 364, 60, at(2), 'soft', 16); [['\\text{quarter turn}', 'pink', '-', '-'], ['\\text{half turn}', 'soft', '+', '+'], ['\\text{reflection}', 'green', '+', '-']].forEach(([s, c, a, b], i) => { const y = 90 + 32 * i; say(g, s, 240, y, tr, c, 14); say(g, a, 310, y, tr, a === '-' ? 'red' : 'green', 21); say(g, b, 364, y, at(2), b === '-' ? 'red' : 'green', 21); });
      rowC(g, 0, 'G = C_4 \\iff z^2D\\text{ is a square in }K', at(3), 'yellow', 17); rowC(g, 1.1, 'z^2 = \\beta^2 - 4c,\\quad (\\alpha_1 + \\alpha_2)^2 = \\beta - a', at(4), 'ink', 16); rowC(g, 2.3, 'x^4 + ax^2 + c:\\; c\\;(V_4),\\; c(a^2 - 4c)\\;(C_4)', at(5), 'green', 15);
    },
  },
  15.13: {
    title: 'Solving a quartic',
    beats: [
      { say: 'Let $x^4 + ax^2 + bx + c$ have the roots $\\alpha_1, \\dots, \\alpha_4$. There is no term $x^3$, so their sum is $0$. Suppose that we have solved the resolvent cubic, and know $\\beta_1, \\beta_2, \\beta_3$.' },
      { say: 'Let $s_1 = \\alpha_1 + \\alpha_2$. Then $\\alpha_3 + \\alpha_4 = -s_1$. So $-s_1^2 = (\\alpha_1 + \\alpha_2)(\\alpha_3 + \\alpha_4) = \\beta_2 + \\beta_3 = a - \\beta_1$. So $s_1 = \\pm\\sqrt{\\beta_1 - a}$.' },
      { say: 'In the same way $s_2 = \\alpha_1 + \\alpha_3 = \\pm\\sqrt{\\beta_2 - a}$ and $s_3 = \\alpha_1 + \\alpha_4 = \\pm\\sqrt{\\beta_3 - a}$. The signs are tied: multiply out, and $s_1s_2s_3 = -b$.' },
      { say: 'Add them: $s_1 + s_2 + s_3 = 3\\alpha_1 + \\alpha_2 + \\alpha_3 + \\alpha_4 = 2\\alpha_1$. The other roots come from changing two of the signs.' },
      { say: 'The groups say the same. $S_4 \\supset A_4 \\supset V_4 \\supset \\{e\\}$: first $\\sqrt D$, then cube roots for the $\\beta_i$, then square roots for the $s_i$.' },
      { say: 'Which roots of an irreducible quartic can be constructed? Only square roots are allowed. So the splitting field has degree a power of $2$. So $G$ is $V_4$, $C_4$ or $D_4$: the resolvent cubic must have a root in $\\mathbb Q$.' },
      { say: 'Choose $s_1, s_2, s_3$. The four roots are half the sums with an even number of minus signs.' },
    ],
    controls: [slider('s', '$s_1$', 0, 6, 1, 1), slider('t', '$s_2$', 0, 6, 1, 3), slider('u', '$s_3$', 0, 6, 1, 4)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, [s, t, u] = end ? [v.s, v.t, v.u] : [1, 3, 4], r = [[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(([x, y, z]) => (x * s + y * t + z * u) / 2), y = 104;
      if (end) { const X = (x) => 200 + 19 * x, a = -(s * s + t * t + u * u) / 2, b = -s * t * u, c = r.reduce((m, x) => m * x, 1), n = (x) => (Number.isInteger(x) ? String(x) : (Number.isInteger(2 * x) ? `\\frac{${2 * x}}2` : Number.isInteger(4 * x) ? `\\frac{${4 * x}}4` : `\\frac{${16 * x}}{16}`)).replace(/\\frac\{-/, '-\\frac{'), term = (x, p) => (x ? `${x < 0 ? ' - ' : ' + '}${Math.abs(x) === 1 && p ? '' : n(Math.abs(x))}${p}` : ''); g.line([[16, y], [384, y]], { c: 'soft', w: 2 }); range(19, (i) => g.line([[X(i - 9), y - 4], [X(i - 9), y + 4]], { c: 'soft', w: 1.5 })); say(g, '0', X(0), y + 22, 1, 'soft', 14); r.forEach((x, i) => { g.dot([X(x), y], { c: HUES[i], r: 8 }); link(g, [X(0), y - 30 - 18 * i], [X(x), y - 30 - 18 * i], { gap: 0, c: HUES[i], w: 3 }); say(g, `\\alpha_${i + 1} = ${n(x)}`, 60 + 94 * i, 164, 1, HUES[i], 17); }); rowC(g, 0, `x^4${term(a, 'x^2')}${term(b, 'x')}${term(c, '')}`, 1, 'ink', 19); rowC(g, 1.4, `\\beta_i - a = ${s * s},\\; ${t * t},\\; ${u * u}`, 1, 'yellow', 17); return; }
      const O = [88, 90], S = ring(4, 54, O, 135), E = [[0, 1], [0, 2], [0, 3]]; S.forEach((p, i) => node(g, `\\alpha_${i + 1}`, p, { r: 15, size: 14, c: 'soft' })); E.forEach(([a, b], i) => link(g, S[a], S[b], { gap: 16, head: false, c: HUES[i], w: 3.5, o: i ? at(2) : at(1) })); say(g, '\\alpha_1 + \\alpha_2 + \\alpha_3 + \\alpha_4 = 0', 270, 26, at(0), 'ink', 15); say(g, 's_1 = \\pm\\sqrt{\\beta_1 - a}', 270, 62, at(1), HUES[0], 17); say(g, 's_2 = \\pm\\sqrt{\\beta_2 - a}', 270, 94, at(2), HUES[1], 17); say(g, 's_3 = \\pm\\sqrt{\\beta_3 - a}', 270, 126, at(2), HUES[2], 17); say(g, 's_1s_2s_3 = -b', 270, 160, at(2), 'pink', 17); rowC(g, -0.8, '2\\alpha_1 = s_1 + s_2 + s_3', at(3), 'yellow', 19); const q = at(4); rowC(g, 0.6, 'S_4 \\;\\supset\\; A_4 \\;\\supset\\; V_4 \\;\\supset\\; \\{e\\}', q, 'green', 17); rowC(g, 1.5, '\\sqrt D \\qquad \\sqrt[3]{\\;\\;} \\qquad \\sqrt{\\;\\;}, \\sqrt{\\;\\;}', q, 'green', 14); rowC(g, 2.35, '\\text{constructible: some }\\beta_i \\in \\mathbb Q', at(5), 'blue', 16);
    },
  },
};
void lerp; void at;
