// Chapter 35: random walks and electrical networks.
import { dp, during, lesson, mid, mix, net, now, say, slide, step, sum, tint, upto, wire } from './b-lib.js';

/** A fixed random walk: the vertices visited from s, over neighbour lists. */
const walk = (N, s, len, seed = 7) => { const out = [s]; let q = seed; upto(len).forEach(() => { q = (q * 16807) % 2147483647; const L = N[out.at(-1)]; out.push(L[Math.floor((q / 2147483647) * L.length)]); }); return out; };
const nbs = (n, E) => upto(n).map((v) => E.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])));
const token = (g, P, W, s, r = 8) => { const i = Math.min(W.length - 2, Math.floor(s)), f = Math.min(1, s - i), a = P[W[i]], b = P[W[i + 1]], p = [mix(a[0], b[0], f), mix(a[1], b[1], f)]; g.dot(p, { r, c: 'pink' }); g.circle(p, r + 2.5, { c: 'ink', w: 2 }); };

// ---------- 35.1 Stationary
const RP = [[70, 60], [70, 180], [170, 120], [265, 120], [350, 120]], RE = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4]], RN = nbs(5, RE), LONG = walk(RN, 4, 4000, 11);
const longRun = lesson('Where is the walker most of the time?', [
  'A walker takes a random edge at every step. We count how often each vertex is visited.',
  'After many steps the shares settle. The middle vertex is seen most often, the end of the tail least often. Why these numbers?',
  'Look at the edges. Say each one is used equally often in both directions. Five edges, ten directions, a tenth each.',
  'Is that stable? At a vertex with three edges, three tenths come in. They leave in three equal parts, a tenth on each edge. It fits at every vertex.',
  'So the share of a vertex is its degree divided by 10. No equation had to be solved.',
  'And the time to return is one over the share. The end of the tail has 1/10, so from there it takes 10 steps on average to come back.',
  'Let the walker run for longer or shorter and compare with the rule.',
], [slide('n', 'steps', 10, 4000, 200, 10)], (g, at, v) => {
  const k = now(at, 7), t = at(k), n = k === 0 ? Math.floor(30 * t) : k === 1 ? 30 + Math.floor(3970 * t * t) : k === 6 ? Math.floor(v.n * Math.min(1, 2 * t)) : 4000, cnt = upto(5).map((i) => LONG.slice(1, n + 1).filter((x) => x === i).length), d = RN.map((x) => x.length);
  RE.forEach(([a, b]) => wire(g, RP[a], RP[b], { r: 20, c: 'soft', w: 2.5 }));
  if (k === 2 || k === 3) RE.forEach(([a, b], i) => [[a, b], [b, a]].forEach(([x, y], j) => { const p = RP[x], q = RP[y], L = Math.hypot(q[0] - p[0], q[1] - p[1]), s = 22 + ((L - 44) * ((t * 2 + j * 0.5) % 1)), hot = k === 3 && (x === 2 || y === 2); const u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; g.dot([p[0] + u[0] * s - u[1] * 7, p[1] + u[1] * s + u[0] * 7], { r: 5, c: hot ? (y === 2 ? 'green' : 'red') : 'yellow', o: k === 2 ? during(t, i / 8, i / 8 + 0.2) : 1 }); }));
  RP.forEach((p, i) => g.node(k === 4 ? `${d[i]}/10` : '', p, { r: 20, size: 13, c: k === 3 && i === 2 ? 'yellow' : k === 5 && i === 4 ? 'yellow' : 'blue' }));
  if (k === 0) token(g, RP, LONG, 30 * t); if (k === 5) token(g, RP, [4, 3, 2, 0, 1, 0, 2, 3, 2, 3, 4], 10 * t);
  if (k < 2 || k === 6) RP.forEach((p, i) => { const s = n ? cnt[i] / n : 0, x = 50 + i * 75; g.rect(x - 22, 270 - 150 * s, 44, Math.max(0.5, 150 * s), { c: 'green', fill: 0.8 }); if (k) { g.line([[x - 27, 270 - 15 * d[i]], [x + 27, 270 - 15 * d[i]]], { c: 'yellow', w: 2, o: k === 1 ? during(t, 0.8, 1) : 1 }); } mid(g, dp(s, 2), x, 283, { size: 12, c: 'soft' }); });
  else say(g, ['', '', '10 directions, 1/10 each', '3 in, 3 out', 'degree ÷ 10', '10 steps on average'][k], { o: 0.4 + 0.6 * t });
});

// ---------- 35.2 Lollipop
const LP = [...upto(5).map((i) => [85 + 52 * Math.cos((2 * Math.PI * i) / 5), 120 + 52 * Math.sin((2 * Math.PI * i) / 5)]), [205, 120], [270, 120], [335, 120]], LE = [...upto(5).flatMap((i) => upto(i).map((j) => [j, i])), [0, 5], [5, 6], [6, 7]], LN = nbs(8, LE);
const slow = lesson('In quickly, out slowly', [
  'Five vertices all joined to each other, and a tail with three edges. How long does a walker take from one end to the other?',
  'Start at the tip. The first step is forced: 1. We look at the crossings one by one.',
  'A trick for the next crossing: cut the graph off just behind it. Then the target is a leaf. With m edges the walker returns to a leaf after 2m steps on average, and the first of them is the step away.',
  'So a crossing with k edges behind it takes 2k + 1 steps. From the tip: 1, then 3, then 5. That makes 9.',
  'Now the other way. All ten edges of the dense part lie behind from the start: 21, then 23, then 25. That makes 69.',
  'The dense part pulls the walker back. With half of n vertices in each part, the way out takes about n/2 times as long as the way in.',
  'Choose the size of the dense part and the length of the tail.',
], [slide('a', 'dense part', 3, 12, 5), slide('l', 'tail', 1, 12, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 6) { const a = v.a, l = v.l, P = upto(a).map((i) => [90 + 60 * Math.cos((2 * Math.PI * i) / a), 95 + 60 * Math.sin((2 * Math.PI * i) / a)]), T = upto(l + 1).map((i) => [150 + (i * 220) / 12, 95]); upto(a).forEach((i) => upto(i).forEach((j) => wire(g, P[i], P[j], { r: 6, c: 'soft', w: 1 }))); T.slice(1).forEach((p, i) => wire(g, T[i], p, { r: 6, c: 'soft', w: 2.5 })); [...P, ...T.slice(1)].forEach((p) => g.dot(p, { r: 6, c: 'blue' })); mid(g, `in: ${(l * l).toLocaleString('en-GB')} steps`, 200, 205, { size: 17, bold: true, c: 'green', o: 0.4 + 0.6 * t }); mid(g, `out: ${(l * l + a * (a - 1) * l).toLocaleString('en-GB')} steps`, 200, 238, { size: 17, bold: true, c: 'red', o: 0.4 + 0.6 * t }); return; }
  const behind = k === 2 ? [7, 6, 5] : [];
  LE.forEach(([a, b], i) => { const tail = i >= 10, gone = k === 2 && !tail ? 1 - 0.85 * t : 1, hot = k === 2 && tail && b > 5; wire(g, LP[a], LP[b], { r: 13, c: hot ? 'yellow' : 'soft', w: hot ? 4 : 2.2, o: k === 2 && i === 10 ? 1 - 0.85 * t : gone }); });
  LP.forEach((p, i) => g.node('', p, { r: 13, c: k === 2 && behind.includes(i) ? 'yellow' : i === 7 ? 'green' : i === 0 ? 'pink' : 'blue', o: k === 2 && !behind.includes(i) ? 1 - 0.7 * t : 1 }));
  if (k === 0 || k === 5) token(g, LP, walk(LN, k ? 0 : 7, 26, k ? 5 : 23), 26 * t, 7); if (k === 1) token(g, LP, [7, 6], t, 7);
  const lab = (vals, c, o) => vals.forEach((x, i) => mid(g, String(x), [(LP[0][0] + 205) / 2, 238, 303][i], 92, { size: 17, bold: true, c, o: o(i) }));
  if (k === 1) lab(['', '', '1'], 'green', () => t); if (k === 3) lab([5, 3, 1], 'green', (i) => step(t, 2 - i, 3)); if (k === 4) lab([21, 23, 25], 'red', (i) => step(t, i, 3));
  if (k === 2) mid(g, '2 edges: back at the leaf after 4 steps, so 3 to get there', 200, 205, { size: 13, c: 'yellow', o: during(t, 0.4, 1) });
  say(g, ['who is faster?', 'first crossing: 1', 'k edges behind: 2k + 1', '5 + 3 + 1 = 9', '21 + 23 + 25 = 69', 'in: 9, out: 69'][k], { o: 0.4 + 0.6 * t });
});

// ---------- 35.3 Foster
const FP = { A: [60, 70], B: [60, 190], C: [170, 130], D: [270, 130], E: [355, 130] }, FE = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E']], FL = ['2/3', '2/3', '2/3', '1', '1'], FAT = [[36, 130], [120, 80], [120, 182], [220, 110], [312, 110]];
const shares = lesson('Resistance is a share of trees', [
  'Every edge is a resistor of 1 ohm. What does the whole network measure between A and B? The edge has 1, the way round has 2.',
  'Side by side they make 1 ÷ (1 + 1/2) = 2/3. The tail doesn’t matter: no current goes there.',
  'Do that for each edge. In the triangle 2/3 each, in the tail 1 each. The sum is 4, one less than the number of vertices. Is that chance?',
  'Look at the spanning trees. There are three of them. Each leaves out one edge of the triangle.',
  'The edge AB is in two of the three: 2/3. The tail edges are in all of them: 1. The resistance is the share of trees that contain the edge.',
  'And each tree has 4 edges. So the shares have to add up to 4. In any graph with n vertices, the sum is n − 1.',
  'Turn a dial to add more ways between A and B. The edge AB becomes less important, and its share falls.',
], [slide('p', 'more ways', 1, 6, 1)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 6) { const p = v.p, A = [70, 140], B = [330, 140]; wire(g, A, B, { r: 18, c: 'yellow', w: 5 }); upto(p).forEach((i) => { const y = 140 + (i % 2 ? 1 : -1) * (38 + 30 * Math.floor(i / 2)), M = [200, y]; wire(g, A, M, { r: 12, c: 'soft', w: 2.2 }); wire(g, M, B, { r: 12, c: 'soft', w: 2.2 }); g.dot(M, { r: 8, c: 'blue' }); }); [['A', A], ['B', B]].forEach(([s, q]) => g.node(s, q, { r: 18, c: 'blue' })); say(g, `resistance = share = 2/${2 + p}`, { o: 0.4 + 0.6 * t }); return; }
  const tree = k === 3 ? Math.min(2, Math.floor(t * 3)) : k === 4 ? Math.min(2, Math.floor(t * 3)) : k === 5 ? 1 : -1;
  net(g, FP, FE, { r: 17, edge: (i) => { const inT = tree >= 0 && i !== tree; if (k === 0 || k === 1) return { c: i === 0 ? 'yellow' : i < 3 ? 'green' : 'soft', w: i < 3 ? 2.5 + 2 * t : 2.2, o: k === 1 && i > 2 ? 1 - 0.6 * t : 1 }; if (tree >= 0) return { c: inT ? 'green' : 'soft', w: inT ? 5 : 1.5, o: inT ? 1 : 0.35 }; return { c: 'soft', w: 2.5 }; } });
  if (k === 2 || k === 4 || k === 5) FL.forEach((s, i) => mid(g, s, ...FAT[i], { size: 16, bold: true, c: 'yellow', o: k === 2 ? step(t, i, 5) : 1 }));
  if (k === 0) { mid(g, '1', 40, 130, { size: 16, c: 'yellow', bold: true, o: t }); mid(g, '2', 130, 130, { size: 16, c: 'green', bold: true, o: t }); }
  say(g, ['1 ohm next to 2 ohms', '2/3 ohm', '2/3 + 2/3 + 2/3 + 1 + 1 = 4', `tree ${tree + 1} of 3`, 'AB is in 2 of 3 trees', 'every tree has n − 1 edges'][k], { o: k === 3 ? 1 : 0.4 + 0.6 * t });
});

// ---------- 35.4 Energy
const S = [45, 130], Z = [355, 130], UP = [[200, 60]], DN = [[125, 200], [200, 215], [275, 200]];
const share = lesson('How a current splits', [
  'One unit has to get from s to t. The upper way has 2 edges, the lower one 4. Sending x along an edge costs x².',
  'All of it above: 2 × 1² = 2. That is dear, because the square punishes crowds.',
  'Half each: 2 × 1/4 + 4 × 1/4 = 1.5. Better. Is there something better still?',
  'Move the split and watch the cost. It’s a parabola with one lowest point: 2/3 above, 1/3 below.',
  'There, length × flow is the same on both ways: 2 × 2/3 = 4 × 1/3. That’s a voltage. A current finds the cheapest split by itself.',
  'The lowest cost, 4/3, is the resistance. So any split you try gives an upper bound, and closing a way can only make it dearer.',
  'Choose the share above. You won’t get below 4/3.',
], [slide('x', 'above', 0, 1, 0.5, 0.01, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k), x = k === 0 ? 0.5 : k === 1 ? 1 : k === 2 ? 1 - 0.5 * t : k === 3 ? 0.5 + 0.35 * Math.sin(2 * Math.PI * t) + t / 6 : k === 6 ? v.x : 2 / 3, cost = 2 * x * x + 4 * (1 - x) ** 2, chart = k === 3 || k === 6, sq = chart ? 0.62 : 1, Q = ([a, b]) => [a * (chart ? 0.55 : 1) + (chart ? 5 : 0), b * sq + (chart ? 45 : 0)], up = [S, ...UP, Z].map(Q), dn = [S, ...DN, Z].map(Q);
  up.slice(1).forEach((p, i) => wire(g, up[i], p, { r: 9, c: 'yellow', w: 1.5 + 9 * x })); dn.slice(1).forEach((p, i) => wire(g, dn[i], p, { r: 9, c: 'green', w: 1.5 + 9 * (1 - x) }));
  if (k > 0) [[up, x, 'yellow'], [dn, 1 - x, 'green']].forEach(([L, f]) => { if (f < 0.02) return; upto(L.length - 1).forEach((i) => { const u = (t * 2 * (0.3 + f)) % 1; g.dot([mix(L[i][0], L[i + 1][0], u), mix(L[i][1], L[i + 1][1], u)], { r: 3.5, c: 'ink' }); }); });
  [...up.slice(1, -1), ...dn.slice(1, -1)].forEach((p) => g.dot(p, { r: 8, c: 'blue' })); g.node('s', up[0], { r: 14, c: 'blue' }); g.node('t', up.at(-1), { r: 14, c: 'blue' });
  if (chart) { const X = (a) => 245 + 130 * a, Y = (c) => 235 - 42 * c; g.line([[245, 50], [245, 235], [382, 235]], { c: 'soft', w: 2 }); g.line(upto(41).map((i) => [X(i / 40), Y(2 * (i / 40) ** 2 + 4 * (1 - i / 40) ** 2)]), { c: 'soft', w: 3 }); g.line([[245, Y(4 / 3)], [382, Y(4 / 3)]], { c: 'green', w: 1.5, dash: true }); g.dot([X(x), Y(cost)], { r: 7, c: 'pink' }); mid(g, 'share above', 312, 252, { size: 12, c: 'soft' }); mid(g, 'cost', 268, 42, { size: 12, c: 'soft' }); }
  if (k === 4) { mid(g, '2 × 2/3 = 4/3', 200, 105, { size: 16, bold: true, c: 'yellow', o: step(t, 0, 2) }); mid(g, '4 × 1/3 = 4/3', 200, 165, { size: 16, bold: true, c: 'green', o: step(t, 1, 2) }); }
  say(g, ['cost x² on each edge', 'cost 2', `cost ${dp(cost, 2)}`, `cost ${dp(cost, 2)}`, 'equal voltage on both ways', 'lowest cost = resistance = 4/3', `cost ${dp(cost, 2)}`][k], { o: 0.5 + 0.5 * t });
});

// ---------- 35.5 Cover time
const K = 8, SP = upto(K).map((i) => [200 + 100 * Math.sin((2 * Math.PI * i) / K), 128 - 100 * Math.cos((2 * Math.PI * i) / K)]), KN = upto(K).map((i) => upto(K).filter((j) => j !== i)), CW = walk(KN, 0, 80, 99), first = upto(K).map((i) => CW.indexOf(i));
const harmonic = (n) => sum(upto(n).map((i) => 1 / (i + 1)));
const seeAll = lesson('The last ones take longest', [
  'Eight vertices, all joined to each other. How long does a random walk take until it has seen every one?',
  'At first almost every step finds something new. Later most steps lead to old places.',
  'With j vertices missing, a step finds a new one with chance j/7. So that takes 7/j steps on average.',
  'Add the waiting times: 7/7 + 7/6 + ... + 7/1, about 18. The last vertex alone costs 7.',
  'In general that is about n log n for the complete graph. On a ring the walker creeps along the edge of the known part, and it takes about n²/2.',
  'For any graph there’s a simple bound: walk around a spanning tree. Each tree edge there and back costs at most 2m, so 2m(n − 1) steps suffice on average.',
  'Choose the number of vertices and compare the complete graph with the ring.',
], [slide('n', 'vertices', 3, 40, 8)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 2 || k === 3) { const h = upto(7).map((i) => 7 / (7 - i)); h.forEach((x, i) => { const X = 62 + i * 46, o = k === 2 ? step(t, i, 7) : 1; g.rect(X - 16, 220 - 24 * x * o, 32, Math.max(0.5, 24 * x * o), { c: i === 6 && k === 3 ? 'red' : 'yellow', fill: 0.85 }); mid(g, dp(x, 1), X, 208 - 24 * x * o, { size: 13, c: 'ink', o }); mid(g, String(7 - i), X, 236, { size: 13, c: 'soft' }); }); mid(g, 'still missing', 200, 256, { size: 13, c: 'soft' }); say(g, k === 2 ? 'waiting time 7/j' : 'together 18.2 steps', { o: 0.4 + 0.6 * t }); return; }
  if (k === 6) { const n = v.n, a = (n - 1) * harmonic(n - 1), b = (n * (n - 1)) / 2, top = 780; [['complete graph', a, 'green', 110], ['ring', b, 'red', 190]].forEach(([s, x, c, y]) => { mid(g, `${s}: ${dp(x, 1)}`, 200, y - 24, { size: 15, c }); g.rect(40, y - 12, Math.max(2, (320 * x * t) / top), 22, { c, fill: 0.85 }); }); say(g, `${n} vertices`); return; }
  if (k === 5) { const E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5]], P = [[200, 50], [120, 120], [285, 120], [70, 200], [165, 200], [285, 200]], tour = [0, 1, 3, 1, 4, 1, 0, 2, 5, 2, 0]; [[3, 4], [4, 2], [4, 5]].forEach(([a, b]) => wire(g, P[a], P[b], { r: 14, c: 'soft', w: 1.5, o: 0.6 })); E.forEach(([a, b]) => wire(g, P[a], P[b], { r: 14, c: 'green', w: 4 })); P.forEach((p) => g.dot(p, { r: 14, c: 'blue' })); token(g, P, tour, 10 * t); say(g, 'at most 2m(n − 1)', { o: 0.4 + 0.6 * t }); return; }
  const lim = Math.max(...first), s = k === 0 ? 5 * t : k === 1 ? 5 + (lim - 5) * t : 8 * t, ring = k === 4, W = ring ? [0, 1, 0, 7, 0, 7, 6, 7, 6] : CW, seen = new Set(W.slice(0, Math.floor(s) + 1)); upto(K).forEach((i) => upto(i).forEach((j) => { if (!ring || i - j === 1 || i - j === 7) wire(g, SP[i], SP[j], { r: 15, c: 'soft', w: ring ? 2.5 : 1.1, o: ring ? 1 : 0.7 }); }));
  SP.forEach((p, i) => g.dot(p, { r: 15, c: seen.has(i) ? 'yellow' : 'blue' })); token(g, SP, W, s, 7); say(g, `${Math.floor(s + 1e-6)} steps, ${seen.size} of 8 seen`);
});

void tint;
export default { 35.1: longRun, 35.2: slow, 35.3: shares, 35.4: share, 35.5: seeAll };
