// Chapter 5: worked out again from the words and pictures, by deleting, listing and trying everything.
import { INF, add, assert, breaks, grab, has, nums as numbers, only, parts, pop, proofs, uniq, upTo } from './a-kit.js';

const at = (q, G, re) => grab(q, re).map((v) => G.at[v]);
const word = (G, a) => a.map((v) => G.V[v]).join(' ');
/** reach[u] as a bit mask, by squaring until nothing changes. */
const closure = (n, E) => { const R = upTo(n).map((i) => 1 << i); E.forEach(([a, b]) => { R[a] |= 1 << b; }); for (let go = true; go;) { go = false; for (const i of upTo(n)) { let m = R[i]; for (const j of upTo(n)) if (has(m, j)) m |= R[j]; if (m !== R[i]) { R[i] = m; go = true; } } } return R; };
const groups = (n, E) => { const R = closure(n, E); return upTo(n).map((i) => upTo(n).reduce((m, j) => m | (has(R[i], j) && has(R[j], i) ? 1 << j : 0), 0)); };
const strong = (G) => groups(G.n, G.E);
/** Alphabetical DFS without recursion: discovery and closing order. */
function search(G) { const seen = [], closed = [], open = []; for (;;) { if (!open.length) { const s = upTo(G.n).find((v) => !seen.includes(v)); if (s === undefined) return { seen, closed }; seen.push(s); open.push(s); } const next = G.out[open.at(-1)].find(([v]) => !seen.includes(v)); if (next) { seen.push(next[0]); open.push(next[0]); } else closed.push(open.pop()); } }
/** What the search has seen just after x is discovered: edges already looked at, the open path, what is found. */
function moment(G, x) { const seen = [], open = [], used = [], gone = []; const go = (u) => { seen.push(u); open.push(u); if (u === x) return true; for (const [v] of G.out[u]) { used.push([u, v]); if (!seen.includes(v) && go(v)) return true; } open.pop(); gone.push(u); return false; }; for (const s of upTo(G.n)) if (!seen.includes(s) && go(s)) break; return { seen, open, used, gone }; }
/** The pile at that moment: vertices found whose component can still grow, that is, which reach the open path along edges looked at. */
const live = (G, x) => { const M = moment(G, x), R = closure(G.n, M.used); return { ...M, R, pile: M.seen.filter((v) => M.open.some((o) => has(R[v], o))) }; };
/** Low values as the book defines them, computed vertex by vertex after the search from the times. */
function lowValues(G) { const id = {}, low = {}, on = [], tree = new Set(); let t = 0; const go = (u) => { id[u] = ++t; on.push(u); const from = [id[u]]; for (const [v] of G.out[u]) if (!id[v]) { tree.add(`${u},${v}`); go(v); from.push(low[v]); } else if (on.includes(v)) from.push(id[v]); low[u] = Math.min(...from); if (low[u] === id[u]) on.length = on.indexOf(u); }; upTo(G.n).forEach((v) => { if (!id[v]) go(v); }); return { id, low }; }
const degree = (G, v) => G.E.filter((e) => e[0] === v || e[1] === v).length;
function stroll(E, s) { const left = E.map(([a, b]) => [a, b]), w = [s]; for (;;) { const u = w.at(-1), c = left.map(([a, b], i) => [a === u ? b : b === u ? a : 99, i]).sort((x, y) => x[0] - y[0])[0]; if (!c || c[0] === 99) return { w, left }; left.splice(c[1], 1); w.push(c[0]); } }
const chop = (s, k) => upTo(s.length - k + 1).map((i) => s.slice(i, i + k)).sort().join();
/** Every strand of length n over the letters used with these pieces, letter by letter. */
function strands(list, n, cap = 50) { const k = list[0].length, out = [], letters = uniq(list.join('').split('')).sort(), go = (s, left) => { if (out.length >= cap) return; if (s.length === n) { if (!left.length) out.push(s); return; } for (const c of letters) { const t = s + c; if (t.length < k) { go(t, left); continue; } const i = left.indexOf(t.slice(-k)); if (i >= 0) go(t, [...left.slice(0, i), ...left.slice(i + 1)]); } }; go('', list); return out; }

/** The constraint sentences, read again: which settings of the three lamps (in the order named) they allow. */
const MEANS = [(s) => pop(s) < 2, (s) => pop(s) > 1, (s) => !has(s, 0) || s === 7, (s) => s === 0 || has(s, 2), (s) => s === 2 || s === 5, (s) => s === 0 || s === 7, (s) => s > 0, (s) => pop(s) === 1, (s) => s !== 3, (s) => pop(s) % 2 === 0, (s) => s !== 0 && s !== 7, (s) => !has(s, 0) || (!has(s, 1) && has(s, 2)), (s) => has(s, 0) || s === 6, (s) => [3, 4, 7].includes(s), (s) => has(s, 0) && s !== 7, (s) => [1, 5, 3, 0].includes(s), (s) => pop(s) === 2, (s) => has(s, 0) || s === 2 || s === 4, (s) => [0, 1, 2, 7].includes(s), (s) => has(s, 2) || s === 1 || s === 2, (s) => [2, 3, 4].includes(s)];
/** Can the allowed set be cut out by rules on two lamps? Take all such rules that it satisfies and see what they leave. */
const twoLamps = (i) => { const ok = upTo(8).filter(MEANS[i]), rules = []; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (const x of [0, 1]) for (const y of [0, 1]) { const f = (s) => has(s, a) === x || has(s, b) === y; if (ok.every(f)) rules.push(f); } return upTo(8).filter((s) => rules.every((f) => f(s))).length === ok.length; };

export default {
  'graph-pieces': [
    (q, G) => { const c = parts(G.n, G.E); let best = 0; for (let m = 0; m < 1 << G.E.length; m++) if (pop(m) > best && parts(G.n, G.E.filter((_, i) => !has(m, i))) === c) best = pop(m); return [c, best]; },
    (q, G) => [parts(G.n, G.E), uniq(strong(G)).length],
    (q) => { const [n, m] = grab(q, /has (\d+) vertices and (\d+) edges/).map(Number); let lo = 1; for (let c = n; c > 0; c--) if (n - c <= m) lo = c; let hi = 0; for (let c = 1; c <= n; c++) { const big = n - c + 1; if (big * (big - 1) / 2 >= m) hi = c; } return [lo, hi]; },
    (q, G) => { const E = grab(q, /in the order (.*?)\. After/)[0].split(', ').map((e) => [G.at[e[0]], G.at[e[1]], 1]), [a, b] = at(q, G, /are (\w) and (\w) separated/); assert.equal(E.length, G.E.length); for (let k = 1; ; k++) { const left = E.slice(k); if (parts(G.n, left) !== parts(G.n, [...left, [a, b]])) return k; } },
    (q, G) => { const k = Number(grab(q, /add (\d) new/)[0]), free = []; for (let a = 0; a < G.n; a++) for (let b = 0; b < a; b++) free.push([a, b]); let c = 0; const lab = upTo(G.n).map((v) => upTo(G.n).find((u) => parts(G.n, G.E) === parts(G.n, [...G.E, [u, v]]))), names = uniq(lab), join = free.map(([a, b]) => [names.indexOf(lab[a]), names.indexOf(lab[b])]), pick = (from, got) => { if (got.length === k) { if (parts(names.length, got) === 1) c++; return; } for (let i = from; i < join.length; i++) if (join[i][0] !== join[i][1]) pick(i + 1, [...got, join[i]]); }; pick(0, []); return c; },
  ],
  'two-pass': [
    (q, G) => word(G, search(G).closed),
    (q, G) => { const C = strong(G), { closed } = search(G), out = []; for (const v of [...closed].reverse()) if (!out.some((u) => has(C[u], v))) out.push(v); return word(G, out); },
    (q, G) => add(closure(G.n, G.E).map((m) => pop(m) - 1)),
    (q, G) => { const C = strong(G), { closed } = search(G); let done = 0, k = 0, ok = 0; for (const s of [...closed].reverse()) if (!has(done, s)) { const m = closure(G.n, G.E.filter(([a, b]) => !has(done, a) && !has(done, b)))[s]; k++; if (C.includes(m)) ok++; done |= m; } return [k, ok]; },
    (q, G) => { const c = (E) => uniq(groups(G.n, E)).length; return G.E.filter((e) => c(G.E.filter((f) => f !== e)) > c(G.E)).length; },
    breaks(
      (q, G) => { const x = G.at[q.claim.match(/component of (\w) has/)[1]], C = strong(G)[x]; assert.equal(search(G).closed[0], x); assert.ok(G.E.some(([a, b]) => has(C, a) && !has(C, b))); return 2; },
      (q, G) => { assert.deepEqual(strong(G), groups(G.n, G.E.map(([a, b]) => [b, a]))); return -1; },
      (q, G) => { const C = strong(G), { seen } = search(G), back = G.E.map(([a, b]) => [b, a]); let done = 0, wrong = false; for (const s of seen) if (!has(done, s)) { const m = closure(G.n, back.filter(([a, b]) => !has(done, a) && !has(done, b)))[s]; if (m !== C[s]) wrong = true; done |= m; } assert.ok(wrong); assert.deepEqual(C, groups(G.n, back), 'line 1'); assert.equal(q.lines[1].match(/vertex, (\w), was/)[1], G.V[seen[0]]); assert.ok(G.E.some(([a, b]) => !has(C[seen[0]], a) && has(C[seen[0]], b)), 'line 2 holds after all'); return 1; },
      (q, G) => { const C = strong(G), L = uniq(C), E = G.E.map(([a, b]) => [L.indexOf(C[a]), L.indexOf(C[b])]).filter(([a, b]) => a !== b), R = closure(L.length, E); assert.equal(+q.claim.match(/on the (\d) components/)[1], L.length); return E.some(([a, b]) => has(R[b], a)) ? 0 : -1; },
      (q, G) => { const [u, v] = q.claim.match(/digraph (\w) and (\w) lie/).slice(1).map((x) => G.at[x]), go = (p) => G.out[p.at(-1)].some(([w]) => (w === u ? p.includes(v) : !p.includes(w) && go([...p, w]))); assert.ok(has(strong(G)[u], v)); return go([u]) ? 0 : 2; },
      (q, G) => { assert.ok(upTo(G.n).every((v) => G.E.some((e) => e[0] === v) && G.E.some((e) => e[1] === v))); assert.ok(uniq(strong(G)).length > 1); return 2; },
    ),
  ],
  'low-pile': [
    (q, G) => { const [x] = at(q, G, /right after (\w) is/); return word(G, live(G, x).pile); },
    (q, G) => { const [x] = at(q, G, /right after (\w) is/), L = live(G, x), same = (a, b) => has(L.R[a], b) && has(L.R[b], a); return word(G, L.pile.filter((v, i) => !L.pile.slice(0, i).some((u) => same(u, v)))); }, // the first vertex of every block seen so far
    breaks(
      (q, G) => { const [, u, a, v, b] = q.claim.match(/low (\w) = (\d+) and low (\w) = (\d+)/), { low } = lowValues(G); assert.deepEqual([low[G.at[u]], low[G.at[v]]], [+a, +b]); assert.notEqual(a, b); assert.ok(has(strong(G)[G.at[u]], G.at[v])); return 2; },
      (q, G) => { const [, u, pile, none] = q.claim.match(/When (\w) is finished, the pile is ([A-Z ]+) and low.*(?:none of|cannot reach) ([A-Z ]+)\./), { id, low } = lowValues(G), x = G.at[u], R = closure(G.n, G.E); assert.equal(id[x], low[x]); none.split(' ').forEach((v) => assert.ok(!has(R[x], G.at[v]))); assert.ok(pile.startsWith(`${none} ${u}`)); return -1; },
      (q, G) => { const [, u, pile, x] = q.claim.match(/When (\w) is discovered, the pile is ([A-Z ]+)\. So (\w) and/); assert.equal(pile, word(G, live(G, G.at[u]).pile)); assert.ok(!has(strong(G)[G.at[u]], G.at[x])); const P = pile.split(' ').map((v) => G.at[v]), R = closure(G.n, G.E); P.forEach((a, i) => P.slice(i).forEach((b) => assert.ok(has(R[a], b), 'line 2'))); const { closed } = search(G), whole = (v) => { const C = upTo(G.n).filter((w) => has(strong(G)[v], w)), M = live(G, G.at[u]); return C.every((w) => M.gone.includes(w)); }; assert.equal(closed.length, G.n); [G.at[x], G.at[u]].forEach((v) => assert.ok(!whole(v), 'lines 1 and 3')); return 3; },
      (q, G) => { const [, u, n, l] = q.claim.match(/(\w) has the number (\d+) and ends with low \w = (\d+)/), { id, low } = lowValues(G), x = G.at[u], w = G.at[q.lines[0].match(/on the pile, (\w),/)[1]]; assert.deepEqual([id[x], low[x], id[w]], [+n, +l, +l]); const R = closure(G.n, G.E); return has(R[x], w) && has(R[w], x) ? -1 : 0; },
      (q, G) => { const [, b, i, a, j] = q.claim.match(/(\w) has the number (\d+) and (\w) has the number (\d+)/), { id } = lowValues(G), [x, y] = [G.at[a], G.at[b]]; assert.deepEqual([id[y], id[x]], [+i, +j]); assert.ok(+i < +j && G.out[x].some(([w]) => w === y)); assert.ok(!live(G, x).pile.includes(y), 'line 2 holds after all'); return 1; },
      (q, G) => { const { seen, closed } = search(G), k = +(q.lines[3].match(/trees: (\d)/)[1]), tops = seen.filter((v, i) => !seen.slice(0, i).some((u) => closed.indexOf(u) > closed.indexOf(v))); assert.equal(tops.length, k); assert.notEqual(uniq(strong(G)).length, k); return 2; },
    ),
    (q, G) => { const { seen, closed } = search(G), id = (v) => seen.indexOf(v), under = (x) => seen.filter((v) => id(v) >= id(x) && closed.indexOf(v) <= closed.indexOf(x)), memo = {}, low = (x) => (memo[x] ??= Math.min(id(x), ...under(x).flatMap((v) => G.out[v].map(([w]) => id(w))))); let on = [...seen], k = 0; for (const x of closed) if (low(x) === id(x)) { k++; on = on.filter((v) => !under(x).includes(v)); } return [k, on.length]; }, // without the test, low is the smallest number any arrow of the branch leads to
  ],
  'two-ways': [
    (q) => { const k = Number(grab(q, /one of (\d+) /)[0]); let a = 0, b = 0; for (let i = 1; i <= k; i++) { a += i - 1; if (i < k) b += 2; if (i < k - 1) b++; } return [a, b]; },
    (q) => { const T = q.show.table.rows.map((row) => row.slice(1).map((s) => s.split(' to ').map(Number))), go = (i, busy) => (i === T.length ? 1 : add(T[i].map(([a, b]) => { const h = upTo(b - a).map((j) => a + j); return h.some((x) => busy.includes(x)) ? 0 : go(i + 1, [...busy, ...h]); }))); return go(0, []); },
    only({ rule: ([i]) => twoLamps(i) }),
    (q) => { const k = Number(grab(q, /y_\{(\d+)\}\$"/)[0]), off = [...q.ask.split('possible $i$')[1].matchAll(/\$y_\{(\d+)\}\$/g)].map((m) => +m[1]); let ways = { '0,0': 1 }; for (let i = 1; i <= k; i++) { const next = {}; for (const [key, c] of Object.entries(ways)) { const s = +key.split(',')[1]; for (const y of [0, 1]) for (const z of i < k ? [0, 1] : [0]) { if (y && (off.includes(i) || (i > 1 && s))) continue; if (i < k && ((y && !z) || (i > 1 && s && !z))) continue; const w = `${y},${z}`; next[w] = (next[w] ?? 0) + c; } } ways = next; } return add(Object.values(ways)); }, // place by place, state = the last helper
  ],
  'one-stroke': [
    (q, G) => { assert.ok(upTo(G.n).every((v) => degree(G, v) % 2 === 0)); const { w, left } = stroll(G.E, at(q, G, /Start at (\w)/)[0]); return [w.length - 1, left.length]; },
    (q, G) => { let { w, left } = stroll(G.E, at(q, G, /From (\w),/)[0]); while (left.length) { const i = w.findIndex((v) => left.some((e) => e[0] === v || e[1] === v)), t = stroll(left, w[i]); left = t.left; w = [...w.slice(0, i), ...t.w, ...w.slice(i + 1)]; } assert.equal(w.length, G.E.length + 1); return word(G, w); },
    (q, G) => { let best = INF; for (let m = 0; m < 1 << G.E.length; m++) { const twice = G.E.filter((_, i) => has(m, i)); if (upTo(G.n).every((v) => (degree(G, v) + twice.filter((e) => e[0] === v || e[1] === v).length) % 2 === 0)) best = Math.min(best, add([...G.E, ...twice].map((e) => e[2]))); } return best; },
  ],
  'dna-strand': [
    (q) => { const L = grab(q, /they are ([A-Z, ]+)\./)[0].split(', '), all = strands(L, 9); assert.equal(all.length, 1); return all[0]; },
    (q) => { const [a, z, l] = grab(q, /begins with (\w+) and ends with (\w+)\..*others are ([A-Z, ]+)\./), L = l.split(', '), got = []; for (const x of 'ACGT') for (const y of 'ACGT') for (const w of 'ACGT') if (strands([...L, x + y + w], 11, 9999).some((s) => s.startsWith(a) && s.endsWith(z))) got.push(x + y + w); assert.equal(got.length, 1, got.join()); return got[0]; },
    (q) => { const [s] = grab(q, /reads (\w+)\./); for (let k = 2; ; k++) if (strands(chop(s, k).split(','), s.length, 2).length === 1) return [k, strands(chop(s, k - 1).split(','), s.length, 99).length]; },
  ],
  'far-pairs': [
    (q) => { const [a, R, z] = grab(q, /DNA is (\w+), then the block (\w+) two or more times in a row, then (\w+)\./), [x, y] = grab(q, /first piece (\w+) and the last piece (\w+) begin/), d = +grab(q, /begin (\d+) places/)[0], fit = []; let kinds; for (let c = 2; c < 60; c++) { const s = a + R.repeat(c) + z, k = new Set(chop(s, 3).split(',')); assert.equal(kinds ?? k.size, k.size, 'the number of copies shows in the pieces'); kinds = k.size; if (s.lastIndexOf(y) - s.indexOf(x) === d) fit.push(c); } assert.equal(fit.length, 1); return [kinds, fit[0]]; },
    (q) => { const [s] = grab(q, /reads (\w+)\./), L = grab(q, /letters are ([A-Z, ]+)\./)[0].split(', '); assert.equal(L.join(), chop(s, 3).split(',').sort().join()); return strands(L, s.length, 99).length; },
    (q) => { const n = +grab(q, /of (\d+) letters/)[0], L = grab(q, /pieces ([A-Z, ]+)\./)[0].split(', '), all = strands(L, n, 99), left = q.options.map((o) => { const [, x, y, d] = o.match(/^(\w+), and (\w+) begins (\d+)/); return all.filter((s) => [...s].some((_, i) => s.slice(i, i + 3) === x && s.slice(i + +d, i + +d + 3) === y)).length; }); assert.ok(left.every((x) => x > 0)); assert.equal(left.filter((x) => x === 1).length, 1); return q.options[left.indexOf(1)]; },
  ],
};
export const also = {
  'scc-proofs': { 1: proofs(
    (q, G) => { const k = numbers(q.claim)[0], C = uniq(strong(G)), into = C.filter((c) => !G.E.some(([a, b]) => has(c, b) && !has(c, a))).length, out = C.filter((c) => !G.E.some(([a, b]) => has(c, a) && !has(c, b))).length; assert.equal(k, Math.max(into, out)); return C.length > 1; },
    (q) => { const f = [...q.claim.matchAll(/(\d+)→(\d+)/g)].map((m) => [m[1] - 1, m[2] - 1]), C = groups(9, f); assert.equal(f.length, 9); return f.every(([a, b]) => a !== b) && upTo(9).every((v) => { if (pop(C[v]) === 1) return true; let m = 0, x = v; do { m |= 1 << x; x = f[x][1]; } while (x !== v && pop(m) < 10); return m === C[v]; }); },
  ) },
  'euler-proofs': { 2: proofs((q, G) => parts(G.n, G.E) === 1 && upTo(G.n).every((v) => degree(G, v) % 2 === 0), (q, G) => numbers(q.claim)[0] === G.E.length && upTo(G.n).every((v) => degree(G, v) % 2 === 0)) },
};
