// Chapter 1: worked out again from the words and pictures.
import { INF, add, all, assert, connected, fewest, grab, matrix, mul, nums, pieces, pop, proofs, simplePaths, upTo, has } from './a-kit.js';

const arr = (s) => s.split(', ').map(Number);
const listed = (s) => [...s.matchAll(/(\d+)→(\d+)/g)].map((m) => [+m[1], +m[2]]);
const unpack = (q) => { const [h, d] = grab(q, /head = \[([^\]]*)\](?: and|,) dest = \[([^\]]*)\]/).map(arr), E = []; for (let v = 0; v + 1 < h.length; v++) for (let i = h[v]; i < h[v + 1]; i++) E.push([v, d[i]]); return { n: h.length - 1, E }; };
const cells = (q) => q.show.code.split('\n').map((l) => l.split(' '));
const longest = (G) => { let best = 0; for (let s = 0; s < G.n; s++) for (let t = 0; t < G.n; t++) if (s !== t) for (const p of simplePaths(G, s, t)) best = Math.max(best, p.length - 1); return best; };

export default {
  'flat-arrays': [
    (q) => { const E = listed(q.ask), n = +grab(q, /0 to (\d+)/)[0] + 1, u = +grab(q, /Find head\[(\d+)\]/)[0], i = +grab(q, /dest\[(\d+)\]\.$/)[0], packed = upTo(n).flatMap((v) => E.filter((e) => e[0] === v)); return [packed.filter((e) => e[0] < u).length, packed[i][1]]; },
    (q) => { const { n, E } = unpack(q), v = +grab(q, /point at vertex (\d+)/)[0]; let two = 0; for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) if (E.some((e) => e[0] === a && e[1] === b) && E.some((e) => e[0] === b && e[1] === a)) two++; return [E.filter((e) => e[1] === v).length, two]; },
    (q) => { const { n, E } = unpack(q), u = +grab(q, /new arrays, what are head\[(\d+)\]/)[0], i = +grab(q, /dest\[(\d+)\]\?/)[0], back = upTo(n).flatMap((v) => E.filter((e) => e[1] === v).map((e) => [v, e[0]])); return [back.filter((e) => e[0] < u).length, back[i][1]]; },
  ],
  'implicit-search': [
    (q) => { const [s, t] = grab(q, /is ([01]+) from ([01]+)/), k = s.length, a = parseInt(s, 2), b = parseInt(t, 2), ways = Array(1 << k).fill(0); let d = 0; ways[a] = 1; let now = [...ways]; while (!now[b]) { now = now.map((_, x) => add(upTo(k).map((i) => now[x ^ (1 << i)]))); d++; } return [d, now[b]]; },
    (q) => { const M = cells(q), S = [], A = []; M.forEach((l, y) => l.forEach((c, x) => { if (c === '#') return; S.push(`${x},${y}`); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([p, z]) => { if (M[y + z]?.[x + p] && M[y + z][x + p] !== '#') A.push([`${x},${y}`, `${x + p},${y + z}`]); }); })); const at = (ch) => S.filter((s) => { const [x, y] = s.split(',').map(Number); return M[y][x] === ch; }); return fewest(S, A, at('S'), (s) => at('T').includes(s)); },
    (q) => { const [A, B] = grab(q, /hold (\d+) and (\d+) litres/).map(Number), goal = +grab(q, /exactly (\d+) litre/)[0], S = [], E = []; for (let a = 0; a <= A; a++) for (let b = 0; b <= B; b++) { const me = `${a},${b}`; S.push(me); for (const [x, y] of [[A, b], [a, B], [0, b], [a, 0]]) E.push([me, `${x},${y}`]); let [x, y] = [a, b]; while (x && y < B) { x--; y++; } E.push([me, `${x},${y}`]); [x, y] = [a, b]; while (y && x < A) { y--; x++; } E.push([me, `${x},${y}`]); } const full = q.ask.match(/The (\d+)-litre jug is full/)?.[1]; return fewest(S, E, [full === undefined ? '0,0' : +full === A ? `${A},0` : `0,${B}`], (s) => s.split(',').includes(String(goal))); },
    (q, G) => { const [s, t] = grab(q, /walk from (\w) to (\w)/).map((v) => G.at[v]), odd = /an odd number/.test(q.ask) ? 1 : 0, A = matrix(G); let P = upTo(G.n).map((i) => upTo(G.n).map((j) => +(i === j))); for (let k = 0; k < 40; k++) { if (k % 2 === odd && P[s][t]) return k; P = mul(P, A).map((r) => r.map((x) => +(x > 0))); } return INF; },
    (q, G) => { const [s, t] = grab(q, /stand on (\w) and (\w)/).map((v) => G.at[v]), S = [], E = []; for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) if (a !== b) { S.push(`${a},${b}`); G.out[a].forEach(([c]) => { if (c !== b) E.push([`${a},${b}`, `${c},${b}`]); }); G.out[b].forEach(([c]) => { if (c !== a) E.push([`${a},${b}`, `${a},${c}`]); }); } return fewest(S, E, [`${s},${t}`], (x) => x === `${t},${s}`); },
  ],
  'walk-to-path': [
    (q, G) => { let w = grab(q, /the walk ((?:\w )+\w) to a path/)[0].split(' '); w.slice(1).forEach((v, i) => assert.ok(has(G.adj[G.at[w[i]]], G.at[v]))); const out = [w[0]]; for (;;) { const last = w.lastIndexOf(out.at(-1)); if (last === w.length - 1) return out.join(' '); out.push(w[last + 1]); } },
    (q, G) => { const T = grab(q, /subgraph on \{([^}]*)\}/)[0].split(', ').map((v) => G.at[v]), S = grab(q, /deleting the vertices (.*)\?/)[0].split(/, | and /).map((v) => G.at[v]); return [G.E.filter(([a, b]) => T.includes(a) && T.includes(b)).length, pieces(G.adj, all(G) & ~S.reduce((m, v) => m | (1 << v), 0)).length]; },
    proofs(
      (q, G) => { const w = q.claim.split(' is a walk')[0].split(' ').map((v) => G.at[v]); return w.slice(1).every((v, i) => has(G.adj[w[i]], v)) && new Set(w).size < w.length && simplePaths(G, w[0], w.at(-1)).length > 0; },
      (q, G) => G.adj.every((m) => pop(m) >= 2) && G.E.length - G.n + pieces(G.adj, all(G)).length > 0,
      (q, G) => { const [a, b] = q.claim.match(/graph, (\w) and (\w),/).slice(1).map((v) => G.at[v]), odd = upTo(G.n).filter((v) => pop(G.adj[v]) % 2); return odd.length === 2 && odd.includes(a) && odd.includes(b) && pieces(G.adj, all(G)).some((m) => has(m, a) && has(m, b)); },
      (q, G) => !connected(G) && pieces(G.adj.map((m, v) => all(G) & ~m & ~(1 << v)), all(G)).length === 1,
    ),
    (q) => { const [d, k] = nums(q.ask); let few = 1; while (few - 1 < d) few++; return [add(Array(k).fill(few)), d]; },
    (q, G) => longest(G),
    (q) => { const n = nums(q.ask);
      if (/and is not connected/.test(q.ask)) { const [v] = n, least = Number(q.ask.match(/has at least (\d+) vertices/)?.[1] ?? 1); let most = 0; for (let a = least; a <= v - least; a++) most = Math.max(most, (a * (a - 1)) / 2 + ((v - a) * (v - a - 1)) / 2); let few = 0; while (2 * few < v) few++; return [most, few]; }
      if (/smallest degree/.test(q.ask)) { const [v, k] = n; let d = 0, best = 0; while ((d + 2) * k <= v) d++; const go = (left, min, edges, parts) => { if (parts === k) { if (!left) best = Math.max(best, edges); return; } for (let a = min; a <= left; a++) go(left - a, a, edges + (a * (a - 1)) / 2, parts + 1); }; go(v, d + 1, 0, 0); return [d, best]; }
      const [v, k] = n, least = n[2] ?? 1; let hi = -1, lo = INF; const go = (left, min, edges, tree, parts) => { if (parts === k) { if (!left) { hi = Math.max(hi, edges); lo = Math.min(lo, tree); } return; } for (let a = min; a * (k - parts) <= left; a++) go(left - a, a, edges + (a * (a - 1)) / 2, tree + a - 1, parts + 1); }; go(v, least, 0, 0, 0); return [hi, lo]; },
  ],
};
export const more = {
  walks: [
    (q, G) => { const [s, t, x] = grab(q, /from (\w) to (\w) pass through (\w)/).map((v) => G.at[v]); let c = 0; const go = (w) => { if (w.length === 4) { if (w[3] === t && w.includes(x)) c++; return; } G.out[w.at(-1)].forEach(([v]) => go([...w, v])); }; go([s]); return c; },
    (q, G) => { const x = G.at[grab(q, /\(A\^3\)_\{(\w)/)[0]], A = matrix(G), C = mul(mul(A, A), A); return [C[x][x], add(upTo(G.n).map((i) => C[i][i]))]; },
  ],
};
