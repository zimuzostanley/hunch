// Tools for the lessons of chapters 22 to 42. The stage is measured in pixels, 400 across and 300 down.
import { mid, net, plate, step } from '../algorithms/b-lib.js';
import { tint, bend } from './lib.js';
export * from '../algorithms/b-lib.js';
export { axes, bar, curve, frame } from '../algorithms/b-draw.js';
export { tint, bend };
export { back, hops, kruskal, near, perms, pieces, sum } from './lib.js';

/** The line at the bottom that says what one sees. */
export const say = (g, s, o = {}) => mid(g, s, 200, 280, { size: 16, bold: true, c: 'yellow', ...o });
export const same = (e, a, b) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a);
/** The edges of a path given as a string or list of names. */
export const along = (p) => [...p].slice(1).map((v, i) => [p[i], v]);
export const on = (p, e) => along(p).some(([a, b]) => same(e, a, b));
/** Places for a rooted tree: up maps each name to its parent (the root maps to null). [left, right, top, gap between rows]. */
export function placed(up, [l, r, t, gap], order = Object.keys(up)) {
  const kids = (v) => order.filter((x) => up[x] === v), root = order.find((v) => !up[v]), at = {}, leaves = []; const walk = (v, d) => { const k = kids(v); if (!k.length) leaves.push(v); k.forEach((x) => walk(x, d + 1)); at[v] = [0, t + d * gap]; }; walk(root, 0);
  const put = (v) => { const k = kids(v); k.forEach(put); at[v][0] = k.length ? (at[k[0]][0] + at[k.at(-1)][0]) / 2 : leaves.length > 1 ? l + ((r - l) * leaves.indexOf(v)) / (leaves.length - 1) : (l + r) / 2; }; put(root); return at;
}
export const treeEdges = (up) => Object.entries(up).filter((e) => e[1]).map(([v, p]) => [p, v]);
/** A graph that appears edge by edge as t goes from 0 to 1. */
export const grow = (g, at, E, t, o = {}) => net(g, at, E, { ...o, o: Math.min(1, t * 3), edge: (i, e) => ({ upto: step(t, i, E.length), ...(o.edge?.(i, e) ?? {}) }) });
/** A region: a rounded blob behind some vertices. */
export const blob = (g, pts, { r = 24, c = 'blue', o = 1, fill = 0.16 } = {}) => {
  if (o <= 0) return; const ring = pts.flatMap(([x, y]) => Array.from({ length: 14 }, (_, i) => [x + r * Math.cos((i * Math.PI) / 7), y + r * Math.sin((i * Math.PI) / 7)])).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const turn = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]), half = (P) => { const h = []; for (const p of P) { while (h.length > 1 && turn(h.at(-2), h.at(-1), p) <= 0) h.pop(); h.push(p); } return h.slice(0, -1); };
  g.poly([...half(ring), ...half([...ring].reverse())], { c, o, fill, w: 1.5 });
};
/** Laplacian of [i, j, weight] edges, and eigenvalues with vectors of a symmetric matrix by rotations, smallest first. */
export const laplace = (n, E) => { const M = Array.from({ length: n }, () => Array(n).fill(0)); E.forEach(([a, b, w = 1]) => { M[a][a] += w; M[b][b] += w; M[a][b] -= w; M[b][a] -= w; }); return M; };
export const eigen = (A) => { const n = A.length, U = [...A.keys()], M = A.map((r) => [...r]), V = U.map((i) => U.map((j) => +(i === j))); for (let s = 0; s < 30; s++) for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(M[p][q]) < 1e-12) continue; const t = 0.5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]), c = Math.cos(t), z = Math.sin(t); for (let k = 0; k < n; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = c * a - z * b; M[k][q] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = c * a - z * b; M[q][k] = z * a + c * b; } for (let k = 0; k < n; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = c * a - z * b; V[k][q] = z * a + c * b; } } return U.map((i) => ({ w: M[i][i], v: V.map((r) => r[i]) })).sort((a, b) => a.w - b.w); };
export const note = (g, s, x, y, o = {}) => plate(g, s, x, y, { size: 14, ...o });
