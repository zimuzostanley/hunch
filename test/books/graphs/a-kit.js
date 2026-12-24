// Helpers for the checks of chapters 1 to 21. They read only what the learner sees.
import assert from 'node:assert/strict';
import { INF, add, connected, fromEdges, grab, has, matrix, mul, pieces, pop, read, uniq, upTo } from './deep.js';
export { INF, add, assert, connected, fromEdges, grab, has, matrix, mul, pieces, pop, read, uniq, upTo };

/** How many pieces n vertices fall into with these edges, by merging labels. */
export const parts = (n, E) => { const c = upTo(n); for (const [a, b] of E) { const x = c[a], y = c[b]; c.forEach((z, i) => { if (z === x) c[i] = y; }); } return uniq(c).length; };
export const all = (G) => (1 << G.n) - 1;
export const maskOf = (G, names) => names.reduce((m, v) => m | (1 << G.at[v]), 0);
/** The names inside every {A, B, C} of a sentence. */
export const sets = (s) => [...s.matchAll(/\{([^{}]*)\}/g)].map((m) => m[1].split(', '));
export const nums = (s) => (s.match(/−?\d+(\.\d+)?/g) ?? []).map((x) => Number(x.replace('−', '-')));
/** Fewest steps between states, by relaxing until nothing changes: no queue. */
export function fewest(states, arcs, starts, goal) { const d = new Map(states.map((s) => [s, INF])); starts.forEach((s) => d.set(s, 0)); for (let go = true; go;) { go = false; for (const [a, b, w = 1] of arcs) if (d.get(a) + w < d.get(b)) { d.set(b, d.get(a) + w); go = true; } } return Math.min(...states.filter(goal).map((s) => d.get(s))); }
/** Shortest distances from s by relaxing every arc over and over: works with negative weights and no negative cycle. */
export function dist(G, s, arcs = G.arcs) { const d = Array(G.n).fill(INF); d[s] = 0; for (let k = 0; k <= G.n; k++) for (const [a, b, w] of arcs) if (d[a] < INF && d[a] + w < d[b]) d[b] = d[a] + w; return d; }
export const subsetsOf = function* (m) { for (let s = m; ; s = (s - 1) & m) { yield s; if (!s) return; } };
export const permutations = function* (a) { if (a.length < 2) { yield a; return; } for (let i = 0; i < a.length; i++) for (const p of permutations([...a.slice(0, i), ...a.slice(i + 1)])) yield [a[i], ...p]; };
export const simplePaths = (G, s, t) => { const out = [], go = (p) => { const u = p.at(-1); if (u === t) { out.push(p); return; } for (const [v] of G.out[u]) if (!p.includes(v)) go([...p, v]); }; go([s]); return out; };
/** Every order a proof's `needs` allows. Used to see that the lines really are tied down. */
export function allowed(q) { const n = q.lines.length, need = q.needs ?? upTo(n).map((i) => upTo(i)); let c = 0; const go = (done) => { if (pop(done) === n) { c++; return; } for (let i = 0; i < n; i++) if (!has(done, i) && need[i].every((j) => has(done, j))) go(done | (1 << i)); }; go(0); return c; }
/** A proof to put in order: its claim is checked on the picture, by the entry for that proof. */
export const proofs = (...claims) => (q, G) => { assert.ok(allowed(q) <= 12, `${allowed(q)} orders allowed`); assert.ok(claims[q.data.proof], `no check for proof ${q.data.proof}`); const ok = claims[q.data.proof](q, G); assert.ok(ok !== false && ok !== undefined, `claim is false: ${q.claim}`); return true; };
/** A proof with a flaw: each entry returns the index of the first bad line, worked out from the picture. */
export const breaks = (...where) => (q, G) => { assert.ok(where[q.data.proof], `no check for flaw ${q.data.proof}`); return where[q.data.proof](q, G); };
/** Statements to judge: each carries { k, p }; `truth[k](p, q, G)` works it out again. */
export const judged = (truth) => (q, G) => { const letters = q.data.st.map((s, i) => { assert.ok(truth[s.k], `statement ${s.k} has no check`); return truth[s.k](s.p, q, G) ? 'ABCD'[i] : ''; }).filter(Boolean); return letters.join(' ') || 'none'; };
/** The only option of a choice that is true (or false). */
export const only = (truth) => (q, G) => { const v = q.data.st.map((s) => { assert.ok(truth[s.k], `statement ${s.k} has no check`); return truth[s.k](s.p, q, G); }), hit = v.flatMap((x, i) => (Boolean(x) === q.data.want ? [i] : [])); assert.equal(hit.length, 1, `${hit.length} options fit`); return q.options[hit[0]]; };
/** Largest flow by augmenting along any path, on an arc list with indices. */
export function flow(n, arcs, s, t) { const c = upTo(n).map(() => Array(n).fill(0)); arcs.forEach(([a, b, w]) => { c[a][b] += w; }); let all = 0; for (;;) { const seen = new Set(), go = (u, k) => { if (u === t) return k; seen.add(u); for (let v = 0; v < n; v++) if (c[u][v] > 0 && !seen.has(v)) { const g = go(v, Math.min(k, c[u][v])); if (g) { c[u][v] -= g; c[v][u] += g; return g; } } return 0; }; const g = go(s, INF); if (!g) return all; all += g; } }
/** Smallest cut from s to t over every vertex set. */
export const minCut = (n, arcs, s, t) => { let best = INF; for (let m = 0; m < 1 << n; m++) if (has(m, s) && !has(m, t)) best = Math.min(best, add(arcs.filter(([a, b]) => has(m, a) && !has(m, b)).map((e) => e[2]))); return best; };
export const spanning = (G) => { const out = [], m = G.E.length; for (let s = 0; s < 1 << m; s++) if (pop(s) === G.n - 1) { const p = upTo(G.n), f = (x) => (p[x] === x ? x : f(p[x])); if (G.E.every(([a, b], i) => { if (!has(s, i)) return true; const x = f(a), y = f(b); p[x] = y; return x !== y; })) out.push(s); } return out; };
