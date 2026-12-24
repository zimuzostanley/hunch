// Chapter 10: at least to B or past B, one climb only, a second cable, the pile of cables, the tree of strong parts, half as many cables as ends, ears.
import { back, bend, blob, during, film, hops, left, link, mix, node, pieces, range, roll, row, runner, say, slide, web } from './a-lib.js';

const V5 = ['A', 'B', 'C', 'D', 'E'], chain = Object.fromEntries(V5.map((v, i) => [v, [130, 36 + 56 * i]])), DOWN = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E']];
/** The part of a graph that still hangs together with s when some vertices are out. */
const holds = (V, E, s, out = []) => hops(E.filter(([a, b]) => !out.includes(a) && !out.includes(b)), s).q;
const climb = (g, from, to, o) => g.line(bend(chain[from], chain[to], -0.42 * (chain[from][1] - chain[to][1])), { w: 3, ...o });

// ---------- 10.1 To B or past B
const past = film('To B, or past B?', [
  'Walk through the network depth first and number the vertices as you find them. Below B hang C, D and E.',
  'E has one more cable. Suppose it climbs to C. Then 3 is the highest place that the part below B can reach.',
  'So everything below hangs on the cable from B to C. It is a bridge, and B is a weak spot as well.',
  'Let the cable climb to B itself. Now it closes a loop: cut any one cable of the loop, and all still hold together.',
  'But take out B. The loop needs B too, so C, D and E fall off. Reaching B is not enough.',
  'Climb to A, past B. Now B may fail, and the lower part still hangs on A.',
  'So a cable is safe if something below climbs at least to its upper end. A vertex is safe only if every part below climbs past it.',
  'The start has nothing above it. It is weak exactly if two separate parts hang below it.',
  'Choose how high the cable from E climbs.',
], [slide('k', 'E climbs to', 0, 2, 2, 1, (x) => 'ABC'[x])], (g, at, v) => {
  const end = at(8), root = at(7) && !end;
  if (root) { const P = { A: [200, 60], B: [110, 130], C: [70, 220], D: [150, 220], E: [290, 130], F: [250, 220], G: [330, 220] }, t = during(at(7), 0.4, 1); const E = [['A', 'B'], ['B', 'C'], ['B', 'D'], ['C', 'D'], ['A', 'E'], ['E', 'F'], ['E', 'G'], ['F', 'G']]; const drop = (x) => (x === 'A' ? P.A : [P[x][0] + (P[x][0] < 200 ? -22 : 22) * t, P[x][1] + 14 * t]), Q = Object.fromEntries(Object.keys(P).map((x) => [x, drop(x)])); web(g, Q, E, { edge: ([a]) => (a === 'A' ? { c: 'red', o: 1 - 0.9 * t } : { c: 'blue', w: 3 }), vertex: (x) => (x === 'A' ? { c: 'red', o: 1 - 0.7 * t } : { c: 'blue' }) }); say(g, 'two parts, no cable between them', 200, 280, { c: 'red', size: 15, o: t }); return; }
  const k = end ? roll(0, v.k, end) : at(5) ? 0 : at(3) ? 1 : 2, top = 'ABC'[k], out = (at(4) && !at(5)) || (at(5) && !at(6)) || end ? 'B' : '', t = at(4) && !at(5) ? at(4) : at(5) && !at(6) ? at(5) : 1, E = [...DOWN, ['E', top]], live = out ? holds(V5, E, 'A', [out]) : V5, slip = (x) => (out && !live.includes(x) && x !== out ? 26 * t : 0);
  const sway = at(2) && !at(3) ? 16 * Math.sin(Math.PI * at(2)) : 0, Q = Object.fromEntries(V5.map((x) => [x, [chain[x][0] - slip(x) - ('CDE'.includes(x) ? sway : 0), chain[x][1]]])), bridge = at(2) && k === 2, loop = (a) => at(3) && V5.indexOf(a) >= k;
  if (at(1)) g.line(bend(Q.E, Q[top], -0.36 * (Q.E[1] - Q[top][1])), { c: out && top === 'B' ? 'red' : 'yellow', w: 3, upto: at(1) < 1 ? at(1) : at(3) && !at(4) ? at(3) : at(5) && !at(6) ? during(at(5), 0, 0.5) : 1, o: out === 'B' && top === 'B' ? 1 - 0.8 * t : 1 });
  web(g, Q, DOWN, { edge: ([a, b]) => ({ c: bridge && a === 'B' ? 'red' : loop(a) ? 'green' : 'soft', w: 3, o: out && (a === 'B' || b === 'B') ? 1 - 0.85 * t : 1, dash: bridge && a === 'B' }), vertex: (x) => ({ c: x === 'B' && (at(2) && k > 0) ? 'red' : x === 'B' && at(5) ? 'green' : 'soft', o: x === out ? 1 - 0.65 * t : 1 }) });
  V5.forEach((x, i) => say(g, i + 1, Q[x][0] - 26, Q[x][1], { c: 'soft', o: during(at(0), i / 6, i / 6 + 0.2), size: 14 }));
  if (at(3) && !at(4)) runner(g, [Q.B, Q.C, Q.D, Q.E, Q.B], at(3), { c: 'ink' });
  if (at(1)) { say(g, `highest climb: ${k + 1}`, 305, 60, { c: 'yellow', size: 16, o: at(1) }); if (at(2)) { say(g, k === 2 ? 'B–C is a bridge' : 'B–C is safe', 305, 110, { c: k === 2 ? 'red' : 'green', size: 16 }); if (!at(3) || at(4)) say(g, k ? 'B is a weak spot' : 'B is safe', 305, 140, { c: k ? 'red' : 'green', size: 16 }); } }
  if (at(6) && !end) { say(g, 'cable: at least to 2', 305, 200, { c: 'ink', size: 15, o: at(6) }); say(g, 'vertex: past 2, to 1', 305, 226, { c: 'ink', size: 15, o: during(at(6), 0.4, 1) }); runner(g, [Q.E, Q.D, Q.C, Q.B, Q.A], at(6), { c: 'yellow' }); }
  if (end && out) say(g, live.length === 4 ? 'without B: one piece' : 'without B: two pieces', 305, 200, { c: live.length === 4 ? 'green' : 'red', size: 15 });
});

// ---------- 10.2 One climb only
const once = film('Only one climb counts', [
  'Every vertex keeps a number called low: how high can the part from here downwards get with a single climb?',
  'Work from the bottom up. E has a cable to C, which is number 3. So the low of E is 3.',
  'D has no cable of its own, but E below it reaches 3. So D gets 3 too.',
  'C climbs to A itself: 1. It takes the smaller of 1 and 3. B and A get 1 as well.',
  'Now ask about C. The part below it reaches 3, that is C itself, and not past it. So C is a weak spot.',
  'A tempting mistake: E sees that C has low 1 and takes this 1 for itself. That would be two climbs in a row.',
  'And the second climb starts at C. Without C it does not exist. So C would look safe, although D and E hang on it alone.',
  'Move the top end of the cable from E. Read off the low values.',
], [slide('k', 'E climbs to', 0, 2, 1, 1, (x) => 'ABC'[x])], (g, at, v) => {
  const end = at(7), k = end ? roll(2, v.k, end) : 2, top = 'ABC'[k], lowE = k + 1, low = { E: lowE, D: lowE, C: 1, B: 1, A: 1 }, known = (x) => (x === 'E' ? at(1) : x === 'D' ? at(2) : during(at(3), { C: 0.2, B: 0.5, A: 0.75 }[x], { C: 0.4, B: 0.7, A: 0.95 }[x])), wrong = at(5) && !end, out = at(6) && !end ? at(6) : 0, weak = (at(4) || end) && k === 2;
  const Q = Object.fromEntries(V5.map((x) => [x, [chain[x][0] + 40 - (out && 'DE'.includes(x) ? 30 * out : 0), chain[x][1]]]));
  g.line(bend(Q.C, Q.A, 48), { c: 'blue', w: 3, o: out ? 1 - 0.85 * out : 1 }); g.line(bend(Q.E, Q[top], -0.4 * (Q.E[1] - Q[top][1])), { c: 'yellow', w: 3, o: out ? 1 - 0.85 * out : 1 });
  web(g, Q, DOWN, { edge: ([a, b]) => ({ w: 3, o: out && (a === 'C' || b === 'C') ? 1 - 0.85 * out : 1 }), vertex: (x) => ({ c: x === 'C' && weak ? 'red' : 'soft', o: x === 'C' ? 1 - 0.6 * out : 1 }) });
  V5.forEach((x, i) => { say(g, i + 1, Q[x][0] + 25, Q[x][1], { c: 'soft', size: 14 }); const y = chain[x][1], bad = wrong && 'DE'.includes(x), o = known(x) || (end ? 1 : 0); if (o) say(g, `low ${bad ? 1 : low[x]}`, 330, y, { c: bad ? 'red' : 'yellow', size: 17, bold: true, o }); });
  if (!at(1)) runner(g, [Q.B, Q.C, Q.D, Q.E, ...bend(Q.E, Q.C, -0.4 * 112).slice(0, 25)], at(0), { c: 'yellow' }); if (at(1) && !at(2)) runner(g, bend(Q.E, Q.C, -0.4 * 112), at(1), { c: 'ink' }); if (at(2) && !at(3)) runner(g, [Q.D, Q.E, ...bend(Q.E, Q.C, -0.4 * 112)], at(2), { c: 'ink' }); if (at(3) && !at(4)) runner(g, bend(Q.C, Q.A, 48), at(3), { c: 'ink' }); if (at(5) && !at(6)) runner(g, [...bend(Q.E, Q.C, -0.4 * 112), ...bend(Q.C, Q.A, 48)], at(5), { c: 'red' }); if (at(4) && !at(5)) g.dot(Q.C, { r: 13 + 5 * at(4), ring: true, c: 'red', w: 2 });
  left(g, 'number', Q.A[0] + 14, 12, { c: 'soft' }); if (end) say(g, k === 2 ? 'C is a weak spot' : 'no weak spot', 60, 270, { c: k === 2 ? 'red' : 'green', size: 14 });
});

// ---------- 10.3 A second cable
const P3 = { A: [36, 70], B: [36, 190], C: [110, 130], D: [190, 130], E: [270, 130], F: [350, 70], G: [350, 190], H: [190, 220] }, E3 = [['A', 'B'], ['B', 'C'], ['A', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['E', 'G'], ['D', 'H']], V3 = Object.keys(P3);
const weakLinks = (V, E) => E.filter((e) => pieces(V, E.filter((f) => f !== e)).length > pieces(V, E).length);
const second = film('What a second cable saves', [
  'Three cables in this network are bridges: C–D, D–E and D–H. Each is the only link between its two sides.',
  'Lay a second cable beside C–D. Cut one, and the other still holds. Two cables side by side already make a loop.',
  'A program that skips the vertex it came from overlooks this. At D it ignores both cables to C, and reports a bridge.',
  'So remember the cable you came by, not the vertex. Then the second cable counts as a climb to C.',
  'Now lay the new cable from B to F. It closes a loop with the whole way between them.',
  'All bridges on this way are gone at once. D–H does not lie on it, so it stays a bridge.',
  'Choose where the new cable from B ends. How many bridges are left?',
], [slide('k', 'from B to', 2, 7, 4, 1, (x) => V3[x])], (g, at, v) => {
  const end = at(6), far = end ? V3[roll(5, v.k, end)] : 'F', on = at(4) ? 1 : 0, E = on ? [...E3, ['B', far]] : E3, weak = weakLinks(V3, on && (at(4) === 1 || end) ? E : E3), way = back(hops(E3, 'B').up, far), way3 = at(1) && !at(4), isWeak = ([a, b]) => weak.some((e) => e[0] === a && e[1] === b) && !(way3 && a === 'C' && b === 'D');
  if (way3) g.line(bend(P3.C, P3.D, 17), { c: 'yellow', w: 4, upto: at(1) }); if (on) { const h = far === 'H' ? -26 : far === 'F' ? 118 : far === 'G' ? -72 : far === 'C' ? -20 : far === 'E' ? 95 : -52; g.line(bend(P3.B, P3[far], h), { c: 'yellow', w: 4, upto: end ? 1 : at(4) }); }
  web(g, P3, E3, { edge: (e) => ({ c: isWeak(e) ? 'red' : 'green', w: isWeak(e) ? 4 : 3, dash: isWeak(e) }), vertex: (x) => ({ c: on && (x === 'B' || x === far) ? 'yellow' : 'soft' }) });
  if (!at(1)) { const i = Math.min(2, Math.floor(3 * at(0))), e = [['C', 'D'], ['D', 'E'], ['D', 'H']][i]; g.dot(mix(P3[e[0]], P3[e[1]], 0.5), { r: 10 + 10 * ((3 * at(0)) % 1), ring: true, c: 'yellow', w: 2 }); }
  if (at(1) && !at(2)) runner(g, [P3.C, P3.D, ...bend(P3.D, P3.C, -17)], at(1), { c: 'ink' }); if (at(2) && !at(3)) { runner(g, [P3.B, P3.C, P3.D], at(2) * 1.2, { c: 'red' }); say(g, '“came from C”: skip both', 200, 270, { c: 'red', size: 16, o: at(2) }); } if (at(3) && !at(4)) { runner(g, [P3.C, P3.D, ...bend(P3.D, P3.C, -17)], at(3), { c: 'green' }); say(g, 'came by one cable: the other is free', 200, 270, { c: 'green', size: 16, o: at(3) }); }
  if (on) { runner(g, [...way.map((x) => P3[x])], end || at(5) || at(4), { c: 'ink' }); say(g, `${weak.length} ${weak.length === 1 ? 'bridge' : 'bridges'} left`, 200, 286, { c: weak.length ? 'red' : 'green', bold: true, size: 17 }); }
});

// ---------- 10.4 The pile of cables
const P4 = { A: [40, 60], B: [40, 180], C: [110, 120], D: [180, 120], E: [250, 60], F: [250, 180] }, PUSH = ['AB', 'BC', 'CA', 'CD', 'DE', 'EF', 'FD'], BLOCKS = [['DE', 'EF', 'FD'], ['CD'], ['AB', 'BC', 'CA']], TINT = ['green', 'yellow', 'blue'];
const pile = film('Peeling off the strong parts', [
  ['Walk depth first from A. Whenever you use a cable for the first time, put it on a pile.', 4],
  'Now you return from E to D. Nothing below E climbs past D. So D closes off a part.',
  'What belongs to it lies on top of the pile, down to the cable D–E. Take it off. That is one block.',
  'Return from D to C. Again nothing below climbs past C. Only C–D comes off: a bridge is a block of its own.',
  'Return from B to A, the start. The rest of the pile is the last block.',
  'Why does the pile never mix two parts? What is found later lies higher. And parts that are finished have already been taken off.',
  'Each cable is in one block. But C and D are each in two blocks: they are the weak spots.',
  'Go through the walk step by step.',
], [slide('s', 'step', 0, 10, 8)], (g, at, v) => {
  const end = at(7), s = end ? roll(0, v.s, end) : at(4) ? 10 : at(3) ? 9 : at(2) ? 8 : at(1) ? 7 : Math.floor(7.001 * at(0)), pushed = Math.min(7, s), gone = Math.max(0, s - 7), off = (e) => BLOCKS.findIndex((b) => b.includes(e)), fresh = !end && s > 7 ? [0, 0, at(2), at(3), at(4)][s - 6] : 1;
  const E = PUSH.map((e) => [e[0], e[1]]), step = !end && !at(1) ? (7 * at(0)) % 1 : 1;
  web(g, P4, E, { edge: (e, i) => { const b = off(PUSH[i]); return { c: b < gone ? TINT[b] : i < pushed ? 'ink' : 'faint', w: i < pushed ? 4 : 2 }; }, vertex: (x) => ({ c: at(6) && !end && 'CD'.includes(x) ? 'red' : (at(1) && !at(2) && x === 'D') || (at(3) && !at(4) && x === 'C') || (at(4) && !at(5) && x === 'A') ? 'yellow' : 'soft' }) });
  if (pushed < 7 && !end) g.line([P4[PUSH[pushed][0]], mix(P4[PUSH[pushed][0]], P4[PUSH[pushed][1]], step)], { c: 'yellow', w: 4 });
  say(g, 'pile', 345, 16, { c: 'soft', size: 14 }); PUSH.slice(0, pushed).forEach((e, i) => { const b = off(e), away = b < gone ? (b === gone - 1 ? fresh : 1) : 0; if (away < 1) { g.rect(318 + 60 * away, 236 - 32 * i, 54, 28, { c: b < gone ? TINT[b] : 'soft', fill: 0.25, w: 1.5, o: 1 - away }); say(g, `${e[0]}–${e[1]}`, 345 + 60 * away, 250 - 32 * i, { size: 15, o: 1 - away }); } });
  if (at(1) && !at(2)) runner(g, [P4.E, P4.D], at(1), { c: 'yellow' }); if (at(3) && !at(4)) runner(g, [P4.D, P4.C], at(3), { c: 'yellow' }); if (at(4) && !at(5)) runner(g, [P4.B, P4.A], at(4), { c: 'yellow' });
  if (at(5) && !at(6)) { const k = Math.min(6, Math.floor(7 * at(5))); g.dot(mix(P4[PUSH[k][0]], P4[PUSH[k][1]], 0.5), { r: 12, ring: true, c: 'yellow', w: 2.5 }); say(g, `${k + 1}: ${PUSH[k][0]}–${PUSH[k][1]}`, 345, 140, { c: TINT[off(PUSH[k])], size: 17 }); }
  if (at(6) && !end) ['C', 'D'].forEach((x) => g.dot(P4[x], { r: 14 + 9 * at(6), ring: true, c: 'red', w: 2 })); if (gone) say(g, `${gone} ${gone === 1 ? 'block' : 'blocks'}`, 145, 250, { size: 16, bold: true, c: TINT[gone - 1] });
});

// ---------- 10.5 The tree of strong parts
const P5 = { A: [30, 40], B: [30, 124], C: [92, 82], D: [160, 82], E: [220, 30], F: [284, 82], G: [220, 132], H: [160, 146], I: [350, 82] }, E5 = [['A', 'B'], ['B', 'C'], ['A', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['D', 'G'], ['D', 'H'], ['F', 'I']], V5b = Object.keys(P5), B5 = [['ABC', [48, 230], 'blue'], ['CD', [132, 230], 'soft'], ['DEFG', [236, 230], 'green'], ['DH', [184, 282], 'soft'], ['FI', [340, 230], 'soft']], K5 = { C: [92, 230], D: [184, 230], F: [290, 230] };
const tree = film('The tree of strong parts', [
  'This network has five blocks: a triangle, a square and three bridges. C, D and F are the weak spots.',
  'Draw a box for each block and a circle for each weak spot. Join them if the vertex belongs to the block.',
  'The result is always a tree. A loop of blocks would give a second way round everything in it, so it would be one single block.',
  'Now questions become easy. If D fails, how many pieces are left? D has three neighbours in the tree, so three.',
  'Which vertices can nobody avoid on the way from A to I? Exactly the circles between their boxes: C, D and F.',
  'So one walk through the network gives a small tree, and the tree answers all such questions.',
  'Let a vertex fail and count the pieces.',
], [slide('k', 'fails', 0, 8, 3, 1, (x) => V5b[x])], (g, at, v) => {
  const end = at(6), x = end ? V5b[roll(8, v.k, end)] : at(3) && !at(4) ? 'D' : '', t = end ? 1 : at(3), keep = V5b.filter((u) => u !== x), P = x ? pieces(keep, E5.filter(([a, b]) => a !== x && b !== x)) : [], hue = ['blue', 'green', 'yellow', 'pink'], of = (u) => P.findIndex((c) => c.includes(u)), road = ['C', 'D', 'F'];
  if (!x) B5.forEach(([names, , c], i) => { if (names.length > 2) blob(g, [...names].map((u) => P5[u]), { r: 20, c, o: during(at(0), i / 6, i / 6 + 0.3) }); });
  web(g, P5, E5, { edge: ([a, b]) => ({ w: 3, c: x ? hue[of(a === x ? b : a)] : 'soft', o: x && (a === x || b === x) ? 1 - 0.85 * t : 1 }), vertex: (u) => ({ c: x ? (u === x ? 'red' : hue[of(u)]) : road.includes(u) && at(0) > 0.7 ? 'red' : 'soft', o: u === x ? 1 - 0.6 * t : 1 }) });
  if (at(4) && !at(5)) runner(g, ['A', 'C', 'D', 'E', 'F', 'I'].map((u) => P5[u]), at(4), { c: 'ink' });
  const o = at(1); if (!o) return; const drop = (from, to) => mix(from, to, o), mid = (s) => { const q = [...s].map((u) => P5[u]); return [q.reduce((a, p) => a + p[0], 0) / q.length, q.reduce((a, p) => a + p[1], 0) / q.length]; };
  if (o === 1) B5.forEach(([names, p]) => Object.keys(K5).forEach((k) => { if (names.includes(k)) link(g, K5[k], p, { c: at(4) && !at(5) && names !== 'DH' ? 'yellow' : 'soft', w: 2.5, o: k === x ? 1 - 0.8 * t : 1 }); }));
  B5.forEach(([names, p, c]) => { const q = drop(mid(names), p), w = 12 + 9 * names.length; g.rect(q[0] - w / 2, q[1] - 12, w, 24, { c: 'back', fill: 1, w: 0, o }); g.rect(q[0] - w / 2, q[1] - 12, w, 24, { c: x && P.length ? hue[of([...names].find((u) => u !== x))] : c, fill: 0.3, w: 1.5, o }); say(g, names, q[0], q[1], { size: 13, o }); });
  Object.keys(K5).forEach((k) => { const q = drop(P5[k], K5[k]); node(g, k, q, { r: 12, c: k === x ? 'faint' : at(4) && !at(5) ? 'yellow' : 'red', o }); });
  if (at(2) && !at(3)) runner(g, [B5[0][1], K5.C, B5[1][1], K5.D, B5[2][1], K5.F, B5[4][1]], at(2), { c: 'ink' }); if (at(5) && !end) runner(g, [B5[4][1], K5.F, B5[2][1], K5.D, B5[1][1], K5.C, B5[0][1]], at(5), { c: 'ink' }); if (x) say(g, `${P.length} ${P.length === 1 ? 'piece' : 'pieces'}`, 330, 160, { c: P.length > 1 ? 'red' : 'green', bold: true, size: 17 });
});

// ---------- 10.6 Half as many cables as ends
const HUB = [[150, 145], [250, 145]], ring = (L) => range(L).map((i) => { const a = Math.PI + 0.35 + (2 * Math.PI * i) / L; return [200 + 170 * Math.cos(a), 145 + 118 * Math.sin(a)]; }), hubOf = (p) => (p[0] < 200 ? 0 : 1);
const ends = film('Half as many cables as ends', [
  'Shrink every part without bridges to a point. What remains is a tree, and its lines are the bridges.',
  'How many new cables make all bridges disappear? Every end of the tree needs at least one new cable, or its bridge stays.',
  'A cable has two ends. So 4 ends need at least 2 cables. Is that enough?',
  'Not if you join neighbours. The bridge in the middle lies on neither loop and stays.',
  'Go round the tree and number the ends. Join each with the one half a round further on: 1 with 3, 2 with 4.',
  'Why does this always work? Cutting a bridge leaves a run of neighbouring numbers on each side. The shorter run cannot contain both ends of a cable.',
  'So half as many cables as ends suffice, rounded up. Choose the number of ends.',
], [slide('n', 'ends', 3, 9, 6)], (g, at, v) => {
  const end = at(6), L = end ? roll(4, v.n, end) : 4, P = ring(L), pairs = at(4) || end ? range(Math.ceil(L / 2)).map((i) => [i, (i + Math.floor(L / 2)) % L]) : at(3) ? [[0, 3], [1, 2]] : [], t = end || at(4) || at(3), away = P.filter((p) => hubOf(p) === 0).length, single = away === 0 || away === L;
  const poor = at(3) && !at(4); link(g, HUB[0], HUB[1], { w: 4, c: poor ? 'red' : pairs.length && t === 1 ? 'green' : 'red', dash: !pairs.length || poor }); P.forEach((p) => link(g, HUB[hubOf(p)], p, { w: 4, c: pairs.length && t > 0.9 ? 'green' : 'red', dash: !(pairs.length && t > 0.9) }));
  pairs.forEach(([a, b]) => { const flat = poor || Math.abs(P[a][0] - P[b][0]) < 60; g.line(bend(P[a], P[b], poor ? (a === 0 ? -14 : 14) : flat ? 72 : 34), { c: 'yellow', w: 3, upto: t }); });
  HUB.forEach((p, i) => node(g, '', p, { c: 'soft', r: 10 })); P.forEach((p, i) => node(g, at(4) || end ? i + 1 : '', p, { c: at(1) ? 'blue' : 'soft', r: 13 }));
  if (!at(1)) runner(g, [P[0], HUB[hubOf(P[0])], HUB[1 - hubOf(P[0])], P.find((p) => hubOf(p) !== hubOf(P[0]))], at(0), { c: 'ink' }); if (at(1) && !at(2)) P.forEach((p) => g.dot(p, { r: 13 + 11 * at(1), ring: true, c: 'yellow', w: 2 })); if (at(2) && !at(3)) { const to = [[30, 286], [290, 286], [350, 286], [90, 286]], m = P.map((p, i) => mix(p, to[i], at(2))); link(g, m[0], m[3], { c: 'yellow', w: 3 }); link(g, m[1], m[2], { c: 'yellow', w: 3 }); m.forEach((p) => g.dot(p, { r: 5, c: 'yellow' })); say(g, '4 ends ÷ 2 = 2 cables', 192, 286, { c: 'yellow', size: 16, o: at(2) }); }
  if (at(5) && !end) { const x = 200, h = 118 * at(5); g.line([[x, 145 - h], [x, 145 + h]], { c: 'ink', w: 2, dash: true }); say(g, `${P.map((p, i) => [p, i + 1]).filter(([p]) => p[0] < 200).map((q) => q[1]).join(', ')}`, 30, 145, { c: 'blue', size: 16, o: at(5) }); say(g, `${P.map((p, i) => [p, i + 1]).filter(([p]) => p[0] >= 200).map((q) => q[1]).join(', ')}`, 370, 145, { c: 'blue', size: 16, o: at(5) }); }
  if (end) say(g, `${L} ends, ${Math.ceil(L / 2)} cables`, 200, 288, { c: 'yellow', bold: true, size: 16 });
});

// ---------- 10.7 Ears
const P7 = { A: [90, 90], B: [200, 60], C: [260, 150], D: [180, 230], E: [80, 190], F: [330, 70], G: [360, 170], H: [140, 145] }, LOOP7 = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['A', 'E']], EAR1 = [['B', 'F'], ['F', 'G'], ['C', 'G']], EAR2 = [['A', 'H'], ['D', 'H']], V7 = Object.keys(P7), E7 = [...LOOP7, ...EAR1, ...EAR2];
const ears = film('Always two ways round', [
  'Which networks survive the loss of any one vertex? Start with a loop. Take out a vertex, and a path is left: still one piece.',
  'Now add an ear: a new path that leaves the old part at B and comes back to it at C, another vertex.',
  'If B fails, the ear still hangs on C. If a vertex on the ear fails, both halves still hang on the old part.',
  'So you may add ears again and again. The network stays without a weak spot.',
  'But both ends must be different. An ear that starts and ends at D depends on D alone.',
  'And every network without a weak spot can be built like this, from one loop and ears. Its number of ears is edges minus vertices.',
  'That also means: any two vertices lie together on a loop, here G and E. There are always two ways without a common stop.',
  'Let a vertex fail.',
], [slide('k', 'fails', 0, 7, 2, 1, (x) => V7[x])], (g, at, v) => {
  const end = at(7), x = end ? V7[roll(7, v.k, end)] : at(2) && !at(3) ? (at(2) < 0.5 ? 'B' : 'F') : !at(1) && at(0) > 0.35 ? 'D' : '', t = end ? 1 : at(2) && !at(3) ? during(at(2), at(2) < 0.5 ? 0 : 0.5, at(2) < 0.5 ? 0.3 : 0.8) : during(at(0), 0.35, 0.7), e1 = at(1), e2 = at(3), bad = at(4) && !at(5), E = [...LOOP7, ...(e1 ? EAR1 : []), ...(e2 ? EAR2 : [])], seen = (u) => ('FG'.includes(u) ? e1 : u === 'H' ? e2 : 1), big = at(6) && !end ? [['B', 'F'], ['F', 'G'], ['C', 'G'], ['C', 'D'], ['D', 'E'], ['A', 'E'], ['A', 'B']] : [];
  const kind = (e) => (LOOP7.includes(e) ? 'blue' : EAR1.includes(e) ? 'yellow' : 'pink'), grow = (e) => { const list = EAR1.includes(e) ? ['BF', 'FG', 'CG'] : ['AH', 'DH'], i = list.indexOf(e[0] + e[1]), t0 = EAR1.includes(e) ? e1 : e2; return LOOP7.includes(e) ? 1 : during(t0, i / list.length, (i + 1) / list.length); };
  E.forEach((e) => { const [a, b] = e, back7 = e[0] + e[1] === 'CG' || e[0] + e[1] === 'DH', hot = big.some((f) => f[0] === a && f[1] === b); link(g, P7[back7 ? b : a], P7[back7 ? a : b], { c: hot ? 'green' : kind(e), w: hot ? 6 : 3.5, upto: grow(e), o: x && (a === x || b === x) ? 1 - 0.85 * t : 1 }); });
  if (bad) { const Q = [P7.D, [140, 275], [225, 278], P7.D]; range(3).forEach((i) => link(g, Q[i], Q[i + 1], { c: 'red', w: 3.5, upto: during(at(4), i / 4, (i + 1) / 4) })); [Q[1], Q[2]].forEach((p, i) => g.dot(p, { r: 9, c: 'red', o: during(at(4), 0.25 * (i + 1), 0.25 * (i + 1) + 0.1) })); say(g, 'without D it falls off', 320, 262, { c: 'red', o: during(at(4), 0.75, 1) }); }
  V7.forEach((u) => { const o = seen(u) ? during(seen(u), 0.2, 0.6) : 0; if (o) node(g, u, P7[u], { c: u === x ? 'red' : at(6) && !end && 'GE'.includes(u) ? 'yellow' : bad && u === 'D' ? 'red' : 'soft', o: u === x ? 1 - 0.6 * t : o }); });
  if (!at(1)) runner(g, ['C', 'B', 'A', 'E'].map((u) => P7[u]), at(0), { c: 'ink' });
  if (at(5) && !at(6)) { say(g, '10 edges − 8 vertices = 2 ears', 210, 282, { c: 'yellow', size: 16, o: at(5) }); runner(g, ['A', 'B', 'C', 'D', 'E', 'A'].map((u) => P7[u]), at(5), { c: 'ink' }); } if (at(6) && !end) runner(g, ['G', 'F', 'B', 'A', 'E'].map((u) => P7[u]), at(6), { c: 'ink' }); if (at(6) && !end) runner(g, ['G', 'C', 'D', 'E'].map((u) => P7[u]), at(6), { c: 'ink' });
  if (end) say(g, pieces(V7.filter((u) => u !== x), E7.filter(([a, b]) => a !== x && b !== x)).length === 1 ? 'still one piece' : 'it falls apart', 210, 282, { c: 'green', bold: true, size: 16 }); if (at(2) && !at(3)) say(g, `without ${x}: one piece`, 210, 282, { c: 'green', size: 16 });
});

export default { '10.1': past, '10.2': once, '10.3': second, '10.4': pile, '10.5': tree, '10.6': ends, '10.7': ears };
