// Ideas that questions use and the earlier lessons only touched, chapters 2 to 22.
import { PIX, box, clamp, during, fix, link, mix, range, show, steps, tour, turn } from './lib.js';

/** 2 x 2 matrices as [a, b, c, d] with rows (a b), (c d); each move is a function of its progress 0..1. */
const mul = (m, n) => [m[0] * n[0] + m[1] * n[2], m[0] * n[1] + m[1] * n[3], m[2] * n[0] + m[3] * n[2], m[2] * n[1] + m[3] * n[3]];
const toward = (m) => (t) => [1, 0, 0, 1].map((x, i) => mix(x, m[i], t));
const rot = (deg) => (t) => { const a = (deg * t * Math.PI) / 180; return [Math.cos(a), -Math.sin(a), Math.sin(a), Math.cos(a)]; };
const MOVES = [['turn', rot(90)], ['shear', toward([1, 1, 0, 1])], ['flip', toward([1, 0, 0, -1])], ['stretch', toward([1.5, 0, 0, 1])], ['enlarge', toward([1.4, 0, 0, 1.4])]];
/** The matrix after part p of a list of moves, first one first. */
const after = (moves, p) => moves.reduce((m, f, i) => mul(f(clamp(p - i)), m), [1, 0, 0, 1]);
const flag = (g, c, m, o = 1, k = 44) => {
  const P = (x, y) => [c[0] + k * (m[0] * x + m[1] * y), c[1] - k * (m[2] * x + m[3] * y)];
  g.line([[c[0] - 88, c[1]], [c[0] + 88, c[1]]], { c: 'faint', w: 1.5, o }); g.line([[c[0], c[1] - 100], [c[0], c[1] + 100]], { c: 'faint', w: 1.5, o });
  g.poly([P(0, 0), P(1, 0), P(1, 1), P(0, 1)], { c: 'soft', fill: 0.14, w: 1, o }); g.poly([P(0, 1.7), P(0.8, 1.35), P(0, 1)], { c: 'green', fill: 0.6, w: 2, o }); g.line([P(0, 0), P(0, 1.7)], { c: 'green', w: 3, o });
  g.arrow(P(0, 0), P(1, 0), { c: 'blue', o }); g.arrow(P(0, 0), P(0, 1), { c: 'yellow', o });
};

/** A relation on 1, 2, 3 as a picture: loops and arrows. bad holds the pairs to show in red. */
const SPOT = { 1: [-0.87, 0.5], 2: [0, -1], 3: [0.87, 0.5] };
const has = (R, a, b) => R.some(([x, y]) => x === a && y === b);
const relation = (g, c, r, R, { o = 1, t = 1, bad = [], bend = 6 } = {}) => {
  const P = (n) => [c[0] + r * SPOT[n][0], c[1] + r * SPOT[n][1]];
  R.forEach(([a, b], i) => {
    const s = o * turn(t, i, R.length), col = has(bad, a, b) ? 'red' : 'blue'; if (s <= 0) return;
    if (a === b) { const p = P(a), q = [p[0] + 19 * SPOT[a][0], p[1] + 19 * SPOT[a][1]]; g.circle(q, 11, { c: col, w: 2, o: s }); return; }
    const p = P(a), q = P(b), d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = has(R, b, a) ? bend : 0, w = [((q[1] - p[1]) / d) * n, (-(q[0] - p[0]) / d) * n];
    link(g, [p[0] + w[0], p[1] + w[1]], [q[0] + w[0], q[1] + w[1]], 17, { c: col, w: 2.5, o: s });
  });
  [1, 2, 3].forEach((n) => g.node(String(n), P(n), { r: 13, c: 'soft', fill: false, o }));
};
const LOOPS = [[1, 1], [2, 2], [3, 3]], LEQ = [...LOOPS, [1, 2], [2, 3], [1, 3]];
const RELS = [['a ≤ b', LEQ], ['a = b', LOOPS], ['same parity', [...LOOPS, [1, 3], [3, 1]]], ['a < b', [[1, 2], [2, 3], [1, 3]]], ['mixed', [...LOOPS, [1, 2], [2, 1], [2, 3]]], ['round trip', [[1, 2], [2, 3], [3, 1]]]];
const ALL = [1, 2, 3];
const props = (R) => ({ R: ALL.every((a) => has(R, a, a)), S: R.every(([a, b]) => has(R, b, a)), A: R.every(([a, b]) => a === b || !has(R, b, a)), T: R.every(([a, b]) => R.every(([c, d]) => b !== c || has(R, a, d))) });

/** The divisors of 12: places in the diagram, and the lines. */
const DIV = { 1: [200, 252], 2: [138, 188], 3: [262, 188], 4: [92, 118], 6: [208, 118], 12: [150, 52] }, UP = [[1, 2], [1, 3], [2, 4], [2, 6], [3, 6], [4, 12], [6, 12]];
const ROWS = [[1, 2, 3, 4, 6, 12], [1, 2, 3, 6, 4, 12], [1, 2, 4, 3, 6, 12], [1, 3, 2, 4, 6, 12], [1, 3, 2, 6, 4, 12]];
const inRow = (order) => Object.fromEntries(order.map((n, i) => [n, [50 + 60 * i, 170]]));

/** The subsets of {1, 2, 3} as bit masks, and their places. */
const SUBS = { 7: [200, 38], 3: [92, 104], 5: [200, 104], 6: [308, 104], 1: [92, 172], 2: [200, 172], 4: [308, 172], 0: [200, 238] };
const setName = (m) => (m ? `{${[1, 2, 3].filter((k) => m & (1 << (k - 1))).join(', ')}}` : '∅');
const closed = (start) => { const F = new Set([0, 7, ...start]); for (let n = 0; n !== F.size;) { n = F.size; [...F].forEach((a) => [...F].forEach((b) => { F.add(a | b); F.add(a & b); })); } return F; };
const PICK = [1, 2, 4, 3, 5, 6];

export default {
  2.2: {
    title: 'What the names of results are for', ...PIX,
    beats: [
      { say: 'Every even number from 4 on seems to be a sum of two primes. Nobody has ever found one that isn’t.' },
      { say: 'Machines have gone on checking, far beyond this picture. It is still a conjecture: evidence, and no proof. No number of ticks changes that.' },
      { say: 'Here is a statement with a proof: $\\sqrt2$ is irrational. It’s the main result of its page, so we call it a theorem.' },
      { say: 'Its proof leans on a smaller proved fact: if $n^2$ is even, then $n$ is even. A stepping stone like this is called a lemma.' },
      { say: 'From the theorem another fact drops out in a line: $\\sqrt2 + 1$ is irrational as well. That is a corollary.' },
      { say: 'Lemma, theorem, corollary: all three are proved, and to logic they are the same. The names tell the reader what each one is for.' },
      { say: 'Choose one of the four. Which of them may a later proof build on?' },
    ],
    controls: [{ id: 'k', label: 'result', min: 1, max: 4, step: 1, value: 1 }],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? steps(at(6), [2, 3, 4, v.k], v.k) : 0, first = 1 - at(2), names = at(5) * (1 - at(6));
      const row = (i, name, y, c, o, body, dash) => { const lit = k === i; g.text(name, [66, y], { size: 14, c, o, bold: lit }); g.rect(125, y - 18, 255, 36, { c, w: lit ? 3.5 : 2, fill: lit ? 0.3 : 0.12 + (i > 1 ? 0.2 * names * turn(at(5), i - 2, 3) : 0), o, dash }); body(o); };
      row(1, 'conjecture', mix(54, 40, at(2)), 'yellow', at(0), (o) => g.text('4, 6, 8, … are sums of two primes', [252, mix(54, 40, at(2))], { size: 13, o }), true);
      if (first > 0) { [[4, 2, 2], [6, 3, 3], [8, 3, 5], [10, 3, 7], [12, 5, 7], [14, 3, 11], [16, 3, 13], [18, 5, 13], [20, 3, 17], [22, 3, 19], [24, 5, 19], [26, 3, 23]].forEach(([n, a, b], i) => g.text(`${n} = ${a} + ${b}`, [75 + 125 * (i % 3), 116 + 30 * Math.floor(i / 3)], { size: 14, c: 'green', o: first * turn(at(0), i, 12) })); if (at(1)) g.tex(`\\text{checked up to } 10^{${Math.round(2 + 16 * at(1))}}`, [200, 252], { size: 16, c: 'yellow', o: at(1) * first }); }
      row(2, 'lemma', 116, 'blue', at(3), (o) => g.tex('n^2 \\text{ even} \\Rightarrow n \\text{ even}', [252, 116], { size: 14, o }));
      row(3, 'theorem', 180, 'green', at(2), (o) => g.tex('\\sqrt2 \\text{ is irrational}', [252, 180], { size: 14, o }));
      row(4, 'corollary', 244, 'pink', at(4), (o) => g.tex('\\sqrt2 + 1 \\text{ is irrational}', [252, 244], { size: 14, o }));
      if (at(3)) g.arrow([252, 136], [252, 160], { c: 'soft', w: 2, upto: at(3) }); if (at(4)) g.arrow([252, 200], [252, 224], { c: 'soft', w: 2, upto: at(4) });
      if (names) g.text('all three: proved', [66, 280], { size: 13, c: 'soft', o: names }); if (k) g.text(k === 1 ? 'no: there is no proof to rely on' : 'yes: it is proved', [252, 282], { size: 14, c: k === 1 ? 'red' : 'green', o: during(at(6), 0, 0.2) });
    },
  },
  7.2: {
    title: 'A promise that nobody puts to the test', ...PIX,
    beats: [
      { say: 'The numbers from 1 to 24. Claim: if $n$ is a multiple of 6, then $n$ is even. The claim speaks only about the lit numbers.' },
      { say: 'Test those four. Each is even, so the claim is true. The other twenty were never asked.' },
      { say: 'Another claim: if $n$ is prime, then $n$ is odd. One number that is asked and fails is enough. Because of 2, this one is false.' },
      { say: 'Now: if $n^2 = 10$, then $n$ is odd. Look for a number to test. There is none, so nothing can go wrong and the claim is true. We say that it is vacuously true.' },
      { say: '“If $n^2 = 10$, then $n$ is even” is vacuously true as well. The two don’t clash, because neither says that there is such an $n$.' },
      { say: '“There is an $n$ with $n^2 = 10$” does need somebody, so it is false. Where nobody is asked, “for every” is always true and “there is” always false.' },
      { say: 'Choose $k$. When is the claim false, when is it true, and when is it true only because nobody is asked?' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 1, max: 30, step: 1, value: 9 }],
    draw(g, at, v) {
      const end = at(6) > 0, k = end ? steps(at(6), [5, 17, 26, v.k], v.k) : 0, prime = (n) => n > 1 && range(2, n - 1).every((d) => n % d), stage = end ? 6 : at(5) > 0 ? 5 : at(4) > 0 ? 4 : at(3) > 0 ? 3 : at(2) > 0 ? 2 : 0;
      const [head, asks, good] = [['if n is a multiple of 6, then n is even', (n) => n % 6 === 0, (n) => n % 2 === 0], null, ['if n is prime, then n is odd', prime, (n) => n % 2 === 1], ['if n² = 10, then n is odd', () => false, () => true], ['if n² = 10, then n is even', () => false, () => true], ['there is an n with n² = 10', () => false, () => true], [`if n is a multiple of ${k}, then n is over 15`, (n) => n % k === 0, (n) => n > 15]][stage];
      const come = stage === 0 ? at(0) : end ? 1 : at(stage), test = stage === 0 ? at(1) : end ? 1 : during(at(2), 0.4, 1), asked = range(1, 24).filter(asks), wrong = asked.filter((n) => !good(n));
      g.text(head, [200, 40], { size: 17, o: during(come, 0, 0.3) });
      range(1, 24).forEach((n, i) => { const x = 20 + 30 * (i % 12), y = 84 + 40 * Math.floor(i / 12), lit = asks(n) ? during(come, 0.1, 0.5) : 0, done = lit * (test >= (asked.indexOf(n) + 1) / Math.max(1, asked.length) ? 1 : 0), c = done ? (good(n) ? 'green' : 'red') : lit ? 'blue' : 'faint'; g.rect(x + 2, y, 26, 30, { c, w: lit ? 2.5 : 1.5, fill: 0.1 + 0.25 * lit }); g.text(String(n), [x + 15, y + 15], { size: 13, c: lit ? 'ink' : 'soft' }); });
      if (stage >= 3 && stage <= 5 && come < 1) { const i = Math.min(23, Math.floor(24 * come)); g.rect(20 + 30 * (i % 12), 82 + 40 * Math.floor(i / 12), 30, 34, { c: 'yellow', w: 3, fill: 0.1 }); }
      const o = stage === 0 ? at(1) : during(come, 0.8, 1), none = asked.length === 0, verdict = stage === 5 ? ['false: nobody is there', 'red'] : wrong.length ? [`false: ${wrong[0]} is asked and fails`, 'red'] : none ? ['true: nobody is asked', 'yellow'] : ['true: all who are asked pass', 'green'];
      g.text(`asked: ${none ? 'nobody' : asked.length}`, [200, 196], { size: 15, c: 'soft', o: during(come, 0.5, 0.9) }); g.text(verdict[0], [200, 230], { size: 17, c: verdict[1], o }); if (stage === 3 || stage === 4) g.text('vacuously true', [200, 264], { size: 15, c: 'yellow', o });
      if (stage === 5) g.text('for every: true    there is: false', [200, 264], { size: 14, c: 'soft', o });
    },
  },
  9.1: {
    title: 'Matrices to try a claim on', ...PIX,
    beats: [
      { say: 'A $2 \\times 2$ matrix moves the plane. Its columns say where the blue and the yellow arrow go. This one is a shear: $A = \\begin{pmatrix} 1 & 1 \\\\ 0 & 1 \\end{pmatrix}$.' },
      { say: 'And this is a quarter turn: $B = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$. A product means one move after the other, and the one on the right goes first.' },
      { say: 'Left, $AB$: first turn, then shear. Right, $BA$: first shear, then turn. The flags end differently, so $AB \\ne BA$.' },
      { say: '$P = \\begin{pmatrix} 1 & 0 \\\\ 0 & 0 \\end{pmatrix}$ flattens the plane onto one line. The square loses its area: that is what determinant 0 means. And nothing can undo it.' },
      { say: '$Q = \\begin{pmatrix} 0 & 0 \\\\ 0 & 1 \\end{pmatrix}$ flattens it onto the other axis. Do $Q$, then $P$, and all lands on one point. So $PQ = 0$, though neither is 0.' },
      { say: 'So a matrix can’t always be cancelled: $PQ = P \\cdot 0$, but $Q \\ne 0$. You may cancel $P$ from the left when its determinant is not 0, because then there is a way back.' },
      { say: 'Do two moves in both orders. Which pairs come out the same? Test a claim about all matrices on a pair that doesn’t.' },
    ],
    controls: [{ id: 'a', label: 'one move', min: 0, max: 4, step: 1, value: 0, format: (i) => MOVES[i][0] }, { id: 'b', label: 'another', min: 0, max: 4, step: 1, value: 2, format: (i) => MOVES[i][0] }],
    draw(g, at, v) {
      const L = [105, 146], R = [295, 146], flatP = toward([1, 0, 0, 0]), flatQ = toward([0, 0, 0, 1]), name = (s, c, col = 'ink') => g.tex(s, [c[0], 24], { size: 16, c: col });
      if (at(6)) {
        const t = 2 * at(6), one = MOVES[v.a][1], two = MOVES[v.b][1], m = after([one, two], 2), n = after([two, one], 2), same = m.every((x, i) => Math.abs(x - n[i]) < 1e-9);
        flag(g, L, after([one, two], t), 1, 34); flag(g, R, after([two, one], t), 1, 34); g.text(`${MOVES[v.a][0]}, then ${MOVES[v.b][0]}`, [L[0], 24], { size: 13, c: 'soft' }); g.text(`${MOVES[v.b][0]}, then ${MOVES[v.a][0]}`, [R[0], 24], { size: 13, c: 'soft' });
        g.text(same ? 'the same' : 'different', [200, 278], { size: 16, c: same ? 'green' : 'red', o: during(at(6), 0.8, 1) }); return;
      }
      if (at(4)) {
        const q = at(5), t = 2 * (q || at(4)); flag(g, L, after([flatQ, flatP], t)); name('PQ', L); g.text(t < 1 ? 'first Q' : 'then P', [L[0], 266], { size: 13, c: 'soft' });
        if (q) { flag(g, R, after([toward([0, 0, 0, 0]), flatP], 2 * at(5))); g.text(t < 1 ? 'first 0' : 'then P', [R[0], 266], { size: 13, c: 'soft' }); g.tex('P \\cdot 0', [R[0], 24], { size: 16, o: q }); g.text('two different starts, one result', [200, 288], { size: 14, c: 'red', o: during(at(5), 0.7, 1) }); g.dot(R, { c: 'red', r: 5, o: during(q, 0.9, 1) }); } g.dot(L, { c: 'red', r: 5, o: during(q || at(4), 0.9, 1) }); return;
      }
      if (at(3)) { flag(g, [200, 146], flatP(at(3))); g.tex('P', [200, 24], { size: 16 }); g.text(`area ${fix(1 - at(3))}`, [200, 278], { size: 15, c: at(3) > 0.99 ? 'red' : 'soft' }); return; }
      if (at(2)) { const t = 2 * at(2); flag(g, L, after([rot(90), MOVES[1][1]], t)); flag(g, R, after([MOVES[1][1], rot(90)], t)); name('AB', L); name('BA', R); g.tex('AB \\ne BA', [200, 278], { size: 17, c: 'red', o: during(at(2), 0.85, 1) }); return; }
      flag(g, L, MOVES[1][1](at(0))); name('A', L); if (at(1)) { flag(g, R, rot(90)(during(at(1), 0.3, 1)), during(at(1), 0, 0.3)); g.tex('B', [R[0], 24], { size: 16, o: at(1) }); }
    },
  },
  13.4: {
    title: 'How full must the fullest box be?', ...PIX,
    beats: [
      { say: 'Share 13 balls among 4 boxes, in any way you like. How full must the fullest box be?' },
      { say: 'Keep all the boxes as low as you can: go round and give each one ball. After three rounds 12 balls are gone, and each box holds 3.' },
      { say: 'One ball is left, and it makes a 4 somewhere. So sharing evenly leads to $\\frac{13}{4} = 3.25$, rounded up. We write $\\lceil \\frac{13}{4} \\rceil = 4$.' },
      { say: 'Could another way do better? If every box held at most 3, there would be room for $4 \\cdot 3 = 12$ balls. But there are 13. So some box always holds at least 4.' },
      { say: 'Sharing unevenly can push the fullest box higher, never lower. The number 4 is what no sharing can avoid.' },
      { say: 'Change the numbers. When does one more ball raise the fullest box, and when does it still find a place?' },
    ],
    controls: [{ id: 'm', label: 'balls', min: 1, max: 28, step: 1, value: 13 }, { id: 'k', label: 'boxes', min: 3, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      const end = at(5) > 0, m = end ? Math.round(tour(at(5), v.m, Math.min(28, v.m + 6))) : 13, k = end ? v.k : 4, W = 340 / k, X = (i) => 30 + W * (i + 0.5), top = Math.ceil(m / k), S = 20, wild = end ? 0 : at(4), P = (i) => [X(i % k), 236 - S * Math.floor(i / k)], odd = [6, 1, 4, 2], slot = []; odd.forEach((n, j) => range(0, n - 1).forEach((h) => slot.push([X(j), 236 - S * h])));
      range(0, k - 1).forEach((i) => g.line([[X(i) - W * 0.4, 96], [X(i) - W * 0.4, 248], [X(i) + W * 0.4, 248], [X(i) + W * 0.4, 96]], { c: 'soft', w: 2, o: end ? 1 : during(at(0), 0, 0.4) }));
      range(0, m - 1).forEach((i) => { const wait = [44 + 26 * (i % 13), 60], t = end ? 1 : i < 12 ? turn(at(1), i, 12) : at(2), p = mix(mix(wait, P(i), t), slot[i] ?? P(i), wild), last = Math.floor(i / k) === top - 1; g.dot(p, { c: (end || at(2) > 0.9) && last && !wild ? 'pink' : 'blue', r: 8, o: end ? 1 : turn(at(0), i, 13) }); });
      const cap = show(at, 3, 4); if (cap && !end) { g.line([[24, 236 - S * 3 + 10], [376, 236 - S * 3 + 10]], { c: 'red', w: 2, dash: true, o: cap, upto: at(3) }); g.text('room for 12 below this line', [200, 78], { size: 14, c: 'red', o: cap * during(at(3), 0.4, 0.8) }); }
      if (end) { g.text(`${m} ÷ ${k} = ${fix(m / k)}, rounded up: ${top}`, [200, 40], { size: 16, c: 'pink' }); g.text(`no sharing keeps every box below ${top}`, [200, 276], { size: 13, c: 'soft' }); } else if (wild) g.text('here the fullest holds 6', [200, 276], { size: 14, c: 'soft', o: wild }); else if (at(2)) g.text('the fullest holds 4', [200, 276], { size: 14, c: 'pink', o: during(at(2), 0.7, 1) });
    },
  },
  15.4: {
    title: 'No way there and back', ...PIX,
    beats: [
      { say: 'A relation drawn with arrows. On $1, 2, 3$ take $a \\le b$: an arrow from each number to every larger one, and a loop at each number.' },
      { say: 'Symmetric would mean that every arrow has one coming back. There is one from 1 to 3 and none from 3 to 1. So $\\le$ is not symmetric.' },
      { say: 'It is antisymmetric: only a number and itself are related both ways. In symbols: if $a \\le b$ and $b \\le a$, then $a = b$.' },
      { say: 'Antisymmetric doesn’t mean “not symmetric”. With loops only, a relation is both. With one pair both ways and one pair one way, it is neither.' },
      { say: 'Reflexive and transitive as well? Then symmetry gives groups of equals, an equivalence. Antisymmetry gives an order, with no way round in a circle.' },
      { say: 'Choose a relation and read off the four properties: reflexive, symmetric, antisymmetric, transitive. Red arrows spoil antisymmetry.' },
    ],
    controls: [{ id: 'k', label: 'relation', min: 1, max: 6, step: 1, value: 1, format: (i) => RELS[i - 1][0] }],
    draw(g, at, v) {
      if (at(5)) {
        const k = steps(at(5), [3, 5, 6, v.k], v.k), [name, R] = RELS[k - 1], p = props(R); g.text(name, [130, 26], { size: 16, c: 'soft' });
        relation(g, [130, 160], 82, R, { bad: R.filter(([a, b]) => a !== b && has(R, b, a)) });
        [['reflexive', p.R], ['symmetric', p.S], ['antisymmetric', p.A], ['transitive', p.T]].forEach(([w, ok], i) => { g.text(w, [262, 90 + 40 * i], { size: 14, align: 'left' }); g.text(ok ? 'yes' : 'no', [372, 90 + 40 * i], { size: 14, c: ok ? 'green' : 'red' }); }); return;
      }
      if (at(4)) {
        const o = at(4); relation(g, [105, 140], 66, RELS[2][1], { o: during(o, 0, 0.3), t: during(o, 0, 0.6), bend: 5 }); g.text('symmetric:\na group of equals {1, 3}', [105, 256], { size: 13, c: 'soft', o: during(o, 0.4, 0.7) });
        [1, 2, 3].forEach((n, i) => { const s = turn(o, i, 3), x = 240 + 55 * i; g.node(String(n), [x, 140], { r: 13, fill: false, o: s }); if (i) g.arrow([x - 40, 140], [x - 16, 140], { c: 'blue', w: 2.5, o: s }); }); const b = during(o, 0.7, 1); g.line(range(0, 20).map((i) => [350 - 5.5 * i, 158 + 38 * Math.sin((Math.PI * i) / 20)]), { c: 'red', w: 2.5, dash: true, o: b, upto: b }); g.text('no way back', [295, 212], { size: 13, c: 'red', o: b }); g.text('antisymmetric: a line\n(loops and 1 → 3 left out)', [295, 256], { size: 13, c: 'soft', o: during(o, 0.4, 0.7) }); return;
      }
      if (at(3)) { const o = at(3); relation(g, [105, 130], 62, LOOPS, { o: during(o, 0, 0.3), t: during(o, 0, 0.5) }); g.text('both', [105, 232], { size: 15, c: 'green', o: during(o, 0.3, 0.5) }); relation(g, [295, 130], 62, RELS[4][1], { o: during(o, 0.4, 0.7), t: during(o, 0.4, 1), bad: [[1, 2], [2, 1]] }); g.text('neither', [295, 232], { size: 15, c: 'red', o: during(o, 0.8, 1) }); return; }
      relation(g, [200, 160], 92, LEQ, { t: at(0) }); const m = show(at, 1, 2); if (m) { g.arrow([262, 224], [138, 224], { c: 'red', w: 2.5, upto: during(at(1), 0, 0.6), dash: true, o: m }); g.text('missing', [200, 242], { size: 14, c: 'red', o: m * during(at(1), 0.6, 1) }); }
      const w = at(2); if (w) [['1, 2', 1], ['2, 3', 2], ['1, 3', 3]].forEach(([s], i) => g.text(`${s}: one way`, [334, 40 + 24 * i], { size: 13, c: 'green', o: turn(w, i, 4) })); if (w) g.text('n, n: itself', [334, 112], { size: 13, c: 'green', o: turn(w, 3, 4) });
    },
  },
  16.2: {
    title: 'Press an order into a single row', ...PIX,
    beats: [
      { say: 'The divisors of 12. Put $b$ above $a$ when $a$ divides $b$, and draw a line only if nothing lies between. Then we say that $b$ covers $a$.' },
      { say: '12 covers 4 and 6. It doesn’t cover 2, though 2 divides 12, because 4 lies between. Each relation without a line of its own is a path of lines.' },
      { say: '4 and 6 can’t be compared: neither divides the other. That makes it a partial order. In a total order any two can be compared.' },
      { say: 'Press the picture into a row, so that every line still runs to the right. The row is a total order that keeps all the old relations: a linear extension.' },
      { say: 'Where two numbers couldn’t be compared, we were free. Put 3 before 2, and 6 before 4. Every line still runs to the right.' },
      { say: 'But put 6 before 3, and one line runs backwards. This row breaks an old relation, so it isn’t allowed.' },
      { say: 'Exactly five rows are allowed. Step through them. Which numbers never move?' },
    ],
    controls: [{ id: 'k', label: 'row', min: 1, max: 5, step: 1, value: 1 }],
    draw(g, at, v) {
      const wrong = inRow([1, 2, 6, 3, 4, 12]), spot = at(6) ? (() => { const u = at(6) * 5, i = Math.min(4, Math.floor(u)), a = i ? inRow(ROWS[i - 1]) : wrong, b = inRow(ROWS[i]); return at(6) >= 1 ? inRow(ROWS[v.k - 1]) : Object.fromEntries(Object.keys(a).map((n) => [n, mix(a[n], b[n], during(u - i, 0, 0.6))])); })() : (() => { const a = at(3) ? inRow(ROWS[0]) : DIV, stages = [[DIV, inRow(ROWS[0]), at(3)], [a, inRow(ROWS[4]), at(4)], [inRow(ROWS[4]), wrong, at(5)]], s = at(5) ? 2 : at(4) ? 1 : 0; return Object.fromEntries(Object.keys(DIV).map((n) => [n, mix(stages[s][0][n], stages[s][1][n], stages[s][2])])); })();
      const flat = at(4) ? 1 : at(3); UP.forEach(([a, b], i) => { const p = spot[a], q = spot[b], back = flat > 0.5 && q[0] < p[0], h = flat * 0.42 * (q[0] - p[0]) * (i % 2 ? 1 : -1), path = range(0, 16).map((j) => { const s = j / 16; return [mix(p[0], q[0], s), mix(p[1], q[1], s) + h * 4 * s * (1 - s) * 0.6]; }), cover = show(at, 1, 2) * (b === 12 ? 1 : 0); g.line(path, { c: back ? 'red' : cover ? 'green' : 'soft', w: back || cover ? 3.5 : 2, upto: turn(at(0), i, 7), o: 1 }); });
      const one = show(at, 1, 2), two = show(at, 2, 3); if (one) { g.line([DIV[2], DIV[4], DIV[12]], { c: 'yellow', w: 3, dash: true, o: one, upto: during(at(1), 0.4, 1) }); g.text('2 divides 12: by a path', [306, 60], { size: 13, c: 'yellow', o: one * during(at(1), 0.7, 1) }); } if (two) { g.line([[110, 118], [190, 118]], { c: 'red', w: 2.5, dash: true, o: two, upto: at(2) }); g.text('neither way', [150, 104], { size: 13, c: 'red', o: two * during(at(2), 0.6, 1) }); }
      Object.keys(DIV).forEach((n) => g.node(n, spot[n], { r: 15, c: two && (n === '4' || n === '6') ? 'red' : 'blue', fill: false, size: 14, o: during(at(0), 0, 0.4) }));
      if (flat && !at(6)) g.text(at(5) ? '6 before 3: not allowed' : 'all lines run to the right', [200, 272], { size: 14, c: at(5) ? 'red' : 'green', o: at(5) ? during(at(5), 0.7, 1) : during(flat, 0.8, 1) * (at(4) ? during(at(4), 0.7, 1) : 1) }); if (at(6)) g.text(`row ${at(6) >= 1 ? v.k : Math.min(5, 1 + Math.floor(at(6) * 5))} of 5`, [200, 272], { size: 14, c: 'soft' });
    },
  },
  22.4: {
    title: 'What to take off, what to put on', ...PIX,
    beats: [
      { say: 'A set $A$ in the plane: a disc with only the left half of its edge, and one lone point.' },
      { say: 'Interior: the points with some circle round them whose inside lies all in $A$. The edge has to go, and so has the lone point.' },
      { say: 'Closure: the points where every circle, however small, still catches something of $A$. Now the missing half of the edge belongs to it, too.' },
      { say: 'Boundary: in the closure, but not in the interior. Here that is the whole edge and the lone point.' },
      { say: 'A set is open if it equals its interior, and closed if it equals its closure. $A$ lies between the two and equals neither, so it is neither open nor closed.' },
      { say: 'Without distances, open sets do the job of the circles. Here the boxes are the open sets, and $A = \\{2\\}$. The only open set round 3 meets $A$, so 3 is in the closure. But 1 has $\\{1\\}$, which misses $A$.' },
      { say: 'Move the point and shrink its circle. Is the point in the interior, on the boundary, or outside?' },
    ],
    controls: [{ id: 'x', label: 'place', min: 30, max: 350, step: 2, value: 230 }, { id: 'r', label: 'circle', min: 4, max: 50, step: 1, value: 26 }],
    draw(g, at, v) {
      const C = [150, 140], S = 80, Z = [310, 140];
      const set = (c, k, kind, o = 1) => { const s = S * k, z = [c[0] + (Z[0] - C[0]) * k, c[1]]; g.circle(c, s, { c: 'blue', w: 0, fill: 0.3 * (kind === 'edge' ? 0.15 : 1), o }); if (kind === 'A' || kind === 'half') g.circle(c, s, { c: 'blue', w: 3, from: 90, to: 270, o }); if (kind === 'A') range(0, 9).forEach((i) => g.circle(c, s, { c: 'soft', w: 1.5, from: -88 + 18 * i, to: -78 + 18 * i, o })); if (kind === 'interior') range(0, 19).forEach((i) => g.circle(c, s, { c: 'soft', w: 1.5, from: 18 * i, to: 18 * i + 9, o })); if (kind === 'closure' || kind === 'edge') g.circle(c, s, { c: kind === 'edge' ? 'pink' : 'blue', w: 3.5, o }); if (kind !== 'interior') g.dot(z, { c: kind === 'edge' ? 'pink' : 'blue', r: 5 * Math.max(0.7, k), o }); };
      if (at(6)) {
        const x = tour(at(6), v.x, 150), r = tour(at(6), v.r, 8), p = [x, 140], d = Math.abs(x - C[0]), where = Math.abs(d - S) < 0.01 || Math.abs(x - Z[0]) < 0.01 ? 'on the boundary' : d < S ? 'in the interior' : 'outside', all = d + r <= S, none = d - r >= S && (Math.abs(x - Z[0]) >= r); set(C, 1, 'A');
        g.circle(p, r, { c: all ? 'green' : none ? 'red' : 'yellow', w: 2.5, fill: 0.15 }); g.dot(p, { c: 'ink', r: 4 }); g.text(all ? 'this circle lies inside A' : none ? 'this circle misses A' : 'this circle meets A and what is outside', [200, 252], { size: 14, c: all ? 'green' : none ? 'red' : 'yellow' }); g.text(`the point is ${where}`, [200, 278], { size: 15 }); return;
      }
      if (at(5)) {
        const o = at(5); [[3, 180, 'faint'], [2, 122, 'soft'], [1, 64, 'soft']].forEach(([n, w], i) => g.rect(24, 140 - w / 2, 80 * n, w, { c: 'blue', w: 2, fill: 0.1, o: turn(o, i, 3) })); [1, 2, 3].forEach((n) => { const q = [80 * n - 16, 140], inC = n > 1; g.dot(q, { c: n === 2 ? 'yellow' : inC ? 'green' : 'red', r: 7, o }); g.text(String(n), q, { size: 15, dy: -18, o }); }); g.text('A = {2}', [332, 90], { size: 14, c: 'yellow', o }); g.text('closure\n{2, 3}', [332, 140], { size: 14, c: 'green', o: during(o, 0.6, 0.9) }); g.text('interior\nempty', [332, 194], { size: 14, c: 'soft', o: during(o, 0.7, 1) }); g.text('{1} is open and misses A', [144, 262], { size: 13, c: 'red', o: during(o, 0.6, 0.9) }); return;
      }
      if (at(4)) { const o = at(4); [['interior', 'interior', 62], ['A', 'A', 192], ['closure', 'closure', 322]].forEach(([w, kind, x], i) => { set([mix(150, x, during(o, 0, 0.7)) - 8, 140], mix(1, 0.4, during(o, 0, 0.7)), kind, i === 1 ? 1 : during(o, 0.3, 0.8)); g.text(w, [x, 206], { size: 14, c: 'soft', o: during(o, 0.6, 1) }); }); [127, 257].forEach((x) => g.tex('\\subseteq', [x + 2, 206], { size: 16, o: during(o, 0.8, 1) })); return; }
      const kind = at(3) > 0.5 ? 'edge' : at(2) > 0.5 ? 'closure' : at(1) > 0.5 ? 'interior' : 'A', name = { A: 'the set A', interior: 'interior', closure: 'closure', edge: 'boundary' }[kind]; set(C, 1, kind, during(at(0), 0, 0.6)); g.text(name, [200, 262], { size: 16, c: kind === 'edge' ? 'pink' : 'blue', o: at(0) });
      const ring = (p, r, c, o) => { g.circle(p, r, { c, w: 2.5, fill: 0.12, o }); g.dot(p, { c: 'ink', r: 4, o }); }; if (show(at, 1, 2)) { const t = at(1); ring([mix(150, 200, t), 140], mix(40, 20, t), 'green', show(at, 1, 2)); ring([70, 140], mix(30, 12, t), 'red', show(at, 1, 2)); ring(Z, mix(30, 12, t), 'red', show(at, 1, 2)); }
      if (show(at, 2, 3)) ring([230, 140], mix(44, 10, at(2)), 'green', show(at, 2, 3)); if (at(3)) { const a = 2 * Math.PI * at(3), p = [C[0] + S * Math.cos(a), C[1] - S * Math.sin(a)]; ring(p, 14, 'yellow', 1); }
    },
  },
  22.5: {
    title: 'Three rules for the word “open”', ...PIX,
    beats: [
      { say: 'All eight subsets of $X = \\{1, 2, 3\\}$. We choose which ones to call open. Any choice will do, as long as it keeps three rules.' },
      { say: 'Rule 1: the empty set and the whole of $X$ are open.' },
      { say: 'Rule 2: a union of open sets is open, however many you take. So if $\\{1\\}$ and $\\{3\\}$ are open, then $\\{1, 3\\}$ has to be.' },
      { say: 'Rule 3: the intersection of two open sets is open. If $\\{1, 2\\}$ and $\\{2, 3\\}$ are open, then so is $\\{2\\}$. A family that keeps all three is a topology.' },
      { say: 'Rule 3 covers finitely many sets, not infinitely many. On the line, all the intervals $(-\\frac1n, \\frac1n)$ share only the point 0, and one point has no room round it.' },
      { say: 'Start with two sets, and add what the rules force until nothing new appears. How many did you have to add?' },
    ],
    controls: [{ id: 'p', label: 'one set', min: 0, max: 5, step: 1, value: 3, format: (i) => setName(PICK[i]) }, { id: 'q', label: 'another', min: 0, max: 5, step: 1, value: 5, format: (i) => setName(PICK[i]) }],
    draw(g, at, v) {
      const line = show(at, 4, 5); if (line) { range(1, 9).forEach((n) => { const w = 170 / n, y = 60 + 20 * n, o = line * turn(at(4), n - 1, 9); g.line([[200 - w, y], [200 + w, y]], { c: 'blue', w: 3, o }); [-1, 1].forEach((s) => g.dot([200 + s * w, y], { c: 'blue', r: 3.5, ring: true, o })); }); g.line([[20, 266], [380, 266]], { c: 'soft', w: 2, o: line }); g.dot([200, 266], { c: 'red', r: 6, o: line * during(at(4), 0.6, 1) }); g.line([[200, 66], [200, 258]], { c: 'red', w: 1.5, dash: true, o: line * during(at(4), 0.6, 1) }); g.text('0', [200, 284], { size: 13, o: line }); g.text('shared by all: only 0', [310, 246], { size: 13, c: 'red', o: line * during(at(4), 0.7, 1) }); if (!at(5)) return; }
      const end = at(5) > 0, given = end ? [PICK[v.p], PICK[v.q]] : at(3) ? [3, 6] : at(2) ? [1, 4] : [], F = end ? closed(given) : null, t = end ? at(5) : at(3) || at(2), made = at(3) ? 2 : 5, only = [...(F ?? [])].filter((m) => !given.includes(m)).sort((a, b) => a - b);
      Object.entries(SUBS).forEach(([k, p], i) => { const m = Number(k), isGiven = given.includes(m) ? during(t, 0, 0.25) : 0, forced = end ? (F.has(m) && !given.includes(m) ? turn(t, 1 + only.indexOf(m), only.length + 1) : 0) : m === 0 || m === 7 ? at(1) : (m === made || (at(3) && m === 7)) && given.length ? during(t, 0.6, 0.9) : 0, c = isGiven ? 'blue' : forced > 0.3 ? 'green' : 'soft'; box(g, setName(m), p, { w: 78, t: 32, size: 14, c, fill: 0.08 + 0.35 * Math.max(isGiven, forced), o: turn(at(0), i, 8) }); });
      if (!end && given.length) given.forEach((m) => { const a = SUBS[m], b = SUBS[made]; link(g, a, b, 26, { c: 'pink', w: 2.5, o: during(t, 0.3, 0.6) }); });
      const say = end ? `${only.length} added, ${F.size} open sets in all` : at(3) ? 'intersection' : at(2) ? 'union' : ''; if (say) g.text(say, [200, 280], { size: 15, c: end ? 'green' : 'pink', o: during(t, 0.5, 0.9) }); else if (at(1)) g.text('always open', [200, 280], { size: 15, c: 'green', o: at(1) });
    },
  },
};
