// Chapter 5, second part: binary quadratic forms, reduction, primes represented by forms, composition, indefinite forms.
import { boxes, chooser, clamp, clock, factor, gcd, hud, leg, link, math, mod, notes, range, slider, vis, word } from './lib.js';
const I = (n) => range(n, (i) => i + 1), F = ([a, b, c]) => { const t = (k, s) => (!k ? '' : `${k < 0 ? ' - ' : ' + '}${Math.abs(k) === 1 ? '' : Math.abs(k)}${s}`); return (t(a, 'x^2') + t(b, 'xy') + t(c, 'y^2')).replace(/^ \+ /, '').replace(/^ - /, '-'); }, val = ([a, b, c], x, y) => a * x * x + b * x * y + c * y * y;
const reduced = (D) => { const o = []; for (let a = 1; 3 * a * a <= -D; a++) for (let b = -a + 1; b <= a; b++) { if (mod(b * b - D, 4 * a)) continue; const c = (b * b - D) / (4 * a); if (c < a || (a === c && b < 0) || gcd(gcd(a, Math.abs(b)), c) > 1) continue; o.push([a, b, c]); } return o; };
const path = (f) => { const o = [f]; let [a, b, c] = f; for (let i = 0; i < 12; i++) { const k = Math.floor((a - b) / (2 * a)); if (k) { c = a * k * k + b * k + c; b += 2 * a * k; o.push([a, b, c, 'T', k]); } else if (a > c || (a === c && b < 0)) { [a, b, c] = [c, -b, a]; o.push([a, b, c, 'S']); } else break; } return o; };
/** The upper half-plane with the fundamental domain. Returns the place of a point. */
const half = (g, c, s, o = 1) => { hud(g); const P = (x, y) => [c[0] + s * x, c[1] - s * y], arc = range(21, (i) => { const t = (Math.PI * (120 - 3 * i)) / 180; return P(Math.cos(t), Math.sin(t)); }), T = 230 / s; g.poly([P(-0.5, Math.min(T, (c[1] - 6) / s)), ...arc, P(0.5, Math.min(T, (c[1] - 6) / s))], { c: 'yellow', fill: 0.18, w: 0, o }); g.line([P(-0.5, (c[1] - 6) / s), P(-0.5, Math.sqrt(3) / 2)], { c: 'yellow', w: 2, o }); g.line([P(0.5, (c[1] - 6) / s), P(0.5, Math.sqrt(3) / 2)], { c: 'yellow', w: 2, o }); g.line(arc, { c: 'yellow', w: 2, o }); g.line([P(-2.4, 0), P(2.4, 0)], { c: 'soft', w: 1.5, o }); [-1, 0, 1].forEach((x) => word(g, String(x).replace('-', '−'), P(x, 0)[0], c[1] + 13, { size: 13, c: 'soft', o })); return P; };
const root = ([a, b, c]) => [-b / (2 * a), Math.sqrt(4 * a * c - b * b) / (2 * a)], pairT = (f) => `(${f.slice(0, 3).join(', ')})`;

export default {
  5.6: {
    title: 'Quadratic forms',
    beats: [
      { say: 'Now replace $x^2 + y^2$ by any form $f = ax^2 + bxy + cy^2$ with whole $a, b, c$. Here $f = 2x^2 + 2xy + 3y^2$. Each point $(x, y)$ of the grid gets a value.' },
      { say: 'Which numbers appear? If $x$ and $y$ have no common factor, we say that $f$ represents the value properly.' },
      { say: 'Choose other axes for the same grid: $x = X + Y$, $y = Y$. The points are the same, only their names change. The form becomes $2X^2 + 6XY + 7Y^2$.' },
      { say: 'Two forms that arise so, by a whole matrix with determinant $1$, are called equivalent. They have the same values, seen from other axes.' },
      { say: 'What does not change is the discriminant $D = b^2 - 4ac$: $4 - 24 = -20$ and $36 - 56 = -20$. It is multiplied by the square of the determinant.' },
      { say: 'If $D < 0$ and $a > 0$, then $4af = (2ax + by)^2 - Dy^2$ is positive: all values except at $(0, 0)$ are above $0$. $D$ is always $0$ or $1$ mod $4$.' },
      { say: 'Choose a form and read off its values.' },
    ],
    controls: [slider('a', '$a$', 1, 5, 1, 2), slider('b', '$b$', -4, 4, 1, 2), slider('c', '$c$', 1, 6, 1, 3)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, f = end ? [v.a, v.b, v.c] : [2, 2, 3], D = f[1] ** 2 - 4 * f[0] * f[2], c = [142, 104], s = 42; range(7).forEach((i) => range(5).forEach((j) => { const x = i - 3, y = j - 2, p = [c[0] + 40 * x, c[1] - s * y], n = val(f, x, y), prim = gcd(Math.abs(x), Math.abs(y)) === 1, lit = !end && at(1) > 0 && prim; g.dot(p, { c: 'back', r: 14, o: at(0) }); g.dot(p, { c: lit || (end && prim) ? 'yellow' : 'soft', r: 14, o: (end ? 1 : clamp(at(0) * 9 - i)) * (lit || (end && prim) ? 0.35 : 0.12) }); word(g, String(n).replace('-', '−'), p[0], p[1], { size: 13, o: end ? 1 : clamp(at(0) * 9 - i) }); }));
      if (!end) { const o = vis(at, 2, 5); if (o > 0) { const w = at(2); [[1, 0], [w, 1]].forEach(([x, y], i) => link(g, c, [c[0] + 40 * x, c[1] - s * y], { gap: 13, c: i ? 'pink' : 'blue', w: 3.5, o })); } } else { math(g, F(f), 200, 226, { size: 21, c: 'yellow' }); math(g, `D = ${D}`, 200, 262, { size: 19, c: D < 0 ? 'ink' : 'red' }); math(g, D < 0 ? '\\text{all} > 0' : D === 0 ? 'D = 0' : '\\text{both signs}', 330, 70, { size: 18, c: 'soft' }); return; }
      notes(g, at, [[0, '2x^2 + 2xy + 3y^2', 'yellow', undefined, 0], [2, '2X^2 + 6XY + 7Y^2', 'pink', 5, 1], [5, '4af = (2ax + by)^2 - Dy^2', 'green', undefined, 1]], { y: 226, dy: 36, size: 19 }); notes(g, at, [[1, '\\gcd = 1', 'yellow', undefined, 0], [3, '\\det = 1', 'pink', undefined, 1], [4, 'D = -20', 'blue', undefined, 2]], { x: 334, y: 50, dy: 44, size: 18 });
    },
  },
  5.7: {
    title: 'Reduction',
    beats: [
      { say: 'Two moves are enough. $T^k$: put $x + ky$ for $x$. Then $a$ stays and $b$ becomes $b + 2ak$. So we can bring $b$ between $-a$ and $a$.' },
      { say: '$S$: exchange the axes, $(a, b, c) \\to (c, -b, a)$. We do this whenever $a > c$. So $a$ falls, and it stays a positive whole number. The process must stop.' },
      { say: 'It stops at $|b| \\le a \\le c$. On the border we choose $b \\ge 0$. Such a form is called reduced. So every positive form is equivalent to a reduced one.' },
      { say: 'A picture: the root of $f(z, 1)$ in the upper half-plane is a point $\\frac{-b + \\sqrt D}{2a}$. $T$ shifts it sideways, $S$ turns it over the unit circle.' },
      { say: 'Reduced means: the point lies in the yellow region. Watch $(7, 24, 21)$ hop into it.' },
      { say: 'There are finitely many reduced forms: $4ac = b^2 - D$ and $b^2 \\le ac$ give $3a^2 \\le 3ac \\le -D$. So $a$ is bounded, and then $b$ and $c$ too.' },
      { say: 'So the number $h(D)$ of classes with $\\gcd(a, b, c) = 1$ is finite. Choose a form.' },
    ],
    controls: [chooser('f', 'form', ['(7, 24, 21)', '(5, 16, 13)', '(11, 30, 21)', '(3, 7, 9)', '(10, 14, 5)', '(6, 5, 2)', '(13, 36, 25)', '(9, 25, 18)'], 1)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, list = [[7, 24, 21], [5, 16, 13], [11, 30, 21], [3, 7, 9], [10, 14, 5], [6, 5, 2], [13, 36, 25], [9, 25, 18]], f = end ? list[Math.round(v.f)] : [7, 24, 21], W = path(f), o = end ? 1 : at(3);
      if (o > 0) { const P = half(g, [118, 196], 46, o), t = end ? 1 : at(4), Q = W.map((q) => P(...root(q))); Q.forEach((q, i) => { const k = end ? 1 : i === 0 ? at(3) : clamp(t * Q.length - i + 0.6); if (q[0] > 4 && q[0] < 236) { if (i && Q[i - 1][0] > 4) link(g, Q[i - 1], q, { gap: 6, bend: 14, c: W[i][3] === 'S' ? 'pink' : 'blue', o: o * k }); g.dot(q, { c: i === Q.length - 1 ? 'yellow' : 'ink', r: 5, o: o * k }); } }); }
      const oL = end ? 1 : Math.max(vis(at, 0, 5)); W.slice(0, 7).forEach((q, i) => { const k = end ? 1 : i < 2 ? at(0) * (i ? clamp(at(0) * 2 - 1) : 1) : at(1) > 0 ? clamp(at(1) * W.length - i) : 0; math(g, `${i ? `${q[3] === 'T' ? `T^{${q[4]}}` : 'S'}:\\ ` : ''}${pairT(q)}`, end || o > 0 ? 312 : mixX(o), 34 + 33 * i, { size: 17, c: i === W.length - 1 ? 'yellow' : q[3] === 'S' ? 'pink' : i ? 'blue' : 'ink', o: oL * k }); });
      if (end) { const z = W.at(-1), D = z[1] ** 2 - 4 * z[0] * z[2]; math(g, `D = ${D},\\quad h(${D}) = ${reduced(D).length}`, 200, 252, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[2, '|b| \\le a \\le c', 'yellow', 5]], { y: 250, size: 20 }); notes(g, at, [[5, '4ac = b^2 - D', 'ink', undefined, 0], [5, 'b^2 \\le a^2 \\le ac', 'blue', undefined, 1], [5, '3a^2 \\le -D', 'yellow', undefined, 2]], { x: 312, y: 60, dy: 44, size: 19 });
    }, fade: [5],
  },
  5.8: {
    title: 'Only one reduced form',
    beats: [
      { say: 'Can two different reduced forms be equivalent? Look at the smallest values. Draw the grid so that the distance from $0$ squared is the value. Reduced means: axes as short as possible.' },
      { say: 'For a reduced form and $x, y$ both not $0$, say $|x| \\ge |y|$: $f \\ge (a - |b|)x^2 + cy^2 \\ge a - |b| + c$. This is at least $c$. For $|y| > |x|$ the same way.' },
      { say: 'So the smallest value is $a$, at $(\\pm 1, 0)$. The next one off this axis is $c$, at $(0, \\pm 1)$. Then comes $a - |b| + c$.' },
      { say: 'Equivalent forms have the same values. So $a$ and $c$ agree, and from $D$ also $|b|$. Only the sign of $b$ is open.' },
      { say: 'If $|b| < a < c$, a change of axes must keep the shortest arrows $\\pm(1, 0)$ and $\\pm(0, 1)$. With determinant $1$ only $\\pm$ the identity does that. So $b$ stays.' },
      { say: 'On the border we chose $b \\ge 0$. So each class has exactly one reduced form, and $h(D)$ is found by listing them.' },
      { say: 'Choose $D$. All reduced forms with $\\gcd(a, b, c) = 1$:' },
    ],
    controls: [chooser('D', '$D$', [-3, -4, -7, -8, -11, -12, -15, -20, -23, -24, -28, -31, -35, -39, -40, -47, -56, -67, -71, -84, -87, -104, -163], 8)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const D = [-3, -4, -7, -8, -11, -12, -15, -20, -23, -24, -28, -31, -35, -39, -40, -47, -56, -67, -71, -84, -87, -104, -163][Math.round(v.D)], R = reduced(D); math(g, `h(${D}) = ${R.length}`, 200, 34, { size: 23, c: 'yellow' }); R.forEach((f, i) => math(g, F(f), R.length > 4 ? 108 + 186 * (i % 2) : 200, 84 + 40 * (R.length > 4 ? Math.floor(i / 2) : i), { size: 18 })); return; }
      const [a, b, c] = [4, 2, 5], s = 21, e1 = [Math.sqrt(a), 0], e2 = [b / (2 * Math.sqrt(a)), Math.sqrt(c - (b * b) / (4 * a))], O = [128, 112], P = (x, y) => [O[0] + s * (x * e1[0] + y * e2[0]), O[1] - s * y * e2[1]], o = at(0); range(7).forEach((i) => range(5).forEach((j) => { const x = i - 3, y = j - 2, q = P(x, y); if (q[0] < 6 || q[0] > 236) return; const n = val([a, b, c], x, y), hit = at(2) > 0 && ((n === 4 && y === 0) || (n === 5 && x === 0) || n === 7); g.dot(q, { c: hit ? (n === 4 ? 'yellow' : n === 5 ? 'pink' : 'green') : 'soft', r: hit ? 6 : 3.5, o }); word(g, String(n), q[0] + 10, q[1] - 10, { size: 13, c: hit ? 'ink' : 'soft', o }); })); if (at(2) > 0) { g.circle(O, s * 2, { c: 'yellow', w: 1.5, o: at(2) }); g.circle(O, s * Math.sqrt(5), { c: 'pink', w: 1.5, o: at(2) }); } if (at(4) > 0) { link(g, O, P(1, 0), { gap: 4, c: 'yellow', w: 3.5, o: at(4) }); link(g, O, P(0, 1), { gap: 4, c: 'pink', w: 3.5, o: at(4) }); }
      notes(g, at, [[0, '4x^2 + 2xy + 5y^2', 'ink', undefined, 0], [2, 'a = 4', 'yellow', undefined, 1], [2, 'c = 5', 'pink', undefined, 2], [2, 'a - |b| + c = 7', 'green', undefined, 3]], { x: 322, y: 40, dy: 36, size: 17 }); notes(g, at, [[1, 'f \\ge a - |b| + c \\ge c', 'green', 3, 0], [3, 'a, c, D \\text{ fix } |b|', 'blue', undefined, 0], [5, '\\text{one reduced form in each class}', 'yellow', undefined, 1]], { y: 226, dy: 38, size: 19 });
    }, fade: [],
  },
  5.9: {
    title: 'Which numbers does a discriminant represent',
    beats: [
      { say: 'Conway\'s picture of all values at once: the plane is cut into regions by a tree. Each region belongs to a pair $\\pm(x, y)$ without common factor and carries its value.' },
      { say: 'Where two regions with values $r, s$ touch, the regions at the two ends of the edge have values $u, v$ with $u + v = 2(r + s)$. So we can go on filling for ever.' },
      { say: 'Now suppose $f$ represents $n$ properly, at $(p, r)$. Then a matrix with first column $(p, r)$ and determinant $1$ exists. In the new axes the form starts with $n$: it is $(n, b, c)$.' },
      { say: 'So $D = b^2 - 4nc$, and $D$ is a square mod $4n$.' },
      { say: 'Conversely, if $b^2 \\equiv D \\pmod{4n}$, then $(n, b, c)$ with $c = \\frac{b^2 - D}{4n}$ has discriminant $D$ and represents $n$ at $(1, 0)$.' },
      { say: 'So $n$ is properly represented by some form of discriminant $D$ exactly if $D$ is a square mod $4n$. A form with $\\gcd(a, b, c) > 1$ is allowed here.' },
      { say: 'Choose $D$ and $n$.' },
    ],
    controls: [chooser('D', '$D$', [-3, -4, -7, -8, -12, -15, -20, -23, -24, -28], 6), slider('n', '$n$', 1, 60, 1, 7)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const D = [-3, -4, -7, -8, -12, -15, -20, -23, -24, -28][Math.round(v.D)], n = v.n, b = range(2 * n).find((x) => mod(x * x - D, 4 * n) === 0); math(g, `x^2 \\equiv ${D} \\pmod{${4 * n}}`, 200, 60, { size: 21 }); if (b === undefined) { math(g, '\\text{no solution}', 200, 112, { size: 20, c: 'red' }); math(g, `\\text{no form with } D = ${D} \\text{ represents } ${n} \\text{ properly}`, 200, 164, { size: 17, c: 'red' }); } else { const f = [n, b, (b * b - D) / (4 * n)]; math(g, `x = ${b}`, 200, 104, { size: 20, c: 'green' }); math(g, F(f), 200, 154, { size: 21, c: 'yellow' }); math(g, `\\text{reduced: } ${F(path(f).at(-1))}`, 200, 204, { size: 19, c: 'blue' }); } return; }
      const o = vis(at, 0, 2); if (o > 0) { const A = [140, 104], B = [260, 104], L = [[A, B], [A, [80, 40]], [A, [80, 168]], [B, [320, 40]], [B, [320, 168]], [[80, 40], [30, 46]], [[80, 40], [96, 8]], [[80, 168], [30, 162]], [[80, 168], [96, 204]], [[320, 40], [370, 46]], [[320, 40], [304, 8]], [[320, 168], [370, 162]], [[320, 168], [304, 204]]], q = at(0); L.forEach((e, i) => g.line(e, { c: 'green', w: 3, o: o * clamp(q * 14 - i) })); const T = [['2', 200, 50, 'yellow'], ['3', 200, 160, 'yellow'], ['7', 84, 104, 'pink'], ['3', 316, 104, 'pink'], ['15', 52, 16], ['18', 52, 196], ['7', 348, 16], ['10', 348, 196]]; T.forEach(([s, x, y, c = 'ink'], i) => word(g, s, x, y, { size: i < 4 ? 22 : 17, c: at(1) > 0 ? c : 'ink', o: o * clamp(q * 10 - i) })); word(g, '(1,0)', 200, 72, { size: 12, c: 'soft', o }); word(g, '(0,1)', 200, 182, { size: 12, c: 'soft', o }); word(g, '(1,1)', 84, 126, { size: 12, c: 'soft', o }); word(g, '(1,−1)', 316, 126, { size: 12, c: 'soft', o }); }
      notes(g, at, [[0, '2x^2 + 2xy + 3y^2', 'soft', 1, 0], [1, '7 + 3 = 2(2 + 3)', 'pink', 2, 0]], { y: 240, size: 20 }); notes(g, at, [[2, 'f(p, r) = n \\ \\Rightarrow\\ f \\sim nx^2 + bxy + cy^2', 'ink', undefined, 0], [3, 'D = b^2 - 4nc \\equiv b^2 \\pmod{4n}', 'blue', undefined, 1], [4, 'b^2 \\equiv D \\ \\Rightarrow\\ \\left(n, b, \\tfrac{b^2 - D}{4n}\\right)', 'green', undefined, 2], [5, 'D \\equiv \\square \\pmod{4n}', 'yellow', undefined, 3]], { y: 46, dy: 54, size: 20 });
    }, fade: [2],
  },
  '5.10': {
    title: 'Primes of the form x² + ny²',
    beats: [
      { say: 'Let $p$ be an odd prime that does not divide $n$. The form $x^2 + ny^2$ has $D = -4n$. By the last lesson some form with this $D$ represents $p$ exactly if $-n$ is a square mod $p$.' },
      { say: 'If there is only one class, that form must be $x^2 + ny^2$. This happens for $n = 1, 2, 3, 7$. (For $3$ and $7$ there is one more reduced form, but its coefficients are even, so it represents no odd prime.)' },
      { say: 'So $p = x^2 + y^2 \\iff p \\equiv 1 \\pmod 4$, and $p = x^2 + 2y^2 \\iff p \\equiv 1, 3 \\pmod 8$.' },
      { say: 'And $p = x^2 + 3y^2 \\iff p \\equiv 1 \\pmod 3$, and $p = x^2 + 7y^2 \\iff p \\equiv 1, 2, 4 \\pmod 7$ (for odd $p$).' },
      { say: 'How to find $x$ and $y$? Cornacchia: take $t$ with $t^2 \\equiv -n$ and run Euclid on $p$ and $t$. The first remainder below $\\sqrt p$ is $x$. (Used here without a proof.)' },
      { say: 'Example $p = 97 = x^2 + 3y^2$: $t = 26$ with $26^2 = 676 \\equiv -3$. Euclid: $97, 26, 19, 7$. And $97 = 7^2 + 3 \\cdot 4^2$.' },
      { say: 'Choose $n$ and a prime.' },
    ],
    controls: [chooser('n', '$n$', [1, 2, 3, 7], 2), chooser('p', '$p$', [11, 13, 17, 19, 23, 29, 37, 41, 43, 53, 61, 67, 73, 79, 97, 103, 109, 113, 127, 137, 149, 151, 163], 14)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, run = (p, n) => { const t0 = range(p).filter((x) => (x * x + n) % p === 0).at(-1); if (t0 === undefined) return null; const t = Math.min(t0, p - t0), o = [p, t]; while (o.at(-1) ** 2 >= p) o.push(o.at(-2) % o.at(-1)); return o; };
      if (end) { const p = [11, 13, 17, 19, 23, 29, 37, 41, 43, 53, 61, 67, 73, 79, 97, 103, 109, 113, 127, 137, 149, 151, 163][Math.round(v.p)], n = [1, 2, 3, 7][Math.round(v.n)], R = run(p, n), m = { 1: 4, 2: 8, 3: 3, 7: 7 }[n]; math(g, `p = ${p} \\equiv ${p % m} \\pmod ${m}`, 200, 44, { size: 20 }); if (!R) { math(g, `-${n} \\text{ is no square mod } ${p}`, 200, 100, { size: 20, c: 'red' }); return; } const x = R.at(-1), y = Math.sqrt((p - x * x) / n); math(g, `${R[1]}^2 \\equiv -${n}`, 200, 88, { size: 19, c: 'soft' }); boxes(g, [R], { x: 200 - 28 * R.length, y: 116, w: 56, h: 38, size: 18, look: (_, j) => ({ c: j === R.length - 1 ? 'yellow' : 'soft', fill: j === R.length - 1 ? 0.45 : 0.1 }) }); math(g, `${p} = ${x}^2 + ${n === 1 ? '' : `${n} \\cdot `}${y}^2`, 200, 204, { size: 23, c: 'yellow' }); return; }
      notes(g, at, [[0, `p \\text{ by some form} \\iff \\left(\\tfrac{-n}p\\right) = 1`, 'ink', undefined, 0], [1, 'h(-4) = h(-8) = h(-12) = h(-28) = 1', 'blue', 4, 1], [2, 'x^2 + y^2:\\ p \\equiv 1\\ (4)', 'yellow', 4, 2], [2, 'x^2 + 2y^2:\\ p \\equiv 1, 3\\ (8)', 'yellow', 4, 2.8], [3, 'x^2 + 3y^2:\\ p \\equiv 1\\ (3)', 'green', 4, 3.6], [3, 'x^2 + 7y^2:\\ p \\equiv 1, 2, 4\\ (7)', 'green', 4, 4.4]], { y: 34, dy: 48, size: 19 });
      const o = at(4); if (o > 0) boxes(g, [[97, 26, 19, 7]], { x: 88, y: 84, w: 56, h: 40, size: 19, o, look: (_, j) => ({ c: j === 3 ? 'yellow' : 'soft', fill: j === 3 ? 0.45 : 0.1, o: clamp(at(4) * 5 - j) }) }); notes(g, at, [[4, '7 < \\sqrt{97} < 19', 'yellow', undefined, 0], [5, '97 = 7^2 + 3 \\cdot 4^2', 'pink', undefined, 1]], { y: 156, dy: 50, size: 20 });
    },
  },
  5.11: {
    title: 'When congruences decide, and when not',
    beats: [
      { say: 'For $D = -20$ there are two classes: $x^2 + 5y^2$ and $2x^2 + 2xy + 3y^2$. A prime with $\\left(\\frac{-5}p\\right) = 1$ is represented by one of them. By which?' },
      { say: 'Look at the values mod $20$ that are prime to $20$. The first form gives only $1$ and $9$, the second only $3$ and $7$. They never share a class.' },
      { say: 'So a congruence decides: $p = x^2 + 5y^2$ for $p \\equiv 1, 9 \\pmod{20}$, and $p = 2x^2 + 2xy + 3y^2$ for $p \\equiv 3, 7$. Forms with the same remainders are said to form a genus.' },
      { say: 'For $D = -56$ it goes wrong. $x^2 + 14y^2$ and $2x^2 + 7y^2$ have the same remainders. $23 = 3^2 + 14$ and $79 = 2 \\cdot 6^2 + 7$, but $79 \\equiv 23 \\pmod{56}$.' },
      { say: 'No other congruence helps either: which primes are $x^2 + 14y^2$ cannot be told from any remainder. This needs class field theory and is not proved here.' },
      { say: 'Euler looked for numbers $n$ for which one class in each genus makes $x^2 + ny^2$ easy. He found $65$, the last is $1848$. (Not proved here: that there are no more.) The sign: every reduced form has $b = 0$, $|b| = a$ or $a = c$.' },
      { say: 'Choose $n$. Same colour: same remainders.' },
    ],
    controls: [chooser('n', '$n$', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 33, 37], 13)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0;
      if (end) { const n = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 30, 33, 37][Math.round(v.n)], D = -4 * n, R = reduced(D), keys = [], K = R.map((f) => { let s = null; for (let x = 0; x < 30 && s === null; x++) for (let y = 0; y < 30; y++) if (gcd(val(f, x, y), 2 * n) === 1 && gcd(x, y) === 1) { s = genus(val(f, x, y), n); break; } if (!keys.includes(s)) keys.push(s); return keys.indexOf(s); }); R.forEach((f, i) => math(g, F(f), R.length > 4 ? 108 + 186 * (i % 2) : 200, 40 + 40 * (R.length > 4 ? Math.floor(i / 2) : i), { size: 18, c: ['yellow', 'blue', 'pink', 'green'][K[i] % 4] })); const ok = keys.length === R.length; math(g, ok ? '\\text{one class in each genus}' : '\\text{congruences do not decide}', 200, 226, { size: 19, c: ok ? 'green' : 'red' }); math(g, `D = ${D},\\quad h = ${R.length}`, 200, 260, { size: 18, c: 'soft' }); return; }
      const o = vis(at, 1, 3); if (o > 0) { const U = range(20).filter((x) => gcd(x, 20) === 1), A = [1, 9], B = [3, 7]; U.forEach((u, i) => { g.rect(34 + 42 * i, 118, 38, 36, { c: A.includes(u) ? 'yellow' : B.includes(u) ? 'blue' : 'faint', w: 1.5, fill: A.includes(u) || B.includes(u) ? 0.45 : 0.05, o: o * clamp(at(1) * 9 - i) }); word(g, String(u), 53 + 42 * i, 136, { size: 16, o: o * clamp(at(1) * 9 - i) }); }); }
      notes(g, at, [[0, 'x^2 + 5y^2', 'yellow', 3, 0], [0, '2x^2 + 2xy + 3y^2', 'blue', 3, 0.9], [2, 'p \\equiv 1, 9:\\ \\text{first form}', 'yellow', 3, 3.3], [2, 'p \\equiv 3, 7:\\ \\text{second form}', 'blue', 3, 4.1], [3, '23 = 3^2 + 14 \\cdot 1^2', 'yellow', undefined, 0], [3, '79 = 2 \\cdot 6^2 + 7 \\cdot 1^2', 'pink', undefined, 0.9], [3, '79 = 23 + 56', 'ink', undefined, 1.8], [4, 'x^2 + 14y^2:\\ \\text{no congruence}', 'red', undefined, 2.9], [5, '1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, \\dots, 1848', 'green', undefined, 4]], { y: 42, dy: 46, size: 19 });
    }, fade: [3],
  },
  5.12: {
    title: 'Multiplying forms',
    beats: [
      { say: 'For two squares we could multiply. Here is the same for $D = -20$: $3$ and $7$ are values of $2x^2 + 2xy + 3y^2$, but $21 = 1^2 + 5 \\cdot 2^2$ is a value of the other form.' },
      { say: 'General rule (Dirichlet): bring two forms of the same $D$ to the shape $(a, b, a\'c)$ and $(a\', b, ac)$ with the same $b$. Their product is $(aa\', b, c)$.' },
      { say: 'Check: with $X = xz - cyw$ and $Y = axw + a\'yz + byw$ one gets $(ax^2 + bxy + a\'cy^2)(a\'z^2 + bzw + acw^2) = aa\'X^2 + bXY + cY^2$. So values multiply.' },
      { say: 'Gauss showed that this makes the classes of $D$ into a commutative group. Its neutral element represents $1$. We take this on trust here and prove it with ideals in chapter 8.' },
      { say: 'For $D = -23$ there are three classes: $e = (1, 1, 6)$, $(2, 1, 3)$ and $(2, -1, 3)$. They form a cycle. The last two are inverse: turning the sign of $b$ gives the inverse.' },
      { say: 'So for a prime $p$ from class $A$: $p^2$ lies in $A^2$ and in $AA^{-1} = e$. And $pq$ from classes $A, B$ lies in $AB$ and $AB^{-1}$.' },
      { say: 'Choose $D$: the group of classes as a circle or a table.' },
    ],
    controls: [chooser('D', '$D$', [-15, -20, -23, -31, -39, -47, -56, -84], 2)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0; if (end) { const D = [-15, -20, -23, -31, -39, -47, -56, -84][Math.round(v.D)], R = reduced(D), n = R.length, name = (f) => pairT(path(f).at(-1)), idx = (f) => R.findIndex((q) => pairT(q) === name(f)), M = R.map((f) => R.map((q) => idx(comp(f, q, D)))), gen = R.findIndex((_, i) => { let x = i, k = 1; while (x) { x = M[x][i]; k++; } return k === n; }); if (gen >= 0) { let x = 0; const seq = range(n, () => { const y = x; x = M[x][gen]; return y; }), P = clock(g, n, [200, 118], 78, { r: 9, look: (i) => ({ name: '', c: i ? 'blue' : 'yellow', fill: 0.6 }) }); seq.forEach((k, i) => { const q = P[i], d = [q[0] - 200, q[1] - 118], s = pairT(R[k]); math(g, s, 200 + d[0] * 1.24 + Math.sign(Math.round(d[0])) * 32, 118 + d[1] * 1.3, { size: 16, c: i ? 'ink' : 'yellow' }); }); if (n > 1) range(n).forEach((i) => link(g, P[i], P[(i + 1) % n], { gap: 13, bend: n > 2 ? 10 : 18, c: 'pink' })); } else boxes(g, [['', ...R.map((_, i) => 'eABC'[i])], ...M.map((r, i) => ['eABC'[i], ...r.map((k) => 'eABC'[k])])], { x: 110, y: 20, w: 36, h: 36, size: 18, look: (i, j) => ({ c: i && j ? ['yellow', 'blue', 'pink', 'green'][M[i - 1][j - 1]] : 'soft', fill: i && j ? 0.45 : 0.05 }) }); math(g, `D = ${D},\\quad h = ${n}`, 200, 258, { size: 20, c: 'yellow' }); return; }
      notes(g, at, [[0, '3 = 2 \\cdot 0 + 0 + 3 \\cdot 1,\\quad 7 = 2 + 2 + 3', 'blue', 1, 0], [0, '3 \\cdot 7 = 21 = 1^2 + 5 \\cdot 2^2', 'yellow', 1, 1.2], [1, '(a, b, a\'c) \\cdot (a\', b, ac) = (aa\', b, c)', 'yellow', 4, 0], [2, 'X = xz - cyw', 'blue', 4, 1], [2, 'Y = axw + a\'yz + byw', 'blue', 4, 1.8], [3, '\\text{classes of } D:\\ \\text{a commutative group}', 'green', 4, 3]], { y: 60, dy: 52, size: 19 });
      const o = at(4); if (o > 0) { const P = clock(g, 3, [130, 116], 66, { r: 9, o, look: (i) => ({ name: '', c: i ? 'blue' : 'yellow', fill: 0.6 }) }); math(g, '(1, 1, 6)', 130, 24, { size: 17, c: 'yellow', o }); math(g, '(2, 1, 3)', 222, 172, { size: 17, o }); math(g, '(2, -1, 3)', 48, 172, { size: 17, o }); range(3).forEach((i) => link(g, P[i], P[(i + 1) % 3], { gap: 13, bend: 14, c: 'pink', o: clamp(at(4) * 4 - i) })); } notes(g, at, [[5, 'p^2:\\ A^2, e', 'yellow', undefined, 0], [5, 'pq:\\ AB, AB^{-1}', 'green', undefined, 1]], { x: 310, y: 70, dy: 50, size: 19 });
    }, fade: [1, 4],
  },
  5.13: {
    title: 'Counting representations',
    beats: [
      { say: 'Take $f = x^2 + xy + y^2$, $D = -3$, the only class. Its grid is the triangular lattice, and $f$ is the distance squared. In how many ways is $n$ a value?' },
      { say: 'A proper representation of $n$ gives a form $(n, b, c)$ and so a root $b$ of $b^2 \\equiv -3 \\pmod{4n}$, taken mod $2n$. Each root comes from exactly $6$ points: the lattice has $6$ turns onto itself.' },
      { say: 'So we count roots, prime by prime. $p \\equiv 1 \\pmod 3$ has two roots, $p \\equiv 2$ none, and $3$ one, for $3^1$ only.' },
      { say: 'Add the representations with a common factor $t$: those of $\\frac n{t^2}$. The result is multiplicative: $r(n) = 6\\sum_{t \\mid n} \\chi(t)$, where $\\chi(t) = 1, -1, 0$ for $t \\equiv 1, 2, 0 \\pmod 3$.' },
      { say: 'So $n$ is of the form $x^2 + xy + y^2$ exactly if every prime $q \\equiv 2 \\pmod 3$ has an even exponent.' },
      { say: 'The same count works for $D$ with one class, if $D$ is not $k^2$ times a smaller discriminant. ($w = 4$ for $D = -4$, then $2$.) It fails for $-12 = 2^2 \\cdot (-3)$: $x^2 + 3y^2 = 4$ has $6$ solutions, not $2$.' },
      { say: 'Choose $n$ and count the yellow points.' },
    ],
    controls: [slider('n', '$n$', 1, 60, 1, 49)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, n = end ? v.n : 7, s = end ? 12.4 : 27, c = [126, 112], P = (x, y) => [c[0] + s * (x + y / 2), c[1] - (s * y * Math.sqrt(3)) / 2], o = end ? 1 : at(0); let k = 0; for (let x = -10; x <= 10; x++) for (let y = -10; y <= 10; y++) { const q = P(x, y), f = x * x + x * y + y * y, on = f === n; if (on) k++; if (Math.hypot(q[0] - c[0], q[1] - c[1]) > 104 || (end && !on && f > n + 14)) continue; g.dot(q, { c: on ? 'yellow' : 'soft', r: on ? (end ? 5.5 : 8) : 2.2, o: o * (on ? 1 : 0.6) }); } g.circle(c, s * Math.sqrt(n), { c: 'yellow', w: 1.5, o: o * 0.6 });
      if (end) { const f = factor(n); math(g, `n = ${n}${f.length > 1 || f[0]?.[1] > 1 ? ` = ${f.map(([p, e]) => (e > 1 ? `${p}^${e}` : p)).join(' \\cdot ')}` : ''}`, 312, 70, { size: 19 }); math(g, `r(${n}) = ${k}`, 312, 116, { size: 21, c: 'yellow' }); math(g, `6 \\cdot (${I(n).filter((t) => n % t === 0).map((t) => [0, 1, -1][t % 3]).join(' + ').replace(/\+ -/g, '- ')})`, 200, 246, { size: 18, c: 'soft' }); return; }
      notes(g, at, [[0, 'n = 7:\\ 12 \\text{ points}', 'yellow', undefined, 0], [1, 'b^2 \\equiv -3 \\pmod{28}', 'blue', undefined, 1], [2, 'b = 5, 9:\\ 2 \\cdot 6 = 12', 'blue', undefined, 2]], { x: 312, y: 40, dy: 42, size: 16 }); notes(g, at, [[3, 'r(n) = 6\\sum_{t \\mid n} \\chi(t)', 'yellow', undefined, 0], [5, 'r(n) = w\\sum_{t \\mid n} \\left(\\tfrac Dt\\right)', 'green', undefined, 1]], { x: 312, y: 168, dy: 48, size: 16 }); notes(g, at, [[4, 'q \\equiv 2 \\pmod 3:\\ \\text{even exponent}', 'pink']], { y: 266, size: 18 });
    },
  },
  5.14: {
    title: 'Forms with both signs',
    beats: [
      { say: 'If $D > 0$ is not a square, then $f$ takes positive and negative values, and never $0$. Here $f = x^2 - 7y^2$, $D = 28$.' },
      { say: 'In Conway\'s tree the positive and negative regions are separated by a line, the river. Along it the values repeat: here $1, 2, 1, 2, \\dots$ on one side and $-3, -6, -7, -6, -3$ under each $1$.' },
      { say: 'Why must they repeat? At an edge of the river stand $a > 0$ and $c < 0$, so $D = b^2 + 4a|c|$. Only finitely many $(a, b, c)$ fit, and each edge determines the next.' },
      { say: 'In formulas: the form $(a, b, c)$ is reduced if $0 < b < \\sqrt D$ and $\\sqrt D - b < 2|a| < \\sqrt D + b$. Its neighbour is $(c, b\', c\')$ with $b\' \\equiv -b \\pmod{2|c|}$ as large as possible below $\\sqrt D$.' },
      { say: 'Going from neighbour to neighbour we run round a cycle. Each class has exactly one cycle. (That different cycles never belong to one class is true, but not proved here.)' },
      { say: 'So a class now has a cycle of reduced forms instead of one. The cycle also shows all small values, for example whether $-1$ is one.' },
      { say: 'Choose $D$ and see the cycle of the main form.' },
    ],
    controls: [chooser('D', '$D$', [5, 8, 12, 13, 17, 20, 21, 24, 28, 29, 33, 37, 40, 41, 44, 52, 53, 56, 60, 61], 8)],
    draw(g, at, v) {
      hud(g); const end = at(6) > 0, D = end ? [5, 8, 12, 13, 17, 20, 21, 24, 28, 29, 33, 37, 40, 41, 44, 52, 53, 56, 60, 61][Math.round(v.D)] : 28, cyc = cycle(D), n = cyc.length, o = end ? 1 : at(4);
      if (!end) { const o1 = vis(at, 0, 3); if (o1 > 0) { g.line(range(41, (i) => [10 + 9.5 * i, 104 + 8 * Math.sin(i / 3)]), { c: 'blue', w: 7, o: o1 * 0.5 }); word(g, 'river', 372, 86, { size: 13, c: 'blue', o: o1 * at(1) }); const Y = (x) => 104 + 8 * Math.sin((x - 10) / 28.5); [80, 320].forEach((x) => g.line([[x, Y(x) - 4], [x, 44]], { c: 'green', w: 3, o: o1 })); [48, 110, 170, 230, 290, 352].forEach((x) => g.line([[x, Y(x) + 4], [x, 166]], { c: 'green', w: 3, o: o1 })); [[2, 44], [1, 200], [2, 352]].forEach(([t, x], i) => word(g, String(t), x, 64, { size: 22, c: 'yellow', o: o1 * clamp(at(0) * 4 - i) })); [[-3, 80], [-6, 140], [-7, 200], [-6, 260], [-3, 321]].forEach(([t, x], i) => word(g, String(t).replace('-', '−'), x, 148, { size: 22, c: 'pink', o: o1 * clamp(at(0) * 6 - i) })); } }
      if (o > 0) { const R = end ? 76 : 58, P = clock(g, n, [end ? 200 : 140, 114], R, { r: 7, o, look: (i) => ({ name: '', c: cyc[i][0] > 0 ? 'yellow' : 'pink', fill: 0.7 }) }); const c = [end ? 200 : 140, 114]; cyc.forEach((f, i) => { const d = [(P[i][0] - c[0]) / R, (P[i][1] - c[1]) / R]; math(g, pairT(f), c[0] + d[0] * (R + 46), c[1] + d[1] * (R + 20), { size: n > 8 ? 14 : end ? 16 : 14, o: o * clamp((end ? 1 : at(4)) * (n + 1) - i) }); }); if (n > 1) range(n).forEach((i) => link(g, P[i], P[(i + 1) % n], { gap: 11, bend: n > 2 ? 9 : 18, c: 'blue', o: o * clamp((end ? 1 : at(4)) * (n + 1) - i) })); }
      if (end) { math(g, `D = ${D}:\\quad ${n} \\text{ forms}${cyc.some((f) => f[0] === -1) ? ',\\quad -1 \\text{ is a value}' : ''}`, 200, 258, { size: 19, c: 'yellow' }); return; }
      notes(g, at, [[0, 'x^2 - 7y^2,\\quad D = 28', 'ink', 3, 0], [2, 'D = b^2 + 4a|c|:\\ \\text{finitely many}', 'green', 3, 1], [3, '0 < b < \\sqrt D', 'yellow', 4, -3], [3, '\\sqrt D - b < 2|a| < \\sqrt D + b', 'yellow', 4, -1.9], [3, '(a, b, c) \\to (c, b\', c\')', 'blue', 4, -0.8]], { y: 206, dy: 42, size: 19 }); notes(g, at, [[4, `${n} \\text{ forms}`, 'blue', undefined, 0], [5, '-1:\\ \\text{no value}', 'red', undefined, 1]], { x: 316, y: 60, dy: 116, size: 18 });
    }, fade: [3, 4],
  },
  5.15: {
    title: 'All numbers at once: fifteen',
    beats: [
      { say: '$x^2 + y^2 + z^2 + w^2$ represents every positive whole number. Which other sums of squares with factors do so?' },
      { say: 'Take $x^2 + 2y^2 + 5z^2 + 5w^2$. Which values does it miss up to $60$? Only $15$.' },
      { say: 'Conway and Schneeberger: let the matrix of a positive form have whole entries (so $xy$ has an even coefficient). If the form represents all numbers up to $15$, it represents all positive whole numbers.' },
      { say: 'It is even enough to test the nine numbers $1, 2, 3, 5, 6, 7, 10, 14, 15$. We use this theorem, but do not prove it here.' },
      { say: 'The list cannot be shorter. For each of the nine there is a form that represents the other eight, but not this one. For $15$ we have just seen such a form.' },
      { say: 'Choose the four factors.' },
    ],
    controls: [slider('b', 'second', 1, 3, 1, 2), slider('c', 'third', 1, 5, 1, 5), slider('d', 'fourth', 1, 14, 1, 5)],
    draw(g, at, v) {
      hud(g); const end = at(5) > 0, f = end ? [1, v.b, v.c, v.d] : at(1) > 0 ? [1, 2, 5, 5] : [1, 1, 1, 1], S = hits(f), key = [1, 2, 3, 5, 6, 7, 10, 14, 15]; boxes(g, range(4, (i) => range(15, (j) => 15 * i + j + 1)), { x: 20, y: 60, w: 24, h: 28, size: 13, o: end ? 1 : at(0), look: (i, j) => { const n = 15 * i + j + 1, m = !S[n]; return { c: m ? 'red' : (end || at(3) > 0) && key.includes(n) ? 'yellow' : 'soft', fill: m ? 0.6 : (end || at(3) > 0) && key.includes(n) ? 0.45 : 0.08, o: end ? 1 : clamp(at(0) * 5 - i) }; } }); math(g, f.map((a, i) => `${a === 1 ? '' : a}${'xyzw'[i]}^2`).join(' + '), 200, 34, { size: 21, c: 'yellow', o: end ? 1 : at(0) });
      if (end) { const miss = key.filter((n) => !S[n]); math(g, miss.length ? `\\text{of the nine it misses } ${miss.join(', ')}` : '\\text{represents every positive number}', 200, 214, { size: 20, c: miss.length ? 'red' : 'green' }); return; }
      notes(g, at, [[1, '\\text{only } 15 \\text{ is missing}', 'red', undefined, 0], [2, '1, \\dots, 15 \\ \\Rightarrow\\ \\text{all}', 'green', undefined, 1], [3, '1, 2, 3, 5, 6, 7, 10, 14, 15', 'yellow', undefined, 2], [4, '\\text{none of the nine can be left out}', 'pink', undefined, 3]], { y: 192, dy: 32, size: 18 });
    }, fade: [1],
  },
};
function mixX(o) { return 200 + 112 * o; }
/** The remainders by which genera of x^2 + n y^2 are told apart: symbols at odd primes of n, and classes mod 4 or 8. */
function genus(m, n) { const s = factor(n).filter(([p]) => p > 2).map(([p]) => leg(m % p, p)), d = m % 4 === 1 ? 1 : -1, e = m % 8 === 1 || m % 8 === 7 ? 1 : -1; if (n % 4 === 1 || n % 4 === 2) { if (n % 4 === 1) s.push(d); else s.push(n % 8 === 2 ? d * e : e); } else if (n % 4 === 0) { s.push(d); if (n % 8 === 0) s.push(e); } return s.join(); }
/** Dirichlet's composition of two primitive forms. */
function comp([a, b, c], [A, B, C], D) { for (let x = 0; ; x++) for (let y = 0; y <= x; y++) { if (gcd(x, y) !== 1) continue; const n = val([A, B, C], x, y); if (gcd(n, 2 * a) !== 1) continue; let r = 0, s = 1; if (y) { s = range(y).find((t) => (x * t) % y === 1 % y); r = (x * s - 1) / y; } else r = 0; const B2 = 2 * A * x * r + B * (x * s + y * r) + 2 * C * y * s; void c; for (let t = 0; t < 2 * a * n; t++) if (mod(t - b, 2 * a) === 0 && mod(t - B2, 2 * n) === 0) return [a * n, t, (t * t - D) / (4 * a * n)]; } }
/** The cycle of reduced forms of the main form for D > 0. */
function cycle(D) { const q = Math.sqrt(D), f0 = (() => { let b = Math.floor(q); if ((b - D) % 2) b--; return [1, b, (b * b - D) / 4]; })(), o = []; let f = f0; do { o.push(f); const c = f[2], m = 2 * Math.abs(c); let b = Math.floor(q); while (mod(b + f[1], m)) b--; f = [c, b, (b * b - D) / (4 * c)]; } while (f.join() !== f0.join() && o.length < 30); return o; }
function hits([a, b, c, d]) { const S = new Uint8Array(61); for (let x = 0; a * x * x <= 60; x++) for (let y = 0; a * x * x + b * y * y <= 60; y++) for (let z = 0; a * x * x + b * y * y + c * z * z <= 60; z++) for (let w = 0; ; w++) { const n = a * x * x + b * y * y + c * z * z + d * w * w; if (n > 60) break; S[n] = 1; } return S; }
