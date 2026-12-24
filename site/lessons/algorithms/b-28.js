// Chapter 28: linear programming. The workshop of the book: chairs earn 3, tables 5; wood x1 + 2 x2 ≤ 8, labour 2 x1 + 2 x2 ≤ 12.
import { box, clamp, comma, dp, during, lesson, mid, mix, net, now, plate, slide, step, upto, words } from './b-lib.js';

const U = 34, X = (x) => 40 + x * U, Y = (y) => 232 - y * U, P = (p) => [X(p[0]), Y(p[1])];
/** Cuts a polygon down to a x + b y ≤ c. */
const cut = (poly, [a, b, c]) => poly.flatMap((p, i) => { const q = poly[(i + 1) % poly.length], u = a * p[0] + b * p[1] - c, v = a * q[0] + b * q[1] - c, t = u / (u - v); return [...(u <= 1e-9 ? [p] : []), ...((u < -1e-9 && v > 1e-9) || (u > 1e-9 && v < -1e-9) ? [[mix(p[0], q[0], t), mix(p[1], q[1], t)]] : [])]; });
const FIELD = [[0, 0], [10, 0], [10, 6], [0, 6]], region = (cons) => cons.reduce(cut, FIELD), WOOD = [1, 2, 8], WORK = [1, 1, 6];
const axes = (g, a = 'chairs', b = 'tables') => { g.arrow([X(0), Y(0)], [390, Y(0)], { c: 'soft', w: 1.5 }); g.arrow([X(0), Y(0)], [X(0), 14], { c: 'soft', w: 1.5 }); if (a) mid(g, a, 362, 248, { c: 'soft', size: 13 }); if (b) mid(g, b, 68, 16, { c: 'soft', size: 13 }); };
const shape = (g, cons, o = {}) => { const p = region(cons); if (p.length > 2) g.poly(p.map(P), { c: 'blue', fill: 0.22, w: 2, ...o }); };
/** The line a x + b y = c across the field. */
const wall = (g, [a, b, c], o = {}) => { const pts = []; if (b) [0, 10].forEach((x) => { const y = (c - a * x) / b; if (y >= 0 && y <= 6.2) pts.push([x, y]); }); if (a) [0, 6.2].forEach((y) => { const x = (c - b * y) / a; if (x >= 0 && x <= 10) pts.push([x, y]); }); if (pts.length > 1) { pts.sort((p, q) => p[0] - q[0]); g.line([P(pts[0]), P(pts.at(-1))], { w: 3, ...o }); } };
const say = (g, s, o = {}) => mid(g, s, 200, 274, { size: 16, bold: true, c: 'yellow', ...o });

const model = lesson('Turn words into limits', [
  'A workshop makes $x_1$ chairs and $x_2$ tables. Every plan is a point in this picture.',
  'A chair takes 1 board and a table takes 2. There are 8 boards. So $x_1 + 2x_2 \\le 8$: everything beyond the line is out.',
  'Each takes 2 hours, and there are 12. So $2x_1 + 2x_2 \\le 12$. That cuts off another corner.',
  'Say what you decide, what you want most of, and what limits you. Only multiples and sums may occur: that makes it linear.',
  'Each limit keeps one side of a straight line. So there are no dents: halfway between two allowed plans is always allowed.',
  'So “chairs or tables, but not both” is no linear limit. Two allowed plans, and halfway between them a forbidden one.',
  'A rule such as “at least twice as many chairs as tables” is one more line: $x_1 \\ge 2x_2$. Try other numbers for “twice”.',
], [slide('k', 'times as many', 1, 6, 4)], (g, at, v) => {
  const k = now(at, 7); axes(g);
  if (k === 5) { g.line([P([0, 0]), P([6, 0])], { c: 'blue', w: 6 }); g.line([P([0, 0]), P([0, 4])], { c: 'blue', w: 6 }); const a = [5, 0], b = [0, 3]; g.line([P(a), P(b)], { c: 'soft', w: 2, dash: true, upto: during(at(5), 0.2, 0.6) }); [a, b].forEach((p) => g.dot(P(p), { c: 'green', r: 7 })); g.dot(P([2.5, 1.5]), { c: 'red', r: 8, o: during(at(5), 0.6, 0.9) }); say(g, 'halfway: chairs and tables', { c: 'red', o: during(at(5), 0.6, 1) }); return; }
  const cons = [[1, 2, k === 0 ? 40 : k === 1 ? mix(24, 8, at(1)) : 8], [1, 1, k < 2 ? 40 : k === 2 ? mix(12, 6, at(2)) : 6]]; if (k > 5) { const m = mix(0.4, Math.round(v.k), at(6)); cons.push([-1, m, 0]); wall(g, [-1, m, 0], { c: 'pink' }); }
  shape(g, cons); if (k > 0) wall(g, cons[0], { c: 'orange' }); if (k > 1) wall(g, cons[1], { c: 'green' });
  if (k === 0) { const t = at(0) * 3, p = t < 1 ? [mix(0, 4, t), 0] : t < 2 ? [4, mix(0, 2, t - 1)] : [4, 2]; g.dot(P(p), { c: 'yellow', r: 8 }); say(g, `${dp(p[0], 0)} chairs, ${dp(p[1], 0)} tables`); }
  if (k === 1) say(g, 'wood: chairs + 2 · tables ≤ 8', { c: 'orange' }); if (k === 2) say(g, 'labour: 2 · chairs + 2 · tables ≤ 12', { c: 'green' });
  if (k === 3) { const p = [mix(0, 4, at(3)), mix(0, 2, at(3))]; g.dot(P(p), { c: 'yellow', r: 8 }); say(g, `earnings: 3 · chairs + 5 · tables = ${dp(3 * p[0] + 5 * p[1], 0)}`); }
  if (k === 4) { const a = [5.5, 0.4], b = [0.4, 3.6], t = at(4); g.line([P(a), P(b)], { c: 'yellow', w: 2 }); [a, b].forEach((p) => g.dot(P(p), { c: 'green', r: 7 })); g.dot(P([mix(5.5, 0.4, t), mix(0.4, 3.6, t)]), { c: 'yellow', r: 7 }); say(g, 'every mixture is allowed'); }
  if (k === 6) say(g, `at least ${Math.round(v.k)} times as many chairs`, { c: 'pink' });
});

const slack = lesson('Measure what is left over', [
  'Take 2 chairs and 2 tables. They use 6 of the 8 boards, so 2 are left. This rest is called slack: $x_3 = 8 - x_1 - 2x_2$.',
  'In the picture, slack says how far it is to the wall. On the wall it is 0. Beyond the wall it would be negative.',
  'So “at most 8” becomes an equation, together with $x_3 \\ge 0$. The same for labour: $x_4 = 12 - 2x_1 - 2x_2$.',
  'Now look at the corners. At each one, two of the four numbers $x_1$ to $x_4$ are 0: two walls meet there.',
  'The other way round: choose which two are 0. Then the equations fix the other two. A corner is just a choice of zeros.',
  'Any program fits one form. Turn ≥ round with −1. Split = into ≤ and ≥. Write a number that may be negative as $p - q$.',
  'Move the plan. When does a bar turn red, and how many can be empty at the same time?',
], [slide('a', 'chairs', 0, 5.5, 1, 0.5, (x) => dp(x)), slide('b', 'tables', 0, 5, 1, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { [['2x₁ + x₂ ≥ 3', '−2x₁ − x₂ ≤ −3'], ['x₁ + x₂ = 4', '≤ 4, and −x₁ − x₂ ≤ −4'], ['x₂ of any sign', 'x₂ = p − q,  p, q ≥ 0'], ['make 2x₁ − x₂ small', 'make −2x₁ + x₂ large']].forEach(([a, b], i) => { const o = step(at(5), i, 4); words(g, a, 14, 50 + i * 56, { c: 'soft', size: 15, o }); g.arrow([154, 50 + i * 56], [180, 50 + i * 56], { c: 'yellow', w: 2, o }); words(g, b, 192, 50 + i * 56, { size: 15, o }); }); return; }
  axes(g); shape(g, [WOOD, WORK]); wall(g, WOOD, { c: 'orange' }); wall(g, WORK, { c: 'green' }); const CORNERS = [[0, 0], [6, 0], [4, 2], [0, 4]];
  const p = k === 0 ? [2, 2] : k === 1 ? [2, mix(2, 3.8, at(1))] : k === 2 ? [mix(2, 3, at(2)), mix(2, 1, at(2))] : k === 4 ? [mix(0, 4, during(at(4), 0.1, 0.8)), mix(4, 2, during(at(4), 0.1, 0.8))] : k === 6 ? [mix(4, v.a, at(6)), mix(2, v.b, at(6))] : [2, 2];
  if (k === 3) { CORNERS.forEach((c, i) => { const o = step(at(3), i, 4); g.dot(P(c), { c: 'yellow', r: 7, o }); plate(g, ['x₁ = x₂ = 0', 'x₂ = x₄ = 0', 'x₃ = x₄ = 0', 'x₁ = x₃ = 0'][i], X(c[0]) + [60, 20, 62, 52][i], Y(c[1]) + [-14, 18, -10, -14][i], { size: 13, c: 'yellow', o }); }); return; }
  g.dot(P(p), { c: 'yellow', r: 7 }); if (k < 2) { const w = [p[0], (8 - p[0]) / 2]; g.line([P(p), P(w)], { c: 'orange', w: 3, dash: true, o: k === 0 ? at(0) : 1 }); }
  const vals = [p[0], p[1], 8 - p[0] - 2 * p[1], 12 - 2 * p[0] - 2 * p[1]]; if (k > 1) vals.forEach((x, i) => { const y = 26 + i * 26, z = Math.abs(x) < 0.05, o = k === 2 ? step(at(2), i, 4) : 1; words(g, `x${'₁₂₃₄'[i]} = ${dp(x)}`, 236, y, { size: 14, c: x < -0.05 ? 'red' : z ? 'yellow' : 'ink', o }); g.rect(312, y - 7, Math.max(1, Math.min(80, Math.abs(x) * 6)), 14, { c: x < -0.05 ? 'red' : ['blue', 'blue', 'orange', 'green'][i], fill: 0.55, w: 1, o }); });
  if (k === 0) say(g, 'left over: 8 − 2 − 2 · 2 = 2', { c: 'orange', o: at(0) }); if (k === 1) say(g, `x₃ = ${dp(vals[2])}`, { c: vals[2] < -0.05 ? 'red' : 'orange' }); if (k === 2) say(g, 'two equations, four numbers ≥ 0', { o: at(2) }); if (k === 4) say(g, at(4) > 0.8 ? 'x₃ = x₄ = 0 gives x₁ = 4, x₂ = 2' : 'x₁ = x₃ = 0 gives x₂ = 4, x₄ = 4'); if (k === 6) say(g, vals.some((x) => x < -0.05) ? 'not allowed' : 'allowed', { c: vals.some((x) => x < -0.05) ? 'red' : 'green' });
});

const DICT = [['z = 3x₁ + 5x₂', 'x₃ = 8 − x₁ − 2x₂', 'x₄ = 12 − 2x₁ − 2x₂'], ['z = 20 + ½x₁ − 5/2 x₃', 'x₂ = 4 − ½x₁ − ½x₃', 'x₄ = 4 − x₁ + x₃'], ['z = 22 − 2x₃ − ½x₄', 'x₁ = 4 + x₃ − x₄', 'x₂ = 2 − x₃ + ½x₄']];
const pivots = lesson('Climb by swapping names', [
  'Start by making nothing: $x_1 = x_2 = 0$. Chairs earn 3 and tables 5, so either would help. Take the tables, $x_2$.',
  'How far can $x_2$ grow? The boards allow 4, the hours 6. The first wall stops us. There $x_3$ has become 0.',
  'Now $x_1$ and $x_3$ are the zeros. So rewrite everything with them: solve the line of $x_3$ for $x_2$, and put it in everywhere.',
  'In the new line for $z$, only $x_1$ has a plus. So let it grow: up to 8, or up to 4? At 4 the hours run out, $x_4 = 0$.',
  'Rewrite again. Now $z = 22 - 2x_3 - \\frac{1}{2}x_4$, and there is no plus left. We are done, but how can we be sure?',
  'This line is true for every allowed plan, and slack is never negative. So nobody can get more than 22, however they plan.',
  'Change what a table earns. Then the climb may start with the chairs, or stop earlier.',
], [slide('e', 'a table earns', 1, 9, 2)], (g, at, v) => {
  const k = now(at, 7), path = [[0, 0], [0, 4], [4, 2]]; axes(g, 'x₁', 'x₂'); shape(g, [WOOD, WORK]); wall(g, WOOD, { c: 'orange' }); wall(g, WORK, { c: 'green' });
  if (k === 6) { const e = Math.round(v.e), c = [3, e], C = [[0, 0], [6, 0], [4, 2], [0, 4]], z = C.map((p) => c[0] * p[0] + c[1] * p[1]); let i = 0; const way = [0], dir = e > 3 ? 3 : 1; i = dir; way.push(i); for (;;) { const n = [(i + 1) % 4, (i + 3) % 4].filter((j) => z[j] > z[i]); if (!n.length) break; i = n[0]; way.push(i); } const T = at(6) * (way.length - 1); way.slice(1).forEach((q, j) => g.line([P(C[way[j]]), P(C[q])], { c: 'yellow', w: 5, upto: clamp(T - j) })); C.forEach((p, j) => { g.dot(P(p), { c: way.includes(j) ? 'yellow' : 'soft', r: 6 }); plate(g, z[j], X(p[0]) + [18, 18, 20, 20][j], Y(p[1]) + [-14, -14, -12, -14][j], { size: 14, c: 'ink' }); }); say(g, `best: ${z[i]}, after ${way.length - 1} ${way.length > 2 ? 'steps' : 'step'}`); return; }
  const stage = k < 2 ? 0 : k < 4 ? 1 : 2, tx = k === 0 ? 0 : 1; void tx; const pos = k === 0 ? [0, 0] : k === 1 ? [0, mix(0, 4, at(1))] : k === 2 ? [0, 4] : k === 3 ? [mix(0, 4, at(3)), mix(4, 2, at(3))] : [4, 2];
  if (k >= 1) g.line([P(path[0]), P(k === 1 ? pos : path[1])], { c: 'yellow', w: 5 }); if (k >= 3) g.line([P(path[1]), P(pos)], { c: 'yellow', w: 5 }); g.dot(P(pos), { c: 'yellow', r: 8 });
  const old = k === 2 || k === 4 ? at(k) < 0.5 : false; DICT[old ? stage - 1 : stage].forEach((s, i) => words(g, s, 214, 24 + i * 26, { size: 15, c: i ? 'ink' : 'yellow', o: k === 0 ? step(at(0), i, 3) : k === 2 || k === 4 ? Math.abs(at(k) - 0.5) * 2 : 1 }));
  if (k === 1) say(g, `x₂ = ${dp(pos[1])}, x₃ = ${dp(8 - 2 * pos[1])}, x₄ = ${dp(12 - 2 * pos[1])}`); if (k === 0) say(g, 'z = 0', { o: at(0) }); if (k === 2) say(g, 'z = 20 at this corner', { o: at(2) }); if (k === 3) say(g, `z = ${dp(20 + pos[0] / 2)}`); if (k === 4) say(g, 'z = 22', { o: at(4) }); if (k === 5) { say(g, '22 less something that is never negative', { o: at(5) }); }
});

const trouble = lesson('When the climb goes wrong', [
  'An uphill edge may go on for ever. Then no row stops the growth, and there is no best plan: often a limit was forgotten.',
  'The limits may contradict each other. Then no plan is allowed at all.',
  'Or making nothing isn’t allowed, so where to start? First solve a helper program: make the violation as small as you can.',
  'If the violation gets down to 0, we stand at an allowed corner and begin. If it can’t, there is no allowed plan.',
  'Three walls may meet in one point. Then a swap changes the names of the zeros, but we don’t move. This might go round for ever.',
  'Bland’s rule prevents that: of all variables that may enter or leave, always take the one with the smallest number.',
  'Usually simplex needs few steps. But there are twisted boxes where it visits all corners. Slide the number of variables.',
], [slide('n', 'variables', 2, 30, 10)], (g, at, v) => {
  const k = now(at, 7);
  if (k === 6) { const n = Math.round(mix(2, v.n, at(6))); [['typical', 3 * n, 'green'], ['worst case', 2 ** n - 1, 'red']].forEach(([t, x, c], i) => { words(g, `${t}: about ${comma(x)} steps`.replace('worst case: about', 'worst case:'), 40, 70 + i * 84, { c, size: 16 }); g.rect(40, 84 + i * 84, Math.max(3, (Math.log2(x) / 30) * 320), 30, { c, fill: 0.5, w: 1.5 }); }); mid(g, 'each bit of length doubles the number', 200, 256, { c: 'soft', size: 14 }); return; }
  axes(g, '', '');
  if (k === 0) { shape(g, [[1, -1, 2]]); g.arrow(P([2, 0]), P([mix(2, 7.6, at(0)), mix(0, 5.6, at(0))]), { c: 'yellow', w: 5 }); say(g, 'better and better, without end'); }
  if (k === 1) { const t = at(1); g.poly(region([[1, 1, 2.5]]).map(P), { c: 'orange', fill: 0.25, w: 2 }); g.poly([[10, 0], [10, 6], [0, 6], [0, 5], [5, 0]].map(P), { c: 'green', fill: 0.25 * t, w: 2, o: t }); say(g, 'x₁ + x₂ ≤ 2.5 and x₁ + x₂ ≥ 5', { o: t }); }
  if (k === 2 || k === 3) { const R = [WORK, [-1, -1, -3]]; shape(g, R); g.dot(P([0, 0]), { c: 'red', r: 8 }); const t = k === 2 ? 0 : at(3); g.line([P([0, 0]), P([0, mix(0, 3, t)])], { c: 'yellow', w: 5 }); g.dot(P([0, mix(0, 3, t)]), { c: 'yellow', r: k === 3 ? 7 : 0.1 }); say(g, k === 2 ? 'x₁ + x₂ ≥ 3 is violated by 3' : `violation: ${dp(3 - 3 * t)}`, { c: k === 2 ? 'red' : t > 0.95 ? 'green' : 'yellow', o: k === 2 ? at(2) : 1 }); }
  if (k === 4 || k === 5) { const W = [WOOD, WORK, [1, 0, 4]]; shape(g, W); W.forEach((w, i) => { const on = k === 4 ? Math.floor(at(4) * 2.99) !== i : i !== 2; wall(g, w, { c: ['orange', 'green', 'pink'][i], w: on ? 5 : 2 }); }); g.dot(P([4, 2]), { c: 'yellow', r: 8 }); ['x₃', 'x₄', 'x₅'].forEach((s, i) => { const on = k === 4 ? Math.floor(at(4) * 2.99) !== i : i !== 2; mid(g, s, 290 + i * 40, 40, { size: 17, bold: on, c: ['orange', 'green', 'pink'][i], o: on ? 1 : 0.4 }); }); if (k === 5) box(g, [310, 40], 84, 34, '', { c: 'yellow', fill: 0.05, o: at(5) }); say(g, k === 4 ? 'two of three are chosen as the zeros' : 'the smallest numbers first: x₃, x₄', { o: k === 5 ? at(5) : 1 }); }
});

const dual = lesson('Prove that it can’t be beaten', [
  'Somebody has found a plan that earns 22. Is there a better one? We’d like a proof, without trying all plans.',
  'Take the labour limit $2x_1 + 2x_2 \\le 12$ times 2½. That is $5x_1 + 5x_2 \\le 30$. The earnings $3x_1 + 5x_2$ are no more than that.',
  'So nobody earns more than 30, proved in one line. The trick: the mixture covers what each chair and each table earns.',
  'Now mix better. Twice the wood and half the labour: $3x_1 + 5x_2 \\le 16 + 6 = 22$. Just the earnings on the left.',
  'So nobody can earn more than 22, and the plan does earn 22. Plan and proof meet, and both are the best there is.',
  'To look for the best mixture is a linear program again: the dual. For these programs the two always meet.',
  'Mix for yourself. Both products must be covered, and the bound should be small.',
], [slide('a', 'times wood', 0, 4, 1, 0.5, (x) => dp(x)), slide('b', 'times labour', 0, 3, 1, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 7), y = k === 1 || k === 2 ? [0, 2.5] : k === 6 ? [mix(2, v.a, at(6)), mix(0.5, v.b, at(6))] : k === 0 ? [0, 0] : [2, 0.5], cover = [y[0] + 2 * y[1], 2 * y[0] + 2 * y[1]], sum = 8 * y[0] + 12 * y[1], need = [3, 5], S = 24, t = k === 1 || k === 3 ? at(k) : 1, ok = cover.every((c, i) => c >= need[i] - 1e-9);
  ['a chair', 'a table'].forEach((s, i) => { const y0 = 40 + i * 66; words(g, s, 14, y0 + 10, { size: 15 }); let x = 84; if (k > 0) [[y[0] * [1, 2][i], 'orange'], [y[1] * 2, 'green']].forEach(([w, c]) => { const W = w * S * t; if (W > 0.5) g.rect(x, y0, Math.min(W, 392 - x), 24, { c, fill: 0.5, w: 1 }); x += W; }); const nx = 84 + need[i] * S; g.line([[nx, y0 - 8], [nx, y0 + 32]], { c: 'yellow', w: 4, upto: k === 0 ? at(0) : 1 }); mid(g, `earns ${need[i]}`, nx, y0 - 17, { size: 13, c: 'yellow' }); });
  if (k > 0) { words(g, 'wood', 16, 176, { c: 'orange', size: 14 }); words(g, 'labour', 70, 176, { c: 'green', size: 14 }); const f = (z) => 14 + z * 6.6; g.rect(14, 200, Math.min(376, 8 * y[0] * 6.6 * t), 24, { c: 'orange', fill: 0.5, w: 1 }); g.rect(14 + Math.min(376, 8 * y[0] * 6.6 * t), 200, Math.min(376 - Math.min(376, 8 * y[0] * 6.6 * t), 12 * y[1] * 6.6 * t), 24, { c: 'green', fill: 0.5, w: 1 }); g.line([[f(22), 192], [f(22), 232]], { c: 'yellow', w: 4 }); mid(g, 'the plan: 22', f(22), 184, { size: 13, c: 'yellow' }); }
  const text = ['the plan: 22. Can anyone do better?', `bound: ${dp(30 * t, 0)}`, 'covered, so nobody earns more than 30', `bound: ${dp(22 * t, 0)}`, 'plan 22 = bound 22', 'smallest 8y₁ + 12y₂, with both covered', ok ? `nobody earns more than ${dp(sum)}` : 'not covered: this proves nothing'][k]; say(g, text, { c: k === 6 ? (ok ? 'green' : 'red') : 'yellow', o: [0, 2, 4, 5].includes(k) ? at(k) : 1 });
});

const bestAt = (w) => (w <= 6 ? [w, 0] : w <= 12 ? [12 - w, w - 6] : [0, 6]), worth = (w) => { const [a, b] = bestAt(w); return 3 * a + 5 * b; };
const price = lesson('What is one more board worth?', [
  'The best mixture took wood 2 times and labour ½ times. These numbers are prices. How so?',
  'Get one more board, 9 in place of 8. The wall moves out, and the best corner slides to 3 chairs and 3 tables: 24, so 2 more.',
  'So a board is worth 2 to us, and an hour ½. Pay less for them and you gain. They are called shadow prices.',
  'How long does that go on? With more wood the corner slides along the labour wall. At 12 boards it meets the axis.',
  'From there on more wood is no use, and its price is 0. If something is left over, one more of it is worth nothing.',
  'Seen from the other side: whatever we make must earn just what its materials cost. A table: $2 \\cdot 2 + 2 \\cdot \\frac{1}{2} = 5$.',
  'Slide the number of boards. The slope of the curve is the price of a board.',
], [slide('w', 'boards', 1, 16, 4, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { [['a table', [[4, '2 boards · 2', 'orange'], [1, '2 hours · ½', 'green']], 5], ['a chair', [[2, '1 board · 2', 'orange'], [1, '2 hours · ½', 'green']], 3]].forEach(([s, parts, e], i) => { const y = 64 + i * 96; let x = 90; words(g, s, 14, y + 14, { size: 16 }); parts.forEach(([w, t, c], j) => { const o = step(at(5), i * 2 + j, 4); g.rect(x, y, w * 50, 30, { c, fill: 0.5, w: 1, o }); mid(g, t, x + w * 25, y + (j ? 44 : 44), { size: 12, c, o }); x += w * 50; }); g.line([[90 + e * 50, y - 12], [90 + e * 50, y + 34]], { c: 'yellow', w: 4 }); mid(g, `earns ${e}`, 90 + e * 50, y - 22, { c: 'yellow', size: 14 }); }); return; }
  const w = k === 0 ? 8 : k === 1 ? mix(8, 9, at(1)) : k === 2 ? 9 : k === 3 ? mix(8, 12, at(3)) : k === 4 ? mix(12, 15, at(4)) : mix(8, v.w, at(6)), p = bestAt(w), curve = k === 6 || k === 3 || k === 4;
  const u = 20, x0 = 26, y0 = 214, Q = ([a, b]) => [x0 + a * u, y0 - b * u], poly = [[1, 2, w], WORK].reduce(cut, [[0, 0], [16, 0], [16, 9], [0, 9]]); g.arrow([x0, y0], [180, y0], { c: 'soft', w: 1.5 }); g.arrow([x0, y0], [x0, 60], { c: 'soft', w: 1.5 }); g.poly(poly.map(Q), { c: 'blue', fill: 0.22, w: 2 }); g.line([Q([0, 6]), Q([6, 0])], { c: 'green', w: 3 }); const hi = Math.min(7, w / 2), far = Math.min(7.5, w); g.line([Q([w - 2 * hi, hi]), Q([far, (w - far) / 2])], { c: 'orange', w: 3 }); g.dot(Q(p), { c: 'yellow', r: 7 }); mid(g, 'chairs', 150, 230, { c: 'soft', size: 12 }); mid(g, 'tables', 50, 50, { c: 'soft', size: 12 });
  if (curve) { const F = (a, z) => [216 + a * 10.6, 214 - z * 4.6]; g.arrow([216, 214], [392, 214], { c: 'soft', w: 1.5 }); g.arrow([216, 214], [216, 60], { c: 'soft', w: 1.5 }); const end = k === 6 ? 16 : w; g.line([0, 6, 12, 16].filter((a) => a < end).concat(end).map((a) => F(a, worth(a))), { c: 'yellow', w: 3 }); g.dot(F(w, worth(w)), { c: 'yellow', r: 6 }); mid(g, 'boards', 360, 230, { c: 'soft', size: 12 }); mid(g, 'best earnings', 268, 50, { c: 'soft', size: 12 }); }
  else { mid(g, 'one board: 2', 300, 100, { size: 18, c: 'orange', o: k === 0 ? at(0) : 1 }); mid(g, 'one hour: ½', 300, 136, { size: 18, c: 'green', o: k === 0 ? at(0) : 1 }); if (k === 2) mid(g, '22 → 24', 300, 180, { size: 18, c: 'yellow', o: at(2) }); }
  say(g, k === 6 ? `${dp(w)} boards: ${dp(worth(w))}, one more adds ${w < 6 ? 3 : w < 12 ? 2 : 0}` : `${dp(w)} boards: best earnings ${dp(worth(w))}`);
});

const TRI = [[200, 40], [110, 180], [290, 180]], ringOf = (n) => upto(n).map((i) => [200 + 92 * Math.sin((2 * Math.PI * i) / n), 118 - 92 * Math.cos((2 * Math.PI * i) / n)]);
const relax = lesson('Allow halves, then round', [
  'Three streets, and each needs a guard at one of its ends. With whole guards two are needed: one alone misses a street.',
  'Yes or no at every corner makes a program hard. So let’s allow half guards. Each street needs $x_u + x_v \\ge 1$ in all.',
  'Now ½ at each corner does it: 1½ in all. With more to choose from, the best can only get smaller. So 1½ is a floor for whole guards.',
  'To get whole guards again, round: from ½ upwards becomes 1. On each street the two numbers made at least 1, so one is at least ½. No street is missed.',
  'And nothing more than doubles. So we use at most $2 \\cdot 1\\frac{1}{2} = 3$, and never more than twice the best, without knowing the best.',
  'The floor helps in searches, too. We know a solution for 7. If a branch can’t go below 7.4 even with fractions, cut it off.',
  'Take a ring of streets. Compare the floor, the best, and what rounding gives.',
], [slide('n', 'corners', 3, 12, 5)], (g, at, v) => {
  const k = now(at, 7);
  if (k === 5) { const N = { a: [200, 40], b: [110, 120], c: [290, 120], d: [60, 200], e: [150, 200], f: [250, 200], h: [340, 200] }, E = [['a', 'b'], ['a', 'c'], ['b', 'd'], ['b', 'e'], ['c', 'f'], ['c', 'h']], B = { a: '5.5', b: '6.2', c: '7.4', d: '7', e: '6.8', f: '', h: '' }, cutit = during(at(5), 0.5, 1); net(g, N, E, { r: 20, size: 15, edge: (i) => ({ c: i > 3 ? 'red' : 'soft', o: i > 3 ? 1 - cutit : 1 }), node: (n) => ({ name: B[n], c: n === 'd' ? 'green' : n === 'c' ? 'red' : 'blue', o: n === 'f' || n === 'h' ? 1 - cutit : 1 }) }); mid(g, 'found: 7', 60, 236, { c: 'green', size: 14 }); g.line([[266, 160], [316, 160]], { c: 'red', w: 5, upto: cutit }); say(g, 'nothing below can cost less than 7.4', { c: 'red', o: cutit }); return; }
  const n = k === 6 ? Math.round(v.n) : 3, pts = k === 6 ? ringOf(n) : TRI, whole = [1, 1, 0]; pts.forEach((p, i) => { const q = pts[(i + 1) % n], miss = k === 0 && at(0) < 0.5 && i === 1; g.line([p, q], { c: miss ? 'red' : 'soft', w: miss ? 5 : 3 }); });
  pts.forEach((p, i) => { const x = k === 0 ? (i === 1 && at(0) < 0.5 ? 0 : whole[i]) : k === 1 ? mix(whole[i], 0.5, at(1)) : k === 2 ? 0.5 : k === 6 ? 0.5 + 0.5 * at(6) : mix(0.5, 1, k === 3 ? at(3) : 1), r = k === 6 ? 15 : 24; g.circle?.(p, r, { c: 'yellow', w: 2 }); g.node('', p, { c: 'soft', r }); if (x > 0.03) g.node('', p, { c: 'yellow', r: r * Math.sqrt(x) }); if (k !== 6) plate(g, dp(x, 1), p[0] + (i === 1 ? -44 : 44), p[1], { size: 16, c: 'yellow' }); });
  if (k === 6) say(g, `floor ${dp(n / 2)}, best ${Math.ceil(n / 2)}, rounded ${n}`, { o: at(6) }); else say(g, ['two whole guards', 'at both ends together: at least 1', 'floor: 1½ ≤ best', 'every street is guarded', '3 ≤ 2 · 1½ ≤ 2 · best'][k], { o: k === 0 ? during(at(0), 0.5, 1) : at(k) });
});

const KN = { s: 0, a: 2, b: 3, t: 5 }, ST = [['s', 'a', 2, 0], ['a', 'b', 1, 0], ['s', 'b', 4, -50], ['b', 't', 3, -34], ['a', 't', 3, 46], ['s', 't', 6, 92]];
const strings = lesson('Pull the strings tight', [
  'Four knots are joined by strings. The length of each is known. Hold knot $s$, and pull the others to the right as far as they go.',
  'A string can’t stretch. So $d_v \\le d_u + w$: no knot gets further from $u$ than the string between them is long. That is a linear limit.',
  'Now pull: make the sum of all $d$ as large as possible. This is a linear program. Where does each knot stop?',
  'At its shortest distance from $s$. For $t$ that is 5. Along any path, the strings add up to an upper limit for $d_t$.',
  'And it stops only when some string holds it. Follow the tight strings back to $s$: they add up to just $d_t$.',
  'So “as far as possible” finds the shortest path. Strings that hang loose lie on no shortest path.',
  'Change the length of the string from $a$ to $t$. When does another path take over?',
], [slide('w', 'a to t', 1, 8, 4, 0.5, (x) => dp(x))], (g, at, v) => {
  const k = now(at, 7), w = k === 6 ? mix(3, v.w, at(6)) : 3, len = ST.map((e) => (e[0] === 'a' && e[1] === 't' ? w : e[2])), d = { s: 0, a: 2, b: 3, t: Math.min(6, 2 + w, 6) }, pull = k < 2 ? 0.6 : k === 2 ? mix(0.6, 1, at(2)) : 1, x = (n) => 44 + d[n] * pull * 52, y0 = 130, pos = (n) => [x(n), y0 + { s: 0, a: 125 * (1 - pull), b: 0, t: 0 }[n]];
  const way = d.t === 2 + w ? ['sa', 'at'] : ['st', 'sa', 'ab', 'bt'];
  ST.forEach(([a, b, , bow], i) => { const [p, q] = [pos(a), pos(b)], L = len[i], D = d[b] - d[a], tight = pull > 0.98 && Math.abs(L - D) < 0.02, B = bow === 0 ? (tight ? 0 : 24) : bow, pts = upto(21).map((j) => [mix(p[0], q[0], j / 20), mix(p[1], q[1], j / 20) + 4 * B * (j / 20) * (1 - j / 20) * 0.75]), on = k >= 4 && tight && (k < 6 ? ['sa', 'at'].includes(a + b) : way.includes(a + b)); g.line(pts, { c: on ? 'yellow' : tight ? 'green' : 'soft', w: on ? 5 : 2.5, o: k === 0 ? step(at(0), i, 6) : 1 }); const m = pts[10]; if (k === 0 || k === 6 || k > 2) plate(g, dp(L), m[0] + (bow === 0 && i === 1 ? 0 : 0), m[1] + (bow < 0 ? -1 : bow > 0 ? 1 : -13), { size: 14, c: on ? 'yellow' : tight ? 'green' : 'ink', o: k === 0 ? step(at(0), i, 6) : 1 }); });
  Object.keys(KN).forEach((n) => g.node(n, pos(n), { c: 'blue', r: 12, size: 14 })); if (k === 1) say(g, 'd at the right end ≤ d at the left end + length', { size: 15, o: at(1) }); if (k > 2) Object.keys(KN).forEach((n) => plate(g, `d = ${dp(d[n])}`, x(n) + (n === 's' ? 6 : 0), 244, { size: 13, c: 'blue', o: k === 3 ? at(3) : 1 }));
  if (k === 2) say(g, `sum of all d: ${dp((d.a + d.b + d.t) * pull)}`); if (k > 2) say(g, ['no path to t is shorter than 5', 'tight: 2 + 3 = 5', 'loose strings are detours', `d of t: ${dp(d.t)}, ${d.t === 2 + w && d.t === 6 ? 'several ways' : d.t === 2 + w ? 'by way of a' : 'not by a to t'}`][k - 3], { o: at(k) });
});
export default { 28.1: model, 28.2: slack, 28.3: pivots, 28.4: trouble, 28.5: dual, 28.6: price, 28.7: relax, 28.8: strings };
