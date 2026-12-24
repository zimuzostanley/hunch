// What the checks for chapters 22 to 42 share, beside kit.js.
import assert from 'node:assert/strict';
import { plain } from './kit.js';
export * from './kit.js';

/**
 * Works out a "which statement is true / false?" question. rules are [pattern, truth of the match]; every option must match exactly one.
 * Returns the index of the odd one out, or fails if there isn't exactly one.
 */
export function judged(q, rules, where = '') {
  const m = plain(q.ask).match(/\b(true|false)\b[^.?]*\?/); assert.ok(m, `${where}: not a true or false question: ${q.ask}`); const want = m[1] === 'true';
  const hit = q.options.map((o) => { const fits = rules.filter(([re]) => re.test(plain(o))); assert.equal(fits.length, 1, `${where}: ${fits.length} rules fit: ${o}`); return Boolean(fits[0][1](plain(o).match(fits[0][0]))) === want; });
  assert.equal(hit.filter(Boolean).length, 1, `${where}: ${hit} for ${want}\n${q.options.join('\n')}`); return hit.indexOf(true);
}
/** Works out which statements hold. rules are [pattern, truth of the match]; every statement must match exactly one. */
export const marked = (q, rules) => q.show.table.rows.filter(([own, t]) => { const fits = rules.filter(([re]) => re.test(plain(t))); assert.equal(fits.length, 1, `${fits.length} rules fit ${own}: ${t}`); const [re, ok] = fits[0]; return typeof ok === 'function' ? ok(plain(t).match(re)) : ok; }).map((x) => x[0]).join('');
/** The one option for which ok holds. */
export function only(q, ok, where = '') { const hit = q.options.map((o, i) => Boolean(ok(plain(o), i))); assert.equal(hit.filter(Boolean).length, 1, `${where}: ${hit.filter(Boolean).length} options fit\n${q.ask}\n${q.options.join('\n')}`); return hit.indexOf(true); }
/**
 * Checks a proof in order: that the lines carry the facts that patterns ask for (each [pattern, check of the match], in any place), and that the
 * wanted order is one the judge accepts while its reverse is not. Then, if given, tries the claim itself with `claim()`.
 */
export function proved(q, facts = [], claim) {
  assert.equal(q.kind, 'order'); assert.equal(q.needs.length, q.lines.length); q.needs.forEach((n, i) => n.forEach((j) => assert.ok(j < i)));
  // Every line but the last is used by a later one, or the last line wouldn't need it.
  q.lines.slice(0, -1).forEach((l, i) => assert.ok(q.needs.slice(i + 1).some((n) => n.includes(i)), `line ${i} is never used: ${l}`));
  const all = [q.claim, ...q.lines].map(plain); for (const [re, ok] of facts) { const hits = all.filter((l) => re.test(l)); assert.ok(hits.length, `no line matches ${re}\n${all.join('\n')}`); for (const l of hits) assert.ok(ok(l.match(re)), `wrong: ${l}`); }
  claim?.(); return null;
}
const done = new Set();
/** Runs a brute-force check of a general claim once. */
export const once = (name, f) => { if (!done.has(name)) { f(); done.add(name); } };
/** A small generator for the brute-force checks, apart from the one the questions use. */
export const dice = (seed) => { let x = seed * 2654435761 % 4294967296 || 7; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };

// ---------- Graphs as matrices of true and false, so that nothing is shared with the questions' own searches.
/** Which vertex reaches which, by Warshall's method; every vertex reaches itself. */
export function closure(V, E, directed = true) { const R = V.map((a) => V.map((b) => a === b || E.some(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a)))); for (const k of V.keys()) for (const i of V.keys()) for (const j of V.keys()) if (R[i][k] && R[k][j]) R[i][j] = true; return (a, b) => R[V.indexOf(a)][V.indexOf(b)]; }
export const sccs = (V, E) => { const R = closure(V, E), out = []; for (const v of V) if (!out.some((c) => c.includes(v))) out.push(V.filter((u) => R(u, v) && R(v, u))); return out; };
/** Distances in edges, by relaxing over and over. */
export function hops(V, E, s, directed = false) { const d = Object.fromEntries(V.map((v) => [v, v === s ? 0 : Infinity])); for (const _ of V) for (const [a, b] of E) { d[b] = Math.min(d[b], d[a] + 1); if (!directed) d[a] = Math.min(d[a], d[b] + 1); } return d; }
/** Depth-first search with an explicit stack: times and the state of each vertex when each edge is looked at. */
export function clock(V, E, roots = V, directed = true) {
  const next = (u) => E.flatMap(([a, b]) => (a === u ? [b] : !directed && b === u ? [a] : [])).sort(), d = {}, f = {}, saw = {}, tops = [], up = {}; let t = 0;
  for (const s of roots) { if (d[s]) continue; tops.push(s); d[s] = ++t; const stack = [[s, next(s)]]; while (stack.length) { const [u, rest] = stack.at(-1); if (!rest.length) { f[u] = ++t; stack.pop(); continue; } const v = rest.shift(); saw[u + v] = !d[v] ? 'tree' : !f[v] ? 'back' : d[v] > d[u] ? 'forward' : 'cross'; if (!d[v]) { d[v] = ++t; up[v] = u; stack.push([v, next(v)]); } } }
  return { d, f, saw, tops, up };
}
/** A random graph as [V, E] on n letters, each pair joined with chance p. */
export const someGraph = (r, n, p, directed) => { const V = 'ABCDEFGHIJ'.slice(0, n).split(''), E = []; V.forEach((a, i) => V.forEach((b, j) => { if (directed ? i !== j : i < j) if (r() < p) E.push([a, b]); })); return [V, E]; };
