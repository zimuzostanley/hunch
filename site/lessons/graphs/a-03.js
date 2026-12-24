// Chapter 3: independent loops, white paths, the four kinds of edge, undirected searches, the explicit stack.
import { back, between, blob, curve, during, far, film, left, link, mix, node, right, roll, say, seg, slide, tint, web } from './a-lib.js';

/** Depth-first search over out-lists: stamps, parents and the list of events. */
const dive = (next, roots) => { const d = {}, f = {}, up = {}, log = []; let c = 0; const go = (u) => { d[u] = ++c; log.push(['in', u]); for (const v of next(u)) { if (!(v in d)) { up[v] = u; log.push(['down', u, v]); go(v); } else log.push(['look', u, v]); } f[u] = ++c; log.push(['out', u]); }; for (const s of roots) if (!(s in d)) go(s); return { d, f, up, log }; };

// ---------- 3.1 Independent loops
const IP = { A: [60, 60], B: [160, 40], C: [260, 60], D: [345, 120], E: [260, 185], F: [150, 200], G: [55, 160], H: [165, 120] }, IT = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'E'], ['B', 'H'], ['H', 'F'], ['F', 'G']], IX = [['G', 'A'], ['E', 'F'], ['C', 'H']], ICOL = ['yellow', 'green', 'pink'], IE = [...IT, ...IX];
const treeWay = (a, b) => { const nb = (u) => IT.flatMap(([x, y]) => (x === u ? [y] : y === u ? [x] : [])), { up } = dive(nb, [a]); return back(up, b); }, loopOf = ([a, b]) => { const p = treeWay(a, b); return new Set([...p.slice(1).map((v, i) => [p[i], v].sort().join('')), [a, b].sort().join('')]); }, LOOPS = IX.map(loopOf), id = (e) => [...e].sort().join('');
const independent = film('Every spare edge brings one new loop', [
  'A search has marked its tree, in blue. Three edges were not needed. How many loops does this graph have, and how are they related?',
  'Put one spare edge back. The tree already has one way between its ends, so exactly one loop appears.',
  'Each spare edge has a loop of its own. No other of these loops contains it, so none of the three can be made from the others.',
  'Lay two loops on top of each other, and let edges that lie in both cancel.',
  'What is left is again a loop, one we had not listed. At every vertex an even number of edges remains.',
  'So every loop is a sum of these three: look at which spare edges it uses. Three spare edges give 8 sums, the empty one included.',
  'Try all 8. Here every sum but the empty one is a single loop. In larger graphs a sum can also be several loops side by side.',
], [slide('k', 'sum', 0, 7, 7, 1, (k) => (k ? IX.filter((_, i) => (k >> i) & 1).map((e) => e.join('')).join(' + ') : 'none'))], (g, at, v) => {
  const end = at(6), k = end ? roll(3, v.k, end) : at(4) ? 3 : 0, inSum = (e) => IX.reduce((s, x, i) => s ^ (((k >> i) & 1) && LOOPS[i].has(id(e)) ? 1 : 0), 0);
  IE.forEach((e, i) => { const spare = i >= 7; link(g, IP[e[0]], IP[e[1]], { c: spare ? 'soft' : 'blue', w: spare ? 2 : 3, dash: spare, o: at(0) }); });
  if (!at(3) && !end) LOOPS.forEach((L, i) => { const t = i ? at(2) : at(1); IE.forEach((e) => { if (L.has(id(e))) { const off = (i - 1) * 5, a = IP[e[0]], b = IP[e[1]], d = far(a, b), n = [(off * (b[1] - a[1])) / d, (-off * (b[0] - a[0])) / d]; link(g, [a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], { c: ICOL[i], w: 4, upto: i ? seg(t, i - 1, 2) : t, o: 0.85 }); } }); });
  if (at(3) && !end) { const go = at(4); [0, 1].forEach((i) => IE.forEach((e) => { if (!LOOPS[i].has(id(e))) return; const both = LOOPS[0].has(id(e)) && LOOPS[1].has(id(e)), off = (i ? 4 : -4) * (1 - go), a = IP[e[0]], b = IP[e[1]], d = far(a, b), n = [(off * (b[1] - a[1])) / d, (-off * (b[0] - a[0])) / d]; link(g, [a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], { c: both ? 'red' : tint(ICOL[i], 'yellow', go), w: 5, o: both ? 1 - go : 1, upto: i ? seg(at(3), 1, 2) : seg(at(3), 0, 2) }); })); }
  if (end) IE.forEach((e) => { if (inSum(e)) link(g, IP[e[0]], IP[e[1]], { c: 'yellow', w: 6 }); });
  Object.keys(IP).forEach((x) => node(g, x, IP[x], { o: at(0) }));
  const used = IE.filter(inSum).length; if (end) say(g, k ? `${used} edges, an even number at every vertex` : 'the empty sum', 200, 240, { size: 14, c: 'yellow' }); say(g, `${IE.length} edges − ${IT.length} tree edges = 3 spare`, 200, 240, { size: 14, c: 'soft', o: at(0) * (1 - at(3)) }); say(g, '2 × 2 × 2 = 8 sums', 200, 268, { size: 15, o: Math.max(at(5), end) }); if (at(3) && !end) say(g, 'red: in both, so it cancels', 200, 240, { c: 'red', size: 14, o: at(3) * (1 - at(4)) });
});

// ---------- 3.2 White paths
const WP = { A: [46, 90], B: [130, 46], C: [130, 140], D: [215, 46], E: [215, 140], F: [300, 90], G: [300, 180], H: [366, 135] }, WE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'E'], ['E', 'B'], ['E', 'F'], ['F', 'D'], ['E', 'G'], ['G', 'H'], ['H', 'F']], wout = (E) => (u) => E.filter((e) => e[0] === u).map((e) => e[1]).sort();
// Only sets a real search can have seen: vertices still open on the way to E, and finished ones with all they reach.
const STARTS = [[], ['D'], ['A', 'C'], ['D', 'F'], ['D', 'F', 'H'], ['A', 'B', 'C', 'D']];
const white = film('What will end up below a vertex', [
  'A depth-first search has just stepped onto E. Yellow vertices are open, blue ones are finished, grey ones have not been seen.',
  'Which vertices will the search find before it leaves E? Guess before it moves.',
  'From E it can go wherever an arrow leads, as long as the next vertex is still unseen.',
  'It never steps onto a coloured vertex. So those are walls: B and D stop it, even with an arrow pointing at them.',
  'And it cannot leave early. A vertex closes only when all its arrows have been followed. So everything reachable through unseen vertices is found.',
  'That is the white-path theorem: below E lies exactly what E can reach through vertices that were unseen when E was opened.',
  'Change what was seen before. The same vertex E gets a different region.',
], [slide('k', 'seen before E', 0, 5, 2, 1, (k) => STARTS[k].join(' ') || 'nothing')], (g, at, v) => {
  const end = at(6), wall = end ? STARTS[roll(5, v.k, end)] : ['A', 'B', 'D', 'C'], out = wout(WE), seen = new Set([...wall, 'E']), order = ['E'], up = {}; const go = (u) => { for (const x of out(u)) if (!seen.has(x)) { seen.add(x); up[x] = u; order.push(x); go(x); } }; go('E');
  const t = end ? 1 : at(2), n = 1 + t * (order.length - 1);
  if (at(5) && !end) blob(g, order.map((x) => WP[x]), { c: 'green', r: 21, fill: 0.12, o: at(5) });
  web(g, WP, WE, { directed: true, edge: ([a, b]) => { const i = order.indexOf(b), tree = up[b] === a, block = order.includes(a) && wall.includes(b); return tree ? { c: 'green', w: 3.5, upto: end ? 1 : Math.max(0.001, Math.min(1, n - i + 0.0001)), o: at(0) } : { c: block && (at(3) || end) ? 'red' : 'soft', w: block && (at(3) || end) ? 3 : 2, o: at(0) }; }, vertex: false });
  WE.forEach(([a, b]) => { if (up[b] === a && !end && n - order.indexOf(b) < 1) web(g, { [a]: WP[a], [b]: WP[b] }, [[a, b]], { directed: true, vertex: false, o: at(0) * 0.6 }); });
  Object.keys(WP).forEach((x) => { const i = order.indexOf(x), hit = i > 0 && n >= i + 0.9, open = x === 'A' || x === 'C'; node(g, x, WP[x], { o: at(0), c: x === 'E' ? 'yellow' : wall.includes(x) ? (open ? 'yellow' : 'blue') : hit ? 'green' : 'soft' }); });
  if (at(4) && !end) g.dot(WP.E, { c: 'yellow', r: 14 + 8 * at(4), ring: true, w: 2.5 }); if (at(1) && !at(2)) ['F', 'G', 'H'].forEach((x) => say(g, '?', WP[x][0], WP[x][1] - 24, { c: 'pink', size: 17, bold: true, o: at(1) }));
  say(g, `below E: ${order.slice(1).join(', ') || 'nothing'}`, 200, 236, { c: 'green', size: 15, o: end ? 1 : during(at(2), 0.8, 1) }); say(g, end ? `walls: ${wall.join(', ') || 'none'}` : 'walls: A, B, C, D', 200, 262, { c: end ? 'yellow' : 'red', size: 14, o: Math.max(at(3), end) });
});

// ---------- 3.3 Four kinds of edge
const KP = { A: [200, 34], B: [110, 90], C: [290, 90], D: [60, 156], E: [160, 156], F: [290, 156] }, KE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['B', 'E'], ['C', 'F'], ['D', 'A'], ['A', 'E'], ['F', 'E'], ['E', 'D']], KR = dive(wout(KE), ['A']), KIND = ([a, b]) => (KR.up[b] === a ? 'tree' : KR.d[b] < KR.d[a] && KR.f[b] > KR.f[a] ? 'back' : KR.d[a] < KR.d[b] ? 'forward' : 'cross'), KC = { tree: 'blue', back: 'red', forward: 'green', cross: 'orange' }, SHOW = [['B', 'E'], ['D', 'A'], ['A', 'E'], ['F', 'E'], ['E', 'D']];
const kinds = film('Two bars tell what kind of edge it is', [
  'This search started at A and went left first. The blue edges found something new. What are the others?',
  'Give each vertex its bar, from the moment it was opened to the moment it was closed.',
  'D→A: the bar of A surrounds the bar of D. A was still open. The edge goes back up and closes a loop.',
  'A→E: the bar of E lies inside the bar of A. The edge jumps down to something already found below. Forward.',
  'F→E: the bar of E ended before the bar of F began. The edge crosses to a finished branch.',
  'An edge B→C cannot exist here. C was still new while B was open, so the search would have gone there and nested the bars.',
  'Choose an edge. Only the position of its two bars matters.',
], [slide('e', 'edge', 0, 8, 8, 1, (i) => KE[i].join('→'))], (g, at, v) => {
  const end = at(6), now = end ? KE[roll(5, v.e, end)] : at(4) && !at(5) ? SHOW[3] : at(3) && !at(4) ? SHOW[2] : at(2) && !at(3) ? SHOW[1] : null, X = (t) => 46 + t * 26, rows = ['A', 'B', 'C', 'D', 'E', 'F'], bar = at(1);
  web(g, KP, KE, { directed: true, bends: { 5: 74 }, edge: (e) => { const k = KIND(e), hot = now && e[0] === now[0] && e[1] === now[1], known = k === 'tree' || (k === 'back' && (at(2) || end)) || (k === 'forward' && (at(3) || end)) || (k === 'cross' && (at(4) || end)); return { c: known ? KC[k] : 'soft', w: hot ? 5 : k === 'tree' ? 3 : 2, dash: k !== 'tree' && !hot, o: at(0) }; }, vertex: (x) => ({ o: at(0), c: now?.includes(x) ? 'yellow' : 'soft' }) });
  const lev = { A: 0, B: 1, C: 1, D: 2, E: 2, F: 2 }; rows.forEach((x) => { const y = 196 + lev[x] * 25, hot = now?.includes(x), tail = now?.[0] === x; g.rect(X(KR.d[x] - 1), y, ((KR.f[x] - KR.d[x]) * 26 + 20) * bar, 20, { c: hot ? (tail ? 'pink' : 'yellow') : 'blue', fill: hot ? 0.5 : 0.2, w: 1.5, o: bar }); say(g, x, X(KR.d[x] - 1) + 10, y + 10, { size: 13, bold: true, o: bar }); });
  if (now) { const k = KIND(now), txt = { tree: 'head inside tail, and new: tree edge', back: 'tail inside head: back edge', forward: 'head inside tail, but not new: forward edge', cross: 'head ended before tail began: cross edge' }[k]; say(g, `${now.join('→')}: ${txt}`, 200, 284, { size: 14, c: KC[k], o: end || at(k === 'back' ? 2 : k === 'forward' ? 3 : 4) }); }
  if (at(5) && !end) { const [p, q] = between(KP.B, KP.C, 17); g.arrow(p, q, { c: 'red', w: 3, dash: true, upto: at(5) }); say(g, 'B→C: tail ended before head began: impossible', 200, 284, { size: 14, c: 'red', o: at(5) }); }
});

// ---------- 3.4 Undirected graphs
const UP = { A: [70, 60], B: [160, 40], C: [250, 60], D: [330, 120], E: [200, 130], F: [110, 170], G: [270, 190] }, UE = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['B', 'E'], ['E', 'F'], ['C', 'E'], ['F', 'A'], ['D', 'G']], unb = (u) => UE.flatMap(([a, b]) => (a === u ? [b] : b === u ? [a] : [])).sort(), UK = Object.keys(UP);
const undirected = film('Without arrows, only two kinds of edge remain', [
  'Now the edges have no direction. Search from A, and hang the picture up by its tree.',
  'Every edge that was not used runs straight up to an ancestor. None goes sideways. Why?',
  'Suppose an edge joined two branches, say G and F. The search went down the left branch first, so it stood at G before it knew F.',
  'It would have seen a new vertex at the other end and gone there at once. Then F hangs below G, not in another branch.',
  'So a spare edge always closes a loop: up along the edge, down again through the tree.',
  'One trap. The edge just used is on the list of both its ends. Looking back along it is not a loop. Skip that one edge.',
  'Start elsewhere. The tree changes, but the spare edges still only climb, and there are always two of them.',
], [slide('s', 'start', 0, 6, 3, 1, (i) => UK[i])], (g, at, v) => {
  const end = at(6), s = end ? UK[roll(0, v.s, end)] : 'A', R = dive(unb, [s]), kids = (u) => UK.filter((x) => R.up[x] === u).sort((a, b) => R.d[a] - R.d[b]), Q = {}; let col = 0; const deepest = (u) => 1 + Math.max(0, ...kids(u).map(deepest)), H = deepest(s), put = (u, k) => { const c = kids(u); c.forEach((x) => put(x, k + 1)); const x = c.length ? c.reduce((z, y) => z + Q[y][0], 0) / c.length : 110 + 120 * col++; Q[u] = [x, 34 + (k * 212) / Math.max(1, H - 1)]; }; put(s, 0); const cols = col, shift = 200 - (110 + 60 * (cols - 1)); UK.forEach((x) => { Q[x][0] += shift; });
  const t = end ? 1 : at(0), P = Object.fromEntries(UK.map((x) => [x, mix(UP[x], Q[x], during(t, 0.55, 1))])), tree = ([a, b]) => R.up[a] === b || R.up[b] === a, spare = UE.filter((e) => !tree(e));
  UE.forEach((e) => { const isT = tree(e), kid = R.up[e[0]] === e[1] ? e[0] : e[1], u = isT ? seg(during(t, 0, 0.5), UK.filter((x) => R.d[x] < R.d[kid]).length, 7) : 0; if (isT) { link(g, P[e[0]], P[e[1]], { c: 'faint', w: 2 }); link(g, P[R.up[kid]], P[kid], { c: 'blue', w: 3, upto: end ? 1 : u }); } else { const [hi, lo] = R.d[e[0]] < R.d[e[1]] ? e : [e[1], e[0]], c = at(1) || end ? 'yellow' : 'soft', b = during(t, 0.55, 1) * (Q[lo][0] < Q[s][0] ? 1 : -1) * 21 * Math.round((Q[lo][1] - Q[hi][1]) / (212 / Math.max(1, H - 1))); curve(g, ...between(P[lo], P[hi], 13), b || 0.01, { c, w: 3, head: (at(1) || end) > 0.5 }); } });
  if (at(4) && !at(5) && !end) { const e = spare[0], [hi, lo] = R.d[e[0]] < R.d[e[1]] ? e : [e[1], e[0]], w = back(R.up, lo), p = w.slice(w.indexOf(hi)); p.slice(1).forEach((x, i) => link(g, P[p[i]], P[x], { c: 'yellow', w: 7, o: 0.6, upto: seg(at(4), i, p.length - 1) })); }
  if (at(2) && !at(4) && !end) { const [a, b] = between(P.G, P.F, 16); g.line([a, b], { c: 'red', w: 3, dash: true, upto: at(2), o: 1 - at(3) }); if (at(3)) g.arrow(a, b, { c: 'green', w: 4, upto: at(3) }); say(g, at(3) ? 'F was new: taken' : 'an edge G–F?', 200, 232, { c: at(3) ? 'green' : 'red', size: 13, o: at(3) || at(2) }); }
  UK.forEach((x) => node(g, x, P[x], { c: x === s ? 'blue' : 'soft', o: Math.max(at(0), 0.02) }));
  if (at(5) && !end) { const x = 'B', [a, b] = between(P[x], P[R.up[x]], 17); g.arrow([a[0] - 9, a[1]], [b[0] - 9, b[1]], { c: 'red', w: 3, upto: at(5) }); right(g, 'same edge again: skip', a[0] - 20,(a[1] + b[1]) / 2 - 2, { c: 'red', o: at(5) }); }
  say(g, `${spare.length} spare edges`, 200, 284, { c: 'yellow', size: 14, o: Math.max(at(1), end) });
});

// ---------- 3.5 The explicit stack
const SP = { A: [46, 80], B: [120, 36], C: [120, 124], D: [194, 36], E: [194, 124], F: [120, 190] }, SE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['D', 'C'], ['C', 'E'], ['C', 'F'], ['E', 'D']], sOut = wout(SE), SLOG = (() => { const cur = {}, d = {}, f = {}, st = ['A'], log = []; let c = 1; d.A = 1; cur.A = 0; const save = (note) => log.push({ st: [...st], cur: { ...cur }, d: { ...d }, f: { ...f }, note }); save('A is opened'); while (st.length) { const u = st.at(-1), L = sOut(u); if (cur[u] < L.length) { const v = L[cur[u]]; cur[u]++; if (!(v in d)) { d[v] = ++c; cur[v] = 0; st.push(v); save(`${u} looks at ${v}: new, so ${v} is opened`); } else save(`${u} looks at ${v}: seen, move on`); } else { f[u] = ++c; st.pop(); save(`${u} has nothing left: closed`); } } return log; })();
const stack = film('Doing it without recursion: remember your place', [
  'A recursive search can go a million calls deep, and then the program crashes. So keep the pile of open vertices yourself.',
  'Put the start on the pile. With each vertex keep its list of arrows and a mark: how far along the list have I come?',
  'Look only at the top card. If its next neighbour is new, move the mark on and lay the neighbour on top.',
  ['When the card below comes back to the top, its mark is still there. It goes on exactly where it stopped.', 4.5],
  'A list with nothing left means the vertex is finished. Only now does it get its closing time, and the card is taken off.',
  'Every arrow moves one mark once. That is the whole cost: vertices plus edges, just like the recursive version.',
  'Step through it.',
], [slide('k', 'steps', 0, SLOG.length - 1, SLOG.length - 1)], (g, at, v) => {
  const end = at(6), k = end ? roll(12, v.k, end) : at(5) ? 12 : at(4) ? Math.round(9 + 3 * at(4)) : at(3) ? Math.round(3 + 6 * at(3)) : at(2) ? Math.round(3 * at(2)) : 0, s = SLOG[k], on = Math.max(at(1), end), top = s.st.at(-1);
  web(g, SP, SE, { directed: true, edge: ([a, b]) => { const i = sOut(a).indexOf(b), used = a in s.cur && i < s.cur[a]; return { c: used ? 'blue' : 'soft', w: used ? 3 : 2, o: at(0) }; }, vertex: (x) => ({ o: at(0), c: x in s.f ? 'blue' : x in s.d ? 'yellow' : 'soft' }) });
  s.st.forEach((x, i) => { const y = 176 - i * 34, L = sOut(x), hot = x === top; g.rect(236, y, 146, 30, { c: hot ? 'yellow' : 'soft', fill: hot ? 0.25 : 0.08, w: 1.5, o: on }); left(g, x, 246, y + 15, { size: 16, bold: true, o: on }); L.forEach((w, j) => say(g, w, 286 + j * 26, y + 15, { size: 15, c: j < s.cur[x] ? 'soft' : 'ink', o: on * (j < s.cur[x] ? 0.55 : 1) })); if (s.cur[x] < L.length) { const cx = 286 + s.cur[x] * 26; g.line([[cx - 9, y + 26], [cx + 9, y + 26]], { c: 'pink', w: 3, o: on }); } else say(g, 'done', 286 + L.length * 26 + 12, y + 15, { c: 'soft', size: 12, o: on }); });
  g.line([[230, 210], [388, 210]], { c: 'soft', w: 2, o: on }); left(g, 'the pile, top card first', 236, 224, { c: 'soft', size: 12, o: on });
  say(g, s.note, 200, 252, { size: 15, c: 'yellow', o: on }); say(g, `closed: ${Object.keys(s.f).sort((a, b) => s.f[a] - s.f[b]).join(', ') || 'none yet'}`, 200, 278, { size: 14, c: 'blue', o: Math.max(at(4), end) }); if (at(5) && !end) left(g, `${SE.length} arrows, ${SE.length} moves of a mark`, 20, 224, { c: 'pink', size: 12, o: at(5) });
});

export default { '3.1': independent, '3.2': white, '3.3': kinds, '3.4': undirected, '3.5': stack };
