// Chapter 43, first half: cutting a search, sets as numbers, tables over sets, windows, searching for the answer, limits, two halves.
import { bar, brace, cells, comma, done, fade, finger, lesson, link, mid, mix, now, plate, say, slide, step, total, twos, upto, wire, words } from './b-43-lib.js';

// ---------- Cutting a search
const NUM = [5, 4, 3];
/** The tree of calls for a wanted sum: nodes [level, place, sum, state], where state is ok, high, low or under (below a cut). */
const callTree = (T) => { const out = [], go = (i, j, x, under) => { const rest = total(NUM.slice(i)), state = under ? 'under' : i === 3 ? 'ok' : x > T ? 'high' : x + rest < T ? 'low' : 'ok'; out.push([i, j, x, state]); if (i < 3) { go(i + 1, 2 * j, x + NUM[i], state !== 'ok'); go(i + 1, 2 * j + 1, x, state !== 'ok'); } }; go(0, 0, 0, false); return out; };
const spot = (i, j) => [(400 * (j + 0.5)) / 2 ** i, 34 + i * 62];
const pruning = lesson('Stop where nothing can come', [
  'Which of the numbers 5, 4 and 3 add up to 7? Decide one number at a time: take it and go left, or leave it out and go right.',
  'Each circle is one call, with the sum so far. Three numbers give 8 ends. Each further number doubles them, so 40 numbers are out of reach.',
  'But look at the 9, after 5 and 4. All numbers are positive, so the sum never gets back to 7. Stop at once: what lies below is never looked at.',
  'On the right, 5 and 4 were both left out. Even with the 3 the sum stays below 7. Stop here too.',
  'This is called pruning. A call stops when nothing below it can succeed. Here 11 of 15 calls remain. In a deep tree one early cut saves millions.',
  'A cut must be safe. If a −2 came after the 4, the sum could go from 9 down to 7. Then this rule would lose an answer.',
  'When one wants the best and not all, there is a third cut: if even the most hopeful end below isn’t better than the best so far, stop.',
  'Choose the wanted sum. Red calls stop, and the grey ones are never made.',
], [slide('T', 'wanted sum', 0, 13, 7)], (g, at, v) => {
  const k = now(at, 8), t = at(k), T = k === 7 ? v.T : 7, tree = callTree(T), cut = (s) => (s === 'high' && k >= 2) || (s === 'low' && k >= 3);
  if (k === 5) { const P = [[200, 40], [130, 100], [80, 160], [40, 220]], S = ['0', '5', '9', '7'], n = done(t, 3); P.slice(1).forEach((p, i) => { if (i < n) wire(g, P[i], p, { r: 18 }); }); P.forEach((p, i) => { if (i <= n) g.node(S[i], p, { r: 18, size: 16, c: i === 3 ? 'green' : i === 2 ? 'red' : 'blue' }); }); ['take 5', 'take 4', 'take −2'].forEach((s, i) => { if (i < n) words(g, s, 190, 74 + i * 60, { size: 16, c: i === 2 ? 'green' : 'soft' }); }); say(g, n < 2 ? 'the wanted sum is 7' : n < 3 ? '9 is above 7: stop?' : 'no: the answer lies below', { c: n < 3 ? 'yellow' : 'green' }); return; }
  if (k === 6) { const a = fade(t, 0.1, 0.35), b = fade(t, 0.5, 0.8); bar(g, 'best so far', 70, 220 * a, a > 0.9 ? '22' : '', { c: 'green', t: 26 }); bar(g, 'this call has', 140, 120 * a, a > 0.9 && !b ? '12' : '', { c: 'blue', t: 26 }); if (b) { g.rect(24 + 120, 127, 80 * b, 26, { c: 'yellow', fill: 0.25, w: 1.4 }); words(g, 'at most 8 more', 134, 170, { size: 15, c: 'yellow', o: b }); } g.line([[244, 40], [244, 190]], { c: 'green', w: 2, dash: true, o: a }); say(g, b > 0.6 ? '12 + 8 is not above 22: stop' : 'can it still get better?', { c: b > 0.6 ? 'red' : 'yellow' }); return; }
  const grow = k === 0 ? 1 : 3, seen = (i) => (k === 7 ? fade(t, i * 0.2, i * 0.2 + 0.3) : k === 0 ? (i === 0 ? 1 : i === 1 ? fade(t, 0.3, 0.8) : 0) : k === 1 ? (i < 2 ? 1 : fade(t, i === 2 ? 0 : 0.45, i === 2 ? 0.4 : 0.85)) : 1);
  tree.forEach(([i, j, , s]) => { if (!i || i > grow) return; const below = s === 'under' && (T === 7 ? tree.find((n) => n[0] === 2 && n[1] === j >> (i - 2))?.[3] : 'both'), gone = below === 'high' ? (k === 2 ? fade(t, 0.4, 0.8) : k > 2 ? 1 : 0) : below === 'low' ? (k === 3 ? fade(t, 0.4, 0.8) : k > 3 ? 1 : 0) : below ? 1 : 0; wire(g, spot(i - 1, j >> 1), spot(i, j), { r: 16, w: 2, o: seen(i) * (1 - 0.85 * gone) }); });
  tree.forEach(([i, j, x, s]) => { if (i > grow) return; const up = s === 'under' && (T === 7 ? tree.find((n) => n[0] === 2 && n[1] === j >> (i - 2))?.[3] : 'both'), gone = up === 'high' ? (k === 2 ? fade(t, 0.4, 0.8) : k > 2 ? 1 : 0) : up === 'low' ? (k === 3 ? fade(t, 0.4, 0.8) : k > 3 ? 1 : 0) : up ? 1 : 0; g.node(String(x), spot(i, j), { r: 15, size: 15, o: seen(i) * (1 - 0.85 * gone), c: cut(s) ? 'red' : i === 3 && x === T && gone < 0.5 ? 'green' : 'blue' }); });
  if (k < 5) NUM.forEach((n, i) => { if (seen(i + 1) > 0.5) plate(g, `${n}?`, 200, 65 + i * 62, { size: 15, c: 'yellow' }); });
  const left = tree.filter((n) => n[3] !== 'under').length; say(g, k === 0 ? 'left: take it, right: leave it' : k === 1 ? '15 calls, 8 ends' : k === 2 ? '9 is above 7' : k === 3 ? '0 + 3 is below 7' : k === 4 ? `${done(t, 11)} calls remain` : `${left} of 15 calls`);
});

// ---------- Sets as numbers
const lamps = (g, m, y, o = 1, c = 'yellow', names = true, w = 4) => upto(w).forEach((i) => { const b = w - 1 - i, on = (m >> b) & 1, x = 110 + i * 60; g.circle([x, y], 20, { c: on ? c : 'soft', fill: on ? 0.75 : 0.06, w: 2, o }); mid(g, String(on), x, y, { size: 17, c: on ? 'back' : 'soft', o }); if (names) mid(g, `thing ${b}`, x, y - 32, { size: 13, c: 'soft', o }); });
const inside = (m) => { const L = []; for (let x = m; ; x = (x - 1) & m) { L.push(x); if (!x) return L; } };
const bits = lesson('A set in one number', [
  'Four things, numbered 0 to 3. A set of them is a row of switches: 1 if the thing is in, 0 if it isn’t.',
  'Read the switches as a binary number, thing 0 at the right. So the set {0, 2, 3} is 1101, and that is 8 + 4 + 1 = 13.',
  '“And” keeps the ones that both numbers have: what is in both sets. The machine does this in one step, for all switches at once.',
  'Count from 0 to 15. Every switch pattern comes by exactly once. So a simple loop goes through all sets.',
  'Now only the sets inside 1101. Take 1 away: the last 1 goes out, and every 0 behind it goes on. Then “and 1101” puts out thing 1, which isn’t allowed.',
  'Repeat this. It counts down on the allowed places only: 13, 12, 9, 8, 5, 4, 1, 0. These are the eight sets inside, each once.',
  'Say each set has a number, and each should get the total over all sets inside it. Do one thing after the other: a set with thing 0 adds the number of its partner without it.',
  'After the round for thing 1, a cell holds the total of all sets inside it that differ from it at most in things 0 and 1. With n things that is n rounds.',
  'Choose a set. With c things in it, the walk has 2 to the power c stops.',
], [slide('m', 'set', 1, 15, 13, 1, (x) => twos(x, 4))], (g, at, v) => {
  const k = now(at, 9), t = at(k);
  if (k === 0) { lamps(g, [0, 1, 5, 13][done(t, 3)], 110); say(g, `the set {${[[], [0], [0, 2], [0, 2, 3]][done(t, 3)].join(', ')}}`); return; }
  if (k === 1) { lamps(g, 13, 90); [8, 4, 2, 1].forEach((x, i) => mid(g, String(x), 110 + i * 60, 145, { size: 19, c: i === 2 ? 'soft' : 'yellow', o: step(t, i, 5) })); mid(g, '8 + 4 + 1 = 13', 200, 200, { size: 22, o: fade(t, 0.75, 0.95) }); return; }
  if (k === 2) { lamps(g, 13, 70); lamps(g, 11, 130, 1, 'blue', false); g.line([[70, 165], [330, 165]], { c: 'soft', w: 2 }); lamps(g, 9, 200, fade(t, 0.35, 0.8), 'green', false); words(g, 'and', 26, 130, { size: 16, c: 'soft' }); say(g, '13 and 11 is 9', { o: fade(t, 0.6, 0.9) }); return; }
  if (k === 3) { const x = done(t, 15); lamps(g, x, 80); upto(16).forEach((i) => g.rect(40 + i * 20, 150, 17, 26, { c: i <= x ? 'yellow' : 'soft', fill: i <= x ? 0.5 : 0.05, w: 1 })); say(g, `number ${x}, set {${[0, 1, 2, 3].filter((i) => (x >> i) & 1).join(', ')}}`); return; }
  if (k === 4) { const a = fade(t, 0.15, 0.45), b = fade(t, 0.6, 0.9); lamps(g, 12, 50); words(g, '12', 24, 50, { size: 18 }); lamps(g, 11, 125, a, 'blue', false); words(g, '− 1', 24, 125, { size: 18, c: 'blue', o: a }); lamps(g, 9, 200, b, 'green', false); words(g, 'and 13', 14, 200, { size: 16, c: 'green', o: b }); say(g, b > 0.5 ? 'next set: 1001, that is 9' : a > 0.5 ? 'one less: 1011' : 'the set 1100, inside 1101'); return; }
  if (k === 5 || k === 8) { const m = k === 5 ? 13 : v.m, L = inside(m), n = Math.min(L.length - 1, done(t, L.length - 1)); lamps(g, L[n], 60); L.forEach((x, i) => { if (i <= n) { const xx = 30 + (i % 8) * 44, y = 120 + Math.floor(i / 8) * 50; g.rect(xx, y, 40, 40, { c: i === n ? 'yellow' : 'green', fill: i === n ? 0.5 : 0.2, w: 1.4 }); mid(g, String(x), xx + 20, y + 20, { size: 17 }); } }); say(g, `${n + 1} of ${L.length} sets`); return; }
  // Sums over subsets of three things.
  const F = [3, 1, 4, 1, 5, 2, 6, 0], after = [F]; upto(3).forEach((b) => { after.push(after[b].map((x, m) => ((m >> b) & 1 ? x + after[b][m - 2 ** b] : x))); }); const from = k === 6 ? 0 : 1, y = [60, 170], n = done(t, 4), X = (m) => 30 + m * 44; cells(g, F.map((_, m) => twos(m, 3)), 30, 24, 44, 22, () => ({ size: 13, fill: 0, c: 'faint', tc: 'soft' })); cells(g, after[from], 30, y[0], 44, 34, () => ({ c: 'blue', fill: 0.25 }));
  const tar = upto(8).filter((m) => (m >> from) & 1); upto(8).forEach((m) => { const i = tar.indexOf(m), on = i < 0 || i < n; cells(g, [after[from + 1][m]], X(m), y[1], 44, 34, () => ({ c: i < 0 ? 'blue' : 'yellow', fill: i < 0 ? 0.25 : 0.45, o: on ? 1 : 0.12 })); if (i >= 0 && i < n) { link(g, [X(m - 2 ** from) + 20, 96], [X(m) + 14, 168], { r: 2, c: 'yellow', w: 2 }); link(g, [X(m) + 24, 96], [X(m) + 24, 168], { r: 2, c: 'soft', w: 2 }); } });
  say(g, k === 6 ? 'round for thing 0: neighbours' : `cell 011 holds ${F.slice(0, 4).join(' + ')} = ${after[2][3]}`);
});

// ---------- Tables over sets
const TOWN = { A: [60, 140], B: [150, 50], C: [290, 70], D: [270, 210] }, far = (a, b) => Math.round(Math.hypot(TOWN[a][0] - TOWN[b][0], TOWN[a][1] - TOWN[b][1]) / 20);
const route = (g, w, c, u = 1) => { const n = w.length - 1; upto(n).forEach((i) => { const p = Math.min(1, Math.max(0, u * n - i)); if (p > 0) link(g, TOWN[w[i]], mix(TOWN[w[i]], TOWN[w[i + 1]], p), { r: p === 1 ? 19 : 1, c, w: 4 }); }); };
const towns = (g, on = 'ABCD', o = 1) => Object.entries(TOWN).forEach(([s, p]) => g.node(s, p, { r: 18, size: 16, c: on.includes(s) ? 'blue' : 'soft', o }));
const len = (w) => total(upto(w.length - 1).map((i) => far(w[i], w[i + 1])));
const SIX = ['BCD', 'BDC', 'CBD', 'CDB', 'DBC', 'DCB'];
const fact = (n) => (n < 2 ? 1 : n * fact(n - 1));
const setTable = lesson('Forget the order, keep the set', [
  'Start in A, visit B, C and D, and go home. Which order is shortest? With three towns there are only 6. With 14 there are 87 thousand million.',
  'Look at two ways that have both visited B, C and D, and both stand in D now. One came by A, B, C, D. The other came by A, C, B, D.',
  'What is still to do is the same for both. So the longer one can never win again. Throw it away.',
  'So two things are enough to remember: the set of towns visited, and where one stands. In which order they were visited doesn’t matter any more.',
  'One cell for each such pair, with the shortest length. To get to the set {B, C, D} at D, one was in {B, C} before: at B or at C. Try both.',
  'Start with the sets of one town, then two, then three. Each cell only needs cells of smaller sets. At the end add the way home.',
  'With 14 towns there are 2 to the power 14 sets, times 14 last towns: about 230,000 cells. The rest of the work is only repetition.',
  'Choose the number of towns to visit. The bars show how many digits each count has.',
], [slide('n', 'towns to visit', 3, 20, 14)], (g, at, v) => {
  const k = now(at, 8), t = at(k);
  if (k === 0) { const i = Math.min(5, Math.floor(t * 6)), w = `A${SIX[i]}A`; route(g, w, 'yellow', t === 1 ? 1 : (t * 6) % 1); towns(g); say(g, `order ${i + 1} of 6: ${[...w].join(' ')}`); return; }
  if (k === 1 || k === 2) { const a = k === 1 ? fade(t, 0.05, 0.45) : 1, b = k === 1 ? fade(t, 0.5, 0.95) : 1 - 0.9 * fade(t, 0.3, 0.7); if (k === 1) { if (b) route(g, 'ACBD', 'pink', b); else route(g, 'ABCD', 'green', a); } else { route(g, 'ABCD', 'green'); if (b > 0.5) route(g, 'ACBD', 'pink'); link(g, TOWN.D, TOWN.A, { r: 19, c: 'yellow', w: 4, o: fade(t, 0.05, 0.25) }); } towns(g); say(g, k === 1 ? (b ? `A C B D: ${len('ACBD')}` : `A B C D: ${len('ABCD')}`) : `the same rest, so ${len('ABCD')} beats ${len('ACBD')}`, { c: k === 1 ? (b ? 'pink' : 'green') : 'yellow' }); return; }
  if (k === 3) { const o = fade(t, 0.2, 0.7); ['A B C D', 'A C B D'].forEach((s, i) => mid(g, s, mix(110, 200, o), 70 + i * 40, { size: 20, c: i ? 'pink' : 'green', o: 1 - o * 0.7 })); g.rect(80, 140, 240, 60, { c: 'yellow', fill: 0.2, w: 2, o }); mid(g, 'visited {B, C, D}, now in D', 200, 170, { size: 17, o }); return; }
  if (k === 4) { const a = fade(t, 0.05, 0.4), b = fade(t, 0.5, 0.85), B = len('ACB'), C = len('ABC'); [['B', B, 60], ['C', C, 150]].forEach(([s, x, y]) => { g.rect(20, y - 24, 130, 48, { c: 'blue', fill: 0.2, w: 1.6 }); mid(g, `{B, C}, in ${s}`, 85, y - 9, { size: 15 }); mid(g, String(x), 85, y + 11, { size: 17, c: 'blue' }); link(g, [150, y], [250, 105], { r: 4, c: 'yellow', o: a }); plate(g, `+ ${far(s, 'D')}`, 200, mix(y, 105, 0.5), { size: 16, c: 'yellow', o: a }); }); g.rect(250, 78, 136, 54, { c: 'green', fill: 0.2, w: 2 }); mid(g, '{B, C, D}, in D', 318, 93, { size: 15 }); mid(g, String(Math.min(B + far('B', 'D'), C + far('C', 'D'))), 318, 116, { size: 18, c: 'green', o: b }); say(g, `the smaller of ${B + far('B', 'D')} and ${C + far('C', 'D')}`, { o: b }); return; }
  if (k === 5) { const L = [['B', 'C', 'D'], ['BC', 'BD', 'CD'], ['BCD']], best = (S, e) => (S.length === 1 ? far('A', e) : Math.min(...[...S].filter((x) => x !== e).map((x) => best(S.replace(e, ''), x) + far(x, e)))), all = L.flatMap((row, i) => row.flatMap((S, j) => [...S].map((e, m) => [S, e, i, j, m]))), n = done(t, all.length); all.forEach(([S, e, i, j, m], q) => { const w = 42, x = [70, 40, 130][i] + j * [110, 118, 0][i] + m * w, y = 40 + i * 72; if (!m) mid(g, `{${[...S].join(', ')}}`, x + (S.length * w) / 2 - 2, y - 13, { size: 14, c: 'soft' }); g.rect(x, y, w - 4, 34, { c: q < n ? 'green' : 'soft', fill: q < n ? 0.25 : 0.05, w: 1.4 }); mid(g, q < n ? `${e} ${best(S, e)}` : e, x + w / 2 - 2, y + 17, { size: 15, c: q < n ? 'ink' : 'soft' }); }); say(g, n === all.length ? `with the way home: ${Math.min(...['B', 'C', 'D'].map((e) => best('BCD', e) + far(e, 'A')))}` : 'one town more in each row'); return; }
  const n = k === 6 ? 14 : v.n, A = fact(n), B = n * 2 ** n, w = (x) => Math.log10(x) * 14 * (k === 6 ? fade(t, 0.05, 0.9) : t); bar(g, `all orders: ${A < 1e15 ? comma(A) : `about 10 to the power ${Math.floor(Math.log10(A))}`}`, 90, w(A), '', { c: 'red', t: 34 }); bar(g, `cells: ${comma(B)}`, 180, w(B), '', { c: 'green', t: 34 }); say(g, B > A ? 'here the table doesn’t pay yet' : `${n} towns`);
});

// ---------- Windows
const ROW = [3, 5, 2, 4, 1, 1, 6, 2], W8 = 45, X8 = (i) => 20 + i * W8;
const run = (A, S) => { let l = 0, x = 0; return A.map((a, i) => { x += a; while (x > S) x -= A[l++]; return [l, i, x]; }); };
const frame = (g, l, r, y, c = 'yellow') => { if (r >= l) g.rect(X8(l) - 3, y - 5, (r - l + 1) * W8 + 3, 50, { c, fill: 0.12, w: 3 }); };
const WAIT = [7, 4, 6, 2, 5, 3, 8, 9];
const windows = lesson('A window that never goes back', [
  'Find the longest stretch of neighbours with a sum of at most 10. Trying every start with every end takes about n²/2 steps.',
  'Instead, move the right end on by one, again and again. As long as the sum is at most 10, all is well.',
  'With the 4 the sum is 14. Too large. So move the left end on until it fits again.',
  'Must the left end ever go back? No. All numbers are positive. If a stretch is too large now, it is still too large when it gets longer.',
  'So both ends only move on, at most n times each. That is 2n moves in all, though it looks like a loop in a loop.',
  'It counts, too. If the window from place 3 to 6 fits, so does every shorter one with the same right end. Its length is the number of stretches that end here.',
  'With negative numbers the reason is gone. 8 + 4 is above 10, so the 8 is dropped for good. But 8 + 4 − 5 would have fitted.',
  'What is the smallest in a window of 4? Keep a waiting list. A new number throws out all larger ones before it: they can never be the smallest again.',
  'Choose the limit, and watch both ends.',
], [slide('S', 'limit', 6, 24, 10), slide('i', 'right end', 1, 8, 8)], (g, at, v) => {
  const k = now(at, 9), t = at(k), Y = 90;
  if (k === 6) { const A = [8, 4, -5, 2], n = done(t, 3), X = (i) => 90 + i * 56; cells(g, A, 90, Y, 56, 44, (i) => ({ c: n === 1 && i < 2 ? 'red' : n > 1 && i === 0 ? 'red' : n > 1 && i < 3 ? 'yellow' : 'soft', fill: 0.25, size: 19 })); if (n >= 1) brace(g, X(0), X(1) + 50, Y - 8, '12: too large', { c: 'red', up: true }); if (n === 3) brace(g, X(0), X(2) + 50, Y + 54, '8 + 4 − 5 = 7: fits', { c: 'green' }); say(g, n < 2 ? 'the 8 is dropped' : 'the window has missed it', { c: 'red', o: n ? 1 : 0.01 }); return; }
  if (k === 7) { const n = Math.min(8, 1 + done(t, 7)), Q = []; WAIT.slice(0, n).forEach((x, i) => { while (Q.length && WAIT[Q.at(-1)] > x) Q.pop(); Q.push(i); if (Q[0] <= i - 4) Q.shift(); }); cells(g, WAIT, 20, 50, W8, 40, (i) => ({ c: i === n - 1 ? 'yellow' : i < n && i > n - 5 ? 'blue' : 'soft', fill: i < n && i > n - 5 ? 0.35 : 0.04 })); words(g, 'waiting list:', 20, 130, { size: 15, c: 'soft' }); Q.forEach((i, j) => { g.rect(X8(i), 150, W8 - 3, 40, { c: j ? 'pink' : 'green', fill: 0.4, w: 2 }); mid(g, String(WAIT[i]), X8(i) + 21, 170, { size: 17 }); }); say(g, `smallest of the last ${Math.min(4, n)}: ${WAIT[Q[0]]}`, { c: 'green' }); return; }
  const S = k === 8 ? v.S : 10, R = run(ROW, S), draw = (l, r) => { cells(g, ROW, 20, Y, W8, 40, (i) => ({ c: i >= l && i <= r ? 'blue' : 'soft', fill: i >= l && i <= r ? 0.35 : 0.06 })); frame(g, l, r, Y); return total(ROW.slice(l, r + 1)); };
  if (k === 0) { const a = Math.floor(t * 7.99), b = Math.min(7, a + Math.floor((t * 24) % 4)); const x = draw(a, b); say(g, `sum ${x}${x > 10 ? ': too large' : ''}`, { c: x > 10 ? 'red' : 'yellow' }); return; }
  if (k === 1) { const x = draw(0, done(t, 2)); finger(g, X8(done(t, 2)) + 21, Y + 48, 'right end'); say(g, `sum ${x}`); return; }
  if (k === 2) { const n = done(t, 2), l = n < 2 ? 0 : 1, x = draw(n === 0 ? 0 : t > 0.75 ? 2 : l, n ? 3 : 2); finger(g, X8(3) + 21, Y + 48, 'right'); finger(g, X8(t > 0.75 ? 2 : n < 2 ? 0 : 1) + 21, Y + 48, 'left', 'pink'); say(g, `sum ${x}${x > 10 ? ': too large' : ''}`, { c: x > 10 ? 'red' : 'yellow' }); return; }
  if (k === 3) { const e = 3 + done(t, 4); cells(g, ROW, 20, Y, W8, 40, (i) => ({ c: i <= e ? 'red' : 'soft', fill: i <= e ? 0.3 : 0.06 })); frame(g, 0, e, Y, 'red'); finger(g, X8(0) + 21, Y + 48, 'left end', 'pink'); say(g, `from there: ${total(ROW.slice(0, e + 1))}, and only growing`, { c: 'red' }); return; }
  if (k === 4) { const i = done(t, 7), [l, r, x] = R[i]; draw(l, r); finger(g, X8(r) + 21, Y + 48, 'right'); if (r - l > 0) finger(g, X8(l) + 21, Y + 48, 'left', 'pink'); say(g, `sum ${x}, ${r + 1} + ${l} moves`); return; }
  if (k === 5) { const n = done(t, 4), [l, r] = R[5]; draw(l, r); upto(r - l + 1).forEach((j) => { if (j < n) g.line([[X8(l + j), 158 + j * 20], [X8(r) + 40, 158 + j * 20]], { c: 'green', w: 6 }); }); say(g, `${Math.min(n, r - l + 1)} stretches end here`, { c: 'green' }); return; }
  const e = Math.min(v.i, 1 + done(t, 7)), [l, r, x] = R[e - 1]; if (r >= l) draw(l, r); else draw(1, 0); const best = Math.max(...R.slice(0, e).map((q) => q[1] - q[0] + 1)); say(g, `sum ${x}, longest so far: ${best}`);
});

// ---------- Searching for the answer
const LOAD = [7, 2, 5, 8, 4, 3, 6], groups = (S) => { const G = [[]]; LOAD.forEach((x) => { if (total(G.at(-1)) + x > S) G.push([]); G.at(-1).push(x); }); return G; };
const showGroups = (g, S, y, u = 1) => { const G = groups(S); let x = 20, i = 0; G.forEach((p, j) => { p.forEach((v) => { if (i++ < u * LOAD.length) cells(g, [v], x, y, 40, 40, () => ({ c: ['blue', 'pink', 'green', 'yellow', 'red', 'soft', 'soft'][j], fill: 0.35 })); x += 40; }); x += 12; }); return G.length; };
const track = (g, lo, hi, y, look) => upto(hi - lo + 1).forEach((i) => { const s = lo + i, k = look(s); g.rect(20 + i * 12.8, y, 11, 26, { c: k.c, fill: k.fill ?? 0.5, w: 1, o: k.o ?? 1 }); });
const answer = lesson('Guess the answer, then check it', [
  'Cut this row into at most 3 groups of neighbours. The largest group sum should be as small as possible. There are many ways to cut.',
  'Ask an easier question. Say the limit is 12: no group may be above it. How many groups are needed? Fill each one as far as it goes.',
  'Four groups. So 12 is too small. With the limit 13 three are enough.',
  'Put every limit on a line, from the largest single number to the sum of all. Each one says yes or no. First come only noes, then only yeses.',
  'It must be so: what fits under one limit also fits under a larger one. The answer is the first yes.',
  'So look in the middle. A yes means: the answer is here or to the left. A no means: it is to the right. Half of the line is gone each time.',
  'Without this order it fails. Which amounts can be paid with coins of 5 and 7? Yes and no are mixed. A no in the middle says nothing about the left.',
  'Choose the limit yourself and find the first yes.',
], [slide('S', 'limit', 8, 35, 20)], (g, at, v) => {
  const k = now(at, 8), t = at(k), ok = (s) => groups(s).length <= 3;
  if (k === 0) { const c = [[2, 4], [1, 4], [3, 5], [2, 4]][done(t, 3)]; cells(g, LOAD, 50, 90, 43, 42, (i) => ({ c: i < c[0] ? 'blue' : i < c[1] ? 'pink' : 'green', fill: 0.35 })); say(g, `group sums ${[LOAD.slice(0, c[0]), LOAD.slice(...c), LOAD.slice(c[1])].map(total).join(', ')}`); return; }
  if (k === 1 || k === 2) { const S = k === 1 ? 12 : 13; if (k === 2) { showGroups(g, 12, 40); words(g, 'limit 12: 4 groups', 20, 98, { size: 16, c: 'red' }); } const y = k === 1 ? 80 : 140; showGroups(g, S, y, k === 1 ? t : fade(t, 0.1, 0.9)); words(g, `limit ${S}: ${groups(S).length} groups`, 20, y + 58, { size: 16, c: k === 1 ? 'red' : 'green', o: fade(t, 0.85, 0.98) }); return; }
  if (k === 6) { const pay = (x) => upto(8).some((i) => x - 5 * i >= 0 && (x - 5 * i) % 7 === 0), n = done(t, 28); track(g, 1, 28, 90, (s) => ({ c: s <= n ? (pay(s) ? 'green' : 'red') : 'soft', fill: s <= n ? 0.6 : 0.05 })); [5, 13, 18, 24].forEach((s) => mid(g, String(s), 25.5 + (s - 1) * 12.8, 132, { size: 14, c: pay(s) ? 'green' : 'red', o: s <= n ? 1 : 0 })); words(g, 'green: can be paid, red: can’t', 20, 180, { size: 15, c: 'soft' }); say(g, 'no order: halving can go wrong', { c: 'red', o: fade(t, 0.85, 0.95) }); return; }
  const lo = 8, hi = 35; if (k === 7) { showGroups(g, v.S, 50, t); track(g, lo, hi, 140, (s) => ({ c: s === v.S ? 'yellow' : ok(s) ? 'green' : 'red', fill: s === v.S ? 0.9 : 0.3 })); say(g, `${groups(v.S).length} groups: ${ok(v.S) ? 'yes' : 'no'}`, { c: ok(v.S) ? 'green' : 'red' }); return; }
  if (k === 3 || k === 4) { const n = k === 3 ? done(t, 28) : 28; track(g, lo, hi, 90, (s) => ({ c: s - lo < n ? (ok(s) ? 'green' : 'red') : 'soft', fill: s - lo < n ? 0.6 : 0.05 })); mid(g, '8', 25, 132, { size: 15, c: 'soft' }); mid(g, '35', 370, 132, { size: 15, c: 'soft' }); if (k === 4) { const x = 25.5 + 5 * 12.8; g.arrow([x, 40], [x, 86], { c: 'yellow', w: 3, upto: fade(t, 0.1, 0.5) }); words(g, 'first yes: 13', x + 12, 52, { size: 17, c: 'yellow', o: fade(t, 0.4, 0.6) }); g.arrow([x + 14, 155], [x + 14 + 160 * fade(t, 0.5, 0.95), 155], { c: 'green', w: 3 }); words(g, 'still fits', x + 60, 175, { size: 15, c: 'green', o: fade(t, 0.7, 0.95) }); } else { words(g, 'red: no', 60, 175, { size: 15, c: 'red' }); words(g, 'green: yes', 220, 175, { size: 15, c: 'green' }); } return; }
  const H = [[lo, hi]]; while (H.at(-1)[0] < H.at(-1)[1]) { const [a, b] = H.at(-1), m = (a + b) >> 1; H.push(ok(m) ? [a, m] : [m + 1, b]); } const i = done(t, H.length - 1), [a, b] = H[i], m = (a + b) >> 1; track(g, lo, hi, 90, (s) => ({ c: s === m && a < b ? 'yellow' : a === b && s === a ? 'green' : 'blue', fill: s >= a && s <= b ? 0.6 : 0.04, o: s >= a && s <= b ? 1 : 0.4 })); say(g, a === b ? `the answer is ${a}, after ${i} questions` : `between ${a} and ${b}: try ${m}`);
});

// ---------- What the limits allow
const SPEED = [['n!', (n) => (n > 30 ? 1e40 : fact(n)), 'soft'], ['2 to the n', (n) => (n > 120 ? 1e40 : 2 ** n), 'pink'], ['n²', (n) => n * n, 'yellow'], ['n log n', (n) => n * Math.max(1, Math.log2(n)), 'blue'], ['n', (n) => n, 'green']];
const digits = (x) => (x < 1 ? 0 : Math.log10(x));
const limits = lesson('The size of n is a hint', [
  'A computer does about 100 million simple steps in a second. That is a budget of 10 to the power 8. Each bar grows by one unit for each digit.',
  'With n = 10 every method fits. Even all orders of 10 things are only 3.6 million.',
  'With n = 20 all orders are hopeless. But all sets of 20 things are only a million. So tables over sets fit.',
  'With n = 40 even the sets are too many. Two halves of 20 are fine, though.',
  'With n = 5,000, pairs still fit: 25 million. With n = 100,000 they don’t. Then one needs sorting, halving, a window or a tree: about n log n.',
  'So read the limit first. If a task says n ≤ 20, someone probably had sets in mind. If it says a million, one pass or a sort.',
  'But fast is not enough. A greedy choice is quick for any n, and may be wrong. First ask which ways are right, then which of them fit.',
  'Move n, and see what stays below the dashed line.',
], [slide('e', 'n', 0, 11, 3, 1, (x) => ['5', '10', '15', '20', '30', '40', '100', '1,000', '5,000', '10⁵', '10⁶', '10⁷'][x])], (g, at, v) => {
  const k = now(at, 8), t = at(k), N = [5, 10, 15, 20, 30, 40, 100, 1000, 5000, 100000, 1e6, 1e7], u = 20, X0 = 96, chart = (n, grow = 1) => { SPEED.forEach(([s, f, c], i) => { const d = digits(f(n)), over = d > 8, y = 40 + i * 38; words(g, s, 14, y, { size: 15, c }); g.rect(X0, y - 12, Math.max(1, Math.min(13.5, d) * u * grow), 24, { c: over ? 'red' : c, fill: over ? 0.18 : 0.5, w: 1.4 }); if (d > 13.5 && grow > 0.95) mid(g, '…', 378, y, { size: 16, c: 'red' }); }); g.line([[X0 + 8 * u, 18], [X0 + 8 * u, 216]], { c: 'ink', w: 2, dash: true }); mid(g, 'one second', X0 + 8 * u, 230, { size: 14, c: 'soft' }); };
  if (k === 0) { const n = done(t, 8); upto(8).forEach((i) => g.rect(60 + i * 35, 100, 32, 40, { c: i < n ? 'green' : 'soft', fill: i < n ? 0.4 : 0.05, w: 1.4 })); mid(g, comma(10 ** n), 200, 180, { size: 24 }); say(g, `${n} ${n === 1 ? 'unit' : 'units'}`); return; }
  if (k === 5) { const L = [['n up to 10', 'all orders'], ['n up to 20', 'all sets'], ['n up to 40', 'two halves of sets'], ['n up to 5,000', 'all pairs'], ['n up to a million', 'sort, window, tree']], n = done(t, 5); L.forEach(([a, b], i) => { if (i < n) { words(g, a, 24, 44 + i * 42, { size: 17, c: 'yellow' }); words(g, b, 190, 44 + i * 42, { size: 17 }); } }); return; }
  if (k === 6) { const L = [['nearest town first', 'fast', 'wrong'], ['all orders', 'too slow', 'right'], ['table over sets', 'fast', 'right']], n = done(t, 3); words(g, 'round trip through 18 towns', 24, 34, { size: 17, c: 'soft' }); L.forEach(([a, b, c], i) => { const y = 84 + i * 50, o = i < n ? 1 : 0; words(g, a, 24, y, { size: 17 }); words(g, b, 200, y, { size: 17, c: b === 'fast' ? 'green' : 'red', o }); words(g, c, 310, y, { size: 17, c: c === 'right' ? 'green' : 'red', o }); }); say(g, 'both must be green', { c: 'green', o: n === 3 ? 1 : 0 }); return; }
  const n = k === 7 ? N[v.e] : k === 1 ? 10 : k === 2 ? 20 : k === 3 ? 40 : t < 0.5 ? 5000 : 100000; chart(n, k === 7 ? t : k === 4 ? fade(t % 0.5001, 0, 0.35) || (t === 1 ? 1 : 0) : fade(t, 0, 0.8)); say(g, `n = ${comma(n)}`);
});

// ---------- Two halves
const HL = [3, 8, 14], HR = [5, 9, 16], sumsOf = (A) => upto(8).map((m) => total(A.filter((_, i) => (m >> i) & 1))).sort((a, b) => a - b), SL = sumsOf(HL), SR = sumsOf(HR);
const partner = (T) => SL.map((x) => SR.filter((y) => x + y <= T).length);
const halves = lesson('Two halves instead of one whole', [
  'Six numbers. Which selections have a sum of at most 24? Six numbers have 64 selections, and 40 numbers have about a million million.',
  'Cut the list in two. Each half has only 8 selections. Write down their sums, sorted.',
  'Every selection of the whole is one sum from the left plus one from the right. So look for pairs that make at most 24.',
  'Take the smallest left sum, 0. On the right everything up to 24 fits. Put a finger on the last one that does.',
  'The next left sum is larger. So less room is left on the right, and the finger can only move to the left. It never has to go back.',
  'So one walk along both lists is enough. For each left sum the finger tells how many partners fit. Add these up.',
  'For 40 numbers that means two lists of about a million. Making and sorting them is quick. But their memory is needed all at once.',
  'Choose the limit, and watch how many partners each left sum has.',
], [slide('T', 'limit', 0, 55, 24)], (g, at, v) => {
  const k = now(at, 8), t = at(k), T = k === 7 ? v.T : 24, P = partner(T);
  if (k === 0) { const m = done(t, 12) * 5 % 64, A = [...HL, ...HR]; cells(g, A, 50, 80, 50, 46, (i) => ({ c: (m >> i) & 1 ? 'yellow' : 'soft', fill: (m >> i) & 1 ? 0.5 : 0.06, size: 19 })); const x = total(A.filter((_, i) => (m >> i) & 1)); say(g, `sum ${x}: ${x <= 24 ? 'fits' : 'too large'}`, { c: x <= 24 ? 'green' : 'red' }); return; }
  if (k === 6) { const a = fade(t, 0.05, 0.5), b = fade(t, 0.5, 0.95); bar(g, 'all selections: about a million million', 80, 340 * a, '', { c: 'red', t: 34 }); g.rect(24, 160, Math.max(1, 6 * b), 34, { c: 'green', fill: 0.7, w: 1.4 }); words(g, 'two lists: about 2 million sums', 44, 177, { size: 15, c: 'green', o: b }); say(g, 'drawn to scale it would be far thinner', { size: 15, o: b }); return; }
  const go = k === 1 ? fade(t, 0.1, 0.9) : 1, n = k === 3 ? 0 : k === 4 ? done(t, 3) : k === 5 ? done(t, 7) : 7; words(g, `left: ${HL.join(', ')}`, 20, 30, { size: 15, c: 'blue' }); words(g, `right: ${HR.join(', ')}`, 20, 160, { size: 15, c: 'pink' });
  cells(g, SL, 20, 46, 45, 36, (i) => ({ c: k >= 3 && i === n && k < 7 ? 'yellow' : 'blue', fill: k >= 3 && i === n && k < 7 ? 0.5 : 0.25, o: i < go * 8 ? 1 : 0 })); const f = k >= 3 && k < 7 ? P[n] : 0; cells(g, SR, 20, 176, 45, 36, (i) => ({ c: i < f ? 'green' : 'pink', fill: i < f ? 0.45 : 0.15, o: i < go * 8 ? 1 : 0 }));
  if (k === 2) { const L = [[1, 5], [3, 3], [5, 2]], i = Math.min(2, Math.floor(t * 3)), [a, b] = L[i]; link(g, [X8(a) + 21, 84], [X8(b) + 21, 174], { r: 3, c: 'yellow', w: 3 }); say(g, `${SL[a]} + ${SR[b]} = ${SL[a] + SR[b]}`, { c: SL[a] + SR[b] <= 24 ? 'green' : 'red' }); return; }
  if (k >= 3) { SL.forEach((_, i) => { if (k === 7 ? i < done(t, 8) : i <= n) mid(g, String(P[i]), X8(i) + 21, 100, { size: 16, c: 'green', o: k === 3 ? fade(t, 0.6, 0.9) : 1 }); }); if (k < 7 && f) finger(g, X8(k === 3 ? Math.round(fade(t, 0.1, 0.6) * (f - 1)) : f - 1) + 21, 214, '', 'yellow'); mid(g, 'partners', 360, 122, { size: 14, c: 'green' }); } say(g, k === 1 ? '8 sums and 8 sums' : k === 7 ? `limit ${T}: ${total(P)} selections` : k === 5 ? `so far ${total(P.slice(0, n + 1))} selections` : `${SL[n]} + ${f ? SR[f - 1] : 0} is at most 24`, { size: 15 });
});

export default { 43.1: pruning, 43.2: bits, 43.3: setTable, 43.4: windows, 43.5: answer, 43.12: limits, 43.13: halves };
