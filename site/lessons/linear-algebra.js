import { seeded } from '../books/kit.js';
import { clamp, during, mix } from './stage.js';

const n1 = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '').replace(/^-0$/, '0'), n2 = (x) => (Math.round(x * 100) / 100).toFixed(2).replace(/^-0\.00$/, '0.00');
const O = [0, 0], RAD = Math.PI / 180, V = [-5, 5, -3.75, 3.75];
const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]], by = (k, p) => [k * p[0], k * p[1]], dot = (p, q) => p[0] * q[0] + p[1] * q[1], len = (p) => Math.hypot(p[0], p[1]), area = (p, q) => p[0] * q[1] - p[1] * q[0];
const ap = (m, p) => [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]], mm = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
const rot = (t) => [Math.cos(t * RAD), -Math.sin(t * RAD), Math.sin(t * RAD), Math.cos(t * RAD)], ray = (t, r = 1) => [r * Math.cos(t * RAD), r * Math.sin(t * RAD)];
/** The amounts of u and w that make p. */
const amounts = (p, u, w) => { const d = area(u, w); return Math.abs(d) < 1e-9 ? [0, 0] : [area(p, w) / d, area(u, p) / d]; };
const pair = (p) => `(${n1(p[0])}, ${n1(p[1])})`, col = (p) => `\\begin{pmatrix}${n1(p[0])}\\\\ ${n1(p[1])}\\end{pmatrix}`, mat = (m, f = n1) => `\\begin{pmatrix}${f(m[0])} & ${f(m[1])}\\\\ ${f(m[2])} & ${f(m[3])}\\end{pmatrix}`;
/** A whole line through p in direction d. */
const through = (g, p, d, o) => { const k = 14 / (len(d) || 1); g.line([sub(p, by(k, d)), add(p, by(k, d))], o); };
/** The line ax + by = c. */
const row = (g, a, b, c, o) => { const s = a * a + b * b; if (s > 1e-9) through(g, [(a * c) / s, (b * c) / s], [-b, a], o); };
/** Stage pixels, y downwards, for captions. */
const hud = (g) => g.view([0, 400, 300, 0], true);
/** A caption in stage pixels on a dark plate w by t, so that grid lines don't run through it. */
const note = (g, s, x, y, w, { t = 24, align = 'left', ...o } = {}) => { hud(g); if ((o.o ?? 1) <= 0) return; g.rect({ left: x - 5, center: x - w / 2, right: x - w + 5 }[align], y - t / 2, w, t, { c: 'back', w: 0, fill: 0.86, o: o.o ?? 1 }); g.tex(s, [x, y], { align, ...o }); };
const grab = (k, [a, b, c, d] = [-4.6, 4.6, -3.3, 3.3]) => ({ at: (v) => v[k], set: (v, p) => { v[k] = [clamp(p[0], a, b), clamp(p[1], c, d)].map((x) => Math.round(x * 10) / 10); } });
/** A handle on something that can be dragged, once the reader is in charge. */
const grip = (g, p, end, c = 'yellow') => g.dot(p, { c, r: 4 + 8 * end, o: 0.45 * end });
/** A point of space seen from the side: x to the right, y going back, z up, turned by t degrees. */
const see = ([x, y, z], t = 25, tilt = 0.38) => { const c = Math.cos(t * RAD), s = Math.sin(t * RAD), u = c * x - s * y, w = s * x + c * y; return [u, z * Math.sqrt(1 - tilt * tilt) + w * tilt]; };
const slider = (id, label, min, max, step, value, format) => ({ id, label, min, max, step, value, ...(format ? { format } : {}) });

export default {
  1: {
    title: 'Two ways to read one system', view: V,
    beats: [
      { say: 'Two equations, two unknowns. What does solving them look like?' },
      { say: 'Read across first. Every point on this line makes the first equation true, and the other line does the same for the second.' },
      { say: 'Both are true at one point only, where the lines cross: $x = 2$, $y = 1$.' },
      { say: 'Now read down. The numbers beside $x$ make one arrow, the numbers beside $y$ make another, and the right-hand sides are a target.' },
      { say: 'The question has changed: how much of each arrow does it take to reach the target?' },
      { say: 'Two of the first and one of the second. The same answer, but this picture still works with a thousand unknowns.' },
      { say: 'Set $x$ and $y$ yourself. When the arrows reach the target, both equations hold.' },
    ],
    controls: [slider('x', '$x$', -1, 3, 0.1, 1, n1), slider('y', '$y$', -2, 2, 0.1, -1, n1)],
    draw(g, at, v) {
      const end = at(6), a = [2, 1], b = [-1, 1], ask = at(4) * 2 * Math.PI, x = mix(mix(1 + 0.8 * Math.sin(ask), 2, at(5)), v.x, end), y = mix(1 - 0.9 * Math.sin(ask), v.y, end), rows = 1 - at(3), cols = at(3), tip = add(by(x, a), by(y, b)), hit = len(sub(tip, [3, 3])) < 0.06;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.8 });
      row(g, 2, -1, 3, { c: 'blue', w: 3, o: rows * during(at(1), 0, 0.6) }); row(g, 1, 1, 3, { c: 'red', w: 3, o: rows * during(at(1), 0.4, 1) });
      g.dot([2, 1], { c: 'yellow', r: 3 + 4 * at(2), o: rows * at(2) }); g.tex('(2, 1)', [2, 1], { c: 'yellow', dx: 34, o: rows * at(2) });
      g.dot([3, 3], { c: 'yellow', r: 9, ring: true, o: cols }); g.arrow(O, by(x, a), { c: 'green', w: 4, upto: cols }); const from = by(x * during(at(4), 0, 0.1), a); g.arrow(from, add(from, by(y, b)), { c: 'pink', w: 4, upto: cols });
      if (hit) g.dot([3, 3], { c: 'yellow', o: Math.max(at(5), end) });
      const lit = (c, base) => (cols > 0.5 ? c : base);
      note(g, '2x', 16, 24, 28, { o: at(0), c: lit('green', 'blue') }); note(g, '- y', 44, 24, 30, { o: at(0), c: lit('pink', 'blue') }); note(g, '= 3', 78, 24, 34, { o: at(0), c: lit('yellow', 'blue') });
      note(g, 'x', 25, 48, 20, { o: at(0), c: lit('green', 'red') }); note(g, '+ y', 44, 48, 30, { o: at(0), c: lit('pink', 'red') }); note(g, '= 3', 78, 48, 34, { o: at(0), c: lit('yellow', 'red') });
      note(g, `${n1(x)}${col(a)} ${y < 0 ? '-' : '+'} ${n1(Math.abs(y))}${col(b)} = ${col(tip)}`, 14, 268, 250, { t: 46, o: at(4) });
    },
  },
  2: {
    title: 'Adding arrows is walking', view: [-1, 6, -1, 4.25],
    beats: [
      { say: 'An arrow is an instruction. This one says: 3 to the right, 1 up.' },
      { say: 'It doesn’t say where to start. Slide it anywhere and it is still the same arrow.', move: 4 },
      { say: 'Follow one arrow, then another from where you stopped. The sum is the single arrow that does both.' },
      { say: 'Take them in the other order and you reach the same place, round the other side of a parallelogram.' },
      { say: 'That’s because the rights add up on their own, and so do the ups. So we add entry by entry.' },
      { say: 'Stop halfway along the sum and you are exactly midway between the two tips. Averages live here too.' },
      { say: 'Drag either arrow. Can you make the sum vanish, or point straight up?' },
    ],
    state: { u: [3, 1], w: [1, 2] }, drag: [grab('u', [-0.8, 4, -0.8, 3]), grab('w', [-0.8, 4, -0.8, 3])],
    draw(g, at, v) {
      const end = at(6), u = mix([3, 1], v.u, end), w = mix([1, 2], v.w, end), s = add(u, w), roam = at(1) * (1 - at(2)), t = at(1), from = by(roam, [1.2 + 1.2 * Math.sin(t * 6), 1.4 - 0.6 * Math.cos(t * 6)]);
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ o: 0.6 });
      const legs = at(0) * (1 - at(1)); g.line([O, [3, 0]], { c: 'green', w: 2, dash: true, o: legs }); g.line([[3, 0], [3, 1]], { c: 'green', w: 2, dash: true, o: legs }); g.text('3 right', [1.5, 0], { dy: 14, c: 'green', o: legs }); g.text('1 up', [3, 0.5], { dx: 26, c: 'green', o: legs });
      g.poly([O, u, s, w], { c: 'yellow', w: 0, fill: 0.12, o: at(3) });
      g.arrow(u, s, { c: 'pink', w: 4, upto: during(at(2), 0, 0.6) }); g.arrow(O, w, { c: 'pink', w: 4, o: 0.75, upto: during(at(3), 0, 0.5) }); g.arrow(w, s, { c: 'green', w: 4, o: 0.75, upto: during(at(3), 0.5, 1) });
      g.arrow(from, add(from, u), { c: 'green', w: 4, upto: at(0) }); g.arrow(O, s, { c: 'yellow', w: 4, upto: during(at(2), 0.6, 1) });
      const parts = at(4) * (1 - at(5)); g.line([[0, -0.35], [u[0] * parts, -0.35]], { c: 'green', w: 5, o: parts }); g.line([[u[0], -0.35], [u[0] + w[0] * parts, -0.35]], { c: 'pink', w: 5, o: parts }); g.line([[4.6, 0], [4.6, u[1] * parts]], { c: 'green', w: 5, o: parts }); g.line([[4.6, u[1]], [4.6, u[1] + w[1] * parts]], { c: 'pink', w: 5, o: parts });
      const half = at(5) * (1 - 0.5 * end); g.line([u, w], { c: 'soft', w: 2, dash: true, o: half }); g.dot(by(0.5, s), { c: 'ink', o: half, r: 6 });
      grip(g, u, end, 'green'); grip(g, w, end, 'pink');
      note(g, `${col(u)} + ${col(w)} = ${col(s)}`, 14, 36, 178, { t: 48, o: at(4) });
    },
  },
  3: {
    title: 'Everything two arrows can reach', view: V,
    beats: [
      { say: 'Take one arrow. Stretch it, shrink it, turn it backwards. All you can reach is one line.', move: 4 },
      { say: 'Now allow a second arrow, and add any amount of it.' },
      { say: 'For each point on the first line, the second arrow sweeps out a line of its own. Together they cover the plane.', move: 4 },
      { say: 'So any target can be reached. Here it takes $1$ of the first and $-2$ of the second.' },
      { say: 'But turn the second arrow until it lines up with the first, and the whole mesh collapses.', move: 4 },
      { say: 'Two arrows, yet only a line. The target is out of reach. What you can reach is called the span.' },
      { say: 'Choose the amounts, and drag the second arrow. How close to lined up can it be and still cover the plane?' },
    ],
    state: { b: [-0.5, 1.5] }, controls: [slider('c', '$c_1$', -3, 3, 0.1, 1, n1), slider('d', '$c_2$', -3, 3, 0.1, 1, n1)], drag: [grab('b', [-3, 3, -2, 2])],
    draw(g, at, v) {
      const end = at(6), a = [2, 0.5], flat = at(4) * (1 - end), b = end ? mix([1, 0.25], v.b, end) : mix([-0.5, 1.5], [1, 0.25], flat), T = add(a, by(-2, [-0.5, 1.5])), swing = 2.2 * Math.sin(at(0) * 2 * Math.PI) + 1;
      const c = mix(at(1) ? 1 : swing, v.c, end), d = mix(mix(1.4 * Math.sin(at(1) * 2 * Math.PI) + 1, -2, at(3)), v.d, end), p = by(c, a), q = add(p, by(d, b));
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.6 });
      through(g, O, a, { c: 'green', w: 2, o: 0.6 * at(0) }); const n = 12 * at(2); for (let i = -12; i <= 12; i++) if (n > 0 && Math.abs(i) <= n) { through(g, by(i / 2, a), b, { c: 'blue', w: 1, o: 0.5 }); through(g, by(i, b), a, { c: 'blue', w: 1, o: 0.25 }); }
      g.arrow(O, a, { c: 'green', w: 2, o: 0.5 }); g.arrow(O, p, { c: 'green', w: 4 }); g.arrow(O, b, { c: 'pink', w: 2, o: 0.5 * at(1) }); g.arrow(p, q, { c: 'pink', w: 4, o: at(1) * (1 - flat) });
      g.dot(T, { c: flat > 0.5 ? 'red' : 'yellow', ring: true, r: 9, o: at(3) }); g.dot(q, { c: 'yellow', o: at(1) * (1 - flat) }); grip(g, b, end, 'pink'); g.text('out of reach', T, { c: 'red', dy: 20, o: at(5) * (1 - end) });
      note(g, `${n1(c)}${col(a)} ${d < 0 ? '-' : '+'} ${n1(Math.abs(d))}${col(b)} = ${col(q)}`, 14, 30, 250, { t: 48, o: Math.max(at(3) * (1 - at(4)), end) });
    },
  },
  4: {
    title: 'What a dot product measures', view: V,
    beats: [
      { say: 'Two arrows. How much does one go along with the other?' },
      { say: 'Shine a light straight down onto the green line. The pink arrow casts a shadow there.' },
      { say: 'Shadow length times green length. That one number is the dot product.' },
      { say: 'Swing the pink arrow round. The number falls, reaches 0 at a right angle, then goes negative as the shadow points backwards.', move: 5 },
      { say: 'Cast the shadow the other way instead, green onto pink. A different shadow, a different length, and the same product.' },
      { say: 'And you never need the angle. Multiply matching entries and add: that gives the same number.' },
      { say: 'Drag the arrows. Find a pair where the dot product is 0.' },
    ],
    state: { u: [3, 1], w: [1, 2.5] }, drag: [grab('u'), grab('w')],
    draw(g, at, v) {
      const end = at(6), turn = 90 * at(3) * (1 - during(at(4), 0, 0.4)), u = mix([3, 1], v.u, end), w = mix(ap(rot(turn), [1, 2.5]), v.w, end), D = dot(u, w), foot = by(D / (dot(u, u) || 1), u), other = by(D / (dot(w, w) || 1), w), swap = during(at(4), 0.5, 1) * (1 - at(5)), C = D < -0.04 ? 'red' : 'yellow';
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, u, { c: 'green', w: 1.5, o: 0.4 * at(1) * (1 - swap) }); through(g, O, w, { c: 'pink', w: 1.5, o: 0.4 * swap });
      g.line([w, foot], { c: 'soft', w: 2, dash: true, o: at(1) * (1 - swap), upto: at(1) }); g.line([u, other], { c: 'soft', w: 2, dash: true, o: swap });
      g.arrow(O, u, { c: 'green', w: 4, upto: at(0) }); g.arrow(O, w, { c: 'pink', w: 4, upto: at(0) }); g.line([O, foot], { c: C, w: 8, o: 0.85 * during(at(1), 0.5, 1) * (1 - swap) }); g.line([O, other], { c: C, w: 8, o: 0.85 * swap });
      grip(g, u, end, 'green'); grip(g, w, end, 'pink'); const L = swap > 0.5 ? len(other) : len(foot), B = swap > 0.5 ? len(w) : len(u);
      note(g, `\\text{shadow} \\times \\text{length} = ${D < 0 ? '-' : ''}${n2(L)} \\times ${n2(B)} = ${n1(D)}`, 14, 24, 292, { o: at(2) * (1 - end), c: C });
      note(g, `${col(u)} \\cdot ${col(w)} = ${n1(u[0])} \\times ${w[0] < 0 ? `(${n1(w[0])})` : n1(w[0])} + ${n1(u[1])} \\times ${w[1] < 0 ? `(${n1(w[1])})` : n1(w[1])} = ${n1(D)}`, 14, 266, 316, { t: 48, o: at(5), c: C });
    },
  },
  5: {
    title: 'A matrix is two landing places', view: V,
    beats: [
      { say: 'A linear map moves every point of the plane. The origin stays, and grid lines stay straight and evenly spaced.', move: 4 },
      { say: 'It looks like a lot to describe. But go back and watch just two arrows, one step right and one step up.' },
      { say: 'The first lands at $(2, 1)$. Write that down as a column.' },
      { say: 'The second lands at $(-1, 1)$. That is the second column, and the matrix is finished.' },
      { say: 'Why is that enough? This point is $1$ of the green arrow and $2$ of the pink one.' },
      { say: 'After the move it’s still $1$ of green and $2$ of pink. So its landing place is forced, and that is matrix multiplication.', move: 4 },
      { say: 'Drag the two landing places. Everything else has to follow.' },
    ],
    state: { a: [2, 1], b: [-1, 1] }, drag: [grab('a'), grab('b')],
    draw(g, at, v) {
      const end = at(6), go = (i) => (at(4) > 0 ? mix(1 - at(4), 1, at(5)) : at(0) * (1 - at(1)) + at(i)), A = mix([2, 1], v.a, end), B = mix([-1, 1], v.b, end), a = mix([1, 0], A, go(2)), b = mix([0, 1], B, go(3)), p = add(a, by(2, b));
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.grid([a[0], b[0], a[1], b[1]], { c: 'blue', o: 0.4, n: 12 });
      const arrows = at(1); g.arrow(O, a, { c: 'green', w: 5, o: arrows }); g.arrow(O, b, { c: 'pink', w: 5, o: arrows });
      g.arrow(a, add(a, b), { c: 'pink', w: 3, o: 0.8 * at(4) }); g.arrow(add(a, b), p, { c: 'pink', w: 3, o: 0.8 * at(4) }); g.dot(p, { c: 'yellow', r: 7, o: at(4) });
      grip(g, a, end, 'green'); grip(g, b, end, 'pink'); const q = () => '\\;?'; note(g, `\\begin{pmatrix}${at(2) > 0.5 ? n1(A[0]) : q()} & ${at(3) > 0.5 ? n1(B[0]) : q()}\\\\ ${at(2) > 0.5 ? n1(A[1]) : q()} & ${at(3) > 0.5 ? n1(B[1]) : q()}\\end{pmatrix}`, 14, 32, 92, { t: 48, o: at(1) });
      note(g, `1${col(A)} + 2${col(B)} = ${col(add(A, by(2, B)))}`, 388, 266, 196, { t: 48, align: 'right', o: at(5), c: 'yellow' });
    },
  },
  6: {
    title: 'None, one or endlessly many', view: V,
    beats: [
      { say: 'One equation in two unknowns is a line. Every point on it is a solution.' },
      { say: 'A second equation is a second line. One crossing point, one solution.' },
      { say: 'Tilt the second line towards the first. The crossing runs away.', move: 4 },
      { say: 'At exactly the same tilt it’s gone. The lines never meet, so there is no solution.' },
      { say: 'Now slide the line down without turning it. Still nothing, until it lands on top of the first.', move: 4 },
      { say: 'Then every point works. With straight lines there is nothing in between: none, one, or endlessly many.' },
      { say: 'Set the tilt and height of the red line. Find all three cases.' },
    ],
    controls: [slider('s', 'tilt', -2, 2, 0.1, -1, n1), slider('h', 'height', -2.5, 3, 0.1, 2, n1)],
    draw(g, at, v) {
      const end = at(6), s = mix(mix(-1, 0.4, at(2)) + 0.1 * at(3), v.s, end), h = mix(mix(2, -0.5, at(4)), v.h, end), par = Math.abs(s - 0.5) < 0.004, on = par && Math.abs(h + 0.5) < 0.004, x = par ? 99 : (h + 0.5) / (0.5 - s), p = [x, 0.5 * x - 0.5], seen = Math.abs(p[0]) < 5 && Math.abs(p[1]) < 3.75;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.7 }); g.line([[-6, -3.5], [6, 2.5]], { c: 'blue', w: on ? 8 : 3.5, upto: at(0) }); g.line([[-6, h - 6 * s], [6, h + 6 * s]], { c: 'red', w: 3.5, upto: at(1) });
      if (on) for (let i = -4; i < 5; i++) g.dot([i, 0.5 * i - 0.5], { c: 'yellow', o: Math.max(during(at(5), 0, 0.6), end) }); if (!par && seen) g.dot(p, { c: 'yellow', r: 7, o: during(at(1), 0.7, 1) });
      const say = on ? '\\text{endlessly many solutions}' : par ? '\\text{no solution}' : `\\text{one solution, near } ${pair(p)}`; note(g, say, 14, 24, 236, { o: at(1), c: 'yellow' }); note(g, `y = 0.5x - 0.5`, 14, 256, 130, { c: 'blue', o: at(1) }); note(g, `y = ${n1(s) === '-1' ? '-' : n1(s) === '1' ? '' : n1(s)}x ${h < 0 ? '-' : '+'} ${n1(Math.abs(h))}`, 14, 280, 130, { c: 'red', o: at(1) });
    },
  },
  7: {
    title: 'Elimination swings a line about the answer', view: [-2, 6, -2, 4],
    beats: [
      { say: 'Two lines, and somewhere they cross. Reading off the crossing would be easy if the lines were level and upright.' },
      { say: 'Take some of the blue equation away from the red one. The red line turns, but look at what stays put.', move: 5 },
      { say: 'At the crossing both equations are true, so any mix of them is true there too. The line can only swing about it.' },
      { say: 'Take away exactly 3 of them and $x$ vanishes. The red line is level, and it says $y = 1$.' },
      { say: 'Now use red to clear $y$ from blue. That line swings upright: $x = 2$.', move: 4 },
      { say: 'The answer never moved. Elimination only turned the lines until you could read it.' },
      { say: 'Choose how much of blue to take from red. Which amount clears $y$ instead of $x$?' },
    ],
    controls: [slider('t', '$t$', -1, 4, 0.1, 1, n1)],
    draw(g, at, v) {
      const end = at(6), t = mix(3 * at(1), v.t, end), s = 2 * at(4) * (1 - end), R = [3 - t, 1 - 2 * t, 7 - 4 * t], B = [1, 2 - s, 4 - s];
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.axes({ step: 1, o: 0.7 });
      row(g, 3, 1, 7, { c: 'red', w: 1.5, dash: true, o: 0.5 * at(1) }); row(g, ...B, { c: 'blue', w: 3.5, o: at(0) }); row(g, ...R, { c: 'red', w: 3.5, o: at(0) });
      g.dot([2, 1], { c: 'yellow', r: 4 + 4 * at(2), o: during(at(1), 0, 0.3) }); g.dot([2, 1], { c: 'yellow', r: 12 + 10 * at(2), ring: true, o: at(2) * (1 - at(3)) + at(5) * (1 - end) });
      const eq = (a, b, c) => `${Math.abs(a) < 0.05 ? '' : `${n1(a) === '1' ? '' : n1(a) === '-1' ? '-' : n1(a)}x`} ${Math.abs(b) < 0.05 ? '' : `${b < 0 ? '-' : Math.abs(a) < 0.05 ? '' : '+'} ${n1(Math.abs(b)) === '1' ? '' : n1(Math.abs(b))}y`} = ${n1(c)}`;
      note(g, eq(...B), 388, 22, 146, { align: 'right', c: 'blue', o: at(0) }); note(g, eq(...R), 388, 48, 146, { align: 'right', c: 'red', o: at(0) }); note(g, `\\text{red} - ${n1(t)}\\,\\text{blue}`, 388, 74, 146, { align: 'right', c: 'soft', o: during(at(1), 0, 0.3) * (1 - at(4)) + end });
    },
  },
  8: {
    title: 'Why the order of matrices matters',
    beats: [
      { say: 'Two moves: a quarter turn, and a lean to the right. Does it matter which comes first?' },
      { say: 'On the left, turn first. On the right, lean first.', move: 3.6 },
      { say: 'Now do the other move on each side.', move: 3.6 },
      { say: 'The same two moves, and two different results. That’s why $AB$ and $BA$ are different matrices.' },
      { say: 'Each result is one matrix. Its columns are where the two starting arrows ended up.' },
      { say: 'Write the first move nearest the vector: $LT$ means turn, then lean. Read products from right to left.' },
      { say: 'Change the turn and the lean. When do the two sides agree?' },
    ],
    controls: [slider('a', 'turn', 0, 180, 5, 45, (x) => `${x}°`), slider('k', 'lean', -1, 1, 0.1, -0.5, n1)],
    draw(g, at, v) {
      const end = at(6), A = mix(90, v.a, end), K = mix(1, v.k, end), T = (t) => rot(A * t), S = (t) => [1, K * t, 0, 1], left = mm(S(at(2)), T(at(1))), right = mm(T(at(2)), S(at(1))), shape = [[0, 0], [1.6, 0], [1.6, 0.5], [0.5, 0.5], [0.5, 1.6], [0, 1.6]];
      for (const [x, m, C] of [[8, left, 'blue'], [204, right, 'yellow']]) g.panel([x, 34, 188, 188], [-2.6, 2.6, -2.6, 2.6], () => {
        g.grid(undefined, { c: 'faint', o: 0.8 }); g.grid(m, { c: C, o: 0.25 * at(1), n: 6 }); g.poly(shape.map((p) => ap(m, p)), { c: C, fill: 0.4, o: at(0), w: 2.5 });
        g.arrow(O, ap(m, [1, 0]), { c: 'green', w: 4, o: at(4) }); g.arrow(O, ap(m, [0, 1]), { c: 'pink', w: 4, o: at(4) });
      });
      hud(g); const a = at(1); g.text('turn', [62, 18], { c: 'blue', o: a }); g.text('then lean', [122, 18], { c: 'blue', o: at(2) }); g.text('lean', [258, 18], { c: 'yellow', o: a }); g.text('then turn', [320, 18], { c: 'yellow', o: at(2) });
      g.tex('LT =', [48, 258], { align: 'right', c: 'blue', o: at(5) }); g.tex('TL =', [244, 258], { align: 'right', c: 'yellow', o: at(5) }); g.tex(mat(left), [118, 258], { c: 'blue', o: at(4) }); g.tex(mat(right), [316, 258], { c: 'yellow', o: at(4) });
      g.text('different', [200, 236], { o: at(3) * (1 - at(4)), c: 'red' });
    },
  },
  9: {
    title: 'Why elimination costs a third of a cube', view: [-8.8, 9.2, -4.9, 8.6],
    beats: [
      { say: 'Solving with a big matrix is mostly multiplying. Lay the matrix flat: clearing the first column updates the whole square.' },
      { say: 'Clearing the next column updates a square one smaller. Then smaller again, down to a single entry.', move: 4.5 },
      { say: 'Stack those squares and you get a stepped pyramid. Its size is the work.' },
      { say: 'A pyramid in the corner of a cube fills about a third of it. So the work is about $\\frac13n^3$.' },
      { say: 'Once $L$ and $U$ are stored, a new right-hand side needs only two triangles of work: one flat layer, $n^2$.', move: 3.6 },
      { say: 'That’s why you factor once and reuse it. The pyramid is paid for once, the thin layer each time.' },
      { say: 'Make the matrix bigger and watch the pyramid outgrow the layer.' },
    ],
    controls: [slider('n', '$n$', 2, 12, 1, 9)],
    draw(g, at, v) {
      const n = Math.round(mix(6, v.n, at(6))), s = 6 / n, T = 38, P = (x, y, z) => see([x - 3, y - 3, z], T, 0.42), stack = at(2), slab = at(4), fade = 1 - 0.6 * slab * (1 - at(5));
      const box = (x, y, z, w, d, t, c, o) => { if (o <= 0) return; const q = (a, b, e) => P(x + a * w, y + b * d, z + e * t); if (t > 0.01) { g.poly([q(0, 0, 0), q(1, 0, 0), q(1, 0, 1), q(0, 0, 1)], { c, fill: 0.32, o, w: 1 }); g.poly([q(0, 0, 0), q(0, 1, 0), q(0, 1, 1), q(0, 0, 1)], { c, fill: 0.2, o, w: 1 }); } g.poly([q(0, 0, 1), q(1, 0, 1), q(1, 1, 1), q(0, 1, 1)], { c, fill: 0.6, o, w: 1 }); };
      for (let i = 0; i <= n; i++) { g.line([P(i * s, 0, 0), P(i * s, 6, 0)], { c: 'soft', w: 1, o: 0.5 }); g.line([P(0, i * s, 0), P(6, i * s, 0)], { c: 'soft', w: 1, o: 0.5 }); }
      const cube = at(3) * (1 - slab); for (const [a, b] of [[[0, 0], [6, 0]], [[6, 0], [6, 6]], [[6, 6], [0, 6]], [[0, 6], [0, 0]]]) { g.line([P(...a, 6), P(...b, 6)], { c: 'yellow', w: 1.5, dash: true, o: cube }); g.line([P(...a, 0), P(...a, 6)], { c: 'yellow', w: 1.5, dash: true, o: cube }); }
      for (let k = 0; k < n; k++) { const w = 6 - k * s, on = k ? during(at(1), (k - 1) / n, k / n) : at(0); box(k * s, k * s, k * s * stack, w, w, s * stack, k % 2 ? 'blue' : 'green', on * (stack > 0.02 ? 1 : 0.55) * fade); }
      if (slab > 0) { const drop = (x, y) => add(P(x, y, 0), [0, -2.5 * slab]); g.poly([[0, 0], [6, 0], [6, 6]].map(([x, y]) => drop(x, y)), { c: 'pink', fill: 0.55, o: slab }); g.poly([[0, 0], [0, 6], [6, 6]].map(([x, y]) => drop(x, y)), { c: 'red', fill: 0.55, o: slab }); }
      let work = 0; for (let k = 1; k <= n; k++) work += k * k;
      note(g, `n = ${n}`, 14, 22, 70, { o: at(0) }); note(g, `\\text{pyramid: } ${work}`, 388, 22, 130, { align: 'right', c: 'green', o: at(2) }); note(g, `\\tfrac13n^3 = ${Math.round((n ** 3) / 3)}`, 388, 48, 130, { align: 'right', c: 'yellow', o: at(3) }); note(g, `\\text{layer: } n^2 = ${n * n}`, 388, 74, 130, { align: 'right', c: 'pink', o: at(4) });
    },
  },
  10: {
    title: 'When a shuffle brings everything home',
    beats: [
      { say: 'Five cards in five places. A permutation matrix moves each card along its arrow.' },
      { say: 'Do it once.' , move: 2.4 },
      { say: 'The arrows look tangled. Move the places around, and two separate loops appear.', move: 3.6 },
      { say: 'Keep shuffling. The three cards in the long loop are home after every 3 shuffles.', move: 4 },
      { say: 'The two in the short loop are home after every 2, so at shuffle 3 they’re still swapped.' },
      { say: 'Everyone is home together at 6, the first number that both 2 and 3 divide. So $P^6 = I$.', move: 4 },
      { say: 'Choose how many shuffles. When is only one of the loops home?' },
    ],
    controls: [slider('k', 'shuffles', 0, 12, 1, 1)],
    draw(g, at, v) {
      g.view([0, 400, 300, 0], true); const next = [2, 4, 3, 0, 1], open = at(2), loop = [[80, 130], [272, 150], [190, 130], [135, 222], [348, 150]], place = (i) => mix([56 + 72 * i, 190], loop[i], open), tint = (i) => ([0, 2, 3].includes(i) ? 'green' : 'pink');
      const mid = (a, b) => { const p = place(a), q = place(b), d = sub(q, p), h = mix(b > a ? 0.55 : 0.42, tint(a) === 'green' ? -0.22 : 0.42, open), out = mix(1, tint(a) === 'green' ? -1 : 1, open); return [(p[0] + q[0]) / 2 + d[1] * h * out, (p[1] + q[1]) / 2 - d[0] * h * out]; };
      const along = (a, b, t) => { const p = place(a), q = place(b), m = mid(a, b); return [0, 1].map((i) => (1 - t) ** 2 * p[i] + 2 * t * (1 - t) * m[i] + t * t * q[i]); };
      const k = at(6) ? v.k : at(1) + 2 * at(3) + 3 * at(5), whole = Math.floor(k + 1e-6), part = during(k - whole, 0.05, 0.95);
      next.forEach((b, a) => { const pts = Array.from({ length: 21 }, (_, i) => along(a, b, 0.17 + (0.66 * i) / 20)); g.line(pts, { c: tint(a), w: 2, o: 0.55 * at(0), upto: at(0) }); g.arrow(pts[17], pts[20], { c: tint(a), w: 3, o: 0.8 * during(at(0), 0.8, 1) }); });
      for (let i = 0; i < 5; i++) { g.dot(place(i), { c: 'soft', ring: true, r: 20 }); g.text(String(i + 1), place(i), { c: 'soft', size: 12, dy: open < 0.5 || i === 3 ? 31 : -31 }); }
      for (let i = 0; i < 5; i++) { let p = i; for (let s = 0; s < whole; s++) p = next[p]; g.node('ABCDE'[i], along(p, next[p], part), { c: p === i && part < 0.01 ? 'yellow' : tint(i), r: 14 }); }
      const n = Math.round(k); g.text(`${n} shuffle${n === 1 ? '' : 's'}`, [16, 24], { align: 'left', size: 16, o: Math.max(0.01, at(1)) }); g.text('yellow = home', [384, 24], { align: 'right', c: 'yellow', o: at(3) }); g.text('home every 3', [135, 274], { c: 'green', o: at(3) }); g.text('home every 2', [310, 232], { c: 'pink', o: at(4) }); g.tex('P^6 = I', [310, 268], { c: 'yellow', o: at(5) * (1 - at(6)), size: 18 });
    },
  },
  11: {
    title: 'A space you cannot add your way out of', view: V,
    beats: [
      { say: 'Here is a set of points: a line through the origin. Pick two of them.' },
      { say: 'Add the two arrows. The sum is back on the line, whichever two you pick.', move: 4 },
      { say: 'Now lift the line off the origin and add two of its points again.', move: 3.6 },
      { say: 'The sum has jumped out, to a line twice as high. This set is not closed under adding.' },
      { say: 'There’s a quicker test. Multiply any arrow by 0 and you land on the origin, so a subspace has to contain it.' },
      { say: 'Containing 0 isn’t enough, though. This quarter of the plane has it, and sums stay inside, but turn an arrow backwards and it leaves.' },
      { say: 'Change the height of the line and the two points. At which height does the sum stay in?' },
    ],
    controls: [slider('h', 'height', -1.5, 1.5, 0.1, 1, n1), slider('s', 'point 1', -2, 2, 0.1, 1.5, n1), slider('t', 'point 2', -2, 2, 0.1, -0.6, n1)],
    draw(g, at, v) {
      const end = at(6), wedge = at(5) * (1 - end), h = mix(1.1 * at(2), v.h, end), s = mix(1.6 - 0.8 * Math.sin(at(1) * 2 * Math.PI), v.s, end), t = mix(0.7 - 1.5 * Math.sin(at(1) * 2 * Math.PI), v.t, end), on = (x) => [x, 0.4 * x + h], p = on(s), q = on(t), r = add(p, q), out = Math.abs(h) > 0.03, line = 1 - wedge;
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.7 }); through(g, [0, h], [1, 0.4], { c: 'blue', w: 5, o: 0.7 * line * at(0) }); through(g, [0, 2 * h], [1, 0.4], { c: 'red', w: 2, dash: true, o: at(3) * line * (out ? 1 : 0) });
      g.arrow(O, by(1 - Math.sin(Math.PI * at(4)), p), { c: 'green', w: 4, o: line, upto: at(0) }); g.arrow(O, q, { c: 'pink', w: 4, o: line, upto: at(0) }); g.line([p, r, q], { c: 'soft', w: 1.5, dash: true, o: at(1) * line }); g.arrow(O, r, { c: out ? 'red' : 'yellow', w: 4, o: at(1) * line }); g.dot(r, { c: out ? 'red' : 'yellow', o: at(1) * line });
      g.dot(O, { c: 'ink', ring: true, r: 6 + 6 * at(4), o: at(4) * line }); g.text('0', O, { dx: -16, dy: 14, o: at(4) * line });
      g.poly([O, [6, 0], [6, 5], [0, 5]], { c: 'blue', w: 0, fill: 0.25, o: wedge }); const back = mix(1, -1, during(at(5), 0.4, 1)); g.arrow(O, by(back, [2.4, 1.5]), { c: back < 0 ? 'red' : 'green', w: 4, o: wedge });
      note(g, out ? '\\text{the sum is outside}' : '\\text{the sum stays inside}', 14, 24, 172, { o: at(1) * line, c: out ? 'red' : 'yellow' });
    },
  },
  12: {
    title: 'What a matrix throws away', view: V,
    beats: [
      { say: 'Scatter points over the plane and apply a matrix whose second column is twice its first.' },
      { say: 'The plane folds down onto a single line. However many points go in, every output lies on it. That line is the column space.', move: 4.5 },
      { say: 'Where did the points at 0 come from? Run it back and colour them.', move: 4.5 },
      { say: 'They fill a line of their own: every input that the matrix sends to 0. That’s the nullspace.' },
      { say: 'Other points merge too. Each line parallel to the nullspace arrives as one single point.', move: 4.5 },
      { say: 'Two dimensions went in. One was kept, one was crushed. The two counts always add up to the number of columns.' },
      { say: 'Drag the point along its dashed line. Its image doesn’t move at all.' },
    ],
    state: { p: [1, 2] }, drag: [grab('p')],
    draw(g, at, v) {
      const end = at(6), M = [0.8, 1.6, 0.4, 0.8], t = at(4) > 0 ? at(4) * (1 - at(5)) : at(1) * (1 - at(2)), m = mix([1, 0, 0, 1], M, t), N = [-2, 1], shade = (k) => ['pink', 'soft', 'green', 'ink', 'yellow', 'soft'][((k % 6) + 6) % 6];
      g.grid(undefined, { c: 'faint', o: 0.5 }); g.grid(m, { c: 'blue', o: 0.3 * (1 - 0.6 * end) });
      through(g, O, [2, 1], { c: 'blue', w: 4, o: 0.8 * during(at(1), 0.6, 1) * (1 - 0.4 * at(3)) }); through(g, O, N, { c: 'red', w: 3, o: during(at(2), 0.6, 1) * (1 - t) });
      for (let x = -6; x <= 6; x++) for (let y = -4; y <= 4; y++) { const k = x + 2 * y, zero = k === 0, seen = at(4) > 0 ? 1 : during(at(2), 0.1, 0.5); g.dot(ap(m, [x * 0.8, y * 0.8]), { c: zero && seen > 0.5 ? 'red' : at(4) > 0 ? shade(k) : 'ink', r: zero ? 3 + 2 * seen : 3, o: (at(0) * (zero ? 1 : 0.75)) * (1 - 0.75 * end) }); }
      const p = v.p, q = ap(M, p); grip(g, p, end, 'green'); through(g, p, N, { c: 'green', w: 2, dash: true, o: end }); g.arrow(O, p, { c: 'green', w: 4, o: end }); g.arrow(O, q, { c: 'yellow', w: 4, o: end }); g.dot(q, { c: 'yellow', o: end, r: 6 });
      note(g, mat(M), 14, 32, 100, { t: 48, o: at(0) }); note(g, '\\text{column space}', 388, 24, 124, { align: 'right', c: 'blue', o: at(1) }); note(g, '\\text{nullspace}', 14, 276, 82, { c: 'red', o: at(3) }); note(g, `A\\vec x = ${pair(q)}`, 388, 276, 124, { align: 'right', c: 'yellow', o: end }); note(g, '1 \\text{ kept} + 1 \\text{ crushed} = 2', 388, 276, 176, { align: 'right', o: at(5) * (1 - end) });
    },
  },
  13: {
    title: 'Every solution at once', view: V,
    beats: [
      { say: 'Solve $x + 2y = 4$. One equation, two unknowns. One solution is easy to spot: the point $(4, 0)$.' },
      { say: 'Now find a step that the equation can’t feel. Go 2 left and 1 up: $x + 2y$ changes by nothing.' },
      { say: 'So take that step from the solution, as often as you like, in either direction. You stay on solutions.', move: 4.5 },
      { say: 'Is anything missed? The gap between any two solutions gives 0, so it must be one of those steps.' },
      { say: 'Change the right-hand side and the whole line slides, but never turns. At 0 it runs through the origin: the nullspace.', move: 4.5 },
      { say: 'So the complete solution is one particular point plus everything in the nullspace.' },
      { say: 'Choose the right-hand side $b$ and the number of steps $t$.' },
    ],
    controls: [slider('b', '$b$', -4, 6, 0.5, 2, n1), slider('t', '$t$', -2, 4, 0.1, 1.5, n1)],
    draw(g, at, v) {
      const end = at(6), b = mix(4 - 4 * Math.sin(at(4) * Math.PI), v.b, end), p = [b, 0], N = [-2, 1], t = mix(1 + 1.6 * Math.sin(at(2) * 2 * Math.PI) * (1 - at(3)), v.t, end), q = add(p, by(t, N)), drawn = at(2);
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ step: 1, o: 0.7 }); g.line([sub(p, by(5 * drawn, N)), add(p, by(5 * drawn, N))], { c: 'blue', w: 4, o: drawn }); through(g, O, N, { c: 'red', w: 2.5, dash: true, o: during(at(4), 0.4, 0.6) });
      g.arrow(O, N, { c: 'red', w: 4, upto: at(1) }); g.arrow(O, p, { c: 'green', w: 4, o: during(at(0), 0.4, 1) }); g.arrow(p, q, { c: 'red', w: 4, o: during(at(2), 0, 0.2) }); g.dot(p, { c: 'green', r: 6, o: at(0) }); g.dot(q, { c: 'yellow', r: 6, o: during(at(2), 0, 0.2) });
      const far = [0, 2]; g.dot(far, { c: 'ink', r: 6, o: at(3) * (1 - at(4)) }); g.dot([2, 1], { c: 'ink', r: 6, o: at(3) * (1 - at(4)) }); g.text('gap', [1, 1.5], { dx: 12, dy: -16, o: at(3) * (1 - at(4)) });
      note(g, `x + 2y = ${n1(b)}`, 14, 24, 112, { c: 'blue', o: at(0) }); note(g, `${col([0, 0]).replace(/0\\\\ 0/, 'x\\\\ y')} = ${col(p)} ${t < 0 ? '-' : '+'} ${n1(Math.abs(t))}${col(N)}`, 14, 268, 200, { t: 48, o: at(5) });
    },
  },
  14: {
    title: 'How to tell an arrow is redundant', view: [-1, 6, -1, 4.25],
    beats: [
      { say: 'Two arrows that point different ways make a mesh. Every point has an address: so much green, so much pink.' },
      { say: 'Add a third arrow, the blue one. Does it bring anything new?' },
      { say: 'Walk along green, then along pink. You arrive exactly at the tip of blue.' },
      { say: 'Come home along blue, backwards, and you’ve walked a closed loop. That is what dependent means: a mix that gives 0.', move: 3.6 },
      { say: 'And it spoils the addresses. Trade some green and pink for blue and you still reach the same point, in endlessly many ways.', move: 5 },
      { say: 'Drop blue. The reach is the same and each address is unique again. Now the arrows are a basis.' },
      { say: 'Slide $t$, the amount of blue. The route changes, but the yellow point doesn’t.' },
    ],
    controls: [slider('t', '$t$', -0.5, 1.5, 0.05, 0.5, n2)],
    draw(g, at, v) {
      const a = [1.8, 0.4], b = [0.4, 1.5], c = add(a, b), end = at(6), T = add(by(1.5, a), by(1.4, b)), t = mix(0.4 - 0.4 * Math.cos(at(4) * 3 * Math.PI), v.t, end), use = Math.max(at(4) * (1 - at(5)), end), loop = at(2) * (1 - at(4));
      g.grid([a[0], b[0], a[1], b[1]], { c: 'blue', o: 0.35 * at(0) }); const blue = 1 - at(5) * (1 - end);
      const route = 1 - use; g.arrow(O, a, { c: 'green', w: 4, upto: at(0), o: route * (1 - 0) }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(0), o: route * (1 - 0.6 * loop) }); g.arrow(O, c, { c: 'blue', w: 4, upto: at(1), o: route * blue * (1 - during(at(3), 0, 0.4)) });
      g.arrow(a, c, { c: 'pink', w: 4, upto: at(2), o: loop }); g.arrow(c, O, { c: 'blue', w: 5, upto: during(at(3), 0.2, 1), o: loop * during(at(3), 0, 0.3) });
      const p = by(1.5 - t, a), q = add(p, by(1.4 - t, b)); g.arrow(O, p, { c: 'green', w: 4, o: use }); g.arrow(p, q, { c: 'pink', w: 4, o: use }); g.arrow(q, T, { c: 'blue', w: 4, o: use }); g.dot(T, { c: 'yellow', r: 7, o: at(4) });
      const one = at(5) * (1 - end); g.arrow(O, by(1.5, a), { c: 'green', w: 2.5, o: 0.7 * one }); g.arrow(by(1.5, a), T, { c: 'pink', w: 2.5, o: 0.7 * one });
      note(g, '1\\,\\text{green} + 1\\,\\text{pink} - 1\\,\\text{blue} = 0', 388, 278, 232, { align: 'right', o: at(3) * (1 - at(4)) }); note(g, `${n2(1.5 - t)}\\,\\text{green} + ${n2(1.4 - t)}\\,\\text{pink} + ${n2(t)}\\,\\text{blue}`, 388, 278, 262, { align: 'right', o: use, c: 'yellow' }); note(g, '1.5\\,\\text{green} + 1.4\\,\\text{pink}', 388, 278, 184, { align: 'right', o: one, c: 'yellow' });
    },
  },
  15: {
    title: 'Where an input goes, and what gets lost',
    beats: [
      { say: 'Inputs live on the left, outputs on the right. Pick an input and see where this matrix sends it.' },
      { say: 'Let the input wander all round. The output only ever moves along one line: the column space.', move: 5 },
      { say: 'Some inputs go to 0. They form the nullspace. Square to it is another line, the row space.' },
      { say: 'Every input splits into a part along each. The two parts meet at a right angle.' },
      { say: 'Change the nullspace part as much as you like. The output doesn’t notice.', move: 4.5 },
      { say: 'Change the row space part and the output moves in step. That is where the matrix does its real work.', move: 4.5 },
      { say: 'Set the two parts yourself. The fourth space is the one on the right, at right angles, that no output ever points along.' },
    ],
    controls: [slider('r', 'row part', -2, 2, 0.1, -0.8, n1), slider('n', 'null part', -2, 2, 0.1, 1.4, n1)],
    draw(g, at, v) {
      const end = at(6), R = ray(27), N = ray(117), C = ray(60), W = at(1) * 2 * Math.PI, r = mix(1.4 * Math.cos(W) + (at(5) ? -1.6 * Math.sin(at(5) * 2 * Math.PI) * 0.7 : 0), v.r, end), n = mix(1.1 + 1.1 * Math.sin(W) - 2.2 * Math.sin(at(4) * Math.PI) , v.n, end), x = add(by(r, R), by(n, N)), y = by(1.25 * r, C);
      g.panel([8, 30, 188, 188], [-2.7, 2.7, -2.7, 2.7], () => { g.grid(undefined, { c: 'faint', o: 0.8 }); through(g, O, N, { c: 'red', w: 2.5, o: at(2) }); through(g, O, R, { c: 'green', w: 2.5, o: during(at(2), 0.4, 1) }); g.arrow(O, by(r, R), { c: 'green', w: 5, o: at(3) }); g.arrow(O, by(n, N), { c: 'red', w: 5, o: at(3) }); g.line([by(r, R), x, by(n, N)], { c: 'soft', w: 1.5, dash: true, o: at(3) }); g.arrow(O, x, { c: 'ink', w: 3.5, upto: at(0) }); g.dot(x, { c: 'ink', o: at(0) }); });
      g.panel([204, 30, 188, 188], [-2.7, 2.7, -2.7, 2.7], () => { g.grid(undefined, { c: 'faint', o: 0.8 }); through(g, O, C, { c: 'blue', w: 2.5, o: during(at(1), 0.3, 1) }); through(g, O, [-C[1], C[0]], { c: 'pink', w: 2.5, dash: true, o: end }); g.arrow(O, y, { c: 'yellow', w: 5, upto: at(0) }); g.dot(y, { c: 'yellow', o: at(0) }); });
      hud(g); g.text('input', [102, 16], {}); g.text('output', [298, 16], { c: 'yellow' }); g.text('row space', [58, 236], { c: 'green', o: at(2) }); g.text('nullspace', [146, 236], { c: 'red', o: at(2) }); g.text('column space', [252, 236], { c: 'blue', o: at(1) }); g.text('left nullspace', [346, 236], { c: 'pink', o: end, size: 13 });
      g.tex(`\\vec x = \\text{row part} + \\text{null part}`, [102, 266], { o: at(3), size: 15 }); g.tex(`A\\vec x = A(\\text{row part})`, [298, 266], { o: at(4), size: 15, c: 'yellow' });
    },
  },
  16: {
    title: 'Counting the dimensions that survive', view: [-2.6, 2.6, -1.55, 2.35],
    beats: [
      { say: 'A 3 by 3 matrix acts on space. Its three columns are where the edges of a cube land.' },
      { say: 'If the columns point three separate ways, the image is solid. Nothing has been lost: rank 3.', move: 4 },
      { say: 'Now let the blue column drop into the plane of the other two. The image goes flat. Rank 2.', move: 4 },
      { say: 'Seen edge-on it has no thickness at all. One direction has been crushed, and points stacked along it land together: nullity 1.', move: 5 },
      { say: 'Let pink fall into line with green as well. Only a line is left: rank 1, nullity 2.', move: 4 },
      { say: 'Whatever the image loses, the nullspace gains. Rank plus nullity stays at 3, the number of columns.' },
      { say: 'Lift the columns back out. How far must blue rise before the rank is 3 again?' },
    ],
    controls: [slider('b', 'blue lift', 0, 1, 0.05, 0, n2), slider('p', 'pink turn', 0, 1, 0.05, 1, n2)],
    draw(g, at, v) {
      const end = at(6), B = mix(1 - at(2), v.b, end), K = mix(1 - at(4), v.p, end), T = 25 + 40 * at(1) + 15 * at(3), a = [1.5, 0, 0], b = [1.1 * (1 - K) + 0.2 * K, 1.4 * K, 0], c = [0.45, 0.5 * K, 1.35 * B], P = (i, j, k) => see([a[0] * i + b[0] * j + c[0] * k - 0.9, b[1] * j + c[1] * k - 0.6, c[2] * k], T, tilt), tilt = 0.45 - 0.44 * Math.sin(Math.PI * at(3)), rank = B > 0.001 ? (K > 0.001 ? 3 : 2) : K > 0.001 ? 2 : 1;
      for (let i = -2; i <= 2; i++) { const a = i * 0.8; g.line([see([a, -1.6, 0], T, tilt), see([a, 1.6, 0], T, tilt)], { c: 'soft', w: 1, o: 0.35 }); g.line([see([-1.6, a, 0], T, tilt), see([1.6, a, 0], T, tilt)], { c: 'soft', w: 1, o: 0.35 }); }
      const face = (q, col) => g.poly(q.map((z) => P(...z)), { c: col, fill: 0.16, o: at(0), w: 1.5 }); face([[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0]], 'yellow'); face([[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], 'yellow'); face([[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], 'yellow'); face([[0, 1, 0], [1, 1, 0], [1, 1, 1], [0, 1, 1]], 'yellow');
      for (let i = 1; i < 4; i++) for (let j = 1; j < 4; j++) for (let k = 0; k < 3; k++) g.dot(P(i / 4, j / 4, k / 2), { c: 'ink', r: 2.5, o: 0.6 * at(0) });
      g.arrow(P(0, 0, 0), P(1, 0, 0), { c: 'green', w: 5, upto: at(0) }); g.arrow(P(0, 0, 0), P(0, 1, 0), { c: 'pink', w: 5, upto: at(0) }); g.arrow(P(0, 0, 0), P(0, 0, 1), { c: 'blue', w: 5, upto: at(0) });
      hud(g); const o = at(1), low = (i) => i < rank; for (let i = 0; i < 3; i++) { g.rect(16 + 34 * i, 262, 30, 24, { c: low(i) ? 'yellow' : 'red', fill: low(i) ? 0.7 : 0.25, o }); }
      g.text(`rank ${rank}`, [132, 274], { align: 'left', c: 'yellow', o }); g.text(`nullity ${3 - rank}`, [200, 274], { align: 'left', c: 'red', o: at(3) }); g.tex(`${rank} + ${3 - rank} = 3`, [384, 274], { align: 'right', o: at(5) });
    },
  },
  17: {
    title: 'Why right angles make life easy', view: V,
    beats: [
      { say: 'To describe the yellow arrow using two directions, it’s tempting to take its shadow on each and add them.' },
      { say: 'With slanted directions that fails. The two shadows overlap, so their sum overshoots.', move: 3.6 },
      { say: 'Open the angle between the directions until it is a right angle. The gap closes.', move: 4.5 },
      { say: 'Now the shadows are the coordinates. Each one is a single dot product, and neither needs to know about the other.' },
      { say: 'Lengths behave too. The squares on the two parts have exactly the area of the square on the arrow.', move: 3.6 },
      { say: 'That is Pythagoras, and it keeps working in any number of dimensions as long as the directions are perpendicular.' },
      { say: 'Turn the pair of directions, or spoil the right angle, and watch the gap.' },
    ],
    state: { p: [2.5, 1.5] }, controls: [slider('a', 'angle', 30, 150, 1, 90, (x) => `${x}°`), slider('t', 'turn', -30, 60, 1, 10, (x) => `${x}°`)], drag: [grab('p')],
    draw(g, at, v) {
      const end = at(6), th = mix(mix(55, 90, at(2)), v.a, end), t = mix(10, v.t, end), sq = at(4) * (1 - end), x = mix(mix([2.5, 1.5], [1.75, 1.05], sq), v.p, end), q1 = ray(t), q2 = ray(t + th), a = by(dot(x, q1), q1), b = by(dot(x, q2), q2), s = add(a, b), gap = len(sub(s, x)), left = (p) => [-p[1], p[0]];
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, q1, { c: 'green', w: 1.5, o: 0.6 }); through(g, O, q2, { c: 'pink', w: 1.5, o: 0.6 });
      g.poly([O, x, add(x, left(x)), left(x)], { c: 'yellow', fill: 0.35, o: sq }); g.poly([O, a, sub(a, left(a)), by(-1, left(a))], { c: 'green', fill: 0.45, o: sq }); g.poly([a, x, sub(x, left(sub(x, a))), sub(a, left(sub(x, a)))], { c: 'pink', fill: 0.45, o: sq });
      g.line([x, a], { c: 'soft', w: 1.5, dash: true, o: at(0) * (1 - sq) }); g.line([x, b], { c: 'soft', w: 1.5, dash: true, o: at(0) * (1 - sq) });
      g.arrow(O, a, { c: 'green', w: 5, upto: during(at(0), 0.4, 1) }); g.arrow(mix(O, a, at(1)), mix(b, s, at(1)), { c: 'pink', w: 5, upto: during(at(0), 0.4, 1) }); g.line([x, s], { c: 'red', w: 4, o: at(1) * (gap > 0.05 ? 1 : 0) }); g.dot(s, { c: gap > 0.05 ? 'red' : 'yellow', o: at(1), r: 5 }); g.arrow(O, x, { c: 'yellow', w: 4 });
      grip(g, x, end); note(g, `\\text{gap} = ${n2(gap)}`, 14, 24, 106, { c: gap > 0.05 ? 'red' : 'yellow', o: at(1) * (1 - sq) }); note(g, 'c_1 = \\vec x \\cdot \\vec q_1, \\quad c_2 = \\vec x \\cdot \\vec q_2', 14, 276, 210, { o: at(3) * (1 - at(4)) }); note(g, `c_1^2 + c_2^2 = \\|\\vec x\\|^2`, 14, 24, 140, { o: sq }); note(g, `c_1^2 + c_2^2 + \\cdots + c_n^2 = \\|\\vec x\\|^2`, 14, 276, 226, { o: at(5) * (1 - end), c: 'yellow' });
    },
  },
  18: {
    title: 'The nearest point is straight across', view: V,
    beats: [
      { say: 'A line and a point off it. Which place on the line is nearest?' },
      { say: 'Try walking along it. The red gap shrinks, then grows again.', move: 5 },
      { say: 'It’s shortest where the gap meets the line at a right angle.' },
      { say: 'Anywhere else, the gap is the long side of a right-angled triangle, so it has to be longer.' },
      { say: 'The right angle does the algebra. Set $\\vec a \\cdot (\\vec b - x\\vec a) = 0$ and solve for $x$.' },
      { say: 'Do this to every point and the plane drops onto the line. Do it again and nothing moves: $P^2 = P$.', move: 4 },
      { say: 'Slide $x$ and try to beat the right angle. You can move $\\vec b$ too.' },
    ],
    state: { b: [-0.5, 2.5] }, controls: [slider('x', '$x$', -1.5, 1.5, 0.05, 1, n2)], drag: [grab('b')],
    draw(g, at, v) {
      const end = at(6), a = [3, 1.2], b = mix([-0.5, 2.5], v.b, end), best = dot(a, b) / dot(a, a), walk = mix(-1.3, 1.3, at(1)), away = at(3) * (1 - at(4)), x = mix(mix(at(1) < 1 ? walk : 1.3, best, at(2)) + away * 0.75, v.x, end), p = by(x, a), foot = by(best, a), e = len(sub(b, p)), ok = Math.abs(x - best) < 0.02, crowd = at(5) * (1 - end);
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, a, { c: 'green', w: 2.5, o: 0.7 }); g.arrow(O, a, { c: 'green', w: 4, upto: at(0) });
      g.poly([b, foot, p], { c: 'soft', fill: 0.25, w: 1.5, o: away }); const n = by(0.28 / len(a), a), m = [-n[1], n[0]]; if (ok || away) g.line([add(foot, n), add(add(foot, n), m), add(foot, m)], { c: 'ink', w: 2, o: at(2) });
      for (let i = -5; i <= 5; i++) for (let j = -3; j <= 3; j++) { const q = [i * 0.9 + 0.3, j * 0.95], f = by(dot(a, q) / dot(a, a), a); g.dot(mix(q, f, during(at(5), 0.15, 0.9)), { c: 'blue', r: 3, o: 0.8 * crowd }); }
      g.line([b, p], { c: ok ? 'yellow' : 'red', w: 4, o: during(at(1), 0, 0.15) }); g.dot(b, { c: 'ink', r: 6, o: at(0) }); g.tex('\\vec b', b, { dx: -14, dy: -10, o: at(0) }); g.tex('\\vec a', a, { c: 'green', dy: 16, o: at(0) }); g.dot(p, { c: ok ? 'yellow' : 'red', r: 6, o: during(at(1), 0, 0.15) });
      grip(g, b, end, 'ink'); note(g, `\\text{gap} = ${n2(e)}`, 14, 24, 104, { c: ok ? 'yellow' : 'red', o: at(1) }); note(g, `x = \\dfrac{\\vec a \\cdot \\vec b}{\\vec a \\cdot \\vec a} = ${n2(best)}`, 388, 268, 156, { t: 44, align: 'right', c: 'yellow', o: at(4) });
    },
  },
  19: {
    title: 'What least squares is least of', view: [-0.8, 6.4, -0.75, 4.65],
    beats: [
      { say: 'Five measurements. They nearly follow a line, but no line goes through them all.' },
      { say: 'Lay a line down. Each point misses by some height, up or down.' },
      { say: 'Turn every miss into a square, so that ups and downs both count and big misses count most.' },
      { say: 'Move the line. The squares swell and shrink. We want the total area as small as it can be.', move: 5 },
      { say: 'Here it is. No other line gives a smaller total.' },
      { say: 'At the best line the misses balance: they add up to 0, and so do the misses multiplied by the times.' },
      { say: 'Set the height $c$ and the slope $d$ yourself. Can you match the best total?' },
    ],
    controls: [slider('c', '$c$', -0.5, 3.5, 0.05, 2, n2), slider('d', '$d$', -0.5, 1.2, 0.05, 0, n2)],
    draw(g, at, v) {
      const T = [1, 2, 3, 4, 5], Y = [1, 2.2, 1.6, 3.4, 2.9], my = Y.reduce((a, b) => a + b) / 5, D = T.reduce((s, t, i) => s + (t - 3) * Y[i], 0) / 10, C = my - 3 * D, w = at(3), end = at(6), best = at(4);
      const c = mix(mix(2.6 - 1.4 * Math.sin(w * 3), C, best), v.c, end), d = mix(mix(-0.1 + 0.35 * Math.sin(w * 4.5), D, best), v.d, end), f = (t) => c + d * t, e = T.map((t, i) => Y[i] - f(t)), tot = e.reduce((s, x) => s + x * x, 0), min = T.reduce((s, t, i) => s + (Y[i] - C - D * t) ** 2, 0);
      g.axes({ step: 1, o: 0.7, x: [-0.4, 6.2], y: [-0.4, 4.4] });
      T.forEach((t, i) => { const h = Math.abs(e[i]), k = at(2), left = i > 2 ? -1 : 1; g.poly([[t, Y[i]], [t, f(t)], [t - left * h * k, f(t)], [t - left * h * k, Y[i]]], { c: e[i] > 0 ? 'blue' : 'pink', fill: 0.35, o: k, w: 1.5 }); g.line([[t, Y[i]], [t, f(t)]], { c: e[i] > 0 ? 'blue' : 'pink', w: 3, o: at(1) }); });
      g.line([[-0.4, f(-0.4)], [6.2, f(6.2)]], { c: 'yellow', w: 3.5, upto: at(1) }); T.forEach((t, i) => g.dot([t, Y[i]], { c: 'ink', r: 6, o: during(at(0), i / 6, (i + 2) / 6) }));
      note(g, `\\text{total area} = ${n2(tot)}`, 58, 20, 152, { c: 'yellow', o: at(2) }); note(g, `\\text{best} = ${n2(min)}`, 58, 44, 104, { o: at(4), c: 'green' }); note(g, `${e.map((x) => `${x < 0 ? '-' : '+'} ${n2(Math.abs(x))}`).join(' ').replace(/^\+ /, '')} = 0`, 386, 236, 296, { align: 'right', size: 15, o: at(5) * (1 - end) });
    },
  },
  20: {
    title: 'Straightening a pair of arrows', view: [-1.6, 5.6, -1.4, 4],
    beats: [
      { say: 'These two arrows lean towards each other. We’d like a perpendicular pair that reaches the same points.' },
      { say: 'Keep the green one. The trouble with pink is the part that repeats green: its shadow.' },
      { say: 'Take that part away. Pink slides back, and what’s left stands at a right angle.', move: 3.6 },
      { say: 'Now shrink or stretch each to length 1. That is a perfect little set of axes.' },
      { say: 'Nothing was lost. We only took green from pink, so the pair still reaches everything it did before.' },
      { say: 'Keep a note of what was taken and scaled, and you can rebuild the originals. Those numbers are $R$ in $A = QR$.' },
      { say: 'Drag the arrows. What happens to $r_{22}$ as they line up?' },
    ],
    state: { a: [3, 1], b: [2, 3] }, drag: [grab('a', [-1.2, 5, -1, 3.4]), grab('b', [-1.2, 5, -1, 3.4])],
    draw(g, at, v) {
      const end = at(6), a = mix([3, 1], v.a, end), b = mix([2, 3], v.b, end), na = len(a) || 1, q1 = by(1 / na, a), r12 = dot(q1, b), sh = by(r12, q1), rest = sub(b, sh), r22 = len(rest), q2 = r22 > 1e-6 ? by(1 / r22, rest) : O, slide = at(2), unit = at(3), back = Math.max(at(5), end);
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.grid([q1[0], q2[0], q1[1], q2[1]], { c: 'blue', o: 0.35 * at(4) * (1 - 0.5 * back) }); through(g, O, a, { c: 'green', w: 1.5, o: 0.4 * at(1) });
      g.line([b, sh], { c: 'soft', w: 2, dash: true, o: at(1) }); g.line([O, sh], { c: 'red', w: 8, o: 0.8 * at(1) * (1 - unit), upto: at(1) });
      g.arrow(O, a, { c: 'green', w: 4, upto: at(0), o: 1 - 0.65 * unit + 0.65 * back }); g.arrow(O, b, { c: 'pink', w: 4, upto: at(0), o: 1 - 0.65 * slide + 0.65 * back }); g.arrow(O, mix(b, rest, slide), { c: 'pink', w: 4, o: (slide > 0 ? 1 : 0) * (1 - unit) });
      const n = by(0.25, q1), m = by(0.25, q2); g.line([n, add(n, m), m], { c: 'ink', w: 2, o: during(at(2), 0.7, 1) }); g.arrow(O, mix(a, q1, unit), { c: 'green', w: 5, o: unit }); g.arrow(O, mix(rest, q2, unit), { c: 'pink', w: 5, o: unit });
      g.tex('\\vec q_1', q1, { c: 'green', dy: 18, o: unit }); g.tex('\\vec q_2', q2, { c: 'pink', dx: -18, dy: -4, o: unit }); g.text('shadow', by(0.62, sh), { c: 'red', dy: 20, o: at(1) * (1 - unit) });
      grip(g, a, end, 'green'); grip(g, b, end, 'pink'); note(g, `R = \\begin{pmatrix}${n2(na)} & ${n2(r12)}\\\\ 0 & ${n2(r22)}\\end{pmatrix}`, 388, 262, 156, { t: 48, align: 'right', o: at(5), c: 'yellow' });
    },
  },
  21: {
    title: 'What a determinant measures',
    view: [-1.6, 5.6, -1.4, 4],
    beats: [
      { say: 'Start with one square of area 1. Its sides are two arrows, one step right and one step up.' },
      { say: 'A matrix moves the whole plane, keeping grid lines straight and evenly spaced.', move: 3.6 },
      { say: 'Its columns say where the two arrows land. The square has become a parallelogram.' },
      { say: 'How big is it? Put it in a box, and the box has pieces to take away.' },
      { say: 'Slide the pieces together. What’s left over is $ad - bc$, so that is the area.', move: 3.6 },
      { say: 'Every other square stretched by the same amount. The determinant is how much the matrix scales all area.' },
      { say: 'Drag either arrow. Try to make the area 0, then cross one arrow over the other and watch the sign.' },
    ],
    state: { u: [3, 1], w: [1, 2] },
    drag: [{ at: (v) => v.u, set: (v, p) => { v.u = p.map((x, i) => Math.round(Math.max(i ? -1.2 : -1.4, Math.min(i ? 3.8 : 5.4, x)) * 10) / 10); } }, { at: (v) => v.w, set: (v, p) => { v.w = p.map((x, i) => Math.round(Math.max(i ? -1.2 : -1.4, Math.min(i ? 3.8 : 5.4, x)) * 10) / 10); } }],
    draw(g, at, v) {
      const end = at(6), move = at(1), u = mix([1, 0], end ? v.u : [3, 1], move), w = mix([0, 1], end ? v.w : [1, 2], move), [a, c] = u, [b, d] = w, D = a * d - b * c;
      g.grid([1, 0, 0, 1], { c: 'faint', o: 0.7 }); g.grid([a, b, c, d], { c: 'blue', o: 0.28 * during(at(1), 0, 0.5) * (1 - 0.65 * at(3) * (1 - at(5))) });
      const boxed = at(3) * (1 - at(5)), join = at(4), sum = [a + b, c + d];
      if (boxed > 0) { // box (a+b)(c+d) minus two bc rectangles and four triangles; pairs of triangles slide into rectangles ac and bd
        g.poly([[0, 0], [a + b, 0], sum, [0, c + d]], { c: 'soft', fill: 0.08, o: boxed });
        const T = (pts, col, by) => g.poly(pts.map((p) => [p[0] + by[0] * join, p[1] + by[1] * join]), { c: col, fill: 0.55, o: boxed, w: 1 });
        g.rect(a, 0, b, c, { c: 'red', fill: 0.55, o: boxed, w: 1 }); g.rect(0, d, b, c, { c: 'red', fill: 0.55, o: boxed, w: 1 });
        T([[0, 0], [a, 0], [a, c]], 'green', [0, 0]); T([[b, c + d], sum, [b, d]], 'green', [-b, -d]); T([[a, c], [a + b, c], sum], 'pink', [0, 0]); T([[0, 0], [b, d], [0, d]], 'pink', [a, c]);
        g.tex('ac', [a * 0.7, c * 0.25], { o: join * boxed, size: 14 }); g.tex('bd', [a + b * 0.7, c + d * 0.3], { o: join * boxed, size: 14 });
        g.tex('bc', [a + b / 2, c / 2], { o: boxed, size: 14 }); g.tex('bc', [b / 2, d + c / 2], { o: boxed, size: 14 });
      }
      g.poly([[0, 0], u, [a + b, c + d], w], { c: D < 0 ? 'red' : 'yellow', fill: 0.38 * (1 - join * (1 - at(5))) + 0.02, o: at(0) * (1 - 0.8 * join * (1 - at(5))) });
      g.arrow([0, 0], u, { c: 'green', w: 4, upto: at(0) }); g.arrow([0, 0], w, { c: 'pink', w: 4, upto: at(0) });
      const names = at(2) * (1 - boxed); g.tex(`(${n1(a)}, ${n1(c)})`, u, { c: 'green', o: names, dx: 6, dy: 15 + 9 * end, size: 14 }); g.tex(`(${n1(b)}, ${n1(d)})`, w, { c: 'pink', o: names, dx: -4, dy: -14 - 9 * end, size: 14 });
      for (const [p, c] of [[u, 'green'], [w, 'pink']]) g.dot(p, { c, r: 4 + 8 * end, o: 0.45 * end });
      g.view([0, 400, 300, 0], true);
      if (at(5) > 0) g.tex(`\\det\\begin{pmatrix}${n1(a)} & ${n1(b)}\\\\ ${n1(c)} & ${n1(d)}\\end{pmatrix} = ${n1(D)}`, [388, 262], { align: 'right', o: at(5), c: D < 0 ? 'red' : 'yellow' });
      g.tex('(a+b)(c+d) - ac - bd - 2bc = ad - bc', [388, 270], { align: 'right', o: join * (1 - at(5)), c: 'yellow' });
    },
  },
  22: {
    title: 'Cramer’s rule is a comparison of areas', view: [-1.1, 5.9, -1.35, 3.9],
    beats: [
      { say: 'The yellow arrow is some green plus some pink. We want only the amount of green, $x$.' },
      { say: 'Start with the parallelogram on green and pink. Call its area $D$.' },
      { say: 'Stretch the green side by $x$. The area is stretched by $x$ as well.' },
      { say: 'Now slide the far side along the pink direction until the corner meets the yellow tip. Sliding doesn’t change the area.', move: 4 },
      { say: 'So the parallelogram on yellow and pink has area $xD$. Divide by $D$ and there is $x$.' },
      { say: 'As determinants: put the target in place of the green column, and divide by the original. That is Cramer’s rule.' },
      { say: 'Drag the yellow arrow along the pink direction. Which number refuses to change?' },
    ],
    state: { b: [3.6, 2.4] }, drag: [grab('b', [-0.8, 5.2, -0.8, 3.5])],
    draw(g, at, v) {
      const end = at(6), a = [2, 0.4], p = [0.5, 1.4], b = mix([3.6, 2.4], v.b, end), [x, y] = amounts(b, a, p), D = area(a, p), grow = at(2), slide = at(3), s = add(by(mix(1, x, grow), a), by(y * slide, p));
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.poly([O, a, add(a, p), p], { c: 'soft', fill: 0.12, dash: true, w: 1.5, o: grow }); g.poly([O, s, add(s, p), p], { c: 'blue', fill: 0.35, o: at(1) });
      g.line([by(x, a), add(by(x, a), by(1.4 * y, p))], { c: 'pink', w: 1.5, dash: true, o: at(3) }); g.arrow(O, by(mix(1, x, grow), a), { c: 'green', w: 4, upto: at(0) }); g.arrow(O, p, { c: 'pink', w: 4, upto: at(0) }); g.arrow(O, b, { c: 'yellow', w: 4, upto: at(0) });
      g.tex('\\vec b', b, { c: 'yellow', dx: 14, dy: -8 - 8 * end, o: at(0) });
      grip(g, b, end); note(g, `D = ${n2(D)}`, 14, 22, 90, { o: at(1), c: 'soft' }); note(g, `\\text{blue area} = ${n2(area(s, p))}`, 14, 46, 150, { o: at(1), c: 'blue' }); note(g, `x = \\dfrac{${n2(area(b, p))}}{${n2(D)}} = ${n2(x)}`, 388, 268, 132, { t: 44, align: 'right', o: at(4) * (1 - at(5)) + end, c: 'green' }); note(g, `x = \\dfrac{\\det(\\vec b, \\vec a_2)}{\\det(\\vec a_1, \\vec a_2)}`, 388, 268, 132, { t: 46, align: 'right', o: at(5) * (1 - end), c: 'green' });
    },
  },
  23: {
    title: 'The directions a matrix leaves alone', view: [-3.2, 3.2, -2.4, 2.4],
    beats: [
      { say: 'Green goes in, yellow comes out. This matrix usually knocks an arrow off its own line.' },
      { say: 'Swing the green arrow round and watch the yellow one. Sometimes it leads, sometimes it lags.', move: 6 },
      { say: 'But here they line up. The arrow isn’t turned at all, only made twice as long.', move: 3 },
      { say: 'There is one more such direction. Along this one, everything is halved.', move: 3 },
      { say: 'Watch the whole plane move. Those two lines slide along themselves while everything else is dragged round.', move: 4.5 },
      { say: 'Arrows like these are eigenvectors, and the stretch is the eigenvalue: $A\\vec x = \\lambda\\vec x$.' },
      { say: 'Turn the arrow yourself. How many places can you find where the two agree?' },
    ],
    controls: [slider('t', 'angle', 0, 360, 1, 100, (x) => `${x}°`)],
    draw(g, at, v) {
      const M = [1, 1, 0.5, 1.5], low = Math.atan2(-1, 2) / RAD, end = at(6), t = mix(mix(mix(100, 100 + 360, at(1)), 405, at(2)), 360 + low, at(3)), th = end ? mix(360 + low, v.t, end) : t, x = ray(th), y = ap(M, x), off = area(x, y) / len(y), hit = Math.abs(off) < 0.02, m = mix([1, 0, 0, 1], M, at(4) * (1 - during(at(5), 0, 0.6)));
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.grid(m, { c: 'blue', o: 0.4 * at(4) * (1 - at(5)) }); through(g, O, [1, 1], { c: 'pink', w: 2, o: during(at(2), 0.7, 1) }); through(g, O, [2, -1], { c: 'pink', w: 2, o: during(at(3), 0.7, 1) });
      through(g, O, x, { c: 'green', w: 1.5, dash: true, o: 0.6 }); g.circle(O, 1, { c: 'soft', w: 1, o: 0.6 * at(1) }); g.arrow(O, y, { c: 'yellow', w: 5, upto: at(0) }); g.arrow(O, x, { c: 'green', w: 4, upto: at(0) });
      g.tex('\\lambda = 2', [1.75, 1.75], { c: 'pink', dx: 32, dy: 6, o: at(2) }); g.tex('\\lambda = \\tfrac12', [2.5, -1.25], { c: 'pink', dy: 22, dx: -8, o: at(3) });
      note(g, mat(M), 14, 32, 88, { t: 48, o: at(0) }); note(g, hit ? `\\text{lined up, } \\times ${n2(dot(x, y))}` : '\\text{turned off its line}', 14, 276, 166, { c: hit ? 'pink' : 'soft', o: at(1) });
    },
  },
  24: {
    title: 'Hundreds of steps for the price of one', view: V,
    beats: [
      { say: 'Apply the same matrix again and again. Where does this arrow end up?' },
      { say: 'Split it along the two directions the matrix leaves alone.' },
      { say: 'Now one step is easy. The green part grows by $1.3$, the pink part shrinks by $0.6$, and neither disturbs the other.' },
      { say: 'Another step does the same again, and another. No fresh matrix arithmetic, only powers of two numbers.', move: 5 },
      { say: 'So $k$ steps cost no more than one: multiply the parts by $1.3^k$ and $0.6^k$. That’s what $A = S\\Lambda S^{-1}$ says.' },
      { say: 'And you can see the future. The pink part dies away, so the arrow swings towards the green line.' },
      { say: 'Move the starting arrow and choose $k$. Is there a start that never swings to the green line?' },
    ],
    state: { x: [-0.8, 2.4] }, controls: [slider('k', '$k$', 0, 6, 0.1, 0, n1)], drag: [grab('x', [-2.4, 2.4, -2.4, 2.4])],
    draw(g, at, v) {
      const end = at(6), G = [2, 1], K = [-1, 1], x = mix([-0.8, 2.4], v.x, end), [a, b] = amounts(x, G, K), after = (k) => add(by(a * 1.3 ** k, G), by(b * 0.6 ** k, K)), k = mix(at(2) + 3 * at(3), v.k, end), y = after(k), split = at(1);
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, G, { c: 'green', w: 1.5, o: 0.7 * split }); through(g, O, K, { c: 'pink', w: 1.5, o: 0.7 * split }); g.arrow(O, x, { c: 'soft', w: 3, o: during(k, 0, 0.3) });
      const g1 = by(a * 1.3 ** k, G), k1 = by(b * 0.6 ** k, K); g.line([g1, y, k1], { c: 'soft', w: 1.5, dash: true, o: split }); g.arrow(O, g1, { c: 'green', w: 5, upto: split }); g.arrow(O, k1, { c: 'pink', w: 5, upto: split }); g.arrow(O, y, { c: 'yellow', w: 4, upto: at(0) });
      for (let i = 0; i <= 6; i++) if (i <= k + 0.01) g.dot(after(i), { c: 'yellow', r: 4, o: 0.9 * during(at(2), 0, 0.2) }); g.line(Array.from({ length: 41 }, (_, i) => after((k * i) / 40)), { c: 'yellow', w: 1.5, dash: true, o: 0.6 });
      const ahead = at(5) * (1 - end); g.line(Array.from({ length: 41 }, (_, i) => after(4 + (3 * i) / 40)), { c: 'yellow', w: 2.5, dash: true, upto: ahead, o: ahead });
      grip(g, x, end, 'soft'); note(g, 'A^k = S\\Lambda^kS^{-1}', 388, 278, 124, { align: 'right', c: 'yellow', o: at(4) }); note(g, `k = ${n1(k)}`, 14, 24, 74, { o: at(2) }); note(g, `1.3^{${n1(k)}} = ${n2(1.3 ** k)}`, 14, 252, 116, { c: 'green', o: at(2) }); note(g, `0.6^{${n1(k)}} = ${n2(0.6 ** k)}`, 14, 278, 116, { c: 'pink', o: at(2) });
    },
  },
  25: {
    title: 'A matrix as a current', view: V,
    beats: [
      { say: 'Now let the matrix set a speed. At each point $\\vec u$, the current flows with velocity $A\\vec u$.' },
      { say: 'Drop in a leaf and let it drift. The path bends, so what is it doing?', move: 5 },
      { say: 'On two special lines the current points straight along the line. Leaves there never leave it.', move: 4.5 },
      { say: 'On the green line they drift in slowly, on the pink line fast. Each part shrinks at its own rate, $e^{\\lambda t}$.' },
      { say: 'Any other leaf is a mix of the two. The fast part dies first, so every path bends in along the slow line.', move: 6 },
      { say: 'So the solution is $\\vec u(t) = c_1e^{-0.4t}\\vec v_1 + c_2e^{-2t}\\vec v_2$, and splitting the start gives $c_1$ and $c_2$.' },
      { say: 'Change the two rates. What happens to the leaves when one of them goes above 0?' },
    ],
    controls: [slider('p', 'green rate', -2, 1, 0.1, -0.4, n1), slider('q', 'pink rate', -2, 1, 0.1, -2, n1)],
    draw(g, at, v) {
      const end = at(6), p = mix(-0.4, v.p, end), q = mix(-2, v.q, end), G = [2, 1], K = [-1, 1.4], path = (s, t) => { const [a, b] = amounts(s, G, K); return add(by(a * Math.exp(p * t), G), by(b * Math.exp(q * t), K)); }, speed = (u) => { const [a, b] = amounts(u, G, K); return add(by(a * p, G), by(b * q, K)); };
      for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) { const c = [i * 1.1, j * 1.1], s = speed(c), n = len(s); if (n > 0.02) g.arrow(sub(c, by(0.24 / n, s)), add(c, by(0.24 / n, s)), { c: 'blue', w: 1.6, o: at(0) * clamp(0.25 + n / 6, 0, 0.8) }); }
      through(g, O, G, { c: 'green', w: 2.5, o: 0.8 * at(2) }); through(g, O, K, { c: 'pink', w: 2.5, o: 0.8 * at(2) });
      const leaf = (s, T, c, o) => { if (o <= 0) return; g.line(Array.from({ length: 61 }, (_, i) => path(s, (T * i) / 60)), { c, w: 2.5, o: 0.8 * o }); g.dot(path(s, T), { c, r: 5, o }); };
      leaf([-1, 3.3], 5 * at(1), 'yellow', Math.max(0.001, during(at(1), 0, 0.05)) * (at(1) > 0 ? 1 : 0)); for (const s of [1, -1]) { leaf(by(2.1 * s, G), 2.5 * at(2) + 1.5 * at(3), 'green', at(2) > 0 ? 1 - at(4) : 0); leaf(by(2.2 * s, K), 2.5 * at(2) + 1.5 * at(3), 'pink', at(2) > 0 ? 1 - at(4) : 0); }
      const ring = [[4.4, -1], [3, 3.2], [-4.4, 1], [-3, -3.2], [1, -3.3], [-3.6, 2.8], [3.6, -2.8], [0.6, 3.4]]; for (const s of ring) leaf(end ? by(p > 0 || q > 0 ? 0.35 : 1, s) : s, 4 * at(4), 'yellow', at(4) > 0 ? 0.9 : 0);
      const cut = at(5) * (1 - end), s0 = [-1, 3.3], [c1, c2] = amounts(s0, G, K); g.arrow(O, by(c1, G), { c: 'green', w: 5, upto: cut, o: cut }); g.arrow(O, by(c2, K), { c: 'pink', w: 5, upto: cut, o: cut }); g.line([by(c1, G), s0, by(c2, K)], { c: 'ink', w: 2, dash: true, o: cut }); g.dot(s0, { c: 'ink', r: 6, o: cut }); note(g, `c_1 = ${n1(c1)},\\ c_2 = ${n1(c2)}`, 14, 276, 128, { o: cut });
      note(g, 'e^{-0.4t}', 388, 42, 66, { align: 'right', c: 'green', o: at(3) * (1 - end) }); note(g, 'e^{-2t}', 14, 24, 56, { c: 'pink', o: at(3) * (1 - end) }); note(g, `\\text{${p < 0 && q < 0 ? 'everything dies away' : p > 0 && q > 0 ? 'everything flies out' : p * q < 0 ? 'in along one, out along the other' : 'one part never changes'}}`, 14, 276, 256, { c: 'yellow', o: end });
    },
  },
  26: {
    title: 'What symmetry does to eigenvectors', view: [-4, 4, -3, 3],
    beats: [
      { say: 'This matrix turns the unit circle into an ellipse. Watch the longest and shortest directions of that ellipse.', move: 3.6 },
      { say: 'For this lopsided matrix, the eigenvector lines aren’t the axes of the ellipse. They meet at an awkward angle.' },
      { say: 'Now bring the two corner entries closer together, until the matrix is symmetric.', move: 5 },
      { say: 'The eigenvector lines have opened to a right angle, and they lie exactly along the ellipse’s axes.' },
      { say: 'So a symmetric matrix only stretches, or flips, along perpendicular directions. No hidden turning.', move: 4 },
      { say: 'Add up the stretches, one direction at a time: $A = \\lambda_1\\vec q_1\\vec q_1^{\\mathsf T} + \\lambda_2\\vec q_2\\vec q_2^{\\mathsf T}$. That is the spectral theorem.' },
      { say: 'Set the two corner entries. When is the angle a right angle?' },
    ],
    controls: [slider('b', 'top right', -1, 1.5, 0.1, 1.2, n1), slider('c', 'bottom left', -1, 1.5, 0.1, 0.4, n1)],
    draw(g, at, v) {
      const end = at(6), b = mix(mix(1.4, 0.8, at(2)), v.b, end), c = mix(mix(0.2, 0.8, at(2)), v.c, end), M = [2, b, c, 1], disc = 1 + 4 * b * c, real = disc >= 0, l = real ? [(3 + Math.sqrt(disc)) / 2, (3 - Math.sqrt(disc)) / 2] : [], dir = (t) => { const a = [b, t - 2], d = [t - 1, c], p = len(a) > len(d) ? a : d; return len(p) < 1e-6 ? (t > 1.5 ? [1, 0] : [0, 1]) : by(1 / len(p), p); }, grow = at(4) > 0 && !end ? at(4) : at(0), m = mix([1, 0, 0, 1], M, grow);
      g.grid(undefined, { c: 'faint', o: 0.7 }); g.circle(O, 1, { c: 'soft', w: 1.5 }); const pts = Array.from({ length: 73 }, (_, i) => ap(m, ray(i * 5))); g.poly(pts, { c: 'yellow', fill: 0.12, w: 3 });
      const E = l.map(dir), o = at(1); if (real) E.forEach((e, i) => { const C = i ? 'pink' : 'green'; through(g, O, e, { c: C, w: 2, o: 0.8 * o }); g.arrow(O, ap(m, e), { c: C, w: 5, o }); });
      const S = Math.atan2(2 * (2 * c + b), 4 + b * b - c * c - 1) / 2 / RAD, r = (t) => { const w = ray(t), z = [w[0] * 2 + w[1] * c, w[0] * b + w[1]]; return len(z); }; for (const t of [S, S + 90]) g.line([by(-r(t), ray(t)), by(r(t), ray(t))], { c: 'soft', w: 2, dash: true, o: o * (1 - at(4)) });
      if (real && at(3) > 0) { const [e, f] = [by(0.32, E[0]), by(0.32, E[1])]; g.line([e, add(e, f), f], { c: 'ink', w: 2.5, upto: at(3), o: at(3) * (1 - end) }); const x = ray(100), parts = E.map((q, i) => by(l[i] * dot(q, x), q)), sum = at(5) * (1 - end); g.arrow(O, x, { c: 'ink', w: 3, o: sum }); g.arrow(O, parts[0], { c: 'green', w: 5, upto: during(sum, 0, 0.4), o: sum }); g.arrow(parts[0], add(...parts), { c: 'pink', w: 5, upto: during(sum, 0.4, 0.8), o: sum }); g.dot(add(...parts), { c: 'yellow', r: 7, o: during(sum, 0.8, 1) }); }
      let ang = real ? Math.acos(clamp(Math.abs(dot(E[0], E[1])), 0, 1)) / RAD : 0; if (!Number.isFinite(ang)) ang = 0;
      note(g, mat(M), 14, 32, 100, { t: 48 }); note(g, real ? `\\text{angle } ${Math.round(ang)}^\\circ` : '\\text{no real eigenvectors}', 14, 276, real ? 96 : 176, { o, c: ang > 89.4 ? 'yellow' : 'soft' }); note(g, `\\lambda = ${l.map(n2).join(',\\ ')}`, 388, 276, 134, { align: 'right', o: Math.max(at(4) * (1 - end), end * (real ? 1 : 0)) });
    },
  },
  27: {
    title: 'Bowl, trough or saddle', view: [-3.1, 3.1, -1.75, 2.9],
    beats: [
      { say: 'Draw $x^2 + 2t\\,xy + y^2$ as a height above the plane. With $t = 0$ it’s a round bowl, with its lowest point at 0.' },
      { say: 'Turn up the cross term. Along one diagonal the bowl gets shallower, though it’s still a bowl.', move: 4 },
      { say: 'At $t = 1$ that direction is completely flat. The bowl has become a trough.', move: 3 },
      { say: 'Any further and it drops below 0. The bottom of the bowl is now a pass between two hills: a saddle.', move: 3 },
      { say: 'Complete the square and you can see it coming: $(x + ty)^2 + (1 - t^2)y^2$. It all hangs on the sign of $1 - t^2$.' },
      { say: 'Those two numbers, $1$ and $1 - t^2$, are the pivots. All pivots positive means a true bowl: positive definite.' },
      { say: 'Slide $t$ and spin the view. Does the sign of $t$ matter?' },
    ],
    controls: [slider('t', '$t$', -1.6, 1.6, 0.05, 0.5, n2), slider('r', 'spin', 0, 90, 1, 20, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), t = mix(0.7 * at(1) + 0.3 * at(2) + 0.6 * at(3) - 1.1 * at(5), v.t, end), spin = mix(20 + 8 * at(4), v.r, end), f = (x, y) => x * x + 2 * t * x * y + y * y, P = (x, y) => see([x, y, 0.52 * f(x, y)], spin, 0.36), n = 10, S = 1.25, grow = at(0);
      const floor = [[-S, -S], [S, -S], [S, S], [-S, S]].map(([x, y]) => see([x * 1.25, y * 1.25, 0], spin, 0.36)); g.poly(floor, { c: 'soft', fill: 0.12, w: 1 });
      const strand = (F) => { for (let i = 0; i < 24; i++) { const a = -S + (2 * S * i) / 24, b = a + (2 * S) / 24, [p, q] = [F(a), F(b)], h = f((p[0] + q[0]) / 2, (p[1] + q[1]) / 2); g.line([P(...p), P(...q)], { c: h < -0.002 ? 'red' : h > 0.9 ? 'blue' : 'green', w: h < 0 ? 2.5 : 1.6, o: 0.85 * grow }); } };
      for (let i = 0; i <= n; i++) { const a = -S + (2 * S * i) / n; strand((s) => [a, s]); strand((s) => [s, a]); }
      const D = Array.from({ length: 41 }, (_, i) => { const a = -S + (2 * S * i) / 40; return P(a, t < 0 ? a : -a); }); g.line(D, { c: 'yellow', w: 4, o: during(at(1), 0, 0.3) }); g.dot(P(0, 0), { c: 'yellow', r: 5 });
      const k = 1 - t * t, name = Math.abs(k) < 0.004 ? 'trough' : k > 0 ? 'bowl' : 'saddle'; note(g, `t = ${n2(t)}`, 14, 24, 80, { o: at(1) }); note(g, `1 - t^2 = ${n2(k)}`, 14, 276, 122, { c: k < -0.004 ? 'red' : 'green', o: at(4) }); note(g, `\\text{${name}}`, 388, 276, 70, { align: 'right', c: 'yellow', o: 1 });
    },
  },
  28: {
    title: 'When two eigenvectors become one', view: V,
    beats: [
      { say: 'This matrix has two eigenvector lines. Splitting an arrow along them makes powers easy.' },
      { say: 'Shrink the bottom corner towards 0. The two lines close like scissors, and their eigenvalues close in on each other.', move: 5 },
      { say: 'At 0 they are one line. The eigenvalue counts twice but has only one direction. There’s nothing left to split along.' },
      { say: 'So what does the matrix do to an arrow off that line? It slides it sideways, by exactly the green arrow.', move: 3 },
      { say: 'And again, by the same amount. Not growing by a factor, but step by step.', move: 4.5 },
      { say: 'That is a Jordan block. It keeps $\\vec v$ fixed and sends $\\vec w$ to $\\vec w + \\vec v$, so $k$ steps give $\\vec w + k\\vec v$.' },
      { say: 'Set the corner $s$ and the number of steps. Even a tiny $s$ gives you two directions again.' },
    ],
    controls: [slider('s', '$s$', 0, 0.6, 0.02, 0.04, n2), slider('k', 'steps', 0, 4, 1, 2)],
    draw(g, at, v) {
      const end = at(6), s = mix(0.6 * (1 - at(1)), v.s, end), k = mix(at(3) + 3 * at(4), v.k, end), M = [1, 1, s, 1], r = Math.sqrt(s), w = [-2, 1], short = (x) => (Math.abs(x - Math.round(x)) < 0.004 ? String(Math.round(x)) : n2(x));
      const step = (n) => { let p = w; const i = Math.floor(n + 1e-9); for (let j = 0; j < i; j++) p = ap(M, p); return mix(p, ap(M, p), n - i); }, one = s < 0.0005;
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, [1, r], { c: 'green', w: 3, o: at(0) }); through(g, O, [1, -r], { c: 'pink', w: 3, o: at(0) * (one ? 0 : 1) });
      if (at(3) > 0) { for (let i = 0; i <= 4; i++) if (i <= k + 0.01) { const p = step(i); g.arrow(O, p, { c: 'yellow', w: i >= k - 0.99 ? 4 : 2, o: i >= k - 0.99 ? 1 : 0.4 }); if (i < k - 0.01) g.arrow(p, step(Math.min(k, i + 1)), { c: 'green', w: 3 }); } } g.arrow(O, w, { c: 'yellow', w: 4, o: at(2) * (k > 1 ? 0.4 : 1), upto: at(2) }); g.arrow(O, [1, r], { c: 'green', w: 5, o: at(0) });
      if (at(5) > 0) { g.tex('\\vec w', w, { c: 'yellow', dx: -10, dy: -14, o: at(5) }); g.tex('\\vec v', [1, r], { c: 'green', dy: 16, o: at(5) * (1 - end) }); }
      note(g, mat(M, short), 14, 32, 104, { t: 48 }); note(g, one ? '\\lambda = 1 \\text{ twice, one line}' : `\\lambda = ${n2(1 + r)},\\ ${n2(1 - r)}`, 14, 276, 176, { c: one ? 'red' : 'ink' }); note(g, `\\begin{pmatrix}1 & 1\\\\ 0 & 1\\end{pmatrix}^k = \\begin{pmatrix}1 & k\\\\ 0 & 1\\end{pmatrix}`, 388, 266, 172, { t: 48, align: 'right', o: at(5) * (1 - end), c: 'yellow' });
    },
  },
  29: {
    title: 'Every matrix is turn, stretch, turn', view: V,
    beats: [
      { say: 'Here’s a circle with two perpendicular arrows, and a matrix that seems to do something messy to it.', move: 4 },
      { say: 'Go back. These two arrows were chosen with care: they’re the ones that land on the axes of the ellipse.', move: 3 },
      { say: 'Step one: turn, until the two arrows lie along the axes.' , move: 3 },
      { say: 'Step two: stretch along the axes. By $3$ one way and $1$ the other. These are the singular values.', move: 3 },
      { say: 'Step three: turn again, into place. It’s the same ellipse as before.', move: 3 },
      { say: 'Every matrix comes apart like this: $A = U\\Sigma V^{\\mathsf T}$. Turn, stretch, turn, read from the right.' },
      { say: 'Set the two stretches and the two turns. What does the matrix lose when a stretch is 0?' },
    ],
    controls: [slider('p', '$\\sigma_1$', 0, 3.4, 0.1, 2.5, n1), slider('q', '$\\sigma_2$', 0, 3.4, 0.1, 0.5, n1), slider('a', 'first turn', -90, 90, 5, 40, (x) => `${x}°`), slider('b', 'last turn', -90, 90, 5, -20, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), p = mix(3, v.p, end), q = mix(1, v.q, end), a = mix(-30, v.a, end), b = mix(20, v.b, end), D = [p, 0, 0, q], full = mm(rot(b), mm(D, rot(a))), direct = mix([1, 0, 0, 1], full, at(0) * (1 - at(1))), staged = mm(rot(b * at(4)), mm(mix([1, 0, 0, 1], D, at(3)), rot(a * at(2)))), m = at(2) > 0 ? staged : direct, v1 = ray(-a), v2 = ray(90 - a);
      g.grid(undefined, { c: 'faint', o: 0.6 }); g.axes({ o: 0.5 }); g.grid(m, { c: 'blue', o: 0.22, n: 6 }); g.circle(O, 1, { c: 'soft', w: 1.5 }); g.poly(Array.from({ length: 73 }, (_, i) => ap(m, ray(i * 5))), { c: 'yellow', fill: 0.16, w: 3 });
      g.arrow(O, ap(m, v1), { c: 'green', w: 5 }); g.arrow(O, ap(m, v2), { c: 'pink', w: 5 });
      const now = (i) => at(i) * (1 - (i < 4 ? at(i + 1) : at(5))); note(g, '\\text{1. turn}', 14, 24, 72, { o: now(2) }); note(g, `\\text{2. stretch by } 3 \\text{ and } 1`, 14, 24, 160, { o: now(3) }); note(g, '\\text{3. turn}', 14, 24, 72, { o: now(4) }); note(g, 'A = U\\Sigma V^{\\mathsf T}', 14, 24, 100, { o: at(5), c: 'yellow' }); note(g, `A = ${mat(full, n2)}`, 14, 266, 172, { t: 48, o: at(5) });
    },
  },
  30: {
    title: 'Finding the direction that matters', view: V,
    beats: [
      { say: 'A cloud of data with its average moved to the origin. If you could keep only one direction, which would you pick?' },
      { say: 'Try a line. Drop every point onto it, and look at how spread out the shadows are.' , move: 3.6 },
      { say: 'Turn the line. The spread along it grows, while the distances off it shrink.', move: 5 },
      { say: 'It’s a trade. Spread along plus spread across always comes to the same total, by Pythagoras.' },
      { say: 'So the line with the widest spread is also the one that fits best. That is the first principal component.', move: 3 },
      { say: 'Slide the points onto it. Two numbers per point have become one, and most of the picture survives.', move: 3.6 },
      { say: 'Turn the line and find the direction that keeps the most.' },
    ],
    controls: [slider('t', 'angle', 0, 180, 1, 100, (x) => `${x}°`)],
    draw(g, at, v) {
      const r = seeded(11), R = rot(28), raw = Array.from({ length: 26 }, () => ap(R, [(r() + r() + r() - 1.5) * 2.9, (r() + r() + r() - 1.5) * 1.0])), c = by(1 / 26, raw.reduce(add, O)), pts = raw.map((p) => sub(p, c)), xx = pts.reduce((s, p) => s + p[0] ** 2, 0) / 26, yy = pts.reduce((s, p) => s + p[1] ** 2, 0) / 26, xy = pts.reduce((s, p) => s + p[0] * p[1], 0) / 26, best = Math.atan2(2 * xy, xx - yy) / 2 / RAD, end = at(6);
      const th = mix(mix(mix(100, 215, at(2)), 180 + best, at(4)), v.t, end), d = ray(th), foot = (p) => by(dot(p, d), d), along = pts.reduce((s, p) => s + dot(p, d) ** 2, 0) / 26, tot = xx + yy, squash = at(5) * (1 - end);
      g.grid(undefined, { c: 'faint', o: 0.6 }); through(g, O, d, { c: 'yellow', w: 2.5, o: at(1) });
      pts.forEach((p, i) => { const f = foot(p); g.line([p, f], { c: 'red', w: 1.5, o: 0.6 * at(1) * (1 - squash) }); g.dot(f, { c: 'yellow', r: 3, o: at(1) }); g.dot(mix(p, f, squash), { c: 'blue', r: 4.5, o: during(at(0), i / 40, i / 40 + 0.35) }); });
      const far = pts.reduce((m, p) => (Math.abs(p[1]) > Math.abs(m[1]) ? p : m)), tri = at(3) * (1 - at(4)); g.line([O, far], { c: 'ink', w: 3, upto: during(at(3), 0, 0.4), o: tri }); g.line([O, foot(far)], { c: 'yellow', w: 6, upto: during(at(3), 0.3, 0.7), o: tri }); g.line([foot(far), far], { c: 'red', w: 6, upto: during(at(3), 0.6, 1), o: tri });
      hud(g); const o = at(2); if (o > 0) { g.rect(8, 252, 384, 42, { c: 'back', w: 0, fill: 0.86, o }); g.rect(16, 274, 368 * (along / tot), 14, { c: 'yellow', w: 0, fill: 0.9, o }); g.rect(16 + 368 * (along / tot), 274, 368 * (1 - along / tot), 14, { c: 'red', w: 0, fill: 0.8, o }); g.text(`along ${Math.round((100 * along) / tot)}%`, [16, 263], { align: 'left', size: 13, c: 'yellow', o }); g.text(`across ${100 - Math.round((100 * along) / tot)}%`, [384, 263], { align: 'right', size: 13, c: 'red', o }); }
    },
  },
  31: {
    title: 'One arrow, two addresses', view: V,
    beats: [
      { say: 'This arrow has an address on the usual grid: $2$ across and $2.5$ up.' },
      { say: 'Someone else measures with different steps, the green and the pink. Their grid is slanted.', move: 3.6 },
      { say: 'On their grid the same arrow is $1.5$ greens and $1$ pink. So they call it $(1.5, 1)$.', move: 3.6 },
      { say: 'The arrow didn’t move. Only its name changed.' },
      { say: 'To turn their name into ours, follow their steps in our numbers. That is a matrix with green and pink as columns.' },
      { say: 'To go the other way, undo it. So $[\\vec v]_B = B^{-1}\\vec v$, and a change of basis only changes the language.' },
      { say: 'Drag their steps or the arrow, and watch which address changes.' },
    ],
    state: { v: [2, 2.5], a: [2, 1], b: [-1, 1] }, drag: [grab('v'), grab('a'), grab('b')],
    draw(g, at, v) {
      const end = at(6), x = mix([2, 2.5], v.v, end), a = mix([2, 1], v.a, end), b = mix([-1, 1], v.b, end), theirs = at(1), [p, q] = amounts(x, a, b), ours = at(0) * (1 - 0.75 * theirs), flat = Math.abs(area(a, b)) < 0.05;
      g.grid(undefined, { c: 'soft', o: 0.4 - 0.25 * theirs }); if (theirs > 0) g.grid([mix(1, a[0], theirs), mix(0, b[0], theirs), mix(0, a[1], theirs), mix(1, b[1], theirs)], { c: 'blue', o: 0.4 * theirs, n: 12 });
      g.line([O, [x[0], 0], x], { c: 'soft', w: 3, dash: true, o: ours, upto: at(0) }); g.arrow(O, a, { c: 'green', w: 5, upto: theirs }); g.arrow(O, b, { c: 'pink', w: 5, upto: theirs });
      const w = at(2) * (flat ? 0 : 1); g.line([O, by(p, a)], { c: 'green', w: 3, dash: true, o: w }); g.line([by(p, a), x], { c: 'pink', w: 3, dash: true, upto: during(at(2), 0.4, 1), o: w }); g.arrow(O, x, { c: 'yellow', w: 4, upto: during(at(0), 0, 0.5) });
      const glow = at(3) * (1 - at(4)); g.dot(x, { c: 'yellow', r: 6 + 9 * glow, ring: true, o: glow });
      grip(g, x, end); grip(g, a, end, 'green'); grip(g, b, end, 'pink'); note(g, '[\\vec v]_B = B^{-1}\\vec v', 388, 276, 112, { align: 'right', c: 'blue', o: at(5) });
      note(g, `\\text{ours: } ${pair(x)}`, 14, 24, 124, { o: at(0) }); note(g, flat ? '\\text{theirs: no grid}' : `\\text{theirs: } ${pair([p, q])}`, 388, 24, 140, { align: 'right', c: 'blue', o: at(2) }); note(g, `\\begin{pmatrix}${n1(a[0])} & ${n1(b[0])}\\\\ ${n1(a[1])} & ${n1(b[1])}\\end{pmatrix}${flat ? '' : `${col([p, q])} = ${col(x)}`}`, 14, 266, 190, { t: 48, o: at(4) });
    },
  },
  32: {
    title: 'Why the Fourier arrows cancel',
    beats: [
      { say: 'Mark eight equal stops round a circle. Each stop is a complex number of length 1.' },
      { say: 'One row of the Fourier matrix visits them in order, a stop at a time. Lay those eight arrows end to end.', move: 4.5 },
      { say: 'They close up into a loop. Added together they make 0.' },
      { say: 'Another row jumps 3 stops at a time. The path is a star, but it closes too.', move: 4.5 },
      { say: 'Only jumping 0 stops avoids this. Then all eight arrows agree, and the sum is 8.', move: 4 },
      { say: 'Compare two different columns and only the jump between them matters. The loop closes, so their product is 0. The columns are perpendicular.' },
      { say: 'That’s why undoing it is so easy: conjugate and divide by $n$. Try other jumps. Which ones close early?' },
    ],
    controls: [slider('k', 'jump', 0, 8, 1, 2)],
    draw(g, at, v) {
      const n = 8, end = at(6), k = end ? mix(3, v.k, end) : at(4) > 0 ? 3 * (1 - at(4) + at(5)) : at(3) > 0 ? 3 : 1, lap = end || at(4) > 0 ? 1 : at(3) > 0 ? at(3) : at(1), shown = Math.round(lap * n), arrows = Array.from({ length: n }, (_, j) => ray((360 * k * j) / n)), tint = (j) => ['green', 'blue', 'pink', 'yellow'][j % 4];
      g.panel([8, 40, 180, 180], [-1.35, 1.35, -1.35, 1.35], () => { g.circle(O, 1, { c: 'soft', w: 1.5 }); for (let j = 0; j < n; j++) g.dot(ray(45 * j), { c: 'ink', r: 4, o: during(at(0), j / 12, j / 12 + 0.3) }); arrows.forEach((a, j) => j < shown && g.arrow(O, a, { c: tint(j), w: 3, o: j === shown - 1 || lap === 1 ? 1 : 0.45 })); });
      const path = [O]; arrows.forEach((a) => path.push(add(path.at(-1), a))); const xs = path.map((p) => p[0]), ys = path.map((p) => p[1]), mx = (Math.min(...xs) + Math.max(...xs)) / 2, my = (Math.min(...ys) + Math.max(...ys)) / 2, span = Math.max(2.4, Math.max(...xs) - Math.min(...xs) + 0.8, Math.max(...ys) - Math.min(...ys) + 0.8) / 2;
      g.panel([204, 40, 188, 180], [mx - span, mx + span, my - span, my + span], () => { arrows.forEach((a, j) => j < shown && g.arrow(path[j], path[j + 1], { c: tint(j), w: 3.5 })); g.dot(O, { c: 'ink', r: 4, o: at(1) }); if (lap === 1) g.dot(path[n], { c: 'yellow', ring: true, r: 9, o: at(2) }); });
      hud(g); const s = path[n]; g.text('the stops', [98, 24], { o: at(0) }); g.text('end to end', [298, 24], { o: at(1) }); const settled = Math.abs(k - Math.round(k)) < 1e-6; g.tex(`\\text{sum} = ${settled ? Math.round(len(s)) : n1(len(s))}`, [298, 244], { c: 'yellow', o: at(2) * (lap === 1 ? 1 : 0) }); g.text(`jump ${n1(k)}`, [98, 244], { o: at(1) }); g.tex('\\sum_j \\bar\\omega^{\\,jk}\\,\\omega^{\\,jm} = 0 \\quad (k \\ne m)', [200, 276], { o: at(5) * (1 - end), size: 15 }); g.tex('F^{-1} = \\tfrac1n\\,\\bar F', [200, 276], { o: end, c: 'yellow' });
    },
  },
  33: {
    title: 'When a small error becomes a big one', view: V,
    beats: [
      { say: 'Solving two equations means finding a crossing. But the numbers were measured, so each line is really a narrow band.' },
      { say: 'Jiggle the lines within their bands. When they cross squarely, the answer hardly moves.', move: 4.5 },
      { say: 'Now make the lines nearly parallel, with bands exactly as narrow as before.', move: 4 },
      { say: 'Jiggle again. The same tiny errors throw the crossing right across the picture.', move: 5 },
      { say: 'Everything in the overlap could be the true answer. It has gone from a small tile to a long sliver.' },
      { say: 'How long the sliver is, compared with its width, is the condition number. It belongs to the problem, not to your arithmetic.' },
      { say: 'Change the angle and the size of the error. How narrow an angle would you trust?' },
    ],
    controls: [slider('a', 'angle', 4, 90, 1, 45, (x) => `${x}°`), slider('e', 'error', 0, 0.4, 0.02, 0.22, n2)],
    draw(g, at, v) {
      const end = at(6), th = mix(mix(90, 8, at(2)), v.a, end), e = mix(0.22, v.e, end), t1 = 20 - th / 2, t2 = 20 + th / 2, n = (t) => ray(t + 90), wob = Math.max(at(1) * (1 - at(2)), at(3) * (1 - at(4))), W = (at(2) > 0 ? at(3) : at(1)) * 2 * Math.PI, h1 = e * Math.sin(3 * W) * (wob > 0 ? 1 : 0), h2 = e * Math.sin(2 * W) * (wob > 0 ? 1 : 0);
      const cross = (p, q) => { const a = n(t1), b = n(t2), d = area(a, b); return [(p * b[1] - q * a[1]) / d, (a[0] * q - b[0] * p) / d]; }, band = (t, c) => { const d = by(14, ray(t)), s = by(e, n(t)); g.poly([add(by(-1, d), s), add(d, s), sub(d, s), sub(by(-1, d), s)], { c, w: 0, fill: 0.22, o: at(0) }); };
      g.grid(undefined, { c: 'faint', o: 0.5 }); band(t1, 'blue'); band(t2, 'pink'); g.poly([cross(e, e), cross(e, -e), cross(-e, -e), cross(-e, e)], { c: 'yellow', fill: 0.6, w: 1.5, o: Math.max(at(4), 0) }); through(g, by(h1, n(t1)), ray(t1), { c: 'blue', w: 3 }); through(g, by(h2, n(t2)), ray(t2), { c: 'pink', w: 3 });
      const trail = Array.from({ length: 121 }, (_, i) => cross(e * Math.sin((3 * W * i) / 120), e * Math.sin((2 * W * i) / 120))); g.line(trail, { c: 'yellow', w: 1.5, o: 0.7 * (wob > 0 ? 1 : 0) }); g.dot(cross(h1, h2), { c: 'yellow', r: 6 });
      const kappa = 1 / Math.tan((Math.min(th, 180 - th) * RAD) / 2); note(g, `\\text{angle } ${Math.round(th)}^\\circ`, 14, 24, 96, { o: at(2) }); note(g, `\\kappa = ${n1(kappa)}`, 388, 276, 84, { align: 'right', c: 'yellow', o: at(5) });
    },
  },
  34: {
    title: 'How far should a learner step?', view: V,
    beats: [
      { say: 'Training a model means finding the lowest point of a loss. Here it is from above: each ring is one height, and the bottom is in the middle.' },
      { say: 'You can’t see the map. You only feel the slope under you, so step straight downhill.' },
      { say: 'With tiny steps you get there, but slowly. Along the shallow direction it hardly moves.', move: 5 },
      { say: 'Bigger steps are faster, but now they overshoot across the steep direction and zigzag.', move: 5 },
      { say: 'A little bigger still, and each overshoot is larger than the last. It flies off.', move: 5 },
      { say: 'Each direction multiplies the error by $1 - \\eta\\lambda$ every step. The steepest one sets the limit: $\\eta < 2/\\lambda_{\\max}$.' },
      { say: 'Set the step size and the steepness. Why are round valleys easier than long narrow ones?' },
    ],
    controls: [slider('e', 'step $\\eta$', 0.01, 0.5, 0.01, 0.3, n2), slider('l', 'steepness', 1, 8, 0.5, 2, n1)],
    draw(g, at, v) {
      const end = at(6), L = mix(5, v.l, end), A = 0.8, run = at(4) > 0 ? [0.43, at(4), 'red'] : at(3) > 0 ? [0.37, at(3), 'yellow'] : at(2) > 0 ? [0.04, at(2), 'green'] : [0.37, 0, 'green'], [e, t, C] = end ? [v.e, end, v.e * Math.max(L, A) >= 2 ? 'red' : 'yellow'] : run, p0 = [-4.2, 1.5], N = C === 'red' ? 11 : 24;
      for (let i = 1; i <= 9; i++) { const h = 0.09 * i * i, f = (a) => [Math.cos(a) * Math.sqrt((2 * h) / A), Math.sin(a) * Math.sqrt((2 * h) / L)]; g.line(Array.from({ length: 73 }, (_, j) => f((j * Math.PI) / 36)), { c: 'blue', w: 1.5, o: 0.65 * during(at(0), (9 - i) / 14, (14 - i) / 14) }); }
      g.dot(O, { c: 'ink', r: 4, o: at(0) }); const path = [p0]; for (let i = 0; i < N; i++) { const p = path.at(-1); path.push([clamp(p[0] * (1 - e * A), -30, 30), clamp(p[1] * (1 - e * L), -30, 30)]); }
      const down = by(0.28, [-A * p0[0], -5 * p0[1]]); g.arrow(p0, add(p0, down), { c: 'green', w: 4, upto: at(1), o: 1 - at(2) }); if (at(2) > 0) { g.line(path, { c: C, w: 2.5, upto: t }); path.forEach((p, i) => i <= t * N + 0.01 && g.dot(p, { c: C, r: 3.5 })); } g.dot(p0, { c: 'ink', r: 6, o: at(1) });
      note(g, `\\eta = ${n2(e)}`, 14, 24, 80, { o: at(2), c: C }); note(g, `1 - \\eta\\lambda = ${n2(1 - e * L)} \\text{ steep},\\ ${n2(1 - e * A)} \\text{ shallow}`, 14, 276, 270, { o: at(5) });
    },
  },
  35: {
    title: 'Why the crowd settles down',
    beats: [
      { say: 'Three rooms, and everyone starts in room A. The thicker the arrow, the larger the share that moves along it at each bell.' },
      { say: 'Ring the bell once. People move along every arrow at the same moment.', move: 3 },
      { say: 'Ring it again and again. The crowd sloshes about less and less.', move: 6 },
      { say: 'Now people still move at every bell, but the numbers stay put. As many arrive in each room as leave it.' },
      { say: 'Start everyone in room C instead. The path is different, the ending is the same.', move: 6 },
      { say: 'That ending is the row $\\vec\\pi$ with $\\vec\\pi P = \\vec\\pi$: an eigenvector with eigenvalue 1. The other parts have died away.' },
      { say: 'Ring the bell yourself, and choose where people start. How many bells until it looks settled?' },
    ],
    controls: [slider('k', 'bells', 0, 10, 1, 1), slider('s', 'share starting in A', 0, 1, 0.05, 0.5, n2)],
    draw(g, at, v) {
      const P = [[0.5, 0.4, 0.1], [0.2, 0.6, 0.2], [0.3, 0.3, 0.4]], X = [[82, 74], [206, 52], [150, 190]], C = ['green', 'yellow', 'pink'], end = at(6), second = at(4) > 0 && !end, start = end ? [v.s, 0, 1 - v.s] : second ? [0, 0, 1] : [1, 0, 0], k = end ? v.k * end : second ? 9 * at(4) : at(1) + 7 * at(2) + at(3), i = Math.floor(k + 1e-6), t = during(k - i, 0.05, 0.95), step = (p) => [0, 1, 2].map((j) => p[0] * P[0][j] + p[1] * P[1][j] + p[2] * P[2][j]);
      const past = [start]; for (let n = 0; n < i + 1; n++) past.push(step(past.at(-1))); const now = past[i], next = past[i + 1]; g.view([0, 400, 300, 0], true); const size = (s) => 38 * Math.sqrt(Math.max(0, s));
      const curve = (a, b, s) => { const [p, q] = [X[a], X[b]], d = sub(q, p), m = [(p[0] + q[0]) / 2 + d[1] * 0.2, (p[1] + q[1]) / 2 - d[0] * 0.2]; return [0, 1].map((j) => (1 - s) ** 2 * p[j] + 2 * s * (1 - s) * m[j] + s * s * q[j]); };
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (a !== b) { const pts = Array.from({ length: 17 }, (_, n) => curve(a, b, 0.2 + (0.6 * n) / 16)); g.line(pts, { c: 'soft', w: 1 + 5 * P[a][b], o: 0.6, upto: at(0) }); g.arrow(pts[12], pts[16], { c: 'soft', w: 2, o: 0.8 * at(0) }); if (t > 0 && t < 1) g.dot(curve(a, b, t), { c: C[a], r: size(now[a] * P[a][b]), o: 0.95 }); }
      X.forEach((p, a) => { const stay = t > 0 ? now[a] * P[a][a] : now[a], share = t >= 1 ? next[a] : stay; g.dot(p, { c: 'back', r: 20 }); g.dot(p, { c: C[a], ring: true, r: 38, o: 0.5 }); g.dot(p, { c: C[a], r: size(share), o: 0.9 }); g.text('ABC'[a], p, { dx: a === 1 ? 50 : -50, dy: 0, c: C[a], bold: true, size: 16 }); });
      const live = mix(now, next, t); live.forEach((s, a) => { g.rect(292 + a * 34, 220 - 190 * s, 26, 190 * s, { c: C[a], w: 0, fill: 0.85 }); g.text(`${Math.round(100 * s)}%`, [305 + a * 34, 234], { size: 12, c: C[a] }); }); g.line([[286, 220], [394, 220]], { c: 'soft', w: 1.5 }); g.text(`${Math.round(k)} bell${Math.round(k) === 1 ? '' : 's'}`, [340, 256], { o: at(1) });
      g.tex('\\vec\\pi P = \\vec\\pi', [150, 272], { c: 'yellow', o: at(5), size: 18 });
    },
  },
  36: {
    title: 'The highest point on a circular path', view: V,
    beats: [
      { say: 'A landscape seen from above. Each ring joins points of equal height, $5x^2 + 4xy + 2y^2$, higher as you go out.' },
      { say: 'You must stay on the green circle. Where on it is the ground highest? Walk round and keep a note.', move: 6 },
      { say: 'Stop anywhere ordinary. The ring you’re on cuts across the path, so one way along leads up. This isn’t the top.' },
      { say: 'At the top the ring only touches the path. No direction along the circle gains anything.', move: 3 },
      { say: 'Touching means the uphill arrow points straight out, along $\\vec x$ itself. But uphill is $2A\\vec x$, so $A\\vec x = \\lambda\\vec x$.' },
      { say: 'The highest point sits on an eigenvector, and its height is the eigenvalue: 6 here. The lowest is the other one, 1.' },
      { say: 'Walk the circle yourself. Watch the uphill arrow at the four turning points.' },
    ],
    controls: [slider('t', 'angle', 0, 360, 1, 150, (x) => `${x}°`)],
    draw(g, at, v) {
      const M = [5, 2, 2, 2], Q = (p) => dot(p, ap(M, p)), top = Math.atan2(1, 2) / RAD, end = at(6), th = mix(mix(360 * at(1), 430, at(2)), 360 + top, at(3)), t = end ? mix(top, v.t, end) : th, x = ray(t), q = Q(x), touch = Math.abs(area(x, ap(M, x))) < 0.12;
      g.panel([4, 4, 262, 262], [-1.75, 1.75, -1.75, 1.75], () => {
        const ring = (h, o) => g.line(Array.from({ length: 181 }, (_, i) => { const w = ray(i * 2), s = Math.sqrt(h / Q(w)); return by(s, w); }), o); for (let i = 1; i <= 8; i++) ring(i * i * 0.28, { c: 'blue', w: 1.2, o: 0.55 * during(at(0), i / 12, (i + 4) / 12) }); g.circle(O, 1, { c: 'green', w: 3.5, o: during(at(0), 0.6, 1) }); ring(q, { c: 'yellow', w: 2.5, o: Math.max(at(2), end) });
        [[top, 'green', '6'], [top + 90, 'pink', '1']].forEach(([a, c, s]) => { through(g, O, ray(a), { c, w: 2, o: 0.7 * at(5) }); g.text(s, ray(a, 1 + 0.3 * at(5)), { c, dx: a === top ? -4 : 16, dy: a === top ? 20 : 6, bold: true, size: 16, o: at(5) }); });
        g.arrow(x, add(x, by(0.11, ap(M, x))), { c: 'red', w: 3.5, o: during(at(3), 0.5, 1) }); g.line([O, by(1.7, x)], { c: 'soft', w: 1.5, dash: true, o: at(4) }); g.dot(x, { c: 'yellow', r: 6, o: during(at(1), 0, 0.1) }); });
      g.panel([276, 30, 118, 200], [0, 360, 0, 7], () => { g.line([[0, 0], [360, 0]], { c: 'soft', w: 2 }); g.plot((a) => Q(ray(a)), 0, 360, { c: 'soft', w: 1.5, o: 0.5 * at(2) }); if (at(1) > 0 && at(2) === 0) g.plot((a) => Q(ray(a)), 0, 360 * at(1), { c: 'yellow', w: 2.5 }); const a = ((t % 360) + 360) % 360; g.dot([a, q], { c: 'yellow', r: 5, o: Math.max(at(2), end) }); });
      hud(g); g.text('height', [335, 18], { o: at(1), c: 'yellow' }); g.tex(n2(q), [335, 248], { c: 'yellow', o: at(1) }); g.tex(touch ? 'A\\vec x = \\lambda\\vec x' : 'A\\vec x \\ne \\lambda\\vec x', [135, 280], { o: at(4), c: touch ? 'yellow' : 'soft' }); g.text('uphill', [335, 276], { c: 'red', o: at(3) });
    },
  },
  37: {
    title: 'Functions are arrows too',
    beats: [
      { say: 'A function has a value at every point, like an arrow with endlessly many entries. So it should have shadows.' },
      { say: 'For a dot product, multiply matching values and add them up. Here that is the shaded area under $f(x)\\sin x$.', move: 3.6 },
      { say: 'That gives how much $\\sin x$ there is in $f$. This is its shadow: the best single wave.', move: 3.6 },
      { say: 'Take it away and look at what’s left over. Then find the shadow on $\\sin 2x$, and add that.', move: 3.6 },
      { say: 'The waves are perpendicular to each other, so earlier shadows never need correcting. Keep adding.', move: 6 },
      { say: 'The gap keeps shrinking. A Fourier series is just coordinates, in a space of functions.' },
      { say: 'Choose how many waves to use. Where is the fit always worst?' },
    ],
    controls: [slider('n', 'waves', 1, 24, 1, 4)],
    draw(g, at, v) {
      const f = (x) => Math.PI - x, W = 2 * Math.PI, end = at(6), count = end ? mix(12, v.n, end) : at(4) > 0 ? 2 + 10 * at(4) : at(2) + at(3), part = (x) => { let s = 0; for (let k = 1; k <= Math.ceil(count); k++) s += clamp(count - k + 1) * (2 / k) * Math.sin(k * x); return s; }, prod = at(1) * (1 - at(2));
      g.panel([10, 10, 380, 170], [-0.25, W + 0.25, -3.9, 3.9], () => { g.axes({ o: 0.7 }); g.plot(f, 0, W, { c: 'blue', w: 3.5, upto: at(0) }); g.plot(Math.sin, 0, W, { c: 'green', w: 2.5, o: prod, upto: at(1) }); g.area((x) => f(x) * Math.sin(x), 0, W, { c: 'green', fill: 0.45, o: prod }); if (count > 0) g.plot(part, 0, W, { c: 'yellow', w: 3, n: 260 }); });
      g.panel([10, 190, 380, 74], [-0.25, W + 0.25, -3.4, 3.4], () => { const o = at(3); g.axes({ o: 0.7 * o }); g.area((x) => f(x) - part(x), 0, W, { c: 'red', fill: 0.5, o }); g.plot((x) => f(x) - part(x), 0, W, { c: 'red', w: 2, o, n: 260 }); });
      let miss = Math.PI ** 2 / 6; for (let k = 1; k <= Math.floor(count + 1e-6); k++) miss -= 1 / (k * k); hud(g); g.text('f', [130, 36], { c: 'blue', o: at(0), size: 15 }); const full = Math.max(at(5), end); g.text('left over', [386, 200], { align: 'right', c: 'red', o: at(3) * (1 - full), size: 13 }); g.text(`${Math.round(count)} waves, ${Math.round((600 * miss) / Math.PI ** 2)}% of length² left over`, [386, 200], { align: 'right', c: 'red', size: 13, o: full }); g.tex(`f \\approx 2\\sin x + \\tfrac22\\sin 2x + \\tfrac23\\sin 3x + \\cdots`, [16, 282], { align: 'left', size: 15, c: 'yellow', o: at(4) });
    },
  },
  38: {
    title: 'Why the clock should have a prime number of hours', view: [-1.85, 3.75, -2.1, 2.1],
    beats: [
      { say: 'On a clock with 7 hours, numbers wrap round after 6. Can we still divide?' },
      { say: 'Multiply everything by 3. Each number jumps to its new place.', move: 4.5 },
      { say: 'No two land together, so every place is hit. Something must land on 1, and it’s 5. So 5 is one third.' },
      { say: 'Take one hour away and try again. On a 6-hour clock, multiplying by 3 lands only on 0 and 3.', move: 4.5 },
      { say: 'Nothing lands on 1, so there is no such thing as one third here. You can’t divide by 3.' },
      { say: 'The trouble is that 3 and 6 share a factor. A prime shares none with anything smaller, so every number but 0 has an inverse.' },
      { say: 'Try other clocks and multipliers. Which clocks let every number but 0 reach 1?' },
    ],
    controls: [slider('p', 'hours', 2, 13, 1, 11), slider('a', 'times', 1, 12, 1, 4)],
    draw(g, at, v) {
      const end = at(6), swap = (i) => (at(i) < 0.2 ? 1 - at(i) / 0.2 : during(at(i), 0.2, 0.4)), f = swap(3) * swap(5) * swap(6), hand = end >= 0.2, pairs = at(5) >= 0.2 && !hand, six = at(3) >= 0.2 && !pairs && !hand, n = hand ? v.p : six ? 6 : 7, a = hand ? v.a : 3, go = hand ? during(end, 0.4, 1) : pairs ? 0 : six ? during(at(3), 0.4, 1) : at(1), S = 1.55, place = (k) => ray(90 - (360 * k) / n, S), hits = Array(n).fill(0); for (let k = 0; k < n; k++) hits[(a * k) % n]++;
      const one = n > 1 ? [...Array(n).keys()].find((k) => (k * a) % n === 1) : undefined; g.circle(O, S, { c: 'soft', w: 1.5, o: 0.6 });
      for (let k = 0; k < n; k++) { const t = during(go, (0.6 * k) / n, (0.6 * k) / n + 0.4), p = place(k), q = place((a * k) % n), win = k === one; if ((a * k) % n !== k) g.arrow(mix(p, q, 0.13), mix(p, q, 0.87), { c: win ? 'yellow' : 'blue', w: win ? 4 : 2.2, upto: t, o: f * (win ? 1 : 0.75) * (t > 0 ? 1 : 0) }); }
      if (pairs) [[2, 4, 'green'], [3, 5, 'pink']].forEach(([p, q, c], i) => { g.line([place(p), place(q)], { c, w: 4, upto: during(at(5), 0.4 + 0.25 * i, 0.65 + 0.25 * i), o: f }); });
      for (let k = 0; k < n; k++) { const done = during(go, 0.8, 1), hit = hits[k] > 0; g.node(String(k), place(k), { c: done > 0.5 ? (k === 1 && hit ? 'yellow' : hit ? 'green' : 'red') : 'soft', r: 13, o: f * during(at(0), (0.6 * k) / n, (0.6 * k) / n + 0.4) }); }
      hud(g); const T = (s, y, o) => g.tex(s, [390, y], { align: 'right', ...o }); if (pairs) { T('\\text{mod } 7', 28, { size: 17, o: f }); T('2 \\times 4 = 8 \\equiv 1', 58, { c: 'green', o: during(at(5), 0.5, 0.7) }); T('3 \\times 5 = 15 \\equiv 1', 88, { c: 'pink', o: during(at(5), 0.7, 0.9) }); T('6 \\times 6 = 36 \\equiv 1', 118, { o: during(at(5), 0.8, 1) }); return; } T(`\\times ${a} \\text{ mod } ${n}`, 28, { o: f * at(1), size: 17 }); g.text(`${hits.filter(Boolean).length} of ${n} hit`, [390, 58], { align: 'right', c: hits.every(Boolean) ? 'green' : 'red', o: f * Math.max(at(2), end) }); T(one === undefined ? '\\text{no inverse}' : `${a} \\times ${one} = ${a * one} \\equiv 1`, 88, { o: f * Math.max(at(2) * (six ? at(4) : 1), end), size: 15, c: one === undefined ? 'red' : 'yellow' });
    },
  },
  39: {
    title: 'Adding up a spiral', view: [-1.1, 2.7, -0.95, 1.9],
    beats: [
      { say: 'Multiplying by a complex number $z$ turns an arrow and rescales it. This $z$ turns by $50^\\circ$ and shrinks to $0.75$.', move: 3 },
      { say: 'Start with the arrow $1$, then add $z$, then $z^2$. Each step is the last one, turned and shrunk again.', move: 4 },
      { say: 'Keep going for ever. The path winds in towards one point. That point is $S = 1 + z + z^2 + \\cdots$.', move: 5 },
      { say: 'Where is it? Skip the first step. The rest is a copy of the whole spiral, turned by $z$, shrunk by $z$, and moved along.', move: 4 },
      { say: 'So $S = 1 + zS$. One line of algebra gives $S = \\frac{1}{1 - z}$.' },
      { say: 'The same picture works for matrices. If powers of $A$ shrink away, $I + A + A^2 + \\cdots = (I - A)^{-1}$.' },
      { say: 'Change the shrink and the turn. What happens as the shrink gets close to 1?' },
    ],
    controls: [slider('r', 'shrink', 0.1, 0.95, 0.01, 0.85, n2), slider('t', 'turn', -120, 120, 1, 50, (x) => `${x}°`)],
    draw(g, at, v) {
      const end = at(6), r = mix(0.75, v.r, end), t = mix(50, v.t, end), z = ray(t, r), times = (p, q) => [p[0] * q[0] - p[1] * q[1], p[0] * q[1] + p[1] * q[0]], N = 60, path = [O]; let w = [1, 0]; for (let i = 0; i < N; i++) { path.push(add(path.at(-1), w)); w = times(w, z); }
      const d = sub([1, 0], z), S = by(1 / dot(d, d), [d[0], -d[1]]), tint = (i) => ['green', 'pink', 'blue'][i % 3], shown = end ? N : at(1) * 3 + at(2) * (N - 3), wide = end ? Math.max(1, Math.max(...path.map((p) => Math.max(p[0] / 2.5, -p[0] / 0.9, p[1] / 1.65, -p[1] / 0.8)))) : 1; if (wide > 1) g.view([-1.1 * wide, 2.7 * wide, -0.95 * wide, 1.9 * wide]);
      g.axes({ o: 0.6 }); const demo = at(0) * (1 - at(1)); g.circle(O, 1, { c: 'faint', w: 1.5, o: demo }); g.arrow(O, [1, 0], { c: 'green', w: 5, o: 1 - during(at(1), 0, 0.2) }); g.arrow(O, ray(t * at(0), mix(1, r, at(0))), { c: 'pink', w: 5, o: demo }); g.tex('1', [1, 0], { c: 'green', dy: 16, o: demo }); g.tex('z', z, { c: 'pink', dx: 14, dy: -8, o: demo });
      for (let i = 0; i < Math.min(N, Math.ceil(shown)); i++) if (len(sub(path[i + 1], path[i])) > 0.004) g.arrow(path[i], path[i + 1], { c: tint(i), w: 4, upto: shown - i, o: 1 - 0.55 * at(3) * (1 - at(4)) }); g.dot(S, { c: 'yellow', r: 6, o: during(at(2), 0.6, 1) }); g.tex('S', S, { c: 'yellow', dx: 4, dy: 34, o: at(2) * (1 - end) });
      const copy = at(3) * (1 - at(4)), m = mix([1, 0], z, during(at(3), 0, 0.6)), move = [during(at(3), 0.6, 1), 0]; g.line(path.map((p) => add(times(p, m), move)), { c: 'yellow', w: 3, o: copy });
      note(g, 'S = 1 + zS', 388, 24, 100, { align: 'right', c: 'yellow', o: at(4) * (1 - end) }); note(g, `S = \\frac{1}{1 - z} = ${n2(S[0])} ${S[1] < 0 ? '-' : '+'} ${n2(Math.abs(S[1]))}i`, 388, end || at(4) ? 272 : 272, 206, { t: 40, align: 'right', o: Math.max(at(4) * (1 - at(5)), end) }); note(g, 'I + A + A^2 + \\cdots = (I - A)^{-1}', 388, 272, 232, { t: 30, align: 'right', o: at(5) * (1 - end) });
    },
  },
};
