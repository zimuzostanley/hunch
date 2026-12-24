// Chapter 22: storing graphs, and why the two searches are right.
import { box, clamp, comma, during, lesson, lg, link, mid, mix, net, now, plate, slide, step, total, upto, wire, words } from './b-lib.js';
import { adjacency, bfs, dfs } from '../../books/algorithms/b-lib.js';

const SIX = { 1: [70, 40], 2: [30, 100], 3: [110, 100], 4: [30, 170], 5: [110, 170], 6: [70, 230] }, WIRES = [[1, 2], [1, 3], [2, 4], [3, 4], [3, 5], [4, 6], [5, 6]];
const joined = (i, j) => WIRES.some(([a, b]) => (a === i && b === j) || (a === j && b === i));

const store = lesson('Two ways to write a graph down', [
  'Six dots, seven lines. A program can’t look at a picture. How should it be written down?',
  ['One way: a grid with a cell for every pair. Each line fills two cells, since it joins 1 to 2 and also 2 to 1.', 4],
  'Look at what is empty. 36 cells, and only 14 say anything. The rest record that two dots are not joined.',
  ['Throw the empty cells away and push the rest together. What is left is a list of neighbours for each dot.', 4],
  'Every line sits in exactly two lists. So the lists hold 2E entries, plus one header per dot: V + 2E.',
  'The price: “are 3 and 6 joined?” is one look in the grid, but in the lists you must read through a row.',
  'Now let every dot have 6 neighbours, and add dots. The lists grow in step. The grid grows with the square.',
], [slide('v', 'dots', 7, 60, 20)], (g, at, v) => {
  const k = now(at, 7), end = at(6), o = 1 - end, pack = at(3), C = 30, X0 = 190, Y0 = 46, asked = at(5) * o;
  const hot = k === 1 ? Math.min(6, Math.floor(at(1) * 7)) : -1;
  net(g, SIX, WIRES, { o, edge: (i) => ({ c: i === hot || (asked && 0) ? 'yellow' : 'soft', w: i === hot ? 5 : 2.5, upto: step(at(0), i, 7) }), node: (n) => ({ c: asked && (n === '3' || n === '6') ? 'yellow' : 'blue' }) });
  const grid = during(at(1), 0, 0.15) * o; for (let i = 1; i <= 6; i++) {
    mid(g, i, X0 - 14, Y0 + (i - 0.5) * C, { c: asked && i === 3 ? 'yellow' : 'soft', o: grid }); mid(g, i, X0 + (i - 0.5) * C, Y0 - 14, { c: asked && i === 6 ? 'yellow' : 'soft', o: grid * (1 - pack) }); let slot = 0;
    for (let j = 1; j <= 6; j++) { const on = joined(i, j), e = WIRES.findIndex(([a, b]) => (a === i && b === j) || (a === j && b === i)), full = on ? (k === 1 ? during(at(1), e / 7, (e + 0.6) / 7) : at(1)) : 0, x = X0 + mix(j - 1, slot, on ? pack : 0) * C, y = Y0 + (i - 1) * C, seek = asked && i === 3 && on && during(at(5), slot / 4, (slot + 1) / 4) > 0.3; if (on) slot++;
      g.rect(x + 1, y + 1, C - 2, C - 2, { c: seek ? 'yellow' : on && full > 0 ? 'blue' : k === 2 ? 'red' : 'soft', w: 1.2, fill: on ? 0.05 + 0.5 * full : k === 2 ? 0.05 + 0.2 * at(2) : 0.05, o: grid * (on ? 1 : 1 - pack) }); if (on) mid(g, pack > 0.5 ? j : 1, x + C / 2, y + C / 2, { o: grid * full }); }
  }
  const say = ['', '', '36 cells, 14 used', '', '6 headers + 2 × 7 = 20 entries', 'row 3 holds 1, 4 and 5: no 6', ''][k]; mid(g, say, X0 + 86, 252, { c: k === 2 ? 'red' : 'yellow', size: 15, bold: true, o: Math.max(at(2) * (k === 2), at(4) * (k === 4), at(5) * (k === 5)) * o });
  if (end > 0) { const n = Math.round(v.v), L = n + 6 * n, M = n * n, S = 210 / 3600; for (const [x, val, c, s] of [[120, L, 'blue', 'lists'], [280, M, 'red', 'grid']]) { const t = val * S; g.rect(x - 40, 250 - t, 80, t, { c, w: 1.5, fill: 0.45, o: end }); mid(g, comma(val), x, 238 - t, { size: 16, bold: true, c, o: end }); mid(g, s, x, 266, { c: 'soft', o: end }); } mid(g, L === M ? 'exactly level at 7 dots: here every pair is joined' : `the grid holds ${(M / L).toFixed(1)} times as much`, 200, 288, { size: 14, c: 'yellow', o: end }); }
});

// ---------- The queue
const RINGS = { s: [60, 106], a: [150, 56], b: [150, 156], c: [240, 41], d: [240, 106], e: [240, 171], f: [330, 66], h: [330, 146] }, ROADS = [['s', 'a'], ['s', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['d', 'f'], ['d', 'h'], ['e', 'h'], ['c', 'd']];
const FLOOD = (() => { const V = Object.keys(RINGS), adj = adjacency(V, ROADS), B = bfs(adj, 's'), states = [{ q: ['s'], out: [] }]; const seen = new Set(['s']); let q = ['s'], out = []; while (q.length) { const u = q[0], add = adj[u].filter((x) => !seen.has(x)); add.forEach((x) => seen.add(x)); q = [...q.slice(1), ...add]; out = [...out, u]; states.push({ q, out, u, add }); } return { ...B, states }; })();
const queue = lesson('The waiting line holds two rings at most', [
  'Start at $s$. Found dots wait in a line, and the one that has waited longest leaves first. $s$ is marked 0.',
  ['Take out $s$. Its neighbours have not been seen, so they join at the back, marked 1.', 3],
  ['Keep going. Whoever leaves adds its unseen neighbours at the back, marked one more than itself.', 6],
  ['Run it again and watch only the marks in the line. They never go down, and never show three different numbers.', 7],
  'Here is why. The front leaves with mark 1. Newcomers get 2 and go behind everyone. All who waited are 1 or 2 already.',
  'So every 1 leaves before any 2. A dot is found by its nearest neighbour first, and its first mark is the true distance.',
  'Step through it. Each dot joins the line once and each road is looked at twice, so the work is V + 2E.',
], [slide('t', 'taken out', 0, 8, 5)], (g, at, v) => {
  const k = now(at, 7), t = k === 6 ? mix(3, v.t, at(6)) : k === 0 ? 0 : k === 1 ? at(1) : k === 2 ? 1 + 7 * at(2) : k === 3 ? (at(3) < 1 ? 8 * at(3) : 8) : k === 4 ? 1 + during(at(4), 0.1, 0.9) : 3, i = Math.min(8, Math.floor(t + 1e-9)), f = t - i, S = FLOOD.states[i], N = FLOOD.states[i + 1], waiting = f > 0 && N ? S.q.concat(N.add) : S.q, gone = new Set(S.out), known = new Set([...S.out, ...waiting]);
  const tint = ['green', 'yellow', 'pink', 'blue'], fresh = (x) => (f > 0 && N?.add.includes(x) ? during(f, 0.2, 0.9) : 1);
  net(g, RINGS, ROADS, { o: k === 0 ? at(0) : 1, edge: (j, e) => { const u = N?.u, hit = f > 0 && e.includes(u); return { c: hit ? 'ink' : 'soft', w: hit ? 4 : 1.8, o: 0.8 }; }, node: (x) => (known.has(x) ? { c: tint[FLOOD.d[x]], o: fresh(x), tag: FLOOD.d[x], off: x === 's' ? [0, 25] : [0, -23], tagc: tint[FLOOD.d[x]], fill: !gone.has(x) } : { c: 'soft', fill: false }) });
  words(g, 'front', 20, 200, { c: 'soft', size: 13 }); g.line([[18, 212], [382, 212]], { c: 'faint', w: 2 }); g.line([[18, 256], [382, 256]], { c: 'faint', w: 2 });
  waiting.forEach((x, j) => { const out = f > 0 && j === 0, a = during(f, 0, 0.5), y = out ? mix(234, 285, a) : 234, slot = f > 0 ? j - (j > 0 ? during(f, 0.4, 1) : 0) : j, o = out ? 1 - a : fresh(x); box(g, [44 + slot * 48, y], 40, 32, `${x} ${FLOOD.d[x]}`, { c: tint[FLOOD.d[x]], fill: 0.35, o, size: 15 }); });
  const marks = [...new Set(waiting.map((x) => FLOOD.d[x]))]; if (k === 3 || k === 6) words(g, waiting.length ? `marks in the line: ${marks.join(' and ')}` : 'the line is empty: every dot has its distance', 20, 280, { c: 'yellow', size: 14 }); if (k === 5) words(g, 'every 1 before any 2, every 2 before any 3', 20, 280, { c: 'yellow', size: 14, o: at(5) }); if (k === 5) S.q.forEach((x, j) => { if (j < S.q.length - 1) g.arrow([64 + j * 48, 205], [84 + j * 48, 205], { c: 'yellow', w: 2, upto: at(5) }); });
});

// ---------- The clock of a depth-first search
const SITE = { 1: [50, 34], 2: [50, 110], 4: [130, 72], 3: [130, 142], 5: [230, 60], 6: [320, 60] }, ONEWAY = [[1, 2], [1, 4], [2, 3], [3, 1], [4, 3], [5, 4], [5, 6]].map((e) => e.map(String));
const D = (() => { const V = ['1', '2', '3', '4', '5', '6'], adj = adjacency(V, ONEWAY, true); return dfs(V, adj); })();
const clockLesson = lesson('Down, and back up again', [
  ['A second way to explore. From 1, follow an arrow to a dot not yet seen, then at once another from there. A clock ticks at each arrival.', 4],
  ['At 3 the only arrow leads to a dot already seen. Dead end: tick again as 3 is finished, and step back.', 4],
  ['Carry on: back up, try the next arrow, down again. When 1 is finished, start afresh at a dot not yet seen.', 6],
  'Draw each dot’s stay as a bar, from its arrival to its finish. Bars lie inside bars, or side by side. They never cross.',
  'Why not? To cross, 1 would have to finish while 2 is still open. But 1 is waiting for 2 to come back. Last in, first out.',
  'So the bars hold the whole tree: 3 lies inside 2, and 2 inside 1, exactly because 3 was reached from 2 and 2 from 1.',
  'Move the clock. The dots that are open form one path, from the start to where the search stands.',
], [slide('t', 'clock', 0, 12, 4)], (g, at, v) => {
  const k = now(at, 7), t = k === 6 ? mix(12, v.t, at(6)) : k === 0 ? 3 * at(0) : k === 1 ? 3 + 2 * at(1) : k === 2 ? 5 + 7 * at(2) : 12, V = Object.keys(D.d), T = (x) => 60 + x * 26, row = { 1: 184, 2: 208, 3: 232, 4: 208, 5: 184, 6: 208 }, open = V.filter((x) => D.d[x] <= t && D.f[x] > t), state = (x) => (D.d[x] > t ? 0 : D.f[x] > t ? 1 : 2);
  const focus = k === 5 ? ['1', '2', '3'] : null; net(g, SITE, ONEWAY, { directed: true, edge: (i, [a, b]) => { const tree = D.pi[b] === a && D.d[b] <= t; return { c: tree ? 'yellow' : 'soft', w: tree ? 4 : 1.8, o: focus && !(focus.includes(a) && focus.includes(b) && tree) ? 1 - 0.7 * at(5) : 1 }; }, node: (x) => ({ c: ['soft', 'yellow', 'blue'][state(x)], fill: state(x) > 0, o: focus && !focus.includes(x) ? 1 - 0.65 * at(5) : 1 }) });
  words(g, 'open', 250, 116, { c: 'yellow', size: 13 }); words(g, 'finished', 300, 116, { c: 'blue', size: 13 }); words(g, `clock ${Math.floor(t + 1e-9)}`, 250, 142, { size: 16, bold: true });
  g.line([[T(0), 262], [T(12.5), 262]], { c: 'soft', w: 1.5 }); for (let i = 1; i <= 12; i++) mid(g, i, T(i), 276, { size: 12, c: Math.abs(i - Math.floor(t + 1e-9)) < 0.5 ? 'yellow' : 'soft' });
  V.forEach((x) => { if (D.d[x] > t) return; const a = T(D.d[x]), b = T(Math.min(t, D.f[x])), lit = k === 4 && (x === '1' || x === '2'), o = focus && !focus.includes(x) ? 1 - 0.75 * at(5) : k === 4 && !lit ? 0.3 : 1, on = k === 3 ? step(at(3), D.d[x] - 1, 12) : 0; g.rect(a - 8, row[x] - 9, b - a + 16, 18, { c: state(x) === 1 || on > 0.5 ? 'yellow' : 'blue', w: k === 3 ? 1.5 + 1.5 * on : lit ? 3 : 1.5, fill: 0.3, o }); mid(g, x, a, row[x], { bold: true, o, size: 13 }); });
  if (k === 4) { const w = at(4); g.line([[T(4.2), 170], [T(4.2), 222]], { c: 'red', w: 3, upto: w }); mid(g, '1 can’t end here', T(4.2) + 70, 166, { c: 'red', size: 13, o: w }); } if (k === 6) words(g, open.length ? `open: ${open.sort((a, b) => D.d[a] - D.d[b]).join(' → ')}` : 'nothing is open', 20, 294 - 4, { size: 13, c: 'yellow' });
});

// ---------- Four kinds of edge
const TREE = { A: [200, 34], B: [96, 86], C: [56, 180], D: [160, 180], F: [290, 100], H: [290, 180] }, KINDS = [['A', 'B', 'tree'], ['B', 'C', 'tree'], ['B', 'D', 'tree'], ['A', 'F', 'tree'], ['F', 'H', 'tree'], ['D', 'A', 'back'], ['A', 'C', 'forward'], ['F', 'D', 'cross']], HUE = { tree: 'yellow', back: 'red', forward: 'green', cross: 'blue' };
const KIND_AT = { back: ['A', 'B', 'D'], forward: ['A'], cross: ['A', 'F'] }, SEEN = { back: ['C'], forward: ['B', 'C', 'D', 'F', 'H'], cross: ['B', 'C', 'D'] };
const looks = [['A→B', 'white', 'tree'], ['D→A', 'grey', 'back'], ['A→C', 'black, found later than A', 'forward'], ['F→D', 'black, found before F', 'cross']];
const kinds = lesson('What is at the other end of the arrow?', [
  ['A search has gone down these arrows. Each led to a dot nobody had seen. Together they form a tree.', 4],
  'Now D looks along its arrow to A. A is still open: the search is inside it. The arrow goes back up to an ancestor.',
  'Follow the tree down from A to D, then this arrow back. That is a loop. An arrow to an open dot always closes one.',
  'And every loop gets caught. Take its first dot to be seen. The rest are untouched, so the search reaches them all before it leaves.',
  'A looks along its arrow to C. C is finished, and was found after A. The arrow jumps forward, to a dot already reached another way.',
  'F looks at D. D was finished before F was even found. The arrow crosses to an older branch.',
  'So the state of the far end names the arrow, and only an open end means a loop. Go through the four.',
], [slide('i', 'arrow', 1, 4, 2)], (g, at, v) => {
  const k = now(at, 7), pickd = k === 6 ? looks[Math.round(v.i) - 1][2] : k < 1 ? 'tree' : k < 4 ? 'back' : k === 4 ? 'forward' : 'cross', open = pickd === 'tree' ? ['A'] : KIND_AT[pickd], done = pickd === 'tree' ? [] : SEEN[pickd], all = k === 0;
  const loop = k === 2 || k === 3;
  net(g, TREE, KINDS, { directed: true, edge: (i, [a, b, kind]) => { const order = { AB: 0, BC: 1, BD: 2, AF: 3, FH: 4 }[a + b], n = { back: 1, forward: 4, cross: 5 }[kind], show = kind === 'tree' ? step(at(0), order, 5) : k === 6 ? 1 : at(n), mine = k === 6 ? kind === pickd && (kind !== 'tree' || a + b === 'AB') : kind === pickd, onLoop = loop && ['AB', 'BD', 'DA'].includes(a + b); return { c: HUE[kind], w: onLoop ? 6 : mine && k > 0 ? 5 : 2, o: (kind === 'tree' ? 1 : show > 0 ? 1 : 0) * (loop && !onLoop ? 0.25 : k > 0 && !mine && !onLoop ? 0.45 : 1), upto: k === 6 ? 1 : show, label: '' }; },
    node: (x) => { if (all) return { c: step(at(0), { A: -1, B: 0, C: 1, D: 2, F: 3, H: 4 }[x], 5) > 0.5 || x === 'A' ? 'yellow' : 'soft', fill: true }; if (k === 3) { const first = x === 'A', on = ['A', 'B', 'D'].includes(x); return { c: first ? 'yellow' : on ? 'ink' : 'soft', fill: first || !on ? true : at(3) > 0.6, o: on ? 1 : 0.3, tag: first ? 'first seen' : on ? 'untouched' : '', off: first ? [0, -24] : x === 'B' ? [-52, 0] : [0, 26], tagc: first ? 'yellow' : 'ink' }; } return open.includes(x) ? { c: 'yellow' } : done.includes(x) ? { c: 'soft', fill: true } : { c: 'ink', fill: false }; } });
  if (k > 0 && k !== 3) { g.dot([40, 226], { c: 'ink', r: 7, ring: true }); words(g, 'unseen', 54, 226, { size: 13 }); g.dot([140, 226], { c: 'yellow', r: 7 }); words(g, 'open (grey)', 154, 226, { size: 13 }); g.dot([260, 226], { c: 'soft', r: 7 }); words(g, 'finished (black)', 274, 226, { size: 13 }); }
  if (k === 0) mid(g, 'five tree edges', 200, 262, { c: 'yellow', size: 15, o: at(0) }); else if (k === 2) mid(g, 'A → B → D → A', 200, 262, { c: 'red', size: 17, bold: true, o: at(2) }); else if (k === 3) mid(g, 'loop ⟺ an arrow to an open dot', 200, 262, { c: 'red', size: 16, bold: true, o: at(3) }); else { const [arrow, far, name] = looks.find((x) => x[2] === pickd); mid(g, `${arrow}: far end is ${far}`, 200, 258, { size: 15, o: at(k) }); mid(g, `${name} edge`, 200, 282, { size: 16, bold: true, c: HUE[name], o: at(k) }); }
});

// ---------- Topological order
const MORNING = { wake: [50, 60], shower: [140, 30], coffee: [140, 95], dress: [240, 30], leave: [340, 62] }, AFTER = [['wake', 'shower'], ['wake', 'coffee'], ['shower', 'dress'], ['dress', 'leave'], ['coffee', 'leave']], FIN = ['leave', 'dress', 'shower', 'coffee', 'wake'], ORDERS = [['wake', 'coffee', 'shower', 'dress', 'leave'], ['wake', 'shower', 'coffee', 'dress', 'leave'], ['wake', 'shower', 'dress', 'coffee', 'leave']];
const topo = lesson('Finish last, go first', [
  'Five jobs. An arrow means “this one before that one”. The aim is one row in which every arrow points to the right.',
  ['Search depth first, and each time a job is finished, put it at the front of the row.', 6],
  ['Leave is finished first, so it ends up last. Every arrow in the row points forward. Was that luck?', 4],
  'Take any arrow, say shower to dress. When shower looks at it, dress is unseen, or finished, or open.',
  'Unseen: it is done inside shower’s turn, so it finishes first. Finished: it already has. Open would mean a loop, and there is none.',
  'So the target always finishes before the source, and lands to its right. The proof used only that there are no loops.',
  'Other orders are possible too. Coffee can slide past what no arrow ties it to. Choose one.',
], [slide('i', 'order', 1, 3, 1)], (g, at, v) => {
  const k = now(at, 7), P = { wake: 1, coffee: 1 }, wide = 64, X = (i) => 42 + i * 79, Y = 220, done = k === 1 ? at(1) * 5 : k > 1 ? 5 : 0, end = at(6), base = ORDERS[0], pickd = ORDERS[Math.round(v.i) - 1]; void P;
  const hot = k === 3 || k === 4 || k === 5; for (const [a, b] of AFTER) { const lit = hot && a === 'shower', p = MORNING[a], q = MORNING[b], d = Math.sign(q[0] - p[0]); g.arrow([p[0] + (d * wide) / 2 + 2, p[1]], [q[0] - (d * wide) / 2 - 2, q[1]], { c: lit ? 'yellow' : 'soft', w: lit ? 4 : 2, upto: at(0), o: hot && !lit ? 0.4 : 1 }); }
  for (const [n, p] of Object.entries(MORNING)) { const i = FIN.indexOf(n), f = clamp(done - i); box(g, p, wide, 28, n, { c: f >= 1 ? 'blue' : f > 0 ? 'yellow' : 'soft', fill: 0.25, o: hot && !['shower', 'dress'].includes(n) ? 0.4 : 1 }); }
  if (k >= 1) { const row = (n) => { const i = FIN.indexOf(n), here = base.indexOf(n), slot = k === 1 ? 5 - done + i < 0 ? 0 : i : 0; void slot; if (k > 1) return end ? mix(here, pickd.indexOf(n), end) : here; const after = Math.max(0, Math.min(4 - i, done - i - 1)); return after; };
    for (const n of FIN) { const i = FIN.indexOf(n), f = clamp(done - i); if (f <= 0) continue; const to = [X(row(n)), Y], p = MORNING[n], e = during(f, 0, 1); box(g, k === 1 ? [mix(p[0], to[0], e), mix(p[1], to[1], e)] : to, wide, 28, n, { c: 'blue', fill: 0.3 }); }
    if (k >= 2) AFTER.forEach(([a, b], i) => { const x = X(row(a)), z = X(row(b)), far = Math.abs(z - x) > 100, t = k === 2 ? step(at(2), i, 5) : 1, lit = hot && a === 'shower', back = z < x; if (far) { const h = 26 + (Math.abs(z - x) - 79) * 0.12, up = a === 'wake' || end > 0.99 && a === 'coffee' ? -1 : 1, n = 20, pts = upto(n + 1).map((j) => [mix(x, z, j / n), Y + up * (16 + h * Math.sin((Math.PI * j) / n))]); g.line(pts, { c: back ? 'red' : lit ? 'yellow' : 'green', w: 2.5, upto: t }); if (t > 0.95) g.arrow(pts[n - 3], pts[n], { c: back ? 'red' : 'green', w: 2.5 }); } else g.arrow([x + wide / 2, Y], [z - wide / 2, Y], { c: lit ? 'yellow' : 'green', w: lit ? 4 : 3, upto: t }); }); }
  if (k === 1) mid(g, done < 5 ? 'finished jobs go to the front' : '', 200, 150, { c: 'soft' }); if (k === 3) ['unseen', 'finished', 'open'].forEach((s, i) => mid(g, `dress ${s}?`, 74 + i * 128, 150, { c: 'yellow', size: 15, o: step(at(3), i, 3) })); if (k === 4) { mid(g, 'finishes first', 74, 150, { c: 'green', size: 13, o: step(at(4), 0, 3) }); mid(g, 'already finished', 202, 150, { c: 'green', size: 13, o: step(at(4), 1, 3) }); mid(g, 'a loop: ruled out', 330, 150, { c: 'red', size: 13, o: step(at(4), 2, 3) }); } if (k === 5) mid(g, 'dress finishes first, so it stands to the right', 200, 150, { c: 'yellow', o: at(5) }); if (k === 6) mid(g, 'every arrow still points right', 200, 142, { c: 'green', size: 15, o: end });
});

// ---------- Components
const TOWN = { A: [60, 60], B: [120, 120], C: [50, 150], F: [210, 60], H: [270, 120], K: [350, 50], M: [220, 210], N: [320, 220] }, STREETS = [['A', 'B'], ['B', 'C'], ['C', 'A'], ['B', 'F'], ['F', 'H'], ['H', 'F'], ['H', 'K'], ['C', 'M'], ['M', 'N'], ['N', 'M'], ['H', 'N']], GROUP = { A: 0, B: 0, C: 0, F: 1, H: 1, K: 2, M: 3, N: 3 }, CENTRE = [[78, 110], [240, 90], [350, 50], [270, 215]], SHADE = ['yellow', 'blue', 'pink', 'green'];
const EXTRA = [null, ['K', 'F'], ['N', 'H'], ['N', 'B'], ['K', 'A']], MERGE = [[[0], [1], [2], [3]], [[0], [1, 2], [3]], [[0], [1, 3], [2]], [[0, 1, 3], [2]], [[0, 1, 2], [3]]];
const shrink = lesson('Shrink every loop to a point', [
  'A town of one-way streets. From A you can drive to K. Can you drive back?',
  'Put two corners together when you can go from one to the other and back again. A, B and C share a loop, so they belong together.',
  'Do that everywhere. The town falls into four groups. A corner on no loop, like K, is a group by itself.',
  ['Now shrink each group to a point. Only the streets between groups are left.', 4],
  'These can’t form a loop. If they did, you could drive round it, and all its groups would have been one group.',
  'So behind every tangle of arrows is a picture with a clear direction: groups with an order between them.',
  'Add one street. If it leads back up, everything between its ends collapses into one group.',
], [slide('e', 'street', 0, 4, 1)], (g, at, v) => {
  const k = now(at, 7), pull = k === 3 ? at(3) : k > 3 && k < 6 ? 1 : k === 6 ? 1 - at(6) : 0, e = k === 6 ? EXTRA[Math.round(v.e)] : null, sets = k === 6 ? MERGE[Math.round(v.e)] : MERGE[0], own = (n) => sets.findIndex((s) => s.includes(GROUP[n])), hue = (n) => SHADE[Math.min(...sets[own(n)])], P = Object.fromEntries(Object.entries(TOWN).map(([n, p]) => [n, mix(p, CENTRE[GROUP[n]], pull)])), shown = (n) => (k === 0 ? 0 : k === 1 ? (GROUP[n] === 0 ? at(1) : 0) : k === 2 ? (GROUP[n] === 0 ? 1 : at(2)) : 1);
  if (pull < 1) [...STREETS, ...(e ? [e] : [])].forEach(([a, b], i) => { const same = GROUP[a] === GROUP[b], isNew = e && i === STREETS.length, loop = k === 1 && GROUP[a] === 0 && GROUP[b] === 0; const twin = STREETS.some(([x, y]) => x === b && y === a), dx = P[b][0] - P[a][0], dy = P[b][1] - P[a][1], d = Math.hypot(dx, dy) || 1, off = twin ? 5 : 0, sh = [(-dy / d) * off, (dx / d) * off]; if (d > 34) link(g, [P[a][0] + sh[0], P[a][1] + sh[1]], [P[b][0] + sh[0], P[b][1] + sh[1]], { c: isNew ? 'red' : loop ? 'yellow' : 'soft', w: isNew || loop ? 4 : 2, upto: k === 0 ? at(0) : isNew ? during(at(6), 0.3, 1) : 1, o: same ? 1 - pull : 1 - pull }); });
  if (pull < 1) for (const [n, p] of Object.entries(P)) { const s = shown(n); g.node(n, p, { c: s > 0.5 ? hue(n) : 'soft', o: 1 - pull }); }
  if (pull > 0) { for (const [a, b] of [[0, 1], [0, 3], [1, 2], [1, 3]]) { const lit = k === 4; link(g, CENTRE[a], CENTRE[b], { r: 30, c: 'ink', w: 3, o: during(pull, 0.5, 1), upto: lit ? 1 : 1 }); } CENTRE.forEach((p, i) => { g.dot(p, { c: 'back', r: 27, o: pull }); g.dot(p, { c: SHADE[i], r: 27, o: 0.3 * pull }); g.dot(p, { c: SHADE[i], r: 27, ring: true, o: pull }); mid(g, ['ABC', 'FH', 'K', 'MN'][i], ...p, { size: 15, bold: true, o: pull }); }); }
  if (k === 4) { link(g, CENTRE[3], CENTRE[0], { r: 32, c: 'red', w: 3, dash: true, upto: at(4) }); plate(g, 'would make one group', 175, 250, { c: 'red', size: 14, o: at(4) }); } if (k === 5) mid(g, 'ABC, then FH, then K and MN', 200, 272, { c: 'yellow', size: 15, o: at(5) });
  if (k === 0) mid(g, 'A → B → F → H → K, and K has no way out', 200, 272, { c: 'soft', size: 14, o: at(0) }); if (k === 2) mid(g, 'groups: 4', 200, 272, { c: 'yellow', size: 15, bold: true, o: at(2) }); if (k === 6) mid(g, `${e ? `with ${e[0]} → ${e[1]}` : 'no new street'}: ${sets.length} groups`, 200, 280, { c: e ? 'red' : 'yellow', size: 15, bold: true, o: at(6) });
});

// ---------- The second search
const TF = (() => { const V = Object.keys(TOWN).sort(), adj = adjacency(V, STREETS, true), D1 = dfs(V, adj), order = [...V].sort((a, b) => D1.f[b] - D1.f[a]), radj = adjacency(V, STREETS.map(([a, b]) => [b, a]), true), D2 = dfs(order, radj); return { D1, order, D2, visits: Object.entries(D2.d).sort((a, b) => a[1] - b[1]).map((x) => x[0]), roots: order.filter((v) => !D2.pi[v]) }; })();
const fence = lesson('Fencing the second search in', [
  'How to find the groups quickly? Search depth first once, and write down when each corner is finished.',
  'Look at the latest finish in each group. If a street leads from one group to another, the first group’s latest is always later.',
  'Why? If the search meets the first group first, it runs through both before it is done. If it meets the second, it can’t get back up.',
  ['So the corner that finishes last lies in a group no street leads into. Now turn every street round.', 4],
  ['No street leads out of that group any more. A search from there is fenced in: it finds exactly the group, and stops.', 4],
  ['Take the latest finish among the corners left. Its only ways out lead to groups already taken. Again it finds one group.', 5],
  'Two searches and one reversal, so V + E work. Step through the second search.',
], [slide('t', 'found', 0, 8, 4)], (g, at, v) => {
  const k = now(at, 7), turned = k === 3 ? at(3) : k > 3 ? 1 : 0, n = k === 6 ? mix(8, v.t, at(6)) : k === 4 ? 3 * at(4) : k === 5 ? 3 + 5 * at(5) : 0, found = new Set(TF.visits.slice(0, Math.floor(n + 1e-9))), top = [0, 1, 2, 3].map((i) => Object.keys(TOWN).filter((x) => GROUP[x] === i).reduce((a, b) => (TF.D1.f[a] > TF.D1.f[b] ? a : b)));
  STREETS.forEach(([a, b]) => { const p = TOWN[a], q = TOWN[b], between = GROUP[a] !== GROUP[b], twin = STREETS.some(([x, y]) => x === b && y === a), d = Math.hypot(q[0] - p[0], q[1] - p[1]), off = twin ? 5 : 0, sh = [(-(q[1] - p[1]) / d) * off, ((q[0] - p[0]) / d) * off], A = [p[0] + sh[0], p[1] + sh[1]], B = [q[0] + sh[0], q[1] + sh[1]], c = k === 1 && between ? 'yellow' : k >= 4 && between ? 'red' : turned > 0.5 ? 'pink' : 'soft', o = k >= 4 && between ? 0.55 : 1; if (turned < 0.5) link(g, A, B, { c, w: k === 1 && between ? 4 : 2, o: o * (1 - during(turned, 0, 0.5)) }); else link(g, B, A, { c, w: 2.5, o: o * during(turned, 0.5, 1) }); });
  for (const [x, p] of Object.entries(TOWN)) { const isTop = top[GROUP[x]] === x, f = TF.D1.f[x], show = k === 0 ? step(at(0), f - 3, 14) : 1, got = found.has(x), last = f === 16; g.node(x, p, { c: k >= 4 ? (got ? SHADE[GROUP[x]] : 'soft') : k === 1 || k === 2 ? (isTop ? SHADE[GROUP[x]] : 'soft') : last && k === 3 ? 'yellow' : 'soft' }); const off = { A: [0, -24], B: [0, 25], C: [-28, 4], F: [0, -24], H: [28, 0], K: [0, -24], M: [0, 26], N: [27, 4] }[x]; plate(g, f, p[0] + off[0], p[1] + off[1], { size: isTop && k >= 1 && k < 3 ? 17 : 14, c: isTop && k >= 1 && k < 4 ? SHADE[GROUP[x]] : 'ink', o: show * (k === 1 && !isTop ? 0.4 : 1), bold: isTop && k >= 1 }); }
  const s = k === 0 ? 'numbers: when each corner is finished' : k === 1 ? `latest finishes: ABC ${TF.D1.f[top[0]]}, FH ${TF.D1.f[top[1]]}, K ${TF.D1.f[top[2]]}, MN ${TF.D1.f[top[3]]}` : k === 2 ? 'ABC → FH, and ABC is done later either way' : k === 3 ? 'every street turned round' : (() => { const roots = TF.roots.filter((x) => found.has(x)); return roots.length ? `started at ${roots.join(', ')}: ${roots.length === 1 ? '1 group' : `${roots.length} groups`}` : 'try corners by latest finish: ' + TF.order.join(' '); })(); mid(g, s, 200, 274, { size: 15, c: 'yellow', o: k < 4 ? at(k) : 1 });
});

// ---------- Two colours
const HALF = { s: [40, 120], a: [120, 60], b: [120, 180], c: [210, 40], d: [210, 120], e: [210, 200], f: [300, 80], h: [300, 160] }, LINES2 = [['s', 'a'], ['s', 'b'], ['a', 'c'], ['a', 'd'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['d', 'f'], ['d', 'h'], ['e', 'h']], HALF_D = bfs(adjacency(Object.keys(HALF), LINES2), 's').d;
const colours = lesson('Two colours, or an odd loop', [
  'Paint every dot red or blue so that no line joins two of the same colour. Is it possible?',
  ['Paint $s$ blue. That settles its neighbours, and theirs, ring by ring. There was only ever one choice.', 5],
  'Even distance blue, odd distance red. Here every line joins neighbouring rings, so it works.',
  'Add a line inside a ring, from $f$ to $h$. Both ends have the same colour, and no other painting was possible.',
  'Go back from each end until the two ways meet: at $d$. The same number of steps on both sides, plus this one line: an odd loop.',
  'So a graph can be painted with two colours exactly when it has no odd loop, and one search tells you which.',
  'Try a single loop. Colours must alternate round it. When does the last dot fit the first?',
], [slide('n', 'dots', 3, 12, 7)], (g, at, v) => {
  const k = now(at, 7), end = at(6), o = 1 - end, wave = k === 0 ? -1 : k === 1 ? at(1) * 4 : 9, hue = (d) => (d % 2 ? 'red' : 'blue');
  if (o > 0) { const loop = k === 4 || k === 5; net(g, HALF, LINES2, { o, edge: (i, [a, b]) => { const on = loop && ['df', 'dh'].includes(a + b); return { c: on ? 'yellow' : 'soft', w: on ? 5 : 2, upto: at(0) }; }, node: (x) => ({ c: HALF_D[x] <= wave ? hue(HALF_D[x]) : 'soft', fill: HALF_D[x] <= wave, tag: k === 2 ? HALF_D[x] : '', off: [0, -24] }) }); if (k >= 3) wire(g, HALF.f, HALF.h, { c: loop ? 'yellow' : 'ink', w: 5, upto: k === 3 ? at(3) : 1, o });
    if (k === 3) mid(g, 'same colour', 350, 120, { c: 'yellow', size: 14, o: at(3) }); if (k === 4) mid(g, '1 + 1 + 1 = 3 lines in the loop', 200, 254, { c: 'yellow', size: 15, bold: true, o: at(4) }); if (k === 5) mid(g, 'no odd loop ⟺ two colours are enough', 200, 254, { c: 'yellow', size: 16, bold: true, o: at(5) }); if (k === 2) mid(g, 'distance 0, 2: blue. Distance 1, 3: red.', 200, 254, { size: 15, o: at(2) }); }
  if (end > 0) { const n = Math.round(v.n), P = upto(n).map((i) => { const t = (2 * Math.PI * i) / n - Math.PI / 2; return [200 + 96 * Math.cos(t), 130 + 96 * Math.sin(t)]; }), odd = n % 2 === 1; P.forEach((p, i) => { const q = P[(i + 1) % n], bad = odd && i === n - 1; wire(g, p, q, { r: 13, c: bad ? 'yellow' : 'soft', w: bad ? 6 : 2.5, o: end }); }); P.forEach((p, i) => g.node(i % 2 ? 'r' : 'b', p, { c: hue(i), r: 12, o: end })); mid(g, odd ? `${n} is odd: last and first get the same colour` : `${n} is even: every line joins red to blue`, 200, 272, { size: 15, bold: true, c: odd ? 'yellow' : 'ink', o: end }); }
});

void clamp; void lg; void total;
export default { 22.1: store, 22.2: queue, 22.3: clockLesson, 22.4: kinds, 22.5: topo, 22.6: shrink, 22.7: fence, 22.8: colours };
