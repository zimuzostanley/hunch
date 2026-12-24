// Chapter 7: ways are listed one by one, limits are tried value by value, queues are worked by hand.
import { INF, add, assert, breaks, dist, grab, has, nums, permutations, proofs, simplePaths, uniq, upTo } from './a-kit.js';

const letters = (G, s) => s.match(/[A-J]/g).map((v) => G.at[v]), arcsOf = (G, s) => [...s.matchAll(/([A-J])→([A-J])/g)].map(([, a, b]) => G.arcs.find((e) => e[0] === G.at[a] && e[1] === G.at[b])), named = (G, L) => L.map((v) => G.V[v]).sort().join(' ');
/** Every closed way without a repeated vertex, as [weight, mask]. */
const loops = (G) => { const out = []; for (let s = 0; s < G.n; s++) { const go = (u, m, w) => G.arcs.forEach(([a, b, x]) => { if (a !== u) return; if (b === s) out.push([w + x, m]); else if (b > s && !has(m, b)) go(b, m | (1 << b), w + x); }); go(s, 1 << s, 0); } return out; };
const reach = (G, s) => { const seen = [s]; for (const u of seen) for (const [a, b] of G.arcs) if (a === u && !seen.includes(b)) seen.push(b); return seen; };
/** All labels after k rounds. hop: each round reads only old labels. */
const rounds = (G, s, order, k, hop) => { let d = upTo(G.n).map((v) => (v === s ? 0 : INF)); for (let i = 0; i < k; i++) { const old = [...d]; for (const [a, b, w] of order) d[b] = Math.min(d[b], (hop ? old : d)[a] + w); } return d; };
/** Least weight over all ways without repeated vertices. */
const listed = (G, s, t) => (s === t ? 0 : Math.min(...simplePaths(G, s, t).map((p) => add(p.slice(1).map((v, i) => Math.min(...G.out[p[i]].filter((e) => e[0] === v).map((e) => e[1])))))));
const settled = (G, s) => { const d = Array(G.n).fill(INF), done = []; d[s] = 0; for (;;) { const u = upTo(G.n).filter((v) => !done.includes(v) && d[v] < INF).reduce((m, v) => (m < 0 || d[v] < d[m] ? v : m), -1); if (u < 0) return d; done.push(u); G.out[u].forEach(([v, w]) => { if (!done.includes(v)) d[v] = Math.min(d[v], d[u] + w); }); } };
const right = (G, s) => { const d = settled(G, s); return upTo(G.n).every((v) => d[v] === listed(G, s, v)); };
const change = (G, i, w) => { const arcs = G.arcs.map((e, j) => (j === i ? [e[0], e[1], w] : e)); return { ...G, arcs, out: upTo(G.n).map((u) => arcs.filter((e) => e[0] === u).map((e) => [e[1], e[2]])) }; };

export default {
  'edge-rounds': [
    (q, G) => { const s = letters(G, grab(q, /starts at (\w)/)[0])[0], E = arcsOf(G, q.ask.split('every round:')[1].split('. New')[0]); assert.equal(E.length, G.arcs.length); let k = 0; while (String(rounds(G, s, E, k)) !== String(rounds(G, s, E, k + 1))) k++; return k; },
    (q, G) => { const s = letters(G, grab(q, /from (\w),/)[0])[0], t = letters(G, grab(q, /give (\w)\?/)[0])[0], E = [...G.arcs].sort((a, b) => a[0] - b[0] || a[1] - b[1]); return [rounds(G, s, E, 2)[t], rounds(G, s, E, 2, true)[t]]; },
    (q) => { const n = +grab(q, /through (\d+) towns/)[0], back = /last one back/.test(q.ask), k = back ? (/after once/.test(q.ask) ? 1 : /after twice/.test(q.ask) ? 2 : +grab(q, /after (\d+) times/)[0]) : +grab(q, /after (\d+) of them/)[0], E = upTo(n - 1).map((i) => [i, i + 1, 1]), order = back ? [...E].reverse() : [...E.filter((e) => e[0] % 2), ...E.filter((e) => e[0] % 2 === 0)], good = (r) => rounds({ n }, 0, order, r).filter((x, i) => x === i).length; let need = 0; while (good(need) < n) need++; return back ? [good(k), need * (n - 1)] : [need, good(k)]; },
  ],
  'loops-below-zero': [
    (q, G) => { const s = letters(G, grab(q, /way from (\w)/)[0])[0], bad = loops(G).filter((c) => c[0] < 0), R = reach(G, s); return named(G, R.filter((v) => bad.some(([, m]) => upTo(G.n).some((x) => has(m, x) && R.includes(x) && reach(G, x).includes(v))))); },
    (q, G) => { const bad = loops(G).filter((c) => c[0] < 0); assert.equal(bad.length, 1); const from = Object.fromEntries([...q.ask.matchAll(/([A-J]) from ([A-J])/g)].map((m) => [G.at[m[1]], G.at[m[2]]])); upTo(G.n).filter((v) => has(bad[0][1], v)).forEach((v) => assert.ok(has(bad[0][1], from[v]))); return named(G, upTo(G.n).filter((v) => has(bad[0][1], v))); },
    (q, G) => 2 ** Math.max(...loops(G).map((c) => c[0])),
  ],
  'settled-wrong': [
    (q, G) => { const s = letters(G, grab(q, /starts at (\w)/)[0])[0], [[a, b]] = arcsOf(G, q.ask), i = G.arcs.findIndex((e) => e[0] === a && e[1] === b); assert.ok(right(G, s)); let w = G.arcs[i][2]; while (right(change(G, i, w - 1), s)) { w--; assert.ok(w > -40); } return w; },
    breaks(
      (q, G) => { const [, s, t, c] = q.claim.match(/way from (\w) to (\w) here, add (\d+)/), P = simplePaths(G, G.at[s], G.at[t]).map((p) => [add(p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1])), p.length - 1]), old = Math.min(...P.map((p) => p[0])), now = Math.min(...P.map((p) => p[0] + c * p[1])); assert.ok(P.filter((p) => p[0] + c * p[1] === now).every((p) => p[0] > old)); assert.ok(G.arcs.every((e) => e[2] + +c >= 0)); return 2; },
      (q, G) => { const s = G.at[q.claim.match(/leave (\w) have/)[1]]; assert.ok(G.arcs.every(([a, b, w]) => b !== s && (a === s || w >= 0))); assert.ok(right(G, s)); return -1; },
      (q, G) => { const s = G.at[q.claim.match(/algorithm from (\w)/)[1]]; assert.ok(loops(G).every((c) => c[0] >= 0) && !right(G, s)); return 2; },
      (q, G) => { assert.equal(G.E.filter((e) => e[2] <= 0).length, 1); assert.ok(!G.directed && loops(G).some((c) => c[0] < 0)); return 1; },
      (q, G) => { const s = G.at[q.claim.match(/graph from (\w)/)[1]], v = G.at[q.claim.match(/label of (\w)/)[1]], E = [...G.arcs].sort((a, b) => a[0] - b[0] || a[1] - b[1]); assert.equal(rounds(G, s, E, 1)[v], rounds(G, s, E, 2)[v]); assert.ok(rounds(G, s, E, 2)[v] > listed(G, s, v)); return 2; },
    ),
    (q, G) => { const s = letters(G, grab(q, /starts at (\w)\./)[0])[0], d = Array(G.n).fill(INF), inn = Array(G.n).fill(false); d[s] = 0; inn[s] = true; let count = 0; for (;;) { let u = -1; for (let v = 0; v < G.n; v++) if (inn[v] && (u < 0 || d[v] < d[u])) u = v; if (u < 0) return count; inn[u] = false; count++; for (const [v, w] of G.out[u]) if (d[u] + w < d[v]) { d[v] = d[u] + w; inn[v] = true; } } },
  ],
  'heap-notes': [
    (q, G) => { const s = letters(G, grab(q, /starts at (\w)/)[0])[0], D = dist(G, s), order = upTo(G.n).sort((a, b) => D[a] - D[b] || a - b); let put = 1; for (const v of order) { if (v === s) continue; let low = INF; for (const u of order) { if (u === v) break; const e = G.out[u].find((x) => x[0] === v); if (e && D[u] + e[1] < low) { low = D[u] + e[1]; put++; } } } return [put, put - G.n]; },
    (q) => { const n = +grab(q, /^(\d+) vertices/)[0], k = +grab(q, /in for vertex (\d+)/)[0], d = upTo(n + 1).map((i) => (i === 1 ? 0 : INF)), put = upTo(n + 1).map(() => 0); put[1] = 1; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) if (d[i] + 2 * (j - i) - 1 < d[j]) { d[j] = d[i] + 2 * (j - i) - 1; put[j]++; } assert.ok(d.slice(2).every((x, i) => x >= d[i + 1])); return [put[k], add(put) - n]; },
  ],
  'heap-width': [
    (q) => { const n = +grab(q, /on ([\d,]+) vertices/)[0].replace(/,/g, ''), k = Math.log2(n) * grab(q, /takes \$(\d+)\(n/)[0], own = +(q.ask.match(/takes \$(\d+)n\^2/)?.[1] ?? 1), wins = (m) => own * n * n + m < (n + m) * k; let lo = 0, hi = 4 * n * n; while (hi - lo > 1) { const m = Math.floor((lo + hi) / 2); if (wins(m)) hi = m; else lo = m; } return hi; },
    (q) => { const m = +grab(q, /and (\d+) times as many/)[0], each = +(q.ask.match(/costs \$(\d)d/)?.[1] ?? 1); let best = null; for (const [d, h] of q.show.table.rows.map((x) => x.map(Number))) { assert.equal(d ** h, 4096); const c = each * d * h + m * h; if (!best || c < best[1]) best = [d, c]; } return best; },
  ],
  'map-copies': [
    (q, G) => { const [s, t] = letters(G, grab(q, /go from (\w) to (\w)/).join('')); return Math.min(...simplePaths(G, s, t).map((p) => { const w = p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1]); return add(w) - Math.max(...w); })); },
    (q, G) => { const [s, t] = letters(G, grab(q, /from (\w) to (\w)/).join('')), odd = /odd number/.test(q.ask); let row = upTo(G.n).map((v) => (v === s ? 0 : INF)), best = INF; for (let k = 1; k <= 2 * G.n + 2; k++) { row = upTo(G.n).map((v) => Math.min(INF, ...G.arcs.filter((e) => e[1] === v).map(([a, , w]) => row[a] + w))); if (k % 2 === +odd) best = Math.min(best, row[t]); } return best; },
    (q, G) => { const [s, t, x, y] = letters(G, grab(q, /from (\w) to (\w) and must pass through (\w) and (\w)/).join('')); return Math.min(...[...permutations([x, y])].map((p) => add([s, ...p].map((v, i) => dist(G, v)[[...p, t][i]])))); },
    (q, G) => { const [s, t] = letters(G, grab(q, /from (\w) to (\w)/).join('')); return Math.max(...G.E.map((e) => dist(G, s, G.arcs.filter(([a, b]) => !((a === e[0] && b === e[1]) || (a === e[1] && b === e[0]))))[t])); },
  ],
  'string-limits': [
    (q, G) => { const s = letters(G, grab(q, /\. (\w) happens at time 0/)[0])[0], t = letters(G, grab(q, /time for (\w)/)[0])[0]; return listed(G, s, t); },
    (q, G) => { const [[a, b]] = arcsOf(G, q.ask), i = G.arcs.findIndex((e) => e[0] === a && e[1] === b), ok = (H) => loops(H).every((c) => c[0] >= 0); assert.ok(!ok(G)); let k = 0; while (!ok(change(G, i, G.arcs[i][2] + k))) { k++; assert.ok(k < 60); } return k; },
    (q, G) => { const [s, t] = letters(G, grab(q, /after (\w) does (\w)/).join('')), ok = (x) => { const arcs = [...G.arcs, [s, t, x], [t, s, -x]], H = { n: G.n, arcs }; return loops(H).every((c) => c[0] >= 0); }, good = upTo(101).map((i) => i - 50).filter(ok); assert.ok(good.length && good[0] > -50 && good.at(-1) < 50); return [good[0], good.at(-1)]; }, // t is pinned x hours after s, and every loop is tried
    proofs(
      (q, G) => { const s = G.at[q.claim.match(/x_\{(\w)\}/)[1]], D = upTo(G.n).map((v) => listed(G, s, v)); return D.every((x) => x < INF) && G.arcs.every(([a, b, w]) => D[b] <= D[a] + w) && loops(G).every((c) => c[0] >= 0); },
      (q, G) => { const [, way, w] = q.claim.match(/loop ((?:\w )+)has weight (−?\d+)/), p = letters(G, way), sum = add(p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1])); assert.equal(sum, nums(w)[0]); assert.equal(uniq(p).length, p.length - 1); return sum < 0 && p[0] === p.at(-1); },
    ),
  ],
};
export const also = { 'relax-proofs': { 1: proofs(
  (q, G) => { const p = letters(G, q.claim.match(/graph ((?:\w )+)is a/)[1]), m = G.at[q.claim.match(/way from \w to (\w)\.$/)[1]], w = (r) => add(r.slice(1).map((v, i) => G.out[r[i]].find((e) => e[0] === v)[1])), cut = p.slice(0, p.indexOf(m) + 1); return w(p) === listed(G, p[0], p.at(-1)) && w(cut) === listed(G, p[0], m); },
  (q, G) => { const s = G.at[q.claim.match(/Ford from (\w)/)[1]]; assert.equal(G.n, 6); return rounds(G, s, G.arcs, 5).every((x, v) => x === listed(G, s, v)); },
) } };
