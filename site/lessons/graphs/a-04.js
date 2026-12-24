// Chapter 4: a safe order for one sweep, counting what is still missing, closing times, forced orders, sums and maxima along arrows, slack.
import { between, curve, during, film, mix, node, perms, range, beside, roll, row, runner, say, seg, slide, sum, web } from './a-lib.js';

const JP = { A: [36, 96], B: [108, 46], C: [108, 150], D: [186, 98], E: [262, 98], F: [346, 156], G: [346, 40] }, JE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'F'], ['D', 'E'], ['D', 'G'], ['E', 'F'], ['E', 'G']], JV = Object.keys(JP);

// ---------- 4.1 One sweep, whatever the signs
const NP = { S: [40, 100], A: [130, 40], B: [130, 160], C: [230, 100], D: [320, 40], T: [360, 150] }, NE = [['S', 'A', 2], ['S', 'B', 5], ['B', 'A', -4], ['A', 'C', 3], ['B', 'C', 1], ['C', 'D', -2], ['A', 'D', 1], ['C', 'T', 4], ['D', 'T', 2]], NO = ['S', 'B', 'A', 'C', 'D', 'T'], minus = (x) => String(x).replace('-', '−');
const sweeps = range(7).map((k) => { const d = { S: 0 }, up = {}; NO.slice(0, k).forEach((u) => NE.forEach(([a, b, w]) => { if (a === u && !(d[b] <= d[a] + w)) { d[b] = d[a] + w; up[b] = a; } })); return { d, up }; });
const sweep = film('In a safe order, one look at each edge is enough', [
  'Find the shortest way from S to every vertex. Some lengths are negative, but there is no cycle.',
  'Taking the nearest vertex first goes wrong. It would settle A at 2, though S–B–A costs only 5 − 4 = 1.',
  'So choose the order by the arrows instead: S, B, A, C, D, T. Every arrow leads from an earlier vertex to a later one.',
  ['Go through them in this order. Each vertex offers its neighbours its own value plus the length of the arrow.', 4.5],
  'When the sweep reaches a vertex, all arrows into it come from vertices already done. No better offer can arrive. The value is final.',
  'Signs never mattered. For the longest way, keep the largest offer instead of the smallest: the same sweep works.',
  'Move the sweep along. A value may still change ahead of it, never behind it.',
], [slide('k', 'vertices done', 0, 6, 6)], (g, at, v) => {
  const end = at(6), k = end ? roll(0, v.k, end) : at(4) ? 6 : at(3) ? Math.floor(at(3) * 6.001) : 0, { d, up } = sweeps[k], order = Math.max(at(2), end), u = NO[k - 1], wrong = at(1) * (1 - at(2));
  web(g, NP, NE, { directed: true, edge: ([a, b]) => { const used = NO.indexOf(a) < k, best = used && up[b] === a, bad = wrong && a === 'S' && b === 'A', good = wrong && ((a === 'S' && b === 'B') || (a === 'B' && b === 'A')); return { o: at(0), c: bad ? 'red' : good ? 'green' : best ? 'blue' : u === a ? 'yellow' : used ? 'faint' : 'soft', w: bad || good || best || u === a ? 4 : 2 }; }, label: (e) => ({ s: minus(e[2]), c: e[2] < 0 ? 'pink' : 'ink', size: 14, o: at(0) }), by: { 2: 17 }, at: { 4: 0.42 }, vertex: (x) => ({ o: at(0), c: NO.indexOf(x) < k ? 'blue' : 'soft' }) });
  Object.keys(NP).forEach((x) => { if (x in d && (k || end)) say(g, minus(d[x]), NP[x][0] + (x === 'T' ? 20 : 0), NP[x][1] + (NP[x][1] > 120 ? 24 : -23), { c: NO.indexOf(x) < k ? 'yellow' : 'soft', bold: NO.indexOf(x) < k, size: 15 }); });
  if (wrong) say(g, 'not 2 but 1', 130, 16, { c: 'red', o: wrong }); if (at(4) && !at(5)) { [['A', 'C'], ['B', 'C']].forEach(([a, b]) => { const [p, q] = between(NP[a], NP[b], 15); g.arrow(p, q, { c: 'green', w: 4, upto: at(4) }); }); }
  row(g, NO, 80, 222, 40, 30, (i) => ({ c: i < k ? 'blue' : 'soft', fill: i < k ? 0.35 : 0.1, o: order * during(at(2) + end, (i * 0.5) / 6, 0.5 + (i * 0.5) / 6) }), 15); if (k && k <= 6) g.arrow([80 + k * 40 - 21, 274], [80 + k * 40 - 21, 256], { c: 'yellow', w: 3 });
  if (at(5) && !end) say(g, 'smallest offer: shortest way   largest offer: longest way', 200, 286, { c: 'green', o: at(5) });
});

// ---------- 4.2 Counting what is missing
const run = (E) => { const c = Object.fromEntries(JV.map((x) => [x, E.filter((e) => e[1] === x).length])), out = [], log = [{ c: { ...c }, out: [] }]; for (;;) { const u = JV.find((x) => !out.includes(x) && c[x] === 0); if (!u) return log; out.push(u); E.forEach(([a, b]) => { if (a === u) c[b]--; }); log.push({ c: { ...c }, out: [...out] }); } }, LOOP = ['F', 'C'], tag = { A: [0, -24], B: [0, -24], C: [-17, 21], D: [0, -24], E: [0, 25], F: [24, 0], G: [24, 0] }, mark = (g, s, x, o) => say(g, s, JP[x][0] + tag[x][0], JP[x][1] + tag[x][1], { size: 17, bold: true, ...o }), RUNS = [run(JE), run([...JE, LOOP])];
const kahn = film('Count what is still missing', [
  'Arrows say what must come first. Write at each vertex how many arrows come in: that many things are still missing.',
  'Zero means ready. Only A is ready.',
  'Take A. Its arrows are done with, so the counters of B and C go down by one.',
  'Now B and C are ready. Take any ready vertex, and lower the counters again. D is still waiting for C, and then it is not.',
  ['A counter reaches zero at the moment the last missing thing is done. So nobody comes too early, and here everybody comes.', 4.5],
  'Now add an arrow from F back to C. C waits for F, F for E, E for D, and D for C. None of these counters can ever reach zero.',
  'So a cycle shows itself: the list stays short. And whatever hangs behind the cycle, here G, is stuck too.',
  'Try it with and without the extra arrow.',
], [slide('k', 'taken', 0, 7, 7), slide('x', 'extra arrow', 0, 1, 0, 1, (x) => (x ? 'yes' : 'no'))], (g, at, v) => {
  const end = at(7), extra = end ? v.x : at(5) ? 1 : 0, log = RUNS[extra], want = end ? roll(1, v.k, end) : at(6) ? Math.round(3 * at(6)) : at(5) ? 0 : at(4) ? 3 + Math.floor(Math.max(0, at(4) - 0.35) / 0.65 * 4.001) : at(3) ? 1 + Math.floor(at(3) * 2.001) : at(2) ? (at(2) > 0.5 ? 1 : 0) : 0, k = Math.min(want, log.length - 1), { c, out } = log[k], E = extra ? [...JE, LOOP] : JE, stuck = extra && k === log.length - 1;
  web(g, JP, E, { directed: true, bends: { 9: 32 }, edge: ([a, b], i) => ({ o: i === 9 ? (end ? 1 : at(5)) : at(0), upto: 1, c: i === 9 ? 'pink' : out.includes(a) ? 'faint' : stuck ? 'red' : 'soft', w: i === 9 ? 3 : 2 }), vertex: (x) => ({ o: at(0), c: out.includes(x) ? 'blue' : c[x] === 0 ? 'green' : stuck ? 'red' : 'soft' }) });
  JV.forEach((x) => { if (!out.includes(x)) mark(g, c[x], x, { c: c[x] ? 'yellow' : 'green', o: at(0) }); });
  if (at(4) && !at(5)) g.dot(JP.D, { r: 14 + 10 * during(at(4), 0, 0.35), ring: true, c: 'yellow', w: 2.5, o: 1 - during(at(4), 0.35, 0.6) }); if (!at(3)) ['B', 'C'].forEach((x) => runner(g, between(JP.A, JP[x], 13), at(2), { c: 'yellow' }));
  row(g, range(7).map((i) => out[i] ?? ''), 74, 222, 36, 30, (i) => ({ c: out[i] ? 'blue' : stuck ? 'red' : 'soft', fill: out[i] ? 0.35 : 0.06, o: Math.max(at(1), end) }), 15);
  say(g, stuck ? `only ${out.length} of 7 came out: there is a cycle` : k === 7 ? 'all 7 came out: no cycle' : `ready: ${JV.filter((x) => !out.includes(x) && c[x] === 0).join(', ')}`, 200, 274, { c: stuck ? 'red' : 'green', size: 14, o: during(at(1), 0.5, 1) || end });
});

// ---------- 4.3 Last closed, first in line
const FN = (u) => JE.filter((e) => e[0] === u).map((e) => e[1]), FL = (() => { const seen = new Set(), done = [], log = [], pile = [], found = []; const go = (u) => { seen.add(u); pile.push(u); found.push(u); log.push({ done: [...done], pile: [...pile], found: [...found] }); FN(u).forEach((x) => { if (!seen.has(x)) go(x); }); pile.pop(); done.unshift(u); log.push({ done: [...done], pile: [...pile], found: [...found] }); }; go('A'); return log; })();
const line = (g, names, y, o, { bad, hot = 1 } = {}) => { const X = Object.fromEntries(names.map((x, i) => [x, [394 - (names.length - i) * 53, y]])); JE.forEach(([a, b]) => { if (!(a in X) || !(b in X)) return; const gap = Math.round((X[b][0] - X[a][0]) / 53), wrong = gap < 0, [p, q] = between(X[a], X[b], 14); if (Math.abs(gap) === 1) g.arrow(p, q, { c: wrong ? 'red' : 'soft', w: wrong ? 3 : 2, o }); else curve(g, p, q, (wrong ? -1 : 1) * (6 + 6 * Math.abs(gap)), { c: wrong ? 'red' : 'soft', w: wrong ? 3 : 1.6, head: true, o }); }); names.forEach((x) => node(g, x, X[x], { c: bad ? 'pink' : 'blue', o: o * hot })); };
const finish = film('The last vertex to close comes first', [
  'Another way to an order: run a depth-first search and watch when each vertex closes.',
  ['A vertex closes only after everything it leads to has closed. So whenever one closes, write it to the left of all the others.', 6],
  'Take any arrow u→v. If v was new, it closed inside u. If v was closed already, it closed earlier still.',
  'Either way v closes before u, so u stands further left. Every arrow points right.',
  'If v were still open, it would lie above u, and the arrow would close a cycle. In a graph without cycles that never happens.',
  'The order in which vertices are discovered won’t do. Here G was discovered before C, and some arrows point left.',
  'Step through the search and watch the line grow from right to left.',
], [slide('k', 'steps', 0, FL.length - 1, FL.length - 1)], (g, at, v) => {
  const end = at(6), k = end ? roll(6, v.k, end) : at(1) ? Math.min(13, Math.floor(at(1) * 13.01)) : 0, s = FL[k], pre = at(5) && !end, small = Object.fromEntries(JV.map((x) => [x, [JP[x][0], 20 + JP[x][1] * 0.78]])), pickE = at(2) && !at(4) && !end ? ['C', 'D'] : null;
  web(g, small, JE, { directed: true, edge: () => ({ o: at(0) }), vertex: false }); if (pickE) { const [p, q] = between(small.C, small.D, 15); g.arrow(p, q, { c: 'yellow', w: 4, upto: at(2) }); say(g, 'u', small.C[0], small.C[1] + 23, { c: 'yellow', size: 15, o: at(2) }); say(g, 'v', small.D[0], small.D[1] + 23, { c: 'yellow', size: 15, o: at(2) }); }
  web(g, small, [], { vertex: (x) => ({ o: at(0), c: s.done.includes(x) ? 'blue' : s.pile.includes(x) ? 'yellow' : 'soft' }) });
  if (pre) { line(g, FL.at(-1).found, 236, at(5), { bad: true }); say(g, 'order of discovery', 200, 284, { c: 'pink', o: at(5) }); } else { line(g, s.done, 236, 1); say(g, 'closed: newest on the left', 200, 284, { c: 'blue', o: Math.max(at(1), end) }); }
  if (at(4) && !at(5)) say(g, 'open vertices lie above u: an arrow to one is a cycle', 200, 176, { c: 'red', o: at(4) }); if (at(3) && !at(4)) say(g, 'C closed after D, so C is on the left', 245, 180, { c: 'yellow', o: at(3) });
});

// ---------- 4.4 Is the order forced?
const UV = ['A', 'B', 'C', 'D', 'E', 'F'], UE = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['D', 'E'], ['D', 'F']], ADD = [['B', 'C'], ['E', 'F']], fits = (o, E) => E.every(([a, b]) => o.indexOf(a) < o.indexOf(b)), ALL = perms(UV).filter((o) => fits(o, UE));
const forced = film('When there is only one possible order', [
  'Here is an order for six jobs. Every arrow points right. Is it the only one?',
  'Look at neighbours in the line. B and C stand side by side, and no arrow joins them.',
  'Swap them. Only the order of B and C has changed, so only an arrow between B and C could break. There is none.',
  'So a gap between two neighbours always gives a second order.',
  'Now put an arrow from B to C, and one from E to F. Every neighbour is joined to the next.',
  'The arrows form one chain through all vertices. Each vertex must wait for the one before it. Nothing can move.',
  'Remove or add the two arrows, and count the possible orders.',
], [slide('n', 'arrows added', 0, 2, 0)], (g, at, v) => {
  const end = at(6), n = end ? roll(2, v.n, end) : at(4) ? 2 : 0, E = [...UE, ...ADD.slice(0, n)], swap = at(2) * (1 - at(4)) * (1 - end), X = (i) => [40 + i * 64, 120], P = Object.fromEntries(UV.map((x, i) => [x, X(i)]));
  if (swap) { const up = Math.sin(Math.PI * swap) * 34; P.B = [mix(X(1), X(2), swap)[0], 120 - up]; P.C = [mix(X(2), X(1), swap)[0], 120 + up]; }
  E.forEach(([a, b], i) => { const added = i >= 6, d = P[b][0] - P[a][0], [p, q] = between(P[a], P[b], 15), chain = n === 2 && UV.indexOf(b) - UV.indexOf(a) === 1 && seg(at(5), UV.indexOf(a), 5) >= 1, c = added || chain ? 'green' : 'soft', o = at(0) * (added && !end ? seg(at(4), i - 6, 2) : 1); if (Math.abs(d) < 70 || Math.abs(P[a][1] - P[b][1]) > 6) g.arrow(p, q, { c, w: added || chain ? 4 : 2, o }); else curve(g, p, q, (i % 2 ? -1 : 1) * (d / 64) * 17, { c, w: 2, head: true, o }); });
  UV.forEach((x) => node(g, x, P[x], { o: at(0), c: (x === 'B' || x === 'C') && at(1) && !at(4) ? 'yellow' : 'blue' }));
  if (at(5) && !end) runner(g, UV.map((x) => P[x]), at(5), { c: 'yellow' }); if (at(1) && !at(2)) say(g, 'no arrow here', 136, 66, { c: 'yellow', o: at(1) }); if (at(3) && !at(4)) say(g, 'E and F: a gap as well', 322, 92, { c: 'yellow', o: at(3) });
  const list = ALL.filter((o) => fits(o, E)); if (at(3) || end) { const o = Math.max(at(3), end); list.forEach((p, i) => say(g, p.join('  '), 200, 194 + i * 20, { size: 15, c: list.length === 1 ? 'green' : 'ink', o })); say(g, list.length === 1 ? 'one order' : `${list.length} orders`, 200, 284, { c: list.length === 1 ? 'green' : 'yellow', bold: true, size: 15, o }); }
});

// ---------- 4.5 Sums and maxima along the arrows
const cnt = { A: 1 }, len = { A: 0 }; JV.slice(1).forEach((x) => { const pre = JE.filter((e) => e[1] === x).map((e) => e[0]); cnt[x] = sum(pre.map((p) => cnt[p])); len[x] = Math.max(...pre.map((p) => len[p])) + 1; });
const sums = film('Counting routes without listing them', [
  'How many routes lead from A to F, along the arrows? Listing them gets hopeless as the graph grows.',
  'Look at the last step instead. A route to F comes either from C or from E. So count those two and add.',
  ['The same holds at every vertex. Go from left to right: each vertex is the sum of the vertices with an arrow into it.', 5],
  'That works because every number is ready when it is needed. One look at each arrow counts all routes.',
  'Change the rule: not the sum, but the largest plus one. Now the numbers are the lengths of the longest routes.',
  'Same graph, same order, another question. Whatever can be put together from the last step can be computed this way.',
  'Choose the rule and move along.',
], [slide('k', 'vertices done', 1, 7, 7), slide('m', 'rule', 0, 1, 0, 1, (m) => (m ? 'largest + 1' : 'sum'))], (g, at, v) => {
  const end = at(6), longest = end ? v.m === 1 : at(4) > 0, k = end ? roll(1, v.k, end) : at(4) ? 1 + Math.round(6 * at(4)) : at(2) ? 1 + Math.floor(at(2) * 6.001) : 1, val = longest ? len : cnt, u = JV[k - 1], ask = at(1) && !at(2);
  web(g, JP, JE, { directed: true, edge: ([a, b]) => { const hot = ask ? b === 'F' : (at(2) || end) && b === u && k > 1; return { o: at(0), c: hot ? 'yellow' : 'soft', w: hot ? 4 : 2 }; }, vertex: (x) => ({ o: at(0), c: JV.indexOf(x) < k && (at(2) || end) ? (longest ? 'green' : 'blue') : ask && x === 'F' ? 'yellow' : 'soft' }) });
  if (at(2) || end) JV.slice(0, k).forEach((x) => mark(g, val[x], x, { c: longest ? 'green' : 'yellow' }));
  const pre = JE.filter((e) => e[1] === u).map((e) => e[0]); if ((at(2) || end) && k > 1) say(g, longest ? `${u}: largest of ${pre.map((p) => len[p]).join(', ')}, plus 1 = ${len[u]}` : `${u}: ${pre.map((p) => cnt[p]).join(' + ')} = ${cnt[u]}`, 200, 222, { size: 17 });
  if (ask) say(g, 'routes to F = routes to C + routes to E', 200, 222, { size: 16, c: 'yellow', o: at(1) }); if (at(3)) say(g, `${JE.length} arrows, ${JE.length} looks`, 200, 254, { c: 'soft', size: 14, o: at(3) * (1 - at(4)) }); if (at(5) && !end) say(g, 'also: shortest route, how many longest ones, best score', 200, 254, { c: 'green', o: at(5) });
});

// ---------- 4.6 Slack
const TE = [['S', 'A', 3], ['S', 'B', 2], ['A', 'C', 4], ['B', 'C', 1], ['B', 'D', 3], ['C', 'T', 2], ['D', 'T', 1]], TY = { S: 130, A: 60, C: 60, B: 196, D: 196, T: 130 }, plan = (wait) => { const t = { S: 0 }, up = {}; ['A', 'B', 'C', 'D', 'T'].forEach((x) => { const pre = TE.filter((e) => e[1] === x); t[x] = Math.max(...pre.map(([a, , w]) => t[a] + w)) + (x === 'B' ? wait : 0); up[x] = pre.find(([a, , w]) => t[a] + w === t[x])?.[0]; }); return { t, up }; };
const slack = film('What may be late, and what may not', [
  'A plan. Each arrow is a task with its length in days. A vertex is reached when all tasks into it are finished.',
  'Place each vertex at the earliest day it can happen. The solid part of an arrow is the work, the dashed part is waiting.',
  'Follow solid arrows back from the end: S, A, C, T. There is no waiting on this chain. It sets the length of the plan.',
  'Now start the tasks after B a day late. The dashed parts shrink, and the end does not move.',
  'B has 3 days to spare. At 3 days late, a second chain has no waiting left. That is what slack means.',
  'One day more, and the end moves too.',
  'Delay B and watch where the time goes.',
], [slide('w', 'days late', 0, 5, 2)], (g, at, v) => {
  const end = at(6), wait = end ? v.w * end + 4 * (1 - end) : at(5) ? 3 + at(5) : at(4) ? 1 + 2 * at(4) : at(3), { t } = plan(wait), late = Math.max(9, t.T), spread = Math.max(at(1), end), X = (d) => 34 + d * 28, flat = { S: 34, A: 140, B: 120, C: 250, D: 240, T: 350 }, P = Object.fromEntries(Object.keys(TY).map((x) => [x, [mix([flat[x], 0], [X(t[x]), 0], spread)[0], TY[x]]]));
  range(13).forEach((d) => { g.line([[X(d), 232], [X(d), 237]], { c: 'soft', w: 1, o: spread }); if (d % 2 === 0) say(g, d === 12 ? 'day' : d, X(d), 247, { size: 12, c: 'soft', o: spread }); }); g.line([[X(0), 232], [X(12), 232]], { c: 'soft', w: 1.5, o: spread });
  const tight = ([a, b, w]) => Math.abs(t[a] + w - t[b]) < 1e-6, ok = (x) => x === 'T' || TE.some((e) => e[0] === x && tight(e) && ok(e[1])), show = Math.max(at(2), end);
  TE.forEach((e) => { const [a, b, w] = e, [p, q] = between(P[a], P[b], 15), gap = t[b] - t[a], f = spread > 0.98 ? Math.min(1, w / gap) : 1, whole = mix(P[a], P[b], f), hot = show && tight(e) && ok(b); if (f > 0.99) g.arrow(p, q, { c: hot ? 'yellow' : 'blue', w: hot ? 4 : 3, o: at(0) }); else { g.line([p, whole], { c: 'blue', w: 3 }); g.line([whole, q], { c: 'soft', w: 2, dash: true }); g.arrow(mix(whole, q, 0.9), q, { c: 'soft', w: 2 }); } beside(g, w, P[a], P[b], { by: b === 'D' || a === 'D' || b === 'B' ? -14 : 14, size: 14, bold: true, c: 'ink', o: at(0) }); });
  Object.keys(P).forEach((x) => node(g, x, P[x], { o: at(0), c: show && ok(x) ? 'yellow' : 'soft' }));
  const whole = Math.round(late * 10) / 10; say(g, `the plan takes ${whole} days`, 200, 276, { size: 15, bold: true, c: late > 9 ? 'red' : 'yellow', o: during(at(2), 0.5, 1) || end }); if (at(3) || end) say(g, `B is ${Math.round(wait * 10) / 10} ${Math.round(wait * 10) === 10 ? 'day' : 'days'} late`, 200, 22, { c: 'pink', size: 14, o: at(3) || end });
});

// ---------- 4.7 One more arrow
const ON = 'ABCDEFG'.split(''), OE = ['AB', 'BD', 'CF', 'DG', 'EG'].map((e) => e.split('')), reachIn = (s, go, ok) => { const seen = [s]; for (const u of seen) OE.forEach(([a, b]) => { const [x, y] = go > 0 ? [a, b] : [b, a]; if (x === u && ok(y) && !seen.includes(y)) seen.push(y); }); return ON.filter((x) => seen.includes(x)); };
const repair = (u) => { const lo = 1, hi = ON.indexOf(u), ok = (x) => ON.indexOf(x) >= lo && ON.indexOf(x) <= hi, after = reachIn('B', 1, ok), before = reachIn(u, -1, ok), bad = after.some((x) => before.includes(x)), places = ON.map((x, i) => i).filter((i) => after.includes(ON[i]) || before.includes(ON[i])), order = [...ON]; if (!bad) [...before, ...after].forEach((x, k) => { order[places[k]] = x; }); return { after, before, bad, order }; };
const onemore = film('One more arrow', [
  'An order that works: every arrow points right. Now a new arrow arrives, from F to B. It points left.',
  'Sorting everything again would do. But A stands before B, and G stands after F. The new arrow is no concern of theirs.',
  'From B, follow the arrows to the right, but not past F. You find B and D. They have to stand after F.',
  'From F, go back against the arrows, but not past B. You find F and C. They have to stand before B.',
  'Take out these four and leave their places empty. Put C and F back first, then B and D. E never moves.',
  'Every arrow points right again. Only the stretch from B to F was looked at, however long the order is.',
  'Had the two searches met, there would be a way from B to F, and the new arrow would close a cycle.',
  'Let the new arrow start somewhere else.',
], [slide('u', 'new arrow to B from', 2, 6, 5, 1, (i) => ON[i])], (g, at, v) => {
  const end = at(7), u = end ? ON[v.u] : 'F', R = repair(u), t = end ? (R.bad ? 0 : during(end, 0.35, 1)) : during(at(4), 0.15, 0.9), X = (i) => 38 + i * 54, up = Math.sin(Math.PI * t) * 34, P = Object.fromEntries(ON.map((x, i) => [x, [mix([X(i), 0], [X(R.order.indexOf(x)), 0], t)[0], 128 + (R.before.includes(x) ? -up : R.after.includes(x) ? up : 0)]]));
  const draw = (a, b, o) => { const d = P[b][0] - P[a][0], gap = Math.abs(d) / 54, [p, q] = between(P[a], P[b], 15); if (gap < 1.2) g.arrow(p, q, { w: 2, c: 'soft', ...o }); else curve(g, p, q, d > 0 ? 7 + 6.5 * gap : 12 + 7 * gap, { w: 2, c: 'soft', head: true, ...o }); }, shown = Math.max(at(2), end), other = Math.max(at(3), end);
  if (at(1) && !at(4) && !end) g.rect(X(1) - 22, 104, 4 * 54 + 44, 48, { c: 'yellow', fill: 0.08, o: at(1) });
  OE.forEach(([a, b]) => { const f = R.after.includes(a) && R.after.includes(b) && shown, k = R.before.includes(a) && R.before.includes(b) && other; draw(a, b, { o: at(0), c: f ? 'pink' : k ? 'green' : 'soft', w: f || k ? 4 : 2 }); }); draw(u, 'B', { c: P.B[0] < P[u][0] ? 'red' : 'yellow', w: 3, upto: end ? 1 : during(at(0), 0.5, 1) });
  ON.forEach((x) => { const a = R.after.includes(x) && shown, b = R.before.includes(x) && other; node(g, x, P[x], { o: at(0), c: a && b ? 'red' : a ? 'pink' : b ? 'green' : 'soft' }); });
  if (at(5) && !end && !at(6)) runner(g, [P.C, P.F, P.B, P.D, P.G], at(5), { c: 'yellow' }); if (at(6) && !end) { say(g, 'B to F and F to B: a cycle', 200, 236, { c: 'red', size: 15, o: at(6) }); return; }
  if (shown && !at(5)) say(g, `after ${u}: ${R.after.join(' ')}`, 270, 236, { c: 'pink', size: 15, o: shown }); if (other && !at(5)) say(g, `before B: ${R.before.join(' ')}`, 120, 236, { c: 'green', size: 15, o: other }); if (end) { say(g, `after ${u}: ${R.after.join(' ')}`, 280, 236, { c: 'pink', size: 15 }); say(g, `before B: ${R.before.join(' ')}`, 110, 236, { c: 'green', size: 15 }); }
  if (at(5) && !end) say(g, 'four vertices moved, three stayed', 200, 236, { c: 'yellow', size: 15, o: at(5) }); if (end) say(g, R.bad ? `the searches meet: a cycle, no order` : `new order: ${R.order.join(' ')}`, 200, 268, { c: R.bad ? 'red' : 'yellow', size: 15 });
});

export default { '4.7': onemore, '4.1': sweep, '4.2': kahn, '4.3': finish, '4.4': forced, '4.5': sums, '4.6': slack };
