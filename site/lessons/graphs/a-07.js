// Chapter 7: heights that cancel, rounds, a broken promise, loops below zero, strings, old notes in a heap, wide heaps, two copies of a map.
import { arrow, back, beside, between, bend, during, film, link, mix, node, range, roll, row, runner, say, slide, sum, web, along } from './a-lib.js';

const minus = (x) => String(x).replace('-', '−'), P = { S: [40, 116], A: [146, 46], B: [146, 192], C: [264, 46], T: [360, 116] };
const E = [['S', 'A', 4], ['S', 'B', 2], ['B', 'A', 1], ['A', 'C', 3], ['A', 'T', 6], ['B', 'T', 5], ['C', 'T', 2]], with1 = (w) => E.map((e) => (e[0] === 'B' && e[1] === 'A' ? ['B', 'A', w] : e)), N1 = with1(-1);
const on = (way, [a, b]) => way.some((x, i) => x === a && way[i + 1] === b), signed = (x) => (x < 0 ? ` − ${-x}` : ` + ${x}`), wt = (L, a, b) => L.find((e) => e[0] === a && e[1] === b)[2], addUp = (L, way) => sum(way.slice(1).map((x, i) => wt(L, way[i], x)));

// ---------- 7.1 Heights
const H0 = { S: 0, A: 1, B: 2, C: 4, T: 6 }, HP = { S: [-24, 0], A: [0, -24], B: [0, 24], C: [0, -24], T: [24, 0] }, LONG = ['S', 'B', 'A', 'C', 'T'], SHORT = ['S', 'B', 'T'];
const heights = film('Weights can change without changing the winner', [
  'One edge is negative, so Dijkstra cannot be trusted. Can we get rid of the minus sign without changing which way is the shortest?',
  'Adding 1 to every edge fails. The way with four edges pays 4 more, the way with two edges only 2 more. The order turns round.',
  'Instead give every vertex a height. An edge now costs its weight, plus the height where it starts, minus the height where it ends.',
  'Follow a way. Each height in the middle is taken away once and added once. Only the heights of S and T are left.',
  'So every way from S to T changes by the same amount. The shortest stays the shortest.',
  'Which heights remove the minus signs? The shortest distances from S. No edge offers a better way, so no edge falls below 0.',
  'The edges that now cost 0 are exactly those that lie on shortest ways from S.',
  'Move the height of A. What comes in gets cheaper, what goes out gets dearer, and soon something is negative.',
], [slide('h', 'height of A', -3, 5, 4)], (g, at, v) => {
  const end = at(7), h = { ...H0, A: end ? 1 + (v.h - 1) * end : 1 }, w = N1.map((e) => e[2] + h[e[0]] - h[e[1]]), show = at(5) || end, plain = at(1) && !at(2), hot = at(3) && !at(4) ? LONG : null;
  web(g, P, N1, { directed: true, edge: (e, i) => ({ o: at(0), c: hot && on(hot, e) ? 'yellow' : show && w[i] < -0.01 ? 'red' : (at(6) || end) && Math.abs(w[i]) < 0.05 ? 'green' : 'soft', w: (hot && on(hot, e)) || ((at(6) || end) && Math.abs(w[i]) < 0.05) ? 4 : 2 }), label: (e, i) => { const x = plain ? e[2] + Math.round(at(1)) : show ? Math.round((e[2] + (w[i] - e[2]) * Math.max(at(5), end)) * 10) / 10 : e[2]; return { s: minus(x), c: x < 0 ? 'red' : show || plain ? 'yellow' : 'ink', size: 14, o: at(0) }; }, by: { 0: -11, 1: 11, 2: -13 }, at: { 4: 0.45 }, vertex: () => ({ o: at(0) }) });
  if (at(2)) Object.keys(P).forEach((x) => say(g, minus(Math.round(h[x] * 10) / 10), P[x][0] + HP[x][0], P[x][1] + HP[x][1], { c: 'blue', bold: true, size: 16, o: at(2) }));
  if (plain) { say(g, 'S B T: 7, now 9', 110, 252, { c: 'pink', o: at(1) }); say(g, 'S B A C T: 6, now 10', 285, 252, { c: 'yellow', o: at(1) }); }
  if (at(2) && !at(3)) say(g, 'B to A: −1 + 2 − 1 = 0', 200, 252, { c: 'yellow', size: 15, o: at(2) });
  if (hot) { runner(g, LONG.map((x) => P[x]), at(3)); say(g, '+0 −2   +2 −1   +1 −4   +4 −6', 200, 250, { c: 'blue', size: 15, o: during(at(3), 0, 0.4) }); say(g, 'together: 0 − 6', 200, 276, { c: 'blue', size: 15, o: during(at(3), 0.6, 1) }); }
  if (at(4) && !at(5)) { runner(g, LONG.map((x) => P[x]), at(4), { c: 'yellow' }); runner(g, SHORT.map((x) => P[x]), at(4), { c: 'pink' }); say(g, 'S B T: 7 − 6 = 1', 110, 252, { c: 'pink' }); say(g, 'S B A C T: 6 − 6 = 0', 285, 252, { c: 'yellow' }); }
  if (at(5) && !at(6)) say(g, 'heights = distances from S', 200, 252, { c: 'blue', o: at(5) }); if (at(6) && !end) runner(g, LONG.map((x) => P[x]), at(6), { c: 'green' });
  if (end) say(g, w.some((x) => x < -0.01) ? 'negative again' : 'nothing negative', 200, 252, { c: w.some((x) => x < -0.01) ? 'red' : 'green', size: 15 });
});

// ---------- 7.2 Rounds
const RP = { S: [36, 100], A: [118, 100], B: [200, 100], C: [282, 100], D: [364, 100] }, RE = [['C', 'D', 2], ['B', 'C', -3], ['A', 'B', 1], ['S', 'A', 4], ['S', 'B', 6], ['A', 'C', 5]], GOOD = [3, 4, 2, 5, 1, 0], BENDS = { 4: 62, 5: -62 };
const relaxing = (order) => { const d = { S: 0 }, log = [{ d: { ...d }, up: {} }], up = {}; for (let r = 0; r < 4; r++) for (const i of order) { const [a, b, w] = RE[i]; let hit = false; if (a in d && !(d[b] <= d[a] + w)) { d[b] = d[a] + w; up[b] = i; hit = true; } log.push({ d: { ...d }, up: { ...up }, i, hit }); } return log; }, RLOG = [relaxing(range(6)), relaxing(GOOD)];
const rounds = film('Each round moves the truth on by one edge', [
  'Some weights are negative, so nothing can be settled early. Use patience instead: look at every edge, again and again.',
  'Looking at an edge asks: is it better to come this way? If so, the label at its end goes down.',
  ['One round looks at all six edges once. This order is as bad as it can be: it starts at the far end.', 4.5],
  ['Round 1 got A right. Round 2 gets B right, because by then A is. Round 3 gets C right, because B is.', 6],
  'So each round finishes at least one more edge of a shortest way. With n vertices such a way has at most n − 1 edges.',
  'That is why n − 1 rounds always suffice. In a lucky order, one round can do everything.',
  'Choose the order, and count the looks until all labels are right.',
], [slide('k', 'looks', 0, 24, 14), slide('x', 'order', 0, 1, 1, 1, (x) => (x ? 'lucky' : 'bad'))], (g, at, v) => {
  const end = at(6), x = end ? v.x : at(5) ? 1 : 0, L = RLOG[x], k = end ? roll(0, v.k, end) : at(5) ? Math.floor(6 * at(5) + 0.001) : at(4) ? 24 : at(3) ? 6 + Math.floor(18 * at(3) + 0.001) : at(2) ? Math.floor(6 * at(2) + 0.001) : 0, s = L[k], truth = L[24].d, order = x ? GOOD : range(6), way = at(4) && !at(5);
  web(g, RP, RE, { directed: true, bends: BENDS, edge: (e, i) => ({ o: at(0), c: way && i < 4 ? 'green' : s.i === i && k ? (s.hit ? 'yellow' : 'pink') : 'soft', w: (way && i < 4) || (s.i === i && k) ? 4 : 2 }), label: (e) => ({ s: minus(e[2]), c: e[2] < 0 ? 'red' : 'ink', size: 14, o: at(0) }), vertex: (q) => ({ o: at(0), c: q in s.d && s.d[q] === truth[q] ? 'green' : q in s.d ? 'yellow' : 'soft' }) });
  Object.keys(RP).forEach((q) => { if (q !== 'S') say(g, q in s.d ? minus(s.d[q]) : '∞', RP[q][0] + (q === 'A' ? -14 : 14), RP[q][1] + 24, { c: q in s.d && s.d[q] === truth[q] ? 'green' : 'yellow', bold: true, size: 16, o: at(0) }); });
  if (at(1) && !at(2)) { runner(g, [RP.S, RP.A], at(1), { c: 'yellow' }); say(g, '0 + 4 is less than ∞', 200, 210, { c: 'yellow', o: at(1) }); }
  if (at(2) || end) { row(g, order.map((i) => `${RE[i][0]}${RE[i][1]}`), 92, 214, 36, 28, (i) => ({ c: k && L[k].i === order[i] ? (s.hit ? 'yellow' : 'pink') : 'soft', fill: k && L[k].i === order[i] ? 0.35 : 0.08, o: Math.max(at(2), end) }), 14); say(g, k ? `round ${Math.ceil(k / 6)}` : 'not started', 200, 268, { size: 15, c: 'ink' }); }
  if (way) runner(g, ['S', 'A', 'B', 'C', 'D'].map((q) => RP[q]), at(4), { c: 'ink' });
});

// ---------- 7.3 A promise broken
const BP = { S: [50, 120], A: [180, 56], B: [180, 190], C: [310, 56], D: [310, 190] }, bent = (w) => [['S', 'A', 1], ['S', 'B', 2], ['B', 'A', w], ['A', 'C', 1], ['B', 'D', 5]];
const settle = (L) => { const d = { S: 0 }, done = []; for (;;) { const u = Object.keys(d).filter((x) => !done.includes(x)).sort((a, b) => d[a] - d[b] || (a < b ? -1 : 1))[0]; if (!u) return { d, done }; done.push(u); L.forEach(([a, b, w]) => { if (a === u && !done.includes(b) && !(d[b] <= d[a] + w)) d[b] = d[a] + w; }); } }, real = (L) => { const d = { S: 0 }; range(5).forEach(() => L.forEach(([a, b, w]) => { if (a in d && !(d[b] <= d[a] + w)) d[b] = d[a] + w; })); return d; };
const promise = film('How one negative edge breaks a promise', [
  'Dijkstra settles the nearest vertex and never looks at it again. Here that is A, at distance 1.',
  'That is a promise: nobody will find a shorter way to A. Any detour first goes to B, which is farther away, and from there it only gets longer.',
  'Now let the edge from B to A weigh −2. The detour S, B, A costs 2 − 2 = 0. It got shorter on the way.',
  'But A was settled at 1, and it has already passed its 1 on to C. Now both are wrong.',
  'A negative edge can also be harmless. This one, to D, ends at a vertex that is settled after B anyway.',
  'So what matters is the moment: harm is done when a better way reaches a vertex that is already closed. Only a negative edge can bring that about.',
  'Change the weight from B to A. When do the labels go wrong?',
], [slide('w', 'B to A', -4, 3, 1, 1, minus)], (g, at, v) => {
  const end = at(6), w = end ? roll(-2, v.w, end) : at(2) ? -2 : 4, L = bent(w).map((e) => (at(4) && !end && e[1] === 'D' ? ['B', 'D', -1] : e)), a = settle(L), t = real(L), n = end || at(3) ? 5 : at(1) ? 2 : Math.ceil(2 * at(0)), via = at(1) && !at(2) ? 'yellow' : null, D = at(4) && !end;
  web(g, BP, L, { directed: true, edge: ([p, q, x]) => ({ o: at(0), c: x < 0 ? 'red' : 'soft', w: x < 0 ? 4 : 2 }), label: (e) => ({ s: minus(e[2]), c: e[2] < 0 ? 'red' : 'ink', size: 15, o: at(0) }), by: { 0: -12, 1: 12, 2: -14 }, vertex: (x) => ({ o: at(0), c: a.done.indexOf(x) < n ? (at(3) || end ? (a.d[x] === t[x] ? 'green' : 'red') : 'green') : 'soft' }) });
  const tag = { S: [0, 26], A: [0, -26], B: [0, 26], C: [28, 0], D: [28, 0] }; ['S', 'A', 'B', 'C', 'D'].forEach((x) => { if (a.done.indexOf(x) < n || (n >= 2 && x === 'B') || (n >= 2 && x === 'C')) say(g, minus(a.d[x]), BP[x][0] + tag[x][0], BP[x][1] + tag[x][1], { c: 'yellow', bold: true, size: 17, o: at(0) }); });
  if (at(1)) { if (!at(3)) runner(g, ['S', 'B', 'A'].map((x) => BP[x]), at(2) || at(1), { c: 'yellow' }); } if (via) say(g, 'S B A: at least 2', 200, 262, { c: 'yellow', o: at(1), size: 15 }); if (at(2) && !at(3)) say(g, 'S B A: 2 − 2 = 0', 200, 262, { c: 'red', o: at(2), size: 15 });
  if (at(3) && !D) { runner(g, [BP.A, BP.C], end ? 0 : at(3), { c: 'red' }); const bad = Object.keys(t).filter((x) => a.d[x] !== t[x]); say(g, bad.length ? `true distances: ${bad.map((x) => `${x} ${minus(t[x])}`).join(', ')}` : 'all labels are right', 200, 262, { size: 15, c: bad.length ? 'red' : 'green', o: Math.max(at(3), end) }); }
  if (D && !at(5)) { runner(g, [BP.B, BP.D], at(4), { c: 'ink' }); say(g, 'D gets 2 − 1 = 1 in time', 200, 262, { c: 'green', size: 15, o: at(4) }); } if (at(5) && !end) { runner(g, [BP.B, BP.A], at(5), { c: 'red' }); say(g, 'A closed before B was opened', 200, 262, { c: 'red', size: 15, o: at(5) }); }
});

// ---------- 7.4 Loops below zero
const LP = { S: [36, 150], A: [130, 150], B: [200, 56], C: [270, 150], T: [364, 150] }, loopE = (c) => [['S', 'A', 3], ['A', 'B', 2], ['B', 'C', -4], ['C', 'A', c], ['C', 'T', 5]];
const loop = film('When there is no shortest way', [
  'What is the shortest way from S to T here?',
  'Straight through, over A, B and C, it is 3 + 2 − 4 + 5 = 6.',
  'But from C you can go back to A and round once more. One lap costs 2 − 4 + 1 = −1.',
  ['So go round ten times, or a hundred times. Every lap saves 1. There is no shortest way at all.', 5],
  'How does an algorithm notice? The labels never come to rest. After n − 1 rounds they should, so one more change gives the loop away.',
  'And change they must. If no edge of the loop could improve anything, add up all three conditions: the labels cancel, and 0 ≤ −1 is left.',
  'Choose the weight from C to A and the number of laps.',
], [slide('c', 'C to A', 0, 4, 3), slide('k', 'laps', 0, 12, 5)], (g, at, v) => {
  const end = at(6), c = end ? v.c : 1, k = end ? v.k * end : at(3) ? 10 * at(3) : at(2) ? at(2) : 0, lap = c - 2, L = loopE(c), whole = Math.floor(k + 1e-9), total = 6 + lap * whole, ring = [LP.A, LP.B, LP.C, LP.A];
  web(g, LP, L, { directed: true, edge: ([a, b]) => { const l = 'ABC'.includes(a) && 'ABC'.includes(b); return { o: at(0), c: l && at(2) ? (lap < 0 ? 'red' : 'green') : 'soft', w: l && at(2) ? 4 : 2 }; }, label: (e) => ({ s: minus(e[2]), c: e[2] < 0 ? 'red' : 'ink', size: 15, o: at(0) }), by: { 1: 13, 2: 13, 3: 13 }, vertex: () => ({ o: at(0) }) });
  if (at(1) && !at(2)) runner(g, ['S', 'A', 'B', 'C', 'T'].map((x) => LP[x]), at(1), { c: 'yellow' }); if (k % 1) runner(g, ring, k % 1, { c: 'yellow' });
  if (at(1) && !at(4)) say(g, at(2) ? `laps: ${whole}     total: ${minus(total)}` : 'total: 6', 200, 236, { size: 17, bold: true, c: 'yellow', o: at(1) }); if (end) say(g, `laps: ${whole}     total: ${minus(total)}`, 200, 236, { size: 17, bold: true, c: 'yellow' });
  if (at(4) && !at(5)) { runner(g, ring, (at(4) * 3) % 1, { c: 'red' }); const r = 1 + Math.floor(4 * at(4) + 0.001); say(g, `after round ${r}, A is at ${minus(3 - r)}`, 200, 236, { size: 16, c: r > 4 ? 'red' : 'yellow' }); if (r > 4) say(g, 'only 4 rounds should be needed', 200, 264, { c: 'red' }); }
  if (at(5) && !end) { ['B ≤ A + 2', 'C ≤ B − 4', 'A ≤ C + 1'].forEach((s, i) => say(g, s, 80 + 120 * i, 226, { size: 15, c: 'ink', o: during(at(5), i * 0.15, 0.2 + i * 0.15) })); say(g, 'together: 0 ≤ −1', 200, 262, { size: 16, bold: true, c: 'red', o: during(at(5), 0.6, 1) }); g.dot(LP.A, { r: 14 + 8 * at(5), ring: true, c: 'red', w: 2 }); }
  if (end) say(g, lap < 0 ? 'every lap saves something: no shortest way' : lap ? 'laps only cost: the best is 0 laps' : 'a lap costs nothing: 0 laps is as good as any', 200, 266, { c: lap < 0 ? 'red' : 'green', o: end });
});

// ---------- 7.5 Strings
const XP = { S: 200, A: 110, B: 262, C: 60, D: 330, T: 186 }, strings = (b) => [['S', 'A', 5], ['S', 'B', b], ['A', 'B', 3], ['A', 'C', 4], ['B', 'D', 4], ['A', 'T', 6], ['D', 'T', 2]], deep = (L) => { const d = { S: 0 }; range(6).forEach(() => L.forEach(([a, b, w]) => [[a, b], [b, a]].forEach(([p, q]) => { if (p in d && !(d[q] <= d[p] + w)) d[q] = d[p] + w; }))); return d; }, FLAT = { S: [200, 50], A: [110, 110], B: [290, 110], C: [50, 210], D: [350, 200], T: [200, 226] };
const hang = film('Hang the graph up by its start', [
  'Tie the graph from string. Each edge is a string as long as its weight, each vertex a knot. It lies on the table.',
  'Now lift S. Every knot drops as far as the strings allow. (Knots stand side by side only so that you can see them.)',
  'Some strings are tight: they are what stops the knot below. The others hang loose.',
  'Follow tight strings from S down to T. Their lengths add up to the depth of T. So there is a way of exactly this length.',
  'There is no shorter way. A shorter chain of strings from S to T would hold T higher up.',
  'So the smallest length of a way equals the greatest depth that all strings allow. A minimum and a maximum meet.',
  'Make the string from S to B longer or shorter.',
], [slide('b', 'S to B', 1, 7, 6)], (g, at, v) => {
  const end = at(6), b = end ? 3 + (v.b - 3) * end : 3, L = strings(b), d = deep(L), up = during(at(1), 0, 1), Q = Object.fromEntries(Object.keys(XP).map((x) => [x, mix(FLAT[x], [XP[x], 34 + 20 * d[x]], up)])), show = at(2) || end, one = (x) => minus(Math.round(x * 10) / 10);
  L.forEach(([p, q, w], i) => { const slack = w - Math.abs(d[p] - d[q]), tight = slack < 0.05, hot = at(3) && !at(4) && ['SB', 'BD', 'DT'].includes(p + q); const c = hot ? 'yellow' : show ? (tight ? 'green' : 'faint') : 'soft', sag = Math.min(34, slack * 7) * up; if (tight || !up) { if (show && tight && !end && at(2) < 1) link(g, Q[p], Q[q], {}); link(g, Q[p], Q[q], { c, w: hot || (show && tight) ? 4 : 2, o: at(0), upto: show && tight && !end ? at(2) : 1 }); } else { const lo = Q[p][0] < Q[q][0] ? -sag : sag; g.line(bend(Q[p], Q[q], lo), { c, w: 2, o: at(0) }); } });
  L.forEach(([p, q, w], i) => { const slack = w - Math.abs(d[p] - d[q]), sag = Math.min(34, slack * 7) * up; beside(g, one(w), Q[p], Q[q], { by: Q[p][0] < Q[q][0] ? -(sag + 11) : sag + 11, c: 'ink', size: 14, o: at(0) }); });
  if (up > 0.5) { g.line([[200, 4], [200, 20]], { c: 'yellow', w: 3, o: up }); [0, 3, 6, 9].forEach((y) => { g.line([[8, 34 + 20 * y], [18, 34 + 20 * y]], { c: 'faint', w: 2 }); say(g, String(y), 28, 34 + 20 * y, { c: 'soft' }); }); }
  Object.keys(Q).forEach((x) => node(g, x, Q[x], { o: at(0), c: x === 'S' ? 'yellow' : 'soft' }));
  if (at(3) && !at(4)) { runner(g, ['S', 'B', 'D', 'T'].map((x) => Q[x]), at(3), { c: 'ink' }); say(g, '3 + 4 + 2 = 9', 320, 262, { c: 'yellow', size: 16, o: at(3) }); } if (at(4) && !at(5)) { g.line([[186 - 60 * at(4), 234], [186 + 60 * at(4), 234]], { c: 'red', w: 2, dash: true }); say(g, 'not lower than 9', 320, 262, { c: 'red', o: at(4), size: 15 }); }
  if (at(5) && !end) { g.arrow([356, 60], [356, 60 + 180 * at(5)], { c: 'blue', w: 3 }); say(g, 'as deep as possible', 312, 276, { c: 'blue', o: at(5) }); } if (end) say(g, `T hangs at ${one(d.T)}`, 80, 280, { c: 'yellow', size: 16 });
}, {});

// ---------- 7.6 Old notes in the heap
const NOTES = (() => { const d = { S: 0 }, log = []; let heap = [['S', 0]]; log.push({ d: { ...d }, heap: [...heap], done: [], say: 'S goes in with 0' }); const done = []; while (heap.length) { heap.sort((a, b) => a[1] - b[1]); const [u, x] = heap[0]; heap = heap.slice(1); if (x > d[u]) { log.push({ d: { ...d }, heap: [...heap], done: [...done], out: [u, x], old: true, say: `out comes ${u} ${x}, but ${u} is at ${d[u]}: throw it away` }); continue; } done.push(u); const put = []; E.forEach(([a, b, w]) => { if (a === u && !(d[b] <= x + w)) { d[b] = x + w; heap.push([b, d[b]]); put.push(`${b} ${d[b]}`); } }); heap.sort((a, b) => a[1] - b[1]); log.push({ d: { ...d }, heap: [...heap], done: [...done], out: [u, x], say: `out comes ${u} ${x}${put.length ? `, in go ${put.join(' and ')}` : ''}` }); } return log; })();
const notes = film('Leave the old notes in the heap', [
  'Dijkstra keeps asking for the smallest label. A heap finds it fast, but a label deep inside is hard to find and change.',
  'S is done. A waits with 4, B with 2. Then B comes out, and A gets better: 3 instead of 4.',
  'So do not change anything in the heap. Simply put in a second note, A 3. The old note A 4 stays.',
  'The better note is smaller, so it always comes out first. A is settled with 3.',
  'Later the old note A 4 comes out. It is larger than the label of A, so it is out of date. Throw it away.',
  'Each edge puts in at most one note. So the heap never holds more notes than there are edges, and log m is at most 2 log n.',
  'Step through the whole run.',
], [slide('k', 'notes taken out', 0, NOTES.length - 1, NOTES.length - 1)], (g, at, v) => {
  const end = at(6), k = end ? roll(1, v.k, end) : at(5) ? 6 : at(4) ? 4 : at(3) ? 3 : at(2) ? 2 : at(1) ? (at(1) > 0.6 ? 2 : 1) : 0, s = NOTES[k], stale = ([x, w]) => w > s.d[x], count = at(5) && !end ? Math.round(5 * at(5)) : 0;
  web(g, Object.fromEntries(Object.entries(P).map(([x, [a, b]]) => [x, [a, 16 + b * 0.72]])), E, { directed: true, edge: (e) => ({ o: at(0), c: s.out && !s.old && e[0] === s.out[0] ? 'yellow' : 'soft', w: s.out && !s.old && e[0] === s.out[0] ? 3 : 2 }), label: (e) => ({ s: e[2], o: at(0) }), at: { 4: 0.45 }, vertex: (x) => ({ o: at(0), c: s.done.includes(x) ? 'green' : 'soft' }) });
  const tag = { S: [0, 25], A: [-25, 0], B: [0, 25], C: [25, 0], T: [0, 25] }; Object.keys(P).forEach((x) => { if (x in s.d) say(g, s.d[x], P[x][0] + tag[x][0], 16 + P[x][1] * 0.72 + tag[x][1], { c: 'yellow', bold: true, size: 15, o: at(0) }); });
  const grow = at(2) && !at(3) ? at(2) : 1; s.heap.filter((n) => at(2) || at(1) === 0 || n[0] !== 'A' || n[1] !== 3).forEach((n, i) => { const old = stale(n), fresh = at(2) && !at(3) && n[0] === 'A' && n[1] === 3, y = 222 + (fresh ? 40 * (1 - grow) : 0); g.rect(40 + i * 58, y, 50, 30, { c: old ? 'red' : 'blue', fill: old ? 0.08 : 0.25, w: 1.5, o: at(0) * (fresh ? grow : 1) }); say(g, `${n[0]} ${n[1]}`, 65 + i * 58, y + 15, { size: 15, c: old ? 'red' : 'ink', o: at(0) * (fresh ? grow : 1) }); });
  say(g, 'heap', 20, 206, { c: 'soft', o: at(0) }); if (s.out && (at(3) || end) && !(at(5) && !end)) { const f = end ? 1 : at(4) ? at(4) : at(3), y = 237; g.rect(312, y - 15, 50, 30, { c: s.old ? 'red' : 'green', fill: 0.3, w: 2, o: f }); say(g, `${s.out[0]} ${s.out[1]}`, 337, y, { size: 15, o: f }); if (f < 1) g.dot([90 + 220 * f, 212], { r: 4, c: s.old ? 'red' : 'green' }); }
  if (end || at(3)) { if (!(at(5) && !end)) say(g, s.say, 200, 278, { c: s.old ? 'red' : 'ink', size: 14, o: end || at(3) }); } if (at(5) && !end) { say(g, `${count + 1} notes for 7 edges and the start`, 200, 250, { size: 15, c: 'blue' }); range(count + 1).forEach((i) => g.dot([140 + i * 22, 276], { r: 6, c: 'blue' })); }
});

// ---------- 7.7 Wide heaps
const WIDE = [2, 4, 8, 16, 64], LEV = { 2: 12, 4: 6, 8: 4, 16: 3, 64: 2 };
const wide = film('How wide should the heap be?', [
  'A heap is a tree with the smallest label on top. With two children everywhere, 4096 vertices need 12 levels.',
  'A label that drops climbs towards the top. That is one comparison on each level.',
  'Taking out the top leaves a gap that sinks to the bottom. On each level all children are compared.',
  'Dijkstra takes out n times, but labels can drop m times, once for each edge. With many edges the climbing costs more.',
  'So give each vertex more children. The tree gets flatter: climbing is cheaper, sinking is dearer.',
  'The total is least when both cost about the same. That happens near m/n children.',
  'Change the number of edges for each vertex and watch the lowest bar.',
], [slide('q', 'edges per vertex', 1, 40, 30)], (g, at, v) => {
  const end = at(6), bars = Math.max(at(3), end), flat = at(4) && !at(5) ? at(4) : 0;
  if (!bars || flat) { const o = flat ? 1 : at(0), k = flat ? 4 : 2, top = [200, 30], rows = [[top]]; for (let l = 1; l < (flat ? 3 : 5); l++) rows.push(range(k ** l).map((i) => [200 + (i - (k ** l - 1) / 2) * (330 / k ** l) * (flat ? flat : 1), 30 + l * (flat ? 70 : 48)])); rows.forEach((R, l) => R.forEach((p, i) => { if (l) link(g, rows[l - 1][Math.floor(i / k)], p, { c: 'faint', w: 1.5, o }); })); rows.forEach((R, l) => R.forEach((p) => g.dot(p, { r: l > 2 ? 5 : 7, c: 'soft', o })));
    const path = rows.map((R, l) => R[Math.floor(R.length * 0.7)]); path.forEach((p, l) => { if (l) path[l - 1] = rows[l - 1][Math.floor(rows[l].indexOf(p) / k)]; }); const true1 = [rows.at(-1)[Math.floor(rows.at(-1).length * 0.7)]]; for (let l = rows.length - 1, i = Math.floor(rows.at(-1).length * 0.7); l > 0; l--) { i = Math.floor(i / k); true1.push(rows[l - 1][i]); }
    if (at(1) && !at(2)) runner(g, true1, at(1), { c: 'yellow', r: 9 }); if (at(2) && !at(3)) { const R = [...true1].reverse(), x = Math.min(at(2) * 4, 3.999), l = Math.floor(x); runner(g, R, at(2), { c: 'pink', r: 9 }); if (l < 4) { const j = rows[l].indexOf(R[l]); range(k).forEach((q) => g.dot(rows[l + 1][j * k + q], { r: 10, ring: true, c: 'pink', w: 2 })); } }
    say(g, flat ? 'four children: 6 levels' : 'two children: 12 levels', 200, 268, { size: 15, o, c: 'ink' }); return; }
  const q = end ? 24 + (v.q - 24) * end : 24, tot = WIDE.map((w) => LEV[w] * (w + q)), least = Math.min(...tot), max = at(3) && !at(4) ? 330 : Math.max(330, ...tot.slice(0, 4));
  WIDE.forEach((w, i) => { const only = at(3) && !at(4) && i; if (only) return; const x = 58 + i * 68, grow = end ? 1 : at(5) ? (i ? during(at(5), 0.1 * i, 0.1 * i + 0.3) : 1) : at(3), k = 190 / (end ? Math.max(...tot) : max), a = Math.min(200, LEV[w] * w * k) * grow, b = Math.min(200, LEV[w] * q * k) * grow, best = tot[i] === least && (at(5) || end); if (a > 0) g.rect(x, 226 - a, 40, a, { c: 'pink', fill: 0.5, w: 1 }); g.rect(x, 226 - a - b, 40, b, { c: 'yellow', fill: 0.5, w: 1 }); say(g, String(w), x + 20, 240, { size: 15, c: best ? 'green' : 'ink', bold: best }); if (best) g.rect(x - 5, 218 - a - b, 50, a + b + 34, { c: 'green', w: 2, fill: 0, o: at(5) || end }); });
  say(g, 'children', 200, 258, { c: 'soft' }); say(g, 'pink: taking out', 110, 282, { c: 'pink' }); say(g, 'yellow: labels that drop', 280, 282, { c: 'yellow' }); if (at(3)) say(g, `m/n = ${Math.round(q)}`, 340, 24, { c: 'ink', size: 15 });
});

// ---------- 7.8 Two copies of the map
const MP = { S: [40, 0], A: [130, -32], B: [250, 32], T: [360, 0] }, roads = (a) => [['S', 'A', a], ['S', 'B', 6], ['A', 'B', 2], ['A', 'T', 9], ['B', 'T', 4]], copy = (y) => Object.fromEntries(Object.entries(MP).map(([x, [p, q]]) => [x, [p, y + q]])), UP = copy(70), DN = copy(208);
const free = (L) => { const d = { S0: 0 }, up = {}, arcs = L.flatMap(([a, b, w]) => [[`${a}0`, `${b}0`, w], [`${a}1`, `${b}1`, w], [`${a}0`, `${b}1`, 0]]); range(9).forEach(() => arcs.forEach(([a, b, w]) => { if (a in d && !(d[b] <= d[a] + w)) { d[b] = d[a] + w; up[b] = a; } })); return { d, way: back(up, 'T1') }; }, spot = (s) => (s[1] === '0' ? UP : DN)[s[0]];
const twice = film('Draw the map twice', [
  'You have a voucher: one road, of your choice, is free. What is the cheapest way from S to T?',
  'Without it, S A B T costs 3 + 2 + 4 = 9. But the voucher may be worth more on a different way.',
  'Draw the map a second time. Above, you still have the voucher. Below, it is used up.',
  'Using it means: drive a road for nothing and arrive on the lower map. So each road also leads down, at cost 0.',
  'Now search as usual, from S above to T below. The best way drives to A for 3 and uses the voucher on the long road.',
  'Something you have to remember has become a place on a larger map. The search itself stays the same.',
  'Change the road from S to A. When does the voucher move to another road?',
], [slide('a', 'S to A', 1, 9, 6)], (g, at, v) => {
  const end = at(6), a = end ? roll(3, v.a, end) : 3, L = roads(a), { d, way } = free(L), second = Math.max(at(2), end), Q = second ? UP : copy(70), hot = at(4) || end;
  if (at(3)) L.forEach(([p, q]) => [[p, q]].forEach(([x, y]) => { const used = hot && way.some((s, i) => s === `${x}0` && way[i + 1] === `${y}1`); const [m, n] = between(UP[x], DN[y], 15); g.arrow(m, n, { c: used ? 'green' : 'blue', w: used ? 4 : 1.3, o: used ? 1 : (hot ? 0.25 : 0.8) * at(3), upto: at(4) ? 1 : at(3) }); }));
  const paint = (k) => ([p, q]) => { const i = way.findIndex((s, j) => (s === `${p}${k}` && way[j + 1] === `${q}${k}`) || (s === `${q}${k}` && way[j + 1] === `${p}${k}`)), old = at(1) && !at(2) && ['SA', 'AB', 'BT'].includes(p + q); return { o: k ? second : at(0), c: old ? 'yellow' : hot && i >= 0 ? 'green' : 'soft', w: old || (hot && i >= 0) ? 4 : 2 }; };
  web(g, Q, L, { directed: true, edge: paint(0), label: (e) => ({ s: e[2], c: 'ink', size: 14, o: at(0) }), at: { 1: 0.4, 3: 0.55 }, by: { 1: -11 }, vertex: () => ({ o: at(0) }) }); if (second) web(g, DN, L, { directed: true, edge: paint(1), label: (e) => ({ s: e[2], size: 14, o: second }), at: { 1: 0.4, 2: 0.35, 3: 0.55 }, by: { 1: -11, 2: -11 }, vertex: () => ({ o: second }) });
  if (at(1) && !at(2)) { runner(g, ['S', 'A', 'B', 'T'].map((x) => UP[x]), at(1), { c: 'ink' }); say(g, '3 + 2 + 4 = 9', 200, 150, { c: 'yellow', size: 16, o: at(1) }); }
  if (second) { say(g, 'voucher', 40, 18, { c: 'blue', o: second }); say(g, 'used', 40, 252, { c: 'blue', o: second }); } if ((at(4) && !at(5)) || (end && end < 1)) runner(g, way.map(spot), at(4) && !end ? at(4) : end, { c: 'ink' }); if (at(5) && !end) g.dot(UP.A, { r: 14 + 9 * at(5), ring: true, c: 'blue', w: 2.5 });
  if (hot) say(g, `cheapest: ${d.T1}`, 200, 282, { size: 16, bold: true, c: 'green', o: Math.max(at(4), end) });
});

export default { '7.1': heights, '7.2': rounds, '7.3': promise, '7.4': loop, '7.5': hang, '7.6': notes, '7.7': wide, '7.8': twice };
