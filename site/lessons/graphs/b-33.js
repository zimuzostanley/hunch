// Chapter 33: spectral clustering.
import { blob, dp, during, eigen, laplace, lesson, mid, mix, net, now, say, slide, step, sum, tint, upto, wire } from './b-lib.js';

const minus = (x) => String(x).replace('-', '−');

// ---------- 33.1 Balanced cuts
const W = { 0: [40, 130], 1: [105, 130], 2: [165, 75], 3: [165, 185], 4: [260, 75], 5: [260, 185], 6: [335, 130] }, WE = '01 12 13 23 24 35 45 46 56'.split(' ').map((x) => [...x]), wd = upto(7).map((v) => WE.filter((e) => e.includes(String(v))).length);
const score = (k) => { const S = upto(k), c = WE.filter(([a, b]) => (+a < k) !== (+b < k)).length, x = sum(S.map((v) => wd[v])); return { c, a: k, x, ratio: c * (1 / k + 1 / (7 - k)), norm: c * (1 / x + 1 / (18 - x)) }; };
const balanced = lesson('The cheapest cut is a bad one', [
  'Split this graph into two groups. The cheapest cut takes one edge. But then vertex 0 is alone, and that’s hardly a group.',
  'So let small groups cost more. Multiply the cut by 1/|A| + 1/|B|. For a single vertex, that factor is above 1.',
  'Compare with the cut in the middle: 2 edges, but 4 against 3 vertices. Both come to 7/6. Counting vertices calls it a draw.',
  'Count the ends of edges in place of vertices. The lone vertex has 1 of 18. In the middle it’s 10 against 8.',
  'Now the middle wins clearly: 0.45 against 1.06. This is the normalised cut.',
  'Move the cut from left to right and watch both scores.',
], [slide('k', 'left group', 1, 6, 1)], (g, at, v) => {
  const k = now(at, 6), t = at(k), cut = k < 2 ? 1 : k === 2 ? 4 : k === 3 ? (t < 0.5 ? 1 : 4) : k === 4 ? 4 : v.k, show = k === 0 ? t : 1, s = score(cut), left = upto(cut).map((i) => W[i]), right = upto(7).slice(cut).map((i) => W[i]);
  blob(g, left, { r: 26, c: 'yellow', o: show }); blob(g, right, { r: 26, c: 'blue', o: show });
  net(g, W, WE, { r: 15, size: 14, edge: (i, [a, b]) => { const x = (+a < cut) !== (+b < cut); return { c: x ? 'red' : 'soft', w: x ? 2.5 + 2 * show : 2.5 }; }, node: (n) => ({ c: +n < cut ? 'yellow' : 'blue', name: k === 3 || k === 4 ? String(wd[n]) : n }) });
  if (k === 0) say(g, 'cut 1', { c: 'red', o: t });
  if (k === 1) say(g, '1 × (1/1 + 1/6) = 1.17', { o: t });
  if (k === 2) say(g, '2 × (1/4 + 1/3) = 1.17', { o: t });
  if (k === 3) say(g, t < 0.5 ? '1 against 17 ends' : '10 against 8 ends', { o: 0.4 + 0.6 * Math.abs(2 * t - 1) });
  if (k === 4) say(g, '2 × (1/10 + 1/8) = 0.45', { c: 'green', o: t });
  if (k === 5) { mid(g, `by vertices ${dp(s.ratio, 2)}`, 110, 272, { size: 15, bold: true, c: 'yellow', o: 0.5 + 0.5 * t }); mid(g, `by ends ${dp(s.norm, 2)}`, 295, 272, { size: 15, bold: true, c: 'green', o: 0.5 + 0.5 * t }); }
});

// ---------- 33.2 Relaxing
const B = { 1: [60, 45], 2: [60, 125], 3: [140, 85], 4: [260, 85], 5: [340, 45], 6: [340, 125] }, BE = '12 13 23 34 45 46 56'.split(' ').map((x) => [...x]), F = eigen(laplace(6, BE.map(([a, b]) => [a - 1, b - 1])))[1], sg = F.v[0] > 0 ? -1 : 1, fv = F.v.map((x) => x * sg * Math.sqrt(6)), hard = [-1, -1, -1, 1, 1, 1];
const relaxL = lesson('Any number instead of two', [
  'Group the graph by numbers: −1 on the left, +1 on the right. The numbers add up to 0, their squares to 6.',
  'Put the vertices on a wire at their numbers. Each edge is a spring that costs the square of its length. Only one is stretched: 2² = 4.',
  '4 divided by 6 is 0.67, the balanced score of this cut. So the best grouping is the cheapest position with only two places allowed.',
  'That is hard to find in general. So drop the rule: any place is allowed, as long as the sum stays 0 and the squares add up to 6.',
  'The springs settle by themselves. The cost falls to 0.44. More freedom can only make it cheaper, so no cut scores below 0.44.',
  'Now back to two groups. Go along the wire and try every gap. Five cuts are enough to look at.',
  'Move the cut yourself. The 0.67 of the middle isn’t far from the floor 0.44, so it can’t be far from the best.',
], [slide('k', 'cut after', 1, 5, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k), soft = k < 4 ? 0 : k === 4 ? t : 1, wireOn = k === 0 ? 0 : 1, x = hard.map((h, i) => mix(h, fv[i], soft)), X = (y) => 200 + y * 105, cut = k === 5 ? 1 + Math.min(4, Math.floor(t * 5)) : k === 6 ? v.k : 3, order = [0, 1, 2, 3, 4, 5], S = order.slice(0, cut), rows = [0, 1, 0.5, 0.5, 0, 1];
  net(g, B, BE, { r: 13, size: 13, edge: (i, [a, b]) => { const cr = S.includes(a - 1) !== S.includes(b - 1); return { c: k >= 5 && cr ? 'red' : 'soft', w: k >= 5 && cr ? 4 : 2.2 }; }, node: (n) => ({ c: k >= 5 ? (S.includes(n - 1) ? 'yellow' : 'blue') : tint('soft', hard[n - 1] < 0 ? 'yellow' : 'blue', k === 0 ? t : 1), name: k === 0 && t > 0.5 ? (hard[n - 1] < 0 ? '−1' : '+1') : n }) });
  if (wireOn) {
    const o = k === 1 ? t : 1, P = x.map((y, i) => [X(y), 178 + 44 * rows[i]]); g.line([[60, 240], [340, 240]], { c: 'soft', w: 2, o }); [-1, 0, 1].forEach((m) => mid(g, minus(m), X(m), 255, { size: 12, c: 'soft', o }));
    BE.forEach(([a, b]) => wire(g, P[a - 1], P[b - 1], { r: 10, c: Math.abs(x[a - 1] - x[b - 1]) > 1e-9 ? 'pink' : 'soft', w: 2, o })); P.forEach((p, i) => g.node(String(i + 1), p, { r: 10, size: 11, c: k >= 5 ? (S.includes(i) ? 'yellow' : 'blue') : hard[i] < 0 ? 'yellow' : 'blue', o }));
    if (k === 3) upto(6).forEach((i) => g.line([[P[i][0] - 14 - 8 * t, P[i][1]], [P[i][0] - 14, P[i][1]]], { c: 'green', w: 2, o: t }));
  }
  const cost = sum(BE.map(([a, b]) => (x[a - 1] - x[b - 1]) ** 2)) / 6, c = BE.filter(([a, b]) => S.includes(a - 1) !== S.includes(b - 1)).length;
  say(g, ['two values', 'cost 4', '4 ÷ 6 = 0.67', 'free to move', `cost ÷ 6 = ${dp(cost, 2)}`, `cut ${c}, score ${dp(c * (1 / cut + 1 / (6 - cut)), 2)}`, `score ${dp(c * (1 / cut + 1 / (6 - cut)), 2)}, floor 0.44`][k], { o: k === 4 ? 1 : 0.5 + 0.5 * t });
});

// ---------- 33.3 A walker's view
const GL = [[50, 60], [50, 190], [130, 125]], GR = [[350, 60], [350, 190], [270, 125]], GP = [...GL, ...GR], ACROSS = [[2, 5], [0, 3], [1, 4]];
const walkL = lesson('A group is a place you don’t leave', [
  'A walker takes a random edge at every step. Where do we find it after a long time? At each vertex in proportion to its degree.',
  'So look at the ends of edges on the left. There are 7, and the walker uses each of them equally often.',
  'Only one of the seven leads out. So a walker on the left leaves in 1 step out of 7. On average it stays for 7 steps.',
  'The same on the right: 1 in 7. Add the two chances: 2/7. That is exactly the normalised cut.',
  'So the best split is the one that a walker crosses most rarely. That’s why slow mixing and good groups are the same thing.',
  'Add edges across. Does the walker still get stuck?',
], [slide('b', 'edges across', 1, 3, 1)], (g, at, v) => {
  const k = now(at, 6), t = at(k), X = ACROSS.slice(0, k === 5 ? v.b : 1), E = [[0, 1], [0, 2], [1, 2], [3, 4], [3, 5], [4, 5], ...X], N = upto(6).map((i) => E.filter((e) => e.includes(i)).map((e) => (e[0] === i ? e[1] : e[0]))), vol = sum(N.slice(0, 3).map((x) => x.length));
  E.forEach(([a, b], i) => wire(g, GP[a], GP[b], { r: 18, c: i >= 6 && k > 1 ? 'red' : 'soft', w: i >= 6 && k > 1 ? 4 : 2.5 }));
  if (k === 1 || k === 2) upto(3).forEach((a) => N[a].forEach((b, j) => { const p = GP[a], q = GP[b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), out = b > 2, i = [0, 2, 4][a] + j, o = k === 1 ? step(t, i, 7) : 1; g.dot([p[0] + ((q[0] - p[0]) * 30) / d, p[1] + ((q[1] - p[1]) * 30) / d], { r: 5 + (k === 2 && out ? 3 * t : 0), c: k === 2 && out ? 'red' : 'yellow', o }); }));
  GP.forEach((p, i) => g.node(k === 0 || k === 5 ? `${N[i].length}` : '', p, { r: 18, size: 14, c: i < 3 ? 'yellow' : 'blue', o: 1 }));
  if (k === 0 || k >= 3) { let p = 0; const path = [0], big = k === 5 ? 28 : 22; let seed = 5; upto(big).forEach(() => { seed = (seed * 137 + 41) % 1009; p = N[p][seed % N[p].length]; path.push(p); }); const s = Math.min(big - 1e-6, t * big), i = Math.floor(s), f = s - i, a = GP[path[i]], b = GP[path[i + 1]]; const q = [mix(a[0], b[0], f), mix(a[1], b[1], f)]; if (k === 0 || k === 5) g.circle(q, 14, { c: 'pink', w: 5 }); else { g.dot(q, { r: 9, c: 'pink' }); g.circle(q, 12, { c: 'ink', w: 2 }); } }
  say(g, ['chance = degree ÷ 14', '7 ends on the left', 'leaves with chance 1/7', '1/7 + 1/7 = 2/7', 'rarely crossed = well split', `${X.length}/${vol} + ${X.length}/${vol} = ${dp((2 * X.length) / vol, 2)}`][k], { o: during(t, 0, 0.3) * 0.7 + 0.3 });
});

// ---------- 33.4 The eigengap
const TRI = upto(3).flatMap((i) => { const x = 40 + i * 125; return [[x, 45], [x, 115], [x + 62, 80]].map((p) => p); }), IN = upto(3).flatMap((i) => [[3 * i, 3 * i + 1], [3 * i, 3 * i + 2], [3 * i + 1, 3 * i + 2]]);
const HUE = ['yellow', 'blue', 'pink'];
const gapL = lesson('Read the number of groups off the spectrum', [
  'Three triangles without any connection. The normalised Laplacian has the eigenvalue 0 three times, once for each piece.',
  'Each vertex takes its three entries as a point in space. All points of a triangle coincide. Three places, three groups.',
  'Now connect them with weak edges. Two of the zeros are lifted a little. The rest hardly move.',
  'So after the third eigenvalue there’s a wide gap. To the left of it, whole groups move against each other. To the right, groups are torn apart.',
  'That’s the rule of thumb: the number of eigenvalues before the largest gap is the number of groups.',
  'Make the connections stronger. When does the gap stop pointing to three?',
], [slide('w', 'strength', 0, 6, 1, 0.5)], (g, at, v) => {
  const k = now(at, 6), t = at(k), w = k < 2 ? 0 : k === 2 ? 0.2 * t : k < 5 ? 0.2 : v.w, E = [...IN.map((e) => [...e, 1]), [2, 3, w], [5, 6, w]], M = laplace(9, E), N = M.map((r, i) => r.map((x, j) => x / Math.sqrt(M[i][i] * M[j][j]))), e = eigen(N).map((x) => Math.max(0, x.w)), X = (x) => 45 + 165 * x, jump = e.slice(1).map((x, i) => x - e[i]), at0 = jump.indexOf(Math.max(...jump)) + 1;
  if (w) [[2, 3], [5, 6]].forEach(([a, b]) => wire(g, TRI[a], TRI[b], { r: 13, c: 'red', w: 1 + 1.1 * w })); IN.forEach(([a, b]) => wire(g, TRI[a], TRI[b], { r: 13, c: 'soft', w: 2.5 })); TRI.forEach((p, i) => g.node('', p, { r: 13, c: HUE[Math.floor(i / 3)] }));
  if (k === 1) { const O = [200, 235], ax = [[120, 262], [280, 262], [200, 165]]; ax.forEach((p, i) => { g.line([O, p], { c: 'soft', w: 2 }); }); TRI.forEach((p, i) => { const q = ax[Math.floor(i / 3)], s = during(t, 0.1, 0.9); if (s > 0) g.dot([mix(p[0], q[0], s), mix(p[1], q[1], s)], { r: 7, c: HUE[Math.floor(i / 3)], o: 0.9 }); }); return; }
  g.line([[35, 222], [380, 222]], { c: 'soft', w: 2 }); [0, 1, 2].forEach((m) => { g.line([[X(m), 222], [X(m), 228]], { c: 'soft', w: 2 }); mid(g, String(m), X(m), 240, { size: 13, c: 'soft' }); });
  const pile = {}; e.forEach((x, i) => { const key = Math.round(X(x) / 9); pile[key] = (pile[key] ?? -1) + 1; g.dot([X(x), 214 - 12 * pile[key]], { r: 5.5, c: i < 3 ? 'green' : 'soft', o: k === 0 ? step(t, i, 9) : 1 }); });
  if (k >= 3) { const a = X(e[at0 - 1]) + 8, b = X(e[at0]) - 8, m = k === 3 ? t : 1; g.line([[a, 256], [mix(a, b, m), 256]], { c: 'yellow', w: 4 }); }
  say(g, ['0, 0, 0', '', 'two zeros are lifted', 'a wide gap', `${at0} before the gap`, `the gap says ${at0}`][k], { o: 0.4 + 0.6 * t });
});

// ---------- 33.5 From points to a graph
const PT = [[87, 90], [112, 70], [119, 102], [97, 120], [135, 82], [215, 90], [270, 50], [365, 75], [285, 105], [255, 155]], dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), all = PT.flatMap((p, i) => PT.slice(0, i).map((q, j) => [j, i, dist(p, q)])), NB = PT.map((p, i) => all.filter((e) => e.includes(i)).filter((e) => e[0] === i || e[1] === i).sort((a, b) => a[2] - b[2]).slice(0, 3).map((e) => (e[0] === i ? e[1] : e[0])));
const parts = (n, E) => { const c = upto(n); E.forEach(([a, b]) => { const x = c[a], y = c[b]; if (x !== y) c.forEach((z, i) => { if (z === y) c[i] = x; }); }); return [...new Set(c)].map((x) => upto(n).filter((i) => c[i] === x)); };
const pointsL = lesson('Which points are neighbours?', [
  'Ten measured points. By eye there are two groups, a dense one and a loose one. But so far there’s no graph.',
  'First idea: join all points closer than a fixed distance. For the dense group this radius is right. The loose one falls to pieces.',
  'So take a larger radius. But before the loose group holds together, it has already grown into the dense one. No radius gives the two groups.',
  'Second idea: every point names its 3 nearest ones. Dense or loose doesn’t matter now, everybody has neighbours.',
  'Third idea: join all pairs, with a weight that falls off quickly with the distance. Then you have to choose how quickly.',
  'This choice decides more than all the algebra after it. Set the radius: can you get the two groups you see?',
], [slide('e', 'radius', 20, 160, 70, 2)], (g, at, v) => {
  const k = now(at, 6), t = at(k), eps = k === 1 ? 45 * t : k === 2 ? 45 + 90 * t : k === 5 ? v.e : 0, E = k === 3 ? all.filter(([a, b]) => NB[a].includes(b) || NB[b].includes(a)) : eps ? all.filter((e) => e[2] <= eps) : [], C = parts(10, E), hue = ['yellow', 'blue', 'pink', 'green', 'red'];
  if (eps) PT.forEach((p) => g.circle(p, eps / 2, { c: 'soft', w: 1, o: 0.6 }));
  if (k === 4) all.forEach(([a, b, d]) => { const s = mix(20, 60, t), w = Math.exp(-d * d / (2 * s * s)); if (w > 0.02) g.line([PT[a], PT[b]], { c: 'green', w: 1 + 3 * w, o: Math.min(1, w + 0.05) }); });
  E.forEach(([a, b], i) => g.line([PT[a], PT[b]], { c: 'soft', w: 2.2, o: k === 3 ? step(t, i, E.length) : 1 }));
  C.forEach((S, i) => S.forEach((x) => g.dot(PT[x], { r: 8, c: k === 0 || k === 4 ? 'blue' : S.length === 1 ? 'soft' : hue[i % 5], o: k === 0 ? step(t, x, 10) : 1 })));
  say(g, ['ten points', `${C.length} pieces`, C.length === 1 ? 'one piece' : `${C.length} pieces`, '3 nearest: 2 pieces', 'weight falls with distance', C.length === 1 ? 'one piece' : C.length === 2 ? '2 pieces, but the wrong ones' : `${C.length} pieces`][k], { o: k === 5 ? 0.6 + 0.4 * t : 1 });
});

export default { 33.1: balanced, 33.2: relaxL, 33.3: walkL, 33.4: gapL, 33.5: pointsL };
