// Chapter 43, second half: sums that change, a tree of ranges, blocks, sorted endings, heaps to take from, a number for each position.
import { brace, cells, done, fade, lesson, link, mid, mix, now, plate, say, slide, step, total, twos, upto, words } from './b-43-lib.js';

// ---------- Sums that change
const VAL = [3, 1, 4, 2, 5, 2, 1, 6], low = (i) => i & -i, XF = (i) => 26 + (i - 1) * 44, cover = (i) => total(VAL.slice(i - low(i), i));
const downFrom = (i) => { const L = []; for (; i > 0; i -= low(i)) L.push(i); return L; }, upFrom = (i) => { const L = []; for (; i <= 8; i += low(i)) L.push(i); return L; };
const barOf = (g, i, k = {}) => { const o = { c: 'blue', fill: 0.3, o: 1, ...k }, y = 172 - Math.log2(low(i)) * 40; if (o.o <= 0) return; g.rect(XF(i - low(i) + 1), y, low(i) * 44 - 4, 30, { c: o.c, fill: o.fill, w: 1.6, o: o.o }); mid(g, String(o.s ?? cover(i)), XF(i) + 20, y + 15, { size: 16, o: o.o }); };
const entries = (g, look = () => ({}), y = 214) => { cells(g, VAL, 26, y, 44, 32, (i) => ({ size: 16, fill: 0.05, ...look(i + 1) })); };
const fenwick = lesson('Bars that fit together', [
  'Eight numbers. One wants the sum of the first few, again and again, and in between the numbers change. Adding up each time takes too long.',
  'Keep all running totals? Then a sum is there at once. But if entry 2 grows by 1, all totals from there on are wrong.',
  'A compromise: bars of different lengths. Bar 8 adds up all eight entries, bar 4 the first four, bar 6 only two, and each odd bar only one.',
  'How long is a bar? Write its number in binary, and look at the last 1. 6 is 110, and its last 1 is worth 2. So bar 6 holds two entries, 5 and 6.',
  'The first 7 entries: read bar 7. Take away the last 1 of 111: that is 110, bar 6. Then 100, bar 4. The three bars fit together without a gap.',
  'Entry 3 changes. Which bars lie above it? 3, 4 and 8. The way up: add the last 1. So 3 + 1 = 4, and 4 + 4 = 8.',
  'Each walk takes at most one step for each binary digit. That is 4 here, and about 20 for a million entries. The bars are called a Fenwick tree.',
  'It can also change a whole stretch. Note +2 where it begins, and −2 just after its end. An entry is then the sum of all notes up to it.',
  'Choose a place. Green bars are read for the sum up to there. Pink rings mark the bars that change with this entry.',
], [slide('p', 'place', 1, 8, 6)], (g, at, v) => {
  const k = now(at, 9), t = at(k), sums = (n) => total(VAL.slice(0, n));
  if (k === 0) { const n = done(t, 6); entries(g, (i) => ({ c: i <= n ? 'yellow' : 'soft', fill: i <= n ? 0.4 : 0.05 }), 110); say(g, `first ${n}: ${sums(n)}`); return; }
  if (k === 1) { const n = done(t, 7); entries(g, (i) => ({ c: i === 2 ? 'red' : 'soft', fill: i === 2 ? 0.5 : 0.05, s: i === 2 ? 2 : VAL[i - 1] }), 60); words(g, 'running totals', 26, 128, { size: 15, c: 'soft' }); cells(g, upto(8).map((i) => sums(i + 1)), 26, 142, 44, 34, (i) => ({ c: i >= 1 && i <= n ? 'red' : 'blue', fill: 0.3, s: sums(i + 1) + (i >= 1 && i <= n ? 1 : 0) })); say(g, `${n} totals to repair`, { c: 'red' }); return; }
  if (k === 7) { const D = [0, 0, 2, 0, 0, -2, 0, 0], n = done(t, 8); words(g, 'notes', 26, 40, { size: 15, c: 'soft' }); cells(g, D, 26, 52, 44, 34, (i) => ({ c: D[i] ? 'yellow' : 'soft', fill: D[i] ? 0.4 : 0.05, s: D[i] > 0 ? '+2' : D[i] })); words(g, 'sum of the notes so far', 26, 126, { size: 15, c: 'soft' }); cells(g, upto(8).map((i) => total(D.slice(0, i + 1))), 26, 140, 44, 34, (i, x) => ({ c: x ? 'green' : 'soft', fill: x ? 0.4 : 0.05, o: i < n ? 1 : 0 })); say(g, 'entries 3 to 5 have grown by 2', { c: 'green', o: fade(t, 0.8, 0.95) }); return; }
  const p = k === 8 ? v.p : 7, dn = downFrom(p), upw = k === 8 ? upFrom(p) : upFrom(3);
  if (k === 2) { const ord = [8, 4, 6, 2, 1, 3, 5, 7], n = done(t, 8); ord.forEach((i, j) => barOf(g, i, { o: j < n ? 1 : 0 })); entries(g); say(g, 'each bar shows its sum', { size: 15 }); return; }
  if (k === 3) { const L = [7, 4, 6], i = L[Math.min(2, Math.floor(t * 3))]; upto(8).forEach((j) => barOf(g, j + 1, j + 1 === i ? { c: 'yellow', fill: 0.6 } : { o: 0.3 })); entries(g, (j) => ({ c: j <= i && j > i - low(i) ? 'yellow' : 'soft' })); say(g, `${i} = ${twos(i, 3)}: the last 1 is worth ${low(i)}`); return; }
  if (k === 6) { const n = done(t, 3); upto(8).forEach((j) => barOf(g, j + 1, { o: 0.5 })); entries(g); say(g, ['8 entries: at most 4 steps', '1,000 entries: about 10', '1,000,000 entries: about 20', 'one step for each binary digit'][n]); return; }
  const nD = done(t, k === 8 ? 4 : 3), nU = nD; upto(8).forEach((j) => { const i = j + 1, a = k !== 5 && dn.slice(0, nD).includes(i), b = k !== 4 && upw.slice(0, nU).includes(i); barOf(g, i, { c: a ? 'green' : b && k === 5 ? 'pink' : 'blue', fill: a || (b && k === 5) ? 0.55 : 0.12, s: cover(i) + (k === 5 && b ? 1 : 0) }); if (k === 8 && b) g.circle([XF(i) + 20, 187 - Math.log2(low(i)) * 40], 15, { c: 'pink', w: 3 }); }); entries(g, (i) => ({ c: k === 5 ? (i === 3 ? 'pink' : 'soft') : i <= p ? 'green' : 'soft', s: VAL[i - 1] + (k === 5 && i === 3 ? 1 : 0) }));
  say(g, k === 5 ? (nU ? upw.slice(0, nU).join(', then ') : 'entry 3 grows by 1') : `${dn.slice(0, Math.max(1, nD)).map(cover).join(' + ')}${nD >= dn.length ? ` = ${sums(p)}` : ''}`, { c: k === 5 ? 'pink' : 'green' });
});

// ---------- A tree of ranges
const nodeAt = (d, j) => ({ x: 22 + (j * 360) / 2 ** d, w: 360 / 2 ** d - 5, y: 30 + d * 52 });
const partsOf = (l, r, d = 0, j = 0) => { const s = 8 / 2 ** d, a = j * s, b = a + s - 1; if (b < l || a > r) return []; if (l <= a && b <= r) return [[d, j]]; return [...partsOf(l, r, d + 1, 2 * j), ...partsOf(l, r, d + 1, 2 * j + 1)]; };
const treeOf = (g, f, look = () => ({}), A = VAL) => upto(4).forEach((d) => upto(2 ** d).forEach((j) => { const q = nodeAt(d, j), s = 8 / 2 ** d, z = { c: 'blue', fill: 0.18, o: 1, s: f(A.slice(j * s, j * s + s)), ...look(d, j) }; if (z.o <= 0) return; g.rect(q.x, q.y, q.w, 34, { c: z.c, fill: z.fill, w: 1.6, o: z.o }); mid(g, String(z.s), q.x + q.w / 2, q.y + 17, { size: 16, o: z.o }); }));
const max = (a) => Math.max(...a);
const ranges = lesson('Answers from a tree of ranges', [
  'Eight numbers at the bottom. Add up neighbours in pairs, then pairs of pairs, until one sum is left at the top.',
  'What is the sum of entries 2 to 7? Take every box that lies wholly inside, as high up as possible. Four boxes are enough here. For a million entries it is never more than about 40.',
  'It is always so few: on each level only the two ends of the stretch can leave a box over. Two boxes on each level at most.',
  'If an entry changes, only the boxes above it change: one on each level. So a change is as cheap as a question.',
  'The boxes can hold something else, say the largest entry. Now look for the first entry that is at least 5: the top knows there is one.',
  'Go left if the left box has one, else right. One walk down finds it, without looking at the rest.',
  'But a box must know enough. Say the entries are 0 or 1, and we want the longest run of ones. Two halves both have the longest run 2. And the whole?',
  'It may be 2 or 4: that depends on where the runs lie. So a box also keeps its first run, its last run and its length. Then two boxes can be joined.',
  'Choose a stretch, and see which boxes it is made of.',
], [slide('l', 'from', 1, 8, 2), slide('r', 'to', 1, 8, 7)], (g, at, v) => {
  const k = now(at, 9), t = at(k), has = (L, d, j) => L.some((q) => q[0] === d && q[1] === j);
  if (k === 0) { const n = done(t, 3); treeOf(g, total, (d) => ({ o: d >= 3 - n ? 1 : 0.02, c: d === 3 ? 'soft' : 'blue' })); say(g, ['eight entries', 'pairs', 'pairs of pairs', 'all'][n]); return; }
  if (k === 1 || k === 2 || k === 8) { const l = k === 8 ? Math.min(v.l, v.r) - 1 : k === 2 ? [1, 1, 1, 0][done(t, 3)] : 1, r = k === 8 ? Math.max(v.l, v.r) - 1 : k === 2 ? [6, 4, 5, 6][done(t, 3)] : 6, L = partsOf(l, r), n = k === 2 ? 9 : done(t, L.length); treeOf(g, total, (d, j) => (has(L.slice(0, n), d, j) ? { c: 'green', fill: 0.55 } : { c: d === 3 && j >= l && j <= r ? 'yellow' : 'soft', fill: 0.08 })); const S = L.slice(0, n).map(([d, j]) => total(VAL.slice((j * 8) / 2 ** d, ((j + 1) * 8) / 2 ** d))); say(g, S.length ? `${S.length === 1 ? '' : `${S.join(' + ')} = `}${total(S)}, entries ${l + 1} to ${r + 1}` : 'entries 2 to 7', { c: 'green' }); return; }
  if (k === 3) { const n = done(t, 4), A = VAL.map((x, i) => x + (i === 4 && n ? 1 : 0)); treeOf(g, total, (d, j) => { const on = j === 4 >> (3 - d), lit = on && 3 - d < n; return { c: lit ? 'pink' : 'soft', fill: lit ? 0.5 : 0.08, s: total((lit ? A : VAL).slice((j * 8) / 2 ** d, ((j + 1) * 8) / 2 ** d)) }; }); say(g, `${n} of 15 boxes change`, { c: 'pink' }); return; }
  if (k === 4 || k === 5) { const way = [[0, 0], [1, 1], [2, 2], [3, 4]], n = k === 4 ? 0 : done(t, 3); treeOf(g, max, (d, j) => { const on = k === 5 && has(way.slice(0, n + 1), d, j), no = k === 5 && n >= 1 && d === 1 && j === 0; return { c: on ? 'yellow' : no ? 'red' : 'blue', fill: on ? 0.55 : no ? 0.35 : k === 4 ? 0.18 : 0.07, o: k === 4 ? fade(t, (3 - d) * 0.2, (3 - d) * 0.2 + 0.2) || 0.05 : 1 }; }); say(g, k === 4 ? 'each box: its largest entry' : ['6 is at least 5: there is one', 'left has at most 4: go right', 'left again', 'found: entry 5'][n], { c: 'yellow' }); return; }
  const one =[['0110', '0110'], ['0011', '1100']], u = done(t, 2); one.forEach(([a, b], q) => { const y = 40 + q * 104, o = q === 0 ? 1 : k === 6 ? (u >= 2 ? 1 : 0) : 1; [...a, ...b].forEach((c, i) => cells(g, [c], 22 + i * 40 + (i > 3 ? 12 : 0), y, 40, 34, () => ({ c: c === '1' ? 'yellow' : 'soft', fill: c === '1' ? 0.45 : 0.05, o }))); if (o) { brace(g, 22, 178, y + 40, k === 6 || u < 1 ? 'longest run 2' : q ? 'first 0, last 2' : 'first 0, last 0', { size: 14, c: 'blue' }); brace(g, 194, 350, y + 40, k === 6 || u < 1 ? 'longest run 2' : q ? 'first 2, last 0' : 'first 0, last 0', { size: 14, c: 'blue' }); } });
  say(g, k === 6 ? (u < 1 ? 'both halves: 2' : u < 2 ? 'the whole: 2' : 'or the whole: 4') : u < 2 ? 'last run of the left + first run of the right' : '0 + 0, or 2 + 2', { size: 15 });
});

// ---------- Blocks
const N36 = 36, X36 = (i) => 20 + i * 10;
const strip = (g, y, look, h = 30) => upto(N36).forEach((i) => { const q = { c: 'soft', fill: 0.12, o: 1, ...look(i) }; g.rect(X36(i), y, 9, h, { c: q.c, fill: q.fill, w: 1, o: q.o }); });
const Q = [[3, 30], [20, 26], [8, 12], [22, 34], [5, 20], [14, 31]];
const blocks = lesson('Cut it into √n blocks', [
  'A row of 36 numbers. The sum of a stretch costs one step for each entry in it.',
  'Cut the row into 6 blocks of 6, and keep the sum of each block. No tree is needed, just a second short row.',
  'Now a question: blocks that lie wholly inside are read as one number. Only at the two ends are single entries read.',
  'How large should a block be? Large blocks mean many single entries at the ends. Small ones mean many blocks to read.',
  'One cost grows with the size of a block, the other falls. The sum is smallest where they are equal. With one step each, that is at √n: 6 for 36, and 1,000 for a million.',
  'A second use: many questions, all known beforehand. Each is a point: its left end across, its right end up. A window walks from point to point.',
  'Sort them by the block of the left end, and within a block by the right end. Then the walk climbs once in each strip, with small steps to the side.',
  'Choose the size of the blocks, and see what a question from 5 to 32 costs.',
], [slide('B', 'block size', 1, 18, 6)], (g, at, v) => {
  const k = now(at, 8), t = at(k), hue = (b) => (b % 2 ? 'blue' : 'pink');
  if (k === 0) { const n = done(t, 22); strip(g, 100, (i) => ({ c: i >= 6 && i < 28 ? (i - 6 < n ? 'yellow' : 'blue') : 'soft', fill: i >= 6 && i - 6 < n ? 0.6 : 0.12 })); say(g, `${n} steps`); return; }
  if (k === 1) { const n = done(t, 6); strip(g, 60, (i) => ({ c: Math.floor(i / 6) < n ? hue(Math.floor(i / 6)) : 'soft', fill: 0.35 })); upto(6).forEach((b) => { const o = b < n ? 1 : 0; g.rect(X36(b * 6), 140, 58, 36, { c: hue(b), fill: 0.35, w: 2, o }); mid(g, 'sum', X36(b * 6) + 29, 158, { size: 15, o }); }); return; }
  if (k === 3 || k === 4) { const f = (b) => b, h = (b) => 36 / b, X = (b) => 40 + b * 17, Y = (y) => 220 - y * 5, u = k === 3 ? t : 1; g.line([[40, 220], [370, 220]], { c: 'soft', w: 1.5 }); g.line([[40, 220], [40, 30]], { c: 'soft', w: 1.5 }); words(g, 'size of a block', 262, 236, { size: 14, c: 'soft' }); const c = (F, col, a) => g.line(upto(61).map((i) => 1 + (17 * i) / 60).filter((b) => F(b) <= 38).map((b) => [X(b), Y(F(b))]), { c: col, w: 3, upto: a }); c(f, 'green', fade(u, 0, 0.45)); c(h, 'pink', fade(u, 0.45, 0.95)); if (k === 3) { words(g, 'single entries', 262, 110, { size: 15, c: 'green', o: fade(t, 0.3, 0.5) }); words(g, 'blocks', 72, 50, { size: 15, c: 'pink', o: fade(t, 0.7, 0.9) }); } else { c((b) => f(b) + h(b), 'yellow', fade(t, 0, 0.5)); const o = fade(t, 0.5, 0.8); g.line([[X(6), 220], [X(6), Y(12)]], { c: 'ink', w: 2, dash: true, o }); g.dot([X(6), Y(12)], { c: 'yellow', r: 6, o }); mid(g, 'smallest at 6', X(6) + 20, Y(12) - 26, { size: 16, c: 'yellow', o }); } return; }
  if (k === 5 || k === 6) { const X = (l) => 50 + l * 9, Y = (r) => 236 - r * 5.8, S = k === 5 ? Q : [...Q].sort((a, b) => Math.floor((a[0] - 1) / 6) - Math.floor((b[0] - 1) / 6) || a[1] - b[1]), cost = total(S.slice(1).map((q, i) => Math.abs(q[0] - S[i][0]) + Math.abs(q[1] - S[i][1]))); if (k === 6) upto(6).forEach((b) => g.rect(X(b * 6 + 0.5), 28, 54, 208, { c: hue(b), fill: 0.12, w: 0 })); g.line([[46, 238], [378, 238]], { c: 'soft', w: 1.5 }); g.line([[46, 238], [46, 26]], { c: 'soft', w: 1.5 }); mid(g, 'left end', 340, 252, { size: 14, c: 'soft' }); words(g, 'right end', 52, 18, { size: 14, c: 'soft' }); const p = t * 5; upto(5).forEach((i) => { const u = Math.min(1, Math.max(0, p - i)); if (u > 0) { const a = S[i], b = S[i + 1], m = [b[0], a[1]]; g.line([[X(a[0]), Y(a[1])], [X(mix(a[0], m[0], Math.min(1, u * 2))), Y(a[1])]], { c: 'yellow', w: 2 }); if (u > 0.5) g.line([[X(m[0]), Y(m[1])], [X(m[0]), Y(mix(m[1], b[1], u * 2 - 1))]], { c: 'yellow', w: 2 }); } }); S.forEach((q) => g.dot([X(q[0]), Y(q[1])], { c: 'blue', r: 6 })); mid(g, `${cost} steps ${k === 5 ? 'in the order given' : 'when sorted'}`, 200, 280, { size: 16, c: 'yellow', o: fade(t, 0.8, 0.98) }); return; }
  const B = k === 7 ? v.B : 6, l = k === 7 ? 4 : 3, r = k === 7 ? 31 : 27, whole = upto(Math.ceil(36 / B)).filter((b) => b * B >= l && b * B + B - 1 <= r && b * B + B <= 36), inB = (i) => whole.includes(Math.floor(i / B)), S = upto(36).filter((i) => i >= l && i <= r && !inB(i)), n = done(t, S.length + whole.length); strip(g, 60, (i) => ({ c: i < l || i > r ? 'soft' : inB(i) ? 'green' : 'yellow', fill: i < l || i > r ? 0.05 : inB(i) ? 0.2 : S.indexOf(i) < n ? 0.7 : 0.15 })); whole.forEach((b, j) => g.rect(X36(b * B), 120, B * 10 - 2, 34, { c: 'green', fill: S.length + j < n ? 0.6 : 0.12, w: 1.5 })); const a = Math.min(n, S.length), w = Math.min(whole.length, Math.max(0, n - S.length)); words(g, `single entries: ${a}`, 60, 190, { size: 16, c: 'yellow' }); words(g, `blocks: ${w}`, 260, 190, { size: 16, c: 'green' }); say(g, `${a + w} steps instead of ${r - l + 1}`);
});

// ---------- Sorted endings
const WORD = 'cococoa', ENDS = upto(7).map((i) => WORD.slice(i)), ORDER = [6, 4, 2, 0, 5, 3, 1], share = (a, b) => { let n = 0; while (n < a.length && n < b.length && a[n] === b[n]) n++; return n; }, SHARED = ORDER.map((x, i) => (i ? share(ENDS[x], ENDS[ORDER[i - 1]]) : 0));
const ending = (g, i, x, y, look = () => ({}), o = 1) => [...ENDS[i]].forEach((c, j) => { const q = { c: 'blue', fill: 0.18, ...look(j) }; g.rect(x + j * 25, y, 23, 26, { c: q.c, fill: q.fill, w: 1.2, o }); mid(g, c, x + j * 25 + 11, y + 13, { size: 16, o }); });
const endings = lesson('All endings in a sorted list', [
  'Take the word cococoa. Start at any place and read to the end: that is an ending. There are seven.',
  'Sort them as in a dictionary. A short one comes before a longer one that begins with it.',
  'Keep only the places where they start: 7, 5, 3, 1, 6, 4, 2. This short list is the suffix array. The word itself supplies the letters.',
  'Where does “oco” occur? Any piece of the word is the beginning of an ending. And endings with the same beginning stand together. So halving finds them.',
  'Neighbours in the list share a beginning, here in yellow. These are pieces that occur twice. The longest shared one is coco, with 4 letters.',
  'How many different pieces are there? Each ending has as many beginnings as letters. The yellow ones were counted with the row above. So count only the blue ones.',
  'Sorting whole endings is slow. Give each place a rank by its first 2 letters instead. Then the ranks at place i and place i + 2 together stand for 4 letters.',
  'So each round doubles the number of letters: 1, 2, 4, 8. For a million letters 20 rounds are enough.',
  'Choose a row, and see what it shares with the row above.',
], [slide('i', 'row', 2, 7, 4)], (g, at, v) => {
  const k = now(at, 9), t = at(k), Y = (i) => 22 + i * 32;
  if (k === 0) { const n = done(t, 7); upto(7).forEach((i) => { if (i < n) { words(g, String(i + 1), 60, Y(i) + 13, { size: 16, c: 'soft' }); ending(g, i, 90, Y(i)); } }); return; }
  if (k === 1) { ORDER.forEach((e, i) => { const y = mix(Y(e), Y(i), fade(t, 0.1, 0.95)); words(g, String(e + 1), 60, y + 13, { size: 16, c: 'soft', o: t > 0.98 ? 1 : 0.3 }); ending(g, e, 90, y, undefined, t > 0.98 ? 1 : 0.34); }); return; }
  if (k === 6) { const two =upto(7).map((i) => WORD.slice(i, i + 2)), D = [...new Set(two)].sort(), rank = two.map((x) => D.indexOf(x) + 1), n = done(t, 3); cells(g, [...WORD], 40, 30, 46, 34, () => ({ c: 'blue', size: 18 })); words(g, 'rank by 2 letters', 40, 88, { size: 15, c: 'soft', o: n > 0 ? 1 : 0 }); if (n > 0) cells(g, rank, 40, 102, 46, 34, (i) => ({ c: n > 1 && (i === 0 || i === 2) ? 'yellow' : 'green', fill: n > 1 && (i === 0 || i === 2) ? 0.6 : 0.25 })); if (n > 1) { link(g, [61, 138], [110, 182], { r: 3, c: 'yellow' }); link(g, [153, 138], [136, 182], { r: 3, c: 'yellow' }); mid(g, `(${rank[0]}, ${rank[2]})`, 122, 200, { size: 20, c: 'yellow' }); } if (n > 2) words(g, 'stands for co and co: coco', 170, 200, { size: 16 }); return; }
  if (k === 7) { const n = done(t, 4); upto(4).forEach((i) => { const m = 2 ** i, y = 40 + i * 50, o = i <= n ? 1 : 0.06; words(g, `round ${i + 1}`, 24, y + 14, { size: 16, c: 'soft', o }); upto(8).forEach((j) => g.rect(110 + j * 32, y, 30, 28, { c: j < m ? 'yellow' : 'soft', fill: j < m ? 0.5 : 0.04, w: 1.2, o })); }); say(g, `${2 ** Math.min(3, n)} ${n ? 'letters' : 'letter'} compared`); return; }
  const hit = (e) => ENDS[e].startsWith('oco'), n = done(t, 7), pick = k === 8 ? v.i - 1 : -1; ORDER.forEach((e, i) => { words(g, String(e + 1), 60, Y(i) + 13, { size: k === 2 && i < n ? 20 : 16, c: k === 2 && i < n ? 'yellow' : 'soft' }); ending(g, e, 90, Y(i), (j) => (k === 3 ? (hit(e) && j < 3 ? { c: 'green', fill: 0.3 + 0.35 * fade(t, 0.5, 0.8) } : {}) : k === 4 || k === 5 ? (i < n && j < SHARED[i] ? { c: 'yellow', fill: 0.5 } : k === 5 && i < n ? { c: 'blue', fill: 0.6 } : {}) : k === 8 && (i === pick || i === pick - 1) ? (j < done(t, SHARED[pick]) ? { c: 'yellow', fill: 0.5 } : { fill: 0.5 }) : {}), k === 2 ? 1 - 0.7 * t : k === 8 && i !== pick && i !== pick - 1 ? 0.3 : 1); });
  if (k === 3) { const p = [3, 5, 4, 5][done(t, 3)], x = 90 + ENDS[ORDER[p]].length * 25; g.arrow([x + 60, Y(p) + 13], [x + 6, Y(p) + 13], { c: 'yellow', w: 3 }); } say(g, k === 2 ? 'only seven numbers are kept' : k === 3 ? 'oco: rows 6 and 7' : k === 4 ? `shared: ${SHARED.slice(1, Math.max(2, n)).join(', ')}` : k === 5 ? `${total(ORDER.slice(0, n).map((e, i) => ENDS[e].length - SHARED[i]))} different pieces` : `shares ${SHARED[pick]} ${SHARED[pick] === 1 ? 'letter' : 'letters'}, ${ENDS[ORDER[pick]].length - SHARED[pick]} new pieces`, { size: 15 });
});

// ---------- Heaps to take from
const POW = [4, 2, 1];
/** Heaps as groups of 4, 2 and 1; look(i, bit) gives { c, o }. */
const groups = (g, H, look = () => ({}), y0 = 50, gap = 52) => { H.forEach((h, i) => { words(g, String(h), 24, y0 + i * gap, { size: 20 }); POW.forEach((p, j) => { const on = h & p, q = { c: 'blue', o: 1, ...look(i, p) }, x = 70 + [0, 130, 220][j]; g.rect(x, y0 - 18 + i * gap, [112, 72, 44][j], 36, { c: on ? q.c : 'soft', fill: on ? 0.15 : 0, w: on ? 1.6 : 0.6, o: on ? q.o : 0.35 }); if (on) upto(p).forEach((d) => g.dot([x + 15 + d * 27, y0 + i * gap], { c: q.c, r: 8, o: q.o })); }); }); };
const parity = (g, H, y, upTo = 3) => POW.forEach((p, j) => { if (j >= upTo) return; const n = H.filter((h) => h & p).length, x = 70 + [56, 166, 242][j]; mid(g, n % 2 ? 'odd' : 'even', x, y, { size: 16, c: n % 2 ? 'red' : 'green' }); });
const nim = lesson('Make every column even', [
  'Some heaps of things. In a turn one takes as many as one likes from one heap. Whoever takes the last thing wins. Here are heaps of 3, 5 and 7.',
  'Begin with two equal heaps. Whatever the other player takes from one, take the same from the other. So one always has an answer, and takes the last.',
  'With more heaps there is a finer kind of balance. Split each heap into groups of 4, 2 and 1, as in binary numbers.',
  'Now look down each column. The column of ones has three groups: odd. The others are even. Balanced means: all columns are even.',
  'From balance every move spoils something. It changes one heap, so at least one of its groups comes or goes, and that column becomes odd.',
  'From imbalance one can always repair. Take the leftmost odd column, and a heap with a group there. Take that group out, and choose the smaller ones so that all is even.',
  'So the player who leaves balance can do so every time. The heaps shrink, and the end, with nothing left, is balanced too. So this player takes the last thing.',
  'What if the last one loses? Play the same way until only one heap is above 1. Then leave an odd number of heaps of 1, not an even one.',
  'Choose three heaps. Green everywhere means: the player to move loses against good play.',
], [slide('a', 'heap 1', 0, 7, 3), slide('b', 'heap 2', 0, 7, 5), slide('c', 'heap 3', 0, 7, 6)], (g, at, v) => {
  const k = now(at, 9), t = at(k), dots = (H, look = () => 1) => H.forEach((h, i) => upto(h).forEach((d) => { const o = look(i, d); if (o > 0) g.dot([70 + d * 36, 70 + i * 60], { c: ['blue', 'pink', 'green', 'yellow'][i], r: 12, o }); }));
  if (k === 0) { const n = done(t, 3); dots([3, 5, 7], (i, d) => (i === 1 && d >= 5 - n ? 0.12 : 1)); say(g, n ? `take ${n} from the second heap` : 'three heaps'); return; }
  if (k === 1) { const n = done(t, 4), L = [[5, 5], [2, 5], [2, 2], [0, 2], [0, 0]][n]; [5, 5].forEach((h, i) => upto(h).forEach((d) => g.dot([100 + d * 44, 90 + i * 70], { c: i ? 'pink' : 'blue', r: 13, o: d < L[i] ? 1 : 0.1 }))); say(g, ['equal', 'the other player takes 3', 'so take 3: equal again', 'the other player takes 2', 'take the last 2'][n], { c: n % 2 ? 'soft' : 'green' }); return; }
  if (k === 7) { const n = done(t, 3), S = [[6, 1, 1], [1, 1, 1], [0, 1, 1], [0, 0, 1]][n]; [6, 1, 1].forEach((h, i) => upto(h).forEach((d) => g.dot([70 + d * 36, 60 + i * 56], { c: ['blue', 'pink', 'green'][i], r: 12, o: d < S[i] ? 1 : 0.1 }))); say(g, ['one heap above 1', 'leave three ones: odd', 'the other player must take one', 'I take one, and the last is left for the other'][n], { size: 15 }); return; }
  const H = k === 8 ? [v.a, v.b, v.c] : k < 4 ? [3, 5, 7] : [3, 5, 6];
  if (k === 2) { const n = done(t, 3); groups(g, H, (i, p) => ({ o: i < n || (i === n && p === 4) ? 1 : 0.1 })); say(g, ['', '3 = 2 + 1', '5 = 4 + 1', '7 = 4 + 2 + 1'][n] || 'groups of 4, 2 and 1'); return; }
  if (k === 3) { groups(g, H); parity(g, H, 206, done(t, 3)); say(g, 'not balanced', { c: 'red', o: fade(t, 0.8, 0.95) }); return; }
  if (k === 4) { const n = done(t, 2), Z = n ? [3, 3, 6] : H; groups(g, Z, (i) => ({ c: n && i === 1 ? 'yellow' : 'blue' })); parity(g, Z, 206); say(g, n ? '5 becomes 3: two columns are odd' : 'balanced', { c: n ? 'red' : 'green', o: n === 1 ? 0.7 : 1 }); return; }
  if (k === 5) { const n = done(t, 3), Z = n < 2 ? [3, 3, 6] : [3, 3, 0]; groups(g, Z, (i, p) => ({ c: n && i === 2 ? 'yellow' : 'blue', o: n === 1 && i === 2 && p === 4 ? 0.4 : 1 })); parity(g, Z, 206); say(g, ['leftmost odd column: 4', 'only the heap of 6 has a group there', '6 becomes 0: all even', '6 becomes 0: all even'][n], { c: n > 1 ? 'green' : 'yellow' }); return; }
  if (k === 6) { const S = [[3, 5, 6], [3, 5, 2], [3, 1, 2], [0, 1, 2], [0, 1, 1], [0, 0, 1], [0, 0, 0]], n = done(t, 6); groups(g, S[n]); parity(g, S[n], 206); say(g, n === 6 ? 'nothing is left: the last thing is mine' : n % 2 ? 'the other player spoils it' : 'I leave balance', { c: n % 2 ? 'red' : 'green' }); return; }
  groups(g, H, (i) => ({ o: i < done(t, 3) ? 1 : 0.1 })); parity(g, H, 206, done(t, 3)); const x = H[0] ^ H[1] ^ H[2], w = H.findIndex((h) => (h ^ x) < h); say(g, x ? `a good move: heap ${w + 1} from ${H[w]} to ${H[w] ^ x}` : 'balanced: the player to move loses', { c: x ? 'yellow' : 'green' });
});

// ---------- A number for each position
const TAKE = [1, 3, 4], mexOf = (L) => { let k = 0; while (L.includes(k)) k++; return k; }, VALUE = (() => { const a = []; for (let i = 0; i < 16; i++) a.push(mexOf(TAKE.filter((x) => x <= i).map((x) => a[i - x]))); return a; })(), XV = (i) => 14 + i * 37;
const arcs = (g, i, y, o = 1) => TAKE.filter((x) => x <= i).forEach((x) => { const a = XV(i) + 17, b = XV(i - x) + 17, h = 14 + x * 11; g.line(upto(21).map((q) => [mix(a, b, q / 20), y - h * Math.sin((Math.PI * q) / 20)]), { c: 'yellow', w: 2, o }); g.dot([b, y], { c: 'yellow', r: 4, o }); });
const grundy = lesson('Every position is a heap', [
  'One heap, and a turn takes 1, 3 or 4 things. Who can’t move loses. From 0 there is no move: lost. From 1 one gets to 0: won.',
  'In this way each size is won or lost: won if some move leads to a lost one, lost if none does.',
  'But two such heaps side by side? Two won heaps together can be lost, for the other player just answers. “Won” alone doesn’t say enough.',
  'So give each size a number: the smallest of 0, 1, 2, … that none of its next positions has. From 5 one gets to 4, 2 and 1, with 2, 0 and 1. So 5 gets 3.',
  'A position with the number 3 has moves to 2, 1 and 0, just like a heap of 3 things. There may also be moves that raise the number. But the other player takes it back down at once.',
  'So games side by side are heaps side by side. Write the numbers in binary and make each column even. Here 3 and 2 give 1: not balanced, so there is a winning move.',
  'If a move splits a heap in two, the result is two games. Its number is what the two parts give together, by the same rule for columns.',
  'The numbers of this game repeat with the period 7. As soon as four numbers in a row come back, all that follow must come back too.',
  'Choose a size. The arcs show the moves, and the number is the smallest one that is missing.',
], [slide('n', 'size', 0, 9, 6)], (g, at, v) => {
  const k = now(at, 9), t = at(k), row = (y, n, look) => { cells(g, upto(10), 14, y, 37, 26, () => ({ fill: 0, c: 'faint', tc: 'soft', size: 14 })); cells(g, VALUE.slice(0, 10), 14, y + 28, 37, 36, (i, x) => ({ o: i < n ? 1 : 0, ...look(i, x) })); };
  if (k < 2) { const n = k === 0 ? 1 + done(t, 1) : 2 + done(t, 8), i = n - 1; row(120, n, (j, x) => ({ c: x ? 'green' : 'red', fill: 0.4, s: x ? 'won' : 'lost', size: 14 })); arcs(g, i, 118, k ? 1 : fade(t, 0.5, 0.9)); say(g, `size ${i}: ${VALUE[i] ? 'a move leads to a lost one' : i ? 'all moves lead to won ones' : 'no move'}`); return; }
  if (k === 2) { const n = done(t, 3), S = [[1, 1], [0, 1], [0, 0], [1, 1]][n]; [0, 1].forEach((i) => { g.rect(70 + i * 140, 70, 110, 80, { c: 'soft', fill: 0.05, w: 1.5 }); g.dot([125 + i * 140, 100], { c: i ? 'pink' : 'blue', r: 14, o: S[i] ? 1 : 0.1 }); mid(g, S[i] ? 'won' : 'lost', 125 + i * 140, 134, { size: 15, c: S[i] ? 'green' : 'red' }); }); say(g, ['two heaps of 1, each won', 'take one', 'the other player takes the last', 'so each is won, and both together are lost'][n], { c: n === 3 ? 'red' : 'yellow' }); return; }
  if (k === 3 || k === 8) { const i = k === 8 ? v.n : 5, n = k === 8 ? 10 : 5 + (t > 0.7 ? 1 : 0), L = TAKE.filter((x) => x <= i).map((x) => i - x), o = fade(t, 0.1, k === 8 ? 0.9 : 0.4); row(120, n, (j) => ({ c: j === i ? 'yellow' : L.includes(j) && o > 0.5 ? 'blue' : 'soft', fill: j === i ? 0.6 : L.includes(j) && o > 0.5 ? 0.45 : 0.1 })); arcs(g, i, 118, o); say(g, L.length ? `next ones have ${[...new Set(L.map((j) => VALUE[j]))].sort().join(', ')}: so ${VALUE[i]}` : 'no move: 0', { o: k === 8 ? 1 : fade(t, 0.5, 0.75) }); return; }
  if (k === 4) { const n = done(t, 3); g.node('3', [80, 120], { r: 22, size: 20, c: 'yellow' }); [[2, 50], [1, 120], [0, 190]].forEach(([x, y]) => { link(g, [80, 120], [210, y], { r: 23, c: 'soft', o: n > 0 ? 1 : 0.1 }); g.node(String(x), [210, y], { r: 18, size: 17, c: 'blue', o: n > 0 ? 1 : 0.1 }); }); if (n > 1) { g.line([[80, 98], [80, 26], [310, 26]], { c: 'red', w: 2 }); link(g, [310, 26], [330, 100], { r: 2, c: 'red' }); g.node('5', [330, 120], { r: 18, size: 17, c: 'red' }); } if (n > 2) { g.line([[330, 140], [330, 230], [80, 230]], { c: 'green', w: 2 }); link(g, [80, 230], [80, 143], { r: 1, c: 'green' }); } say(g, ['a position with number 3', 'moves down: like a heap of 3', 'a move that raises it', 'the answer: back to 3'][n], { c: ['yellow', 'blue', 'red', 'green'][n] }); return; }
  if (k === 5) { const n = done(t, 2), H = n < 2 ? [3, 2] : [2, 2]; groups(g, H, () => ({}), 70, 60); parity(g, H, 190); say(g, n < 1 ? 'two games, with 3 and 2' : n < 2 ? 'the last column is odd' : 'move the first game from 3 to 2', { c: n < 2 ? 'yellow' : 'green' }); return; }
  if (k === 6) { const n = done(t, 3); box9(g, [200, 50], 'heap of 9', 'soft'); if (n > 0) { link(g, [180, 68], [110, 118], { r: 4, c: 'soft' }); link(g, [220, 68], [290, 118], { r: 4, c: 'soft' }); box9(g, [105, 136], '5: number 3', 'blue'); box9(g, [295, 136], '3: number 1', 'pink'); } if (n > 1) mid(g, '11 and 01 give 10', 200, 196, { size: 19, c: 'yellow' }); say(g, n > 2 ? 'this move has the number 2' : 'take 1 and split the other 8', { c: n > 2 ? 'green' : 'yellow' }); return; }
  const n = done(t, 14); upto(14).forEach((i) => { const x = 40 + (i % 7) * 46, y = 60 + Math.floor(i / 7) * 80, o = i < n ? 1 : 0; g.rect(x, y, 43, 38, { c: i > 6 ? 'green' : 'blue', fill: 0.35, w: 1.4, o }); mid(g, String(VALUE[i]), x + 21, y + 19, { size: 18, o }); mid(g, String(i), x + 21, y - 12, { size: 13, c: 'soft', o }); }); say(g, n > 10 ? 'the same row again' : 'numbers for sizes 0 to 13', { c: n > 10 ? 'green' : 'yellow' });
});
function box9(g, p, s, c) { const w = s.length * 9 + 24; g.rect(p[0] - w / 2, p[1] - 17, w, 34, { c, fill: 0.25, w: 1.6 }); mid(g, s, p[0], p[1], { size: 16 }); }

export default { 43.6: fenwick, 43.7: ranges, 43.8: blocks, 43.9: endings, '43.10': nim, 43.11: grundy };
