// Shared tools for the graph algorithms book: layout, reference algorithms, problem builders.
import { int, pick, shuffle, sample, choices, round, choose, gcd } from '../kit.js';
export { int, pick, shuffle, sample, choices, round, choose, gcd };

export const L = 'ABCDEFGHIJ', INF = Infinity;
export const sum = (a) => a.reduce((x, y) => x + y, 0);
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const uniq = (a) => [...new Set(a)];
export const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export const plural = (n, w, ws = `${w}s`) => `${n} ${n === 1 ? w : ws}`;
export const key = (u, v) => (u < v ? u + v : v + u);
export const signed = (x) => (x < 0 ? `−${-x}` : `${x}`);
export const lines = (parts, n = 5, sep = '; ') => { // folds a long trace into at most n steps
  const per = Math.ceil(parts.length / n); return range(Math.ceil(parts.length / per)).map((i) => `${parts.slice(i * per, (i + 1) * per).join(sep)}.`);
};
export const subsets = (a) => range(2 ** a.length).map((m) => a.filter((_, i) => m >> i & 1));

// ---------- Layout
export const away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const off = (p, a, b) => { const dx = b.x - a.x, dy = b.y - a.y, t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy))); return Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy); };
export const side = (a, b, c) => Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
export const crosses = (a, b, c, d) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);
export const mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
export const tidy = (nodes, edges) => { const at = Object.fromEntries(nodes.map((p) => [p.id, p])); return nodes.every((p, i) => nodes.every((q, j) => j <= i || away(p, q) >= 0.17) && edges.every(([a, b]) => a === p.id || b === p.id || off(p, at[a], at[b]) >= 0.07)); };
export const GAP = { 4: 0.42, 5: 0.36, 6: 0.32, 7: 0.29, 8: 0.265, 9: 0.24, 10: 0.225 };
export function points(r, n) {
  for (;;) { const ps = []; for (let t = 0; t < 400 && ps.length < n; t++) { const p = { x: round(0.06 + 0.88 * r(), 3), y: round(0.06 + 0.88 * r(), 3) }; if (ps.every((q) => away(p, q) >= GAP[n])) ps.push(p); } if (ps.length === n) return ps; }
}
/** A random undirected picture with n nodes and m edges. Connected unless `loose`; edges never cross unless `cross`. */
export function net(r, n, m, { ids = L.slice(0, n).split(''), loose = false, cross = false, bySide = false, not = () => false } = {}) {
  for (;;) {
    let ps = points(r, n); if (bySide) ps = ps.sort((a, b) => a.x - b.x); ps = ps.map((p, i) => ({ id: ids[i], ...p }));
    const cand = []; for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) if (!not(ids[i], ids[j]) && ps.every((p, k) => k === i || k === j || off(p, ps[i], ps[j]) >= 0.085)) cand.push([i, j, away(ps[i], ps[j]) * (0.5 + r())]);
    cand.sort((a, b) => a[2] - b[2]);
    const got = [], comp = range(n), fits = ([i, j]) => { const M = mid(ps[i], ps[j]); return got.every(([a, b]) => { const s = a === i || a === j || b === i || b === j; return (s || cross || !crosses(ps[i], ps[j], ps[a], ps[b])) && (cross || (away(M, mid(ps[a], ps[b])) >= 0.1 && off(M, ps[a], ps[b]) >= 0.055 && off(mid(ps[a], ps[b]), ps[i], ps[j]) >= 0.055)); }); };
    if (!loose) for (const c of cand) if (comp[c[0]] !== comp[c[1]] && fits(c)) { got.push(c); const from = comp[c[0]], to = comp[c[1]]; comp.forEach((x, k) => { if (x === from) comp[k] = to; }); }
    if (!loose && got.length < n - 1) continue;
    for (const c of cand) if (got.length < m && !got.includes(c) && fits(c)) got.push(c);
    if (got.length === m) return graph(ps, got.map(([i, j]) => [ids[i], ids[j]]));
  }
}
export const graph = (nodes, edges, directed = false) => ({ directed, nodes: [...nodes].sort((a, b) => (a.id < b.id ? -1 : 1)), edges: edges.map(([u, v, ...w]) => (directed || u < v ? [u, v, ...w] : [v, u, ...w])).sort((a, b) => (a[0] + a[1] < b[0] + b[1] ? -1 : 1)) });
export const ids = (G) => G.nodes.map((p) => p.id);
/** Distinct weights if there's room, otherwise any. */
export const weigh = (r, G, lo, hi, distinct = false) => { const ws = distinct ? sample(r, range(hi - lo + 1).map((i) => i + lo), G.edges.length) : G.edges.map(() => int(r, lo, hi)); return graph(G.nodes, G.edges.map(([u, v], i) => [u, v, ws[i]]), G.directed); };
export const orient = (G, before) => graph(G.nodes, G.edges.map(([u, v, ...w]) => (before(u, v) ? [u, v, ...w] : [v, u, ...w])), true);
export const digraph = (r, n, m, o) => orient(net(r, n, m, o), () => r() < 0.5);
export const dag = (r, n, m, o) => { const G = net(r, n, m, o), p = shuffle(r, ids(G)); return orient(G, (u, v) => p.indexOf(u) < p.indexOf(v)); };
/** A flow network: S on the left, T on the right, edges mostly going right, every vertex on some S to T route. */
export function flowNet(r, n, m, lo = 1, hi = 9) {
  const names = ['S', ...shuffle(r, L.slice(0, n - 2).split('')), 'T'];
  for (;;) {
    const G = net(r, n, m, { ids: names, bySide: true, not: (a, b) => (a === 'S' && b === 'T') || (a === 'T' && b === 'S') }), x = Object.fromEntries(G.nodes.map((p) => [p.id, p.x]));
    const D = orient(G, (u, v) => u === 'S' || v === 'T' || (v !== 'S' && u !== 'T' && (x[u] < x[v]) === (r() < 0.85)));
    const f = bfs(D, ['S']).d, b = bfs(flip(D), ['T']).d; if (names.every((v) => v in f && v in b) && nb(D).S.length > 1 && nb(flip(D)).T.length > 1) return weigh(r, D, lo, hi);
  }
}
/** A rooted tree drawn top down, children in alphabetical order from left to right. */
export function rooted(r, n, { kids = 3, deep = 5, wide = 5 } = {}) {
  for (;;) {
    const names = shuffle(r, L.slice(0, n).split('')), up = {}, ch = { [names[0]]: [] }, dep = { [names[0]]: 0 };
    names.slice(1).forEach((v, i) => { let p; do p = names[int(r, 0, i)]; while (ch[p].length >= kids); up[v] = p; ch[v] = []; ch[p].push(v); dep[v] = dep[p] + 1; });
    const H = Math.max(...Object.values(dep)), leaves = names.filter((v) => !ch[v].length).length; if (H > deep || H < 2 || leaves > wide || leaves < 2) continue;
    let k = 0; const at = {}, put = (v) => { ch[v].sort(); ch[v].forEach(put); at[v] = { id: v, x: ch[v].length ? round((at[ch[v][0]].x + at[ch[v].at(-1)].x) / 2, 3) : round(0.07 + (0.86 * k++) / (leaves - 1), 3), y: round(0.07 + (0.86 * dep[v]) / H, 3) }; };
    put(names[0]); const nodes = Object.values(at), edges = names.slice(1).map((v) => [up[v], v]); if (!tidy(nodes, edges)) continue;
    const size = {}, sz = (v) => (size[v] = 1 + sum(ch[v].map(sz))); sz(names[0]);
    return { ...graph(nodes, edges), root: names[0], up, ch, dep, size, vs: [...names].sort() };
  }
}

// ---------- Problems
export const show = (G) => (!G ? {} : G.nodes ? { show: { graph: { directed: G.directed, nodes: G.nodes, edges: G.edges } } } : { show: G });
export const num = (ask, answer, steps, G, more = {}) => ({ kind: 'num', ask, answer: more.near ? round(answer, 5) : answer, steps, ...show(G), ...more });
export const nums = (ask, fields, steps, G, more = {}) => ({ kind: 'nums', ask, fields: fields.map(([label, answer, near]) => ({ label, answer: near ? round(answer, 5) : answer, ...(near ? { near } : {}) })), steps, ...show(G), ...more });
export const text = (ask, answer, hint, steps, G, more = {}) => (hint.includes(answer) ? null : { kind: 'text', ask, answer, hint, steps, ...show(G), ...more }); // never let the hint be the answer
export const ORDER = 'letters in order, like C A B';
export const spell = (a) => a.join(' ');

// ---------- Algorithms the problems are built from
export const nb = (G) => { const a = Object.fromEntries(ids(G).map((v) => [v, []])); for (const [u, v, w = 1] of G.edges) { a[u].push([v, w]); if (!G.directed) a[v].push([u, w]); } for (const v in a) a[v].sort((x, y) => (x[0] < y[0] ? -1 : 1)); return a; };
export const flip = (G) => graph(G.nodes, G.edges.map(([u, v, ...w]) => [v, u, ...w]), true);
export const without = (G, gone) => graph(G.nodes.filter((p) => !gone.includes(p.id)), G.edges.filter(([u, v]) => !gone.includes(u) && !gone.includes(v)), G.directed);
export const cut = (G, e) => graph(G.nodes, G.edges.filter((x) => key(x[0], x[1]) !== key(e[0], e[1])), G.directed);
export function bfs(G, from) { const a = nb(G), d = {}, up = {}, order = [...from]; from.forEach((s) => { d[s] = 0; }); for (const u of order) for (const [v] of a[u]) if (!(v in d)) { d[v] = d[u] + 1; up[v] = u; order.push(v); } return { d, up, order }; }
export const levels = (d) => range(Math.max(...Object.values(d)) + 1).map((k) => Object.keys(d).filter((v) => d[v] === k).sort());
export const comps = (G) => { const U = { ...G, directed: false }, seen = new Set(), out = []; for (const v of ids(G)) if (!seen.has(v)) { const c = bfs(U, [v]).order.sort(); c.forEach((x) => seen.add(x)); out.push(c); } return out; };
export function dijkstra(G, s, { h = () => 0, stop } = {}) { const a = nb(G), d = { [s]: 0 }, up = {}, order = [], snaps = []; for (;;) { const u = Object.keys(d).filter((v) => !order.includes(v)).sort((x, y) => d[x] + h(x) - d[y] - h(y) || (x < y ? -1 : 1))[0]; if (!u) break; order.push(u); if (u === stop) break; for (const [v, w] of a[u]) if (!order.includes(v) && !(d[v] <= d[u] + w)) { d[v] = d[u] + w; up[v] = u; } snaps.push({ ...d }); } return { d, up, order, snaps }; }
export function allPairs(G, doors = ids(G)) { const V = ids(G), D = Object.fromEntries(V.map((u) => [u, Object.fromEntries(V.map((v) => [v, u === v ? 0 : INF]))])); for (const [u, v, w = 1] of G.edges) { D[u][v] = Math.min(D[u][v], w); if (!G.directed) D[v][u] = Math.min(D[v][u], w); } for (const k of doors) for (const i of V) for (const j of V) D[i][j] = Math.min(D[i][j], D[i][k] + D[k][j]); return D; }
export const route = (up, v) => { const p = [v]; while (up[p[0]]) p.unshift(up[p[0]]); return p; };
export const arrow = (p) => p.join('→');
export function dfs(G) { const a = nb(G), d = {}, f = {}, up = {}, roots = []; let t = 0; const go = (u) => { d[u] = ++t; for (const [v] of a[u]) if (!(v in d)) { up[v] = u; go(v); } f[u] = ++t; }; for (const v of ids(G)) if (!(v in d)) { roots.push(v); go(v); } const type = ([u, v]) => (up[v] === u ? 'tree' : d[v] <= d[u] && f[u] <= f[v] ? 'back' : d[u] < d[v] ? 'forward' : 'cross'); return { d, f, up, roots, type }; }
export function sccs(G) { const V = ids(G), R = Object.fromEntries(V.map((v) => [v, bfs(G, [v]).d])), out = []; for (const v of V) if (!out.some((c) => c.includes(v))) out.push(V.filter((u) => u in R[v] && v in R[u])); return out; }
export function mst(G) { const c = {}; ids(G).forEach((v) => { c[v] = v; }); const tree = [], trace = []; for (const e of [...G.edges].sort((x, y) => x[2] - y[2])) { if (c[e[0]] === c[e[1]]) { trace.push(`skip ${e[0]}${e[1]} (${e[2]})`); continue; } const k = c[e[0]]; for (const v in c) if (c[v] === k) c[v] = c[e[1]]; tree.push(e); trace.push(`take ${e[0]}${e[1]} (${e[2]})`); } return { tree, w: sum(tree.map((e) => e[2])), trace }; }
export const treePath = (G, edges, u, v) => { const T = graph(G.nodes, edges); return route(bfs(T, [u]).up, v); };
export const between = (edges, p) => p.slice(1).map((v, i) => edges.find((e) => key(e[0], e[1]) === key(p[i], v)));
/** Max flow by shortest augmenting paths, neighbours scanned alphabetically. edges are [u, v, cap]. */
export function flow(edges, s = 'S', t = 'T') {
  const c = {}, V = uniq(edges.flatMap((e) => [e[0], e[1]])).sort(); V.forEach((u) => { c[u] = {}; V.forEach((v) => { c[u][v] = 0; }); }); edges.forEach(([u, v, w]) => { c[u][v] += w; }); let value = 0; const rounds = [];
  for (;;) { const up = {}, q = [s]; for (const u of q) for (const v of V) if (c[u][v] > 0 && v !== s && !(v in up)) { up[v] = u; q.push(v); } if (!(t in up)) return { value, rounds, c, reach: q.sort() }; const p = route(up, t), k = Math.min(...p.slice(1).map((v, i) => c[p[i]][v])); p.slice(1).forEach((v, i) => { c[p[i]][v] -= k; c[v][p[i]] += k; }); value += k; rounds.push([p, k]); }
}
export const cutEdges = (G, S) => G.edges.filter(([u, v]) => S.includes(u) && !S.includes(v) || (!G.directed && S.includes(v) && !S.includes(u)));
export const wt = (es) => sum(es.map((e) => e[2] ?? 1));
/** Largest matching, as edges, by trying each vertex in turn. */
export function match(vs, edges) { const has = new Set(edges.map((e) => key(e[0], e[1]))), go = (rest) => { if (rest.length < 2) return []; const [v, ...more] = rest; let best = go(more); if (best.length >= Math.floor(rest.length / 2)) return best; for (const u of more) if (has.has(key(u, v))) { const m = [v + u, ...go(more.filter((x) => x !== u))]; if (m.length > best.length) best = m; } return best; }; return go(vs); }
export const indep = (G, S) => G.edges.every(([u, v]) => !(S.includes(u) && S.includes(v)));
export const linked = (G) => { const s = new Set(G.edges.map(([u, v]) => key(u, v))); return (u, v) => s.has(key(u, v)); };
export const clique = (adj, S) => S.every((u, i) => S.every((v, j) => j <= i || adj(u, v)));
export function solve(A, b) { const n = b.length, M = A.map((row, i) => [...row, b[i]]); for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; [M[i], M[p]] = [M[p], M[i]]; for (let j = 0; j < n; j++) if (j !== i) { const k = M[j][i] / M[i][i]; for (let c = i; c <= n; c++) M[j][c] -= k * M[i][c]; } } return M.map((row, i) => row[n] / row[i]); }
export function det(A) { const M = A.map((x) => [...x]), n = M.length; let d = 1; for (let i = 0; i < n; i++) { let p = i; for (let j = i; j < n; j++) if (Math.abs(M[j][i]) > Math.abs(M[p][i])) p = j; if (Math.abs(M[p][i]) < 1e-9) return 0; if (p !== i) { [M[i], M[p]] = [M[p], M[i]]; d = -d; } d *= M[i][i]; for (let j = i + 1; j < n; j++) { const k = M[j][i] / M[i][i]; for (let c = i; c < n; c++) M[j][c] -= k * M[i][c]; } } return d; }
export const laplacian = (G) => { const V = ids(G), M = V.map(() => V.map(() => 0)); for (const [u, v, w = 1] of G.edges) { const i = V.indexOf(u), j = V.indexOf(v); M[i][i] += w; M[j][j] += w; M[i][j] -= w; M[j][i] -= w; } return M; };
export const trees = (G) => Math.round(det(laplacian(G).slice(1).map((x) => x.slice(1))));
/** Values fixed at the pins, the average of the neighbours everywhere else. */
export function harmonic(G, pins) { const V = ids(G), M = laplacian(G), A = [], b = []; V.forEach((v, i) => { if (v in pins) { A.push(V.map((_, j) => +(i === j))); b.push(pins[v]); } else { A.push(M[i]); b.push(0); } }); const x = solve(A, b); return Object.fromEntries(V.map((v, i) => [v, x[i]])); }
export const resist = (G, s, t) => { const V = ids(G), M = laplacian(G), i = V.indexOf(t), x = solve(M.map((row, k) => (k === i ? V.map((_, j) => +(j === i)) : row)), V.map((v) => +(v === s))); return { R: x[V.indexOf(s)], x: Object.fromEntries(V.map((v, k) => [v, x[k]])) }; };
export const hitting = (G, t) => { const V = ids(G), a = nb(G), x = solve(V.map((v) => V.map((u) => (v === t ? +(u === v) : +(u === v) - (a[v].some((e) => e[0] === u) ? 1 / a[v].length : 0)))), V.map((v) => +(v !== t))); return Object.fromEntries(V.map((v, k) => [v, x[k]])); };
export const deg = (G) => Object.fromEntries(Object.entries(nb(G)).map(([v, a]) => [v, a.length]));
export const say = (o, f = (x) => x) => Object.entries(o).map(([v, x]) => `${v} ${f(x)}`).join(', ');
export const vs = (n, d) => `$\\frac{${n}}{${d}}$`;
export const two = (x) => x.toFixed(2), three = (x) => x.toFixed(3);
export const chapter = (n, title, ...skills) => ({ n, title, skills: skills.map(([id, name, ...rungs]) => ({ id, name, rungs })) });

// ---------- Helpers for chapters 4 to 14
export const flowNetDag = (r, n, m) => { for (;;) { const G = flowNet(r, n, m, 1, 9); if (sccs(G).length === n) return G; } };
export const lit = ([v, s], neg = false) => `${s !== neg ? '' : '¬'}${v}`;
export const clauses = (r, V, k) => { for (;;) { const c = range(k).map(() => sample(r, V, 2).sort().map((v) => [v, r() < 0.5])); if (uniq(c.map((x) => x.map((y) => y[0]).join(''))).length === k) return c; } };
export const formula = (cl) => cl.map((c) => `(${c.map((x) => lit(x)).join(' ∨ ')})`).join(' ∧ ');
export const par = (x) => (x < 0 ? `(−${-x})` : `${x}`);
/** A lightest path, negative edges allowed, with fewest edges among the lightest. */
export function bellPath(G, s, t) { const best = { [s]: [0, [s]] }; for (let i = 0; i < G.nodes.length; i++) for (const [u, v, w] of G.edges) if (best[u] && !best[u][1].includes(v) && !(best[v] && best[v][0] <= best[u][0] + w)) best[v] = [best[u][0] + w, [...best[u][1], v]]; return best[t][1]; }
export function signedNet(r, n, m) { const G0 = digraph(r, n, m), G = graph(G0.nodes, G0.edges.map(([u, v]) => [u, v, r() < 0.45 ? -int(r, 1, 6) : int(r, 1, 9)]), true), D = allPairs(G); return ids(G).some((v) => D[v][v] < 0) ? null : G; }
export const johnson = (G) => { const D = allPairs(G); return Object.fromEntries(ids(G).map((v) => [v, Math.min(...ids(G).map((u) => D[u][v]))])); };
export function contract(G, x) {
  const rest = without(G, [x]), D = allPairs(rest), a = nb(G)[x], add = [], log = [];
  a.forEach(([u, p], i) => a.slice(i + 1).forEach(([v, q]) => { if (D[u][v] <= p + q) log.push(`${u}${v}: ${p + q}, but ${D[u][v]} without ${x}, no`); else { add.push([u, v, p + q]); log.push(`${u}${v}: ${p + q}, ${D[u][v] === INF ? 'no other route' : `best other is ${D[u][v]}`}, add`); } }));
  return { add, log, H: graph(rest.nodes, [...rest.edges.filter((e) => !add.some((f) => key(e[0], e[1]) === key(f[0], f[1]))), ...add]) };
}
export const bridges = (G) => G.edges.filter((e) => comps(cut(G, e)).length > comps(G).length);
export function lows(G, s) { const a = nb(G), d = {}, low = {}, up = {}; let t = 0; const go = (u) => { d[u] = low[u] = ++t; for (const [v] of a[u]) if (!d[v]) { up[v] = u; go(v); low[u] = Math.min(low[u], low[v]); } else if (v !== up[u]) low[u] = Math.min(low[u], d[v]); }; go(s); return { d: Object.fromEntries(Object.entries(d).sort((x, y) => x[1] - y[1])), low, up }; }
/** Blocks: split at a cut vertex until none is left. */
export function blocks(G) { const c = ids(G).find((v) => comps(without(G, [v])).length > 1); return c ? comps(without(G, [c])).flatMap((k) => blocks(without(G, ids(G).filter((v) => v !== c && !k.includes(v))))) : [ids(G)]; }
export const minCut = (G) => { const V = ids(G); return subsets(V.slice(1)).filter((S) => S.length).map((S) => ({ S: S.length > V.length / 2 ? V.filter((v) => !S.includes(v)) : S, w: wt(cutEdges(G, S)) })).sort((a, b) => a.w - b.w || a.S.length - b.S.length)[0]; };
/** Exact chance that random contraction ends with S on one side. */
export function survive(G, S) { const go = (part) => { const live = G.edges.filter(([u, v]) => part[u] !== part[v]), k = uniq(Object.values(part)).length; if (k === 2) return 1; return sum(live.map(([u, v]) => (S.includes(u) !== S.includes(v) ? 0 : go(Object.fromEntries(Object.entries(part).map(([x, p]) => [x, p === part[u] ? part[v] : p])))))) / live.length; }; return go(Object.fromEntries(ids(G).map((v) => [v, v]))); }
export const residual = (c, rev) => { const V = Object.keys(c); return graph(V.map((id) => ({ id })), V.flatMap((u) => V.filter((v) => c[u][v] > 0).map((v) => (rev ? [v, u] : [u, v]))), true); };
export const paths = (c, V, s = 'S', t = 'T') => { const out = [], go = (p) => { const u = p.at(-1); if (u === t) return out.push(p); for (const v of V) if (c[u][v] > 0 && !p.includes(v)) go([...p, v]); }; go([s]); return out; };
export function preflow(G) { const V = ids(G), P = { V, c: {}, h: {}, e: {}, queue: [], log: [] }; V.forEach((u) => { P.c[u] = {}; P.h[u] = 0; P.e[u] = 0; V.forEach((v) => { P.c[u][v] = 0; }); }); G.edges.forEach(([u, v, w]) => { P.c[u][v] = w; }); P.h.S = V.length; for (const v of V) if (P.c.S[v]) { P.e[v] = P.c.S[v]; P.c[v].S = P.c.S[v]; P.c.S[v] = 0; P.queue.push(v); } return P; }
export function discharge(P, u) { while (P.e[u] > 0) { const v = P.V.find((x) => P.c[u][x] > 0 && P.h[u] === P.h[x] + 1); if (!v) { P.h[u] = 1 + Math.min(...P.V.filter((x) => P.c[u][x] > 0).map((x) => P.h[x])); P.log.push(`relabel ${u} to ${P.h[u]}`); continue; } const k = Math.min(P.e[u], P.c[u][v]); P.c[u][v] -= k; P.c[v][u] += k; P.e[u] -= k; if (!P.e[v] && v !== 'S' && v !== 'T' && !P.queue.includes(v)) P.queue.push(v); P.e[v] += k; P.log.push(`push ${k} to ${v}`); } }
/** Successive shortest paths on arcs [u, v, cap, cost]: rounds are [path, cost per unit, units]. */
export function ssp(A, want = INF) {
  const f = A.map(() => 0), rounds = []; let value = 0, cost = 0, pi = {};
  while (value < want) {
    const best = { S: [0, ['S'], []] }, V = uniq(A.flatMap((e) => [e[0], e[1]])); for (let i = 0; i < V.length; i++) A.forEach(([u, v, c, w], j) => { for (const [x, y, ok, z, s] of [[u, v, f[j] < c, w, 1], [v, u, f[j] > 0, -w, -1]]) if (ok && best[x] && !(best[y] && best[y][0] <= best[x][0] + z)) best[y] = [best[x][0] + z, [...best[x][1], y], [...best[x][2], [j, s]]]; });
    if (!best.T) break; pi = Object.fromEntries(Object.entries(best).map(([v, x]) => [v, x[0]]).sort()); const [w, p, steps] = best.T, k = Math.min(want - value, ...steps.map(([j, s]) => (s > 0 ? A[j][2] - f[j] : f[j]))); steps.forEach(([j, s]) => { f[j] += s * k; }); value += k; cost += k * w; rounds.push([p, w, k]);
  }
  return { value, cost, rounds, f, pi };
}
export function negCycle(A, f) { const arcs = A.flatMap(([u, v, c, w], i) => [...(f[i] < c ? [[u, v, w]] : []), ...(f[i] > 0 ? [[v, u, -w]] : [])]); let best = null; const go = (p, w) => { for (const [u, v, z] of arcs) if (u === p.at(-1)) { if (v === p[0] && p.length > 2 && w + z < (best?.w ?? 0)) best = { p: [...p, v], w: w + z }; if (v > p[0] && !p.includes(v)) go([...p, v], w + z); } }; uniq(arcs.map((a) => a[0])).forEach((s) => go([s], 0)); return best; }

// ---------- Helpers for chapters 15 to 28
/** Two columns: letters on the left, numbers on the right. */
export function columns(r, a, b, lo, hi) { const A = L.slice(0, a).split(''), B = range(b).map((i) => `${i + 1}`), y = (i, n) => round(0.08 + (0.84 * i) / (n - 1), 3); for (;;) { const E = A.flatMap((u) => sample(r, B, int(r, lo, hi)).map((v) => [u, v])); if (B.every((v) => E.some((e) => e[1] === v))) return { ...graph([...A.map((id, i) => ({ id, x: 0.12, y: y(i, a) })), ...B.map((id, i) => ({ id, x: 0.88, y: y(i, b) }))], E.map(([u, v]) => [v, u])), A, B, opts: Object.fromEntries(A.map((u) => [u, E.filter((e) => e[0] === u).map((e) => e[1]).sort()])) }; } }
export const perms = (a) => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
export const P4 = perms([0, 1, 2, 3]);
export const assign = (C) => P4.map((p) => ({ p, w: sum(p.map((j, i) => C[i][j])) })).sort((a, b) => a.w - b.w)[0];
export const cells = (C, p) => p.map((j, i) => C[i][j]).join(' + ');
/** Largest matching size after deleting each vertex: which vertices can be left out? */
export const spare = (G) => { const n = match(ids(G), G.edges).length; return ids(G).filter((v) => { const H = without(G, [v]); return match(ids(H), H.edges).length === n; }); };
/** Alternating search from a free vertex until two even vertices are joined. */
export function blossom(G, mate, root) {
  const a = nb(G), up = {}, even = new Set([root]), q = [root], tree = [];
  const walk = (v) => { const p = [v]; while (p.at(-1) !== root) p.push(up[p.at(-1)]); return p; };
  for (const u of q) for (const [v] of a[u]) { if (v === mate[u] || v === up[u]) continue; if (even.has(v)) { const p = walk(u), s = walk(v), base = p.find((x) => s.includes(x)); return { base, on: uniq([...p.slice(0, p.indexOf(base) + 1), ...s.slice(0, s.indexOf(base) + 1)]), edge: [u, v], tree }; } if (v in up) continue; if (!mate[v]) return null; up[v] = u; up[mate[v]] = v; even.add(mate[v]); q.push(mate[v]); tree.push(`${u}–${v}=${mate[v]}`); } return null;
}
export const rootPath = (T, v) => route(T.up, v);
export const lca = (T, u, v) => { const p = rootPath(T, u), q = rootPath(T, v); return p.filter((x) => q.includes(x)).at(-1); };
export const under = (T, v) => [v, ...T.ch[v].flatMap((c) => under(T, c))];
export const heavy = (T, v) => [...T.ch[v]].sort((a, b) => T.size[b] - T.size[a] || (a < b ? -1 : 1))[0];
export function hld(T) { const top = {}, pos = {}; let t = 0; const go = (v, h) => { top[v] = h; pos[v] = t++; const k = heavy(T, v); if (k) go(k, h); for (const c of T.ch[v]) if (c !== k) go(c, c); }; go(T.root, T.root); return { top, pos }; }
/** The same tree hung from another vertex. */
export function rehang(T, root) { const a = nb(T), up = {}, dep = { [root]: 0 }, order = [root]; for (const u of order) for (const [v] of a[u]) if (!(v in dep)) { dep[v] = dep[u] + 1; up[v] = u; order.push(v); } const ch = Object.fromEntries(order.map((v) => [v, order.filter((c) => up[c] === v).sort()])), size = {}; [...order].reverse().forEach((v) => { size[v] = 1 + sum(ch[v].map((c) => size[c])); }); return { ...T, root, up, dep, ch, size }; }
export const branches = (G, v) => comps(without(G, [v]));
export const centroidOf = (G) => ids(G).find((v) => branches(G, v).every((c) => 2 * c.length <= G.nodes.length));
export const keep = (G, S) => without(G, ids(G).filter((v) => !S.includes(v)));
export const tourOf = (T, v = T.root) => T.ch[v].flatMap((c) => [v, ...tourOf(T, c)]).concat(v);
/** Eliminate vertices in order, joining the later neighbours of each. */
export function eliminate(G, order) { const E = new Set(G.edges.map((e) => key(e[0], e[1]))), log = [], fill = []; let width = 0; order.forEach((v, i) => { const N = order.slice(i + 1).filter((u) => E.has(key(u, v))).sort(), f = []; N.forEach((a, x) => N.slice(x + 1).forEach((b) => { if (!E.has(key(a, b))) { E.add(key(a, b)); f.push(key(a, b)); } })); width = Math.max(width, N.length); fill.push(...f); log.push(`${v}: ${N.length ? N.join(' ') : 'none left'}${f.length ? `, fill ${f.join(' ')}` : ''}`); }); return { width, fill, log }; }
/** Faces of the drawing, traced from the coordinates. */
export function faces(G) { const at = Object.fromEntries(G.nodes.map((p) => [p.id, p])), a = nb(G), turn = Object.fromEntries(ids(G).map((v) => [v, a[v].map((e) => e[0]).sort((x, y) => Math.atan2(at[x].y - at[v].y, at[x].x - at[v].x) - Math.atan2(at[y].y - at[v].y, at[y].x - at[v].x))])), seen = new Set(), out = []; for (const [p, q] of G.edges.flatMap(([u, v]) => [[u, v], [v, u]])) { if (seen.has(p + q)) continue; const w = []; let u = p, v = q, area = 0; while (!seen.has(u + v)) { seen.add(u + v); w.push(u); area += at[u].x * at[v].y - at[v].x * at[u].y; const t = turn[v], n = t[(t.indexOf(u) + t.length - 1) % t.length]; [u, v] = [v, n]; } out.push({ w, area }); } const outer = out.reduce((x, y) => (Math.abs(y.area) > Math.abs(x.area) ? y : x)); return { all: out, outer }; }
export const joinEnds = (E, a, b) => uniq(E.map(([u, v]) => [u === b ? a : u, v === b ? a : v]).filter(([u, v]) => u !== v).map(([u, v]) => key(u, v))).map((s) => s.split(''));
/** Wagner: planar unless some contraction contains K5 or K3,3. For at most 7 vertices. */
export function planar(V, E, memo = new Map()) {
  const at = Object.fromEntries(V.map((v, i) => [v, i])), join = V.map(() => 0); for (const [u, v] of E) { join[at[u]] |= 1 << at[v]; join[at[v]] |= 1 << at[u]; }
  return flat(join, memo);
}
const ones = (x) => { let n = 0; for (; x; x &= x - 1) n++; return n; };
/** The same on neighbour sets, one bit for each vertex. */
function flat(join, memo) {
  const n = join.length, m = join.reduce((a, x) => a + ones(x), 0) / 2; if (n < 5 || m < 9) return true; if (m > 3 * n - 6) return false; const id = join.join(); if (memo.has(id)) return memo.get(id);
  // Five vertices all joined to each other, or three vertices with three common neighbours.
  const clique = (k, all) => { if (!k) return true; for (let x = all; x; x &= x - 1) { const v = 31 - Math.clz32(x & -x); if (clique(k - 1, x & (x - 1) & join[v])) return true; } return false; };
  let ok = !clique(5, (1 << n) - 1); for (let a = 0; ok && a < n; a++) for (let b = 0; ok && b < a; b++) for (let c = 0; ok && c < b; c++) if (ones(join[a] & join[b] & join[c]) > 2) ok = false;
  // Contract a into b: b takes a's neighbours, the last vertex takes a's place.
  for (let a = 1; ok && n > 5 && a < n; a++) for (let b = 0; ok && b < a; b++) if (join[a] >> b & 1) {
    const J = [...join], z = n - 1; J[b] = (J[a] | J[b]) & ~(1 << a | 1 << b); for (let v = 0; v < n; v++) if (v !== a && v !== b) { const met = J[v] >> a & 1; J[v] &= ~(1 << a); if (met) J[v] |= 1 << b; }
    J[a] = 0; if (a !== z) { J[a] = J[z]; for (let v = 0; v < n; v++) if (J[v] >> z & 1) J[v] = (J[v] & ~(1 << z)) | 1 << a; } J.pop(); ok = flat(J, memo);
  }
  memo.set(id, ok); return ok;
}
export function skew(G) { const V = ids(G), E = G.edges.map(([u, v]) => [u, v]), memo = new Map(), go = (E, k, from) => (k ? range(E.length - from).map((i) => i + from).map((i) => go([...E.slice(0, i), ...E.slice(i + 1)], k - 1, i)).find(Boolean) ?? null : planar(V, E, memo) ? E : null); for (let k = 0; ; k++) { const left = go(E, k, 0); if (left) return { k, gone: E.filter((e) => !left.includes(e)) }; } }
export const greedy = (G, order) => { const a = nb(G), c = {}; order.forEach((v) => { c[v] = 1; while (a[v].some(([u]) => c[u] === c[v])) c[v]++; }); return c; };
export const colourings = (G, k) => { const V = ids(G), a = nb(G), go = (i, c) => (i === V.length ? 1 : sum(range(k).map((x) => (a[V[i]].some(([u]) => c[u] === x) ? 0 : go(i + 1, { ...c, [V[i]]: x }))))); return go(0, {}); };
export const chromatic = (G) => { let k = 1; while (!colourings(G, k)) k++; return k; };
export const lineGraph = (G) => { const N = G.edges.map(([u, v]) => ({ id: u + v })); return graph(N, N.flatMap((a, i) => N.slice(i + 1).filter((b) => [...a.id].some((x) => b.id.includes(x))).map((b) => [a.id, b.id]))); };
export const edgeOrder = (G) => { const L2 = nb(lineGraph(G)), E = Object.keys(L2); return (k) => { const c = {}, go = () => { const left = E.filter((e) => !(e in c)); if (!left.length) return true; const free = (e) => range(k).filter((x) => !L2[e].some(([f]) => c[f] === x)), e = left.sort((a, b) => free(a).length - free(b).length)[0], used = Math.max(-1, ...Object.values(c)); for (const x of free(e)) if (x <= used + 1) { c[e] = x; if (go()) return true; delete c[e]; } return false; }; return go() ? c : null; }; };
export const degenerate = (G) => { let H = G, d = 0; const out = []; while (H.nodes.length) { const g = deg(H), v = ids(H).sort((a, b) => g[a] - g[b] || (a < b ? -1 : 1))[0]; d = Math.max(d, g[v]); out.push([v, g[v]]); H = without(H, [v]); } return { d, out }; };
export const reduce = (C) => { const u = C.map((row) => Math.min(...row)), v = C.map((_, j) => Math.min(...C.map((row, i) => row[j] - u[i]))); return { u, v }; };
export const tutte = (G) => subsets(ids(G)).map((S) => ({ S, odd: comps(without(G, S)).filter((c) => c.length % 2) })).sort((a, b) => b.odd.length - b.S.length - a.odd.length + a.S.length || a.S.length - b.S.length)[0];
export function stamps(T) { const tin = {}, tout = {}; let t = 0; const go = (v) => { tin[v] = ++t; T.ch[v].forEach(go); tout[v] = ++t; }; go(T.root); return { tin, tout }; }
export const centroidish = (G) => { const d = deg(G); return ids(G).sort((a, b) => d[b] - d[a] || (a < b ? -1 : 1))[0]; };
export const forest = (G) => G.edges.length === G.nodes.length - comps(G).length;
export const proper = (G, k) => { const V = ids(G), a = nb(G), go = (i, c) => { if (i === V.length) return c; for (let x = 0; x < k; x++) if (!a[V[i]].some(([u]) => c[u] === x)) { const d = go(i + 1, { ...c, [V[i]]: x }); if (d) return d; } return null; }; return go(0, {}); };
/** Preferred paths after a few accesses, starting with no preferred edges. */
export function accessing(r, k) {
  const T = rooted(r, 10), xs = sample(r, T.vs.filter((v) => T.dep[v] > 1), k); if (xs.length < k) return null; const pref = {}, hops = [], log = [];
  xs.forEach((x) => { const p = rootPath(T, x), light = p.slice(1).filter((v) => pref[T.up[v]] !== v); hops.push(light.length); p.slice(1).forEach((v) => { pref[T.up[v]] = v; }); delete pref[x]; const es = Object.entries(pref).map(([u, v]) => u + v).sort(); log.push(`Access(${x}): path ${p.join(' ')}, ${plural(light.length, 'edge')} not yet preferred. Preferred edges now: ${es.join(', ')}.`); });
  const e = Object.keys(pref).length, last = xs.at(-1); if (hops[k - 1] === T.dep[last] || !hops[k - 1]) return null;
  return nums(`Root ${T.root}, no preferred edges yet. Run ${xs.map((x) => `Access(${x})`).join(', ')}. An access makes the edges from the root down to the vertex preferred and leaves that vertex with no preferred child. How many edges does the ${k === 2 ? 'second' : 'third'} access newly turn preferred, and how many preferred paths are there at the end, counting single vertices?`, [['edges turned', hops[k - 1]], ['preferred paths', 10 - e]], [...log, `Each preferred edge joins two paths into one: 10 − ${e} = ${10 - e} paths.`], T, { data: { root: T.root, xs } });
}
export function colourful(r, k) {
  const G = net(r, 8, int(r, 12, 14)), V = ids(G), names = ['red', 'blue', 'green', 'yellow'].slice(0, k), c = Object.fromEntries(V.map((v, i) => [v, i < k ? i : int(r, 0, k - 1)])), order = shuffle(r, V), col = Object.fromEntries(V.map((v, i) => [order[i], c[v]])), a = nb(G), P = []; const go = (p) => { if (p.length === k) { if (p[0] < p[k - 1]) P.push(p.join('')); return; } for (const [v] of a[p.at(-1)]) if (!p.some((u) => col[u] === col[v])) go([...p, v]); }; V.forEach((v) => go([v])); if (P.length < 4 || P.length > 16) return null;
  return num(`The vertices are coloured ${names.map((n, i) => `${n}: ${V.filter((v) => col[v] === i).join(' ')}`).join('; ')}. How many colourful paths with ${k} vertices are there, that is, paths using each colour once? A path and its reverse count as one.`, P.length, [`Extend paths only to colours not used yet. Then no vertex can repeat, so every colourful walk is a path.`, ...lines(P.sort(), 3, ', '), `That is ${P.length}.`, `A given path is colourful with probability $${k}!/${k}^${k} = ${k === 3 ? '2/9' : '3/32'}$ under a random colouring.`], G, { data: { col } });
}

// ---------- Helpers for chapters 29 to 42
/** Symmetric eigenvalues and vectors by Jacobi rotations, smallest first. */
export function eigen(A) { const n = A.length, M = A.map((x) => [...x]), V = range(n).map((i) => range(n).map((j) => +(i === j))); for (let s = 0; s < 60; s++) { let o = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { o += M[p][q] ** 2; if (Math.abs(M[p][q]) < 1e-14) continue; const t = 0.5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]), c = Math.cos(t), z = Math.sin(t); for (let k = 0; k < n; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - z * b; M[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - z * b; M[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } if (o < 1e-22) break; } return range(n).map((i) => ({ w: M[i][i], v: V.map((row) => row[i]) })).sort((a, b) => a.w - b.w); }
export const vol = (G, S) => { const d = deg(G); return sum(S.map((v) => d[v])); };
export const phi = (G, S) => cutEdges(G, S).length / Math.min(vol(G, S), 2 * G.edges.length - vol(G, S));
export const maximal = (V, adj) => { const all = subsets(V).filter((S) => S.length && clique(adj, S)); return all.filter((S) => !V.some((v) => !S.includes(v) && S.every((u) => adj(u, v)))); };
export const biggest = (a) => a.reduce((x, y) => (y.length > x.length ? y : x));
/** Laplacian spectra of small building blocks: [name, n, eigenvalues]. */
export function block(r) { const a = int(r, 2, 7), b = int(r, 1, 5), K = (n) => [0, ...Array(n - 1).fill(n)], up = (x) => [...x].sort((p, q) => p - q); return pick(r, [[`$K_{${a}}$`, a, K(a)], [`${a} separate vertices`, a, Array(a).fill(0)], [`the disjoint union of $K_{${a}}$ and $K_{${b}}$`, a + b, up([...K(a), ...K(b)])], [`the star $K_{1,${a}}$`, a + 1, [0, ...Array(a - 1).fill(1), a + 1]], [`the complete bipartite graph $K_{${a},${b + 1}}$`, a + b + 1, up([0, ...Array(a - 1).fill(b + 1), ...Array(b).fill(a), a + b + 1])]]); }
export const joinSpec = (a, na, b, nb2) => [0, ...a.slice(1).map((x) => x + nb2), ...b.slice(1).map((x) => x + na), na + nb2].sort((x, y) => x - y);
/** The spectrum of a random connected graph made by unions and joins. */
export function cograph(r, n, connected) { if (n === 1) return [0]; const k = int(r, 1, n - 1), a = cograph(r, k, connected ? k === 1 || r() < 0.4 : r() < 0.5), b = cograph(r, n - k, connected ? n - k === 1 || r() < 0.4 : r() < 0.5); return connected ? joinSpec(a, k, b, n - k) : [...a, ...b].sort((x, y) => x - y); }
export const lcmAll = (xs) => { for (let D = 1; D < 500; D++) if (xs.every((x) => Math.abs(x * D - Math.round(x * D)) < 1e-6)) return D; return 0; };
export const cycleRank = (G) => G.edges.length - G.nodes.length + 1;
export const walkStep = (G, p, lazy) => { const a = nb(G), q = Object.fromEntries(ids(G).map((v) => [v, lazy ? (p[v] ?? 0) / 2 : 0])); for (const v in p) for (const [u] of a[v]) q[u] += p[v] / a[v].length / (lazy ? 2 : 1); return q; };
export const metric = (r, n) => { const w = range(n).map(() => Array(n).fill(0)); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) w[i][j] = w[j][i] = int(r, 3, 20); for (let k = 0; k < n; k++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) w[i][j] = Math.min(w[i][j], w[i][k] + w[k][j]); return w; };
export const full = (D, names) => ({ directed: false, nodes: names.map((id) => ({ id })), edges: names.flatMap((u, i) => names.slice(i + 1).map((v, j) => [u, v, D[i][i + 1 + j]])) });
export const mstUnique = (G) => { const T = mst(G); return G.edges.every((f) => T.tree.includes(f) || between(T.tree, treePath(G, T.tree, f[0], f[1])).every((g) => g[2] < f[2])); };
export const PRIMES = { lo: 2, hi: 60 };
export const bits = (n) => n.toString(2).split('1').length - 1;
export const treeLinked = (G, F, e) => e[1] in bfs(graph(G.nodes, F), [e[0]]).d;
/** Splits a family into k cliques (chains), by trying each in turn. */
export function cover(S, adj, k) { const go = (i, c) => { if (i === S.length) return c; for (let j = 0; j < c.length; j++) if (c[j].every((x) => adj(x, S[i]))) { const d = go(i + 1, c.map((x, t) => (t === j ? [...x, S[i]] : x))); if (d) return d; } return c.length < k ? go(i + 1, [...c, [S[i]]]) : null; }; return go(0, []); }
/** Two cycles that share a path: the three routes between the vertices where they meet. */
export function thetaText(G, n) { let H = G; for (;;) { const d = deg(H), v = ids(H).find((x) => d[x] < 2); if (!v) break; H = without(H, [v]); } const d = deg(H), a = nb(H), [s, t] = ids(H).filter((v) => d[v] === 3), len = a[s].map(([v]) => { let p = s, u = v, k = 1; while (u !== t) { const w = a[u].map((e) => e[0]).find((x) => x !== p); p = u; u = w; k++; } return k; }); const [x, y, z] = len; return `The cycles share a path. Three routes of ${x}, ${y} and ${z} edges join ${s} to ${t}. Remove one edge from two of the routes: ${x} × ${y} + ${x} × ${z} + ${y} × ${z} = ${n}.`; }
/** Resistance between consecutive cut vertices on the way from s to t. */
export function seriesParts(G, s, t) { const p = route(bfs(G, [s]).up, t), stops = [s, ...p.slice(1, -1).filter((v) => !(t in bfs(without(G, [v]), [s]).d)), t]; return stops.slice(1).map((v, i) => [stops[i], v, resist(G, stops[i], v).R]); }
export function lazy(r, k) {
  const G = net(r, 7, int(r, 9, 11)), [s] = sample(r, ids(G), 1); let p = { [s]: 1 }; const log = []; for (let i = 0; i < k; i++) { p = walkStep(G, p, true); log.push(`After ${plural(i + 1, 'step')}: ${ids(G).filter((v) => p[v]).map((v) => `${v} ${three(p[v])}`).join(', ')}.`); }
  const x = pick(r, ids(G).filter((v) => p[v] > 0.04)), d = deg(G);
  return num(`A lazy random walk starts at ${s}. At each step it stays put with probability 1/2, and otherwise moves to a uniformly random neighbour. What is the probability that it is at ${x} after ${k} steps? Give it to 3 decimal places.`, p[x], [`Half of each vertex's probability stays, and the other half is split equally over its neighbours.`, ...log, `In the long run ${x} would get its degree over 2m: ${d[x]}/${2 * G.edges.length} ≈ ${three(d[x] / (2 * G.edges.length))}.`], G, { near: 0.0011, data: { s, x, k } });
}
export function surfing(r, k) {
  const n = 5, G = digraph(r, n, int(r, 6, 8)), V = ids(G), a = nb(G), b = nb(flip(G)), al = pick(r, [0.5, 0.6, 0.8, 0.85, 0.9]), dead = V.filter((v) => !a[v].length); if (dead.length > 1) return null; let p = Object.fromEntries(V.map((v) => [v, 1 / n])); const log = [];
  for (let i = 0; i < k; i++) { const hang = sum(dead.map((v) => p[v])), q = Object.fromEntries(V.map((v) => [v, (1 - al) / n + al * (hang / n + sum(b[v].map(([u]) => p[u] / a[u].length)))])); p = q; log.push(`After ${plural(i + 1, 'step')}: ${V.map((v) => `${v} ${p[v].toFixed(4)}`).join(', ')}.`); }
  const x = pick(r, V.filter((v) => b[v].length > 1)); if (!x) return null;
  return num(`PageRank with damping α = ${al}: a surfer follows a random out-link with probability α and otherwise jumps to one of the five pages at random. ${dead.length ? `Page ${dead[0]} has no out-link, so from there every page is equally likely next. ` : ''}Start with score 0.2 everywhere. What is the score of ${x} after ${k === 1 ? 'one step' : 'two steps'} of power iteration? Give it to 3 decimal places.`, p[x], [`New score = ${round(1 - al, 2)} ÷ 5 + ${al} × (the shares arriving by links${dead.length ? `, plus a fifth of the score of ${dead[0]}` : ''}).`, `${x} is linked from ${b[x].map(([u]) => `${u} (${a[u].length > 1 ? `1/${a[u].length}` : 'all'} of its score)`).join(', ')}.`, ...log, `So ${x} has ${three(p[x])}.`], G, { near: 0.0021, data: { al, x, k } });
}
export const threes = (r, V, m) => { for (;;) { const c = range(m).map(() => sample(r, V, 3).sort().map((v) => [v, r() < 0.5])); if (uniq(c.map((x) => x.map((l) => lit(l)).join())).length === m) return c; } };
export const conflicts = (cl) => cl.flatMap((c, i) => cl.slice(i + 1).flatMap((d) => c.flatMap((a) => d.filter((b) => a[0] === b[0] && a[1] !== b[1]).map((b) => [a, b]))));
export const mean = (parts) => (parts.length > 1 ? `(${parts.join(' + ')}) ÷ ${parts.length}` : parts[0]);


// ---------- Reasoning problems (the second pass). A statement is { s, ok, why, k, p }: k and p let the test work its truth out again.
export const S = (s, ok, why, k, p) => ({ s, ok: !!ok, why, k, p });
const ABCD = 'ABCD', mark = (st) => st.map(({ k, p, ok }) => ({ k, p, ok }));
const pic = (G) => (!G ? {} : G.nodes ? { show: { graph: { directed: G.directed, nodes: G.nodes, edges: G.edges } } } : { show: G });
/** One statement of the wanted kind among three of the other. */
export const which = (r, ask, st, { want = true, lead = [], q, G, ...more } = {}) => {
  const a = shuffle(r, st.filter((x) => x.ok === want))[0], b = shuffle(r, st.filter((x) => x.ok !== want)).slice(0, 3); if (!a || b.length < 3) return null;
  const all = shuffle(r, [a, ...b]); if (new Set(all.map((x) => x.s)).size < 4) return null;
  return { kind: 'pick', ask: `${ask} ${q ?? `Which statement is ${want ? 'true' : 'false'}?`}`.trim(), options: all.map((x) => x.s), right: all.indexOf(a), steps: [...lead, `${want ? 'True' : 'False'}: ${a.s} ${a.why}`, ...b.map((x) => `${want ? 'False' : 'True'}: ${x.s} ${x.why}`)], data: { st: mark(all), want }, ...pic(G), ...more };
};
/** Type the letters of the true ones. The statements sit in a table, so the object must be described in words. */
export const tick = (r, ask, st, { n = 4, lead = [], head = 'Statement', words = ['true', 'false'], ...more } = {}) => {
  const all = sample(r, st, n); if (all.length < n || new Set(all.map((x) => x.s)).size < n) return null;
  return { kind: 'text', ask: `${ask} Type the letters of the ${words[0]} ones in order, or the word none.`, show: { table: { head: ['', head], rows: all.map((x, i) => [ABCD[i], x.s]) } }, answer: all.map((x, i) => (x.ok ? ABCD[i] : '')).filter(Boolean).join(' ') || 'none', hint: 'letters, with spaces between', steps: [...lead, ...all.map((x, i) => `${ABCD[i]} is ${words[x.ok ? 0 : 1]}. ${x.why}`)], data: { st: mark(all) }, ...more };
};
/** A choice among values: the right one and wrong ones from real mistakes. */
export const K = (r, ask, right, wrongs, steps, G, more = {}) => { const w = [...new Set(wrongs.map(String))].filter((x) => x !== String(right)); if (w.length < 3) return null; const options = shuffle(r, [String(right), ...sample(r, w, 3)]); return { kind: 'pick', ask, options, right: options.indexOf(String(right)), steps, ...pic(G), ...more }; };
/** Find the first line that fails. reasons[0] is the true one; bad is -1 when every line holds. A line is a string, or [string, k, p] when the test can check it. */
export const Fl = (r, claim, lines, bad, reasons, steps, G, more = {}) => { const because = shuffle(r, reasons); return { kind: 'flaw', ask: 'Find the first line that does not follow, and say why.', claim, lines: lines.map((l) => (Array.isArray(l) ? l[0] : l)), bad, because, right: bad < 0 ? -1 : because.indexOf(reasons[0]), steps, ...pic(G), ...more, data: { lines: lines.map((l) => (Array.isArray(l) ? { k: l[1], p: l[2] } : null)), ...(more.data ?? {}) } }; };
/** Put a proof in order. */
export const Or = (claim, lines, steps, G, more = {}) => ({ kind: 'order', ask: 'Put the lines in the order that proves the claim.', claim, lines, steps, ...pic(G), ...more });
export const skill = (id, name, lesson, ...rungs) => ({ id, name, ...(lesson ? { lesson: String(lesson) } : {}), rungs });
