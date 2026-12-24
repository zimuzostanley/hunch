// What chapters 22 to 42 share: claims that are checked on the picture shown, proofs whose lines know what they need, and graphs.
import { LETTERS, choices, drawn, fixed, int, pairs, pick, pickOf, range, round, sample, shuffle, sum } from './lib.js';
export * from './lib.js';

/**
 * "Which of these is true here?" facts are [text, true or false on this instance]. One true and three false, or the other way
 * round, so the words alone never settle it. Null when the instance doesn't have enough of either. flip is the chance of asking for the false one.
 */
export function judge(r, ask, facts, steps, x = {}, flip = 0.5) {
  const seen = new Set(), use = facts.filter(([t]) => !seen.has(t) && seen.add(t)), yes = use.filter((f) => f[1]).map((f) => f[0]), no = use.filter((f) => !f[1]).map((f) => f[0]), odd = r() < flip;
  const [one, rest] = odd ? [no, yes] : [yes, no]; if (!one.length || rest.length < 3) return null;
  const right = pick(r, one), c = choices(r, right, rest); return c && { kind: 'pick', ask: ask(odd ? 'false' : 'true'), ...c, steps: typeof steps === 'function' ? steps(right, odd, c.options) : steps, ...x };
}
/** A proof to put in order. lines are [text, [indexes it must follow]]; the text comes in a valid order. */
export const proof = (ask, claim, lines, steps, x = {}) => ({ kind: 'order', ask, claim, lines: lines.map((l) => l[0]), needs: lines.map((l, i) => l[1] ?? (i ? [i - 1] : [])), steps, ...x });
export const PUT = 'Put the proof in order. Each line must come after the lines it uses.';
/** One of several makers, each as likely. */
export const oneOf = (...makers) => (r) => pick(r, makers)(r);
/** Drops some draws whose answer comes up too often: keep gives the share to keep, by answer ("3", or "4 3" for two fields). */
export const thin = (make, keep) => (r) => { const q = make(r); if (!q) return null; const a = q.fields ? q.fields.map((f) => f.answer).join(' ') : String(q.answer); return r() < (keep[a] ?? 1) ? q : null; };
/** 1 → "1 edge", 3 → "3 edges". */
export const s = (n, word, many = `${word}s`) => `${n} ${n === 1 ? word : many}`;
export const and = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`);
export const set = (a) => `{${a.join(', ')}}`;
/** Signed sums: joins terms as "3 + 4 − 5". */
export const terms = (a) => a.map((x, i) => (i ? (x < 0 ? ` − ${-x}` : ` + ${x}`) : x < 0 ? `−${-x}` : `${x}`)).join('');
export const names = (n, from = 0) => LETTERS.slice(from, from + n);
export const byName = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

// ---------- Graphs. Edges are [from, to] or [from, to, weight].
export const adjacency = (V, E, directed) => Object.fromEntries(V.map((v) => [v, E.flatMap(([a, b]) => (a === v ? [b] : !directed && b === v ? [a] : [])).sort(byName)]));
export const weightOf = (E, a, b, directed) => E.find(([x, y]) => (x === a && y === b) || (!directed && x === b && y === a))?.[2];
export const reach = (adj, from) => { const seen = new Set([from]), todo = [from]; while (todo.length) for (const v of adj[todo.pop()]) if (!seen.has(v)) { seen.add(v); todo.push(v); } return seen; };
/** A random directed graph with m edges, no loops and no edge both ways, or with acyclic: true, no cycle. */
export function digraph(r, V, m, { acyclic, both } = {}) {
  const perm = shuffle(r, V), at = (v) => perm.indexOf(v); let list = shuffle(r, pairs(V)).map(([a, b]) => (acyclic ? (at(a) < at(b) ? [a, b] : [b, a]) : r() < 0.5 ? [a, b] : [b, a]));
  if (both) list = shuffle(r, V.flatMap((a) => V.filter((b) => b !== a).map((b) => [a, b])));
  return tidy(V, list, m);
}
/** A connected undirected graph on V with m edges. */
export function connected(r, V, m) { const p = shuffle(r, V), tree = p.slice(1).map((v, i) => [pick(r, p.slice(0, i + 1)), v]), key = ([a, b]) => [a, b].sort(byName).join(), have = new Set(tree.map(key)), more = shuffle(r, pairs(V)).filter((e) => !have.has(key(e))); return [...tree, ...more].slice(0, Math.max(m, tree.length)).map((e) => [...e].sort(byName)); }
/** Edges straight across an even ring all meet in the middle: keep at most one of them. */
export function tidy(V, E, m = E.length) { const n = V.length, out = []; let mid = 0; for (const e of E) { if (out.length === m) break; if (n % 2 === 0 && Math.abs(V.indexOf(e[0]) - V.indexOf(e[1])) === n / 2 && mid++) continue; out.push(e); } return out; }
/** Different weights for the edges. */
export const weigh = (r, E, lo = 1, hi = 20) => { const w = sample(r, range(lo, hi), E.length); return E.map(([a, b], i) => [a, b, w[i]]); };
/** Breadth-first search from s: distances, parents, and the order vertices leave the queue. */
export function bfs(adj, s) { const d = { [s]: 0 }, pi = {}, q = [s]; for (const u of q) for (const v of adj[u]) if (d[v] === undefined) { d[v] = d[u] + 1; pi[v] = u; q.push(v); } return { d, pi, order: q }; }
/** Depth-first search over all vertices (alphabetical, or in the order given): times, parents, and the kind of every edge. */
export function dfs(V, adj, directed = true) {
  let t = 0; const d = {}, f = {}, pi = {}, kind = {}, order = [], used = new Set();
  const go = (u) => { d[u] = ++t; for (const v of adj[u]) { const key = directed ? `${u}${v}` : [u, v].sort(byName).join(''); if (!directed && used.has(key)) continue; used.add(key); if (d[v] === undefined) { kind[`${u}${v}`] = 'tree'; pi[v] = u; go(v); } else kind[`${u}${v}`] = f[v] === undefined ? 'back' : d[u] < d[v] ? 'forward' : 'cross'; } f[u] = ++t; order.push(u); };
  for (const v of V) if (d[v] === undefined) go(v); return { d, f, pi, kind, order };
}
/** Strongly connected components, as lists. */
export const components = (V, adj) => { const to = Object.fromEntries(V.map((v) => [v, reach(adj, v)])), left = new Set(V), out = []; for (const v of V) if (left.has(v)) { const c = V.filter((u) => to[v].has(u) && to[u].has(v)); c.forEach((u) => left.delete(u)); out.push(c); } return out; };
export const graph = (V, E, directed = false) => drawn(V, E, directed);
/** Graphs with chosen places, x and y from 0 to 1. */
export const placed = (at, edges, directed = false) => ({ show: { graph: { directed, nodes: Object.entries(at).map(([id, [x, y]]) => ({ id, x, y })), edges: edges.map(([a, b, ...w]) => [a, b, ...w.map((x) => (typeof x === 'number' && x < 0 ? `−${-x}` : String(x)))]) } } });

// ---------- Numbers.
export const bin = (n, w = 0) => n.toString(2).padStart(w, '0');
export const powmod = (b, e, m) => { let x = 1n, y = BigInt(b) % BigInt(m), k = BigInt(e); const M = BigInt(m); while (k > 0n) { if (k & 1n) x = (x * y) % M; y = (y * y) % M; k >>= 1n; } return Number(x); };
export const isPrime = (n) => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
export const comma = (n) => n.toLocaleString('en-GB');
/** The same inside TeX, where a bare comma would get a space after it. */
export const tc = (n) => comma(n).replace(/,/g, '{,}');
/** Four things under the letters P to S, to be chosen by letter: for options that are pictures of data, or that would be too long. Returns the letter's index of the first one given, after shuffling. */
export const lettered = (r, head, right, wrongs) => { const list = shuffle(r, [right, ...wrongs]); return { options: ['P', 'Q', 'R', 'S'].slice(0, list.length), right: list.indexOf(right), show: { table: { head: ['', ...head], rows: list.map((x, i) => [['P', 'Q', 'R', 'S'][i], ...[x].flat()]) } } }; };
/**
 * Four statements, to be tapped if they hold. facts are [text, does it hold, why]; between one and three hold. Each statement counts,
 * so guessing one of them is not enough. The steps give the reasons.
 */
export function mark(r, ask, facts, last, x = {}) {
  const list = shuffle(r, facts), many = pick(r, [1, 2, 2, 3]), use = shuffle(r, [...list.filter((f) => f[1]).slice(0, many), ...list.filter((f) => !f[1]).slice(0, 4 - many)]), own = ['P', 'Q', 'R', 'S'];
  if (use.length < 4) return null; const right = own.filter((_, i) => use[i][1]).join('');
  return { kind: 'text', ask, answer: right, accept: [[...right].join(' '), [...right].join(', ')], hint: 'letters in order, like PRS', show: { table: { head: ['', 'Statement'], rows: use.map((f, i) => [own[i], f[0]]) } }, steps: [...use.map((f, i) => `${own[i]} ${f[1] ? 'holds' : 'doesn’t hold'}. ${f[2]}`), ...(last ? [last].flat() : [])], ...x };
}
export { choices, fixed, int, pairs, pick, pickOf, range, round, sample, shuffle, sum };
