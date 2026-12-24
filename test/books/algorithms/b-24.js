// Checks for the second-pass skills of chapter 24. Distances come from trying whole paths, or from passes over all edges.
import assert from 'node:assert/strict';
import { add, closure, dice, grab, graphOf, ints, judgeFlaw, once, only, plain, proved, rows, someGraph, upto } from './b-kit.js';

const count = (s) => Number(String(s).replace(/,/g, '')), INF = Infinity;
const edges = (q) => rows(q).map(([e, w]) => [...e.split('→'), Number(w)]);
/** The least weight over all paths without repeats; `best` may be Math.max. */
const paths = (V, E, a, b, best = Math.min) => { let out = best === Math.min ? INF : -INF; const go = (v, seen, w) => { if (v === b) { out = best(out, w); return; } for (const [x, y, c] of E) if (x === v && !seen.includes(y)) go(y, [...seen, y], w + c); }; go(a, [a], 0); return out; };
/** What happens to the news when each edge is used once in a given order. */
const play = (V, E, s) => { const d = Object.fromEntries(V.map((v) => [v, v === s ? 0 : INF])); for (const [a, b, w] of E) d[b] = Math.min(d[b], d[a] + w); return d; };
const facts = () => once('sssp', () => { const r = dice(9); for (let t = 0; t < 60; t++) { const [V, F] = someGraph(r, 5, 0.45, true), E = F.map(([a, b]) => [a, b, 1 + Math.floor(r() * 9)]), d = Object.fromEntries(V.map((v) => [v, paths(V, E, 'A', v)])), e = Object.fromEntries(V.map((v) => [v, v === 'A' ? 0 : INF]));
  for (let i = 0; i < 40; i++) { const [a, b, w] = E[Math.floor(r() * E.length)] ?? ['A', 'A', 0]; e[b] = Math.min(e[b], e[a] + w); V.forEach((v) => assert.ok(e[v] >= d[v])); } for (const _ of V) for (const [a, b, w] of E) e[b] = Math.min(e[b], e[a] + w); V.forEach((v) => assert.equal(e[v], d[v])); } });

export default {
  relaxation: [
    (q) => { const E = edges(q), V = ['s', 'a', 'b', 'c']; return [play(V, E, 's').c, paths(V, E, 's', 'c')]; },
    (q) => { const { V, E } = graphOf(q), d = Object.fromEntries([...plain(q.ask).matchAll(/([A-F]) (\d+)/g)].map((m) => [m[1], +m[2]])); V.forEach((v) => assert.ok(d[v] >= paths(V, E, q.ask.match(/from (\w) the/)[1], v))); return E.filter(([a, b, w]) => d[b] - d[a] > w).length; },
    (q) => { facts(); return /relaxations no estimate/.test(q.claim) ? proved(q, [[/it is now d\[(\w)\] \+ (\d+)/, (m) => q.claim.includes(`${m[1]}→`) && q.claim.includes(`weight ${m[2]}.`)]]) : proved(q, [[/For each of the (\d+) edges/, (m) => +m[1] === grab(q.claim, /with (\d+) edges/)[0]], [/≤ d\[s\] \+ (\d+)/, (m) => +m[1] === grab(q.claim, /weight (\d+)/)[0]]]); },
  ],
  'relax-order': [
    // Weight 1 on every edge: the last one is right if its estimate is the length of the path after one round.
    (q) => { const p = q.ask.match(/is (s→[\w→]+)\./)[1].split('→'); return ['P', 'Q', 'R', 'S'].findIndex((_, i) => { const E = rows(q)[i][1].split(' ').map((e) => [e[0], e[1], 1]); return play([...new Set(E.flat().filter((x) => x !== 1))], E, 's')[p.at(-1)] === p.length - 1; }); },
    (q) => { const o = ints(grab(q.ask, /order is ([\d ]+)\./)[0]), d = [0, ...o.map(() => INF)]; for (let k = 1; ; k++) { for (const i of o) d[i] = Math.min(d[i], d[i - 1] + 1); if (d.at(-1) < INF) return k; } },
  ],
  'negative-cycles': [
    // Relax for a long time: what still falls between round 50 and round 100 has no shortest path.
    (q) => { const { V, E } = graphOf(q), from = q.ask.match(/path from (\w)/)[1], d = Object.fromEntries(V.map((v) => [v, v === from ? 0 : INF])), go = (n) => { for (let i = 0; i < n; i++) for (const [a, b, w] of E) d[b] = Math.min(d[b], d[a] + w); return { ...d }; }, x = go(50), y = go(50); return V.filter((v) => y[v] < x[v]).length; },
    (q) => { const w = ints(q.claim.match(/weights ([^.]*)\./)[1]); assert.ok(add(w) < 0); return judgeFlaw(q, [[/^Suppose none can.*≤/, true], [/^Suppose none can.*≥/, false, /then d\[v\] ≤ d\[u\] \+ w/], [/^Add the (\d+) .*both sides/, (m) => +m[1] === w.length], [/cannot cancel/, false, /exactly the same estimates/], [/estimates are finite/, true], [/estimates are right after/, false, /finite numbers/], [/^What is left is .*= (-\d+)\$/, (m) => +m[1] === add(w)]]); },
  ],
  'dag-sweep': [
    (q) => { const [n, m, l] = grab(q.ask.replace(/(\d),(\d)/g, '$1$2'), /has (\d+) vertices and (\d+) edges.*pass (\d+) is/); let bf = 0; for (let i = 1; i < n; i++) bf += m; return [m, bf, m * l + m]; },
    (q) => { const { V, E } = graphOf(q), [a, b] = grab(q.ask, /job (\w)→(\w)/), w = E.find((e) => e[0] === a && e[1] === b)[2], long = (x, y) => (x === y ? 0 : paths(V, E, x, y, Math.max)), T = Math.max(...V.flatMap((x) => V.map((y) => long(x, y)))), through = Math.max(...V.map((x) => long(x, a))) + w + Math.max(...V.map((y) => long(b, y))); return [T, T - through]; },
  ],
  'dijkstra-reasoning': [
    (q) => { const E = edges(q), [c] = grab(q.ask, /adds (\d+)/), V = [...new Set(E.flatMap((e) => e.slice(0, 2)))], direct = E.find((e) => e[0] === 's' && e[1] === 't')[2], round = E.filter((e) => !(e[0] === 's' && e[1] === 't')); E.forEach((e) => assert.ok(e[2] + c >= 0)); return [paths(V, E, 's', 't'), direct + c < add(round.map((e) => e[2] + c)) ? direct : add(round.map((e) => e[2]))]; },
    (q) => judgeFlaw(q, [[/^Take a shortest path/, true], [/already the true distance/, true], [/nothing is known about/, false, /convergence property/], [/weighs 0 or more/, true], [/has fewer edges/, false, /number of edges says nothing/], [/^The queue gave (\w) and not (\w), so d\[(\w)\] ≤ d\[(\w)\]/, (m) => m[1] === m[3] && m[2] === m[4], /smallest estimate/], [/^Together/, true]]),
    // Try to undercut each estimate: through another waiting vertex and one edge of the least weight.
    (q) => { const [c] = grab(q.ask, /weighs at least (\d+)/), d = rows(q).map((x) => Number(x[1])); return d.filter((x, i) => !d.some((y, j) => j !== i && y + c < x)).length; },
  ],
  'heap-shape': (q) => { const [n, k] = grab(q.ask.replace(/(\d),(?=\d{3})/g, '$1'), /of (\d+) vertices with (\d+) edges/), cost = q.options.map((o) => { const d = Number(o.slice(4)); return (n * d + n * k) * Math.round(Math.log(n) / Math.log(d)); }); return cost.indexOf(Math.min(...cost)); },
  'path-trees': [
    (q) => { const up = Object.fromEntries(rows(q)), [a, b] = grab(q.ask, /path from (\w) to (\w)\./); const out = [b]; while (out[0] !== a) { out.unshift(up[out[0]]); assert.ok(out.length < 9); } return out.join(' '); },
    (q) => { const { V, E } = graphOf(q), s = q.ask.match(/trees from (\w)/)[1], d = Object.fromEntries(V.map((v) => [v, paths(V, E, s, v)])); let n = 0; const others = V.filter((v) => v !== s), go = (i, T) => { if (i === others.length) { if (others.every((v) => paths(V, T, s, v) === d[v])) n++; return; } for (const e of E) if (e[1] === others[i]) go(i + 1, [...T, e]); }; go(0, []); return n; },
    (q) => { facts(); if (/predecessor/.test(q.claim)) return proved(q, [[/only (\d+) vertices/, (m) => +m[1] === grab(q.claim, /all (\d+) vertices/)[0]]]); const [t, m] = grab(q.claim, /weighs (\d+),.*weight (\d+)/); return proved(q, [[/less than \d+, say (\d+)/, (x) => +x[1] < m], [/weighs (\d+) - (\d+) \+ (\d+) = (\d+)/, (x) => +x[1] === t && +x[2] === m && t - m + +x[3] === +x[4] && +x[4] < t]]); },
  ],
  'which-shortest': (q) => { const same = /same amount/.test(q.ask), acyclic = /nobody can ever/.test(q.ask), minus = /from -/.test(plain(q.ask)); return only(q, (o) => (same ? /Breadth/ : acyclic ? /topological/ : minus ? /Bellman/ : /Dijkstra/).test(o)); },
};
void closure; void count; void upto;
