// Checks for the second pass of the graph algorithms book. Shares no code with the book.
// Reasoning problems carry data: a statement or a proof line is { k, p }, and TRUTH[k] works its truth out again,
// from the picture where there is one. Kind 'f' is a general fact with no parameters: those are entered a second
// time by hand in FACTS (a slip of true/false in the book is caught; the mathematics of a fact is not re-derived).
import assert from 'node:assert/strict';

export const INF = 1e15, add = (a) => a.reduce((x, y) => x + y, 0), upTo = (n) => [...Array(n).keys()], uniq = (a) => [...new Set(a)], has = (m, i) => (m >> i) & 1;
export const pop = (m) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
export const choose = (n, k) => { let c = 1; for (let i = 0; i < k; i++) c = (c * (n - i)) / (i + 1); return k < 0 || k > n ? 0 : Math.round(c); };
/** The picture as numbers. */
export function read(q) {
  if (!q.show?.graph) return null;
  const { nodes, edges, directed } = q.show.graph, V = nodes.map((p) => p.id).sort(), at = Object.fromEntries(V.map((v, i) => [v, i])), n = V.length;
  const E = edges.map(([a, b, w = 1]) => [at[a], at[b], w]), arcs = directed ? E : [...E, ...E.map(([a, b, w]) => [b, a, w])], out = upTo(n).map((i) => arcs.filter((e) => e[0] === i).map((e) => [e[1], e[2]]).sort((x, y) => x[0] - y[0]));
  return { V, at, n, E, arcs, out, directed, adj: upTo(n).map((i) => out[i].reduce((m, [j]) => m | (1 << j), 0)) };
}
export const fromEdges = (edges, directed = false) => read({ show: { graph: { directed, nodes: uniq(edges.flatMap(([a, b]) => [a, b])).map((id) => ({ id })), edges } } });
export const floyd = (n, arcs) => { const D = upTo(n).map((i) => upTo(n).map((j) => (i === j ? 0 : INF))); arcs.forEach(([a, b, w]) => { D[a][b] = Math.min(D[a][b], w); }); for (const k of upTo(n)) for (const i of upTo(n)) for (const j of upTo(n)) if (D[i][k] < INF && D[k][j] < INF && D[i][k] + D[k][j] < D[i][j]) D[i][j] = D[i][k] + D[k][j]; return D; };
export const hops = (G) => floyd(G.n, G.arcs.map(([a, b]) => [a, b, 1]));
export const pieces = (adj, mask) => { const res = []; let left = mask; while (left) { let c = left & -left, was = 0; while (c !== was) { was = c; upTo(adj.length).forEach((i) => { if (has(c, i)) c |= adj[i] & mask; }); } res.push(c); left &= ~c; } return res; };
export const all = (G) => (1 << G.n) - 1;
export const connected = (G, mask = all(G)) => pieces(G.adj, mask).length === 1;
export const mul = (A, B) => A.map((r) => B[0].map((_, j) => add(r.map((x, k) => x * B[k][j]))));
export const matrix = (G) => G.adj.map((m) => upTo(G.n).map((j) => has(m, j)));
export const grab = (q, re) => { const m = q.ask.match(re); assert.ok(m, `cannot read ${q.ask}`); return m.slice(1); };
export const ints = (s) => (s.match(/-?\d+/g) ?? []).map(Number);

// ---------- General facts, entered a second time.
const FACTS = {
  yes: 'oddwalk oddtrace evendist kabplus treebip transposeList connOm sorted a2 plusone depthCanon noSkip noForward twoLevels sweepTree multi space',
  no: 'evenwalk c5 evendeg transposeMatrix om rowscan delete parentCanon noBack overwrite sweepCycle zeroOneFifo rootGirth',
  yes3: 'edgeDesc noCross crossLeft backWhether iterD parallel',
  no3: 'pathDesc dagCross backWhich backCount finDesc',
  yes4: 'sourceSink kahnEmpty hamUnique dagNeg indegCycle',
  no4: 'sourceSinkConv preorder kahnOn connUnique kahnStack negDijkstra',
  yes5: 'revSame lastSource tarjanSink strongN closedWalk kosTopo contra ruleLater tarjanRule unit sameComp extend mirror',
  yes6: 'lightestIn bottleneck shift square minimax sameWeights cycleTie boruvkaTie lowerTree raiseNon matroid heavy verify',
  no6: 'uniqueDistinct heaviestOut bottleneckConv mstShortest primNeg primSum cutTie',
  yes7: 'upper monotone scale telescope feasibleExists nthRound roundI undirectedNeg subpath lazy fib',
  no7: 'feasibleOnly oneNegative addConstant cycleFixed allCycles distinctUnique sptMst',
  no5: 'addEdge finishEdge firstSink kosIncr degStrong onePath ruleEarlier three amo',
};
const gather = (re) => new Set(Object.entries(FACTS).filter(([k]) => re.test(k)).flatMap(([, v]) => v.split(/\s+/)));
const YES = gather(/^yes/), NO = gather(/^no/);
for (const x of YES) assert.ok(!NO.has(x), `${x} is entered as both true and false`);

// ---------- Truth of one statement
let graphicSix = null;
const graphic6 = () => { if (!graphicSix) { graphicSix = new Set(); const P = []; for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) P.push([i, j]); for (let m = 0; m < 1 << 15; m++) { const d = [0, 0, 0, 0, 0, 0]; P.forEach(([i, j], k) => { if (has(m, k)) { d[i]++; d[j]++; } }); graphicSix.add(d.sort((a, b) => b - a).join()); } } return graphicSix; };
export const TRUTH = {
  f: (id) => { assert.ok(YES.has(id) || NO.has(id), `fact ${id} is not entered in the test`); return YES.has(id); },
  graphic: (d) => { assert.equal(d.length, 6); return graphic6().has([...d].sort((a, b) => b - a).join()); },
  bipMax: ([n, e]) => Math.max(...upTo(n + 1).map((a) => a * (n - a))) <= e,
  bipCan: ([n, e]) => upTo(n + 1).some((a) => a * (n - a) >= e),
  bipCol: ([c, x]) => { let ways = 1; for (let i = 0; i < c; i++) ways *= 2; return ways === x; }, // c disjoint edges: each has two colourings
  cube: ([q, j, x]) => upTo(1 << q).filter((m) => pop(m) === j).length === x,
  twin: ([e, t]) => e !== t && e >> 1 === t >> 1,
  csr: ([, m, x]) => x === 2 * m,
  ones: (x) => x % 2 === 0,
  counts: ([n, m], q, G) => G.n === n && G.E.length === m,
  isTree: (_, q, G) => connected(G) && G.E.length === G.n - 1,
  treeAfter: (x, q, G) => { const m = all(G) & ~(1 << G.at[x]); return connected(G, m) && G.E.filter(([a, b]) => has(m, a) && has(m, b)).length === G.n - 2; },
  noIsolated: (_, q, G) => G.adj.every((m) => m),
  dists: ([r, u, a, v, b], q, G) => { const D = hops(G)[G.at[r]]; return D[G.at[u]] === a && D[G.at[v]] === b && (u === v || has(G.adj[G.at[u]], G.at[v])); },
  isCycle: (c, q, G) => new Set(c).size === c.length && c.every((v, i) => has(G.adj[G.at[v]], G.at[c[(i + 1) % c.length]])),
  odd: (n) => n % 2 === 1,
  levelsApart: (r, q, G) => { const D = hops(G)[G.at[r]]; return G.E.every(([a, b]) => (D[a] + D[b]) % 2 === 1); },
  between: ([s, u, v], q, G) => { const D = hops(G), [a, b, c] = [s, u, v].map((x) => G.at[x]), [, d1, d2, e] = q.claim.match(/distance (\d+) from .* distance (\d+)\. .* distance (\d+)\.$/); assert.deepEqual([D[a][b], D[a][c], D[a][c] - D[a][b]], [+d1, +d2, +e]); assert.notEqual(D[b][c], +e, 'the claim holds after all'); return D[a][b] + D[b][c] === D[a][c]; },
  pathWeighs: ([p, w], q, G) => { const i = p.map((v) => G.at[v]); assert.equal(hops(G)[i[0]][i.at(-1)], p.length - 1, 'not the fewest edges'); return add(i.slice(1).map((v, k) => G.E.find(([a, b]) => (a === v && b === i[k]) || (b === v && a === i[k]))[2])) === w; },
  noLighter: ([p], q, G) => { const i = p.map((v) => G.at[v]), W = add(i.slice(1).map((v, k) => G.E.find(([a, b]) => (a === v && b === i[k]) || (b === v && a === i[k]))[2])); return floyd(G.n, G.arcs)[i[0]][i.at(-1)] >= W; },
  queueMax: ([a, b, x]) => { const kids = [upTo(a).map((i) => i + 1), upTo(b).map((i) => i + 1 + a)], q = [0]; let most = 0; while (q.length) { const u = q.shift(); q.push(...(kids[u] ?? [])); if (u >= 1) most = Math.max(most, q.length); } return x <= most; }, // a root, a children, and the first child has all b grandchildren
  backLevels: (s, q, G) => { const d = hops(G)[G.at[s]]; return G.arcs.every(([u, v]) => d[u] >= INF || d[u] <= d[v] + 1); },
  fifoSorted: (s, q, G) => fifo(G, G.at[s]).every((x, i, a) => !i || a[i - 1] <= x),
  dBefore: ([a, b], q, G) => { const { d } = dfs(G); return d[G.at[a]] < d[G.at[b]]; },
  nested: ([a, b], q, G) => { const { d, f } = dfs(G); return d[G.at[b]] < d[G.at[a]] && f[G.at[a]] < f[G.at[b]]; },
  ancestor: ([a, b], q, G) => { const { up } = dfs(G); let x = G.at[b]; while (up[x] >= 0) { x = up[x]; if (x === G.at[a]) return true; } return false; },
  nonTree: ([a, b], q, G) => { const { up } = dfs(G); return up[G.at[a]] !== G.at[b] && up[G.at[b]] !== G.at[a]; },
  dfsBack: ([n, m, x]) => { const G = randomGraph(n, m), { up } = dfs(G); return G.E.filter(([a, b]) => up[a] !== b && up[b] !== a).length === x; },
  dfsClock: ([n, m, x]) => { const G = randomGraph(n, m, true); return Math.max(...dfs(G).f) === x; },
  preTopo: (_, q, G) => { const { d } = dfs(G); return G.E.every(([a, b]) => d[a] < d[b]); },
  closesLate: (_, q, G) => { const R = closure(G), { d, f } = dfs(G); return upTo(G.n).every((u) => upTo(G.n).every((v) => !R[u][v] || d[v] < f[u])); },
  kahnAll: (_, q, G) => stuck(G).length === 0,
  isDag: (_, q, G) => upTo(G.n).every((v) => !closure(G)[v][v]),
  dagMax: ([n, e]) => { let most = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) most++; return e <= most; },
  reachAnc: ([x], q, G) => { const R = closure(G), { up } = dfs(G), anc = []; for (let v = up[G.at[x]]; v >= 0; v = up[v]) anc.push(v); return upTo(G.n).every((v) => !R[G.at[x]][v] || v === G.at[x] || anc.includes(v)); },
  noReachIn: ([z], q, G) => { const R = closure(G), tree = under(G, G.at[z]); return upTo(G.n).every((v) => tree.includes(v) || !R[v][G.at[z]]); },
  treeIsComp: ([z], q, G) => { const R = closure(G); return under(G, G.at[z]).every((v) => v === G.at[z] || R[v][G.at[z]]); },
  tarjanBreaks: (mode) => tarjanFacts()[mode],
  augment: ([s, t, x]) => { const n = s + t, arcs = upTo(s).flatMap((a) => upTo(t).map((b) => [a, s + b])), all = upTo(n).flatMap((a) => upTo(n).filter((b) => b !== a).map((b) => [a, b])), strong = (E) => { const R = closure({ n, arcs: E }); return R.every((row) => row.every(Boolean)); }, some = (k, from, got) => (k === 0 ? strong(got) : all.some((e, i) => i >= from && some(k - 1, i + 1, [...got, e]))); let k = 0; while (!some(k, 0, arcs)) k++; return k === x; },
  implPath: (p, q) => { const { cl } = twoSat(q.claim); return p.length > 1 && p.slice(1).every((v, i) => cl.some((c) => c.length === 2 && ((c[0] === no(p[i]) && c[1] === v) || (c[1] === no(p[i]) && c[0] === v)))); },
  unsat: (_, q) => twoSat(q.claim).models.length === 0,
  implSize: ([n, m, V, E]) => V === 2 * n && E === 2 * m,
  greedyAll: ([s], q, G) => { let all = true; const used = Array(G.E.length).fill(false), go = (u, k) => { let moved = false; G.E.forEach(([a, b], i) => { if (!used[i] && (a === u || b === u)) { moved = true; used[i] = true; go(a === u ? b : a, k + 1); used[i] = false; } }); if (!moved && k < G.E.length) all = false; }; go(G.at[s], 0); return all; },
  eulerFrom: ([s], q, G) => { const used = Array(G.E.length).fill(false), go = (u, k) => k === G.E.length || G.E.some(([a, b], i) => { if (used[i] || (a !== u && b !== u)) return false; used[i] = true; const ok = go(a === u ? b : a, k + 1); used[i] = false; return ok; }); return go(G.at[s], 0); },
  strictCut: ([S, e], q, G) => { const In = S.map((v) => G.at[v]), X = G.E.filter(([a, b]) => In.includes(a) !== In.includes(b)), mine = G.E[edgeAt(G, e)]; assert.ok(X.includes(mine)); return X.every((x) => x === mine || x[2] > mine[2]); },
  onCycle: ([e], q, G) => { const [a, b] = G.E[edgeAt(G, e)]; return floyd(G.n, G.arcs.filter(([x, y]) => !(x === a && y === b) && !(x === b && y === a)))[a][b] < INF; },
  boruvkaRounds: ([n, k]) => { let c = n, rounds = 0; while (c > 1) { c = Math.floor(c / 2); rounds++; } return k >= rounds; },
  sampling: ([n, p, x]) => x === n * p,
  nonneg: (_, q, G) => G.E.every((e) => e[2] >= 0),
  labelsHigh: (d, q, G) => { const s = G.V.findIndex((v) => d[v] === 0 && q.claim.includes(`d[${v}] = 0`)), D = floyd(G.n, G.arcs)[s]; return G.V.every((v, i) => d[v] >= D[i]); },
  dary: ([a, b, levels]) => Math.abs(Math.log(2 ** a) / Math.log(2 ** (b - a)) - levels) < 1e-9,
  twoChains: ([a, b, x]) => { const ways = (i, j) => (i === a && j === b ? 1 : (i < a ? ways(i + 1, j) : 0) + (j < b ? ways(i, j + 1) : 0)); return ways(0, 0) === x; },
};
/** closure(G)[u][v]: is there a walk of at least one edge from u to v? */
const closure = (G) => { const R = upTo(G.n).map(() => Array(G.n).fill(false)); G.arcs.forEach(([a, b]) => { R[a][b] = true; }); for (const k of upTo(G.n)) for (const i of upTo(G.n)) for (const j of upTo(G.n)) if (R[i][k] && R[k][j]) R[i][j] = true; return R; };
/** Who Kahn's algorithm cannot output: everything on a cycle or reachable from one. */
const stuck = (G) => { const R = closure(G); return upTo(G.n).filter((v) => upTo(G.n).some((c) => R[c][c] && (c === v || R[c][v]))); };
/** Every spanning tree, as a mask over the edges; the lightest ones; an edge by its two letters. */
const spanning = (G) => upTo(1 << G.E.length).filter((m) => pop(m) === G.n - 1 && pieces(upTo(G.n).map((i) => G.E.reduce((a, [x, y], k) => (has(m, k) ? a | (x === i ? 1 << y : y === i ? 1 << x : 0) : a), 0)), all(G)).length === 1);
const lightest = (G, trees = spanning(G), w = (k) => G.E[k][2]) => { const W = trees.map((m) => add(upTo(G.E.length).filter((k) => has(m, k)).map(w))), least = Math.min(...W); return trees.filter((_, i) => W[i] === least); };
const edgeAt = (G, name) => { const i = G.E.findIndex(([a, b]) => G.V[a] + G.V[b] === name || G.V[b] + G.V[a] === name); assert.ok(i >= 0, `no edge ${name}`); return i; };
/** Dijkstra with settled vertices frozen, ties to the lower index: the labels, and the label each vertex was extracted with. */
function frozen(G, s) { const d = Array(G.n).fill(INF), done = Array(G.n).fill(false); d[s] = 0; for (;;) { let u = -1; for (let v = 0; v < G.n; v++) if (!done[v] && d[v] < INF && (u < 0 || d[v] < d[u])) u = v; if (u < 0) return d; done[u] = true; for (const [v, w] of G.out[u]) if (!done[v] && d[u] + w < d[v]) d[v] = d[u] + w; } }
/** Every simple path from s: the least weight to each vertex and the fewest edges among paths of that weight, and how many such paths. */
function simplePaths(G, s) { const best = Array(G.n).fill(INF), hops = Array(G.n).fill(INF), count = Array(G.n).fill(0), on = Array(G.n).fill(false), go = (u, w, k) => { if (w < best[u]) { best[u] = w; hops[u] = k; count[u] = 1; } else if (w === best[u]) { count[u]++; hops[u] = Math.min(hops[u], k); } on[u] = true; for (const [v, x] of G.out[u]) if (!on[v]) go(v, w + x, k + 1); on[u] = false; }; go(s, 0, 0); return { best, hops, count }; }
const labelled = (s) => Object.fromEntries([...s.matchAll(/([A-Z]) ([-−]?\d+)/g)].map((m) => [m[1], +m[2].replace('−', '-')]));
/** The search tree below v (v included) in the name-order depth-first search. */
const under = (G, v) => { const { up } = dfs(G); return upTo(G.n).filter((u) => { for (let w = u; w >= 0; w = up[w]) if (w === v) return true; return false; }); };
/** Tarjan's algorithm on adjacency lists, with the three variations the book asks about. */
function tarjan(n, adj, { useLow = false, onStack = true } = {}) {
  const index = Array(n).fill(-1), low = Array(n).fill(0), on = Array(n).fill(false), st = [], comp = Array(n).fill(-1); let idx = 0, c = 0;
  const go = (u) => { index[u] = low[u] = idx++; st.push(u); on[u] = true; for (const w of adj[u]) { if (index[w] < 0) { go(w); low[u] = Math.min(low[u], low[w]); } else if (!onStack || on[w]) low[u] = Math.min(low[u], useLow ? low[w] : index[w]); } if (low[u] === index[u]) { let w; do { w = st.pop(); on[w] = false; comp[w] = c; } while (w !== u); c++; } };
  for (let v = 0; v < n; v++) if (index[v] < 0) go(v);
  return { comp, low };
}
/** Over every digraph on up to 4 vertices: does a variation ever report wrong components, and are low values always equal inside a component? */
let tarjanMemo = null;
function tarjanFacts() {
  if (tarjanMemo) return tarjanMemo; const res = { low: false, noStack: false, equalLow: true }; let plain = true;
  for (const n of [2, 3, 4]) { const pairs = upTo(n).flatMap((i) => upTo(n).filter((j) => j !== i).map((j) => [i, j]));
    for (let m = 0; m < 1 << pairs.length; m++) { const adj = upTo(n).map(() => []); pairs.forEach(([i, j], k) => { if (has(m, k)) adj[i].push(j); }); const R = closure({ n, arcs: pairs.filter((_, k) => has(m, k)) }), same = (comp) => upTo(n).every((i) => upTo(n).every((j) => (comp[i] === comp[j]) === (i === j || (R[i][j] && R[j][i]))));
      const base = tarjan(n, adj); if (!same(base.comp)) plain = false; if (!same(tarjan(n, adj, { useLow: true }).comp)) res.low = true; if (!same(tarjan(n, adj, { onStack: false }).comp)) res.noStack = true; if (upTo(n).some((i) => upTo(n).some((j) => base.comp[i] === base.comp[j] && base.low[i] !== base.low[j]))) res.equalLow = false; } }
  assert.ok(plain, 'the plain algorithm is wrong'); tarjanMemo = res; return res;
}
/** A 2-SAT formula as printed: clauses of literal strings, its variables, and its satisfying assignments. */
const no = (l) => (l[0] === '¬' ? l.slice(1) : `¬${l}`);
function twoSat(s) { const cl = s.match(/\([^)]*\)/g).map((c) => c.slice(1, -1).split(' ∨ ')), V = uniq(cl.flat().map((l) => l.replace('¬', ''))).sort(), holds = (val) => cl.every((c) => c.some((l) => val[l.replace('¬', '')] === (l[0] !== '¬'))), models = upTo(1 << V.length).map((m) => Object.fromEntries(V.map((v, i) => [v, Boolean(has(m, i))]))).filter(holds); return { cl, V, models, holds }; }
/** Depth-first search with roots and lists in a random order: finish times. */
function dfsShuffled(G) { const f = Array(G.n).fill(0), seen = Array(G.n).fill(false); let t = 0; const go = (u) => { seen[u] = true; for (const [v] of mixed(G.out[u])) if (!seen[v]) go(v); f[u] = ++t; }; for (const v of mixed(upTo(G.n))) if (!seen[v]) go(v); return f; }
const sccOf = (G) => { const R = closure(G); return upTo(G.n).map((v) => upTo(G.n).filter((u) => u === v || (R[u][v] && R[v][u]))); };
const letters = (G, s) => s.split(', ').map((v) => G.at[v]);
/** Depth-first search, roots and lists in name order: discovery and finish times and parents. */
export function dfs(G) { const d = Array(G.n).fill(0), f = Array(G.n).fill(0), up = Array(G.n).fill(-1); let t = 0; const go = (u) => { d[u] = ++t; for (const [v] of G.out[u]) if (!d[v]) { up[v] = u; go(v); } f[u] = ++t; }; for (let v = 0; v < G.n; v++) if (!d[v]) go(v); return { d, f, up }; }
/** A random graph on n vertices with m edges; connected when undirected. */
function randomGraph(n, m, directed = false) { const E = new Set(); if (!directed) for (let v = 1; v < n; v++) E.add(`${Math.floor(rnd() * v)},${v}`); while (E.size < m) { const a = Math.floor(rnd() * n), b = Math.floor(rnd() * n); if (a !== b) E.add(directed ? `${a},${b}` : `${Math.min(a, b)},${Math.max(a, b)}`); }
  const pairs = [...E].map((e) => e.split(',').map(Number)), arcs = directed ? pairs : [...pairs, ...pairs.map(([a, b]) => [b, a])], out = upTo(n).map((i) => arcs.filter((e) => e[0] === i).map((e) => [e[1], 1]).sort((x, y) => x[0] - y[0])); return { n, E: pairs, arcs: arcs.map(([a, b]) => [a, b, 1]), out, directed }; }
/** Stamps in the order vertices leave a plain queue, stamping parent + weight on first discovery. */
function fifo(G, s) { const st = Array(G.n).fill(null), q = [s], out = []; st[s] = 0; while (q.length) { const u = q.shift(); out.push(st[u]); for (const [v, w] of G.out[u]) if (st[v] === null) { st[v] = st[u] + w; q.push(v); } } return out; }
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, mixed = (a) => a.map((x) => [rnd(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const girth = (G) => Math.min(...G.E.map(([a, b]) => hops({ n: G.n, arcs: G.arcs.filter(([x, y]) => !(x === a && y === b) && !(x === b && y === a)) })[a][b] + 1));
const truth = (s, q, G) => { assert.ok(TRUTH[s.k], `no check for statement kind ${s.k}`); return Boolean(TRUTH[s.k](s.p, q, G)); };
/** The letters a tick problem should be answered with. */
export const ticked = (q, G) => { const st = q.data.st; st.forEach((s) => assert.equal(truth(s, q, G), s.ok, `${q.ask} statement ${JSON.stringify(s)}`)); return st.map((s, i) => (s.ok ? 'ABCD'[i] : '')).filter(Boolean).join(' ') || 'none'; };
/** The option a which problem should be answered with. */
export const chosen = (q, G) => { const { st, want } = q.data, hit = st.filter((s) => truth(s, q, G) === want); assert.equal(hit.length, 1, `${q.ask}: ${hit.length} options fit`); return q.options[st.indexOf(hit[0])]; };
/** The first line of a flawed proof that is false, or -1. Lines without a check are taken as sound. */
export const firstBad = (q, G) => { const L = q.data.lines; for (let i = 0; i < L.length; i++) if (L[i] && !truth(L[i], q, G)) return i; return -1; };

// ---------- One check for each new rung
const cycles4 = (G) => { let c = 0; for (let u = 0; u < G.n; u++) for (let v = 0; v < u; v++) { const k = pop(G.adj[u] & G.adj[v]); c += (k * (k - 1)) / 2; } return c / 2; };
export const D = {
  handshake: [
    (q) => { const [n, a, b, m] = ints(q.ask), fits = upTo(n + 1).filter((x) => a * x + b * (n - x) === 2 * m); assert.equal(fits.length, 1); return fits[0]; },
    ticked,
    (q) => { const c = [...q.ask.matchAll(/(\d+) vert\w+ of degree (\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]), big = add(c.map((x) => x[0])), fits = upTo(200).filter((l) => add(c.map(([k, d]) => k * (d - 1))) === l + big - 2); assert.equal(fits.length, 1); return fits[0]; }, // a Prüfer code has n - 2 letters, and a vertex of degree d appears d - 1 times
    (q, G) => { const [m, Q, c] = ints(q.ask.replace(/length 4/g, '')), A = matrix(G), A2 = mul(A, A), A4 = mul(A2, A2); assert.deepEqual([m, Q, c], [G.E.length, add(G.adj.map((x) => pop(x) ** 2)), cycles4(G)]); return add(upTo(G.n).map((i) => A4[i][i])); },
  ],
  'tree-proofs': [
    (q, G) => { assert.ok(connected(G)); const n = ints(q.claim)[0]; assert.equal(n, G.n); if (/^This tree|^Every tree/.test(q.claim)) assert.equal(G.E.length, n - 1); return true; },
    firstBad,
  ],
  'odd-cycles': [
    (q, G) => { const d = hops(G)[G.at[grab(q, /distance from (\w)/)[0]]]; return G.E.filter(([a, b]) => d[a] % 2 === d[b] % 2).length; },
    (q, G) => Math.min(...upTo(1 << G.n).map((m) => G.E.filter(([a, b]) => has(m, a) === has(m, b)).length)),
    (q, G) => { const two = upTo(1 << G.n).some((m) => G.E.every(([a, b]) => has(m, a) !== has(m, b))), bad = firstBad(q, G); if (bad < 0 || bad === 2) assert.ok(!two, 'the graph is bipartite after all'); if (bad < 0) assert.ok(/not bipartite/.test(q.claim)); return bad; },
    ticked,
  ],
  'bfs-proof': [
    (q, G) => { const s = G.at[grab(q, /runs from (\w)/)[0]], d = hops(G)[s], legal = (o) => { const x = o.split(' ').map((v) => d[G.at[v]]); return x.every((y, i) => !i || x[i - 1] <= y) && x.at(-1) - x[0] <= 1; }, bad = q.options.filter((o) => !legal(o)); assert.equal(bad.length, 1);
      const seen = new Set(); for (let t = 0; t < 6000 && (t < 300 || q.options.filter((o) => seen.has(o)).length < 3); t++) { const got = Array(G.n).fill(false), qu = [s]; got[s] = true; while (qu.length) { const u = qu.shift(); for (const [v] of mixed(G.out[u])) if (!got[v]) { got[v] = true; qu.push(v); } seen.add(qu.map((v) => G.V[v]).join(' ')); } }
      q.options.forEach((o) => assert.equal(seen.has(o), o !== bad[0], `queue ${o}`)); return bad[0]; },
    firstBad, ticked,
  ],
  'bfs-variants': [
    (q, G) => { const D = hops(G), s = G.at[grab(q, /BFS from (\w)/)[0]], far = Math.max(...D[s]), x = D[s].indexOf(far); return [Math.max(...D[x]), Math.max(...D.flat())]; },
    (q) => { const [n, m] = ints(q.ask), E = new Set(); for (let v = 1; v < n; v++) E.add(`${Math.floor(rnd() * v)},${v}`); while (E.size < m) { const a = Math.floor(rnd() * n), b = Math.floor(rnd() * n); if (a !== b) E.add(`${Math.min(a, b)},${Math.max(a, b)}`); }
      const adj = upTo(n).map(() => []); for (const e of E) { const [a, b] = e.split(',').map(Number); adj[a].push(b); adj[b].push(a); } const marked = Array(n).fill(false), qu = [0]; let pushes = 1; while (qu.length) { const u = qu.shift(); if (marked[u]) continue; marked[u] = true; for (const v of mixed(adj[u])) if (!marked[v]) { qu.push(v); pushes++; } } return [n, pushes]; },
  ],
  'levels-and-cycles': [
    (q, G) => { const d = hops(G)[G.at[grab(q, /distance from (\w)/)[0]]]; return q.fields.map((f) => { const v = G.at[f.label]; return pop(G.adj[v]) * d[v] - add(G.out[v].map(([u]) => d[u])); }); },
    (q, G) => girth(G),
    (q, G) => { const d = hops(G)[G.at[grab(q, /BFS from (\w)/)[0]]]; // any BFS tree: tree edges join a vertex to a neighbour one level nearer, so a same-level edge, or a second edge down to a vertex, is a non-tree edge of some tree with the same value
      const vals = G.E.filter(([a, b]) => d[a] === d[b] || G.out[d[a] > d[b] ? a : b].filter(([u]) => d[u] === Math.max(d[a], d[b]) - 1).length > 1).map(([a, b]) => d[a] + d[b] + 1); return [Math.min(...vals), girth(G)]; },
  ],
  'dfs-proofs': [
    (q, G) => { const [x, list] = grab(q, /discovers (\w), the vertices already discovered are ([^.]*)\./), gone = list.match(/\b[A-J]\b/g).map((v) => G.at[v]), seen = new Set([G.at[x]]), st = [G.at[x]]; while (st.length) { const u = st.pop(); for (const [v] of G.out[u]) if (!seen.has(v) && !gone.includes(v)) { seen.add(v); st.push(v); } } return upTo(G.n).filter((v) => seen.has(v) && v !== G.at[x]).map((v) => G.V[v]).join(' '); },
    (q, G) => { const c = grab({ ask: q.claim }, /cycle ([A-J→]+)\./)[0].split('→').map((v) => G.at[v]); assert.equal(c[0], c.at(-1)); c.slice(1).forEach((v, i) => assert.ok(G.out[c[i]].some((e) => e[0] === v), 'not a cycle')); return true; },
    (q, G) => { const m = q.claim.match(/stamps (\w) with (\d+)\/(\d+) and (\w) with (\d+)\/(\d+)/); if (m) { const { d, f } = dfs(G); assert.deepEqual([d[G.at[m[1]]], f[G.at[m[1]]], d[G.at[m[4]]], f[G.at[m[4]]]], [m[2], m[3], m[5], m[6]].map(Number)); const D = floyd(G.n, G.arcs), [u, v] = grab({ ask: q.claim }, /edge (\w)→(\w)/).map((x) => G.at[x]); assert.equal(D[v][u] < INF, q.bad < 0, 'cycle claim'); } return firstBad(q, G); },
    ticked,
  ],
  'cycle-space': [
    (q, G) => { const c = upTo(G.n), find = (x) => (c[x] === x ? x : (c[x] = find(c[x]))); return G.E.filter(([a, b]) => { const x = find(a), y = find(b); c[x] = y; return x === y; }).length; },
    (q, G) => upTo(1 << G.E.length).filter((s) => upTo(G.n).every((v) => G.E.filter(([a, b], i) => has(s, i) && (a === v || b === v)).length % 2 === 0)).length,
    (q, G) => G.E.filter(([a, b]) => pieces(G.adj.map((x, i) => (i === a ? x & ~(1 << b) : i === b ? x & ~(1 << a) : x)), all(G)).length > 1).length,
  ],
  'relax-proofs': [
    (q, G) => { const s = G.at[grab(q, /runs from (\w)/)[0]], d = frozen(G, s), D = floyd(G.n, G.arcs)[s]; assert.ok(floyd(G.n, G.arcs).every((row, i) => row[i] >= 0)); return upTo(G.n).filter((v) => D[v] < INF && d[v] !== D[v]).map((v) => G.V[v]).join(' '); },
    (q, G) => { const s = G.at[grab({ ask: q.claim }, /from (\w)\./)[0]]; assert.ok(G.E.every((e) => e[2] >= 0)); assert.deepEqual(frozen(G, s), floyd(G.n, G.arcs)[s]); return true; },
    (q, G) => { const bad = firstBad(q, G);
      if (/^Dijkstra/.test(q.claim)) { const s = G.at[grab({ ask: q.claim }, /from (\w),/)[0]], d = frozen(G, s), D = floyd(G.n, G.arcs)[s]; assert.equal(upTo(G.n).every((v) => D[v] >= INF || d[v] === D[v]), bad < 0, 'claim and verdict disagree'); return bad; }
      const d = labelled(q.claim.split('labels ')[1].split(' satisfy')[0]), s = G.at[grab({ ask: q.claim }, /d\[(\w)\] = 0/)[0]], D = floyd(G.n, G.arcs)[s]; assert.equal(d[G.V[s]], 0); assert.ok(G.arcs.every(([a, b, w]) => d[G.V[b]] <= d[G.V[a]] + w), 'the labels are not feasible'); assert.equal(G.V.every((v, i) => d[v] === D[i]), bad < 0, 'claim and verdict disagree'); return bad; },
    ticked,
  ],
  'sp-structure': [
    (q) => { if (/every edge has weight 1/.test(q.ask)) return 'Breadth-first search'; if (/no circular/.test(q.ask)) return 'One sweep in topological order'; if (/every pair/.test(q.ask)) return 'One Bellman-Ford, then Dijkstra from every vertex'; if (/may contain cycles/.test(q.ask)) return 'Bellman-Ford'; assert.ok(/none negative|no negative weights/.test(q.ask)); const [n, m] = grab(q, /([\d,]+) (?:junctions|vertices)(?: and|,) ([\d,]+) (?:road segments|edges)/).map((x) => +x.replace(/,/g, '')); return m * Math.log2(n) < n * n ? 'Dijkstra with a binary heap' : 'Dijkstra, scanning an array for the minimum'; },
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]); return simplePaths(G, s).count[t]; },
    (q, G) => { const [x, y] = grab(q, /from (\w) to (\w) is to be added/).map((v) => G.at[v]), s = G.at[grab(q, /distance from (\w) unchanged/)[0]], D = floyd(G.n, G.arcs)[s], same = (w) => { const F = floyd(G.n, [...G.arcs, [x, y, w]]); return F.every((row, i) => row[i] >= 0) && F[s].every((v, i) => v === D[i]); }; let w = 40; assert.ok(same(w)); while (same(w - 1)) w--; return w; },
    (q, G) => { const h = labelled(q.ask.split('$h$: ')[1].split(', every')[0]), [dist, x, y] = grab(q, /finds distance (\d+) from (\w) to (\w)/), [a, b] = grab(q, /reduced weight of (\w)→(\w)/), red = G.arcs.map(([u, v, w]) => [u, v, w + h[G.V[u]] - h[G.V[v]]]); assert.ok(red.every((e) => e[2] >= 0), 'a reduced weight is negative'); assert.equal(floyd(G.n, red)[G.at[x]][G.at[y]], +dist); return [floyd(G.n, G.arcs)[G.at[x]][G.at[y]], red.find(([u, v]) => u === G.at[a] && v === G.at[b])[2]]; },
    (q, G) => { const s = G.at[grab(q, /run from (\w)/)[0]], { best, hops } = simplePaths(G, s), sure = upTo(G.n).filter((v) => hops[v] <= 2), run = (order) => { const d = Array(G.n).fill(INF); d[s] = 0; for (let i = 0; i < 2; i++) for (const [a, b, w] of order) if (d[a] + w < d[b]) d[b] = d[a] + w; return upTo(G.n).filter((v) => d[v] === best[v]); };
      assert.deepEqual(run([...G.arcs].sort((e, f) => best[f[0]] - best[e[0]])), sure, 'a bad order leaves other vertices right as well'); for (let i = 0; i < 30; i++) { const ok = run(mixed(G.arcs)); assert.ok(sure.every((v) => ok.includes(v))); } return sure.map((v) => G.V[v]).join(' '); },
    (q, G) => { const [s, t, k] = grab(q, /from (\w) to (\w) that uses exactly (\d+) edges/), go = (u, left) => (left === 0 ? (u === G.at[t] ? 0 : INF) : Math.min(INF, ...G.out[u].map(([v, w]) => w + go(v, left - 1)))); return go(G.at[s], +k); },
  ],
  'mst-proofs': [
    (q, G) => { const best = lightest(G); assert.equal(uniq(G.E.map((e) => e[2])).length, G.E.length, 'weights repeat');
      if (/lightest edge/.test(q.claim)) { const [e, w, S] = q.claim.match(/and (\w\w) \((\d+)\) is the lightest edge with exactly one end in \$S\$ = \{([^}]*)\}/).slice(1), k = edgeAt(G, e); assert.equal(G.E[k][2], +w); assert.ok(TRUTH.strictCut([S.split(', '), e], q, G)); assert.ok(best.every((m) => has(m, k))); return true; }
      const [f, w, cyc] = q.claim.match(/and (\w\w) \((\d+)\) is the heaviest edge of the cycle ([A-Z–]+)\./).slice(1), k = edgeAt(G, f), C = cyc.split('–'), on = C.slice(1).map((v, i) => G.E[edgeAt(G, C[i] + v)]); assert.equal(C[0], C.at(-1)); assert.equal(uniq(C).length, C.length - 1); assert.ok(on.includes(G.E[k]) && G.E[k][2] === +w && on.every((e) => e[2] <= +w)); assert.ok(best.every((m) => !has(m, k))); return true; },
    (q, G) => { const best = lightest(G), bad = firstBad(q, G), cutClaim = q.claim.match(/^(\w\w) \(\d+\) is a lightest edge with exactly one end/), top = q.claim.match(/and (\w\w) \((\d+)\) is the heaviest edge of this graph/);
      if (cutClaim) { const k = edgeAt(G, cutClaim[1]); assert.equal(best.every((m) => has(m, k)), bad < 0, 'claim and verdict disagree'); } else { const k = edgeAt(G, top[1]); assert.ok(G.E.every((e, i) => i === k || e[2] < G.E[k][2])); assert.equal(best.every((m) => !has(m, k)), bad < 0, 'claim and verdict disagree'); } return bad; },
    ticked,
  ],
  'mst-structure': [
    (q) => { if (/already sorted|from 0 to 255/.test(q.ask)) return 'Kruskal with union-find'; if (/drawn without crossings/.test(q.ask)) { const [n, m] = grab(q, /with ([\d,]+) towns and ([\d,]+) roads/).map((x) => +x.replace(/,/g, '')); assert.ok(m >= n - 1 && m <= 3 * n - 6, 'no such map'); return 'Borůvka'; } if (/points lie in the plane/.test(q.ask)) { const [n, m] = grab(q, /^([\d,]+) points.* all ([\d,]+) distances/).map((x) => +x.replace(/,/g, '')); assert.equal(2 * m, n * n - n); return 'Prim, scanning an array for the smallest key'; } if (/one power station/.test(q.ask)) { const [n, m] = grab(q, /to ([\d,]+) villages, along ([\d,]+) possible/).map((x) => +x.replace(/,/g, '')); assert.ok(m * Math.log2(n) < n * n / 3); return 'Prim with a binary heap'; } if (/machines/.test(q.ask)) return 'Borůvka'; if (/only once you have reached it/.test(q.ask)) return 'Prim with a binary heap'; if (/switched off one at a time/.test(q.ask)) return 'Reverse-delete'; const [n, m] = grab(q, /has ([\d,]+) vertices and ([\d,]+) edges/).map((x) => +x.replace(/,/g, '')); assert.ok(n * n < m * Math.log2(n), 'the array is not the fastest here'); return 'Prim, scanning an array for the smallest key'; },
    (q, G) => { const [x, y] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]); return [...G.E].map((e) => e[2]).sort((a, b) => a - b).find((t) => floyd(G.n, G.arcs.filter((e) => e[2] <= t))[x][y] < INF); },
    (q, G) => { const [e, w] = grab(q, /Edge (\w\w) has weight (\d+)/), k = edgeAt(G, e), trees = spanning(G), inSome = (x) => lightest(G, trees, (i) => (i === k ? x : G.E[i][2])).some((m) => has(m, k)); assert.equal(G.E[k][2], +w); assert.ok(lightest(G, trees).every((m) => has(m, k))); let x = +w; while (inSome(x + 1)) { x++; assert.ok(x < 99); } return x; },
    (q, G) => { let best = 0; for (let code = 0; code < 3 ** G.n; code++) { const g = upTo(G.n).map((i) => Math.floor(code / 3 ** i) % 3); if (uniq(g).length < 3) continue; best = Math.max(best, Math.min(...G.E.filter(([a, b]) => g[a] !== g[b]).map((e) => e[2]))); } return best; },
    (q, G) => { const best = lightest(G); assert.ok(best.length > 1); return [upTo(G.E.length).filter((k) => best.every((m) => has(m, k))).length, upTo(G.E.length).filter((k) => best.every((m) => !has(m, k))).length]; },
    (q, G) => lightest(G).length,
  ],
  'scc-proofs': [
    (q, G) => { const { f } = dfs(G), R = closure(G), last = upTo(G.n).sort((a, b) => f[b] - f[a])[0]; return [1 + R[last].filter((x, v) => x && v !== last).length, uniq(sccOf(G).map(String)).length]; },
    (q, G) => { const [u, v] = grab({ ask: q.claim }, /edge (\w)→(\w)/).map((x) => G.at[x]), [A, B] = [...q.claim.matchAll(/\{([^}]*)\}/g)].map((m) => letters(G, m[1])), C = sccOf(G); assert.ok(G.out[u].some(([w]) => w === v)); assert.deepEqual(C[u], A); assert.deepEqual(C[v], B); assert.notDeepEqual(A, B); for (let k = 0; k < 40; k++) { const f = dfsShuffled(G); assert.ok(Math.max(...A.map((x) => f[x])) > Math.max(...B.map((x) => f[x]))); } return true; },
    (q, G) => { const { f } = dfs(G), o = upTo(G.n).sort((a, b) => f[a] - f[b]), [, which, x] = q.claim.match(/The (first|last) vertex to finish, (\w),/); assert.equal(G.V[which === 'first' ? o[0] : o.at(-1)], x); const C = sccOf(G)[G.at[x]], leaves = G.E.some(([a, b]) => C.includes(a) && !C.includes(b)), enters = G.E.some(([a, b]) => !C.includes(a) && C.includes(b)); if (which === 'last') assert.ok(!enters, 'the claim about the last vertex is false'); else assert.ok(leaves, 'the first vertex is in a sink after all'); return firstBad(q, G); },
    ticked,
  ],
  condensing: [
    (q) => { const f = {}; [...q.ask.matchAll(/(\d+)→(\d+)/g)].forEach((m) => { f[m[1]] = m[2]; }); const V = Object.keys(f), back = (v) => { let u = f[v]; for (let k = 0; k < V.length && u !== v; k++) u = f[u]; return u === v; }, on = V.filter(back), cycles = uniq(on.map((v) => { const c = [v]; while (f[c.at(-1)] !== v) c.push(f[c.at(-1)]); return c.sort().join(); })).length; assert.equal(V.length, +grab(q, /1 to (\d+)/)[0]); return [V.length - on.length + cycles, cycles]; },
    (q, G) => { const seen = new Set(), todo = upTo(G.n).map((v) => [v, 1 << v]); let best = 0; for (const [v, m] of todo) { if (seen.has(`${v},${m}`)) continue; seen.add(`${v},${m}`); best = Math.max(best, pop(m)); for (const [w] of G.out[v]) todo.push([w, m | (1 << w)]); } return best; },
    (q, G) => { const strong = (E) => closure({ n: G.n, arcs: E }).every((row) => row.every(Boolean)); return upTo(G.n).flatMap((a) => upTo(G.n).filter((b) => b !== a && !G.out[a].some(([w]) => w === b)).map((b) => [a, b, 1])).filter((e) => strong([...G.arcs, e])).length; },
    (q, G) => { const w = {}; [...grab(q, /prize: (.*?)\. You/)[0].matchAll(/(\w) (−?)(\d+)/g)].forEach(([, v, m, x]) => { w[G.at[v]] = m ? -x : +x; }); const ok = new Set(upTo(G.n).map((v) => `${v},${1 << v}`)); for (let grew = true; grew;) { grew = false; for (const s of [...ok]) { const [v, m] = s.split(',').map(Number); for (const [x] of G.out[v]) { const t = `${x},${m | (1 << x)}`; if (!ok.has(t)) { ok.add(t); grew = true; } } } } return Math.max(...[...ok].map((s) => upTo(G.n).reduce((a, v) => a + (has(+s.split(',')[1], v) ? w[v] : 0), 0))); }, // every pair of place and visited set
  ],
  'two-sat-proofs': [
    (q) => { const [F, rest] = q.ask.split('\n'), { cl, holds } = twoSat(F), V = [...'abcd'], comps = [...rest.matchAll(/\{([^}]*)\}/g)].map((m) => m[1].split(', ')), L = V.flatMap((v) => [v, `¬${v}`]), rank = (l) => comps.findIndex((c) => c.includes(l)), arcs = cl.flatMap(([a, b]) => [[L.indexOf(no(a)), L.indexOf(b)], [L.indexOf(no(b)), L.indexOf(a)]]), R = closure({ n: L.length, arcs });
      assert.deepEqual(comps.flat().sort(), [...L].sort()); L.forEach((a, i) => L.forEach((b, j) => { if (i !== j) assert.equal(rank(a) === rank(b), R[i][j] && R[j][i], 'not the components'); })); arcs.forEach(([i, j]) => assert.ok(rank(L[i]) <= rank(L[j]), 'not a topological order'));
      const val = Object.fromEntries(V.map((v) => [v, rank(v) > rank(`¬${v}`)])); assert.ok(holds(val), 'the rule does not satisfy the formula'); return V.map((v) => (val[v] ? 'T' : 'F')).join(''); },
    (q) => { const { V, models } = twoSat(q.ask.split('\n')[0]); assert.ok(models.length > 0); return V.filter((v) => models.every((m) => m[v] === models[0][v])).length; },
    (q, G) => { const { models } = twoSat(q.claim); if (q.bad < 0) assert.equal(models.length, 0, 'a sound proof of a false claim'); return firstBad(q, G); },
    ticked,
  ],
  'euler-proofs': [
    (q, G) => { const m = G.E.length, full = (1 << m) - 1, memo = new Map(), best = (mask, v) => { if (mask === full) return 0; const k = mask * 16 + v; if (memo.has(k)) return memo.get(k); let b = INF; G.E.forEach(([x, y], i) => { if (has(mask, i)) return; if (x === v || y === v) b = Math.min(b, best(mask | (1 << i), x === v ? y : x)); }); if (b === INF) G.E.forEach(([x, y], i) => { if (!has(mask, i)) b = Math.min(b, 1 + best(mask | (1 << i), y), 1 + best(mask | (1 << i), x)); }); memo.set(k, b); return b; }; return 1 + Math.min(...upTo(G.n).map((v) => (G.out[v].length ? best(0, v) : INF))); },
    (q) => { const [L, k] = grab(q, /string of (\d+) DNA letters has these (\d+) substrings/).map(Number), mers = q.ask.split('order: ')[1].split('. How')[0].split(', '), left = new Map(); assert.equal(mers.length, k); assert.equal(k, L - 2); mers.forEach((m) => left.set(m, (left.get(m) ?? 0) + 1)); let count = 0;
      const go = (s) => { if (s.length === L) { count++; return; } for (const c of 'ACGT') { const m = s.slice(-2) + c; if (left.get(m)) { left.set(m, left.get(m) - 1); go(s + c); left.set(m, left.get(m) + 1); } } }; for (const m of uniq(mers)) { left.set(m, left.get(m) - 1); go(m); left.set(m, left.get(m) + 1); } return count; },
    (q, G) => { const [s, X, Y] = grab({ ask: q.claim }, /starts at (\w) .* end at \w, (\w) or (\w)\./).map((v) => G.at[v]), odd = upTo(G.n).filter((v) => G.out[v].length % 2); assert.deepEqual(odd, [X, Y].sort((a, b) => a - b)); assert.ok(!odd.includes(s)); for (let k = 0; k < 60; k++) { const used = new Set(); let u = s; for (;;) { const e = mixed(upTo(G.E.length)).find((i) => !used.has(i) && (G.E[i][0] === u || G.E[i][1] === u)); if (e === undefined) break; used.add(e); u = G.E[e][0] === u ? G.E[e][1] : G.E[e][0]; } assert.ok([s, X, Y].includes(u)); } return true; },
    (q, G) => { const odd = upTo(G.n).filter((v) => G.out[v].length % 2); assert.equal(odd.length, /even degree/.test(q.claim) ? 0 : 2); assert.ok(connected(G)); return firstBad(q, G); },
    (q, G) => { assert.ok(upTo(G.n).every((v) => G.out[v].length === G.E.filter((e) => e[1] === v).length)); const used = Array(G.E.length).fill(false); let count = 0; const go = (u, k) => { if (k === G.E.length) { if (u === G.E[0][0]) count++; return; } G.E.forEach(([a, b], i) => { if (!used[i] && a === u) { used[i] = true; go(b, k + 1); used[i] = false; } }); }; used[0] = true; go(G.E[0][1], 1); return count; },
  ],
  'topo-proofs': [
    (q, G) => stuck(G).map((v) => G.V[v]).join(' '),
    (q, G) => { const o = q.claim.match(/^([A-J, ]+) is a topological/)[1].split(', ').map((v) => G.at[v]), [x, y] = q.lines[0].match(/(\w) comes immediately after (\w)/).slice(1).map((v) => G.at[v]).reverse(), ok = (p) => G.E.every(([a, b]) => p.indexOf(a) < p.indexOf(b)), i = o.indexOf(x); assert.equal(o[i + 1], y); assert.ok(ok(o)); const s = [...o]; [s[i], s[i + 1]] = [s[i + 1], s[i]]; return ok(s); },
    (q, G) => { if (/discovers the vertices/.test(q.claim)) { const { d } = dfs(G); assert.equal(q.claim.match(/order ([A-J, ]+)\./)[1], upTo(G.n).sort((a, b) => d[a] - d[b]).map((v) => G.V[v]).join(', ')); } return firstBad(q, G); },
    ticked,
  ],
  'dag-paths': [
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]); let best = INF; const go = (u, w) => { if (u === t) { best = Math.min(best, w); return; } for (const [v, x] of G.out[u]) go(v, w + x); }; go(s, 0); return best; },
    (q, G) => G.n - Math.max(...upTo(1 << G.E.length).filter((s) => { const o = Array(G.n).fill(0), i = Array(G.n).fill(0); G.E.forEach(([a, b], k) => { if (has(s, k)) { o[a]++; i[b]++; } }); return o.every((x) => x < 2) && i.every((x) => x < 2); }).map(pop)),
  ],
  representation: [
    (q) => { const [n, m] = ints(q.ask); return [n * n, 2 * m]; },
    (q) => { const [n, o, w] = grab(q, /n = (\d+)\$.*offsets of (\d+) bits.*entries of (\d+) bits/).map(Number); let lo = 0, hi = n * n; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (o * (n + 1) + w * 2 * m < n * n) lo = m; else hi = m; } return lo; },
    ticked,
  ],
};
