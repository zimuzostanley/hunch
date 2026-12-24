// Chapter 9: tables are filled by relaxing arcs from every start, loops are listed one by one, powers count walks edge by edge.
import { INF, add, assert, breaks, dist, grab, has, nums, permutations, proofs, read, simplePaths, uniq, upTo } from './a-kit.js';

const L = (G, s) => s.match(/[A-J]/g).map((v) => G.at[v]), all = (G) => upTo(G.n).map((s) => dist(G, s)), num = (x) => (x === '∞' ? INF : Number(x.replace('−', '-'))), big = (s) => Number(s.replace(/,/g, ''));
const weights = (G, p) => p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1]), reach = (G, s) => upTo(G.n).filter((v) => dist(G, s, G.arcs.map(([a, b]) => [a, b, 1]))[v] < INF);
/** Shortest ways that pass only through allowed vertices. */
const inside = (G, ok) => upTo(G.n).map((s) => upTo(G.n).map((t) => (s === t ? 0 : Math.min(INF, ...simplePaths(G, s, t).filter((p) => p.slice(1, -1).every((v) => ok.includes(v))).map((p) => add(weights(G, p)))))));
/** Every loop without repeated vertices, once, from its smallest vertex. */
const loops = (G) => { const out = []; for (let m = 1; m < 1 << G.n; m++) { const S = upTo(G.n).filter((v) => has(m, v)); if (S.length < 2) continue; for (const p of permutations(S.slice(1))) { const c = [S[0], ...p, S[0]], w = c.slice(1).map((v, i) => G.out[c[i]].find((e) => e[0] === v)?.[1]); if (w.every((x) => x !== undefined)) out.push({ c: c.slice(0, -1), w: add(w) }); } } return out; };
const bad = (G) => loops(G).filter((x) => x.w < 0), named = (G, q) => { const [, s, w] = q.claim.match(/loop ((?:\w )+\w) in this graph has weight (−?\d+)/), p = L(G, s); assert.equal(p[0], p.at(-1)); assert.equal(add(weights(G, p)), num(w)); assert.ok(num(w) < 0); return p; };
const steps = (G, s, k) => { let d = upTo(G.n).map((v) => (v === s ? 0 : INF)); for (let i = 0; i < k; i++) { const e = [...d]; G.arcs.forEach(([a, b, w]) => { e[b] = Math.min(e[b], d[a] + w); }); d = e; } return d; };
const pairs = (n) => upTo(n).flatMap((u) => upTo(n).filter((v) => v > u).map((v) => [u, v])), least = (G, s, t) => { const P = simplePaths(G, s, t).map((p) => [p, add(weights(G, p))]), m = Math.min(...P.map((x) => x[1])); return P.filter((x) => x[1] === m).map((x) => x[0]); };
const redraw = (G, E) => read({ show: { graph: { directed: G.directed, nodes: G.V.map((id) => ({ id })), edges: E.map(([a, b, w]) => [G.V[a], G.V[b], w]) } } });
const RULE = [[/total/, 'along: add, among: smallest'], [/largest value that gets through/, 'along: smaller, among: largest'], [/worst part is least bad/, 'along: larger, among: smallest'], [/number of different ways/, 'along: multiply, among: add'], [/most reliable/, 'along: multiply, among: largest'], [/can be reached at all/, 'along: and, among: or']];

export default {
  'stopover-table': [
    (q) => { const T = q.show.table.rows.map((x) => x.slice(1).map(num)), V = q.show.table.rows.map((x) => x[0]), k = V.indexOf(grab(q, /Now (\w) is allowed/)[0]); return T.flatMap((row, i) => row.filter((x, j) => T[i][k] < INF && T[k][j] < INF && T[i][k] + T[k][j] < x)).length; },
    (q) => { const T = Object.fromEntries(q.show.table.rows.map((x) => [x[0], Object.fromEntries(q.show.table.head.slice(1).map((v, j) => [v, x[j + 1]]))])), [s, t] = grab(q, /way from (\w) to (\w), both/), go = (v) => (v === s ? s : `${go(T[s][v])} ${v}`); return go(t); },
    (q, G) => { const [s, t] = L(G, grab(q, /leave for (\w) to (\w),/).join('')), d = new Map(upTo(G.n * G.n).map((x) => [x, x % (G.n + 1) ? INF : 0])); G.arcs.forEach(([a, b, w]) => d.set(a * G.n + b, w)); for (let x = 0; x < G.n * G.n; x++) for (let k = 0; k < G.n; k++) d.set(x, Math.min(d.get(x), d.get(Math.floor(x / G.n) * G.n + k) + d.get(k * G.n + (x % G.n)))); return [d.get(s * G.n + t), dist(G, s)[t]]; },
    breaks(
      (q, G) => { assert.equal(bad(G).length, 0); const k = G.at[q.claim.match(/stopover (\w)/)[1]], old = inside(G, upTo(k)), now = inside(G, upTo(k + 1)); upTo(G.n).forEach((i) => assert.ok(old[i][k] === now[i][k] && old[k][i] === now[k][i])); return -1; },
      (q, G) => { assert.equal(bad(G).length, 0); return 2; },
      (q, G) => { const [, a, b, c, d] = q.claim.match(/from (\w) to (\w) here has the 2 stopovers (\w) and (\w)/), [s, t] = L(G, a + b); assert.ok(least(G, s, t).some((p) => p.map((v) => G.V[v]).join('') === a + c + d + b)); return 1; },
    ),
  ],
  'diagonal-signs': [
    (q, G) => { const B = bad(G); assert.ok(B.length); return add(upTo(G.n).map((u) => upTo(G.n).filter((v) => reach(G, u).some((x) => B.some((c) => c.c.includes(x)) && reach(G, x).includes(v))).length)); },
    (q, G) => { let d = upTo(G.n).map((i) => upTo(G.n).map((j) => (i === j ? 0 : G.out[i].find((e) => e[0] === j)?.[1] ?? INF))); for (let k = 0; k < G.n; k++) { d = d.map((row, i) => row.map((x, j) => Math.min(x, d[i][k] + d[k][j]))); if (d.some((row, i) => row[i] < 0)) return G.V[k]; } return null; },
    proofs(
      (q, G) => { const p = named(G, q), z = G.V[Math.max(...p)]; return q.claim.includes(`the entry (${z}, ${z}) at most`); },
      (q, G) => bad(G).length === 0,
    ),
  ],
  'min-plus': [
    (q) => { const T = q.show.table.rows.map((x) => x.map(num)), ask = [...q.ask.matchAll(/\((\d), (\d)\)/g)].map((m) => [m[1] - 1, m[2] - 1]); return ask.map(([i, j]) => T[i].slice(0, 3).map((a, k) => a + T[k][3 + j]).sort((x, y) => x - y)[0]); },
    (q, G) => { const [s, t] = L(G, grab(q, /entry \((\w), (\w)\)/).join('')), k = +grab(q, /\$W\^(\d)\$, and/)[0]; return [steps(G, s, k)[t], steps(G, s, 6)[t]]; },
    (q) => { const n = big(grab(q, /has ([\d,]+) vertices/)[0]), k = +grab(q, /its power (\d+)/)[0]; let e = 1, c = 0; while (e < n - 1) { e *= 2; c++; } const f = (x) => (x === 1 ? 0 : x % 2 ? f(x - 1) + 1 : f(x / 2) + 1); return [c, f(k)]; },
    proofs(
      (q) => { const s = nums(q.claim).slice(0, 6); return s[1] === s[2] && s[3] === s[4]; },
      (q, G) => upTo(G.n).every((s) => steps(G, s, 8).join() === steps(G, s, 6).join()) && bad(G).length === 0,
    ),
  ],
  'other-rules': [
    (q) => { const hit = RULE.filter(([x]) => x.test(q.ask)); assert.equal(hit.length, 1); return hit[0][1]; },
    (q, G) => { const [s, t] = L(G, grab(q, /to get from (\w) to (\w)\? Now/).join('')), ok = (f) => { const H = redraw(G, G.arcs.filter((e) => f(e[2]))); return reach(H, s).includes(t); }, W = uniq(G.arcs.map((e) => e[2])); return [Math.max(...W.filter((x) => ok((w) => w >= x))), Math.min(...W.filter((x) => ok((w) => w <= x)))]; },
    (q, G) => { const [s, t] = L(G, grab(q, /shortest way from (\w) to (\w),/).join('')), d = dist(G, s), f = (v) => (v === s ? 1 : add(G.arcs.filter(([a, b, w]) => b === v && d[a] + w === d[b]).map((e) => f(e[0])))); return [d[t], f(t)]; },
    (q, G) => { const x = L(G, grab(q, /other than (\w)/)[0])[0], P = pairs(G.n).filter((p) => !p.includes(x)).map(([u, v]) => least(G, u, v).map((p) => p.includes(x))); return [P.filter((p) => p.some(Boolean)).length, P.filter((p) => p.every(Boolean)).length]; },
  ],
  'one-edge-changes': [
    (q, G) => { const [a, b] = L(G, grab(q, /from (\w) to (\w) may/).join('')), D = all(G), put = (w) => redraw(G, [...G.arcs, [a, b, w]]), W = upTo(121).map((x) => x - 60).filter((w) => !bad(put(w)).length); return [Math.max(...W.filter((w) => all(put(w)).join() !== D.join())), W[0]]; },
    (q, G) => { const e = L(G, grab(q, /road (\w\w) is/)[0]), D = all(G), H = all(redraw(G, G.E.filter(([a, b]) => !(e.includes(a) && e.includes(b))))); return pairs(G.n).filter(([u, v]) => H[u][v] > D[u][v]).length; },
    (q, G) => { const w = +grab(q, /length (\d+) may/)[0], wide = (H) => Math.max(...all(H).flat()), free = pairs(G.n).filter(([u, v]) => !G.out[u].some((e) => e[0] === v)); return [wide(G), Math.min(...free.map(([u, v]) => wide(redraw(G, [...G.E, [u, v, w]]))))]; },
  ],
  'height-start': [
    (q) => { const n = big(grab(q, /has ([\d,]+) vertices/)[0]), [a, b] = [grab(q, /steps of (\d+) ns each\. Running/)[0], grab(q, /log_2 n\$ steps of (\d+) ns/)[0]].map(BigInt), k = BigInt(Math.round(Math.log2(n))), N = BigInt(n), wins = (m) => b * N * (N + m) * k < a * N ** 3n; let m = 0n; for (let s = 1n << 40n; s; s >>= 1n) if (wins(m + s)) m += s; return Number(m); },
    (q, G) => upTo(G.n).filter((v) => reach(G, v).length === G.n).map((v) => G.V[v]).join(' ') || 'none',
    proofs((q, G) => bad(G).length === 0, (q, G) => named(G, q).length > 3),
  ],
};
