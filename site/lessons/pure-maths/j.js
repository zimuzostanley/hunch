// Lessons that go with chapters 36 to 41.
import { PIX, box, clamp, during, fix, int, link, mix, mod, plate, polar, range, show, steps, tour, turn } from './lib.js';

/** The six motions of a triangle: k turns by 120 degrees, after a flip if f is 1. (k, f)(l, h) means: second one first. */
const times = ([k, f], [l, h]) => [mod(k + (f ? -l : l), 3), f ^ h], same = (a, b) => a[0] === b[0] && a[1] === b[1], SIX = [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]];
const WORD = ([k, f]) => (k === 0 && !f ? 'e' : `${k ? (k === 2 ? 'r^2' : 'r') : ''}${f ? 's' : ''}`), HUE = ['blue', 'yellow', 'green'];
/** Where corner i sits after a motion; corners at 90, 210 and 330 degrees, the flip exchanges 210 and 330. */
const placeOf = ([k, f], i) => mod((f ? -i : i) + k, 3);
const triangle = (g, c, R, m, { o = 1, w = 2, col = 'soft', turnBy = 0, squash = 1 } = {}) => { const P = (j) => { const q = polar([0, 0], R, 90 + 120 * j + turnBy); return [c[0] + q[0] * squash, c[1] + q[1]]; }; g.poly([0, 1, 2].map(P), { c: col, w, fill: 0.12, o }); [0, 1, 2].forEach((i) => g.dot(P(placeOf(m, i)), { c: HUE[i], r: Math.max(4, R / 7), o })); };
/** The pieces of a set of motions, as cosets. */
const cosets = (H, left) => { const out = []; for (const x of SIX) if (!out.some((K) => K.some((y) => same(x, y)))) out.push(H.map((h) => (left ? times(x, h) : times(h, x)))); return out; };
const chain = (g, list, x, y, dy, { o = 1, upto = 1, c = 'soft', w = 230, down = true, size = 15 } = {}) => list.forEach(([s, col], i) => { const t = o * turn(upto, i, list.length, 0.35); box(g, s, [x, y + dy * i], { w, t: 30, size, c: col ?? c, o: t, tex: true }); if (i) g.arrow(down ? [x, y + dy * i - dy + 16] : [x, y + dy * i - 16], down ? [x, y + dy * i - 16] : [x, y + dy * i - dy + 16], { c: 'soft', w: 2, o: t }); });

export default {
  36: {
    title: 'When may you cancel?', ...PIX,
    beats: [
      { say: 'Count on a clock with twelve hours. Multiply every hour by $5$: the arrows go from the inner to the outer ring. Each outer hour is hit exactly once.' },
      { say: 'Multiply by $4$ instead. Several hours land on the same one, and most outer hours are never hit.' },
      { say: 'So $4 \\cdot 1 = 4 \\cdot 4$ on this clock, but $1$ isn’t $4$. “Cancel the $4$” would be a false step here.' },
      { say: 'The reason is $4 \\cdot 3 = 0$, although neither factor is $0$. Cancelling $4$ from $4a = 4b$ needs: from $4(a - b) = 0$ follows $a - b = 0$. That fails.' },
      { say: 'With $5$ it works, because $5$ has a partner: $5 \\cdot 5 = 25 = 1$. Multiply by the partner and the $5$ is gone. Cancelling is short for multiplying by an inverse.' },
      { say: 'Choose the factor. For which ones is every outer hour hit once? Compare them with the factors that share a divisor with $12$.' },
    ],
    controls: [{ id: 'k', label: 'factor', min: 1, max: 11, step: 1, value: 3 }],
    draw(g, at, v) {
      const end = at(5) > 0, five = show(at, 4, 5), k = end ? steps(at(5), [7, 8, 10, v.k], v.k) : at(1) > 0.5 && !five ? 4 : 5, C = [150, 150], a = 74, b = 122, P = (i, r) => polar(C, r, 90 - 30 * i), hit = range(0, 11).map((j) => range(0, 11).filter((i) => (i * k) % 12 === j).length), prog = end ? 1 : at(1) > 0 ? (at(1) < 0.5 ? 1 - 2 * at(1) : five ? 1 : 2 * at(1) - 1) : at(0), ok = hit.every((h) => h === 1);
      const lit = end ? null : at(3) > 0 && !five ? [0, 3] : at(2) > 0 && !five ? [1, 4] : null; range(0, 11).forEach((i) => { const j = (i * k) % 12, on = lit ? lit.includes(i) : true, t = turn(prog, i, 12, 0.3); link(g, P(i, a), P(j, b), 11, { c: lit && on ? 'red' : ok ? 'green' : 'yellow', w: lit && on ? 3 : 1.8, upto: t, o: t * (on ? 1 : 0.15) }); });
      range(0, 11).forEach((i) => { const p = P(i, a), q = P(i, b), n = prog > 0.95 ? hit[i] : 1; g.dot(p, { c: 'back', r: 10 }); g.text(String(i), p, { size: 12, c: 'soft' }); g.dot(q, { c: 'back', r: 11 }); g.circle(q, 11, { c: n === 0 ? 'soft' : n > 1 ? 'red' : 'green', w: 1.8, o: n ? 1 : 0.4 }); g.text(String(i), q, { size: 12, o: n ? 1 : 0.4 }); });
      g.text(`times ${k}`, [336, 40], { size: 17 }); const c = show(at, 2, 3), d = show(at, 3, 4); g.text('4 · 1 = 4', [336, 110], { size: 15, c: 'red', o: c }); g.text('4 · 4 = 16 = 4', [336, 134], { size: 15, c: 'red', o: c * during(at(2), 0.4, 0.8) }); g.text('4 · 3 = 12 = 0', [336, 120], { size: 15, c: 'red', o: d });
      if (five) { g.text('5 · 5 = 25 = 1', [336, 90], { size: 15, c: 'green', o: five }); const s = during(at(4), 0.3, 1), i = 7, j = 11, t = s * 2, p = t < 1 ? mix(P(i, a), P(j, b), t) : mix(P(j, a), P(i, b), t - 1); g.dot(p, { c: 'ink', r: 8, o: five * during(at(4), 0.25, 0.3) * (1 - during(at(4), 0.97, 1)) }); g.text('7 → 11 → 7', [336, 130], { size: 15, o: five * during(at(4), 0.5, 1) }); }
      if (end) { const G = (x, y) => (y ? G(y, x % y) : x), q = G(k, 12); g.text(ok ? 'may be cancelled' : 'not cancellable', [336, 90], { size: 14, c: ok ? 'green' : 'red' }); g.text(q === 1 ? 'no common divisor' : `${q} divides both`, [336, 114], { size: 13, c: 'soft' }); }
    },
  },
  36.1: {
    title: 'Which side do you multiply on?', ...PIX,
    beats: [
      { say: 'A triangle with marked corners. Flip it, then turn it by a third. Beside it: first turn, then flip. The two end differently, so in this group $rs \\ne sr$.' },
      { say: 'Now solve $axb = c$ in a group. The unknown is wrapped: $a$ stands on its left and $b$ on its right. Here both sides of the equation are shown as rows.' },
      { say: 'Multiply both sides by $a^{-1}$ on the left. There it meets $a$, and the two vanish. On the other side it just stands in front of $c$.' },
      { say: 'Multiply by $b^{-1}$ on the right, on both sides. The unknown is free: $x = a^{-1}cb^{-1}$. The order of the three letters matters.' },
      { say: 'What if you put $a^{-1}$ on the right? Between it and $a$ stand $x$ and $b$. Nothing cancels, because no letter may walk past its neighbour.' },
      { say: 'The same picture gives $(ab)^{-1} = b^{-1}a^{-1}$. Shoes over socks: what went on last comes off first.' },
      { say: 'Choose a number of turns. Left: flip first, then turn. Right: turn first, then flip. For which numbers do they agree?' },
    ],
    controls: [{ id: 'k', label: 'turns', min: 0, max: 6, step: 1, value: 2 }],
    draw(g, at, v) {
      const end = at(6) > 0, tri = end ? 1 : 1 - at(1); if (tri > 0) {
        const k = end ? v.k : 1, t = end ? at(6) : at(0), h1 = during(t, 0, 0.45), h2 = during(t, 0.5, 1), sq = (h) => Math.abs(Math.cos(Math.PI * h)) || 0.02, s = [0, 1], r = (n) => [mod(n, 3), 0];
        triangle(g, [110, 140], 62, h1 < 0.5 ? [0, 0] : s, { o: tri, squash: h1 < 1 ? sq(h1) : 1, turnBy: 120 * k * h2, col: 'soft' }); triangle(g, [290, 140], 62, h2 < 0.5 ? r(k) : times(s, r(k)), { o: tri, squash: h2 < 1 ? sq(h2) : 1, turnBy: h2 === 0 ? 120 * k * (h1 - 1) : 0, col: 'soft' });
        g.text(end ? `flip, then ${k} turn${k === 1 ? '' : 's'}` : 'flip, then turn', [110, 244], { size: 14, c: 'soft', o: tri }); g.text(end ? `${k} turn${k === 1 ? '' : 's'}, then flip` : 'turn, then flip', [290, 244], { size: 14, c: 'soft', o: tri }); const eq = same(times(r(k), s), times(s, r(k))); g.text(eq ? 'same result' : 'different results', [200, 280], { size: 15, c: eq ? 'green' : 'red', o: tri * during(t, 0.9, 1) }); }
      const row = end ? 0 : at(1); if (row) { const last = at(5), wrong = show(at, 4, 5), L = during(at(2), 0, 0.4), Lx = during(at(2), 0.55, 0.9), Q = during(at(3), 0, 0.4), Qx = during(at(3), 0.55, 0.9), tile = (s, x, y, c, o) => { g.rect(x - 21, y - 19, 42, 38, { c, w: 2, fill: 0.2, o }); g.tex(s, [x, y], { size: 17, o }); }, o = row * (1 - Math.max(wrong, last)), y = 120;
        const seen = (i) => turn(row, i, 5); tile('a', 90, y, 'blue', o * seen(0) * (1 - Lx)); tile('x', 138, y, 'yellow', o * seen(1)); tile('b', 186, y, 'pink', o * seen(2) * (1 - Qx)); g.tex('=', [224, y], { size: 20, o: o * seen(3) }); tile('c', 312, y, 'soft', o * seen(4)); const drop = (t) => y - 70 * (1 - t); tile('a^{-1}', 42, drop(L), 'blue', o * L * (1 - Lx)); tile('a^{-1}', 264, drop(L), 'blue', o * L); tile('b^{-1}', 234, y + 70 - 70 * Q * 0 - 70 * Q, 'pink', o * Q * (1 - Qx) * 0); tile('b^{-1}', 360, y + 70 * (1 - Q), 'pink', o * Q); if (Q > 0 && Qx < 1) tile('b^{-1}', 186, y + 46, 'pink', o * Q * (1 - Qx)); g.tex('x = a^{-1} c\\, b^{-1}', [200, 220], { size: 22, c: 'green', o: o * during(at(3), 0.8, 1) });
        if (wrong) { ['a', 'x', 'b', 'a^{-1}'].forEach((s, i) => tile(s, 116 + 56 * i, y, ['blue', 'yellow', 'pink', 'blue'][i], wrong * (i < 3 ? 1 : during(at(4), 0, 0.3)))); const p = 0.5 - 0.5 * Math.cos(at(4) * 3 * Math.PI); g.arrow([284, y - 30], [mix(280, 244, p), y - 30], { c: 'red', w: 2.5, o: wrong * during(at(4), 0.3, 0.4) }); g.text('no way past the neighbours', [200, 190], { size: 15, c: 'red', o: wrong * during(at(4), 0.5, 0.9) }); }
        if (last) { const m1 = during(at(5), 0.3, 0.55), m2 = during(at(5), 0.65, 0.95); [['a', 0, 1 - m2], ['b', 1, 1 - m1], ['b^{-1}', 2, 1 - m1], ['a^{-1}', 3, 1 - m2]].forEach(([s, i, q]) => { const mid = 200, x0 = 116 + 56 * i, x = i === 0 || i === 3 ? mix(x0, mid + (i ? 24 : -24), m1) : x0; tile(s, x, y, i === 0 || i === 3 ? 'blue' : 'pink', last * q); }); g.tex('e', [200, y], { size: 24, c: 'green', o: m2 }); g.tex('ab \\cdot b^{-1}a^{-1} = e', [200, 210], { size: 19, o: during(at(5), 0.1, 0.4) }); } }
    },
  },
  36.2: {
    title: 'Left copies and right copies', ...PIX,
    beats: [
      { say: 'The six motions of a triangle: three turns, and three with a flip. The marked corners show where each motion takes them.' },
      { say: 'Take the subgroup of the turns, blue. Multiply it by $s$ on the left, and you get the other three. So the group falls into two copies.' },
      { say: 'Multiply by $s$ on the right instead: again the other three. Left copies and right copies are the same. Such a subgroup is called normal.' },
      { say: 'Now the small subgroup $\\{e, s\\}$. Its left copies are $\\{e, s\\}$, $\\{r, rs\\}$ and $\\{r^2, r^2s\\}$: three pairs, shown by colour.' },
      { say: 'Its right copies are different pairs, because $sr$ is $r^2s$. So the frames no longer match the colours. This subgroup isn’t normal.' },
      { say: 'Why it matters: we’d like to multiply copies by multiplying one member of each. Two members of yellow, times the same $r$, land in different colours. Without “normal” the product isn’t well defined.' },
      { say: 'Choose a subgroup. Colours show left copies, frames right copies. Which subgroups are normal?' },
    ],
    controls: [{ id: 'h', label: 'subgroup', min: 1, max: 6, step: 1, value: 5, format: (h) => ['{e}', '{e, s}', '{e, rs}', '{e, r²s}', 'the turns', 'all six'][h - 1] }],
    draw(g, at, v) {
      const end = at(6) > 0, SUB = [[[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 1]], [[0, 0], [2, 1]], SIX.slice(0, 3), SIX], pickd = end ? steps(at(6), [2, 3, 6, v.h], v.h) - 1 : at(3) > 0 ? 1 : 4, H = SUB[pickd], L = cosets(H, true), R = cosets(H, false), C = ['blue', 'yellow', 'pink', 'green', 'red', 'soft'], P = (i) => [80 + 120 * (i % 3), i < 3 ? 76 : 188];
      const left = end ? 1 : at(3) > 0 ? at(3) : at(1), right = end ? 1 : at(3) > 0 ? at(4) : at(2);
      SIX.forEach((m, i) => { const p = P(i), k = L.findIndex((K) => K.some((x) => same(x, m))), j = R.findIndex((K) => K.some((x) => same(x, m))), o = turn(at(0), i, 6); if (left) g.rect(p[0] - 44, p[1] - 44, 88, 90, { c: C[k], w: 0, fill: 0.28, o: o * turn(left, k, L.length, 0.6) }); if (right) g.rect(p[0] - 50, p[1] - 50, 100, 102, { c: C[j], w: 3, fill: 0.001, o: o * turn(right, j, R.length, 0.6) }); triangle(g, [p[0], p[1] + 2], 28, m, { o }); g.tex(WORD(m), [p[0], p[1] + 33], { size: 14, o }); });
      const w = show(at, 5, 6); if (w) { const t = during(at(5), 0.1, 0.8); [[[1, 0], 'e'], [[1, 1], 's']].forEach(([m]) => { const a = P(SIX.findIndex((x) => same(x, m))), z = times(m, [1, 0]), b = P(SIX.findIndex((x) => same(x, z))); g.arrow(a, mix(a, b, t), { c: 'ink', w: 3, o: w }); }); g.text('times r', [200, 262], { size: 14, o: w }); }
      const norm = L.every((K) => R.some((Q) => K.every((x) => Q.some((y) => same(x, y))))); const show2 = end ? 1 : at(4) > 0 ? (at(5) > 0 ? 0 : during(at(4), 0.6, 1)) : show(at, 2, 3) * during(at(2), 0.6, 1); g.text(norm ? 'colours and frames agree: normal' : 'colours and frames differ: not normal', [200, 278], { size: 15, c: norm ? 'green' : 'red', o: show2 });
    },
  },
  37.1: {
    title: 'Nothing can be skipped', ...PIX,
    beats: [
      { say: 'A continuous function on an interval. Its values are collected on the upright line at the left. Can this set of values have a gap?' },
      { say: 'Suppose that the height $c$ is never taken, though there are values above and below it. Then the values fall into two parts: above $c$ and below $c$.' },
      { say: 'Pull both parts back to the interval. Every point is yellow or blue, none is both. And both parts are open: if $f(x)$ is above $c$, then so is everything close by.' },
      { say: 'But an interval can’t be cut like that. Go from a blue point towards a yellow one. The place where blue ends has a colour, and that colour must also cover a bit on each side.' },
      { say: 'So $c$ is taken after all. A continuous image of an interval is in one piece: this is the intermediate value theorem, without a single $\\varepsilon$.' },
      { say: 'If the domain itself has two pieces, the argument breaks at once: blue here, yellow there, and the height $c$ is skipped without any trouble.' },
      { say: 'Move the height $c$. Where does the function take it, and how often?' },
    ],
    controls: [{ id: 'c', label: '$c$', min: 0.3, max: 3.3, step: 0.05, value: 1.6, format: (x) => fix(x) }],
    draw(g, at, v) {
      const end = at(6) > 0, X = (x) => 90 + 70 * x, Y = (y) => 236 - 58 * y, f = (x) => 1.7 + 1.25 * Math.sin(1.7 * x - 1.2) + 0.12 * x, gap = show(at, 5, 6), c = end ? tour(at(6), v.c, 2.9) : 1.75, S = range(0, 160).map((i) => i / 40), F = (x) => (gap ? (x < 2 ? mix(f(x), 0.6 + 0.2 * x, gap) : mix(f(x), 2.4 + 0.2 * x, gap)) : f(x)), split = end ? 0 : at(1);
      g.line([[X(0), Y(0)], [X(4), Y(0)]], { c: 'soft', w: 2 }); g.line([[44, Y(0)], [44, 14]], { c: 'soft', w: 2 });
      const n = Math.max(2, Math.floor(160 * during(at(0), 0, 0.8))), piece = (from, to) => { const pts = S.slice(from, to).filter((_, i) => i + from < n); if (pts.length > 1) { g.line(pts.map((x) => [X(x), Y(F(x))]), { c: 'ink', w: 3 }); } }; if (gap) { piece(0, 76); piece(84, 161); } else piece(0, 161);
      S.forEach((x, i) => { if (i % 2 || i > n || (gap && x > 1.9 && x < 2.1)) return; const y = F(x), up = y > c, col = split > 0.3 || gap ? (up ? 'yellow' : 'blue') : 'green'; g.dot([44, Y(y)], { c: end ? 'green' : col, r: 3 }); const p = end ? 0 : at(2); if (p > i / 170) g.dot([X(x), Y(0)], { c: up ? 'yellow' : 'blue', r: 3.6, o: 1 - 0.0 * i }); });
      const o = end ? 1 : split; g.line([[36, Y(c)], [X(4), Y(c)]], { c: 'red', w: 2, dash: true, upto: during(o, 0, 0.6), o }); g.tex('c', [24, Y(c)], { size: 17, c: 'red', o });
      const roots = []; for (let i = 0; i < 1600; i++) { const a = i / 400, b = a + 1 / 400; if ((f(a) - c) * (f(b) - c) <= 0) roots.push(a); }
      const e = show(at, 3, 5); if (e) { const s = during(at(3), 0, 0.7), x = mix(0.2, roots[0], s); g.dot([X(x), Y(0)], { c: 'ink', r: 7, o: e }); g.circle([X(roots[0]), Y(0)], 16, { c: 'red', w: 2.5, o: e * during(at(3), 0.6, 0.9) }); g.text('which colour is this point?', [250, 274], { size: 14, c: 'red', o: e * during(at(3), 0.7, 1) * (1 - at(4)) }); }
      const q = end ? 1 : at(4) * (1 - at(5)); if (q) { roots.forEach((x) => { g.line([[X(x), Y(c)], [X(x), Y(0)]], { c: 'green', w: 2, dash: true, upto: q, o: q }); g.dot([X(x), Y(c)], { c: 'green', r: 6, o: q }); }); g.text(roots.length ? `c is taken ${roots.length === 1 ? 'once' : `${roots.length} times`}` : 'c is above or below all values', [250, 274], { size: 14, c: roots.length ? 'green' : 'soft', o: q }); }
      g.text('two pieces, and a gap in the values', [250, 274], { size: 14, c: 'red', o: gap * during(at(5), 0.4, 0.9) });
    },
  },
  38.1: {
    title: 'Which numbers belong to the place?', ...PIX,
    beats: [
      { say: 'An arrow on a plain sheet. To describe it we put down axes and read off two numbers.' },
      { say: 'Turn the axes. The arrow hasn’t moved, but both numbers have changed. They belong to the axes, not to the arrow.' },
      { say: 'The sum of the squares stays the same: it is the length squared. That number belongs to the arrow. A geometric fact must survive every change of axes.' },
      { say: 'Now stretch one axis, so that its unit is twice as long. The number read there halves, and “sum of squares” gives a wrong length. In such a chart the formula needs a weight: $4u^2 + v^2$.' },
      { say: 'Here is a better way to say what an arrow does. The lines show the levels of a function. Going along the arrow you cross so many of them, whatever axes you use.' },
      { say: 'So a tangent vector is a machine: a function goes in, its rate of change along the arrow comes out. It is linear and obeys the product rule, and no axes are mentioned.' },
      { say: 'Turn the axes yourself. Which of the numbers stay put?' },
    ],
    controls: [{ id: 'a', label: 'angle', min: 0, max: 90, step: 1, value: 25, format: (x) => `${Math.round(x)}°` }],
    draw(g, at, v) {
      const end = at(6) > 0, a = end ? tour(at(6), v.a, 80) : 35 * at(1) * (1 - at(3)), st = end ? 1 : 1 + at(3) * (1 - at(4)), O = [120, 200], U = 34, V = [4, 2], cs = Math.cos((a * Math.PI) / 180), sn = Math.sin((a * Math.PI) / 180), u = (V[0] * cs + V[1] * sn) / st, w = -V[0] * sn + V[1] * cs, P = (x, y) => [O[0] + U * x, O[1] - U * y], E = (p, q) => P(p * st * cs - q * sn, p * st * sn + q * cs), T = P(...V), lev = end ? 0.6 : at(4);
      if (lev) range(-6, 9).forEach((k) => { const t = k * 1.0, b = [t * 0.8, t * 0.6], d = [-0.6, 0.8], A = P(b[0] - 9 * d[0], b[1] - 9 * d[1]), B = P(b[0] + 9 * d[0], b[1] + 9 * d[1]), cut = (p, q) => { const Q = [p, q]; const clip = (s) => { const [m, n] = s, inside = (z) => z[0] >= 4 && z[0] <= 286 && z[1] >= 6 && z[1] <= 294; let lo = null, hi = null; for (let i = 0; i <= 200; i++) { const z = mix(m, n, i / 200); if (inside(z)) { lo ??= z; hi = z; } } return lo ? [lo, hi] : null; }; return clip(Q); }, L = cut(A, B); if (L) g.line(L, { c: 'green', w: 1.5, o: 0.55 * lev, upto: during(lev, 0, 0.8) }); });
      const ax = during(at(0), 0.3, 0.8); g.line([E(-3 / st, 0), E(5.1 / st, 0)], { c: 'soft', w: 2, o: ax }); g.line([E(0, -2.2), E(0, 4.4)], { c: 'soft', w: 2, o: ax }); range(-2, 5).forEach((k) => { if (k && k * st <= 5 && k * st >= -3) g.line([E(k, -0.12), E(k, 0.12)], { c: 'soft', w: 2, o: ax }); if (k && k > -3) g.line([E(-0.12 / st, k), E(0.12 / st, k)], { c: 'soft', w: 2, o: k > 4 ? 0 : ax }); });
      const d = during(at(0), 0.7, 1); g.line([T, E(u, 0)], { c: 'yellow', w: 2, dash: true, o: d }); g.line([T, E(0, w)], { c: 'pink', w: 2, dash: true, o: d }); g.dot(E(u, 0), { c: 'yellow', r: 5, o: d }); g.dot(E(0, w), { c: 'pink', r: 5, o: d }); g.arrow(O, T, { c: 'blue', w: 4, upto: during(at(0), 0, 0.3) });
      const R = 342; g.text(`u = ${fix(u)}`, [R, 60], { size: 16, c: 'yellow', o: d }); g.text(`v = ${fix(w)}`, [R, 84], { size: 16, c: 'pink', o: d }); const s = end ? 1 : at(2); g.tex('u^2 + v^2', [R, 124], { size: 15, o: s }); g.text(`= ${fix(u * u + w * w)}`, [R, 146], { size: 16, c: Math.abs(st - 1) < 0.01 ? 'green' : 'red', o: s }); const q = show(at, 3, 4); g.tex('4u^2 + v^2', [R, 176], { size: 15, o: q * during(at(3), 0.5, 0.8) }); g.text(`= ${fix(4 * u * u + w * w)}`, [R, 198], { size: 16, c: 'green', o: q * during(at(3), 0.95, 1) });
      const k = end ? 1 : at(4); g.text('lines crossed', [R, 222], { size: 14, c: 'soft', o: k }); g.text(fix(V[0] * 0.8 + V[1] * 0.6), [R, 244], { size: 16, c: 'green', o: k }); if (k && !end) { const t = at(5) > 0 ? at(5) : at(4); g.dot(mix(O, T, t), { c: 'ink', r: 6 }); } const m = show(at, 5, 6); if (m) { const o = m * during(at(5), 0.3, 0.8); plate(g, [136, 274], 190, 24, { o }); g.text('f goes in, a rate comes out', [136, 274], { size: 14, c: 'blue', o }); }
    },
  },
  38.2: {
    title: 'Take out one point and count the pieces', ...PIX,
    beats: [
      { say: 'Is every curve one-dimensional everywhere? Look at a small piece of a line and take out one point. Two pieces are left, however small the window is.' },
      { say: 'Two crossing lines. Take a small window round the crossing, and take the crossing out. Four pieces are left.' },
      { say: 'A smaller window doesn’t help: there are still four. If the cross looked like a line near this point, removing the point would leave two. So it doesn’t. The cross isn’t a manifold.' },
      { say: 'On a circle every point leaves two pieces of its window. Nothing speaks against a manifold here, and turning the picture gives a chart for each point.' },
      { say: 'In a disc of the plane, take out one point. You can walk round the hole, so one piece is left. So no piece of a line has the same shape as a piece of the plane.' },
      { say: 'Counting pieces is a test, not a proof that the shape is good. If the number is wrong, there is no chart. If it is right, you still have to give one.' },
      { say: 'Move the point along this figure. Where is the count something other than two?' },
    ],
    controls: [{ id: 't', label: 'place', min: 0, max: 100, step: 1, value: 20, format: (x) => String(Math.round(x)) }],
    draw(g, at, v) {
      const C = [200, 140], say = (s, c, o) => g.text(s, [200, 280], { size: 15, c, o }), end = at(6) > 0;
      const star = (arms, r, o, c = 'blue', hole = 1) => { arms.forEach((d) => g.line([mix(C, polar(C, r, d), 0.13 * hole * (60 / Math.max(r, 60))), polar(C, r, d)], { c, w: 4, o })); g.dot(C, { c: 'back', r: 7, o: o * hole }); g.dot(C, { c: 'red', r: 7, ring: true, w: 2, o: o * hole }); };
      const a = show(at, 0, 1); if (a) { const h = during(at(0), 0.4, 0.6), r = mix(110, 60, during(at(0), 0.7, 1)); g.line([[30, 140], [370, 140]], { c: 'soft', w: 3, o: a * 0.5 }); g.circle(C, r, { c: 'soft', w: 2, o: a }); star([0, 180], r, a, 'blue', h); say('2 pieces', 'green', a * during(at(0), 0.6, 0.8)); }
      const b = show(at, 1, 3); if (b) { const h = at(2) > 0 ? 1 : during(at(1), 0.4, 0.7), r = mix(110, 34, at(2)); [30, 150].forEach((d) => g.line([polar(C, 135, d), polar(C, 135, d + 180)], { c: 'soft', w: 3, o: b * 0.5, upto: at(1) })); g.circle(C, r, { c: 'soft', w: 2, o: b * at(1) }); star([30, 150, 210, 330], r, b * at(1), 'blue', h); say(at(2) > 0 ? 'smaller window: still 4 pieces' : '4 pieces', 'red', b * h); }
      const c = show(at, 3, 4); if (c) { const d = 60 + 150 * at(3), p = polar(C, 95, d); g.circle(C, 95, { c: 'soft', w: 3, o: c * 0.6 }); g.circle(C, 95, { from: -d - 24, to: -d - 5, c: 'blue', w: 5, o: c }); g.circle(C, 95, { from: 5 - d, to: 24 - d, c: 'yellow', w: 5, o: c }); g.circle(p, 40, { c: 'soft', w: 2, o: c }); g.dot(p, { c: 'red', r: 7, ring: true, w: 2, o: c }); say('2 pieces at every point', 'green', c); }
      const d = show(at, 4, 5); if (d) { g.circle(C, 100, { c: 'soft', w: 2, o: d }); g.poly(range(0, 60).map((i) => polar(C, 100, 6 * i)), { c: 'blue', w: 0, fill: 0.25, o: d }); g.dot(C, { c: 'back', r: 9, o: d }); g.dot(C, { c: 'red', r: 9, ring: true, w: 2, o: d }); const w = during(at(4), 0.1, 0.9); g.circle(C, 50, { from: 180, to: 180 + 180 * w, c: 'yellow', w: 3, dash: true, o: d }); g.dot(polar(C, 50, 180), { c: 'yellow', r: 6, o: d }); g.dot(polar(C, 50, 180 - 180 * w), { c: 'yellow', r: 6, o: d }); say('walk round the hole: 1 piece', 'green', d * during(at(4), 0.6, 0.9)); }
      const e = show(at, 5, 6); if (e) { [['wrong count', 'no chart', 'red', 90], ['right count', 'now give a chart', 'green', 190]].forEach(([s, t, col, y], i) => { const o = e * turn(at(5), i, 2, 0.6); box(g, s, [105, y], { w: 130, t: 40, size: 15, c: col, o }); g.arrow([175, y], [225, y], { c: col, w: 3, upto: during(at(5), 0.2 + 0.3 * i, 0.6 + 0.3 * i), o }); box(g, t, [300, y], { w: 140, t: 40, size: 15, c: col, o }); }); }
      if (end) { const s = tour(at(6), v.t, 95) / 100, Z = [[60, 60], [200, 60], [340, 60]], down = [200, 200], loopC = [200, 200], seg = s < 0.4 ? mix(Z[0], Z[2], s / 0.4) : s < 0.7 ? mix(Z[1], [200, 160], (s - 0.4) / 0.3) : polar(loopC, 40, 90 + 360 * ((s - 0.7) / 0.3)); g.line([Z[0], Z[2]], { c: 'blue', w: 4 }); g.line([Z[1], [200, 160]], { c: 'blue', w: 4 }); g.circle(loopC, 40, { c: 'blue', w: 4 }); const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 3.5, n = near(seg, Z[0]) || near(seg, Z[2]) ? 1 : near(seg, Z[1]) || near(seg, [200, 160]) ? 3 : 2; g.dot(seg, { c: 'back', r: 7 }); g.dot(seg, { c: n === 2 ? 'green' : 'red', r: 8, ring: true, w: 3 }); void down; say(`${n} piece${n === 1 ? '' : 's'} near this point`, n === 2 ? 'green' : 'red', 1); }
    },
  },
  39.1: {
    title: 'Different formulas, one function on the curve', ...PIX,
    beats: [
      { say: 'The curve $y = x^2$, and two polynomials: $y$ and $x^2$. At a point beside the curve they have different values.' },
      { say: 'Move the point onto the curve and along it. There the two bars always agree. As functions on the curve, $y$ and $x^2$ are the same.' },
      { say: 'Their difference $y - x^2$ is the equation of the curve, and it is $0$ all along it. Add any multiple of it to a polynomial: on the curve nobody notices.' },
      { say: 'So put polynomials into one class if they differ by a multiple of $y - x^2$. The classes are the functions on the curve, and they form a ring: $\\mathbb{R}[x, y]/(y - x^2)$.' },
      { say: 'In each class one name uses no $y$: write $x^2$ for every $y$. So functions on this curve are the same as polynomials in $x$ alone. The parabola is a line in disguise.' },
      { say: 'A point of the curve turns every function into a number: its value there. The functions with the value $0$ at $(a, a^2)$ are the multiples of $x - a$. Points have become ideals.' },
      { say: 'Move the point off the curve and back. The bars show $xy + 1$ and $x^3 + 1$. Can you make them agree at a point that isn’t on the curve?' },
    ],
    controls: [{ id: 'a', label: '$x$', min: -1.6, max: 1.6, step: 0.1, value: 1.2, format: (x) => fix(x, 1) }, { id: 'h', label: 'height above the curve', min: -1, max: 1, step: 0.1, value: 0.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const end = at(6) > 0, X = (x) => 140 + 66 * x, Y = (y) => 236 - 66 * y; let x, h; if (end) { x = tour(at(6), v.a, -1.2); h = v.h; } else { x = at(5) > 0 ? mix(1.2, -0.8, at(5)) : at(1) > 0 ? mix(1.2, -1.3, during(at(1), 0.4, 1)) + (at(2) > 0 ? mix(0, 2.5, at(2)) : 0) : 1.2; h = at(1) > 0 ? -0.9 * (1 - during(at(1), 0, 0.35)) : -0.9; }
      const y = x * x + h; g.line([[X(-1.9), Y(0)], [X(1.9), Y(0)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(-0.6)], [X(0), Y(3.3)]], { c: 'soft', w: 1.5 }); g.line(range(0, 60).map((i) => { const t = mix(-1.8, 1.8, i / 60); return [X(t), Y(t * t)]; }), { c: 'blue', w: 3, upto: during(at(0), 0, 0.5) });
      const o = during(at(0), 0.4, 0.7); g.dot([X(x), Y(y)], { c: Math.abs(h) < 1e-6 ? 'green' : 'red', r: 7, o }); if (Math.abs(h) > 0.02) g.line([[X(x), Y(y)], [X(x), Y(x * x)]], { c: 'red', w: 2, dash: true, o });
      const multi = show(at, 2, 3), A = end ? ['xy + 1', x * y + 1] : multi ? ['y', y] : ['y', y], B = end ? ['x^3 + 1', x ** 3 + 1] : ['x^2', x * x], base = 176, k = end ? 18 : 34; const bar = (s, val, xx, c, oo) => { g.rect(xx - 14, val >= 0 ? base - k * val : base, 28, Math.max(1, Math.abs(k * val)), { c, w: 2, fill: 0.3, o: oo }); g.tex(s, [xx, 262], { size: 15, c, o: oo }); g.text(fix(val), [xx, 284], { size: 13, o: oo }); };
      const bo = o * (end ? 1 : 1 - at(3)); g.line([[272, base], [388, base]], { c: 'soft', w: 1.5, o: bo }); bar(...A, 300, 'yellow', bo); bar(...B, 360, 'pink', bo); if (end) g.text(Math.abs(A[1] - B[1]) < 1e-9 ? 'they agree' : 'they differ', [330, 20], { size: 15, c: Math.abs(A[1] - B[1]) < 1e-9 ? 'green' : 'red' }); if (multi) g.tex('x^2 + 5(y - x^2)', [318, 24], { size: 14, c: 'pink', o: multi * during(at(2), 0.3, 0.8) });
      const c = show(at, 3, 5); if (c) { g.rect(266, 40, 126, 150, { c: 'green', w: 2, fill: 0.08, o: c }); ['y', '2y - x^2', 'x^2'].forEach((s, i) => { const oo = c * turn(at(3), i, 3), t = during(at(4), 0, 0.6); g.tex(s, [329, 66 + 48 * i], { size: 16, c: i === 2 && t > 0.5 ? 'green' : 'ink', o: oo * (i === 2 ? 1 : 1 - 0.6 * t) }); }); g.text('one class', [329, 208], { size: 14, c: 'green', o: c * during(at(3), 0.6, 1) }); const f = at(4); if (f) { const t = mix(-1.7, 1.7, f); g.dot([X(t), Y(t * t)], { c: 'green', r: 6, o: c }); g.dot([X(t), Y(0)], { c: 'green', r: 6, o: c }); g.line([[X(t), Y(t * t)], [X(t), Y(0)]], { c: 'green', w: 2, dash: true, o: c }); } }
      const p = show(at, 5, 6); if (p) { g.tex(`x = ${fix(x, 1)}`, [330, 70], { size: 17, o: p }); [['x', x], ['x^3', x ** 3], [x < 0 ? `x + ${fix(-x, 1)}` : `x - ${fix(x, 1)}`, 0]].forEach(([s, val], i) => { g.tex(s, [300, 112 + 32 * i], { size: 15, o: p * turn(at(5), i, 3) }); g.text(`→ ${fix(val)}`, [364, 112 + 32 * i], { size: 14, c: val === 0 ? 'green' : 'ink', o: p * turn(at(5), i, 3) }); }); }
    },
  },
  40: {
    title: 'From scratch paper to a proof', ...PIX,
    beats: [
      { say: 'Claim: $4x - 5$ tends to $7$ as $x$ tends to $3$. On scratch paper start with the goal and ask, line by line: what would be enough for this?' },
      { say: 'The goal is $|4x - 12| < \\varepsilon$. For that it’s enough to have $4|x - 3| < \\varepsilon$, and for that $|x - 3| < \\frac{\\varepsilon}{4}$. Now you know which $\\delta$ to take.' },
      { say: 'For the proof turn the paper upside down. Begin with $\\delta$, end with the goal. Now every arrow says “so”, and it has to hold in that direction.' },
      { say: 'Not every calculation survives this. From $x = -3$ you get $x^2 = 9$. Turned round it says “$x^2 = 9$, so $x = -3$”, and that is false. A proof that starts from its goal may hide such a step.' },
      { say: 'So check each arrow in the direction in which you write it. The reader never sees the search. The choice $\\delta = \\frac{\\varepsilon}{4}$ falls from the sky, and then it works.' },
      { say: 'Choose $k$ and take $\\delta = \\frac{\\varepsilon}{k}$. The bar shows how far off $4x - 5$ may get. Which $k$ work? Is there a best one?' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 1, max: 12, step: 1, value: 3 }],
    draw(g, at, v) {
      const end = at(5) > 0; if (end) { const k = Math.round(tour(at(5), v.k, 10)), W = 70, off = (4 / k) * W, ok = k >= 4; g.text('allowed: ε', [60, 70], { size: 15, align: 'left', c: 'yellow' }); g.rect(60, 84, W, 34, { c: 'yellow', w: 2, fill: 0.3 }); g.text(`largest distance: 4δ = ${k === 4 ? 'ε' : `4ε/${k}`}`, [60, 158], { size: 15, align: 'left', c: ok ? 'green' : 'red' }); g.rect(60, 172, off, 34, { c: ok ? 'green' : 'red', w: 2, fill: 0.3 }); g.line([[60 + W, 168], [60 + W, 214]], { c: 'yellow', w: 2.5, dash: true }); g.text(ok ? 'this δ works' : 'this δ is too large', [200, 258], { size: 16, c: ok ? 'green' : 'red' }); return; }
      const L = ['|4x - 12| < \\varepsilon', '4\\,|x - 3| < \\varepsilon', '|x - 3| < \\frac{\\varepsilon}{4}'], t = at(2), H = [54, 144, 234], a = show(at, 0, 3), bad = show(at, 3, 4), fin = at(4), o = Math.max(a, fin);
      if (o) { const y = (i) => mix(H[i], H[2 - i], t), x = (i) => 200 + (i === 1 ? 0 : 1) * (i ? -1 : 1) * 96 * Math.sin(Math.PI * t), vis = [during(at(0), 0.1, 0.6), during(at(1), 0, 0.4), during(at(1), 0.5, 0.9)]; L.forEach((s, i) => { box(g, s, [x(i), y(i)], { w: 170, t: 46, size: 17, tex: true, c: i === 0 ? 'yellow' : i === 2 ? 'green' : 'soft', o: o * vis[i] }); }); const still = 1 - Math.sin(Math.PI * t); [0, 1].forEach((i) => { const top = H[i] + 24, bot = H[i + 1] - 24, up = t < 0.5; const vv = vis[i + 1] * still * o; g.arrow([200, top], [200, bot], { c: up ? 'soft' : 'green', w: 2.5, o: vv }); g.text(up ? 'enough:' : 'so', [up ? 236 : 222, (top + bot) / 2], { size: 14, c: up ? 'soft' : 'green', o: vv }); }); g.text('goal', [84, y(0)], { size: 14, c: 'yellow', o: o * vis[0] * still }); g.text('start here', [326, y(2)], { size: 14, c: 'green', o: o * t * still }); if (fin) { const q = mix(H[0], H[2], fin); g.dot([300, q], { c: 'ink', r: 7 }); } else if (at(0) < 1) g.circle([200, 54], 100, { c: 'yellow', w: 0.01, o: 0.01 }); }
      if (bad) { const f = during(at(3), 0.45, 0.6), go = during(at(3), 0.1, 0.4), bk = during(at(3), 0.6, 0.85); box(g, 'x = -3', [90, 120], { w: 110, t: 46, size: 18, tex: true, o: bad }); box(g, 'x^2 = 9', [310, 120], { w: 110, t: 46, size: 18, tex: true, o: bad }); g.arrow([148, 110], [252, 110], { c: 'green', w: 3, upto: go, o: bad * during(at(3), 0.1, 0.15) }); g.arrow([252, 134], [148, 134], { c: 'red', w: 3, dash: true, upto: bk, o: bad * f }); g.dot([310, 200], { c: 'blue', r: 8, o: bad * bk }); g.text('x = 3 is here, too', [310, 224], { size: 14, c: 'blue', o: bad * bk }); g.text('one way only', [200, 160], { size: 15, c: 'red', o: bad * during(at(3), 0.8, 1) }); }
    },
  },
  41: {
    title: 'Four checks before you hand it in', ...PIX,
    beats: [
      { say: 'A finished proof deserves a second reading, and this time you play the critic. Four questions find nearly all mistakes.' },
      { say: 'Types. Is each thing an element, a set, or a set of sets? If $S \\in \\mathcal{P}(A)$, then $S$ lies inside $A$ as a piece. It isn’t one of the points of $A$.' },
      { say: 'Scope. Where was this letter introduced, and is it still alive here? A $k$ from case 1 means nothing in case 2, and $\\delta$ can’t come before the $\\varepsilon$ it depends on.' },
      { say: 'Order. Does each line follow from the ones above it? If the first line is the claim itself, everything runs backwards, and a true last line proves nothing.' },
      { say: 'Definitions. Does the proof use the exact condition, or a word that sounds like it? “No gaps” is not continuity. The condition has a $\\delta$ for every $\\varepsilon$.' },
      { say: 'Check a claim on a small case first, then the proof with these four. Move the marker through them. Which one do you forget most often?' },
    ],
    controls: [{ id: 'q', label: 'check', min: 1, max: 4, step: 1, value: 1, format: (q) => ['types', 'scope', 'order', 'definitions'][q - 1] }],
    draw(g, at, v) {
      const end = at(5) > 0, now = end ? steps(at(5), [1, 2, 3, 4], v.q) : at(4) > 0 ? 4 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : at(1) > 0 ? 1 : 0, C = [[104, 76], [296, 76], [104, 222], [296, 222]], N = ['types', 'scope', 'order', 'definitions'], col = ['blue', 'yellow', 'pink', 'green'];
      C.forEach((c, i) => { const live = now === 0 || now === i + 1, o = turn(at(0), i, 4) * (live ? 1 : 0.4), t = end ? 1 : at(i + 1), hot = now === i + 1; g.rect(c[0] - 90, c[1] - 66, 180, 134, { c: hot ? col[i] : 'soft', w: hot ? 3 : 1.5, fill: hot ? 0.1 : 0.04, o }); g.text(N[i], [c[0], c[1] - 50], { size: 14, c: col[i], o });
        if (i === 0) { g.circle([c[0], c[1] + 14], 40, { c: 'soft', w: 2, o }); g.tex('A', [c[0] + 54, c[1] - 14], { size: 15, c: 'soft', o }); [[-24, 6], [-8, 26], [12, 4], [22, 26], [-6, -8]].forEach(([x, y]) => g.dot([c[0] + x, c[1] + 14 + y], { c: 'soft', r: 4, o })); g.circle([c[0] - 2, c[1] + 30], mix(4, 19, t), { c: 'blue', w: 2.5, fill: 0.2, o: o * during(t, 0, 0.2) }); g.tex('S', [c[0] - 60, c[1] + 42], { size: 15, c: 'blue', o: o * t }); }
        if (i === 1) { g.rect(c[0] - 78, c[1] - 24, 70, 74, { c: 'soft', w: 2, fill: 0.08, o }); g.rect(c[0] + 8, c[1] - 24, 70, 74, { c: 'soft', w: 2, fill: 0.08, o }); g.text('case 1', [c[0] - 43, c[1] + 38], { size: 12, c: 'soft', o }); g.text('case 2', [c[0] + 43, c[1] + 38], { size: 12, c: 'soft', o }); g.tex('k', [c[0] - 43, c[1] + 4], { size: 20, o }); const x = mix(-43, 43, during(t, 0.1, 0.7)); g.tex('k', [c[0] + x, c[1] + 4], { size: 20, c: 'red', o: o * during(t, 0.05, 0.15) * (x > -20 ? 1 : 0) }); g.line([[c[0] + 28, c[1] - 12], [c[0] + 58, c[1] + 20]], { c: 'red', w: 3, o: o * during(t, 0.75, 1) }); }
        if (i === 2) { [0, 1, 2].forEach((k) => g.rect(c[0] - 60, c[1] - 30 + 32 * k, 120, 20, { c: k === (t > 0.5 ? 2 : 0) ? 'pink' : 'soft', w: 2, fill: 0.14, o })); g.text('claim', [c[0], c[1] - 20 + 64 * during(t, 0.3, 0.7)], { size: 12, c: 'pink', o }); [0, 1].forEach((k) => g.arrow([c[0] + 74, c[1] - 20 + 32 * k], [c[0] + 74, c[1] + 10 + 32 * k], { c: 'soft', w: 2, o })); }
        if (i === 3) { const X = (x) => c[0] - 70 + 140 * x, Y = (x) => c[1] + 34 - 50 * x * x, d = mix(0.34, 0.12, during(t, 0.2, 0.9)); g.line(range(0, 30).map((k) => [X(k / 30), Y(k / 30)]), { c: 'soft', w: 2.5, o }); const x = 0.62, e = 2 * d * x; g.rect(X(x - d), Y(Math.sqrt(x * x + e)), 280 * d, Y(Math.sqrt(Math.max(0, x * x - e))) - Y(Math.sqrt(x * x + e)), { c: 'green', w: 2, fill: 0.15, o: o * during(t, 0, 0.2) }); g.tex('\\varepsilon, \\delta', [c[0] - 46, c[1] - 14], { size: 15, c: 'green', o: o * t }); } });
      if (at(0) < 1) g.dot(mix([14, 150], [386, 150], at(0)), { c: 'ink', r: 5, o: 1 - at(0) });
    },
  },
};
void clamp; void int;
void chain;
