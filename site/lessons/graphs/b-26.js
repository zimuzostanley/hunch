// Chapter 26: planar graphs.
import { blob, during, lesson, mid, mix, net, now, on, plate, same, say, slide, step, tint, upto, wire } from './b-lib.js';

const all = (V) => [...V].flatMap((a, i) => [...V].slice(i + 1).map((b) => [a, b])), round = (names, [x, y], R, turn = 0) => Object.fromEntries([...names].map((n, i, a) => [n, [x + R * Math.sin((2 * Math.PI * i) / a.length + turn), y - R * Math.cos((2 * Math.PI * i) / a.length + turn)]]));
const slideTo = (P, Q, t) => Object.fromEntries(Object.keys(P).map((k) => [k, [mix(P[k][0], Q[k][0], t), mix(P[k][1], Q[k][1], t)]]));

// ---------- 26.1 How many edges fit
const SQ = { A: [110, 60], B: [290, 60], C: [290, 220], D: [110, 220] }, TRI = { ...SQ, D: [255, 105] };
const T7 = { A: [200, 35], B: [60, 235], C: [340, 235], D: [166, 132], E: [200, 192], F: [234, 132] }, T7E = ['AB', 'BC', 'AC', 'AD', 'BD', 'BE', 'CE', 'CF', 'AF', 'DE', 'EF', 'DF'].map((e) => [...e]);
const five = round('ABCDE', [150, 130], 90), sixes = { A: [90, 60], B: [150, 60], C: [210, 60], D: [90, 210], E: [150, 210], F: [210, 210] }, six = [...'ABC'].flatMap((a) => [...'DEF'].map((b) => [a, b]));
const count = lesson('A flat map has few roads', [
  'Two roads cross here. But that is only this drawing. Move D, and no crossing is left. A graph is planar if some drawing has no crossing.',
  'How many edges fit into a flat drawing? Each edge has two sides, so walk along both. Every region has at least 3 sides.',
  'So twice the edges is at least three times the regions. And Euler tells us the regions: $f = 2 - n + m$. Together: $m \\le 3n - 6$.',
  'Five points, all joined: 10 edges. The limit is $3 \\cdot 5 - 6 = 9$. So however you bend the edges, two of them cross.',
  'Three and three: 9 edges, and the limit is 12. But here every closed walk has at least 4 steps. That lowers the limit to $2n - 4 = 8$.',
  'With at most $3n - 6$ edges the average degree is below 6. So every planar graph has a vertex with 5 neighbours or fewer.',
  'The count can only say no. Hang a tail on the five points: the count is happy at once, but the crossing is still there.',
], [slide('k', 'tail', 0, 9, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const P = slideTo(SQ, TRI, during(t, 0.3, 1)); net(g, P, all('ABCD'), { edge: (i, e) => ({ c: t < 0.4 && (same(e, 'A', 'C') || same(e, 'B', 'D')) ? 'red' : 'soft', w: 3 }), node: () => ({ c: 'blue' }) }); say(g, t < 0.5 ? 'one crossing' : 'no crossing', { c: t < 0.5 ? 'red' : 'green' }); return; }
  if (k === 1 || k === 2) { net(g, T7, T7E, { node: () => ({ c: 'blue' }) }); T7E.forEach(([a, b], i) => { const p = T7[a], q = T7[b], d = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / d) * 7, ((q[0] - p[0]) / d) * 7], m = [mix(p[0], q[0], 0.5), mix(p[1], q[1], 0.5)]; const o = k === 1 ? step(t, i, 12) : 1; g.dot([m[0] + n[0], m[1] + n[1]], { r: 4, c: 'yellow', o }); g.dot([m[0] - n[0], m[1] - n[1]], { r: 4, c: 'pink', o }); }); say(g, k === 1 ? '24 sides, 8 regions with 3 sides each' : '6 vertices: at most 12 edges, and here are 12', { o: t }); return; }
  if (k === 3) { net(g, five, all('ABCDE'), { edge: (i) => ({ upto: step(t, i, 10), c: i === 9 ? 'red' : 'soft', w: i === 9 ? 4 : 2 }), node: () => ({ c: 'blue' }) }); mid(g, '10 edges', 320, 100, { size: 18, c: 'red', o: t }); mid(g, 'limit 9', 320, 135, { size: 18, c: 'green', o: t }); return; }
  if (k === 4) { net(g, sixes, six, { edge: (i) => ({ upto: step(t, i, 9), c: i === 8 ? 'red' : 'soft', w: i === 8 ? 4 : 2 }), node: (n) => ({ c: 'ABC'.includes(n) ? 'blue' : 'pink' }) }); mid(g, '9 edges', 320, 90, { size: 18, c: 'red', o: t }); mid(g, 'limit with triangles 12', 316, 125, { size: 13, c: 'soft', o: t }); mid(g, 'limit without: 8', 318, 155, { size: 16, c: 'green', o: t }); return; }
  if (k === 5) { const d = (n) => T7E.filter((e) => e.includes(n)).length; net(g, T7, T7E, { node: (n) => ({ c: tint('blue', d(n) < 6 ? 'green' : 'red', step(t, 'ABCDEF'.indexOf(n), 6)), name: t > ('ABCDEF'.indexOf(n) + 0.5) / 6 ? String(d(n)) : n }) }); say(g, 'all degrees add up to 24 = 6 · 6 − 12', { o: t }); return; }
  const K = Math.round(v.k * t), P = round('ABCDE', [100, 110], 70), C = [172 + 4, 88], tail = upto(K).map((i) => [210 + (i % 5) * 42 - 4, i < 5 ? 88 : 140]), way = [P.B, ...tail.map((p, i) => (i < 5 ? p : [378 - 4 - (i - 5) * 42, 140]))]; void C;
  way.slice(1).forEach((p, i) => wire(g, way[i], p, { c: 'soft' })); net(g, P, all('ABCDE'), { node: () => ({ c: 'blue' }) }); way.slice(1).forEach((p) => g.node('', p, { r: 13, c: 'soft' })); mid(g, `${10 + K} edges`, 110, 222, { size: 17 }); mid(g, `limit 3 · ${5 + K} − 6 = ${9 + 3 * K}`, 270, 222, { size: 17, c: K ? 'green' : 'red' }); say(g, 'never planar', { c: 'red' });
});

// ---------- 26.2 The dual
const W = { A: [80, 60], B: [220, 60], C: [220, 200], D: [80, 200], E: [150, 130] }, WE = ['AB', 'BC', 'CD', 'AD', 'AE', 'BE', 'CE', 'DE'].map((e) => [...e]), F = { p: [150, 88], q: [192, 130], r: [150, 172], s: [108, 130], o: [330, 130] };
const DU = [[F.p, [150, 28], [330, 28], F.o], [F.q, F.o], [F.r, [150, 232], [330, 232], F.o], [F.s, [40, 130], [40, 252], [372, 252], [372, 130], F.o], [F.p, F.s], [F.p, F.q], [F.q, F.r], [F.s, F.r]];
const dualDraw = (g, o, c = () => ({})) => { DU.forEach((l, i) => g.line(l, { c: 'pink', w: 2.5, ...c(i), o: (c(i).o ?? 1) * o(i) })); };
const GROUPS = ['A', 'B', 'E', 'AB', 'AE', 'BC', 'ABE', 'ACE', 'CD'], inner = (S) => (e) => S.includes(e[0]) !== S.includes(e[1]);
const dual = lesson('The map behind the map', [
  'Put a new point into every region. The space outside is a region too. Here are 5 regions, so 5 new points.',
  ['Now let one new edge cross each old edge, joining the points on its two sides. This is the dual.', 4],
  'Old points sit in new regions, and new points in old regions. Do it again, and you are back. So $n$ and $f$ trade places, and $m$ stays.',
  'Walk once around A in the dual. Your walk crosses exactly the edges between A and the rest. A closed walk is a cut.',
  'So the cheapest way to cut two places apart is the shortest closed walk around one of them but not the other. On a flat map cuts are a matter of distance.',
  'Take a tree that joins all old points. The new edges that don’t cross it join all new points, without a cycle. Two trees: $(n-1) + (f-1) = m$.',
  'Choose who is inside. Green edges are cut, and the pink walk shows its length.',
], [slide('s', 'inside', 0, GROUPS.length - 1, 3, 1, (i) => GROUPS[i])], (g, at, v) => {
  const k = now(at, 7), t = at(k), tree = [0, 1, 4, 7], S = k === 6 ? GROUPS[v.s] : 'A', cut = WE.map(inner(S)), hot = k === 3 || k === 4 || k === 6;
  net(g, W, WE, { edge: (i) => ({ c: hot && cut[i] ? tint('soft', 'green', k === 6 ? 1 : t) : k === 5 && tree.includes(i) ? tint('soft', 'yellow', t) : 'soft', w: (hot && cut[i]) || (k === 5 && tree.includes(i)) ? 4 : 2, o: k === 2 ? 1 - 0.6 * t : 1 }), node: (n) => ({ c: hot && S.includes(n) ? 'green' : 'blue' }) });
  dualDraw(g, (i) => (k === 0 ? 0 : k === 1 ? step(t, i, 8) : 1), (i) => (hot ? { o: cut[i] ? 1 : 0.18, w: cut[i] ? 2 + 2 * (k === 6 || k === 4 ? t : 1) : 2 } : k === 5 ? { o: tree.includes(i) ? 1 - 0.85 * t : 1, w: 2 + 2 * t } : k === 2 ? { w: 2 + 2 * t } : {}));
  Object.values(F).forEach((p, i) => g.dot(p, { r: 8, c: 'pink', o: k === 0 ? step(t, i, 5) : 1 })); if (k === 0) mid(g, 'outside', 330, 106, { c: 'pink', o: t }); const line = ['', '8 old edges, 8 new edges', '5 − 8 + 5 = 2, both ways', 'around A: 3 edges', 'cut = closed walk', '4 + 4 = 8', `${cut.filter(Boolean).length} edges cut`][k]; if (line) say(g, line, { c: k === 5 ? 'yellow' : hot ? 'green' : 'pink', o: t });
});

// ---------- 26.3 Hidden obstructions
const PO = round('ABCDE', [200, 140], 118), PI = round('FGHIJ', [200, 140], 58), PET = { ...PO, ...PI }, PE = [...upto(5).map((i) => ['ABCDE'[i], 'ABCDE'[(i + 1) % 5]]), ...upto(5).map((i) => ['ABCDE'[i], 'FGHIJ'[i]]), ...upto(5).map((i) => ['FGHIJ'[i], 'FGHIJ'[(i + 2) % 5]])], twin = (n) => 'ABCDE'['FGHIJ'.indexOf(n)] ?? n;
const shrunk = (t) => Object.fromEntries(Object.keys(PET).map((n) => [n, [mix(PET[n][0], PO[twin(n)][0], t), mix(PET[n][1], PO[twin(n)][1], t)]]));
const KA = 'CIJ', KB = 'DGH';
const hidden = lesson('Two small graphs behind every crossing', [
  'All five joined can’t be flat. Put extra points on its edges: that changes nothing. A stretched copy can’t be flat either.',
  'Shrinking works the other way. Take a flat drawing and pull one edge together until its ends meet. No crossing appears.',
  'So if shrinking edges ever leads to the five joined points, the graph wasn’t flat to begin with. Look at this one: 10 points, 15 edges.',
  ['The count allows 24 edges, so this count says nothing. But shrink the five spokes, and there they are: five points, all joined.', 4],
  'The great theorem of Kuratowski and Wagner: this always works. Whatever can’t be flat hides the five points, or the three and three.',
  'Here is the other one as well. Leave out A. The pink and the blue points are joined three by three, along paths through B, E and F.',
  'Pull the spokes together yourself. Such a hidden copy is a proof that anyone can check.',
], [slide('s', 'shrink', 0, 10, 6)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const P = round('ABCDE', [200, 135], 105); net(g, P, all('ABCDE'), { edge: (i, e) => ({ c: on('ABCDEA', e) ? 'soft' : 'soft' }), node: () => ({ c: 'blue' }) }); [['A', 'B', 0.5], ['B', 'C', 0.35], ['B', 'C', 0.65], ['A', 'E', 0.5], ['D', 'E', 0.5], ['C', 'D', 0.5]].forEach(([a, b, f], i) => g.dot([mix(P[a][0], P[b][0], f), mix(P[a][1], P[b][1], f)], { r: 7, c: 'yellow', o: step(t, i, 6) })); say(g, 'extra points, same trouble', { o: t }); return; }
  if (k === 1) { const s = during(t, 0.2, 1), P = { ...T7, E: [mix(200, 224, s), mix(192, 160, s)], F: [mix(234, 224, s), mix(132, 160, s)] }; net(g, P, T7E, { edge: (i, e) => ({ c: same(e, 'E', 'F') ? 'yellow' : 'soft', w: same(e, 'E', 'F') ? 4 : 2, o: same(e, 'E', 'F') && s > 0.7 ? 0 : 1 }), node: (n) => ({ c: 'EF'.includes(n) ? 'yellow' : 'blue', name: s > 0.8 && 'EF'.includes(n) ? '' : n }) }); say(g, 'one edge shrinks, still flat', { c: 'green', o: t }); return; }
  const s = k === 3 ? t : k === 6 ? (v.s / 10) * t : 0, P = shrunk(s), out = k === 5 ? t : 0;
  net(g, P, PE, { edge: (i, e) => ({ c: k === 5 && !e.includes('A') ? tint('soft', 'green', t) : i > 4 && i < 10 ? 'yellow' : 'soft', w: k === 5 && !e.includes('A') ? 3 : 2, upto: k === 2 ? step(t, i, 15) : 1, o: (i > 4 && i < 10 && s > 0.65 ? 0 : 1) * (e.includes('A') ? 1 - 0.85 * out : 1) }), node: (n) => ({ c: k === 5 ? (KA.includes(n) ? tint('blue', 'pink', t) : KB.includes(n) ? 'blue' : tint('blue', 'soft', t)) : 'blue', o: n === 'A' ? 1 - 0.85 * out : 1, name: s > 0.7 ? '' : n }) });
  if (s > 0.7) Object.entries(PO).forEach(([n, p]) => g.node(n, p, { r: 14, size: 13, c: 'blue' }));
  if (k === 2) mid(g, 'yellow: the spokes', 330, 270, { c: 'yellow', o: t }); if (k === 3 && t > 0.8) mid(g, '5 points, 10 edges', 325, 270, { c: 'green' }); if (k === 4) { mid(g, 'five', 48, 34, { c: 'yellow', o: t, size: 16 }); mid(g, 'joined', 48, 54, { c: 'yellow', o: t, size: 16 }); mid(g, 'three', 348, 34, { c: 'pink', o: t, size: 16 }); mid(g, 'and three', 348, 54, { c: 'pink', o: t, size: 16 }); } if (k === 6) mid(g, s > 0.99 ? 'five, all joined' : 'keep pulling', 330, 270, { c: s > 0.99 ? 'green' : 'soft' });
});

// ---------- 26.4 Testing
const HOOP = (names, x = 130, y = 135, R = 82) => round(names, [x, y], R), arc = (P, names, i, j, [x, y], R) => { const n = names.length, a0 = (2 * Math.PI * i) / n, span = ((j - i + n) % n) * ((2 * Math.PI) / n), up = 8 + 9 * ((j - i + n) % n); return upto(41).map((s) => { const u = s / 40, a = a0 + span * u, rr = R + 4 + up * Math.min(1, Math.sin(Math.PI * u) * 1.6); return [x + rr * Math.sin(a), y - rr * Math.cos(a)]; }); };
const N7 = 'ABCDEFG', CH = [[0, 3], [1, 4], [1, 5], [3, 5], [2, 6], [0, 5], [4, 6]], alt = ([a, b], [c, d]) => (a < c && c < b && b < d) || (c < a && a < d && d < b), nm = (c, N = N7) => N[c[0]] + N[c[1]];
const colour2 = (C) => { const s = {}; let ok = true; C.forEach((_, i) => { if (s[i] !== undefined) return; s[i] = 0; const q = [i]; for (const x of q) C.forEach((_, y) => { if (!alt(C[x], C[y])) return; if (s[y] === undefined) { s[y] = 1 - s[x]; q.push(y); } else if (s[y] === s[x]) ok = false; }); }); return ok ? s : null; };
const hoop = (g, N, C, { side, flip = 1, hot = () => null, o = () => 1 } = {}) => { const P = HOOP(N), n = N.length; C.forEach((c, i) => { const out = side && side[i] === 1 ? flip : 0, col = hot(i) ?? (side ? tint('ink', side[i] ? 'yellow' : 'blue', flip) : 'ink'); if (out < 0.5) wire(g, P[N[c[0]]], P[N[c[1]]], { c: col, w: 3, o: o(i) * (1 - 2 * out) }); else g.line(c[1] - c[0] <= n / 2 ? arc(P, N, c[0], c[1], [130, 135], 82) : arc(P, N, c[1], c[0], [130, 135], 82), { c: col, w: 3, o: o(i) * (2 * out - 1) }); }); net(g, P, upto(n).map((i) => [N[i], N[(i + 1) % n]]), { node: () => ({ c: 'soft' }), edge: () => ({ w: 3 }) }); };
const clashes = (g, C, N, { side, show = 1, o = 1 } = {}) => { const P = round(C.map((_, i) => String(i)), [333, 130], C.length < 2 ? 0 : 49); C.forEach((x, i) => C.forEach((y, j) => { if (j < i && alt(x, y)) wire(g, P[i], P[j], { c: 'red', o: o * show }); })); C.forEach((c, i) => g.node(nm(c, N), P[i], { r: 15, size: 12, c: side ? (side[i] ? 'yellow' : 'blue') : 'soft', o })); };
const testing = lesson('Inside or outside the ring', [
  'How would a program decide if a graph is planar? First find a ring, and draw it as a circle. All other edges must run inside or outside.',
  'Do the ends of two chords alternate around the ring? Then they can’t be on the same side: they clash. One goes in, the other out.',
  'Make a new graph from this. Its points are the chords, and a red line means a clash.',
  ['Inside and outside are two colours. So we need a colouring with two colours, and that is easy: start anywhere and alternate.', 3.4],
  'Five points, all joined: the ring leaves five chords, and their clashes form a ring of five. Two colours fail on an odd ring. Not planar.',
  'Not only chords: whole pieces may hang on the ring. They clash in the same way. Test each piece with the ring on its own, by the same method.',
  'Add chords one by one, and watch the moment when two colours no longer suffice.',
], [slide('c', 'chords', 1, 7, 4)], (g, at, v) => {
  const k = now(at, 7), t = at(k), four = CH.slice(0, 4), side = colour2(four);
  if (k === 0) { hoop(g, N7, four, { o: (i) => step(t, i, 4) }); return; }
  if (k === 1) { hoop(g, N7, four, { hot: (i) => (i < 2 ? tint('ink', 'red', during(t, 0, 0.5)) : 'soft'), o: (i) => (i < 2 ? 1 : 0.35) }); ['A', 'B', 'D', 'E'].forEach((x, i) => mid(g, x, 270 + i * 30, 120, { size: 20, bold: true, c: i % 2 ? 'yellow' : 'blue', o: step(t, i, 4) })); mid(g, 'AD and BE alternate', 312, 155, { o: t }); return; }
  if (k === 2 || k === 3) { hoop(g, N7, four, { side: k === 3 ? side : null, flip: k === 3 ? t : 0 }); clashes(g, four, N7, { side: k === 3 && t > 0.3 ? side : null, show: k === 2 ? during(t, 0.4, 1) : 1, o: k === 2 ? during(t, 0, 0.4) : 1 }); if (k === 3) say(g, 'no crossing left', { c: 'green', o: during(t, 0.7, 1) }); return; }
  if (k === 4) { const N = 'ABCDE', C = [[0, 2], [1, 3], [2, 4], [0, 3], [1, 4]]; hoop(g, N, C, { o: (i) => step(t, i, 8) }); clashes(g, C, N, { o: during(t, 0.6, 0.8), show: during(t, 0.75, 1) }); say(g, 'five clashes in a ring', { c: 'red', o: during(t, 0.8, 1) }); return; }
  if (k === 5) { const P = HOOP(N7), piece = { x: [130, 120], y: [105, 150] }; [['A', 'x'], ['C', 'x'], ['E', 'y'], ['x', 'y']].forEach(([a, b]) => wire(g, P[a] ?? piece[a], P[b] ?? piece[b], { c: 'green', w: 3, o: t })); blob(g, Object.values(piece), { r: 22, c: 'green', o: t }); Object.values(piece).forEach((p) => g.node('', p, { r: 9, c: 'green', o: t })); net(g, P, upto(7).map((i) => [N7[i], N7[(i + 1) % 7]]), { node: (n) => ({ c: 'ACE'.includes(n) ? tint('soft', 'green', t) : 'soft' }), edge: () => ({ w: 3 }) }); mid(g, 'one piece', 315, 110, { c: 'green', size: 16, o: t }); mid(g, 'with three feet', 315, 135, { c: 'green', size: 16, o: t }); return; }
  const C = CH.slice(0, v.c), s = colour2(C); hoop(g, N7, C, { side: s, flip: s ? t : 0, hot: s ? () => null : () => 'red' }); clashes(g, C, N7, { side: s }); say(g, s ? 'planar' : 'not planar with these chords', { c: s ? 'green' : 'red', o: t });
});

// ---------- 26.5 Five colours
const KV = { n1: [180, 80], n2: [234, 118], n3: [212, 184], n4: [148, 184], n5: [126, 118], a: [250, 50], b: [325, 90], c: [330, 170], d: [272, 222], e: [280, 140], f: [80, 60], g: [70, 175] }, KE = [['n1', 'a'], ['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'n3'], ['n2', 'e'], ['e', 'b'], ['n5', 'f'], ['f', 'n1'], ['n4', 'g'], ['g', 'n5'], ['n2', 'a'], ['e', 'c']], RING = ['n1', 'n2', 'n3', 'n4', 'n5'], KC = { n1: 'blue', n2: 'pink', n3: 'yellow', n4: 'green', n5: 'red', a: 'yellow', b: 'blue', c: 'yellow', d: 'blue', e: 'green', f: 'pink', g: 'blue' }, V0 = [180, 138];
const chains = lesson('Five colours, and at most one swap', [
  'A flat map always has a point with at most 5 neighbours. Take it out, colour the rest, then put it back. Can it get one of five colours?',
  'If a colour is missing around it, yes. The only trouble: five neighbours with five different colours.',
  'Try to free blue. Follow blue and yellow points from the blue neighbour. If this chain never gets to the yellow neighbour, swap the two colours on it.',
  'The chain may well arrive at the yellow neighbour. Then a swap would only make that one blue. No gain.',
  'But now the chain and the centre close a loop. The pink neighbour is locked in, and the green one is outside.',
  'So a pink and green chain can’t join these two: it would have to cross the loop, and nothing crosses on a flat map. Swap there. Pink is free.',
  'So five colours always do, and this is a fast method. Four are enough too, but every proof so far needs a computer for hundreds of cases.',
  'Break the blue and yellow chain or close it, and see which swap saves the day.',
], [slide('k', 'chain', 0, 1, 1, 1, (x) => (x ? 'closed' : 'broken'))], (g, at, v) => {
  const k = now(at, 8), t = at(k), closed = k === 7 ? v.k === 1 : k >= 3, C = { ...KC }, swap1 = (k === 2 || (k === 7 && !closed)) && t > 0.6, swap2 = (k === 5 || (k === 7 && closed)) && t > 0.5; if (swap1) { C.n1 = 'yellow'; C.a = 'blue'; C.b = 'yellow'; } if (swap2 || k === 6) { C.n2 = 'green'; C.e = 'pink'; }
  const mid0 = swap1 ? 'blue' : swap2 || k === 6 ? 'pink' : k === 1 && t > 0.6 ? 'soft' : 'soft', chain = ['n1', 'a', 'b', ...(closed ? ['c', 'd', 'n3'] : [])], lit = (e) => k >= 2 && k !== 6 && on(chain, e), E = KE.filter((e) => closed || !same(e, 'b', 'c')), loop = k >= 4 && k !== 6 && closed;
  if (loop) g.poly([V0, KV.n1, KV.a, KV.b, KV.c, KV.d, KV.n3], { c: 'yellow', w: 0, fill: 0.13, o: k === 4 ? t : 1 });
  net(g, KV, E, { edge: (i, e) => ({ c: lit(e) ? 'ink' : 'soft', w: lit(e) ? (k === 2 || k === 3 ? 2 + 2 * step(t, chain.indexOf(e[0]), 6) : 4) : 1.5 }), node: (n) => ({ c: C[n], name: '', o: k === 0 ? 0.35 + 0.65 * during(t, 0.3, 0.8) : 1 }) }); const back = k === 0 ? 1 - 0.75 * during(t, 0, 0.3) : k === 1 ? 0.25 + 0.75 * t : 1; RING.forEach((n) => wire(g, V0, KV[n], { c: loop && 'n1 n3'.includes(n) ? 'ink' : 'soft', w: loop && 'n1 n3'.includes(n) ? 4 : 2, o: back })); g.node(mid0 === 'soft' ? '?' : '', V0, { r: 14, c: mid0, o: back });
  if (loop && k < 6) { g.circle(KV.n2, 18, { c: 'pink', w: 2, o: t }); g.circle(KV.n4, 18, { c: 'green', w: 2, o: t }); }
  const line = ['', 'five neighbours, five colours', swap1 ? 'swapped: blue is free' : 'the chain stops', 'the chain arrives', 'one inside, one outside', swap2 ? 'swapped: pink is free' : 'the second chain is trapped', '', swap1 ? 'swap blue and yellow: blue is free' : swap2 ? 'swap pink and green: pink is free' : ''][k]; if (line) say(g, line, { o: t }); if (k === 6) mid(g, '5 colours: one page. 4 colours: 633 cases', 200, 276, { c: 'yellow', o: t });
});

void plate;
export default { 26.1: count, 26.2: dual, 26.3: hidden, 26.4: testing, 26.5: chains };
