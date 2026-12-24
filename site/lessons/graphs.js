// Lessons for the graph algorithms book. Everything drawn is computed from the graph on screen.
import { during, mix, INK } from './stage.js';
import { seeded } from '../books/kit.js';
import partA from './graphs/a-index.js'; import partB from './graphs/b-index.js';

// ---------- Drawing helpers. All lessons work in stage pixels: x 0 to 400, y 0 to 300 downwards.
const px = (g) => g.view([0, 400, 300, 0], true);
const seg = (t, i, n) => during(t, i / n, (i + 1) / n);
const range = (n) => Array.from({ length: n }, (_, i) => i), sum = (a) => a.reduce((x, y) => x + y, 0);
const rgb = (c) => { const h = INK[c] ?? c; return h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).map(Number); };
/** A colour part of the way from a to b. */
const tint = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : `rgb(${mix(rgb(a), rgb(b), t).map(Math.round).join(',')})`);
const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const between = (a, b, r = 15, s = r) => { const d = far(a, b) || 1; return [mix(a, b, Math.min(0.5, r / d)), mix(b, a, Math.min(0.5, s / d))]; };
const link = (g, a, b, o = {}) => g.line([a, b], { c: 'soft', w: 2, ...o });
const arrow = (g, a, b, o = {}) => { const [p, q] = between(a, b, o.r ?? 15); g.arrow(p, q, { c: 'soft', w: 2, ...o }); };
/** Points of a curve from a to b, bulging by h pixels to one side. */
const bend = (a, b, h, n = 24) => { const d = far(a, b) || 1, m = [(a[0] + b[0]) / 2 + (h * 2 * (b[1] - a[1])) / d, (a[1] + b[1]) / 2 - (h * 2 * (b[0] - a[0])) / d]; return range(n + 1).map((i) => { const t = i / n; return mix(mix(a, m, t), mix(m, b, t), t); }); };
const curve = (g, a, b, h, o = {}) => { const P = bend(a, b, h); g.line(P, { c: 'soft', w: 2, ...o }); if (o.head && (o.upto ?? 1) > 0.98) g.arrow(P[19], P[24], { c: 'soft', w: 2, ...o, upto: 1 }); };
/** A word or number beside the middle of an edge. */
const beside = (g, s, a, b, o = {}) => { const d = far(a, b) || 1, k = o.by ?? 11, t = o.at ?? 0.5; g.text(String(s), [mix(a[0], b[0], t) + (k * (b[1] - a[1])) / d, mix(a[1], b[1], t) - (k * (b[0] - a[0])) / d], { size: 13, c: 'soft', ...o }); };
const node = (g, s, p, o = {}) => g.node(s, p, { r: 13, ...o });
const say = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
const near = (E, u) => E.flatMap(([a, b, w = 1]) => (a === u ? [[b, w]] : b === u ? [[a, w]] : []));
/** A dot that travels along a list of points as t goes from 0 to 1, then disappears. */
const runner = (g, pts, t, o = {}) => { if (t <= 0 || t >= 1) return; const x = t * (pts.length - 1), k = Math.floor(x); g.dot(mix(pts[k], pts[Math.min(k + 1, pts.length - 1)], x - k), { r: 6, c: 'ink', ...o }); };
/** Steps from s to everywhere. */
const hops = (E, s, next = (u) => near(E, u).map((e) => e[0]).sort()) => { const d = { [s]: 0 }, up = {}, q = [s]; for (const u of q) for (const v of next(u)) if (!(v in d)) { d[v] = d[u] + 1; up[v] = u; q.push(v); } return { d, up, q }; };
const back = (up, v) => { const p = [v]; while (up[p[0]] !== undefined) p.unshift(up[p[0]]); return p; };
/** Lightest edges first, skipping any that close a loop. */
const kruskal = (E) => { const c = {}, f = (x) => (c[x] === undefined ? x : f(c[x])); return [...E].sort((a, b) => a[2] - b[2]).filter(([a, b]) => { const x = f(a), y = f(b); if (x !== y) c[x] = y; return x !== y; }); };
const pieces = (V, E) => { const left = new Set(V), out = []; for (const v of V) if (left.has(v)) { const c = hops(E, v).q; c.forEach((x) => left.delete(x)); out.push(c); } return out; };
const solve = (A, b) => { const n = b.length, M = A.map((r, i) => [...r, b[i]]); for (let i = 0; i < n; i++) { const p = range(n).filter((k) => k >= i).sort((x, y) => Math.abs(M[y][i]) - Math.abs(M[x][i]))[0]; [M[p], M[i]] = [M[i], M[p]]; for (let k = 0; k < n; k++) if (k !== i) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return M.map((r, i) => r[n] / r[i]); };
/** Values that are the weighted average of their neighbours, except where pinned. */
const settle = (n, E, pins) => solve(range(n).map((i) => range(n).map((j) => (i in pins ? +(i === j) : i === j ? sum(near(E, i).map((e) => e[1])) : -sum(near(E, i).filter((e) => e[0] === j).map((e) => e[1]))))), range(n).map((i) => pins[i] ?? 0));
/** Biggest flow through edges [from, to, room], the vertices still reachable at the end, and its size. */
const maxflow = (E, s, t, start) => { const f = start ? [...start] : E.map(() => 0); for (;;) { const from = { [s]: null }, q = [s]; for (const u of q) E.forEach(([a, b, c], i) => { if (a === u && f[i] < c && !(b in from)) { from[b] = [i, 1, u]; q.push(b); } if (b === u && f[i] > 0 && !(a in from)) { from[a] = [i, -1, u]; q.push(a); } }); if (!(t in from)) return { f, side: q, size: sum(E.map((e, i) => (e[0] === s ? f[i] : e[1] === s ? -f[i] : 0))) }; const path = []; for (let u = t; from[u]; u = from[u][2]) path.push(from[u]); const k = Math.min(...path.map(([i, d]) => (d > 0 ? E[i][2] - f[i] : f[i]))); path.forEach(([i, d]) => { f[i] += d * k; }); } };
/** Matching as pairs left → right, grown one augmenting path at a time. */
const match = (adj) => { const of = {}; const go = (u, seen) => { for (const v of adj[u]) if (!seen.has(v)) { seen.add(v); if (!(v in of) || go(of[v], seen)) { of[v] = u; return true; } } return false; }; adj.forEach((_, u) => go(u, new Set())); return of; };
/** Eigenvalues, smallest first, and their unit vectors, of a symmetric matrix (Jacobi's method). */
const eigen = (M) => { const n = M.length, A = M.map((r) => [...r]), V = range(n).map((i) => range(n).map((j) => +(i === j))); for (let s = 0; s < 14; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(A[p][q]) < 1e-11) continue; const th = (A[q][q] - A[p][p]) / (2 * A[p][q]), t = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), z = t * c; for (let k = 0; k < n; k++) { const a = A[k][p], b = A[k][q]; A[k][p] = c * a - z * b; A[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = A[p][k], b = A[q][k]; A[p][k] = c * a - z * b; A[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } return range(n).map((i) => ({ value: A[i][i], vector: V.map((r) => r[i]) })).sort((a, b) => a.value - b.value); };
const laplacian = (n, E) => range(n).map((i) => range(n).map((j) => (i === j ? sum(near(E, i).map((e) => e[1])) : -sum(near(E, i).filter((e) => e[0] === j).map((e) => e[1])))));
/** The shortest round trip through all points: its order and length. */
const trip = (P) => { const n = P.length, m = n - 1, S = 1 << m, best = range(S).map(() => Array(m).fill(1e9)), from = range(S).map(() => Array(m).fill(-1)); range(m).forEach((i) => { best[1 << i][i] = far(P[m], P[i]); }); for (let s = 1; s < S; s++) for (let i = 0; i < m; i++) if (best[s][i] < 1e8) for (let j = 0; j < m; j++) if (!((s >> j) & 1)) { const c = best[s][i] + far(P[i], P[j]), t = s | (1 << j); if (c < best[t][j]) { best[t][j] = c; from[t][j] = i; } } let i = range(m).reduce((a, b) => (best[S - 1][b] + far(P[b], P[m]) < best[S - 1][a] + far(P[a], P[m]) ? b : a), 0), s = S - 1; const size = best[S - 1][i] + far(P[i], P[m]), order = [m]; while (i >= 0) { order.push(i); const k = from[s][i]; s ^= 1 << i; i = k; } return { order: [...order, m], size }; };
/** A rooted tree from its list of parents: places, children, sizes, depths and the order of a walk round it. */
const hang = (up, [l, r, t, b]) => { const n = up.length, kids = range(n).map((i) => range(n).filter((j) => up[j] === i)), size = range(n).map(() => 1), deep = up.map(() => 0); range(n).slice(1).forEach((i) => { deep[i] = deep[up[i]] + 1; }); range(n).slice(1).reverse().forEach((i) => { size[up[i]] += size[i]; }); const x = [], tour = [], pre = []; let k = 0; const go = (u) => { tour.push(u); pre.push(u); if (!kids[u].length) x[u] = k++; for (const c of kids[u]) { go(c); tour.push(u); } if (kids[u].length) x[u] = sum(kids[u].map((c) => x[c])) / kids[u].length; }; go(0); const D = Math.max(...deep), P = range(n).map((i) => [mix(l, r, k > 1 ? x[i] / (k - 1) : 0.5), mix(t, b, deep[i] / D)]); return { P, kids, size, deep, tour, pre, E: range(n).slice(1).map((i) => [up[i], i]) }; };
const rise = (up, u) => (up[u] < 0 ? [u] : [u, ...rise(up, up[u])]);
const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
const shuffled = (r, a) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } return b; };
/** Water poured into raised places: every push and lift, for push-relabel. */
const flood = (n, E, s, t) => { const h = Array(n).fill(0), x = Array(n).fill(0), f = E.map(() => 0), log = []; h[s] = n; E.forEach(([a, b, c], i) => { if (a === s) { f[i] = c; x[b] += c; x[s] -= c; } }); const save = (say, e) => log.push({ h: [...h], x: [...x], f: [...f], say, e }); save('open every pipe out of S'); for (let k = 0; k < 60; k++) { const u = range(n).filter((i) => i !== s && i !== t && x[i] > 0).sort((a, b) => h[b] - h[a] || a - b)[0]; if (u === undefined) break; const room = E.flatMap(([a, b, c], i) => [...(a === u && f[i] < c ? [[b, i, 1, c - f[i]]] : []), ...(b === u && f[i] > 0 ? [[a, i, -1, f[i]]] : [])]), go = room.find(([v]) => h[v] === h[u] - 1); if (go) { const [v, i, d, c] = go, m = Math.min(c, x[u]); f[i] += d * m; x[u] -= m; x[v] += m; save(`push ${m} from ${'SABT'[u]} to ${'SABT'[v]}`, [u, v]); } else { h[u] = 1 + Math.min(...room.map(([v]) => h[v])); save(`lift ${'SABT'[u]} to ${h[u]}`); } } return log; };
const two = (x) => x.toFixed(2).replace('-', '−'), one = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '').replace('-', '−');
const letter = (i) => 'ABCDEFGHIJKLMNOP'[i];

const first = {
  1: {
    title: 'Why powers of a matrix count walks',
    beats: [
      { say: 'How many ways are there to walk from A to E in exactly 4 steps, if you may turn back and repeat yourself?' },
      { say: 'Don’t list the walks. Write on each vertex how many end there. With 0 steps there is one, and it sits at A.' },
      { say: 'For one more step, every vertex sends its number along each of its edges. What arrives is added up.', move: 3.4 },
      { say: 'Do it again. A vertex’s new number is the sum of its neighbours’ old numbers, and nothing else matters.', move: 3.4 },
      { say: 'Adding up neighbours is what the matrix $A$ does: each row has a 1 for every neighbour.' },
      { say: 'So $k$ steps are $k$ multiplications. After 4 steps the number on E is the answer.', move: 3.4 },
      { say: 'Change the number of steps and the start. Watch how fast the numbers grow.' },
    ],
    controls: [{ id: 'k', label: 'steps', min: 0, max: 7, step: 1, value: 4 }, { id: 's', label: 'start', min: 0, max: 4, step: 1, value: 0, format: letter }],
    draw(g, at, v) {
      px(g);
      const P = [[42, 96], [112, 40], [112, 152], [186, 96], [186, 196]], E = [[0, 1], [0, 2], [1, 2], [1, 3], [2, 3], [2, 4], [3, 4]], end = at(6), s = end ? v.s : 0, row = [range(5).map((i) => +(i === s))];
      for (let k = 1; k < 9; k++) row.push(range(5).map((i) => sum(near(E, i).map(([j]) => row[k - 1][j]))));
      const t = end ? v.k * at(6) : at(2) + at(3) + 2 * at(5), k = Math.min(7, Math.floor(t + 1e-9)), f = t - k, show = at(1), M = at(4), lift = 30;
      E.forEach(([a, b]) => link(g, P[a], P[b].map((x, i) => mix(P[a][i], x, at(0)))));
      if (f > 0) for (const [a, b] of E) for (const [u, w] of [[a, b], [b, a]]) if (row[k][u]) g.dot(mix(P[u], P[w], f), { c: 'yellow', r: 4.5, o: Math.min(1, 6 * f * (1 - f) + 0.2) });
      P.forEach((p, i) => { const now = row[f > 0.85 ? k + 1 : k][i]; node(g, show > 0.5 ? String(now) : letter(i), p, { c: now && show > 0.5 ? 'yellow' : 'blue', r: 15, o: at(0) }); say(g, letter(i), p[0] + (i === 0 ? -24 : i === 3 ? 14 : 0), p[1] + (i === 1 ? -25 : i === 3 ? -23 : i ? 27 : 0), { c: 'blue', o: show }); });
      const n = f > 0.85 ? k + 1 : k; say(g, `${n} step${n === 1 ? '' : 's'}`, 112, 244, { c: 'yellow', o: show, size: 16, bold: true });
      const X = 236, Y = 72, w = 21; for (const i of range(5)) for (const j of range(5)) { const on = near(E, i).some((e) => e[0] === j); say(g, on ? '1' : '0', X + 10 + j * w, Y + i * lift, { c: on ? 'ink' : 'faint', o: M, size: 14 }); }
      range(5).forEach((i) => { say(g, letter(i), X - 14, Y + i * lift, { c: 'blue', o: M, size: 12 }); say(g, String(row[n][i]), 372, Y + i * lift, { c: 'yellow', o: M, size: 14, align: 'center' }); });
      g.line([[X - 2, Y - 14], [X - 6, Y - 14], [X - 6, Y + 134], [X - 2, Y + 134]], { c: 'soft', o: M, w: 1.5 }); g.line([[X + 108, Y - 14], [X + 112, Y - 14], [X + 112, Y + 134], [X + 108, Y + 134]], { c: 'soft', o: M, w: 1.5 });
      g.tex('A', [X + 52, 38], { o: M }); say(g, 'counts', 368, 38, { c: 'yellow', o: M, size: 12 });
      g.tex(end ? `(A^{${v.k}})_{${letter(s)}E} = ${row[v.k][4]}` : '(A^4)_{AE} = ' + row[4][4], [300, 252], { c: 'yellow', o: during(at(5), 0.8, 1) });
    },
  },
  2: {
    title: 'Why the first way found is the shortest',
    beats: [
      { say: 'Every road on this map takes one minute. How far is each junction from A?' },
      { say: 'Pour water in at A. After one minute it has reached every neighbour of A.' },
      { say: 'Each minute it runs one road further, starting only from junctions it has just reached.', move: 3.4 },
      { say: 'Slide the junctions into columns, by the minute they got wet.', move: 3.4 },
      { say: 'No road can jump over a column. The red one would have wetted its far end earlier.' },
      { say: 'So a route to column 3 needs at least 3 roads, and the water used exactly 3. First reached means nearest.' },
      { say: 'Start somewhere else. The columns change, but no road ever skips one.' },
    ],
    controls: [{ id: 's', label: 'start', min: 0, max: 9, step: 1, value: 0, format: letter }],
    draw(g, at, v) {
      px(g);
      const P = [[52, 150], [110, 78], [122, 216], [184, 40], [190, 138], [206, 250], [268, 92], [282, 196], [344, 54], [352, 168]], E = [[0, 1], [0, 2], [1, 3], [1, 4], [2, 4], [2, 5], [3, 6], [4, 6], [4, 7], [5, 7], [3, 8], [6, 8], [7, 9], [6, 7]];
      const s = at(6) ? v.s : 0, { d, up, q } = hops(E, s), col = range(8).map((k) => q.filter((u) => d[u] === k)), wide = Math.max(...Object.values(d)), slide = at(3), t = at(6) ? wide * at(6) : at(1) + at(2) * (wide - 1), Q = range(10).map((i) => { const c = col[d[i]]; return [mix(44, 356, d[i] / wide), 146 + (c.indexOf(i) - (c.length - 1) / 2) * 62]; }), R = P.map((p, i) => mix(p, Q[i], slide));
      range(wide + 1).forEach((k) => { g.rect(mix(44, 356, k / wide) - 24, 28, 48, 236, { c: 'blue', fill: 0.09, w: 0, o: slide }); say(g, `${k} min`, mix(44, 356, k / wide), 280, { c: 'soft', o: slide }); });
      E.forEach(([a, b]) => { link(g, R[a], R[b], { c: 'faint', w: 4, o: at(0) }); for (const [u, w] of [[a, b], [b, a]]) if (d[w] > d[u]) link(g, R[u], R[w], { c: 'blue', w: 4, upto: Math.max(0, Math.min(1, t - d[u])), o: up[w] === u ? 1 : 0.45 }); });
      const last = col[wide][0], bad = at(4) * (1 - at(5)); curve(g, R[0], R[last], 106, { c: 'red', w: 2.5, dash: true, o: bad, upto: at(4) }); say(g, 'cannot exist', 214, 16, { c: 'red', o: bad });
      const way = back(up, at(6) ? last : col[Math.min(3, wide)][0]); way.slice(1).forEach((u, i) => link(g, R[way[i]], R[u], { c: 'yellow', w: 5, upto: at(6) ? seg(at(6), i, way.length - 1) : seg(at(5), i, 3), o: at(5) }));
      R.forEach((p, i) => node(g, letter(i), p, { c: t >= d[i] - 0.02 && at(1) > 0 ? 'blue' : 'soft', o: at(0) }));
    },
  },
  3: {
    title: 'Why depth-first search nests like brackets',
    beats: [
      { say: 'Explore a maze by always going deeper. Only when a room has no new door do you step back.', move: 3.4 },
      { say: 'Give each room a bar that starts when you enter it. The deeper the room, the lower the bar.' },
      { say: 'A bar ends when you leave the room for good. Of the rooms still open, the last one entered is always left first.', move: 3.4 },
      { say: 'So bars lie inside each other or stay apart. Two bars never half overlap, just like brackets.' },
      { say: 'A door back to a room whose bar is still open closes a loop. That’s how the search finds cycles.' },
      { say: 'And no door leads from a finished bar to one that starts later. The search would have gone through it.' },
      { say: 'Move the clock and follow the walk. The open bars are always the path back to the entrance.' },
    ],
    controls: [{ id: 't', label: 'clock', min: 0, max: 16, step: 1, value: 16 }],
    draw(g, at, v) {
      px(g);
      const P = [[46, 70], [120, 34], [120, 112], [196, 34], [270, 34], [196, 112], [270, 112], [344, 70]], E = [[0, 1], [0, 2], [1, 3], [3, 4], [4, 1], [3, 5], [2, 6], [6, 7], [2, 5]];
      const d = {}, f = {}, up = {}, deep = {}; let c = 0; const go = (u) => { d[u] = ++c; for (const [a, b] of E) if (a === u && !(b in d)) { up[b] = u; deep[b] = deep[u] + 1; go(b); } f[u] = ++c; }; deep[0] = 0; go(0);
      const t = at(6) ? v.t * at(6) : 4 * at(0) + 3 * at(1) + 9 * at(2), X = (k) => 24 + k * 21.4, Y = (k) => 176 + k * 25, bars = at(1);
      E.forEach(([a, b]) => { const tree = up[b] === a, back = d[b] < d[a] && f[b] > f[a]; const o = { c: tree && t >= d[b] ? 'blue' : back ? tint('soft', 'red', at(4)) : 'faint', w: tree && t >= d[b] ? 3.5 : 2, o: Math.max(at(0), 0.01) }; if (back || (a === 2 && b === 6)) curve(g, ...between(P[a], P[b], 13), back ? -22 : -24, { ...o, head: true }); else arrow(g, P[a], P[b], o); });
      const no = at(5) * (1 - at(6)); curve(g, ...between(P[4], P[7], 13), -20, { c: 'red', dash: true, o: no, upto: at(5), head: true }); say(g, 'not possible', 342, 26, { c: 'red', o: no });
      P.forEach((p, i) => node(g, letter(i), p, { c: t >= f[i] ? 'blue' : t >= d[i] ? 'yellow' : 'soft', o: 0.25 + 0.75 * at(0) }));
      P.forEach((_, i) => { if (t < d[i]) return; const open = t < f[i], hot = (at(4) * (1 - at(5)) && (i === 1 || i === 4)) || (no && (i === 4 || i === 7)); g.rect(X(d[i] - 1), Y(deep[i]), X(Math.min(t, f[i]) - 1) - X(d[i] - 1) + 8, 20, { c: hot ? 'red' : open ? 'yellow' : 'blue', fill: 0.35, w: 1.5, o: bars }); say(g, letter(i), X(d[i] - 1) + 9, Y(deep[i]) + 10, { o: bars, size: 12, bold: true }); });
      const pair = at(3) * (1 - at(4)); g.line([[X(1), Y(0) - 7], [X(8) + 6, Y(0) - 7]], { c: 'green', w: 3, o: pair, upto: at(3) }); g.line([[X(9), Y(0) - 7], [X(14) + 6, Y(0) - 7]], { c: 'green', w: 3, o: pair, upto: at(3) });
      g.line([[X(t - 1) + 8, 166], [X(t - 1) + 8, 282]], { c: 'ink', w: 1.5, dash: true, o: bars * 0.7 });
    },
  },
  4: {
    title: 'Why a graph without cycles fits on a line',
    beats: [
      { say: 'Seven jobs. An arrow means one must be finished before the other starts. Is there an order that works?' },
      { say: 'Walk backwards along the arrows. With no cycle you can’t repeat a job, so you must stop at one with nothing before it.' },
      { say: 'Do that job first. Lay it on a line and forget its arrows.' },
      { say: 'What’s left still has no cycle, so there’s always another job with nothing before it.', move: 4 },
      { say: 'Now every arrow points right. That’s all a topological order is.' },
      { say: 'One pass from left to right answers questions. A job can start when the latest job before it ends.', move: 3.4 },
      { say: 'The yellow chain decides the total time. Make job D longer and see when it takes over the chain.' },
    ],
    controls: [{ id: 'w', label: 'days for D', min: 1, max: 9, step: 1, value: 2 }],
    draw(g, at, v) {
      px(g);
      const P = [[214, 60], [92, 60], [326, 84], [150, 150], [270, 160], [60, 178], [350, 190]], E = [[1, 0], [1, 5], [0, 2], [0, 3], [5, 3], [3, 4], [2, 4], [2, 6], [4, 6]], days = [3, 2, 4, at(6) ? v.w : 2, 3, 1, 2];
      const order = [], left = new Set(range(7)); while (left.size) { const u = range(7).find((x) => left.has(x) && !E.some(([a, b]) => b === x && left.has(a))); order.push(u); left.delete(u); }
      const start = {}, why = {}; order.forEach((u) => { const pre = E.filter((e) => e[1] === u).map((e) => e[0]); start[u] = Math.max(0, ...pre.map((a) => start[a] + days[a])); why[u] = pre.find((a) => start[a] + days[a] === start[u]); }); const chain = back(why, 6);
      const go = order.map((_, i) => (i ? seg(at(3), i - 1, 6) : at(2))), Q = range(7).map((i) => [40 + order.indexOf(i) * 53, 224]), R = P.map((p, i) => mix(p, Q[i], go[order.indexOf(i)])), taken = (i) => go[order.indexOf(i)], pass = at(5);
      g.line([[20, 224], [380, 224]], { c: 'faint', w: 2, o: at(2) });
      const bow = at(4); E.forEach(([a, b]) => { const gap = order.indexOf(b) - order.indexOf(a), hot = pass * (chain.includes(b) && why[b] === a), c = hot ? tint('soft', 'yellow', pass) : 'soft', dim = 1 - 0.85 * Math.max(taken(a), 0) * (1 - bow); if (bow > 0 && gap > 1) curve(g, ...between(R[a], R[b], 11), 24 * (gap - 0.3) * bow, { c, w: hot ? 3.5 : 2, head: true, o: dim }); else arrow(g, R[a], R[b], { c, w: hot ? 3.5 : 2, o: dim * at(0) }); });
      const trail = [6, 4, 3, 0, 1], walk = at(1) * (1 - at(2)); trail.slice(1).forEach((u, i) => { const [p, q] = between(P[trail[i]], P[u], 15); g.line([p, q], { c: 'green', w: 5, upto: seg(at(1), i, 4), o: walk }); });
      R.forEach((p, i) => { node(g, letter(i), p, { c: chain.includes(i) && pass ? tint('blue', 'yellow', pass) : walk && i === 1 ? tint('blue', 'green', during(at(1), 0.8, 1)) : 'blue', o: at(0) }); say(g, `${days[i]}d`, Q[i][0], 249, { c: 'soft', o: pass, size: 12 }); say(g, `day ${start[i]}`, Q[i][0], 265, { c: chain.includes(i) ? 'yellow' : 'ink', o: seg(pass, order.indexOf(i), 7), size: 12 }); });
      say(g, `finished on day ${start[6] + days[6]}`, 200, 286, { c: 'yellow', bold: true, size: 15, o: during(pass, 0.85, 1) }); runner(g, chain.map((u) => Q[u]), at(6));
    },
  },
  5: {
    title: 'Every directed graph is a chain of knots',
    beats: [
      { say: 'One-way streets. From some corners you can get to each other and back. From others you can’t return.' },
      { say: 'Follow this loop. Everyone on it can reach everyone else on it.' },
      { say: 'Two loops that share a corner join up: go round one, switch at the shared corner, go round the other.' },
      { say: 'Tie each such knot into a single point. These are the strongly connected components.', move: 3.4 },
      { say: 'No loop is left between the points. If there were one, its knots would have been a single knot.' },
      { say: 'So search first from the knot with no way out. The search can’t escape, and finds exactly that knot. Then go upstream.', move: 3.4 },
      { say: 'Pick a corner. What it can reach is its own knot and everything downstream, never upstream.' },
    ],
    controls: [{ id: 's', label: 'from', min: 0, max: 8, step: 1, value: 0, format: letter }],
    draw(g, at, v) {
      px(g);
      const P = [[50, 84], [118, 44], [118, 128], [44, 176], [206, 90], [262, 150], [196, 196], [336, 70], [348, 196]], E = [[0, 1], [1, 2], [2, 0], [2, 3], [3, 0], [1, 4], [4, 5], [5, 6], [6, 4], [3, 6], [4, 7], [5, 8], [7, 8]], knots = [[0, 1, 2, 3], [4, 5, 6], [7], [8]], hue = ['blue', 'green', 'pink', 'yellow'], of = (i) => knots.findIndex((k) => k.includes(i)), C = [[74, 118], [206, 118], [318, 76], [318, 190]];
      const tie = at(3) * (1 - at(6)), R = P.map((p, i) => mix(p, C[of(i)], tie)), next = (u) => E.filter((e) => e[0] === u).map((e) => e[1]), reach = hops(E, at(6) ? v.s : 0, next).q, end = at(6), peel = at(5) * (1 - end);
      E.forEach(([a, b]) => { const same = of(a) === of(b), ring = (same && of(a) === 0 && ((at(1) && [0, 1, 2].includes(a) && [0, 1, 2].includes(b)) || at(2) > 0)), o = at(0) * (same ? 1 - tie : 1); arrow(g, R[a], R[b], { c: end ? (reach.includes(a) ? 'yellow' : 'faint') : ring ? tint('soft', 'blue', at(1)) : 'soft', w: ring || (end && reach.includes(a)) ? 3 : 2, o, r: 15 + 7 * tie }); });
      const loop = [[0, 1, 2, 0], [2, 3, 0, 2]][at(2) > 0 ? 1 : 0], turn = (at(2) || at(1)) * 3, k = Math.min(2, Math.floor(turn)); if (at(1) > 0 && at(3) === 0) g.dot(mix(P[loop[k]], P[loop[k + 1]], turn - k), { c: 'ink', r: 6 });
      const back5 = at(4) * (1 - at(5)); curve(g, ...between(C[3], C[0], 28), 48, { c: 'red', dash: true, w: 2.5, o: back5, upto: at(4), head: true }); say(g, 'would join them all', 196, 276, { c: 'red', o: back5 });
      P.forEach((p, i) => node(g, letter(i), R[i], { c: end ? (reach.includes(i) ? 'yellow' : 'faint') : at(3) > 0 ? tint('soft', hue[of(i)], at(3)) : of(i) === 0 && ((i < 3 && at(1) > 0.5) || (i === 3 && at(2) > 0.5)) ? 'blue' : 'soft', o: at(0) * (1 - tie) }));
      knots.forEach((k, i) => { const done = seg(peel, 3 - i, 4); node(g, k.map(letter).join(''), C[i], { r: 25, c: hue[i], o: tie }); if (peel) g.circle(C[i], 31, { c: 'ink', w: 3, to: 360 * done, o: peel }); say(g, `${4 - i}`, C[i][0] + (i > 1 ? 44 : 0), C[i][1] + (i > 1 ? 0 : 45), { c: 'ink', o: done * peel, bold: true, size: 15 }); });
      say(g, 'search order', 200, 262, { c: 'soft', o: peel }); say(g, `${letter(v.s)} reaches ${reach.length} of 9`, 200, 262, { c: 'yellow', size: 15, bold: true, o: end });
    },
  },
  6: {
    title: 'Why the lightest crossing edge is safe',
    beats: [
      { say: 'Join all the towns with cables as cheaply as possible. The numbers are costs.' },
      { say: 'Split the towns into two groups, any way you like. Some cable has to cross between them.' },
      { say: 'These could. The lightest one costs 3. Claim: a cheapest network can always use it.' },
      { say: 'Suppose a network crosses with 8 instead. Add the 3, and a loop appears. It crosses the line twice.' },
      { say: 'So drop the 8. Everything is still joined, and the bill fell by 5. That proves the claim.' },
      { say: 'Kruskal’s rule uses this again and again. Each cable it accepts is the lightest one leaving some group.', move: 4 },
      { say: 'Raise the price limit. Cables join in order of cost, except those that would close a loop.' },
    ],
    controls: [{ id: 'w', label: 'price up to', min: 0, max: 14, step: 1, value: 14 }],
    draw(g, at, v) {
      px(g);
      const P = [[52, 74], [140, 40], [120, 150], [50, 224], [268, 48], [252, 158], [348, 112], [340, 228], [204, 244]], E = [[0, 1, 4], [0, 2, 7], [1, 2, 5], [2, 3, 2], [0, 3, 9], [1, 4, 8], [2, 5, 3], [3, 8, 11], [4, 6, 6], [4, 5, 10], [5, 6, 12], [5, 7, 13], [6, 7, 1], [5, 8, 14]], T = kruskal(E), left = [0, 1, 2, 3], cross = (e) => left.includes(e[0]) !== left.includes(e[1]);
      const cut = at(1) * (1 - at(5)), limit = at(6) ? v.w * at(6) : 14 * at(5), key = ([a, b]) => `${a}${b}`, L = '25', H = '14', ghost = ['01', '12', '23', '14', '46', '67', '57', '58'], old = at(3) * (1 - at(5)), run = at(5);
      E.forEach((e) => { const k = key(e), a = P[e[0]], b = P[e[1]], x = cross(e) * at(2) * (1 - run); let c = 'faint', w = 2.5, o = at(0); if (x) { c = tint('faint', k === L ? 'green' : 'soft', x); w = 3; } if (old && ghost.includes(k)) { c = 'blue'; w = 5; } if (old && k === L) { c = 'green'; w = 5; } if (old && k === H) { c = tint('blue', 'red', during(at(3), 0.5, 1)); w = 5; o = 1 - 0.85 * at(4); } if (run && T.includes(e) && e[2] <= limit) { c = 'blue'; w = 5; } link(g, a, b, { c, w, o, dash: run > 0 && !T.includes(e) && e[2] <= limit }); beside(g, e[2], a, b, { o: at(0), c: x && k === L ? 'green' : run && T.includes(e) && e[2] <= limit ? 'ink' : 'soft', bold: x && k === L }); });
      g.line([[196, 14], [186, 110], [172, 190], [140, 286]], { c: 'red', w: 2, dash: true, o: cut, upto: at(1) });
      P.forEach((p, i) => node(g, letter(i), p, { c: tint('soft', left.includes(i) ? 'yellow' : 'pink', cut), o: at(0) }));
      say(g, 'red and green both cross the line', 290, 280, { c: 'green', o: during(at(3), 0.6, 1) * (1 - at(4)), size: 12 });
      const on = T.filter((e) => e[2] <= limit); say(g, `total ${sum(on.map((e) => e[2]))}`, 384, 274, { align: 'right', c: 'blue', bold: true, size: 16, o: run });
    },
  },
  7: {
    title: 'Why the nearest open vertex is finished',
    beats: [
      { say: 'These roads have different lengths. We want the shortest distance from A to every town.' },
      { say: 'Turn the roads into pipes and pour water in at A. It runs one unit of length per second in every direction.' },
      { say: 'C gets wet first, after 3 seconds. That’s final. On every other way to C the water is still travelling, so it must be longer.' },
      { say: 'From each wet town the water runs on. The second when a town gets wet is its distance from A.', move: 4.5 },
      { say: 'Dijkstra’s algorithm is this film without the waiting. It jumps from one arrival to the next one.' },
      { say: 'A negative road would ruin it: water would arrive before it left, at a town we had already finished with.' },
      { say: 'Move the clock yourself. Watch which pipe wins the race to each town.' },
    ],
    controls: [{ id: 't', label: 'seconds', min: 0, max: 14, step: 0.1, value: 14, format: one }],
    draw(g, at, v) {
      px(g);
      const P = [[46, 150], [130, 66], [142, 226], [226, 130], [250, 244], [318, 62], [352, 186]], E = [[0, 1, 5], [0, 2, 3], [1, 2, 6], [1, 3, 3], [2, 3, 4], [2, 4, 7], [3, 4, 2], [3, 5, 6], [5, 6, 4], [4, 6, 4], [1, 5, 9]];
      const d = Array(7).fill(1e9), up = {}; d[0] = 0; range(7).forEach(() => E.forEach(([a, b, w]) => { for (const [x, y] of [[a, b], [b, a]]) if (d[x] + w < d[y]) { d[y] = d[x] + w; up[y] = x; } }));
      const jump = at(4) * (1 - at(5)), stops = [...new Set(d)].sort((a, b) => a - b), t = at(6) ? v.t * at(6) : jump ? stops[Math.min(stops.length - 1, Math.floor(jump * stops.length))] : at(4) ? 14 : 2 * at(1) + at(2) + 11 * at(3);
      E.forEach(([a, b, w]) => { link(g, P[a], P[b], { c: 'faint', w: 7, o: at(0) }); for (const [x, y] of [[a, b], [b, a]]) { const f = Math.min(1, (t - d[x]) / w); if (f > 0) link(g, P[x], P[y], { c: 'blue', w: 7, upto: f, o: up[y] === x ? 1 : 0.4 }); } beside(g, w, P[a], P[b], { by: 13, o: at(0) }); });
      const neg = at(5) * (1 - at(6)); curve(g, ...between(P[4], P[2], 14), 26, { c: 'red', w: 3, dash: true, o: neg, upto: at(5), head: true }); say(g, '−9', 194, 282, { c: 'red', bold: true, o: neg });
      P.forEach((p, i) => { const wet = t >= d[i] - 1e-9 && at(1) > 0; node(g, letter(i), p, { c: wet ? (i === 2 && at(2) && !at(3) ? 'yellow' : 'blue') : 'soft', o: at(0) }); say(g, String(d[i]), p[0] + (i === 0 ? -24 : i === 6 ? 24 : 0), p[1] + (i === 0 || i === 6 ? 0 : [1, 5, 3].includes(i) ? -25 : 26), { c: 'yellow', bold: true, size: 15, o: wet ? at(1) : 0 }); });
      say(g, `${one(t)} s`, 384, 276, { align: 'right', c: 'blue', size: 17, bold: true, o: at(1) });
    },
  },
  8: {
    title: 'How an estimate steers the search',
    beats: [
      { say: 'Find the shortest way from S to T, moving between squares that share a side. Grey squares are walls.' },
      { say: 'Without a hint, the search spreads equally in all directions. It has no idea where T is.', move: 3.6 },
      { say: 'Now give every square an estimate: how many steps to T if there were no walls?' },
      { say: 'Add it to the steps already taken. A step towards T changes the sum by 0, a step away adds 2.' },
      { say: 'Always continue from the smallest sum. Squares that lead away from T now have to wait.', move: 3.6 },
      { say: 'The estimate is never too high, so neither is a waiting square’s sum. T came out first, so none of them can lead to a shorter route.' },
      { say: 'Turn the estimate up from nothing to full strength. The route keeps its length, but the search shrinks.' },
    ],
    controls: [{ id: 'h', label: 'estimate', min: 0, max: 1, step: 0.05, value: 1, format: (x) => `${Math.round(x * 100)}%` }],
    draw(g, at, v) {
      px(g);
      const W = 17, H = 12, z = 22, ox = 13, oy = 12, wall = new Set(['7,3', '7,4', '7,5', '7,6', '7,7', '7,8', '8,8', '11,1', '11,2', '11,3', '11,4', '3,8', '4,8', '3,9']), S = [3, 5], T = [13, 6], id = (p) => p.join(), box = (p) => [ox + p[0] * z, oy + p[1] * z], guess = (p) => Math.abs(p[0] - T[0]) + Math.abs(p[1] - T[1]);
      const search = (k) => { const d = { [id(S)]: 0 }, up = {}, open = [S], out = []; while (open.length) { let b = 0; open.forEach((p, i) => { const a = d[id(p)] + k * guess(p) - 1e-6 * d[id(p)], c = d[id(open[b])] + k * guess(open[b]) - 1e-6 * d[id(open[b])]; if (a < c - 1e-12) b = i; }); const [p] = open.splice(b, 1); out.push(p); if (id(p) === id(T)) break; for (const [x, y] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const q = [p[0] + x, p[1] + y]; if (q[0] < 0 || q[1] < 0 || q[0] >= W || q[1] >= H || wall.has(id(q)) || id(q) in d) continue; d[id(q)] = d[id(p)] + 1; up[id(q)] = p; open.push(q); } } const way = [T]; while (up[id(way[0])]) way.unshift(up[id(way[0])]); return { out, way, d }; };
      const wide = search(0), lean = search(at(6) ? v.h : 1), hint = at(2) * (1 - at(4)), late = at(4) > 0, R = late ? lean : wide, n = Math.ceil(R.out.length * (at(6) || (late ? at(4) : at(1))));
      for (const x of range(W)) for (const y of range(H)) g.rect(ox + x * z, oy + y * z, z - 1.5, z - 1.5, { c: wall.has(`${x},${y}`) ? 'soft' : 'faint', fill: wall.has(`${x},${y}`) ? 0.8 : 0.35, w: 0, o: at(0) });
      R.out.slice(0, n).forEach((p) => g.rect(...box(p), z - 1.5, z - 1.5, { c: 'blue', fill: 0.6, w: 0, o: late ? 1 : 1 - 0.75 * at(2) }));
      if (hint) for (const x of range(W)) for (const y of range(H)) if (!wall.has(`${x},${y}`) && `${x},${y}` !== id(S) && `${x},${y}` !== id(T)) say(g, String(guess([x, y])), ox + x * z + 10, oy + y * z + 11, { size: 11, o: hint * (1 - at(3)) * during(at(2), 0, 0.6), c: 'ink' });
      if (at(3) && !late) for (const [q, s, c] of [[[4, 5], '+0', 'green'], [[2, 5], '+2', 'red'], [[3, 6], '+0', 'green'], [[3, 4], '+2', 'red']]) { g.rect(...box(q), z - 1.5, z - 1.5, { c, fill: 0.5, w: 1, o: at(3) }); say(g, s, box(q)[0] + 10, box(q)[1] + 11, { size: 12, bold: true, o: at(3) }); }
      if (at(5)) g.line(lean.way.map((p) => box(p).map((x) => x + 10)), { c: 'yellow', w: 4, upto: at(5), o: at(6) ? during(at(6), 0.9, 1) : 1 });
      for (const [p, s, c] of [[S, 'S', 'green'], [T, 'T', 'pink']]) node(g, s, box(p).map((x) => x + 10), { r: 10, c, o: at(0), size: 12 });
      say(g, `${n} squares searched`, 200, 287, { c: 'blue', o: at(1) * (1 - hint), size: 14, bold: true });
    },
  },
  9: {
    title: 'Opening one stopover at a time',
    beats: [
      { say: 'What’s the cheapest way between every pair of cities? Start strict: direct flights only, no stopovers.' },
      { say: 'Allow stopovers at A, then at B too. Going from A to E through B costs $6 + 16 = 22$, less than the direct 30.', move: 3 },
      { say: 'Open C. A best route either ignores C or passes through it once. So there’s one new sum to try: to C, then on from C.' },
      { say: 'Open D. Both halves, A to D and D to E, use only cities opened earlier. So the table already holds their prices.' },
      { say: 'Open E as well and no restriction is left. Every number in the table is now the true cheapest price.' },
      { say: 'That’s one comparison for each pair and each new stopover. Close some cities again and see which prices rise.' },
    ],
    controls: [{ id: 'k', label: 'open cities', min: 0, max: 5, step: 1, value: 5 }],
    draw(g, at, v) {
      px(g);
      const P = [[30, 186], [92, 74], [118, 224], [160, 140], [206, 62]], E = [[0, 1, 6], [0, 2, 9], [0, 4, 30], [1, 2, 2], [1, 4, 16], [2, 3, 3], [3, 4, 5]], D = [range(5).map((i) => range(5).map((j) => (i === j ? 0 : near(E, i).find((e) => e[0] === j)?.[1] ?? 1e6)))], via = [range(5).map(() => Array(5).fill(-1))];
      range(5).forEach((k) => { const a = D[k]; D.push(a.map((r, i) => r.map((x, j) => Math.min(x, a[i][k] + a[k][j])))); via.push(via[k].map((r, i) => r.map((x, j) => (a[i][k] + a[k][j] < a[i][j] ? k : x)))); });
      const k = at(5) ? v.k : (at(1) > 0.05) + (at(1) > 0.5) + (at(2) > 0.05) + (at(3) > 0.05) + (at(4) > 0.05), beat = [5, 4, 3, 2, 1, 0].find((i) => at(i) > 0) ?? 0, glow = beat === 5 ? 1 : beat === 1 ? (k === 2 ? during(at(1), 0.5, 0.7) : 0) : during(at(beat), 0, 0.3);
      const route = (n, i, j) => { const m = n ? via[n][i][j] : -1; return m < 0 ? [i, j] : [...route(m, i, m).slice(0, -1), ...route(m, m, j)]; }, half = beat === 2 || beat === 3 ? beat : -1, way = route(half === 2 ? 2 : k, 0, 4), sky = bend(P[0], P[4], 92), go = beat === 0 ? at(0) : beat === 1 ? during(at(1), 0.5, 1) : 1;
      E.forEach(([a, b, w]) => { if (a === 0 && b === 4) return; link(g, P[a], P[b], { c: 'faint', w: 3, o: at(0) }); beside(g, w, P[a], P[b], { o: at(0) }); });
      g.line(sky, { c: 'faint', w: 3, o: at(0) }); say(g, '30', 40, 66, { c: 'soft', o: at(0) });
      if (way.length === 2 || (beat === 1 && k < 2)) g.line(sky, { c: 'yellow', w: 4.5, upto: go || 1 });
      else if (half < 0) way.slice(1).forEach((u, i) => link(g, P[way[i]], P[u], { c: 'yellow', w: 5, upto: seg(go, i, way.length - 1) }));
      if (half === 2) way.slice(1).forEach((u, i) => link(g, P[way[i]], P[u], { c: 'yellow', w: 5 }));
      const pts = half > 0 ? [route(half, 0, half), route(half, half, 4)] : [];
      if (half === 3) pts.forEach((p, h) => p.slice(1).forEach((u, i) => link(g, P[p[i]], P[u], { c: h ? 'pink' : 'green', w: 5, upto: seg(during(at(3), h * 0.5, 0.5 + h * 0.5), i, p.length - 1) })));
      P.forEach((p, i) => { const open = i < k; if (open) g.circle(p, 18, { c: 'blue', w: 2 }); node(g, letter(i), p, { c: open ? 'blue' : 'soft', o: at(0) }); });
      if (half === 2) runner(g, [...pts[0], ...pts[1].slice(1)].map((i) => P[i]), at(2), { c: 'green' });
      runner(g, way.length > 2 ? way.map((i) => P[i]) : sky, Math.max(beat === 5 ? at(5) : 0, beat === 4 ? at(4) : 0));
      say(g, k ? `stopovers: ${range(k).map(letter).join(' ')}` : 'no stopovers', 112, 276, { c: k ? 'blue' : 'soft', o: at(0), size: 14 });
      const X = 254, Y = 66, z = 27, was = D[Math.max(0, k - 1)];
      range(5).forEach((i) => { say(g, letter(i), X + 13 + i * z, Y - 13, { c: 'soft', o: at(0), size: 12 }); say(g, letter(i), X - 11, Y + 13 + i * z, { c: 'soft', o: at(0), size: 12 }); range(5).forEach((j) => { const x = D[k][i][j], fresh = k && x < was[i][j] ? glow : 0, to = half > 0 && i === 0 && j === half, from = half > 0 && i === half && j === 4, hot = i === 0 && j === 4; g.rect(X + j * z, Y + i * z, z - 2, z - 2, { c: to ? 'green' : from ? 'pink' : hot || fresh ? 'yellow' : 'faint', fill: to || from ? 0.2 + 0.35 * glow : 0.2 + 0.25 * fresh, w: hot ? 2 : 0.5, o: at(0) }); say(g, x > 1e5 ? '∞' : String(x), X + 12.5 + j * z, Y + 13 + i * z, { size: 12, o: at(0), c: x > 1e5 ? 'soft' : 'ink' }); }); });
      if (half > 0) { const a = D[half][0][half], b = D[half][half][4], old = D[half][0][4]; say(g, `via ${letter(half)}: ${a} + ${b} = ${a + b}`, 320, 224, { o: during(at(half), 0.4, 0.8), size: 14 }); say(g, a + b < old ? `cheaper than ${old}` : `no better than ${old}`, 320, 244, { o: during(at(half), 0.6, 1), c: 'soft' }); }
      say(g, `A to E: ${D[k][0][4]}`, 320, 272, { c: 'yellow', bold: true, size: 15, o: at(0) });
    },
  },
  10: {
    title: 'Which single link can break the network?',
    beats: [
      { say: 'If one cable fails, does the network fall apart? For most cables it doesn’t. We want the ones where it does.' },
      { say: 'Walk through it depth first and hang it from the start, so that each vertex sits under the one it was found from.', move: 3.4 },
      { say: 'The unused cables only ever run up to an ancestor. A sideways one would have been walked earlier.' },
      { say: 'Each of them closes a loop with the tree cables beneath it. Those are safe: cut one and the loop still connects.' },
      { say: 'A tree cable that no loop covers is a bridge. Cut it, and everything below falls off.' },
      { say: 'The yellow number is the highest place a subtree can climb to by one such cable. If that isn’t above its own top, it hangs by a bridge.' },
      { say: 'Move the top end of the pink cable. Each tree cable it stops covering may turn into a bridge.' },
    ],
    controls: [{ id: 'e', label: 'pink cable goes up to', min: 0, max: 2, step: 1, value: 1, format: letter }],
    draw(g, at, v) {
      px(g);
      const P = [[56, 50], [140, 66], [234, 60], [272, 160], [172, 176], [326, 50], [346, 134], [60, 140], [236, 250]], Q = [[190, 26], [190, 74], [190, 122], [128, 170], [128, 218], [244, 170], [244, 218], [310, 122], [128, 266]], tree = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 8], [2, 5], [5, 6], [1, 7]], n = 9, up = {}; tree.forEach(([a, b]) => { up[b] = a; });
      const top = at(6) ? v.e : 1, extra = [[8, 3], [6, 2], [4, top]].filter(([a, b]) => up[a] !== b), hang = at(1), R = P.map((p, i) => mix(p, Q[i], hang)), above = (x) => (x === undefined ? [] : [x, ...above(up[x])]), under = (x) => range(n).filter((y) => above(y).includes(x)), low = range(n).map((x) => Math.min(x, ...extra.filter(([a]) => under(x).includes(a)).map((e) => e[1]))), covered = (b) => low[b] < b, cover = at(3), cut = at(4);
      tree.forEach(([a, b]) => { const safe = covered(b); link(g, R[a], R[b], { c: safe ? tint('soft', 'green', cover) : tint('soft', 'red', cut), w: 4, o: at(0), dash: !safe && cut > 0.5 }); });
      extra.forEach(([a, b], i) => { const side = [54, -62, 100][i] * hang, moved = a === 4; if (!hang) link(g, P[a], P[b], { c: 'soft', w: 4, o: at(0) }); else curve(g, R[a], R[b], side * (a === 4 && b === 0 ? 1.15 : 1), { c: moved ? tint('soft', 'pink', Math.max(at(2), 0)) : tint('soft', 'blue', at(2)), w: 4 }); });
      R.forEach((p, i) => { node(g, letter(i), p, { c: 'soft', o: at(0), size: 12 }); say(g, `${low[i] + 1}`, p[0] + ([2, 5, 6].includes(i) ? -23 : 24), p[1] + (i === 2 ? -9 : i === 1 ? -10 : 1), { c: 'yellow', bold: true, o: at(5), size: 14 }); });
      say(g, 'low', 388, 26, { c: 'yellow', o: at(5), align: 'right', size: 12 }); say(g, 'A is 1, B is 2, …', 388, 42, { c: 'soft', o: at(5), align: 'right', size: 11 });
      runner(g, bend(R[4], R[top], 100 * (top ? 1 : 1.15)), at(6)); const k = tree.filter(([, b]) => !covered(b)).length; say(g, `${k} bridge${k === 1 ? '' : 's'}`, 386, 278, { align: 'right', c: 'red', bold: true, size: 16, o: cut });
    },
  },
  11: {
    title: 'Finding the weakest cut by shrinking at random',
    beats: [
      { say: 'How few cables must be cut to split this network in two? Any split counts, not just one between two chosen points.' },
      { say: 'Here two are enough, the red ones. How could a computer find them without trying every split?' },
      { say: 'Pick any cable at random and pull its two ends together until they are one point.' },
      { say: 'Repeat. Cables inside a blob vanish. When two blobs are left, the cables between them form a cut.', move: 4.5 },
      { say: 'Rewind. Each vertex has at least 2 cables, or cutting it off would be cheaper. With $n$ points, at most 2 cables out of every $n$ are red.', move: 3 },
      { say: 'With $n$ points left, the red pair survives a pull with chance at least $1-\\frac2n$. Multiply those down to 2 points.', move: 4 },
      { say: 'One try succeeds at least once in 28. That sounds poor, but tries are cheap: 100 of them all miss less than 3% of the time.' },
    ],
    controls: [{ id: 's', label: 'try', min: 1, max: 40, step: 1, value: 1 }],
    draw(g, at, v) {
      px(g);
      const P = [[46, 74], [130, 60], [142, 158], [58, 176], [262, 66], [350, 80], [340, 178], [254, 162]], E = [[0, 1], [0, 2], [0, 3], [1, 2], [1, 3], [2, 3], [4, 5], [4, 6], [4, 7], [5, 6], [5, 7], [6, 7], [1, 4], [2, 7]], red = (i) => i > 11;
      const run = (seed) => { const st = [range(8)]; for (const i of shuffled(seeded(seed), range(14))) { const c = st[st.length - 1], [a, b] = E[i].map((x) => c[x]); if (a !== b && new Set(c).size > 2) st.push(c.map((x) => (x === b || x === a ? Math.min(a, b) : x))); } return st; }, crossing = (st) => E.filter(([a, b]) => st[6][a] !== st[6][b]).length;
      const good = range(99).find((s) => crossing(run(s + 1)) === 2) + 1, end = at(6), st = run(end ? v.s : good), T = 6 * (end || at(5) || (at(4) ? 1 - at(4) : at(2) / 6 + (at(3) * 5) / 6)), k = Math.min(5, Math.floor(T)), f = T - k;
      const spot = (c) => range(8).map((i) => { const m = range(8).filter((j) => c[j] === c[i]); return m.reduce((q, j) => [q[0] + P[j][0] / m.length, q[1] + P[j][1] / m.length], [0, 0]); }), A = spot(st[k]), B = spot(st[k + 1]), R = A.map((p, i) => mix(p, B[i], f));
      const bow = (c, i) => { const [a, b] = E[i].map((x) => c[x]); if (a === b) return 0; const same = range(14).filter((j) => { const [x, y] = E[j].map((z) => c[z]); return (x === a && y === b) || (x === b && y === a); }); return (same.indexOf(i) - (same.length - 1) / 2) * 11 * (a < b ? 1 : -1); };
      E.forEach(([a, b], i) => { if (st[k][a] === st[k][b]) return; const gone = st[k + 1][a] === st[k + 1][b], hot = red(i) ? at(1) : 0; curve(g, R[a], R[b], mix(bow(st[k], i), bow(st[k + 1], i), f), { c: tint('soft', 'red', hot), w: hot ? 4 : 2.5, o: at(0) * (gone ? 1 - f : 1) }); });
      const c = f > 0.97 ? st[k + 1] : st[k]; range(8).forEach((i) => { if (c[i] !== i) return; const m = range(8).filter((j) => c[j] === i); node(g, m.map(letter).join(''), R[i], { r: m.length > 1 ? 11 + 3 * m.length : 13, c: 'blue', o: at(0), size: m.length > 5 ? 11 : 13 }); });
      const left = new Set(c).size, n = crossing(st), tally = range(v.s).filter((s) => crossing(run(s + 1)) === 2).length;
      say(g, `${left} points left`, 200, 24, { c: 'soft', o: at(2) * (1 - at(4)) + at(5) }); say(g, '14 cables, 2 of them red', 200, 240, { c: 'red', o: during(at(4), 0.5, 1) * (1 - at(5)) });
      const N = Math.min(6, Math.floor(at(5) * 6 + 0.01)); if (N) g.tex(`${['\\frac68', '\\frac57', '\\frac46', '\\frac35', '\\frac24', '\\frac13'].slice(0, N).join('\\cdot')}${N === 6 ? '=\\frac1{28}' : ''}`, [200, 240], { size: 17, c: 'yellow', o: 1 - end });
      say(g, `try ${v.s}: a cut of ${n}`, 200, 236, { c: n === 2 ? 'red' : 'ink', bold: true, size: 16, o: during(end, 0.8, 1) }); say(g, `${tally} of the first ${v.s} found the cut of 2`, 200, 264, { c: 'soft', o: during(end, 0.8, 1) });
    },
  },
  12: {
    title: 'Why the biggest flow equals the smallest cut',
    beats: [
      { say: 'Pipes lead from S to T. Each number is the most a pipe can carry. How much can get through altogether?' },
      { say: 'Find any route with room and fill it. This one carries 4.', move: 3 },
      { say: 'The top route takes 3 more. After that no forward route has room, and the total is 7.', move: 3 },
      { say: 'But you may also undo. Send 1 to B, and let A keep 1 it was sending there. A passes it on through C. Total 8.', move: 3.6 },
      { say: 'Can we ever do better? Draw a line around S. All flow must cross it, so no flow beats the room of the pipes leading out.', move: 4 },
      { say: 'Now colour all that S can still reach. Every pipe out of that region is full, or we’d have reached further. So the flow equals this cut.' },
      { say: 'No flow is bigger than any cut, and here they’re equal. So both are best. Change two pipes: they stay equal.' },
    ],
    controls: [{ id: 'a', label: 'A to C', min: 0, max: 9, step: 1, value: 4 }, { id: 'b', label: 'B to D', min: 0, max: 9, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), P = [[34, 146], [134, 66], [134, 226], [272, 66], [272, 226], [366, 146]], E = [[0, 1, 7], [0, 2, 5], [1, 3, end ? v.a : 4], [1, 2, 4], [2, 4, end ? v.b : 4], [3, 5, 6], [4, 5, 6]];
      const best = maxflow(E, 0, 5), f = end ? best.f : [4 * at(1) + 3 * at(2), at(3), 3 * at(2) + at(3), 4 * at(1) - at(3), 4 * at(1), 3 * at(2) + at(3), 4 * at(1)];
      const cuts = [[0], [0, 1], [0, 2], [0, 1, 2]], look = at(4) * (1 - at(5)), pick = cuts[Math.min(3, Math.floor(at(4) * 4))], side = at(5) ? best.side : look ? pick : [], glow = at(5) || look;
      E.forEach(([a, b, c], i) => { const [p, q] = between(P[a], P[b], 14), out = side.includes(a) && !side.includes(b); link(g, p, q, { c: 'faint', w: Math.max(1.5, 3.4 * c), o: at(0) }); if (f[i] > 0.02) g.line([p, q], { c: 'blue', w: 3.4 * f[i], o: 0.9 }); if (out && glow && c) { const m = mix(p, q, 0.5), d = far(p, q), u = [(q[1] - p[1]) / d, (p[0] - q[0]) / d]; g.line([[m[0] - 20 * u[0], m[1] - 20 * u[1]], [m[0] + 20 * u[0], m[1] + 20 * u[1]]], { c: 'red', w: 4, o: glow }); } g.arrow(mix(p, q, 0.74), mix(p, q, 0.84), { c: 'ink', w: 1.5, o: at(0) * (c ? 0.8 : 0) }); beside(g, at(1) ? `${Math.round(f[i])}/${c}` : c, P[a], P[b], { by: i === 1 || i === 6 ? -23 : 23, o: at(0), c: out && glow ? 'red' : 'ink', at: out ? 0.34 : 0.5 }); });
      runner(g, [0, 1, 2, 4, 5].map((i) => P[i]), at(1)); runner(g, [0, 1, 3, 5].map((i) => P[i]), at(2)); runner(g, [0, 2, 1, 3, 5].map((i) => P[i]), at(3), { c: 'green' });
      P.forEach((p, i) => node(g, 'SABCDT'[i], p, { r: 14, c: side.includes(i) ? 'yellow' : 'soft', o: at(0) }));
      const cut = sum(E.filter(([a, b]) => side.includes(a) && !side.includes(b)).map((e) => e[2]));
      say(g, `flow ${end ? best.size : Math.round(4 * at(1) + 3 * at(2) + at(3))}`, 150, 282, { c: 'blue', bold: true, size: 16, o: at(1) }); say(g, `cut ${cut}`, 250, 282, { c: 'red', bold: true, size: 16, o: glow });
      runner(g, best.side.length > 1 ? [P[0], P[best.side[1]]] : [P[0], P[0]], end, { c: 'yellow' });
    },
  },
  13: {
    title: 'Finding a flow by letting water run downhill',
    beats: [
      { say: 'Another way to find the biggest flow from S to T. Forget about routes. Open the pipes and let water pile up on the way.' },
      { say: 'Lift S to height 4, the number of points, and open its pipes fully. A now holds more than it passes on.' },
      { say: 'Water may only run down one step at a time. A point that’s stuck gets lifted, just enough to have somewhere to send it.', move: 3.6 },
      { say: 'Whatever can’t reach T keeps being lifted, until it stands above S and runs back.', move: 5 },
      { say: 'Why is the result the biggest flow? The green arrows are all the ways with room left. They may climb, but none drops more than one step. No lift allows that.' },
      { say: 'A route with room from S to T has at most 3 pipes, so it can drop at most 3. But S is 4 above T. No such route is left.' },
      { say: 'Step through it yourself. The yellow numbers show the water waiting at each point.' },
    ],
    controls: [{ id: 'k', label: 'moves', min: 0, max: 10, step: 1, value: 10 }],
    draw(g, at, v) {
      px(g);
      const E = [[0, 1, 6], [1, 2, 4], [1, 3, 1], [2, 3, 2]], log = flood(4, E, 0, 3), n = log.length - 1, X = [62, 146, 262, 340], Y = (h) => 262 - h * 37, end = at(6), start = { h: [0, 0, 0, 0], x: [0, 0, 0, 0], f: [0, 0, 0, 0] };
      const T = end ? Math.min(v.k, n) * end : at(2) * 3 + at(3) * (n - 3), k = Math.min(n - 1, Math.floor(T)), a = at(1) < 1 && !end ? start : log[k], b = at(1) < 1 && !end ? log[0] : log[k + 1], t = at(1) < 1 && !end ? at(1) : T - k, ease = during(t, 0.1, 0.8), h = mix(a.h, b.h, ease), x = mix(a.x, b.x, ease), f = mix(a.f, b.f, ease), P = range(4).map((i) => [X[i], Y(h[i])]), bows = [0, 0, 26, 0];
      range(7).forEach((i) => { g.line([[36, Y(i)], [384, Y(i)]], { c: 'faint', w: 1, o: at(0) }); say(g, String(i), 20, Y(i), { c: 'soft', size: 12, o: at(0) }); });
      E.forEach(([p, q, c], i) => { const B = bend(P[p], P[q], bows[i]); g.line(B, { c: 'soft', w: 2.6 * c, o: 0.35 * at(0) }); if (f[i] > 0.02) g.line(B, { c: 'blue', w: 2.6 * f[i] }); const m = B[12], d = far(P[p], P[q]), u = [(P[q][1] - P[p][1]) / d, (P[p][0] - P[q][0]) / d]; say(g, `${Math.round(f[i])}/${c}`, m[0] + 15 * u[0], m[1] + 15 * u[1], { size: 12, o: at(0) }); });
      if (b.e && t > 0 && t < 1) runner(g, [P[b.e[0]], P[b.e[1]]], ease, { c: 'yellow' });
      const drop = Math.max(at(4) * (1 - at(5)), 0); E.forEach(([p, q, c], i) => { for (const [r, s, ok, h] of [[p, q, f[i] < c - 0.01, bows[i] || 9], [q, p, f[i] > 0.01, i === 2 ? -bows[i] : 9]]) if (drop && ok) curve(g, ...between(P[r], P[s], 15), h, { c: 'green', w: 3, o: drop, upto: at(4), head: true }); });
      P.forEach((p, i) => { node(g, 'SABT'[i], p, { r: 14, c: i === 0 || i === 3 ? 'pink' : 'blue', o: at(0) }); if (i && Math.round(x[i])) say(g, `+${Math.round(x[i])}`, p[0] + (i === 3 ? 28 : 20), p[1] - (i === 3 ? 0 : 20), { c: 'yellow', bold: true, size: 15, o: at(1) }); });
      const gap = at(5) * (1 - end); g.line([[384, Y(0)], [384, mix(Y(0), Y(4), at(5))]], { c: 'red', w: 4, o: gap }); say(g, '4', 372, Y(2), { c: 'red', bold: true, size: 16, o: gap });
      say(g, at(1) < 1 && !end ? log[0].say : (t > 0 ? b : a).say, 210, 288, { c: 'soft', o: at(1) * (1 - at(4)) + end, size: 13 });
    },
  },
  14: {
    title: 'A cheaper plan always hides a cheaper loop',
    beats: [
      { say: 'Take 4 crates from S to T. Wide roads fit more crates. The yellow number is the price per crate.' },
      { say: 'Here is one plan. It costs 25. Is there a cheaper one, and how would you know?' },
      { say: 'Taking a crate off a road is like driving it backwards with a refund. From T back to A gives back 6.' },
      { say: 'Follow this loop: back to A for $-6$, to B for 1, to T for 1. Sending 2 crates round it saves $2 \\times 4$.', move: 3.4 },
      { say: 'Another loop: back to A and S, then over B to T. That’s $-6-1+3+1=-3$. Now the plan costs 14.', move: 3.4 },
      { say: 'Two plans always differ by a bundle of such loops. If a cheaper plan existed, one of its loops would save money. None is left.' },
      { say: 'Change the price from A to T. The best plan changes only when some loop starts to pay off.' },
    ],
    controls: [{ id: 'p', label: 'price A to T', min: 0, max: 8, step: 1, value: 6 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), price = [1, 3, end ? v.p : 6, 1, 1], P = [[40, 146], [196, 50], [196, 242], [360, 146]], E = [[0, 1, 4], [0, 2, 4], [1, 3, 3], [2, 3, 4], [1, 2, 2]], cost = (f) => sum(f.map((x, i) => x * price[i])), plans = range(5).flatMap((x) => range(3).map((y) => [x, 4 - x, x - y, 4 - x + y, y])).filter((f) => f.every((x, i) => x >= 0 && x <= E[i][2])), best = plans.sort((a, b) => cost(a) - cost(b) || b[2] - a[2])[0];
      const F = [[0, 0, 0, 0, 0], [3, 1, 3, 1, 0], [3, 1, 1, 3, 2], [2, 2, 0, 4, 2]], f = end ? best : at(4) ? mix(F[2], F[3], during(at(4), 0.5, 1)) : at(3) ? mix(F[1], F[2], during(at(3), 0.5, 1)) : mix(F[0], F[1], at(1)), sgn = [1, -1, 1, -1, 1];
      E.forEach(([a, b, c], i) => { const [p, q] = between(P[a], P[b], 15); link(g, p, q, { c: 'faint', w: 5 * c, o: at(0) }); if (f[i] > 0.02) g.line([p, q], { c: 'blue', w: 5 * f[i] }); g.arrow(mix(p, q, i === 4 ? 0.3 : 0.66), mix(p, q, i === 4 ? 0.4 : 0.76), { c: 'ink', w: 1.5, o: 0.7 * at(0) }); const d = far(p, q), u = [(q[1] - p[1]) / d, (p[0] - q[0]) / d], m = mix(p, q, i === 4 ? 0.66 : 0.42), k = 25 * sgn[i]; if (i < 2) m[0] -= 21; say(g, String(price[i]), m[0] + k * u[0], m[1] + k * u[1], { c: 'yellow', bold: true, size: 15, o: at(0) }); if (at(1)) say(g, `× ${Math.round(f[i])}`, m[0] + k * u[0] + 21, m[1] + k * u[1], { c: 'blue', o: at(1) }); });
      const undo = at(2) * (1 - at(3)); curve(g, ...between(P[3], P[1], 16), 16, { c: 'green', w: 3, head: true, upto: at(2), o: undo }); say(g, '−6 each', 344, 28, { c: 'green', bold: true, o: undo });
      const loops = [[[3, 1, 2, 3], at(3) * (1 - at(4)), at(3), '−4 each'], [[3, 1, 0, 2, 3], at(4) * (1 - at(5)), at(4), '−3 each']]; loops.forEach(([r, o, t, s]) => { r.slice(1).forEach((u, i) => { const [p, q] = between(P[r[i]], P[u], 16); g.arrow(p, q, { c: 'green', w: 3, o, upto: seg(during(t, 0, 0.5), i, r.length - 1) }); }); runner(g, r.map((i) => P[i]), during(t, 0.5, 1), { c: 'green', r: 7 }); say(g, s, 344, 28, { c: 'green', bold: true, o: during(t, 0.4, 0.6) * (o ? 1 : 0), size: 15 }); });
      P.forEach((p, i) => node(g, 'SABT'[i], p, { r: 14, c: i % 3 ? 'soft' : 'pink', o: at(0) }));
      const why = at(5) * (1 - end); if (why) [[0, 1, 2, 0], [1, 3, 2, 1]].forEach((r) => runner(g, r.map((i) => P[i]), at(5), { c: 'soft' })); if (end) runner(g, best[2] ? [P[0], P[1], P[3]] : best[4] ? [P[0], P[1], P[2], P[3]] : [P[0], P[2], P[3]], end);
      say(g, `total ${Math.round(cost(f))}`, 384, 280, { align: 'right', c: 'blue', bold: true, size: 17, o: at(1) });
    },
  },
  15: {
    title: 'How to make room for one more pair',
    beats: [
      { say: 'Five people and five jobs. A line means the person can do the job. Fill as many jobs as you can, one person each.' },
      { say: 'Going quickly from the top, A, C and E each take their first free job. Now B is stuck, because job 1 is gone.' },
      { say: 'Ask around. B wants 1, held by A. A could do 2, held by C. C could do 3, held by E. And E could do 4, which is free.', move: 4 },
      { say: 'Everyone on this path moves over by one. The path starts and ends with someone free, so it gains exactly one pair.' },
      { say: 'Try the same for D. Jobs 1 and 2 lead only to B and A, who also want only 1 and 2. The search closes on itself.', move: 3.2 },
      { say: 'And that proves it can’t be done: three people share two jobs, so one of them always misses out. Four pairs is the most.' },
      { say: 'Teach D one more job. It helps only if it leads out of the red group.' },
    ],
    controls: [{ id: 'd', label: 'D can also do job', min: 1, max: 5, step: 1, value: 2 }],
    draw(g, at, v) {
      px(g);
      const L = (i) => [112, 40 + i * 54], R = (j) => [288, 40 + j * 54], end = at(6), adj = [[0, 1], [0], [1, 2], [0, 1], [2, 3, 4]]; if (end && !adj[3].includes(v.d - 1)) adj[3].push(v.d - 1);
      const m0 = { 0: 0, 1: 2, 2: 4 }, m1 = { 0: 1, 1: 0, 2: 2, 3: 4 }, m2 = match([adj[0], adj[1], adj[2], adj[4], adj[3]].map((a) => a)), names = [0, 1, 2, 4, 3], fin = Object.fromEntries(Object.entries(m2).map(([j, k]) => [j, names[k]])), swap = at(3), has = (m, i, j) => m[j] === i;
      const lonely = range(5).find((i) => !Object.values(fin).includes(i)), stuckP = new Set(lonely === undefined ? [] : [lonely]), stuckJ = new Set(); if (end) for (const i of stuckP) adj[i].forEach((j) => { stuckJ.add(j); stuckP.add(fin[j]); }); else if (at(4)) { [3, 1, 0].forEach((i) => stuckP.add(i)); [0, 1].forEach((j) => stuckJ.add(j)); }
      const group = at(4);
      adj.forEach((a, i) => a.forEach((j) => { const on = end ? +has(fin, i, j) : has(m0, i, j) && has(m1, i, j) ? at(1) : has(m0, i, j) ? at(1) * (1 - swap) : has(m1, i, j) ? swap : 0, fresh = end && i === 3 && j === v.d - 1 && j > 1; link(g, L(i), R(j), { c: fresh && !on ? 'green' : 'soft', w: 2, o: (fresh ? 1 : 0.6) * at(0) }); link(g, L(i), R(j), { c: 'yellow', w: 6, o: on }); }));
      const path = [L(1), R(0), L(0), R(1), L(2), R(2), L(4), R(3)], glow = at(2) * (1 - during(swap, 0.7, 1)); path.slice(1).forEach((p, i) => g.line([path[i], p], { c: 'green', w: 3, dash: i % 2 === 0, upto: seg(at(2), i, 7), o: glow })); runner(g, path, at(2), { c: 'green' });
      const D = [L(3), R(0), L(1), R(0), L(3), R(1), L(0), R(0)]; if (!end) { D.slice(1).forEach((p, i) => g.line([D[i], p], { c: 'red', w: 3, upto: seg(at(4), i, 7), o: group * (1 - at(5)) })); runner(g, D, at(4), { c: 'red' }); }
      if (end) runner(g, [L(3), R(v.d - 1)], end, { c: 'green' });
      range(5).forEach((i) => { const hit = group && stuckP.has(i), hitJ = group && stuckJ.has(i); node(g, letter(i), L(i), { c: hit ? tint('blue', 'red', group) : 'blue', o: at(0) }); node(g, String(i + 1), R(i), { c: hitJ ? tint('pink', 'red', group) : 'pink', o: at(0) }); });
      say(g, 'people', 50, 40, { c: 'blue', o: at(0) }); say(g, 'jobs', 344, 40, { c: 'pink', o: at(0) });
      const count = end ? Object.keys(fin).length : 3 + (swap > 0.5); say(g, `${count} pairs`, 350, 256, { c: 'yellow', bold: true, size: 16, o: at(1) });
      const o = at(5) * (stuckP.size ? 1 : 0); if (o) { say(g, `${stuckP.size} people`, 46, 148, { c: 'red', bold: true, o }); say(g, `${stuckJ.size} job${stuckJ.size === 1 ? '' : 's'}`, 346, 148, { c: 'red', bold: true, o }); }
    },
  },
  16: {
    title: 'Subtract your way to the cheapest assignment',
    beats: [
      { say: 'Three workers, three jobs, and what each would charge. Give every worker a different job as cheaply as possible.' },
      { say: 'Take the same amount off a whole row. Every assignment uses that row once, so all of them get cheaper by that amount.' },
      { say: 'So the best choice stays the best. Do this until each row has a 0, then do the same with the columns.' },
      { say: 'If the zeros now gave everyone a different job, we’d be done. But A and B both have their only 0 at job 2.' },
      { say: 'Take 1 more off rows A and B, and put 1 back on column 2. Nothing goes below 0, and a new 0 appears.', move: 3 },
      { say: 'Now the zeros give a full assignment. Every number is 0 or more, so none can beat it. The amount taken off, 5, is its price.' },
      { say: 'Change what A charges for job 1. There’s always a set of deductions that leaves the best assignment on zeros.' },
    ],
    controls: [{ id: 'c', label: 'A for job 1', min: 0, max: 9, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), C = [[end ? v.c : 4, 1, 3], [2, 0, 5], [3, 2, 2]], best = perms([0, 1, 2]).sort((p, q) => sum(p.map((j, i) => C[i][j])) - sum(q.map((j, i) => C[i][j])))[0], u = [0, 0, 0]; range(4).forEach(() => range(3).forEach((i) => range(3).forEach((k) => { u[i] = Math.min(u[i], u[k] + C[i][best[k]] - C[k][best[k]]); })));
      const low = Math.min(...u); range(3).forEach((i) => { u[i] -= low; }); const w = range(3).map((j) => { const k = best.indexOf(j); return C[k][j] - u[k]; }), row = end ? u.map((x) => x * end) : [1 * at(1) + at(4), at(4), 2 * at(2)], col = end ? w.map((x) => x * end) : [during(at(2), 0.5, 1), -at(4), 0], X = 74, Y = 66, z = 58, pick = at(5), swapIn = end || pick;
      range(3).forEach((i) => { node(g, letter(i), [40, Y + 27 + i * z], { c: 'blue', o: at(0) }); node(g, String(i + 1), [X + 27 + i * z, 38], { c: 'pink', o: at(0) }); });
      const stuck = at(3) * (1 - at(4));
      C.forEach((r, i) => r.forEach((c, j) => { const x = c - row[i] - col[j], zero = Math.abs(x) < 0.01, ring = swapIn && best[i] === j, bad = stuck && i < 2 && j === 1; g.rect(X + j * z, Y + i * z, z - 4, z - 4, { c: ring ? 'yellow' : bad ? 'red' : zero ? 'green' : 'faint', fill: ring ? 0.2 + 0.35 * swapIn : bad ? 0.2 + 0.3 * stuck : zero ? 0.35 : 0.3, w: ring || bad ? 2.5 : 1, o: at(0) }); say(g, one(Math.max(0, x)), X + 27 + j * z, Y + 27 + i * z, { size: 20, bold: true, o: at(0) }); if (at(1)) say(g, String(c), X + 44 + j * z, Y + 12 + i * z, { size: 11, c: ring ? 'ink' : 'soft', o: at(1) }); }));
      const tag = (x) => (Math.abs(x) < 0.01 ? '' : x > 0 ? `−${one(x)}` : `+${one(-x)}`);
      row.forEach((x, i) => { if (tag(x)) say(g, tag(x), X + 3 * z + 16, Y + 27 + i * z, { c: 'green', bold: true, size: 15 }); }); col.forEach((x, j) => { if (tag(x)) say(g, tag(x), X + 27 + j * z, Y + 3 * z + 12, { c: 'green', bold: true, size: 15 }); });
      say(g, 'taken off', 336, 92, { c: 'green', o: at(1) }); say(g, one(sum(row) + sum(col)), 336, 120, { c: 'green', bold: true, size: 24, o: at(1) }); say(g, 'cheapest', 336, 176, { c: 'yellow', o: pick }); say(g, String(sum(best.map((j, i) => C[i][j]))), 336, 204, { c: 'yellow', bold: true, size: 24, o: pick });
      say(g, `${best.map((j, i) => `${letter(i)}${j + 1}`).join('  ')}`, 162, 274, { c: 'yellow', o: pick, size: 15 });
    },
  },
  17: {
    title: 'Why an odd loop can be shrunk to a point',
    beats: [
      { say: 'Here anyone may pair up with anyone they’re joined to. Thick lines are pairs. S and T are still alone. Can one more pair be made?' },
      { say: 'We need a path that switches between thin and thick lines. From S go to A, B, C. The next line must be thick, so C can’t lead to T.', move: 3.4 },
      { say: 'Go round the loop the other way: B, F, E, D, C. Now we arrive at C by a thick line, and may leave by the thin one to T.', move: 3.8 },
      { say: 'An odd loop always allows this. Whichever point you want, one of the two directions arrives there by a thick line.', move: 4 },
      { say: 'So what happens inside the loop doesn’t matter. Shrink it to one point, and look for a path in the smaller graph.', move: 3 },
      { say: 'Found one: S, A, loop, T. Open the loop again, take the direction that fits, and swap thick and thin.', move: 5 },
      { say: 'Join T to another point of the loop. The path may turn the other way, but there’s always one, and it always adds a pair.' },
    ],
    controls: [{ id: 'x', label: 'T is joined to', min: 0, max: 4, step: 1, value: 1, format: (i) => 'BCDEF'[i] }],
    draw(g, at, v) {
      px(g);
      const end = at(6), x = end ? v.x : 1, C = [252, 150], spin = (k, r) => { const a = ((180 + 72 * k) * Math.PI) / 180; return [C[0] + r * Math.cos(a), C[1] + r * Math.sin(a)]; }, tie = at(4) * (1 - during(at(5), 0, 0.25)), base = [[58, 150], [114, 150], ...range(5).map((k) => spin(k, 76)), x ? spin(x, 136) : [134, 236]], blob = [[58, 150], [114, 150], ...range(5).map(() => C), base[7]], P = base.map((p, i) => mix(p, blob[i], tie)), names = 'SABCDEFT';
      const thick = [[1, 2], [3, 4], [5, 6]], thin = [[0, 1], [2, 3], [4, 5], [6, 2], [2 + x, 7]], round = (k) => (k % 2 ? [0, 4, 3, 2, 1].slice(0, 6 - k) : range(k + 1)).map((i) => i + 2), path = [0, 1, ...round(x), 7], on = path.slice(1).map((u, i) => [Math.min(u, path[i]), Math.max(u, path[i])].join());
      const swap = end ? during(end, 0.6, 1) : during(at(5), 0.75, 1), trace = end ? during(end, 0, 0.6) : during(at(5), 0.3, 0.75), key = (e) => [Math.min(...e), Math.max(...e)].join();
      [...thin, ...thick].forEach((e, i) => { const was = i >= thin.length ? 1 : 0, now = on.includes(key(e)) ? 1 - was : was, t = mix(was, now, swap); link(g, P[e[0]], P[e[1]], { c: tint('soft', 'yellow', t), w: 2 + 5 * t, o: at(0) }); });
      const walk = (p, t, c, o = 1) => { p.slice(1).forEach((u, i) => link(g, P[p[i]], P[u], { c, w: 3, upto: seg(t, i, p.length - 1), o })); runner(g, p.map((i) => P[i]), t, { c }); };
      walk([0, 1, 2, 3, 4], at(1), 'red', 1 - at(2)); walk([0, 1, 2, 6, 5, 4, 3, 7], at(2), 'green', 1 - at(3)); walk(path, trace, 'green', 1 - swap);
      const tour = at(3) * (1 - at(4)); if (tour) { const k = Math.min(3, Math.floor(at(3) * 4)), t = at(3) * 4 - k; walk(round(k + 1), Math.min(1, t * 1.3), 'green', 1); }
      if (at(4) && at(4) === 1 && !at(5)) walk([0, 1, 2, 7], 1, 'green', 1);
      g.circle(C, 26, { c: 'blue', fill: 0.9, o: during(tie, 0.6, 1) });
      P.forEach((p, i) => node(g, names[i], p, { c: i % 7 ? 'blue' : swap > 0.7 ? 'yellow' : 'pink', o: at(0) * (i > 1 && i < 7 ? 1 - during(tie, 0.7, 1) : 1) })); say(g, 'loop', C, 0, { o: 0 }); g.text('loop', C, { size: 13, bold: true, c: 'back', o: during(tie, 0.8, 1) });
      say(g, `${swap > 0.7 ? 4 : 3} pairs`, 60, 34, { c: 'yellow', bold: true, size: 16, o: at(0) });
    },
  },
  18: {
    title: 'Choosing projects with a pair of scissors',
    beats: [
      { say: 'Each project earns the amount shown, but needs certain tools. Each tool costs money once, however many projects use it.' },
      { say: 'Which projects should you take? Trying all 8 sets works here. With 100 projects it never would.' },
      { say: 'Turn it into pipes. S feeds each project with what it earns, and each tool drains to T with what it costs.' },
      { say: 'A project needing a tool gets a pipe too strong to cut. Now cut S off from T as cheaply as you can.' },
      { say: 'Each red cut is a loss: above, you give up a project’s earnings. Below, you pay for a tool. The strong links stop you using a tool without paying.' },
      { say: 'So the cheapest cut loses the least. Everything earned minus the cut is the best profit, and a flow finds it.' },
      { say: 'Change the price of tool 2. At some price the projects stop paying for it, and the red cuts jump to the top.' },
    ],
    controls: [{ id: 'c', label: 'tool 2 costs', min: 0, max: 12, step: 1, value: 6 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), gain = [8, 5, 4], cost = [5, end ? v.c : 6, 5], need = [[0, 0], [0, 1], [1, 1], [2, 2], [2, 1]], X = [104, 200, 296], pipes = at(2), S = [200, 24], T = [200, 276], A = (i) => [X[i], 92], B = (j) => [X[j], 204], sets = range(8).map((m) => { const p = range(3).filter((i) => (m >> i) & 1), t = [...new Set(need.filter(([i]) => p.includes(i)).map((e) => e[1]))]; return { p, t, net: sum(p.map((i) => gain[i])) - sum(t.map((j) => cost[j])) }; }), best = [...sets].sort((a, b) => b.net - a.net || a.p.length - b.p.length)[0];
      const trying = at(1) * (1 - at(2)), now = trying && at(1) < 1 ? sets[Math.min(7, Math.floor(at(1) * 8))] : null, cut = at(3), told = at(4), shown = now ?? (cut ? best : null);
      need.forEach(([i, j]) => { const hot = shown?.p.includes(i); link(g, A(i), B(j), { c: hot ? 'yellow' : 'soft', w: 2 + 5 * cut, o: at(0) * (hot ? 1 : 0.7 - 0.3 * cut) }); });
      range(3).forEach((i) => { const lose = cut && !best.p.includes(i), buy = cut && best.t.includes(i); link(g, S, A(i), { c: 'blue', w: 1.6 * gain[i], o: pipes * 0.7 }); link(g, B(i), T, { c: 'pink', w: Math.max(1, 1.6 * cost[i]), o: pipes * 0.7 }); for (const [on, p, q] of [[lose, S, A(i)], [buy, B(i), T]]) if (on) { const m = mix(p, q, 0.5), d = far(p, q), u = [(q[1] - p[1]) / d, (p[0] - q[0]) / d], h = 17 * during(cut, 0.3, 1); g.line([[m[0] - h * u[0], m[1] - h * u[1]], [m[0] + h * u[0], m[1] + h * u[1]]], { c: 'red', w: 4 }); } });
      node(g, 'S', S, { c: 'soft', o: pipes }); node(g, 'T', T, { c: 'soft', o: pipes });
      range(3).forEach((i) => { const inP = shown?.p.includes(i), inT = shown?.t.includes(i); node(g, letter(i), A(i), { r: 15, c: inP ? 'yellow' : 'blue', o: at(0) }); node(g, String(i + 1), B(i), { r: 15, c: inT ? 'yellow' : 'pink', o: at(0) }); say(g, `+${gain[i]}`, X[i] + (i === 0 ? -32 : 32), 92, { c: 'blue', bold: true, size: 15, o: at(0) }); say(g, `−${cost[i]}`, X[i] + (i === 0 ? -32 : 32), 204, { c: 'pink', bold: true, size: 15, o: at(0) }); });
      say(g, 'projects', 34, 62, { c: 'blue', o: at(0) * (1 - pipes), size: 12 }); say(g, 'tools', 34, 234, { c: 'pink', o: at(0) * (1 - pipes), size: 12 });
      if (now) say(g, `${now.p.length ? now.p.map(letter).join(' and ') : 'nothing'}: profit ${String(now.net).replace('-', '−')}`, 200, 262, { c: 'yellow', bold: true, size: 15 });
      const lost = sum(gain) - best.net; say(g, 'lost', 40, 128, { c: 'red', o: told }); say(g, String(lost), 40, 152, { c: 'red', bold: true, size: 22, o: told }); say(g, 'profit', 360, 128, { c: 'yellow', o: at(5) }); say(g, `${sum(gain)} − ${lost} = ${best.net}`, 352, 152, { c: 'yellow', bold: true, size: 14, o: at(5) });
      if (told && !at(5)) { const e = [...range(3).filter((i) => !best.p.includes(i)).map((i) => mix(S, A(i), 0.5)), ...best.t.map((j) => mix(B(j), T, 0.5))]; e.forEach((p) => g.circle(p, 6 + 18 * told, { c: 'red', w: 2, o: 4 * told * (1 - told) })); }
      if (end) runner(g, [S, A(0), B(1), T], end, { c: 'blue' });
    },
  },
  19: {
    title: 'Few chains on any way to the root',
    beats: [
      { say: 'Many questions about a tree concern the way from a point up to the root. In a big tree that way can be long.' },
      { say: 'Write in each point how many points hang from it, counting the point itself.' },
      { say: 'At every point, paint the line to its biggest child. The painted lines join up into chains.', move: 3 },
      { say: 'Lay the chains side by side in one array. Each chain is one unbroken stretch, which can be handled in a single step.', move: 3.4 },
      { say: 'Now walk up. A thin line means some neighbouring branch is at least as big as yours. So passing one at least doubles the size.', move: 3.6 },
      { say: 'Starting from 1, a size can double only 4 times before it passes 16. So no walk up meets more than 4 thin lines.' },
      { say: 'Choose where to start. In general, $n$ points give at most $\\log_2 n$ thin lines, however deep the tree is.' },
    ],
    controls: [{ id: 'u', label: 'start', min: 1, max: 15, step: 1, value: 8, format: (i) => 'ABCDEFGHIJKLMNOP'[i] }],
    draw(g, at, v) {
      px(g);
      const up = [-1, 0, 0, 2, 2, 3, 3, 4, 4, 1, 9, 10, 10, 11, 12, 9], { P, kids, size, deep, E } = hang(up, [34, 366, 24, 196]), heavy = kids.map((k) => (k.length ? k.reduce((a, b) => (size[b] > size[a] ? b : a)) : -1)), order = []; const go = (u) => { for (let x = u; x >= 0; x = heavy[x]) order.push(x); for (let x = u; x >= 0; x = heavy[x]) kids[x].filter((c) => c !== heavy[x]).forEach(go); }; go(0);
      const end = at(6), u = end ? v.u : at(1) ? 8 : 13, way = rise(up, u), thin = way.slice(0, -1).filter((x) => heavy[up[x]] !== x), T = end || at(4), paint = at(2), row = at(3), w = 22, cell = (i) => [24 + order.indexOf(i) * w, 246];
      E.forEach(([a, b]) => { const h = heavy[a] === b; link(g, P[a], P[b], { c: h ? tint('soft', 'blue', during(paint, deep[a] / 7, deep[a] / 7 + 0.3)) : 'soft', w: h ? 2 + 5 * paint : 2, o: at(0) * (h || !paint ? 1 : 0.8) }); });
      const show = at(4); way.slice(0, -1).forEach((x, i) => { const t = seg(T, i, way.length - 1), isThin = thin.includes(x); link(g, P[x], P[up[x]], { c: isThin ? 'red' : 'yellow', w: isThin ? 4 : 3, dash: isThin, upto: t, o: show }); });
      if (at(0) > 0 && !at(1)) runner(g, way.map((i) => P[i]), at(0), { c: 'yellow' }); runner(g, way.map((i) => P[i]), T);
      P.forEach((p, i) => { const walked = show && way.includes(i) && way.indexOf(i) <= T * (way.length - 1); node(g, at(1) > (5 - deep[i]) / 6 ? String(size[i]) : letter(i), p, { r: 12, size: 12, c: walked ? 'yellow' : 'blue', o: at(0) }); });
      order.forEach((i, k) => { const q = cell(i), f = during(row, k / 24, k / 24 + 0.35), hit = show && way.includes(i), first = k === 0 || heavy[up[i]] !== i, p = mix([P[i][0] - 9, P[i][1] - 9], q, f); g.rect(p[0], p[1], w - 2, 22, { c: hit ? 'yellow' : 'blue', fill: hit ? 0.5 : 0.25, w: 1, o: f }); say(g, String(size[i]), p[0] + 10, p[1] + 11, { size: 12, o: during(f, 0.5, 1) }); if (first) g.line([[q[0] - 1, 240], [q[0] - 1, 274]], { c: 'ink', w: 2, o: during(row, 0.8, 1) }); });
      const steps = [size[u], ...thin.map((x) => size[up[x]])].map(String), doubled = thin.length ? `sizes at thin lines: ${thin.map((x) => `${size[x]} to ${size[up[x]]}`).join(', ')}` : 'one single chain'; if (steps) say(g, doubled, 200, 226, { c: 'red', o: during(T, 0.8, 1), size: 13 });
      say(g, `${thin.length} thin line${thin.length === 1 ? '' : 's'}, at most 4`, 200, 288, { c: 'ink', bold: true, o: at(5), size: 14 });
    },
  },
  20: {
    title: 'The point that splits a tree fairly',
    beats: [
      { say: 'We want to cut this tree of 15 points into small parts by removing one point. Which point is best?' },
      { say: 'Try K. The biggest part left has 12 points, so that hardly helps.' },
      { say: 'Step towards the biggest part. It holds over half, so all that’s behind you now is less than half. Keep stepping.', move: 3.6 },
      { say: 'At E no part is over half. The walk had to stop, since it can never turn back. So every tree has such a centroid.' },
      { say: 'Any path in the tree either runs through E or stays inside one part. Handle those through E, then each part on its own.', move: 3.4 },
      { say: 'Do the same to each part. Parts at least halve every round, so 15 points take at most 4 rounds. Numbers show the round.', move: 3.4 },
      { say: 'Remove any point you like. Only the centroid keeps every part down to 7 or fewer.' },
    ],
    controls: [{ id: 'u', label: 'remove', min: 0, max: 14, step: 1, value: 4, format: letter }],
    draw(g, at, v) {
      px(g);
      const P = [[44, 48], [108, 100], [44, 154], [112, 196], [186, 100], [192, 34], [262, 132], [246, 200], [190, 250], [306, 246], [318, 80], [366, 34], [370, 126], [172, 168], [48, 226]], E = [[0, 1], [1, 2], [2, 3], [2, 14], [1, 4], [4, 5], [4, 6], [4, 13], [6, 7], [7, 8], [7, 9], [6, 10], [10, 11], [10, 12]], all = range(15), hue = ['blue', 'green', 'pink', 'soft'];
      const parts = (V, u) => pieces(V.filter((x) => x !== u), E.filter(([a, b]) => a !== u && b !== u && V.includes(a) && V.includes(b))).sort((a, b) => b.length - a.length), big = (V, u) => parts(V, u)[0]?.length ?? 0, round = Array(15).fill(0), split = (V, r) => { const c = V.reduce((a, b) => (big(V, b) < big(V, a) ? b : a)); round[c] = r; parts(V, c).forEach((p) => split(p, r + 1)); }; split(all, 1);
      const end = at(6), trail = [10, 6, 4], step = at(2) * 2, here = end ? v.u : at(2) ? trail[Math.min(2, Math.floor(step + 0.05))] : 10, deep = at(5) * (1 - end), cut = at(1), now = cut ? parts(all, here) : [], of = (i) => now.findIndex((p) => p.includes(i)), lvl = deep ? 1 + Math.floor(deep * 3.99) : 0;
      E.forEach(([a, b]) => { const off = deep ? Math.min(round[a], round[b]) <= lvl : cut && (a === here || b === here); link(g, P[a], P[b], { c: off ? 'faint' : 'soft', w: 3, o: at(0), dash: off }); });
      const through = at(4) * (1 - at(5)); if (through) { const A = [3, 2, 1, 4, 6, 7, 9], B = [8, 7, 6, 10, 12]; A.slice(1).forEach((u, i) => link(g, P[A[i]], P[u], { c: 'yellow', w: 6, o: through, upto: seg(during(at(4), 0, 0.5), i, 6) })); B.slice(1).forEach((u, i) => link(g, P[B[i]], P[u], { c: 'ink', w: 4, o: through, upto: seg(during(at(4), 0.5, 1), i, 4) })); }
      all.forEach((i) => { if (deep) { const done = round[i] <= lvl; node(g, done ? String(round[i]) : letter(i), P[i], { c: done ? ['yellow', 'green', 'blue', 'pink'][round[i] - 1] : 'soft' }); return; } const k = of(i); node(g, letter(i), P[i], { c: i === here && cut ? 'yellow' : k < 0 || !cut ? 'soft' : hue[Math.min(3, k)], o: at(0) }); });
      if (at(2) > 0 && at(2) < 1) runner(g, trail.map((i) => P[i]), at(2)); if (cut && cut < 1) g.circle(P[10], 13 + 20 * cut, { c: 'yellow', o: 1 - cut }); if (at(3) && !at(4)) g.circle(P[4], 20, { c: 'yellow', w: 3, to: 360 * at(3) }); if (end > 0 && end < 1) g.circle(P[here], 14 + 20 * end, { c: 'yellow', o: 1 - end });
      say(g, `biggest part: ${big(all, here)}`, 382, 284, { align: 'right', bold: true, size: 16, c: big(all, here) > 7 ? 'red' : 'green', o: cut * (1 - deep) }); say(g, `round ${lvl}`, 382, 284, { align: 'right', bold: true, size: 16, o: deep ? 1 : 0 });
    },
  },
  21: {
    title: 'Turning a subtree into a stretch',
    beats: [
      { say: 'Every point in this tree has a value. We’ll be asked for the total of a point and all below it, again and again.' },
      { say: 'Walk round the tree. The first time you reach a point, write its value at the end of a list.', move: 5 },
      { say: 'Once the walk enters B, it writes only what is below B until it leaves for good. So that subtree is one unbroken stretch.' },
      { say: 'Now the shape of the tree can be forgotten. Remember only where each stretch starts and how long it is.' },
      { say: 'Keep running totals of the list. The total of a stretch is one running total minus another.', move: 3 },
      { say: 'Pick any point. Two look-ups are enough, whatever the size of the subtree.' },
    ],
    controls: [{ id: 'u', label: 'point', min: 0, max: 11, step: 1, value: 1, format: letter }],
    draw(g, at, v) {
      px(g);
      const up = [-1, 0, 0, 0, 1, 1, 3, 3, 5, 5, 7, 7], val = [4, 2, 7, 1, 5, 3, 6, 2, 8, 1, 3, 4], { P, size, tour, pre, E, deep } = hang(up, [40, 360, 24, 156]), end = at(5), u = end ? v.u : 1, spot = (i) => pre.indexOf(i), a = spot(u), b = a + size[u], w = 30, X = 20, Y = 196, walk = at(1), k = walk * (tour.length - 1), seen = (i) => walk > 0 && tour.indexOf(i) <= k + 1e-9, inside = (i) => spot(i) >= a && spot(i) < b, mark = at(2), fold = at(3), tot = at(4), run = pre.map((_, i) => sum(pre.slice(0, i + 1).map((x) => val[x]))), dim = 1 - 0.6 * fold * (1 - end);
      E.forEach(([p, q]) => link(g, P[p], P[q], { c: mark && inside(p) && inside(q) ? tint('soft', 'yellow', mark) : 'soft', w: 2.5, o: at(0) * dim })); runner(g, tour.map((i) => P[i]), walk);
      P.forEach((p, i) => { const c = mark && inside(i) ? tint('blue', 'yellow', mark) : seen(i) ? 'blue' : 'soft'; node(g, String(val[i]), p, { c, o: at(0) * dim }); say(g, letter(i), p[0] + (i === 1 ? -20 : 20), p[1] - (deep[i] === 3 ? -2 : 8), { size: 12, c: 'soft', o: at(0) * dim }); });
      pre.forEach((i, j) => { if (!seen(i)) return; const hot = mark && inside(i); g.rect(X + j * w, Y, w - 2, 28, { c: hot ? tint('blue', 'yellow', mark) : 'blue', fill: hot ? 0.25 + 0.2 * mark : 0.2, w: 1 }); say(g, String(val[i]), X + 14 + j * w, Y + 14, { size: 14, bold: true }); say(g, letter(i), X + 14 + j * w, Y - 10, { size: 12, c: 'soft' }); });
      const x0 = X + a * w, x1 = X + b * w - 2, len = during(fold, 0, 1); g.line([[x0, Y + 37], [mix(x0, x1, len), Y + 37]], { c: 'yellow', w: 3, o: fold * (1 - tot) }); say(g, `starts at place ${a + 1}, length ${size[u]}`, 200, Y + 58, { c: 'yellow', o: during(fold, 0.5, 1) * (1 - tot) });
      run.forEach((x, j) => { const last = j === b - 1, before = j === a - 1; say(g, String(x), X + 14 + j * w, Y + 44, { size: 13, c: last ? 'green' : before ? 'red' : 'soft', bold: last || before, o: seg(tot, j, 14) }); }); say(g, `${letter(u)}: ${run[b - 1]} − ${a ? run[a - 1] : 0} = ${run[b - 1] - (a ? run[a - 1] : 0)}`, 200, 274, { size: 17, bold: true, o: during(tot, 0.8, 1) });
      if (end) g.line([[x0, Y - 22], [mix(x0, x1, end), Y - 22]], { c: 'yellow', w: 3 });
    },
  },
  23: {
    title: 'Where two branches meet, read off a skyline',
    beats: [
      { say: 'Take two points in a tree, H and I. Where do their ways up to the root first meet?' },
      { say: 'Walk round the whole tree, and draw your height at every moment. The root is at the top.', move: 5 },
      { say: 'Mark the first time you’re at H and the first time you’re at I. In between, you had to get from one branch to the other.' },
      { say: 'The only way across is through the point where they meet. So the walk visits it in between.' },
      { say: 'It can’t go any higher. To do that it would have to leave that whole subtree, and it isn’t finished with I yet.' },
      { say: 'So the answer is the highest moment in between. A tree question has become “find the top of a stretch”.' },
      { say: 'Try other pairs. If one point lies above the other, the top of the stretch is that point itself.' },
    ],
    controls: [{ id: 'a', label: 'first', min: 0, max: 9, step: 1, value: 7, format: letter }, { id: 'b', label: 'second', min: 0, max: 9, step: 1, value: 8, format: letter }],
    draw(g, at, v) {
      px(g);
      const up = [-1, 0, 0, 1, 1, 2, 2, 3, 4, 6], { P, tour, deep, E } = hang(up, [60, 340, 22, 132]), end = at(6), a = end ? v.a : 7, b = end ? v.b : 8, n = tour.length, S = tour.map((u, i) => [26 + (348 * i) / (n - 1), 172 + deep[u] * 32]), t = at(1), [i, j] = [tour.indexOf(a), tour.indexOf(b)].sort((x, y) => x - y), stretch = tour.slice(i, j + 1), meet = stretch.reduce((x, y) => (deep[y] < deep[x] ? y : x)), top = i + stretch.indexOf(meet), mark = at(2), cross = at(3), cap = at(4), ans = at(5), show = (x, y) => (end ? 1 : x);
      E.forEach(([p, q]) => link(g, P[p], P[q], { c: 'soft', w: 2.5, o: at(0) }));
      const A = rise(up, a), B = rise(up, b), way = [...A.slice(0, A.indexOf(meet) + 1), ...B.slice(0, B.indexOf(meet)).reverse()]; if (cross) way.slice(1).forEach((u, k) => link(g, P[way[k]], P[u], { c: 'yellow', w: 5, upto: seg(end || cross, k, way.length - 1) }));
      range(4).forEach((d) => g.line([[18, 172 + 32 * d], [382, 172 + 32 * d]], { c: 'faint', w: 1, o: t })); g.line(S, { c: 'blue', w: 3, upto: t, o: t ? 1 : 0 }); runner(g, tour.map((u) => P[u]), t); runner(g, S, t);
      g.rect(S[i][0], 160, mix(0, S[j][0] - S[i][0], mark), 120, { c: 'yellow', fill: 0.12, w: 0, o: mark }); if (mark) g.line(S.slice(i, j + 1), { c: 'yellow', w: 4, upto: end || mark });
      g.line([[S[i][0], S[top][1] - 9], [mix(S[i][0], S[j][0], cap), S[top][1] - 9]], { c: 'red', w: 2.5, dash: true, o: cap });
      P.forEach((p, k) => node(g, letter(k), p, { c: k === meet && ans ? tint('soft', 'yellow', ans) : k === a || k === b ? 'pink' : 'soft', o: at(0) }));
      S.forEach((p, k) => { const here = k === i || k === j, best = k === top; if (!here && !best) return; if (here) node(g, letter(tour[k]), p, { r: 10, size: 12, c: 'pink', o: mark }); if (best && !(here && !ans)) node(g, letter(meet), p, { r: 10, size: 12, c: 'yellow', o: here ? ans : cross }); });
      say(g, `${letter(a)} and ${letter(b)} meet at ${letter(meet)}`, 200, 290, { c: 'yellow', bold: true, o: ans, size: 14 });
    },
  },
  24: {
    title: 'How close is a graph to being a tree?',
    beats: [
      { say: 'Many hard problems are easy on trees. This graph isn’t a tree, but it looks nearly like one. Can that help?' },
      { say: 'Cover it with small overlapping bags. Every point and every line must lie in some bag. Here three points per bag will do.', move: 3.4 },
      { say: 'Join the bags into a tree. All the bags that hold a given point, such as D, must hang together.' },
      { say: 'Then what two neighbouring bags share is a wall. Take out D and E, and the two sides no longer touch.' },
      { say: 'So solve one side and keep just the best result for each choice on the wall. Everything behind it can be forgotten.', move: 3.4 },
      { say: 'Three points allow $2^3=8$ choices. Seven bags cost about $7 \\times 8$ steps, where all 9 points at once have $2^9=512$.' },
      { say: 'Take out a whole bag and see what falls apart. Bags of $w+1$ points mean width $w$: here 2. A tree has width 1.' },
    ],
    controls: [{ id: 'b', label: 'take out bag', min: 1, max: 7, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g);
      const P = [[58, 34], [98, 92], [138, 34], [178, 92], [218, 34], [258, 92], [298, 34], [218, 150], [298, 150]], bags = [[0, 1, 2], [1, 2, 3], [2, 3, 4], [3, 4, 5], [4, 5, 6], [3, 5, 7], [5, 7, 8]], tree = [[0, 1], [1, 2], [2, 3], [3, 4], [3, 5], [5, 6]], Q = [[44, 212], [116, 212], [188, 212], [260, 212], [332, 212], [260, 266], [332, 266]], E = [...new Set(bags.flatMap(([a, b, c]) => [`${a},${b}`, `${b},${c}`, `${a},${c}`]))].map((s) => s.split(',').map(Number)), hue = ['blue', 'green', 'pink', 'yellow', 'blue', 'pink', 'green'], end = at(6);
      const out = end ? bags[v.b - 1] : at(3) * (1 - at(4)) ? [3, 4] : [], gone = end || at(3) * (1 - at(4)), left = pieces(range(9).filter((i) => !out.includes(i)), E.filter((e) => !e.some((x) => out.includes(x)))), of = (i) => left.findIndex((p) => p.includes(i)), order = [0, 1, 2, 4, 6, 5, 3], sweep = at(4) * (1 - at(5)), done = Math.floor(at(4) * 7 + 0.01);
      bags.forEach((b, i) => { const f = during(at(1), i / 9, i / 9 + 0.25), hit = sweep && order.indexOf(i) < done; g.poly(b.map((x) => P[x]), { c: hue[i], fill: hit ? 0.06 : 0.22, w: 0, o: f * (1 - 0.8 * gone) }); });
      E.forEach(([a, b]) => { const cut = gone && (out.includes(a) || out.includes(b)); link(g, P[a], P[b], { c: 'soft', w: 2.5, o: at(0) * (cut ? 1 - 0.85 * gone : 1), dash: !!cut }); });
      P.forEach((p, i) => { const cut = gone && out.includes(i), c = gone && !cut ? tint('soft', ['blue', 'green', 'pink'][of(i) % 3], gone) : i === 3 && at(2) && !at(3) ? 'yellow' : 'soft'; node(g, letter(i), p, { c, o: at(0) * (cut ? 1 - 0.7 * gone : 1) }); });
      tree.forEach(([a, b], i) => link(g, Q[a], Q[b], { c: 'soft', w: 2.5, upto: seg(at(2), i, 6), o: at(2) }));
      bags.forEach((b, i) => { const f = during(at(1), i / 9, i / 9 + 0.25), sun = b.reduce((q, x) => [q[0] + P[x][0] / 3, q[1] + P[x][1] / 3], [0, 0]), c = mix(sun, Q[i], f), hit = sweep && order.indexOf(i) < done, sel = end && i === v.b - 1, hold = at(2) && !at(3) && b.includes(3), wall = at(3) * (1 - at(4)) && (i === 2 || i === 3); g.rect(c[0] - 26, c[1] - 14, 52, 28, { c: sel || hold || wall ? 'yellow' : hue[i], fill: 1, w: 0, o: f }); g.rect(c[0] - 24, c[1] - 12, 48, 24, { c: 'back', fill: sel ? 0.45 : 0.75, w: 0, o: f }); say(g, b.map(letter).join(''), c[0], c[1], { bold: true, o: f * (hit ? 0.75 : 1), size: 14 }); if (end) say(g, String(i + 1), c[0], c[1] - 21, { size: 11, c: 'soft', o: i < 5 ? end : 0 }); if (end && i > 4) say(g, String(i + 1), c[0], c[1] + 21, { size: 11, c: 'soft', o: end }); });
      if (sweep) { const t = at(4) * 7 - 0.5, seq = order.map((i) => Q[i]), k = Math.max(0, Math.min(5, Math.floor(t))); if (t < 6) g.circle(mix(seq[k], seq[k + 1], Math.max(0, Math.min(1, t - k))), 7, { c: 'ink', fill: 1 }); }
      say(g, '8 choices per bag', 118, 268, { c: 'ink', bold: true, size: 14, o: at(5) * (1 - end) }); say(g, `${left.length} part${left.length === 1 ? '' : 's'} left`, 118, 268, { bold: true, size: 15, o: end });
    },
  },
  25: {
    title: 'When only the size of the answer is hard',
    beats: [
      { say: 'Guard every road with 3 cameras, placed at crossings. A road is safe if there’s a camera at one of its ends.' },
      { say: 'With 1000 crossings there are 166 million ways to place 3 cameras. But look at just one road, A to B.' },
      { say: 'One of its two ends must get a camera. So there are only two cases, whatever the rest of the map looks like.' },
      { say: 'Each case has one camera less to place. Pick a road that’s still open, and split again.', move: 3.4 },
      { say: 'After 3 splits the cameras are used up. That’s at most $2^3 = 8$ endings, even if the map has a million crossings.' },
      { say: 'At a green ending every road is safe, so 3 cameras are enough. If all the endings were red, that would prove they aren’t.' },
      { say: 'Change the number of cameras $k$. The tree has at most $2^k$ endings: hard in $k$, but easy in the size of the map.' },
    ],
    controls: [{ id: 'k', label: '$k$', min: 0, max: 4, step: 1, value: 3 }],
    draw(g, at, v) {
      px(g);
      const P = [[92, 58], [146, 100], [126, 166], [58, 166], [38, 100], [152, 30], [34, 226]], E = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [3, 6]], end = at(6), K = end ? v.k : 3, all = [];
      const go = (chosen, l, r, d, from) => { const open = E.find((e) => !e.some((x) => chosen.includes(x))), me = { chosen, x: (l + r) / 2, d, from, end: !open ? 'yes' : d === K ? 'no' : null }; all.push(me); if (open && d < K) open.forEach((x, i) => go([...chosen, x], i ? (l + r) / 2 : l, i ? r : (l + r) / 2, d + 1, me)); }; go([], 190, 392, 0, null);
      const grow = end || at(3) > 0 ? (end ? K : 1 + at(3) * 2) : at(2), y = (d) => 44 + d * 50, win = all.find((n) => n.end === 'yes'), line = (n) => (n ? [...line(n.from), n] : []), way = win ? line(win) : [], hot = at(5);
      const look = at(3) && !at(4) && !end ? all.filter((n) => n.d <= grow).sort((a, b) => a.d - b.d)[Math.min(all.length - 1, Math.floor(at(3) * all.length))] : null, set = hot || at(4) === 1 ? (hot ? win?.chosen ?? [] : []) : at(2) && !at(3) ? [at(2) < 0.5 ? 0 : 1] : look ? look.chosen : [];
      E.forEach(([a, b], i) => { const safe = set.includes(a) || set.includes(b); link(g, P[a], P[b], { c: safe ? 'green' : i === 0 && at(1) && !at(3) ? tint('soft', 'yellow', at(1)) : 'soft', w: safe || (i === 0 && at(1) && !at(3)) ? 5 : 3, o: at(0) }); });
      P.forEach((p, i) => { node(g, letter(i), p, { c: set.includes(i) ? 'green' : 'soft', o: at(0) }); if (set.includes(i)) g.circle(p, 18, { c: 'green', w: 2 }); });
      all.forEach((n) => { if (n.d > grow + 1e-9 && n.d - 1 > grow) return; const f = n.d ? Math.max(0, Math.min(1, grow - n.d + 1)) : at(2) ? 1 : 0; if (!f) return; const p = [n.x, y(n.d)]; if (n.from) { const q = [n.from.x, y(n.d - 1)], on = hot && way.includes(n); g.line([q, p], { c: on ? 'green' : 'soft', w: on ? 4 : 1.8, upto: f }); if (n.d < 4) say(g, letter(n.chosen[n.d - 1]), mix(q[0], p[0], 0.5) + (p[0] < q[0] ? -10 : 10), mix(q[1], p[1], 0.5) - 3, { size: 12, c: on ? 'green' : 'soft', o: during(f, 0.6, 1) }); } });
      all.forEach((n) => { const f = n.d ? Math.max(0, Math.min(1, grow - n.d + 1)) : +(at(2) > 0); if (f < 0.98 && n.d) return; const verdict = n.end && (at(4) || end); g.dot([n.x, y(n.d)], { r: verdict ? 6 : 5, c: verdict ? (n.end === 'yes' ? 'green' : 'red') : 'blue', o: f }); if (verdict && n.end === 'no') g.line([[n.x - 4, y(n.d) + 12], [n.x + 4, y(n.d) + 20]], { c: 'red', w: 2, o: at(4) }), g.line([[n.x + 4, y(n.d) + 12], [n.x - 4, y(n.d) + 20]], { c: 'red', w: 2, o: at(4) }); });
      say(g, '166 million ways', 292, 120, { c: 'red', bold: true, size: 16, o: at(1) * (1 - at(2)) });
      const ends = all.filter((n) => n.end).length; say(g, `${ends} ending${ends === 1 ? '' : 's'}, at most ${2 ** K}`, 292, 284, { o: at(4), size: 14 }); say(g, win ? `safe with ${win.chosen.length ? win.chosen.map(letter).join(', ') : 'none'}` : 'never safe', 92, 270, { c: win ? 'green' : 'red', bold: true, size: 15, o: hot });
      if (win && end) runner(g, way.map((n) => [n.x, y(n.d)]), end, { c: 'green' });
      if (!win && end > 0 && end < 1) g.circle([291, y(0)], 6 + 20 * end, { c: 'red', o: 1 - end });
    },
  },
  26: {
    title: 'Flooding an island proves Euler’s formula',
    beats: [
      { say: 'An island of fields with walls between them, and the sea all around: 12 posts, 18 walls, and 8 regions, counting the sea.' },
      { say: 'Break one wall on the shore. The sea floods exactly one field.' },
      { say: 'Keep breaking walls, but only ones with water on one side and dry land on the other. Each break floods one more field.', move: 4 },
      { say: 'All 7 fields took 7 breaks. Can the walls left over contain a loop? No, because whatever is inside a loop would still be dry.' },
      { say: 'And they all still hang together. Breaking a wall only cuts off a piece if the water is on both sides already.' },
      { say: 'Joined up and without loops: that’s a tree. On 12 posts it has 11 walls. So $E = (F-1) + (V-1)$.' },
      { say: 'Break the walls yourself. Each break loses one wall and one region, so $V - E + F$ stays at 2 all the way.' },
    ],
    controls: [{ id: 'k', label: 'walls broken', min: 0, max: 7, step: 1, value: 0 }],
    draw(g, at, v) {
      px(g);
      const P = [[70, 44], [152, 30], [244, 40], [330, 34], [54, 128], [144, 118], [238, 132], [342, 120], [72, 214], [160, 220], [250, 208], [326, 222]], F = [[0, 1, 5], [0, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [4, 5, 9, 8], [5, 6, 10, 9], [6, 7, 11, 10]], key = (a, b) => [Math.min(a, b), Math.max(a, b)].join(), sides = {};
      F.forEach((f, i) => f.forEach((a, j) => { (sides[key(a, f[(j + 1) % f.length])] ??= []).push(i); })); const E = Object.keys(sides), wet = [], breaks = [[4, '8,9'], [1, '4,5'], [0, '0,5'], [5, '9,10'], [6, '10,11'], [3, '6,7'], [2, '2,6']];
      const end = at(6), T = end ? v.k * end : at(1) + 6 * at(2), dry = (i) => { const k = breaks.findIndex((b) => b[0] === i); return 1 - Math.max(0, Math.min(1, T - k)); }, broke = (e) => { const k = breaks.findIndex((b) => b[1] === e); return k < 0 ? 0 : Math.max(0, Math.min(1, (T - k) * 3)); };
      g.rect(8, 6, 384, 236, { c: 'blue', fill: 0.3, w: 0, o: at(0) });
      F.forEach((f, i) => { const d = dry(i), c = f.reduce((q, x) => [q[0] + P[x][0] / f.length, q[1] + P[x][1] / f.length], [0, 0]); g.poly(f.map((x) => P[x]), { c: 'back', fill: 1, w: 0, o: at(0) }); g.poly(f.map((x) => P[x]), { c: 'green', fill: 0.42, w: 0, o: at(0) * d }); g.poly(f.map((x) => P[x]), { c: 'blue', fill: 0.3, w: 0, o: 1 - d }); if (d > 0.5) wet.push(c); });
      const tree = at(3) * (1 - end); E.forEach((e) => { const [a, b] = e.split(',').map(Number), x = broke(e), m = mix(P[a], P[b], 0.5); g.line([P[a], mix(P[a], m, 1 - x * 0.75)], { c: x ? 'red' : tint('ink', 'yellow', tree), w: 5, o: at(0) * (1 - 0.65 * x) }); g.line([P[b], mix(P[b], m, 1 - x * 0.75)], { c: x ? 'red' : tint('ink', 'yellow', tree), w: 5, o: at(0) * (1 - 0.65 * x) }); });
      P.forEach((p) => g.dot(p, { r: 6.5, c: tint('ink', 'yellow', tree), o: at(0) }));
      if (at(3) > 0 && at(3) < 1) g.circle(P[6], 12 + 120 * at(3), { c: 'blue', o: 1 - at(3), w: 3 }); const left = E.filter((e) => !breaks.some((b) => b[1] === e)).map((e) => e.split(',').map(Number)), { up, q } = hops(left, 0); if (at(4) && !at(5)) q.forEach((u) => { if (up[u] !== undefined) link(g, P[up[u]], P[u], { c: 'pink', w: 6, upto: seg(at(4), q.indexOf(u), 12) }); });
      if (at(5) && !end) q.forEach((u, i) => { if (i) g.circle(mix(P[up[u]], P[u], 0.5), 9, { c: 'back', fill: 1, w: 0, o: seg(at(5), i, 14) }); if (i) say(g, String(i), mix(P[up[u]][0], P[u][0], 0.5), mix(P[up[u]][1], P[u][1], 0.5), { size: 12, bold: true, o: seg(at(5), i, 14), c: 'yellow' }); });
      const k = Math.floor(T + 0.01), y = 272; [['posts', 'V', 12, 48], ['walls', 'E', 18 - k, 128], [k === 7 ? 'region' : 'regions', 'F', 8 - k, 218]].forEach(([s, , n, x]) => say(g, `${n} ${s}`, x, y, { size: 15, bold: true, o: at(0), c: s[0] === 'r' ? 'green' : 'ink' })); say(g, end ? `12 − ${18 - k} + ${8 - k} = 2` : '', 326, y, { o: end, c: 'yellow', bold: true, size: 13 });
    },
  },
  27: {
    title: 'Why flat maps have narrow walls',
    beats: [
      { say: 'Here’s a road map. Remove a few crossings so that it falls apart, with no part much bigger than the rest. How few will do?' },
      { say: 'Pour in water at the left end, and colour every crossing by the minute it gets wet.', move: 3.4 },
      { say: 'No road skips a minute. So the crossings of any one minute form a wall between everything earlier and everything later.' },
      { say: 'Count the crossings in each minute. The bars add up to all $n$ crossings, so they can’t all be tall.' },
      { say: 'If $\\sqrt n$ minutes in a row were all taller than $\\sqrt n$, that would already be more than $n$ crossings. So a low wall is never far away.' },
      { say: 'Cut both sides again in the same way. Every flat map has a fair wall of about $\\sqrt n$ crossings, so big maps can be solved piece by piece.' },
      { say: 'Move the wall. Look for few crossings in the wall, and two sides of similar size.' },
    ],
    controls: [{ id: 't', label: 'minute', min: 1, max: 14, step: 1, value: 10 }],
    draw(g, at, v) {
      px(g);
      const wide = [3, 7, 9, 11, 11, 9, 5, 5, 9, 11, 11, 9, 7, 3], V = []; wide.forEach((w, x) => range(w).forEach((y) => V.push([x, y - Math.floor(w / 2)]))); const n = V.length, id = (x, y) => V.findIndex((p) => p[0] === x && p[1] === y), E = V.flatMap(([x, y], i) => [id(x + 1, y), id(x, y + 1)].filter((j) => j >= 0).map((j) => [i, j])), P = V.map(([x, y]) => [38 + x * 25, 84 + y * 13.5]), { d } = hops(E, id(0, 0)), last = Math.max(...Object.values(d)), count = range(last + 1).map((k) => range(n).filter((i) => d[i] === k).length), hue = ['blue', 'green', 'yellow', 'pink'];
      const end = at(6), T = at(1) * last, mid = range(last + 1).filter((k) => { const a = sum(count.slice(0, k)); return a > n / 4 && a + count[k] < (3 * n) / 4; }).reduce((a, b) => (count[b] < count[a] ? b : a)), wall = end ? v.t : at(4) ? mid : Math.min(last - 1, 2 + Math.floor(at(2) * (mid - 2) + 0.01)), cut = at(2) * (at(3) && !at(4) ? 1 - at(3) : 1), split = Math.max(cut, at(4));
      const again = at(5) * (1 - end), part = (keep) => { const m = keep.length, ks = [...new Set(keep.map((i) => d[i]))], c = (k) => keep.filter((i) => d[i] === k).length, under = (k) => keep.filter((i) => d[i] < k).length, ok = ks.filter((k) => under(k) > m / 4 && under(k) + c(k) < (3 * m) / 4); const k = ok.reduce((a, b) => (c(b) < c(a) ? b : a), ok[0]); return keep.filter((i) => d[i] === k); }, second = again ? [...part(range(n).filter((i) => d[i] < wall)), ...part(range(n).filter((i) => d[i] > wall))].slice(0, Math.ceil(40 * at(5))) : [];
      E.forEach(([a, b]) => { const gone = (split && (d[a] === wall || d[b] === wall)) || second.includes(a) || second.includes(b); link(g, P[a], P[b], { c: 'soft', w: 1.5, o: at(0) * (gone ? 1 - 0.85 * split : 0.8) }); });
      P.forEach((p, i) => { const wet = d[i] <= T + 0.01 && at(1), w = split && d[i] === wall, c = split ? (w ? 'red' : tint(wet ? hue[d[i] % 4] : 'soft', d[i] < wall ? 'blue' : 'yellow', split)) : wet ? hue[d[i] % 4] : 'soft'; const cut2 = again && second.includes(i); g.dot(p, { r: w ? 6.5 : cut2 ? 6 : 4.5, c: cut2 ? 'ink' : c, o: at(0) }); });
      const X = (k) => 56 + k * 20.5, base = 270, h = 6.4, s = at(3); count.forEach((c, k) => { g.rect(X(k), base - c * h * s, 17, c * h * s, { c: split && k === wall ? 'red' : hue[k % 4], fill: 0.7, w: 0, o: s }); say(g, String(k), X(k) + 9, base + 11, { c: 'soft', size: 11, o: s }); }); say(g, 'minute', 30, base + 11, { c: 'soft', size: 12, o: s });
      const root = Math.sqrt(n); g.line([[50, base - root * h], [X(last) + 26, base - root * h]], { c: 'ink', dash: true, w: 1.5, o: at(4), upto: at(4) }); g.tex(`\\sqrt{${n}}`, [30, base - root * h], { size: 13, o: at(4) });
      const L = sum(count.slice(0, wall)), R = n - L - count[wall]; if (end || at(4)) { say(g, `${L} left`, 90, 176, { c: 'blue', bold: true, o: at(4) }); say(g, `wall of ${count[wall]}`, 200, 176, { c: 'red', bold: true, o: at(4) }); say(g, `${R} right`, 310, 176, { c: 'yellow', bold: true, o: at(4) }); } if (end > 0 && end < 1) g.circle([X(wall) + 9, base - 20], 30 * end, { c: 'red', o: 1 - end });
    },
  },
  28: {
    title: 'The order decides how many colours you need',
    beats: [
      { say: 'Joined points need different colours. A simple rule: go through the points, and give each the lowest number none of its neighbours has.' },
      { say: 'In this order the rule does badly. At some point 1, 2 and 3 are all taken, and it has to open colour 4.', move: 4.5 },
      { say: 'The rule wasn’t at fault, the order was. Here’s how to find a good one. Take away the point with the fewest neighbours.' },
      { say: 'Do it again and again. In this graph there’s always a point with at most 2 neighbours left.', move: 4 },
      { say: 'Now put them back in reverse, colouring as you go. Each returns next to at most 2 coloured points, so 1, 2 or 3 is free.', move: 4.5 },
      { say: 'The same reasoning works for any graph: if you never have to remove a point with more than $d$ neighbours, $d+1$ colours are enough.' },
      { say: 'Try other orders. Some are lucky and some are not, but the good order from before can never need more than 3.' },
    ],
    controls: [{ id: 's', label: 'order', min: 0, max: 30, step: 1, value: 0, format: (s) => (s ? String(s) : 'good') }],
    draw(g, at, v) {
      px(g);
      const n = 9, P = range(n).map((i) => { const a = ((196 - i * 26.5) * Math.PI) / 180, r = i % 2 ? 70 : 148; return [200 + r * 1.12 * Math.cos(a), 196 - r * 1.08 * Math.sin(a)]; }), E = range(n).flatMap((i) => [[i, i + 1], [i, i + 2]].filter((e) => e[1] < n)), nb = (i) => near(E, i).map((e) => e[0]), greedy = (o) => { const c = {}; o.forEach((u) => { let k = 1; while (nb(u).some((x) => c[x] === k)) k++; c[u] = k; }); return c; }, most = (o) => Math.max(...Object.values(greedy(o)));
      const bad = range(400).map((s) => shuffled(seeded(s + 1), range(n))).find((o) => most(o) === 4 && greedy(o)[o[n - 2]] === 4), left = new Set(range(n)), out = [], had = []; while (left.size) { const u = [...left].reduce((a, b) => (nb(b).filter((x) => left.has(x)).length < nb(a).filter((x) => left.has(x)).length ? b : a)); had.push(nb(u).filter((x) => left.has(x)).length); out.push(u); left.delete(u); } const good = [...out].reverse();
      const end = at(6), hue = ['soft', 'blue', 'yellow', 'green', 'red', 'pink'], phase = end ? 3 : at(4) ? 2 : at(2) ? 1 : 0, order = phase === 3 ? (v.s ? shuffled(seeded(v.s), range(n)) : good) : phase ? good : bad, col = greedy(order), k = Math.round((phase === 3 ? end : phase === 2 ? at(4) : at(1)) * n), gone = phase === 1 ? at(2) * 1.001 + at(3) * (n - 1) : 0, isGone = (i) => (phase === 1 ? Math.max(0, Math.min(1, gone - out.indexOf(i))) : phase === 2 ? (order.indexOf(i) < k ? 0 : 1) : 0);
      E.forEach(([a, b]) => link(g, P[a], P[b], { c: 'soft', w: 2.5, o: at(0) * (1 - 0.85 * Math.max(isGone(a), isGone(b))) }));
      P.forEach((p, i) => { const on = (phase === 0 || phase > 1) && order.indexOf(i) < k && at(1), c = on ? col[i] : 0, now = on && order.indexOf(i) === k - 1; node(g, on ? String(c) : phase === 1 ? '' : letter(i), p, { r: 15, size: 15, c: hue[c], o: at(0) * (1 - 0.75 * isGone(i)) }); if (now && k < n) g.circle(p, 21, { c: 'ink', w: 2 }); });
      if (phase === 0 && at(0) < 1) g.circle(P[4], 15 + 14 * at(0), { c: 'ink', o: 1 - at(0) });
      const j = Math.min(n - 1, Math.floor(gone)); if (phase === 1) { say(g, gone > n - 0.01 ? 'never more than 2' : `removed with ${had[j]} neighbour${had[j] === 1 ? '' : 's'} left`, 200, 246, { c: 'ink', size: 14, o: at(2) }); if (gone < n) g.circle(P[out[j]], 22, { c: 'pink', w: 2.5 }); }
      const used = Math.max(0, ...order.slice(0, k).map((u) => col[u])); if (phase !== 1 && at(1)) say(g, `${used} colour${used === 1 ? '' : 's'}`, 200, 246, { bold: true, size: 17, c: used > 3 ? 'red' : 'ink' });
      say(g, `order: ${order.map(letter).join(' ')}`, 200, 276, { c: 'soft', size: 13, o: phase === 1 ? 0 : at(1) }); const w = at(5) * (1 - end); if (w) good.slice(2, 3 + Math.floor(at(5) * 6)).slice(-1).forEach((u) => { const before = good.slice(0, good.indexOf(u)); nb(u).filter((x) => before.includes(x)).forEach((x) => link(g, ...between(P[u], P[x], 15), { c: 'pink', w: 5 })); g.circle(P[u], 21, { c: 'pink', w: 2.5 }); });
    },
  },
  29: {
    title: 'Two problems that always add up to n',
    beats: [
      { say: 'Nine points in a ring. Choose as many as you can with no two chosen ones joined. Four is the most.' },
      { say: 'Look at those you left out. Every line touches at least one of them, since no line joins two chosen points.' },
      { say: 'It works backwards too. Whenever some points touch every line, no two of the rest are joined. So biggest set plus smallest cover is $n$.' },
      { say: 'Could 4 points cover every line? Pick lines that share no point. Each one needs a cover point of its own, so 4 at least.' },
      { say: 'But 4 can’t do it. Each covers 2 lines, which makes 8, and there are 9. An odd ring always needs one more.' },
      { say: 'If half points were allowed, a half everywhere would do: $4\\tfrac12$ in total. It lies between the two, and it’s easy to compute.' },
      { say: 'Change the ring. For an even number they all agree. For an odd one, the half solution shows the gap.' },
    ],
    controls: [{ id: 'n', label: 'points', min: 4, max: 13, step: 1, value: 9 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), n = end ? v.n : 9, C = [128, 140], R = 100, P = range(n).map((i) => { const a = ((-90 + (360 * i) / n) * Math.PI) / 180; return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]; }), take = (i) => i % 2 === 0 && i < n - 1, cover = range(n).filter((i) => !take(i)), half = at(5) * (1 - end), pairsOn = at(3) * (1 - at(4)), four = at(4) * (1 - at(5)), m = Math.floor(n / 2);
      range(n).forEach((i) => { const j = (i + 1) % n, tried = [1, 3, 5, 7], hit = four && !tried.includes(i) && !tried.includes(j), own = at(1) && cover.includes(i) ? i : j; link(g, P[i], P[j], { c: hit ? tint('soft', 'red', four) : 'soft', w: hit ? 6 : 2.5, o: at(0) }); if (at(1) && !four && !pairsOn && !half) link(g, P[own], P[own === i ? j : i], { c: 'green', w: 4, upto: during(at(1), 0.3, 1), o: 0.8 }); if (i % 2 === 0 && i < n - 1) link(g, P[i], P[j], { c: 'pink', w: 8, o: pairsOn, upto: at(3) }); });
      if (four) [1, 3, 5, 7].forEach((i) => [i - 1, i + 1].forEach((j) => link(g, P[i], P[j], { c: 'green', w: 4, upto: during(at(4), 0, 0.6) })));
      P.forEach((p, i) => { if (half) { g.node('', p, { r: 14, c: 'soft', o: 0.5 }); g.circle(p, 14, { c: 'green', fill: 0.85, w: 0, from: 90, to: 90 + 180 * half }); say(g, '½', p[0], p[1], { size: 14, bold: true, o: during(half, 0.6, 1) }); return; } const c4 = four && [1, 3, 5, 7].includes(i), t = take(i), step = during(at(0), 0.3 + (i / n) * 0.5, 0.5 + (i / n) * 0.5); node(g, letter(i), p, { r: 14, c: four ? (c4 ? 'green' : 'soft') : t ? tint('soft', 'yellow', step) : tint('soft', 'green', at(1)), o: Math.max(at(0), 0.01) }); });
      const X = 272, row = (s, x, y, c, o, big) => { say(g, s, X, y, { c, align: 'left', o, size: 13 }); say(g, x, 376, y, { c, align: 'right', o, bold: true, size: big ?? 17 }); };
      row('chosen', String(m), 62, 'yellow', at(0)); row('cover', String(n - m), 94, 'green', at(1)); g.line([[X, 112], [376, 112]], { c: 'soft', w: 1.5, o: at(2), upto: at(2) }); row('together', String(n), 130, 'ink', at(2)); row('separate lines', String(m), 176, 'pink', at(3)); row('halves', n % 2 ? `${m}½` : String(n / 2), 208, 'blue', at(5));
      if (at(2) && !at(3)) cover.forEach((i) => g.circle(P[i], 14 + 12 * at(2), { c: 'green', o: 1 - at(2) })); if (end > 0 && end < 1) g.dot([C[0] + R * Math.cos(2 * Math.PI * end), C[1] + R * Math.sin(2 * Math.PI * end)], { c: 'ink', r: 5 });
    },
  },
  30: {
    title: 'How many rooms do these meetings need?',
    beats: [
      { say: 'Eight meetings in one day. Two clash if they share a moment, and clashing meetings need different rooms.' },
      { say: 'Seen as a graph, meetings are points, clashes are lines, and rooms are colours. For most graphs, finding the fewest colours is hopeless.' },
      { say: 'Here it’s easy. Take the meetings by starting time. Put each into the lowest room that’s free when it starts.', move: 5 },
      { say: 'Three rooms were opened. Was that necessary? Look at the moment when room 3 was first used.' },
      { say: 'Rooms 1 and 2 were busy at that very moment, or we’d have used them. So three meetings run at once, and no plan has fewer rooms.' },
      { say: 'So the fewest colours equals the largest group in which all clash. Graphs where that always holds, in every part, are called perfect.' },
      { say: 'Make meeting C longer. A room is added exactly when one more meeting runs at the same moment.' },
    ],
    controls: [{ id: 'c', label: 'C ends at', min: 11, max: 18, step: 0.5, value: 12, format: (x) => `${Math.floor(x)}:${x % 1 ? '30' : '00'}` }],
    draw(g, at, v) {
      px(g);
      const end = at(6), M = [[9, 11], [9.5, 12.5], [10.5, end ? v.c : 12], [11.5, 14], [13, 15], [13.5, 16.5], [15.5, 18], [16, 17.5]], n = 8, X = (t) => 40 + (t - 9) * 38, hue = ['blue', 'yellow', 'green', 'pink', 'red'], room = [], free = []; M.forEach(([a, b], i) => { let r = free.findIndex((t) => t <= a); if (r < 0) r = free.length; free[r] = b; room[i] = r; });
      const rooms = free.length, first = room.indexOf(rooms - 1), t = M[first][0], place = (i) => (end ? 1 : seg(at(2), i, n)), Y0 = (i) => 34 + i * 27, Y1 = (i) => 60 + room[i] * 44, graph = at(1) * (1 - at(2)), fade = 1 - 0.92 * graph, mark = at(3), Q = range(n).map((i) => [200 + 120 * Math.cos((i * Math.PI) / 4 - 2), 136 + 98 * Math.sin((i * Math.PI) / 4 - 2)]);
      range(10).forEach((h) => { g.line([[X(9 + h), 24], [X(9 + h), 250]], { c: 'faint', w: 1, o: at(0) * fade }); say(g, String(9 + h), X(9 + h), 264, { c: 'soft', size: 12, o: at(0) }); });
      M.forEach(([a, b], i) => { const p = place(i), y = mix(Y0(i), Y1(i), p), h = mix(20, 34, p), grow = during(at(0), i / 12, i / 12 + 0.3), on = (at(4) || at(5)) && a <= t && b > t; g.rect(X(a), y, (X(b) - X(a)) * grow, h, { c: tint('soft', hue[room[i]], p), fill: on ? 0.75 : 0.4, w: on ? 3 : 1.5, o: fade * (at(0) > 0 ? 1 : 0) }); say(g, letter(i), X(a) + 13, y + h / 2, { bold: true, o: grow * fade }); });
      if (graph) { M.forEach((x, i) => M.forEach((y, j) => { if (j > i && x[0] < y[1] && y[0] < x[1]) link(g, Q[i], Q[j], { c: 'ink', w: 2.5, o: graph, upto: during(at(1), 0.4, 1) }); })); M.forEach(([a], i) => node(g, letter(i), mix([X(a) + 13, Y0(i) + 10], Q[i], during(at(1), 0, 0.6)), { c: 'soft', o: graph })); }
      if (at(2) > 0 && !at(3)) { const s = 9 + 7.2 * at(2); if (at(2) < 1) g.line([[X(s), 24], [X(s), 250]], { c: 'ink', w: 1.5, o: 0.6 }); }
      free.forEach((_, r) => say(g, String(r + 1), 22, 77 + r * 44, { c: hue[r], bold: true, size: 15, o: during(at(2), 0.3, 1) }));
      g.line([[X(t) + 2, 40], [X(t) + 2, 250]], { c: 'red', w: 3, o: mark, upto: end || mark }); say(g, `${rooms} at once`, X(t) + 8, 26, { c: 'red', bold: true, o: at(4), align: X(t) > 250 ? 'right' : 'left' });
      if (at(5) && !end) M.forEach(([a, b], i) => { if (a <= t && b > t) g.circle([X(a) + 13, Y1(i) + 17], 9 + 14 * at(5), { c: 'red', o: 1 - at(5), w: 3 }); }); say(g, `${rooms} rooms`, 384, 284, { align: 'right', bold: true, size: 16, o: during(at(2), 0.8, 1) });
    },
  },
  31: {
    title: 'What the Laplacian measures',
    beats: [
      { say: 'Give each point of a graph a number, and draw it as a height. How uneven are the numbers across the lines?' },
      { say: 'For each line, take the difference between its ends and square it. The sum is the tension of the whole picture.' },
      { say: 'Now feel the pull at one point. Each line pulls it towards the other end. The pulls add up to the red arrows.' },
      { say: 'The Laplacian $L$ is just this rule in a table: on the diagonal the number of lines, and $-1$ for every neighbour. $Lx$ is minus the pull.' },
      { say: 'Let go. Everything moves with its pull, and the tension falls until all heights are equal.', move: 4.5 },
      { say: 'The tension is $x^{\\mathsf T}Lx$. It’s never negative, and it’s 0 only when points joined to each other have the same height.' },
      { say: 'Move two points. The tension is always the sum of the squares, and level points cost nothing.' },
    ],
    controls: [{ id: 'b', label: 'height of B', min: 0, max: 6, step: 1, value: 5 }, { id: 'd', label: 'height of D', min: 0, max: 6, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), x0 = [2, 5, 1, 4, 3], E = [[0, 1], [1, 2], [2, 3], [3, 4], [1, 3]], L = laplacian(5, E); let x = end ? [2, v.b, 1, v.d, 3] : x0; if (!end) for (let i = 0; i < Math.round(at(4) * 60); i++) { const y = L.map((r) => sum(r.map((c, j) => c * x[j]))); x = x.map((a, j) => a - 0.08 * y[j]); }
      const tab = at(3) * (1 - at(4)), wide = mix(1, 0.52, tab), X = (i) => 40 + i * 78 * wide, Y = (h) => 222 - h * 27, P = x.map((h, i) => [X(i), Y(h * during(at(0), 0.2, 1))]), pull = L.map((r) => -sum(r.map((c, j) => c * x[j]))), tension = sum(E.map(([a, b]) => (x[a] - x[b]) ** 2)), arrows = at(2) * (1 - at(5));
      g.line([[20, Y(0)], [X(4) + 22, Y(0)]], { c: 'faint', w: 2, o: at(0) }); P.forEach((p, i) => g.line([[X(i), Y(0)], p], { c: 'faint', w: 2, dash: true, o: at(0) }));
      E.forEach(([a, b], i) => { const dx = Math.abs(x[a] - x[b]); link(g, P[a], P[b], { c: at(1) ? tint('soft', 'yellow', Math.min(1, dx / 3) * at(1)) : 'soft', w: 2 + 1.2 * dx * at(1), o: at(0) }); if (at(1) && (!at(4) || end || at(4) === 1)) { const s = one(dx * dx), t = [0.45, 0.5, 0.5, 0.5, 0.5][i], m = mix(P[a], P[b], t); if (!tab && s !== '0') { g.rect(m[0] - 13, m[1] - 9, 26, 18, { c: 'back', fill: 1, w: 0, o: at(1) }); say(g, s, m[0], m[1], { c: 'yellow', bold: true, o: at(1), size: 14 }); } } });
      P.forEach((p, i) => { if (arrows && Math.abs(pull[i]) > 0.05) { const d = pull[i] * 9, y = p[1] - Math.sign(d) * 14; g.arrow([p[0] + 0, y], [p[0], y - d], { c: 'red', w: 4, o: arrows, upto: at(2) }); } node(g, letter(i), p, { c: 'blue', o: at(0) }); say(g, one(x[i]), X(i), Y(0) + 17, { c: 'blue', bold: true, size: 14, o: at(0) }); });
      const w = 28, TX = 246, TY = 74; if (tab) { L.forEach((r, i) => { r.forEach((c, j) => { say(g, String(c).replace('-', '−'), TX + j * w, TY + i * w, { size: 14, c: i === j ? 'ink' : c ? 'soft' : 'faint', bold: i === j, o: tab }); }); say(g, letter(i), TX - 24, TY + i * w, { c: 'blue', size: 12, o: tab }); say(g, letter(i), TX + i * w, TY - 24, { c: 'blue', size: 12, o: tab }); }); g.tex('L', [TX + 2 * w, 24], { o: tab }); }
      say(g, `tension ${one(tension)}`, 200, 272, { c: 'yellow', bold: true, size: 17, o: at(1) }); if (at(5)) E.forEach(([a, b]) => runner(g, [P[a], P[b]], end || at(5), { c: 'yellow', r: 5 }));
    },
  },
  32: {
    title: 'Hearing a bottleneck in a graph',
    beats: [
      { say: 'Two groups of points, held together by one weak line. How could a calculation notice the weak spot without seeing the picture?' },
      { say: 'Give the points numbers that sum to 0 and whose squares sum to 1. They can’t all be equal, so there must be some tension.' },
      { say: 'Now let the tension fall as far as those two rules allow. Heights along strong lines even out first.', move: 5 },
      { say: 'All the difference ends up on the weak line, where it costs least. The tension that is left is called $\\lambda_2$.' },
      { say: 'So a small $\\lambda_2$ means a bottleneck, and the signs of the numbers say where: cut between plus and minus.' },
      { say: 'Make the weak line stronger. The jump shrinks and $\\lambda_2$ climbs. With strength 0 the graph is in two pieces and $\\lambda_2 = 0$.' },
    ],
    controls: [{ id: 'w', label: 'strength', min: 0, max: 3, step: 0.05, value: 0.3, format: two }],
    draw(g, at, v) {
      px(g);
      const end = at(5), w = end ? v.w : 0.3, E = [[0, 1, 1], [0, 2, 1], [1, 2, 1], [1, 3, 1], [2, 3, 1], [3, 4, w], [4, 5, 1], [4, 6, 1], [5, 6, 1], [5, 7, 1], [6, 7, 1]], n = 8, L = laplacian(n, E), unit = (x) => { const m = sum(x) / n, y = x.map((a) => a - m), s = Math.hypot(...y); return y.map((a) => a / s); }, start = unit([0.2, -0.75, 0.6, -0.1, 0.55, -0.6, 0.5, -0.2]), flat = [[40, 0], [88, -52], [88, 52], [146, 0], [254, 0], [312, -52], [312, 52], [360, 0]];
      let x = start; const k = Math.round(at(2) * 90); for (let i = 0; i < k; i++) x = unit(x.map((a, j) => a - 0.12 * sum(L[j].map((c, m) => c * x[m])))); if (end) { x = eigen(L)[1].vector; if (x[0] < 0) x = x.map((a) => -a); if (w === 0) x = range(8).map((i) => (i < 4 ? 1 : -1) / Math.sqrt(8)); } else if (at(2) === 1) { x = eigen(L)[1].vector; if (x[0] < 0) x = x.map((a) => -a); } const s0 = x[0] < 0 && at(2) > 0 && !end ? -1 : 1; x = x.map((a) => a * s0);
      const up = at(1), Y = (i) => 138 + flat[i][1] * (1 - up) - x[i] * 170 * up, P = flat.map((p, i) => [p[0] + [0, -15, 17, 0, 0, -15, 17, 0][i] * up, Y(i)]), tension = sum(E.map(([a, b, c]) => c * (x[a] - x[b]) ** 2));
      g.line([[16, 138], [384, 138]], { c: 'faint', w: 2, dash: true, o: up }); say(g, '0', 392 - 6, 126, { c: 'soft', size: 12, o: up });
      flat.forEach((p, i) => g.line([[P[i][0], 138], P[i]], { c: x[i] > 0 ? 'yellow' : 'pink', w: 2, o: 0.5 * up }));
      E.forEach(([a, b, c], i) => { const weak = i === 5, hot = at(3) && weak; link(g, P[a], P[b], { c: hot ? 'red' : 'soft', w: weak ? 1 + 2.2 * c : 3.2, o: at(0) * (weak && c === 0 ? 0 : 1), dash: weak && c < 0.99 }); });
      P.forEach((p, i) => node(g, letter(i), p, { r: 12, c: at(4) ? tint('soft', x[i] > 0 ? 'yellow' : 'pink', at(4)) : 'soft', o: at(0) }));
      if (!at(1)) say(g, 'weak', 200, 120, { c: 'soft', o: at(0) }); g.line([[200, 40], [200, 236]], { c: 'red', dash: true, w: 2, o: at(4), upto: at(4) }); if (at(3) > 0 && at(3) < 1) runner(g, [P[3], P[4]], at(3), { c: 'red' }); if (end) runner(g, [0, 1, 3, 4, 5, 7].map((i) => P[i]), end);
      say(g, 'plus', 90, 250, { c: 'yellow', bold: true, o: at(4) }); say(g, 'minus', 310, 250, { c: 'pink', bold: true, o: at(4) }); say(g, `tension ${two(tension)}`, 200, 276, { bold: true, size: 16, o: up * (1 - at(3)) }); g.tex(`\\lambda_2 = ${two(end ? eigen(L)[1].value : tension).replace('−', '-')}`, [200, 276], { size: 18, c: 'red', o: at(3) });
    },
  },
  33: {
    title: 'Untangling groups with two numbers per point',
    beats: [
      { say: 'Fifteen people and who knows whom. Are there groups in here? From this picture it’s hard to say.' },
      { say: 'A good grouping has few lines between groups. Give each group its own number: lines inside a group then have tension 0.' },
      { say: 'Trying every grouping would take forever. So allow any numbers, and ask for the least tension. Use them as left and right.', move: 4 },
      { say: 'Take the next best set of numbers, different from the first, and use it as up and down.', move: 4 },
      { say: 'People who know each other have been pulled together. The groups can now be read off by distance alone.' },
      { say: 'Add lines between the groups at random. The clouds drift together, and at some point nothing is left to find.' },
    ],
    controls: [{ id: 'm', label: 'extra lines', min: 0, max: 30, step: 1, value: 4 }],
    draw(g, at, v) {
      px(g);
      const n = 15, r = seeded(5), grp = (i) => Math.floor(i / 5), E = []; range(n).forEach((i) => range(i).forEach((j) => { if (grp(i) === grp(j) && r() < 0.94) E.push([j, i, 1]); })); const end = at(5), other = shuffled(seeded(12), range(n).flatMap((i) => range(i).filter((j) => grp(i) !== grp(j)).map((j) => [j, i, 1]))), all = [...E, ...other.slice(0, end ? v.m : 4)];
      const deg = range(n).map((i) => near(all, i).length || 1), L = laplacian(n, all).map((row, i) => row.map((c, j) => c / Math.sqrt(deg[i] * deg[j]))), ev = eigen(L), fix = (x, a) => (x[a] < 0 ? x.map((y) => -y) : x), a = fix(ev[1].vector.map((y, i) => y / Math.sqrt(deg[i])), 0), b = fix(ev[2].vector.map((y, i) => y / Math.sqrt(deg[i])), 7), size = (x) => Math.max(...x.map(Math.abs)) || 1;
      const seat = shuffled(seeded(4), range(n)), ring = range(n).map((i) => { const t = (seat[i] / n) * 2 * Math.PI; return [200 + 128 * Math.cos(t), 144 + 116 * Math.sin(t)]; }), goal = range(n).map((i) => [200 + (a[i] / size(a)) * 160, 144 - (b[i] / size(b)) * 112]), P = range(n).map((i) => [mix(ring[i][0], goal[i][0], at(2)), mix(ring[i][1], goal[i][1], at(3))]);
      const seen = [0]; range(2).forEach(() => seen.push(range(n).reduce((p, q) => (Math.min(...seen.map((s) => far(goal[q], goal[s]))) > Math.min(...seen.map((s) => far(goal[p], goal[s]))) ? q : p)))); const found = range(n).map((i) => range(3).reduce((p, q) => (far(goal[i], goal[seen[q]]) < far(goal[i], goal[seen[p]]) ? q : p))), hue = ['blue', 'yellow', 'pink'], hint = at(1) * (1 - at(2));
      all.forEach(([i, j]) => { const cross = found[i] !== found[j]; link(g, P[i], P[j], { c: cross && (at(4) || hint) ? 'red' : 'soft', w: cross && at(4) ? 2.5 : 1.6, o: at(0) * (at(4) && !cross ? 0.6 : 0.8) }); });
      P.forEach((p, i) => node(g, hint ? String(found[i] + 1) : '', p, { r: 9, size: 12, c: hint ? tint('soft', hue[found[i]], hint) : at(4) ? tint('soft', hue[found[i]], at(4)) : 'soft', o: at(0) }));
      g.line([[20, 284], [380, 284]], { c: 'faint', w: 2, o: at(2), upto: at(2) }); g.line([[14, 278], [14, 14]], { c: 'faint', w: 2, o: at(3), upto: at(3) }); const cross = all.filter(([i, j]) => grp(i) !== grp(j)).length; if (end) say(g, `${E.length} lines inside, ${cross} between`, 200, 292, { size: 12, c: 'soft', o: end });
      if (end > 0 && end < 1) seen.forEach((s) => g.circle(P[s], 12 + 30 * end, { c: 'ink', o: 1 - end }));
    },
  },
  34: {
    title: 'A few random links make everything close',
    beats: [
      { say: 'Two rings of 24 points. The right one also has some long links. A drop of ink sits at the top of each.' },
      { say: 'Every minute, half the ink at a point stays. The other half is shared out equally among its neighbours.' },
      { say: 'Watch 40 minutes. On the plain ring the ink is still bunched up. With the links it’s nearly even.', move: 5 },
      { say: 'Why? Take any half of the plain ring. Only 2 lines lead out, so ink gets away slowly, however big the ring is.' },
      { say: 'On the right the same half has many ways out. If that’s true for every set of up to half the points, ink can’t get trapped.' },
      { say: 'Such graphs are called expanders. Each point has only a few lines, yet a random walk soon forgets where it began.' },
      { say: 'Set the number of long links and the time. Even a few links make a large difference.' },
    ],
    controls: [{ id: 'm', label: 'long links', min: 0, max: 12, step: 1, value: 12 }, { id: 't', label: 'minutes', min: 0, max: 80, step: 1, value: 40 }],
    draw(g, at, v) {
      px(g);
      const n = 24, end = at(6), r = seeded(31), pool = shuffled(r, range(n)), chords = []; while (pool.length > 1) { const a = pool.shift(), k = pool.findIndex((b) => Math.min((a - b + n) % n, (b - a + n) % n) > 3); chords.push([a, ...pool.splice(k < 0 ? 0 : k, 1), 1]); }
      const ring = range(n).map((i) => [i, (i + 1) % n, 1]), G = [ring, [...ring, ...chords.slice(0, end ? v.m : 12)]], C = [[104, 134], [296, 134]], R = 84, spot = (s, i) => [C[s][0] + R * Math.sin((2 * Math.PI * i) / n), C[s][1] - R * Math.cos((2 * Math.PI * i) / n)];
      const T = end ? v.t * end : at(1) * 1 + at(2) * 39, k = Math.floor(T), f = T - k, half = Math.max(at(3), 0), inside = (i) => i < 6 || i >= 18;
      G.forEach((E, s) => { const nb = range(n).map((i) => near(E, i).map((e) => e[0])); let p = range(n).map((i) => +(i === 0)); const step = (q) => q.map((x, i) => x / 2 + sum(nb[i].map((j) => q[j] / nb[j].length)) / 2); for (let i = 0; i < k; i++) p = step(p); if (f) p = mix(p, step(p), f); const deg = nb.map((x) => x.length), all = sum(deg), off = sum(p.map((x, i) => Math.abs(x - deg[i] / all))) / 2, show = s ? at(4) : at(3), look = (s ? at(4) * (1 - at(5)) : at(3) * (1 - at(5))) * (1 - end);
        E.forEach(([a, b]) => { const out = look && inside(a) !== inside(b); link(g, spot(s, a), spot(s, b), { c: out ? tint('soft', 'red', look) : 'soft', w: out ? 4 : 1.5, o: at(0) * (out ? 1 : look ? 0.4 : 0.75) }); });
        if (look) g.circle(C[s], R + 13, { c: 'red', w: 2, from: -180, to: -180 + 180 * look, o: look }); range(n).forEach((i) => { const q = spot(s, i); g.dot(q, { r: 3, c: 'soft', o: at(0) }); g.dot(q, { r: Math.min(15, 30 * Math.sqrt(p[i])), c: 'blue', o: 0.9 * at(0) }); });
        const out = E.filter(([a, b]) => inside(a) !== inside(b)).length; if (look) say(g, `${out} ways out`, C[s][0], 252, { c: 'red', bold: true, size: 15, o: look }); else say(g, `${Math.round(off * 100)}% not yet spread`, C[s][0], 252, { c: 'blue', bold: true, size: 14, o: at(1) }); if (show && at(5) && !end) range(3).forEach((j) => runner(g, range(9).map((h) => { const q = seeded(j * 7 + 3 + s); let u = 0; for (let z = 0; z < h; z++) u = nb[u][Math.floor(q() * nb[u].length)]; return spot(s, u); }), at(5), { c: ['yellow', 'pink', 'green'][j], r: 6 })); });
      say(g, `${Math.round(T)} minute${Math.round(T) === 1 ? '' : 's'}`, 200, 282, { size: 15, bold: true, o: at(1) });
    },
  },
  35: {
    title: 'A lost walker and an electric circuit',
    beats: [
      { say: 'A walker at C takes a random road at every crossing. Will she reach home, on the left, before the river on the right?', move: 4 },
      { say: 'Write at each crossing the chance of getting home first. At home it’s 1, at the river it’s 0.' },
      { say: 'The next step is equally likely to go to any neighbour. So each chance must be the average of the neighbours’ chances.' },
      { say: 'Start from zero and replace each number by that average, again and again. Only one set of numbers stays put.', move: 4.5 },
      { say: 'Now make each road a wire, with home at 1 volt and the river at 0. Currents must balance, so each voltage is the average too.' },
      { say: 'Same rule, same ends, so the same numbers. The chance of getting home is a voltage.' },
      { say: 'Make the wire from C to E thicker, so the walker takes it more often. More wire never makes the total resistance go up.' },
    ],
    controls: [{ id: 'w', label: 'wire C to E', min: 0, max: 6, step: 0.5, value: 1, format: one }],
    draw(g, at, v) {
      px(g);
      const end = at(6), P = [[40, 146], [132, 58], [132, 234], [206, 146], [284, 58], [284, 234], [360, 146]], E = [[0, 1, 1], [0, 2, 1], [1, 3, 1], [2, 3, 1], [1, 4, 1], [3, 4, 1], [3, 5, end ? v.w : 1], [2, 5, 1], [5, 6, 1]], names = ['', 'A', 'B', 'C', 'D', 'E', ''], exact = settle(7, E, { 0: 1, 6: 0 });
      let h = [1, 0, 0, 0, 0, 0, 0]; const T = at(3) * 30; for (let i = 0; i < Math.floor(T); i++) h = h.map((x, j) => (j % 6 ? sum(near(E, j).map(([u, w]) => w * h[u])) / sum(near(E, j).map((e) => e[1])) : x)); if (at(3) === 1) h = exact; if (at(3) && at(3) < 1) { const nx = h.map((x, j) => (j % 6 ? sum(near(E, j).map(([u, w]) => w * h[u])) / sum(near(E, j).map((e) => e[1])) : x)); h = mix(h, nx, T % 1); }
      const live = Math.max(at(4), 0), I = sum(near(E, 0).map(([u, w]) => w * (1 - exact[u])));
      E.forEach(([a, b, w]) => { if (!w) return; link(g, P[a], P[b], { c: live ? tint('soft', 'yellow', live * 0.8) : 'soft', w: 1.5 + 2 * w, o: at(0) * 0.8 }); if (live) { const cur = w * Math.abs(exact[a] - exact[b]), [p, q] = exact[a] > exact[b] ? [P[a], P[b]] : [P[b], P[a]], t = at(5) + at(4) + end; if (cur > 0.005) range(3).forEach((i) => { const s = (i / 3 + t * cur * 4) % 1; g.dot(mix(p, q, s), { r: 1.5 + 5 * cur, c: 'ink', o: live }); }); } });
      const avg = at(2) * (1 - at(3)); if (avg) near(E, 3).forEach(([u]) => { const [p, q] = between(P[u], P[3], 19); g.arrow(p, q, { c: 'green', w: 3.5, upto: at(2), o: avg }); });
      const num = at(1); P.forEach((p, i) => { const fixed = i % 6 === 0, c = tint('blue', 'yellow', num ? h[i] : i ? 0 : 1); node(g, fixed ? (i ? '0' : '1') : num ? (at(3) || at(3) === 1 ? two(h[i]) : '?') : names[i], p, { r: 18, size: num && !fixed ? 12 : 14, c: num ? c : fixed ? c : 'soft', o: fixed && !num ? 0 : at(0) }); if (fixed && !num) node(g, '', p, { r: 18, c, o: at(0) }); if (!fixed) say(g, names[i], p[0] + (i === 3 ? 0 : 0), p[1] + (p[1] < 100 ? -29 : 30), { c: 'soft', o: num }); });
      say(g, 'home', 40, 182, { c: 'yellow', bold: true, o: at(0) }); say(g, 'river', 360, 182, { c: 'blue', bold: true, o: at(0) }); if (avg) say(g, 'average', 206, 104, { c: 'green', bold: true, o: during(at(2), 0.5, 1) * avg });
      const r = seeded(17), walk = [3]; for (let i = 0; i < 40 && walk[walk.length - 1] % 6; i++) { const nb = near(E, walk[walk.length - 1]); walk.push(nb[Math.floor(r() * nb.length)][0]); } if (!at(1)) runner(g, walk.map((i) => P[i]), at(0), { c: 'pink', r: 7 });
      say(g, '1 volt', 40, 110, { c: 'yellow', o: live, size: 12 }); say(g, '0 volts', 360, 110, { c: 'blue', o: live, size: 12 }); say(g, `from C: home with chance ${two(exact[3])}`, 130, 286, { c: 'ink', bold: true, o: at(5), size: 13 }); say(g, `resistance ${two(1 / I)}`, 322, 286, { c: 'yellow', bold: true, o: end, size: 13 });
    },
  },
  36: {
    title: 'Which pages matter?',
    beats: [
      { say: 'Six pages and their links. A page should count for a lot if pages that count for a lot link to it. That sounds circular.' },
      { say: 'Start by giving all pages the same score. Then every page shares its score equally among the pages it links to.' },
      { say: 'Repeat, and see where the score goes. Bigger circles hold more of it.', move: 3.6 },
      { say: 'But E and F link only to each other. Score flows in and never comes out, until those two hold almost everything.', move: 4 },
      { say: 'So let the reader get bored: with chance 15% she jumps to any page at random. Now something always flows back.', move: 4 },
      { say: 'Each round, any two starting guesses come closer by the factor 0.85. So they all end at the same scores.' },
      { say: 'Set how often the reader follows a link. Near 100% the trap wins. Near 0% the links stop mattering.' },
    ],
    controls: [{ id: 'd', label: 'follows links', min: 0, max: 1, step: 0.01, value: 0.85, format: (x) => `${Math.round(x * 100)}%` }],
    draw(g, at, v) {
      px(g);
      const P = [[66, 70], [62, 206], [176, 138], [206, 48], [318, 78], [312, 214]], links = [[1, 2], [2], [0, 3], [0, 4], [5], [4]], n = 6, end = at(6), step = (x, d) => { const y = Array(n).fill((1 - d) / n); links.forEach((l, i) => l.forEach((j) => { y[j] += (d * x[i]) / l.length; })); return y; }, power = (x, d, t) => { let y = x; for (let i = 0; i < Math.floor(t); i++) y = step(y, d); return mix(y, step(y, d), t % 1); }, even = Array(n).fill(1 / n);
      let x = power(even, 1, at(1) + 3 * at(2)); if (at(3)) x = power(x, 1, 40 * at(3) ** 2); if (at(4)) x = power(x, 0.85, 30 * at(4) ** 2); const guess = at(5) * (1 - end); if (guess) x = power([0, 1, 0, 0, 0, 0], 0.85, 26 * at(5) ** 1.6); if (end) x = mix(x, power(even, v.d, 400), end); if (end === 1 && v.d === 1) x = power(even, 1, 400);
      const R = (i) => 5 + 46 * Math.sqrt(Math.max(0, x[i])), trap = at(3) * (1 - at(4));
      links.forEach((l, i) => l.forEach((j) => { const two = links[j].includes(i), [p, q] = [mix(P[i], P[j], R(i) / far(P[i], P[j])), mix(P[j], P[i], (R(j) + 2) / far(P[i], P[j]))], c = trap && i > 3 ? tint('soft', 'red', trap) : 'soft'; if (two) curve(g, p, q, -11, { c, w: 2.5, head: true, o: at(0) }); else g.arrow(p, q, { c, w: 2.5, o: at(0) }); }));
      const flow = (t) => links.forEach((l, i) => l.forEach((j) => { if (x[i] > 0.01 && t > 0 && t < 1) g.dot(mix(P[i], P[j], t), { r: 2 + 9 * Math.sqrt(x[i] / l.length), c: 'yellow' }); })); flow(at(1)); if (at(2) < 1) flow((at(2) * 3) % 1); if (at(3) < 1) flow((at(3) * 6) % 1);
      if (at(4) > 0 && at(4) < 1) range(n).forEach((i) => { const t = (at(4) * 4) % 1; g.dot(mix(P[5], P[i], t), { r: 4, c: 'green', o: 0.9 }); g.dot(mix(P[4], P[i], t), { r: 4, c: 'green', o: 0.9 }); });
      P.forEach((p, i) => { g.circle(p, R(i), { c: 'back', fill: 1, w: 0, o: at(0) }); g.circle(p, R(i), { c: trap && i > 3 ? tint('blue', 'red', trap) : 'blue', fill: 0.75, w: 2, o: at(0) }); const big = R(i) > 17, [ux, uy] = [[-1, 0], [-1, 0], [1, 0.3], [0, -1], [1, 0], [1, 0]][i], q = big ? [p[0], p[1] + 9] : [p[0] + ux * (R(i) + 20), p[1] + uy * (R(i) + 12)]; say(g, letter(i), p[0], p[1] - (big && at(1) ? 7 : 0), { bold: true, size: 13, o: at(0) }); say(g, `${Math.round(x[i] * 100)}%`, q[0], q[1], { size: 12, c: 'ink', o: at(1) }); });
      say(g, 'jumps', 236, 130, { c: 'green', bold: true, o: at(4) * (1 - at(5)) }); say(g, 'all score starts at B', 200, 284, { c: 'soft', o: guess });
    },
  },
  37: {
    title: 'Why choosing points can be as hard as logic',
    beats: [
      { say: 'Three switches $x$, $y$, $z$, each on or off. Every triangle is a demand: at least one of its corners must be true.' },
      { say: 'A corner “not $x$” is true when $x$ is off. Finding a setting that meets all the demands is a famous hard problem.' },
      { say: 'Also join each word to its opposite wherever it occurs. Now it’s simply a graph.' },
      { say: 'If a setting meets every demand, pick one true corner from each triangle. Opposites are never both true, so no two are joined.' },
      { say: 'And the other way: 3 points, no two joined, must be one from each triangle and never opposites. They tell you the switches.' },
      { say: 'So a fast way to find large sets of unjoined points would also solve every puzzle of this kind. Nobody knows one.' },
      { say: 'Set the switches. You find 3 unjoined true corners exactly when all three demands are met.' },
    ],
    controls: ['x', 'y', 'z'].map((s, i) => ({ id: s, label: `$${s}$`, min: 0, max: 1, step: 1, value: i === 2 ? 0 : i === 0 ? 0 : 1, format: (a) => (a ? 'on' : 'off') })),
    draw(g, at, v) {
      px(g);
      const end = at(6), C = [[76, 126], [200, 126], [324, 126]], words = [['x', 'y', '¬z'], ['¬x', 'z', 'y'], ['¬x', '¬y', 'z']], set = end ? v : { x: 0, y: 1, z: 0 }, corner = (t, k) => { const a = ((-90 + [0, 240, 120][k]) * Math.PI) / 180; return [C[t][0] + 44 * Math.cos(a), C[t][1] + 44 * Math.sin(a)]; }, truth = (w) => (w[0] === '¬' ? !set[w[1]] : !!set[w]), pick = words.map((W) => W.findIndex(truth)), sel = Math.max(at(3), end), joins = [[[0, 0], [1, 0], 0], [[0, 0], [2, 0], 42], [[0, 2], [1, 1], 0], [[1, 2], [2, 1], 0], [[0, 1], [2, 1], -46], [[0, 2], [2, 2], -30]];
      const tie = at(2); joins.forEach(([[a, i], [b, j], h], k) => curve(g, corner(a, i), corner(b, j), h, { c: 'red', w: 2.5, dash: true, o: tie * 0.9, upto: seg(tie, k / 2, 4) }));
      words.forEach((W, t) => { const met = pick[t] >= 0; range(3).forEach((k) => link(g, corner(t, k), corner(t, (k + 1) % 3), { c: 'soft', w: 3, o: at(0) })); if (sel && !met) say(g, 'not met', C[t][0], C[t][1] + 4, { c: 'red', size: 12, bold: true, o: sel }); W.forEach((w, k) => { const on = at(1) && truth(w), chosen = sel && pick[t] === k; node(g, w, corner(t, k), { r: 15, size: 14, c: chosen ? tint('blue', 'yellow', sel) : on ? tint('soft', 'blue', at(1)) : 'soft', o: at(0) }); if (chosen) g.circle(corner(t, k), 20, { c: 'yellow', w: 2.5, to: 360 * sel }); }); });
      ['x', 'y', 'z'].forEach((s, i) => { const X = 100 + i * 100, on = set[s], t = at(1); g.rect(X - 22, 242, 44, 22, { c: on ? 'blue' : 'soft', fill: 0.3, w: 1.5, o: at(0) }); g.circle([X + (on ? 11 : -11) * t, 253], 8, { c: on ? 'blue' : 'soft', fill: 1, w: 0, o: at(0) }); say(g, s, X - 36, 253, { bold: true, size: 15, o: at(0) }); say(g, on ? 'on' : 'off', X, 276, { size: 12, c: 'soft', o: t }); });
      const back4 = at(4) * (1 - at(5)); if (back4) pick.forEach((k, t) => { const w = words[t][k], i = 'xyz'.indexOf(w[w.length - 1]); runner(g, [corner(t, k), [100 + i * 100, 240]], at(4), { c: 'yellow' }); g.line([[100 + i * 100 - 25, 239], [100 + i * 100 + 25, 239], [100 + i * 100 + 25, 267], [100 + i * 100 - 25, 267], [100 + i * 100 - 25, 239]], { c: 'yellow', w: 2.5, upto: during(at(4), 0.7, 1), o: back4 }); }); if (at(5) && !end) pick.forEach((k, t) => g.circle(corner(t, k), 20 + 16 * at(5), { c: 'yellow', o: 1 - at(5) }));
      if (end) { const c = pick.filter((k) => k >= 0).length; say(g, c === 3 ? '3 unjoined points' : `only ${c}`, 200, 20, { c: c === 3 ? 'yellow' : 'red', bold: true, size: 15, o: end }); }
    },
  },
  38: {
    title: 'A round trip at most twice too long',
    beats: [
      { say: 'Visit all 8 towns and come back, by the shortest route. No fast exact method is known. Can we at least promise something?' },
      { say: 'Here’s the best trip, though we usually can’t find it. Drop one leg, and what’s left still joins all the towns.' },
      { say: 'The cheapest way to join them all is the smallest tree, and that’s easy to find. So the tree is no longer than the best trip.' },
      { say: 'Walk all the way round the tree. You use each line twice, so the walk is at most twice as long as the best trip.', move: 4.5 },
      { say: 'You pass some towns again. Skip those and go straight to the next new one. A straight line is never longer.', move: 4 },
      { say: 'So this trip is at most twice the best, and we can prove it without ever knowing the best.' },
      { say: 'Try other maps. The ratio usually stays far below 2, and it can never pass it.' },
    ],
    controls: [{ id: 's', label: 'map', min: 1, max: 30, step: 1, value: 1 }],
    draw(g, at, v) {
      px(g);
      const end = at(6), r = seeded((end ? v.s : 1) * 13 + 4), P = []; for (let i = 0; i < 900 && P.length < 8; i++) { const p = [26 + r() * 230, 30 + r() * 226]; if (P.every((q) => far(p, q) > 48)) P.push(p); }
      const n = P.length, E = range(n).flatMap((i) => range(i).map((j) => [j, i, far(P[i], P[j])])), T = kruskal(E), tree = sum(T.map((e) => e[2])), best = trip(P), up = Array(n).fill(-1), walk = [], pre = []; const go = (u, from) => { walk.push(u); pre.push(u); near(T, u).map((e) => e[0]).filter((w) => w !== from).sort((a, b) => Math.atan2(P[a][1] - P[u][1], P[a][0] - P[u][0]) - Math.atan2(P[b][1] - P[u][1], P[b][0] - P[u][0])).forEach((w) => { up[w] = u; go(w, u); walk.push(u); }); }; go(0, -1); const short = [...pre, 0], len = sum(short.slice(1).map((u, i) => far(P[u], P[short[i]])));
      const seeBest = at(1) * (1 - at(2)) , long = best.order.slice(1).reduce((m, u, i) => (far(P[u], P[best.order[i]]) > far(P[best.order[m + 1]], P[best.order[m]]) ? i : m), 0), treeO = at(2) * (1 - 0.75 * at(4)), cut = at(4);
      best.order.slice(1).forEach((u, i) => link(g, P[best.order[i]], P[u], { c: 'green', w: 4, upto: seg(during(at(1), 0, 0.7), i, n), o: seeBest * (i === long ? 1 - during(at(1), 0.75, 1) * 0.85 : 1), dash: i === long && at(1) > 0.75 }));
      T.forEach(([a, b], i) => link(g, P[a], P[b], { c: 'blue', w: 4, upto: seg(at(2), i, n - 1), o: treeO }));
      const off = (a, b) => { const d = far(P[a], P[b]), u = [(-6 * (P[b][1] - P[a][1])) / d, (6 * (P[b][0] - P[a][0])) / d]; return [[P[a][0] + u[0], P[a][1] + u[1]], [P[b][0] + u[0], P[b][1] + u[1]]]; }; if (at(3) && !end) walk.slice(1).forEach((u, i) => g.line(off(walk[i], u), { c: 'pink', w: 2.5, upto: seg(at(3), i, walk.length - 1), o: 1 - 0.8 * cut })); if (!cut) runner(g, walk.map((i) => P[i]), at(3));
      short.slice(1).forEach((u, i) => link(g, P[short[i]], P[u], { c: 'yellow', w: 4.5, upto: end ? seg(end, i, n) : seg(cut, i, n), o: cut })); if (at(5) && !end) best.order.slice(1).forEach((u, i) => link(g, P[best.order[i]], P[u], { c: 'green', w: 2.5, dash: true, upto: seg(at(5), i, n) })); if (end) best.order.slice(1).forEach((u, i) => link(g, P[best.order[i]], P[u], { c: 'green', w: 2, dash: true, o: 0.8 * end }));
      P.forEach((p, i) => { const again = cut && !at(5) && walk.indexOf(i) !== walk.lastIndexOf(i); node(g, letter(i), p, { c: again ? 'soft' : 'soft', o: at(0) }); });
      const k = 200 / (2 * best.size), bar = (x, s, L, c, o) => { if (o <= 0) return; g.rect(x, 256 - L * k * o, 20, L * k * o, { c, fill: 0.7, w: 0, o }); say(g, s, x + 10, 270, { c, size: 12, o }); }; bar(276, 'best', best.size, 'green', at(1)); bar(308, 'tree', tree, 'blue', at(2)); bar(340, 'walk', 2 * tree, 'pink', at(3)); bar(372, 'trip', len, 'yellow', cut); g.line([[270, 256 - 2 * best.size * k], [396, 256 - 2 * best.size * k]], { c: 'green', dash: true, w: 2, o: at(3), upto: at(3) }); say(g, 'twice the best', 334, 40, { c: 'green', size: 12, o: at(3) }); say(g, `${two(len / best.size)} times the best`, 140, 286, { c: 'yellow', bold: true, size: 15, o: at(5) });
    },
  },
  39: {
    title: 'Small notes that find a missing link',
    beats: [
      { say: 'Cables are added and removed all the time, far too many to store. Can each point keep just one short note, and still help us find links?' },
      { say: 'Give each cable a code. A point combines the codes of its cables: in every column it writes 1 if the number of ones is odd.' },
      { say: 'Combine the notes of A and B in the same way. The cable between them is counted twice, so it cancels itself.' },
      { say: 'Take all of A to D. Every cable inside the group cancels. What’s left is exactly the code of the one cable leading out.' },
      { say: 'We never looked inside the group. The four notes alone told us where it connects to the rest.' },
      { say: 'Removing a cable is just as easy: add its code to both ends once more, and it’s gone from the notes.' },
      { say: 'Choose the group. With several cables leading out their codes mix, so real notes also keep random samples of the cables.' },
    ],
    controls: [{ id: 'k', label: 'group goes to', min: 1, max: 7, step: 1, value: 4, format: (k) => letter(k - 1) }],
    draw(g, at, v) {
      px(g);
      const P = [[42, 70], [118, 44], [52, 168], [140, 140], [150, 236], [62, 258], [222, 262]], E = [[0, 1, 5], [0, 2, 1], [1, 3, 14], [2, 3, 12], [0, 3, 7], [3, 4, 10], [4, 5, 4], [4, 6, 9]], bits = (x) => x.toString(2).padStart(4, '0'), end = at(6), k = end ? v.k : at(3) ? 4 : at(2) ? 2 : 0, group = range(k), del = at(5) * (1 - end), note = (i) => E.reduce((s, [a, b, c], j) => ((a === i || b === i) && !(j === 2 && del > 0.5) ? s ^ c : s), 0), inn = (i) => group.includes(i), total = group.reduce((s, i) => s ^ note(i), 0), out = E.filter(([a, b]) => inn(a) !== inn(b)), glow = end || at(3) || at(2);
      E.forEach(([a, b, c], j) => { const inside = inn(a) && inn(b), leaving = inn(a) !== inn(b) && (at(3) || end), gone = j === 2 ? del : 0; link(g, P[a], P[b], { c: leaving ? 'yellow' : inside ? tint('soft', 'faint', glow) : 'soft', w: leaving ? 5 : 2.5, dash: inside && glow > 0.5, o: at(0) * (1 - 0.85 * gone) }); beside(g, bits(c), P[a], P[b], { size: 12, mono: true, by: [13, -24, 24, 14, 15, 26, 13, 13][j], c: leaving ? 'yellow' : 'soft', bold: leaving, o: at(1) * (1 - 0.8 * gone), at: j === 4 ? 0.42 : 0.5 }); });
      if (at(1) > 0 && at(1) < 1) E.forEach(([a, b]) => { const m = mix(P[a], P[b], 0.5); g.dot(mix(m, P[a], at(1)), { r: 4, c: 'pink' }); g.dot(mix(m, P[b], at(1)), { r: 4, c: 'pink' }); });
      P.forEach((p, i) => node(g, letter(i), p, { c: inn(i) ? tint('soft', 'green', glow) : 'soft', o: at(0) }));
      const X = 268, Y = (i) => 40 + i * 25; say(g, 'notes', X + 52, 18, { c: 'pink', o: at(1) }); range(7).forEach((i) => { const on = inn(i), o = at(1) * (k && !on ? 0.35 : 1); say(g, letter(i), X, Y(i), { c: on ? 'green' : 'soft', bold: true, o }); [...bits(note(i))].forEach((b, j) => say(g, b, X + 28 + j * 17, Y(i), { mono: true, size: 15, c: on ? 'ink' : 'soft', o })); });
      g.line([[X - 8, 206], [X + 98, 206]], { c: 'soft', w: 1.5, o: glow }); if (k) [...bits(total)].forEach((b, j) => say(g, b, X + 28 + j * 17, 224, { mono: true, size: 18, bold: true, c: 'yellow', o: seg(end || (at(3) ? at(3) : at(2)), j, 4) }));
      const sayOut = out.length === 1 ? `the code of ${letter(out[0][0])}${letter(out[0][1])}` : out.length ? `${out.length} cables mixed` : 'nothing leads out'; say(g, at(3) || end ? sayOut : 'A and B together', X + 48, 250, { c: 'yellow', o: during(end || at(3) || at(2), 0.6, 1), size: 13 }); if (at(4) > 0 && at(4) < 1) runner(g, [[X + 52, 224], mix(P[3], P[4], 0.5)], at(4), { c: 'yellow' }); if (at(5) && !end) { const m = mix(P[1], P[3], 0.5); [1, 3].forEach((i) => runner(g, [m, P[i], [X + 50, Y(i)]], at(5), { c: 'red' })); }
    },
  },
  40: {
    title: 'What to keep when you can’t keep everything',
    beats: [
      { say: 'Lines of a huge graph stream past once. We can store only a few. Which ones should we keep, so that distances stay about right?' },
      { say: 'One rule: keep a new line only if its two ends are more than 3 steps apart in what has been kept so far.' },
      { say: 'Watch the rest go by. Kept lines are blue, all others are forgotten.', move: 6 },
      { say: 'Every forgotten line has a detour of at most 3 steps. That’s the only reason we were allowed to forget it.' },
      { say: 'So take any route in the full graph and replace each line by its detour. It gets at most 3 times as long.' },
      { say: 'And few lines are kept. A loop of 4 or fewer can’t arise, since its last line would have been refused. Such graphs are thin.' },
      { say: 'Allow longer detours and you store less. Allow very long ones, and a tree is all that’s left.' },
    ],
    controls: [{ id: 't', label: 'longest detour', min: 1, max: 9, step: 2, value: 3 }],
    draw(g, at, v) {
      px(g);
      const r = seeded(21), P = []; for (let i = 0; i < 4000 && P.length < 18; i++) { const p = [26 + r() * 348, 24 + r() * 214]; if (P.every((q) => far(p, q) > 52)) P.push(p); } const n = P.length, all = shuffled(r, range(n).flatMap((i) => range(i).filter((j) => far(P[i], P[j]) < 134 && P.every((q, k) => k === i || k === j || Math.abs((P[j][0] - P[i][0]) * (q[1] - P[i][1]) - (P[j][1] - P[i][1]) * (q[0] - P[i][0])) / far(P[i], P[j]) > 11 || far(q, P[i]) > far(P[i], P[j]) || far(q, P[j]) > far(P[i], P[j]))).map((j) => [j, i, 1]))), end = at(6), t = end ? v.t : 3, kept = [], fate = all.map(([a, b]) => { const d = hops(kept, a).d[b] ?? 99; if (d > t) { kept.push([a, b, 1]); return true; } return false; });
      const T = end ? all.length : Math.round(at(1) * 3 + at(2) * (all.length - 3)), show = at(0) * (1 - at(1)), full = at(4) * (1 - at(5));
      all.forEach(([a, b], i) => { const seen = i < T; if (show) link(g, P[a], P[b], { c: 'soft', w: 1.5, o: 0.5 * show * during(at(0), i / all.length / 1.5, i / all.length / 1.5 + 0.3) }); if (seen && !fate[i]) link(g, P[a], P[b], { c: 'soft', w: 1.2, o: end ? 0.18 : i > T - 4 && at(2) < 1 ? 0.8 : 0.18 }); if (i === T && at(2) > 0 && at(2) < 1) link(g, P[a], P[b], { c: 'yellow', w: 3 }); });
      all.forEach(([a, b], i) => { if (i < T && fate[i]) link(g, P[a], P[b], { c: 'blue', w: 4.5, upto: end || 1 }); });
      const way = (a, b) => back(hops(kept, a).up, b), lost = all.filter((_, i) => !fate[i]), one1 = lost.find(([a, b]) => way(a, b).length === 4) ?? lost[0], d3 = at(3) * (1 - at(4)); if (d3 && one1) { link(g, P[one1[0]], P[one1[1]], { c: 'red', w: 3, dash: true, o: d3 }); const w = way(one1[0], one1[1]); w.slice(1).forEach((u, i) => link(g, P[w[i]], P[u], { c: 'yellow', w: 6, upto: seg(at(3), i, w.length - 1), o: d3 })); }
      const L = range(n).reduce((a, b) => (P[b][0] < P[a][0] ? b : a)), Rr = range(n).reduce((a, b) => (P[b][0] > P[a][0] ? b : a)), route = back(hops(all, L).up, Rr), detour = route.slice(1).flatMap((u, i) => way(route[i], u).slice(i ? 1 : 0)); if (full) { route.slice(1).forEach((u, i) => link(g, P[route[i]], P[u], { c: 'red', w: 3, dash: true, o: full, upto: seg(during(at(4), 0, 0.4), i, route.length - 1) })); detour.slice(1).forEach((u, i) => link(g, P[detour[i]], P[u], { c: 'yellow', w: 6, o: full, upto: seg(during(at(4), 0.4, 1), i, detour.length - 1) })); say(g, `${route.length - 1} lines become ${detour.length - 1}`, 110, 284, { c: 'yellow', bold: true, size: 14, o: during(at(4), 0.7, 1) * full }); }
      P.forEach((p) => g.dot(p, { r: 6, c: 'ink', o: at(0) })); if (at(5) && !end) kept.forEach(([a, b], i) => g.dot(mix(P[a], P[b], 0.5), { r: 5 * seg(at(5), i, kept.length), c: 'pink' }));
      const k = fate.slice(0, T).filter(Boolean).length; say(g, `kept ${k} of ${T}`, 384, 284, { align: 'right', bold: true, size: 15, c: 'blue', o: at(1) });
    },
  },
  42: {
    title: 'Why occasional big costs can be cheap',
    beats: [
      { say: 'A list lives in a block of memory. When the block is full, a new one twice as big is needed, and everything must be copied.', move: 4 },
      { say: 'Here’s the cost of each item added. It’s usually 1, but now and then it’s huge. Is that bad?', move: 3 },
      { say: 'Let every item pay 3 coins: 1 for being written, and 2 that are left lying on it.' },
      { say: 'When a block of 16 is full, the 8 items added since the last copy have 2 coins each. That’s 16, exactly enough to copy all 16.', move: 3 },
      { say: 'So the savings never run out. However long the list gets, the total cost stays below 3 coins per item.' },
      { say: 'Change how much bigger each new block is. Small steps mean constant copying, while large ones leave more of the block empty.' },
    ],
    controls: [{ id: 'f', label: 'block grows', min: 1.1, max: 4, step: 0.1, value: 2, format: (x) => `× ${one(x)}` }],
    draw(g, at, v) {
      px(g);
      const end = at(5), F = end ? v.f : 2, N = 33, sizes = [], cost = [], room = []; let cap = 1; range(N).forEach((i) => { let c = 1; if (i >= cap) { c += i; cap = Math.max(cap + 1, Math.floor(cap * F + 1e-9)); sizes.push(i); } cost.push(c); room.push(cap); });
      const T = end ? N * end : at(4) ? 33 : at(2) ? 32 : at(1) ? 17 + 16 * at(1) : 17 * at(0), k = Math.max(1, Math.min(N, Math.floor(T))), f = T - Math.floor(T), copy = at(3) > 0 && !at(4), cur = copy ? 16 : k, block = copy ? 16 : room[k - 1], w = copy ? 22 : 11, X = (i) => (copy ? 24 + i * 22 : 24 + (i % 32) * 11), Y = (i) => (copy ? 36 : 34 + Math.floor(i / 32) * 22), tall = copy ? 22 : 18;
      range(Math.min(block, 128)).forEach((i) => g.rect(X(i), Y(i), w - 2, tall, { c: 'soft', fill: 0.08, w: 1, o: at(0) ? 1 : 0 })); range(cur).forEach((i) => g.rect(X(i), Y(i), w - 2, tall, { c: 'blue', fill: 0.75, w: 0, o: copy ? 1 - 0.7 * seg(at(3), i, 16) : 1 })); say(g, `block of ${block}, ${cur} used`, 24, 18, { align: 'left', c: 'soft', size: 13, o: at(0) });
      const coins = at(2) * (1 - at(4)); if (coins && !end) { const from = copy ? 8 : 16; range(copy ? 16 : 32).filter((i) => i >= from && i < cur).forEach((i) => [0, 1].forEach((j) => { const home = copy ? [X(i) + 5.5 + 9 * j, Y(i) + 11] : [X(i) + 4.5, Y(i) + 5 + 8 * j], goal = [X((i - from) * 2 + j) + 10, 124], t = copy ? during(at(3), 0.1 + ((i - from) / 8) * 0.4, 0.5 + ((i - from) / 8) * 0.4) : 1; g.dot(mix(home, goal, copy ? t : 0), { r: copy ? 4 : 3, c: 'yellow', o: copy ? 1 : at(2) }); })); }
      if (copy) range(16).forEach((i) => g.rect(X(i), 140, 20, 22, { c: 'blue', fill: 0.75, w: 0, o: during(at(3), 0.3 + (i / 16) * 0.5, 0.45 + (i / 16) * 0.5) })); if (copy) say(g, '8 × 2 coins pay for 16 copies', 200, 92, { c: 'yellow', bold: true, o: at(3) });
      const chart = copy ? 0 : at(1), base = 262, bw = 352 / N, top = Math.max(...cost), h = 118 / Math.max(33, top); if (chart) { cost.slice(0, k).forEach((c, i) => g.rect(24 + i * bw, base - c * h, bw - 2, c * h, { c: c > 1 ? 'red' : 'blue', fill: 0.8, w: 0, o: chart })); say(g, 'cost of each item', 24, 132, { align: 'left', c: 'soft', size: 12, o: chart }); g.line([[24, base], [376, base]], { c: 'soft', w: 1.5, o: chart }); }
      const run = cost.map((_, i) => sum(cost.slice(0, i + 1)) / (i + 1)), avg = Math.max(at(4), end); if (avg && !copy) { g.line([[24, base - 3 * h], [376, base - 3 * h]], { c: 'yellow', dash: true, w: 2, o: at(4), upto: at(4) }); g.line(run.slice(0, k).map((a, i) => [24 + (i + 0.5) * bw, base - a * h]), { c: 'green', w: 3, upto: end ? 1 : at(4), o: avg }); say(g, `average cost ${two(run[k - 1])}`, 24, 284, { align: 'left', c: 'green', bold: true, size: 14, o: avg }); say(g, `up to ${Math.round(100 * Math.max(...room.slice(8).map((q, i) => 1 - (i + 9) / q)))}% empty`, 376, 284, { align: 'right', c: 'soft', size: 13, o: end }); } if (!avg && chart) say(g, `total so far ${sum(cost.slice(0, k))} for ${k} items`, 200, 284, { size: 14, bold: true, o: chart });
    },
  },
};

export default { ...first, ...partA, ...partB };
