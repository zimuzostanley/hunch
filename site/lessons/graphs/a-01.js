// Chapter 1: degrees, two colours, trees, storage, implicit graphs, walks and paths.
import { arrow, back, blob, during, far, film, hops, left, letter, link, mix, near, node, one, range, right, row, say, seg, slide, sum, tint, web } from './a-lib.js';

// ---------- 1.1 The handshake lemma
const H = { A: [70, 60], B: [190, 40], C: [320, 70], D: [60, 180], E: [200, 150], F: [325, 190] }, HE = [['A', 'B'], ['B', 'C'], ['A', 'E'], ['B', 'E'], ['D', 'E'], ['E', 'F'], ['C', 'F'], ['A', 'D'], ['C', 'E'], ['D', 'F']];
const handshake = film('Count the ends of the edges', [
  'Write on each vertex how many edges meet there: its degree. Can the six numbers be anything at all?',
  'Cut every edge in the middle. Each half now belongs to the one vertex it touches.',
  'A vertex of degree 3 holds 3 halves. So adding up the degrees counts all the halves.',
  'But every edge was cut into exactly 2. The degrees must add up to twice the number of edges.',
  'That total is even. The even degrees are an even part of it, so what the odd vertices hold is even too.',
  'An odd number of odd numbers has an odd sum. So the vertices of odd degree always come in an even number.',
  'Add the edges one at a time. Each one changes two vertices, so odd ones appear and vanish two at a time.',
], [slide('m', 'edges', 0, 10, 7)], (g, at, v) => {
  const m = at(6) ? v.m : 7, E = HE.slice(0, m), d = Object.fromEntries(Object.keys(H).map((x) => [x, near(E, x).length])), gap = 0.12 * at(1) * (1 - at(6)), pull = 0.55 * at(2) * (1 - at(3)), odd = Math.max(at(4), at(6)), O = Object.keys(H).filter((x) => d[x] % 2);
  E.forEach(([a, b]) => [[a, b], [b, a]].forEach(([x, y]) => link(g, H[x], mix(H[x], H[y], (0.5 - gap) * (1 - pull)), { c: tint('soft', 'blue', at(1) * (1 - at(6))), w: 3, o: at(0) })));
  for (const x in H) { const isOdd = d[x] % 2; node(g, String(d[x]), H[x], { r: 15, size: 15, o: at(0), c: isOdd ? tint('soft', 'yellow', odd) : 'soft' }); }
  const s = Object.values(d).filter(Boolean);
  say(g, `${s.length ? s.join(' + ') : '0'} = ${sum(s)}`, 200, 234, { size: 16, o: at(2) }); say(g, `2 × ${m} edges = ${2 * m}`, 200, 258, { size: 16, c: 'blue', o: at(3) }); say(g, `${O.length} odd ${O.length === 1 ? 'vertex' : 'vertices'}`, 200, 282, { size: 15, c: 'yellow', o: Math.max(at(5), at(6)) });
});

// ---------- 1.2 Odd cycles
const B = { R: [200, 34], a: [110, 92], b: [290, 92], c: [60, 160], d: [150, 160], e: [250, 160], f: [340, 160], h: [105, 226], k: [295, 226] }, BE = [['R', 'a'], ['R', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'e'], ['b', 'f'], ['c', 'h'], ['d', 'h'], ['e', 'k'], ['f', 'k']], EXTRA = [['d', 'e'], ['a', 'b'], ['d', 'b'], ['h', 'k'], ['c', 'd']];
const oddCycle = film('Why only an odd loop blocks two colours', [
  'Can every vertex be blue or yellow, so that each edge joins two different colours?',
  'Colour one vertex. Its neighbours have no choice, nor have theirs. The first colour decides everything.',
  'So a vertex’s colour only says whether its distance from the top is even or odd.',
  'Now add an edge inside one level. Both its ends already have the same colour.',
  'Follow the two shortest routes back up to where they first meet. They climb the same number of levels.',
  'Two equal routes and one edge: the loop has an odd length. Round it, two colours cannot alternate.',
  'So two colours fail exactly when there is an odd loop. Try other edges: only one within a level makes trouble.',
], [slide('x', 'extra edge', 0, 4, 0, 1, (i) => EXTRA[i].join('–'))], (g, at, v) => {
  const { d, up } = hops(BE, 'R'), ex = EXTRA[at(6) ? v.x : 0], deep = at(1) * 4, bad = d[ex[0]] === d[ex[1]], P = B, show = at(3), way = (x) => back(up, x), p = way(ex[0]), q = way(ex[1]), meet = p.filter((x) => q.includes(x)).at(-1), legs = [p, q].map((w) => w.slice(w.indexOf(meet)).reverse()), n = legs[0].length + legs[1].length - 1, t = Math.max(at(4), at(6));
  range(4).forEach((k) => { say(g, `${k}`, 20, [34, 92, 160, 226][k], { c: 'soft', o: at(2) }); g.line([[36, [34, 92, 160, 226][k]], [384, [34, 92, 160, 226][k]]], { c: 'faint', w: 1, o: at(2) }); });
  web(g, P, BE, { edge: () => ({ o: at(0) }), vertex: false });
  if (show) { legs.forEach((w) => w.slice(1).forEach((x, i) => link(g, P[w[i]], P[x], { c: 'pink', w: 5, o: t, upto: seg(t, i, w.length - 1) }))); link(g, P[ex[0]], P[ex[1]], { c: bad ? 'red' : 'green', w: 4, upto: show }); }
  for (const x in P) { node(g, '', P[x], { c: deep >= d[x] - 0.3 && at(1) ? (d[x] % 2 ? 'yellow' : 'blue') : 'soft', o: at(0) }); say(g, x, P[x][0], P[x][1], { c: 'back', bold: true, o: at(6) }); }
  say(g, bad ? `${legs[0].length - 1} + ${legs[1].length - 1} + 1 = ${n}: odd, two colours fail` : `${legs[0].length - 1} + ${legs[1].length - 1} + 1 = ${n}: even, the colours still work`, 200, 274, { size: 15, c: bad ? 'red' : 'green', o: at(5) });
});

// ---------- 1.3 Trees
const TP = { A: [80, 60], B: [190, 50], C: [300, 70], D: [50, 160], E: [150, 150], F: [250, 160], G: [350, 170], H: [110, 240], I: [220, 245] }, TE = [['A', 'E'], ['B', 'E'], ['E', 'F'], ['C', 'F'], ['F', 'G'], ['D', 'E'], ['E', 'H'], ['F', 'I']], KEYS = Object.keys(TP);
const tree = film('Why a tree has one edge fewer than vertices', [
  'Connected, and no loop anywhere: a tree. This one has 9 vertices. How many edges must it have?',
  'Pick one vertex as the root. From every other vertex there is exactly one way to it, since a second way would close a loop.',
  'Let each vertex own the first edge on its way to the root. Watch the edges being claimed.',
  'No edge is claimed twice: it is the first edge only for its far end. No edge is left over. So 9 vertices, less the root, make 8 edges.',
  'One edge more must join two vertices that already have a way between them. A loop appears.',
  'One edge fewer, and somebody’s only way is gone. The tree falls in two. A tree has nothing to spare.',
  'Choose another root. Every vertex claims anew, yet the count never changes.',
], [slide('r', 'root', 0, 8, 5, 1, (i) => KEYS[i])], (g, at, v) => {
  const root = at(6) ? KEYS[v.r] : 'F', { up, d, q } = hops(TE, root), end = at(6), own = Math.max(at(2), end), kids = q.slice(1), more = at(4) * (1 - during(at(5), 0, 0.3)), cut = at(5) * (1 - end), lost = (x) => back(up, x).includes('E');
  const P = Object.fromEntries(KEYS.map((x) => [x, cut && lost(x) ? [TP[x][0] - 16 * cut, TP[x][1] + 6 * cut] : TP[x]]));
  link(g, P.H, P.I, { c: 'red', w: 4, upto: more, o: more }); if (more > 0) { link(g, P.E, P.F, { c: 'red', w: 7, o: 0.45 * more }); link(g, P.E, P.H, { c: 'red', w: 7, o: 0.45 * more }); link(g, P.F, P.I, { c: 'red', w: 7, o: 0.45 * more }); }
  TE.forEach(([a, b]) => { const x = d[a] > d[b] ? a : b, y = x === a ? b : a, t = seg(own, kids.indexOf(x), kids.length), gone = cut && x === 'E' ? 1 - cut : 1; link(g, P[x], P[y], { c: 'soft', w: 2, o: at(0) * gone }); if (t > 0 && gone > 0) { const u = between1(P[x], P[y]); g.arrow(u[0], u[1], { c: 'yellow', w: 3.5, upto: t, o: gone }); } });
  if (at(1) && !own) { const w = back(up, 'H').reverse(); w.slice(1).forEach((x, i) => link(g, P[w[i]], P[x], { c: 'blue', w: 5, upto: seg(at(1), i, w.length - 1), o: 1 - at(2) })); }
  KEYS.forEach((x) => node(g, x, P[x], { o: at(0), c: x === root ? (at(1) ? 'blue' : 'soft') : seg(own, kids.indexOf(x), kids.length) > 0.5 ? 'yellow' : 'soft' }));
  say(g, `${Math.round(own * 8)} claimed edges`, 200, 282, { size: 15, c: 'yellow', o: own * (1 - at(4) * (1 - end)) }); say(g, cut ? '7 edges: two pieces' : '9 edges: a loop', 200, 282, { size: 15, c: 'red', o: Math.max(more, cut) }); say(g, '9 vertices − 1 root', 200, 20, { size: 14, c: 'soft', o: Math.max(at(3) * (1 - at(4)), end) });
});
function between1(a, b) { const d = far(a, b), k = 16 / d; return [mix(a, b, k), mix(a, b, 1 - k)]; }

// ---------- 1.4 Storage: matrix, lists, CSR
const SP = { 0: [56, 56], 1: [150, 40], 2: [140, 134], 3: [48, 150], 4: [100, 212] }, SE = [[0, 1], [0, 2], [1, 2], [2, 3], [3, 0], [4, 3], [2, 4]];
const storage = film('From a table of cells to two flat lists', [
  'How should a computer keep this graph? The first idea: a table with a cell for every pair.',
  'Is there an edge from 2 to 4? One look at one cell. That is the strength of the matrix.',
  'Who are the neighbours of 0? Now the whole row must be read, mostly to find nothing.',
  'So keep only the cells that hold something. Each row shrinks to the list of its neighbours.',
  'Lay the lists end to end in one block. Nothing is wasted, but where does each vertex begin?',
  'Add up the lengths of the earlier lists. Five starts and one end, and any neighbour list is a slice.',
  'Change the number of vertices, with 6 neighbours each. The table grows like the square, the lists like a line.',
], [slide('n', 'vertices', 10, 200, 40, 10)], (g, at, v) => {
  const end = at(6), o = 1 - end, adj = range(5).map((i) => SE.filter((e) => e[0] === i).map((e) => e[1]).sort()), head = range(6).map((i) => sum(adj.slice(0, i).map((l) => l.length))), S = 26, X = 232, Y = 44;
  web(g, SP, SE, { directed: true, o, edge: ([a, b]) => ({ o: at(0), c: a === 2 && b === 4 ? tint('soft', 'yellow', at(1) * (1 - at(2))) : a === 0 ? tint('soft', 'yellow', at(2) * (1 - at(3))) : 'soft', w: 2 }), vertex: () => ({ o: at(0) }) });
  if (o > 0) { const flat = at(4), shrink = at(3); let k = 0;
    range(5).forEach((i) => { left(g, String(i), X - 18, Y + i * S + S / 2, { c: 'soft', o: at(0) * o * (1 - flat) }); say(g, String(i), X + i * S + S / 2, Y - 12, { c: 'soft', o: at(0) * o * (1 - shrink) });
      range(5).forEach((j) => { const one1 = adj[i].includes(j), slot = adj[i].indexOf(j), n = one1 ? k++ : 0, from = [X + j * S, Y + i * S], list = [X + slot * S, Y + i * S], line = [178 + n * 28, 232], p = one1 ? mix(mix(from, list, shrink), line, flat) : from, read = (i === 2 && j === 4 && at(1) && !at(2)) || (i === 0 && at(2) && !at(3) && during(at(2), j / 6, (j + 1) / 6) > 0.4); g.rect(p[0], p[1], S - 2, S - 2, { c: read ? 'yellow' : one1 ? 'blue' : 'soft', fill: read ? 0.4 : one1 ? 0.3 : 0.05, w: 1.2, o: at(0) * o * (one1 ? 1 : 1 - shrink) }); say(g, shrink > 0.5 ? String(j) : one1 ? '1' : '0', p[0] + S / 2 - 1, p[1] + S / 2 - 1, { o: at(0) * o * (one1 ? 1 : (1 - shrink) * 0.6), c: one1 ? 'ink' : 'soft' }); }); });
    head.forEach((h, i) => { const x = i < 5 ? 178 + h * 28 : 178 + 7 * 28, t = seg(at(5), i, 6); if (t > 0) { const bx = 178 + i * 32; g.rect(bx, 176, 28, 24, { c: 'green', fill: 0.2, w: 1.2, o: t * o }); say(g, String(h), bx + 14, 188, { o: t * o }); say(g, i < 5 ? String(i) : 'end', bx + 14, 164, { c: 'soft', size: 12, o: t * o }); g.arrow([bx + 14, 201], [x + 12, 230], { c: 'green', w: 1.5, upto: t, o: o * 0.8 }); } }); left(g, 'neighbours, end to end', 178, 272, { c: 'blue', o: flat * o }); }
  if (end) { const n = v.n, a = n * n, b = n + 6 * n, F = 200, y = (c) => 250 - (c * 200) / (F * F), x = (k) => 60 + (k * 300) / F; g.line([[60, 40], [60, 250], [368, 250]], { c: 'soft', w: 1.5, o: end }); g.line(range(41).map((i) => [x(i * 5), y((i * 5) ** 2)]), { c: 'yellow', w: 3, o: end }); g.line([[x(0), y(0)], [x(200), y(1400)]], { c: 'blue', w: 3, o: end }); g.dot([x(n), y(a)], { c: 'yellow', o: end }); g.dot([x(n), y(b)], { c: 'blue', o: end }); left(g, `table: ${a.toLocaleString('en-GB')} cells`, 78, 52, { c: 'yellow', size: 15, o: end }); left(g, `lists: ${b.toLocaleString('en-GB')} entries`, 78, 76, { c: 'blue', size: 15, o: end }); left(g, a > b ? `the table is ${one(a / b)} times as large` : 'the table is the smaller one', 78, 100, { size: 14, o: end }); say(g, `${n} vertices`, 214, 274, { c: 'soft', o: end }); }
});

// ---------- 1.5 Implicit graphs
const implicit = film('A graph that nobody ever stores', [
  'A lock with three switches. Flip one switch at a time. Fewest flips from 000 to 111?',
  'Each setting is a vertex, each flip an edge. But nobody has drawn this graph. There is only the rule: flip one bit.',
  'Ask the rule for the neighbours of 000. Three settings come into being, all one flip away.',
  ['Ask it about each of those. Settings already seen are not made again, so the search remembers what it has met.', 4],
  'The level of a setting is its number of ones. The goal appears at level 3, and no search could be quicker.',
  'The graph was made while it was searched. Here all of it was needed, because the goal lay farthest away. A nearer goal stops the search early.',
  'Each extra switch doubles the whole graph. The settings within 3 flips grow far more slowly, and a search for something near sees only those.',
], [slide('k', 'switches', 3, 40, 10)], (g, at, v) => {
  const end = at(6), o = 1 - end, name = (x) => x.toString(2).padStart(3, '0'), ones = (x) => name(x).split('1').length - 1, lev = range(4).map((k) => range(8).filter((x) => ones(x) === k)), P = range(8).map((x) => { const l = lev[ones(x)]; return [56 + ones(x) * 96, 138 + (l.indexOf(x) - (l.length - 1) / 2) * 66]; }), born = (x) => (x === 0 ? at(0) : ones(x) === 1 ? seg(at(2), lev[1].indexOf(x), 3) : ones(x) === 2 ? seg(at(3), lev[2].indexOf(x), 3) : at(4)), ghost = at(1) * (1 - at(2));
  if (o > 0) { range(8).forEach((x) => range(3).forEach((b) => { const y = x ^ (1 << b); if (y < x) return; const e = [P[x], P[y]]; link(g, e[0], e[1], { c: 'faint', w: 2, o: ghost * o }); link(g, e[0], e[1], { c: 'blue', w: 2.5, upto: born(y), o: Math.min(1, born(y)) * o }); }));
    range(8).forEach((x) => { const s = Math.max(born(x), ghost * 0.35); g.rect(P[x][0] - 20, P[x][1] - 13, 40, 26, { c: 'back', fill: 1, w: 0, o: s ? o : 0 }); g.rect(P[x][0] - 20, P[x][1] - 13, 40, 26, { c: x === 7 && at(4) ? 'yellow' : born(x) > 0 ? 'blue' : 'soft', fill: 0.25, w: 1.5, o: s * o }); say(g, name(x), P[x][0], P[x][1], { size: 15, o: s * o }); });
    range(4).forEach((k) => say(g, `${k} ${k === 1 ? 'flip' : 'flips'}`, 56 + k * 96, 250, { c: 'soft', o: (k ? at([0, 2, 3, 4][k]) : at(2)) * o })); say(g, 'the rule: flip any one bit', 200, 22, { c: 'soft', o: at(1) * o }); say(g, `${range(8).filter((x) => born(x) > 0.5).length} of 8 settings made so far`, 200, 280, { c: 'yellow', o: at(5) * o }); }
  if (end) { const k = v.k, all = 2 ** k, few = 1 + k + (k * (k - 1)) / 2 + (k * (k - 1) * (k - 2)) / 6, lg = (x) => (Math.log10(x) / 12.2) * 300, big = (x) => (x < 1e6 ? x.toLocaleString('en-GB') : x < 1e9 ? `${one(x / 1e6)} million` : x < 1e12 ? `${one(x / 1e9)} billion` : `${one(x / 1e12)} million million`); [[all, 'every setting', 'yellow', 70], [few, 'within 3 flips', 'blue', 160]].forEach(([x, w, c, y]) => { left(g, w, 50, y, { c, o: end }); g.rect(50, y + 14, lg(x) + 2, 22, { c, fill: 0.7, w: 0, o: end }); left(g, big(x), 50, y + 52, { size: 16, o: end }); }); left(g, 'each mark is ten times the one before', 50, 262, { c: 'soft', o: end }); range(13).forEach((i) => g.line([[50 + (i / 12.2) * 300, 244], [50 + (i / 12.2) * 300, 250]], { c: 'soft', w: 1.5, o: end })); }
});

// ---------- 1.6 Walks and paths
const WP = { A: [44, 150], B: [120, 150], C: [196, 150], D: [272, 150], E: [352, 150], F: [150, 60], G: [230, 60], H: [234, 222] }, WE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['C', 'F'], ['F', 'G'], ['G', 'C'], ['D', 'H'], ['C', 'H']], WALK = ['A', 'B', 'C', 'G', 'F', 'C', 'D', 'H', 'C', 'D', 'E'];
const splice = (w, n) => { let p = [...w]; for (let k = 0; k < n; k++) { const i = p.findIndex((x, j) => p.lastIndexOf(x) > j); if (i < 0) break; const x = p[i], j = p.indexOf(x, i + 1); p = [...p.slice(0, i), ...p.slice(j)]; } return p; };
const paths = film('Every walk has a path inside it', [
  ['Somebody wanders from A to E. Ten steps, and some corners are passed more than once.', 4],
  'Look at C. The walk is at C, leaves, and comes back to C. Between those two visits it achieved nothing.',
  'Cut that piece out. What remains still joins up, because both cuts were made at the same corner.',
  'Still a repeated corner? Cut again. Each cut makes the walk shorter, so this has to stop.',
  'When no corner repeats, it is a path. So if a walk from A to E exists, a path does too.',
  'And a shortest walk cannot be cut at all. It is already a path. That is why searches may ignore loops.',
  'Make the cuts one at a time and count the steps that are left.',
], [slide('k', 'cuts made', 0, 2, 0)], (g, at, v) => {
  const end = at(6), k = end ? v.k : at(3) > 0.5 ? 2 : at(2) > 0.5 ? 1 : 0, w = splice(WALK, k), next = splice(WALK, k + 1), i = w.findIndex((x, j) => w.lastIndexOf(x) > j), j = i < 0 ? -1 : w.indexOf(w[i], i + 1), mark = end ? 1 : at(1), full = k === 0 && !at(1) ? at(0) : 1;
  web(g, WP, WE, { edge: () => ({ c: 'faint', w: 4 }), vertex: false });
  const fade = end ? 1 : at(2) > 0.5 && at(2) < 1 && k === 1 ? 2 * at(2) - 1 : at(3) > 0.5 && at(3) < 1 ? 2 * at(3) - 1 : 1, going = !end && ((at(2) > 0 && at(2) <= 0.5 && 1 - 2 * at(2)) || (at(3) > 0 && at(3) <= 0.5 && 1 - 2 * at(3))), run = at(5) * (1 - end); if (run > 0) w.slice(1).forEach((x, n) => { const t = run * (w.length - 1) - n; if (t >= 0 && t < 1) g.dot(mix(WP[w[n]], WP[x], t), { c: 'green', r: 19, ring: true, w: 3 }); });
  const seen = {}; w.slice(1).forEach((x, n) => { const a = w[n], key = [a, x].sort().join(''), m = (seen[key] = (seen[key] ?? 0) + 1) - 1, P = WP[a], Q = WP[x], d = far(P, Q), s = (a < x ? 1 : -1) * (5 * m), off = [(s * (Q[1] - P[1])) / d, (-s * (Q[0] - P[0])) / d], loop = n >= i && n < j; g.arrow([mix(P[0], Q[0], 15 / d) + off[0], mix(P[1], Q[1], 15 / d) + off[1]], [mix(Q[0], P[0], 15 / d) + off[0], mix(Q[1], P[1], 15 / d) + off[1]], { c: loop && i >= 0 && mark ? tint('blue', 'red', mark) : i < 0 ? tint('blue', 'green', Math.max(at(4), end)) : 'blue', w: 3, o: loop && i >= 0 && going !== false ? going : loop || i < 0 ? 1 : 0.4 + 0.6 * fade, upto: seg(full, n, w.length - 1) }); });
  for (const x in WP) node(g, x, WP[x], { c: x === 'A' || x === 'E' ? 'yellow' : mark && i >= 0 && x === w[i] ? 'red' : 'soft' });
  say(g, w.join(' '), 200, 278, { size: 15, o: at(0) }); left(g, `${w.length - 1} steps`, 20, 24, { size: 15, c: 'blue', o: at(0) }); right(g, i < 0 ? 'no corner repeats: a path' : `next cut removes ${w.length - next.length}`, 380, 24, { size: 14, c: i < 0 ? 'green' : 'red', o: i < 0 ? Math.max(at(4), end) : Math.max(at(1), end) }); say(g, 'nothing left to cut', 200, 254, { size: 14, c: 'green', o: run });
});

export default { '1.1': handshake, '1.2': oddCycle, '1.3': tree, '1.4': storage, '1.5': implicit, '1.6': paths };
