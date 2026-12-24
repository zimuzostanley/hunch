// Chapter 6: every spanning tree is listed, every set is relabelled by hand, every coin is tossed both ways.
import { INF, add, assert, breaks, dist, grab, has, parts, pop, proofs, simplePaths, spanning, uniq, upTo } from './a-kit.js';

const treesOf = (G) => spanning(G), weight = (G, m, w = (i) => G.E[i][2]) => add(upTo(G.E.length).filter((i) => has(m, i)).map(w)), lightest = (G, w, ok = () => true) => Math.min(...treesOf(G).filter(ok).map((m) => weight(G, m, w)));
const edge = (G, s) => { const a = G.at[s[0]], b = G.at[s[1]], i = G.E.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a)); assert.ok(i >= 0, `no edge ${s}`); return i; };
const listed = (G, s) => s.split(', ').reduce((m, e) => m | (1 << edge(G, e)), 0);
const best = (G) => { const T = treesOf(G), w = T.map((m) => weight(G, m)), x = Math.min(...w); assert.equal(w.filter((y) => y === x).length, 1); return T[w.indexOf(x)]; };
const inn = (G, m) => G.E.filter((_, i) => has(m, i));
/** Merging by the two rules, kept as lists of members with their depths. */
function merge(n, pairs, rule) { let S = upTo(n).map((i) => ({ root: i + 1, d: { [i + 1]: 0 }, up: {} })); const home = (x) => S.find((s) => x in s.d); for (const [a, b] of pairs) { const x = home(a), y = home(b); assert.ok(x !== y); const tall = (s) => Math.max(...Object.values(s.d)), [t, u] = rule === 'P' ? [y, x] : tall(x) >= tall(y) ? [x, y] : [y, x]; Object.entries(u.d).forEach(([v, k]) => { t.d[v] = k + 1; }); Object.assign(t.up, u.up); t.up[u.root] = t.root; S = S.filter((s) => s !== u); } return S; }
const pairs = (s) => [...s.matchAll(/(\d+) with (\d+)/g)].map((m) => [+m[1], +m[2]]);
const components = (G, E) => { const out = []; for (const v of upTo(G.n)) if (!out.some((c) => has(c, v))) out.push(upTo(G.n).reduce((m, u) => (parts(G.n, E) === parts(G.n, [...E, [u, v]]) ? m | (1 << u) : m), 0)); return out; };
const crossing = (E, c) => E.filter(([a, b]) => has(c, a) !== has(c, b)).sort((a, b) => a[2] - b[2]);
const round = (G, E) => uniq([...E, ...components(G, E).map((c) => crossing(G.E, c)[0])]);
const grow = (G, s, cost) => { const d = { [s]: 0 }, by = {}; while (Object.keys(d).length < G.n) { let b = null; for (const [x, y, w] of G.arcs) if (x in d && !(y in d) && (!b || cost(d[x], w) < b[0])) b = [cost(d[x], w), y, w]; d[b[1]] = b[0]; by[b[1]] = b[2]; } return by; };
const pathMax = (G, T, a, b) => { const p = simplePaths({ ...G, out: upTo(G.n).map((v) => T.flatMap(([x, y, w]) => (x === v ? [[y, w]] : y === v ? [[x, w]] : []))) }, a, b); return p.length ? Math.max(...p[0].slice(1).map((v, i) => T.find(([x, y]) => (x === p[0][i] && y === v) || (y === p[0][i] && x === v))[2])) : INF; };

export default {
  'merge-sets': [
    (q) => { const x = +grab(q, /tree with (\d)/)[0], s = merge(8, pairs(q.ask.split('merged: ')[1].split('. ')[0])).find((t) => x in t.d); return [s.root, s.d[x]]; },
    (q) => { const x = +grab(q, /search from (\d)/)[0], [s] = merge(8, pairs(q.ask.split('merged: ')[1].split('. ')[0])), up = { ...s.up }, way = [x]; while (up[way.at(-1)]) way.push(up[way.at(-1)]); way.slice(0, -1).forEach((v) => { up[v] = s.root; }); const deep = (v) => (up[v] ? 1 + deep(up[v]) : 0); return [add(Object.values(s.d)), add(upTo(8).map((i) => deep(i + 1)))]; },
    (q) => { const [n, k] = grab(q, /are (\d+) elements\?.*height (\d+) need/).map(Number), need = [1]; while (need.length < 20) need.push(2 * need.at(-1)); return [need.filter((x) => x <= n).length - 1, need[k]]; },
    (q) => { const n = +grab(q, /to \{(\d+)\} are/)[0], who = grab(q, /searches from (.*?) take/)[0].match(/\d+/g).map(Number), L = []; if (/2 with 3/.test(q.ask)) for (let i = 1; i < n; i++) L.push([i, i + 1]); else { for (let i = 1; i < n; i += 2) L.push([i, i + 1]); for (let i = 3; i <= n; i += 2) L.push([1, i]); } return ['P', 'Q'].map((rule) => { const S = merge(n, L, rule); assert.equal(S.length, 1); return add(who.map((x) => S[0].d[x])); }); },
  ],
  'grow-trees': [
    (q, G) => { const s = G.at[grab(q, /start at (\w)/)[0]]; return [lightest(G), add(Object.values(grow(G, s, (d, w) => d + w)))]; },
    (q, G) => { const [s, t] = grab(q, /starts at (\w) and runs until (\w)/).map((v) => G.at[v]); const by = grow(G, s, (_, w) => w), order = Object.keys(by).map(Number); let seen = [s], top = 0; while (!seen.includes(t)) { const e = G.arcs.filter(([a, b]) => seen.includes(a) && !seen.includes(b)).sort((a, b) => a[2] - b[2])[0]; seen = [...seen, e[1]]; top = Math.max(top, e[2]); } assert.equal(order.length, G.n - 1); return top; },
    (q, G) => { const [s, t] = grab(q, /from (\w) to (\w) that/).map((v) => G.at[v]), P = simplePaths(G, s, t).map((p) => [add(p.slice(1).map((v, i) => G.out[p[i]].find((e) => e[0] === v)[1])), p.length - 1]), now = P.reduce((m, x) => (x[0] < m[0] ? x : m)); for (let c = 1; ; c++) if (dist(G, s, G.arcs.map(([a, b, w]) => [a, b, w + c]))[t] < now[0] + c * now[1]) return c; },
  ],
  'boruvka-rounds': [
    (q, G) => { const a = round(G, []), b = round(G, a); return [parts(G.n, a), add(b.filter((e) => !a.includes(e)).map((e) => e[2]))]; },
    breaks(
      (q, G) => { assert.ok(upTo(G.n).some((v) => { const c = crossing(G.E, 1 << v); return c.length > 1 && c[0][2] === c[1][2]; })); return 2; },
      (q, G) => { const k = +q.claim.match(/at most (\d+)/)[1]; assert.equal(k, Math.floor(G.n / 2)); assert.ok(parts(G.n, round(G, [])) <= k); return -1; },
      (q, G) => { const [, S, e] = q.claim.match(/\{([A-Z, ]+)\} is one.*pick (\w\w) \(/), c = S.split(', ').reduce((m, v) => m | (1 << G.at[v]), 0), f = G.E[edge(G, e)], a = round(G, []); assert.ok(components(G, a).includes(c) && has(c, f[0]) && has(c, f[1]) && !a.includes(f)); assert.ok(!has(best(G), edge(G, e))); return 2; },
      (q, G) => { const C = components(G, round(G, [])), T = inn(G, best(G)); assert.ok(C.some((a) => C.some((b) => { if (a === b) return false; const es = G.E.filter(([x, y]) => (has(a, x) && has(b, y)) || (has(a, y) && has(b, x))); return es.length > 1 && es.some((e) => T.includes(e)); }))); return 1; },
      (q, G) => { const a = round(G, []); assert.ok(a.length < G.n && a.length === G.n - parts(G.n, a), 'the picked edges contain a cycle'); assert.ok(q.steps[1].includes(` ${a.length} different`)); return 1; },
      (q, G) => { const [n, k] = q.claim.match(/with (\d+) vertices .* most (\d+) rounds/).slice(1).map(Number); let E = [], c = 0; while (parts(G.n, E) > 1) { assert.ok(components(G, E).every((m) => pop(m) >= 2 ** c)); E = round(G, E); c++; } assert.equal(n, G.n); assert.ok(2 ** (k + 1) > n && 2 ** k <= n); return c <= k ? -1 : 0; },
    ),
  ],
  'check-tree': [
    (q, G) => { const W = G.E.map((e) => e[2]).sort((a, b) => a - b), T = inn(G, best(G)).map((e) => e[2]); return [Math.max(...T), Math.min(...W.filter((w) => !T.includes(w)))]; },
    (q, G) => { const m = listed(G, grab(q, /that (.*?) is a min/)[0]), T = treesOf(G), w = weight(G, m); assert.ok(T.includes(m)); return upTo(G.E.length).filter((i) => !has(m, i) && T.some((t) => has(t, i) && pop(t & m) === G.n - 2 && weight(G, t) < w)).length; },
    (q, G) => { const m = listed(G, grab(q, /tree (.*?) is to become/)[0]), T = treesOf(G), up = G.E.map(() => 0); const w = (i) => G.E[i][2] + up[i]; for (;;) { const t = T.find((x) => weight(G, x, w) < weight(G, m, w)); if (!t) break; const near = T.find((x) => pop(x & m) === G.n - 2 && weight(G, x, w) < weight(G, m, w)); assert.ok(near); up[upTo(G.E.length).find((i) => has(near, i) && !has(m, i))]++; } return add(up); }, // raise an edge only while a tree one swap away beats the given one
    proofs(
      (q, G) => { const [, e, w] = q.claim.match(/is (\w\w) \((\d+)\)/), T = treesOf(G), hi = (t) => Math.max(...inn(G, t).map((x) => x[2])); assert.equal(hi(best(G)), +w); assert.ok(has(best(G), edge(G, e))); return T.every((t) => hi(t) >= +w); },
      (q, G) => { const [, a] = q.claim.match(/contains (\w\w) \(/), i = edge(G, a), j = edge(G, q.claim.match(/in, (\w\w) \(/)[1]), T = treesOf(G).filter((t) => has(t, i)), m = best(G); return weight(G, (m | (1 << i)) & ~(1 << j)) === Math.min(...T.map((t) => weight(G, t))); },
    ),
  ],
  'coin-sample': [
    (q) => { const [n, m, , c] = q.ask.match(/has (\d+) vertices and (\d+) edges.*First (one|(\d)) round/).slice(1); let left = +n; for (let i = 0; i < (c ? +c : 1); i++) left /= 2; let most = 0; for (let c = 1; c <= left; c = c < left ? Math.min(left, 2 * c) : c + 1) most = Math.max(most, +m - (n - c)); return [left, most * 0.5]; }, // c components need n - c chosen edges; the most edges survive when c is largest
    (q, G) => { const F = inn(G, listed(G, grab(q, /sample is (.*?)\. How/)[0])); return G.E.filter((e) => !F.includes(e) && pathMax(G, F, e[0], e[1]) < e[2]).length; },
    (q) => { const [n] = grab(q, /has (\d+) /).map(Number), k = +grab(q, /\\frac\{1\}\{(\d+)\}/)[0]; let tosses = 0; for (let i = 0; i < n - 1; i++) { let t = 0, alive = 1; for (let j = 1; j < 4000; j++) { t += alive; alive *= 1 - 1 / k; } tosses += t; } return Math.round(tosses); },
    (q, G) => { const [a, b] = grab(q, /\\frac\{(\d)\}\{(\d)\}/).map(Number), p = a / b, m = G.E.length; let mean = 0; for (let s = 0; s < 1 << m; s++) { let c = 0; for (let i = 0; i < m; i++) { const less = G.E.filter((_, j) => j < i && has(s, j)); if (parts(G.n, less) !== parts(G.n, [...less, G.E[i]])) c++; } mean += c * p ** pop(s) * (1 - p) ** (m - pop(s)); } return mean; }, // weights in the order of the list: any order gives the same
    (q) => { const [n, b] = q.ask.match(/1 to (\d+) stand .* by (\d) parallel/).slice(1).map(Number), p = 1 / +grab(q, /\\frac\{1\}\{(\d)\}/)[0]; let mean = 0; for (let s = 0; s < 1 << b; s++) { const first = upTo(b).find((i) => has(s, i)) ?? b - 1; mean += (first + 1) * p ** pop(s) * (1 - p) ** (b - pop(s)); } return [mean * (n - 1), Math.round((n - 1) / p)]; }, // light edges of a bundle: up to and including the first one in the sample
  ],
  'mst-models': [
    (q, G) => { const old = listed(G, grab(q, /The roads (.*?) exist/)[0].replace(' and ', ', ')); return lightest(G, (i) => (has(old, i) ? 0 : G.E[i][2])); },
    (q, G) => { const well = Object.fromEntries([...grab(q, /costs (.*?)\. The/)[0].matchAll(/(\d+) at (\w)/g)].map((m) => [G.at[m[2]], +m[1]])); let low = INF; for (let s = 0; s < 1 << G.E.length; s++) { const E = inn(G, s); low = Math.min(low, add(E.map((e) => e[2])) + add(components(G, E).map((c) => Math.min(...upTo(G.n).filter((v) => has(c, v)).map((v) => well[v]))))); } return low; }, // any set of pipes, then the cheapest well in each piece
    (q, G) => { const v = G.at[grab(q, /which (\w) has/)[0]]; return lightest(G, undefined, (m) => inn(G, m).filter((e) => e[0] === v || e[1] === v).length === 1); },
    (q, G) => { let low = INF; for (let s = 0; s < 1 << G.E.length; s++) { const free = G.E.filter((_, i) => !has(s, i)); if (parts(G.n, free) === G.n - free.length) low = Math.min(low, weight(G, s)); } return low; },
  ],
};
