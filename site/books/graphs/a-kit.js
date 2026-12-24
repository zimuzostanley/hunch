// What the newer problems of chapters 1 to 21 share.
import * as T from './lib.js';
export * from './lib.js';
const { int, pick, shuffle, sample, range, sum, ids, nb, uniq } = T;

/** Variants of one level: draw the variant once, then try until it works, so all are equally common. */
export const modes = (k, f) => (r) => { const mode = int(r, 0, k - 1); for (let i = 0; i < 160; i++) { const q = f(r, mode); if (q) return q; } return null; };
/** Drops an answer that turns up too often: keeps it only this share of the time. */
export const rarer = (f, common, share) => (r) => { const q = f(r); return q && common(q) && r() > share ? null : q; };
export const set = (c) => `{${c.join(', ')}}`;
export const en = (e) => e[0] + e[1], ew = (e) => `${e[0]}${e[1]} (${e[2]})`;
/** Shortest routes through any state space: start states, next(state) -> [state, ...], key(state). Gives { d, up, order }. */
export function explore(starts, next, stop = () => false, name = String) { const d = new Map(), up = new Map(), q = []; for (const s of starts) { d.set(name(s), 0); q.push(s); } for (const s of q) { if (stop(s)) return { d, up, hit: s, steps: d.get(name(s)), order: q }; for (const t of next(s)) if (!d.has(name(t))) { d.set(name(t), d.get(name(s)) + 1); up.set(name(t), s); q.push(t); } } return { d, up, hit: null, order: q }; }
export const trail = (X, s, name = String) => { const p = [s]; while (X.up.has(name(p[0]))) p.unshift(X.up.get(name(p[0]))); return p; };
/** Code or a table under the question. */
export const code = (...rows) => ({ show: { code: rows.join('\n') } });
export const table = (head, rows) => ({ show: { table: { head, rows } } });
/** Order a proof from a bank: each entry (r) => [claim, lines, needs, steps, graph?, more?] or null. */
export const orders = (...bank) => modes(bank.length, (r, m) => { const p = bank[m](r); if (!p) return null; const [claim, lines, needs, steps, G, more = {}] = p; return T.Or(claim, lines, steps, G, { needs, ...more, data: { proof: m, ...(more.data ?? {}) } }); });
/** Find the flaw, from a bank: each entry (r) => [claim, lines, bad, reasons, steps, graph?, more?]; reasons[0] is the true one. */
export const flaws = (...bank) => modes(bank.length, (r, m) => { const p = bank[m](r); if (!p) return null; const [claim, lines, bad, reasons, steps, G, more = {}] = p; return T.Fl(r, claim, lines, bad, reasons, steps, G, { ...more, data: { ...(more.data ?? {}), proof: m } }); });
/** A network without cycles from S on the left to T on the right, every vertex on some route. Tries a few times, else null. */
export function stDag(r, n, m, lo = 1, hi = 9) {
  const names = ['S', ...shuffle(r, T.L.slice(0, n - 2).split('')), 'T'];
  for (let t = 0; t < 12; t++) { const G = T.net(r, n, m, { ids: names, bySide: true, not: (a, b) => a + b === 'ST' || a + b === 'TS' }), p = Object.fromEntries(G.nodes.map((q) => [q.id, q.id === 'S' ? -1 : q.id === 'T' ? 2 : q.x + 0.5 * (r() - 0.5)])), D = T.orient(G, (u, v) => p[u] < p[v]); if (names.every((v) => (v === 'T' || D.edges.some((e) => e[0] === v)) && (v === 'S' || D.edges.some((e) => e[1] === v)))) return T.weigh(r, D, lo, hi); }
  return null;
}
/** Both ways round of an undirected picture as a set of pairs. */
export const joined = (G) => { const s = new Set(G.edges.flatMap(([u, v]) => (G.directed ? [u + v] : [u + v, v + u]))); return (u, v) => s.has(u + v); };
export const fmt = (x) => x.toLocaleString('en-GB');
export const times = (n) => (n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`);
/** All simple paths from s to t, as lists of names. */
export const simple = (G, s, t, cap = 4000) => { const a = nb(G), out = [], go = (p) => { if (out.length > cap) return; const u = p.at(-1); if (u === t) { out.push(p); return; } for (const [v] of a[u]) if (!p.includes(v)) go([...p, v]); }; go([s]); return out; };
/** A bipartite picture in two columns, drawn as an undirected graph: letters left, numbers right. */
export { int, pick, shuffle, sample, range, sum, ids, nb, uniq };
