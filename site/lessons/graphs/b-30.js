// Chapter 30: perfect graphs.
import { blob, box, during, lesson, mid, net, now, say, slide, step, tint, upto, wire } from './b-lib.js';

const HUE = ['blue', 'yellow', 'green', 'pink', 'red'], split = (s) => s.split(' ').map((e) => [...e]), round = (n, [x, y], R) => upto(n).map((i) => [x + R * Math.sin((2 * Math.PI * i) / n), y - R * Math.cos((2 * Math.PI * i) / n)]);
const CH = { a: [60, 60], b: [150, 170], c: [260, 170], d: [170, 60], e: [280, 60], f: [360, 120] }, CE = split('ab ad bd be de bc ce cf ef'), knows = (v) => CE.filter((e) => e.includes(v)).map((e) => (e[0] === v ? e[1] : e[0])), PEEL = [...'fcedba'], back = [...PEEL].reverse(), COL = (() => { const c = {}; back.forEach((v) => { const no = knows(v).map((x) => c[x]); let i = 0; while (no.includes(i)) i++; c[v] = i; }); return c; })();

// ---------- 30.1 Holes
const both = (g, n, [x, y], R, anti, o = 1) => { const P = round(n, [x, y], R), r = n > 11 ? 7 : 10; P.forEach((p, i) => upto(i).forEach((j) => { const near = i - j === 1 || i - j === n - 1; if (near !== anti) wire(g, p, P[j], { r, c: 'soft', w: anti ? 1.2 : 2.5, o }); })); const half = Math.floor(n / 2); P.forEach((p, i) => { const c = anti ? Math.floor(i / 2) : n % 2 && i === n - 1 ? 2 : i % 2, odd = n % 2 && i === n - 1; g.dot(p, { r, c: anti ? (odd ? 'red' : ['blue', 'yellow', 'green', 'pink', 'ink', 'soft'][c]) : odd ? 'red' : HUE[c], o }); }); return { clique: anti ? half : 2, colours: anti ? Math.ceil(n / 2) : 2 + (n % 2) }; };
const holes = lesson('When the clique tells the truth', [
  'A group that is all joined to each other needs a colour for each member. Here the largest has three, and three colours are enough for everybody.',
  'But a ring of five needs three colours too, and nowhere are three joined to each other. The largest group doesn’t tell the truth.',
  'Such a ring can hide. Put a triangle beside it. Now the whole has a group of three and needs three colours. It looks fine, but a part of it isn’t.',
  'So we ask it of every part: whichever vertices you keep, largest group and colours agree. Then the graph is called perfect.',
  'There is a second kind of trouble: join two exactly if they are not neighbours on the ring. Here a colour serves only two, side by side. Seven need four colours.',
  'And the largest group has three: every second one on the ring. Rings with 5, 7, 9 ... and these counterparts are the only trouble there is. The proof has 178 pages.',
  'Change the length. Red marks the one that doesn’t fit.',
], [slide('n', 'length', 4, 13, 7)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { net(g, CH, CE, { node: (n) => ({ c: tint('soft', HUE[COL[n]], step(t, back.indexOf(n), 6)) }) }); say(g, 'largest group 3, colours 3', { c: 'green', o: during(t, 0.7, 1) }); return; }
  if (k === 1) { const P = round(5, [200, 135], 95); P.forEach((p, i) => wire(g, p, P[(i + 1) % 5], { r: 16, c: 'soft', w: 3 })); P.forEach((p, i) => g.node('', p, { r: 16, c: tint('soft', HUE[[0, 1, 0, 1, 4][i]], step(t, i, 5)) })); say(g, 'largest group 2, colours 3', { c: 'red', o: during(t, 0.7, 1) }); return; }
  if (k === 2 || k === 3) { const P = round(5, [120, 130], 75), T = round(3, [310, 140], 55), s = k === 3 ? t : 0; P.forEach((p, i) => wire(g, p, P[(i + 1) % 5], { r: 14, c: 'soft', w: 2.5 })); T.forEach((p, i) => wire(g, p, T[(i + 1) % 3], { r: 14, c: 'soft', w: 2.5, o: k === 2 ? t : 1 - 0.8 * s })); P.forEach((p, i) => g.node('', p, { r: 14, c: HUE[[0, 1, 0, 1, 2][i]] })); T.forEach((p, i) => g.node('', p, { r: 14, c: HUE[i], o: k === 2 ? t : 1 - 0.8 * s })); if (k === 3) blob(g, P, { c: 'red', o: s }); say(g, k === 2 ? 'whole: group 3, colours 3' : 'this part: group 2, colours 3', { c: k === 2 ? 'yellow' : 'red', o: t }); return; }
  if (k === 4 || k === 5) { const P = round(7, [200, 135], 100); P.forEach((p, i) => upto(i).forEach((j) => { if (i - j !== 1 && i - j !== 6) { const hot = k === 5 && [0, 2, 4].includes(i) && [0, 2, 4].includes(j); wire(g, p, P[j], { r: 14, c: hot ? 'pink' : 'soft', w: hot ? 1.5 + 3 * t : 1.5 }); } })); P.forEach((p, i) => g.node('', p, { r: 14, c: k === 5 ? ([0, 2, 4].includes(i) ? tint('soft', 'pink', t) : 'soft') : tint('soft', i === 6 ? 'red' : HUE[Math.floor(i / 2)], step(t, i, 7)) })); say(g, k === 4 ? 'colours in pairs: 4 needed' : 'largest group 3', { c: k === 4 ? 'yellow' : 'pink', o: during(t, 0.6, 1) }); return; }
  const A = both(g, v.n, [105, 125], 80, false), B = both(g, v.n, [295, 125], 80, true, 0.4 + 0.6 * t); [[A, 105], [B, 295]].forEach(([x, p]) => { mid(g, `group ${x.clique}, colours ${x.colours}`, p, 235, { size: 15, c: x.clique === x.colours ? 'green' : 'red', o: t }); }); say(g, v.n % 2 ? 'not perfect, neither of them' : 'both fine', { c: v.n % 2 ? 'red' : 'green' });
});

// ---------- 30.2 Layers
const PERMS = [[3, 1, 5, 2, 7, 4, 8, 6], [4, 3, 2, 1, 8, 7, 6, 5], [2, 4, 6, 8, 1, 3, 5, 7], [5, 1, 6, 2, 7, 3, 8, 4]], ptsOf = (p) => p.map((y, i) => [50 + i * 32, 255 - y * 27]), heights = (p) => { const h = []; p.forEach((y, i) => { h[i] = 1 + Math.max(0, ...p.slice(0, i).map((z, j) => (z < y ? h[j] : 0))); }); return h; }, falls = (p) => { const h = []; p.forEach((y, i) => { h[i] = 1 + Math.max(0, ...p.slice(0, i).map((z, j) => (z > y ? h[j] : 0))); }); return h; };
const trail = (p, h) => { let i = h.indexOf(Math.max(...h)); const out = [i], up = h === heights ? 1 : 1; void up; while (h[i] > 1) { const y = p[i], want = h[i] - 1; let j = i - 1; while (!(h[j] === want && (h.up ? p[j] < y : p[j] > y))) j--; i = j; out.unshift(i); } return out; }, H = (p) => Object.assign(heights(p), { up: true }), F = (p) => Object.assign(falls(p), { up: false });
const layersL = lesson('Chains, and layers of equals', [
  'Eight people, with their age to the right and their height upwards. One is above another if both older and taller. Such pairs are joined.',
  'A chain goes up and to the right all the time. In it everybody is joined to everybody. The longest one here has four people.',
  'How many colours, if joined people must differ? At least four. Give each person the length of the longest chain that ends there.',
  'Two with the same number are never joined: the upper one would have a longer chain. So each number is a layer, and four colours are enough.',
  'Now turn the question round. How many chains does it take to cover everybody? Look at these two: neither is above the other. A chain takes only one of them.',
  'So at least that many chains. And that many are enough: this is Dilworth’s theorem. Colours and chains are the same question, asked of a graph and of its counterpart.',
  'Other groups of eight. Longest chain times largest group of equals: is it ever below eight?',
], [slide('p', 'group', 1, 4, 1)], (g, at, v) => {
  const k = now(at, 7), t = at(k), p = PERMS[k === 6 ? v.p - 1 : 0], P = ptsOf(p), h = H(p), f = F(p), up = trail(p, h), dn = trail(p, f), rows = Math.max(...h), n = Math.max(...f);
  g.arrow([30, 262], [310, 262], { c: 'soft', w: 1.5 }); g.arrow([30, 262], [30, 20], { c: 'soft', w: 1.5 }); if (k === 0) { mid(g, 'older', 330, 262, { size: 13, c: 'soft' }); mid(g, 'taller', 58, 14, { size: 13, c: 'soft' }); }
  P.forEach((a, i) => P.forEach((b, j) => { if (i < j && p[i] < p[j]) { const hot = (k === 1 || k === 6) && up.includes(i) && up.includes(j) && Math.abs(up.indexOf(i) - up.indexOf(j)) === 1; wire(g, a, b, { r: 12, c: hot ? 'green' : 'soft', w: hot ? 4 : 1, o: hot ? t : (k === 0 ? step(t, i, 8) : 1) * (k > 0 ? 0.4 : 0.8) }); } }));
  if (k === 5) { const C = f.map((x) => x - 1); P.forEach((a, i) => { const j = P.findIndex((_, m) => m > i && C[m] === C[i]); if (j > 0) wire(g, a, P[j], { r: 12, c: HUE[C[i]], w: 4, o: t }); }); }
  P.forEach((a, i) => { const lay = HUE[(h[i] - 1) % 5], c = k === 1 ? (up.includes(i) ? tint('blue', 'green', t) : 'blue') : k === 2 ? 'blue' : k === 3 ? tint('blue', lay, step(t, h[i] - 1, rows)) : k === 4 ? (dn.includes(i) ? tint('blue', 'red', t) : 'soft') : k === 5 ? HUE[f[i] - 1] : k === 6 ? (dn.includes(i) ? 'red' : up.includes(i) ? 'green' : 'soft') : 'blue'; g.node(k === 2 || k === 3 ? (k === 3 || step(t, h[i] - 1, rows) > 0.5 ? String(h[i]) : '') : '', a, { r: 12, c, size: 13 }); });
  const T = k === 1 ? ['longest', `chain: ${up.length}`] : k === 3 ? [`${rows} layers,`, `${rows} colours`] : k === 4 ? ['nobody above', `another: ${n}`] : k === 5 ? [`${n} chains`, 'cover all'] : k === 6 ? [`chain ${up.length}`, `equals ${n}`, `${up.length} × ${n} = ${up.length * n}`] : []; T.forEach((s, i) => mid(g, s, 350, 100 + i * 26, { size: 14, c: k === 4 ? 'red' : 'yellow', o: t }));
});

// ---------- 30.3 Two sweeps
const sweeps = lesson('Peel it off, then put it back', [
  'Look at f. Its two neighbours c and e are joined to each other. So f sits in a corner: f and its neighbours are one group.',
  'If every ring of four or more has a shortcut, there is always such a corner. Take it off, and a new corner appears. In the end all are gone.',
  ['Now put them back in the opposite order, each with the first free colour. It meets only neighbours that are joined to each other, so no colour is wasted.', 4],
  'The largest group forced three colours, and we used three. So the colouring proves itself best.',
  ['The same order, read forwards: take f, and strike out its neighbours. Take the next one that is left, d, and strike out its neighbours.', 3.4],
  'We have two that aren’t joined, and two groups that cover all. No one can choose more: each group gives at most one. That proves itself, too.',
  'Go through the peeling step by step. The green lines join the neighbours that are still there.',
], [slide('n', 'taken off', 0, 6, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k), n = k === 1 ? Math.min(6, Math.floor(t * 6.99)) : k === 6 ? v.n : 0, gone = PEEL.slice(0, n), put = k === 2 ? Math.min(6, Math.floor(t * 6.99)) : 6;
  const next = k === 0 ? 'f' : k === 1 || k === 6 ? PEEL[n] : null, nb = next ? knows(next).filter((x) => !gone.includes(x)) : [];
  const KF = { f: ['f', 'c', 'e'], d: ['d', 'b', 'a'] }, s1 = k === 4 ? during(t, 0, 0.2) : 1, s2 = k === 4 ? during(t, 0.5, 0.7) : 1;
  if (k === 4 || k === 5) { blob(g, KF.f.map((x) => CH[x]), { c: 'pink', o: k === 5 ? 1 : during(t, 0.25, 0.45) }); blob(g, KF.d.map((x) => CH[x]), { c: 'yellow', o: k === 5 ? 1 : during(t, 0.75, 0.95) }); }
  net(g, CH, CE, { edge: (i, e) => { const off = e.some((x) => gone.includes(x)) || (k === 2 && e.some((x) => back.indexOf(x) >= put)); const hot = nb.length === 2 && e.every((x) => nb.includes(x)); return { c: hot ? 'green' : 'soft', w: hot ? 2 + 3 * (k === 1 ? 1 : t) : 2.5, o: off ? 0.12 : 1 }; }, node: (x) => { if (k === 2 || k === 3) return { c: back.indexOf(x) < put ? HUE[COL[x]] : 'soft', o: back.indexOf(x) < put ? 1 : 0.2 }; if (k > 3 && k < 6) return { c: x === 'f' ? tint('soft', 'green', s1) : x === 'd' ? tint('soft', 'green', s2) : 'soft', o: 1 }; return { c: x === next ? 'yellow' : nb.includes(x) ? 'green' : 'blue', o: gone.includes(x) ? 0.15 : 1 }; } });
  if (k === 3) ['a', 'b', 'd'].forEach((x, i) => g.circle(CH[x], 21, { c: 'ink', w: 3, o: step(t, i, 3) }));
  if (k === 5) say(g, '2 chosen, 2 groups', { c: 'green', o: t }); else say(g, k === 0 ? 'c and e are joined' : k === 1 || k === 6 ? (next ? `next: ${next}, neighbours left: ${nb.join(' ') || 'none'}` : 'all gone') : k === 2 ? `back: ${back.slice(0, put).join(' ')}` : k === 3 ? 'a, b, d need 3 colours' : 'take, strike out, go on', { o: k === 6 || k === 0 || k === 3 ? t : 1 });
});

// ---------- 30.4 Labels
const LEX = (() => { const lab = Object.fromEntries(Object.keys(CH).map((v) => [v, []])), out = [], steps = [{ lab: structuredClone(lab), out: [] }]; const cmp = (a, b) => { for (let i = 0; i < Math.max(a.length, b.length); i++) { const d = (b[i] ?? 0) - (a[i] ?? 0); if (d) return d; } return 0; }; for (let i = 6; i; i--) { const v = Object.keys(CH).filter((x) => !out.includes(x)).sort((a, b) => cmp(lab[a], lab[b]) || (a < b ? -1 : 1))[0]; out.push(v); knows(v).forEach((w) => { if (!out.includes(w)) lab[w].push(i); }); const left = Object.keys(CH).filter((x) => !out.includes(x)).sort((a, b) => cmp(lab[a], lab[b]) || (a < b ? -1 : 1)), rows = []; left.forEach((x) => { const s = lab[x].join(); if (rows.length && rows.at(-1).s === s) rows.at(-1).v.push(x); else rows.push({ s, v: [x] }); }); steps.push({ lab: structuredClone(lab), out: [...out], rows }); } return steps; })();
const lex = lesson('Finding the order by labels', [
  'How do we find the order to peel in, without testing every corner? Visit the vertices from the other end. Start anywhere, say at a. It gets the number 6.',
  'It writes its 6 on its neighbours. Next comes one with the best label. b and d have the same, so take b. It gets 5, and writes that down as well.',
  ['Labels are compared like words, from the front: 6 5 is better than 6, and 6 is better than 5 4. So always the best label next.', 4],
  'All done. Read backwards: f, c, e, d, b, a. That is an order to peel in. Those with a common past stay together, and that is what makes corners.',
  'No labels need to be compared. Keep the waiting ones in a row of boxes, best first. A visited vertex splits each box: its neighbours move to the front.',
  'Each edge moves someone at most once. So the whole order takes time in proportion to the edges, and then one more pass checks it.',
  'Go step by step. The boxes below show who waits, best label first.',
], [slide('i', 'visited', 0, 6, 2)], (g, at, v) => {
  const k = now(at, 7), t = at(k), i = k === 0 ? (t > 0.3 ? 1 : 0) : k === 1 ? (t > 0.4 ? 2 : 1) : k === 2 ? 2 + Math.min(4, Math.floor(t * 4.99)) : k === 3 ? 6 : k === 4 ? (t < 0.5 ? 1 : 2) : k === 5 ? 6 : v.i, s = LEX[i], rowY = 245, shift = 0;
  net(g, CH, CE, { edge: (j, e) => ({ c: k === 5 ? tint('soft', 'yellow', step(t, j, CE.length)) : e.includes(s.out.at(-1)) && !s.out.includes(e[0] === s.out.at(-1) ? e[1] : e[0]) ? 'yellow' : 'soft', w: 2.5 }), node: (x) => ({ c: s.out.includes(x) ? 'green' : 'blue' }) });
  Object.entries(CH).forEach(([x, p]) => { const no = s.out.indexOf(x), y = p[1] + (p[1] < 100 ? -28 : p[0] > 340 ? 28 : 28) + shift; if (no >= 0) mid(g, String(6 - no), p[0], y, { size: 17, bold: true, c: 'green' }); else if (s.lab[x].length) mid(g, s.lab[x].join(' '), p[0], y, { size: 15, c: 'yellow' }); });
  if (k === 3) { mid(g, PEEL.join('  '), 200, 270, { size: 20, bold: true, c: 'yellow', o: t }); return; } if (k === 5) { say(g, '9 edges, at most 9 moves', { o: t }); return; }
  if ((k === 4 || k === 6) && s.rows) { let x = 60; s.rows.forEach((r) => { const w = 26 * r.v.length + 14; box(g, [x + w / 2, rowY + 15], w, 28, r.v.join('  '), { c: 'blue', o: k === 4 ? 1 : 0.4 + 0.6 * t }); x += w + 14; }); if (!s.rows.length) say(g, 'nobody waits', { o: t }); } else if (k === 6) say(g, 'one box: a b c d e f', { o: t }); else if (k < 3) say(g, i ? `visited: ${s.out.join(' ')}` : 'nobody yet', { o: 0.4 + 0.6 * t });
});

// ---------- 30.5 The counterpart
const RP = { v: [130, 135], x: [60, 60], y: [60, 210], z: [220, 135], p: [310, 70], q: [310, 200] }, RE = split('vx vy vz zp zq pq'), TW = [165, 60];
const mirror = lesson('Why the counterpart is perfect too', [
  'Swap edges and gaps: what was joined is now apart. If a graph is perfect, so is this counterpart. That is far from clear. The key is to make copies.',
  'Give v a twin, joined to v and to all of v’s neighbours. Does the graph stay perfect? If v is in a largest group, the group grows by one. One new colour is allowed.',
  'If not, no new colour is allowed. Take away all that have v’s colour, except v. Each largest group loses someone, so one colour less is enough for the rest.',
  'That saved colour goes to those we took away, and to the twin. None of them are joined. So copies never hurt.',
  'In a perfect graph the number of vertices is at most the largest group times the largest independent set: so many colours, each used at most so often.',
  'Suppose each group is missed by some largest independent set. Copy vertices as often as these sets use them. Then there are too many vertices for the rule. So one group hits them all.',
  'Take that group out, and go on: as many groups as independent vertices. Rings test the rule. Odd ones break it.',
], [slide('n', 'ring', 4, 13, 7)], (g, at, v) => {
  const k = now(at, 7), t = at(k);
  if (k === 0) { const L = 'abcdef', P = { a: [60, 110], b: [140, 200], c: [260, 210], d: [170, 40], e: [290, 70], f: [360, 140] }, all = [...L].flatMap((a, i) => [...L.slice(i + 1)].map((b) => [a, b])); const is = (e) => CE.some((f) => f.includes(e[0]) && f.includes(e[1])); net(g, P, all, { edge: (i, e) => ({ c: is(e) ? 'blue' : 'pink', w: 3, o: is(e) ? 1 - during(t, 0.4, 0.8) : during(t, 0.4, 0.8) }), node: () => ({ c: tint('blue', 'pink', during(t, 0.4, 0.8)) }) }); say(g, t < 0.6 ? 'a graph' : 'its counterpart', { c: t < 0.6 ? 'blue' : 'pink' }); return; }
  if (k < 4) { const col = { v: 'blue', x: 'yellow', y: 'yellow', z: 'yellow', p: 'blue', q: 'green' }, away = k === 2 ? t : k === 3 ? 1 - during(t, 0, 0.5) : 0, tw = k === 1 ? t : 1, re = k >= 2 ? { v: 'yellow', x: 'green', y: 'green', z: 'green', q: 'yellow', p: 'blue' } : col, s = k === 1 ? 0 : k === 2 ? during(t, 0.5, 1) : 1; RE.forEach((e) => wire(g, RP[e[0]], RP[e[1]], { r: 15, c: 'soft', w: 2.5, o: e.includes('p') ? 1 - 0.8 * away : 1 })); ['v', 'x', 'z'].forEach((n) => wire(g, TW, RP[n], { r: 15, c: 'pink', w: 2, o: tw })); g.line([[152, 66], [110, 95], [75, 197]], { c: 'pink', w: 2, o: tw }); Object.entries(RP).forEach(([n, p]) => g.node(n, p, { r: 15, c: n === 'p' ? 'blue' : tint(col[n], re[n], s), o: n === 'p' ? 1 - 0.8 * away : 1 })); g.node('v′', TW, { r: 15, c: k === 3 ? tint('soft', 'blue', during(t, 0.5, 1)) : 'soft', o: tw }); say(g, k === 1 ? 'v and its twin' : k === 2 ? 'without p: two colours do' : 'blue for p and the twin: still 3', { o: t }); return; }
  if (k === 4) { const w = 3, a = 4; upto(w).forEach((i) => { upto(a).forEach((j) => { if (i === 2 && j === 3) return; g.dot([110 + j * 60, 70 + i * 60], { r: 14, c: HUE[i], o: step(t, i * a + j, w * a) }); }); }); mid(g, 'one row for each colour', 200, 30, { size: 15, c: 'soft', o: t }); say(g, 'at most 3 × 4 vertices', { o: t }); return; }
  if (k === 5) { const T = [['groups in the graph', 'N', 'soft'], ['vertices after copying', 'a × N', 'red'], ['independent set', 'at most a', 'blue'], ['largest group', 'at most N − 1', 'green']]; T.forEach(([s, x, c], i) => { mid(g, s, 120, 60 + i * 46, { size: 15, c: 'soft', o: step(t, i, 5) }); mid(g, x, 300, 60 + i * 46, { size: 17, c, o: step(t, i, 5) }); }); say(g, 'a × N is more than a × (N − 1)', { c: 'red', o: step(t, 4, 5) }); return; }
  const P = round(v.n, [120, 130], 90), a = Math.floor(v.n / 2), ok = v.n <= 2 * a; P.forEach((p, i) => wire(g, p, P[(i + 1) % v.n], { r: 11, c: 'soft', w: 2.5 })); P.forEach((p, i) => g.dot(p, { r: 11, c: i % 2 === 0 && i < 2 * a ? tint('soft', 'blue', t) : 'soft' })); mid(g, 'largest group 2', 310, 85, { size: 15, c: 'green' }); mid(g, `independent ${a}`, 310, 115, { size: 15, c: 'blue' }); mid(g, `2 × ${a} = ${2 * a}`, 310, 150, { size: 17, c: 'yellow', o: t }); say(g, ok ? `${v.n} vertices: allowed` : `${v.n} vertices: one too many`, { c: ok ? 'green' : 'red' });
});

export default { 30.1: holes, 30.2: layersL, 30.3: sweeps, 30.4: lex, 30.5: mirror };
