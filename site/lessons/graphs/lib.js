// Drawing and working-out helpers shared by the graph lessons. Everything drawn is computed from the graph on screen.
// All lessons work in stage pixels: x 0 to 400, y 0 to 300 downwards.
import { during, mix, INK } from '../stage.js';

export const px = (g) => g.view([0, 400, 300, 0], true);
/** Item i of n inside one progress t: each starts as the one before ends. */
export const seg = (t, i, n) => during(t, i / n, (i + 1) / n);
export const range = (n) => Array.from({ length: Math.max(0, n) }, (_, i) => i), sum = (a) => a.reduce((x, y) => x + y, 0);
const rgb = (c) => { const h = INK[c] ?? c; return h[0] === '#' ? [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) : h.match(/[\d.]+/g).map(Number); };
/** One colour turning into another. */
export const tint = (a, b, t) => (t <= 0 ? a : t >= 1 ? b : `rgb(${mix(rgb(a), rgb(b), t).map(Math.round).join(',')})`);
export const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const between = (a, b, r = 15, s = r) => { const d = far(a, b) || 1; return [mix(a, b, Math.min(0.5, r / d)), mix(b, a, Math.min(0.5, s / d))]; };
export const link = (g, a, b, o = {}) => g.line([a, b], { c: 'soft', w: 2, ...o });
export const arrow = (g, a, b, o = {}) => { const [p, q] = between(a, b, o.r ?? 15); g.arrow(p, q, { c: 'soft', w: 2, ...o }); };
/** A bent path from a to b, its middle h pixels off the straight line. */
export const bend = (a, b, h, n = 24) => { const d = far(a, b) || 1, m = [(a[0] + b[0]) / 2 + (h * 2 * (b[1] - a[1])) / d, (a[1] + b[1]) / 2 - (h * 2 * (b[0] - a[0])) / d]; return range(n + 1).map((i) => { const t = i / n; return mix(mix(a, m, t), mix(m, b, t), t); }); };
export const curve = (g, a, b, h, o = {}) => { const P = bend(a, b, h); g.line(P, { c: 'soft', w: 2, ...o }); if (o.head && (o.upto ?? 1) > 0.98) g.arrow(P[19], P[24], { c: 'soft', w: 2, ...o, upto: 1 }); };
/** Words beside the middle of an edge, `by` pixels off it. */
export const beside = (g, s, a, b, o = {}) => { const d = far(a, b) || 1, k = o.by ?? 11, t = o.at ?? 0.5; g.text(String(s), [mix(a[0], b[0], t) + (k * (b[1] - a[1])) / d, mix(a[1], b[1], t) - (k * (b[0] - a[0])) / d], { size: 13, c: 'soft', ...o }); };
export const node = (g, s, p, o = {}) => g.node(s, p, { r: 13, ...o });
export const say = (g, s, x, y, o = {}) => g.text(s, [x, y], { size: 13, ...o });
/** Neighbours of u in an undirected edge list: [[v, weight], ...]. */
export const near = (E, u) => E.flatMap(([a, b, w = 1]) => (a === u ? [[b, w]] : b === u ? [[a, w]] : []));
/** A dot running along a path of points. */
export const runner = (g, pts, t, o = {}) => { if (t <= 0 || t >= 1) return; const x = t * (pts.length - 1), k = Math.floor(x); g.dot(mix(pts[k], pts[Math.min(k + 1, pts.length - 1)], x - k), { r: 6, c: 'ink', ...o }); };
/** Breadth-first search: distances d, parents up, order q. */
export const hops = (E, s, next = (u) => near(E, u).map((e) => e[0]).sort()) => { const d = { [s]: 0 }, up = {}, q = [s]; for (const u of q) for (const v of next(u)) if (!(v in d)) { d[v] = d[u] + 1; up[v] = u; q.push(v); } return { d, up, q }; };
export const back = (up, v) => { const p = [v]; while (up[p[0]] !== undefined) p.unshift(up[p[0]]); return p; };
export const kruskal = (E) => { const c = {}, f = (x) => (c[x] === undefined ? x : f(c[x])); return [...E].sort((a, b) => a[2] - b[2]).filter(([a, b]) => { const x = f(a), y = f(b); if (x !== y) c[x] = y; return x !== y; }); };
export const pieces = (V, E) => { const left = new Set(V), out = []; for (const v of V) if (left.has(v)) { const c = hops(E, v).q; c.forEach((x) => left.delete(x)); out.push(c); } return out; };
export const perms = (a) => (a.length ? a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])) : [[]]);
/** Largest flow from s to t over arcs [a, b, capacity], from `start` if given: flows f, reachable side, size. */
export const maxflow = (E, s, t, start) => { const f = start ? [...start] : E.map(() => 0); for (;;) { const from = { [s]: null }, q = [s]; for (const u of q) E.forEach(([a, b, c], i) => { if (a === u && f[i] < c && !(b in from)) { from[b] = [i, 1, u]; q.push(b); } if (b === u && f[i] > 0 && !(a in from)) { from[a] = [i, -1, u]; q.push(a); } }); if (!(t in from)) return { f, side: q, size: sum(E.map((e, i) => (e[0] === s ? f[i] : e[1] === s ? -f[i] : 0))) }; const path = []; for (let u = t; from[u]; u = from[u][2]) path.push(from[u]); const k = Math.min(...path.map(([i, d]) => (d > 0 ? E[i][2] - f[i] : f[i]))); path.forEach(([i, d]) => { f[i] += d * k; }); } };
export const two = (x) => x.toFixed(2).replace('-', '−'), one = (x) => (Math.round(x * 10) / 10).toFixed(1).replace(/\.0$/, '').replace('-', '−');
export const letter = (i) => 'ABCDEFGHIJKLMNOP'[i];
export const slide = (id, label, min, max, value, step = 1, format) => ({ id, label, min, max, value, step, ...(format ? { format } : {}) });
/** One lesson: a beat is its words, or [words, seconds of movement]. draw(g, at, v) already has pixel coordinates. */
export const film = (title, beats, controls, draw, more = {}) => ({ title, view: [0, 400, 300, 0], stretch: true, beats: beats.map((b) => (Array.isArray(b) ? { say: b[0], move: b[1] } : { say: b })), ...(controls ? { controls } : {}), draw: (g, at, v) => { px(g); draw(g, at, v); }, ...more });
