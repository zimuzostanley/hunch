// What the checks for chapters 22 to 42 share. A check takes a question and works its answer out again without the book's own code:
// a value, a list for several fields, an index for a choice, or null when it asserted everything itself.
import assert from 'node:assert/strict';
import { graphOf } from '../algorithms/b-kit.js';
export * from '../algorithms/b-kit.js';
export { assert };

/** Turns such a check into the shape that graphs.test.js runs. */
export const fit = (f) => (q) => { const w = f(q); return q.kind === 'order' ? true : q.kind === 'flaw' ? q.bad : q.kind === 'pick' ? q.options[w ?? q.right] : w ?? (q.kind === 'nums' ? q.fields.map((x) => x.answer) : q.answer); };
export const fitAll = (o) => Object.fromEntries(Object.entries(o).map(([k, a]) => [k, a.map(fit)]));

/** A tree drawn from the top down: parent, children from left to right, depth and subtree of each vertex, read from the picture. */
export function hung(q) {
  const at = Object.fromEntries(q.show.graph.nodes.map((p) => [p.id, p])), { V, E } = graphOf(q), up = {}, kids = Object.fromEntries(V.map((v) => [v, []]));
  E.forEach(([a, b]) => { const [p, c] = at[a].y < at[b].y ? [a, b] : [b, a]; up[c] = p; kids[p].push(c); }); V.forEach((v) => kids[v].sort((a, b) => at[a].x - at[b].x)); const root = V.find((v) => !up[v]);
  const under = (v) => [v, ...kids[v].flatMap(under)], way = (v) => (up[v] ? [...way(up[v]), v] : [v]); return { V, E, up, kids, root, at, under, way };
}
/** Union-find on names. */
export const joiner = (V) => { const c = Object.fromEntries(V.map((v) => [v, v])), find = (x) => (c[x] === x ? x : find(c[x])); return { find, join: (a, b) => { const x = find(a), y = find(b); if (x === y) return false; c[x] = y; return true; }, count: () => V.filter((v) => c[v] === v).length }; };
export const count = (V, E) => { const J = joiner(V); E.forEach((e) => J.join(e[0], e[1])); return J.count(); };
/** Lightest spanning forest by Kruskal. */
export const lightest = (V, E) => { const J = joiner(V); return [...E].sort((a, b) => a[2] - b[2]).filter((e) => J.join(e[0], e[1])); };
/** Exact treewidth: the best elimination order, over all sets of vertices gone already. For up to about 13 vertices. */
export function treewidth(V, E) {
  const n = V.length, A = V.map((v) => E.reduce((m, [a, b]) => (a === v ? m | (1 << V.indexOf(b)) : b === v ? m | (1 << V.indexOf(a)) : m), 0)), best = new Int8Array(1 << n).fill(n), pop = (x) => { let c = 0; while (x) { x &= x - 1; c++; } return c; }; best[0] = 0;
  for (let S = 0; S < 1 << n; S++) { if (best[S] >= n) continue; for (let v = 0; v < n; v++) { if (S >> v & 1) continue; let seen = 1 << v, todo = 1 << v, out = 0; while (todo) { const x = 31 - Math.clz32(todo); todo &= ~(1 << x); out |= A[x] & ~S; const go = A[x] & S & ~seen; seen |= go; todo |= go; } const w = Math.max(best[S], pop(out & ~(1 << v))), T = S | (1 << v); if (w < best[T]) best[T] = w; } }
  return best[(1 << n) - 1];
}
export const subsetsOf = (a, k) => (k === 0 ? [[]] : a.flatMap((x, i) => subsetsOf(a.slice(i + 1), k - 1).map((s) => [x, ...s])));
/** The simple path between two vertices of a tree, by trying all ways. */
export const treeWay = (E, a, b, seen = [a]) => { if (a === b) return seen; for (const [x, y] of E) for (const [p, c] of [[x, y], [y, x]]) if (p === a && !seen.includes(c)) { const w = treeWay(E, c, b, [...seen, c]); if (w) return w; } return null; };
