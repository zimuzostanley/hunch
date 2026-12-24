// Every graph problem, answered a second time from the picture, table or words the player sees.
// The checks share no code with the book: mostly brute force over subsets, orders and paths,
// or a definition where the book runs an algorithm. Rungs that name an exact procedure
// (tie-breaks, traces) are simulated again from the wording.
// Not proved here: that ⌈L/2⌉ and max(sources, sinks) added edges are enough beyond 2 (the bound below is checked).
import test from 'node:test';
import assert from 'node:assert/strict';
import book from '../../site/books/graphs.js';
import { seeded } from '../../site/books/kit.js';
import { D } from './graphs/deep.js';
import partA, { also, more as moreA } from './graphs/a-index.js';
import partB, { more as moreB } from './graphs/b-index.js';

// ---------- Tools
const INF = 1e15, add = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], has = (m, i) => (m >> i) & 1;
const word = (a) => a.join(' '), num = (s) => Number(String(s).replace('−', '-'));
const pop = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
/** The picture as numbers: names, edges as index triples, neighbour lists (by name), weights. */
function read(q) {
  const { nodes, edges, directed } = q.show.graph, V = nodes.map((p) => p.id).sort(), at = Object.fromEntries(V.map((v, i) => [v, i])), n = V.length;
  const E = edges.map(([a, b, w = 1]) => [at[a], at[b], w]), arcs = directed ? E : [...E, ...E.map(([a, b, w]) => [b, a, w])], out = upTo(n).map((i) => arcs.filter((e) => e[0] === i).map((e) => [e[1], e[2]]).sort((x, y) => x[0] - y[0]));
  return { V, at, n, E, arcs, out, directed, adj: upTo(n).map((i) => out[i].reduce((m, [j]) => m | (1 << j), 0)) };
}
const floyd = (n, arcs, zero = true) => { const D = upTo(n).map((i) => upTo(n).map((j) => (zero && i === j ? 0 : INF))); arcs.forEach(([a, b, w]) => { D[a][b] = Math.min(D[a][b], w); }); for (const k of upTo(n)) for (const i of upTo(n)) for (const j of upTo(n)) if (D[i][k] < INF && D[k][j] < INF) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]); return D; };
const mul = (A, B) => A.map((r) => B[0].map((_, j) => add(r.map((x, k) => x * B[k][j]))));
const matrix = (G) => G.adj.map((m) => upTo(G.n).map((j) => has(m, j)));
/** Pieces of the vertex set `mask`, as masks. */
const pieces = (adj, mask) => { const res = []; let left = mask; while (left) { let c = left & -left, was = 0; while (c !== was) { was = c; upTo(adj.length).forEach((i) => { if (has(c, i)) c |= adj[i] & mask; }); } res.push(c); left &= ~c; } return res; };
const members = (G, m) => G.V.filter((_, i) => has(m, i));
const masks = (n) => upTo(1 << n);
const det = (M) => { const A = M.map((r) => [...r]); let d = 1; for (let i = 0; i < A.length; i++) { const p = A.findIndex((r, k) => k >= i && Math.abs(r[i]) > 1e-9); if (p < 0) return 0; if (p !== i) { [A[p], A[i]] = [A[i], A[p]]; d = -d; } d *= A[i][i]; for (let k = i + 1; k < A.length; k++) { const f = A[k][i] / A[i][i]; for (let j = i; j < A.length; j++) A[k][j] -= f * A[i][j]; } } return d; };
const orders = function* (a) { if (a.length < 2) { yield a; return; } for (let i = 0; i < a.length; i++) for (const p of orders([...a.slice(0, i), ...a.slice(i + 1)])) yield [a[i], ...p]; };
/** All simple paths from s to t, as index lists. */
const walks = (G, s, t, ok = () => true) => { const res = [], go = (p) => { const u = p.at(-1); if (u === t) { res.push(p); return; } for (const [v] of G.out[u]) if (!p.includes(v) && (v === t || ok(v))) go([...p, v]); }; go([s]); return res; };
const cost = (G, p) => add(p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1]));
const forest = (n, E) => { const c = upTo(n), f = (x) => (c[x] === x ? x : (c[x] = f(c[x]))); return E.every(([a, b]) => { const x = f(a), y = f(b); c[x] = y; return x !== y; }); };
/** Lightest spanning tree, Prim over a matrix. */
const mst = (n, E) => { const W = upTo(n).map(() => Array(n).fill(INF)); E.forEach(([a, b, w]) => { W[a][b] = W[b][a] = Math.min(W[a][b], w); }); const inn = [0]; let t = 0; while (inn.length < n) { let best = [INF]; for (const a of inn) for (const b of upTo(n)) if (!inn.includes(b) && W[a][b] < best[0]) best = [W[a][b], b]; if (best[0] >= INF) return INF; t += best[0]; inn.push(best[1]); } return t; };
/** Smallest cut from s to t over all vertex sets: [value, how many sets, one set]. */
const cutValue = (n, arcs, s, t) => { let best = [INF, 0, 0]; for (const m of masks(n)) if (has(m, s) && !has(m, t)) { const w = add(arcs.filter(([a, b]) => has(m, a) && !has(m, b)).map((e) => e[2])); if (w < best[0]) best = [w, 1, m]; else if (w === best[0]) best[1]++; } return best; };
const independent = (G, m) => G.V.every((_, i) => !has(m, i) || !(G.adj[i] & m));
const isClique = (G, m) => G.V.every((_, i) => !has(m, i) || (G.adj[i] & m) === (m & ~(1 << i)));
const alpha = (G) => Math.max(...masks(G.n).filter((m) => independent(G, m)).map(pop));
const omega = (G) => Math.max(...masks(G.n).filter((m) => isClique(G, m)).map(pop));
/** Largest matching inside a vertex set, by recursion on its lowest vertex. */
const pairing = (adj) => { const memo = new Map([[0, 0]]), go = (m) => { if (memo.has(m)) return memo.get(m); const i = 31 - Math.clz32(m & -m), r = m & ~(1 << i); let b = go(r); for (let j = 0; j < adj.length; j++) if (has(adj[i] & r, j)) b = Math.max(b, 1 + go(r & ~(1 << j))); memo.set(m, b); return b; }; return go; };
/** Depth-first search with an explicit stack. */
function dfs(G, roots = upTo(G.n)) { const d = Array(G.n).fill(0), f = Array(G.n).fill(0), up = Array(G.n).fill(-1), tops = []; let t = 0; for (const r of roots) { if (d[r]) continue; tops.push(r); d[r] = ++t; const st = [[r, 0]]; while (st.length) { const top = st.at(-1), e = G.out[top[0]][top[1]++]; if (!e) { f[top[0]] = ++t; st.pop(); } else if (!d[e[0]]) { d[e[0]] = ++t; up[e[0]] = top[0]; st.push([e[0], 0]); } } } return { d, f, up, tops }; }
const above = (up, v) => { const a = []; for (let x = v; x >= 0; x = up[x]) a.push(x); return a; };
const rank = (d) => d.map((x) => d.filter((y) => y <= x).length);
/** A tree hung from root: parents, depths, subtree masks, children by name. */
function hang(G, root) { const { up } = dfs(G, [root]), kids = upTo(G.n).map((v) => upTo(G.n).filter((c) => up[c] === v)), sub = upTo(G.n).map((v) => upTo(G.n).filter((x) => above(up, x).includes(v)).reduce((m, x) => m | (1 << x), 0)); return { up, kids, sub, depth: upTo(G.n).map((v) => above(up, v).length - 1), root }; }
/** Solve the Laplacian system with some values pinned, by repeated averaging of exact elimination. */
function pin(G, fixed) { const n = G.n, M = upTo(n).map((i) => (i in fixed ? [...upTo(n).map((j) => +(i === j)), fixed[i]] : [...upTo(n).map((j) => (i === j ? G.out[i].length : -has(G.adj[i], j))), 0])); for (let i = 0; i < n; i++) { const p = upTo(n).filter((k) => k >= i).sort((a, b) => Math.abs(M[b][i]) - Math.abs(M[a][i]))[0]; [M[p], M[i]] = [M[i], M[p]]; for (let k = 0; k < n; k++) if (k !== i && M[k][i]) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; } } return upTo(n).map((i) => M[i][n] / M[i][i]); }
const treeCount = (n, E) => { const L = upTo(n).map(() => Array(n).fill(0)); E.forEach(([a, b]) => { L[a][a]++; L[b][b]++; L[a][b]--; L[b][a]--; }); return Math.round(det(L.slice(1).map((r) => r.slice(1)))); };
/** Effective resistance = trees after joining s and t, over trees. */
const reff = (G, s, t) => { const to = (x) => { const y = x === t ? s : x; return y > t ? y - 1 : y; }; return treeCount(G.n - 1, G.E.map(([a, b]) => [to(a), to(b)]).filter(([a, b]) => a !== b)) / treeCount(G.n, G.E); };
/** Expected steps to reach t, by iterating the averaging equations. */
const steps = (G, t) => { let h = Array(G.n).fill(0); for (let k = 0; k < 20000; k++) { const was = h[0] + h[1] + h[2] + h[3]; h = h.map((_, v) => (v === t ? 0 : 1 + add(G.out[v].map(([u]) => h[u])) / G.out[v].length)); if (k > 50 && Math.abs(h[0] + h[1] + h[2] + h[3] - was) < 1e-11) break; } return h; };
const boundary = (G, m) => G.E.filter(([a, b]) => has(m, a) !== has(m, b));
const volume = (G, m) => add(G.adj.map((x, i) => (has(m, i) ? pop(x) : 0)));
const maskOf = (G, s) => s.match(/\b[A-J]\b|[A-J](?=[,}])/g).reduce((m, x) => m | (1 << G.at[x]), 0);
/** "A 3, B −2" as an array in vertex order. */
const values = (G, s) => { const x = Array(G.n).fill(0); for (const m of s.matchAll(/\b([A-JST]) (−?\d+(?:\.\d+)?)/g)) x[G.at[m[1]]] = num(m[2]); return x; };
const grab = (q, re) => { const m = q.ask.match(re); assert.ok(m, `cannot read ${q.ask}`); return m.slice(1); };
const pairsOf = (s) => s.match(/\b[A-J1-9]{2}\b/g);
const ruled = (q) => grab(q, /[Rr]oot(?:ed at| of this tree is| from the root)? ([A-J])/)[0];

// ---------- One check for each rung: what the answer should be
const C = {
  walks: [
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), A = matrix(G); return mul(mul(A, A), A)[s][t]; },
    (q, G) => { const s = G.at[grab(q, /end at (\w)/)[0]], A = matrix(G), B = mul(A, A); return mul(B, B)[s][s]; },
  ],
  'edge-counts': [
    (q, G) => { const [i, j] = grab(q, /block of (\w) start.*block of (\w)\?/).map((v) => G.at[v]), all = G.V.flatMap((_, v) => G.out[v].map(() => v)); return [all.indexOf(i), all.lastIndexOf(j)]; },
    (q) => { const [n, c] = grab(q, /has (\d+) vertices and exactly (\d+)/).map(Number), s = Number(q.ask.match(/at least (\d+)/)?.[1] ?? 1); let lo = [0], hi = [0]; for (let k = 0; k < c; k++) { const a = Array(n + 1).fill(INF), b = Array(n + 1).fill(-INF); for (let x = 0; x <= n; x++) for (let y = s; x + y <= n; y++) { a[x + y] = Math.min(a[x + y], (lo[x] ?? INF) + y - 1); b[x + y] = Math.max(b[x + y], (hi[x] ?? -INF) + (y * (y - 1)) / 2); } lo = a; hi = b; } return [lo[n], hi[n]]; },
  ],
  'bfs-order': [
    (q, G) => { const o = [G.at[grab(q, /from (\w)/)[0]]]; for (let i = 0; i < o.length; i++) for (let v = 0; v < G.n; v++) if (has(G.adj[o[i]], v) && !o.includes(v)) o.push(v); return word(o.map((v) => G.V[v])); },
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), A = matrix(G); let B = A, k = 1; while (!B[s][t]) { B = mul(B, A); k++; } return [k, B[s][t]]; },
  ],
  'many-sources': [
    (q, G) => { const [a, b] = grab(q, /sources (\w) and (\w)/).map((v) => G.at[v]), D = floyd(G.n, G.arcs); return add(G.V.map((_, v) => Math.min(D[a][v], D[b][v]))); },
    (q, G) => { const D = floyd(G.n, G.arcs)[G.at[grab(q, /from (\w)\./)[0]]]; return q.fields.map((f) => D[G.at[f.label]]); },
  ],
  'dfs-times': [
    (q, G) => { const x = G.at[grab(q, /times of (\w)/)[0]], { d, f } = dfs(G); return [d[x], f[x]]; },
    (q, G) => { const { d, up } = dfs(G), c = [0, 0, 0, 0]; G.E.forEach(([a, b]) => { c[up[b] === a ? 0 : above(up, a).includes(b) ? 1 : above(up, b).includes(a) ? 2 : 3]++; }); assert.ok(d.every(Boolean)); return c; },
  ],
  intervals: [
    (q) => { const x = grab(q, /down to (\w)/)[0], T = q.show.table.rows, me = T.find((r) => r[0] === x); return word(T.filter((r) => r[1] <= me[1] && r[2] >= me[2]).sort((a, b) => a[1] - b[1]).map((r) => r[0])); },
    (q) => { const t = Object.fromEntries(q.show.table.rows.map(([v, d, f]) => [v, [d, f]])), bad = q.options.filter((o) => { const [u, v] = o.split('→'); return t[u][1] < t[v][0]; }); assert.equal(bad.length, 1); return bad[0]; },
  ],
  'topo-order': [
    (q, G) => { const go = (o) => { if (o.length === G.n) return o; for (let v = 0; v < G.n; v++) if (!o.includes(v) && G.E.every(([a, b]) => b !== v || o.includes(a))) { const r = go([...o, v]); if (r) return r; } return null; }; return word(go([]).map((v) => G.V[v])); },
    (q, G) => { const { f } = dfs(G), o = upTo(G.n).sort((a, b) => f[b] - f[a]); assert.ok(G.E.every(([a, b]) => o.indexOf(a) < o.indexOf(b))); return word(o.map((v) => G.V[v])); },
  ],
  'dag-dp': [
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]); return walks(G, s, t).length; },
    (q, G) => { const x = G.at[grab(q, /can event (\w)/)[0]], [S, T] = [G.at.S, G.at.T], all = walks(G, S, T).map((p) => [p, cost(G, p)]), L = Math.max(...all.map((a) => a[1])); return [L, L - Math.max(...all.filter((a) => a[0].includes(x)).map((a) => a[1]))]; },
  ],
  'order-counting': [
    (q, G) => [...orders(upTo(G.n))].filter((o) => G.E.every(([a, b]) => o.indexOf(a) < o.indexOf(b))).length,
    (q, G) => { const D = floyd(G.n, G.arcs), few = (join) => { const best = masks(G.n).map(() => Array(G.n).fill(INF)); upTo(G.n).forEach((v) => { best[1 << v][v] = 1; }); for (const m of masks(G.n)) for (const v of upTo(G.n)) if (best[m][v] < INF) for (const u of upTo(G.n)) if (!has(m, u)) { const c = best[m][v] + (join(v, u) ? 0 : 1); if (c < best[m | (1 << u)][u]) best[m | (1 << u)][u] = c; } return Math.min(...best.at(-1)); }; return [few((a, b) => has(G.adj[a], b)), few((a, b) => D[a][b] < INF)]; },
  ],
  scc: [
    (q, G) => { const D = floyd(G.n, G.arcs), c = G.V.map((_, u) => G.V.filter((__, v) => D[u][v] < INF && D[v][u] < INF).length); return [Math.round(add(c.map((x) => 1 / x))), Math.max(...c)]; },
    (q, G) => {
      const strong = (more) => { const D = floyd(G.n, [...G.arcs, ...more]); return D.every((r) => r.every((x) => x < INF)); }, all = upTo(G.n).flatMap((a) => upTo(G.n).filter((b) => b !== a).map((b) => [a, b, 1])), D = floyd(G.n, G.arcs), out = uniq(upTo(G.n).map((u) => upTo(G.n).filter((v) => D[u][v] < INF).join())).filter((s) => { const r = s.split(',').map(Number); return r.every((u) => r.every((v) => D[u][v] < INF)); }).length, inn = uniq(upTo(G.n).map((u) => upTo(G.n).filter((v) => D[v][u] < INF).join())).filter((s) => { const r = s.split(',').map(Number); return r.every((u) => r.every((v) => D[u][v] < INF)); }).length, need = Math.max(out, inn);
      // Exhaustive, with no theory: no set of need - 1 new edges works, and some set of need edges does (sets of up to 3).
      const fast = (more) => { const f = Array(G.n).fill(0), b = Array(G.n).fill(0); [...G.arcs, ...more].forEach(([x, y]) => { f[x] |= 1 << y; b[y] |= 1 << x; }); return [f, b].every((adj) => { let c = 1, was = 0; while (c !== was) { was = c; for (let i = 0; i < G.n; i++) if ((c >> i) & 1) c |= adj[i]; } return c === (1 << G.n) - 1; }); };
      const some = (k, from, got) => (k === 0 ? fast(got) : all.some((e, i) => i >= from && some(k - 1, i + 1, [...got, e])));
      assert.equal(fast([]), strong([]));
      if (need <= 3) { assert.ok(need === 0 || !some(need - 1, 0, []), 'fewer edges are enough'); assert.ok(some(need, 0, []), 'that many edges are not enough'); }
      return need;
    },
    (q, G) => { const { d, up } = dfs(G), id = rank(d), D = floyd(G.n, G.arcs); return q.fields.map((f) => { const u = G.at[f.label[4]]; return Math.min(id[u], ...G.E.filter(([a, b]) => above(up, a).includes(u) && D[b][a] < INF).map(([, b]) => id[b])); }); },
  ],
  'two-sat': [0, 1].map((k) => (q) => { const f = q.ask.split('\n')[0].match(/\([^)]*\)/g).map((c) => c.match(/¬?[a-f]/g)), V = 'abcdef'.slice(0, k ? 5 : 6), ok = masks(V.length).filter((m) => f.every((c) => c.some((l) => has(m, V.indexOf(l.at(-1))) === +(l.length === 1)))); if (k) return ok.length; const T = ok.filter((m) => has(m, 0)); assert.equal(T.length, 1); return upTo(5).map((i) => (has(T[0], i + 1) ? 'T' : 'F')).join(''); }),
  mst: [
    (q, G) => mst(G.n, G.E),
    (q, G) => { const o = [G.at[grab(q, /from (\w)/)[0]]]; while (o.length < G.n) o.push(G.arcs.filter(([a, b]) => o.includes(a) && !o.includes(b)).reduce((x, y) => (y[2] < x[2] ? y : x))[1]); return word(o.map((v) => G.V[v])); },
    (q, G) => { const T = G.E.filter((e) => [0, 1].some((k) => G.E.every((f) => (f[0] !== e[k] && f[1] !== e[k]) || f[2] >= e[2]))), adj = upTo(G.n).map((i) => T.reduce((m, [a, b]) => m | (a === i ? 1 << b : b === i ? 1 << a : 0), 0)); return [T.length, add(T.map((e) => e[2])), pieces(adj, 511).length]; },
  ],
  'mst-change': [
    (q, G) => { const [a, b] = [...grab(q, /Edge (\w\w)/)[0]].map((v) => G.at[v]), rest = G.E.filter((e) => e[0] !== a || e[1] !== b), base = mst(G.n, rest); let w = 0; while (mst(G.n, [...rest, [a, b, w + 1]]) < base) w++; return w; },
    (q, G) => { const w = []; for (const m of masks(G.E.length)) if (pop(m) === G.n - 1) { const T = G.E.filter((_, i) => has(m, i)); if (forest(G.n, T)) w.push(add(T.map((e) => e[2]))); } return w.sort((a, b) => a - b)[1]; },
  ],
  dijkstra: [
    (q, G) => { const D = floyd(G.n, G.arcs)[G.at[grab(q, /from (\w)/)[0]]]; return q.fields.map((f) => D[G.at[f.label]]); },
    (q, G) => { const s = G.at[grab(q, /from (\w)/)[0]], k = /third/.test(q.ask) ? 3 : 4, D = floyd(G.n, G.arcs)[s], S = upTo(G.n).sort((a, b) => D[a] - D[b] || a - b).slice(0, k); assert.equal(S[0], s); return q.fields.map((f) => Math.min(...S.flatMap((u) => G.out[u].filter((e) => e[0] === G.at[f.label]).map((e) => D[u] + e[1])))); },
  ],
  'bellman-ford': [
    (q, G) => { const d = Array(G.n).fill(INF); d[G.at[grab(q, /from (\w)/)[0]]] = 0; [...G.E].sort((x, y) => x[0] - y[0] || x[1] - y[1]).forEach(([a, b, w]) => { if (d[a] < INF) d[b] = Math.min(d[b], d[a] + w); }); return q.fields.map((f) => d[G.at[f.label]]); },
    (q, G) => { const [a, b] = grab(q, /Edge (\w)→(\w)/).map((v) => G.at[v]), neg = (w) => { const D = floyd(G.n, G.E.map((e) => (e[0] === a && e[1] === b ? [a, b, w] : e))); return D.some((r, i) => r[i] < 0); }; assert.ok(!neg(99)); let w = 60; while (!neg(w - 1)) w--; return w; },
  ],
  'a-star': [
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), h = values(G, q.ask.split('estimates h:')[1].split('.')[0]), D = floyd(G.n, G.arcs)[s]; assert.ok(h[t] === 0 && G.arcs.every(([a, b, w]) => h[a] <= w + h[b])); const o = upTo(G.n).sort((a, b) => D[a] + h[a] - D[b] - h[b] || D[a] - D[b]); const done = [], d = Array(G.n).fill(INF); d[s] = 0; while (!done.includes(t)) { const u = upTo(G.n).filter((v) => !done.includes(v)).sort((a, b) => d[a] + h[a] - d[b] - h[b] || a - b)[0]; done.push(u); G.arcs.forEach(([a, b, w]) => { if (a === u) d[b] = Math.min(d[b], d[u] + w); }); assert.equal(d[u], D[u]); } assert.ok(o.length); return word(done.map((v) => G.V[v])); },
    (q, G) => { const [l, m] = grab(q, /landmarks (\w) and (\w)/).map((v) => G.at[v]), [x, y] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), D = floyd(G.n, G.arcs); return [Math.max(...[l, m].map((k) => Math.abs(D[x][k] - D[y][k]))), D[x][y]]; },
  ],
  contraction: [0, 1].map((two) => (q, G) => {
    const gone = [], got = []; let E = G.E.map((e) => [...e]);
    for (const c of grab(q, two ? /Contract (\w), then contract (\w)/ : /Contract (\w)/).map((v) => G.at[v])) { const near = E.filter((e) => e[0] === c || e[1] === c).map((e) => [e[0] === c ? e[1] : e[0], e[2]]), rest = E.filter((e) => e[0] !== c && e[1] !== c), H = { out: upTo(G.n).map((i) => rest.flatMap(([a, b, w]) => (a === i ? [[b, w]] : b === i ? [[a, w]] : []))) }, new2 = []; near.forEach(([u, a], i) => near.slice(i + 1).forEach(([v, b]) => { if (walks(H, u, v).every((p) => cost(H, p) > a + b)) new2.push([u, v, a + b]); })); E = [...rest.filter((e) => !new2.some((f) => (f[0] === e[0] && f[1] === e[1]) || (f[0] === e[1] && f[1] === e[0]))), ...new2]; gone.push(c); got.push(new2); }
    return two ? got.map((x) => x.length) : [got[0].length, add(got[0].map((e) => e[2]))];
  }),
  'floyd-warshall': [
    (q, G) => { const k = grab(q, /Just after (\w)/)[0]; return q.fields.map((f) => { const [i, j] = f.label.match(/[A-J]/g).map((v) => G.at[v]); return Math.min(...walks(G, i, j, (v) => G.V[v] <= k).map((p) => cost(G, p))); }); },
    (q, G) => { const [e, w] = grab(q, /edge (\w\w) of weight (\d+)/), [a, b] = [...e].map((v) => G.at[v]), D = floyd(G.n, G.arcs), F = floyd(G.n, [...G.arcs, [a, b, +w], [b, a, +w]]); return add(D.map((r, i) => r.filter((x, j) => j > i && F[i][j] < x).length)); },
  ],
  johnson: [
    (q, G) => q.fields.map((f) => { const v = G.at[f.label[2]]; return Math.min(0, ...upTo(G.n).filter((u) => u !== v).flatMap((u) => walks(G, u, v).map((p) => cost(G, p)))); }),
    (q, G) => { const D0 = floyd(G.n, G.arcs), h = upTo(G.n).map((v) => Math.min(...D0.map((r) => r[v]))), N = G.arcs.map(([a, b, w]) => [a, b, w + h[a] - h[b]]); assert.ok(N.every((e) => e[2] >= 0)); const [x, y, a, b] = grab(q, /weight of (\w)→(\w), and.*from (\w) to (\w)/).map((v) => G.at[v]); return [N.find((e) => e[0] === x && e[1] === y)[2], floyd(G.n, N)[a][b]]; },
  ],
  bridges: [
    (q, G) => { const all = (1 << G.n) - 1; return [G.E.filter((e) => bridge(G, e)).length, upTo(G.n).filter((v) => pieces(G.adj, all & ~(1 << v)).length > 1).length]; },
    (q, G) => { const { d, up } = dfs(G, [0]), id = rank(d); return q.fields.map((f) => { const v = G.at[f.label[4]]; return Math.min(id[v], ...G.arcs.filter(([a, b]) => above(up, a).includes(v) && up[a] !== b && up[b] !== a).map((e) => id[e[1]])); }); },
  ],
  blocks: [
    (q, G) => { const B = G.E.map((e) => new Set([e])); const joinB = (s) => { const hit = B.filter((b) => s.some((e) => b.has(e))); const u = new Set(hit.flatMap((b) => [...b])); hit.forEach((b) => B.splice(B.indexOf(b), 1)); B.push(u); }; const go = (p) => { for (const [v] of G.out[p.at(-1)]) if (v === p[0] && p.length > 2) joinB(p.map((x, i) => G.E.find((e) => (e[0] === x && e[1] === p[(i + 1) % p.length]) || (e[1] === x && e[0] === p[(i + 1) % p.length])))); else if (v > p[0] && !p.includes(v)) go([...p, v]); }; upTo(G.n).forEach((s) => go([s])); return [B.length, Math.max(...B.map((b) => uniq([...b].flatMap((e) => [e[0], e[1]])).length))]; },
    (q, G) => { const B = G.E.filter((e) => bridge(G, e)), left = without(G, B), P = pieces(left, (1 << G.n) - 1), L = P.filter((p) => B.filter(([a, b]) => has(p, a) !== has(p, b)).length === 1).length, k = Math.ceil(L / 2), one = upTo(G.n).flatMap((a) => upTo(a).map((b) => [a, b])), fixed = (more) => B.every((e) => { const adj = without(G, [e]); more.forEach(([a, b]) => { adj[a] |= 1 << b; adj[b] |= 1 << a; }); return pieces(adj, (1 << G.n) - 1).length === 1; }); if (k === 1) assert.ok(one.some((e) => fixed([e]))); if (k === 2) assert.ok(!one.some((e) => fixed([e])) && one.some((e, i) => one.slice(i).some((f) => fixed([e, f])))); return [P.length, k]; },
  ],
  'stoer-wagner': [
    (q, G) => Math.min(...masks(G.n).slice(1, -1).map((m) => add(boundary(G, m).map((e) => e[2])))),
    (q, G) => { const o = [G.at[grab(q, /Wagner from (\w)/)[0]]]; while (o.length < G.n) { const k = upTo(G.n).map((v) => (o.includes(v) ? -1 : add(G.arcs.filter(([a, b]) => a === v && o.includes(b)).map((e) => e[2])))); o.push(k.indexOf(Math.max(...k))); } return word(o.map((v) => G.V[v])); },
  ],
  karger: [
    (q) => { const [n, k] = grab(q, /with (\d+) vertices and stops when (\d+)/).map(BigInt); let top = 1n, bot = 1n; for (let j = n; j > k; j--) { top *= j - 2n; bot *= j; } let runs = Number(bot / top); while (BigInt(runs) * top < bot) runs++; return runs; },
    (q, G) => { const S = maskOf(G, q.ask.match(/\{[^}]*\}/)[0]), m = G.E.length; let good = 0, all = 0; for (const o of orders(upTo(m))) { all++; const c = upTo(G.n); let k = G.n; for (const e of o) { const [a, b] = G.E[e].map((v) => c[v]); if (a !== b) { c.forEach((x, i) => { if (x === a) c[i] = b; }); if (--k === 2) break; } } if (upTo(G.n).every((i) => upTo(G.n).every((j) => (c[i] === c[j]) === (has(S, i) === has(S, j))))) good++; } return good / all; },
  ],
  'max-flow': [
    (q, G) => cutValue(G.n, G.E, G.at.S, G.at.T)[0],
    (q, G) => { const [, k, m] = cutValue(G.n, G.E, G.at.S, G.at.T); assert.equal(k, 1); return word(['S', ...members(G, m).filter((v) => v !== 'S')]); },
  ],
  residual: [
    (q, G) => { const c = {}; G.E.forEach(([a, b, w]) => { c[G.V[a] + G.V[b]] = w; }); for (const m of q.ask.matchAll(/(\d+) along ([A-T→]+)/g)) { const p = m[2].split('→'); p.slice(1).forEach((v, i) => { assert.ok((c[p[i] + v] -= +m[1]) >= 0); c[v + p[i]] = (c[v + p[i]] ?? 0) + Number(m[1]); }); } const p = grab(q, /augmented along ([A-T→]+)/)[0].split('→'); return Math.min(...p.slice(1).map((v, i) => c[p[i] + v])); },
    (q, G) => { const c = upTo(G.n).map(() => Array(G.n).fill(0)), [s, t] = [G.at.S, G.at.T]; G.E.forEach(([a, b, w]) => { c[a][b] = w; }); let k = 0, last = 0, all = 0; for (;;) { const from = { [s]: s }, Q = [s]; while (Q.length && !(t in from)) { const u = Q.shift(); for (let v = 0; v < G.n; v++) if (c[u][v] > 0 && !(v in from)) { from[v] = u; Q.push(v); } } if (!(t in from)) break; last = INF; for (let v = t; v !== s; v = from[v]) last = Math.min(last, c[from[v]][v]); for (let v = t; v !== s; v = from[v]) { c[from[v]][v] -= last; c[v][from[v]] += last; } k++; all += last; } assert.equal(all, cutValue(G.n, G.E, s, t)[0]); return [k, last]; },
  ],
  'push-relabel': [
    (q, G) => { const P = preflow(G), u = G.at[grab(q, /Discharge (\w)/)[0]]; P.empty(u); return [P.h[u], P.x[G.at[grab(q, /excess of (\w)/)[0]]]]; },
    (q, G) => { const P = preflow(G), line = [0, 1].filter((v) => P.x[v]); assert.equal(line.length, 2); while (line.length) { const u = line.shift(), had = [...P.x]; P.empty(u); [0, 1].forEach((v) => { if (v !== u && P.x[v] && !had[v] && !line.includes(v)) line.push(v); }); } const F = P.x[G.at.T]; assert.equal(F, cutValue(G.n, G.E, G.at.S, G.at.T)[0]); return [P.h[0], P.h[1], F]; },
  ],
  heights: [
    (q) => { const [n, k] = grab(q, /on (\d+) vertices .* and (\d+) other/).map(Number), g = +grab(q, /emptied height (\d+)/)[0], T = q.show.table.rows, up = add(T.filter((r) => r[0] > g).map((r) => r[1])); assert.equal(1 + k + add(T.map((r) => r[1])), n); assert.equal(T.find((r) => r[0] === g)[1], 0); return [up, k + up]; },
    (q, G) => { const [s, t] = [G.at.S, G.at.T], arcs = G.E.map(([a, b]) => (a === s ? [b, a] : [a, b])), h = Array(G.n).fill(99); h[s] = 8; h[t] = 0; for (let go = true; go;) { go = false; for (const [a, b] of arcs) if (a !== s && a !== t && h[a] > h[b] + 1) { h[a] = h[b] + 1; go = true; } } return q.fields.map((f) => h[G.at[f.label[2]]]); },
  ],
  'cheapest-flow': [
    (q, G) => { const P = walks(G, G.at.S, G.at.T).map((p) => [cost(G, p), p.slice(1).map((v, i) => `${p[i]}-${v}`)]); return Math.min(...P.flatMap(([c, e], i) => P.slice(i + 1).filter(([, f]) => !e.some((x) => f.includes(x))).map(([d]) => c + d))); },
    (q) => { const A = q.show.table.rows.map(([e, c, w]) => [...e.split('→'), c, w]); return cheapest(A, null); },
  ],
  'optimal-flow': [
    (q) => { const T = q.show.table.rows, pi = Object.fromEntries([...q.ask.matchAll(/\b([A-T]) (−?\d+)\b/g)].map((m) => [m[1], num(m[2])])), rc = T.map(([e, w]) => w + pi[e[0]] - pi[e[2]]), { cap, f } = q.data; T.forEach(([e], i) => assert.ok(f[i] >= 0 && f[i] <= cap[i] && (rc[i] >= 0 || f[i] === cap[i]) && (rc[i] <= 0 || f[i] === 0), e)); [...'ABC'].forEach((v) => assert.equal(add(T.map(([e], i) => (e[0] === v ? f[i] : e[2] === v ? -f[i] : 0))), 0)); return [rc.filter((x) => x < 0).length, rc.filter((x) => x > 0).length, rc.filter((x) => !x).length]; },
    (q) => { const A = q.show.table.rows.map(([e, c, , w]) => [...e.split('→'), c, w]), f = q.show.table.rows.map((r) => r[2]); return [add(f.map((x, i) => x * A[i][3])), cheapest(A, f)[1]]; },
  ],
  'bipartite-size': [
    (q, G) => pairing(G.adj)((1 << G.n) - 1),
    (q, G) => { const S = masks(6).map((m) => m << 6).filter((m) => pop(upTo(12).reduce((x, i) => (has(m, i) ? x | G.adj[i] : x), 0)) < pop(m)), k = Math.min(...S.map(pop)), b = S.filter((m) => pop(m) === k); assert.equal(b.length, 1); return word(members(G, b[0])); },
  ],
  augmenting: [
    (q, G) => { const owner = {}, find = (u, seen) => { for (const [v] of G.out[u]) if (!seen.has(v)) { seen.add(v); if (owner[v] === undefined || find(owner[v], seen)) { owner[v] = u; return true; } } return false; }; for (let u = 6; u < 12; u++) assert.ok(find(u, new Set())); return word(upTo(6).map((i) => G.V[Object.keys(owner).find((v) => owner[v] === i + 6)])); },
    (q, G) => { const M = Object.fromEntries(pairsOf(q.ask).flatMap(([a, b]) => [[G.at[a], G.at[b]], [G.at[b], G.at[a]]])), n = Object.keys(M).length / 2; let best = INF; const go = (p) => { const u = p.at(-1); for (const [v] of G.out[u]) if (!p.includes(v) && M[u] !== v) { if (M[v] === undefined) best = Math.min(best, p.length); else go([...p, v, M[v]]); } }; for (let u = 6; u < 12; u++) if (M[u] === undefined) go([u]); assert.ok(n < 6); return [best, pairing(G.adj)((1 << G.n) - 1)]; },
  ],
  assignment: [
    (q) => cheapRows(q.show.matrix),
    (q) => { const M = q.show.matrix.map((r) => r.map((x) => x - Math.min(...r))); return [add(q.show.matrix.map((r) => Math.min(...r))) + add(upTo(4).map((j) => Math.min(...M.map((r) => r[j])))), cheapRows(q.show.matrix)]; },
  ],
  potentials: [
    (q) => { const u = grab(q, /u = \(([^)]*)\)/)[0].split(', ').map(num), v = upTo(4).map((j) => { let x = 40; while (q.show.matrix.some((r, i) => u[i] + x > r[j])) x--; return x; }); return [Math.min(...v), add(u) + add(v)]; },
    (q) => { const [i, j, c] = grab(q, /row (\d), column (\d) .*now (\d+)/).map(Number), M = q.show.matrix.map((r) => [...r]); assert.equal(M[i - 1][j - 1], c); const rest = M.map((r, a) => r.map((x, b) => (a === i - 1 && b === j - 1 ? 999 : x))), off = cheapRows(rest); let d = 0; for (;; d++) { M[i - 1][j - 1] = c - d; const forced = M.map((r, a) => r.map((x, b) => (a === i - 1 && b !== j - 1 ? 999 : x))); if (cheapRows(forced) <= off) return d; } },
  ],
  'tutte-berge': [
    (q, G) => pairing(G.adj)(511),
    (q, G) => { const S = maskOf(G, q.ask.match(/\{[^}]*\}/)[0]), o = pieces(G.adj, 511 & ~S).filter((p) => pop(p) % 2).length, b = Math.floor((9 + pop(S) - o) / 2); assert.ok(pairing(G.adj)(511) <= b); return [o, b]; },
  ],
  blossoms: [
    (q, G) => { const M = {}; pairsOf(q.ask.split('.')[0]).forEach(([a, b]) => { assert.ok(has(G.adj[G.at[a]], G.at[b])); M[G.at[a]] = G.at[b]; M[G.at[b]] = G.at[a]; }); const s = G.at[grab(q, /free vertex (\w)/)[0]], up = { [s]: -1 }, even = [s]; assert.equal(M[s], undefined); for (const u of even) for (const [v] of G.out[u]) { if (even.includes(v)) { const a = above2(up, u), b = above2(up, v), base = a.find((x) => b.includes(x)), ring = uniq([...a.slice(0, a.indexOf(base) + 1), ...b.slice(0, b.indexOf(base) + 1)]); assert.ok(ring.length % 2 && ring.filter((x) => ring.includes(M[x])).length === ring.length - 1); return word([G.V[base], ...ring.filter((x) => x !== base).map((x) => G.V[x]).sort()]); } if (v in up || M[u] === v) continue; assert.notEqual(M[v], undefined); up[v] = u; up[M[v]] = v; even.push(M[v]); } return 'none'; },
    (q, G) => { const f = pairing(G.adj), n = f(511); return word(G.V.filter((_, v) => f(511 & ~(1 << v)) === n)); },
  ],
  closure: [
    (q, G) => { const w = values(G, q.ask.split('.')[0]); return Math.max(...masks(G.n).filter((m) => G.E.every(([a, b]) => !has(m, a) || has(m, b))).map((m) => add(w.filter((_, i) => has(m, i))))); },
    (q) => { const l = +grab(q, /labels costs (\d+)/)[0], T = q.show.table.rows; let a = T[0][1], b = T[0][2]; for (const [, x, y] of T.slice(1)) [a, b] = [Math.min(a, b + l) + x, Math.min(b, a + l) + y]; return Math.min(a, b); },
  ],
  menger: [
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), P = walks(G, s, t).map((p) => p.slice(1, -1).reduce((m, v) => m | (1 << v), 0)), few = P.filter((m) => !P.some((k) => k !== m && (k & m) === k)); let best = 0; const go = (i, used, n) => { best = Math.max(best, n); if (n + (few.length - i) <= best) return; for (let j = i; j < few.length; j++) if (!(few[j] & used)) go(j + 1, used | few[j], n + 1); }; go(0, 0, 0); return [cutValue(G.n, G.arcs, s, t)[0], best]; },
    (q, G) => { const c = values(G, q.ask.split(':')[1].split('.')[0]), n = G.n, arcs = [...G.E.map(([a, b]) => [a + n, b, 1000]), ...upTo(n).map((v) => [v, v + n, G.V[v] === 'S' || G.V[v] === 'T' ? 1000 : c[v]])]; return push(2 * n, arcs, G.at.S, G.at.T + n); },
  ],
  baseball: [
    (q) => { const W = +grab(q, /at most (\d+) wins/)[0], T = q.show.table.rows, room = T.map((r) => W - r[1]), games = upTo(4).flatMap((i) => upTo(i).map((j) => [i, j, T[i][j + 2]])); games.forEach(([i, j, g]) => assert.equal(T[j][i + 2], g)); return [add(games.map((g) => g[2])), Math.min(...masks(4).map((m) => add(room.filter((_, i) => has(m, i))) + add(games.filter(([i, j]) => !has(m, i) || !has(m, j)).map((g) => g[2]))))]; },
  ],
  'heavy-light': [
    (q, G) => { const R = chains(G, G.at[ruled(q)]), x = G.at[grab(q, /to (\w)\?/)[0]]; return [uniq(R.top).length, above(R.up, x).filter((v) => v !== R.root && R.top[v] === v).length]; },
    (q, G) => { const R = chains(G, G.at[ruled(q)]), [u, v] = grab(q, /positions of (\w) and (\w)/).map((x) => G.at[x]), a = above(R.up, u), b = above(R.up, v), l = a.find((x) => b.includes(x)), on = [...a.slice(0, a.indexOf(l) + 1), ...b.slice(0, b.indexOf(l))]; return [R.pos[u], R.pos[v], uniq(on.map((x) => R.top[x])).length]; },
  ],
  centroid: [
    (q, G) => { const D = floyd(G.n, G.arcs), far = D.map((r) => Math.max(...r)), tot = D.map(add); return `${G.V[tot.indexOf(Math.min(...tot))]} ${G.V[far.indexOf(Math.min(...far))]}`; },
    (q, G) => { const x = G.at[grab(q, /ancestors of (\w)/)[0]], res = []; let m = (1 << G.n) - 1; for (;;) { const c = upTo(G.n).find((v) => has(m, v) && pieces(G.adj, m & ~(1 << v)).every((p) => 2 * pop(p) <= pop(m))); res.push(G.V[c]); if (c === x) return word(res); m = pieces(G.adj, m & ~(1 << c)).find((p) => has(p, x)); } },
  ],
  'tree-distances': [
    (q, G) => { const k = +grab(q, /exactly (\d)/)[0]; return add(floyd(G.n, G.arcs).map((r, i) => r.filter((x, j) => j > i && x === k).length)); },
    (q, G) => add(floyd(G.n, G.arcs).map(add)) / 2,
  ],
  flatten: [
    (q, G) => { const x = G.at[grab(q, /tout of (\w)/)[0]], { d, f } = dfs(G, [G.at[ruled(q)]]); return [d[x], f[x]]; },
    (q, G) => { const T = hang(G, G.at[ruled(q)]), val = Array(G.n).fill(0); for (const m of q.ask.matchAll(/([+−])(\d+) at (\w)/g)) upTo(G.n).forEach((v) => { if (has(T.sub[G.at[m[3]]], v)) val[v] += (m[1] === '+' ? 1 : -1) * m[2]; }); const [x, y] = grab(q, /value at (\w), .*subtree of (\w)\?/).map((v) => G.at[v]); return [val[x], add(val.filter((_, v) => has(T.sub[y], v)))]; },
  ],
  'euler-tour-trees': [
    (q, G) => { const S = grab(q, /as ([A-J ]+)\./)[0].split(' '), x = grab(q, /Reroot it at (\w)/)[0], ring = S.slice(0, -1), i = ring.indexOf(x); S.slice(1).forEach((v, k) => assert.ok(has(G.adj[G.at[v]], G.at[S[k]]))); return word([...ring, ...ring].slice(i, i + ring.length + 1)); },
    (q, G) => { const S = grab(q, /as ([A-J ]+)\./)[0].split(' '), [u, v] = grab(q, /edge (\w)(\w) is cut/), adj = without(G, G.E.filter((e) => [e[0], e[1]].sort().join() === [G.at[u], G.at[v]].sort().join())), H = { ...G, out: adj.map((m) => upTo(G.n).filter((j) => has(m, j)).map((j) => [j])) }, r = G.at[S[0]], T = hang(H, r), go = (x) => T.kids[x].filter((c) => c !== x).flatMap((c) => [x, ...go(c)]).concat(x), full = hang(G, r), whole = (x) => full.kids[x].flatMap((c) => [x, ...whole(c)]).concat(x); assert.equal(word(whole(r).map((x) => G.V[x])), word(S)); return word(go(r).map((x) => G.V[x])); },
  ],
  access: [0, 1].map(() => (q, G) => { const T = hang(G, G.at[ruled(q)]), kid = Array(G.n).fill(-1); let turned = 0; for (const m of q.ask.matchAll(/Access\((\w)\)/g)) { turned = 0; let below = -1; for (const v of above(T.up, G.at[m[1]])) { if (below >= 0 && kid[v] !== below) turned++; kid[v] = below; below = v; } } return [turned, G.n - kid.filter((k) => k >= 0).length]; }),
  evert: [
    (q, G) => { const T = hang(G, G.at[ruled(q)]), [x, u] = grab(q, /Evert\((\w)\), what is the depth of (\w)/).map((v) => G.at[v]), N = hang(G, x); return [floyd(G.n, G.arcs)[x][u], upTo(G.n).filter((v) => T.up[v] !== N.up[v]).length]; },
    (q, G) => { const r = G.at[ruled(q)], [u, v, w, x, a] = grab(q, /Cut\((\w)\), then Evert\((\w)\), then Link\(\w, (\w)\).*depth of (\w) .*subtree of (\w),/).map((y) => G.at[y]), p = hang(G, r).up[u], E = [...G.E.filter(([c, d]) => !(c === u && d === p) && !(c === p && d === u)), [v, w, 1]], arcs = [...E, ...E.map(([c, d]) => [d, c, 1])], D = floyd(G.n, arcs); return [D[r][x], upTo(G.n).filter((y) => D[r][a] + D[a][y] === D[r][y]).length]; },
  ],
  lca: [
    (q) => { const p = [0, 0, ...grab(q, /16 are ([\d, ]+)\./)[0].split(', ').map(Number)], [u, v] = grab(q, /ancestor of (\d+) and (\d+)/).map(Number), up = (x) => (x ? [x, ...up(p[x])] : []), a = up(u), b = up(v), l = Math.max(...[0]) || a.find((x) => b.includes(x)); return [l, a.indexOf(l) + b.indexOf(l)]; },
    (q, G) => { const R = grab(q, /to be (\w), then (\w), then (\w)/).map((v) => G.at[v]), [u, v] = grab(q, /ancestor of (\w) and (\w)/).map((x) => G.at[x]), D = floyd(G.n, G.arcs); return word(R.map((r) => G.V[upTo(G.n).find((x) => D[u][x] + D[x][v] === D[u][v] && D[r][x] + D[x][u] === D[r][u] && D[r][x] + D[x][v] === D[r][v])])); },
  ],
  'range-structures': [
    (q) => { const a = grab(q, /a\[16\] = ([\d, ]+)\./)[0].split(', ').map(Number), [i, k] = grab(q, /cell (\d+), .*up to (\d+) read/).map(Number), t = Array(17).fill(0); a.forEach((x, j) => { for (let c = j + 1; c < 17; c += c & -c) t[c] += x; }); return [t[i], pop(k)]; },
    (q) => { const a = grab(q, /tree of ([\d, ]+):/)[0].split(', ').map(Number), [x, y] = grab(q, /entry (\d+), .*entry (\d+) /).map(Number), over = (v) => { const i = a.indexOf(v); return a.filter((w, j) => w < v && a.slice(Math.min(i, j), Math.max(i, j) + 1).every((z) => z >= w)); }; return [Math.max(...over(x)), over(y).length]; },
  ],
  treewidth: [
    (q, G) => { const o = grab(q, /order ([A-G, ]+)\./)[0].split(', ').map((v) => G.at[v]); return [fillIn(G, o).length, Math.max(...o.map((v, i) => o.slice(i + 1).filter((u) => joined(G, v, u, o.slice(0, i))).length))]; },
    (q, G) => { let w = INF, f = INF; for (const o of orders(upTo(G.n))) { const b = [...G.adj]; let x = 0, k = 0, left = (1 << G.n) - 1; for (const v of o) { left &= ~(1 << v); const N = b[v] & left; x = Math.max(x, pop(N)); for (let u = 0; u < G.n; u++) if (has(N, u)) { const add2 = N & ~b[u] & ~(1 << u); k += pop(add2); b[u] |= add2; } } w = Math.min(w, x); f = Math.min(f, k / 2); } return [w, f]; },
  ],
  'bag-dp': [
    (q, G) => { const w = values(G, q.ask.split('.')[0]); return Math.max(...masks(G.n).filter((m) => independent(G, m)).map((m) => add(w.filter((_, i) => has(m, i))))); },
    (q, G) => masks(G.n).filter((m) => independent(G, m)).length,
  ],
  'vc-kernel': [
    (q, G) => { let k = +grab(q, /at most (\d)/)[0], m = (1 << G.n) - 1; for (;;) { const v = upTo(G.n).filter((x) => has(m, x)).reverse().find((x) => pop(G.adj[x] & m) > k); if (v === undefined || !k) break; m &= ~(1 << v); k--; } const d = upTo(G.n).filter((x) => has(m, x)).map((x) => pop(G.adj[x] & m)); return [k, d.filter(Boolean).length, add(d) / 2]; },
    (q, G) => { const k = +grab(q, /budget (\d)/)[0]; let all = 0, ok = 0; const st = [[0, 0]]; while (st.length) { const [m, n] = st.pop(), e = G.E.filter(([a, b]) => !has(m, a) && !has(m, b)).sort((x, y) => x[0] - y[0] || x[1] - y[1])[0]; if (!e || n === k) { all++; if (!e) ok++; } else st.push([m | (1 << e[0]), n + 1], [m | (1 << e[1]), n + 1]); } return [all, ok]; },
  ],
  'colour-coding': [3, 4].map((k) => (q, G) => { const col = Array(G.n); [...q.ask.split('. How')[0].matchAll(/(red|blue|green|yellow): ([A-J ]+)/g)].forEach((m) => m[2].trim().split(' ').forEach((v) => { col[G.at[v]] = m[1]; })); assert.ok(col.every(Boolean)); let c = 0; for (const m of masks(G.n)) if (pop(m) === k) { const S = upTo(G.n).filter((i) => has(m, i)); if (uniq(S.map((v) => col[v])).length === k) for (const o of orders(S)) if (o[0] < o[k - 1] && o.slice(1).every((v, i) => has(G.adj[o[i]], v))) c++; } return c; }),
  feedback: [(q, G) => { const ok = masks(G.n).filter((m) => forest(G.n, G.E.filter(([a, b]) => !has(m, a) && !has(m, b)))), k = Math.min(...ok.map(pop)); return [k, ok.filter((m) => pop(m) === k).length]; }],
  'euler-formula': [
    (q, G) => { const F = regions(q, G); return [F.length, F.find((f) => f.outer).sides]; },
    (q) => { const n = (w) => Number(q.ask.match(new RegExp(`(\\d+) ${w}`))?.[1] ?? 0), [t, f, p] = ['triangle', 'quadrilateral', 'pentagon'].map(n), [lo, hi] = grab(q, /degree (\d) or (\d)/).map(Number), m = (3 * t + 4 * f + 5 * p) / 2; for (let a = 0; a < 500; a++) for (let b = 0; b < 500; b++) if (a * lo + b * hi === 2 * m && a + b - m + t + f + p === 2) return [a, b]; return null; },
  ],
  duality: [
    (q, G) => { const F = regions(q, G), side = (a, b) => F.findIndex((f) => f.has(a, b)), P = G.E.map(([a, b]) => [side(a, b), side(b, a)].sort()); return [F.length, P.filter(([a, b]) => a === b).length, uniq(P.filter(([a, b]) => a !== b).map(String)).length]; },
    (q, G) => { for (let k = 0; ; k++) for (const m of masks(G.E.length)) if (pop(m) === k && flat(G.n, G.E.filter((_, i) => !has(m, i)))) return k; },
  ],
  separators: [
    (q) => { const [a, b] = grab(q, /with (\d+) rows and (\d+) columns/).map(Number), c = Array(a + b - 1).fill(0); for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) c[i + j]++; let i = 0, t = 0; while (2 * (t + c[i]) < a * b) t += c[i++]; return [i, c[i], t]; },
    (q, G) => { const ok = masks(G.n).filter((m) => pieces(G.adj, 511 & ~m).every((p) => pop(p) <= 4)), k = Math.min(...ok.map(pop)); return [k, ok.filter((m) => pop(m) === k).length]; },
  ],
  'greedy-colouring': [
    (q, G) => { const o = grab(q, /order ([A-H, ]+),? giving/)[0].match(/[A-H]/g).map((v) => G.at[v]), c = Array(G.n).fill(0); o.forEach((v) => { const used = G.out[v].map(([u]) => c[u]); c[v] = upTo(9).slice(1).find((x) => !used.includes(x)); }); return [Math.max(...c), chi(G)]; },
    (q, G) => { let c = 0; for (let m = 0; m < 3 ** G.n; m++) { const k = upTo(G.n).map((i) => Math.floor(m / 3 ** i) % 3); if (G.E.every(([a, b]) => k[a] !== k[b])) c++; } return c; },
  ],
  degeneracy: [
    (q, G) => [Math.max(...masks(G.n).slice(1).map((m) => Math.min(...upTo(G.n).filter((v) => has(m, v)).map((v) => pop(G.adj[v] & m))))), omega(G)],
    (q, G) => { const D = Math.max(...G.adj.map(pop)), all = (1 << G.E.length) - 1, memo = new Map(), M = masks(G.E.length).filter((m) => { let u = 0; return G.E.every(([a, b], i) => { if (!has(m, i)) return true; const x = (1 << a) | (1 << b); if (u & x) return false; u |= x; return true; }); }).sort((x, y) => pop(y) - pop(x)), go = (left, k) => { if (!left) return true; if (!k) return false; const id = left * 16 + k; if (memo.has(id)) return memo.get(id); const low = left & -left, r = M.some((m) => m & low && (m & left) === m && go(left & ~m, k - 1)); memo.set(id, r); return r; }; return [D, go(all, D) ? D : D + 1]; },
  ],
  trinity: [
    (q, G) => { const a = alpha(G); return [a, Math.min(...masks(G.n).filter((m) => G.E.every(([x, y]) => has(m, x) || has(m, y))).map(pop)), omega(G)]; },
    (q, G) => [isClique, independent].map((f) => { const all = masks(G.n).filter((m) => m && f(G, m)); return all.filter((m) => !upTo(G.n).some((v) => !has(m, v) && f(G, m | (1 << v)))).length; }),
  ],
  'cover-lp': [(q, G) => { const two = [...G.adj.map((m) => m << G.n), ...G.adj]; return [pairing(two)((1 << (2 * G.n)) - 1) / 2, G.n - alpha(G)]; }],
  elimination: [
    (q, G) => { const o = grab(q, /whether ([A-H, ]+) is/)[0].split(', ').map((v) => G.at[v]); return G.V[o.find((v, i) => { const L = o.slice(i + 1).filter((u) => has(G.adj[v], u)); return L.some((a) => L.some((b) => a !== b && !has(G.adj[a], b))); })]; },
    (q, G) => { const o = [G.at[grab(q, /from (\w)/)[0]]]; const label = (v) => o.map((u, i) => (has(G.adj[v], u) ? 8 - i : 0)); while (o.length < 8) o.push(upTo(8).filter((v) => !o.includes(v)).reduce((a, b) => { const x = label(a).filter(Boolean), y = label(b).filter(Boolean); for (let i = 0; ; i++) { if (x[i] === y[i]) { if (x[i] === undefined) return a; continue; } return (y[i] ?? 0) > (x[i] ?? 0) ? b : a; } })); return word(o.map((v) => G.V[v])); },
  ],
  'perfect-families': [
    (q) => { const I = q.show.table.rows, meet = (a, b) => a[1] <= b[2] && b[1] <= a[2], all = masks(I.length).map((m) => I.filter((_, i) => has(m, i))); return [Math.max(...all.filter((S) => S.every((a) => S.every((b) => meet(a, b)))).map((S) => S.length)), Math.max(...all.filter((S) => S.every((a) => S.every((b) => a === b || !meet(a, b)))).map((S) => S.length))]; },
    (q) => { const S = grab(q, /numbers ([\d, ]+) by/)[0].split(', ').map(Number), G = { n: S.length, V: S, adj: S.map((a) => S.reduce((m, b, j) => (a !== b && (a % b === 0 || b % a === 0) ? m | (1 << j) : m), 0)) }; return [omega(G), alpha(G)]; },
  ],
  'quadratic-form': [
    (q, G) => { const x = values(G, q.ask.split('values')[1]), L = upTo(G.n).map(() => Array(G.n).fill(0)); G.E.forEach(([a, b, w]) => { L[a][a] += w; L[b][b] += w; L[a][b] -= w; L[b][a] -= w; }); return add(x.map((v, i) => v * add(x.map((u, j) => u * L[i][j])))); },
    (q, G) => { const [s, t, D] = grab(q, /x\((\w)\) = 0 and x\((\w)\) = (\d+)/), h = pin(G, { [G.at[s]]: 0, [G.at[t]]: +D }); return q.fields.map((f) => Math.round(h[G.at[f.label]] * 1e6) / 1e6); },
  ],
  'spanning-trees': [0, 1].map(() => (q, G) => masks(G.E.length).filter((m) => pop(m) === G.n - 1 && forest(G.n, G.E.filter((_, i) => has(m, i)))).length),
  'laplacian-spectrum': [
    (q) => { const [n, m] = grab(q, /has (\d+) vertices and (\d+) edges/).map(Number), s = grab(q, /repetition, are ([\d, ]+)\./)[0].split(', ').map(Number); const x = 2 * m - add(s), P = s.filter(Boolean).reduce((a, b) => a * b, x); assert.equal(s.length, n - 1); assert.equal(s.filter((y) => !y).length, 1); return [x, P / n]; },
    (q) => { const parts = q.ask.slice(5).split(', and add')[0].split(/ and (?=the (?:disjoint|star|complete)|\d|\$K_\{\d+\}\$$)/); const ends = parts.length === 2 ? parts : grab(q, /Take (.*?) and ((?:the|\d+ sep|\$K_\{\d+\}\$, and add).*?),? and add/); const [A, B] = [named(q.data.A), named(q.data.B)]; assert.ok(ends && q.ask.startsWith(`Take ${q.data.A} and ${q.data.B},`)); const n = A.length + B.length, M = upTo(n).map((i) => upTo(n).map((j) => (i === j ? 0 : i < A.length && j < A.length ? A[i][j] : i >= A.length && j >= A.length ? B[i - A.length][j - A.length] : 1))), L = M.map((r, i) => r.map((x, j) => (i === j ? add(r) : -x))), e = spectrum(L); return [e[1], e.at(-2)].map((x) => Math.round(x * 1e5) / 1e5); },
  ],
  conductance: [
    (q, G) => { const S = maskOf(G, q.ask.match(/\{[^}]*\}/)[0]); return (2 * boundary(G, S).length) / Math.min(volume(G, S), volume(G, 255 & ~S)); },
    (q, G) => { const o = grab(q, /order is ([A-H, ]+)\./)[0].split(', '); let m = 0, b = INF; for (const v of o.slice(0, -1)) { m |= 1 << G.at[v]; b = Math.min(b, boundary(G, m).length / Math.min(volume(G, m), volume(G, 255 & ~m))); } return b; },
  ],
  'balanced-cuts': [
    (q, G) => { const S = maskOf(G, q.ask.match(/\{[^}]*\}/)[0]), c = boundary(G, S).length; return [c / pop(S) + c / (8 - pop(S)), c / volume(G, S) + c / volume(G, 255 & ~S)]; },
    (q, G) => { const x = values(G, q.ask.split('Sort')[0]), L = upTo(7).map((i) => upTo(7).map((j) => (i === j ? pop(G.adj[i]) : -has(G.adj[i], j)))), r = add(x.map((v, i) => v * add(x.map((u, j) => u * L[i][j])))) / add(x.map((v) => v * v)); assert.ok(Math.abs(r - spectrum(L)[1]) < 0.02, `quotient ${r}, eigenvalues ${spectrum(L)}`); return Math.min(...x.map((c) => x.reduce((m, y, i) => (y <= c ? m | (1 << i) : m), 0)).filter((m) => m !== 127).map((m) => boundary(G, m).length * (1 / pop(m) + 1 / (7 - pop(m))))); },
  ],
  rayleigh: [(q, G) => { const x = values(G, q.ask.split('.')[0]), a = add(x) / 7, y = x.map((v) => v - a); return add(G.E.map(([u, v]) => (y[u] - y[v]) ** 2)) / add(y.map((v) => v * v)); }],
  expansion: [
    (q) => { const [d, n, mu] = grab(q, /a (\d+)-regular graph on (\d+) vertices.*at most (\d+)\. D/).map(Number), [s, t] = grab(q, /T have (\d+) and (\d+)/).map(Number), w = mu * Math.sqrt(s * t), c = (d * s * t) / n; return [c - w, c + w].map((x) => Math.round(x * 1e6) / 1e6); },
    (q, G) => Math.min(...masks(8).filter((m) => m && pop(m) < 5).map((m) => boundary(G, m).length / pop(m))),
  ],
  'lazy-walk': [2, 3].map((k) => (q, G) => { const [s, t] = grab(q, /starts at (\w)\..*at (\w) after/).map((v) => G.at[v]), P = upTo(7).map((i) => upTo(7).map((j) => (i === j ? 0.5 : has(G.adj[i], j) / (2 * pop(G.adj[i]))))); let M = P; for (let i = 1; i < k; i++) M = mul(M, P); return M[s][t]; }),
  resistance: [
    (q, G) => { const [s, t] = grab(q, /between (\w) and (\w)\?/).map((v) => G.at[v]); return reff(G, s, t); },
    (q, G) => { const [s, t] = grab(q, /starts at (\w)\..*reach (\w) and/).map((v) => G.at[v]); return steps(G, t)[s] + steps(G, s)[t]; },
  ],
  hitting: [
    (q, G) => { const [s, t] = grab(q, /starts at (\w)\..*reaches (\w)\?/).map((v) => G.at[v]); return steps(G, t)[s]; },
    (q, G) => { const [x, s, t] = grab(q, /starts at (\w)\..*reaches (\w) before (\w)/).map((v) => G.at[v]); let p = Array(G.n).fill(0); for (let k = 0; k < 3000; k++) p = p.map((_, v) => (v === s ? 1 : v === t ? 0 : add(G.out[v].map(([u]) => p[u])) / G.out[v].length)); return p[x]; },
  ],
  'power-iteration': [1, 2].map((k) => (q, G) => { const a = +grab(q, /α = ([\d.]+):/)[0], x = G.at[grab(q, /score of (\w) after/)[0]], M = G.out.map((o) => upTo(5).map((j) => (1 - a) / 5 + a * (o.length ? o.filter((e) => e[0] === j).length / o.length : 0.2))); const dead = G.out.filter((o) => !o.length).length; assert.equal(dead, /no out-link/.test(q.ask) ? 1 : 0); let p = [Array(5).fill(0.2)]; for (let i = 0; i < k; i++) p = mul(p, M); return p[0][x]; }),
  stationary: [
    (q, G) => { const [s, a, seq, y] = grab(q, /from (\w) by pushing, with α = ([\d.]+)\..*Push ([A-F, and]+) in that order\. What are the residual at (\w)/), r = Array(G.n).fill(0); let p = 0; r[G.at[s]] = 1; for (const v of seq.match(/[A-F]/g)) { const u = G.at[v], m = r[u]; r[u] = 0; p += (1 - a) * m; G.out[u].forEach(([w]) => { r[w] += (a * m) / G.out[u].length; }); } assert.ok(Math.abs(p + add(r) - 1) < 1e-9); return [r[G.at[y]], p]; },
    (q, G) => { let p = Array(G.n).fill(1 / G.n); for (let k = 0; k < 6000; k++) { const t = p.map((x) => x / 2); G.out.forEach((o, u) => o.forEach(([v]) => { t[v] += p[u] / 2 / o.length; })); p = t; } const a = Number(q.ask.match(/every (\d+) visits/)?.[1] ?? 1); return q.fields.map((f) => Math.round(((p[G.at[f.label]] * a) / p[0]) * 1e6) / 1e6); },
  ],
  reductions: [
    (q) => { const { E, m } = gadget(q); return [E, m]; },
    (q) => { const { adj } = gadget(q); return masks(9).filter((s) => pop(s) === 3 && adj.every((a, i) => !has(s, i) || !(a & s))).length; },
  ],
  'hard-values': [
    (q, G) => Math.max(...masks(8).map((m) => boundary(G, m).length)),
    (q, G) => masks(G.E.length).filter((m) => pop(m) === 7).filter((m) => { const E = G.E.filter((_, i) => has(m, i)), adj = upTo(7).map((i) => E.reduce((x, [a, b]) => x | (a === i ? 1 << b : b === i ? 1 << a : 0), 0)); return adj.every((x) => pop(x) === 2) && pieces(adj, 127).length === 1; }).length,
  ],
  'cover-approx': [
    (q, G) => { let m = 0; [...G.E].sort((x, y) => x[0] - y[0] || x[1] - y[1]).forEach(([a, b]) => { if (!has(m, a) && !has(m, b)) m |= (1 << a) | (1 << b); }); return [pop(m), 9 - alpha(G)]; },
    (q) => { const S = q.show.table.rows.map((r) => r[1].split(' ').reduce((m, x) => m | (1 << (x - 1)), 0)), c = q.show.table.rows.map((r) => r[2]); let got = 0, g = 0; while (got !== 1023) { const k = S.map((s, i) => (s & ~got ? c[i] / pop(s & ~got) : INF)), i = k.indexOf(Math.min(...k)); assert.equal(k.filter((x) => x === k[i]).length, 1); got |= S[i]; g += c[i]; } return [g, Math.min(...masks(S.length).filter((m) => S.reduce((u, s, i) => (has(m, i) ? u | s : u), 0) === 1023).map((m) => add(c.filter((_, i) => has(m, i)))))]; },
  ],
  'tsp-approx': [
    (q) => { const D = q.show.matrix, n = 5, T = onlyTree(D), seen = [0], go = (v) => { for (let u = 0; u < n; u++) if (!seen.includes(u) && T.some(([a, b]) => (a === u && b === v) || (a === v && b === u))) { seen.push(u); go(u); } }; go(0); const len = (o) => add(o.map((v, i) => D[v][o[(i + 1) % n]])); return [len(seen), Math.min(...[...orders(upTo(n))].map(len))]; },
    (q) => { const D = q.show.matrix, T = onlyTree(D), odd = upTo(6).filter((v) => T.filter((e) => e[0] === v || e[1] === v).length % 2), M = Math.min(...[...orders(odd)].map((o) => add(upTo(o.length / 2).map((i) => D[o[2 * i]][o[2 * i + 1]])))); upTo(6).forEach((i) => upTo(6).forEach((j) => upTo(6).forEach((k) => assert.ok(D[i][j] <= D[i][k] + D[k][j])))); return [add(T.map((e) => e[2])), M]; },
  ],
  steiner: [(q, G) => { const R = grab(q, /terminals are (\w), (\w) and (\w)/).map((v) => G.at[v]), D = floyd(G.n, G.arcs), t = [D[R[0]][R[1]], D[R[0]][R[2]], D[R[1]][R[2]]].sort((a, b) => a - b); return [t[0] + t[1], Math.min(...upTo(G.n).map((v) => D[v][R[0]] + D[v][R[1]] + D[v][R[2]]))]; }],
  replacement: [
    (q) => { const [n, i, m] = grab(q, /on (\d+) vertices.*level-(\d) forest.*can (\d+) inserted/).map(Number); let top = 0; while (2 ** (top + 1) <= n) top++; let c = n; for (let k = 0; k < i; k++) c = Math.floor(c / 2); return [top, c, m * top]; },
    (q, G) => { const [a, b] = [...grab(q, /Edge (\w\w)/)[0]].map((v) => G.at[v]), e = G.E.find((x) => x[0] === a && x[1] === b), was = mst(G.n, G.E), now = mst(G.n, G.E.filter((x) => x !== e)); assert.ok(now > was); return [now - was + e[2], now]; },
  ],
  offline: [
    (q) => { const [n, a, b] = grab(q, /over (\d+) time steps.*step (\d+) to step (\d+)/).map(Number); let l = a - 1, k = 0, big = 0; while (l < b) { let s = 1; while (l % (2 * s) === 0 && l + 2 * s <= b && 2 * s <= n) s *= 2; big = Math.max(big, s); l += s; k++; } return [k, big]; },
    (q) => { const S = q.ask.match(/\{([^}]*)\}/)[1].split(', '); const T = q.show.table.rows; assert.equal(T.reduce((x, r) => x ^ r[1], 0), 0); const b = upTo(6).map((i) => T.filter((r) => S.includes(r[0]) && has(r[1], i)).length % 2); return add(b.map((x, i) => x * 2 ** i)); },
  ],
  stream: [
    (q, G) => { const o = pairsOf(q.ask.split('order')[1].split('.')[0]), k = +grab(q, /first (\d+) edges/)[0], E = o.slice(0, k).map(([a, b]) => [G.at[a], G.at[b]]), adj = upTo(9).map((i) => E.reduce((m, [a, b]) => m | (a === i ? 1 << b : b === i ? 1 << a : 0), 0)), c = pieces(adj, 511).length; assert.equal(o.length, G.E.length); return [9 - c, c]; },
    (q, G) => { const o = pairsOf(q.ask.split('order')[1].split('.')[0]).map(([a, b]) => [G.at[a], G.at[b], 1]), H = [], D = () => floyd(G.n, [...H, ...H.map(([a, b]) => [b, a, 1])]); o.forEach((e) => { if (D()[e[0]][e[1]] > 3) H.push(e); }); const F = D(); return [H.length, o.filter((e) => !H.includes(e) && F[e[0]][e[1]] === 3).length]; },
  ],
  sketch: [
    (q) => { const [P, Q, a, i, b, j] = q.ask.match(/P = (−?\d+) and Q = (−?\d+).*add (−?\d+) to x\((\d+)\), and add (−?\d+) to x\((\d+)\)/).slice(1).map(num); for (let k = 1; k < 200; k++) for (let v = -20; v <= 20; v++) if (v && v === P + a + b && k * v === Q + a * i + b * j) return [k, v]; return null; },
    (q, G) => { const m = G.E.length, X = [], when = G.E.map((_, i) => (i * 5 + 3) % 17); G.E.forEach(([a, b], i) => upTo(8).forEach((w) => { if (w === a || w === b) return; const f = (x) => G.E.findIndex((e) => (e[0] === x && e[1] === w) || (e[1] === x && e[0] === w)), [u, v] = [f(a), f(b)]; X.push(u >= 0 && v >= 0 && when[u] > when[i] && when[v] > when[i] ? m * 6 : 0); })); const mean = add(X) / X.length; return [Math.max(...X), Math.round((add(X.map((x) => x * x)) / X.length - mean ** 2) * 1e6) / 1e6]; },
  ],
  stretch: [
    (q, G) => { const T = pairsOf(q.ask.split('tree ')[1].split('.')[0]).map(([a, b]) => [G.at[a], G.at[b], 1]); assert.equal(T.length, G.n - 1); const D = floyd(G.n, [...T, ...T.map(([a, b]) => [b, a, 1])]); return add(G.E.map(([a, b]) => D[a][b])); },
    (q, G) => { const [a, b] = [...grab(q, /is (\w\w) drawn/)[0]].map((v) => G.at[v]), R = G.E.map((e) => reff(G, e[0], e[1])); return R[G.E.findIndex((e) => e[0] === a && e[1] === b)] / add(R); },
  ],
  'electrical-flow': [(q, G) => { const [s, t, u, v] = grab(q, /enters at (\w) and leaves at (\w)\..*from (\w) to (\w) on/).map((x) => G.at[x]), h = pin(G, { [s]: 1, [t]: 0 }), I = add(G.out[s].map(([x]) => 1 - h[x])); return [(h[u] - h[v]) / I, add(G.E.map(([a, b]) => ((h[a] - h[b]) / I) ** 2))]; }],
  amortised: [
    (q) => { const [a, b] = grab(q, /from (\d+) to (\d+)/).map(Number); let c = 0; for (let x = a; x < b; x++) c += pop(x ^ (x + 1)); return c; },
    (q) => { const p = Object.fromEntries([...'ABCDEFGH'].map((v) => [v, null])), up = (v) => (p[v] ? [v, ...up(p[v])] : [v]), tall = (r) => Math.max(...Object.keys(p).filter((v) => up(v).at(-1) === r).map((v) => up(v).length - 1)); for (const [, a, b] of q.ask.matchAll(/\((\w), (\w)\)/g)) { const [x, y] = [up(a).at(-1), up(b).at(-1)]; assert.notEqual(x, y); const win = tall(x) === tall(y) ? (x < y ? x : y) : tall(x) > tall(y) ? x : y; p[win === x ? y : x] = win; } const [x, y] = grab(q, /depths of (\w) and (\w)/); return [up(x).length - 1, up(y).length - 1, tall(up('A').at(-1))]; },
  ],
  indicators: [0, 1].map((k) => (q, G) => { const p = +grab(q, /probability ([\d.]+\d)/)[0], fix = k ? -1 : G.at[grab(q, /Vertex (\w)/)[0]]; let e = 0, iso = 0; for (const m of masks(G.n)) { if (!k && !has(m, fix)) continue; const c = pop(m) - (k ? 0 : 1), pr = p ** c * (1 - p) ** (G.n - c - (k ? 0 : 1)); if (k) { e += pr * G.E.filter(([a, b]) => has(m, a) && has(m, b)).length; iso += pr * upTo(G.n).filter((v) => has(m, v) && !(G.adj[v] & m)).length; } else e += pr * add(boundary(G, m).map((x) => x[2])); } return k ? [e, iso] : e; }),
};

// ---------- Longer helpers used above
function without(G, gone) { const adj = [...G.adj]; gone.forEach(([a, b]) => { adj[a] &= ~(1 << b); adj[b] &= ~(1 << a); }); return adj; }
function bridge(G, e) { return pieces(without(G, [e]), (1 << G.n) - 1).length > 1; }
function above2(up, v) { const a = [v]; while (up[a.at(-1)] >= 0) a.push(up[a.at(-1)]); return a; }
function preflow(G) { // heights and excess as arrays; empty(u) discharges u, heads in name order
  const n = G.n, r = upTo(n).map(() => Array(n).fill(0)), h = Array(n).fill(0), x = Array(n).fill(0); G.E.forEach(([a, b, w]) => { r[a][b] += w; }); h[G.at.S] = n; for (let v = 0; v < n; v++) { x[v] += r[G.at.S][v]; r[v][G.at.S] += r[G.at.S][v]; r[G.at.S][v] = 0; }
  const empty = (u) => { while (x[u] > 0) { let moved = false; for (let v = 0; v < n && x[u] > 0; v++) if (r[u][v] > 0 && h[v] === h[u] - 1) { const k = Math.min(x[u], r[u][v]); r[u][v] -= k; r[v][u] += k; x[u] -= k; x[v] += k; moved = true; } if (!moved) { let low = INF; for (let v = 0; v < n; v++) if (r[u][v] > 0) low = Math.min(low, h[v]); h[u] = low + 1; } } }; return { h, x, empty };
}
/** Maximum flow by plain depth-first augmentation. */
function push(n, arcs, s, t) { const c = upTo(n).map(() => Array(n).fill(0)); arcs.forEach(([a, b, w]) => { c[a][b] += w; }); let all = 0; for (;;) { const seen = new Set(), go = (u, k) => { if (u === t) return k; seen.add(u); for (let v = 0; v < n; v++) if (c[u][v] > 0 && !seen.has(v)) { const g = go(v, Math.min(k, c[u][v])); if (g) { c[u][v] -= g; c[v][u] += g; return g; } } return 0; }; const g = go(s, INF); if (!g) return all; all += g; } }
/** Cheapest flow of the same value as f (or of maximum value), by cancelling negative cycles. */
function cheapest(A, start) {
  const V = uniq(A.flatMap((e) => [e[0], e[1]])), f = start ? [...start] : A.map(() => 0), W = [...A.map((e) => [...e]), ...(start ? [] : [['T', 'S', 99, -1000]])]; if (!start) f.push(0); else V.filter((v) => v !== 'S' && v !== 'T').forEach((v) => assert.equal(add(A.map((e, i) => (e[0] === v ? f[i] : e[1] === v ? -f[i] : 0))), 0));
  for (;;) { const d = Object.fromEntries(V.map((v) => [v, 0])), by = {}; let last = null; for (let k = 0; k <= V.length; k++) { last = null; W.forEach(([a, b, c, w], i) => { if (f[i] < c && d[a] + w < d[b]) { d[b] = d[a] + w; by[b] = [a, i, 1]; last = b; } if (f[i] > 0 && d[b] - w < d[a]) { d[a] = d[b] - w; by[a] = [b, i, -1]; last = a; } }); } if (!last) break; let v = last; V.forEach(() => { v = by[v][0]; }); const ring = []; let u = v; do { ring.push(by[u]); u = by[u][0]; } while (u !== v); const k = Math.min(...ring.map(([, i, s]) => (s > 0 ? W[i][2] - f[i] : f[i]))); ring.forEach(([, i, s]) => { f[i] += s * k; }); }
  return [start ? 0 : f.at(-1), add(A.map((e, i) => e[3] * f[i]))];
}
function cheapRows(M) { let best = new Map([[0, 0]]); for (const r of M) { const next = new Map(); for (const [m, c] of best) r.forEach((x, j) => { if (!has(m, j)) { const k = m | (1 << j); next.set(k, Math.min(next.get(k) ?? INF, c + x)); } }); best = next; } return [...best.values()][0]; }
function chains(G, root) { const T = hang(G, root), size = T.sub.map(pop), top = Array(G.n), pos = Array(G.n); let t = 0; const st = [[root, root]]; while (st.length) { const [v, h] = st.pop(); top[v] = h; pos[v] = t++; const kids = [...T.kids[v]], big = kids.sort((a, b) => size[b] - size[a] || a - b)[0]; const rest = kids.filter((c) => c !== big).sort((a, b) => b - a); rest.forEach((c) => st.push([c, c])); if (big !== undefined) st.push([big, h]); } return { ...T, top, pos }; }
/** Fill edges by the path rule: u and v get joined when a path of earlier vertices links them. */
function joined(G, u, v, before) { return has(G.adj[u], v) || walks(G, u, v, (x) => before.includes(x)).length > 0; }
function fillIn(G, o) { return o.flatMap((v, i) => o.slice(i + 1).filter((u) => !has(G.adj[v], u) && joined(G, v, u, o.slice(0, i)))); }
function chi(G) { const ind = masks(G.n).map((m) => independent(G, m)), best = Array(1 << G.n).fill(INF); best[0] = 0; for (let m = 1; m < 1 << G.n; m++) for (let s = m; s; s = (s - 1) & m) if (ind[s]) best[m] = Math.min(best[m], best[m & ~s] + 1); return best.at(-1); }
/** Faces from the drawing: walk each side of each edge, always taking the next edge round. */
function regions(q, G) { const P = Object.fromEntries(q.show.graph.nodes.map((p) => [G.at[p.id], p])), ang = (a, b) => Math.atan2(P[b].y - P[a].y, P[b].x - P[a].x), seen = new Set(), F = []; for (const [a, b] of G.arcs) { if (seen.has(`${a},${b}`)) continue; const on = new Set(); let u = a, v = b, turn = 0; do { on.add(`${u},${v}`); seen.add(`${u},${v}`); const back = ang(v, u), next = G.out[v].map(([w]) => [w, (((ang(v, w) - back) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI) || 2 * Math.PI]).sort((x, y) => x[1] - y[1])[0]; turn += next[1] - Math.PI; [u, v] = [v, next[0]]; } while (u !== a || v !== b); F.push({ sides: on.size, outer: turn > 0, has: (x, y) => on.has(`${x},${y}`) }); } assert.equal(F.filter((f) => f.outer).length, 1); return F; }
/** Planarity of a connected or broken graph: Demoucron, Malgrange and Pertuiset, block by block. */
function flat(n, E) {
  const adjOf = (F) => upTo(n).map((i) => F.reduce((m, [a, b]) => m | (a === i ? 1 << b : b === i ? 1 << a : 0), 0));
  const split = (F) => { if (!F.length) return []; const adj = adjOf(F), all = adj.reduce((m, x, i) => (x ? m | (1 << i) : m), 0), P = pieces(adj, all); if (P.length > 1) return P.flatMap((p) => split(F.filter(([a]) => has(p, a)))); for (let c = 0; c < n; c++) if (has(all, c)) { const Q = pieces(adj, all & ~(1 << c)); if (Q.length > 1) return Q.flatMap((p) => split(F.filter(([a, b]) => has(p, a) || has(p, b)))); } return [F]; };
  return split(E).every((F) => {
    if (F.length < 9) return true; const adj = adjOf(F), id = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`), path = (s, t, ok) => { const from = { [s]: s }, Q = [s]; for (const u of Q) for (let v = 0; v < n; v++) if (has(adj[u], v) && !(v in from) && ok(u, v)) { from[v] = u; if (v === t) { const p = [t]; while (p[0] !== s) p.unshift(from[p[0]]); return p; } Q.push(v); } return null; };
    const [a, b] = F[0], ring = path(b, a, (u, v) => id(u, v) !== id(a, b)); let faces = [ring, ring]; const done = new Set(ring.map((v, i) => id(v, ring[(i + 1) % ring.length]))); let on = new Set(ring);
    while (done.size < F.length) {
      const inside = pieces(adj, upTo(n).filter((v) => adj[v] && !on.has(v)).reduce((m, v) => m | (1 << v), 0)), bits = [...F.filter(([x, y]) => on.has(x) && on.has(y) && !done.has(id(x, y))).map(([x, y]) => ({ feet: [x, y], mid: 0 })), ...inside.map((m) => ({ mid: m, feet: [...on].filter((v) => adj[v] & m) }))];
      const plan = bits.map((c) => [c, faces.map((f, i) => i).filter((i) => c.feet.every((v) => faces[i].includes(v)))]).sort((x, y) => x[1].length - y[1].length)[0]; if (!plan[1].length) return false;
      const [c, [k]] = plan, [s, t] = c.feet, p = c.mid ? path(s, t, (u, v) => (has(c.mid, v) || v === t) && !(u === s && v === t)) : [s, t], f = faces[k], i = f.indexOf(s), turned = [...f.slice(i), ...f.slice(0, i)], j = turned.indexOf(t);
      faces = [...faces.filter((_, x) => x !== k), [...p, ...turned.slice(j + 1)], [...[...p].reverse(), ...turned.slice(1, j)]]; p.slice(1).forEach((v, x) => done.add(id(v, p[x]))); p.forEach((v) => on.add(v));
    } return true;
  });
}
/** Eigenvalues of a symmetric matrix, by counting signs of pivots (Sylvester) and bisection. */
function spectrum(M) { const n = M.length, below = (x) => { const A = M.map((r, i) => r.map((v, j) => (i === j ? v - x : v))); let c = 0; for (let i = 0; i < n; i++) { const p = Math.abs(A[i][i]) < 1e-12 ? 1e-12 : A[i][i]; if (p < 0) c++; for (let k = i + 1; k < n; k++) { const f = A[k][i] / p; for (let j = i; j < n; j++) A[k][j] -= f * A[i][j]; } } return c; }; return upTo(n).map((k) => { let lo = -1.0001, hi = 4 * n + 0.001; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (below(m) > k) hi = m; else lo = m; } return lo; }); }
/** The adjacency matrix of a graph given in words. */
function named(s) { const k = (s.match(/\d+/g) ?? []).map(Number), full = (n) => upTo(n).map((i) => upTo(n).map((j) => +(i !== j))), both = (a, b, w) => upTo(a + b).map((i) => upTo(a + b).map((j) => (w ? +((i < a) !== (j < a)) : +(i !== j && (i < a) === (j < a))))); if (/separate/.test(s)) return upTo(k[0]).map(() => Array(k[0]).fill(0)); if (/disjoint/.test(s)) return both(k[0], k[1], false); if (/star|bipartite/.test(s)) return both(k[0], k[1], true); assert.match(s, /^\$K_\{\d+\}\$$/); return full(k[0]); }
/** The 3-SAT graph built literal by literal. */
function gadget(q) { const c = q.ask.split('\n')[0].match(/\([^)]*\)/g).map((x) => x.match(/¬?[w-z]/g)), lits = c.flatMap((x, i) => x.map((l) => [i, l])), adj = lits.map(([i, l], a) => lits.reduce((m, [j, k], b) => (a !== b && (i === j || (l !== k && l.at(-1) === k.at(-1))) ? m | (1 << b) : m), 0)); return { adj, E: add(adj.map(pop)) / 2, m: c.length }; }
/** The minimum spanning tree of a distance matrix, which must be unique. */
function onlyTree(D) { const n = D.length, E = upTo(n).flatMap((i) => upTo(i).map((j) => [j, i, D[i][j]])), w = mst(n, E), T = E.filter((e) => mst(n, E.filter((f) => f !== e)) > w); assert.equal(T.length, n - 1, 'the spanning tree is not unique'); return T; }

// ---------- The layout rule
const gap = (p, q) => Math.hypot(p.x - q.x, p.y - q.y), reach = (p, a, b) => { const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / gap(a, b) ** 2)); return gap(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) }); };
function layout({ nodes, edges }, columns) {
  const at = Object.fromEntries(nodes.map((p) => [p.id, p])); nodes.forEach((p, i) => { assert.ok(p.x >= 0.03 && p.x <= 0.97 && p.y >= 0.03 && p.y <= 0.97, 'node at the rim'); nodes.slice(i + 1).forEach((q) => assert.ok(gap(p, q) >= 0.16, `${p.id} and ${q.id} are ${gap(p, q)} apart`)); });
  edges.forEach(([a, b]) => nodes.forEach((p) => { if (p.id !== a && p.id !== b) assert.ok(reach(p, at[a], at[b]) >= 0.06, `${p.id} is on edge ${a}${b}`); }));
  assert.equal(new Set(edges.map(([a, b]) => [a, b].sort().join())).size, edges.length, 'an edge is drawn twice');
  if (!columns) { const M = edges.filter((e) => e.length > 2).map(([a, b]) => ({ x: (at[a].x + at[b].x) / 2, y: (at[a].y + at[b].y) / 2 })); M.forEach((p, i) => { M.slice(i + 1).forEach((q) => assert.ok(gap(p, q) >= 0.09, 'weights overlap')); nodes.forEach((q) => assert.ok(gap(p, q) >= 0.08, 'weight on a node')); }); }
}

// ---------- Run them
for (const P of [D, partA, partB]) for (const k in P) { assert.ok(!C[k], `${k} is checked twice`); C[k] = P[k]; }
for (const P of [moreA, moreB]) for (const k in P) C[k] = [...C[k], ...P[k]];
// A level may draw from a second source; those problems say which proof they are.
for (const k in also) for (const at in also[k]) { const old = C[k][at]; C[k][at] = (q, G) => (q.data?.proof === undefined ? old : also[k][at])(q, G); }
/** ONLY=8,9 checks just those chapters; SEED=7 draws other problems. */
const only = process.env.ONLY?.split(',').map(Number), SEED = Number(process.env.SEED ?? 4242);
const SLOW = { 'karger/1': 12, 'treewidth/1': 25, 'duality/1': 40, 'degeneracy/1': 25, 'greedy-colouring/1': 25, 'mst-change/1': 30, 'order-counting/1': 30, 'scc/1': 45, 'two-pass/5': 400, 'low-pile/2': 400, 'low-pile/3': 200, 'topo-proofs/2': 240 }, DRAWS = 60;
for (const ch of book.chapters) if (!only || only.includes(ch.n)) test(`chapter ${ch.n}: ${ch.title}`, () => {
  for (const s of ch.skills) { assert.equal(C[s.id]?.length, s.rungs.length, `${s.id} has no check for every rung`); s.rungs.forEach(([, , make], i) => {
    const r = seeded(SEED + i), tries = SLOW[`${s.id}/${i}`] ?? DRAWS;
    for (let k = 0; k < tries; k++) {
      let q = null; while (!q) q = make(r); const where = `${s.id}[${i}] #${k}: ${q.ask} ${JSON.stringify(q.show ?? '')}`; let want;
      try { if (q.show?.graph) layout(q.show.graph, ch.n === 15); want = C[s.id][i](q, q.show?.graph && read(q)); } catch (e) { e.message = `${where}\n${e.message}`; throw e; }
      const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${where}\nbook ${a}, check ${b}`);
      if (q.kind === 'num') near(q.answer, want, q.near && 1e-4); else if (q.kind === 'nums') { assert.equal(want?.length, q.fields.length, where); q.fields.forEach((f, j) => near(f.answer, want[j], f.near && 1e-4)); } else if (q.kind === 'text') assert.equal(q.answer.replace(/ /g, ''), String(want).replace(/ /g, ''), where); else if (q.kind === 'flaw') { assert.equal(q.bad, want, where); assert.ok(q.bad < 0 ? q.right === -1 : q.because[q.right], where); assert.equal(q.data.lines.length, q.lines.length, where); } else if (q.kind === 'order') assert.equal(want, true, where); else assert.equal(q.options[q.right], want, where);
      assert.ok(q.kind !== 'text' || !q.hint.includes(q.answer) , where);
    }
  }); }
});
