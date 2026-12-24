// Chapter 4: worked out again from the words and pictures, mostly by listing every order or every path.
import { INF, add, assert, breaks, dist, grab, has, only, permutations, pop, proofs, simplePaths, upTo } from './a-kit.js';

const at = (q, G, re) => grab(q, re).map((v) => G.at[v]);
const orders = (G) => [...permutations(upTo(G.n))].filter((p) => { const at_ = []; p.forEach((v, i) => { at_[v] = i; }); return G.E.every(([a, b]) => at_[a] < at_[b]); });
const memo = {}; const ordersOf = (G) => { const k = JSON.stringify(G.E); if (memo.k !== k) { memo.k = k; memo.v = orders(G); } return memo.v; };
const cyclic = (G, E = G.E) => upTo(G.n).some((s) => { const d = dist(G, s, E.map(([a, b]) => [a, b, 1])); return E.some(([a, b]) => b === s && d[a] < INF); });
const pathsAll = (G, s, t) => simplePaths(G, s, t);
/** Kahn: which vertices can come out at all, and the alphabetical order. */
const peel = (G, steps = 99) => { const out = []; while (out.length < steps) { const v = upTo(G.n).find((x) => !out.includes(x) && G.E.every(([a, b]) => b !== x || out.includes(a))); if (v === undefined) break; out.push(v); } return out; };
const weight = (G, p, w = (i) => G.E[i][2]) => add(p.slice(1).map((v, i) => w(G.E.findIndex(([a, b]) => a === p[i] && b === v))));
const longest = (G, w) => Math.max(...pathsAll(G, G.at.S, G.at.T).map((p) => weight(G, p, w)));

/** The order told, the new arrow u→v, and by paths inside the stretch: who comes after v, who comes before u. */
const news = (q, G) => { const o = grab(q, /order ([A-Z ]+) fits/)[0].split(' ').map((x) => G.at[x]), [u, v] = at(q, G, /new arrow (\w)→(\w) arrives/), i = o.indexOf(v), j = o.indexOf(u), inside = o.slice(i, j + 1), E = G.E.filter(([a, b]) => inside.includes(a) && inside.includes(b)).map(([a, b]) => [a, b, 1]); assert.ok(i < j); G.E.forEach(([a, b]) => assert.ok(o.indexOf(a) < o.indexOf(b), 'the order does not fit')); return { o, u, v, after: inside.filter((x) => dist(G, v, E)[x] < INF), before: inside.filter((x) => dist(G, x, E)[u] < INF) }; };

export default {
  'keep-order': [
    (q, G) => { const N = news(q, G); return [N.after.length, N.before.length]; },
    (q, G) => { const { o, after, before } = news(q, G), moving = o.filter((x) => after.includes(x) || before.includes(x)), fill = [...before, ...after], n = o.map((x) => (moving.includes(x) ? fill.shift() : x)), arcs = [...G.E, [n[0], n[0]]]; assert.ok(!after.some((x) => before.includes(x)), 'there is a cycle'); arcs.slice(0, -1).forEach(([a, b]) => assert.ok(n.indexOf(a) < n.indexOf(b))); return n.map((x) => G.V[x]).join(' '); },
    (q, G) => { const { o, u, v } = news(q, G); let low = 99; for (const p of topological(G)) if (p.indexOf(u) < p.indexOf(v)) low = Math.min(low, p.filter((x, i) => x !== o[i]).length); return low; },
  ],
  'ready-set': [
    (q, G) => { const [k] = grab(q, /After (\d+) vert/).map(Number), [x] = at(q, G, /counter of (\w)/), out = peel(G, k), miss = (v) => G.E.filter(([a, b]) => b === v && !out.includes(a)).length; return [upTo(G.n).filter((v) => !out.includes(v) && !miss(v)).length, miss(x)]; },
    (q, G) => { const [v] = at(q, G, /places that (\w) can/), fits = (m) => upTo(G.n).filter((x) => has(m, x)).every((x) => G.E.every(([a, b]) => b !== x || has(m, a))); let lo = 99, hi = 0; for (let m = 0; m < 1 << G.n; m++) if (!has(m, v) && fits(m) && fits(m | (1 << v))) { lo = Math.min(lo, pop(m) + 1); hi = Math.max(hi, pop(m) + 1); } return [lo, hi]; }, // sets that can stand before v
    (q, G) => { const best = new Map(), go = (m) => { if (m === (1 << G.n) - 1) return 0; if (best.has(m)) return best.get(m); const av = upTo(G.n).filter((x) => !has(m, x) && G.E.every(([a, b]) => b !== x || has(m, a))); let d = 99; for (const a of av) { d = Math.min(d, 1 + go(m | (1 << a))); for (const b of av) if (b > a) d = Math.min(d, 1 + go(m | (1 << a) | (1 << b))); } best.set(m, d); return d; }; return go(0); },
    breaks(
      (q, G) => { assert.ok(cyclic(G) && peel(G).length < G.n); return 2; },
      (q, G) => { const left = upTo(G.n).filter((v) => !peel(G).includes(v)); assert.equal(q.claim.match(/leaves (.*) in this/)[1].replace(' and ', ', '), left.map((v) => G.V[v]).join(', ')); assert.ok(left.some((v) => !G.out[v].some(([w]) => dist(G, w)[v] < INF))); return 3; },
      (q, G) => { const o = q.claim.match(/order ([A-Z ]+)\./)[1].split(' ').join(''), all = topological(G); assert.ok(all.length > 1); assert.equal(o, all.map((p) => p.map((v) => G.V[v]).join('')).sort()[0]); return -1; },
      (q, G) => { const o = q.claim.match(/order ([A-Z ]+)\./)[1].split(' ').map((v) => G.at[v]); assert.ok(!cyclic(G) && G.E.some(([a, b]) => o.indexOf(a) > o.indexOf(b))); return 3; },
      (q, G) => { const o = q.claim.match(/gives ([A-Z ]+)\./)[1].split(' ').join(''), all = topological(G).map((p) => p.map((v) => G.V[v]).join('')), gone = []; while (gone.length < G.n) gone.unshift(upTo(G.n).find((v) => !gone.includes(v) && G.out[v].every(([w]) => gone.includes(w)))); assert.equal(o, gone.map((v) => G.V[v]).join('')); assert.ok(all.includes(o) && [...all].sort()[0] !== o); return 2; },
      (q, G) => { const S = q.claim.match(/vertices (.*) have no/)[1].split(/, | and /).map((v) => G.at[v]), firsts = new Set(topological(G).map((p) => p.slice(0, S.length).join()).filter((s) => s.split(',').every((v) => S.includes(+v)))); assert.deepEqual(S, upTo(G.n).filter((v) => G.E.every((e) => e[1] !== v))); return firsts.size === [...permutations(S)].length && firsts.size === +q.claim.match(/each of the (\d+)/)[1] ? -1 : 0; },
    ),
    (q, G) => { const m = G.E.length; let best = 99, c = 0; for (let s = 0; s < 1 << m; s++) if (pop(s) <= best && !cyclic(G, G.E.filter((_, i) => !has(s, i)))) { if (pop(s) < best) c = 0; best = pop(s); c++; } return [best, c]; },
  ],
  'forced-order': [
    (q, G) => { const seen = new Set(); topological(G).forEach((p) => p.forEach((a, i) => p.slice(i + 1).forEach((b) => seen.add(`${a},${b}`)))); let c = 0; for (let a = 0; a < G.n; a++) for (let b = 0; b < a; b++) if (seen.has(`${a},${b}`) && seen.has(`${b},${a}`)) c++; return c; },
    proofs(
      (q, G) => { const p = q.claim.match(/path ([A-Z→]+)\./)[1].split('→').map((v) => G.at[v]); return p.length === G.n && p.slice(1).every((v, i) => has(G.adj[p[i]], v)) && ordersOf(G).length === 1; },
      (q, G) => { const k = +q.claim.match(/has (\d+) vertices/)[1]; let long = 0; for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) pathsAll(G, a, b).forEach((p) => { long = Math.max(long, p.length); }); return !cyclic(G) && long === k && +q.claim.match(/exactly (\d+) days/)[1] === k; },
    ),
    only({ next: ([a, b], q, G) => topological(G).some((p) => p.indexOf(G.at[a]) + 1 === p.indexOf(G.at[b])), place: ([v, k], q, G) => topological(G).some((p) => p[k - 1] === G.at[v]), always: ([a, b], q, G) => topological(G).every((p) => p.indexOf(G.at[a]) < p.indexOf(G.at[b])), closes: ([a, b], q, G) => cyclic(G, [...G.E, [G.at[a], G.at[b], 1]]) }),
    (q, G) => { const free = []; for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) if (a !== b && !has(G.adj[a], b)) free.push([a, b, 1]); const O = topological(G), sat = O.map((p) => { const s = []; p.forEach((v, i) => { s[v] = i; }); return s; }), go = (alive, k, from) => { if (alive.length === 1) return true; if (!k || !alive.length) return false; for (let i = from; i < free.length; i++) { const next = alive.filter((s) => s[free[i][0]] < s[free[i][1]]); if (next.length < alive.length && next.length && go(next, k - 1, i + 1)) return true; } return false; }; let k = 0; while (!go(sat, k, 0)) k++; return k; }, // strike out orders arrow by arrow until one is left
  ],
  'sweep-dp': [
    (q, G) => { const [s, t] = at(q, G, /from (\w) to (\w),/), [x] = at(q, G, /through (\w)\?/), P = pathsAll(G, s, t); return [P.length, P.filter((p) => p.includes(x)).length]; },
    (q, G) => { let long = 0, c = 0; for (let a = 0; a < G.n; a++) for (let b = 0; b < G.n; b++) pathsAll(G, a, b).forEach((p) => { if (p.length - 1 > long) { long = p.length - 1; c = 0; } if (p.length - 1 === long) c++; }); return [long, c]; },
    (q, G) => { const [s, t] = at(q, G, /from (\w) to (\w) have/); return pathsAll(G, s, t).filter((p) => p.length % 2).length; },
    (q, G) => Math.max(...pathsAll(G, G.at.S, G.at.T).map((p) => weight(G, p) + Math.max(...p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1])))),
  ],
  'critical-path': [
    (q, G) => { const L = longest(G), on = new Set(pathsAll(G, G.at.S, G.at.T).filter((p) => weight(G, p) === L).flat()); return [...on].map((v) => G.V[v]).filter((v) => v !== 'S' && v !== 'T').sort().join(' '); },
    (q, G) => { const [a, b] = at(q, G, /task (\w)→(\w) be/), k = +grab(q, /needs (\d+) days/)[0], i = G.E.findIndex((e) => e[0] === a && e[1] === b), T = (x) => longest(G, (j) => G.E[j][2] + (i === j ? x : 0)); let f = 0; while (T(f + 1) === T(0)) f++; return [f, T(k)]; },
    (q, G) => { const T = longest(G); return Math.max(...G.E.map((_, i) => T - longest(G, (j) => (i === j ? 0 : G.E[j][2])))); },
    (q, G) => { const T = longest(G), m = G.E.length; for (let k = 1; ; k++) { let c = 0; const go = (from, s) => { if (s.length === k) { if (longest(G, (j) => G.E[j][2] - (s.includes(j) ? 1 : 0)) < T) c++; return; } for (let i = from; i < m; i++) go(i + 1, [...s, i]); }; go(0, []); if (c) return [k, c]; } },
  ],
};
/** Topological orders of up to 7 vertices, by growing them. */
function topological(G) { const k = JSON.stringify(G.E); if (memo.g === k) return memo.t; const out = [], go = (p, m) => { if (p.length === G.n) { out.push(p); return; } for (let v = 0; v < G.n; v++) if (!has(m, v) && G.E.every(([a, b]) => b !== v || has(m, a))) go([...p, v], m | (1 << v)); }; go([], 0); memo.g = k; memo.t = out; return out; }
export const also = { 'topo-proofs': { 1: proofs((q, G) => !cyclic(G) && G.E.length > 0 && upTo(G.n).some((v) => G.E.every((e) => e[1] !== v))) } };
