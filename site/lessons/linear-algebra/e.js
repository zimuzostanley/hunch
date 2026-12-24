// Lessons for chapters 2 to 10 added in the third pass.
import { O, V, add, ap, area, by, dot, during, grab, grip, hud, len, mat, mix, mm, n1, n2, note, pair, ray, rot, slider, sub, through } from './lib.js';
import { add3, by3, during2, flip, lower, mulM, sheet, space, words } from './kit3.js';

const FLAG = [[0, 0], [0, 1.6], [0.9, 1.25], [0, 0.9]], flagOf = (g, m, o) => g.poly(FLAG.map((p) => add(ap(m, p), o.at ?? O)), { fill: 0.35, w: 2.5, ...o });
const deg = (x) => `${x}°`;

export default {
  2.1: {
    title: 'Every point between two points', view: V,
    beats: [
      { say: 'Two points, $A$ and $B$. Each has an address: the arrow $\\vec a$ or $\\vec b$ that reaches it from the origin.' },
      { say: 'The step from $A$ to $B$ is $\\vec b - \\vec a$. It is a displacement: draw it anywhere and it is the same arrow.' },
      { say: 'Take only a fraction $t$ of that step. You stop at $\\vec a + t(\\vec b - \\vec a)$, and $t = \\frac12$ is the midpoint.', move: 4 },
      { say: 'Collect terms: $(1 - t)\\vec a + t\\vec b$. The weights add to 1. That is why a mix of two points is again a point on their line.' },
      { say: 'With three points and equal weights $\\frac13$ you get their average. The arrows from it to the three points cancel exactly.', move: 4 },
      { say: 'Set $t$ and drag the points. What happens when $t$ is more than 1, or negative?' },
    ],
    controls: [slider('t', '$t$', -0.5, 1.5, 0.05, 0.5, n2)], state: { a: [-3, -1], b: [2.4, 2] }, drag: [grab('a'), grab('b')],
    draw(g, at, v) {
      const end = at(5), a = v.a, b = v.b, c = [2.2, -2.4], t = mix(mix(0, 0.5, at(2)), v.t, end), p = add(a, by(t, sub(b, a))), three = at(4) * (1 - end), m = by(1 / 3, add(add(a, b), c));
      g.grid(undefined, { c: 'faint', o: 0.5 }); through(g, a, sub(b, a), { c: 'soft', w: 1, dash: true, o: at(3) * (1 - three) });
      g.arrow(O, a, { c: 'green', w: 3, upto: at(0), o: 1 - 0.75 * three }); g.arrow(O, b, { c: 'pink', w: 3, upto: at(0), o: 1 - 0.75 * three }); g.arrow(a, b, { c: 'blue', w: 3, upto: at(1), o: 1 - 0.8 * Math.max(at(2), three) });
      g.arrow(a, p, { c: 'yellow', w: 5, o: at(2) * (1 - three) }); g.dot(p, { c: 'yellow', r: 7, o: at(2) * (1 - three) });
      g.dot(a, { c: 'green', r: 6, o: at(0) }); g.dot(b, { c: 'pink', r: 6, o: at(0) }); g.dot(c, { c: 'blue', r: 6, o: three }); for (const q of [a, b, c]) g.arrow(m, q, { c: 'yellow', w: 3, upto: during(three, 0.4, 1), o: three }); g.dot(m, { c: 'yellow', r: 8, o: three });
      g.tex('A', a, { c: 'green', dx: -14, dy: -12, o: at(0) }); g.tex('B', b, { c: 'pink', dx: 14, dy: -12, o: at(0) });
      note(g, `${n2(1 - t)}\\,\\vec a + ${t < 0 ? `(${n2(t)})` : n2(t)}\\,\\vec b = ${pair(p)}`, 14, 24, 220, { c: 'yellow', o: at(3) * (1 - three) }); note(g, '\\tfrac13\\vec a + \\tfrac13\\vec b + \\tfrac13\\vec c', 14, 24, 150, { c: 'yellow', o: three });
    },
  },
  2.2: {
    title: 'Direction, length and the standard basis', view: V,
    beats: [
      { say: 'An arrow $\\vec v = (3, 2)$. Its legs are 3 and 2, so Pythagoras gives its length: $\\|\\vec v\\| = \\sqrt{3^2 + 2^2}$.' },
      { say: 'Divide it by its own length. The tip slides back onto the circle of radius 1, and the direction doesn’t change.', move: 4 },
      { say: 'So an arrow is a length times a unit vector: how far, and which way. Every direction is one point of this circle.', move: 5 },
      { say: 'Two unit vectors are special: $\\vec e_1 = (1, 0)$ and $\\vec e_2 = (0, 1)$, one along each axis.' },
      { say: 'Three of the first and two of the second make $(3, 2)$. The entries of a vector are its amounts of $\\vec e_1$ and $\\vec e_2$.', move: 4 },
      { say: 'Every vector is such a mix, in exactly one way. That is what a basis is: enough arrows to reach everything, and none to spare.' },
      { say: 'Drag the arrow. Where must it point for the two entries of its unit vector to be equal?' },
    ],
    state: { p: [3, 2] }, drag: [grab('p')],
    draw(g, at, v) {
      const end = at(6), p = len(v.p) < 0.1 ? [0.1, 0] : v.p, L = len(p), spin = 360 * at(2), u0 = by(1 / L, p), u = ap(rot(spin), u0), back = at(1), basis = at(3);
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.circle(O, 1, { c: 'soft', w: 1.5, o: Math.max(at(1), 0) });
      g.line([O, [p[0], 0], p], { c: 'soft', dash: true, w: 1.5, o: at(0) * (1 - basis * 0.6) }); g.arrow(O, p, { c: 'green', w: 3.5, upto: at(0), o: 1 - 0.45 * back });
      g.arrow(O, mix(p, u, back), { c: 'yellow', w: 5, o: back > 0 ? 1 - 0.7 * at(4) * (1 - end) : 0 });
      g.arrow(O, [1, 0], { c: 'blue', w: 5, upto: basis }); g.arrow(O, [0, 1], { c: 'pink', w: 5, upto: basis }); g.tex('\\vec e_1', [1, 0], { c: 'blue', dy: 15, dx: 16, o: basis }); g.tex('\\vec e_2', [0, 1], { c: 'pink', dx: -15, dy: -13, o: basis });
      const w = [-2.4, 1.6], o5 = at(5) * (1 - end); g.arrow(O, [w[0] * during(o5, 0, 0.4), 0], { c: 'blue', w: 3, o: o5 > 0 ? 0.9 : 0 }); g.arrow([w[0], 0], [w[0], w[1] * during(o5, 0.3, 0.7)], { c: 'pink', w: 3, o: o5 > 0.3 ? 0.9 : 0 }); g.arrow(O, w, { c: 'ink', w: 3.5, upto: during(o5, 0.6, 1), o: o5 > 0.6 ? 1 : 0 });
      const s = at(4); g.arrow(O, [p[0] * during(s, 0, 0.5), 0], { c: 'blue', w: 3, o: s > 0 ? 0.9 : 0 }); g.arrow([p[0], 0], [p[0], p[1] * during(s, 0.5, 1)], { c: 'pink', w: 3, o: s > 0.5 ? 0.9 : 0 });
      note(g, `\\vec v = ${pair(p)},\\ \\|\\vec v\\| = ${n2(L)}`, 14, 24, 190, { c: 'green', o: at(0) }); note(g, `\\frac{\\vec v}{\\|\\vec v\\|} = (${n2(u0[0])}, ${n2(u0[1])})`, 386, 28, 170, { align: 'right', t: 36, c: 'yellow', o: during(back, 0.5, 1) }); note(g, `\\vec v = ${n1(p[0])}\\vec e_1 ${p[1] < 0 ? '-' : '+'} ${n1(Math.abs(p[1]))}\\vec e_2`, 14, 276, 170, { o: during(s, 0.6, 1) });
    },
  },
  3.1: {
    title: 'How many arrows fill space?', view: [-2.7, 2.7, -1.7, 2.35],
    beats: [
      { say: 'Now three dimensions. All the multiples of one arrow make a line through the origin.' },
      { say: 'Add amounts of a second arrow and the line sweeps out a sheet: a plane through the origin.', move: 4 },
      { say: 'Look along the sheet. It has no thickness. Two arrows, however long, leave almost all of space out of reach.', move: 5 },
      { say: 'A third arrow that lies in the sheet brings nothing new. Whatever it reaches, the first two reached already.', move: 4 },
      { say: 'Lift it out of the sheet. Every multiple of it carries a copy of the sheet to a new height, and the copies fill space.', move: 5 },
      { say: 'In numbers: three equations need three pivots, and each column of a matrix can give only one. Two columns can’t do it.' },
      { say: 'Lift the blue arrow and turn the view. How little lift is enough to reach everything?' },
    ],
    controls: [slider('z', 'lift', -1, 1.4, 0.05, 0.4, n2), slider('t', 'view', 0, 90, 1, 30, deg)],
    draw(g, at, v) {
      const end = at(6), look = at(2) * (1 - at(3)), T = mix(25 + 20 * at(1) + 10 * at(4), v.t, end), G = space(g, T, 0.4 - 0.39 * look), a = [1.2, 0.2, 0], b = [-0.2, 1.2, 0], z = mix(1.1 * at(4), v.z, end), c = [0.75, 0.75, z], full = Math.abs(z) > 0.001;
      if (full) for (const k of [-1, 1]) { const s = Math.max(at(4), end); G.sheet(a, b, { p: by3(k * s, c), k: 1.1, c: 'yellow', o: 0.55 * s, fill: 0.08, lines: 0.2 }); }
      G.line([by3(-1.8 * at(0), a), by3(1.8 * at(0), a)], { c: 'green', w: 1.5, o: 0.7 }); const s1 = at(1); if (s1 > 0) { const q = (i, j) => add3(by3(i, a), by3(j * s1, b)); G.poly([q(-1.4, -1.4), q(1.4, -1.4), q(1.4, 1.4), q(-1.4, 1.4)], { c: 'yellow', fill: 0.16, w: 1.2 }); for (const i of [-1, -0.5, 0, 0.5, 1]) G.line([q(-1.4, i * 1.4), q(1.4, i * 1.4)], { c: 'yellow', w: 1, o: 0.4 }); }
      G.arrow([0, 0, 0], a, { c: 'green', w: 5, upto: at(0) }); G.arrow([0, 0, 0], b, { c: 'pink', w: 5, upto: s1 }); G.arrow([0, 0, 0], c, { c: 'blue', w: 5, upto: at(3) }); G.dot([0, 0, 0], { r: 4 });
      const what = at(1) < 0.5 ? 'a line' : !full || at(4) < 0.4 && end < 0.5 ? 'a plane' : 'all of space'; words(g, `reach: ${what}`, 14, 22, { c: 'yellow', o: at(0) });
      const pv = at(5) * (1 - end); if (pv > 0) { sheet(g, [['■', '*'], ['0', '■'], ['0', '0']], 316, 196, { w: 30, t: 26, o: pv, each: (i, j) => (i === j ? { c: 'yellow' } : i === 2 ? { fill: 'red' } : {}) }); }
    },
  },
  4.2: {
    title: 'Same subject, different length', view: [-0.6, 7.4, -0.8, 5.2],
    beats: [
      { say: 'Count two words, “bank” and “river”, in a text. Each text becomes an arrow. Here is a short search query, $\\vec q$.' },
      { say: 'And two texts. Pink is long and uses both words in the same proportion as the query. Blue is short and about something else.' },
      { say: 'Measured by distance, blue is the closer one. That is only because it is short, like the query.', move: 3 },
      { say: 'The angle tells a better story. Shrink every arrow to length 1, so that only its direction is left.', move: 4 },
      { say: 'Now one dot product gives the answer: for unit vectors it is $\\cos\\theta$, 1 for the same direction and 0 for nothing in common.' },
      { say: 'Repeat the blue text twice and its arrow doubles. The distance changes a lot, the cosine not at all.', move: 5 },
      { say: 'Drag the two texts. Can you make the nearer tip the worse match?' },
    ],
    state: { a: [5.2, 2.9], b: [0.6, 2.3] }, drag: [grab('a', [0.2, 7, 0, 4.8]), grab('b', [0.2, 7, 0, 4.8])],
    draw(g, at, v) {
      const end = at(6), q = [1.7, 1], k = 1 + at(5) * (1 - end), a = v.a, b = by(k, v.b), un = (p) => by(1 / (len(p) || 1), p), cos = (p) => dot(un(p), un(q)), s = during2(at, 3, 5) * (1 - at(5)), T = (p) => mix(p, by(1.9, un(p)), s);
      g.axes({ step: 1, o: 0.7, x: [0, 7.2], y: [0, 5] }); g.circle(O, 1.9, { c: 'soft', w: 1.2, from: 0, to: 90, o: s });
      const D = during2(at, 2, 3) + end; g.line([q, a], { c: 'pink', dash: true, w: 1.5, o: D }); g.line([q, b], { c: 'blue', dash: true, w: 1.5, o: D });
      g.arrow(O, T(a), { c: 'pink', w: 4, upto: at(1) }); g.arrow(O, T(b), { c: 'blue', w: 4, upto: at(1) }); g.arrow(O, T(q), { c: 'green', w: 5, upto: at(0) }); grip(g, a, end, 'pink'); grip(g, v.b, end, 'blue');
      g.tex('\\text{bank}', [6.8, 0], { c: 'soft', dy: -12, size: 13, o: at(0) }); g.tex('\\text{river}', [0, 4.9], { c: 'soft', dx: 24, size: 13, o: at(0) }); hud(g);
      const dO = Math.max(at(2), 0), cO = at(4); note(g, `\\text{distance: }${n1(len(sub(a, q)))}`, 386, 18, 110, { align: 'right', c: 'pink', size: 14, o: dO }); note(g, `\\text{distance: }${n1(len(sub(b, q)))}`, 386, 40, 110, { align: 'right', c: 'blue', size: 14, o: dO }); note(g, `\\cos\\theta = ${n2(cos(a))}`, 260, 18, 110, { align: 'right', c: 'pink', size: 14, o: cO }); note(g, `\\cos\\theta = ${n2(cos(b))}`, 260, 40, 110, { align: 'right', c: 'blue', size: 14, o: cO });
    },
  },
  5.1: {
    title: 'The matrix of a turn', view: [-2, 2, -1.5, 1.5],
    beats: [
      { say: 'Turn the whole plane by an angle $\\theta$. Which matrix does that? Its columns are the places where $\\vec e_1$ and $\\vec e_2$ land.', move: 4 },
      { say: 'Start with $\\vec e_1$. It ends on the unit circle at angle $\\theta$, and that point is $(\\cos\\theta, \\sin\\theta)$. First column done.' },
      { say: '$\\vec e_2$ started a quarter turn ahead and it still is. Its triangle is the same one, turned by $90^\\circ$.', move: 4 },
      { say: 'So the long leg now goes up and the short one goes left: $(-\\sin\\theta, \\cos\\theta)$. That is where the minus sign comes from.' },
      { say: 'Both columns together are the matrix. Turning by a further angle $\\alpha$ multiplies by another of these, and the angles add.', move: 4 },
      { say: 'Set the angle. For which angles is the matrix symmetric?' },
    ],
    controls: [slider('t', 'angle', -180, 180, 1, 35, deg)],
    draw(g, at, v) {
      const end = at(5), th = mix(35 * during(at(0), 0.3, 1) + 25 * at(4), v.t, end), m = rot(th), p = ray(th), q = ray(th + 90);
      g.grid(m, { c: 'blue', o: 0.22 * at(0), n: 4 }); g.axes({ step: 0, o: 0.5 }); g.circle(O, 1, { c: 'soft', w: 1.5 });
      const l1 = at(1), l2 = at(2); g.poly([O, [p[0], 0], p], { c: 'green', fill: 0.25, w: 1.5, o: l1 }); if (l2 > 0) { const r = ap(rot(90 * l2), [1, 0]), T = rot(90 * l2); g.poly([O, ap(T, [p[0], 0]), ap(T, p)], { c: 'pink', fill: 0.25, w: 1.5, o: r ? 1 : 0 }); }
      g.arrow(O, p, { c: 'green', w: 5, upto: during(at(0), 0, 0.3) }); g.arrow(O, q, { c: 'pink', w: 5, upto: during(at(0), 0, 0.3) });
      g.circle(O, 0.28, { c: 'yellow', w: 2, from: Math.min(0, th), to: Math.max(0, th), o: at(0) });
      note(g, `\\vec e_1 \\to (${n2(p[0])}, ${n2(p[1])})`, 14, 22, 150, { c: 'green', o: l1 }); note(g, `\\vec e_2 \\to (${n2(q[0])}, ${n2(q[1])})`, 386, 22, 150, { align: 'right', c: 'pink', o: at(3) });
      note(g, '\\begin{pmatrix}\\cos\\theta & -\\sin\\theta\\\\ \\sin\\theta & \\cos\\theta\\end{pmatrix}', 14, 272, 140, { t: 44, size: 14, o: at(4) }); note(g, `\\theta = ${n1(th)}^\\circ`, 386, 280, 80, { align: 'right', c: 'yellow', o: at(0) });
    },
  },
  5.2: {
    title: 'Flips, leans and stretches', view: [-3, 3, -2.25, 2.25],
    beats: [
      { say: 'The same two questions work for any machine. Take a mirror through the origin at angle $\\beta$. Where do $\\vec e_1$ and $\\vec e_2$ land?' },
      { say: '$\\vec e_1$ is $\\beta$ below the mirror, so its image is $\\beta$ above it, at angle $2\\beta$: $(\\cos 2\\beta, \\sin 2\\beta)$.', move: 4 },
      { say: '$\\vec e_2$ is $90^\\circ - \\beta$ above the mirror. It lands as far below, at $2\\beta - 90^\\circ$: that is $(\\sin 2\\beta, -\\cos 2\\beta)$.', move: 4 },
      { say: 'Compare with a turn: the second column has the opposite sign. The flag shows why. A mirror swaps left and right, and no turn does.', move: 4 },
      { say: 'A shear leaves $\\vec e_1$ alone and pushes $\\vec e_2$ sideways: columns $(1, 0)$ and $(k, 1)$. Heights stay, so areas do too.', move: 5 },
      { say: 'A stretch keeps both on their axes: columns $(a, 0)$ and $(0, d)$. Flip, lean and stretch: only the landing places differ.', move: 5 },
      { say: 'Turn the mirror. At which angle does it swap the two entries of every vector?' },
    ],
    controls: [slider('b', 'mirror', 0, 180, 1, 45, deg)],
    draw(g, at, v) {
      const end = at(6), be = mix(30, v.b, end), c = Math.cos((be * Math.PI) / 90), s = Math.sin((be * Math.PI) / 90), R = [c, s, s, -c], sh = at(4) * (1 - at(5)), st = at(5) * (1 - end), mir = Math.max(1 - at(4), end), fl = Math.max(at(3) * (1 - at(4)), end);
      const M = st > 0 && end < 0.5 ? mix([1, 0, 0, 1], [1.5, 0, 0, 0.6], st) : sh > 0 || at(4) > 0 && end < 0.5 ? [1, 0.9 * at(4), 0, 1] : R, one = Math.max(at(1), end), two = Math.max(at(2), end);
      g.grid(mir > 0.5 ? [1, 0, 0, 1] : M, { c: 'blue', o: 0.2, n: 6 }); g.axes({ step: 0, o: 0.4 }); g.circle(O, 1, { c: 'soft', w: 1.2, o: mir }); through(g, O, ray(be), { c: 'yellow', w: 2.5, o: at(0) * mir });
      const lift = (p, q, k) => (mir > 0.5 ? mix(p, q, k) : q); g.arrow(O, [1, 0], { c: 'green', w: 2.5, o: 0.45 * at(0) }); g.arrow(O, [0, 1], { c: 'pink', w: 2.5, o: 0.45 * at(0) });
      const a = [M[0], M[2]], b = [M[1], M[3]]; if (one > 0) { g.line([[1, 0], lift([1, 0], a, one)], { c: 'green', dash: true, w: 1.5, o: mir }); g.arrow(O, lift([1, 0], a, one), { c: 'green', w: 5 }); } if (two > 0) { g.line([[0, 1], lift([0, 1], b, two)], { c: 'pink', dash: true, w: 1.5, o: mir }); g.arrow(O, lift([0, 1], b, two), { c: 'pink', w: 5 }); }
      const F0 = { c: 'ink', at: O }; if (fl > 0 || at(4) > 0) { const K = FLAG.map((p) => add(by(0.7, p), [1.1, 0.35])); g.poly(K, { c: 'soft', fill: 0.3, w: 1.5, o: Math.max(fl, at(4)) }); g.poly(K.map((p) => mix(p, ap(M, p), mir > 0.5 ? Math.max(at(3), end) : 1)), { ...F0, fill: 0.4, w: 2, o: Math.max(fl, at(4)) }); }
      note(g, mat(M, n2), 14, 268, 130, { t: 46, size: 14, o: Math.max(at(2), end) }); note(g, st > 0.5 ? '\\text{stretch}' : at(4) > 0.3 && end < 0.5 ? '\\text{shear}' : `\\text{mirror at }${Math.round(be)}^\\circ`, 386, 22, 120, { align: 'right', c: 'yellow', o: at(0) });
    },
  },
  6.2: {
    title: 'Three planes and how they miss each other', view: [-2.7, 2.7, -1.95, 2.1],
    beats: [
      { say: 'One equation in $x, y, z$ is a plane. Two planes that are not parallel meet along a line, drawn in yellow.' },
      { say: 'A third plane cuts that line in one place. That point satisfies all three equations: exactly one solution.', move: 4 },
      { say: 'Tilt the third plane until it contains the whole yellow line. Now every point of the line is a solution.', move: 5 },
      { say: 'Its equation has become a mix of the other two, right-hand side included. Elimination would show $0 = 0$.' },
      { say: 'Slide it sideways. Each two planes still meet in a line, but the three lines are parallel. No point lies on all three.', move: 5 },
      { say: 'The left side is still a mix of the others, the right side no longer is. Elimination would show $0 = 5$: no solution.' },
      { say: 'Tilt and slide the third plane. Find all three cases. Which one is left when you choose at random?' },
    ],
    controls: [slider('t', 'tilt', 0, 90, 1, 40, deg), slider('s', 'slide', -1, 1, 0.05, 0.4, n2), slider('w', 'view', 0, 60, 1, 22, deg)],
    draw(g, at, v) {
      const end = at(6), tilt = mix(90 * (1 - at(2)), v.t, end), s = mix(0.75 * at(4), v.s, end), T = mix(18 + 10 * at(2), v.w, end), G = space(g, T, 0.42), ph = (tilt * Math.PI) / 180, r2 = Math.SQRT1_2;
      const n0 = [r2, r2, 0], along = [r2, -r2, 0], n = [n0[0] * Math.cos(ph), n0[1] * Math.cos(ph), Math.sin(ph)], up = [-n0[0] * Math.sin(ph), -n0[1] * Math.sin(ph), Math.cos(ph)], z = [0, 0, 1], flat = tilt < 0.6, p3 = by3(s, n);
      G.sheet([1.25, 0, 0], z, { k: 1, c: 'blue', o: at(0), fill: 0.13 }); G.sheet([0, 1.25, 0], z, { k: 1, c: 'green', o: at(0), fill: 0.13 }); const o3 = at(1); G.sheet(by3(1.35, along), by3(1.05, up), { p: p3, k: 1, c: 'pink', o: o3, fill: 0.18 });
      G.line([[0, 0, -1.25], [0, 0, 1.25]], { c: 'yellow', w: 4, upto: at(0) });
      const par = flat && Math.abs(s) > 0.001; if (par) { const d = (s / r2); G.line([[d, 0, -1], [d, 0, 1]], { c: 'yellow', w: 3, dash: true, o: o3 }); G.line([[0, d, -1], [0, d, 1]], { c: 'yellow', w: 3, dash: true, o: o3 }); }
      if (!flat) { const h = s / Math.sin(ph); if (Math.abs(h) < 1.3) G.dot([0, 0, h], { c: 'ink', r: 7, o: o3 }); }
      const say = flat ? (par ? 'no solution' : 'a line of solutions') : 'one solution'; words(g, say, 386, 22, { align: 'right', c: flat ? (par ? 'red' : 'yellow') : 'ink', o: at(1) }); note(g, par ? '0 = 5' : '0 = 0', 386, 46, 70, { align: 'right', c: par ? 'red' : 'yellow', o: flat && (at(3) > 0) ? Math.max(at(3) * (1 - at(4)), at(5), 0) * (1 - end) : 0 });
    },
  },
  6.3: {
    title: 'Undoing a 2 by 2 matrix', view: V,
    beats: [
      { say: 'The columns of $A$ are $\\vec p = (a, c)$ in green and $\\vec q = (b, d)$ in pink. To undo $A$ we need the mix of them that lands on $(1, 0)$.' },
      { say: 'Take $d$ copies of $\\vec p$ and take away $c$ copies of $\\vec q$. The heights are $dc$ and $cd$, so they cancel.', move: 4 },
      { say: 'What is left lies along the axis, at $ad - bc$. The same trick with $-b$ of $\\vec p$ and $a$ of $\\vec q$ cancels the other entry.', move: 4 },
      { say: 'Write the two recipes as columns: $\\begin{pmatrix}d & -b\\\\ -c & a\\end{pmatrix}$. $A$ sends it to $ad - bc$ times the identity.' },
      { say: 'We wanted 1, not $D = ad - bc$. Divide by $D$ and that is the inverse: swap $a$ and $d$, change the signs of $b$ and $c$, divide.', move: 4 },
      { say: 'Turn $\\vec q$ onto the line of $\\vec p$. Both recipes land on $\\vec 0$, so $D = 0$ and there is nothing to divide by.', move: 5 },
      { say: 'Drag the columns. The two recipes always end on the axes, at the same distance from the origin.' },
    ],
    state: { p: [2, 1], q: [1, 2] }, drag: [grab('p', [-2.2, 2.2, -1.7, 1.7]), grab('q', [-2.2, 2.2, -1.7, 2.2])],
    draw(g, at, v) {
      const end = at(6), bad = at(5) * (1 - end), p = mix([2, 1], v.p, end), q = mix(mix([1, 2], [1.6, 0.8], bad), v.q, end), [a, c] = p, [b, d] = q, D = a * d - b * c, k = at(4) * (1 - at(5)) * (Math.abs(D) > 0.01 ? 1 - 1 / D : 0), sc = 1 - k;
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.axes({ step: 0, o: 0.5 });
      const s1 = at(1), s2 = at(2), leg = (u, w, m1, m2, s, col) => { if (s <= 0) return; const m = by(sc * m1, u), e = add(m, by(sc * m2, w)); g.arrow(O, m, { c: 'green', w: 2.5, upto: during(s, 0, 0.45), o: 0.75 }); if (s > 0.45) g.arrow(m, mix(m, e, during(s, 0.45, 0.9)), { c: 'pink', w: 2.5, o: 0.75 }); if (s > 0.9) { g.arrow(O, e, { c: col, w: 5 }); g.dot(e, { c: col, r: 6 }); } };
      leg(p, q, d, -c, s1, 'yellow'); leg(p, q, -b, a, s2, 'blue'); g.arrow(O, p, { c: 'green', w: 5, upto: at(0) }); g.arrow(O, q, { c: 'pink', w: 5, upto: at(0) });
      note(g, `A = ${mat([a, b, c, d])}`, 14, 268, 140, { t: 46, size: 14, o: at(0) }); note(g, `ad - bc = ${n2(D)}`, 386, 276, 130, { align: 'right', c: Math.abs(D) < 0.02 ? 'red' : 'yellow', o: at(2) }); note(g, `A\\begin{pmatrix}d & -b\\\\ -c & a\\end{pmatrix} = \\begin{pmatrix}D & 0\\\\ 0 & D\\end{pmatrix}`, 386, 228, 220, { align: 'right', t: 46, size: 14, o: at(3) * (1 - at(4)) }); note(g, 'A^{-1} = \\frac1D\\begin{pmatrix}d & -b\\\\ -c & a\\end{pmatrix}', 386, 228, 170, { align: 'right', t: 46, size: 14, o: at(4) });
    },
  },
  7.1: {
    title: 'Down the staircase, then back up', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Three equations in three unknowns, with only the numbers written down. The last column holds the right-hand sides.' },
      { say: 'The first pivot is 2. Take 2 of row 1 from row 2, and add row 1 to row 3. Below the pivot there are now only zeros.', move: 5 },
      { say: 'Row 1 is finished. What remains is a smaller system in $y$ and $z$ alone, and the same move works again.' },
      { say: 'The second pivot is 1. Take row 2 from row 3. Now each row starts further right than the one above: a staircase.', move: 4 },
      { say: 'The bottom row has a single unknown: $2z = 4$, so $z = 2$. Put it into the row above: $y + 3 \\cdot 2 = 5$, so $y = -1$.', move: 5 },
      { say: 'Once more, with both known: $2x + (-1) - 2 = -1$, so $x = 1$. Down to clear, back up to solve. That is all of elimination.', move: 4 },
      { say: 'Choose how much of row 1 to take from row 2. Only one amount puts a zero under the pivot. How do you find it from the numbers?' },
    ],
    controls: [slider('m', 'times row 1', 0, 4, 0.5, 1, n1)],
    draw(g, at, v) {
      const end = at(6), A0 = [[2, 1, -1, -1], [4, 3, 1, 3], [-2, 0, 6, 10]], s = at(1), A1 = lower(lower(A0, 1, 0, 2, during(s, 0, 0.45)), 2, 0, -1, during(s, 0.55, 1)), A2 = lower(A1, 2, 1, 1, at(3)), A = end > 0 ? lower(A0, 1, 0, v.m * end) : A2;
      const stair = at(3) * (1 - end), small = during2(at, 2, 3), X = 40, Y = 62, W = 56, T = 42; sheet(g, A, X, Y, { w: W, t: T, size: 20, bar: 3, o: at(0), each: (i, j) => { const piv = (i === 0 && j === 0 && at(1) > 0) || (i === 1 && j === 1 && at(3) > 0) || (i === 2 && j === 2 && at(4) > 0); const dead = end < 0.5 && ((j === 0 && i > 0 && at(1) > 0.99) || (j === 1 && i === 2 && at(3) > 0.99)); return { c: end > 0.5 ? (i === 1 && j === 0 && Math.abs(A[1][0]) < 0.01 ? 'yellow' : i === 1 ? 'pink' : i === 0 ? 'green' : 'soft') : piv ? 'yellow' : dead ? 'soft' : 'ink', o: end < 0.5 && i === 0 && small > 0 ? 1 - 0.65 * small : 1, fill: piv && end < 0.5 ? 'yellow' : null, deep: 0.18 }; } });
      hud(g); ['x', 'y', 'z'].forEach((t, j) => g.tex(t, [X + W * (j + 0.5), 44], { c: 'soft', o: at(0) })); if (small > 0) g.rect(X + W, Y + T, 3 * W, 2 * T, { c: 'blue', w: 2.5, fill: 0.06, o: small });
      if (stair > 0) g.line([[X, Y], [X, Y + T], [X + W, Y + T], [X + W, Y + 2 * T], [X + 2 * W, Y + 2 * T], [X + 2 * W, Y + 3 * T]], { c: 'yellow', w: 3, upto: stair, o: 1 - end });
      const up = [[4, 'z = 2', 2, during(at(4), 0, 0.4)], [4, 'y = -1', 1, during(at(4), 0.5, 1)], [5, 'x = 1', 0, at(5)]]; for (const [, t, i, o] of up) g.tex(t, [330, Y + T * (i + 0.5)], { c: 'green', size: 18, o: o * (1 - end) });
      g.text(end > 0.5 ? `row 2 minus ${n1(v.m)} times row 1` : at(3) > 0.02 ? 'row 3 minus row 2' : during(s, 0.55, 1) > 0 ? 'row 3 plus row 1' : 'row 2 minus 2 times row 1', [X, 218], { align: 'left', size: 15, c: 'pink', o: Math.max(at(1) * (1 - Math.min(1, 3 * at(2))), at(3) * (1 - Math.min(1, 3 * at(4))), end) });
      if (end > 0.5) g.text(Math.abs(A[1][0]) < 0.01 ? 'cleared' : 'not cleared yet', [X, 244], { align: 'left', size: 15, c: Math.abs(A[1][0]) < 0.01 ? 'yellow' : 'soft' });
    },
  },
  7.2: {
    title: 'When a step of the staircase is missing', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'After clearing the first column, the next pivot place holds a 0. A zero can’t clear anything below it.' },
      { say: 'But there is a 3 further down in the same column. Swap the two rows. Equations can stand in any order, so nothing is lost.', move: 4 },
      { say: 'Sometimes the whole row on the left is 0. If the right-hand side isn’t, the row says $0 = 4$. No $x, y, z$ can do that: no solution.', move: 4 },
      { say: 'If the right-hand side is 0 as well, the row says nothing. Two equations are left for three unknowns, so column $z$ has no pivot.', move: 4 },
      { say: 'Now tidy upwards: divide each row by its pivot, then clear above the pivots too. This is the reduced form.', move: 6 },
      { say: 'It can be read off. $z$ is free: choose it, and then $x = 5 - 2z$ and $y = 1 + z$ are forced. One solution for every $z$.' },
      { say: 'Set the last right-hand side and choose $z$. When does choosing $z$ make sense at all?' },
    ],
    controls: [slider('b', 'last entry', -3, 3, 1, 0, n1), slider('z', '$z$', -3, 3, 0.5, -1.5, n1)],
    draw(g, at, v) {
      const end = at(6), X = 40, Y = 62, W = 56, T = 42, sw = at(1), B0 = [[1, 2, 0, 7], [0, 0, 2, 6], [0, 3, -3, 3]], gone = at(2) > 0, last = mix(4 * (1 - at(3)), v.b, end), t = at(4), A = [[1, 2, 0, 7], [0, 3, -3, 3], [0, 0, 0, last]], R1 = A.map((w, i) => (i === 1 ? w.map((x) => x / mix(1, 3, during(t, 0, 0.45))) : w)), R = lower(R1, 0, 1, 2, during(t, 0.55, 1)), cur = gone ? R : B0;
      const yOf = (i) => (gone ? i : i === 0 ? 0 : i === 1 ? 1 + sw : 2 - sw); cur.forEach((row, i) => { const y = Y + T * yOf(i); if (!gone || i < 2 || true) sheet(g, [row], X + (i > 0 && !gone ? 0 : 0), y, { w: W, t: T, size: 20, bar: 3, o: at(0) * (gone && i === 2 && at(2) < 1 ? during(at(2), 0.3, 1) : 1), each: (_, j) => { const zeroRow = gone && i === 2; const piv = gone && ((i === 0 && j === 0) || (i === 1 && j === 1)); return { c: zeroRow ? (Math.abs(last) > 0.05 ? 'red' : 'soft') : piv ? 'yellow' : !gone && i === 1 && j === 1 ? 'red' : !gone && i === 2 && j === 1 ? 'yellow' : 'ink', fill: gone && j === 2 && i < 2 && at(3) > 0 ? 'green' : !gone && i === 1 && j === 1 ? 'red' : null, deep: 0.16 }; } }); });
      hud(g); ['x', 'y', 'z'].forEach((q, j) => g.tex(q, [X + W * (j + 0.5), 44], { c: j === 2 && at(3) > 0.5 ? 'green' : 'soft', o: at(0) }));
      const bad = Math.abs(last) > 0.05, ok = gone && !bad; g.text(!gone ? 'swap rows 2 and 3' : bad ? `0 = ${n1(last).replace('-', '−')}: no solution` : 'z is free', [X, 214], { align: 'left', size: 16, c: bad && gone ? 'red' : gone ? 'green' : 'pink', o: Math.max(gone ? Math.max(during(at(2), 0.5, 1), 0) : sw, 0) });
      const z = mix(1, v.z, end), show = Math.max(at(5), end) * (ok ? 1 : 0); g.tex(`x = 5 - 2z = ${n1(5 - 2 * z)}`, [X, 240], { align: 'left', o: show }); g.tex(`y = 1 + z = ${n1(1 + z)}`, [X, 266], { align: 'left', o: show }); g.tex(`z = ${n1(z)}`, [250, 253], { align: 'left', c: 'green', o: show });
    },
  },
  8.1: {
    title: 'One product, seen by columns, rows and layers', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Two tables and their product. The usual rule makes one entry at a time: a row of $A$ against a column of $B$.' },
      { say: 'Look at a whole column instead. The first column of $B$ is a recipe: 2 of the green column and 1 of the pink. That is column 1 of $AB$.', move: 4 },
      { say: 'Each column of $B$ is another recipe for the same two columns. So every column of $AB$ is a mix of the columns of $A$.', move: 5 },
      { say: 'Read by rows and it works the other way round: row 3 of $A$ says take 3 of the first row of $B$ and 1 of the second.', move: 4 },
      { say: 'Now split the work differently. The green column times the first row of $B$ is a whole table by itself, a layer of rank 1.', move: 4 },
      { say: 'The pink column times the second row is another. Add the two layers and the product is complete. Four views, one table.', move: 5 },
      { say: 'Fade the layers in and out. In a single layer, how do the columns compare with one another?' },
    ],
    controls: [slider('p', 'layer 1', 0, 1, 0.05, 1, n2), slider('q', 'layer 2', 0, 1, 0.05, 0, n2)],
    draw(g, at, v) {
      const end = at(6), A = [[1, 2], [0, 1], [3, 1]], B = [[2, 1, 0], [1, 3, 1]], C = mulM(A, B), l1 = mulM(A.map((w) => [w[0]]), [B[0]]), l2 = mulM(A.map((w) => [w[1]]), [B[1]]), lay = Math.max(at(4), end), p = mix(at(4), v.p, end), q = mix(at(5), v.q, end), P = lay > 0 ? l1.map((w, i) => w.map((x, j) => p * x + q * l2[i][j])) : C;
      const slide = 2 * at(2), col = Math.round(slide), rowBeat = at(3) > 0 && at(4) === 0, byCol = at(1) > 0 && at(3) === 0, W = 36, T = 34;
      sheet(g, A, 24, 66, { w: W, t: T, size: 17, o: at(0), each: (i, j) => ({ c: j ? 'pink' : 'green', fill: rowBeat && i === 2 ? 'yellow' : null, o: lay > 0 && end < 0.5 && at(5) === 0 && j === 1 ? 0.35 : 1 }) });
      sheet(g, B, 122, 83, { w: W, t: T, size: 17, o: at(0), each: (i, j) => ({ c: rowBeat || lay > 0 ? (i ? 'pink' : 'green') : 'ink', o: lay > 0 && end < 0.5 && at(5) === 0 && i === 1 ? 0.35 : 1 }) }); if (byCol) for (const [x, y, k] of [[122, 83, 2], [268, 66, 3]]) g.rect(x + slide * W + 2, y + 2, W - 4, k * T - 4, { c: 'yellow', w: 0, fill: 0.3, o: at(1) });
      hud(g); g.tex('A', [60, 48], { c: 'soft', o: at(0) }); g.tex('B', [176, 48], { c: 'soft', o: at(0) }); g.tex('=', [246, 117], { o: at(0) }); g.tex('AB', [322, 48], { c: 'soft', o: at(0) });
      sheet(g, P, 268, 66, { w: W, t: T, size: 17, o: at(0), each: (i, j) => ({ o: at(1) === 0 ? (i === 0 && j === 0 ? 1 : 0.15 + 0.85 * during(at(0), 0.7, 1) * 0) : byCol ? (j < col || (j === col) ? 1 : 0.15) : rowBeat ? (i === 2 ? 1 : 0.3) : 1, fill: rowBeat && i === 2 ? 'yellow' : null }) });
      const rec = B.map((w) => w[col]); g.tex(`${rec[0]}\\begin{pmatrix}1\\\\ 0\\\\ 3\\end{pmatrix} + ${rec[1]}\\begin{pmatrix}2\\\\ 1\\\\ 1\\end{pmatrix} = \\begin{pmatrix}${C.map((w) => w[col]).join('\\\\ ')}\\end{pmatrix}`, [200, 228], { size: 15, o: byCol ? at(1) : 0 });
      g.tex('3\\,(2, 1, 0) + 1\\,(1, 3, 1) = (7, 6, 1)', [200, 228], { size: 16, o: rowBeat ? at(3) : 0 }); const lt = (a, b) => `\\begin{pmatrix}${a.join('\\\\ ')}\\end{pmatrix}\\begin{pmatrix}${b.join(' & ')}\\end{pmatrix}`; g.tex(lt([1, 0, 3], B[0]), [110, 228], { size: 15, c: 'green', o: lay * (0.36 + 0.64 * p) }); g.tex('+', [200, 228], { o: Math.max(at(5), end) }); g.tex(lt([2, 1, 1], B[1]), [290, 228], { size: 15, c: 'pink', o: Math.max(at(5), end) * (0.36 + 0.64 * q) });
      g.tex('1 \\cdot 2 + 2 \\cdot 1 = 4', [200, 228], { o: at(0) * (1 - Math.min(1, 4 * at(1))) });
    },
  },
  8.2: {
    title: 'Turning a matrix into its inverse', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'The columns of $A^{-1}$ solve $A\\vec x = \\vec e_1$, $A\\vec x = \\vec e_2$ and $A\\vec x = \\vec e_3$. The left sides are the same, so solve all three at once.' },
      { say: 'Put $A$ beside $I$ and eliminate. Each step acts on the whole row, so the right half keeps a record of the work.', move: 5 },
      { say: 'The staircase is done. Now clear upwards, from the last pivot to the first.', move: 5 },
      { say: 'The left half has become $I$. Every step multiplied both halves by the same matrix, and together those steps turned $A$ into $I$.' },
      { say: 'So what they did to $I$ is exactly $A^{-1}$. That is the right half. No separate formula is needed.', move: 3 },
      { say: 'Lower the corner entry of $A$ from 2 to 1. The last row of the left half is all 0 while the right half isn’t: three systems with no solution.', move: 5 },
      { say: 'Move the corner entry towards 1. What happens to the numbers in the inverse just before it stops existing?' },
    ],
    controls: [slider('k', 'corner of A', 0.5, 3, 0.05, 2, n2)],
    draw(g, at, v) {
      const end = at(6), sing = at(5) * (1 - end), k = mix(mix(2, 1, at(5)), v.k, end), M0 = [[1, 1, 0, 1, 0, 0], [1, 2, 1, 0, 1, 0], [0, 1, k, 0, 0, 1]], s1 = at(5) > 0 ? 1 : at(1), s2 = at(5) > 0 && end < 0.5 ? 0 : end > 0.5 ? 1 : at(2);
      const M1 = lower(lower(M0, 1, 0, 1, during(s1, 0, 0.45)), 2, 1, 1, during(s1, 0.55, 1)), pv = M1[2][2], ok = Math.abs(pv) > 1e-6, M2 = end > 0.5 && ok ? M1.map((w, i) => (i === 2 ? w.map((x) => x / pv) : w)) : M1, M3 = end > 0.5 && !ok ? M1 : lower(lower(M2, 1, 2, 1, during(s2, 0, 0.45)), 0, 1, 1, during(s2, 0.55, 1));
      const dead = Math.abs(pv) < 0.02 && at(5) > 0; sheet(g, M3, 34, 80, { w: 55, t: 42, size: 18, bar: 3, o: at(0), each: (i, j) => ({ c: dead && i === 2 ? 'red' : j < 3 ? (i === j && at(1) > 0.5 ? 'yellow' : 'ink') : at(4) > 0 ? 'green' : 'ink', fill: at(4) > 0 && j > 2 && !dead ? 'green' : null, deep: 0.14 * at(4) }) });
      hud(g); g.tex(at(3) > 0 && !sing && !dead ? 'I' : at(1) > 0 ? '\\text{left half}' : 'A', [116, 58], { c: 'soft', o: at(0) }); g.tex(at(4) > 0 && !sing && !dead ? 'A^{-1}' : at(1) > 0 ? '\\text{right half}' : 'I', [282, 58], { c: at(4) > 0 && !dead ? 'green' : 'soft', o: at(0) });
      const t = end > 0.5 ? (dead ? 'no inverse' : `last pivot: ${n2(pv).replace('-', '−')}`) : at(5) > 0.5 ? '0 0 0 on the left, 1 −1 1 on the right' : at(3) > 0 ? '' : at(2) > 0.5 ? 'row 1 minus row 2' : at(2) > 0 ? 'row 2 minus row 3' : at(1) > 0.5 ? 'row 3 minus row 2' : 'row 2 minus row 1'; g.text(t, [34, 232], { align: 'left', size: 15, c: dead ? 'red' : 'pink', o: at(1) }); g.tex('E\\,[\\,A \\mid I\\,] = [\\,EA \\mid E\\,] = [\\,I \\mid A^{-1}\\,]', [200, 262], { o: at(3) * (1 - Math.min(1, 3 * at(5))) });
    },
  },
  8.3: {
    title: 'One failure, many symptoms', view: V,
    beats: [
      { say: 'A 2 by 2 matrix, its two columns and the area they span. This one can be undone, and there are many ways to say so.' },
      { say: 'The columns are independent, they reach the whole plane, the area is not 0, only $\\vec 0$ goes to $\\vec 0$, and elimination finds 2 pivots.', move: 5 },
      { say: 'Turn the pink column. Nothing on the list gives way until the two columns line up. Then everything fails at once.', move: 6 },
      { say: 'It has to. All of it hangs on the number of pivots. With a pivot in every column no unknown is free, so only $\\vec 0$ goes to $\\vec 0$.' },
      { say: 'For a square matrix that is also a pivot in every row, so every target is reached. One count, read by columns and by rows.' },
      { say: 'So any one test settles all the others. That is only true for square matrices: a tall one can pass some and fail the rest.' },
      { say: 'Turn the pink column. Can you make a single line of the list fail by itself?' },
    ],
    controls: [slider('a', 'pink direction', 0, 200, 1, 80, deg)],
    draw(g, at, v) {
      const end = at(6), th = mix(mix(95, 26.565, at(2)) + 40 * Math.max(at(3), 0) * (1 - end) * 0, v.a, end), bent = at(3) > 0 && end < 0.5, a = mix(th, 80, bent ? during(at(3), 0, 1) * 1 : 0), p = [2, 1], q = ray(a, 2), D = area(p, q), ok = Math.abs(D) > 0.08, pan = [0, 0, 190, 300];
      g.panel(pan, [-2.6, 2.6, -4.1, 4.1], () => { g.grid([p[0], q[0], p[1], q[1]], { c: ok ? 'blue' : 'red', o: 0.25, n: 7 }); g.poly([O, p, add(p, q), q], { c: 'yellow', fill: 0.25, w: 1.5, o: at(0) }); g.arrow(O, p, { c: 'green', w: 5, upto: at(0) }); g.arrow(O, q, { c: 'pink', w: 5, upto: at(0) }); }, false);
      hud(g); g.line([[196, 20], [196, 280]], { c: 'faint', w: 1.5 }); const L = ok ? ['independent columns', 'every target reached', `area ${n2(Math.abs(D))}`, 'only 0 goes to 0', '2 pivots', 'an inverse exists'] : ['dependent columns', 'most targets missed', 'area 0', 'a whole line goes to 0', '1 pivot', 'no inverse'];
      L.forEach((t, i) => { const o = during(at(1), i / 7, (i + 2) / 7), y = 52 + 38 * i; g.dot([216, y], { c: ok ? 'green' : 'red', r: 6, o }); g.text(t, [232, y], { align: 'left', size: 14, c: ok ? 'ink' : 'red', o }); });
      const hub = Math.max(at(3), at(4)) * (1 - at(5)); if (hub > 0) g.rect(204, 52 + 38 * 4 - 15, 184, 30, { c: 'yellow', w: 2, fill: 0.06, o: hub }); if (at(4) > 0) g.rect(204, 52 + 38 - 15, 184, 30, { c: 'yellow', w: 2, fill: 0.06, o: during2(at, 4, 5) }); if (at(5) > 0) g.rect(204, 34, 184, 226, { c: 'yellow', w: 1.5, fill: 0.03, o: at(5) * (1 - end) });
    },
  },
  8.4: {
    title: 'Grouping is free, undoing is backwards', view: [-0.8, 9.2, -2.4, 5.1],
    beats: [
      { say: 'A flag goes through three machines in a row: first $C$, then $B$, then $A$. That is the product $ABC$, read from the right.', move: 5 },
      { say: 'You may build the last two into one machine, $AB$, and feed it what comes out of $C$. The flag ends in the same place.', move: 3 },
      { say: 'Or build the first two into one, $BC$. Again the same place. The flag passes the same stations, however you group them.', move: 3 },
      { say: 'That is why $(AB)C = A(BC)$. Matrix multiplication is doing one thing after another, and brackets don’t change what is done.' },
      { say: 'To undo it all, walk back from the last station. $A$ was done last, so $A^{-1}$ has to come first, then $B^{-1}$, then $C^{-1}$.', move: 5 },
      { say: 'So $(ABC)^{-1} = C^{-1}B^{-1}A^{-1}$. Socks, then shoes. To undo it: shoes, then socks.' },
      { say: 'Walk the flag along and back. What would $A^{-1}$ do if you used it at the wrong station?' },
    ],
    controls: [slider('k', 'steps', 0, 6, 0.1, 3, n1)],
    draw(g, at, v) {
      const end = at(6), C = rot(90), B = [1, 0.7, 0, 1], A = [1.2, 0, 0, 0.7], Ms = [[1, 0, 0, 1], C, mm(B, C), mm(A, mm(B, C))], xs = [0.4, 3.1, 5.7, 8.1], k = end > 0 ? end * (v.k <= 3 ? v.k : 6 - v.k) : at(4) > 0 ? 3 * (1 - at(4)) : 3 * at(0), back = end > 0 ? v.k > 3 : at(4) > 0, i = Math.min(2, Math.floor(k)), f = during(k - i, 0, 1);
      const ends = (j) => (j === 0 ? 0 : j); g.line([[-0.6, 0], [9, 0]], { c: 'faint', w: 1.5 }); xs.forEach((x, j) => { g.dot([x, 0], { c: 'soft', r: 4 }); if (at(0) * 3 >= ends(j) - 0.01 || end > 0) flagOf(g, Ms[j], { at: [x, 0.15], c: 'soft', fill: 0.12, w: 1.2, o: 0.6 }); });
      const nm = back ? ['C^{-1}', 'B^{-1}', 'A^{-1}'] : ['C', 'B', 'A']; for (let j = 0; j < 3; j++) { const m = (xs[j] + xs[j + 1]) / 2; g.tex(nm[j], [m, -0.8], { c: back ? 'pink' : 'green', o: at(0) }); g.arrow([back ? xs[j + 1] - 0.3 : xs[j] + 0.3, -0.35], [back ? xs[j] + 0.3 : xs[j + 1] - 0.3, -0.35], { c: back ? 'pink' : 'green', w: 2.5, o: at(0) }); }
      const arc = (a, b, s, h, t, c) => { if (s <= 0) return; const pts = Array.from({ length: 41 }, (_, n) => [mix(a, b, n / 40), 2.2 + h * Math.sin((Math.PI * n) / 40)]); g.line(pts, { c, w: 3, upto: s }); g.tex(t, [(a + b) / 2, 2.2 + h], { c, dy: -12, o: s }); }; const go = 1 - Math.min(1, 4 * at(4)); arc(xs[1], xs[3], at(1) * go, 1.4, 'AB', 'yellow'); arc(xs[0], xs[2], at(2) * go, 1.4, 'BC', 'blue');
      const M = mix(Ms[i], Ms[i + 1], f); flagOf(g, M, { at: [mix(xs[i], xs[i + 1], f), 0.15], c: 'ink', o: 1 }); note(g, '(AB)C = A(BC)', 14, 280, 130, { c: 'yellow', o: during2(at, 3, 4) }); note(g, '(ABC)^{-1} = C^{-1}B^{-1}A^{-1}', 14, 280, 210, { c: 'pink', o: at(5) });
    },
  },
  9.2: {
    title: 'A pivot that is missing', view: V,
    beats: [
      { say: 'The rows of a matrix as arrows, green for row 1 and pink for row 2. Elimination slides pink along the direction of green onto the vertical axis.', move: 4 },
      { say: 'If green has first entry 0, it points straight up. Sliding along it never moves pink sideways, so its first entry can’t be cleared.', move: 4 },
      { say: 'Exchange the rows. Now the arrow with a first entry comes first, and there is nothing left to do.', move: 4 },
      { say: 'The exchange is a permutation matrix $P$, so the record is $PA = LU$. All exchanges can be done before elimination starts.' },
      { say: 'When does an invertible $A$ have $A = LU$ without exchanges? When there is a pivot at every stage: each top left corner, of size 1, 2, 3 and so on, is invertible.' },
      { say: 'Move green’s first entry towards 0 and watch the multiplier. Why would a computer exchange the rows long before it reaches 0?' },
    ],
    controls: [slider('p', 'first entry of row 1', -1, 2, 0.05, 0.4, n2)],
    draw(g, at, v) {
      const end = at(5), p0 = mix(1.5, 0, at(1)), g1 = end > 0 ? [v.p, 1.5] : [p0, 1.5], r2 = [3, 1], swap = at(2) * (1 - end), a = mix(g1, r2, swap), b = mix(r2, g1, swap), busy = swap > 0 && swap < 1, l = Math.abs(a[0]) > 0.02 ? b[0] / a[0] : null, land = l === null ? null : sub(b, by(l, a));
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.line([[0, -4], [0, 4]], { c: 'soft', w: 2 });
      through(g, b, a, { c: 'soft', w: 1.5, dash: true, o: at(0) }); g.arrow(O, a, { c: 'green', w: 5, upto: during(at(0), 0, 0.4) }); const s = at(1) > 0 && end === 0 ? 1 : during(at(0), 0.4, 1); g.arrow(O, b, { c: 'pink', w: 5, upto: during(at(0), 0, 0.4) });
      if (land && !busy && Math.abs(land[1]) < 40) { g.arrow(b, mix(b, land, s), { c: 'yellow', w: 3, o: s > 0 ? 0.9 : 0 }); g.arrow(O, land, { c: 'yellow', w: 3.5, o: s > 0.95 ? 0.9 : 0 }); g.dot(land, { c: 'yellow', r: 6, o: s > 0.95 ? 1 : 0 }); }
      note(g, l === null ? '\\text{multiplier: none, }3 \\div 0' : `\\ell = ${n1(b[0])} \\div ${n2(a[0])} = ${n1(l)}`, 386, 24, 190, { align: 'right', c: l === null ? 'red' : 'yellow', o: at(0) }); note(g, 'PA = LU', 14, 24, 80, { c: 'yellow', o: at(3) * (1 - end) });
      const co = during2(at, 4, 5); if (co > 0) { sheet(g, [['*', '*', '*'], ['*', '*', '*'], ['*', '*', '*']], 292, 196, { w: 30, t: 28, o: co }); const k = 1 + Math.min(2, Math.floor(at(4) * 2.99)); g.rect(292, 196, 30 * k, 28 * k, { c: 'yellow', w: 2.5, fill: 0.12, o: co }); }
    },
  },
  9.3: {
    title: 'Lean, stretch, lean', view: [-0.9, 5.1, -0.75, 3.75],
    beats: [
      { say: 'A unit square and where $A = \\begin{pmatrix}2 & 1\\\\ 1 & 2\\end{pmatrix}$ sends it. Elimination takes this map apart into three simple ones.' },
      { say: 'Divide each row of $U$ by its pivot. What is left has 1s on its diagonal: a sideways lean that keeps the area.', move: 4 },
      { say: 'Next the pivots themselves, 2 across and 1.5 up. This diagonal matrix $D$ is the only step that changes any area.', move: 4 },
      { say: 'Last comes $L$, a lean upwards by the multiplier. The square has arrived, so $A = LDU$.', move: 4 },
      { say: 'The two leans keep area, so the area is $2 \\times 1.5 = 3$: the determinant is the product of the pivots.' },
      { say: 'Here $A$ is symmetric, and both leans are by $\\frac12$. That always happens: $A = LDL^{\\mathsf T}$, half the storage and half the work.' },
      { say: 'Change the two corner entries. When do the leans agree, and when does the second pivot vanish?' },
    ],
    controls: [slider('b', 'top right', -1, 3, 0.1, 1.6, n1), slider('c', 'bottom left', -1, 1.5, 0.1, 0.6, n1)],
    draw(g, at, v) {
      const end = at(6), b = mix(1, v.b, end), c = mix(1, v.c, end), u = b / 2, l = c / 2, d2 = 2 - (b * c) / 2, s1 = at(1), s2 = at(2), s3 = at(3), M = mm([1, 0, l * s3, 1], mm([mix(1, 2, s2), 0, 0, mix(1, d2, s2)], [1, u * s1, 0, 1])), A = [2, b, c, 2], sq = [[0, 0], [1, 0], [1, 1], [0, 1]];
      g.axes({ step: 1, o: 0.6 }); g.poly(sq.map((p) => ap(A, p)), { c: 'soft', fill: 0.06, w: 1.5, o: at(0) * (1 - s3 * 0.99) }); g.grid(M, { c: 'blue', o: 0.2, n: 3 }); g.poly(sq.map((p) => ap(M, p)), { c: 'yellow', fill: 0.3, w: 2.5, o: at(0) }); g.arrow(O, [M[0], M[2]], { c: 'green', w: 4, o: at(0) }); g.arrow(O, [M[1], M[3]], { c: 'pink', w: 4, o: at(0) });
      const f = (m) => mat(m, (x) => String(Math.round(x * 100) / 100)), sz = { size: 13, t: 44 }; hud(g); const y = 30; note(g, `L = ${f([1, 0, l, 1])}`, 14, y, 112, { ...sz, c: 'blue', o: s3 }); note(g, `D = ${f([2, 0, 0, d2])}`, 142, y, 118, { ...sz, c: 'yellow', o: s2 }); note(g, `U = ${f([1, u, 0, 1])}`, 278, y, 112, { ...sz, c: 'pink', o: s1 }); note(g, `\\text{area }${n2(M[0] * M[3] - M[1] * M[2])}`, 386, 206, 90, { align: 'right', o: at(1) });
      note(g, `\\det A = 2 \\times ${n2(d2)} = ${n2(2 * d2)}`, 386, 230, 160, { align: 'right', o: at(4) }); note(g, 'A = LDL^{\\mathsf T}', 386, 178, 100, { align: 'right', c: 'yellow', o: Math.abs(b - c) < 0.05 ? at(5) : 0 });
    },
  },
  10.2: {
    title: 'Why the order flips', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'One entry of $AB$: row 2 of $A$ meets column 3 of $B$, and the result goes to row 2, column 3.' },
      { say: 'Flip all three tables over their diagonals. Rows become columns. The green row now stands up, and the pink column lies down.', move: 5 },
      { say: 'The same two must meet to give the same number. But a product takes a row on the left and a column on the right.', move: 3 },
      { say: 'So the pink one has to stand on the left: $B^{\\mathsf T}$ comes first. It gives row 3, column 2, just where the flip put the entry.', move: 4 },
      { say: 'That holds for every entry: $(AB)^{\\mathsf T} = B^{\\mathsf T}A^{\\mathsf T}$. The order flips because rows and columns trade places.' },
      { say: 'For a permutation matrix the rows are $\\vec e_1, \\vec e_2, \\dots$ in some order. A row of $P$ meets itself to give 1 and any other to give 0: $PP^{\\mathsf T} = I$.', move: 3 },
      { say: 'Choose the row and the column. Follow the entry to its place in the flipped product.' },
    ],
    controls: [slider('i', 'row of A', 1, 2, 1, 2), slider('j', 'column of B', 1, 3, 1, 3)],
    draw(g, at, v) {
      const end = at(6), A = [[1, 2], [3, 1]], B = [[2, 0, 1], [1, 1, 4]], C = mulM(A, B), i = end > 0.5 ? v.i - 1 : 1, j = end > 0.5 ? v.j - 1 : 2, W = 32, T = 30, f = at(1), perm = at(5) * (1 - end), o1 = 1 - Math.min(1, 3 * perm);
      const dim = 1 - 0.45 * f; const top = 52; sheet(g, A, 28, top, { w: W, t: T, size: 16, o: at(0) * o1 * dim, each: (a) => ({ c: a === i ? 'green' : 'ink', fill: a === i ? 'green' : null }) }); sheet(g, B, 114, top, { w: W, t: T, size: 16, o: at(0) * o1 * dim, each: (_, b) => ({ c: b === j ? 'pink' : 'ink', fill: b === j ? 'pink' : null }) }); sheet(g, C, 256, top, { w: W, t: T, size: 16, o: at(0) * o1 * dim, each: (a, b) => ({ c: a === i && b === j ? 'yellow' : 'ink', fill: a === i && b === j ? 'yellow' : null }) });
      hud(g); g.tex('A', [60, 34], { c: 'soft', o: at(0) * o1 }); g.tex('B', [162, 34], { c: 'soft', o: at(0) * o1 }); g.tex('=', [234, top + T], { o: at(0) * o1 }); g.tex('AB', [304, 34], { c: 'soft', o: at(0) * o1 });
      if (f > 0) { const s = at(3), At = flip(A), Bt = flip(B), Ct = flip(C), y = 164, xa = mix(28, 130, s), xb = mix(128, 34, s); sheet(g, At, xa, y + 15, { w: W, t: T, size: 16, o: f * o1, each: (_, b) => ({ c: b === i ? 'green' : 'ink', fill: b === i ? 'green' : null }) }); sheet(g, Bt, xb, y, { w: W, t: T, size: 16, o: f * o1, each: (a) => ({ c: a === j ? 'pink' : 'ink', fill: a === j ? 'pink' : null }) }); sheet(g, Ct, 272, y, { w: W, t: T, size: 16, o: f * o1, each: (a, b) => ({ c: a === j && b === i ? 'yellow' : 'ink', fill: a === j && b === i ? 'yellow' : null }) }); hud(g); g.tex('A^{\\mathsf T}', [xa + W, y + 108], { c: 'soft', o: f * o1 }); g.tex('B^{\\mathsf T}', [xb + W, y + 108], { c: 'soft', o: f * o1 }); g.tex(s > 0.9 ? '=' : at(2) > 0 ? '?' : '', [230, y + 44], { c: s > 0.9 ? 'ink' : 'red', o: f * o1 * Math.max(at(2), 0) }); g.tex('(AB)^{\\mathsf T}', [272 + W, y + 108], { c: 'soft', o: f * o1 }); }
      g.tex('(AB)^{\\mathsf T} = B^{\\mathsf T}A^{\\mathsf T}', [200, 142], { c: 'yellow', o: at(4) * o1 });
      if (perm > 0) { const P = [[0, 1, 0], [0, 0, 1], [1, 0, 0]]; sheet(g, P, 28, 100, { w: W, t: T, size: 17, o: perm, each: (a, b) => ({ c: P[a][b] ? 'green' : 'soft' }) }); sheet(g, flip(P), 146, 100, { w: W, t: T, size: 17, o: perm, each: (a, b) => ({ c: P[b][a] ? 'pink' : 'soft' }) }); sheet(g, mulM(P, flip(P)), 280, 100, { w: W, t: T, size: 17, o: perm, each: (a, b) => ({ c: a === b ? 'yellow' : 'soft' }) }); hud(g); g.tex('=', [262, 145], { o: perm }); g.tex('P', [76, 78], { c: 'soft', o: perm }); g.tex('P^{\\mathsf T}', [194, 78], { c: 'soft', o: perm }); g.tex('I', [328, 78], { c: 'soft', o: perm }); }
    },
  },
  10.3: {
    title: 'The straight part and the turning part', view: [-3.2, 3.2, -2.4, 2.4],
    beats: [
      { say: 'A matrix that is not symmetric, a unit vector $\\vec x$ in green, and its image $A\\vec x$ in yellow.' },
      { say: 'Average the matrix with its transpose: $S = \\frac12(A + A^{\\mathsf T})$. Half the difference is $K = \\frac12(A - A^{\\mathsf T})$. Together they make $A$ again.', move: 3 },
      { say: 'So the image splits: first $S\\vec x$ in blue, then $K\\vec x$ in pink. Look at the direction of the pink one.', move: 4 },
      { say: 'It is always at a right angle to $\\vec x$. Swapping the corners of $K$ changes its sign, so $\\vec x \\cdot K\\vec x$ equals minus itself.', move: 6 },
      { say: 'So $\\vec x \\cdot A\\vec x = \\vec x \\cdot S\\vec x$. The stretching lives in the symmetric part, and the other part only turns.' },
      { say: 'Turn $\\vec x$, and change the two corners of $A$. When does the pink arrow disappear?' },
    ],
    controls: [slider('t', 'angle of x', 0, 360, 1, 30, deg), slider('b', 'top right', -2, 2, 0.2, 1.4, n1), slider('c', 'bottom left', -2, 2, 0.2, -0.6, n1)],
    draw(g, at, v) {
      const end = at(5), b = mix(1.4, v.b, end), c = mix(-0.6, v.c, end), A = [1.5, b, c, 1.1], s = (b + c) / 2, k = (b - c) / 2, S = [1.5, s, s, 1.1], K = [0, k, -k, 0], th = mix(30 + 360 * at(3), v.t, end), x = ray(th), Sx = ap(S, x), Kx = ap(K, x), Ax = ap(A, x);
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.circle(O, 1, { c: 'soft', w: 1.2 }); g.line(Array.from({ length: 73 }, (_, i) => ap(A, ray(i * 5))), { c: 'yellow', w: 1.2, o: 0.35 * at(0) });
      const sp = at(2); g.arrow(O, Sx, { c: 'blue', w: 4, upto: during(sp, 0, 0.5), o: sp > 0 ? 1 : 0 }); if (sp > 0.5) g.arrow(Sx, mix(Sx, Ax, during(sp, 0.5, 1)), { c: 'pink', w: 4 }); g.arrow(O, by(1, Kx), { c: 'pink', w: 2, o: 0.5 * Math.max(at(3), 0) }); g.arrow(O, Ax, { c: 'yellow', w: 4, upto: during(at(0), 0.4, 1) }); g.arrow(O, x, { c: 'green', w: 5, upto: during(at(0), 0, 0.4) });
      if (at(3) > 0 && Math.abs(k) > 0.05) { const e = by(0.16, x), f = by(0.16 / (len(Kx) || 1), Kx); g.line([e, add(e, f), f], { c: 'ink', w: 1.5, o: at(3) }); }
      note(g, `A = ${mat(A)}`, 12, 28, 118, { t: 44, size: 11.5, o: at(0) }); note(g, `S = ${mat(S)}`, 142, 28, 116, { t: 44, size: 11.5, c: 'blue', o: at(1) }); note(g, `K = ${mat(K)}`, 388, 28, 116, { align: 'right', t: 44, size: 11.5, c: 'pink', o: at(1) }); note(g, `\\vec x \\cdot A\\vec x = {${n2(dot(x, Ax))}}`, 14, 280, 130, { c: 'yellow', o: at(4) }); note(g, `\\vec x \\cdot S\\vec x = {${n2(dot(x, Sx))}}`, 386, 280, 130, { align: 'right', c: 'blue', o: at(4) });
    },
  },
  10.4: {
    title: 'How many shuffles are there?', view: [0, 400, 300, 0], stretch: true,
    beats: [
      { say: 'Build a 3 by 3 permutation matrix row by row. Each row gets a single 1. For row 1 there are three columns to choose from.' },
      { say: 'Row 2 may not use the same column again, so each start leaves two choices. That makes $3 \\times 2$.', move: 4 },
      { say: 'The last row has to take the column that is left. So there are $3 \\times 2 \\times 1 = 6$ permutation matrices of size 3.', move: 4 },
      { say: 'In general there are $n!$. For $n = 5$ that is 120, for $n = 10$ it is 3,628,800, and for $n = 20$ more than $10^{18}$.' },
      { say: 'Each of the six moves things along arrows. Reverse the arrows and everything is back. Rows and columns trade places, so $P^{-1} = P^{\\mathsf T}$.', move: 4 },
      { say: 'Step through the six. Which of them are their own inverse?' },
    ],
    controls: [slider('k', 'which one', 1, 6, 1, 5)],
    draw(g, at, v) {
      const PS = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]], end = at(5), k = end > 0.5 ? v.k - 1 : 3, c = 15; hud(g); const X = (j) => 24 + 62 * j, up = 1 - at(4);
      const node = [[X(0.5) + 22, 46], [X(2.5) + 22, 46], [X(4.5) + 22, 46]]; node.forEach((p, t) => { const o = at(0) * during(at(0), t / 4, (t + 2) / 4); if (t >= 0) { g.line([[200, 14], [p[0], p[1] - 16]], { c: 'soft', w: 1.5, o }); for (let q = 0; q < 3; q++) g.rect(p[0] - 1.5 * c + q * c, p[1] - 14, c - 2, c - 2, { c: q === t ? 'yellow' : 'soft', w: 1, fill: q === t ? 0.9 : 0.1, o }); } });
      PS.forEach((p, j) => { const o = during(at(1), j / 8, (j + 3) / 8), x = X(j), y = 104; g.line([node[p[0]], [x + 22, y - 6]].map(([a, b], q) => (q ? [a, b] : [a, b + 6])), { c: 'soft', w: 1.2, o }); for (let i = 0; i < 3; i++) for (let q = 0; q < 3; q++) { const show = i < 2 ? 1 : during(at(2), j / 8, (j + 3) / 8), hit = p[i] === q; g.rect(x + q * c, y + i * c, c - 2, c - 2, { c: hit ? (i === 2 ? 'green' : 'yellow') : 'soft', w: 1, fill: hit ? 0.9 : 0.1, o: o * show * (at(4) > 0 && j !== k ? 0.4 : 1) }); } if (at(4) > 0 && j === k) g.rect(x - 5, y - 5, 3 * c + 8, 3 * c + 8, { c: 'pink', w: 2, fill: 0.05, o: at(4) }); });
      const f = at(3) * up; g.tex('3! = 6,\\quad 5! = 120,\\quad 10! = 3\\,628\\,800', [200, 210], { o: f, size: 17 }); g.tex('3 \\times 2 \\times 1 = 6', [200, 180], { o: at(2) * (1 - Math.min(1, 3 * at(4))), c: 'yellow' });
      const a = at(4); if (a > 0) { const p = PS[k], y0 = 182, y1 = 270, px = (j) => 70 + 56 * j, qx = (j) => 230 + 56 * j; for (let i = 0; i < 3; i++) { g.arrow([px(p[i]), y0 + 9], [px(i), y1 - 9], { c: 'yellow', w: 2.5, upto: during(a, 0, 0.5) }); g.arrow([qx(i), y0 + 9], [qx(p[i]), y1 - 9], { c: 'pink', w: 2.5, upto: during(a, 0.5, 1), o: a > 0.5 ? 1 : 0 }); for (const [f1, o] of [[px, a], [qx, during(a, 0.4, 0.8)]]) { g.dot([f1(i), y0], { c: 'ink', r: 5, o }); g.dot([f1(i), y1], { c: 'ink', r: 5, o }); } } const own = p.every((t, i) => p[t] === i); g.text(own ? 'its own inverse' : 'not its own inverse', [200, 166], { c: own ? 'green' : 'soft', o: end }); g.tex('P', [36, 226], { c: 'yellow', o: a }); g.tex('P^{\\mathsf T}', [376, 226], { c: 'pink', o: during(a, 0.5, 1) }); }
    },
  },
};
