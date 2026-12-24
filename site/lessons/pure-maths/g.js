// Lessons that go with chapters 25 to 27.
import { PIX, clamp, during, mix, range, show, steps, tour, turn } from './lib.js';

/** A region of the plane drawn in strips: inside(x, y) says which points belong. */
const region = (g, inside, o, [x0, x1, y0, y1] = [60, 340, 30, 250]) => { if (!o.fill) return; const s = 2; for (let y = y0; y < y1; y += s) { let from = null; for (let x = x0; x <= x1 + s; x += s) { const on = x <= x1 && inside(x + s / 2, y + s / 2); if (on && from === null) from = x; if (!on && from !== null) { g.rect(from, y, x - from, s, { w: 0, c: 'soft', ...o }); from = null; } } } };
const ring = (c, r) => (x, y) => (x - c[0]) ** 2 + (y - c[1]) ** 2 < r * r;
const CA = [156, 116], CB = [244, 116], CC = [200, 190], RR = 74, inA = ring(CA, RR), inB = ring(CB, RR), inC = ring(CC, RR);

export default {
  25: {
    title: 'Why the square root is a dead end', ...PIX,
    beats: [
      { say: 'Claim: if $n^2$ is even, then $n$ is even. First draft: $n^2 = 2k$, so $n = \\sqrt{2k}$. Here are those roots for $k = 1, 2, 3, \\dots$' },
      { say: 'Most of them aren’t whole numbers, and the formula doesn’t show which ones are. The draft has left the integers, and it’s stuck there.' },
      { say: 'Turn the claim round: if $n$ is odd, then $n^2$ is odd. Now we start from something solid, a square of dots with an odd side.' },
      { say: 'Pair the dots, column by column. One column is left over.' },
      { say: 'Pair the dots in that column, too. One dot has no partner. So $n^2$ is odd.' },
      { say: 'That was only multiplying out: $(2m + 1)^2 = 2(2m^2 + 2m) + 1$. Change $n$. When is a dot left over?' },
    ],
    controls: [{ id: 'n', label: '$n$', min: 1, max: 9, step: 1, value: 7 }],
    draw(g, at, v) {
      const end = at(5) > 0, old = 1 - at(2);
      if (old > 0) { const X = (x) => 30 + 58 * x; g.line([[X(0), 150], [X(6.2), 150]], { c: 'soft', w: 1.5, o: old }); range(0, 6).forEach((i) => { g.line([[X(i), 144], [X(i), 156]], { c: 'soft', w: 1.5, o: old }); g.text(String(i), [X(i), 172], { size: 13, c: 'soft', o: old }); }); range(1, 18).forEach((k) => { const x = Math.sqrt(2 * k), whole = Number.isInteger(x), o = turn(at(0), k - 1, 18), late = at(1); g.dot([X(x), 150 - 40 * (1 - o)], { c: late > 0 ? (whole ? 'green' : 'red') : 'blue', r: whole ? 5 + 2 * late : 4, o: o * old }); if (whole) g.text(`k = ${k}`, [X(x), 122], { size: 13, c: 'green', o: late * old }); }); g.tex('\\sqrt{2k}', [200, 80], { size: 22, c: 'blue', o: at(0) * old }); return; }
      const n = end ? steps(at(5), [4, 5, 6], v.n) : 7, s = Math.min(30, 230 / n), O = [200 - ((n - 1) * s) / 2, 140 - ((n - 1) * s) / 2], p = (i, j) => [O[0] + i * s, O[1] + j * s], half = Math.floor(n / 2), a = end ? 1 : at(3), b = end ? 1 : at(4);
      range(0, half - 1).forEach((c) => range(0, n - 1).forEach((j) => { const t = turn(a, c * n + j, half * n); if (t) g.line([p(2 * c, j), p(2 * c + 1, j)], { c: 'blue', w: 7, o: 0.7, upto: t }); })); if (n % 2) range(0, half - 1).forEach((j) => { const t = turn(b, j, half); if (t) g.line([p(n - 1, 2 * j), p(n - 1, 2 * j + 1)], { c: 'yellow', w: 7, o: 0.7, upto: t }); });
      range(0, n - 1).forEach((i) => range(0, n - 1).forEach((j) => { const last = n % 2 && i === n - 1 && j === n - 1, q = last ? b : 0; g.dot(p(i, j), { c: q > 0.9 ? 'red' : 'ink', r: Math.min(6, s / 4) + 3 * q }); })); g.text(n % 2 ? `${n * n} = 2 × ${(n * n - 1) / 2} + 1` : `${n * n} = 2 × ${(n * n) / 2}`, [200, 280], { size: 16, c: n % 2 ? 'red' : 'green', o: b });
    },
  },
  25.1: {
    title: 'The case the draft forgot', ...PIX,
    beats: [
      { say: 'Claim: $A \\cap (B \\cup C) \\subseteq (A \\cap B) \\cup C$. Take any point $x$ of the left side. It may be anywhere in the blue region.' },
      { say: 'The draft says: so $x \\in A$ and $x \\in B$. For this $x$ that’s true.' },
      { say: 'But $x$ was any point. Here it is still in the blue region, and not in $B$. For this one the draft proved nothing.' },
      { say: 'The word “or” makes two cases. Together they cover the whole region. They may overlap, but they may not leave a hole.' },
      { say: 'If $x \\in B$, then $x \\in A \\cap B$. If $x \\in C$, it is in $C$. So $x$ arrives in the right side either way.' },
      { say: 'Move $x$ about. Can you find a point in the left side and outside the right side? The proof says that you can’t.' },
    ],
    controls: [{ id: 'x', label: 'across', min: 70, max: 330, step: 2, value: 150 }, { id: 'y', label: 'down', min: 44, max: 262, step: 2, value: 170 }],
    draw(g, at, v) {
      const end = at(5) > 0, left = (x, y) => inA(x, y) && (inB(x, y) || inC(x, y)), right = (x, y) => (inA(x, y) && inB(x, y)) || inC(x, y), box = [78, 324, 40, 268], c = at(3), d = at(4);
      region(g, right, { c: 'green', fill: 0.16 * d }, box); region(g, left, { c: 'blue', fill: 0.4 * at(0) * (1 - 0.75 * c) }, box); if (c) { region(g, (x, y) => inA(x, y) && inB(x, y), { c: 'yellow', fill: 0.34 * during(c, 0, 0.5) }, box); region(g, (x, y) => inA(x, y) && inC(x, y), { c: 'pink', fill: 0.34 * during(c, 0.5, 1) }, box); }
      [[CA, 'A', [68, 74]], [CB, 'B', [332, 74]], [CC, 'C', [286, 226]]].forEach(([p, s, q]) => { g.circle(p, RR, { c: 'soft', w: 2 }); const near = Math.hypot(q[0] - (end || d ? v.x : 0), q[1] - (end || d ? v.y : 0)) < 24; g.tex(s, near ? [q[0] + (s === 'A' ? -26 : 26), q[1]] : q, { size: 17, c: 'soft' }); });
      const path = [[200, 96], [150, 172], [212, 134]], q = end ? [tour(at(5), v.x, 250), tour(at(5), v.y, 110)] : at(4) > 0 ? mix(path[2], path[1], at(4)) : at(3) > 0 ? mix(path[1], path[2], at(3)) : at(2) > 0 ? mix(path[0], path[1], at(2)) : at(1) > 0 ? mix([206, 120], path[0], at(1)) : mix([150, 180], [206, 120], at(0)), L = left(...q), T = right(...q), B = inB(...q);
      g.dot(q, { c: 'ink', r: 6 }); const hits = [[68, 74], [332, 74], [286, 226]].some((l) => Math.hypot(l[0] - q[0] - 13, l[1] - q[1] + 11) < 20); g.tex('x', [q[0] + (hits ? -13 : 13), q[1] - 11], { size: 16 }); const w = end || d ? [L ? 'in the left side' : 'not in the left side', T ? 'in the right side' : 'not in the right side'] : null; if (w) { g.text(w[0], [100, 284], { size: 13, c: 'blue' }); g.text(w[1], [300, 284], { size: 13, c: 'green' }); } else g.text(B ? 'in A and in B' : 'in A, not in B', [200, 284], { size: 14, c: B ? 'green' : 'red', o: at(1) * (1 - c) });
    },
  },
  26: {
    title: 'Start where the arrows start', ...PIX,
    beats: [
      { say: 'Claim: if $5n + 3$ is even, then $n$ is odd. Each arrow goes from $n$, below, to $5n + 3$, above. Blue is even, yellow is odd.' },
      { say: 'Direct proof: start at an even number above and find $n$. That goes against the arrows, and most numbers above have no arrow at all.' },
      { say: 'Contrapositive: start at an even $n$ below and go along the arrow. $5 \\cdot 2k + 3 = 2(5k + 1) + 1$, an odd number.' },
      { say: 'Both proofs say the same thing: no arrow goes from blue to blue. One of them just follows the arrows.' },
      { say: 'Contradiction: suppose there were a blue-to-blue arrow. Then $10k + 3$ would be even, and it isn’t. Here this adds nothing to the contrapositive.' },
      { say: 'So look at what you’d have to work with before you choose. Change the constant $b$ in $5n + b$. When does the claim fail?' },
    ],
    controls: [{ id: 'b', label: '$b$', min: 0, max: 7, step: 1, value: 3 }],
    draw(g, at, v) {
      const end = at(5) > 0, b = end ? steps(at(5), [4, 5, 2], v.b) : 3, N = range(-3, 3), lo = 214, hi = 74, xn = (n) => 200 + 50 * n, xv = (y) => 200 + 9.6 * (y - 3), col = (n) => (n % 2 === 0 ? 'blue' : 'yellow'), V = range(-15, 21); g.tex('n', [24, lo], { size: 16, c: 'soft' }); g.tex(`5n + ${b}`, [200, 24], { size: 16, c: 'soft' });
      const w = at(1), c = at(2), both = at(3); V.forEach((y) => { const hit = N.some((n) => 5 * n + b === y), q = show(at, 1, 2) && y % 2 === 0; g.dot([xv(y), hi], { c: col(y), r: hit ? 5.5 : 3.2, ring: q && !hit, o: hit ? 1 : 0.55 }); });
      N.forEach((n, i) => { const y = 5 * n + b, o = turn(at(0), i, 7), even = n % 2 === 0, bad = even && y % 2 === 0, dim = show(at, 1, 2) ? 0.35 : c && !both && !even ? 0.25 : 1; g.dot([xn(n), lo], { c: col(n), r: 6.5 }); g.text(String(n).replace('-', '−'), [xn(n), lo + 20], { size: 13, c: 'soft' }); const A = [xn(n), lo - 10], B = [xv(y), hi + 10]; g.arrow(A, B, { c: bad ? 'red' : even && c ? 'green' : 'soft', w: bad || (even && c) ? 3 : 2, upto: o, o: dim * o }); if (even && c && !both) { const t = during(c, 0, 0.9); g.dot(mix(A, B, t), { c: 'ink', r: 5 }); } });
      const s = show(at, 1, 2); if (s) { const y = [4, 6, 10, 12, 14][Math.min(4, Math.floor(w * 5))], hit = N.find((n) => 5 * n + b === y); g.circle([xv(y), hi], 10, { c: 'ink', w: 2.5, o: s }); g.text(hit === undefined ? `${y}: no arrow` : `${y}: back to n = ${hit}`, [200, 268], { size: 15, c: hit === undefined ? 'red' : 'green', o: s }); }
      const k = show(at, 4, 5); if (k) { g.line([[xn(0), lo - 10], [xv(8), hi + 10]], { c: 'red', w: 3, dash: true, upto: at(4), o: k }); g.text('10k + 3 even? No.', [200, 268], { size: 15, c: 'red', o: k }); } const wrong = b % 2 === 0; if (both && !k) g.text(wrong ? 'blue goes to blue: the claim fails' : 'no arrow from blue to blue', [200, 268], { size: 15, c: wrong ? 'red' : 'green', o: both });
    },
  },
  26.1: {
    title: '“Not” walks through a formula', ...PIX,
    beats: [
      { say: 'A statement with three quantifiers. We want its negation, so we put “not”, the sign $\\lnot$, in front of all of it.' },
      { say: 'Not every $\\varepsilon$ works: so some $\\varepsilon$ fails. When $\\lnot$ passes $\\forall \\varepsilon$, it leaves $\\exists \\varepsilon$ behind.' },
      { say: 'For that $\\varepsilon$ there is no good $\\delta$: so every $\\delta$ fails. Passing $\\exists \\delta$ leaves $\\forall \\delta$.' },
      { say: 'And $\\forall x$ turns into $\\exists x$. The order of the letters never changes.' },
      { say: 'What’s left is not $(A \\Rightarrow B)$. An “if” is false in just one way: $A$ holds and $B$ doesn’t. The red region shows it.' },
      { say: 'Move “not” yourself. At every stop, the whole line says the same thing.' },
    ],
    controls: [{ id: 'p', label: 'signs passed', min: 0, max: 4, step: 1, value: 4 }],
    draw(g, at, v) {
      const p = at(5) > 0 ? tour(at(5), v.p, 0) : at(1) + at(2) + at(3) + at(4), Q = [['\\forall', '\\exists', '\\varepsilon'], ['\\exists', '\\forall', '\\delta'], ['\\forall', '\\exists', 'x']], X = [84, 163, 242], y = 70, HU = { '\\forall': 'blue', '\\exists': 'yellow' };
      Q.forEach(([a, b, l], i) => { const t = clamp(p - i, 0, 1), s = t > 0.5 ? b : a, lift = Math.sin(Math.PI * t) * 12; g.rect(X[i] - 23, y - 20, 46, 40, { c: HU[s], w: 1.8, fill: 0.14 }); g.tex(`${s} ${l}`, [X[i], y - (t > 0.02 && t < 0.98 ? lift * 0.4 : 0)], { size: 19, c: 'ink' }); });
      const done = p > 3.5, nx = p <= 3 ? mix(44.5, 281.5, p / 3) : 281.5, hop = Math.sin(Math.PI * (p % 1)) * (p < 3 ? 40 : 0); if (!done) { g.dot([nx, y - hop], { c: 'back', r: 13, o: at(0) }); g.circle([nx, y - hop], 13, { c: 'red', w: 2.5, o: at(0) }); g.tex('\\lnot', [nx, y - hop], { size: 18, c: 'red', o: at(0) }); } g.tex(done ? '(A \\land \\lnot B)' : '(A \\Rightarrow B)', [345, y], { size: 19, c: done ? 'red' : 'ink' });
      const o = at(4) * (at(5) > 0 ? clamp(p - 3, 0, 1) : 1); if (o) { const a = [168, 196], b = [232, 196], r = 62; region(g, (x, z) => ring(a, r)(x, z) && !ring(b, r)(x, z), { c: 'red', fill: 0.45 * o }, [100, 300, 128, 266]); g.circle(a, r, { c: 'soft', w: 2, o }); g.circle(b, r, { c: 'soft', w: 2, o }); g.tex('A', [94, 156], { size: 17, c: 'soft', o }); g.tex('B', [306, 156], { size: 17, c: 'soft', o }); }
      const say = ['not all of it', 'some ε, for which not ...', 'some ε, for every δ not ...', 'some ε, for every δ some x, with not ...', 'some ε, for every δ some x with A and not B'][Math.round(p)]; g.text(say, [200, 286], { size: 14, c: 'soft', o: at(0) });
    },
  },
  27: {
    title: 'Truth climbs a tree', ...PIX,
    beats: [
      { say: 'The formula $P \\land \\lnot Q \\Rightarrow R$ as a tree. The arrow is done last, so it sits on top: it governs the whole.' },
      { say: 'Give the letters truth values: $P$ true, $Q$ false, $R$ false.' },
      { say: 'Values climb. $\\lnot Q$ is true, so $P \\land \\lnot Q$ is true.' },
      { say: 'At the top stands true $\\Rightarrow$ false. That’s the one case where an arrow is false.' },
      { say: 'Now let $P$ be false. Then the “and” is false and the top is true, whatever $Q$ and $R$ are. Two branches needn’t be looked at.' },
      { say: 'That is why a proof of an “if” begins with “Assume the first part”: otherwise there’s nothing to do. Try all eight cases. How many make the top false?' },
    ],
    controls: ['P', 'Q', 'R'].map((id, i) => ({ id, label: `$${id}$`, min: 0, max: 1, step: 1, value: [1, 0, 0][i], format: (x) => (x ? 'true' : 'false') })),
    draw(g, at, v) {
      const end = at(5) > 0, s = end && at(5) < 1 ? Math.min(7, Math.floor(at(5) * 8)) : -1, cut = at(4) > 0.15 && !end, [P, Q, R] = s >= 0 ? [4, 2, 1].map((b) => Boolean(s & b)) : end ? [v.P, v.Q, v.R].map(Boolean) : [!cut, false, false], nq = !Q, and = P && nq, top = !and || R;
      const N = { top: [200, 50, '\\Rightarrow', top, 3], and: [130, 118, '\\land', and, 2], not: [188, 186, '\\lnot', nq, 1.5], P: [72, 186, 'P', P, 1], Q: [188, 250, 'Q', Q, 1], R: [284, 118, 'R', R, 1] }, know = { P: during(at(1), 0, 0.3), Q: during(at(1), 0.35, 0.65), R: during(at(1), 0.7, 1), not: during(at(2), 0, 0.5), and: during(at(2), 0.5, 1), top: at(3) };
      const dim = (k) => ((cut && 'QRnot'.includes(k) && k !== 'top') ? 0.25 : 1); [['top', 'and'], ['top', 'R'], ['and', 'P'], ['and', 'not'], ['not', 'Q']].forEach(([a, b], i) => { const o = turn(at(0), i, 5), A = N[a], B = N[b], d = Math.hypot(B[0] - A[0], B[1] - A[1]), e = 19 / d; const val = B[3], t = know[b]; g.line([mix(A, B, e).slice(0, 2), mix(A, B, 1 - e).slice(0, 2)].map((q) => [q[0], q[1]]), { c: t > 0.5 ? (val ? 'green' : 'red') : 'soft', w: t > 0.5 ? 3 : 1.8, upto: o, o: dim(b) }); });
      Object.entries(N).forEach(([k, [x, y, t, val]], i) => { const o = turn(at(0), i, 6), on = know[k] > 0.02, c = on ? (val ? 'green' : 'red') : 'soft'; g.rect(x - 18, y - 16, 36, 32, { c: 'soft', w: 2, fill: 0.08, o: o * dim(k) * (1 - know[k]) }); g.rect(x - 18, y - 16, 36, 32, { c, w: 2, fill: 0.22, o: know[k] * dim(k) }); g.tex(t, [x, y], { size: 17, o: o * dim(k) }); if (on) g.text(val ? 'true' : 'false', [x + (k === 'P' || k === 'and' ? -36 : 37), y], { size: 12.5, c, o: dim(k) * know[k] }); });
      if (cut) g.text('settled by P alone', [310, 240], { size: 14, c: 'yellow', o: at(4) });
    },
  },
  27.1: {
    title: '“If” as one region inside another', ...PIX,
    beats: [
      { say: 'All people. In the inner circle $P$: they live in Kyoto. In the outer circle $Q$: they live in Japan. “If $P$, then $Q$” says that $P$ lies inside $Q$.' },
      { say: '$P$ is sufficient for $Q$: whoever is in the inner circle is in the outer one, with no need to ask more.' },
      { say: '$Q$ is necessary for $P$: from outside $Q$ you can’t be in $P$. So we also say: $P$ only if $Q$.' },
      { say: 'It isn’t the other way round. This person is in $Q$ and not in $P$. So being in $Q$ isn’t enough.' },
      { say: 'Let the inner circle shrink to nothing. It still lies inside $Q$. So “if $P$, then $Q$” is true, with nothing to check.' },
      { say: 'Move $P$. As soon as part of it leaves $Q$, a point there breaks the “if”. Can an empty $P$ ever break it?' },
    ],
    controls: [{ id: 'x', label: 'move $P$', min: 0, max: 150, step: 2, value: 70 }, { id: 'r', label: 'size of $P$', min: 0, max: 50, step: 2, value: 40 }],
    draw(g, at, v) {
      const end = at(5) > 0, r = end ? v.r : at(4) > 0 ? 42 * (1 - during(at(4), 0, 0.9)) : 42, x = end ? tour(at(5), v.x, 150) : 0, C = [170, 148], P = [170 - 26 + x, 162], R = 100, out = Math.hypot(P[0] - C[0], P[1] - C[1]) + r > R + 1 && r > 0; g.rect(14, 18, 372, 244, { c: 'soft', w: 1.5, fill: 0.02 });
      g.circle(C, R, { c: 'blue', w: 2.5, fill: 0.1 }); g.tex('Q', [92, 64], { size: 18, c: 'blue' }); if (out) region(g, (a, b) => ring(P, r)(a, b) && !ring(C, R)(a, b), { c: 'red', fill: 0.5 }, [14, 386, 18, 262]); if (r > 0.5) g.circle(P, r, { c: 'yellow', w: 2.5, fill: 0.15 }); g.tex('P', [P[0], P[1] + Math.max(r, 4) + 14 > 246 ? 246 : P[1] + r + 14], { size: 18, c: 'yellow', o: r > 0.5 ? 1 : 0.4 });
      const a = show(at, 1, 2), b = show(at, 2, 3), c = show(at, 3, 4); if (a) { const q = [P[0] + 24 * Math.cos(5 * at(1)), P[1] + 24 * Math.sin(5 * at(1))]; g.dot(q, { c: 'ink', r: 6, o: a }); g.text('in P, so in Q', [318, 60], { size: 14, c: 'green', o: a }); } if (b) { g.dot([mix(330, 300, at(2)), mix(220, 90, at(2))], { c: 'ink', r: 6, o: b }); g.text('not in Q, so not in P', [308, 44], { size: 14, c: 'green', o: b }); } if (c) { g.dot(mix([144, 160], [226, 112], at(3)), { c: 'ink', r: 6, o: c }); g.text('in Q, not in P', [318, 60], { size: 14, c: 'red', o: c * during(at(3), 0.6, 1) }); }
      const s = out ? 'the “if” is false: the red part breaks it' : r < 0.5 ? 'true, with nothing to check' : 'if P, then Q: true'; g.text(s, [200, 282], { size: 14, c: out ? 'red' : 'green', o: at(0) });
    },
  },
};
