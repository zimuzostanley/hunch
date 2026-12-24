// Lessons that go with chapters 31 to 35.
import { PIX, box, clamp, during, fix, int, link, mix, plate, polar, range, show, steps, tour, turn } from './lib.js';

const NAME = (m) => (m ? `{${[1, 2, 3].filter((i) => m & (1 << (i - 1))).join(', ')}}` : '∅'), CUBE = { 0: [200, 258], 1: [92, 186], 2: [200, 186], 4: [308, 186], 6: [308, 106], 5: [200, 106], 3: [92, 106], 7: [200, 34] };
const bitsOf = (m) => [1, 2, 4].filter((b) => m & b).length;
/** A tree of n joints whose shape is fixed by n: [x, depth, parent, isLeaf], drawn from the root down. */
const grown = (n) => { const T = { kids: null }; for (let i = 0; i < n; i++) { const leaves = []; (function go(t, d) { if (t.kids) t.kids.forEach((k) => go(k, d + 1)); else leaves.push([d, t]); })(T, 0); leaves.sort((a, b) => a[0] - b[0]); leaves[(i * 2) % Math.min(leaves.length, i % 3 ? 2 : leaves.length)][1].kids = [{ kids: null }, { kids: null }]; } return T; };
const spread = (T, x0, x1, y0, dy) => { const out = []; let k = 0; const count = (t) => (t.kids ? t.kids.reduce((s, c) => s + count(c), 0) : 1), n = count(T); (function go(t, d, up) { const me = { d, leaf: !t.kids, up }; out.push(me); if (!t.kids) me.x = mix(x0, x1, (k++ + 0.5) / n); else { const c = t.kids.map((s) => go(s, d + 1, me)); me.x = c.reduce((s, q) => s + q.x, 0) / c.length; } me.y = y0 + dy * d; return me; })(T, 0, null); return out; };
const tree = (g, N, { o = 1, upto = 1, c = 'soft', r = 7 } = {}) => { const D = Math.max(...N.map((q) => q.d)) + 1, on = (q) => o * during(upto, q.d / (D + 1), (q.d + 1) / (D + 1)); N.forEach((q) => q.up && g.line([[q.up.x, q.up.y], [q.x, q.y]], { c, w: 2, o: on(q) })); N.forEach((q) => (q.leaf ? g.dot([q.x, q.y], { c: 'green', r, o: on(q) }) : (g.dot([q.x, q.y], { c: 'back', r: r + 1, o: on(q) }), g.dot([q.x, q.y], { c: 'blue', r, ring: true, w: 2.5, o: on(q) })))); };
/** A surface over the unit square, painted from back to front: F(u, v) gives [x, y, z], z towards us. */
const sheet = (g, F, { nu = 24, nv = 10, o = 1, at = [200, 150], k = 1 } = {}) => { const cells = []; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const Q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]].map(([a, b]) => F(a / nu, b / nv)); cells.push([Q.reduce((s, q) => s + q[2], 0), Q, j / nv]); } cells.sort((a, b) => a[0] - b[0]); const put = (q) => [at[0] + k * q[0], at[1] - k * q[1]]; for (const [z, Q, v] of cells) { g.poly(Q.map(put), { c: 'back', fill: 1, w: 0, o }); g.poly(Q.map(put), { c: v < 0.5 ? 'blue' : 'yellow', fill: 0.2 + 0.2 * clamp(0.5 + z / 480), w: 0.8, o }); } return (u, v) => put(F(u, v)); };
const tilt = ([x, y, z], a) => [x, y * Math.cos(a) - z * Math.sin(a), y * Math.sin(a) + z * Math.cos(a)];
/** A strip of length L and width w, bent so that it covers the part b of a full turn, with h half-twists. */
const strip = (L, w, b, h, a) => (u, v) => { const th = 2 * Math.PI * b * (u - 0.5), R = b > 0.001 ? L / (2 * Math.PI * b) : 1e6, tw = Math.PI * h * u, s = w * (v - 0.5), rr = s * Math.sin(tw), flat = b <= 0.001, x = flat ? L * (u - 0.5) : (R - rr) * Math.sin(th), z = flat ? -rr : (R - rr) * Math.cos(th) - R; return tilt([x, s * Math.cos(tw), z + (flat ? 0 : Math.min(R, L / (2 * Math.PI)) * b)], a); };

export default {
  31.1: {
    title: 'Turn the sets upside down', ...PIX,
    beats: [
      { say: 'All eight subsets of $\\{1, 2, 3\\}$. Going up along a line adds one element. So $A \\subseteq B$ means that you can climb from $A$ to $B$.' },
      { say: 'Take $A = \\{1, 2\\}$ and $B = \\{2, 3\\}$. These sets lie below both. The highest of them is $\\{2\\}$, and that is $A \\cap B$: the largest set inside both.' },
      { say: 'Now look upwards. The lowest set above both is $A \\cup B$, the smallest one that contains both. So $\\cap$ and $\\cup$ can be found from the lines alone.' },
      { say: 'Swap every set for its complement: put each one where the opposite one was. The whole picture makes half a turn.' },
      { say: 'Look at one line. $\\{1\\}$ was below $\\{1, 2\\}$, and now it is above it. So complements turn every inclusion round: $A \\subseteq B$ becomes $B^c \\subseteq A^c$.' },
      { say: '“Lowest above both” has become “highest below both”. So the complement of $A \\cup B$ is $A^c \\cap B^c$. That is De Morgan’s law, read off a turned picture.' },
      { say: 'So every law about sets has a twin. Swap $\\cup$ with $\\cap$ and $\\emptyset$ with the whole set: $A \\cup (A \\cap B) = A$ turns into $A \\cap (A \\cup B) = A$. One proof is enough for both.' },
      { say: 'Choose two sets. Green is the highest set below both, pink is the lowest above both. When is one of them $A$ itself?' },
    ],
    controls: [{ id: 'a', label: '$A$', min: 0, max: 7, step: 1, value: 1, format: NAME }, { id: 'b', label: '$B$', min: 0, max: 7, step: 1, value: 6, format: NAME }],
    draw(g, at, v) {
      const end = at(7) > 0, A = end ? steps(at(7), [3, 5, v.a], v.a) : 3, B = end ? v.b : 6, back = at(6), t = 180 * at(3) * (1 - back), P = (m) => { const p = CUBE[m], d = [p[0] - 200, p[1] - 146], c = Math.cos((t * Math.PI) / 180), s = Math.sin((t * Math.PI) / 180); return [200 + d[0] * c - d[1] * s, 146 + d[0] * s + d[1] * c]; };
      const turned = t > 90, meet = A & B, join = A | B, m1 = end ? 1 : at(1), j1 = end ? 1 : at(2);
      for (const m of range(0, 7)) for (const b of [1, 2, 4]) if (!(m & b)) { const below = m1 && !end && !j1 && ((m | b) & meet) === (m | b); g.line([P(m), P(m | b)], { c: below ? 'green' : 'soft', w: below ? 3 : 1.5, o: turn(at(0), bitsOf(m), 3), upto: turn(at(0), bitsOf(m), 3) }); }
      for (const m of range(0, 7)) { const isM = m === meet && m1, isJ = m === join && j1, isA = m === A && (end || at(1)), isB = m === B && (end || at(1)), under = !end && m1 && !j1 && (m & meet) === m, c = isM && isJ ? 'green' : isM ? 'green' : isJ ? 'pink' : isA ? 'blue' : isB ? 'yellow' : under ? 'green' : 'soft', o = turn(at(0), bitsOf(m), 4), q = P(m); g.rect(q[0] - 34, q[1] - 14, 68, 28, { c: 'back', w: 0, fill: 1, o }); g.rect(q[0] - 34, q[1] - 14, 68, 28, { c, w: isM || isJ || isA || isB ? 2.8 : 1.5, fill: isM || isJ ? 0.3 * Math.max(isM ? m1 : 0, isJ ? j1 : 0) : 0.1, o }); g.text(NAME(m), q, { size: 13, o }); }
      const side = (s, m, c, o, dx) => { const q = P(m); g.tex(s, [q[0] + dx, q[1] - 26], { size: 15, c, o }); };
      if (!end) { const la = turned ? 'A' : 'A', lo = at(1) * (t === 0 || t === 180 ? 1 : 0.4) * (1 - at(6)); side(la, A, 'blue', lo, turned ? 24 : -24); side('B', B, 'yellow', lo, turned ? -24 : 24); }
      const word = end ? `${NAME(A)} ∩ ${NAME(B)} = ${NAME(meet)},   ${NAME(A)} ∪ ${NAME(B)} = ${NAME(join)}` : null; if (word) g.text(word, [200, 290], { size: 13 });
      const one = show(at, 4, 5); if (one) { g.line([P(1), P(3)].map((p, i, q) => mix(p, q[1 - i], 0.22)), { c: 'pink', w: 6, o: one, upto: during(at(4), 0, 0.5) }); g.text('{1} is above {1, 2} now', [200, 290], { size: 13, c: 'pink', o: one * during(at(4), 0.5, 1) }); }
      const z = at(5) * (1 - at(6)); if (z) { g.arrow([mix(P(3)[0], P(7)[0], 0.3), mix(P(3)[1], P(7)[1], 0.3)], [mix(P(3)[0], P(7)[0], 0.72), mix(P(3)[1], P(7)[1], 0.72)], { c: 'pink', w: 3, upto: during(at(5), 0, 0.5), o: z }); g.arrow([mix(P(6)[0], P(7)[0], 0.3), mix(P(6)[1], P(7)[1], 0.3)], [mix(P(6)[0], P(7)[0], 0.72), mix(P(6)[1], P(7)[1], 0.72)], { c: 'pink', w: 3, upto: during(at(5), 0, 0.5), o: z }); g.text('the union is now the highest set below both', [200, 290], { size: 13, c: 'pink', o: z * during(at(5), 0.5, 1) }); }
      const w = show(at, 6, 7); if (w) { g.tex('A \\cup (A \\cap B) = A', [90, 288], { size: 14, c: 'pink', o: w * during(at(6), 0.3, 0.6) }); g.tex('A \\cap (A \\cup B) = A', [310, 288], { size: 14, c: 'green', o: w * during(at(6), 0.7, 1) }); }
    },
  },
  32.1: {
    title: 'A map in three stages', ...PIX,
    beats: [
      { say: 'A map $f$ from six points to five. Some values are taken several times, and some never.' },
      { say: 'Put points with the same value into one bag. The bags are the classes of the relation “$f$ can’t tell them apart”.' },
      { say: 'Stage one sends each point to its bag. Nothing is left out: this map is surjective.' },
      { say: 'Stage two sends each bag to its value. Different bags have different values, and every value in the image has a bag. This stage is a bijection.' },
      { say: 'Stage three puts the image into the target. Nothing is merged: this map is injective. The points of the target without an arrow are what $f$ misses.' },
      { say: 'So every map is a surjection, then a bijection, then an injection. For homomorphisms the bag of the identity is the kernel, and the middle stage is the first isomorphism theorem.' },
      { say: 'Move the last arrow. When does a new bag open, and when does the image shrink?' },
    ],
    controls: [{ id: 'l', label: 'value of $6$', min: 1, max: 5, step: 1, value: 4 }],
    draw(g, at, v) {
      const end = at(6) > 0, last = end ? steps(at(6), [2, 3, 5, v.l], v.l) : 4, F = [1, 1, 2, 4, 4, last], vals = [...new Set(F)].sort(), three = end ? 1 : at(2), X = 40, Y = (j) => [360, 36 + 48 * (j - 1)], bagY = (j) => { const i = vals.indexOf(j); return 60 + (170 * (i + 0.5)) / vals.length; };
      const order = [0, 1, 2, 3, 4, 5].sort((a, b) => F[a] - F[b] || a - b), py = (i) => mix(30 + 40 * i, 30 + 40 * order.indexOf(i), end ? 1 : at(1)), col = (j) => ({ 1: 'blue', 2: 'yellow', 3: 'red', 4: 'pink', 5: 'green' })[j], bag = end ? 1 : at(1);
      F.forEach((j, i) => { const p = [X, py(i)], c = bag > 0.5 ? col(j) : 'soft'; if (three < 1) link(g, p, Y(j), 12, { c, upto: turn(at(0), i, 6), o: turn(at(0), i, 6) * (1 - three) }); if (three) link(g, p, [150, bagY(j)], 16, { c, upto: during(three, 0, 0.7), o: three }); });
      vals.forEach((j) => { const mine = order.filter((i) => F[i] === j), a = py(mine[0]), b = py(mine.at(-1)); if (bag) g.rect(X - 14, a - 15, 28, b - a + 30, { c: col(j), w: 2, fill: 0.14, o: bag }); const s = three, m = end ? 1 : at(3), z = end ? 1 : at(4); if (s) { g.rect(150 - 13, bagY(j) - 11, 26, 22, { c: 'back', w: 0, fill: 1, o: s }); g.rect(150 - 13, bagY(j) - 11, 26, 22, { c: col(j), w: 2.5, fill: 0.3, o: s }); } if (m) { link(g, [163, bagY(j)], [256, bagY(j)], 8, { c: 'green', w: 3, upto: during(m, 0, 0.6), o: m }); g.dot([256, bagY(j)], { c: col(j), r: 7, o: during(m, 0.4, 0.8) }); } if (z) link(g, [256, bagY(j)], Y(j), 11, { c: col(j), upto: z, o: z }); });
      F.forEach((j, i) => { g.dot([X, py(i)], { c: bag > 0.5 ? col(j) : 'soft', r: 7 }); g.text(String(i + 1), [X - 24, py(i)], { size: 13, c: 'soft' }); });
      range(1, 5).forEach((j) => { const hit = F.includes(j); g.dot(Y(j), { c: hit && bag > 0.5 ? col(j) : 'soft', r: 7, ring: !hit, w: 2 }); g.text(String(j), [382, Y(j)[1]], { size: 13, c: 'soft' }); });
      const cap = (s, x, o) => g.text(s, [x, 262], { size: 13, c: 'soft', o }); cap('onto', 95, end ? 1 : at(2)); cap('one to one and onto', 210, end ? 1 : at(3)); cap('one to one', 325, end ? 1 : at(4)); const q = show(at, 5, 6); if (q) { const t = during(at(5), 0, 0.9), i = Math.min(2, Math.floor(t * 3)), u = t * 3 - i, R = [[X, py(3)], [150, bagY(4)], [256, bagY(4)], Y(4)]; g.dot(t >= 1 ? R[3] : mix(R[i], R[i + 1], u), { c: 'ink', r: 6, o: q }); }
      g.text(`${vals.length} bags, ${vals.length} values in the image`, [200, 286], { size: 14, o: end ? 1 : show(at, 5, 6) });
    },
  },
  32.2: {
    title: 'A bijection that tears on the way back', ...PIX,
    beats: [
      { say: 'The interval $[0, 1)$: its left end belongs to it, its right end doesn’t. Wrap it once round a circle. The start and the open end meet.' },
      { say: 'Every point of the circle is hit exactly once. So this is a bijection. And it’s continuous: neighbours on the interval stay neighbours on the circle.' },
      { say: 'Now go back. These two points on the circle are close together, one on each side of the seam. On the interval they land at opposite ends.' },
      { say: 'So the way back is not continuous: it tears the circle open. For the same shape, both directions must be continuous. A bijection is not enough.' },
      { say: 'In algebra this can’t happen. If a homomorphism is a bijection, then its inverse respects the operation by itself. So “isomorphism” has to be defined afresh for each kind of structure.' },
      { say: 'Move the point round the circle and watch its partner on the interval. Where does it jump?' },
    ],
    controls: [{ id: 'd', label: 'place on the circle', min: -90, max: 90, step: 2, value: -20, format: (x) => `${int(x)}°` }],
    draw(g, at, v) {
      const end = at(5) > 0, C = [200, 112], R = 62, L = 2 * Math.PI * R, wrap = at(0), X = (t) => 200 + (t - 0.5) * 300, y = 252, on = (t, b) => { const th = 2 * Math.PI * b * (t - 0.5), r = b > 0.01 ? L / (2 * Math.PI * b) : 0; return b > 0.01 ? [C[0] + r * Math.sin(th), C[1] - R + r - r * Math.cos(th) + 0 * (1 - b)] : [C[0] + L * (t - 0.5), C[1] - R]; }, flip = (p) => [p[0], 2 * C[1] - p[1]];
      const pt = (t, b) => flip(on(t, b)); g.line(range(0, 80).map((i) => pt(i / 80, wrap)), { c: 'blue', w: 4 }); g.dot(pt(0, wrap), { c: 'blue', r: 6 }); if (wrap < 0.97) { g.dot(pt(1, wrap), { c: 'back', r: 5 }); g.dot(pt(1, wrap), { c: 'blue', r: 5, ring: true, w: 2 }); }
      const low = at(1); g.line([[X(0), y], [X(1), y]], { c: 'blue', w: 4, o: low }); g.dot([X(0), y], { c: 'blue', r: 6, o: low }); g.dot([X(1), y], { c: 'back', r: 6, o: low }); g.dot([X(1), y], { c: 'blue', r: 6, ring: true, w: 2, o: low }); g.text('0', [X(0), y + 22], { size: 13, c: 'soft', o: low }); g.text('1', [X(1), y + 22], { size: 13, c: 'soft', o: low });
      const pair = (t, c, o) => { if (o <= 0) return; const p = pt(t, 1); g.line([p, [X(t), y]], { c, w: 1.5, dash: true, o: 0.6 * o }); g.dot(p, { c, r: 7, o }); g.dot([X(t), y], { c, r: 7, o }); };
      const one = show(at, 1, 2); if (one) { const t = mix(0.15, 0.85, at(1)); pair(t, 'yellow', one); pair(t + 0.05, 'pink', one); }
      const two = end ? 0 : at(2) * (1 - 0.6 * at(4)); if (two) { const e = 0.07; [[e, 'yellow'], [1 - e, 'pink']].forEach(([t, c]) => { const p = pt(t, 1), k = during(at(2), 0.3, 1); g.dot(p, { c, r: 7, o: two }); g.arrow(p, mix(p, [X(t), y - 8], k), { c, w: 2, o: two * during(at(2), 0.3, 0.4) }); g.dot([X(t), y], { c, r: 7, o: two * during(k, 0.8, 1) }); }); }
      const tear = show(at, 3, 4); if (tear) { const s = during(at(3), 0, 0.6), b = 1 - 0.22 * s; g.line(range(0, 60).map((i) => pt(i / 60, b)), { c: 'red', w: 2.5, dash: true, o: tear }); g.text('continuous there, torn on the way back', [200, 290], { size: 13, c: 'red', o: tear * during(at(3), 0.5, 1) }); }
      const alg = show(at, 4, 5); if (alg) g.text('for groups: bijective and structure kept is enough', [200, 290], { size: 13, c: 'green', o: alg * during(at(4), 0.2, 0.8) });
      if (end) { const d = tour(at(5), v.d, 40), t = d >= 0 ? d / 360 : 1 + d / 360; pair(Math.min(t, 0.999), 'yellow', 1); g.text(`on the interval: ${fix(t)}`, [320, 30], { size: 14, c: 'yellow' }); }
    },
  },
  29.2: {
    title: 'A definition: once as a gift, once as a task', ...PIX,
    beats: [
      { say: 'Take a definition apart: a set $U$ of real numbers is open if every point of $U$ has a window that lies in $U$. First comes the world. Here it is the number line.' },
      { say: 'Then the object that is tested. It isn’t a point but a whole set $U$, the blue interval without its ends.' },
      { say: 'Then the test: for every $x$ in $U$ there is an $\\varepsilon > 0$ so that all numbers closer than $\\varepsilon$ to $x$ lie in $U$.' },
      { say: 'If you have to show that $U$ is open, somebody else picks the point, as nastily as they like. You have to answer with an $\\varepsilon$.' },
      { say: 'If you are told that $U$ is open, the roles are swapped. You pick the point you need, and you are handed an $\\varepsilon$ for it. That is the fourth part: what you get.' },
      { say: 'Pick a point yourself. The largest window that fits is drawn. When does the test fail?' },
    ],
    controls: [{ id: 'x', label: '$x$', min: 0, max: 6, step: 0.1, value: 4.6, format: (x) => fix(x, 1) }],
    draw(g, at, v) {
      const X = (x) => 38 + 54 * x, y = 160, end = at(5) > 0, ask = show(at, 3, 4), get = at(4), x = end ? tour(at(5), v.x, 1.6) : at(4) > 0 ? mix(4.8, 2.2, during(at(4), 0, 0.5)) : at(3) > 0 ? mix(3, 4.8, during(at(3), 0, 0.5)) : 3, e = Math.min(x - 1, 5 - x), on = at(2);
      g.line([[14, y], [386, y]], { c: 'soft', w: 2, upto: at(0) }); range(0, 6).forEach((k) => { const o = turn(at(0), k, 7); g.line([[X(k), y - 5], [X(k), y + 5]], { c: 'soft', w: 1.5, o }); g.text(`${k}`, [X(k), y + 22], { size: 13, c: 'soft', o }); });
      g.line([[X(1) + 5, y], [X(1) + 5 + (X(4) - X(0) - 10) * at(1), y]], { c: 'blue', w: 6, o: at(1) > 0 ? 1 : 0 }); [1, 5].forEach((k) => { g.dot([X(k), y], { c: 'back', r: 6, o: at(1) }); g.circle([X(k), y], 6, { c: 'blue', w: 2, o: at(1) }); }); g.tex('U', [X(1.5), y - 22], { size: 20, c: 'blue', o: at(1) });
      if (on) { const ok = e > 1e-9, grow = end ? 1 : at(4) > 0 ? during(at(4), 0.6, 1) : at(3) > 0 ? during(at(3), 0.6, 1) : on; if (ok) g.rect(X(x - e * grow * 0.9), y - 13, 108 * e * grow * 0.9, 26, { c: 'green', w: 2, fill: 0.2, o: on }); g.dot([X(x), y], { c: ok ? 'yellow' : 'red', r: 6, o: on }); g.tex('x', [X(x), y - 62], { size: 18, c: ok ? 'yellow' : 'red', o: on }); g.line([[X(x), y - 50], [X(x), y - 18]], { c: 'soft', w: 1.5, o: on }); if (end) g.text(ok ? `any ε up to ${fix(e, 1)} will do` : x < 1 || x > 5 ? 'not in U: nobody asks' : 'an end is not in U: nobody asks', [200, 250], { size: 15, c: ok ? 'green' : 'soft' }); }
      ['world', 'object', 'test', 'what you get'].forEach((s, i) => { const o = at([0, 1, 2, 4][i]), now = end ? 0 : [at(0) * (1 - at(1)), show(at, 1, 2), show(at, 2, 4), get][i]; box(g, s, [52 + 98 * i, 36], { w: 92, c: now > 0.5 ? 'yellow' : 'soft', o }); });
      if (ask) { g.text('they pick x', [120, 250], { size: 15, c: 'yellow', o: ask * during(at(3), 0, 0.4) }); g.text('you find ε', [280, 250], { size: 15, c: 'green', o: ask * during(at(3), 0.6, 1) }); } if (get && !end) { g.text('you pick x', [120, 250], { size: 15, c: 'yellow', o: during(get, 0.2, 0.5) }); g.text('you are given ε', [280, 250], { size: 15, c: 'green', o: during(get, 0.6, 1) }); }
    },
  },
  30.2: {
    title: 'What your reader has to keep in mind', ...PIX,
    beats: [
      { say: 'A program can remember everything. A reader can’t. The boxes on the right are what they must keep in mind while they read your proof, line by line.' },
      { say: 'Three lines about $f(x) = 3x + 4$. Each step is right. But what are they for? The reader has two letters and an equation in mind, and no idea where it goes.' },
      { say: 'Put one sentence in front: “We show that $f$ is injective.” Now the goal is in mind from the start, and each line is a step towards it.' },
      { say: 'At $a = b$ the goal is reached. The letters and the assumption can be dropped. Only one thing stays: $f$ is injective.' },
      { say: 'A long calculation in the middle does the same harm. Take it out as a lemma: prove it on its own, drop its letters, and keep one line of it.' },
      { say: 'Choose how many lemmas a proof with twelve letters is cut into. The bar shows the most letters a reader has to hold at one time. What do you gain, and when does it stop?' },
    ],
    controls: [{ id: 'k', label: 'lemmas', min: 0, max: 5, step: 1, value: 3, format: (x) => `${Math.round(x)}` }],
    draw(g, at, v) {
      const end = at(5) > 0, L = ['f(a) = f(b)', '3a + 4 = 3b + 4', 'a = b'], body = 1 - at(4), goal = at(2), done = at(3);
      if (body > 0) { g.text('the proof', [110, 24], { size: 14, c: 'soft', o: body * at(0) }); g.text('in mind', [310, 24], { size: 14, c: 'soft', o: body * at(0) }); g.rect(236, 40, 148, 236, { c: 'soft', w: 1.5, fill: 0.05, o: body * at(0) });
        if (goal) box(g, 'We show: f is injective.', [110, 66], { w: 190, c: 'green', o: goal * body }); L.forEach((s, i) => { const o = body * turn(at(1), i, 3); box(g, s, [110, 116 + 50 * i], { w: 160, t: 34, size: 16, tex: true, c: done && i === 2 ? 'green' : 'blue', o }); });
        const M = [['a, b', 0], ['f(a) = f(b)', 0], ['3a = 3b', 1]]; M.forEach(([s, i], k) => box(g, s, [310, 106 + 42 * k], { w: 124, tex: true, size: 15, c: 'yellow', o: body * turn(at(1), i + k * 0.5, 3) * (1 - done) })); if (at(0) > 0 && at(1) === 0) range(0, 2).forEach((k) => box(g, '', [310, 106 + 42 * k], { w: 124, o: body * turn(at(0), k, 3) * 0.6 }));
        if (goal) box(g, 'goal: injective', [310, 64], { w: 124, c: 'green', o: body * goal * (1 - done) }); else g.text('goal: ?', [310, 64], { size: 15, c: 'red', o: body * at(1) }); if (done) box(g, 'f is injective', [310, 150], { w: 124, c: 'green', fill: 0.25, o: body * during(done, 0.4, 1) }); }
      if (at(4) > 0) { const o = at(4), k = end ? Math.round(steps(at(5), [0, 1, 2, 3], v.k)) : 1, part = end ? k + 1 : 1 + during(at(4), 0.5, 1), n = end ? Math.ceil(12 / part) : mix(12, 6, part - 1), hold = n + k * (end ? 1 : part - 1), split = Math.ceil(part), W = 330 / split; range(0, split - 1).forEach((i) => { const gap = end ? 8 : 8 * (part - 1); g.rect(35 + W * i + gap / 2, 60, W - gap, 60, { c: i === split - 1 ? 'blue' : 'yellow', w: 2, fill: 0.12, o }); g.text(i === split - 1 ? 'proof' : W > 80 ? `lemma ${i + 1}` : `L${i + 1}`, [35 + W * (i + 0.5), 78], { size: 13, o }); const own = Math.round(n); range(0, own - 1).forEach((j) => g.dot([35 + W * i + W / 2 + (j - (own - 1) / 2) * Math.min(18, (W - 20) / own), 102], { c: 'ink', r: 3, o })); });
        g.text('most to keep in mind at one time', [200, 176], { size: 14, c: 'soft', o }); g.rect(35, 194, 330, 30, { c: 'soft', w: 1.5, o }); g.rect(35, 194, (330 * hold) / 12, 30, { c: hold > 7 ? 'red' : 'green', w: 2, fill: 0.35, o }); g.text(end ? `${n} letters + ${k} finished lemma${k === 1 ? '' : 's'} = ${hold}` : `${Math.round(hold)}`, [200, 248], { size: 15, o }); }
    },
  },
  32.3: {
    title: 'A map that needs a choice, and one that doesn’t', ...PIX,
    beats: [
      { say: 'A functional takes a vector and gives a number. Draw it by its level lines: here they stand for $1, 2, 3, \\dots$ To read the value at $x$, count the lines up to the tip.' },
      { say: 'Can a vector $v$ be turned into a functional? With axes, yes: multiply matching coordinates of $v$ and $x$ and add. The level lines then stand at right angles to $v$.' },
      { say: 'Somebody else uses a longer unit on one axis. The arrow $v$ is the same, but its coordinates aren’t, and the same recipe gives other level lines.' },
      { say: 'So this way from vectors to functionals depends on the axes. Two people with different axes get different answers, and nobody is wrong. It isn’t a map that belongs to the space.' },
      { say: 'Now turn it round. Keep $v$ fixed and let the functional change. “Take the value at $v$” gives a number for each functional, and no axes are needed.' },
      { say: 'So $v$ turns into “the value at $v$”, a functional on functionals. This map from $V$ to $V^{**}$ is the same for everybody. Such maps are called canonical.' },
      { say: 'Change the unit and turn the axes. The dashed lines are those of the usual axes. Which change moves the lines, and which one doesn’t?' },
    ],
    controls: [{ id: 's', label: 'unit', min: 0.6, max: 1.6, step: 0.05, value: 1.3, format: (x) => fix(x) }, { id: 'a', label: 'angle', min: 0, max: 90, step: 5, value: 0, format: (x) => `${Math.round(x)}°` }],
    draw(g, at, v) {
      const end = at(6) > 0, O = [170, 190], U = 40, P = (x, y) => [O[0] + U * x, O[1] - U * y], s = end ? tour(at(6), v.s, 0.7) : mix(1, 1.45, at(2)), t = end ? (v.a * Math.PI) / 180 : 0, w = [1.5, 1], b1 = [s * Math.cos(t), s * Math.sin(t)], b2 = [-Math.sin(t), Math.cos(t)], c1 = (w[0] * Math.cos(t) + w[1] * Math.sin(t)) / s, c2 = -w[0] * Math.sin(t) + w[1] * Math.cos(t), F = [(c1 * Math.cos(t)) / s - c2 * Math.sin(t), (c1 * Math.sin(t)) / s + c2 * Math.cos(t)];
      const levels = (f, o) => { const n = Math.hypot(...f), u = [f[0] / n, f[1] / n], d = [-u[1], u[0]]; if (o.o <= 0) return; range(-4, 12).forEach((k) => { const c = [(u[0] * k) / n, (u[1] * k) / n]; let lo = null, hi = null; for (let i = -140; i <= 140; i++) { const q = P(c[0] + (d[0] * i) / 14, c[1] + (d[1] * i) / 14); if (q[0] > 8 && q[0] < 392 && q[1] > 50 && q[1] < 262) { lo ??= q; hi = q; } } if (lo && hi !== lo) g.line([lo, hi], { ...o, w: k === 0 ? 3 : 1.6 }); }); };
      const turnback = show(at, 4, 6), first = at(1) > 0 ? 0 : 1, any = [0.9, 0.5]; if (first) levels(any, { c: 'green', o: during(at(0), 0, 0.4) });
      const G = turnback ? [mix(w[0], 0.4 + Math.sin(at(5) > 0 ? 3 + 2 * at(5) : 3 * at(4)), turnback), mix(w[1], 0.8 + 0.4 * Math.cos(at(5) > 0 ? 3 + 2 * at(5) : 3 * at(4)), turnback)] : F; if (!first) { if (end || (at(2) > 0 && !turnback)) levels(w, { c: 'soft', dash: true, o: end ? 0.8 : at(2) }); levels(turnback ? G : F, { c: 'green', o: during(at(1), 0.3, 1) }); }
      const ax = end ? 1 : at(1) * (1 - at(4)); if (ax) { [b1, b2].forEach((b, i) => { const L = Math.hypot(...b), d = [b[0] / L, b[1] / L]; g.line([P(-1.75 * d[0], -1.75 * d[1]), P(3.3 * d[0], 3.3 * d[1])], { c: 'soft', w: 1.5, o: ax }); g.arrow(P(0, 0), P(...b), { c: i ? 'pink' : 'yellow', w: 4, o: ax }); }); }
      if (first) { const k = during(at(0), 0.4, 1), x = [2.4 * k, 1.6 * k]; g.arrow(P(0, 0), P(...x), { c: 'ink', w: 4, o: k > 0 ? 1 : 0 }); g.tex('x', [P(2.4, 1.6)[0] + 14, P(2.4, 1.6)[1] - 6], { size: 18, o: during(k, 0.8, 1) }); g.text(`value ${fix(any[0] * x[0] + any[1] * x[1])}`, [330, 282], { size: 15, c: 'green', o: k > 0 ? 1 : 0 }); }
      else { g.arrow(P(0, 0), P(...w), { c: 'blue', w: 5, upto: during(at(1), 0, 0.3) }); g.tex('v', [P(...w)[0] + 6, P(...w)[1] - 16], { size: 20, c: 'blue', o: during(at(1), 0.2, 0.4) }); if (ax) g.text(`v = (${fix(c1)}, ${fix(c2)}) in these axes`, [120, 282], { size: 14, o: ax }); if (turnback) g.text(`value at v: ${fix(G[0] * w[0] + G[1] * w[1])}`, [200, 282], { size: 16, c: 'blue', o: turnback }); }
      if (end) { const same = Math.abs(F[0] - w[0]) + Math.abs(F[1] - w[1]) < 1e-6; g.text(same ? 'same functional' : 'another functional', [324, 282], { size: 14, c: same ? 'green' : 'red' }); } const no = show(at, 3, 4); if (no) { [[80, 'axes 1'], [320, 'axes 2']].forEach(([x, l], i) => { box(g, l, [x, 30], { w: 80, o: no * turn(at(3), i, 2) }); }); g.text('two answers for one v', [200, 30], { size: 14, c: 'red', o: no * during(at(3), 0.6, 1) }); }
    },
  },
  33.1: {
    title: 'Glue the edges and see what you get', ...PIX,
    beats: [
      { say: 'A strip with an arrow on each short edge. Gluing means: a point on the left edge and the point at the same height on the right edge become one point, one class with two names.' },
      { say: 'Bend the strip until the arrows meet. Points that share a class now lie in the same place: a tube. In the middle nothing happens, each point is a class by itself.' },
      { say: 'Glue the two round edges of a tube as well. Bend it until they meet, and you have the surface of a ring, the torus: a square with both pairs of edges glued.' },
      { say: 'Back to the strip, but turn one arrow round. Now the top of one edge belongs to the bottom of the other. The strip needs half a twist before the arrows match.' },
      { say: 'This is the Möbius strip. Go along the middle once, and you come back upside down. The rule for the names decided that, not the material.' },
      { say: 'A function on the glued shape is a function on the strip that has equal values at glued points. “Height” works on the tube. On the Möbius strip it doesn’t: the two names have opposite heights.' },
      { say: 'Bend and twist it yourself. For which numbers of half-twists do the colours match at the seam?' },
    ],
    controls: [{ id: 'b', label: 'bend', min: 0, max: 100, step: 1, value: 92, format: (x) => `${Math.round(x)}%` }, { id: 'h', label: 'half-twists', min: 0, max: 3, step: 1, value: 1 }],
    draw(g, at, v) {
      const end = at(6) > 0, ring = show(at, 2, 3); let b, h; if (end) { b = tour(at(6), v.b / 100, 0.4); h = v.h; } else if (at(3) > 0) { b = at(4) * (1 - at(5)); h = mix(0, 1, during(at(3), 0.4, 1)) * (1 - at(5)); } else { b = at(1); h = 0; }
      if (ring) { const t = at(2), c = during(t, 0.2, 1), LL = 300, R = c > 0.01 ? LL / (2 * Math.PI * c) : 1e5, r = 26, F = (u, w) => { const p = 2 * Math.PI * w, th = 2 * Math.PI * c * (u - 0.5), q = R + r * Math.cos(p); return tilt([q * Math.sin(th), r * Math.sin(p), c > 0.01 ? q * Math.cos(th) - R + (R - 48) * 0 : r * Math.cos(p)], 0.75); }; sheet(g, F, { nu: 30, nv: 12, o: ring, at: [200, mix(150, 188, c)], k: mix(1.1, 1.75, c) }); g.text('torus', [200, 272], { size: 15, o: ring * during(t, 0.7, 1) }); }
      const s = end ? 1 : at(2) > 0 && at(3) < 1 && at(3) === 0 ? 1 - during(at(2), 0, 0.2) : 1; if (s > 0 && !(ring && at(2) >= 0.2 && at(3) === 0)) {
        const a = mix(0, 0.5, clamp(b * 2)), o = at(3) > 0 || end ? 1 : s, P = sheet(g, strip(300, 78, b, h, a), { nu: 36, nv: 8, o: o * (at(3) > 0 && !end ? during(at(3), 0, 0.3) : 1), at: [200, 140], k: mix(1.1, 1.75, clamp(b)) }), flip = end ? h % 2 : at(3) > 0 ? 1 : 0, edge = during(at(0), 0.3, 0.8);
        if (b < 0.9 || end) { const col = 'green'; g.arrow(P(0, 0.05), P(0, 0.95), { c: col, w: 3, upto: edge, o }); if (flip) g.arrow(P(1, 0.95), P(1, 0.05), { c: 'red', w: 3, upto: edge, o }); else g.arrow(P(1, 0.05), P(1, 0.95), { c: col, w: 3, upto: edge, o }); }
        const walk = show(at, 0, 1); if (walk) { const k = during(at(0), 0.6, 1); g.dot(P(0, 0.75), { c: 'ink', r: 6, o: k }); g.dot(P(1, 0.75), { c: 'ink', r: 6, o: k }); }
        const f = show(at, 5, 6); if (f) { const k = mix(0.55, 0.85, at(5)); g.dot(P(0, k), { c: 'ink', r: 6, o: f }); g.dot(P(1, 1 - k), { c: 'red', r: 6, o: f }); g.text('one point, two heights', [200, 272], { size: 14, c: 'red', o: f }); }
        const cap = end ? (h % 2 ? 'colours swap at the seam: one side only' : 'colours match: two sides') : at(4) > 0 ? 'Möbius strip' : at(1) > 0.8 ? 'tube' : ''; if (cap && !f) g.text(cap, [200, 272], { size: 15, c: end ? (h % 2 ? 'red' : 'green') : 'ink', o: end ? 1 : at(4) > 0 ? during(at(4), 0.6, 1) : during(at(1), 0.8, 1) * (1 - during(at(2), 0, 0.2)) });
      }
    },
  },
  34: {
    title: 'A proof that grows with the tree', ...PIX,
    beats: [
      { say: 'Two rules make our trees. First: a single leaf, green, is a tree. Second: take two trees and put a new joint, blue, on top. Nothing else is a tree.' },
      { say: 'Use the second rule again and again. Every tree is made in finitely many steps. So to prove something for all trees, follow the rules.' },
      { say: 'Claim: a tree has one more leaf than joints. For a single leaf this holds: one leaf, no joint.' },
      { say: 'Now join two trees for which it holds. The leaves add up: $L_1 + L_2$. The joints add up, and there is one more: $J_1 + J_2 + 1$.' },
      { say: 'On each side there was one leaf left over. That makes two, and the new joint uses up one of them. So the new tree has one leaf left over as well.' },
      { say: 'The first rule makes good trees, the second keeps them good. So all trees are good. This is induction, with “built from” in the place of “plus one”.' },
      { say: 'Grow a tree. The shape is up to the rules, but the count isn’t. What would break if a third rule put a joint on top of one tree?' },
    ],
    controls: [{ id: 'n', label: 'joints', min: 0, max: 8, step: 1, value: 5 }],
    draw(g, at, v) {
      const end = at(6) > 0; if (end) { const n = steps(at(6), [1, 3, 7, v.n], v.n), N = spread(grown(n), 30, 370, 30, 42); tree(g, N, { r: 7 }); g.text(`${n} joints`, [120, 280], { size: 16, c: 'blue' }); g.text(`${n + 1} leaves`, [280, 280], { size: 16, c: 'green' }); return; }
      const a = show(at, 0, 1); if (a) { g.dot([80, 150], { c: 'green', r: 9, o: during(at(0), 0, 0.3) }); g.text('a leaf', [80, 180], { size: 14, c: 'soft', o: during(at(0), 0, 0.3) }); const o = a * during(at(0), 0.4, 0.7); g.poly([[230, 130], [195, 200], [265, 200]], { c: 'soft', w: 2, fill: 0.12, o }); g.poly([[330, 130], [295, 200], [365, 200]], { c: 'soft', w: 2, fill: 0.12, o }); g.text('tree', [230, 182], { size: 13, o }); g.text('tree', [330, 182], { size: 13, o }); const j = a * during(at(0), 0.7, 1); g.line([[280, 80], [230, 130]], { c: 'soft', w: 2, o: j }); g.line([[280, 80], [330, 130]], { c: 'soft', w: 2, o: j }); g.dot([280, 80], { c: 'back', r: 9, o: j }); g.dot([280, 80], { c: 'blue', r: 9, ring: true, w: 3, o: j }); g.text('a new joint', [280, 56], { size: 14, c: 'soft', o: j }); }
      const b = show(at, 1, 2); if (b) { const n = Math.min(6, 1 + Math.floor(at(1) * 6)); tree(g, spread(grown(n), 40, 360, 40, 46), { o: b }); g.text(`after ${n} step${n > 1 ? 's' : ''}`, [200, 282], { size: 14, c: 'soft', o: b }); }
      const c = show(at, 2, 3); if (c) { g.dot([200, mix(60, 130, during(at(2), 0, 0.5))], { c: 'green', r: 13, o: c }); g.text('1 leaf', [130, 200], { size: 17, c: 'green', o: c * during(at(2), 0.4, 0.7) }); g.text('0 joints', [270, 200], { size: 17, c: 'blue', o: c * during(at(2), 0.6, 0.9) }); }
      const d = at(3); if (d) { const T1 = spread(grown(2), 40, 170, 110, 40), T2 = spread(grown(3), 200, 370, 110, 40), o = 1 - at(5) * 0.0; tree(g, T1, { o, upto: during(d, 0, 0.4) }); tree(g, T2, { o, upto: during(d, 0, 0.4) }); const top = during(d, 0.55, 0.85), A = T1[0], B = T2[0], M = [(A.x + B.x) / 2, 66]; g.line([M, [A.x, A.y]], { c: 'soft', w: 2, o: top }); g.line([M, [B.x, B.y]], { c: 'soft', w: 2, o: top }); [A, B].forEach((q) => { g.dot([q.x, q.y], { c: 'back', r: 7, o: top }); g.dot([q.x, q.y], { c: 'blue', r: 7, ring: true, w: 2.5, o: top }); }); g.dot(M, { c: 'back', r: 8, o: top }); g.dot(M, { c: 'blue', r: 8, ring: true, w: 3, o: top });
        const e = at(4), G = [T1, T2].map((T) => T.filter((q) => q.leaf).at(-1)); if (e < 1 || at(5) === 0) { g.text('3 leaves, 2 joints', [100, 272], { size: 13, c: 'soft', o: during(d, 0.3, 0.6) * (1 - at(5)) }); g.text('4 leaves, 3 joints', [292, 272], { size: 13, c: 'soft', o: during(d, 0.3, 0.6) * (1 - at(5)) }); }
        if (e) { G.forEach((q, i) => g.circle([q.x, q.y], 12, { c: 'yellow', w: 2.5, o: during(e, 0.15 * i, 0.3 + 0.15 * i) })); const k = during(e, 0.5, 0.95); if (k > 0) g.line([[G[0].x, G[0].y], mix([G[0].x, G[0].y], M, k)], { c: 'yellow', w: 2, dash: true, o: 0.9 }); }
        if (at(5)) { g.rect(20, 84, 168, 172, { c: 'green', w: 2, fill: 0.08, o: during(at(5), 0, 0.3) }); g.rect(192, 84, 188, 172, { c: 'green', w: 2, fill: 0.08, o: during(at(5), 0.2, 0.5) }); g.rect(10, 40, 380, 226, { c: 'green', w: 3, fill: 0.05, o: during(at(5), 0.6, 0.9) }); g.text('good + good → good', [200, 284], { size: 15, c: 'green', o: during(at(5), 0.7, 1) }); } g.text('7 leaves, 6 joints', [200, 24], { size: 15, o: during(d, 0.8, 1) }); }
    },
  },
  34.1: {
    title: 'Where every way down must end', ...PIX,
    beats: [
      { say: 'Start at any natural number and keep going to a smaller one. However you jump, you reach the ground after finitely many steps.' },
      { say: 'Among the integers there is no ground. The way down $0, -1, -2, \\dots$ never ends. So a step from $n$ to $n + 1$ has nothing to stand on.' },
      { say: 'The positive fractions have a bound below, and still no smallest one: $1, \\frac{1}{2}, \\frac{1}{4}, \\dots$ goes down for ever. A lower bound isn’t enough.' },
      { say: 'Here is why the ground matters. Suppose a claim fails somewhere. Among natural numbers there is a smallest failure $m$. If you can show that a failure at $m$ gives a smaller one, no failure can exist.' },
      { say: 'Pairs: go down in the first number, or keep it and go down in the second. When the first drops, the second may jump up as high as you like. Can this go on for ever?' },
      { say: 'No. The first number drops only finitely often. After its last drop only the second is left, and that ends, too. Every way down is finite, but nobody can say in advance how long it is.' },
      { say: 'Choose how high the second number jumps when the first one drops. The way gets longer. Does it ever become endless?' },
    ],
    controls: [{ id: 'j', label: 'jump up to', min: 1, max: 9, step: 1, value: 5 }],
    draw(g, at, v) {
      const pairs = (J, first) => { const L = []; for (let a = 3; a >= 0; a--) for (let b = a === 3 ? first : J; b >= 0; b--) L.push([a, b]); return L; };
      const s0 = show(at, 0, 1); if (s0) { const L = [9, 7, 6, 3, 2, 0], n = at(0) * (L.length - 1), X = (i) => 50 + 60 * i, Y = (k) => 244 - 22 * k; g.line([[24, 256], [376, 256]], { c: 'soft', w: 3, o: s0 }); L.forEach((k, i) => { if (i > n) return; g.dot([X(i), Y(k)], { c: i === L.length - 1 ? 'green' : 'blue', r: 9, o: s0 }); g.text(String(k), [X(i), Y(k) - 20], { size: 14, o: s0 }); if (i) link(g, [X(i - 1), Y(L[i - 1])], [X(i), Y(k)], 12, { c: 'soft', o: s0 }); }); g.text('the ground', [90, 276], { size: 13, c: 'soft', o: s0 }); }
      const s1 = show(at, 1, 2); if (s1) { const n = Math.floor(at(1) * 7.01); range(0, n).forEach((i) => { const p = [40 + 42 * i, 30 + 30 * i]; g.dot(p, { c: 'red', r: 8, o: s1 }); g.text(int(-i), [p[0] + 22, p[1] - 8], { size: 13, o: s1 }); if (i) link(g, [p[0] - 42, p[1] - 30], p, 11, { c: 'soft', o: s1 }); }); g.text('no ground', [90, 270], { size: 14, c: 'red', o: s1 }); }
      const s2 = show(at, 2, 3); if (s2) { const X = (x) => 40 + 320 * x; g.line([[X(0), 160], [X(1), 160]], { c: 'soft', w: 2, o: s2 }); g.dot([X(0), 160], { c: 'back', r: 6, o: s2 }); g.dot([X(0), 160], { c: 'soft', r: 6, ring: true, w: 2, o: s2 }); g.text('0', [X(0), 184], { size: 14, c: 'soft', o: s2 }); const n = at(2) * 7; range(0, 6).forEach((i) => { if (i > n) return; const x = 2 ** -i; g.dot([X(x), 160], { c: 'red', r: Math.max(3, 8 - i), o: s2 }); if (i < 4) g.tex(i ? `\\frac{1}{${2 ** i}}` : '1', [X(x), 194], { size: 16, o: s2 }); if (i) g.circle([(X(x) + X(2 * x)) / 2, 160], (X(2 * x) - X(x)) / 2, { from: 190, to: 350, c: 'red', w: 2, o: s2 }); }); g.text('always a smaller one', [200, 250], { size: 14, c: 'red', o: s2 * during(at(2), 0.6, 1) }); }
      const s3 = show(at, 3, 4); if (s3) { const X = (k) => 30 + 34 * k; range(0, 10).forEach((k) => { const bad = [6, 8, 9].includes(k), o = s3 * turn(at(3), k, 14, 0.3); g.rect(X(k) - 14, 126, 28, 28, { c: bad ? 'red' : 'green', w: 2, fill: bad ? 0.3 : 0.1, o }); g.text(String(k), [X(k), 140], { size: 13, o }); }); const o = s3 * during(at(3), 0.55, 0.7); g.text('smallest failure m', [X(6), 176], { size: 13, c: 'red', o }); g.arrow([X(6), 118], [X(3) + 4, 118], { c: 'red', w: 2.5, upto: during(at(3), 0.65, 0.9), o }); g.text('a smaller one? there is none', [X(4), 92], { size: 14, c: 'red', o: s3 * during(at(3), 0.8, 1) }); }
      const z = at(4); if (z) { const end = at(6) > 0, J = end ? Math.round(tour(at(6), v.j, 9)) : 6, L = pairs(J, 2), k = end ? L.length : at(5) > 0 ? L.length : Math.max(1, Math.floor(z * 14)), W = 340 / Math.max(L.length - 1, 23), fin = end ? 1 : at(5), seen = end ? L.length : at(5) > 0 ? Math.max(14, Math.ceil(at(5) * L.length)) : k; const F = (a) => 128 - 26 * a, H = (b) => 272 - 11 * b, X = (i) => 34 + W * i; [0, 1, 2, 3].forEach((a) => { g.line([[28, F(a)], [380, F(a)]], { c: 'faint', w: 1, o: z }); g.text(String(a), [14, F(a)], { size: 13, c: 'soft', o: z }); }); [0, 3, 6, 9].forEach((b) => { g.line([[28, H(b)], [380, H(b)]], { c: 'faint', w: 1, o: z }); g.text(String(b), [14, H(b)], { size: 13, c: 'soft', o: z }); });
        L.slice(0, seen).forEach(([a, b], i) => { const c = i === L.length - 1 ? 'green' : null, was = i ? L[i - 1] : null; if (was) { const drop = a < was[0]; g.line([[X(i - 1), F(was[0])], [X(i), F(a)]], { c: drop ? 'yellow' : 'blue', w: drop ? 3 : 2, o: z }); g.line([[X(i - 1), H(was[1])], [X(i), H(b)]], { c: drop ? 'yellow' : 'pink', w: drop ? 3 : 2, o: z }); } g.dot([X(i), F(a)], { c: c ?? 'blue', r: 3.5, o: z }); g.dot([X(i), H(b)], { c: c ?? 'pink', r: 3.5, o: z }); });
        g.text('first number', [28, 24], { size: 13, c: 'blue', align: 'left', o: z }); g.text('second number', [28, 152], { size: 13, c: 'pink', align: 'left', o: z }); g.text(`${(end ? L.length : seen) - 1} steps${end || fin > 0.95 ? ', then the end' : ' so far'}`, [290, 24], { size: 14, c: fin > 0.95 ? 'green' : 'ink', o: z }); }
    },
  },
  35: {
    title: 'Closing in on a point', ...PIX,
    beats: [
      { say: 'Look for a number with $x^2 = 2$. At $1$ the square is too small, at $2$ too large. So we search in $[1, 2]$.' },
      { say: 'Halve the interval, and keep the half with a small left and a large right end. Then do it again. Each interval lies inside the one before.' },
      { say: 'The left ends only rise, and none of them ever passes a right end. So they are bounded, and they have a least upper bound $s$.' },
      { say: 'This $s$ is in all the intervals: no left end is above it, and it is above no right end. The widths halve each time, so there’s only one such point. It is $\\sqrt{2}$.' },
      { say: 'Do the same with fractions only. All ends are fractions, the intervals close in, and at the place in the middle there is nothing. This is what “complete” means: no such holes.' },
      { say: 'The intervals must contain their ends. The open ones $(0, \\frac{1}{n})$ close in as well, and they share no point at all: every $x > 0$ is thrown out at some step.' },
      { say: 'Choose the number of halvings. After how many do you know $\\sqrt{2}$ to within a thousandth?' },
    ],
    controls: [{ id: 'n', label: 'halvings', min: 0, max: 12, step: 1, value: 4 }],
    draw(g, at, v) {
      const end = at(6) > 0, N = [[1, 2]]; for (let i = 0; i < 12; i++) { const [a, b] = N.at(-1), m = (a + b) / 2; N.push(m * m < 2 ? [m, b] : [a, m]); }
      const X = (x) => 40 + 320 * (x - 1), rt = Math.SQRT2, op = show(at, 5, 6), main = 1 - op;
      if (main > 0) { const n = end ? Math.round(tour(at(6), v.n, 0)) : Math.floor(at(1) * 6.01), rat = end ? 0 : at(4);
        g.line([[X(1), 40], [X(2), 40]], { c: 'soft', w: 2, o: main }); [1, 2].forEach((k) => g.text(String(k), [X(k), 20], { size: 14, c: 'soft', o: main }));
        range(0, Math.min(n, 9)).forEach((i) => { const [a, b] = N[i], y = 62 + 21 * i, o = main * (i === 0 ? during(at(0), 0.2, 0.7) : 1), w = 320 * (b - a); g.rect(X(a), y - 6, Math.max(w, 1.5), 12, { c: 'blue', w: 1.5, fill: 0.25, o }); const s = end ? 0.6 : at(2); g.dot([X(a), y], { c: 'yellow', r: 4, o: main * s }); g.dot([X(b), y], { c: 'pink', r: 4, o: main * s }); });
        if (at(0) < 1 || at(1) === 0) { const o = main * during(at(0), 0.6, 1); g.text('1² < 2', [X(1) + 14, 92], { size: 15, c: 'yellow', o }); g.text('2² > 2', [X(2) - 14, 92], { size: 15, c: 'pink', o }); }
        const s = end ? 1 : at(3); g.line([[X(rt), 40], [X(rt), 262]], { c: 'green', w: 2, dash: !!rat, upto: s, o: main * s * (1 - 0.5 * rat) }); g.dot([X(rt), 40], { c: 'green', r: 6, o: main * s * (1 - rat) }); if (rat) { g.dot([X(rt), 40], { c: 'back', r: 6, o: main * rat }); g.dot([X(rt), 40], { c: 'red', r: 7, ring: true, w: 2.5, o: main * rat }); g.text('no fraction here', [X(rt) + 66, 20], { size: 14, c: 'red', o: main * rat }); }
        if (end) { const [a, b] = N[n]; g.text(`between ${fix(a, 5)} and ${fix(b, 5)}`, [200, 278], { size: 15 }); } else g.tex('s', [X(rt) + 14, 252], { size: 17, c: 'green', o: main * s * (1 - rat) }); }
      if (op) { const x = 0.16, t = at(5), n = 1 + Math.floor(t * 8.99), Q = (u) => 60 + 290 * u; range(1, 9).forEach((k) => { const y = 40 + 23 * k, o = op * (k <= n ? 1 : 0); g.line([[Q(0), y], [Q(1 / k), y]], { c: 1 / k > x ? 'blue' : 'red', w: 3, o }); [0, 1 / k].forEach((u) => { g.dot([Q(u), y], { c: 'back', r: 5, o }); g.dot([Q(u), y], { c: 1 / k > x ? 'blue' : 'red', r: 5, ring: true, w: 2, o }); }); }); g.line([[Q(x), 40], [Q(x), 262]], { c: 'yellow', w: 2, dash: true, o: op }); g.tex('x', [Q(x), 26], { size: 17, c: 'yellow', o: op }); g.text('x is thrown out', [280, 240], { size: 14, c: 'red', o: op * during(t, 0.7, 0.9) }); g.text('0', [Q(0), 276], { size: 14, c: 'soft', o: op }); }
    },
  },
  35.1: {
    title: 'First keep away from zero', ...PIX,
    beats: [
      { say: 'Claim: $\\frac{1}{x}$ tends to $1$ as $x$ tends to $1$. Given a band $\\varepsilon$ round the height $1$, we want a window $\\delta$ round $x = 1$.' },
      { say: 'The distance is $|\\frac{1}{x} - 1| = \\frac{|x - 1|}{|x|}$. The top is what $\\delta$ controls. The bottom is dangerous: near $0$ the curve shoots up.' },
      { say: 'So first promise to stay away: let $\\delta \\le \\frac{1}{2}$. Then $x > \\frac{1}{2}$, and dividing by $x$ makes a number at most twice as large.' },
      { say: 'Now $|\\frac{1}{x} - 1| \\le 2|x - 1|$. In the window the curve runs between these two straight lines. Lines are easy: half of $\\varepsilon$ is enough.' },
      { say: 'Both promises are needed, so take the smaller one: $\\delta = \\min(\\frac{1}{2}, \\frac{\\varepsilon}{2})$. This is where the “min” in such proofs comes from.' },
      { say: 'Leave out the first promise, and a wide band gives a window that comes close to $0$. The estimate with the lines was never true there.' },
      { say: 'Change $\\varepsilon$. For which $\\varepsilon$ is the first promise the one that decides, and for which the second?' },
    ],
    controls: [{ id: 'e', label: '$\\varepsilon$', min: 0.1, max: 1.6, step: 0.05, value: 0.6, format: (x) => fix(x) }],
    draw(g, at, v) {
      const end = at(6) > 0, X = (x) => 40 + 160 * x, Y = (y) => 268 - 82 * y, wild = show(at, 5, 6), e = end ? tour(at(6), v.e, 1.5) : mix(mix(0.6, 0.3, 0), 1.9, wild), d1 = end ? Math.min(0.5, e / 2) : wild ? mix(0.3, 0.95, wild) : at(4) > 0 ? mix(0.5, 0.3, during(at(4), 0, 0.6)) : 0.5;
      g.line([[X(0), Y(0)], [X(2.15), Y(0)]], { c: 'soft', w: 1.5 }); g.line([[X(0), Y(0)], [X(0), Y(3.1)]], { c: 'soft', w: 1.5 }); g.text('1', [X(1), Y(0) + 16], { size: 13, c: 'soft' }); g.text('0', [X(0), Y(0) + 16], { size: 13, c: 'soft' });
      const bt = Math.min(3.1, 1 + e), bb = Math.max(0, 1 - e); g.rect(X(0), Y(bt), 344, Y(bb) - Y(bt), { c: 'yellow', w: 1, fill: 0.12, o: during(at(0), 0.4, 0.8) }); g.tex('\\varepsilon', [X(2.15) + 8, (Y(1) + Y(bt)) / 2], { size: 16, c: 'yellow', o: during(at(0), 0.5, 0.9) });
      const lin = end ? 1 : at(3); if (lin) [1, -1].forEach((s) => g.line([[X(0.5), Y(1 - s)], [X(1.5), Y(1 + s)]].map((p) => mix([X(1), Y(1)], p, lin)), { c: 'pink', w: 2, dash: true, o: lin * (1 - 0.5 * wild) }));
      g.line(range(0, 90).map((i) => { const x = mix(0.325, 2.1, i / 90); return [X(x), Y(1 / x)]; }), { c: 'blue', w: 3, upto: during(at(0), 0, 0.6) }); g.dot([X(1), Y(1)], { c: 'ink', r: 5 });
      const r = show(at, 1, 2); if (r) { const x = mix(0.9, 0.34, at(1)); g.dot([X(x), Y(1 / x)], { c: 'red', r: 6, o: r }); g.line([[X(x), Y(1)], [X(x), Y(1 / x)]], { c: 'red', w: 2, o: r }); g.text(`x = ${fix(x)}: off by ${fix(1 / x - 1)}`, [280, 40], { size: 14, c: 'red', o: r }); }
      const w = end ? 1 : at(2); if (w) { const tp = end ? 2.55 : 3.1; g.rect(X(1 - d1), Y(tp), 320 * d1, Y(0) - Y(tp), { c: wild ? 'red' : 'green', w: 2, fill: 0.08, o: w }); g.tex(wild > 0.3 ? '\\delta = 0.95' : '\\delta', [X(1 + d1) + (wild > 0.3 ? -40 : 14), Y(2.75)], { size: 16, c: wild ? 'red' : 'green', o: end ? 0 : w }); }
      if (end) { g.text(`δ = ${fix(d1)}`, [300, 24], { size: 15, c: 'green' }); g.text(e / 2 > 0.5 ? 'the first promise decides' : 'half of ε decides', [300, 46], { size: 13, c: 'soft' }); } if (wild) { const o = wild * during(at(5), 0.4, 0.9); plate(g, [236, 68], 176, 18, { o }); g.text('near 0 the curve is far outside', [236, 68], { size: 13, c: 'red', o }); }
    },
  },
};
void box; void polar;
