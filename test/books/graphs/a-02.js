// Chapter 2: worked out again from the words and pictures.
import { INF, add, all, assert, connected, dist, fewest, flow, grab, judged, nums, only, pieces, pop, proofs, simplePaths, uniq, upTo, has, breaks } from './a-kit.js';
import { hops } from './deep.js';

const cells = (q) => q.show.code.split('\n').map((l) => l.split(' '));
const squares = (M) => { const S = [], near = []; M.forEach((l, y) => l.forEach((c, x) => { S.push(`${x},${y}`); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([p, z]) => { if (M[y + z]?.[x + p] !== undefined) near.push([`${x},${y}`, `${x + p},${y + z}`]); }); })); const what = (s) => { const [x, y] = s.split(',').map(Number); return M[y][x]; }; return { S, near, what, at: (c) => S.filter((s) => what(s) === c) }; };
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, mixed = (a) => a.map((x) => [rnd(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
/** What some runs of breadth-first search with shuffled lists show: parents, queue contents, order. */
const memo = new Map();
const runs = (G, s) => { const key = JSON.stringify([G.arcs, s]); if (memo.has(key)) return memo.get(key); const R = { up: upTo(G.n).map(() => new Set()), before: new Set(), together: new Set() }; for (let t = 0; t < 1500; t++) { const seen = new Set([s]), q = [s], out = []; const pre = mixed(upTo(G.n)); while (q.length) { const u = q.shift(); out.push(u); for (const [v] of mixed(G.out[u]).sort((a, b) => (t % 2 ? pre[a[0]] - pre[b[0]] : 0))) if (!seen.has(v)) { seen.add(v); R.up[v].add(u); q.push(v); q.forEach((a) => q.forEach((b) => R.together.add(`${a},${b}`))); } } out.forEach((a, i) => out.slice(i + 1).forEach((b) => R.before.add(`${a},${b}`))); } memo.clear(); memo.set(key, R); return R; };
const start = (q, G) => G.at[grab(q, /BFS runs from (\w)/)[0]];
const pathTree = (a, b, i, j) => Math.max(a, b, Math.max(i, a - i) + 1 + Math.max(j, b - j));

/** Is a changed breadth-first search right on every connected graph with 5 vertices, from every start? */
const known = {};
function version(k) {
  if (k in known) return known[k]; const P = []; for (let i = 0; i < 5; i++) for (let j = 0; j < i; j++) P.push([i, j]); let fine = true;
  for (let m = 0; m < 1 << P.length && fine; m++) { const E = P.filter((_, i) => has(m, i)), nb = upTo(5).map((v) => E.flatMap(([a, b]) => (a === v ? [b] : b === v ? [a] : [])).sort()), D = hops({ n: 5, arcs: E.flatMap(([a, b]) => [[a, b], [b, a]]) }); if (D[0].some((x) => x >= INF)) continue;
    for (let s = 0; s < 5; s++) { const d = Array(5).fill(null); d[s] = 0;
      if (k === 'late') { d[s] = null; const mark = new Set(), q = [[s, 0]]; while (q.length) { const [u, x] = q.shift(); if (mark.has(u)) continue; mark.add(u); d[u] = x; for (const v of nb[u]) if (!mark.has(v)) q.push([v, x + 1]); } if (d.some((x, v) => x !== D[s][v])) fine = false; continue; } // a stamp travels with each copy
      const mark = new Set([s]), q = [s]; let guard = 0, last = s; while (q.length && guard++ < 400) { const u = q.shift(); for (const v of k === 'reverse' ? [...nb[u]].reverse() : nb[u]) { if (mark.has(v)) { if (k === 'restamp') d[v] = d[u] + 1; if (k === 'improve' && d[u] + 1 < d[v]) { d[v] = d[u] + 1; q.push(v); } continue; } mark.add(v); d[v] = (k === 'lastPlus' ? d[last] : d[u]) + 1; last = v; if (k === 'front') q.unshift(v); else q.push(v); if (k === 'twoOut') for (const w of nb[v]) if (!mark.has(w)) { mark.add(w); d[w] = d[u] + 1; q.push(w); } if (k === 'onlyOne') break; } if (k === 'stopFull' && mark.size === 5) break; if (k === 'sort') q.sort((a, b) => a - b); if (k === 'sortStamp') q.sort((a, b) => d[a] - d[b]); if (k === 'shuffleAll' || (k === 'shuffleLevel' && q.every((v) => d[v] > d[u]))) q.reverse(); } if (d.some((x, v) => x !== D[s][v])) fine = false; } }
  return (known[k] = fine);
}

export default {
  'bfs-trees': [
    (q, G) => { const s = start(q, G), k = +grab(q, /at distance (\d+)/)[0]; return [hops(G)[s].filter((x) => x === k).length, add(G.adj.map(pop))]; },
    (q, G) => { const s = G.at[grab(q, /BFS from (\w)/)[0]], D = hops(G), out = new Set(); // try every total order of the vertices as the scan order of all lists: a tree is possible exactly when each vertex takes the earliest of its nearer neighbours, for some order inside each level that respects the level before
      const par = upTo(G.n).map((v) => upTo(G.n).filter((a) => has(G.adj[v], a) && D[s][a] + 1 === D[s][v])), pick = (v, up) => { if (v === G.n) { if (good(up)) out.add(up.join()); return; } if (v === s) pick(v + 1, [...up, -1]); else par[v].forEach((p) => pick(v + 1, [...up, p])); };
      const good = (up) => { const L = []; D[s].forEach((d, v) => (L[d] ??= []).push(v)); // before[a][b]: a must leave ahead of b
        const need = upTo(G.n).map(() => new Set()); for (let d = L.length - 1; d > 0; d--) for (const v of L[d]) { for (const p of par[v]) if (p !== up[v]) need[up[v]].add(p); for (const w of need[v]) if (up[w] !== up[v]) need[up[v]].add(up[w]); } const state = {}; const loop = (v) => { if (state[v] === 1) return true; if (state[v] === 2) return false; state[v] = 1; const bad = [...need[v]].some(loop); state[v] = 2; return bad; };
        // an order between two vertices also orders their parents, transitively, so close each level before going up
        return !upTo(G.n).some(loop); }; pick(0, []); return out.size; },
    proofs(
      (q, G) => { const [k, s, j] = q.claim.match(/distance (\d+) from (\w) to a vertex at distance (\d+)/).slice(1), d = hops(G)[G.at[s]]; return +j === +k + 2 && G.E.every(([a, b]) => !(Math.min(d[a], d[b]) === +k && Math.max(d[a], d[b]) >= +j)); },
      (q, G) => { const [a, b, k, s] = q.claim.match(/^(\w) and (\w) are both at distance (\d+) from (\w)/).slice(1), d = hops(G)[G.at[s]]; return d[G.at[a]] === +k && d[G.at[b]] === +k && has(G.adj[G.at[a]], G.at[b]); },
      (q, G) => connected(G),
      (q, G) => { const [R, s, two] = q.claim.match(/at most (\d+) from (\w)\. .* more than (\d+)/).slice(1), D = hops(G); return Math.max(...D[G.at[s]]) === +R && Math.max(...D.flat()) <= +two; },
    ),
    only({ can: ([a, b], q, G) => { const U = runs(G, start(q, G)).up, [x, y] = [G.at[a], G.at[b]]; return U[x].has(y) || U[y].has(x); }, sameParent: (v, q, G) => runs(G, start(q, G)).up[G.at[v]].size === 1, before: ([a, b], q, G) => runs(G, start(q, G)).before.has(`${G.at[a]},${G.at[b]}`), together: ([a, b], q, G) => runs(G, start(q, G)).together.has(`${G.at[a]},${G.at[b]}`) }),
    (q) => { const [D] = grab(q, /more than (\d+) neighbours/).map(Number), [k] = grab(q, /within distance (\d+)/).map(Number), [n] = grab(q, /with (\d+) vertices/).map(Number), grow = (stop) => { let level = 1, sum = 1, i = 0; while (!stop(i, sum)) { level = i ? level * (D - 1) : D; sum += level; i++; } return [sum, i]; }; return [grow((i) => i === k)[0], grow((_, s) => s >= n)[1]]; },
  ],
  'mark-early': [
    (q, G) => { const x = G.at[grab(q, /copies of (\w)/)[0]], s = G.at[grab(q, /starts at (\w)/)[0]], mark = [], left = [s]; let c = 0; while (left.length) { const u = left.shift(); if (mark.includes(u)) continue; mark.push(u); G.out[u].forEach(([v]) => { if (!mark.includes(v)) { left.push(v); if (v === x) c++; } }); } return c; },
    (q) => { const [a, b] = grab(q, /^(\d+) people each know all of (\d+)/).map(Number), mark = new Set(), left = [0]; let added = 1, skipped = 0; for (let i = 0; i < left.length; i++) { const u = left[i]; if (mark.has(u)) { skipped++; continue; } mark.add(u); for (let v = u < a ? a : 0; v < (u < a ? a + b : a); v++) if (!mark.has(v)) { left.push(v); added++; } } return [added, skipped]; },
    judged(Object.fromEntries('late front reverse parent restamp sort sortStamp improve onlyOne lastPlus stopFull shuffleLevel shuffleAll twoOut'.split(' ').map((k) => [k, () => version(k)]))),
  ],
  'zero-one': [
    (q) => { const { S, near, what, at } = squares(cells(q)); return fewest(S, near.map(([a, b]) => [a, b, what(b) === '#' ? 1 : 0]), at('S'), (s) => what(s) === 'T'); },
    (q, G) => { const [t, s] = grab(q, /so that (\w) can be reached from (\w)/).map((v) => G.at[v]); for (let k = 0; ; k++) for (let m = 0; m < 1 << G.E.length; m++) if (pop(m) === k) { const D = hops({ n: G.n, arcs: G.E.map(([a, b], i) => (has(m, i) ? [b, a] : [a, b])) }); if (D[s][t] < INF) return k; } },
    (q) => { const { S, near, what, at } = squares(cells(q)), arcs = near.filter(([a, b]) => what(a) !== '#' && what(b) !== '#').map(([a, b]) => [a, b, 1]); for (const c of '12') { const [a, b] = at(c); arcs.push([a, b, 0], [b, a, 0]); } return fewest(S, arcs, at('S'), (s) => what(s) === 'T'); },
    (q, G) => { const s = G.at[grab(q, /runs from (\w)/)[0]], st = Array(G.n).fill(null), qu = [s]; st[s] = 0; while (qu.length) { const u = qu.shift(); for (const [v, w] of G.out[u]) if (st[v] === null) { st[v] = st[u] + w; qu.push(v); } } const d = dist(G, s); return upTo(G.n).filter((v) => st[v] > d[v]).map((v) => G.V[v]).join(' '); },
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)\?/).map((v) => G.at[v]), w = (a, b) => G.out[a].find((e) => e[0] === b)[1]; return Math.min(...simplePaths(G, s, t).map((p) => add(p.slice(2).map((v, i) => +(w(p[i], p[i + 1]) !== w(p[i + 1], v)))))); },
  ],
  'two-waves': [
    (q) => { const [f, b, L, x, y] = [/vertex leads to (\d+)/, /backwards each leads to (\d+)/, /is (\d+) steps/, /searches (\d+) steps? forwards/, /searches (\d+) steps? backwards/].map((re) => +grab(q, re)[0]); assert.equal(x + y, L); let one = 1, a = 1, c = 1; for (let i = 0; i < L; i++) one *= f; for (let i = 0; i < x; i++) a *= f; for (let i = 0; i < y; i++) c *= b; return [one, a + c]; },
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w)/).map((v) => G.at[v]), P = simplePaths(G, s, t), k = Math.min(...P.map((p) => p.length)); return uniq(P.filter((p) => p.length === k).flat()).length; },
    (q, G) => { const [s, t] = grab(q, /one from (\w) and one from (\w)/).map((v) => G.at[v]); let A = 1 << s, B = 1 << t, turn = 0; const grow = (m) => upTo(G.n).reduce((x, v) => (has(m, v) ? x | G.adj[v] : x), m); while (!(A & B)) { if (turn++ % 2) B = grow(B); else A = grow(A); } return [pop(A), pop(B)]; },
    breaks(
      (q) => { const [a, b, c] = nums(q.claim); return c === a + b + 1 ? -1 : 0; },
      (q) => { const [a, b, c] = nums(q.claim); return c === a + b + 2 ? 2 : 0; },
      (q) => { const [a, b, x, y, c] = nums(q.claim); return x === a + 1 && y === b + 1 && c === a + b + 2 ? 2 : 0; },
      (q) => { const [a, b, c] = nums(q.claim); return c === a + b ? 1 : 0; }, // S–u–T with a short edge between the two settled sides refutes line 2 and nothing before it
      (q, G) => { const D = hops(G), [, s, x, i, t, j, n] = q.claim.match(/one from (\w) stamps (\w) with (\d+), the one from (\w) stamps \w with (\d+)\. So a path with at most (\d+)/), [S, X, T] = [s, x, t].map((v) => G.at[v]); assert.deepEqual([D[S][X], D[T][X], D[S][X] + D[T][X]], [+i, +j, +n]); assert.ok(D[S][T] > +n, 'the claim holds after all'); return 2; },
      (q, G) => { const D = hops(G), [s, t] = q.claim.match(/start at (\w) and (\w)\./).slice(1).map((v) => G.at[v]), grow = (m) => upTo(G.n).reduce((x, v) => (has(m, v) ? x | G.adj[v] : x), m); let A = 1 << s, B = 1 << t, a = A, b = B, sum = 0; while (!(A & B)) { if (pop(a) <= pop(b)) { a = grow(A) & ~A; A |= a; } else { b = grow(B) & ~B; B |= b; } sum++; } return sum === D[s][t] ? -1 : 0; },
    ),
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w) become/).map((v) => G.at[v]), D = hops(G)[s][t]; let c = 0; for (let a = 0; a < G.n; a++) for (let b = 0; b < a; b++) if (!has(G.adj[a], b) && hops({ n: G.n, arcs: [...G.arcs, [a, b], [b, a]] })[s][t] < D) c++; return c; },
  ],
};
export const more = {
  'many-sources': [
    (q, G) => { const s = G.at[grab(q, /stands at (\w)/)[0]], D = hops(G), a = upTo(G.n).filter((v) => v !== s).map((x) => Math.max(...upTo(G.n).map((v) => Math.min(D[s][v], D[x][v])))), m = Math.min(...a); return [m, a.filter((x) => x === m).length]; },
    (q) => { const { S, near, what, at } = squares(cells(q)), arcs = near.filter(([a, b]) => what(a) !== '#' && what(b) !== '#'), nb = Object.fromEntries(S.map((s) => [s, arcs.filter((e) => e[0] === s).map((e) => e[1])])); // play it out minute by minute: every square you could be on, burnt ones struck out
      const alive = (wait) => { let fire = new Set(at('F')), me = new Set(at('P')); for (let t = 1; t < 80; t++) { fire = new Set([...fire, ...[...fire].flatMap((s) => nb[s])]); if (t > wait) me = new Set([...me].flatMap((s) => nb[s])); me = new Set([...me].filter((s) => !fire.has(s))); if (me.has(at('E')[0])) return true; if (!me.size) return false; } return false; }; let w = 0; assert.ok(alive(0)); while (alive(w + 1)) w++; return w; },
  ],
  'bfs-variants': [
    (q) => { const [a, b] = grab(q, /has (\d+) edges.* has (\d+)\./).map(Number), v = upTo(a + 1).flatMap((i) => upTo(b + 1).map((j) => pathTree(a, b, i, j))); return [Math.min(...v), Math.max(...v)]; },
  ],
  'levels-and-cycles': [
    (q, G) => { const s = G.at[grab(q, /BFS from (\w)/)[0]], [a, b] = grab(q, /the edge (\w)(\w),/).map((v) => G.at[v]), up = Array(G.n).fill(-1), seen = new Set([s]), qu = [s]; for (const u of qu) for (const [v] of G.out[u]) if (!seen.has(v)) { seen.add(v); up[v] = u; qu.push(v); } let [x, y] = [a, b], k = 1; while (x !== y) { x = up[x]; y = up[y]; k += 2; } let odd = INF; for (let v = 0; v < G.n; v++) { let m = 1 << v; for (let i = 1; i <= 2 * G.n; i++) { m = upTo(G.n).reduce((z, u) => (has(m, u) ? z | G.adj[u] : z), 0); if (i % 2 && has(m, v)) { odd = Math.min(odd, i); break; } } } return [k, odd]; },
  ],
};
void [all, flow, judged, pieces];
