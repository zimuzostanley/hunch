// Chapter 10: worked out again by deleting every edge and every vertex, listing loops, and trying new cables.
import { INF, add, all, assert, breaks, connected, grab, has, nums as numbers, parts, pieces, pop, proofs, sets, simplePaths, uniq, upTo } from './a-kit.js';

const at = (q, G, re) => grab(q, re).map((v) => G.at[v]);
const word = (G, a) => [...a].sort((x, y) => x - y).map((v) => G.V[v]).join(' ');
const count = (G, E = G.E) => parts(G.n, E);
/** Pieces left when vertex v fails, as masks. */
const fail = (G, v) => { const E = G.E.filter((e) => e[0] !== v && e[1] !== v), left = upTo(G.n).filter((x) => x !== v), out = []; left.forEach((x) => { if (out.some((m) => has(m, x))) return; let m = 1 << x; for (let go = true; go;) { go = false; E.forEach(([a, b]) => { if (has(m, a) !== has(m, b)) { m |= (1 << a) | (1 << b); go = true; } }); } out.push(m); }); return out; };
const weakOf = (G) => upTo(G.n).filter((v) => fail(G, v).length > 1);
const bridgesOf = (G, E = G.E) => E.filter((e) => parts(G.n, E.filter((f) => f !== e)) > parts(G.n, E));
const robust = (G, E) => { const H = { ...G, E }; return parts(G.n, E) === 1 && !weakOf(H).length; };
/** Every loop, as [mask of vertices, mask of edges]. */
function loops(G) { const out = [], ix = (a, b) => G.E.findIndex((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)); const go = (p, m) => { const u = p.at(-1); G.out[u].forEach(([v]) => { if (v === p[0] && p.length > 2 && p[1] < u) out.push([p.reduce((s, x) => s | (1 << x), 0), m | (1 << ix(u, v))]); else if (v > p[0] && !p.includes(v)) go([...p, v], m | (1 << ix(u, v))); }); }; upTo(G.n).forEach((v) => go([v], 0)); return out; }
/** Blocks as sets of edges: two edges belong together if some loop has both. */
const blocksOf = (G) => { const L = loops(G), done = [], out = []; G.E.forEach((_, i) => { if (done.includes(i)) return; const b = G.E.map((e, j) => j).filter((j) => j === i || L.some(([, m]) => has(m, i) && has(m, j))); done.push(...b); out.push(b); }); return out; };
const ends = (G, b) => uniq(b.flatMap((i) => G.E[i].slice(0, 2)));
/** A walk from s without recursion on lows: numbers and parents first, then lows from their meaning. */
function walk(G, s) { const no = {}, up = {}, order = []; const go = (u) => { no[u] = order.push(u); G.out[u].map((e) => e[0]).sort((a, b) => a - b).forEach((v) => { if (!no[v]) { up[v] = u; go(v); } }); }; go(s); const under = (x) => order.filter((v) => { for (let y = v; y !== undefined; y = up[y]) if (y === x) return true; return false; }), spare = (v) => G.out[v].map((e) => e[0]).filter((w) => up[v] !== w && up[w] !== v); return { no, up, order, under, spare, low: (x) => Math.min(...under(x).flatMap((v) => [no[v], ...spare(v).map((w) => no[w])])) }; }
/** Weak spots read off a printed table by the two rules. */
const fromTable = (rows) => { const no = Object.fromEntries(rows.map((x) => [x[0], +x[1]])), kids = (v) => rows.filter((x) => x[2] === v); return rows.filter((x) => (x[2] === 'start' ? kids(x[0]).length > 1 : kids(x[0]).some((k) => +k[3] >= no[x[0]]))).map((x) => x[0]).sort().join(' '); };
const edge = (G, s) => { const [a, b] = [...s].map((x) => G.at[x]), i = G.E.findIndex((e) => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a)); assert.ok(i >= 0, `no edge ${s}`); return G.E[i]; };
const more = (G, ...E) => bridgesOf(G, [...G.E, ...E]).length;

export default {
  'weak-vertices': [
    (q) => fromTable(q.show.table.rows),
    (q, G) => { const W = weakOf(G), E = uniq(bridgesOf(G).flatMap((e) => e.slice(0, 2))); return [W.filter((v) => !E.includes(v)).length, E.filter((v) => !W.includes(v)).length]; },
    breaks(
      (q, G) => { const [, e, x] = q.claim.match(/edge (\w\w) is a bridge.* So (\w) is a weak/); assert.ok(bridgesOf(G).includes(edge(G, e))); assert.ok(!weakOf(G).includes(G.at[x])); return 3; },
      (q, G) => { assert.equal(bridgesOf(G).length, 0); const c = G.at[q.claim.match(/without (\w) as well/)[1]]; assert.ok(weakOf(G).includes(c)); const [e, f] = [...q.lines[1].matchAll(/edge (\w\w)/g)].map((m) => G.E.indexOf(edge(G, m[1]))), L = loops(G); assert.ok(L.some((l) => has(l[1], e)) && L.some((l) => has(l[1], f))); return L.some((l) => has(l[1], e) && has(l[1], f)) ? 3 : 2; },
      (q, G) => { const s = G.at[q.claim.match(/Then (\w) is a weak/)[1]]; return weakOf(G).includes(s) ? -1 : 4; },
    ),
    proofs(
      (q, G) => { const [, e, x, z] = q.claim.match(/^(\w\w) is a bridge.* and (\w) has another neighbour, (\w)\./); return bridgesOf(G).includes(edge(G, e)) && weakOf(G).includes(G.at[x]) && e.includes(x) && !e.includes(z) && Boolean(edge(G, x + z)); },
      (q, G) => { const [, s, u, n, w, l] = q.claim.match(/from (\w), .* gives (\w) the number (\d+) and its child (\w) the low (\d+)/), W = walk(G, G.at[s]); assert.deepEqual([W.no[G.at[u]], W.low(G.at[w]), W.up[G.at[w]]], [+n, +l, G.at[u]]); return !fail(G, G.at[u]).some((m) => has(m, G.at[s]) && has(m, G.at[w])); },
    ),
  ],
  'low-values': [
    (q, G) => { const [a, b] = at(q, G, /one from (\w) and one from (\w),/), [v] = at(q, G, /low of (\w) in/); return [walk(G, a).low(v), walk(G, b).low(v)]; },
    (q, G) => { const [s] = at(q, G, /walk from (\w) takes/), W = walk(G, s), low = {}, state = {}; const go = (u) => { low[u] = W.no[u]; state[u] = 1; G.out[u].map((e) => e[0]).sort((x, y) => x - y).forEach((w) => { if (w === W.up[u]) return; if (state[w]) low[u] = Math.min(low[u], low[w]); else { go(w); low[u] = Math.min(low[u], low[w]); } }); }; go(s); const kids = (v) => W.order.filter((w) => W.up[w] === v), said = W.order.filter((v) => (v === s ? kids(v).length > 1 : kids(v).some((w) => low[w] >= W.no[v]))); return word(G, weakOf(G).filter((v) => !said.includes(v))); },
    (q) => { const R = q.show.table.rows, no = Object.fromEntries(R.map((x) => [x[0], +x[1]])), by = Object.fromEntries(R.map((x) => [+x[1], x[0]])), up = Object.fromEntries(R.map((x) => [x[0], x[2]])), above = (v) => { const p = []; for (let y = up[v]; y !== 'start'; y = up[y]) p.push(y); return p; }, spare = R.flatMap((x) => above(x[0]).slice(1).map((y) => [x[0], y])), under = (x) => R.map((z) => z[0]).filter((v) => v === x || above(v).includes(x)), fits = (E) => R.every((x) => Math.min(...under(x[0]).flatMap((v) => [no[v], ...E.filter((e) => e[0] === v).map((e) => no[e[1]])])) === +x[3]); assert.ok(by[1]); for (let k = 0; ; k++) { const go = (i, E) => (E.length === k ? fits(E) : spare.slice(i).some((e, j) => go(i + j + 1, [...E, e]))); if (go(0, [])) return R.length - 1 + k; } }, // the fewest unused edges that give this table
  ],
  'new-cables': [
    (q, G) => { const E = G.E.flatMap(([a, b, w]) => Array(w).fill(0).map(() => [a, b, 1])); return [bridgesOf(G, E).length, bridgesOf(G).length]; },
    (q, G) => { const m = G.E.length, k = +grab(q, /costs (\d+) euros/)[0]; let best = 0; const B = bridgesOf(G); best = m - B.length; const flat = G.E.filter((e) => !B.includes(e)); let ok = !flat.length; for (let s = 0; s < 1 << flat.length && !ok; s++) { const arcs = [...B.flatMap(([a, b]) => [[a, b], [b, a]]), ...flat.map(([a, b], i) => (has(s, i) ? [a, b] : [b, a]))], full = (A) => { let r = 1; for (let g = true; g;) { g = false; A.forEach(([a, b]) => { if (has(r, a) && !has(r, b)) { r |= 1 << b; g = true; } }); } return r === all(G); }; ok = full(arcs) && full(arcs.map(([a, b]) => [b, a])); } assert.ok(ok, 'no such plan'); return [best, best * k]; },
    (q, G) => more(G, at(q, G, /from (\w) to (\w)\./)),
    (q, G) => Math.min(...upTo(G.n).flatMap((a) => upTo(a).map((b) => more(G, [a, b])))),
  ],
  'edge-pile': [
    (q, G) => { const [s] = at(q, G, /walk from (\w) takes/), W = walk(G, s), done = [], close = (u) => { W.order.filter((v) => W.up[v] === u).forEach((v) => { close(v); done.push(v); }); }; close(s); const w = done.find((v) => W.low(v) >= W.no[W.up[v]]), i = G.E.indexOf(G.E.find((e) => e.slice(0, 2).includes(w) && e.slice(0, 2).includes(W.up[w]))); return word(G, ends(G, blocksOf(G).find((b) => b.includes(i)))); },
    (q, G) => { const [s] = at(q, G, /walk from (\w) takes/), used = new Set(), seen = new Set(), pile = [], B = blocksOf(G); let top = 0, after = null; const put = (i) => { if (used.has(i)) return false; used.add(i); pile.push(i); top = Math.max(top, pile.length); return true; }, go = (u) => { seen.add(u); G.out[u].map((e) => e[0]).sort((a, b) => a - b).forEach((v) => { const i = G.E.findIndex((e) => e.slice(0, 2).includes(u) && e.slice(0, 2).includes(v)), fresh = !seen.has(v); if (!put(i) || !fresh) return; go(v); const b = B.find((x) => x.includes(i)); if (Math.min(...b.map((j) => pile.indexOf(j)).filter((j) => j >= 0)) === pile.indexOf(i)) { b.forEach((j) => { assert.ok(pile.includes(j)); pile.splice(pile.indexOf(j), 1); }); after ??= pile.length; } }); }; go(s); assert.equal(pile.length, 0); return [top, after]; },
  ],
  'block-tree': [
    (q, G) => { const [c] = at(q, G, /vertex (\w) fails/), P = fail(G, c); let k = 0; upTo(G.n).forEach((a) => upTo(a).forEach((b) => { if (a !== c && b !== c && !P.some((m) => has(m, a) && has(m, b))) k++; })); return [P.length, k]; },
    (q, G) => { const [x, y] = at(q, G, /from (\w) to (\w)\?/), P = simplePaths(G, x, y); return word(G, upTo(G.n).filter((v) => v !== x && v !== y && P.every((p) => p.includes(v)))); },
    (q) => { const m = q.ask.match(/has (\d+) blocks? with (\d+) vertices, (\d+) blocks? with (\d+) vertices and (\d+) bridges/).slice(1).map(Number), size = [...Array(m[0]).fill(m[1]), ...Array(m[2]).fill(m[3]), ...Array(m[4]).fill(2)]; let n = 0, weak = 0; size.forEach((s, i) => { n += s; if (i) { n--; weak++; } }); return [n, weak]; },
    (q) => { const [n, k] = numbers(q.ask); let best = 0; const pack = (left, most, room, edges) => { if (!room) { if (!left) best = Math.max(best, edges); return; } for (let x = Math.min(most, left); x * room >= left && x >= 1; x--) { pack(left - x, x, room - 1, edges + (x * (x - 1)) / 2); if (room > 3 && x < most) break; } }; if (/bridges/.test(q.ask)) { for (let a = 1; a <= n - k; a++) { const b = n - k + 1 - a; best = Math.max(best, (a * (a - 1)) / 2 + (b * (b - 1)) / 2 + k); } } else { for (let a = 2; a <= n - k; a++) { const b = n - k + 2 - a; best = Math.max(best, (a * (a - 1)) / 2 + (b * (b - 1)) / 2 + (k - 1)); } } return best; }, // any two parts, the rest as small as allowed
  ],
  'close-gaps': [
    (q, G) => { const E = grab(q, /in pairs: (.*?)\. One/)[0].split(', ').map((s) => s.split('–').map((x) => G.at[x])), B = bridgesOf(G, [...G.E, ...E]); assert.equal(bridgesOf(G).length, G.E.length); assert.equal(B.length, 1); const d = (v) => G.E.filter((e) => e[0] === v || e[1] === v).length; assert.deepEqual(E.flat().sort((a, b) => a - b), upTo(G.n).filter((v) => d(v) === 1)); return word(G, B[0].slice(0, 2)); },
    (q, G) => { const spare = upTo(G.n).flatMap((a) => upTo(a).map((b) => [b, a])).filter(([a, b]) => !G.E.some((e) => e[0] === a && e[1] === b)); for (let k = 1; ; k++) { const go = (i, E) => (E.length === k ? robust(G, [...G.E, ...E]) : spare.slice(i).some((e, j) => go(i + j + 1, [...E, e]))); if (go(0, [])) return k; assert.ok(k < 5); } },
    proofs(
      (q, G) => { const k = numbers(q.claim)[0], B = bridgesOf(G), P = sets(q.lines[0]).map((c) => c.map((v) => G.at[v])); assert.ok(P.every((c) => B.filter((e) => c.includes(e[0]) !== c.includes(e[1])).length === 1)); if (k > 3) return true; const spare = upTo(G.n).flatMap((a) => upTo(a).map((b) => [b, a])), go = (i, E) => (E.length === k - 1 ? bridgesOf(G, [...G.E, ...E]).length === 0 : spare.slice(i).some((e, j) => go(i + j + 1, [...E, e]))); return !go(0, []); },
      (q) => { const [L, , L2] = numbers(q.claim), k = L / 2; assert.equal(L, L2); assert.ok(q.claim.includes(`$i + ${k}$`)); for (let len = 1; len <= Math.min(k, 60); len++) for (let i = 0; i < L; i += Math.max(1, Math.floor(L / 60))) { const run = (x) => (x - i + L) % L < len; if (upTo(L).filter(run).every((x) => run((x + k) % L))) return false; } return true; },
    ),
  ],
  'two-rounds': [
    (q, G) => { const [x] = at(q, G, /loop with (\w)\?/), L = loops(G).filter((l) => has(l[0], x)); return word(G, upTo(G.n).filter((v) => v !== x && L.some((l) => has(l[0], v)))); },
    (q) => { const a = +grab(q, /loop with (\d+) vertices/)[0], ear = numbers(grab(q, /contain (.*?) new vertices/)[0]); let n = a, m = a; ear.forEach((x) => { n += x; m += x + 1; }); return [n, m, m - n]; },
    breaks(
      (q, G) => { const [, x, c, y] = q.claim.match(/network (\w) and (\w) lie on a common loop, and \w and (\w) do/).map((v) => G.at[v] ?? v), L = loops(G), both = (a, b) => L.some((l) => has(l[0], a) && has(l[0], b)); assert.ok(both(x, c) && both(c, y)); return both(x, y) ? -1 : 3; },
      (q, G) => { assert.ok(upTo(G.n).every((v) => G.out[v].length > 1)); assert.ok(bridgesOf(G).length); return 2; },
      (q, G) => { assert.ok(robust(G, G.E)); const [u, v] = q.claim.match(/from (\w) to (\w)\. Then/).slice(1).map((x) => G.at[x]); return robust({ ...G, n: G.n + 1 }, [...G.E, [u, G.n], [v, G.n]]) ? -1 : 0; },
    ),
    (q, G) => { let best = 0; const m = G.E.length; assert.ok(robust(G, G.E)); for (let s = 0; s < 1 << m; s++) if (pop(s) > best && m - pop(s) >= G.n && robust(G, G.E.filter((_, i) => !has(s, i)))) best = pop(s); return best; },
    proofs(
      (q) => { const [n, m] = numbers(q.claim); assert.equal(n, m); for (const k of [4, 5]) { const E = upTo(k).flatMap((a) => upTo(a).map((b) => [b, a])); for (let s = 0; s < 1 << E.length; s++) { const F = E.filter((_, i) => has(s, i)); if (robust({ n: k, E: F }, F)) { assert.ok(F.length >= k); if (F.length === k) assert.ok(upTo(k).every((v) => F.filter((e) => e.includes(v)).length === 2)); } } } return true; },
      (q, G) => { const i = G.E.indexOf(edge(G, q.claim.match(/edge (\w\w) lies/)[1])), L = loops(G).filter((l) => has(l[1], i)); return robust(G, G.E) && upTo(G.n).every((v) => L.some((l) => has(l[0], v))); },
    ),
  ],
};
