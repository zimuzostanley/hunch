// Surfaces glued from polygons, really built: a map is a list of darts (sides with a direction), alpha turns a dart round,
// sigma goes to the next dart to the left at the same corner. Corners, sides and polygons are then counted as orbits.
import { assert, range } from './kit.js';

const back = (p) => { const q = Array(p.length); p.forEach((x, i) => { q[x] = i; }); return q; };
const orbits = (p) => { const of = Array(p.length).fill(-1), size = []; p.forEach((_, i) => { if (of[i] >= 0) return; let j = i, n = 0; while (of[j] < 0) { of[j] = size.length; n++; j = p[j]; } size.push(n); }); return { of, size }; };
/** The next side of the polygon on the left of a dart. */
const faces = ({ a, s }) => { const r = back(s); return a.map((x) => r[x]); };
/** From functions on pairs (dart, kind) with kinds 0..k-1. */
const build = (n, k, a, s) => { const id = ([d, c]) => d * k + c, all = range(n * k, (i) => [Math.floor(i / k), i % k]); return { a: all.map(([d, c]) => id(a(d, c))), s: all.map(([d, c]) => id(s(d, c))) }; };

/** Corners, polygons and genus, and the polygons that meet at a corner (the same at all of them). */
export const count = (m) => { const n = m.a.length, V = orbits(m.s), F = orbits(faces(m)), seen = new Set([0]), todo = [0]; m.a.forEach((x, i) => assert.ok(m.a[x] === i && x !== i)); while (todo.length) { const d = todo.pop(); for (const e of [m.a[d], m.s[d]]) if (!seen.has(e)) { seen.add(e); todo.push(e); } } assert.equal(seen.size, n, 'one piece'); const at = V.size.map(() => []); range(n, (d) => at[V.of[d]].push(F.size[F.of[d]])); const type = new Set(at.map((x) => x.sort((p, q) => p - q).join())); assert.equal(type.size, 1, 'all corners alike'); return { V: V.size.length, F: F.size, type: [...type][0], chi: V.size.length - n / 2 + F.size.length }; };

export const dual = (m) => ({ a: m.a, s: faces(m) });
/** A new corner on the middle of each side. */
export const medial = ({ a, s }) => { const r = back(s); return build(a.length, 2, (d, c) => [d, 1 - c], (d, c) => (c === 0 ? [r[d], 1] : [a[s[d]], 0])); };
/** Cut the corners off. */
export const truncate = ({ a, s }) => { const r = back(s); return build(a.length, 3, (d, c) => (c === 0 ? [a[d], 0] : c === 1 ? [s[d], 2] : [r[d], 1]), (d, c) => [d, (c + 1) % 3]); };
/** Pull the polygons apart, with a square for each side. */
export const expand = ({ a, s }) => { const r = back(s); return build(a.length, 4, (d, c) => [[r[d], 3], [r[a[d]], 2], [a[s[d]], 1], [s[d], 0]][c], (d, c) => [d, (c + 1) % 4]); };
/** Both: cut the corners and the sides off. Kinds 0-2 left of the dart, 3-5 right of it. */
export const bevel = ({ a, s }) => { const r = back(s); return build(a.length, 6, (d, c) => [[d, 3], [a[d], 4], [s[d], 5], [d, 0], [a[d], 1], [r[d], 2]][c], (d, c) => [d, [1, 2, 0, 5, 3, 4][c]]); };
/** Pull apart and turn, with two triangles for each side. */
export const snub = ({ a, s }) => { const r = back(s), f = faces({ a, s }), b = back(f); return build(a.length, 5, (d, c) => [[r[d], 4], [a[d], 1], [f[d], 3], [b[d], 2], [s[d], 0]][c], (d, c) => [d, (c + 1) % 5]); };
export const OPS = [(m) => m, medial, truncate, expand, bevel, snub];

/** From lists of corners round each polygon, for solids: every side is passed once in each direction. */
export const fromFaces = (L) => { const D = L.flatMap((f) => f.map((u, i) => [u, f[(i + 1) % f.length]])), at = new Map(D.map((d, i) => [d.join(), i])), a = D.map(([u, v]) => at.get(`${v},${u}`)), next = []; let k = 0; for (const f of L) { f.forEach((_, i) => { next[k + i] = k + ((i + 1) % f.length); }); k += f.length; } /* next = r a, so r = next a and s is its inverse */ return { a, s: back(a.map((x) => next[x])) }; };
/** One polygon with 2n sides, each glued to the opposite one. */
export const opposite = (n) => dual({ a: range(2 * n, (i) => (i + n) % (2 * n)), s: range(2 * n, (i) => (i + 1) % (2 * n)) });
/** n black and n white corners, each black one joined to each white one, all turning the same way. */
export const pairs = (n) => { const id = (i, j, c) => 2 * (i * n + j) + c; return { a: range(2 * n * n, (d) => d ^ 1), s: range(2 * n * n, (d) => { const e = d >> 1, i = Math.floor(e / n), j = e % n; return d & 1 ? id((i + 1) % n, j, 1) : id(i, (j + 1) % n, 0); }) }; };
/** Two corners joined by n sides, a ball cut into n slices. */
export const slices = (n) => ({ a: range(2 * n, (d) => d ^ 1), s: range(2 * n, (d) => (d & 1 ? 2 * (((d >> 1) + n - 1) % n) + 1 : 2 * (((d >> 1) + 1) % n))) });

/** k copies of the surface, cut along a loop that does not cut it apart and glued one to the next. */
export const cover = (m, k) => { if (k === 1) return m; const n = m.a.length, V = orbits(m.s), F = orbits(faces(m)), tree = Array(n).fill(false), seen = new Set([V.of[0]]); let grow = true; while (grow) { grow = false; for (let d = 0; d < n; d++) { const u = V.of[d], v = V.of[m.a[d]]; if (seen.has(u) && !seen.has(v)) { seen.add(v); tree[d] = tree[m.a[d]] = true; grow = true; } } }
  /* a tree of polygons across the other sides; into[f] is the dart whose left side is the parent and whose back side is f */
  const into = F.size.map(() => -1), got = new Set([F.of[0]]), co = Array(n).fill(false); grow = true; while (grow) { grow = false; for (let d = 0; d < n; d++) { const u = F.of[d], v = F.of[m.a[d]]; if (!tree[d] && got.has(u) && !got.has(v)) { got.add(v); into[v] = d; co[d] = co[m.a[d]] = true; grow = true; } } }
  const x = range(n).find((d) => !tree[d] && !co[d]); assert.ok(x !== undefined, 'a ball has no such loop'); const w = Array(n).fill(0), pass = (d, by) => { w[d] += by; w[m.a[d]] -= by; }; pass(x, 1); for (let f = F.of[m.a[x]]; into[f] >= 0; f = F.of[into[f]]) pass(into[f], -1); for (let f = F.of[x]; into[f] >= 0; f = F.of[into[f]]) pass(into[f], 1);
  const id = (d, i) => d * k + (((i % k) + k) % k), all = range(n * k, (y) => [Math.floor(y / k), y % k]); return { a: all.map(([d, i]) => id(m.a[d], i + w[d])), s: all.map(([d, i]) => id(m.s[d], i)) }; };

const key = (t) => [...t].sort((p, q) => p - q).join();
let known = null;
/** All corner types that can be built here, each with the map and the Euler number of its smallest surface. */
const catalogue = () => { if (known) return known; known = new Map(); const put = (m) => { const c = count(m), k = `${c.type}|${c.chi}`; if (!known.has(k)) known.set(k, { m, ...c }); return c; };
  const tetra = fromFaces([[0, 1, 2], [0, 3, 1], [0, 2, 3], [1, 3, 2]]), octa = medial(tetra), ico = snub(tetra);
  for (const m of [tetra, octa, dual(octa), ico, dual(ico)]) for (const f of OPS) put(f(m));
  for (const n of [3, 5, 6, 8, 9, 10, 12]) { put(truncate(slices(n))); put(fromFaces([range(n), range(n, (i) => 2 * n - 1 - i), ...range(n, (i) => [(i + 1) % n, i, n + i]), ...range(n, (i) => [n + i, n + ((i + 1) % n), (i + 1) % n])])); }
  const first = [2, 3, 5, 6].map((g) => opposite(2 * g)).concat([2, 4, 7].map((g) => opposite(2 * g + 1)), [4, 5, 6].map(pairs)), small = (m) => m.a.length < 1500;
  const regular = first.concat(first.flatMap((m) => [m, dual(m)]).flatMap((m) => [medial(m), truncate(m)]).filter((m) => small(m) && new Set(orbits(faces(m)).size).size === 1));
  for (const b of regular) for (const m of [b, dual(b)]) for (const f of OPS) put(f(m)); return known; };
const built = new Map();
/** Build the surface of this genus with these polygons at each corner. Counts of corners and of polygons with p sides. */
export const surface = (type, genus) => { const t = key(type), tag = `${t}|${genus}`; if (built.has(tag)) return built.get(tag); let hit = null; for (const [k, c] of catalogue()) { if (!k.startsWith(`${t}|`)) continue; const q = genus === 0 ? (c.chi === 2 ? 1 : 0) : (2 - 2 * genus) / c.chi; if (c.chi === 0 || q < 1 || q % 1) continue; const x = count(cover(c.m, q)); assert.equal(x.type, t); assert.equal(x.chi, 2 - 2 * genus); hit = x; break; } built.set(tag, hit); return hit; };
