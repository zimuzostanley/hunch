// Chapter 5: implications, one stroke, two passes, the pile and the low number, groups as single points, splicing, reading DNA.
import { arrow, between, blob, curve, during, film, left, link, mix, node, range, roll, row, runner, say, seg, slide, web } from './a-lib.js';

const outOf = (E) => (u) => E.filter((e) => e[0] === u).map((e) => e[1]).sort();
const reach = (E, s, skip = []) => { const seen = [s]; for (const u of seen) for (const x of outOf(E)(u)) if (!seen.includes(x) && !skip.includes(x)) seen.push(x); return seen; };
const groups = (V, E) => { const out = []; V.forEach((v) => { if (!out.some((c) => c.includes(v))) { const R = reach(E, v); out.push(V.filter((u) => R.includes(u) && reach(E, u).includes(v))); } }); return out; };

// ---------- 5.1 Clauses as arrows
const LP = { a: [80, 62], b: [200, 62], c: [320, 62], '¬a': [80, 186], '¬b': [200, 186], '¬c': [320, 186] }, not = (x) => (x[0] === '¬' ? x[1] : `¬${x}`), CL = [['a', 'b'], ['¬b', 'c'], ['¬c', 'a'], ['¬a', '¬b'], ['¬a', 'b']], LE = CL.flatMap(([p, q]) => [[not(p), q], [not(q), p]]), LB = { 4: -30, 5: -30, 6: 13, 1: 13, 0: 13, 7: 13 };
const models = (n) => range(8).filter((m) => CL.slice(0, n).every((cl) => cl.some((x) => { const i = 'abc'.indexOf(x.at(-1)); return ((m >> i) & 1) === (x[0] === '¬' ? 0 : 1); })));
const clauses = film('Rules of the form "one of these two"', [
  'Three rules. In each, at least one of the two things must be true. Is there a way to satisfy them all?',
  'Read the first rule differently: if a is false, then b must be true. And if b is false, then a must be true. Two arrows.',
  'Every rule gives two arrows, one the mirror image of the other.',
  'Follow the arrows from ¬a: then b, then c, then a. So if a is false, a is true. That cannot be, so a is true.',
  'That alone is no disaster. The rules fail only if a also leads to ¬a: then neither value is possible.',
  'If no such round trip exists, there is always a solution. In each pair choose the one that lies further along the arrows.',
  'Add more rules and see when a round trip closes.',
], [slide('n', 'rules', 3, 5, 4)], (g, at, v) => {
  const end = at(6), n = end ? roll(3, v.n, end) : 3, E = LE.slice(0, 2 * n), show = (i) => (i < 2 ? (end ? 1 : seg(at(1), i, 2)) : i < 6 ? (end ? 1 : seg(at(2), i - 2, 4)) : 1), chain = ['¬a', 'b', 'c', 'a'], M = models(n), sure = n === 3 ? ['a', 'b', 'c'] : ['a', '¬b', 'c'], pickd = at(5) || end;
  web(g, LP, E, { directed: true, bends: LB, edge: ([p, q], i) => { const k = chain.indexOf(p), hot = at(3) && !at(5) && !end && k >= 0 && chain[k + 1] === q; return { o: show(i) > 0 ? 1 : 0, upto: end && i >= 6 ? during(end, 0.4, 1) : show(i), c: hot && seg(at(3), k, 3) > 0.5 ? 'yellow' : i >= 6 ? 'pink' : 'soft', w: hot && seg(at(3), k, 3) > 0.5 ? 4 : 2 }; }, vertex: (x) => ({ o: at(0), r: 15, c: pickd && M.length && sure.includes(x) ? 'green' : at(3) && !pickd && chain.includes(x) ? (x === '¬a' ? 'red' : 'yellow') : 'soft' }) });
  CL.slice(0, n).forEach((c, i) => say(g, `${c[0]} or ${c[1]}`, 200 + (i - (n - 1) / 2) * 76, 246, { size: 15, c: i >= 3 ? 'pink' : 'ink', o: at(0) }));
  if (at(4) && !at(5)) curve(g, ...between(LP.a, LP['¬a'], 17), 26, { c: 'red', w: 3, dash: true, head: true, upto: at(4) }); if (at(3) && !at(4)) runner(g, [LP['¬a'], LP.b, LP.c, [200, 32], LP.a], at(3), { c: 'yellow' });
  if (at(3) && !at(5) && !end) say(g, at(4) ? 'with a way back from a: no solution' : '¬a leads to a, so a must be true', 200, 276, { c: at(4) ? 'red' : 'yellow', size: 14, o: at(4) || at(3) });
  if (pickd) say(g, M.length ? `true: ${sure.join(', ')}` : 'a leads to ¬a and back: no solution', 200, 276, { c: M.length ? 'green' : 'red', size: 15, o: Math.max(at(5), end) });
});

// ---------- 5.2 In one stroke
const HP = { A: [110, 214], B: [290, 214], C: [290, 118], D: [110, 118], E: [200, 40] }, HE = ['AB', 'BC', 'CD', 'DA', 'AC', 'CE', 'DE', 'BD'], HW = 'ABCDACEDB'.split('');
const stroke = film('Every street once, in one go', [
  'Can you draw this figure without lifting the pen and without going over a line twice?',
  'Look at one vertex while you draw. Each time you pass through it you use two of its lines: one in, one out.',
  'So a vertex you only pass through has an even number of lines. Count them.',
  'A and B have three. An odd number does not split into pairs, so the drawing must start or end there.',
  'A drawing has only two ends. With more than two odd vertices it cannot be done. With two, start at one of them.',
  ['Starting at A works. The pen can only get stuck at the other odd vertex.', 5],
  'Draw it line by line.',
], [slide('k', 'lines drawn', 0, 8, 8)], (g, at, v) => {
  const end = at(6), t = end ? v.k * end : at(5) * 8, deg = (x) => HE.filter((e) => e.includes(x)).length;
  HE.forEach((e) => link(g, HP[e[0]], HP[e[1]], { c: 'soft', w: 2, o: at(0) })); HW.slice(1).forEach((b, i) => { const u = Math.min(1, Math.max(0, t - i)); if (u > 0) link(g, HP[HW[i]], HP[b], { c: 'yellow', w: 5, upto: u }); });
  if (at(1) && !at(2)) { const a = [HP.C[0], HP.C[1]]; g.arrow(mix(HP.D, a, 0.45), mix(HP.D, a, 0.45 + 0.45 * at(1)), { c: 'green', w: 5 }); g.arrow(mix(a, HP.E, 0.12), mix(a, HP.E, 0.12 + 0.5 * at(1)), { c: 'green', w: 5 }); say(g, 'in', 230, 134, { c: 'green', size: 14, o: at(1) }); say(g, 'out', 272, 74, { c: 'green', size: 14, o: at(1) }); }
  if (at(3) && !at(4)) { [['A', 'D'], ['A', 'C'], ['B', 'C'], ['B', 'D']].forEach(([a, b]) => link(g, HP[a], mix(HP[a], HP[b], 0.4 * at(3)), { c: 'green', w: 5 })); link(g, HP.A, mix(HP.A, HP.B, 0.35 * at(3)), { c: 'red', w: 5 }); link(g, HP.B, mix(HP.B, HP.A, 0.35 * at(3)), { c: 'red', w: 5 }); say(g, 'one pair, and one line left over', 200, 262, { size: 15, c: 'red', o: at(3) }); }
  Object.keys(HP).forEach((x) => { const odd = deg(x) % 2, on = Math.max(at(2), 0); node(g, x, HP[x], { o: at(0), c: odd && at(3) ? 'red' : at(2) && !odd ? 'blue' : 'soft' }); const s = x === 'E' ? [0, -23] : x === 'A' || x === 'D' ? [-25, 0] : [25, 0]; say(g, deg(x), HP[x][0] + s[0], HP[x][1] + s[1], { size: 17, bold: true, c: odd ? 'red' : 'blue', o: on }); });
  if (t % 1 > 0.01) g.dot((() => { const i = Math.min(7, Math.floor(t)); return mix(HP[HW[i]], HP[HW[i + 1]], Math.min(1, t - i)); })(), { c: 'ink', r: 6 }); if (at(4) && !at(5)) say(g, 'odd vertices: 2, one for each end', 200, 262, { c: 'red', size: 15, o: at(4) }); if (t > 0) say(g, HW.slice(0, Math.floor(t) + 1).join(' '), 200, 262, { size: 17, c: 'yellow' });
});

// ---------- 5.3 Two passes
const KP = { A: [46, 48], B: [120, 104], C: [46, 160], D: [204, 48], E: [286, 48], F: [204, 160], G: [286, 160], H: [364, 104] }, KE = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'D'], ['D', 'E'], ['E', 'D'], ['C', 'F'], ['F', 'G'], ['G', 'F'], ['E', 'G'], ['D', 'H'], ['G', 'H']], KB = { 4: 9, 5: 9, 7: 9, 8: 9 }, KV = Object.keys(KP), KG = groups(KV, KE);
const closing = (() => { const seen = new Set(), out = []; const go = (u) => { seen.add(u); outOf(KE)(u).forEach((x) => { if (!seen.has(x)) go(x); }); out.push(u); }; KV.forEach((x) => { if (!seen.has(x)) go(x); }); return out; })(), REV = KE.map(([a, b]) => [b, a]);
const passes = (() => { const done = [], out = []; [...closing].reverse().forEach((s) => { if (!done.includes(s)) { const c = reach(REV, s, done); done.push(...c); out.push(c); } }); return out; })(), COL = ['yellow', 'green', 'pink', 'orange'];
const kosaraju = film('Two searches find the groups', [
  'Find the groups in which everyone can reach everyone. A search from A finds far too much: it runs on into the other groups.',
  'The trouble is leaking. A search would find exactly one group if there were no way out of it.',
  'First run a depth-first search and write down the order in which vertices close.',
  'The last to close is A. No arrow comes into its group from another group. Otherwise that other group would have closed later.',
  'Now turn every arrow round. The groups stay the same. No arrow came into the group of A, so now none goes out.',
  'So a search from A is trapped. It finds exactly the group of A. Put it aside.',
  'Go on with the last to close among the rest. What was left of its exits leads only to groups already put aside.',
  'Step through the second search.',
], [slide('k', 'groups found', 0, 4, 4)], (g, at, v) => {
  const end = at(7), turned = Math.max(at(4), end), k = end ? roll(1, v.k, end) : at(6) ? 1 + Math.round(3 * at(6)) : at(5) ? (at(5) > 0.6 ? 1 : 0) : 0, colour = (x) => { const i = passes.findIndex((c) => c.includes(x)); return i < k ? COL[i] : null; }, first = reach(KE, 'A');
  if (at(1) && !at(2)) KG.forEach((c) => blob(g, c.map((x) => KP[x]), { c: 'blue', r: 22, o: at(1) }));
  if (at(3) && !at(5)) blob(g, ['A', 'B', 'C'].map((x) => KP[x]), { c: 'yellow', r: 12 + 10 * at(3), o: at(3) });
  KE.forEach((e, i) => { const [a, b] = turned > 0.5 ? [e[1], e[0]] : e, h = (KB[i] ?? 0) * (turned > 0.5 ? -1 : 1), o = at(0) * (turned > 0 && turned < 1 ? Math.abs(2 * turned - 1) : 1), ca = colour(a), cb = colour(b), c = ca && ca === cb ? ca : ca || cb ? 'faint' : 'soft', [p, q] = between(KP[a], KP[b], 15); if (h) curve(g, p, q, h, { c, w: 2, head: true, o }); else g.arrow(p, q, { c, w: 2, o }); });
  KV.forEach((x) => { const i = first.indexOf(x), leak = at(0) * (1 - at(1)) * (seg(during(at(0), 0.3, 1), i, 8) > 0.5 ? 1 : 0); node(g, x, KP[x], { o: Math.max(at(0), 0.05), c: colour(x) ?? (leak && !at(1) ? 'red' : 'soft') }); });
  if (at(2) || end) { row(g, closing, 60, 214, 36, 28, (i) => ({ o: end || at(2) * 8 > i ? 1 : 0, c: colour(closing[i]) ?? (closing[i] === 'A' && at(3) && !at(5) ? 'yellow' : 'soft'), fill: colour(closing[i]) ? 0.4 : 0.12 }), 14); say(g, 'order of closing', 200, 258, { c: 'soft', o: Math.max(at(2), end) }); }
  if (at(5) || end) say(g, k ? `found: ${passes.slice(0, k).map((c) => [...c].sort().join('')).join(', ')}` : 'start at the right end', 200, 282, { size: 15, c: 'ink' }); if (at(4) && !at(5)) say(g, 'all arrows turned round', 200, 282, { size: 14, c: 'green', o: at(4) });
});

// ---------- 5.4 One pass, a pile and a low number
const TL = (() => { const id = {}, low = {}, pile = [], done = [], log = []; let t = 0; const save = (note) => log.push({ id: { ...id }, low: { ...low }, pile: [...pile], done: done.map((c) => [...c]), note }); const go = (u) => { id[u] = low[u] = ++t; pile.push(u); save(`${u} gets number ${t}`); outOf(KE)(u).forEach((x) => { if (!(x in id)) { go(x); if (low[x] < low[u]) { low[u] = low[x]; save(`${u} takes over ${low[u]} from ${x}`); } } else if (pile.includes(x)) { if (id[x] < low[u]) { low[u] = id[x]; save(`${u} sees ${x} on the pile: low ${low[u]}`); } } else save(`${u} sees ${x}, no longer on the pile: ignore`); }); if (low[u] === id[u]) { const c = pile.splice(pile.indexOf(u)); done.push(c); save(`${u}: low = number. Take off ${c.join(', ')}`); } }; KV.forEach((x) => { if (!(x in id)) go(x); }); return log; })();
const upTo = (re) => TL.findIndex((s) => re.test(s.note));
const tarjan = film('One search is enough, with a pile', [
  'The same groups in a single search. Number the vertices in the order they are found.',
  'Keep every vertex on a pile until its group is known. A vertex stays there even after the search has left it.',
  'Beside it, in yellow, a low number. It starts as the vertex’s own number. It drops when its branch sees an arrow to a smaller number on the pile.',
  'When a vertex is finished and low is still its own number, its branch leads to nothing earlier on the pile. It is the first of its group. Here H.',
  'The group is that vertex and everything after it on the pile. Take them off together. Here F and G.',
  'An arrow to a vertex that has left the pile is ignored. Its group was closed, so there is no way back from it.',
  'Step through the whole search.',
], [slide('k', 'steps', 0, TL.length - 1, TL.length - 1)], (g, at, v) => {
  const f = [0, 2, upTo(/sees . on the pile/), upTo(/low = number/), upTo(/Take off F/), upTo(/E sees G/)], end = at(6), b = [5, 4, 3, 2, 1].find((i) => at(i)) ?? 0, k = end ? roll(f[5], v.k, end) : b ? Math.round(mix([f[b - 1], 0], [f[b], 0], at(b))[0]) : 0, s = TL[k], colour = (x) => { const i = s.done.findIndex((c) => c.includes(x)); return i < 0 ? null : COL[i]; };
  web(g, KP, KE, { directed: true, bends: KB, edge: ([a, c]) => ({ o: at(0), c: colour(a) && colour(a) === colour(c) ? colour(a) : 'soft' }), vertex: (x) => ({ o: at(0), c: colour(x) ?? (s.pile.includes(x) ? 'blue' : 'soft') }) });
  const lowOn = at(2) || end; KV.forEach((x) => { if (!(x in s.id)) return; const d = KP[x][1] < 100 ? -24 : 24; say(g, s.id[x], KP[x][0] - (lowOn ? 9 : 0), KP[x][1] + (x === 'B' || x === 'H' ? -24 : d), { size: 15, bold: true }); if (lowOn) say(g, s.low[x], KP[x][0] + 10, KP[x][1] + (x === 'B' || x === 'H' ? -24 : d), { size: 15, bold: true, c: 'yellow' }); });
  const o = Math.max(at(1), end); row(g, range(8).map((i) => s.pile[i] ?? ''), 60, 208, 36, 28, (i) => ({ o, c: s.pile[i] ? 'blue' : 'faint', fill: s.pile[i] ? 0.35 : 0.03 }), 14); say(g, 'the pile', 200, 250, { c: 'soft', size: 12, o }); say(g, s.note, 200, 278, { size: 15, c: 'yellow', o });
  if (at(4) && !at(5)) ['F', 'G'].forEach((x, i) => { const p = mix([78 + 36 * (3 + i), 222], KP[x], at(4)); g.dot(p, { r: 17, ring: true, c: 'green' }); });
  if (lowOn) { left(g, 'number', 262, 250, { size: 13 }); left(g, 'low', 318, 250, { size: 13, c: 'yellow' }); }
});

// ---------- 5.5 Groups as single points
const SP = { P: [58, 62], Q: [58, 206], M: [186, 134], X: [324, 50], Y: [344, 134], Z: [324, 218] }, SE = [['P', 'M'], ['Q', 'M'], ['P', 'X'], ['M', 'X'], ['M', 'Y'], ['Q', 'Z']], NEW = [['X', 'P'], ['Z', 'Q'], ['Y', 'Q']], SIZE = { P: 3, Q: 2, M: 4, X: 2, Y: 3, Z: 3 };
const points = film('Shrink every group to a point', [
  'Six groups. Inside each, everyone can reach everyone. Between groups the arrows lead one way only.',
  'For reaching, a group behaves like a single vertex. Get into it anywhere, and you can leave it anywhere. So shrink it.',
  'What remains has no cycle. Some points have no arrow in, some have no arrow out.',
  'How many arrows make everything reachable from everywhere? Each point without an arrow in needs one: 2. Each without an arrow out needs one: 3.',
  'One new arrow can serve both: from a point without a way out to one without a way in. So 3 are needed.',
  ['And 3 are enough here: from any point you reach the right side, and from there you come back to the left.', 4],
  'Add them one at a time and count the groups.',
], [slide('k', 'new arrows', 0, 3, 3)], (g, at, v) => {
  const end = at(6), t = at(1), kk = end ? v.k * end : 3 * at(5), k = Math.floor(kk + 0.001), V = Object.keys(SP), E = [...SE, ...NEW.slice(0, k)], C = groups(V, E), big = C.find((c) => c.length > 1), R = 24 - 9 * t;
  SE.forEach(([a, b]) => arrow(g, SP[a], SP[b], { r: R + 3, o: at(0) })); NEW.forEach(([a, b], i) => { const d = [9, 9, -2][i], u = Math.min(1, Math.max(0, kk - i)), [p, q] = between([SP[a][0], SP[a][1] + d], [SP[b][0], SP[b][1] + d], 17); if (u > 0) curve(g, p, q, [16, 16, 8][i], { c: 'green', w: 3, head: true, upto: u }); });
  V.forEach((x) => { const src = !SE.some((e) => e[1] === x), sink = !SE.some((e) => e[0] === x), c = big?.includes(x) ? 'yellow' : (at(2) && !at(5) && !end) && (src || sink) ? (src ? 'blue' : 'pink') : 'soft'; if (t < 1) { g.dot(SP[x], { r: R, ring: true, c: 'blue', o: at(0) }); range(SIZE[x]).forEach((i) => { const a = (i * 2 * Math.PI) / SIZE[x]; g.dot([SP[x][0] + 12 * (1 - t) * Math.cos(a), SP[x][1] + 12 * (1 - t) * Math.sin(a)], { r: 4, c: 'soft', o: at(0) }); }); } if (t > 0.4) node(g, '', SP[x], { r: 14, c, o: during(t, 0.4, 1) }); });
  if (at(2) && !at(5) && !end) { say(g, 'no way in', 58, 134, { c: 'blue', size: 14, o: at(2) }); say(g, 'no way out', 340, 276, { c: 'pink', size: 14, o: at(2) }); } if (at(3) && !at(5) && !end) say(g, at(4) ? 'at least max(2, 3) = 3' : '2 arrows in, 3 arrows out', 186, 276, { size: 15, c: 'yellow', o: at(4) || at(3) }); if (k || end) say(g, C.length === 1 ? 'one group' : `${C.length} groups`, 186, 276, { size: 15, c: C.length === 1 ? 'green' : 'yellow' });
});

// ---------- 5.6 Splicing round trips
const CP = { A: [46, 150], B: [108, 62], C: [182, 116], D: [114, 208], E: [252, 46], F: [292, 134], G: [366, 184], H: [274, 216] }, CE = ['AB', 'BC', 'CD', 'DA', 'CE', 'EF', 'FC', 'FG', 'GH', 'HF'], TOUR = 'ABCEFGHFCDA'.split('');
const splice = film('Round trips, spliced together', [
  'Every vertex here has an even number of edges. So there is a round trip that uses every edge once. How do you find it?',
  'Just walk, never using an edge twice. You cannot get stuck anywhere but at the start: every other vertex you enter has a free edge left.',
  'Back at A, but edges are left over. The trip used an even number at each vertex, so an even number is left at each.',
  'Some vertex on the trip has free edges, here C. Walk from there. That walk must come back to C.',
  'Splice it in: on arriving at C, take the detour first, then go on as before.',
  'Again at F. Each edge is walked once and each splice is quick, so the time grows with the number of edges only.',
  'Follow the finished trip.',
], [slide('k', 'edges walked', 0, 10, 10)], (g, at, v) => {
  const end = at(6), t = end ? v.k * end : 0, part = [['AB', 'BC', 'CD', 'DA'], ['CE', 'EF', 'FC'], ['FG', 'GH', 'HF']], prog = [at(1), at(3), at(5)], cols = ['blue', 'yellow', 'green'];
  CE.forEach((e) => link(g, CP[e[0]], CP[e[1]], { o: at(0) })); part.forEach((p, i) => p.forEach((e, j) => { const u = seg(prog[i], j, p.length); if (u > 0) link(g, CP[e[0]], CP[e[1]], { c: cols[i], w: 5, upto: u, o: end ? 0.35 : 1 }); }));
  if (end) TOUR.slice(1).forEach((b, i) => { const u = Math.min(1, Math.max(0, t - i)); if (u > 0) link(g, CP[TOUR[i]], CP[b], { c: 'pink', w: 5, upto: u }); });
  if (at(2) && !at(3)) CE.slice(4).forEach((e) => link(g, CP[e[0]], CP[e[1]], { c: 'yellow', w: 3, dash: true, o: at(2) })); const hot = at(5) && !end ? 'F' : at(3) && !at(5) ? 'C' : at(1) && !at(3) ? 'A' : null;
  Object.keys(CP).forEach((x) => node(g, x, CP[x], { o: at(0), c: x === hot ? 'yellow' : 'soft' }));
  const s = end ? TOUR.slice(0, Math.floor(t) + 1) : at(5) >= 0.99 ? TOUR : at(4) ? 'ABCEFCDA'.split('') : at(1) >= 0.99 ? 'ABCDA'.split('') : [], fresh = at(5) >= 0.99 ? [5, 6, 7] : [3, 4, 5]; s.forEach((x, i) => say(g, x, 200 + (i - (s.length - 1) / 2) * 24, 260, { size: 18, c: end ? 'pink' : at(4) && fresh.includes(i) ? (at(5) >= 0.99 ? 'green' : 'yellow') : 'ink', o: at(4) && !at(5) && fresh.includes(i) ? at(4) : 1 }));
});

// ---------- 5.7 Reading DNA
const DP = { AT: [38, 104], TG: [118, 104], GG: [192, 44], GC: [266, 104], CG: [244, 192], GT: [136, 192], CA: [352, 104] }, READS = ['TGG', 'CGT', 'GCA', 'ATG', 'GTG', 'GGC', 'TGC', 'GCG'], WAYS = ['ATGGCGTGCA', 'ATGCGTGGCA'], DE = READS.map((s) => [s.slice(0, 2), s.slice(1)]);
const dna = film('Putting a torn text together', [
  'A strand of DNA was read in pieces of three letters. The pieces arrive in no order. What was the strand?',
  'Pieces that follow each other share two letters. So make every pair of letters a vertex, and every piece an arrow from its first pair to its last pair.',
  'The strand is then a walk that uses every arrow exactly once: a drawing in one stroke. That is easy to find.',
  ['Start at AT, the only vertex with one arrow more going out than coming in, and walk.', 5],
  'But there is a second walk. TG occurs twice in the strand, and at TG either way on may come first.',
  'Pieces of three letters cannot tell which. Pieces long enough to reach across the repeat can.',
  'Compare the two walks.',
], [slide('k', 'arrows walked', 0, 8, 8), slide('w', 'walk', 0, 1, 1, 1, (w) => (w ? 'second' : 'first'))], (g, at, v) => {
  const end = at(6), way = WAYS[end ? v.w : at(4) ? 1 : 0], t = end ? v.k * end : at(4) ? 8 * at(4) : 8 * at(3), at_ = (i) => [40 + (i % 4) * 88, 60 + Math.floor(i / 4) * 80], go = Math.max(at(1), end);
  READS.forEach((s, i) => { const [a, b] = DE[i], u = during(go, i / 12, i / 12 + 0.34), home = at_(i), m = mix(DP[a], DP[b], 0.5), k = [...Array(8).keys()].findIndex((j) => way.slice(j, j + 3) === s), used = Math.min(1, Math.max(0, t - k)); if (u < 1) { const p = mix(home, m, u); g.rect(p[0] - 2, p[1] - 14, 52, 28, { c: 'blue', fill: 0.2, o: at(0) * (1 - during(u, 0.7, 1)) }); say(g, s, p[0] + 24, p[1], { size: 16, o: at(0) * (1 - during(u, 0.7, 1)) }); } if (u > 0) { const [p, q] = between(DP[a], DP[b], 20); g.arrow(p, q, { c: 'soft', w: 2, o: u }); if (used > 0) g.arrow(p, q, { c: at(4) && !end ? 'pink' : end && v.w ? 'pink' : 'yellow', w: 5, upto: used }); } });
  Object.keys(DP).forEach((x) => node(g, x, DP[x], { r: 17, o: during(go, 0, 0.3), c: (at(4) && !at(5) && x === 'TG') ? 'yellow' : 'blue' }));
  if (at(2)) { const n = 2 + Math.floor(t); say(g, t > 0 ? way.slice(0, n) : '? ? ? ? ? ? ? ? ? ?', 200, 250, { size: 20, bold: true, c: way === WAYS[1] ? 'pink' : 'yellow', o: at(2) }); } if (at(5) || end) say(g, `${WAYS[0]}  or  ${WAYS[1]}`, 200, 280, { size: 14, c: 'soft', o: Math.max(at(5), end) });
});

// ---------- 5.8 How many pieces
const QP = { A: [50, 60], B: [130, 40], C: [106, 128], D: [44, 190], E: [212, 74], F: [300, 44], G: [270, 136], H: [186, 200], I: [350, 196] }, QE = ['AB', 'EF', 'BC', 'CA', 'FG', 'GE', 'DC', 'GH'];
const together = (k) => { const c = {}; Object.keys(QP).forEach((x) => { c[x] = x; }); QE.slice(0, k).forEach(([a, b]) => { const from = c[b], to = c[a]; Object.keys(c).forEach((x) => { if (c[x] === from) c[x] = to; }); }); return c; }, piecesAt = (k) => new Set(Object.values(together(k))).size;
const piecesFilm = film('How many pieces', [
  'Nine vertices, no edges yet. Every vertex is a piece of its own: nine pieces.',
  'An edge between two pieces joins them. Each such edge leaves one piece fewer.',
  'An edge inside a piece joins nothing new. It only closes a loop, and the count stays.',
  'So no edge lowers the count by more than one. Eight edges here, two of them closed a loop: 9 − 6 = 3 pieces.',
  'To count the pieces of a finished graph, start a search anywhere. It lights up exactly one piece.',
  ['Start again at any vertex still dark. The number of starts is the number of pieces, and every edge is looked at only twice.', 4],
  'Add the edges one at a time. Which of them close a loop?',
], [slide('k', 'edges', 0, 8, 8)], (g, at, v) => {
  const end = at(6), t = end ? v.k * end : at(3) ? 4 + 4 * at(3) : at(2) ? 3 + at(2) : 3 * at(1), k = Math.floor(t + 0.001), loops = [3, 5], order = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'], lit = at(5) ? 4 + Math.round(5 * at(5)) : 4 * at(4), cols = { A: 'yellow', E: 'green', I: 'pink' }, home = (x) => ('ABCD'.includes(x) ? 'A' : x === 'I' ? 'I' : 'E');
  QE.forEach(([a, b], i) => { const u = Math.min(1, Math.max(0, t - i)); if (u > 0) link(g, QP[a], QP[b], { c: loops.includes(i) ? 'red' : 'soft', w: loops.includes(i) ? 3 : 2, upto: u }); });
  order.forEach((x, i) => { const on = !end && at(4) && i < lit; node(g, x, QP[x], { o: at(0), c: on ? cols[home(x)] : 'blue' }); if (on && x in cols) g.dot(QP[x], { r: 20, ring: true, c: cols[x] }); });
  say(g, at(4) && !end ? `starts: ${lit >= 9 ? 3 : lit > 4 ? 2 : 1}` : `edges ${k}     pieces ${piecesAt(k)}`, 200, 262, { size: 17, c: 'yellow', o: at(0) });
});

// ---------- 5.9 Past a repeat
const RP = { AC: [36, 90], CG: [102, 90], GA: [176, 90], AT: [264, 90], TG: [220, 164], TC: [330, 90], CC: [376, 150] }, RE = [['AC', 'CG'], ['CG', 'GA'], ['GA', 'AT'], ['AT', 'TG'], ['TG', 'GA'], ['AT', 'TC'], ['TC', 'CC']], strandOf = (c) => `AC${'GAT'.repeat(c)}CC`;
const repeats = film('Seeing past a repeat', [
  'This strand holds the block GAT three times in a row. Cut it into pieces of three letters and draw the graph, as before.',
  'Read the strand as a walk. Every copy of the block after the first is one more trip round the same loop.',
  'Now the machine says only which pieces occur, not how often. Two copies, three or four: the seven pieces are the same.',
  'A longer piece would help, if it reached across the whole stretch. Real repeats can run for thousands of letters.',
  'So read only the two ends of a long piece. The middle stays unknown, but you know how far apart the ends lie.',
  'Here ACG and TCC begin 10 places apart. One place would remain without the block, and each copy adds 3. So there are 3 copies.',
  'Change the number of copies. The pieces stay the same, only the distance grows.',
], [slide('c', 'copies of GAT', 2, 6, 4)], (g, at, v) => {
  const end = at(6), c = end ? roll(3, v.c, end) : at(2) && !at(3) ? 2 + Math.min(2, Math.floor(at(2) * 3)) : 3, s = strandOf(c), n = s.length, w = Math.min(24, 372 / n), x0 = 200 - (n * w) / 2, X = (i) => x0 + i * w, Y = 222, pairs = range(n - 1).map((i) => s.slice(i, i + 2)), T = at(1) * (1 - Math.min(1, at(2) * 9)) * (n - 2), k = Math.floor(T);
  RE.forEach(([a, b]) => { const on = T > 0 && k < n - 2 && pairs[k] === a && pairs[k + 1] === b, loop = ['GA', 'AT', 'TG'].includes(a) && ['GA', 'AT', 'TG'].includes(b); arrow(g, RP[a], RP[b], { r: 18, o: at(0), c: on ? 'yellow' : loop && at(1) ? 'pink' : 'soft', w: on ? 5 : loop && at(1) ? 3 : 2 }); }); Object.keys(RP).forEach((x) => node(g, x, RP[x], { r: 16, o: at(0), c: T > 0 && pairs[k] === x ? 'yellow' : 'blue' }));
  range(n).forEach((i) => { const inside = i >= 2 && i < n - 2, hot = T > 0 && i >= k && i < k + 3, slot = at(3) && !at(4) ? i >= 2 + 5 * at(3) && i < 5.01 + 5 * at(3) : false, ends = at(4) || end, seen = i < 3 || i >= n - 3; g.rect(X(i), Y, w - 2, 28, { c: hot || slot ? 'yellow' : ends && seen ? 'green' : inside ? 'pink' : 'soft', fill: hot || slot ? 0.5 : ends && seen ? 0.4 : 0.15, o: at(0) }); say(g, ends && !seen && !end ? '?' : s[i], X(i) + (w - 2) / 2, Y + 14, { size: Math.min(15, w * 0.7), o: at(0) }); });
  if (T > 0 || (at(1) && !at(2))) say(g, `trips round the loop: ${Math.max(0, Math.min(2, Math.floor((T - 1.99) / 3)))}`, 200, 200, { c: 'pink', size: 14, o: at(1) }); if ((at(2) && !at(3)) || end) say(g, `${c} copies, still 7 different pieces`, 200, 24, { c: 'yellow', size: 15, o: end || at(2) }); if (at(3) && !at(4)) say(g, 'a piece inside the stretch cannot tell where it is', 200, 270, { c: 'yellow', size: 14, o: at(3) });
  const d = Math.max(at(4), end); if (d) { g.line([[X(0) + 2, 262], [mix([X(0), 0], [X(n - 3), 0], d)[0], 262]], { c: 'green', w: 3 }); say(g, at(5) || end ? `${n - 3} places = 1 + 3 · ${c}` : `${n - 3} places`, 200, 280, { c: 'green', size: 15, o: d }); }
  const jumps = (end ? 1 : at(5)) * c; range(c).forEach((i) => { const q = Math.min(1, jumps - i); if (q > 0) g.line([[X(1 + 3 * i) + 4, 262], [X(1 + 3 * i) + 4 + (3 * w - 6) * q, 262]], { c: 'pink', w: 6 }); }); // one bar for each copy
});

export default { '5.9': repeats, '5.8': piecesFilm, '5.1': clauses, '5.2': stroke, '5.3': kosaraju, '5.4': tarjan, '5.5': points, '5.6': splice, '5.7': dna };
