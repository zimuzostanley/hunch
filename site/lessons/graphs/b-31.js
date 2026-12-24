// Chapter 31: the graph Laplacian.
import { blob, box, dp, during, lesson, mid, mix, net, now, plate, say, slide, step, sum, tint, total, upto, wire } from './b-lib.js';

const minus = (x) => String(x).replace('-', '−');
/** A table of numbers with names; look(i, j) gives { c, o, bold, s }. */
const table = (g, M, [x, y], w, look, names) => M.forEach((row, i) => { if (names) { mid(g, names[i], x - w, y + i * w, { size: 13, c: 'blue' }); mid(g, names[i], x + i * w, y - w, { size: 13, c: 'blue' }); } row.forEach((v, j) => { const k = look?.(i, j) ?? {}; mid(g, k.s ?? minus(v), x + j * w, y + i * w, { size: 15, c: 'ink', ...k }); }); });
const P5 = { A: [50, 70], B: [50, 190], C: [140, 190], D: [140, 70], E: [180, 130] }, E5 = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['A', 'D'], ['C', 'E']], N5 = 'ABCDE';

// ---------- 31.1 Stamps
const stamp = lesson('Each edge leaves a stamp', [
  'Take one edge, from A to B. It cares about the difference of its ends. Squared, that is a² − 2ab + b². Written as a table: 1 and 1 on the diagonal, −1 and −1 beside it.',
  'Every edge leaves such a stamp in the big table, at the places of its two ends. Add them all up.',
  'On the diagonal the ones pile up: there stands the number of edges at each vertex. Elsewhere a −1 for each edge.',
  'In each stamp every row adds up to 0. So every row of the sum does. That is why equal values everywhere give nothing.',
  'And whatever values you take, the table measures a sum of squares, one for each edge. That is never below 0.',
  'Multiply the table by itself. Row A meets row C: only common neighbours give something, (−1) × (−1). There are two, B and D.',
  'Give E a value, with 0 at all others. Only one edge feels it.',
], [slide('e', 'value at E', -4, 4, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k), n = k === 0 ? 1 : k === 1 ? 1 + Math.floor(t * 4.01) : 5, M = upto(5).map((i) => upto(5).map((j) => sum(E5.slice(0, n).map(([a, b]) => { const p = N5.indexOf(a), q = N5.indexOf(b); return i === j ? +(i === p || i === q) : (i === p && j === q) || (i === q && j === p) ? -1 : 0; })))), last = E5[n - 1].map((x) => N5.indexOf(x));
  net(g, P5, E5, { edge: (i) => ({ c: k < 2 ? (i === n - 1 ? 'yellow' : i < n ? 'green' : 'soft') : k === 5 ? (i < 4 ? 'yellow' : 'soft') : k === 6 && i === 4 ? 'yellow' : 'soft', w: k < 2 && i === n - 1 ? 4 : k === 5 && i < 4 ? 4 * t : 2, o: k < 2 && i >= n ? 0.3 : 1 }), node: (x) => ({ c: k === 5 ? ('AC'.includes(x) ? 'yellow' : 'BD'.includes(x) ? 'green' : 'soft') : k === 6 && x === 'E' ? 'yellow' : 'blue' }) });
  table(g, M, [240, 70], 32, (i, j) => { const on = k < 2 && last.includes(i) && last.includes(j); return { c: k === 2 && i === j ? tint('ink', 'yellow', t) : on ? 'yellow' : k === 3 ? tint('ink', 'green', step(t, i, 5)) : k === 5 ? (i === 0 || i === 2 ? (j === 1 || j === 3 ? 'green' : 'yellow') : 'soft') : M[i][j] ? 'ink' : 'soft', bold: (k === 2 && i === j) || on, o: k === 0 ? t : 1 }; }, N5);
  if (k === 3) upto(5).forEach((i) => mid(g, '0', 390, 70 + i * 32, { size: 14, c: 'green', bold: true, o: step(t, i, 5) }));
  const tail = ['one stamp', `${n} of 5 stamps`, 'the diagonal counts edges', 'each row adds up to 0', 'sum of (x(u) − x(v))²', 'row A times row C = 2', `(${minus(v.e)} − 0)² = ${v.e * v.e}`][k]; say(g, tail, { o: k === 1 || k === 6 ? 1 : t }); if (k === 6) { mid(g, minus(v.e), 180, 100, { size: 17, bold: true, c: 'yellow', o: t }); 'ABCD'.split('').forEach((x) => mid(g, '0', P5[x][0], P5[x][1] + (P5[x][1] > 100 ? 27 : -27), { size: 14, c: 'soft' })); }
});

// ---------- 31.2 The zero space
const SIX = { A: [50, 80], B: [50, 190], C: [130, 135], D: [240, 80], E: [240, 190], F: [330, 135] }, SE = [['A', 'B'], ['B', 'C'], ['A', 'C'], ['C', 'D'], ['D', 'E'], ['E', 'F'], ['D', 'F']], CUTS = [[], [3], [3, 2, 1], [3, 2, 1, 4, 5], [3, 2, 1, 4, 5, 6], [3, 2, 1, 4, 5, 6, 0]], SHADE = ['yellow', 'green', 'pink', 'blue', 'red', 'ink'];
const parts = (E) => { const c = Object.fromEntries('ABCDEF'.split('').map((x, i) => [x, i])); E.forEach(([a, b]) => { const p = c[a], q = c[b]; Object.keys(c).forEach((x) => { if (c[x] === q) c[x] = p; }); }); const ids = [...new Set(Object.values(c))]; return [Object.fromEntries(Object.entries(c).map(([x, i]) => [x, ids.indexOf(i)])), ids.length]; };
const zero = lesson('Counting pieces with algebra', [
  'When does Lx = 0 hold? Then x times Lx is 0 as well. That is a sum of squares, one for each edge.',
  'A sum of squares is 0 only if each square is. So the two ends of each edge have the same value.',
  'Start at A with any value, say 5. It must go on along the edges, step by step. In the end the whole graph has it.',
  'So for a connected graph there is just one free choice. Cut the middle edge, and there are two: one value for each piece.',
  'That is all of it: one free number for each piece. A matrix with 6 rows and 2 free choices has rank 6 − 2 = 4.',
  'One thing more: can Lx = b be solved for every b? No. All columns add up to 0, so the entries of b must, too, on each piece.',
  'Take edges away. Pieces and rank always make 6.',
], [slide('n', 'edges removed', 0, 5, 1, 1, (i) => String(CUTS[i].length))], (g, at, v) => {
  const k = now(at, 7), t = at(k), gone = k === 6 ? CUTS[v.n] : k >= 3 ? [3] : [], E = SE.filter((_, i) => !gone.includes(i)), [part, n] = parts(E), reach = ['A', 'BC', 'D', 'EF'], lit = (x) => k > 2 ? 1 : k === 2 ? (reach.findIndex((s) => s.includes(x)) <= t * 3.99 ? 1 : 0) : 0;
  net(g, SIX, SE, { edge: (i) => ({ c: k === 1 ? tint('soft', 'yellow', step(t, i, 7)) : 'soft', w: k === 1 ? 2 + 2 * step(t, i, 7) : 2.5, o: gone.includes(i) ? (k === 3 ? 1 - t : 0) : 1, dash: gone.includes(i) }), node: (x) => ({ c: k === 0 ? 'blue' : lit(x) ? SHADE[part[x]] : 'blue' }) });
  if (k === 1) SE.forEach(([a, b], i) => plate(g, '0', (SIX[a][0] + SIX[b][0]) / 2, (SIX[a][1] + SIX[b][1]) / 2, { size: 14, c: 'yellow', o: step(t, i, 7) }));
  if (k === 2 || k === 3) Object.entries(SIX).forEach(([x, p]) => { if (lit(x)) mid(g, k === 3 && part[x] ? '−2' : '5', p[0], p[1] + (p[1] > 150 ? 28 : -28), { size: 16, bold: true, c: SHADE[part[x]], o: k === 3 && part[x] ? t : 1 }); });
  if (k === 5) [3, -1, -2, 4, -4, 0].forEach((b, i) => { const p = SIX['ABCDEF'[i]]; mid(g, minus(b), p[0], p[1] + (p[1] > 150 ? 28 : -28), { size: 16, bold: true, c: SHADE[part['ABCDEF'[i]]], o: step(t, i, 6) }); });
  say(g, ['0 = sum of (x(u) − x(v))²', 'every difference is 0', 'one value for all', 'two free values', 'rank 6 − 2 = 4', '3 − 1 − 2 = 0 and 4 − 4 + 0 = 0', `pieces ${n}, rank ${6 - n}`][k], { o: k === 2 ? during(t, 0.7, 1) : 0.4 + 0.6 * t });
});

// ---------- 31.3 Cuts
const RING = (n, [x, y], R) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * i) / n), y - R * Math.cos((2 * Math.PI * i) / n)]), EIGHT = RING(8, [135, 140], 100), L8 = 2 - 2 * Math.cos(Math.PI / 4);
const cuts = lesson('Give a group the value 1', [
  'Give the vertices of a group the value 1, and all others 0. What does the sum of squares say now?',
  'Edges inside the group: 1 − 1 = 0. Edges outside: 0 − 0. Only edges that leave the group count, each with 1. The sum counts the cut.',
  'So the Laplacian knows every cut. Take away the mean, here 3/8, from all values. No difference changes, so the sum is still 2.',
  'Now the values add up to 0, and their squares to 3 × 5 ÷ 8. For such vectors, the sum over the edges is at least λ times the squares. λ is the second smallest eigenvalue.',
  'So one number bounds all cuts at once: at least λ × s × (8 − s) ÷ 8 edges leave any s vertices. In this ring λ is 0.59.',
  'Choose the size of the group. The bound never passes the true cut, and it is best in the middle.',
], [slide('s', 'size', 1, 7, 4)], (g, at, v) => {
  const k = now(at, 6), t = at(k), s = k === 5 ? v.s : 3, inS = (i) => i < s;
  EIGHT.forEach((p, i) => { const j = (i + 1) % 8, x = inS(i) !== inS(j); wire(g, p, EIGHT[j], { r: 15, c: k > 0 && x ? 'red' : 'soft', w: k > 0 && x ? 2.5 + 2 * (k === 1 ? t : 1) : 2.5 }); });
  EIGHT.forEach((p, i) => { g.node(k === 0 && step(t, i, 8) < 0.5 ? '' : k > 2 || (k === 2 && t > 0.5) ? (inS(i) ? `${8 - s}/8` : `−${s}/8`) : inS(i) ? '1' : '0', p, { r: 16, size: 11, c: k === 0 && step(t, i, 8) < 0.5 ? 'soft' : inS(i) ? 'yellow' : 'blue' }); });
  const T = [[], [['edges that leave', 'red'], ['2', 'red']], [['sum over edges', 'red'], ['still 2', 'red']], [['squares add up to', 'ink'], ['3 × 5 ÷ 8 = 1.88', 'yellow']], [['cut at least', 'ink'], ['0.59 × 1.88 = 1.1', 'yellow'], ['true: 2', 'red']], [['bound', 'ink'], [dp((L8 * s * (8 - s)) / 8, 2), 'yellow'], ['true cut', 'ink'], ['2', 'red']]][k]; T.forEach(([x, c], i) => mid(g, x, 330, 90 + i * 30, { size: 14, c, bold: c !== 'ink', o: step(t, i, T.length) }));
  if (k === 0) say(g, 'three ones, five zeros', { o: t });
});

// ---------- 31.4 Waves
const waves = lesson('Waves on a ring', [
  'A ring with 12 vertices. At each vertex the Laplacian takes twice the own value, minus the two neighbours’ values.',
  'Put a slow wave on the ring. A neighbour is hardly different, so little is left: the same wave, but only 0.27 times as high.',
  'A wave that swings faster: neighbours differ more. Again the same wave comes out, now 2 times as high.',
  'The fastest wave alternates. Both neighbours have the opposite value: 2 + 1 + 1 = 4 times. Faster is impossible.',
  'So the waves are the vectors that keep their shape, and the factors are the eigenvalues: 0, 0.27, 1, 2, 3, 3.73, 4.',
  'If everybody is joined to everybody, there is no slow wave. Every vector with sum 0 comes out 12 times as high.',
  'Choose the number of swings. Blue is the wave, yellow what the Laplacian makes of it.',
], [slide('w', 'swings', 0, 6, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k), w = k === 6 ? v.w : [1, 1, 3, 6, 1, 1, 1][k], lam = 2 - 2 * Math.cos((2 * Math.PI * w) / 12), X = (i) => 40 + i * 29, base = 130, U = 22, val = (i) => Math.cos((2 * Math.PI * w * i) / 12);
  if (k === 4) { const V = upto(7).map((q) => 2 - 2 * Math.cos((2 * Math.PI * q) / 12)); g.line([[40, 170], [360, 170]], { c: 'soft', w: 2 }); V.forEach((x, i) => { const p = [40 + x * 80, 170]; g.circle(p, 7, { c: 'yellow', fill: 0.8, o: step(t, i, 7) }); mid(g, dp(x, 2), p[0] + (i === 0 ? 0 : i === 1 ? 6 : i === 5 ? -8 : i === 6 ? 6 : 0), i % 2 ? 200 : 144, { size: 14, c: 'yellow', o: step(t, i, 7) }); }); say(g, '7 factors for 12 waves', { o: t }); return; }
  if (k === 5) { const R = RING(12, [130, 140], 100); R.forEach((p, i) => upto(i).forEach((j) => wire(g, p, R[j], { r: 9, c: 'soft', w: 1, o: 0.5 * step(t, i, 12) }))); R.forEach((p) => g.dot(p, { r: 9, c: 'blue' })); ['11 for itself', '+ 1 for the rest', 'that add up to −1', '= 12'].forEach((s, i) => mid(g, s, 320, 90 + i * 30, { size: 15, c: i === 3 ? 'yellow' : 'ink', o: step(t, i, 4) })); return; }
  g.line([[24, base], [376, base]], { c: 'soft', w: 1.5 });
  upto(12).forEach((i) => { const o = k === 0 ? step(t, i, 12) : 1, y = base - U * val(i), z = base - U * lam * val(i), grow = k === 0 ? 0 : t; if (grow) g.rect(X(i) - 9, Math.min(base, mix(base, z, grow)), 18, Math.abs(mix(base, z, grow) - base), { c: 'yellow', fill: 0.35, w: 1.5 }); g.line([[X(i), base], [X(i), y]], { c: 'blue', w: 4, o }); g.dot([X(i), y], { r: 5, c: k === 0 && i === 3 ? 'pink' : 'blue', o }); });
  if (k === 0) { mid(g, 'twice the own value − left − right', 200, 232, { size: 15, c: 'soft', o: t }); return; } say(g, `${w === 1 ? '1 swing' : `${w} swings`}: ${dp(lam, 2)} times as high`, { o: 0.4 + 0.6 * t });
});

// ---------- 31.5 Elimination
const TRI = { A: [60, 80], B: [60, 220], C: [250, 150], v: [130, 150] };
const gone = lesson('Taking a vertex out', [
  'Three springs hold v. Their strengths are 1, 2 and 3. The vertices A, B and C are somewhere, and v goes where the energy is smallest.',
  'That is the weighted mean of A, B and C. The total strength is 6. So we know the place of v without searching.',
  'Put it in, and v is gone from the formula. What is left is a sum of squares of A, B and C again. So v can be replaced by springs between them.',
  'Two springs of strengths p and q through v become one of strength p × q ÷ 6. So 1 × 2 ÷ 6, 1 × 3 ÷ 6 and 2 × 3 ÷ 6.',
  'In the matrix this is one step of Gauss: the row of v is cleared out. The new springs are the entries that appear.',
  'So go on, vertex by vertex, till two are left with one spring. That solves the whole system. The trouble: new springs may fill the picture.',
  'Change the strength from v to C. All three new springs feel it.',
], [slide('c', 'strength to C', 1, 9, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k), c = k === 6 ? v.c : 3, W = { A: 1, B: 2, C: c }, S = 3 + c, out = k < 2 ? 0 : k === 2 ? t : 1, F = [['A', 'B'], ['A', 'C'], ['B', 'C']];
  if (k === 5) { const n = Math.min(5, Math.floor(t * 5.99)), R = Object.fromEntries('abcdefg'.split('').map((x, i) => [x, RING(7, [200, 135], 100)[i]])), have = new Set(['ab', 'bc', 'cd', 'de', 'ef', 'fg', 'ag', 'ad']), born = new Set(); 'adbce'.slice(0, n).split('').forEach((x) => { const N = [...have].filter((e) => e.includes(x)).map((e) => e.replace(x, '')); [...have].filter((e) => e.includes(x)).forEach((e) => have.delete(e)); N.forEach((p, i) => N.slice(i + 1).forEach((q) => { const e = p < q ? p + q : q + p; if (!have.has(e)) born.add(e); have.add(e); })); }); const away = 'adbce'.slice(0, n); net(g, R, [...have].map((e) => [...e]), { edge: (i, e) => ({ c: born.has(e.join('')) ? 'yellow' : 'soft', w: 3 }), node: (x) => ({ c: 'blue', o: away.includes(x) ? 0.12 : 1 }) }); say(g, n === 5 ? 'one spring is left' : `taken out: ${n}`, { o: 0.5 + 0.5 * t }); return; }
  'ABC'.split('').forEach((x) => { wire(g, TRI.v, TRI[x], { r: 16, c: 'soft', w: 1 + W[x], o: 1 - 0.9 * out }); }); F.forEach(([a, b]) => wire(g, TRI[a], TRI[b], { r: 16, c: 'yellow', w: 1 + (3 * W[a] * W[b]) / S / 1.5, o: out }));
  if (out < 1) { const lab = { A: [112, 102], B: [78, 172], C: [190, 136] }; 'ABC'.split('').forEach((x) => mid(g, String(W[x]), ...lab[x], { size: 15, bold: true, c: 'ink', o: 1 - out })); }
  if (k > 2) F.forEach(([a, b], i) => plate(g, dp((W[a] * W[b]) / S, 2), (TRI[a][0] + TRI[b][0]) / 2, (TRI[a][1] + TRI[b][1]) / 2, { size: 14, c: 'yellow', o: k === 3 ? step(t, i, 3) : 1 }));
  'ABC'.split('').forEach((x) => g.node(x, TRI[x], { r: 15, c: 'blue' })); g.node('v', [TRI.v[0] + (k === 0 ? 9 * Math.sin(t * 12) * (1 - t) : 0), TRI.v[1]], { r: 15, c: 'pink', o: 1 - 0.85 * out });
  if (k === 1) ['1 × A + 2 × B + 3 × C', 'divided by 6'].forEach((s, i) => mid(g, s, 312, 60 + i * 24, { size: 14, c: 'pink', o: step(t, i, 2) }));
  if (k === 3) ['1 × 2 ÷ 6', '1 × 3 ÷ 6', '2 × 3 ÷ 6'].forEach((s, i) => mid(g, s, 335, 95 + i * 28, { size: 15, c: 'yellow', o: step(t, i, 3) }));
  if (k === 4) { const M = [[6, -1, -2, -3], [-1, 1, 0, 0], [-2, 0, 2, 0], [-3, 0, 0, 3]], N = [[6, -1, -2, -3], [0, 0.83, -0.33, -0.5], [0, -0.33, 1.33, -1], [0, -0.5, -1, 1.5]]; const now2 = t > 0.5 ? N : M; now2.forEach((row, i) => row.forEach((x, j) => mid(g, minus(x), 282 + j * 34, 92 + i * 30, { size: 12, c: i === 0 ? 'pink' : j === 0 ? 'soft' : t > 0.5 && i !== j ? 'yellow' : 'ink', o: Math.abs(2 * t - 1) }))); return; }
  say(g, ['where will v rest?', 'v rests at the weighted mean', 'v is gone, nothing else changed', 'strength p × q ÷ total', '', '', `total ${S}`][k], { o: 0.4 + 0.6 * t });
});

// ---------- 31.6 Degrees
const HUB = [105, 130], fair = lesson('Dividing by the degree', [
  'One hub with twelve neighbours, and next to it a quiet pair. In the Laplacian the hub has 12 on the diagonal, the others 1 or 2. The hub drowns the rest.',
  'So divide: each entry by the root of the degree of its row, and by the root of the degree of its column. Now 1 stands on the whole diagonal.',
  'The sum of squares gets a new scale: a value counts per root of its degree. No vertex is louder just because it has many edges.',
  'The eigenvalues now lie between 0 and 2, for every graph. The reason is one line: (a − b)² is at most 2a² + 2b².',
  '2 itself needs a = −b on every edge. So values with opposite signs across each edge: the graph has two sides, and no odd ring.',
  'Take a ring. With even length the largest eigenvalue is 2. With odd length there is one clash, and it stays below.',
], [slide('n', 'length', 3, 12, 7)], (g, at, v) => {
  const k = now(at, 6), t = at(k);
  if (k < 3) { const R = RING(12, HUB, 85), Q = [[300, 90], [300, 180]], big = (d) => (k === 0 ? 7 + 1.6 * d * t : k === 1 ? mix(7 + 1.6 * d, 12, t) : 12); R.forEach((p) => g.line([HUB, p], { c: 'soft', w: 2 })); g.line([R[3], Q[0]], { c: 'soft', w: 2 }); g.line(Q, { c: 'soft', w: 2 }); R.forEach((p, i) => g.dot(p, { r: big(i === 3 ? 2 : 1), c: 'blue' })); g.dot(HUB, { r: big(12), c: 'red' }); g.dot(Q[0], { r: big(2), c: 'green' }); g.dot(Q[1], { r: big(1), c: 'green' }); if (k === 0) { mid(g, '12', ...HUB, { size: 16, bold: true, c: 'back', o: t }); mid(g, '2', 326, 90, { size: 14, o: t }); mid(g, '1', 326, 180, { size: 14, o: t }); } else mid(g, '1', ...HUB, { size: 14, bold: true, c: 'back', o: k === 1 ? t : 1 }); say(g, ['12 against 1', 'all diagonals 1', 'x divided by √degree'][k], { o: t }); return; }
  if (k === 3) { g.line([[60, 170], [340, 170]], { c: 'soft', w: 3 }); [0, 1, 2].forEach((x) => { g.line([[60 + x * 140, 162], [60 + x * 140, 178]], { c: 'soft', w: 2 }); mid(g, String(x), 60 + x * 140, 196, { size: 16 }); }); [0, 0.31, 0.5, 0.8, 1, 1.18, 1.5, 1.74].forEach((x, i) => g.circle([60 + 140 * x, 170], 7, { c: 'yellow', fill: 0.8, o: step(t, i, 8) })); mid(g, '(a − b)² + (a + b)² = 2a² + 2b²', 200, 100, { size: 18, c: 'green', o: t }); say(g, 'nothing beyond 2', { o: during(t, 0.6, 1) }); return; }
  const n = k === 4 ? 8 : v.n, R = RING(n, [150, 135], 100), odd = n % 2; R.forEach((p, i) => { const j = (i + 1) % n, bad = odd && i === n - 1; wire(g, p, R[j], { r: 15, c: bad ? 'red' : 'soft', w: bad ? 5 : 2.5 }); }); R.forEach((p, i) => { const s = i % 2 ? '−' : '+'; g.node(k === 4 && step(t, i, n) < 0.5 ? '' : s, p, { r: 15, c: k === 4 && step(t, i, n) < 0.5 ? 'soft' : i % 2 ? 'blue' : 'yellow', size: 16 }); }); const top = 1 - Math.cos((2 * Math.PI * Math.floor(n / 2)) / n); mid(g, 'largest', 325, 115, { size: 15, c: 'soft', o: t }); mid(g, dp(top, 3), 325, 142, { size: 20, bold: true, c: odd ? 'red' : 'green', o: t }); say(g, odd ? 'one clash: below 2' : 'two sides: exactly 2', { c: odd ? 'red' : 'green', o: t });
});

void blob; void box; void total;
export default { 31.1: stamp, 31.2: zero, 31.3: cuts, 31.4: waves, 31.5: gone, 31.6: fair };
