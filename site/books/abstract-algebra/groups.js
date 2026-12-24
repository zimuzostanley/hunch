// A small engine for finite groups. Permutations are arrays on 0..n-1 and compose right to left.
// A group is { size, mul, inv, names, ord }, elements are 0..size-1 and 0 is the identity.
import { gcd, lcm, mod, range, uniq } from './lib.js';

// ---------- Permutations
export const after = (p, q) => q.map((x) => p[x]), undo = (p) => { const q = []; p.forEach((x, i) => { q[x] = i; }); return q; }, idp = (n) => range(n), samep = (p, q) => p.every((x, i) => x === q[i]);
export const cycles = (p) => { const seen = new Set(), out = []; p.forEach((_, i) => { if (seen.has(i)) return; const c = []; for (let x = i; !seen.has(x); x = p[x]) { seen.add(x); c.push(x); } out.push(c); }); return out; };
export const fromCycles = (n, cs) => cs.reduceRight((q, c) => after(range(n, (x) => { const i = c.indexOf(x); return i < 0 ? x : c[(i + 1) % c.length]; }), q), idp(n));
/** Cycle notation from 1, fixed points left out: TeX and plain. */
export const cyc = (p) => cycles(p).filter((c) => c.length > 1).map((c) => `(${c.map((x) => x + 1).join('\\,')})`).join('') || 'e', cycText = (p) => cyc(p).replaceAll('\\,', ' '), one = (c) => `(${c.map((x) => x + 1).join('\\,')})`;
export const type = (p) => cycles(p).map((c) => c.length).sort((a, b) => b - a), ordp = (p) => type(p).reduce(lcm, 1), sign = (p) => (-1) ** (p.length - cycles(p).length), powp = (p, k) => { let q = idp(p.length); for (let i = 0; i < mod(k, ordp(p)); i++) q = after(p, q); return q; };
export const randp = (r, n) => { const a = range(n); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** A random permutation with these cycle lengths. */
export const ofType = (r, t) => { const a = randp(r, t.reduce((x, y) => x + y, 0)), cs = []; let k = 0; for (const l of t) { cs.push(a.slice(k, k + l)); k += l; } return fromCycles(a.length, cs); };
export const partitions = (n, max = n) => (n === 0 ? [[]] : range(Math.min(n, max), (i) => Math.min(n, max) - i).flatMap((k) => partitions(n - k, k).map((p) => [k, ...p])));
/** The number of permutations that commute with one of this type. */
export const centr = (t) => uniq(t).reduce((m, k) => { const c = t.filter((x) => x === k).length; let f = 1; for (let i = 2; i <= c; i++) f *= i; return m * k ** c * f; }, 1);

// ---------- Groups
export const closure = (gens, op, id, key = String, cap = 5000) => { const all = [id], at = new Map([[key(id), 0]]); for (let i = 0; i < all.length && all.length <= cap; i++) for (const g of gens) { const x = op(all[i], g), k = key(x); if (!at.has(k)) { at.set(k, all.length); all.push(x); } } return { all, at }; };
export const make = (all, op, names, key = String) => { const at = new Map(all.map((x, i) => [key(x), i])), mul = all.map((a) => all.map((b) => at.get(key(op(a, b))))), inv = mul.map((r) => r.indexOf(0)), ord = all.map((_, i) => { let k = 1, x = i; while (x) { x = mul[x][i]; k++; } return k; }); return { size: all.length, all, mul, inv, ord, names: names ?? all.map(String) }; };
const memo = (f) => { const m = new Map(); return (...a) => { const k = a.join(); if (!m.has(k)) m.set(k, f(...a)); return m.get(k); }; };
export const permGroup = (n, gens) => { const { all } = closure(gens, (a, g) => after(a, g), idp(n)); return make(all, after, all.map(cyc)); };
export const rs = (i, j) => (i || j ? `${i ? (i === 1 ? 'r' : `r^{${i}}`) : ''}${j ? 's' : ''}` : 'e');
/** r^i s^j is element i + nj. s r = r^{-1} s. */
export const D = memo((n) => { const all = range(2 * n, (k) => [k % n, Math.floor(k / n)]); return make(all, ([a, b], [c, d]) => [mod(a + (b ? -c : c), n), (b + d) % 2], all.map(([i, j]) => rs(i, j))); });
export const Cy = memo((n) => make(range(n), (a, b) => (a + b) % n, range(n, String)));
export const Q8 = memo(() => { const t = { 11: [-1, 0], 22: [-1, 0], 33: [-1, 0], 12: [1, 3], 23: [1, 1], 31: [1, 2], 21: [-1, 3], 32: [-1, 1], 13: [-1, 2] }, all = [[1, 0], [-1, 0], [1, 1], [-1, 1], [1, 2], [-1, 2], [1, 3], [-1, 3]]; return make(all, ([a, x], [b, y]) => { if (!x || !y) return [a * b, x + y]; const [s, z] = t[`${x}${y}`]; return [a * b * s, z]; }, all.map(([s, x]) => `${s < 0 ? '-' : ''}${['1', 'i', 'j', 'k'][x]}`)); });
export const S = memo((n) => permGroup(n, n < 2 ? [] : [fromCycles(n, [[0, 1]]), fromCycles(n, [range(n)])])), A = memo((n) => permGroup(n, range(n - 2, (i) => fromCycles(n, [[0, 1, i + 2]]))));
export const times = (G, H) => { const all = range(G.size * H.size, (k) => [Math.floor(k / H.size), k % H.size]); return make(all, ([a, b], [c, d]) => [G.mul[a][c], H.mul[b][d]], all.map(([a, b]) => `(${G.names[a]}, ${H.names[b]})`)); };
/** The least set holding gens and closed under the product. */
export const gen = (G, gens) => { const s = new Set([0]), q = [0]; for (const x of q) for (const g of gens) { const y = G.mul[x][g]; if (!s.has(y)) { s.add(y); q.push(y); } } return [...s].sort((a, b) => a - b); };
const subs = new WeakMap();
/** Every subgroup, smallest first. */
export const subgroups = (G) => { if (subs.has(G)) return subs.get(G); const seen = new Map(), add = (H) => { const k = H.join(); if (seen.has(k)) return false; seen.set(k, H); return true; }; add([0]); const cyclic = uniq(range(G.size, (g) => gen(G, [g]).join())).map((s) => s.split(',').map(Number)); let next = cyclic.filter((H) => add(H)); while (next.length) { const more = []; for (const H of next) for (const Z of cyclic) { const J = Z.every((x) => H.includes(x)) ? null : gen(G, [...H, ...Z]); if (J && add(J)) more.push(J); } next = more; } const out = [...seen.values()].sort((a, b) => a.length - b.length); subs.set(G, out); return out; };
export const conj = (G, g, x) => G.mul[G.mul[g][x]][G.inv[g]], isNormal = (G, H) => { const s = new Set(H); return range(G.size).every((g) => H.every((h) => s.has(conj(G, g, h)))); };
export const abelian = (G) => G.mul.every((r, i) => r.every((x, j) => x === G.mul[j][i])), centre = (G) => range(G.size).filter((x) => range(G.size).every((y) => G.mul[x][y] === G.mul[y][x])), centraliser = (G, x) => range(G.size).filter((y) => G.mul[x][y] === G.mul[y][x]);
export const classes = (G) => { const left = new Set(range(G.size)), out = []; for (const x of left) { const c = uniq(range(G.size).map((g) => conj(G, g, x))).sort((a, b) => a - b); c.forEach((y) => left.delete(y)); out.push(c); } return out; };
export const cosets = (G, H, right = false) => { const left = new Set(range(G.size)), out = []; for (const x of range(G.size)) if (left.has(x)) { const c = H.map((h) => (right ? G.mul[h][x] : G.mul[x][h])).sort((a, b) => a - b); c.forEach((y) => left.delete(y)); out.push(c); } return out; };
export const quotient = (G, N) => { const cs = cosets(G, N), of = []; cs.forEach((c, i) => c.forEach((x) => { of[x] = i; })); const mul = cs.map((a) => cs.map((b) => of[G.mul[a[0]][b[0]]])); return { ...make(range(cs.length), (a, b) => mul[a][b]), of, cs }; };
export const comm = (G, a, b) => G.mul[G.mul[a][b]][G.mul[G.inv[a]][G.inv[b]]], derived = (G, H = range(G.size)) => gen(G, uniq(H.flatMap((a) => H.map((b) => comm(G, a, b)))));
export const sub = (G, H) => make(H, (a, b) => G.mul[a][b], H.map((x) => G.names[x]));
export const census = (G) => { const c = {}; for (const o of G.ord) c[o] = (c[o] ?? 0) + 1; return c; };
/** A name for a group of order up to 15 (and a few beyond), from facts that settle it at those sizes. */
export const nameOf = (G) => { const n = G.size, c = census(G), t = c[2] ?? 0, ab = abelian(G); if (n === 1) return '1'; if (c[n]) return `C_{${n}}`; if (ab) { if (n === 4) return 'C_2 \\times C_2'; if (n === 8) return c[4] ? 'C_4 \\times C_2' : 'C_2 \\times C_2 \\times C_2'; if (n === 9) return 'C_3 \\times C_3'; if (n === 12) return 'C_6 \\times C_2'; return null; } if (n === 6) return 'S_3'; if (n === 8) return t === 1 ? 'Q_8' : 'D_4'; if (n === 10 || n === 14) return `D_{${n / 2}}`; if (n === 12) return t === 3 ? 'A_4' : t === 7 ? 'D_6' : '\\mathrm{Dic}_3'; if (n === 24 && t === 9 && c[3] === 8) return 'S_4'; return null; };
export { gcd };
