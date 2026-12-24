// Chapter 25: fixed-parameter tractability.
import { along, blob, box, comma, during, lesson, mid, mix, net, now, on, plate, same, say, slide, step, tint, upto, wire } from './b-lib.js';

const bars = (g, y, label, digits, c, o) => { mid(g, label, 200, y - 20, { size: 15, c, o }); g.rect(40, y - 8, Math.max(2, Math.min(320, digits * 5)) * o, 18, { c, fill: 0.6, w: 0 }); if (digits * 5 > 320) g.arrow([360, y + 1], [390, y + 1], { c, w: 3, o }); }, size = (d) => (d < 12.5 ? comma(10 ** d) : `a number with ${Math.floor(d) + 1} digits`);
const K1 = { A: [60, 60], B: [150, 40], C: [40, 150], D: [160, 140], E: [100, 210] }, KE = [['A', 'B'], ['A', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'E'], ['D', 'E']], ALL5 = Object.keys(K1).flatMap((a, i, V) => V.slice(i + 1).map((b) => [a, b]));
const exponent = lesson('Keep k out of the exponent of n', [
  'A map with a million crossings, and room for 10 cameras. Trying all groups of 10 takes about $n^k$ steps: a number with over 50 digits.',
  'Branching on one road at a time takes $2^k \\cdot n$ steps. That is a thousand million: a few seconds. Both are called polynomial if $k$ is fixed.',
  'So the question is not just how hard a problem is, but where the hardness sits. If it can be kept in $k$ alone, the problem is fixed-parameter tractable.',
  'Now turn the picture round. Vertices that guard all edges are exactly the ones left over by a group with no edge inside.',
  'So can we find $k$ separate vertices just as fast? Not this way: it means guarding with $n - k$ vertices, and then the small number is large.',
  'A fair translation must keep the small number small. Swap edges and gaps: separate vertices become a clique, and $k$ stays $k$.',
  'For cliques nobody knows a method of this kind, and there is good reason to think that none exists. Problems tied to it this way are called W[1]-hard.',
  'Move $k$ and $n$, and compare the two.',
], [slide('k', 'k', 1, 20, 6), slide('e', 'n is 10 to the', 2, 9, 5)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k < 3 || k === 7) { const kk = k === 7 ? v.k : 10, e = k === 7 ? v.e : 6; bars(g, 80, `try all groups: ${size(kk * e)}`, kk * e, 'red', k === 0 || k === 7 ? t : 1); if (k > 0) bars(g, 170, `branch: ${size(kk * Math.log10(2) + e)}`, kk * Math.log10(2) + e, 'green', k === 1 || k === 7 ? t : 1); if (k === 2) { mid(g, 'nᵏ', 130, 235, { size: 26, c: 'red', o: t }); mid(g, 'f(k) · n', 270, 235, { size: 26, c: 'green', o: t }); } return; }
  const S = ['A', 'D', 'C'], I = ['B', 'E'], comp = ALL5.filter((e) => !KE.some((x) => same(x, ...e))), flip = k >= 5 ? (k === 5 ? t : 1) : 0;
  net(g, K1, KE, { edge: () => ({ o: 1 - flip }), node: (n) => ({ c: I.includes(n) ? tint('blue', 'yellow', k === 3 ? during(t, 0.5, 1) : 1) : k < 5 ? tint('blue', 'green', k === 3 ? during(t, 0, 0.5) : 1) : 'blue' }) }); if (flip) comp.forEach((e) => wire(g, K1[e[0]], K1[e[1]], { c: I.includes(e[0]) && I.includes(e[1]) ? 'yellow' : 'pink', w: I.includes(e[0]) && I.includes(e[1]) ? 5 : 2, o: flip }));
  if (k === 3) { mid(g, 'green: guards', 300, 80, { size: 16, c: 'green', o: during(t, 0, 0.5) }); mid(g, 'yellow: no edge inside', 300, 110, { size: 15, c: 'yellow', o: during(t, 0.5, 1) }); mid(g, S.length + ' + ' + I.length + ' = 5', 300, 150, { size: 16, o: t }); } if (k === 4) { mid(g, 'n = 1,000,000', 300, 70, { size: 15, o: t }); mid(g, '10 separate', 300, 110, { size: 15, c: 'yellow', o: t }); mid(g, '999,990 guards', 300, 140, { size: 15, c: 'green', o: t }); mid(g, '2 to the 999,990', 300, 180, { size: 16, c: 'red', o: during(t, 0.4, 1) }); }
  if (k === 5) { mid(g, 'edges and gaps', 300, 90, { size: 15, c: 'pink', o: t }); mid(g, 'swapped', 300, 112, { size: 15, c: 'pink', o: t }); mid(g, 'k = 2 on both sides', 300, 150, { size: 15, c: 'yellow', o: t }); } if (k === 6) ['tractable', 'W[1]', 'W[2]', 'nᵏ is all we have'].forEach((s, i) => box(g, [300, 208 - i * 46], 160 - 8 * i, 34, s, { c: ['green', 'yellow', 'pink', 'red'][i], o: step(t, i, 4) }));
});

// ---------- Kernels
const BG = { A: [80, 100], B: [30, 40], C: [80, 30], D: [135, 45], E: [150, 110], F: [30, 150], G: [230, 60], H: [230, 140], I: [310, 60], J: [310, 140], K: [150, 200] }, BE = ['AB', 'AC', 'AD', 'AE', 'AF', 'EG', 'GI', 'IJ', 'HJ'].map((e) => [...e]);
const CI = [[60, 60], [60, 105], [60, 150], [60, 195]], CH2 = [[190, 82], [190, 150]], CR = [[320, 60], [320, 130], [320, 200]], CE = [[0, 0], [1, 0], [2, 0], [1, 1], [3, 1], [2, 1]];
const kernels = lesson('Shrink first, search later', [
  'We may use 3 cameras. A has five roads. Without a camera at A, all five neighbours would need one, and that is too many.',
  ['So A must get a camera. That is not a guess, it is forced. Remove A and its roads: 2 cameras left. Vertices without roads can go too.', 3],
  'Now every vertex has at most 2 roads, and 2 cameras are left. They can guard at most $2 \\cdot 2 = 4$ roads. If more were left, the answer would be no.',
  'So what remains is small, however large the map was: at most $k^2$ roads. This small core is called a kernel. Search only there.',
  'A second rule. On the left are vertices with no edge between them, in the middle all their neighbours. Yellow lines match each of these to its own partner.',
  ['The yellow edges alone need two cameras. Put them in the middle: then they guard all edges on the left, and help on the right as well.', 3],
  'This is a crown: take the middle, drop the left. With it, at most $3k$ vertices remain. A finer version with half cameras gets down to $2k$.',
  'Set the budget. With 5 or more, A is no longer forced, and nothing shrinks.',
], [slide('k', 'cameras', 1, 7, 3)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k < 4 || k === 7) { const K = k === 7 ? v.k : 3, forced = 5 > K, gone = forced ? (k === 0 ? 0 : k === 1 || k === 7 ? t : 1) : 0, left = BE.filter((e) => !forced || !e.includes('A')), lone = (n) => !left.some((e) => e.includes(n)); net(g, BG, BE, { edge: (i, e) => ({ c: e.includes('A') ? (k === 0 ? tint('soft', 'yellow', t) : forced ? 'green' : 'soft') : k === 2 ? 'yellow' : 'soft', w: e.includes('A') && k === 0 ? 4 : 2.5, o: e.includes('A') ? 1 - 0.85 * gone : 1 }), node: (n) => ({ c: n === 'A' && (forced || k === 0) ? (k === 0 ? tint('blue', 'yellow', t) : 'green') : k === 0 && 'BCDEF'.includes(n) ? tint('blue', 'red', during(t, 0.4, 1)) : 'blue', o: gone && n !== 'A' && lone(n) ? 1 - 0.8 * gone : 1 }) });
    if (k === 0) say(g, '5 neighbours, but only 3 cameras', { o: t }); if (k === 1) say(g, 'one camera placed, two left', { c: 'green', o: t }); if (k === 2) say(g, `${left.length} roads, at most 4 allowed`, { o: t }); if (k === 3) { blob(g, 'EGHIJ'.split('').map((n) => BG[n]), { r: 22, c: 'green', o: t, fill: 0.08 }); say(g, 'the kernel', { c: 'green', o: t }); } if (k === 7) say(g, forced ? `A is forced. ${K - 1} left for ${left.length} roads: ${left.length > (K - 1) ** 2 ? 'impossible' : 'search here'}` : 'no vertex has more roads than cameras', { o: t }); return; }
  const take = k === 4 ? 0 : k === 5 ? t : 1, drop = k === 6 ? t : 0; CE.forEach(([i, h]) => { const m = (i === 0 && h === 0) || (i === 3 && h === 1); wire(g, CI[i], CH2[h], { c: m ? (take ? tint('yellow', 'green', take) : 'yellow') : take ? tint('soft', 'green', take) : 'soft', w: m ? 5 : 2, o: 1 - 0.85 * drop }); }); [[0, 0], [0, 1], [1, 1], [1, 2]].forEach(([h, r]) => wire(g, CH2[h], CR[r], { c: take ? tint('soft', 'green', take) : 'soft', o: 1 - 0.85 * drop })); wire(g, CR[0], CR[1], { c: 'soft' }); wire(g, CR[1], CR[2], { c: 'soft' });
  CI.forEach((p) => g.node('', p, { r: 13, c: 'blue', o: (k === 4 ? t : 1) * (1 - 0.85 * drop) })); CH2.forEach((p) => g.node('', p, { r: 13, c: take ? tint('pink', 'green', take) : 'pink', o: 1 - 0.6 * drop })); CR.forEach((p) => g.node('', p, { r: 13, c: 'soft' })); if (k === 4) { mid(g, 'no edge inside', 66, 232, { c: 'blue', o: t }); mid(g, 'all neighbours', 190, 232, { c: 'pink', o: t }); mid(g, 'the rest', 320, 232, { c: 'soft', o: t }); } if (k === 5) say(g, 'two cameras, needed anyway', { c: 'green', o: t }); if (k === 6) say(g, 'only the rest is left to search', { o: t });
});

// ---------- Iterative compression on the chapter's graph
const RG = { A: [50, 60], B: [50, 170], C: [160, 170], D: [160, 60], E: [260, 60], F: [350, 115], G: [260, 200] }, RE = ['AB', 'AD', 'BC', 'BD', 'CD', 'CE', 'DE', 'CG', 'EF', 'FG'].map((e) => [...e]), ORDER = [...'ABCDEFG'], SOL = ['', '', '', 'D', 'D', 'D', 'DG'];
const compression = lesson('Build it up, and shrink the answer each time', [
  'Task: take out as few vertices as possible, so that no cycle is left. We want at most 2.',
  ['Add the vertices one by one. While there is no cycle, nothing needs to go. When D comes, two triangles close.', 4],
  'D itself is always a cure: the graph without the new vertex was fine. So take out D. That handles E and F too.',
  'Then G closes a new cycle, C, E, F, G, which avoids D. Add G to the answer. Now we take out 2, which is still allowed.',
  'Would the next step give 3? Then we would hold a set that is one too large. Not yet an answer, but a great help: without it the graph is a forest.',
  ['For each vertex of that set, guess: keep it out, or put it back for good. With 3 vertices there are only 8 guesses, however large the graph is.', 4],
  'Each guess leaves a simple rest: two forests with edges between them. Look for a cheaper cure there, or learn that none exists.',
  'Choose which vertices to take out, and look for a cycle that survives.',
], [slide('a', 'first', 0, 7, 4, 1, (x) => (x ? ORDER[x - 1] : 'none')), slide('b', 'second', 0, 7, 0, 1, (x) => (x ? ORDER[x - 1] : 'none'))], (g, at, v) => {
  const k = now(at, 8), t = at(k), n = k === 0 || k >= 4 ? 7 : k === 1 ? Math.min(4, 1 + Math.floor(t * 3.99)) : k === 2 ? Math.min(6, 4 + Math.floor(t * 2.99)) : 7, V = ORDER.slice(0, n), out = k === 7 ? [v.a, v.b].filter(Boolean).map((i) => ORDER[i - 1]) : k === 2 ? ['D'] : k === 3 ? ['D', ...(t > 0.5 ? ['G'] : [])] : k >= 4 ? ['D', 'G'] : [], live = RE.filter((e) => e.every((x) => V.includes(x) && !out.includes(x)));
  let core = [...live]; for (;;) { const c = core.filter((e) => e.every((x) => core.filter((f) => f.includes(x)).length > 1)); if (c.length === core.length) break; core = c; } const cyc = core.length > 0;
  if (k === 5) { upto(8).forEach((i) => { const x = 70 + (i % 4) * 88, y = 70 + Math.floor(i / 4) * 90, o = step(t, i, 8); ['P', 'Q', 'R'].forEach((s, j) => g.node(s, [x + (j - 1) * 24, y], { r: 11, size: 12, c: i >> j & 1 ? 'red' : 'green', o })); }); mid(g, 'red: stays out. green: back for good', 200, 222, { c: 'soft', o: t }); say(g, '8 guesses for 3 vertices', { o: t }); return; }
  if (k === 6) { const T = { a: [60, 70], b: [60, 130], c: [60, 190] }, F = [[180, 50], [240, 90], [240, 30], [180, 150], [240, 190], [300, 150]]; [[0, 1], [0, 2], [3, 4], [4, 5]].forEach(([a, b]) => wire(g, F[a], F[b], { c: 'blue' })); wire(g, T.a, T.b, { c: 'green' }); [['a', 0], ['b', 0], ['b', 3], ['c', 3], ['c', 4]].forEach(([a, b], i) => wire(g, T[a], F[b], { c: b === 0 ? tint('soft', 'yellow', t) : 'soft', w: b === 0 ? 2 + 2 * t : 2 })); Object.values(T).forEach((p) => g.node('', p, { r: 13, c: 'green' })); F.forEach((p, i) => g.node('', p, { r: 13, c: i === 0 ? tint('blue', 'red', t) : 'blue' })); mid(g, 'back for good', 60, 226, { c: 'green' }); mid(g, 'forest', 250, 226, { c: 'blue' }); say(g, 'two edges into one part: this one must go', { c: 'red', o: t }); return; }
  net(g, RG, RE, { edge: (i, e) => ({ c: core.includes(e) ? 'red' : 'soft', w: core.includes(e) ? 4 : 2, o: !e.every((x) => V.includes(x)) ? 0 : e.some((x) => out.includes(x)) ? 0.2 : k === 0 ? t : 1 }), node: (x) => ({ c: out.includes(x) ? 'green' : 'blue', o: V.includes(x) ? (out.includes(x) ? 0.55 : 1) : 0 }) }); out.forEach((x) => g.circle(RG[x], 19, { c: 'green', w: 2, dash: true }));
  if (k === 0) say(g, 'red: edges on cycles, or between them', { c: 'red', o: t }); else if (k === 4) say(g, `taken out: ${SOL[6].split('').join(', ')}`, { c: 'green', o: t }); else say(g, k === 7 ? (cyc ? 'a cycle is left' : 'no cycle is left') : `${n} vertices, ${out.length ? `taken out: ${out.join(', ')}` : 'nothing taken out'}`, { c: cyc ? 'red' : 'green', o: k === 7 ? t : 1 });
});

// ---------- Colour coding
const COL = { A: 1, B: 2, C: 3, D: 1, E: 4, F: 3, G: 4 }, HUE = ['', 'blue', 'pink', 'yellow', 'green'], PATH = ['A', 'B', 'C', 'G'], fact = (k) => (k ? k * fact(k - 1) : 1);
const colours = lesson('Remember colours, not vertices', [
  'Is there a path through 4 different vertices? Walks are easy. The word different is the hard part: it seems we must remember where we have been.',
  'Give each vertex one of 4 colours at random. Look only for paths on which every colour appears once.',
  ['Now remember just the set of colours used. From A: blue. Then B: blue, pink. Then C, then G. Each colour is new, so each vertex is new.', 4],
  'From blue A we may not step to blue D. That loses some honest paths, but it can never let in a false one.',
  'There are only $2^4 = 16$ colour sets, however many vertices there are. That is the whole memory.',
  'What if the colouring is unlucky? Of $4^4 = 256$ ways to colour the path, $4! = 24$ have four different colours. About 1 in 11.',
  'So colour again and again. Each round fails with chance 0.906. After 50 rounds all fail with chance below 1 in 100. Move both.',
], [slide('k', 'vertices on the path', 2, 8, 4), slide('n', 'rounds', 1, 300, 50)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k < 4) { const i = k === 2 ? Math.min(3, Math.floor(t * 4)) : -1, w = PATH.slice(0, i + 1); net(g, RG, RE, { edge: (j, e) => ({ c: k === 2 && on(w, e) ? 'ink' : k === 3 && same(e, 'A', 'D') ? 'red' : 'soft', w: (k === 2 && on(w, e)) || (k === 3 && same(e, 'A', 'D')) ? 5 : 2, dash: k === 3 && same(e, 'A', 'D') }), node: (n) => ({ c: k === 0 ? 'soft' : tint('soft', HUE[COL[n]], k === 1 ? step(t, ORDER.indexOf(n), 7) : 1) }) }); if (k === 0) along(['A', 'B', 'C', 'B']).forEach((e, j) => g.arrow(mix(RG[e[0]], RG[e[1]], 0.2), mix(RG[e[0]], RG[e[1]], 0.8), { c: 'red', w: 3, o: step(t, j, 3) })); if (k === 0) say(g, 'A, B, C, B: B comes twice', { c: 'red', o: during(t, 0.6, 1) });
    if (k === 2) { mid(g, 'used so far', 140, 262, { c: 'soft' }); w.forEach((x, j) => g.dot([210 + j * 28, 262], { r: 9, c: HUE[COL[x]] })); } if (k === 3) say(g, 'blue again: not allowed', { c: 'red', o: t }); return; }
  if (k === 4) { upto(16).forEach((m) => { const x = 60 + (m % 4) * 92, y = 60 + Math.floor(m / 4) * 48; g.rect(x - 38, y - 18, 76, 36, { c: 'soft', w: 1.2, fill: 0.1, o: step(t, m, 16) }); [1, 2, 3, 4].filter((c) => m >> (c - 1) & 1).forEach((c, j, a) => g.dot([x + (j - (a.length - 1) / 2) * 17, y], { r: 6, c: HUE[c], o: step(t, m, 16) })); }); return; }
  if (k === 5) { const all = upto(256); all.forEach((m) => { const d = [m & 3, m >> 2 & 3, m >> 4 & 3, m >> 6], good = new Set(d).size === 4; g.rect(72 + (m % 16) * 16, 24 + Math.floor(m / 16) * 14, 13, 11, { c: good ? 'green' : 'soft', fill: good ? 0.9 : 0.25, w: 0, o: step(t, Math.floor(m / 16), 16) }); }); say(g, '24 of 256', { c: 'green', o: t }); return; }
  const p = fact(v.k) / v.k ** v.k, n = Math.round(v.n * t), miss = (1 - p) ** n; g.line([[40, 220], [370, 220]], { c: 'soft', w: 2 }); g.line([[40, 220], [40, 60]], { c: 'soft', w: 2 }); g.line(upto(101).map((i) => [40 + 3.3 * i, 220 - 150 * (1 - p) ** (3 * i)]), { c: 'soft', w: 2 }); g.line(upto(51).map((i) => [40 + (1.1 * n * i) / 50, 220 - 150 * (1 - p) ** ((n * i) / 50)]), { c: 'red', w: 4 }); g.dot([40 + 1.1 * n, 220 - 150 * miss], { r: 6, c: 'red' }); mid(g, 'chance that all rounds fail', 236, 40, { c: 'soft' }); mid(g, 'rounds', 340, 240, { c: 'soft' }); say(g, `one round: ${p.toFixed(4)}. all ${n} fail: ${miss < 0.0001 ? 'below 0.0001' : miss.toFixed(4)}`);
});

// ---------- Better branching
const HV = { V: [80, 120], A: [180, 50], B: [190, 100], C: [190, 150], D: [180, 200], E: [290, 75], F: [290, 175] }, HE = ['VA', 'VB', 'VC', 'VD', 'AE', 'BE', 'CF', 'DF', 'EF'].map((e) => [...e]);
const root = (d) => { let lo = 1, hi = 3; for (let i = 0; i < 50; i++) { const m = (lo + hi) / 2; if (1 / m + m ** -d > 1) lo = m; else hi = m; } return lo; };
const smarter = lesson('Branch where a no costs a lot', [
  'Branching on an edge gives two cases, each with one camera less. So up to $2^k$ endings. Can we do better?',
  'Take a vertex with many roads instead. Case one: V gets a camera. Four roads are done, and the budget falls by 1.',
  'Case two: V gets none. That is not free. Every road at V still needs a guard, so all four neighbours get a camera. The budget falls by 4.',
  'It is a common mistake to leave the budget as it is in the second case. Then the search may go on for ever, and the answers are wrong.',
  ['Count the endings: $T(k) = T(k-1) + T(k-4)$. The second branch is much shorter, so the tree is lopsided and small.', 4],
  'The endings grow by a factor $x$ for each camera, where $1 = x^{-1} + x^{-4}$. That is about 1.38 instead of 2.',
  'Move the number of roads at V, and the budget. A no that costs more makes the tree smaller.',
], [slide('d', 'roads at V', 1, 8, 4), slide('k', 'budget', 4, 40, 20)], (g, at, v) => {
  const k = now(at, 7), t = at(k), T = (d, n) => { const a = [1]; for (let i = 1; i <= n; i++) a.push(a[i - 1] + (i >= d ? a[i - d] : 0)); return a[n]; };
  if (k < 4) { const inn = k === 1 ? ['V'] : k === 2 ? ['A', 'B', 'C', 'D'] : [], f = k === 0 ? 0 : t; net(g, HV, HE, { edge: (i, e) => ({ c: k === 0 ? (i === 0 ? tint('soft', 'yellow', t) : 'soft') : e.some((x) => inn.includes(x)) ? tint('soft', 'green', f) : k === 3 && e.includes('V') ? tint('soft', 'red', f) : 'soft', w: k === 0 && i === 0 ? 4 : e.some((x) => inn.includes(x)) || (k === 3 && e.includes('V')) ? 4 : 2 }), node: (n) => ({ c: inn.includes(n) ? tint('blue', 'green', f) : (k === 2 || k === 3) && n === 'V' ? 'soft' : 'blue' }) }); say(g, ['A or V: 2 cases', 'budget − 1', 'budget − 4', 'unguarded roads, and the budget has not moved'][k], { c: k === 3 ? 'red' : k ? 'green' : 'yellow', o: t }); return; }
  if (k === 4) { const go = (x, w, n, y, d) => { const f = during(t, d / 9, (d + 1) / 9); if (f <= 0) return; if (n >= 1) { const nx = x - w * 0.32; g.line([[x, y], [nx, y + 24]], { c: 'soft', w: 1.8, upto: f }); go(nx, w * 0.62, n - 1, y + 24, d + 1); } if (n >= 4) { const nx = x + w * 0.42; g.line([[x, y], [nx, y + 34]], { c: 'yellow', w: 2.5, upto: f }); go(nx, w * 0.42, n - 4, y + 34, d + 1); } g.dot([x, y], { r: n < 1 ? 4 : 3, c: n < 1 ? 'green' : 'soft', o: f }); }; go(220, 250, 8, 30, 0); mid(g, `budget 8: ${T(4, 8)} endings`, 300, 236, { c: 'green', size: 16, o: t }); mid(g, 'instead of 256', 300, 260, { c: 'soft', o: t }); return; }
  if (k === 5) { mid(g, 'budget 20', 200, 40, { c: 'soft' }); [['2 for each camera', 2 ** 20, 'red'], ['1.38 for each camera', T(4, 20), 'green']].forEach(([s, n, c], i) => { mid(g, `${s}: ${comma(n)}`, 200, 90 + i * 80, { size: 17, c, o: step(t, i, 2) }); g.rect(40, 104 + i * 80, 320 * (n / 2 ** 20) * step(t, i, 2) + 1, 22, { c, fill: 0.6, w: 0 }); }); return; }
  const n = T(v.d, v.k), x = root(v.d); mid(g, `growth per camera: ${x.toFixed(3)}`, 200, 70, { size: 18, c: 'yellow', o: t }); [[2 ** v.k, 'red', `edge by edge: ${v.k > 40 ? '' : comma(2 ** v.k)}`], [n, 'green', `with V: ${comma(n)}`]].forEach(([m, c, s], i) => { mid(g, s, 200, 118 + i * 76, { size: 16, c }); g.rect(40, 132 + i * 76, Math.max(2, (320 * Math.log(m)) / Math.log(2 ** 40)) * t, 22, { c, fill: 0.6, w: 0 }); }); mid(g, 'bar lengths: number of digits', 200, 266, { c: 'soft', size: 13 });
});

void plate;
export default { 25.1: exponent, 25.2: kernels, 25.3: compression, 25.4: colours, 25.5: smarter };
