// Checks for the second-pass skills of chapter 22.
import assert from 'node:assert/strict';
import { add, clock, closure, dice, grab, graphOf, hops, ints, judgeFlaw, judged, once, only, perm, plain, proved, rows, sccs, someGraph, twos, upto } from './b-kit.js';

const big = (s) => plain(s).replace(/(\d),(?=\d{3})/g, '$1');
const colourable = (V, E) => { let k = 0; for (let m = 0; m < 2 ** V.length; m++) if (E.every(([a, b]) => ((m >> V.indexOf(a)) & 1) !== ((m >> V.indexOf(b)) & 1))) k++; return k; };
const stampsOf = (q) => { const [D, F] = rows(q), V = q.show.table.head.slice(1); return { V, d: Object.fromEntries(V.map((v, i) => [v, Number(D[i + 1])])), f: Object.fromEntries(V.map((v, i) => [v, Number(F[i + 1])])) }; };
const isDag = (V, E) => sccs(V, E).every((c) => c.length === 1);
/** All the general claims of the chapter, tried on random small graphs. */
const claims = () => once('graphs', () => { const r = dice(3); for (let i = 0; i < 400; i++) {
  const [V, E] = someGraph(r, 6, 0.12 + 0.25 * r(), true), C = clock(V, E), S = sccs(V, E), dag = isDag(V, E); assert.equal(Object.values(C.saw).includes('back'), !dag, 'cycle test'); if (dag) for (const [a, b] of E) assert.ok(C.f[a] > C.f[b]);
  const last = (c) => Math.max(...c.map((v) => C.f[v])), of = (v) => S.find((c) => c.includes(v)); for (const [a, b] of E) if (of(a) !== of(b)) assert.ok(last(of(a)) > last(of(b)), 'finish of components'); assert.deepEqual(sccs(V, E.map(([a, b]) => [b, a])), S);
  assert.ok(isDag(S.map(String), E.filter(([a, b]) => of(a) !== of(b)).map(([a, b]) => [String(of(a)), String(of(b))])));
  const [U, F] = someGraph(r, 6, 0.2 + 0.3 * r(), false), D = clock(U, F, U, false), kinds = new Set(Object.values(D.saw)), pieces = U.filter((v) => !U.some((u) => u < v && closure(U, F, false)(u, v))).length; assert.ok(D.tops.length === pieces); assert.ok(F.every(([a, b]) => (D.d[a] < D.d[b] ? D.f[b] < D.f[a] : D.f[a] < D.f[b])), `undirected edges join ancestors ${[...kinds]}`);
  if (pieces === 1) { const d = hops(U, F, 'A'); assert.equal(colourable(U, F) > 0, F.every(([a, b]) => d[a] !== d[b])); }
} for (let i = 0; i < 60; i++) { const [V, E] = someGraph(r, 5, 0.4, true), D = E.filter(([a, b]) => a < b), orders = perm(V).filter((p) => D.every(([a, b]) => p.indexOf(a) < p.indexOf(b))); assert.equal(orders.length === 1, orders.some((p) => p.slice(1).every((v, i) => D.some(([a, b]) => a === p[i] && b === v)))); } });

export default {
  'graph-storage': [
    (q) => { const directed = !/undirected/.test(q.ask); if (/Count one entry/.test(q.ask)) { const [V, e] = grab(big(q.ask), /has (\d+) vertices and (\d+) edges/); let list = V; list += directed ? e : e + e; return [list, V ** 2]; } const [n] = grab(q.ask, /on (\d+) vertices/); let e = 0; while (n + (directed ? 1 : 2) * (e + 1) <= n * n) e++; assert.equal(e, directed ? n * n - n : twos(upto(n)).length); return e; },
    (q) => { const [V, d, k] = grab(big(q.ask), /has (\d+) vertices, each of degree (\d+)\..* asks (\d+) times/); return [add(upto(V).map(() => d)) + k * d, V * V + k]; },
  ],
  'bfs-reasoning': [
    (q) => { claims(); return only(q, (_, i) => { const a = ints(rows(q)[i][1]); return a.every((x, i) => i === 0 || a[i - 1] <= x) && a.at(-1) - a[0] <= 1; }); },
    (q) => { const { V, E } = graphOf(q), [s] = grab(q.ask, /Starting from (\w)/), near = (u) => V.filter((v) => E.some((e) => e.includes(u) && e.includes(v) && u !== v)).sort(); let line = [s], out = [], n = 1; while (line.length) { const u = line[0]; line = line.slice(1); if (out.includes(u)) continue; out.push(u); const add1 = near(u).filter((v) => !out.includes(v)); n += add1.length; line = line.concat(add1); } assert.equal(out.length, V.length); return n; },
    (q) => { const [k] = grab(q.claim, /true distance is (\d+)/), is = (n) => (m) => Number(m[1]) === n; return judgeFlaw(q, [
      [/^No mark is ever too small/, true], [/be the vertex just before .* Its true distance is (\d+)/, is(k - 1)], [/be any neighbour of/, false, /can be at distance/],
      [/^The queue is in order of distance/, true], [/gives back the newest vertex first/, false, /a stack/], [/is still white or was already marked/, true], [/is certainly still white/, false, /Several vertices/], [/the mark of \w is (\d+), and/, is(k)]], 'bfsFlaw'); },
    (q) => { claims(); const [k] = grab(q.claim, /distance (\d+)/); return /from the front/.test(q.claim) ? proved(q, [[/last entry has distance at most (\d+)/, (m) => +m[1] === k + 1], [/at the back with distance (\d+)/, (m) => +m[1] === k + 1], [/its distance is at least (\d+)/, (m) => +m[1] === k]]) : proved(q, [[/marked less than (\d+)/, (m) => +m[1] === k], [/Its distance is (\d+)/, (m) => +m[1] === k - 1], [/is at most (\d+)\./, (m) => +m[1] === k]]); },
  ],
  'dfs-times': [
    (q) => { const { V, d, f } = stampsOf(q), [u] = grab(q.ask, /descendants does (\w) have/), [x] = grab(q.ask, /ancestors does (\w) have/), stack = []; let trees = 0; const above = {}, below = Object.fromEntries(V.map((v) => [v, 0])); const ev = V.flatMap((v) => [[d[v], v, 1], [f[v], v, 0]]).sort((a, b) => a[0] - b[0]); assert.deepEqual(ev.map((e) => e[0]), upto(2 * V.length + 1, 1)); for (const [, v, open] of ev) if (open) { if (!stack.length) trees++; above[v] = stack.length; stack.forEach((w) => below[w]++); stack.push(v); } else assert.equal(stack.pop(), v); return [below[u], above[x], trees]; },
    // Every graph on these vertices whose search gives these times: which kinds can the edge be?
    (q) => { const { V, d, f } = stampsOf(q), [u, v] = grab(q.ask, /an edge (\w)→(\w)/), inOrder = [...V].sort((a, b) => d[a] - d[b]), up = {}; for (const x of V) up[x] = V.filter((y) => d[y] < d[x] && f[y] > f[x]).sort((a, b) => d[b] - d[a])[0];
      const tree = V.filter((x) => up[x]).map((x) => [up[x], x]), run = (E) => { const t = {}, g = {}, seen = {}; let c = 0; const go = (a) => { t[a] = ++c; const list = E.filter((e) => e[0] === a).map((e) => e[1]).sort((x, y) => d[x] - d[y]); for (const b of list) { seen[a + b] = !t[b] ? 'Tree or forward' : !g[b] ? 'Back' : t[b] > t[a] ? 'Tree or forward' : 'Cross'; if (!t[b]) go(b); } g[a] = ++c; }; for (const x of inOrder) if (!t[x]) go(x); return { same: V.every((x) => t[x] === d[x] && g[x] === f[x]), kind: seen[u + v] }; };
      const out = run(tree.some((e) => e[0] === u && e[1] === v) ? tree : [...tree, [u, v]]); return q.options.indexOf(out.same ? out.kind : 'No such edge'); },
  ],
  'edge-kinds': [
    (q) => { claims(); const t = big(q.ask); if (/How many edges are back/.test(t)) { const [V, e, k] = grab(t, /on (\d+) vertices and (\d+) edges builds (\d+)/); return e - (V - k); } if (/How many edges does/.test(t)) { const [V, b, k] = grab(t, /and (\d+) vertices finds (\d+) .* builds (\d+)/); return V - k + b; } const [V, e, b] = grab(t, /on (\d+) vertices and (\d+) edges finds (\d+)/); return V - (e - b); },
    (q) => { const { V, E } = graphOf(q), C = clock(V, E); return judged(q, [[/^(\w)→(\w) is an? (\w+) edge/, (m) => C.saw[m[1] + m[2]] === m[3]], [/^(\w) is discovered and finished while (\w) is still open/, (m) => C.d[m[2]] < C.d[m[1]] && C.f[m[1]] < C.f[m[2]]], [/^(\w) finishes before (\w) does/, (m) => C.f[m[1]] < C.f[m[2]]], [/builds (\d+) trees?/, (m) => C.tops.length === Number(m[1])]]); },
    (q) => { claims(); if (/finds a back edge\./.test(q.claim)) { const [n] = grab(q.claim, /length (\d+)/); return proved(q, [[/the other (\d+) vertices/, (m) => +m[1] === n - 1]]); } if (/has a cycle of length/.test(q.claim)) { const [n] = grab(q.claim, /with (\d+) tree/); return proved(q, [[/length (\d+)/, (m) => +m[1] === n + 1], [/these (\d+) edges/, (m) => +m[1] === n + 1]]); } const [a, b] = grab(q.claim, /time (\d+) and \w at time (\d+)/); assert.ok(a < b); return proved(q, [[/^At time (\d+)/, (m) => +m[1] === a]]); },
  ],
  'topological-reasoning': [
    (q) => { const { V, E } = graphOf(q), orders = []; const go = (done) => { if (done.length === V.length) { orders.push(done.join('')); return; } for (const v of V) if (!done.includes(v) && E.every(([a, b]) => b !== v || done.includes(a))) go([...done, v]); }; go([]); return only(q, (o) => { const [a, b] = o.match(/^(\w) comes before (\w)/).slice(1); return orders.every((s) => s.indexOf(a) < s.indexOf(b)); }); },
    (q) => { const { E } = graphOf(q), [a, b] = grab(q.ask, /from (\w) to (\w)\?/), go = (u) => (u === b ? 1 : add(E.filter((e) => e[0] === u).map((e) => go(e[1])))); return go(a); },
    (q) => { const [n] = grab(q.claim, /on (\d+) vertices/); return judgeFlaw(q, [[/walk backwards along edges for (\d+) steps: (\d+) vertices are visited, so one repeats/, (m) => +m[2] === +m[1] + 1 && +m[2] > n, /It takes one more step/], [/^Put a source \w first/, true], [/^Put a source \w last/, false, /Edges leave a source/], [/The rest has no cycle either/, true], [/still has the same sources/, false, /into new sources/], [/^So the rest has a source too/, true], [/^An edge that is removed/, true]]); },
    (q) => { claims(); return proved(q); },
  ],
  components: [
    (q) => { const { V, E } = graphOf(q), [a, b] = grab(q.ask, /edge (\w)→(\w) is added/); return sccs(V, [...E, [a, b]]).length; },
    (q) => { claims(); return proved(q); },
  ],
  'two-searches': [
    (q) => { const { V, E } = graphOf(q), C = clock(V, E), order = [...V].sort((a, b) => C.f[b] - C.f[a]), D = clock(V, E.map(([a, b]) => [b, a]), order); assert.equal(D.tops.length, sccs(V, E).length); return D.tops.join(' '); },
    (q) => { claims(); const [a, b] = grab(q.claim, /of (\d+) and (\d+) vertices/); return judgeFlaw(q, [[/^No path leads from C′ back/, true], [/all (\d+) vertices are white/, (m) => +m[1] === a + b], [/Then it first meets it at/, false, /can enter C at any/], [/finish before z\./, true], [/finish after z does/, false, /descendant finishes before its ancestor/], [/It cannot get to C from there/, true], [/Then it goes on to C along/, false, /cannot be used that way/], [/^Every vertex of C then starts later/, true]]); },
    (q) => { const { V, E } = graphOf(q), C = clock(V, E), by = [...V].sort((a, b) => C.f[b] - C.f[a]); return [clock(V, E, by).tops.length, clock(V, E, [...by].reverse()).tops.length, sccs(V, E).length]; },
  ],
  'two-colours': [
    (q) => { const { V, E } = graphOf(q); assert.ok(colourable(V, E)); return only(q, (o) => colourable(V, [...E, o.split('')]) > 0); },
    (q) => { const { V, E } = graphOf(q); return colourable(V, E); },
    (q) => { claims(); return proved(q); },
  ],
  // The scenario's words name the job; each rule is read off the story, not off the generator's index.
  'which-search': (q) => only(q, (o) => { const a = q.ask; return o === (/least number of/.test(a) ? 'Breadth-first search' : /in a row so that/.test(a) ? 'Topological sort' : /come back to where they were/.test(a) ? 'Depth-first search, looking for a back edge' : /largest groups/.test(a) ? 'Strongly connected components' : /into two sets/.test(a) ? 'Breadth-first search, comparing levels' : 'Counts summed in topological order'); }),
};
