// Chapter 3: worked out again from the words and pictures.
import { INF, allowed, assert, breaks, dist, grab, has, parts, pop, proofs, simplePaths, upTo } from './a-kit.js';

const at = (q, G, re) => grab(q, re).map((v) => G.at[v]);
const times = (q) => Object.fromEntries(q.show.table.rows.map(([v, d, f]) => [v, [+d, +f]]));
/** Search with an explicit pile that rescans its list from the start: stamps, parents. first = the start, or null for all roots in order. */
function walk(G, first = null, rank = upTo(G.n)) {
  const d = Array(G.n).fill(0), f = Array(G.n).fill(0), up = Array(G.n).fill(-1), order = []; let t = 0; const lists = upTo(G.n).map((u) => rank.filter((v) => G.out[u].some((e) => e[0] === v)));
  for (const s of first === null ? rank : [first]) if (!d[s]) { const pile = [s]; d[s] = ++t; order.push(s); while (pile.length) { const u = pile.at(-1), v = lists[u].find((x) => !d[x]); if (v === undefined) { f[u] = ++t; pile.pop(); } else { d[v] = ++t; up[v] = u; order.push(v); pile.push(v); } } }
  return { d, f, up, order };
}
const kind = (R, a, b) => (R.up[b] === a ? 'T' : R.d[a] < R.d[b] ? 'F' : R.f[a] < R.f[b] ? 'B' : 'C');
/** Every depth-first forest, by all rankings of the names: lists of different vertices may need different rankings, so also shuffle each list. */
let seed = 5; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647, mix = (a) => a.map((x) => [rnd(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
function many(G, first, times_, see) { for (let k = 0; k < times_; k++) { const d = Array(G.n).fill(0), f = Array(G.n).fill(0), up = Array(G.n).fill(-1); let t = 0; const go = (u) => { d[u] = ++t; for (const v of mix(G.out[u].map((e) => e[0]))) if (!d[v]) { up[v] = u; go(v); } f[u] = ++t; }; for (const s of first === null ? mix(upTo(G.n)) : [first]) if (!d[s]) go(s); see({ d, f, up }); } }
const above = (up, v) => { const p = [v]; while (up[p[0]] >= 0) p.unshift(up[p[0]]); return p; };
const near = (up, a, b) => above(up, a).includes(b) || above(up, b).includes(a);
const canGo = (G, a, b) => dist(G, a)[b] < INF;
const early = (G, s) => { const up = Array(G.n).fill(-1), mark = new Set([s]), pile = [s]; while (pile.length) { const u = pile.pop(); G.out[u].map((e) => e[0]).sort((x, y) => x - y).forEach((v) => { if (!mark.has(v)) { mark.add(v); up[v] = u; pile.push(v); } }); } return up; };
const cyclic = (G) => upTo(G.n).some((v) => G.out[v].some(([w]) => canGo(G, w, v)));

export default {
  'edge-kinds': [
    (q) => { const T = times(q), E = [...q.ask.matchAll(/(\w)→(\w)/g)].map((m) => [T[m[1]], T[m[2]]]); assert.equal(E.length, 6); const c = [0, 0, 0]; for (const [[a, b], [x, y]] of E) { assert.ok(!(b < x)); c[x < a && b < y ? 0 : y < a ? 1 : 2]++; } return c; },
    (q) => { const T = Object.values(times(q)); let e = 0, c = 0; T.forEach(([a, b], i) => T.forEach(([x, y], j) => { if (i === j || b < x) return; e++; if (y < a) c++; })); return [e, c]; },
    breaks(
      (q, G) => { const [u, v] = at({ ask: q.claim }, G, /(\w) becomes a descendant of (\w)/).reverse(), R = walk(G); assert.ok(canGo(G, u, v) && R.d[u] < R.d[v] && R.f[u] < R.d[v]); return 1; },
      (q, G) => { const [u, v] = at({ ask: q.claim }, G, /(\w)→(\w) is a cross/), R = walk(G); assert.ok(kind(R, u, v) === 'C' && R.f[v] < R.d[u] && canGo(G, v, u)); return 1; },
      (q, G) => { const [u, v] = at({ ask: q.claim }, G, /edge (\w)→(\w)/), o = q.claim.match(/order ([A-Z ]+)\./)[1].split(' ').map((x) => G.at[x]); assert.ok(G.out[u].some((e) => e[0] === v)); assert.ok(o.indexOf(u) < o.indexOf(v)); many(G, null, 200, (R) => { if (R.d[u] < R.d[v]) assert.ok(R.f[v] < R.f[u]); }); return -1; },
      (q, G) => { const [u, v] = at({ ask: q.claim }, G, /edge (\w)→(\w)/), R = walk(G); assert.ok(!cyclic(G) && kind(R, u, v) === 'C' && R.d[v] < R.d[u]); return 2; },
    ),
    (q, G) => { const [u, v] = at(q, G, /the edge (\w)→(\w) turn/), s = new Set(); many(G, null, 2500, (R) => s.add(kind(R, u, v))); return [...'TBFC'].filter((x) => s.has(x)).join(' '); },
  ],
  'undirected-dfs': [
    (q, G) => { const [s] = at(q, G, /starts at (\w)/), R = walk(G, s), E = G.E.filter(([a, b]) => R.up[a] !== b && R.up[b] !== a); return [E.length, Math.max(...E.map(([a, b]) => Math.abs(above(R.up, a).length - above(R.up, b).length) + 1))]; },
    (q, G) => { const [s] = at(q, G, /starts at (\w)/), xs = at(q, G, /values of (\w) and (\w)/), R = walk(G, s), no = upTo(G.n).map((v) => R.order.indexOf(v) + 1); return xs.map((x) => { const under = upTo(G.n).filter((v) => above(R.up, v).includes(x)); return Math.min(no[x], ...under.flatMap((v) => G.out[v].map((e) => e[0]).filter((w) => R.up[v] !== w && R.up[w] !== v).map((w) => no[w]))); }); },
    (q, G) => { const R = walk(G), k = G.E.map(([a, b]) => kind(R, a, b)).filter((x) => x !== 'T'); return [k.length, k.filter((x) => x !== 'B').length]; },
    proofs((q, G) => { const [k, c] = grab({ ask: q.claim }, /at least (\d+) neighbours.*at least (\d+) vertices/).map(Number); assert.equal(allowed(q), 1); let long = 0; for (const [a, b] of G.E) for (const p of simplePaths(G, a, b)) if (p.length > 2) long = Math.max(long, p.length); return c === k + 1 && G.adj.every((m) => pop(m) >= k) && long >= c; }, (q, G) => { const [s, v, u] = at({ ask: q.claim }, G, /from (\w), (\w) was found from (\w)/), R = walk(G, s), T = upTo(G.n).filter((x) => above(R.up, x).includes(v)); return R.up[v] === u && parts(G.n, G.E.filter(([a, b]) => !(a === u && b === v) && !(a === v && b === u))) === 2 && G.E.every(([a, b]) => T.includes(a) === T.includes(b) || (a === u && b === v) || (a === v && b === u)); }),
    (q, G) => { const cut = G.E.filter((_, i) => parts(G.n, G.E.filter((e, j) => j !== i)) > 1), free = G.E.filter((e) => !cut.includes(e)); let found = !free.length; for (let m = 0; m < 1 << free.length && !found; m++) { const arcs = [...cut.flatMap(([a, b]) => [[a, b, 1], [b, a, 1]]), ...free.map(([a, b], i) => (has(m, i) ? [b, a, 1] : [a, b, 1]))]; found = dist(G, 0, arcs).every((x) => x < INF) && dist(G, 0, arcs.map(([a, b]) => [b, a, 1])).every((x) => x < INF); } assert.ok(found); return cut.length; },
    (q, G) => { const [s] = at(q, G, /starts at (\w)/); let lo = 99, hi = 0; many(G, s, 4000, (R) => { const h = Math.max(...upTo(G.n).map((v) => above(R.up, v).length - 1)); lo = Math.min(lo, h); hi = Math.max(hi, h); }); let long = 0; upTo(G.n).forEach((t) => { if (t !== s) simplePaths(G, s, t).forEach((p) => { long = Math.max(long, p.length - 1); }); }); assert.equal(long, hi); return [lo, hi]; },
  ],
  'explicit-stack': [
    (q, G) => { const [s] = at(q, G, /starts at (\w)/), [x] = at(q, G, /moment (\w) is/), R = walk(G, s); return upTo(G.n).filter((v) => R.d[v] && R.d[v] <= R.d[x] && R.f[v] >= R.f[x]).sort((a, b) => R.d[a] - R.d[b]).map((v) => G.V[v]).join(' '); },
    (q, G) => { const [s] = at(q, G, /DFS from (\w)/), R = walk(G, s), seen = [], pile = [s]; let most = 1; while (pile.length) { const u = pile.pop(); if (seen.includes(u)) continue; seen.push(u); G.out[u].map((e) => e[0]).sort((a, b) => b - a).forEach((v) => { if (!seen.includes(v)) pile.push(v); }); most = Math.max(most, pile.length); } assert.deepEqual(seen, R.order); return [Math.max(...upTo(G.n).map((v) => above(R.up, v).length)), most]; },
    (q, G) => { const [s] = at(q, G, /starts at (\w)/), up = early(G, s); return G.E.filter(([a, b]) => !near(up, a, b)).length; },
    breaks(
      (q, G) => { const line = q.lines.join(' '); assert.ok(line.includes(`${2 * G.E.length} times`) && line.includes(`at most ${G.n} times`) && line.includes(`${2 * G.E.length + G.n} rounds`)); return -1; },
      (q) => { const n = +q.claim.match(/to (\d+) leaves/)[1], seen = Array(n).fill(false); let c = 0; for (;;) { let i = 0; while (i < n && seen[i]) { i++; c++; } if (i === n) break; c++; seen[i] = true; } assert.ok(q.claim.includes(`about ${2 * n} entries`) && c + n > 5 * n); assert.ok(q.steps.join(' ').includes(`= ${c}$ entries`)); return 2; }, // the centre of a star reads its list from the start after every leaf
      (q, G) => { const [, s, most] = q.claim.match(/at (\w), no more than (\d+)/), pile = [G.at[s]], seen = []; let laid = 1; while (pile.length) { const u = pile.pop(); if (seen.includes(u)) continue; seen.push(u); G.out[u].map((e) => e[0]).sort((a, b) => b - a).forEach((v) => { if (!seen.includes(v)) { pile.push(v); laid++; } }); } assert.equal(+most, 2 * G.E.length + 1); assert.ok(laid <= +most && q.steps[0].includes(` ${laid} entries`)); return -1; },
      (q, G) => { const [, k, s, m] = q.claim.match(/at most (\d+) from (\w)\. .* more than (\d+) open/), R = walk(G, G.at[s]), hop = dist(G, G.at[s]); assert.deepEqual([Math.max(...hop), +m], [+k, +k + 1]); assert.ok(Math.max(...upTo(G.n).map((v) => above(R.up, v).length)) > +m); return 1; },
      (q, G) => { const [, v, s] = q.claim.match(/When it takes (\w), the pile below shows the path from (\w)/), pile = [G.at[s]], seen = []; for (;;) { const u = pile.pop(); if (seen.includes(u)) continue; if (u === G.at[v]) { assert.ok(!pile.includes(G.at[s]), 'the start is still on the pile'); return 2; } seen.push(u); G.out[u].map((e) => e[0]).sort((a, b) => b - a).forEach((w) => { if (!seen.includes(w)) pile.push(w); }); } },
      (q, G) => { const [s] = at({ ask: q.claim }, G, /From (\w) this/), up = early(G, s); assert.ok(G.E.some(([a, b]) => !near(up, a, b))); return 3; },
    ),
  ],
};
export const more = {
  intervals: [(q) => { const up = Object.fromEntries(q.show.table.rows), V = Object.keys(up), count = (left, open) => { if (!left.length && !open.length) return 1; const top = open.at(-1) ?? 'root'; let c = 0; for (const v of left) if (up[v] === top) c += count(left.filter((x) => x !== v), [...open, v]); if (open.length && !left.some((v) => up[v] === top)) c += count(left, open.slice(0, -1)); return c; }; return count(V, []); }],
};
export const also = {
  'dfs-proofs': { 1: proofs(
    (q, G) => { const [a, b] = at({ ask: q.claim }, G, /one of (\w) and (\w)/); let ok = has(G.adj[a], b); many(G, null, 100, (R) => { ok &&= near(R.up, a, b); }); return ok; },
    (q, G) => { let ok = !cyclic(G); many(G, null, 100, (R) => { ok &&= G.E.every(([a, b]) => R.f[b] < R.f[a]); }); return ok; },
  ) },
};
