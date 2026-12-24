// Chapter 27: separators.
import { blob, box, comma, during, lesson, mid, mix, net, now, same, say, slide, step, tint, total, upto, wire } from './b-lib.js';

// ---------- 27.1 Fat band
const LV = [1, 4, 7, 12, 14, 34, 13, 11, 8, 6, 4], LN = total(LV), LX = (i) => 34 + i * 33;
const C0 = [170, 134], ring1 = upto(6).map((i) => [C0[0] + 52 * Math.sin((i * 60 + 15) * Math.PI / 180), C0[1] - 52 * Math.cos((i * 60 + 15) * Math.PI / 180)]), ring2 = upto(12).map((i) => [C0[0] + 100 * Math.sin((i * Math.PI) / 6), C0[1] - 100 * Math.cos((i * Math.PI) / 6)]);
const wheel = (g, w, { o = 1, show = 1, tree = 1 } = {}) => {
  const a = 0, b = w, pa = Math.floor(a / 2), pb = Math.floor(b / 2) % 6, onRing = (r, i) => (r === 2 ? i === a || i === b : i === pa || i === pb), inn = (r, i) => (r === 2 ? i > a && i < b : i > pa && i < pb); const col = (r, i) => (!show ? 'blue' : onRing(r, i) ? 'red' : inn(r, i) ? 'yellow' : 'blue');
  upto(12).forEach((i) => { wire(g, ring2[i], ring2[(i + 1) % 12], { r: 9, c: 'soft', w: 1.2, o: o * 0.7 }); [Math.floor(i / 2), i % 2 ? (Math.floor(i / 2) + 1) % 6 : Math.floor(i / 2)].forEach((p, j) => { const t = j === 0, hot = show && t && (i === a || i === b); wire(g, ring1[p], ring2[i], { r: 9, c: hot ? 'red' : t && tree ? 'green' : 'soft', w: hot ? 4 : t && tree ? 2.5 : 1.2, o: o * (t && tree ? 1 : 0.7) }); }); });
  upto(6).forEach((i) => { wire(g, ring1[i], ring1[(i + 1) % 6], { r: 9, c: 'soft', w: 1.2, o: o * 0.7 }); const hot = show && (i === pa || i === pb); wire(g, C0, ring1[i], { r: 9, c: hot ? 'red' : tree ? 'green' : 'soft', w: hot ? 4 : tree ? 2.5 : 1.2, o }); });
  if (show && w > 1) g.line(upto(31).map((s) => { const an = ((w * s) / 30) * (Math.PI / 6), R = 100 + 20 * Math.min(1, 4 * Math.sin((Math.PI * s) / 30)); return [C0[0] + R * Math.sin(an), C0[1] - R * Math.cos(an)]; }), { c: 'red', w: 4, o: o * show }); else if (show) wire(g, ring2[0], ring2[1], { r: 9, c: 'red', w: 4, o });
  g.dot(C0, { r: 8, c: show ? 'red' : 'blue', o }); ring1.forEach((p, i) => g.dot(p, { r: 7, c: col(1, i), o })); ring2.forEach((p, i) => g.dot(p, { r: 7, c: col(2, i), o }));
  const inside = upto(12).filter((i) => inn(2, i)).length + upto(6).filter((i) => inn(1, i)).length, ringN = pa === pb ? 3 : 5; return { inside, ringN: pa === pb ? 3 : ringN, out: 19 - inside - (pa === pb ? 3 : 5) };
};
const fat = lesson('A wall when the middle is fat', [
  'Each bar is one level of a search: all crossings with the same number of steps from the start. The middle level would be a fair wall, but it is fat.',
  'Walk to the left until a bar is low, and to the right as well. Low means at most $\\sqrt n$. You never have to go more than $\\sqrt n$ bars.',
  ['Take both low levels away. Three parts are left: before, between and after. If the middle band is not too big, we are done.', 3],
  'If it is, the band must be cut too. But it is only a few levels deep. So a search tree in it, shown green, has short branches.',
  'Take an edge that isn’t in the tree. With two short branches it closes a ring. On a flat map nothing jumps over a ring: inside and outside are apart.',
  ['Too much inside? Then shrink the ring, one triangle at a time. If it ever splits in two, keep the fuller part. It always comes to a fair ring.', 3.4],
  'Move the edge around the outside, and look for two fair sides. The ring always has at most 5 crossings here.',
], [slide('w', 'edge', 1, 11, 6)], (g, at, v) => {
  const k = now(at, 7), t = at(k), root = Math.sqrt(LN);
  if (k < 3) { const L = k === 0 ? 5 : k === 1 ? 5 - 3 * during(t, 0, 0.5) : 2, R = k === 0 ? 5 : k === 1 ? 5 + 3 * during(t, 0.5, 1) : 8, S = k === 2 ? t : 0; LV.forEach((n, i) => { const low = (i === 2 || i === 8) && k > 0 && (i === 2 ? L <= 2.01 : R >= 7.99), c = low ? 'red' : k === 2 ? (i < 2 ? 'blue' : i > 8 ? 'green' : 'yellow') : i === 5 ? 'yellow' : 'blue', h = n * 5.4 * (k === 0 ? step(t, i, 11) : 1); g.rect(LX(i) - 12, 230 - h, 24, h, { c, fill: low && S ? 0.7 * (1 - S) + 0.1 : 0.7, w: low ? 2 : 0 }); mid(g, String(n), LX(i), 242, { size: 13, c, o: k === 0 ? step(t, i, 11) : 1 }); }); g.line([[20, 230 - root * 5.4], [380, 230 - root * 5.4]], { c: 'ink', dash: true, w: 1.5, o: k === 0 ? t : 1 }); mid(g, `√${LN} ≈ ${root.toFixed(1)}`, 60, 230 - root * 5.4 - 14, { o: k === 0 ? t : 1 }); if (k === 1) { [L, R].forEach((x) => g.arrow([LX(x), 280], [LX(x), 254], { c: 'red', w: 3 })); } if (k === 2) { mid(g, '5', LX(0.5), 270, { size: 18, c: 'blue', o: t }); mid(g, `${total(LV.slice(3, 8))} between`, LX(5), 270, { size: 18, c: 'yellow', o: t }); mid(g, '10', LX(9.5), 270, { size: 18, c: 'green', o: t }); } return; }
  const w = k === 4 ? 10 : k === 5 ? 10 - Math.min(4, Math.floor(t * 4.99)) : k === 6 ? v.w : 10, s = wheel(g, w, { show: k === 3 ? 0 : k === 4 ? (t > 0.15 ? 1 : 0) : 1, o: k === 3 ? Math.min(1, 0.3 + t) : 1 }); if (k > 3) { mid(g, `ring ${s.ringN}`, 340, 80, { size: 16, c: 'red', o: t }); mid(g, `inside ${s.inside}`, 340, 110, { size: 16, c: 'yellow', o: t }); mid(g, `outside ${s.out}`, 340, 140, { size: 16, c: 'blue', o: t }); const ok = 3 * Math.max(s.inside, s.out) <= 38; mid(g, ok ? 'fair' : 'not fair', 340, 180, { size: 17, bold: true, c: ok ? 'green' : 'red', o: t }); } else { mid(g, 'every branch', 335, 100, { c: 'green', o: t }); mid(g, 'has 2 steps', 335, 120, { c: 'green', o: t }); }
});

// ---------- 27.2 Costs
const HALF = [1, 2, 4, 8, 16], bars = (g, vals, t, { c = 'yellow', top = 16, y = 235, label = (x) => String(x) } = {}) => vals.forEach((n, i) => { const h = Math.max(2, (n / top) * 150) * step(t, i, vals.length); g.rect(238 + i * 30, y - h, 22, h, { c, fill: 0.7, w: 0 }); mid(g, label(n), 249 + i * 30, y - h - 11, { size: 12, c, o: step(t, i, vals.length) }); });
const plot = (g, depth, frac = 1) => { const S = 168, x0 = 24, y0 = 60; g.rect(x0, y0, S, S, { c: 'soft', w: 2, fill: 0.08 }); upto(Math.ceil(depth)).forEach((d) => { const f = Math.min(1, depth - d) * frac, m = 2 ** d, s = S / m; upto(m).forEach((i) => upto(m).forEach((j) => { const cx = x0 + (i + 0.5) * s, cy = y0 + (j + 0.5) * s, h = (s / 2) * f; g.line([[cx - h, cy], [cx + h, cy]], { c: 'red', w: Math.max(1, 5 - d) }); g.line([[cx, cy - h], [cx, cy + h]], { c: 'red', w: Math.max(1, 5 - d) }); })); }); };
const costs = lesson('Short walls add up', [
  'Cut a field into four with a cross. The wall is short: about $\\sqrt n$ for a field of $n$ squares. Then cut the four parts, and so on.',
  ['How much wall is that in all? One round later there are 4 times as many crosses, each half as long. So every round costs twice as much as the last.', 4],
  'So the first long wall hardly matters. The many short ones at the end do, and the total grows like $n$ itself.',
  'Stop earlier, at parts of size $r$, and you save most of it. All walls together then have length about $n / \\sqrt r$.',
  'What if a wall of length $w$ costs $w^2$? Half as long means a quarter of the cost, and there are 4 times as many. All rounds cost the same.',
  'And with $w^3$ each round costs half as much as the last. Now the very first wall is the expensive one: $n^{3/2}$.',
  'Move the power, and see which end wins. This one comparison settles almost every method that cuts and goes on.',
], [slide('p', 'power', 1, 3, 2, 0.5)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k < 4) plot(g, k === 0 ? 1 + during(t, 0.5, 1) : k === 1 ? 2 + 2 * t : k === 3 ? 4 - 2 * t : 4, k === 0 ? during(t, 0, 0.4) || 0.01 : 1); else plot(g, 4);
  if (k === 0) { mid(g, '1 cross', 300, 110, { size: 16, c: 'red', o: during(t, 0, 0.4) }); mid(g, 'then 4', 300, 140, { size: 16, c: 'red', o: during(t, 0.5, 1) }); return; }
  if (k < 4) { bars(g, k === 3 ? HALF.slice(0, 5 - Math.round(2 * t)) : HALF, k === 1 ? t : 1, {}); mid(g, 'wall in each round', 310, 254, { c: 'soft', size: 13 }); if (k === 2) { mid(g, '1 + 2 + 4 + 8 = 15', 290, 40, { size: 15, c: 'soft', o: t }); g.circle([369, 78], 14, { c: 'green', w: 2, o: t }); say(g, 'the last round beats all others together', { o: t }); } if (k === 3) say(g, 'larger parts, far less wall', { c: 'green', o: t }); return; }
  const p = k === 4 ? 2 : k === 5 ? 3 : v.p, vals = upto(5).map((i) => 4 ** i / 2 ** (p * i)), top = Math.max(...vals); bars(g, vals, t, { top, c: p < 2 ? 'yellow' : p > 2 ? 'pink' : 'green', label: (x) => (x >= 10 ? String(Math.round(x)) : String(Math.round(x * 100) / 100)) }); mid(g, 'cost of each round', 310, 254, { c: 'soft', size: 13 }); say(g, p < 2 ? 'the end wins: like n' : p === 2 ? 'a tie: n times the number of rounds' : 'the start wins: like the first wall', { c: p < 2 ? 'yellow' : p > 2 ? 'pink' : 'green', o: t });
});

// ---------- 27.3 Borders
const GX = (c) => 40 + c * 46, GY = (r) => 40 + r * 46, rough = (a, b) => 1 + ((a[0] * 7 + a[1] * 5 + b[0] * 3 + b[1] * 11 + (a[0] * b[1]) % 5) % 4);
const cells = upto(5).flatMap((r) => upto(8).map((c) => [c, r])), grid = cells.flatMap((a) => [[a[0] + 1, a[1]], [a[0], a[1] + 1]].filter(([c, r]) => c < 8 && r < 5).map((b) => [a, b, rough(a, b)])), nm = (p) => p.join();
const reach = (s, ok) => { const d = { [nm(s)]: 0 }, up = {}, done = new Set(); for (;;) { const x = Object.keys(d).filter((y) => !done.has(y)).sort((a, b) => d[a] - d[b])[0]; if (x === undefined) break; done.add(x); for (const [a, b, w] of grid) for (const [p, q] of [[a, b], [b, a]]) if (nm(p) === x && ok(q) && !(d[nm(q)] <= d[x] + w)) { d[nm(q)] = d[x] + w; up[nm(q)] = x; } } return { d, up }; };
const border = lesson('Only the border matters', [
  'A long trip from s to t. The red column cuts the map in two. So every trip has to pass one of these five crossings.',
  'On the left side only: how long does it take from s to each of the five? Thick roads are slow.',
  'On the right side only: how long from each of the five to t?',
  'Add the two numbers in each row. The smallest sum is the answer here. The two halves never had to know about each other.',
  'Another t? The left side stays as it is. Its five numbers say everything the right side will ever need.',
  'Large maps are cut into many provinces. For each, store the times between its border crossings only. A long trip then runs on a tiny map of borders.',
  'Move s and t up and down, and see which border crossing wins. (A trip may also run along the border: then it uses it twice.)',
], [slide('s', 's', 0, 4, 1), slide('t', 't', 0, 4, 3)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 5) { upto(3).forEach((i) => upto(3).forEach((j) => { const x = 40 + i * 110, y = 24 + j * 78, o = step(t, i * 3 + j, 9); g.rect(x, y, 104, 72, { c: 'soft', w: 1.5, fill: 0.08, o }); if (i < 2) [22, 50].forEach((d) => g.dot([x + 107, y + d], { r: 6, c: 'red', o })); if (j < 2) [30, 74].forEach((d) => g.dot([x + d, y + 75], { r: 6, c: 'red', o })); if (i === 1 && j === 1) { const P = [[x - 3, y + 22], [x - 3, y + 50], [x + 107, y + 22], [x + 107, y + 50], [x + 30, y - 3], [x + 74, y - 3], [x + 30, y + 75], [x + 74, y + 75]]; P.forEach((p, a) => P.forEach((q, b) => { if (b > a) g.line([p, q], { c: 'yellow', w: 1.2, o: during(t, 0.7, 1) }); })); } })); say(g, 'yellow: times between border crossings', { o: during(t, 0.7, 1) }); return; }
  const s = [0, k === 6 ? v.s : 1], e = [7, k === 6 ? v.t : k === 4 ? (t < 0.5 ? 3 : 0) : 3], W = 3, L = reach(s, (p) => p[0] <= W), R = reach(e, (p) => p[0] >= W), sums = upto(5).map((r) => L.d[nm([W, r])] + R.d[nm([W, r])]), best = sums.indexOf(Math.min(...sums)), way = (u, x) => (u[x] ? [x, ...way(u, u[x])] : [x]), hot = k === 3 || k === 4 || k === 6 ? [way(L.up, nm([W, best])), way(R.up, nm([W, best]))] : [], lit = (a, b) => hot.some((w) => w.some((x, i) => i && ((x === nm(a) && w[i - 1] === nm(b)) || (x === nm(b) && w[i - 1] === nm(a)))));
  grid.forEach(([a, b, w]) => { const y = lit(a, b); g.line([[GX(a[0]), GY(a[1])], [GX(b[0]), GY(b[1])]], { c: y ? (k === 6 ? tint('soft', 'green', t) : 'green') : 'soft', w: y ? (k === 6 ? 2 + 3 * t : 5) : w * 1.6 - 0.8, o: y ? 1 : 0.7 }); }); cells.forEach((p) => { const wall = p[0] === W, end = nm(p) === nm(s) ? 's' : nm(p) === nm(e) ? 't' : ''; if (end) g.node(end, [GX(p[0]), GY(p[1])], { r: 13, c: 'yellow', size: 14 }); else if (wall && k > 0) g.node(k === 1 ? String(L.d[nm(p)]) : k === 2 ? String(R.d[nm(p)]) : String(sums[p[1]]), [GX(p[0]), GY(p[1])], { r: 14, size: 13, c: k > 2 && p[1] === best ? 'green' : 'red', o: k === 1 || k === 2 ? 0.3 + 0.7 * step(t, p[1], 5) : 1 }); else g.dot([GX(p[0]), GY(p[1])], { r: wall ? 9 : 5, c: wall ? 'red' : k === 1 && p[0] < W ? tint('soft', 'blue', t) : k === 2 && p[0] > W ? tint('soft', 'blue', t) : 'soft' }); });
  say(g, ['every trip passes the red column', 'from s to the border', 'from the border to t', `shortest trip: ${sums[best]}`, `new t, same left side: ${sums[best]}`, '', `best through row ${best + 1}: ${sums[best]}`][k], { c: k > 2 ? 'green' : 'yellow', o: k === 6 ? 1 : t });
});

// ---------- 27.4 Guess the wall
const GW = { A: [50, 60], B: [50, 190], C: [110, 125], D: [120, 40], E: [120, 215], X: [200, 80], Y: [200, 175], P: [285, 40], Q: [285, 125], R: [285, 215], S: [355, 80], T: [355, 175] }, GE = ['AC', 'BC', 'AD', 'BE', 'DX', 'CX', 'CY', 'EY', 'XP', 'XQ', 'YQ', 'YR', 'PS', 'QS', 'QT', 'RT', 'ST'].map((e) => [...e]), left = 'ABCDE', right = 'PQRST';
const mis = (V, X) => { const free = [...V].filter((v) => !GE.some((e) => e.includes(v) && X.some((x) => e.includes(x)))); let best = []; upto(2 ** free.length).forEach((m) => { const S = free.filter((_, i) => m >> i & 1); if (S.length > best.length && !GE.some((e) => S.includes(e[0]) && S.includes(e[1]))) best = S; }); return best; }, CASES = [[], ['X'], ['Y'], ['X', 'Y']], RES = CASES.map((X) => ({ X, l: mis(left, X), r: mis(right, X) })), size = (c) => c.X.length + c.l.length + c.r.length;
const guess = lesson('Try all choices on the wall', [
  'Choose as many places as you can, with no two of them joined. Trying every set takes $2^n$ rounds, and nobody knows a fast way for all graphs.',
  'But X and Y cut this graph in two. Decide about X and Y first, whichever way.',
  'Say X is in and Y is out. Then the neighbours of X are out. And now nothing joins left and right any more.',
  'So solve both sides alone, and add. Instead of all $2^{10}$ combinations of the two sides we look at $2^5$ and $2^5$.',
  ['We don’t know the right choice for X and Y, so try all four. The best one wins, for sure.', 3.4],
  'Each side is cut again in the same way. On flat maps the walls have length $\\sqrt n$, then less and less. All in all about $2^{c \\sqrt n}$ rounds.',
  'Go through the four choices yourself. The same trick works for colourings, with 3 choices for each place on the wall.',
], [slide('c', 'choice', 0, 3, 1, 1, (i) => ['none', 'X', 'Y', 'X, Y'][i])], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 5) { const E = upto(8).map((i) => (2 / 3) ** (i / 2)); mid(g, 'length of the wall, round by round', 200, 36, { c: 'soft', o: t }); E.forEach((h, i) => g.rect(50 + i * 38, 170 - 110 * h, 28, 110 * h, { c: 'red', fill: 0.7, w: 0, o: step(t, i, 8) })); mid(g, 'each at most 0.82 of the one before', 200, 195, { o: t }); mid(g, 'added up, even without end: 5.4 times the first', 200, 220, { c: 'yellow', o: during(t, 0.6, 1) }); mid(g, 'n = 10,000: about 540 instead of 10,000', 200, 250, { c: 'green', o: during(t, 0.8, 1) }); return; }
  const i = k === 4 ? (t > 0.85 ? 0 : Math.min(3, Math.floor(t * 4.7))) : k === 6 ? v.c : 1, c = RES[i], pickd = k < 2 ? [] : k === 2 ? ['X'] : [...c.X, ...c.l, ...c.r], dead = k >= 2 ? GE.filter((e) => e.some((x) => (k === 2 ? ['X'] : c.X).includes(x))).flat().filter((x) => !['X', 'Y'].includes(x)) : [];
  net(g, GW, GE, { edge: (j, e) => ({ c: 'soft', o: k >= 2 && (e.includes('X') || e.includes('Y')) ? (k === 2 ? 1 - 0.7 * t : 0.3) : 1 }), node: (n) => ({ c: pickd.includes(n) ? (k === 3 && !'XY'.includes(n) ? tint('blue', 'green', t) : 'green') : 'XY'.includes(n) ? (k === 0 ? 'blue' : k === 1 ? tint('blue', 'red', t) : 'red') : dead.includes(n) ? (k === 2 ? tint('blue', 'soft', t) : 'soft') : 'blue' }) });
  if (k === 1) say(g, 'the wall: X and Y', { c: 'red', o: t }); if (k === 2) say(g, 'grey: out, because X is in', { o: t }); if (k > 2) say(g, `${c.X.length ? c.X.join(', ') : 'none'}: ${c.X.length} + ${c.l.length} + ${c.r.length} = ${size(c)}`, { c: 'green', o: k === 3 ? t : 1 }); if (k === 4 || k === 6) RES.forEach((x, j) => mid(g, String(size(x)), 140 + j * 40, 256, { size: 15, bold: j === i, c: j === i ? 'yellow' : 'soft', o: k === 4 ? (j <= i || t > 0.85 ? 1 : 0) : t })); if (k === 0) say(g, `${GE.length} edges, 12 places`, { o: t });
});

// ---------- 27.5 Who has small walls
const TR = { A: [60, 60], B: [60, 130], C: [60, 200], D: [130, 95], E: [200, 130], F: [270, 90], G: [340, 60], H: [340, 120], I: [270, 180], J: [340, 180], K: [330, 230], L: [150, 200] }, TE = ['AD', 'BD', 'DE', 'CL', 'LE', 'EF', 'FG', 'FH', 'EI', 'IJ', 'IK'].map((e) => [...e]);
const around = (n, R = 95, x = 200, y = 135) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * i) / n), y - R * Math.cos((2 * Math.PI * i) / n)]), CH3 = [[0, 9], [1, 5], [2, 13], [3, 10], [4, 14], [6, 11], [7, 15], [8, 12]];
const FAM = [['a tree', () => 1, 'green'], ['width 10', () => 11, 'blue'], ['a flat map', (n) => 2.83 * Math.sqrt(n), 'yellow'], ['a block in space', (n) => n ** (2 / 3), 'pink'], ['an expander', (n) => n / 20, 'red']];
const who = lesson('Who has a small wall, and who doesn’t', [
  ['In a tree one place is enough. Step towards the heavy side, again and again. Where no side has more than half, stop.', 3.4],
  'If everything is joined to everything, there is no wall. Whatever you remove, the rest still hangs together.',
  'Is it the number of roads? No. Here every place has just 3 roads, but they go everywhere. Any group has many roads out, so its wall is long.',
  'Such graphs are called expanders. Each fair wall takes a fixed share of all places, however large the graph is.',
  'The opposite: a graph put together from small bags along a tree. Weigh the bags and step towards the heavy side. The middle bag is a fair wall.',
  'It works both ways. If fair walls stay small in all parts, collect them on the way down, and you get such a tree of bags.',
  'Choose the size. The bars show how long a fair wall can have to be. Their lengths count digits.',
], [slide('e', 'n is 10 to the', 4, 9, 5)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const way = ['A', 'D', 'E'], i = Math.min(2, Math.floor(t * 3)), me = way[i], parts = []; const seen = new Set([me]); Object.keys(TR).forEach((n) => { if (seen.has(n)) return; const c = [n]; seen.add(n); for (const x of c) TE.forEach((e) => { if (e.includes(x)) { const y = e[0] === x ? e[1] : e[0]; if (!seen.has(y)) { seen.add(y); c.push(y); } } }); parts.push(c); }); const big = parts.sort((a, b) => b.length - a.length)[0]; net(g, TR, TE, { edge: (j, e) => ({ o: e.includes(me) ? 0.35 : 1 }), node: (n) => ({ c: n === me ? 'red' : big.includes(n) ? (big.length > 6 ? 'yellow' : 'green') : 'blue' }) }); const f = during(t * 3 - i, 0.6, 1), nx = TR[way[i + 1] ?? me]; g.circle([mix(TR[me][0], nx[0], f), mix(TR[me][1], nx[1], f)], 20, { c: 'red', w: 2.5 }); say(g, `largest part: ${big.length} of 12`, { c: big.length > 6 ? 'yellow' : 'green' }); return; }
  if (k === 1) { const P = around(9), out = Math.floor(t * 3.99); P.forEach((p, i) => P.forEach((q, j) => { if (j < i && j >= out) wire(g, p, q, { c: 'soft', w: 1.3 }); })); P.forEach((p, i) => g.node('', p, { r: 13, c: i < out ? 'red' : 'blue', o: i < out ? 0.3 : 1 })); say(g, `${out} removed, ${9 - out} still joined`, { o: 1 }); return; }
  if (k === 2 || k === 3) { const P = around(16, 108), S = (i) => i < 5; upto(16).map((i) => [i, (i + 1) % 16]).concat(CH3).forEach(([a, b]) => { const cut = S(a) !== S(b); g.line([P[a], P[b]], { c: cut ? tint('soft', 'yellow', k === 2 ? t : 1) : 'soft', w: cut ? 3 : 1.5 }); }); const wall = k === 3 ? [5, 9, 10, 13, 14, 15] : []; P.forEach((p, i) => g.dot(p, { r: 9, c: wall.includes(i) ? tint('blue', 'red', t) : S(i) ? 'green' : 'blue' })); say(g, k === 2 ? '5 places, 7 roads out' : 'to cut 5 off takes 6 places', { c: k === 2 ? 'yellow' : 'red', o: t }); return; }
  if (k === 4 || k === 5) { const B = [[60, 80], [60, 190], [140, 135], [220, 135], [300, 80], [300, 190], [370, 190]], T = [[0, 2], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6]], N = [3, 4, 5, 4, 6, 4, 2]; T.forEach(([a, b]) => wire(g, B[a], B[b], { r: 20, c: 'soft', w: 2, o: k === 5 ? t : 1 })); const i = k === 4 ? [0, 2, 3][Math.min(2, Math.floor(t * 3))] : -1; B.forEach((p, j) => { const o = k === 5 ? step(t, [2, 4, 1, 0, 3, 3.5, 5][j], 6) : 1; g.circle(p, 19, { c: j === i ? 'red' : j === 3 && k === 5 ? 'red' : 'blue', w: 2, fill: 0.25, o }); mid(g, String(N[j]), p[0], p[1], { size: 15, o }); }); say(g, k === 4 ? (i === 3 ? 'at most 12 of 28 on each side' : 'numbers: places new in each bag') : 'walls first, then the walls of the parts', { c: i === 3 ? 'green' : 'yellow', o: 1 }); return; }
  const n = 10 ** v.e; FAM.forEach(([s, f, c], i) => { const x = f(n), y = 44 + i * 46; mid(g, `${s}: ${x < 1e7 ? comma(Math.max(1, x)) : `${comma(x / 1e6)} million`}`, 200, y, { c, size: 15 }); g.rect(40, y + 11, Math.max(3, (320 * Math.log10(Math.max(1.05, x))) / 9) * t, 12, { c, fill: 0.7, w: 0 }); }); say(g, `${comma(n)} places`, { o: t });
});

// ---------- 27.6 Fill
const FW = { A: [60, 60], B: [60, 180], C: [130, 120], W: [200, 60], X: [200, 180], P: [270, 120], Q: [340, 60], R: [340, 180] }, FE = ['AC', 'BC', 'AW', 'BX', 'CW', 'CX', 'WP', 'XP', 'WQ', 'XR', 'PQ', 'PR'].map((e) => [...e]);
const run = (o, k) => { let E = FE.map((e) => [...e]), made = []; o.slice(0, k).forEach((v) => { const N = [...new Set(E.filter((e) => e.includes(v)).flat())].filter((x) => x !== v && !o.slice(0, o.indexOf(v)).includes(x)); N.forEach((a, i) => N.slice(i + 1).forEach((b) => { if (!E.some((e) => same(e, a, b))) { E.push([a, b]); made.push([a, b]); } })); }); return { E, made }; }, GOOD = [...'ABCQRPWX'], POOR = [...'WXCPABQR'];
const fill = lesson('Leave the wall for last', [
  'Eight unknown numbers, and an equation for each. An edge means that two unknowns occur in the same equation.',
  'Solve one equation for A, and put it into the others. Now all neighbours of A occur together. In the picture: join them, and take A away. Here C and W already are joined.',
  'New edges are new numbers to store and to compute with. So the order matters. What if we start with W, the one in the middle?',
  ['Then left and right get tied together at once, and new red edges come up everywhere.', 3.4],
  ['Now leave W and X for last. While they are there, no new edge can join left and right: every path between them runs through the wall.', 4],
  'Do the same inside each half: its own wall last. For a flat map with $n$ places only about $n \\log n$ new numbers arise.',
  'Go through both orders step by step, and count the red edges.',
], [slide('o', 'wall', 0, 1, 1, 1, (x) => (x ? 'last' : 'first')), slide('n', 'steps', 0, 8, 4)], (g, at, v) => {
  const k = now(at, 7), t = at(k), o = k === 6 ? (v.o ? GOOD : POOR) : k === 2 || k === 3 ? POOR : GOOD, n = k === 0 ? 0 : k === 1 ? (t > 0.5 ? 1 : 0) : k === 2 ? (t > 0.6 ? 1 : 0) : k === 3 ? 1 + Math.min(4, Math.floor(t * 4.99)) : k === 4 ? Math.min(8, Math.floor(t * 8.99)) : k === 5 ? 8 : Math.round(v.n * t), { E, made } = run(o, n), gone = o.slice(0, n);
  if (k === 5) { const S = 150, q = (x, y, s, d) => { if (d === 0) return; g.rect(x + s / 2 - 2, y, 4, s, { c: d === 3 ? 'red' : d === 2 ? 'yellow' : 'green', fill: 0.8, w: 0, o: step(t, 3 - d, 3) }); const h = s / 2; [[x, y], [x + h, y]].forEach(([a, b]) => { g.rect(a, b + s / 2 - 2, h - 2, 4, { c: d === 3 ? 'red' : d === 2 ? 'yellow' : 'green', fill: 0.8, w: 0, o: step(t, 3 - d, 3) }); [[a, b], [a, b + h]].forEach(([c, e]) => q(c, e, h, d - 1)); }); }; g.rect(125, 40, S, S, { c: 'soft', w: 2, fill: 0.1 }); q(125, 40, S, 3); mid(g, 'green first, then yellow, red last', 200, 225, { size: 15, o: t }); say(g, 'nested dissection', { o: t }); return; }
  E.forEach((e) => { const isNew = made.some((m) => same(m, ...e)), dead = e.some((x) => gone.includes(x)); wire(g, FW[e[0]], FW[e[1]], { c: isNew ? 'red' : 'soft', w: isNew ? 3.5 : 2, o: dead ? 0.15 : 1 }); }); Object.entries(FW).forEach(([x, p]) => g.node(x, p, { r: 14, size: 13, c: k === 1 && x === 'A' ? tint('blue', 'yellow', t) : 'WX'.includes(x) && k > 1 ? 'red' : 'blue', o: gone.includes(x) ? 0.2 : k === 0 ? step(t, Object.keys(FW).indexOf(x), 8) : 1 }));
  if (k) say(g, `${gone.length ? `gone: ${gone.join(', ')}.` : 'nothing gone.'} New edges: ${made.length}`, { c: made.length > 2 ? 'red' : 'yellow' });
});

void blob; void box; void mix;
export default { 27.1: fat, 27.2: costs, 27.3: border, 27.4: guess, 27.5: who, 27.6: fill };
