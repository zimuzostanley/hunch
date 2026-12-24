// Chapter 26: flows and cuts.
import { box, comma, during, lesson, link, mid, mix, net, now, plate, slide, step, total, upto } from './b-lib.js';

const AT = { s: [35, 120], a: [135, 45], b: [135, 195], c: [265, 45], d: [265, 195], t: [365, 120] };
const CAP = [['s', 'a', 10], ['s', 'b', 10], ['a', 'c', 8], ['b', 'd', 9], ['a', 'b', 2], ['c', 'd', 6], ['c', 't', 10], ['d', 't', 10]], NOW = [8, 9, 7, 10, 1, 0, 7, 10], FULL = [8, 9, 8, 9, 0, 0, 8, 9], FLOW = [8, 6, 6, 8, 2, 0, 6, 8];
void NOW;
const curveCut = (g, P, o, c = 'pink') => g.line(P, { c, w: 3, dash: true, o });
const CUTS = [[['s'], [[85, 20], [85, 225]]], [['s', 'a'], [[205, 20], [190, 100], [80, 140], [75, 225]]], [['s', 'b'], [[75, 20], [80, 100], [190, 145], [205, 225]]], [['s', 'a', 'b'], [[200, 20], [200, 225]]], [['s', 'a', 'b', 'c'], [[330, 20], [315, 110], [215, 130], [200, 225]]], [['s', 'a', 'b', 'd'], [[200, 20], [215, 110], [315, 130], [330, 225]]], [['s', 'a', 'b', 'c', 'd'], [[318, 20], [318, 225]]]];
const across = (S, w) => [total(CAP.map(([a, b], i) => (S.includes(a) && !S.includes(b) ? w[i] : 0))), total(CAP.map(([a, b], i) => (!S.includes(a) && S.includes(b) ? w[i] : 0)))];
const balance = lesson('Measure it anywhere: the same flow', [
  'Water runs from $s$ to $t$. On each pipe stand the flow and the most it can carry. Two rules hold: never above the limit, and nothing is lost at a joint.',
  'Look at $a$. In come 8. Out go 6 to $c$ and 2 to $b$. What comes in goes out again.',
  'So how much flows in all? Count at $s$: $8 + 6 = 14$. The same 14 must arrive at $t$.',
  'Now draw any line with $s$ on one side and $t$ on the other. What crosses it? Here 6 and 8: again 14.',
  'It has to be so. On the side of $s$, only $s$ makes water, and no joint keeps any. So all 14 must cross.',
  'Sometimes water also comes back over the line. Then take it off: 16 forwards, 2 back, 14 in all.',
  'Slide the line. The flow over it never changes. But the room on it does, and the flow can’t be more than that room.',
], [slide('i', 'line', 1, 7, 4)], (g, at, v) => {
  const k = now(at, 7), ci = k === 3 || k === 4 ? 3 : k === 5 ? 2 : k === 6 ? Math.round(v.i) - 1 : -1, [S, P] = CUTS[Math.max(0, ci)], o = ci >= 0 ? (k === 3 || k >= 5 ? at(k) : 1) : 0; if (o > 0) curveCut(g, P, o);
  net(g, AT, CAP, { directed: true, edge: (i, [a, b]) => { const f = ci >= 0 && S.includes(a) && !S.includes(b), back = ci >= 0 && !S.includes(a) && S.includes(b), hot = (k === 1 && (a === 'a' || b === 'a')) || (k === 2 && (a === 's' || (b === 't' && at(2) > 0.5))); return { c: f || hot ? 'yellow' : back ? 'red' : 'blue', w: 1.5 + FLOW[i] * 0.55, label: `${FLOW[i]}/${CAP[i][2]}`, upto: k === 0 ? step(at(0), Math.min(3, [0, 0, 1, 1, 1, 2, 2, 2][i]), 4) : 1, o: k === 1 && !hot ? 0.35 : 1 }; }, node: (x) => ({ c: x === 's' ? 'green' : x === 't' ? 'pink' : k === 4 && S.includes(x) && at(4) > 0.3 ? 'green' : 'soft' }) });
  const [f, b] = ci >= 0 ? across(S, FLOW) : [0, 0], room = ci >= 0 ? across(S, CAP.map((e) => e[2]))[0] : 0;
  const t = ['', 'at a: 8 in, 6 + 2 out', 'out of s: 14, into t: 14', 'over the line: 6 + 8 = 14', 's makes 14, a and b keep nothing', '16 − 2 = 14', `${f}${b ? ` − ${b}` : ''} = 14, and room for ${room}`][k]; if (t) mid(g, k === 6 && !b ? `14 cross, and there is room for ${room}` : t, 200, 262, { size: 17, bold: true, c: 'yellow', o: k < 6 ? at(k) : 1 });
});

const D4 = { s: [50, 115], u: [200, 40], v: [200, 190], t: [350, 115] };
const twins = lesson('Two arrows for every pipe', [
  'One pipe, room for 8, and 5 are flowing. What could we change? Send up to 3 more. Or send up to 5 less.',
  'So write two arrows. One forwards with 3, the room left. One backwards with 5, what could be taken back. This is the residual network.',
  'The backward arrow is no pipe. Pushing 2 along it only means: let 2 less run through the pipe.',
  ['Now a small network, every pipe with room for 1. The first try goes $s$, $u$, $v$, $t$. After that no free way is left.', 4],
  'But there is an arrow back from $v$ to $u$. So go $s$ to $v$, back to $u$, and on to $t$.',
  'The unit in the middle is cancelled. What is left are two clean routes, along the top and along the bottom. Each joint is still in balance.',
  'Set the flow in the pipe, and read off its two arrows.',
], [slide('f', 'flow', 0, 8, 6)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 3 || k === 6) { const f = k === 6 ? Math.round(mix(3, v.f, at(6))) : k === 2 ? 5 - Math.round(2 * at(2)) : 5, A = [90, 70], B = [310, 70], show = k === 0 ? 0 : k === 1 ? at(1) : 1; mid(g, 'the pipe', 200, 22, { c: 'soft', size: 15 }); link(g, A, B, { c: 'soft', w: 16, o: 0.35 }); link(g, A, B, { c: 'blue', w: 2 + f * 1.6, o: f ? 1 : 0, upto: k === 0 ? during(at(0), 0, 0.5) : 1 }); plate(g, `${f}/8`, 200, 70, { size: 16 }); g.node('u', A, { c: 'soft' }); g.node('v', B, { c: 'soft' });
    if (k === 0) { mid(g, 'up to 3 more', 200, 130, { size: 17, c: 'yellow', o: during(at(0), 0.4, 0.7) }); mid(g, 'up to 5 less', 200, 160, { size: 17, c: 'pink', o: during(at(0), 0.7, 1) }); return; }
    mid(g, 'its two arrows', 200, 128, { c: 'soft', size: 15, o: show }); const a = [90, 195], b = [310, 195]; if (8 - f > 0) { link(g, [90, 183], [310, 183], { r: 18, c: 'yellow', w: 1.5 + (8 - f) * 0.7, o: show }); plate(g, 8 - f, 200, 172, { c: 'yellow', size: 16, o: show }); } if (f > 0) { link(g, [310, 207], [90, 207], { r: 18, c: 'pink', w: 1.5 + f * 0.7, dash: true, o: show }); plate(g, f, 200, 222, { c: 'pink', size: 16, o: show }); } g.node('u', a, { c: 'soft', o: show }); g.node('v', b, { c: 'soft', o: show }); mid(g, `${8 - f} more, or ${f} less`, 200, 266, { size: 17, bold: true, o: show }); if (k === 2) mid(g, 'push 2 back', 320, 240, { c: 'pink', size: 15, o: at(2) }); return; }
  const E = [['s', 'u'], ['s', 'v'], ['u', 'v'], ['u', 't'], ['v', 't']], first = [0, 2, 4], t3 = k === 3 ? at(3) : 1, back = k === 4 ? at(4) : 1; const carried = k < 5 ? first : [0, 1, 3, 4];
  net(g, D4, E, { directed: true, edge: (i) => { const j = first.indexOf(i), on = k === 3 ? j >= 0 && t3 > (j + 1) / 4 : carried.includes(i); return { c: on ? 'blue' : 'soft', w: on ? 6 : 2, o: k === 5 && i === 2 ? 1 - 0.7 * at(5) : 1 }; }, node: (x) => ({ c: x === 's' ? 'green' : x === 't' ? 'pink' : 'soft', r: 15 }) });
  if (k === 4) { [[[60, 136], [180, 197], 'yellow'], [[217, 172], [217, 60], 'red'], [[222, 34], [342, 94], 'yellow']].forEach(([p, q, c], i) => { const u = step(back, i, 3); if (u > 0) g.arrow(p, q, { c, w: 4, dash: c === 'red', upto: u }); }); }
  if (k === 5) { mid(g, '1', 120, 62, { c: 'blue', size: 16, bold: true }); mid(g, '1', 280, 62, { c: 'blue', size: 16, bold: true }); mid(g, '1', 120, 172, { c: 'blue', size: 16, bold: true }); mid(g, '1', 280, 172, { c: 'blue', size: 16, bold: true }); }
  mid(g, ['', '', '', t3 > 0.9 ? 's to u is full, v to t is full: stuck at 1' : 'send 1 through the middle', 's, v, back to u, t', 'the flow is 2'][k], 200, 255, { size: 17, bold: true, c: k === 3 ? 'blue' : 'yellow', o: k === 3 ? 1 : at(k) });
});

const stuck = lesson('Stuck, and that is the proof', [
  'The search for another way fails. Does that mean the flow is as large as can be, or only that we were clumsy?',
  'Colour every joint that $s$ can still reach in the residual network. Here: $s$, then $a$ and $b$. Then it stops.',
  'Why does it stop? Each pipe from green to grey is full. If one had room, its end would be green too.',
  'And no water comes back from grey to green. If any did, we could take it back, and reach its start.',
  'So over this line runs exactly what its pipes can hold: $8 + 9 = 17$. Nothing more can ever cross it, whatever the plan.',
  'So 17 is the most for a flow, and the least for a line. When the search fails, it has found both. This is the max-flow min-cut theorem.',
  'Change two pipes. The green part moves, and its border always holds just as much as flows.',
], [slide('x', 'a to c', 0, 14, 5), slide('y', 's to b', 0, 14, 12)], (g, at, v) => {
  const k = now(at, 7), caps = CAP.map((e) => [...e]); if (k === 6) { caps[2][2] = Math.round(mix(8, v.x, at(6))); caps[1][2] = Math.round(mix(10, v.y, at(6))); }
  const R = (() => { const f = caps.map(() => 0); let val = 0; for (;;) { const up = { s: 0 }, q = ['s']; for (const u of q) caps.forEach(([a, b, c], i) => { if (a === u && c > f[i] && !(b in up)) { up[b] = [i, 1]; q.push(b); } if (b === u && f[i] > 0 && !(a in up)) { up[a] = [i, -1]; q.push(a); } }); if (!('t' in up)) return { f, S: q, val }; const p = []; for (let w = 't'; w !== 's';) { p.push(up[w]); w = up[w][1] > 0 ? caps[up[w][0]][0] : caps[up[w][0]][1]; } const x = Math.min(...p.map(([i, d]) => (d > 0 ? caps[i][2] - f[i] : f[i]))); p.forEach(([i, d]) => { f[i] += d * x; }); val += x; } })();
  const f = k < 6 ? FULL : R.f, S = k < 6 ? ['s', 'a', 'b'] : R.S, seen = (x) => k > 0 && S.includes(x) && (k > 1 || at(1) > S.indexOf(x) / 3);
  if (k === 4 || k === 5) curveCut(g, CUTS[3][1], k === 4 ? at(4) : 1);
  net(g, AT, caps, { directed: true, edge: (i, [a, b]) => { const out = S.includes(a) && !S.includes(b), into = !S.includes(a) && S.includes(b); return { c: k >= 2 && out ? 'red' : k === 3 && into ? 'yellow' : f[i] ? 'blue' : 'soft', w: k === 2 && out ? 3 + 3 * at(2) : k > 2 && out ? 6 : 1.5 + f[i] * 0.4, label: `${f[i]}/${caps[i][2]}`, o: k === 0 ? 0.4 + 0.6 * at(0) : 1 }; }, node: (x) => ({ c: seen(x) ? 'green' : 'soft' }) });
  const lim = total(caps.filter(([a, b]) => S.includes(a) && !S.includes(b)).map((e) => e[2])); const t = ['17 flow, and no free way is left', 'green: s can still get there', 'a to c: 8/8, b to d: 9/9', 'nothing runs from c or d to a or b', 'room on the line: 17', 'largest flow = smallest cut = 17', `flow ${R.val}, border ${lim}`][k]; mid(g, t, 200, 262, { size: 17, bold: true, c: k === 1 ? 'green' : k === 2 ? 'red' : 'yellow', o: k < 6 ? at(k) : 1 });
});

const pathChoice = lesson('A bad path can cost a million rounds', [
  'Here the outer pipes hold a million each, and the one in the middle holds 1. The best flow is two million.',
  ['Take the way through the middle: only 1 fits. Next, the way that takes it back: again only 1 fits. And so on.', 5],
  'That makes two million rounds, for four big pipes. The number of rounds hangs on the numbers written on the pipes.',
  'Now take a way with as few pipes as possible: along the top, then along the bottom. Two rounds, and it is done.',
  'Why do short ways help in general? Sort the joints by their distance from $s$. A shortest way goes one level on with each step.',
  'After pushing, the new arrows lead one level back. So no shortcut ever appears, and distances can only grow.',
  'Each round fills some pipe, and a pipe can fill at most about $n / 2$ times. So about $nm$ rounds are enough, whatever the numbers. Change them.',
], [slide('e', 'outer pipes', 0, 7, 6, 1, (x) => (x < 2 ? String(10 ** x) : `10${'⁰¹²³⁴⁵⁶⁷'[x]}`))], (g, at, v) => {
  const k = now(at, 7);
  if (k === 4 || k === 5) { const L = { s: [40, 120], p: [135, 60], q: [135, 180], x: [250, 60], y: [250, 180], t: [360, 120] }, E = [['s', 'p'], ['s', 'q'], ['p', 'x'], ['q', 'y'], ['q', 'x'], ['x', 't'], ['y', 't']], way = [0, 2, 5]; upto(4).forEach((i) => { g.rect([15, 110, 225, 335][i], 25, 50, 190, { c: 'blue', fill: 0.08, w: 1, o: k === 4 ? step(at(4), i, 5) : 1 }); mid(g, i, [40, 135, 250, 360][i], 232, { c: 'soft', o: k === 4 ? step(at(4), i, 5) : 1 }); }); net(g, L, E, { directed: true, edge: (i) => ({ c: way.includes(i) ? 'yellow' : 'soft', w: way.includes(i) ? 4 : 2 }), node: (x) => ({ c: x === 's' ? 'green' : x === 't' ? 'pink' : 'soft' }) }); if (k === 5) [['p', 's'], ['x', 'p'], ['t', 'x']].forEach(([a, b], i) => { const o = step(at(5), i, 3), A = L[a], B = L[b], P = upto(11).map((j) => [mix(A[0], B[0], 0.14 + 0.072 * j), mix(A[1], B[1], 0.14 + 0.072 * j) - 26 * Math.sin((j / 10) * Math.PI)]); g.line(P.slice(0, 10), { c: 'red', w: 3, dash: true, o }); g.arrow(P[8], P[10], { c: 'red', w: 3, o }); }); mid(g, k === 4 ? 'steps from s: 0, 1, 2, 3' : 'new arrows: back by one level', 200, 262, { size: 17, bold: true, c: k === 4 ? 'yellow' : 'red', o: at(k) }); return; }
  const last = k === 6, M = last ? 10 ** Math.round(mix(3, v.e, at(6))) : 1e6, big = comma(M), rounds = k === 1 ? Math.min(6, Math.floor(6 * at(1) + 1e-9)) : 0, frac = k === 1 ? (6 * at(1)) % 1 : 0, odd = rounds % 2 === 0, E = [['s', 'a', big], ['s', 'b', big], ['a', 'b', 1], ['a', 't', big], ['b', 't', big]], A = { s: [50, 110], a: [200, 35], b: [200, 185], t: [350, 110] };
  const live = k === 1 && rounds < 6 ? (odd ? [0, 2, 4] : [1, 2, 3]) : k === 3 ? (at(3) < 0.5 ? [0, 3] : [1, 4]) : k === 6 ? [] : []; net(g, A, E, { directed: true, edge: (i) => ({ c: live.includes(i) ? (i === 2 && !odd && k === 1 ? 'red' : 'yellow') : k === 3 && at(3) >= 0.5 && [0, 3].includes(i) ? 'blue' : 'soft', w: live.includes(i) ? 5 : 2.5, upto: k === 0 ? step(at(0), i, 5) : 1 }), node: (x) => ({ c: x === 's' ? 'green' : x === 't' ? 'pink' : 'soft' }) });
  const t = ['best: 2,000,000', `round ${Math.max(1, Math.min(6, rounds + (frac > 0 ? 1 : 0)))}: + 1${odd || rounds === 6 ? '' : ', going back over the middle'}`, '2,000,000 rounds of 1 each', at(3) < 0.5 ? 'top: 1,000,000' : 'bottom: 1,000,000 more, done', '', '', `through the middle: ${comma(2 * M)} rounds`][k]; mid(g, t, 200, 232, { size: 17, bold: true, c: k === 2 || last ? 'red' : 'yellow', o: k < 6 && k !== 1 ? at(k) : 1 }); if (last) mid(g, 'shortest ways: 2 rounds', 200, 262, { size: 17, bold: true, c: 'green' });
});

const PP = [[130, 55], [130, 125], [130, 195]], JJ = [[270, 55], [270, 125], [270, 195]], SS = [30, 125], TT = [370, 125], CAN = [[0, 0], [0, 1], [1, 0], [2, 1], [2, 2]];
const disguise = lesson('A flow in disguise', [
  'Three people, three jobs. A line means: this person can do this job. Each person gets at most one job, and each job one person. How many can work?',
  'Put $s$ before the people and $t$ behind the jobs, and let every pipe hold 1. Then a person can take in only 1, so gets only one job.',
  ['Fill it: person 1 gets job 1, person 3 gets job 2. For person 2 only job 1 is possible, and that is taken.', 4],
  'The backward arrows help. 2 takes job 1, so 1 moves to job 2, so 3 moves to job 3. The flow is 3, and all have work.',
  'All pipes hold whole numbers, so the method only ever pushes whole numbers. Nobody ends up with half a job.',
  'Other limits fit in the same way. A joint that lets only 5 through is split in two, with a pipe of 5 in between.',
  'Several starting points? Put one new source before them all. Slide through the examples.',
], [slide('i', 'example', 1, 3, 2)], (g, at, v) => {
  const k = now(at, 7);
  if (k >= 5) { const i = k === 5 ? 1 : Math.round(v.i), o = k === 5 ? at(5) : 1; if (i === 1) { mid(g, 'at most 5 through v', 200, 30, { size: 16, c: 'yellow' }); [[-1, 80], [1, 170]].forEach(([q, y]) => { link(g, [40, y], [150, 125], { c: 'soft' }); link(g, [250, 125], [360, y], { c: 'soft' }); void q; }); const d = 50 * o; g.node('v', [200 - d, 125], { c: 'blue', r: 17 }); if (o > 0.2) { link(g, [200 - d, 125], [200 + d, 125], { r: 19, c: 'yellow', w: 5 }); g.node('v′', [200 + d, 125], { c: 'blue', r: 17 }); plate(g, '5', 200, 125, { c: 'yellow', size: 16, o }); } mid(g, 'one joint becomes two and a pipe', 200, 235, { size: 16, bold: true, c: 'yellow', o }); }
    if (i === 2) { mid(g, 'several sources', 200, 30, { size: 16, c: 'yellow' }); [55, 125, 195].forEach((y, j) => { link(g, [50, 125], [180, y], { c: 'yellow', w: 3, dash: true, o: at(k) }); link(g, [180, y], [330, 125], { c: 'soft' }); g.node(`s${'₁₂₃'[j]}`, [180, y], { c: 'blue', r: 16 }); plate(g, '∞', 115, (125 + y) / 2, { c: 'yellow', size: 15, o: at(k) }); }); g.node('s', [50, 125], { c: 'green', r: 16, o: at(k) }); g.node('t', [330, 125], { c: 'pink', r: 16 }); mid(g, 'one new source, with pipes without a limit', 200, 235, { size: 16, bold: true, c: 'yellow' }); }
    if (i === 3) { mid(g, 'pipes both ways', 200, 30, { size: 16, c: 'yellow' }); link(g, [90, 160], [310, 160], { c: 'soft', w: 3 }); link(g, [300, 148], [214, 82], { c: 'yellow', w: 3 }); link(g, [186, 82], [100, 148], { c: 'yellow', w: 3 }); g.node('u', [90, 160], { c: 'blue', r: 16 }); g.node('v', [310, 160], { c: 'blue', r: 16 }); g.node('w', [200, 72], { c: 'yellow', r: 16 }); mid(g, 'a new joint in one of the two', 200, 235, { size: 16, bold: true, c: 'yellow' }); } return; }
  const pairs = k < 2 ? [] : k === 2 ? CAN.filter((_, i) => (i === 0 && at(2) > 0.2) || (i === 3 && at(2) > 0.5)) : k === 3 ? (at(3) > 0.85 ? [CAN[1], CAN[2], CAN[4]] : [CAN[0], CAN[3]]) : [CAN[1], CAN[2], CAN[4]], so = k === 0 ? 0 : k === 1 ? at(1) : 1, has = (c) => pairs.includes(c);
  PP.forEach((p, i) => { link(g, SS, p, { c: pairs.some((x) => x[0] === i) ? 'blue' : 'soft', w: pairs.some((x) => x[0] === i) ? 4 : 1.5, o: so }); }); JJ.forEach((p, i) => link(g, p, TT, { c: pairs.some((x) => x[1] === i) ? 'blue' : 'soft', w: pairs.some((x) => x[1] === i) ? 4 : 1.5, o: so }));
  CAN.forEach((c, i) => link(g, PP[c[0]], JJ[c[1]], { c: has(c) ? 'blue' : 'soft', w: has(c) ? 5 : 2, upto: k === 0 ? step(at(0), i, 5) : 1 }));
  if (k === 3 && at(3) <= 0.85) { const Z = [[1, 0, 0], [0, 0, 1], [0, 1, 0], [2, 1, 1], [2, 2, 0]]; Z.forEach(([p, j, b], i) => { const o = step(at(3), i, 6.2); if (o > 0) (b ? link(g, JJ[j], PP[p], { c: 'red', w: 4, dash: true, upto: o }) : link(g, PP[p], JJ[j], { c: 'yellow', w: 4, upto: o })); }); }
  PP.forEach((p, i) => g.node(i + 1, p, { c: k === 2 && i === 1 && at(2) > 0.75 ? 'red' : 'green', r: 16 })); JJ.forEach((p, i) => g.node(i + 1, p, { c: 'pink', r: 16 })); if (so > 0) { g.node('s', SS, { c: 'soft', o: so }); g.node('t', TT, { c: 'soft', o: so }); } mid(g, 'people', 130, 22, { c: 'green', size: 15 }); mid(g, 'jobs', 270, 22, { c: 'pink', size: 15 });
  if (k === 4) upto(5).forEach((i) => box(g, [120 + i * 40, 268], 32, 24, i < 3 ? 1 : 0, { c: i < 3 ? 'blue' : 'soft', o: step(at(4), i, 5) }));
  mid(g, ['', 'every pipe holds 1', at(2) > 0.75 ? 'stuck at 2' : 'one after the other', at(3) > 0.85 ? 'flow 3: all have work' : 'yellow: new, red: taken back', 'on each line 0 or 1, never a half'][k], 200, 240, { size: 17, bold: true, c: 'yellow', o: k === 1 || k === 4 ? at(k) : 1 });
});
export default { 26.1: balance, 26.2: twins, 26.3: stuck, 26.4: pathChoice, 26.5: disguise };
