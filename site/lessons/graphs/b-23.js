// Chapter 23: lowest common ancestors and range structures.
import { bend, box, during, lesson, mid, mix, now, plate, say, slide, step, tint, total, upto, wire } from './b-lib.js';

const hop = (g, a, b, h, o) => { g.line(bend(a, b, h), { w: 3, ...o }); if ((o.upto ?? 1) > 0.97 && (o.o ?? 1) > 0.5) { const P = bend(a, b, h); g.arrow(P[20], P[24], { w: 3, ...o, upto: 1 }); } };
const pow = (k) => [8, 4, 2, 1].filter((x) => k & x), LINE = (i) => [380 - i * 24, 170];
const FORK = (b, d) => (d <= 5 ? [30 + d * 30, 150] : [180 + (d - 5) * 27, 150 + (b === 'u' ? -1 : 1) * Math.min(56, (d - 5) * 56)]);
const lifting = lesson('Climbing in jumps of 1, 2, 4, 8', [
  ['Vertex $v$ hangs 15 steps below the root. Walking up one step at a time is slow if the tree is deep.', 3],
  'So every vertex remembers more than its parent. Two steps up is the parent’s parent. Four is two jumps of two, and eight is two of four.',
  ['How do we go 13 steps up? $13 = 8 + 4 + 1$. Three jumps instead of thirteen steps.', 3],
  'Now where do two ways up meet? First lift the deeper vertex, until both have the same depth.',
  'Try a big jump with both. If they land on the same vertex, that may be too high. So don’t jump.',
  ['A smaller jump lands on two different vertices. That can’t be too high, so take it. Go on with half the jump.', 3],
  'When no jump is left, both sit right below the meeting point. One more step, and that is their lowest common ancestor.',
  'Choose how far to climb. The jumps are the binary digits of the number.',
], [slide('k', 'steps up', 1, 15, 11)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k < 3 || k === 7) {
    upto(15).forEach((i) => wire(g, LINE(i), LINE(i + 1), { r: 8, c: 'soft', o: k === 0 ? Math.min(1, t * 3) : 1 })); upto(16).forEach((i) => g.dot(LINE(i), { r: 6, c: 'blue' })); mid(g, 'v', LINE(0)[0], 192, { size: 16, c: 'yellow' }); mid(g, 'root', 22, 192, { c: 'soft' });
    if (k === 0) { const x = Math.min(14.99, t * 15), i = Math.floor(x); g.dot(mix(LINE(i), LINE(i + 1), x - i), { r: 9, c: 'pink' }); say(g, `${Math.round(t * 15)} steps`); }
    if (k === 1) [[1, 14, 'parent'], [2, 28, 'two up'], [4, 46, 'four up'], [8, 72, 'eight up']].forEach(([s, h, w], i) => { const o = step(t, i, 4); hop(g, LINE(0), LINE(s), -h, { c: ['green', 'yellow', 'pink', 'blue'][i], upto: o }); mid(g, w, LINE(s)[0] - 4, 196 + (i % 2) * 18, { c: ['green', 'yellow', 'pink', 'blue'][i], o }); });
    if (k === 2 || k === 7) { const n = k === 2 ? 13 : v.k, J = pow(n); let p = 0; J.forEach((s, i) => { hop(g, LINE(p), LINE(p + s), -(12 + s * 8), { c: 'yellow', upto: step(t, i, J.length) }); p += s; }); g.dot(LINE(n), { r: 8, c: 'green' }); say(g, `${n} = ${J.join(' + ')}`, { o: during(t, 0.5, 1) }); mid(g, `in binary ${n.toString(2)}`, 200, 252, { c: 'soft', o: t }); } return; }
  const draw = (b, n) => upto(n).forEach((d) => { if (d < 5 && b === 'v') return; wire(g, FORK(b, d), FORK(b, d + 1), { r: 9, c: 'soft' }); }); draw('u', 12); draw('v', 10); upto(13).forEach((d) => g.dot(FORK('u', d), { r: 7, c: 'blue' })); upto(11).forEach((d) => { if (d > 5) g.dot(FORK('v', d), { r: 7, c: 'blue' }); }); mid(g, 'u', FORK('u', 12)[0], 72, { size: 16, c: 'yellow' }); mid(g, 'v', FORK('v', 10)[0], 228, { size: 16, c: 'yellow' });
  const lift = k === 3 ? t : 1, du = k < 5 ? 12 - 2 * lift : k === 5 ? (t < 0.6 ? 10 - 4 * during(t, 0, 0.5) : 6) : 6, dv = k < 5 ? 10 : k === 5 ? 10 - 4 * during(t, 0, 0.5) : 6, pos = (b, d) => { const i = Math.floor(d); return mix(FORK(b, i), FORK(b, Math.min(i + 1, b === 'u' ? 12 : 10)), d - i); };
  if (k === 3) say(g, 'u is 2 deeper: one jump of 2', { o: t }); if (k === 4) { hop(g, FORK('u', 10), FORK('u', 2), 74, { c: 'red', upto: t }); hop(g, FORK('v', 10), FORK('u', 2), -74, { c: 'red', upto: t }); say(g, 'jump of 8: the same vertex, so no', { c: 'red', o: t }); } if (k === 5) say(g, t < 0.6 ? 'jump of 4: different, so take it' : 'jumps of 2 and 1: the same vertex, so no');
  if (k === 6) { wire(g, FORK('u', 6), FORK('u', 5), { r: 9, c: 'yellow', w: 5, upto: t }); wire(g, FORK('v', 6), FORK('u', 5), { r: 9, c: 'yellow', w: 5, upto: t }); g.circle(FORK('u', 5), 14, { c: 'green', w: 3, o: t }); say(g, 'the lowest common ancestor', { c: 'green', o: t }); }
  g.dot(pos('u', du), { r: 10, c: 'pink' }); g.dot(pos('v', dv), { r: 10, c: 'pink' });
});

const A = [7, 4, 9, 6, 2, 8, 5, 3, 9, 7, 6, 8, 4, 9, 7, 5], CX = (i) => 28 + i * 23;
const cells = (g, y, { hot = () => null, o = () => 1, list = A } = {}) => list.forEach((x, i) => { const c = hot(i); g.rect(CX(i) - 10.5, y - 13, 21, 26, { c: c ?? 'soft', fill: c ? 0.4 : 0.12, w: 1.2, o: o(i) }); g.text(String(x), [CX(i), y], { size: 14, o: o(i) }); });
const span = (g, l, len, y, c, o = 1, s = '') => { if (o > 0) box(g, [(CX(l) + CX(l + len - 1)) / 2, y], len * 23 - 4, 22, s, { c, o, fill: 0.35 }); };
const sparse = lesson('Two blocks cover any stretch', [
  'Sixteen numbers that never change. Again and again someone asks for the smallest number in some stretch.',
  ['Prepare the smallest number of every block of length 2. Then of length 4: each is made of two blocks of length 2. Then 8, then 16.', 4],
  'Here is a stretch of 11. Take the largest block length that fits: 8. One block starts at its left end, the other stops at its right end.',
  'They overlap, because $8 + 8$ is more than 11. Some numbers are looked at twice, but a smallest number doesn’t mind.',
  'A sum would mind. The five numbers in the middle would be counted twice. So this trick is for minima, maxima and the like.',
  ['And change one number: every block that contains it may be wrong now. So the numbers have to stay as they are.', 3],
  'Move the stretch. Two look-ups are always enough.',
], [slide('l', 'start', 1, 12, 2), slide('n', 'length', 3, 16, 6)], (g, at, v) => {
  const k = now(at, 7), t = at(k), y = 60;
  if (k === 0 || k === 1) { cells(g, y, { o: (i) => (k ? 1 : step(t, i, 16)) }); if (k === 1) [2, 4, 8, 16].forEach((s, i) => upto(16 / s).forEach((j) => span(g, j * s, s, 104 + i * 32, ['blue', 'green', 'yellow', 'pink'][i], step(t, i, 4), String(Math.min(...A.slice(j * s, j * s + s)))))); if (k === 1) mid(g, 'blocks may start anywhere: here are some of them', 200, 236, { c: 'soft', o: t }); return; }
  if (k === 5) { cells(g, y, { hot: (i) => (i === 6 ? 'red' : null) }); [1, 2, 4, 8].forEach((s, r) => { const S = upto(s).map((j) => 6 - j).filter((a) => a >= 0 && a + s <= 16); S.forEach((a, j) => g.rect(CX(a) - 10, 92 + r * 42 + j * 5, s * 23 - 3, 3.5, { c: 'red', fill: 0.8, w: 0, o: step(t, r, 4) })); mid(g, `${S.length} of length ${s}`, 176, 100 + r * 42 + S.length * 5, { c: 'soft', o: step(t, r, 4) }); }); return; }
  const l = k === 6 ? v.l - 1 : 3, len = k === 6 ? Math.min(v.n, 16 - l) : 11, L = 2 ** Math.floor(Math.log2(len)), e = l + len - 1, S = e - L + 1, ov = Math.max(0, 2 * L - len), M = Math.min(...A.slice(l, e + 1)), both = (i) => i >= S && i < l + L;
  cells(g, y, { hot: (i) => (i < l || i > e ? null : k >= 3 && k < 5 && both(i) ? tint('blue', k === 4 ? 'red' : 'yellow', t) : 'blue') }); span(g, l, L, 112, 'green', k === 2 ? during(t, 0, 0.5) : 1, String(Math.min(...A.slice(l, l + L)))); span(g, S, L, 146, 'pink', k === 2 ? during(t, 0.5, 1) : 1, String(Math.min(...A.slice(S, e + 1))));
  if (k === 3) say(g, `${ov} numbers twice, smallest still ${M}`, { o: t }); if (k === 4) { const real = total(A.slice(l, e + 1)), two = total(A.slice(l, l + L)) + total(A.slice(S, e + 1)); mid(g, `real sum ${real}`, 200, 200, { size: 17, c: 'green', o: t }); mid(g, `sum of the two blocks ${two}`, 200, 230, { size: 17, c: 'red', o: t }); } if (k === 6) { say(g, `length ${len}: blocks of ${L}, smallest ${M}`, { o: t }); mid(g, ov ? `${ov} number${ov > 1 ? 's' : ''} in both` : 'the blocks meet, no overlap', 200, 200, { c: 'soft', o: t }); if (v.n > len) mid(g, `the list ends, so only ${len} of ${v.n}`, 200, 226, { c: 'yellow', o: t }); }
});

const nodesOf = (l, h, d = 0) => (l === h ? [[l, h, d]] : [[l, h, d], ...nodesOf(l, (l + h) >> 1, d + 1), ...nodesOf(((l + h) >> 1) + 1, h, d + 1)]), parts = (l, h, a, b) => (a <= l && h <= b ? [[l, h]] : b < l || h < a ? [] : [...parts(l, (l + h) >> 1, a, b), ...parts(((l + h) >> 1) + 1, h, a, b)]);
const split = (l, h, a, b) => (b < l || h < a || (a <= l && h <= b) ? [] : [[l, h], ...split(l, (l + h) >> 1, a, b), ...split(((l + h) >> 1) + 1, h, a, b)]), has = (P, l, h) => P.some((p) => p[0] === l && p[1] === h);
const Z = [3, 5, 1, 4, 2, 6, 2, 7], ZX = (i) => 24 + i * 44;
/** The tree over eight numbers. o(node), c(node), tag(node). */
const seg = (g, { val = Z, c = () => 'soft', o = () => 1, tag = () => 0, top = 40, gap = 48 } = {}) => nodesOf(0, 7).forEach(([l, h, d]) => { const X = (ZX(l) + ZX(h)) / 2, w = (h - l + 1) * 44 - 6, y = top + d * gap, q = o(l, h); if (q <= 0) return; box(g, [X + 22, y], w, 26, String(total(val.slice(l, h + 1))), { c: c(l, h), fill: c(l, h) === 'soft' ? 0.12 : 0.45, o: q }); if (tag(l, h)) plate(g, `+${tag(l, h)}`, X + 22 + w / 2 - 12, y - 17, { c: 'pink', size: 13, bold: true, o: q }); });
const segment = lesson('A tree of sums, and changes that wait', [
  ['Each box holds the sum of the two boxes below it. Eight numbers at the bottom, one total at the top.', 3],
  'One number changes. Only the boxes above it are wrong: one on each level. So a change costs as many steps as there are levels.',
  ['A question about places 2 to 7: start at the top. A box inside the stretch is taken whole. A box half inside is opened.', 3],
  'On each level at most two boxes are taken, one near each end. So a million numbers need about 40 boxes, not a million steps.',
  'Now add 10 to all of places 1 to 6. Don’t touch the bottom. Correct the big boxes, and leave a note on them: 10 is still owed below.',
  ['Only if someone later looks below such a box, the note moves down to its two children. Work is done when it is needed, not before.', 3],
  'Choose a stretch and see which boxes answer it.',
], [slide('a', 'from', 1, 8, 3), slide('b', 'to', 1, 8, 8)], (g, at, v) => {
  const k = now(at, 7), t = at(k); if (k === 0) { seg(g, { o: (l, h) => step(t, 3 - Math.log2(8 / (h - l + 1)), 4) }); return; }
  if (k === 1) { const val = Z.map((x, i) => (i === 4 && t > 0.15 ? 9 : x)); seg(g, { val, c: (l, h) => (l <= 4 && 4 <= h && t > (0.15 + 0.2 * Math.log2(h - l + 1)) ? 'yellow' : 'soft') }); say(g, '4 boxes for 8 numbers', { o: t }); return; }
  if (k === 2 || k === 3 || k === 6) { const [a, b] = k === 6 ? [Math.min(v.a, v.b) - 1, Math.max(v.a, v.b) - 1] : [1, 6], P = parts(0, 7, a, b), O = split(0, 7, a, b), on = (l, h) => k === 3 || t * 4 > 3 - Math.log2(h - l + 1); seg(g, { c: (l, h) => (has(P, l, h) && on(l, h) ? 'green' : has(O, l, h) && on(l, h) ? 'yellow' : 'soft'), o: () => 1 }); mid(g, `places ${a + 1} to ${b + 1}`, 200, 222, { c: 'soft' }); say(g, `${P.map((p) => total(Z.slice(p[0], p[1] + 1))).join(' + ')} = ${total(Z.slice(a, b + 1))}`, { o: k === 3 ? 1 : t, c: 'green' }); if (k === 3) upto(4).forEach((i) => mid(g, i ? '≤2' : '≤1', 386, 40 + i * 48, { size: 12, c: 'yellow', o: step(t, i, 4) })); return; }
  // The changed range is places 1 to 6: the box 1 to 4 and the box 5 to 6.
  const move = k === 5 ? t : 0, tagged = [[0, 3], [4, 5]], add = (l, h) => { if (has(tagged, l, h)) return 10 * (h - l + 1); if (l === 0 && h === 7) return 60; if (l === 4 && h === 7) return 20; if (move > 0.5 && l < 4 && h - l === 1) return 20; return 0; };
  nodesOf(0, 7).forEach(([l, h, d]) => { const X = (ZX(l) + ZX(h)) / 2 + 22, w = (h - l + 1) * 44 - 6, y = 40 + d * 48, extra = k === 4 ? (t > 0.3 + 0.2 * (d === 0 ? 2 : d === 1 && l === 4 ? 1 : 0) ? add(l, h) : 0) : add(l, h), n = has(tagged, l, h); box(g, [X, y], w, 26, String(total(Z.slice(l, h + 1)) + extra), { c: extra ? (n ? 'pink' : 'yellow') : 'soft', fill: extra ? 0.4 : 0.12 }); });
  tagged.forEach(([l, h], i) => { const X = (ZX(l) + ZX(h)) / 2 + 22, y = 40 + (i ? 96 : 48); if (i === 0 && k === 5) { [-44, 44].forEach((dx) => plate(g, '+10 owed', X + dx * move, y + 24 + 48 * move, { c: 'pink', size: 12, o: dx > 0 && move < 0.05 ? 0 : 1 })); } else plate(g, '+10 owed', X, y + 24, { c: 'pink', size: 12, o: t }); }); say(g, k === 4 ? 'the numbers at the bottom wait' : 'the note moves one level down', { o: t });
});

const low = (i) => i & -i, FX = (i) => 36 + (i - 1) * 22, F16 = [3, 1, 4, 1, 5, 9, 2, 6, 5, 3, 5, 8, 9, 7, 9, 3];
const fen = (g, { c = () => 'soft', o = () => 1 } = {}) => upto(16).forEach((j) => { const i = j + 1, L = low(i), lv = Math.log2(L), q = o(i); if (q <= 0) return; const w = L * 22 - 5; box(g, [FX(i) - ((L - 1) * 22) / 2, 184 - lv * 30], w, 22, String(total(F16.slice(i - L, i))), { size: L === 1 ? 12 : 14, c: c(i), fill: c(i) === 'soft' ? 0.13 : 0.45, o: q }); });
const row = (g, hot = () => null) => upto(16).forEach((j) => { mid(g, String(F16[j]), FX(j + 1), 218, { size: 13, c: hot(j + 1) ?? 'ink' }); mid(g, String(j + 1), FX(j + 1), 238, { size: 11, c: 'soft' }); });
const fenwick = lesson('Sums from the digits of a number', [
  'Sixteen numbers, and below them their places. We want the sum of the first so many, while single numbers keep changing.',
  ['Cell $i$ covers a block that ends at place $i$. How long? The largest power of two that divides $i$. So cell 12 covers four places, 9 to 12.', 4],
  ['Sum of the first 13: cell 13 covers one place, then 12 is left. Cell 12 covers four, then 8 is left. Cell 8 covers the rest.', 4],
  '13 is 1101 in binary, and each cell took away the lowest 1. So a sum reads one cell for each 1.',
  ['If number 5 changes, which cells contain it? 5, then 6, then 8, then 16. Each time add the lowest 1.', 4],
  'With $n$ numbers, both ways take at most as many steps as $n$ has binary digits. And the cells need no more room than the numbers.',
  'Choose a place. Yellow cells make the sum up to there. Pink cells would change with it.',
], [slide('i', 'place', 1, 16, 11), slide('w', 'show', 0, 1, 0, 1, (x) => (x ? 'edit' : 'sum'))], (g, at, v) => {
  const k = now(at, 7), t = at(k), down = (i) => (i ? [i, ...down(i - low(i))] : []), up = (i) => (i <= 16 ? [i, ...up(i + low(i))] : []); if (k === 0) { row(g); upto(16).forEach((j) => g.rect(FX(j + 1) - 9, 206, 18, 24, { c: 'soft', w: 1, fill: 0.08, o: step(t, j, 16) })); return; }
  const pick = k === 2 || k === 3 ? down(13) : k === 4 ? up(5) : k === 6 ? (v.w ? up(v.i) : down(v.i)) : [], n = Math.ceil(t * pick.length - 1e-9), live = k === 3 ? pick : pick.slice(0, n), col = k === 4 || (k === 6 && v.w) ? 'pink' : 'yellow', place = k === 6 ? v.i : k === 4 ? 5 : 13;
  fen(g, { o: (i) => (k === 1 ? step(t, Math.log2(low(i)), 5) : 1), c: (i) => (live.includes(i) ? col : k === 1 && i === 12 && t > 0.7 ? 'yellow' : 'soft') }); row(g, (i) => (k === 1 ? null : col === 'yellow' && pick.length && i <= place ? 'yellow' : col === 'pink' && i === place ? 'pink' : null));
  if (k === 2 || (k === 6 && !v.w)) say(g, `${live.map((i) => total(F16.slice(i - low(i), i))).join(' + ')}${live.length === pick.length ? ` = ${total(F16.slice(0, place))}` : ''}`); if (k === 3) say(g, ['1101', '1100', '1000', '0'].slice(0, 1 + Math.floor(t * 3.01)).join('  →  ')); if (k === 4 || (k === 6 && v.w)) say(g, `cells ${live.join(', ')}`, { c: 'pink' }); if (k === 5) { mid(g, '16 numbers: 5 levels', 200, 262, { c: 'soft', o: t }); say(g, 'a million numbers: 20 levels', { o: during(t, 0.4, 1) }); }
});

const C = [5, 8, 3, 9, 6, 1, 7, 4, 10, 2], KX = (i) => 38 + i * 36;
const cart = (() => { const out = []; const go = (l, h, p, d) => { if (l > h) return; let m = l; for (let i = l; i <= h; i++) if (C[i] < C[m]) m = i; out.push({ i: m, p, d }); go(l, m - 1, m, d + 1); go(m + 1, h, m, d + 1); }; go(0, 9, -1, 0); return out; })(), CN = Object.fromEntries(cart.map((x) => [x.i, x])), CY = (d) => 40 + d * 40, rise = (i) => (i < 0 ? [] : [i, ...rise(CN[i].p)]);
const cartesian = lesson('Every list hides a tree', [
  'Ten numbers. What does it mean that 1 is the smallest? Any stretch that reaches over it has 1 as its answer.',
  'So lift the smallest to the top. It parts the list into a left and a right piece.',
  ['Each piece has a smallest number of its own. Lift it too, and hang it below. Go on until nothing is left.', 4],
  'Now ask for the smallest number between two places. Go up from both. They meet at the answer: the lowest common ancestor.',
  'So a question about minima is a question about ancestors. The walk round a tree turned it the other way: ancestors into minima.',
  ['That walk gives a list in which neighbours differ by exactly 1. Cut it into short blocks: there are few possible shapes, so solve each shape once.', 3],
  'With that, every question takes a fixed number of steps, after preparing for only about $n$ steps. Move the two places.',
], [slide('a', 'one place', 1, 10, 2), slide('b', 'other place', 1, 10, 5)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 5) { const H = [2, 3, 2, 1, 2, 3, 4, 3, 2, 1, 0, 1, 2, 1, 2, 3], P = H.map((h, i) => [32 + i * 22.4, 150 - h * 26]); P.slice(1).forEach((p, i) => g.line([P[i], p], { c: 'blue', w: 3, upto: during(t, (i / 15) * 0.5, ((i + 1) / 15) * 0.5) })); P.forEach((p, i) => g.dot(p, { r: 4, c: 'blue', o: during(t, 0, 0.3) })); upto(3).forEach((i) => g.line([[32 + (i + 1) * 89.6 - 11, 34], [32 + (i + 1) * 89.6 - 11, 168]], { c: 'pink', w: 2, dash: true, upto: during(t, 0.5, 0.75) })); upto(4).forEach((i) => box(g, [66 + i * 89.6, 200], 76, 26, H.slice(i * 4 + 1, i * 4 + 4).map((h, j) => (h > H[i * 4 + j] ? '+' : '−')).join(' '), { c: 'pink', o: during(t, 0.7, 1) })); say(g, 'three steps, each up or down: 8 shapes', { o: during(t, 0.8, 1) }); return; }
  const lift = (i) => { const d = CN[i].d; return k === 0 ? 0 : k === 1 ? (d === 0 ? t : 0) : k === 2 ? (d === 0 ? 1 : step(t, d - 1, 4)) : 1; }, pos = (i) => [KX(i), mix(212, CY(CN[i].d), lift(i))];
  const [a, b] = k === 6 ? [Math.min(v.a, v.b) - 1, Math.max(v.a, v.b) - 1] : [6, 8], ask = k === 3 || k === 4 || k === 6, A1 = rise(a), B1 = rise(b), m = A1.find((x) => B1.includes(x)), way = [...A1.slice(0, A1.indexOf(m) + 1), ...B1.slice(0, B1.indexOf(m) + 1)];
  cart.forEach(({ i, p }) => { if (p >= 0) wire(g, pos(p), pos(i), { c: ask && way.includes(i) && way.includes(p) && i !== m ? 'yellow' : 'soft', w: ask && way.includes(i) && i !== m ? 4 : 2, o: Math.min(lift(i), lift(p)) * (ask && k === 3 ? 1 : 1) }); }); upto(10).forEach((i) => { if (lift(i) > 0.05) mid(g, String(C[i]), KX(i), 226, { size: 13, c: ask && i >= a && i <= b ? 'yellow' : 'soft', o: k === 0 ? 0 : 1 }); });
  upto(10).forEach((i) => g.node(String(C[i]), pos(i), { r: 14, c: ask && i === m && t > 0.5 ? 'green' : ask && (i === a || i === b) ? 'yellow' : k === 0 && i === 5 ? tint('blue', 'green', t) : k === 1 && i !== 5 ? (i < 5 ? tint('blue', 'yellow', t) : tint('blue', 'pink', t)) : 'blue', o: k === 0 ? step(t, i, 12) : 1 }));
  if (k === 0) g.line([[KX(2), 240], [KX(8), 240]], { c: 'green', w: 4, upto: during(t, 0.7, 1) }); if (ask) { g.line([[KX(a) - 8, 244], [KX(b) + 8, 244]], { c: 'yellow', w: 3, upto: k === 4 ? 1 : t }); if (k !== 4) say(g, `smallest from place ${a + 1} to ${b + 1}: ${C[m]}`, { o: t, c: 'green' }); else { box(g, [110, 276], 110, 26, 'ancestors', { c: 'blue', o: t }); box(g, [290, 276], 110, 26, 'minima', { c: 'blue', o: t }); g.arrow([170, 271], [230, 271], { c: 'pink', w: 2, upto: t }); g.arrow([230, 281], [170, 281], { c: 'green', w: 2, upto: t }); } }
});

export default { 23.1: lifting, 23.2: sparse, 23.3: segment, 23.4: fenwick, 23.5: cartesian };
