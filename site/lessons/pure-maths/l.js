// Ideas that questions use and the earlier lessons only touched, chapters 24 to 39.
import { PIX, box, clamp, during, fix, int, mix, mod, plate, range, rad, show, steps, tour, turn } from './lib.js';

/** A monomial x^a y^b as TeX. */
const mono = (a, b) => (a + b ? `${a ? `x${a > 1 ? `^${a}` : ''}` : ''}${b ? `y${b > 1 ? `^${b}` : ''}` : ''}` : '1');

/** Moves of a triangle, on angles: a goes to s * a + c. Places 1, 2, 3 are the corners at 90, 210 and 330 degrees. */
const TRI = [['turn 120°', 1, 120], ['turn 240°', 1, 240], ['flip, axis 1', -1, 180], ['flip, axis 2', -1, 60], ['flip, axis 3', -1, 300]];
const back = (i) => (i === 0 ? 1 : i === 1 ? 0 : i);
const named = ([s, c]) => (s === 1 && mod(c, 360) === 0 ? 'nothing' : TRI.find((m) => m[1] === s && mod(m[2] - c, 360) === 0)[0]);
const then = ([s, c], [t, d]) => [s * t, t * c + d];
/** Points of the plane after part t of move i: turns turn, flips fold over their axis. */
const moved = (i, t, p) => { const [, s, c] = TRI[i]; if (s === 1) { const a = rad((c > 180 ? c - 360 : c) * t); return [p[0] * Math.cos(a) - p[1] * Math.sin(a), p[0] * Math.sin(a) + p[1] * Math.cos(a)]; } const f = rad(c / 2), u = [Math.cos(f), Math.sin(f)], k = p[0] * u[0] + p[1] * u[1], q = [p[0] - k * u[0], p[1] - k * u[1]], w = Math.cos(Math.PI * t); return [k * u[0] + w * q[0], k * u[1] + w * q[1]]; };
const triangle = (g, c, r, moves, p, { o = 1, axis } = {}) => {
  const put = (q) => { let z = q; moves.forEach((m, i) => { const t = clamp(p - i); if (t) z = moved(m, t, z); }); return z; }, at = (z) => [c[0] + r * z[0], c[1] - r * z[1]], corner = (a, k = 1) => [k * Math.cos(rad(a)), k * Math.sin(rad(a))];
  g.poly([90, 210, 330].map((a) => at(corner(a, 1.12))), { c: 'faint', fill: 0, w: 2, o }); if (axis !== undefined) g.line([at(corner(axis, 1.2)), at(corner(axis, -0.95))], { c: 'pink', w: 2, dash: true, o });
  g.poly([90, 210, 330].map((a) => at(put(corner(a)))), { c: 'soft', fill: 0.18, w: 2.5, o }); [[90, 'A', 'blue'], [210, 'B', 'yellow'], [330, 'C', 'red']].forEach(([a, s, col]) => { const q = at(put(corner(a, 0.62))); if (axis !== undefined) plate(g, q, 18, 18, { o }); g.text(s, q, { size: 17, c: col, bold: true, o }); });
};

/** Step graphs of the sets A and B on the line from 0 to 10, and of formulas in their indicators. */
const FORMS = [['ab', (a, b) => a * b, 'A \\cap B'], ['a + b', (a, b) => a + b, null], ['a + b - ab', (a, b) => a + b - a * b, 'A \\cup B'], ['a - ab', (a, b) => a - a * b, 'A \\setminus B'], ['a - b', (a, b) => a - b, null], ['a + b - 2ab', (a, b) => a + b - 2 * a * b, 'A \\triangle B']];

/** Overlapping open intervals that cover [0, 1], and a few that are enough. */
const COVER = range(0, 13).map((i) => [i / 13 - 0.08 - 0.045 * (i % 3), i / 13 + 0.08 + 0.045 * ((i + 1) % 3)]);
const FEW = (() => { const out = []; for (let need = 0; need <= 1;) { const i = COVER.reduce((best, [l, r], j) => (l < need && r > need && (best < 0 || r > COVER[best][1]) ? j : best), -1); out.push(i); need = COVER[i][1]; } return out; })();
const KINDS = [['[0, 1]', true, true], ['(0, 1]', false, true], ['[0, \\infty)', true, false], ['\\{\\frac1n : n \\ge 1\\}', false, true], ['\\{\\frac1n : n \\ge 1\\} \\cup \\{0\\}', true, true], ['\\mathbb{Z}', true, false], ['\\mathbb{Q} \\cap [0, 1]', false, true]];

export default {
  24.5: {
    title: 'What is left when powers are forgotten', ...PIX,
    beats: [
      { say: 'Each cell is a monomial $x^ay^b$: $a$ steps to the right, $b$ steps up. To multiply by $x$, go one cell right. To multiply by $y$, go one up.' },
      { say: 'Let $J = (x^3, y^2)$ be the ideal made by these two. With each of them it holds everything to the right of it and above it.' },
      { say: '$xy$ isn’t in $J$. But look at its powers: $x^2y^2$, then $x^3y^3$. The square is already in $J$.' },
      { say: 'The radical $\\sqrt{J}$ holds each polynomial that has some power in $J$. Here $x$ and $y$ get in, and with them every cell but 1. So $\\sqrt{J} = (x, y)$.' },
      { say: 'If a power of $f$ is 0 at a point, so is $f$. So $J$ and $\\sqrt{J}$ have the same zeros, here only the origin. The zeros don’t tell you which of the two you had.' },
      { say: 'Now one generator, $x^ay^b$. How does the radical change with $a$ and $b$, and when does the shape on the right change?' },
    ],
    controls: [{ id: 'a', label: '$a$', min: 0, max: 4, step: 1, value: 3 }, { id: 'b', label: '$b$', min: 0, max: 4, step: 1, value: 2 }],
    draw(g, at, v) {
      const end = at(5) > 0, a = end ? steps(at(5), [1, 2, v.a], v.a) : 3, b = end ? steps(at(5), [0, 1, v.b], v.b) : 2, inJ = (i, j) => (end ? i >= a && j >= b : i >= 3 || j >= 2), inR = (i, j) => (end ? (!a || i > 0) && (!b || j > 0) : i + j > 0), S = 40, P = (i, j) => [30 + S * i, 226 - S * j];
      range(0, 5).forEach((i) => range(0, 5).forEach((j) => { const o = turn(at(0), i + j, 11), d = end ? i - a + (j - b) : i >= 3 ? i - 3 + j : i + j - 2, J = inJ(i, j) ? (end ? 1 : turn(at(1), Math.max(0, d), 8)) : 0, R = inR(i, j) && !inJ(i, j) ? (end ? 1 : at(3)) : 0; g.rect(...P(i, j), S - 3, S - 3, { c: J > 0.3 ? 'blue' : R > 0.3 ? 'yellow' : 'faint', w: 1.5, fill: 0.08 + 0.28 * Math.max(J, R), o }); if (i < 4 && j < 4) g.tex(mono(i, j), [P(i, j)[0] + 18, P(i, j)[1] + 18], { size: 12, c: J || R ? 'ink' : 'soft', o }); }));
      const w = show(at, 2, 3); if (w) range(1, 3).forEach((k) => { const o = w * turn(at(2), k - 1, 3), p = P(k, k); g.rect(p[0] - 1, p[1] - 1, S - 1, S - 1, { c: k > 1 ? 'green' : 'red', w: 3, fill: 0, o }); if (k > 1) g.arrow([P(k - 1, k - 1)[0] + 32, P(k - 1, k - 1)[1] + 4], [p[0] + 5, p[1] + 33], { c: 'green', w: 2, o }); });
      g.tex(end ? `J = (${mono(a, b)})` : 'J = (x^3, y^2)', [330, 40], { size: 15, c: 'blue', o: at(1) }); g.tex(end ? `\\sqrt{J} = (${mono(Math.min(a, 1), Math.min(b, 1))})` : '\\sqrt{J} = (x, y)', [330, 78], { size: 15, c: 'yellow', o: at(3) });
      const z = at(4); if (z) { const c = [330, 178]; g.line([[c[0] - 48, c[1]], [c[0] + 48, c[1]]], { c: end && b ? 'green' : 'faint', w: end && b ? 4 : 1.5, o: z }); g.line([[c[0], c[1] - 48], [c[0], c[1] + 48]], { c: end && a ? 'green' : 'faint', w: end && a ? 4 : 1.5, o: z }); if (!end) g.dot(c, { c: 'green', r: 4 + 4 * z, o: z }); g.text(end && !a && !b ? 'no zeros at all' : 'the zeros of both', [330, 246], { size: 13, c: 'green', o: z }); }
    },
  },
  30.3: {
    title: 'Which formulas can be programmed?', ...PIX,
    beats: [
      { say: 'Read a formula as a type. “$P$ and $Q$” is a pair, with a proof of each. “$P$ or $Q$” is one proof with a tag. “If $P$ then $Q$” is a machine from $P$ to $Q$.' },
      { say: 'A program of type $P \\times Q \\to Q \\times P$: take the pair apart, and put it together the other way round. Writing this program is proving the formula.' },
      { say: 'Type $P \\times (P \\to Q) \\to Q$: a proof of $P$, and a machine that eats such proofs. Feed one to the other. The oldest rule of logic is a function call.' },
      { say: 'Type $P + Q \\to P$: if the tag says $P$, hand it over. If it says $Q$, you have nothing to hand over. No program, so no proof.' },
      { say: '“Not $P$” is a machine from $P$ to the impossible, 0. For $P + (P \\to 0)$ one program would have to choose a side for every $P$. It can’t, though the truth table says “always true”.' },
      { say: 'Go through these types. For which can you write the program, using only what is handed to you?' },
    ],
    controls: [{ id: 'k', label: 'type', min: 1, max: 6, step: 1, value: 1 }],
    draw(g, at, v) {
      const chip = (s, p, c, o = 1) => box(g, s, p, { w: 34, t: 30, size: 16, c, fill: 0.4, o }), frame = (x, y, w, t, o, c = 'soft') => g.rect(x, y, w, t, { c, w: 2, fill: 0.06, o });
      if (at(5)) {
        const T = [['P \\to P', 'yes', 'hand it back'], ['P \\to (Q \\to P)', 'yes', 'keep the first, ignore the second'], ['P \\to P \\times Q', 'no', 'nothing to build Q from'], ['(P \\to (P \\to Q)) \\to (P \\to Q)', 'yes', 'use the same P twice'], ['(P \\to Q) \\to (Q \\to P)', 'no', 'the machine only runs forwards'], ['P + P \\to P', 'yes', 'whatever the tag says, hand it over']], k = steps(at(5), [2, 3, 5, v.k], v.k);
        T.forEach(([s, ok, why], i) => { const y = 34 + 40 * i, on = i + 1 === k; g.rect(16, y - 17, 368, 34, { c: on ? (ok === 'yes' ? 'green' : 'red') : 'faint', w: on ? 3 : 1.5, fill: on ? 0.2 : 0.05 }); g.tex(s, [30, y], { size: 14, align: 'left' }); if (on) g.text(ok, [366, y], { size: 14, align: 'right', c: ok === 'yes' ? 'green' : 'red' }); }); g.text(T[k - 1][2], [200, 278], { size: 14, c: T[k - 1][1] === 'yes' ? 'green' : 'red' }); return;
      }
      if (at(4)) {
        const o = at(4), t = during(o, 0.4, 1); g.tex('P + (P \\to 0)', [200, 34], { size: 17, o: during(o, 0, 0.2) }); frame(30, 80, 150, 110, during(o, 0, 0.3), 'blue'); frame(220, 80, 150, 110, during(o, 0, 0.3), 'yellow'); g.text('left: a proof of P', [105, 100], { size: 13, o: during(o, 0, 0.3) }); g.text('right: P gives 0', [295, 100], { size: 13, o: during(o, 0, 0.3) }); chip('P', [105, 145], 'blue', during(o, 0.1, 0.4)); chip('P', [255, 145], 'blue', during(o, 0.1, 0.4)); g.arrow([276, 145], [316, 145], { w: 2, c: 'soft', o: during(o, 0.1, 0.4) }); chip('0', [336, 145], 'red', during(o, 0.1, 0.4));
        const x = 200 + 85 * Math.sin(4 * Math.PI * t); g.arrow([200, 250], [x, 198], { c: 'red', w: 3, o: during(o, 0.3, 0.5) }); g.text('which side? it depends on P', [200, 272], { size: 14, c: 'red', o: during(o, 0.6, 1) }); return;
      }
      if (at(3)) {
        const o = at(3); g.tex('P + Q \\to P', [200, 34], { size: 17, o: during(o, 0, 0.2) }); [['P', 'blue', 110, 1], ['Q', 'yellow', 210, 0]].forEach(([s, c, y, ok], i) => { const s1 = during(o, 0.35 * i, 0.35 * i + 0.25), go = during(o, 0.15 + 0.4 * i, 0.6 + 0.4 * i); frame(150, y - 34, 100, 68, s1); g.text(`tag: ${s}`, [200, y - 50], { size: 13, c: 'soft', o: s1 }); chip(s, [mix(60, ok ? 335 : 200, go), y], c, s1); if (!ok) g.text('no P here', [328, y], { size: 14, c: 'red', o: during(o, 0.85, 1) }); }); return;
      }
      if (at(2)) {
        const o = at(2), a = during(o, 0.1, 0.5), b = during(o, 0.55, 1); g.tex('P \\times (P \\to Q) \\to Q', [200, 34], { size: 17, o: during(o, 0, 0.2) }); frame(150, 105, 100, 90, 1); g.tex('P \\to Q', [200, 90], { size: 15, c: 'soft' }); if (b < 0.3) chip('P', [mix(60, 200, a), 150], 'blue'); else chip('Q', [mix(200, 340, during(b, 0.3, 1)), 150], 'yellow'); g.text(b < 0.3 ? 'put P in' : 'Q comes out', [200, 238], { size: 14, c: b < 0.3 ? 'blue' : 'yellow' }); return;
      }
      if (at(1)) {
        const o = at(1), t = during(o, 0.2, 0.9), lift = 44 * Math.sin(Math.PI * t); g.tex('P \\times Q \\to Q \\times P', [200, 34], { size: 17, o: during(o, 0, 0.2) }); frame(mix(40, 270, t), 124, 92, 52, 1, 'green'); chip('P', [mix(64, 338, t), 150 - lift], 'blue'); chip('Q', [mix(108, 294, t), 150 + lift], 'yellow'); g.text(t < 0.5 ? 'given' : 'handed back', [mix(86, 316, t), 246], { size: 14, c: 'soft' }); return;
      }
      const o = at(0), s = [0, 1, 2].map((i) => turn(o, i, 3)); g.text('and: a pair', [92, 60], { size: 14, c: 'soft', align: 'center', o: s[0] }); frame(230, 34, 92, 52, s[0], 'green'); chip('P', [254, 60], 'blue', s[0]); chip('Q', [298, 60], 'yellow', s[0]); g.text('or: one, with a tag', [92, 150], { size: 14, c: 'soft', o: s[1] }); frame(230, 124, 92, 52, s[1], 'pink'); chip('P', [254, 150], 'blue', s[1]); g.text('tag P', [298, 150], { size: 12, c: 'pink', o: s[1] }); g.text('if ... then: a machine', [92, 240], { size: 14, c: 'soft', o: s[2] }); chip('P', [218, 240], 'blue', s[2]); g.arrow([238, 240], [314, 240], { w: 3, c: 'green', o: s[2] }); chip('Q', [334, 240], 'yellow', s[2]);
    },
  },
  31.2: {
    title: 'Sets as zeros and ones', ...PIX,
    beats: [
      { say: 'A set written as a function: $a$ is 1 at the points of $A$, and 0 elsewhere. The same with $b$ and $B$. These are their indicator functions.' },
      { say: 'Multiply them. $ab$ is 1 only where both are 1, so it is the indicator of $A \\cap B$.' },
      { say: 'Add them. $a + b$ is 2 on the overlap, which has been counted twice. A function with the value 2 is no indicator.' },
      { say: 'Take the overlap off once: $a + b - ab$ has only the values 0 and 1. It is the indicator of $A \\cup B$.' },
      { say: 'The complement of $B$ is $1 - b$. So $A \\setminus B$ has the indicator $a(1 - b) = a - ab$.' },
      { say: 'Square $a$ and nothing happens, since $0 \\cdot 0 = 0$ and $1 \\cdot 1 = 1$. With this one extra rule, $aa = a$, laws about sets are proved by multiplying out.' },
      { say: 'Choose a formula and move $B$. If a value other than 0 and 1 turns up, the formula describes no set.' },
    ],
    controls: [{ id: 'k', label: 'formula', min: 1, max: 6, step: 1, value: 6 }, { id: 's', label: 'start of $B$', min: 0, max: 7, step: 0.25, value: 4 }],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? steps(at(6), [2, 5, v.k], v.k) : 0, s = end ? tour(at(6), v.s, 2) : 4, A = [1, 6], B = [s, s + 3], X = (x) => 62 + 32 * x, a = (x) => (x > A[0] && x < A[1] ? 1 : 0), b = (x) => (x > B[0] && x < B[1] ? 1 : 0);
      const graph = (f, y, u, c, o, upto = 1) => { const cuts = [0, ...A, ...B, 10].sort((p, q) => p - q), pts = []; cuts.slice(1).forEach((r, i) => { const l = cuts[i], h = f((l + r) / 2); pts.push([X(l), y - u * h], [X(r), y - u * h]); if (Math.abs(h) > 0.02 && r > l) g.rect(X(l), y - u * Math.max(h, 0), X(r) - X(l), u * Math.abs(h), { c, w: 0, fill: 0.2, o: o * upto }); }); g.line([[X(0), y], [X(10), y]], { c: 'faint', w: 1.5, o }); g.line(pts, { c, w: 3, o, upto }); };
      graph(a, 74, 34, 'blue', 1, during(at(0), 0, 0.6)); graph(b, 132, 34, 'yellow', 1, during(at(0), 0.4, 1)); g.tex('a', [34, 58], { size: 17, c: 'blue', o: at(0) }); g.tex('b', [34, 116], { size: 17, c: 'yellow', o: at(0) });
      if (!at(1)) return; const list = [(p, q) => 0 * p * q, FORMS[0][1], FORMS[1][1], FORMS[2][1], FORMS[3][1], (p) => p * p], i = [1, 2, 3, 4, 5].filter((j) => at(j) > 0).at(-1), t = end ? 1 : at(i), f = end ? FORMS[k - 1][1] : (p, q) => mix(list[i - 1](p, q), list[i](p, q), t), name = end ? FORMS[k - 1][0] : ['ab', 'a + b', 'a + b - ab', 'a - ab', 'aa = a'][i - 1], set = end ? FORMS[k - 1][2] : ['A \\cap B', null, 'A \\cup B', 'A \\setminus B', 'A'][i - 1];
      [1, 2, ...(end ? [-1] : [])].forEach((h) => { g.line([[X(0), 236 - 34 * h], [X(10), 236 - 34 * h]], { c: 'faint', w: 1, dash: true }); g.text(int(h), [48, 236 - 34 * h], { size: 12, c: 'soft' }); }); g.text('0', [48, 236], { size: 12, c: 'soft' });
      const vals = range(0, 39).map((j) => f(a(j / 4 + 0.13), b(j / 4 + 0.13))), odd = vals.some((y) => Math.abs(y * y - y) > 0.02); graph((x) => f(a(x), b(x)), 236, 34, odd ? 'red' : 'green', 1); g.tex(name, [120, 288], { size: 16, c: 'ink' }); if (t > 0.9) (set ? g.tex(set, [280, 288], { size: 16, c: 'green' }) : g.text(odd ? 'no set' : 'only 0 and 1 here, by luck', [280, 288], { size: 14, c: odd ? 'red' : 'yellow' }));
    },
  },
  35.2: {
    title: 'Settling down, with no limit in sight', ...PIX,
    beats: [
      { say: 'A sequence, term by term. Nobody tells us its limit. Can we see from the terms alone that they settle down?' },
      { say: 'Take a strip of height $\\varepsilon$. From some $N$ on, all the terms fit into it, so any two of them are at most $\\varepsilon$ apart.' },
      { say: 'For a smaller $\\varepsilon$ a later $N$ does it. If there is an $N$ for every $\\varepsilon > 0$, we have a Cauchy sequence. The limit isn’t mentioned at all.' },
      { say: 'If there is a limit, the sequence is Cauchy: from some place on all terms are within $\\frac{\\varepsilon}{2}$ of it, so any two are within $\\varepsilon$ of each other.' },
      { say: 'The way back needs a place to land. Fractions can close in on $\\sqrt2$, and in $\\mathbb{Q}$ there is a hole just there. In $\\mathbb{R}$ there are no holes: every Cauchy sequence converges.' },
      { say: 'Small steps are not enough. The steps of $\\sqrt{n}$ shrink to 0, but $\\sqrt{4n}$ is twice $\\sqrt{n}$. Whatever strip you take, it climbs out.' },
      { say: 'Choose a sequence and an $\\varepsilon$. Is there an $N$ from which on every term stays in the strip?' },
    ],
    controls: [{ id: 'k', label: 'sequence', min: 1, max: 3, step: 1, value: 1, format: (k) => ['settles', '√n', 'jumps'][k - 1] }, { id: 'e', label: '$\\varepsilon$', min: 0.1, max: 1, step: 0.05, value: 0.5 }],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? v.k : at(5) ? 2 : 1, e = end ? tour(at(6), v.e, 0.15) : at(5) ? 0.8 : at(3) ? 0.5 : at(2) ? mix(0.8, 0.25, at(2)) : 0.8, X = (n) => 28 + 14 * n, val = [(n) => (n % 2 ? -1 : 1) / n, (n) => Math.sqrt(n), (n) => (n % 2 ? -0.8 : 0.8)][k - 1], Y = (y) => (k === 2 ? 268 - 44 * y : 150 - 110 * y), u = k === 2 ? 44 : 110, wide = (n) => 1 / n + 1 / (n + 1);
      const settle = range(1, 60).find((n) => wide(n) <= e), N = k === 1 ? settle : k === 2 ? 6 : 5, low = k === 1 ? Math.min(val(N), val(N + 1)) : val(N) - (k === 2 ? 0.1 : 0), s = at(1) * (end || at(5) ? 1 : 1 - at(3)), half = show(at, 3, 4) + 0.35 * show(at, 4, 5);
      if (s > 0 && !(at(3) && !at(5))) { g.rect(X(N) - 6, Y(low) - e * u, 378 - X(N), e * u, { c: 'yellow', w: 1.5, fill: 0.16, o: s }); g.line([[X(N) - 6, 24], [X(N) - 6, 276]], { c: 'pink', w: 1.5, dash: true, o: s }); if (k === 1) g.text(`N = ${N}`, [X(N) - 6, 288], { size: 13, c: 'pink', o: s }); }
      if (half > 0) { g.rect(28, 150 - 0.25 * u, 352, 0.5 * u, { c: 'yellow', w: 1.5, fill: 0.14, o: half }); g.line([[28, 150], [380, 150]], { c: 'green', w: 2, o: half, upto: at(3) }); const o = show(at, 3, 4) * during(at(3), 0.5, 1); [[9, 'pink'], [12, 'pink']].forEach(([n]) => { g.line([[X(n), 150], [X(n), Y(val(n))]], { c: 'pink', w: 3, o }); }); g.text('the limit', [60, 138], { size: 13, c: 'green', o }); }
      range(1, 24).forEach((n) => { const y = Y(val(n)), inside = !s || n < N ? null : val(n) >= low - 1e-9 && val(n) <= low + e + 1e-9, c = inside === null || at(1) < 0.4 ? 'blue' : inside ? 'green' : 'red'; g.dot([X(n), y], { c, r: 4, o: at(5) && !end ? turn(at(5), n - 1, 24) : turn(at(0), n - 1, 24) }); });
      const h = show(at, 4, 5); if (h) { const f = during(at(4), 0.65, 1); g.dot([376, 150], { c: 'back', r: 8, o: h }); g.dot([376, 150], { c: f > 0.5 ? 'green' : 'red', r: 7, ring: f <= 0.5, o: h * during(at(4), 0, 0.3) }); g.tex('\\sqrt2', [376, 106], { size: 15, o: h }); g.text(f > 0.5 ? 'in ℝ: it lands' : 'in ℚ: a hole', [330, 196], { size: 14, c: f > 0.5 ? 'green' : 'red', o: h * during(at(4), 0.1, 0.4) }); }
      if (k !== 1 && s) g.text(k === 2 ? 'it climbs out of every strip' : 'half of the terms stay outside', [200, 14], { size: 14, c: 'red', o: end ? 1 : during(at(5), 0.7, 1) }); if (end && k === 1) g.text(`from N = ${N} on they all stay in`, [200, 14], { size: 14, c: 'green' });
    },
  },
  36.3: {
    title: 'The same move from another place', ...PIX,
    beats: [
      { say: 'A triangle in a frame with places 1, 2, 3. The flip $h$ about axis 1 keeps the corner at the top and swaps the other two.' },
      { say: 'Now turn back by a third, do the flip, and turn forward again: first $g^{-1}$, then $h$, then $g$. As a product this is $ghg^{-1}$, the conjugate of $h$ by $g$.' },
      { say: 'The outcome is a flip once more, but about axis 2. That is the old axis, carried along by the turn $g$. Conjugating gives the same kind of move, seen from another place.' },
      { say: 'In cycles, $h = (2\\;3)$, and $g$ sends 1 to 2, 2 to 3 and 3 to 1. Just write $g(x)$ in place of each $x$: $ghg^{-1} = (3\\;1)$.' },
      { say: 'So the subgroup $\\{e, h\\}$ isn’t kept in place: $g$ carries $h$ out of it. A subgroup $N$ is called normal if $gng^{-1}$ stays in $N$ for each $n$ in $N$ and each $g$ in the group.' },
      { say: 'The turns stay among themselves. Flip, turn by 120°, flip back: the outcome is the turn by 240°. So the turns form a normal subgroup.' },
      { say: 'Choose $h$ and $g$. Can you ever carry a turn to a flip?' },
    ],
    controls: [{ id: 'h', label: '$h$', min: 0, max: 4, step: 1, value: 3, format: (i) => TRI[i][0].replace(/^\S+ /, '') }, { id: 'g', label: '$g$', min: 0, max: 4, step: 1, value: 0, format: (i) => TRI[i][0].replace(/^\S+ /, '') }],
    draw(g, at, v) {
      const C = [130, 160], R = 84, places = (o = 1) => [[90, '1'], [210, '2'], [330, '3']].forEach(([a, s]) => { const p = [C[0] + 112 * Math.cos(rad(a)), C[1] - 112 * Math.sin(rad(a))]; g.text(s, [p[0] + (s === '1' ? 14 : 0), p[1] + (s === '1' ? 6 : 0)], { size: 14, c: 'soft', o }); });
      const run = (h, s, p) => { const list = [['g^{-1}', back(s)], ['h', h], ['g', s]], total = list.reduce((m, [, i]) => then(m, [TRI[i][1], TRI[i][2]]), [1, 0]); triangle(g, C, R, list.map(([, i]) => i), p, { axis: undefined }); places(); list.forEach(([w, i], j) => { const on = p > j && p <= j + 1; g.tex(w, [274, 70 + 44 * j], { size: 17, c: on ? 'yellow' : 'soft', o: p > j ? 1 : 0.4 }); g.text(TRI[i][0], [300, 70 + 44 * j], { size: 13, align: 'left', c: on ? 'yellow' : 'soft', o: p > j ? 1 : 0.4 }); }); g.tex('ghg^{-1}', [274, 206], { size: 17, c: 'green', o: during(p, 2.7, 3) }); g.text(named(total), [306, 206], { size: 13, align: 'left', c: 'green', o: during(p, 2.7, 3) }); };
      if (at(6)) { run(v.h, v.g, 3 * at(6)); return; }
      if (at(5)) { run(0, 2, 3 * at(5)); return; }
      if (at(4)) { const o = at(4), t = during(o, 0.4, 0.9); g.rect(30, 90, 150, 110, { c: 'blue', w: 2.5, fill: 0.1, o: during(o, 0, 0.3) }); g.tex('\\{e, h\\}', [105, 72], { size: 16, c: 'blue', o: during(o, 0, 0.3) }); g.text('nothing', [70, 146], { size: 14, o: during(o, 0, 0.3) }); g.text('flip,\naxis 1', [138, 146], { size: 14, o: during(o, 0, 0.3) }); g.text('flip,\naxis 2', [276, 146], { size: 14, c: 'red', o: during(o, 0.7, 1) }); g.text('flip,\naxis 3', [350, 146], { size: 14, c: 'soft', o: during(o, 0, 0.3) }); g.arrow([164, 146], [246, 146], { c: 'red', w: 3, upto: t, o: t }); g.tex('gh\\,g^{-1}', [212, 122], { size: 15, c: 'red', o: t }); g.text('out of the subgroup: not normal', [200, 250], { size: 15, c: 'red', o: during(o, 0.8, 1) }); return; }
      if (at(3)) { const o = at(3); triangle(g, C, R, [0], 0, { axis: 210 }); places(); g.tex('h = (2\\;\\;3)', [300, 70], { size: 18, o: during(o, 0, 0.2) }); [['2 \\mapsto 3', 124], ['3 \\mapsto 1', 156]].forEach(([s, y], i) => g.tex(s, [300, y], { size: 17, c: 'yellow', o: during(o, 0.25 + 0.2 * i, 0.45 + 0.2 * i) })); g.tex('ghg^{-1} = (3\\;\\;1)', [308, 196], { size: 18, c: 'green', o: during(o, 0.7, 1) }); return; }
      if (at(2)) { const o = at(2); triangle(g, C, R, [3], during(o, 0.6, 1), { axis: mix(90, 210, during(o, 0, 0.6)) }); places(); g.text('axis 1 is carried\nto axis 2', [306, 130], { size: 15, c: 'pink', o: during(o, 0.4, 0.7) }); g.text('and this is the flip', [306, 190], { size: 14, c: 'green', o: during(o, 0.7, 1) }); return; }
      if (at(1)) { run(2, 0, 3 * at(1)); return; }
      triangle(g, C, R, [2], at(0), { axis: 90 }); places(during(at(0), 0, 0.3)); g.tex('h', [306, 120], { size: 20 }); g.text('flip, axis 1', [306, 152], { size: 15, c: 'pink' });
    },
  },
  37.2: {
    title: 'A few sets are always enough', ...PIX,
    beats: [
      { say: 'A set $K$ on the line, and an open cover of it: open sets that together contain all of $K$. Here there are quite a few.' },
      { say: 'Some of them are enough already. $K$ is called compact if this is so for every open cover, whoever chooses it: finitely many of its sets still cover $K$.' },
      { say: 'To show that a set isn’t compact, one bad cover will do. Take $[0, \\infty)$ and the sets $(-1, n)$. Finitely many of them reach only as far as the largest $n$.' },
      { say: 'Or take $(0, 1]$ and the sets $(\\frac1n, 2)$. Finitely many leave a gap next to 0, where an end is missing.' },
      { say: 'On the line and in the plane nothing else can go wrong: a set is compact exactly when it is closed and bounded. That is the theorem of Heine and Borel.' },
      { say: 'What is it good for? Say $f$ has some bound near each point. A few of these pieces cover $K$, and finitely many bounds have a largest. So one bound serves the whole of $K$.' },
      { say: 'Choose a set. Is it closed, is it bounded, and so is it compact?' },
    ],
    controls: [{ id: 'k', label: 'set', min: 1, max: 7, step: 1, value: 5 }],
    draw(g, at, v) {
      const X = (x) => 70 + 260 * x, seg = (a, b, y, c, o, w = 2.5) => { g.line([[a, y], [b, y]], { c, w, o }); [a, b].forEach((x) => g.dot([x, y], { c, r: 3.5, ring: true, o })); }, K = (o = 1, y = 262) => { g.line([[X(0), y], [X(1), y]], { c: 'ink', w: 6, o }); [0, 1].forEach((x) => g.dot([X(x), y], { c: 'ink', r: 5, o })); };
      if (at(6)) {
        const k = steps(at(6), [2, 3, 7, v.k], v.k), [name, closed, bounded] = KINDS[k - 1], y = 110, dots = range(1, 40).map((n) => 1 / n); g.tex(name, [200, 44], { size: 19 }); g.line([[30, y], [384, y]], { c: 'faint', w: 1.5 });
        if (k <= 2) { g.line([[X(0), y], [X(1), y]], { c: 'blue', w: 6 }); g.dot([X(1), y], { c: 'blue', r: 6 }); if (k === 1) g.dot([X(0), y], { c: 'blue', r: 6 }); else { g.dot([X(0), y], { c: 'back', r: 6 }); g.dot([X(0), y], { c: 'red', r: 6, ring: true }); } } if (k === 3) { g.dot([X(0), y], { c: 'blue', r: 6 }); g.arrow([X(0), y], [386, y], { c: 'blue', w: 6 }); } if (k === 4 || k === 5) { dots.forEach((x) => g.dot([X(x), y], { c: 'blue', r: 4 })); g.dot([X(0), y], { c: 'back', r: 6 }); g.dot([X(0), y], { c: k === 5 ? 'blue' : 'red', r: 6, ring: k === 4 }); } if (k === 6) range(0, 8).forEach((n) => g.dot([40 + 42 * n, y], { c: 'blue', r: 5 })); if (k === 7) range(1, 17).forEach((q) => range(0, q).forEach((p) => g.dot([X(p / q), y - (q % 3)], { c: 'blue', r: 1.8 })));
        [['closed', closed], ['bounded', bounded], ['compact', closed && bounded]].forEach(([w, ok], i) => { const o = turn(at(6), i, 3); g.text(w, [150, 170 + 30 * i], { size: 15, align: 'left', bold: i === 2, o }); g.text(ok ? 'yes' : 'no', [250, 170 + 30 * i], { size: 15, align: 'left', bold: i === 2, c: ok ? 'green' : 'red', o }); }); g.text(!closed ? (k === 7 ? 'irrational limits are missing' : 'its limit point 0 is missing') : !bounded ? 'it runs off to infinity' : 'nothing is missing, nothing runs off', [200, 274], { size: 13, c: closed && bounded ? 'green' : 'red' }); return;
      }
      if (at(5)) {
        const f = (x) => 196 - 34 * Math.sin(7 * x + 0.6) - 40 * x, o = at(5); K(1); g.line(range(0, 80).map((i) => [X(i / 80), f(i / 80)]), { c: 'blue', w: 3, upto: during(o, 0, 0.3) }); let top = 300; FEW.forEach((j, i) => { const [l, r] = COVER[j], xs = range(0, 30).map((s) => mix(Math.max(0, l), Math.min(1, r), s / 30)), h = Math.min(...xs.map(f)) - 5, s = during(o, 0.25 + (0.4 * i) / FEW.length, 0.45 + (0.4 * i) / FEW.length); top = Math.min(top, h); g.line([[X(Math.max(0, l)), h], [X(Math.min(1, r)), h]], { c: 'yellow', w: 4, o: s }); g.line([[X(Math.max(0, l)), h], [X(Math.max(0, l)), 258]], { c: 'yellow', w: 1, dash: true, o: 0.5 * s }); }); g.line([[30, top - 6], [370, top - 6]], { c: 'green', w: 3, o: during(o, 0.8, 1) }); g.text('one bound for all of K', [200, top - 26], { size: 14, c: 'green', o: during(o, 0.8, 1) }); g.text('K', [350, 262], { size: 15 }); g.tex('f', [350, f(1)], { size: 16, c: 'blue' }); return;
      }
      if (at(4)) { ['[0, 1]', '[0, \\infty)', '(0, 1]'].forEach((s, i) => { const o = turn(at(4), i, 3), y = 90 + 60 * i, ok = [[1, 1], [1, 0], [0, 1]][i]; g.tex(s, [70, y], { size: 17, o }); [...ok, ok[0] && ok[1]].forEach((z, j) => g.text(z ? 'yes' : 'no', [160 + 90 * j, y], { size: 15, bold: j === 2, c: z ? 'green' : 'red', o })); }); ['closed', 'bounded', 'compact'].forEach((s, j) => g.text(s, [160 + 90 * j, 44], { size: 14, c: 'soft', bold: j === 2 })); g.line([[295, 30], [295, 232]], { c: 'faint', w: 1.5 }); return; }
      if (at(3)) { const o = at(3), Z = (x) => 60 + 140 * x, few = during(o, 0.5, 0.7); g.line([[Z(0), 262], [Z(1), 262]], { c: 'ink', w: 6 }); g.dot([Z(1), 262], { c: 'ink', r: 5 }); g.dot([Z(0), 262], { c: 'back', r: 6 }); g.dot([Z(0), 262], { c: 'ink', r: 6, ring: true }); range(1, 12).forEach((n) => seg(Z(1 / n), Z(2), 226 - 15 * (n - 1), n <= 5 && few > 0.5 ? 'green' : 'blue', turn(o, n - 1, 24) * (n > 5 ? 1 - 0.85 * few : 1))); g.rect(Z(0), 254, Z(1 / 5) - Z(0), 16, { c: 'red', w: 2, fill: 0.5, o: few }); g.line([[Z(1 / 5), 254], [Z(1 / 5), 166]], { c: 'red', w: 1.5, dash: true, o: few }); g.text('bare', [Z(0.1), 284], { size: 13, c: 'red', o: few }); g.text('K = (0, 1]', [Z(1) + 60, 262], { size: 14 }); return; }
      if (at(2)) { const o = at(2), Z = (x) => 60 + 34 * x, few = during(o, 0.5, 0.7); g.dot([Z(0), 262], { c: 'ink', r: 5 }); g.arrow([Z(0), 262], [386, 262], { c: 'ink', w: 6 }); range(1, 9).forEach((n) => seg(Z(-1), Z(n), 226 - 20 * (n - 1), n <= 5 && few > 0.5 ? 'green' : 'blue', turn(o, n - 1, 20) * (n > 5 ? 1 - 0.85 * few : 1))); g.rect(Z(5), 254, 380 - Z(5), 16, { c: 'red', w: 2, fill: 0.4, o: few }); g.line([[Z(5), 254], [Z(5), 150]], { c: 'red', w: 1.5, dash: true, o: few }); g.text('bare from 5 on', [Z(7.3), 284], { size: 13, c: 'red', o: few }); return; }
      K(); g.text('K', [350, 262], { size: 15 }); COVER.forEach(([l, r], i) => { const keep = FEW.includes(i); seg(X(l), X(r), 226 - 14 * i, keep && at(1) > 0.5 ? 'green' : 'blue', turn(at(0), i, 14) * (keep ? 1 : 1 - 0.85 * during(at(1), 0.3, 0.8)), keep && at(1) > 0.5 ? 4 : 2.5); }); g.text(`${FEW.length} of ${COVER.length} are enough`, [200, 286], { size: 14, c: 'green', o: during(at(1), 0.6, 1) });
    },
  },
  38.3: {
    title: 'A velocity is a rule for functions', ...PIX,
    beats: [
      { say: 'Walk through the point $p$ at some speed and carry a function $f$ with you. While you pass $p$, the value of $f$ changes at a certain rate. Call it $v(f)$.' },
      { say: 'Here $p = 1$ and the speed is 2. A constant gives 0, the function $x$ gives 2, and $x^2$ gives 4. So a velocity takes in functions and gives out numbers.' },
      { say: 'What does it do to a product? Draw $fg$ as a rectangle with sides $f$ and $g$. In a short time both sides grow: two strips are added, and one tiny corner.' },
      { say: 'Halve the time: the strips halve, the corner goes down to a quarter. It has no share in the rate. What is left is the product rule.' },
      { say: 'Linear, and obeying the product rule: that is the definition of a tangent vector at $p$. It mentions no axes, so nothing in it can depend on them.' },
      { say: 'Compare $w(f) = f(q) - f(p)$ for some other point $q$. It is linear, too. But the step is a real one and the corner stays. So $w$ is no tangent vector.' },
      { say: 'Here $f = x$ and $g = x^2$ at $p = 1$. Shrink the step $h$. What becomes of the strips, divided by $h$, and what of the corner?' },
    ],
    controls: [{ id: 'h', label: '$h$', min: 0.02, max: 0.5, step: 0.02, value: 0.4 }],
    draw(g, at, v) {
      const slab = (F, G, dF, dG, words = true) => { const x = 60, y = 268; g.rect(x, y - G, F, G, { c: 'soft', w: 2, fill: 0.12 }); g.rect(x + F, y - G, dF, G, { c: 'blue', w: 2, fill: 0.4 }); g.rect(x, y - G - dG, F, dG, { c: 'yellow', w: 2, fill: 0.4 }); g.rect(x + F, y - G - dG, dF, dG, { c: 'red', w: 2, fill: 0.6 }); if (words) { g.text('f', [x + F / 2, y + 14], { size: 15 }); g.text('g', [x - 16, y - G / 2], { size: 15 }); } };
      if (at(6)) { const h = tour(at(6), v.h, 0.06), U = 92; slab(U, U, U * h, U * (2 * h + h * h)); g.text(`strips / h = ${fix(3 + h)}`, [308, 110], { size: 15, c: 'green' }); g.text(`corner / h = ${fix(2 * h + h * h)}`, [308, 142], { size: 15, c: 'red' }); g.text('rate of x³ at 1: 3', [308, 186], { size: 14, c: 'soft' }); return; }
      if (at(5)) { const s = at(5); slab(130, 90, 70 * s, 60 * s); g.text('the corner stays', [318, 100], { size: 14, c: 'red', o: during(s, 0.6, 1) }); g.tex('w(f)\\,w(g)', [318, 128], { size: 15, c: 'red', o: during(s, 0.6, 1) }); return; }
      if (at(4)) { [['v(f + g) = v(f) + v(g)', 'blue'], ['v(cf) = c\\,v(f)', 'blue'], ['v(fg) = f(p)\\,v(g) + g(p)\\,v(f)', 'green']].forEach(([s, c], i) => { const o = turn(at(4), i, 3); box(g, s, [200, 80 + 64 * i], { w: 300, t: 44, size: 17, c, tex: true, o }); }); return; }
      if (at(2)) { const s = at(3) ? mix(1, 0.25, at(3)) : at(2); slab(150, 110, 54 * s, 48 * s); const o = at(3); if (o) { g.text(`strips: ${Math.round(100 * s)}%`, [320, 96], { size: 14, c: 'soft' }); g.text(`corner: ${Math.round(100 * s * s)}%`, [320, 122], { size: 14, c: 'red' }); g.tex('v(fg) = f(p)\\,v(g) + g(p)\\,v(f)', [200, 34], { size: 17, c: 'green', o: during(o, 0.5, 1) }); } else { g.text('strip', [320, 96], { size: 14, c: 'blue', o: during(s, 0.4, 0.8) }); g.text('strip', [320, 122], { size: 14, c: 'yellow', o: during(s, 0.4, 0.8) }); g.text('corner', [320, 148], { size: 14, c: 'red', o: during(s, 0.4, 0.8) }); } return; }
      if (at(1)) { [['1', () => 1, 0], ['x', (x) => x, 1], ['x^2', (x) => x * x, 2]].forEach(([s, f, d], i) => { const o = turn(at(1), i, 3), P = (x, y) => [22 + 128 * i + 58 * x, 220 - 44 * y]; g.line([P(0, 0), P(1.8, 0)], { c: 'faint', w: 1.5, o }); g.line(range(0, 30).map((j) => P((1.75 * j) / 30, f((1.75 * j) / 30))), { c: 'blue', w: 3, o }); g.line([P(0.45, 1 - 0.55 * d), P(1.55, 1 + 0.55 * d)], { c: 'pink', w: 2, o, upto: o }); g.dot(P(1, 1), { c: 'ink', r: 5, o }); g.tex(s, [P(0.9, 0)[0], 50], { size: 18, c: 'blue', o }); g.tex(`v(${s}) = ${2 * d}`, [P(0.9, 0)[0], 256], { size: 16, c: 'pink', o: during(o, 0.5, 1) }); }); return; }
      const f = (x) => 210 - 90 * Math.sin(0.011 * x), d = (x) => -0.99 * Math.cos(0.011 * x), x = mix(40, 110, at(0)); g.line(range(0, 60).map((i) => [30 + (340 * i) / 60, f(30 + (340 * i) / 60)]), { c: 'blue', w: 3 }); g.line([[30, 262], [370, 262]], { c: 'soft', w: 2 }); g.line([[x, 262], [x, f(x)]], { c: 'faint', w: 2, dash: true }); g.arrow([x, 262], [x + 60, 262], { c: 'yellow', w: 4 }); g.arrow([x, f(x)], [x, f(x) + 130 * d(x)], { c: 'pink', w: 4 }); g.dot([x, 262], { r: 6 }); g.dot([x, f(x)], { c: 'blue', r: 6 }); g.tex('p', [110, 282], { size: 16, o: during(at(0), 0.7, 1) }); g.tex('v(f)', [110, f(110) + 130 * d(110) - 14], { size: 16, c: 'pink', o: during(at(0), 0.7, 1) }); g.tex('f', [356, f(340) - 18], { size: 17, c: 'blue' });
    },
  },
  38.4: {
    title: 'The same shape, whatever its length', ...PIX,
    beats: [
      { say: 'Half a circle without its two ends, and below it a whole line. A ray from the centre joins each point of the one to a point of the other.' },
      { say: 'Turn the ray towards an end of the arc, and its partner on the line runs off as far as you like. So nothing on the line is left without a partner.' },
      { say: 'Points close together have partners close together, both ways. A bijection that is continuous there and back is called a homeomorphism, and the two shapes homeomorphic.' },
      { say: 'Length isn’t kept: equal pieces of the arc go to very unequal pieces of the line. What is kept is all that open sets can say, such as the number of pieces.' },
      { say: 'To show that two shapes are not homeomorphic, find a difference of that kind. Take a point out: the line falls into two pieces, a circle stays in one.' },
      { say: 'In a curve that is a manifold, each point has a neighbourhood homeomorphic to a line. A crossing has none: without it four pieces are left, not two.' },
      { say: 'Turn the ray. The arc is short and the line has no end. Is there a point on the line that you can’t reach?' },
    ],
    controls: [{ id: 'a', label: 'ray', min: -88, max: 88, step: 1, value: 30, format: (a) => `${int(a)}°` }],
    draw(g, at, v) {
      const C = [200, 100], R = 76, L = 216, on = (a) => [C[0] + R * Math.sin(rad(a)), C[1] + R * Math.cos(rad(a))], hit = (a) => [C[0] + (L - C[1]) * Math.tan(rad(a)), L], arc = (a, b, o) => g.line(range(0, 40).map((i) => on(mix(a, b, i / 40))), o);
      if (at(4) && !at(6)) {
        const cross = at(5), t = cross || at(4), gap = 11 * during(t, 0.4, 0.8), o = 1; if (cross) { [45, 135, 225, 315].forEach((a, i) => { const u = [Math.cos(rad(a)), -Math.sin(rad(a))]; g.line([[110 + gap * u[0], 140 + gap * u[1]], [110 + 80 * u[0], 140 + 80 * u[1]]], { c: during(t, 0.4, 0.8) > 0.5 ? ['blue', 'yellow', 'green', 'pink'][i] : 'blue', w: 5, o }); }); g.text('4 pieces', [110, 250], { size: 15, c: 'red', o: during(t, 0.7, 1) }); } else { g.line([[30, 140], [110 - gap, 140]], { c: 'blue', w: 5 }); g.line([[110 + gap, 140], [190, 140]], { c: during(t, 0.4, 0.8) > 0.5 ? 'yellow' : 'blue', w: 5 }); g.text('2 pieces', [110, 250], { size: 15, o: during(t, 0.7, 1) }); }
        if (cross) { g.line([[220, 140], [300 - gap, 140]], { c: 'blue', w: 5 }); g.line([[300 + gap, 140], [380, 140]], { c: during(t, 0.4, 0.8) > 0.5 ? 'yellow' : 'blue', w: 5 }); g.text('2 pieces', [300, 250], { size: 15, o: during(t, 0.7, 1) }); } else { g.circle([300, 140], 62, { c: 'blue', w: 5, from: (gap / 62) * 57 - 90, to: 270 - (gap / 62) * 57 }); g.text('1 piece', [300, 250], { size: 15, o: during(t, 0.7, 1) }); } [cross ? [110, 140] : [110, 140], cross ? [300, 140] : [300, 78]].forEach((p) => g.dot(p, { c: 'red', r: 7, ring: true, o: during(t, 0.2, 0.5) })); return;
      }
      g.line([[4, L], [396, L]], { c: 'blue', w: 4 }); arc(-90, 90, { c: 'blue', w: 4 }); [-90, 90].forEach((a) => { g.dot(on(a), { c: 'back', r: 6 }); g.dot(on(a), { c: 'blue', r: 6, ring: true }); }); g.dot(C, { c: 'soft', r: 4 });
      const p3 = show(at, 3, 4) * (at(6) ? 0 : 1); if (p3) range(-4, 3).forEach((i) => { const o = p3 * turn(at(3), i + 4, 8), c = mod(i, 2) ? 'yellow' : 'green'; arc(15 * i, 15 * (i + 1), { c, w: 6, o }); g.line([hit(15 * i), hit(15 * (i + 1))], { c, w: 6, o }); g.line([C, hit(15 * i)], { c: 'faint', w: 1.5, o }); });
      const p2 = show(at, 2, 3) * (at(6) ? 0 : 1); if (p2) { const m = mix(-30, 25, at(2)), w = 9; arc(m - w, m + w, { c: 'green', w: 7, o: p2 }); g.line([hit(m - w), hit(m + w)], { c: 'green', w: 7, o: p2 }); [m - w, m + w].forEach((a) => g.line([C, hit(a)], { c: 'soft', w: 1.5, o: p2 })); g.text('near goes to near, both ways', [200, 262], { size: 14, c: 'green', o: p2 }); return; } if (p3) { g.text('equal pieces above, unequal below', [200, 262], { size: 14, c: 'soft', o: p3 }); return; }
      const a = at(6) ? tour(at(6), v.a, -70) : at(1) ? mix(35, 86, at(1)) : mix(-50, 35, at(0)), q = hit(a), far = q[0] > 392 || q[0] < 8, t = far ? ((q[0] > 0 ? 396 : 4) - C[0]) / (q[0] - C[0]) : 1; g.line([C, mix(C, q, t)], { c: 'yellow', w: 2.5 }); g.dot(on(a), { c: 'yellow', r: 7 }); if (!far) g.dot(q, { c: 'yellow', r: 7 }); g.text(`on the line: ${fix(Math.tan(rad(a)), 1)}`, [200, 262], { size: 15, c: 'yellow' }); if (far) g.text('off the picture, and still on the line', [200, 284], { size: 13, c: 'soft' });
    },
  },
  39.2: {
    title: 'Ideals of curves and ideals of points', ...PIX,
    beats: [
      { say: 'The cross $xy = 0$. The function $x$ is not 0 on all of it, and neither is $y$. But their product is.' },
      { say: 'So the ideal $(xy)$ holds the product $xy$ and neither of the factors. An ideal is prime if this never happens: when it holds $fg$, it holds $f$ or $g$.' },
      { say: 'You can see what goes wrong. The shape splits into two smaller ones, and each factor looks after one of them.' },
      { say: 'The parabola doesn’t split. Walk along it: $x = t$, $y = t^2$. Every function turns into a polynomial in $t$, and a product of two is 0 only if one of them is. So $(y - x^2)$ is prime.' },
      { say: 'Ask for the value 0 at just one point of the curve. More functions pass: fewer points, larger ideal. So $(y - x^2)$ lies inside $(x - 1, y - 1)$.' },
      { say: 'Can that one grow? Add an $f$ with a value $c \\ne 0$ at the point. Then $f - c$ was in already, so $c$ is in, so 1 is, so everything is. The ideal of a point is maximal.' },
      { say: 'Move the point. The curve’s ideal lies inside all of these. So which of them is prime, and which is maximal?' },
    ],
    controls: [{ id: 'a', label: 'point', min: -1.8, max: 1.8, step: 0.2, value: 1, format: (a) => fix(a, 1) }],
    draw(g, at, v) {
      const C = [120, 236], P = (x, y) => [C[0] + 50 * x, C[1] - 48 * y], frame = (o) => { g.line([P(-2, 0), P(2, 0)], { c: 'faint', w: 1.5, o }); g.line([P(0, -0.6), P(0, 4.2)], { c: 'faint', w: 1.5, o }); };
      if (!at(3)) {
        const s = 34 * at(2), M = [120, 150]; g.line([[30, M[1] + s], [210, M[1] + s]], { c: 'yellow', w: 5, upto: during(at(0), 0, 0.4) }); g.line([[M[0] - s, 60], [M[0] - s, 240]], { c: 'blue', w: 5, upto: during(at(0), 0.3, 0.7) }); g.tex('x = 0', [M[0] - s + 30, 70], { size: 15, c: 'blue', o: during(at(0), 0.6, 1) }); g.tex('y = 0', [206, M[1] + s - 16], { size: 15, c: 'yellow', o: during(at(0), 0.6, 1) });
        const o = at(1); if (o) { g.rect(262, 90, 116, 76, { c: 'green', w: 2.5, fill: 0.12, o }); g.tex('(xy)', [320, 72], { size: 16, c: 'green', o }); g.tex('x \\cdot y', [320, 128], { size: 18, o: during(o, 0.2, 0.5) }); g.tex('x', [290, mix(128, 206, during(o, 0.4, 0.8))], { size: 18, c: 'red', o: during(o, 0.4, 0.7) }); g.tex('y', [350, mix(128, 206, during(o, 0.4, 0.8))], { size: 18, c: 'red', o: during(o, 0.4, 0.7) }); g.text('both left outside', [320, 234], { size: 13, c: 'red', o: during(o, 0.7, 1) }); g.text('not prime', [320, 264], { size: 15, c: 'red', o: during(o, 0.8, 1) }); } return;
      }
      frame(1); g.line(range(0, 60).map((i) => { const x = -2 + (4 * i) / 60; return P(x, x * x); }), { c: at(6) ? 'green' : 'blue', w: 4 }); const end = at(6) > 0, a = end ? tour(at(6), v.a, -1.4) : at(4) ? 1 : mix(-1.9, 1.9, at(3)), p = P(a, a * a);
      if (at(4)) { const o = at(4), w = at(5), num = (x) => (Math.abs(x) < 0.05 ? '' : ` ${x > 0 ? '-' : '+'} ${fix(Math.abs(x), 2).replace(/\.?0+$/, '')}`); g.rect(238, 34, 152, 206, { c: w > 0.6 && !end ? 'red' : 'soft', w: 2, fill: 0.06 + 0.24 * (end ? 0 : during(w, 0.6, 1)), o: end ? 1 : w }); g.text('all polynomials', [314, 52], { size: 13, c: 'soft', o: end ? 1 : w }); g.rect(250, 76, 128, 150, { c: 'yellow', w: 2.5, fill: 0.12, o: during(o, 0.4, 0.8) }); g.tex(`(x${num(a)}, y${num(a * a)})`, [314, 98], { size: 13, c: 'yellow', o: during(o, 0.4, 0.8) }); g.rect(264, 124, 100, 88, { c: 'blue', w: 2.5, fill: 0.2, o: during(o, 0, 0.4) }); g.tex('(y - x^2)', [314, 168], { size: 15, c: 'blue', o: during(o, 0, 0.4) }); if (w && !end) { g.text('add f, and 1 comes in', [314, 262], { size: 13, c: 'red', o: during(w, 0.4, 0.8) }); } if (end) { g.text('curve: prime', [314, 258], { size: 13, c: 'blue' }); g.text('point: maximal, and prime', [306, 280], { size: 13, c: 'yellow' }); } g.dot(p, { c: 'yellow', r: 8 }); return; }
      g.dot(p, { c: 'yellow', r: 7 }); g.text(`t = ${fix(a, 1)}`, [316, 80], { size: 16, c: 'yellow' }); g.tex('f(t, t^2) \\cdot g(t, t^2) = 0', [306, 130], { size: 14, o: during(at(3), 0.2, 0.5) }); g.text('one of them is 0', [306, 170], { size: 14, c: 'green', o: during(at(3), 0.5, 0.8) }); g.text('prime', [306, 206], { size: 16, c: 'green', o: during(at(3), 0.7, 1) });
    },
  },
};
