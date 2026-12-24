// Chapter 23: minimum spanning trees.
import { box, during, lesson, mid, mix, net, now, plate, slide, step, total, upto, wire, words } from './b-lib.js';

const T5 = { a: [90, 60], b: [200, 40], c: [310, 70], d: [260, 170], e: [120, 170] }, E5 = [['a', 'e', 1], ['c', 'd', 2], ['b', 'c', 3], ['a', 'b', 4], ['b', 'd', 5], ['d', 'e', 6], ['a', 'd', 7]];
const HUES = ['blue', 'yellow', 'pink', 'green', 'red'], V5 = Object.keys(T5);
/** The islands after the first n edges of a list, and which edges were taken. */
const run = (edges, n) => { const id = Object.fromEntries(V5.map((v) => [v, v])), took = []; edges.forEach((e, i) => { if (i >= n) return; const [p, q] = [id[e[0]], id[e[1]]]; took.push(p !== q); if (p !== q) { const [keep, drop] = p < q ? [p, q] : [q, p]; V5.forEach((v) => { if (id[v] === drop) id[v] = keep; }); } }); return { id, took, count: new Set(Object.values(id)).size }; };
const byWeight = (E) => [...E].sort((x, y) => x[2] - y[2]);

const spots = upto(8).map((i) => [200 + 118 * Math.cos((i * Math.PI) / 4 - 1.2), 122 + 92 * Math.sin((i * Math.PI) / 4 - 1.2)]), JOIN = [[0, 1], [2, 3], [4, 5], [1, 2], [6, 7], [5, 6], [3, 4]], MORE = [[7, 0], [1, 4], [6, 3], [0, 5]];
const counting = lesson('Why a tree always has n − 1 links', [
  'Eight towns, no roads. That is eight separate islands.',
  ['Build a road between two islands and they become one. Each such road lowers the number of islands by exactly 1.', 6],
  'From 8 islands to 1 takes 7 roads. Fewer can’t do it, whichever roads you choose and whatever they cost.',
  'Now one road more. Both its ends are on the same island already, so it joins nothing. It closes a loop.',
  'Any road on that loop can go, and everyone is still joined: the way round the other side is left.',
  'So “joined up, with no loop” always means $n - 1$ roads. Only which roads is open, and for 30 towns there are $30^{28}$ ways to choose.',
  'Add roads one at a time. Islands plus useful roads always make 8.',
], [slide('m', 'roads', 0, 11, 9)], (g, at, v) => {
  const k = now(at, 7), all = [...JOIN, ...MORE], m = k === 0 ? 0 : k === 1 ? 7 * at(1) : k === 2 ? 7 : k < 6 ? 8 : mix(8, v.m, at(6)), id = upto(8), useful = []; all.forEach(([a, b], i) => { if (i + 0.6 > m) return; const [p, q] = [Math.min(id[a], id[b]), Math.max(id[a], id[b])]; useful.push(p !== q); id.forEach((x, j) => { if (x === q) id[j] = p; }); }); const n = new Set(id).size, good = useful.filter(Boolean).length, gone = k === 4 ? at(4) : k === 5 ? 1 : 0;
  all.forEach(([a, b], i) => { const t = k === 3 && i === 7 ? at(3) : Math.min(1, Math.max(0, m - i)); if (t <= 0) return; const extra = i >= 7, cut = i === 3 ? gone : 0; wire(g, spots[a], spots[b], { c: extra ? 'red' : k === 2 && step(at(2), i, 7) > 0.5 ? 'green' : k === 3 || k === 4 ? 'yellow' : 'soft', w: extra || k === 3 ? 5 : 4, upto: t, o: 1 - cut }); });
  spots.forEach((p, i) => g.node(i + 1, p, { c: k === 0 ? HUES[i % 5] : HUES[id[i] % 5], o: during(at(0), i / 10, (i + 2) / 10) }));
  const line = k === 5 ? 'n towns: n − 1 roads' : k === 3 ? '8 roads: a loop' : k === 4 ? 'one loop road gone: still joined' : `islands ${n}, useful roads ${good}, roads in loops ${useful.length - good}`; mid(g, line, 200, 262, { size: 16, bold: true, c: k === 3 ? 'red' : 'yellow', o: k === 0 || k === 5 ? at(k) : 1 });
});

const ROW = byWeight(E5);
const kruskal = lesson('Islands that merge: Kruskal', [
  'Sort the possible roads by price. Every town starts as its own island.',
  ['Take the cheapest first. If its ends are on different islands, build it, and the two islands become one.', 5],
  'The next road costs 4, from $a$ to $b$. Is it safe? Look at the island of $a$, and draw a line round it.',
  'No cheaper road crosses that line. If one did, it would have come earlier in the row, and been built then.',
  'So 4 is the cheapest way across. By the cut property it belongs to a best tree. That is all the proof there is.',
  ['Now all are joined. The roads of 5, 6 and 7 start and end on the same island, so they are skipped.', 4],
  'Step through it. “Same island?” is a question for union-find, almost free. The time goes into sorting: $m \\lg n$.',
], [slide('n', 'roads tried', 0, 7, 3)], (g, at, v) => {
  const k = now(at, 7), t = k === 0 ? 0 : k === 1 ? 3 * at(1) : k < 4 ? 3 : k === 4 ? 3 + at(4) : k === 5 ? 4 + 3 * at(5) : mix(7, v.n, at(6)), n = Math.floor(t + 1e-9), S = run(ROW, n), f = t - n, cut = k === 2 ? at(2) : k === 3 || k === 4 ? 1 : 0;
  if (cut > 0) { g.poly([[60, 30], [122, 34], [152, 190], [96, 204], [56, 120]], { c: 'pink', fill: 0.12 * cut, w: 2, dash: true, o: cut }); }
  net(g, T5, ROW, { edge: (i, e) => { const tried = i < n, took = S.took[i], cross = cut > 0 && (e.includes('a') || e.includes('e')) && i !== 0; return { c: tried ? (took ? 'green' : 'red') : i === n && (f > 0 || k === 2 || k === 3) ? 'yellow' : cross && k === 3 ? 'pink' : 'soft', w: tried && took ? 5 : i === n && f > 0 ? 4 : cross && k === 3 ? 3 : 2, o: tried && !took ? 0.4 : 1, dash: tried && !took }; }, node: (x) => ({ c: HUES[V5.indexOf(S.id[x])] }) });
  ROW.forEach((e, i) => { const x = 47 + i * 51, tried = i < n, here = i === n && (f > 0 || k === 2 || k === 3), o = k === 0 ? step(at(0), i, 7) : 1; box(g, [x, 244], 45, 30, `${e[0]}${e[1]} ${e[2]}`, { c: tried ? (S.took[i] ? 'green' : 'red') : here ? 'yellow' : 'soft', fill: tried || here ? 0.4 : 0.12, o }); });
  const text = k === 0 ? '5 islands' : k === 3 ? 'crossing the line: 4, 6 and 7' : k === 4 ? '4 is the cheapest crossing' : `${S.count} island${S.count > 1 ? 's' : ''}, cost ${total(ROW.slice(0, n).filter((_, i) => S.took[i]).map((e) => e[2]))}`; mid(g, text, 200, 278, { size: 15, bold: true, c: cut ? 'pink' : 'yellow', o: k === 0 || k === 3 ? at(k) : 1 });
});

const ORDER = ['a', 'e', 'b', 'c', 'd'], KEYS = (() => { const key = { a: 0 }, up = {}, inside = [], out = [{ key: { a: 0 }, up: {}, inside: [] }]; for (const u of ORDER) { inside.push(u); for (const [x, y, w] of E5) for (const [p, q] of [[x, y], [y, x]]) if (p === u && !inside.includes(q) && w < (key[q] ?? Infinity)) { key[q] = w; up[q] = u; } out.push({ key: { ...key }, up: { ...up }, inside: [...inside] }); } return out; })();
const prim = lesson('One growing blob: Prim', [
  'The other way: grow a single tree. Start at $a$. Beside every town outside, keep the price of its cheapest road into the blob.',
  'Three towns have a road to $a$: they get 4, 7 and 1. Nothing is known about $c$, so it keeps ∞.',
  'The smallest of these numbers is the cheapest road out of the blob. So by the cut property, take it: $e$ joins.',
  'Now look out from $e$. Its road to $d$ costs 6, less than 7, so the number at $d$ drops.',
  ['On it goes: $b$ joins, then $c$. The number at $d$ drops to 5, then to 2, and only then does $d$ join.', 6],
  'So never fix a town’s road too early. Its number is only final when the town joins.',
  'Step through it. Each round takes one smallest number, and each road can lower one number: that is the running time.',
], [slide('n', 'joined', 0, 5, 3)], (g, at, v) => {
  const k = now(at, 7), t = k === 0 ? at(0) * 0.01 : k === 1 ? 1 : k === 2 ? 1 + 0.5 * at(2) : k === 3 ? 1.5 + 0.5 * at(3) : k === 4 ? 2 + 3 * at(4) : k === 5 ? 5 : mix(5, v.n, at(6)), n = k === 0 ? 0 : k < 3 ? 1 : Math.floor(t + 1e-9), inside = [...KEYS[n].inside]; if (k === 2 && at(2) > 0.6) inside.push('e'); if (k === 3 && n < 2) inside.push('e'); const S = k === 3 && at(3) > 0.5 ? KEYS[2] : KEYS[n];
  const hot = k === 1 ? ['ab', 'ad', 'ae'] : k === 3 ? ['de'] : [];
  net(g, T5, E5, { o: 1, edge: (i, [a, b]) => { const tree = inside.includes(a) && inside.includes(b) && (S.up[a] === b || S.up[b] === a), lit = hot.includes(a + b), out = inside.includes(a) !== inside.includes(b), pick = k === 2 && a + b === 'ae'; return { c: tree || pick ? 'green' : lit ? 'yellow' : out ? 'blue' : 'soft', w: tree || pick ? 5 : lit ? 4 : 2, o: out || tree || lit || inside.length === 0 ? 1 : 0.45, upto: k === 0 ? at(0) : k === 1 && lit ? at(1) : 1 }; }, node: (x) => { const here = inside.includes(x); return { c: here ? 'green' : 'soft', tag: here || (k === 0 && at(0) < 0.4) ? '' : S.key[x] === undefined || k === 0 ? '∞' : S.key[x], tagc: here ? 'green' : S.key[x] === Math.min(...V5.filter((y) => !inside.includes(y)).map((y) => S.key[y] ?? 99)) && k > 0 ? 'yellow' : 'ink', off: { a: [-28, 0], b: [0, -25], c: [28, 0], d: [26, 14], e: [-28, 6] }[x] }; } });
  if (k === 5) { const D = ['∞', '7', '6', '5', '2']; D.forEach((x, i) => { mid(g, x, 120 + i * 40, 236, { size: 20, bold: true, c: i === 4 ? 'green' : 'soft', o: step(at(5), i, 5) }); if (i < 4) g.arrow([132 + i * 40, 236], [148 + i * 40, 236], { c: 'soft', w: 2, o: step(at(5), i + 0.5, 5) }); }); mid(g, 'the number at d', 200, 264, { c: 'yellow', size: 15 }); }
  else { mid(g, inside.length ? `in the blob: ${inside.join(', ')}` : 'the blob is empty', 200, 236, { c: 'green', size: 15 }); if (inside.length > 1) mid(g, `cost ${total(inside.filter((x) => x !== 'a').map((x) => KEYS[5].key[x]))}`, 200, 262, { size: 15, bold: true, c: 'yellow' }); }
});

const LOOP = { a: [80, 90], b: [170, 40], c: [280, 60], d: [320, 150], e: [210, 200], f: [100, 180] }, TREE6 = [['a', 'b', 3], ['b', 'c', 8], ['c', 'd', 4], ['c', 'e', 5], ['a', 'f', 2]];
const cycle = lesson('The dearest link on a loop is never needed', [
  'A tree of roads, as cheap as it can be. Then someone offers a new road from $f$ to $e$, for 6. Does it help?',
  ['With it there is a loop: $f$, $e$, $c$, $b$, $a$ and back. One road of the loop can go.', 4],
  'Which one? The dearest, of course: the 8. Everyone stays joined, and the tree gets cheaper by 2.',
  'Turn that round. Whenever a road is the dearest on some loop, a tree that uses it can be made cheaper. So no best tree has it.',
  'The cut property says what to take, this says what to leave. With different prices, every road falls under exactly one of them.',
  'So there is only one best tree. And a new road costs only a walk along one path to deal with, however many roads there are.',
  'Set the price of the new road. When does it get in, and what goes?',
], [slide('w', 'price', 1, 12, 9)], (g, at, v) => {
  const k = now(at, 7), w = k === 6 ? Math.round(mix(6, v.w, at(6))) : 6, on = k === 6 ? w < 8 : k >= 2, drop = k === 2 ? at(2) : k > 2 && k < 6 ? 1 : 0, ring = ['ab', 'bc', 'ce', 'af'], inLoop = (e) => ring.includes(e[0] + e[1]);
  if (k === 1) g.line(['f', 'e', 'c', 'b', 'a', 'f'].map((x) => LOOP[x]), { c: 'yellow', w: 14, o: 0.3, upto: at(1) });
  net(g, LOOP, [...TREE6, ['e', 'f', w]], { edge: (i, e) => { const neu = i === 5, top = i === 1, lit = (k >= 1 && k < 4) && (neu || inLoop(e)); if (k === 6) return neu ? { c: on ? 'green' : 'red', w: on ? 5 : 3, dash: !on } : top ? { c: on ? 'red' : 'green', w: on ? 3 : 5, dash: on } : { c: 'green', w: 5 }; return { c: neu ? (k < 2 ? 'yellow' : 'green') : top && k >= 2 ? 'red' : lit && k === 1 ? 'yellow' : 'green', w: lit || neu ? 5 : 4, upto: neu ? (k === 0 ? at(0) : 1) : k === 1 && lit ? 1 : 1, o: top ? 1 - 0.65 * drop : k === 1 && !lit ? 0.4 : 1 }; }, node: () => ({ c: 'blue' }) });

  if (k === 4) { mid(g, 'cheapest across some cut: in', 200, 240, { c: 'green', size: 15, bold: true, o: during(at(4), 0, 0.5) }); mid(g, 'dearest on some loop: out', 200, 264, { c: 'red', size: 15, bold: true, o: during(at(4), 0.5, 1) }); }
  const cost = k === 6 ? 22 - (on ? 8 - w : 0) : k < 2 ? 22 : Math.round(22 - 2 * drop), text = k === 6 ? (w === 8 ? 'a tie: either road will do, cost 22' : on ? `it replaces the 8: cost ${cost}` : 'too dear: it is the top of its loop, cost 22') : k === 3 ? '8 is above 6, 5, 3 and 2' : k === 5 ? '4 roads to look at, not the whole map' : `cost ${cost}`; if (k !== 4) mid(g, text, 200, 262, { size: 16, bold: true, c: 'yellow', o: k === 3 || k === 5 ? at(k) : 1 });
});

const HEX = upto(7).map((i) => [200 + 120 * Math.cos((i * 2 * Math.PI) / 7 + 1.35), 118 + 92 * Math.sin((i * 2 * Math.PI) / 7 + 1.35)]);
const notRoutes = lesson('Cheap to build is not quick to cross', [
  'Seven towns in a ring. Each road costs 1, but the last one, between the first and seventh town, costs 2.',
  'The cheapest tree leaves out the 2. It costs 6, and nothing cheaper joins everyone.',
  ['Now travel from town 1 to town 7, using only that tree. It is 6 long. The road that was left out was 2.', 5],
  'So the tree makes the total bill small. It promises nothing about the way between two towns.',
  'Add 10 to every price. All trees have 6 roads, so all go up by 60, and the best tree stays best.',
  'Routes are different: they don’t all have the same number of roads. The long way goes up by 60, the direct one by 10.',
  'Change what is added to every road. The tree never moves, not even for prices below 0. The best route can.',
], [slide('c', 'added', -0.8, 10, 0, 0.1)], (g, at, v) => {
  const k = now(at, 7), add = k < 4 ? 0 : k === 4 ? 10 * at(4) : k === 5 ? 10 : mix(10, v.c, at(6)), one = 1 + add, big = 2 + add, long = 6 * one, viaBig = big < long, tree = k >= 1, f = (x) => (Math.abs(x - Math.round(x)) < 0.05 ? String(Math.round(x)) : x.toFixed(1)).replace('-', '−'), route = k === 2 || k === 3 || k >= 5;
  HEX.forEach((p, i) => { const j = (i + 1) % 7, last = i === 6, t = k === 0 ? step(at(0), i, 7) : 1; wire(g, p, HEX[j], { c: last ? (k === 0 ? 'soft' : route && (k !== 6 || viaBig) ? 'yellow' : 'soft') : tree ? 'green' : 'soft', w: last && route && (k !== 6 || viaBig) ? 4 : last ? 2 : 4.5, dash: last && tree, upto: t }); if (t > 0.9) plate(g, f(last ? big : one), (p[0] + HEX[j][0]) / 2, (p[1] + HEX[j][1]) / 2, { size: 13, c: last ? 'yellow' : 'ink' }); });
  if (k === 2 || (k === 6 && !viaBig)) g.line(HEX, { c: 'pink', w: 9, o: 0.45, upto: k === 2 ? at(2) : 1 });
  HEX.forEach((p, i) => g.node(i + 1, p, { c: route && (i === 0 || i === 6) ? 'pink' : 'blue' }));
  const a = k === 0 ? '' : k < 4 ? 'tree: 6' : `tree: 6 × ${f(one)} = ${f(6 * one)}`, b = k < 2 ? '' : k === 4 ? 'with the dashed road instead: always 1 more' : `1 to 7: round ${f(long)}, direct ${f(big)}`; mid(g, a, 200, 110, { size: 15, bold: true, c: 'green', o: k === 1 ? at(1) : 1 }); mid(g, b, 200, 250, { size: 15, c: 'pink', o: k < 6 ? at(k) : 1 }); if (k === 6) mid(g, viaBig ? 'quickest: the direct road' : Math.abs(big - long) < 0.01 ? 'level' : 'quickest: all the way round', 200, 274, { size: 15, bold: true, c: 'yellow' });
});
void words;
export default { 23.1: counting, 23.2: kruskal, 23.3: prim, 23.4: cycle, 23.5: notRoutes };
