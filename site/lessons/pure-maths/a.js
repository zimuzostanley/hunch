// Lessons of the deeper pass, chapters 1 to 5.
import { PIX, box, clamp, during, fix, int, link, mix, polar, rad, range, show, steps, tour, turn } from './lib.js';

// ---------- 1.1  The chessboard that gains a square. s = a + b are three neighbouring Fibonacci numbers.
const FIB = [2, 3, 5, 8, 13, 21, 34, 55];
/** The four pieces, each as [where it sits in the square, where it goes in the rectangle]. */
const PIECES = (a, b, s) => [
  { c: 'blue', from: [[0, a], [s, a], [s, s]], to: [[0, 0], [s, 0], [s, b]] },
  { c: 'yellow', from: [[0, a], [0, s], [s, s]], to: [[a, a - b], [a, a], [s + a, a]] },
  { c: 'green', from: [[0, 0], [a, 0], [b, a], [0, a]], to: [[s + a, 0], [s + a, a], [s, b], [s, 0]] },
  { c: 'pink', from: [[s, a], [s, 0], [a, 0], [b, a]], to: [[0, a], [a, a], [a, a - b], [0, 0]] },
];
/** Slide and turn a piece rigidly: t from 0 to 1, by a turn of 0 or 90 degrees. */
const carry = (p, t, k) => { const c = (q) => [q.reduce((u, v) => u + v[0], 0) / q.length, q.reduce((u, v) => u + v[1], 0) / q.length], m = mix(c(p.from), c(p.to), t), f = c(p.from), d0 = Math.atan2(p.from[0][1] - f[1], p.from[0][0] - f[0]), e = c(p.to), d1 = Math.atan2(p.to[0][1] - e[1], p.to[0][0] - e[0]); let w = d1 - d0; while (w < -0.01) w += 2 * Math.PI; while (w > Math.PI + 0.01) w -= 2 * Math.PI; const C = Math.cos(w * t), S = Math.sin(w * t); return p.from.map(([x, y]) => { const u = x - f[0], v = y - f[1]; return [(m[0] + C * u - S * v) * k, (m[1] + S * u + C * v) * k]; }); };

// ---------- 2.1  Which numbers each system has between -4 and 4
const SYS = { N: range(1, 4), Z: range(-4, 4), Q: [...new Set(range(1, 9).flatMap((d) => range(-4 * d, 4 * d).map((n) => Math.round((n / d) * 1e6) / 1e6)))].sort((x, y) => x - y) };

export default {
  1.1: {
    title: 'Where the extra square comes from', view: [-0.9, 14.1, -2.6, 8.65],
    beats: [
      { say: 'An 8 by 8 square: 64 small squares. Cut it into two triangles and two four-sided pieces.' },
      { say: 'Slide and turn the pieces. They seem to fill a 13 by 5 rectangle, which has 65 small squares.' },
      { say: 'Moving a piece can’t change its area. So this picture must be lying somewhere. Look along the diagonal.' },
      { say: 'The triangle climbs 3 in 8. The other piece climbs 2 in 5. Those slopes differ, so the edge bends. Heights near the diagonal are now stretched.' },
      { say: 'The bent edges leave a sliver. With corners $(5, 2)$ and $(8, 3)$ its area is $|5 \\times 3 - 8 \\times 2| = 1$. That is the missing square.' },
      { say: 'A picture shows you where to look. Only a reason that uses the exact numbers settles it. Try other squares: the gap is always exactly 1, sometimes as an overlap.' },
    ],
    controls: [{ id: 'k', label: 'side of the square', min: 2, max: 6, step: 1, value: 3, format: (k) => String(FIB[k]) }],
    draw(g, at, v) {
      const free = at(5) > 0, i = free ? Math.round(tour(at(5), v.k, 5)) : 3, s = FIB[i], a = FIB[i - 1], b = FIB[i - 2], k = 13 / (s + a), go = during(at(1), 0.1, 1), pull = at(3), slope = a / (s + a), st = 1 + pull * (free ? 0.55 * (s + a) * 0.9 : 6), lift = ([x, y]) => { const z = slope * x; return [x, z + (y - z) * mix(1, st, pull) * 1]; };
      const near = (p) => lift(p), pcs = PIECES(a, b, s);
      if (pull < 0.02) pcs.forEach((p, j) => g.poly(carry(p, go, k), { c: p.c, fill: 0.35, w: 1.5, o: turn(at(0), j, 4) }));
      else {
        // only the thin strip near the diagonal is worth drawing once heights are stretched
        const cut = 1.9; g.panel([24, 60, 352, 150], [0, 13, -0.3, 5.3], () => {
          const up = [[0, 0], [a * k, (a - b) * k], [(s + a) * k, a * k]].map(near), lo = [[0, 0], [s * k, b * k], [(s + a) * k, a * k]].map(near); void cut;
          g.poly([[0, 5.3], ...up, [13, 5.3]], { c: 'yellow', fill: 0.3, w: 1.5 }); g.poly([[0, -0.3], ...lo, [13, -0.3]], { c: 'blue', fill: 0.3, w: 1.5 });
          g.poly([...up, ...lo.slice(1, -1).reverse()], { c: 'red', w: 0, fill: 0.75, o: at(4) }); g.line(up.slice(0, 2), { c: 'pink', w: 3.5 }); g.line(up.slice(1), { c: 'yellow', w: 3.5 }); g.line(lo.slice(0, 2), { c: 'blue', w: 3.5 }); g.line(lo.slice(1), { c: 'green', w: 3.5 }); g.line([[0, 0], [13, 13 * slope]], { c: 'ink', dash: true, w: 1.5, o: 0.7 });
        }, true);
      }
      const P = (x, y) => [x, y], num = (t, p, o, c = 'ink') => g.text(t, p, { size: 15, o, c });
      num(`${s} × ${s} = ${s * s}`, P(3.2, -1.1), show(at, 0, 3), 'soft'); num(`${s + a} × ${a} = ${(s + a) * a}`, P(9.6, -1.1), show(at, 1, 3));
      g.line([[0, 0], [13, 5]], { c: 'red', w: 2.5, dash: true, upto: at(2), o: show(at, 2, 3) });
      const y = -0.2; g.text(`slope ${b}/${s} = ${fix(b / s, 4)}`, P(10.2, 0.25 + y), { c: 'blue', size: 14, o: at(3) }); g.text(`slope ${a - b}/${a} = ${fix((a - b) / a, 4)}`, P(3.3, 0.25 + y), { c: 'green', size: 14, o: at(3) });
      const sign = (s + a) * a - s * s; g.text(`${s + a} × ${a} − ${s} × ${s} = ${int(sign)}`, P(6.6, -1.1), { size: 16, o: at(4), c: 'red' }); g.text(sign > 0 ? 'a gap of area 1' : 'an overlap of area 1', P(6.6, -1.9), { size: 13, o: at(4), c: 'soft' });
    },
  },
  1.2: {
    title: 'Two worlds with the same structure', ...PIX,
    beats: [
      { say: 'A clock with only four hours: 0, 1, 2, 3. One hour after 3 it reads 0 again.' },
      { say: 'And a square with one marked corner, which you may turn by quarter turns.' },
      { say: 'Match hour 0 with no turn, hour 1 with one quarter turn, and so on. Every hour has a partner and every turn is used once.' },
      { say: 'Now combine. Add 2 hours and then 3 on the clock: it reads 1. Turn the square by 2 quarters and then 3: it has turned by 1.' },
      { say: 'Adding first and then matching gives the same as matching first and then combining. Such a matching is called an isomorphism.' },
      { say: 'So a fact about one world is a fact about the other. Choose two amounts. Can the clock and the square ever disagree?' },
    ],
    controls: [{ id: 'a', label: 'first', min: 0, max: 3, step: 1, value: 2 }, { id: 'b', label: 'then', min: 0, max: 3, step: 1, value: 3 }],
    draw(g, at, v) {
      const C = [105, 118], S = [295, 118], tick = at(0) * (1 - at(1)), done = at(3), free = at(5) > 0 ? 1 : 0, a = free ? steps(at(5), [0, 1, 3, 2], v.a) : 2, b = free ? v.b : 3, s1 = a * during(done, 0, 0.45), s2 = b * during(done, 0.5, 1), h = free ? a + b : tick > 0 && at(1) === 0 ? 4 * at(0) : s1 + s2;
      g.circle(C, 62, { c: 'blue', w: 2.5, o: at(0) }); range(0, 3).forEach((k) => g.text(String(k), polar(C, 46, 90 - 90 * k), { size: 17, c: 'blue', o: at(0) })); g.arrow(C, polar(C, 30, 90 - 90 * h), { c: 'ink', w: 3, o: at(0) });
      const q = (t) => range(0, 3).map((k) => polar(S, 56, 45 - 90 * k - 90 * t)), Q = q(at(1) < 1 ? 1 * during(at(1), 0.4, 1) * (1 - at(2)) : at(2) < 1 ? 1 - at(2) : s1 + s2); g.poly(Q, { c: 'yellow', w: 3, fill: 0.2, o: at(1) }); g.dot(Q[0], { c: 'red', r: 7, o: at(1) });
      range(0, 3).forEach((k) => { const y = 214 + 0 * k, x = 58 + k * 94, o = turn(at(2), k, 4); g.text(`hour ${k}`, [x, y], { c: 'blue', size: 13, o }); g.arrow([x, y + 9], [x, y + 27], { c: 'soft', w: 2, o, upto: o }); g.text(`${k} turn${k === 1 ? '' : 's'}`, [x, y + 37], { c: 'yellow', size: 13, o }); });
      const r = (a + b) % 4; g.text(`${a} + ${b} is ${r} o’clock`, [105, 24], { c: 'blue', size: 15, o: during(done, 0.6, 1) }); g.text(`${a} then ${b} is ${r} quarter${r === 1 ? '' : 's'}`, [295, 24], { c: 'yellow', size: 15, o: during(done, 0.6, 1) });
      g.arrow([176, 118], [226, 118], { c: 'green', w: 3, o: at(4), upto: at(4) }); g.text('same', [201, 100], { c: 'green', size: 13, o: at(4) }); g.tex('f(a + b) = f(a) \\circ f(b)', [200, 278], { size: 16, c: 'green', o: at(4) });
    },
  },
  2: {
    title: 'Closing the slots of a sentence', ...PIX,
    beats: [
      { say: 'A sentence with two empty slots: “□ < □”. Is it true? The question makes no sense yet.' },
      { say: 'Name the slots $x$ and $y$. Now it is a condition on pairs. Every pair above the line fits; no pair below does.' },
      { say: 'Fill one slot: $3 < y$. That is one vertical line of pairs, and still not true or false. It depends on $y$.' },
      { say: 'Fill the other as well: $3 < 5$ is a single point. At last something true. $3 < 2$ is a point too, and false. False sentences are still sentences.' },
      { say: 'There is a second way to close a slot. “There is a $y$ with $3 < y$” asks the whole line at once whether any of it is lit. True.' },
      { say: '“For every $y$, $3 < y$” asks whether the whole line is lit. False. Nothing is left open, so both are statements.' },
      { say: 'Move $x$. The truth of “for every $y$ from 0 to 6” and “some $y$ from 0 to 6” depends on $x$ alone: $y$ has been used up.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0, max: 6, step: 1, value: 3 }],
    draw(g, at, v) {
      const s = 34, X = (x) => 44 + x * s, Y = (y) => 236 - y * s, x = at(6) > 0 ? (at(6) < 1 ? Math.round(tour(at(6), v.x, 6)) : v.x) : 3, on = at(1), one = at(2), slot = show(at, 0, 1);
      g.rect(70, 110, 70, 60, { c: 'blue', w: 3, fill: 0.08, o: slot }); g.text('<', [175, 140], { size: 40, o: slot }); g.rect(210, 110, 70, 60, { c: 'yellow', w: 3, fill: 0.08, o: slot }); g.text('?', [330, 140], { size: 34, c: 'soft', o: slot * during(at(0), 0.5, 1) });
      g.line([[X(-0.45), Y(-0.45)], [X(6.45), Y(6.45)]], { c: 'soft', w: 2, o: on * (1 - 0.6 * one), upto: on }); range(0, 6).forEach((a) => range(0, 6).forEach((b) => { const mine = a === x, dim = mine ? 1 : 1 - 0.8 * one; g.dot([X(a), Y(b)], { c: a < b ? 'green' : 'faint', r: a < b ? 7 : 5, o: turn(on, a + b, 13) * dim * (at(3) > 0 && at(3) < 1 && mine && b !== 5 && b !== 2 ? 0.35 : 1) }); }));
      range(0, 6).forEach((a) => { g.text(String(a), [X(a), Y(0) + 20], { size: 13, c: 'blue', o: on }); g.text(String(a), [X(0) - 22, Y(a)], { size: 13, c: 'yellow', o: on }); }); g.text('x', [X(6) + 24, Y(0) + 20], { c: 'blue', size: 15, o: on }); g.text('y', [X(0) - 22, Y(6) - 20], { c: 'yellow', size: 15, o: on });
      g.rect(X(x) - 14, Y(6) - 14, 28, 6 * s + 28, { c: 'ink', w: 2, fill: 0.04, o: one });
      const P = show(at, 3, 4); g.dot([X(3), Y(5)], { ring: true, r: 12, w: 3, c: 'ink', o: P }); g.dot([X(3), Y(2)], { ring: true, r: 12, w: 3, c: 'red', o: during(at(3), 0.5, 1) * (1 - at(4)) });
      const tx = 338, all = range(0, 6).every((b) => x < b), some = range(0, 6).some((b) => x < b);
      g.tex('x < y', [tx, 40], { size: 19, o: on }); g.tex(`${x} < y`, [tx, 84], { size: 19, o: one }); g.tex('3 < 5', [tx - 26, 128], { size: 17, c: 'green', o: P }); g.tex('3 < 2', [tx + 34, 128], { size: 17, c: 'red', o: during(at(3), 0.5, 1) * (1 - at(4)) });
      g.tex(`\\exists y,\\ ${x} < y`, [tx, 138], { size: 17, o: at(4) }); g.text(some ? 'true' : 'false', [tx, 160], { c: some ? 'green' : 'red', size: 14, bold: true, o: at(4) }); g.tex(`\\forall y,\\ ${x} < y`, [tx, 200], { size: 17, o: at(5) }); g.text(all ? 'true' : 'false', [tx, 222], { c: all ? 'green' : 'red', size: 14, bold: true, o: at(5) });
      g.text(['', 'a predicate', 'still a predicate', 'statements', 'a statement', 'a statement', ''][at(6) ? 6 : at(5) ? 5 : at(4) ? 4 : at(3) ? 3 : at(2) ? 2 : at(1) ? 1 : 0], [tx, 14], { size: 13, c: 'soft', o: on });
    },
  },
  2.1: {
    title: 'The same condition in four different worlds', ...PIX,
    beats: [
      { say: 'The condition $x^2 < 2$, drawn as the band between $-\\sqrt{2}$ and $\\sqrt{2}$. Which $x$ satisfy it?' },
      { say: 'That depends on which $x$ exist. Among the natural numbers only 1 is inside. Among the integers there are three: $-1$, $0$, $1$.' },
      { say: 'Fractions crowd the band, without end. But none sits exactly on its edge, because $\\sqrt{2}$ is not a fraction.' },
      { say: 'The real numbers fill the band with no gap, and they have the edges too.' },
      { say: 'So “some $x$ has $x^2 = 2$” is true for real numbers and false for fractions. The formula did not change. The world did.' },
      { say: 'Always say where a letter lives. Move $c$ and watch each row: for which $c$ do all four worlds have a number with $x^2 = c$?' },
    ],
    controls: [{ id: 'c', label: '$c$', min: 0, max: 9, step: 0.25, value: 2 }],
    draw(g, at, v) {
      const c = at(5) > 0 ? Math.round(4 * tour(at(5), v.c, 6)) / 4 : 2, w = Math.sqrt(Math.max(0, c)), X = (x) => 214 + x * 42, rows = [['N', 74, 'blue'], ['Z', 120, 'yellow'], ['Q', 166, 'pink'], ['R', 212, 'green']], os = [at(1), during(at(1), 0.4, 1), at(2), at(3)];
      g.rect(X(-w), 44, 2 * w * 42, 190, { c: 'soft', w: 0, fill: 0.14, o: at(0) }); [-w, w].forEach((x) => g.line([[X(x), 44], [X(x), 234]], { c: 'ink', w: 1.5, dash: true, upto: at(0) }));
      g.tex(at(5) > 0 ? `x^2 < ${c}` : 'x^2 < 2', [X(0), 24], { size: 18, o: at(0) }); range(-4, 4).forEach((k) => g.text(int(k), [X(k), 250], { size: 12, c: 'soft', o: at(0) })); g.line([[X(-4.3), 236], [X(4.3), 236]], { c: 'soft', w: 1.2, o: at(0) });
      rows.forEach(([n, y, col], i) => { const o = os[i]; g.tex(`\\mathbb{${n}}`, [18, y], { size: 17, c: col, o }); if (n === 'R') { g.line([[X(-4), y], [X(4), y]], { c: col, w: 2, o: 0.3 * o }); g.line([[X(-w), y], [X(w), y]], { c: col, w: 6, o, upto: o }); } else SYS[n].forEach((x, j) => { const ins = x * x < c - 1e-9; g.dot([X(x), y], { c: col, r: n === 'Q' ? 2.2 : 6, o: turn(o, j, SYS[n].length) * (ins ? 1 : 0.22) }); }); });
      const has = [Number.isInteger(w) && w > 0, Number.isInteger(w), Number.isInteger(w * 2) || Number.isInteger(w * 3), true], o = at(4); g.text(`x² = ${c}?`, [372, 48], { size: 12, c: 'soft', o }); rows.forEach(([, y], i) => { if (i === 3) [-w, w].forEach((x) => g.dot([X(x), y], { c: 'ink', r: 6, ring: true, w: 2.5, o })); g.text(has[i] ? 'yes' : 'no', [394, y + 14], { align: 'right', size: 13, bold: true, c: has[i] ? 'green' : 'red', o }); });
      g.text('the edges are not fractions', [X(0), 280], { size: 13, c: 'pink', o: show(at, 2, 3) });
    },
  },
  3: {
    title: 'Why two numbers need two letters', ...PIX,
    beats: [
      { say: 'Two even numbers, $n$ and $m$, can be any pair. Each dot is one pair, and a proof about “any two even numbers” must cover all the dots.' },
      { say: '“$n$ is even” means: there is an integer $k$ with $n = 2k$. The letter $k$ now belongs to this $n$.' },
      { say: 'Write $m = 2k$ as well, and both numbers follow the same $k$. As $k$ runs, the pair moves along one line only.' },
      { say: 'The pair $(6, 10)$ is never reached. The proof still looks fine, but it has quietly assumed that $n = m$.' },
      { say: 'Give $m$ its own letter, $m = 2j$. Now the two choices are free, and together they reach every dot.' },
      { say: 'Each “there is” gets a fresh name. Move $k$ and $j$: which pairs could the one-letter proof have seen?' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 0, max: 6, step: 1, value: 3 }, { id: 'j', label: '$j$', min: 0, max: 6, step: 1, value: 5 }],
    draw(g, at, v) {
      const s = 32, X = (n) => 52 + n * s, Y = (n) => 244 - n * s, end = at(5) > 0, one = at(2), two = at(4);
      range(0, 6).forEach((a) => range(0, 6).forEach((b) => { const diag = a === b, lit = Math.max(diag ? turn(one, a, 7, 0.2) : 0, turn(two, a * 7 + b, 49, 0.2)); g.dot([X(a), Y(b)], { c: 'soft', r: 4, o: 0.5 * turn(at(0), a + b, 13) }); g.dot([X(a), Y(b)], { c: diag && !(two > 0) ? 'yellow' : diag ? 'yellow' : 'green', r: 6, o: lit }); }));
      g.line([[X(0), Y(0)], [X(6), Y(6)]], { c: 'yellow', w: 2, o: 0.7, upto: one }); range(0, 6).forEach((a) => { g.text(String(2 * a), [X(a), Y(0) + 22], { size: 12, c: 'blue', o: at(0) }); g.text(String(2 * a), [X(0) - 22, Y(a)], { size: 12, c: 'pink', o: at(0) }); }); g.text('n', [X(6) + 22, Y(0) + 22], { c: 'blue', size: 15, o: at(0) }); g.text('m', [X(0) - 22, Y(6) - 22], { c: 'pink', size: 15, o: at(0) });
      const run = during(at(1), 0.3, 1) * 3, k = end ? v.k : one > 0 ? (one < 1 ? 6 * one : 6) : run, kk = !end && two > 0 ? 3 : k, j = end ? v.j : two > 0 ? 5 * two : k, p = [X(at(3) > 0 && !end && two === 0 ? 6 : kk), Y(one > 0 ? (two > 0 ? j : k) : 0)];
      g.dot(p, { c: 'ink', r: 10, ring: true, w: 3, o: at(1) }); g.dot([X(3), Y(5)], { c: 'red', r: 12, ring: true, w: 3, o: show(at, 3, 5) }); g.text('(6, 10)', [X(3) - 34, Y(5) - 16], { c: 'red', size: 13, o: show(at, 3, 4) });
      const tx = 330; g.tex('n = 2k', [tx, 70], { size: 19, c: 'blue', o: at(1) }); g.tex('m = 2k', [tx, 108], { size: 19, c: 'yellow', o: show(at, 2, 4) }); g.text('forces n = m', [tx, 134], { size: 13, c: 'yellow', o: show(at, 3, 4) }); g.tex('m = 2j', [tx, 108], { size: 19, c: 'green', o: at(4) });
      g.text(`k = ${v.k}, j = ${v.j}`, [tx, 176], { size: 14, c: 'soft', o: at(5) }); g.text(`pair (${2 * v.k}, ${2 * v.j})`, [tx, 198], { size: 14, o: at(5) }); g.text(v.k === v.j ? 'one letter sees it' : 'one letter misses it', [tx, 222], { size: 13, c: v.k === v.j ? 'yellow' : 'red', o: at(5) });
    },
  },
  3.1: {
    title: 'A letter that belongs to the integral', ...PIX,
    beats: [
      { say: 'Fix a number $x$. For each $t$ from 0 to $x$, draw a bar of height $x - t$.' },
      { say: 'Let $t$ sweep across. The bars fill a triangle, and $\\int_0^x (x - t)\\,dt$ is its area.' },
      { say: 'The answer is $\\frac{x^2}{2}$. There is no $t$ in it: $t$ was only the sweeping hand, and it is gone when the sweep ends.' },
      { say: 'So the hand may have any unused name. $\\int_0^x (x - u)\\,du$ sweeps out the same triangle.' },
      { say: 'But call it $x$, and the height $x - t$ turns into $x - x = 0$. Every bar collapses. The name was already taken by the fixed number.' },
      { say: 'Move $x$, the free letter, and the area changes. Move the hand $t$: the finished area does not care.' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 1, max: 6, step: 0.5, value: 4 }, { id: 't', label: '$t$', min: 0, max: 1, step: 0.05, value: 0.4, format: (t) => `${Math.round(t * 100)}% across` }],
    draw(g, at, v) {
      const end = at(5) > 0, x = end ? v.x : 4, u = 36, X = (a) => 56 + a * u, Y = (b) => 246 - b * u, fall = during(at(4), 0.3, 1) * (1 - at(5)), sweep = end ? 1 : at(1), hand = end ? v.t * x : at(3) > 0 && at(3) < 1 ? at(3) * x : at(1) > 0 ? sweep * x : x * 0.3 * at(0), hgt = (a) => (x - a) * (1 - fall);
      g.line([[X(0), Y(0)], [X(7), Y(0)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(0)], [X(0), Y(6.3)]], { c: 'soft', w: 1.5 });
      const n = 48; range(0, n - 1).forEach((i) => { const a = (i / n) * x; if (a < sweep * x) g.rect(X(a), Y(hgt(a)), (x * u) / n, hgt(a) * u, { c: 'blue', w: 0, fill: 0.4, o: at(1) }); }); g.line([[X(0), Y(hgt(0))], [X(x), Y(0)]], { c: 'blue', w: 2, o: at(1), upto: sweep });
      g.line([[X(hand), Y(0)], [X(hand), Y(hgt(hand))]], { c: 'yellow', w: 5, o: at(0) }); const name = at(4) > 0 && !end ? 'x' : at(3) > 0 && !end ? 'u' : 't'; g.tex(name, [X(clamp(hand, 0.4, x - 0.35)), Y(0) + 16], { c: name === 'x' ? 'red' : 'yellow', size: 17, o: at(0) }); g.tex('x', [X(x), Y(0) + 16], { size: 17, o: name === 'x' ? 0 : at(0) }); g.dot([X(x), Y(0)], { r: 4, o: at(0) });
      g.tex(name === 'x' ? '\\int_0^x (x - x)\\,dx' : `\\int_0^x (x - ${name})\\,d${name}`, [318, 52], { size: 18, o: at(1), c: name === 'x' ? 'red' : 'ink' }); g.tex(name === 'x' ? '= 0' : '= \\tfrac{x^2}{2}', [318, 92], { size: 18, c: name === 'x' ? 'red' : 'blue', o: at(2) }); g.text('wrong: the name was taken', [310, 122], { size: 12, c: 'red', o: show(at, 4, 5) });
      g.text(`area ${fix((x * x) / 2, 3)}`, [318, 128], { size: 15, c: 'blue', o: at(5) }); g.text(`height ${fix(x - hand, 2)}`, [318, 154], { size: 13, c: 'yellow', o: at(5) });
    },
  },
  5: {
    title: 'Four days, one promise', ...PIX,
    beats: [
      { say: 'A promise: “if it rains, I bring an umbrella”. There are four kinds of day.' },
      { say: 'On a dry day the promise was never called on, whatever I carry. It has not been broken, so it counts as true.' },
      { say: 'It rains and I bring the umbrella: kept. It rains and I don’t: broken. Only one kind of day breaks it.' },
      { say: 'So “the promise is false” means exactly: it rained AND there was no umbrella. The denial of an if-then is an “and”, not another if-then.' },
      { say: 'Same picture, other words. Deny “rain and umbrella”: one cell is taken away and three are left. No rain, OR no umbrella.' },
      { say: 'Deny “rain or umbrella”: three cells go and one is left. No rain AND no umbrella. Denying swaps “and” with “or”.' },
      { say: 'Choose a sentence and read off its denial: always exactly the unlit cells. Can a sentence and its denial ever share a cell?' },
    ],
    controls: [{ id: 'k', label: 'sentence', min: 0, max: 5, step: 1, value: 0, format: (k) => ['if R then U', 'R and U', 'R or U', 'if U then R', 'R, not U', 'U'][k] }],
    draw(g, at, v) {
      const F = [(r, u) => !r || u, (r, u) => r && u, (r, u) => r || u, (r, u) => !u || r, (r, u) => r && !u, (r, u) => u], T = ['R \\Rightarrow U', 'R \\land U', 'R \\lor U', 'U \\Rightarrow R', 'R \\land \\lnot U', 'U'], N = ['R \\land \\lnot U', '\\lnot R \\lor \\lnot U', '\\lnot R \\land \\lnot U', 'U \\land \\lnot R', '\\lnot R \\lor U', '\\lnot U'], end = at(6) > 0, k = end ? Math.round(tour(at(6), v.k, 3)) : at(5) > 0 ? 2 : at(4) > 0 ? 1 : 0, f = F[k];
      const cells = [[1, 1], [1, 0], [0, 1], [0, 0]], s = 92, X = (u) => 82 + (1 - u) * (s + 8), Y = (r) => 58 + (1 - r) * (s + 8), seen = (r, u) => (k || end ? 1 : r ? (u ? during(at(2), 0, 0.4) : during(at(2), 0.5, 1)) : at(1));
      cells.forEach(([r, u], i) => { const o = turn(at(0), i, 4), ok = f(r, u), a = seen(r, u), swap = k === 1 ? at(4) : k === 2 ? at(5) : 1; g.rect(X(u), Y(r), s, s, { c: 'faint', w: 1.5, fill: 0.4, o }); g.rect(X(u), Y(r), s, s, { c: ok ? 'green' : 'red', w: 2.5, fill: ok ? 0.22 : 0.3, o: a * swap }); g.text(ok ? 'true' : 'false', [X(u) + s - 8, Y(r) + 12], { size: 12, align: 'right', c: ok ? 'green' : 'red', o: a * swap });
        const cx = X(u) + s / 2, cy = Y(r) + s / 2; if (r) range(-1, 1).forEach((d) => g.line([[cx - 24 + d * 9, cy - 10], [cx - 29 + d * 9, cy + 12]], { c: 'blue', w: 2.5, o })); else g.circle([cx - 24, cy], 10, { c: 'yellow', w: 2.5, o }); if (u) { g.circle([cx + 20, cy + 3], 17, { from: 180, to: 360, c: 'ink', w: 2.5, o }); g.line([[cx + 3, cy + 3], [cx + 37, cy + 3]], { c: 'ink', w: 2.5, o }); g.line([[cx + 20, cy + 3], [cx + 20, cy + 22]], { c: 'ink', w: 2.5, o }); } });
      g.text('umbrella', [X(1) + s / 2, 44], { size: 13, c: 'soft', o: at(0) }); g.text('none', [X(0) + s / 2, 44], { size: 13, c: 'soft', o: at(0) }); g.text('rain', [44, Y(1) + s / 2], { size: 13, c: 'soft', o: at(0) }); g.text('dry', [44, Y(0) + s / 2], { size: 13, c: 'soft', o: at(0) });
      const tx = 336; g.tex(T[k], [tx, 92], { size: 17, c: 'green', o: at(k === 1 ? 4 : k === 2 ? 5 : 0) }); g.text('its denial', [tx, 176], { size: 13, c: 'soft', o: at(3) }); g.tex(N[k], [tx, 200], { size: 17, c: 'red', o: at(3) * (k === 1 && !end ? at(4) : k === 2 && !end ? at(5) : 1) });
    },
  },
  5.1: {
    title: 'What it takes to break a limit', ...PIX,
    beats: [
      { say: 'Claim: these terms tend to $L$. Written out: for every tolerance $\\varepsilon$ there is a cutoff $N$ after which every term stays in the band.' },
      { say: 'To deny it, you play the other side. “For every $\\varepsilon$” becomes “there is an $\\varepsilon$”: you name one band, and it stays fixed.' },
      { say: '“There is an $N$” becomes “for every $N$”: you must now answer whatever cutoff is proposed.' },
      { say: '“Every later term is inside” becomes “some later term is outside”. Point at one, beyond the cutoff.' },
      { say: 'The cutoff moves on. You must find another. Here the terms keep jumping out, so you always can.' },
      { say: 'Note what did not flip: the term still has to come at or after $N$. Early terms outside the band prove nothing.' },
      { say: 'Choose the band and the cutoff. When the late jumps shrink with $n$, does your band still win for every cutoff?' },
    ],
    controls: [{ id: 'e', label: 'band $\\varepsilon$', min: 0.2, max: 1.4, step: 0.1, value: 0.6 }, { id: 'N', label: 'cutoff $N$', min: 1, max: 22, step: 1, value: 9 }, { id: 'd', label: 'jumps', min: 0, max: 1, step: 1, value: 0, format: (d) => (d ? 'shrink' : 'keep their size') }],
    draw(g, at, v) {
      const end = at(6) > 0, X = (n) => 40 + n * 14, Y = (y) => 142 - y * 62, eps = end ? v.e : 0.6, N = end ? v.N : at(4) > 0 ? mix(9, 17, at(4)) : 9, a = (n) => (n % 4 === 1 ? 1.05 * (end && v.d ? 5 / (n + 4) : 1) : ((n % 3) - 1) * (1.4 / (n + 1)) + 0.08), out = (n) => Math.abs(a(n)) >= eps, hit = range(1, 24).find((n) => n >= N && out(n));
      g.rect(X(0), Y(eps), 24.5 * 14, 2 * eps * 62, { c: 'green', w: 1.5, fill: 0.14, o: Math.max(0.5 * at(0), at(1)) }); g.line([[X(0), Y(0)], [X(24.5), Y(0)]], { c: 'ink', w: 1.2, dash: true, o: at(0) }); g.text('L', [24, Y(0)], { size: 15, o: at(0) }); g.tex('\\varepsilon', [X(24.5) + 9, (Y(0) + Y(eps)) / 2], { size: 15, c: 'green', o: at(1) });
      range(1, 24).forEach((n) => { const late = n >= N, far = at(5) * (1 - at(6)); g.dot([X(n), Y(a(n))], { c: at(3) > 0 && late && out(n) ? 'red' : 'blue', r: 4.5, o: turn(at(0), n, 24) * (late || !far ? 1 : 1 - 0.75 * far) }); });
      g.line([[X(N) - 7, 40], [X(N) - 7, 246]], { c: 'yellow', w: 2.5, o: at(2), upto: at(2) }); g.text('N', [X(N) - 7, 30], { c: 'yellow', size: 15, o: at(2) }); if (hit) g.dot([X(hit), Y(a(hit))], { c: 'red', r: 11, ring: true, w: 3, o: at(3) }); else g.text('no late term is outside', [200, 252], { c: 'green', size: 13, o: at(6) });
      const y = 270, w = [['\\forall \\varepsilon', '\\exists \\varepsilon', 1], ['\\exists N', '\\forall N', 2], ['\\forall n \\ge N', '\\exists n \\ge N', 3], ['|a_n - L| < \\varepsilon', '|a_n - L| \\ge \\varepsilon', 3]], px = [66, 132, 216, 326]; w.forEach(([p, q, b], i) => { const f = at(b); g.tex(p, [px[i], y], { size: 16, c: 'green', o: at(0) * clamp(1 - 2 * f) }); g.tex(q, [px[i], y], { size: 16, c: 'red', o: clamp(2 * f - 1) }); });
      g.rect(px[2] - 6, y - 13, 46, 26, { c: 'yellow', w: 2, fill: 0, o: show(at, 5, 6) });
    },
  },
};
void box; void link; void rad;
