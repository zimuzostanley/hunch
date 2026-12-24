// Chapter 6: the lowest pass, deleting from the top, merging sets, growing one tree, rounds, checking a tree, coin tosses, wells.
import { arrow, back, blob, during, film, kruskal, link, mix, node, pieces, range, roll, runner, say, seg, slide, sum, web } from './a-lib.js';

const P = { A: [46, 62], B: [150, 40], C: [262, 56], D: [356, 118], E: [276, 204], F: [148, 208], G: [52, 172] }, V = Object.keys(P);
const E = [['A', 'B', 4], ['B', 'C', 7], ['C', 'D', 3], ['D', 'E', 6], ['E', 'F', 2], ['F', 'G', 8], ['A', 'G', 5], ['B', 'F', 10], ['C', 'E', 9], ['B', 'G', 11], ['C', 'F', 12]], AT = { 7: 0.4, 9: 0.45, 10: 0.42 };
const T = kruskal(E), has = (L, e) => L.some((x) => x[0] === e[0] && x[1] === e[1]), name = (e) => `${e[0]}${e[1]}`, wOf = (s) => E.find((e) => name(e) === s || name(e) === s[1] + s[0])[2], find = (s) => E.find((e) => name(e) === s);
const way = (L, a, b) => { const up = {}, q = [a]; for (const u of q) for (const [x, y] of L) for (const [p, r] of [[x, y], [y, x]]) if (p === u && r !== a && !(r in up)) { up[r] = u; q.push(r); } return back(up, b); }, PAL = ['yellow', 'green', 'pink', 'orange', 'blue', 'red', 'soft'];
const cols = (L) => { const C = pieces(V, L), c = {}; C.filter((k) => k.length > 1).forEach((k, i) => k.forEach((v) => { c[v] = PAL[i]; })); return c; };
const draw = (g, edge, vertex, more = {}) => web(g, P, E, { edge, vertex, label: (e) => e[2], at: AT, ...more });

// ---------- 6.1 The lowest pass
const pass = film('The route with the lowest pass', [
  'Each number is the height of the pass on a road. A truck wants to go from A to F. Only the highest pass on the way matters to it.',
  'Over G the highest pass is 8. Over B it is 10. Is there anything better?',
  'Turn it round. Open the roads in the order of their height, and wait until A and F are joined.',
  'That happens at 7. Below 7 there was no route at all. So 7 is the best possible, over B, C, D and E.',
  'Look at the roads that joined two separate pieces when they opened. They form a tree: the minimum spanning tree.',
  'So one tree answers this for every pair. The way through the tree always has the lowest possible highest pass.',
  'Raise the limit and watch the pieces grow together.',
], [slide('h', 'open up to', 1, 12, 7)], (g, at, v) => {
  const end = at(6), h = end ? 1 + (v.h - 1) * end : at(2) ? 1 + 6 * at(2) : 0, open = E.filter((e) => e[2] <= h + 0.01), tree = at(4) && !end, c = h ? cols(open) : {}, best = way(T, 'A', 'F'), pair = way(T, 'G', 'D');
  draw(g, (e) => { const on = has(open, e), t = has(T, e); if (tree) return { o: t ? 1 : 0.25, c: t ? 'green' : 'soft', w: t ? 5 : 2 }; if (at(3) && !end) { const i = best.findIndex((x, j) => best[j + 1] && name(e).includes(x) && name(e).includes(best[j + 1])); return { c: i >= 0 ? 'yellow' : on ? 'soft' : 'faint', w: i >= 0 ? 5 : 2 }; } return { o: at(0), c: h ? (on ? c[e[0]] : 'faint') : 'soft', w: on ? 5 : 2 }; }, (x) => ({ o: at(0), c: h && !tree ? c[x] ?? 'soft' : x === 'A' || x === 'F' ? 'yellow' : 'soft' }));
  if (at(1) && !at(2)) { runner(g, ['A', 'G', 'F'].map((x) => P[x]), during(at(1), 0, 0.5), { c: 'yellow' }); runner(g, ['A', 'B', 'F'].map((x) => P[x]), during(at(1), 0.5, 1), { c: 'pink' }); say(g, 'over G: 8', 130, 258, { c: 'yellow', size: 15, o: during(at(1), 0.3, 0.5) }); say(g, 'over B: 10', 270, 258, { c: 'pink', size: 15, o: during(at(1), 0.8, 1) }); }
  if (at(3) && !at(4)) runner(g, best.map((x) => P[x]), at(3), { c: 'ink' }); if (at(5) && !end) runner(g, pair.map((x) => P[x]), at(5), { c: 'ink' });
  if (at(5) && !end) say(g, `G to D through the tree: highest pass ${Math.max(...pair.slice(1).map((x, i) => wOf(pair[i] + x)))}`, 200, 258, { c: 'green', size: 15, o: at(5) }); else if (tree) say(g, 'the roads that joined two pieces', 200, 258, { c: 'green', size: 15, o: at(4) }); else if (h) say(g, `limit ${Math.floor(h + 0.01)}: ${way(open, 'A', 'F')[0] === 'A' ? 'A and F are joined' : 'A and F are apart'}`, 200, 258, { size: 15, c: 'yellow' });
});

// ---------- 6.2 From the top down
const DOWN = [...E].sort((a, b) => b[2] - a[2]), removed = (k) => { let L = [...E]; DOWN.slice(0, k).forEach((e) => { const M = L.filter((x) => x !== e); if (pieces(V, M).length === 1) L = M; }); return L; };
const topDown = film('Throw out the heaviest', [
  'All towns must stay connected, as cheaply as possible. This time start with every road and take roads away.',
  'Look at the round trip A B F G. Its dearest road is BF. Take it out, and all four are still connected by the other three.',
  'Could a cheapest network contain BF? Take it out of that network, and it falls into two parts.',
  'The rest of the round trip leads across between the parts. One of its roads joins them again, for less.',
  'So the dearest road of a round trip is never needed. That gives a method: go from the dearest road downwards.',
  ['Take a road out if it lies on a round trip. Keep it if the network would fall apart. What remains is the cheapest network.', 5],
  'Step through it yourself.',
], [slide('k', 'roads looked at', 0, 11, 11)], (g, at, v) => {
  const end = at(6), k = end ? roll(0, v.k, end) : at(5) ? Math.floor(11 * at(5) + 0.001) : 0, left = removed(k), now = DOWN[k - 1], ring = ['AB', 'BF', 'FG', 'AG'], halves = [['A', 'B', 'G'], ['C', 'D', 'E', 'F']];
  if ((at(2) || at(3)) && !at(4)) halves.forEach((h, i) => blob(g, h.map((x) => P[x]), { c: i ? 'pink' : 'blue', r: 20, o: at(2) }));
  draw(g, (e) => { const s = name(e); if (at(1) && !at(4)) { const on = ring.includes(s), i = ring.indexOf(s); if (at(2)) return { c: s === 'BF' ? 'red' : s === 'FG' && at(3) ? 'green' : on ? 'yellow' : 'faint', w: on ? 4 : 2, dash: s === 'BF', upto: s === 'FG' && at(3) ? at(3) : 1 }; return { c: on ? (s === 'BF' ? 'red' : 'yellow') : 'faint', w: on ? 2 + 2 * seg(at(1), i, 4) : 2 }; } if (at(5) || end) { const gone = !has(left, e), seen = DOWN.indexOf(e) < k; return { o: gone ? 0.15 : 1, c: e === now ? (gone ? 'red' : 'green') : gone ? 'faint' : seen ? 'green' : 'soft', w: seen && !gone ? 5 : 2 }; } const u = seg(at(4), DOWN.indexOf(e), 11); return { o: at(0), c: u > 0 ? 'yellow' : 'soft', w: 2 + 2 * u }; }, () => ({ o: at(0) }));
  if (at(4) && !at(5)) { say(g, `order: ${DOWN.map((e) => e[2]).join(', ')}`, 200, 262, { size: 15, c: 'yellow', o: at(4) }); } if ((at(5) || end) && now) say(g, `${name(now)} (${now[2]}): ${has(left, now) ? 'needed, keep it' : 'on a round trip, take it out'}`, 200, 262, { size: 15, c: has(left, now) ? 'green' : 'red' }); else if (end) say(g, 'nothing looked at yet', 200, 262, { size: 15, c: 'soft' });
  if (at(1) && !at(2)) runner(g, ['A', 'B', 'F', 'G', 'A'].map((x) => P[x]), at(1), { c: 'ink' }); if (at(3) && !at(4)) say(g, '8 instead of 10', 200, 262, { size: 15, c: 'green', o: at(3) });
});

// ---------- 6.3 Merging sets
const JOIN = [[1, 2], [3, 4], [5, 6], [7, 8], [1, 3], [5, 7], [1, 5]], start = Object.fromEntries(range(8).map((i) => [i + 1, 0])), ups = JOIN.reduce((s, [a, b]) => [...s, { ...s.at(-1), [b]: a }], [start]), flat = { ...ups.at(-1), 8: 1, 7: 1 };
const place = (up) => { const kids = (v) => range(8).map((i) => i + 1).filter((x) => up[x] === v), at = {}; let x = 0; const put = (v, d) => { const k = kids(v); if (!k.length) { at[v] = [32 + 48 * x, 56 + 52 * d]; x++; } else { k.forEach((c) => put(c, d + 1)); at[v] = [(at[k[0]][0] + at[k.at(-1)][0]) / 2, 56 + 52 * d]; } }; range(8).forEach((i) => { if (!up[i + 1]) put(i + 1, 0); }); return at; };
const SPOT = [...ups, flat].map(place), chain = [8, 7, 5, 1];
const sets = film('Same piece or not?', [
  'Kruskal must ask again and again: do these two vertices lie in the same piece already? Start with eight pieces of one.',
  'Give each piece a boss. Joining two pieces costs one step: hang one boss under the other.',
  'To ask for the boss of 8, climb up to the top. Two vertices are in the same piece if they have the same boss.',
  'Climbing is slow if the trees get tall. So the lower tree always goes under the taller one. Height grows only when both are equally tall.',
  'So height 1 needs 2 vertices, height 2 needs 4, height 3 needs 8. With a million vertices no tree is taller than 19.',
  'There is one more trick. After climbing, hang everyone you passed directly under the top. The next question is quick.',
  'Join step by step. The last step is the climb from 8.',
], [slide('k', 'steps', 0, 8, 8)], (g, at, v) => {
  const end = at(6), s = end ? v.k * end : at(5) ? 7 + at(5) : at(4) ? 7 : at(3) ? 6 + at(3) : at(2) ? 6 : 6 * at(1), k = Math.min(7, Math.floor(s + 0.001)), f = s - k > 0.002 ? s - k : 0, up = f ? (k === 7 ? flat : ups[k + 1]) : k === 8 || s > 7.99 ? flat : ups[k], pos = (x) => (s > 7.99 ? SPOT[8][x] : mix(SPOT[k][x], SPOT[k + 1][x], f)), climb = at(2) && !at(3) ? [8, 7, 5] : (end ? s > 7 : at(5)) ? chain : [];
  range(8).forEach((i) => { const x = i + 1, b = up[x]; if (b) { const fresh = f > 0 && ups[k][x] !== b, old = ups[Math.min(k, 7)][x]; if (fresh && old) link(g, pos(x), pos(old), { c: 'faint', w: 2, dash: true, o: 1 - f }); arrow(g, pos(x), pos(b), { r: 15, c: fresh ? 'yellow' : 'soft', w: fresh ? 4 : 2, upto: fresh ? f : 1 }); } });
  range(8).forEach((i) => { const x = i + 1; node(g, x, pos(x), { o: at(0), c: climb.includes(x) ? 'yellow' : up[x] ? 'soft' : 'green' }); }); if (at(2) && !at(3)) runner(g, [8, 7, 5].map((x) => pos(x)), at(2), { c: 'ink' });
  const text = end || at(5) ? (s > 7.01 ? '8 and 7 now hang directly under 1' : `joined ${k} times, ${8 - k} ${k === 7 ? 'piece' : 'pieces'}`) : at(4) ? 'height 3 with 8 vertices: 2 × 2 × 2' : at(3) ? 'equally tall: the height grows by 1' : at(2) ? '8 to 7 to 5: the boss is 5' : at(1) ? 'green: the bosses' : '8 pieces'; if (at(4) && !at(5)) range(4).forEach((d) => { say(g, `height ${3 - d}`, 372, 56 + 52 * d, { size: 12, c: 'yellow', o: at(4) }); }); say(g, text, 200, 262, { size: 15, c: 'yellow', o: at(0) });
});

// ---------- 6.4 One growing tree
const grow = (sumUp) => { const key = { A: 0 }, up = {}, done = [], log = [{ key: { ...key }, up: {}, done: [] }]; while (done.length < V.length) { const u = V.filter((x) => x in key && !done.includes(x)).sort((a, b) => key[a] - key[b])[0]; done.push(u); E.forEach(([a, b, w]) => { const x = a === u ? b : b === u ? a : null; if (!x || done.includes(x)) return; const k = sumUp ? key[u] + w : w; if (!(x in key) || k < key[x]) { key[x] = k; up[x] = u; } }); log.push({ key: { ...key }, up: { ...up }, done: [...done] }); } return log; };
const PRIM = grow(false), DIJ = grow(true), treeSum = (L) => sum(Object.entries(L.at(-1).up).map(([a, b]) => wOf(a + b)));
const prim = film('One tree that grows', [
  'Another way to the cheapest network: start at A and let a single tree grow.',
  'Beside each town outside the tree stands the length of the shortest road that joins it to the tree.',
  'Take the town with the smallest number, with its road. Of all roads leading out of the tree this is the shortest, so it is safe.',
  'The new town brings its own roads. Some numbers get smaller. Then choose again.',
  ['Go on until every town is in. The total is 27.', 5],
  'Dijkstra looks almost the same, but there the number is the whole distance from A. It joins E over F, not over D, and its tree weighs 29.',
  'Compare the two, step by step.',
], [slide('k', 'towns in the tree', 1, 7, 7), slide('d', 'number', 0, 1, 0, 1, (x) => (x ? 'whole way' : 'last road'))], (g, at, v) => {
  const end = at(6), D = end ? v.d === 1 : at(5) > 0.02, L = D ? DIJ : PRIM, k = end ? roll(1, v.k, end) : at(5) ? 1 + Math.round(6 * at(5)) : at(4) ? 3 + Math.round(4 * at(4)) : at(3) ? 3 : at(2) > 0.5 ? 2 : 1, s = L[k], inn = s.done, last = inn.at(-1), out = V.filter((x) => !inn.includes(x) && x in s.key), next = [...out].sort((a, b) => s.key[a] - s.key[b])[0], o = end || at(1) ? 1 : 0;
  const treeEdge = (e) => inn.includes(e[0]) && inn.includes(e[1]) && (s.up[e[0]] === e[1] || s.up[e[1]] === e[0]), offer = (e) => (inn.includes(e[0]) !== inn.includes(e[1])) && (s.up[e[0]] === e[1] || s.up[e[1]] === e[0]);
  draw(g, (e) => ({ o: at(0), c: treeEdge(e) ? 'green' : offer(e) && o ? 'yellow' : 'soft', w: treeEdge(e) ? 5 : 2, dash: offer(e) && o > 0 && !treeEdge(e), upto: treeEdge(e) && at(2) && !at(3) ? at(2) : 1 }), (x) => ({ o: at(0), c: inn.includes(x) ? 'green' : x === next && at(2) ? 'yellow' : 'soft' }));
  const spot = { A: [0, -24], B: [0, -24], C: [6, -24], D: [26, 0], E: [16, 24], F: [-14, 24], G: [-26, 12] }; if (o) out.forEach((x) => say(g, s.key[x], P[x][0] + spot[x][0], P[x][1] + spot[x][1], { size: 17, bold: true, c: 'yellow', o: at(2) || end ? 1 : at(1) })); if (at(1) && !at(2)) runner(g, [P.A, P.B], at(1), { c: 'yellow' }); if (at(3) && !at(4)) g.dot(P[last], { r: 14 + 8 * at(3), ring: true, c: 'yellow' });
  if (at(2) || end) say(g, `${D ? 'whole way' : 'last road only'}: ${inn.join(' ')}${k === 7 ? `, weight ${treeSum(L)}` : ''}`, 200, 268, { size: 15, c: D ? 'pink' : 'green' });
});

// ---------- 6.5 Rounds
const RC = [V.map((x) => [x]), [['A', 'B', 'G'], ['C', 'D'], ['E', 'F']], [V]], pickOf = (c) => [...E].filter((e) => c.includes(e[0]) !== c.includes(e[1])).sort((a, b) => a[2] - b[2])[0], RT = [[], ['AB', 'CD', 'EF', 'AG'], ['AB', 'CD', 'EF', 'AG', 'BC', 'DE']], SQ = { P: [140, 70], Q: [260, 70], R: [260, 180], S: [140, 180] };
const rounds = film('Everyone chooses at once', [
  'A third way, made for many helpers. Every town picks its own shortest road, all at the same time.',
  'All these roads are safe: each is the shortest one leaving some set, here a single town.',
  'Now the pieces act like towns. Each piece picks the shortest road that leaves it.',
  'Each piece joins at least one other. So after every round at most half as many pieces are left: 7, then 3, then 1.',
  'One warning. Here all roads are equally long. If everyone picks the road to the next town clockwise, four roads are chosen.',
  'That is a cycle. The cure: number the roads, and let the lower number win a tie. Now one road is picked twice.',
  'Go through the rounds.',
], [slide('k', 'rounds', 0, 2, 2)], (g, at, v) => {
  const end = at(6), sq = at(4) && !end, k = end ? v.k * end : at(2) ? 1 + at(2) : at(0) * 0 + at(1), r = Math.min(1, Math.floor(k - 0.001 < 0 ? 0 : k >= 2 ? 1 : k)), f = k >= 2 ? 1 : k - r;
  if (sq) { const N = ['P', 'Q', 'R', 'S'], num = { PQ: 1, QR: 2, RS: 3, SP: 4 }, cure = at(5); N.forEach((x, i) => { const y = N[(i + 1) % 4]; link(g, SQ[x], SQ[y], { c: cure > 0.5 && num[x + y] === 4 ? 'faint' : cure > 0.5 ? 'green' : 'soft', w: cure > 0.5 && num[x + y] !== 4 ? 5 : 2, o: during(at(4), 0, 0.3) }); if (cure) { const m = mix(SQ[x], SQ[y], 0.5); say(g, `road ${num[x + y]}`, m[0] + (i === 1 ? 32 : i === 3 ? -32 : 0), m[1] + (i === 0 ? -14 : i === 2 ? 14 : 0), { c: 'yellow', o: cure }); } }); N.forEach((x, i) => { const to = cure > 0.5 ? { P: 'Q', Q: 'P', R: 'Q', S: 'R' }[x] : N[(i + 1) % 4], u = cure > 0.5 ? during(cure, 0.5, 1) : during(at(4), 0.4, 1); g.arrow(mix(SQ[x], SQ[to], 0.16), mix(SQ[x], SQ[to], 0.16 + 0.26 * u), { c: 'pink', w: 4 }); node(g, x, SQ[x], { c: 'soft', o: during(at(4), 0, 0.3) }); }); say(g, cure ? 'P and Q pick the same road: no cycle' : 'four picks, four roads: a cycle', 200, 250, { size: 15, c: cure ? 'green' : 'red', o: cure || at(4) }); return; }
  RC[r].forEach((c, i) => { if (c.length > 1) blob(g, c.map((x) => P[x]), { c: PAL[i], r: 20 }); }); if (k >= 1.99) blob(g, V.map((x) => P[x]), { c: 'green', r: 20 });
  draw(g, (e) => { const on = RT[r].includes(name(e)) || (k >= 1.99 && RT[2].includes(name(e))); return { o: at(0), c: on ? 'green' : 'soft', w: on ? 5 : 2 }; }, () => ({ o: at(0) }));
  if ((at(0) && !end) || (end && f < 1)) RC[r].forEach((c) => { const e = pickOf(c); if (!e || (k >= 1.99 && !at(3)) || at(3)) return; const a = c.includes(e[0]) ? e[0] : e[1], b = a === e[0] ? e[1] : e[0], u = at(1) || end || at(2) ? f || 0.01 : at(0); g.arrow(mix(P[a], P[b], 0.18), mix(P[a], P[b], 0.18 + 0.3 * u), { c: 'pink', w: 4 }); });
  const n = k >= 1.99 ? 1 : k >= 0.99 ? 3 : 7; if (at(3) && !end) range(3).forEach((i) => { const m = [7, 3, 1][i]; range(m).forEach((j) => g.dot([60 + i * 130 + (j - (m - 1) / 2) * 13, 262], { r: 5, c: PAL[i], o: seg(at(3), i, 3) })); if (i < 2) say(g, 'then', 125 + i * 130, 262, { c: 'soft', o: seg(at(3), i, 3) }); }); else say(g, `pieces: ${n}`, 200, 266, { size: 15, c: 'yellow', o: at(0) });
});

// ---------- 6.6 Is this tree the cheapest?
const BAD = ['AB', 'AG', 'BC', 'CD', 'FG', 'EF'].map(find), GOOD = ['AB', 'AG', 'BC', 'CD', 'DE', 'EF'].map(find), OUT = ['FG', 'CE', 'BF', 'BG', 'CF'].map(find), topOn = (L, e) => { const p = way(L, e[0], e[1]), es = p.slice(1).map((x, i) => E.find((q) => name(q) === p[i] + x || name(q) === x + p[i])); return { p, es, top: es.reduce((m, q) => (q[2] > m[2] ? q : m)) }; };
const check = film('Is this tree the cheapest?', [
  'Someone hands you this tree, drawn thick, and says it is the cheapest. How do you check that?',
  'Take a road that is not in the tree, say DE. Together with the tree it closes one round trip.',
  'On this round trip the heaviest tree road is FG with 8. DE weighs only 6. So swap them: the tree gets lighter by 2.',
  'Now test the other roads in the same way. Each is at least as heavy as every tree road on its round trip. No swap helps.',
  'That is already enough. If no single swap helps, no other tree is lighter, however different it looks.',
  'The second cheapest tree is one swap away too: the one that costs least. FG for BC costs 8 − 7 = 1.',
  'Test each road outside the tree.',
], [slide('i', 'road', 0, 4, 1, 1, (i) => name(OUT[i]))], (g, at, v) => {
  const end = at(6), L = at(2) > 0.6 || at(3) || end ? GOOD : BAD, i = end ? v.i : at(5) ? 0 : at(4) ? null : at(3) ? Math.min(4, Math.floor(5 * at(3))) : null, f = i !== null ? OUT[i] : at(1) && !at(3) ? find('DE') : null, base = L === GOOD && f && name(f) === 'DE' ? BAD : L, X = f ? topOn(base, f) : null, swap = at(2) && !at(3), t = end ? during(end, 0, 0.9) : 1;
  draw(g, (e) => { const s = name(e), inT = has(L, e), on = X && has(X.es, e); if (swap && s === 'FG') return { c: 'red', w: 5, o: 1 - 0.8 * at(2), dash: true }; if (f && e === f) return { c: 'yellow', w: 4, dash: !(swap && at(2) > 0.6), upto: at(1) && !at(2) ? at(1) : end ? t : 1 }; return { o: at(0), c: on && e === X.top ? 'orange' : on ? 'blue' : inT ? 'green' : 'soft', w: inT ? 5 : 2 }; }, () => ({ o: at(0) }));
  if (X && (at(1) || end)) runner(g, [...X.p, X.p[0]].map((x) => P[x]), end ? end : at(5) ? at(5) : at(3) ? (5 * at(3)) % 1 : at(1), { c: 'ink' }); if (at(4) && !at(5)) { say(g, 'no swap helps: this tree is a cheapest one', 200, 262, { size: 15, c: 'green', o: at(4) }); }
  else if (X) say(g, swap ? '8 out, 6 in: lighter by 2' : `${name(f)} weighs ${f[2]}, heaviest on its way: ${name(X.top)} with ${X.top[2]}`, 200, 262, { size: 15, c: swap ? 'green' : 'yellow', o: at(1) || 1 }); else say(g, `weight ${sum(L.map((e) => e[2]))}`, 200, 262, { size: 15, c: 'green', o: at(0) });
});

// ---------- 6.7 Coins
const UP = [...E].sort((a, b) => a[2] - b[2]), COIN = ['11010110100', '01101010011', '10011101101', '00110011110', '11101100010', '01011010111'], toss = (c) => { let L = []; return UP.map((e, i) => { const same = pieces(V, L).some((p) => p.includes(e[0]) && p.includes(e[1])); if (same) return 'heavy'; if (c[i] === '1') { L = [...L, e]; return 'kept'; } return 'light'; }); };
const coins = film('Throwing roads away by tossing coins', [
  'A million towns, a billion roads. Can we get rid of most roads without even sorting out which ones matter?',
  'Imagine going through the roads from the shortest up. If two towns are not joined yet, toss a coin. Heads: build the road.',
  'If the towns are joined already, by shorter roads that were built, then this road is the dearest of a round trip. It goes for good, without a coin.',
  'Each head joins two pieces. With 7 towns there can be at most 6 heads.',
  'A coin needs two tosses for a head on average. So on average at most 12 roads ever see a coin, whether there are 20 roads or a billion.',
  'In practice toss for all roads first and find the cheapest network of the heads. It rules out the same red roads, and the answer lies among the few that are left.',
  'Toss again and count.',
], [slide('s', 'try', 1, 6, 1)], (g, at, v) => {
  const end = at(6), c = COIN[(end ? v.s : 1) - 1], R = toss(c), k = end ? Math.floor(11 * end + 0.001) : at(2) ? 6 + Math.floor(5 * at(2) + 0.001) : Math.floor(6 * at(1) + 0.001), st = (e) => { const i = UP.indexOf(e); return i < k ? R[i] : null; }, n = (x) => R.slice(0, k).filter((y) => y === x).length;
  draw(g, (e) => { const s = st(e), i = UP.indexOf(e); return { o: s === 'heavy' ? 0.35 : at(0), c: s === 'kept' ? 'green' : s === 'light' ? 'blue' : s === 'heavy' ? 'red' : 'soft', w: s === 'kept' ? 5 : s === 'light' ? 3 : 2, dash: s === 'heavy' || s === 'light', upto: i === k - 1 && end && end < 1 ? 0.99 : 1 }; }, () => ({ o: at(0) }));
  if (k > 0 && (at(1) || end) && !at(3) && !(end >= 1)) { const e = UP[Math.min(10, k - 1)]; [e[0], e[1]].forEach((x) => g.dot(P[x], { r: 15 + 4 * ((11 * (at(2) || at(1) || end)) % 1), ring: true, c: 'yellow' })); }
  if (at(1) || end) { say(g, `built: ${n('kept')}`, 70, 250, { c: 'green', size: 15 }); say(g, `tails: ${n('light')}`, 170, 250, { c: 'blue', size: 15 }); say(g, `no coin needed: ${n('heavy')}`, 300, 250, { c: 'red', size: 15 }); } if (at(3) && !end) { const m = 6 * at(3); range(6).forEach((i) => g.dot([140 + i * 24, 276], { r: 7, c: 'green', o: i < m ? 1 : 0.2 })); if (at(4)) range(6).forEach((i) => g.dot([140 + i * 24 + 12, 276], { r: 4, c: 'blue', o: seg(at(4), i, 6) })); } if (end) say(g, `coins tossed: ${n('kept') + n('light')}`, 200, 276, { size: 15, c: 'yellow' });
  if (at(5) && !end) g.line([[20, 232], [20 + 360 * at(5), 232]], { c: 'yellow', w: 2 });
});

// ---------- 6.8 Wells
const Q = { A: [48, 100], B: [128, 62], C: [208, 104], D: [288, 62], E: [364, 104] }, PIPE = [['A', 'B', 3], ['B', 'C', 5], ['C', 'D', 7], ['D', 'E', 2]], WELL = { A: 6, B: 9, C: 4, D: 10, E: 8 }, WN = 'water';
const plan = (e) => kruskal([...PIPE, ...Object.entries({ ...WELL, E: e }).map(([x, w]) => [x, WN, w])]);
const wells = film('One extra vertex', [
  'Five villages need water. Each can dig its own well, at the cost beside it, or lay a pipe to a neighbour that has water.',
  'This is not a spanning tree problem: the pipes need not connect all villages. With a second well, one pipe can be left out.',
  'But all wells reach the same thing, the water in the ground. So make that one more vertex.',
  'Now a well is just an edge to that vertex. A village has water exactly when it is connected to it.',
  'So the answer is a minimum spanning tree of six vertices. Take edges from the cheapest up, and skip those that close a cycle.',
  'Total 21, with one well at C. The problem did not need a new algorithm, only a new vertex.',
  'Make the well at E cheaper. When does it pay to dig it?',
], [slide('e', 'well at E', 1, 9, 5)], (g, at, v) => {
  const end = at(6), e = end ? roll(8, v.e, end) : 8, W = { ...WELL, E: e }, TT = plan(e), order = [...PIPE, ...Object.entries(W).map(([x, w]) => [x, WN, w])].sort((a, b) => a[2] - b[2]), t = at(5) || end ? 99 : 9 * at(4), pick = (a, b) => { const i = order.findIndex((q) => q[0] === a && q[1] === b); return i < t && TT.some((q) => q[0] === a && q[1] === b); }, now = at(4) && t < 9 ? order[Math.floor(t)] : null, up = at(2);
  g.rect(20, 212, 360, 30, { c: 'blue', fill: 0.15 + 0.3 * up, o: 0.4 * at(0) + 0.6 * up }); say(g, 'ground water', 200, 227, { size: 14, o: up }); Object.keys(Q).forEach((x) => { const y = 212, a = [Q[x][0], Q[x][1] + 14], on = pick(x, WN), isNow = now && now[0] === x && now[1] === WN; link(g, a, [Q[x][0], up ? mix(a, [Q[x][0], y], up)[1] : Q[x][1] + 34], { c: on ? 'green' : isNow ? 'red' : 'blue', w: on ? 5 : 2, dash: !on, o: at(0) }); say(g, W[x], Q[x][0] + 13, 176, { c: on ? 'green' : 'blue', size: 15, o: at(0) }); });
  PIPE.forEach((p) => { const on = pick(p[0], p[1]), isNow = now === p; link(g, Q[p[0]], Q[p[1]], { c: on ? 'green' : isNow ? 'yellow' : 'soft', w: on ? 5 : 2, o: at(0) }); const m = mix(Q[p[0]], Q[p[1]], 0.5); say(g, p[2], m[0], m[1] - 14, { c: on ? 'green' : 'soft', size: 15, o: at(0) }); }); Object.keys(Q).forEach((x) => node(g, x, Q[x], { o: at(0), c: end && x === 'E' ? 'yellow' : 'soft' }));
  if (at(1) && !at(2)) { runner(g, [Q.C, Q.B, Q.A], during(at(1), 0, 0.6), { c: 'blue' }); runner(g, [Q.E, Q.D], during(at(1), 0.2, 0.8), { c: 'blue' }); say(g, 'wells at C and E, pipes CB, BA, ED: 22', 200, 270, { c: 'blue', size: 14, o: at(1) }); } if (at(3) && !at(4)) { runner(g, [Q.A, Q.B, Q.C, [208, 212]], at(3), { c: 'blue' }); say(g, 'A is connected to the water over B and C', 200, 270, { size: 14, c: 'blue', o: at(3) }); } if (now) say(g, `${now[1] === WN ? `well ${now[0]}` : `pipe ${now[0]}${now[1]}`} (${now[2]}): ${pickLater(TT, now) ? 'take it' : 'closes a cycle, skip'}`, 200, 270, { size: 15, c: 'yellow' }); else if (at(5) || end) say(g, `${TT.map((q) => q[2]).sort((a, b) => a - b).join(' + ')} = ${sum(TT.map((q) => q[2]))}`, 200, 270, { size: 16, c: 'green', o: Math.max(at(5), end) });
  if (at(5) && !end) g.dot(Q.C, { r: 14 + 8 * at(5), ring: true, c: 'green' });
});
const pickLater = (TT, q) => TT.some((x) => x[0] === q[0] && x[1] === q[1]);

export default { '6.1': pass, '6.2': topDown, '6.3': sets, '6.4': prim, '6.5': rounds, '6.6': check, '6.7': coins, '6.8': wells };
