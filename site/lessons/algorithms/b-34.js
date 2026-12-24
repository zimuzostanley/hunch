// Chapter 34: answers that are provably close to the best, though nobody knows the best.
import { box, clamp, comma, dp, during, lesson, lg, link, mid, mix, net, now, plate, seeded, slide, step, total, upto, wire, words } from './b-lib.js';

const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });
/** A bar from the left with its name above and its value at the end. */
const bar = (g, name, y, w, value, { c = 'blue', t = 20, x = 24, o = 1 } = {}) => { words(g, name, x, y - t / 2 - 11, { size: 14, c, o }); g.rect(x, y - t / 2, Math.max(1, w), t, { c, fill: 0.45, w: 1, o }); if (value !== '') words(g, value, x + w + 8, y, { size: 14, o }); };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

// ---------- What a factor promises
const KM = (x) => 20 + x * 1.75;
const RUNS = (() => { const r = seeded(11); return upto(12).map((i) => [30 + r() * 38, i === 7 ? 2 : 1.05 + r() * 0.5]); })();
const promise = lesson('Close to a best that nobody knows', [
  'A van has 40 stops, and a quick method has found a round of 150 km. Is that good? The best round is unknown, and finding it may take ages.',
  'But something can be said about the best without finding it: no round here is shorter than 100 km. That is a lower bound.',
  'So the best lies from 100 to 150 km. The round we have is at most 1.5 times as long as the best.',
  'Say a method never gives more than twice its lower bound, whatever the input. Then we say that it has the factor 2.',
  'Mostly its results are much better. The factor is a promise for the worst case, also for an input that an enemy has chosen.',
  'When large is good, turn it round. With the factor 2, the result is at least half of the best.',
  'Move the lower bound. The round stays the same, and still the promise gets better.',
], [slide('L', 'lower bound', 75, 150, 100, 5)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 3 || k === 6) { const L = k === 6 ? v.L : 100, t0 = k === 0 ? at(0) : 1; g.line([[KM(0), 170], [KM(205), 170]], { c: 'soft', w: 2 }); [0, 50, 100, 150, 200].forEach((x) => { g.line([[KM(x), 165], [KM(x), 175]], { c: 'soft', w: 2 }); mid(g, x, KM(x), 190, { size: 13, c: 'soft' }); });
    g.rect(KM(0), 118, 150 * 1.75 * t0, 22, { c: 'blue', fill: 0.45, w: 1 }); words(g, 'our round: 150 km', 24, 102, { c: 'blue', size: 15 });
    if (k === 0) { mid(g, 'the best: ?', KM(mix(20, 170, 0.5 + 0.5 * Math.sin(at(0) * 9))), 222, { c: 'green', size: 16, o: at(0) }); return; }
    const o = k === 1 ? at(1) : 1; g.rect(KM(0), 150, L * 1.75 * o, 14, { c: 'red', fill: 0.3, w: 1 }); g.line([[KM(L), 60], [KM(L), 176]], { c: 'red', w: 2, o, dash: true }); mid(g, `not below ${L}`, clamp(KM(L), 70, 330), 48, { c: 'red', size: 15, o });
    if (k !== 1) { const q = k === 2 ? at(2) : at(6); g.rect(KM(L), 206, Math.max(2, (150 - L) * 1.75 * q), 18, { c: 'green', fill: 0.4, w: 1.5 }); mid(g, 'here lies the best', clamp(KM((L + 150) / 2), 80, 320), 240, { c: 'green', size: 15, o: q }); say(g, `at most ${dp(150 / L, 2)} times the best`, { o: q }); } return; }
  if (k === 5) { const q = at(5); bar(g, 'the best: 80 parcels', 90, 300, '', { c: 'green' }); bar(g, 'our result', 170, mix(30, 210, q), `${Math.round(mix(8, 56, q))}`, { c: 'blue' }); g.line([[174, 70], [174, 195]], { c: 'red', w: 2, dash: true }); mid(g, 'half: 40', 174, 212, { c: 'red', size: 15 }); say(g, 'never below the half', { o: during(q, 0.6, 1) }); return; }
  RUNS.forEach(([L, f], i) => { const x = 46 + i * 28, o = k === 3 ? step(at(3), i, 14) : 1, F = k === 3 ? 1.95 : mix(1.95, f, at(4)); g.rect(x - 9, 240 - L * 1.4, 18, L * 1.4, { c: 'red', fill: 0.35, w: 1, o }); g.line([[x - 11, 240 - L * 2.8], [x + 11, 240 - L * 2.8]], { c: 'yellow', w: 2, o }); if (k === 4) g.dot([x, 240 - L * 1.4 * F], { c: 'blue', r: 6 }); });
  if (k === 3) { words(g, 'red: lower bound', 24, 24, { c: 'red', size: 14 }); words(g, 'yellow: twice as much', 200, 24, { c: 'yellow', size: 14 }); say(g, 'one bar for each input'); } else { words(g, 'blue: the results', 24, 24, { c: 'blue', size: 14 }); say(g, 'one is as bad as promised', { o: during(at(4), 0.7, 1) }); }
});

// ---------- Both ends of an edge
const CP = { A: [50, 60], B: [150, 40], C: [260, 50], D: [350, 90], E: [60, 160], F: [160, 140], G: [255, 150], H: [340, 200], I: [130, 225], J: [235, 232] };
const CE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'E'], ['B', 'F'], ['E', 'F'], ['F', 'G'], ['C', 'G'], ['D', 'H'], ['G', 'H'], ['E', 'I'], ['F', 'I'], ['I', 'J'], ['G', 'J'], ['J', 'H']];
const picks = (order) => { const c = new Set(), out = []; for (const i of order) { const [a, b] = CE[i]; if (!c.has(a) && !c.has(b)) { c.add(a); c.add(b); out.push(i); } } return out; };
const CBEST = (() => { const V = Object.keys(CP); let b = V; for (let m = 0; m < 1024; m++) { const c = V.filter((_, i) => (m >> i) & 1); if (c.length < b.length && CE.every(([x, y]) => c.includes(x) || c.includes(y))) b = c; } return b; })();
const ORDERS = upto(13).map((s) => { if (!s) return CE.map((_, i) => i); const r = seeded(s * 31), o = CE.map((_, i) => i); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; });
const FIRST = [3, 6, 2, 12]; // A–E, F–G, C–D, I–J
const both = lesson('Take both ends', [
  'Each street needs a camera at one of its ends, and we want as few cameras as possible. This is Vertex Cover, an NP-complete problem.',
  'Here is a method that looks silly. Take any street without a camera, and put one at each of its two ends.',
  'Now all streets that meet there are watched. Take the next street that isn’t, again with both ends, until none is left.',
  'The chosen streets share no ends. So any solution, also the best, needs a different camera for each of them.',
  'With 4 chosen streets, the best has at least 4 cameras, and we have 8. In general: k against 2k, so the factor is 2.',
  'It can be as bad as that. If the streets touch nowhere, one end of each would do, but we take both.',
  'Always taking the crossing with the most streets sounds better, but it has no fixed factor. Here it takes the 23 above. The 12 below would do.',
  'Try the streets in another order. How many cameras come out?',
], [slide('s', 'order', 1, 12, 1)], (g, at, v) => {
  const k = now(at, 8), town = (chosen, cams, o = {}) => net(g, CP, CE, { r: 12, size: 13, edge: (i, [a, b]) => (chosen.includes(i) ? { c: 'red', w: 5 } : { c: cams.includes(a) || cams.includes(b) ? 'green' : 'soft', w: 2 }), node: (n) => ({ c: cams.includes(n) ? 'yellow' : 'soft' }), ...o });
  if (k === 0) { const n = Math.floor(at(0) * (CBEST.length + 0.99)); town([], CBEST.slice(0, n)); say(g, n < CBEST.length ? `cameras: ${n}` : `${CBEST.length} are enough here`); return; }
  if (k < 5) { const n = k === 1 ? (at(1) > 0.3 ? 1 : 0) : k === 2 ? 1 + Math.floor(at(2) * 3.99) : 4, ch = FIRST.slice(0, n), cams = ch.flatMap((i) => CE[i]);
    if (k < 3) { town(ch, k === 1 && at(1) < 0.65 ? [] : cams); say(g, k === 1 ? 'both ends' : `chosen: ${n}, cameras: ${2 * n}`); return; }
    if (k === 3) { net(g, CP, CE, { r: 12, size: 13, edge: (i) => (ch.includes(i) ? { c: 'red', w: 5 } : { c: 'soft', o: 1 - 0.8 * at(3) }), node: () => ({ c: 'soft' }) }); ch.forEach((i, j) => { const [a, b] = CE[i].map((x) => CP[x]), t = 0.5 + 0.5 * Math.sin(at(3) * 7 + j); g.dot([mix(a[0], b[0], t), mix(a[1], b[1], t)], { c: 'yellow', r: 7 }); }); say(g, 'at least one on each red street'); return; }
    bar(g, 'any solution, at least 4', 100, 150 * during(at(4), 0, 0.4), '', { c: 'red', t: 26, x: 50 }); bar(g, 'ours: 8', 180, 300 * during(at(4), 0.4, 1), '', { c: 'yellow', t: 26, x: 50 }); say(g, 'at most twice the best', { o: during(at(4), 0.7, 1) }); return; }
  if (k === 5) { const t = at(5); upto(5).forEach((i) => { const x = 60 + i * 70; g.line([[x, 70], [x, 190]], { c: 'soft', w: 3 }); g.dot([x, 70], { c: step(t, i, 10) > 0.5 ? 'yellow' : 'soft', r: 11 }); g.dot([x, 190], { c: step(t, i, 10) > 0.5 && t < 0.6 ? 'yellow' : t >= 0.6 ? 'faint' : 'soft', r: 11 }); }); say(g, t < 0.6 ? 'the method: 10 cameras' : 'enough: 5 cameras'); return; }
  if (k === 6) { const K = 12, top = []; for (let i = 12; i > 1; i--) for (let j = 0; j < Math.floor(K / i); j++) top.push([i, j]); const n = Math.floor(at(6) * 23.99), X = (i) => 20 + i * 16.4, Y = (i) => 35 + i * 30; top.forEach(([i, j], a) => upto(i).forEach((q) => g.line([[X(a), 60], [Y(j * i + q), 210]], { c: a < n ? 'faint' : 'blue', w: 1, o: a < n ? 0.25 : 0.6 }))); top.forEach((_, a) => g.dot([X(a), 60], { c: a < n ? 'red' : 'soft', r: 7 })); upto(K).forEach((i) => g.dot([Y(i), 210], { c: 'green', r: 8 })); words(g, `taken: ${n}`, 20, 32, { c: 'red', size: 15 }); say(g, 'these 12 would do', { c: 'green' }); return; }
  const ch = picks(ORDERS[v.s]), n = Math.min(ch.length, 1 + Math.floor(at(7) * ch.length)); town(ch.slice(0, n), ch.slice(0, n).flatMap((i) => CE[i])); say(g, `${2 * n} cameras. The best has ${CBEST.length}.`);
});

// ---------- The triangle rule
const HEX = upto(6).map((i) => [200 + 95 * Math.cos((i * Math.PI) / 3 - Math.PI / 2), 135 + 95 * Math.sin((i * Math.PI) / 3 - Math.PI / 2)]);
const YES = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [1, 4], [0, 2]], NO = [[0, 1], [1, 2], [2, 0], [3, 4], [4, 5], [5, 3], [2, 3]];
const hexa = (g, E, { huge = 0, tour = 0, c = 'green' } = {}) => { upto(6).forEach((i) => upto(i).forEach((j) => { if (!E.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) g.line([HEX[i], HEX[j]], { c: 'red', w: 1, o: 0.5 * huge, dash: true }); })); E.forEach(([a, b]) => g.line([HEX[a], HEX[b]], { c: 'blue', w: 2.5 })); if (tour > 0) g.line([...HEX, HEX[0]], { c, w: 6, upto: tour, o: 0.75 }); HEX.forEach((p) => g.dot(p, { c: 'ink', r: 8 })); };
const triangle = lesson('What a shortcut needs', [
  'Walk round the shortest tree, and cut across where a town would come twice. The tour is at most twice the tree, if a cut never costs extra.',
  'On a map this is safe: the direct way from A to C is never longer than the way over B. This is the triangle rule.',
  'With prices it can fail. A direct flight may cost £500 and two flights with a stop £80. Then a single cut can ruin the tour.',
  'Is there a better method for such prices? Take any graph. Its edges cost 1, and all other pairs cost a huge sum, here 13.',
  'If one can go round along the edges, the best tour costs 6. A method with the factor 2 would find a tour for at most 12.',
  'If one can’t, each tour uses a pair for 13. So its result is above 12. The cost alone tells us which case it is.',
  'But whether one can go round is an NP-complete question. So without the triangle rule there is no such method, unless P = NP.',
  'Choose any factor you like. The huge price is made to fit, and the gap stays.',
], [slide('f', 'factor', 1, 20, 2)], (g, at, v) => {
  const k = now(at, 8);
  if (k < 3) { const A = [70, 200], B = [200, 60], C = [330, 200], t = at(k); if (k === 0) { const M = [200, 130], L = [[90, 60], [310, 60], [330, 215], [70, 215]]; L.forEach((p) => g.line([M, p], { c: 'soft', w: 3 })); const walk = [M, ...L.flatMap((p) => [p, M])]; g.line(walk, { c: 'blue', w: 5, upto: during(t, 0, 0.5), o: 1 - 0.7 * during(t, 0.5, 0.6) }); g.line([M, ...L, M], { c: 'yellow', w: 5, upto: during(t, 0.55, 1) }); [M, ...L].forEach((p) => g.dot(p, { c: 'ink', r: 9 })); say(g, t < 0.55 ? 'each edge twice' : 'then with cuts', { c: t < 0.55 ? 'blue' : 'yellow' }); return; }
    const p = k === 2; g.line([A, B, C], { c: 'blue', w: 4, upto: during(t, 0, 0.5) }); g.line([A, C], { c: p ? 'red' : 'yellow', w: 4, upto: during(t, 0.5, 0.8) }); [['A', A, -18, 0], ['B', B, 0, -20], ['C', C, 18, 0]].forEach(([s, q, x, y]) => { g.dot(q, { c: 'ink', r: 8 }); mid(g, s, q[0] + x, q[1] + y, { size: 17 }); }); plate(g, p ? '£40' : '95 km', 128, 122, { size: 15, c: 'blue' }); plate(g, p ? '£40' : '95 km', 272, 122, { size: 15, c: 'blue' }); plate(g, p ? '£500' : '130 km', 200, 220, { size: 15, c: p ? 'red' : 'yellow', o: during(t, 0.6, 0.8) }); say(g, p ? '500 is more than 40 + 40' : '130 is at most 95 + 95', { o: during(t, 0.75, 1), c: p ? 'red' : 'yellow' }); return; }
  if (k === 3) { hexa(g, YES, { huge: at(3) }); words(g, 'edge: 1', 20, 30, { c: 'blue', size: 15 }); words(g, 'other pair: 13', 20, 52, { c: 'red', size: 15, o: at(3) }); return; }
  if (k === 4) { hexa(g, YES, { tour: at(4) }); say(g, 'round along the edges: 6', { c: 'green', o: during(at(4), 0.6, 1) }); return; }
  if (k === 5) { hexa(g, NO, {}); const t = at(5); g.line([HEX[2], HEX[1], HEX[0]], { c: 'yellow', w: 6, o: 0.8, upto: during(t, 0, 0.3) }); g.line([HEX[0], HEX[5]], { c: 'red', w: 6, o: 0.8, upto: during(t, 0.3, 0.6) }); g.line([HEX[5], HEX[4], HEX[3], HEX[2]], { c: 'yellow', w: 6, o: 0.8, upto: during(t, 0.6, 1) }); HEX.forEach((p) => g.dot(p, { c: 'ink', r: 8 })); say(g, '5 + 13 = 18, above 12', { c: 'red', o: during(t, 0.8, 1) }); return; }
  if (k === 6) { const S = [['a graph', 'blue'], ['prices 1 and 13', 'soft'], ['method with factor 2', 'yellow'], ['up to 12, or more?', 'soft'], ['can one go round?', 'red']]; S.forEach(([s, c], i) => { const y = 34 + i * 48, o = step(at(6), i, 5); box(g, [200, y], 210, 32, s, { c, size: 16, o }); if (i) link(g, [200, y - 48], [200, y], { r: 17, c: 'soft', o }); }); return; }
  const f = v.f, big = 6 * f + 1, W = 330 / (big + 5), t = at(7); bar(g, 'best tour along the edges: 6', 60, 6 * W * t, '', { c: 'green' }); bar(g, `the method, at most ${f} · 6 = ${6 * f}`, 130, 6 * f * W * t, '', { c: 'yellow' }); bar(g, `no way round: at least 5 + ${big} = ${big + 5}`, 200, (big + 5) * W * t, '', { c: 'red' }); g.line([[24 + 6 * f * W, 118], [24 + 6 * f * W, 226]], { c: 'yellow', w: 2, dash: true, o: t }); say(g, `up to ${6 * f}, or more?`, { o: t });
});

// ---------- Christofides
const cloud = (seed, n = 8) => { const r = seeded(seed * 97 + 5), P = []; let guard = 0; while (P.length < n && guard++ < 999) { const p = [45 + r() * 310, 35 + r() * 195]; if (P.every((q) => dist(p, q) > 55)) P.push(p); } return P; };
const plan = (P) => { const n = P.length, inn = [0], T = []; while (inn.length < n) { let b = null; for (const i of inn) for (let j = 0; j < n; j++) if (!inn.includes(j) && (!b || dist(P[i], P[j]) < b[0])) b = [dist(P[i], P[j]), i, j]; T.push([b[1], b[2]]); inn.push(b[2]); }
  const odd = upto(n).filter((v) => T.filter((e) => e.includes(v)).length % 2); const match = (L) => { if (!L.length) return [0, []]; let b = [Infinity]; for (const y of L.slice(1)) { const [c, m] = match(L.filter((x) => x !== L[0] && x !== y)), d = c + dist(P[L[0]], P[y]); if (d < b[0]) b = [d, [[L[0], y], ...m]]; } return b; }; const [mw, M] = match(odd);
  const E = [...T, ...M].map((e) => [...e]), stack = [0], euler = []; while (stack.length) { const u = stack.at(-1), i = E.findIndex((e) => e.includes(u)); if (i < 0) euler.push(stack.pop()); else { const [a, b] = E.splice(i, 1)[0]; stack.push(a === u ? b : a); } } const tour = euler.filter((x, i) => euler.indexOf(x) === i);
  const full = 1 << (n - 1), best = Array.from({ length: full }, () => Array(n).fill(Infinity)), from = Array.from({ length: full }, () => Array(n).fill(0)); for (let j = 1; j < n; j++) best[1 << (j - 1)][j] = dist(P[0], P[j]); for (let s = 1; s < full; s++) for (let j = 1; j < n; j++) if (best[s][j] < Infinity) for (let q = 1; q < n; q++) if (!((s >> (q - 1)) & 1)) { const t = s | (1 << (q - 1)), d = best[s][j] + dist(P[j], P[q]); if (d < best[t][q]) { best[t][q] = d; from[t][q] = j; } } let j = 1; for (let q = 2; q < n; q++) if (best[full - 1][q] + dist(P[0], P[q]) < best[full - 1][j] + dist(P[0], P[j])) j = q; const opt = [0], c = best[full - 1][j] + dist(P[0], P[j]); let s = full - 1; while (s) { opt.push(j); const p = from[s][j]; s ^= 1 << (j - 1); j = p; }
  const len = (t) => total(t.map((a, i) => dist(P[a], P[t[(i + 1) % t.length]]))); return { P, T, odd, M, mw, tw: total(T.map(([a, b]) => dist(P[a], P[b]))), euler, tour, len: len(tour), opt, best: c }; };
const PLANS = {}; const planOf = (s) => (PLANS[s] ??= plan(cloud(s)));
const MAIN = (() => { let s = 1; while (!(planOf(s).odd.length === 4 && planOf(s).P.length === 8 && planOf(s).len < 1.12 * planOf(s).best)) s++; return s; })();
const odds = lesson('Add only what is missing', [
  'The walk round the tree uses each edge twice, only to get back. Must we really pay for everything twice?',
  'A round trip that uses each road once needs an even number of roads at each town: for each way in, a way out.',
  'In the tree, only some towns are odd. Their number is even, as all the counts together make twice the number of edges.',
  'So pair up the odd towns as cheaply as possible, and add just these roads. Now every town is even, and there is a round trip.',
  'What can the pairs cost? Take the best tour, and visit only the odd towns, in the same order. With such cuts the round is at most as long as the best tour.',
  'Colour its legs in turn. Each colour pairs up all odd towns. So one of them costs at most half of the best tour.',
  'The tree is shorter than the best tour, and the pairs are at most half of it. So the method of Christofides has the factor 1.5.',
  'Try other maps. How far is it from the best tour?',
], [slide('m', 'map', 1, 20, 1)], (g, at, v) => {
  const k = now(at, 8), S = planOf(k === 7 ? v.m : MAIN), { P, T, M, odd, opt } = S, L = (a, b, o) => g.line([P[a], P[b]], { w: 3, ...o }), dots = (mark = () => 'ink') => P.forEach((p, i) => g.dot(p, { c: mark(i), r: 9 }));
  if (k === 0) { T.forEach(([a, b]) => { const d = dist(P[a], P[b]), n = [((P[b][1] - P[a][1]) / d) * 5, ((P[a][0] - P[b][0]) / d) * 5], q = at(0); L(a, b, { c: 'soft' }); [1, -1].forEach((s) => g.line([[P[a][0] + n[0] * s, P[a][1] + n[1] * s], [P[b][0] + n[0] * s, P[b][1] + n[1] * s]], { c: 'blue', w: 2.5, upto: during(q, s > 0 ? 0 : 0.5, s > 0 ? 0.5 : 1) })); }); dots(); say(g, 'out and back'); return; }
  if (k === 1) { [[100, 4, 'even'], [300, 3, 'odd']].forEach(([x, n, s]) => { const Q = upto(n).map((i) => { const a = (i * 2 * Math.PI) / n - Math.PI / 4; return [x + 72 * Math.cos(a), 130 + 72 * Math.sin(a)]; }), t = at(1) * n; Q.forEach((q, i) => { g.line([[x, 130], q], { c: 'soft', w: 3 }); const f = clamp(t - i); if (f > 0) g.line(i % 2 ? [[x, 130], q] : [q, [x, 130]], { c: i % 2 ? 'blue' : 'green', w: 5, upto: f }); }); g.dot([x, 130], { c: 'ink', r: 11 }); mid(g, `${n} roads: ${s}`, x, 232, { size: 16, c: n % 2 ? 'red' : 'green' }); }); say(g, 'in, out, in, and stuck', { c: 'red', o: during(at(1), 0.8, 1) }); return; }
  if (k === 2) { T.forEach(([a, b]) => L(a, b, { c: 'soft' })); dots((i) => (odd.includes(i) && at(2) > (i + 1) / 10 ? 'red' : 'ink')); P.forEach((p, i) => plate(g, T.filter((e) => e.includes(i)).length, p[0] + 16, p[1] - 14, { size: 14, c: odd.includes(i) ? 'red' : 'soft', o: clamp(at(2) * 10 - i) })); say(g, `odd: ${odd.length} towns`, { c: 'red', o: during(at(2), 0.8, 1) }); return; }
  if (k === 3) { T.forEach(([a, b]) => L(a, b, { c: 'soft' })); M.forEach(([a, b]) => { const p = P[a], q = P[b], d = dist(p, q), b0 = [(p[0] + q[0]) / 2 + ((q[1] - p[1]) / d) * 14, (p[1] + q[1]) / 2 - ((q[0] - p[0]) / d) * 14]; g.line([p, b0, q], { c: 'red', w: 4, upto: during(at(3), 0, 0.5) }); }); dots((i) => (odd.includes(i) ? 'red' : 'ink')); const t = during(at(3), 0.5, 1); if (t > 0) { const n = S.euler.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = clamp(t * n - i), [a, b] = [P[S.euler[i]], P[S.euler[i + 1]]]; g.dot([mix(a[0], b[0], f), mix(a[1], b[1], f)], { c: 'yellow', r: 11 }); } say(g, t > 0 ? 'each road once' : 'add the pairs', { c: t > 0 ? 'yellow' : 'red' }); return; }
  if (k === 4 || k === 5) { const ring = opt.filter((x) => odd.includes(x)); g.line([...opt, opt[0]].map((i) => P[i]), { c: 'green', w: 2.5, o: k === 4 ? 1 - 0.6 * at(4) : 0.25 }); ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], q = k === 4 ? clamp(at(4) * 2 * ring.length - ring.length - i) : 1; if (q > 0) L(a, b, { c: k === 4 ? 'yellow' : step(at(5), i, ring.length) > 0.5 ? (i % 2 ? 'blue' : 'red') : 'yellow', w: 5, upto: q }); }); dots((i) => (odd.includes(i) ? 'red' : 'ink')); say(g, k === 4 ? 'the best tour, then the odd towns only' : 'red pairs, blue pairs', { c: k === 4 ? 'green' : 'yellow' }); return; }
  if (k === 6) { const t = at(6), W = 230; bar(g, 'best tour', 60, W, '1', { c: 'green', t: 26 }); bar(g, 'tree: at most this', 130, W * 0.92 * during(t, 0, 0.4), '', { c: 'soft', t: 26 }); bar(g, 'pairs: at most half', 200, W * 0.5 * during(t, 0.4, 0.7), '', { c: 'red', t: 26 }); say(g, 'at most 1 + 1/2', { o: during(t, 0.7, 1) }); return; }
  const t = at(7); if (t < 0.6) { T.forEach(([a, b]) => L(a, b, { c: 'soft' })); M.forEach(([a, b]) => L(a, b, { c: 'red', o: during(t, 0.2, 0.5) })); } else g.line([...S.tour, S.tour[0]].map((i) => P[i]), { c: 'yellow', w: 4, upto: during(t, 0.6, 0.95) }); dots((i) => (odd.includes(i) && t < 0.6 ? 'red' : 'ink')); say(g, `${dp(S.len / S.best, 2)} times the best`);
});

// ---------- Set cover
const row7 = (g, K, taken, { shares = false, hot = null, y = [70, 130], o = 1 } = {}) => { const n = 2 ** K - 1, w = Math.min(46, 340 / n), x0 = 200 - (n * w) / 2, cut = []; let s = 0; for (let i = K - 1; i >= 0; i--) { cut.push([s, 2 ** i]); s += 2 ** i; } const C = ['blue', 'pink', 'green', 'red', 'yellow', 'blue', 'pink']; [0, 1].forEach((r) => upto(n).forEach((i) => { const b = cut.findIndex(([a, m]) => i >= a && i < a + m), on = b < taken, x = x0 + (i + 0.5) * w; g.rect(x - w / 2 + 1, y[r] - Math.min(20, w / 2), w - 2, Math.min(40, w), { c: on ? C[b] : 'soft', fill: on ? 0.45 : 0.1, w: 1, o }); if (shares && on && w > 26) mid(g, `1/${2 * cut[b][1]}`, x, y[r], { size: 14, o }); })); if (hot !== null) g.rect(x0 - 5, y[hot] - 26, n * w + 10, 52, { c: 'yellow', w: 3, fill: 0, o }); return { x0, w, cut }; };
const H7 = upto(7).map((i) => 1 / (7 - i));
const shares = lesson('Who pays for the sets?', [
  'Cover all 14 squares with few sets. Each row is a set, and so are the blocks of 8, 4 and 2 across both rows. The greedy method takes what brings most.',
  'The block of 8 beats a row of 7. Then 4 beats the 3 that are left in a row, and 2 beats 1. That makes three sets, where two rows would do.',
  'How bad can it get? Say each set costs £1, shared by its new squares: 1/8 each, then 1/4, then 1/2. All shares together are the number of sets.',
  'Now look at a set that wasn’t taken, the upper row. Its squares pay 4 · 1/8 + 2 · 1/4 + 1/2 = £1.50 together.',
  'When its first square was covered, this row had 7 new ones to offer. The set taken brought no fewer. So that square pays at most 1/7.',
  'The next pays at most 1/6, and so on, the last at most 1. So a set of 7 never pays more than 1/7 + 1/6 + … + 1 ≈ £2.59.',
  'The sets of the best cover hold all squares. So they pay for everything, each at most 2.59. That is the factor, about ln d for sets of size d.',
  'Make the rows longer. Two rows are always enough, and the greedy method needs one set more each time.',
], [slide('K', 'blocks', 2, 7, 3)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k === 0) { const { x0, w } = row7(g, 3, 0, { o: 1 }); const i = Math.min(4, Math.floor(t * 5)), S = [[0, 7, 0], [0, 7, 1], [0, 4, 2], [4, 2, 2], [6, 1, 2]], [a, m, r] = S[i]; g.rect(x0 + a * w - 3, (r === 1 ? 104 : 44), m * w + 6, r === 2 ? 112 : 52, { c: 'yellow', w: 3, fill: 0.12 }); say(g, r === 2 ? `a block of ${2 * m}` : 'a row of 7'); return; }
  if (k === 1) { const n = Math.floor(t * 3.99); row7(g, 3, n); const left = [7, 3, 1, 0][n]; words(g, n < 3 ? `next block: ${[8, 4, 2][n]}. Left in a row: ${left}.` : 'all covered', 40, 200, { size: 16 }); say(g, `sets: ${n}`); return; }
  if (k === 2) { const n = Math.floor(t * 3.99); row7(g, 3, n, { shares: true }); say(g, `${n ? ['8 · 1/8', '4 · 1/4', '2 · 1/2'].slice(0, n).join(' + ') : 'who pays?'}${n ? ` = ${n}` : ''}`); return; }
  if (k === 3) { row7(g, 3, 3, { shares: true, hot: 0 }); const s = [0.5, 1, 1.5][Math.min(2, Math.floor(t * 3))]; bar(g, 'the upper row pays', 212, s * 160, `£${s.toFixed(2)}`, { c: 'yellow' }); return; }
  if (k === 4) { row7(g, 3, 0, { hot: 0, y: [80, 140] }); const n = Math.round(clamp(t * 2) * 7); upto(n).forEach((i) => g.dot([200 - 161 + 23 + i * 46, 80], { c: 'yellow', r: 6 })); say(g, t > 0.55 ? 'the set taken brings 7 or more: at most 1/7 each' : `it could bring ${n}`, { size: 15 }); return; }
  if (k === 5 || k === 6) { const n = k === 5 ? Math.floor(t * 7.99) : 7, f = k === 6 ? during(t, 0, 0.4) : 0; let x = 24; H7.forEach((h, i) => { const w = h * 128; if (i < n) { g.rect(x, 90, w, 40, { c: ['blue', 'pink', 'green', 'red', 'yellow', 'blue', 'pink'][i], fill: 0.45, w: 1 }); mid(g, i === 6 ? '1' : `1/${7 - i}`, x + w / 2, i < 4 ? 74 - (i % 2) * 18 : 110, { size: 14 }); } x += w; }); if (k === 5) say(g, `at most £${total(H7.slice(0, n)).toFixed(2)}`); else { words(g, 'one set of the best cover pays at most this', 24, 34, { size: 15, c: 'soft' }); g.rect(24, 170, H7.reduce((a, b) => a + b, 0) * 128 * f, 40, { c: 'soft', fill: 0.35, w: 1 }); words(g, 'the next one also', 34, 190, { size: 15, o: f }); say(g, 'sets taken ≤ 2.59 · best', { o: during(t, 0.5, 1) }); } return; }
  const K = v.K, n = Math.min(K, 1 + Math.floor(t * K)); row7(g, K, n); words(g, `rows of ${2 ** K - 1}`, 30, 190, { size: 15, c: 'soft' }); bar(g, '', 214, 2 * 30, 'enough: 2', { c: 'green', x: 30, t: 14 }); bar(g, '', 238, n * 30, `greedy: ${n}`, { c: 'red', x: 30, t: 14 });
});

// ---------- Coins
const VARS = ['a', 'b', 'c', 'd', 'e', 'f'];
const BRK = (() => { const r = seeded(77), out = []; while (out.length < 16) { const p = VARS.map((_, i) => i).sort(() => r() - 0.5).slice(0, 3).sort((a, b) => a - b).map((i) => [i, r() < 0.5]); if (!out.some((x) => String(x) === String(p))) out.push(p); } return out; })();
const mean = (s) => total(BRK.map((c) => (c.some(([i, p]) => s[i] === p) ? 1 : 1 - 0.5 ** c.filter(([i]) => s[i] === undefined).length)));
const STEER = (() => { const s = [], log = []; VARS.forEach((_, i) => { const [a, b] = [true, false].map((x) => mean([...s, x])); log.push([a, b]); s[i] = a >= b; }); return { s, log }; })();
const TOSS = upto(31).map((i) => { const r = seeded(i * 13 + 3); r(); return VARS.map(() => r() < 0.5); });
const coins = lesson('Let coins decide', [
  'Each of these 16 brackets is true if at least one of its three entries is. Make as many true as you can. Just toss a coin for each letter.',
  'A bracket is false only if all three coins fall the wrong way. That is one case in 8. So it is true with probability 7/8.',
  'So on average 16 · 7/8 = 14 brackets are true. They share letters, but averages can be added all the same.',
  'Nobody can make more than all 16 true. So on average the coins reach at least 7/8 of the best, without even reading the brackets.',
  'Can the luck be removed? Look at the first letter. The average 14 is the middle of two averages: with a true, and with a false.',
  'So one of the two is at least 14. Set a like that, and go on with b. The average never goes down.',
  'When all letters are set, there is no chance left. The average is simply the number of true brackets, and that is at least 14.',
  'Toss again. How often are the coins as good as the careful choice?',
], [slide('s', 'toss', 1, 30, 1)], (g, at, v) => {
  const k = now(at, 8), t = at(k), grid = (s, o = 1) => { BRK.forEach((c, i) => { const x = 54 + (i % 4) * 97, y = 30 + Math.floor(i / 4) * 40, ok = c.some(([j, p]) => s[j] === p), open = c.some(([j]) => s[j] === undefined); box(g, [x, y], 90, 32, c.map(([j, p]) => (p ? '' : '¬') + VARS[j]).join(' ∨ '), { c: ok ? 'green' : open ? 'soft' : 'red', fill: ok || !open ? 0.35 : 0.1, size: 14, o }); }); }, letters = (s, y = 205) => VARS.forEach((a, i) => { const x = 75 + i * 50; g.circle([x, y], 17, { c: s[i] === undefined ? 'soft' : 'yellow', w: 2, fill: 0.2 }); mid(g, s[i] === undefined ? '?' : s[i] ? 'T' : 'F', x, y, { size: 16 }); mid(g, a, x, y + 28, { size: 15, c: 'soft' }); }), hit = (s) => BRK.filter((c) => c.some(([j, p]) => s[j] === p)).length;
  if (k === 0 || k === 7) { const s = TOSS[k ? v.s : 2], n = Math.floor(t * 6.99); const w = s.slice(0, n); grid(w); letters(w); if (n === 6) say(g, `${hit(s)} of 16 are true`); return; }
  if (k === 1) { words(g, 'a ∨ ¬b ∨ c', 40, 34, { size: 18 }); upto(8).forEach((i) => { const s = [4, 2, 1].map((b) => (i & b ? 'F' : 'T')), bad = s.join('') === 'FTF', x = 80 + (i % 4) * 80, y = 100 + Math.floor(i / 4) * 80, o = step(t, i, 8); box(g, [x, y], 66, 50, s.join(' '), { c: bad ? 'red' : 'green', size: 17, fill: 0.35, o }); }); say(g, 'true in 7 of 8 cases', { o: during(t, 0.85, 1) }); return; }
  if (k === 2) { const n = Math.floor(t * 30.99), H = {}; TOSS.slice(0, n).forEach((s) => { const h = hit(s); H[h] = (H[h] ?? 0) + 1; }); const X = (x) => 60 + (x - 10) * 46; upto(7).forEach((i) => { const h = 10 + i, c = H[h] ?? 0; upto(c).forEach((j) => g.dot([X(h), 212 - j * 14], { c: h === 14 ? 'yellow' : 'blue', r: 6 })); mid(g, h, X(h), 236, { size: 15 }); }); words(g, `${n} tosses: how many are true?`, 30, 26, { size: 15, c: 'soft' }); g.line([[40, 224], [360, 224]], { c: 'soft', w: 1 }); return; }
  if (k === 3) { bar(g, 'the best possible: at most 16', 90, 320 * during(t, 0, 0.4), '', { c: 'green', t: 28 }); bar(g, 'coins, on average: 14', 170, 280 * during(t, 0.4, 0.9), '', { c: 'yellow', t: 28 }); say(g, 'at least 7/8 of the best', { o: during(t, 0.8, 1) }); return; }
  if (k === 4) { const [a, b] = STEER.log[0]; box(g, [200, 60], 130, 40, 'average 14', { c: 'soft', size: 17 }); [[100, 'a true', a], [300, 'a false', b]].forEach(([x, s, y], i) => { const o = during(t, i * 0.4, 0.4 + i * 0.4); link(g, [200, 82], [x, 140], { r: 2, c: 'soft', o }); mid(g, s, x, 156, { size: 16, o }); box(g, [x, 190], 90, 40, dp(y, 2), { c: y >= 14 ? 'green' : 'red', size: 18, o }); }); say(g, `(${dp(a, 2)} + ${dp(b, 2)}) / 2 = 14`, { o: during(t, 0.8, 1) }); return; }
  const n = k === 5 ? Math.floor(t * 5.99) : 6; if (k === 5) { STEER.log.slice(0, n + 1).forEach(([a, b], i) => { const y = 34 + i * 40; words(g, VARS[i], 24, y, { size: 17 }); [[a, 'T', 60], [b, 'F', 215]].forEach(([x, s, q], j) => { const on = (a >= b) === (j === 0); box(g, [q + 68, y], 136, 30, `${s}: ${dp(x, 2)}`, { c: on ? 'green' : 'soft', fill: on ? 0.4 : 0.08, size: 16 }); }); }); say(g, `the average is now ${dp(Math.max(...STEER.log[n]), 2)}`); return; }
  const m = Math.floor(t * 6.99), s = STEER.s.slice(0, m); grid(s); letters(s); say(g, m === 6 ? `${hit(s)} are true, for sure` : `average ${dp(mean(s), 2)}`);
});

// ---------- Trimming
const NUMS = [11, 17, 23, 31, 38, 44], SUMS = (() => { let S = [0]; return NUMS.map((x) => (S = [...new Set([...S, ...S.map((y) => y + x)])].sort((a, b) => a - b))); })();
const BOOK = [10, 11, 12, 15, 20, 21, 22, 23, 24, 29], keep = (L, d) => L.reduce((o, y) => (o.length && y <= o.at(-1) * (1 + d) + 1e-9 ? o : [...o, y]), []);
const LONG = upto(60).map((i) => 20 + i * 3);
const trimming = lesson('Forget small differences', [
  'Which sum of some of these numbers comes closest to a limit? Add the numbers one by one, and keep a list of all sums that can be reached.',
  'Each new number can double the list. After 6 numbers there are up to 64 sums, after 30 up to a billion.',
  'But many sums lie close together. So trim the list: keep a number, and drop all that are at most 10% above it.',
  'Each number dropped has a stand-in below it, at most 10% smaller. Here 10 stands for 11, and 20 for 21 and 22.',
  'The numbers that stay grow by more than 10% each time. So there are few of them: up to a million, fewer than 150.',
  'But a stand-in may be dropped in the next round, and get a stand-in itself. After 20 rounds that may be a factor of 1.1 to the power 20: 6.7.',
  'So trim more finely. For 10% at the end of 20 rounds, allow only 0.1/40 in each. That gives at most a factor 1.051, and the lists stay short.',
  'Choose how much to allow. A short list, or a small error?',
], [slide('d', 'allowed', 1, 30, 10, 1, (x) => `${x}%`)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k < 2) { const n = k === 0 ? Math.floor(t * 2.99) + 1 : 3 + Math.floor(t * 3.99), W = 330 / 170, fr = k === 0 ? t * 2.99 : t * 3.99, fresh = clamp((fr - Math.floor(fr)) * 2.5 + (k === 1 && fr < 1 ? 1 : 0)); words(g, `numbers: ${NUMS.slice(0, n).join(', ')}`, 24, 26, { size: 15 }); SUMS.slice(0, n).forEach((S, i) => { const y = 60 + i * 33; S.forEach((x) => g.dot([32 + x * W, y], { c: i === n - 1 ? 'yellow' : 'blue', r: i === n - 1 ? 4.5 : 3, o: i === n - 1 && !SUMS[i - 1]?.includes(x) ? fresh : 1 })); }); say(g, `${SUMS[n - 1].length} different sums`); return; }
  if (k === 2 || k === 3) { const X = (x) => 30 + (x - 9) * 17, stay = keep(BOOK, 0.1), n = k === 2 ? Math.floor(t * 10.99) : 10; g.line([[24, 150], [380, 150]], { c: 'soft', w: 1 }); BOOK.forEach((x, i) => { const y = 150, on = stay.includes(x), done = i < n; g.dot([X(x), y], { c: done ? (on ? 'yellow' : 'faint') : 'blue', r: on && done ? 9 : 7 }); mid(g, x, X(x), y + 26, { size: 14, c: done && !on ? 'soft' : 'ink' }); }); if (k === 2) { const s = stay.filter((x) => BOOK.indexOf(x) < Math.max(1, n)).at(-1); g.rect(X(s) - 9, 100, Math.min(0.1 * s * 17 + 12, 392 - X(s)), 40, { c: 'yellow', fill: 0.2, w: 1 }); mid(g, `up to ${dp(s * 1.1, 1)}`, clamp(X(s * 1.05), 60, 340), 84, { size: 15, c: 'yellow' }); say(g, n < 10 ? 'drop what is in the window' : `${stay.length} of 10 stay`); } else { BOOK.filter((x) => !stay.includes(x)).forEach((x, i) => { const s = stay.filter((y) => y < x).at(-1), o = step(t, i, 4); if (o > 0) g.dot([mix(X(x), X(s), o), 150 - 34 * Math.sin(o * Math.PI)], { c: 'green', r: 7 }); mid(g, `${s} for ${x}`, 65 + (i % 4) * 90, 226, { size: 15, c: 'green', o }); }); } return; }
  if (k === 4) { let x = 1; const L = []; while (x < 1e6) { L.push(x); x *= 1.1; } const n = Math.floor(t * L.length), W = 340 / 6; [0, 2, 4, 6].forEach((e) => { g.line([[30 + e * W, 170], [30 + e * W, 182]], { c: 'soft', w: 1.5 }); mid(g, comma(10 ** e), clamp(30 + e * W, 34, 355), 198, { size: 13, c: 'soft' }); }); g.line([[30, 176], [370, 176]], { c: 'soft', w: 1.5 }); L.slice(0, n + 1).forEach((y) => g.line([[30 + Math.log10(y) * W, 110], [30 + Math.log10(y) * W, 160]], { c: 'yellow', w: 1.2 })); words(g, 'each 10% above the one before', 30, 84, { size: 15, c: 'yellow' }); say(g, `${n + 1} numbers`); return; }
  if (k === 5 || k === 6) { const f = k === 5 ? 1.1 : 1 + 0.1 / 40, n = Math.floor(t * 20.99); upto(21).forEach((i) => { const h = (f ** i) * 28; g.rect(30 + i * 16.5, 230 - h, 13, h, { c: i <= n ? (k === 5 ? 'red' : 'green') : 'faint', fill: i <= n ? 0.45 : 0.05, w: 1, o: i <= n ? 1 : 0.4 }); }); g.line([[26, 230 - 28 * 1.1], [380, 230 - 28 * 1.1]], { c: 'yellow', w: 1.5, dash: true }); words(g, 'yellow: the 10% we may lose', 30, 26, { size: 15, c: 'yellow' }); say(g, `after ${n} ${n === 1 ? 'round' : 'rounds'}: factor ${dp(f ** n, k === 5 ? 2 : 3)}`, { c: k === 5 ? 'red' : 'green' }); return; }
  const d = v.d / 100, stay = keep(LONG, d), n = Math.floor(t * 60); LONG.forEach((x, i) => { const on = stay.includes(x); g.dot([36 + (i % 12) * 30, 34 + Math.floor(i / 12) * 30], { c: i < n || t >= 1 ? (on ? 'yellow' : 'faint') : 'blue', r: 8 }); }); bar(g, `list: ${stay.length} of 60`, 204, stay.length * 5, '', { c: 'yellow', t: 14 }); words(g, `after 6 rounds: factor up to ${dp((1 + d) ** 6, 2)}`, 24, 240, { size: 16, c: 'red' });
});

// ---------- How close can one get?
const LAD = [['Subset Sum, knapsack', 'as close as you like', 'green'], ['tours, triangle rule', '1.5', 'blue'], ['covers', '2', 'yellow'], ['sets', 'grows, like ln n', 'pink'], ['tours at any price', 'no factor', 'red']];
const ZIG = [0, 1, -2, 4.5, -9, 18.5];
const TRI = [[200, 60], [110, 200], [290, 200]];
const close = lesson('How close can one get?', [
  'All these problems are NP-hard. But some give in a little, and others not at all. What can a quick method promise?',
  'With Subset Sum you choose the accuracy yourself. Ten times closer to the best takes only about ten times as long.',
  'Set Cover is stubborn. No quick method is clearly better than ln n, unless P = NP. In the same way 7/8 is the limit for brackets of three.',
  'Lower bounds can also come from fractions. Give each corner a number, so that the ends of each edge add up to 1 or more. The smallest sum is easy to find.',
  'Round 1/2 and more up to 1. This gives a cover, and at most doubles the sum. So the factor is 2, and nobody knows a fixed one below 2.',
  'Many handy rules promise nothing. “Always go to the nearest town” is often fine, but it can run to and fro. The factor grows with the number of towns.',
  'Some schemes come as close as you like, but with the accuracy in the exponent. Choose the error, and compare.',
], [slide('e', 'error', 5, 50, 20, 5, (x) => `${x}%`)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { LAD.forEach(([a, b, c], i) => { const y = 34 + i * 48, o = step(t, i, 5); words(g, a, 24, y, { size: 15, o }); box(g, [290, y], 180, 34, b, { c, size: 15, o }); }); return; }
  if (k === 1) { [[10, 1], [1, 10], [0.1, 100]].forEach(([e, x], i) => { const o = step(t, i, 3); bar(g, `error ${e}%`, 60 + i * 76, 2.7 * x * o, `time ${x}`, { c: 'green', o }); }); return; }
  if (k === 2) { g.line([[40, 230], [380, 230]], { c: 'soft', w: 1.5 }); const f = (n) => 230 - Math.log(n) * 15; g.line(upto(61).map((i) => { const n = 10 ** (i / 12); return [40 + i * 5.5, f(n)]; }), { c: 'pink', w: 4, upto: during(t, 0, 0.6) }); [10, 1000, 100000].forEach((n) => { const x = 40 + Math.log10(n) * 66; mid(g, comma(n), clamp(x, 40, 355), 248, { size: 13, c: 'soft' }); plate(g, dp(Math.log(n), 1), x - 4, f(n) - 16, { size: 14, c: 'pink', o: during(t, 0.3, 0.7) }); }); words(g, 'factor for n elements', 40, 30, { size: 15, c: 'pink' }); words(g, 'below the line: not quickly', 200, 205, { size: 13, c: 'red', o: during(t, 0.6, 1) }); return; }
  if (k === 3 || k === 4) { const up = k === 4 ? during(t, 0.1, 0.6) : 0, val = k === 3 ? 0.5 * during(t, 0.2, 0.9) : mix(0.5, 1, up); [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => wire(g, TRI[a], TRI[b], { r: 26, c: 2 * val >= 0.999 ? 'green' : 'soft', w: 3 })); TRI.forEach((p) => { g.circle(p, 26, { c: 'yellow', w: 2, fill: 0.1 + val * 0.4 }); mid(g, val === 0.5 ? '1/2' : dp(val, 2), p[0], p[1], { size: 17 }); }); say(g, k === 3 ? (val >= 0.5 ? 'sum 1.5, so a cover needs at least 2' : 'at least 1 for each edge') : up >= 1 ? 'sum 3 = 2 · 1.5' : 'round up'); return; }
  if (k === 5) { const X = (x) => 135 + x * 12, n = ZIG.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = clamp(t * n - i); g.line([[16, 200], [380, 200]], { c: 'soft', w: 2 }); upto(i + 1).forEach((j) => { const [a, b] = [X(ZIG[j]), X(ZIG[j + 1])], y = 178 - j * 28; g.arrow([a, y], [mix(a, b, j === i ? Math.max(0.05, f) : 1), y], { c: j === i ? 'yellow' : 'red', w: 3 }); }); ZIG.forEach((x) => g.dot([X(x), 200], { c: 'ink', r: 7 })); mid(g, 'start', X(0), 222, { size: 14, c: 'soft' }); say(g, 'always to the nearest', { c: 'red' }); return; }
  const e = v.e / 100, a = 10 / e, p = 1 / e, w = (x) => clamp(lg(x) / 67) * 330 * t; words(g, 'n = 10, bars on a scale of powers', 24, 26, { size: 14, c: 'soft' }); bar(g, `n / ε = ${comma(a)} steps`, 90, w(a), '', { c: 'green', t: 26 }); words(g, `n to the power 1/ε: 10 to the power ${dp(p, 1)}`, 24, 150, { size: 15, c: 'red' }); g.rect(24, 162, w(10 ** p), 26, { c: 'red', fill: 0.45, w: 1 }); say(g, p < 6.1 ? `about ${comma(10 ** p)} steps` : p > 9 ? 'hopeless, even for n = 10' : 'millions of steps for n = 10', { c: 'red' });
});

export default { 34.1: promise, 34.2: both, 34.3: triangle, 34.4: odds, 34.5: shares, 34.6: coins, 34.7: trimming, 34.8: close };
