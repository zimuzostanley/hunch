// Chapter 2: the queue, marking, two sweeps, many sources, free edges, two waves, the shortest loop.
import { back, between, during, far, film, hops, left, link, mix, near, node, range, right, roll, say, seg, slide, tint, web } from './a-lib.js';

/** Breadth-first search written down after every vertex taken from the queue. late: mark when taken, not when seen. */
const record = (E, s, late) => { const mark = new Set(late ? [] : [s]), d = { [s]: 0 }, q = [s], log = [{ q: [s], d: { ...d }, now: null, fresh: [s], pushes: 1 }]; let pushes = 1; while (q.length) { const u = q.shift(), fresh = []; if (late && mark.has(u)) { log.push({ q: [...q], d: { ...d }, now: u, fresh, pushes, skip: true }); continue; } mark.add(u); for (const [v] of near(E, u).sort()) if (!mark.has(v)) { if (!late) mark.add(v); if (!(v in d)) d[v] = d[u] + 1; q.push(v); fresh.push(v); pushes++; } log.push({ q: [...q], d: { ...d }, now: u, fresh, pushes }); } return log; };

// ---------- 2.1 The queue
const QP = { A: [40, 110], B: [120, 46], C: [120, 174], D: [205, 40], E: [205, 110], F: [205, 180], G: [290, 74], H: [290, 150], I: [364, 110] }, QE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'E'], ['C', 'F'], ['D', 'G'], ['E', 'G'], ['F', 'H'], ['E', 'H'], ['G', 'I'], ['H', 'I'], ['B', 'C']], QL = record(QE, 'A');
const queue = film('Why the queue is always in order', [
  'Breadth-first search keeps the vertices it has met in a queue. Stamp the start with 0 and let it wait there.',
  'Take the vertex at the front. Each neighbour without a stamp gets one more than its own, and joins at the back.',
  ['Again: front out, new neighbours in at the back. Watch the stamps that are waiting.', 4],
  'While a vertex with stamp 2 is at the front, whatever joins gets a 3. Nobody can bring a 4 yet.',
  'So the queue is a block of one stamp, then a block of the next. The stamps in it never go down.',
  'A vertex is stamped by the first of its neighbours to reach the front. No other neighbour has a smaller stamp, so the first stamp is right.',
  'Step through it. Look for a moment with three different stamps in the queue. There is none.',
], [slide('k', 'vertices taken out', 0, 9, 7)], (g, at, v) => {
  const end = at(6), t = end ? roll(4, v.k, end) : at(1) < 1 ? at(1) : 1 + 3 * at(2), k = Math.min(9, Math.floor(t + 1e-6)), part = end ? 1 : t - k, s = QL[k], nx = QL[k + 1], go = !end && part > 0 && nx, stamp = { ...s.d }, front = go ? nx.now : s.now;
  if (go) nx.fresh.forEach((x, i) => { if (seg(part, i + 1, nx.fresh.length + 1) > 0.5) stamp[x] = nx.d[x]; });
  web(g, QP, QE, { edge: ([a, b]) => { const hit = go && (a === front || b === front) && nx.fresh.includes(a === front ? b : a); return { o: at(0), c: hit ? 'yellow' : 'soft', w: hit ? 3 : 2 }; }, vertex: (x) => ({ name: x in stamp ? String(stamp[x]) : '', o: at(0), c: x === front && !at(3) ? 'yellow' : x in stamp ? ['green', 'blue', 'pink', 'orange', 'ink'][stamp[x]] : 'soft' }) });
  Object.keys(QP).forEach((x) => say(g, x, QP[x][0], QP[x][1] + ('CFH'.includes(x) ? 23 : -23), { c: 'soft', size: 12, o: at(0) }));
  left(g, 'front', 24, 262, { c: 'soft', o: at(0) }); g.line([[24, 246], [376, 246]], { c: 'faint', w: 1, o: at(0) });
  const cell = (x, i, o = 1, dy = 0) => { const c = ['green', 'blue', 'pink', 'orange', 'ink'][stamp[x] ?? 0]; g.rect(28 + i * 42, 208 + dy, 38, 32, { c, fill: 0.3, w: 1.5, o }); say(g, `${x} ${stamp[x] ?? 0}`, 47 + i * 42, 224 + dy, { size: 14, o }); };
  s.q.forEach((x, i) => cell(x, go ? i - (i ? part : 0) : i, go && i === 0 ? 1 - part : at(0), go && i === 0 ? -14 * part : 0)); if (go) nx.fresh.forEach((x, i) => { const u = seg(part, i + 1, nx.fresh.length + 1); if (u > 0) cell(x, s.q.length - 1 + i, u); });
  if (at(3) && !end) { const w = s.q.filter((x) => s.d[x] === s.d[s.q[0]]).length; g.line([[28, 252], [28 + w * 42 - 4, 252]], { c: 'pink', w: 4, upto: at(3) }); g.line([[28 + w * 42, 252], [24 + s.q.length * 42, 252]], { c: 'orange', w: 4, upto: at(4) }); }
  const diff = new Set(s.q.map((x) => s.d[x])).size; right(g, `${diff} different ${diff === 1 ? 'stamp' : 'stamps'} in the queue`, 380, 280, { c: 'green', size: 14, o: Math.max(at(4), end) });
  if (at(5) && !end) ['D', 'E'].forEach((x) => { const [a, b] = between(QP[x], QP.G, 14, 20); link(g, a, b, { c: x === 'D' ? 'green' : 'red', w: 4, upto: at(5) }); }); if (at(5) && !end) { g.dot(QP.G, { c: 'green', r: 15, ring: true, w: 3, o: at(5) }); say(g, 'D came first', 250, 22, { c: 'green', o: at(5) }); }
});

// ---------- 2.2 Mark when seen
const full = (n) => range(n).flatMap((i) => range(n).filter((j) => j > i).map((j) => ['ABCDEFGHIJKL'[i], 'ABCDEFGHIJKL'[j]])), ring = (n) => Object.fromEntries(range(n).map((i) => ['ABCDEFGHIJKL'[i], [92 + 66 * Math.cos((i * 2 * Math.PI) / n - Math.PI / 2), 92 + 66 * Math.sin((i * 2 * Math.PI) / n - Math.PI / 2)]]));
const marking = film('Mark a vertex when you see it, not later', [
  'Six people who all know each other. The search asks each one in turn and writes down everybody who is still unmarked.',
  'Rule one: mark a person the moment the name is written down. Each name appears once.',
  'Rule two sounds just as good: mark only when the person’s turn comes. But then F is still unmarked while B, C, D and E are asked.',
  ['So the names pile up. Everyone asked writes down everyone not yet asked.', 4],
  'Count one friendship at a time. The first of the two to be asked writes the other down. The second finds the first already marked.',
  'So every edge puts exactly one name on the list. The list has as many entries as edges, plus the start.',
  'Add people. One list grows by one name each time, the other by one name for every friend.',
], [slide('n', 'people', 3, 12, 8)], (g, at, v) => {
  const end = at(6), n = end ? roll(6, v.n, end) : 6, E = full(n), P = ring(n), a = record(E, 'A').at(-1), L = record(E, 'A', true), names = (log) => log.flatMap((s, i) => (i ? s.fresh.map((x) => [x, s.now]) : [['A', null]])), one = names(record(E, 'A')), two = names(L), show = end ? two.length : at(3) ? 6 + 10 * at(3) : 6 * at(2), pick = Math.floor(show), last = two[Math.max(0, pick - 1)];
  web(g, P, E, { edge: ([x, y]) => { const i = two.findIndex(([p, q]) => (p === x && q === y) || (p === y && q === x)), on = (at(4) || end) && !end ? seg(at(4), i - 1, two.length - 1) : 0, now = at(2) && !at(4) && !end && i > 0 && i < pick; return { o: at(0), w: on || now ? 3 : 1.5, c: on ? tint('soft', 'yellow', on) : now ? 'yellow' : 'soft' }; }, vertex: (x) => ({ o: at(0), c: !end && at(2) && !at(4) && last?.[1] === x ? 'yellow' : 'soft' }) });
  const W = 26, box = (x, i, X, Y, per, c, o) => { const cx = X + (i % per) * W, cy = Y + Math.floor(i / per) * 24; g.rect(cx, cy, W - 3, 21, { c, fill: 0.25, w: 1.2, o }); say(g, x, cx + (W - 3) / 2, cy + 10.5, { o, size: 13 }); };
  const many = end && n > 8; left(g, 'marked when seen', 196, 24, { c: 'blue', o: at(1) }); if (!many) one.forEach(([x], i) => box(x, i, 196, 36, 7, 'blue', end ? 1 : seg(at(1), i, n)));
  left(g, 'marked when their turn comes', 196, 94, { c: 'orange', o: at(2) }); if (!many) two.forEach(([x], i) => { if (i < show) box(x, i, 196, 106, 7, 'orange', 1); });
  if (many) { g.rect(196, 42, n * 2.6, 20, { c: 'blue', fill: 0.7, w: 0 }); g.rect(196, 112, two.length * 2.6, 20, { c: 'orange', fill: 0.7, w: 0 }); }
  const k = Math.round(at(4) * E.length); say(g, `${end ? E.length : k} ${(end ? E.length : k) === 1 ? 'edge' : 'edges'}, ${end ? E.length : k} ${(end ? E.length : k) === 1 ? 'name' : 'names'}`, 92, 190, { c: 'yellow', size: 15, o: at(4) });
  say(g, `${a.pushes} names against ${two.length}`, 200, 236, { size: 17, o: Math.max(at(5), end) }); say(g, `${n} people: at most ${n}, or edges + 1 = ${E.length} + 1`, 200, 264, { c: 'soft', size: 14, o: Math.max(at(5), end) });
});

// ---------- 2.3 Two sweeps on a tree
const SPT = { A: [40, 130], B: [95, 130], C: [150, 130], D: [205, 130], E: [260, 130], F: [315, 130], G: [366, 130], H: [150, 70], I: [150, 200], J: [205, 200], K: [205, 62], M: [260, 62], N: [315, 200] }, STE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['F', 'G'], ['C', 'H'], ['C', 'I'], ['I', 'J'], ['D', 'K'], ['K', 'M'], ['F', 'N']], SK = Object.keys(SPT);
const sweeps = film('Two searches find the longest way through a tree', [
  'How far apart can two vertices of this tree be? One search from every vertex would tell. Two searches are enough.',
  'Start anywhere, here at J. Search, and go to a vertex farthest from it.',
  'Now search from there. The farthest vertex this time is at distance 6, and that is the longest way of all. Why?',
  'Pull the longest path straight. From J you climb to it, and join it at one corner. After that you walk along it.',
  'Every side branch is short. If one were longer than the rest of the path beyond its corner, the path could use it and grow.',
  'So walking on to an end of the path is never worse than turning off. The first search ends at an end of some longest path.',
  'Try every start. The first search lands on an end each time. With loops in the graph this can fail.',
], [slide('s', 'start', 0, 12, 7, 1, (i) => SK[i])], (g, at, v) => {
  const end = at(6), s = end ? SK[roll(9, v.s, end)] : 'J', H = hops(STE, s), x = SK.reduce((a, b) => (H.d[b] > H.d[a] ? b : a)), H2 = hops(STE, x), y = SK.reduce((a, b) => (H2.d[b] > H2.d[a] ? b : a)), p1 = back(H.up, x), p2 = back(H2.up, y), one = end ? 1 : at(1), two = end ? 1 : at(2), draw = (p, t, c, w, o) => p.slice(1).forEach((q, i) => link(g, SPT[p[i]], SPT[q], { c, w, o, upto: seg(t, i, p.length - 1) }));
  web(g, SPT, STE, { edge: () => ({ o: at(0) }), vertex: false }); draw(p2, two, 'yellow', 9, 0.45); draw(p1, one, 'blue', 3.5, 1);
  const main = back(hops(STE, 'A').up, 'G'), side = { H: 'C', I: 'C', J: 'C', K: 'D', M: 'D', N: 'F' }; if (at(3) && !end) { link(g, SPT.J, SPT.I, { c: 'pink', w: 5, upto: seg(at(3), 0, 2) }); link(g, SPT.I, SPT.C, { c: 'pink', w: 5, upto: seg(at(3), 1, 2) }); }
  if (at(4) && !at(5) && !end) { [['C', 'H', 1, 2], ['D', 'K', 2, 3], ['F', 'N', 1, 1]].forEach(([c, b, n, m], i) => { const t = seg(at(4), i, 3); g.dot(SPT[c], { c: 'green', r: 18, ring: true, w: 2.5, o: t }); say(g, `${n} ≤ ${m}`, [104, 252, 356][i], [96, 90, 168][i], { c: 'green', o: t }); }); }
  if (at(5) && !end) { g.arrow([150, 116], [150, 90], { c: 'red', w: 3, upto: at(5) }); g.arrow([168, 152], [246, 152], { c: 'green', w: 3, upto: at(5) }); }
  SK.forEach((q) => node(g, q, SPT[q], { o: at(0), c: q === s && one ? 'blue' : (q === x && one > 0.9) || (q === y && two > 0.9) ? 'yellow' : 'soft' }));
  left(g, `first search: ${s} to ${x}, ${H.d[x]} steps`, 24, 246, { c: 'blue', size: 14, o: one }); left(g, `second search: ${x} to ${y}, ${H2.d[y]} steps`, 24, 270, { c: 'yellow', size: 14, o: two });
});

// ---------- 2.4 Many sources
const GW = 15, GH = 9, cell = (x, y) => [44 + x * 22.3, 52 + y * 22.3];
const wells = film('Many wells cost no more than one', [
  'A town grid with two wells. How far is every square from the nearest one, moving up, down, left or right?',
  'You could search from each well and compare. Instead, start both in the same queue, both with distance 0.',
  ['The two waves grow together, one step at a time. A square belongs to whichever reaches it first. Yellow squares are equally far from both.', 4],
  'Why is that right? Imagine one extra point joined to every well. An ordinary search from it reaches all wells at step 1.',
  'From then on it is one search, not two. Everything is one step farther than it should be, so take 1 away.',
  'Each square still enters the queue once. With 2 wells or 200, the work is the same.',
  'Move one well. The border runs where the two waves meet.',
], [slide('x', 'second well', 0, 14, 7)], (g, at, v) => {
  const end = at(6), W = [[3, 2], [end ? roll(11, v.x, end) : 11, 6]], T = end ? 99 : at(2) * 12 + 0.01, up = Math.max(at(3) * (1 - at(5)), 0) * (1 - end); let far1 = 0;
  range(GH).forEach((y) => range(GW).forEach((x) => { const d = W.map(([a, b]) => Math.abs(a - x) + Math.abs(b - y)), m = Math.min(...d), tie = d[0] === d[1], [cx, cy] = cell(x, y), t = during(T, m - 0.4, m + 0.6), source = m === 0; far1 = Math.max(far1, m); g.rect(cx - 10, cy - 10, 20.3, 20.3, { c: !source && t < 0.1 ? 'faint' : tie ? 'yellow' : d[0] < d[1] ? 'blue' : 'orange', fill: (source && at(0) ? 0.9 : at(2) || end ? (0.62 - 0.035 * m) * t : 0), w: 0.8, o: at(0), stroke: 'faint' }); if ((at(2) || end) && t > 0.5 && !source) say(g, String(m), cx, cy, { size: 12, o: 0.9 * (1 - 0.6 * up) }); if (source) say(g, '0', cx, cy, { size: 13, c: 'back', bold: true, o: end ? 1 : at(1) }); }));
  if (up > 0) { const S = [200, 22]; W.forEach(([a, b]) => { const p = cell(a, b); g.arrow(S, mix(p, S, 13 / far(p, S)), { c: 'green', w: 3, upto: up, o: up }); }); node(g, '', S, { c: 'green', r: 9, o: up }); left(g, 'the extra point', 216, 20, { c: 'green', o: up }); }
  if (at(4) && !at(5) && !end) right(g, 'subtract 1', 380, 272, { c: 'green', size: 14, o: at(4) });
  left(g, at(5) && !end ? `${GW * GH} squares, ${GW * GH} entries in the queue` : `farthest square: ${far1} steps`, 34, 272, { size: 14, o: end ? 1 : at(5) ? at(5) : during(at(2), 0.8, 1) });
});

// ---------- 2.5 Free edges
const ZP = { S: [40, 110], A: [120, 48], B: [120, 172], C: [205, 48], D: [205, 172], E: [285, 110], T: [364, 110] }, ZE = [['S', 'A', 1], ['S', 'B', 0], ['A', 'C', 0], ['B', 'D', 1], ['B', 'A', 0], ['C', 'E', 1], ['D', 'E', 0], ['E', 'T', 0], ['C', 'D', 1]];
const ZLOG = (() => { const d = { S: 0 }, q = ['S'], log = [{ q: ['S'], d: { S: 0 } }], done = new Set(); while (q.length) { const u = q.shift(); if (done.has(u)) { log.push({ q: [...q], d: { ...d }, now: u, moves: [], again: true, done: new Set(done) }); continue; } done.add(u); const moves = []; for (const [v, w] of near(ZE, u).sort()) if (d[u] + w < (d[v] ?? 99)) { d[v] = d[u] + w; if (w) q.push(v); else q.unshift(v); moves.push([v, w]); } log.push({ q: [...q], d: { ...d }, now: u, moves, done: new Set(done) }); } return log; })(), ZN = ZLOG.length - 1;
const zeroOne = film('Free roads join the front of the queue', [
  'Yellow roads cost 1, green roads are free. What is the cheapest way from S to T?',
  'A plain queue counts roads, not money. It would stamp A with 1 straight from S, though S–B–A costs nothing.',
  'Repair the queue: a vertex reached by a free road is as near as the one in hand. So it goes to the front.',
  'A vertex reached by a paid road costs one more. It goes to the back, as before.',
  'So the line still holds only two values, the smaller ones first. The front is always the cheapest vertex left.',
  'A may be written down twice, first at 1 and then at 0. The cheaper copy comes out first, and the old one is skipped.',
  'Step through it, and watch which end each new name joins.',
], [slide('k', 'steps', 0, ZN, ZN)], (g, at, v) => {
  const end = at(6), k = end ? roll(5, v.k, end) : at(5) ? Math.round(2 + at(5) * 3) : at(4) ? 2 : at(3) > 0.5 ? 1 : at(2) > 0.5 ? 1 : 0, s = ZLOG[k], wrong = at(1) * (1 - at(2)) * (1 - end);
  web(g, ZP, ZE, { edge: ([a, b, w], i) => ({ c: w ? 'yellow' : 'green', w: s.now && (a === s.now || b === s.now) && k ? 4 : 2.5, o: at(0) }), label: (e) => ({ s: String(e[2]), c: e[2] ? 'yellow' : 'green', o: at(0) }), by: { 0: -11, 2: -11, 4: -11, 5: -11, 8: -11 }, vertex: (x) => ({ o: at(0), c: x === s.now ? 'blue' : 'soft' }) });
  Object.keys(ZP).forEach((x) => { if (x in s.d) say(g, String(s.d[x]), ZP[x][0], ZP[x][1] + (ZP[x][1] > 150 ? 24 : -24), { c: 'pink', size: 15, bold: true, o: at(0) }); });
  if (wrong) { const way = (a, b, c, t) => { const [p, q] = between(ZP[a], ZP[b], 15); link(g, p, q, { c, w: 6, upto: t, o: wrong }); }; way('S', 'A', 'red', wrong); say(g, 'not 1 but 0', 62, 28, { c: 'red', o: wrong }); way('S', 'B', 'green', seg(wrong, 0, 2)); way('B', 'A', 'green', seg(wrong, 1, 2)); }
  left(g, 'front', 30, 214, { c: 'soft', o: at(0) }); right(g, 'back', 372, 214, { c: 'soft', o: at(0) }); g.line([[30, 262], [372, 262]], { c: 'faint', w: 1, o: at(0) });
  const n = s.q.length, X = 200 - n * 23; s.q.forEach((x, i) => { const m = s.moves?.find((e) => e[0] === x), first = s.q.indexOf(x) === i && !s.done?.has(x), c = !first ? 'soft' : m ? (m[1] ? 'yellow' : 'green') : 'blue', t = end || !m ? 1 : at(3) && m[1] ? during(at(3), 0.2, 0.8) : k === 1 && m && !m[1] ? during(at(2), 0.5, 1) : k === 1 ? at(3) : 1; g.rect(X + i * 46 + (m && !m[1] ? -24 : 24) * (1 - t), 226, 42, 30, { c, fill: 0.25, w: 1.5, o: t * at(0) }); say(g, first ? x : `(${x})`, X + i * 46 + 21 + (m && !m[1] ? -24 : 24) * (1 - t), 241, { size: 15, o: t * at(0) }); });
  if (!n) say(g, 'empty: done', 200, 241, { c: 'soft' }); say(g, s.again ? `the old copy of ${s.now} came out: skip it` : s.now ? `${s.now} was taken from the front` : 'S waits with cost 0', 200, 284, { size: 14, c: 'blue', o: Math.max(at(2), end) });
  if (at(4) && !at(5) && !end) say(g, 'costs in line: small ones first', 200, 214, { c: 'green', o: at(4) });
});

// ---------- 2.6 Two waves
const waves = film('Search from both ends and meet in the middle', [
  'From every vertex two new roads lead on. The goal is 6 steps away. A search from S doubles its front at each step.',
  ['By the time it reaches the goal it has touched over a hundred vertices, nearly all of them in the wrong place.', 4],
  'Now let the goal search too, back towards the start. Take turns, one level each.',
  'Each wave only has to go 3 steps. Two small waves replace one huge one.',
  'The big one’s last level alone is 64 vertices. The small ones end with 8 each. Half the depth means the square root of the size.',
  'Finish whole levels before you stop. In the middle of a level the first meeting can be one step longer than the best.',
  'Move the goal away. One search explodes, two halves hold out far longer.',
], [slide('d', 'distance', 2, 40, 6, 2)], (g, at, v) => {
  const end = at(6), Y = 128, X = (k) => 40 + k * 53, fan = (x0, dir, n, t, c, H, o) => { for (let k = 0; k < n; k++) { const a = 2 ** k, b = 2 ** (k + 1), u = seg(t, k, n); if (u <= 0) break; range(b).forEach((j) => { const y0 = Y + ((Math.floor(j / 2) + 0.5) / a - 0.5) * H * (a > 1 ? 1 : 0), y1 = Y + ((j + 0.5) / b - 0.5) * H; g.line([[x0 + dir * k * 53, y0], [x0 + dir * (k + 1) * 53, y1]], { c, w: k > 3 ? 1 : 1.8, upto: u, o }); }); } };
  if (!end) { const big = 1 - at(2); if (big > 0) fan(X(0), 1, 6, at(1) || 0.17 * at(0), 'yellow', 220, big); if (at(2)) { fan(X(0), 1, 3, during(at(2), 0, 0.5) * 0.34 + at(3) * 0.66, 'blue', 130, 1); fan(X(6), -1, 3, during(at(2), 0.5, 1) * 0.34 + at(3) * 0.66, 'green', 130, 1); }
    node(g, 'S', [X(0), Y], { c: 'blue', o: at(0) }); node(g, 'T', [X(6), Y], { c: 'green', o: at(0) });
    say(g, at(1) ? `one wave: ${2 ** (Math.round(at(1) * 6) + 1) - 1} vertices` : '', 200, 264, { c: 'yellow', size: 15, o: at(1) * big }); say(g, `two waves: 15 + 15 = 30 vertices, against ${127}`, 200, 252, { size: 15, o: at(3) }); say(g, 'last level: 8 and 8, against 64', 200, 276, { size: 15, c: 'yellow', o: at(4) * (1 - at(5)) }); if (at(5)) { g.dot([X(3), Y], { c: 'pink', r: 12 + 70 * at(5), ring: true, w: 2.5 }); say(g, 'finish the level, then compare', 200, 276, { c: 'pink', size: 14, o: at(5) }); } }
  else { const d = v.d, a = 2 ** (d + 1) - 1, b = 2 * (2 ** (d / 2 + 1) - 1), big = (x) => (x < 1e6 ? x.toLocaleString('en-GB') : x < 1e9 ? `${(x / 1e6).toFixed(1)} million` : x < 1e12 ? `${(x / 1e9).toFixed(1)} billion` : `${(x / 1e12).toFixed(1)} million million`), L = (x) => (Math.log10(x) / 12.5) * 320; [[a, 'one wave', 'yellow', 60], [b, 'two waves', 'blue', 160]].forEach(([x, w, c, y]) => { left(g, w, 40, y, { c, size: 15 }); g.rect(40, y + 14, L(x) * end, 24, { c, fill: 0.7, w: 0 }); left(g, `${big(x)} vertices`, 40, y + 54, { size: 16 }); }); range(13).forEach((i) => g.line([[40 + (i / 12.5) * 320, 240], [40 + (i / 12.5) * 320, 246]], { c: 'soft', w: 1.5 })); left(g, 'each mark is ten times the one before', 40, 262, { c: 'soft' }); }
});

// ---------- 2.7 Loops found by a search
const LP = { A: [48, 150], B: [120, 80], C: [120, 220], D: [200, 80], E: [200, 220], F: [280, 60], G: [280, 150], H: [355, 100], I: [355, 210] }, LE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['D', 'E'], ['D', 'F'], ['D', 'G'], ['F', 'H'], ['G', 'H'], ['E', 'I'], ['G', 'I']], LK = Object.keys(LP);
const loops = film('The edge that a search does not need', [
  'What is the shortest loop in this graph? Search from A, and keep the edges that found something new.',
  'They form a tree, so no loop yet. Every edge left over joins two vertices already met.',
  'Take one of them. Go up from both of its ends to A. Up, across and down again is a round trip.',
  'Its length is the two distances plus 1. That is quick to compute for every edge left over.',
  'But the two ways up may share a stretch. Then the true loop is shorter than the round trip. The search from A is too pessimistic.',
  'Start on a shortest loop itself and nothing is shared. So search from every vertex and keep the smallest number.',
  'Try each start. The smallest round trip is never below the shortest loop, and from some starts it is equal.',
], [slide('s', 'start', 0, 8, 2, 1, (i) => LK[i])], (g, at, v) => {
  const end = at(6), s = end ? LK[roll(5, v.s, end)] : at(5) > 0.4 ? 'F' : 'A', { d, up, q } = hops(LE, s), tree = (e) => up[e[0]] === e[1] || up[e[1]] === e[0], rest = LE.filter((e) => !tree(e)), val = (e) => d[e[0]] + d[e[1]] + 1, best = rest.reduce((a, b) => (val(b) < val(a) ? b : a)), pick1 = end || at(5) ? best : ['G', 'H'], e = LE.find((x) => x[0] === pick1[0] && x[1] === pick1[1]), show = Math.max(at(2), end), p = back(up, e[0]), r = back(up, e[1]), share = p.filter((x) => r.includes(x)).length - 1, grow = end || at(5) ? 1 : at(0);
  LE.forEach((x) => { const kid = up[x[0]] === x[1] ? x[0] : x[1], t = tree(x); link(g, LP[t ? up[kid] : x[0]], LP[t ? kid : x[1]], t ? { c: 'blue', w: 3, upto: seg(grow, q.indexOf(kid), q.length) } : { c: tint('soft', 'yellow', Math.max(at(1), end)), w: 2.5, dash: true, o: at(0) }); if (t) link(g, LP[x[0]], LP[x[1]], { c: 'faint', w: 1.5 }); });
  if (show) { [p, r].forEach((w) => w.slice(1).forEach((x, i) => link(g, LP[w[i]], LP[x], { c: i < share ? tint('green', 'red', Math.max(at(4), end)) : 'green', w: 7, o: 0.6, upto: seg(show, w.length - 1 - i, w.length) }))); link(g, LP[e[0]], LP[e[1]], { c: 'green', w: 7, o: 0.6 * show }); }
  LK.forEach((x) => node(g, end || at(3) ? String(d[x]) : x, LP[x], { o: at(0), c: x === s ? 'blue' : 'soft' })); if (end || at(3)) LK.forEach((x) => say(g, x, LP[x][0], LP[x][1] + (LP[x][1] > 140 ? 24 : -24), { c: 'soft', size: 12 }));
  say(g, `${d[e[0]]} + ${d[e[1]]} + 1 = ${val(e)}`, 200, 262, { size: 16, o: Math.max(at(3), end) }); say(g, share ? `shared both ways: ${share}, so the loop has ${val(e) - 2 * share}` : 'nothing shared: a real loop', 200, 284, { size: 14, c: share ? 'red' : 'green', o: Math.max(at(4), end) }); if (at(1) && !at(2) && !end) say(g, `${rest.length} edges left over`, 200, 262, { c: 'yellow', size: 15, o: at(1) });
});

export default { '2.1': queue, '2.2': marking, '2.3': sweeps, '2.4': wells, '2.5': zeroOne, '2.6': waves, '2.7': loops };
