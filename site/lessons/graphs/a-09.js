// Chapter 9: one table is enough, the sign on the diagonal, doubling, one loop for many questions, a start outside, one new road.
import { arrow, bend, beside, between, during, film, left, link, mix, node, range, roll, runner, say, slide, web } from './a-lib.js';

const minus = (x) => (x === Infinity ? '∞' : x === -Infinity ? '−∞' : String(x).replace('-', '−')), V5 = ['A', 'B', 'C', 'D', 'E'];
const start = (V, E) => V.map((u) => V.map((v) => (u === v ? 0 : E.find((e) => e[0] === u && e[1] === v)?.[2] ?? Infinity)));
/** The table before the first stopover and after each one. */
const doors = (V, E) => { const log = [start(V, E)]; V.forEach((_, k) => { const d = log.at(-1).map((x) => [...x]); V.forEach((_, i) => V.forEach((_, j) => { if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; })); log.push(d); }); return log; };
/** A table with its row and column names. each(i, j) styles a cell; s its side. */
const grid = (g, V, d, x, y, s, each = () => ({}), o = 1) => { V.forEach((v, i) => { say(g, v, x + (i + 0.5) * s, y - 11, { c: 'soft', o }); say(g, v, x - 11, y + (i + 0.5) * s, { c: 'soft', o }); }); V.forEach((_, i) => V.forEach((_, j) => { const e = each(i, j) ?? {}; g.rect(x + j * s, y + i * s, s - 2, s - 2, { c: 'soft', fill: 0.1, w: 1, ...e, o }); say(g, minus(e.v ?? d[i][j]), x + (j + 0.5) * s - 1, y + (i + 0.5) * s - 1, { size: s > 34 ? 16 : 14, c: e.textc ?? 'ink', o }); })); };
const E9 = [['A', 'B', 3], ['B', 'C', 4], ['A', 'D', 8], ['D', 'B', -2], ['B', 'E', 1], ['E', 'C', 2], ['D', 'E', 5]], LOG = doors(V5, E9);

// ---------- 9.1 One table is enough
const HASTY = (() => { const d = start(V5, E9); range(5).forEach((i) => range(5).forEach((j) => range(5).forEach((k) => { if (d[i][k] + d[k][j] < d[i][j]) d[i][j] = d[i][k] + d[k][j]; }))); return d; })();
const inplace = film('Why one table is enough', [
  'Each cell holds the best known distance from the row to the column. Now B may be used as a stopover.',
  'The cell for D to C compares itself with two others: D to B, and B to C. If −2 + 4 is less, it takes the sum.',
  ['Every cell does the same. All of them read from row B and column B, and from nowhere else.', 4],
  'Is it safe to write into the same table while others are still reading? What if row B changes meanwhile?',
  'It cannot. A cell in row B would first have to go from B to B, and that costs 0. So it compares itself with itself.',
  'The same holds for column B. What is read in this round never changes in this round. So one table is enough.',
  'But the stopover must be the outer loop. If each pair tries all stopovers at once, some halves are not ready. A to C stays at 7 instead of 6.',
  'Open the stopovers one after the other. Yellow cells have just changed.',
], [slide('k', 'open stopovers', 0, 5, 5, 1, (x) => (x ? (x > 1 ? `A to ${V5[x - 1]}` : 'A') : 'none'))], (g, at, v) => {
  const end = at(7), wrong = at(6) && !end, k = end ? roll(0, v.k, end) : 2, s = 44, X = 48, Y = 34, mid = (i, j) => [X + (j + 0.5) * s - 1, Y + (i + 0.5) * s - 1], sweep = at(2) && !at(3) ? Math.min(24, Math.floor(25 * at(2))) : -1, done = at(2) ? (at(3) ? 25 : sweep + 1) : 0, now = LOG[k], old = LOG[Math.max(0, k - 1)], cross = !end && !wrong && at(0);
  grid(g, V5, wrong ? HASTY : now, X, Y, s, (i, j) => { const n = i * 5 + j, value = end || wrong ? undefined : n < done || (at(1) === 1 && i === 3 && j === 2) ? now[i][j] : old[i][j]; if (wrong) return { v: value, c: HASTY[i][j] === LOG[5][i][j] ? 'soft' : 'red', fill: HASTY[i][j] === LOG[5][i][j] ? 0.1 : 0.45 }; if (end) return { c: k && now[i][j] !== old[i][j] ? 'yellow' : 'soft', fill: k && now[i][j] !== old[i][j] ? 0.45 : 0.1 }; const line = i === 1 || j === 1; return { v: value, c: i === 3 && j === 2 && at(1) && !at(2) ? 'yellow' : line && cross ? 'blue' : 'soft', fill: line && cross ? 0.1 + 0.25 * at(0) : 0.1 }; }, at(0) || 1);
  if (at(1) && !at(2)) { g.arrow(mix(mid(3, 1), mid(3, 2), 0.3), mix(mid(3, 1), mid(3, 2), 0.76), { c: 'yellow', w: 3, upto: at(1) }); g.arrow([mid(1, 2)[0] + 15, mid(1, 2)[1] + 8], [mid(3, 2)[0] + 15, mid(3, 2)[1] - 10], { c: 'yellow', w: 3, upto: at(1) }); say(g, '−2 + 4 = 2', 330, 120, { c: 'yellow', size: 17, o: at(1) }); }
  if (sweep >= 0 && at(2) < 1) { const i = Math.floor(sweep / 5), j = sweep % 5; g.rect(X + j * s, Y + i * s, s - 2, s - 2, { c: 'yellow', w: 3, fill: 0 }); if (j !== 1) g.dot(mid(i, 1), { r: 5, c: 'yellow' }); if (i !== 1) g.dot(mid(1, j), { r: 5, c: 'yellow' }); }
  if (at(3) && !at(4)) { const j = 4 * at(3); g.rect(X + j * s, Y + s, s - 2, s - 2, { c: 'red', w: 3, fill: 0 }); say(g, 'could it change?', 332, 146, { c: 'red', o: at(3) }); }
  if (at(4) && !at(5)) { g.dot(mid(1, 1), { r: 16 + 5 * at(4), ring: true, c: 'yellow', w: 2.5 }); say(g, 'B to E, over B:', 334, 104, { c: 'ink', o: at(4) }); say(g, '0 + 1 = 1', 334, 128, { c: 'yellow', size: 17, o: at(4) }); }
  if (at(5) && !wrong && !end) { g.rect(X, Y + s, 5 * s * at(5) - 2, s - 2, { c: 'green', w: 3, fill: 0 }); g.rect(X + s, Y, s - 2, 5 * s * at(5) - 2, { c: 'green', w: 3, fill: 0 }); say(g, 'these stay fixed', 334, 120, { c: 'green', o: at(5) }); }
  if (wrong) { g.dot(mid(0, 2), { r: 16 + 5 * at(6), ring: true, c: 'red', w: 2.5 }); say(g, 'E to C was ready,', 334, 104, { c: 'ink', o: at(6) }); say(g, 'A to E was not', 334, 124, { c: 'ink', o: at(6) }); } if (end) say(g, k ? `just opened: ${V5[k - 1]}` : 'direct edges only', 334, 120, { c: 'yellow', size: 15 });
  say(g, 'from the row to the column', 156, 268, { c: 'soft', o: at(0) });
});

// ---------- 9.2 A minus sign on the diagonal
const P2 = { D: [28, 40], A: [84, 100], B: [150, 180], C: [36, 190], E: [40, 262] }, loopE = (c) => [['D', 'A', 1], ['A', 'B', 3], ['B', 'C', 4], ['C', 'A', c], ['C', 'E', 2]];
const diagonal = film('A minus sign on the diagonal', [
  'The diagonal says how much it costs to go from a vertex back to itself. Staying put costs 0, so it starts at 0.',
  'Open A. Now C reaches B over A: −9 + 3 = −6.',
  'Open B. C goes to B for −6 and back to C for 4. So C returns to itself for −2.',
  'A minus sign on the diagonal is a round trip that makes a profit. Go round again and again, and it gets cheaper for ever.',
  'So no pair that can pass through this loop has a shortest way. Their numbers mean nothing: write −∞.',
  'Without such a loop every round trip costs at least 0, and the diagonal stays at 0 to the end. So the test is exact.',
  'Change the edge from C to A. When does the diagonal turn negative?',
], [slide('c', 'C to A', -10, 0, -7, 1, minus)], (g, at, v) => {
  const end = at(6), c = end ? roll(-9, v.c, end) : at(5) ? -7 : -9, E = loopE(c), L = doors(V5, E), k = end || at(5) ? 5 : at(4) ? 5 : at(2) ? 2 : at(1) ? 1 : 0, d = L[k], bad = c < -7, loop = ['A', 'B', 'C'], lost = (i, j) => bad && 'ABCD'.includes(V5[i]) && 'ABCE'.includes(V5[j]), show = at(4) || end;
  web(g, P2, E, { directed: true, edge: ([a, b]) => ({ c: at(2) && loop.includes(a) && loop.includes(b) ? (bad ? 'red' : 'green') : 'soft', w: at(2) && loop.includes(a) && loop.includes(b) ? 4 : 2 }), label: (e) => ({ s: minus(e[2]), c: e[2] < 0 ? 'red' : 'ink', size: 15 }), by: { 2: 12, 3: -14 } });
  grid(g, V5, d, 204, 44, 36, (i, j) => { const gone = show && lost(i, j), diag = i === j, hot = (at(1) && !at(2) && i === 2 && j === 1) || (at(2) && !at(4) && i === 2 && j === 2); return { v: gone ? -Infinity : undefined, c: hot ? 'yellow' : gone || (diag && d[i][j] < 0) ? 'red' : diag ? 'green' : 'soft', fill: hot ? 0.5 : gone ? 0.3 * (at(4) || 1) : diag ? 0.3 : 0.1 }; });
  if (at(0) && !at(1)) range(5).forEach((i) => g.dot([221 + 36 * i, 61 + 36 * i], { r: 9 + 5 * during(at(0), i * 0.15, i * 0.15 + 0.4), ring: true, c: 'green', w: 2 })); if (at(1) && !at(2)) { runner(g, [P2.C, P2.A, P2.B], at(1), { c: 'yellow' }); say(g, '−9 + 3 = −6', 292, 250, { c: 'yellow', size: 16, o: at(1) }); } if (at(2) && !at(3)) { runner(g, [P2.C, P2.A, P2.B, P2.C], at(2), { c: 'yellow' }); say(g, '−6 + 4 = −2', 292, 250, { c: 'yellow', size: 16, o: at(2) }); }
  if (at(3) && !at(4)) { runner(g, [P2.C, P2.A, P2.B, P2.C, P2.A, P2.B, P2.C, P2.A, P2.B, P2.C], at(3), { c: 'red' }); const n = 1 + Math.floor(2.99 * at(3)); say(g, `${n} ${n === 1 ? 'lap' : 'laps'}: ${minus(-2 * n)}`, 292, 250, { c: 'red', size: 16 }); } if (at(4) && !at(5)) runner(g, ['D', 'A', 'B', 'C', 'E'].map((x) => P2[x]), at(4), { c: 'ink' });
  if (at(5)) { if (!end) runner(g, [P2.A, P2.B, P2.C, P2.A], at(5), { c: 'green' }); say(g, `round trip: 3 + 4 − ${-c} = ${minus(7 + c)}`, 292, 250, { c: bad ? 'red' : 'green', size: 16 }); }
});

// ---------- 9.3 Doubling
const X3 = (i) => 24 + 22 * i;
const doubling = film('Twice as far with one multiplication', [
  'This table knows the best ways with a single edge. How do we get the best ways with two edges?',
  'Go from i to some stop k with the table, and from k to j with the table. Try every k and keep the smallest sum.',
  'That is a matrix product. Only the sum has become a minimum, and the product has become a sum.',
  'Adding one edge at a time takes many products. For ways with 16 edges you would need 15.',
  ['Instead multiply the result by itself. Two ways of 2 edges make one of 4, two of 4 make one of 8, two of 8 make one of 16.', 5],
  'With n vertices n − 1 edges suffice. So about log n products do, each costing n times n times n.',
  'How far do the tables reach after a few squarings?',
], [slide('s', 'squarings', 0, 4, 2)], (g, at, v) => {
  const end = at(6), grow = end ? 4 + (v.s - 4) * end : at(4) ? (at(5) ? 4 : 4 * at(4)) : at(3) ? 0 : 0, s = Math.round(grow), len = 2 ** s, n = 16;
  if (!at(3) || (at(3) && !at(4))) { const slow = at(3) ? 1 + Math.floor(15 * at(3) + 0.001) : 0; if (slow) { range(n + 1).forEach((i) => { g.dot([X3(i), 180], { r: 5, c: 'soft' }); if (i) link(g, [X3(i - 1), 180], [X3(i), 180], { c: i <= slow ? 'yellow' : 'faint', w: i <= slow ? 4 : 2 }); }); g.line(bend([X3(0), 172], [X3(slow), 172], Math.min(90, 12 * slow)), { c: 'yellow', w: 3 }); say(g, `${slow - 1} ${slow === 2 ? 'product' : 'products'}`, 200, 230, { size: 16, bold: true, c: 'yellow' }); return; }
    const I = [50, 140], J = [350, 140], K = range(5).map((i) => [200, 32 + 52 * i]), A = [6, 2, 5, 9, 4], B = [5, 8, 1, 3, 7], sums = A.map((a, i) => a + B[i]), x = at(1) ? Math.min(4, Math.floor(5 * at(1))) : -1, best = at(1) === 1 ? sums.indexOf(Math.min(...sums)) : -1;
    K.forEach((p, i) => { const on = i === x && at(1) < 1, win = i === best; link(g, I, p, { c: win ? 'green' : on ? 'yellow' : 'soft', w: win || on ? 4 : 2, upto: at(0) }); if (at(1)) link(g, p, J, { c: win ? 'green' : on ? 'yellow' : 'soft', w: win || on ? 4 : 2 }); beside(g, A[i], I, p, { c: 'ink', size: 14, at: 0.62, o: at(0) }); if (at(1)) beside(g, B[i], p, J, { c: 'ink', size: 14, at: 0.38 }); }); K.forEach((p) => node(g, 'k', p, { o: at(0) })); node(g, 'i', I, { c: 'blue' }); if (at(1)) node(g, 'j', J, { c: 'pink' });
    if (x >= 0 && !at(2)) say(g, at(1) === 1 ? `smallest: ${sums[best]}` : `${A[x]} + ${B[x]} = ${sums[x]}`, 200, 284, { size: 16, bold: true, c: at(1) === 1 ? 'green' : 'yellow' }); if (at(2)) { runner(g, [I, K[2], J], at(2), { c: 'ink' }); say(g, 'min of ( i to k  +  k to j )', 200, 284, { size: 16, bold: true, c: 'green', o: at(2) }); } return; }
  range(n + 1).forEach((i) => { if (i) link(g, [X3(i - 1), 200], [X3(i), 200], { c: 'faint' }); g.dot([X3(i), 200], { r: 5, c: 'soft' }); });
  const t = grow - Math.floor(grow), lo = 2 ** Math.floor(grow), hi = end ? len : t ? lo * 2 : lo; range(n / lo).forEach((i) => g.line(bend([X3(i * lo), 192], [X3((i + 1) * lo), 192], 7 * lo ** 0.95), { c: 'blue', w: 3, o: 1 - 0.7 * t })); if (hi > lo) range(n / hi).forEach((i) => g.line(bend([X3(i * hi), 192], [X3((i + 1) * hi), 192], 7 * hi ** 0.95), { c: 'yellow', w: 4, upto: t }));
  if (at(5) && !end) { range(4).forEach((i) => { const o = during(at(5), i * 0.2, i * 0.2 + 0.3); g.line(bend([X3(0), 192], [X3(2 ** (i + 1)), 192], 7 * (2 ** (i + 1)) ** 0.95), { c: 'yellow', w: 3, upto: o }); }); }
  say(g, `${s} ${s === 1 ? 'squaring' : 'squarings'}: up to ${len} ${len === 1 ? 'edge' : 'edges'}`, 200, 250, { size: 17, bold: true, c: 'yellow' });
});

// ---------- 9.4 One loop, many questions
const P4 = { S: [44, 140], A: [200, 44], B: [200, 140], C: [200, 236], T: [356, 140] }, E4 = [['S', 'A', 4], ['A', 'T', 3], ['S', 'B', 6], ['B', 'T', 5], ['S', 'C', 8], ['C', 'T', 1]];
const ASK = [['shortest way', 'add', 'smallest', (a, b) => a + b, Math.min, 'length'], ['widest lorry', 'smaller', 'largest', Math.min, Math.max, 'width'], ['gentlest climb', 'larger', 'smallest', Math.max, Math.min, 'steepness'], ['number of ways', 'multiply', 'add', (a, b) => a * b, (...x) => x.reduce((p, q) => p + q, 0), 'parallel roads']];
const same = film('One loop answers many questions', [
  'Three stopovers lead from S to T. Read the numbers as lengths. Along a way you add, and among ways you take the smallest.',
  'Now read them as widths. The widest lorry that fits a way is decided by its narrowest road: take the smaller number.',
  'And among the ways you take the one with the largest result. The answer is 5, over B.',
  'Now read them as steepness. A way is as hard as its steepest road, and you want the least hard way.',
  'Or as numbers of parallel roads. Along a way you multiply the choices, and over all ways you add.',
  'So the loop stays as it is. Exchange only the rule along a way and the rule among ways.',
  'Choose the question.',
], [slide('q', 'question', 0, 3, 1, 1, (x) => ['length', 'width', 'climb', 'count'][x])], (g, at, v) => {
  const end = at(6), q = end ? v.q : at(5) ? Math.min(3, Math.floor(4 * at(5))) : at(4) ? 3 : at(3) ? 2 : at(1) ? 1 : 0, [name, along, among, f, h, unit] = ASK[q], each = [f(4, 3), f(6, 5), f(8, 1)], res = h(...each), t = end || (at(5) ? 1 : at(4) || at(3) || at(2) || at(1) || at(0)), show = at(1) && !at(2) ? 0 : t, best = each.indexOf(res);
  web(g, P4, E4, { directed: true, edge: ([a, b]) => { const i = 'ABC'.indexOf(a === 'S' ? b : a), hot = (i === best || q === 3) && show > 0.7; return { c: hot ? 'green' : 'soft', w: hot ? 4 : 2 }; }, label: (e) => ({ s: e[2], c: 'ink', size: 16 }), by: { 2: -12, 3: -12 } });
  ['A', 'B', 'C'].forEach((x, i) => { runner(g, [P4.S, P4[x], P4.T], t, { c: 'yellow' }); say(g, each[i], P4[x][0], P4[x][1] + 26, { c: 'yellow', bold: true, size: 17, o: during(t, 0.2, 0.7) }); });
  left(g, `numbers: ${unit}`, 10, 18, { c: 'soft', size: 14 }); say(g, `along: ${along}    among: ${among}`, 200, 286, { c: 'blue', size: 15 }); if (show) say(g, String(res), 356, 180, { c: 'green', bold: true, size: 20, o: during(show, 0.6, 1) });
});

// ---------- 9.5 A start outside
const P5 = { A: [130, 82], B: [220, 150], C: [350, 82], D: [130, 234], E: [340, 234] }, Q5 = [30, 160], N5 = (w) => E9.map((e) => (e[0] === 'D' && e[1] === 'B' ? ['D', 'B', w] : e)), tall = (E) => { const h = Object.fromEntries(V5.map((x) => [x, 0])); range(5).forEach(() => E.forEach(([a, b, w]) => { h[b] = Math.min(h[b], h[a] + w); })); return h; };
const outside = film('A start outside the graph', [
  'With few edges it is cheaper to run Dijkstra from every vertex than to fill a big table. But one weight is negative.',
  'Heights can remove the minus sign, and distances from one start are good heights. But from which start? Most vertices here do not reach all the others.',
  'So add a start Q outside, with an edge of weight 0 to every vertex. Now everything can be reached.',
  'No edge leads back to Q. So no new loop has appeared, and no way between old vertices has changed.',
  'The distances from Q are the heights. B gets −2, because Q can go to D for nothing and on to B for −2.',
  'Add the height at the start of an edge and subtract the one at its end. No weight is negative any more, and Dijkstra may run from everywhere.',
  'Change the edge from D to B. The heights always take care of it.',
], [slide('w', 'D to B', -7, 3, -5, 1, minus)], (g, at, v) => {
  const end = at(6), w = end ? roll(-2, v.w, end) : -2, E = N5(w), h = tall(E), neu = at(5) || end, val = ([a, b, x]) => (neu ? x + h[a] - h[b] : x), hang = { A: [0, -24], B: [0, -25], C: [26, 0], D: [0, 26], E: [0, 26] };
  if (at(2)) V5.forEach((x) => { const [a, b] = between(Q5, P5[x], 15), P = x === 'C' || x === 'E' ? bend(a, b, x === 'C' ? 104 : -12) : [a, b]; g.line(P, { c: 'blue', w: 1.6, dash: true, upto: at(2), o: neu ? 0.25 : 0.8 }); });
  web(g, P5, E, { directed: true, edge: (e) => ({ c: val(e) < 0 ? 'red' : neu ? 'green' : 'soft', w: val(e) < 0 ? 4 : 2 }), label: (e) => ({ s: minus(val(e)), c: val(e) < 0 ? 'red' : neu ? 'green' : 'ink', size: 15, bold: !!neu }), by: { 0: 11, 3: 12, 4: 11, 6: -12 }, at: { 2: 0.3, 3: 0.72 }, vertex: (x) => ({ c: at(1) && !at(2) && x === V5[Math.min(4, Math.floor(5 * at(1)))] ? 'yellow' : 'soft' }) });
  if (at(1) && !at(2)) { const k = Math.min(4, Math.floor(5 * at(1))), x = V5[k], miss = LOG[5][k].filter((d) => d === Infinity).length; g.dot(P5[x], { r: 14 + 12 * ((5 * at(1)) % 1), ring: true, c: 'yellow', w: 2 }); say(g, x === 'A' ? 'A reaches all, by luck' : `${x} misses ${miss}`, 230, 286, { c: 'yellow', size: 15 }); }
  if (at(2)) { node(g, 'Q', Q5, { c: 'blue', o: at(2) }); if (at(3) && !at(4)) { g.dot(Q5, { r: 14 + 10 * at(3), ring: true, c: 'green', w: 2 }); say(g, 'no edge leads to Q', 230, 286, { c: 'green', size: 15, o: at(3) }); } }
  if (at(4) || end) V5.forEach((x) => say(g, minus(h[x]), P5[x][0] + hang[x][0], P5[x][1] + hang[x][1], { c: 'blue', bold: true, size: 17, o: at(4) })); if (at(4) && !at(5)) runner(g, [Q5, P5.D, P5.B], at(4), { c: 'yellow' }); if (at(5) && !end) runner(g, [P5.D, P5.B], at(5), { c: 'ink' });
  if (!at(1)) runner(g, [P5.D, P5.B], at(0), { c: 'red' }); if (neu) say(g, end ? `smallest new weight: ${minus(Math.min(...E.map(val)))}` : 'new weights', 230, 286, { c: 'green', size: 15 });
});

// ---------- 9.6 One new road
const V6 = ['A', 'B', 'C', 'D', 'E', 'F'], P6 = { A: [30, 60], B: [104, 28], C: [170, 92], D: [150, 180], E: [70, 226], F: [24, 146] }, E6 = [['A', 'B', 4], ['B', 'C', 5], ['C', 'D', 3], ['D', 'E', 4], ['E', 'F', 5], ['A', 'F', 3]], two = (E) => E.flatMap(([a, b, w]) => [[a, b, w], [b, a, w]]), OLD = doors(V6, two(E6)).at(-1);
const newroad = film('One new road', [
  'All distances are known. Then a new road opens from A to D, 2 long. Must the whole table be worked out again?',
  'Think about a pair that gains, say F to C. Its new way must use the new road, otherwise it would have been known before.',
  'So it goes to one end of the road, over it, and on from the other end. Both outer pieces are in the old table.',
  'F to A is 3, the road is 2, D to C is 3. Together 8, less than the old 12.',
  'So each pair needs only two sums, one for each direction. Not n times n times n steps, but n times n.',
  'If a road becomes longer, this trick fails. The old table does not know the second best way.',
  'Change the length of the new road. How many cells change?',
], [slide('w', 'A to D', 1, 12, 6)], (g, at, v) => {
  const end = at(6), w = end ? roll(2, v.w, end) : 2, N = OLD.map((r, i) => r.map((x, j) => Math.min(x, OLD[i][0] + w + OLD[3][j], OLD[i][3] + w + OLD[0][j]))), all = at(4) || end, less = N.flatMap((r, i) => r.filter((x, j) => x < OLD[i][j])).length;
  link(g, P6.A, P6.D, { c: 'yellow', w: 4, upto: at(0) }); beside(g, w, P6.A, P6.D, { c: 'yellow', size: 17, bold: true, by: -13, at: 0.5, o: at(0) });
  web(g, P6, E6, { vertex: (x) => ({ c: x === 'A' || x === 'D' ? 'yellow' : 'soft' }), label: (e) => ({ s: e[2], c: 'ink', size: 15 }), edge: ([a, b]) => { const hot = at(1) && !at(4) && ['AF', 'CD'].includes(a + b); return { c: hot ? 'green' : at(5) && !end && a + b === 'CD' ? 'red' : 'soft', w: hot ? 4 : 2 }; }, by: { 0: -11, 1: -11, 2: -12, 3: -12, 4: -12, 5: 12 } });
  grid(g, V6, OLD, 226, 34, 28, (i, j) => { const gain = N[i][j] < OLD[i][j], shown = all ? (end || (i * 6 + j) / 36 < at(4)) : at(3) && i === 5 && j === 2, use = (at(2) && !at(4)) && ((i === 5 && j === 0) || (i === 3 && j === 2)), hot = i === 5 && j === 2 && at(1) && !at(4); return { v: shown && gain ? N[i][j] : OLD[i][j], c: hot ? 'yellow' : use ? 'green' : shown && gain ? 'yellow' : 'soft', fill: hot || use || (shown && gain) ? 0.45 : 0.1 }; });
  if (at(1) && !at(4)) runner(g, ['F', 'A', 'D', 'C'].map((x) => P6[x]), at(3) || at(2) || at(1), { c: 'ink' }); if (at(3) && !at(4)) say(g, '3 + 2 + 3 = 8', 308, 230, { c: 'yellow', size: 17, o: at(3) }); if (all && (!at(5) || end)) say(g, `${end ? less : N.flatMap((r, i) => r.filter((x, j) => x < OLD[i][j] && (i * 6 + j) / 36 < at(4))).length} cells changed`, 308, 230, { c: 'yellow', size: 16, bold: true });
  if (at(5) && !end) { say(g, 'C to D longer?', 308, 226, { c: 'red', size: 15, o: at(5) }); say(g, 'the detour was never stored', 296, 250, { c: 'red', o: at(5) }); g.dot(mix(P6.C, P6.D, 0.5), { r: 8 + 12 * at(5), ring: true, c: 'red', w: 2 }); }
});

export default { '9.1': inplace, '9.2': diagonal, '9.3': doubling, '9.4': same, '9.5': outside, '9.6': newroad };
