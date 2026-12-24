// Chapter 32: spectral graph theory.
import { blob, dp, during, lesson, mid, mix, net, now, say, slide, step, sum, tint, upto, wire } from './b-lib.js';

const minus = (x) => String(x).replace('-', '−'), RING = (n, [x, y], R) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * i) / n), y - R * Math.cos((2 * Math.PI * i) / n)]);
/** Eigenvalues and vectors of a symmetric matrix by rotations, smallest first. */
const eigen = (A) => { const n = A.length, M = A.map((r) => [...r]), V = upto(n).map((i) => upto(n).map((j) => +(i === j))); for (let s = 0; s < 30; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(M[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]), c = Math.cos(t), z = Math.sin(t); for (let k = 0; k < n; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - z * b; M[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - z * b; M[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } return upto(n).map((i) => ({ w: M[i][i], v: V.map((r) => r[i]) })).sort((a, b) => a.w - b.w); };
const lap = (n, E) => { const M = upto(n).map(() => Array(n).fill(0)); E.forEach(([a, b, w = 1]) => { M[a][a] += w; M[b][b] += w; M[a][b] -= w; M[b][a] -= w; }); return M; };
const numline = (g, y, lo, hi, marks, [L, R] = [50, 350]) => { const X = (x) => L + ((x - lo) / (hi - lo)) * (R - L); g.line([[L - 10, y], [R + 10, y]], { c: 'soft', w: 2 }); marks.forEach((m) => { g.line([[X(m), y - 5], [X(m), y + 5]], { c: 'soft', w: 2 }); mid(g, minus(m), X(m), y + 18, { size: 13, c: 'soft' }); }); return X; };

// ---------- 32.1 Symmetry
const TT = { A: [50, 70], B: [50, 190], C: [135, 130], D: [265, 130], E: [350, 70], F: [350, 190] }, TE = [['A', 'B'], ['A', 'C'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['D', 'F'], ['E', 'F']];
const symmetry = lesson('Six equations become two', [
  'Two triangles and one bridge. We look for the slowest wave: values that change as little as possible along the edges, and add up to 0.',
  'Fold the picture in the middle: left and right are the same. So try values that change their sign when folded.',
  'A and B are the same as well. That leaves two unknowns: b at A and B, and a at C. On the right −a and −b.',
  'At A the Laplacian says: 2b − b − a. It has to be λb. At C: 3a − 2b + a. That has to be λa.',
  'Six equations have become two. They fit only if λ² − 5λ + 2 = 0, so λ is 0.44 or 4.56.',
  'The small one is the slow wave. Nearly flat in each triangle, and most of the change sits at the bridge. That is where to cut.',
  'Make the bridge stronger. The wave gets steeper inside, and λ rises towards 1.',
], [slide('w', 'bridge', 1, 9, 1)], (g, at, v) => {
  const k = now(at, 7), t = at(k), w = k === 6 ? v.w : 1, S = 3 + 2 * w, lam = (S - Math.sqrt(S * S - 8 * w)) / 2, b = 1, a = 1 - lam, val = { A: b, B: b, C: a, D: -a, E: -b, F: -b }, rise = k === 5 ? t : k === 6 ? 1 : 0;
  const P = Object.fromEntries(Object.entries(TT).map(([n, [x, y]]) => [n, [x, y]])), sides = k === 1 ? t : 1, name = (n) => (k === 2 || k === 3 ? { A: 'b', B: 'b', C: 'a', D: '−a', E: '−b', F: '−b' }[n] : k === 4 ? n : k > 4 ? minus(dp(val[n] * rise, 2)) : n);
  if (k === 1) { g.line([[200, 40], [200, 225]], { c: 'pink', w: 2, dash: true, o: t }); g.arrow([125 - 20, 235], [295, 235], { c: 'pink', w: 2, o: t }); g.arrow([295, 235], [105, 235], { c: 'pink', w: 2, o: t }); }
  net(g, P, TE, { r: 19, size: 13, edge: (i) => ({ c: i === 3 ? (k > 4 ? 'red' : 'soft') : 'soft', w: i === 3 ? 2 + (k === 6 ? w * 0.9 : 0) + (k === 5 ? 2 * t : 0) : 2.5 }), node: (n) => ({ name: name(n), c: k === 0 ? 'blue' : tint('blue', 'ABC'.includes(n) ? (n === 'C' && k > 1 ? 'green' : 'yellow') : n === 'D' && k > 1 ? 'red' : 'pink', k === 1 ? sides : k === 2 ? 1 : 1) }) });
  if (k === 3) { mid(g, 'at A:  2b − b − a = λb', 200, 232, { size: 16, c: 'yellow', o: step(t, 0, 2) }); mid(g, 'at C:  3a − 2b + a = λa', 200, 260, { size: 16, c: 'green', o: step(t, 1, 2) }); return; }
  if (k === 4) { mid(g, '(1 − λ)(4 − λ) = 2', 200, 235, { size: 17, o: step(t, 0, 2) }); mid(g, 'λ = 0.44 or λ = 4.56', 200, 264, { size: 17, bold: true, c: 'yellow', o: step(t, 1, 2) }); return; }
  say(g, ['which wave is slowest?', 'fold: the sign changes', 'two unknowns', '', '', 'λ = 0.44: slow', `λ = ${dp(lam, 2)}`][k], { o: 0.3 + 0.7 * t });
});

// ---------- 32.2 The top
const CUBE = { a: [70, 60], b: [250, 60], c: [250, 220], d: [70, 220], e: [120, 105], f: [200, 105], g: [200, 175], h: [120, 175] }, QE = 'ab bc cd ad ef fg gh eh ae bf cg dh'.split(' ').map((x) => [...x]), ODD = 'acfh';
const topL = lesson('The fastest wave', [
  'Now the other end of the spectrum. Which values change as much as possible along the edges?',
  'The best is a change of sign on every edge. Try it: + here, so − at all neighbours, and so on. If it works out everywhere, the graph has two sides.',
  'In the normalised Laplacian this wave has the eigenvalue 2, and no wave has more. So in a connected graph, 2 in the spectrum means: two sides.',
  'There is more. Take any wave and flip its signs on one side. A slow wave becomes a fast one, with 2 − μ in place of μ.',
  'So with two sides the spectrum is its own mirror image, around 1.',
  'Now add one edge within a side. The signs clash there, and the largest eigenvalue slips below 2.',
  'Choose how strong that edge is. One clash is enough: the top stays below 2.',
], [slide('w', 'strength', 0, 6, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k), names = 'abcdefgh', extra = k === 5 ? t : k === 6 ? v.w : 0, E = [...QE.map(([a, b]) => [names.indexOf(a), names.indexOf(b), 1]), [names.indexOf('e'), names.indexOf('g'), extra]], M = lap(8, E), N = M.map((r, i) => r.map((x, j) => x / Math.sqrt(M[i][i] * M[j][j]))), all = eigen(N).map((e) => e.w);
  if (k === 3 || k === 4) { const X = numline(g, 170, 0, 2, [0, 1, 2]), mu = [0, 2 / 3, 4 / 3, 2]; [0, 2 / 3].forEach((m, i) => { const o = k === 3 ? step(t, i, 2) : 1; g.dot([X(m), 170], { r: 9, c: 'blue' }); g.circle([(X(m) + X(2 - m)) / 2, 170], (X(2 - m) - X(m)) / 2, { from: 180, to: 180 + 180 * o, c: 'pink', w: 2, o: o > 0 ? 1 : 0 }); g.dot([X(2 - m), 170], { r: 9, c: 'yellow', o: during(o, 0.6, 1) }); }); if (k === 4) { g.line([[X(1), 40], [X(1), 164]], { c: 'green', w: 2, dash: true, o: t }); mu.forEach((m, i) => mid(g, ['once', '3 times', '3 times', 'once'][i], X(m), 210, { size: 13, c: i < 2 ? 'blue' : 'yellow', o: t })); } say(g, k === 3 ? 'μ goes to 2 − μ' : 'mirror image around 1', { o: t }); return; }
  const lit = k === 0 ? 0 : k === 1 ? t : 1, order = 'abdecfhg';
  net(g, CUBE, QE, { r: 16, size: 18, edge: () => ({ c: 'soft', w: 2.5 }), node: (n) => { const o = k === 1 ? step(lit, order.indexOf(n), 8) : lit; return { name: o > 0.5 ? (ODD.includes(n) ? '+' : '−') : '', c: o > 0.5 ? (ODD.includes(n) ? 'yellow' : 'blue') : 'soft' }; } });
  if (k >= 5) wire(g, CUBE.e, CUBE.g, { r: 16, c: 'red', w: 1 + (k === 5 ? 2 * t : 0.6 * v.w), o: extra ? 1 : 0 });
  if (k === 0) { say(g, 'large differences everywhere?', { o: t }); return; } mid(g, k === 1 ? '' : 'largest', 330, 115, { size: 15, c: 'soft' }); if (k > 1) mid(g, dp(all.at(-1), 3), 330, 145, { size: 21, bold: true, c: all.at(-1) > 1.9999 ? 'green' : 'red', o: k === 2 ? t : 1 }); if (k === 1) say(g, 'the signs fit on all 12 edges', { c: 'green', o: during(t, 0.8, 1) }); else if (k === 2) say(g, 'two sides: 2', { c: 'green', o: t }); else say(g, extra ? 'one clash' : 'no clash', { c: extra ? 'red' : 'green', o: k === 6 ? 0.5 + 0.5 * t : t });
});

// ---------- 32.3 The easy half
const easyL = lesson('A thin cut makes a slow wave', [
  'A graph with a bottleneck: two groups and one edge between them. The degrees add up to 7 on the left and to 13 on the right.',
  'We are looking for a wave that is nearly for free. Make it flat on each side. Then only the edge in the middle costs something.',
  'It has to balance, counted by degree. So 1/7 on the left and −1/13 on the right: 7 × 1/7 − 13 × 1/13 = 0.',
  'The cost: one edge with the jump 1/7 + 1/13, squared. The size of the wave: 7 × 1/7² + 13 × 1/13² = 1/7 + 1/13.',
  'Cost divided by size is 1/7 + 1/13. The slowest wave can only be better. So μ is at most that, and at most 2/7.',
  '1/7 is the conductance of the cut. So half of μ is a floor for every cut. If you find one near the floor, you know that it’s good.',
  'Choose the number of edges across. The floor always stays under the cut.',
], [slide('c', 'edges across', 1, 3, 1)], (g, at, v) => {
  const k = now(at, 7), t = at(k), LP = [[45, 80], [45, 190], [115, 135]], RP = [[245, 75], [245, 195], [330, 60], [355, 135], [330, 210]], P = [...LP, ...RP], E0 = [[0, 1], [0, 2], [1, 2], [3, 4], [3, 5], [4, 7], [5, 6], [6, 7], [3, 6]], X = [[2, 3], [0, 5], [1, 4]].slice(0, k === 6 ? v.c : 1), E = [...E0, ...X], d = upto(8).map((i) => E.filter((e) => e.includes(i)).length), a = d[0] + d[1] + d[2], b = sum(d) - a, c = X.length, M = lap(8, E), mu = eigen(M.map((r, i) => r.map((x, j) => x / Math.sqrt(d[i] * d[j]))))[1].w;
  E.forEach(([p, q], i) => { if (p === 0 && q === 5) { g.line([[45, 80], [130, 34], [330, 60]], { c: 'red', w: 4 }); return; } wire(g, P[p], P[q], { r: 17, c: i >= E0.length ? (k ? 'red' : 'soft') : 'soft', w: i >= E0.length && k ? 2 + 2 * (k === 1 ? t : 1) : 2.5 }); });
  P.forEach((p, i) => g.node(k === 0 ? (step(t, i, 8) > 0.5 ? String(d[i]) : '') : k === 6 ? String(d[i]) : k >= 2 ? (i < 3 ? '1/7' : '−1/13') : '', p, { r: 21, size: i > 2 && k > 1 && k < 6 ? 11 : 13, c: k === 0 ? 'blue' : tint('blue', i < 3 ? 'yellow' : 'green', k === 1 ? t : 1) }));
  const T = ['7 against 13', 'flat, jump, flat', '1 − 1 = 0', '(1/7 + 1/13)² ÷ (1/7 + 1/13)', 'μ ≤ 1/7 + 1/13 = 0.22', `true μ = ${dp(mu, 3)}, floor ${dp(mu / 2, 3)}, cut 0.143`, `cut ${dp(c / Math.min(a, b), 3)}, floor ${dp(mu / 2, 3)}`]; say(g, T[k], { o: k === 6 ? 0.5 + 0.5 * t : t });
});

// ---------- 32.4 Random threshold
const LINE = [[0, 'A'], [0, 'B'], [0.35, 'C'], [0.55, 'D'], [0.9, 'E'], [1, 'F']], LE = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [4, 5], [1, 3]], hv = LINE.map((x) => x[0]), ld = hv.map((_, i) => LE.filter((e) => e.includes(i)).length), SPOT = [[45, 60], [45, 180], [130, 120], [215, 180], [300, 60], [355, 150]];
const sweepL = lesson('Let chance choose the cut', [
  'The other way round: from a slow wave we want a thin cut. Every vertex has its height in the wave. Shift and scale it so that it runs from 0 to 1.',
  'Draw a random line at a height t. All vertices with h² above t form the set S. Which set will it be?',
  'An edge is cut if the line falls between its ends. The chance is the difference of the squares. In a slow wave these are small.',
  'A vertex is in S with chance h². So we can work out both means: how many edges are cut, and what the degrees in S add up to.',
  'If the quotient were worse than the quotient of the means for every line, the means couldn’t come out. So one line is at least as good.',
  'There are only as many different lines as vertices. So don’t draw lots, try them all. That is the sweep.',
  'Move the line and find the best cut yourself.',
], [slide('t', 'line at', 0.02, 0.98, 0.5, 0.02, (x) => dp(x, 2))], (g, at, v) => {
  const k = now(at, 7), t = at(k), line = k === 6 ? v.t : k === 1 ? 0.15 + 0.7 * Math.abs(Math.sin(5 * t)) * (1 - t) + 0.2 * t : k === 5 ? [0.05, 0.2, 0.5, 0.9][Math.min(3, Math.floor(t * 4))] : 0.35, lift = k === 0 ? t : 1, Y = (h) => 235 - 180 * h * h, X = (i) => [48, 156, 102, 215, 252, 335][i], P = hv.map((h, i) => [mix(SPOT[i][0], X(i), lift), mix(SPOT[i][1], Y(h), lift)]), S = hv.map((h) => h * h > line), show = k === 1 || k >= 5;
  const E = LE.map(([a, b]) => Math.abs(hv[a] ** 2 - hv[b] ** 2)), be = sum(E), bw = sum(hv.map((h, i) => ld[i] * h * h)), cut = LE.filter(([a, b]) => S[a] !== S[b]).length, vol = sum(S.map((s, i) => (s ? ld[i] : 0)));
  LE.forEach(([a, b], i) => { const hot = show && S[a] !== S[b]; const o = { r: 14, c: hot ? 'red' : k === 2 ? tint('soft', 'yellow', step(t, i, 8)) : 'soft', w: hot ? 4 : k === 2 ? 2 + 5 * E[i] * t : 2 }; wire(g, P[a], P[b], o); });
  if (show) g.line([[35, Y(Math.sqrt(line))], [330, Y(Math.sqrt(line))]], { c: 'pink', w: 3 });
  P.forEach((p, i) => g.node(LINE[i][1], p, { r: 14, c: show ? (S[i] ? 'green' : 'blue') : 'blue' }));
  if (k === 0) say(g, 'height = h²', { o: t }); if (k === 1) say(g, `S = ${LINE.filter((_, i) => S[i]).map((x) => x[1]).join(' ')}`); if (k === 2) say(g, 'chance = difference of the squares', { o: t });
  if (k === 3 || k === 4) [['edges cut', be, 'red'], ['degrees in S', bw, 'green'], ['quotient', be / bw, 'yellow']].slice(0, k === 3 ? 2 : 3).forEach(([s, x, c], i) => mid(g, `${s} ${dp(x, 2)}`, 80 + i * 120, 280, { size: 15, bold: true, c, o: k === 3 ? step(t, i, 2) : i === 2 ? t : 1 }));
  if (k >= 5) say(g, vol ? `${cut} ÷ ${vol} = ${dp(cut / vol, 2)}` : 'S is empty', { o: 0.5 + 0.5 * t });
});

// ---------- 32.5 Stability
const PATH = upto(8).map((i) => [i, i + 1]).slice(0, 7), specOf = (E, n = 8) => eigen(lap(n, E)).map((e) => e.w);
const shake = lesson('One more edge', [
  'The eight eigenvalues of a path with 8 vertices, on a line. What happens to them if one edge is added?',
  'The new edge adds one square to every sum. So no wave gets slower: all dots move to the right, or stay.',
  'How far? The matrix of a single edge has 2 as its only eigenvalue above 0. So 2 is the most any dot can move.',
  'And no dot passes the old place of its right neighbour. The new edge only punishes one direction. In a plane of two waves there is one that doesn’t feel it.',
  'So the eigenvalues are steady: a small change, a small shift. But the waves themselves needn’t be. If two dots are close, the waves can mix and turn.',
  'A ring shows it. Its slowest waves come in pairs. Add any chord: one of the pair doesn’t feel it, so the second eigenvalue stays exactly where it was.',
  'Choose where the new edge goes in the path. Watch how far each dot moves.',
], [slide('j', 'to vertex', 3, 8, 8)], (g, at, v) => {
  const k = now(at, 7), t = at(k); const old = specOf(k === 5 ? [...PATH, [0, 7]] : PATH), add = k === 5 ? [0, 3] : [0, k === 6 ? v.j - 1 : 7], w = k === 0 ? 0 : k === 1 ? t : 1, fresh = specOf(k === 5 ? [...PATH, [0, 7], [...add, t]] : [...PATH, [...add, w]]), X = (x) => 40 + 62 * x;
  const V = k === 5 ? RING(8, [200, 75], 55) : upto(8).map((i) => [60 + i * 40, 90]); (k === 5 ? [...PATH, [0, 7]] : PATH).forEach(([a, b]) => wire(g, V[a], V[b], { r: 9, c: 'soft', w: 2.5 })); if (w || k === 5) { if (k === 5) wire(g, V[0], V[3], { r: 9, c: 'red', w: 3, o: t }); else { const a = V[0], b = V[add[1]], pts = upto(21).map((i) => [mix(a[0], b[0], i / 20), 80 - 50 * Math.sin((Math.PI * i) / 20)]); g.line(pts, { c: 'red', w: 3, o: k === 1 ? t : 1 }); } } V.forEach((p, i) => g.node(k === 5 ? '' : String(i + 1), p, { r: 10, size: 11, c: 'blue' }));
  [185, 235].forEach((y, r) => { g.line([[36, y], [370, y]], { c: 'soft', w: 1.5, o: r ? (k === 0 ? 0 : 1) : 1 }); }); mid(g, 'before', 350, 169, { size: 12, c: 'soft' }); if (k) mid(g, 'after', 354, 251, { size: 12, c: 'soft' });
  old.forEach((x, i) => g.dot([X(x), 185], { r: 6, c: 'blue', o: k === 0 ? step(t, i, 8) : 1 })); if (k) fresh.forEach((x, i) => { g.line([[X(old[i]), 192], [X(x), 228]], { c: k === 3 && i < 7 ? 'green' : 'soft', w: 1.5 }); g.dot([X(x), 235], { r: 6, c: k === 5 && i === 1 ? 'green' : 'yellow' }); });
  if (k === 3) old.slice(1).forEach((x, i) => g.line([[X(x), 192], [X(x), 246]], { c: 'pink', w: 1.5, dash: true, o: step(t, i, 7) }));
  const move = Math.max(...fresh.map((x, i) => x - old[i])); say(g, ['8 waves, 8 numbers', `largest shift ${dp(move, 2)}`, 'never more than 2', 'never past the next old one', 'numbers steady, waves not', `second: ${dp(old[1], 2)} before, ${dp(fresh[1], 2)} after`, `largest shift ${dp(move, 2)}`][k], { o: 0.4 + 0.6 * t });
});

void blob;
export default { 32.1: symmetry, 32.2: topL, 32.3: easyL, 32.4: sweepL, 32.5: shake };
