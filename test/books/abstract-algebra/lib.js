// Independent tools for checking the algebra book: nothing here is shared with the generators.
// Groups are built from the names printed in the question, as permutations, matrices or remainders.
import assert from 'node:assert/strict';
export { assert };
export const R = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)), md = (a, m) => ((a % m) + m) % m, hcf = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }, lcm = (a, b) => (a / hcf(a, b)) * b, tot = (n) => R(n, (i) => i + 1).filter((k) => hcf(k, n) === 1).length, divs = (n) => R(n, (i) => i + 1).filter((d) => n % d === 0);
/** The numbers captured by a pattern; fails loudly when the words are not as expected. */
export const cap = (s, re) => { const m = s.match(re); assert.ok(m, `${re} is not in: ${s}`); return m.slice(1); }, caps = (s, re) => cap(s, re).map(Number), has = (s, re) => re.test(s), nums = (s) => (s.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
export const matrices = (s) => [...s.matchAll(/\\begin\{pmatrix\}(.*?)\\end\{pmatrix\}/gs)].map((m) => m[1].split('\\\\').map((w) => w.split('&').map((x) => Number(x.trim()))));
export const mul = (A, B, p) => A.map((w) => B[0].map((_, j) => { const x = w.reduce((s, a, k) => s + a * B[k][j], 0); return p ? md(x, p) : x; })), det2 = (A) => A[0][0] * A[1][1] - A[0][1] * A[1][0], eye = (n) => R(n, (i) => R(n, (j) => (i === j ? 1 : 0)));

// ---------- Groups as lists of elements with a product; elements compare by their JSON.
const key = JSON.stringify;
export class Grp {
  constructor(els, op, id) { this.els = els; this.op = op; this.id = id; this.n = els.length; this.at = new Map(els.map((x, i) => [key(x), i])); }
  is(a, b) { return key(a) === key(b); }
  pow(x, k) { let y = this.id; for (let i = 0; i < k; i++) y = this.op(y, x); return y; }
  ord(x) { let y = x, k = 1; while (!this.is(y, this.id)) { y = this.op(y, x); k++; } return k; }
  inv(x) { return this.els.find((y) => this.is(this.op(x, y), this.id)); }
  span(gens) { const s = new Map([[key(this.id), this.id]]); for (const x of s.values()) for (const g of gens) { const y = this.op(x, g); s.set(key(y), y); } return [...s.values()]; }
  sub(gens) { return new Grp(this.span(gens), this.op, this.id); }
  orders() { return (this._o ??= this.els.map((x) => this.ord(x))); }
  abelian() { return this.els.every((a) => this.els.every((b) => this.is(this.op(a, b), this.op(b, a)))); }
  centre() { return this.els.filter((a) => this.els.every((b) => this.is(this.op(a, b), this.op(b, a)))); }
  conj(g, x) { return this.op(this.op(g, x), this.inv(g)); }
  /** All subgroups, as sorted lists of indexes, found by adding one generator at a time. */
  subs() { if (this._s) return this._s; const seen = new Map(), q = [[0]]; const id = this.at.get(key(this.id)); q[0] = [id]; seen.set(String(q[0]), q[0]); for (const H of q) for (let i = 0; i < this.n; i++) { if (H.includes(i)) continue; const J = this.span([...H, i].map((k) => this.els[k])).map((x) => this.at.get(key(x))).sort((a, b) => a - b); if (!seen.has(String(J))) { seen.set(String(J), J); q.push(J); } } return (this._s = q); }
  normal(H) { return H.every((h) => this.els.every((g) => H.includes(this.at.get(key(this.conj(g, this.els[h])))))); }
  classes() { const left = new Set(R(this.n)), out = []; while (left.size) { const x = [...left][0], c = [...new Set(this.els.map((g) => this.at.get(key(this.conj(g, this.els[x])))))]; c.forEach((y) => left.delete(y)); out.push(c); } return out; }
}
export const perms = (n) => { const out = [], go = (a) => { if (a.length === n) return out.push(a); for (let i = 0; i < n; i++) if (!a.includes(i)) go([...a, i]); }; go([]); return out; };
export const comp = (p, q) => q.map((x) => p[x]), even = (p) => { let k = 0; for (let i = 0; i < p.length; i++) for (let j = 0; j < i; j++) if (p[j] > p[i]) k++; return k % 2 === 0; };
const cache = new Map(), keep = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export const Cn = (n) => keep(`C${n}`, () => new Grp(R(n), (a, b) => (a + b) % n, 0));
/** D_n as the maps x -> sx + i of Z/n, with r = x + 1 and s = -x. r^i s^j is [i, (-1)^j]. */
export const Dn = (n) => keep(`D${n}`, () => new Grp(R(2 * n, (k) => [k % n, k < n ? 1 : -1]), ([a, s], [b, t]) => [md(a + s * b, n), s * t], [0, 1]));
export const Sn = (n) => keep(`S${n}`, () => new Grp(perms(n), comp, R(n))), An = (n) => keep(`A${n}`, () => new Grp(perms(n).filter(even), comp, R(n)));
/** Q_8 inside the 2 x 2 matrices mod 3. */
export const Q8 = () => keep('Q8', () => { const m = (A, B) => mul(A, B, 3), G = new Grp([], m, eye(2)); return new Grp(G.span([[[0, 2], [1, 0]], [[1, 1], [1, 2]]]), m, eye(2)); });
export const GL = (n, p, ok = () => true) => keep(`GL${n},${p},${ok}`, () => { const all = R(p ** (n * n), (k) => R(n, (i) => R(n, (j) => Math.floor(k / p ** (i * n + j)) % p))), d = (A) => (n === 1 ? A[0][0] : n === 2 ? md(det2(A), p) : md(A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]), p)); return new Grp(all.filter((A) => d(A) && ok(A, d(A))), (A, B) => mul(A, B, p), eye(n)); });
export const times = (...Gs) => new Grp(Gs.reduce((l, G) => l.flatMap((a) => G.els.map((b) => [...a, b])), [[]]), (a, b) => a.map((x, i) => Gs[i].op(x, b[i])), Gs.map((G) => G.id));
/** The group whose name is printed, such as D_4 \times C_{3}. */
export const group = (s) => keep(`name ${s}`, () => { const one = (t) => { const [, f, n] = t.replace(/[{}\s]/g, '').match(/^(?:\\mathrm)?([A-Za-z]+)_?(\d+)$/) ?? assert.fail(`no group ${t}`); return { C: Cn, D: Dn, S: Sn, A: An, Q: Q8 }[f](Number(n)); }, parts = s.split('\\times').map(one); return parts.length === 1 ? parts[0] : times(...parts); });
/** A word in r and s, as an element of D_n. */
export const word = (n, s) => { const G = Dn(n); let x = [0, 1]; for (const [, c, k] of s.replace(/\\,|\s/g, '').matchAll(/([rse])(?:\^\{?(-?\d+)\}?)?/g)) if (c !== 'e') x = G.op(x, c === 's' ? (md(Number(k ?? 1), 2) ? [0, -1] : [0, 1]) : [md(Number(k ?? 1), n), 1]); return x; };
export const homs = (G, H, gens, rel) => { let c = 0; const go = (im) => { if (im.length === gens) { if (rel(im)) c++; return; } for (const y of H.els) go([...im, y]); }; go([]); return c; };
/** Homomorphisms G -> H, by choosing images of generators and extending along a walk; returns each as a Map from keys. */
export const allHoms = (G, H, gens) => { const out = [], go = (im) => { if (im.length < gens.length) { for (const y of H.els) if (G.ord(gens[im.length]) % H.ord(y) === 0) go([...im, y]); return; } const f = new Map([[key(G.id), H.id]]), q = [G.id]; for (const x of q) for (let i = 0; i < gens.length; i++) { const y = G.op(x, gens[i]), z = H.op(f.get(key(x)), im[i]), k = key(y); if (!f.has(k)) { f.set(k, z); q.push(y); } else if (key(f.get(k)) !== key(z)) return; } out.push(f); }; go([]); return out; };
export { key };
/** Permutations written in cycles, such as (1\,2\,3)(4\,5), read right to left. */
export const readPerm = (s, n) => { let p = R(n); for (const [, c] of [...s.matchAll(/\(([\d\\,\s]+)\)/g)].reverse()) { const a = c.replace(/\\,/g, ' ').trim().split(/\s+/).map((x) => Number(x) - 1); p = p.map((x) => { const i = a.indexOf(x); return i < 0 ? x : a[(i + 1) % a.length]; }); } return p; };
export const cycleType = (p) => { const seen = new Set(), t = []; p.forEach((_, i) => { let k = 0; for (let x = i; !seen.has(x); x = p[x]) { seen.add(x); k++; } if (k) t.push(k); }); return t.sort((a, b) => b - a); };
/** Splits a question that asks (1) and (2) into two. */
export const split = (q) => { const [, a, b] = q.ask.match(/^(?:.*?)\(1\) (.*) \(2\) (.*)$/s); return [{ ...q, ask: a, answer: q.fields[0].answer }, { ...q, ask: b, answer: q.fields[1].answer }]; };
