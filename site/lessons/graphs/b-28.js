// Chapter 28: colouring.
import { during, lesson, mid, mix, net, now, on, same, say, slide, step, tint, upto, wire } from './b-lib.js';

const HUE = ['blue', 'yellow', 'green', 'pink', 'red'], turn = (n, [x, y], R, off = 0) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * (i + off)) / n), y - R * Math.cos((2 * Math.PI * (i + off)) / n)]);

// ---------- 28.1 What forces another colour
const O5 = turn(5, [200, 135], 108), T5 = turn(5, [200, 135], 52), C5 = [200, 135], COL5 = [0, 1, 0, 1, 2];
const forces = lesson('What forces another colour', [
  'Joined points must get different colours. Three points all joined to each other need three. That is the simplest reason for many colours.',
  'It is not the only one. Go around a ring of five with two colours, blue, yellow, blue, yellow. The last point meets both.',
  'Count it another way. One colour can serve at most two of the five, or two neighbours would share it. So two colours serve at most four.',
  'Now a trick. Give each point of the ring a twin inside. A twin is joined to the neighbours of its point, but not to the point itself.',
  'And one more in the middle, joined to all twins. There is still no triangle anywhere. But now even three colours are not enough. Why?',
  ['Say the middle is pink. Then no twin is pink. Give each pink point of the ring the colour of its twin. It fits, since the twin has the same neighbours.', 3.4],
  'So the ring would do with two colours, which it can’t. Repeat the trick: one more colour each time, and never a triangle.',
], [slide('s', 'times', 0, 5, 1)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const P = turn(3, [200, 150], 85); P.forEach((p, i) => wire(g, p, P[(i + 1) % 3], { r: 18, w: 3, c: 'soft', o: t })); P.forEach((p, i) => g.node('', p, { r: 18, c: tint('soft', HUE[i], step(t, i, 3)) })); say(g, 'all joined: 3 colours', { o: t }); return; }
  if (k === 6) { let n = 5, m = 5; upto(v.s).forEach(() => { [n, m] = [2 * n + 1, 3 * m + n]; }); const c = 3 + v.s; mid(g, `${n} points, ${m.toLocaleString('en-GB')} edges, no triangle`, 200, 50, { size: 17, o: t }); upto(c).forEach((i) => g.circle([200 + (i - (c - 1) / 2) * 42, 130], 17 * step(t, i, c) + 0.1, { c: HUE[i % 5], fill: 0.2 + 0.7 * (i < 5 ? 1 : 0.4), w: 3 })); mid(g, `colours needed: ${c}`, 200, 185, { size: 18, c: 'green', o: t }); mid(g, 'largest group all joined to each other: 2', 200, 215, { size: 15, c: 'soft', o: t }); return; }
  const small = k > 2, ring = k === 1 ? upto(5).map((i) => (i < 4 ? step(t, i, 6) : 0)) : null;
  O5.forEach((p, i) => wire(g, p, O5[(i + 1) % 5], { r: small ? 12 : 16, c: 'soft', w: 2.5 }));
  if (small) { const grow = k === 3 ? t : 1; T5.forEach((p, i) => { [1, 4].forEach((d) => wire(g, p, O5[(i + d) % 5], { r: 10, c: 'soft', w: 1.5, o: grow * 0.8 })); if (k > 3) wire(g, p, C5, { r: 10, c: 'soft', w: 1.5, o: k === 4 ? t : 1 }); }); const s = k === 5 ? during(t, 0.45, 0.8) : 0; T5.forEach((p, i) => g.node('', [mix(O5[i][0], p[0], grow), mix(O5[i][1], p[1], grow)], { r: 10, c: k === 5 && i === 0 ? 'yellow' : 'soft', o: grow })); if (k > 3) g.node('', C5, { r: 11, c: k === 5 ? 'pink' : 'soft', o: k === 4 ? t : 1 }); O5.forEach((p, i) => { const own = ['pink', 'blue', 'soft', 'soft', 'blue'][i]; g.node('', p, { r: 13, c: k === 5 ? (own === 'pink' ? tint('pink', 'yellow', s) : own) : 'blue' }); }); say(g, ['', '', '', 'twins: not joined to each other', '11 points, 20 edges', 'pink takes the colour of its twin'][k], { o: t }); return; }
  O5.forEach((p, i) => { const two = [0, 2].includes(i); g.node(k === 1 && i === 4 && t > 0.8 ? '?' : '', p, { r: 16, c: k === 1 ? (i < 4 ? tint('soft', HUE[COL5[i]], ring[i]) : tint('soft', 'red', during(t, 0.7, 1))) : tint('soft', 'blue', two ? t : 0) }); }); say(g, k === 1 ? 'an odd ring needs a third colour' : 'one colour: at most 2 of 5', { o: during(t, 0.6, 1) });
});

// ---------- 28.2 Brooks
const PR = { A: [200, 35], B: [65, 235], C: [335, 235], D: [200, 105], E: [150, 185], F: [250, 185] }, PE = ['AB', 'AC', 'BC', 'DE', 'DF', 'EF', 'BE', 'CF', 'AD'].map((e) => [...e]), OPEN = PE.slice(0, 8);
const first = (E, o) => { const c = {}; o.forEach((x) => { const no = E.filter((e) => e.includes(x)).map((e) => c[e[0] === x ? e[1] : e[0]]); let i = 0; while (no.includes(i)) i++; c[x] = i; }); return c; }, OA = [...'DEFBCA'], OB = [...'BDEFCA'], BAD = [...'AEBDFC'];
const paint = (g, E, o, n, more = {}) => { const c = first(E, o); net(g, PR, E, { edge: (i, e) => ({ c: 'soft', w: 2, ...(more.edge?.(e) ?? {}) }), node: (x) => ({ c: o.indexOf(x) < n ? HUE[c[x]] : 'soft' }) }); return new Set(o.slice(0, n).map((x) => c[x])).size; };
const saving = lesson('Saving one colour', [
  ['Nobody here has more than three neighbours. So four colours are always enough: three can be blocked, the fourth is free. Can we do with three?', 2.6],
  'It is a question of order. Trouble comes only when a point gets its colour after all of its three neighbours, and they are all different.',
  'So let each point have a neighbour that is still waiting. First without the edge AD. A comes last, and we colour from the far end towards A.',
  ['Every point on the way has a neighbour closer to A, without a colour yet. So at most two are blocked. And A itself has just two neighbours.', 4],
  'What if everybody has three neighbours, A too? Then make two neighbours of A equal. B and D are not joined, so both can start in blue.',
  ['Then again from the far end towards A. In the end A sees blue twice, and one of the three colours is left.', 4],
  'The rest must stay connected without B and D, or a small extra step is needed. Only complete graphs and odd rings really fail. For all other connected graphs the largest degree is enough. Step through it.',
], [slide('n', 'coloured', 0, 6, 4)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { paint(g, PE, BAD, 0); Object.values(PR).forEach((p, i) => mid(g, '3', p[0] + (i === 0 || i === 3 ? 28 : 0), p[1] + (i === 0 || i === 3 ? 0 : i < 3 ? 26 : -26), { size: 15, c: 'yellow', o: step(t, i, 6) })); return; }
  if (k === 1) { const P = turn(3, [200, 135], 95); P.forEach((p, i) => { wire(g, p, [200, 135], { r: 18, c: 'soft', w: 3 }); g.node('', p, { r: 18, c: tint('soft', HUE[i], step(t, i, 4)) }); }); g.node('?', [200, 135], { r: 18, c: tint('soft', 'red', during(t, 0.75, 1)) }); say(g, 'all three blocked', { c: 'red', o: during(t, 0.75, 1) }); return; }
  if (k === 2) { const d = { A: 0, B: 1, C: 1, E: 2, F: 2, D: 3 }; paint(g, OPEN, OA, 0, {}); Object.entries(PR).forEach(([x, p]) => mid(g, String(d[x]), p[0] + (x === 'B' ? -26 : x === 'E' ? -26 : 26), p[1], { size: 17, c: 'yellow', o: Math.max(0, Math.min(1, t * 5 - d[x])) })); say(g, 'steps from A: start with 3', { o: during(t, 0.8, 1) }); return; }
  if (k === 3) { const n = Math.min(6, Math.floor(t * 6.99)), x = OA[n - 1], par = { D: 'E', E: 'B', F: 'C', B: 'A', C: 'A' }[x]; paint(g, OPEN, OA, n, { edge: (e) => (par && same(e, x, par) ? { c: 'ink', w: 5 } : {}) }); say(g, !x ? 'start far away' : par ? `${x}: ${par} is still waiting` : 'A: only 2 neighbours'); return; }
  if (k === 4) { paint(g, PE, OB, t > 0.3 ? 2 : 0, { edge: (e) => (e.includes('A') ? { c: 'ink', w: 4 } : {}) }); say(g, 'B and D share a colour', { o: during(t, 0.3, 0.7) }); return; }
  const n = k === 5 ? 2 + Math.min(4, Math.floor(t * 4.99)) : Math.round(v.n * t); const c = paint(g, PE, OB, n); say(g, n ? `${OB.slice(0, n).join(' ')}: ${c} colour${c > 1 ? 's' : ''}` : 'nothing yet');
});

// ---------- 28.3 Vizing
const X = [110, 140], FAN = { a: [215, 45], b: [260, 140], c: [215, 235] }, circle = (round) => { const P = turn(7, [200, 140], 100, 0), G = [[7, round % 7]]; upto(3).forEach((i) => G.push([(round + i + 1) % 7, (round - i - 1 + 14) % 7])); return { P: [...P, [200, 140]], G }; };
const rounds = lesson('Every round, nobody plays twice', [
  'Edges are games. Games of the same player can’t be in the same round. So colour the edges: edges that meet get different colours.',
  'Whoever plays three games needs three rounds. Is that enough? Not always: around five players two rounds are too few, although each plays only two.',
  'But one round more than the busiest player needs is always enough. Say three colours are used at x at most, and there is a fourth. So everyone has a colour to spare.',
  'The edge to a has no colour. At a, yellow is free, but x uses it for b. At b green is free, but x uses it for c. At c pink is free, and at x too.',
  'So shift: a takes yellow from b, b takes green from c, and c takes pink. All edges have a colour, and nobody has one twice.',
  ['And if x has no pink to spare? Follow the chain that alternates between pink and blue, and swap the two. Along the chain all stays fine, and x is rid of pink.', 3.4],
  'For a league there is a picture: one player in the middle, all others around. Turn it by one place for each round. Eight players, seven rounds.',
], [slide('r', 'round', 1, 7, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const P = { A: [110, 70], B: [290, 70], C: [290, 210], D: [110, 210] }, E = [['A', 'B', 0], ['C', 'D', 0], ['B', 'C', 1], ['A', 'D', 1], ['A', 'C', 2]]; E.forEach(([a, b, c], i) => wire(g, P[a], P[b], { c: tint('soft', HUE[c], step(t, c * 2 + (i % 2), 5)), w: 5 })); Object.entries(P).forEach(([n, p]) => g.node(n, p, { r: 15, c: 'ink' })); say(g, 'round 1 blue, 2 yellow, 3 green', { o: t }); return; }
  if (k === 1) { O5.forEach((p, i) => { wire(g, p, O5[(i + 1) % 5], { r: 14, w: 6, c: tint('soft', HUE[[0, 1, 0, 1, 2][i]], step(t, i, 5)) }); }); O5.forEach((p) => g.node('', p, { r: 13, c: 'ink' })); say(g, 'the last game needs a third round', { o: during(t, 0.8, 1) }); return; }
  if (k === 6) { const { P, G } = circle(v.r - 1), s = turn(7, [200, 140], 100); G.forEach(([a, b], i) => wire(g, P[a], P[b], { r: 15, c: i ? 'blue' : 'yellow', w: 5, o: t })); s.forEach((p, i) => g.node(String(i + 1), p, { r: 15, c: 'ink' })); g.node('8', [200, 140], { r: 15, c: 'yellow' }); say(g, `round ${v.r}: ${G.map(([a, b]) => [a + 1, b + 1].sort((x, y) => x - y).join('–')).join('  ')}`, { size: 15 }); return; }
  if (k === 5) { const s = during(t, 0.4, 0.8), P = [[60, 140], [130, 80], [200, 160], [270, 80], [340, 150]]; P.slice(1).forEach((p, i) => wire(g, P[i], p, { r: 14, w: 6, c: tint(i % 2 ? 'blue' : 'pink', i % 2 ? 'pink' : 'blue', s) })); P.forEach((p, i) => g.node(i ? '' : 'x', p, { r: 14, c: 'ink' })); mid(g, s > 0.5 ? 'x misses pink now' : 'x misses blue', 75, 180, { size: 14, c: s > 0.5 ? 'pink' : 'blue' }); mid(g, 'at the inner points: both colours, before and after', 200, 235, { size: 14, c: 'soft', o: t }); return; }
  const s = k === 4 ? during(t, 0, 0.8) : 0, before = { a: 'soft', b: 'yellow', c: 'green' }, after = { a: 'yellow', b: 'green', c: 'pink' }; Object.entries(FAN).forEach(([n, p], i) => { const f = during(s, i / 3, (i + 1) / 3); g.line([[X[0] + 16, X[1]], p], { c: k === 4 ? tint(before[n], after[n], f) : before[n], w: 6, dash: n === 'a' && f < 0.5 }); g.node(n, p, { r: 15, c: 'ink' }); const o = k === 2 ? step(t, i, 3) : 1; mid(g, `spare: ${k === 4 && f > 0.5 ? { a: 'blue', b: 'yellow', c: 'green' }[n] : after[n]}`, p[0] + 75, p[1], { size: 15, c: k === 4 && f > 0.5 ? { a: 'blue', b: 'yellow', c: 'green' }[n] : after[n], o }); }); g.node('x', X, { r: 16, c: 'ink' }); mid(g, `spare: ${k === 4 && s > 0.9 ? 'blue' : 'blue, pink'}`, 70, 185, { size: 15, c: 'blue', o: t }); if (k === 3) { const i = Math.min(2, Math.floor(t * 3)), p = FAN['abc'[i]]; g.circle(p, 23, { c: ['yellow', 'green', 'pink'][i], w: 3 }); say(g, ['a wants yellow: b has it', 'b wants green: c has it', 'c takes pink'][i]); } if (k === 4) say(g, 'the colours move one place', { o: t });
});

// ---------- 28.4 Order of start
const JOB = [['P', 1, 7], ['Q', 3, 11], ['R', 5, 9], ['S', 10, 16], ['T', 12, 21], ['U', 14, 19]], JX = (h) => 30 + h * 15.5, meet = (a, b) => a[1] <= b[2] && b[1] <= a[2];
const place = (J, o) => { const r = {}; o.forEach((i) => { const no = Object.keys(r).filter((j) => meet(J[i], J[j])).map((j) => r[j]); let x = 0; while (no.includes(x)) x++; r[i] = x; }); return r; };
const BYEND = [['P', 1, 3], ['Q', 5, 7], ['R', 2, 10], ['S', 13, 16], ['T', 9, 20]];
const chart = (g, J, o, n, rooms) => { [0, 1, 2, 3].slice(0, rooms).forEach((r) => { mid(g, String(r + 1), 14, 58 + r * 46, { size: 15, c: 'soft' }); g.line([[26, 58 + r * 46], [390, 58 + r * 46]], { c: 'soft', w: 1, o: 0.4 }); }); const r = place(J, o); o.slice(0, n).forEach((i) => { const [m, a, b] = J[i]; g.rect(JX(a), 40 + r[i] * 46, JX(b) - JX(a), 36, { c: HUE[r[i]], fill: 0.55, w: 2 }); mid(g, m, (JX(a) + JX(b)) / 2, 58 + r[i] * 46, { size: 16, bold: true }); }); return r; };
const ring4 = { A: [120, 70], B: [280, 70], C: [280, 210], D: [120, 210] };
const DAY = (n, len) => upto(n).map((i) => [i / n, i / n + len]), least = (n, hit) => { for (let k = 1; k <= n; k++) { const c = [], go = (i) => { if (i === n) return true; for (let x = 0; x < k; x++) if (!c.some((y, j) => j < i && y === x && hit(i, j))) { c[i] = x; if (go(i + 1)) return true; } c.length = i; return false; }; if (go(0)) return c; } return []; };
const clock = (g, n, h, t = 1) => { const A = DAY(n, h / 24), has = (a, x) => (((x - a[0]) % 1) + 1) % 1 < a[1] - a[0], q = upto(240).map((i) => (i + 0.5) / 240), load = Math.max(...q.map((x) => A.filter((a) => has(a, x)).length)), c = least(n, (i, j) => q.some((x) => has(A[i], x) && has(A[j], x))), k = Math.max(...c) + 1, P = (x, R) => [165 + R * Math.sin(2 * Math.PI * x), 135 - R * Math.cos(2 * Math.PI * x)]; g.circle([165, 135], 40, { c: 'soft', w: 1.5 }); ['0', '6', '12', '18'].forEach((s, i) => { const p = P(i / 4, 25); mid(g, s, p[0], p[1], { size: 12, c: 'soft' }); }); A.forEach((a, i) => { const R = 54 + i * 12; g.line(upto(41).map((s) => P(a[0] + ((a[1] - a[0]) * t * s) / 40, R)), { c: HUE[c[i]], w: 7 }); }); mid(g, `at once: ${load}`, 340, 105, { size: 17, c: 'soft', o: t }); mid(g, `desks: ${k}`, 340, 140, { size: 18, bold: true, c: k > load ? 'red' : 'green', o: t }); return { load, k }; };
const order = lesson('Serve them in the order they start', [
  ['Meetings need rooms. Take them in the order of their start, and give each the first free room.', 3.6],
  'When S starts, which rooms are taken? Those of the meetings that are running right now. So they all run at the same moment, and nobody could have saved a room.',
  ['In the order of their end it goes wrong. T meets R and S, which sit in different rooms. But R and S never meet. So three rooms are used, and two would do.', 3.6],
  'As a graph: when a point gets its colour, its coloured neighbours are all joined to each other. With such an order no colour is ever wasted.',
  'Which graphs have such an order? A ring of four has none: whoever comes last, its two neighbours are not joined. One diagonal repairs it.',
  'On a circle the idea breaks. These five shifts run every day, and never more than two at once. But two desks are not enough: it is an odd ring.',
  'Make the shifts longer or shorter. Red means that more desks are needed than people are ever there at once.',
], [slide('h', 'hours', 3, 15, 8)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { chart(g, JOB, upto(6), Math.min(6, 1 + Math.floor(t * 5.99)), 3); return; }
  if (k === 1) { chart(g, JOB, upto(6), 4, 3); g.line([[JX(10), 26], [JX(10), 26 + 160 * during(t, 0, 0.6)]], { c: 'ink', dash: true, w: 2 }); say(g, 'when S starts, only Q is running', { o: during(t, 0.6, 1) }); return; }
  if (k === 2) { const J = BYEND, o = upto(5), n = Math.min(5, 1 + Math.floor(t * 4.99)); const r = chart(g, J, o, n, 3); if (n === 5) say(g, `T gets room ${r[4] + 1}`, { c: 'red' }); return; }
  if (k === 3) { const J = [[60, 135], [150, 60], [150, 210]], M = [270, 135]; J.forEach((p, i) => { J.slice(i + 1).forEach((q) => wire(g, p, q, { r: 17, c: 'green', w: 4, o: during(t, 0.4, 0.8) })); wire(g, p, M, { r: 17, c: 'soft', w: 2 }); }); J.forEach((p, i) => g.node('', p, { r: 17, c: HUE[i] })); g.node('', M, { r: 17, c: tint('soft', 'pink', during(t, 0.8, 1)) }); say(g, 'four all joined: four colours needed', { o: during(t, 0.8, 1) }); return; }
  if (k === 4) { const d = during(t, 0.5, 0.9); ['AB', 'BC', 'CD', 'DA'].forEach((e) => wire(g, ring4[e[0]], ring4[e[1]], { c: 'soft', w: 3 })); wire(g, ring4.B, ring4.D, { c: 'green', w: 4, o: d }); Object.entries(ring4).forEach(([n, p]) => g.node(n, p, { r: 16, c: n === 'A' ? (d > 0.5 ? 'green' : 'red') : n === 'C' ? 'soft' : n === 'D' && d > 0.5 ? 'yellow' : 'blue' })); say(g, d > 0.5 ? 'A last: B and D are joined' : 'A last: B and D are not joined', { c: d > 0.5 ? 'green' : 'red' }); return; }
  clock(g, 5, k === 5 ? 8 : v.h, k === 5 ? t : mix(0.6, 1, t));
});

// ---------- 28.5 Logic
const PAL = { T: 'green', F: 'red', N: 'blue' };
const gate = (a, b, want) => { for (const p of 'TFN') for (const q of 'TFN') for (const o of 'TFN') if (p !== q && q !== o && p !== o && p !== a && q !== b && (!want || o === want)) return { p, q, o }; return null; };
const solve = (x) => { for (const o1 of 'TFN') { const g1 = gate(x[0], x[1], o1); if (!g1) continue; const g2 = gate(g1.o, x[2], 'T'); if (g2) return [g1, g2]; } return [gate(x[0], x[1]), null]; };
const Q = { x: [50, 60], y: [50, 160], z: [50, 235], p: [125, 60], q: [125, 160], o: [180, 110], r: [245, 110], s: [245, 220], w: [300, 165], F: [365, 125], N: [365, 205] };
const LOGE = [['x', 'p'], ['y', 'q'], ['p', 'q'], ['p', 'o'], ['q', 'o'], ['o', 'r'], ['z', 's'], ['r', 's'], ['r', 'w'], ['s', 'w'], ['w', 'F'], ['w', 'N'], ['F', 'N']];
const wires = (g, x, t, upTo = 13) => { const [g1, g2] = solve(x), c = { x: x[0], y: x[1], z: x[2], p: g1.p, q: g1.q, o: g1.o, F: 'F', N: 'N', ...(g2 ? { r: g2.p, s: g2.q, w: g2.o } : {}) }; const shown = new Set(LOGE.slice(0, upTo).flat()); if (upTo < 13) shown.delete('z'); LOGE.slice(0, upTo).forEach(([a, b]) => wire(g, Q[a], Q[b], { r: 15, c: 'soft', w: 2.5 })); [...shown].forEach((n) => { const late = 'pqorsw'.includes(n), i = 'pqorsw'.indexOf(n), f = late ? step(t, i, upTo < 13 ? 3 : 6) : 1; g.node(late ? '' : 'FN'.includes(n) ? n : c[n], Q[n], { r: 15, c: c[n] ? tint('soft', PAL[c[n]], f) : f > 0.5 ? 'pink' : 'soft' }); }); 'xyz'.split('').forEach((n) => shown.has(n) && mid(g, n, Q[n][0] - 28, Q[n][1], { size: 15, c: 'soft' })); return !!g2; };
const thinks = lesson('Three colours can do logic', [
  'A triangle uses all three colours. Call the colour of the first corner T for true, the second F for false, and the third N for neither.',
  'For each statement x two points: x and not x. Both are joined to N, and to each other. So one of them must be true, and the other false.',
  'Now a gate, with one more triangle. If x and y are both false, the two corners next to them can’t be F. So F is left for the third corner.',
  'If one of them is true, the third corner can be T. So its colour says: x or y. A colouring has calculated something.',
  'Two gates in a row make “x or y or z”. Join the end to F and N, so that it has to be T. Then the graph has a colouring only if one of the three is true.',
  'A long formula becomes a large graph. Whoever could decide quickly if three colours are enough could decide every such formula. Nobody knows how.',
  'Switch the three statements. Pink corners find no colour.',
], [slide('x', 'x', 0, 1, 0, 1, (i) => 'FT'[i]), slide('y', 'y', 0, 1, 0, 1, (i) => 'FT'[i]), slide('z', 'z', 0, 1, 1, 1, (i) => 'FT'[i])], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0 || k === 1) { const P = { T: [90, 70], F: [90, 210], N: [190, 140] }; [['T', 'F'], ['F', 'N'], ['T', 'N']].forEach(([a, b]) => wire(g, P[a], P[b], { c: 'soft', w: 3, r: 18 })); Object.entries(P).forEach(([n, p], i) => g.node(n, p, { r: 18, c: k ? PAL[n] : tint('soft', PAL[n], step(t, i, 3)) })); if (k) { const a = [310, 80], b = [310, 200], f = t < 0.5; wire(g, a, b, { c: 'soft', w: 3, r: 18 }); [a, b].forEach((p) => wire(g, p, P.N, { c: 'soft', w: 3, r: 18 })); g.node('', a, { r: 18, c: f ? 'green' : 'red' }); g.node('', b, { r: 18, c: f ? 'red' : 'green' }); mid(g, 'x', 345, 80, { size: 18 }); mid(g, 'not x', 358, 200, { size: 16 }); say(g, f ? 'x is true' : 'x is false', { c: f ? 'green' : 'red' }); } return; }
  if (k === 2 || k === 3) { wires(g, k === 2 ? 'FFF' : 'TFT', t, 5); mid(g, 'x or y', 235, 110, { size: 17, c: k === 2 ? 'red' : 'green', o: during(t, 0.8, 1) }); return; }
  if (k === 5) { ['formula', 'graph', '3 colours?'].forEach((s, i) => { g.rect(20 + i * 128, 110, 104, 44, { c: ['yellow', 'blue', 'pink'][i], fill: 0.2, w: 2, o: step(t, i, 4) }); mid(g, s, 72 + i * 128, 132, { size: 16, o: step(t, i, 4) }); if (i) g.arrow([126 + (i - 1) * 128, 132], [146 + (i - 1) * 128, 132], { c: 'ink', w: 2.5, o: step(t, i, 4) }); }); mid(g, 'yes means: the formula can be true', 200, 190, { size: 16, c: 'green', o: during(t, 0.7, 1) }); mid(g, 'two colours are easy: every choice is forced', 200, 222, { size: 14, c: 'soft', o: during(t, 0.85, 1) }); return; }
  const x = k === 4 ? (t < 0.55 ? 'FTF' : 'FFF') : [v.x, v.y, v.z].map((i) => 'FT'[i]).join(''), ok = wires(g, x, k === 4 ? (t < 0.55 ? during(t, 0, 0.4) : 1) : t); say(g, ok ? 'there is a colouring' : 'no colouring', { c: ok ? 'green' : 'red' });
});

// ---------- 28.6 Registers
const LIVE = [['a', 1, 6], ['b', 2, 9], ['c', 4, 13], ['d', 8, 17], ['e', 11, 20], ['f', 15, 22]], RG = { a: [50, 70], b: [90, 200], c: [170, 70], d: [220, 200], e: [295, 70], f: [345, 200] }, RE = LIVE.flatMap((x, i) => LIVE.slice(i + 1).filter((y) => meet(x, y)).map((y) => [x[0], y[0]]));
const HARD = { a: [200, 35], b: [80, 100], c: [320, 100], d: [120, 225], e: [280, 225], f: [200, 140] }, HE = ['ab', 'ac', 'bd', 'ce', 'de', 'fa', 'fb', 'fc', 'fd', 'fe'].map((e) => [...e]);
const chaitin = (E, V, k) => { let left = [...V]; const pile = [], mem = [], d = (x) => E.filter((e) => e.includes(x) && left.includes(e[0]) && left.includes(e[1])).length; while (left.length) { const v = left.find((x) => d(x) < k); if (v) { pile.push(v); left = left.filter((x) => x !== v); continue; } const m = left.reduce((p, q) => (d(q) > d(p) ? q : p)); mem.push(m); left = left.filter((x) => x !== m); } const c = {}; [...pile].reverse().forEach((x) => { const no = E.filter((e) => e.includes(x)).map((e) => c[e[0] === x ? e[1] : e[0]]); let i = 0; while (no.includes(i)) i++; c[x] = i; }); return { pile, mem, c }; };
const R3 = chaitin(RE, Object.keys(RG), 3);
const memory = lesson('Six variables, three registers', [
  'A program uses six variables. Each is needed from its first to its last step. A processor has only a few places to keep them: registers.',
  'Two that are needed at the same time can’t share a register. Join them. Registers are colours now.',
  ['There are three registers. A variable with fewer than three neighbours is no worry: put it aside, for later there will be a free one. This frees others, too.', 4],
  ['Now take them back, last one first. Each comes back to fewer than three neighbours, so one of the three colours is free.', 4],
  'It can get stuck. Here everybody has three neighbours or more. No one can be put aside safely.',
  'Then one variable has to live in slow memory. Take f, which is in the way of most. The others have only two neighbours left, and it goes on.',
  'How many registers does it take to keep all six? Move the number.',
], [slide('k', 'registers', 1, 5, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { LIVE.forEach(([n, a, b], i) => { const y = 40 + i * 36, s = step(t, i, 6); g.rect(JX(a), y - 11, (JX(b) - JX(a)) * s + 0.1, 22, { c: 'blue', fill: 0.6, w: 0 }); mid(g, n, 14, y, { size: 16 }); }); mid(g, 'time', 372, 262, { size: 13, c: 'soft' }); g.arrow([30, 262], [345, 262], { c: 'soft', w: 1.5 }); return; }
  if (k < 4) { const n = k === 2 ? Math.min(6, Math.floor(t * 6.99)) : k === 3 ? Math.min(6, Math.floor(t * 6.99)) : 0, aside = k === 2 ? R3.pile.slice(0, n) : k === 3 ? R3.pile.slice(0, 6 - n) : []; net(g, RG, RE, { edge: (i, e) => ({ c: 'soft', w: 2.5, upto: k === 1 ? step(t, i, RE.length) : 1, o: e.some((x) => aside.includes(x)) ? 0.15 : 1 }), node: (x) => ({ c: k === 3 && !aside.includes(x) ? HUE[R3.c[x]] : 'soft', o: aside.includes(x) ? 0.25 : 1 }) }); say(g, k === 1 ? `${RE.length} pairs overlap` : aside.length ? `put aside: ${aside.join(' ')}` : k === 2 ? 'all still there' : '3 registers are enough', { o: 1, c: k === 3 && !aside.length ? 'green' : 'yellow' }); return; }
  const m = k === 6 ? v.k : 3, C = chaitin(HE, Object.keys(HARD), m), go = k === 5 ? during(t, 0, 0.4) : 0, col = (x) => (k === 4 ? 'soft' : C.mem.includes(x) ? 'ink' : k === 5 ? tint('soft', HUE[C.c[x]], during(t, 0.5, 1)) : tint('soft', HUE[C.c[x]], t)); net(g, HARD, HE, { edge: (i, e) => ({ c: 'soft', w: 2.5, o: k !== 4 && e.some((x) => C.mem.includes(x)) ? (k === 5 ? 1 - 0.8 * go : 0.2) : 1 }), node: (x) => ({ c: col(x), o: C.mem.includes(x) && k !== 4 ? (k === 5 ? 1 - 0.6 * go : 0.4) : 1 }) }); if (k === 4) Object.entries(HARD).forEach(([x, p], i) => mid(g, String(HE.filter((e) => e.includes(x)).length), p[0] + (x === 'f' ? 0 : p[0] < 200 ? -26 : 26), p[1] + (x === 'f' ? 30 : 0), { size: 16, c: 'red', o: step(t, i, 6) })); say(g, k === 4 ? 'neighbours: never fewer than 3' : C.mem.length ? `in memory: ${C.mem.join(', ')}` : 'all in registers', { c: k === 4 ? 'red' : C.mem.length ? 'yellow' : 'green', o: k === 6 ? 1 : t });
});

void on;
export default { 28.1: forces, 28.2: saving, 28.3: rounds, 28.4: order, 28.5: thinks, 28.6: memory };
