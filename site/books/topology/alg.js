// Algebra that a program can finish: gluing words and surfaces, words in free groups, permutations, whole-number matrices.
import { gcd, int, mod, pick, range, shuffle, sum } from './lib.js';

// ---------- Words. 1 is a, -1 is its inverse, 2 is b, and so on.
export const ABC = 'abcdefghijklmnop';
export const wordTex = (w, L = ABC) => { if (!w.length) return '1'; const out = []; for (const x of w) { const l = L[Math.abs(x) - 1], e = Math.sign(x), t = out.at(-1); if (t && t[0] === l && Math.sign(t[1]) === e) t[1] += e; else out.push([l, e]); } return out.map(([l, e]) => (e === 1 ? l : `${l}^{${e}}`)).join(' '); };
/** The same without squares: every edge of a polygon by itself. */
export const edgesTex = (w, L = ABC) => w.map((x) => `${L[Math.abs(x) - 1]}${x < 0 ? '^{-1}' : ''}`).join(' ');
export const reduce = (w) => { const o = []; for (const x of w) if (o.at(-1) === -x) o.pop(); else o.push(x); return o; }, inv = (w) => [...w].reverse().map((x) => -x), mul = (...ws) => reduce(ws.flat()), conj = (g, w) => mul(g, w, inv(g));
export const cyclic = (w) => { let c = reduce(w); while (c.length > 1 && c[0] === -c.at(-1)) c = c.slice(1, -1); return c; };
export const freeWord = (r, n, k) => { const o = []; while (o.length < n) { const x = int(r, 1, k) * (r() < 0.5 ? -1 : 1); if (o.at(-1) !== -x) o.push(x); } return o; };
/** Exponent sums: the word in the abelianised group. */
export const exps = (w, k) => range(k, (i) => sum(w.map((x) => (Math.abs(x) === i + 1 ? Math.sign(x) : 0))));

// ---------- Gluing polygons. words: one closed word per polygon; a letter that occurs once is a free edge.
const finder = () => { const p = {}; const f = (x) => (p[x] === undefined || p[x] === x ? (p[x] ??= x) : (p[x] = f(p[x]))); f.join = (x, y) => { p[f(x)] = f(y); }; return f; };
export const glued = (...words) => {
  const f = finder(), ends = {}, id = (k, i) => `${k}.${i}`, uses = {}; words.forEach((w, k) => w.forEach((x, i) => { const a = id(k, i), b = id(k, (i + 1) % w.length), [t, h] = x > 0 ? [a, b] : [b, a], l = Math.abs(x); f(a); f(b); (uses[l] ??= []).push(Math.sign(x)); if (ends[l]) { f.join(ends[l][0], t); f.join(ends[l][1], h); } else ends[l] = [t, h]; }));
  const V = new Set(words.flatMap((w, k) => w.map((_, i) => f(id(k, i))))).size, E = Object.keys(uses).length, F = words.length, free = Object.keys(uses).filter((l) => uses[l].length === 1), g = finder(); free.forEach((l) => g.join(f(ends[l][0]), f(ends[l][1]))); const b = new Set(free.map((l) => g(f(ends[l][0])))).size;
  // Orientable: signs for the polygons such that every paired letter occurs once each way.
  const on = words.map(() => 0); let ok = true, pieces = 0; for (let s = 0; s < F; s++) { if (on[s]) continue; pieces++; on[s] = 1; const q = [s]; while (q.length) { const k = q.pop(); words[k].forEach((x) => words.forEach((w, m) => w.forEach((y) => { if (Math.abs(x) !== Math.abs(y)) return; const same = k === m, both = same && x === y && w.filter((z) => Math.abs(z) === Math.abs(x)).length === 2 && w.filter((z) => z === x).length === 2; if (both) ok = false; if (same) return; const need = x === y ? -on[k] : on[k]; if (!on[m]) { on[m] = need; q.push(m); } else if (on[m] !== need) ok = false; }))); } }
  const classes = words.map((w, k) => w.map((_, i) => f(id(k, i)))); return { V, E, F, chi: V - E + F, b, ok, pieces, classes };
};
/** Name of a compact connected surface: orientable?, Euler characteristic, boundary circles. */
export const surfName = ({ ok, chi, b = 0 }) => { const c = chi + b, holes = b ? ` with ${b === 1 ? 'one disc' : `${b} discs`} removed` : ''; if (ok) { const g = (2 - c) / 2; if (g === 0) return b === 0 ? 'the sphere' : b === 1 ? 'the disc' : b === 2 ? 'the cylinder' : `the sphere${holes}`; return (g === 1 ? 'the torus' : `the sphere with ${g} handles`) + holes; } const k = 2 - c; if (k === 1 && b === 1) return 'the Möbius band'; return (k === 1 ? 'the projective plane' : k === 2 ? 'the Klein bottle' : `the sum of ${k} projective planes`) + holes; };
export const genus = ({ ok, chi, b = 0 }) => (ok ? (2 - chi - b) / 2 : 2 - chi - b);
/** A random closed word with n letters, each twice; p is the chance that a pair has the same sign. */
export const pairing = (r, n, p = 0.3) => { const w = shuffle(r, range(2 * n, (i) => (i % n) + 1)), seen = {}, name = {}; let k = 0; return w.map((x) => { name[x] ??= ++k; if (seen[x] === undefined) { seen[x] = 1; return name[x]; } return r() < p ? name[x] : -name[x]; }); };

// ---------- Permutations of 0 .. n-1 as lists of images. Products from left to right: first p, then q.
export const idp = (n) => range(n), then = (p, q) => p.map((x) => q[x]), back = (p) => { const q = []; p.forEach((x, i) => { q[x] = i; }); return q; }, cycles = (p) => { const s = new Set(), o = []; p.forEach((_, i) => { if (s.has(i)) return; const c = []; for (let x = i; !s.has(x); x = p[x]) { s.add(x); c.push(x); } o.push(c); }); return o; };
export const cycTex = (p) => cycles(p).filter((c) => c.length > 1).map((c) => `(${c.map((x) => x + 1).join('\\,')})`).join('') || '1', cycPlain = (p) => cycles(p).filter((c) => c.length > 1).map((c) => `(${c.map((x) => x + 1).join(' ')})`).join('') || '1';
export const randPerm = (r, n) => shuffle(r, range(n)), along = (w, gens) => (x) => w.reduce((y, l) => (l > 0 ? gens[l - 1][y] : gens[-l - 1].indexOf(y)), x);
/** Orbits of 0 .. n-1 under a list of permutations. */
export const orbits = (n, gens) => { const f = finder(); range(n, f); gens.forEach((p) => p.forEach((y, x) => f.join(x, y))); const m = new Map(); range(n, (x) => m.set(f(x), [...(m.get(f(x)) ?? []), x])); return [...m.values()]; };
export const order = (p) => cycles(p).reduce((o, c) => (o * c.length) / gcd(o, c.length), 1);
/** Every element of the group generated, as lists; stops at max. */
export const generate = (n, gens, max = 200) => { const seen = new Map([[idp(n).join(), idp(n)]]), q = [idp(n)]; while (q.length) { const p = q.pop(); for (const g of gens) { const x = then(p, g), k = x.join(); if (!seen.has(k)) { seen.set(k, x); q.push(x); if (seen.size > max) return null; } } } return [...seen.values()]; };

// ---------- Whole-number matrices
export const matMul = (A, B) => A.map((r) => B[0].map((_, j) => sum(r.map((x, k) => x * B[k][j])))), transpose = (A) => A[0].map((_, j) => A.map((r) => r[j])), eye = (n) => range(n, (i) => range(n, (j) => (i === j ? 1 : 0)));
export const det = (M) => (M.length === 0 ? 1 : M.length === 1 ? M[0][0] : sum(M[0].map((x, j) => (x ? (j % 2 ? -1 : 1) * x * det(M.slice(1).map((r) => r.filter((_, i) => i !== j))) : 0)))), trace = (M) => sum(M.map((r, i) => r[i]));
/** The invariant factors d1 | d2 | ... (positive, zeros left out). */
export const smith = (M) => {
  const A = M.map((r) => [...r]), m = A.length, n = A[0]?.length ?? 0, out = []; let t = 0;
  while (t < m && t < n) { let p = null; for (let i = t; i < m; i++) for (let j = t; j < n; j++) if (A[i][j] && (!p || Math.abs(A[i][j]) < Math.abs(A[p[0]][p[1]]))) p = [i, j]; if (!p) break; [A[t], A[p[0]]] = [A[p[0]], A[t]]; for (const r of A) [r[t], r[p[1]]] = [r[p[1]], r[t]];
    let clean = true; const d = A[t][t]; for (let i = t + 1; i < m; i++) { const q = Math.floor(A[i][t] / d); if (q) for (let j = t; j < n; j++) A[i][j] -= q * A[t][j]; if (A[i][t]) clean = false; } for (let j = t + 1; j < n; j++) { const q = Math.floor(A[t][j] / d); if (q) for (let i = t; i < m; i++) A[i][j] -= q * A[i][t]; if (A[t][j]) clean = false; } if (!clean) continue;
    let bad = -1; for (let i = t + 1; i < m && bad < 0; i++) if (A[i].slice(t + 1).some((x) => x % d)) bad = i; if (bad >= 0) { for (let j = t; j < n; j++) A[t][j] += A[bad][j]; continue; } out.push(Math.abs(d)); t++; }
  return out;
};
export const rankOf = (M, p = 0) => (p ? (() => { const A = M.map((r) => r.map((x) => mod(x, p))); let k = 0; for (let c = 0; c < (A[0]?.length ?? 0) && k < A.length; c++) { const i = range(A.length).slice(k).find((j) => A[j][c]); if (i === undefined) continue; [A[k], A[i]] = [A[i], A[k]]; const a = A[k][c]; for (let j = k + 1; j < A.length; j++) { const b = A[j][c]; if (b) A[j] = A[j].map((x, l) => mod(a * x - b * A[k][l], p)); } k++; } return k; })() : smith(M).length);
/** Z^free plus finite cyclic parts, in TeX. */
export const abTex = (free, tors = []) => { const t = tors.filter((d) => d > 1), a = [...(free ? [free === 1 ? '\\mathbb Z' : `\\mathbb Z^{${free}}`] : []), ...t.map((d) => `C_{${d}}`)]; return a.length ? a.join(' \\oplus ') : '0'; };
/** The abelian group given by generators and relations: rows of M are the relations, n generators. */
export const quotient = (n, M) => { const s = M.length ? smith(M) : []; return { free: n - s.length, tors: s.filter((d) => d > 1) }; };
/** A random matrix of determinant 1 or -1, by row steps. */
export const unimodular = (r, n, steps = 4, dets = [1]) => { const A = eye(n); for (let s = 0; n > 1 && s < steps; s++) { const [i, j] = shuffle(r, range(n)), k = pick(r, [-1, 1, 1, 2]); A[i] = A[i].map((x, c) => x + k * A[j][c]); } if (pick(r, dets) < 0) A[0] = A[0].map((x) => -x); return A; };
