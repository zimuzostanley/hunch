// Chapter 34: expander graphs.
import { dp, during, eigen, laplace, lesson, mid, mix, now, say, slide, step, sum, tint, upto, wire } from './b-lib.js';

/** An undirected edge that can grow out of its first end. */
const link = (g, p, q, { upto: u = 1, ...o }) => { if (u > 0.3) wire(g, p, [mix(p[0], q[0], u), mix(p[1], q[1], u)], o); };

const RING = (n, [x, y], R, turn = 0) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * i) / n + turn), y - R * Math.cos((2 * Math.PI * i) / n + turn)]);
const PE = upto(5).flatMap((i) => [[i, (i + 1) % 5], [i, i + 5], [5 + i, 5 + ((i + 2) % 5)]]), peter = (at, R, q) => [...RING(5, at, R), ...RING(5, at, q)], pn = (v) => PE.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0]));

// ---------- 34.1 No waist
const N = 16, RE = upto(N).map((i) => [i, (i + 1) % N]), CH = [[0, 6], [1, 11], [2, 8], [3, 14], [4, 10], [5, 13], [7, 15], [9, 12]];
const waist = lesson('A graph without a waist', [
  'Sixteen vertices in a ring. An enemy wants to split off a large part and may cut few edges. How well does the ring defend itself?',
  'Badly. Two cuts are enough for any arc, even for half the ring. Large rings are no better.',
  'We could join everything with everything. Then every split is dear, but so is the graph: 120 edges.',
  'So give each vertex just one more edge, all across the ring. That is only 8 more.',
  'The same half now has many edges out. We compare the edges out with the size of the set. The worst set decides, and that number is the expansion.',
  'A family of graphs is called an expander if the degree is fixed and the expansion doesn’t sink to 0, however large the graphs get.',
  'You’re the enemy. Choose an arc and look at how many edges per vertex you have to cut.',
], [slide('a', 'start', 0, 15, 2), slide('k', 'length', 1, 8, 5)], (g, at, v) => {
  const k = now(at, 7), t = at(k), P = RING(N, [200, 135], 108), len = k === 0 ? 0 : k === 1 ? 1 + Math.floor(7.99 * t) : k === 4 ? 8 : k === 5 ? 1 + Math.floor(7.99 * Math.abs(1 - 2 * t)) : k === 6 ? v.k : 0, from = k === 6 ? v.a : k === 5 ? Math.floor(15.9 * t) : 3, S = upto(len).map((i) => (from + i) % N), chords = k >= 3 ? CH : [], E = [...RE, ...chords], out = E.filter(([a, b]) => S.includes(a) !== S.includes(b));
  if (k === 2) { let j = 0; upto(N).forEach((a) => upto(a).forEach((b) => { link(g, P[a], P[b], { r: 9, c: 'soft', w: 1, o: 0.55 * step(t, j++ / 12, 11) }); })); }
  E.forEach(([a, b], i) => { const hot = S.length && S.includes(a) !== S.includes(b); link(g, P[a], P[b], { r: 9, c: hot ? 'red' : i >= N ? 'green' : 'soft', w: hot ? 4 : 2.2, o: i >= N && k === 3 ? step(t, i - N, 8) : 1 }); });
  P.forEach((p, i) => g.dot(p, { r: 9, c: S.includes(i) ? 'yellow' : 'blue', o: k === 0 ? step(t, i, N) : 1 }));
  say(g, ['16 edges', `${len} vertices, ${out.length} cuts`, '120 edges', '24 edges', `${out.length} ÷ 8 = ${dp(out.length / 8, 2)}`, `${out.length} ÷ ${len} = ${dp(out.length / len, 2)}`, `${out.length} ÷ ${len} = ${dp(out.length / len, 2)}`][k], { o: k === 5 || k === 1 ? 1 : 0.5 + 0.5 * t });
});

// ---------- 34.2 The mixing lemma
const mixL = lesson('Every pair of sets sees the average', [
  'The Petersen graph: 10 vertices, each of degree 3. A random partner would be a neighbour with chance 3/10.',
  'Pick a yellow and a blue set. How many edges run between them? As a guess: 0.3 × 3 × 4 = 3.6.',
  'Good expanders come close to this guess for all sets at once. The error is at most μ × √(3 × 4), and μ is the second largest eigenvalue in size.',
  'Here the eigenvalues are 3, then only 1 and −2. So μ = 2. The smaller it is, the more the graph looks like a random one.',
  'That has teeth. Take a set S without an edge inside. The guess says 0.3 s² entries, the truth is 0. So the error has to make up for it.',
  'Worked out exactly, S has at most 2 × 10 ÷ (3 + 2) = 4 vertices. And here are four. No search was needed to know that five can’t work.',
  'Choose the sizes. The count always stays close to the guess.',
], [slide('a', 'yellow', 1, 5, 3), slide('b', 'blue', 1, 5, 4)], (g, at, v) => {
  const k = now(at, 7), t = at(k), P = peter([200, 130], 105, 52), Y = [0, 1, 5, 7, 2], B = [6, 3, 9, 8, 4], a = k === 6 ? v.a : 3, b = k === 6 ? v.b : 4;
  if (k === 3) { const X = (x) => 200 + 50 * x, e = eigen(laplace(10, PE)).map((x) => 3 - x.w), pile = {}; g.line([[40, 180], [360, 180]], { c: 'soft', w: 2 }); [-3, -2, -1, 0, 1, 2, 3].forEach((m) => mid(g, String(m).replace('-', '−'), X(m), 200, { size: 14, c: 'soft' })); e.forEach((x, i) => { const q = Math.round(x); pile[q] = (pile[q] ?? -1) + 1; g.dot([X(x), 169 - 19 * pile[q]], { r: 8, c: i ? 'blue' : 'green', o: step(t, i, 10) }); }); g.line([[X(-2), 222], [X(2), 222]], { c: 'yellow', w: 4, o: t }); say(g, 'all others within −2 to 2', { o: t }); return; }
  const ind = [0, 2, 8, 9], S = k === 4 || k === 5 ? ind : [], hue = (i) => (k === 0 ? 'blue' : S.length ? (S.includes(i) ? tint('soft', 'green', k === 4 ? t : 1) : 'soft') : Y.slice(0, a).includes(i) ? tint('soft', 'yellow', k === 1 ? t : 1) : B.slice(0, b).includes(i) ? tint('soft', 'blue', k === 1 ? t : 1) : 'soft');
  const between = PE.filter(([x, y]) => (Y.slice(0, a).includes(x) && B.slice(0, b).includes(y)) || (Y.slice(0, a).includes(y) && B.slice(0, b).includes(x)));
  PE.forEach((e, i) => { const hot = !S.length && k > 0 && between.includes(e); link(g, P[e[0]], P[e[1]], { r: 11, c: hot ? 'red' : 'soft', w: hot ? 4 : 2, o: k === 0 ? step(t, i, 15) : 1 }); }); P.forEach((p, i) => g.dot(p, { r: 11, c: hue(i) }));
  if (k === 5) upto(4).forEach((i) => g.circle(P[ind[i]], 16, { c: 'yellow', w: 2.5, o: step(t, i, 4) }));
  const err = 2 * Math.sqrt(a * b); say(g, ['3 of 10', `guess 3.6, counted ${between.length}`, `error at most ${dp(err, 1)}`, '', '0 edges inside', 'at most 4', `guess ${dp(0.3 * a * b, 1)}, counted ${between.length}, error up to ${dp(err, 1)}`][k], { o: 0.4 + 0.6 * t, size: k === 6 ? 15 : undefined });
});

// ---------- 34.3 Mixing
const lazy = (A, p) => A.map((L, i) => p[i] / 2 + sum(L.map((j) => p[j])) / (2 * L.length)), runs = (A, T) => { const R = [A.map((_, i) => +(i === 0))]; upto(T).forEach(() => R.push(lazy(A, R.at(-1)))); return R; };
const PA = upto(10).map(pn), CA = upto(10).map((i) => [(i + 1) % 10, (i + 9) % 10]), PR = runs(PA, 24), CR = runs(CA, 24), gapOf = (p) => sum(p.map((x) => Math.abs(x - 0.1))) / 2;
const forget = lesson('How fast does a walk forget?', [
  'Ten vertices on both sides, a ring and the Petersen graph. All the ink starts at the top.',
  'At each step half of the ink stays. The other half is shared out among the neighbours.',
  'After 6 steps the Petersen graph is nearly even. In the ring the bottom is still pale.',
  'Why? The ink is a sum of patterns, one for each eigenvalue. In every step each pattern shrinks by its own factor. Only the even one stays.',
  'On the right the slowest pattern shrinks to 2/3 per step. On the left it’s 0.90. So the gap below 1 is the speed of forgetting.',
  'And size hardly matters: the start puts at most √n on the patterns. With a fixed factor, about log n steps are enough.',
  'Choose the number of steps and compare what is left of the unevenness.',
], [slide('s', 'steps', 0, 24, 6)], (g, at, v) => {
  const k = now(at, 7), t = at(k), s = k === 0 ? 0 : k === 1 ? t : k === 2 ? 1 + 5 * t : k === 6 ? v.s * Math.min(1, 2 * t) : k === 5 ? 6 + 6 * t : 6, i = Math.min(23, Math.floor(s)), f = s - i, val = (R) => R[i].map((x, j) => mix(x, R[i + 1][j], f)), L = RING(10, [105, 110], 72), Q = peter([295, 110], 78, 40);
  if (k === 3 || k === 4) { const X = (m) => 40 + m * 14, Y = (y) => 225 - 175 * y; g.line([[40, 40], [40, 225], [370, 225]], { c: 'soft', w: 2 }); [[0.905, 'red', 'ring'], [2 / 3, 'green', 'Petersen']].forEach(([w, c, name]) => { g.line(upto(24).map((m) => [X(m), Y(w ** m)]), { c, w: 3.5, upto: k === 3 ? t : 1 }); }); mid(g, 'ring', 215, 125, { size: 15, c: 'red', o: k === 3 ? during(t, 0.5, 1) : 1 }); mid(g, 'Petersen', 150, 190, { size: 15, c: 'green', o: k === 3 ? during(t, 0.5, 1) : 1 }); mid(g, 'steps', 345, 243, { size: 13, c: 'soft' }); if (k === 4) { mid(g, '× 0.90 each step', 285, 70, { size: 16, c: 'red', bold: true, o: step(t, 0, 2) }); mid(g, '× 0.67 each step', 285, 95, { size: 16, c: 'green', bold: true, o: step(t, 1, 2) }); } say(g, 'size of the slowest pattern', { o: 0.5 + 0.5 * t }); return; }
  RING(10, [105, 110], 72).forEach((p, j) => link(g, p, L[(j + 1) % 10], { r: 13, c: 'soft', w: 2 })); PE.forEach(([a, b]) => link(g, Q[a], Q[b], { r: 13, c: 'soft', w: 2 }));
  [[L, val(CR)], [Q, val(PR)]].forEach(([P, x]) => P.forEach((p, j) => { g.dot(p, { r: 13, c: tint('back', 'blue', Math.min(1, Math.sqrt(x[j]))) }); g.circle(p, 13, { c: 'blue', w: 1.5, o: k === 0 ? 0.3 + 0.7 * t : 1 }); }));
  [[105, gapOf(val(CR)), 'red'], [295, gapOf(val(PR)), 'green']].forEach(([x, u, c]) => { g.rect(x - 70, 222, 140, 12, { c: 'soft', o: 0.25, fill: 0.2 }); g.rect(x - 70, 222, Math.max(1, 140 * u), 12, { c, fill: 1, o: 1 }); mid(g, `uneven ${dp(u, 2)}`, x, 250, { size: 14, c }); });
  if (k === 5) mid(g, 'steps ≈ log n ÷ (1 − factor)', 200, 281, { size: 16, bold: true, c: 'yellow', o: t }); else say(g, `after ${Math.floor(s + 1e-6)} steps`, { size: 15 });
});

// ---------- 34.4 Zig-zag
const CL = [[95, 85], [305, 85], [95, 215], [305, 215]], DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]], port = (u, i) => [CL[u][0] + 38 * DIR[i][0], CL[u][1] + 38 * DIR[i][1]];
const BIG = [[[0, 1], [1, 3]], [[2, 1], [3, 3]], [[0, 2], [2, 0]], [[1, 2], [3, 0]], [[0, 3], [2, 3]], [[0, 0], [1, 0]], [[1, 1], [3, 1]], [[2, 2], [3, 2]]], over = (u, i) => { const e = BIG.find((x) => x.some((p) => p[0] === u && p[1] === i)); return e[0][0] === u && e[0][1] === i ? e[1] : e[0]; };
const zigzag = lesson('Large, but with few edges', [
  'We want huge expanders by a recipe, not by luck. One step helps: walk two edges instead of one. That improves the gap, but squares the degree.',
  'So we need a way to get the degree down again. Blow up each vertex to a small cloud, with one port for each of its edges.',
  'Inside the cloud sits a small graph with few edges. Here it’s a ring of 4 ports.',
  'An edge of the new graph has three parts. First a step in the cloud: 2 choices. That is the zig.',
  'Then across along the big edge at that port. Here there’s no choice at all.',
  'And one more step in the new cloud, again 2 choices. That is the zag. In all 2 × 1 × 2 = 4, however large the old degree was.',
  'So: square, zig-zag, square, zig-zag. The graph grows without end, the degree stays, and so does the gap. Pick a route yourself.',
], [slide('a', 'zig', 0, 1, 1, 1, (x) => ['left', 'right'][x]), slide('b', 'zag', 0, 1, 0, 1, (x) => ['left', 'right'][x])], (g, at, v) => {
  const k = now(at, 7), t = at(k), open = k === 0 ? 0 : k === 1 ? t : 1;
  if (k === 0) { const P = CL; [[0, 1], [0, 2], [1, 3], [2, 3]].forEach(([a, b]) => wire(g, P[a], P[b], { r: 22, c: 'soft', w: 3 })); [[0, 3], [1, 2]].forEach(([a, b]) => wire(g, P[a], P[b], { r: 22, c: 'green', w: 3, o: t })); P.forEach((p) => g.dot(p, { r: 22, c: 'blue' })); say(g, 'new edges = walks of two steps', { o: t }); return; }
  const at0 = (u, i) => { const p = port(u, i); return [mix(CL[u][0], p[0], open), mix(CL[u][1], p[1], open)]; };
  CL.forEach((p) => g.circle(p, 24 + 30 * open, { c: 'blue', w: 1.5, o: 0.7 })); BIG.forEach(([a, b]) => link(g, at0(...a), at0(...b), { r: 8, c: 'soft', w: 3 }));
  if (k >= 2) CL.forEach((_, u) => upto(4).forEach((i) => link(g, port(u, i), port(u, (i + 1) % 4), { r: 8, c: 'soft', w: 1.8, o: k === 2 ? step(t, i, 4) : 1 })));
  CL.forEach((_, u) => upto(4).forEach((i) => g.dot(at0(u, i), { r: 8, c: 'blue' })));
  if (k >= 3) { const zig = k === 6 ? (v.a ? 1 : 3) : 1; const s = [0, 0]; g.dot(port(...s), { r: 10, c: 'yellow' });
    const both = k === 3 ? [1, 3] : [zig]; both.forEach((q) => link(g, port(0, 0), port(0, q), { r: 9, c: 'yellow', w: 5, upto: k === 3 ? t : 1 }));
    const [u, i] = over(0, zig); if (k >= 4) link(g, port(0, zig), port(u, i), { r: 9, c: 'green', w: 5, upto: k === 4 ? t : 1 });
    if (k >= 5) { const zag = k === 5 ? [0, 2] : [v.b ? 0 : 2]; zag.forEach((q) => { link(g, port(u, i), port(u, q), { r: 9, c: 'pink', w: 5, upto: k === 5 ? t : 1 }); g.dot(port(u, q), { r: 10 + (k === 6 ? 2 * Math.sin(3 * Math.PI * t) : 0), c: 'pink', o: k === 5 ? during(t, 0.8, 1) : 1 }); }); } }
  say(g, ['', 'one port per edge', 'a small graph inside', '2 choices', '1 way', '2 × 1 × 2 = 4', 'one edge of the new graph'][k], { o: 0.4 + 0.6 * t });
});

// ---------- 34.5 Codes
const BIT = upto(6).map((i) => [45 + i * 62, 65]), CHK = upto(5).map((i) => [76 + i * 62, 195]);
const HB = [[0, 1], [0, 2, 3], [1, 2, 4], [0, 3, 4], [1, 3], [2, 4]];
const codeL = lesson('Repairing a message', [
  'Six bits are sent, and some may arrive flipped. So the sender follows rules: each check below has to see an even number of ones.',
  'Here all five checks are satisfied. This is a valid message.',
  'Now one bit flips. All its checks turn red, for each of them sees exactly one change.',
  'So look for the bit with the most red checks, more than half of its own. Flip it. All red ones disappear.',
  'With several errors, checks can overlap. A check that sees two errors stays quiet, and that is dangerous.',
  'Here expansion helps. If small sets of bits have nearly all checks different, then most checks see one error only, and some wrong bit gives itself away.',
  'Flip up to two bits. When can you still read off the errors from the red checks?',
], [slide('a', 'first', 1, 6, 3), slide('b', 'second', 1, 6, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k), base = [0, 1, 0, 1, 0, 1], flip = k < 2 ? [] : k === 2 ? [2] : k === 3 ? (t < 0.6 ? [2] : []) : k === 4 ? (t < 0.4 ? [2] : [2, 5]) : k === 5 ? [2, 3] : v.a === v.b ? [v.a - 1] : [v.a - 1, v.b - 1], bit = base.map((x, i) => (flip.includes(i) ? 1 - x : x)), hits = upto(5).map((j) => flip.filter((i) => HB[i].includes(j)).length), red = hits.map((h) => h % 2 === 1);
  HB.forEach((L, i) => L.forEach((j, q) => link(g, BIT[i], CHK[j], { r: 15, c: flip.includes(i) ? 'pink' : 'soft', w: flip.includes(i) ? 3.5 : 1.8, o: k === 0 ? step(t, i, 6) : 1 })));
  BIT.forEach((p, i) => g.node(String(bit[i]), p, { r: 15, size: 15, c: flip.includes(i) ? 'pink' : 'blue' })); BIT.forEach((p, i) => mid(g, String(i + 1), p[0], 38, { size: 13, c: 'soft' }));
  CHK.forEach(([x, y], j) => { g.rect(x - 14, y - 14, 28, 28, { c: red[j] ? 'red' : 'green', fill: 1, o: k === 0 ? 0.4 : k === 1 ? 0.4 + 0.6 * step(t, j, 5) : 1 }); if (hits[j] > 1) mid(g, String(hits[j]), x, y, { size: 14, c: 'back', bold: true }); });
  if (k === 3) g.circle(BIT[2], 19 + 4 * Math.sin(8 * t), { c: 'yellow', w: 3, o: t < 0.6 ? 1 : 1 - t });
  const n = red.filter(Boolean).length; say(g, ['6 bits, 5 checks', 'all sums even', '3 of 3 checks red', t < 0.6 ? 'flip it back' : 'repaired', flip.length > 1 ? '2 errors, 1 red check' : '1 error, 3 red checks', `2 errors, ${n} red checks`, n ? `${n} red ${n === 1 ? 'check' : 'checks'}` : 'nothing to see'][k], { c: k === 1 || (k === 3 && t >= 0.6) ? 'green' : k === 4 && flip.length > 1 ? 'red' : 'yellow', o: k === 3 || k === 4 ? 1 : 0.5 + 0.5 * t });
});

export default { 34.1: waist, 34.2: mixL, 34.3: forget, 34.4: zigzag, 34.5: codeL };
