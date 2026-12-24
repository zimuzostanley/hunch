// Chapter 29: independent sets, cliques, covers.
import { blob, during, lesson, mid, net, now, say, slide, step, tint, total, upto, wire } from './b-lib.js';

const split = (s) => s.split(' ').map((e) => [...e]);

// ---------- 29.1 Listing every clique once
const G0 = { a: [80, 60], b: [80, 200], c: [180, 130], d: [270, 60], e: [350, 130], f: [270, 200] }, E0 = split('ab ac bc cd de cf df ef'), nb0 = (v) => E0.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0]));
const runs = (() => { const out = [], go = (R, P, X, d) => { out.push({ R: [...R], P: [...P], X: [...X], d, hit: !P.length && !X.length }); if (!P.length) return; const u = [...P, ...X].map((x) => [x, P.filter((y) => !nb0(x).includes(y))]).sort((x, y) => x[1].length - y[1].length)[0]; let p = [...P], x = [...X]; for (const v of u[1]) { go([...R, v], p.filter((y) => nb0(v).includes(y)), x.filter((y) => nb0(v).includes(y)), d + 1); p = p.filter((y) => y !== v); x = [...x, v]; } }; go([], Object.keys(G0), [], 0); return out; })(), plain = (() => { let n = 0; const go = (P) => { n++; P.forEach((v, i) => go(P.slice(i + 1).filter((y) => nb0(v).includes(y)))); }; go(Object.keys(G0)); return n; })();
const shownState = (g, s, o = 1) => { net(g, G0, E0, { edge: (i, e) => ({ c: e.every((x) => s.R.includes(x)) ? 'green' : 'soft', w: e.every((x) => s.R.includes(x)) ? 5 : 2 }), node: (n) => ({ c: s.R.includes(n) ? 'green' : s.P.includes(n) ? 'yellow' : s.X.includes(n) ? 'red' : 'soft', o: s.R.includes(n) || s.P.includes(n) || s.X.includes(n) ? 1 : 0.4 }) }); mid(g, `clique ${s.R.join('') || '–'}`, 70, 250, { size: 15, c: 'green', o }); mid(g, `may join ${s.P.join('') || '–'}`, 200, 250, { size: 15, c: 'yellow', o }); mid(g, `done ${s.X.join('') || '–'}`, 325, 250, { size: 15, c: 'red', o }); };
const listing = lesson('Listing every clique once', [
  'We want all groups in which everybody knows everybody, and which nobody else can join. Here there are three of them. How does one find each exactly once?',
  'Grow a group. Green is in. Yellow knows everyone in green, so it may join. Take c: only its neighbours stay yellow.',
  'Take another, and the yellow ones get fewer again. When no one can join any more, the group is complete.',
  'Then c is done, and all groups with c are found. From now on it is red. It may not join, but it still watches.',
  ['Take d. Its neighbour c is red: whatever we build here without c could be enlarged by c, if c knows all of it. Only a group with no yellow and no red one is new.', 3.2],
  'Which ones must we try at all? Pick c as pivot. A complete group without c has a member that c doesn’t know. So try only c and the strangers of c.',
  'Go through the whole search. It takes few steps, and each group comes once.',
], [slide('i', 'call', 1, runs.length, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const M = [['a', 'b', 'c'], ['c', 'd', 'f'], ['d', 'e', 'f']], i = Math.min(2, Math.floor(t * 3)); net(g, G0, E0, { node: () => ({ c: 'blue' }) }); blob(g, M[i].map((n) => G0[n]), { c: ['green', 'yellow', 'pink'][i], o: during(t * 3 - i, 0, 0.5) }); say(g, `${M[i].join(', ')}`, { c: ['green', 'yellow', 'pink'][i] }); return; }
  if (k === 5) { const st = nb0('c'); net(g, G0, E0, { edge: (i, e) => ({ c: e.includes('c') ? tint('soft', 'green', t) : 'soft', w: e.includes('c') ? 4 : 2 }), node: (n) => ({ c: n === 'c' ? 'pink' : st.includes(n) ? tint('blue', 'soft', t) : tint('blue', 'yellow', t) }) }); say(g, 'try c and e, skip the four friends of c', { o: t }); return; }
  const s = k === 1 ? (t < 0.4 ? { R: [], P: Object.keys(G0), X: [] } : { R: ['c'], P: nb0('c').sort(), X: [] }) : k === 2 ? (t < 0.4 ? { R: ['c', 'a'], P: ['b'], X: [] } : { R: ['c', 'a', 'b'], P: [], X: [] }) : k === 3 ? { R: [], P: [...'abdef'], X: ['c'] } : k === 4 ? (t < 0.5 ? { R: ['d'], P: ['e', 'f'], X: ['c'] } : t < 0.8 ? { R: ['d', 'f'], P: ['e'], X: ['c'] } : { R: ['d', 'f', 'e'], P: [], X: [] }) : runs[v.i - 1];
  shownState(g, s, k === 6 ? t : 1); if (k === 6) say(g, s.hit ? 'complete: write it down' : `${runs.length} calls with a pivot, ${plain} without`, { c: s.hit ? 'green' : 'soft', size: 15 }); if (k === 2 && t > 0.5) say(g, 'complete', { c: 'green' }); if (k === 4 && t > 0.8) say(g, 'c doesn’t know e: complete', { c: 'green' }); if (k === 3) say(g, 'c is done', { c: 'red', o: t });
});

// ---------- 29.2 Halves
const TRI = { a: [200, 55], b: [115, 200], c: [285, 200] }, TE = split('ab bc ca'), BIG = { A: [120, 70], p: [40, 40], q: [40, 110], r: [120, 160], B: [215, 70], x: [270, 150], y: [350, 100], z: [350, 210], s: [215, 160] }, BE = [['A', 'p'], ['A', 'q'], ['A', 'r'], ['A', 'B'], ['B', 's'], ['B', 'x'], ['x', 'y'], ['y', 'z'], ['x', 'z']], VAL = { A: 1, B: 1, p: 0, q: 0, r: 0, s: 0, x: 0.5, y: 0.5, z: 0.5 };
const weights = (g, P, E, val, t = 1, r = 17) => { E.forEach(([a, b]) => { const s = val[a] + val[b]; wire(g, P[a], P[b], { r, c: s < 0.999 ? 'red' : s > 1.001 ? 'green' : 'soft', w: s < 0.999 ? 4 : 2.5 }); }); Object.entries(P).forEach(([n, p]) => { g.circle(p, r, { c: 'blue', w: 2, fill: 0.08 }); g.circle(p, Math.max(0.1, r * Math.sqrt(Math.max(0, val[n])) * t), { c: val[n] > 0.99 ? 'green' : 'yellow', fill: 0.75, w: 0 }); }); };
const five = upto(5).map((i) => [150 + 95 * Math.sin((2 * Math.PI * i) / 5), 135 - 95 * Math.cos((2 * Math.PI * i) / 5)]), FN = [...'abcde'], F5 = Object.fromEntries(FN.map((n, i) => [n, five[i]])), F5E = FN.map((n, i) => [n, FN[(i + 1) % 5]]);
const halved = lesson('What half a guard can tell us', [
  'Every road needs a guard at one of its ends. In a triangle that takes two guards. Finding the fewest is hard in general.',
  'Now allow parts of a guard, as long as the two ends of each road add up to one. A half at each corner is enough: one and a half in all.',
  'This problem is easy: a computer solves it fast. And it can never give too much, since real guards are allowed as well. So it is a safe lower limit.',
  ['More than that: values like 0.3 and 0.7 are never needed. Move the high ones up and the low ones down by the same amount, or the other way round. One of the two never costs more, and each road still gets its one.', 4],
  'So only 0, a half and 1 remain. In a larger graph some vertices get 1, some get 0, and some are undecided.',
  'And those decisions are right: some best solution with whole guards puts one at each 1 and none at each 0. Only the halves are left to think about.',
  'Move the guards yourself on a ring of five. Red roads don’t get enough. How low can the total go?',
], [slide('h', 'at a, c, e', 0, 1, 0.8, 0.1), slide('l', 'at b, d', 0, 1, 0.2, 0.1)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k < 3) { const val = k === 0 ? { a: 1, b: step(t, 1, 2), c: 0 } : { a: 1 - 0.5 * (k === 1 ? t : 1), b: 1 - 0.5 * (k === 1 ? t : 1), c: 0.5 * (k === 1 ? t : 1) }; weights(g, TRI, TE, val, 1, 22); const s = total(Object.values(val)); if (k === 2) { g.rect(40, 236, 320, 8, { c: 'soft', fill: 0.3, w: 0 }); [[1.5, 'yellow'], [2, 'green']].forEach(([x, c]) => { g.dot([40 + (320 * x * t) / 3, 240], { r: 8, c }); }); say(g, 'parts: 1.5, so whole guards: at least 2', { o: t }); } else say(g, `total ${s.toFixed(1)}`, {}); return; }
  if (k === 3) { const s = 0.2 * t, P = { a: [70, 130], b: [160, 60], c: [250, 130], d: [160, 200], e: [345, 130] }, val = { a: 0.7 + 1.5 * s, b: 0.3 - 1.5 * s, c: 0.7 + 1.5 * s, d: 0.3 - 1.5 * s, e: 0.3 - 1.5 * s }; weights(g, P, split('ab bc cd da ce'), val, 1, 21); Object.entries(P).forEach(([n, p]) => mid(g, Math.abs(val[n]).toFixed(1), p[0], p[1] + (p[1] > 180 ? 34 : -34), { size: 15 })); say(g, `${t > 0.95 ? 'now all are 0 or 1' : 'high up, low down'}: total ${total(Object.values(val)).toFixed(1)}`, { c: t > 0.95 ? 'green' : 'yellow' }); return; }
  if (k < 6) { weights(g, BIG, BE, VAL, k === 4 ? t : 1, 16); if (k === 5) { ['A', 'B'].forEach((n) => g.circle(BIG[n], 23, { c: 'green', w: 3, o: t })); ['p', 'q', 'r', 's'].forEach((n) => g.line([[BIG[n][0] - 11, BIG[n][1] - 11], [BIG[n][0] + 11, BIG[n][1] + 11]], { c: 'red', w: 3, o: t })); blob(g, ['x', 'y', 'z'].map((n) => BIG[n]), { c: 'yellow', o: t }); } say(g, k === 4 ? 'full 1, half 1/2, empty 0: total 3.5' : 'two in, four out, three still open', { o: t }); return; }
  const val = { a: v.h, c: v.h, e: v.h, b: v.l, d: v.l }; weights(g, F5, F5E, val, t, 20); FN.forEach((n, i) => mid(g, n, five[i][0] + (five[i][0] - 150) * 0.33, five[i][1] + (five[i][1] - 135) * 0.33, { size: 15, c: 'soft' })); const ok = F5E.every(([a, b]) => val[a] + val[b] > 0.999); mid(g, `total ${total(Object.values(val)).toFixed(1)}`, 335, 110, { size: 18, c: ok ? 'green' : 'red' }); mid(g, 'best: 2.5', 335, 145, { size: 15, c: 'soft' }); mid(g, 'whole: 3', 335, 170, { size: 15, c: 'soft' });
});

// ---------- 29.3 Twice is easy
const M9 = { a: [60, 60], b: [150, 40], c: [240, 70], d: [340, 50], e: [60, 170], f: [150, 140], g: [240, 180], h: [340, 160], i: [150, 230] }, ME = split('ab bc cd ae bf cg dh ef fg gh ei gi'), PICK = split('ab cd ef gh');
const twice = lesson('A promise that is easy to keep', [
  'Again every road needs a guard at an end. Take any road that has none, and put guards at both ends. Both? That looks wasteful.',
  ['Go on, always with a road that has no guard yet, until there is none.', 3],
  'Now look at the roads we picked. No two of them meet. So even the best plan needs a guard of its own for each of them.',
  'We used two for each, and at least one is needed. So we have at most twice as many as the best plan. We know this without knowing the best plan.',
  'Isn’t it smarter to take the busiest crossing each time? Here all of the right side gets taken: at each step someone there is busiest. The left would do with fewer.',
  'And the rest, the places without a guard? No two of them are joined. But “at most twice too many” says nothing about them: maybe none is left.',
  'Choose how large the bad case is. The busiest-first rule gets worse and worse, slowly but without end.',
], [slide('k', 'left side', 6, 60, 12, 6)], (g, at, v) => {
  const k = now(at, 7), t = at(k), size = (n) => upto(n - 1).map((i) => Math.floor(n / (i + 2)));
  if (k < 4) { const n = k === 0 ? (t > 0.4 ? 1 : 0) : k === 1 ? 1 + Math.min(3, Math.floor(t * 3.99)) : 4, used = PICK.slice(0, n).flat(), hot = (e) => PICK.slice(0, n).some((p) => p[0] === e[0] && p[1] === e[1]); net(g, M9, ME, { edge: (i, e) => ({ c: hot(e) ? 'yellow' : e.some((x) => used.includes(x)) ? 'soft' : 'blue', w: hot(e) ? 6 : 2.5, upto: k === 0 ? step(during(t, 0, 0.4), i, ME.length) : 1, o: k > 1 && !hot(e) ? 0.35 : 1 }), node: (x) => ({ c: used.includes(x) ? 'green' : 'soft' }) }); say(g, k < 2 ? `${used.length} guards` : k === 2 ? '4 roads that don’t meet: at least 4 guards' : 'between 4 and 8, and we have 8', { o: k < 2 ? 1 : t }); return; }
  if (k === 4) { const L = upto(6).map((i) => [75, 35 + i * 40]), R = [], y = [[2, 3], [3, 2], [4, 1], [5, 1], [6, 1]]; let row = 0; y.forEach(([d, m]) => upto(m).forEach((j) => R.push({ d, to: upto(d).map((x) => j * d + x), p: [320, 28 + 30 * row++] }))); const gone = Math.floor(t * 8.99), order = [...R].reverse(); order.forEach((x, i) => x.to.forEach((j) => g.line([L[j], x.p], { c: i < gone ? 'soft' : 'blue', w: 1.5, o: i < gone ? 0.15 : 0.8 }))); L.forEach((p) => g.dot(p, { r: 11, c: 'green' })); order.forEach((x, i) => { g.dot(x.p, { r: 10, c: i < gone ? 'red' : 'blue' }); mid(g, String(x.d), x.p[0] + 25, x.p[1], { size: 13, c: 'soft' }); }); say(g, `${gone} taken on the right, 6 on the left would do`, { c: gone > 6 ? 'red' : 'yellow', size: 15 }); return; }
  if (k === 5) { const P = upto(8).map((i) => [55 + (i % 4) * 97, i < 4 ? 80 : 190]); upto(4).forEach((i) => wire(g, P[i], P[i + 4], { r: 16, c: 'soft', w: 3 })); P.forEach((p, i) => g.node('', p, { r: 16, c: i < 4 ? 'green' : tint('blue', 'green', t) })); say(g, t > 0.6 ? 'cover 8 of 8, so 0 remain. Best: 4 remain' : 'best cover: 4, and 4 remain', { c: t > 0.6 ? 'red' : 'yellow' }); return; }
  const S = size(v.k), n = total(S), f = 250 / Math.max(n, v.k); g.rect(110, 70, Math.max(1, v.k * f * t), 34, { c: 'green', fill: 0.7, w: 0 }); g.rect(110, 140, Math.max(1, n * f * t), 34, { c: 'red', fill: 0.7, w: 0 }); mid(g, `left: ${v.k}`, 55, 87, { size: 15, c: 'green' }); mid(g, `taken: ${n}`, 55, 157, { size: 15, c: 'red' }); say(g, `${(n / v.k).toFixed(2)} times the best`, { c: n > 2 * v.k ? 'red' : 'yellow' });
});

// ---------- 29.4 Formula
const V3 = { x: [55, 60], X: [115, 60], y: [170, 60], Y: [230, 60], z: [285, 60], Z: [345, 60] }, NAME = { x: 'x', X: 'not x', y: 'y', Y: 'not y', z: 'z', Z: 'not z' };
const C1 = { p: [85, 150], q: [170, 150], r: [128, 215] }, C2 = { s: [246, 170], u: [331, 170], w: [289, 234] }, L1 = [['p', 'x'], ['q', 'y'], ['r', 'Z']], L2 = [['s', 'X'], ['u', 'z'], ['w', 'Y']];
const hidden = lesson('A formula hidden in a graph', [
  'Three statements x, y, z. For each a road between “x” and “not x”. Every road needs a guard. One of the two is enough, so the guard has to decide.',
  'A demand: x or y or not z. Draw a triangle for it. A triangle needs two guards, so one of its corners can stay free.',
  'Join each corner to the statement it stands for. The free corner still has its outer road, and that needs a guard at the other end: the statement must be true.',
  ['So say: one guard for each statement, two for each demand, and not one more. That works exactly if all demands can be true together.', 3],
  'One more demand is one more triangle. Hundreds of statements, thousands of demands: still a graph of modest size, and quickly drawn.',
  'So whoever finds the smallest number of guards in every graph also solves every such formula. And with it scheduling, packing, routing, and much more.',
  'Decide yourself. If a demand is not met, its triangle needs a third guard, shown in red.',
], [slide('x', 'x', 0, 1, 1, 1, (i) => ['false', 'true'][i]), slide('y', 'y', 0, 1, 1, 1, (i) => ['false', 'true'][i]), slide('z', 'z', 0, 1, 0, 1, (i) => ['false', 'true'][i])], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 5) { const S = ['schedules', 'packing', 'routes', 'puzzles']; S.forEach((s, i) => { g.rect(20, 40 + i * 52, 110, 36, { c: 'blue', fill: 0.2, w: 2, o: step(t, i, 6) }); mid(g, s, 75, 58 + i * 52, { size: 15, o: step(t, i, 6) }); g.arrow([134, 58 + i * 52], [162, 118 + i * 12], { c: 'soft', w: 2, o: step(t, i, 6) }); }); g.rect(166, 112, 90, 46, { c: 'yellow', fill: 0.2, w: 2, o: step(t, 4, 6) }); mid(g, 'formula', 211, 135, { size: 16, o: step(t, 4, 6) }); g.arrow([260, 135], [288, 135], { c: 'soft', w: 2, o: step(t, 5, 6) }); g.rect(292, 112, 90, 46, { c: 'green', fill: 0.2, w: 2, o: step(t, 5, 6) }); mid(g, 'guards', 337, 135, { size: 16, o: step(t, 5, 6) }); return; }
  const val = k === 6 ? { x: v.x, y: v.y, z: v.z } : k === 0 ? { x: t < 0.5 ? 1 : 0, y: 1, z: t < 0.5 ? 0 : 1 } : { x: 1, y: k === 3 && t < 0.5 ? 0 : 1, z: 1 }, on = (n) => (n === n.toLowerCase() ? val[n] : 1 - val[n.toLowerCase()]) === 1, both = k === 4 || k === 6; let guards = 3;
  ['xX', 'yY', 'zZ'].forEach((e) => wire(g, V3[e[0]], V3[e[1]], { r: 14, c: 'soft', w: 3 }));
  const tri = (C, L, o) => { const T = Object.keys(C), free = L.find(([, n]) => on(n))?.[0]; [[0, 1], [1, 2], [0, 2]].forEach(([a, b]) => wire(g, C[T[a]], C[T[b]], { r: 14, c: 'soft', w: 3, o })); if (k > 1) L.forEach(([a, n]) => wire(g, C[a], V3[n], { r: 14, c: a === free ? 'green' : 'soft', w: a === free ? 3.5 : 1.8, o: (k === 2 ? t : 1) * o })); T.forEach((n, i) => { const f = k === 1 ? i === 2 : n === free, over = k > 1 && !free && i === 2; guards += (f ? 0 : 1) * (o > 0.5 ? 1 : 0); g.node('', C[n], { r: 14, c: over ? 'red' : f ? 'soft' : 'green', o: f ? o * 0.6 : o }); }); };
  if (k > 0) tri(C1, L1, k === 1 ? t : 1); if (both) tri(C2, L2, k === 4 ? t : 1);
  Object.entries(V3).forEach(([n, p]) => { g.node('', p, { r: 14, c: on(n) ? 'green' : 'soft', o: on(n) ? 1 : 0.6 }); mid(g, NAME[n], p[0], p[1] - 27, { size: 13, c: on(n) ? 'green' : 'soft' }); });
  say(g, k === 0 ? 'green: a guard, and that statement is true' : k === 1 ? 'x or y or not z' : both ? `${guards} guards, needed at least 7` : `${guards} guards`, { size: 15, o: k === 3 ? during(t % 0.5, 0, 0.3) || (t === 1 ? 1 : 0) : t, c: both && guards > 7 ? 'red' : 'yellow' });
});

export default { 29.1: listing, 29.2: halved, 29.3: twice, 29.4: hidden };
