// Chapter 22: link-cut trees.
import { bar, box, during, kruskal, lesson, mid, mix, net, now, on, placed, plate, same, say, slide, step, tint, total, treeEdges, upto, wire, words } from './b-lib.js';

const UP = { 1: null, 2: '1', 3: '1', 4: '2', 5: '3', 6: '3', 7: '6', 8: '6', 9: '7' }, V = Object.keys(UP), E = treeEdges(UP);
const way = (v) => (UP[v] ? [...way(UP[v]), v] : [v]);
/** Preferred child of each vertex after an access. */
const access = (pref, x) => { const p = { ...pref }, w = way(String(x)); w.slice(1).forEach((v) => { p[UP[v]] = v; }); delete p[x]; return p; };
const jumps = (pref, x) => way(String(x)).slice(1).filter((v) => pref[UP[v]] !== v);
const START = { 1: '3', 3: '6', 6: '7' };

const LEFT = placed(UP, [28, 170, 40, 46]), STORE = { 1: [238, 92], 3: [282, 50], 7: [326, 92], 6: [304, 136], 2: [232, 164], 4: [256, 208], 5: [366, 50], 8: [304, 208], 9: [368, 136] };
const INNER = [['3', '1'], ['3', '7'], ['7', '6'], ['2', '4']], HANG = { 2: '1', 5: '3', 8: '6', 9: '7' }, P1 = { ...START, 2: '4' };
const layers = lesson('One tree, stored as many small ones', [
  'This tree keeps changing. Edges are cut, others are added, and in between someone asks about the way from the root to a vertex.',
  ['Walking that way edge by edge is slow when the tree is deep. The way to 9 has only four edges, but it could have a million.', 3],
  'So each vertex may prefer one of its children. The preferred edges cut the tree into paths: here 1 3 6 7, then 2 4, and three single vertices.',
  ['Each path is stored as a search tree of its own. Left means nearer the root, right means deeper. A path of a million can fit in 20 levels.', 3],
  'How do the small trees hang together? The top of each one points to the real parent of its path. That pointer goes up only, so it is dashed.',
  'Nothing is lost. Read a small tree from left to right and you get the path back: 1, 3, 6, 7.',
  'Pick a vertex. Yellow on the left is its real way up. Yellow on the right is what the program climbs.',
], [slide('v', 'vertex', 1, 9, 9)], (g, at, v) => {
  const k = now(at, 7), x = k === 6 ? String(v.v) : k === 1 ? '9' : null, w = x ? way(x) : [], show = at(2), t = at(3);
  net(g, LEFT, E, { r: 12, size: 13, o: at(0), edge: (i, [a, b]) => ({ c: k === 1 && on(w, [a, b]) && step(at(1), w.indexOf(b) - 1, 4) > 0.5 ? 'yellow' : k === 6 && on(w, [a, b]) ? 'yellow' : show > 0 && P1[a] === b ? tint('soft', 'blue', show) : 'soft', w: show > 0 && P1[a] === b ? 2 + 3 * show : 2, dash: show > 0.5 && P1[a] !== b, upto: k === 0 ? step(at(0), i, 8) : 1 }), node: (n) => ({ c: w.includes(n) && (k === 6 || step(at(1), w.indexOf(n), 5) > 0.5) ? 'yellow' : 'blue' }) });
  if (k < 3) { if (k === 1) mid(g, `${Math.min(4, Math.floor(at(1) * 4.01))} edges walked`, 290, 130, { size: 17, c: 'yellow' }); if (k === 2) ['1 3 6 7', '2 4', '5', '8', '9'].forEach((s, i) => box(g, [290, 60 + i * 38], 90, 28, s, { c: 'blue', o: step(show, i, 5) })); return; }
  const climb = []; if (k === 6) { let c = x; climb.push(c); while (c) { const p = INNER.find((e) => e[1] === c)?.[0] ?? HANG[c]; if (p) climb.push(p); c = p; } climb.splice(Math.max(1, Math.ceil(at(6) * climb.length))); }
  const Q = Object.fromEntries(V.map((n) => [n, mix([LEFT[n][0] + 60, LEFT[n][1]], STORE[n], t)]));
  INNER.forEach((e) => wire(g, Q[e[0]], Q[e[1]], { c: on(climb, e) ? 'yellow' : 'blue', w: 4, o: t })); Object.entries(HANG).forEach(([a, b]) => { if (at(4) > 0) g.arrow(mix(Q[a], Q[b], 0.3), mix(Q[a], Q[b], 0.66), { c: on(climb, [a, b]) ? 'yellow' : 'pink', w: 2.5, dash: true, upto: at(4) }); });
  V.forEach((n) => { const order = ['1', '3', '6', '7'].indexOf(n), hot = k === 5 && order >= 0 && step(at(5), order, 4) > 0; g.node(n, Q[n], { r: 12, size: 13, c: hot || climb.includes(n) ? 'yellow' : 'blue', o: during(t, 0, 0.4) }); });
  if (k === 4) say(g, 'dashed: from a path to its real parent', { o: at(4) }); if (k === 5) say(g, ['1', '3', '6', '7'].slice(0, Math.ceil(at(5) * 4)).join('  ')); if (k === 6) { say(g, `real way: ${w.join(' ')}`, { x: 0 }); mid(g, `climbed: ${climb.join(' ')}`, 300, 246, { c: 'soft' }); }
});

// ---------- Splaying
const tree = (o, f) => { if (!o.length) return null; const i = f(o); return [tree(o.slice(0, i), f), o[i], tree(o.slice(i + 1), f)]; };
const rot = (t, x) => { if (!t) return t; const [l, k, r] = t; if (l && l[1] === x) return [l[0], x, [l[2], k, r]]; if (r && r[1] === x) return [[l, k, r[0]], x, r[2]]; return x < k ? [rot(l, x), k, r] : [l, k, rot(r, x)]; };
const trail = (t, x) => (t[1] === x ? [x] : [...trail(x < t[1] ? t[0] : t[2], x), t[1]]);
const splaySteps = (t, x) => { const S = [t]; for (;;) { const c = S.at(-1), p = trail(c, x); if (p.length < 2) return S; if (p.length === 2) { S.push(rot(c, x)); continue; } const same2 = (p[0] < p[1]) === (p[1] < p[2]), a = rot(c, same2 ? p[1] : x); S.push(a, rot(a, x)); } };
const spots = (t, xs, d = 0, o = {}) => { if (t) { o[t[1]] = [xs(t[1]), d]; spots(t[0], xs, d + 1, o); spots(t[2], xs, d + 1, o); } return o; }, links = (t) => (t ? [t[0] && [t[1], t[0][1]], t[2] && [t[1], t[2][1]], ...links(t[0]), ...links(t[2])].filter(Boolean) : []);
const high = (t) => (t ? 1 + Math.max(high(t[0]), high(t[2])) : 0);
/** Draws the tree part way through its steps. */
const morph = (g, S, t, x, { X = (k) => 40 + 53 * (k - 1), top = 36, gap = 33 } = {}) => { const q = Math.max(0, Math.min(S.length - 1, t * (S.length - 1))), i = Math.min(S.length - 1, Math.floor(q)), j = Math.min(S.length - 1, i + 1), f = q - i, A = spots(S[i], X), B = spots(S[j], X), at = {}; Object.keys(A).forEach((k) => { at[k] = [A[k][0], top + gap * mix(A[k][1], B[k][1], f)]; }); const La = links(S[i]), Lb = links(S[j]); La.forEach((e) => { const keep = Lb.some((z) => same(z, e[0], e[1])); wire(g, at[e[0]], at[e[1]], { c: 'soft', o: keep ? 1 : 1 - f }); }); Lb.forEach((e) => { if (!La.some((z) => same(z, e[0], e[1]))) wire(g, at[e[0]], at[e[1]], { c: 'yellow', o: f }); }); Object.keys(at).forEach((k) => g.node(k, at[k], { r: 13, c: Number(k) === x ? 'yellow' : 'blue' })); return S[Math.round(q)]; };
const SEVEN = [1, 2, 3, 4, 5, 6, 7], EVEN = tree(SEVEN, (o) => o.length >> 1), CHAIN = tree(SEVEN, (o) => o.length - 1);
const naive = (() => { const S = [CHAIN]; while (S.at(-1)[1] !== 1) S.push(rot(S.at(-1), 1)); return S; })();
const splaying = lesson('Lifting a vertex by pairs of steps', [
  'In a search tree everything left of a vertex is smaller, and everything right of it is larger. Here the numbers are depths on one stored path.',
  ['A rotation lifts 2 above its parent 4. The part between them, 3, changes hands. Nothing else moves.', 3],
  'Look straight down: the order from left to right is the same as before. So the stored path hasn’t changed, only the shape of its store.',
  ['Now a bad shape: one long chain, with 1 at the bottom. Lift 1 by single rotations, and it gets to the top. But the chain is still a chain.', 6],
  ['Splaying looks two steps up. If both go the same way, it turns the parent first, and then 1. That small change matters.', 6],
  'Now 1 is on top, and the whole tree is less deep. Whoever pays for a long climb leaves a flatter tree behind.',
  'Choose any vertex and lift it step by step.',
], [slide('x', 'vertex', 1, 7, 2), slide('s', 'rotations', 0, 6, 6)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 3) { const S = [EVEN, rot(EVEN, 2)]; morph(g, S, at(1), 2, { gap: 46 }); if (k === 0) { SEVEN.forEach((x, i) => g.circle([40 + 53 * i, 218], 4 * step(at(0), i, 7) + 0.1, { c: 'soft', w: 2 })); } if (k === 1) say(g, '2 goes up, 4 goes down, 3 moves over', { o: at(1) }); if (k === 2) { const A = spots(S[1], (x) => 40 + 53 * (x - 1)); SEVEN.forEach((x, i) => { const p = A[x]; g.line([[p[0], 36 + 46 * p[1] + 15], [p[0], 214]], { c: 'soft', w: 1.5, dash: true, upto: step(at(2), i, 7) }); mid(g, String(x), p[0], 230, { size: 16, c: 'yellow', o: step(at(2), i, 7) }); }); say(g, 'the same order', { o: at(2) }); } return; }
  if (k === 3) { const T = morph(g, naive, at(3), 1); say(g, `levels: ${high(T)}`); return; }
  const S = splaySteps(k === 6 ? CHAIN : CHAIN, k === 6 ? v.x : 1); if (k < 6) { const T = morph(g, S, k === 4 ? at(4) : 1, 1); if (k === 5) { mid(g, 'single rotations', 90, 262, { c: 'soft', o: at(5) }); g.rect(160, 254, 23 * 7 * at(5), 16, { c: 'red', fill: 0.6, w: 0 }); mid(g, '7 levels', 358, 262, { c: 'red', o: at(5) }); mid(g, 'by pairs', 118, 284, { c: 'soft', o: at(5) }); g.rect(160, 276, 23 * high(T) * at(5), 16, { c: 'green', fill: 0.6, w: 0 }); mid(g, `${high(T)} levels`, 358, 284, { c: 'green', o: at(5) }); } else say(g, `levels: ${high(T)}`); return; }
  const m = S.length - 1, T = morph(g, S, m ? (Math.min(v.s, m) * at(6)) / m : 0, v.x); say(g, `${m} rotation${m === 1 ? '' : 's'} in all, ${high(T)} levels now`);
});

// ---------- Access
const BIG = placed(UP, [40, 270, 36, 50]);
const strips = (pref) => V.filter((v) => pref[UP[v]] !== v).map((t) => { const p = [t]; while (pref[p.at(-1)]) p.push(pref[p.at(-1)]); return p; });
const realTree = (g, pref, { hot = [], o = 1, mark } = {}) => { net(g, BIG, E, { r: 13, o, edge: (i, [a, b]) => ({ c: hot.includes(b) ? 'pink' : pref[a] === b ? 'yellow' : 'soft', w: pref[a] === b ? 5 : 2, dash: pref[a] !== b }), node: (n) => ({ c: mark === n ? 'pink' : 'blue' }) }); };
const accessing = lesson('Access: cut and glue, all the way up', [
  'The preferred paths are 1 3 6 7 and five single vertices. We want the whole way from the root to 4 on one path. That is called Access(4).',
  'Start at 4. It is a path of its own, so its dashed pointer leads to its real parent, 2.',
  '2 takes 4 as its preferred child. Two paths have become one, by changing one pointer.',
  'From the top of this path the pointer leads to 1. But 1 already prefers 3.',
  'So 1 drops 3, and takes 2. The rest, 3 6 7, becomes a path of its own. Now the way from the root to 4 is one path.',
  'In the store each stop is a splay and one swap: lift 1 to the top of its small tree, and everything deeper is its right part. Change that part.',
  'A bonus: the last jump landed on 1. Before, the root path led to 7. So 1 is where the ways to 7 and 4 part: their lowest common ancestor.',
  'Two accesses, one after the other. How many jumps does the second need, and where does the last one land?',
], [slide('a', 'first access', 1, 9, 9), slide('b', 'second access', 1, 9, 5)], (g, at, v) => {
  const k = now(at, 8), P = [START, START, { ...START, 2: '4' }, { ...START, 2: '4' }, access(START, 4), access(START, 4), access(START, 4), access(access({}, v.a), v.b)][k], prev = k === 7 ? access({}, v.a) : null, hop = prev ? jumps(prev, v.b) : [], last = hop.length ? UP[hop[0]] : null;
  realTree(g, P, { hot: k === 1 ? ['4'] : k === 3 ? ['2'] : [], o: k === 0 ? at(0) : 1, mark: k === 1 ? '4' : k === 2 ? '2' : k === 3 || k === 4 ? '1' : k === 6 && at(6) > 0.5 ? '1' : k === 7 ? last : null });
  if ([1, 3].includes(k)) { const [a, b] = k === 1 ? ['4', '2'] : ['2', '1'], t = at(k); g.dot(mix(BIG[a], BIG[b], 0.3 + 0.38 * t), { r: 6, c: 'pink' }); g.circle(BIG[b], 18, { c: 'pink', w: 3, o: during(t, 0.7, 1) }); } if (k === 2 || k === 4) { const a = BIG[k === 2 ? '2' : '1']; g.circle(a, 14 + 14 * at(k), { c: 'yellow', o: 1 - at(k), w: 3 }); }
  mid(g, 'paths', 345, 30, { c: 'soft' }); strips(P).forEach((p, i) => box(g, [345, 56 + i * 30], 84, 24, p.join(' '), { c: p.length > 1 ? 'yellow' : 'soft', o: k === 0 ? step(at(0), i, 6) : 1 }));
  if (k === 5) { const t = at(5); box(g, [60, 262], 28, 26, '1', { c: 'yellow' }); box(g, [150 + 60 * t, 262 + 10 * t], 80, 24, '3 6 7', { c: 'red', o: 1 - 0.55 * t }); box(g, [mix(150, 112, t), mix(228, 262, t)], 56, 24, '2 4', { c: 'green' }); mid(g, 'right part of 1', 285, 236, { c: 'soft', o: t }); }
  if (k === 6) say(g, '7 and 4 part at 1', { o: at(6) }); if (k === 7) say(g, hop.length ? `${hop.length} jump${hop.length > 1 ? 's' : ''}, the last one lands on ${last}` : v.a === v.b ? 'no jump: the same access again' : `no jump: ${v.b} was on the way to ${v.a}`, { o: at(7) }); if (last) g.circle(BIG[last], 18 + 12 * (1 - at(7)), { c: 'pink', w: 3 });
});

// ---------- Everything from access
const cutOps = lesson('Every operation is one or two accesses', [
  'After Access(7) the way 1 3 6 7 is one small tree. Lift 7 to its top. All that is left of it lies above it in the real tree.',
  'Which tree is 7 in? Go left as far as you can: that is the root, 1. If two vertices find the same root, they are connected.',
  'Cut 7 from its parent: drop the left part. One pointer goes, and the real tree falls in two.',
  'Link it below 5: 7 is a root now, so it only needs a dashed pointer to 5. One pointer appears.',
  ['Evert(7) hangs the tree from 7. Only the edges on the way from the root to 7 turn round. Everything beside that way keeps its parent.', 3],
  'In the store that is a mirror: deep becomes shallow, so left and right swap everywhere. We set one bit at the top, and swap a vertex only when we get to it.',
  'So for any two vertices: evert one, access the other, and their whole path is one small tree. Its top can keep the sum or the largest value.',
], [slide('u', 'evert', 1, 9, 5), slide('w', 'then access', 1, 9, 9)], (g, at, v) => {
  const k = now(at, 7), main = ['1', '3', '6', '7'], t = at(k);
  if (k < 2) { realTree(g, START, { hot: [], mark: k === 1 && t > 0.8 ? '1' : '7' }); const Q = [[318, 140], [282, 184], [354, 184]]; if (k === 0) { g.node('7', [340, mix(200, 90, t)], { c: 'pink' }); box(g, [310, mix(90, 140, t)], 72, 26, '1 3 6', { c: 'yellow' }); mid(g, 'left: above 7', 342, 166, { c: 'soft', o: t }); } else { const S = { 7: [370, 70], 3: [330, 110], 1: [300, 150], 6: [360, 150] }; [['7', '3'], ['3', '1'], ['3', '6']].forEach(([a, b]) => wire(g, S[a], S[b], { c: 'yellow', w: 3 })); Object.keys(S).forEach((n) => g.node(n, S[n], { c: n === '1' && t > 0.9 ? 'pink' : 'blue' })); const p = t < 0.5 ? mix(S[7], S[3], t * 2) : mix(S[3], S[1], t * 2 - 1); g.circle(p, 19, { c: 'pink', w: 3 }); } void Q; return; }
  if (k < 4) { const down = k === 2 ? 26 * t : 26 * (1 - t), to = k === 3 ? t : 0, moved = { 7: mix([BIG[7][0], BIG[7][1] + down], [BIG[5][0], BIG[5][1] + 50], to), 9: mix([BIG[9][0], BIG[9][1] + down], [BIG[5][0], BIG[5][1] + 100], to) }, Q = { ...BIG, ...moved }; net(g, Q, [...E.filter((e) => e[1] !== '7')], { r: 13, edge: (i, [a, b]) => ({ c: START[a] === b ? 'yellow' : 'soft', w: START[a] === b ? 5 : 2, dash: START[a] !== b }), node: (n) => ({ c: n === '7' ? 'pink' : 'blue' }) }); if (k === 2) wire(g, Q[6], Q[7], { c: 'red', w: 4, o: 1 - t }); else wire(g, Q[7], Q[5], { c: 'green', w: 3, dash: true, upto: t }); mid(g, k === 2 ? 'one pointer dropped' : 'one pointer added', 325, 120, { c: k === 2 ? 'red' : 'green', o: t }); return; }
  if (k === 4) { const NEW = { 7: [130, 36], 9: [60, 86], 6: [170, 86], 8: [110, 136], 3: [220, 136], 5: [165, 186], 1: [265, 186], 2: [265, 231], 4: [265, 276] }, Q = Object.fromEntries(V.map((n) => [n, mix(BIG[n], NEW[n], t)])); E.forEach(([a, b]) => { const turn = on(main, [a, b]); wire(g, Q[a], Q[b], { c: turn ? 'yellow' : 'soft', w: turn ? 5 : 2 }); }); V.forEach((n) => g.node(n, Q[n], { c: n === '7' ? 'pink' : 'blue' })); mid(g, 'three edges turn', 340, 70, { c: 'yellow', o: t }); mid(g, 'five do not', 340, 94, { c: 'soft', o: t }); return; }
  if (k === 5) { const o = [[200, 60], [120, 120], [280, 120], [80, 180], [160, 180], [240, 180], [320, 180]], lab = ['4', '2', '6', '1', '3', '5', '7'], X = (p) => mix(p[0], 400 - p[0], t); [[0, 1], [0, 2], [1, 3], [1, 4], [2, 5], [2, 6]].forEach(([a, b]) => wire(g, [X(o[a]), o[a][1]], [X(o[b]), o[b][1]], { c: 'soft' })); o.forEach((p, i) => g.node(lab[i], [X(p), p[1]], { c: 'blue' })); box(g, [258, 60], 58, 26, 'flip', { c: 'pink' }); mid(g, 'read from left to right:', 200, 222, { c: 'soft' }); mid(g, t < 0.5 ? '1 2 3 4 5 6 7' : '7 6 5 4 3 2 1', 200, 246, { size: 17, c: 'yellow' }); mid(g, 'push the bit down before you turn a vertex', 200, 280, { c: 'soft', o: t }); return; }
  const a = way(String(v.u)), b = way(String(v.w)), c = a.filter((x) => b.includes(x)).at(-1), p = [...a.slice(a.indexOf(c)).reverse(), ...b.slice(b.indexOf(c) + 1)]; net(g, BIG, E, { r: 13, edge: (i, e) => ({ c: on(p, e) ? 'yellow' : 'soft', w: on(p, e) ? 5 : 2 }), node: (n) => ({ c: p.includes(n) ? 'yellow' : 'blue' }) }); mid(g, 'one small tree', 340, 80, { c: 'soft', o: t }); box(g, [340, 110], 104, 28, p.join(' '), { c: 'yellow', o: t }); mid(g, `sum ${total(p.map(Number))}`, 340, 145, { c: 'green', size: 16, o: t }); mid(g, `largest ${Math.max(...p.map(Number))}`, 340, 170, { c: 'green', size: 16, o: t });
});

// ---------- Counting changes
const size = Object.fromEntries(V.map((v) => [v, V.filter((x) => way(x).includes(v)).length])), light = (v) => UP[v] && 2 * size[v] <= size[UP[v]];
const REV = [0, 4, 2, 6, 1, 5, 3, 7], CB = upto(15).map((i) => { const d = Math.floor(Math.log2(i + 1)), j = i + 1 - 2 ** d; return [200 + ((j + 0.5) / 2 ** d - 0.5) * 340, 40 + d * 56]; });
const run = (order, n) => { const p = {}; let c = 0; const hist = []; for (let i = 0; i < n; i++) { let x = 7 + order[i % 8], h = 0; while (x > 0) { const q = (x - 1) >> 1; if (p[q] !== x) { p[q] = x; h++; } x = q; } c += h; hist.push(h); } return { p, c, hist, x: n ? 7 + order[(n - 1) % 8] : -1 }; };
const counting = lesson('Why few edges change hands', [
  'Write beside each vertex how many vertices hang below it, itself included.',
  'Call an edge light if the child has at most half of its parent’s count. Each vertex has at most one child that is not light.',
  'Go down a light edge, and at least half of the vertices are out of the game. From 9 vertices you can do that at most 3 times. From a million, 19 times.',
  'So an access makes few light edges preferred. The other edges, the heavy ones, could be many on one way.',
  'But a heavy edge must have been lost before it can be won back. It is lost to a light sibling, or when an access ends just above it.',
  'So heavy gains are paid for by light ones: in all about $2\\log_2 n$ changes per access, however deep the tree is.',
  'Step through accesses to the leaves, from left to right or jumping about. Jumping about is the worst case: every level changes each time.',
], [slide('n', 'accesses', 1, 32, 12), slide('o', 'order', 0, 1, 0, 1, (x) => (x ? 'mixed' : 'in turn'))], (g, at, v) => {
  const k = now(at, 7);
  if (k < 6) { const T = placed(UP, [40, 250, 36, 50]), l = at(1), HL = k === 2 ? way('4') : []; net(g, T, E, { r: 13, edge: (i, [a, b]) => ({ c: light(b) ? tint('soft', 'green', l) : tint('soft', 'yellow', l), w: light(b) ? 2 : 2 + 3 * l }), node: (n) => ({ c: HL.includes(n) ? 'green' : 'blue', tag: String(size[n]), tagc: 'yellow', off: ['1', '3', '6', '8'].includes(n) ? [22, -8] : [-22, -6], o: step(at(0), Number(n) - 1, 9) }) });
    if (k === 1) { mid(g, 'light', 335, 80, { c: 'green', o: l }); mid(g, 'heavy', 335, 104, { c: 'yellow', o: l }); } if (k === 2) [9, 4, 2, 1].forEach((n, i) => { g.rect(300, 60 + i * 40, 9 * n * step(at(2), i, 4) + 0.5, 22, { c: 'green', fill: 0.5, w: 0 }); mid(g, `at most ${n}`, 340, 91 + i * 40, { size: 12, c: 'soft', o: step(at(2), i, 4) }); });
    if (k === 3) { const w = ['1', '3', '6', '7'], i = Math.min(1, Math.floor(at(3) * 2)); g.circle(mix(T[w[i]], T[w[i + 1]], at(3) * 2 - i), 18, { c: 'pink', w: 3 }); mid(g, 'two heavy', 335, 110, { c: 'yellow', o: at(3) }); mid(g, 'edges in a row', 335, 130, { c: 'yellow', o: at(3) }); }
    if (k === 4) { const t = at(4); wire(g, T[1], T[3], { c: t < 0.5 ? 'pink' : 'red', w: 7, o: 1 - 0.6 * t }); wire(g, T[1], T[2], { c: 'pink', w: 6, upto: t }); mid(g, 'light one gained', 335, 100, { c: 'green', o: t }); mid(g, 'heavy one lost', 335, 126, { c: 'red', o: t }); }
    if (k === 5) { const t = at(5); g.rect(290, 70, 90 * t, 22, { c: 'green', fill: 0.5, w: 0 }); mid(g, 'light: log₂ n', 335, 106, { c: 'green', o: t }); g.rect(290, 126, 90 * during(t, 0.4, 1), 22, { c: 'yellow', fill: 0.5, w: 0 }); mid(g, 'heavy: log₂ n + 1', 335, 162, { c: 'yellow', o: t }); } return; }
  const { p, c, hist, x } = run(v.o ? REV : upto(8), v.n), hot = []; let y = x; while (y > 0) { hot.push(y); y = (y - 1) >> 1; }
  upto(14).forEach((i) => { const b = i + 1, a = (b - 1) >> 1; g.line([CB[a], CB[b]], { c: p[a] === b ? 'yellow' : 'soft', w: p[a] === b ? 5 : 1.5, o: at(6) }); }); CB.forEach((q, i) => g.dot(q, { r: hot.includes(i) ? 7 : 5, c: hot.includes(i) ? 'pink' : 'blue' })); hist.slice(-32).forEach((h, i) => g.rect(24 + i * 11, 254 - h * 9, 8, h * 9 + 0.5, { c: 'green', fill: 0.6, w: 0 })); mid(g, `${c} changes in ${v.n} accesses: ${(c / v.n).toFixed(1)} each`, 200, 278, { size: 16, bold: true, c: 'yellow' });
});

// ---------- Ranks
const RANK = [1.2, 3.1, 3.8, 5.2, 5.9, 7.4, 8.1, 9.3];
const ranks = lesson('Many splays for the price of one', [
  'An access may splay in many small trees, one after another. If each could cost $\\log n$, we would pay that many times.',
  'Give each vertex a rank: $\\log_2$ of the number of vertices that hang below it in the store, by solid or dashed pointers.',
  ['One splay from $x$ up to the top $t$ costs about three times the climb in rank, plus 1. Here is the climb of the first splay.', 3],
  'The next splay starts at the vertex the dashed pointer leads to. All of the first small tree hangs below it, so its rank is at least as high.',
  ['So the second climb starts where the first one ended, or higher. The same goes for the third and the fourth.', 4],
  'Added up, the climbs never overlap. Together they are at most the whole height, $\\log_2 n$, paid once. What is left is 1 for each splay.',
  'Choose the number of small trees. Red is the bill if every splay cost the full height. Green is the real bound.',
], [slide('k', 'small trees', 1, 20, 4), slide('e', 'log₂ n', 4, 20, 10)], (g, at, v) => {
  const k = now(at, 7);
  if (k < 6) { const Y = (r) => 250 - r * 22, X = (i) => 62 + i * 42; g.arrow([36, 250], [36, 24], { c: 'soft', w: 2, upto: at(0) }); mid(g, 'rank', 36, 14, { c: 'soft' }); g.line([[36, Y(10)], [380, Y(10)]], { c: 'red', w: 1.5, dash: true, o: at(0) }); mid(g, 'log₂ n', 352, Y(10) - 12, { c: 'red', o: at(0) }); const seen = k === 0 ? 0 : k === 1 ? 8 : 8;
    if (k === 0) upto(4).forEach((i) => g.rect(70 + i * 76, mix(250, Y(10), step(at(0), i, 4)), 44, (250 - Y(10)) * step(at(0), i, 4) + 0.5, { c: 'red', fill: 0.35, w: 0 }));
    if (k >= 1) RANK.slice(0, seen).forEach((r, i) => { const o = k === 1 ? step(at(1), i, 8) : 1; g.line([[X(i) - 13, Y(r)], [X(i) + 13, Y(r)]], { c: i % 2 ? 'yellow' : 'blue', w: 4, o }); mid(g, i % 2 ? 't' : i ? 'w' : 'x', X(i), Y(r) + 14, { c: 'soft', o: o * (k === 5 ? 1 - at(5) : 1) }); });
    upto(4).forEach((i) => { const t = k === 2 ? (i ? 0 : at(2)) : k === 3 ? (i ? 0 : 1) : k === 4 ? (i ? step(at(4), i - 1, 3) : 1) : k === 5 ? 1 : 0; if (t > 0) { const x = mix(X(2 * i) + 21, 366, k === 5 ? at(5) : 0); g.rect(x - 5, Y(mix(RANK[2 * i], RANK[2 * i + 1], t)), 10, (RANK[2 * i + 1] - RANK[2 * i]) * 22 * t, { c: 'green', fill: 0.7, w: 0 }); } });
    if (k === 3) { g.arrow([X(1) + 6, Y(RANK[1]) - 6], [X(2) - 4, Y(RANK[2]) - 6], { c: 'pink', w: 3, dash: true, upto: at(3) }); mid(g, 'dashed pointer: rank can only rise', 262, 200, { c: 'pink', o: at(3) }); } return; }
  const a = 3 * v.e * v.k + v.k, b = 3 * v.e + v.k, S = 300 / Math.max(a, 1); mid(g, `${v.k} splay${v.k > 1 ? 's' : ''}, each at full height: ${a}`, 200, 70, { c: 'red', size: 16 }); g.rect(50, 86, a * S * at(6), 30, { c: 'red', fill: 0.5, w: 0 }); mid(g, `with ranks: 3 × ${v.e} + ${v.k} = ${b}`, 200, 156, { c: 'green', size: 16 }); g.rect(50, 172, Math.max(2, b * S * at(6)), 30, { c: 'green', fill: 0.6, w: 0 }); mid(g, 'rotations, amortised, at most', 200, 236, { c: 'soft' });
});

// ---------- What it is for
const SP = { A: [60, 60], B: [190, 36], C: [320, 70], D: [80, 190], E: [200, 150], F: [320, 200] };
const ARR = [['A', 'B', 7], ['B', 'C', 4], ['A', 'D', 3], ['D', 'E', 6], ['B', 'E', 2], ['E', 'F', 5], ['C', 'F', 1], ['C', 'E', 8], ['D', 'F', 9]];
const keep = (n, key) => { let F = []; const out = []; ARR.slice(0, n).forEach((e, i) => { const all = [...F, [...e, i + 1]], K = kruskal(all.map((x) => [x[0], x[1], key(x), x[3], x[2]])); const next = all.filter((x) => K.some((y) => y[3] === x[3])); out.push(all.find((x) => !next.includes(x)) ?? null); F = next; }); return { F, out }; };
const uses = lesson('A forest that stays the best', [
  ['Roads are offered one at a time, each with a cost. We always want the cheapest tree over the roads seen so far.', 4],
  'Then comes B to E, for 2. It closes a cycle: B, A, D, E. One of its four edges is too many.',
  'The dearest one goes. Evert B, access E, and the top of the small tree names it: A to B, for 7. Cut it, link the new one.',
  ['Each offer costs a few accesses, so about $\\log n$ steps on average. No tree is ever built from scratch.', 3],
  'Now judge by age, and drop the oldest edge of each cycle. The numbers show when each edge came.',
  'If you only want the newest edges, just ignore the forest edges that are too old. What a dropped edge joined is still joined by younger ones.',
  'So one forest answers for every starting point. Move the start, and count the pieces.',
], [slide('l', 'first edge that counts', 1, 9, 5)], (g, at, v) => {
  const k = now(at, 7), n = k === 0 ? Math.floor(at(0) * 4.001) : k === 1 ? 4 : k === 2 ? (at(2) > 0.6 ? 5 : 4) : k === 3 ? 5 + Math.floor(at(3) * 4.001) : 9, byAge = k >= 4, { F, out } = keep(n, byAge ? (e) => -e[3] : (e) => e[2]), l = k === 5 ? 5 : k === 6 ? Math.round(mix(1, v.l, at(6))) : 1, cyc = ['B', 'A', 'D', 'E'];
  net(g, SP, F.map((e) => [e[0], e[1], byAge ? e[3] : e[2]]), { r: 15, edge: (i, e) => { const old = byAge && e[2] < l; return { c: old ? 'soft' : (k === 1 || k === 2) && on(cyc, e) && at(1) > 0.5 ? 'pink' : 'blue', w: old ? 1.5 : 4, dash: old, o: old ? 0.45 : k === 2 && same(e, 'A', 'B') ? 1 - during(at(2), 0.2, 0.6) : k === 4 ? step(at(4), i, 5) : 1 }; }, node: () => ({ c: 'blue' }) });
  if (k === 1 || (k === 2 && n < 5)) { wire(g, SP.B, SP.E, { c: 'pink', w: 4, dash: true, upto: k === 1 ? at(1) : 1 }); plate(g, '2', 195, 93, { c: 'pink' }); }
  if (k < 4) { const x = n && out[n - 1]; say(g, k === 1 ? 'one edge too many' : k === 2 ? 'the dearest edge of the cycle goes' : n ? `${ARR[n - 1][0]}${ARR[n - 1][1]} for ${ARR[n - 1][2]}${x ? (x[3] === n ? ': too dear, refused' : `: replaces ${x[0]}${x[1]}`) : ': taken'}` : ' '); mid(g, `cost ${total(F.map((e) => e[2]))}`, 200, 252, { c: 'soft' }); return; }
  if (k === 4) { say(g, 'each number is an arrival time', { o: at(4) }); return; } const live = F.filter((e) => e[3] >= l).length; say(g, `edges ${l} to 9: ${6 - live} piece${6 - live > 1 ? 's' : ''}`); if (k === 5) mid(g, `6 vertices − ${live} edges`, 200, 252, { c: 'soft', o: at(5) });
});

void bar; void words;
export default { 22.1: layers, 22.2: splaying, 22.3: accessing, 22.4: cutOps, 22.5: counting, 22.6: ranks, 22.7: uses };
