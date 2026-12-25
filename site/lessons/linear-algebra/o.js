// Fifth pass: the ideas behind the hardest levels (site/books/linear-algebra/i.js).
import { O, V, add, ap, by, clamp, dot, during, hud, len, mix, mm, n1, n2, note, ray, rot, slider, sub, through } from './lib.js';
import { cross3, dot3, flip, mulM, sheet, space, unit3 } from './kit3.js';
import { eig } from './m.js';

const last = (at, n) => { let k = 0; for (let i = 0; i < n; i++) if (at(i) > 0) k = i; return k; };
const P = [0, 400, 300, 0], list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), sum = (v) => v.reduce((a, b) => a + b, 0), minus = (x) => String(x).replace('-', '−');
/** Losses as equal as possible: n split over k steps. */
const even = (n, k) => list(k, (i) => Math.floor(n / k) + (i < n % k ? 1 : 0));
/** A symmetric matrix with eigenvalues 1, 4, 9 whose axes are turned by t. The rows of Q are the eigenvectors. */
const turned = (t) => { let Q = list(3, (i) => list(3, (j) => Number(i === j))); for (const [i, j, f] of [[0, 1, 1], [1, 2, 0.8], [0, 2, 0.5]]) { const a = ((t * f + 25) * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); Q = Q.map((r) => r.map((x, m) => (m === i ? c * x - s * r[j] : m === j ? s * r[i] + c * x : x))); } const A = mulM(mulM(flip(Q), [[1, 0, 0], [0, 4, 0], [0, 0, 9]]), Q); return { Q, A, mu: eig(A.slice(0, 2).map((r) => r.slice(0, 2))).map((e) => e.l) }; };
/** The cubic through four points, by Lagrange. */
const through4 = (pts) => (x) => sum(pts.map(([a, y], i) => pts.reduce((s, [b], j) => (j === i ? s : (s * (x - b)) / (a - b)), y)));

export default {
  16.3: {
    title: 'How much can each step lose?', view: P, stretch: true,
    beats: [
      { say: '$A$ is a 10 by 10 matrix. Ten dimensions go in. The part that lies in the nullspace is lost: here 4. So the rank is 6.', move: 5 },
      { say: 'Apply $A$ once more. It works on the 6 that are left, and loses the part of them that lies in the nullspace. Here that is 3.', move: 5 },
      { say: 'What is left lies each time inside what was left before. So its share of the nullspace can only shrink. The losses never grow.', move: 3 },
      { say: 'Suppose $A^3 = 0$: after three steps nothing is left. Then the three losses add up to 10.', move: 5 },
      { say: 'How large can the rank be? The first loss should be small. But it is the largest of the three, and $3 + 3 + 3$ is only 9. One dimension would survive.', move: 6 },
      { say: 'So the first loss is at least 4, and the rank at most 6. After two steps at most 3 are left: what is still to be lost.', move: 4 },
      { say: 'It can be reached. Let $A$ push the basis vectors down chains, at most three long. Each step empties one more row of dots.', move: 6 },
      { say: 'Set the size $n$ and the power that is 0. The most survives when the losses are as equal as they can be.' },
    ],
    controls: [slider('n', '$n$', 4, 12, 1, 11), slider('k', 'power', 2, 6, 1, 4)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7); hud(g);
      if (k === 6) { const chain = [3, 3, 3, 1], X = (c) => 70 + 62 * c, Y = (r) => 66 + 58 * r, t = at(6) * 3; chain.forEach((l, c) => { for (let r = 3 - l; r < 3; r++) { const gone = clamp(t - (2 - r)); g.arrow([X(c), Y(r) + 11], [X(c), Y(r) + 45], { c: 'soft', w: 2, o: 1 - 0.7 * gone }); g.dot([X(c), Y(r)], { c: gone > 0.5 ? 'red' : 'green', r: 9, o: 1 - 0.6 * gone }); } g.tex('\\vec 0', [X(c), 240], { size: 15, c: 'soft' }); }); ['first step: 4', 'second step: 3', 'third step: 3'].forEach((s, i) => g.text(s, [284, Y(2 - i)], { size: 14, align: 'left', c: 'red', o: during(t - i, 0.3, 0.9) })); g.text('10 = 4 + 3 + 3', [200, 276], { size: 15, c: 'yellow', o: during(at(6), 0.8, 1) }); return; }
      const n = k === 7 ? v.n : 10, m = k === 7 ? v.k : 3, L = k === 4 ? [3, 3, 3] : k === 7 ? even(n, m) : [4, 3, 3], s = k === 0 ? at(0) : k === 1 ? 1 + at(1) : k === 2 ? 2 : k === 3 ? 2 + at(3) : k === 4 ? 3 * at(4) : m, dx = 320 / m, X = (i) => 24 + dx * i, u = 17, B = 238;
      for (let i = 0; i <= m; i++) { const left = n - sum(L.slice(0, i)), o = i ? during(s - i + 1, 0.5, 1) : k === 0 ? during(at(0), 0, 0.15) : 1, cut = i < m ? during(s - i, 0, 0.45) : 0; if (o <= 0) continue; for (let b = 0; b < left; b++) { const lost = b >= left - (L[i] ?? 0) && cut > 0; g.rect(X(i), B - u * (b + 1) + 1.5, 32, u - 3, { c: lost && cut > 0.4 ? 'red' : 'blue', w: 0, fill: 0.85, o: o * (lost ? 1 - 0.35 * cut : 1) }); }
        g.text(String(left), [X(i) + 16, B - u * left - 13], { size: 16, c: i === m && left ? 'red' : 'ink', o }); if (i) g.tex(i === 1 ? 'A' : `A^${i}`, [X(i) + 16, B + 16], { size: 15, c: 'soft', o }); if (i < m && L[i]) g.text(`−${L[i]}`, [X(i) + 32 + (dx - 32) / 2, B - u * (left - L[i] / 2)], { size: 15, c: 'red', o: cut }); }
      const foot = k === 2 ? '4 ≥ 3: the losses never grow' : k === 3 ? '4 + 3 + 3 = 10' : k === 4 ? '3 + 3 + 3 = 9: one is left' : k === 5 ? 'after one step at most 6, after two at most 3' : k === 7 ? `${n} = ${L.join(' + ')}: rank at most ${n - L[0]}` : ''; if (foot) g.text(foot, [200, 280], { size: 15, c: k === 4 ? 'red' : 'yellow', o: k === 7 ? end : during(at(k), 0.5, 1) });
    },
  },
  16.4: {
    title: 'Held from both sides', view: P, stretch: true,
    beats: [
      { say: '$A$ is known, and the 7 by 7 matrix $X$ is wanted, with $AX = 0$. Look at one column of $X$: $A$ sends it to $\\vec 0$. So every column lies in the nullspace of $A$.', move: 4 },
      { say: 'Let $A$ have rank 4. Its nullspace has dimension 3. Put a basis into the columns of $U$. Then $X = UC$: each column of $C$ says how to mix one column of $X$.', move: 5 },
      { say: '$C$ is free, 3 numbers for each of 7 columns. So the solutions of $AX = 0$ form a space of dimension 21.', move: 4 },
      { say: 'Now ask for $XB = 0$ as well. That speaks about the rows of $X$: each one is perpendicular to the columns of $B$. If $B$ has rank 5, the rows have 2 dimensions to live in.', move: 4 },
      { say: 'Put a basis of those rows into $W$. Now $X = UCW$. The columns are held from the left, the rows from the right.', move: 5 },
      { say: 'Only the middle is free: 3 times 2 makes 6 numbers. $U$ and $W$ lose nothing, so $X$ has the rank of $C$, at most 2.', move: 4 },
      { say: 'Set the two ranks. When is $X = 0$ the only answer?' },
    ],
    controls: [slider('a', 'rank of $A$', 0, 7, 1, 2), slider('b', 'rank of $B$', 0, 7, 1, 3)],
    draw(g, at, v) {
      const k = last(at, 7), end = at(6), a = k === 6 ? v.a : 4, b = k === 6 ? v.b : 5, c = 7 - a, d = 7 - b, u = 11, M = 118; hud(g);
      const block = (x, r, q, col, name, o, hot) => { if (o <= 0 || !r || !q) return; const y = M - (r * u) / 2; g.rect(x, y, q * u, r * u, { c: col, w: 1.8, fill: 0.16, o }); for (let i = 1; i < r; i++) g.line([[x, y + i * u], [x + q * u, y + i * u]], { c: col, w: 1, o: 0.3 * o }); for (let j = 1; j < q; j++) g.line([[x + j * u, y], [x + j * u, y + r * u]], { c: col, w: 1, o: 0.3 * o }); if (hot) hot(x, y); g.tex(name, [x + (q * u) / 2, M + 58], { size: 17, c: col, o }); };
      const two = k > 4 ? 1 : at(4), q = mix(7, d, two), w = Math.max(1, Math.round(q)), X0 = k === 0 ? 162 : 14, slide = k === 1 ? mix(162, 14, during(at(1), 0, 0.4)) : X0, more = k === 1 ? during(at(1), 0.35, 0.9) : 1;
      block(slide, 7, 7, 'yellow', 'X', k === 0 ? during(at(0), 0, 0.4) : 1, (x, y) => { if (k <= 2) g.rect(x + 2 * u, y, u, 7 * u, { c: 'green', w: 2, fill: 0.5, o: k === 0 ? during(at(0), 0.4, 0.8) : 1 }); if (k === 3) g.rect(x, y + 3 * u, 7 * u, u, { c: 'blue', w: 2, fill: 0.5, o: at(3) }); });
      if (k === 0) { g.tex('A\\vec x_3 = \\vec 0', [200, 34], { c: 'green', size: 18, o: during(at(0), 0.5, 1) }); return; }
      const xU = 116, xC = xU + c * u + 9, xW = xC + (k >= 4 ? w : 7) * u + 9, none = k === 6 && (!c || !d); g.tex('=', [103, M], { size: 18, o: more }); if (!none) { block(xU, 7, c, 'green', 'U', more); block(xC, c, k >= 4 ? w : 7, 'pink', 'C', more, (x, y) => { if (k <= 2) g.rect(x + 2 * u, y, u, c * u, { c: 'green', w: 2, fill: 0.5, o: more }); }); if (k >= 4) block(xW, d, 7, 'blue', 'W', during(two, 0.4, 1)); } else g.text('0', [xU + 14, M], { size: 24, c: 'red' });
      const line = k === 2 ? '3 · 7 = 21 free numbers' : k === 3 ? 'each row: 7 − 5 = 2 dimensions' : k === 5 ? '3 · 2 = 6 free numbers, rank at most 2' : k === 6 ? (none ? 'only X = 0' : `${c} · ${d} = ${c * d} free number${c * d === 1 ? '' : 's'}, rank at most ${Math.min(c, d)}`) : k === 1 ? 'nullspace of A: 7 − 4 = 3 dimensions' : 'columns held by U, rows held by W'; g.text(line, [200, 236], { size: 15, c: k === 3 ? 'blue' : none ? 'red' : 'yellow', o: k === 1 ? more : at(k) }); if (k === 6) g.text(`A leaves ${c} dimension${c === 1 ? '' : 's'}, B leaves ${d}`, [200, 264], { size: 14, c: 'soft', o: end });
    },
  },
  21.5: {
    title: 'The determinant that compares points', view: P, stretch: true,
    beats: [
      { say: 'Take four numbers, here 1, 2, 4 and 5, and write the rows $1, x, x^2, x^3$. Such a table appears whenever a polynomial has to pass through given points.', move: 5 },
      { say: 'What is its determinant? Set the last number free and call it $t$. Expanding along that row gives a polynomial of degree 3 in $t$.', move: 4 },
      { say: 'Let $t$ run. At $t = 1$ two rows are equal, so the determinant is 0. The same happens at 2 and at 4.', move: 7 },
      { say: 'A cubic with zeros at 1, 2 and 4 can only be $c\\,(t - 1)(t - 2)(t - 4)$. There is no room for anything else.', move: 4 },
      { say: 'And $c$, the number at $t^3$, is the determinant of the smaller table made from 1, 2, 4. The same argument again: $c = (4 - 1)(4 - 2) \\cdot (2 - 1) = 6$.', move: 4 },
      { say: 'So the determinant is the product of all differences, later minus earlier. With $t = 5$: $6 \\cdot 4 \\cdot 3 \\cdot 1 = 72$.', move: 4 },
      { say: 'It is 0 only when two of the points coincide. So through four points at different places there is always exactly one cubic, or something simpler.', move: 5 },
      { say: 'Move $t$. The sign flips each time it passes one of the other points.' },
    ],
    controls: [slider('t', '$t$', 0, 5.2, 0.1, 3)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), t = k === 0 ? 5 : k === 1 ? 5 : k === 2 ? mix(0.1, 4.6, at(2)) : k === 7 ? mix(5, v.t, end) : 5, f = (x) => 6 * (x - 1) * (x - 2) * (x - 4), free = k === 1 || k === 3 || k === 4, row = free ? ['1', 't', 't²', 't³'] : [1, t, t * t, t ** 3].map((x) => n1(x)), T = [1, 2, 4].map((x) => [1, x, x * x, x ** 3].map(String)); hud(g);
      const same = !free && [1, 2, 4].findIndex((x) => Math.abs(x - t) < 0.06); sheet(g, [...T, row], 18, 40, { w: 42, t: 32, size: 16, each: (i, j) => ({ o: k === 0 ? during(at(0), i / 5, i / 5 + 0.3) : 1, c: i === 3 ? 'yellow' : 'ink', fill: k === 4 && i < 3 && j < 3 ? 'pink' : i === 3 && k > 0 ? 'yellow' : same === i ? 'red' : undefined, deep: k === 4 && i < 3 ? 0.35 * at(4) : i === 3 ? 0.15 : 0.35 }) });
      if (k === 0) { g.text('x = 1', [230, 56], { size: 15, align: 'left', c: 'soft', o: during(at(0), 0.1, 0.3) }); g.text('x = 2', [230, 88], { size: 15, align: 'left', c: 'soft', o: during(at(0), 0.3, 0.5) }); g.text('x = 4', [230, 120], { size: 15, align: 'left', c: 'soft', o: during(at(0), 0.5, 0.7) }); g.text('x = 5', [230, 152], { size: 15, align: 'left', c: 'yellow', o: during(at(0), 0.7, 0.9) }); }
      else if (k === 6) { const pts = [[1, 1], [2, 3.2], [4, 1.6], [5, 3.6]], c = through4(pts); g.panel([212, 24, 176, 170], [0.2, 5.8, -0.4, 5], () => { g.axes({ step: 0 }); g.plot(c, 0.5, 5.4, { c: 'green', upto: during(at(6), 0.3, 1) }); pts.forEach((p, i) => g.dot(p, { c: 'yellow', o: during(at(6), i / 12, i / 12 + 0.15) })); }); }
      else { const show = k === 1 ? at(1) : 1; g.panel([212, 24, 176, 170], [-0.3, 5.5, -62, 92], () => { g.axes({ step: 0 }); g.plot(f, -0.2, 5.4, { c: 'blue', upto: k === 1 ? at(1) : k === 2 ? 1 : 1, o: k === 2 ? 0.35 : 1 }); if (k === 2) g.plot(f, -0.2, t, { c: 'blue' }); for (const z of [1, 2, 4]) { const o = k === 1 ? 0 : k === 2 ? (t >= z ? 1 : 0) : 1; g.dot([z, 0], { c: 'red', r: 5, o }); g.text(String(z), [z, 0], { size: 13, dy: z === 4 ? 16 : -14, dx: z === 4 ? 6 : 0, c: 'red', o }); } if (k !== 1 && !free) g.dot([t, f(t)], { c: 'yellow', r: 6, o: show }); }); }
      const foot = [null, '\\det = c\\,t^3 + \\dots', `\\det = ${n1(f(t))}`, 'c\\,(t - 1)(t - 2)(t - 4)', 'c = 3 \\cdot 2 \\cdot 1 = 6', '6\\,(5 - 1)(5 - 2)(5 - 4) = 72', '72 \\ne 0', `6\\,(t - 1)(t - 2)(t - 4) = ${n1(f(t))}`][k]; if (foot) g.tex(foot, [200, 236], { size: 18, c: k === 4 ? 'pink' : 'yellow', o: k === 2 ? 1 : at(k) }); if (k === 5) g.tex('(2 - 1)(4 - 1)(4 - 2)(5 - 1)(5 - 2)(5 - 4)', [200, 270], { size: 15, c: 'soft', o: at(5) });
    },
  },
  23.5: {
    title: 'Two shadows added', view: V,
    beats: [
      { say: 'Two lines through the origin. $P$ drops every point onto the first, $Q$ onto the second. Add the two shadows of $\\vec x$ and you have $(P + Q)\\vec x$.', move: 5 },
      { say: 'Turn $\\vec x$ once half round. The sum usually points another way than $\\vec x$. On two lines, the dashed ones, it doesn’t. Which are they?', move: 8 },
      { say: 'The first lies halfway between the two lines. Both shadows are equally long there, $\\cos\\frac\\theta2$ times $\\vec x$, and they lean to opposite sides.', move: 4 },
      { say: 'So what they lean sideways cancels. Along $\\vec x$ each gives $\\cos^2\\frac\\theta2$, together $2\\cos^2\\frac\\theta2 = 1 + \\cos\\theta$. An eigenvalue.', move: 4 },
      { say: 'The second lies halfway the other way round. The shadows are shorter, $\\sin\\frac\\theta2$, and they add up to $2\\sin^2\\frac\\theta2 = 1 - \\cos\\theta$.', move: 5 },
      { say: 'The two directions are perpendicular, as for every symmetric matrix. And the eigenvalues add up to 2: the trace of $P$ plus the trace of $Q$.', move: 4 },
      { say: 'Fold the lines together: 2 and 0, one projection counted twice. Open them to a right angle: 1 and 1, and the two shadows add up to $\\vec x$ itself.', move: 8 },
      { say: 'Set the angle between the lines and turn $\\vec x$. When does the sum lie on the line of $\\vec x$?' },
    ],
    controls: [slider('t', 'angle $\\theta$', 0, 90, 5, 60), slider('x', 'turn $\\vec x$', -90, 90, 2, 50)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), m = 18, th = k === 6 ? (at(6) < 0.5 ? mix(50, 0, during(at(6), 0, 0.45)) : mix(0, 90, during(at(6), 0.55, 1))) : k === 7 ? mix(90, v.t, end) : 50, f = k === 0 ? 100 : k === 1 ? mix(100, -80, at(1)) : k === 2 ? mix(-80, m, at(2)) : k === 3 ? m : k === 4 ? mix(m, m + 90, at(4)) : k === 5 ? m + 90 : k === 6 ? mix(m + 90, m, during(at(6), 0, 0.2)) : mix(m, v.x, end), R = 2, u = ray(m - th / 2), w = ray(m + th / 2), x = ray(f, R), p = by(dot(x, u), u), q = by(dot(x, w), w), s = add(p, q), c = Math.cos((th * Math.PI) / 180), first = k === 0 ? at(0) : 1;
      g.grid(undefined, { c: 'faint', o: 0.5 }); through(g, O, u, { c: 'blue', w: 2, o: 0.8 }); through(g, O, w, { c: 'pink', w: 2, o: 0.8 }); g.circle(O, R, { c: 'soft', w: 1, o: 0.7 });
      if (k >= 1) { g.poly(list(61, (i) => { const y = ray(6 * i, R); return add(by(dot(y, u), u), by(dot(y, w), w)); }), { c: 'yellow', fill: 0.05, w: 1.2, o: 0.5 * at(1) }); for (const d of [m, m + 90]) through(g, O, ray(d), { c: 'green', w: 1.6, dash: true, o: k === 1 ? during(at(1), 0.3, 0.6) : 0.9 }); }
      const drop = during(first, 0.15, 0.5), lay = during(first, 0.55, 1); g.line([x, p], { c: 'soft', w: 1.5, dash: true, o: drop }); g.line([x, q], { c: 'soft', w: 1.5, dash: true, o: drop }); g.arrow(O, s, { c: 'yellow', w: 6, upto: lay }); g.arrow(O, x, { c: 'ink', w: 3, upto: during(first, 0, 0.2) }); g.arrow(O, p, { c: 'blue', w: 4, o: drop }); g.arrow(O, q, { c: 'pink', w: 4, o: drop }); g.line([p, s], { c: 'soft', w: 1.2, o: 0.7 * lay }); g.line([q, s], { c: 'soft', w: 1.2, o: 0.7 * lay });
      const side = [-x[1], x[0]], lab = by(1 / R, side), away = dot(sub(s, x), x) < 0 ? 1 : -1; if (k !== 6) g.dot(add(x, by(0.38 * away, lab)), { c: 'back', r: 9, o: during(first, 0.1, 0.3) }); if (k !== 6) g.tex('\\vec x', add(x, by(0.38 * away, lab)), { c: 'ink', size: 16, o: during(first, 0.1, 0.3) });
      if (k === 3) { const foot = by(dot(p, x) / (R * R), x); g.line([p, foot], { c: 'red', w: 4, o: at(3) }); g.line([q, foot], { c: 'red', w: 4, o: at(3) }); g.dot(foot, { c: 'green', r: 5, o: at(3) }); }
      if (k === 5) { const a = by(0.4, ray(m)), b = by(0.4, ray(m + 90)); g.line([a, add(a, b), b], { c: 'green', w: 2.5, o: at(5) }); }
      const T = [null, null, '|P\\vec x| = |Q\\vec x| = \\cos\\tfrac{\\theta}{2}\\,|\\vec x|', `(P + Q)\\vec x = (1 + \\cos\\theta)\\,\\vec x = ${n2(1 + c)}\\,\\vec x`, `(P + Q)\\vec x = (1 - \\cos\\theta)\\,\\vec x = ${n2(1 - c)}\\,\\vec x`, `${n2(1 + c)} + ${n2(1 - c)} = 2`][k]; if (T) note(g, T, 14, 278, k === 2 ? 220 : k === 5 ? 150 : 270, { size: 15, c: 'yellow', o: at(k) }); if (k >= 6) note(g, `\\theta = ${Math.round(th)}^\\circ:\\ \\ ${n2(1 + c)} \\text{ and } ${n2(1 - c)}`, 14, 278, 200, { size: 15, c: 'yellow', o: k === 6 ? during(at(6), 0, 0.2) : 1 });
    },
  },
  26.3: {
    title: 'Cut a row, and the eigenvalues interlace', orbit: true, view: P, stretch: true,
    beats: [
      { say: 'A symmetric 3 by 3 matrix. Its eigenvalues mark three places on a line: 1, 4 and 9.', move: 4 },
      { say: 'Delete the last row and the last column. The rest is symmetric too, with two eigenvalues of its own. Where do they lie?', move: 4 },
      { say: 'One in each gap. That always happens, at any size: old and new eigenvalues take turns. Why?', move: 4 },
      { say: 'On unit vectors, $\\vec x \\cdot A\\vec x$ takes all values from 1 to 9. The small matrix gives the same values, but only where the last entry is 0: on the equator. So its values lie inside.', move: 5 },
      { say: 'That settles the outer ends. Now the middle. The eigenvectors for 4 and 9 span a plane. On its circle every value is at least 4.', move: 5 },
      { say: 'Two planes in space always share a line, so this circle meets the equator. There the value is at least 4. So the larger new eigenvalue can’t lie below 4.', move: 4 },
      { say: 'The plane of 1 and 4 meets the equator too, so the smaller one can’t lie above 4. One condition can move an eigenvalue by one place in the list, no further.', move: 5 },
      { say: 'Turn the axes of the matrix. The new eigenvalues wander, but never leave their gaps.' },
    ],
    controls: [slider('t', 'turn', 0, 360, 2, 340)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), { Q, A, mu } = turned(k === 7 ? mix(230, v.t, end) : 230), X = (l) => 32 + 35 * l, Y = 236, cut = k === 0 ? 0 : k === 1 ? at(1) : 1, f = (x) => dot3(x, A.map((r) => dot3(r, x))), ball = k >= 3; hud(g);
      sheet(g, A.map((r) => r.map(n1)), ball ? 14 : 126, 42, { w: 48, t: 34, size: 16, o: k === 0 ? during(at(0), 0, 0.5) : 1, each: (i, j) => (i === 2 || j === 2 ? { o: 1 - 0.78 * cut, c: cut > 0.5 ? 'red' : 'ink' } : { fill: cut > 0 ? 'pink' : undefined, deep: 0.28 * cut }) });
      g.line([[X(0), Y], [X(10), Y]], { c: 'soft', w: 2 }); [1, 4, 9].forEach((l, i) => { const o = k === 0 ? during(at(0), 0.45 + 0.12 * i, 0.65 + 0.12 * i) : 1; g.dot([X(l), Y], { c: 'blue', r: 7, o }); g.text(String(l), [X(l), Y + 22], { size: 16, c: 'blue', o }); });
      if (k >= 2) { const o = at(2); mu.forEach((l) => { const y = mix(Y - 60, Y, k === 2 ? o : 1); g.dot([X(l), y], { c: 'pink', r: 6, o }); g.text(n1(l), [X(l), Y + 22], { size: 14, c: 'pink', o: [1, 4, 9].some((e) => Math.abs(e - l) < 0.65) ? 0 : o }); }); }
      const bar = (a, b, y, c, o, s) => { g.rect(X(a), y - 4, X(b) - X(a), 8, { c, w: 0, fill: 0.75, o }); if (s) g.text(s, [X(b) + 8, y], { size: 12, align: 'left', c, o }); };
      if (ball) {
        const lo = unit3(cross3(Q[0], [0, 0, 1])), hi = unit3(cross3(Q[2], [0, 0, 1])), o3 = k === 3 ? at(3) : 1; g.panel([214, 8, 176, 158], [-1.3, 1.3, -1.17, 1.17], () => { const s = space(g, 25, 0.38, v), ring = (a, b, o) => { const P = list(61, (i) => a.map((x, j) => x * Math.cos((i * Math.PI) / 30) + b[j] * Math.sin((i * Math.PI) / 30))); s.poly(P.slice(0, 60), { c: o.c, w: 0, fill: 0.2, o: o.upto ?? 1 }); s.line(P, o); }; g.circle([0, 0], 1, { c: 'soft', w: 1.5, fill: 0.05, o: o3 }); ring([1, 0, 0], [0, 1, 0], { c: 'pink', w: 3, upto: k === 3 ? during(at(3), 0.4, 1) : 1 }); if (k === 4 || k === 5) ring(Q[1], Q[2], { c: 'green', w: 3, upto: k === 4 ? at(4) : 1 }); if (k === 5) { s.line([lo.map((x) => -x), lo], { c: 'yellow', w: 2, dash: true, o: at(5) }); s.dot(lo, { c: 'yellow', r: 6, o: at(5) }); s.dot(lo.map((x) => -x), { c: 'yellow', r: 6, o: at(5) }); } if (k === 6) { ring(Q[0], Q[1], { c: 'red', w: 3, upto: during(at(6), 0, 0.6) }); s.line([hi.map((x) => -x), hi], { c: 'yellow', w: 2, dash: true, o: during(at(6), 0.5, 1) }); s.dot(hi, { c: 'yellow', r: 6, o: during(at(6), 0.5, 1) }); s.dot(hi.map((x) => -x), { c: 'yellow', r: 6, o: during(at(6), 0.5, 1) }); } s.done(); }, false);
        if (k === 3) bar(1, 9, 190, 'soft', during(at(3), 0, 0.4)); if (k < 7) bar(mu[0], mu[1], 208, 'pink', k === 3 ? during(at(3), 0.6, 1) : 1); if (k === 4 || k === 5) bar(4, 9, 190, 'green', at(4)); if (k === 6) bar(1, 4, 190, 'red', during(at(6), 0, 0.6)); if (k === 5) g.line([[X(f(lo)), 182], [X(f(lo)), 216]], { c: 'yellow', w: 3, o: at(5) }); if (k === 6) g.line([[X(f(hi)), 182], [X(f(hi)), 216]], { c: 'yellow', w: 3, o: during(at(6), 0.5, 1) });
      }
      const foot = [null, null, '1 ≤ new ≤ 4 ≤ new ≤ 9', 'grey: the whole ball. pink: the equator', 'green: the plane of 4 and 9', 'yellow: on both circles', 'red: the plane of 1 and 4', `${n1(mu[0])} lies in [1, 4], ${n1(mu[1])} in [4, 9]`][k]; if (foot) g.text(foot, [200, 284], { size: 14, c: 'yellow', o: k === 7 ? end : at(k) });
    },
  },
  29.7: {
    title: 'A small change moves every stretch a little', view: V,
    beats: [
      { say: '$A$ sends the unit circle to this ellipse. Its half-axes are the singular values, 2.6 and 1.2.', move: 4 },
      { say: 'Add a small matrix $E$. Its largest stretch is 0.5, so every point of the ellipse is moved by at most 0.5.', move: 5 },
      { say: 'So nothing can get longer than $2.6 + 0.5$, and nothing shorter than $1.2 - 0.5$. The new ellipse has to stay between these two circles.', move: 5 },
      { say: 'And the singular values in the middle, in higher dimensions? Read $\\sigma_2$ as a distance: from $A$ to the nearest matrix of rank 1. That is what Eckart and Young proved.', move: 4 },
      { say: 'Adding $E$ is a step of length at most $e$. Such a step can’t change a distance by more than $e$. So $\\sigma_2$ moves by at most $e$ as well.', move: 7 },
      { say: 'The same for each rank. With singular values 9, 4, 1 and a change of size 2, the second lies between 2 and 6 afterwards.', move: 5 },
      { say: 'Eigenvalues give no such promise. Here a change of 0.001 moves them from 0 to 1 and $-1$. The singular values hardly notice.', move: 4 },
      { say: 'Set the size of the change and turn it. How large must it be before the ellipse can become flat?' },
    ],
    controls: [slider('e', 'size of $E$', 0, 1.2, 0.05, 0.8), slider('a', 'turn of $E$', 0, 360, 5, 150)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7), big = 2.6, small = 1.2, A = mm(rot(22), [big, 0, 0, small]);
      if (k <= 2 || k === 7) {
        const e = k === 7 ? mix(0.5, v.e, end) : 0.5, a = k === 1 ? 40 + 80 * at(1) : k === 2 ? 120 + 200 * at(2) : k === 7 ? mix(320, v.a, end) : 40, t = k === 0 ? 0 : k === 1 ? at(1) : 1, E = by(e * t, ray(0)), R = rot(a), B = A.map((x, i) => x + E[0] * R[i]), f = (x) => ap(A, x), h = (x) => ap(B, x); g.view(V.map((x) => 1.25 * x)); g.grid(undefined, { c: 'faint', o: 0.5 });
        const S = [Math.hypot(B[0] + B[3], B[2] - B[1]), Math.hypot(B[0] - B[3], B[1] + B[2])], s1 = (S[0] + S[1]) / 2, s2 = Math.abs(S[0] - S[1]) / 2; if (k === 0) g.circle(O, 1, { c: 'soft', w: 1.5 });
        if (k >= 2) { g.circle(O, big + e, { c: 'pink', w: 2, o: k === 2 ? at(2) : 1 }); if (small > e) g.circle(O, small - e, { c: 'pink', w: 2, fill: 0.12, o: k === 2 ? at(2) : 1 }); }
        g.poly(list(73, (i) => (k === 0 ? mix(ray(5 * i), f(ray(5 * i)), at(0)) : f(ray(5 * i)))), { c: 'blue', fill: 0.08, w: 2.5 }); if (k > 0) { g.poly(list(73, (i) => h(ray(5 * i))), { c: 'yellow', fill: 0.06, w: 2.5, o: t }); for (let i = 0; i < 12; i++) g.arrow(f(ray(30 * i)), h(ray(30 * i)), { c: 'green', w: 2.5, o: k === 2 ? 0.6 : 1 }); }
        if (k === 0) { g.arrow(O, by(big, ray(22)), { c: 'blue', w: 3, o: during(at(0), 0.6, 1) }); g.arrow(O, by(small, ray(112)), { c: 'blue', w: 3, o: during(at(0), 0.6, 1) }); note(g, '\\sigma_1 = 2.6,\\ \\ \\sigma_2 = 1.2', 14, 278, 150, { size: 15, c: 'blue', o: during(at(0), 0.6, 1) }); } else note(g, `\\sigma_1 = ${n2(s1)},\\ \\ \\sigma_2 = ${n2(s2)}`, 14, 278, 172, { size: 15, c: 'yellow', o: k === 1 ? during(at(1), 0.4, 1) : 1 }); return;
      }
      if (k === 3 || k === 4) {
        const c = (x) => -1.9 + 0.13 * (x + 0.8) ** 2, C = list(121, (i) => [-5 + i / 12, c(-5 + i / 12)]), near = (p) => C.reduce((b, q) => (len(sub(p, q)) < len(sub(p, b)) ? q : b)), A0 = [0.2, 1.1], e = 0.9, w = at(4), B = add(A0, ray(-90 + 360 * w, e * during(w, 0, 0.2))), o = k === 3 ? at(3) : 1, Z = near(A0); g.line(C, { c: 'green', w: 4, upto: k === 3 ? during(at(3), 0, 0.5) : 1 }); g.text('all matrices of rank 1', [-2.3, -2.5], { size: 14, c: 'green', o }); g.line([A0, Z], { c: 'blue', w: 2.5, dash: k === 4, o: k === 3 ? during(at(3), 0.5, 1) : 0.6 }); g.dot(A0, { c: 'blue', r: 6 }); g.tex('A', A0, { c: 'blue', dx: k === 4 ? -13 : 0, dy: k === 4 ? -8 : -16 }); if (k === 3) g.tex('\\sigma_2', mix(A0, Z, 0.5), { c: 'blue', dx: 16, o: during(at(3), 0.6, 1) });
        if (k === 4) { const z = near(B); g.circle(A0, e, { c: 'soft', w: 1.5, o: during(w, 0, 0.2) }); g.line([B, z], { c: 'yellow', w: 3 }); g.dot(B, { c: 'yellow', r: 6 }); g.tex('A + E', B, { c: 'yellow', dx: 34 * Math.cos(Math.PI * w), dy: -4 - 14 * Math.sin(Math.PI * w) }); note(g, `\\text{distance } ${n2(len(sub(B, z)))},\\ \\text{ before } ${n2(len(sub(A0, Z)))},\\ \\ e = 0.90`, 14, 278, 270, { size: 14, c: 'yellow', o: during(w, 0, 0.3) }); } return;
      }
      hud(g); if (k === 5) { [9, 4, 1].forEach((s, i) => { const x = 90 + 95 * i, y = (t) => 250 - 19 * t, o = during(at(5), 0.4 + 0.1 * i, 0.7 + 0.1 * i), lo = Math.max(0, s - 2); g.rect(x, y(s), 40, 19 * s * during(at(5), 0, 0.3), { c: 'blue', w: 0, fill: 0.85 }); g.rect(x - 8, y(s + 2), 56, 19 * (s + 2 - lo), { c: 'pink', w: 1.5, fill: 0.25, o }); g.text(`${lo} to ${s + 2}`, [x + 20, y(s + 2) - 12], { size: 14, c: 'pink', o }); g.tex(`\\sigma_${i + 1} = ${s}`, [x + 20, 268], { size: 15, c: 'blue' }); }); g.line([[60, 250], [350, 250]], { c: 'soft', w: 1.5 }); return; }
      const o = during(at(6), 0.4, 1); g.tex('\\begin{bmatrix}0 & 1000\\\\ 0 & 0\\end{bmatrix}', [105, 90], { size: 18, c: 'blue' }); g.arrow([182, 90], [214, 90], { c: 'soft', w: 3, upto: during(at(6), 0.2, 0.5) }); g.tex('\\begin{bmatrix}0 & 1000\\\\ 0.001 & 0\\end{bmatrix}', [306, 90], { size: 18, c: 'yellow', o }); g.text('eigenvalues 0, 0', [105, 160], { size: 15, c: 'red' }); g.text('eigenvalues 1, −1', [306, 160], { size: 15, c: 'red', o }); g.text('singular values 1000, 0', [105, 196], { size: 15, c: 'green' }); g.text('singular values 1000, 0.001', [298, 196], { size: 14, c: 'green', o }); g.text('the change is 0.001', [200, 246], { size: 15, c: 'soft', o });
    },
  },
  37.8: {
    title: 'When the unknown is a matrix', view: P, stretch: true,
    beats: [
      { say: 'An equation between matrices: $AX + XB = 0$. The 3 by 3 matrices $A$ and $B$ are known, $X$ is not. Which $X$ solve it?', move: 4 },
      { say: 'The left side is linear in $X$. So this is an old question in new clothes: a linear map on the nine entries of $X$, and its nullspace.', move: 4 },
      { say: 'Look for eigenvectors of this map. Try a column times a row: $X = \\vec v\\,\\vec w^{\\mathsf T}$, with $A\\vec v = \\lambda\\vec v$ and $\\vec w^{\\mathsf T}B = \\mu\\vec w^{\\mathsf T}$.', move: 4 },
      { say: '$A$ meets only the column and gives $\\lambda$. $B$ meets only the row and gives $\\mu$. So $AX + XB = (\\lambda + \\mu)X$: an eigenvector, though it is a matrix.', move: 5 },
      { say: 'Three columns from $A$, three rows from $B$: nine products, a basis of all 3 by 3 matrices. Write the sums $\\lambda + \\mu$ into a table.', move: 5 },
      { say: 'The solutions belong to the zeros: 1 with $-1$, and 2 with $-2$. Two zeros, so the solutions form a space of dimension 2.', move: 4 },
      { say: 'Shift $B$ a little, and no sum is 0. Then the map can be undone: $AX + XB = C$ has exactly one solution for each $C$.', move: 5 },
      { say: 'Move one eigenvalue of each. How many zeros can you make at once?' },
    ],
    controls: [slider('a', 'third eigenvalue of $A$', -3, 5, 1, 2), slider('b', 'third eigenvalue of $B$', -5, 3, 1, 3)],
    draw(g, at, v) {
      const k = last(at, 8), end = at(7); hud(g);
      if (k === 0) { const box = (x, s, c, o) => { g.rect(x, 90, 54, 54, { c, w: 2, fill: 0.2, o }); g.tex(s, [x + 27, 117], { size: 20, c, o }); }; const o = (i) => during(at(0), i / 6, i / 6 + 0.3); box(26, 'A', 'blue', o(0)); box(86, 'X', 'yellow', o(1)); g.tex('+', [161, 117], { size: 22, o: o(1) }); box(182, 'X', 'yellow', o(2)); box(242, 'B', 'pink', o(2)); g.tex('=\\ 0', [330, 117], { size: 22, o: o(3) }); g.text('which X?', [200, 200], { size: 16, c: 'yellow', o: o(4) }); return; }
      if (k === 1) { list(9).forEach((i) => { const t = during(at(1), 0.05 + 0.04 * i, 0.4 + 0.04 * i), a = [46 + 34 * (i % 3), 100 + 34 * Math.floor(i / 3)], b = [212, 40 + 24 * i], p = mix(a, b, t); g.rect(p[0], p[1], 28, 20, { c: 'yellow', w: 1.5, fill: 0.25 }); g.tex(`x_{${Math.floor(i / 3) + 1}${(i % 3) + 1}}`, [p[0] + 14, p[1] + 10], { size: 13, c: 'yellow' }); }); g.arrow([256, 146], [312, 146], { c: 'green', w: 4, upto: during(at(1), 0.6, 1) }); g.text('AX + XB', [336, 120], { size: 15, c: 'green', o: during(at(1), 0.7, 1) }); g.text('9 numbers', [350, 146], { size: 14, c: 'soft', o: during(at(1), 0.7, 1) }); return; }
      if (k === 2 || k === 3) { const t = at(k), n = k === 2 ? t : 1, x = 170; g.rect(x - 34, 84, 22, 84, { c: 'blue', w: 2, fill: 0.35, o: during(n, 0, 0.3) }); g.rect(x, 52, 84, 22, { c: 'pink', w: 2, fill: 0.35, o: during(n, 0.2, 0.5) }); g.tex('\\vec v', [x - 50, 126], { size: 18, c: 'blue', o: during(n, 0, 0.3) }); g.tex('\\vec w^{\\mathsf T}', [x + 104, 62], { size: 18, c: 'pink', o: during(n, 0.2, 0.5) }); list(9).forEach((i) => g.rect(x + 28 * (i % 3), 84 + 28 * Math.floor(i / 3), 28, 28, { c: 'yellow', w: 1.2, fill: 0.25, o: during(n, 0.45 + i / 25, 0.65 + i / 25) })); g.tex('X', [x + 42, 126], { size: 20, c: 'yellow', o: during(n, 0.8, 1) });
        if (k === 3) { g.arrow([62, 126], [102, 126], { c: 'blue', w: 4, upto: during(t, 0, 0.3) }); g.tex('A', [48, 126], { size: 18, c: 'blue', o: during(t, 0, 0.3) }); g.arrow([344, 62], [302, 62], { c: 'pink', w: 4, upto: during(t, 0.3, 0.6) }); g.tex('B', [360, 62], { size: 18, c: 'pink', o: during(t, 0.3, 0.6) }); g.tex('AX = \\lambda X', [90, 206], { size: 17, c: 'blue', o: during(t, 0.1, 0.4) }); g.tex('XB = \\mu X', [300, 206], { size: 17, c: 'pink', o: during(t, 0.4, 0.7) }); g.tex('AX + XB = (\\lambda + \\mu)X', [200, 250], { size: 19, c: 'yellow', o: during(t, 0.7, 1) }); } else { g.tex('A\\vec v = \\lambda\\vec v', [90, 220], { size: 17, c: 'blue', o: during(t, 0.6, 1) }); g.tex('\\vec w^{\\mathsf T}B = \\mu\\vec w^{\\mathsf T}', [300, 220], { size: 17, c: 'pink', o: during(t, 0.6, 1) }); } return; }
      const a = k === 7 ? [1, 2, v.a] : [1, 2, 5], sh = k === 6 ? 0.5 * at(6) : 0, b = k === 7 ? [-1, -2, v.b] : [-1 + sh, -2 + sh, 3 + sh], zero = (i, j) => Math.abs(a[i] + b[j]) < 0.02, x = 130, y = 74, w = 62, t = 42, count = list(9).filter((i) => zero(Math.floor(i / 3), i % 3)).length;
      sheet(g, a.map((p) => b.map((q) => minus(n1(p + q)))), x, y, { w, t, size: 19, each: (i, j) => ({ o: k === 4 ? during(at(4), 0.2 + (3 * i + j) / 14, 0.4 + (3 * i + j) / 14) : 1, c: zero(i, j) && k !== 4 ? 'back' : 'ink', fill: zero(i, j) && k !== 4 ? 'yellow' : 'soft', deep: zero(i, j) && k !== 4 ? (k === 5 ? at(5) : 1) : 0.12 }) });
      a.forEach((p, i) => g.text(minus(p), [104, y + t * i + t / 2], { size: 18, c: 'blue' })); b.forEach((q, j) => g.text(minus(n1(q)), [x + w * j + w / 2, 54], { size: 18, c: 'pink' })); g.tex('\\lambda', [68, y + 1.5 * t], { size: 20, c: 'blue' }); g.tex('\\mu', [x + 1.5 * w, 26], { size: 20, c: 'pink' }); if (k === 4) g.tex('\\lambda + \\mu', [x + 1.5 * w, 226], { size: 18, c: 'soft', o: at(4) });
      if (k === 5) g.text('two zeros: dimension 2', [x + 1.5 * w, 236], { size: 16, c: 'yellow', o: at(5) }); if (k === 6) g.text('no zero: one solution for every C', [x + 1.5 * w, 236], { size: 16, c: 'green', o: during(at(6), 0.6, 1) }); if (k === 7) g.text(count ? `${count} zero${count > 1 ? 's' : ''}: the solutions have dimension ${count}` : 'no zero: only X = 0', [200, 236], { size: 16, c: 'yellow', o: end });
    },
  },
};
