// Shared by the abstract algebra lessons. Everything is drawn in stage pixels, 400 x 300 with y downwards:
// a picture in the top 200 or so, and up to three written lines under it (row).
import { clamp, during, ease, mix, inkOn } from '../stage.js';
export { clamp, during, ease, mix };
export const range = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), mod = (a, m) => ((a % m) + m) % m, gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)), RAD = Math.PI / 180, whole = (x) => String(Math.round(x)).replace('-', '−'), up = (x, k) => (k === 0 ? 'e' : k === 1 ? x : `${x}^{${k}}`);
export const HUES = ['blue', 'yellow', 'green', 'pink', 'red', 'soft', '#b39ddb', '#f0a35e', '#4db6ac', '#c5e1a5', '#90a4ff', '#d4b483'];
export const slider = (id, label, min, max, step, value, format = whole) => ({ id, label, min, max, step, value, format });
export const hud = (g) => g.view([0, 400, 300, 0], true);
/** Written line i (0 to 2) under the picture; o is usually at(beat). */
export const row = (g, i, s, o = 1, c = 'ink', size = 15) => { hud(g); if (o > 0) g.tex(s, [16, 228 + 25 * i], { align: 'left', c, o, size }); };
export const rowC = (g, i, s, o = 1, c = 'yellow', size = 16) => { hud(g); if (o > 0) g.tex(s, [200, 228 + 25 * i], { c, o, size }); };
export const word = (g, s, x, y, o = {}) => { hud(g); g.text(s, [x, y], { size: 13, ...o }); }, math = (g, s, x, y, o = {}) => { hud(g); g.tex(s, [x, y], { size: 15, ...o }); };
/** Point at an angle (degrees, anticlockwise on screen) from a centre. */
export const pt = ([x, y], R, deg) => [x + R * Math.cos(deg * RAD), y - R * Math.sin(deg * RAD)];
/** Corners of a regular polygon, the first at the top, going anticlockwise. */
export const ring = (n, R, c, start = 90) => range(n, (i) => pt(c, R, start + (360 * i) / n));
export const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
// Rigid motions as 2 x 2 matrices in ordinary axes (y up), acting about a centre.
export const turnM = (d) => [Math.cos(d * RAD), -Math.sin(d * RAD), Math.sin(d * RAD), Math.cos(d * RAD)], mm = (a, b) => [a[0] * b[0] + a[1] * b[2], a[0] * b[1] + a[1] * b[3], a[2] * b[0] + a[3] * b[2], a[2] * b[1] + a[3] * b[3]];
/** Turning over about a line at angle d; t goes from 0 (nothing) to 1 (turned over). */
export const flipM = (d, t = 1) => mm(turnM(d), mm([1, 0, 0, Math.cos(Math.PI * t)], turnM(-d)));
export const act = (M, p, c) => { const x = p[0] - c[0], y = c[1] - p[1]; return [c[0] + M[0] * x + M[1] * y, c[1] - M[2] * x - M[3] * y]; };
/** A polygon with a letter just inside each corner, moved by M about c. */
export const card = (g, pts, c, M = [1, 0, 0, 1], { labels = [...'ABCDEFGH'], col = 'blue', o = 1, fill = 0.18, cols } = {}) => { hud(g); if (o <= 0) return; const q = pts.map((p) => act(M, p, c)); g.poly(q, { c: col, fill, o, w: 2.5 }); q.forEach((p, i) => { if (labels[i]) g.text(labels[i], lerp(p, c, 0.24), { c: cols?.[i] ?? 'ink', size: 14, bold: true, o }); }); };
/** A disc with a TeX name in it. */
export const node = (g, s, p, { r = 13, c = 'soft', o = 1, size = 13, fill = 0.25, tc = inkOn(c, fill), w = 2 } = {}) => { hud(g); if (o <= 0) return; g.dot(p, { c: 'back', r, o }); g.dot(p, { c, r, o: o * fill }); g.dot(p, { c, r, ring: true, o, w }); if (s !== '' && s !== undefined) g.tex(String(s), p, { size, c: tc, o }); };
/** An arrow from one node to another that stops short of both; bend curves it to its left. */
export const link = (g, a, b, { gap = 15, bend = 0, c = 'soft', o = 1, w = 2, upto = 1, head = true, dash } = {}) => { hud(g); if (o <= 0 || upto <= 0) return; const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [(b[1] - a[1]) / d, -(b[0] - a[0]) / d], q = (t) => { const p = lerp(a, b, t), k = 4 * bend * t * (1 - t); return [p[0] + n[0] * k, p[1] + n[1] * k]; }, t0 = gap / d, t1 = 1 - gap / d, e = t0 + (t1 - t0) * clamp(upto), pts = range(13, (i) => q(t0 + ((e - t0) * i) / 12)); if (e - t0 < 0.02) return; g.line(pts, { c, o, w, dash }); if (head) g.arrow(pts[9], pts[12], { c, o, w: Math.max(2, w) }); };
/** A dot that travels along a list of points as t goes from 0 to 1. */
export const along = (pts, t) => { const n = (pts.length - 1) * clamp(t), k = Math.min(pts.length - 2, Math.floor(n)); return pts.length < 2 ? pts[0] : lerp(pts[k], pts[k + 1], n - k); };
/** A multiplication table. mul[i][j] is an index; order lists the rows and columns; show(i, j) is 0..1; paint(value, i, j) a colour. names gives TeX. */
export const table = (g, mul, { x = 20, y = 16, s = 24, order = range(mul.length), cols = order, names, paint = (v) => HUES[v % HUES.length], show = () => 1, o = 1, fill = 0.45, size = 12, head = true, text = true } = {}) => {
  hud(g); if (o <= 0) return; const cell = (px, py, v, a, col, f) => { if (a <= 0) return; if (f > 0) g.rect(px + 1, py + 1, s - 2, s - 2, { c: col, w: 0, fill: f, o: a }); if (text && names) g.tex(names[v], [px + s / 2, py + s / 2], { size, o: a, c: inkOn(col, f) }); };
  if (head) { order.forEach((v, i) => cell(x, y + s * (i + 1), v, o, 'faint', 0.9)); cols.forEach((v, j) => cell(x + s * (j + 1), y, v, o, 'faint', 0.9)); }
  order.forEach((a, i) => cols.forEach((b, j) => cell(x + s * (j + 1), y + s * (i + 1), mul[a][b], o * clamp(show(i, j)), paint(mul[a][b], i, j), typeof fill === 'function' ? fill(i, j) : fill)));
};
/** A lattice of names joined by lines: nodes { id: [x, y, tex, colour?] }, edges [[low, high], ...]. */
export const hasse = (g, nodes, edges, { o = 1, r = 15, size = 13, lit = [], go = 1, c = 'soft', w = 2, look } = {}) => { hud(g); if (o <= 0) return; edges.forEach(([a, b], i) => { const p = nodes[a], q = nodes[b], on = lit.some(([x, y]) => (x === a && y === b) || (x === b && y === a)); g.line([p, q], { c: on ? 'yellow' : c, w: on ? 4 : w, o: o * (on ? 1 : 0.6) * clamp(go * edges.length - i) }); }); for (const [k, [x, y, s, col]] of Object.entries(nodes)) if (look?.(k)?.o < 1) g.dot([x, y], { c: 'back', r, o }); for (const [k, [x, y, s, col]] of Object.entries(nodes)) node(g, s, [x, y], { c: col ?? 'blue', r, size, o, ...(look?.(k) ?? {}) }); };
/** The dihedral multiplication on 0..2n-1, with r^i s^j at i + nj. */
export const dih = (n) => range(2 * n, (x) => range(2 * n, (y) => { const a = x % n, b = x >= n, c = y % n, d = y >= n; return mod(a + (b ? -c : c), n) + n * (b !== d ? 1 : 0); })), dihN = (n) => range(2 * n, (x) => { const i = x % n, j = x >= n; return i || j ? `${i ? up('r', i) : ''}${j ? 's' : ''}` : 'e'; });
export const cyclic = (n) => range(n, (a) => range(n, (b) => (a + b) % n));
export const Q8 = (() => { const m = (a, x, b, y) => { if (!x || !y) return [a * b, x + y]; if (x === y) return [-a * b, 0]; return [a * b * ((y - x + 3) % 3 === 1 ? 1 : -1), 6 - x - y]; }, all = range(8, (i) => [i % 2 ? -1 : 1, i >> 1]); return all.map(([a, x]) => all.map(([b, y]) => { const [s, z] = m(a, x, b, y); return 2 * z + (s < 0 ? 1 : 0); })); })(), Q8N = ['1', '-1', 'i', '-i', 'j', '-j', 'k', '-k'];
/** The subgroup some elements generate, and the cosets of H (aH, or Ha with right), as lists of indexes. Element 0 is the identity. */
export const span = (mul, gens) => { const s = new Set([0]); for (const x of s) for (const h of gens) s.add(mul[x][h]); return [...s].sort((a, b) => a - b); }, cosets = (mul, H, right = false) => { const left = new Set(range(mul.length)), out = []; for (const a of range(mul.length)) if (left.has(a)) { const c = H.map((h) => (right ? mul[h][a] : mul[a][h])); c.forEach((x) => left.delete(x)); out.push(c); } return out; };
/** The 12 or fewer elements of D_n on two rings: turns inside, turns followed by s outside. */
export const twoRings = (n, c, R1, R2) => [...range(n, (i) => pt(c, R1, 90 - (360 * i) / n)), ...range(n, (i) => pt(c, R2, 90 - (360 * i) / n))];
export const after = (p, q) => q.map((x) => p[x]), undo = (p) => { const q = []; p.forEach((x, i) => { q[x] = i; }); return q; };
export const cyc = (p) => { const seen = new Set(); let s = ''; p.forEach((_, i) => { if (seen.has(i)) return; const c = []; for (let x = i; !seen.has(x); x = p[x]) { seen.add(x); c.push(x + 1); } if (c.length > 1) s += `(${c.join('\\,')})`; }); return s || 'e'; };
// Solids: x to the right, y up, z towards the reader. Matrices are lists of three rows.
export const m3 = (a, b) => a.map((r) => [0, 1, 2].map((j) => r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j])), v3 = (a, v) => a.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
export const turn3 = ([x, y, z], deg) => { const l = Math.hypot(x, y, z), a = deg * RAD, c = Math.cos(a), s = Math.sin(a), t = 1 - c; x /= l; y /= l; z /= l; return [[t * x * x + c, t * x * y - s * z, t * x * z + s * y], [t * x * y + s * z, t * y * y + c, t * y * z - s * x], [t * x * z - s * y, t * y * z + s * x, t * z * z + c]]; };
export const VIEW = m3(turn3([1, 0, 0], 22), turn3([0, 1, 0], -30)), CUBE = range(8, (i) => [i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1]), CUBEF = [[4, 5, 7, 6], [1, 0, 2, 3], [5, 1, 3, 7], [0, 4, 6, 2], [6, 7, 3, 2], [0, 1, 5, 4]];
/** Where a point of space is drawn: [x, y, depth]. */
export const see = (p, c, s, M) => { const q = v3(VIEW, M ? v3(M, p) : p); return [c[0] + s * q[0], c[1] - s * q[1], q[2]]; };
/** A cube turned by M, faces towards the reader filled, hidden edges thin. */
export const cube = (g, c, s, M, { o = 1, cols = [], line = 'blue', fill = 0.16 } = {}) => { hud(g); if (o <= 0) return; const P = CUBE.map((v) => see(v, c, s, M)); const front = CUBEF.map((f) => { const [a, b, d] = f.map((i) => P[i]); return (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0; }); CUBEF.forEach((f, i) => { if (!front[i]) g.line([...f, f[0]].map((k) => P[k].slice(0, 2)), { c: 'faint', w: 1.5, o }); }); CUBEF.forEach((f, i) => { if (front[i]) g.poly(f.map((k) => P[k].slice(0, 2)), { c: line, fill: 0, w: 2, o }); if (front[i]) g.poly(f.map((k) => P[k].slice(0, 2)), { c: cols[i] ?? line, w: 0, fill: cols[i] ? 0.5 : fill, o }); }); return P; };
/** Strands from the dots above to p of them below. */
export const strands = (g, p, { x = 60, w = 280, y = 40, h = 110, go = 1, cols = HUES, o = 1, names = true, lw = 3 } = {}) => { hud(g); const n = p.length, X = (i) => x + (w * i) / (n - 1); p.forEach((q, i) => { const c = cols[i % cols.length], pts = range(21, (k) => { const t = k / 20; return [mix(X(i), X(q), ease(t)), y + h * t]; }); g.line(pts, { c, w: lw, o, upto: clamp(go) }); if (names) { g.text(String(i + 1), [X(i), y - 13], { size: 13, c, o }); g.text(String(q + 1), [X(q), y + h + 13], { size: 13, c, o: o * clamp(go * 3 - 2) }); } }); };
/** Every place where two strands cross, as [x, y]. */
export const crossings = (p, { x = 60, w = 280, y = 40, h = 110 } = {}) => { const n = p.length, X = (i) => x + (w * i) / (n - 1), out = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (p[i] > p[j]) { const u = (j - i) / (j - i + p[i] - p[j]); let a = 0, b = 1; for (let k = 0; k < 30; k++) { const m = (a + b) / 2; if (ease(m) < u) a = m; else b = m; } out.push([mix(X(i), X(p[i]), u), y + h * a]); } return out; };
// Where a picture has to jump (a new choice, or the reader's own settings), the old one fades out and the new one in.
const SLOT = { line: 1, poly: 1, rect: 4, dot: 1, circle: 2, arrow: 2, plot: 3, area: 3, grid: 1, text: 2, tex: 2, bars: 1, cells: 2, node: 2, axes: 0 };
const faded = (g, f) => new Proxy(g, { get: (o, k) => (k in SLOT ? (...a) => { a[SLOT[k]] = { ...a[SLOT[k]], o: (a[SLOT[k]]?.o ?? 1) * f }; return o[k](...a); } : o[k]) });
/** Every lesson crossfades into its last beat, and into the beats listed in fade, unless own is true. */
export const films = (set) => Object.fromEntries(Object.entries(set).map(([n, { fade = [], own, draw, ...L }]) => { const jumps = [...fade, ...(own ? [] : [L.beats.length - 1])]; return [n, { ...L, draw(g, at, v) { const i = jumps.find((k) => at(k) > 0 && at(k) < 1); if (i === undefined) return draw(g, at, v); const t = at(i), on = t >= 0.5; return draw(faded(g, on ? 2 * t - 1 : 1 - 2 * t), (k) => (k === i ? (on ? 1 : 0) : at(k)), v); } }]; }));
