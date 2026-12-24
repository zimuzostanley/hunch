// Chapter 25: shortest paths between all pairs.
import { box, comma, dp, during, lesson, lg, link, mid, mix, net, now, plate, slide, step, upto, words } from './b-lib.js';

const INF = Infinity, W = (x) => (x === INF ? '∞' : dp(x, 0));
/** A table of numbers with borders. cell(i, j) returns { c, fill, o, s }. */
const grid = (g, D, x0, y0, S, cell = () => ({}), names = upto(D.length).map((i) => i + 1), o = 1) => { D.forEach((row, i) => { mid(g, names[i], x0 - S * 0.45, y0 + (i + 0.5) * S, { c: 'soft', size: 13, o }); mid(g, names[i], x0 + (i + 0.5) * S, y0 - S * 0.35, { c: 'soft', size: 13, o }); row.forEach((x, j) => { const k = cell(i, j); g.rect(x0 + j * S + 1, y0 + i * S + 1, S - 2, S - 2, { c: k.c ?? 'soft', fill: k.fill ?? 0.12, w: 1, o: o * (k.o ?? 1) }); mid(g, k.s ?? W(x), x0 + (j + 0.5) * S, y0 + (i + 0.5) * S, { size: Math.min(15, S * 0.48), c: k.t ?? 'ink', o: o * (k.o ?? 1) }); }); }); };

const LINE = [[0, 3, 9, INF, INF], [INF, 0, 4, INF, INF], [INF, INF, 0, 1, INF], [INF, INF, INF, 0, 2], [INF, INF, INF, INF, 0]];
const times = (A, B) => A.map((r) => r.map((_, j) => Math.min(...r.map((x, k) => x + B[k][j])))), L1 = LINE, L2 = times(L1, L1), L4 = times(L2, L2);
const P5 = upto(5).map((i) => [20 + i * 43, 62 + (i % 2 ? -34 : 34)]);
const doubling = lesson('Longer routes, twice as fast', [
  'Five towns and five roads. The table gives the length of each road, so it is right for routes with one road.',
  'Which routes with two roads are there from 1 to 3? Each has a last road, from some town $k$. So add row 1 to column 3, and take the least.',
  'Nothing, 3 + 4 or 9 + 0: the least is 7. Do that for every pair, and the table is right for all routes of at most 2 roads.',
  'It looks like multiplying two matrices, with least in place of plus, and plus in place of times. One such product takes $n^3$ steps.',
  ['Now a shortcut. Put the new table together with itself: two halves of at most 2 roads each make routes of up to 4.', 4],
  'So the number of roads doubles each time: 1, 2, 4, 8. No shortest route needs more than $n - 1$, so about $\\lg n$ products are enough.',
  'Choose how many products to do. For 1000 towns, how many are needed?',
], [slide('p', 'products', 0, 12, 5)], (g, at, v) => {
  const k = now(at, 7);
  if (k >= 5) { const p = k === 5 ? 3 : Math.round(mix(3, v.p, at(6))), reach = 2 ** p; if (k === 5) { upto(4).forEach((i) => { const o = step(at(5), i, 4); g.rect(40, 50 + i * 44, 2 ** i * 40 * o, 28, { c: 'yellow', fill: 0.45, w: 1.5, o }); words(g, i === 0 ? 'one road' : `up to ${2 ** i} roads`, 50 + 2 ** i * 40 * o - (i === 3 ? 130 : 0), 64 + i * 44, { size: 14, o }); }); return; }
    const n = 999, w = (Math.min(reach, 4096) ** 0.5 / 64) * 360; g.rect(20, 70, w, 40, { c: reach >= n ? 'green' : 'yellow', fill: 0.5, w: 2 }); g.line([[20 + (n ** 0.5 / 64) * 360, 55], [20 + (n ** 0.5 / 64) * 360, 125]], { c: 'pink', w: 3 }); mid(g, 'longest route: 999 roads', 214, 142, { c: 'pink' }); mid(g, `routes of up to ${comma(reach)} road${reach > 1 ? 's' : ''}`, 200, 190, { size: 18, bold: true, c: reach >= n ? 'green' : 'yellow' }); mid(g, reach >= n ? 'the table is right for 1000 towns' : 'not enough yet', 200, 222, { size: 16 }); return; }
  const M = k < 2 ? L1 : k === 4 ? (at(4) > 0.6 ? L4 : L2) : k === 2 && at(2) < 0.5 ? L1 : L2, O = { 0: at(0) };
  net(g, Object.fromEntries(P5.map((p, i) => [i + 1, p])), [[1, 2, 3], [2, 3, 4], [1, 3, 9], [3, 4, 1], [4, 5, 2]], { directed: true, edge: (i) => ({ c: (k === 1 || k === 2) && (i < 2 || i === 2) ? 'yellow' : 'soft', upto: k === 0 ? step(at(0), i, 5) : 1 }), node: () => ({ c: 'blue' }), r: 11 });
  const hot = k === 1 || k === 2; grid(g, M, 236, 36, 32, (i, j) => { const row = hot && i === 0, col = hot && j === 2, neu = M[i][j] < L1[i][j]; return { c: k === 2 && i === 0 && j === 2 ? 'green' : row && col ? 'yellow' : row ? 'blue' : col ? 'pink' : k === 4 && L4[i][j] < L2[i][j] && at(4) > 0.6 ? 'yellow' : neu ? 'green' : 'soft', fill: row || col ? 0.15 + 0.3 * (k === 1 ? at(1) : 1) : neu ? 0.4 : 0.12 }; }, undefined, O[k] ?? 1);
  if (k === 1) ['k = 1: 0 + 9 = 9', 'k = 2: 3 + 4 = 7', 'k = 3: 9 + 0 = 9'].forEach((x, i) => mid(g, x, 105, 140 + i * 28, { size: 16, c: i === 1 ? 'yellow' : 'ink', o: step(at(1), i, 3) }));
  if (k === 2) { mid(g, 'least: 7', 105, 160, { size: 18, bold: true, c: 'green', o: at(2) }); mid(g, 'right for up to 2 roads', 308, 226, { c: 'green', o: at(2) }); }
  if (k === 3) { ['times → plus', 'plus → least'].forEach((x, i) => mid(g, x, 105, 145 + i * 30, { size: 17, c: 'yellow', o: step(at(3), i, 3) })); mid(g, 'n² entries, n sums for each: n³', 200, 240, { size: 16, bold: true, o: step(at(3), 2, 3) }); }
  if (k === 4) { mid(g, 'up to 2 + up to 2', 105, 150, { size: 16, o: at(4) }); mid(g, 'right for up to 4 roads', 308, 226, { c: 'yellow', o: during(at(4), 0.6, 1) }); mid(g, '1 to 5: 3 + 4 + 1 + 2 = 10', 105, 180, { size: 14, c: 'yellow', o: during(at(4), 0.6, 1) }); }
});

const FW0 = [[0, 3, INF, 7], [8, 0, 2, INF], [5, INF, 0, 1], [2, INF, 6, 0]], layers = [FW0]; for (let k = 0; k < 4; k++) { const D = layers[k].map((x) => [...x]); for (const i of upto(4)) for (const j of upto(4)) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]); layers.push(D); }
const oneTable = lesson('One table, and k on the outside', [
  'This is the table for four towns. In pass 3 we ask every pair: is it better by way of town 3?',
  'For the pair 2 and 4 we read two numbers: from 2 to 3, and from 3 to 4. Both stand in column 3 or row 3.',
  'All 16 questions of the pass read only that cross. Everything else is only written.',
  'And the cross itself stands still. Going from 3 to 4 “by way of 3” starts with 3 to 3, which is 0. Nothing is gained.',
  'So we can write over the old numbers at once. One table is enough, in place of one for each pass.',
  'Now the order of the loops. With $k$ outside, each pass has a meaning: all pairs may now stop at 3. With $k$ inside, a pair is done before its parts are.',
  'Choose the pass, and see which numbers fall.',
], [slide('k', 'pass', 0, 4, 1)], (g, at, v) => {
  const k = now(at, 7), pass = k < 6 ? 3 : Math.round(mix(3, v.k, at(6))), before = layers[Math.max(0, pass - 1)], after = layers[pass], D = k < 2 ? layers[2] : k === 2 ? layers[2] : k < 6 ? (k === 4 && at(4) < 0.5 ? layers[2] : layers[3]) : after, c = pass - 1;
  if (k === 5) { [['for k: allow town k', 'green'], ['    for each pair (i, j)', 'soft']].forEach(([t, col], i) => words(g, t, 30, 50 + i * 26, { size: 16, c: col, o: step(at(5), 0, 3) })); mid(g, 'every pass: all pairs, one more town', 200, 112, { c: 'green', o: step(at(5), 0, 3) }); [['for each pair (i, j)', 'soft'], ['    for k: try town k', 'red']].forEach(([t, col], i) => words(g, t, 30, 160 + i * 26, { size: 16, c: col, o: step(at(5), 1, 3) })); mid(g, 'each pair once, too early for some', 200, 222, { c: 'red', o: step(at(5), 1, 3) }); mid(g, 'the pair 1 and 2 never hears of what is found later', 200, 256, { size: 13, c: 'soft', o: step(at(5), 2, 3) }); return; }
  grid(g, D, 110, 44, 46, (i, j) => { const cross = k > 0 && pass > 0 && (i === c || j === c), cur = k === 1 && i === 1 && j === 3, fell = (k === 4 || k === 6) && pass > 0 && D[i][j] < before[i][j], read = k === 1 && ((i === 1 && j === 2) || (i === 2 && j === 3)); return { c: fell ? 'green' : cur ? 'yellow' : read ? 'pink' : cross && k > 1 ? 'blue' : 'soft', fill: cur || read || fell ? 0.5 : cross && k > 1 ? 0.15 + 0.25 * (k === 2 ? at(2) : 1) : 0.12, o: k === 0 ? step(at(0), i * 4 + j, 20) : 1 }; });
  const t = ['is it better by way of 3?', '2 to 3 to 4: 2 + 1 = 3, better than 15', 'pass 3 reads only row 3 and column 3', '3 to 3 to 4: 0 + 1 = 1, as before', 'the green numbers have just been written', '', pass === 0 ? 'roads only, no stops' : `stops allowed: ${upto(pass).map((i) => i + 1).join(', ')}`][k]; mid(g, t, 200, 256, { size: 16, bold: true, c: k === 3 ? 'blue' : 'yellow', o: k < 6 ? at(k) : 1 });
});

const CP = { 1: [70, 60], 2: [190, 40], 3: [190, 140], 4: [70, 160] }, CE = [[1, 2, 3], [1, 4, 7], [2, 1, 8], [2, 3, 2], [3, 1, 5], [3, 4, 1], [4, 1, 2], [4, 3, 6]];
const PRED = (() => { const D = FW0.map((x) => [...x]), P = FW0.map((r, i) => r.map((x, j) => (i !== j && x < INF ? i : null))); for (const k of upto(4)) for (const i of upto(4)) for (const j of upto(4)) if (D[i][k] + D[k][j] < D[i][j]) { D[i][j] = D[i][k] + D[k][j]; P[i][j] = P[k][j]; } return P; })();
const crumbs = lesson('The route behind each number', [
  'The table says how far it is from 2 to 1: 5. It doesn’t say which way. So keep a second table beside it.',
  'Entry $(i, j)$ of that table is the last town before $j$ on the best route from $i$. For a single road that is $i$ itself.',
  'When town $k$ makes a route better, its last part is the best route from $k$ to $j$. So copy the entry of $(k, j)$.',
  ['To read a route from 2 to 1, stay in row 2. Before 1 comes 4, before 4 comes 3, before 3 comes 2. So 2, 3, 4, 1.', 5],
  'Each row is a tree: all best routes from one town. So all routes between all pairs fit in $n^2$ small numbers.',
  'One warning sign is on the other table. Its diagonal should stay 0. A number below 0 there means: round trips that pay, so no best route.',
  'Choose a start and an end, and follow the row back.',
], [slide('i', 'from', 1, 4, 3), slide('j', 'to', 1, 4, 2)], (g, at, v) => {
  const k = now(at, 7), i0 = k === 6 ? Math.round(v.i) - 1 : 1, j0 = k === 6 ? Math.round(v.j) - 1 : 0, way = (i, j) => (i === j || PRED[i][j] === null ? [i] : [...way(i, PRED[i][j]), j]), P = way(i0, j0), back = [...P].reverse(), t = k === 3 ? at(3) : k === 6 ? at(6) : 0, n = Math.floor(t * back.length + 1e-6), on = (e) => { const q = P.indexOf(e[1] - 1); return q > 0 && P[q - 1] === e[0] - 1 && back.indexOf(e[1] - 1) < n - 0; };
  const bend = (a, b) => { const p = CP[a], q = CP[b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [-(q[1] - p[1]) / d, (q[0] - p[0]) / d]; return [[p[0] + u[0] * 6, p[1] + u[1] * 6], [q[0] + u[0] * 6, q[1] + u[1] * 6], u]; };
  const tree = k === 4, inTree = (e) => PRED[1][e[1] - 1] === e[0] - 1 && e[1] !== 2; CE.forEach((e) => { const [a, b, u] = bend(e[0], e[1]), lit = on(e) || (k === 3 && t > 0.97 && on(e)), T = tree && inTree(e); link(g, a, b, { r: 17, c: lit ? 'yellow' : T ? 'green' : 'soft', w: lit || T ? 4 : 1.5, o: tree && !T ? 1 - 0.7 * at(4) : k === 0 ? 0.3 + 0.7 * at(0) : 1 }); const two = CE.some((f) => f[0] === e[1] && f[1] === e[0]), f = two ? 0.36 : 0.5; plate(g, e[2], mix(a[0], b[0], f) + u[0] * 6, mix(a[1], b[1], f) + u[1] * 6, { size: 12, w: 14, o: tree && !T ? 0.4 : 1 }); });
  Object.entries(CP).forEach(([x, p]) => g.node(x, p, { c: back.indexOf(x - 1) >= 0 && back.indexOf(x - 1) < n ? 'yellow' : 'blue', r: 15 }));
  if (k === 5) { const N = upto(3); grid(g, [[0, 1], [-3, 0]], 270, 40, 44, () => ({ o: during(at(5), 0, 0.3) })); g.arrow([314, 134], [314, 156], { c: 'soft', w: 2, o: during(at(5), 0.3, 0.6) }); grid(g, [[-2, -1], [-5, -4]], 270, 178, 44, (i, j) => ({ c: i === j ? 'red' : 'soft', fill: i === j ? 0.5 : 0.12, o: during(at(5), 0.5, 1) }), [1, 2], during(at(5), 0.5, 1)); void N; mid(g, 'there and back: 1 − 3 = −2', 125, 240, { c: 'red', size: 15, o: during(at(5), 0.5, 1) }); return; }
  const show = (i, j) => (k === 0 ? layers[4][i][j] : null); if (k === 0) grid(g, layers[4], 250, 56, 34, (i, j) => ({ c: i === 1 && j === 0 ? 'yellow' : 'soft', fill: i === 1 && j === 0 ? 0.1 + 0.4 * at(0) : 0.12 })); else { const first = k === 1; grid(g, PRED, 250, 56, 34, (i, j) => { const p = first ? (FW0[i][j] < INF && i !== j ? i : null) : PRED[i][j], row = (k >= 3) && i === i0, read = row && back.indexOf(j) >= 0 && back.indexOf(j) < n && j !== i0, upd = k === 2 && ((i === 1 && j === 0) || (i === 3 && j === 0)); return { s: p === null ? '–' : String(p + 1), c: read ? 'yellow' : upd ? (i === 1 ? 'green' : 'pink') : row ? 'blue' : 'soft', fill: read || upd ? 0.5 : row ? 0.25 : 0.12, o: first ? step(at(1), i * 4 + j, 18) : 1 }; }); } void show;
  const s = ['2 to 1: 5', 'roads only: before j comes i', '2 to 4 to 1: copy the entry of (4, 1)', t > 0.9 ? 'route: 2, 3, 4, 1' : 'back from 1', 'row 2: every best route from 2', '', i0 === j0 ? 'already there' : `route: ${P.map((x) => x + 1).join(', ')}, length ${W(layers[4][i0][j0])}`][k]; mid(g, s, 200, 235, { size: 16, bold: true, c: k === 4 ? 'green' : 'yellow', o: k < 6 ? at(k) : 1 });
});

const YES = [[1, 1, 0, 0, 0, 0], [0, 1, 1, 0, 0, 0], [0, 0, 1, 1, 0, 0], [0, 0, 0, 1, 0, 0], [0, 0, 0, 0, 1, 1], [1, 0, 0, 0, 0, 1]];
const closed = (n) => { const T = YES.map((r) => [...r]); for (let k = 0; k < n; k++) for (const i of upto(6)) if (T[i][k]) for (const j of upto(6)) T[i][j] = T[i][j] || T[k][j]; return T; };
const others = lesson('Same loop, other questions', [
  'The loop does two things only. It joins two parts of a route, and it chooses the better of two routes.',
  'For lengths: join with plus, choose the smaller. For the widest road, a route is as wide as its narrowest part: join with the smaller, choose the larger.',
  'If you only ask whether one can get there at all: join with “and”, choose with “or”. Then each entry is a single yes or no.',
  'Now look at a whole row. If 6 reaches 1, then 6 reaches all that 1 reaches. So put row 1 on top of row 6.',
  'A computer puts 64 yes-or-no marks together in one go. So this loop runs about 64 times faster. The growth is still $n^3$.',
  'Such a table answers: does this program depend on that one? Can this input ever get to that place?',
  'Let in the towns one by one, and watch the marks spread.',
], [slide('k', 'pass', 0, 6, 2)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 2) { const R = [['shortest', 'plus', 'the smaller', '3 + 4 = 7'], ['widest', 'the smaller', 'the larger', '3 and 4 give 3']]; ['', 'join', 'choose'].forEach((h, i) => mid(g, h, 80 + i * 120, 40, { c: 'soft', size: 15 })); R.slice(0, k + 1).forEach((r, i) => { const o = i === k ? 1 : 1, f = (q) => (i === k ? step(at(k), q, 4) : 1); mid(g, r[0], 80, 80 + i * 90, { c: 'yellow', bold: true, size: 16, o }); box(g, [200, 80 + i * 90], 104, 32, r[1], { c: 'blue', o: f(1) }); box(g, [320, 80 + i * 90], 104, 32, r[2], { c: 'green', o: f(2) }); mid(g, r[3], 200, 116 + i * 90, { c: 'soft', o: f(3) }); }); if (k === 0) { link(g, [80, 190], [200, 190], { c: 'blue', w: 4, upto: during(at(0), 0.2, 0.6) }); link(g, [200, 190], [320, 190], { c: 'blue', w: 4, upto: during(at(0), 0.4, 0.8) }); [['i', 80], ['k', 200], ['j', 320]].forEach(([s, x]) => g.node(s, [x, 190], { c: 'blue' })); const P = upto(13).map((i) => [80 + 240 * (0.07 + 0.86 * (i / 12)), 200 + 50 * Math.sin((i / 12) * Math.PI)]); g.line(P, { c: 'soft', w: 3, dash: true, upto: during(at(0), 0.6, 1) }); } return; }
  const n = k === 6 ? Math.round(mix(0, v.k, at(6))) : k === 3 || k === 4 ? 0 : k === 5 ? 6 : 0, T = closed(n), M = T.map((r) => [...r]); if (k === 3 && at(3) > 0.6) upto(6).forEach((j) => { M[5][j] = M[5][j] || M[0][j]; });
  if (k === 4) { const S = 6; upto(64).forEach((i) => { const a = i % 3 === 0 || i % 7 < 2, b = i % 5 < 2; g.rect(8 + i * S, 60, S - 1, 24, { c: 'blue', fill: a ? 0.8 : 0.1, w: 0.5 }); g.rect(8 + i * S, 110, S - 1, 24, { c: 'pink', fill: b ? 0.8 : 0.1, w: 0.5 }); g.rect(8 + i * S, 175, S - 1, 24, { c: 'green', fill: (a || b) ? 0.8 : 0.1, w: 0.5, o: at(4) }); }); mid(g, 'or', 200, 97, { c: 'soft' }); mid(g, '64 marks, one step', 200, 230, { size: 17, bold: true, c: 'yellow', o: at(4) }); return; }
  grid(g, M, 100, 36, 34, (i, j) => { const yes = M[i][j], neu = yes && !YES[i][j], hot = k === 3 && (i === 0 || i === 5) || (k === 5 && i === 5); return { s: '', c: yes ? (neu ? 'green' : 'blue') : 'soft', fill: yes ? 0.75 : 0.06, o: k === 2 ? step(at(2), i, 6) : hot || (k !== 3 && k !== 5) ? 1 : 0.35 }; });
  if (k === 3) { g.arrow([318, 53], [318, 222], { c: 'yellow', w: 3, upto: at(3) }); mid(g, 'or', 340, 138, { c: 'yellow', size: 16, o: at(3) }); }
  const s = ['', '', 'filled: there is a way', 'row 6 takes in row 1', '', '6 reaches 1, 2, 3 and 4', `pass ${n}: ${M.flat().filter(Boolean).length} pairs`][k]; mid(g, s, 200, 262, { size: 16, bold: true, c: 'yellow', o: k < 6 ? at(k) : 1 });
});

const HX = [60, 153, 247, 340], HH = [0, -3, 2, -4], HW = [2, 1, -3];
const heights = lesson('Heights that cancel', [
  'Dijkstra’s algorithm is quick, but it can’t bear lengths below 0. Could we lift all lengths a little? Adding the same to each road favours routes with few roads.',
  'Another way: give each town a height, any number. A road gets the height of its start added, and the height of its end taken off.',
  ['Follow a route. At each town in between, its height is taken off on arrival, and added again on leaving. It cancels.', 5],
  'So the new length of the whole route is the old one plus the height of the first town minus the height of the last.',
  'A second route between the same two ends moves by the same amount. So the shortest one stays the shortest.',
  'After the search, undo it: take the first height off, add the last. If we find heights that lift every road to 0 or more, we have won.',
  'Move the two inner heights. The roads change, the total doesn’t.',
], [slide('b', 'height of b', -6, 6, 4), slide('c', 'height of c', -6, 6, -3)], (g, at, v) => {
  const k = now(at, 7), h = k === 6 ? [HH[0], Math.round(mix(HH[1], v.b, at(6))), Math.round(mix(HH[2], v.c, at(6))), HH[3]] : HH, f = k === 0 ? 0 : k === 1 ? at(1) : 1, y = (i) => 95 - h[i] * 7 * f, N = ['a', 'b', 'c', 'd'], neu = HW.map((w, i) => w + h[i] - h[i + 1]);
  g.line([[30, 95], [370, 95]], { c: 'soft', w: 1, dash: true, o: f }); upto(3).forEach((i) => { link(g, [HX[i], y(i)], [HX[i + 1], y(i + 1)], { c: k >= 1 && neu[i] < 0 ? 'red' : k === 0 && HW[i] < 0 ? 'red' : 'soft', w: 3, upto: k === 0 ? step(at(0), i, 3) : 1 }); }); N.forEach((x, i) => { g.node(x, [HX[i], y(i)], { c: 'blue' }); if (f > 0) plate(g, dp(h[i], 0), HX[i], y(i) - 27, { size: 15, c: 'yellow', o: f, w: 24 }); });
  if (k === 4) { const P = upto(17).map((i) => [mix(HX[0], HX[3], 0.045 + 0.91 * (i / 16)), mix(y(0), y(3), i / 16) + 45 * Math.sin((i / 16) * Math.PI)]); g.line(P, { c: 'pink', w: 3, upto: at(4) }); }
  upto(3).forEach((i) => { const x = (HX[i] + HX[i + 1]) / 2; mid(g, `was ${dp(HW[i], 0)}`, x, 172, { c: HW[i] < 0 ? 'red' : 'soft', size: 15 }); if (k >= 1) mid(g, k === 1 || k === 2 ? `${dp(HW[i], 0)} ${h[i] < 0 ? '−' : '+'} ${Math.abs(h[i])} ${h[i + 1] < 0 ? '+' : '−'} ${Math.abs(h[i + 1])}` : `now ${dp(neu[i], 0)}`, x, 198, { c: 'yellow', size: 15, o: k === 1 ? step(at(1), i, 3) : 1 }); });
  if (k === 2) [1, 2].forEach((i) => g.ring?.([HX[i], y(i)], { r: 20, c: 'green', o: at(2) })); if (k === 2) { mid(g, 'b: + 3, then − 3', 120, 232, { c: 'green', size: 15, o: during(at(2), 0, 0.5) }); mid(g, 'c: − 2, then + 2', 280, 232, { c: 'green', size: 15, o: during(at(2), 0.5, 1) }); }
  const s = [`old length: 2 + 1 − 3 = 0`, '', '', 'new length: 0 + 0 + 4 = 4', 'old lengths 0 and 5, new lengths 4 and 9', 'old length = 4 − 0 − 4 = 0', `${neu.map((x, i) => (i ? (x < 0 ? `− ${-x}` : `+ ${x}`) : dp(x, 0))).join(' ')} = 4`][k]; if (s) mid(g, s, 200, 236, { size: 17, bold: true, c: k === 0 ? 'soft' : 'yellow', o: k < 6 ? at(k) : 1 }); if (k === 6) mid(g, neu.some((x) => x < 0) ? 'some road is still below 0' : 'every road is 0 or more', 200, 266, { size: 15, c: neu.some((x) => x < 0) ? 'red' : 'green' });
});

const JP = { s: [60, 110], 1: [190, 45], 2: [190, 180], 3: [330, 110] }, JH = { 1: 0, 2: 0, 3: -4 };
const johnson = lesson('Where the heights come from', [
  'We need heights so that for every road from $u$ to $v$: old length + height of $u$ − height of $v$ is 0 or more.',
  'Written another way: the height of $v$ is at most the height of $u$ plus the road. Distances from one starting point always obey that.',
  'So make a starting point: a new town $s$ with a road of length 0 to every town. Nothing leads back to $s$, so no old route changes.',
  'One run of Bellman-Ford from $s$ gives the distances 0, 0 and −4. These are the heights. If there is a loop below 0, this run finds it.',
  'Lift the roads: $2 + 0 - 0 = 2$, $-4 + 0 + 4 = 0$ and $5 - 4 - 0 = 1$. Nothing is below 0 any more.',
  'Now Dijkstra’s algorithm runs from each town in turn. This is Johnson’s method: one slow search, then $n$ quick ones, $n m \\lg n$ in all.',
  'When is that better than the triple loop with $n^3$ steps? For 1000 towns, change the number of roads.',
], [slide('m', 'roads per town', 1, 200, 20)], (g, at, v) => {
  const k = now(at, 7); if (k === 6) { const m = mix(5, v.m, at(6)), a = 1e9, b = 1e6 * m * lg(1000), f = 330 / 2.1e9; words(g, 'triple loop: 1,000,000,000 steps', 30, 56, { c: 'blue', size: 15 }); g.rect(30, 70, a * f, 34, { c: 'blue', fill: 0.45, w: 1.5 }); words(g, `Johnson: ${comma(+b.toPrecision(3))} steps`, 30, 146, { c: 'pink', size: 15 }); g.rect(30, 160, b * f, 34, { c: 'pink', fill: 0.45, w: 1.5 }); mid(g, b < a ? 'few roads: many searches win' : 'many roads: the triple loop wins', 200, 240, { size: 17, bold: true, c: 'yellow' }); return; }
  const seen = k >= 2, E = [[2, 1, 2], [1, 3, -4], [3, 2, 5]], lifted = k >= 4, S = [['s', 1, 0], ['s', 2, 0], ['s', 3, 0]], show = k === 2 ? at(2) : seen ? 1 : 0;
  const curve = seen ? [...E, ...S] : E; net(g, seen ? JP : { 1: JP[1], 2: JP[2], 3: JP[3] }, curve, { directed: true, edge: (i, e) => (e[0] === 's' ? { c: 'green', dash: true, o: show * (k >= 5 ? 0.25 : 1), at: 0.3 } : { c: lifted ? 'yellow' : e[2] < 0 ? 'red' : 'soft', w: lifted ? 4 : 2.5, label: lifted && (k > 4 || at(4) > 0.5) ? dp(e[2] + JH[e[0]] - JH[e[1]], 0) : dp(e[2], 0), upto: k === 0 ? step(at(0), i, 3) : 1, ...(e[0] === 2 ? { at: 0.7 } : {}) }), node: (x) => ({ c: x === 's' ? 'green' : k === 5 && Math.floor(at(5) * 2.99) === x - 1 ? 'yellow' : 'blue', o: x === 's' ? show * (k >= 5 ? 0.25 : 1) : 1, tag: k >= 3 && x !== 's' && (k > 3 || at(3) > (x - 1) / 3) ? dp(JH[x], 0) : '', tagc: 'green', off: x === '3' ? [26, 0] : x === '1' ? [26, -6] : [26, 6] }) });
  const s = ['w(u, v) + h(u) − h(v) ≥ 0', 'h(v) ≤ h(u) + w(u, v)', 's reaches every town, and no town reaches s', 'green: the heights', 'lifted: 2, 0 and 1', 'now each search may be quick'][k]; mid(g, s, 200, 240, { size: 17, bold: true, c: k === 3 || k === 2 ? 'green' : 'yellow', o: at(k) });
});
void box;
export default { 25.1: doubling, 25.2: oneTable, 25.3: crumbs, 25.4: others, 25.5: heights, 25.6: johnson };
