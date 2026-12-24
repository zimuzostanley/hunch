// Chapter 8: two circles, the first meeting, trusted guesses, landmarks, shortcuts, ways that go up and then down, when preparing pays.
import { arrow, bend, beside, during, far, film, left, link, mix, node, range, roll, runner, say, slide, web } from './a-lib.js';

// ---------- 8.1 Two circles
const S1 = [140, 134], T1 = [260, 134], DOTS = range(31).flatMap((i) => range(22).map((j) => [14 + 12 * i + (j % 2) * 3, 8 + 12 * j])), inside = (c, r) => (p) => far(p, c) <= r;
const circles = film('Two small circles beat one big one', [
  'Every dot is a crossing. The search starts at S and settles crossings in order of distance.',
  'It knows nothing about T. So when it gets there, it has settled a full circle.',
  'Now search from both ends at once. The circles touch when each has gone half the way.',
  'Half the radius means a quarter of the area. Two quarters are one half. So the work is halved.',
  'If the map were a space with three directions, each ball would be only an eighth. Two eighths are a quarter.',
  'Must they meet in the middle? Let the circle round S take a larger or smaller share of the way.',
], [slide('p', 'share of S', 0, 100, 80, 5, (x) => `${x}%`)], (g, at, v) => {
  const end = at(5), two = at(2) || end, p = end ? 0.5 + (v.p / 100 - 0.5) * end : 0.5, one = at(1) ? 60 + 60 * at(1) : 60 * at(0), a = two ? 120 * p * (end ? 1 : at(2)) : one, b = two ? 120 * (1 - p) * (end ? 1 : at(2)) : 0, inS = inside(S1, a), inT = inside(T1, b), count = DOTS.filter((q) => inS(q) || (b && inT(q))).length;
  DOTS.forEach((q) => g.dot(q, { r: 2.6, c: inS(q) ? 'blue' : b && inT(q) ? 'pink' : 'faint' })); if (a > 1) g.dot(S1, { r: a, ring: true, c: 'blue', w: 2 }); if (b > 1) g.dot(T1, { r: b, ring: true, c: 'pink', w: 2 });
  if (at(3) && !end) { g.dot(S1, { r: 120 * at(3), ring: true, c: 'soft', w: 1.5, dash: true }); }
  node(g, 'S', S1, { c: 'blue' }); node(g, 'T', T1, { c: 'pink' });
  if (at(4) && !end) { say(g, 'flat map: 2 · 1/4 = 1/2', 110, 284, { size: 15, c: 'ink', o: at(4) }); say(g, 'space: 2 · 1/8 = 1/4', 300, 284, { size: 15, c: 'yellow', o: during(at(4), 0.4, 1) }); g.line([[210, 296], [210 + 180 * at(4), 296]], { c: 'yellow', w: 2 }); } else say(g, `${count} crossings settled`, 200, 284, { size: 16, bold: true, c: 'yellow' });
});

// ---------- 8.2 The first meeting is not the end
const P2 = { S: [44, 130], X: [200, 46], T: [356, 130], A: [140, 200], B: [260, 200] }, E2 = [['S', 'X', 5], ['X', 'T', 5], ['S', 'A', 3], ['A', 'B', 3], ['B', 'T', 3]];
const RUN = (() => { const d = [{ S: 0 }, { T: 0 }], done = [[], []], log = []; let best = Infinity; const top = (k) => Math.min(...Object.keys(d[k]).filter((x) => !done[k].includes(x)).map((x) => d[k][x])), snap = (u, k) => log.push({ d: d.map((x) => ({ ...x })), done: done.map((x) => [...x]), best, u, k, tops: [top(0), top(1)] }); snap(); for (let i = 0; i < 6; i++) { const k = top(0) < top(1) || (top(0) === top(1) && i % 2 === 0) ? 0 : 1, u = Object.keys(d[k]).filter((x) => !done[k].includes(x)).sort((a, b) => d[k][a] - d[k][b] || (a < b ? 1 : -1))[0]; done[k].push(u); E2.forEach(([a, b, w]) => [[a, b], [b, a]].forEach(([x, y]) => { if (x !== u) return; if (!(d[k][y] <= d[k][u] + w)) d[k][y] = d[k][u] + w; if (y in d[1 - k]) best = Math.min(best, d[k][u] + w + d[1 - k][y]); })); snap(u, k); } return log; })(), HALT = RUN.findIndex((s) => s.tops[0] + s.tops[1] >= s.best);
const meeting = film('The first meeting is not the end', [
  ['Search from S and from T in turn. Each side always settles its nearest open vertex.', 5],
  'Now X is settled from both sides. S X T costs 5 + 5 = 10. Is this the shortest way?',
  'No. S A B T costs only 9. But no vertex on it has been settled from both sides.',
  ['So watch the edges as well. When an edge joins the two sides, add left part, edge and right part. Keep the best sum.', 5],
  'When may we stop? A way not seen yet has to pass an open vertex on the left and an open vertex on the right.',
  'The next open vertices are at 5 and 5. So each unseen way costs at least 10, and 9 is already found. Stop.',
  'Go through the steps. The search may stop when both next labels together reach the best sum.',
], [slide('k', 'steps', 0, 6, 3)], (g, at, v) => {
  const end = at(6), k = end ? roll(HALT, v.k, end) : at(4) ? HALT : at(3) ? Math.min(HALT, Math.floor(HALT * at(3) + 0.001)) : at(1) ? 6 : Math.floor(6 * at(0) + 0.001), s = RUN[k], hot = at(2) && !at(3) ? ['SA', 'AB', 'BT'] : at(1) && !at(2) ? ['SX', 'XT'] : [], rule = at(3) || end;
  web(g, P2, E2, { edge: ([a, b]) => ({ c: hot.includes(a + b) ? 'yellow' : 'soft', w: hot.includes(a + b) ? 4 : 2 }), label: (e) => ({ s: e[2], c: 'ink', size: 15 }), vertex: (x) => { const l = s.done[0].includes(x), r = s.done[1].includes(x); return { c: l && r ? 'yellow' : l ? 'blue' : r ? 'pink' : 'soft' }; } });
  const tag = { S: [0, -25], T: [0, -25], X: [0, -25], A: [0, 25], B: [0, 25] }; for (const x in P2) { const a = s.d[0][x], b = s.d[1][x]; if (a !== undefined) say(g, a, P2[x][0] + tag[x][0] - (b === undefined ? 0 : 12), P2[x][1] + tag[x][1], { c: 'blue', bold: true, size: 16 }); if (b !== undefined) say(g, b, P2[x][0] + tag[x][0] + (a === undefined ? 0 : 12), P2[x][1] + tag[x][1], { c: 'pink', bold: true, size: 16 }); }
  if (hot.length) runner(g, (at(2) ? ['S', 'A', 'B', 'T'] : ['S', 'X', 'T']).map((x) => P2[x]), at(2) || at(1), { c: 'ink' }); if (hot.length) say(g, at(2) ? '3 + 3 + 3 = 9' : '5 + 5 = 10', 200, 262, { c: 'yellow', size: 16 });
  if (rule) { const [a, b] = s.tops; say(g, `best so far: ${s.best < 99 ? s.best : 'none'}`, 90, 262, { size: 16, c: 'yellow' }); if (at(4) || end) { say(g, `next labels: ${a} + ${b} = ${a + b}`, 280, 262, { size: 16, c: 'ink' }); if (k >= HALT && (at(5) || end)) say(g, a + b >= s.best ? 'stop' : '', 280, 284, { size: 15, c: 'green', bold: true }); } }
  if (at(4) && !end) { const t = at(5) || at(4); ['X', 'B', 'A'].forEach((x) => { if (!s.done[0].includes(x) && x in s.d[0]) g.dot(P2[x], { r: 13 + 2.5 * t, ring: true, c: 'blue', w: 2 }); if (!s.done[1].includes(x) && x in s.d[1]) g.dot(P2[x], { r: 13 + 5 * t, ring: true, c: 'pink', w: 2 }); }); runner(g, [P2.S, P2.X], t, { c: 'blue' }); runner(g, [P2.T, P2.X], t, { c: 'pink' }); }
});

// ---------- 8.3 When a guess can be trusted
const P3 = { S: [44, 120], B: [150, 206], A: [214, 60], T: [360, 120] }, E3 = [['S', 'A', 3], ['S', 'B', 1], ['B', 'A', 1], ['A', 'T', 3]];
const aim = (h, again) => { const d = { S: 0 }, done = [], log = []; for (;;) { const u = Object.keys(d).filter((x) => !done.includes(x)).sort((a, b) => d[a] + h[a] - d[b] - h[b] || (a < b ? -1 : 1))[0]; log.push(u); done.push(u); if (u === 'T') return { d, log }; E3.forEach(([a, b, w]) => { if (a !== u || d[b] <= d[u] + w) return; if (done.includes(b)) { if (!again) return; done.splice(done.indexOf(b), 1); } d[b] = d[u] + w; }); } };
const trust = film('When can a guess be trusted?', [
  'Every vertex carries a guess of how far T still is. A* always takes the vertex with the smallest label plus guess.',
  'Let B guess 9. That is too high: B waits too long, and T is reached over A for 6. The true distance is 5, over B.',
  'So never guess too high. Now B says 4, which is exact. But A says 0, so A is taken first, with label 3, and closed.',
  'Then B is taken and offers A a better label, 1 + 1 = 2. If closed means closed, the answer is still 6.',
  'One cure is to open A again. Then the answer is 5. A better cure is a guess that never causes this.',
  'The trouble sits on the edge from B to A. It costs 1, but the guess falls by 4. The guess must not fall faster than you pay.',
  'If every edge costs at least as much as the guess falls, a closed vertex is never improved. A* is then Dijkstra with other weights.',
  'Set the guesses of A and B.',
], [slide('a', 'guess of A', 0, 3, 1),slide('b', 'guess of B', 0, 9, 4)], (g, at, v) => {
  const end = at(7), h = { S: 0, A: end ? roll(3, v.a, end) : at(6) ? Math.round(3 * at(6)) : 0, B: end ? roll(4, v.b, end) : at(2) ? 4 : at(1) ? 9 : 0, T: 0 }, again = at(4) && !at(5), R = aim(h, again), n = at(1) && !end ? 9 : end ? 9 : 0, seen = R.log.slice(0, n), bad = h.B - h.A > 1, sum = at(2) && !at(3) ? 2 : 9;
  web(g, P3, E3, { directed: true, edge: ([a, b]) => ({ c: a + b === 'BA' && at(5) && bad ? 'red' : 'soft', w: a + b === 'BA' && at(5) ? 4 : 2 }), label: (e) => ({ s: e[2], c: 'ink', size: 15 }), by: { 1: 11 }, vertex: (x) => ({ c: seen.slice(0, sum).includes(x) ? 'green' : 'soft' }) });
  const off = { S: [0, 26], A: [0, -26], B: [0, 26], T: [0, 26] }; Object.keys(P3).forEach((x) => say(g, `guess ${h[x]}`, P3[x][0] + off[x][0], P3[x][1] + off[x][1], { c: 'blue', size: 15, o: at(0) }));
  if (n) { say(g, `taken: ${seen.slice(0, sum).join(' ')}`, 120, 262, { size: 16, c: 'green' }); if (sum > 4) say(g, `answer: ${R.d.T}${R.d.T === 5 ? '' : ', but 5 is right'}`, 292, 262, { size: 16, bold: true, c: R.d.T === 5 ? 'green' : 'red' }); }
  if (at(0) && !at(1)) runner(g, ['S', 'B', 'A', 'T'].map((x) => P3[x]), at(0), { c: 'yellow' }); if (at(1) && !at(2)) runner(g, ['S', 'A', 'T'].map((x) => P3[x]), at(1), { c: 'red' }); if (at(2) && !at(3)) runner(g, [P3.S, P3.A], at(2), { c: 'yellow' }); if (at(3) && !at(4)) runner(g, [P3.S, P3.B, P3.A], at(3), { c: 'yellow' }); if (again) runner(g, ['S', 'B', 'A', 'T'].map((x) => P3[x]), at(4), { c: 'green' });
  if (at(5) && !end) { runner(g, [P3.B, P3.A], at(6) || at(5), { c: 'ink' }); say(g, `pay 1, fall ${h.B - h.A}`, 246, 160, { c: bad ? 'red' : 'green', size: 15, o: at(5) }); }
  if (end) say(g, bad ? `B to A: pay 1, fall ${h.B - h.A}` : 'no edge falls too fast', 200, 286, { c: bad ? 'red' : 'green', size: 14 });
});

// ---------- 8.4 Landmarks
const V4 = [96, 190], T4 = [214, 120], d10 = (a, b) => Math.round(far(a, b) / 10), BEHIND = [311, 62], SIDEWAYS = [209, 246];
const landmark = film('What a landmark knows', [
  'How far is it from V to T, at least? Computing it exactly is the very work we want to save.',
  'Beforehand we stored, for every place, its distance to one landmark L. Draw the circle round L that runs through T.',
  'And the circle through V. Both radii are in the table, so no search is needed.',
  'Whoever goes from V to T must cross the ring between the two circles. So the way is at least as long as the ring is wide.',
  'The guess is exact when L lies straight behind T, seen from V.',
  'If V and T are equally far from L, the ring has no width, and the guess says nothing. So use several landmarks, spread round the edge of the map, and take the best guess.',
  'Drag L. Where is it useful, and where is it worthless?',
], null, (g, at, v) => {
  const end = at(6), M = end ? mix(SIDEWAYS, v.p, end) : at(5) ? mix(BEHIND, SIDEWAYS, at(5)) : mix([330, 150], BEHIND, at(4)), a = far(M, V4), b = far(M, T4), gap = Math.abs(d10(M, V4) - d10(M, T4));
  if (at(1)) g.dot(M, { r: at(1) < 1 ? b * at(1) : b, ring: true, c: 'pink', w: 2 }); if (at(2)) g.dot(M, { r: at(2) < 1 ? a * at(2) : a, ring: true, c: 'blue', w: 2 });
  link(g, V4, T4, { c: 'soft', dash: true, w: 2 }); if (at(3)) { const u = [(V4[0] - M[0]) / a, (V4[1] - M[1]) / a]; g.line([V4, [M[0] + u[0] * b, M[1] + u[1] * b]], { c: 'yellow', w: 5, upto: at(3) }); if (at(3) < 1) runner(g, [V4, T4], at(3), { c: 'ink' }); }
  if (at(1)) link(g, M, T4, { c: 'pink', w: 1.5, o: 0.6 * at(1) }); if (at(2)) link(g, M, V4, { c: 'blue', w: 1.5, o: 0.5 * at(2) }); if (!at(1)) runner(g, [V4, T4], at(0), { c: 'yellow' });
  node(g, 'V', V4, { c: 'blue' }); node(g, 'T', T4, { c: 'pink' }); if (at(1)) node(g, 'L', M, { c: 'green', o: at(1) });
  if (at(3)) g.rect(4, 6, 96, 90, { c: 'back', fill: 1, w: 0 });
  if (at(1)) left(g, `T to L: ${d10(M, T4)}`, 12, 18, { c: 'pink', size: 15, o: at(1) }); if (at(2)) left(g, `V to L: ${d10(M, V4)}`, 12, 38, { c: 'blue', size: 15, o: at(2) }); if (at(3)) { left(g, `at least ${gap}`, 12, 60, { c: 'yellow', size: 16, bold: true, o: at(3) }); if (at(4) || end) left(g, `true: ${d10(V4, T4)}`, 12, 82, { c: 'ink', size: 15 }); }
}, { state: { p: [330, 180] }, drag: [{ at: (v) => v.p, set: (v, p) => { v.p = [Math.max(16, Math.min(384, p[0])), Math.max(16, Math.min(284, p[1]))]; } }] });

// ---------- 8.5 Shortcuts
const P5 = { A: [30, 130], B: [115, 130], C: [200, 70], D: [285, 130], E: [370, 130] }, HUB = [200, 130], LEAF = range(5).map((i) => { const t = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [200 + 105 * Math.cos(t), 134 + 105 * Math.sin(t)]; });
const shortcut = film('Take out a crossing, keep the distances', [
  'On a long drive the small crossing C does not matter. Could we remove it from the map?',
  'Then the way from B over C to D is lost. It had length 2 + 2 = 4, and the direct road is longer: 5.',
  'So write a new edge from B to D with length 4. For everyone else, all distances stay as they were.',
  'Check first whether you need it. If a way of length 4 or less remained anyway, no new edge would be written.',
  'Go on like this. Without B, A gets an edge to D of length 6. Without D, A gets an edge to E of length 8.',
  'The order matters. Remove this hub first, and all its neighbours need to be joined to each other: 10 new edges.',
  'Remove the outer ones first, and nothing is needed at all. So unimportant vertices go first.',
  'Change the length of the direct road from B to D. When is a shortcut needed?',
], [slide('w', 'B to D', 1, 8, 2)], (g, at, v) => {
  const end = at(7), hub = (at(5) || at(6)) && !end;
  if (hub) { const first = !at(6), t = first ? at(5) : at(6); LEAF.forEach((p, i) => { const gone = first ? 1 - during(t, 0, 0.3) : i < Math.floor(t * 5.01) ? 0 : 1; link(g, HUB, p, { o: gone }); if (first) LEAF.slice(i + 1).forEach((q, j) => link(g, p, q, { c: 'green', w: 3, upto: during(t, 0.3 + 0.04 * (i * 2 + j), 0.6 + 0.04 * (i * 2 + j)) })); node(g, 'ABCDE'[i], p, { o: first ? 1 : gone }); }); node(g, 'H', HUB, { c: 'yellow', o: first ? 1 - during(t, 0, 0.3) : 1 }); if (!first) { const x = Math.min(4, Math.floor(t * 5)); if (t < 1) g.dot(LEAF[x], { r: 13 + 12 * (t * 5 - x), ring: true, c: 'red', w: 2 }); } say(g, first ? '10 new edges' : 'no new edge', 200, 284, { size: 16, bold: true, c: first ? 'red' : 'green', o: during(t, 0.4, 1) }); return; }
  const w = end ? roll(5, v.w, end) : at(3) && !at(4) ? (at(3) < 0.5 ? 5 : 3) : 5, need = w > 4, noC = end ? end : at(4) ? 1 : at(1), noB = at(4) && !end ? during(at(4), 0, 0.3) : 0, noD = at(4) && !end ? during(at(4), 0.55, 0.8) : 0;
  [['A', 'B', 1 - noB], ['D', 'E', 1 - noD], ['B', 'C', 1 - 0.85 * noC], ['C', 'D', 1 - 0.85 * noC]].forEach(([a, b, o]) => { link(g, P5[a], P5[b], { o, dash: 'C' === a || 'C' === b ? noC > 0.5 : false }); beside(g, '2', P5[a], P5[b], { c: 'ink', size: 15, o }); });
  link(g, P5.B, P5.D, { c: at(1) && !at(2) ? 'red' : at(3) && !at(4) && !need ? 'yellow' : 'soft', w: at(1) && !at(2) ? 3 : 2, o: 1 - noB }); beside(g, w, P5.B, P5.D, { by: -12, c: 'ink', size: 15, o: 1 - noB });
  if (at(1) && !at(2)) runner(g, [P5.B, P5.C, P5.D], at(1), { c: 'yellow' });
  const c1 = (end ? (need ? end : 0) : at(3) && !at(4) ? (need ? 1 : 0) : at(2)) * (1 - noB); if (c1) { const Q = bend(P5.B, P5.D, -46); g.line(Q, { c: 'green', w: 4, upto: c1 < 1 && !noB ? c1 : 1, o: 1 - noB }); say(g, '4', 200, 190, { c: 'green', bold: true, size: 17, o: 1 - noB }); }
  if (noB) { const t = during(at(4), 0.2, 0.5), o = 1 - noD; g.line(bend(P5.A, P5.D, -60), { c: 'green', w: 4, upto: t, o }); say(g, '6', 158, 204, { c: 'green', bold: true, size: 17, o: o * t }); const s = during(at(4), 0.75, 1); g.line(bend(P5.A, P5.E, -80), { c: 'green', w: 4, upto: s }); say(g, '8', 200, 224, { c: 'green', bold: true, size: 17, o: s }); }
  const o = { C: 1 - 0.85 * noC, B: 1 - noB, D: 1 - noD }; Object.keys(P5).forEach((x) => node(g, x, P5[x], { o: o[x] ?? 1, c: x === 'C' && !at(1) ? 'yellow' : 'soft' })); if (!at(1)) g.dot(P5.C, { r: 14 + 10 * at(0), ring: true, c: 'yellow', w: 2 });
  if (end || (at(3) && !at(4))) say(g, need ? `${w} is more than 4: write the shortcut` : `${w} is at most 4: no shortcut`, 200, 262, { size: 16, c: need ? 'green' : 'yellow' });
});

// ---------- 8.6 Up, then down
const RANK = [['S', 3], ['A', 1], ['B', 5], ['C', 2], ['D', 8], ['E', 4], ['F', 7], ['T', 6]], Q6 = RANK.map(([, h], i) => [30 + 48.5 * i, 262 - 28 * h]), GONE = [1, 3, 5];
const uphill = film('First up, then down', [
  'Draw each vertex at the height of its rank. The later it was removed, the higher it stands.',
  'A shortest way from S to T goes up and down, just as the ranks happen to be.',
  'Look at a valley, such as A. It was removed before both its neighbours. At that moment a shortcut was put in over it.',
  'The shortcut is just as long. So use it and leave the valley out. (Or there was another way, no longer. Then take that one.)',
  'Do this for every valley. In the end none is left: the way climbs to one highest vertex and then goes down.',
  'So each search needs only edges that lead upwards, one from S and one from T. They meet at the top.',
  'Take the valleys out one by one.',
], [slide('k', 'valleys removed', 0, 3, 1)], (g, at, v) => {
  const end = at(6), k = end ? 3 + (v.k - 3) * end : at(4) ? 1 + 2 * at(4) : at(3), show = at(5) && !end ? 3 : k, alive = (i) => { const j = GONE.indexOf(i); return j < 0 ? 1 : 1 - Math.max(0, Math.min(1, show - j)); }, climb = at(5) && !end;
  range(8).forEach((i) => g.line([[14, 262 - 28 * (i + 1)], [386, 262 - 28 * (i + 1)]], { c: 'faint', w: 1, o: 0.5 })); left(g, 'high rank', 8, 14, { c: 'soft' }); left(g, 'low rank', 8, 262, { c: 'soft' });
  Q6.slice(1).forEach((q, i) => { const o = Math.min(alive(i), alive(i + 1)); link(g, Q6[i], q, { c: at(1) ? 'yellow' : 'soft', w: at(1) ? 4 : 2, o: 0.15 + 0.85 * o, upto: at(1) && !at(2) ? 1 : 1 }); });
  GONE.forEach((i) => { const t = 1 - alive(i), first = i === 1 && at(2) && !at(3); if (t || first) link(g, Q6[i - 1], Q6[i + 1], { c: 'green', w: 4, upto: first ? at(2) : 1, o: first ? 1 : t }); });
  RANK.forEach(([x], i) => node(g, x, Q6[i], { o: 0.2 + 0.8 * alive(i), c: i === 1 && at(2) && !at(3) ? 'pink' : 'ST'.includes(x) ? 'yellow' : 'soft' })); if (at(1) && !at(2)) runner(g, Q6, at(1)); if (!at(1)) g.arrow([392, 250], [392, 250 - 220 * at(0)], { c: 'soft', w: 2 });
  if (climb) { runner(g, [Q6[0], Q6[2], Q6[4]], at(5), { c: 'blue', r: 8 }); runner(g, [Q6[7], Q6[6], Q6[4]], at(5), { c: 'pink', r: 8 }); g.dot(Q6[4], { r: 14 + 9 * at(5), ring: true, c: 'yellow', w: 2 }); }
  if (at(2)) say(g, `valleys left: ${GONE.filter((i) => alive(i) > 0.02).length}`, 200, 286, { size: 15, c: 'ink' });
});

// ---------- 8.7 When preparing pays
const WAYS = [['Dijkstra', 0, 10, 'pink'], ['landmarks', 150, 2, 'blue'], ['shortcuts', 300, 0.1, 'green']], X7 = (q) => 46 + 3.3 * q, cost = ([, p, c], q, k) => p * k + c * q;
const prepare = film('When does preparing pay?', [
  'A plain search needs no preparation. But every query costs the same large amount again.',
  'Landmarks cost something first: a table must be worked out. After that each query is cheap.',
  'Shortcuts cost even more at the start. Then a query costs almost nothing.',
  'So the number of queries decides. For few of them a plain search wins, for many the shortcuts.',
  'But roads change. After every change of the weights the preparation is due again, and that hurts the shortcuts most.',
  'Set how many queries there are, and how often the weights change in that time.',
], [slide('q', 'queries', 0, 100, 70, 5), slide('k', 'changes', 0, 3, 1)], (g, at, v) => {
  const end = at(5), k = end ? 1 + roll(0, v.k, end) : at(4) ? 1 + 2 * at(4) : 1, q = end ? 20 + (v.q - 20) * end : at(3) ? (at(4) ? 60 : 100 * at(3)) : 0, y = (c) => 250 - (c * 210) / 1250;
  g.arrow([46, 250], [392, 250], { c: 'soft' }); g.arrow([46, 250], [46, 22], { c: 'soft' }); say(g, 'queries', 360, 268, { c: 'soft' }); say(g, 'total cost', 46, 10, { c: 'soft' });
  const o = [at(0), at(1), at(2)], list = WAYS.map((w) => cost(w, q, k)), best = list.indexOf(Math.min(...list)); WAYS.forEach((w, i) => { if (!o[i]) return; const last = Math.min(100, (1290 - w[1] * k) / w[2]), hot = (at(3) || end) && i === best; if (last > 0) g.line([[X7(0), y(cost(w, 0, k))], [X7(last), y(cost(w, last, k))]], { c: w[3], w: hot ? 5 : 2.5, upto: o[i] }); });
  WAYS.forEach((w, i) => { if (o[i]) say(g, w[0], 86 + 84 * i, 264, { c: w[3], size: 14, o: o[i] }); });
  if (at(3) || end) { g.line([[X7(q), 250], [X7(q), 34]], { c: 'yellow', w: 1.5, dash: true }); WAYS.forEach((w, i) => { if (list[i] < 1290) g.dot([X7(q), y(list[i])], { r: i === best ? 7 : 4, c: w[3] }); }); say(g, `${Math.round(q)} queries: ${WAYS[best][0]}`, 200, 284, { size: 16, bold: true, c: WAYS[best][3] }); }
});

export default { '8.1': circles, '8.2': meeting, '8.3': trust, '8.4': landmark, '8.5': shortcut, '8.6': uphill, '8.7': prepare };
