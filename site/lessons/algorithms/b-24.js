// Chapter 24: relaxation and the three orders in which to do it.
import { box, comma, dp, during, lesson, lg, link, mid, mix, net, now, plate, slide, step, total, upto, words } from './b-lib.js';

const show = (x) => (x === Infinity ? '∞' : dp(x, 0));
const TRI = { s: [60, 124], u: [200, 58], v: [340, 124] };
const relaxing = lesson('One question for one arrow', [
  'Beside every town stands an estimate: the length of the best way from $s$ found so far. Here $v$ says 9.',
  'The town $u$ can be reached in 5, and the arrow from $u$ to $v$ has length 2. So there is a way to $v$ of length 7.',
  'Seven beats nine, so $v$ takes the new number. This is called relaxing the arrow. $v$ also notes that it came from $u$.',
  'If the old estimate had been 6, nothing would have happened. Relaxing can only lower a number.',
  'Can a number fall too low? No. Each estimate is the length of some real way, and no real way beats the shortest one.',
  'If no arrow can lower anything any more, then along every way each step holds. Add the steps up: no way is shorter than the estimate.',
  'So that is the goal: relax until nothing moves. Try the numbers, and see when $v$ changes.',
], [slide('u', 'estimate at u', 0, 12, 4), slide('w', 'arrow u to v', -4, 9, 7)], (g, at, v) => {
  const k = now(at, 7), last = k === 6, d = last ? Math.round(mix(5, v.u, at(6))) : 5, w = last ? Math.round(mix(2, v.w, at(6))) : 2, old = k === 3 ? 6 : 9, way = d + w, hit = way < old, neu = k < 2 ? 9 : k === 2 ? (at(2) > 0.55 ? 7 : 9) : k === 3 ? 6 : hit ? way : old, o0 = at(0);
  link(g, TRI.s, TRI.u, { c: 'soft', dash: true, o: o0 }); link(g, TRI.s, TRI.v, { c: 'soft', dash: true, o: o0 }); plate(g, k === 3 ? '6' : '9', 200, 125, { o: o0, c: 'soft' });
  link(g, TRI.u, TRI.v, { c: k === 0 ? 'soft' : hit || k < 3 ? 'yellow' : 'red', w: k === 0 ? 2 : 4, o: k === 0 ? 0.5 * o0 : 1, upto: k === 1 ? at(1) : 1 }); if (k > 0) plate(g, dp(w, 0), 273, 84, { c: 'yellow' });
  const tag = (s, p, c, o = 1) => box(g, p, 46, 28, s, { c, size: 17, o }); g.node('s', TRI.s, { c: 'blue', o: o0 }); g.node('u', TRI.u, { c: 'blue', o: o0 }); g.node('v', TRI.v, { c: k >= 2 && hit && k !== 3 ? 'green' : 'blue', o: o0 }); tag('0', [60, 158], 'blue', o0); tag(dp(d, 0), [200, 22], 'blue', o0); tag(dp(neu, 0), [340, 158], neu < old ? 'green' : 'soft', o0);
  const line = ['', '5 + 2 = 7', '7 < 9, so v says 7, from u', '7 is not below 6: nothing changes', '', '', `${dp(d, 0)} + ${w < 0 ? `(${dp(w, 0)})` : w} = ${dp(way, 0)}${hit ? ` is below 9: v says ${dp(way, 0)}` : ' is not below 9: nothing changes'}`][k];
  if (line) mid(g, line, 200, 215, { size: 17, bold: true, c: k === 3 || (last && !hit) ? 'red' : 'yellow', o: k < 6 ? at(k) : 1 });
  if (k === 4) { g.line([[60, 236], [340, 236]], { c: 'soft', w: 2 }); g.dot([150, 236], { c: 'green', r: 6 }); mid(g, 'true distance', 150, 260, { c: 'green' }); const x = mix(330, 172, at(4)); g.dot([x, 236], { c: 'yellow', r: 6 }); mid(g, 'estimate', x, 212, { c: 'yellow' }); }
  if (k === 5) { const t = ['d[a] ≤ d[s] + w', 'd[b] ≤ d[a] + w′', 'd[v] ≤ d[b] + w″']; t.forEach((x, i) => mid(g, x, 105, 196 + i * 26, { c: 'yellow', o: step(at(5), i, 4) })); g.arrow([190, 222], [222, 222], { c: 'soft', w: 2, o: step(at(5), 3, 4) }); mid(g, 'd[v] ≤ whole way', 310, 222, { c: 'green', bold: true, size: 15, o: step(at(5), 3, 4) }); }
});

const CH = upto(5).map((i) => [40 + i * 80, 80]), NAMES = ['s', 'a', 'b', 'c', 'd'];
/** Rounds of Bellman-Ford along a chain of arrows of length 1: what is right after n single steps. */
const chain = (order, n) => { const d = [0, ...upto(4).map(() => Infinity)]; for (let i = 0; i < n; i++) { const e = order[i % 4]; d[e] = Math.min(d[e], d[e - 1] + 1); } return d; };
const GOOD = [1, 2, 3, 4], BAD = [4, 3, 2, 1], MIXED = [2, 1, 4, 3];
const order = lesson('News that has to travel in order', [
  'The shortest way to $d$ goes through $a$, $b$ and $c$. Each arrow has length 1. Only $s$ knows its number at the start.',
  ['Relax the four arrows from left to right. Every number is right the first time, since the one before it is right already.', 4],
  ['Now the same arrows from right to left. The first three pass on nothing, as their tails still say ∞. Only $a$ learns its number.', 4],
  ['So go round again, and again. Each round moves the news at least one arrow further, whatever the order.', 6],
  'A shortest way visits no town twice, so with $n$ towns it has at most $n - 1$ arrows. After $n - 1$ rounds every number is right.',
  'That is Bellman-Ford: $n - 1$ rounds over all $m$ arrows, about $nm$ steps. Slow, but it needs no luck and no good order.',
  'Another order: second, first, fourth, third. Step through it. How many rounds does the news need?',
], [slide('n', 'arrows relaxed', 0, 16, 8)], (g, at, v) => {
  const k = now(at, 7), ord = k === 1 ? GOOD : k < 6 ? BAD : MIXED, n = k === 0 ? 0 : k === 1 || k === 2 ? Math.floor(4 * at(k) + 1e-9) : k === 3 ? 4 + Math.floor(12 * at(3) + 1e-9) : k < 6 ? 16 : Math.round(mix(0, v.n, at(6))), d = chain(ord, n), cur = n > 0 && k !== 4 && k !== 5 ? ord[(n - 1) % 4] : 0;
  upto(4).forEach((i) => link(g, CH[i], CH[i + 1], { c: cur === i + 1 ? 'yellow' : 'soft', w: cur === i + 1 ? 5 : 2, o: k === 0 ? step(at(0), i, 4) : 1 }));
  NAMES.forEach((x, i) => { const right = d[i] === i; g.node(x, CH[i], { c: right ? 'green' : 'soft' }); box(g, [CH[i][0], 122], 40, 28, show(d[i]), { c: right ? 'green' : 'soft', size: 17 }); });
  if (k > 0 && k < 4 || k === 6) { words(g, 'order in each round', 30, 172, { c: 'soft' }); ord.forEach((e, i) => box(g, [210 + i * 46, 172], 38, 28, `${NAMES[e - 1]}${NAMES[e]}`, { c: cur === e ? 'yellow' : 'soft', fill: cur === e ? 0.45 : 0.12 })); mid(g, n ? `round ${Math.ceil(n / 4)}, arrow ${((n - 1) % 4) + 1}` : 'before the first round', 200, 215, { size: 16, bold: true, c: 'yellow' }); mid(g, d[4] === 4 ? 'd is right' : `${d.filter((x, i) => x === i).length} of 5 are right`, 200, 245, { size: 15, c: 'green' }); }
  if (k === 4) { mid(g, '5 towns', 110, 190, { size: 17, o: during(at(4), 0, 0.3) }); g.arrow([150, 190], [180, 190], { c: 'soft', w: 2, o: during(at(4), 0.2, 0.5) }); mid(g, 'at most 4 arrows', 260, 190, { size: 17, o: during(at(4), 0.3, 0.6) }); mid(g, 'so 4 rounds are enough', 200, 228, { size: 17, bold: true, c: 'yellow', o: during(at(4), 0.6, 1) }); }
  if (k === 5) { upto(4).forEach((i) => box(g, [200, 172 + i * 26], 220 * step(at(5), i, 5) + 1, 20, step(at(5), i, 5) > 0.9 ? `round ${i + 1}: all m arrows` : '', { c: 'blue', size: 13 })); mid(g, '(n − 1) · m', 200, 278, { size: 17, bold: true, c: 'yellow', o: step(at(5), 4, 5) }); }
});

const LP = { s: [55, 90], a: [150, 90], b: [265, 45], c: [265, 145], t: [350, 45] };
const loops = lesson('A loop that pays you', [
  'Lengths can be below 0: a downhill road, or a payment you receive. A single one does no harm.',
  ['But add up this loop: $1 - 5 + 1 = -3$. Each time round, the way gets 3 shorter.', 4],
  ['So there is no shortest way to $a$. Go round once more and you have a better one, for ever. The same for all towns behind the loop.', 5],
  'How can a program notice? Suppose no arrow of the loop could be relaxed. Then each head is at most its tail plus the arrow.',
  'Add these three lines. $a$, $b$ and $c$ stand once on the left and once on the right, so they cancel. What is left: $0 \\le -3$. False.',
  'So on such a loop some arrow can always be relaxed. After $n - 1$ rounds, do one more: if anything still changes, there is one.',
  'Change the arrow from $b$ to $c$. At which sum does the loop stop being a problem?',
], [slide('w', 'b to c', -6, 2, 1)], (g, at, v) => {
  const k = now(at, 7), w = k === 6 ? Math.round(mix(-5, v.w, at(6))) : -5, sum = 2 + w, bad = sum < 0, E = [['s', 'a', 4], ['a', 'b', 1], ['b', 'c', w], ['c', 'a', 1], ['b', 't', 2]], ringUp = k === 1 ? at(1) : k === 2 ? (at(2) * 3) % 1 : -1;
  net(g, LP, E, { directed: true, edge: (i) => { const inL = i > 0 && i < 4; return { c: inL && k > 0 ? (bad ? 'red' : 'green') : 'soft', w: inL && k > 0 ? 4 : 2, upto: k === 0 ? step(at(0), i, 5) : 1, textc: i === 2 && w < 0 ? 'red' : 'ink' }; }, node: (x) => ({ c: k >= 2 && bad && x !== 's' ? 'red' : 'blue' }) });
  if (ringUp >= 0) { const P = [LP.a, LP.b, LP.c, LP.a], s = Math.min(2.999, ringUp * 3), i = Math.floor(s); g.dot([mix(P[i][0], P[i + 1][0], s - i), mix(P[i][1], P[i + 1][1], s - i)], { c: 'yellow', r: 9, o: 1 - during(at(k), 0.97, 1) }); }
  if (k === 0) mid(g, 's to a to b to c: 4 + 1 − 5 = 0', 200, 215, { size: 16, c: 'yellow', o: during(at(0), 0.6, 1) });
  if (k === 1) mid(g, 'once round: −3', 200, 215, { size: 18, bold: true, c: 'red', o: at(1) });
  if (k === 2) { const n = Math.min(3, Math.floor(at(2) * 3 + 1e-9)); upto(n + 1).forEach((i) => box(g, [80 + i * 80, 215], 62, 30, dp(4 - 3 * i, 0), { c: 'red', size: 17 })); mid(g, 'length to a, after each time round', 200, 250, { c: 'soft' }); }
  if (k === 3 || k === 4) { [['d[b] ≤ d[a] + 1'], ['d[c] ≤ d[b] − 5'], ['d[a] ≤ d[c] + 1']].forEach(([x], i) => mid(g, x, 120, 200 + i * 28, { size: 16, o: k === 3 ? step(at(3), i, 3) : 1, c: k === 4 ? 'soft' : 'ink' })); if (k === 4) { g.arrow([195, 228], [230, 228], { c: 'soft', w: 2, o: at(4) }); mid(g, '0 ≤ −3', 300, 228, { size: 20, bold: true, c: 'red', o: at(4) }); } }
  if (k === 5) { upto(4).forEach((i) => box(g, [70 + i * 56, 210], 48, 28, String(i + 1), { c: 'blue', o: step(at(5), i, 5) })); box(g, [320, 210], 76, 28, 'one more', { c: 'red', o: step(at(5), 4, 5) }); mid(g, 'still something to relax: a loop below 0', 200, 250, { size: 15, bold: true, c: 'red', o: step(at(5), 4, 5) }); }
  if (k === 6) { mid(g, `1 ${w < 0 ? `− ${-w}` : `+ ${w}`} + 1 = ${dp(sum, 0)}`, 200, 212, { size: 18, bold: true, c: bad ? 'red' : 'green' }); mid(g, bad ? 'no shortest way behind the loop' : sum === 0 ? 'going round changes nothing: fine' : 'going round only costs: fine', 200, 246, { size: 15 }); }
});

const DV = ['s', 'a', 'b', 'c', 'd', 'e'], DP = Object.fromEntries(DV.map((x, i) => [x, [35 + i * 66, 110]])), DE = [['s', 'a', 5], ['s', 'b', 3], ['a', 'c', -4], ['b', 'c', 4], ['b', 'd', 2], ['c', 'e', 2], ['d', 'e', 1]];
const arch = (g, e, o, i) => { const a = DP[e[0]], b = DP[e[1]], gap = DV.indexOf(e[1]) - DV.indexOf(e[0]), up = [1, 2, 5].includes(i) ? 1 : -1; if (gap === 1) { link(g, a, b, o); plate(g, dp(e[2], 0), (a[0] + b[0]) / 2, 110, { size: 13, o: o.o ?? 1 }); return; } const h = 46, m = (a[0] + b[0]) / 2, P = upto(17).map((j) => { const t = 0.12 + (0.76 * j) / 16; return [mix(a[0], b[0], t), 110 - up * 4 * h * t * (1 - t)]; }); g.line(P.slice(0, 16), { w: 2, ...o }); g.arrow(P[14], P[16], { w: 2, ...o }); plate(g, dp(e[2], 0), m, 110 - up * h, { size: 13, c: e[2] < 0 ? 'red' : 'ink', o: o.o ?? 1 }); };
const sweep = (n, best) => { const d = Object.fromEntries(DV.map((x) => [x, x === 's' ? 0 : best === Math.min ? Infinity : -Infinity])); DV.slice(0, n).forEach((u) => DE.forEach(([a, b, w]) => { if (a === u) d[b] = best(d[b], d[a] + w); })); return d; };
const oneSweep = lesson('No loops: one sweep is enough', [
  'If the arrows form no loop, the towns can stand in a row with every arrow pointing right. That is a topological order.',
  'Start at the left. When you come to a town, everything that could lower its number stands to its left, and is done.',
  ['So its number is final. Relax the arrows that leave it once, and walk on. One sweep, each arrow used once.', 6],
  'One arrow here is below 0. It does no harm: without loops there can be no loop below 0 either.',
  'Compare. In any order, $n - 1$ rounds over all arrows. In this order, one round. The order does the work.',
  ['The longest way works too: keep the larger number instead. If arrows are jobs, it says when the whole project can end.', 5],
  'With loops, that trick fails: going round makes a way longer for ever. Step through the sweep for the shortest ways.',
], [slide('n', 'towns done', 0, 6, 3)], (g, at, v) => {
  const k = now(at, 7), best = k === 5 ? Math.max : Math.min, n = k === 0 ? 0 : k === 1 ? 1 : k === 2 ? 1 + Math.floor(5 * at(2) + 1e-9) : k < 5 ? 6 : k === 5 ? Math.floor(6 * at(5) + 1e-9) : Math.round(mix(0, v.n, at(6))), d = sweep(n, best), cur = DV[n - 1];
  DE.forEach((e, i) => { const on = (k === 1 || k === 2 || k >= 5) && e[0] === cur; arch(g, e, { c: on ? 'yellow' : k === 3 && e[2] < 0 ? 'red' : DV.indexOf(e[0]) < n && k < 6 && k !== 5 ? 'soft' : 'soft', w: on || (k === 3 && e[2] < 0) ? 4 : 2, o: k === 0 ? step(at(0), i, 7) : 1 }, i); });
  DV.forEach((x, i) => { const done = i < n; g.node(x, DP[x], { c: done ? 'green' : 'blue' }); const y = Math.abs(d[x]) === Infinity ? '?' : dp(d[x], 0); if (k !== 4) box(g, [DP[x][0], 195], 42, 28, y, { c: done ? 'green' : 'soft', size: 16, o: k === 0 ? at(0) : 1 }); });
  const t = ['', 'arrows only come in from the left', n >= 6 ? 'done: 7 arrows, each relaxed once' : `${cur} is final`, 's to a to c to e: 5 − 4 + 2 = 3', '', n >= 6 ? 'the project ends after 9' : 'keeping the larger number', n === 0 ? 'nothing done yet' : n === 6 ? 'all final' : `final: ${DV.slice(0, n).join(', ')}`][k]; if (t) mid(g, t, 200, 240, { size: 16, bold: true, c: 'yellow', o: k < 6 && k !== 2 ? at(k) : 1 });
  if (k === 4) { mid(g, 'any order', 62, 200, { size: 13 }); upto(5).forEach((i) => box(g, [138 + i * 48, 200], 42, 24, '7', { c: 'red', o: step(at(4), i, 7) })); mid(g, 'this order', 62, 236, { size: 13 }); box(g, [138, 236], 42, 24, '7', { c: 'green', o: step(at(4), 5, 7) }); mid(g, '35 relaxations or 7', 200, 270, { size: 16, bold: true, c: 'yellow', o: step(at(4), 6, 7) }); }
});

const near = lesson('Why the nearest one is finished', [
  'Dijkstra’s algorithm always takes the smallest estimate, calls it final, and never looks back. Here that is $u$, with 8.',
  'Could there be a better way to $u$? It starts among the finished towns, so somewhere it has to leave them.',
  'Say it leaves to $y$. The number of $y$ is at least 8, or $y$ would have been taken first.',
  'From $y$ on to $u$ the way costs 0 or more. So the whole way costs at least 8. No better way can exist.',
  'Now let the arrow from $y$ to $u$ be $-6$. The way through $y$ costs $10 - 6 = 4$, but $u$ has been called final already.',
  'So the argument stands on one leg: no length below 0. Without that, use Bellman-Ford, or a sweep if there are no loops.',
  'Change the arrow from $y$ to $u$. When is 8 the right answer?',
], [slide('w', 'y to u', -8, 6, -1)], (g, at, v) => {
  const k = now(at, 7), w = k < 4 ? 3 : k === 4 ? -6 : k === 5 ? -6 : Math.round(mix(-6, v.w, at(6))), P = { s: [60, 110], x: [125, 165], u: [300, 60], y: [290, 185] }, wrong = 10 + w < 8;
  const blob = upto(25).map((i) => [95 + 78 * Math.cos((i * Math.PI) / 12), 128 + 88 * Math.sin((i * Math.PI) / 12)]); g.poly(blob, { c: 'green', fill: 0.1, w: 2, dash: true, o: k === 0 ? at(0) : 1 }); mid(g, 'finished', 80, 62, { c: 'green', size: 13, o: k === 0 ? at(0) : 1 });
  const E = [['s', 'u', 8], ['s', 'x', 4], ['x', 'y', 6], ['y', 'u', w]]; const seen = (i) => (i === 0 ? 1 : i === 1 ? 1 : i === 2 ? (k === 0 ? 0 : k === 1 ? at(1) : 1) : k < 3 ? 0 : k === 3 ? at(3) : 1);
  net(g, P, E.filter((_, i) => seen(i) > 0), { directed: true, edge: (i, e) => { const id = E.indexOf(e); return { c: id === 0 ? 'blue' : id === 3 && w < 0 ? 'red' : k > 0 ? 'yellow' : 'soft', w: k > 0 && id > 0 ? 4 : 3, upto: seen(id), label: seen(id) < 0.6 ? '' : id === 2 && k === 1 ? '?' : dp(e[2], 0) }; }, node: (x) => (x === 'y' && k === 0 ? { c: 'soft', o: 0.35 } : { c: x === 's' || x === 'x' ? 'green' : x === 'u' ? (k >= 4 && wrong ? 'red' : 'yellow') : 'blue', tag: x === 'u' ? '8' : x === 'y' && k >= 2 ? '10' : '', off: [30, 0] }) });
  const t = ['the smallest estimate outside: 8', 'every other way leaves the finished part', '10 is not below 8', '10 + something not below 0 ≥ 8', '10 − 6 = 4, less than 8', 'the step needs lengths of 0 or more', `through y: 10 ${w < 0 ? `− ${-w}` : `+ ${w}`} = ${dp(10 + w, 0)}`][k]; mid(g, t, 200, 236, { size: 16, bold: true, c: k === 4 || (k === 6 && wrong) ? 'red' : 'yellow', o: k < 6 ? at(k) : 1 }); if (k === 6) mid(g, wrong ? '8 is wrong, and nobody is told' : '8 is right', 200, 264, { size: 15, c: wrong ? 'red' : 'green' });
});

const TP = { s: [200, 30], y: [110, 90], t: [70, 160], z: [290, 90], x: [150, 210], q: [320, 170] }, TE = [['s', 'y', 5], ['s', 'z', 6], ['y', 't', 3], ['t', 'x', 1], ['z', 'x', 7], ['z', 'q', 2], ['x', 'q', 6]], PI = { y: 's', z: 's', t: 'y', x: 't', q: 'z' };
const routes = lesson('One letter each, and every route is there', [
  'We know how far each town is. But which way do you go? Each time a number drops, note who lowered it.',
  'At the end each town keeps one letter: the town just before it on a shortest way. $s$ keeps none.',
  ['Follow the letters back from $x$: first $t$, then $y$, then $s$. Read backwards, that is the way: $s$, $y$, $t$, $x$.', 5],
  'Why is one letter enough? Because the first part of a shortest way is itself a shortest way.',
  'If there were a shorter way to $t$, you could put it in place of the old part. Then the way to $x$ would get shorter too.',
  'So all shortest ways share their beginnings and form a tree. With two equally good ways to a town, it keeps just one.',
  'Pick a town and follow its letters back.',
], [slide('i', 'town', 1, 5, 4, 1, (i) => 'ytzqx'[i - 1])], (g, at, v) => {
  const k = now(at, 7), name = k === 6 ? 'ytzqx'[Math.round(v.i) - 1] : 'x', path = (x) => (x === 's' ? ['s'] : [...path(PI[x]), x]), way = path(name).reverse(), isTree = (e) => PI[e[1]] === e[0], t = k === 2 ? at(2) : k === 6 ? at(6) : 1, lit = (e) => { const i = way.indexOf(e[1]); return i >= 0 && way[i + 1] === e[0] ? i : -1; }, walking = k === 2 || k === 6, better = k === 4;
  net(g, TP, TE, { directed: true, edge: (i, e) => { const j = lit(e), on = walking ? j >= 0 && t * (way.length - 1) >= j + 0.5 : (k === 3 || k === 4) && j >= 0; return { c: on ? (k >= 3 && k < 5 && e[1] !== 'x' ? 'green' : 'yellow') : isTree(e) && k >= 1 ? 'blue' : 'soft', w: on ? 5 : isTree(e) && k >= 1 ? (k === 1 ? mix(2, 4, at(1)) : 3) : 2, o: k === 5 && !isTree(e) ? 1 - 0.8 * at(5) : k === 0 ? step(at(0), i, 7) : 1, dash: better && on && e[1] !== 'x' }; }, node: (x) => ({ c: walking && way.indexOf(x) >= 0 && way.indexOf(x) <= t * (way.length - 1) ? 'yellow' : 'blue', tag: (k > 1 || at(1) > 'syztxq'.indexOf(x) / 6) && k > 0 && PI[x] && k !== 4 ? `from ${PI[x]}` : '', tagc: 'green', off: { y: [-52, -4], t: [-30, 26], z: [52, -4], x: [0, 27], q: [0, 27] }[x] }) });
  if (better) { const P = upto(11).map((j) => { const i = j + 1, q = (i / 12) * Math.PI; return [mix(200, 70, i / 12) - 85 * Math.sin(q) * 0.9, mix(30, 160, i / 12) - 28 * Math.sin(q)]; }); g.line(P, { c: 'pink', w: 4, upto: at(4) }); mid(g, 'shorter?', 48, 32, { c: 'pink', o: at(4) }); }
  const s = ['', '', at(2) > 0.95 ? 's, y, t, x' : 'back from x', 's, y, t is a shortest way to t', 'then x would gain as well', 'a tree with s at the top', [...way].reverse().join(', ')][k]; if (s) mid(g, s, 200, 272, { size: 16, bold: true, c: k === 4 ? 'pink' : 'yellow', o: k < 6 ? at(k) : 1 });
});

const queue = lesson('The queue sets the price', [
  'Dijkstra’s algorithm asks its queue for two things: hand out the smallest number, and accept a lower number for some town.',
  'Each of the $n$ towns is handed out once. Each of the $m$ arrows lowers a number at most once. That is so for every kind of queue.',
  'A plain list: lowering is one write, but handing out reads the whole list. In all about $n^2 + m$.',
  'A binary heap: both cost about $\\lg n$ steps. In all $(n + m) \\lg n$, much better when the arrows are few.',
  'A Fibonacci heap: lowering costs a constant on average, handing out $\\lg n$. In all $m + n \\lg n$, but with large constants.',
  'A heap in which each node has more children is flatter: lowering gets cheaper, handing out dearer. With about $m / n$ children both cost the same.',
  'A million towns. Change the arrows for each town. When does the plain list win against the binary heap?',
], [slide('e', 'arrows per town', 0, 6, 1, 0.1, (x) => (10 ** x < 10 ? dp(10 ** x) : comma(+(10 ** x).toPrecision(2))))], (g, at, v) => {
  const k = now(at, 7), n = 1e6, e = k === 6 ? mix(0.6, v.e, at(6)) : 0.6, m = n * 10 ** e, cost = [n * n + m, (n + m) * lg(n), m + n * lg(n)], names = ['plain list', 'binary heap', 'Fibonacci'], hue = ['red', 'blue', 'green'];
  if (k < 2) { [['hand out the smallest', 'n times', 'yellow'], ['lower a number', 'at most m times', 'pink']].forEach(([a, b, c], i) => { const o = k === 0 ? step(at(0), i, 2) : 1; box(g, [200, 70 + i * 90], 230, 40, a, { c, size: 16, o }); if (k === 1) mid(g, b, 200, 107 + i * 90, { size: 16, bold: true, c, o: step(at(1), i, 2) }); }); return; }
  if (k === 5) { const D = [2, 4, 8, 16, 32], M = 8; D.forEach((d, i) => { const h = 20 / lg(d), a = h * d, b = h * M, o = step(at(5), i, 5), s = 1.0, x = 60 + i * 70; g.rect(x - 22, 230 - a * s * o, 20, a * s * o, { c: 'yellow', fill: 0.6, w: 1 }); g.rect(x + 2, 230 - b * s * o, 20, b * s * o, { c: 'pink', fill: 0.6, w: 1 }); mid(g, `${d}`, x, 246, { size: 14 }); }); mid(g, 'children of each node, when m = 8n', 200, 270, { c: 'soft' }); mid(g, 'handing out', 130, 20, { c: 'yellow' }); mid(g, 'lowering', 260, 20, { c: 'pink' }); return; }
  const shown = k === 6 ? 3 : k - 1; names.slice(0, shown).forEach((s, i) => { const o = k === 6 ? 1 : i === shown - 1 ? at(k) : 1, len = 40 + (Math.log10(cost[i]) - 6) * 34; words(g, s, 14, 60 + i * 62, { c: hue[i], bold: true, o }); g.rect(110, 48 + i * 62, len * o, 26, { c: hue[i], fill: 0.45, w: 1.5 }); words(g, ['n² + m', '(n + m) lg n', 'm + n lg n'][i], 14, 80 + i * 62, { size: 13, c: 'soft', o }); });
  const best = cost[0] < cost[1]; mid(g, k === 6 ? (best ? 'the plain list beats the binary heap' : 'the binary heap beats the plain list') : 'n = 1,000,000 and m = 4n. A bit longer means far more.', 200, 252, { size: k === 6 ? 16 : 13, bold: k === 6, c: k === 6 ? 'yellow' : 'soft' });
});
const FX = { s: [45, 0], a: [150, -30], b: [230, 26], t: [355, 0] }, floor = (y) => Object.fromEntries(Object.entries(FX).map(([k, [x, d]]) => [k, [x, y + d]])), LOW = floor(218), HIGH = floor(78);
const fares = (bt) => [['s', 'a', 4], ['s', 'b', 7], ['a', 'b', 2], ['b', 't', bt], ['a', 't', 9]], TRIPS = [['s', 'a', 't'], ['s', 'b', 't'], ['s', 'a', 'b', 't']];
/** The best trip with one free ride: [cost, trip, index of the free ride]. */
const withVoucher = (E) => TRIPS.map((p) => { const w = p.slice(1).map((v, i) => E.find((e) => e[0] === p[i] && e[1] === v)[2]), i = w.indexOf(Math.max(...w)); return [total(w) - w[i], p, i, total(w)]; }).reduce((a, b) => (b[0] < a[0] ? b : a));
const floors = lesson('A map with two floors', [
  'Fares on a small map. The cheapest trip from $s$ to $t$ is $s$, $a$, $b$, $t$, for $4 + 2 + 3 = 9$.',
  'Now you hold a voucher that makes one ride free. Use it for the dearest ride of this trip, and you pay 5. But is this still the best trip?',
  'What does a traveller have to know on the way? The place alone isn’t enough. It also matters whether the voucher is still there.',
  'So draw the map twice. Downstairs you still have the voucher, upstairs it is gone. A ride that you pay for stays on its floor.',
  'A free ride costs 0 and leads from the lower floor to the upper one. No ride leads down again, as a used voucher doesn’t come back.',
  'Now find a plain shortest path from $s$ downstairs to $t$ upstairs: $s$, $b$, $t$, for 3. The algorithm is the old one. Only the map is new.',
  'This works whenever there is something small to remember: the rides made today, the fuel left, the keys in your hand. Draw one copy for each case.',
  'Change the fare from $b$ to $t$, and watch which ride should be the free one.',
], [slide('f', 'b to t', 1, 14, 3)], (g, at, v) => {
  const k = now(at, 8), f = k === 7 ? Math.round(mix(12, v.f, at(7))) : 3, E = fares(f), [cost, P, i0] = withVoucher(E), old = ['s', 'a', 'b', 't'], has = (p, e) => p.findIndex((x, i) => x === e[0] && p[i + 1] === e[1]);
  if (k < 3) { const C = floor(125); net(g, C, E, { directed: true, edge: (i, e) => { const j = has(old, e); return { c: j < 0 ? 'soft' : k === 1 && j === 0 ? 'green' : 'yellow', w: j < 0 ? 2 : 4, upto: k === 0 ? step(at(0), i, 5) : 1, label: k === 1 && j === 0 && at(1) > 0.5 ? '0' : String(e[2]), at: i === 4 ? 0.45 : 0.5 }; }, node: () => ({ c: 'blue' }) });
    if (k === 2) { const j = Math.min(2, Math.floor(at(2) * 2.99)), p = C[old[j]]; box(g, [p[0], p[1] + 34], 74, 24, j ? 'voucher?' : 'voucher', { c: j ? 'pink' : 'green', size: 14 }); }
    mid(g, ['4 + 2 + 3 = 9', '0 + 2 + 3 = 5', 'place and voucher: two things to know'][k], 200, 220, { size: 17, bold: true, c: 'yellow', o: at(k) }); return; }
  const up = k === 3 ? at(3) : 1, free = k === 3 ? 0 : k === 4 ? at(4) : 1, show = k === 5 || k === 7, low = (e) => { const j = has(P, e); return show && j >= 0 && j < i0; }, high = (e) => { const j = has(P, e); return show && j > i0; }, jump = (e) => show && has(P, e) === i0, t = k === 5 ? at(5) : 1;
  g.rect(8, 176, 384, 88, { c: 'soft', fill: 0.05, w: 1 }); g.rect(8, 36, 384, 88, { c: 'soft', fill: 0.05, w: 1, o: up }); words(g, 'voucher in hand', 262, 252, { size: 13, c: 'soft' }); words(g, 'voucher used', 14, 48, { size: 13, c: 'soft', o: up });
  const mat = k === 6 ? 0.25 : 1; E.forEach((e, i) => { if (free) link(g, LOW[e[0]], HIGH[e[1]], { c: 'green', dash: true, w: jump(e) ? 5 : 1.5, o: jump(e) ? t : (show ? 0.25 : 0.7) * step(free, i, 5) * mat }); });
  [[LOW, low, 1], [HIGH, high, up]].forEach(([Q, on, o]) => net(g, Q, E, { directed: true, o: o * mat, edge: (i, e) => ({ c: on(e) ? 'yellow' : 'soft', w: on(e) ? 5 : 2, at: i === 4 ? 0.45 : 0.5 }), node: (x) => ({ c: (Q === LOW && x === 's') || (Q === HIGH && x === 't') ? 'yellow' : 'blue' }), r: 12 }));
  if (k === 6) { [['rides today', '0, 1 or 2'], ['fuel left', '0 to 5 litres'], ['keys in hand', 'none, red, blue, both']].forEach(([a, b], i) => { const o = step(at(6), i, 3); if (o > 0) { g.rect(60, 66 + i * 56, 280, 40, { c: 'back', fill: 0.95 * o, w: 0 }); g.rect(60, 66 + i * 56, 280, 40, { c: 'yellow', fill: 0.12, w: 1.5, o }); words(g, a, 76, 86 + i * 56, { size: 15, bold: true, c: 'yellow', o }); words(g, b, 188, 86 + i * 56, { size: 15, o }); } }); return; }
  const s = ['', '', '', 'the same map, twice', 'green: free, and one floor up', '0 + 3 = 3', '', `${P.join(', ')} for ${cost}, with ${P[i0]} to ${P[i0 + 1]} free`][k]; mid(g, s, 200, 284, { size: 16, bold: true, c: k === 4 ? 'green' : 'yellow', o: k < 7 ? at(k) : 1 });
});

const TP9 = { A: [55, 40], C: [200, 88], B: [200, 168], D: [345, 40] };
const limits = lesson('A limit is an edge', [
  'Four events, and no clock. All we know are limits, such as: $B$ comes at most 5 minutes after $A$.',
  'In numbers: $B - A \\le 5$. Draw it as an edge from $A$ to $B$ of weight 5. “At most” points forwards.',
  '“$C$ at least 3 after $B$” is the same as $B - C \\le -3$. So it is an edge from $C$ back to $B$, of weight $-3$.',
  'Add the limits along a path: $B - A \\le 5$ and $D - B \\le 6$. In the sum $B$ cancels, and $D - A \\le 11$ is left. Each path gives a limit.',
  'So the shortest path gives the strictest limit. By way of $C$ and $B$ it is $7 - 3 + 6 = 10$. $D$ comes at most 10 after $A$.',
  'Can it really be 10? Let each event happen at its distance from $A$. No edge can be relaxed any more, and that says: no limit is broken.',
  'Now $D$ has to be at least 9 after $A$. That closes a cycle. Add its limits, and all letters cancel: $0 \\le 7 - 3 + 6 - 9 = 1$. Fine.',
  'A cycle below 0 would say $0 \\le -1$. Then no times fit. Without such a cycle the distances always fit. Change the gap between $B$ and $C$.',
], [slide('g', 'C after B, at least', 0, 8, 3)], (g, at, v) => {
  const k = now(at, 8), gap = k === 7 ? Math.round(mix(7, v.g, at(7))) : 3, sum = 4 - gap, bad = sum < 0, E = [['A', 'B', 5], ['C', 'B', -gap], ['B', 'D', 6], ['A', 'C', 7], ['D', 'A', -9]], from = [1, 2, 3, 4, 6];
  const onLoop = (i) => i === 1 || i === 2 || i === 3 || i === 4, hue = (i) => (k >= 6 ? (onLoop(i) ? (bad ? 'red' : 'yellow') : 'soft') : k === 3 ? (i === 0 || i === 2 ? 'yellow' : 'soft') : k === 4 ? (i > 0 ? 'yellow' : 'soft') : from[i] === k ? 'yellow' : 'soft');
  net(g, TP9, E, { directed: true, edge: (i, e) => ({ c: hue(i), w: hue(i) === 'soft' ? 2 : 4, o: k >= from[i] ? 1 : 0, upto: k === from[i] && k !== 3 && k !== 4 ? at(k) : 1, label: dp(e[2], 0) }), node: () => ({ c: 'blue' }) });
  const B = Math.min(5, 7 - gap), T = { A: 0, B, C: 7, D: B + 6 }, X = (x) => 40 + x * 27, line = (o) => { g.line([[34, 232], [382, 232]], { c: 'soft', w: 2, o }); upto(13).forEach((i) => g.line([[X(i), 228], [X(i), 236]], { c: 'soft', w: 1, o })); Object.entries(T).forEach(([n, x], i) => { const q = k === 5 ? step(at(5), i, 4) : o; g.dot([X(x), 232], { c: 'green', r: 6, o: q }); mid(g, n, X(x), 214, { size: 15, c: 'green', o: q }); mid(g, dp(x, 0), X(x), 250, { size: 13, o: q }); }); };
  if (k === 5) line(1); if (k === 7 && !bad) line(1);
  if (k === 0) { const y = 230; g.line([[60, y], [340, y]], { c: 'soft', w: 2 }); g.dot([110, y], { c: 'blue', r: 7 }); mid(g, 'A', 110, y - 22, { size: 16 }); const x = 110 + 130 * (0.5 - 0.5 * Math.cos(at(0) * Math.PI * 3)); g.rect(110, y - 8, 130, 16, { c: 'green', fill: 0.25, w: 1 }); g.dot([x, y], { c: 'yellow', r: 7 }); mid(g, 'B', x, y + 24, { size: 16, c: 'yellow' }); mid(g, 'B is somewhere in the green part', 200, 282, { size: 15, c: 'soft' }); return; }
  const s = ['', 'B − A ≤ 5', 'C − B ≥ 3, so B − C ≤ −3', '(B − A) + (D − B) = D − A ≤ 11', 'D − A ≤ 7 − 3 + 6 = 10', 'the distances from A keep every limit', '0 ≤ 7 − 3 + 6 − 9 = 1', bad ? `0 ≤ ${dp(sum, 0)} is false: no times fit` : `cycle ${dp(sum, 0)}: these times fit`][k]; mid(g, s, 200, k === 7 && bad ? 232 : 278, { size: 17, bold: true, c: bad && k === 7 ? 'red' : k === 5 ? 'green' : 'yellow', o: k < 7 ? at(k) : 1 });
});
export default { 24.8: floors, 24.9: limits, 24.1: relaxing, 24.2: order, 24.3: loops, 24.4: oneSweep, 24.5: near, 24.6: routes, 24.7: queue };
